# Estrutura do projeto

Situação confirmada no repositório (commit `f8c684c` do GitHub + correção da Fase 0). Nada aqui descreve arquivos que não existam.

## 1. Necessários para o site funcionar

O `sw.js` guarda no cache offline a lista abaixo (variável `F`), e o `index.html` os carrega.

| Arquivo | Função |
|---|---|
| `index.html` | Página única (telas, abas, modais) |
| `sw.js` | Service worker: offline, cache, trilha e fontes |
| `manifest.webmanifest` | Nome, ícones e cores do PWA |
| `css/style.min.css` | Estilo principal |
| `css/loja.min.css` | Lojinha |
| `css/robot3d.min.css` | Robô 3D |
| `css/robo-extra.min.css` | Animações extras do robô |
| `css/polimento.css` | Ajustes visuais (barra inferior, menu Extras, Lojinha) |
| `js/app.min.js` | Lógica do app (lista, quiz, conquistas, trilha, início, abas) |
| `js/loja.min.js` | Lojinha e moedas |
| `js/robot3d.min.js` | Robô 3D e papel de parede 3D |
| `js/robo-extra.min.js`, `js/quizbot.min.js` | Animações e falas do robô; robô no Quiz |
| `js/extras.min.js` | Aviso de nova versão, falha ao salvar, lembrete de backup, acessibilidade |
| `js/cartoes.js` | Gráficos em SVG usados nos cartões |
| `js/polimento.js` | Animação de entrada ao rolar a página (desligada nos modos eco/sem animação e com "reduzir movimento") |
| `js/elenco.js` | Elenco de Doomsday (editar só a lista no topo) |
| `js/data.js` | Sons embutidos (carregado depois que a página abre) |
| `js/qr.js` | QR do compartilhar (carregado depois que a página abre) |
| `img/icon.png`, `img/icon-192.png`, `img/icon-512.png`, `img/icon-maskable-512.png` | Ícones do app |
| `img/elenco-doomsday.webp` | Imagem do elenco |
| `img/og-image.png` | Imagem de pré-visualização ao compartilhar o link |
| `modelo3d/robo.glb` | Modelo do robô 3D |
| `audio/ost-1.m4a` a `audio/ost-6.m4a` | Trilha sonora (o app pede `audio/ost-N.m4a`) |

## 2. Publicação, conferência e testes

| Arquivo | Função |
|---|---|
| `.github/workflows/deploy.yml` | Ao enviar para `main`: build, conferência, teste de fumaça (não bloqueia) e publicação |
| `package.json` | Comandos `build`, `check`, `test` (dependências: `terser`, `clean-css-cli`) |
| `tools/check.mjs` | Conferência rápida: arquivos do `index.html`, lista do cache, manifesto, versão, sintaxe |
| `tools/build.sh` | Gera `.min` e carimba versão (ver `MANUTENCAO.md`) |
| `tests/smoke_ui.py` | Teste de fumaça no navegador |

## 3. Código legível (`fonte/`, não carregado pelo site)

| Arquivo | Observação |
|---|---|
| `fonte/loja.js` | Fonte real de `js/loja.min.js` |
| `fonte/loja.css` | Estilo legível da Lojinha |
| `fonte/robo-extra.js`, `fonte/robo-extra.css` | Fontes das animações extras do robô |
| `fonte/style.css` | Estilo legível do principal |
| `fonte/app.js` | **Não é o fonte do app**: é uma cópia antiga da lojinha. O `js/app.min.js` não tem fonte legível no projeto. |

## 4. Na raiz, sem uso pelo site

Confirmado: `index.html`, `sw.js` e `manifest.webmanifest` não os citam. Nenhum foi alterado ou movido nesta fase.

| Arquivo | O que é |
|---|---|
| `robo.glb`, `robot3d.min.js`, `robot3d.min.css` | Cópias idênticas às de `modelo3d/`, `js/` e `css/` (só o `teste.html` as usa) |
| `loja.js`, `loja.min.js` | Cópias antigas da lojinha (diferentes de `fonte/loja.js` e `js/loja.min.js`) |
| `robot3d.js`, `robot3d.css`, `extras.js`, `quizbot.js` | Fontes legíveis; não verificado se acompanham os `.min` em uso |
| `Marvel.html` | Versão antiga do site em arquivo único (sem a lojinha). O `teste.html` a chama de "arquivo velho" |
| `dev-tools.zip`, `smoke.py`, `build.sh` | Cópias/versões antigas de ferramentas e testes |
| `teste.html` | Página de diagnóstico do robô (usa as cópias da raiz) |
| `ost-7.m4a`, `ost-8.m4a` | O app não os usa (só há 6 faixas). **Definição pendente com o dono do projeto** |
| `.github/workflows/organizar-site.yml` | Workflow de uso único, já cumprido (criou as pastas) |

A decisão sobre o que fazer com esses itens fica para outra fase.

## 5. Observações

- O deploy copia quase tudo da raiz para o site publicado (exceto `.git`, `.github`, `node_modules`, `tests`, `tools`, `package.json` e `*.md`). Portanto os arquivos da seção 4 também são publicados, mesmo sem uso. Os arquivos `.md` (incluindo `docs/`) não são publicados.
- O app pede os arquivos pelos caminhos das pastas (`css/`, `js/`, `img/`, `audio/`, `modelo3d/`). Mover qualquer um deles quebra o site.
