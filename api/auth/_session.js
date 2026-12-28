import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'learnloop_session';
const MAX_AGE = 60 * 60 * 12;
const secret = () => process.env.AUTH_SECRET || '';
const sign = (value) => createHmac('sha256', secret()).update(value).digest('base64url');

export function readCookie(req, name) {
  const source = req.headers.cookie || '';
  for (const part of source.split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) { try { return decodeURIComponent(value.join('=')); } catch { return ''; } }
  }
  return '';
}

export function makeSession(user) {
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + MAX_AGE })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifySession(value) {
  if (!secret() || !value) return null;
  const [payload, signature] = value.split('.');
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const supplied = Buffer.from(signature);
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return null;
  try {
    const user = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return user.exp > Math.floor(Date.now() / 1000) ? user : null;
  } catch { return null; }
}

export function setSession(res, token, req, maxAge = MAX_AGE) {
  const secure = process.env.NODE_ENV === 'production' || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`);
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
