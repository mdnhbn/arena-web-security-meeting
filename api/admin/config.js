import { db } from '../../lib/supabase.js';
import { bodyOf, json, sameOrigin } from '../../lib/http.js';
import { isAdmin } from '../../lib/admin-auth.js';
import { normalizeCopy } from '../../lib/default-copy.js';

export default async function handler(req, res) {
  if (!isAdmin(req)) return json(res, 401, { error: 'Admin login required' });
  if (req.method === 'GET') {
    try {
      const { data, error } = await db().from('meeting_settings').select('title, meeting_date, time_zone, join_url, copy, ads_enabled, ad_provider, ad_code, ad_position').eq('id', 'default').single();
      if (error) throw error;
      return json(res, 200, { ...data, copy: normalizeCopy(data.copy) });
    } catch { return json(res, 503, { error: 'Settings load করা যায়নি।' }); }
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted' });
  const p = bodyOf(req);
  const title = String(p.title || '').trim().slice(0, 120);
  const meeting_date = String(p.meeting_date || '').trim().slice(0, 120);
  const time_zone = String(p.time_zone || '').trim().slice(0, 80);
  const join_url = String(p.join_url || '').trim().slice(0, 500);
  const copy = normalizeCopy(p.copy);
  const ads_enabled = p.ads_enabled === true || p.ads_enabled === 'true';
  const ad_provider = ['adsterra', 'monetag', 'custom'].includes(String(p.ad_provider)) ? String(p.ad_provider) : 'custom';
  const ad_code = String(p.ad_code || '').trim().slice(0, 12000);
  const ad_position = ['top', 'before_form', 'bottom'].includes(String(p.ad_position)) ? String(p.ad_position) : 'before_form';
  let parsed;
  try { parsed = join_url ? new URL(join_url) : null; } catch { parsed = null; }
  if (!title || !time_zone || (join_url && (!parsed || parsed.protocol !== 'https:' || !parsed.hostname)) || (ads_enabled && !ad_code)) {
    return json(res, 400, { error: 'শিরোনাম, সময়, সঠিক https:// Meet link দিন; বিজ্ঞাপন চালু করলে ad code-ও দিন।' });
  }
  try {
    const { error } = await db().from('meeting_settings').upsert({ id: 'default', title, meeting_date, time_zone, join_url, copy, ads_enabled, ad_provider, ad_code, ad_position, updated_at: new Date().toISOString() });
    if (error) throw error;
    return json(res, 200, { ok: true });
  } catch { return json(res, 503, { error: 'Settings save করা যায়নি।' }); }
}

