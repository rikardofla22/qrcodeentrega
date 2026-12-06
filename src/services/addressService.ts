import { supabase } from './supabaseClient';
import type { UserAddressPayload, ViaCepResponse } from '../types/address';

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
 */
export async function saveUserAddress(
  payload: UserAddressPayload
): Promise<{ id: string }> {
  const { data: authData } = await supabase.auth.getUser();
  const userId = authData.user?.id ?? null;

  const detailsWithExtra = {
    ...payload.details,
    ...(payload.state ? { state: payload.state } : {}),
    ...(payload.complement ? { complement: payload.complement } : {}),
  };

  const { data, error } = await supabase
    .from('user_addresses')
    .insert({
      user_id: userId,
      location_type: payload.location_type,
      cep: payload.cep.replace(/\D/g, ''),
      street: payload.street,
      main_number: payload.number,
      neighborhood: payload.neighborhood,
      city: payload.city,
      details: detailsWithExtra,
      formatted_instructions: payload.formatted_instructions,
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
    .select('id, street, main_number, neighborhood, city, formatted_instructions')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Erro ao carregar endereços: ${error.message}`);
  }

  return (data ?? []) as SavedAddressItem[];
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

  const { error } = await supabase
    .from('user_addresses')
    .delete()
    .eq('id', addressId);

  if (error) {
    throw new Error(`Erro ao excluir endereço: ${error.message}`);
  }
}
