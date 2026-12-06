import type { AddressDetails, LocationType } from '../../types/address';

interface ConditionalDetailsFormProps {
  locationType: LocationType;
  details: AddressDetails;
  onChange: (updated: AddressDetails) => void;
}

export function ConditionalDetailsForm({
  locationType,
  details,
  onChange,
}: ConditionalDetailsFormProps) {
  const update = <K extends keyof AddressDetails>(key: K, value: AddressDetails[K]) => {
    onChange({ ...details, [key]: value });
  };

  if (locationType === 'casa') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Cor ou característica do portão/fachada
          </label>
          <input
            type="text"
            value={details.gateColor ?? ''}
            onChange={(e) => update('gateColor', e.target.value)}
            placeholder="Ex.: Portão cinza com muro branco"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(details.hasDog)}
            onChange={(e) => update('hasDog', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
          />
          Há cachorro no local (avisar o entregador)
        </label>
      </div>
    );
  }

  if (locationType === 'condominio') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Nome do condomínio / edifício
          </label>
          <input
            type="text"
            value={details.condoName ?? ''}
            onChange={(e) => update('condoName', e.target.value)}
            placeholder="Ex.: Residencial Parque das Flores"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Bloco / Torre
            </label>
            <input
              type="text"
              value={details.block ?? ''}
              onChange={(e) => update('block', e.target.value)}
              placeholder="Ex.: B"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Apartamento / Casa
            </label>
            <input
              type="text"
              value={details.apartment ?? ''}
              onChange={(e) => update('apartment', e.target.value)}
              placeholder="Ex.: 402"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>
        </div>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(details.hasConcierge)}
            onChange={(e) => update('hasConcierge', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
          />
          Possui portaria 24h / recepção
        </label>
      </div>
    );
  }

  if (locationType === 'vila_quintal') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Identificação da sua casa no quintal/vila
          </label>
          <input
            type="text"
            value={details.houseIdentifier ?? ''}
            onChange={(e) => update('houseIdentifier', e.target.value)}
            placeholder="Ex.: Casa 3 (fundos, porta azul)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Como acessar / qual campainha tocar
          </label>
          <input
            type="text"
            value={details.accessHint ?? ''}
            onChange={(e) => update('accessHint', e.target.value)}
            placeholder="Ex.: Entrar pelo corredor lateral à direita"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
      </div>
    );
  }

  if (locationType === 'sitio_parque') {
    return (
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Km, estrada ou referência rural
          </label>
          <input
            type="text"
            value={details.kmOrReference ?? ''}
            onChange={(e) => update('kmOrReference', e.target.value)}
            placeholder="Ex.: Estrada do Limoeiro, Km 4, porteira verde"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(details.dirtRoad)}
            onChange={(e) => update('dirtRoad', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
          />
          Há trecho em estrada de terra
        </label>
      </div>
    );
  }

  // comercio
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Nome do comércio / empresa
        </label>
        <input
          type="text"
          value={details.businessName ?? ''}
          onChange={(e) => update('businessName', e.target.value)}
          placeholder="Ex.: Padaria Estrela"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Procurar por / Setor
          </label>
          <input
            type="text"
            value={details.recipientSector ?? ''}
            onChange={(e) => update('recipientSector', e.target.value)}
            placeholder="Ex.: Recepção / Maria"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Horário de funcionamento
          </label>
          <input
            type="text"
            value={details.businessHours ?? ''}
            onChange={(e) => update('businessHours', e.target.value)}
            placeholder="Ex.: Seg a Sex, 08h às 18h"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
      </div>
    </div>
  );
}
