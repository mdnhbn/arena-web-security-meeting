import { createClient } from '@supabase/supabase-js';

let singleton;
export function db() {
  if (singleton) return singleton;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Database configuration is missing');
  singleton = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  return singleton;
}

