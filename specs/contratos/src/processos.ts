// Formatos de Modelo de Tarefa, Modelo de Processo e Processo Aplicado (fase 2, etapa 2; MODELO_PROCESSOS_E_TAREFAS.md).
// Aqui fica o que se confere olhando só o próprio JSON. O que depende de outros registros (a versão da tarefa existe? a saída
// existe? a fonte sabe o caminho?) fica em conferir_processo.ts.
import * as z from "zod";
import { Data, Id, NomeTabela, TipoLigacao } from "./tipos.ts";

const Chave = z.string().regex(/^[a-z][a-z0-9_]*$/).describe("Chave em snake_case (minúsculas, números e _)");
const Apelido = z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/).describe("Apelido de uma tarefa ou ponto dentro do processo (t1, t2, pA…)");
const TextoCurto = z.string().min(1).max(300);

// ---------------------------------------------------------------- Referências: {{origem.caminho}} (CT-16)
/** Uma referência inteira: {{t1.saidas.pauta}}, {{parametros.entregavel}}, {{marca.tom_de_voz}}, {{pauta}}. */
export const PADRAO_REFERENCIA = /^\{\{([A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)*)\}\}$/;
const DENTRO = /^[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z0-9_]+)*$/;

/** As referências de um texto, na ordem. Devolve também os pedaços malformados ({{ sem }}, chaves vazias, espaços). */
export function referenciasDoTexto(t: string): { refs: string[]; malformadas: string[] } {
  const refs: string[] = [], malformadas: string[] = [];
  const re = /\{\{([^{}]*)\}\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) (DENTRO.test(m[1]) ? refs : malformadas).push(m[0]);
  const sobra = t.replace(re, "");
  if (sobra.includes("{{") || sobra.includes("}}")) malformadas.push("chaves {{ }} sem par");
  return { refs: refs.map((r) => r.slice(2, -2)), malformadas };
}

/** Todas as referências dentro de um valor JSON (textos, listas e objetos), com o caminho de cada uma. */
export function referenciasDoValor(v: unknown, onde = ""): { onde: string; ref: string; inteira: boolean }[] {
  if (typeof v === "string") {
    const inteira = PADRAO_REFERENCIA.test(v);
    return referenciasDoTexto(v).refs.map((ref) => ({ onde, ref, inteira }));
  }
  if (Array.isArray(v)) return v.flatMap((x, i) => referenciasDoValor(x, `${onde}[${i}]`));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => referenciasDoValor(x, onde ? `${onde}.${k}` : k));
  return [];
}

function malformadasDoValor(v: unknown): string[] {
  if (typeof v === "string") return referenciasDoTexto(v).malformadas;
  if (Array.isArray(v)) return v.flatMap(malformadasDoValor);
  if (v && typeof v === "object") return Object.values(v).flatMap(malformadasDoValor);
  return [];
}

/** Um valor que pode ter referências: um valor fixo, uma referência inteira ("{{t1.saidas.pauta}}", mantém o tipo do que aponta)
 * ou um texto com referências dentro ("Post de {{item.data}}", vira texto). */
export const ValorComReferencia = z.json().superRefine((v, ctx) => {
  for (const m of malformadasDoValor(v)) ctx.addIssue({ code: "custom", message: `Referência malformada: ${m}. Use {{origem.caminho}}, sem espaços` });
}).describe("Valor fixo, ou {{referência}}, ou texto com {{referências}} dentro");

const Referencia = z.string().regex(PADRAO_REFERENCIA, "Precisa ser uma referência inteira: {{origem.caminho}}")
  .describe("Uma referência inteira: {{origem.caminho}}");

// ---------------------------------------------------------------- Tipos de valor (D-027)
export const TipoValor = z.enum(["texto", "texto_longo", "link", "arquivo", "data", "numero", "lista", "json", "referencia"])
  .describe("Tipo de valor de uma entrada, saída ou parâmetro (D-027)");
export type TipoValor = z.infer<typeof TipoValor>;

const comRef = <T extends { tipo: TipoValor; ref?: unknown }>(c: T) => (c.tipo === "referencia") === (c.ref !== undefined);
const MSG_REF = "Só o tipo referencia leva ref, e ele sempre leva (a tabela do registro)";

/** O valor fixo combina com o tipo? (para ligações com valor fixo e para os valores dos parâmetros) */
export function valorCombinaComTipo(v: unknown, tipo: TipoValor): boolean {
  switch (tipo) {
    case "texto": return typeof v === "string" && v.length <= 300;
    case "texto_longo": return typeof v === "string";
    case "link": case "arquivo": return typeof v === "string" && /^https?:\/\/\S+$/.test(v);
    case "data": return Data.safeParse(v).success;
    case "numero": return typeof v === "number";
    case "lista": return Array.isArray(v);
    case "referencia": return Id.safeParse(v).success;
    case "json": return true;
  }
}

/** A saída (ou parâmetro) de tipo `de` pode alimentar uma entrada de tipo `para`? (CT-17) */
export function tiposCombinam(de: TipoValor, para: TipoValor): boolean {
  if (de === para || para === "json") return true;
  const pares: [TipoValor, TipoValor][] = [["texto", "texto_longo"], ["arquivo", "link"], ["link", "arquivo"]];
  return pares.some(([a, b]) => a === de && b === para);
}

// ---------------------------------------------------------------- Modelo de Tarefa (MODELO_PROCESSOS §1)
/** Como resolver uma entrada que falta: um processo que a produz, ou um cadastro a preencher (D-018). */
export const ResolverCom = z.strictObject({
  tipo: z.enum(["processo", "cadastro"]).describe("Um processo que produz a entrada, ou um cadastro a preencher"),
  modelo_processo_id: Id.optional().describe("No tipo processo: o Modelo de Processo que produz a entrada"),
  entidade: NomeTabela.optional().describe("No tipo cadastro: a tabela"),
  campo: Chave.optional().describe("No tipo cadastro: o campo"),
}).refine((r) => r.tipo === "processo" ? !!r.modelo_processo_id && !r.entidade : !!r.entidade && !r.modelo_processo_id,
  "Processo leva modelo_processo_id; cadastro leva entidade (e o campo, se for um só)")
  .describe("O processo ou o cadastro que produz a entrada");

const Entrada = z.strictObject({
  chave: Chave.describe("Nome da entrada; é como ela aparece nas instruções: {{chave}}"),
  tipo: TipoValor,
  ref: NomeTabela.optional().describe("No tipo referencia: a tabela do registro"),
  obrigatoria: z.boolean().describe("Sem ela, a tarefa espera (aguardando_entrada, D-018)"),
  descricao: TextoCurto.optional().describe("O que é, para você e para o Claude"),
  resolver_com: ResolverCom.optional().describe("Quando faltar: o processo ou o cadastro que a produz (D-018)"),
}).refine(comRef, MSG_REF);

const unicas = (lista: { chave: string }[]) => new Set(lista.map((x) => x.chave)).size === lista.length;

/** As entradas da tarefa. */
export const EntradasTarefa = z.array(Entrada).refine(unicas, "Duas entradas com a mesma chave")
  .describe("As entradas da tarefa: chave, tipo, se é obrigatória e, se faltar, o que a produz");

/** As saídas da tarefa: o que ela entrega. */
export const SaidasTarefa = z.array(z.strictObject({
  chave: Chave.describe("Nome da saída; outras tarefas a usam como {{tN.saidas.chave}}"),
  tipo: TipoValor,
  ref: NomeTabela.optional().describe("No tipo referencia: a tabela do registro"),
  descricao: TextoCurto.optional(),
}).refine(comRef, MSG_REF)).refine(unicas, "Duas saídas com a mesma chave").describe("As saídas da tarefa: chave e tipo");

/** Os passos do roteiro (D-018, D-029). Quem executa é a tarefa inteira, pelo modo; o passo só instrui. */
export const PassosTarefa = z.array(z.strictObject({
  nome: TextoCurto.describe("O que fazer, em poucas palavras"),
  ferramenta_id: Id.optional().describe("A ferramenta do catálogo (com o link)"),
  instrucoes_pessoa: z.string().min(1).optional().describe("O roteiro para a pessoa; pode citar {{entradas}}"),
  instrucoes_ia: z.string().min(1).optional().describe("O prompt para a IA; pode citar {{entradas}}"),
  copiar: z.array(Chave).optional().describe("Entradas mostradas com botão de copiar"),
  produz: z.array(Chave).optional().describe("As saídas que o passo traz de volta"),
}).refine((p) => p.instrucoes_pessoa || p.instrucoes_ia, "O passo precisa de instruções para a pessoa, para a IA ou para as duas"))
  .describe("Os passos: ferramenta, instruções para pessoa e para IA, o que copiar e o que produz");

/** Os critérios de qualidade, em texto. Viram a lista que o ponto confere. */
export const Criterios = z.array(TextoCurto).min(1).describe("Os critérios de qualidade, um por linha");

/** Um efeito: uma operação do catálogo (etapa 3), feita pelo sistema quando a tarefa termina (D-024, CT-19). */
const Efeito = z.strictObject({
  op: Chave.describe("O nome da operação no catálogo (o catálogo é a etapa 3)"),
  dados: z.record(Chave, ValorComReferencia).describe("Os dados da operação; podem citar {{saídas}}, {{entradas}}, {{processo.dono_id}} e, com para_cada, {{item}}"),
  para_cada: Referencia.optional().describe("Repete a operação para cada item de uma saída ou entrada do tipo lista: {{chave}}"),
  quando: z.enum(["ao_concluir", "depois_do_ponto"]).optional()
    .describe("ao_concluir (padrão): quando a tarefa termina. depois_do_ponto: quando o ponto do trecho dela é aprovado ou liberado (CT-21)"),
  descricao: TextoCurto.optional().describe("O efeito em português, para a tela"),
});
export const EfeitosTarefa = z.array(Efeito).min(1).describe("Os efeitos ao concluir: operações do catálogo, com dados que citam as saídas (D-024)");

// ---------------------------------------------------------------- Modelo de Processo (MODELO_PROCESSOS §2 e §3b)
/** Os parâmetros que se informam ao aplicar o processo. */
export const ParametrosProcesso = z.array(z.strictObject({
  chave: Chave,
  tipo: TipoValor,
  ref: NomeTabela.optional().describe("No tipo referencia: a tabela do registro"),
  obrigatoria: z.boolean(),
  descricao: TextoCurto.optional(),
  padrao: z.json().optional().describe("Valor usado quando não se informa nada"),
}).refine(comRef, MSG_REF)
  .refine((p) => p.padrao === undefined || valorCombinaComTipo(p.padrao, p.tipo), "O valor padrão não é do tipo do parâmetro"))
  .refine(unicas, "Dois parâmetros com a mesma chave").describe("Os parâmetros do processo: chave, tipo e se é obrigatório");

/** O agendamento padrão (D-033): âncora, de onde vem a data, direção e tipo de prazo. */
export const AgendamentoPadrao = z.strictObject({
  ancora: z.enum(["inicio", "entrega", "nenhuma"]).describe("A data de referência"),
  origem_ancora: z.enum(["manual", "evento", "recorrencia", "registro", "ligacao"]).optional().describe("De onde vem a data; ligacao = de outro processo, mais a folga (D-049)"),
  direcao: z.enum(["para_frente", "para_tras"]).optional().describe("Somar a partir do início ou subtrair a partir da entrega"),
  tipo_prazo: z.enum(["rigido", "flexivel"]).optional().describe("Vazio: vem do dono (cliente, rígido; empresa, flexível)"),
}).refine((a) => a.ancora === "nenhuma" ? !a.origem_ancora && !a.direcao : !!a.origem_ancora && !!a.direcao,
  "Com âncora, informe a origem e a direção; sem âncora (nenhuma), não informe")
  .describe("Âncora, origem, direção e tipo de prazo padrão");

// Testes automáticos do ponto (D-042). O catálogo de tipos de teste é código; a regra é configuração (P13).
const Alvo = Referencia.describe("A saída testada: {{tN.saidas.chave}}, de uma tarefa abrangida");
const NumOuRef = z.union([z.int().positive(), Referencia]);
const PalavrasOuRef = z.union([z.array(z.string().min(1)).min(1), Referencia]);
/** O catálogo de testes: cada tipo e os valores que ele pede. Um tipo novo é código novo (D-042). */
export const CATALOGO_TESTES = {
  preenchido: z.strictObject({}).describe("A saída não está vazia"),
  tamanho_maximo: z.strictObject({ caracteres: NumOuRef }).describe("No máximo N caracteres"),
  tamanho_minimo: z.strictObject({ caracteres: NumOuRef }).describe("No mínimo N caracteres"),
  contem: z.strictObject({ palavras: PalavrasOuRef }).describe("Contém todas as palavras"),
  nao_contem: z.strictObject({ palavras: PalavrasOuRef }).describe("Não contém nenhuma das palavras"),
  quantidade_itens: z.strictObject({ min: NumOuRef.optional(), max: NumOuRef.optional() })
    .refine((v) => v.min !== undefined || v.max !== undefined, "Informe min, max ou os dois").describe("Uma lista com N itens"),
  formato: z.strictObject({ tipo: z.enum(["link", "data", "numero", "email"]) }).describe("A saída tem o formato pedido"),
} as const;
const TipoTeste = z.enum(Object.keys(CATALOGO_TESTES) as [keyof typeof CATALOGO_TESTES, ...(keyof typeof CATALOGO_TESTES)[]]);
const Checagem = z.strictObject({
  teste: TipoTeste.describe("O tipo de teste, do catálogo"),
  alvo: Alvo,
  valores: z.record(z.string(), z.unknown()).optional().describe("Os valores que o tipo de teste pede"),
}).superRefine((c, ctx) => {
  const r = CATALOGO_TESTES[c.teste].safeParse(c.valores ?? {});
  if (!r.success) ctx.addIssue({ code: "custom", path: ["valores"], message: `Valores do teste ${c.teste}: ${r.error.issues.map((i) => `${i.path.join(".") || "(raiz)"} ${i.message}`).join("; ")}` });
});
/** Os testes de um ponto (D-042). Vêm desligados: sem este campo, só você libera o ponto. */
export const TestesPonto = z.strictObject({
  hooks: z.array(z.strictObject({
    nome: TextoCurto.describe("O nome do hook; é como ele aparece no acompanhamento e nos resultados"),
    abrange: z.array(Apelido).min(1).describe("As tarefas que o hook confere, só do trecho do ponto"),
    checagens: z.array(Checagem).min(1),
  })).min(1).refine((h) => new Set(h.map((x) => x.nome)).size === h.length, "Dois hooks com o mesmo nome"),
  tentativas_max: z.int().min(1).max(10).describe("Quantas vezes o loop de correção roda, por hook"),
  ao_esgotar: z.enum(["passar_para_mim", "parar"]).describe("O que fazer quando as tentativas acabam"),
  liberar_sozinho: z.boolean().optional().describe("Com todos os hooks aprovados e sem itens manuais, o sistema libera o ponto; padrão: não"),
}).describe("Os testes automáticos do ponto (D-042)");

/** O contexto da tarefa (D-051): sessão limpa (novo) ou continuação da tarefa anterior (continua), e as tarefas anteriores cujo resultado entra também. */
export const ContextoItem = z.strictObject({
  tipo: z.enum(["novo", "continua"]).describe("novo: sessão limpa, só com as entradas, as skills e as instruções. continua: segue a sessão da tarefa anterior do mesmo processo"),
  incluir: z.array(Apelido).min(1).optional().describe("Tarefas anteriores do mesmo processo cujo resultado e resumo da execução entram também"),
}).refine((c) => !c.incluir || new Set(c.incluir).size === c.incluir.length, "A mesma tarefa incluída duas vezes")
  .describe("O contexto da tarefa: novo ou continua, e as tarefas incluídas (D-051)");
/** O nome de um modelo de IA, da lista aberta modelos_ia das Configurações (o núcleo confere se está na lista). */
const ModeloIA = z.string().min(1).max(300).describe("Um modelo de IA da lista modelos_ia das Configurações (D-051)");

/** Uma tarefa na sequência do Modelo de Processo. Aponta para o Modelo de Tarefa, que entra sempre na versão atual (CT-15, Q-088). */
export const ItemTarefa = z.strictObject({
  tipo: z.literal("tarefa"),
  apelido: Apelido,
  modelo_tarefa_id: Id.describe("O Modelo de Tarefa; vale a versão atual dele"),
  ligacoes: z.record(Chave, ValorComReferencia).optional()
    .describe("De onde vem cada entrada: {{tN.saidas.x}}, {{parametros.x}}, {{fonte.caminho}} ou um valor fixo. Entrada sem ligação: preenchida à mão"),
  duracao_dias: z.int().min(0).optional().describe("Troca a duração padrão da tarefa, só neste processo"),
  modo: z.enum(["manual", "ia"]).optional().describe("Troca o modo padrão da tarefa, só neste processo (D-029)"),
  usa_skills: z.boolean().optional().describe("Troca o uso das Skills, só neste processo (D-032)"),
  contexto: ContextoItem.optional().describe("Troca o contexto padrão da tarefa, só neste processo (D-051)"),
  modelo_ia: ModeloIA.optional().describe("Troca o modelo de IA da tarefa, só neste processo (D-051)"),
  tentativas_ia: z.int().min(1).optional().describe("Troca quantas vezes a tarefa volta para a fila em modo IA depois de falhar, só neste processo (D-054)"),
});
/** Um ponto de ancoragem na sequência. */
export const ItemPonto = z.strictObject({
  tipo: z.literal("ponto"),
  apelido: Apelido,
  nome: TextoCurto,
  itens_validacao: z.array(TextoCurto).describe("O que você confere; pode ser vazio"),
  foco: z.array(Apelido).optional().describe("As tarefas críticas do trecho"),
  prazo_validacao_dias: z.int().min(0).optional().describe("Quantos dias você tem para validar; opcional: sem prazo, o ponto continua na lista de pendências todo dia (D-053)"),
  testes: TestesPonto.optional(),
});
export const ItemSequencia = z.discriminatedUnion("tipo", [ItemTarefa, ItemPonto]);
/** Uma tarefa na cópia congelada do processo aplicado: guarda também a versão que estava atual na aplicação (CT-20). */
export const ItemTarefaCongelada = ItemTarefa.extend({
  versao_modelo_tarefa_id: Id.describe("A versão do Modelo de Tarefa usada: a atual no momento da aplicação"),
});
export const ItemCongelado = z.discriminatedUnion("tipo", [ItemTarefaCongelada, ItemPonto]);
/** Um item de sequência, do modelo ou da cópia congelada. Na cópia, a tarefa traz a versão usada. */
export type ItemSequencia = z.infer<typeof ItemSequencia> | z.infer<typeof ItemCongelado>;

/** O trecho de cada ponto: as tarefas desde o ponto anterior. */
export function trechos(seq: ItemSequencia[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  let atual: string[] = [];
  for (const it of seq) {
    if (it.tipo === "tarefa") atual.push(it.apelido);
    else { out.set(it.apelido, atual); atual = []; }
  }
  return out;
}

/** A tarefa e a saída de uma referência {{tN.saidas.chave}}, ou null. */
export function saidaDaReferencia(ref: string): { apelido: string; chave: string } | null {
  const p = ref.split(".");
  return p.length === 3 && p[1] === "saidas" ? { apelido: p[0], chave: p[2] } : null;
}

/** O que se confere olhando só a sequência (CT-18). */
export function conferirSequencia(seq: ItemSequencia[]): string[] {
  const erros: string[] = [];
  const vistos = new Map<string, ItemSequencia["tipo"]>();
  for (const it of seq) {
    if (vistos.has(it.apelido)) erros.push(`${it.apelido}: apelido repetido`);
    if (it.apelido === "parametros") erros.push(`${it.apelido}: apelido reservado`);
    if (it.tipo === "tarefa") {
      for (const { onde, ref } of referenciasDoValor(it.ligacoes ?? {})) {
        const raiz = ref.split(".")[0];
        if (!vistos.has(raiz)) {
          if (seq.some((x) => x.apelido === raiz)) erros.push(`${it.apelido}.ligacoes.${onde}: {{${ref}}} aponta para ${raiz}, que vem depois; só vale tarefa anterior`);
          continue; // parâmetro ou fonte: conferidos em conferir_processo.ts
        }
        if (vistos.get(raiz) === "ponto") erros.push(`${it.apelido}.ligacoes.${onde}: {{${ref}}} aponta para um ponto, e ponto não tem saídas`);
        else if (!saidaDaReferencia(ref)) erros.push(`${it.apelido}.ligacoes.${onde}: {{${ref}}} precisa ser {{${raiz}.saidas.chave}}`);
      }
      // contexto (D-051): "continua" segue uma tarefa anterior; "incluir" só cita tarefas anteriores
      if (it.contexto?.tipo === "continua" && ![...vistos.values()].includes("tarefa"))
        erros.push(`${it.apelido}.contexto: continua precisa de uma tarefa anterior no processo`);
      for (const a of it.contexto?.incluir ?? []) {
        if (vistos.get(a) === "tarefa") continue;
        if (vistos.get(a) === "ponto") erros.push(`${it.apelido}.contexto.incluir: ${a} é um ponto; só tarefas anteriores entram no contexto`);
        else if (seq.some((x) => x.apelido === a)) erros.push(`${it.apelido}.contexto.incluir: ${a} vem depois; só tarefas anteriores entram no contexto`);
        else erros.push(`${it.apelido}.contexto.incluir: ${a} não existe no processo`);
      }
    }
    vistos.set(it.apelido, it.tipo);
  }
  const tr = trechos(seq);
  for (const it of seq) {
    if (it.tipo !== "ponto") continue;
    const trecho = tr.get(it.apelido) ?? [];
    if (!trecho.length) erros.push(`${it.apelido}: ponto sem tarefas antes dele (o trecho está vazio)`);
    for (const f of it.foco ?? []) if (!trecho.includes(f)) erros.push(`${it.apelido}.foco: ${f} não está no trecho deste ponto (${trecho.join(", ") || "vazio"})`);
    if (!it.testes) continue;
    if (it.testes.liberar_sozinho && it.itens_validacao.length)
      erros.push(`${it.apelido}.testes: liberar_sozinho só vale num ponto sem itens de validação manuais`);
    for (const h of it.testes.hooks) {
      for (const a of h.abrange) if (!trecho.includes(a)) erros.push(`${it.apelido}.testes.${h.nome}: ${a} não está no trecho deste ponto`);
      for (const c of h.checagens) {
        const s = saidaDaReferencia(c.alvo.slice(2, -2));
        if (!s) erros.push(`${it.apelido}.testes.${h.nome}: o alvo ${c.alvo} precisa ser {{tN.saidas.chave}}`);
        else if (!h.abrange.includes(s.apelido)) erros.push(`${it.apelido}.testes.${h.nome}: o alvo ${c.alvo} é de ${s.apelido}, que o hook não abrange`);
      }
    }
  }
  return erros;
}

/** A sequência do processo: tarefas, ligações, pontos e testes. */
export const SequenciaProcesso = z.array(ItemSequencia).min(1).superRefine((seq, ctx) => {
  for (const e of conferirSequencia(seq)) ctx.addIssue({ code: "custom", message: e });
}).describe("A sequência do processo: tarefas (com as ligações das entradas) e pontos (com itens, foco, prazo e testes)");

/** A cópia congelada da sequência no processo aplicado: a sequência da versão, com a versão usada de cada tarefa (CT-20). */
export const SnapshotProcesso = z.array(ItemCongelado).min(1).superRefine((seq, ctx) => {
  for (const e of conferirSequencia(seq)) ctx.addIssue({ code: "custom", message: e });
}).describe("A cópia congelada da sequência da versão, com a versão de cada tarefa usada na aplicação");

/** Os processos que nascem ligados a este, quando ele é aplicado (D-049). Este processo é o A; cada item é um B. */
export const ProcessosLigados = z.array(z.strictObject({
  modelo_processo_id: Id.describe("O Modelo de Processo do B; vale a versão atual dele (Q-088)"),
  tipo: TipoLigacao,
  folga_dias: z.int().optional().describe("Folga em dias; pode ser negativa; padrão 0"),
  parametros: z.record(Chave, ValorComReferencia).optional().describe("Os parâmetros do B; podem citar {{parametros.x}} do A"),
})).min(1).refine((l) => new Set(l.map((x) => `${x.modelo_processo_id}/${x.tipo}`)).size === l.length, "O mesmo processo ligado duas vezes com o mesmo tipo")
  .describe("Os processos que nascem ligados a este: o Modelo de Processo, o tipo, a folga e os parâmetros (D-049)");

/** O preparo de um ponto pelo agente (D-053): o que você precisa para decidir em um minuto. Nada é decidido sozinho. */
export const PreparoPonto = z.strictObject({
  resumo: z.string().min(1).describe("O contexto, em poucas linhas: o que foi feito e o que está em jogo"),
  opcoes: z.array(z.strictObject({
    rotulo: TextoCurto.describe("A opção, em poucas palavras (ex.: Aprovar)"),
    efeito: z.string().min(1).describe("O que acontece se você escolher esta opção"),
  })).min(1).refine((o) => new Set(o.map((x) => x.rotulo)).size === o.length, "Duas opções com o mesmo rótulo"),
  recomendacao: TextoCurto.describe("O rótulo da opção que o agente recomenda"),
  motivo: z.string().min(1).describe("Por que o agente recomenda essa opção"),
}).refine((p) => p.opcoes.some((o) => o.rotulo === p.recomendacao), "A recomendação precisa ser uma das opções")
  .describe("O preparo do ponto: resumo, opções com o efeito de cada uma, recomendação e motivo (D-053)");

// ---------------------------------------------------------------- Processo aplicado (MODELO_PROCESSOS §3 e §3b)
/** O novo valor de um ajuste. Qual forma vale depende da operação do ajuste (regras.ts). */
export const VALOR_POR_OPERACAO = {
  adicionar: z.strictObject({ item: ItemCongelado, depois_de: Apelido.nullable().describe("O apelido depois do qual entra; vazio = no começo") }),
  remover: z.null(),
  alterar_prazo: z.union([
    z.strictObject({ duracao_dias: z.int().min(0) }),
    z.strictObject({ prazo: Data }),
    z.strictObject({ prazo_validacao_dias: z.int().min(0).nullable().describe("Vazio = tirar o prazo do ponto (D-053)") }),
  ]),
  alterar_tipo_prazo: z.strictObject({ tipo_prazo: z.enum(["rigido", "flexivel"]) }),
  alterar_modo: z.strictObject({ modo: z.enum(["manual", "ia"]) }),
  desativar_skills: z.null(),
  liberar_ponto: z.null(),
  alterar_testes: z.strictObject({ testes: TestesPonto.nullable().describe("Os testes novos; vazio = desligar os testes do ponto") }),
  alterar_contexto: z.strictObject({ contexto: ContextoItem }),
  alterar_modelo_ia: z.strictObject({ modelo_ia: ModeloIA.nullable().describe("O modelo novo; vazio = voltar ao do Modelo de Tarefa") }),
  alterar_tentativas_ia: z.strictObject({ tentativas_ia: z.int().min(1) }),
  ligar_processo: z.strictObject({
    processo_id: Id.describe("O outro processo aplicado"),
    papel: z.enum(["anterior", "seguinte"]).describe("Este processo (o do ajuste) é o A (anterior) ou o B (seguinte) da ligação"),
    tipo: TipoLigacao,
    folga_dias: z.int().describe("Folga em dias; pode ser negativa"),
  }).describe("Liga este processo a outro, à mão (D-049); a ligação fica em ligacao_processo, com origem ajuste"),
} as const;
export const ValorAjuste = z.union(Object.values(VALOR_POR_OPERACAO).filter((s) => !(s instanceof z.ZodNull)) as unknown as [z.ZodType, z.ZodType, ...z.ZodType[]])
  .describe("O novo valor do ajuste; a forma depende da operação");

/** O acompanhamento dos testes de um ponto em uso, por hook (D-042). */
export const AcompanhamentoTestes = z.array(z.strictObject({
  hook: TextoCurto.describe("O nome do hook"),
  tentativas_usadas: z.int().min(0),
  passou: z.boolean().nullable().describe("Vazio enquanto não rodou"),
  ultima_falha: z.string().nullable().optional(),
})).refine((l) => new Set(l.map((x) => x.hook)).size === l.length, "O mesmo hook duas vezes")
  .describe("Por hook: tentativas usadas, se passou e a última falha");
