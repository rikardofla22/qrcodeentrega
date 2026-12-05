import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env.local file.'
  )
}

// Use the new publishable key (sb_publishable_xxx)
// This replaces the deprecated anon key and will work beyond January 2027
export const supabase = createClient(supabaseUrl, supabasePublishableKey)
