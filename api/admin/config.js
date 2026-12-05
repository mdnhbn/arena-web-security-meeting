import { db } from '../../lib/supabase.js';
import { bodyOf, json, sameOrigin } from '../../lib/http.js';
import { isAdmin } from '../../lib/admin-auth.js';

export default async function handler(req, res) {
  if (!isAdmin(req)) return json(res, 401, { error: 'Admin login required' });
  if (req.method === 'GET') {
    try {
      const { data, error } = await db().from('meeting_settings').select('title, meeting_date, time_zone, join_url').eq('id', 'default').single();
      if (error) throw error;
      return json(res, 200, data);
    } catch { return json(res, 503, { error: 'Settings load করা যায়নি।' }); }
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted' });
  const p = bodyOf(req);
  const title = String(p.title || '').trim().slice(0, 120);
  const meeting_date = String(p.meeting_date || '').trim().slice(0, 120);
  const time_zone = String(p.time_zone || '').trim().slice(0, 80);
  const join_url = String(p.join_url || '').trim().slice(0, 500);
  let parsed;
  try { parsed = new URL(join_url); } catch { parsed = null; }
  if (!title || !time_zone || !parsed || parsed.protocol !== 'https:' || !parsed.hostname || !parsed.pathname.split('/').filter(Boolean).length) {
    return json(res, 400, { error: 'Title, time এবং সম্পূর্ণ https:// link দিন।' });
  }
  try {
    const { error } = await db().from('meeting_settings').upsert({ id: 'default', title, meeting_date, time_zone, join_url, updated_at: new Date().toISOString() });
    if (error) throw error;
    return json(res, 200, { ok: true });
  } catch { return json(res, 503, { error: 'Settings save করা যায়নি।' }); }
}

