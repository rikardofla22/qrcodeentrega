import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { LocationRecord, LocationResident } from '../types/address';
import {
  OBSERVATION_CHIPS,
  type DeliveryStatus,
  type DeliveryWithAddress,
} from '../types/delivery';
import {
  getLocationByQrToken,
  getLocationResidents,
} from '../services/addressService';
import {
  createDeliveryForResident,
  getDeliveryByQrToken,
  submitDeliveryEvent,
  uploadDeliveryPhoto,
} from '../services/deliveryService';
import { useImageCompression } from '../hooks/useImageCompression';
import { AddressInstructionsCard } from '../components/delivery/AddressInstructionsCard';
import { DeliveryStatusButtons } from '../components/delivery/DeliveryStatusButtons';

export function DeliveryDriverPage() {
  const { qr_token } = useParams<{ qr_token: string }>();
  const [delivery, setDelivery] = useState<DeliveryWithAddress | null>(null);
  const [location, setLocation] = useState<LocationRecord | null>(null);
  const [residents, setResidents] = useState<LocationResident[]>([]);
  const [selectedResident, setSelectedResident] = useState<LocationResident | null>(null);
  const [residentSearch, setResidentSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedStatus, setSelectedStatus] = useState<DeliveryStatus | null>(null);
  const [observation, setObservation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    compressedBlob,
    previewUrl,
    isCompressing,
    compressionError,
    handleFileChange,
    clearPhoto,
  } = useImageCompression();

  useEffect(() => {
    if (!qr_token) {
      setLoadError('QR Code inválido.');
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    async function loadQrTarget(token: string) {
      const loc = await getLocationByQrToken(token);
      if (loc) {
        const locResidents = await getLocationResidents(loc.id);
        if (!active) return;
        setLocation(loc);
        setResidents(locResidents);
        if (locResidents.length === 1) {
          setSelectedResident(locResidents[0]);
        }
        return;
      }

      const data = await getDeliveryByQrToken(token);
      if (active) setDelivery(data);
    }

    loadQrTarget(qr_token)
      .catch((err) => {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Erro ao carregar entrega.');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [qr_token]);

  const filteredResidents = useMemo(() => {
    const query = residentSearch.trim().toLowerCase();
    if (!query) return residents;
    return residents.filter((r) => {
      const searchable = [
        r.details.recipientName,
        r.details.block,
        r.details.apartment,
        r.details.houseIdentifier,
        r.formatted_instructions,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return searchable.includes(query);
    });
  }, [residents, residentSearch]);

  const handleSubmit = async () => {
    if ((!delivery && !selectedResident) || !selectedStatus) {
      setSubmitError('Selecione um status antes de enviar.');
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      let targetDeliveryId = delivery?.id;
      if (!targetDeliveryId && selectedResident) {
        const created = await createDeliveryForResident(selectedResident);
        targetDeliveryId = created.id;
      }

      if (!targetDeliveryId) {
        throw new Error('Não foi possível identificar a entrega.');
      }

      let photoUrl: string | undefined;
      if (compressedBlob) {
        photoUrl = await uploadDeliveryPhoto(targetDeliveryId, compressedBlob, 'image/jpeg');
      }

      await submitDeliveryEvent({
        deliveryId: targetDeliveryId,
        status: selectedStatus,
        observation,
        photoUrl,
      });

      setIsSubmitted(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erro ao registrar entrega.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-sm">
        Carregando dados da entrega...
      </div>
    );
  }

  if (loadError || (!delivery && !location)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-2xl p-6 text-center space-y-2">
          <p className="text-red-700 font-semibold">Não foi possível abrir esta entrega</p>
          <p className="text-sm text-slate-600">{loadError ?? 'QR Code não encontrado.'}</p>
        </div>
      </div>
    );
  }

  const activeInstructions =
    selectedResident?.formatted_instructions ??
    delivery?.user_addresses?.formatted_instructions ??
    '';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3.5 sticky top-0 z-10">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">🚚</span>
            <h1 className="font-bold text-slate-900 text-base sm:text-lg">
              QR Entrega — Painel do Entregador
            </h1>
          </div>
          {location && selectedResident && residents.length > 1 && (
            <button
              type="button"
              onClick={() => {
                setSelectedResident(null);
                setSelectedStatus(null);
                setIsSubmitted(false);
              }}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Trocar morador
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-6 space-y-5">
        {location && !selectedResident ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Selecione o destinatário
              </p>
              <h2 className="text-lg font-bold text-slate-900">{location.name}</h2>
              <p className="text-xs text-slate-500">
                {location.street}, {location.main_number} — {location.neighborhood}
              </p>
            </div>

            {residents.length === 0 ? (
              <p className="text-sm text-slate-600 py-4 text-center">
                Nenhum morador cadastrado neste local ainda.
              </p>
            ) : (
              <>
                <input
                  type="search"
                  value={residentSearch}
                  onChange={(e) => setResidentSearch(e.target.value)}
                  placeholder="Buscar por nome, bloco, apto ou casa..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredResidents.map((resident) => {
                    const unitLabel = [
                      resident.details.block && `Bloco ${resident.details.block}`,
                      resident.details.apartment && `Apto ${resident.details.apartment}`,
                      resident.details.houseIdentifier,
                    ]
                      .filter(Boolean)
                      .join(' · ');

                    return (
                      <button
                        key={resident.id}
                        type="button"
                        onClick={() => setSelectedResident(resident)}
                        className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 transition-colors"
                      >
                        <p className="font-semibold text-slate-900 text-sm">
                          {resident.details.recipientName || 'Morador'}
                        </p>
                        {unitLabel && (
                          <p className="text-xs font-medium text-emerald-700 mt-0.5">
                            {unitLabel}
                          </p>
                        )}
                      </button>
                    );
                  })}
                  {filteredResidents.length === 0 && (
                    <p className="text-sm text-slate-500 text-center py-3">
                      Nenhum morador encontrado para "{residentSearch}".
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            {activeInstructions && (
              <AddressInstructionsCard formattedInstructions={activeInstructions} />
            )}

        {isSubmitted ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
            <p className="text-emerald-900 font-bold text-base">
              Atualização registrada com sucesso!
            </p>
            <p className="text-sm text-emerald-700">
              O destinatário já foi notificado. Obrigado!
            </p>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-5">
            <DeliveryStatusButtons
              selectedStatus={selectedStatus}
              onSelect={setSelectedStatus}
              disabled={isSubmitting}
            />

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Observação rápida (opcional)
              </label>
              <div className="flex flex-wrap gap-2">
                {OBSERVATION_CHIPS.map((chip) => {
                  const active = observation === chip;
                  return (
                    <button
                      key={chip}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setObservation(chip)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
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
              <textarea
                rows={2}
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                disabled={isSubmitting}
                placeholder="Ou digite uma observação para o destinatário..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Foto do comprovante (opcional)
              </label>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                disabled={isSubmitting || isCompressing}
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
              />
              {isCompressing && (
                <p className="text-xs text-slate-500">Comprimindo foto...</p>
              )}
              {compressionError && (
                <p className="text-xs text-red-600">{compressionError}</p>
              )}
              {previewUrl && (
                <div className="space-y-2">
                  <img
                    src={previewUrl}
                    alt="Prévia do comprovante"
                    className="w-full max-h-56 object-cover rounded-xl border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={clearPhoto}
                    disabled={isSubmitting}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Remover foto
                  </button>
                </div>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3"
              >
                {submitError}
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || isCompressing || !selectedStatus}
              className="w-full px-4 py-3 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? 'Enviando...' : 'Registrar atualização'}
            </button>
          </div>
        )}
          </>
        )}
      </main>
    </div>
  );
}
