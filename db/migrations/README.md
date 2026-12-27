# Migrações do banco

Os passos que criam e mudam as tabelas do motor, em ordem. Depois de aplicado numa empresa, um passo nunca é editado: cria-se outro.

A primeira, `0000_motor.sql`, cria as 45 tabelas do motor. `npm run banco:migracao` escreve a próxima. Descrição: `specs/BANCO.md`.
