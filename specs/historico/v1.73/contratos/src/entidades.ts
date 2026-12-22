// Gerado por specs/contratos/gerar_entidades.py a partir do modelo lógico (modelo_logico/modelo_logico.py).
// NÃO EDITAR À MÃO: mude o modelo lógico e gere de novo (CONTRATOS.md, CT-01).

import * as z from "zod";
import {
  Booleano, Data, DataHora, Decimal, DecisaoAjuste, Dinheiro, Entidade, Hash, Id, Indicador, Inteiro, Lista, OrigemAcao, Percentual, Periodicidade, Periodo, RecorteIndicador, Ref, Texto, TextoLongo, TipoEvento, TipoLigacao, Url,
} from "./tipos.ts";
import * as Json from "./json.ts";

/** Ator (registro): Quem faz alguma coisa no sistema: você, o agente, o próprio sistema ou um cliente na Área do cliente. */
export const Ator = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tipo: z.enum(["pessoa", "agente", "sistema", "cliente_externo"]).describe("Que tipo de ator é; agente = o agente de IA, Claude Code ou Codex (até a 1.65, claude; Q-091)"),
  nome: Texto.describe("Nome exibido"),
  email: Texto.nullable().describe("E-mail (pessoa e cliente externo)"),
  contato_id: Ref.nullable().describe("Só no cliente externo: o cliente que ele representa"),
  ativo: Booleano.describe("Desativado, não acessa mais nada"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Quem faz alguma coisa no sistema: você, o agente, o próprio sistema ou um cliente na Área do cliente.");
export type Ator = z.infer<typeof Ator>;

/** Credencial de acesso (registro): Cada chave que dá acesso à API: token do MCP, do canal, login do cliente, link de proposta. */
export const CredencialAcesso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ator_id: Ref.nullable().describe("Dono da credencial; vazio no link de proposta de um lead (A-3)"),
  tipo: z.enum(["token_mcp", "token_canal", "login_cliente", "link_proposta"]).describe("Para que serve"),
  segredo_hash: Hash.describe("Resumo do token. O token é aleatório (nunca UUIDv7) e só é mostrado uma vez"),
  escopo: Json.EscopoCredencial.nullable().describe("O que a credencial pode fazer"),
  alvo_entidade: Entidade.nullable().describe("No link de proposta: que tipo de registro ele abre"),
  alvo_id: Id.nullable().describe("No link de proposta: qual registro ele abre"),
  validade: DataHora.nullable().describe("Depois disso, não vale mais"),
  revogada_em: DataHora.nullable().describe("Revogada à mão"),
  ultimo_uso_em: DataHora.nullable().describe("Último uso"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada chave que dá acesso à API: token do MCP, do canal, login do cliente, link de proposta.");
export type CredencialAcesso = z.infer<typeof CredencialAcesso>;

/** Evento de histórico (historico): O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois (§11). Gravado junto com a mudança, no mesmo lote. */
export const EventoHistorico = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  momento: DataHora.describe("Quando a mudança aconteceu"),
  ator_id: Ref.describe("Quem fez"),
  origem: OrigemAcao.describe("Por onde entrou"),
  entidade: Entidade.describe("Em que tabela"),
  entidade_id: Id.describe("Em que registro"),
  acao: z.enum(["criar", "alterar", "excluir"]).describe("O que aconteceu"),
  antes: Json.Registro.nullable().describe("O registro antes (vazio na criação)"),
  depois: Json.Registro.nullable().describe("O registro depois (vazio na exclusão)"),
  diferenca: Json.Diferenca.nullable().describe("Só o que mudou"),
  sugestao_id: Ref.nullable().describe("A sugestão que originou a mudança (numa reunião, a da ata; até a 1.72 havia também a reunião)"),
  execucao_id: Ref.nullable().describe("A execução de tarefa que a fez"),
  correlacao: Texto.nullable().describe("Agrupa os eventos de uma mesma operação (um lote)"),
}).describe("O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois (§11). Gravado junto com a mudança, no mesmo lote.");
export type EventoHistorico = z.infer<typeof EventoHistorico>;

/** Evento do sistema (inclusao): Um fato de negócio que outras partes precisam ouvir (o agente, gatilhos, lembretes). Numerados em ordem: o canal lê "a partir do nº X". */
export const EventoSistema = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ordem: Inteiro.describe("Número crescente, sem buracos: o cursor de quem lê"),
  tipo: TipoEvento.describe("Que fato aconteceu"),
  entidade: Entidade.describe("Em que tabela"),
  entidade_id: Id.describe("Em que registro"),
  dados: Json.DadosEvento.nullable().describe("O mínimo para quem ouve"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Um fato de negócio que outras partes precisam ouvir (o agente, gatilhos, lembretes). Numerados em ordem: o canal lê \"a partir do nº X\".");
export type EventoSistema = z.infer<typeof EventoSistema>;

/** Configuração (registro): Cada opção configurável, com valor padrão. As mudanças ficam no histórico (D-025). */
export const Configuracao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  grupo: Texto.describe("Grupo da tela de Configurações"),
  chave: Texto.describe("Identificador da opção"),
  valor: Json.ValorConfiguracao.describe("Valor atual"),
  valor_padrao: Json.ValorConfiguracao.describe("Valor de fábrica"),
  descricao: TextoLongo.nullable().describe("Para que serve"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada opção configurável, com valor padrão. As mudanças ficam no histórico (D-025).");
export type Configuracao = z.infer<typeof Configuracao>;

/** Definição de campo personalizado (registro): Um campo extra criado por você, sem mudar o banco (BM-05). */
export const DefinicaoCampoPersonalizado = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  aplica_a: z.enum(["contato", "proposta", "contrato"]).describe("Em que cadastro o campo aparece"),
  chave: Texto.describe("Nome interno do campo"),
  rotulo: Texto.describe("Nome exibido"),
  tipo_valor: z.enum(["texto", "texto_longo", "numero", "dinheiro", "data", "booleano", "lista", "link"]).describe("Tipo do valor"),
  opcoes: Json.OpcoesCampo.nullable().describe("Só no tipo lista"),
  ordem: Inteiro.describe("Posição no formulário"),
  obrigatorio: Booleano.describe("Exige preenchimento"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um campo extra criado por você, sem mudar o banco (BM-05).");
export type DefinicaoCampoPersonalizado = z.infer<typeof DefinicaoCampoPersonalizado>;

/** Sugestão (registro): Um conjunto de mudanças que espera a sua aprovação, item a item. Vem do agente, de uma reunião ou de você, inclusive como JSON preparado por um LLM (P14). */
export const Sugestao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  autor_id: Ref.describe("Quem preparou"),
  origem: z.enum(["agente", "reuniao", "usuario"]).describe("De onde veio (até a 1.72, claude)"),
  titulo: Texto.describe("Resumo"),
  estado: z.enum(["pendente", "aprovado", "parcialmente_aprovado", "rejeitado"]).describe("Situação (§6)"),
  decidida_em: DataHora.nullable().describe("Quando você decidiu"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um conjunto de mudanças que espera a sua aprovação, item a item. Vem do agente, de uma reunião ou de você, inclusive como JSON preparado por um LLM (P14).");
export type Sugestao = z.infer<typeof Sugestao>;

/** Item da sugestão (registro): Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP. */
export const ItemSugestao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  sugestao_id: Ref.describe("A sugestão"),
  ordem: Inteiro.describe("Posição"),
  operacao: Json.OperacaoSugerida.describe("A operação e os dados"),
  estado: z.enum(["pendente", "aprovado", "editado", "rejeitado", "aplicado"]).describe("Situação do item"),
  registro_resultante_entidade: Entidade.nullable().describe("Depois de aplicado: em que tabela"),
  registro_resultante_id: Id.nullable().describe("Depois de aplicado: qual registro"),
  decidido_em: DataHora.nullable().describe("Quando você decidiu"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP.");
export type ItemSugestao = z.infer<typeof ItemSugestao>;

/** Regra de lembrete (registro): Uma regra fixa de aviso, avaliada pelo Cron (§10). */
export const RegraLembrete = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome exibido"),
  tipo: z.enum(["antes_do_prazo", "antes_do_compromisso", "horario_fixo", "atraso", "prazo_em_risco", "evento", "sem_atividade", "pontos_em_aberto"]).describe("Como dispara. Lista semanal = horário fixo com dia; ponto aguardando = evento; follow-up = dias sem atividade; pontos em aberto = todos, nos horários da varredura, os vencidos primeiro (D-053)"),
  parametros: Json.ParametrosLembrete.describe("Antecedência, horário, a que se aplica"),
  canais: Json.CanaisAviso.nullable().describe("Só estes canais; vazio = todos os canais ligados (D-058)"),
  ativa: Booleano.describe("Desligada, não avisa"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma regra fixa de aviso, avaliada pelo Cron (§10).");
export type RegraLembrete = z.infer<typeof RegraLembrete>;

/** Notificação (registro): Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa. */
export const Notificacao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  regra_id: Ref.describe("A regra que gerou"),
  entidade: Entidade.nullable().describe("Sobre que tabela; vazio em avisos gerais, como a agenda do dia"),
  entidade_id: Id.nullable().describe("Sobre que registro"),
  canal: Lista.describe("Por onde foi: o aviso sai uma vez e cada canal ligado recebe a sua cópia (D-058)"),
  chave_unica: Texto.describe("Regra + registro + ocasião + canal: não repete"),
  resumo: Texto.describe("O texto do aviso"),
  enviada_em: DataHora.nullable().describe("Quando saiu"),
  situacao_envio: z.enum(["pendente", "enviada", "falhou"]).describe("Resultado do envio"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa.");
export type Notificacao = z.infer<typeof Notificacao>;

/** Indicador do mês (registro): Um número estratégico de um mês fechado (D-046). Na data de fechamento, o sistema calcula os indicadores do mês anterior e grava aqui, uma linha por número; as análises de meses passados leem desta tabela. Pequena: dezenas de linhas por mês. */
export const IndicadorMensal = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  periodo: Periodo.describe("O mês (AAAA-MM)"),
  indicador: Indicador.describe("Qual número. Os de dinheiro terminam em _centavos"),
  recorte: RecorteIndicador.describe("O número do mês inteiro, ou de um funil, de um serviço ou de um cliente"),
  recorte_id: Id.nullable().describe("O funil, o serviço ou o cliente; vazio no total"),
  rotulo: Texto.nullable().describe("Nome do recorte no dia do fechamento (ex.: Clínica Y), para a tabela se ler sozinha, inclusive numa ferramenta externa"),
  valor: Inteiro.describe("Quantidade, ou centavos nos indicadores de dinheiro"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um número estratégico de um mês fechado (D-046). Na data de fechamento, o sistema calcula os indicadores do mês anterior e grava aqui, uma linha por número; as análises de meses passados leem desta tabela. Pequena: dezenas de linhas por mês.");
export type IndicadorMensal = z.infer<typeof IndicadorMensal>;

/** Contato (registro): O cadastro único: lead, cliente, ex-cliente. A própria empresa é o contato interno (há um só). */
export const Contato = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tipo: z.enum(["interno", "externo"]).describe("Interno é a empresa"),
  situacao: z.enum(["lead", "cliente", "ex_cliente"]).nullable().describe("Vazia no contato interno (A-11)"),
  nome_pessoa: Texto.nullable().describe("Nome da pessoa"),
  empresa: Texto.nullable().describe("Nome da empresa"),
  instagram: Texto.nullable().describe("Perfil"),
  telefone: Texto.nullable().describe("Telefone"),
  email: Texto.nullable().describe("E-mail"),
  origem_lead: Lista.nullable().describe("De onde veio"),
  observacoes: TextoLongo.nullable().describe("Observações"),
  ficha: TextoLongo.nullable().describe("Ficha do cliente em texto (P-5): fonte de dados dos processos"),
  campos_extra: Json.CamposExtra.describe("Campos personalizados"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O cadastro único: lead, cliente, ex-cliente. A própria empresa é o contato interno (há um só).");
export type Contato = z.infer<typeof Contato>;

/** ligação (ligacao): As etiquetas de cada contato (por exemplo, parceiro). Tabela própria porque se filtra por etiqueta. */
export const ContatoEtiqueta = z.object({
  contato_id: Ref.describe("O contato"),
  etiqueta: Lista.describe("A etiqueta"),
}).describe("As etiquetas de cada contato (por exemplo, parceiro). Tabela própria porque se filtra por etiqueta.");
export type ContatoEtiqueta = z.infer<typeof ContatoEtiqueta>;

/** Marca (registro): A identidade de um contato: o que quer passar e como aparece. A empresa tem a sua. */
export const Marca = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  contato_id: Ref.describe("De quem é"),
  nome: Texto.describe("Nome da marca"),
  posicionamento: TextoLongo.nullable().describe("Posicionamento"),
  mensagem: TextoLongo.nullable().describe("Mensagem principal"),
  tom_de_voz: TextoLongo.nullable().describe("Tom de voz: fonte de dados dos processos"),
  identidade_visual_texto: TextoLongo.nullable().describe("Identidade visual descrita em texto"),
  identidade_visual_link: Url.nullable().describe("Pasta da identidade visual"),
  guia_de_marca_link: Url.nullable().describe("Guia de marca"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A identidade de um contato: o que quer passar e como aparece. A empresa tem a sua.");
export type Marca = z.infer<typeof Marca>;

/** Serviço (registro): O catálogo do que a empresa faz. A página da proposta de cada serviço fica no modelo de página (D-058). */
export const Servico = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  descricao: TextoLongo.nullable().describe("Descrição"),
  modelo_processo_id: Ref.nullable().describe("Processo padrão do serviço"),
  ativo: Booleano.describe("Fora do catálogo quando desativado"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O catálogo do que a empresa faz. A página da proposta de cada serviço fica no modelo de página (D-058).");
export type Servico = z.infer<typeof Servico>;

/** Funil (registro): Um quadro de negociações (Vendas, Parcerias). */
export const Funil = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  ordem: Inteiro.describe("Posição entre os funis"),
  ativo: Booleano.describe("Desativado, sai da tela"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um quadro de negociações (Vendas, Parcerias).");
export type Funil = z.infer<typeof Funil>;

/** Etapa do funil (registro): Uma coluna do quadro. Só etapas em andamento: ganhar e perder são ações no cartão (Q-062). */
export const EtapaFunil = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  funil_id: Ref.describe("O funil"),
  nome: Texto.describe("Nome da coluna"),
  ordem: Inteiro.describe("Posição no quadro"),
  probabilidade: Percentual.nullable().describe("Chance de fechar, para previsão"),
  dias_ate_parado: Inteiro.nullable().describe("Sem atividade por tantos dias, o cartão fica destacado"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma coluna do quadro. Só etapas em andamento: ganhar e perder são ações no cartão (Q-062).");
export type EtapaFunil = z.infer<typeof EtapaFunil>;

/** Oportunidade (registro): Uma negociação com um contato, num funil. */
export const Oportunidade = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  contato_id: Ref.describe("Com quem"),
  funil_id: Ref.describe("Em que funil"),
  etapa_id: Ref.nullable().describe("Em que coluna; só enquanto aberta"),
  titulo: Texto.describe("Resumo"),
  valor_estimado: Dinheiro.nullable().describe("Valor esperado"),
  situacao: z.enum(["aberta", "ganha", "perdida"]).describe("Ganha e perdida saem do quadro"),
  motivo_perda: TextoLongo.nullable().describe("Por que perdeu"),
  fechada_em: DataHora.nullable().describe("Quando ganhou ou perdeu"),
  ultima_atividade_em: DataHora.nullable().describe("Para destacar cartões parados"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma negociação com um contato, num funil.");
export type Oportunidade = z.infer<typeof Oportunidade>;

/** Proposta (registro): O que se oferece numa oportunidade. Reenviar com mudanças cria uma versão nova (P-4). */
export const Proposta = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  oportunidade_id: Ref.describe("A negociação"),
  versao: Inteiro.describe("Número da versão"),
  estado: z.enum(["rascunho", "enviada", "aceita", "recusada", "substituida"]).describe("Situação"),
  nome_exibido: Texto.nullable().describe("Como o cliente aparece na página"),
  titulo: Texto.describe("Título"),
  subtitulo: Texto.nullable().describe("Subtítulo"),
  escopo: TextoLongo.nullable().describe("O que está incluso"),
  prazo_entrega: Texto.nullable().describe("Prazo, em texto livre"),
  mostrar_valores_por_item: Booleano.describe("Mostra ou esconde a decomposição"),
  pagina_id: Ref.nullable().describe("Modelo da página"),
  condicoes_id: Ref.nullable().describe("Condições aplicadas"),
  enviada_em: DataHora.nullable().describe("Quando foi enviada"),
  aceita_em: DataHora.nullable().describe("Quando foi aceita"),
  aceita_como: Texto.nullable().describe("Como quem aceitou se identificou"),
  validade: Data.nullable().describe("Até quando vale"),
  campos_extra: Json.CamposExtra.describe("Campos personalizados"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O que se oferece numa oportunidade. Reenviar com mudanças cria uma versão nova (P-4).");
export type Proposta = z.infer<typeof Proposta>;

/** Item comercial (registro): Uma linha de valor de uma proposta ou de um contrato. */
export const ItemComercial = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  proposta_id: Ref.nullable().describe("Ou da proposta…"),
  contrato_id: Ref.nullable().describe("…ou do contrato"),
  ordem: Inteiro.describe("Posição"),
  servico_id: Ref.nullable().describe("Serviço do catálogo"),
  descricao: Texto.describe("O que é"),
  quantidade: Decimal.describe("Quantidade (informativa)"),
  valor: Dinheiro.describe("Valor total da linha"),
  periodicidade: Periodicidade.nullable().describe("Só informativa, por exemplo \"por mês\" (Q-078)"),
  projeto_id: Ref.nullable().describe("O projeto que este item do contrato originou (A-1; até a 1.72, no projeto)"),
  rotina_id: Ref.nullable().describe("A rotina que cria os previstos do pacote no período (D-038; até a 1.72, na rotina)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma linha de valor de uma proposta ou de um contrato.");
export type ItemComercial = z.infer<typeof ItemComercial>;

/** Parcela (registro): Uma parcela a receber, cadastrada à mão ou por JSON. As do contrato são as que valem. Vence por data ou depois de uma medição de entrega (D-043). */
export const Parcela = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  proposta_id: Ref.nullable().describe("Ou da proposta…"),
  contrato_id: Ref.nullable().describe("…ou do contrato"),
  ordem: Inteiro.describe("Posição"),
  descricao: Texto.describe("Qual parcela (mensalidade de março, entrada…)"),
  valor: Dinheiro.describe("Valor"),
  prazo: Data.nullable().describe("Vencimento; vazio enquanto espera a medição"),
  paga: Booleano.describe("Foi paga"),
  paga_em: Data.nullable().describe("Quando foi paga"),
  medicao_id: Ref.nullable().describe("A medição de entrega depois da qual vence"),
  ajuste_origem_id: Ref.nullable().describe("O extra cobrado no fechamento que a originou (Q-079)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma parcela a receber, cadastrada à mão ou por JSON. As do contrato são as que valem. Vence por data ou depois de uma medição de entrega (D-043).");
export type Parcela = z.infer<typeof Parcela>;

/** Abertura da proposta (inclusao): Cada vez que o cliente abre a proposta (registrada pela Área do cliente). */
export const AberturaProposta = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  proposta_id: Ref.describe("A proposta"),
  dispositivo: Texto.nullable().describe("Celular, computador…"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Cada vez que o cliente abre a proposta (registrada pela Área do cliente).");
export type AberturaProposta = z.infer<typeof AberturaProposta>;

/** Modelo de condições comerciais (registro): Atalho que você aplica para preencher itens e parcelas. */
export const ModeloCondicoesComerciais = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome (\"Social media contínuo\", \"50/50\")"),
  conteudo: Json.CondicoesComerciais.describe("Itens e parcelas"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Atalho que você aplica para preencher itens e parcelas.");
export type ModeloCondicoesComerciais = z.infer<typeof ModeloCondicoesComerciais>;

/** Modelo de página (registro): O padrão das páginas que o cliente vê na Área do cliente. */
export const ModeloPagina = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tipo: z.enum(["envelope", "proposta", "onboarding"]).describe("Que página"),
  servico_id: Ref.nullable().describe("Variação por serviço; vazio = geral"),
  nome: Texto.describe("Nome"),
  conteudo: Json.ConteudoPagina.describe("Os blocos"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O padrão das páginas que o cliente vê na Área do cliente.");
export type ModeloPagina = z.infer<typeof ModeloPagina>;

/** Formulário (registro): Um formulário de perguntas, como o briefing. */
export const Formulario = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  servico_id: Ref.nullable().describe("Serviço a que se aplica"),
  perguntas: Json.PerguntasFormulario.describe("As perguntas"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um formulário de perguntas, como o briefing.");
export type Formulario = z.infer<typeof Formulario>;

/** Resposta de formulário (registro): As respostas de um contato a um formulário: fonte de dados dos processos. */
export const RespostaFormulario = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  formulario_id: Ref.describe("O formulário"),
  contato_id: Ref.describe("Quem respondeu (o cliente)"),
  projeto_id: Ref.nullable().describe("O projeto, se houver"),
  respostas: Json.RespostasFormulario.describe("As respostas"),
  preenchida_por: z.enum(["cliente", "usuario"]).describe("Quem digitou"),
  enviada_em: DataHora.nullable().describe("Quando foi enviada"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("As respostas de um contato a um formulário: fonte de dados dos processos.");
export type RespostaFormulario = z.infer<typeof RespostaFormulario>;

/** Contrato (registro): O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa. */
export const Contrato = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  contato_id: Ref.describe("Com quem"),
  proposta_origem_id: Ref.nullable().describe("A proposta aceita que o originou"),
  titulo: Texto.describe("Título"),
  estado: z.enum(["rascunho", "vigente", "pausado", "finalizado", "cancelado"]).describe("Situação (D-041, D-043)"),
  inicio: Data.nullable().describe("Início da vigência"),
  fim: Data.nullable().describe("Fim da vigência; o sistema avisa antes"),
  assinatura_exigida: Booleano.describe("Vem da configuração"),
  assinado_em: DataHora.nullable().describe("Quando foi assinado"),
  documento_link: Url.nullable().describe("O documento"),
  visivel_ao_cliente: Booleano.describe("Aparece na Área do cliente"),
  campos_extra: Json.CamposExtra.describe("Campos personalizados"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O acordo firmado. Nasce da proposta aceita, como rascunho que você revisa.");
export type Contrato = z.infer<typeof Contrato>;

/** Previsão de entregáveis (registro): O que um item do contrato promete entregar: um pacote por período ou uma entrega única. É opcional (D-038). */
export const PrevisaoEntregaveis = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  item_comercial_id: Ref.describe("O item do contrato"),
  tipo_entregavel_id: Ref.nullable().describe("Tipo; opcional"),
  descricao: Texto.nullable().describe("Descrição"),
  quantidade: Inteiro.describe("Quantos"),
  por_periodo: Periodicidade.nullable().describe("Vazio = entrega única"),
  prazo: Data.nullable().describe("Na entrega única"),
  preferencia_saldo: DecisaoAjuste.nullable().describe("Só pré-preenche o fechamento"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O que um item do contrato promete entregar: um pacote por período ou uma entrega única. É opcional (D-038).");
export type PrevisaoEntregaveis = z.infer<typeof PrevisaoEntregaveis>;

/** Medição (registro): Uma medição do que foi entregue. De período: o fechamento de um pacote. De entrega: num contrato sem recorrência, em data do contrato ou depois de entregas (D-043). */
export const Medicao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  item_comercial_id: Ref.describe("O item medido"),
  tipo: z.enum(["periodo", "entrega"]).describe("Que medição"),
  periodo: Periodo.nullable().describe("No tipo período: qual"),
  quando: z.enum(["data", "apos_entrega"]).nullable().describe("No tipo entrega: numa data ou depois das entregas"),
  data_prevista: Data.nullable().describe("Quando acontece (quando = data)"),
  situacao: z.enum(["aberta", "fechada"]).describe("Situação"),
  resultado: Json.ResultadoMedicao.nullable().describe("Previsto × entregue × extras"),
  fechada_em: DataHora.nullable().describe("Quando você fechou"),
  fechada_por_id: Ref.nullable().describe("Quem fechou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma medição do que foi entregue. De período: o fechamento de um pacote. De entrega: num contrato sem recorrência, em data do contrato ou depois de entregas (D-043).");
export type Medicao = z.infer<typeof Medicao>;

/** ligação (ligacao): Os entregáveis que uma medição de entrega espera: alguns (parcial) ou todos (total), Q-084. */
export const MedicaoEntregavel = z.object({
  medicao_id: Ref.describe("A medição"),
  entregavel_id: Ref.describe("O entregável esperado"),
}).describe("Os entregáveis que uma medição de entrega espera: alguns (parcial) ou todos (total), Q-084.");
export type MedicaoEntregavel = z.infer<typeof MedicaoEntregavel>;

/** Ajuste da medição (registro): Cada decisão sua no fechamento sobre uma diferença. */
export const AjusteMedicao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  medicao_id: Ref.describe("A medição"),
  tipo_entregavel_id: Ref.nullable().describe("De que tipo é a diferença"),
  quantidade: Inteiro.describe("Quanto (+ sobra, − falta)"),
  decisao: DecisaoAjuste.describe("O que fazer"),
  justificativa: TextoLongo.nullable().describe("Por quê"),
  periodo_destino: Periodo.nullable().describe("Para onde vai, se passa adiante"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada decisão sua no fechamento sobre uma diferença.");
export type AjusteMedicao = z.infer<typeof AjusteMedicao>;

/** Entregável do pacote (registro): O complemento de contrato de um entregável: o pacote, o período e se conta ou é extra. O entregável não sabe que ele existe, como na publicação (D-038, D-058). */
export const EntregavelPacote = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  entregavel_id: Ref.describe("O entregável"),
  item_comercial_id: Ref.describe("O pacote ou a entrega única"),
  periodo: Periodo.nullable().describe("O período do pacote"),
  relacao_pacote: z.enum(["do_pacote", "extra"]).nullable().describe("Conta no pacote ou é extra"),
  motivo_extra: Lista.nullable().describe("Por que é extra"),
  ajuste_origem_id: Ref.nullable().describe("Saldo passado adiante que o trouxe"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O complemento de contrato de um entregável: o pacote, o período e se conta ou é extra. O entregável não sabe que ele existe, como na publicação (D-038, D-058).");
export type EntregavelPacote = z.infer<typeof EntregavelPacote>;

/** Modelo de estrutura de pastas (registro): A árvore padrão de pastas que o sistema cria no serviço de arquivos ligado (hoje, o Google Drive, D-058). */
export const ModeloEstruturaPastas = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  arvore: Json.ArvorePastas.describe("As pastas"),
  quando_criar: TipoEvento.nullable().describe("O evento que cria as pastas (por exemplo, pagamento confirmado)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A árvore padrão de pastas que o sistema cria no serviço de arquivos ligado (hoje, o Google Drive, D-058).");
export type ModeloEstruturaPastas = z.infer<typeof ModeloEstruturaPastas>;

/** Projeto (registro): Um trabalho para um cliente. É opcional: todo trabalho tem dono, com ou sem projeto (D-037). */
export const Projeto = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  contato_id: Ref.describe("O dono"),
  servico_id: Ref.nullable().describe("O serviço"),
  nome: Texto.describe("Nome"),
  descricao: TextoLongo.nullable().describe("Descrição"),
  estado: z.enum(["planejado", "em_andamento", "pausado", "finalizado"]).describe("Situação"),
  inicio_previsto: Data.nullable().describe("Início previsto"),
  fim_previsto: Data.nullable().describe("Fim previsto"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um trabalho para um cliente. É opcional: todo trabalho tem dono, com ou sem projeto (D-037).");
export type Projeto = z.infer<typeof Projeto>;

/** Link (registro): Pasta, arquivo de design, documento e outros links, do contato ou do projeto. O serviço de arquivos (hoje, o Google Drive) fica só no conector (D-058). */
export const Link = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  contato_id: Ref.nullable().describe("Ou do contato…"),
  projeto_id: Ref.nullable().describe("…ou do projeto"),
  tipo: z.enum(["pasta", "design", "documento", "outro"]).describe("Que link (até a 1.72, pasta_drive e figma)"),
  titulo: Texto.describe("Título"),
  descricao: Texto.nullable().describe("Descrição"),
  endereco: Url.describe("O link"),
  id_externo: Texto.nullable().describe("Id do arquivo ou da pasta no serviço de arquivos (até a 1.72, id_drive)"),
  principal: Booleano.describe("O link principal do tipo"),
  registro_origem_entidade: Entidade.nullable().describe("O registro que o criou: tabela (por exemplo, um modelo de pastas)"),
  registro_origem_id: Id.nullable().describe("O registro que o criou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Pasta, arquivo de design, documento e outros links, do contato ou do projeto. O serviço de arquivos (hoje, o Google Drive) fica só no conector (D-058).");
export type Link = z.infer<typeof Link>;

/** Nota (registro): Anotação ou aprendizado, com um único dono. */
export const Nota = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  contato_id: Ref.nullable().describe("Dono: um contato…"),
  projeto_id: Ref.nullable().describe("…um projeto…"),
  modelo_processo_id: Ref.nullable().describe("…um Modelo de Processo…"),
  processo_id: Ref.nullable().describe("…ou um processo aplicado"),
  tipo: z.enum(["anotacao", "aprendizado"]).describe("Aprendizado vira base de conhecimento"),
  texto: TextoLongo.describe("O conteúdo"),
  registro_origem_entidade: Entidade.nullable().describe("De onde saiu: tabela (por exemplo, uma reunião)"),
  registro_origem_id: Id.nullable().describe("De onde saiu"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Anotação ou aprendizado, com um único dono.");
export type Nota = z.infer<typeof Nota>;

/** Entregável (registro): A unidade comum de tudo o que a empresa produz (D-038). Pronto e sem data é reserva. */
export const Entregavel = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  dono_id: Ref.describe("Cliente ou empresa"),
  projeto_id: Ref.nullable().describe("Projeto, se houver"),
  area_id: Ref.nullable().describe("Área, quando o dono é a empresa"),
  marca_id: Ref.nullable().describe("Marca"),
  servico_id: Ref.nullable().describe("Serviço"),
  tipo_entregavel_id: Ref.nullable().describe("Tipo; opcional"),
  titulo: Texto.describe("Título"),
  descricao: TextoLongo.nullable().describe("Descrição"),
  situacao: z.enum(["previsto", "em_producao", "pronto", "entregue", "cancelado"]).describe("Situação"),
  data_prevista: Data.nullable().describe("Vazia e pronto = reserva"),
  entregue_em: DataHora.nullable().describe("Quando foi entregue"),
  valido_ate: Data.nullable().describe("Opcional: depois disso, a reserva vence"),
  ocorrencia_id: Ref.nullable().describe("Criado por uma rotina"),
  processo_id: Ref.nullable().describe("O processo que o produz"),
  tarefa_id: Ref.nullable().describe("A tarefa de que é saída"),
  ponto_id: Ref.nullable().describe("Onde é aprovado"),
  endereco: Url.nullable().describe("Link do arquivo final"),
  visivel_ao_cliente: Booleano.describe("Aparece na Área do cliente"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A unidade comum de tudo o que a empresa produz (D-038). Pronto e sem data é reserva.");
export type Entregavel = z.infer<typeof Entregavel>;

/** Tipo de entregável (registro): Cadastro livre: imagem, carrossel, vídeo, logo, site… */
export const TipoEntregavel = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  descricao: Texto.nullable().describe("Descrição"),
  servico_padrao_id: Ref.nullable().describe("Serviço mais comum"),
  ativo: Booleano.describe("Desativado, sai das listas"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cadastro livre: imagem, carrossel, vídeo, logo, site…");
export type TipoEntregavel = z.infer<typeof TipoEntregavel>;

/** Modelo de Tarefa (registro): A identidade de um molde de tarefa. O conteúdo fica nas versões: a atual vale para tudo o que é novo; as anteriores são histórico (Q-088). */
export const ModeloTarefa = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  situacao: z.enum(["ativo", "arquivado"]).describe("Arquivado não aparece para novos processos"),
  versao_atual: Inteiro.describe("A versão atual: a única que vale para os processos novos (Q-088)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A identidade de um molde de tarefa. O conteúdo fica nas versões: a atual vale para tudo o que é novo; as anteriores são histórico (Q-088).");
export type ModeloTarefa = z.infer<typeof ModeloTarefa>;

/** Versão do Modelo de Tarefa (inclusao): Uma versão do contrato da tarefa, guardada sem mudar (§11). Só a atual vale para o que é novo; as tarefas em uso ficam na versão com que nasceram (Q-088). */
export const VersaoModeloTarefa = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  modelo_id: Ref.describe("O modelo"),
  numero: Inteiro.describe("Número da versão"),
  objetivo: TextoLongo.describe("O que a tarefa entrega"),
  entradas: Json.EntradasTarefa.describe("Entradas"),
  saidas: Json.SaidasTarefa.describe("Saídas"),
  passos: Json.PassosTarefa.describe("Passos"),
  criterios_qualidade: Json.Criterios.nullable().describe("Critérios"),
  duracao_padrao: Inteiro.nullable().describe("Dias"),
  modo_padrao: z.enum(["manual", "ia"]).describe("Modo ao aplicar (D-029)"),
  apta_para_ia: Booleano.describe("Pode ir para a fila do agente"),
  usa_skills: Booleano.describe("Usa as Skills (D-032)"),
  efeitos: Json.EfeitosTarefa.nullable().describe("Mudanças ao concluir (D-024)"),
  contexto_padrao: z.enum(["novo", "continua"]).describe("Sessão limpa ou continuação da tarefa anterior (D-051)"),
  modelo_ia: Lista.nullable().describe("O modelo de IA que executa; vazio = o padrão da ferramenta (D-051)"),
  tentativas_ia: Inteiro.describe("Quantas vezes volta para a fila em modo IA depois de falhar (D-054)"),
  publicada_em: DataHora.describe("Quando foi publicada"),
  nota_mudanca: TextoLongo.nullable().describe("O que mudou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Uma versão do contrato da tarefa, guardada sem mudar (§11). Só a atual vale para o que é novo; as tarefas em uso ficam na versão com que nasceram (Q-088).");
export type VersaoModeloTarefa = z.infer<typeof VersaoModeloTarefa>;

/** Modelo de Processo (registro): A identidade de um molde de processo. */
export const ModeloProcesso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  descricao: TextoLongo.nullable().describe("Descrição"),
  situacao: z.enum(["ativo", "arquivado"]).describe("Situação"),
  versao_atual: Inteiro.describe("A versão atual: a única usada ao aplicar (Q-088)"),
  area_id: Ref.nullable().describe("O setor a que o processo pertence (D-058)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A identidade de um molde de processo.");
export type ModeloProcesso = z.infer<typeof ModeloProcesso>;

/** Versão do Modelo de Processo (inclusao): Uma versão do processo, guardada sem mudar: sequência, pontos, testes e padrões. Só a atual é aplicada; os processos aplicados ficam na versão com que nasceram (Q-088). */
export const VersaoModeloProcesso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  modelo_id: Ref.describe("O modelo"),
  numero: Inteiro.describe("Número da versão"),
  parametros: Json.ParametrosProcesso.nullable().describe("Parâmetros"),
  sequencia: Json.SequenciaProcesso.describe("Tarefas, ligações, pontos e testes (D-042)"),
  dono_padrao: z.enum(["empresa"]).nullable().describe("Empresa; vazio = escolher ao aplicar (D-037)"),
  area_padrao_id: Ref.nullable().describe("Área padrão"),
  agendamento_padrao: Json.AgendamentoPadrao.nullable().describe("Âncora, direção e tipo de prazo padrão (D-033)"),
  processos_ligados: Json.ProcessosLigados.nullable().describe("Os processos que nascem ligados a este (D-049)"),
  publicada_em: DataHora.describe("Quando foi publicada"),
  nota_mudanca: TextoLongo.nullable().describe("O que mudou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Uma versão do processo, guardada sem mudar: sequência, pontos, testes e padrões. Só a atual é aplicada; os processos aplicados ficam na versão com que nasceram (Q-088).");
export type VersaoModeloProcesso = z.infer<typeof VersaoModeloProcesso>;

/** ligação (ligacao): Cópia de consulta da sequência de cada versão, uma linha por tarefa ou ponto. Imutável como a versão; serve para "que processos usam esta tarefa". A tarefa aponta para o Modelo de Tarefa, que entra sempre na versão atual (Q-088). */
export const VersaoProcessoSequencia = z.object({
  versao_modelo_processo_id: Ref.describe("A versão do processo"),
  ordem: Inteiro.describe("Posição"),
  tipo: z.enum(["tarefa", "ponto"]).describe("Tarefa ou ponto de ancoragem"),
  apelido: Texto.describe("t1, pA…"),
  modelo_tarefa_id: Ref.nullable().describe("Na tarefa: o Modelo de Tarefa (na versão atual, Q-088)"),
}).describe("Cópia de consulta da sequência de cada versão, uma linha por tarefa ou ponto. Imutável como a versão; serve para \"que processos usam esta tarefa\". A tarefa aponta para o Modelo de Tarefa, que entra sempre na versão atual (Q-088).");
export type VersaoProcessoSequencia = z.infer<typeof VersaoProcessoSequencia>;

/** ligação (ligacao): As Skills que cada versão de tarefa usa. */
export const VersaoTarefaSkill = z.object({
  versao_modelo_tarefa_id: Ref.describe("A versão da tarefa"),
  skill_id: Ref.describe("A Skill"),
}).describe("As Skills que cada versão de tarefa usa.");
export type VersaoTarefaSkill = z.infer<typeof VersaoTarefaSkill>;

/** ligação (ligacao): As ferramentas que os passos de cada versão de tarefa usam. */
export const VersaoTarefaFerramenta = z.object({
  versao_modelo_tarefa_id: Ref.describe("A versão da tarefa"),
  ferramenta_id: Ref.describe("A ferramenta"),
}).describe("As ferramentas que os passos de cada versão de tarefa usam.");
export type VersaoTarefaFerramenta = z.infer<typeof VersaoTarefaFerramenta>;

/** ligação (ligacao): As fontes de dados que cada versão de processo referencia. */
export const VersaoProcessoFonte = z.object({
  versao_modelo_processo_id: Ref.describe("A versão do processo"),
  fonte_dados_id: Ref.describe("A fonte"),
}).describe("As fontes de dados que cada versão de processo referencia.");
export type VersaoProcessoFonte = z.infer<typeof VersaoProcessoFonte>;

/** Skill (registro): Pasta com SKILL.md no repositório, cadastrada no sistema (D-032). */
export const Skill = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  descricao: TextoLongo.nullable().describe("Para que serve"),
  caminho_repositorio: Texto.describe("Caminho no repositório"),
  conteudo_publicado: TextoLongo.nullable().describe("Cópia do SKILL.md publicado"),
  versao_commit: Texto.nullable().describe("Commit da cópia"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Pasta com SKILL.md no repositório, cadastrada no sistema (D-032).");
export type Skill = z.infer<typeof Skill>;

/** Ferramenta (registro): O catálogo de ferramentas dos passos (D-019). */
export const Ferramenta = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  tipo: Texto.nullable().describe("Design, texto, imagem, vídeo…"),
  link: Url.nullable().describe("Endereço"),
  conector: Texto.nullable().describe("Conector MCP, se houver"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O catálogo de ferramentas dos passos (D-019).");
export type Ferramenta = z.infer<typeof Ferramenta>;

/** Fonte de dados (registro): O catálogo do que os processos referenciam com {{fonte.caminho}}. */
export const FonteDados = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  chave: Texto.describe("contato, marca, projeto, entregavel…"),
  descricao: TextoLongo.nullable().describe("Descrição"),
  caminhos: Json.CaminhosFonte.describe("Caminhos que sabe resolver"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O catálogo do que os processos referenciam com {{fonte.caminho}}.");
export type FonteDados = z.infer<typeof FonteDados>;

/** Área interna (registro): Os setores da empresa, que ela mesma cria, renomeia e desativa (por exemplo, Comercial, Operações, Marketing). Cada setor carrega o seu conjunto de processos, internos e de clientes (D-058). */
export const AreaInterna = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  ativa: Booleano.describe("Desativada, sai das listas"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Os setores da empresa, que ela mesma cria, renomeia e desativa (por exemplo, Comercial, Operações, Marketing). Cada setor carrega o seu conjunto de processos, internos e de clientes (D-058).");
export type AreaInterna = z.infer<typeof AreaInterna>;

/** Gatilho por evento (registro): A regra "quando acontecer X, aplique o processo Y" (D-024). */
export const GatilhoEvento = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tipo_evento: TipoEvento.describe("O evento ouvido"),
  filtro: Json.FiltroGatilho.nullable().describe("Condições"),
  modelo_processo_id: Ref.describe("O processo aplicado"),
  preenchimento: Json.PreenchimentoGatilho.describe("Dono, projeto, parâmetros e âncora"),
  ativo: Booleano.describe("Desligado, não dispara"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A regra \"quando acontecer X, aplique o processo Y\" (D-024).");
export type GatilhoEvento = z.infer<typeof GatilhoEvento>;

/** Processo aplicado (registro): A cópia de uma versão de um Modelo de Processo, em uso, com um dono. */
export const ProcessoAplicado = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  versao_modelo_id: Ref.describe("A versão exata"),
  snapshot: Json.SnapshotProcesso.describe("Cópia congelada da sequência"),
  dono_id: Ref.describe("Cliente ou empresa (D-037)"),
  projeto_id: Ref.nullable().describe("Projeto, se houver"),
  area_id: Ref.nullable().describe("Obrigatória quando o dono é a empresa"),
  parametros: Json.ValoresParametros.nullable().describe("Valores dos parâmetros"),
  estado: z.enum(["planejado", "em_andamento", "concluido", "dispensado"]).describe("Situação (§6)"),
  motivo_dispensa: TextoLongo.nullable().describe("Por que foi dispensado (só você dispensa, D-037)"),
  ancora: z.enum(["inicio", "entrega", "nenhuma"]).describe("Âncora (D-033, A-4)"),
  origem_ancora: z.enum(["manual", "evento", "recorrencia", "registro", "ligacao"]).nullable().describe("De onde vem a data; ligacao = de outro processo, mais a folga (D-049)"),
  direcao: z.enum(["para_frente", "para_tras"]).nullable().describe("Para a frente ou para trás"),
  tipo_prazo: z.enum(["rigido", "flexivel"]).describe("Ordena a fila e os atrasos (A-4)"),
  data_ancora: Data.nullable().describe("A data de referência"),
  inicio: Data.nullable().describe("Início"),
  prazo_final: Data.nullable().describe("Prazo final"),
  prioridade: Inteiro.nullable().describe("Prioridade no backlog"),
  data_meta: Data.nullable().describe("Data-meta opcional no backlog"),
  origem: z.enum(["manual", "rotina", "gatilho", "efeito_de_tarefa", "sugestao", "ligacao"]).describe("Como nasceu"),
  gatilho_id: Ref.nullable().describe("O gatilho"),
  evento_origem_id: Ref.nullable().describe("O evento que disparou (A-2)"),
  tarefa_origem_id: Ref.nullable().describe("A tarefa cujo efeito o criou"),
  registro_origem_entidade: Entidade.nullable().describe("O registro que o ancora: tabela"),
  registro_origem_id: Id.nullable().describe("O registro que o ancora (ex.: o entregável)"),
  ligacao_origem_id: Ref.nullable().describe("A ligação que o criou (D-049)"),
  nivel: Inteiro.describe("Camada rasa: 0 = trabalho; sobe 1 quando nasce de efeito ou ligação de outro processo (D-048)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A cópia de uma versão de um Modelo de Processo, em uso, com um dono.");
export type ProcessoAplicado = z.infer<typeof ProcessoAplicado>;

/** Ajuste (inclusao): Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste. */
export const Ajuste = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_id: Ref.describe("O processo"),
  operacao: z.enum(["adicionar", "remover", "alterar_prazo", "alterar_tipo_prazo", "alterar_modo", "desativar_skills", "liberar_ponto", "alterar_testes", "alterar_contexto", "alterar_modelo_ia", "alterar_tentativas_ia", "ligar_processo"]).describe("O que muda"),
  alvo: Texto.describe("Apelido da tarefa ou do ponto, ou \"processo\""),
  valor: Json.ValorAjuste.nullable().describe("O novo valor"),
  justificativa: TextoLongo.describe("Por quê"),
  por_onde: z.enum(["editor", "texto", "json", "sugestao"]).describe("Como entrou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.");
export type Ajuste = z.infer<typeof Ajuste>;

/** Tarefa (registro): Uma unidade de trabalho em uso, dentro de um processo ou avulsa (follow-up, por exemplo). */
export const Tarefa = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_id: Ref.nullable().describe("O processo; vazio na avulsa"),
  dono_id: Ref.nullable().describe("Na avulsa: o dono"),
  projeto_id: Ref.nullable().describe("Projeto"),
  registro_origem_entidade: Entidade.nullable().describe("De onde veio a avulsa: tabela (por exemplo, o follow-up de uma negociação)"),
  registro_origem_id: Id.nullable().describe("De onde veio a avulsa"),
  area_id: Ref.nullable().describe("Setor (avulsa da empresa)"),
  versao_modelo_id: Ref.describe("O molde"),
  apelido: Texto.nullable().describe("No processo: t1, t2…"),
  posicao: Inteiro.nullable().describe("No processo: a ordem"),
  estado: z.enum(["bloqueada", "pronta", "aguardando_entrada", "em_andamento", "concluida", "concluida_por_ia", "dispensada"]).describe("Situação (§6)"),
  modo: z.enum(["manual", "ia"]).describe("Quem executa (D-029)"),
  prazo: Data.nullable().describe("Prazo"),
  inicio_previsto: Data.nullable().describe("Quando precisa começar"),
  prioridade: Inteiro.nullable().describe("Prioridade"),
  responsavel_id: Ref.nullable().describe("Responsável"),
  estimativa: Inteiro.nullable().describe("Minutos"),
  entradas_resolvidas: Json.ValoresEntradas.nullable().describe("Entradas já resolvidas"),
  saidas: Json.ValoresSaidas.nullable().describe("Saídas"),
  entrada_faltando: Json.EntradaFaltando.nullable().describe("O que falta (aguardando_entrada)"),
  reservada_por_id: Ref.nullable().describe("Quem reservou (fila do agente)"),
  reservada_ate: DataHora.nullable().describe("Até quando vale a reserva"),
  usa_skills: Booleano.describe("Usa as Skills (D-032)"),
  contexto: Json.ContextoTarefa.nullable().describe("O contexto efetivo; vazio = novo, sem tarefas incluídas (D-051)"),
  modelo_ia: Lista.nullable().describe("O modelo de IA efetivo; vazio = o padrão da ferramenta (D-051)"),
  tentativas_ia: Inteiro.describe("Quantas vezes volta para a fila em modo IA depois de falhar (D-054)"),
  tentativas_ia_usadas: Inteiro.describe("Quantas falhas da IA já houve"),
  motivo_falha: TextoLongo.nullable().describe("Última falha da IA"),
  motivo_reabertura: TextoLongo.nullable().describe("Quando um teste do ponto a devolveu (D-042)"),
  motivo_dispensa: TextoLongo.nullable().describe("Por que foi dispensada (só você dispensa, D-037)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma unidade de trabalho em uso, dentro de um processo ou avulsa (follow-up, por exemplo).");
export type Tarefa = z.infer<typeof Tarefa>;

/** Ponto de ancoragem (registro): O ponto de controle em uso, que trava o trecho seguinte. */
export const PontoAncoragem = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_id: Ref.describe("O processo"),
  nome: Texto.describe("Copiado do molde (A-6)"),
  apelido: Texto.describe("pA, pB…"),
  posicao: Inteiro.describe("A ordem no processo"),
  estado: z.enum(["inativo", "aguardando_validacao", "aprovado", "reprovado", "liberado_forcado", "parado"]).describe("Situação (§6, D-042)"),
  foco: Json.ListaApelidos.nullable().describe("Tarefas críticas do trecho"),
  prazo_validacao: Data.nullable().describe("Prazo para você validar"),
  tentativas: Inteiro.describe("Só as suas reprovações"),
  motivo_reprovacao: TextoLongo.nullable().describe("Última reprovação"),
  acompanhamento_testes: Json.AcompanhamentoTestes.nullable().describe("Por hook; vazio se o ponto não tem testes"),
  preparo: Json.PreparoPonto.nullable().describe("O que o agente juntou para você decidir (D-053)"),
  preparado_em: DataHora.nullable().describe("Quando o preparo foi gravado"),
  liberado_por_id: Ref.nullable().describe("Você ou, num ponto com testes configurados, o sistema"),
  liberado_em: DataHora.nullable().describe("Quando foi liberado"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O ponto de controle em uso, que trava o trecho seguinte.");
export type PontoAncoragem = z.infer<typeof PontoAncoragem>;

/** Item de validação (registro): Cada conferência dentro do ponto. */
export const ItemValidacao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ponto_id: Ref.describe("O ponto"),
  texto: TextoLongo.describe("O que conferir"),
  origem: z.enum(["usuario", "cliente"]).describe("O cliente entra pela Área do cliente (D-034)"),
  cumprido: Booleano.nullable().describe("Vazio = ainda não decidido"),
  decidido_por_id: Ref.nullable().describe("Quem decidiu"),
  decidido_em: DataHora.nullable().describe("Quando"),
  comentario: TextoLongo.nullable().describe("Comentário"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada conferência dentro do ponto.");
export type ItemValidacao = z.infer<typeof ItemValidacao>;

/** Execução (registro): Cada vez que alguém trabalha numa tarefa, você ou o agente. */
export const Execucao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tarefa_id: Ref.describe("A tarefa"),
  ator_id: Ref.describe("Quem executou"),
  sessao_id: Ref.nullable().describe("A sessão do agente"),
  inicio: DataHora.describe("Início"),
  fim: DataHora.nullable().describe("Fim"),
  resultado: z.enum(["entregue", "falhou", "interrompida"]).nullable().describe("Vazio enquanto em curso"),
  entradas_usadas: Json.ValoresEntradas.nullable().describe("Entradas usadas"),
  saidas: Json.ValoresSaidas.nullable().describe("Saídas"),
  ferramenta: Lista.nullable().describe("Só quando foi o agente: a ferramenta de IA (D-051, D-058)"),
  modelo: Texto.nullable().describe("O modelo de IA usado, como a ferramenta informou (D-051)"),
  consumo: Json.ConsumoExecucao.nullable().describe("O que a ferramenta informou de uso; opcional (D-051)"),
  ferramenta_e_prompt: Json.FerramentaPrompt.nullable().describe("Ferramenta do passo e prompt usados"),
  motivo_falha: TextoLongo.nullable().describe("Por que falhou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada vez que alguém trabalha numa tarefa, você ou o agente.");
export type Execucao = z.infer<typeof Execucao>;

/** Resultado de teste (inclusao): Cada vez que um hook de um ponto roda (D-042). */
export const ResultadoTeste = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ponto_id: Ref.describe("O ponto"),
  hook: Texto.describe("Nome do hook"),
  tentativa: Inteiro.describe("Número da tentativa"),
  passou: Booleano.describe("Passou"),
  motivo: TextoLongo.nullable().describe("O que falhou"),
  tarefas_devolvidas: Json.ListaApelidos.describe("As tarefas que voltaram"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Cada vez que um hook de um ponto roda (D-042).");
export type ResultadoTeste = z.infer<typeof ResultadoTeste>;

/** Sessão do agente (registro): Um período de trabalho do agente na fila (até a versão 1.64, sessao_claude). */
export const SessaoAgente = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ator_id: Ref.describe("O agente"),
  ferramenta: Lista.describe("A ferramenta de IA da sessão (D-057, D-058)"),
  acionada_por: z.enum(["aviso", "mensagem", "botao", "rotina"]).describe("O que acordou a sessão: um aviso do sistema, uma mensagem sua pelo celular, um botão da tela ou uma rotina no horário. Sempre o agente da ferramenta preferida (D-057, D-058)"),
  inicio: DataHora.describe("Início"),
  fim: DataHora.nullable().describe("Fim"),
  tarefas_feitas: Inteiro.describe("Quantas tarefas"),
  motivo_parada: Texto.nullable().describe("Por que parou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um período de trabalho do agente na fila (até a versão 1.64, sessao_claude).");
export type SessaoAgente = z.infer<typeof SessaoAgente>;

/** Ligação entre processos (registro): A dependência entre dois processos aplicados, no padrão do MS Project, com folga em dias (D-049). */
export const LigacaoProcesso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_anterior_id: Ref.describe("O processo A"),
  processo_seguinte_id: Ref.describe("O processo B"),
  tipo: TipoLigacao.describe("término→início, início→início, término→término ou início→término"),
  folga_dias: Inteiro.describe("Folga em dias; pode ser negativa"),
  origem: z.enum(["modelo", "ajuste", "sugestao"]).describe("De onde veio a ligação"),
  cumprida_em: DataHora.nullable().describe("Quando a condição se cumpriu"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A dependência entre dois processos aplicados, no padrão do MS Project, com folga em dias (D-049).");
export type LigacaoProcesso = z.infer<typeof LigacaoProcesso>;

/** Rotina (registro): O trabalho que se repete: aplica um processo ou cria uma tarefa a cada período. */
export const Rotina = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  modelo_processo_id: Ref.nullable().describe("Ou um processo…"),
  modelo_tarefa_id: Ref.nullable().describe("…ou uma tarefa"),
  dono_id: Ref.describe("Dono"),
  projeto_id: Ref.nullable().describe("Projeto"),
  area_id: Ref.nullable().describe("Setor (dono empresa)"),
  parametros: Json.ValoresParametros.nullable().describe("Parâmetros"),
  recorrencia: Json.RegraRecorrencia.describe("A regra"),
  inicio: Data.describe("Início"),
  fim: Data.nullable().describe("Fim"),
  ativa: Booleano.describe("Desligada, não gera"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O trabalho que se repete: aplica um processo ou cria uma tarefa a cada período.");
export type Rotina = z.infer<typeof Rotina>;

/** Ocorrência (registro): Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica. */
export const Ocorrencia = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  rotina_id: Ref.describe("A rotina"),
  periodo: Periodo.describe("O período"),
  processo_id: Ref.nullable().describe("Ou o processo gerado…"),
  tarefa_id: Ref.nullable().describe("…ou a tarefa gerada"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.");
export type Ocorrencia = z.infer<typeof Ocorrencia>;

/** Compromisso (registro): O que tem hora marcada: reunião, ligação, gravação. A recorrência é calculada pelo núcleo (A-5). */
export const Compromisso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  titulo: Texto.describe("Título"),
  descricao: TextoLongo.nullable().describe("Descrição"),
  inicio: DataHora.describe("Início"),
  fim: DataHora.nullable().describe("Fim"),
  dia_inteiro: Booleano.describe("Dia inteiro"),
  fuso: Texto.describe("Fuso do compromisso"),
  recorrencia: Texto.nullable().describe("Regra RRULE (RFC 5545), a mesma do Google Agenda"),
  lembretes: Json.Lembretes.nullable().describe("Lembretes"),
  participantes: Json.Participantes.nullable().describe("Participantes"),
  local_ou_link: Texto.nullable().describe("Local ou link da chamada"),
  contato_id: Ref.nullable().describe("Com quem"),
  projeto_id: Ref.nullable().describe("Projeto"),
  processo_id: Ref.nullable().describe("Processo"),
  tarefa_id: Ref.nullable().describe("Tarefa"),
  registro_origem_entidade: Entidade.nullable().describe("Sobre o quê, quando não é contato, projeto, processo ou tarefa: tabela (por exemplo, uma negociação)"),
  registro_origem_id: Id.nullable().describe("Sobre o quê"),
  id_externo: Texto.nullable().describe("Id no calendário externo (hoje, o Google Agenda)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O que tem hora marcada: reunião, ligação, gravação. A recorrência é calculada pelo núcleo (A-5).");
export type Compromisso = z.infer<typeof Compromisso>;

/** Tipo de conteúdo (registro): Os tipos de post de uma marca. */
export const TipoConteudo = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  marca_id: Ref.describe("A marca"),
  nome: Texto.describe("Nome"),
  descricao: Texto.nullable().describe("Descrição"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Os tipos de post de uma marca.");
export type TipoConteudo = z.infer<typeof TipoConteudo>;

/** Pilar (registro): Os temas de uma marca. */
export const Pilar = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  marca_id: Ref.describe("A marca"),
  nome: Texto.describe("Nome"),
  descricao: Texto.nullable().describe("Descrição"),
  proporcao_alvo: Percentual.nullable().describe("Parte desejada dos posts"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Os temas de uma marca.");
export type Pilar = z.infer<typeof Pilar>;

/** Regra de alternância (registro): Uma regra sobre a distribuição dos conteúdos. */
export const RegraAlternancia = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  marca_id: Ref.describe("A marca"),
  tipo_regra: z.enum(["nao_repetir_tipo_seguido"]).describe("Que regra (o catálogo cresce com o código)"),
  parametros: Json.ParametrosAlternancia.nullable().describe("Parâmetros"),
  ativa: Booleano.describe("Desligada, não avisa"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma regra sobre a distribuição dos conteúdos.");
export type RegraAlternancia = z.infer<typeof RegraAlternancia>;

/** Publicação (registro): O complemento de rede social de um entregável (D-038). */
export const Publicacao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  entregavel_id: Ref.describe("O entregável"),
  rede: Lista.describe("A rede"),
  perfil: Texto.nullable().describe("O perfil"),
  tipo_conteudo_id: Ref.nullable().describe("Tipo de conteúdo"),
  pilar_id: Ref.nullable().describe("Pilar"),
  legenda: TextoLongo.nullable().describe("Legenda"),
  descricao_visual: TextoLongo.nullable().describe("Descrição do visual"),
  link_publicacao: Url.nullable().describe("Link do post publicado"),
  metricas: Json.MetricasPublicacao.nullable().describe("Métricas opcionais"),
  metricas_em: DataHora.nullable().describe("Quando as métricas foram lidas"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O complemento de rede social de um entregável (D-038).");
export type Publicacao = z.infer<typeof Publicacao>;

/** Reunião (registro): Uma conversa assistida com o agente. */
export const Reuniao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  momento: DataHora.describe("Quando aconteceu"),
  assunto: Texto.describe("Assunto"),
  estado: z.enum(["aberta", "encerrada"]).describe("Situação"),
  briefing_usado: Json.Briefing.nullable().describe("O briefing mostrado"),
  ata: TextoLongo.nullable().describe("A ata"),
  sugestao_id: Ref.nullable().describe("A sugestão gerada"),
  compromisso_id: Ref.nullable().describe("O compromisso da agenda"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma conversa assistida com o agente.");
export type Reuniao = z.infer<typeof Reuniao>;

/** Decisão (registro): Uma decisão de negócio. */
export const Decisao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  texto: TextoLongo.describe("A decisão"),
  estado: z.enum(["proposta", "validada", "substituida"]).describe("Situação"),
  reuniao_id: Ref.nullable().describe("Onde foi tomada"),
  substituida_por_id: Ref.nullable().describe("A decisão que a substituiu"),
  contato_id: Ref.nullable().describe("Sobre que cliente"),
  projeto_id: Ref.nullable().describe("Sobre que projeto"),
  modelo_processo_id: Ref.nullable().describe("Sobre que processo"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma decisão de negócio.");
export type Decisao = z.infer<typeof Decisao>;

/** Pergunta em aberto (registro): Uma dúvida que ficou de uma reunião e volta no briefing seguinte. */
export const PerguntaAberta = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  texto: TextoLongo.describe("A pergunta"),
  estado: z.enum(["aberta", "respondida", "descartada"]).describe("Situação"),
  reuniao_id: Ref.nullable().describe("Onde surgiu"),
  resposta: TextoLongo.nullable().describe("A resposta"),
  respondida_em: DataHora.nullable().describe("Quando"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma dúvida que ficou de uma reunião e volta no briefing seguinte.");
export type PerguntaAberta = z.infer<typeof PerguntaAberta>;

/** Comentário (registro): Uma observação sobre um entregável, sua ou do cliente. */
export const Comentario = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  entregavel_id: Ref.describe("O entregável"),
  autor_id: Ref.describe("Quem escreveu (inclusive o cliente)"),
  texto: TextoLongo.describe("O comentário"),
  pede_revisao: Booleano.describe("Pede mudança"),
  resolvido_em: DataHora.nullable().describe("Quando foi resolvido"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma observação sobre um entregável, sua ou do cliente.");
export type Comentario = z.infer<typeof Comentario>;

/** Todas as tabelas, pelo nome no banco. Serve para validar um registro qualquer (histórico, importação, entrada por JSON). */
export const TABELAS = {
  ator: Ator,
  credencial_acesso: CredencialAcesso,
  evento_historico: EventoHistorico,
  evento_sistema: EventoSistema,
  configuracao: Configuracao,
  definicao_campo_personalizado: DefinicaoCampoPersonalizado,
  sugestao: Sugestao,
  item_sugestao: ItemSugestao,
  regra_lembrete: RegraLembrete,
  notificacao: Notificacao,
  indicador_mensal: IndicadorMensal,
  contato: Contato,
  contato_etiqueta: ContatoEtiqueta,
  marca: Marca,
  servico: Servico,
  funil: Funil,
  etapa_funil: EtapaFunil,
  oportunidade: Oportunidade,
  proposta: Proposta,
  item_comercial: ItemComercial,
  parcela: Parcela,
  abertura_proposta: AberturaProposta,
  modelo_condicoes_comerciais: ModeloCondicoesComerciais,
  modelo_pagina: ModeloPagina,
  formulario: Formulario,
  resposta_formulario: RespostaFormulario,
  contrato: Contrato,
  previsao_entregaveis: PrevisaoEntregaveis,
  medicao: Medicao,
  medicao_entregavel: MedicaoEntregavel,
  ajuste_medicao: AjusteMedicao,
  entregavel_pacote: EntregavelPacote,
  modelo_estrutura_pastas: ModeloEstruturaPastas,
  projeto: Projeto,
  link: Link,
  nota: Nota,
  entregavel: Entregavel,
  tipo_entregavel: TipoEntregavel,
  modelo_tarefa: ModeloTarefa,
  versao_modelo_tarefa: VersaoModeloTarefa,
  modelo_processo: ModeloProcesso,
  versao_modelo_processo: VersaoModeloProcesso,
  versao_processo_sequencia: VersaoProcessoSequencia,
  versao_tarefa_skill: VersaoTarefaSkill,
  versao_tarefa_ferramenta: VersaoTarefaFerramenta,
  versao_processo_fonte: VersaoProcessoFonte,
  skill: Skill,
  ferramenta: Ferramenta,
  fonte_dados: FonteDados,
  area_interna: AreaInterna,
  gatilho_evento: GatilhoEvento,
  processo_aplicado: ProcessoAplicado,
  ajuste: Ajuste,
  tarefa: Tarefa,
  ponto_ancoragem: PontoAncoragem,
  item_validacao: ItemValidacao,
  execucao: Execucao,
  resultado_teste: ResultadoTeste,
  sessao_agente: SessaoAgente,
  ligacao_processo: LigacaoProcesso,
  rotina: Rotina,
  ocorrencia: Ocorrencia,
  compromisso: Compromisso,
  tipo_conteudo: TipoConteudo,
  pilar: Pilar,
  regra_alternancia: RegraAlternancia,
  publicacao: Publicacao,
  reuniao: Reuniao,
  decisao: Decisao,
  pergunta_aberta: PerguntaAberta,
  comentario: Comentario,
} as const;

/** O que as operações de cadastro precisam de cada tabela (CONTRATOS.md §7): o tipo, as colunas com valor padrão (opcionais ao
 * criar), as tabelas que ela compõe (sai junto na exclusão, L-08), para onde cada coluna aponta e as regras "exatamente um" (A-8). */
export const META: Record<string, { tipo: string; padrao: readonly string[]; compoe: readonly string[]; refs: Readonly<Record<string, string>>;
  exatamente_um: readonly (readonly [string, readonly string[]])[] }> = {
  ator: { tipo: "registro", padrao: ["ativo"], compoe: [], refs: {"contato_id": "contato"}, exatamente_um: [] },
  credencial_acesso: { tipo: "registro", padrao: [], compoe: [], refs: {"ator_id": "ator"}, exatamente_um: [] },
  evento_historico: { tipo: "historico", padrao: [], compoe: [], refs: {"ator_id": "ator", "sugestao_id": "sugestao", "execucao_id": "execucao"}, exatamente_um: [] },
  evento_sistema: { tipo: "inclusao", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  configuracao: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  definicao_campo_personalizado: { tipo: "registro", padrao: ["ordem", "obrigatorio"], compoe: [], refs: {}, exatamente_um: [] },
  sugestao: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"autor_id": "ator"}, exatamente_um: [] },
  item_sugestao: { tipo: "registro", padrao: ["estado"], compoe: ["sugestao"], refs: {"sugestao_id": "sugestao"}, exatamente_um: [] },
  regra_lembrete: { tipo: "registro", padrao: ["ativa"], compoe: [], refs: {}, exatamente_um: [] },
  notificacao: { tipo: "registro", padrao: ["situacao_envio"], compoe: [], refs: {"regra_id": "regra_lembrete"}, exatamente_um: [] },
  indicador_mensal: { tipo: "registro", padrao: ["recorte"], compoe: [], refs: {}, exatamente_um: [] },
  contato: { tipo: "registro", padrao: ["tipo", "campos_extra"], compoe: [], refs: {}, exatamente_um: [] },
  contato_etiqueta: { tipo: "ligacao", padrao: [], compoe: ["contato"], refs: {"contato_id": "contato"}, exatamente_um: [] },
  marca: { tipo: "registro", padrao: [], compoe: [], refs: {"contato_id": "contato"}, exatamente_um: [] },
  servico: { tipo: "registro", padrao: ["ativo"], compoe: [], refs: {"modelo_processo_id": "modelo_processo"}, exatamente_um: [] },
  funil: { tipo: "registro", padrao: ["ordem", "ativo"], compoe: [], refs: {}, exatamente_um: [] },
  etapa_funil: { tipo: "registro", padrao: [], compoe: ["funil"], refs: {"funil_id": "funil"}, exatamente_um: [] },
  oportunidade: { tipo: "registro", padrao: ["situacao"], compoe: [], refs: {"contato_id": "contato", "funil_id": "funil", "etapa_id": "etapa_funil"}, exatamente_um: [] },
  proposta: { tipo: "registro", padrao: ["versao", "estado", "mostrar_valores_por_item", "campos_extra"], compoe: [], refs: {"oportunidade_id": "oportunidade", "pagina_id": "modelo_pagina", "condicoes_id": "modelo_condicoes_comerciais"}, exatamente_um: [] },
  item_comercial: { tipo: "registro", padrao: ["quantidade"], compoe: ["proposta", "contrato"], refs: {"proposta_id": "proposta", "contrato_id": "contrato", "servico_id": "servico", "projeto_id": "projeto", "rotina_id": "rotina"}, exatamente_um: [["exatamente um entre proposta e contrato (A-8)", ["proposta_id", "contrato_id"]]] },
  parcela: { tipo: "registro", padrao: ["paga"], compoe: ["proposta", "contrato"], refs: {"proposta_id": "proposta", "contrato_id": "contrato", "medicao_id": "medicao", "ajuste_origem_id": "ajuste_medicao"}, exatamente_um: [["exatamente um entre proposta e contrato (A-8)", ["proposta_id", "contrato_id"]]] },
  abertura_proposta: { tipo: "inclusao", padrao: [], compoe: [], refs: {"proposta_id": "proposta"}, exatamente_um: [] },
  modelo_condicoes_comerciais: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  modelo_pagina: { tipo: "registro", padrao: [], compoe: [], refs: {"servico_id": "servico"}, exatamente_um: [] },
  formulario: { tipo: "registro", padrao: [], compoe: [], refs: {"servico_id": "servico"}, exatamente_um: [] },
  resposta_formulario: { tipo: "registro", padrao: [], compoe: [], refs: {"formulario_id": "formulario", "contato_id": "contato", "projeto_id": "projeto"}, exatamente_um: [] },
  contrato: { tipo: "registro", padrao: ["estado", "assinatura_exigida", "visivel_ao_cliente", "campos_extra"], compoe: [], refs: {"contato_id": "contato", "proposta_origem_id": "proposta"}, exatamente_um: [] },
  previsao_entregaveis: { tipo: "registro", padrao: [], compoe: ["item_comercial"], refs: {"item_comercial_id": "item_comercial", "tipo_entregavel_id": "tipo_entregavel"}, exatamente_um: [] },
  medicao: { tipo: "registro", padrao: ["situacao"], compoe: [], refs: {"item_comercial_id": "item_comercial", "fechada_por_id": "ator"}, exatamente_um: [] },
  medicao_entregavel: { tipo: "ligacao", padrao: [], compoe: ["medicao"], refs: {"medicao_id": "medicao", "entregavel_id": "entregavel"}, exatamente_um: [] },
  ajuste_medicao: { tipo: "registro", padrao: [], compoe: ["medicao"], refs: {"medicao_id": "medicao", "tipo_entregavel_id": "tipo_entregavel"}, exatamente_um: [] },
  entregavel_pacote: { tipo: "registro", padrao: [], compoe: [], refs: {"entregavel_id": "entregavel", "item_comercial_id": "item_comercial", "ajuste_origem_id": "ajuste_medicao"}, exatamente_um: [] },
  modelo_estrutura_pastas: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  projeto: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"contato_id": "contato", "servico_id": "servico"}, exatamente_um: [] },
  link: { tipo: "registro", padrao: ["principal"], compoe: [], refs: {"contato_id": "contato", "projeto_id": "projeto"}, exatamente_um: [["exatamente um entre contato e projeto (A-8)", ["contato_id", "projeto_id"]]] },
  nota: { tipo: "registro", padrao: ["tipo"], compoe: [], refs: {"contato_id": "contato", "projeto_id": "projeto", "modelo_processo_id": "modelo_processo", "processo_id": "processo_aplicado"}, exatamente_um: [["exatamente um dono (A-8)", ["contato_id", "projeto_id", "modelo_processo_id", "processo_id"]]] },
  entregavel: { tipo: "registro", padrao: ["situacao", "visivel_ao_cliente"], compoe: [], refs: {"dono_id": "contato", "projeto_id": "projeto", "area_id": "area_interna", "marca_id": "marca", "servico_id": "servico", "tipo_entregavel_id": "tipo_entregavel", "ocorrencia_id": "ocorrencia", "processo_id": "processo_aplicado", "tarefa_id": "tarefa", "ponto_id": "ponto_ancoragem"}, exatamente_um: [] },
  tipo_entregavel: { tipo: "registro", padrao: ["ativo"], compoe: [], refs: {"servico_padrao_id": "servico"}, exatamente_um: [] },
  modelo_tarefa: { tipo: "registro", padrao: ["situacao", "versao_atual"], compoe: [], refs: {}, exatamente_um: [] },
  versao_modelo_tarefa: { tipo: "inclusao", padrao: ["modo_padrao", "apta_para_ia", "usa_skills", "contexto_padrao", "tentativas_ia"], compoe: [], refs: {"modelo_id": "modelo_tarefa"}, exatamente_um: [] },
  modelo_processo: { tipo: "registro", padrao: ["situacao", "versao_atual"], compoe: [], refs: {"area_id": "area_interna"}, exatamente_um: [] },
  versao_modelo_processo: { tipo: "inclusao", padrao: [], compoe: [], refs: {"modelo_id": "modelo_processo", "area_padrao_id": "area_interna"}, exatamente_um: [] },
  versao_processo_sequencia: { tipo: "ligacao", padrao: [], compoe: ["versao_modelo_processo"], refs: {"versao_modelo_processo_id": "versao_modelo_processo", "modelo_tarefa_id": "modelo_tarefa"}, exatamente_um: [] },
  versao_tarefa_skill: { tipo: "ligacao", padrao: [], compoe: ["versao_modelo_tarefa"], refs: {"versao_modelo_tarefa_id": "versao_modelo_tarefa", "skill_id": "skill"}, exatamente_um: [] },
  versao_tarefa_ferramenta: { tipo: "ligacao", padrao: [], compoe: ["versao_modelo_tarefa"], refs: {"versao_modelo_tarefa_id": "versao_modelo_tarefa", "ferramenta_id": "ferramenta"}, exatamente_um: [] },
  versao_processo_fonte: { tipo: "ligacao", padrao: [], compoe: ["versao_modelo_processo"], refs: {"versao_modelo_processo_id": "versao_modelo_processo", "fonte_dados_id": "fonte_dados"}, exatamente_um: [] },
  skill: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  ferramenta: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  fonte_dados: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  area_interna: { tipo: "registro", padrao: ["ativa"], compoe: [], refs: {}, exatamente_um: [] },
  gatilho_evento: { tipo: "registro", padrao: ["ativo"], compoe: [], refs: {"modelo_processo_id": "modelo_processo"}, exatamente_um: [] },
  processo_aplicado: { tipo: "registro", padrao: ["estado", "origem", "nivel"], compoe: [], refs: {"versao_modelo_id": "versao_modelo_processo", "dono_id": "contato", "projeto_id": "projeto", "area_id": "area_interna", "gatilho_id": "gatilho_evento", "evento_origem_id": "evento_sistema", "tarefa_origem_id": "tarefa", "ligacao_origem_id": "ligacao_processo"}, exatamente_um: [] },
  ajuste: { tipo: "inclusao", padrao: [], compoe: [], refs: {"processo_id": "processo_aplicado"}, exatamente_um: [] },
  tarefa: { tipo: "registro", padrao: ["estado", "modo", "usa_skills", "tentativas_ia", "tentativas_ia_usadas"], compoe: [], refs: {"processo_id": "processo_aplicado", "dono_id": "contato", "projeto_id": "projeto", "area_id": "area_interna", "versao_modelo_id": "versao_modelo_tarefa", "responsavel_id": "ator", "reservada_por_id": "ator"}, exatamente_um: [] },
  ponto_ancoragem: { tipo: "registro", padrao: ["estado", "tentativas"], compoe: [], refs: {"processo_id": "processo_aplicado", "liberado_por_id": "ator"}, exatamente_um: [] },
  item_validacao: { tipo: "registro", padrao: ["origem"], compoe: ["ponto_ancoragem"], refs: {"ponto_id": "ponto_ancoragem", "decidido_por_id": "ator"}, exatamente_um: [] },
  execucao: { tipo: "registro", padrao: [], compoe: [], refs: {"tarefa_id": "tarefa", "ator_id": "ator", "sessao_id": "sessao_agente"}, exatamente_um: [] },
  resultado_teste: { tipo: "inclusao", padrao: [], compoe: [], refs: {"ponto_id": "ponto_ancoragem"}, exatamente_um: [] },
  sessao_agente: { tipo: "registro", padrao: ["tarefas_feitas"], compoe: [], refs: {"ator_id": "ator"}, exatamente_um: [] },
  ligacao_processo: { tipo: "registro", padrao: ["folga_dias"], compoe: [], refs: {"processo_anterior_id": "processo_aplicado", "processo_seguinte_id": "processo_aplicado"}, exatamente_um: [] },
  rotina: { tipo: "registro", padrao: ["ativa"], compoe: [], refs: {"modelo_processo_id": "modelo_processo", "modelo_tarefa_id": "modelo_tarefa", "dono_id": "contato", "projeto_id": "projeto", "area_id": "area_interna"}, exatamente_um: [["exatamente um entre modelo de processo e de tarefa (A-8)", ["modelo_processo_id", "modelo_tarefa_id"]]] },
  ocorrencia: { tipo: "registro", padrao: [], compoe: [], refs: {"rotina_id": "rotina", "processo_id": "processo_aplicado", "tarefa_id": "tarefa"}, exatamente_um: [["exatamente um entre processo e tarefa (A-8)", ["processo_id", "tarefa_id"]]] },
  compromisso: { tipo: "registro", padrao: ["dia_inteiro", "fuso"], compoe: [], refs: {"contato_id": "contato", "projeto_id": "projeto", "processo_id": "processo_aplicado", "tarefa_id": "tarefa"}, exatamente_um: [] },
  tipo_conteudo: { tipo: "registro", padrao: [], compoe: [], refs: {"marca_id": "marca"}, exatamente_um: [] },
  pilar: { tipo: "registro", padrao: [], compoe: [], refs: {"marca_id": "marca"}, exatamente_um: [] },
  regra_alternancia: { tipo: "registro", padrao: ["ativa"], compoe: [], refs: {"marca_id": "marca"}, exatamente_um: [] },
  publicacao: { tipo: "registro", padrao: ["rede"], compoe: [], refs: {"entregavel_id": "entregavel", "tipo_conteudo_id": "tipo_conteudo", "pilar_id": "pilar"}, exatamente_um: [] },
  reuniao: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"sugestao_id": "sugestao", "compromisso_id": "compromisso"}, exatamente_um: [] },
  decisao: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"reuniao_id": "reuniao", "substituida_por_id": "decisao", "contato_id": "contato", "projeto_id": "projeto", "modelo_processo_id": "modelo_processo"}, exatamente_um: [] },
  pergunta_aberta: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"reuniao_id": "reuniao"}, exatamente_um: [] },
  comentario: { tipo: "registro", padrao: ["pede_revisao"], compoe: [], refs: {"entregavel_id": "entregavel", "autor_id": "ator"}, exatamente_um: [] },
};

/** Cada regra, único e índice com nome do banco, com a frase dele (F-06): é assim que o erro do D1 vira uma mensagem clara. */
export const REGRAS_DO_BANCO: Record<string, { tabela: string; regra: string; colunas?: readonly string[] }> = {
  ck_ator__cliente_externo_aponta_para_o_cliente_e_so_ele: { tabela: "ator", regra: "cliente externo aponta para o cliente, e só ele" },
  ck_ator__tipo_valores: { tabela: "ator", regra: "tipo só aceita: pessoa, agente, sistema, cliente_externo" },
  ck_ator__ativo_booleano: { tabela: "ator", regra: "ativo é sim ou não (0 ou 1)" },
  uq_ator__contato_id: { tabela: "ator", regra: "não pode repetir: contato_id", colunas: ["contato_id"] },
  uq_ator__email: { tabela: "ator", regra: "não pode repetir: email", colunas: ["email"] },
  ck_credencial_acesso__link_de_proposta_aponta_para_a__e85263: { tabela: "credencial_acesso", regra: "link de proposta aponta para a proposta" },
  ck_credencial_acesso__os_outros_tipos_tem_dono: { tabela: "credencial_acesso", regra: "os outros tipos têm dono" },
  ck_credencial_acesso__tipo_valores: { tabela: "credencial_acesso", regra: "tipo só aceita: token_mcp, token_canal, login_cliente, link_proposta" },
  ck_credencial_acesso__escopo_json: { tabela: "credencial_acesso", regra: "escopo precisa ser um JSON válido" },
  uq_credencial_acesso__segredo_hash: { tabela: "credencial_acesso", regra: "não pode repetir: segredo_hash", colunas: ["segredo_hash"] },
  ck_evento_historico__origem_valores: { tabela: "evento_historico", regra: "origem só aceita: ui, mcp, cron, evento, reuniao, canal, portal" },
  ck_evento_historico__acao_valores: { tabela: "evento_historico", regra: "acao só aceita: criar, alterar, excluir" },
  ck_evento_historico__antes_json: { tabela: "evento_historico", regra: "antes precisa ser um JSON válido" },
  ck_evento_historico__depois_json: { tabela: "evento_historico", regra: "depois precisa ser um JSON válido" },
  ck_evento_historico__diferenca_json: { tabela: "evento_historico", regra: "diferenca precisa ser um JSON válido" },
  ck_evento_sistema__dados_json: { tabela: "evento_sistema", regra: "dados precisa ser um JSON válido" },
  uq_evento_sistema__ordem: { tabela: "evento_sistema", regra: "não pode repetir: ordem", colunas: ["ordem"] },
  ck_configuracao__valor_json: { tabela: "configuracao", regra: "valor precisa ser um JSON válido" },
  ck_configuracao__valor_padrao_json: { tabela: "configuracao", regra: "valor_padrao precisa ser um JSON válido" },
  uq_configuracao__grupo_chave: { tabela: "configuracao", regra: "não pode repetir: grupo, chave", colunas: ["grupo", "chave"] },
  ck_definicao_campo_personalizado__lista_tem_opcoes: { tabela: "definicao_campo_personalizado", regra: "lista tem opções" },
  ck_definicao_campo_personalizado__aplica_a_valores: { tabela: "definicao_campo_personalizado", regra: "aplica_a só aceita: contato, proposta, contrato" },
  ck_definicao_campo_personalizado__tipo_valor_valores: { tabela: "definicao_campo_personalizado", regra: "tipo_valor só aceita: texto, texto_longo, numero, dinheiro, data, booleano, lista, link" },
  ck_definicao_campo_personalizado__opcoes_json: { tabela: "definicao_campo_personalizado", regra: "opcoes precisa ser um JSON válido" },
  ck_definicao_campo_personalizado__obrigatorio_booleano: { tabela: "definicao_campo_personalizado", regra: "obrigatorio é sim ou não (0 ou 1)" },
  uq_definicao_campo_personalizado__aplica_a_chave: { tabela: "definicao_campo_personalizado", regra: "não pode repetir: aplica_a, chave", colunas: ["aplica_a", "chave"] },
  ck_sugestao__decidida_tem_data: { tabela: "sugestao", regra: "decidida tem data" },
  ck_sugestao__origem_valores: { tabela: "sugestao", regra: "origem só aceita: agente, reuniao, usuario" },
  ck_sugestao__estado_valores: { tabela: "sugestao", regra: "estado só aceita: pendente, aprovado, parcialmente_aprovado, rejeitado" },
  ck_item_sugestao__aplicado_diz_o_registro: { tabela: "item_sugestao", regra: "aplicado diz o registro" },
  ck_item_sugestao__operacao_json: { tabela: "item_sugestao", regra: "operacao precisa ser um JSON válido" },
  ck_item_sugestao__estado_valores: { tabela: "item_sugestao", regra: "estado só aceita: pendente, aprovado, editado, rejeitado, aplicado" },
  uq_item_sugestao__sugestao_id_ordem: { tabela: "item_sugestao", regra: "não pode repetir: sugestao_id, ordem", colunas: ["sugestao_id", "ordem"] },
  ck_regra_lembrete__tipo_valores: { tabela: "regra_lembrete", regra: "tipo só aceita: antes_do_prazo, antes_do_compromisso, horario_fixo, atraso, prazo_em_risco, evento, sem_atividade, pontos_em_aberto" },
  ck_regra_lembrete__parametros_json: { tabela: "regra_lembrete", regra: "parametros precisa ser um JSON válido" },
  ck_regra_lembrete__canais_json: { tabela: "regra_lembrete", regra: "canais precisa ser um JSON válido" },
  ck_regra_lembrete__ativa_booleano: { tabela: "regra_lembrete", regra: "ativa é sim ou não (0 ou 1)" },
  ck_notificacao__enviada_tem_data: { tabela: "notificacao", regra: "enviada tem data" },
  ck_notificacao__situacao_envio_valores: { tabela: "notificacao", regra: "situacao_envio só aceita: pendente, enviada, falhou" },
  uq_notificacao__chave_unica: { tabela: "notificacao", regra: "não pode repetir: chave_unica", colunas: ["chave_unica"] },
  ck_indicador_mensal__total_nao_tem_recorte: { tabela: "indicador_mensal", regra: "total não tem recorte" },
  uq_indicador_mensal__periodo_indicador: { tabela: "indicador_mensal", regra: "não pode repetir: periodo, indicador", colunas: ["periodo", "indicador"] },
  uq_indicador_mensal__periodo_indicador_recorte_recorte_id: { tabela: "indicador_mensal", regra: "não pode repetir: periodo, indicador, recorte, recorte_id", colunas: ["periodo", "indicador", "recorte", "recorte_id"] },
  ck_contato__so_o_externo_tem_situacao: { tabela: "contato", regra: "só o externo tem situação" },
  ck_contato__um_identificador_qualquer_d_031: { tabela: "contato", regra: "um identificador qualquer (D-031)" },
  ck_contato__tipo_valores: { tabela: "contato", regra: "tipo só aceita: interno, externo" },
  ck_contato__situacao_valores: { tabela: "contato", regra: "situacao só aceita: lead, cliente, ex_cliente" },
  ck_contato__campos_extra_json: { tabela: "contato", regra: "campos_extra precisa ser um JSON válido" },
  uq_contato__tipo: { tabela: "contato", regra: "não pode repetir: tipo", colunas: ["tipo"] },
  pk_contato_etiqueta: { tabela: "contato_etiqueta", regra: "a ligação já existe: contato_id, etiqueta", colunas: ["contato_id", "etiqueta"] },
  uq_marca__contato_id_nome: { tabela: "marca", regra: "não pode repetir: contato_id, nome", colunas: ["contato_id", "nome"] },
  ck_servico__ativo_booleano: { tabela: "servico", regra: "ativo é sim ou não (0 ou 1)" },
  uq_servico__nome: { tabela: "servico", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_funil__ativo_booleano: { tabela: "funil", regra: "ativo é sim ou não (0 ou 1)" },
  uq_funil__nome: { tabela: "funil", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_etapa_funil__probabilidade_de_0_a_100: { tabela: "etapa_funil", regra: "probabilidade de 0 a 100" },
  uq_etapa_funil__funil_id_nome: { tabela: "etapa_funil", regra: "não pode repetir: funil_id, nome", colunas: ["funil_id", "nome"] },
  ck_oportunidade__aberta_esta_numa_etapa_fechada_nao: { tabela: "oportunidade", regra: "aberta está numa etapa; fechada, não" },
  ck_oportunidade__fechada_tem_data: { tabela: "oportunidade", regra: "fechada tem data" },
  ck_oportunidade__perdida_tem_motivo: { tabela: "oportunidade", regra: "perdida tem motivo" },
  ck_oportunidade__situacao_valores: { tabela: "oportunidade", regra: "situacao só aceita: aberta, ganha, perdida" },
  ck_proposta__aceita_tem_data: { tabela: "proposta", regra: "aceita tem data" },
  ck_proposta__enviada_tem_data: { tabela: "proposta", regra: "enviada tem data" },
  ck_proposta__estado_valores: { tabela: "proposta", regra: "estado só aceita: rascunho, enviada, aceita, recusada, substituida" },
  ck_proposta__mostrar_valores_por_item_booleano: { tabela: "proposta", regra: "mostrar_valores_por_item é sim ou não (0 ou 1)" },
  ck_proposta__campos_extra_json: { tabela: "proposta", regra: "campos_extra precisa ser um JSON válido" },
  uq_proposta__oportunidade_id_versao: { tabela: "proposta", regra: "não pode repetir: oportunidade_id, versao", colunas: ["oportunidade_id", "versao"] },
  uq_proposta__oportunidade_id: { tabela: "proposta", regra: "não pode repetir: oportunidade_id", colunas: ["oportunidade_id"] },
  ck_item_comercial__exatamente_um_entre_proposta_e_con_0f05e1: { tabela: "item_comercial", regra: "exatamente um entre proposta e contrato (A-8)" },
  ck_item_comercial__periodicidade_valores: { tabela: "item_comercial", regra: "periodicidade só aceita: semanal, quinzenal, mensal, bimestral, trimestral, semestral, anual" },
  ck_parcela__exatamente_um_entre_proposta_e_contrato_a_8: { tabela: "parcela", regra: "exatamente um entre proposta e contrato (A-8)" },
  ck_parcela__paga_tem_a_data_do_pagamento: { tabela: "parcela", regra: "paga tem a data do pagamento" },
  ck_parcela__medicao_e_ajuste_so_em_parcela_de_contrato: { tabela: "parcela", regra: "medição e ajuste só em parcela de contrato" },
  ck_parcela__paga_booleano: { tabela: "parcela", regra: "paga é sim ou não (0 ou 1)" },
  uq_parcela__ajuste_origem_id: { tabela: "parcela", regra: "não pode repetir: ajuste_origem_id", colunas: ["ajuste_origem_id"] },
  ck_modelo_condicoes_comerciais__conteudo_json: { tabela: "modelo_condicoes_comerciais", regra: "conteudo precisa ser um JSON válido" },
  uq_modelo_condicoes_comerciais__nome: { tabela: "modelo_condicoes_comerciais", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_modelo_pagina__tipo_valores: { tabela: "modelo_pagina", regra: "tipo só aceita: envelope, proposta, onboarding" },
  ck_modelo_pagina__conteudo_json: { tabela: "modelo_pagina", regra: "conteudo precisa ser um JSON válido" },
  ck_formulario__perguntas_json: { tabela: "formulario", regra: "perguntas precisa ser um JSON válido" },
  uq_formulario__nome: { tabela: "formulario", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_resposta_formulario__respostas_json: { tabela: "resposta_formulario", regra: "respostas precisa ser um JSON válido" },
  ck_resposta_formulario__preenchida_por_valores: { tabela: "resposta_formulario", regra: "preenchida_por só aceita: cliente, usuario" },
  ck_contrato__fim_depois_do_inicio: { tabela: "contrato", regra: "fim depois do início" },
  ck_contrato__vigente_tem_inicio: { tabela: "contrato", regra: "vigente tem início" },
  ck_contrato__estado_valores: { tabela: "contrato", regra: "estado só aceita: rascunho, vigente, pausado, finalizado, cancelado" },
  ck_contrato__assinatura_exigida_booleano: { tabela: "contrato", regra: "assinatura_exigida é sim ou não (0 ou 1)" },
  ck_contrato__visivel_ao_cliente_booleano: { tabela: "contrato", regra: "visivel_ao_cliente é sim ou não (0 ou 1)" },
  ck_contrato__campos_extra_json: { tabela: "contrato", regra: "campos_extra precisa ser um JSON válido" },
  uq_contrato__proposta_origem_id: { tabela: "contrato", regra: "não pode repetir: proposta_origem_id", colunas: ["proposta_origem_id"] },
  ck_previsao_entregaveis__quantidade_positiva: { tabela: "previsao_entregaveis", regra: "quantidade positiva" },
  ck_previsao_entregaveis__por_periodo_valores: { tabela: "previsao_entregaveis", regra: "por_periodo só aceita: semanal, quinzenal, mensal, bimestral, trimestral, semestral, anual" },
  ck_previsao_entregaveis__preferencia_saldo_valores: { tabela: "previsao_entregaveis", regra: "preferencia_saldo só aceita: passa, perde, compensa, cobra, outra" },
  ck_medicao__periodo_so_e_sempre_no_tipo_periodo: { tabela: "medicao", regra: "período só e sempre no tipo período" },
  ck_medicao__a_medicao_de_entrega_diz_quando: { tabela: "medicao", regra: "a medição de entrega diz quando" },
  ck_medicao__medicao_em_data_tem_a_data: { tabela: "medicao", regra: "medição em data tem a data" },
  ck_medicao__fechada_diz_quando_e_quem: { tabela: "medicao", regra: "fechada diz quando e quem" },
  ck_medicao__tipo_valores: { tabela: "medicao", regra: "tipo só aceita: periodo, entrega" },
  ck_medicao__quando_valores: { tabela: "medicao", regra: "quando só aceita: data, apos_entrega" },
  ck_medicao__situacao_valores: { tabela: "medicao", regra: "situacao só aceita: aberta, fechada" },
  ck_medicao__resultado_json: { tabela: "medicao", regra: "resultado precisa ser um JSON válido" },
  uq_medicao__item_comercial_id_periodo: { tabela: "medicao", regra: "não pode repetir: item_comercial_id, periodo", colunas: ["item_comercial_id", "periodo"] },
  pk_medicao_entregavel: { tabela: "medicao_entregavel", regra: "a ligação já existe: medicao_id, entregavel_id", colunas: ["medicao_id", "entregavel_id"] },
  ck_ajuste_medicao__passa_adiante_diz_para_onde: { tabela: "ajuste_medicao", regra: "passa adiante diz para onde" },
  ck_ajuste_medicao__decisao_valores: { tabela: "ajuste_medicao", regra: "decisao só aceita: passa, perde, compensa, cobra, outra" },
  ck_entregavel_pacote__extra_tem_motivo_r15: { tabela: "entregavel_pacote", regra: "extra tem motivo (R15)" },
  ck_entregavel_pacote__relacao_pacote_valores: { tabela: "entregavel_pacote", regra: "relacao_pacote só aceita: do_pacote, extra" },
  uq_entregavel_pacote__entregavel_id: { tabela: "entregavel_pacote", regra: "não pode repetir: entregavel_id", colunas: ["entregavel_id"] },
  ck_modelo_estrutura_pastas__arvore_json: { tabela: "modelo_estrutura_pastas", regra: "arvore precisa ser um JSON válido" },
  uq_modelo_estrutura_pastas__nome: { tabela: "modelo_estrutura_pastas", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_projeto__estado_valores: { tabela: "projeto", regra: "estado só aceita: planejado, em_andamento, pausado, finalizado" },
  ck_link__exatamente_um_entre_contato_e_projeto_a_8: { tabela: "link", regra: "exatamente um entre contato e projeto (A-8)" },
  ck_link__origem_com_tabela_e_registro_juntos: { tabela: "link", regra: "origem com tabela e registro juntos" },
  ck_link__tipo_valores: { tabela: "link", regra: "tipo só aceita: pasta, design, documento, outro" },
  ck_link__principal_booleano: { tabela: "link", regra: "principal é sim ou não (0 ou 1)" },
  ck_nota__origem_com_tabela_e_registro_juntos: { tabela: "nota", regra: "origem com tabela e registro juntos" },
  ck_nota__exatamente_um_dono_a_8: { tabela: "nota", regra: "exatamente um dono (A-8)" },
  ck_nota__tipo_valores: { tabela: "nota", regra: "tipo só aceita: anotacao, aprendizado" },
  ck_entregavel__entregue_tem_data: { tabela: "entregavel", regra: "entregue tem data" },
  ck_entregavel__situacao_valores: { tabela: "entregavel", regra: "situacao só aceita: previsto, em_producao, pronto, entregue, cancelado" },
  ck_entregavel__visivel_ao_cliente_booleano: { tabela: "entregavel", regra: "visivel_ao_cliente é sim ou não (0 ou 1)" },
  ck_tipo_entregavel__ativo_booleano: { tabela: "tipo_entregavel", regra: "ativo é sim ou não (0 ou 1)" },
  uq_tipo_entregavel__nome: { tabela: "tipo_entregavel", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_modelo_tarefa__situacao_valores: { tabela: "modelo_tarefa", regra: "situacao só aceita: ativo, arquivado" },
  uq_modelo_tarefa__nome: { tabela: "modelo_tarefa", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_versao_modelo_tarefa__pelo_menos_uma_tentativa: { tabela: "versao_modelo_tarefa", regra: "pelo menos uma tentativa" },
  ck_versao_modelo_tarefa__entradas_json: { tabela: "versao_modelo_tarefa", regra: "entradas precisa ser um JSON válido" },
  ck_versao_modelo_tarefa__saidas_json: { tabela: "versao_modelo_tarefa", regra: "saidas precisa ser um JSON válido" },
  ck_versao_modelo_tarefa__passos_json: { tabela: "versao_modelo_tarefa", regra: "passos precisa ser um JSON válido" },
  ck_versao_modelo_tarefa__criterios_qualidade_json: { tabela: "versao_modelo_tarefa", regra: "criterios_qualidade precisa ser um JSON válido" },
  ck_versao_modelo_tarefa__modo_padrao_valores: { tabela: "versao_modelo_tarefa", regra: "modo_padrao só aceita: manual, ia" },
  ck_versao_modelo_tarefa__apta_para_ia_booleano: { tabela: "versao_modelo_tarefa", regra: "apta_para_ia é sim ou não (0 ou 1)" },
  ck_versao_modelo_tarefa__usa_skills_booleano: { tabela: "versao_modelo_tarefa", regra: "usa_skills é sim ou não (0 ou 1)" },
  ck_versao_modelo_tarefa__efeitos_json: { tabela: "versao_modelo_tarefa", regra: "efeitos precisa ser um JSON válido" },
  ck_versao_modelo_tarefa__contexto_padrao_valores: { tabela: "versao_modelo_tarefa", regra: "contexto_padrao só aceita: novo, continua" },
  uq_versao_modelo_tarefa__modelo_id_numero: { tabela: "versao_modelo_tarefa", regra: "não pode repetir: modelo_id, numero", colunas: ["modelo_id", "numero"] },
  ck_modelo_processo__situacao_valores: { tabela: "modelo_processo", regra: "situacao só aceita: ativo, arquivado" },
  uq_modelo_processo__nome: { tabela: "modelo_processo", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_versao_modelo_processo__parametros_json: { tabela: "versao_modelo_processo", regra: "parametros precisa ser um JSON válido" },
  ck_versao_modelo_processo__sequencia_json: { tabela: "versao_modelo_processo", regra: "sequencia precisa ser um JSON válido" },
  ck_versao_modelo_processo__dono_padrao_valores: { tabela: "versao_modelo_processo", regra: "dono_padrao só aceita: empresa" },
  ck_versao_modelo_processo__agendamento_padrao_json: { tabela: "versao_modelo_processo", regra: "agendamento_padrao precisa ser um JSON válido" },
  ck_versao_modelo_processo__processos_ligados_json: { tabela: "versao_modelo_processo", regra: "processos_ligados precisa ser um JSON válido" },
  uq_versao_modelo_processo__modelo_id_numero: { tabela: "versao_modelo_processo", regra: "não pode repetir: modelo_id, numero", colunas: ["modelo_id", "numero"] },
  ck_versao_processo_sequencia__tarefa_aponta_para_o_mo_8f0f63: { tabela: "versao_processo_sequencia", regra: "tarefa aponta para o molde; ponto, não" },
  ck_versao_processo_sequencia__tipo_valores: { tabela: "versao_processo_sequencia", regra: "tipo só aceita: tarefa, ponto" },
  pk_versao_processo_sequencia: { tabela: "versao_processo_sequencia", regra: "a ligação já existe: versao_modelo_processo_id, ordem", colunas: ["versao_modelo_processo_id", "ordem"] },
  uq_versao_processo_sequencia__versao_modelo_processo__583e80: { tabela: "versao_processo_sequencia", regra: "não pode repetir: versao_modelo_processo_id, apelido", colunas: ["versao_modelo_processo_id", "apelido"] },
  pk_versao_tarefa_skill: { tabela: "versao_tarefa_skill", regra: "a ligação já existe: versao_modelo_tarefa_id, skill_id", colunas: ["versao_modelo_tarefa_id", "skill_id"] },
  pk_versao_tarefa_ferramenta: { tabela: "versao_tarefa_ferramenta", regra: "a ligação já existe: versao_modelo_tarefa_id, ferramenta_id", colunas: ["versao_modelo_tarefa_id", "ferramenta_id"] },
  pk_versao_processo_fonte: { tabela: "versao_processo_fonte", regra: "a ligação já existe: versao_modelo_processo_id, fonte_dados_id", colunas: ["versao_modelo_processo_id", "fonte_dados_id"] },
  uq_skill__nome: { tabela: "skill", regra: "não pode repetir: nome", colunas: ["nome"] },
  uq_skill__caminho_repositorio: { tabela: "skill", regra: "não pode repetir: caminho_repositorio", colunas: ["caminho_repositorio"] },
  uq_ferramenta__nome: { tabela: "ferramenta", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_fonte_dados__caminhos_json: { tabela: "fonte_dados", regra: "caminhos precisa ser um JSON válido" },
  uq_fonte_dados__chave: { tabela: "fonte_dados", regra: "não pode repetir: chave", colunas: ["chave"] },
  ck_area_interna__ativa_booleano: { tabela: "area_interna", regra: "ativa é sim ou não (0 ou 1)" },
  uq_area_interna__nome: { tabela: "area_interna", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_gatilho_evento__filtro_json: { tabela: "gatilho_evento", regra: "filtro precisa ser um JSON válido" },
  ck_gatilho_evento__preenchimento_json: { tabela: "gatilho_evento", regra: "preenchimento precisa ser um JSON válido" },
  ck_gatilho_evento__ativo_booleano: { tabela: "gatilho_evento", regra: "ativo é sim ou não (0 ou 1)" },
  ck_processo_aplicado__dispensado_tem_motivo: { tabela: "processo_aplicado", regra: "dispensado tem motivo" },
  ck_processo_aplicado__ligacao_diz_qual_ligacao_e_so_e_bfc1b4: { tabela: "processo_aplicado", regra: "ligação diz qual ligação, e só ela aponta para uma" },
  ck_processo_aplicado__nivel_nao_negativo: { tabela: "processo_aplicado", regra: "nível não negativo" },
  ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb: { tabela: "processo_aplicado", regra: "sem âncora não tem direção; com âncora tem" },
  ck_processo_aplicado__gatilho_diz_qual_evento: { tabela: "processo_aplicado", regra: "gatilho diz qual evento" },
  ck_processo_aplicado__efeito_de_tarefa_diz_qual_tarefa: { tabela: "processo_aplicado", regra: "efeito de tarefa diz qual tarefa" },
  ck_processo_aplicado__snapshot_json: { tabela: "processo_aplicado", regra: "snapshot precisa ser um JSON válido" },
  ck_processo_aplicado__parametros_json: { tabela: "processo_aplicado", regra: "parametros precisa ser um JSON válido" },
  ck_processo_aplicado__estado_valores: { tabela: "processo_aplicado", regra: "estado só aceita: planejado, em_andamento, concluido, dispensado" },
  ck_processo_aplicado__ancora_valores: { tabela: "processo_aplicado", regra: "ancora só aceita: inicio, entrega, nenhuma" },
  ck_processo_aplicado__origem_ancora_valores: { tabela: "processo_aplicado", regra: "origem_ancora só aceita: manual, evento, recorrencia, registro, ligacao" },
  ck_processo_aplicado__direcao_valores: { tabela: "processo_aplicado", regra: "direcao só aceita: para_frente, para_tras" },
  ck_processo_aplicado__tipo_prazo_valores: { tabela: "processo_aplicado", regra: "tipo_prazo só aceita: rigido, flexivel" },
  ck_processo_aplicado__origem_valores: { tabela: "processo_aplicado", regra: "origem só aceita: manual, rotina, gatilho, efeito_de_tarefa, sugestao, ligacao" },
  uq_processo_aplicado__gatilho_id_evento_origem_id: { tabela: "processo_aplicado", regra: "não pode repetir: gatilho_id, evento_origem_id", colunas: ["gatilho_id", "evento_origem_id"] },
  ck_ajuste__operacao_valores: { tabela: "ajuste", regra: "operacao só aceita: adicionar, remover, alterar_prazo, alterar_tipo_prazo, alterar_modo, desativar_skills, liberar_ponto, alterar_testes, alterar_contexto, alterar_modelo_ia, alterar_tentativas_ia, ligar_processo" },
  ck_ajuste__valor_json: { tabela: "ajuste", regra: "valor precisa ser um JSON válido" },
  ck_ajuste__por_onde_valores: { tabela: "ajuste", regra: "por_onde só aceita: editor, texto, json, sugestao" },
  ck_tarefa__dentro_de_um_processo_ou_avulsa_com_dono_a_8_r09: { tabela: "tarefa", regra: "dentro de um processo, ou avulsa com dono (A-8, R09)" },
  ck_tarefa__no_processo_tem_apelido_e_posicao: { tabela: "tarefa", regra: "no processo, tem apelido e posição" },
  ck_tarefa__reserva_tem_quem_e_ate_quando: { tabela: "tarefa", regra: "reserva tem quem e até quando" },
  ck_tarefa__dispensada_tem_motivo: { tabela: "tarefa", regra: "dispensada tem motivo" },
  ck_tarefa__aguardando_entrada_diz_o_que_falta: { tabela: "tarefa", regra: "aguardando entrada diz o que falta" },
  ck_tarefa__pelo_menos_uma_tentativa: { tabela: "tarefa", regra: "pelo menos uma tentativa" },
  ck_tarefa__tentativas_usadas_nao_negativas: { tabela: "tarefa", regra: "tentativas usadas não negativas" },
  ck_tarefa__origem_com_tabela_e_registro_juntos: { tabela: "tarefa", regra: "origem com tabela e registro juntos" },
  ck_tarefa__estado_valores: { tabela: "tarefa", regra: "estado só aceita: bloqueada, pronta, aguardando_entrada, em_andamento, concluida, concluida_por_ia, dispensada" },
  ck_tarefa__modo_valores: { tabela: "tarefa", regra: "modo só aceita: manual, ia" },
  ck_tarefa__entradas_resolvidas_json: { tabela: "tarefa", regra: "entradas_resolvidas precisa ser um JSON válido" },
  ck_tarefa__saidas_json: { tabela: "tarefa", regra: "saidas precisa ser um JSON válido" },
  ck_tarefa__entrada_faltando_json: { tabela: "tarefa", regra: "entrada_faltando precisa ser um JSON válido" },
  ck_tarefa__usa_skills_booleano: { tabela: "tarefa", regra: "usa_skills é sim ou não (0 ou 1)" },
  ck_tarefa__contexto_json: { tabela: "tarefa", regra: "contexto precisa ser um JSON válido" },
  uq_tarefa__processo_id_apelido: { tabela: "tarefa", regra: "não pode repetir: processo_id, apelido", colunas: ["processo_id", "apelido"] },
  ck_ponto_ancoragem__liberado_diz_quem_e_quando: { tabela: "ponto_ancoragem", regra: "liberado diz quem e quando" },
  ck_ponto_ancoragem__tentativas_nao_negativas: { tabela: "ponto_ancoragem", regra: "tentativas não negativas" },
  ck_ponto_ancoragem__preparo_tem_a_data: { tabela: "ponto_ancoragem", regra: "preparo tem a data" },
  ck_ponto_ancoragem__estado_valores: { tabela: "ponto_ancoragem", regra: "estado só aceita: inativo, aguardando_validacao, aprovado, reprovado, liberado_forcado, parado" },
  ck_ponto_ancoragem__foco_json: { tabela: "ponto_ancoragem", regra: "foco precisa ser um JSON válido" },
  ck_ponto_ancoragem__acompanhamento_testes_json: { tabela: "ponto_ancoragem", regra: "acompanhamento_testes precisa ser um JSON válido" },
  ck_ponto_ancoragem__preparo_json: { tabela: "ponto_ancoragem", regra: "preparo precisa ser um JSON válido" },
  uq_ponto_ancoragem__processo_id_apelido: { tabela: "ponto_ancoragem", regra: "não pode repetir: processo_id, apelido", colunas: ["processo_id", "apelido"] },
  ck_item_validacao__decidido_diz_quem_e_quando: { tabela: "item_validacao", regra: "decidido diz quem e quando" },
  ck_item_validacao__origem_valores: { tabela: "item_validacao", regra: "origem só aceita: usuario, cliente" },
  ck_item_validacao__cumprido_booleano: { tabela: "item_validacao", regra: "cumprido é sim ou não (0 ou 1)" },
  ck_execucao__terminada_tem_fim: { tabela: "execucao", regra: "terminada tem fim" },
  ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta: { tabela: "execucao", regra: "execução numa sessão do agente diz a ferramenta" },
  ck_execucao__falha_tem_motivo: { tabela: "execucao", regra: "falha tem motivo" },
  ck_execucao__resultado_valores: { tabela: "execucao", regra: "resultado só aceita: entregue, falhou, interrompida" },
  ck_execucao__entradas_usadas_json: { tabela: "execucao", regra: "entradas_usadas precisa ser um JSON válido" },
  ck_execucao__saidas_json: { tabela: "execucao", regra: "saidas precisa ser um JSON válido" },
  ck_execucao__consumo_json: { tabela: "execucao", regra: "consumo precisa ser um JSON válido" },
  ck_execucao__ferramenta_e_prompt_json: { tabela: "execucao", regra: "ferramenta_e_prompt precisa ser um JSON válido" },
  ck_resultado_teste__falha_tem_motivo: { tabela: "resultado_teste", regra: "falha tem motivo" },
  ck_resultado_teste__passou_booleano: { tabela: "resultado_teste", regra: "passou é sim ou não (0 ou 1)" },
  ck_resultado_teste__tarefas_devolvidas_json: { tabela: "resultado_teste", regra: "tarefas_devolvidas precisa ser um JSON válido" },
  ck_sessao_agente__acionada_por_valores: { tabela: "sessao_agente", regra: "acionada_por só aceita: aviso, mensagem, botao, rotina" },
  ck_ligacao_processo__um_processo_nao_se_liga_a_ele_mesmo: { tabela: "ligacao_processo", regra: "um processo não se liga a ele mesmo" },
  ck_ligacao_processo__tipo_valores: { tabela: "ligacao_processo", regra: "tipo só aceita: termino_inicio, inicio_inicio, termino_termino, inicio_termino" },
  ck_ligacao_processo__origem_valores: { tabela: "ligacao_processo", regra: "origem só aceita: modelo, ajuste, sugestao" },
  uq_ligacao_processo__processo_anterior_id_processo_se_a60763: { tabela: "ligacao_processo", regra: "não pode repetir: processo_anterior_id, processo_seguinte_id, tipo", colunas: ["processo_anterior_id", "processo_seguinte_id", "tipo"] },
  ck_rotina__exatamente_um_entre_modelo_de_processo_e_d_35b107: { tabela: "rotina", regra: "exatamente um entre modelo de processo e de tarefa (A-8)" },
  ck_rotina__parametros_json: { tabela: "rotina", regra: "parametros precisa ser um JSON válido" },
  ck_rotina__recorrencia_json: { tabela: "rotina", regra: "recorrencia precisa ser um JSON válido" },
  ck_rotina__ativa_booleano: { tabela: "rotina", regra: "ativa é sim ou não (0 ou 1)" },
  ck_ocorrencia__exatamente_um_entre_processo_e_tarefa_a_8: { tabela: "ocorrencia", regra: "exatamente um entre processo e tarefa (A-8)" },
  uq_ocorrencia__rotina_id_periodo: { tabela: "ocorrencia", regra: "não pode repetir: rotina_id, periodo", colunas: ["rotina_id", "periodo"] },
  uq_ocorrencia__processo_id: { tabela: "ocorrencia", regra: "não pode repetir: processo_id", colunas: ["processo_id"] },
  uq_ocorrencia__tarefa_id: { tabela: "ocorrencia", regra: "não pode repetir: tarefa_id", colunas: ["tarefa_id"] },
  ck_compromisso__fim_depois_do_inicio: { tabela: "compromisso", regra: "fim depois do início" },
  ck_compromisso__origem_com_tabela_e_registro_juntos: { tabela: "compromisso", regra: "origem com tabela e registro juntos" },
  ck_compromisso__dia_inteiro_booleano: { tabela: "compromisso", regra: "dia_inteiro é sim ou não (0 ou 1)" },
  ck_compromisso__lembretes_json: { tabela: "compromisso", regra: "lembretes precisa ser um JSON válido" },
  ck_compromisso__participantes_json: { tabela: "compromisso", regra: "participantes precisa ser um JSON válido" },
  uq_compromisso__id_externo: { tabela: "compromisso", regra: "não pode repetir: id_externo", colunas: ["id_externo"] },
  uq_tipo_conteudo__marca_id_nome: { tabela: "tipo_conteudo", regra: "não pode repetir: marca_id, nome", colunas: ["marca_id", "nome"] },
  ck_pilar__proporcao_de_0_a_100: { tabela: "pilar", regra: "proporção de 0 a 100" },
  uq_pilar__marca_id_nome: { tabela: "pilar", regra: "não pode repetir: marca_id, nome", colunas: ["marca_id", "nome"] },
  ck_regra_alternancia__tipo_regra_valores: { tabela: "regra_alternancia", regra: "tipo_regra só aceita: nao_repetir_tipo_seguido" },
  ck_regra_alternancia__parametros_json: { tabela: "regra_alternancia", regra: "parametros precisa ser um JSON válido" },
  ck_regra_alternancia__ativa_booleano: { tabela: "regra_alternancia", regra: "ativa é sim ou não (0 ou 1)" },
  ck_publicacao__metricas_json: { tabela: "publicacao", regra: "metricas precisa ser um JSON válido" },
  uq_publicacao__entregavel_id: { tabela: "publicacao", regra: "não pode repetir: entregavel_id", colunas: ["entregavel_id"] },
  ck_reuniao__estado_valores: { tabela: "reuniao", regra: "estado só aceita: aberta, encerrada" },
  ck_reuniao__briefing_usado_json: { tabela: "reuniao", regra: "briefing_usado precisa ser um JSON válido" },
  uq_reuniao__sugestao_id: { tabela: "reuniao", regra: "não pode repetir: sugestao_id", colunas: ["sugestao_id"] },
  uq_reuniao__compromisso_id: { tabela: "reuniao", regra: "não pode repetir: compromisso_id", colunas: ["compromisso_id"] },
  ck_decisao__substituida_diz_por_qual: { tabela: "decisao", regra: "substituída diz por qual" },
  ck_decisao__estado_valores: { tabela: "decisao", regra: "estado só aceita: proposta, validada, substituida" },
  uq_decisao__substituida_por_id: { tabela: "decisao", regra: "não pode repetir: substituida_por_id", colunas: ["substituida_por_id"] },
  ck_pergunta_aberta__respondida_tem_resposta_e_data: { tabela: "pergunta_aberta", regra: "respondida tem resposta e data" },
  ck_pergunta_aberta__estado_valores: { tabela: "pergunta_aberta", regra: "estado só aceita: aberta, respondida, descartada" },
  ck_comentario__pede_revisao_booleano: { tabela: "comentario", regra: "pede_revisao é sim ou não (0 ou 1)" },
};
