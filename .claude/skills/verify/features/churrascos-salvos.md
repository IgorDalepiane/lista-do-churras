# Saved churrascos

A user saves a finished list under a name, finds it in the Churrascos tab, ticks items off at the market, edits quantities, renames it, recalculates it, or deletes it. Everything stays on the device.

## Sub-features

- `saved-create` saves the current list from the list screen with a name.
- `saved-list` shows each churrasco with people, hours, kg of meat and "N de M comprados".
- `saved-check` ticks and unticks items, and `Desmarcar tudo` clears them.
- `saved-edit` changes quantities in `Editar quantidades`. Edited rows show `editado`.
- `saved-recalc` runs `Refazer a conta`, which resets edits and ticks to the calculation.
- `saved-rename` renames through `Renomear`.
- `saved-delete` deletes through `Excluir` and a confirm dialog.
- `saved-persist` keeps all of the above across a process-death restart.

## How to get to it (user POV)

- On the list screen, tap `Salvar churrasco`. After saving, the same button reads `Abrir em Meus churrascos`.
- Tap the `Churrascos` tab, then a churrasco card.
- With no saved churrascos, the tab shows `Nenhum churrasco salvo` and `Fazer a conta`, which goes to the calculator.

## Driving it with ui.py

Preconditions:

- The app shows the list screen (`9 de 9 · Lista`). If not, finish the wizard per [calculadora.md](./calculadora.md).
- No churrasco named `Verify sabado` exists (`$U saved`).

- **Open the sheet.** `$U scrollto "Salvar churrasco" && $U tap "Salvar churrasco" && $U wait "Nome do churrasco" 10`. A sheet titled `Nome do churrasco` shows a prefilled name like `Churrasco de sáb., 5 dez.`.
- **Name it.** `$U tap "Nome do churrasco" 2`, wait 1 s, `$U clear && $U type "Verify sabado"`. `$U dump` shows the field text `Verify sabado`.
- **Save.** `$U tap Salvar`. The detail screen opens with header `Verify sabado` and `0 de 14 comprados` (count depends on the list).
- **Check on disk.** `$U saved` lists `Verify sabado` in `churrascos`.
- **Tick an item.** `$U tap "~Picanha,"`. The row is `checked`, the header reads `1 de 14 comprados`, and `$U saved` shows that item with `"b": true`.
- **Second view.** `$U tap Voltar`, `$U tap Churrascos`. The card label contains `Verify sabado` and `1 de 14 comprados`.
- **Persist.** Run the process-death recipe from SKILL.md. The app reopens on the same screen with the tick kept.
- **Delete.** On the detail screen, `$U scrollto Excluir && $U tap Excluir`, then `$U wait "Excluir este churrasco?" 5` and `$U tap EXCLUIR`. The Churrascos tab no longer lists it and `$U saved` no longer contains it.
- **Proof.** `$U shot` before and after each step above. A full passing set from 2026-12-05 has 8 shots: name sheet, named, after save, ticked, list, after restart, confirm delete, after delete.

## Gotchas

- In a dev build, two `r` key presses in a row reload the JS bundle (React Native's RR shortcut), and `adb shell input text` sends real key events. Typing `churrasco` into any field reloads the app and loses the sheet. Use names without `rr`.
- Send `clear` only after the field is focused and the keyboard is up (about 1 s after the tap). Otherwise the Delete key reaches the modal and closes it like Back.
- The confirm dialog is a native Android alert. Its buttons read `EXCLUIR` and `CANCELAR` in capitals, while the in-app action reads `Excluir`.
- `am start` after a kill can print "Activity not started, its current task has been brought to the front". That is harmless. Check `pidof` to confirm the process really restarted.
- Saving opens the detail screen and pushes it on the nav stack, so a restart reopens the detail, not the list.
