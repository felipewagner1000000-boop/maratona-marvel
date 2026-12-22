# Kit de regressão da L.U.M.I.

Este kit serve para provar que mudanças futuras no projeto dos dois robôs (L.U.M.I. e M.A.R.V.) **não alteraram a L.U.M.I.**: nem o modelo 3D, nem o motor, nem os 55 acessórios.

Ele não faz parte do site publicado: a pasta `tests` e os arquivos `.md` não vão para o GitHub Pages, e `npm run check` e `npm test` não leem esta pasta. O baseline foi gerado a partir do commit `4487126` (main de 21/12/2026).

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `teste-estrutural-lumi.mjs` | Abre o site num navegador sem tela, equipa cada um dos 55 acessórios e mede nó de fixação, número de peças, vértices, triângulos e caixa delimitadora. Compara com o baseline. |
| `baseline-lumi-itens.json` | Baseline: o resultado de referência dessas medidas, gravado quando a L.U.M.I. estava correta. Qualquer diferença depois dele indica que algo mudou. |
| `impressoes-digitais.txt` | Impressões digitais (SHA-256) dos arquivos protegidos. Se um único byte mudar, a impressão muda. |
| `verificar-arquivos.sh` | Confere as impressões digitais dos arquivos protegidos. |

## Arquivos protegidos da L.U.M.I.

Listados em `impressoes-digitais.txt`, nesta ordem:

| Arquivo | O que é |
|---|---|
| `modelo3d/robo.glb` | Modelo 3D da L.U.M.I. |
| `js/robot3d.min.js` | Motor 3D (Three.js e código do robô). |
| `css/robot3d.min.css` | Estilo do robô 3D. |
| `robo.glb` | Cópia do modelo na raiz (usada só por `teste.html`). |
| `robot3d.min.js` | Cópia do motor na raiz (usada só por `teste.html`). |

Se uma mudança nesses arquivos for autorizada de propósito, as impressões digitais e o baseline precisam ser regravados na mesma entrega (veja "Regravar as impressões digitais" e "Regravar o baseline").

## Como usar (no computador)

Precisa de Node.js, Python 3 e do Playwright. O `package.json` do projeto **não** é alterado e nada é instalado dentro do repositório.

**Por que o Playwright precisa ficar na pasta pai:** o `teste-estrutural-lumi.mjs` importa o pacote `playwright` pelo nome. O Node procura esse pacote subindo as pastas a partir do próprio arquivo do teste: `tests/regressao-lumi`, `tests`, a raiz do repositório e depois as pastas acima dela.

Por isso, instalar o Playwright **na pasta que contém a pasta do repositório** funciona sem tocar no projeto. Uma instalação global (`npm install -g`) ou a variável `NODE_PATH` **não funcionam**: o Node, ao importar assim, não consulta nenhuma das duas e o teste termina com `ERR_MODULE_NOT_FOUND`.

Exemplo de organização (o nome da pasta pai é livre, mas ela não deve ter outro `package.json`):

```text
maratona/                  <- pasta pai: o Playwright é instalado aqui
  node_modules/            <- criada pelo npm install (fica fora do repositório)
  maratona-marvel/         <- repositório (raiz do projeto)
```

1. Na **pasta pai** (fora do repositório), execute:

   ```bash
   npm install playwright
   npx playwright install chromium
   ```

2. Na **raiz do repositório**, sirva o site:

   ```bash
   python3 -m http.server 8765
   ```

   Deixe esse terminal aberto.

3. Em **outro terminal**, também na raiz do repositório, rode o teste estrutural:

   ```bash
   node tests/regressao-lumi/teste-estrutural-lumi.mjs http://localhost:8765/index.html tests/regressao-lumi/baseline-lumi-itens.json
   ```

   - Resultado esperado: `OK: 55 acessorios identicos ao baseline` (código de saída 0).
   - Se algum acessório mudou: `DIFERENTES: <ids>` (código de saída 1).
   - Se houver erro de JavaScript na página ou o número de acessórios não for 55: mensagem `ERROS JS` ou `ESPERADO 55 itens` (código de saída 2).

4. Ainda na raiz do repositório, confira os arquivos protegidos:

   ```bash
   bash tests/regressao-lumi/verificar-arquivos.sh
   ```

   - Resultado esperado: as 5 linhas terminam em `OK` (código de saída 0).
   - Se algum arquivo mudou, a linha mostra `FAILED` e o código de saída é diferente de 0.

**Atenção: falha por página não pronta (não é diferença de acessório).**

O teste espera um tempo fixo (5 segundos) depois de abrir a página. Em computador lento ou ocupado, o motor 3D pode não estar pronto e o teste termina com um erro técnico impresso pelo Node, por exemplo `Cannot read properties of undefined (reading 'setItems')` ou `Execution context was destroyed`, também com código de saída 1.

Isso **não** é o mesmo que `DIFERENTES: ...`. Nesse caso, rode o teste de novo. Só considere que há um problema real se `DIFERENTES: ...` aparecer, ou se a falha técnica se repetir em várias execuções seguidas num computador sem outra carga.

Em testes de validação deste LEIA-ME, rodadas seguidas no mesmo computador com renderização por software falharam desse modo em cerca de 40% das vezes e passaram nas demais, sempre com o mesmo resultado quando passaram.

## Regravar as impressões digitais

**Só faça isto com autorização expressa do responsável pelo projeto, e somente quando a mudança nos arquivos protegidos tiver sido autorizada.**

Regravar faz o kit aceitar como "correto" qualquer conteúdo que esteja nos arquivos naquele momento. Se for feito por engano, apaga a proteção.

Cuidados antes de regravar:

1. Confirme que a mudança nos arquivos protegidos foi autorizada e revisada (`git diff` dos 5 arquivos).
2. Rode na **raiz do repositório**, não dentro de `tests`. Os caminhos do arquivo de impressões são relativos à raiz.
3. Mantenha **exatamente os 5 arquivos, nesta ordem**, ou o `verificar-arquivos.sh` passará a conferir uma lista diferente.
4. Nunca regrave só para "fazer o teste passar" depois de um `FAILED` que você não entende. Descubra primeiro por que o arquivo mudou.
5. Se o repositório for usado no Windows, confirme que o Git não está convertendo finais de linha (`git config core.autocrlf` deve estar vazio ou `false`). A conversão muda o conteúdo e, portanto, a impressão digital.
6. Regrave o baseline na mesma entrega e faça o commit das duas mudanças juntas, com a autorização registrada.

**Comando para Linux ou Git Bash**, na raiz do repositório. O `>` **sobrescreve** `impressoes-digitais.txt`:

```bash
sha256sum modelo3d/robo.glb js/robot3d.min.js css/robot3d.min.css robo.glb robot3d.min.js > tests/regressao-lumi/impressoes-digitais.txt
```

**Comando equivalente para macOS**, onde `sha256sum` pode não existir:

```bash
shasum -a 256 modelo3d/robo.glb js/robot3d.min.js css/robot3d.min.css robo.glb robot3d.min.js > tests/regressao-lumi/impressoes-digitais.txt
```

Os dois comandos são alternativas: use apenas o correspondente ao sistema operacional.

Depois de regravar, confira imediatamente:

```bash
bash tests/regressao-lumi/verificar-arquivos.sh
git diff tests/regressao-lumi/impressoes-digitais.txt
```

As 5 linhas devem terminar em `OK`, e o `git diff` deve mostrar apenas as impressões dos arquivos que realmente mudaram.

Para só **ver** quais seriam as novas impressões sem sobrescrever nada, rode o mesmo comando sem o `>` e o caminho final.

## Regravar o baseline

Também exige autorização expressa e os mesmos cuidados acima.

Com o site servido como no passo 2 de "Como usar", na raiz do repositório, acrescente `--gravar` ao comando do passo 3. O `--gravar` sobrescreve `baseline-lumi-itens.json`:

```bash
node tests/regressao-lumi/teste-estrutural-lumi.mjs http://localhost:8765/index.html tests/regressao-lumi/baseline-lumi-itens.json --gravar
```

Rode o comando sem `--gravar` em seguida para confirmar:

```text
OK: 55 acessorios identicos ao baseline
```

## Quando rodar

Antes de publicar qualquer entrega que toque o motor 3D, a Loja, os acessórios, o service worker ou o modelo.

A lista completa de critérios de aprovação está em `docs/ROBOS-PLANO.md`, seção 7.

## Limites: o que estes testes garantem e o que não garantem

**Garantem**

- Os arquivos protegidos continuam idênticos byte a byte (impressões digitais).
- Cada um dos 55 acessórios continua sendo construído com a mesma estrutura: mesmo nó de fixação, mesmas peças, mesma contagem de vértices e triângulos e mesma caixa delimitadora.
- A página carrega e o motor 3D roda sem erro de JavaScript.

**Não garantem**

- **Aparência final:** o teste não compara imagem. Cores, brilho, rosto, expressões e animações não são verificados. Comparar pixel a pixel não funciona porque a animação não é determinística (cerca de 7% de diferença entre duas execuções iguais).
- **Desempenho real:** o teste usa renderização por software. Não mede FPS, consumo de bateria nem aquecimento do Samsung S22. Isso exige o roteiro manual no celular descrito em `docs/ROBOS-PLANO.md`.
- **Comportamento da Loja:** compra, moedas, missões e backup não são verificados por este kit. Eles são cobertos por `npm test` (teste de fumaça) e pelos critérios manuais do plano.
- **Movimento dos acessórios animados:** a medida é feita em repouso; o balanço da capa ou das asas, por exemplo, não é exercitado.
- **Outros arquivos do site:** só os 5 arquivos protegidos têm impressão digital. Mudanças fora dessa lista precisam ser conferidas por `git diff`.
- **Execução estável:** o teste tem uma espera fixa e pode falhar por página não pronta (veja o aviso em "Como usar"). Uma melhoria do script para esperar o motor ficar pronto exigiria autorização, pois altera o `teste-estrutural-lumi.mjs`.
