import { COOKIE, makeSession, readCookie, send, setSession, verifySession } from './_session.js';
import { allow } from '../_lib/rateLimit.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || (process.env.AUTH_SECRET || '').length < 32) return send(res, 503, { error: 'Google sign-in is not configured yet. Set GOOGLE_CLIENT_ID and AUTH_SECRET on the deployment.' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0];
  if (!allow(`google:${ip}`)) return send(res, 429, { error: 'Too many sign-in attempts. Wait a minute and try again.' });
  const credential = typeof req.body?.credential === 'string' ? req.body.credential : '';
  if (!credential || credential.length > 10000) return send(res, 400, { error: 'Google did not return a usable sign-in credential.' });
  try {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, { signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (!response.ok) return send(res, 401, { error: 'Google could not verify this sign-in. Please try again.' });
    const identity = await response.json();
    const issuerOkay = ['accounts.google.com', 'https://accounts.google.com'].includes(identity.iss);
    if (!issuerOkay || identity.aud !== clientId || identity.email_verified !== 'true' || Number(identity.exp) <= Math.floor(Date.now() / 1000) || !identity.sub) return send(res, 401, { error: 'This Google sign-in could not be verified.' });
    const user = { sub: identity.sub, email: identity.email, name: identity.name || identity.email.split('@')[0], picture: identity.picture || '' };
    setSession(res, makeSession(user), req);
    return send(res, 200, { user: { name: user.name, email: user.email, picture: user.picture } });
  } catch (error) {
    console.error('Google sign-in verification failed', error.name);
    return send(res, 502, { error: 'Google sign-in could not be reached. Please try again.' });
  }
}
