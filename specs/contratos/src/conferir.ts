// A conferência das ligações (CT-18): recebe as peças já lidas, não acessa o banco. Erro barra; aviso só mostra.
// É a mesma do motor/nucleo.py. A prova confere que as duas dão a mesma resposta.
import type { Bloco, Funcao, Processo } from "./pecas.ts";
import { PADRAO_REFERENCIA, referencias } from "./pecas.ts";
export class LigacaoQuebrada extends Error {}
const erro = (m: string): never => { throw new LigacaoQuebrada(m); };
export type EstadoFuncao = { estado: "rascunho" | "testada" | "aprovada" | "a_conferir"; definicao: Funcao };
const RESERVADOS = new Set(["recebe", "bloco", "empresa", "de", "entrega", "aprovada", "item", "context"]);

export function conferirProcesso(p: Processo, funcoes: Record<string, EstadoFuncao | undefined>): string[] {
  const ap = p.etapas.map((e) => e.apelido);
  if (new Set(ap).size !== ap.length || ap.some((a) => RESERVADOS.has(a))) erro("apelido repetido ou reservado");
  const saida: Record<string, Record<string, string>> = {}, avisos: string[] = [];
  for (const [i, e] of p.etapas.entries()) {
    for (const r of referencias(e.recebe ?? {})) {
      const a = r.split("."), onde = `${p.nome}/${e.apelido}`;
      if (a[0] === "empresa" || a[0] === "context") continue;
      if (a[0] === "recebe") { if (!p.recebe.some((x) => x.chave === a[1])) erro(`${onde}: o processo não recebe ${a[1]}`); }
      else if (a[0] === "bloco") erro(`${onde}: o processo não enxerga o bloco`);
      else if (!(a[0] in saida)) erro(`${onde}: ${a[0]} não vem antes`);
      else if (!(a[1] in saida[a[0]])) erro(`${onde}: ${a[0]} não entrega ${a[1]}`);
    }
    for (const u of e.funcoes ?? []) {
      const f = funcoes[u.funcao];
      if (!f) { avisos.push(`falta instalar a função ${u.funcao}`); continue; }
      if (f.estado === "a_conferir") avisos.push(`a função ${u.funcao} espera você conferir`);
      else if (f.estado !== "aprovada") erro(`a função ${u.funcao} ainda não foi aprovada`);
      for (const x of f.definicao.precisa ?? []) if (!(e.conexoes?.[x.tipo] ?? []).some((c) => c.conexao === x.conexao && c.acoes.includes(x.acao))) erro(`a função ${u.funcao} precisa de ${x.acao} em ${x.conexao}, que a etapa não liberou`);
    }
    if (e.quem_vem_de) {
      const m = PADRAO_REFERENCIA.exec(e.quem_vem_de), a = m ? m[1].split(".") : [];
      if (a.length !== 2 || a[0] !== "recebe" || !p.recebe.some((x) => x.chave === a[1])) erro(`${p.nome}/${e.apelido}: quem_vem_de precisa apontar para algo que o processo recebe`);
    }
    if (e.recomeca_de) {
      let ini = -1; for (let j = 0; j < i; j++) if (p.etapas[j].ponto) ini = j;
      if (!p.etapas.slice(ini + 1, i).filter((x) => !x.ponto).map((x) => x.apelido).includes(e.recomeca_de)) erro(`${p.nome}/${e.apelido}: recomeca_de aponta para fora do trecho`);
    }
    saida[e.apelido] = Object.fromEntries(e.entrega.map((x) => [x.chave, x.tipo]));
  }
  for (const x of p.entrega ?? []) if (!(x.chave in (saida[x.de ?? ""] ?? {}))) erro(`${p.nome}: a entrega ${x.chave} não sai de ${x.de ?? "None"}`);
  if ((p.resultados ?? ["pronto"]).length > 1 && !p.resultado_de) erro(`${p.nome}: tem mais de um resultado e não diz de onde ele vem`);
  if (p.resultado_de && !(p.resultado_de[1] in (saida[p.resultado_de[0]] ?? {}))) erro(`${p.nome}: resultado_de aponta para algo que não existe`);
  return avisos;
}
export const nomeDaLigacao = (l: Bloco["ligacoes"][number]) => l.id ?? `${l.de}:${l.resultado}:${l.para}`;
const sai = (p: Processo): { chave: string; tipo: string }[] => p.entrega?.length ? p.entrega : p.etapas[p.etapas.length - 1].entrega;
const combina = (d: string, r: string) => d === r || d === "json" || r === "json" || [["texto", "texto_longo", "opcao"], ["arquivo", "link"]].some((g) => g.includes(d) && g.includes(r));
const COMECA = ["termino_inicio", "inicio_inicio"];

export function conferirBloco(f: Bloco, processos: Record<string, Processo | undefined>): string[] {
  if (new Set(f.nos.map((n) => n.id)).size !== f.nos.length || !f.nos.some((n) => n.id === f.comeca_em)) erro("lugar repetido ou começo que não existe");
  const varia = f.nos.find((n) => n.processo_por);
  if (varia?.processo_por) { // o mesmo bloco, com o miolo trocado pelo valor que ele recebe (2.2): cada opção tem de encaixar
    const pp = varia.processo_por, m = PADRAO_REFERENCIA.exec(pp.valor), a = m ? m[1].split(".") : [];
    if (!m || a[0] !== "recebe" || !f.recebe.some((x) => x.chave === a[a.length - 1])) erro(`${varia.id}: o processo só pode vir de algo que o bloco recebe`);
    if (!Object.keys(pp.opcoes).length) erro(`${varia.id}: diga as opções de processo`);
    const av: string[] = [];
    for (const [k, proc] of Object.entries(pp.opcoes).sort()) {
      const g: Bloco = { ...f, nos: f.nos.map((n) => (n.id === varia.id ? { ...n, processo_por: undefined, processo: proc } : n)) };
      try { av.push(...conferirBloco(g, processos)); } catch (e) { erro(`com ${k} (${proc}): ${(e as Error).message}`); }
    }
    return [...new Set(av)];
  }
  const nos: Record<string, Processo> = {};
  for (const n of f.nos) nos[n.id] = processos[n.processo!] ?? erro(`o processo ${n.processo} não existe`);
  const no = Object.fromEntries(f.nos.map((n) => [n.id, n])), comp = Object.fromEntries((f.compartilhado ?? []).map((c) => [c.chave, c])), avisos: string[] = [];
  if (Object.keys(no).length !== f.nos.length || !(f.comeca_em in no)) erro("lugar repetido ou começo que não existe");
  const ids = f.ligacoes.map(nomeDaLigacao); if (new Set(ids).size !== ids.length) erro("ligação repetida");
  for (const l of f.ligacoes) {
    if (!(l.de in no) || !(l.para in no)) erro("ligação para um lugar que não existe");
    const res = nos[l.de].resultados ?? ["pronto"];
    if (l.tipo === "termino_inicio" && !res.includes(l.resultado)) erro(`${l.de} não tem o resultado ${l.resultado}`);
    if (l.folga_dias < 0 && JSON.stringify(l.passa ?? {}).includes("{{de.")) erro(`${nomeDaLigacao(l)}: começa antes de ${l.de} terminar e não pode esperar a entrega dele`);
    if (l.folga_dias < 0 && res.length > 1) erro(`${nomeDaLigacao(l)}: começa antes do fim, quando ainda não há resultado para escolher`);
  }
  for (const x of f.nos) for (const k of ["versao_de", "avalia"] as const) if (x[k] && !(x[k] in no)) erro(`${x.id}: ${k} aponta para um lugar que não existe`);
  for (const [i, p] of Object.entries(nos)) {
    const ent = f.ligacoes.filter((l) => l.para === i && COMECA.includes(l.tipo));
    if (i !== f.comeca_em && !ent.length) erro(`nada começa ${i}`);
    for (const l of ent) for (const [k, v] of Object.entries(l.passa ?? {})) {
      const r = p.recebe.find((x) => x.chave === k); if (!r) { erro(`${i} não recebe ${k}`); continue; }
      const m = typeof v === "string" ? PADRAO_REFERENCIA.exec(v) : null; if (!m) continue;
      const a = m[1].split("."); let tp: string | undefined;
      if (a[0] === "de") {
        if (l.tipo === "inicio_inicio") erro(`${nomeDaLigacao(l)}: começa junto com ${l.de} e não pode esperar a entrega dele`);
        tp = sai(nos[l.de]).find((x) => x.chave === a[1])?.tipo; if (!tp) erro(`${l.de} não entrega ${a[1]}`);
      } else if (a[0] === "bloco") {
        const c = comp[a[1]]; if (!c || !c.le.includes(i)) erro(`${i} não pode ler ${a[1]}`); tp = c.tipo;
      } else if (a[0] === "entrega" || a[0] === "aprovada") {
        if (!(a[1] in no)) erro(`${a[1]} não é um lugar do bloco`);
        tp = [a[1], ...f.nos.filter((x) => x.versao_de === a[1]).map((x) => x.id)].flatMap((z) => sai(nos[z])).find((x) => x.chave === a[2])?.tipo;
        if (!tp) erro(`a peça de ${a[1]} não tem ${a[2]}`);
        if (a[0] === "aprovada" && !f.nos.some((x) => x.avalia === a[1])) erro(`ninguém avalia a peça de ${a[1]}`);
      } else if (a[0] === "recebe") { tp = f.recebe.find((x) => x.chave === a[1])?.tipo; if (!tp) erro(`o bloco não recebe ${a[1]}`); }
      if (tp && no[i].espera === "todos_os_itens") tp = "lista";
      if (tp && !combina(tp, r.tipo)) erro(`encaixe não combina: ${tp} em ${r.tipo} (${i})`);
    }
    if (no[i].espera === "todos") {
      const dono: Record<string, string> = {};
      for (const l of ent) for (const k of Object.keys(l.passa ?? {})) if ((dono[k] ??= l.de) !== l.de) erro(`no encontro ${i}, ${dono[k]} e ${l.de} passam ${k}: qual vale?`);
    }
    for (const r of p.recebe) {
      if (!r.obrigatoria || (r.assunto && i !== f.comeca_em)) continue; // o assunto do bloco vale para todos os processos dele (2.2)
      if (i === f.comeca_em && !f.recebe.some((x) => x.chave === r.chave && x.obrigatoria)) erro(`o bloco não recebe ${r.chave}`);
      if (no[i].espera === "todos") { if (!ent.some((l) => r.chave in (l.passa ?? {}))) erro(`${i} precisa de ${r.chave}`); }
      else for (const l of ent) if (!(r.chave in (l.passa ?? {}))) erro(`${i} precisa de ${r.chave} e ${l.de} não passa`);
    }
  }
  const chega = new Set([f.comeca_em]), frente = [f.comeca_em];
  while (frente.length) { const i = frente.pop()!; for (const l of f.ligacoes) if (l.de === i && COMECA.includes(l.tipo) && !chega.has(l.para)) { chega.add(l.para); frente.push(l.para); } }
  const longe = Object.keys(no).filter((x) => !chega.has(x)).sort(); if (longe.length) erro("nada começa " + longe.join(", "));
  for (const c of Object.values(comp)) for (const g of c.grava) if (!(g in no) || !nos[g].etapas.some((e) => (e.compartilha ?? []).includes(c.chave))) erro(`${g} não compartilha ${c.chave}`);
  const volta = (i: string, cam: string[]): void => {
    if (cam.includes(i)) { const v = cam.slice(cam.indexOf(i)); if (!v.some((j) => nos[j].etapas.some((e) => e.quem === "pessoa"))) avisos.push("volta sem decisão de pessoa: " + [...v, i].join(" > ")); return; }
    for (const l of f.ligacoes) if (l.de === i && COMECA.includes(l.tipo)) volta(l.para, [...cam, i]);
  };
  const r = f.regras;
  if (r) { // o lado de fora do bloco (2.2)
    const saiB = new Set(Object.values(nos).flatMap((q) => sai(q).map((x) => x.chave))), rec = new Set(f.recebe.map((x) => x.chave)), esp = new Set([...(r.precisa_de ?? []).flat(), ...(r.chega_de_outro_assunto ?? [])]), g = r.ao_terminar_grava ?? {};
    const grava = new Set([...(g.fatos ?? []), ...(g.itens ?? []).flatMap((x) => (x.quando_todos_terminarem ? [x.quando_todos_terminarem] : []))]);
    for (const m of esp) if (grava.has(m)) erro(`o bloco espera o fato ${m}, que ele mesmo grava`);
    if (r.os_outros_esperam && !grava.size) erro("o bloco faz os outros itens do pedido esperarem, mas não grava nenhum fato");
    const cq = r.comeca_quando ?? {};
    if (cq.por && !rec.has(cq.por)) erro(`o limite por ${cq.por} usa algo que o bloco não recebe`);
    if (cq.por && !cq.no_maximo_em_andamento) erro("o limite por grupo precisa do número no máximo em andamento");
    for (const [k, v] of Object.entries(r.recebe ?? {})) {
      if (!rec.has(k)) erro(`o bloco não recebe ${k}`);
      const m = typeof v === "string" ? PADRAO_REFERENCIA.exec(v) : null;
      if (!m) continue;
      const a = m[1].split(".");
      if ((a.length === 1 && a[0] === "assunto") || (a[0] === "item" && a.length === 2)) continue;
      if (a[0] !== "fato" || a.length !== 2) erro(`${v} não é de onde o centralizador tira valores`);
      if (!esp.has(a[1])) erro(`${k} lê o fato ${a[1]}, que o bloco não espera`);
    }
    if (r.recebe) for (const x of f.recebe) if (x.obrigatoria && !(x.chave in r.recebe)) erro(`o centralizador não tem de onde tirar ${x.chave}`);
    for (const x of g.itens ?? []) {
      if (x.para_cada && !saiB.has(x.para_cada)) erro(`o bloco não entrega a lista ${x.para_cada}`);
      for (const v of [...Object.values(x.passa ?? {}), ...(x.prazo_final ? [x.prazo_final] : []), ...(x.prioridade ? [x.prioridade] : [])]) {
        const m = typeof v === "string" ? PADRAO_REFERENCIA.exec(v) : null;
        if (!m) continue;
        const a = m[1].split(".");
        if (a[0] === "cada" && a.length <= 2) { if (!x.para_cada) erro(`${v} só vale com para_cada`); }
        else if (a[0] === "de" && a.length === 2) { if (!saiB.has(a[1])) erro(`o bloco não entrega ${a[1]}`); }
        else erro(`${v} não é de onde o item novo tira valores`);
      }
    }
  }
  volta(f.comeca_em, []);
  return [...new Set(avisos)];
}
