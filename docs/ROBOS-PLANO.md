# Projeto dos dois robôs (L.U.M.I. e M.A.R.V.) — plano técnico

Data: 21/12/2026 · Base: `main` (commit 4487126) · Documento de planejamento: descreve o que **será** feito; nada aqui está implementado ainda, exceto o kit de regressão (`tests/regressao-lumi/`).
Legenda: **[V]** verificado agora · **[P]** proposta · **[?]** a verificar em etapa futura.

---

## 0. Resumo

| Tema | Conclusão |
|---|---|
| Fonte do motor 3D | **Não existe** em nenhum dos 132 commits **[V]**. Mas o pacote é recuperável: Three.js r187 é obtível (oficial) e o código do app (78 KB) é separável e reconstruível com segurança. |
| Modelo do M.A.R.V. | Híbrido: eu gero por script uma base com a **mesma convenção de nós e pivôs** da L.U.M.I.; você (ou um artista) pode trocar as malhas depois sem refazer nada. Testado primeiro em página isolada. |
| Acessórios | 13 compartilháveis, 34 com adaptação (liberados em lotes), 8 desabilitados no M.A.R.V. (visíveis na Loja). |
| Equipamentos | Posse e moedas compartilhadas; equipados e looks por personagem; chave atual da L.U.M.I. não muda; backup antigo continua válido. |
| Regressão da L.U.M.I. | Teste estrutural automático dos 55 acessórios em `tests/regressao-lumi/` (Entrega 1). Pixel-a-pixel não é viável (animação não determinística). |
| Entrega 1 | Kit de regressão + este documento (só arquivos novos). |

---

## 1. Fonte recuperável do motor 3D

**O que procurei [V]**
- Histórico completo (clonei os 132 commits): `robot3d.min.js` aparece em ~25 versões, `robo.glb` em 3; **nenhuma versão tem fonte legível do motor** e `gerar_robo.py` nunca foi commitado. Os únicos `.py` do histórico são testes de fumaça (`smoke.py`, `smoke_ui.py`). `robot3d.js` da raiz é o robô CSS antigo (anterior ao 3D).
- Arquivo atual (759.920 bytes): **Three.js r187** (confirmado no texto do pacote) + código do app. Não há mapa de fontes.
- Consegui baixar o Three.js oficial r187 (GitHub, tag `r187`). Um bundle completo dele com o mesmo compilador dá 797 KB; o pacote atual tem 682 KB de Three porque só inclui o que o app usa.
- **Fronteira exata:** no caractere 682.115 começa o código do app (78 KB, 111 declarações). Antes disso é só Three.js/loaders. A fronteira cai exatamente no início de uma declaração.
- O código do app depende de **no máximo 52 nomes** do Three (classes como Mesh, Group, etc.), todos com nomes encurtados pelo compilador.

**Opções**

| | Opção | Risco | Observação |
|---|---|---|---|
| E1 | **Congelar a parte Three (682 KB, byte a byte)** e reconstruir **só o código do app** em fonte legível, ligando-o ao Three por uma "ponte" de ≤52 nomes | **Baixo**: o Three nunca é recompilado | Recomendada |
| E2 | Recompilar tudo com Three r187 oficial | Médio: o resultado muda no byte e na ordem de inicialização; sem fonte original não há como garantir que as importações usadas sejam as mesmas | Só se E1 falhar |
| A | Editar o minificado às cegas | Alto | Descartada por você |

**Como E1 funciona [P]**
1. Extrair o prefixo Three (`fonte/3d/prefixo-three-r187.js`, congelado) e o app (`fonte/3d/app/*.js`, reescrito com nomes legíveis, dividido em módulos: motor, personagem, itens, rosto, animações).
2. Build: `prefixo + app minificado + fechamento`. Nenhuma biblioteca nova, nenhuma mudança no `index.html`.
3. **Prova de equivalência** antes de usar: a versão reconstruída tem que passar o kit de regressão (seção 7) igual ao pacote atual. Só então entra no site.
4. Dica de segurança: o `robot3d.min.js` atual nunca é apagado; fica como alternativa de volta.

**Riscos de E1:** a reescrita de 659 linhas densas pode introduzir diferença sutil (por isso o kit); alguns comportamentos só aparecem em uso (fala, arrasto, olhar). Mitigação: testes de comportamento + uso real no S22 antes de publicar.

---

## 2. Modelo híbrido do M.A.R.V.

**Como a L.U.M.I. é feita [V]:** GLB de 2,4 MB (51.913 vértices, 6 materiais, sem textura, sem esqueleto), 15 nós em hierarquia rígida, 2 clipes (`Idle`, `Aceno`). Altura 2,43 unidades. Cabeça (`Cabeca`) escalada 1,16, pivô em y=0,53 dentro do `Tronco`; `MaoE` dentro de `AntebracoE` dentro de `BracoE`.

**Proposta híbrida [P]**
- **Eu gero (script `tools/gerar_marv.py`, novo)** um GLB procedural a partir da imagem aprovada: elmo vermelho brilhante com carenagem, **visor preto curvo** com tela emissiva ciano, fones laterais com antenas, peitoral vermelho com placa hexagonal preta, ombreiras largas, braços blindados com juntas pretas, mãos de garra, pelve, pernas com joelheiras grafite, botas. Material: grafite, vermelho laqueado, preto, vidro do visor, emissivo ciano.
- **Contrato de nós (o que permite trocar a malha depois):** mesmos nomes `Robo > Plataforma, PernaD, PernaE, Tronco > (Cabeca > Antena…), BracoD > AntebracoD > MaoD, BracoE > AntebracoE > MaoE`, **mesmos pivôs e mesma extensão aproximada de cabeça/tronco/mão** da L.U.M.I. Assim, grande parte dos acessórios cai no lugar com pouco ou nenhum ajuste. Mais um nó `Visor` com malha própria para a tela.
- **Clipes:** `Idle` e `Aceno` (mesmos nomes) + ações extras pelo mesmo mecanismo da L.U.M.I.
- **Orçamento:** ≤ 45.000 vértices, GLB ≤ 2,5 MB, sem texturas externas, sem esqueleto (a L.U.M.I. tem 51.913 vértices; o M.A.R.V. fica mais leve).
- **Fidelidade:** o gerador não chegará a um modelo de artista (acabamento de painéis, microdetalhes). Entrego um M.A.R.V. reconhecível, com a silhueta e as cores da imagem; se você tiver um modelo melhor depois, basta entregar um GLB com o mesmo contrato de nós.
- **Teste isolado primeiro:** `teste-marv.html` (novo, não linkado no app) carrega só o M.A.R.V. com um visualizador mínimo construído como no item 1, sem tocar no `robot3d.min.js`, no `index.html` nem no `sw.js`.

**Visor/expressões [P]:** textura de canvas (como a L.U.M.I. faz) com os mesmos **19 nomes de emoção** que o app já usa (`happy, neutral, joy, laugh, excited, surprised, angry, sad, sleepy, love, bliss, wink, dizzy, thinking, smug, scared, shy, yawn, worried`) **[V]**, desenhados no estilo M.A.R.V.: anéis ciano, linhas digitais, texto de status. Isso garante que as ligações atuais (texto do balão → emoção) funcionem sem mudar.

---

## 3. Arquitetura e estrutura de arquivos

```
fonte/3d/                      (NOVO, fonte legível do motor)
  prefixo-three-r187.js        congelado, extraído do pacote atual
  app/
    motor.js                   renderizador único, loop, visibilidade, eco
    personagem.js              classe do personagem (hoje "Dc")
    itens.js                   os 55 construtores (hoje "Ie")
    rosto-lumi.js / rosto-marv.js
    animacoes.js               ações e emoções
    perfis/lumi.js, marv.js    descrição de cada personagem
  build.sh                     prefixo + app minificado -> js/robot3d.min.js
modelo3d/robo.glb              INTACTO
modelo3d/marv.glb              NOVO
tools/gerar_marv.py            NOVO (gerador do modelo)
teste-marv.html                NOVO (página isolada de teste)
tests/regressao-lumi/          NOVO (kit da seção 7)
```
Nada é movido, renomeado ou apagado.

**Perfil de personagem [P]** (um objeto por personagem):
`id, nome, glb, nós (cabeça/tronco/mão…), rosto (desenho por emoção), ações→movimentos, falas, compatibilidade de itens, ajustes por item {posição, escala, rotação}`. A L.U.M.I. ganha um perfil que descreve **exatamente o que o código faz hoje**; os ajustes dela são todos "identidade".

**Como os itens se adaptam [V + P]:** cada um dos 55 construtores é uma função sem parâmetros que devolve `{a: "Cabeca"|"Tronco"|"MaoE"|…, o: objeto}` com medidas fixas no sistema de coordenadas do nó. Isso permite adaptar **sem reescrever os itens**: o personagem aplica, ao `o` devolvido, uma transformação de ajuste do perfil (posição/escala/rotação) e, se o item não for compatível, simplesmente não o monta. Itens com variante própria para o M.A.R.V. podem ter um construtor alternativo no perfil.

**Regra "só um modelo carregado" [P]:** `ROBO3D.setPersonagem(id)`: (1) descarta o personagem atual (cena clonada, materiais, textura do rosto, mixer) **e o GLB analisado dele**, (2) carrega o novo (cache do service worker), (3) só então mostra. Em caso de falha no M.A.R.V., volta à L.U.M.I. O renderizador WebGL único é mantido. Nunca há dois GLB analisados ao mesmo tempo.

---

## 4. Seletor na Home e na Loja [P]

- **Controle:** duas opções ("L.U.M.I." e "M.A.R.V.") com miniatura estática (imagem leve, sem WebGL), `aria-pressed`, alvo de toque ≥ 44 px.
- **Home:** discreto, junto do robô (posição exata a decidir vendo o layout no emulador; hoje o botão da Loja é criado após `#hgo`). **Loja:** no topo, antes das abas de slots. Os dois controlam o **mesmo** estado `maratona-personagem` (padrão `lumi`) e se mantêm sincronizados.
- **Troca:** fade curto; o novo personagem fala uma frase de apresentação; preview da Loja acompanha. Respeita modo eco / movimento reduzido.
- **Falhas:** sem WebGL, o seletor não aparece (só L.U.M.I./robô antigo). Se o `marv.glb` não carregar (offline sem cache), mostra aviso e permanece na L.U.M.I.
- **Offline:** `marv.glb` entra no cache pesado do service worker ao ser escolhido pela primeira vez (ou no instalar, decisão de custo: ~2,5 MB para todos). Mudança em `sw.js` (subir `PESADOS`) é a parte mais sensível de publicar pelo celular.
- **Não muda:** moedas, missões, Quiz, papel de parede 3D.

---

## 5. Compatibilidade dos 55 acessórios

**Regra de segurança:** item só fica ativo no M.A.R.V. se constar explicitamente como liberado no perfil. Lote não liberado = visível e desabilitado.
- **A (13):** só âncora/escala. **B (34):** ajuste por item; liberados em lotes após validação visual. **C (8):** desabilitados (podem ganhar variante depois). Mudança desde a Etapa 1: *Fone gamer* passou de B para C porque o M.A.R.V. já tem fones laterais.

| id | Nome | Slot | Nó 3D | Tipo | Liberação | Ajuste / motivo |
|---|---|---|---|---|---|---|
| cartola | Cartola de gala | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| bone | Boné vermelho | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| gato | Orelhas de gato | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| bruxo | Chapéu de bruxo | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| coroa | Coroa real | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| moicano | Moicano punk | Cabeça | Cabeca | B | Lote 2 (cabeça) | reposicionar no elmo liso |
| halo | Auréola celestial | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| chifres | Chifres de diabinho | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| fone | Fone gamer | Cabeça | Cabeca | C | — | o M.A.R.V. já tem fones laterais embutidos |
| natal | Chapéu de Natal | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| espacial | Capacete espacial | Cabeça | Cabeca | C | — | redundante com o elmo |
| destino | Capuz do Doutor Destino | Cabeça | Cabeca + Tronco | B | Lote 7 (final) | capuz sobre elmo + parte no tronco |
| tiara | Tiara de princesa | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| laco | Laço de cabelo | Cabeça | Cabeca | B | Lote 2 (cabeça) | reposicionar no elmo liso |
| flor | Flor no cabelo | Cabeça | Cabeca | B | Lote 2 (cabeça) | reposicionar no elmo liso |
| cowboy | Chapéu de cowboy | Cabeça | Cabeca | A | Lote 1 | só âncora/escala |
| obra | Capacete de obra | Cabeça | Cabeca | B | Lote 2 (cabeça) | reposicionar no elmo liso |
| oculos | Óculos escuros | Rosto | Cabeca | B | Lote 3 (rosto) | ajustar à curva do visor |
| bigode | Bigode de gala | Rosto | Cabeca | C | — | sem boca física (rosto é o visor) |
| mascara | Máscara de herói | Rosto | Cabeca | B | Lote 3 (rosto) | ajustar à curva do visor |
| nerd | Óculos de nerd | Rosto | Cabeca | B | Lote 3 (rosto) | ajustar à curva do visor |
| aviador | Óculos aviador | Rosto | Cabeca | B | Lote 3 (rosto) | ajustar à curva do visor |
| tapaolho | Tapa-olho pirata | Rosto | Cabeca | B | Lote 3 (rosto) | ajustar à curva do visor |
| monoculo | Monóculo elegante | Rosto | Cabeca | B | Lote 3 (rosto) | ajustar à curva do visor |
| oculos3d | Óculos 3D de cinema | Rosto | Cabeca | B | Lote 3 (rosto) | ajustar à curva do visor |
| corado | Bochechas coradas | Rosto | Cabeca | C | — | rosto é o visor |
| cilios | Cílios longos | Rosto | OlhoD + OlhoE | C | — | depende dos nós OlhoD/OlhoE |
| batom | Batom brilhante | Rosto | Cabeca | C | — | sem boca física |
| barba | Barba de lenhador | Rosto | Cabeca | C | — | sem boca/queixo físicos |
| gravata | Gravata-borboleta | Pescoço | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao pescoço/gola do M.A.R.V. |
| gravatal | Gravata executiva | Pescoço | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao pescoço/gola do M.A.R.V. |
| cachecol | Cachecol de lã | Pescoço | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao pescoço/gola do M.A.R.V. |
| medalha | Medalha de campeão | Pescoço | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao pescoço/gola do M.A.R.V. |
| fonepescoco | Fone no pescoço | Pescoço | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao pescoço/gola do M.A.R.V. |
| corrente | Corrente de ouro | Pescoço | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao pescoço/gola do M.A.R.V. |
| colar | Colar de pérolas | Pescoço | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao pescoço/gola do M.A.R.V. |
| reator | Reator de energia | Peito | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao peitoral (convive com a placa hexagonal) |
| estrela | Estrela de xerife | Peito | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao peitoral (convive com a placa hexagonal) |
| armadura | Peitoral de armadura | Peito | Tronco | C | — | redundante com a armadura |
| joiamente | Joia da Mente | Peito | Tronco | B | Lote 4 (pescoço/peito) | ajustar ao peitoral (convive com a placa hexagonal) |
| cintoutil | Cinto de utilidades | Cintura | Tronco | B | Lote 5 (cintura/costas) | ajustar à pelve e às costas mais largas |
| cinturao | Cinturão de campeão | Cintura | Tronco | B | Lote 5 (cintura/costas) | ajustar à pelve e às costas mais largas |
| tutu | Saia de bailarina | Cintura | Tronco | B | Lote 5 (cintura/costas) | ajustar à pelve e às costas mais largas |
| capa | Capa heroica | Costas | Tronco | B | Lote 5 (cintura/costas) | ajustar à pelve e às costas mais largas |
| manto | Manto da Levitação | Costas | Tronco | B | Lote 5 (cintura/costas) | ajustar à pelve e às costas mais largas |
| asas | Asas de anjo | Costas | Tronco | B | Lote 5 (cintura/costas) | ajustar à pelve e às costas mais largas |
| jetpack | Mochila foguete | Costas | Tronco | B | Lote 5 (cintura/costas) | ajustar à pelve e às costas mais largas |
| escudo | Escudo estrelado | Mão | MaoE | B | Lote 6 (mão) | pose do braço e mão blindada diferente |
| martelo | Martelo do trovão | Mão | MaoE | B | Lote 6 (mão) | pose do braço e mão blindada diferente |
| espada | Espada de energia | Mão | MaoE | B | Lote 6 (mão) | pose do braço e mão blindada diferente |
| varinha | Varinha estelar | Mão | MaoE | B | Lote 6 (mão) | pose do braço e mão blindada diferente |
| manopla | Manopla do Infinito | Mão | MaoE | B | Lote 6 (mão) | pose do braço e mão blindada diferente |
| auraverde | Aura de energia | Aura | Robo | A | Lote 1 | só âncora/escala |
| auracosmica | Aura cósmica | Aura | Robo | A | Lote 1 | só âncora/escala |
| auradestino | Aura do Doomsday | Aura | Robo | A | Lote 1 | só âncora/escala |

Preço/raridade/slot de cada um continuam como no relatório da Etapa 1 (não mudam).
**Itens que animam (updater)** exigem teste extra de movimento: halo, reator, joia da mente, capa, manto, asas, jetpack, as 3 auras e os 4 itens de mão com ação.
**Itens de mão** dependem da pose de `BracoE/AntebracoE` e de esconder a mão: o M.A.R.V. precisa de mão blindada compatível (por isso lote próprio).

---

## 6. Equipamentos e looks por personagem

| Dado | Escopo | Chave |
|---|---|---|
| Moedas, histórico, missões, ganhos, boas-vindas | Compartilhado (não muda) | `maratona-moedas`, `maratona-loja-hist`… |
| Itens comprados | Compartilhado (não muda) | `maratona-loja-itens` |
| Equipados da L.U.M.I. | **Mesma chave de hoje** | `maratona-loja-eq` |
| Equipados do M.A.R.V. | Novo | `maratona-loja-eq-marv` |
| Looks L.U.M.I. / M.A.R.V. | Mantém / novo | `maratona-loja-looks` / `maratona-loja-looks-marv` |
| Personagem ativo | Novo | `maratona-personagem` |

**Regras [P]**
1. **Sem recobrança:** compra continua gravando só em `maratona-loja-itens`; qualquer personagem equipa o que for compatível.
2. **Comprar:** hoje equipa na hora. Passa a equipar no personagem ativo **se o item for compatível**; senão só fica comprado, com aviso ("não encaixa no M.A.R.V. ainda; equipe na L.U.M.I."). Preço, débito e histórico idênticos.
3. **Caixa-surpresa:** sorteia qualquer item (decisão 4); mesma regra de equipar da compra.
4. **Dado 🎲, Limpar, Look:** só no personagem ativo; só itens comprados **e** compatíveis.
5. **Troca de personagem** não altera os equipados do outro.
6. **Migração:** nenhuma. Chave da L.U.M.I. é a de hoje; o M.A.R.V. começa vazio.
7. **Backup [V + P]:** o app guarda a Loja dentro de `loja:` no backup geral e o importador atual só lê campos conhecidos (`c,o,e,d,q,k,l,g,h`) **[V]**. Campos novos opcionais (`p` personagem ativo, `e2` equipados M.A.R.V., `l2` looks M.A.R.V.) são ignorados por versões antigas, e backups antigos importam normalmente (campos ausentes = padrão). A validação por personagem filtra por posse **e** compatibilidade.
8. **Validação ao importar:** item não compatível em `e2` é descartado sem erro.
9. O motor deixa de ler as chaves direto do localStorage para o robô principal e passa a receber `(personagem, ids)` da Loja — o caminho `__r3dApply(host, ids)` **[V]** já existe para o preview; a interceptação de `Storage.prototype.setItem` sai no mesmo passo.

---

## 7. Critérios de teste e regressão da L.U.M.I.

**Kit (Entrega 1) [V]:** pasta `tests/regressao-lumi/`:
- `teste-estrutural-lumi.mjs`: abre o site num navegador sem interface com WebGL por software, equipa **cada um dos 55 acessórios**, e mede para cada um: nó de fixação, nº de peças, vértices, triângulos e caixa delimitadora no sistema do nó. Compara com o baseline.
- `baseline-lumi-itens.json`: baseline gerado do `main` atual. **Rodado duas vezes → idêntico; rodado contra o site atual → OK (55 idênticos).**

**Por que não pixel a pixel [V]:** testei: duas execuções do mesmo estado diferem ~7% dos pixels (animação/piscar/aleatoriedade), enquanto um acessório diferente muda ~16%. Não serve como critério; usei medidas estruturais, que são determinísticas.

**Critérios de aprovação (todas as entregas que toquem o motor/Loja)**
1. Impressões digitais iguais:
   - `modelo3d/robo.glb` inalterado (sha256 `a5300ee5…`).
   - Teste estrutural dos 55 itens = baseline.
   - API `window.ROBO3D` com as mesmas chaves, 19 emoções, 55 itens.
2. Sem erros de JavaScript no console em: Home, Lista, Loja, Quiz, troca de aba.
3. Loja: comprar, equipar, desequipar, 🎲, limpar, look, caixa, provar: moedas/histórico/missões **iguais** às do código atual (comparação de `localStorage` antes/depois em cenários roteirizados).
4. Backup: exportar no site atual → importar na versão nova (e vice-versa) sem perda.
5. Falas/expressões: as 19 emoções executam sem erro; ações extras (`r8-*`) rodam.
6. Arquivos: só os autorizados mudam (diff por hash), `robo.glb`, `ost-*`, regras de moedas/missões/Quiz intactos.
7. Desempenho relativo (emulador, só comparação): memória JS e tempo de carga dentro de ±10% do baseline (referência hoje: ~29 MB de heap JS com 1 robô, canvas 100×128 [V]).
8. **No Samsung S22 (manual, antes de publicar mudança no motor):** roteiro de 10 passos (abrir app, ver L.U.M.I. e acessórios, abrir Loja, comprar/equipar, abrir Lista com livro, fundo animado, uso por 5 min sem aquecimento perceptível, voltar do segundo plano, modo eco).
- Para o M.A.R.V., além dos acima: troca L.U.M.I.↔M.A.R.V. 20 vezes sem crescer memória (descarte), nunca dois GLB analisados ao mesmo tempo, cada acessório liberado com caixa delimitadora dentro de limites do perfil.

**Limite:** o emulador usa renderização por software; ele **não mede** FPS/aquecimento do S22 **[V]**.

---

## 8. Riscos e decisões técnicas

| # | Risco / Decisão | Tratamento |
|---|---|---|
| 1 | Reconstruir o app 3D pode mudar sutilmente a L.U.M.I. | E1 (Three congelado) + kit de regressão + uso no S22 + manter o pacote atual como volta |
| 2 | Modelo gerado por script é mais simples que a imagem | contrato de nós permite trocar a malha sem refazer o resto |
| 3 | Itens B podem ficar visualmente ruins no M.A.R.V. | liberação em lotes só após conferir no emulador e no seu celular |
| 4 | `sw.js` pelo celular já causou problemas | mudança única, pequena, com instrução detalhada e verificação |
| 5 | Visor animado do M.A.R.V. custa textura de canvas | mesmo tamanho (≤448 px), atualiza só quando muda |
| 6 | Imagem de "compartilhar" é um desenho 2D da L.U.M.I. antiga | entrega própria; capturar o canvas 3D ou desenhar M.A.R.V. 2D |
| 7 | Reserva CSS (sem WebGL) não terá M.A.R.V. | seletor oculto sem WebGL |
| 8 | 8 itens desabilitados podem frustrar | rótulo claro "indisponível no M.A.R.V." + variantes futuras |
| 9 | Desempenho real no S22 não medido | medir a cada entrega que carregar o M.A.R.V. |
| 10 | Dessincronias `fonte/` vs `js/` já existentes (`robo-extra`) | tratar só se a entrega tocar nelas |

**Decisões técnicas propostas:** E1 como método de recuperação · contrato de nós + pivôs idênticos · perfil por personagem · liberação explícita por item · equipados por chave · sem migração · backup com campos opcionais · um modelo carregado por vez · teste isolado antes da integração.

---

## 9. Plano de execução em entregas pequenas

Cada entrega: backup → mudança mínima → testes (seção 7) → relatório → você publica → eu reaudito `main`. **Nenhuma começa sem autorização.**

| Entrega | Conteúdo | Toca o site? |
|---|---|---|
| **1** | **Kit de regressão + documentação do plano em `docs/` (e `tests/regressao-lumi/`)** | **Não** (só arquivos novos) |
| 2 | Extrair prefixo Three congelado + reconstruir app 3D legível em `fonte/3d/` + build; **só publicado se idêntico no kit** | Sim, motor (portão de aprovação) |
| 3 | `tools/gerar_marv.py` + `modelo3d/marv.glb` + `teste-marv.html` isolado | Não (arquivos novos, não ligados) |
| 4 | Visor, 19 expressões, animações e ações do M.A.R.V. na página isolada | Não |
| 5 | Perfil de personagens + chaves + compatibilidade + backup, **sem exibir M.A.R.V.** (L.U.M.I. igual) | Sim, Loja |
| 6 | Motor de produção com `setPersonagem` (M.A.R.V. oculto atrás de chave) + `sw.js` | Sim, motor + sw |
| 7 | Seletor Home/Loja; M.A.R.V. disponível sem acessórios | Sim |
| 8–13 | Acessórios: Lote 1 (13 itens A) → 2 → 3 → 4 → 5 → 6 → 7 | Sim, um lote por entrega |
| 14 | Falas/personalidade, Quiz e extras do M.A.R.V. | Sim |
| 15 | Imagem de compartilhar e looks finais | Sim |
| 16 | Medição no S22, otimização e fechamento | Sim |

### Entrega 1 (kit de regressão e este documento)
Adicionou somente arquivos novos (`tests/regressao-lumi/` e este documento), sem tocar `index.html`, `js/`, `css/`, `sw.js`, `modelo3d/` ou `fonte/`.

---

## 10. Verificado e não verificado
**Verificado:** ausência de fonte em 132 commits; Three.js r187; fronteira de 682.115 caracteres e dependência de ≤52 nomes; obtenção do Three oficial; app 3D roda em navegador de teste (1 robô, 19 emoções, 55 itens, sem erros); estrutura dos 55 itens determinística; render pixel não determinístico; formato de backup (`loja:` com campos conhecidos); hashes dos arquivos críticos; construtores de itens sem parâmetros com medidas fixas.
**Não verificado:** se a reconstrução E1 reproduz 100% o comportamento (só se prova na Entrega 2); desempenho real no S22; tempo de análise do GLB no celular; layout exato da Home para o seletor; usos do campo `g` do catálogo; todos os pontos de fala em `app.min.js`.
