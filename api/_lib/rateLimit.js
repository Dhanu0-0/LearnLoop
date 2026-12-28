// Best-effort limit per warm function instance. For a hard limit use a shared
// store (for example Upstash Redis) or Vercel's firewall rate limiting.
const WINDOW_MS = 60_000;
const LIMIT = 10;
const hits = new Map();

export function allow(key, now = Date.now()) {
  const recent = (hits.get(key) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= LIMIT) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 1000) hits.clear();
  return true;
}
