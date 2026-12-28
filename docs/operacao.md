# Operação: lojas, releases, OTA e web

Onde o Lista do Churras vive fora do código e como cada passo de release funciona. Para rodar o app e provar comportamento no emulador, use o skill `verify` em `.claude/skills/verify/`.

Nenhum valor aqui é segredo. Chaves e senhas nunca entram no repo.

## Consoles

- **Play Console.** Conta de desenvolvedor "Fell Software", do tipo organização. Por isso a regra de 12 testadores em teste fechado, que vale só para conta pessoal, não se aplica. Developer id `9138053918884174872`, app id `4974790488708677832`, pacote `com.listadochurras.app`. As páginas ficam em `https://play.google.com/console/u/0/developers/9138053918884174872/app/4974790488708677832/<página>`, onde `<página>` é `app-dashboard`, `publishing`, `tracks/internal-testing`, `tracks/open-testing`, `store-listings`, `app-content/overview` ou `one-time-products`. A publicação gerenciada está desligada: uma mudança aprovada na revisão vai ao ar sozinha.
- **AdMob.** App id `ca-app-pub-2651299405438352~9374647235`. Banner "Copiar lista" `ca-app-pub-2651299405438352/2206428641`. Intersticial "Antes da lista" `ca-app-pub-2651299405438352/6998820784`. Unidades em `https://admob.google.com/v2/apps/9374647235/adunits/list`.
- **Expo / EAS.** Conta `dandf`, projeto `lista-do-churras`. O EAS guarda o keystore de upload do Android e a chave da service account `eas-submit@lista-do-churras.iam.gserviceaccount.com` (projeto Google Cloud `lista-do-churras`), usada pelo `eas submit`. O EAS não devolve a chave. Uma chamada à Play API a partir da máquina precisa de uma chave JSON nova dessa service account, criada no Cloud console e apagada depois.
- **Política de privacidade.** Fica em `https://fellsoftware.com/privacy/lista-do-churras/`, em inglês, e em `/pt/privacy/lista-do-churras/`. O texto vem de `src/apps/lista-do-churras.json` no código do site, e o app mostra o mesmo texto em português (`privacy` em `app/src/ui/copy.ts`). Mude os dois juntos. A página da loja aponta para o endereço em inglês desde 2026-12-28.

## Build e envio para a Play

1. Suba `version` em `app/package.json` quando o código nativo mudar (módulo nativo, config plugin, assets de splash ou ícone). A mesma versão vira o `runtimeVersion` do OTA.
2. `bunx eas-cli build -p android --profile production`. O `versionCode` sobe sozinho (`appVersionSource: remote`).
3. `bunx eas-cli submit -p android --profile production` envia para a faixa `beta` (Teste aberto), como define `app/eas.json`.
4. O EAS não escreve notas de versão. Notas PT-BR e promoção entre faixas saem pela Play API (androidpublisher v3, edits) com a chave da service account. Ids das faixas: `production`, `beta` (teste aberto), `alpha` (teste fechado), `internal`.
5. Configurar a chave no EAS pede o menu interativo `eas credentials -p android` (production > Google Service Account > Play Store Submissions > Set up). Dá para conduzir esse menu com `expect`, gravando a saída num arquivo.

Builds até 2026-12-26: build 5 é a 1.1.0 (commit `dd645c0`), a primeira com churrascos salvos, Conteúdo e pedido de avaliação. Build 6 é a 1.2.0 (commit `8bc0a03`), com o módulo nativo `system-theme` e a splash nova. Build 7 é a 1.3.0 (commit `1ce05b4`), com a compra pausada. Build 8 é a 1.3.1 (commit `f39daaf`), a primeira com R8.

## Tamanho e R8

- O build release passa pelo R8 com otimização e redução de recursos (`expo-build-properties` em `app/app.config.ts` e o plugin `app/plugins/withLeanRelease.js`). Um módulo nativo novo pode quebrar só no release. Rode a verificação de release do skill `verify` antes de publicar.
- Importe ícones por `@expo/vector-icons/Ionicons`. O import de `@expo/vector-icons` põe as 19 fontes no app (2 MB).
- O plugin desliga os decodificadores de GIF e WebP do Fresco. WebP estático funciona, porque o Android decodifica. Para mostrar um GIF ou um WebP animado, religue a propriedade no plugin.
- O arquivo de mapeamento do R8 vai dentro do AAB, então a Play já mostra os stack traces com os nomes reais.
- Para medir como a Play mede: `bundletool build-apks` e `bundletool get-size total --device-spec=<spec>.json`.

## Atualização OTA

O `runtimeVersion` é igual a `version` em `app/package.json`. Uma atualização só chega a builds dessa mesma versão.

Antes de publicar:

1. `bunx eas-cli build:list --platform android --limit 5` mostra se existe build da versão atual na loja.
2. `git diff --stat <commit do build>..HEAD -- . ':!app/src'` não pode mostrar mudança nativa, de dependência ou de `app.config.ts`. Se mostrar, é build novo, não OTA.

Publicar no Android: `bunx eas-cli update --branch production --environment production --platform android --message "<mensagem>"`. Em modo `--non-interactive` o CLI recusa rodar sem `--environment`. O canal `production` lê o branch `production`.

`bun run eas:update "<mensagem>"` (`app/scripts/eas-update.sh`) publica nos canais `production` e `preview`, em todas as plataformas, sem `--environment`. Até 2026-12-05 não existe build `preview` nem build iOS, então o comando direto acima alcança os mesmos aparelhos.

A primeira atualização OTA foi em 2026-12-05, grupo `595e650f`, runtime 1.2.0, commit `1708832`.

## Página da loja

As imagens da Play ficam em `app/fastlane/metadata/android/pt-BR/images/`. `app/scripts/build-store.ts` gera tudo a partir de capturas do emulador (veja o skill `verify`).

A página de edição da loja não tem campo de arquivo próprio. Para trocar uma imagem:

1. Remova a imagem antiga do campo.
2. Clique em "Abrir a Biblioteca de Recursos" desse campo. O painel lateral tem um único campo de arquivo.
3. Cada arquivo enviado ali entra no campo que abriu o painel, na ordem do envio.
4. A biblioteca guarda os arquivos antigos com o mesmo nome. Envie cópias renomeadas (um sufixo `-v2` funcionou) para não escolher a imagem errada.
5. Ao salvar, a Play pede a declaração de recursos de IA. As capturas montadas por `build-store.ts` não são geradas por IA.
6. A mudança vai para "Visão geral da publicação". "Enviar N mudanças para revisão" manda para a Google.

A arte do PR #11 foi enviada para revisão em 2026-12-05.

## Anúncios

- O resolvedor da rede de casa (AdGuard, inferido) responde `0.0.0.0` para os hosts de anúncio do Google (`googleads.g.doubleclick.net`, `pagead2.googlesyndication.com`, `tpc.googlesyndication.com`, `pagead2.googleadservices.com`, `fundingchoicesmessages.google.com`). Um celular nesse Wi-Fi não vê anúncio de app nenhum, e o console do AdMob só abre quando o AdGuard libera `admob.com` e `admob.google.com`. O emulador precisa do `-dns-server` (o `up.sh` do skill `verify` já passa).
- Em 2026-12-04 as unidades reais devolveram HTTP 400 e no-fill num build release no emulador de teste, enquanto as unidades reais de um concorrente preenchiam no mesmo aparelho. O código foi descartado como causa: o bundle tem os ids reais e `adsUseTestUnits: false`. A causa está no estado da conta ou do app no console do AdMob. Comece por lá e só repita o teste de release depois de uma mudança no console.
- O `app-ads.txt` que o AdMob lê é o de `https://fellsoftware.com/app-ads.txt`, porque o site do desenvolvedor na Play é fellsoftware.com. Ele mora no repositório do site da Fell Software (Cloudflare Pages publica o `main`). A cópia em `lista-do-churras.expo.app` nunca é lida pelo AdMob.

- A compra "Remover anúncios" está pausada desde a 1.3.0, porque a conta do AdMob foi recusada duas vezes sem motivo (2026-12-26) e sem anúncio não há o que remover. Quando os anúncios aparecerem num aparelho real, mude `REMOVE_ADS_FOR_SALE` para `true` em `app/src/monetization/sale.ts` e publique um OTA para o runtime da versão em produção (1.3.1). Quem já comprou continua sem anúncio.

## Web (EAS Hosting)

- `bun run export:web` roda `expo export --platform web` e depois `scripts/build-seo.ts`, que gera as páginas de artigo em `dist/artigos/`, o `sitemap.xml` e o `robots.txt`. `bun run check:web` confere a saída.
- `bunx eas-cli deploy --export-dir dist` gera uma URL de preview. `--prod` promove. Teste caminhos novos com `curl` na preview antes de promover.
- O EAS Hosting responde `/x` a partir de `x.html`. Sem esse arquivo, uma URL sem barra cai em outra página. Por isso o gerador escreve `<slug>/index.html` e `<slug>.html`. A URL canônica é a com barra.
- Depois de um `--prod`, a URL sem barra continuou servindo a página antiga por uns 10 minutos, e `?v=` não furou esse cache. Compare ETags entre as formas da URL e espere antes de concluir que a promoção falhou.
- O Search Console verifica a propriedade `https://lista-do-churras.expo.app/` pela meta tag em `app/public/index.html`. O token por DNS não funciona porque só a Expo controla o DNS de expo.app.
- No zsh, nunca chame uma variável de laço de `path`: ela sobrescreve o `PATH`.
