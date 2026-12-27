// Os dados dos esquemas (CT-46, CT-47). O motor não conhece cliente, proposta ou qualquer tabela de negócio: o contrato de cada
// tabela é montado na hora, da definição que está no banco da empresa. Substitui as 118 operações escritas tabela por tabela.
import * as z from "zod";
import type { TabelaEsquema } from "./pecas.ts";
import { Booleano, Data, DataHora, Decimal, Dinheiro, Id, Inteiro, Url } from "./tipos.ts";
export type Quem = "pessoa" | "agente" | "json" | "efeito" | "sistema";
type Campo = TabelaEsquema["campos"][number];
/** O nome do campo no banco: referência e arquivo terminam em _id; registro são dois campos. */
export const colunas = (c: Campo): string[] => c.tipo === "referencia" || c.tipo === "arquivo" ? [`${c.nome}_id`] : c.tipo === "registro" ? [`${c.nome}_tabela`, `${c.nome}_registro`] : [c.nome];
function tipoDoCampo(c: Campo): z.ZodType {
  switch (c.tipo) {
    case "texto": case "texto_longo": return z.string(); case "lista": return z.string().min(1); case "inteiro": return Inteiro; case "decimal": return Decimal; case "dinheiro": return Dinheiro; case "sim_nao": return Booleano;
    case "data": return Data; case "data_hora": return DataHora; case "opcao": return z.enum(c.opcoes as [string, ...string[]]); case "link": return Url; case "arquivo": case "referencia": return Id; case "registro": return z.string().min(1); case "json": return z.json();
  }
}
const visiveis = (t: TabelaEsquema) => t.campos.filter((c) => !c.escondido && !t.quem_muda?.so_acao?.includes(c.nome));
const forma = (t: TabelaEsquema, tudoOpcional: boolean) => Object.fromEntries(visiveis(t).flatMap((c) => colunas(c).map((k) => {
  const s = tipoDoCampo(c).describe(c.ajuda ?? c.rotulo ?? c.nome); return [k, tudoOpcional ? s.nullable().optional() : c.obrigatorio ? s : s.nullable().optional()];
})));
/** O que entra para criar um registro: os campos visíveis; só os obrigatórios precisam vir. */
export const entradaCriar = (t: TabelaEsquema) => z.strictObject(forma(t, false));
/** O que entra para alterar: só o que muda. O id e a versão lida vão ao lado (L-06). */
export const entradaAlterar = (t: TabelaEsquema) => z.strictObject(forma(t, true)).refine((x) => Object.keys(x).length > 0, "Diga pelo menos um campo para mudar");
const campoDaColuna = (t: TabelaEsquema, col: string) => t.campos.find((c) => colunas(c).includes(col))?.nome ?? col;

export type Tratamento = { trata: "direto" | "vira_sugestao" } | { trata: "barrada"; motivo: string };
/** Quem pode fazer o quê com um registro de esquema (CT-46). Você faz na hora. O agente propõe, menos no que a tabela libera ou
 * proíbe. Excluir pelo agente é sempre sugestão. Uma tabela sensível só é gravada por efeito depois do ponto. */
export function tratarDados(t: TabelaEsquema, acao: "criar" | "alterar" | "excluir", quem: Quem, cols: readonly string[] = [], efeito?: { quando?: string }): Tratamento {
  const q = t.quem_muda ?? {}, campos = [...new Set(cols.map((c) => campoDaColuna(t, c)))];
  if (quem === "sistema") return { trata: "direto" };
  const daAcao = campos.filter((c) => q.so_acao?.includes(c)); if (daAcao.length) return { trata: "barrada", motivo: `${daAcao.join(", ")} de ${t.nome} só muda por uma ação com nome` };
  if (quem === "pessoa") return { trata: "direto" };
  if (quem === "efeito") return q.sensivel && efeito?.quando !== "depois_do_ponto" ? { trata: "barrada", motivo: `${t.nome} só é gravada por efeito depois do ponto: você aprova antes` } : { trata: "direto" };
  if (quem === "json") return { trata: "vira_sugestao" };
  const seus = campos.filter((c) => q.so_pessoa?.includes(c)); if (acao !== "excluir" && seus.length) return { trata: "barrada", motivo: `O agente não muda ${seus.join(", ")} de ${t.nome}: é com você` };
  if (acao === "excluir") return { trata: "vira_sugestao" };
  if (q.agente_direto === true) return { trata: "direto" };
  if (acao === "alterar" && Array.isArray(q.agente_direto) && campos.length && campos.every((c) => (q.agente_direto as string[]).includes(c))) return { trata: "direto" };
  return { trata: "vira_sugestao" };
}
/** O que sai para o agente: sem os campos sigilosos, sem os escondidos. */
export function limparParaOAgente(t: TabelaEsquema, r: Record<string, unknown>): Record<string, unknown> {
  const fora = new Set(t.campos.filter((c) => c.sigiloso || c.escondido).flatMap(colunas)); return Object.fromEntries(Object.entries(r).filter(([k]) => !fora.has(k)));
}
