import React, { useState, useEffect } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { TVBoard } from './components/TVBoard';
import { SuperAdminPanel } from './components/SuperAdminPanel';
import { MobilePairingView } from './components/MobilePairingView';
import { resolveLocationRoute } from './utils/storeContext';

export function App() {
  const [routeState, setRouteState] = useState(() => resolveLocationRoute());

  useEffect(() => {
    const handlePopState = () => {
      setRouteState(resolveLocationRoute());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (routeState.mode === 'superadmin') {
    return <SuperAdminPanel />;
  }

  if (routeState.mode === 'pair') {
    return <MobilePairingView tvId={routeState.tvId} />;
  }

  if (routeState.mode === 'tv') {
    return <TVBoard storeSlug={routeState.storeSlug} isExplicitStore={routeState.isExplicitStore} />;
  }

  return <AdminPanel storeSlug={routeState.storeSlug} />;
}

export default App;
