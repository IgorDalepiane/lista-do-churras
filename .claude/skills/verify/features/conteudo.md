# Conteúdo

The Conteúdo tab holds offline articles and recipes about planning a churrasco, plus entries to rate the app and to read the privacy policy. Articles end with a call to action back into the calculator.

## Sub-features

- `cont-home` lists articles and recipes with `N min de leitura`.
- `cont-article` opens an article with tips (`Dica:`) and `Perguntas frequentes`.
- `cont-recipe` opens a recipe with `Ingredientes`, `Modo de preparo` and a `Rende … · Preparo … · Cozimento …` line.
- `cont-cta` jumps to the calculator from `Calcular meu churrasco`.
- `cont-privacy` opens `Privacidade`.
- `cont-rate` opens the Play listing from `Avaliar o app`.

## How to get to it (user POV)

- Tap the `Conteúdo` tab.

## Driving it with ui.py

Preconditions:

- The app is on any main screen with the tab bar visible.

- **Home.** `$U tap Conteúdo`. `$U dump` shows the title `Conteúdo` and entries with `min de leitura`.
- **Article.** `$U tap "~min de leitura"` opens the first entry. `$U scrollto "Calcular meu churrasco"` reaches the call to action.
- **CTA.** `$U tap "Calcular meu churrasco"`. The Calculadora tab is active.
- **Privacy.** On the Calculadora tab, `$U tap Ajustes`, then `$U tap "Política de privacidade"`. The screen shows the `Privacidade` sections, from `No seu celular` to `Contato`.
- **Rate.** On Ajustes, `$U tap "Avaliar o app"`. The resumed activity is the Play Store. Return with `KEYCODE_BACK`.
- **Proof.** `$U shot` of the home, one article, the privacy page and the activity after rate.

## Gotchas

- Not yet driven with `ui.py`. Labels come from `contentCopy` in `app/src/ui/copy.ts` and `ContentHome.tsx`.
- The same articles are published on the web at https://lista-do-churras.expo.app/artigos/. The web build is checked with `bun run check:web` (see `docs/operacao.md`).
