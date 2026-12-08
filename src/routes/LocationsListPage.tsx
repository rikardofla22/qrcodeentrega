import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUserLocations } from '../services/addressService';
import type { LocationRecord } from '../types/address';
import { LOCATION_TYPE_OPTIONS } from '../types/address';

export function LocationsListPage() {
  const navigate = useNavigate();
  const [locations, setLocations] = useState<LocationRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    getUserLocations()
      .then(setLocations)
      .catch((err) => {
        setErrorMessage(err instanceof Error ? err.message : 'Erro ao carregar locais.');
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3.5 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">🏢</span>
            <h1 className="font-bold text-slate-900 text-base sm:text-lg">
              Meus Locais
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/criar-local')}
            className="text-sm font-medium px-3 py-1.5 rounded-lg bg-sky-700 text-white hover:bg-sky-800"
          >
            + Novo Local
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-5">
        {errorMessage && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3"
          >
            {errorMessage}
          </div>
        )}

        {isLoading ? (
          <div className="text-center text-slate-500 text-sm py-8">
            Carregando locais...
          </div>
        ) : locations.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
            <div className="text-4xl mb-3">🏠</div>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">
              Nenhum local cadastrado
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Crie seu primeiro local para começar a receber entregas com QR Code compartilhado.
            </p>
            <button
              type="button"
              onClick={() => navigate('/criar-local')}
              className="px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800"
            >
              Criar Primeiro Local
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {locations.map((location) => {
              const typeOption = LOCATION_TYPE_OPTIONS.find(
                (opt) => opt.value === location.location_type
              );
              const driverUrl = `${window.location.origin}/e/${location.qr_token}`;
              const registrationUrl = `${window.location.origin}/cadastro?local=${location.qr_token}`;

              return (
                <div
                  key={location.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">{typeOption?.emoji ?? '📍'}</span>
                        <h3 className="font-bold text-slate-900">{location.name}</h3>
                      </div>
                      <p className="text-sm text-slate-600">
                        {typeOption?.label} • {location.street}, {location.main_number}
                      </p>
                      <p className="text-xs text-slate-500">
                        {location.neighborhood}, {location.city}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-3 border-t border-slate-200">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(driverUrl)}`}
                      alt="QR Code do local"
                      className="rounded-lg border border-slate-200 bg-white"
                      width={120}
                      height={120}
                    />
                    <div className="flex-1 w-full space-y-2">
                      <div className="text-xs text-slate-600">
                        🏠 QR Code compartilhável para entregadores
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(registrationUrl)}
                          className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                        >
                          📋 Copiar Link de Cadastro
                        </button>
                        <Link
                          to={`/e/${location.qr_token}`}
                          target="_blank"
                          className="flex-1 px-3 py-2 rounded-lg bg-sky-700 text-white text-xs font-semibold text-center hover:bg-sky-800"
                        >
                          👁️ Ver como Entregador
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
