// Formatos das colunas JSON (MODELO_LOGICO.md §5), um esquema por nome. Escrito à mão: cada formato é uma decisão.
// Fase 2, etapa 1: os formatos simples. Etapa 2: os de Modelo de Processo e de Tarefa (em processos.ts). Etapa 3: o catálogo de operações.
// Regra geral (CONTRATOS.md, CT-05): objeto fechado (z.strictObject) sempre que as chaves são conhecidas, para que um
// erro de digitação de um LLM ou de uma pessoa seja barrado, e não guardado em silêncio.
import * as z from "zod";
import { Data, DataHora, Dinheiro, Id, NomeTabela, Periodicidade, TipoEvento } from "./tipos.ts";
import {
  EntradasTarefa, SaidasTarefa, PassosTarefa, Criterios, EfeitosTarefa, ParametrosProcesso, SequenciaProcesso, AgendamentoPadrao,
  SnapshotProcesso, ValorAjuste, AcompanhamentoTestes, ResolverCom, ContextoItem, ProcessosLigados, PreparoPonto,
} from "./processos.ts";

const Chave = z.string().regex(/^[a-z][a-z0-9_]*$/).describe("Chave em snake_case (minúsculas, números e _)");
const Hora = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).describe("Hora do dia, hh:mm, no fuso da empresa");
const DiaSemana = z.enum(["seg", "ter", "qua", "qui", "sex", "sab", "dom"]).describe("Dia da semana");
const Apelido = z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/).describe("Apelido de uma tarefa ou ponto dentro do processo (t1, t2, pA…)");
const Caminho = z.string().regex(/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*$/).describe("Caminho de um dado, com pontos: contato.ficha, evento.contato_id…");
const ValorLivre = z.json().describe("Qualquer valor JSON (texto, número, sim/não, lista ou objeto)");

// ---------------------------------------------------------------- Fundação
/** O registro inteiro, coluna por coluna (antes e depois no histórico). As chaves são colunas da tabela do evento. */
export const Registro = z.record(z.string(), z.unknown()).describe("O registro inteiro, coluna por coluna (antes e depois no histórico)");
/** Só as colunas que mudaram: {coluna: [antes, depois]}. */
export const Diferenca = z.record(z.string(), z.tuple([z.unknown(), z.unknown()])).describe("Só as colunas que mudaram: {coluna: [antes, depois]}");
/** O mínimo para quem ouve o evento: ids, datas e números, sem dados pessoais (D-023). O formato de cada tipo está em eventos.ts. */
export const DadosEvento = z.record(Chave, z.union([z.string(), z.number(), z.boolean(), z.null()]))
  .describe("O mínimo para quem ouve o evento: ids, datas e números, sem dados pessoais e sem objetos aninhados");
/** O que a credencial pode fazer: permissões "área:ação" (mcp:tudo, eventos:ler, proposta:ler…). O alvo fica nas colunas da credencial. */
export const EscopoCredencial = z.strictObject({
  permissoes: z.array(z.string().regex(/^[a-z_]+:(?:ler|escrever|tudo)$/)).min(1).describe("Permissões no formato área:ação"),
}).describe("O que a credencial pode fazer");
/** O valor de uma configuração. O tipo certo de cada configuração o núcleo confere pelo valor padrão (D-025). */
export const ValorConfiguracao = ValorLivre.describe("O valor de uma configuração, no tipo do valor padrão dela");
/** As opções de um campo personalizado do tipo lista. */
export const OpcoesCampo = z.array(z.string().min(1).max(300)).min(1).describe("As opções de um campo personalizado do tipo lista");
/** Os valores dos campos personalizados, pela chave da definição (D-031). O tipo de cada valor o núcleo confere pela definição. */
export const CamposExtra = z.record(Chave, ValorLivre).describe("Os valores dos campos personalizados: {chave: valor}");
/** Os parâmetros de uma regra de lembrete. O que cada tipo de regra exige está em regras.ts (CONTRATOS.md §3). */
export const ParametrosLembrete = z.strictObject({
  hora: Hora.optional().describe("Hora do aviso (horario_fixo, antes_do_prazo, antes_do_compromisso)"),
  dias_semana: z.array(DiaSemana).min(1).optional().describe("Em que dias avisa (horario_fixo); vazio = todos"),
  antecedencia_dias: z.int().min(0).optional().describe("Quantos dias antes (antes_do_prazo)"),
  antecedencia_minutos: z.int().min(0).optional().describe("Quantos minutos antes (antes_do_compromisso)"),
  evento: TipoEvento.optional().describe("O evento que dispara o aviso (evento)"),
  repetir_horas: z.int().min(1).optional().describe("Repete a cada N horas enquanto a situação continuar (evento, atraso)"),
  dias_sem_atividade: z.int().min(1).optional().describe("Avisa depois de N dias sem atividade (sem_atividade, follow-up)"),
  aplica_a: NomeTabela.optional().describe("A que tipo de registro a regra se aplica"),
  conteudo: z.string().max(300).optional().describe("O que o aviso traz (ex.: agenda do dia)"),
}).describe("Os parâmetros de uma regra de lembrete");
/** Os canais por onde sai um aviso. O sistema solta o aviso uma vez; cada canal ligado recebe (D-058).
 * Os nomes vêm da lista canais_aviso nas Configurações (por exemplo, email, telegram, whatsapp, api). */
export const CanaisAviso = z.array(Chave).describe("Os canais de aviso de uma regra, da lista canais_aviso; vazio = todos os ligados (D-058)");

// ---------------------------------------------------------------- Comercial
const ParcelaCondicao = z.strictObject({
  descricao: z.string().min(1).max(300).describe("Qual parcela (ex.: Entrada)"),
  percentual: z.int().min(1).max(100).optional().describe("Parte do total, em %"),
  valor: Dinheiro.optional().describe("Ou um valor fixo, em centavos"),
  quando: z.string().min(1).max(300).describe("Quando vence, em texto (ex.: na assinatura; depois da medição do layout)"),
  depois_da_medicao: z.boolean().optional().describe("Vence depois de uma medição de entrega (D-043)"),
});
/** O que um modelo de condições comerciais preenche numa proposta: itens, parcelas e a recorrência (D-031). */
export const CondicoesComerciais = z.strictObject({
  itens: z.array(z.strictObject({
    descricao: z.string().min(1).max(300), servico_id: Id.optional(), quantidade: z.number().positive().optional(), valor: Dinheiro.optional(),
  })).optional().describe("Itens sugeridos"),
  parcelas: z.array(ParcelaCondicao).min(1).optional().describe("Parcelas sugeridas"),
  recorrencia: z.strictObject({
    periodicidade: Periodicidade, dia_vencimento: z.int().min(1).max(28), vigencia_meses: z.int().min(1).optional(),
  }).optional().describe("Para contratos contínuos: de quanto em quanto tempo, em que dia vence e por quantos meses"),
}).refine((c) => c.itens || c.parcelas || c.recorrencia, "O modelo de condições precisa trazer itens, parcelas ou recorrência")
  .describe("Itens, parcelas e recorrência que o modelo de condições preenche");
const BlocoPagina = z.strictObject({
  tipo: z.enum(["envelope", "capa", "texto", "escopo", "valores", "parcelas", "aceite", "imagem", "video", "formulario"]).describe("Tipo do bloco"),
  titulo: z.string().max(300).optional(), texto: z.string().optional(), url: z.url().optional(), formulario_id: Id.optional(),
});
/** Os blocos de uma página da Área do cliente, na ordem (D-034). */
export const ConteudoPagina = z.strictObject({ blocos: z.array(BlocoPagina).min(1) }).describe("Os blocos de uma página da Área do cliente, na ordem");
/** As perguntas de um formulário. */
export const PerguntasFormulario = z.array(z.strictObject({
  chave: Chave.describe("Nome interno da pergunta; é a chave da resposta"),
  texto: z.string().min(1).max(300).describe("A pergunta, como aparece"),
  tipo: z.enum(["texto", "texto_longo", "numero", "data", "sim_nao", "lista", "link", "arquivo"]).describe("Tipo da resposta"),
  obrigatoria: z.boolean(),
  opcoes: z.array(z.string().min(1)).optional().describe("Só no tipo lista"),
})).min(1).refine((p) => new Set(p.map((x) => x.chave)).size === p.length, "Duas perguntas com a mesma chave")
  .describe("As perguntas: chave, texto, tipo e se é obrigatória");
/** As respostas de um formulário, pela chave da pergunta. */
export const RespostasFormulario = z.record(Chave, ValorLivre).describe("As respostas: {chave da pergunta: resposta}");

// ---------------------------------------------------------------- Contratos, medições e projetos
/** O resultado de uma medição de período: previsto × entregue × extras, por tipo de entregável (D-038). */
export const ResultadoMedicao = z.record(Id, z.strictObject({
  previsto: z.int().min(0), entregue: z.int().min(0), extras: z.int().min(0).optional(),
})).describe("Previsto × entregue × extras, por tipo de entregável");
/** A árvore de pastas de um modelo de estrutura: um caminho por pasta, com marcadores (D-028). */
export const ArvorePastas = z.array(z.string().min(1).regex(/^[^/]/).refine(
  (c) => [...c.matchAll(/\{([^}]*)\}/g)].every((m) => ["cliente", "projeto", "servico", "ano", "mes"].includes(m[1])),
  "Marcador desconhecido: use {cliente}, {projeto}, {servico}, {ano} ou {mes}")).min(1)
  .describe("Um caminho por pasta, com os marcadores {cliente}, {projeto}, {servico}, {ano} e {mes}");

// ---------------------------------------------------------------- Biblioteca e execução
/** Os caminhos que uma fonte de dados sabe resolver (MODELO_PROCESSOS_E_TAREFAS.md, Fontes de dados). */
export const CaminhosFonte = z.array(Caminho).describe("Os caminhos que uma fonte de dados sabe resolver");
/** As condições de um gatilho sobre os dados do evento: {campo: valor esperado} (D-024). Todas precisam valer. A chave `entidade` é a tabela
 * do registro, e só vale nos eventos registro_criado e registro_alterado (D-049; conferido em regras.ts). */
export const FiltroGatilho = z.record(Chave, z.union([z.string(), z.number(), z.boolean(), z.null()])).superRefine((f, ctx) => {
  if ("entidade" in f && !NomeTabela.safeParse(f.entidade).success) ctx.addIssue({ code: "custom", path: ["entidade"], message: `entidade precisa ser o nome de uma tabela: ${String(f.entidade)}` });
}).describe("Condições sobre os dados do evento: {campo: valor esperado}; entidade = a tabela, nos eventos de registro");
/** Como o gatilho preenche o processo aplicado: cada campo aponta para um dado do evento (D-024, D-033). */
export const PreenchimentoGatilho = z.strictObject({
  dono: Caminho.describe("De onde vem o dono (ex.: evento.contato_id)"),
  projeto: Caminho.optional().describe("De onde vem o projeto"),
  ancora: Caminho.optional().describe("De onde vem a data da âncora (ex.: evento.paga_em)"),
  parametros: z.record(Chave, Caminho).optional().describe("De onde vem cada parâmetro do processo"),
}).describe("Como preencher dono, projeto, parâmetros e âncora do processo aplicado");
/** Os valores dos parâmetros de um processo aplicado ou de uma rotina: {chave: valor}. */
export const ValoresParametros = z.record(Chave, ValorLivre).describe("Os valores dos parâmetros: {chave: valor}");
/** As entradas já resolvidas de uma tarefa: {chave: valor}. */
export const ValoresEntradas = z.record(Chave, ValorLivre).describe("As entradas já resolvidas: {chave: valor}");
/** As saídas produzidas por uma tarefa: {chave: valor}. */
export const ValoresSaidas = z.record(Chave, ValorLivre).describe("As saídas produzidas: {chave: valor}");
/** A entrada que falta para a tarefa andar, e como resolver (D-018). */
export const EntradaFaltando = z.strictObject({
  chave: Chave.describe("A entrada que falta"),
  descricao: z.string().min(1).max(300).describe("O que falta, em texto para você"),
  resolver_com: ResolverCom.optional(),
}).describe("A entrada que falta e o processo ou cadastro que a produz");
/** Uma lista de apelidos de tarefas do processo (t1, t2…). */
export const ListaApelidos = z.array(Apelido).describe("Lista de apelidos de tarefas do processo");
/** A ferramenta do passo e o prompt usados numa execução (§11). A ferramenta de IA e o modelo ficam em colunas próprias da execução (D-051, CT-27). */
export const FerramentaPrompt = z.strictObject({
  ferramenta: z.string().min(1).max(300).describe("Nome da ferramenta do passo (ex.: Figma, Canva)"),
  ferramenta_id: Id.optional(), prompt: z.string().optional(),
}).describe("A ferramenta do passo e o prompt usados na execução");
/** O contexto efetivo de uma tarefa em uso (D-051): o do processo com os ajustes ou, sem eles, o padrão do Modelo de Tarefa. Vazio = novo. */
export const ContextoTarefa = ContextoItem.describe("O contexto efetivo da tarefa: novo ou continua, e as tarefas anteriores incluídas (D-051)");
/** O consumo que a ferramenta informou numa execução (D-051). Opcional e simples: nenhuma regra depende dele. */
export const ConsumoExecucao = z.strictObject({
  tokens_entrada: z.int().min(0).optional().describe("Tokens de entrada, quando a ferramenta informa"),
  tokens_saida: z.int().min(0).optional().describe("Tokens de saída, quando a ferramenta informa"),
  unidade: z.string().min(1).max(300).optional().describe("Outra unidade de uso, quando a ferramenta informa outra (ex.: mensagens)"),
  quantidade: z.number().min(0).optional().describe("A quantidade nessa unidade"),
}).refine((c) => c.tokens_entrada !== undefined || c.tokens_saida !== undefined || c.unidade !== undefined, "Informe tokens ou a unidade de uso")
  .refine((c) => (c.unidade === undefined) === (c.quantidade === undefined), "Unidade e quantidade vão juntas")
  .describe("O consumo que a ferramenta informou: tokens de entrada e de saída, ou a unidade dela");

// ---------------------------------------------------------------- Agenda
/** A regra de uma rotina: de quanto em quanto tempo gera uma ocorrência e até quando ela precisa ficar pronta (D-017, D-033). */
export const RegraRecorrencia = z.strictObject({
  frequencia: z.enum(["diaria", "semanal", "mensal"]).describe("De quanto em quanto tempo"),
  a_cada: z.int().min(1).optional().describe("A cada N períodos (ex.: a cada 2 semanas); padrão 1"),
  dias_semana: z.array(DiaSemana).min(1).optional().describe("Diária ou semanal: em que dias"),
  dia_do_mes: z.int().min(1).max(28).optional().describe("Mensal: em que dia do mês a ocorrência nasce"),
  prazo: z.strictObject({
    dia_semana: DiaSemana.optional().describe("Semanal: pronta até este dia da semana"),
    dia_do_mes: z.int().min(1).max(28).optional().describe("Mensal: pronta até este dia"),
    mes: z.enum(["anterior", "do_periodo"]).optional().describe("Mensal: o dia é do mês anterior ao período (ex.: a agenda de fevereiro, até 25 de janeiro) ou do próprio mês"),
  }).optional().describe("Até quando cada ocorrência precisa ficar pronta"),
}).refine((r) => r.frequencia !== "mensal" || !r.dias_semana, "Rotina mensal não usa dias da semana")
  .describe("A regra da rotina: frequência, dias e prazo de cada ocorrência");
/** Os lembretes de um compromisso. */
export const Lembretes = z.array(z.strictObject({
  antecedencia_minutos: z.int().min(0), canal: z.enum(["telegram", "email"]).optional(),
})).describe("Antecedências dos lembretes do compromisso");
/** Os participantes de um compromisso. */
export const Participantes = z.array(z.strictObject({
  nome: z.string().min(1).max(300), email: z.email().optional(),
})).describe("Nomes e e-mails dos participantes");

// ---------------------------------------------------------------- Social media e reuniões
/** Os parâmetros de uma regra de alternância de conteúdo (D-030). */
export const ParametrosAlternancia = z.strictObject({
  janela: z.int().min(1).describe("Quantos posts anteriores olhar (1 = não repetir o tipo do post anterior)"),
  por: z.enum(["tipo_conteudo", "pilar"]).optional().describe("O que não pode repetir; padrão: tipo de conteúdo"),
}).describe("Os parâmetros da regra de alternância");
/** As métricas de uma publicação, pelas chaves configuradas (curtidas, comentários, salvos…). Todas opcionais (D-030). */
export const MetricasPublicacao = z.record(Chave, z.int().min(0)).describe("As métricas configuradas: {métrica: número}");
/** O briefing mostrado numa reunião, como foi mostrado (D-010). */
export const Briefing = z.strictObject({
  gerado_em: DataHora,
  secoes: z.array(z.strictObject({ titulo: z.string().min(1).max(300), itens: z.array(z.string()) })).min(1),
}).describe("O briefing usado na reunião, seção por seção");

// ---------------------------------------------------------------- Etapa 2: Modelos de Processo e de Tarefa (processos.ts)
export {
  EntradasTarefa, SaidasTarefa, PassosTarefa, Criterios, EfeitosTarefa, ParametrosProcesso, SequenciaProcesso, AgendamentoPadrao,
  SnapshotProcesso, ValorAjuste, AcompanhamentoTestes, ProcessosLigados, PreparoPonto,
} from "./processos.ts";

// ---------------------------------------------------------------- Etapa 3: operações
/** Uma operação do catálogo, com os dados: {op, dados}. É a entrada por JSON (P14). O catálogo e os dados de cada operação: etapa 3. */
export const OperacaoSugerida = z.strictObject({
  op: Chave.describe("O nome da operação no catálogo (etapa 3)"),
  dados: z.record(Chave, ValorLivre).describe("Os dados da operação"),
}).describe("Uma operação do catálogo da API e do MCP, com os dados");

/** Os 46 formatos, pelo nome usado no modelo lógico. */
export const FORMATOS = {
  Registro, Diferenca, DadosEvento, EscopoCredencial, ValorConfiguracao, OpcoesCampo, CamposExtra, OperacaoSugerida, ParametrosLembrete, CanaisAviso,
  CondicoesComerciais, ConteudoPagina, PerguntasFormulario, RespostasFormulario, ResultadoMedicao, ArvorePastas, EntradasTarefa,
  SaidasTarefa, PassosTarefa, Criterios, EfeitosTarefa, ParametrosProcesso, SequenciaProcesso, AgendamentoPadrao, CaminhosFonte,
  FiltroGatilho, PreenchimentoGatilho, SnapshotProcesso, ValoresParametros, ValorAjuste, ValoresEntradas, ValoresSaidas, EntradaFaltando,
  ListaApelidos, AcompanhamentoTestes, FerramentaPrompt, RegraRecorrencia, Lembretes, Participantes, ParametrosAlternancia,
  MetricasPublicacao, Briefing, ProcessosLigados, ContextoTarefa, PreparoPonto, ConsumoExecucao,
} as const;
/** Os formatos que ainda não têm desenho: a validação os aceita como JSON qualquer, e diz isso. Desde a etapa 2, nenhum. */
export const PENDENTES: readonly string[] = [];
