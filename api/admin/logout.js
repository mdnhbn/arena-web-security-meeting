import { json, sameOrigin } from '../../lib/http.js';
import { clearAdminCookie } from '../../lib/admin-auth.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted' });
  clearAdminCookie(res);
  return json(res, 200, { ok: true });
}

