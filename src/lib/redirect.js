// শুধু এই সাইটের ভেতরের path-এ ফেরত পাঠানো নিরাপদ।
// Login-এর পরে redirect না থাকলে dashboard-এ যাবে, সেখান থেকে role অনুযায়ী নিজের পাতায় পাঠানো হবে
export function safeRedirect(path, fallback = '/dashboard') {
  if (typeof path !== 'string') return fallback;
  if (!path.startsWith('/') || path.startsWith('//')) return fallback;
  return path;
}
