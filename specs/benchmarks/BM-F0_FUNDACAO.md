# BM-F0 — Fundação do repositório

**Data:** 22/12/2026. Pesquisa do Claude para a fase 0. Conferida na prática em 27/12/2026.

| Assunto | O que adotamos | O que deixamos de fora, e por quê |
|---|---|---|
| Várias partes num repositório | `npm workspaces`, que já vem com o Node | pnpm, Turborepo e Nx: mais uma ferramenta, sem ganho para uma pessoa |
| Padrão e formatação | Biome 2.6.11, uma ferramenta só | ESLint com Prettier: duas ferramentas e duas configurações |
| TypeScript | 5.9.3, a versão em que os contratos foram provados | 7.1.2, a mais nova: troca grande, sem motivo agora |
| Testes no ambiente da Cloudflare | Vitest 4.1, o que o `@cloudflare/vitest-pool-workers` 0.23.0 aceita | Vitest 5: o pacote da Cloudflare ainda não aceita |
| Trava da versão principal | Ruleset com pedido de junção, conferência obrigatória, sem apagar e sem reescrever. Lista de exceções vazia | Proteção clássica: por padrão, não vale para o dono. Exigir aprovação de outra pessoa: há um dono só |
| Automação do GitHub | Permissão mínima e ações travadas pelo código completo do commit | `pull_request_target`: abre os segredos para código de fora |
| Chave da Cloudflare | Só duas permissões, publicar (Workers Scripts) e mexer no banco (D1), só nesta conta, com validade de um ano | O modelo pronto "Edit Cloudflare Workers": dá acesso a mais coisa do que precisa. Chave geral da conta |
| Ordem da publicação | Conferir, migrar o banco, publicar | Migrar à mão: alguém esquece, e o código novo sobe sem a tabela |

**Provado na F0-12:** com a lista de exceções vazia, a trava barra também o dono do repositório. A documentação consultada não afirmava isso com todas as letras.

**Versões que o repositório usa:** Node 22, TypeScript 5.9.3, Biome 2.6.11, Vitest 4.1.12, Zod 4.6.7, Drizzle ORM 0.45.4, Drizzle Kit 0.31.11, Wrangler 4.175.0. No GitHub: `actions/checkout` 7.0.1 e `actions/setup-node` 7.2.0.

**O que a prática mostrou**

- O npm 10, que vem com o Node 22, erra ao acrescentar uma ferramenta nova junto com o Vitest. O contorno é gerar a lista de versões com o npm 11. Instalar o que já está na lista funciona.
- O ambiente do Antigravity na nuvem não acessa o registro do npm.

**Fontes**
- https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/
- https://developers.cloudflare.com/fundamentals/api/reference/permissions/
- https://developers.cloudflare.com/d1/wrangler-commands/
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository
- https://docs.github.com/en/actions/reference/security/secure-use
- Versões: registro do npm e etiquetas do GitHub, em 22/12/2026
