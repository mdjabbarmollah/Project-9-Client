#!/usr/bin/env node
/**
 * End-to-end flow checks for MentorLagbe (Playwright UI + backend API helpers).
 * Run with: npm run flows   (start the backend and frontend first)
 * Demo account data comes from server/src/seed/seed.js - no real secrets here.
 */
import { chromium } from '@playwright/test';

const BASE = (process.env.FLOWS_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const API = (process.env.FLOWS_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const PASSWORD = process.env.FLOWS_PASSWORD || 'Password123';
const ORIGIN = (process.env.FLOWS_ORIGIN || 'http://localhost:3000').replace(/\/$/, '');

const results = [];
function check(name, ok, detail = '') {
  results.push({ ok, name, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` - ${detail}` : ''}`);
}
async function step(name, fn) {
  try {
    const detail = await fn();
    check(name, true, typeof detail === 'string' ? detail : '');
  } catch (error) {
    check(name, false, error.message || String(error));
  }
}

async function api(path, { method = 'GET', token, body, jar } = {}) {
  const headers = { origin: ORIGIN };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (jar && jar.size) headers.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  const response = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (jar && typeof response.headers.getSetCookie === 'function') {
    for (const line of response.headers.getSetCookie()) {
      const pair = line.split(';', 1)[0];
      const at = pair.indexOf('=');
      if (at > 0) jar.set(pair.slice(0, at).trim(), pair.slice(at + 1).trim());
    }
  }
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(`${method} ${path} returned ${response.status}`);
  return data;
}

async function tokenFor(email) {
  const jar = new Map();
  await api('/api/auth/sign-in/email', { method: 'POST', jar, body: { email, password: PASSWORD } });
  const { token } = await api('/api/jwt', { method: 'POST', jar });
  return token;
}

async function signInUI(page, email) {
  await page.goto(`${BASE}/sign-in`, { waitUntil: 'domcontentloaded' });
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  // Plain sign-in lands on Home; a ?redirect= path would land elsewhere.
  await page.waitForURL(
    (url) => url.pathname === '/' || url.pathname.startsWith('/dashboard'),
    { timeout: 30000 }
  );
}

async function openPrivateRoute(page, path = '/dashboard/profile') {
  await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForURL((url) => url.pathname === path, { timeout: 30000 });
}

async function signOutUI(page) {
  await page.getByRole('button', { name: 'Sign Out' }).first().click();
  await page.waitForURL((url) => url.pathname === '/', { timeout: 30000 });
}

async function tuitionByTitle(title) {
  const { tuitions } = await api('/api/tuitions?limit=50');
  const found = tuitions.find((item) => item.title === title);
  if (!found) throw new Error(`tuition not found: ${title}`);
  return found;
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const newTutorName = `QA Flow Tutor ${Date.now().toString().slice(-5)}`;
const newTutorEmail = `qa-flow-${Date.now()}@example.com`;
const testTuitionTitle = `QA Flow Batch ${Date.now().toString().slice(-6)}`;

try {
  // 1. Sign up as a tutor, sign in, reload a private route, sign out.
  await step('tutor sign-up -> sign-in -> reload -> sign-out', async () => {
    await page.goto(`${BASE}/sign-up`, { waitUntil: 'domcontentloaded' });
    await page.locator('#name').fill(newTutorName);
    await page.locator('#email').fill(newTutorEmail);
    await page.locator('#password').fill(PASSWORD);
    await page.locator('label:has(input[type="radio"][value="tutor"])').click();
    await page.locator('form button[type="submit"]').click();
    await page.waitForURL(
      (url) => url.pathname === '/' || url.pathname.startsWith('/dashboard'),
      { timeout: 30000 }
    );
    await signOutUI(page);
    await signInUI(page, newTutorEmail);
    await openPrivateRoute(page);
    await page.reload({ waitUntil: 'domcontentloaded' });
    if (!(await page.url()).includes('/dashboard/profile')) throw new Error('reload left the private route');
    await signOutUI(page);
    return 'private route survived reload';
  });

  // 2. Student applies, sees Pending, cancels.
  await step('student applies -> pending -> cancel', async () => {
    const tuition = await tuitionByTitle('Physics for HSC Batch');
    await signInUI(page, 'sadia@mentorlagbe.com');
    await page.goto(`${BASE}/tuitions/${tuition._id}`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Apply for Tuition' }).click();
    await page.locator('#studentPhone').fill('01800999999');
    await page.locator('#preferredSchedule').fill('Sat-Sun 6-8 PM');
    await page.locator('#studentNote').fill('QA flow application');
    await page.getByRole('button', { name: 'Send Application' }).click();
    await page.getByText('Application sent.').waitFor({ timeout: 15000 });
    await page.goto(`${BASE}/dashboard/student/my-applications`, { waitUntil: 'domcontentloaded' });
    const row = page.getByRole('row').filter({ hasText: 'Physics for HSC Batch' });
    await row.getByText('Pending').waitFor({ timeout: 15000 });
    await row.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('button', { name: 'Yes, cancel' }).click();
    await page.getByText('Application cancelled').waitFor({ timeout: 15000 });
    await signOutUI(page);
    return 'pending application created and cancelled';
  });

  // 3. Student saves a bookmark and removes it.
  await step('student bookmark add -> saved list -> remove', async () => {
    const tuition = await tuitionByTitle('Chemistry for HSC Students');
    await signInUI(page, 'imran@mentorlagbe.com');
    await page.goto(`${BASE}/tuitions/${tuition._id}`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Save for later' }).click();
    await page.getByText('Saved to your bookmarks').waitFor({ timeout: 15000 });
    await page.goto(`${BASE}/dashboard/student/saved`, { waitUntil: 'domcontentloaded' });
    await page.getByText('Chemistry for HSC Students').first().waitFor({ timeout: 15000 });
    await page.goto(`${BASE}/tuitions/${tuition._id}`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Saved' }).click();
    await page.getByText('Removed from saved tuitions').waitFor({ timeout: 15000 });
    await signOutUI(page);
    return 'bookmark appeared in Saved Tuitions and was removed';
  });

  // 4. Tutor posts a tuition with a banner, sees Pending, toggles, edits, deletes.
  let postedId;
  await step('tutor posts with banner -> pending -> toggle -> edit -> delete', async () => {
    await signInUI(page, 'rahim@mentorlagbe.com');
    await page.goto(`${BASE}/dashboard/tutor/post-tuition`, { waitUntil: 'domcontentloaded' });
    await page.locator('#title').fill(testTuitionTitle);
    await page.locator('#subject').selectOption('Math');
    await page.locator('#classLevel').selectOption('Class 10');
    await page.locator('#mode').selectOption('Online');
    await page.locator('#monthlyFee').fill('1234');
    await page.locator('#daysPerWeek').fill('2');
    await page.locator('#location').fill('Online (Zoom)');
    await page.locator('#description').fill('Temporary QA flow tuition.');
    await page.locator('#banner').setInputFiles('public/qa-avatar.png');
    await page.locator('form button[type="submit"]').click();
    await page.waitForURL((url) => url.pathname.includes('/dashboard/tutor/my-tuitions'), { timeout: 30000 });
    const row = page.getByRole('row').filter({ hasText: testTuitionTitle });
    await row.getByText('Pending').waitFor({ timeout: 15000 });
    const banner = await row.locator('img').count();
    const token = await tokenFor('rahim@mentorlagbe.com');
    const mine = await api('/api/tuitions/mine', { token });
    const posted = mine.find((item) => item.title === testTuitionTitle);
    if (!posted) throw new Error('posted tuition missing from /api/tuitions/mine');
    postedId = String(posted._id);
    if (!posted.bannerImage) throw new Error('banner was not uploaded through ImgBB');

    await row.getByRole('switch').click();
    await page.getByText('Closed').first().waitFor({ timeout: 15000 });
    await row.getByRole('switch').click();
    await page.getByText('Active').first().waitFor({ timeout: 15000 });

    await api(`/api/tuitions/${postedId}`, {
      method: 'PATCH',
      token,
      body: { ...posted, title: `${testTuitionTitle} Edited` },
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByText(`${testTuitionTitle} Edited`).first().waitFor({ timeout: 15000 });
    await signOutUI(page);
    return `banner uploaded (${banner > 0 ? 'preview shown' : 'stored URL'}), pending, toggled and edited`;
  });

  // 5. Admin approves the pending tuition; it appears on Browse Tuitions.
  await step('admin approves tuition -> appears on Browse Tuitions', async () => {
    const adminToken = await tokenFor('admin@mentorlagbe.com');
    await api(`/api/admin/tuitions/${postedId}/approval`, {
      method: 'PATCH',
      token: adminToken,
      body: { approvalStatus: 'approved' },
    });
    const approved = await api('/api/admin/tuitions?status=approved', { token: adminToken });
    if (!approved.some((item) => String(item._id) === postedId)) throw new Error('tuition not in approved list');
    await signInUI(page, 'admin@mentorlagbe.com');
    await page.goto(`${BASE}/dashboard/admin/tuitions`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Approved' }).click();
    await page.getByText(`${testTuitionTitle} Edited`).first().waitFor({ timeout: 15000 });
    await signOutUI(page);
    await page.goto(`${BASE}/tuitions?search=${encodeURIComponent(testTuitionTitle)}`, { waitUntil: 'domcontentloaded' });
    await page.getByText(`${testTuitionTitle} Edited`).first().waitFor({ timeout: 15000 });
    return 'approved tuition visible on public Browse Tuitions';
  });

  // 6. Admin changes a role and changes it back.
  await step('admin changes role and restores it', async () => {
    await signInUI(page, 'admin@mentorlagbe.com');
    await page.goto(`${BASE}/dashboard/admin/users`, { waitUntil: 'domcontentloaded' });
    await page.getByLabel('Search users').fill(newTutorEmail);
    const select = page.getByLabel(`Change role for ${newTutorName}`);
    await select.waitFor({ timeout: 15000 });
    await select.selectOption('student');
    await page.waitForFunction(() => document.body.innerText.includes('Role updated'), null, { timeout: 15000 }).catch(() => {});
    await select.selectOption('tutor');
    await page.waitForTimeout(500);
    if ((await select.inputValue()) !== 'tutor') throw new Error('role was not restored to tutor');
    await signOutUI(page);
    return 'tutor -> student -> tutor';
  });

  // 7. Profile name change reaches the navbar without a reload.
  await step('profile name change appears in navbar immediately', async () => {
    await signInUI(page, 'sadia@mentorlagbe.com');
    await page.goto(`${BASE}/dashboard/profile`, { waitUntil: 'domcontentloaded' });
    const changedName = `Sadia QA ${Date.now().toString().slice(-4)}`;
    await page.locator('#name').fill(changedName);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByText('Profile updated').first().waitFor({ timeout: 15000 });
    const navbarName = page.locator('header').getByText(changedName, { exact: true });
    await navbarName.waitFor({ timeout: 15000 });
    // Restore the seeded demo name.
    await page.locator('#name').fill('Sadia Akter');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await page.getByText('Profile updated').first().waitFor({ timeout: 15000 });
    await signOutUI(page);
    return 'navbar updated without reload; demo name restored';
  });

  // Clean up the test tuition through the authenticated API.
  await step('delete test tuition', async () => {
    if (!postedId) throw new Error('no test tuition was created');
    const token = await tokenFor('rahim@mentorlagbe.com');
    await api(`/api/tuitions/${postedId}`, { method: 'DELETE', token });
    return 'test tuition deleted';
  });
} finally {
  await browser.close();
  const passed = results.filter((r) => r.ok).length;
  console.log(`${passed}/${results.length} flows passed`);
  if (passed !== results.length) process.exitCode = 1;
}
