import { useState, useSyncExternalStore } from 'react';

let waiting = null;
let ready = false;
let failed = false;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.register('/sw.js').then(
    (registration) => {
      const watch = (worker) => {
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) {
            waiting = worker;
            notify();
          }
        });
      };
      if (registration.waiting && hadController) waiting = registration.waiting;
      watch(registration.installing);
      registration.addEventListener('updatefound', () => watch(registration.installing));
      notify();
    },
    () => {
      failed = true;
      notify();
    },
  );
  navigator.serviceWorker.ready.then(() => {
    ready = true;
    notify();
  });
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  });
}

export function useServiceWorker() {
  const updateReady = useSyncExternalStore(subscribe, () => Boolean(waiting));
  const offlineReady = useSyncExternalStore(subscribe, () => ready);
  const [supported] = useState(() => 'serviceWorker' in navigator && import.meta.env.PROD);
  return { updateReady, offlineReady, supported: supported && !failed, applyUpdate: () => waiting?.postMessage('skip-waiting') };
}
