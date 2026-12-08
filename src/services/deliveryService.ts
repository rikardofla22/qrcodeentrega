import { supabase } from './supabaseClient';
import type { LocationResident } from '../types/address';
import type { DeliveryEvent, DeliveryStatus, DeliveryWithAddress } from '../types/delivery';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/webp', 'image/png'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Creates a new delivery record for an address and returns its generated qr_token.
 */
export async function createDeliveryForAddress(
  addressId: string
): Promise<{ id: string; qr_token: string }> {
  const { data: authData } = await supabase.auth.getUser();
  const customerId = authData.user?.id;
  if (!customerId) {
    throw new Error('Usuário não autenticado.');
  }

  const customerName =
    (typeof authData.user?.user_metadata?.full_name === 'string' &&
      authData.user.user_metadata.full_name.trim()) ||
    authData.user?.email ||
    'Cliente';

  const { data: addressData } = await supabase
    .from('user_addresses')
    .select('details')
    .eq('id', addressId)
    .single();

  const detailsObj = (addressData?.details ?? {}) as Record<string, unknown>;
  const rawWhatsapp =
    typeof detailsObj.whatsapp === 'string'
      ? detailsObj.whatsapp.replace(/\D/g, '')
      : '';
  const customerWhatsapp = rawWhatsapp || authData.user?.phone || '00000000000';

  const { data, error } = await supabase
    .from('deliveries')
    .insert({
      customer_id: customerId,
      customer_name: customerName,
      customer_whatsapp: customerWhatsapp,
      address_id: addressId,
    })
    .select('id, qr_token')
    .single();

  if (error || !data) {
    throw new Error(`Erro ao gerar entrega: ${error?.message ?? 'desconhecido'}`);
  }

  return data;
}

/**
 * Creates a delivery record for a specific resident selected by the courier at a shared location.
 */
export async function createDeliveryForResident(
  resident: LocationResident
): Promise<{ id: string; qr_token: string }> {
  const customerName =
    resident.details.recipientName?.trim() || 'Morador';
  const rawWhatsapp = resident.details.whatsapp
    ? resident.details.whatsapp.replace(/\D/g, '')
    : '';
  const customerWhatsapp = rawWhatsapp || '00000000000';

  const { data, error } = await supabase
    .from('deliveries')
    .insert({
      customer_id: resident.user_id,
      customer_name: customerName,
      customer_whatsapp: customerWhatsapp,
      address_id: resident.id,
    })
    .select('id, qr_token')
    .single();

  if (error || !data) {
    throw new Error(`Erro ao registrar entrega para o morador: ${error?.message ?? 'desconhecido'}`);
  }

  return data;
}

/**
 * Fetches a delivery and its formatted address instructions by public qr_token.
 */
export async function getDeliveryByQrToken(
  qrToken: string
): Promise<DeliveryWithAddress> {
  const { data, error } = await supabase
    .from('deliveries')
    .select(
      `
      id,
      qr_token,
      current_status,
      created_at,
      user_addresses (
        formatted_instructions,
        street,
        main_number,
        neighborhood,
        city
      )
    `
    )
    .eq('qr_token', qrToken)
    .single();

  if (error) {
    throw new Error(`Erro ao carregar entrega: ${error.message}`);
  }
  if (!data) {
    throw new Error('Entrega não encontrada ou QR Code inválido.');
  }

  return data as unknown as DeliveryWithAddress;
}

/**
 * Fetches timeline events for a delivery ordered from newest to oldest.
 */
export async function getDeliveryEvents(
  deliveryId: string
): Promise<DeliveryEvent[]> {
  const { data, error } = await supabase
    .from('delivery_events')
    .select('id, delivery_id, status, observation, photo_url, created_at')
    .eq('delivery_id', deliveryId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Erro ao carregar histórico: ${error.message}`);
  }

  return (data ?? []) as DeliveryEvent[];
}

export interface CustomerDeliveryItem {
  id: string;
  qr_token: string;
  current_status: DeliveryStatus;
  created_at: string;
  user_addresses: {
    street: string;
    main_number: string;
    neighborhood: string;
    city: string;
  } | null;
}

/**
 * Lists deliveries belonging to the currently authenticated customer.
 */
export async function getCustomerDeliveries(): Promise<CustomerDeliveryItem[]> {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id;
  if (!userId) return [];

  const { data, error } = await supabase
    .from('deliveries')
    .select(
      `
      id,
      qr_token,
      current_status,
      created_at,
      user_addresses (
        street,
        main_number,
        neighborhood,
        city
      )
    `
    )
    .eq('customer_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Erro ao carregar entregas: ${error.message}`);
  }

  return (data ?? []) as unknown as CustomerDeliveryItem[];
}

/**
 * Uploads a compressed delivery proof photo to Supabase Storage.
 */
export async function uploadDeliveryPhoto(
  deliveryId: string,
  file: Blob,
  mimeType = 'image/jpeg'
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    throw new Error('Formato de imagem inválido. Use JPEG, PNG ou WebP.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('A foto excede o limite de 5 MB.');
  }

  const ext = mimeType === 'image/webp' ? 'webp' : mimeType === 'image/png' ? 'png' : 'jpg';
  const uniqueName = `${deliveryId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('delivery-photos')
    .upload(uniqueName, file, {
      contentType: mimeType,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Erro ao enviar foto: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from('delivery-photos').getPublicUrl(uniqueName);
  return data.publicUrl;
}

/**
 * Records a delivery event and triggers push/WhatsApp notification (non-blocking on notification failure).
 */
export async function submitDeliveryEvent(params: {
  deliveryId: string;
  status: DeliveryStatus;
  observation?: string;
  photoUrl?: string;
}): Promise<void> {
  const { deliveryId, status, observation, photoUrl } = params;

  const { error: insertError } = await supabase.from('delivery_events').insert({
    delivery_id: deliveryId,
    status,
    observation: observation?.trim() || null,
    photo_url: photoUrl || null,
  });

  if (insertError) {
    throw new Error(`Erro ao registrar entrega: ${insertError.message}`);
  }

  // Trigger notification Edge Function without breaking the delivery save if it fails
  try {
    await supabase.functions.invoke('notify-delivery-update', {
      body: {
        delivery_id: deliveryId,
        status,
        observation: observation?.trim() || undefined,
        photo_url: photoUrl || undefined,
      },
    });
  } catch (err) {
    console.warn('Notification trigger failed (delivery event was saved):', err);
  }
}
