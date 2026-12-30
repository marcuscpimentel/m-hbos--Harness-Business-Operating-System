# mHBOS — Pacote de especificações

**Versão:** 2.3 · **Data:** 30/12/2026 · **Situação:** a 2.2, aprovada pelo usuário em 29/12/2026, às 19h25, e acertada por duas rodadas de testes de uso (D-148), mais a regra que ele decidiu às 22h01: os outros itens do pedido esperam o item marcado (D-149).

O **mHBOS** (o "m" é de Marcos) é um **molde** de sistema para empresas de qualquer tipo: processos, blocos, dados e agentes de IA trabalhando juntos. Cada empresa instala a sua cópia e adapta. O que é de uma empresa nunca entra neste pacote (D-133).

> Até a versão 1.63 o projeto se chamava **InovaClínicas**. O nome antigo aparece só em registros históricos.

## Para que serve

É a memória oficial do projeto. Qualquer pessoa ou agente deve conseguir construir o sistema sem ter participado das conversas. Nada importante existe só no chat.

> **Vai continuar o trabalho?** Leia primeiro o `ONDE_PARAMOS.md`.

## Ordem de leitura

1. `REVISAO_2.0.md`: a versão 2 em uma página.
2. `ESPECIFICACAO_TECNICA.md`: a arquitetura, os princípios e o que não fazer.
3. `FORMATOS.md`: o formato de processo, etapa, bloco, função, conexão e esquema.
4. `MOTOR.md`: como tudo isso roda.
5. `BANCO.md` e `ESSENCIAIS.md`: onde os dados ficam.
6. `CONTRATOS.md`: o que entra e sai do sistema.
7. `METODO_IMPLEMENTACAO.md`: as fases e como construir.
8. O resto, conforme a necessidade.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `REVISAO_2.0.md` | O resumo que o usuário leu e aprovou, das fases 1 e 2 |
| `ONDE_PARAMOS.md` | Onde o trabalho está, o próximo passo e como trabalhar com o usuário |
| `ESPECIFICACAO_TECNICA.md` | A arquitetura |
| `FORMATOS.md` · `formatos/` | O formato de cada peça, o arquivo que confere por código e exemplos completos |
| `MOTOR.md` · `motor/` | As regras de execução, as tabelas, as consultas do dia a dia e a prova |
| `BANCO.md` | Como o banco é feito, as decisões técnicas e como mudar |
| `ESSENCIAIS.md` | Os 11 esquemas que vêm com o sistema, campo por campo |
| `INSTALACAO.md` · `instalacao/` | Como nasce uma empresa, a fábrica de tabelas e os pacotes |
| `FUNCOES.md` | As funções básicas, as consultas prontas e o testador |
| `CONEXOES.md` · `conexoes/` | Os serviços de fora, o programa do computador e o porteiro |
| `CONTRATOS.md` · `contratos/` | As operações, quem pode o quê, a API, as ferramentas do agente e o canal |
| `LIVRES.md` · `livres/` | 18 esquemas opcionais prontos e as fichas de outros 33 |
| `MODELOS.md` · `modelos/` | Modelos gerais de processo e de etapa, para copiar |
| `METODO_IMPLEMENTACAO.md` | As fases 0 a 7, as portas e o trabalho com várias IAs |
| `DECISOES.md` | Cada decisão, com o porquê. As da versão 2 estão no Bloco I; as da 2.2, no Bloco J; a da 2.3, no Bloco K |
| `GLOSSARIO.md` | O significado de cada termo |
| `PERGUNTAS_ABERTAS.md` | O que falta definir |
| `MATRIZ_MARCO01.md` · `referencia_marco01/` | Os primeiros requisitos e o que vale deles hoje |
| `REFERENCIA_UX.md` · `referencias/` | A referência visual, para a fase 4 |
| `Especificação para criação de skills.txt` | Os campos obrigatórios de uma skill |
| `TESTES_CONFORMIDADE.md` · `testes/` | O resultado de todos os testes e como repetir |
| `conferencia/` | A comparação da 2.0 com a 1.73, com os mesmos dados e as mesmas perguntas |
| `benchmarks/` | As pesquisas que embasaram as escolhas |
| `CHANGELOG.md` | O que mudou em cada versão |
| `historico/v1.73/` | A versão anterior, inteira e sem mudança |
| `historico/refatoracao_v2/` | O plano da refatoração e o inventário com o destino de cada coisa da 1.73 |

## Ciclo de vida de cada item

`proposta → em discussão → validada → (substituída)`

- **Validada** é o que o usuário aprovou com todas as letras.
- **Nada é apagado.** O que foi substituído fica, com o motivo.
- Em conflito, vale a decisão validada mais recente.

## Regras de trabalho

- "Registrado" só vale quando está escrito neste pacote.
- Toda versão nova ganha o pedido para o Antigravity subir, **depois** que o usuário conversa e aprova (`METODO_IMPLEMENTACAO.md` §12.10).
- O pacote trata só do mHBOS. Nome, processo ou regra de uma empresa fica na instalação dela.
- **Linguagem:** português do Brasil, natural e simples. Termo em inglês só quando é o usado no dia a dia, explicado na primeira vez.
- **Em conflito, vale nesta ordem:** decisões validadas do `DECISOES.md`; `ESPECIFICACAO_TECNICA.md`; `MOTOR.md`; `FORMATOS.md`; `CONTRATOS.md`; os outros. Uma diferença entre dois documentos é um erro a corrigir.
- **O que está em `historico/` não vale mais.** Serve para consultar o porquê.
