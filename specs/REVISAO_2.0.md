# Revisão da versão 2.0

**Aprovada pelo usuário em 22/12/2026** (D-134).

> **Desde a 2.2 (29/12/2026):** o fluxo se chama bloco, e cada assunto tem um context e um centralizador (`CHANGELOG.md`, `MOTOR.md` §11). Esta página fica como o resumo que foi aprovado; onde ela diz fluxo, leia bloco.

**O que foi aprovado:** as fases 1 (banco) e 2 (contratos), refeitas. É o mesmo ponto em que a 1.73 estava. Nada das fases seguintes começou.

## O mHBOS em seis linhas

1. **É um molde.** Cada empresa instala uma cópia, com o banco só dela.
2. **O motor não conhece nenhum negócio.** Ele sabe rodar processos, e só.
3. **Um processo** tem etapas em ordem. Em cada uma trabalha uma pessoa, um agente ou uma função.
4. **Um fluxo** liga processos. O resultado de um escolhe qual vem depois. O processo não sabe de que fluxo faz parte.
5. **Os dados da empresa** ficam em esquemas, com botão de ligar e desligar. 11 já vêm prontos, 18 são opcionais, e a empresa cria os dela.
6. **Você decide nos pontos.** O agente nunca aprova, nunca marca dinheiro como recebido e nunca muda uma regra.

## O que mudou da 1.73

| Antes | Agora | Exemplo |
|---|---|---|
| Cliente, contrato e post estavam dentro do sistema | São esquemas, fora do motor | Uma padaria não vê "contrato" nem "post" |
| A ligação ficava escrita no processo | Fica no fluxo | "Post estático" serve para cliente e para a sua empresa, sem mudar nada |
| Um processo só ia até dois níveis | Sem limite | Avaliar, alterar e avaliar de novo, quantas vezes precisar |
| Tabela nova pedia mudar o sistema | A empresa cria a tabela, e ela já funciona | Criar "Fornadas" numa padaria |
| 185 operações | 87 do motor e 10 dos essenciais | "Criar registro" serve para qualquer tabela |
| O agente podia ler tudo o que pedisse | Só lê por consultas prontas, com limite, liberadas na etapa | "Últimos 10 posts do cliente X" |

## O que foi testado

- **Nada se perdeu nos dados.** Levei os registros de negócio do protótipo antigo (cerca de 300) para uma empresa nova e fiz as mesmas perguntas nos dois. As respostas bateram: funil, pacote do mês, reserva, dinheiro, contratos, fechamento e os números do mês.
- **O motor aguenta queda.** Derrubei o servidor milhares de vezes no meio da gravação. O resultado foi igual ao de quando nada cai.
- **Os contratos dizem o mesmo que o motor,** em milhares de processos e fluxos certos e estragados de propósito.
- **O banco** foi criado de dois jeitos e saiu igual.

A lista completa está no `TESTES_CONFORMIDADE.md`.

**Essa comparação achou cinco falhas minhas, já corrigidas:** o pacote do mês não mostrava o que veio do mês anterior nem o que faltava; o fechamento não dizia que entrega e que cobrança nasceram dele; quem só tinha Instagram aparecia sem nome; uma entrega única de contrato não entrava sem dizer se era do pacote; e algumas consultas mostravam o que já tinha sido excluído.

## O que ainda não existe

- **Não há sistema para usar.** O que existe é o desenho, os formatos e a prova de que ele funciona.
- **Não há telas.** São a fase 4.
- **Só testei em simulação.** Drive, Figma, Claude Code, Codex e o banco na nuvem, de verdade, ficam para quando houver código.
- **Regras escritas e ainda sem teste no motor:** gatilhos por evento, lembretes, sugestões, efeitos da etapa, aprendizados, dias úteis e o cálculo de trás para a frente. Entram nos cenários da fase 3.

## O planejamento continua

| Fase | O que é | Situação |
|---|---|---|
| 0 | Repositório, contas e bancos | Falta. Depende de você |
| 1 | Banco | **Refeita e aprovada** |
| 2 | Contratos | **Refeita e aprovada** |
| 3 | As regras, em código | Não começou |
| 4 | Telas | Não começou |
| 5 | Partes funcionando de ponta a ponta | Não começou |
| 6 | Colocar no ar | Não começou |
| 7 | Casos reais | Não começou |

Tudo o que a 1.73 tinha planejado para as fases 0 e 3 a 7 continua no `METODO_IMPLEMENTACAO.md`, inclusive o jeito de trabalhar com o Antigravity e o ChatGPT.

## O que vem agora

Subir a versão para o GitHub. Depois vem a fase 0, que só começa quando você mandar.
