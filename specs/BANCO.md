# O banco do mHBOS, versão 2

**Situação:** refeito em 22/12/2026. Toma o lugar dos modelos conceitual, lógico e físico da 1.73, que estão em `historico/v1.73/`.

## 1. O que há no banco de uma empresa

| Parte | Tabelas | Quem cria | Onde está descrita |
|---|---|---|---|
| Motor | 52, com 758 colunas | A migração do sistema | `motor/MODELO_MOTOR.md` |
| Essenciais | 20 | A fábrica, quando a empresa nasce | `ESSENCIAIS.md` |
| Livres prontos | 40, em 18 esquemas | A fábrica, quando a empresa instala | `LIVRES.md` |
| Da empresa | As que ela criar | A fábrica | A definição, no próprio banco |

Cada empresa tem um banco só dela.

## 2. Como se muda

**Tabela do motor.** Muda-se `motor/modelo_motor.py` e gera-se o resto:

```bash
cd motor
python3 gerar_motor.py        # o banco em SQLite e em Postgres, e o dicionário
python3 conferir_drizzle.py   # gera o esquema Drizzle, a migração, e confere se o banco é o mesmo
```

Depois da primeira empresa no ar, cada mudança é uma migração nova: gerar, ler o SQL, aplicar no banco local, no de teste e no de produção de cada empresa. O core só cria e acrescenta.

**Tabela de um esquema.** Não tem migração. Muda-se a definição, o sistema mostra o que vai acontecer e a fábrica aplica (`INSTALACAO.md` §2).

## 3. No repositório do sistema

| Aqui | Lá |
|---|---|
| `motor/d1/src/schema.ts` | `packages/adapters/d1/src/schema.ts`. O Drizzle só existe no adaptador do D1 (D-036) |
| `motor/d1/migrations/` | `db/migrations/` |
| `motor/nucleo.py` | Referência para o núcleo em TypeScript, na fase 3 |
| `instalacao/fabrica.py` e `instalacao/pacotes.py` | Referência para a fábrica e os pacotes, na fase 3 |
| `motor/consultas.py` | As consultas do dia a dia que o adaptador precisa ter |

## 4. Como escrever uma consulta

- Toda consulta frequente usa índice. O D1 cobra pelas linhas percorridas.
- Período é um intervalo na coluna, e não uma conta sobre ela.
- Estado se pede pelo nome (`IN`), e não por "tudo menos".
- O que cresce com o tempo tem limite ou página.
- No máximo 5 blocos ligados por `UNION`. É limite do D1.
- Data e hora ficam em UTC. Para contar por dia, usa-se o fuso da empresa.

**Medido no D1 local, com três anos de histórico (324 mil registros):** um dia cheio lê 0,4% e grava 12% do plano gratuito.

## 5. As decisões do modelo lógico

| Nº | Assunto | Na 2.0 |
|---|---|---|
| L-01 | Nomes | Continua |
| L-02 | Tipos lógicos | Continua; ganha o tipo registro (tabela e id) |
| L-03 | Dinheiro | Continua; regra travada nos esquemas com dinheiro (P-25) |
| L-04 | Datas e fuso | Continua |
| L-05 | Colunas padrão por tipo de tabela | Continua; as tabelas criadas por esquema ganham as mesmas colunas de controle |
| L-06 | Edições que se cruzam | Continua |
| L-07 | Exclusão lógica | Continua; vale também para tabelas de esquema |
| L-08 | Excluir algo com coisas ligadas | Continua, genérica: o aviso sai da definição do esquema, e não de contrato ou cliente |
| L-09 | "Um ou outro" | Continua. Não há mais dono do processo: o assunto é opcional |
| L-10 | Agendamento em colunas | Continua |
| L-11 | "De onde veio" em colunas | Continua; ganha o bloco como origem |
| L-12 | Ocorrência | Continua |
| L-13 | JSON ou tabela | Continua; saem da lista as tabelas de negócio |
| L-14 | Registros que apontam para qualquer tabela | Continua; vira o jeito padrão de o motor apontar para um registro de esquema |
| L-15 | Listas fechadas e abertas | Muda: etiquetas, redes e origens do lead vão para o esquema de cada uma |
| L-16 | Dispensa com motivo | Continua |
| L-17 | Índices | Continua; os índices das tabelas de esquema saem da definição |
| L-18 | Segredos | Continua |
| L-19 | Estados da sugestão | Continua |
| L-20 | Recorrência de compromisso | Vai para o essencial Compromissos |
| L-21 | Momento dos eventos | Continua no motor; a parte das propostas vai para Propostas |
| L-22 | Valor do item comercial | Vai para o essencial Propostas |
| L-23 | Ligação entre processos | Sai: a ligação passa a ser do bloco. Os quatro tipos e a folga continuam (V2-09, P-05) |
| L-24 | Camada rasa | Sai, com a coluna `nivel` e a configuração (V2-11) |
| L-25 | Contexto, modelo e tentativas por tarefa | Continua; o modelo ganha a lista de substitutos (V2-31) |
| L-26 | Ferramenta, modelo e consumo da execução | Continua; a execução registra também a troca de agente e o motivo |
| L-27 | Preparo do ponto | Continua |
| L-28 | O núcleo não aponta para as partes específicas | Muda: contato, marca, projeto e entregável também saem do motor (V2-01) |

## 6. As decisões do modelo físico

| Nº | Assunto | Na 2.0 |
|---|---|---|
| F-01 | Fonte única | Continua para o motor; as tabelas de esquema saem da definição instalada |
| F-02 | Versões fixas | Continua; conferir as versões de novo |
| F-03 | Fluxo das migrações | Continua para o motor; o esquema tem migração própria (instalar, alterar) |
| F-04 | Nomes iguais no código | Continua |
| F-05 | Tipos no código | Continua |
| F-06 | Regras e índices com nome | Continua |
| F-07 | Índices parciais | Continua; o índice das parcelas vai para Recebimentos |
| F-08 | Até 5 SELECTs por UNION | Continua; vale para as consultas prontas |
| F-09 | Como escrever as consultas | Continua; vira regra do teste automático de consultas (P-12) |
| F-10 | Mudança que recria tabela | Continua; atenção ao alterar tabela de esquema com dados |
| F-11 | Orçamento de linhas | Continua; cada consulta pronta tem o seu teto (P-12) |
| F-12 | Dados de exemplo e volume | Os dados do protótipo da 1.73 viraram a prova de comparação, em `conferencia/`. O volume de três anos é gerado por `motor/medir_d1.py` |
| F-13 | Banco trocável | Continua |

O texto completo de cada uma está em `historico/v1.73/MODELO_LOGICO.md` e `historico/v1.73/MODELO_FISICO.md`. As do motor novo (M-01 a M-06) estão no `MOTOR.md` §10, e as da instalação (I-01 a I-05), no `INSTALACAO.md` §6.
