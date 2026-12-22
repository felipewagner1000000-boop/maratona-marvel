# Kit de regressão do L.U.M.I.

Este diretório contém os testes de referência para proteger o robô L.U.M.I. durante o desenvolvimento do M.A.R.V.

## Arquivos

- `teste-estrutural-lumi.mjs`: verifica a estrutura dos 55 acessórios.
- `baseline-lumi-itens.json`: referência estrutural dos acessórios.
- `impressoes-digitais.txt`: impressões digitais dos arquivos protegidos.
- `verificar-arquivos.sh`: verifica a integridade dos arquivos protegidos.

## Objetivo

Garantir que futuras alterações no sistema dos robôs não modifiquem acidentalmente o L.U.M.I.

## Execução

Execute `verificar-arquivos.sh` a partir da raiz do repositório, conforme o ambiente de desenvolvimento disponível.

Os testes devem ser executados antes de integrar mudanças no motor 3D ou nos acessórios.

## Regra de segurança

Não altere o modelo, o motor ou os acessórios do L.U.M.I. sem autorização e sem validar os testes de regressão.
