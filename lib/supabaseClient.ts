'use client';

import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabase: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (supabase) return supabase;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  if (!url || !key) {
    throw new Error('Missing Supabase env variables. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local');
  }

  // optional debug (remove after verifying)
  // console.log('Supabase URL:', url);
  // console.log('Supabase key start/end:', key.slice(0,6), '...', key.slice(-6));

  supabase = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true },
  });

  return supabase;
}
