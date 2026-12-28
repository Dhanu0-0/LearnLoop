import { afterEach, describe, expect, it, vi } from 'vitest';
import handler from '../api/ai.js';

async function call(method, body) {
  const res = { setHeader() {}, end(text) { this.body = JSON.parse(text); } };
  await handler({ method, body, headers: {}, socket: { remoteAddress: String(Math.random()) } }, res);
  return res;
}
const reply = (text) => vi.fn(async () => Response.json({ candidates: [{ content: { parts: [{ text }] } }] }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('/api/ai', () => {
  it('says when no key is configured', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    expect((await call('GET')).body).toEqual({ configured: false });
    expect((await call('POST', { action: 'simplify', lessonId: 'py-01' })).statusCode).toBe(503);
  });
  it('grounds the prompt in the lesson and returns the model text', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    const fetch = reply('A variable is a label.');
    vi.stubGlobal('fetch', fetch);
    const res = await call('POST', { action: 'simplify', lessonId: 'py-01' });
    expect(res.body.text).toBe('A variable is a label.');
    expect(fetch.mock.calls[0][1].body).toContain('Variables and data types');
  });
  it('falls back to Gemini Flash Lite when the primary model is temporarily busy', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    vi.stubEnv('GEMINI_MODEL', 'gemini-flash-latest');
    vi.stubEnv('GEMINI_FALLBACK_MODEL', 'gemini-flash-lite-latest');
    const fetch = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: { message: 'busy' } }), { status: 503 }))
      .mockResolvedValueOnce(Response.json({ candidates: [{ content: { parts: [{ text: 'Try this next step.' }] } }] }));
    vi.stubGlobal('fetch', fetch);
    const res = await call('POST', { action: 'simplify', lessonId: 'py-01' });
    expect(res.statusCode).toBe(200);
    expect(res.body.text).toBe('Try this next step.');
    expect(res.body.model).toBe('gemini-flash-lite-latest');
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1][0]).toContain('gemini-flash-lite-latest:generateContent');
  });
  it('rejects unknown lessons, long questions and unusable quizzes', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key');
    vi.stubGlobal('fetch', reply('not json'));
    expect((await call('POST', { action: 'simplify', lessonId: 'nope' })).statusCode).toBe(400);
    expect((await call('POST', { action: 'ask', lessonId: 'py-01', question: 'x'.repeat(501) })).statusCode).toBe(400);
    expect((await call('POST', { action: 'quiz', lessonId: 'py-01' })).statusCode).toBe(502);
  });
});
