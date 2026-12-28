import { db, changed, put } from './database.js';

export async function saveProgress(courseId, lessonId, patch = {}) {
  const tx = (await db()).transaction('progress', 'readwrite');
  const current = (await tx.store.get(lessonId)) ?? { lessonId, courseId, percent: 0, position: 0, completed: false };
  const next = { ...current, ...patch, percent: Math.max(current.percent, patch.percent ?? 0), updatedAt: Date.now() };
  if (next.completed) next.percent = 100;
  await tx.store.put(next);
  await tx.done;
  changed();
}

export async function saveAttempt(attempt) {
  await put('attempts', { ...attempt, answeredAt: Date.now() });
}
