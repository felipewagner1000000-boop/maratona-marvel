# Teste de comportamento da L.U.M.I. (Entrega 1.5A)

Complementa o teste estrutural dos acessórios (`LEIA-ME.md`, que continua valendo sem alterações). Aquele mede os acessórios parados; este avança o tempo do robô e confere o que ele faz.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `teste-comportamento-lumi.mjs` | O teste e os testes de mutação. |
| `baseline-comportamento-lumi.json` | Referência do comportamento atual (81 cenários), com o SHA-256 do motor usado. |

## Como usar

Mesma preparação do `LEIA-ME.md` (Playwright na pasta pai, site servido na porta 8765). Na raiz do repositório:

```bash
node tests/regressao-lumi/teste-comportamento-lumi.mjs http://localhost:8765/index.html tests/regressao-lumi/baseline-comportamento-lumi.json
node tests/regressao-lumi/teste-comportamento-lumi.mjs http://localhost:8765/index.html tests/regressao-lumi/baseline-comportamento-lumi.json --mutacoes
node tests/regressao-lumi/teste-comportamento-lumi.mjs http://localhost:8765/index.html tests/regressao-lumi/baseline-comportamento-lumi.json --repetir
```

A primeira linha compara uma vez; `--mutacoes` confere se o teste percebe alterações; `--repetir` compara 30 vezes seguidas (`--repetir 5` muda a quantidade), com um navegador novo em cada vez, e leva vários minutos.

Só são aceitos a URL, o caminho do baseline e uma das três opções. Qualquer outra coisa (por exemplo `--mutacao`) para com o código 1 sem executar nada.

O teste confere o SHA-256 do motor em três lugares: o arquivo `js/robot3d.min.js` do repositório, o que o servidor entrega nesse caminho e o script que **a página de fato usou** para instalar o motor. Os três precisam bater com o `motor_sha256` do baseline (no `--gravar`, com o arquivo do repositório). No `--mutacoes`, o script carregado é alterado de propósito, então essa terceira conferência não se aplica. Se algum for diferente ou não puder ser conferido, para com o código 4 sem comparar nem gravar e sem alterar o baseline. Por isso, um motor reconstruído não passa nesta conferência: comparar um motor novo com esta referência exigirá uma mudança no teste, autorizada antes.

Regravar a referência (`--gravar`) exige autorização expressa. Ele só grava se o servidor e a página usarem o mesmo motor do repositório (senão, para com o código 4) e se todos os cenários passarem nas verificações.

No `--mutacoes`, uma mutação só conta como detectada se produzir diferença de comportamento **sem** cenários ausentes, falhas de execução, erros de JavaScript ou falhas silenciosas do motor. Também conta como detectada a mutação que reprova uma verificação de cena dos itens de mão, mesmo sem mudar os valores comparados.

**Falha silenciosa:** se um acessório dá erro ao ser criado, o motor não interrompe nada, só emite um aviso `[robô 3D]` no console. O teste trata esse aviso como erro de execução. Isso vale para os itens equipados nos cenários (os 5 de mão); os demais acessórios são medidos pelo teste estrutural. Se houver algum desses, aparece `ERRO DE EXECUCAO`, a mutação não conta e o teste termina com o código 2.

## Códigos de saída

| Código | Significado |
|---|---|
| 0 | Todos os cenários idênticos à referência (ou todas as mutações detectadas, ou referência gravada). |
| 1 | `DIFERENTES`, mutação não detectada, opção desconhecida ou incompatível, ou erro técnico do Node (servidor desligado, baseline ausente). |
| 2 | Algum cenário não aconteceu como esperado, erro de JavaScript, falha silenciosa do motor, ou mutação que não pôde ser aplicada ou que teve erro de execução. |
| 3 | O motor 3D não ficou pronto em 60 segundos. |
| 4 | O motor do repositório, do servidor ou da página não é o esperado, não foi encontrado ou não pôde ser identificado, ou o baseline não tem `motor_sha256`. |

## O que é testado (81 cenários)

| Grupo | Cenários | Verificação além da comparação |
|---|---|---|
| Expressões | 19 | A emoção pedida é a obtida; os 19 conjuntos de parâmetros do rosto são diferentes entre si. |
| Movimentos | 14: jump, spin, flip, dance, look, bow, curious, pulse, wave, yawn, peek, wiggle, startle, giggle | Chamados com `play` e duração de 2 s: começa, termina e o corpo fica diferente do robô parado; os 14 são diferentes entre si. |
| Classes que disparam uma ação | 25 (cobrem as 19 regras) | Nome da ação e emoção inicial esperados; a ação termina. Em 7 delas a regra não define emoção: vale a da classe (`pz-dan`, `pz-look`, `pz-sur`, `pz-tick`) ou a padrão `happy` (`r5-`, `r6-`, `r7-`). |
| Classes que só mudam a emoção | 5 | Emoção esperada, sem ação. |
| Mãos (escudo, martelo, espada, varinha, manopla) | 15: repouso, gatilho e remoção | Mão escondida quando deve; pose do braço; gatilho muda o corpo ou o item (o escudo não tem gatilho: o cenário `mao-gatilho:escudo` é só um repouso mais longo); ao remover, mão e braço voltam; verificações de cena (abaixo). |
| Controle sem item | 3 | Base de comparação nos mesmos instantes. |

**Sobre a `r6-diz` (tontura):** o motor registra, sim, uma ação chamada `dizzy` (2,2 s) e a emoção `dizzy`. Mas essa ação não tem fórmula de movimento: ela não está entre os 14. O balanço do corpo vem da emoção `dizzy`. Por isso a regra conta entre as 25 classes que disparam uma ação, e não acrescenta um 15º movimento.

As 15 mutações do `--mutacoes` não são uma por movimento: elas cobrem expressão, desenho do rosto, alguns movimentos, mãos, classes e o anel da manopla.

## Verificações de cena dos itens de mão

Não entram no baseline. São conferidas em todos os modos.

| Item | Partes | Efeitos extras (`ext`) | Visíveis antes do gatilho | Revelados pelo gatilho |
|---|---|---|---|---|
| escudo | 1 | 0 | 0 | 0 |
| martelo | 1 | 3 | 3 | 0 |
| espada | 1 | 2 | 2 | 0 |
| varinha | 1 | 3 | 3 | 0 |
| manopla | 2 | 2 | 1 | 1 (o anel de choque) |

- Ao equipar: as partes estão na cena e desenháveis; os efeitos estão na cena, na quantidade da tabela.
- Ao remover (na hora e no fim): a cena volta a ter exatamente os mesmos objetos de antes de equipar.
- Sem remoção: partes e efeitos continuam na cena no fim.
- Imediatamente antes do gatilho: a quantidade de efeitos presentes e visíveis é a da tabela.
- Depois do gatilho (observado em **todos** os quadros): os efeitos revelados são os da tabela e todos os efeitos ficam visíveis em algum momento.
- Sem gatilho: nenhum efeito escondido aparece sozinho **numa janela de 2 segundos** (60 quadros). Isso não vale para períodos maiores: o próprio motor dispara o estalo da manopla sozinho, de tempos em tempos (a partir de 5 segundos).

Se um item ganhar ou perder efeitos de propósito, esta tabela precisa ser atualizada no teste.

## O que é comparado

**Amostragem:** os valores de corpo, itens, rosto e desenho são registrados **a cada 3 quadros** (1 a cada 0,1 s). Uma mudança que dure só os quadros intermediários não é percebida. A sequência de emoções e de movimentos é acompanhada em todos os quadros, assim como os efeitos dos itens de mão.

- Posição, rotação e escala das peças do robô e dos itens de mão, visibilidade da mão, brilho e luz.
- Parâmetros do rosto e **lista dos comandos de desenho** do rosto (estrutura, não imagem).
- Sequência de emoções e de movimentos.

## Como o resultado fica reproduzível

O tempo é avançado à mão (`update(1/30)`), o sorteio tem semente fixa, cada cenário usa um robô novo e o service worker é bloqueado. Piscar, emoção de espera e aceno automático são desligados durante o teste.

## O que NÃO é testado

- Piscar, comportamento parado, fala, acessórios animados fora os de mão (previstos para a 1.5B).
- Loja, preview, texto do balão, arrastar e tontura por toque, olhar, dormir, modo eco, movimento reduzido (1.5C).
- O disparo automático das classes: o teste chama `syncCls()` diretamente.
- O laço de animação da tela e a pausa em segundo plano.
- Aparência (imagem), fluidez, aquecimento e bateria no Samsung S22 (1.5D).
- Se o baseline se repete em outro computador ou outra versão do navegador: só foi verificado na máquina que o gravou.

## Dependências internas

O teste depende destes nomes do motor. Um motor reconstruído precisa mantê-los:

- `window.ROBO3D`, atribuído por um script comum (não módulo): `mount`, `ready`, `bots`, `emotions`, `itens`.
- Do robô: `update`, `play`, `emote`, `syncCls`, `setItems`, `scene`, `pivot`, `n` (inclui `Cabeca`, `BracoE`, `AntebracoE`, `MaoE`), `items`, `face` (`ctx`, `p`), `act`, `curEmo`, `clsEmo`, `emo`, `glowMats`, `fxLight`, `idleT`, `blinkT`, `autoWave`.
- De cada item: `o`, `ext`, `trig`.
- Avisos de falha que começam com `[rob`.

## Limites das verificações novas

- A aparência dos efeitos (cor, forma, animação) não é comparada: só a presença na cena e se estão visíveis (indicador de visibilidade e opacidade acima de zero). Isso não garante que apareçam bem na tela, por exemplo se ficarem minúsculos ou atrás de outra peça.
- A conferência do script usado identifica quem criou `window.ROBO3D`. Outro script que alterasse funções do robô depois disso não seria percebido por ela.
