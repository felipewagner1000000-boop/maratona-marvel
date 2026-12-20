# Manutenção

## Regra básica

O site usa os arquivos de `css/` e `js/`. Eles estão **minificados** (`*.min.*`).

| Arquivo usado pelo site | Fonte legível |
|---|---|
| `js/loja.min.js` | `fonte/loja.js` |
| `js/robo-extra.min.js`, `css/robo-extra.min.css` | `fonte/robo-extra.js`, `fonte/robo-extra.css` |
| `css/loja.min.css` | `fonte/loja.css` |
| `css/style.min.css` | `fonte/style.css` (não conferi se está em sincronia) |
| `js/app.min.js` | **não existe fonte legível**: edita-se o próprio arquivo, com troca exata de trecho |
| `js/robot3d.min.js`, `css/robot3d.min.css` | motor 3D já pronto; **não regerar nem alterar** |
| `js/elenco.js` | arquivo editável; mude só a lista no topo |
| `css/polimento.css`, `js/cartoes.js`, `js/polimento.js` | arquivos editáveis, não minificados |

Nas etapas anteriores, `js/loja.min.js` foi regenerado a partir de `fonte/loja.js` com `esbuild --minify --target=es2017`, mantendo os dois sempre iguais em lógica.

## Conferência automática

- `npm run check`: confere se os arquivos citados no `index.html` e na lista do cache do `sw.js` existem, se o manifesto está válido, se a versão é igual nos dois, e a sintaxe dos `.js` **da raiz**.
- Ele acusa "versão diferente" entre `index.html` (`?v=`) e `sw.js` quando só o `sw.js` foi atualizado à mão. No deploy isso não é problema, pois o build carimba as duas antes. Localmente, rode o build antes ou ignore esse aviso.
- `npm test` (teste de fumaça): abre o site num celular simulado e usa a lojinha. Precisa de Python, Playwright e Chromium. No deploy ele não bloqueia a publicação.

## Atenção com `npm run build` / `tools/build.sh`

O script foi feito para arquivos soltos na raiz:

- procura **na raiz** por `loja.js`, `robo-extra.js`, `elenco.js`, `extras.js`, `quizbot.js` e `app.js`, processa só os que existem (hoje, na raiz, existem `loja.js`, `extras.js` e `quizbot.js`) e grava os `.min` **na raiz**, não em `js/` nem `css/`;
- por isso, hoje, ele não atualiza os arquivos que o site realmente usa;
- as cópias de `loja.js` e `loja.min.js` da raiz são antigas e diferentes das atuais;
- ele também carimba `?v=` no `index.html` e a versão do `sw.js`, e isso o deploy usa.

Enquanto isso não for revisado (fase futura), **não confie no build para gerar `js/loja.min.js`**.

## Cuidados que já deram problema

1. Pacotes devem partir do GitHub atual (ver `PUBLICACAO.md`).
2. Caminhos nos scripts são relativos à página (por exemplo, `audio/ost-N.m4a`, `img/icon-192.png`). O robô é carregado como `../modelo3d/robo.glb` a partir de `js/`.
3. Os atalhos "Plano" e "Sessão" da tela inicial dependem da **ordem** dos blocos no `index.html`. Não reordene.
4. Alterar regras de moedas, missões ou Quiz exige conferir `js/loja.min.js` e `js/app.min.js` juntos (o saldo é central e há um gancho em `localStorage`).
5. Qualquer arquivo novo que o site precise offline deve entrar na lista `F` do `sw.js`.
6. Não mexa em `js/robot3d.min.js` nem no `modelo3d/robo.glb`.
