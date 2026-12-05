import { bodyOf, json, sameOrigin } from '../../lib/http.js';
import { passwordMatches, setAdminCookie } from '../../lib/admin-auth.js';

export default function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted' });
  if (passwordMatches(bodyOf(req).password)) {
    setAdminCookie(res);
    return json(res, 200, { ok: true });
  }
  return json(res, 401, { error: 'Password মিলেনি।' });
}

