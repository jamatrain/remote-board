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
  Lock,
  Megaphone,
  Dices,
  Download
} from 'lucide-react';
import { normalizeStoreSlug, getStoreTvPath, getStoreAdminPath } from '../utils/storeContext';
import { LANGUAGE_OPTIONS, normalizeLanguage } from '../utils/i18n';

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
  const [supabaseLastError, setSupabaseLastError] = useState(null);
  const [globalDrawsUpdatedAt, setGlobalDrawsUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const [newNombre, setNewNombre] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newPin, setNewPin] = useState('123456');
  const [newStoreType, setNewStoreType] = useState('comercio');
  const [newLanguage, setNewLanguage] = useState('es');
  const [newPlanStatus, setNewPlanStatus] = useState('active');
  const [panelFilter, setPanelFilter] = useState('all'); // 'all' | 'comercios' | 'kioskos' | 'suspended'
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
        setSupabaseLastError(json.supabaseLastError || null);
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
          storeType: newLanguage !== 'es' ? 'comercio' : newStoreType,
          language: newLanguage,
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
      setNewPin('123456');
      setNewStoreType('comercio');
      setNewLanguage('es');
      await fetchStores(masterKey);
    } catch (err) {
      alert('Error de red: ' + err.message);
    } finally {
      setCreating(false);
    }
  };

  const handlePatchStore = async (slug, patch) => {
    try {
      await fetch(`/api/superadmin/stores/${encodeURIComponent(slug)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-master-key': masterKey
        },
        body: JSON.stringify(patch)
      });
      await fetchStores(masterKey);
    } catch (err) {
      alert('Error actualizando comercio: ' + err.message);
    }
  };

  const handleResetPin = async (slug, nombre) => {
    const entered = prompt(`Ingresá el nuevo PIN de 6 dígitos (o 4–6 dígitos) para "${nombre}":`, '');
    if (!entered) return;
    const clean = entered.trim();
    if (!/^\d{4,6}$/.test(clean)) {
      alert('El PIN debe tener entre 4 y 6 números (recomendado: 6).');
      return;
    }
    await handlePatchStore(slug, { resetPin: clean });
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
          className="w-full max-w-sm bg-gray-900 border-2 border-emerald-500/70 rounded-3xl p-6 sm:p-8 flex flex-col gap-4 shadow-2xl text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-black flex items-center justify-center mx-auto shadow-lg">
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-wider">Consola SaaS Montevideo</h1>
            <p className="text-xs text-gray-400 mt-1">Gestión de Comercios y Cartelería Digital</p>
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

  const activeComercios = stores.filter((s) => s.planStatus !== 'suspended' && s.storeType === 'comercio');
  const activeKioskos = stores.filter((s) => s.planStatus !== 'suspended' && s.storeType === 'kiosko');
  const suspendedStores = stores.filter((s) => s.planStatus === 'suspended');
  const totalConnectedTvs = stores.reduce((acc, s) => acc + (s.connectedTvs || 0), 0);

  const getLangBadgeMeta = (rawLang) => {
    const l = normalizeLanguage(rawLang);
    if (l === 'zh') {
      return {
        label: '🇨🇳 中文 (CNY ¥)',
        cls: 'bg-red-500/20 text-red-200 border-red-400/50'
      };
    }
    if (l === 'en') {
      return {
        label: '🇺🇸 English (USD $)',
        cls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50'
      };
    }
    return {
      label: '🇪🇸 Español (UYU $)',
      cls: 'bg-blue-500/20 text-blue-200 border-blue-400/50'
    };
  };

  const renderStoreCard = (store) => {
    const tvFullUrl = window.location.origin + getStoreTvPath(store.slug);
    const adminFullUrl = window.location.origin + getStoreAdminPath(store.slug);
    const isComercio = store.storeType === 'comercio';
    const isSuspended = store.planStatus === 'suspended';
    const langMeta = getLangBadgeMeta(store.language);

    return (
      <div
        key={store.slug}
        className={`rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow border ${
          isSuspended
            ? 'bg-red-950/20 border-red-800/50'
            : 'bg-gray-900 border-gray-800'
        }`}
      >
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Store className={`w-4 h-4 flex-shrink-0 ${isSuspended ? 'text-red-400' : 'text-yellow-400'}`} />
            <span className="font-black text-base text-white">{store.nombreComercio}</span>
            <span className="text-xs font-mono text-gray-400 bg-gray-950 px-2 py-0.5 rounded border border-gray-800">
              /s/{store.slug}
            </span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${langMeta.cls}`}>
              {langMeta.label}
            </span>
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase border ${
                isComercio
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
              }`}
            >
              {isComercio ? '🛍️ Comercio' : '🎰 Kiosko'}
            </span>
            {isSuspended && (
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full uppercase bg-red-500/25 text-red-200 border border-red-500/50">
                🔴 Suspendido
              </span>
            )}
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                store.connectedTvs > 0
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-gray-800 text-gray-400'
              }`}
            >
              📺 {store.connectedTvs || 0} TV
            </span>
          </div>
          <p className="text-xs text-gray-400">
            Anuncios activos: <strong className="text-gray-200">{store.promosActivas}</strong> • Rotación:{' '}
            <strong className="text-gray-200">{store.rotationSeconds}s</strong> • Estado:{' '}
            <strong className={isSuspended ? 'text-red-300' : 'text-emerald-300'}>{store.planStatus || 'active'}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={normalizeLanguage(store.language)}
            onChange={(e) => handlePatchStore(store.slug, { language: e.target.value })}
            className="bg-gray-950 border border-yellow-500/40 rounded-lg px-2 py-1.5 text-xs font-bold text-yellow-300"
            title="Idioma de la Web App, App Android y anuncios"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            value={store.storeType || 'comercio'}
            disabled={normalizeLanguage(store.language) !== 'es'}
            onChange={(e) => handlePatchStore(store.slug, { storeType: e.target.value })}
            className="bg-gray-950 border border-gray-700 rounded-lg px-2 py-1.5 text-xs font-bold text-gray-200 disabled:opacity-50"
            title="Modo de operación del local"
          >
            <option value="comercio">🛍️ Comercio</option>
            <option value="kiosko">🎰 Kiosko</option>
          </select>

          <select
            value={store.planStatus || 'active'}
            onChange={(e) => handlePatchStore(store.slug, { planStatus: e.target.value })}
            className="bg-gray-950 border border-gray-700 rounded-lg px-2 py-1.5 text-xs font-bold text-white"
          >
            <option value="active">🟢 Activo</option>
            <option value="trial">🔵 Prueba</option>
            <option value="past_due">🟡 Pendiente</option>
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
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-3 sm:p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-5 sm:gap-6">
        <header className="bg-gray-900 border border-gray-800 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-black uppercase tracking-wider text-white truncate">
                Remote Board • Consola SaaS
              </h1>
              <p className="text-xs text-gray-400 truncate">
                {supabaseEnabled ? '☁️ Supabase PostgreSQL' : '💾 Persistencia Multi-Tenant Activa'}
                {globalDrawsUpdatedAt && ` • Sorteos: ${new Date(globalDrawsUpdatedAt).toLocaleString('es-UY')}`}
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

        {supabaseLastError && (
          <div className="bg-red-950/80 border-2 border-red-500/60 rounded-2xl p-4 text-xs text-red-200 flex flex-col gap-1 shadow-lg">
            <span className="font-black text-red-300 uppercase tracking-wider">
              ⚠️ Error de persistencia en Supabase (los cambios podrían no guardarse tras un redeploy)
            </span>
            <code className="text-[11px] font-mono text-red-100 break-all bg-black/40 p-2 rounded-lg">
              {supabaseLastError}
            </code>
          </div>
        )}

        {/* KPIs discriminados: Comercios Activos, Kioskos Activos, Suspendidos y TVs */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setPanelFilter(panelFilter === 'comercios' ? 'all' : 'comercios')}
            className={`text-left bg-gray-900 border rounded-2xl p-4 transition ${
              panelFilter === 'comercios' ? 'border-amber-400 ring-2 ring-amber-400/30' : 'border-gray-800 hover:border-amber-500/40'
            }`}
          >
            <span className="text-[11px] font-bold text-amber-400 uppercase">🛍️ Comercios Activos</span>
            <p className="text-2xl font-black text-amber-300 mt-1">{activeComercios.length}</p>
          </button>

          <button
            type="button"
            onClick={() => setPanelFilter(panelFilter === 'kioskos' ? 'all' : 'kioskos')}
            className={`text-left bg-gray-900 border rounded-2xl p-4 transition ${
              panelFilter === 'kioskos' ? 'border-indigo-400 ring-2 ring-indigo-400/30' : 'border-gray-800 hover:border-indigo-500/40'
            }`}
          >
            <span className="text-[11px] font-bold text-indigo-400 uppercase">🎰 Kioskos Activos</span>
            <p className="text-2xl font-black text-indigo-300 mt-1">{activeKioskos.length}</p>
          </button>

          <button
            type="button"
            onClick={() => setPanelFilter(panelFilter === 'suspended' ? 'all' : 'suspended')}
            className={`text-left bg-gray-900 border rounded-2xl p-4 transition ${
              panelFilter === 'suspended' ? 'border-red-400 ring-2 ring-red-400/30' : 'border-gray-800 hover:border-red-500/40'
            }`}
          >
            <span className="text-[11px] font-bold text-red-400 uppercase">🔴 Suspendidos</span>
            <p className="text-2xl font-black text-red-300 mt-1">{suspendedStores.length}</p>
          </button>

          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
            <span className="text-[11px] font-bold text-emerald-400 uppercase">📺 TVs en Vivo (SSE)</span>
            <p className="text-2xl font-black text-emerald-300 mt-1">{totalConnectedTvs}</p>
          </div>
        </section>

        {/* Barra de descarga rápida del APK Cliente Android TV */}
        <section className="bg-gray-900/90 border border-blue-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/40 text-blue-400 flex items-center justify-center flex-shrink-0">
              <Tv className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wide">
                App Cliente Android TV (APK Directo)
              </h3>
              <p className="text-[11px] text-gray-400 truncate font-mono">
                {typeof window !== 'undefined' ? `${window.location.origin}/apk` : '/apk'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => copyText('tv-apk-link', `${window.location.origin}/apk`)}
              className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-xs font-bold text-blue-300 rounded-xl border border-gray-700 flex items-center gap-1.5 transition"
            >
              {copiedId === 'tv-apk-link' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === 'tv-apk-link' ? 'Copiado' : 'Copiar Link'}
            </button>
            <a
              href="/apk"
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-xs font-black text-white rounded-xl flex items-center gap-1.5 shadow transition"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar APK
            </a>
          </div>
        </section>

        {/* Formulario de Alta Rápida con Separación Comercio vs Kiosko */}
        <form
          onSubmit={handleCreateStore}
          className="bg-gradient-to-br from-gray-900 to-slate-900 border border-emerald-500/40 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xl"
        >
          <h2 className="text-sm font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <Plus className="w-4 h-4 stroke-[3]" />
            Dar de Alta Nuevo Cliente
          </h2>

          {/* Selector prominente de Tipo de Setup */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setNewStoreType('comercio')}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-start gap-3 ${
                newStoreType === 'comercio'
                  ? 'bg-amber-500/15 border-amber-400 text-white shadow-lg'
                  : 'bg-gray-950/70 border-gray-800 text-gray-400 hover:border-gray-700'
              }`}
            >
              <Megaphone className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs sm:text-sm font-black block text-white uppercase">
                  🛍️ Comercio General (Solo Publicidad)
                </span>
                <span className="text-[11px] text-gray-300 block mt-0.5">
                  Panaderías, tiendas, carnicerías, ferreterías. <strong>Sin conexión a La Banca</strong> ni pantallas de juegos.
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setNewStoreType('kiosko')}
              className={`p-3.5 rounded-xl border-2 text-left transition flex items-start gap-3 ${
                newStoreType === 'kiosko'
                  ? 'bg-emerald-500/15 border-emerald-400 text-white shadow-lg'
                  : 'bg-gray-950/70 border-gray-800 text-gray-400 hover:border-gray-700'
              }`}
            >
              <Dices className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs sm:text-sm font-black block text-white uppercase">
                  🎰 Kiosko / Salón (Juegos + Publicidad)
                </span>
                <span className="text-[11px] text-gray-300 block mt-0.5">
                  Incluye Quiniela, Tómbola, 5 de Oro con sincronización de sorteos más cartelería de ofertas.
                </span>
              </div>
            </button>
          </div>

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
                placeholder={newStoreType === 'comercio' ? 'Ej: Panadería Del Sol' : 'Ej: Salón Paso Molino'}
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-3 py-2.5 text-sm font-bold text-white focus:border-emerald-400 outline-none"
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
                placeholder="panaderia-del-sol"
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-3 py-2.5 text-sm font-mono text-yellow-300 focus:border-emerald-400 outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-gray-400 uppercase block mb-1">
                PIN Inicial (6 dígitos)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Ej: 739148"
                className="w-full bg-gray-950 border border-gray-700 rounded-xl px-3 py-2.5 text-sm font-mono font-black text-center text-white focus:border-emerald-400 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-bold">🌐 Idioma:</span>
                <select
                  value={newLanguage}
                  onChange={(e) => {
                    const lang = normalizeLanguage(e.target.value);
                    setNewLanguage(lang);
                    if (lang !== 'es') setNewStoreType('comercio');
                  }}
                  className="bg-gray-950 border border-yellow-500/50 rounded-lg px-2.5 py-1.5 text-xs font-bold text-yellow-300"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-bold">Plan inicial:</span>
                <select
                  value={newPlanStatus}
                  onChange={(e) => setNewPlanStatus(e.target.value)}
                  className="bg-gray-950 border border-gray-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  <option value="active">Activo (Pago al día)</option>
                  <option value="trial">Prueba 15 días</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full sm:w-auto px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded-xl shadow-lg transition"
            >
              {creating ? 'Creando...' : '+ Crear Cliente'}
            </button>
          </div>
        </form>

        {/* Barra de pestañas / filtro de paneles */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: `Todos (${stores.length})` },
            { id: 'comercios', label: `🛍️ Comercios Activos (${activeComercios.length})` },
            { id: 'kioskos', label: `🎰 Kioskos Activos (${activeKioskos.length})` },
            { id: 'suspended', label: `🔴 Suspendidos (${suspendedStores.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPanelFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition border ${
                panelFilter === tab.id
                  ? 'bg-emerald-500 text-black border-emerald-300 shadow'
                  : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* PANEL 1: COMERCIOS ACTIVOS */}
        {(panelFilter === 'all' || panelFilter === 'comercios') && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-amber-500/30 pb-2">
              <h2 className="text-sm font-black text-amber-400 uppercase tracking-wider">
                🛍️ Comercios Activos ({activeComercios.length})
              </h2>
            </div>
            {activeComercios.length === 0 ? (
              <p className="text-xs text-gray-500 italic bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                No hay comercios activos en este momento.
              </p>
            ) : (
              activeComercios.map(renderStoreCard)
            )}
          </section>
        )}

        {/* PANEL 2: KIOSKOS ACTIVOS */}
        {(panelFilter === 'all' || panelFilter === 'kioskos') && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-indigo-500/30 pb-2">
              <h2 className="text-sm font-black text-indigo-400 uppercase tracking-wider">
                🎰 Kioskos Activos ({activeKioskos.length})
              </h2>
            </div>
            {activeKioskos.length === 0 ? (
              <p className="text-xs text-gray-500 italic bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                No hay kioskos activos en este momento.
              </p>
            ) : (
              activeKioskos.map(renderStoreCard)
            )}
          </section>
        )}

        {/* PANEL 3: SUSPENDIDOS */}
        {(panelFilter === 'all' || panelFilter === 'suspended') && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-red-500/30 pb-2">
              <h2 className="text-sm font-black text-red-400 uppercase tracking-wider">
                🔴 Cuentas Suspendidas ({suspendedStores.length})
              </h2>
            </div>
            {suspendedStores.length === 0 ? (
              <p className="text-xs text-gray-500 italic bg-gray-900/50 border border-gray-800 rounded-xl p-4">
                No hay cuentas suspendidas.
              </p>
            ) : (
              suspendedStores.map(renderStoreCard)
            )}
          </section>
        )}
      </div>
    </div>
  );
}
