import { db } from '../../lib/supabase.js';
import { json } from '../../lib/http.js';
import { isAdmin } from '../../lib/admin-auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  if (!isAdmin(req)) return json(res, 401, { error: 'Admin login required' });
  try {
    const { data, error } = await db().from('registrations').select('id, created_at, name, email, phone, country, interest').order('created_at', { ascending: false }).limit(500);
    if (error) throw error;
    return json(res, 200, { registrations: data || [] });
  } catch { return json(res, 503, { error: 'Registration list load করা যায়নি।' }); }
}
