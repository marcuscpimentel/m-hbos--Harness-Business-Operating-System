// Conferência das ligações de Modelos de Tarefa, Modelos de Processo e Processos Aplicados (fase 2, etapa 2; CT-18).
// Funções puras: recebem os registros já lidos (o núcleo, a API ou o editor buscam no banco e passam aqui) e devolvem
// erros (barram a gravação) e avisos (mostrados, não barram). Nenhuma função acessa banco (D-036).
import * as z from "zod";
import {
  type ItemSequencia, type TipoValor, ItemPonto, PADRAO_REFERENCIA, VALOR_POR_OPERACAO, conferirSequencia, referenciasDoTexto, referenciasDoValor,
  saidaDaReferencia, tiposCombinam, trechos, valorCombinaComTipo,
} from "./processos.ts";
import { conferirEfeito } from "./catalogo.ts";
import type { Ajuste, PontoAncoragem, ProcessoAplicado, ResultadoTeste, Tarefa, VersaoModeloProcesso, VersaoModeloTarefa } from "./entidades.ts";

export type Resultado = { erros: string[]; avisos: string[] };
type Campo = { chave: string; tipo: TipoValor; ref?: string };
type Testes = NonNullable<z.infer<typeof ItemPonto>["testes"]>;

/** As raízes que um Modelo de Tarefa pode citar além das próprias entradas e saídas (CT-16). */
export const CONTEXTO_DA_TAREFA = { processo: ["id", "dono_id", "projeto_id", "area_id"], tarefa: ["id"] } as const;
const TIPOS_QUE_ACEITAM_TEXTO_MONTADO: TipoValor[] = ["texto", "texto_longo", "link", "json"];

// ---------------------------------------------------------------- Modelo de Tarefa
/** Confere uma versão de Modelo de Tarefa por dentro; com `ferramentas`, confere também a lista de ferramentas da versão. */
export function conferirVersaoTarefa(v: VersaoModeloTarefa, ferramentas?: string[]): Resultado {
  const erros: string[] = [], avisos: string[] = [];
  const entradas = new Map(v.entradas.map((e) => [e.chave, e]));
  const saidas = new Map(v.saidas.map((s) => [s.chave, s]));
  for (const k of entradas.keys()) if (saidas.has(k)) erros.push(`a chave ${k} é entrada e saída ao mesmo tempo`);
  const proprias = new Set([...entradas.keys(), ...saidas.keys()]);

  const produzidas = new Set<string>();
  v.passos.forEach((p, i) => {
    const onde = `passo ${i + 1} (${p.nome})`;
    for (const k of p.produz ?? []) saidas.has(k) ? produzidas.add(k) : erros.push(`${onde}: produz ${k}, que não é saída da tarefa`);
    for (const k of p.copiar ?? []) if (!entradas.has(k)) erros.push(`${onde}: copia ${k}, que não é entrada da tarefa`);
    for (const texto of [p.instrucoes_pessoa, p.instrucoes_ia]) {
      if (!texto) continue;
      const { refs, malformadas } = referenciasDoTexto(texto);
      for (const m of malformadas) erros.push(`${onde}: referência malformada ${m}`);
      for (const r of refs) if (!proprias.has(r)) erros.push(`${onde}: as instruções citam {{${r}}}, que não é entrada nem saída da tarefa`);
    }
    if (v.apta_para_ia && !p.instrucoes_ia) erros.push(`${onde}: a tarefa é apta para IA, mas o passo não tem instruções para a IA`);
  });
  if (v.passos.length) for (const k of saidas.keys()) if (!produzidas.has(k)) erros.push(`a saída ${k} não é produzida por nenhum passo`);
  if (v.modo_padrao === "ia" && !v.apta_para_ia) erros.push("o modo padrão é IA, mas a tarefa não é apta para IA");

  (v.efeitos ?? []).forEach((ef, i) => {
    const onde = `efeito ${i + 1} (${ef.op})`;
    let comItem = false;
    if (ef.para_cada) {
      const k = ef.para_cada.slice(2, -2);
      const c = entradas.get(k) ?? saidas.get(k);
      if (!c) erros.push(`${onde}: para_cada cita {{${k}}}, que não é entrada nem saída da tarefa`);
      else if (c.tipo !== "lista") erros.push(`${onde}: para_cada precisa de uma lista, e {{${k}}} é ${c.tipo}`);
      else comItem = true;
    }
    for (const { onde: campo, ref } of referenciasDoValor(ef.dados)) {
      const [raiz, ...resto] = ref.split(".");
      if (raiz === "item") { if (!comItem) erros.push(`${onde}.${campo}: {{${ref}}} só vale com para_cada`); continue; }
      if (raiz in CONTEXTO_DA_TAREFA) {
        const ok = (CONTEXTO_DA_TAREFA as Record<string, readonly string[]>)[raiz];
        if (resto.length !== 1 || !ok.includes(resto[0])) erros.push(`${onde}.${campo}: {{${ref}}}: de ${raiz} só vale ${ok.join(", ")}`);
        continue;
      }
      if (!proprias.has(raiz)) erros.push(`${onde}.${campo}: {{${ref}}} não é entrada nem saída da tarefa`);
    }
    erros.push(...conferirEfeito(ef, onde));  // a operação do catálogo (etapa 3, CT-33)
  });

  if (ferramentas) {
    const nosPassos = new Set(v.passos.map((p) => p.ferramenta_id).filter(Boolean) as string[]);
    const lista = new Set(ferramentas);
    for (const f of nosPassos) if (!lista.has(f)) erros.push(`a ferramenta ${f} está nos passos e falta na lista de ferramentas da versão`);
    for (const f of lista) if (!nosPassos.has(f) && v.passos.length) erros.push(`a ferramenta ${f} está na lista da versão e em nenhum passo`);
  }
  return { erros, avisos };
}

// ---------------------------------------------------------------- Modelo de Processo
export type ContextoProcesso = {
  /** Todas as versões de Modelo de Tarefa (a atual e o histórico), pelo id da versão. */
  versoesTarefa: Map<string, VersaoModeloTarefa>;
  /** A versão atual de cada Modelo de Tarefa, pelo id do modelo: é a que um Modelo de Processo usa (Q-088). */
  versaoAtualTarefa: Map<string, VersaoModeloTarefa>;
  /** As fontes de dados registradas: chave → caminhos que ela sabe resolver. */
  fontes: Map<string, string[]>;
  /** A cópia de consulta da sequência (tabela versao_processo_sequencia), se houver. */
  sequenciaTabela?: { ordem: number; tipo: string; apelido: string; modelo_tarefa_id: string | null }[];
  /** As fontes ligadas à versão (tabela versao_processo_fonte), pela chave da fonte. */
  fontesTabela?: string[];
};

type ItemTarefaQualquer = Extract<ItemSequencia, { tipo: "tarefa" }>;
/** A definição da tarefa: na cópia congelada, a versão usada; no modelo, a versão atual do Modelo de Tarefa (Q-088). */
export function definicaoDaTarefa(it: ItemTarefaQualquer, ctx: Pick<ContextoProcesso, "versoesTarefa" | "versaoAtualTarefa">): VersaoModeloTarefa | undefined {
  return "versao_modelo_tarefa_id" in it ? ctx.versoesTarefa.get(it.versao_modelo_tarefa_id) : ctx.versaoAtualTarefa.get(it.modelo_tarefa_id);
}

/** Confere uma referência dentro do processo e devolve o campo que ela aponta: tipo e tabela (ou null: fontes não têm tipo, CT-24). */
function tipoDaReferencia(ref: string, seq: ItemSequencia[], params: Map<string, Campo>, ctx: ContextoProcesso,
  erros: string[], onde: string, fontesUsadas: Set<string>): Campo | null {
  const [raiz, ...resto] = ref.split(".");
  const item = seq.find((x) => x.apelido === raiz);
  if (item) {
    const s = saidaDaReferencia(ref);
    if (!s || item.tipo !== "tarefa") return null; // forma errada: já barrada pela sequência
    const vt = definicaoDaTarefa(item, ctx);
    const saida = vt?.saidas.find((x) => x.chave === s.chave);
    if (vt && !saida) erros.push(`${onde}: {{${ref}}}: ${raiz} não tem a saída ${s.chave} (tem: ${vt.saidas.map((x) => x.chave).join(", ") || "nenhuma"})`);
    return (saida as Campo | undefined) ?? null;
  }
  if (raiz === "parametros") {
    const p = params.get(resto[0]);
    if (resto.length !== 1) erros.push(`${onde}: {{${ref}}} precisa ser {{parametros.chave}}`);
    else if (!p) erros.push(`${onde}: {{${ref}}}: o processo não tem o parâmetro ${resto[0]}`);
    return p ?? null;
  }
  const caminhos = ctx.fontes.get(raiz);
  if (!caminhos) { erros.push(`${onde}: {{${ref}}}: ${raiz} não é tarefa anterior, parâmetro nem fonte de dados registrada`); return null; }
  fontesUsadas.add(raiz);
  const caminho = resto.join(".");
  if (!caminho) erros.push(`${onde}: {{${ref}}}: falta o caminho dentro da fonte ${raiz}`);
  else if (!caminhos.includes(caminho)) erros.push(`${onde}: {{${ref}}}: a fonte ${raiz} não sabe resolver ${caminho}`);
  return null;
}

/** Confere uma versão de Modelo de Processo contra as versões de tarefa e as fontes. A sequência por dentro já foi conferida pelo esquema. */
export function conferirVersaoProcesso(v: VersaoModeloProcesso, ctx: ContextoProcesso): Resultado {
  const erros: string[] = [], avisos: string[] = [];
  const seq = v.sequencia as ItemSequencia[];
  const params = new Map((v.parametros ?? []).map((p) => [p.chave, p as Campo]));
  const fontesUsadas = new Set<string>();
  const parametrosUsados = new Set<string>();
  for (const it of seq) if (ctx.fontes.has(it.apelido)) erros.push(`${it.apelido}: o apelido é igual ao nome de uma fonte de dados`);
  // processos ligados (D-049): um processo não nasce ligado a ele mesmo; os parâmetros só citam os parâmetros deste
  for (const l of (v.processos_ligados ?? []) as { modelo_processo_id: string; parametros?: Record<string, unknown> }[]) {
    if (l.modelo_processo_id === v.modelo_id) erros.push(`processos_ligados: o processo não pode nascer ligado a ele mesmo`);
    for (const { ref } of referenciasDoValor(l.parametros ?? {}))
      if (ref.split(".")[0] !== "parametros" || !params.has(ref.split(".")[1] ?? "")) erros.push(`processos_ligados: {{${ref}}} precisa ser um parâmetro deste processo`);
  }

  for (const it of seq) {
    if (it.tipo !== "tarefa") continue;
    const vt = definicaoDaTarefa(it, ctx);
    if (!vt) { erros.push(`${it.apelido}: o Modelo de Tarefa ${it.modelo_tarefa_id} não existe ou não tem versão atual`); continue; }
    if (vt.modelo_id !== it.modelo_tarefa_id) erros.push(`${it.apelido}: a versão ${vt.id} não é do Modelo de Tarefa ${it.modelo_tarefa_id}`);
    if (it.modo === "ia" && !vt.apta_para_ia) erros.push(`${it.apelido}: modo IA, mas a tarefa não é apta para IA`);
    const entradas = new Map(vt.entradas.map((e) => [e.chave, e]));
    for (const [chave, valor] of Object.entries(it.ligacoes ?? {})) {
      const onde = `${it.apelido}.ligacoes.${chave}`;
      const ent = entradas.get(chave);
      if (!ent) { erros.push(`${onde}: a tarefa não tem a entrada ${chave}`); continue; }
      const refs = referenciasDoValor(valor);
      for (const { ref } of refs) if (ref.startsWith("parametros.")) parametrosUsados.add(ref.split(".")[1]);
      if (!refs.length) {
        if (!valorCombinaComTipo(valor, ent.tipo)) erros.push(`${onde}: o valor fixo não é do tipo ${ent.tipo}`);
        continue;
      }
      const inteira = typeof valor === "string" && PADRAO_REFERENCIA.test(valor);
      for (const { ref } of refs) {
        const de = tipoDaReferencia(ref, seq, params, ctx, erros, onde, fontesUsadas);
        if (inteira && de && !tiposCombinam(de.tipo, ent.tipo)) erros.push(`${onde}: {{${ref}}} é ${de.tipo}, e a entrada é ${ent.tipo}`);
        else if (inteira && de?.tipo === "referencia" && ent.tipo === "referencia" && de.ref !== ent.ref)
          erros.push(`${onde}: {{${ref}}} é um registro de ${de.ref}, e a entrada pede um de ${ent.ref}`);
      }
      if (!inteira && !TIPOS_QUE_ACEITAM_TEXTO_MONTADO.includes(ent.tipo)) erros.push(`${onde}: texto montado com referências só vale para entrada de texto ou link; ${chave} é ${ent.tipo}`);
    }
    if ((vt.efeitos ?? []).some((ef) => ef.quando === "depois_do_ponto") && !seq.slice(seq.indexOf(it) + 1).some((x) => x.tipo === "ponto"))
      erros.push(`${it.apelido}: a tarefa tem efeito "depois do ponto", mas não há ponto depois dela`);
    for (const e of vt.entradas) if (e.obrigatoria && !(e.chave in (it.ligacoes ?? {})))
      avisos.push(`${it.apelido}: a entrada obrigatória ${e.chave} não tem ligação; será preenchida à mão`);
  }

  // testes: o alvo existe, e os valores que citam fontes ou parâmetros também
  const tr = trechos(seq);
  for (const it of seq) {
    if (it.tipo !== "ponto" || !it.testes) continue;
    for (const h of it.testes.hooks) for (const c of h.checagens) {
      const onde = `${it.apelido}.testes.${h.nome}`;
      tipoDaReferencia(c.alvo.slice(2, -2), seq, params, ctx, erros, onde, fontesUsadas);
      for (const { ref } of referenciasDoValor(c.valores ?? {})) tipoDaReferencia(ref, seq, params, ctx, erros, onde, fontesUsadas);
    }
    avisos.push(...avisoForaDoHook(it.apelido, it.testes, tr.get(it.apelido) ?? [], seq));
  }

  // um parâmetro do tipo referencia também é usado quando uma fonte da mesma tabela é citada: é por ele que a fonte acha o registro
  for (const [k, p] of params) if (!parametrosUsados.has(k) && !(p.tipo === "referencia" && fontesUsadas.has(p.ref ?? "")))
    avisos.push(`o parâmetro ${k} não é usado em nenhuma ligação`);
  if (ctx.sequenciaTabela) {
    const esperado = seq.map((it, i) => `${i + 1} ${it.tipo} ${it.apelido} ${it.tipo === "tarefa" ? it.modelo_tarefa_id : "-"}`);
    const tabela = [...ctx.sequenciaTabela].sort((a, b) => a.ordem - b.ordem).map((r) => `${r.ordem} ${r.tipo} ${r.apelido} ${r.modelo_tarefa_id ?? "-"}`);
    if (esperado.join("|") !== tabela.join("|")) erros.push(`a cópia de consulta da sequência (versao_processo_sequencia) não bate com o JSON: ${tabela.join(", ")} × ${esperado.join(", ")}`);
  }
  if (ctx.fontesTabela) {
    const t = [...new Set(ctx.fontesTabela)].sort().join(", "), u = [...fontesUsadas].sort().join(", ");
    if (t !== u) erros.push(`as fontes ligadas à versão (versao_processo_fonte: ${t || "nenhuma"}) não são as citadas na sequência (${u || "nenhuma"})`);
  }
  return { erros, avisos };
}

/** Ao salvar uma versão nova de um Modelo de Tarefa: confere cada Modelo de Processo (na versão atual) que usa a tarefa, como se a
 * versão nova já fosse a atual. Um erro aqui barra a gravação e diz qual processo e qual ligação quebrariam (Q-088). */
export function conferirMudancaDeTarefa(nova: VersaoModeloTarefa, processosAtuais: VersaoModeloProcesso[], ctx: ContextoProcesso): Resultado {
  const erros: string[] = [], avisos: string[] = [];
  const comNova = { ...ctx, sequenciaTabela: undefined, fontesTabela: undefined,
    versaoAtualTarefa: new Map([...ctx.versaoAtualTarefa, [nova.modelo_id, nova]]) };
  for (const p of processosAtuais) {
    if (!(p.sequencia as ItemSequencia[]).some((it) => it.tipo === "tarefa" && it.modelo_tarefa_id === nova.modelo_id)) continue;
    const antes = new Set(conferirVersaoProcesso(p, { ...comNova, versaoAtualTarefa: ctx.versaoAtualTarefa }).erros);
    for (const e of conferirVersaoProcesso(p, comNova).erros) if (!antes.has(e)) erros.push(`processo ${p.modelo_id} (versão ${p.numero}): ${e}`);
  }
  return { erros, avisos };
}

/** Aviso do §3b: uma tarefa do trecho usa a saída de uma tarefa abrangida por um hook, mas ficou fora dele. */
function avisoForaDoHook(ponto: string, testes: Testes, trecho: string[], seq: ItemSequencia[]): string[] {
  const avisos: string[] = [];
  for (const h of testes.hooks) for (const t of trecho) {
    if (h.abrange.includes(t)) continue;
    const it = seq.find((x) => x.apelido === t);
    if (it?.tipo !== "tarefa") continue;
    const usa = referenciasDoValor(it.ligacoes ?? {}).map((r) => r.ref.split(".")[0]).filter((r) => h.abrange.includes(r));
    if (usa.length) avisos.push(`${ponto}.testes.${h.nome}: ${t} usa a saída de ${[...new Set(usa)].join(", ")}, mas ficou fora do hook`);
  }
  return avisos;
}

// ---------------------------------------------------------------- Valores de parâmetros (processo aplicado, rotina, gatilho)
/** Confere valores de parâmetros contra a definição do processo: os obrigatórios estão lá, não há chave estranha e o tipo bate. */
export function conferirValoresParametros(valores: Record<string, unknown> | null | undefined, defs: Campo[] & { obrigatoria?: boolean; padrao?: unknown }[] | null | undefined, onde: string): string[] {
  const erros: string[] = [];
  const d = new Map((defs ?? []).map((p) => [p.chave, p as Campo & { obrigatoria: boolean; padrao?: unknown }]));
  for (const [k, v] of Object.entries(valores ?? {})) {
    const p = d.get(k);
    if (!p) erros.push(`${onde}: o processo não tem o parâmetro ${k}`);
    else if (v !== null && !valorCombinaComTipo(v, p.tipo)) erros.push(`${onde}: o parâmetro ${k} não é do tipo ${p.tipo}`);
  }
  for (const p of d.values()) if (p.obrigatoria && p.padrao === undefined && (valores ?? {})[p.chave] == null) erros.push(`${onde}: falta o parâmetro obrigatório ${p.chave}`);
  return erros;
}

// ---------------------------------------------------------------- Processo aplicado
/** A estrutura efetiva: a cópia congelada mais os ajustes, na ordem (MODELO_PROCESSOS §3). */
export function aplicarAjustes(snapshot: ItemSequencia[], ajustes: Pick<Ajuste, "operacao" | "alvo" | "valor">[]): { estrutura: ItemSequencia[]; erros: string[] } {
  const est: ItemSequencia[] = structuredClone(snapshot);
  const erros: string[] = [];
  for (const a of ajustes) {
    const onde = `ajuste ${a.operacao} em ${a.alvo}`;
    const r = VALOR_POR_OPERACAO[a.operacao].safeParse(a.valor ?? null);
    if (!r.success) { erros.push(`${onde}: valor fora do formato da operação`); continue; }
    if (a.alvo === "processo") continue; // vale para o processo inteiro (ex.: tipo de prazo)
    const i = est.findIndex((x) => x.apelido === a.alvo);
    const v = r.data as any;
    if (a.operacao === "adicionar") {
      if (i >= 0) { erros.push(`${onde}: já existe ${a.alvo}`); continue; }
      const depois = v.depois_de === null ? -1 : est.findIndex((x) => x.apelido === v.depois_de);
      if (v.depois_de !== null && depois < 0) { erros.push(`${onde}: ${v.depois_de} não existe`); continue; }
      est.splice(depois + 1, 0, v.item);
      continue;
    }
    if (i < 0) { erros.push(`${onde}: ${a.alvo} não existe no processo`); continue; }
    const it = est[i];
    const so = (tipo: ItemSequencia["tipo"]) => it.tipo === tipo || (erros.push(`${onde}: só vale para ${tipo}`), false);
    switch (a.operacao) {
      case "remover": est.splice(i, 1); break;
      case "alterar_modo": if (so("tarefa") && it.tipo === "tarefa") it.modo = v.modo; break;
      case "desativar_skills": if (so("tarefa") && it.tipo === "tarefa") it.usa_skills = false; break;
      case "liberar_ponto": so("ponto"); break;
      case "alterar_testes": if (so("ponto") && it.tipo === "ponto") { if (v.testes) it.testes = v.testes; else delete it.testes; } break;
      case "alterar_prazo":
        if ("duracao_dias" in v && so("tarefa") && it.tipo === "tarefa") it.duracao_dias = v.duracao_dias;
        if ("prazo_validacao_dias" in v && so("ponto") && it.tipo === "ponto") {
          if (v.prazo_validacao_dias === null) delete it.prazo_validacao_dias; else it.prazo_validacao_dias = v.prazo_validacao_dias;
        }
        break;
      case "alterar_contexto": if (so("tarefa") && it.tipo === "tarefa") it.contexto = v.contexto; break;
      case "alterar_modelo_ia": if (so("tarefa") && it.tipo === "tarefa") { if (v.modelo_ia === null) delete it.modelo_ia; else it.modelo_ia = v.modelo_ia; } break;
      case "alterar_tentativas_ia": if (so("tarefa") && it.tipo === "tarefa") it.tentativas_ia = v.tentativas_ia; break;
    }
  }
  return { estrutura: est, erros };
}

export type ContextoAplicado = {
  versao: VersaoModeloProcesso;
  /** As versões do mesmo Modelo de Processo (para conferir que a aplicada era a atual na aplicação). */
  versoesDoProcesso?: VersaoModeloProcesso[];
  versoesTarefa: Map<string, VersaoModeloTarefa>;
  ajustes: Ajuste[];
  tarefas: Tarefa[];
  pontos: PontoAncoragem[];
  resultadosTeste: ResultadoTeste[];
  /** As fontes de dados registradas (para conferir a estrutura depois dos ajustes). */
  fontes: Map<string, string[]>;
  /** O id do ator "sistema": quem libera um ponto pelos testes (D-042). */
  atorSistema: string;
};

const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Confere um processo aplicado: a cópia congelada, os parâmetros, os ajustes, as tarefas, os pontos e os testes. */
export function conferirProcessoAplicado(pa: ProcessoAplicado, ctx: ContextoAplicado): Resultado {
  const erros: string[] = [], avisos: string[] = [];
  // a cópia congelada é a sequência da versão, mais a versão usada de cada tarefa: a atual no momento da aplicação (Q-088)
  const snap = pa.snapshot as ItemSequencia[];
  const semVersao = snap.map((it) => { if (it.tipo !== "tarefa" || !("versao_modelo_tarefa_id" in it)) return it; const { versao_modelo_tarefa_id: _, ...resto } = it; return resto; });
  if (!igual(semVersao, ctx.versao.sequencia)) erros.push("a cópia congelada não é igual à sequência da versão aplicada");
  const atualEm = <T extends { publicada_em: string; numero: number }>(lista: T[]) =>
    lista.filter((v) => v.publicada_em <= pa.criado_em).sort((a, b) => b.numero - a.numero)[0];
  if (ctx.versoesDoProcesso) {
    const atual = atualEm(ctx.versoesDoProcesso);
    if (atual && atual.id !== ctx.versao.id) erros.push(`aplicou a versão ${ctx.versao.numero} do processo, mas a atual na aplicação era a ${atual.numero}`);
  }
  const todas = [...ctx.versoesTarefa.values()];
  for (const it of snap) {
    if (it.tipo !== "tarefa") continue;
    if (!("versao_modelo_tarefa_id" in it)) { erros.push(`${it.apelido}: a cópia congelada não guarda a versão usada da tarefa`); continue; }
    const vt = ctx.versoesTarefa.get(it.versao_modelo_tarefa_id);
    if (!vt) { erros.push(`${it.apelido}: a versão ${it.versao_modelo_tarefa_id} não existe`); continue; }
    if (vt.modelo_id !== it.modelo_tarefa_id) { erros.push(`${it.apelido}: a versão ${vt.id} não é do Modelo de Tarefa ${it.modelo_tarefa_id}`); continue; }
    const atual = atualEm(todas.filter((v) => v.modelo_id === it.modelo_tarefa_id));
    if (atual && atual.id !== vt.id) erros.push(`${it.apelido}: usa a versão ${vt.numero} da tarefa, mas a atual na aplicação era a ${atual.numero}`);
  }
  erros.push(...conferirValoresParametros(pa.parametros as Record<string, unknown>, ctx.versao.parametros as any, "parâmetros"));
  const ajustes = [...ctx.ajustes].sort((a, b) => a.criado_em.localeCompare(b.criado_em));
  const { estrutura, erros: ea } = aplicarAjustes(snap, ajustes);
  erros.push(...ea);
  // a estrutura efetiva continua uma sequência válida (um "adicionar" ou um "remover" pode quebrar ligações e trechos)
  if (ajustes.length) erros.push(...[...conferirSequencia(estrutura), ...conferirVersaoProcesso({ ...ctx.versao, sequencia: estrutura },
    { versoesTarefa: ctx.versoesTarefa, versaoAtualTarefa: new Map(), fontes: ctx.fontes }).erros].map((e) => `depois dos ajustes: ${e}`));
  const tr = trechos(estrutura);
  for (const it of estrutura) if (it.tipo === "ponto" && it.testes) avisos.push(...avisoForaDoHook(it.apelido, it.testes, tr.get(it.apelido) ?? [], estrutura));

  // tarefas e pontos em uso batem com a estrutura efetiva
  const posicao = new Map(estrutura.map((it, i) => [it.apelido, i + 1]));
  const tarefasEf = new Map(estrutura.filter((x) => x.tipo === "tarefa").map((x) => [x.apelido, x]));
  const pontosEf = new Map(estrutura.filter((x) => x.tipo === "ponto").map((x) => [x.apelido, x]));
  for (const t of ctx.tarefas) {
    const it = tarefasEf.get(t.apelido ?? "");
    if (!it || it.tipo !== "tarefa") { erros.push(`tarefa ${t.id}: o apelido ${t.apelido} não está no processo`); continue; }
    const usada = "versao_modelo_tarefa_id" in it ? it.versao_modelo_tarefa_id : undefined;
    if (t.versao_modelo_id !== usada) erros.push(`tarefa ${t.apelido}: a versão ${t.versao_modelo_id} não é a da cópia congelada (${usada})`);
    if (t.posicao !== posicao.get(it.apelido)) erros.push(`tarefa ${t.apelido}: posição ${t.posicao}, e no processo é ${posicao.get(it.apelido)}`);
    const vt = ctx.versoesTarefa.get(t.versao_modelo_id);
    if (!vt) continue;
    const ent = new Map(vt.entradas.map((e) => [e.chave, e])), sai = new Map(vt.saidas.map((s) => [s.chave, s]));
    for (const [k, v] of Object.entries(t.entradas_resolvidas ?? {})) {
      const e = ent.get(k);
      if (!e) erros.push(`tarefa ${t.apelido}: entrada resolvida ${k} não é entrada da tarefa`);
      else if (v !== null && !valorCombinaComTipo(v, e.tipo)) erros.push(`tarefa ${t.apelido}: a entrada resolvida ${k} não é do tipo ${e.tipo}`);
    }
    for (const [k, v] of Object.entries(t.saidas ?? {})) {
      const x = sai.get(k);
      if (!x) erros.push(`tarefa ${t.apelido}: saída ${k} não é saída da tarefa`);
      else if (v !== null && !valorCombinaComTipo(v, x.tipo)) erros.push(`tarefa ${t.apelido}: a saída ${k} não é do tipo ${x.tipo}`);
    }
    if (t.entrada_faltando && !ent.has(t.entrada_faltando.chave)) erros.push(`tarefa ${t.apelido}: a entrada que falta (${t.entrada_faltando.chave}) não é entrada da tarefa`);
    if (t.modo === "ia" && !vt.apta_para_ia) erros.push(`tarefa ${t.apelido}: modo IA, mas a tarefa não é apta para IA`);
    // contexto, modelo e tentativas efetivos: os do processo (com os ajustes) ou, sem eles, os do Modelo de Tarefa (D-051, D-054)
    const ctxEf = it.contexto ?? { tipo: vt.contexto_padrao };
    const ctxT = t.contexto ?? { tipo: "novo" };
    if (ctxEf.tipo !== ctxT.tipo || !igual(ctxEf.incluir ?? [], ctxT.incluir ?? [])) erros.push(`tarefa ${t.apelido}: o contexto não é o efetivo do processo (${JSON.stringify(ctxEf)})`);
    if ((t.modelo_ia ?? null) !== (it.modelo_ia ?? vt.modelo_ia ?? null)) erros.push(`tarefa ${t.apelido}: o modelo de IA não é o efetivo do processo (${it.modelo_ia ?? vt.modelo_ia ?? "padrão da ferramenta"})`);
    const tentEf = it.tentativas_ia ?? vt.tentativas_ia;
    if (t.tentativas_ia !== tentEf) erros.push(`tarefa ${t.apelido}: ${t.tentativas_ia} tentativas da IA, e o efetivo do processo é ${tentEf}`);
    if (t.tentativas_ia_usadas > t.tentativas_ia) erros.push(`tarefa ${t.apelido}: usou ${t.tentativas_ia_usadas} tentativas da IA, mais que as ${t.tentativas_ia} permitidas`);
  }
  for (const a of tarefasEf.keys()) if (!ctx.tarefas.some((t) => t.apelido === a)) erros.push(`a tarefa ${a} do processo não existe em uso`);

  for (const p of ctx.pontos) {
    const it = pontosEf.get(p.apelido);
    if (!it || it.tipo !== "ponto") { erros.push(`ponto ${p.id}: o apelido ${p.apelido} não está no processo`); continue; }
    if (p.nome !== it.nome) erros.push(`ponto ${p.apelido}: o nome "${p.nome}" não é o do processo ("${it.nome}")`);
    if (p.posicao !== posicao.get(it.apelido)) erros.push(`ponto ${p.apelido}: posição ${p.posicao}, e no processo é ${posicao.get(it.apelido)}`);
    if (p.foco && !igual(p.foco, it.foco ?? [])) erros.push(`ponto ${p.apelido}: o foco não é o do processo`);
    const res = ctx.resultadosTeste.filter((r) => r.ponto_id === p.id);
    const acomp = p.acompanhamento_testes ?? [];
    if (!it.testes) {
      if (acomp.length || res.length) erros.push(`ponto ${p.apelido}: tem acompanhamento ou resultado de testes, mas não tem testes`);
      if (p.estado === "aprovado" && p.liberado_por_id === ctx.atorSistema) erros.push(`ponto ${p.apelido}: liberado pelo sistema sem testes`);
      continue;
    }
    const hooks = new Map(it.testes.hooks.map((h) => [h.nome, h]));
    for (const a of acomp) {
      const h = hooks.get(a.hook);
      if (!h) { erros.push(`ponto ${p.apelido}: o acompanhamento cita o hook "${a.hook}", que o ponto não tem`); continue; }
      if (a.tentativas_usadas > it.testes.tentativas_max) erros.push(`ponto ${p.apelido}: o hook "${a.hook}" usou ${a.tentativas_usadas} tentativas, mais que o máximo (${it.testes.tentativas_max})`);
      const dele = res.filter((r) => r.hook === a.hook).sort((x, y) => x.tentativa - y.tentativa);
      const ultima = dele.at(-1);
      if (dele.length && (ultima!.tentativa !== a.tentativas_usadas || ultima!.passou !== a.passou))
        erros.push(`ponto ${p.apelido}: o acompanhamento do hook "${a.hook}" não bate com os resultados (tentativa ${ultima!.tentativa}, passou: ${ultima!.passou})`);
    }
    for (const r of res) {
      const h = hooks.get(r.hook);
      if (!h) { erros.push(`ponto ${p.apelido}: resultado de teste do hook "${r.hook}", que o ponto não tem`); continue; }
      for (const t of r.tarefas_devolvidas ?? []) if (!h.abrange.includes(t)) erros.push(`ponto ${p.apelido}: o hook "${r.hook}" devolveu ${t}, que ele não abrange`);
    }
    if (p.estado === "aprovado" && p.liberado_por_id === ctx.atorSistema) {
      if (!it.testes.liberar_sozinho) erros.push(`ponto ${p.apelido}: liberado pelo sistema, mas liberar_sozinho está desligado`);
      if (it.testes.hooks.some((h) => !acomp.find((a) => a.hook === h.nome)?.passou)) erros.push(`ponto ${p.apelido}: liberado pelo sistema sem todos os hooks aprovados`);
    }
  }
  for (const a of pontosEf.keys()) if (!ctx.pontos.some((p) => p.apelido === a)) erros.push(`o ponto ${a} do processo não existe em uso`);
  return { erros, avisos };
}
