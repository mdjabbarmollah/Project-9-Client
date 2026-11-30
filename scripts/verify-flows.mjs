#!/usr/bin/env node
// Extra manual-flow verification required by the current task.
import { chromium } from '@playwright/test';
const API = 'http://localhost:5000';
const WEB = 'http://localhost:3000';
const ORIGIN = 'http://localhost:3000';
const PASSWORD = 'Password123';
const results = [];
function check(name, ok, detail = '') {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` - ${detail}` : ''}`);
}

async function req(path, { method = 'GET', token, body, jar, expect } = {}) {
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
  if (expect && res.status !== expect) throw new Error(`${method} ${path} -> ${res.status}, expected ${expect}`);
  return { status: res.status, data };
}

async function tokenFor(email) {
  const jar = new Map();
  await req('/api/auth/sign-in/email', { method: 'POST', jar, body: { email, password: PASSWORD }, expect: 200 });
  const { data } = await req('/api/jwt', { method: 'POST', jar, expect: 200 });
  return data.token;
}

try {
  const { data: list } = await req('/api/tuitions?limit=50', { expect: 200 });
  const ids = list.tuitions.map((t) => String(t._id));

  // Duplicate application is refused.
  const sadia = await tokenFor('sadia@mentorlagbe.com');
  const target = ids[1];
  const first = await req('/api/applications', {
    method: 'POST', token: sadia,
    body: { tuitionId: target, studentPhone: '01800000001', preferredSchedule: 'Sat 6-8 PM', studentNote: 'flow check' },
  });
  if (first.status === 201) {
    const second = await req('/api/applications', {
      method: 'POST', token: sadia,
      body: { tuitionId: target, studentPhone: '01800000001', preferredSchedule: 'Sat 6-8 PM' },
    });
    check('duplicate application refused', second.status === 409, `second status=${second.status}`);
    await req(`/api/applications/${first.data.insertedId}`, { method: 'DELETE', token: sadia, expect: 200 });
  } else if (first.status === 409) {
    check('duplicate application refused', true, 'already existed (409)');
  } else {
    check('duplicate application refused', false, `first status=${first.status}`);
  }

  // Free student can save 5 bookmarks, not 6; cleanup afterwards.
  const imran = await tokenFor('imran@mentorlagbe.com');
  const me = (await req('/api/users/me', { token: imran, expect: 200 })).data;
  const existing = (me.bookmarks || []).map(String);
  const needed = Math.max(0, 5 - existing.length);
  const added = [];
  for (let i = 0; i < needed; i += 1) {
    const res = await req(`/api/users/bookmarks/${ids[i]}`, { method: 'POST', token: imran });
    if (res.status === 201 || res.status === 200) added.push(ids[i]);
  }
  const sixth = await req(`/api/users/bookmarks/${ids[needed]}`, { method: 'POST', token: imran });
  check('free student sixth bookmark refused', sixth.status === 403, `status=${sixth.status}`);
  for (const id of added) await req(`/api/users/bookmarks/${id}`, { method: 'DELETE', token: imran, expect: 200 });

  // Tanvir already has 3 tuitions; a fourth must be refused, with a toast in the UI.
  const tanvir = await tokenFor('tanvir@mentorlagbe.com');
  const mine = (await req('/api/tuitions/mine', { token: tanvir, expect: 200 })).data;
  const fourth = await req('/api/tuitions', {
    method: 'POST', token: tanvir,
    body: { title: 'Flow fourth post', subject: 'Math', classLevel: 'Class 10', mode: 'Online', location: 'Online', monthlyFee: 1000, daysPerWeek: 2, description: 'Should be refused' },
  });
  check('Tanvir cannot post a fourth tuition', mine.length === 3 && fourth.status === 403, `mine=${mine.length} status=${fourth.status}`);

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(WEB + '/sign-in', { waitUntil: 'networkidle' });
  await page.locator('#email').fill('tanvir@mentorlagbe.com');
  await page.locator('#password').fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === '/' || u.pathname.startsWith('/dashboard'));
  await page.goto(WEB + '/dashboard/tutor/post-tuition', { waitUntil: 'networkidle' });
  // The UI replaces the form with a limit notice once the free quota is used.
  let noticeSeen = false;
  try {
    await page.getByText('Post limit reached').waitFor({ timeout: 12000 });
    noticeSeen = true;
  } catch {}
  check('free-plan limit notice shown instead of form', noticeSeen);
  await page.close();

  // Rahim accepts Sadia's application; Sadia sees Accepted.
  const rahim = await tokenFor('rahim@mentorlagbe.com');
  let application = (await req('/api/applications/received', { token: rahim, expect: 200 })).data
    .find((a) => a.studentEmail === 'sadia@mentorlagbe.com' && a.tutorEmail === 'rahim@mentorlagbe.com');
  if (!application) {
    const applied = await req('/api/applications', {
      method: 'POST', token: sadia,
      body: { tuitionId: ids[2], studentPhone: '01800000001', preferredSchedule: 'Sun 5-7 PM', studentNote: 'accept flow' },
    });
    application = (await req('/api/applications/received', { token: rahim, expect: 200 })).data
      .find((a) => String(a._id) === String(applied.data.insertedId));
  }
  if (application) {
    await req(`/api/applications/${application._id}/status`, {
      method: 'PATCH', token: rahim, body: { status: 'accepted' }, expect: 200,
    });
    const myApps = (await req('/api/applications/my', { token: sadia, expect: 200 })).data;
    check('Sadia sees Accepted after tutor accepts', myApps.some((a) => String(a._id) === String(application._id) && a.status === 'accepted'));
  } else {
    check('Sadia sees Accepted after tutor accepts', false, 'no Rahim application found');
  }
  await Promise.race([browser.close(), new Promise((resolve) => setTimeout(resolve, 5000))]);
} catch (error) {
  check('manual flow runner', false, error.message);
}
const passed = results.filter(Boolean).length;
console.log(`${passed}/${results.length} extra flows passed`);
process.exit(passed === results.length ? 0 : 1);
