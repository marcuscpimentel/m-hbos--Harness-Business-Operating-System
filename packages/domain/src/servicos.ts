// O que toda operação do núcleo recebe de fora, e como ela abre a gravação.
import { JaFeito } from "./erros.ts";
import { type Autor, insistir, Lote } from "./lote.ts";
import type { Banco, GeradorDeId, Relogio } from "./portas.ts";

export type Servicos = { banco: Banco; relogio: Relogio; ids: GeradorDeId };

/** Quem pede, e a chave do pedido, quando ele pode chegar duas vezes. */
export type Chamada = { autor: Autor; chave?: string };

export function abrirLote(s: Servicos, c: Chamada): Lote {
  const lote = new Lote(s, c.autor, c.chave);
  return c.chave === undefined ? lote : lote.soUmaVez();
}

/**
 * Roda uma operação inteira, e de novo se alguém mudou algo no meio.
 * Um pedido que já foi feito responde JaFeito: o que mudou depois dele não pode virar um erro novo.
 */
export async function operar<R>(s: Servicos, c: Chamada, passo: () => Promise<R>): Promise<R> {
  try {
    return await insistir(passo);
  } catch (e) {
    if (c.chave === undefined || e instanceof JaFeito) throw e;
    const busca = { tabela: "evento_historico", onde: { correlacao: c.chave }, limite: 1 } as const;
    const [feito] = await s.banco.buscar(busca).catch(() => [[]]);
    throw feito.length ? new JaFeito(c.chave) : e;
  }
}
