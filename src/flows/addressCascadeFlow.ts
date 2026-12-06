import type { AddressDetails, LocationType, UserAddressPayload } from '../types/address';
import { formatAddressInstructions } from '../utils/addressFormatter';

export type OnboardingStep =
  | 'location_type'
  | 'cep'
  | 'base_address'
  | 'location_details'
  | 'preferences'
  | 'summary'
  | 'completed';

export interface CascadeState {
  step: OnboardingStep;
  history: OnboardingStep[];
  locationType: LocationType | null;
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  complement: string;
  details: AddressDetails;
  savedAddressId: string | null;
}

export const INITIAL_CASCADE_STATE: CascadeState = {
  step: 'location_type',
  history: [],
  locationType: null,
  cep: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  complement: '',
  details: {},
  savedAddressId: null,
};

export const STEP_PROMPTS: Record<OnboardingStep, string> = {
  location_type: 'Olá! Vamos cadastrar seu endereço para facilitar suas entregas. Que tipo de local é esse?',
  cep: 'Qual é o CEP do endereço?',
  base_address: 'Confira o endereço encontrado e informe o número:',
  location_details: 'Agora me conte alguns detalhes específicos para o entregador não se perder:',
  preferences: 'Quer deixar algum ponto de referência ou preferência de entrega?',
  summary: 'Tudo certo! Confira como o entregador vai visualizar suas instruções:',
  completed: 'Endereço cadastrado com sucesso!',
};

export const DELIVERY_PREFERENCE_CHIPS = [
  'Entregar em mãos',
  'Pode deixar na portaria',
  'Deixar com vizinho',
  'Ligar ao chegar',
] as const;

export function goToStep(state: CascadeState, nextStep: OnboardingStep): CascadeState {
  return {
    ...state,
    history: [...state.history, state.step],
    step: nextStep,
  };
}

export function goBackStep(state: CascadeState): CascadeState {
  if (state.history.length === 0) return state;
  const previous = state.history[state.history.length - 1];
  return {
    ...state,
    step: previous,
    history: state.history.slice(0, -1),
  };
}

export function buildAddressPayload(state: CascadeState): UserAddressPayload {
  const location_type: LocationType = state.locationType ?? 'casa';
  const base = {
    location_type,
    cep: state.cep,
    street: state.street.trim(),
    number: state.number.trim(),
    neighborhood: state.neighborhood.trim(),
    city: state.city.trim(),
    state: state.state.trim().toUpperCase(),
    complement: state.complement.trim() || undefined,
    details: state.details,
  };

  return {
    ...base,
    formatted_instructions: formatAddressInstructions(base),
  };
}
