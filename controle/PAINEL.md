# Painel do mHBOS

**Fase atual:** a fase 0 terminou. A próxima é a 3, e só começa quando o usuário mandar.
**Atualizado em:** 27/12/2026, na tarefa F0-13.

Mostra em que pé está cada tarefa. Cada uma tem uma ficha, com o que é, o risco, o que pode dar errado e o resultado.

🟢 feita · 🟡 em andamento · 🔴 com problema · ⚪ a fazer

## Fases

| Fase | O que é | Situação |
|---|---|---|
| 0 | Fundação: repositório, conferência automática e publicação | 🟢 feita em 27/12/2026 |
| 1 | Banco | 🟢 aprovada em 22/12/2026 |
| 2 | Contratos | 🟢 aprovada em 22/12/2026 |
| 3 | As regras, em código | ⚪ a fazer |
| 4 | Telas | ⚪ a fazer |
| 5 | Partes funcionando de ponta a ponta | ⚪ a fazer |
| 6 | Colocar no ar | ⚪ a fazer |
| 7 | Casos reais | ⚪ a fazer |

## Fase 0

A fase termina quando o usuário aprova a prova final (F0-12): a conferência barra um erro, ninguém muda a versão principal direto e a página "mHBOS no ar" abre no celular.

| Nº | Tarefa | Situação |
|---|---|---|
| [F0-01](tarefas/F0-01.md) | Pesquisa das melhores práticas | 🟢 feita |
| [F0-02](tarefas/F0-02.md) | Antigravity pedindo aprovação a cada ação | 🟢 feita |
| [F0-03](tarefas/F0-03.md) | As regras para as IAs | 🟢 feita |
| [F0-04](tarefas/F0-04.md) | O painel e as fichas no repositório | 🟢 feita |
| [F0-05](tarefas/F0-05.md) | As pastas e as ferramentas comuns | 🟢 feita |
| [F0-06](tarefas/F0-06.md) | O banco do motor no repositório | 🟢 feita |
| [F0-07](tarefas/F0-07.md) | A conferência automática | 🟢 feita |
| [F0-08](tarefas/F0-08.md) | A trava da versão principal | 🟢 feita |
| [F0-09](tarefas/F0-09.md) | Cloudflare: banco, endereço e chave | 🟢 feita |
| [F0-10](tarefas/F0-10.md) | O "mHBOS no ar" | 🟢 feita |
| [F0-11](tarefas/F0-11.md) | A publicação automática | 🟢 feita |
| [F0-12](tarefas/F0-12.md) | A prova final | 🟢 feita |
| [F0-13](tarefas/F0-13.md) | As especificações 2.1 | 🟢 feita |

## Decisões da fase 0

| Assunto | Decisão |
|---|---|
| Banco na nuvem | Um só, de teste. O de verdade nasce com cada empresa, na instalação dela |
| Chave da Cloudflare | No cofre do GitHub, copiada direto pelo usuário |
| Endereço | `mhbos.marcus-cpimentel.workers.dev`, só para o teste |
| Revisão do ChatGPT | Obrigatória no código crítico, a partir da fase 3 |
| Proteção | A trava do GitHub, porque o modo de aprovação do Antigravity não protege na nuvem |

## Como o painel é atualizado

Cada tarefa muda a sua ficha e este painel no mesmo pedido de junção. O Claude confere se os dois batem.
