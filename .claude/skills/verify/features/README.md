# Lista do Churras verification map

This directory is the maintained source for verifying what a user of Lista do Churras sees and does on Android. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- `up.sh` printed `ready` and `doctor.sh` has no `FAIL` line.
- The dev client version matches `app/package.json`.
- For journeys that need saved churrascos, the seed from SKILL.md (Launch) is in place: `Final do campeonato`, `Aniversário da Bia` and `Churras da firma`.
- Never drive an emulator or Metro another session is using for a different checkout.

## Driving conventions

- Drive with `.claude/skills/verify/scripts/ui.py`, by visible text or accessibility label from `app/src/ui/copy.ts`. Avoid raw coordinates.
- Treat quoted labels as literal. Native dialogs show button text in capitals (`EXCLUIR`, `CANCELAR`).
- Never type text containing `rr` in a dev build. See Gotchas in [saved churrascos](./churrascos-salvos.md).
- Remove fixtures you create through the app. Keep the evidence.

## Proof and skip reporting

- Capture the action and the resulting state with `ui.py shot`, not only the final screen.
- Prove persistence with a second view: `ui.py saved` for saved churrascos, or the UI after a process-death restart.
- Record the feature ID and entry point with each artifact.
- Report an entry point you could not reach with the command tried and the missing precondition. Do not report it as verified through another path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behavior, then exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with ui.py`, `Gotchas`.

## Features

- [Calculator wizard](./calculadora.md) covers the nine steps from cuts to the list, back navigation, restart and resume after process death.
- [Shopping list](./lista.md) covers the result screen: totals, sections, copy, share, save and start over.
- [Saved churrascos](./churrascos-salvos.md) covers saving, the checklist, editing quantities, rename, recalculate and delete. Proven end to end on 2026-12-05.
- [Conteúdo](./conteudo.md) covers articles, recipes, the privacy page and the rate-the-app entry.
- [Ads and remove-ads purchase](./anuncios-e-compra.md) covers the banner, the interstitial, the paywall card and the automatic restore.
