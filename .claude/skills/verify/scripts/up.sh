#!/usr/bin/env bash
# Bring up the emulator, Metro and the dev client for this checkout.
# Records what it started in .tmp/verify/state so down.sh stops only that.
set -euo pipefail

ROOT=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
APP="$ROOT/app"
STATE="$ROOT/.tmp/verify/state"
AVD=${VERIFY_AVD:-Pixel_8_Pro_API_36}
PKG=com.listadochurras.app
EMULATOR=${ANDROID_HOME:-$HOME/Library/Android/sdk}/emulator/emulator
mkdir -p "$STATE"

gate() {
  local load cores free
  load=$(sysctl -n vm.loadavg | awk '{print int($2)}')
  cores=$(sysctl -n hw.ncpu)
  free=$(memory_pressure | awk -F': ' '/free percentage/{print int($2)}')
  if [ "${VERIFY_FORCE:-0}" != 1 ] && { [ "$load" -gt "$cores" ] || [ "$free" -lt 20 ]; }; then
    echo "machine busy (load $load on $cores cores, ${free}% memory free); not starting $1. Wait or set VERIFY_FORCE=1" >&2
    exit 1
  fi
}

if adb devices | grep -q 'emulator-.*device$'; then
  echo "emulator: reusing the one already running"
else
  gate emulator
  nohup "$EMULATOR" -avd "$AVD" -no-window -no-audio -no-boot-anim -no-snapshot-save \
    -dns-server 1.1.1.1,8.8.8.8 > "$STATE/emulator.log" 2>&1 &
  echo $! > "$STATE/emulator.pid"
  echo "emulator: booting $AVD"
fi
adb wait-for-device
until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; do sleep 2; done

if ! adb shell dumpsys package $PKG | grep -q 'pkgFlags=.*DEBUGGABLE'; then
  echo "no dev client installed; build it (see SKILL.md, Launch) and adb install it" >&2
  exit 1
fi

metro=$(lsof -nP -iTCP:8081 -sTCP:LISTEN -t 2>/dev/null | head -1 || true)
if [ -n "$metro" ]; then
  cwd=$(lsof -a -p "$metro" -d cwd -Fn | sed -n 's/^n//p')
  if [ "$cwd" != "$APP" ]; then
    echo "port 8081 is Metro for $cwd, not $APP; stop it or verify from that checkout" >&2
    exit 1
  fi
  echo "metro: reusing pid $metro"
else
  gate metro
  (cd "$APP" && nohup mise exec -- bunx expo start --dev-client --port 8081 > "$STATE/metro.log" 2>&1 & echo $! > "$STATE/metro.pid")
  until curl -sf localhost:8081/status | grep -q running; do sleep 2; done
  echo "metro: started"
fi

adb reverse tcp:8081 tcp:8081 > /dev/null
adb shell am start -a android.intent.action.VIEW \
  -d "exp+lista-do-churras://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081" $PKG > /dev/null
python3 -I "$(dirname "$0")/ui.py" wait Calculadora 180
echo "ready"
