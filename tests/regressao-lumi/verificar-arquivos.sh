#!/bin/bash
# Confere se os arquivos da L.U.M.I. continuam identicos. Rode na RAIZ do repositorio:
#   bash tests/regressao-lumi/verificar-arquivos.sh
# Sai com erro se algum arquivo protegido mudou.
cd "$(dirname "$0")/../.." && sha256sum -c tests/regressao-lumi/impressoes-digitais.txt
