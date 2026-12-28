// Course download, removal and lesson loading.
import { db, get, getAll, put, changed } from './database.js';
import { isReachable } from './connection.js';
import { getPrefs } from './prefs.js';

export const isOnline = () => isReachable() && !getPrefs().simulateOffline;

const active = new Map(); // courseId -> fraction received
const listeners = new Set();
export const getActiveDownloads = () => active;
export function subscribeDownloads(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
const notify = () => listeners.forEach((listener) => listener());

/** A download still marked "downloading" at startup was interrupted by a reload. */
export async function recoverDownloads() {
  for (const record of await getAll('downloads')) {
    if (record.status === 'downloading' && !active.has(record.courseId)) {
      await put('downloads', { ...record, status: 'failed', error: 'The download was interrupted.', updatedAt: Date.now() });
    }
  }
}

async function fetchCourse(courseId, onBytes) {
  const response = await fetch(`/content/courses/${encodeURIComponent(courseId)}.json`, { cache: 'no-store', signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`The server answered ${response.status}.`);
  const reader = response.body.getReader();
  const chunks = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    onBytes?.(received);
  }
  const course = JSON.parse(await new Blob(chunks).text());
  if (course.id !== courseId || !Array.isArray(course.lessons)) throw new Error('The course file is not valid.');
  return { course, bytes: received };
}

export async function downloadCourse(meta) {
  if (active.has(meta.id)) return;
  if (!isOnline()) throw new Error('Connect to the internet to download this course.');

  const previous = await get('downloads', meta.id);
  const keepsOldCopy = previous?.status === 'complete' || previous?.hasCopy;
  active.set(meta.id, 0);
  notify();
  try {
    await put('downloads', { courseId: meta.id, status: 'downloading', hasCopy: keepsOldCopy, updatedAt: Date.now() });
    const { course, bytes } = await fetchCourse(meta.id, (received) => {
      active.set(meta.id, Math.min(received / meta.bytes, 1));
      notify();
    });

    // One transaction: the course is either fully stored or not changed at all.
    const tx = (await db()).transaction(['courses', 'lessons', 'quizzes', 'downloads'], 'readwrite');
    tx.objectStore('courses').put(meta);
    course.lessons.forEach(({ quiz, ...lesson }) => {
      tx.objectStore('lessons').put({ ...lesson, courseId: course.id });
      tx.objectStore('quizzes').put({ id: lesson.id, courseId: course.id, version: course.version, questions: quiz });
    });
    tx.objectStore('downloads').put({ courseId: course.id, status: 'complete', hasCopy: true, bytes, version: course.version, updatedAt: Date.now() });
    await tx.done;
    navigator.storage?.persist?.();
  } catch (error) {
    const message = error.name === 'QuotaExceededError' ? 'Not enough storage space on this device.' : error.name === 'TypeError' || error.name === 'TimeoutError' ? 'The connection was lost during the download.' : error.message;
    await put('downloads', { ...previous, courseId: meta.id, status: 'failed', hasCopy: keepsOldCopy, error: message, updatedAt: Date.now() });
    throw new Error(message);
  } finally {
    active.delete(meta.id);
    notify();
    changed();
  }
}

export async function removeCourse(courseId) {
  const tx = (await db()).transaction(['courses', 'lessons', 'quizzes', 'downloads'], 'readwrite');
  for (const name of ['lessons', 'quizzes']) {
    const keys = await tx.objectStore(name).index('courseId').getAllKeys(courseId);
    keys.forEach((key) => tx.objectStore(name).delete(key));
  }
  tx.objectStore('courses').delete(courseId);
  tx.objectStore('downloads').delete(courseId);
  await tx.done;
  changed();
}

/** Device copy first, then the network. Returns null when neither is possible. */
export async function loadLesson(courseId, lessonId) {
  const [lesson, quiz] = await Promise.all([get('lessons', lessonId), get('quizzes', lessonId)]);
  if (lesson && lesson.courseId === courseId) return { lesson: { ...lesson, quiz: quiz?.questions ?? [] }, source: 'device' };
  if (!isOnline()) return null;
  const { course } = await fetchCourse(courseId);
  const found = course.lessons.find((item) => item.id === lessonId);
  if (!found) throw new Error('This lesson does not exist.');
  return { lesson: found, source: 'network' };
}
