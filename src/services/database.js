// IndexedDB is the local source of truth for downloaded content and learner data.
import { openDB } from 'idb';

export const DATA_STORES = ['courses', 'lessons', 'quizzes', 'downloads', 'progress', 'attempts', 'drafts', 'bookmarks', 'notes'];

let dbPromise;
export function db() {
  dbPromise ??= openDB('learnloop', 1, {
    upgrade(database) {
      database.createObjectStore('courses', { keyPath: 'id' });
      database.createObjectStore('lessons', { keyPath: 'id' }).createIndex('courseId', 'courseId');
      database.createObjectStore('quizzes', { keyPath: 'id' }).createIndex('courseId', 'courseId');
      database.createObjectStore('downloads', { keyPath: 'courseId' });
      database.createObjectStore('progress', { keyPath: 'lessonId' });
      database.createObjectStore('attempts', { keyPath: 'id', autoIncrement: true }).createIndex('lessonId', 'lessonId');
      database.createObjectStore('drafts', { keyPath: 'lessonId' });
      database.createObjectStore('bookmarks', { keyPath: 'lessonId' });
      database.createObjectStore('notes', { keyPath: 'id', autoIncrement: true });
    },
  });
  return dbPromise;
}

// Tell mounted views (and other tabs) that stored data changed.
const listeners = new Set();
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('learnloop');
if (channel) channel.onmessage = () => listeners.forEach((listener) => listener());

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function changed() {
  listeners.forEach((listener) => listener());
  channel?.postMessage('changed');
}

export const getAll = async (store) => (await db()).getAll(store);
export const get = async (store, key) => (await db()).get(store, key);

export async function put(store, value) {
  const key = await (await db()).put(store, value);
  changed();
  return key;
}

export async function remove(store, key) {
  await (await db()).delete(store, key);
  changed();
}

export async function clearAll() {
  const database = await db();
  const tx = database.transaction(DATA_STORES, 'readwrite');
  await Promise.all([...DATA_STORES.map((store) => tx.objectStore(store).clear()), tx.done]);
  changed();
}
