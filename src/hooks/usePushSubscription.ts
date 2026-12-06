import { useEffect, useState } from 'react';
import { savePushSubscription } from '../services/pushService';

export type ClientPlatform = 'ios' | 'android' | 'desktop';

function detectPlatform(): ClientPlatform {
  const ua = navigator.userAgent.toLowerCase();
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (/android/.test(ua)) return 'android';
  return 'desktop';
}

function isStandaloneMode(): boolean {
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean(nav.standalone)
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushSubscription(deliveryId: string | null) {
  const [platform] = useState<ClientPlatform>(() => detectPlatform());
  const [isStandalone] = useState<boolean>(() => isStandaloneMode());
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    'Notification' in window ? Notification.permission : 'denied'
  );
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [pushError, setPushError] = useState<string | null>(null);

  const isPushSupported =
    'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  useEffect(() => {
    if (!isPushSupported) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        if (sub) setIsSubscribed(true);
      })
      .catch(() => {
        // Ignore initial subscription check errors
      });
  }, [isPushSupported]);

  const subscribe = async () => {
    if (!deliveryId) return;
    if (!isPushSupported) {
      setPushError('Notificações não são suportadas neste navegador.');
      return;
    }

    const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      setPushError('Chave pública VAPID não configurada.');
      return;
    }

    setIsSubscribing(true);
    setPushError(null);

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== 'granted') {
        setPushError('Permissão de notificação não concedida.');
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      const applicationServerKey = urlBase64ToUint8Array(vapidPublicKey);
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey.buffer as ArrayBuffer,
      });

      await savePushSubscription({ deliveryId, subscription });
      setIsSubscribed(true);
    } catch (err) {
      setPushError(
        err instanceof Error ? err.message : 'Erro ao ativar notificações.'
      );
    } finally {
      setIsSubscribing(false);
    }
  };

  return {
    platform,
    isStandalone,
    permission,
    isPushSupported,
    isSubscribing,
    isSubscribed,
    pushError,
    subscribe,
  };
}
