# Benchmarks da Fase 2 — Contratos

**Data da pesquisa:** 17/12/2026 · **Autor:** Claude · **Status:** proposta, junto com as decisões CT (CONTRATOS.md)
**Método:** `METODO_IMPLEMENTACAO.md` §10. Os trechos das fontes estão parafraseados. Ver os links para o texto original.

Formato de cada nota: **Pergunta → Fontes → O que o mercado faz → O que adotamos / rejeitamos → Por quê.**

---

## BM-F2-01 — Validação e JSON Schema

**Pergunta.** Com que biblioteca escrever os contratos, para que a mesma definição valide os dados e vire o JSON Schema que a API e o MCP publicam?

**Fontes:**
- Zod, *JSON Schema*: https://zod.dev/json-schema
- zod-to-json-schema (README e changelog): https://www.npmjs.com/package/zod-to-json-schema
- Model Context Protocol, *TypeScript SDK v2*: https://ts.sdk.modelcontextprotocol.io/v2/

**O que o mercado faz:**
- O Zod 4 converte os próprios esquemas em JSON Schema, sem pacote à parte (`z.toJSONSchema`). Escolhe a versão do JSON Schema, inclusive a do OpenAPI 3.0.
- O pacote antigo de conversão (`zod-to-json-schema`) só trata esquemas no estilo do Zod 3 e foi descontinuado pelo autor.
- O SDK do MCP na versão 2 e os geradores de OpenAPI do Hono aceitam esquemas Zod 4 diretamente.
- O Zod 4 traz traduções das mensagens de erro, inclusive português do Brasil.

**O que adotamos:** Zod 4.6.7, versão fixa; JSON Schema pelo próprio Zod; mensagens em português do Brasil (CT-02, CT-13).
**Rejeitamos:** `zod-to-json-schema` (descontinuado) e `drizzle-zod` (prenderia os contratos ao Drizzle, contra a D-036; CT-01).

**Por quê.** Uma definição só serve para validar, para publicar o formato e para a descrição que o Claude lê. A prova confere que os 111 esquemas convertem (CT-12).

---

## BM-F2-02 — Servidor MCP num Worker da Cloudflare

**Pergunta.** Qual é hoje o caminho recomendado para um servidor MCP remoto no Cloudflare Workers? (Responde em parte a Q-008, item c.)

**Fontes:**
- Cloudflare, *createMcpHandler*: https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/
- Cloudflare, *Migrate to MCP SDK v2*: https://developers.cloudflare.com/agents/model-context-protocol/guides/migrate-to-mcp-sdk-v2/
- Cloudflare, changelog do Agents SDK com o MCP SDK v2: https://developers.cloudflare.com/changelog/post/2026-07-27-agents-sdk-v0.20.0-mcp-sdk-v2/
- Cloudflare, *Transport*: https://developers.cloudflare.com/agents/model-context-protocol/protocol/transport/
- Model Context Protocol, *Upgrading from v1.x to v2*: https://ts.sdk.modelcontextprotocol.io/v2/migration/upgrade-to-v2

**O que o mercado faz:**
- O SDK do MCP foi dividido na versão 2: o servidor fica no pacote `@modelcontextprotocol/server`. O pacote único da versão 1 (`@modelcontextprotocol/sdk`) segue só para quem ainda não migrou.
- A Cloudflare indica `createMcpHandler`, do pacote `agents` (entrada `agents/mcp/server`). Ele monta um servidor novo a cada pedido, sem sessão guardada e sem Durable Object, pelo transporte HTTP do MCP (Streamable HTTP).
- O `McpAgent`, com Durable Object e sessão, virou o caminho legado. Só faz sentido quando a ferramenta precisa lembrar algo entre pedidos.
- O login fica com `@cloudflare/workers-oauth-provider`, que envolve o servidor e confere o token.

**O que adotamos (proposta para a fase 3):** `createMcpHandler` sem sessão, com `@modelcontextprotocol/server` v2, protegido pelo `workers-oauth-provider`. Os esquemas das ferramentas vêm do pacote de contratos.
**Rejeitamos:** `McpAgent` com Durable Object. As ferramentas do sistema não guardam estado entre pedidos: o estado está no banco.

**Por quê.** Menos peças (sem Durable Object), o mesmo Worker da API e o caminho atual da Cloudflare.

**O que ainda não está respondido na Q-008:** (a) se o conector MCP personalizado funciona no app do celular; (b) se as Rotinas disparadas por API contam no limite do plano Pro. Ficam para a implementação.

---

## BM-F2-03 — API com OpenAPI no Hono

**Pergunta.** Como publicar a API com a documentação OpenAPI gerada dos mesmos contratos?

**Fontes:**
- `@hono/zod-openapi` (README e versões): https://www.npmjs.com/package/@hono/zod-openapi e https://classic.yarnpkg.com/en/package/@hono/zod-openapi
- hono-openapi (integração com Zod 4): https://deepwiki.com/rhinobase/hono-openapi/4.1-zod-integration
- zod-openapi: https://github.com/samchungy/zod-openapi

**O que o mercado faz:**
- `@hono/zod-openapi` estende o Hono: cada rota declara os esquemas de entrada e saída, valida o pedido e gera o documento OpenAPI. Desde a versão 1.0 exige Zod 4.
- `hono-openapi` faz o mesmo por um padrão comum a várias bibliotecas de validação (Standard Schema).
- `zod-openapi` gera só o documento, sem ligar às rotas.

**O que adotamos (proposta para a fase 3):** Hono com `@hono/zod-openapi`. É do próprio projeto Hono e usa o Zod 4 direto.
**Fica como alternativa:** `hono-openapi`, se um dia os contratos deixarem o Zod.

**Por quê.** A rota, a validação e a documentação saem do mesmo esquema. Uma rota sem esquema não aparece na documentação, o que torna a falta visível.

---

## BM-F2-04 — Versões conferidas em 17/12/2026

As versões abaixo foram conferidas no registro do npm. A fase 2 usa só o Zod e o TypeScript; as outras entram na fase 3 e serão conferidas de novo e fixadas lá (METODO_IMPLEMENTACAO.md, práticas).

| Pacote | Versão | Uso |
|---|---|---|
| `zod` | 4.6.7 | Contratos (fixada em `contratos/package.json`) |
| `typescript` | 5.9.3 | Contratos e projeto |
| `@modelcontextprotocol/server` | 2.5.0 | Servidor MCP (fase 3) |
| `agents` | 0.37.0 | `createMcpHandler` (fase 3) |
| `@cloudflare/workers-oauth-provider` | 1.4.2 | Login do MCP e da API (fase 3) |
| `hono` / `@hono/zod-openapi` | 5.0.3 / 1.6.4 | API (fase 3) |
| `vitest` / `@cloudflare/vitest-pool-workers` | 5.1.2 / 0.23.0 | Testes no Worker (fase 3) |

**Node 22.18 ou mais novo** roda TypeScript direto e tem SQLite embutido. A prova dos contratos usa os dois, sem instalar mais nada.
