import { db } from '../lib/supabase.js';
import { bodyOf, json, sameOrigin } from '../lib/http.js';

const clean = (value, max) => String(value || '').trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'Request origin was not accepted' });
  const p = bodyOf(req);
  if (p.website) return json(res, 200, { ok: true });
  const name = clean(p.name, 100);
  const email = clean(p.email, 254).toLowerCase();
  const phone = clean(p.phone, 24);
  const phone_key = phone.replace(/\D/g, '');
  const country = clean(p.country, 100);
  const interest = clean(p.interest, 120);
  const gmailLocal = email.endsWith('@gmail.com') ? email.slice(0, -10) : '';
  const email_key = gmailLocal ? `${gmailLocal.split('+')[0].replace(/\./g, '')}@gmail.com` : '';
  if (!name || !/^[^\s@]+@gmail\.com$/i.test(email) || !gmailLocal || !email_key || !/^\+?[0-9 ()-]{7,24}$/.test(phone) || phone_key.length < 7 || !country || !interest || p.consent !== true) {
    return json(res, 400, { error: 'নাম, সঠিক Gmail address, phone, country, আগ্রহের বিষয় ও সম্মতি পূরণ করুন।' });
  }
  try {
    const client = db();
    const [emailCheck, phoneCheck] = await Promise.all([
      client.from('registrations').select('id').eq('email_key', email_key).limit(1).maybeSingle(),
      client.from('registrations').select('id').eq('phone_key', phone_key).limit(1).maybeSingle(),
    ]);
    if (emailCheck.error) throw emailCheck.error;
    if (phoneCheck.error) throw phoneCheck.error;
    if (emailCheck.data) return json(res, 409, { error: 'এই Gmail দিয়ে আগে registration হয়েছে। একই Gmail আবার ব্যবহার করা যাবে না।' });
    if (phoneCheck.data) return json(res, 409, { error: 'এই phone number দিয়ে আগে registration হয়েছে। একই number আবার ব্যবহার করা যাবে না।' });
    const { data: meeting, error: meetingError } = await client.from('meeting_settings').select('join_url').eq('id', 'default').maybeSingle();
    if (meetingError) throw meetingError;
    if (!meeting?.join_url) return json(res, 409, { error: 'আয়োজক এখনো meeting/group link যোগ করেননি।' });
    const { error } = await client.from('registrations').insert({ name, email, phone, phone_key, email_key, country, interest });
    if (error?.code === '23505') return json(res, 409, { error: 'এই Gmail বা phone number দিয়ে আগে registration হয়েছে।' });
    if (error) throw error;
    return json(res, 200, { ok: true, join_url: meeting.join_url });
  } catch {
    return json(res, 503, { error: 'Registration এখন সম্পন্ন করা যাচ্ছে না। পরে আবার চেষ্টা করুন।' });
  }
}

