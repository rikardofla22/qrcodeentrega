import { useState, type FormEvent } from 'react';
import { signInWithEmail, signUpWithEmail } from '../services/authService';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim() || password.length < 6) {
      setErrorMessage('Informe um e-mail válido e senha com pelo menos 6 caracteres.');
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setErrorMessage('Informe seu nome completo para continuar.');
      return;
    }

    setIsLoading(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        const user = await signUpWithEmail(email, password, fullName);
        if (user && !user.confirmed_at) {
          setInfoMessage('Cadastro realizado! Verifique seu e-mail para confirmar a conta ou faça login.');
        }
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao autenticar.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="text-center space-y-1">
          <div className="text-3xl" aria-hidden="true">📦</div>
          <h1 className="text-xl font-bold text-slate-900">QR Entrega</h1>
          <p className="text-sm text-slate-500">
            {mode === 'login'
              ? 'Entre para gerenciar seus endereços e entregas'
              : 'Crie sua conta para cadastrar seu endereço'}
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3"
          >
            {errorMessage}
          </div>
        )}

        {infoMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl px-4 py-3">
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nome completo
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Seu nome completo"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              E-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Senha
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-2.5 rounded-xl bg-sky-700 text-white font-semibold hover:bg-sky-800 disabled:opacity-60 transition cursor-pointer"
          >
            {isLoading
              ? 'Aguarde...'
              : mode === 'login'
              ? 'Entrar'
              : 'Criar conta'}
          </button>
        </form>

        <div className="text-center text-sm text-slate-600">
          {mode === 'login' ? (
            <>
              Ainda não tem conta?{' '}
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setInfoMessage(null);
                  setMode('signup');
                }}
                className="font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                Cadastre-se
              </button>
            </>
          ) : (
            <>
              Já tem conta?{' '}
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setInfoMessage(null);
                  setMode('login');
                }}
                className="font-semibold text-sky-700 hover:text-sky-900 cursor-pointer"
              >
                Fazer login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
