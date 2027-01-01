// O gabarito entra inteiro: um cenário novo passa a valer aqui sozinho.
import type { Gabarito } from "../bancada/gabarito.ts";
import { contratoDaBiblioteca } from "../contrato/biblioteca.ts";
import { abrirD1 } from "./abrir.ts";

const arquivos = import.meta.glob<Gabarito>(["../gabarito/*.json", "!../gabarito/banco_de_exemplo.json"], {
  eager: true,
  import: "default",
});

contratoDaBiblioteca("a biblioteca, no D1", abrirD1, Object.values(arquivos));
