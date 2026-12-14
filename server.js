import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import { syncWithLaBanca } from './src/services/labanca.js';
import {
  storeRepository,
  normalizeSlug,
  sanitizeStoreMeta,
  DEFAULT_STORE_SLUG
} from './src/services/storeRepository.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
const PORT = process.env.PORT || 3000;
const MASTER_ADMIN_KEY = process.env.MASTER_ADMIN_KEY || process.env.ADMIN_PIN || '4355';
const INTERNAL_SYNC_SECRET = process.env.SYNC_SECRET || MASTER_ADMIN_KEY;
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || '').trim().replace(/\/+$/, '');

if (process.env.NODE_ENV === 'production' && (!process.env.MASTER_ADMIN_KEY || MASTER_ADMIN_KEY === '4355')) {
  console.warn(
    '⚠️ [SECURITY] MASTER_ADMIN_KEY no está configurada o usa el valor por defecto. Definí una clave fuerte (24+ caracteres) en Render.'
  );
}

// CORS con allowlist (permite apps nativas sin Origin, dominio Render, localhost y ALLOWED_ORIGINS)
const EXTRA_ALLOWED_ORIGINS = String(process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

function isAllowedOrigin(origin) {
  if (!origin) return true; // Apps nativas Android/TV, curl, same-origin sin header Origin
  if (EXTRA_ALLOWED_ORIGINS.includes(origin)) return true;
  if (PUBLIC_BASE_URL && origin === PUBLIC_BASE_URL) return true;
  try {
    const u = new URL(origin);
    if (u.protocol === 'capacitor:' || u.hostname === 'localhost' || u.hostname === '127.0.0.1') {
      return true;
    }
    if (u.protocol === 'https:' && u.hostname.endsWith('.onrender.com')) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) return callback(null, true);
      return callback(null, false);
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-admin-pin', 'x-master-key', 'x-store-slug', 'x-sync-secret']
  })
);
app.use(express.json({ limit: '256kb' }));

// Security headers & prevent TV browser from caching outdated HTML/JS bundles
app.set('trust proxy', 1);
const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://info-api.labanca.com.uy https://fonts.googleapis.com https://fonts.gstatic.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ');

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(), geolocation=(), payment=()');
  res.setHeader('Content-Security-Policy', CSP_HEADER);
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// ============================================================================
// PROTECCIÓN ANTI-FUERZA BRUTA Y ANTI-DOS (RATE LIMITERS EN MEMORIA CON TOPE)
// ============================================================================
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_FAILURES = 12;
const MAX_RATE_LIMIT_ENTRIES = 10000;
const authFailuresByIp = new Map(); // Map<ip, { count, resetAt }>

const PAIR_INIT_WINDOW_MS = 10 * 60 * 1000;
const PAIR_INIT_MAX_REQUESTS = 20;
const pairInitByIp = new Map(); // Map<ip, { count, resetAt }>

function pruneRateLimitMap(map) {
  const now = Date.now();
  for (const [key, entry] of map.entries()) {
    if (now > entry.resetAt) map.delete(key);
  }
  if (map.size > MAX_RATE_LIMIT_ENTRIES) {
    const excess = map.size - MAX_RATE_LIMIT_ENTRIES;
    let removed = 0;
    for (const key of map.keys()) {
      map.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

setInterval(() => {
  pruneRateLimitMap(authFailuresByIp);
  pruneRateLimitMap(pairInitByIp);
}, 5 * 60 * 1000).unref();

function isPairInitRateLimited(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entry = pairInitByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    if (pairInitByIp.size >= MAX_RATE_LIMIT_ENTRIES) pruneRateLimitMap(pairInitByIp);
    pairInitByIp.set(ip, { count: 1, resetAt: now + PAIR_INIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > PAIR_INIT_MAX_REQUESTS;
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function isIpRateLimited(req) {
  const ip = getClientIp(req);
  const entry = authFailuresByIp.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    authFailuresByIp.delete(ip);
    return false;
  }
  return entry.count >= AUTH_MAX_FAILURES;
}

function recordAuthFailure(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entry = authFailuresByIp.get(ip);
  if (!entry || now > entry.resetAt) {
    authFailuresByIp.set(ip, { count: 1, resetAt: now + AUTH_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearAuthFailure(req) {
  authFailuresByIp.delete(getClientIp(req));
}

function safeSecretEqual(provided, expected) {
  const a = Buffer.from(String(provided || '').trim(), 'utf8');
  const b = Buffer.from(String(expected || '').trim(), 'utf8');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Helper: Resolve storeSlug from path param, query string, header or default ('belvedere')
function resolveRequestSlug(req) {
  const raw =
    req.params?.slug ||
    req.query?.store ||
    req.headers['x-store-slug'] ||
    req.body?.storeSlug ||
    DEFAULT_STORE_SLUG;
  return normalizeSlug(raw);
}

// ============================================================================
// SSE BROKER PARTICIONADO POR SALA (1 Sala = 1 Comercio / Kiosko)
// ============================================================================
const sseRooms = new Map(); // Map<storeSlug, Set<{ id, res, connectedAt }>>

function getRoom(slug) {
  const clean = normalizeSlug(slug);
  if (!sseRooms.has(clean)) {
    sseRooms.set(clean, new Set());
  }
  return sseRooms.get(clean);
}

function getConnectedTvCount(slug) {
  const clean = normalizeSlug(slug);
  return sseRooms.get(clean)?.size || 0;
}

function broadcastStoreUpdate(slug) {
  const clean = normalizeSlug(slug);
  const room = sseRooms.get(clean);
  if (!room || room.size === 0) return;

  const view = storeRepository.buildBoardView(clean);
  if (!view) return;

  const payload = `data: ${JSON.stringify(view)}\n\n`;
  room.forEach((client) => {
    try {
      client.res.write(payload);
    } catch (e) {
      console.error(`Error enviando SSE al comercio ${clean}:`, e);
    }
  });
}

function broadcastAllStoresUpdate() {
  for (const [slug, room] of sseRooms.entries()) {
    if (!room || room.size === 0) continue;
    const view = storeRepository.buildBoardView(slug);
    if (!view) continue;
    const payload = `data: ${JSON.stringify(view)}\n\n`;
    room.forEach((client) => {
      try {
        client.res.write(payload);
      } catch (e) {
        console.error(`Error enviando broadcast global SSE a ${slug}:`, e);
      }
    });
  }
}

function broadcastStoreControl(slug, command) {
  const clean = normalizeSlug(slug);
  const room = sseRooms.get(clean);
  if (!room || room.size === 0) return;

  const payload = `data: ${JSON.stringify({ _type: 'control', ...command })}\n\n`;
  room.forEach((client) => {
    try {
      client.res.write(payload);
    } catch (e) {
      console.error(`Error enviando comando SSE a ${clean}:`, e);
    }
  });
}

function broadcastStoreDeleted(slug) {
  const clean = normalizeSlug(slug);
  const room = sseRooms.get(clean);
  if (!room || room.size === 0) return;

  const payload = `data: ${JSON.stringify({ _type: 'deleted', storeSlug: clean })}\n\n`;
  room.forEach((client) => {
    try {
      client.res.write(payload);
      client.res.end();
    } catch (e) {
      // ignore
    }
  });
  sseRooms.delete(clean);
}

// ============================================================================
// MIDDLEWARES DE SEGURIDAD (PIN POR COMERCIO & MASTER KEY SUPERADMIN)
// ============================================================================
function verifyStorePinMiddleware(req, res, next) {
  if (isIpRateLimited(req)) {
    return res.status(429).json({
      success: false,
      error: 'Demasiados intentos fallidos. Esperá 15 minutos antes de reintentar.'
    });
  }
  const slug = resolveRequestSlug(req);
  const store = storeRepository.getStore(slug);
  if (!store) {
    return res.status(404).json({ success: false, error: `Comercio '${slug}' no registrado` });
  }
  if (store.planStatus === 'suspended') {
    return res.status(403).json({
      success: false,
      code: 'ACCOUNT_SUSPENDED',
      error: 'Esta cuenta se encuentra suspendida. Contactá al soporte para reactivar el servicio.'
    });
  }
  const providedPin = req.headers['x-admin-pin'] || req.body?.adminPin;
  if (!storeRepository.verifyStorePin(slug, providedPin)) {
    recordAuthFailure(req);
    return res.status(401).json({ success: false, error: 'PIN de seguridad incorrecto' });
  }
  clearAuthFailure(req);
  req.storeSlug = slug;
  next();
}

function verifyMasterAdminMiddleware(req, res, next) {
  if (isIpRateLimited(req)) {
    return res.status(429).json({
      success: false,
      error: 'Demasiados intentos fallidos. Esperá 15 minutos.'
    });
  }
  // Aceptar clave maestra solo por header (nunca por query string para no exponerla en logs)
  const key = req.headers['x-master-key'];
  if (!safeSecretEqual(key, MASTER_ADMIN_KEY)) {
    recordAuthFailure(req);
    return res.status(401).json({ success: false, error: 'Clave maestra inválida' });
  }
  clearAuthFailure(req);
  next();
}

// Cooldown to protect La Banca API against abuse / DoS
let lastSyncTimestamp = 0;
const SYNC_COOLDOWN_MS = 60 * 1000;

// ============================================================================
// ENDPOINTS DE CARTELERÍA Y PANEL POR COMERCIO (Retrocompatibles + /api/stores/:slug)
// ============================================================================
const handleGetData = (req, res) => {
  const slug = resolveRequestSlug(req);
  const view = storeRepository.buildBoardView(slug);
  if (!view) {
    return res.status(404).json({
      success: false,
      error: `El comercio '${slug}' no existe en el sistema.`
    });
  }

  // Si consulta el Android TV (vía Hotspot móvil), registrar heartbeat y ahorrar datos si no hubo cambios
  if (req.query?.client === 'tv') {
    storeRepository.recordTvHeartbeat(slug, view.updatedAt);
    const clientSince = req.query?.since;
    const clientCmdId = req.query?.cmdId ? Number(req.query.cmdId) : null;
    const serverCmdId = view.lastCommand?.id || null;
    if (clientSince && clientSince === view.updatedAt && clientCmdId === serverCmdId) {
      return res.json({ _unchanged: true, updatedAt: view.updatedAt });
    }
  }

  res.json(view);
};

app.get('/api/data', handleGetData);
app.get('/api/stores/:slug/data', handleGetData);

const handleTvStatus = (req, res) => {
  const slug = resolveRequestSlug(req);
  const status = storeRepository.getTvSyncStatus(slug, getConnectedTvCount(slug));
  if (!status) {
    return res.status(404).json({ success: false, error: 'Comercio no encontrado' });
  }
  res.json({ success: true, ...status });
};

app.get('/api/tv-status', handleTvStatus);
app.get('/api/stores/:slug/tv-status', handleTvStatus);

app.get('/api/storage-status', (req, res) => {
  res.json({
    remoteStorageEnabled: storeRepository.isSupabaseEnabled || storeRepository.isUpstashEnabled,
    provider: storeRepository.storageProviderName
  });
});

const handleVerifyPin = (req, res) => {
  if (isIpRateLimited(req)) {
    return res.status(429).json({ success: false, valid: false, error: 'Demasiados intentos fallidos. Esperá 15 minutos.' });
  }
  const slug = resolveRequestSlug(req);
  if (!storeRepository.hasStore(slug)) {
    return res.status(404).json({ success: false, valid: false, error: 'Comercio no encontrado' });
  }
  const { pin } = req.body;
  const ok = storeRepository.verifyStorePin(slug, pin);
  if (!ok) {
    recordAuthFailure(req);
  } else {
    clearAuthFailure(req);
  }
  res.json({ success: ok, valid: ok, storeSlug: slug });
};

app.post('/api/verify-pin', handleVerifyPin);
app.post('/api/stores/:slug/verify-pin', handleVerifyPin);

// ============================================================================
// TV PAIRING (QR & PIN ONBOARDING)
// ============================================================================
const tvPairingSessions = new Map();
const MAX_TV_PAIRING_SESSIONS = 2000;

function cleanExpiredTvPairings() {
  const now = Date.now();
  for (const [tvId, session] of tvPairingSessions.entries()) {
    if (now - session.createdAt > 15 * 60 * 1000) {
      tvPairingSessions.delete(tvId);
    }
  }
}
setInterval(cleanExpiredTvPairings, 60 * 1000).unref();

app.post('/api/tv/pair-init', (req, res) => {
  if (isPairInitRateLimited(req)) {
    return res.status(429).json({
      success: false,
      error: 'Demasiadas solicitudes de vinculación. Esperá unos minutos.'
    });
  }
  cleanExpiredTvPairings();
  if (tvPairingSessions.size >= MAX_TV_PAIRING_SESSIONS) {
    const oldestKey = tvPairingSessions.keys().next().value;
    if (oldestKey) tvPairingSessions.delete(oldestKey);
  }
  const requestedId = typeof req.body?.tvId === 'string' ? req.body.tvId.trim().toUpperCase() : '';
  const tvId = /^[A-Z0-9-]{4,24}$/.test(requestedId)
    ? requestedId
    : crypto.randomBytes(4).toString('hex').toUpperCase();
  tvPairingSessions.set(tvId, {
    createdAt: Date.now(),
    paired: false,
    storeSlug: null,
    storeName: null
  });
  res.json({
    success: true,
    tvId,
    pairPath: `/pair?tv=${tvId}`
  });
});

app.get('/api/tv/pair-status', (req, res) => {
  const tvId = String(req.query?.tvId || '').trim().toUpperCase();
  if (!tvId || !tvPairingSessions.has(tvId)) {
    return res.json({ success: true, paired: false, expired: true });
  }
  const session = tvPairingSessions.get(tvId);
  res.json({
    success: true,
    paired: Boolean(session.paired),
    storeSlug: session.storeSlug,
    storeName: session.storeName
  });
});

app.post('/api/tv/pair-confirm', (req, res) => {
  if (isIpRateLimited(req)) {
    return res.status(429).json({ success: false, error: 'Demasiados intentos fallidos. Esperá 15 minutos.' });
  }
  const { tvId, pin, storeSlug } = req.body || {};
  const cleanTvId = String(tvId || '').trim().toUpperCase();
  if (!cleanTvId || !tvPairingSessions.has(cleanTvId)) {
    return res.status(404).json({ success: false, error: 'Código de pantalla no válido o expirado. Generá un nuevo código en la TV.' });
  }

  let store = null;
  if (storeSlug) {
    const cleanSlug = normalizeSlug(storeSlug);
    if (storeRepository.verifyStorePin(cleanSlug, pin)) {
      store = storeRepository.getStore(cleanSlug);
    }
  } else {
    store = storeRepository.findStoreByPin(pin);
  }

  if (!store) {
    recordAuthFailure(req);
    return res.status(400).json({ success: false, error: 'PIN incorrecto. Verificá los dígitos (4 a 6).' });
  }

  clearAuthFailure(req);
  tvPairingSessions.set(cleanTvId, {
    ...tvPairingSessions.get(cleanTvId),
    paired: true,
    storeSlug: store.slug,
    storeName: store.nombreComercio
  });

  res.json({
    success: true,
    storeSlug: store.slug,
    storeName: store.nombreComercio,
    language: store.language || 'es'
  });
});

app.post('/api/tv/login-pin', (req, res) => {
  if (isIpRateLimited(req)) {
    return res.status(429).json({ success: false, error: 'Demasiados intentos fallidos. Esperá 15 minutos.' });
  }
  const { pin } = req.body || {};
  const store = storeRepository.findStoreByPin(pin);
  if (!store) {
    recordAuthFailure(req);
    return res.status(400).json({ success: false, error: 'PIN no encontrado o incorrecto' });
  }
  clearAuthFailure(req);
  res.json({
    success: true,
    storeSlug: store.slug,
    storeName: store.nombreComercio,
    storeType: store.storeType || 'comercio',
    language: store.language || 'es'
  });
});

const handleChangePin = (req, res) => {
  const slug = req.storeSlug;
  const { newPin } = req.body;
  const clean = String(newPin || '').trim();
  if (!/^\d{4,6}$/.test(clean)) {
    return res.status(400).json({
      success: false,
      error: 'El nuevo PIN debe tener entre 4 y 6 dígitos numéricos (recomendado: 6)'
    });
  }
  storeRepository.changeStorePin(slug, clean);
  res.json({ success: true, message: 'PIN actualizado exitosamente' });
};

app.post('/api/change-pin', verifyStorePinMiddleware, handleChangePin);
app.post('/api/stores/:slug/change-pin', verifyStorePinMiddleware, handleChangePin);

const handleSaveData = (req, res) => {
  try {
    const slug = req.storeSlug;
    const { boardView, globalDrawsChanged } = storeRepository.saveStorePayload(slug, req.body || {});
    if (globalDrawsChanged) {
      broadcastAllStoresUpdate();
    } else {
      broadcastStoreUpdate(slug);
    }
    res.json({ success: true, data: boardView });
  } catch (err) {
    console.error('Error guardando datos del comercio:', err);
    res.status(500).json({ success: false, error: 'Error al guardar los datos' });
  }
};

app.post('/api/data', verifyStorePinMiddleware, handleSaveData);
app.post('/api/stores/:slug/data', verifyStorePinMiddleware, handleSaveData);

const handleControl = (req, res) => {
  const slug = req.storeSlug;
  const { action, slideIndex, slideId } = req.body;
  const command = storeRepository.recordControlCommand(slug, { action, slideIndex, slideId });
  broadcastStoreControl(slug, command);
  res.json({ success: true, command });
};

app.post('/api/control', verifyStorePinMiddleware, handleControl);
app.post('/api/stores/:slug/control', verifyStorePinMiddleware, handleControl);

const handleSync = async (req, res) => {
  try {
    const slug = req.storeSlug;
    const store = storeRepository.getStore(slug);
    if (store && store.storeType === 'comercio') {
      return res.status(403).json({
        success: false,
        error: 'Este comercio está configurado exclusivamente para cartelería publicitaria.'
      });
    }
    const now = Date.now();
    if (now - lastSyncTimestamp < SYNC_COOLDOWN_MS) {
      const waitSec = Math.ceil((SYNC_COOLDOWN_MS - (now - lastSyncTimestamp)) / 1000);
      return res.json({
        success: true,
        updated: false,
        cooldown: true,
        message: `Cooldown activo: esperá ${waitSec} segundos antes de volver a consultar los sorteos.`,
        data: storeRepository.buildBoardView(slug)
      });
    }

    lastSyncTimestamp = now;
    const currentDraws = storeRepository.getGlobalDraws();
    const { result, updatedData } = await syncWithLaBanca(currentDraws);

    if (result.updated) {
      storeRepository.updateGlobalDraws(updatedData);
      broadcastAllStoresUpdate();
      console.log('⚡ [La Banca Global] Nuevos resultados guardados y emitidos a todos los comercios');
    }

    res.json({
      success: true,
      updated: result.updated,
      error: result.error,
      details: result.details,
      data: storeRepository.buildBoardView(slug)
    });
  } catch (err) {
    console.error('Error en sync con La Banca:', err);
    res.status(500).json({ success: false, error: err.message });
  }
};

app.post('/api/sync', verifyStorePinMiddleware, handleSync);
app.post('/api/stores/:slug/sync', verifyStorePinMiddleware, handleSync);

// ============================================================================
// ENDPOINT INTERNO PARA AGENTE POLLER CON IP URUGUAYA (ANTEL BRIDGE)
// ============================================================================
app.post('/api/internal/draws', (req, res) => {
  if (isIpRateLimited(req)) {
    return res.status(429).json({ success: false, error: 'Demasiados intentos fallidos. Esperá 15 minutos.' });
  }
  const secret = req.headers['x-sync-secret'];
  if (!safeSecretEqual(secret, INTERNAL_SYNC_SECRET)) {
    recordAuthFailure(req);
    return res.status(401).json({ success: false, error: 'Sync secret inválido' });
  }
  clearAuthFailure(req);
  const updatedDraws = storeRepository.updateGlobalDraws(req.body || {});
  broadcastAllStoresUpdate();
  console.log('🇺🇾 [Antel Bridge] Sorteos oficiales recibidos y distribuidos a todas las pantallas');
  res.json({
    success: true,
    updatedAt: updatedDraws.updatedAt,
    storesNotified: sseRooms.size
  });
});

// ============================================================================
// ENDPOINTS SUPER-ADMIN (Alta rápida de nuevos kioskos / salones en Montevideo)
// ============================================================================
app.get('/api/superadmin/stores', verifyMasterAdminMiddleware, (req, res) => {
  const stores = storeRepository.listStores().map((s) => ({
    ...s,
    connectedTvs: getConnectedTvCount(s.slug)
  }));
  res.json({
    success: true,
    supabaseEnabled: storeRepository.isSupabaseEnabled,
    supabaseLastError: storeRepository.supabaseLastError || null,
    globalDrawsUpdatedAt: storeRepository.getGlobalDraws()?.updatedAt,
    stores
  });
});

app.post('/api/superadmin/stores', verifyMasterAdminMiddleware, async (req, res) => {
  try {
    const store = storeRepository.createStore(req.body || {});
    if (storeRepository.isSupabaseEnabled) {
      await storeRepository._upsertStoreSupabase(store);
    }
    res.status(201).json({
      success: true,
      supabaseSynced: !storeRepository.supabaseLastError,
      supabaseLastError: storeRepository.supabaseLastError || null,
      store: {
        slug: store.slug,
        storeType: store.storeType,
        language: store.language || 'es',
        nombreComercio: store.nombreComercio,
        planStatus: store.planStatus,
        tvPath: `/s/${store.slug}/tv`,
        adminPath: `/s/${store.slug}`
      }
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.patch('/api/superadmin/stores/:slug', verifyMasterAdminMiddleware, async (req, res) => {
  try {
    const updated = storeRepository.updateStoreAdminMeta(req.params.slug, req.body || {});
    if (storeRepository.isSupabaseEnabled) {
      await storeRepository._upsertStoreSupabase(updated);
    }
    broadcastStoreUpdate(updated.slug);
    res.json({
      success: true,
      supabaseSynced: !storeRepository.supabaseLastError,
      supabaseLastError: storeRepository.supabaseLastError || null,
      store: sanitizeStoreMeta(updated)
    });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

app.delete('/api/superadmin/stores/:slug', verifyMasterAdminMiddleware, (req, res) => {
  try {
    const slug = normalizeSlug(req.params.slug);
    const deleted = storeRepository.deleteStore(slug);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Comercio no encontrado' });
    }
    broadcastStoreDeleted(slug);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// ============================================================================
// SSE STREAM AISLADO POR COMERCIO
// ============================================================================
const MAX_SSE_PER_STORE = 20;
const MAX_SSE_PER_IP = 10;
const sseCountByIp = new Map();

const handleSseEvents = (req, res) => {
  const slug = resolveRequestSlug(req);
  const initialView = storeRepository.buildBoardView(slug);
  if (!initialView) {
    return res.status(404).json({ success: false, error: 'Comercio no encontrado' });
  }

  const room = getRoom(slug);
  const ip = getClientIp(req);
  const currentIpCount = sseCountByIp.get(ip) || 0;
  if (room.size >= MAX_SSE_PER_STORE || currentIpCount >= MAX_SSE_PER_IP) {
    return res.status(429).json({
      success: false,
      error: 'Límite de pantallas simultáneas alcanzado.'
    });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  const client = { id: `${slug}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`, res, connectedAt: Date.now(), ip };
  room.add(client);
  sseCountByIp.set(ip, currentIpCount + 1);
  storeRepository.recordTvHeartbeat(slug, initialView.updatedAt);

  // Send initial data for THIS store immediately
  res.write(`data: ${JSON.stringify(initialView)}\n\n`);

  const pingInterval = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch (e) {
      clearInterval(pingInterval);
    }
  }, 15000);

  req.on('close', () => {
    clearInterval(pingInterval);
    room.delete(client);
    const left = (sseCountByIp.get(ip) || 1) - 1;
    if (left <= 0) sseCountByIp.delete(ip);
    else sseCountByIp.set(ip, left);
  });
};

app.get('/api/events', handleSseEvents);
app.get('/api/stores/:slug/events', handleSseEvents);

// ============================================================================
// DISTRIBUCIÓN Y AUTO-ACTUALIZACIÓN (OTA) DE APKs (PROXY DIRECTO DESDE RENDER)
// ============================================================================
const TV_APK_DOWNLOAD_URL =
  process.env.TV_APK_DOWNLOAD_URL ||
  'https://github.com/jamatrain/remote-board/releases/download/tv-latest/remote-board-tv.apk';
const TV_APK_VERSION_URL =
  process.env.TV_APK_VERSION_URL ||
  'https://github.com/jamatrain/remote-board/releases/download/tv-latest/version.json';
const MOBILE_APK_DOWNLOAD_URL =
  process.env.MOBILE_APK_DOWNLOAD_URL ||
  'https://github.com/jamatrain/remote-board/releases/download/android-latest/remote-board-android.apk';

let cachedTvVersion = null;
let cachedTvVersionAt = 0;

async function streamApkFromOrigin(upstreamUrl, filename, res) {
  try {
    const upstream = await fetch(upstreamUrl, { redirect: 'follow' });
    if (!upstream.ok || !upstream.body) {
      return res.status(502).send(`No se pudo descargar ${filename} (HTTP ${upstream.status})`);
    }
    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (err) {
    console.error(`Error haciendo proxy de ${filename}:`, err.message);
    if (!res.headersSent) {
      res.status(502).send(`Error descargando ${filename}`);
    }
  }
}

function getRequestOrigin(req) {
  if (PUBLIC_BASE_URL) return PUBLIC_BASE_URL;
  const rawHost = String(req.headers['x-forwarded-host'] || req.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const isValidHost =
    /^[a-z0-9-]+\.onrender\.com$/.test(rawHost) ||
    /^localhost(:\d{2,5})?$/.test(rawHost) ||
    /^127\.0\.0\.1(:\d{2,5})?$/.test(rawHost);
  if (!isValidHost) {
    return 'https://remote-board-xf6p.onrender.com';
  }
  const proto = rawHost.startsWith('localhost') || rawHost.startsWith('127.0.0.1') ? 'http' : 'https';
  return `${proto}://${rawHost}`;
}

app.get(['/apk', '/descargar-tv', '/tv-apk'], (req, res) => {
  streamApkFromOrigin(TV_APK_DOWNLOAD_URL, 'remote-board-tv.apk', res);
});

app.get(['/app', '/android', '/descargar-app'], (req, res) => {
  streamApkFromOrigin(MOBILE_APK_DOWNLOAD_URL, 'remote-board-android.apk', res);
});

app.get('/api/tv/version', async (req, res) => {
  const proxyDownloadUrl = `${getRequestOrigin(req)}/apk`;
  const now = Date.now();
  if (cachedTvVersion && now - cachedTvVersionAt < 5 * 60 * 1000) {
    return res.json({ success: true, ...cachedTvVersion, downloadUrl: proxyDownloadUrl });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(TV_APK_VERSION_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    clearTimeout(timer);

    if (response.ok) {
      const meta = await response.json();
      cachedTvVersion = {
        versionCode: Number(meta.versionCode) || 1,
        versionName: String(meta.versionName || '1.3.0'),
        publishedAt: meta.publishedAt || null
      };
      cachedTvVersionAt = now;
      return res.json({ success: true, ...cachedTvVersion, downloadUrl: proxyDownloadUrl });
    }
  } catch (err) {
    // Fallback silencioso si GitHub Release aún no existe o hay timeout
  }

  return res.json({
    success: true,
    versionCode: Number(process.env.TV_APK_VERSION_CODE || 1),
    versionName: process.env.TV_APK_VERSION_NAME || '1.3.0',
    downloadUrl: proxyDownloadUrl
  });
});

// ============================================================================
// AUTO-SYNC PERIÓDICO & ARRANQUE
// ============================================================================
setInterval(async () => {
  try {
    const currentDraws = storeRepository.getGlobalDraws();
    const { result, updatedData } = await syncWithLaBanca(currentDraws);
    if (result.updated) {
      storeRepository.updateGlobalDraws(updatedData);
      broadcastAllStoresUpdate();
      console.log('⚡ [Auto-Sync Global] Resultados actualizados automáticamente desde La Banca');
    }
  } catch (e) {
    // Graceful catch
  }
}, 60 * 60 * 1000);

setTimeout(async () => {
  await storeRepository.syncFromSupabaseOnBoot();
  try {
    const currentDraws = storeRepository.getGlobalDraws();
    const { result, updatedData } = await syncWithLaBanca(currentDraws);
    if (result.updated) {
      storeRepository.updateGlobalDraws(updatedData);
      broadcastAllStoresUpdate();
      console.log('⚡ [Boot-Sync Global] Datos iniciales sincronizados con La Banca');
    }
  } catch (e) {
    console.log('ℹ️ [Boot-Sync] Servidor iniciado con datos vigentes');
  }
}, 1500);

// Serve frontend in production or if dist exists
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor Multi-Comercio Remote-Board corriendo en http://0.0.0.0:${PORT}`);
});
