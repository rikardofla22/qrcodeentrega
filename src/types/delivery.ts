// Centralized delivery types, statuses, semantic colors, and observation chips (AGENTS.md)

export type DeliveryStatus =
  | 'pending'
  | 'delivered'
  | 'left_at_counter_third_party'
  | 'not_delivered_issue';

export interface DeliveryStatusConfig {
  value: DeliveryStatus;
  label: string;
  shortLabel: string;
  buttonClass: string;
  badgeClass: string;
  emoji: string;
}

export const DELIVERY_STATUS_OPTIONS: readonly DeliveryStatusConfig[] = [
  {
    value: 'delivered',
    label: 'Entregue ao destinatário',
    shortLabel: 'Entregue',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    emoji: '✅',
  },
  {
    value: 'left_at_counter_third_party',
    label: 'Deixado na portaria / terceiro',
    shortLabel: 'Portaria / Terceiro',
    buttonClass: 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    emoji: '📦',
  },
  {
    value: 'not_delivered_issue',
    label: 'Não entregue / Ocorrência',
    shortLabel: 'Não entregue',
    buttonClass: 'bg-red-600 hover:bg-red-700 text-white border-red-700',
    badgeClass: 'bg-red-100 text-red-800 border-red-200',
    emoji: '⚠️',
  },
] as const;

export const OBSERVATION_CHIPS: readonly string[] = [
  'Recebido pelo próprio',
  'Deixado com porteiro',
  'Deixado com vizinho',
  'Portão fechado / ninguém atendeu',
  'Endereço não localizado',
] as const;

export interface DeliveryEvent {
  id: string;
  delivery_id: string;
  status: DeliveryStatus;
  observation: string | null;
  photo_url: string | null;
  created_at: string;
}

export function getStatusConfig(status: DeliveryStatus): DeliveryStatusConfig | null {
  return DELIVERY_STATUS_OPTIONS.find((item) => item.value === status) ?? null;
}

export interface DeliveryWithAddress {
  id: string;
  qr_token: string;
  current_status: DeliveryStatus;
  created_at: string;
  user_addresses: {
    formatted_instructions: string;
    street: string;
    main_number: string;
    neighborhood: string;
    city: string;
  } | null;
}
