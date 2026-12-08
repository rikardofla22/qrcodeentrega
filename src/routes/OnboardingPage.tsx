import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getCurrentUser } from '../services/authService';
import {
  buildAddressPayload,
  DELIVERY_PREFERENCE_CHIPS,
  goBackStep,
  goToStep,
  INITIAL_CASCADE_STATE,
  STEP_PROMPTS,
  type CascadeState,
  type OnboardingStep,
} from '../flows/addressCascadeFlow';
import {
  LOCATION_TYPE_OPTIONS,
  type LocationRecord,
  type LocationType,
} from '../types/address';
import { formatCep, isValidCep } from '../utils/addressFormatter';
import {
  createLocation,
  fetchAddressByCep,
  getLocationByQrToken,
  getUserAddresses,
  saveUserAddress,
  type SavedAddressItem,
} from '../services/addressService';
import { createDeliveryForAddress } from '../services/deliveryService';
import { QuestionBubble } from '../components/onboarding/QuestionBubble';
import { QuickReplyButtons } from '../components/onboarding/QuickReplyButtons';
import { ConditionalDetailsForm } from '../components/onboarding/ConditionalDetailsForm';
import { AddressSummaryCard } from '../components/onboarding/AddressSummaryCard';

const STEP_ORDER: Record<OnboardingStep, number> = {
  location_type: 1,
  cep: 2,
  base_address: 3,
  location_details: 4,
  preferences: 5,
  summary: 6,
  completed: 6,
};

const TOTAL_STEPS = 6;

export function OnboardingPage() {
  const [searchParams] = useSearchParams();
  const localTokenParam = searchParams.get('local');
  const [linkedLocation, setLinkedLocation] = useState<LocationRecord | null>(null);
  const [state, setState] = useState<CascadeState>(INITIAL_CASCADE_STATE);
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreatingDelivery, setIsCreatingDelivery] = useState(false);
  const [generatedQrToken, setGeneratedQrToken] = useState<string | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddressItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    getCurrentUser().then((user) => {
      const fullName = user?.user_metadata?.full_name;
      if (typeof fullName === 'string' && fullName.trim()) {
        setState((prev) => ({
          ...prev,
          details: {
            ...prev.details,
            recipientName: prev.details.recipientName || fullName.trim(),
          },
        }));
      }
    });

    getUserAddresses()
      .then(setSavedAddresses)
      .catch(() => {
        // Ignore initial list error
      });
  }, []);

  useEffect(() => {
    if (!localTokenParam) return;
    getLocationByQrToken(localTokenParam)
      .then((loc) => {
        if (!loc) {
          setErrorMessage('Local não encontrado para o link informado.');
          return;
        }
        setLinkedLocation(loc);
        setState((prev) => ({
          ...prev,
          step: 'location_details',
          locationType: loc.location_type,
          cep: loc.cep,
          street: loc.street,
          number: loc.main_number,
          neighborhood: loc.neighborhood,
          city: loc.city,
          details: {
            ...prev.details,
            ...(loc.location_type === 'condominio' ? { condoName: loc.name } : {}),
            ...(loc.location_type === 'comercio' ? { businessName: loc.name } : {}),
          },
        }));
      })
      .catch((err) => {
        setErrorMessage(err instanceof Error ? err.message : 'Erro ao carregar local.');
      });
  }, [localTokenParam]);

  const handleSelectLocationType = (locationType: LocationType) => {
    setErrorMessage(null);
    setState((prev) => goToStep({ ...prev, locationType }, 'cep'));
  };

  const handleCepLookup = async () => {
    if (!isValidCep(state.cep)) {
      setErrorMessage('Informe um CEP válido com 8 dígitos.');
      return;
    }

    setErrorMessage(null);
    setIsLoadingCep(true);
    try {
      const data = await fetchAddressByCep(state.cep);
      setState((prev) =>
        goToStep(
          {
            ...prev,
            street: data.logradouro || prev.street,
            neighborhood: data.bairro || prev.neighborhood,
            city: data.localidade || prev.city,
            state: data.uf || prev.state,
            complement: data.complemento || prev.complement,
          },
          'base_address'
        )
      );
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao buscar CEP.');
    } finally {
      setIsLoadingCep(false);
    }
  };

  const handleBaseAddressNext = () => {
    if (
      !state.details.recipientName?.trim() ||
      !state.street.trim() ||
      !state.number.trim() ||
      !state.city.trim() ||
      !state.state.trim()
    ) {
      setErrorMessage('Preencha nome de quem recebe, rua, número, cidade e UF para continuar.');
      return;
    }
    setErrorMessage(null);
    setState((prev) => goToStep(prev, 'location_details'));
  };

  const handleDetailsNext = () => {
    setErrorMessage(null);
    setState((prev) => goToStep(prev, 'preferences'));
  };

  const handlePreferencesNext = () => {
    setErrorMessage(null);
    setState((prev) => goToStep(prev, 'summary'));
  };

  const handleConfirmSave = async () => {
    setErrorMessage(null);
    setIsSaving(true);
    try {
      const payload = buildAddressPayload(state);
      let locationId = linkedLocation?.id;
      let locationQrToken = linkedLocation?.qr_token;

      if (!locationId) {
        const locationName =
          state.details.condoName?.trim() ||
          state.details.businessName?.trim() ||
          `${payload.street}, ${payload.number}`;
        const createdLocation = await createLocation({
          name: locationName,
          location_type: payload.location_type,
          cep: payload.cep,
          street: payload.street,
          main_number: payload.number,
          neighborhood: payload.neighborhood,
          city: payload.city,
        });
        locationId = createdLocation.id;
        locationQrToken = createdLocation.qr_token;
      }

      const { id } = await saveUserAddress({
        ...payload,
        location_id: locationId,
      });

      if (locationQrToken) {
        setGeneratedQrToken(locationQrToken);
      }
      setState((prev) => goToStep({ ...prev, savedAddressId: id }, 'completed'));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao salvar endereço.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setErrorMessage(null);
    setGeneratedQrToken(null);
    setState(INITIAL_CASCADE_STATE);
  };

  const handleGenerateDelivery = async (addressId?: string) => {
    const targetId = addressId ?? state.savedAddressId;
    if (!targetId) return;
    setErrorMessage(null);
    setIsCreatingDelivery(true);
    try {
      const { qr_token } = await createDeliveryForAddress(targetId);
      setGeneratedQrToken(qr_token);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao gerar QR Code.');
    } finally {
      setIsCreatingDelivery(false);
    }
  };

  const currentStepNumber = STEP_ORDER[state.step];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3.5 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">📦</span>
            <h1 className="font-bold text-slate-900 text-base sm:text-lg">
              QR Entrega — Cadastro de Endereço
            </h1>
          </div>
          {state.history.length > 0 && state.step !== 'completed' && (
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setState((prev) => goBackStep(prev));
              }}
              className="text-sm font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
            >
              ← Voltar
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-5">
        {savedAddresses.length > 0 && state.step === 'location_type' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-semibold text-slate-800">
              Meus endereços salvos
            </h2>
            <div className="space-y-2.5">
              {savedAddresses.map((addr) => (
                <div
                  key={addr.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <div className="text-sm text-slate-800">
                    <span className="font-semibold">
                      {addr.street}, {addr.main_number}
                    </span>{' '}
                    — {addr.neighborhood}, {addr.city}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleGenerateDelivery(addr.id)}
                    disabled={isCreatingDelivery}
                    className="px-3.5 py-2 rounded-xl bg-sky-700 text-white text-xs sm:text-sm font-semibold hover:bg-sky-800 disabled:opacity-60 transition cursor-pointer shrink-0"
                  >
                    {isCreatingDelivery ? 'Gerando...' : 'Gerar QR Code'}
                  </button>
                </div>
              ))}
            </div>

            {generatedQrToken && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3 text-center">
                <p className="text-sm font-semibold text-emerald-900">
                  QR Code da Entrega gerado!
                </p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`${window.location.origin}/e/${generatedQrToken}`)}`}
                  alt="QR Code da entrega"
                  className="mx-auto rounded-lg border border-slate-200"
                  width={200}
                  height={200}
                />
                <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                  <a
                    href={`/e/${generatedQrToken}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800"
                  >
                    Abrir tela do Entregador
                  </a>
                  <a
                    href={`/rastreio/${generatedQrToken}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
                  >
                    Abrir Rastreio do Cliente
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        <QuestionBubble
          message={STEP_PROMPTS[state.step]}
          stepNumber={state.step === 'completed' ? undefined : currentStepNumber}
          totalSteps={state.step === 'completed' ? undefined : TOTAL_STEPS}
        />

        {errorMessage && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3"
          >
            {errorMessage}
          </div>
        )}

        {state.step === 'location_type' && (
          <QuickReplyButtons
            items={LOCATION_TYPE_OPTIONS}
            selectedValue={state.locationType}
            onSelect={handleSelectLocationType}
          />
        )}

        {state.step === 'cep' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                CEP
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={state.cep}
                onChange={(e) => setState((prev) => ({ ...prev, cep: formatCep(e.target.value) }))}
                placeholder="00000-000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
            <button
              type="button"
              onClick={handleCepLookup}
              disabled={isLoadingCep}
              className="w-full px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 disabled:opacity-60 transition cursor-pointer"
            >
              {isLoadingCep ? 'Buscando CEP...' : 'Buscar endereço'}
            </button>
          </div>
        )}

        {state.step === 'base_address' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nome de quem recebe *
              </label>
              <input
                type="text"
                value={state.details.recipientName ?? ''}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    details: { ...prev.details, recipientName: e.target.value },
                  }))
                }
                placeholder="Nome completo do destinatário"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                WhatsApp para notificações (com DDD)
              </label>
              <input
                type="tel"
                inputMode="numeric"
                value={state.details.whatsapp ?? ''}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    details: { ...prev.details, whatsapp: e.target.value },
                  }))
                }
                placeholder="Ex.: 21999998888"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Rua / Avenida
                </label>
                <input
                  type="text"
                  value={state.street}
                  onChange={(e) => setState((prev) => ({ ...prev, street: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Número *
                </label>
                <input
                  type="text"
                  value={state.number}
                  onChange={(e) => setState((prev) => ({ ...prev, number: e.target.value }))}
                  placeholder="Ex.: 123"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Bairro
                </label>
                <input
                  type="text"
                  value={state.neighborhood}
                  onChange={(e) => setState((prev) => ({ ...prev, neighborhood: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Cidade
                </label>
                <input
                  type="text"
                  value={state.city}
                  onChange={(e) => setState((prev) => ({ ...prev, city: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  UF
                </label>
                <input
                  type="text"
                  maxLength={2}
                  value={state.state}
                  onChange={(e) => setState((prev) => ({ ...prev, state: e.target.value.toUpperCase() }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Complemento (opcional)
              </label>
              <input
                type="text"
                value={state.complement}
                onChange={(e) => setState((prev) => ({ ...prev, complement: e.target.value }))}
                placeholder="Ex.: Fundos, Lote 2"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <button
              type="button"
              onClick={handleBaseAddressNext}
              className="w-full px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 transition cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {state.step === 'location_details' && state.locationType && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <ConditionalDetailsForm
              locationType={state.locationType}
              details={state.details}
              onChange={(details) => setState((prev) => ({ ...prev, details }))}
            />
            <button
              type="button"
              onClick={handleDetailsNext}
              className="w-full px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 transition cursor-pointer"
            >
              Continuar
            </button>
          </div>
        )}

        {state.step === 'preferences' && (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Preferência rápida de entrega
              </label>
              <div className="flex flex-wrap gap-2">
                {DELIVERY_PREFERENCE_CHIPS.map((chip) => {
                  const active = state.details.deliveryPreference === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          details: { ...prev.details, deliveryPreference: chip },
                        }))
                      }
                      className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition cursor-pointer ${
                        active
                          ? 'bg-sky-700 text-white border-sky-700'
                          : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-sky-500'
                      }`}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Ponto de referência (opcional)
              </label>
              <input
                type="text"
                value={state.details.referencePoint ?? ''}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    details: { ...prev.details, referencePoint: e.target.value },
                  }))
                }
                placeholder="Ex.: Em frente à farmácia / próximo ao ponto de ônibus"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <button
              type="button"
              onClick={handlePreferencesNext}
              className="w-full px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 transition cursor-pointer"
            >
              Ver resumo
            </button>
          </div>
        )}

        {state.step === 'summary' && (
          <AddressSummaryCard
            formattedInstructions={buildAddressPayload(state).formatted_instructions}
            isSaving={isSaving}
            onConfirm={handleConfirmSave}
            onBack={() => setState((prev) => goBackStep(prev))}
          />
        )}

        {state.step === 'completed' && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4">
            <p className="text-emerald-900 font-medium text-sm sm:text-base">
              Seu endereço foi salvo com sucesso!
              {state.savedAddressId && (
                <span className="block text-xs text-emerald-700 mt-1">
                  ID do endereço: {state.savedAddressId}
                </span>
              )}
            </p>

            {!generatedQrToken ? (
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleGenerateDelivery()}
                  disabled={isCreatingDelivery}
                  className="px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 disabled:opacity-60 transition cursor-pointer"
                >
                  {isCreatingDelivery ? 'Gerando QR Code...' : 'Gerar QR Code da Entrega'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-xl border border-emerald-300 text-emerald-800 font-medium hover:bg-emerald-100 transition cursor-pointer"
                >
                  Cadastrar outro endereço
                </button>
              </div>
            ) : (
              <div className="bg-white border border-emerald-200 rounded-xl p-4 space-y-3 text-center">
                <p className="text-sm font-semibold text-slate-800">
                  QR Code da Entrega gerado!
                </p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`${window.location.origin}/e/${generatedQrToken}`)}`}
                  alt="QR Code da entrega"
                  className="mx-auto rounded-lg border border-slate-200"
                  width={200}
                  height={200}
                />
                <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                  <a
                    href={`/e/${generatedQrToken}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800"
                  >
                    Abrir tela do Entregador
                  </a>
                  <a
                    href={`/rastreio/${generatedQrToken}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
                  >
                    Abrir Rastreio do Cliente
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
