// Catálogo de operações (fase 2, etapa 3; CONTRATOS.md §7).
// Uma operação é uma função do núcleo (D-036, P12): a tela, a API, o MCP, a entrada por JSON (P14) e os efeitos de tarefa (CT-19)
// chamam as mesmas operações, com os mesmos contratos. Aqui fica, para cada uma: o que recebe, o que devolve, quem pode chamar,
// se o agente faz direto ou vira sugestão, se pode ser efeito de tarefa e o que acontece quando a tarefa é refeita, e os erros.
// As operações de cadastro (criar_, alterar_ e excluir_ de cada tabela) ficam em operacoes_cadastro.ts.
import * as z from "zod";
import {
  Booleano, Data, DataHora, DecisaoAjuste, Id, Inteiro, Lista, NomeTabela, Periodo, Ref, Texto, TextoLongo, TipoLigacao, Url,
} from "./tipos.ts";
import { TABELAS } from "./entidades.ts";
import * as Json from "./json.ts";
import { RespostaCanal } from "./eventos.ts";
import {
  AgendamentoPadrao, Criterios, EfeitosTarefa, EntradasTarefa, ParametrosProcesso, PassosTarefa, PreparoPonto, ProcessosLigados, SaidasTarefa,
  SequenciaProcesso, VALOR_POR_OPERACAO,
} from "./processos.ts";

const Chave = z.string().regex(/^[a-z][a-z0-9_]*$/).describe("Chave em snake_case (minúsculas, números e _)");
const Apelido = z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/).describe("Apelido de uma tarefa ou ponto dentro do processo (t1, t2, pA…)");
/** As tabelas que as leituras genéricas mostram: todas, menos as credenciais de acesso (o token não sai pela API, §12). */
export const TABELAS_FORA_DA_LEITURA = ["credencial_acesso"] as const;
const TabelaLegivel = NomeTabela.exclude([...TABELAS_FORA_DA_LEITURA]).describe("Nome de uma tabela do modelo (as credenciais de acesso não saem, §12)");
const Motivo = z.string().min(1).max(300).describe("O motivo, em uma frase");
/** A ferramenta de IA, da lista ferramentas_ia das Configurações, que você mesmo edita (D-058). */
const Ferramenta = Lista.describe("A ferramenta de IA, da lista ferramentas_ia das Configurações (D-058)");

// ================================================================ Portas, permissões e repetição (CT-32 a CT-35)
/** Por onde uma operação pode ser chamada. A tela e a API são a mesma porta para o contrato (a tela chama a API). */
export const Porta = z.enum(["tela", "mcp", "json", "efeito", "sistema", "portal"])
  .describe("tela: você, pela interface ou pela API. mcp: o agente. json: o JSON colado por você (vira sugestão, P14). efeito: um efeito de tarefa (CT-19). sistema: o Cron, os gatilhos e o motor. portal: a Área do cliente (fora do MVP)");
export type Porta = z.infer<typeof Porta>;

/** O que acontece quando o agente chama a operação (D-005, Q-005). O padrão de cada operação pode ir de direto para sugestão
 * (e volta) nas Configurações (autonomia por tipo de ação, D-025); "nunca" não muda. */
export const QuandoAgente = z.enum(["direto", "sugestao", "nunca"]);
export type QuandoAgente = z.infer<typeof QuandoAgente>;

/** O que acontece com o efeito quando a tarefa é refeita (reprovação no ponto, falha de um teste): o efeito nunca se repete
 * do zero. A chave de repetição é o processo, o apelido da tarefa, a posição do efeito e, com para_cada, o item (CT-34). */
export const AoRefazer = z.enum(["atualiza", "repete", "nada"])
  .describe("atualiza: muda o registro que o efeito criou da primeira vez, se ele ainda pode mudar. repete: roda de novo com os valores novos (a operação só põe valores, não cria nada). nada: o que foi feito fica; a tarefa refeita não mexe");
export type AoRefazer = z.infer<typeof AoRefazer>;

// ================================================================ Erros (CT-36)
export const CodigoErro = z.enum([
  "formato_invalido", "nao_encontrado", "sem_permissao", "estado_nao_permite", "editado_por_outro", "exclusao_bloqueada", "regra_violada",
  "ligacao_quebrada", "repeticao_diferente", "em_andamento", "limite_atingido", "servico_externo",
]).describe("O tipo do erro; a mensagem diz o resto, em português");
export type CodigoErro = z.infer<typeof CodigoErro>;

/** O que cada código quer dizer, para o documento e para a descrição das ferramentas do MCP. */
export const SIGNIFICADO_ERRO: Record<CodigoErro, string> = {
  formato_invalido: "Os dados não batem com o contrato. Diz o campo e o motivo; nada é gravado",
  nao_encontrado: "O registro não existe ou foi excluído",
  sem_permissao: "Quem chamou não pode fazer esta operação por esta porta (por exemplo, o agente aprovando um ponto)",
  estado_nao_permite: "O registro está num estado em que a operação não vale (por exemplo, enviar uma proposta já aceita)",
  editado_por_outro: "O registro mudou depois que você o leu (L-06). Traz a versão atual; nada é gravado por cima",
  exclusao_bloqueada: "Há coisas ligadas ainda ativas (L-08). Traz a lista do que falta finalizar",
  regra_violada: "Uma regra do banco barrou (F-06). Traz o nome da regra e a frase dela",
  ligacao_quebrada: "A mudança quebra uma ligação de processo (CT-15, CT-18). Traz a lista",
  repeticao_diferente: "A mesma chave de repetição chegou com outros dados. Nada é feito (CT-35)",
  em_andamento: "A mesma chave de repetição ainda está sendo feita. Tente de novo em instantes",
  limite_atingido: "Um limite das Configurações foi atingido (camada rasa, tarefas por execução, tentativas da IA)",
  servico_externo: "Um serviço de fora (o Google Drive, por exemplo) falhou. Nada ficou pela metade",
};

const PendenciaExclusao = z.strictObject({
  tabela: NomeTabela, id: Id, titulo: Texto.describe("Como o registro aparece para você"),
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
  erros: z.array(z.string()).optional().describe("ligacao_quebrada e formato_invalido: a lista completa"),
}).superRefine((e, ctx) => {
  const precisa: Partial<Record<CodigoErro, keyof typeof e>> = { editado_por_outro: "versao_atual", exclusao_bloqueada: "pendencias", regra_violada: "regra", ligacao_quebrada: "erros" };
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
const ItemLista = z.strictObject({
  tabela: NomeTabela, id: Id, titulo: Texto, situacao: Texto.nullable(), prazo: Data.nullable(),
  motivo: Texto.nullable().describe("Por que está na lista: atrasado, vencido, falhou, sem resposta…"),
});
const ResultadoHook = z.strictObject({ hook: Chave, passou: Booleano, motivo: z.string().nullable() });

// ================================================================ As operações
export type Operacao = {
  grupo: string;
  descricao: string;
  portas: readonly Porta[];
  agente: QuandoAgente;
  leitura?: boolean;
  idempotente?: boolean;
  efeito?: { ao_refazer: AoRefazer; so_depois_do_ponto?: boolean };
  externo?: boolean;
  entrada: z.ZodType;
  saida: z.ZodType;
  erros: readonly CodigoErro[];
  origem: string;
};

const LEITURA = ["tela", "mcp"] as const;
const TODAS_DE_ESCRITA = ["tela", "mcp", "json"] as const;
const E = (...c: CodigoErro[]) => ["formato_invalido", ...c] as const;
const so = (o: Record<string, z.ZodType>) => z.strictObject(o);

/** As operações com nome. As de cadastro (criar_x, alterar_x, excluir_x) vêm de operacoes_cadastro.ts. */
export const OPERACOES_NOMEADAS = {
  // ---------------------------------------------------------------- Contexto e leitura (§8.2)
  resumo_do_dia: {
    grupo: "Contexto e leitura", descricao: "O dia: compromissos, prazos, atrasos, pontos em aberto e a fila da IA",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2, D-053",
    entrada: so({ data: Data.optional().describe("Vazio = hoje, no fuso da empresa") }),
    saida: so({ data: Data, compromissos: z.array(ItemLista), prazos: z.array(ItemLista), atrasos: z.array(ItemLista), pontos_em_aberto: z.array(ItemLista), fila_ia: z.array(ItemLista) }),
    erros: E(),
  },
  listar_pendencias: {
    grupo: "Contexto e leitura", descricao: "Tudo o que espera alguém: tarefas, pontos, sugestões e entradas faltando, o externo rígido primeiro (D-050)",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2, D-050",
    entrada: so({ dono_id: Ref.optional(), ate: Data.optional() }),
    saida: so({ itens: z.array(ItemLista) }),
    erros: E(),
  },
  o_que_mudou_desde: {
    grupo: "Contexto e leitura", descricao: "As mudanças do histórico depois de um ponto (o cursor), para o agente se atualizar",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2, §11",
    entrada: so({ cursor: Id.nullable().describe("O id do último evento visto; vazio = as últimas 24 horas"), limite: z.int().min(1).max(500).optional() }),
    saida: so({ eventos: z.array(so({ id: Id, momento: DataHora, ator_id: Ref, entidade: NomeTabela, entidade_id: Id, acao: Texto })), cursor: Id.nullable() }),
    erros: E(),
  },
  listar_eventos: {
    grupo: "Contexto e leitura", descricao: "Os avisos do canal depois do último que quem lê já viu (a ordem), só com ids, datas e números (CT-07, CT-42)",
    portas: ["tela", "mcp", "sistema"], agente: "direto", leitura: true, origem: "§8.3, D-023",
    entrada: so({ desde: z.int().min(0).describe("A ordem do último aviso já visto; 0 = desde o começo"), limite: z.int().min(1).max(500).optional().describe("Vazio = 100") }),
    saida: RespostaCanal,
    erros: E(),
  },
  obter_registro: {
    grupo: "Contexto e leitura", descricao: "Um registro qualquer pelo id, com todas as colunas (as telas de cadastro e o agente, CT-40)",
    portas: LEITURA, agente: "direto", leitura: true, origem: "D-036, CT-40",
    entrada: so({ tabela: TabelaLegivel, id: Id }),
    saida: so({ registro: Json.Registro }),
    erros: E("nao_encontrado", "sem_permissao"),
  },
  listar_registros: {
    grupo: "Contexto e leitura", descricao: "Os registros de uma tabela, de 50 em 50 (até 100), em ordem de id, sem os excluídos (CT-40)",
    portas: LEITURA, agente: "direto", leitura: true, origem: "D-003, CT-40",
    entrada: so({ tabela: TabelaLegivel, depois_de: Id.optional().describe("O último id da página anterior; vazio = o começo"), limite: z.int().min(1).max(100).optional().describe("Vazio = 50") }),
    saida: so({ registros: z.array(Json.Registro), proximo: Id.nullable().describe("Para pedir a próxima página; vazio = acabou") }),
    erros: E("sem_permissao"),
  },
  obter_processo: {
    grupo: "Contexto e leitura", descricao: "Um processo aplicado com as tarefas, os pontos, os ajustes e as ligações",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2",
    entrada: so({ processo_id: Id }),
    saida: so({ processo: TABELAS.processo_aplicado, tarefas: z.array(TABELAS.tarefa), pontos: z.array(TABELAS.ponto_ancoragem), ajustes: z.array(TABELAS.ajuste), ligacoes: z.array(TABELAS.ligacao_processo) }),
    erros: E("nao_encontrado"),
  },
  obter_contato: {
    grupo: "Contexto e leitura", descricao: "Um contato com as marcas, as negociações, os contratos e os processos abertos",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2",
    entrada: so({ contato_id: Id }),
    saida: so({ contato: TABELAS.contato, marcas: z.array(TABELAS.marca), oportunidades: z.array(TABELAS.oportunidade), contratos: z.array(TABELAS.contrato), processos_abertos: z.array(ItemLista) }),
    erros: E("nao_encontrado"),
  },
  // ---------------------------------------------------------------- Fila da IA (§8.2, D-051, D-054)
  iniciar_sessao: {
    grupo: "Fila da IA", descricao: "Abre a sessão do agente: qual ferramenta e o que a acionou (D-055)",
    portas: ["mcp"], agente: "direto", origem: "D-051, D-055",
    entrada: so({ ferramenta: Ferramenta, acionada_por: z.enum(["aviso", "mensagem", "botao", "rotina"]).describe("aviso: um aviso do sistema, pelo conector da ferramenta escolhida; mensagem: uma resposta sua por um canal de aviso (D-057, D-058)") }),
    saida: so({ sessao_id: Id }),
    erros: E(),
  },
  encerrar_sessao: {
    grupo: "Fila da IA", descricao: "Fecha a sessão do agente, com o motivo da parada (ponto, passo humano, entrada faltando, limite)",
    portas: ["mcp", "sistema"], agente: "direto", idempotente: true, origem: "D-020, D-051",
    entrada: so({ sessao_id: Id, motivo_parada: Texto.optional() }),
    saida: so({ tarefas_feitas: Inteiro }),
    erros: E("nao_encontrado"),
  },
  listar_tarefas_prontas_para_ia: {
    grupo: "Fila da IA", descricao: "A fila da IA: tarefas prontas em modo IA, na ordem da fila (externo rígido, prazo, prioridade, antiguidade; D-050)",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2, D-050",
    entrada: so({ limite: z.int().min(1).max(50).optional().describe("Padrão: o limite por execução das Configurações (D-020)") }),
    saida: so({ tarefas: z.array(ItemLista) }),
    erros: E(),
  },
  assumir_tarefa: {
    grupo: "Fila da IA", descricao: "Reserva a tarefa para a sessão, com prazo (reserva com expiração, §6)",
    portas: ["mcp"], agente: "direto", origem: "§6, §8.2",
    entrada: so({ tarefa_id: Id, sessao_id: Id.optional() }),
    saida: so({ tarefa_id: Id, reservada_ate: DataHora }),
    erros: E("nao_encontrado", "estado_nao_permite", "em_andamento", "limite_atingido"),
  },
  obter_contexto_da_tarefa: {
    grupo: "Fila da IA", descricao: "O que a tarefa precisa: entradas resolvidas, passos, critérios, saídas esperadas, contexto, modelo e o motivo, se voltou",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2, D-051",
    entrada: so({ tarefa_id: Id }),
    saida: so({
      tarefa_id: Id, apelido: Apelido.nullable(), entradas_resolvidas: Json.ValoresEntradas, passos: PassosTarefa, criterios: Criterios.nullable(),
      saidas_esperadas: SaidasTarefa, contexto: Json.ContextoTarefa.nullable(), modelo_ia: Lista.nullable(), tentativas_ia: Inteiro, tentativas_ia_usadas: Inteiro,
      motivo_reabertura: z.string().nullable(), sessao_anterior_id: Id.nullable().describe("Com contexto continua: a sessão da tarefa anterior"),
    }),
    erros: E("nao_encontrado"),
  },
  entregar_resultado: {
    grupo: "Fila da IA", descricao: "Entrega as saídas da tarefa de IA, com a ferramenta, o modelo e o consumo; as saídas são conferidas antes de gravar (D-051)",
    portas: ["mcp"], agente: "direto", idempotente: true, origem: "§7 item 11, §8.2, D-051, D-055",
    entrada: so({
      tarefa_id: Id, saidas: Json.ValoresSaidas, ferramenta: Ferramenta, modelo: Lista.describe("O modelo usado, da lista modelos_ia"),
      consumo: Json.ConsumoExecucao.optional(), sessao_id: Id.optional(), ferramenta_e_prompt: Json.FerramentaPrompt.optional(),
    }),
    saida: so({ execucao_id: Id, tarefa_estado: z.enum(["concluida_por_ia", "pronta"]), hooks: z.array(ResultadoHook).optional(), proxima_tarefa_id: Id.nullable() }),
    erros: E("nao_encontrado", "estado_nao_permite", "sem_permissao"),
  },
  reportar_falha: {
    grupo: "Fila da IA", descricao: "A IA não conseguiu: a tarefa volta à fila em IA até esgotar as tentativas, depois em modo manual (D-054)",
    portas: ["mcp", "sistema"], agente: "direto", idempotente: true, origem: "§7.1, D-054",
    entrada: so({ tarefa_id: Id, motivo: Motivo, ferramenta: Ferramenta.optional(), modelo: Lista.optional(), consumo: Json.ConsumoExecucao.optional(), sessao_id: Id.optional() }),
    saida: so({ volta_como: z.enum(["ia", "manual"]), tentativas_ia_usadas: Inteiro }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  // ---------------------------------------------------------------- Tarefas de pessoa
  criar_tarefa_avulsa: {
    grupo: "Tarefas", descricao: "Uma tarefa sem processo, com dono, estado e prazo (D-037)",
    portas: [...TODAS_DE_ESCRITA, "efeito"], agente: "sugestao", efeito: { ao_refazer: "nada" }, origem: "D-037, D-050",
    entrada: so({
      modelo_tarefa_id: Id, dono_id: Ref, projeto_id: Ref.optional(), area_id: Ref.optional(),
      registro_origem_entidade: NomeTabela.optional().describe("De onde veio a avulsa: a tabela (por exemplo, oportunidade, num follow-up)"),
      registro_origem_id: Id.optional().describe("De onde veio a avulsa: o registro"),
      prazo: Data.optional(), prioridade: Inteiro.optional(), modo: z.enum(["manual", "ia"]).optional(),
    }).refine((x) => !x.registro_origem_entidade === !x.registro_origem_id, "A origem leva a tabela e o registro juntos (L-14)"),
    saida: so({ tarefa_id: Id, estado: z.enum(["pronta", "aguardando_entrada"]) }),
    erros: E("nao_encontrado", "regra_violada"),
  },
  iniciar_tarefa: {
    grupo: "Tarefas", descricao: "Você começa uma tarefa pronta (pronta → em andamento)",
    portas: ["tela"], agente: "nunca", idempotente: true, origem: "§6",
    entrada: so({ tarefa_id: Id }),
    saida: so({ estado: z.literal("em_andamento") }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  concluir_tarefa: {
    grupo: "Tarefas", descricao: "Você conclui a tarefa com as saídas; as saídas são conferidas como na entrega da IA",
    portas: ["tela"], agente: "nunca", idempotente: true, origem: "§6, §7",
    entrada: so({ tarefa_id: Id, saidas: Json.ValoresSaidas }),
    saida: so({ execucao_id: Id, hooks: z.array(ResultadoHook).optional(), proxima_tarefa_id: Id.nullable() }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  dispensar_tarefa: {
    grupo: "Tarefas", descricao: "Dispensa uma tarefa não concluída, com motivo; só você (D-037)",
    portas: ["tela"], agente: "nunca", idempotente: true, origem: "§6, D-037",
    entrada: so({ tarefa_id: Id, motivo: Motivo }),
    saida: so({ estado: z.literal("dispensada") }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  // ---------------------------------------------------------------- Pontos de ancoragem (§6, §8.2, D-042, D-053)
  listar_pontos_pendentes: {
    grupo: "Pontos", descricao: "Todos os pontos em aberto, os vencidos primeiro, com o preparo quando já existe (D-053)",
    portas: [...LEITURA, "sistema"], agente: "direto", leitura: true, origem: "§8.2, D-053",
    entrada: so({}),
    saida: so({ pontos: z.array(so({
      ponto_id: Id, processo_id: Id, nome: Texto, desde: DataHora.nullable(), prazo_validacao: DataHora.nullable(), vencido: Booleano, preparado: Booleano,
    })) }),
    erros: E(),
  },
  obter_ponto: {
    grupo: "Pontos", descricao: "O ponto com os itens de validação, o foco, as saídas do trecho e o preparo",
    portas: LEITURA, agente: "direto", leitura: true, origem: "§8.2",
    entrada: so({ ponto_id: Id }),
    saida: so({ ponto: TABELAS.ponto_ancoragem, itens: z.array(TABELAS.item_validacao), saidas_do_trecho: z.record(Apelido, Json.ValoresSaidas) }),
    erros: E("nao_encontrado"),
  },
  preparar_ponto: {
    grupo: "Pontos", descricao: "O agente grava o preparo do ponto: resumo, opções, recomendação e motivo. Não decide nada (D-053)",
    portas: ["mcp", "tela"], agente: "direto", idempotente: true, origem: "§8.2, D-053",
    entrada: so({ ponto_id: Id, preparo: PreparoPonto }),
    saida: so({ preparado_em: DataHora }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  aprovar_ponto: {
    grupo: "Pontos", descricao: "Você aprova o ponto, item a item; libera o trecho seguinte. O agente nunca aprova (Q-016)",
    portas: ["tela"], agente: "nunca", idempotente: true, origem: "§6, Q-016",
    entrada: so({ ponto_id: Id, itens: z.array(so({ item_id: Id, cumprido: z.literal(true), comentario: Texto.optional() })).optional(), versao_registro: Inteiro }),
    saida: so({ estado: z.literal("aprovado"), tarefas_liberadas: z.array(Id) }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  reprovar_ponto: {
    grupo: "Pontos", descricao: "Você reprova: escolhe as tarefas do trecho para refazer ou abre uma sessão de ajuste (§7 item 5)",
    portas: ["tela"], agente: "nunca", origem: "§6, §7",
    entrada: so({ ponto_id: Id, motivo: Motivo, refazer: z.array(Apelido).min(1).optional(), sessao_de_ajuste: z.literal(true).optional(), versao_registro: Inteiro })
      .refine((x) => !!x.refazer !== !!x.sessao_de_ajuste, "Escolha as tarefas para refazer ou a sessão de ajuste, uma das duas"),
    saida: so({ estado: z.literal("reprovado"), tarefas_reabertas: z.array(Id), tentativas: Inteiro }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  liberar_ponto: {
    grupo: "Pontos", descricao: "Você libera o ponto à força, com justificativa (ajuste liberar_ponto)",
    portas: ["tela"], agente: "nunca", idempotente: true, origem: "§6",
    entrada: so({ ponto_id: Id, justificativa: Motivo }),
    saida: so({ estado: z.literal("liberado_forcado"), tarefas_liberadas: z.array(Id) }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  // ---------------------------------------------------------------- Processos (§7, D-033, D-049)
  aplicar_processo: {
    grupo: "Processos", descricao: "Aplica um Modelo de Processo: cópia congelada, parâmetros, dono, prazos e os processos ligados (§7 item 1)",
    portas: [...TODAS_DE_ESCRITA, "efeito", "sistema"], agente: "sugestao", efeito: { ao_refazer: "nada" }, origem: "§7, D-033, D-048, D-049",
    entrada: so({
      modelo_processo_id: Id, dono_id: Ref, projeto_id: Ref.nullable().optional(), area_id: Ref.nullable().optional(), parametros: Json.ValoresParametros.optional(),
      data_ancora: Data.optional().describe("Sem data = o padrão do Modelo; sem âncora = backlog"),
      ajustes: z.array(so({ operacao: z.enum(Object.keys(VALOR_POR_OPERACAO) as [string, ...string[]]), alvo: z.string(), valor: z.json().nullable(), justificativa: Motivo })).optional(),
    }),
    saida: so({ processo_id: Id, nivel: Inteiro, processos_ligados: z.array(Id) }),
    erros: E("nao_encontrado", "ligacao_quebrada", "limite_atingido", "regra_violada"),
  },
  ajustar_processo: {
    grupo: "Processos", descricao: "Ajusta um processo em uso: prazo, modo, testes, contexto, modelo, tentativas, tarefa a mais ou a menos (CT-25)",
    portas: ["tela", "json"], agente: "sugestao", origem: "D-013, D-029, CT-25",
    entrada: so({ processo_id: Id, ajustes: z.array(so({
      operacao: z.enum(Object.keys(VALOR_POR_OPERACAO) as [string, ...string[]]), alvo: z.string().min(1), valor: z.json().nullable(), justificativa: Motivo,
    })).min(1) }),
    saida: so({ ajuste_ids: z.array(Id) }),
    erros: E("nao_encontrado", "estado_nao_permite", "ligacao_quebrada"),
  },
  alterar_prazo: {
    grupo: "Processos", descricao: "Desloca o prazo de uma tarefa, ou do processo inteiro, em dias; vira um ajuste e recalcula as datas seguintes (§7 item 6)",
    portas: TODAS_DE_ESCRITA, agente: "sugestao", origem: "§7, D-015",
    entrada: so({ tarefa_id: Id.optional(), processo_id: Id.optional(), deslocar_dias: z.int().refine((n) => n !== 0, "Deslocar 0 dias não muda nada"), justificativa: Motivo.optional() })
      .refine((x) => !!x.tarefa_id !== !!x.processo_id, "Informe a tarefa ou o processo, um dos dois"),
    saida: so({ ajuste_id: Id, novo_prazo_final: Data.nullable() }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  ligar_processos: {
    grupo: "Processos", descricao: "Liga dois processos aplicados no padrão do MS Project, com folga em dias (D-049). Pelo agente, vira sugestão",
    portas: ["tela", "mcp", "json"], agente: "sugestao", origem: "§7 item 8, §8.2, D-049",
    entrada: so({ anterior_id: Id, seguinte_id: Id, tipo: TipoLigacao, folga_dias: z.int(), justificativa: Motivo.optional() })
      .refine((x) => x.anterior_id !== x.seguinte_id, "Um processo não se liga a ele mesmo"),
    saida: so({ ligacao_id: Id }),
    erros: E("nao_encontrado", "estado_nao_permite", "regra_violada"),
  },
  dispensar_processo: {
    grupo: "Processos", descricao: "Dispensa um processo, com motivo; só você (D-037)",
    portas: ["tela"], agente: "nunca", idempotente: true, origem: "§6, D-037",
    entrada: so({ processo_id: Id, motivo: Motivo }),
    saida: so({ estado: z.literal("dispensado") }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  // ---------------------------------------------------------------- Biblioteca (D-013, Q-088, CT-15)
  publicar_versao_modelo_tarefa: {
    grupo: "Biblioteca", descricao: "Grava a versão nova de um Modelo de Tarefa; antes, confere os Modelos de Processo que o usam (CT-15)",
    portas: TODAS_DE_ESCRITA, agente: "sugestao", origem: "D-013, Q-088, CT-15",
    entrada: so({
      modelo_tarefa_id: Id.optional().describe("O Modelo; vazio = um Modelo novo, com o nome"), nome: Texto.optional().describe("Só no Modelo novo"), objetivo: TextoLongo, entradas: EntradasTarefa, saidas: SaidasTarefa, passos: PassosTarefa, criterios_qualidade: Criterios.optional(),
      duracao_padrao: Inteiro.optional(), modo_padrao: z.enum(["manual", "ia"]).optional(), apta_para_ia: Booleano.optional(), usa_skills: Booleano.optional(),
      efeitos: EfeitosTarefa.optional(), contexto_padrao: z.enum(["novo", "continua"]).optional(), modelo_ia: Lista.optional(), tentativas_ia: z.int().min(1).optional(),
      ferramenta_ids: z.array(Id).optional(), skill_ids: z.array(Id).optional(), nota_mudanca: Texto.optional(),
    }).refine((x) => !!x.modelo_tarefa_id !== !!x.nome, "Informe o Modelo (versão nova) ou o nome (Modelo novo), um dos dois"),
    saida: so({ modelo_tarefa_id: Id, versao_id: Id, numero: Inteiro, processos_conferidos: Inteiro }),
    erros: E("nao_encontrado", "ligacao_quebrada"),
  },
  publicar_versao_modelo_processo: {
    grupo: "Biblioteca", descricao: "Grava a versão nova de um Modelo de Processo, com a conferência das ligações (CT-18)",
    portas: TODAS_DE_ESCRITA, agente: "sugestao", origem: "D-013, Q-088, CT-18",
    entrada: so({
      modelo_processo_id: Id.optional().describe("O Modelo; vazio = um Modelo novo, com o nome"), nome: Texto.optional().describe("Só no Modelo novo"),
      descricao: TextoLongo.optional(), parametros: ParametrosProcesso.optional(), sequencia: SequenciaProcesso, dono_padrao: z.enum(["cliente", "empresa"]).optional(),
      area_padrao_id: Ref.optional(), agendamento_padrao: AgendamentoPadrao.optional(), processos_ligados: ProcessosLigados.optional(),
      fonte_ids: z.array(Id).optional(), nota_mudanca: Texto.optional(),
    }).refine((x) => !!x.modelo_processo_id !== !!x.nome, "Informe o Modelo (versão nova) ou o nome (Modelo novo), um dos dois"),
    saida: so({ modelo_processo_id: Id, versao_id: Id, numero: Inteiro, avisos: z.array(z.string()) }),
    erros: E("nao_encontrado", "ligacao_quebrada"),
  },
  // ---------------------------------------------------------------- Comercial (D-031, D-037, D-041, Q-062)
  criar_proposta: {
    grupo: "Comercial", descricao: "Cria a proposta v1, em rascunho, de uma negociação; com um modelo de condições, já vem com itens e parcelas",
    portas: [...TODAS_DE_ESCRITA, "efeito"], agente: "direto", efeito: { ao_refazer: "atualiza" }, origem: "D-031, D-037, CT-21",
    entrada: so({
      oportunidade_id: Id, titulo: Texto, escopo: TextoLongo.optional(), subtitulo: Texto.optional(), condicoes_id: Id.optional().describe("O modelo de condições comerciais"),
      prazo_entrega: Data.optional(), validade: Data.optional(),
    }),
    saida: so({ proposta_id: Id, versao: Inteiro }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  nova_versao_proposta: {
    grupo: "Comercial", descricao: "Abre a versão seguinte da proposta (a anterior fica como substituída, D-037)",
    portas: TODAS_DE_ESCRITA, agente: "sugestao", origem: "D-037",
    entrada: so({ proposta_id: Id }),
    saida: so({ proposta_id: Id, versao: Inteiro }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  enviar_proposta: {
    grupo: "Comercial", descricao: "Marca a proposta como enviada e gera o link individual (Área do cliente, D-034)",
    portas: ["tela", "mcp", "json"], agente: "sugestao", origem: "D-031, D-034",
    entrada: so({ proposta_id: Id, versao_registro: Inteiro }),
    saida: so({ enviada_em: DataHora, link_id: Id.nullable() }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  registrar_aceite: {
    grupo: "Comercial", descricao: "A proposta foi aceita; gera o aviso proposta_aceita (no MVP, você registra; depois, o cliente no portal)",
    portas: ["tela", "portal"], agente: "nunca", idempotente: true, origem: "D-031, D-034",
    entrada: so({ proposta_id: Id, aceita_em: DataHora.optional(), aceita_como: Texto.optional() }),
    saida: so({ estado: z.literal("aceita") }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  recusar_proposta: {
    grupo: "Comercial", descricao: "A proposta foi recusada",
    portas: ["tela", "portal"], agente: "nunca", idempotente: true, origem: "D-031",
    entrada: so({ proposta_id: Id }),
    saida: so({ estado: z.literal("recusada") }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  fechar_oportunidade: {
    grupo: "Comercial", descricao: "Fechou ou não fechou: ações no cartão do funil; a perdida guarda o motivo (Q-062, D-035)",
    portas: TODAS_DE_ESCRITA, agente: "sugestao", idempotente: true, origem: "Q-062, D-035",
    entrada: so({ oportunidade_id: Id, resultado: z.enum(["ganha", "perdida"]), motivo_perda: Texto.optional() })
      .refine((x) => x.resultado === "ganha" ? !x.motivo_perda : !!x.motivo_perda, "Perdida pede o motivo; ganha não leva motivo"),
    saida: so({ situacao: z.enum(["ganha", "perdida"]), fechada_em: DataHora }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  criar_contrato_da_proposta: {
    grupo: "Contratos", descricao: "O contrato nasce da proposta aceita, em rascunho, com os itens e as parcelas dela (D-041)",
    portas: [...TODAS_DE_ESCRITA, "efeito"], agente: "sugestao", efeito: { ao_refazer: "nada", so_depois_do_ponto: true }, origem: "D-031, D-041",
    entrada: so({ proposta_id: Id }),
    saida: so({ contrato_id: Id }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  ativar_contrato: {
    grupo: "Contratos", descricao: "O contrato passa de rascunho a vigente (com a data de assinatura, se a assinatura é exigida)",
    portas: ["tela", "json"], agente: "nunca", idempotente: true, origem: "D-041, D-025",
    entrada: so({ contrato_id: Id, inicio: Data.optional(), assinado_em: DataHora.optional(), versao_registro: Inteiro }),
    saida: so({ estado: z.literal("vigente") }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro", "regra_violada"),
  },
  pausar_contrato: {
    grupo: "Contratos", descricao: "Suspende só a produção: a rotina do pacote para de criar os previstos; as parcelas ficam (D-043)",
    portas: ["tela", "json"], agente: "nunca", idempotente: true, origem: "D-041, D-043",
    entrada: so({ contrato_id: Id, motivo: Motivo.optional(), versao_registro: Inteiro }),
    saida: so({ estado: z.literal("pausado") }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  retomar_contrato: {
    grupo: "Contratos", descricao: "Volta a produção de um contrato pausado",
    portas: ["tela", "json"], agente: "nunca", idempotente: true, origem: "D-041, D-043",
    entrada: so({ contrato_id: Id, versao_registro: Inteiro }),
    saida: so({ estado: z.literal("vigente") }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  finalizar_contrato: {
    grupo: "Contratos", descricao: "Encerra o contrato; sem outro ativo, o cliente vira ex-cliente (D-043)",
    portas: ["tela", "json"], agente: "nunca", idempotente: true, origem: "D-041, D-043",
    entrada: so({ contrato_id: Id, motivo: Motivo.optional(), versao_registro: Inteiro }),
    saida: so({ estado: z.literal("finalizado"), contato_virou_ex_cliente: Booleano }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  cancelar_contrato: {
    grupo: "Contratos", descricao: "Cancela um contrato que ainda é rascunho",
    portas: ["tela", "json"], agente: "nunca", idempotente: true, origem: "D-041",
    entrada: so({ contrato_id: Id, motivo: Motivo, versao_registro: Inteiro }),
    saida: so({ estado: z.literal("cancelado") }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  marcar_parcela_paga: {
    grupo: "Contratos", descricao: "Marca a parcela como paga (gera o aviso pagamento_confirmado) ou desfaz a marcação (D-041)",
    portas: ["tela", "json"], agente: "nunca", idempotente: true, origem: "RC-10, D-041",
    entrada: so({ parcela_id: Id, paga: Booleano, paga_em: Data.optional(), versao_registro: Inteiro })
      .refine((x) => x.paga === !!x.paga_em, "Paga pede a data do pagamento; desfazer não leva data"),
    saida: so({ paga: Booleano, aviso_id: Id.nullable() }),
    erros: E("nao_encontrado", "editado_por_outro", "regra_violada"),
  },
  fechar_medicao: {
    grupo: "Contratos", descricao: "Você fecha a medição: decide cada diferença (passa, perde, compensa, cobra, outra), com justificativa (D-038, D-043)",
    portas: ["tela", "json"], agente: "nunca", origem: "D-038, D-043, Q-078",
    entrada: so({ medicao_id: Id, decisoes: z.array(so({
      tipo_entregavel_id: Ref.optional(), quantidade: z.int().min(1), decisao: DecisaoAjuste, justificativa: Texto.optional(), periodo_destino: Periodo.optional(),
    })), versao_registro: Inteiro }),
    saida: so({ resultado: Json.ResultadoMedicao, ajuste_ids: z.array(Id) }),
    erros: E("nao_encontrado", "estado_nao_permite", "editado_por_outro"),
  },
  // ---------------------------------------------------------------- Entregáveis (D-038)
  planejar_entregavel: {
    grupo: "Entregáveis", descricao: "Dá a data a um entregável (sai da reserva). O tipo de conteúdo e o pilar ficam na publicação, do lado do social media (D-058)",
    portas: [...TODAS_DE_ESCRITA, "efeito"], agente: "direto", idempotente: true, efeito: { ao_refazer: "repete" }, origem: "D-038, D-033",
    entrada: so({
      entregavel_id: Id, data_prevista: Data, descricao: TextoLongo.optional(),
    }),
    saida: so({ entregavel_id: Id, aviso_id: Id.nullable().describe("entregavel_ganhou_data, quando saiu da reserva") }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  mudar_situacao_entregavel: {
    grupo: "Entregáveis", descricao: "Muda a situação do entregável: previsto → em produção → pronto, ou cancelado (com motivo)",
    portas: [...TODAS_DE_ESCRITA, "efeito"], agente: "direto", idempotente: true, efeito: { ao_refazer: "repete" }, origem: "D-038",
    entrada: so({ entregavel_id: Id, situacao: z.enum(["em_producao", "pronto", "cancelado"]), motivo: Motivo.optional() })
      .refine((x) => x.situacao !== "cancelado" || !!x.motivo, "Cancelar pede o motivo"),
    saida: so({ situacao: z.enum(["em_producao", "pronto", "cancelado"]) }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  registrar_entrega: {
    grupo: "Entregáveis", descricao: "Marca o entregável como entregue, com a data e o link (o do post, por exemplo)",
    portas: [...TODAS_DE_ESCRITA, "efeito"], agente: "direto", idempotente: true, efeito: { ao_refazer: "repete" }, origem: "D-038",
    entrada: so({ entregavel_id: Id, endereco: Url.optional(), entregue_em: Data.optional() }),
    saida: so({ situacao: z.literal("entregue"), entregue_em: Data }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  // ---------------------------------------------------------------- Efeitos do sistema (D-024)
  criar_pastas: {
    grupo: "Efeitos do sistema", descricao: "Cria a estrutura de pastas no serviço de arquivos ligado (hoje, o Google Drive), pelo modelo (D-024, D-032, D-058)",
    portas: ["tela", "efeito", "sistema"], agente: "nunca", efeito: { ao_refazer: "nada" }, externo: true, origem: "D-024, D-032",
    entrada: so({ modelo_id: Id.describe("O modelo de estrutura de pastas"), contato_id: Id, projeto_id: Id.optional() }),
    saida: so({ link_id: Id, endereco: Url }),
    erros: E("nao_encontrado", "servico_externo"),
  },
  criar_projetos_do_contrato: {
    grupo: "Efeitos do sistema", descricao: "Cria um projeto por item do contrato",
    portas: ["tela", "efeito"], agente: "nunca", efeito: { ao_refazer: "nada" }, origem: "D-031, D-037",
    entrada: so({ contrato_id: Id }),
    saida: so({ projeto_ids: z.array(Id) }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  aplicar_processos_dos_servicos: {
    grupo: "Efeitos do sistema", descricao: "Aplica o processo de cada serviço do contrato no projeto dele (âncora: início; origem: evento)",
    portas: ["tela", "efeito"], agente: "nunca", efeito: { ao_refazer: "nada" }, origem: "D-024, D-033",
    entrada: so({ contrato_id: Id }),
    saida: so({ processo_ids: z.array(Id), avisos: z.array(z.string()) }),
    erros: E("nao_encontrado", "estado_nao_permite", "limite_atingido"),
  },
  // ---------------------------------------------------------------- Sugestões (D-037, D-043, P14)
  sugerir_alteracoes: {
    grupo: "Sugestões", descricao: "Cria uma sugestão com operações do catálogo; cada item é conferido antes, como no formulário (P14)",
    portas: ["tela", "mcp", "json"], agente: "direto", origem: "§8.2, D-037, D-043",
    entrada: so({ titulo: Texto, itens: z.array(Json.OperacaoSugerida).min(1), origem: z.enum(["agente", "reuniao", "usuario"]).optional() }),
    saida: so({ sugestao_id: Id, item_ids: z.array(Id) }),
    erros: E("formato_invalido"),
  },
  sugerir_processo: {
    grupo: "Sugestões", descricao: "Sugere aplicar um processo (vira um item aplicar_processo)",
    portas: ["mcp"], agente: "direto", origem: "§8.2",
    entrada: so({ modelo_processo_id: Id, dono_id: Ref, projeto_id: Ref.optional(), area_id: Ref.optional(), parametros: Json.ValoresParametros.optional(), titulo: Texto.optional() }),
    saida: so({ sugestao_id: Id, item_ids: z.array(Id) }),
    erros: E("nao_encontrado"),
  },
  sugerir_ajustes_processo: {
    grupo: "Sugestões", descricao: "Sugere ajustes a um processo em uso (vira um item ajustar_processo)",
    portas: ["mcp"], agente: "direto", origem: "§8.2",
    entrada: so({ processo_id: Id, ajustes: z.array(so({ operacao: z.enum(Object.keys(VALOR_POR_OPERACAO) as [string, ...string[]]), alvo: z.string().min(1), valor: z.json().nullable(), justificativa: Motivo })).min(1) }),
    saida: so({ sugestao_id: Id, item_ids: z.array(Id) }),
    erros: E("nao_encontrado", "ligacao_quebrada"),
  },
  decidir_sugestao: {
    grupo: "Sugestões", descricao: "Você decide item a item: aprovar, aprovar editado ou rejeitar. Só o aprovado é aplicado, numa transação (§6)",
    portas: ["tela"], agente: "nunca", origem: "§6, D-037",
    entrada: so({ sugestao_id: Id, itens: z.array(so({ item_id: Id, decisao: z.enum(["aprovar", "rejeitar"]), dados_editados: z.record(Chave, z.json()).optional() })
      .refine((i) => i.decisao === "aprovar" || !i.dados_editados, "Só um item aprovado leva dados editados")).min(1) }),
    saida: so({ estado: z.enum(["aprovado", "parcialmente_aprovado", "rejeitado", "pendente"]), aplicados: z.array(Id), rejeitados: z.array(Id), com_erro: z.array(so({ item_id: Id, erro: ErroOperacao })) }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  // ---------------------------------------------------------------- Reunião (§9, D-010)
  abrir_reuniao: {
    grupo: "Reunião", descricao: "Abre a reunião e devolve o briefing montado pelo sistema (§9)",
    portas: ["tela", "mcp"], agente: "direto", origem: "§9, D-010",
    entrada: so({ assunto: Texto.optional() }),
    saida: so({ reuniao_id: Id, briefing: Json.Briefing }),
    erros: E(),
  },
  registrar_ata: {
    grupo: "Reunião", descricao: "Fecha a reunião com a ata e cria uma sugestão com as decisões, tarefas, compromissos, notas e perguntas (§9)",
    portas: ["tela", "mcp"], agente: "direto", idempotente: true, origem: "§9, D-010",
    entrada: so({ reuniao_id: Id, ata: TextoLongo, itens: z.array(Json.OperacaoSugerida) }),
    saida: so({ sugestao_id: Id.nullable(), item_ids: z.array(Id) }),
    erros: E("nao_encontrado", "estado_nao_permite"),
  },
  // ---------------------------------------------------------------- Configurações e acesso (D-025, §12)
  alterar_configuracao: {
    grupo: "Configurações e acesso", descricao: "Muda uma configuração; fica no histórico. O agente só lê (D-025)",
    portas: ["tela", "json"], agente: "nunca", origem: "D-025",
    entrada: so({ chave: Chave, valor: Json.ValorConfiguracao, versao_registro: Inteiro }),
    saida: so({ chave: Chave, valor: Json.ValorConfiguracao }),
    erros: E("nao_encontrado", "editado_por_outro"),
  },
  criar_credencial: {
    grupo: "Configurações e acesso", descricao: "Cria um token (MCP, canal) ou o login de um cliente; o segredo é mostrado uma vez só (L-18)",
    portas: ["tela"], agente: "nunca", origem: "§12, L-18",
    entrada: so({ tipo: z.enum(["token_mcp", "token_canal", "login_cliente", "link_proposta"]), ator_id: Ref.optional(), escopo: Json.EscopoCredencial.optional(),
      alvo_entidade: NomeTabela.optional(), alvo_id: Id.optional(), validade: DataHora.optional() }),
    saida: so({ credencial_id: Id, segredo: z.string().min(32).describe("Mostrado só nesta resposta; o banco guarda o resumo") }),
    erros: E("nao_encontrado", "regra_violada"),
  },
  revogar_credencial: {
    grupo: "Configurações e acesso", descricao: "Revoga um token ou login; deixa de valer na hora",
    portas: ["tela"], agente: "nunca", idempotente: true, origem: "§12",
    entrada: so({ credencial_id: Id }),
    saida: so({ revogada_em: DataHora }),
    erros: E("nao_encontrado"),
  },
  // ---------------------------------------------------------------- Rotinas do sistema e indicadores
  gerar_ocorrencias: {
    grupo: "Rotinas do sistema", descricao: "O Cron cria as ocorrências das rotinas, uma por rotina e período, sem duplicar (§7 item 7)",
    portas: ["sistema"], agente: "nunca", idempotente: true, origem: "§7, D-017",
    entrada: so({ ate: Data }),
    saida: so({ criadas: z.array(Id), ja_existiam: Inteiro }),
    erros: E(),
  },
  disparar_gatilhos: {
    grupo: "Rotinas do sistema", descricao: "Um evento do sistema aplica os processos dos gatilhos que combinam com ele, uma vez só (D-024, D-049)",
    portas: ["sistema"], agente: "nunca", idempotente: true, origem: "D-024, D-049",
    entrada: so({ evento_id: Id }),
    saida: so({ processo_ids: z.array(Id), avisos: z.array(z.string()) }),
    erros: E("nao_encontrado", "limite_atingido"),
  },
  varrer_pontos_em_aberto: {
    grupo: "Rotinas do sistema", descricao: "Nos horários da varredura, avisa de todos os pontos em aberto, os vencidos primeiro; é código, sem modelo (D-053)",
    portas: ["sistema"], agente: "nunca", idempotente: true, origem: "D-053",
    entrada: so({ momento: DataHora }),
    saida: so({ pontos: Inteiro, vencidos: Inteiro, notificacao_ids: z.array(Id) }),
    erros: E(),
  },
  enviar_notificacoes: {
    grupo: "Rotinas do sistema", descricao: "Solta cada aviso das regras de lembrete uma vez; cada canal ligado (e-mail, Telegram, WhatsApp, chamada a outro sistema) recebe a sua cópia, uma vez só, pela chave única (§10, D-058)",
    portas: ["sistema"], agente: "nunca", idempotente: true, externo: true, origem: "§10, D-008",
    entrada: so({ momento: DataHora }),
    saida: so({ enviadas: Inteiro, falharam: Inteiro }),
    erros: E("servico_externo"),
  },
  fechar_mes: {
    grupo: "Rotinas do sistema", descricao: "O fechamento mensal grava os indicadores ligados do mês, num lote só; mês já fechado não fecha de novo (D-046)",
    portas: ["sistema"], agente: "nunca", idempotente: true, origem: "§5.5, D-046",
    entrada: so({ mes: Periodo }),
    saida: so({ indicadores: Inteiro, ja_fechado: Booleano }),
    erros: E(),
  },
  refazer_fechamento: {
    grupo: "Rotinas do sistema", descricao: "Você refaz o fechamento de um mês (registro feito com atraso); os números antigos ficam no histórico (D-046)",
    portas: ["tela"], agente: "nunca", origem: "§5.5, D-046",
    entrada: so({ mes: Periodo, motivo: Motivo }),
    saida: so({ indicadores: Inteiro }),
    erros: E("estado_nao_permite"),
  },
} satisfies Record<string, Operacao>;

export type NomeOperacaoNomeada = keyof typeof OPERACOES_NOMEADAS;
