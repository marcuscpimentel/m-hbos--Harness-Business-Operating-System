// Os formatos das colunas JSON do motor, um por nome. As peças ficam em pecas.ts.
// Objeto fechado sempre que as chaves são conhecidas (CT-05).
import * as z from "zod";
import { Data, DataHora, Id, TipoEvento } from "./tipos.ts";
import { AcaoConexao, Chave, Conexao, Esquema, Etapa, Bloco, Funcao, NaoRepete, Peca, Processo, QuemMuda, RegraTabela } from "./pecas.ts";
export { AcaoConexao, AcompanhamentoTestes, ContextoTarefa, Etapa, Bloco, Funcao, ModelosEtapa, PreparoPonto, Processo, ValorAjuste } from "./pecas.ts";
const Hora = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/).describe("Hora do dia, hh:mm, no fuso da empresa");
const DiaSemana = z.enum(["seg", "ter", "qua", "qui", "sex", "sab", "dom"]);
const Simples = z.union([z.string(), z.number(), z.boolean(), z.null()]);
/** O nome de uma tabela, do motor ou de um esquema instalado. O núcleo confere se ela existe nesta empresa (CT-47). */
export const NomeDeTabela = Chave.describe("O nome de uma tabela, do motor ou de um esquema instalado");

export const Registro = z.record(z.string(), z.unknown()).describe("Um registro, coluna por coluna");
export const Diferenca = z.record(z.string(), z.unknown()).describe("Só o que mudou");
export const DadosEvento = z.record(z.string(), Simples).describe("O mínimo para quem ouve: ids, datas, números e palavras do sistema");
export const EscopoCredencial = z.strictObject({ permissoes: z.array(z.string().regex(/^[a-z_]+:(?:ler|escrever|tudo)$/)).min(1) }).describe("O que a credencial pode fazer");
export const ValorConfiguracao = z.json().describe("O valor de uma configuração");
export const ValorQualquer = z.json().describe("Um valor qualquer: texto, número, sim/não, lista ou registro");
export const OpcoesCampo = z.array(z.string().min(1)).min(1).describe("As opções de um campo");
export const OperacaoSugerida = z.strictObject({ op: Chave, dados: z.record(z.string(), z.json()) }).describe("Uma operação do catálogo, com os dados");
export const ParametrosLembrete = z.strictObject({
  hora: Hora.optional(), dias_semana: z.array(DiaSemana).min(1).optional(), antecedencia_dias: z.int().min(0).optional(), antecedencia_minutos: z.int().min(0).optional(), evento: TipoEvento.optional(), repetir_horas: z.int().min(1).optional(), dias_sem_atividade: z.int().min(1).optional(),
  aplica_a: NomeDeTabela.optional().describe("A que tabela a regra se aplica"), campo: Chave.optional().describe("antes_do_campo_data: que campo de data"), conteudo: z.string().max(300).optional(),
}).describe("Os parâmetros de uma regra de lembrete");
export const CanaisAviso = z.array(Chave).describe("Os canais de aviso; vazio = todos os ligados (D-058)");
export const FiltroGatilho = z.record(z.string(), Simples).describe("Condições sobre os dados do evento; entidade = a tabela, nos eventos de registro");
const CaminhoEvento = z.string().regex(/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*$/).describe("De onde vem: evento.entidade_id, registro.contato_id");
export const PreenchimentoGatilho = z.strictObject({ recebe: z.record(Chave, CaminhoEvento).optional().describe("De onde vem cada coisa que o processo ou o bloco recebe"), ancora: CaminhoEvento.optional() }).describe("Como preencher o que começa");
export const ValoresParametros = z.record(z.string(), z.json()).describe("Os valores: {chave: valor}");
export const ValoresEntradas = z.record(z.string(), z.json()).describe("O que recebeu, já com os valores");
export const ValoresSaidas = z.record(z.string(), z.json()).describe("O que entregou");
export const ListaApelidos = z.array(Chave).describe("Uma lista de nomes curtos");
export const FerramentaPrompt = z.strictObject({ ferramenta: z.string().min(1).max(300), prompt: z.string().optional() }).describe("A ferramenta do passo e o pedido usado");
export const ConsumoExecucao = z.strictObject({ tokens_entrada: z.int().min(0).optional(), tokens_saida: z.int().min(0).optional(), unidade: z.string().min(1).max(300).optional(), quantidade: z.number().min(0).optional() })
  .refine((c) => c.tokens_entrada !== undefined || c.tokens_saida !== undefined || c.unidade !== undefined, "Informe tokens ou a unidade").refine((c) => (c.unidade === undefined) === (c.quantidade === undefined), "Unidade e quantidade vão juntas").describe("O que a ferramenta informou de uso. Nenhuma regra depende dele");
export const ResumoChamadas = z.record(z.string(), z.int().min(0)).describe("Quantas chamadas a cada serviço");
export const PrazoDoPeriodo = z.strictObject({ dia_semana: DiaSemana.optional(), dia_do_mes: z.int().min(1).max(31).optional().describe("No mês curto, vale o último dia"), mes: z.enum(["anterior", "do_periodo"]).optional(),
  do_periodo: z.enum(["inicio", "fim"]).optional().describe("Conta do primeiro ou do último dia do período"), dias: z.int().optional() }).describe("O prazo de um item que se repete: um dia do mês, ou dias depois do começo ou do fim do período");
export const RegraRecorrencia = z.strictObject({
  frequencia: z.enum(["diaria", "semanal", "quinzenal", "mensal", "bimestral", "trimestral", "semestral", "anual"]), antecedencia_dias: z.int().min(0).optional().describe("Na rotina de uma receita: quantos dias antes de cada período os itens dele nascem"), a_cada: z.int().min(1).optional(), dias_semana: z.array(DiaSemana).min(1).optional(), dia_do_mes: z.int().min(1).max(28).optional(),
  prazo: PrazoDoPeriodo.optional(),
}).refine((r) => ["diaria", "semanal", "quinzenal"].includes(r.frequencia) || !r.dias_semana, "Rotina de mês ou mais não usa dias da semana").describe("A regra da rotina");
export const RegrasTabela = z.strictObject({ regras: z.array(RegraTabela), nao_repete: z.array(NaoRepete), quem_muda: QuemMuda.optional(), aberto_quando: z.record(Chave, z.array(z.string())).optional(), parte_de: Chave.optional() }).describe("As regras de uma tabela de esquema");
export const TesteFuncao = z.strictObject({ passou: z.boolean(), problemas: z.array(z.string()), exemplo: z.array(z.unknown()).optional(), linhas_lidas: z.int().min(0).optional() }).describe("O resultado do teste automático de uma função");
export const BlocoCongelado = z.strictObject({ bloco: Bloco, processos: z.record(z.string(), z.strictObject({ versao: Id, definicao: Processo })) }).describe("O mapa e a versão de cada processo na hora em que começou");
export const OrigemEntrega = z.strictObject({ servico: z.string().min(1), endereco: z.string().min(1).optional(), obtida_em: DataHora.optional() }).describe("De onde veio a peça, quando nasceu fora");
export const PecaPacote = Peca.describe("A peça como veio do pacote");
export const EscolhasPacote = z.array(z.strictObject({ onde: z.string(), assunto: z.string(), seu: z.json(), pacote: z.json() })).describe("O que o pacote e a empresa mudaram no mesmo lugar");
export const FORMATOS = {
  Registro, ValorQualquer, Diferenca, DadosEvento, EscopoCredencial, ValorConfiguracao, OpcoesCampo, OperacaoSugerida, ParametrosLembrete, CanaisAviso, FiltroGatilho, PreenchimentoGatilho, ValoresParametros, ValoresEntradas, ValoresSaidas, ListaApelidos, FerramentaPrompt, ConsumoExecucao,
  ResumoChamadas, RegraRecorrencia, PrazoDoPeriodo, RegrasTabela, TesteFuncao, BlocoCongelado, OrigemEntrega, PecaPacote, EscolhasPacote, Processo, Etapa, Bloco, Funcao, AcaoConexao, Conexao, Esquema,
} as const;
void Data;
