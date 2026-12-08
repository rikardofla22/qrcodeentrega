import { supabase } from './supabaseClient';
import type {
  LocationRecord,
  LocationResident,
  LocationType,
  UserAddressPayload,
  ViaCepResponse,
} from '../types/address';

const VIACEP_TIMEOUT_MS = 8000;

/**
 * Fetches address data from ViaCEP with timeout and error handling.
 */
export async function fetchAddressByCep(cep: string): Promise<ViaCepResponse> {
  const digits = cep.replace(/\D/g, '');
  if (digits.length !== 8) {
    throw new Error('CEP inválido. Informe 8 dígitos.');
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), VIACEP_TIMEOUT_MS);

  try {
    const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error('Não foi possível consultar o CEP no momento.');
    }

    const data: ViaCepResponse = await response.json();
    if (data.erro) {
      throw new Error('CEP não encontrado. Verifique os números informados.');
    }

    return data;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Tempo esgotado ao consultar o CEP. Tente novamente.');
    }
    throw err instanceof Error ? err : new Error('Erro ao consultar o CEP.');
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Persists a user address in Supabase `user_addresses` table.
 * Supports auth-less registration when location_id and whatsapp are provided.
 */
export async function saveUserAddress(
  payload: UserAddressPayload
): Promise<{ id: string }> {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id ?? null;

  // For unauthenticated users: either location_id OR details.whatsapp must be present
  // (location_id is set when registering via link; whatsapp when creating new location)
  if (!userId && !payload.location_id && !payload.details.whatsapp?.trim()) {
    throw new Error('Para cadastro sem login, informe WhatsApp.');
  }

  const detailsWithExtra = {
    ...payload.details,
    ...(payload.state ? { state: payload.state } : {}),
    ...(payload.complement ? { complement: payload.complement } : {}),
  };

  const { data, error } = await supabase
    .from('user_addresses')
    .insert({
      user_id: userId,
      location_id: payload.location_id ?? null,
      location_type: payload.location_type,
      cep: payload.cep.replace(/\D/g, ''),
      street: payload.street,
      main_number: payload.number,
      neighborhood: payload.neighborhood,
      city: payload.city,
      details: detailsWithExtra,
      formatted_instructions: payload.formatted_instructions,
      whatsapp: payload.details.whatsapp?.replace(/\D/g, '') || null,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(`Erro ao salvar endereço: ${error.message}`);
  }

  return { id: data.id };
}

export interface SavedAddressItem {
  id: string;
  street: string;
  main_number: string;
  neighborhood: string;
  city: string;
  formatted_instructions: string;
  location_id?: string | null;
  locations?: {
    qr_token: string;
    name: string;
  } | null;
}

/**
 * Lists saved addresses for the currently authenticated user.
 */
export async function getUserAddresses(): Promise<SavedAddressItem[]> {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id;
  if (!userId) return [];

  const { data, error } = await supabase
    .from('user_addresses')
    .select(`
      id, 
      street, 
      main_number, 
      neighborhood, 
      city, 
      formatted_instructions,
      location_id,
      locations (
        qr_token,
        name
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Erro ao carregar endereços: ${error.message}`);
  }

  // Transform array to single object (Supabase returns array for has-one relations)
  return ((data ?? []) as any[]).map((addr) => ({
    ...addr,
    locations: Array.isArray(addr.locations) && addr.locations.length > 0
      ? addr.locations[0]
      : null,
  })) as SavedAddressItem[];
}

/**
 * Deletes a saved address and its linked deliveries for the current user.
 */
export async function deleteUserAddress(addressId: string): Promise<void> {
  const { error: deliveriesError } = await supabase
    .from('deliveries')
    .delete()
    .eq('address_id', addressId);

  if (deliveriesError) {
    throw new Error(`Erro ao excluir entregas vinculadas: ${deliveriesError.message}`);
  }
}

export interface CreateLocationPayload {
  name: string;
  location_type: LocationType;
  cep: string;
  street: string;
  main_number: string;
  neighborhood: string;
  city: string;
}

/**
 * Creates a physical location (condominium, vila/quintal, house) with a single shared QR token.
 */
export async function createLocation(
  payload: CreateLocationPayload
): Promise<{ id: string; qr_token: string }> {
  const { data: authData } = await supabase.auth.getUser();
  const createdBy = authData.user?.id ?? null;

  const { data, error } = await supabase
    .from('locations')
    .insert({
      name: payload.name.trim(),
      location_type: payload.location_type,
      cep: payload.cep.replace(/\D/g, ''),
      street: payload.street,
      main_number: payload.main_number,
      neighborhood: payload.neighborhood,
      city: payload.city,
      created_by: createdBy,
    })
    .select('id, qr_token')
    .single();

  if (error || !data) {
    throw new Error(`Erro ao criar local: ${error?.message ?? 'desconhecido'}`);
  }

  return data;
}

/**
 * Fetches a location by its public qr_token. Returns null if not found.
 */
export async function getLocationByQrToken(
  qrToken: string
): Promise<LocationRecord | null> {
  const { data, error } = await supabase
    .from('locations')
    .select('id, qr_token, name, location_type, cep, street, main_number, neighborhood, city, created_by, created_at')
    .eq('qr_token', qrToken)
    .maybeSingle();

  if (error) {
    throw new Error(`Erro ao buscar local: ${error.message}`);
  }

  return (data as LocationRecord | null) ?? null;
}

/**
 * Lists all residents/units linked to a physical location.
 */
export async function getLocationResidents(
  locationId: string
): Promise<LocationResident[]> {
  const { data, error } = await supabase
    .from('user_addresses')
    .select('id, user_id, location_id, location_type, details, formatted_instructions, street, main_number, neighborhood, city')
    .eq('location_id', locationId)
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Erro ao listar moradores do local: ${error.message}`);
  }

  return (data ?? []) as LocationResident[];
}

/**
 * Lists all locations (optionally filtered by creator if authenticated).
 */
export async function getUserLocations(): Promise<LocationRecord[]> {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id;

  let query = supabase
    .from('locations')
    .select('id, qr_token, name, location_type, cep, street, main_number, neighborhood, city, created_by, created_at')
    .order('created_at', { ascending: false });

  // If authenticated, filter by created_by
  if (userId) {
    query = query.eq('created_by', userId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Erro ao carregar locais: ${error.message}`);
  }

  return (data ?? []) as LocationRecord[];
}
