import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { signOut } from '../services/authService';
import {
  deleteUserAddress,
  getUserAddresses,
  type SavedAddressItem,
} from '../services/addressService';
import {
  getCustomerDeliveries,
  type CustomerDeliveryItem,
} from '../services/deliveryService';
import { getStatusConfig } from '../types/delivery';
import { usePushSubscription } from '../hooks/usePushSubscription';
import { PushNotificationBanner } from '../components/delivery/PushNotificationBanner';

export function DashboardPage() {
  const [addresses, setAddresses] = useState<SavedAddressItem[]>([]);
  const [deliveries, setDeliveries] = useState<CustomerDeliveryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const firstDeliveryId = deliveries[0]?.id ?? null;
  const push = usePushSubscription(firstDeliveryId);

  const loadData = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [addrList, delivList] = await Promise.all([
        getUserAddresses(),
        getCustomerDeliveries(),
      ]);
      setAddresses(addrList);
      setDeliveries(delivList);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao carregar painel.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteAddress = async (addressId: string) => {
    if (!window.confirm('Deseja realmente excluir este endereço?')) return;
    setErrorMessage(null);
    try {
      await deleteUserAddress(addressId);
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Erro ao excluir endereço.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3.5 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">🏠</span>
            <h1 className="font-bold text-slate-900 text-base sm:text-lg">
              QR Entrega — Painel do Morador
            </h1>
          </div>
          <button
            type="button"
            onClick={() => signOut()}
            className="text-xs sm:text-sm font-medium text-slate-600 hover:text-red-600 cursor-pointer"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-6">
        {firstDeliveryId && (
          <PushNotificationBanner
            platform={push.platform}
            isStandalone={push.isStandalone}
            isPushSupported={push.isPushSupported}
            isSubscribed={push.isSubscribed}
            isSubscribing={push.isSubscribing}
            pushError={push.pushError}
            onSubscribe={push.subscribe}
          />
        )}

        {errorMessage && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3"
          >
            {errorMessage}
          </div>
        )}

        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-800">
              Meus endereços e QR Codes
            </h2>
            <Link
              to="/cadastro"
              className="px-3 py-1.5 rounded-xl bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800"
            >
              + Novo endereço
            </Link>
          </div>

          {isLoading ? (
            <p className="text-sm text-slate-500">Carregando...</p>
          ) : addresses.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nenhum endereço cadastrado ainda. Clique em <strong>+ Novo endereço</strong> para começar.
            </p>
          ) : (
            <div className="space-y-4">
              {addresses.map((addr) => {
                const locationQr = addr.locations?.qr_token;
                const driverUrl = locationQr 
                  ? `${window.location.origin}/e/${locationQr}` 
                  : null;
                
                return (
                  <div
                    key={addr.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="text-sm text-slate-800">
                        <div className="font-semibold">
                          {addr.street}, {addr.main_number}
                        </div>
                        <div className="text-xs text-slate-600">
                          {addr.neighborhood}, {addr.city}
                        </div>
                        {addr.locations?.name && (
                          <div className="text-xs text-sky-700 mt-1">
                            📍 {addr.locations.name}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="px-3 py-1.5 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer shrink-0"
                      >
                        Excluir
                      </button>
                    </div>

                    {driverUrl && (
                      <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-slate-200">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(driverUrl)}`}
                          alt="QR Code do local"
                          className="rounded-lg border border-slate-200 bg-white"
                          width={120}
                          height={120}
                        />
                        <div className="flex flex-col gap-2 w-full sm:w-auto">
                          <div className="text-xs text-slate-600 mb-1">
                            🏠 QR Code do Local (compartilhável com entregadores)
                          </div>
                          <Link
                            to={`/e/${locationQr}`}
                            className="px-3.5 py-2 rounded-xl bg-sky-700 text-white text-xs font-semibold text-center hover:bg-sky-800"
                          >
                            👁️ Visualizar tela do Entregador
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-semibold text-slate-800">
            Histórico de Entregas
          </h2>

          {isLoading ? (
            <p className="text-sm text-slate-500">Carregando...</p>
          ) : deliveries.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nenhuma entrega registrada ainda. Os entregadores registram entregas usando o QR Code do local acima.
            </p>
          ) : (
            <div className="space-y-3">
              {deliveries.map((deliv) => {
                const config = getStatusConfig(deliv.current_status);
                const driverUrl = `${window.location.origin}/e/${deliv.qr_token}`;
                return (
                  <div
                    key={deliv.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-800">
                        {deliv.user_addresses
                          ? `${deliv.user_addresses.street}, ${deliv.user_addresses.main_number}`
                          : 'Entrega'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          config?.badgeClass ?? 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {config?.emoji ?? '⏳'} {config?.shortLabel ?? 'Aguardando'}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(driverUrl)}`}
                        alt="QR Code da entrega"
                        className="rounded-lg border border-slate-200 bg-white"
                        width={120}
                        height={120}
                      />
                      <div className="flex flex-col gap-2 w-full sm:w-auto">
                        <Link
                          to={`/rastreio/${deliv.qr_token}`}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold text-center hover:bg-emerald-700"
                        >
                          Ver Rastreio / Fotos
                        </Link>
                        <Link
                          to={`/e/${deliv.qr_token}`}
                          className="px-3.5 py-2 rounded-xl bg-sky-700 text-white text-xs font-semibold text-center hover:bg-sky-800"
                        >
                          Abrir tela do Entregador
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
