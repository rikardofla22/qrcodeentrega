import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';
import { getCurrentUser, onAuthStateChange } from './services/authService';
import { DashboardPage } from './routes/DashboardPage';
import { OnboardingPage } from './routes/OnboardingPage';
import { CreateLocationPage } from './routes/CreateLocationPage';
import { LocationsListPage } from './routes/LocationsListPage';
import { DeliveryDriverPage } from './routes/DeliveryDriverPage';
import { CustomerTrackingPage } from './routes/CustomerTrackingPage';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .finally(() => {
        if (active) setIsCheckingAuth(false);
      });

    const unsubscribe = onAuthStateChange((nextUser) => {
      setUser(nextUser);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-sm">
        Carregando...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={user ? <DashboardPage /> : <Navigate to="/locais" replace />}
        />
        <Route path="/cadastro" element={<OnboardingPage />} />
        <Route path="/criar-local" element={<CreateLocationPage />} />
        <Route path="/locais" element={<LocationsListPage />} />
        <Route path="/e/:qr_token" element={<DeliveryDriverPage />} />
        <Route path="/rastreio/:qr_token" element={<CustomerTrackingPage />} />
        <Route path="*" element={<Navigate to="/locais" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
