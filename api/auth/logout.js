import { COOKIE, send, setSession } from './_session.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  setSession(res, '', req, 0);
  return send(res, 200, { ok: true });
}
