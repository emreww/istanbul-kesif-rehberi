import { createClient } from '@supabase/supabase-js'

/** Oturumsuz sunucu istemcisi: herkese açık ve önbelleğe alınan veriler için (cookie okumaz). */
export const createPublicClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
