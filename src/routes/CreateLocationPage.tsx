import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { LOCATION_TYPE_OPTIONS, type LocationType } from '../types/address';
import { createLocation, fetchAddressByCep } from '../services/addressService';
import { formatCep, isValidCep } from '../utils/addressFormatter';

export function CreateLocationPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'type' | 'address' | 'success'>('type');
  
  // Form state
  const [locationType, setLocationType] = useState<LocationType | null>(null);
  const [locationName, setLocationName] = useState('');
  const [cep, setCep] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  
  // Success state
  const [qrToken, setQrToken] = useState<string | null>(null);
  
  // UI state
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCepLookup = async () => {
    if (!isValidCep(cep)) {
      setErrorMessage('Informe um CEP válido com 8 dígitos.');
      return;
    }

    setErrorMessage(null);
    setIsLoadingCep(true);
    try {
      const data = await fetchAddressByCep(cep);
      setStreet(data.logradouro || street);
      setNeighborhood(data.bairro || neighborhood);
      setCity(data.localidade || city);
      setStep('address');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao buscar CEP.');
    } finally {
      setIsLoadingCep(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!locationType || !locationName.trim() || !street.trim() || !number.trim() || !city.trim()) {
      setErrorMessage('Preencha todos os campos obrigatórios.');
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);
    
    try {
      const result = await createLocation({
        name: locationName.trim(),
        location_type: locationType,
        cep: cep.replace(/\D/g, ''),
        street: street.trim(),
        main_number: number.trim(),
        neighborhood: neighborhood.trim(),
        city: city.trim(),
      });
      
      setQrToken(result.qr_token);
      setStep('success');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao criar local.');
    } finally {
      setIsSaving(false);
    }
  };

  const registrationLink = qrToken 
    ? `${window.location.origin}/cadastro?local=${qrToken}` 
    : '';
  
  const driverLink = qrToken
    ? `${window.location.origin}/e/${qrToken}`
    : '';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-4 py-3.5 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl" aria-hidden="true">🏢</span>
            <h1 className="font-bold text-slate-900 text-base sm:text-lg">
              Criar Novo Local
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            ← Voltar
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-6 space-y-5">
        {/* Step 1: Select Location Type */}
        {step === 'type' && (
          <>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-3">
                Que tipo de local você quer cadastrar?
              </h2>
              <p className="text-sm text-slate-600 mb-4">
                Um QR Code será gerado para este local físico. Moradores e funcionários poderão se cadastrar usando esse QR Code.
              </p>
              
              <div className="grid grid-cols-1 gap-3">
                {LOCATION_TYPE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setLocationType(option.value);
                      setStep('address');
                    }}
                    className="p-4 rounded-xl border-2 border-slate-200 hover:border-sky-600 hover:bg-sky-50 transition text-left"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{option.emoji}</span>
                      <div className="flex-1">
                        <div className="font-semibold text-slate-900">{option.label}</div>
                        <div className="text-sm text-slate-600 mt-0.5">{option.description}</div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Step 2: Address Details */}
        {step === 'address' && locationType && (
          <>
            {errorMessage && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3"
              >
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Dados do Local
                </h2>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nome do {LOCATION_TYPE_OPTIONS.find(o => o.value === locationType)?.label} *
                  </label>
                  <input
                    type="text"
                    required
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder={
                      locationType === 'condominio' ? 'Ex.: Condomínio Solar da Serra' :
                      locationType === 'vila_quintal' ? 'Ex.: Vila das Flores' :
                      locationType === 'comercio' ? 'Ex.: Empresa XYZ Ltda' :
                      'Ex.: Casa da Família Silva'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    CEP *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={cep}
                      onChange={(e) => setCep(formatCep(e.target.value))}
                      placeholder="00000-000"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                    <button
                      type="button"
                      onClick={handleCepLookup}
                      disabled={isLoadingCep}
                      className="px-4 py-2.5 rounded-xl bg-slate-700 text-white font-semibold hover:bg-slate-800 disabled:opacity-60 transition"
                    >
                      {isLoadingCep ? 'Buscando...' : 'Buscar'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Rua / Avenida *
                    </label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Número *
                    </label>
                    <input
                      type="text"
                      required
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="Ex.: 123"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Bairro *
                    </label>
                    <input
                      type="text"
                      required
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Cidade *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('type')}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition"
                  >
                    ← Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 disabled:opacity-60 transition"
                  >
                    {isSaving ? 'Criando local...' : 'Criar Local e Gerar QR Code'}
                  </button>
                </div>
              </div>
            </form>
          </>
        )}

        {/* Step 3: Success */}
        {step === 'success' && qrToken && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 space-y-4">
            <div className="text-center">
              <div className="text-4xl mb-2">✅</div>
              <h2 className="text-xl font-bold text-emerald-900 mb-2">
                Local criado com sucesso!
              </h2>
              <p className="text-sm text-emerald-800">
                Compartilhe o QR Code ou o link abaixo para que moradores e funcionários possam se cadastrar.
              </p>
            </div>

            <div className="bg-white border border-emerald-200 rounded-xl p-4 space-y-3">
              <div className="text-center">
                <p className="text-sm font-semibold text-slate-800 mb-3">
                  🏠 QR Code do Local
                </p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(driverLink)}`}
                  alt="QR Code do local"
                  className="mx-auto rounded-lg border border-slate-200"
                  width={250}
                  height={250}
                />
              </div>

              <div className="space-y-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Link para Moradores se Cadastrarem:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={registrationLink}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-700 bg-slate-50"
                    />
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(registrationLink)}
                      className="px-3 py-2 rounded-lg bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      Copiar
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Link para Entregadores:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={driverLink}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-700 bg-slate-50"
                    />
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(driverLink)}
                      className="px-3 py-2 rounded-lg bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      Copiar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  setStep('type');
                  setLocationType(null);
                  setLocationName('');
                  setCep('');
                  setStreet('');
                  setNumber('');
                  setNeighborhood('');
                  setCity('');
                  setQrToken(null);
                  setErrorMessage(null);
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-emerald-300 text-emerald-800 font-semibold hover:bg-emerald-100 transition"
              >
                ➕ Criar Outro Local
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex-1 px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 transition"
              >
                Voltar ao Início
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
