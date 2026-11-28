import React, { useState, useEffect } from 'react';
import {
  Store,
  Plus,
  Tv,
  Copy,
  Check,
  ShieldCheck,
  RefreshCw,
  Trash2,
  Key,
  ExternalLink,
  Lock
} from 'lucide-react';
import { normalizeStoreSlug, getStoreTvPath, getStoreAdminPath } from '../utils/storeContext';

const MASTER_KEY_STORAGE = 'rb_superadmin_master_key';

export function SuperAdminPanel() {
  const [masterKey, setMasterKey] = useState(() => {
    try {
      return localStorage.getItem(MASTER_KEY_STORAGE) || '';
    } catch {
      return '';
    }
  });
  const [keyInput, setKeyInput] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');

  const [stores, setStores] = useState([]);
  const [supabaseEnabled, setSupabaseEnabled] = useState(false);
  const [globalDrawsUpdatedAt, setGlobalDrawsUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const [newNombre, setNewNombre] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newPin, setNewPin] = useState('1234');
  const [newPlanStatus, setNewPlanStatus] = useState('active');
  const [creating, setCreating] = useState(false);

  const fetchStores = async (keyToUse = masterKey) => {
    if (!keyToUse) return;
    setLoading(true);
    try {
      const res = await fetch('/api/superadmin/stores', {
        headers: { 'x-master-key': keyToUse }
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setAuthError('Clave maestra incorrecta');
        localStorage.removeItem(MASTER_KEY_STORAGE);
        return;
      }
      const json = await res.json();
      if (json.success) {
        setStores(json.stores || []);
        setSupabaseEnabled(Boolean(json.supabaseEnabled));
        setGlobalDrawsUpdatedAt(json.globalDrawsUpdatedAt);
        setAuthenticated(true);
        setAuthError('');
        localStorage.setItem(MASTER_KEY_STORAGE, keyToUse);
      }
    } catch (err) {
      setAuthError('Error de conexión: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (masterKey) {
      fetchStores(masterKey);
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setMasterKey(keyInput.trim());
    fetchStores(keyInput.trim());
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    if (!newNombre.trim()) return;
    const finalSlug = normalizeStoreSlug(newSlug || newNombre);
    setCreating(true);
    try {
      const res = await fetch('/api/superadmin/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-master-key': masterKey
        },
        body: JSON.stringify({
          nombreComercio: newNombre.trim(),
          slug: finalSlug,
          pin: newPin,
          planStatus: newPlanStatus
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        alert(json.error || 'Error creando comercio');
        return;
      }
      setNewNombre('');
      setNewSlug('');
      setNewPin('1234');
      await fetchStores(masterKey);
    } catch (err) {
      alert('Error de red: ' + err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleChangePlan = async (slug, planStatus) => {
    try {
      await fetch(`/api/superadmin/stores/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-master-key': masterKey
        },
        body: JSON.stringify({ planStatus })
      });
      await fetchStores(masterKey);
    } catch (err) {
      alert('Error actualizando estado: ' + err.message);
    }
  };

  const handleResetPin = async (slug, nombre) => {
    const entered = prompt(`Ingresá el nuevo PIN de 4 dígitos para "${nombre}":`, '1234');
    if (!entered) return;
    const clean = entered.trim();
    if (clean.length !== 4 || isNaN(Number(clean))) {
      alert('El PIN debe tener exactamente 4 números.');
      return;
    }
    await fetch(`/api/superadmin/stores/${encodeURIComponent(slug)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-master-key': masterKey
      },
      body: JSON.stringify({ resetPin: clean })
    });
    alert(`PIN de ${nombre} restablecido a ${clean}`);
  };

  const handleDeleteStore = async (slug, nombre) => {
    if (!confirm(`¿Eliminar el comercio "${nombre}" (${slug})?`)) return;
    const res = await fetch(`/api/superadmin/stores/${encodeURIComponent(slug)}`, {
      method: 'DELETE',
      headers: { 'x-master-key': masterKey }
    });
    if (res.ok) {
      await fetchStores(masterKey);
    } else {
      const json = await res.json();
      alert(json.error || 'No se pudo eliminar');
    }
  };

  const copyText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4 text-white">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-gray-900 border-2 border-emerald-500/70 rounded-3xl p-7 flex flex-col gap-4 shadow-2xl text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-black flex items-center justify-center mx-auto shadow-lg">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-wider">Consola SaaS Montevideo</h1>
            <p className="text-xs text-gray-400 mt-1">Gestión Multi-Comercio Remote Board</p>
          </div>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Clave Maestra"
            autoFocus
            className="w-full text-center text-xl font-mono py-3 px-4 bg-gray-950 border border-emerald-500/60 rounded-xl text-white outline-none focus:border-emerald-400"
          />
          {authError && <p className="text-xs font-bold text-red-400">{authError}</p>}
          <button
            type="submit"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-lg transition"
          >
            Ingresar a SuperAdmin
          </button>
        </form>
      </div>
    );
  }

  const activePaidCount = stores.filter((s) => s.slug !== 'belvedere' && s.planStatus === 'active').length;
  const totalConnectedTvs = stores.reduce((acc, s) => acc + (s.connectedTvs || 0), 0);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto flex flex-col gap-6">
        <header className="bg-gray-900 border border-gray-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black uppercase tracking-wider text-white">
                Remote Board • Consola SaaS Uruguay
              </h1>
              <p className="text-xs text-gray-400">
                Persistencia: {supabaseEnabled ? '☁️ Supabase PostgreSQL + Disco' : '💾 Disco Local Multi-Tenant'}
                {globalDrawsUpdatedAt && ` • Último sync La Banca: ${new Date(globalDrawsUpdatedAt).toLocaleString('es-UY')}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchStores(masterKey)}
            className="px-3.5 py-2 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-emerald-300 rounded-xl border border-gray-700 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </header>

        {/* KPIs rápidos */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-gray-400 uppercase">Comercios Registrados</span>
            <p className="text-2xl font-black text-white mt-1">{stores.length}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-emerald-400 uppercase">TVs Conectados Ahora (SSE)</span>
            <p className="text-2xl font-black text-emerald-300 mt-1">{totalConnectedTvs}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-yellow-400 uppercase">MRR Estimado ($1.090 prom.)</span>
            <p className="text-2xl font-black text-yellow-300 mt-1">
              $ {(activePaidCount * 1090).toLocaleString('es-UY')} UYU
            </p>
          </div>
        </section>

        {/* Alta en 15 segundos de nuevo comercio */}
        <form
          onSubmit={handleCreateStore}
          className="bg-gradient-to-br from-gray-900 to-slate-900 border border-emerald-500/40 rounded-2xl p-5 flex flex-col gap-4 shadow-xl"
        >
          <h2 className="text-sm font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <Plus className="w-4 h-4 stroke-[3]" />
            Activar Nuevo Salón / Sub-Agencia
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase block mb-1">
                Nombre Visible en TV *
              </label>
              <input
                type="text"
                required
                value={newNombre}
                onChange={(e) => {
                  setNewNombre(e.target.value);
                  setNewSlug(normalizeStoreSlug(e.target.value));
                }}
                placeholder="Ej: Salón Paso Molino"
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-3 py-2 text-sm font-bold text-white focus:border-emerald-400 outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-400 uppercase block mb-1">
                Identificador URL (Slug)
              </label>
              <input
                type="text"
                value={newSlug}
                onChange={(e) => setNewSlug(normalizeStoreSlug(e.target.value))}
                placeholder="salon-paso-molino"
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-3 py-2 text-sm font-mono text-yellow-300 focus:border-emerald-400 outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-400 uppercase block mb-1">
                PIN Inicial (4 dígitos)
              </label>
              <input
                type="text"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-3 py-2 text-sm font-mono font-black text-center text-white focus:border-emerald-400 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 font-bold">Estado inicial:</span>
              <select
                value={newPlanStatus}
                onChange={(e) => setNewPlanStatus(e.target.value)}
                className="bg-gray-950 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
              >
                <option value="active">Activo (Pago al día)</option>
                <option value="trial">Prueba 15 días</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition"
            >
              {creating ? 'Creando...' : '+ Crear Comercio'}
            </button>
          </div>
        </form>

        {/* Lista de comercios */}
        <section className="flex flex-col gap-3">
          {stores.map((store) => {
            const tvFullUrl = window.location.origin + getStoreTvPath(store.slug);
            const adminFullUrl = window.location.origin + getStoreAdminPath(store.slug);
            return (
              <div
                key={store.slug}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Store className="w-4 h-4 text-yellow-400" />
                    <span className="font-black text-base text-white">{store.nombreComercio}</span>
                    <span className="text-xs font-mono text-gray-400 bg-gray-950 px-2 py-0.5 rounded border border-gray-800">
                      {store.slug}
                    </span>
                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                        store.connectedTvs > 0
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-gray-800 text-gray-400'
                      }`}
                    >
                      📺 {store.connectedTvs || 0} TV en vivo
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    Ofertas activas: <strong className="text-gray-200">{store.promosActivas}</strong> • Rotación:{' '}
                    <strong className="text-gray-200">{store.rotationSeconds}s</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={store.planStatus || 'active'}
                    onChange={(e) => handleChangePlan(store.slug, e.target.value)}
                    className="bg-gray-950 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                  >
                    <option value="active">🟢 Activo</option>
                    <option value="trial">🔵 Prueba</option>
                    <option value="past_due">🟡 Pago Pendiente</option>
                    <option value="suspended">🔴 Suspendido</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => copyText(`tv-${store.slug}`, tvFullUrl)}
                    className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-yellow-300 rounded-lg border border-gray-700 flex items-center gap-1"
                    title={tvFullUrl}
                  >
                    {copiedId === `tv-${store.slug}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Tv className="w-3.5 h-3.5" />}
                    Link TV
                  </button>

                  <button
                    type="button"
                    onClick={() => copyText(`adm-${store.slug}`, adminFullUrl)}
                    className="px-2.5 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-cyan-300 rounded-lg border border-gray-700 flex items-center gap-1"
                    title={adminFullUrl}
                  >
                    {copiedId === `adm-${store.slug}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    Link Dueño
                  </button>

                  <a
                    href={getStoreTvPath(store.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 rounded-lg border border-blue-500/30"
                    title="Abrir vista TV"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleResetPin(store.slug, store.nombreComercio)}
                    className="p-1.5 bg-gray-800 hover:bg-gray-700 text-yellow-400 rounded-lg border border-gray-700"
                    title="Restablecer PIN del comercio"
                  >
                    <Key className="w-4 h-4" />
                  </button>

                  {store.slug !== 'belvedere' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteStore(store.slug, store.nombreComercio)}
                      className="p-1.5 bg-red-950/60 hover:bg-red-900 text-red-400 rounded-lg border border-red-800/40"
                      title="Eliminar comercio"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
