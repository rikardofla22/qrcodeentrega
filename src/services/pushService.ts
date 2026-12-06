import { supabase } from './supabaseClient';

export interface SavePushSubscriptionParams {
  deliveryId: string;
  subscription: PushSubscription;
}

/**
 * Persists a Web Push subscription in Supabase `push_subscriptions`.
 */
export async function savePushSubscription({
  deliveryId,
  subscription,
}: SavePushSubscriptionParams): Promise<void> {
  const json = subscription.toJSON();
  const endpoint = json.endpoint;
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;

  if (!endpoint || !p256dh || !auth) {
    throw new Error('Assinatura de notificação incompleta.');
  }

  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id ?? null;

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      delivery_id: deliveryId,
      user_id: userId,
      endpoint,
      p256dh,
      auth,
    },
    { onConflict: 'endpoint' }
  );

  if (error) {
    throw new Error(`Erro ao salvar notificação: ${error.message}`);
  }
}
