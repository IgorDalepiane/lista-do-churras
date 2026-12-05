<!-- bmad:context -->
<!-- Verified 2026-08-21 against uncommitted bootstrap. Managed by bmad-project-context; edits inside this block are replaced on refresh. Keep anything you want preserved outside the markers. -->

## lista-do-churras

App Android PT-BR (React Native / Expo) para calcular carne e acompanhamentos de um churrasco. Código em `app/`. Planejamento BMad em `_bmad-output/`. Contrato de produto: `_bmad-output/forge/churrascometro-rateio-pix/forged-idea.md` + PRD em `_bmad-output/planning-artifacts/prds/prd-lista-do-churras-2026-08-21/`.

## Policy

- Tratar `forged-idea.md` como lock: não reabrir o que está em Rejeitado sem o Igor pedir.
- Pix **fora do V1** (override 2026-08-21). Pix na nuvem continua Rejeitado.
- Preço e Total estimado **fora do app** (override 2026-11-27). A lista é só quantidade. Não inventar tabela nacional de preço.
- Recalcular zera totais. Nunca acumular como o Bora.
- Android PT-BR primeiro. iOS só depois do V1 Android.
- Fome V1 é por categoria (H/M/C), não uma linha por pessoa.

## Where things are

- Skills BMad: `.agents/skills/`
- Config BMad: `_bmad/` (`project_name` = lista-do-churras)
- App Expo: `app/`
- Motor de cálculo (puro, testável): `app/src/domain/`
- Forge: `_bmad-output/forge/churrascometro-rateio-pix/`
- PRD: `_bmad-output/planning-artifacts/prds/prd-lista-do-churras-2026-08-21/`
- Este repo é o app. Não misturar pesquisa de outras ideias de `app-ideas`.

## Known pitfalls

- Pix fora do V1; listing lidera com kg. Sem kg certo, split só divide o erro.
- Fórmula fixa 400g/homem é o que as reviews do Bora matam — V1 precisa de fome, duração e cortes.
- Laboratório de ideias (`app-ideas`) não é este repositório; não commitar pesquisa de outros apps aqui.

<!-- /bmad:context -->

## Operação e verificação

- Verificação no emulador Android (subir, dirigir, provar, limpar): skill `verify` em `.claude/skills/verify/`, com receitas por funcionalidade em `features/`.
- Consoles da Play, AdMob e Expo, build, OTA, página da loja e web: `docs/operacao.md`.
- Pesquisa de concorrente: `_bmad-output/planning-artifacts/research/`.
- OTA só chega a builds com a mesma `version` de `app/package.json`. Mudança nativa pede build novo. Leia `docs/operacao.md` antes de publicar.
- Em build de desenvolvimento, digitar `rr` pelo adb (por exemplo "churrasco") recarrega o JS. Veja o skill `verify`.

## Pull requests

- Toda PR que muda o que o usuário vê leva uma tabela `## Demo` depois das seções da descrição: uma coluna de print e uma de legenda, uma linha por caso provado. O Lucas confere o trabalho por esses prints.
- Tire os prints no emulador Android, rodando o app como usuário, com o skill `verify`. Leia cada PNG antes de usar. Prints de rascunho ficam em `.tmp/smoke/<branch>/work/`. Só os prints conferidos vão para `.tmp/smoke/<branch>/demo/01-<slug>.png`. `.tmp/` está no `.gitignore`. Nunca commite prints.
- Suba os prints com `gh pr create --attach` ou `gh pr edit --attach` (gh 2.99 ou mais novo). Na descrição, cada célula usa `![01-slug](.tmp/smoke/<branch>/demo/01-slug.png)`, com o mesmo caminho passado em `--attach`. O gh troca o caminho pela URL do anexo.
- Mudança só de web: print da página servida. Mudança sem tela (domínio, script): diga na descrição o comando que prova e a saída.
