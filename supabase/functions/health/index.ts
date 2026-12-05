// Edge Function: health
// Keep-alive endpoint to prevent Supabase Free tier hibernation
// Call this endpoint every 3-4 days via external cron (UptimeRobot, cron-job.org)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Read the new publishable key (replaces deprecated anon key)
    const publishableKeys = JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}')
    const publishableKey = publishableKeys['default']

    if (!publishableKey) {
      throw new Error('SUPABASE_PUBLISHABLE_KEYS not configured')
    }

    // Simple query to keep database active
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      publishableKey
    )

    const { data, error } = await supabaseClient
      .from('deliveries')
      .select('id')
      .limit(1)

    if (error) throw error

    return new Response(
      JSON.stringify({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        message: 'QR Entrega API is running',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({
        status: 'error',
        message: error.message,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
