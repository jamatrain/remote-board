# Remote Board SaaS 📺🛍️🎰
### Plataforma Multi-Comercio de Cartelería Digital, Estudio Publicitario 16:9 & Operación Sin Wi-Fi

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.x-38B2AC.svg)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E.svg)](https://supabase.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

**Remote Board** es una plataforma SaaS de cartelería digital (*digital signage*) para comercios, tiendas y puntos de venta en Uruguay, diseñada para proyectarse en televisores LED vía **Android TV Box** (HDMI) y administrarse en tiempo real desde cualquier teléfono móvil (**100% Responsive**), **incluso en locales que no cuentan con Wi-Fi fijo** (sincronización ultrarrápida mediante *Hotspot* móvil y autonomía 100% offline).

---

## 🚀 1. Dos Modos de Operación Aislados (`Comercio` vs. `Kiosko`)

Desde la consola **`/superadmin`**, cada cliente se configura según su rubro comercial:

| Modo | Público Objetivo | Pantallas Habilitadas | Integración Externa |
| :--- | :--- | :--- | :--- |
| **`🛍️ Comercio General`** *(Predeterminado)* | Panaderías, carnicerías, tiendas de ropa, ferreterías, rotiserías, peluquerías, farmacias | **Exclusivamente Publicidad & Medios de Pago** (0 pantallas de lotería) | **Ninguna** (Sin conexión ni menciones a juegos de azar) |
| **`🎰 Kiosko / Salón`** *(Ej. Kiosko Belvedere)* | Kioskos, salones y sub-agencias | **Sorteos Informativos** (Quiniela, Tómbola, 5 de Oro) + **Publicidad & Medios de Pago** | Sincronización de sorteos vía IP local uruguaya / Antel Bridge |

> **Retrocompatibilidad 100% garantizada:** Las rutas raíz `/` y `/tv` continúan sirviendo intacto al comercio fundador (**Kiosko Belvedere**). Los comercios clientes operan bajo rutas aisladas `/s/:slug` (panel móvil del dueño) y `/s/:slug/tv` (pantalla HDMI del televisor).

---

## 🎨 2. Estudio Publicitario con Vista Previa 16:9 en Vivo

* **Previsualización Real 1:1 (`1280×720` escalado con `ResizeObserver`):** El comerciante ve en la pantalla de su celular o computadora exactamente cómo se verá el cartel en el televisor antes de publicarlo.
* **6 Variantes de Diseño (`Layouts`):**
  1. `⚡ Inclinado / \` — Alto impacto callejero con precio flotante.
  2. `🏷️ Clásico Recto` — Cartel centrado limpio de máxima lectura a distancia.
  3. `📦 2 Columnas` — Detalle a la izquierda y tarjeta de precio gigante a la derecha.
  4. `🚨 Liquidación` — Cintas de oportunidad + comparativa **Precio Antes (tachado)** vs. **Precio Hoy**.
  5. `💎 Vitrina Boutique` — Marco oscuro y dorado elegante para tiendas, regalos y estética.
  6. `📋 Pizarra / Menú` — Lista automática de hasta 4 renglones separando ítems con `|` (ideal gastronomía, panaderías y carnicerías).
* **6 Motivos Especiales 3D (100% Vectoriales Offline) + 6 Colores Clásicos:**
  * `🎄 Navidad & Fiestas` (Guirnaldas con luces titilantes, esferas colgantes con vaivén, copos de nieve, árbol 3D y cajas de regalo con moños de seda).
  * `💻 Cyber Week Uruguay` (Grilla láser 3D en perspectiva, circuitos neón e insignias Cyber).
  * `🏷️ Liquidación Fin de Temporada` (Cintas diagonales amarillas/negras, sellos `% OFF` y rayos radiales).
  * `🎃 Halloween` (Luna llena con cráteres, calabazas 3D esculpidas con fuego interior, murciélagos y araña articulada).
  * `🖤 Black Promo VIP` (Doble marco dorado luminoso y sellos VIP).
  * `🎁 Día Especial` (Banderines de gala, ramilletes de globos de helio 3D, confeti y cajas de regalo).

---

## 💳 3. Pantalla Dedicada: "Aceptamos Medios de Pago"

Diapositiva personalizable con **logos vectoriales HD (100% offline)** adaptados al mercado uruguayo:
* **Banner Hero opcional para Mercado Pago** (Código QR, Dinero en cuenta y pagos sin contacto).
* Interruptores individuales para: **Mercado Pago**, **Tarjetas de Débito (Chip + Contactless)**, **Crédito**, **VISA**, **Mastercard**, **OCA**, **BROU / MiDinero**, **ANDA**, **CABAL** y **Efectivo ($ UYU)**.
* 3 temas visuales (*Celeste Mercado Pago*, *Oscuro Ejecutivo Oro* y *Verde Financiero*) y textos personalizables.

---

## 📶 4. Arquitectura Multi-Tenant & "Zero-WiFi Hotspot Sync"

```mermaid
flowchart TD
    subgraph Celular["📱 Celular del Comerciante (4G Antel/Movistar/Claro)"]
        AdminUI["Panel Móvil (/s/:slug)<br/>Vista Previa 16:9 + Semáforo Hotspot"]
        LocalDB[("💾 localStorage Aislado<br/>kb_admin_board_data__:slug")]
    end

    subgraph Cloud["☁️ Servidor Multi-Store (Node.js 20 en Render)"]
        Express["API Multi-Tenant + Salas SSE Aisladas"]
        DB[("🗄️ Persistencia Triple:<br/>Supabase PostgreSQL / Upstash Redis / JSON")]
    end

    subgraph Tienda["📺 Salón de Ventas (Sin Wi-Fi Fijo)"]
        SW["⚙️ Service Worker (sw.js)<br/>App Shell 100% Offline en Arranque"]
        TV["Android TV Box + TV HDMI (/s/:slug/tv)<br/>Caché Offline + Heartbeat 35 bytes"]
    end

    AdminUI <--> LocalDB
    AdminUI -->|"1. Guarda ofertas / medios de pago (4G)"| Express
    Express <--> DB
    Express ==>|"2. Al encender Hotspot 15s: Sync SSE/Delta"| TV
    SW --> TV
    Express -->|"3. Confirma en celular: 🟢 TV Sincronizado"| AdminUI
```

1. **Arranque en Frío sin Internet (`public/sw.js`):** El Service Worker cachea el *App Shell* completo bajo estrategia *Network-First (timeout 3.5s) con Fallback Offline*. Si enchufan el televisor por la mañana sin Wi-Fi ni Hotspot, arranca de inmediato en pantalla completa con la última programación guardada.
2. **Ahorro del 99% de Datos Móviles:** Mientras el Hotspot está encendido, el heartbeat del TV responde `{"_unchanged": true}` (**35 bytes**) cuando no hay cambios.
3. **Semáforo en Vivo (`/api/stores/:slug/tv-status`):** El celular le indica al dueño el instante exacto en que el TV terminó de actualizarse para que pueda apagar *"Compartir Internet"*.
4. **Anti-Loop de Comandos Remotos:** Deduplicación en `sessionStorage` + TTL de 8 segundos en el servidor para que acciones como *"Guardar y Recargar TV"* se ejecuten exactamente una vez.

---

## 🛠️ 5. Ejecución Local y Despliegue en Render + Supabase

### Desarrollo / Prueba Local
```bash
npm install
npm run build
npm start
```
* **Comercio fundador (Kiosko Belvedere):** `http://localhost:3000/?pin=4355` y `http://localhost:3000/tv`
* **Consola SaaS SuperAdmin:** `http://localhost:3000/superadmin` (clave local por defecto: `4355`)
* **Comercio cliente:** `http://localhost:3000/s/<slug>` y `http://localhost:3000/s/<slug>/tv`

### Configuración de Base de Datos en Supabase
Ejecutar una única vez en el **SQL Editor** de Supabase el script [`docs/supabase_multistore_schema.sql`](./docs/supabase_multistore_schema.sql) (crea `rb_global_draws` y `rb_stores`) y definir las variables de entorno detalladas en [`.env.example`](./.env.example).

### Compilación Docker Multi-Arquitectura (desde Mac Apple Silicon hacia Render)
```bash
docker buildx build --platform linux/amd64 -t tu-usuario/remote-board:multistore --push .
```

---

## 🔒 6. Seguridad y Hardening en Producción

La plataforma cuenta con endurecimiento integral en capas (autenticación, API HTTP, base de datos y contenedor):

### Autenticación y Criptografía
* **PINs de 4 a 6 dígitos (6 recomendados) con `scrypt` + salt aleatorio:** cada comercio almacena su PIN con un salt aleatorio único de 64 bits y derivación `crypto.scryptSync` (`s1$<salt>$<hash>`), eliminando ataques de diccionario precalculado (*rainbow tables*). Los hashes SHA-256 heredados se migran de forma transparente en el siguiente inicio de sesión.
* **Comparación en tiempo constante (`crypto.timingSafeEqual`):** aplicada a `MASTER_ADMIN_KEY`, `SYNC_SECRET` y verificación de PINs para prevenir ataques de temporización (*timing attacks*).
* **Cero secretos en URL:** los endpoints administrativos y de sincronización aceptan credenciales exclusivamente por cabeceras HTTP (`x-admin-pin`, `x-master-key`, `x-sync-secret`), evitando fugas en logs de servidor, proxies o historial del navegador.
* **Saneamiento de respuestas API:** ningún endpoint (incluyendo `/api/data` y `PATCH /api/superadmin/stores/:slug`) expone `pinHash`.
* **Aislamiento de cuentas suspendidas:** `findStoreByPin` y los middlewares de autenticación rechazan cuentas con estado `suspended` y nunca aceptan `MASTER_ADMIN_KEY` como PIN de comercio.

### Protección HTTP, CORS y Anti-DoS
* **Cabeceras de seguridad endurecidas:** `X-Powered-By` deshabilitado, `Strict-Transport-Security` (HSTS), `Content-Security-Policy` (CSP), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Cross-Origin-Opener-Policy: same-origin`, `Permissions-Policy` y `Referrer-Policy: no-referrer`.
* **CORS por allowlist:** restringido a `*.onrender.com`, `localhost`, clientes nativos sin `Origin` y orígenes declarados en `ALLOWED_ORIGINS`.
* **Rate Limiting con tope de memoria:** bloqueo temporal por IP (12 intentos fallidos / 15 min → HTTP `429`) en login por PIN, `/superadmin`, `/api/tv/pair-confirm`, `/api/tv/login-pin` y `/api/internal/draws`, más límite específico en `/api/tv/pair-init` (20 req / 10 min) y limpieza automática periódica.
* **Códigos de emparejamiento criptográficos:** generación de `tvId` con `crypto.randomBytes()` y tope de sesiones activas en memoria.
* **Límites de conexión y payloads:** tope de conexiones SSE simultáneas (20 por comercio / 10 por IP), límite JSON de `256kb`, máximo de 30 promociones por comercio, validación de longitudes y whitelist estricta de claves en `activeScreens` y `mediosPago`.
* **Protección contra Host Header Injection en OTA:** `/api/tv/version` valida el host permitido (o usa `PUBLIC_BASE_URL`) antes de construir la URL de descarga del APK.

### Base de Datos (Supabase) y Contenedor (Docker)
* **Row Level Security (RLS) estricto en Supabase:** `ENABLE` y `FORCE ROW LEVEL SECURITY` en `rb_stores` y `rb_global_draws`, con `REVOKE ALL` para `anon` y `authenticated`. Solo el backend accede mediante la clave privilegiada `SUPABASE_SERVICE_ROLE_KEY` (soporta tanto claves opacas nuevas `sb_secret_...` vía header `apikey` como JWTs legacy).
* **Contenedor Docker sin `root`:** compilación determinista con `npm ci --omit=dev` y ejecución bajo `USER node` con permisos restringidos exclusivamente a `/app/data`.

---

## 📚 Documentación Técnica Adicional
* Especificación SDD y Plan Comercial Montevideo: [`docs/SDD_MULTI_STORE_SAAS_MONTEVIDEO.md`](./docs/SDD_MULTI_STORE_SAAS_MONTEVIDEO.md)
* Esquema SQL Multi-Comercio Supabase: [`docs/supabase_multistore_schema.sql`](./docs/supabase_multistore_schema.sql)
* Contexto base del sistema original: [`GEMINI.md`](./GEMINI.md)
