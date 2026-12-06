import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  getStatusConfig,
  type DeliveryEvent,
  type DeliveryWithAddress,
} from '../types/delivery';
import {
  getDeliveryByQrToken,
  getDeliveryEvents,
} from '../services/deliveryService';
import { usePushSubscription } from '../hooks/usePushSubscription';
import { AddressInstructionsCard } from '../components/delivery/AddressInstructionsCard';
import { DeliveryTimeline } from '../components/delivery/DeliveryTimeline';
import { PushNotificationBanner } from '../components/delivery/PushNotificationBanner';

export function CustomerTrackingPage() {
  const { qr_token } = useParams<{ qr_token: string }>();
  const [delivery, setDelivery] = useState<DeliveryWithAddress | null>(null);
  const [events, setEvents] = useState<DeliveryEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const push = usePushSubscription(delivery?.id ?? null);

  useEffect(() => {
    if (!qr_token) {
      setLoadError('QR Code inválido.');
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    getDeliveryByQrToken(qr_token)
      .then(async (deliveryData) => {
        if (!active) return;
        setDelivery(deliveryData);
        const eventList = await getDeliveryEvents(deliveryData.id);
        if (active) setEvents(eventList);
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : 'Erro ao carregar rastreio.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [qr_token]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-sm">
        Carregando rastreio da entrega...
      </div>
    );
  }

  if (loadError || !delivery) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-2xl p-6 text-center space-y-2">
          <p className="text-red-700 font-semibold">Rastreio não encontrado</p>
          <p className="text-sm text-slate-600">{loadError ?? 'QR Code inválido.'}</p>
        </div>
      </div>
    );
  }

  const currentConfig = getStatusConfig(delivery.current_status);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3.5 sticky top-0 z-10">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">📍</span>
            <h1 className="font-bold text-slate-900 text-base sm:text-lg">
              QR Entrega — Rastreio
            </h1>
          </div>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
              currentConfig?.badgeClass ?? 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            {currentConfig?.emoji ?? '⏳'} {currentConfig?.shortLabel ?? 'Aguardando'}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-6 space-y-5">
        <PushNotificationBanner
          platform={push.platform}
          isStandalone={push.isStandalone}
          isPushSupported={push.isPushSupported}
          isSubscribed={push.isSubscribed}
          isSubscribing={push.isSubscribing}
          pushError={push.pushError}
          onSubscribe={push.subscribe}
        />

        <DeliveryTimeline events={events} />

        {delivery.user_addresses?.formatted_instructions && (
          <AddressInstructionsCard
            formattedInstructions={delivery.user_addresses.formatted_instructions}
          />
        )}
      </main>
    </div>
  );
}
