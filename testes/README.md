# Testes

- `bancada/`: a foto do banco, a comparação com o gabarito, as regras que nunca podem quebrar e o banco contado, que mede as idas e derruba o servidor de propósito.
- `gabarito/`: o que o motor de prova fez em cada cenário, passo a passo. Gerado por `npm run gabarito:gravar`; não se edita.
- `nucleo/`: os testes das regras que não usam o banco.
- `contrato/`: o que todo banco tem de cumprir. Roda contra o D1, e contra outro que um dia entre no lugar.
- `banco/`: os testes que rodam dentro do ambiente da Cloudflare. A primeira prova é da própria bancada.
- `medicao/`: quanto o processador trabalha em cada pedido.
- `arquitetura.test.ts`: as regras do `AGENTS.md` que dá para conferir por programa.

O nome diz onde roda: `.test.ts`, sem banco; `.d1.ts`, dentro do ambiente da Cloudflare.
