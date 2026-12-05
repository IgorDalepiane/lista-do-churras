#!/usr/bin/env bash
# Stop only what up.sh started. Evidence under .tmp/verify/<run>/ stays.
set -uo pipefail

ROOT=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
STATE="$ROOT/.tmp/verify/state"

if [ -f "$STATE/metro.pid" ]; then
  pid=$(cat "$STATE/metro.pid")
  pkill -P "$pid" 2>/dev/null; kill "$pid" 2>/dev/null
  listener=$(lsof -nP -iTCP:8081 -sTCP:LISTEN -t 2>/dev/null | head -1)
  if [ -n "$listener" ] && [ "$(lsof -a -p "$listener" -d cwd -Fn | sed -n 's/^n//p')" = "$ROOT/app" ]; then
    kill "$listener"
  fi
  rm "$STATE/metro.pid"
  echo "metro: stopped"
fi

if [ -f "$STATE/emulator.pid" ]; then
  adb emu kill > /dev/null 2>&1 || kill "$(cat "$STATE/emulator.pid")" 2>/dev/null
  rm "$STATE/emulator.pid"
  echo "emulator: stopped"
else
  adb reverse --remove tcp:8081 2>/dev/null
fi
ls -dt "$ROOT"/.tmp/verify/*/ 2>/dev/null | grep -v '/state/$' | head -3 | sed 's/^/evidence kept: /'
