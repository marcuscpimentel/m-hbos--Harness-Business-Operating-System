# Ferramentas

Programas de apoio ao desenvolvimento. Não fazem parte do sistema no ar.

- `banco/conferir.ts`: confere se o banco e os contratos são os que a pasta `specs/` manda.
- `banco/estrutura.ts`: lê e compara a estrutura de dois bancos.
- `banco/ajustar_migracoes.ts`: ajusta para o D1 as migrações que o Drizzle escreve.
- `gabarito/`: roda os cenários no motor de prova, que está em `specs/`, e grava o que ele fez em `testes/gabarito/`. Cada tarefa acrescenta os seus cenários em `cenarios.py`.
- `publicacao/provar.ts`: depois de publicar, prova que o banco tem as tabelas e que a página abre.
