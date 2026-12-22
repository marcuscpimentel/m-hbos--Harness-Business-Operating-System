# mHBOS — Harness Business Operating System

Sistema para empresas (comercial, marketing, administrativo e operação) com um **harness** que organiza os processos, as tarefas e o trabalho dos agentes de IA. Você decide nos pontos de ancoragem; os agentes executam.

Serve para qualquer tipo de empresa. Os exemplos usam uma agência fictícia, a **Agência Exemplo**.

> **Situação:** em especificação. Este repositório guarda o pacote de especificações (a memória oficial do projeto), os modelos de dados, os contratos, o protótipo de validação e a bateria de testes. O código do sistema vem nas próximas fases.

## Por onde começar

1. [`00_LEIA_PRIMEIRO.md`](00_LEIA_PRIMEIRO.md): o que é o pacote, a ordem de leitura e as regras de trabalho.
2. [`ONDE_PARAMOS.md`](ONDE_PARAMOS.md): onde o trabalho parou e qual é o próximo passo.
3. [`CHANGELOG.md`](CHANGELOG.md): o histórico de versões.

## Conferir o pacote

Pré-requisitos: Python 3.11+ e Node 22.18+.

```bash
(cd modelo_fisico/projeto && npm ci) && (cd contratos && npm ci)
python3 testes/bateria.py            # completo (refaz tudo do zero, uns 10 minutos)
python3 testes/bateria.py --rapido   # sem refazer do zero
```
