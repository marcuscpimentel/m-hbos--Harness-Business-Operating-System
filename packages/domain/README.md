# Núcleo

As regras do sistema: processos, etapas, pontos, blocos, o context e o centralizador de cada assunto, fila e histórico. Não conhece banco, Cloudflare nem nenhum negócio.

Descrição: `specs/MOTOR.md`.

- `portas.ts`: o que o núcleo pede ao banco, ao relógio e a quem dá os identificadores.
- `lote.ts`: a gravação segura. Tudo o que um passo muda entra junto, com o histórico e os avisos, ou não entra nada.
- `biblioteca.ts`: publicar etapas e processos, copiar um modelo e arquivar uma peça.
- `encaixes.ts`: confere se as peças encaixam.
- `registros.ts` e `erros.ts`: os registros, pelo contrato de cada tabela, e os erros em português.
