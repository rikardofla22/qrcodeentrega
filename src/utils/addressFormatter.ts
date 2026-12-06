import type { AddressDetails, LocationType, UserAddressPayload } from '../types/address';

/**
 * Formats a raw CEP string into 00000-000.
 */
export function formatCep(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

/**
 * Checks whether a CEP has 8 numeric digits.
 */
export function isValidCep(value: string): boolean {
  return value.replace(/\D/g, '').length === 8;
}

const LOCATION_LABELS: Record<LocationType, string> = {
  casa: 'Casa individual',
  condominio: 'Condomínio / Prédio',
  vila_quintal: 'Vila / Quintal',
  sitio_parque: 'Sítio / Parque / Rural',
  comercio: 'Comércio / Trabalho',
};

/**
 * Builds a single, clear instruction string for the delivery driver.
 * Used both in onboarding preview and persisted as formatted_instructions.
 */
export function formatAddressInstructions(
  payload: Omit<UserAddressPayload, 'formatted_instructions'>
): string {
  const { location_type, street, number, neighborhood, city, state, cep, complement, details } =
    payload;

  const lines: string[] = [
    ...(details.recipientName ? [`Destinatário: ${details.recipientName}`] : []),
    `${street}, ${number}${complement ? ` (${complement})` : ''} - ${neighborhood}, ${city}/${state} - CEP ${formatCep(cep)}`,
    `Tipo de local: ${LOCATION_LABELS[location_type]}`,
  ];

  appendLocationDetails(lines, location_type, details);

  if (details.referencePoint) {
    lines.push(`Ponto de referência: ${details.referencePoint}`);
  }
  if (details.deliveryPreference) {
    lines.push(`Preferência de entrega: ${details.deliveryPreference}`);
  }

  return lines.join('\n');
}

function appendLocationDetails(
  lines: string[],
  type: LocationType,
  details: AddressDetails
): void {
  if (type === 'casa') {
    if (details.gateColor) lines.push(`Portão/fachada: ${details.gateColor}`);
    if (details.hasDog !== undefined) {
      lines.push(details.hasDog ? 'Atenção: há cachorro no local.' : 'Sem cachorro solto.');
    }
  } else if (type === 'condominio') {
    if (details.condoName) lines.push(`Condomínio: ${details.condoName}`);
    const unitParts = [
      details.block ? `Bloco ${details.block}` : null,
      details.apartment ? `Apto/Casa ${details.apartment}` : null,
    ].filter(Boolean);
    if (unitParts.length > 0) lines.push(unitParts.join(' - '));
    if (details.hasConcierge !== undefined) {
      lines.push(details.hasConcierge ? 'Possui portaria.' : 'Sem portaria (chamar no interfone).');
    }
  } else if (type === 'vila_quintal') {
    if (details.houseIdentifier) lines.push(`Casa no quintal/vila: ${details.houseIdentifier}`);
    if (details.accessHint) lines.push(`Acesso: ${details.accessHint}`);
  } else if (type === 'sitio_parque') {
    if (details.kmOrReference) lines.push(`Localização rural: ${details.kmOrReference}`);
    if (details.dirtRoad !== undefined) {
      lines.push(details.dirtRoad ? 'Trecho com estrada de terra.' : 'Acesso asfaltado.');
    }
  } else if (type === 'comercio') {
    if (details.businessName) lines.push(`Estabelecimento: ${details.businessName}`);
    if (details.recipientSector) lines.push(`Procurar por / Setor: ${details.recipientSector}`);
    if (details.businessHours) lines.push(`Horário: ${details.businessHours}`);
  }
}
