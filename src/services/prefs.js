// Small preferences only; learning data lives in IndexedDB.
const KEY = 'learnloop:prefs';
const DEFAULTS = { theme: 'light', textSize: 'medium', simulateOffline: false };
const listeners = new Set();

function read() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY)), theme: 'light' };
  } catch {
    return DEFAULTS;
  }
}

let prefs = read();

function apply() {
  document.documentElement.dataset.theme = prefs.theme;
  document.documentElement.dataset.text = prefs.textSize;
}
apply();

export const getPrefs = () => prefs;

export function setPrefs(patch) {
  prefs = { ...prefs, ...patch, theme: 'light' };
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* storage blocked: the preference lasts for this session only */
  }
  apply();
  listeners.forEach((listener) => listener());
}

export function subscribePrefs(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
