# Como publicar

## Pelo celular (como tem sido feito)

1. No GitHub: **Add file → Upload files**, mantendo a pasta de cada arquivo (por exemplo, `js/app.min.js`).
2. **Commit directly to the main branch.**
3. Ordem recomendada: `css/`, `js/`, `fonte/`, arquivos da raiz como `index.html`, e **`sw.js` por último**.
4. Esperar 1 a 2 minutos, abrir o app, fechar e abrir de novo (às vezes são necessárias duas aberturas para o celular trocar de versão).

Cada pacote de atualização vem com um `LEIA-ME.txt` com a lista exata e a ordem.

## O que acontece depois do envio

O `.github/workflows/deploy.yml` roda ao enviar para `main`: instala as ferramentas, roda `npm run build` e `npm run check`, tenta o teste de fumaça (se falhar, a publicação continua), monta a pasta do site e publica no GitHub Pages.

O build carimba uma versão nova em `?v=` do `index.html` e no nome do cache do `sw.js`, **só na cópia publicada**. Por isso o número no repositório pode ser diferente do que está no ar. Isso é normal.

## Versão do cache (`sw.js`)

- A linha `var C = "maratona-vAAAAMMDDHHMM"` define o cache. Mudar o número força os aparelhos a baixar o app novo.
- Cache `mm-pesados-1`: robô, `js/data.js` e `img/elenco-doomsday.webp`, guardados à parte para não baixar de novo a cada versão. Só mude o número se um desses arquivos mudar de verdade.
- Os caches da trilha (`mm-trilha`) e das fontes (`mm-fontes`) não são apagados a cada versão.
- Estado atual do repositório (com a Fase 0): `maratona-v202612182300`.

## Regra de ouro

**Todo pacote novo deve partir dos arquivos que estão hoje no GitHub**, nunca de um ZIP antigo. Já houve um caso em que um pacote feito sobre uma versão anterior desfez, sem querer, os caminhos `audio/ost-N.m4a` e `img/icon-192.png` em `js/app.min.js` (corrigido na Fase 0).

## Voltar atrás

Todo pacote vem com um ZIP de backup dos arquivos que ele altera. Para desfazer, envie de novo os arquivos do backup, na mesma ordem, com `sw.js` por último. O GitHub também guarda o histórico de cada arquivo (aba **History**).

## Conferir depois de publicar

1. Abrir o app, ver se carrega a Lista e se o saldo da Lojinha aparece.
2. Extras → trilha: tocar e trocar de faixa.
3. Navegar pelas 6 abas.
4. Ativar o modo avião e reabrir: deve continuar funcionando.
