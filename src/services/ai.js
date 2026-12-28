import { probe } from './connection.js';

export async function aiStatus() {
  const response = await fetch('/api/ai', { cache: 'no-store' });
  if (!response.ok) throw new Error('unavailable');
  return response.json();
}

export async function askAI({ action, lessonId, question }) {
  let response;
  try {
    response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, lessonId, question }),
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    probe();
    throw new Error('The assistant could not be reached. Check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'The assistant is unavailable on this server.');
  return data;
}
