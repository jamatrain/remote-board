# 📱 Remote Board — App Android (Flutter)

Aplicación móvil nativa en **Dart & Flutter** para administrar **Remote Board SaaS** desde teléfonos Android, complementando la web app (que continúa disponible para iOS y escritorio).

## ✨ Modos incluidos en una sola App

### 1. 🛍️ Modo Dueño de Comercio / Kiosko
- **Estudio de Publicidades TV:** crear, editar, activar/desactivar y eliminar placas publicitarias con **previsualización 16:9 en vivo**.
- **Motivos estacionales y temas:** 🎄 Navidad, 💻 Cyber Week, 🏷️ Liquidación, 🎃 Halloween, 🖤 Black Promo, 🎁 Día Especial + 6 colores clásicos y 6 diseños (incluyendo precio anterior tachado).
- **Medios de Pago (Uruguay):** configuración de la slide con Mercado Pago (QR Hero), Débito, Crédito, VISA, Mastercard, OCA, BROU / MiDinero, ANDA, CABAL y Efectivo + botón **"Guardar y Ver Ahora en TV"**.
- **Control Remoto en vivo:** Anterior, Pausa/Play, Siguiente e indicador de TV conectado / modo Hotspot.
- **Modo Kiosko:** botón dedicado para sincronizar sorteos oficiales de La Banca cuando el comercio está configurado como `kiosko`.
- **Bloqueo automático por suspensión:** si la cuenta es suspendida desde SuperAdmin, la app bloquea el acceso hasta su reactivación.

### 2. 🛡️ Modo SuperAdmin SaaS
- **KPIs en tiempo real:** total de locales, comercios publicitarios, cuentas activas pagas y TVs conectadas en vivo.
- **Diagnóstico de Supabase:** banner automático si ocurre algún error de persistencia en la nube.
- **Gestión completa de clientes:** alta de nuevos comercios (`Comercio General` vs `Kiosko`), copiar links de TV y Panel Web, reseteo de PIN, **Suspender / Reactivar** (bloquea o restaura la TV al instante) y eliminación.

---

## 🏗️ Arquitectura (MVVM + Repository Pattern)

```text
mobile_app/lib/
├── main.dart
├── data/
│   ├── models/          # BoardData, PromoItem, PaymentMethodsConfig, StoreSummary
│   ├── services/        # RemoteBoardApi (HTTP REST), SessionStorage (SharedPreferences)
│   └── repositories/    # SuperAdminRepository, StoreRepository
└── ui/
    ├── core/            # AppTheme (Material 3 Dark, catálogos de motivos y pagos)
    └── features/
        ├── auth/        # RoleLoginView (selector Mi Comercio / SuperAdmin + URL servidor)
        ├── super_admin/ # SuperAdminViewModel + SuperAdminView
        └── store_owner/ # StoreOwnerViewModel + Shell + PromoEditorSheet + PaymentMethodsView
```

---

## 📲 Descarga directa del APK desde GitHub

Cada `push` en `main` o `feature/flutter-android-app` que modifique `mobile_app/` compila automáticamente el APK mediante GitHub Actions ([`.github/workflows/build-android-apk.yml`](../.github/workflows/build-android-apk.yml)):

* **Descarga directa en el celular (sin `.zip`):**
  `https://github.com/jamatrain/remote-board/releases/latest/download/remote-board-android.apk`
* **Artifacts por ejecución:** pestaña **Actions → Build Android APK (Flutter)** en GitHub.

> **Nota:** Esta app es para el **teléfono móvil Android** del administrador. En la **Android TV Box** se continúa usando **Fully Kiosk Browser** apuntando a la ruta web `/tv`.

---

## 🚀 Desarrollo y Compilación de APK (Local)

### Requisitos
- Flutter SDK `>= 3.38` / Dart `>= 3.10`
- Android SDK + JDK 21

### Comandos
```bash
cd mobile_app

# 1. Instalar dependencias
flutter pub get

# 2. Análisis estático y tests unitarios/widgets
flutter analyze
flutter test

# 3. Compilar APK release listo para instalar en Android
flutter build apk --release
```

El archivo compilado se genera en:
`mobile_app/build/app/outputs/flutter-apk/app-release.apk`

---

## ⚙️ Conexión con el Backend
Por defecto la app apunta a `https://remote-board-xf6p.onrender.com`, pero en la pantalla de login podés tocar **"Servidor"** para cambiar la URL hacia otro entorno de Render o tu red local (por ej. `http://192.168.1.X:3000`).
