# Calculator wizard

The Calculadora tab walks a user through nine steps (cuts, sides, people, hunger, hours, beer, who drinks, meat split, list) and turns the answers into a shopping list. Progress survives leaving the app, and `Começar de novo` resets it.

## Sub-features

- `wiz-cortes` picks meat cuts (`Escolha os cortes`). At least one is required.
- `wiz-mesa` picks sides (`Escolha os acompanhamentos`) or skips with `Pular a mesa`.
- `wiz-gente` sets `Homens`, `Mulheres` and `Crianças` with + and − steppers. The live total reads `N pessoas`.
- `wiz-fome` sets hunger per category with `Pouco`, `Médio` and `Muito`.
- `wiz-horas` picks a preset (`3 h Almoço`, `4 h Tarde`, `6 h Estica`, `8 h Noite`, `12 h Virada`) or a 1 to 12 counter, with a live `Cerca de X kg de carne` preview.
- `wiz-bebida` answers `Sim, tem quem bebe` or `Não, só o churrasco`, plus `Refrigerante`, `Suco` and `Água` checkboxes.
- `wiz-bebem` sets how many drink beer (only after `Sim`).
- `wiz-partilha` splits meat between cuts with `Menos <corte>` and `Mais <corte>` in steps of 5%, and `Dividir por igual`.
- `wiz-nav` moves back with `Voltar` and forward with `Continuar`. The last step's button reads `Ver a lista`.
- `wiz-restart` asks `Começar de novo?` and clears the answers.
- `wiz-resume` reopens on the same step after process death.

## How to get to it (user POV)

- Tap the `Calculadora` tab. It is the default tab on first launch.
- From an empty Churrascos tab, tap `Fazer a conta`.
- From an article in Conteúdo, tap `Calcular meu churrasco`.

## Driving it with ui.py

Preconditions:

- Start from an empty state (`adb shell pm clear com.listadochurras.app`, then `up.sh`) so the wizard opens on step 1.

- **Step header.** `$U dump` shows `1 de 9 · Grelha` and the title `Escolha os cortes`. Each later step shows `N de 9 · <STEP_NAME>` from `copy.ts`.
- **Pick cuts.** `$U tap Picanha`, `$U tap Fraldinha`, then `$U tap Continuar`. The header becomes `2 de 9 · Mesa`.
- **Skip sides.** `$U tap "Pular a mesa"`. The header becomes `3 de 9 · Gente`.
- **People.** The steppers have no labels. Use `$U dump` to find the `+` nodes in the `Homens`, `Mulheres` and `Crianças` rows and `$U tap + <nth>`. The total reads `N pessoas`.
- **Hours.** `$U tap "6 h"`. The preview reads `Cerca de` and a kg value.
- **Beer.** `$U tap "Sim, tem quem bebe"`, `$U tap Continuar`, set the count, `$U tap Continuar`.
- **Split and list.** On `Divida a carne entre os cortes`, `$U tap "Dividir por igual"`, then `$U tap "Ver a lista"`. The list screen shows `9 de 9 · Lista` and `Confira sua lista de compras`. An interstitial can appear first. See [anuncios-e-compra.md](./anuncios-e-compra.md).
- **Resume.** Mid-wizard, run the process-death recipe. The app reopens on the same step with the same answers.
- **Restart.** Tap `Começar de novo`, confirm with `COMEÇAR DE NOVO` in the native dialog. The wizard returns to step 1.
- **Proof.** `$U shot` on each step header and on the list screen.

## Gotchas

- Not yet driven end to end with `ui.py`. The labels come from `app/src/ui/copy.ts` and `Wizard.tsx`. Fix this file on the first full run.
- `Continuar` is disabled until the step is valid. A tap on it then does nothing, so check the header changed.
- Native dialog buttons are in capitals.
- The list screen seen on 2026-12-05 came from restored progress: `13 pessoas · 6 h de fogo`, `7,21 kg`.
