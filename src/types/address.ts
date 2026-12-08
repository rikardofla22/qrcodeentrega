// Centralized address types and location constants (AGENTS.md)

export type LocationType =
  | 'casa'
  | 'condominio'
  | 'vila_quintal'
  | 'sitio_parque'
  | 'comercio';

export interface LocationTypeOption {
  value: LocationType;
  label: string;
  description: string;
  emoji: string;
}

export const LOCATION_TYPE_OPTIONS: readonly LocationTypeOption[] = [
  {
    value: 'casa',
    label: 'Casa individual',
    description: 'Casa com acesso direto pela rua',
    emoji: '🏠',
  },
  {
    value: 'condominio',
    label: 'Condomínio / Prédio',
    description: 'Apartamento ou casa em condomínio fechado',
    emoji: '🏢',
  },
  {
    value: 'vila_quintal',
    label: 'Vila / Quintal',
    description: 'Várias casas no mesmo terreno ou viela',
    emoji: '🏘️',
  },
  {
    value: 'sitio_parque',
    label: 'Sítio / Parque / Rural',
    description: 'Chácara, sítio, estrada ou área rural',
    emoji: '🌳',
  },
  {
    value: 'comercio',
    label: 'Comércio / Trabalho',
    description: 'Loja, escritório, galpão ou empresa',
    emoji: '🏪',
  },
] as const;

export interface AddressDetails {
  // Casa
  gateColor?: string;
  hasDog?: boolean;
  // Condominio
  condoName?: string;
  block?: string;
  apartment?: string;
  hasConcierge?: boolean;
  // Vila / Quintal
  houseIdentifier?: string;
  accessHint?: string;
  // Sitio / Parque
  kmOrReference?: string;
  dirtRoad?: boolean;
  // Comercio
  businessName?: string;
  businessHours?: string;
  recipientSector?: string;
  // Shared
  recipientName?: string;
  whatsapp?: string;
  deliveryPreference?: string;
  referencePoint?: string;
}

export interface UserAddressPayload {
  location_id?: string;
  location_type: LocationType;
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement?: string;
  details: AddressDetails;
  formatted_instructions: string;
  whatsapp?: string;
}

export interface LocationRecord {
  id: string;
  qr_token: string;
  name: string;
  location_type: LocationType;
  cep: string;
  street: string;
  main_number: string;
  neighborhood: string;
  city: string;
  created_by: string | null;
  created_at: string;
}

export interface LocationResident {
  id: string;
  user_id: string;
  location_id: string;
  location_type: LocationType;
  details: AddressDetails;
  formatted_instructions: string;
  street: string;
  main_number: string;
  neighborhood: string;
  city: string;
}

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}
