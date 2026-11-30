// Trailing slashes in the env value must not create //api/... URLs, which
// Vercel serves without CORS headers.
const API_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

let cachedToken = null;

// Sign out-এর সময় token মুছে দেওয়া
export function clearToken() {
  cachedToken = null;
}

// BetterAuth session থাকলে backend থেকে JWT নেওয়া
async function fetchToken() {
  const res = await fetch(`${API_URL}/api/jwt`, {
    method: 'POST',
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Please sign in again');

  const data = await res.json();
  cachedToken = data.token;
  return cachedToken;
}

async function getToken() {
  return cachedToken || fetchToken();
}

// সব API call এই function দিয়েই যাবে
// auth: true দিলে Bearer token যোগ হবে
export async function apiFetch(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  let payload;

  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  if (auth) {
    headers.Authorization = `Bearer ${await getToken()}`;
  }

  const res = await fetch(`${API_URL}${path}`, { method, headers, body: payload });
  const data = await res.json().catch(() => ({}));

  // token মেয়াদ শেষ হলে পরের বার নতুন করে নেওয়া হবে
  if (res.status === 401 && auth) {
    clearToken();
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}