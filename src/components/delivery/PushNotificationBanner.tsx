import type { ClientPlatform } from '../../hooks/usePushSubscription';

interface PushNotificationBannerProps {
  platform: ClientPlatform;
  isStandalone: boolean;
  isPushSupported: boolean;
  isSubscribed: boolean;
  isSubscribing: boolean;
  pushError: string | null;
  onSubscribe: () => void;
}

export function PushNotificationBanner({
  platform,
  isStandalone,
  isPushSupported,
  isSubscribed,
  isSubscribing,
  pushError,
  onSubscribe,
}: PushNotificationBannerProps) {
  if (isSubscribed) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl px-4 py-3 text-sm font-medium">
        🔔 Notificações em tempo real ativadas para esta entrega.
      </div>
    );
  }

  if (platform === 'ios' && !isStandalone) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-1.5 text-sm text-amber-900">
        <p className="font-semibold">📲 Ative as notificações no iPhone/iPad</p>
        <p className="text-xs leading-relaxed">
          Toque no botão <strong>Compartilhar</strong> do Safari e selecione{' '}
          <strong>Adicionar à Tela de Início</strong>. Depois, abra o app pela tela inicial para ativar os alertas.
        </p>
      </div>
    );
  }

  if (!isPushSupported) {
    return null;
  }

  return (
    <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-sky-900">
            Quer ser avisado assim que o entregador atualizar?
          </p>
          <p className="text-xs text-sky-700">
            Ative as notificações push gratuitas neste dispositivo.
          </p>
        </div>
        <button
          type="button"
          onClick={onSubscribe}
          disabled={isSubscribing}
          className="px-4 py-2 rounded-xl bg-sky-700 text-white text-sm font-semibold hover:bg-sky-800 disabled:opacity-60 transition cursor-pointer shrink-0"
        >
          {isSubscribing ? 'Ativando...' : '🔔 Ativar notificações'}
        </button>
      </div>
      {pushError && <p className="text-xs text-red-600">{pushError}</p>}
    </div>
  );
}
