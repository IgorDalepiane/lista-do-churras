# Shopping list

The list screen shows how much to buy: a hero with total kg of meat, people and hours, then sections (Carne, Mesa, Fogo e sal, Bebida) with one row per item. The user can copy or share the list as text, save it, or start over. Prices are not part of the app.

## Sub-features

- `lista-hero` shows `SEU CHURRASCO PRECISA DE`, the kg total, `de carne no total` and `N pessoas · H h de fogo`.
- `lista-rows` shows each item's name and quantity in one surface per section. The row label reads `<nome>, <quantidade>`.
- `lista-copy` copies the list. The button flips to `Copiado`.
- `lista-share` opens the Android share sheet with the list text.
- `lista-save` saves it. See [churrascos-salvos.md](./churrascos-salvos.md).
- `lista-restart` is `Começar de novo`, the same as the wizard restart.
- `lista-paywall` is the remove-ads card. See [anuncios-e-compra.md](./anuncios-e-compra.md).

## How to get to it (user POV)

- Finish the wizard with `Ver a lista`.
- Reopen the app while the wizard is on the list step.

## Driving it with ui.py

Preconditions:

- The app shows `9 de 9 · Lista`.

- **Hero.** `$U dump | head -12` shows the kicker, the kg total and the meta line.
- **Rows.** `$U dump` shows section names in capitals (`CARNE`, `BEBIDA`) and one row per item labelled `<nome>, <qty>`, for example `Picanha, 2,16 kg`.
- **Copy.** `$U scrollto "Copiar lista" && $U tap "Copiar lista"`. The label becomes `Copiado`. Read the clipboard with `adb shell cmd clipboard get-primary-clip` where the image supports it.
- **Share.** `$U tap Compartilhar`. The resumed activity becomes the system chooser. Close it with `adb shell input keyevent KEYCODE_BACK`.
- **Proof.** `$U shot` of the hero, the rows and the copied state.

## Gotchas

- Partly observed on 2026-12-05 (hero, rows, buttons and paywall in the UI dump). Copy and share not yet driven.
- After `Copiar lista`, Android shows a clipboard chip at the bottom left for a few seconds. A tap near the bottom then can open Quick Share. Wait about 7 seconds before tapping there.
- No caption or row may mention price (AGENTS.md policy since 2026-11-27).
