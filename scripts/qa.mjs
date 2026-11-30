#!/usr/bin/env node
/**
 * Programmatic Playwright QA sweep for the MentorLagbe client.
 *
 * Usage:
 *   npm run qa
 *   QA_BASE_URL=http://localhost:3000 npm run qa
 *
 * Optional credential overrides (demo data from server/src/seed/seed.js):
 *   QA_ADMIN_EMAIL, QA_TUTOR_EMAIL, QA_STUDENT_EMAIL, QA_PASSWORD
 *
 * Chromium is launched directly through @playwright/test; no test runner or
 * playwright.config is required. Results go to qa-results.txt in the client root.
 */
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = (process.env.QA_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const VIEWPORTS = [375, 768, 1280];
const VIEWPORT_HEIGHT = 900;
const NAV_TIMEOUT = 30_000;
const SETTLE_TIMEOUT = 6_000;
const RESULTS_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'qa-results.txt');
const MISSING_ROUTE = '/__qa_definitely_missing_route__';

const PASSWORD = process.env.QA_PASSWORD || 'Password123';
const COMMON_DASHBOARD_ROUTES = ['/dashboard', '/dashboard/profile'];
const ROLES = [
  {
    key: 'admin',
    email: process.env.QA_ADMIN_EMAIL || 'admin@mentorlagbe.com',
    routes: [
      '/dashboard/admin',
      '/dashboard/admin/users',
      '/dashboard/admin/tuitions',
      '/dashboard/admin/transactions',
    ],
  },
  {
    key: 'tutor',
    email: process.env.QA_TUTOR_EMAIL || 'rahim@mentorlagbe.com',
    routes: [
      '/dashboard/tutor',
      '/dashboard/tutor/post-tuition',
      '/dashboard/tutor/my-tuitions',
      '/dashboard/tutor/applicants',
    ],
  },
  {
    key: 'student',
    email: process.env.QA_STUDENT_EMAIL || 'sadia@mentorlagbe.com',
    routes: [
      '/dashboard/student',
      '/dashboard/student/my-applications',
      '/dashboard/student/saved',
    ],
  },
];

const RESULTS = [];

/** Strip any credential-looking value before it reaches a file or stdout. */
function redact(value) {
  let text = String(value ?? '');
  const secrets = [PASSWORD, ...ROLES.map((role) => role.email)].filter((s) => s && s.length >= 4);
  for (const secret of secrets) text = text.split(secret).join('[REDACTED]');
  return text.replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, '[REDACTED_EMAIL]');
}

function record(status, group, target, detail) {
  RESULTS.push({ status, group, target, detail: redact(detail) });
}

function shortList(values, max = 3) {
  const items = values.slice(0, max).map((value) => String(value).replace(/\s+/g, ' ').slice(0, 240));
  if (values.length > max) items.push(`(+${values.length - max} more)`);
  return items.join(' | ');
}

function urlFor(route) {
  return new URL(route, BASE_URL).toString();
}

/** Attach per-page listeners. /_next/image and external image failures are
 * deliberately NOT filtered out: they are real broken images and must be reported. */
function watchPage(page, { expect404 = false } = {}) {
  const consoleErrors = [];
  const failedRequests = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    // The expected 404 document response for the missing-route probe is not a bug.
    if (expect404 && /failed to load resource/i.test(text) && /\b404\b/.test(text)) return;
    consoleErrors.push(text);
  });
  page.on('pageerror', (error) => pageErrors.push(error.message || String(error)));
  page.on('response', (response) => {
    if (response.status() < 400) return;
    if (expect404 && response.status() === 404 && response.request().resourceType() === 'document') return;
    failedRequests.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', (request) => {
    const errorText = request.failure()?.errorText || 'request failed';
    if (errorText === 'net::ERR_ABORTED') return; // navigation noise, not a broken asset
    if (expect404 && /\b404\b/.test(errorText)) return;
    failedRequests.push(`${errorText} ${request.url()}`);
  });

  return { consoleErrors, failedRequests, pageErrors };
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: SETTLE_TIMEOUT }).catch(() => {});
  await page.waitForTimeout(300);
}

async function newContext(browser, width, storageState) {
  return browser.newContext({
    viewport: { width, height: VIEWPORT_HEIGHT },
    ...(storageState ? { storageState } : {}),
  });
}

/** Visit a single route at a single viewport and report all captured problems. */
async function checkRoute(browser, { group, width, route, storageState, expect404 = false, allowRoleHome = false }) {
  const target = `${width}px ${route}`;
  let context;
  try {
    context = await newContext(browser, width, storageState);
    const page = await context.newPage();
    const problems = watchPage(page, { expect404 });
    const notes = [];

    await page.goto(urlFor(route), { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
    await settle(page);

    // K5: the document itself must not scroll horizontally at this width.
    const overflow = await page
      .evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      .catch(() => 0);
    if (overflow > 1) notes.push(`horizontal document overflow of ${overflow}px`);

    const pathname = new URL(page.url()).pathname;
    // /dashboard deliberately forwards to /dashboard/<role> after login.
    const expectedRedirect = allowRoleHome && /^\/dashboard\/[^/]+\/?$/.test(pathname);
    if (pathname !== route && !expectedRedirect) notes.push(`redirected to ${pathname}`);

    if (expect404) {
      const hasBackToHome = await page.getByRole('link', { name: 'Back to Home' }).count();
      if (!hasBackToHome) notes.push("custom 404 did not show 'Back to Home'");
    }

    const issues = [];
    if (problems.consoleErrors.length) {
      issues.push(`${problems.consoleErrors.length} console error(s): ${shortList(problems.consoleErrors)}`);
    }
    if (problems.failedRequests.length) {
      issues.push(`${problems.failedRequests.length} failed request(s): ${shortList(problems.failedRequests)}`);
    }
    if (problems.pageErrors.length) {
      issues.push(`${problems.pageErrors.length} page error(s): ${shortList(problems.pageErrors)}`);
    }
    issues.push(...notes);

    if (issues.length) {
      record('FAIL', group, target, issues.join('; '));
    } else {
      const detail = expect404
        ? "no console errors, failed requests, or page errors; custom 404 shows 'Back to Home'"
        : 'no console errors, failed requests, or page errors';
      record('PASS', group, target, detail);
    }
  } catch (error) {
    record('FAIL', group, target, `check threw: ${error.message || String(error)}`);
  } finally {
    if (context) await context.close().catch(() => {});
  }
}

/** Best-effort discovery of a real tuition id; falls back to a dummy id. */
async function discoverTuitionId(browser) {
  let context;
  try {
    context = await newContext(browser, 1280);
    const page = await context.newPage();
    await page.goto(urlFor('/tuitions'), { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
    const href = await page.locator('a[href^="/tuitions/"]').first().getAttribute('href').catch(() => null);
    if (href) return new URL(href, BASE_URL).pathname;
  } catch {
    // The /tuitions sweep itself will report any underlying problem.
  } finally {
    if (context) await context.close().catch(() => {});
  }
  return '/tuitions/dummy-id';
}

async function signIn(browser, role) {
  const target = `${role.key} sign-in via /sign-in`;
  let context;
  try {
    context = await newContext(browser, 1280);
    const page = await context.newPage();
    await page.goto(urlFor('/sign-in'), { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
    await page.locator('#email').fill(role.email);
    await page.locator('#password').fill(PASSWORD);
    await page.locator('form button[type="submit"]').click();
    await page.waitForURL(
      (url) => url.pathname === '/' || url.pathname.startsWith('/dashboard'),
      { timeout: NAV_TIMEOUT }
    );
    await settle(page);
    const storageState = await context.storageState();
    record('PASS', 'auth', target, 'signed in through the UI and landed on home/dashboard');
    return storageState;
  } catch (error) {
    record('FAIL', 'auth', target, `sign-in failed: ${error.message || String(error)}`);
    return null;
  } finally {
    if (context) await context.close().catch(() => {});
  }
}

async function checkPrivateReload(browser, role, storageState) {
  const target = `${role.key} reload /dashboard/profile`;
  let context;
  try {
    context = await newContext(browser, 1280, storageState);
    const page = await context.newPage();
    await page.goto(urlFor('/dashboard/profile'), { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
    await settle(page);
    await page.reload({ waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
    await settle(page);
    const pathname = new URL(page.url()).pathname;
    if (pathname === '/dashboard/profile') {
      record('PASS', 'auth', target, 'still on /dashboard/profile after reload (session persisted)');
    } else {
      record('FAIL', 'auth', target, `lost session: redirected to ${pathname}`);
    }
  } catch (error) {
    record('FAIL', 'auth', target, `reload check threw: ${error.message || String(error)}`);
  } finally {
    if (context) await context.close().catch(() => {});
  }
}

async function checkDarkMode(browser) {
  let context;
  try {
    context = await newContext(browser, 1280);
    const page = await context.newPage();
    await page.goto(urlFor('/'), { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
    await settle(page);

    const toggle = page.getByRole('button', { name: 'Toggle dark mode' });
    const isDark = () => page.locator('html').evaluate((el) => el.classList.contains('dark'));
    const waitForTheme = (dark) =>
      page.waitForFunction(
        (expected) => document.documentElement.classList.contains('dark') === expected,
        dark,
        { timeout: 7_000 },
      );

    // Step 1: toggling turns dark mode on.
    try {
      if (await isDark()) {
        await toggle.click();
        await waitForTheme(false);
      }
      await toggle.click();
      await waitForTheme(true);
      record('PASS', 'theme', 'toggle enables dark mode', '<html> has class "dark" after clicking the toggle');
    } catch (error) {
      record('FAIL', 'theme', 'toggle enables dark mode', error.message || String(error));
    }

    // Step 2: the choice survives a reload.
    try {
      await page.reload({ waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
      await settle(page);
      const darkAfterReload = await isDark();
      record(
        darkAfterReload ? 'PASS' : 'FAIL',
        'theme',
        'dark mode persists after reload',
        darkAfterReload ? '<html> still has class "dark" after reload' : 'dark class was lost after reload',
      );
    } catch (error) {
      record('FAIL', 'theme', 'dark mode persists after reload', error.message || String(error));
    }

    // Step 3: toggling back restores light mode.
    try {
      await toggle.click();
      await waitForTheme(false);
      record('PASS', 'theme', 'toggle restores light mode', 'dark class removed after clicking the toggle again');
    } catch (error) {
      record('FAIL', 'theme', 'toggle restores light mode', error.message || String(error));
    }
  } catch (error) {
    record('FAIL', 'theme', 'dark mode checks', error.message || String(error));
  } finally {
    if (context) await context.close().catch(() => {});
  }
}

async function writeResults() {
  const passCount = RESULTS.filter((r) => r.status === 'PASS').length;
  const failCount = RESULTS.length - passCount;
  const lines = [
    'MentorLagbe QA results',
    `Generated: ${new Date().toISOString()}`,
    `Base URL: ${redact(BASE_URL)}`,
    '',
    ...RESULTS.map((r) => `${r.status} | ${r.group} | ${r.target} | ${r.detail}`),
    '',
    `Summary: ${passCount} PASS, ${failCount} FAIL`,
    '',
  ];
  try {
    await writeFile(RESULTS_FILE, lines.join('\n'), 'utf8');
  } catch (error) {
    process.stderr.write(`Could not write ${RESULTS_FILE}: ${error.message || String(error)}\n`);
  }
}

function printSummary() {
  const passCount = RESULTS.filter((r) => r.status === 'PASS').length;
  const failCount = RESULTS.length - passCount;
  process.stdout.write(`QA summary: ${passCount} PASS, ${failCount} FAIL\n`);
  if (failCount) {
    process.stdout.write('Failed checks:\n');
    for (const result of RESULTS.filter((r) => r.status === 'FAIL')) {
      process.stdout.write(`  - ${result.group} ${result.target}: ${result.detail}\n`);
    }
  }
  process.stdout.write(`Results written to ${RESULTS_FILE}\n`);
}

async function main() {
  let browser;
  try {
    browser = await chromium.launch({ headless: true });

    // Public routes, including every viewport width and the deliberate 404 probe.
    const tuitionRoute = await discoverTuitionId(browser);
    const publicRoutes = [
      '/',
      '/tuitions',
      tuitionRoute,
      '/pricing',
      '/about',
      '/sign-in',
      '/sign-up',
      '/payment/success',
      '/payment/cancel',
      MISSING_ROUTE,
    ];
    for (const width of VIEWPORTS) {
      for (const route of publicRoutes) {
        await checkRoute(browser, {
          group: 'public',
          width,
          route,
          expect404: route === MISSING_ROUTE,
        });
      }
    }

    // Logged-in flows for all three roles.
    for (const role of ROLES) {
      const storageState = await signIn(browser, role);
      if (!storageState) continue; // FAIL already recorded; keep going with other roles
      const clone = () => JSON.parse(JSON.stringify(storageState));
      const routes = [...COMMON_DASHBOARD_ROUTES, ...role.routes];
      for (const width of VIEWPORTS) {
        for (const route of routes) {
          await checkRoute(browser, {
            group: `dashboard:${role.key}`,
            width,
            route,
            storageState: clone(),
            allowRoleHome: route === '/dashboard',
          });
        }
      }
      await checkPrivateReload(browser, role, clone());
    }

    // Theme persistence (runs once in a clean public context).
    await checkDarkMode(browser);
  } catch (error) {
    record('FAIL', 'setup', 'QA run', `unexpected error: ${error.message || String(error)}`);
  } finally {
    if (browser) await browser.close().catch(() => {});
    await writeResults();
    printSummary();
    if (RESULTS.some((r) => r.status === 'FAIL')) process.exitCode = 1;
  }
}

main();
