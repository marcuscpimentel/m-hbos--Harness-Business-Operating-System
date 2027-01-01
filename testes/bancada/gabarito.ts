// O formato dos arquivos de testes/gabarito. Quem escreve é o npm run gabarito:gravar; ninguém muda à mão.
import { comparar, type Mudanca, somar } from "./foto.ts";

export type Passo = {
  dia: string;
  pedido: string;
  com: [unknown[], Record<string, unknown>];
  resposta?: unknown;
  erro?: string;
  mudou: Mudanca;
};
export type Gabarito = { titulo: string; passos: Passo[] };

/** A foto que o banco tem de ter depois de tantos passos. */
export function fotoEsperada(g: Gabarito, passos = g.passos.length): string[] {
  return g.passos.slice(0, passos).reduce<string[]>((foto, p) => somar(foto, p.mudou), []);
}

/** Explica a diferença entre o que o sistema fez e o que o gabarito manda. Lista vazia = igual. */
export function diferencas(esperada: string[], real: string[]): string[] {
  const { saiu, entrou } = comparar(esperada, real);
  return [...saiu.map((l) => `faltou: ${l}`), ...entrou.map((l) => `sobrou: ${l}`)];
}
