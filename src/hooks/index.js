import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { subscribe, getAll } from '../services/database.js';
import { subscribeConnection, isReachable } from '../services/connection.js';
import { subscribePrefs, getPrefs } from '../services/prefs.js';
import { subscribeDownloads, getActiveDownloads } from '../services/offline.js';

export const usePrefs = () => useSyncExternalStore(subscribePrefs, getPrefs);

export function useConnection() {
  const reachable = useSyncExternalStore(subscribeConnection, isReachable);
  const { simulateOffline } = usePrefs();
  const serverDown = !reachable && !simulateOffline && navigator.onLine;
  return { online: reachable && !simulateOffline, simulated: simulateOffline, serverDown };
}

/** Re-renders while downloads report progress. */
export function useDownloads() {
  const [, setTick] = useState(0);
  useEffect(() => subscribeDownloads(() => setTick((tick) => tick + 1)), []);
  return getActiveDownloads();
}

export function useAsync(load, deps) {
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setState({ loading: true });
    load().then(
      (data) => current && setState({ data, loading: false }),
      (error) => current && setState({ error, loading: false }),
    );
    return () => {
      current = false;
    };
  }, [...deps, attempt]);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, retry };
}

/** All records of the given stores, refreshed whenever stored data changes. */
export function useStores(...names) {
  const [data, setData] = useState(null);
  const key = names.join();
  useEffect(() => {
    let current = true;
    const load = async () => {
      const results = await Promise.all(names.map(getAll));
      if (current) setData(Object.fromEntries(names.map((name, index) => [name, results[index]])));
    };
    const fail = (error) => current && setData({ error });
    load().catch(fail);
    const stop = subscribe(() => load().catch(fail));
    return () => {
      current = false;
      stop();
    };
  }, [key]);
  return data;
}
