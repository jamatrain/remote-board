import React, { useState } from 'react';
import { Tv, KeyRound, CheckCircle2, AlertCircle, ArrowRight, Store } from 'lucide-react';
import { getStoreAdminPath, getPinStorageKey } from '../utils/storeContext';

export function MobilePairingView({ tvId: initialTvId = '' }) {
  const [tvId, setTvId] = useState(initialTvId);
  const [pin, setPin] = useState(() => {
    try {
      const saved = localStorage.getItem('kb_admin_pin') || '';
      return /^\d{4}$/.test(saved) ? saved : '';
    } catch {
      return '';
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successStore, setSuccessStore] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tvId.trim()) {
      setError('El código de TV es obligatorio');
      return;
    }
    if (!/^\d{4,6}$/.test(pin.trim())) {
      setError('El PIN debe tener entre 4 y 6 dígitos');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/tv/pair-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tvId: tvId.trim().toUpperCase(), pin: pin.trim() })
      });
      const data = await res.json();
      if (data.success && data.storeSlug) {
        try {
          localStorage.setItem(getPinStorageKey(data.storeSlug), pin.trim());
        } catch {
          // ignore
        }
        setSuccessStore({
          slug: data.storeSlug,
          name: data.storeName || data.storeSlug
        });
      } else {
        setError(data.error || 'PIN o código de pantalla incorrecto');
      }
    } catch (err) {
      setError('Error de comunicación con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6 font-sans">
      <header className="flex items-center justify-between border-b border-slate-800 pb-4 max-w-md mx-auto w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20">
            <Tv className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white leading-tight">REMOTE BOARD</h1>
            <p className="text-xs text-slate-400 font-medium">Vinculación de Pantalla TV</p>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto w-full my-auto py-6">
        {successStore ? (
          <div className="bg-slate-900 border border-emerald-500/40 p-6 rounded-3xl text-center shadow-2xl animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-white mb-2">¡Pantalla Vinculada!</h2>
            <p className="text-slate-300 text-sm mb-4">
              El televisor ahora está mostrando la cartelería digital de:
            </p>
            <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl mb-6">
              <div className="flex items-center justify-center gap-2 text-yellow-400 font-black text-lg">
                <Store className="w-5 h-5" />
                <span>{successStore.name}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1 font-mono">Código TV: {tvId.toUpperCase()}</p>
            </div>

            <a
              href={getStoreAdminPath(successStore.slug)}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-black rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-yellow-500/20 hover:brightness-110 active:scale-95 transition-all text-sm"
            >
              <span>Abrir Mi Panel de Control</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="bg-slate-900/90 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto mb-3">
                <KeyRound className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-white mb-1">Vincular Pantalla</h2>
              <p className="text-slate-400 text-xs">
                Ingresá el PIN de 4 a 6 dígitos de tu comercio para activar la transmisión en el televisor.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Código de Pantalla (TV)
                </label>
                <input
                  type="text"
                  value={tvId}
                  onChange={(e) => setTvId(e.target.value.toUpperCase())}
                  placeholder="EJ: TV1234"
                  maxLength={10}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-center font-mono text-xl font-black text-yellow-400 focus:outline-none focus:border-yellow-400 uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  PIN de tu Comercio
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  placeholder="••••••"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-center font-mono text-2xl font-black text-white tracking-[0.5em] focus:outline-none focus:border-yellow-400"
                  required
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-xs font-semibold bg-red-950/40 border border-red-800/60 p-3 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || pin.length < 4 || pin.length > 6}
                className="w-full py-4 bg-gradient-to-r from-yellow-400 to-amber-500 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-600 font-black rounded-xl flex items-center justify-center gap-2 shadow-xl shadow-yellow-500/20 active:scale-95 transition-all text-sm uppercase tracking-wide mt-2"
              >
                {loading ? 'Vinculando...' : 'Vincular Pantalla Ahora'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>
        )}
      </main>

      <footer className="text-center text-xs text-slate-600 max-w-md mx-auto w-full pt-4">
        Remote Board &bull; Cartelería Digital Inteligente
      </footer>
    </div>
  );
}