# API

A porta de entrada do sistema. Recebe o pedido, confere e chama o núcleo. Nenhuma regra mora aqui.

**Hoje:** só a página "mHBOS no ar", que não lê nem mostra dado. A API de verdade entra depois da fase 3.

`wrangler.jsonc` diz à Cloudflare o nome do sistema e qual banco usar. `npm run api:conferir` monta o programa sem publicar.
