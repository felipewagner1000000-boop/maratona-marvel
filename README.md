# Maratona Marvel

Checklist da maratona Marvel rumo a *Vingadores: Doutor Destino* (17/12/2026). Site estático (PWA), sem servidor, que funciona offline depois da primeira visita.
Publicado com GitHub Pages: `felipewagner1000000-boop.github.io/maratona-marvel`.

## O que o app tem

- **Lista** de filmes e séries com marcação de "já vi", favoritos, filtros, ordenação, "Estou assistindo" e ordem cronológica.
- **Missão** de ver tudo antes da estreia, com ritmo, previsão, horas e sequência.
- **Agora** ("O que assistir agora?"), **Quiz dos filmes**, **Conquistas** e níveis.
- **Lojinha do robô**: moedas, missões de hoje, histórico de moedas, acessórios, looks e caixa surpresa.
- **Robô 3D** e papel de parede animado.
- **Extras**: plano semanal, sessão de hoje, linha do tempo 3D, elenco de Doomsday, imagem para compartilhar, lembrete, backup do progresso.
- **Personalização**: cores do tema, fonte, som e vibração, robô.
- **Trilha sonora** com 6 faixas (`audio/ost-1.m4a` a `audio/ost-6.m4a`).
- **Offline**: service worker guarda o app, o robô, a trilha e as fontes escolhidas.
- Barra inferior com 6 abas: Lista, Agora, Quiz, Extras, Loja e Ajustes.

## Estrutura (resumo)

| Pasta / arquivo | Para que serve |
|---|---|
| `index.html`, `sw.js`, `manifest.webmanifest` | Página única, service worker (offline) e manifesto do PWA |
| `css/` | Estilos usados pelo site (`css/style.min.css`, `css/loja.min.css`, `css/robot3d.min.css`, `css/robo-extra.min.css`, `css/polimento.css`) |
| `js/` | Scripts usados pelo site (`js/app.min.js`, `js/loja.min.js`, `js/robot3d.min.js`, `js/data.js`, `js/qr.js`, ...) |
| `img/` | Ícones, `img/og-image.png` e `img/elenco-doomsday.webp` |
| `modelo3d/robo.glb` | Modelo do robô 3D |
| `audio/` | Trilha sonora (`ost-1..6.m4a`) |
| `fonte/` | Código legível de alguns arquivos (não é carregado pelo site) |
| `tools/`, `tests/`, `package.json` | Build, conferência automática e teste de fumaça |
| `.github/workflows/deploy.yml` | Publicação automática no GitHub Pages |
| `docs/` | Documentação detalhada |

O restante da raiz (cópias antigas, `Marvel.html`, `dev-tools.zip`, `ost-7.m4a`, `ost-8.m4a` etc.) **não é usado pelo site**. Veja `docs/ESTRUTURA.md`.

## Documentação

- [`docs/ESTRUTURA.md`](docs/ESTRUTURA.md): cada arquivo, para que serve e quais são necessários.
- [`docs/PUBLICACAO.md`](docs/PUBLICACAO.md): como publicar pelo celular, versão do cache, como voltar atrás.
- [`docs/MANUTENCAO.md`](docs/MANUTENCAO.md): como editar, conferir e testar; cuidados importantes.
- [`docs/HISTORICO.md`](docs/HISTORICO.md): resumo das etapas já feitas.

## Conferir e testar

```
npm install        # uma vez (terser e clean-css-cli)
npm run check      # confere caminhos, cache offline, versão e sintaxe (sem navegador)
npm test           # teste de fumaça no navegador (precisa de Python + Playwright)
```

`npm run build` existe, mas **leia `docs/MANUTENCAO.md` antes de usar**: ele foi escrito para a época em que os arquivos ficavam todos na raiz.
