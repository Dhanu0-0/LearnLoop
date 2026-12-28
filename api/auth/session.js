import { COOKIE, readCookie, send, verifySession } from './_session.js';

export default function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed.' });
  const user = verifySession(readCookie(req, COOKIE));
  return send(res, 200, { user: user ? { name: user.name, email: user.email, picture: user.picture } : null });
}
