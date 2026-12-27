// O catálogo de operações do motor (CONTRATOS.md §7). Uma operação é uma função do núcleo (D-036): a tela, a API, o agente, o JSON
// colado, os efeitos de etapa e o programa do computador chamam as mesmas, com os mesmos contratos.
// Nenhuma operação daqui conhece negócio. Os dados da empresa entram pelas operações genéricas (dados.ts) e pelas ações (acoes.ts).
import * as z from "zod";
import { Booleano, Data, DataHora, Id, Inteiro, Lista, Texto, TextoLongo } from "./tipos.ts";
import { TABELAS } from "./entidades.ts";
import * as Json from "./json.ts";
import { RespostaAvisos } from "./eventos.ts";
import { AcaoConexao, AJUSTES_DO_FLUXO, Chave, Conexao, Esquema, Etapa, Fluxo, Funcao, Pacote, PreparoPonto, Processo, VALOR_POR_OPERACAO } from "./pecas.ts";

/** Não saem por nenhuma leitura: as chaves de acesso. */
export const TABELAS_FORA_DA_LEITURA = ["credencial_acesso"] as const;
const TabelaLegivel = Json.NomeDeTabela.refine((t) => !(TABELAS_FORA_DA_LEITURA as readonly string[]).includes(t), "As chaves de acesso não saem por aqui").describe("Uma tabela, do motor ou de um esquema ligado");
const Motivo = z.string().min(1).max(300).describe("O motivo, em uma frase");
const Ferramenta = Lista.describe("O agente, da lista que você edita (D-058)");

// ================================================================ Portas, permissões e repetição (CT-32 a CT-35)
export const Porta = z.enum(["tela", "mcp", "json", "efeito", "sistema", "programa", "externo"])
  .describe("tela: você, pela tela ou pela API. mcp: o agente. json: o JSON colado por você (vira sugestão). efeito: um efeito de etapa. sistema: o relógio, os gatilhos e o motor. programa: o que roda no seu computador (arquivos e porteiro). externo: alguém de fora, com acesso só ao que é dele");
export type Porta = z.infer<typeof Porta>;
export const QuandoAgente = z.enum(["direto", "sugestao", "nunca"]);
export type QuandoAgente = z.infer<typeof QuandoAgente>;

/** O que acontece com o efeito quando a etapa é refeita (reprovação no ponto, falha de um teste): o efeito nunca se repete
 * do zero. A chave de repetição é o processo, o apelido da etapa, a posição do efeito e, com para_cada, o item (CT-34). */
export const AoRefazer = z.enum(["atualiza", "repete", "nada"])
  .describe("atualiza: muda o registro que o efeito criou da primeira vez, se ele ainda pode mudar. repete: roda de novo com os valores novos (a operação só põe valores, não cria nada). nada: o que foi feito fica; a etapa refeita não mexe");
export type AoRefazer = z.infer<typeof AoRefazer>;

// ================================================================ Erros (CT-36)
export const CodigoErro = z.enum([
  "formato_invalido", "nao_encontrado", "sem_permissao", "estado_nao_permite", "editado_por_outro", "exclusao_bloqueada", "regra_violada",
  "ligacao_quebrada", "repeticao_diferente", "em_andamento", "limite_atingido", "servico_externo", "esquema_desligado", "precisa_confirmar",
]).describe("O tipo do erro; a mensagem diz o resto, em português");
export type CodigoErro = z.infer<typeof CodigoErro>;

/** O que cada código quer dizer, para o documento e para a descrição das ferramentas do MCP. */
export const SIGNIFICADO_ERRO: Record<CodigoErro, string> = {
  formato_invalido: "Os dados não batem com o contrato. Diz o campo e o motivo; nada é gravado",
  nao_encontrado: "O registro não existe ou foi excluído",
  sem_permissao: "Quem chamou não pode fazer esta operação por esta porta (por exemplo, o agente aprovando um ponto)",
  estado_nao_permite: "O registro está num estado em que a operação não vale (por exemplo, aprovar um ponto já aprovado)",
  editado_por_outro: "O registro mudou depois que você o leu (L-06). Traz a versão atual; nada é gravado por cima",
  exclusao_bloqueada: "Há coisas ligadas ainda ativas (L-08). Traz a lista do que falta finalizar",
  regra_violada: "Uma regra do banco barrou (F-06). Traz o nome da regra e a frase dela",
  ligacao_quebrada: "A mudança quebra uma ligação de processo (CT-15, CT-18). Traz a lista",
  repeticao_diferente: "A mesma chave de repetição chegou com outros dados. Nada é feito (CT-35)",
  em_andamento: "A mesma chave de repetição ainda está sendo feita. Tente de novo em instantes",
  limite_atingido: "Um limite das Configurações foi atingido, ou acabou o limite de uso do agente",
  esquema_desligado: "O esquema não está instalado ou está desligado nesta empresa",
  precisa_confirmar: "Mostra o que vai mudar e espera a sua confirmação. Nada foi feito",
  servico_externo: "Um serviço de fora falhou. Nada ficou pela metade",
};

const PendenciaExclusao = z.strictObject({
  tabela: Json.NomeDeTabela, id: Id, titulo: Texto.describe("Como o registro aparece para você"),
  situacao: Texto.nullable().describe("O estado ou a situação dele, se tiver"),
});
export const ErroOperacao = z.strictObject({
  codigo: CodigoErro,
  mensagem: z.string().min(1).describe("A mensagem em português, para você e para o agente"),
  campo: z.string().optional().describe("O campo com problema, quando é um só"),
  regra: z.string().optional().describe("O nome da regra do banco (F-06) ou da conferência que barrou"),
  versao_atual: Inteiro.optional().describe("editado_por_outro: a versão que está gravada agora"),
  registro_atual: Json.Registro.optional().describe("editado_por_outro: o registro como está gravado agora"),
  pendencias: z.array(PendenciaExclusao).optional().describe("exclusao_bloqueada: o que ainda está ativo e ligado"),
  efeito: z.array(z.string()).optional().describe("precisa_confirmar: o que vai mudar, em palavras"),
  erros: z.array(z.string()).optional().describe("ligacao_quebrada e formato_invalido: a lista completa"),
}).superRefine((e, ctx) => {
  const precisa: Partial<Record<CodigoErro, keyof typeof e>> = { editado_por_outro: "versao_atual", exclusao_bloqueada: "pendencias", regra_violada: "regra", ligacao_quebrada: "erros", precisa_confirmar: "efeito" };
  const k = precisa[e.codigo];
  if (k && e[k] === undefined) ctx.addIssue({ code: "custom", path: [k], message: `O erro ${e.codigo} sempre traz ${k}` });
}).describe("Um erro de operação: o código, a mensagem em português e o que ajuda a resolver");
export type ErroOperacao = z.infer<typeof ErroOperacao>;

/** O que toda operação devolve: feito (com os dados de saída), virou sugestão (quando o agente pediu algo sensível, ou veio por JSON) ou erro. */
export const situacaoResultado = <S extends z.ZodType>(saida: S) => z.discriminatedUnion("situacao", [
  z.strictObject({ situacao: z.literal("feito"), dados: saida, avisos: z.array(z.string()).optional() }),
  z.strictObject({ situacao: z.literal("virou_sugestao"), sugestao_id: Id, item_ids: z.array(Id).min(1) }),
  z.strictObject({ situacao: z.literal("erro"), erro: ErroOperacao }),
]);

/** O que entra com toda operação que grava, além dos dados: a chave de repetição (CT-35). Na API é o cabeçalho
 * Idempotency-Key; no MCP e no JSON, este campo. Nos efeitos, o sistema monta a chave (CT-34). */
export const ChaveRepeticao = z.string().min(8).max(100).regex(/^[A-Za-z0-9:_~.-]+$/)
  .describe("Chave de repetição: a mesma chave com os mesmos dados não faz duas vezes; com outros dados, é barrada");

// ================================================================ Formatos usados nas saídas
const ItemLista = z.strictObject({ tabela: Json.NomeDeTabela, id: Id, titulo: Texto, situacao: Texto.nullable(), prazo: Data.nullable(), motivo: Texto.nullable().describe("Por que está na lista") });
const ResultadoTeste = z.strictObject({ hook: z.string(), passou: Booleano, motivo: z.string().nullable() });
const Assunto = z.strictObject({ tabela: Json.NomeDeTabela, id: Id }).describe("Sobre que registro é o trabalho. Vazio = é da própria empresa");
const Lida = Inteiro.describe("A versão que você leu (L-06)");
const Efeitos = z.strictObject({ muda: z.array(z.string()).describe("O que vai mudar, em palavras"), avisos: z.array(z.string()) });

export type Operacao = { grupo: string; descricao: string; portas: readonly Porta[]; agente: QuandoAgente; leitura?: boolean; idempotente?: boolean; efeito?: { ao_refazer: AoRefazer; so_depois_do_ponto?: boolean }; externo?: boolean; entrada: z.ZodType; saida: z.ZodType; erros: readonly CodigoErro[]; origem: string };
const LEITURA = ["tela", "mcp"] as const, TODAS = ["tela", "mcp", "json"] as const, SO_VOCE = ["tela"] as const, SISTEMA = ["sistema"] as const;
const E = (...c: CodigoErro[]) => ["formato_invalido", ...c] as const;
const so = (o: Record<string, z.ZodType>) => z.strictObject(o);
type Extra = Partial<Pick<Operacao, "leitura" | "idempotente" | "efeito" | "externo">>;
/** (grupo, o que faz, por onde, o agente, entrada, saída, erros, origem, extras) */
const O = (grupo: string, descricao: string, portas: readonly Porta[], agente: QuandoAgente, entrada: z.ZodType, saida: z.ZodType, erros: readonly CodigoErro[], origem: string, x: Extra = {}): Operacao => ({ grupo, descricao, portas, agente, entrada, saida, erros, origem, ...x });
const LE: Extra = { leitura: true }, REP: Extra = { idempotente: true };
const Paginas = { depois_de: Id.optional().describe("O último id da página anterior"), limite: z.int().min(1).max(100).optional().describe("Vazio = 50") };
const AjusteProcesso = z.strictObject({ operacao: z.enum(Object.keys(VALOR_POR_OPERACAO).filter((k) => !(AJUSTES_DO_FLUXO as readonly string[]).includes(k)) as [string, ...string[]]), alvo: z.string().min(1), valor: z.json().nullable(), justificativa: Motivo });
const Publicada = so({ nome: Chave, versao_id: Id, numero: Inteiro, avisos: z.array(z.string()) });

export const OPERACOES_NOMEADAS = {
  // ---------------------------------------------------------------- Contexto e leitura
  resumo_do_dia: O("Contexto e leitura", "O dia: o que ficou feito, o que está aberto, as decisões que esperam e o que vem amanhã", LEITURA, "direto", so({ data: Data.optional().describe("Vazio = hoje, no fuso da empresa") }), so({ data: Data, feito: z.array(ItemLista), aberto: z.array(ItemLista), decisoes: z.array(ItemLista), amanha: z.array(ItemLista), fila_do_agente: z.array(ItemLista) }), E(), "§8.2, D-053", LE),
  listar_pendencias: O("Contexto e leitura", "Tudo o que espera alguém: etapas, pontos, sugestões, autorizações e fluxos parados, os prazos rígidos primeiro", LEITURA, "direto", so({ assunto: Assunto.optional(), ate: Data.optional() }), so({ itens: z.array(ItemLista) }), E(), "§8.2, D-050", LE),
  o_que_mudou_desde: O("Contexto e leitura", "As mudanças do histórico depois de um ponto, para o agente se atualizar", LEITURA, "direto", so({ cursor: Id.nullable().describe("O último evento visto; vazio = as últimas 24 horas"), limite: z.int().min(1).max(500).optional() }), so({ eventos: z.array(so({ id: Id, momento: DataHora, ator_id: Id, entidade: Json.NomeDeTabela, entidade_id: Id, acao: Texto })), cursor: Id.nullable() }), E(), "§8.2, §11", LE),
  listar_eventos: O("Contexto e leitura", "Os avisos depois do último que quem lê já viu, só com ids, datas, números e palavras do sistema (CT-07)", ["tela", "mcp", "sistema", "programa"], "direto", so({ desde: z.int().min(0).describe("A ordem do último aviso já visto"), limite: z.int().min(1).max(500).optional() }), RespostaAvisos, E(), "§8.3, D-023", LE),
  obter_registro: O("Contexto e leitura", "Um registro pelo id. Para o agente, sem os campos sigilosos", LEITURA, "direto", so({ tabela: TabelaLegivel, id: Id }), so({ registro: Json.Registro }), E("nao_encontrado", "sem_permissao", "esquema_desligado"), "D-036, CT-40", LE),
  listar_registros: O("Contexto e leitura", "Os registros de uma tabela, em páginas, sem os excluídos", LEITURA, "direto", so({ tabela: TabelaLegivel, filtros: z.record(Chave, z.union([z.string(), z.number(), z.boolean(), z.null()])).optional().describe("Campo = valor; todos precisam valer"), ...Paginas }), so({ registros: z.array(Json.Registro), proximo: Id.nullable() }), E("sem_permissao", "esquema_desligado"), "D-003, CT-40", LE),
  obter_processo: O("Contexto e leitura", "Um processo em uso, com as etapas, os pontos, os ajustes e as versões da peça", LEITURA, "direto", so({ processo_id: Id }), so({ processo: TABELAS.processo_aplicado, etapas: z.array(TABELAS.etapa), pontos: z.array(TABELAS.ponto_ancoragem), ajustes: z.array(TABELAS.ajuste), entregas: z.array(TABELAS.entrega) }), E("nao_encontrado"), "§8.2", LE),
  obter_fluxo: O("Contexto e leitura", "Um fluxo em uso, com os processos, as ligações, as versões e a informação compartilhada", LEITURA, "direto", so({ fluxo_id: Id }), so({ fluxo: TABELAS.fluxo_aplicado, processos: z.array(ItemLista), ligacoes: z.array(TABELAS.ligacao_aplicada), entregas: z.array(TABELAS.entrega), compartilhado: z.array(TABELAS.informacao_compartilhada) }), E("nao_encontrado"), "V2-10", LE),
  // ---------------------------------------------------------------- Fila do agente
  iniciar_sessao: O("Fila do agente", "Abre a sessão: qual agente e o que o acionou", ["mcp"], "direto", so({ ferramenta: Ferramenta, acionada_por: z.enum(["aviso", "mensagem", "botao", "rotina"]) }), so({ sessao_id: Id }), E(), "D-051, D-055"),
  encerrar_sessao: O("Fila do agente", "Fecha a sessão, com o motivo da parada", ["mcp", "sistema"], "direto", so({ sessao_id: Id, motivo_parada: Texto.optional() }), so({ etapas_feitas: Inteiro }), E("nao_encontrado"), "D-020", REP),
  listar_etapas_prontas: O("Fila do agente", "As etapas prontas para o agente, na ordem da fila: prazo rígido, prioridade, prazo, antiguidade", LEITURA, "direto", so({ limite: z.int().min(1).max(50).optional() }), so({ etapas: z.array(ItemLista) }), E(), "D-050", LE),
  assumir_etapa: O("Fila do agente", "Reserva uma etapa por um tempo. O sistema diz que modelo usar, pela lista da etapa e pelo que ainda tem limite", ["mcp"], "direto", so({ etapa_id: Id.optional().describe("Vazio = a próxima da fila"), sessao_id: Id.optional() }), so({ etapa_id: Id, modelo: Lista, no_lugar_de: Texto.nullable().describe("O modelo que faltou, quando houve troca"), reservada_ate: DataHora }), E("nao_encontrado", "estado_nao_permite", "em_andamento", "limite_atingido"), "§6, D-054, V2-17"),
  obter_contexto_da_etapa: O("Fila do agente", "Tudo o que a etapa precisa: o que recebeu, as instruções, o resultado das funções de antes, as conexões liberadas, o que entregar e o motivo, se voltou", LEITURA, "direto", so({ etapa_id: Id }), so({
    etapa_id: Id, apelido: Chave.nullable(), recebido: Json.ValoresEntradas, objetivo: z.string().nullable(), instrucoes: z.string().nullable(), passos: z.array(Json.Registro), criterios: z.array(z.string()), skills: z.array(z.string()), aprendizados: z.array(z.string()).describe("Correções suas que valem para esta etapa"),
    funcoes_prontas: z.array(so({ funcao: Chave, resultado: z.json(), aviso: z.string().nullable() })).describe("As funções que já rodaram antes"), funcoes_disponiveis: z.array(so({ funcao: Chave, faz: z.string(), maximo: Inteiro.nullable() })), conexoes: Etapa.shape.conexoes.describe("Só o que esta etapa liberou"),
    entregar: z.array(so({ chave: Chave, tipo: Texto })), contexto: Json.ContextoTarefa.nullable(), rodada: Inteiro, tentativas: Inteiro, tentativas_usadas: Inteiro, motivo_reabertura: z.string().nullable() }), E("nao_encontrado"), "§8.2, D-051, P-26", LE),
  chamar_funcao: O("Fila do agente", "Roda uma função que a etapa liberou, com os parâmetros que ficaram para o agente", ["mcp", "sistema"], "direto", so({ etapa_id: Id, funcao: Chave, parametros: z.record(z.string(), z.json()).optional() }), so({ resultado: z.json(), aviso: z.string().nullable() }), E("nao_encontrado", "sem_permissao", "limite_atingido", "servico_externo", "esquema_desligado"), "V2-21"),
  entregar_resultado: O("Fila do agente", "Entrega o resultado da etapa. Tudo o que ela promete precisa vir; se faltar algo, nada é gravado", ["mcp"], "direto", so({ etapa_id: Id, entregue: Json.ValoresSaidas, ferramenta: Ferramenta, modelo: Lista, consumo: Json.ConsumoExecucao.optional(), sessao_id: Id.optional(), ferramenta_e_prompt: Json.FerramentaPrompt.optional() }), so({ execucao_id: Id, estado: z.enum(["concluida", "pronta"]), testes: z.array(ResultadoTeste).optional(), proxima_etapa_id: Id.nullable() }), E("nao_encontrado", "estado_nao_permite", "sem_permissao"), "D-051, D-055", REP),
  reportar_falha: O("Fila do agente", "O agente não conseguiu: a etapa volta para a fila até esgotar as tentativas, e depois passa para uma pessoa", ["mcp", "sistema"], "direto", so({ etapa_id: Id, motivo: Motivo, acabou_o_limite: Booleano.optional().describe("Não conta como falha: troca de modelo ou espera, como a etapa manda"), volta_em: DataHora.optional(), consumo: Json.ConsumoExecucao.optional(), sessao_id: Id.optional() }), so({ volta_para: z.enum(["agente", "pessoa", "espera"]), tentativas_usadas: Inteiro }), E("nao_encontrado", "estado_nao_permite"), "D-054, V2-17", REP),
  // ---------------------------------------------------------------- Etapas de pessoa
  criar_etapa_avulsa: O("Etapas", "Uma etapa sem processo, a partir de um modelo da biblioteca", [...TODAS, "efeito"], "sugestao", so({ modelo: Chave, recebe: Json.ValoresParametros.optional(), assunto: Assunto.optional(), setor_id: Id.optional(), responsavel_id: Id.optional(), prazo: Data.optional(), prioridade: Inteiro.optional() }), so({ etapa_id: Id, estado: z.enum(["pronta", "esperando"]) }), E("nao_encontrado", "regra_violada"), "D-037", { efeito: { ao_refazer: "nada" } }),
  iniciar_etapa: O("Etapas", "Você começa uma etapa pronta", SO_VOCE, "nunca", so({ etapa_id: Id }), so({ estado: z.literal("em_andamento") }), E("nao_encontrado", "estado_nao_permite"), "§6", REP),
  concluir_etapa: O("Etapas", "Você conclui a etapa com o que ela entrega; a conferência é a mesma do agente", SO_VOCE, "nunca", so({ etapa_id: Id, entregue: Json.ValoresSaidas }), so({ execucao_id: Id, testes: z.array(ResultadoTeste).optional(), proxima_etapa_id: Id.nullable() }), E("nao_encontrado", "estado_nao_permite"), "§6, §7", REP),
  dispensar_etapa: O("Etapas", "Você dispensa uma etapa aberta, com o motivo. O sistema nunca pula uma etapa sozinho", SO_VOCE, "nunca", so({ etapa_id: Id, motivo: Motivo }), so({ estado: z.literal("dispensada") }), E("nao_encontrado", "estado_nao_permite"), "D-037, D-132", REP),
  // ---------------------------------------------------------------- Pontos
  listar_pontos_pendentes: O("Pontos", "Todos os pontos em aberto, os vencidos primeiro, com o preparo quando já existe", [...LEITURA, "sistema"], "direto", so({}), so({ pontos: z.array(so({ ponto_id: Id, processo_id: Id, nome: Texto, desde: DataHora.nullable(), prazo_validacao: Data.nullable(), vencido: Booleano, preparado: Booleano })) }), E(), "D-053", LE),
  obter_ponto: O("Pontos", "O ponto com o que ele recebeu, os itens para conferir, o foco, o que o trecho entregou e o preparo", LEITURA, "direto", so({ ponto_id: Id }), so({ ponto: TABELAS.ponto_ancoragem, itens: z.array(TABELAS.item_validacao), testes: z.array(TABELAS.resultado_teste), entregue_no_trecho: z.record(z.string(), Json.ValoresSaidas) }), E("nao_encontrado"), "§8.2", LE),
  preparar_ponto: O("Pontos", "O agente grava o preparo: resumo, opções, recomendação e motivo. Não decide nada", ["mcp", "tela"], "direto", so({ ponto_id: Id, preparo: PreparoPonto }), so({ preparado_em: DataHora }), E("nao_encontrado", "estado_nao_permite"), "D-053", REP),
  aprovar_ponto: O("Pontos", "Você aprova. Num ponto item por item, diz a resposta de cada um. O agente nunca aprova", SO_VOCE, "nunca", so({ ponto_id: Id, entregue: Json.ValoresSaidas.optional().describe("O que você mudou ou escolheu; o resto segue como chegou"), decisoes: z.array(so({ decisao: Chave, motivo: Motivo.optional(), editado: z.json().optional() })).optional(), itens: z.array(so({ item_id: Id, cumprido: z.literal(true), comentario: Texto.optional() })).optional(), versao_registro: Lida }), so({ estado: z.literal("aprovado"), resultado: Chave.nullable().describe("Quando o ponto decide como o processo termina") }), E("nao_encontrado", "estado_nao_permite", "editado_por_outro"), "§6, Q-016, V2-14", REP),
  reprovar_ponto: O("Pontos", "Você manda refazer etapas do trecho, com o motivo. O motivo pode virar aprendizado, se você quiser", SO_VOCE, "nunca", so({ ponto_id: Id, motivo: Motivo, refazer: z.array(Chave).min(1), propor_aprendizado: Booleano.optional(), versao_registro: Lida }), so({ etapas_reabertas: z.array(Id), tentativas: Inteiro, aprendizado_id: Id.nullable() }), E("nao_encontrado", "estado_nao_permite", "editado_por_outro"), "§6, §7, P-26"),
  liberar_ponto: O("Pontos", "Você libera o ponto à força, com justificativa", SO_VOCE, "nunca", so({ ponto_id: Id, justificativa: Motivo }), so({ estado: z.literal("liberado_forcado") }), E("nao_encontrado", "estado_nao_permite"), "§6", REP),
  // ---------------------------------------------------------------- Processos e fluxos em uso
  aplicar_processo: O("Processos e fluxos", "Começa um processo: uma cópia da versão de agora, com o que ele recebe", [...TODAS, "efeito", "sistema"], "sugestao", so({ processo: Chave, recebe: Json.ValoresParametros.optional(), assunto: Assunto.optional(), setor_id: Id.optional(), data_ancora: Data.optional(), prioridade: Inteiro.optional() }), so({ processo_id: Id, avisos: z.array(z.string()) }), E("nao_encontrado", "ligacao_quebrada", "regra_violada"), "§7, D-033", { efeito: { ao_refazer: "nada" } }),
  aplicar_fluxo: O("Processos e fluxos", "Começa um fluxo: o mapa e a versão de cada processo ficam guardados como estão agora", [...TODAS, "efeito", "sistema"], "sugestao", so({ fluxo: Chave, recebe: Json.ValoresParametros.optional(), assunto: Assunto.optional() }), so({ fluxo_id: Id, processo_id: Id }), E("nao_encontrado", "ligacao_quebrada"), "V2-10, V2-12", { efeito: { ao_refazer: "nada" } }),
  ajustar_processo: O("Processos e fluxos", "Ajusta um processo em uso: prazo, quem faz, modelo, testes, contexto, parâmetro de função, etapa a mais ou a menos", ["tela", "json"], "nunca", so({ processo_id: Id, ajustes: z.array(AjusteProcesso).min(1) }), so({ ajuste_ids: z.array(Id) }), E("nao_encontrado", "estado_nao_permite", "ligacao_quebrada"), "D-013, D-029, CT-25"),
  ajustar_fluxo: O("Processos e fluxos", "Segue ou descarta uma ligação de um fluxo que está esperando", SO_VOCE, "nunca", so({ fluxo_id: Id, operacao: z.enum(AJUSTES_DO_FLUXO), alvo: z.string().min(1), justificativa: Motivo }), so({ ajuste_id: Id }), E("nao_encontrado", "estado_nao_permite"), "V2-10"),
  alterar_prazo: O("Processos e fluxos", "Desloca o prazo de uma etapa ou do processo inteiro, em dias, e refaz as datas seguintes", TODAS, "sugestao", so({ etapa_id: Id.optional(), processo_id: Id.optional(), deslocar_dias: z.int().refine((n) => n !== 0, "Deslocar 0 dias não muda nada"), justificativa: Motivo.optional() }).refine((x) => !!x.etapa_id !== !!x.processo_id, "Informe a etapa ou o processo, um dos dois"), so({ ajuste_id: Id, novo_prazo_final: Data.nullable() }), E("nao_encontrado", "estado_nao_permite"), "§7, D-015"),
  dispensar_processo: O("Processos e fluxos", "Você dispensa um processo, com o motivo", SO_VOCE, "nunca", so({ processo_id: Id, motivo: Motivo }), so({ estado: z.literal("dispensado") }), E("nao_encontrado", "estado_nao_permite"), "D-037", REP),
  dispensar_fluxo: O("Processos e fluxos", "Você encerra um fluxo, com o motivo. O que já terminou continua guardado", SO_VOCE, "nunca", so({ fluxo_id: Id, motivo: Motivo }), so({ estado: z.literal("dispensado"), processos_dispensados: z.array(Id) }), E("nao_encontrado", "estado_nao_permite"), "V2-10", REP),
  // ---------------------------------------------------------------- Biblioteca
  publicar_etapa: O("Biblioteca", "Grava a versão nova de uma etapa da biblioteca; antes, confere os processos que a usam", TODAS, "sugestao", so({ etapa: Etapa, nota_mudanca: Texto.optional() }), so({ nome: z.string(), versao_id: Id, numero: Inteiro, processos_conferidos: Inteiro }), E("ligacao_quebrada"), "Q-088, CT-15"),
  publicar_processo: O("Biblioteca", "Grava a versão nova de um processo, com a conferência das ligações e dos fluxos que o usam", TODAS, "sugestao", so({ processo: Processo, nota_mudanca: Texto.optional() }), Publicada, E("ligacao_quebrada"), "Q-088, CT-18"),
  publicar_fluxo: O("Biblioteca", "Grava a versão nova de um fluxo, com todos os encaixes conferidos", TODAS, "sugestao", so({ fluxo: Fluxo, nota_mudanca: Texto.optional() }), Publicada, E("ligacao_quebrada"), "V2-10"),
  copiar_modelo: O("Biblioteca", "Cria um processo da empresa a partir de um modelo geral. A cópia é dela, e mudar o modelo depois não mexe na cópia", SO_VOCE, "nunca", so({ modelo: Chave, nome: Chave }), Publicada, E("nao_encontrado", "ligacao_quebrada"), "D-133"),
  arquivar_peca: O("Biblioteca", "Tira de uso uma etapa, um processo, um fluxo ou uma função. Mostra antes quem usa", TODAS, "sugestao", so({ peca: z.enum(["etapa", "processo", "fluxo", "funcao"]), nome: z.string().min(1), arquivada: Booleano, confirmar: Booleano.optional() }), so({ situacao: z.enum(["ativo", "arquivado"]) }), E("nao_encontrado", "precisa_confirmar"), "D-013"),
  // ---------------------------------------------------------------- Funções
  publicar_funcao: O("Funções", "Grava a versão nova de uma função, como rascunho, e já roda os testes automáticos", TODAS, "sugestao", so({ funcao: Funcao }), so({ nome: Chave, versao_id: Id, numero: Inteiro, estado: z.enum(["rascunho", "testada"]), teste: Json.TesteFuncao }), E("esquema_desligado", "servico_externo"), "V2-20, V2-21"),
  testar_funcao: O("Funções", "Roda uma função com valores de exemplo e mostra o resultado, sem gravar nada", ["tela", "mcp"], "direto", so({ funcao: Chave, parametros: z.record(z.string(), z.json()) }), so({ teste: Json.TesteFuncao }), E("nao_encontrado", "servico_externo", "esquema_desligado"), "V2-21", LE),
  aprovar_funcao: O("Funções", "Você aprova a função depois de ver o teste. Só função aprovada roda numa etapa", SO_VOCE, "nunca", so({ funcao: Chave, versao_id: Id }), so({ estado: z.literal("aprovada") }), E("nao_encontrado", "estado_nao_permite"), "V2-21", REP),
  // ---------------------------------------------------------------- Conexões
  cadastrar_conexao: O("Conexões", "Cadastra ou muda um serviço de fora. A senha não passa por aqui: só o nome do segredo", SO_VOCE, "nunca", so({ conexao: Conexao, reserva: Chave.optional().describe("Que conexão entra no lugar se esta cair") }), so({ conexao_id: Id, acoes_novas: z.array(Chave).describe("Começam fechadas") }), E("regra_violada"), "P-32, V2-19"),
  testar_conexao: O("Conexões", "Confere se o serviço responde e que ações ele oferece agora", ["tela", "sistema"], "nunca", so({ conexao: Chave }), so({ estado: z.enum(["funcionando", "com_problema"]), problema: z.string().nullable(), acoes: z.array(AcaoConexao) }), E("nao_encontrado", "servico_externo"), "P-32", { externo: true }),
  ligar_conexao: O("Conexões", "Liga ou desliga uma conexão. Mostra antes que etapas param", SO_VOCE, "nunca", so({ conexao: Chave, ligada: Booleano, confirmar: Booleano.optional() }), so({ ligada: Booleano }), E("nao_encontrado", "precisa_confirmar"), "P-32"),
  liberar_acao: O("Conexões", "Libera ou fecha uma ação de uma conexão, para as etapas poderem pedir", SO_VOCE, "nunca", so({ conexao: Chave, acao: Chave, liberada: Booleano }), so({ liberada: Booleano }), E("nao_encontrado"), "P-32", REP),
  autorizar_chamada: O("Conexões", "Você autoriza ou recusa uma ação sensível que está esperando", SO_VOCE, "nunca", so({ chamada_id: Id, autoriza: Booleano, motivo: Motivo.optional() }), so({ estado: z.enum(["enviada", "barrada"]) }), E("nao_encontrado", "estado_nao_permite"), "P-32"),
  conferir_acao: O("Conexões", "O porteiro pergunta se a etapa pode usar esta ação agora. Na dúvida, não", ["programa"], "nunca", so({ etapa_id: Id, conexao: Chave, acao: Chave }), so({ pode: Booleano, espera_voce: Booleano, motivo: z.string().nullable() }), E("nao_encontrado"), "P-32", LE),
  registrar_chamada: O("Conexões", "Guarda um pedido feito a um serviço de fora e como terminou, para nunca repetir", ["programa", "sistema"], "nunca", so({ etapa_id: Id, conexao: Chave, acao: Chave, estado: z.enum(["enviada", "feita", "falhou", "incerta"]), motivo: Motivo.optional(), resposta: Json.Registro.optional() }), so({ chamada_id: Id }), E("nao_encontrado", "sem_permissao"), "M-02", REP),
  registrar_arquivo: O("Conexões", "Guarda o endereço e a conferência de um arquivo enviado ou baixado. O arquivo fica no serviço de arquivos", ["programa", "sistema", "tela"], "nunca", so({ conexao: Chave, id_externo: z.string().min(1), nome: Texto, tipo_conteudo: Texto.optional(), tamanho: Inteiro.optional(), marca: Texto.optional(), etapa_id: Id.optional() }), so({ arquivo_id: Id }), E("nao_encontrado"), "V2-18, D-027", REP),
  // ---------------------------------------------------------------- Esquemas e dados da empresa
  listar_esquemas: O("Esquemas e dados", "Os esquemas desta empresa, se estão ligados, e as tabelas e ações de cada um. Com a tabela, traz os campos e o que o agente pode gravar", LEITURA, "direto", so({ esquema: Chave.optional(), tabela: Chave.optional() }), so({ esquemas: z.array(so({ nome: Chave, categoria: z.enum(["essencial", "livre"]), ligado: Booleano, tabelas: z.array(Chave), acoes: z.array(Chave) })), contrato: Json.Registro.nullable().describe("Com a tabela: o que ela recebe para criar e para alterar") }), E("nao_encontrado"), "V2-22, CT-47", LE),
  alterar_esquema: O("Esquemas e dados", "Cria ou muda um esquema. Sem confirmar, mostra o que vai mudar e não faz nada", SO_VOCE, "nunca", so({ esquema: Esquema, confirmar: Booleano.optional() }), Efeitos, E("regra_violada", "precisa_confirmar"), "V2-22, P-24"),
  ligar_esquema: O("Esquemas e dados", "Liga ou desliga um esquema. Desligar não apaga; mostra antes que processos param", SO_VOCE, "nunca", so({ esquema: Chave, ligado: Booleano, confirmar: Booleano.optional() }), so({ ligado: Booleano, param: z.array(z.string()) }), E("nao_encontrado", "precisa_confirmar", "regra_violada"), "V2-22, P-24"),
  consultar: O("Esquemas e dados", "Roda uma consulta aprovada, com os parâmetros dela. Nunca traz tudo: toda consulta tem limite", LEITURA, "direto", so({ consulta: Chave, parametros: z.record(z.string(), z.json()) }), so({ linhas: z.array(Json.Registro), tem_mais: Booleano }), E("nao_encontrado", "esquema_desligado", "sem_permissao"), "V2-20", LE),
  criar_registro: O("Esquemas e dados", "Cria um registro numa tabela de esquema. O que o agente pode gravar na hora está escrito na própria tabela", [...TODAS, "efeito"], "sugestao", so({ tabela: Chave, dados: Json.Registro }), so({ id: Id, versao_registro: Inteiro }), E("regra_violada", "esquema_desligado", "sem_permissao"), "CT-37, CT-47", { efeito: { ao_refazer: "atualiza" } }),
  alterar_registro: O("Esquemas e dados", "Muda campos de um registro de esquema; leva a versão que foi lida", [...TODAS, "efeito"], "sugestao", so({ tabela: Chave, id: Id, versao_registro: Lida.optional().describe("Obrigatória, menos num efeito"), dados: Json.Registro }), so({ versao_registro: Inteiro }), E("nao_encontrado", "editado_por_outro", "regra_violada", "esquema_desligado", "sem_permissao"), "CT-37, CT-47", { efeito: { ao_refazer: "repete" }, idempotente: true }),
  excluir_registro: O("Esquemas e dados", "Exclui um registro de esquema. Se algo aberto depende dele, mostra o quê e não exclui", TODAS, "sugestao", so({ tabela: Chave, id: Id, versao_registro: Lida }), so({ excluido: z.literal(true) }), E("nao_encontrado", "editado_por_outro", "exclusao_bloqueada", "esquema_desligado", "sem_permissao"), "L-08, CT-47"),
  executar_acao: O("Esquemas e dados", "Faz uma ação de um esquema ligado, como aceitar uma proposta. listar_esquemas diz quais existem", [...TODAS, "efeito", "externo"], "sugestao", so({ acao: Chave, dados: Json.Registro }), so({ resultado: Json.Registro }), E("nao_encontrado", "estado_nao_permite", "editado_por_outro", "regra_violada", "esquema_desligado", "sem_permissao"), "CT-48", { efeito: { ao_refazer: "nada" } }),
  // ---------------------------------------------------------------- Pacotes
  conferir_pacote: O("Pacotes", "Mostra tudo o que um pacote vai mudar, sem mexer em nada", SO_VOCE, "nunca", so({ pacote: Pacote }), so({ muda: z.array(z.string()), avisos: z.array(z.string()), suas: z.array(z.string()).describe("As peças que a empresa mudou"), escolher: z.array(Json.Registro).describe("Onde os dois mudaram o mesmo lugar") }), E("regra_violada", "ligacao_quebrada"), "P-28, P-33", LE),
  instalar_pacote: O("Pacotes", "Instala ou atualiza um pacote. Entra inteiro ou não entra; o que a empresa mudou fica", SO_VOCE, "nunca", so({ pacote: Pacote, escolhas: z.record(z.string(), z.union([z.enum(["manter", "trocar"]), z.array(z.string())])).optional() }), so({ muda: z.array(z.string()), escolher: z.array(Json.Registro) }), E("regra_violada", "ligacao_quebrada"), "P-28, P-33", REP),
  exportar_pacote: O("Pacotes", "Fecha um pacote com as peças escolhidas e tudo de que elas precisam. Sem dados e sem senhas", SO_VOCE, "nunca", so({ nome: Chave, versao: Pacote.shape.versao, pecas: z.array(so({ peca: z.enum(["processo", "fluxo", "funcao", "conexao", "esquema"]), nome: Chave })).min(1) }), so({ pacote: Pacote, conferir: z.array(z.string()).describe("Onde parece haver contato, endereço ou senha") }), E("nao_encontrado"), "P-28", LE),
  // ---------------------------------------------------------------- Sugestões e aprendizado
  sugerir_alteracoes: O("Sugestões e aprendizado", "Cria uma sugestão com operações do catálogo; cada item é conferido antes", TODAS, "direto", so({ titulo: Texto, itens: z.array(Json.OperacaoSugerida).min(1) }), so({ sugestao_id: Id, item_ids: z.array(Id) }), E("sem_permissao"), "D-037, P14"),
  decidir_sugestao: O("Sugestões e aprendizado", "Você decide item a item: aprovar, aprovar editado ou rejeitar. Não existe aprovar tudo", SO_VOCE, "nunca", so({ sugestao_id: Id, decisoes: z.array(z.discriminatedUnion("decisao", [so({ item_id: Id, decisao: z.literal("aprovar") }) as any, so({ item_id: Id, decisao: z.literal("aprovar_editado"), dados: Json.Registro }) as any, so({ item_id: Id, decisao: z.literal("rejeitar"), motivo: Motivo.optional() }) as any])).min(1) }), so({ estado: z.enum(["pendente", "aprovado", "parcialmente_aprovado", "rejeitado"]), aplicados: z.array(Id), erros: z.array(so({ item_id: Id, erro: ErroOperacao })) }), E("nao_encontrado", "estado_nao_permite"), "§6, V2-14"),
  propor_aprendizado: O("Sugestões e aprendizado", "Propõe uma regra a partir de uma correção sua. Só vale depois que você aprova", ["tela", "mcp"], "direto", so({ texto: TextoLongo, vale_em: z.enum(["etapa", "processo", "setor", "tudo"]), vale_nome: Texto.optional(), assunto: Assunto.optional(), ponto_id: Id.optional() }).refine((x) => (x.vale_em === "tudo") === !x.vale_nome, "Diga em qual etapa, processo ou setor vale"), so({ aprendizado_id: Id }), E("nao_encontrado"), "P-26"),
  decidir_aprendizado: O("Sugestões e aprendizado", "Você aprova, recusa ou desliga um aprendizado", SO_VOCE, "nunca", so({ aprendizado_id: Id, estado: z.enum(["ativo", "recusado", "desligado"]) }), so({ estado: z.enum(["ativo", "recusado", "desligado"]) }), E("nao_encontrado"), "P-26", REP),
  // ---------------------------------------------------------------- Configurações e acesso
  alterar_configuracao: O("Configurações e acesso", "Muda uma configuração; fica no histórico. O agente só lê", ["tela", "json"], "nunca", so({ grupo: Texto, chave: Texto, valor: Json.ValorConfiguracao }), so({ valor: Json.ValorConfiguracao }), E("nao_encontrado"), "D-025", REP),
  criar_credencial: O("Configurações e acesso", "Cria uma chave de acesso; o segredo aparece uma vez só", SO_VOCE, "nunca", so({ tipo: z.enum(["token_mcp", "token_programa", "login_externo", "link_registro"]), ator_id: Id.optional(), alvo: Assunto.optional(), escopo: Json.EscopoCredencial, validade: DataHora.optional() }).refine((x) => (x.tipo === "link_registro") === !!x.alvo, "Só o link de registro aponta para um registro"), so({ credencial_id: Id, segredo: z.string() }), E("nao_encontrado"), "L-18"),
  revogar_credencial: O("Configurações e acesso", "Revoga uma chave na hora", SO_VOCE, "nunca", so({ credencial_id: Id }), so({ revogada_em: DataHora }), E("nao_encontrado"), "L-18", REP),
  // ---------------------------------------------------------------- Rotinas do sistema
  passar_o_tempo: O("Rotinas do sistema", "O relógio: solta reservas vencidas, começa o que esperava uma data e retoma o que esperava o limite de uso", SISTEMA, "nunca", so({ agora: DataHora }), so({ retomadas: Inteiro }), E(), "§6, V2-17", REP),
  gerar_ocorrencias: O("Rotinas do sistema", "Cria o trabalho das rotinas, uma vez por período, sem duplicar", SISTEMA, "nunca", so({ ate: DataHora }), so({ criadas: z.array(Id) }), E(), "§7 item 7", REP),
  disparar_gatilhos: O("Rotinas do sistema", "Um aviso começa os processos e fluxos dos gatilhos que combinam com ele, uma vez só", SISTEMA, "nunca", so({ evento_id: Id }), so({ comecados: z.array(so({ gatilho_id: Id, tabela: Chave, id: Id })) }), E("nao_encontrado"), "D-024, D-049", REP),
  varrer_pontos_em_aberto: O("Rotinas do sistema", "Avisa de todos os pontos em aberto, os vencidos primeiro", SISTEMA, "nunca", so({ agora: DataHora }), so({ pontos: Inteiro, notificacao_ids: z.array(Id) }), E(), "D-053", REP),
  enviar_notificacoes: O("Rotinas do sistema", "Solta cada aviso das regras de lembrete uma vez; cada canal ligado recebe a sua cópia", SISTEMA, "nunca", so({ agora: DataHora }), so({ enviadas: Inteiro, falhas: Inteiro }), E("servico_externo"), "§10, D-058", { idempotente: true, externo: true }),
} as const satisfies Record<string, Operacao>;
