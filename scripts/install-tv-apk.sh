#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Remote Board TV - Instalador Automático por ADB (Wi-Fi o USB)
# Uso:
#   ./scripts/install-tv-apk.sh                    (TV Box conectada por USB)
#   ./scripts/install-tv-apk.sh 192.168.1.50       (TV Box por Wi-Fi ADB)
#   ./scripts/install-tv-apk.sh 192.168.1.50 ./mi.apk  (APK local específico)
# ==============================================================================

TV_IP="${1:-}"
LOCAL_APK="${2:-}"
APK_URL="${TV_APK_DOWNLOAD_URL:-https://github.com/jamatrain/remote-board/releases/latest/download/remote-board-tv.apk}"
TMP_APK="/tmp/remote-board-tv.apk"
PACKAGE_NAME="uy.remoteboard.tv"
MAIN_ACTIVITY="uy.remoteboard.tv/.MainActivity"

if ! command -v adb >/dev/null 2>&1; then
  echo "❌ 'adb' no está instalado en tu Mac."
  echo "👉 Instalalo con: brew install android-platform-tools"
  exit 1
fi

APK_PATH="$LOCAL_APK"
if [ -z "$APK_PATH" ]; then
  echo "⬇️  Descargando última versión del APK desde GitHub Releases..."
  curl -fL --progress-bar "$APK_URL" -o "$TMP_APK"
  APK_PATH="$TMP_APK"
fi

if [ ! -f "$APK_PATH" ]; then
  echo "❌ No se encontró el archivo APK en: $APK_PATH"
  exit 1
fi

ADB_TARGET=""
if [ -n "$TV_IP" ]; then
  TARGET_ADDR="$TV_IP"
  if [[ "$TARGET_ADDR" != *:* ]]; then
    TARGET_ADDR="${TARGET_ADDR}:5555"
  fi
  echo "📡 Conectando a Android TV Box en ${TARGET_ADDR}..."
  adb connect "$TARGET_ADDR"
  ADB_TARGET="-s $TARGET_ADDR"
fi

echo "🔍 Dispositivos ADB detectados:"
adb devices

echo "📦 Instalando Remote Board TV (${APK_PATH})..."
if ! adb $ADB_TARGET install -r -g "$APK_PATH" 2>/tmp/adb_install_err.log; then
  if grep -q "INSTALL_FAILED_UPDATE_INCOMPATIBLE" /tmp/adb_install_err.log; then
    echo "⚠️  Firma diferente detectada. Desinstalando versión previa y reinstalando..."
    adb $ADB_TARGET uninstall "$PACKAGE_NAME" || true
    adb $ADB_TARGET install -g "$APK_PATH"
  else
    cat /tmp/adb_install_err.log
    exit 1
  fi
fi

echo "⚡ Configurando modo Kiosk (sin reposo mientras esté enchufada)..."
adb $ADB_TARGET shell settings put global stay_on_while_plugged_in 3 || true

echo "🚀 Abriendo Remote Board TV en pantalla..."
adb $ADB_TARGET shell am start -n "$MAIN_ACTIVITY"

echo ""
echo "✅ ¡Listo! Remote Board TV quedó instalada y corriendo en la TV Box."
echo "   Ahora escaneá el QR o ingresá el PIN de 4 dígitos con el control remoto."
