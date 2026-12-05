#!/usr/bin/env bash
# Read-only: is the attached emulator worth driving for this checkout?
set -uo pipefail

ROOT=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
APP="$ROOT/app"
PKG=com.listadochurras.app
fail=0
ok() { echo "ok    $*"; }
bad() { echo "FAIL  $*"; fail=1; }

adb devices | grep -q 'emulator-.*device$' && ok "emulator online" || bad "no emulator online"
[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && ok "boot completed" || bad "boot not completed"

info=$(adb shell dumpsys package $PKG 2>/dev/null)
echo "$info" | grep -q 'pkgFlags=.*DEBUGGABLE' && ok "dev client installed" || bad "dev client missing or a release build is installed"
installed=$(echo "$info" | sed -n 's/.*versionName=//p' | head -1 | tr -d '\r')
wanted=$(sed -n 's/.*"version": "\(.*\)".*/\1/p' "$APP/package.json")
[ "$installed" = "$wanted" ] && ok "native version $installed matches package.json" \
  || bad "dev client is $installed, package.json is $wanted; rebuild the dev client if native code changed"

metro=$(lsof -nP -iTCP:8081 -sTCP:LISTEN -t 2>/dev/null | head -1)
if [ -n "$metro" ]; then
  cwd=$(lsof -a -p "$metro" -d cwd -Fn | sed -n 's/^n//p')
  [ "$cwd" = "$APP" ] && ok "metro on 8081 serves $APP" || bad "metro on 8081 serves $cwd"
else
  bad "no metro on 8081"
fi
adb reverse --list | grep -q 'tcp:8081' && ok "adb reverse 8081" || bad "adb reverse 8081 missing"

ads=$(adb shell ping -c1 -W2 googleads.g.doubleclick.net 2>&1 | head -1)
echo "$ads" | grep -q '0\.0\.0\.0\|unknown host' && bad "ad hosts blocked by DNS (boot with -dns-server)" || ok "ad hosts resolve"

focus=$(adb shell dumpsys activity activities | grep -m1 'topResumedActivity' | sed 's/.*{//; s/}.*//')
echo "info  resumed: $focus"
exit $fail
