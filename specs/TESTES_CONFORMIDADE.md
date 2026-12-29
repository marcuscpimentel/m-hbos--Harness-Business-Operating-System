# Testes de conformidade do mHBOS

**Gerado** por `testes/bateria.py`. **30 de 30 passaram**.

```bash
python3 testes/bateria.py            # tudo
python3 testes/bateria.py --rapido   # menos rodadas sorteadas e sem o D1
```

## As peças e o motor

| Teste | Resultado | Detalhe |
|---|---|---|
| Os formatos das peças aceitam o certo e recusam o errado | ✅ | 25 de 25 |
| As funções básicas e o testador de consultas | ✅ | 20 de 20 |
| O motor: processos, blocos, quedas no meio da gravação e casos sorteados | ✅ | 104 de 104 |
| As conexões, o programa do computador e o porteiro | ✅ | 14 de 14 |

## O banco e a instalação

| Teste | Resultado | Detalhe |
|---|---|---|
| A empresa nasce, muda tabelas, instala e atualiza pacotes sem perder nada | ✅ | 41 de 41 |
| As consultas gerais do motor | ✅ | 6 de 6 |
| Os 18 esquemas livres | ✅ | 25 de 25 |
| Os modelos gerais: copiar, rodar e exportar | ✅ | 6 de 6 |
| O esquema Drizzle cria o mesmo banco do motor | ✅ | passou |
| A instalação, a fábrica e um pacote no D1 local, iguais ao SQLite | ✅ | passou |

## Os contratos

| Teste | Resultado | Detalhe |
|---|---|---|
| Os contratos das tabelas saem do modelo do motor | ✅ | em dia |
| O código dos contratos compila | ✅ | TypeScript estrito |
| Os casos do motor foram exportados | ✅ | 12857 peças; 5375 certas; 1427 com ligação quebrada; 6055 fora do formato; 0 em que o motor tropeça |
| Os contratos dizem o mesmo que o motor, e o agente só faz o que pode | ✅ | 30 de 30 |
| A API, as ferramentas do agente e o canal saem do catálogo | ✅ | passou |
| Os arquivos das portas estão em dia | ✅ | 4 arquivos |
| A API passa num validador que não é nosso | ✅ | OpenAPI 3.1 |

## Comparado com a 1.73

| Teste | Resultado | Detalhe |
|---|---|---|
| Os mesmos dados dão as mesmas respostas, com as mesmas regras | ✅ | 24 de 24 |
| As perguntas do dia a dia que ficaram com o motor | ✅ | 22 de 22 |

## Os documentos

| Teste | Resultado | Detalhe |
|---|---|---|
| Toda decisão e pergunta citada existe | ✅ | 148 decisões |
| Toda decisão está no índice | ✅ | 148 no índice |
| Todo arquivo citado nos documentos atuais existe | ✅ | 21 documentos |
| O que os registros antigos citam está no pacote ou no histórico | ✅ |  |
| A versão é a mesma na entrada e no histórico de versões | ✅ | 2.2 × 2.2 |
| Os números citados batem com o que existe | ✅ | 52 tabelas no motor, 758 colunas, 46 ferramentas |
| Nenhuma tabela ou coluna do motor fala de um negócio | ✅ | 52 tabelas |
| O nome antigo do projeto não sobrou | ✅ |  |
| Os documentos atuais não usam nomes que saíram | ✅ |  |
| O planejamento das fases 0 a 7 está inteiro | ✅ | 8 fases e o trabalho com várias IAs |
| Cada linha do inventário da 1.73 tem uma situação | ✅ | 784 de 784 |

## O que estes testes não provam

- O sistema em uso: ele ainda não existe. O que roda aqui é a prova do desenho.
- Drive, Figma, Claude Code, Codex e o D1 na nuvem.
- Gatilhos por evento, lembretes, sugestões, efeitos da etapa e aprendizados. A regra está escrita e entra nos cenários da fase 3.
- O context, o centralizador, as receitas e os prazos da 2.2 rodam só na prova do desenho, em Python. Em TypeScript, entram na fase 3.
- A fábrica de tabelas em Postgres.

A releitura à mão da 1.73 está em `historico/v1.73/testes/revisao_manual.md`.
