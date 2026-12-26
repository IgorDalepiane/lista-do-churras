# Ads and remove-ads purchase

The free app shows an AdMob banner anchored above the tab bar and, from the second list a session asks for, one interstitial before the list. The list screen carries a card that sells `Churrasco sem anúncio` as a one-time Play purchase. A purchase on the same store account restores on its own at launch and when the app returns to the foreground. iOS also shows `Restaurar compra`.

The card shows only while `REMOVE_ADS_FOR_SALE` in `app/src/monetization/sale.ts` is `true`. While it is `false`, `$U dump | grep -c 'Remover anúncios'` prints `0` on the list screen, and `ads-card` and `ads-buy` do not apply.

## Sub-features

- `ads-banner` shows the anchored banner once consent allows it.
- `ads-interstitial` shows at most one interstitial per session, before the list, starting with the second list request.
- `ads-card` shows `Churrasco sem anúncio`, the price, `uma vez só, sem mensalidade` and `Remover anúncios`.
- `ads-buy` starts the Play purchase from `Remover anúncios`.
- `ads-restore` re-grants ad-free from the store account with no button on Android.
- `ads-removed` hides the banner, the interstitial and the card after a purchase.

## How to get to it (user POV)

- The banner is on every main screen.
- The interstitial appears after `Ver a lista`.
- The card is on the list screen, below the items.

## Driving it with ui.py

Preconditions:

- `doctor.sh` reports `ad hosts resolve`. Without the `-dns-server` flag, the home network's resolver blocks Google ad hosts and no ad loads.
- The ad-free flag is not set (fresh `pm clear` if unsure).

- **Banner.** `$U dump` shows `Test Ad` and `AdMob Adaptive Banner` near the bottom. This AVD is an AdMob test device, so real unit ids return test creatives.
- **Card.** On the list screen, `$U scrollto "Remover anúncios"`. The dump shows the card. A price like `R$9.90` comes from Google Play. The fallback `R$ 9,90` means billing did not load the product.
- **No restore button on Android.** `$U dump | grep -ci restaurar` prints `0`.
- **Interstitial.** Finish the wizard twice in one session. On the second `Ver a lista`, `adb shell dumpsys activity activities | grep topResumedActivity` shows `com.google.android.gms.ads.AdActivity`. Close it with `KEYCODE_BACK`.
- **Restore paths.** Add a temporary `console.warn` in `IapBridge`'s `availablePurchases` effect and the `AppState` listener, then `adb logcat -s ReactNativeJS`. The query logs at launch and again after `KEYCODE_HOME` and reopening. Remove the probe before committing.
- **Proof.** `$U shot` of the card and banner, the logcat lines for restore paths, and the activity name for the interstitial.

## Gotchas

- A real purchase needs a Play license-tester account signed in on the emulator. Without one it charges real money. Do not buy. Report `ads-buy`, `ads-restore` with an owned product, and `ads-removed` as not exercised.
- On 2026-12-05 the emulator account owned nothing, so the purchase query returned `[]`.
- `adb setprop log.tag.Ads VERBOSE` adds AdMob request detail to logcat.
- Real production units returned no-fill (HTTP 400) in closed testing on 2026-12-04. That was AdMob console state, not code. See `docs/operacao.md`.
- Wizard progress, nav and the ad-free flag live in SecureStore and cannot be set from adb. To take shots with ads off, use a local, uncommitted `useState(() => true)` for `adsRemoved` in `MonetizationProvider`.
