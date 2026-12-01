const API_URL = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

let cachedToken = null;

export function clearToken() {
  cachedToken = null;
}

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

  if (res.status === 401 && auth) {
    clearToken();
  }

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}