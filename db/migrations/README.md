# Migrações do banco

Os passos que criam e mudam as tabelas do motor, em ordem. Depois de aplicado numa empresa, um passo nunca é editado: cria-se outro.

A primeira, `0000_motor.sql`, cria as 45 tabelas do motor da 2.1. A `0001_blocos_context_centralizador.sql` (versão 2.2) troca fluxo por bloco e cria as 7 tabelas do context e do centralizador: 52 tabelas. `npm run banco:migracao` escreve a próxima. Descrição: `specs/BANCO.md`.
