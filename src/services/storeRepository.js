import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  isRemoteStorageEnabled as isUpstashEnabled,
  loadFromRemoteStorage,
  saveToRemoteStorage
} from './remoteStorage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const LEGACY_BOARD_FILE = path.join(DATA_DIR, 'board-data.json');
const GLOBAL_DRAWS_FILE = path.join(DATA_DIR, 'global-draws.json');
const STORES_DIR = path.join(DATA_DIR, 'stores');

export const DEFAULT_STORE_SLUG = 'belvedere';
export const DEFAULT_STORE_NAME = 'Kiosko Belvedere';

const SCRYPT_PARAMS = { N: 4096, r: 8, p: 1 };
const MAX_PROMOS_PER_STORE = 30;
const ALLOWED_SCREEN_KEYS = [
  'quinielaVespertina',
  'tombolaVespertina',
  'quinielaNocturna',
  'tombolaNocturna',
  'cincoDeOroSorteo',
  'cincoDeOro'
];

function safeTimingEqual(aStr, bStr) {
  const a = Buffer.from(String(aStr || ''), 'utf8');
  const b = Buffer.from(String(bStr || ''), 'utf8');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function legacySha256Pin(pin) {
  return crypto.createHash('sha256').update(String(pin || '').trim()).digest('hex');
}

/**
 * Hash seguro de PIN con scrypt + salt aleatorio por comercio.
 * Formato compacto de 63 caracteres: "s1$<16 hex salt>$<43 base64url key>"
 * (compatible con VARCHAR(64) existente en Supabase).
 */
export function hashPin(pin) {
  const clean = String(pin || '').trim();
  const salt = crypto.randomBytes(8).toString('hex');
  const derived = crypto.scryptSync(clean, salt, 32, SCRYPT_PARAMS).toString('base64url');
  return `s1$${salt}$${derived}`;
}

export function verifyPinAgainstHash(pin, storedHash) {
  const clean = String(pin || '').trim();
  const hash = String(storedHash || '').trim();
  if (!clean || !hash) return false;

  if (hash.startsWith('s1$')) {
    const parts = hash.split('$');
    if (parts.length !== 3) return false;
    const [, salt, expected] = parts;
    if (!salt || !expected) return false;
    try {
      const derived = crypto.scryptSync(clean, salt, 32, SCRYPT_PARAMS).toString('base64url');
      return safeTimingEqual(derived, expected);
    } catch {
      return false;
    }
  }

  // Retrocompatibilidad transparente con hashes SHA-256 heredados
  return safeTimingEqual(legacySha256Pin(clean), hash);
}

function clampText(val, maxLen = 160) {
  if (val === undefined || val === null) return '';
  return String(val).trim().slice(0, maxLen);
}

function sanitizePromoSlide(raw, idx) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: clampText(raw.id || `promo-${Date.now()}-${idx}`, 64),
    active: raw.active !== false,
    tag: clampText(raw.tag, 60),
    titulo: clampText(raw.titulo, 120),
    subtitulo: clampText(raw.subtitulo, 180),
    precio: clampText(raw.precio, 40),
    precioAnterior: clampText(raw.precioAnterior, 40),
    nota: clampText(raw.nota, 160),
    tema: clampText(raw.tema || 'orange', 32),
    modelo: clampText(raw.modelo || 'inclinado', 32),
    animacionNivel: Math.min(3, Math.max(1, parseInt(raw.animacionNivel, 10) || 2))
  };
}

export function sanitizeStoreMeta(store) {
  if (!store) return null;
  const { pinHash, ...safe } = store;
  return safe;
}

export function normalizeSlug(raw) {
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

const DEFAULT_PIN = process.env.ADMIN_PIN || '4355';
const DEFAULT_PIN_HASH = hashPin(DEFAULT_PIN);

function createEmptyDraws() {
  return {
    id: 'uy_official',
    fechaGeneral: '',
    quinielaVespertina: { fecha: '', numeros: Array(20).fill('') },
    tombolaVespertina: { fecha: '', numeros: Array(20).fill('') },
    quinielaNocturna: { fecha: '', numeros: Array(20).fill('') },
    tombolaNocturna: { fecha: '', numeros: Array(20).fill('') },
    cincoDeOro: {
      fecha: '',
      numerosOro: Array(5).fill(''),
      bolillaExtra: '',
      numerosRevancha: Array(5).fill(''),
      aciertosOro: 0,
      aciertosPlata: 0,
      aciertosRevancha: 0,
      pozoOro: '$ 0',
      pozoRevancha: '$ 0',
      proximoSorteo: '',
      tema: 'blue'
    },
    updatedAt: new Date().toISOString()
  };
}

export function normalizeStoreType(raw, slug = DEFAULT_STORE_SLUG) {
  if (raw === 'comercio' || raw === 'kiosko') return raw;
  return slug === DEFAULT_STORE_SLUG ? 'kiosko' : 'comercio';
}

export function normalizeLanguage(raw) {
  const clean = String(raw || '').trim().toLowerCase();
  if (clean.startsWith('zh')) return 'zh';
  if (clean.startsWith('en')) return 'en';
  return 'es';
}

export function createDefaultPaymentMethods(lang = 'es', enabled = true) {
  const l = normalizeLanguage(lang);
  if (l === 'zh') {
    return {
      enabled,
      _language: 'zh',
      titulo: '本店支持多种主流支付方式！',
      subtitulo: '扫码支付或刷卡结账，快捷安全',
      notaPie: '支持微信支付、支付宝、银联、银行卡及现金结账',
      tema: 'esmeralda',
      destacarMercadoPago: false,
      metodos: {
        wechatPay: true,
        alipay: true,
        unionPay: true,
        visa: true,
        mastercard: true,
        debito: true,
        credito: true,
        efectivo: true,
        mercadoPago: false,
        oca: false,
        brou: false,
        anda: false,
        cabal: false
      }
    };
  }
  if (l === 'en') {
    return {
      enabled,
      _language: 'en',
      titulo: 'WE ACCEPT ALL PAYMENT METHODS!',
      subtitulo: 'Fast, secure, and convenient checkout at the counter',
      notaPie: 'Contactless cards, mobile wallets & cash accepted',
      tema: 'vip',
      destacarMercadoPago: false,
      metodos: {
        applePay: true,
        googlePay: true,
        visa: true,
        mastercard: true,
        debito: true,
        credito: true,
        efectivo: true,
        mercadoPago: false,
        oca: false,
        brou: false,
        anda: false,
        cabal: false
      }
    };
  }
  return {
    enabled,
    _language: 'es',
    titulo: '¡ACEPTAMOS TODOS LOS MEDIOS DE PAGO!',
    subtitulo: 'Pagá cómodo, rápido y sin vueltas en nuestro mostrador',
    notaPie: 'Consultá promociones vigentes • Pagos con QR, Tarjetas sin contacto y Efectivo',
    tema: 'mercado',
    destacarMercadoPago: true,
    metodos: {
      mercadoPago: true,
      debito: true,
      credito: true,
      visa: true,
      mastercard: true,
      oca: true,
      brou: true,
      anda: false,
      cabal: false,
      efectivo: true
    }
  };
}

function createWelcomePromo(nombreComercio, lang = 'es') {
  const l = normalizeLanguage(lang);
  if (l === 'zh') {
    return {
      id: `promo-welcome-${Date.now()}`,
      active: true,
      tag: '2027 新春特惠',
      titulo: `欢迎光临 ${nombreComercio}！`,
      subtitulo: '2027 丁未羊年新春大吉 • 门店精选礼盒特惠',
      precio: '¥ 88',
      precioAnterior: '¥ 128',
      nota: `2027 羊年大吉 • ${nombreComercio}`,
      tema: 'cny',
      modelo: 'vitrina',
      animacionNivel: 3
    };
  }
  if (l === 'en') {
    return {
      id: `promo-welcome-${Date.now()}`,
      active: true,
      tag: 'FEATURED DEAL',
      titulo: `Welcome to ${nombreComercio}!`,
      subtitulo: 'Ask about our weekly in-store specials',
      precio: '$ 9.90',
      precioAnterior: '$ 12.90',
      nota: `Quality & Service | ${nombreComercio}`,
      tema: 'orange',
      modelo: 'inclinado',
      animacionNivel: 3
    };
  }
  return {
    id: `promo-welcome-${Date.now()}`,
    active: true,
    tag: 'OFERTA DESTACADA',
    titulo: `¡Bienvenidos a ${nombreComercio}!`,
    subtitulo: 'Consultá nuestras promociones de la semana',
    precio: '$ 290',
    precioAnterior: '',
    nota: `Calidad y atención | ${nombreComercio}`,
    tema: 'orange',
    modelo: 'inclinado',
    animacionNivel: 3
  };
}

function createDefaultStoreConfig(
  slug = DEFAULT_STORE_SLUG,
  nombreComercio = DEFAULT_STORE_NAME,
  pin = '1234',
  storeType = null,
  language = 'es'
) {
  const isBelvedere = slug === DEFAULT_STORE_SLUG;
  const resolvedLang = isBelvedere ? 'es' : normalizeLanguage(language);
  // Idiomas internacionales (EN / ZH) operan siempre en modo Comercio (sin La Banca / Kiosko)
  const resolvedType = resolvedLang !== 'es' ? 'comercio' : normalizeStoreType(storeType, slug);
  const isKiosko = resolvedType === 'kiosko';
  const displayName = nombreComercio || (isBelvedere ? DEFAULT_STORE_NAME : slug);

  return {
    slug,
    storeType: resolvedType, // 'kiosko' (con juegos La Banca) | 'comercio' (solo publicidad)
    language: resolvedLang, // 'es' | 'en' | 'zh'
    nombreComercio: displayName,
    pinHash: isBelvedere ? DEFAULT_PIN_HASH : hashPin(pin),
    planStatus: 'active', // 'trial' | 'active' | 'past_due' | 'suspended'
    paidUntil: null,
    isPaused: false,
    rotationSeconds: isKiosko ? 60 : 20,
    cincoDeOroTema: 'blue',
    activeScreens: {
      quinielaVespertina: isKiosko,
      tombolaVespertina: isKiosko,
      quinielaNocturna: isKiosko,
      tombolaNocturna: isKiosko,
      cincoDeOroSorteo: isKiosko,
      cincoDeOro: isKiosko
    },
    promociones: isBelvedere ? [] : [createWelcomePromo(displayName, resolvedLang)],
    mediosPago: createDefaultPaymentMethods(resolvedLang, !isBelvedere),
    lastCommand: null,
    configUpdatedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
}

/**
 * Repositorio Multi-Comercio con doble capa de persistencia:
 * 1. Caché en RAM + Archivos JSON locales (`data/global-draws.json`, `data/stores/{slug}.json` y `data/board-data.json` legacy).
 * 2. Sincronización automática vía REST con Supabase PostgreSQL cuando SUPABASE_URL y SUPABASE_KEY están definidos.
 */
class StoreRepository {
  constructor() {
    this.globalDraws = null;
    this.stores = new Map();
    this.tvHeartbeats = new Map(); // Map<slug, ISOString> última vez que el Android TV sincronizó
    this.supabaseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
    this.supabaseKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || '').trim();
    this.supabaseLastError = null;
    this._bootstrapFromDisk();
  }

  recordTvHeartbeat(slug, syncedUpdatedAt = null) {
    const clean = normalizeSlug(slug);
    this.tvHeartbeats.set(clean, {
      lastTvSyncAt: new Date().toISOString(),
      syncedBoardUpdatedAt: syncedUpdatedAt
    });
  }

  getTvSyncStatus(slug, connectedTvs = 0) {
    const clean = normalizeSlug(slug);
    const view = this.buildBoardView(clean);
    if (!view) return null;
    const hb = this.tvHeartbeats.get(clean) || null;
    const storeTime = view.updatedAt ? new Date(view.updatedAt).getTime() : 0;
    const hbTime = hb?.lastTvSyncAt ? new Date(hb.lastTvSyncAt).getTime() : 0;
    const syncedMatch = hb?.syncedBoardUpdatedAt && hb.syncedBoardUpdatedAt === view.updatedAt;
    const tvIsUpToDate = Boolean(connectedTvs > 0 || syncedMatch || (hbTime > 0 && hbTime >= storeTime));

    return {
      storeSlug: clean,
      connectedTvs,
      lastTvSyncAt: hb?.lastTvSyncAt || null,
      storeUpdatedAt: view.updatedAt,
      tvIsUpToDate
    };
  }

  get isSupabaseEnabled() {
    return Boolean(this.supabaseUrl && this.supabaseKey);
  }

  get isUpstashEnabled() {
    return isUpstashEnabled();
  }

  get storageProviderName() {
    if (this.isSupabaseEnabled) return 'supabase';
    if (this.isUpstashEnabled) return 'upstash-redis';
    return 'local-file';
  }

  _ensureDirs() {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.mkdirSync(STORES_DIR, { recursive: true });
  }

  _bootstrapFromDisk() {
    this._ensureDirs();

    // 1. Leer legacy data/board-data.json para migrar sin pérdida Kiosko Belvedere
    let legacy = null;
    if (fs.existsSync(LEGACY_BOARD_FILE)) {
      try {
        legacy = JSON.parse(fs.readFileSync(LEGACY_BOARD_FILE, 'utf-8'));
      } catch (err) {
        console.error('Error leyendo board-data.json legacy:', err);
      }
    }

    // 2. Inicializar sorteos globales
    if (fs.existsSync(GLOBAL_DRAWS_FILE)) {
      try {
        this.globalDraws = JSON.parse(fs.readFileSync(GLOBAL_DRAWS_FILE, 'utf-8'));
      } catch (err) {
        console.error('Error leyendo global-draws.json:', err);
      }
    }

    if (!this.globalDraws) {
      const base = createEmptyDraws();
      if (legacy) {
        this.globalDraws = {
          ...base,
          fechaGeneral: legacy.fechaGeneral || '',
          quinielaVespertina: legacy.quinielaVespertina || base.quinielaVespertina,
          tombolaVespertina: legacy.tombolaVespertina || base.tombolaVespertina,
          quinielaNocturna: legacy.quinielaNocturna || base.quinielaNocturna,
          tombolaNocturna: legacy.tombolaNocturna || base.tombolaNocturna,
          cincoDeOro: {
            ...base.cincoDeOro,
            ...(legacy.cincoDeOro || {})
          },
          updatedAt: legacy.updatedAt || base.updatedAt
        };
      } else {
        this.globalDraws = base;
      }
      this._writeGlobalDrawsToDisk();
    }

    // 3. Cargar comercios guardados en data/stores/*.json
    if (fs.existsSync(STORES_DIR)) {
      const files = fs.readdirSync(STORES_DIR).filter(f => f.endsWith('.json'));
      for (const file of files) {
        try {
          const parsed = JSON.parse(fs.readFileSync(path.join(STORES_DIR, file), 'utf-8'));
          if (parsed && parsed.slug) {
            this.stores.set(parsed.slug, parsed);
          }
        } catch (err) {
          console.error(`Error leyendo comercio ${file}:`, err);
        }
      }
    }

    // 4. Garantizar que el tenant fundador 'belvedere' exista siempre con sus promos intactas
    if (!this.stores.has(DEFAULT_STORE_SLUG)) {
      const def = createDefaultStoreConfig(DEFAULT_STORE_SLUG, DEFAULT_STORE_NAME, DEFAULT_PIN, 'kiosko');
      if (legacy) {
        def.pinHash = legacy.pinHash || def.pinHash;
        def.isPaused = Boolean(legacy.isPaused);
        def.rotationSeconds = legacy.rotationSeconds || 60;
        def.cincoDeOroTema = legacy.cincoDeOro?.tema || 'blue';
        def.activeScreens = {
          ...def.activeScreens,
          ...(legacy.activeScreens || {})
        };
        def.promociones = Array.isArray(legacy.promociones) ? legacy.promociones : [];
        if (legacy.mediosPago && typeof legacy.mediosPago === 'object') {
          def.mediosPago = { ...def.mediosPago, ...legacy.mediosPago };
        }
        def.lastCommand = legacy.lastCommand || null;
        def.configUpdatedAt = legacy.configUpdatedAt || null;
        def.updatedAt = legacy.updatedAt || def.updatedAt;
      }
      this.stores.set(DEFAULT_STORE_SLUG, def);
      this._writeStoreToDisk(def);
    }
  }

  _supabaseHeaders(extra = {}) {
    const headers = {
      apikey: this.supabaseKey,
      ...extra
    };
    // Las nuevas claves opacas sb_secret_ no son JWT; solo enviar Authorization Bearer para JWT legacy (eyJ...)
    if (this.supabaseKey && !this.supabaseKey.startsWith('sb_')) {
      headers.Authorization = `Bearer ${this.supabaseKey}`;
    }
    return headers;
  }

  async syncFromSupabaseOnBoot() {
    // 1. Hidratación desde Upstash Redis si está activo (incluye compatibilidad con kb:board_data de main)
    if (this.isUpstashEnabled && !this.isSupabaseEnabled) {
      try {
        const [upstashDraws, upstashStores, legacyBoard] = await Promise.all([
          loadFromRemoteStorage('rb:global_draws'),
          loadFromRemoteStorage('rb:stores_map'),
          loadFromRemoteStorage()
        ]);
        if (upstashDraws && upstashDraws.quinielaVespertina) {
          this.globalDraws = upstashDraws;
          this._writeGlobalDrawsToDisk();
        } else if (legacyBoard && legacyBoard.quinielaVespertina) {
          this.globalDraws = {
            ...this.globalDraws,
            fechaGeneral: legacyBoard.fechaGeneral || '',
            quinielaVespertina: legacyBoard.quinielaVespertina,
            tombolaVespertina: legacyBoard.tombolaVespertina,
            quinielaNocturna: legacyBoard.quinielaNocturna,
            tombolaNocturna: legacyBoard.tombolaNocturna,
            cincoDeOro: legacyBoard.cincoDeOro || this.globalDraws.cincoDeOro,
            updatedAt: legacyBoard.updatedAt || new Date().toISOString()
          };
          this._writeGlobalDrawsToDisk();
        }

        if (upstashStores && typeof upstashStores === 'object') {
          for (const [slug, st] of Object.entries(upstashStores)) {
            if (st && st.slug) {
              this.stores.set(slug, st);
              this._writeStoreToDisk(st);
            }
          }
        } else if (legacyBoard && (legacyBoard.promociones || legacyBoard.activeScreens)) {
          const belv = this.stores.get(DEFAULT_STORE_SLUG);
          if (belv) {
            belv.pinHash = legacyBoard.pinHash || belv.pinHash;
            belv.promociones = legacyBoard.promociones || belv.promociones;
            belv.activeScreens = legacyBoard.activeScreens || belv.activeScreens;
            belv.rotationSeconds = legacyBoard.rotationSeconds || belv.rotationSeconds;
            belv.cincoDeOroTema = legacyBoard.cincoDeOro?.tema || belv.cincoDeOroTema;
            belv.configUpdatedAt = legacyBoard.configUpdatedAt || belv.configUpdatedAt;
            belv.updatedAt = legacyBoard.updatedAt || belv.updatedAt;
            this.stores.set(DEFAULT_STORE_SLUG, belv);
            this._writeStoreToDisk(belv);
          }
        }
        console.log(`☁️ [Upstash Multi-Store] Hidratados ${this.stores.size} comercios desde Redis.`);
      } catch (err) {
        console.warn('⚠️ [Upstash Multi-Store] Fallback a disco local:', err.message);
      }
      return;
    }

    if (!this.isSupabaseEnabled) return;

    try {
      const headers = this._supabaseHeaders({ Accept: 'application/json' });

      const [drawsRes, storesRes] = await Promise.all([
        fetch(`${this.supabaseUrl}/rest/v1/rb_global_draws?id=eq.uy_official&limit=1`, { headers }),
        fetch(`${this.supabaseUrl}/rest/v1/rb_stores?select=*`, { headers })
      ]);

      if (drawsRes.ok) {
        const rows = await drawsRes.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const r = rows[0];
          this.globalDraws = {
            id: 'uy_official',
            fechaGeneral: r.fecha_general || '',
            quinielaVespertina: r.quiniela_vespertina || this.globalDraws.quinielaVespertina,
            tombolaVespertina: r.tombola_vespertina || this.globalDraws.tombolaVespertina,
            quinielaNocturna: r.quiniela_nocturna || this.globalDraws.quinielaNocturna,
            tombolaNocturna: r.tombola_nocturna || this.globalDraws.tombolaNocturna,
            cincoDeOro: r.cinco_de_oro || this.globalDraws.cincoDeOro,
            updatedAt: r.updated_at || new Date().toISOString()
          };
          this._writeGlobalDrawsToDisk();
        } else {
          await this._upsertGlobalDrawsSupabase(this.globalDraws);
        }
      } else {
        const errBody = await drawsRes.text().catch(() => '');
        this.supabaseLastError = `rb_global_draws GET HTTP ${drawsRes.status}: ${errBody}`;
        console.error(`❌ [Supabase] Error leyendo rb_global_draws (HTTP ${drawsRes.status}): ${errBody}`);
      }

      if (storesRes.ok) {
        const rows = await storesRes.json();
        this.supabaseLastError = null;
        if (Array.isArray(rows) && rows.length > 0) {
          // Supabase es la fuente de verdad: reemplazar lista en memoria para no arrastrar datos viejos de disco
          this.stores.clear();
          for (const r of rows) {
            const storeLang = normalizeLanguage(r.language || r.medios_pago?._language || 'es');
            const storeObj = {
              slug: r.slug,
              storeType: storeLang !== 'es' ? 'comercio' : normalizeStoreType(r.store_type, r.slug),
              language: storeLang,
              nombreComercio: r.nombre_comercio,
              pinHash: r.pin_hash,
              planStatus: r.plan_status || 'active',
              paidUntil: r.paid_until || null,
              isPaused: Boolean(r.is_paused),
              rotationSeconds: r.rotation_seconds || 60,
              cincoDeOroTema: r.cinco_de_oro_tema || 'blue',
              activeScreens: r.active_screens || {},
              promociones: Array.isArray(r.promociones) ? r.promociones : [],
              mediosPago: r.medios_pago || null,
              lastCommand: null,
              createdAt: r.created_at,
              updatedAt: r.updated_at
            };
            this.stores.set(storeObj.slug, storeObj);
            this._writeStoreToDisk(storeObj);
          }
        }
        // Si belvedere no estaba en Supabase todavía, subirlo
        if (!rows?.some(r => r.slug === DEFAULT_STORE_SLUG)) {
          if (!this.stores.has(DEFAULT_STORE_SLUG)) {
            this.stores.set(DEFAULT_STORE_SLUG, createDefaultStoreConfig(DEFAULT_STORE_SLUG, DEFAULT_STORE_NAME, DEFAULT_PIN, 'kiosko'));
          }
          await this._upsertStoreSupabase(this.stores.get(DEFAULT_STORE_SLUG));
        }
        console.log(`✅ [Supabase Multi-Store] Sincronizados ${rows.length} comercios desde Postgres (total en memoria: ${this.stores.size}).`);
      } else {
        const errBody = await storesRes.text().catch(() => '');
        this.supabaseLastError = `rb_stores GET HTTP ${storesRes.status}: ${errBody}`;
        console.error(`❌ [Supabase] Error leyendo rb_stores (HTTP ${storesRes.status}): ${errBody}`);
      }
    } catch (err) {
      this.supabaseLastError = err.message;
      console.warn(`⚠️ [Supabase Multi-Store] Fallback a disco local (${err.message})`);
    }
  }

  async _upsertGlobalDrawsSupabase(draws) {
    if (!this.isSupabaseEnabled || !draws) return false;
    try {
      const res = await fetch(`${this.supabaseUrl}/rest/v1/rb_global_draws?on_conflict=id`, {
        method: 'POST',
        headers: this._supabaseHeaders({
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        }),
        body: JSON.stringify({
          id: 'uy_official',
          fecha_general: draws.fechaGeneral || '',
          quiniela_vespertina: draws.quinielaVespertina,
          tombola_vespertina: draws.tombolaVespertina,
          quiniela_nocturna: draws.quinielaNocturna,
          tombola_nocturna: draws.tombolaNocturna,
          cinco_de_oro: draws.cincoDeOro,
          updated_at: draws.updatedAt || new Date().toISOString()
        })
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        this.supabaseLastError = `rb_global_draws UPSERT HTTP ${res.status}: ${errText}`;
        console.error(`❌ [Supabase] Error guardando rb_global_draws (HTTP ${res.status}): ${errText}`);
        return false;
      }
      return true;
    } catch (err) {
      this.supabaseLastError = err.message;
      console.warn('⚠️ [Supabase] Error guardando rb_global_draws:', err.message);
      return false;
    }
  }

  async _upsertStoreSupabase(store) {
    if (!this.isSupabaseEnabled || !store) return false;
    const storeLang = normalizeLanguage(store.language || store.mediosPago?._language || 'es');
    const baseRow = {
      slug: store.slug,
      store_type: normalizeStoreType(store.storeType, store.slug),
      nombre_comercio: store.nombreComercio,
      pin_hash: store.pinHash,
      plan_status: store.planStatus || 'active',
      paid_until: store.paidUntil || null,
      is_paused: Boolean(store.isPaused),
      rotation_seconds: Number(store.rotationSeconds) || 60,
      cinco_de_oro_tema: store.cincoDeOroTema || 'blue',
      active_screens: store.activeScreens || {},
      promociones: store.promociones || [],
      medios_pago: {
        ...(store.mediosPago || {}),
        _language: storeLang
      },
      updated_at: store.updatedAt || new Date().toISOString()
    };

    const postRow = async (row) =>
      fetch(`${this.supabaseUrl}/rest/v1/rb_stores?on_conflict=slug`, {
        method: 'POST',
        headers: this._supabaseHeaders({
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates'
        }),
        body: JSON.stringify(row)
      });

    try {
      let res = await postRow({ ...baseRow, language: storeLang });
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        // Si la columna 'language' aún no fue creada en Supabase, reintentar guardando en medios_pago._language
        if (res.status === 400 && errText.includes('language')) {
          res = await postRow(baseRow);
        } else {
          this.supabaseLastError = `rb_stores UPSERT '${store.slug}' HTTP ${res.status}: ${errText}`;
          console.error(`❌ [Supabase] Error guardando comercio '${store.slug}' (HTTP ${res.status}): ${errText}`);
          return false;
        }
      }
      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        this.supabaseLastError = `rb_stores UPSERT '${store.slug}' HTTP ${res.status}: ${errText}`;
        console.error(`❌ [Supabase] Error guardando comercio '${store.slug}' (HTTP ${res.status}): ${errText}`);
        return false;
      }
      this.supabaseLastError = null;
      return true;
    } catch (err) {
      this.supabaseLastError = err.message;
      console.warn(`⚠️ [Supabase] Error guardando comercio ${store.slug}:`, err.message);
      return false;
    }
  }

  _persistUpstashSnapshot() {
    if (!this.isUpstashEnabled || this.isSupabaseEnabled) return;
    const storesObj = Object.fromEntries(this.stores.entries());
    saveToRemoteStorage(this.globalDraws, 'rb:global_draws');
    saveToRemoteStorage(storesObj, 'rb:stores_map');
    const belvMerged = this.buildBoardView(DEFAULT_STORE_SLUG, { includeInternalHash: true });
    if (belvMerged) {
      saveToRemoteStorage(belvMerged);
    }
  }

  _writeGlobalDrawsToDisk() {
    this._ensureDirs();
    fs.writeFileSync(GLOBAL_DRAWS_FILE, JSON.stringify(this.globalDraws, null, 2), 'utf-8');
    this._syncLegacyBelvedereFile();
    this._persistUpstashSnapshot();
  }

  _writeStoreToDisk(store) {
    this._ensureDirs();
    const storeFile = path.join(STORES_DIR, `${store.slug}.json`);
    fs.writeFileSync(storeFile, JSON.stringify(store, null, 2), 'utf-8');
    if (store.slug === DEFAULT_STORE_SLUG) {
      this._syncLegacyBelvedereFile();
    }
    this._persistUpstashSnapshot();
  }

  _syncLegacyBelvedereFile() {
    const belvedere = this.stores.get(DEFAULT_STORE_SLUG);
    if (!belvedere || !this.globalDraws) return;
    const merged = this.buildBoardView(DEFAULT_STORE_SLUG, { includeInternalHash: true });
    if (merged) {
      fs.writeFileSync(LEGACY_BOARD_FILE, JSON.stringify(merged, null, 2), 'utf-8');
    }
  }

  hasStore(slug) {
    return this.stores.has(normalizeSlug(slug));
  }

  getStore(slug) {
    const clean = normalizeSlug(slug);
    return this.stores.get(clean) || null;
  }

  listStores() {
    return Array.from(this.stores.values()).map(s => ({
      slug: s.slug,
      storeType: normalizeStoreType(s.storeType, s.slug),
      language: normalizeLanguage(s.language || s.mediosPago?._language || 'es'),
      nombreComercio: s.nombreComercio,
      planStatus: s.planStatus || 'active',
      paidUntil: s.paidUntil || null,
      isPaused: Boolean(s.isPaused),
      rotationSeconds: s.rotationSeconds || 60,
      promosActivas: Array.isArray(s.promociones) ? s.promociones.filter(p => p.active !== false).length : 0,
      promosTotales: Array.isArray(s.promociones) ? s.promociones.length : 0,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt
    }));
  }

  createStore({ slug, nombreComercio, pin = '1234', storeType = 'comercio', language = 'es', planStatus = 'active', paidUntil = null }) {
    const cleanSlug = normalizeSlug(slug || nombreComercio);
    if (!cleanSlug || cleanSlug === 'superadmin' || cleanSlug === 'api' || cleanSlug === 'tv') {
      throw new Error('Identificador (slug) reservado o inválido');
    }
    if (this.stores.has(cleanSlug)) {
      throw new Error(`Ya existe un comercio con el identificador '${cleanSlug}'`);
    }
    const cleanPin = String(pin || '123456').trim();
    if (!/^\d{4,6}$/.test(cleanPin)) {
      throw new Error('El PIN inicial debe tener entre 4 y 6 dígitos numéricos (recomendado: 6)');
    }
    const resolvedLang = normalizeLanguage(language);
    const resolvedType = resolvedLang !== 'es' ? 'comercio' : normalizeStoreType(storeType, cleanSlug);
    const store = createDefaultStoreConfig(
      cleanSlug,
      (nombreComercio || cleanSlug).trim(),
      cleanPin,
      resolvedType,
      resolvedLang
    );
    store.planStatus = planStatus || 'active';
    store.paidUntil = paidUntil || null;

    this.stores.set(cleanSlug, store);
    this._writeStoreToDisk(store);
    this._upsertStoreSupabase(store);
    return store;
  }

  updateStoreAdminMeta(slug, { nombreComercio, storeType, language, planStatus, paidUntil, resetPin }) {
    const store = this.getStore(slug);
    if (!store) throw new Error('Comercio no encontrado');

    if (typeof nombreComercio === 'string' && nombreComercio.trim()) {
      store.nombreComercio = nombreComercio.trim();
    }
    if (language !== undefined) {
      const nextLang = normalizeLanguage(language);
      const prevLang = normalizeLanguage(store.language || store.mediosPago?._language || 'es');
      store.language = nextLang;
      if (nextLang !== 'es') {
        store.storeType = 'comercio';
        store.activeScreens = {
          quinielaVespertina: false,
          tombolaVespertina: false,
          quinielaNocturna: false,
          tombolaNocturna: false,
          cincoDeOroSorteo: false,
          cincoDeOro: false
        };
      }
      if (nextLang !== prevLang) {
        const wasEnabled = Boolean(store.mediosPago?.enabled);
        store.mediosPago = createDefaultPaymentMethods(nextLang, wasEnabled);
        // Si solo tenía la placa de bienvenida por defecto en otro idioma, actualizarla al idioma nuevo
        if (
          Array.isArray(store.promociones) &&
          store.promociones.length === 1 &&
          String(store.promociones[0]?.id || '').startsWith('promo-welcome-')
        ) {
          store.promociones = [createWelcomePromo(store.nombreComercio, nextLang)];
        }
      } else if (store.mediosPago) {
        store.mediosPago._language = nextLang;
      }
    }
    if (storeType && (storeType === 'kiosko' || storeType === 'comercio')) {
      const curLang = normalizeLanguage(store.language || store.mediosPago?._language || 'es');
      store.storeType = curLang !== 'es' ? 'comercio' : storeType;
      if (store.storeType === 'comercio') {
        store.activeScreens = {
          quinielaVespertina: false,
          tombolaVespertina: false,
          quinielaNocturna: false,
          tombolaNocturna: false,
          cincoDeOroSorteo: false,
          cincoDeOro: false
        };
      }
    }
    if (planStatus && ['trial', 'active', 'past_due', 'suspended'].includes(planStatus)) {
      store.planStatus = planStatus;
    }
    if (paidUntil !== undefined) {
      store.paidUntil = paidUntil || null;
    }
    if (resetPin && /^\d{4,6}$/.test(String(resetPin).trim())) {
      store.pinHash = hashPin(String(resetPin).trim());
    }
    store.updatedAt = new Date().toISOString();
    this.stores.set(store.slug, store);
    this._writeStoreToDisk(store);
    this._upsertStoreSupabase(store);
    return store;
  }

  deleteStore(slug) {
    const clean = normalizeSlug(slug);
    if (clean === DEFAULT_STORE_SLUG) {
      throw new Error('No se puede eliminar el comercio fundador (belvedere)');
    }
    if (!this.stores.has(clean)) return false;
    this.stores.delete(clean);
    const storeFile = path.join(STORES_DIR, `${clean}.json`);
    if (fs.existsSync(storeFile)) {
      fs.unlinkSync(storeFile);
    }
    if (this.isSupabaseEnabled) {
      fetch(`${this.supabaseUrl}/rest/v1/rb_stores?slug=eq.${encodeURIComponent(clean)}`, {
        method: 'DELETE',
        headers: this._supabaseHeaders()
      }).catch(() => {});
    }
    return true;
  }

  verifyStorePin(slug, providedPin) {
    const store = this.getStore(slug);
    if (!store || !providedPin) return false;
    const raw = String(providedPin).trim();
    const masterKey = process.env.MASTER_ADMIN_KEY || DEFAULT_PIN;
    if (safeTimingEqual(raw, masterKey)) return true;

    const matched = verifyPinAgainstHash(raw, store.pinHash);
    if (matched && !String(store.pinHash || '').startsWith('s1$')) {
      // Migración silenciosa de SHA-256 heredado a scrypt con salt
      store.pinHash = hashPin(raw);
      this._writeStoreToDisk(store);
      this._upsertStoreSupabase(store);
    }
    return matched;
  }

  findStoreByPin(providedPin) {
    if (!providedPin) return null;
    const raw = String(providedPin).trim();
    if (!/^\d{4,6}$/.test(raw)) return null;

    // Match ONLY against actual store pinHash (never MASTER_ADMIN_KEY) and skip suspended stores
    for (const store of this.stores.values()) {
      if (store.planStatus === 'suspended') continue;
      if (verifyPinAgainstHash(raw, store.pinHash)) {
        if (!String(store.pinHash || '').startsWith('s1$')) {
          store.pinHash = hashPin(raw);
          this._writeStoreToDisk(store);
          this._upsertStoreSupabase(store);
        }
        return store;
      }
    }

    return null;
  }

  changeStorePin(slug, newPin) {
    const store = this.getStore(slug);
    if (!store) throw new Error('Comercio no encontrado');
    store.pinHash = hashPin(newPin);
    store.updatedAt = new Date().toISOString();
    this.stores.set(store.slug, store);
    this._writeStoreToDisk(store);
    this._upsertStoreSupabase(store);
    return true;
  }

  getGlobalDraws() {
    return this.globalDraws;
  }

  updateGlobalDraws(drawsPatch) {
    const now = new Date().toISOString();
    this.globalDraws = {
      ...this.globalDraws,
      fechaGeneral: drawsPatch.fechaGeneral ?? this.globalDraws.fechaGeneral,
      quinielaVespertina: drawsPatch.quinielaVespertina || this.globalDraws.quinielaVespertina,
      tombolaVespertina: drawsPatch.tombolaVespertina || this.globalDraws.tombolaVespertina,
      quinielaNocturna: drawsPatch.quinielaNocturna || this.globalDraws.quinielaNocturna,
      tombolaNocturna: drawsPatch.tombolaNocturna || this.globalDraws.tombolaNocturna,
      cincoDeOro: {
        ...this.globalDraws.cincoDeOro,
        ...(drawsPatch.cincoDeOro || {}),
        tema: this.globalDraws.cincoDeOro?.tema || 'blue'
      },
      updatedAt: now
    };
    this._writeGlobalDrawsToDisk();
    this._upsertGlobalDrawsSupabase(this.globalDraws);
    return this.globalDraws;
  }

  /**
   * Construye el objeto BoardData unificado que esperan TVBoard y AdminPanel,
   * combinando los sorteos oficiales globales con la configuración privada del comercio.
   */
  buildBoardView(slug, options = {}) {
    const store = this.getStore(slug);
    if (!store) return null;

    const resolvedLang = normalizeLanguage(store.language || store.mediosPago?._language || 'es');
    const resolvedType = resolvedLang !== 'es' ? 'comercio' : normalizeStoreType(store.storeType, store.slug);
    const isComercio = resolvedType === 'comercio';
    const draws = this.globalDraws || createEmptyDraws();
    const isSuspended = store.planStatus === 'suspended';
    const isPastDue = store.planStatus === 'past_due';

    const latestTime = isComercio || isSuspended
      ? store.updatedAt
      : new Date(store.updatedAt || 0).getTime() >= new Date(draws.updatedAt || 0).getTime()
      ? store.updatedAt
      : draws.updatedAt;

    const effectiveActiveScreens = isComercio || isSuspended
      ? {
          quinielaVespertina: false,
          tombolaVespertina: false,
          quinielaNocturna: false,
          tombolaNocturna: false,
          cincoDeOroSorteo: false,
          cincoDeOro: false
        }
      : store.activeScreens;

    const nowMs = Date.now();
    const freshCommand =
      !isSuspended && store.lastCommand && store.lastCommand.id && nowMs - Number(store.lastCommand.id) < 8000
        ? store.lastCommand
        : null;

    const rawPromos = isSuspended
      ? []
      : isPastDue
      ? (store.promociones || []).slice(0, 1)
      : store.promociones || [];

    // Si un comercio en Chino ('zh') conserva la placa de bienvenida en español ('¡Bienvenidos...' / '$ 290'),
    // actualizarla automáticamente a la placa 2027 Año Nuevo Chino con Yuanes (¥)
    const effectivePromos =
      resolvedLang === 'zh'
        ? rawPromos.map((p) => {
            const titleStr = String(p?.titulo || '');
            const priceStr = String(p?.precio || '').trim();
            if (
              p &&
              (titleStr.includes('Bienvenidos') ||
                (String(p.id || '').startsWith('promo-welcome-') && priceStr.startsWith('$')))
            ) {
              return {
                ...createWelcomePromo(store.nombreComercio || DEFAULT_STORE_NAME, 'zh'),
                id: p.id || `promo-welcome-${Date.now()}`,
                active: p.active !== false
              };
            }
            return p;
          })
        : rawPromos;

    const view = {
      storeSlug: store.slug,
      storeType: resolvedType,
      language: resolvedLang,
      nombreComercio: store.nombreComercio || DEFAULT_STORE_NAME,
      planStatus: store.planStatus || 'active',
      suspended: isSuspended,
      isPaused: isSuspended ? true : Boolean(store.isPaused),
      configUpdatedAt: store.configUpdatedAt || null,
      updatedAt: latestTime || new Date().toISOString(),
      rotationSeconds: store.rotationSeconds || (isComercio ? 20 : 60),
      activeScreens: effectiveActiveScreens,
      fechaGeneral: isSuspended ? '' : draws.fechaGeneral || '',
      quinielaVespertina: isSuspended ? { fecha: '', numeros: [] } : draws.quinielaVespertina,
      tombolaVespertina: isSuspended ? { fecha: '', numeros: [] } : draws.tombolaVespertina,
      quinielaNocturna: isSuspended ? { fecha: '', numeros: [] } : draws.quinielaNocturna,
      tombolaNocturna: isSuspended ? { fecha: '', numeros: [] } : draws.tombolaNocturna,
      cincoDeOro: isSuspended
        ? { pozoOro: '$ 0', pozoRevancha: '$ 0', proximoSorteo: '', tema: 'blue' }
        : {
            ...draws.cincoDeOro,
            tema: store.cincoDeOroTema || draws.cincoDeOro?.tema || 'blue'
          },
      promociones: effectivePromos,
      mediosPago: isSuspended
        ? { enabled: false }
        : store.mediosPago || { enabled: false },
      lastCommand: freshCommand
    };

    if (options.includeInternalHash) {
      view.pinHash = store.pinHash;
    }

    return view;
  }

  /**
   * Actualiza los datos privados del comercio.
   * Si proviene del comercio maestro ('belvedere') o trae bandera `_syncGlobalDraws: true`
   * (cuando un celular con IP uruguaya sincroniza sorteos oficiales de La Banca),
   * actualiza también `globalDraws` para beneficiar a toda la red de salones.
   */
  saveStorePayload(slug, payload) {
    const store = this.getStore(slug);
    if (!store) throw new Error('Comercio no encontrado');

    const now = new Date().toISOString();

    if (typeof payload.nombreComercio === 'string' && payload.nombreComercio.trim()) {
      store.nombreComercio = clampText(payload.nombreComercio, 100);
    }
    if (typeof payload.isPaused === 'boolean') {
      store.isPaused = payload.isPaused;
    }
    if (payload.rotationSeconds !== undefined) {
      store.rotationSeconds = Math.min(300, Math.max(5, parseInt(payload.rotationSeconds, 10) || 60));
    }
    if (payload.activeScreens && typeof payload.activeScreens === 'object') {
      const nextScreens = { ...(store.activeScreens || {}) };
      for (const k of ALLOWED_SCREEN_KEYS) {
        if (typeof payload.activeScreens[k] === 'boolean') {
          nextScreens[k] = payload.activeScreens[k];
        }
      }
      store.activeScreens = nextScreens;
    }
    if (Array.isArray(payload.promociones)) {
      store.promociones = payload.promociones
        .slice(0, MAX_PROMOS_PER_STORE)
        .map((p, idx) => sanitizePromoSlide(p, idx))
        .filter(Boolean);
    }
    if (payload.mediosPago && typeof payload.mediosPago === 'object') {
      const curLang = normalizeLanguage(store.language || store.mediosPago?._language || 'es');
      const incomingMetodos =
        payload.mediosPago.metodos && typeof payload.mediosPago.metodos === 'object'
          ? payload.mediosPago.metodos
          : {};
      const safeMetodos = { ...(store.mediosPago?.metodos || {}) };
      for (const [k, v] of Object.entries(incomingMetodos)) {
        if (/^[a-zA-Z0-9_]{1,32}$/.test(k) && typeof v === 'boolean') {
          safeMetodos[k] = v;
        }
      }
      store.mediosPago = {
        ...(store.mediosPago || {}),
        enabled:
          typeof payload.mediosPago.enabled === 'boolean'
            ? payload.mediosPago.enabled
            : Boolean(store.mediosPago?.enabled),
        titulo:
          payload.mediosPago.titulo !== undefined
            ? clampText(payload.mediosPago.titulo, 120)
            : store.mediosPago?.titulo || '',
        subtitulo:
          payload.mediosPago.subtitulo !== undefined
            ? clampText(payload.mediosPago.subtitulo, 180)
            : store.mediosPago?.subtitulo || '',
        notaPie:
          payload.mediosPago.notaPie !== undefined
            ? clampText(payload.mediosPago.notaPie, 180)
            : store.mediosPago?.notaPie || '',
        tema:
          payload.mediosPago.tema !== undefined
            ? clampText(payload.mediosPago.tema, 32)
            : store.mediosPago?.tema || 'mercado',
        destacarMercadoPago:
          typeof payload.mediosPago.destacarMercadoPago === 'boolean'
            ? payload.mediosPago.destacarMercadoPago
            : Boolean(store.mediosPago?.destacarMercadoPago),
        _language: curLang,
        metodos: safeMetodos
      };
    }
    if (payload.cincoDeOro?.tema) {
      store.cincoDeOroTema = clampText(payload.cincoDeOro.tema, 32);
    }
    if (!payload._syncGlobalDraws || payload.configUpdatedAt) {
      store.configUpdatedAt = payload.configUpdatedAt || now;
    }

    store.updatedAt = now;
    this.stores.set(store.slug, store);
    this._writeStoreToDisk(store);
    this._upsertStoreSupabase(store);

    let globalDrawsChanged = false;
    const isKiosko = normalizeStoreType(store.storeType, store.slug) === 'kiosko';
    const canUpdateGlobalDraws = isKiosko && (store.slug === DEFAULT_STORE_SLUG || Boolean(payload._syncGlobalDraws));

    if (canUpdateGlobalDraws) {
      const hasDrawsInPayload =
        payload.quinielaVespertina ||
        payload.tombolaVespertina ||
        payload.quinielaNocturna ||
        payload.tombolaNocturna ||
        payload.cincoDeOro;

      if (hasDrawsInPayload) {
        this.updateGlobalDraws(payload);
        globalDrawsChanged = true;
      }
    }

    return {
      boardView: this.buildBoardView(store.slug),
      globalDrawsChanged
    };
  }

  recordControlCommand(slug, { action, slideIndex, slideId }) {
    const store = this.getStore(slug);
    if (!store) throw new Error('Comercio no encontrado');

    let isPaused = Boolean(store.isPaused);
    if (action === 'pause') isPaused = true;
    else if (action === 'resume') isPaused = false;
    else if (action === 'togglePause') isPaused = !isPaused;

    const command = { action, slideIndex, slideId, isPaused, id: Date.now() };
    store.isPaused = isPaused;
    store.lastCommand = command;
    store.updatedAt = new Date().toISOString();

    this.stores.set(store.slug, store);
    // No persistir en disco un comando efímero 'reload' para evitar loops tras reinicios
    if (action !== 'reload') {
      this._writeStoreToDisk(store);
    }
    return command;
  }
}

export const storeRepository = new StoreRepository();
