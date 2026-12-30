// Os formatos das peças: processo, etapa, bloco, função, conexão, esquema e pacote (formatos.md). Escrito à mão: cada formato é
// uma decisão. Aqui fica o que se confere olhando só a própria peça. O que depende de outras peças fica em conferir.ts.
import * as z from "zod";
import { Data, Dinheiro, Id, NomeTabela } from "./tipos.ts";

export const Chave = z.string().regex(/^[a-z][a-z0-9_]*$/).describe("Nome curto: minúsculas, números e _");
export const TextoCurto = z.string().min(1).max(300);
const Texto1 = z.string().min(1);

// ---------------------------------------------------------------- Referências: {{origem.caminho}} (CT-16)
export const PADRAO_REFERENCIA = /^\{\{([A-Za-z0-9_]+(?:\.[A-Za-z0-9_]+)*)\}\}$/;
/** Todas as referências dentro de um valor, na ordem. */
export function referencias(v: unknown): string[] {
  if (typeof v === "string") return [...v.matchAll(/\{\{([\w.]+)\}\}/g)].map((m) => m[1]);
  if (Array.isArray(v)) return v.flatMap(referencias);
  if (v && typeof v === "object") return Object.values(v).flatMap(referencias);
  return [];
}
function malformadas(v: unknown): string[] {
  if (typeof v === "string") { const s = v.replace(/\{\{[\w.]+\}\}/g, ""); return s.includes("{{") || s.includes("}}") ? [v] : []; }
  if (Array.isArray(v)) return v.flatMap(malformadas);
  if (v && typeof v === "object") return Object.values(v).flatMap(malformadas);
  return [];
}
export const ValorComReferencia = z.json().superRefine((v, ctx) => {
  for (const m of malformadas(v)) ctx.addIssue({ code: "custom", message: `Referência malformada: ${m}. Use {{origem.caminho}}, sem espaços` });
}).describe("Um valor fixo, ou {{referência}}, ou um texto com {{referências}} dentro");
const Referencia = z.string().regex(PADRAO_REFERENCIA, "Precisa ser uma referência inteira: {{origem.caminho}}").describe("Uma referência inteira: {{origem.caminho}}");

// ---------------------------------------------------------------- O que entra e o que sai
export const TipoValor = z.enum(["texto", "texto_longo", "link", "arquivo", "data", "numero", "lista", "json", "referencia", "opcao", "sim_nao"]).describe("Tipo de um valor que entra ou sai");
export const Recebe = z.strictObject({ chave: Chave, tipo: TipoValor, obrigatoria: z.boolean(), assunto: z.boolean().optional().describe("É sobre este registro que o trabalho é feito") }).describe("Algo que a peça recebe");
export const Entrega = z.strictObject({ chave: Chave, tipo: TipoValor, de: Chave.optional().describe("No processo: de que etapa sai") }).describe("Algo que a peça entrega");
const unicas = (l: readonly { chave: string }[]) => new Set(l.map((x) => x.chave)).size === l.length;
const ListaRecebe = z.array(Recebe).refine(unicas, "A mesma chave duas vezes");
const ListaEntrega = z.array(Entrega).refine(unicas, "A mesma chave duas vezes");

// ---------------------------------------------------------------- Testes automáticos do ponto (D-042, CT-23)
const Alvo = Referencia.describe("O que é testado: {{etapa.chave}}, de uma etapa que o teste abrange");
const NumOuRef = z.union([z.int().positive(), Referencia]);
const PalavrasOuRef = z.union([z.array(Texto1).min(1), Referencia]);
/** O catálogo de testes: um tipo novo é código novo; uma regra nova é configuração. */
export const CATALOGO_TESTES = {
  preenchido: z.strictObject({}).describe("Não está vazio"),
  tamanho_maximo: z.strictObject({ caracteres: NumOuRef }).describe("No máximo N caracteres"),
  tamanho_minimo: z.strictObject({ caracteres: NumOuRef }).describe("No mínimo N caracteres"),
  contem: z.strictObject({ palavras: PalavrasOuRef }).describe("Contém todas as palavras"),
  nao_contem: z.strictObject({ palavras: PalavrasOuRef }).describe("Não contém nenhuma das palavras"),
  quantidade_itens: z.strictObject({ min: NumOuRef.optional(), max: NumOuRef.optional() }).refine((v) => v.min !== undefined || v.max !== undefined, "Informe min, max ou os dois").describe("Uma lista com N itens"),
  formato: z.strictObject({ tipo: z.enum(["link", "data", "numero", "email"]) }).describe("Tem o formato pedido"),
} as const;
const Checagem = z.strictObject({ teste: z.enum(Object.keys(CATALOGO_TESTES) as [keyof typeof CATALOGO_TESTES, ...(keyof typeof CATALOGO_TESTES)[]]), alvo: Alvo, valores: z.record(z.string(), z.unknown()).optional() })
  .superRefine((c, ctx) => { const r = CATALOGO_TESTES[c.teste].safeParse(c.valores ?? {}); if (!r.success) ctx.addIssue({ code: "custom", path: ["valores"], message: `Valores do teste ${c.teste}: ${r.error.issues.map((i) => i.message).join("; ")}` }); });
export const TestesPonto = z.strictObject({
  hooks: z.array(z.strictObject({ nome: TextoCurto, abrange: z.array(Chave).min(1).describe("As etapas que o teste confere, só do trecho do ponto"), checagens: z.array(Checagem).min(1) })).min(1).refine((h) => new Set(h.map((x) => x.nome)).size === h.length, "Dois testes com o mesmo nome"),
  tentativas_max: z.int().min(1).max(10).describe("Quantas vezes corrigir antes de parar"),
  ao_esgotar: z.enum(["passar_para_mim", "parar"]),
  liberar_sozinho: z.boolean().optional().describe("Com tudo aprovado e sem itens para conferir à mão, o sistema libera; padrão: não"),
}).describe("Os testes automáticos do ponto (D-042)");

// ---------------------------------------------------------------- Etapa
export const TIPOS_CONEXAO_ETAPA = ["tabelas", "arquivos", "rag", "mcp", "api"] as const;
const Uso = z.strictObject({ conexao: Texto1.describe("O nome da conexão, da tabela ou do esquema"), acoes: z.array(Texto1).min(1), opcional: z.boolean().optional().describe("Se faltar, a etapa segue sem"), filtros: z.record(z.string(), z.unknown()).optional() }).describe("Uma conexão que a etapa libera, e só para estas ações");
const Parametro = z.union([z.strictObject({ fixo: z.json() }), z.strictObject({ do_processo: Texto1 }), z.strictObject({ do_agente: z.json() })]).describe("fixo: sempre igual. do_processo: vem do que a etapa recebe. do_agente: o agente preenche na hora");
const UsoFuncao = z.strictObject({
  funcao: Chave, momento: z.enum(["antes", "durante", "conferencia"]).optional(), parametros: z.record(z.string(), Parametro).optional(), obrigatoria: z.boolean().optional(),
  maximo: z.int().min(1).optional().describe("Quantas vezes o agente pode chamar"), se_vazio: z.enum(["seguir", "avisar", "esperar"]).optional(), quem_produz: Chave.optional().describe("O processo que produz o que falta"),
}).describe("Uma função que a etapa usa, com os parâmetros dela");
export const ModelosEtapa = z.strictObject({ lista: z.array(Texto1).min(1).describe("Os modelos de IA, em ordem de preferência"), se_acabar: z.enum(["esperar", "trocar", "trocar_depois_esperar"]) }).describe("Que modelos de IA usar, e o que fazer quando acaba o limite");
export const ContextoTarefa = z.strictObject({ tipo: z.enum(["novo", "continua"]), incluir: z.array(Chave).optional().describe("Etapas anteriores cujo resultado entra também") })
  .refine((c) => !c.incluir || new Set(c.incluir).size === c.incluir.length, "A mesma etapa incluída duas vezes").describe("novo: conversa limpa. continua: segue a conversa da etapa anterior (D-051)");
/** Um efeito: uma operação do catálogo, feita pelo sistema quando a etapa termina (D-024, CT-19). */
export const Efeito = z.strictObject({
  op: Chave.describe("O nome da operação no catálogo"), dados: z.record(z.string(), ValorComReferencia), para_cada: Referencia.optional().describe("Repete para cada item de uma lista"),
  quando: z.enum(["ao_concluir", "depois_do_ponto"]).optional().describe("Padrão: ao concluir. depois_do_ponto: quando você aprova o ponto do trecho (CT-21)"), descricao: TextoCurto.optional(),
}).describe("O que o sistema grava ou começa quando a etapa termina");
const ItemPorItem = z.strictObject({ lista: Chave, opcoes: z.array(Chave).min(2), exige_motivo: z.array(Chave).optional() }).refine((d) => (d.exige_motivo ?? []).every((x) => d.opcoes.includes(x)), "exige_motivo só cita respostas que existem").describe("Uma decisão para cada item da lista");
export const Etapa = z.strictObject({
  apelido: Chave, nome: Texto1, quem: z.enum(["pessoa", "agente", "funcao"]), responsavel: Texto1.optional(), ponto: z.boolean().optional().describe("É um ponto de ancoragem: espera uma decisão"),
  itens_validacao: z.array(Texto1).optional(), testes: z.array(TestesPonto).max(1).optional(), prazo_dias: z.int().min(0).optional(), recebe: z.record(z.string(), ValorComReferencia).optional(),
  instrucoes: Texto1.optional(), skill: z.array(Texto1).optional(), contexto: ContextoTarefa.optional(), objetivo: Texto1.optional(), passos: z.array(z.record(z.string(), z.unknown())).optional(), criterios: z.array(Texto1).optional(),
  duracao_dias: z.int().min(0).optional(), depois_de_dias: z.int().min(1).optional().describe("Começa tantos dias depois da anterior"), decide_por_item: ItemPorItem.optional(), foco: z.array(Chave).optional(), tentativas: z.int().min(1).optional(),
  modelo: ModelosEtapa.optional(), conexoes: z.strictObject(Object.fromEntries(TIPOS_CONEXAO_ETAPA.map((k) => [k, z.array(Uso).optional()])) as Record<(typeof TIPOS_CONEXAO_ETAPA)[number], z.ZodOptional<z.ZodArray<typeof Uso>>>).optional(),
  funcao: Chave.optional().describe("Quando quem faz é uma função: qual"), funcoes: z.array(UsoFuncao).optional(), entrega: ListaEntrega.min(1), compartilha: z.array(Chave).optional().describe("O que passa para o bloco inteiro"), efeitos: z.array(Efeito).optional(),
  quem_vem_de: Texto1.optional().describe("{{recebe.x}}: o valor recebido (pessoa ou agente) diz quem faz; sem ele, vale quem. O mesmo bloco serve quando quem responde muda pelo assunto"),
  recomeca_de: Chave.optional().describe("Só no ponto: se você reprovar, o trecho recomeça desta etapa; dá para trocar na hora. Vazio = a primeira do trecho"),
}).superRefine((e, ctx) => {
  const erro = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if (e.quem === "funcao" && !e.funcao) erro("funcao", "Quando quem faz é uma função, diga qual");
  if (e.modelo && e.quem !== "agente" && !e.quem_vem_de) erro("modelo", "Só o agente tem modelo de IA (ou a etapa em que quem faz vem do que o processo recebe)");
  if (e.ponto && e.quem !== "pessoa") erro("quem", "Um ponto de ancoragem é decidido por uma pessoa");
  if (!e.ponto && (e.testes || e.itens_validacao || e.decide_por_item || e.recomeca_de)) erro("ponto", "Testes, itens para conferir, decisão item por item e recomeça a partir de só existem num ponto");
  for (const c of e.compartilha ?? []) if (!e.entrega.some((x) => x.chave === c)) erro("compartilha", `compartilha ${c}, que a etapa não entrega`);
}).describe("Uma etapa de um processo");
export type Etapa = z.infer<typeof Etapa>;

// ---------------------------------------------------------------- Processo e bloco
export const Agendamento = z.strictObject({ ancora: z.enum(["inicio", "entrega", "nenhuma"]).optional(), direcao: z.enum(["para_frente", "para_tras"]).optional(), tipo_prazo: z.enum(["rigido", "flexivel"]).optional() }).describe("Como contar os prazos (D-033)");
const versao = z.int().min(1).optional();
export const Processo = z.strictObject({
  peca: z.literal("processo"), nome: Chave, versao, descricao: Texto1.optional(), setor: Texto1.optional(), agendamento: Agendamento.optional(), recebe: ListaRecebe, etapas: z.array(Etapa).min(1),
  entrega: ListaEntrega.optional(), resultados: z.array(Chave).min(1).optional().describe("As formas de terminar"), resultado_de: z.array(Chave).length(2).optional().describe("De que etapa e de que campo sai o resultado"), avalia: z.strictObject({ aprova_quando: z.array(Chave).min(1) }).optional(),
}).describe("Um processo: o que recebe, as etapas, o que entrega e como pode terminar");
export type Processo = z.infer<typeof Processo>;
export const TipoLigacao = z.enum(["termino_inicio", "inicio_inicio", "termino_termino", "inicio_termino"]).describe("Como no MS Project (D-049)");
const No = z.strictObject({ id: Chave, processo: Chave.optional(), processo_por: z.strictObject({ valor: Texto1.describe("{{recebe.x}}: o valor que o bloco recebe"), opcoes: z.record(z.string(), Chave) }).optional().describe("O processo do lugar vem do valor que o bloco recebe: o mesmo bloco, com o miolo trocado (2.2)"), espera: z.enum(["qualquer", "todos", "todos_os_itens"]).optional(), versao_de: Chave.optional().describe("Produz uma versão nova da peça deste lugar"), avalia: Chave.optional().describe("Decide a peça deste lugar") }).refine((n) => !n.processo !== !n.processo_por, "Diga o processo ou de onde ele vem, e só um dos dois").describe("Um lugar do bloco, com o processo que roda nele");
const Ligacao = z.strictObject({ id: Chave.optional(), de: Chave, resultado: Chave, para: Chave, tipo: TipoLigacao, folga_dias: z.int(), passa: z.record(z.string(), ValorComReferencia).optional(), para_cada: Texto1.optional() }).describe("O que começa depois, e o que é passado");
const Compartilhado = z.strictObject({ chave: Chave, tipo: TipoValor, grava: z.array(Chave).min(1), le: z.array(Chave).min(1) }).describe("Uma informação que vale para o bloco inteiro");
const ItemNovo = z.strictObject({ bloco: Chave, para_cada: Chave.optional().describe("Uma lista que o bloco entrega: um item para cada elemento"), passa: z.record(z.string(), z.json()).optional().describe("{{cada}}, {{cada.x}} ou {{de.x}}"), prazo_final: Texto1.optional(), prioridade: Texto1.optional().describe("{{cada.x}} ou {{de.x}}: desempata a vez"), quando_todos_terminarem: Chave.optional().describe("O fato gravado quando todos os itens desta linha terminarem; lista vazia grava na hora") }).describe("Um item que o bloco põe na lista ao terminar");
export const RegrasBloco = z.strictObject({
  precisa_de: z.array(z.union([Chave, z.array(Chave).min(2)])).optional().describe("Os fatos (as marcas) do assunto, do período ou do item que precisam existir; uma lista dentro = qualquer um deles"),
  chega_de_outro_assunto: z.array(Chave).optional().describe("Fatos que chegam pelo pedido a outro assunto"),
  comeca_quando: z.strictObject({ dias_antes_do_prazo: z.int().min(0).optional(), fim_do_fluxo: z.boolean().optional().describe("Só depois de todos os outros itens do mesmo pedido"), no_maximo_em_andamento: z.int().min(1).optional().describe("Quantos itens deste bloco andam juntos no assunto"), por: Chave.optional().describe("O limite vale por grupo: o valor que o bloco recebe com este nome") }).optional().describe("Vazio = começa assim que tiver o que precisa"),
  recebe: z.record(z.string(), z.json()).optional().describe("De onde vem o que o bloco recebe: {{assunto}}, {{item.x}} ou {{fato.x}}"),
  ao_terminar_grava: z.strictObject({ fatos: z.array(Chave).optional(), itens: z.array(ItemNovo).optional() }).optional(),
  os_outros_esperam: z.boolean().optional().describe("Se o pedido tem um item deste bloco, os outros itens do pedido que precisam de um fato que ele grava esperam este item terminar, mesmo com alternativa (2.3)"),
  tempo_estimado_dias: z.int().min(0).describe("O palpite do desenho, em dias úteis; depois, vale o histórico real"),
}).describe("O lado de fora do bloco, que o centralizador lê (2.2)");
export const Bloco = z.strictObject({
  peca: z.literal("bloco"), nome: Chave, versao, recebe: ListaRecebe, comeca_em: Chave, comeca_com: z.array(z.strictObject({ tipo: z.enum(["manual", "horario", "evento"]), regra: Texto1.optional() })).min(1), nos: z.array(No).min(1), ligacoes: z.array(Ligacao), compartilhado: z.array(Compartilhado).optional(),
  regras: RegrasBloco.optional(),
}).describe("Um bloco: que processos existem, o que liga um ao outro e o que é compartilhado");
export type Bloco = z.infer<typeof Bloco>;

// ---------------------------------------------------------------- Função, conexão, esquema e pacote
export const Funcao = z.strictObject({
  peca: z.literal("funcao"), nome: Chave, versao, faz: Texto1, recebe: ListaRecebe, entrega: ListaEntrega.min(1), precisa: z.array(z.strictObject({ tipo: z.enum(TIPOS_CONEXAO_ETAPA), conexao: Texto1, acao: Texto1 })).optional(),
  por_dentro: z.enum(["consulta", "codigo", "servico", "ia"]), consulta: Texto1.optional(), limite: z.int().min(1).optional(), age_fora: z.boolean().optional(), onde_roda: z.enum(["servidor", "servico", "computador"]), custo: Texto1.optional(), se_vazio: z.enum(["seguir", "avisar", "esperar"]).optional(),
}).superRefine((f, ctx) => { if (f.por_dentro === "consulta") for (const k of ["consulta", "limite", "precisa"] as const) if (f[k] === undefined) ctx.addIssue({ code: "custom", path: [k], message: `Uma consulta diz ${k}` }); }).describe("Um trabalho pronto, com parâmetros");
export type Funcao = z.infer<typeof Funcao>;
export const AcaoConexao = z.strictObject({ nome: Chave, efeito: z.enum(["le", "altera", "sensivel"]).describe("sensivel: cada chamada espera a sua autorização"), bloqueada: z.boolean().optional(), endereco: Texto1.optional(), envia: ListaRecebe.optional(), volta: ListaEntrega.optional(), aceita_repeticao: z.boolean().optional() }).describe("O que a conexão sabe fazer");
export const Conexao = z.strictObject({
  peca: z.literal("conexao"), nome: Chave, versao, tipo: z.enum([...TIPOS_CONEXAO_ETAPA, "modelo", "aviso"]), servico: Texto1, segredo: z.string().regex(/^[A-Z][A-Z0-9_]*$/).optional().describe("Só o nome do segredo. O valor nunca passa por aqui"), acoes: z.array(AcaoConexao).min(1), se_cair: z.enum(["trocar", "esperar", "passar_para_pessoa"]).optional(),
}).describe("Um serviço de fora, cadastrado uma vez");
export const REGRAS_TABELA = ["um_destes", "minimo", "maior_que", "entre", "exige", "so_quando", "nao_antes", "nao_aponta_para_si", "juntos", "nunca_juntos", "conta", "mes"] as const;
export const TipoCampo = z.enum(["texto", "texto_longo", "inteiro", "decimal", "dinheiro", "sim_nao", "data", "data_hora", "opcao", "lista", "link", "arquivo", "referencia", "registro", "json"]);
const Campo = z.strictObject({ nome: Chave, tipo: TipoCampo, rotulo: Texto1.optional(), ajuda: Texto1.optional(), obrigatorio: z.boolean().optional(), opcoes: z.array(Texto1).optional(), lista: Texto1.optional(), aponta: Chave.optional(), sigiloso: z.boolean().optional(), escondido: z.boolean().optional(), so_se_existir: z.boolean().optional() })
  .refine((c) => c.tipo !== "opcao" || !!c.opcoes?.length, "Um campo de opção diz as opções").refine((c) => c.tipo !== "referencia" || !!c.aponta, "Uma referência diz para que tabela aponta").describe("Um campo de uma tabela");
export const RegraTabela = z.looseObject({ regra: z.enum(REGRAS_TABELA), travada: z.boolean().optional(), texto: Texto1.optional() }).describe("Uma regra com nome. Não existe regra escrita em SQL");
export const NaoRepete = z.union([z.array(Chave).min(1), z.strictObject({ campos: z.array(Chave).min(1), quando: z.record(z.string(), z.unknown()).optional() })]);
/** Quem pode mudar o quê numa tabela de esquema (CT-46). Sem isto: o agente propõe e você aprova. */
export const QuemMuda = z.strictObject({
  agente_direto: z.union([z.literal(true), z.array(Chave).min(1)]).optional().describe("O que o agente grava na hora: tudo, ou só estes campos"),
  so_pessoa: z.array(Chave).min(1).optional().describe("Campos que o agente não muda, nem como sugestão"),
  so_acao: z.array(Chave).min(1).optional().describe("Campos que só uma ação com nome muda (aceitar uma proposta, marcar como recebido)"),
  sensivel: z.boolean().optional().describe("Mexe com dinheiro ou com algo combinado: como efeito, só depois do ponto"),
}).describe("Quem pode mudar o quê");
export const TabelaEsquema = z.strictObject({ nome: Chave, rotulo: Texto1.optional(), campos: z.array(Campo).min(1), regras: z.array(RegraTabela).optional(), nao_repete: z.array(NaoRepete).optional(), quem_muda: QuemMuda.optional(),
  aberto_quando: z.record(Chave, z.array(Texto1).min(1)).optional().describe("Quando um registro ainda está em aberto: impede excluir aquilo de que ele depende (L-08)"), parte_de: Chave.optional().describe("O campo que diz de que todo este registro é parte; sai junto com ele") }).superRefine((t, ctx) => {
  const ns = t.campos.map((c) => c.nome); if (new Set(ns).size !== ns.length) ctx.addIssue({ code: "custom", path: ["campos"], message: "Campo repetido" });
  for (const c of [...(Array.isArray(t.quem_muda?.agente_direto) ? t.quem_muda.agente_direto : []), ...(t.quem_muda?.so_pessoa ?? []), ...(t.quem_muda?.so_acao ?? []), ...Object.keys(t.aberto_quando ?? {}), ...(t.parte_de ? [t.parte_de] : [])]) if (!ns.includes(c)) ctx.addIssue({ code: "custom", path: ["campos"], message: `${c} não é um campo de ${t.nome}` });
}).describe("Uma tabela de um esquema");
export type TabelaEsquema = z.infer<typeof TabelaEsquema>;
export const Esquema = z.strictObject({ peca: z.literal("esquema"), nome: Chave, versao, categoria: z.enum(["essencial", "livre"]), depende: z.array(Chave).optional(), tabelas: z.array(TabelaEsquema).min(1), consultas: z.array(Chave).optional(), visoes: z.array(z.enum(["lista", "ficha", "quadro", "calendario", "galeria"])).optional() }).describe("Um esquema: as tabelas de um assunto da empresa");
export const Peca = z.union([Processo, Bloco, Funcao, Conexao, Esquema]).describe("Uma peça inteira");
const Versao = z.string().regex(/^\d+\.\d+\.\d+$/);
export const Pacote = z.strictObject({ peca: z.literal("pacote"), nome: Chave, versao: Versao, core_minimo: Versao, precisa: z.record(z.string(), Versao).optional().describe("Outros pacotes que precisam estar instalados"), pecas: z.array(Peca).min(1), marca: Texto1.describe("Mostra se o pacote foi alterado depois de fechado") }).describe("Peças prontas para instalar numa empresa. Nunca leva dados nem senhas");

// ---------------------------------------------------------------- Ponto e ajuste
export const PreparoPonto = z.strictObject({
  resumo: Texto1.describe("O contexto, em poucas linhas"), opcoes: z.array(z.strictObject({ rotulo: TextoCurto, efeito: Texto1 })).min(1).refine((o) => new Set(o.map((x) => x.rotulo)).size === o.length, "Duas opções com o mesmo rótulo"), recomendacao: TextoCurto, motivo: Texto1,
}).refine((p) => p.opcoes.some((o) => o.rotulo === p.recomendacao), "A recomendação precisa ser uma das opções").describe("O preparo do ponto: resumo, opções, recomendação e motivo (D-053). Não decide nada");
export const AcompanhamentoTestes = z.array(z.strictObject({ hook: TextoCurto, tentativas_usadas: z.int().min(0), passou: z.boolean().nullable(), ultima_falha: z.string().nullable().optional() })).refine((l) => new Set(l.map((x) => x.hook)).size === l.length, "O mesmo teste duas vezes").describe("Por teste: tentativas usadas, se passou e a última falha");
/** O valor de cada tipo de ajuste. Os dois últimos são do bloco. */
export const VALOR_POR_OPERACAO = {
  adicionar: z.strictObject({ item: Etapa, depois_de: Chave.nullable().describe("Vazio = no começo") }),
  remover: z.null(), alterar_prazo: z.union([z.strictObject({ duracao_dias: z.int().min(0) }), z.strictObject({ prazo: Data }), z.strictObject({ prazo_validacao_dias: z.int().min(0).nullable() })]),
  alterar_tipo_prazo: z.strictObject({ tipo_prazo: z.enum(["rigido", "flexivel"]) }), alterar_quem: z.strictObject({ quem: z.enum(["pessoa", "agente", "funcao"]), responsavel: Texto1.optional() }), alterar_modelo: z.strictObject({ modelo: ModelosEtapa.nullable() }),
  desativar_skills: z.null(), liberar_ponto: z.null(), alterar_testes: z.strictObject({ testes: TestesPonto.nullable() }), alterar_contexto: z.strictObject({ contexto: ContextoTarefa }), alterar_tentativas: z.strictObject({ tentativas: z.int().min(1) }),
  alterar_parametro: z.strictObject({ funcao: Chave, parametro: Chave, valor: Parametro }), seguir_ligacao: z.null(), descartar_ligacao: z.null(),
} as const;
export const ValorAjuste = z.union(Object.values(VALOR_POR_OPERACAO).filter((s) => !(s instanceof z.ZodNull)) as unknown as [z.ZodType, z.ZodType, ...z.ZodType[]]).describe("O novo valor; a forma depende do tipo de ajuste");
export const AJUSTES_DO_BLOCO = ["seguir_ligacao", "descartar_ligacao"] as const;
export { Data, Dinheiro, Id, NomeTabela };
