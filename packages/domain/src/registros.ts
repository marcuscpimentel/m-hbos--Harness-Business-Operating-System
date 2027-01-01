// Os registros do motor, pelo contrato de cada tabela.
import { TABELAS } from "@mhbos/contracts";

export type Tabela = keyof typeof TABELAS;
/** Um registro como o núcleo o lê: sim e não, listas e textos, sem nada do jeito do banco. */
export type Linha<T extends Tabela> = (typeof TABELAS)[T]["_output"];
export type Registro = Record<string, unknown>;

/** O que o sistema preenche sozinho. Ninguém escreve aqui direto. */
export const CONTROLE = [
  "criado_em",
  "criado_por_id",
  "alterado_em",
  "alterado_por_id",
  "excluido_em",
  "versao_registro",
] as const;

/** O valor de quem não diz nada ao criar. São os mesmos do banco, e um teste confere. */
export const PADROES: { [T in Tabela]?: Partial<Linha<T>> } = {
  acao_conexao: { liberada: false, aceita_repeticao: false },
  aprendizado: { estado: "proposto" },
  ator: { ativo: true },
  bloco: { situacao: "ativo", versao_atual: 1 },
  bloco_aplicado: { estado: "em_andamento", origem: "manual" },
  conexao: { ligada: true, estado: "nao_testada", se_cair: "esperar" },
  definicao_campo: { obrigatorio: false, sigiloso: false, escondido: false, so_se_existir: false, criado: true },
  entrega: { situacao: "pronta" },
  esquema_instalado: { versao: 1, ligado: true },
  etapa: { estado: "bloqueada", usa_skills: true, tentativas: 1, tentativas_usadas: 0, rodada: 1 },
  execucao: { rodada: 1 },
  funcao: { situacao: "ativo" },
  gatilho_evento: { ativo: true },
  item_sugestao: { estado: "pendente" },
  item_validacao: { origem: "usuario" },
  ligacao_aplicada: { item: 0 },
  mh_centralizador: { de_fora: false },
  mh_context: { versao: 1 },
  mh_item: { chave: "", situacao: "aguardando" },
  mh_parte_context: { ativa: true },
  mh_receita: { por_periodo: false, ativa: true },
  modelo_etapa: { situacao: "ativo", versao_atual: 1 },
  modelo_processo: { situacao: "ativo", versao_atual: 1 },
  notificacao: { situacao_envio: "pendente" },
  ponto_ancoragem: { estado: "inativo", tentativas: 0 },
  processo_aplicado: { estado: "planejado", origem: "manual" },
  regra_lembrete: { ativa: true },
  rotina: { ativa: true, pelo_centralizador: false },
  sessao_agente: { etapas_feitas: 0 },
  setor: { ativo: true },
  sugestao: { estado: "pendente" },
  uso_peca: { acao: "", opcional: false },
  versao_funcao: { estado: "rascunho" },
};

/** nulas: as obrigatórias em que "nenhum" é um valor de verdade, como numa configuração. Mesmo nelas, é preciso dizer. */
type Forma = { colunas: string[]; obrigatorias: string[]; nulas: Set<string> };
const formas = new Map<Tabela, Forma>();

/** As colunas de uma tabela, e as que não aceitam ficar vazias. */
export function formaDe(tabela: Tabela): Forma {
  const pronta = formas.get(tabela);
  if (pronta) return pronta;
  const campos = Object.entries(TABELAS[tabela].shape);
  const forma = {
    colunas: campos.map(([nome]) => nome),
    obrigatorias: campos.filter(([, campo]) => campo.def.type !== "nullable").map(([nome]) => nome),
    nulas: new Set(campos.filter(([, c]) => c.def.type !== "nullable" && c.safeParse(null).success).map(([n]) => n)),
  };
  formas.set(tabela, forma);
  return forma;
}
