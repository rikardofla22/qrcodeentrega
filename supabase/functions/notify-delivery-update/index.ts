// Edge Function: notify-delivery-update
// Sends Web Push notifications + WhatsApp fallback for delivery status updates

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface NotificationPayload {
  delivery_id: string
  status: string
  observation?: string
  photo_url?: string
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const payload: NotificationPayload = await req.json()
    const { delivery_id, status, observation, photo_url } = payload

    if (!delivery_id || !status) {
      throw new Error('Missing required fields: delivery_id and status')
    }

    // Initialize Supabase client with secret key (replaces deprecated service_role)
    // Read from new SUPABASE_SECRET_KEYS environment variable
    const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}')
    const secretKey = secretKeys['default']

    if (!secretKey) {
      throw new Error('SUPABASE_SECRET_KEYS not configured')
    }

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      secretKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Fetch delivery details
    const { data: delivery, error: deliveryError } = await supabaseAdmin
      .from('deliveries')
      .select('id, qr_token, customer_name, customer_whatsapp, customer_id')
      .eq('id', delivery_id)
      .single()

    if (deliveryError || !delivery) {
      throw new Error(`Delivery not found: ${delivery_id}`)
    }

    // Fetch push subscriptions for this delivery or user
    const { data: subscriptions, error: subsError } = await supabaseAdmin
      .from('push_subscriptions')
      .select('*')
      .or(`delivery_id.eq.${delivery_id},user_id.eq.${delivery.customer_id}`)

    if (subsError) {
      console.error('Error fetching subscriptions:', subsError)
    }

    // Prepare notification message
    const statusMessages: Record<string, string> = {
      pending: '📦 Sua entrega está a caminho',
      delivered: '✅ Entrega realizada com sucesso',
      left_at_counter_third_party: '📍 Entrega deixada no balcão/portaria',
      not_delivered_issue: '❌ Não foi possível realizar a entrega',
    }

    const title = 'QR Entrega - Atualização'
    const body = statusMessages[status] || 'Atualização da sua entrega'
    const fullMessage = observation ? `${body}\n\n${observation}` : body
    const trackingUrl = `${Deno.env.get('APP_URL') || 'https://qr-entrega.app'}/rastreio/${delivery.qr_token}`

    let pushSent = false
    let pushErrors = 0

    // Send Web Push notifications
    if (subscriptions && subscriptions.length > 0) {
      console.log(`Sending push to ${subscriptions.length} subscription(s)`)

      const webpush = await import('https://esm.sh/web-push@3.6.7')
      
      // Configure VAPID details
      const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')
      const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')
      const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:fabricadedesafios.tv@gmail.com'

      if (!vapidPublicKey || !vapidPrivateKey) {
        console.error('VAPID keys not configured')
      } else {
        webpush.setVapidDetails(
          vapidSubject,
          vapidPublicKey,
          vapidPrivateKey
        )

        // Send to each subscription
        for (const sub of subscriptions) {
          try {
            const pushSubscription = {
              endpoint: sub.endpoint,
              keys: {
                p256dh: sub.p256dh,
                auth: sub.auth,
              },
            }

            const notificationPayload = JSON.stringify({
              title,
              body: fullMessage,
              icon: '/icons/icon-192x192.png',
              badge: '/icons/icon-192x192.png',
              url: trackingUrl,
              data: {
                delivery_id,
                qr_token: delivery.qr_token,
                status,
              },
            })

            await webpush.sendNotification(pushSubscription, notificationPayload)
            pushSent = true
            console.log(`Push sent to ${sub.endpoint.substring(0, 50)}...`)
          } catch (error) {
            console.error(`Failed to send push to subscription ${sub.id}:`, error)
            pushErrors++
            
            // If subscription is invalid (410 Gone), delete it
            if (error.statusCode === 410) {
              await supabaseAdmin
                .from('push_subscriptions')
                .delete()
                .eq('id', sub.id)
              console.log(`Deleted invalid subscription ${sub.id}`)
            }
          }
        }
      }
    }

    // WhatsApp fallback via Whapi.Cloud
    let whatsappSent = false
    
    if (!pushSent && delivery.customer_whatsapp) {
      console.log('No active push subscriptions, attempting WhatsApp fallback')
      
      const whapiToken = Deno.env.get('WHAPI_TOKEN')
      
      if (!whapiToken) {
        console.error('WHAPI_TOKEN not configured')
      } else {
        try {
          const whatsappMessage = `${title}\n\n${fullMessage}\n\n🔗 Ver comprovante: ${trackingUrl}`
          
          const whapiResponse = await fetch('https://gate.whapi.cloud/messages/text', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${whapiToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              to: delivery.customer_whatsapp,
              body: whatsappMessage,
            }),
          })

          if (whapiResponse.ok) {
            whatsappSent = true
            console.log(`WhatsApp sent to ${delivery.customer_whatsapp}`)
          } else {
            const errorData = await whapiResponse.text()
            console.error(`WhatsApp API error:`, errorData)
          }
        } catch (error) {
          console.error('WhatsApp send error:', error)
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        delivery_id,
        notifications_sent: {
          push: pushSent,
          push_subscriptions: subscriptions?.length || 0,
          push_errors: pushErrors,
          whatsapp: whatsappSent,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Notification error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
