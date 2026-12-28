// navigator.onLine only says a network interface exists, so we also probe our own
// server. The probe carries ?ping, which the service worker never answers from cache.
let reachable = navigator.onLine;
const listeners = new Set();

function set(value) {
  if (value === reachable) return;
  reachable = value;
  listeners.forEach((listener) => listener());
}

export const isReachable = () => reachable;

export function subscribeConnection(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function probe() {
  if (!navigator.onLine) return set(false);
  try {
    const response = await fetch(`/manifest.webmanifest?ping=${Date.now()}`, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(5000) });
    set(response.ok);
  } catch {
    set(false);
  }
}

export const hasNetwork = () => navigator.onLine;

window.addEventListener('online', probe);
window.addEventListener('offline', () => set(false));
window.addEventListener('focus', probe);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && probe());
setInterval(() => probe(), 10000);
probe();
