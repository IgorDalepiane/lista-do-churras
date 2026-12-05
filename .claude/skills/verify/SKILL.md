---
name: verify
description: Drives Lista do Churras (Expo / React Native, Android PT-BR) on the local Android emulator the way a user does, and proves behavior with UI dumps, screenshots and the saved-churrascos file. Use to verify any change a user can see or touch, to smoke the wizard, the list, saved churrascos, the Conteúdo tab, ads or the remove-ads purchase, to take PR demo screenshots, or to check a release build. Feature recipes live in features/.
---

# Verify Lista do Churras

The primary surface is the Android app in `app/`, run as a debug dev client on the emulator with JS from Metro. A secondary surface is the web build (privacy page and SEO articles, see `docs/operacao.md`). There is no iOS build before V1.

All helpers live in `.claude/skills/verify/scripts/` and run from the repo root (or a worktree root). Evidence goes to `.tmp/verify/<run>/`, which `.gitignore` covers. PR demo shots follow the AGENTS.md rule and go to `.tmp/smoke/<branch>/demo/`.

## Launch

```bash
.claude/skills/verify/scripts/up.sh
```

It boots the `Pixel_8_Pro_API_36` AVD headless with `-dns-server 1.1.1.1,8.8.8.8`, starts Metro for this checkout on port 8081, runs `adb reverse`, opens the dev client through its deep link, and waits until the tab label `Calculadora` is on screen. It prints `ready` when the app is usable. It reuses an emulator or a Metro that is already up, refuses a Metro that serves another checkout, and refuses to start anything while the 1-minute load is above the core count or free memory is under 20% (`VERIFY_FORCE=1` overrides). `VERIFY_AVD` picks another AVD.

The dev client must already be installed. Build it when `doctor.sh` reports it missing or at the wrong version (about 6 minutes cold):

```bash
cd app && bunx expo prebuild --platform android --no-install
cd android && ~/.agents/scripts/gated-run.sh --cores 4 ./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

`app/android` is gitignored. JS-only changes never need a rebuild. A change to native modules, config plugins, `app.config.ts` or the version in `app/package.json` does.

**Start from an empty state:** `adb shell pm clear com.listadochurras.app`, then run `up.sh` again. This wipes the wizard progress, the nav state, saved churrascos and the local ad-free flag. **Seed saved churrascos:** from `app/`, `bunx tsx scripts/store-seed.ts > /tmp/saved.json`, then `adb push /tmp/saved.json /data/local/tmp/ && adb shell run-as com.listadochurras.app cp /data/local/tmp/saved.json files/saved_churrascos.json`, and restart the app. (The seed script ran for the store screenshots. This exact push command was not rerun on 2026-12-05.)

## Doctor

```bash
.claude/skills/verify/scripts/doctor.sh
```

Read-only. It checks that the emulator is online and booted, that a debuggable dev client is installed and its `versionName` matches `app/package.json`, that Metro on 8081 serves this checkout, that `adb reverse` is in place, and that ad hosts resolve to real addresses. It exits non-zero on any `FAIL` line. Run it first, and again whenever something looks off. A version mismatch means native code you are testing is not in the installed client.

## Drive

`scripts/ui.py` wraps adb and matches nodes by exact visible text or accessibility label (`content-desc`). A label starting with `~` matches a case-insensitive substring.

```bash
U=.claude/skills/verify/scripts/ui.py
$U dump                      # every labelled node: index, text, desc, checked, bounds
$U tap "Salvar churrasco"    # tap the first match; `$U tap Salvar 2` taps the second
$U tap "~Picanha,"           # substring match, here a checklist row "Picanha, 2,16 kg"
$U scrollto "Remover anúncios"
$U wait "Nome do churrasco" 10
$U clear && $U type "Verify sabado"   # focus the field first and wait ~1 s for the keyboard
$U shot 03-after-save        # PNG plus a .ui.txt node list, into $VERIFY_OUT
$U saved                     # prints files/saved_churrascos.json from the app sandbox
```

In zsh, call `$U` as a plain path, not `python3 -I $U` stored in one variable, because zsh does not split it. Stable handles are the PT-BR strings in `app/src/ui/copy.ts` (`cta`, `tabsCopy`, `savedCopy`, `adsCopy`, `titles`, `STEP_NAME`). Tabs are `Calculadora`, `Churrascos` and `Conteúdo`. The header back button is `Voltar`. Checklist rows carry `"<nome>, <quantidade>"` as their label and a `checked` state.

**Process death:** `adb shell input keyevent KEYCODE_HOME`, `adb shell am kill com.listadochurras.app`, then confirm with `adb shell pidof com.listadochurras.app` (empty) and relaunch with the deep link from `up.sh`. The app restores the wizard step, the nav stack and the open screen.

**Logs:** `adb logcat -s ReactNativeJS` shows `console.warn` and errors from JS. A temporary `console.warn('[probe] ...')` in a callback is a cheap way to observe paths with no UI, such as the purchase query. Remove it before committing.

## Evidence

Set `VERIFY_OUT=$PWD/.tmp/verify/<feature-or-pr>` before a run so all shots land together. Without it, `shot` makes a timestamped folder per call.

- Drive the real user path: taps and typing through `ui.py`. Never write app state behind the UI to make a step pass, except the seed recipe above for preconditions.
- Capture the action and the result: a shot before and after each meaningful tap, not only the final screen.
- Check side effects with a second view. Saved churrascos are readable with `$U saved` (the item flag `"b": true` means bought). Wizard progress, nav state and the ad-free flag live in SecureStore and cannot be read from adb, so prove them through the UI after a process-death restart.
- Read every PNG before citing it. For a PR, copy the chosen shots to `.tmp/smoke/<branch>/demo/NN-<slug>.png` per AGENTS.md.
- Purchases: a real Play purchase needs a license-tester account on the emulator. Do not buy without one, because it charges real money. Say which purchase paths were not exercised.

## Cleanup

```bash
.claude/skills/verify/scripts/down.sh
```

It stops the Metro and emulator that `up.sh` started (tracked in `.tmp/verify/state/`) and leaves anything it reused. It never deletes `.tmp/verify/<run>/` evidence and lists the latest evidence folders. Remove fixtures you created through the app itself (for a saved churrasco, `Excluir` then `EXCLUIR`).

## Release-build check

For behavior that differs in release (ads with real unit ids, OTA, minification): from `app/android`, `~/.agents/scripts/gated-run.sh --cores 4 ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a`. It is debug-signed. It will not install over the dev client, so run `adb shell pm uninstall -k com.listadochurras.app` first, which keeps app data. The AVD's `/data` has little free space. Reinstall the dev client afterwards.

## Store screenshots

`app/scripts/build-store.ts` turns `.tmp/store/raw/<name>.png` captures into the Play images under `app/fastlane/metadata/android/pt-BR/images/`. For clean captures: start ads off with a local, uncommitted `useState(() => true)` in `MonetizationProvider`, set the status bar with SystemUI demo mode (`adb shell settings put global sysui_demo_allowed 1`, then `am broadcast -a com.android.systemui.demo -e command clock -e hhmm 1200` and `-e command network -e mobile hide`), and turn off "Tools button" in the dev menu.

## Features

See [features/README.md](features/README.md).
