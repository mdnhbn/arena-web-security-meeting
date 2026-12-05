import { db } from '../lib/supabase.js';
import { json } from '../lib/http.js';
import { DEFAULT_COPY, normalizeCopy } from '../lib/default-copy.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const { data, error } = await db().from('meeting_settings').select('title, meeting_date, time_zone, join_url, copy, ads_enabled, ad_provider, ad_code, ad_position').eq('id', 'default').maybeSingle();
    if (error) throw error;
    return json(res, 200, {
      title: data?.title || 'Arena Web Security Student Private Meeting',
      meeting_date: data?.meeting_date || 'আজ',
      time_zone: data?.time_zone || 'বাংলাদেশ সময় রাত ৯:৩০ মিনিট',
      has_join_link: Boolean(data?.join_url),
      copy: normalizeCopy(data?.copy || DEFAULT_COPY),
      ads_enabled: Boolean(data?.ads_enabled),
      ad_provider: data?.ad_provider || '',
      ad_code: data?.ads_enabled ? (data?.ad_code || '') : '',
      ad_position: data?.ad_position || 'before_form',
    });
  } catch {
    return json(res, 503, { error: 'Meeting details are temporarily unavailable' });
  }
}

