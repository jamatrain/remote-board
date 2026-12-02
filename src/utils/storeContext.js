export const DEFAULT_STORE_SLUG = 'belvedere';
export const DEFAULT_STORE_NAME = 'Kiosko Belvedere';

export function normalizeStoreSlug(raw) {
  if (!raw || typeof raw !== 'string') return DEFAULT_STORE_SLUG;
  const cleaned = raw
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || DEFAULT_STORE_SLUG;
}

/**
 * Resuelve el modo de pantalla ('admin' | 'tv' | 'superadmin') y el comercio ('storeSlug')
 * manteniendo 100% retrocompatibilidad con `/` y `/tv` para Kiosko Belvedere.
 */
export function resolveLocationRoute() {
  if (typeof window === 'undefined') {
    return { mode: 'admin', storeSlug: DEFAULT_STORE_SLUG };
  }

  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const lowerPath = rawPath.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const hash = (window.location.hash || '').toLowerCase();

  if (lowerPath === '/superadmin' || params.get('view') === 'superadmin') {
    return { mode: 'superadmin', storeSlug: DEFAULT_STORE_SLUG };
  }

  // Ruta de vinculación móvil por escaneo de QR (/pair?tv=TV1234)
  if (lowerPath === '/pair' || lowerPath === '/vincular' || params.get('view') === 'pair') {
    return {
      mode: 'pair',
      tvId: params.get('tv') || params.get('pair') || '',
      storeSlug: DEFAULT_STORE_SLUG
    };
  }

  // Rutas multi-comercio: /s/:slug y /s/:slug/tv
  const storeMatch = lowerPath.match(/^\/s\/([a-z0-9-]+)(?:\/(tv|board|admin))?$/);
  if (storeMatch) {
    const slug = normalizeStoreSlug(storeMatch[1]);
    const sub = storeMatch[2];
    const isTv = sub === 'tv' || sub === 'board' || params.get('view') === 'tv' || hash.includes('tv');
    return {
      mode: isTv ? 'tv' : 'admin',
      storeSlug: slug,
      isExplicitStore: true
    };
  }

  // Fallback por query param (?store=salon-prado) o raíz clásica (/ y /tv -> belvedere)
  const queryStore = params.get('store');
  const slug = queryStore ? normalizeStoreSlug(queryStore) : DEFAULT_STORE_SLUG;
  const isTv =
    lowerPath === '/tv' ||
    lowerPath === '/board' ||
    params.get('view') === 'tv' ||
    hash.includes('tv');

  return {
    mode: isTv ? 'tv' : 'admin',
    storeSlug: slug,
    isExplicitStore: Boolean(queryStore)
  };
}

export function getStoreApiBase(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? '/api' : `/api/stores/${encodeURIComponent(clean)}`;
}

export function getStoreTvPath(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? '/tv' : `/s/${clean}/tv`;
}

export function getStoreAdminPath(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? '/' : `/s/${clean}`;
}

export function getPinStorageKey(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? 'kb_admin_pin' : `kb_admin_pin__${clean}`;
}

export function getTvBoxIpStorageKey(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? 'kb_tvbox_ip' : `kb_tvbox_ip__${clean}`;
}

export function getTvOfflineCacheKey(storeSlug = DEFAULT_STORE_SLUG) {
  const clean = normalizeStoreSlug(storeSlug);
  return clean === DEFAULT_STORE_SLUG ? 'kb_tv_offline_data' : `kb_tv_offline_data__${clean}`;
}
