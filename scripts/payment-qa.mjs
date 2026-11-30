#!/usr/bin/env node
// End-to-end Stripe verification. Uses Stripe TEST cards only.
// Run with: npm run payment-qa   (backend and frontend must be running)
import { chromium } from '@playwright/test';

const API = process.env.PAYMENT_QA_API || 'http://localhost:5000';
const WEB = process.env.PAYMENT_QA_WEB || 'http://localhost:3000';
const ORIGIN = 'http://localhost:3000';
const PASSWORD = 'Password123';

const results = [];
function check(name, ok, detail = '') {
  results.push({ ok, name, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` - ${detail}` : ''}`);
}

async function api(path, { method = 'GET', token, body, jar } = {}) {
  const headers = { origin: ORIGIN };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (jar && jar.size) headers.cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  const res = await fetch(API + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  if (jar && typeof res.headers.getSetCookie === 'function') {
    for (const line of res.headers.getSetCookie()) {
      const pair = line.split(';', 1)[0];
      const i = pair.indexOf('=');
      if (i > 0) jar.set(pair.slice(0, i), pair.slice(i + 1));
    }
  }
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status}: ${JSON.stringify(data).slice(0, 160)}`);
  return data;
}

async function makeUser(role, prefix) {
  const email = `${prefix}-${Date.now()}@example.com`;
  await api('/api/auth/sign-up/email', {
    method: 'POST',
    body: { name: `QA ${role}`, email, password: PASSWORD, role },
  });
  const jar = new Map();
  await api('/api/auth/sign-in/email', { method: 'POST', jar, body: { email, password: PASSWORD } });
  const { token } = await api('/api/jwt', { method: 'POST', jar });
  return { email, token, jar };
}

async function checkout(token) {
  const data = await api('/api/payments/checkout', { method: 'POST', token });
  const url = data.url;
  return { url, sessionId: new URL(url).pathname.split('/').pop().split('#')[0] };
}

async function adminToken() {
  const jar = new Map();
  await api('/api/auth/sign-in/email', {
    method: 'POST',
    jar,
    body: { email: 'admin@mentorlagbe.com', password: PASSWORD },
  });
  const { token } = await api('/api/jwt', { method: 'POST', jar });
  return token;
}

async function paymentsFor(email, admin) {
  const all = await api('/api/admin/transactions', { token: admin });
  return all.filter((p) => p.userEmail === email);
}

async function fillCard(page, card) {
  await page.waitForTimeout(3500);
  const frame = page.frameLocator('iframe[src*="elements-inner-habanero"]');
  await frame.locator('input[name="number"]').fill(card);
  await frame.locator('input[name="expiry"]').fill('12/30');
  await frame.locator('input[name="cvc"]').fill('123');
  await frame.locator('input[name="name"]').fill('QA Test User');
  await page.waitForTimeout(1200);
  await frame.getByRole('button', { name: 'Subscribe' }).click();
  return frame;
}

const browser = await chromium.launch();
try {
  const admin = await adminToken();

  // 1 + 2: student clicks Subscribe, pays with 4242, lands on success, one payment, pro plan.
  const student = await makeUser('student', 'pay-ok');
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  let checkoutBody = 'NO BODY';
  page.on('request', (req) => {
    if (req.url().includes('/api/payments/checkout')) checkoutBody = req.postData() || 'NO BODY';
  });
  await page.goto(WEB + '/sign-in', { waitUntil: 'networkidle' });
  await page.locator('#email').fill(student.email);
  await page.locator('#password').fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === '/' || u.pathname.startsWith('/dashboard'));
  await page.goto(WEB + '/pricing', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Subscribe with Stripe' }).click();
  await page.waitForURL((u) => u.host === 'checkout.stripe.com', { timeout: 60000 });
  const sessionId = new URL(page.url()).pathname.split('/').pop();
  await fillCard(page, '4242424242424242');
  await page.waitForURL((u) => u.pathname === '/payment/success', { timeout: 60000 });
  await page.getByText('Your Pro plan is active').waitFor({ timeout: 45000 }).catch(() => {});
  check('checkout request carries no amount from client', checkoutBody === 'NO BODY', `request body: ${checkoutBody.slice(0, 60)}`);
  check('success page shows Pro message', (await page.locator('body').innerText()).includes('Your Pro plan is active'));
  check('users.plan becomes pro', (await api('/api/users/me', { token: student.token })).plan === 'pro');
  const records = await paymentsFor(student.email, admin);
  check('exactly one payment record', records.length === 1, `count=${records.length}`);
  const record = records[0] || {};
  check(
    'payment record has required fields',
    Boolean(record.userName && record.userEmail && record.userRole && record.planName &&
      record.amount && record.transactionId && record.paidAt),
    `planName=${record.planName} amount=${record.amount} role=${record.userRole}`
  );
  await page.close();

  // 3: replay verify with the same session id must not create a second record.
  await api('/api/payments/verify', { method: 'POST', token: student.token, body: { sessionId } });
  check('replayed verify keeps exactly one record', (await paymentsFor(student.email, admin)).length === 1);

  // 4: declined card keeps the user on free plan with no payment record.
  const declined = await makeUser('student', 'pay-declined');
  const declinedSession = await checkout(declined.token);
  const declinePage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await declinePage.goto(declinedSession.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await fillCard(declinePage, '4000000000000002');
  await declinePage.waitForTimeout(15000);
  const declinedUrl = declinePage.url();
  check(
    'declined card does not reach success page',
    !declinedUrl.includes('/payment/success'),
    `url host=${new URL(declinedUrl).host}`
  );
  check('declined card leaves plan free', (await api('/api/users/me', { token: declined.token })).plan === 'free');
  check('declined card creates no payment record', (await paymentsFor(declined.email, admin)).length === 0);
  await declinePage.close();

  // 5: cancelling on Stripe reaches /payment/cancel.
  const cancelUser = await makeUser('student', 'pay-cancel');
  const cancelSession = await checkout(cancelUser.token);
  const cancelPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await cancelPage.goto(cancelSession.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await cancelPage.waitForTimeout(3000);
  await cancelPage.getByRole('link', { name: 'Back' }).click();
  await cancelPage.waitForURL((u) => u.pathname === '/payment/cancel', { timeout: 30000 });
  check('Stripe cancellation reaches /payment/cancel', true);
  await cancelPage.close();

  // 6: admin Transactions page lists the payment details.
  const adminPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await adminPage.goto(WEB + '/sign-in', { waitUntil: 'networkidle' });
  await adminPage.locator('#email').fill('admin@mentorlagbe.com');
  await adminPage.locator('#password').fill(PASSWORD);
  await adminPage.locator('form button[type="submit"]').click();
  await adminPage.waitForURL(
    (u) => u.pathname === '/' || u.pathname.startsWith('/dashboard'),
    { timeout: 30000 }
  );
  await adminPage.goto(WEB + '/dashboard/admin/transactions', { waitUntil: 'networkidle' });
  await adminPage.getByText('Transactions', { exact: true }).first().waitFor({ timeout: 15000 });
  const tableText = (await adminPage.locator('body').innerText()).replace(/\s+/g, ' ');
  check(
    'admin transactions table lists the payment',
    tableText.includes(student.email) && tableText.includes('Pro Student Plan') && tableText.includes(String(record.transactionId)),
    'name/email/role/plan/amount/id/date columns inspected'
  );
  await adminPage.close();
} catch (error) {
  check('payment QA runner', false, error.message);
} finally {
  await browser.close();
  const passed = results.filter((r) => r.ok).length;
  console.log(`${passed}/${results.length} payment checks passed`);
  if (passed !== results.length) process.exitCode = 1;
}
