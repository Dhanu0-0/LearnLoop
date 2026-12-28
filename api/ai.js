// Vercel serverless function. The API key stays on the server.
// The browser sends only a lesson id and an action; lesson text is loaded here,
// so the endpoint cannot be used as a general-purpose proxy for the model.
import { findLesson } from '../content/index.js';
import { buildPrompt, ACTIONS } from './_lib/prompts.js';
import { parseQuiz } from './_lib/validate.js';
import { allow } from './_lib/rateLimit.js';

const MODEL = process.env.GEMINI_MODEL || 'gemini-flash-latest';
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || 'gemini-flash-lite-latest';
const RETRYABLE_PROVIDER_STATUSES = new Set([429, 500, 502, 503, 504]);

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  if (req.body !== undefined) return typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 4000) throw new Error('too large');
  }
  return JSON.parse(raw || '{}');
}

export default async function handler(req, res) {
  const key = process.env.GEMINI_API_KEY;
  if (req.method === 'GET') return send(res, 200, { configured: Boolean(key) });
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  if (!key) return send(res, 503, { error: 'The AI assistant is not configured on this deployment. Set GEMINI_API_KEY and redeploy.' });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0];
  if (!allow(ip)) return send(res, 429, { error: 'Too many requests. Wait a minute and try again.' });

  let input;
  try {
    input = await readBody(req);
  } catch {
    return send(res, 400, { error: 'The request could not be read.' });
  }

  const { action, lessonId, question = '' } = input || {};
  const found = findLesson(lessonId);
  if (!ACTIONS.includes(action) || !found) return send(res, 400, { error: 'Unknown action or lesson.' });
  if (typeof question !== 'string' || question.length > 500) return send(res, 400, { error: 'Questions are limited to 500 characters.' });
  if (action === 'ask' && !question.trim()) return send(res, 400, { error: 'Type a question first.' });

  const { system, user, json } = buildPrompt(action, found, question.trim());

  try {
    const candidates = [...new Set([MODEL, FALLBACK_MODEL])];
    let data;
    let selectedModel = MODEL;
    for (const model of candidates) {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: user }] }],
          generationConfig: { maxOutputTokens: 4096, ...(json && { responseMimeType: 'application/json' }) },
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (response.ok) {
        data = await response.json();
        selectedModel = model;
        break;
      }
      console.error('Gemini error', response.status, (await response.text()).slice(0, 500));
      if (!RETRYABLE_PROVIDER_STATUSES.has(response.status) || model === candidates.at(-1)) {
        const message = response.status === 429
          ? 'Gemini is rate-limiting requests right now. Please wait a moment and try again.'
          : RETRYABLE_PROVIDER_STATUSES.has(response.status)
            ? 'Gemini is temporarily busy. Please try again in a moment.'
            : 'Gemini rejected this request. Please try again or contact the site owner.';
        return send(res, response.status === 429 ? 429 : 502, { error: message });
      }
    }
    const text = (data.candidates?.[0]?.content?.parts || []).map((part) => part.text || '').join('').trim();
    if (!text) return send(res, 502, { error: 'The AI returned an empty response. Try again.' });

    if (action === 'quiz') {
      const questions = parseQuiz(text);
      if (!questions) return send(res, 502, { error: 'The AI returned a quiz in an unusable format. Try again.' });
      return send(res, 200, { questions, model: selectedModel });
    }
    return send(res, 200, { text, model: selectedModel });
  } catch (error) {
    console.error('AI request failed', error.name);
    const timedOut = error.name === 'TimeoutError';
    return send(res, 504, { error: timedOut ? 'The AI took too long to respond.' : 'The AI provider could not be reached.' });
  }
}
