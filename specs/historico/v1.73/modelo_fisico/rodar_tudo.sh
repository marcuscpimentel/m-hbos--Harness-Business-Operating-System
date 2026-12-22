#!/usr/bin/env bash
# Refaz a etapa 3 inteira, do modelo lógico às medidas no D1 local. Uns 6 minutos.
# Pré-requisitos: Python 3.11+, Node 22.18+ e as dependências (cd projeto && npm ci; cd ../../contratos && npm ci).
set -euo pipefail
cd "$(dirname "$0")"
export WRANGLER_SEND_METRICS=false CI=1

python3 ../modelo_logico/gerar_modelo_logico.py          # 1. modelo lógico (fonte única) -> esquemas de referência
python3 gerar_drizzle.py                                 # 2. esquema Drizzle (projeto/src/schema.ts)
( cd projeto
  # 3. migração inicial. ATENÇÃO: apagar e gerar de novo a 0000 só vale ANTES da primeira aplicação em produção (F-03).
  #    Depois disso, cada mudança é uma migração nova: npm run migracao:gerar
  rm -rf migrations
  npx drizzle-kit generate --name inicial
  node scripts/ajustar_migracoes.mjs
  npx tsc --noEmit )                                     # 4. o esquema compila (TypeScript estrito)
python3 conferir_fisico.py                               # 5. o D1 criado pelas migrações é igual ao modelo lógico
python3 rodar_no_d1.py                                   # 6. perguntas e regras no D1, iguais ao SQLite
python3 ../modelo_logico/verificar_indices.py            #    (refaz a conferência de índices do modelo lógico, §7)
python3 ../modelo_logico/gerar_modelo_logico.py
python3 ../contratos/gerar_entidades.py                  #    contratos das entidades (fase 2) e o protótipo contra eles
( cd ../contratos && npx tsc --noEmit && node --no-warnings validar_prototipo.ts && node --no-warnings gerar_doc_formatos.ts \
  && node --no-warnings gerar_portas.ts && node --no-warnings gerar_pagina_revisao.ts )   #    as portas (API, MCP, canal) e a página de revisão da fase 2
python3 testar_mudanca.py                                # 7. uma mudança que recria tabela, com dados
python3 volume.py 36 10                                  # 8. três anos de histórico, no D1 local
python3 medir.py                                         # 9. linhas lidas e escritas, e o dia de uso
python3 gerar_modelo_fisico.py                           # 10. MODELO_FISICO.md
python3 ../prototipo_validacao/build_relatorio.py        # 11. relatório e página de validação do protótipo
