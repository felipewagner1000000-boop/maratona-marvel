# Histórico das etapas

Resumo do que foi feito, conforme os pacotes entregues. Detalhes ficam nos relatórios de cada etapa.

| Etapa | Resumo |
|---|---|
| 1 | Publicada junto com a Etapa 2 (pacote único) |
| 2 | Navegação: barra inferior com 6 abas (a Loja mostra o saldo), menu Extras com atalhos, "Continuar de onde parei"/"Assistindo agora", Ajustes e Backup acessíveis |
| 3 | Integração de moedas, missões e recompensas: registro central, histórico das últimas 100 movimentações, "Missões de hoje" e "Próximas recompensas" na Lojinha, saldo igual em todas as telas. Corrigido: restaurar backup concedia moedas |
| 4 | Auditoria mobile. Correção de desempenho (P1): o ajuste de contraste rodava a cada quadro do papel de parede. Correções visuais V1 (rótulos da barra inferior completos em 320 e 360 px) e V2 (resumo "Mais recursos") |
| 5 | Auditoria de desempenho (somente análise). Nenhuma melhoria autorizada; o maior custo em repouso é o robô/papel de parede 3D, mantido intacto |
| Fase 0 | Correção dos caminhos `audio/ost-N.m4a` e `img/icon-192.png` em `js/app.min.js`, e cache `maratona-v202612182300` |
| Fase 1 | Documentação: `README.md`, `docs/` e `.gitignore` |

## Pendências conhecidas (não tratadas)

- Arquivos duplicados e antigos na raiz (ver `docs/ESTRUTURA.md`, seção 4).
- `ost-7.m4a` e `ost-8.m4a`: definir uso ou destino.
- `app.min.js` sem fonte legível; `tools/build.sh` desalinhado com as pastas.
- Pequenas melhorias visuais da Etapa 4 não autorizadas: sobreposição do botão de som com "Recolher sagas", título coberto pelo botão INÍCIO, áreas de toque abaixo de 44 px.
