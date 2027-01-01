# Banco do motor

O banco no Cloudflare D1. Só aqui existe SQL e Drizzle.

`src/banco.ts` lê e grava: várias leituras numa ida só, e cada gravação num lote que entra inteiro ou não entra.

`src/schema.ts` é gerado do modelo do motor, em `specs/motor/`, e não se edita à mão. `npm run banco:conferir` acusa qualquer diferença.
