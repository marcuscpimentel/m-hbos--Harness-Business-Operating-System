// Gerado por contratos/gerar_entidades.py a partir do modelo do motor (motor/modelo_motor.py).
// NÃO EDITAR À MÃO: mude o modelo do motor e gere de novo (CONTRATOS.md, CT-01).

import * as z from "zod";
import {
  Booleano, Data, DataHora, Decimal, Dinheiro, Entidade, Hash, Id, Inteiro, Lista, OrigemAcao, Percentual, Periodo, Ref, Texto, TextoLongo, TipoEvento, Url,
} from "./tipos.ts";
import * as Json from "./json.ts";

/** ligação (registro): Quem faz alguma coisa no sistema: uma pessoa, o agente, o próprio sistema ou alguém de fora. */
export const Ator = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tipo: z.enum(["pessoa", "agente", "sistema", "externo"]).describe("Quem é: você ou alguém da equipe, o agente de IA, o próprio sistema ou alguém de fora"),
  nome: Texto.describe("Nome exibido"),
  email: Texto.nullable().describe("E-mail (pessoa e externo)"),
  ativo: Booleano.describe("Desativado, não acessa mais nada"),
  representa_entidade: Entidade.nullable().describe("Só no externo: a tabela de quem ele representa"),
  representa_id: Id.nullable().describe("Só no externo: o registro"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Quem faz alguma coisa no sistema: uma pessoa, o agente, o próprio sistema ou alguém de fora.");
export type Ator = z.infer<typeof Ator>;

/** ligação (registro): Cada chave que dá acesso à API: a do agente, a do programa do computador, o login de alguém de fora e o link de um registro. */
export const CredencialAcesso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ator_id: Ref.nullable().describe("Dono da credencial; vazio no link de registro"),
  tipo: z.enum(["token_mcp", "token_programa", "login_externo", "link_registro"]).describe("Para que serve; programa = o que roda no seu computador"),
  segredo_hash: Hash.describe("Resumo do token. O token é aleatório (nunca UUIDv7) e só é mostrado uma vez"),
  escopo: Json.EscopoCredencial.nullable().describe("O que a credencial pode fazer"),
  alvo_entidade: Entidade.nullable().describe("No link de registro: a tabela"),
  alvo_id: Id.nullable().describe("No link de registro: qual"),
  validade: DataHora.nullable().describe("Depois disso, não vale mais"),
  revogada_em: DataHora.nullable().describe("Revogada à mão"),
  ultimo_uso_em: DataHora.nullable().describe("Último uso"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada chave que dá acesso à API: a do agente, a do programa do computador, o login de alguém de fora e o link de um registro.");
export type CredencialAcesso = z.infer<typeof CredencialAcesso>;

/** ligação (historico): O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois. Gravado junto com a mudança, no mesmo lote. */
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
  sugestao_id: Ref.nullable().describe("A sugestão que originou a mudança"),
  execucao_id: Ref.nullable().describe("A execução de etapa que a fez"),
  correlacao: Texto.nullable().describe("Agrupa os eventos de uma mesma operação (um lote)"),
}).describe("O registro de cada mudança, em todas as tabelas: quem, quando, por onde, antes e depois. Gravado junto com a mudança, no mesmo lote.");
export type EventoHistorico = z.infer<typeof EventoHistorico>;

/** ligação (inclusao): Um fato que outras partes precisam ouvir: o agente, gatilhos, lembretes. Numerados em ordem: quem ouve lê a partir do número que já viu. */
export const EventoSistema = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ordem: Inteiro.describe("Número crescente, sem buracos: o cursor de quem lê"),
  tipo: TipoEvento.describe("Que fato aconteceu"),
  entidade: Entidade.describe("Em que tabela"),
  entidade_id: Id.describe("Em que registro"),
  dados: Json.DadosEvento.nullable().describe("O mínimo para quem ouve"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Um fato que outras partes precisam ouvir: o agente, gatilhos, lembretes. Numerados em ordem: quem ouve lê a partir do número que já viu.");
export type EventoSistema = z.infer<typeof EventoSistema>;

/** ligação (registro): Cada opção configurável, com valor padrão. As mudanças ficam no histórico. */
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
}).describe("Cada opção configurável, com valor padrão. As mudanças ficam no histórico.");
export type Configuracao = z.infer<typeof Configuracao>;

/** ligação (registro): Um conjunto de mudanças que espera a sua decisão, item a item. Vem do agente, de um processo ou de você, inclusive como JSON preparado por uma IA. */
export const Sugestao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  autor_id: Ref.describe("Quem preparou"),
  origem: z.enum(["agente", "processo", "usuario"]).describe("De onde veio"),
  titulo: Texto.describe("Resumo"),
  estado: z.enum(["pendente", "aprovado", "parcialmente_aprovado", "rejeitado"]).describe("Situação. Cada item é decidido por si; não existe aprovar tudo"),
  decidida_em: DataHora.nullable().describe("Quando você decidiu"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um conjunto de mudanças que espera a sua decisão, item a item. Vem do agente, de um processo ou de você, inclusive como JSON preparado por uma IA.");
export type Sugestao = z.infer<typeof Sugestao>;

/** ligação (registro): Uma mudança dentro da sugestão: uma operação do mesmo catálogo da API e do MCP. */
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

/** ligação (registro): Uma regra fixa de aviso, avaliada pelo Cron. */
export const RegraLembrete = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome exibido"),
  tipo: z.enum(["antes_do_prazo", "antes_do_campo_data", "horario_fixo", "atraso", "prazo_em_risco", "evento", "sem_atividade", "pontos_em_aberto"]).describe("Como dispara. O campo de data pode ser de qualquer tabela de esquema"),
  parametros: Json.ParametrosLembrete.describe("Antecedência, horário, a que se aplica"),
  canais: Json.CanaisAviso.nullable().describe("Só estes canais; vazio = todos os canais ligados"),
  ativa: Booleano.describe("Desligada, não avisa"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma regra fixa de aviso, avaliada pelo Cron.");
export type RegraLembrete = z.infer<typeof RegraLembrete>;

/** ligação (registro): Cada aviso enviado. A chave única impede avisar duas vezes a mesma coisa. */
export const Notificacao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  regra_id: Ref.describe("A regra que gerou"),
  entidade: Entidade.nullable().describe("Sobre que tabela; vazio em avisos gerais, como a agenda do dia"),
  entidade_id: Id.nullable().describe("Sobre que registro"),
  canal: Lista.describe("Por onde foi: o aviso sai uma vez e cada canal ligado recebe a sua cópia"),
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

/** ligação (registro): Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum. */
export const Setor = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  ativo: Booleano.describe("Desativado, sai das listas"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Os setores da empresa, que ela mesma cria, renomeia e desativa. A instalação nova começa sem nenhum.");
export type Setor = z.infer<typeof Setor>;

/** ligação (registro): Pasta com SKILL.md no repositório, cadastrada no sistema. */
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
}).describe("Pasta com SKILL.md no repositório, cadastrada no sistema.");
export type Skill = z.infer<typeof Skill>;

/** ligação (registro): Uma etapa guardada na biblioteca, para usar em mais de um processo. Opcional: a etapa também pode existir só dentro do processo. */
export const ModeloEtapa = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  situacao: z.enum(["ativo", "arquivado"]).describe("Arquivado não aparece para novos processos"),
  versao_atual: Inteiro.describe("A versão que vale para o que é novo"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma etapa guardada na biblioteca, para usar em mais de um processo. Opcional: a etapa também pode existir só dentro do processo.");
export type ModeloEtapa = z.infer<typeof ModeloEtapa>;

/** ligação (inclusao): Uma versão da etapa da biblioteca, guardada sem mudar. */
export const VersaoModeloEtapa = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  numero: Inteiro.describe("Número da versão"),
  publicada_em: DataHora.describe("Quando foi publicada"),
  nota_mudanca: TextoLongo.nullable().describe("O que mudou"),
  modelo_id: Ref.describe("A etapa"),
  definicao: Json.Etapa.describe("A peça inteira: quem faz, o que recebe, como fazer, modelo de IA, conexões, funções e o que entrega"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Uma versão da etapa da biblioteca, guardada sem mudar.");
export type VersaoModeloEtapa = z.infer<typeof VersaoModeloEtapa>;

/** ligação (registro): A identidade de um molde de processo. */
export const ModeloProcesso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  descricao: TextoLongo.nullable().describe("Descrição"),
  situacao: z.enum(["ativo", "arquivado"]).describe("Situação"),
  versao_atual: Inteiro.describe("A versão que vale para o que é novo"),
  setor_id: Ref.nullable().describe("O setor a que o processo pertence"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A identidade de um molde de processo.");
export type ModeloProcesso = z.infer<typeof ModeloProcesso>;

/** ligação (inclusao): Uma versão do processo, guardada sem mudar. O processo em uso fica na versão com que nasceu. */
export const VersaoModeloProcesso = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  modelo_id: Ref.describe("O modelo"),
  numero: Inteiro.describe("Número da versão"),
  publicada_em: DataHora.describe("Quando foi publicada"),
  nota_mudanca: TextoLongo.nullable().describe("O que mudou"),
  definicao: Json.Processo.describe("A peça inteira: o que recebe, etapas, entrega, resultados e agendamento padrão"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Uma versão do processo, guardada sem mudar. O processo em uso fica na versão com que nasceu.");
export type VersaoModeloProcesso = z.infer<typeof VersaoModeloProcesso>;

/** ligação (ligacao): Cópia de consulta das etapas de cada versão, uma linha por etapa ou ponto. Serve para saber que processos usam uma etapa da biblioteca. */
export const VersaoProcessoSequencia = z.object({
  versao_modelo_processo_id: Ref.describe("A versão do processo"),
  ordem: Inteiro.describe("Posição"),
  tipo: z.enum(["etapa", "ponto"]).describe("Etapa ou ponto de ancoragem"),
  apelido: Texto.describe("O nome curto dentro do processo"),
  modelo_etapa_id: Ref.nullable().describe("Quando a etapa vem da biblioteca"),
}).describe("Cópia de consulta das etapas de cada versão, uma linha por etapa ou ponto. Serve para saber que processos usam uma etapa da biblioteca.");
export type VersaoProcessoSequencia = z.infer<typeof VersaoProcessoSequencia>;

/** ligação (registro): O mapa que liga processos. O conteúdo fica nas versões. */
export const Bloco = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  descricao: TextoLongo.nullable().describe("Para que serve"),
  setor_id: Ref.nullable().describe("Setor"),
  situacao: z.enum(["ativo", "arquivado"]).describe("Arquivado não começa mais"),
  versao_atual: Inteiro.describe("A versão que vale para o que é novo"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O mapa que liga processos. O conteúdo fica nas versões.");
export type Bloco = z.infer<typeof Bloco>;

/** ligação (inclusao): Uma versão do bloco, guardada sem mudar. */
export const VersaoBloco = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  bloco_id: Ref.describe("O bloco"),
  numero: Inteiro.describe("Número da versão"),
  definicao: Json.Bloco.describe("A peça inteira: o que recebe, como começa, processos, ligações e informação compartilhada"),
  publicada_em: DataHora.describe("Quando foi publicada"),
  nota_mudanca: TextoLongo.nullable().describe("O que mudou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Uma versão do bloco, guardada sem mudar.");
export type VersaoBloco = z.infer<typeof VersaoBloco>;

/** ligação (registro): Um trabalho pronto que a etapa chama com parâmetros. Pode ser consulta, código, serviço ou IA. */
export const Funcao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  faz: TextoLongo.describe("O que faz"),
  situacao: z.enum(["ativo", "arquivado"]).describe("Situação"),
  versao_atual: Inteiro.nullable().describe("A versão aprovada que vale; vazio enquanto nenhuma foi aprovada"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um trabalho pronto que a etapa chama com parâmetros. Pode ser consulta, código, serviço ou IA.");
export type Funcao = z.infer<typeof Funcao>;

/** ligação (registro): Uma versão da função, com o resultado dos testes. Só a aprovada pode ser usada. */
export const VersaoFuncao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  funcao_id: Ref.describe("A função"),
  numero: Inteiro.describe("Número da versão"),
  definicao: Json.Funcao.describe("A peça inteira: o que recebe, o que entrega, o que precisa e o que há por dentro"),
  estado: z.enum(["rascunho", "testada", "aprovada", "a_conferir"]).describe("A conferir = uma tabela que ela usa mudou"),
  teste: Json.TesteFuncao.nullable().describe("O resultado do último teste e quantos tokens a resposta ocupa"),
  testada_em: DataHora.nullable().describe("Quando foi testada"),
  aprovada_em: DataHora.nullable().describe("Quando você aprovou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma versão da função, com o resultado dos testes. Só a aprovada pode ser usada.");
export type VersaoFuncao = z.infer<typeof VersaoFuncao>;

/** ligação (ligacao): Que peça usa que peça. É o que responde: se eu desligar este esquema ou esta conexão, o que para? */
export const UsoPeca = z.object({
  dona_entidade: z.enum(["versao_modelo_etapa", "versao_modelo_processo", "versao_bloco", "versao_funcao"]).describe("A peça que usa"),
  dona_id: Id.describe("A versão dela"),
  onde: Texto.describe("Em que etapa ou lugar do bloco"),
  peca: z.enum(["etapa", "processo", "funcao", "tabela", "conexao", "skill"]).describe("O que é usado"),
  peca_nome: Texto.describe("O nome do que é usado"),
  acao: Texto.describe("A ação liberada, na tabela e na conexão"),
  opcional: Booleano.describe("Segue sem ela se não estiver disponível"),
}).describe("Que peça usa que peça. É o que responde: se eu desligar este esquema ou esta conexão, o que para?");
export type UsoPeca = z.infer<typeof UsoPeca>;

/** ligação (registro): Um acesso da empresa a um serviço de fora, ou a um agente de IA. A senha fica no cofre; aqui, só o nome dela. */
export const Conexao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  tipo: z.enum(["arquivos", "rag", "mcp", "api", "modelo", "aviso"]).describe("O que é. As tabelas da empresa não precisam de cadastro aqui"),
  servico: Texto.describe("O serviço"),
  nome_segredo: Texto.nullable().describe("O nome da senha no cofre; nunca a senha"),
  ligada: Booleano.describe("Desligada, ninguém usa"),
  estado: z.enum(["nao_testada", "funcionando", "com_problema"]).describe("O resultado do último teste"),
  testada_em: DataHora.nullable().describe("Quando foi testada"),
  problema: TextoLongo.nullable().describe("O que deu errado"),
  se_cair: z.enum(["esperar", "trocar", "passar_para_pessoa"]).describe("O que fazer quando não responde"),
  reserva_id: Ref.nullable().describe("A conexão que entra no lugar"),
  sem_limite_ate: DataHora.nullable().describe("Só no agente: acabou o limite de uso, e volta nesta hora"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um acesso da empresa a um serviço de fora, ou a um agente de IA. A senha fica no cofre; aqui, só o nome dela.");
export type Conexao = z.infer<typeof Conexao>;

/** ligação (registro): O que cada conexão sabe fazer. Uma ação nova começa bloqueada. */
export const AcaoConexao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  conexao_id: Ref.describe("A conexão"),
  nome: Texto.describe("A ação"),
  efeito: z.enum(["le", "altera", "sensivel"]).describe("Só lê, muda algo ou é sensível"),
  liberada: Booleano.describe("Só depois de você liberar"),
  aceita_repeticao: Booleano.describe("O serviço reconhece um pedido repetido; se não, o sistema não repete sozinho"),
  definicao: Json.AcaoConexao.nullable().describe("Na API: endereço, o que envia e o que volta"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O que cada conexão sabe fazer. Uma ação nova começa bloqueada.");
export type AcaoConexao = z.infer<typeof AcaoConexao>;

/** ligação (registro): Cada pedido a um serviço de fora que muda algo, é sensível ou foi barrado. As leituras ficam só contadas na execução. */
export const Chamada = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  execucao_id: Ref.nullable().describe("A execução que pediu"),
  etapa_id: Ref.describe("A etapa"),
  acao_id: Ref.nullable().describe("A ação; vazia quando ela nem existe no cadastro"),
  pedido: Texto.describe("A conexão e a ação, como foram pedidas"),
  chave_repeticao: Texto.describe("Identifica o pedido: o mesmo nunca é feito duas vezes"),
  estado: z.enum(["barrada", "esperando_voce", "enviada", "feita", "falhou", "incerta"]).describe("Incerta = saiu, mas a resposta não voltou"),
  motivo: TextoLongo.nullable().describe("Por que foi barrada ou falhou"),
  resposta: Json.Registro.nullable().describe("O que o serviço respondeu"),
  autorizada_por_id: Ref.nullable().describe("Quem autorizou, na sensível"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada pedido a um serviço de fora que muda algo, é sensível ou foi barrado. As leituras ficam só contadas na execução.");
export type Chamada = z.infer<typeof Chamada>;

/** ligação (registro): Os esquemas que existem nesta empresa e se estão ligados. */
export const EsquemaInstalado = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("Nome"),
  categoria: z.enum(["essencial", "livre"]).describe("Vem com o sistema, ou a empresa escolheu"),
  versao: Inteiro.describe("Versão instalada"),
  ligado: Booleano.describe("O botão. Desligar não apaga"),
  depende: Json.ListaApelidos.nullable().describe("Esquemas que ele precisa"),
  visoes: Json.ListaApelidos.nullable().describe("Lista, ficha, quadro, calendário, galeria"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Os esquemas que existem nesta empresa e se estão ligados.");
export type EsquemaInstalado = z.infer<typeof EsquemaInstalado>;

/** ligação (registro): Cada tabela criada por um esquema. */
export const DefinicaoTabela = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  esquema_id: Ref.describe("O esquema"),
  nome: Texto.describe("O nome no banco"),
  rotulo: Texto.describe("O nome na tela"),
  regras: Json.RegrasTabela.nullable().describe("Regras e o que não pode repetir; a travada não pode ser tirada"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada tabela criada por um esquema.");
export type DefinicaoTabela = z.infer<typeof DefinicaoTabela>;

/** ligação (registro): Cada campo de cada tabela de esquema. */
export const DefinicaoCampo = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tabela_id: Ref.describe("A tabela"),
  nome: Texto.describe("O nome no banco"),
  rotulo: Texto.describe("O nome na tela"),
  tipo: z.enum(["texto", "texto_longo", "inteiro", "decimal", "dinheiro", "sim_nao", "data", "data_hora", "opcao", "lista", "link", "arquivo", "referencia", "registro", "json"]).describe("Tipo"),
  opcoes: Json.OpcoesCampo.nullable().describe("As opções"),
  lista: Texto.nullable().describe("Na lista: de onde vêm os valores"),
  ajuda: Texto.nullable().describe("A explicação que aparece na tela"),
  aponta_para: Texto.nullable().describe("Na referência: a tabela"),
  obrigatorio: Booleano.describe("Obrigatório"),
  sigiloso: Booleano.describe("Não vai para o agente nem para consulta"),
  escondido: Booleano.describe("Tirado da tela; o dado continua guardado"),
  so_se_existir: Booleano.describe("O campo só nasce quando a tabela que ele aponta existir"),
  criado: Booleano.describe("Falso enquanto espera essa tabela"),
  ordem: Inteiro.describe("Posição"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada campo de cada tabela de esquema.");
export type DefinicaoCampo = z.infer<typeof DefinicaoCampo>;

/** ligação (registro): De que pacote veio cada peça e em que versão. */
export const PecaInstalada = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  pacote: Texto.describe("O pacote"),
  pacote_versao: Texto.describe("A versão dele"),
  peca: z.enum(["etapa", "processo", "bloco", "funcao", "conexao", "esquema"]).describe("Tipo da peça"),
  peca_nome: Texto.describe("Nome"),
  versao: Inteiro.describe("Versão instalada"),
  original: Json.PecaPacote.describe("Como a peça veio. Comparar com a de hoje mostra o que a empresa mudou"),
  pendente: Json.EscolhasPacote.nullable().describe("O que uma atualização mudou no mesmo lugar que a empresa; espera a escolha"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("De que pacote veio cada peça e em que versão.");
export type PecaInstalada = z.infer<typeof PecaInstalada>;

/** ligação (registro): Um bloco em uso, com tudo o que recebeu. O mapa e a versão de cada processo ficam congelados. */
export const BlocoAplicado = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  versao_bloco_id: Ref.describe("A versão exata"),
  congelado: Json.BlocoCongelado.describe("O mapa e a versão de cada processo na hora em que começou"),
  recebe: Json.ValoresParametros.nullable().describe("O que recebeu"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro é o trabalho"),
  estado: z.enum(["em_andamento", "concluido", "dispensado"]).describe("Situação"),
  motivo_dispensa: TextoLongo.nullable().describe("Por que foi dispensado"),
  parado_desde: DataHora.nullable().describe("Nada anda e nada espera uma pessoa: precisa de você"),
  origem: z.enum(["manual", "rotina", "gatilho", "efeito_de_etapa", "sugestao", "bloco", "centralizador"]).describe("Como nasceu; centralizador = o centralizador do assunto começou, por um item"),
  gatilho_id: Ref.nullable().describe("O gatilho"),
  evento_origem_id: Ref.nullable().describe("O evento que disparou"),
  concluido_em: DataHora.nullable().describe("Quando terminou"),
  item_id: Ref.nullable().describe("O item do centralizador que o começou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um bloco em uso, com tudo o que recebeu. O mapa e a versão de cada processo ficam congelados.");
export type BlocoAplicado = z.infer<typeof BlocoAplicado>;

/** ligação (registro): A cópia de uma versão de um processo, em uso. Pode rodar sozinha ou dentro de um bloco, e nem sempre é sobre um registro da empresa. */
export const ProcessoAplicado = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  versao_modelo_id: Ref.describe("A versão exata"),
  congelado: Json.Processo.describe("Cópia congelada do processo"),
  setor_id: Ref.nullable().describe("Setor"),
  recebe: Json.ValoresParametros.nullable().describe("O que recebeu"),
  estado: z.enum(["planejado", "em_andamento", "concluido", "dispensado"]).describe("Situação"),
  motivo_dispensa: TextoLongo.nullable().describe("Por que foi dispensado"),
  ancora: z.enum(["inicio", "entrega", "nenhuma"]).describe("Âncora"),
  origem_ancora: z.enum(["manual", "evento", "recorrencia", "registro", "bloco"]).nullable().describe("De onde vem a data; bloco = de outro processo, mais a folga"),
  direcao: z.enum(["para_frente", "para_tras"]).nullable().describe("Para a frente ou para trás"),
  tipo_prazo: z.enum(["rigido", "flexivel"]).describe("Ordena a fila e os atrasos"),
  data_ancora: Data.nullable().describe("A data de referência"),
  inicio: Data.nullable().describe("Início"),
  prazo_final: Data.nullable().describe("Prazo final"),
  prioridade: Inteiro.nullable().describe("Prioridade no backlog"),
  data_meta: Data.nullable().describe("Data-meta opcional no backlog"),
  origem: z.enum(["manual", "rotina", "gatilho", "efeito_de_etapa", "sugestao", "bloco"]).describe("Como nasceu"),
  gatilho_id: Ref.nullable().describe("O gatilho"),
  evento_origem_id: Ref.nullable().describe("O evento que disparou"),
  etapa_origem_id: Ref.nullable().describe("A etapa cujo efeito o criou"),
  registro_origem_entidade: Entidade.nullable().describe("O registro que o ancora: tabela"),
  registro_origem_id: Id.nullable().describe("O registro que o ancora"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro é o trabalho"),
  bloco_aplicado_id: Ref.nullable().describe("O bloco, quando faz parte de um"),
  lugar: Texto.nullable().describe("O lugar dele no bloco"),
  ramo: Texto.nullable().describe("Que item da lista ele cuida: 0 é o tronco; 0.3 é o terceiro item"),
  resultado: Texto.nullable().describe("Como terminou, entre os resultados do processo"),
  iniciado_em: DataHora.nullable().describe("Quando começou de verdade"),
  concluido_em: DataHora.nullable().describe("Quando terminou de verdade"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A cópia de uma versão de um processo, em uso. Pode rodar sozinha ou dentro de um bloco, e nem sempre é sobre um registro da empresa.");
export type ProcessoAplicado = z.infer<typeof ProcessoAplicado>;

/** ligação (registro): Cada ligação do bloco que já foi acionada. É o que garante que um processo nunca começa duas vezes pela mesma ligação. */
export const LigacaoAplicada = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  bloco_aplicado_id: Ref.describe("O bloco"),
  ligacao: Texto.describe("Qual ligação do mapa"),
  de_processo_id: Ref.describe("O processo que acionou"),
  para_lugar: Texto.describe("Para onde vai"),
  ramo: Texto.describe("O ramo de quem vai receber"),
  item: Inteiro.describe("A posição na lista; 0 quando não é lista"),
  estado: z.enum(["esperando_data", "esperando_outros", "cumprida", "descartada"]).describe("Situação"),
  comeca_em: Data.nullable().describe("Quando a folga termina"),
  passa: Json.ValoresParametros.nullable().describe("O que vai para o próximo"),
  processo_criado_id: Ref.nullable().describe("O processo que ela começou"),
  motivo: TextoLongo.nullable().describe("Por que foi descartada"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada ligação do bloco que já foi acionada. É o que garante que um processo nunca começa duas vezes pela mesma ligação.");
export type LigacaoAplicada = z.infer<typeof LigacaoAplicada>;

/** ligação (registro): Uma etapa em uso, dentro de um processo ou avulsa. */
export const Etapa = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_id: Ref.nullable().describe("O processo; vazio na avulsa"),
  registro_origem_entidade: Entidade.nullable().describe("De onde veio a avulsa: tabela (por exemplo, o follow-up de uma negociação)"),
  registro_origem_id: Id.nullable().describe("De onde veio a avulsa"),
  setor_id: Ref.nullable().describe("Setor, na avulsa"),
  versao_modelo_id: Ref.nullable().describe("Na avulsa: a etapa da biblioteca"),
  apelido: Texto.nullable().describe("O nome curto no processo"),
  posicao: Inteiro.nullable().describe("No processo: a ordem"),
  estado: z.enum(["bloqueada", "pronta", "esperando", "em_andamento", "concluida", "dispensada"]).describe("Situação"),
  prazo: Data.nullable().describe("Prazo"),
  inicio_previsto: Data.nullable().describe("Quando precisa começar"),
  prioridade: Inteiro.nullable().describe("Prioridade"),
  responsavel_id: Ref.nullable().describe("A pessoa responsável"),
  estimativa: Inteiro.nullable().describe("Minutos"),
  recebido: Json.ValoresEntradas.nullable().describe("O que recebeu, já com os valores"),
  entregue: Json.ValoresSaidas.nullable().describe("O que entregou"),
  reservada_por_id: Ref.nullable().describe("Quem reservou (fila do agente)"),
  reservada_ate: DataHora.nullable().describe("Até quando vale a reserva"),
  usa_skills: Booleano.describe("Usa as Skills"),
  contexto: Json.ContextoTarefa.nullable().describe("Conversa nova ou continuação, e o que incluir"),
  motivo_falha: TextoLongo.nullable().describe("A última falha"),
  motivo_reabertura: TextoLongo.nullable().describe("Quando um teste do ponto a devolveu"),
  motivo_dispensa: TextoLongo.nullable().describe("Por que foi dispensada"),
  nome: Texto.describe("O nome na tela"),
  quem: z.enum(["pessoa", "agente", "funcao"]).describe("Quem faz"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro é o trabalho"),
  modelos: Json.ModelosEtapa.nullable().describe("Só no agente: a lista de agentes e modelos, e o que fazer quando acaba o limite"),
  espera_por: z.enum(["entrada", "conexao", "esquema_desligado", "limite_de_uso", "computador", "autorizacao", "bloco", "data", "context"]).nullable().describe("O que falta para andar; data = a etapa começa dias depois da anterior; context = falta uma parte do context do assunto"),
  espera_detalhe: TextoLongo.nullable().describe("Explicação para você"),
  espera_ate: DataHora.nullable().describe("Quando tentar de novo sozinho"),
  tentativas: Inteiro.describe("Quantas vezes o agente pode tentar"),
  tentativas_usadas: Inteiro.describe("Quantas falhas já houve"),
  rodada: Inteiro.describe("Sobe quando você manda refazer"),
  concluida_em: DataHora.nullable().describe("Quando terminou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma etapa em uso, dentro de um processo ou avulsa.");
export type Etapa = z.infer<typeof Etapa>;

/** ligação (registro): O ponto de controle em uso, que trava o trecho seguinte. */
export const PontoAncoragem = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_id: Ref.describe("O processo"),
  nome: Texto.describe("Copiado do processo"),
  apelido: Texto.describe("O nome curto no processo"),
  posicao: Inteiro.describe("A ordem no processo"),
  estado: z.enum(["inativo", "aguardando_validacao", "aprovado", "reprovado", "liberado_forcado", "parado"]).describe("Situação"),
  foco: Json.ListaApelidos.nullable().describe("Etapas críticas do trecho"),
  prazo_validacao: Data.nullable().describe("Prazo para você validar"),
  tentativas: Inteiro.describe("Só as suas reprovações"),
  motivo_reprovacao: TextoLongo.nullable().describe("Última reprovação"),
  acompanhamento_testes: Json.AcompanhamentoTestes.nullable().describe("Por hook; vazio se o ponto não tem testes"),
  preparo: Json.PreparoPonto.nullable().describe("O que o agente juntou para você decidir"),
  preparado_em: DataHora.nullable().describe("Quando o preparo foi gravado"),
  liberado_por_id: Ref.nullable().describe("Você ou, num ponto com testes configurados, o sistema"),
  liberado_em: DataHora.nullable().describe("Quando foi liberado"),
  recebido: Json.ValoresEntradas.nullable().describe("O que mostra para você decidir"),
  entregue: Json.ValoresSaidas.nullable().describe("O que você decidiu e registrou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O ponto de controle em uso, que trava o trecho seguinte.");
export type PontoAncoragem = z.infer<typeof PontoAncoragem>;

/** ligação (registro): Cada conferência dentro do ponto. */
export const ItemValidacao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ponto_id: Ref.describe("O ponto"),
  texto: TextoLongo.describe("O que conferir"),
  origem: z.enum(["usuario", "externo"]).describe("Quem confere"),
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

/** ligação (inclusao): Cada vez que um hook de um ponto roda. */
export const ResultadoTeste = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ponto_id: Ref.describe("O ponto"),
  hook: Texto.describe("Nome do hook"),
  tentativa: Inteiro.describe("Número da tentativa"),
  passou: Booleano.describe("Passou"),
  motivo: TextoLongo.nullable().describe("O que falhou"),
  etapas_devolvidas: Json.ListaApelidos.describe("As etapas que voltaram"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Cada vez que um hook de um ponto roda.");
export type ResultadoTeste = z.infer<typeof ResultadoTeste>;

/** ligação (registro): Um período de trabalho do agente na fila. */
export const SessaoAgente = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  ator_id: Ref.describe("O agente"),
  ferramenta: Lista.describe("A ferramenta de IA da sessão"),
  acionada_por: z.enum(["aviso", "mensagem", "botao", "rotina"]).describe("O que acordou a sessão"),
  inicio: DataHora.describe("Início"),
  fim: DataHora.nullable().describe("Fim"),
  etapas_feitas: Inteiro.describe("Quantas etapas"),
  motivo_parada: Texto.nullable().describe("Por que parou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um período de trabalho do agente na fila.");
export type SessaoAgente = z.infer<typeof SessaoAgente>;

/** ligação (registro): Cada vez que alguém trabalha numa etapa: você, o agente ou uma função. */
export const Execucao = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  etapa_id: Ref.describe("A etapa"),
  ator_id: Ref.describe("Quem executou"),
  sessao_id: Ref.nullable().describe("A sessão do agente"),
  inicio: DataHora.describe("Início"),
  fim: DataHora.nullable().describe("Fim"),
  resultado: z.enum(["entregue", "falhou", "interrompida"]).nullable().describe("Vazio enquanto em curso"),
  recebido: Json.ValoresEntradas.nullable().describe("O que recebeu"),
  entregue: Json.ValoresSaidas.nullable().describe("O que entregou"),
  ferramenta: Lista.nullable().describe("Só quando foi o agente: a ferramenta de IA"),
  modelo: Texto.nullable().describe("O modelo usado"),
  consumo: Json.ConsumoExecucao.nullable().describe("O que a ferramenta informou de uso"),
  ferramenta_e_prompt: Json.FerramentaPrompt.nullable().describe("Ferramenta do passo e prompt usados"),
  motivo_falha: TextoLongo.nullable().describe("Por que falhou"),
  rodada: Inteiro.describe("A rodada da etapa"),
  no_lugar_de: Texto.nullable().describe("O agente ou modelo que devia ter feito, quando houve troca"),
  motivo_troca: Texto.nullable().describe("Por que trocou"),
  chamadas: Json.ResumoChamadas.nullable().describe("Funções chamadas e arquivos lidos, contados"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada vez que alguém trabalha numa etapa: você, o agente ou uma função.");
export type Execucao = z.infer<typeof Execucao>;

/** ligação (inclusao): Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste. */
export const Ajuste = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_id: Ref.nullable().describe("O processo…"),
  operacao: z.enum(["adicionar", "remover", "alterar_prazo", "alterar_tipo_prazo", "alterar_quem", "alterar_modelo", "desativar_skills", "liberar_ponto", "alterar_testes", "alterar_contexto", "alterar_tentativas", "alterar_parametro", "seguir_ligacao", "descartar_ligacao"]).describe("O que muda"),
  alvo: Texto.describe("O apelido da etapa ou do ponto, a ligação, ou o próprio processo"),
  valor: Json.ValorAjuste.nullable().describe("O novo valor"),
  justificativa: TextoLongo.describe("Por quê"),
  por_onde: z.enum(["editor", "texto", "json", "sugestao"]).describe("Como entrou"),
  bloco_aplicado_id: Ref.nullable().describe("…ou o bloco"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("Cada desvio em relação ao molde, com justificativa. Nunca muda: um ajuste desfeito é outro ajuste.");
export type Ajuste = z.infer<typeof Ajuste>;

/** ligação (registro): Cada versão de uma peça. Uma peça com 8 imagens é uma versão só. */
export const Entrega = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  processo_id: Ref.describe("O processo que a produziu"),
  bloco_aplicado_id: Ref.nullable().describe("O bloco"),
  ramo: Texto.nullable().describe("O item do bloco"),
  peca: Texto.describe("A peça dentro do bloco: o lugar onde ela nasceu"),
  versao: Inteiro.describe("1, 2, 3…"),
  itens: Json.ValoresSaidas.describe("Tudo o que a peça tem. O que não mudou vem da versão anterior"),
  situacao: z.enum(["pronta", "aprovada", "mudanca_pedida", "substituida"]).describe("Situação"),
  anterior_id: Ref.nullable().describe("A versão anterior"),
  veio_de: Json.OrigemEntrega.nullable().describe("Modelo, foto, tema"),
  decidida_por_processo_id: Ref.nullable().describe("O processo que aprovou ou pediu mudança"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada versão de uma peça. Uma peça com 8 imagens é uma versão só.");
export type Entrega = z.infer<typeof Entrega>;

/** ligação (registro): Um arquivo que mora no serviço de arquivos. O sistema guarda só o endereço e a marca de conferência. */
export const Arquivo = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  conexao_id: Ref.describe("O serviço"),
  id_externo: Texto.describe("O id lá"),
  nome: Texto.describe("Nome"),
  tipo_conteudo: Texto.nullable().describe("Imagem, PDF, vídeo"),
  tamanho: Inteiro.nullable().describe("Bytes"),
  marca: Texto.nullable().describe("A impressão digital do arquivo: se mudar, o sistema percebe"),
  conferido_em: DataHora.nullable().describe("Última conferência"),
  etapa_id: Ref.nullable().describe("A etapa que o enviou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Um arquivo que mora no serviço de arquivos. O sistema guarda só o endereço e a marca de conferência.");
export type Arquivo = z.infer<typeof Arquivo>;

/** ligação (registro): O que passa de um processo para outro que não é vizinho. Vale só enquanto o bloco anda. */
export const InformacaoCompartilhada = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  bloco_aplicado_id: Ref.describe("O bloco"),
  ramo: Texto.describe("O item do bloco: cada um tem o seu valor"),
  chave: Texto.describe("O nome"),
  valor: Json.ValorQualquer.describe("O valor, ou o endereço dele"),
  gravada_por_id: Ref.describe("O processo que gravou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O que passa de um processo para outro que não é vizinho. Vale só enquanto o bloco anda.");
export type InformacaoCompartilhada = z.infer<typeof InformacaoCompartilhada>;

/** ligação (registro): Uma correção sua que virou regra, depois que você aprovou. */
export const Aprendizado = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  texto: TextoLongo.describe("A regra, em uma frase"),
  vale_em: z.enum(["etapa", "processo", "setor", "tudo"]).describe("Até onde vale"),
  vale_nome: Texto.nullable().describe("Qual etapa, processo ou setor"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro é o trabalho"),
  estado: z.enum(["proposto", "ativo", "desligado", "recusado"]).describe("Só o ativo vai para o agente"),
  ponto_id: Ref.nullable().describe("A decisão de onde veio"),
  decidido_em: DataHora.nullable().describe("Quando você decidiu"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Uma correção sua que virou regra, depois que você aprovou.");
export type Aprendizado = z.infer<typeof Aprendizado>;

/** ligação (registro): Cada parte do context que a empresa define, com o processo dono: só ele grava essa parte, sempre depois de um ponto aprovado. */
export const MhParteContext = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  nome: Texto.describe("O nome da parte, como os processos leem: {{context.nome}}"),
  descricao: TextoLongo.nullable().describe("O que essa parte guarda"),
  modelo_processo_id: Ref.describe("O processo dono: o único que grava esta parte"),
  ativa: Booleano.describe("Desligada, ninguém grava nem lê"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada parte do context que a empresa define, com o processo dono: só ele grava essa parte, sempre depois de um ponto aprovado.");
export type MhParteContext = z.infer<typeof MhParteContext>;

/** ligação (registro): O context do assunto, só a versão atual: uma linha por parte. É o que os processos leem. */
export const MhContext = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  chave: Texto.describe("Assunto e parte juntos: a consulta vai direto à linha, pelo índice"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro: a tabela. Vazio = a própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro"),
  parte_id: Ref.describe("A parte"),
  conteudo: Json.ValorQualquer.describe("O que se sabe hoje, inteiro"),
  versao: Inteiro.describe("Sobe a cada gravação; a mesma versão está no registro de alterações"),
  gravado_por_processo_id: Ref.describe("O processo dono que gravou por último"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O context do assunto, só a versão atual: uma linha por parte. É o que os processos leem.");
export type MhContext = z.infer<typeof MhContext>;

/** ligação (inclusao): O registro de alterações do context: só cresce. Cada linha traz o texto novo completo da parte, o porquê, de onde veio e quem aprovou. A versão de uma data sai daqui. */
export const MhContextRegistro = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  chave: Texto.describe("Assunto e parte, como em mh_context"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro: a tabela. Vazio = a própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro"),
  parte_id: Ref.describe("A parte"),
  versao: Inteiro.describe("A versão que nasceu aqui"),
  conteudo: Json.ValorQualquer.describe("O texto novo completo, e não só a diferença"),
  motivo: TextoLongo.describe("Por que mudou"),
  processo_id: Ref.describe("O processo dono que gravou"),
  ponto_id: Ref.describe("O ponto aprovado que liberou a gravação"),
  aprovado_por_id: Ref.describe("Quem aprovou o ponto"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
}).describe("O registro de alterações do context: só cresce. Cada linha traz o texto novo completo da parte, o porquê, de onde veio e quem aprovou. A versão de uma data sai daqui.");
export type MhContextRegistro = z.infer<typeof MhContextRegistro>;

/** ligação (registro): O centralizador de um assunto: um por assunto. Junta os itens de trabalho, os fatos gravados e o fechamento. */
export const MhCentralizador = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  chave: Texto.describe("O assunto: tabela e registro; para a própria empresa, a palavra empresa"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro: a tabela. Vazio = a própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro"),
  nome: Texto.describe("Como aparece no painel"),
  de_fora: Booleano.describe("O trabalho é para alguém de fora da empresa: os itens dele vêm antes dos internos na fila"),
  fechado_em: DataHora.nullable().describe("Todos os itens terminaram e a conferência de fechamento passou. Um item novo reabre"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O centralizador de um assunto: um por assunto. Junta os itens de trabalho, os fatos gravados e o fechamento.");
export type MhCentralizador = z.infer<typeof MhCentralizador>;

/** ligação (registro): Cada item de trabalho de um assunto: que bloco, em que situação, o que recebeu, o que entregou e os prazos. É a tabela de estado do centralizador e o painel. */
export const MhItem = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  centralizador_id: Ref.describe("O centralizador"),
  bloco_id: Ref.describe("O tipo de bloco que faz o trabalho"),
  chave: Texto.describe("Separa itens do mesmo bloco no mesmo assunto, um por item de lista; vazio no item único"),
  pedido_entidade: Entidade.nullable().describe("O registro que pediu o trabalho, por exemplo um acordo fechado num esquema da empresa: a tabela. Os itens de um mesmo pedido formam o fluxo dele. Vazio = trabalho do assunto, sem pedido"),
  pedido_id: Id.nullable().describe("O registro que pediu o trabalho"),
  periodo: Periodo.nullable().describe("Num serviço que se repete, o período deste item (2027-02). Vazio = o item é feito uma vez só"),
  chave_unica: Texto.describe("Pedido, bloco, período e chave juntos: o mesmo item nunca entra duas vezes no mesmo pedido e no mesmo período"),
  situacao: z.enum(["aguardando", "liberado", "em_andamento", "concluido", "dispensado"]).describe("aguardando = falta um fato ou a data; liberado = pode começar; atrasado e em risco são calculados"),
  motivo_dispensa: TextoLongo.nullable().describe("Por que foi dispensado"),
  origem: z.enum(["receita", "bloco", "pessoa", "outro_assunto", "rotina"]).describe("Quem pôs o item na lista"),
  receita: Texto.nullable().describe("A receita, quando veio dela"),
  recebe: Json.ValoresParametros.nullable().describe("O que o item recebeu ao entrar"),
  entregue: Json.ValoresSaidas.nullable().describe("O que o bloco entregou"),
  prazo_final: Data.nullable().describe("O prazo dado a este item"),
  prazo_calculado: Data.nullable().describe("O prazo que sai de trás para a frente, pela corrente de fatos e pelo tempo estimado de cada bloco"),
  prioridade: Inteiro.nullable().describe("Desempata a fila, depois da folga"),
  item_pai_id: Ref.nullable().describe("O item que pediu este, no mesmo assunto ou em outro"),
  devolve: Texto.nullable().describe("O fato que este item grava no item pai quando termina"),
  bloco_aplicado_id: Ref.nullable().describe("O bloco em uso que faz o trabalho"),
  iniciado_em: DataHora.nullable().describe("Quando o bloco começou"),
  concluido_em: DataHora.nullable().describe("Quando o bloco terminou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada item de trabalho de um assunto: que bloco, em que situação, o que recebeu, o que entregou e os prazos. É a tabela de estado do centralizador e o painel.");
export type MhItem = z.infer<typeof MhItem>;

/** ligação (registro): Cada fato do assunto (a marca, nas conversas): o que um bloco gravou ao terminar, como identidade aprovada. As regras precisa de e começa quando leem os fatos. Valem para todos os pedidos do assunto; com item, o fato vale só para aquele item. */
export const MhFato = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  chave: Texto.describe("Assunto, item, período e nome: o mesmo fato uma vez só"),
  centralizador_id: Ref.describe("O centralizador"),
  item_id: Ref.nullable().describe("Só para este item; vazio = vale para o assunto inteiro"),
  periodo: Periodo.nullable().describe("Gravada por um item de um período: vale só para aquele período. Vazio = vale sempre"),
  nome: Texto.describe("O nome do fato, como os blocos declaram"),
  valor: Json.ValorQualquer.nullable().describe("O que veio junto, como o que o bloco entregou"),
  gravado_por_item_id: Ref.nullable().describe("O item que gravou"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada fato do assunto (a marca, nas conversas): o que um bloco gravou ao terminar, como identidade aprovada. As regras precisa de e começa quando leem os fatos. Valem para todos os pedidos do assunto; com item, o fato vale só para aquele item.");
export type MhFato = z.infer<typeof MhFato>;

/** ligação (registro): A receita de cada serviço: uma linha por bloco. Ao aplicar a receita num pedido, o motor grava os itens que ainda faltam; o bloco cujo fato o assunto já tem fica como já atendido, a não ser que o pedido peça para refazer. Num serviço que se repete, os blocos por período nascem de novo a cada período. Serviço novo é receita nova. */
export const MhReceita = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  receita: Texto.describe("O nome da receita"),
  bloco_id: Ref.describe("Um bloco que a receita pede"),
  por_periodo: Booleano.describe("Falso: o bloco é feito uma vez no pedido. Verdadeiro: um a cada período, enquanto a rotina do pedido estiver ligada"),
  prazo: Json.PrazoDoPeriodo.nullable().describe("Só no bloco por período: o prazo de cada item, contado do período, como o último dia do mês para as métricas"),
  ativa: Booleano.describe("Desligada, a linha não grava item"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A receita de cada serviço: uma linha por bloco. Ao aplicar a receita num pedido, o motor grava os itens que ainda faltam; o bloco cujo fato o assunto já tem fica como já atendido, a não ser que o pedido peça para refazer. Num serviço que se repete, os blocos por período nascem de novo a cada período. Serviço novo é receita nova.");
export type MhReceita = z.infer<typeof MhReceita>;

/** ligação (registro): A regra: quando acontecer tal coisa, comece tal processo ou bloco. */
export const GatilhoEvento = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  tipo_evento: TipoEvento.describe("O evento ouvido"),
  filtro: Json.FiltroGatilho.nullable().describe("Condições"),
  modelo_processo_id: Ref.nullable().describe("Começa um processo…"),
  preenchimento: Json.PreenchimentoGatilho.describe("De onde vem cada coisa que ele recebe"),
  ativo: Booleano.describe("Desligado, não dispara"),
  bloco_id: Ref.nullable().describe("…ou um bloco"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("A regra: quando acontecer tal coisa, comece tal processo ou bloco.");
export type GatilhoEvento = z.infer<typeof GatilhoEvento>;

/** ligação (registro): O trabalho que se repete. */
export const Rotina = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  modelo_processo_id: Ref.nullable().describe("Um processo…"),
  modelo_etapa_id: Ref.nullable().describe("…uma etapa avulsa…"),
  setor_id: Ref.nullable().describe("Setor"),
  recebe: Json.ValoresParametros.nullable().describe("O que cada vez recebe"),
  recorrencia: Json.RegraRecorrencia.describe("A regra"),
  inicio: Data.describe("Início"),
  fim: Data.nullable().describe("Fim"),
  ativa: Booleano.describe("Desligada, não gera"),
  bloco_id: Ref.nullable().describe("…ou um bloco"),
  assunto_entidade: Entidade.nullable().describe("Sobre que registro é o trabalho: a tabela. Vazio = da própria empresa"),
  assunto_id: Id.nullable().describe("Sobre que registro é o trabalho"),
  pelo_centralizador: Booleano.describe("Em vez de começar o bloco, põe um item no centralizador do assunto, com o prazo do período. Com receita, é sempre assim"),
  receita: Texto.nullable().describe("…ou os blocos por período de uma receita, no pedido abaixo: a cada período, antes de ele começar, nascem os itens dele"),
  pedido_entidade: Entidade.nullable().describe("O pedido da receita: a tabela"),
  pedido_id: Id.nullable().describe("O pedido da receita"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("O trabalho que se repete.");
export type Rotina = z.infer<typeof Rotina>;

/** ligação (registro): Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica. */
export const Ocorrencia = z.object({
  id: Id.describe("Identificador (UUIDv7)"),
  rotina_id: Ref.describe("A rotina"),
  periodo: Periodo.describe("O período"),
  processo_id: Ref.nullable().describe("O processo gerado…"),
  etapa_id: Ref.nullable().describe("…a etapa avulsa…"),
  bloco_aplicado_id: Ref.nullable().describe("…o bloco gerado…"),
  item_id: Ref.nullable().describe("…ou o item posto no centralizador (com receita, o primeiro item do período)"),
  criado_em: DataHora.describe("Quando foi criado"),
  criado_por_id: Ref.describe("Quem criou"),
  alterado_em: DataHora.nullable().describe("Última alteração"),
  alterado_por_id: Ref.nullable().describe("Quem alterou por último"),
  excluido_em: DataHora.nullable().describe("Exclusão lógica: preenchido, o registro some das telas e das consultas"),
  versao_registro: Inteiro.describe("Sobe 1 a cada alteração. Quem grava confere a versão que leu; se mudou, a gravação não passa por cima (L-06)"),
}).describe("Cada vez que a rotina gerou trabalho. Rotina + período é único: nunca duplica.");
export type Ocorrencia = z.infer<typeof Ocorrencia>;

/** Todas as tabelas, pelo nome no banco. Serve para validar um registro qualquer (histórico, importação, entrada por JSON). */
export const TABELAS = {
  ator: Ator,
  credencial_acesso: CredencialAcesso,
  evento_historico: EventoHistorico,
  evento_sistema: EventoSistema,
  configuracao: Configuracao,
  sugestao: Sugestao,
  item_sugestao: ItemSugestao,
  regra_lembrete: RegraLembrete,
  notificacao: Notificacao,
  setor: Setor,
  skill: Skill,
  modelo_etapa: ModeloEtapa,
  versao_modelo_etapa: VersaoModeloEtapa,
  modelo_processo: ModeloProcesso,
  versao_modelo_processo: VersaoModeloProcesso,
  versao_processo_sequencia: VersaoProcessoSequencia,
  bloco: Bloco,
  versao_bloco: VersaoBloco,
  funcao: Funcao,
  versao_funcao: VersaoFuncao,
  uso_peca: UsoPeca,
  conexao: Conexao,
  acao_conexao: AcaoConexao,
  chamada: Chamada,
  esquema_instalado: EsquemaInstalado,
  definicao_tabela: DefinicaoTabela,
  definicao_campo: DefinicaoCampo,
  peca_instalada: PecaInstalada,
  bloco_aplicado: BlocoAplicado,
  processo_aplicado: ProcessoAplicado,
  ligacao_aplicada: LigacaoAplicada,
  etapa: Etapa,
  ponto_ancoragem: PontoAncoragem,
  item_validacao: ItemValidacao,
  resultado_teste: ResultadoTeste,
  sessao_agente: SessaoAgente,
  execucao: Execucao,
  ajuste: Ajuste,
  entrega: Entrega,
  arquivo: Arquivo,
  informacao_compartilhada: InformacaoCompartilhada,
  aprendizado: Aprendizado,
  mh_parte_context: MhParteContext,
  mh_context: MhContext,
  mh_context_registro: MhContextRegistro,
  mh_centralizador: MhCentralizador,
  mh_item: MhItem,
  mh_fato: MhFato,
  mh_receita: MhReceita,
  gatilho_evento: GatilhoEvento,
  rotina: Rotina,
  ocorrencia: Ocorrencia,
} as const;

/** O que as operações de cadastro precisam de cada tabela (CONTRATOS.md §7): o tipo, as colunas com valor padrão (opcionais ao
 * criar), as tabelas que ela compõe (sai junto na exclusão, L-08), para onde cada coluna aponta e as regras "exatamente um" (A-8). */
export const META: Record<string, { tipo: string; padrao: readonly string[]; compoe: readonly string[]; refs: Readonly<Record<string, string>>;
  exatamente_um: readonly (readonly [string, readonly string[]])[] }> = {
  ator: { tipo: "registro", padrao: ["ativo"], compoe: [], refs: {}, exatamente_um: [] },
  credencial_acesso: { tipo: "registro", padrao: [], compoe: [], refs: {"ator_id": "ator"}, exatamente_um: [] },
  evento_historico: { tipo: "historico", padrao: [], compoe: [], refs: {"ator_id": "ator", "sugestao_id": "sugestao", "execucao_id": "execucao"}, exatamente_um: [] },
  evento_sistema: { tipo: "inclusao", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  configuracao: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  sugestao: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"autor_id": "ator"}, exatamente_um: [] },
  item_sugestao: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"sugestao_id": "sugestao"}, exatamente_um: [] },
  regra_lembrete: { tipo: "registro", padrao: ["ativa"], compoe: [], refs: {}, exatamente_um: [] },
  notificacao: { tipo: "registro", padrao: ["situacao_envio"], compoe: [], refs: {"regra_id": "regra_lembrete"}, exatamente_um: [] },
  setor: { tipo: "registro", padrao: ["ativo"], compoe: [], refs: {}, exatamente_um: [] },
  skill: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  modelo_etapa: { tipo: "registro", padrao: ["situacao", "versao_atual"], compoe: [], refs: {}, exatamente_um: [] },
  versao_modelo_etapa: { tipo: "inclusao", padrao: [], compoe: [], refs: {"modelo_id": "modelo_etapa"}, exatamente_um: [] },
  modelo_processo: { tipo: "registro", padrao: ["situacao", "versao_atual"], compoe: [], refs: {"setor_id": "setor"}, exatamente_um: [] },
  versao_modelo_processo: { tipo: "inclusao", padrao: [], compoe: [], refs: {"modelo_id": "modelo_processo"}, exatamente_um: [] },
  versao_processo_sequencia: { tipo: "ligacao", padrao: [], compoe: [], refs: {"versao_modelo_processo_id": "versao_modelo_processo", "modelo_etapa_id": "modelo_etapa"}, exatamente_um: [] },
  bloco: { tipo: "registro", padrao: ["situacao", "versao_atual"], compoe: [], refs: {"setor_id": "setor"}, exatamente_um: [] },
  versao_bloco: { tipo: "inclusao", padrao: [], compoe: [], refs: {"bloco_id": "bloco"}, exatamente_um: [] },
  funcao: { tipo: "registro", padrao: ["situacao"], compoe: [], refs: {}, exatamente_um: [] },
  versao_funcao: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"funcao_id": "funcao"}, exatamente_um: [] },
  uso_peca: { tipo: "ligacao", padrao: ["acao", "opcional"], compoe: [], refs: {}, exatamente_um: [] },
  conexao: { tipo: "registro", padrao: ["ligada", "estado", "se_cair"], compoe: [], refs: {"reserva_id": "conexao"}, exatamente_um: [] },
  acao_conexao: { tipo: "registro", padrao: ["liberada", "aceita_repeticao"], compoe: [], refs: {"conexao_id": "conexao"}, exatamente_um: [] },
  chamada: { tipo: "registro", padrao: [], compoe: [], refs: {"execucao_id": "execucao", "etapa_id": "etapa", "acao_id": "acao_conexao", "autorizada_por_id": "ator"}, exatamente_um: [] },
  esquema_instalado: { tipo: "registro", padrao: ["versao", "ligado"], compoe: [], refs: {}, exatamente_um: [] },
  definicao_tabela: { tipo: "registro", padrao: [], compoe: [], refs: {"esquema_id": "esquema_instalado"}, exatamente_um: [] },
  definicao_campo: { tipo: "registro", padrao: ["obrigatorio", "sigiloso", "escondido", "so_se_existir", "criado"], compoe: [], refs: {"tabela_id": "definicao_tabela"}, exatamente_um: [] },
  peca_instalada: { tipo: "registro", padrao: [], compoe: [], refs: {}, exatamente_um: [] },
  bloco_aplicado: { tipo: "registro", padrao: ["estado", "origem"], compoe: [], refs: {"versao_bloco_id": "versao_bloco", "gatilho_id": "gatilho_evento", "evento_origem_id": "evento_sistema", "item_id": "mh_item"}, exatamente_um: [] },
  processo_aplicado: { tipo: "registro", padrao: ["estado", "origem"], compoe: [], refs: {"versao_modelo_id": "versao_modelo_processo", "setor_id": "setor", "gatilho_id": "gatilho_evento", "evento_origem_id": "evento_sistema", "etapa_origem_id": "etapa", "bloco_aplicado_id": "bloco_aplicado"}, exatamente_um: [] },
  ligacao_aplicada: { tipo: "registro", padrao: ["item"], compoe: [], refs: {"bloco_aplicado_id": "bloco_aplicado", "de_processo_id": "processo_aplicado", "processo_criado_id": "processo_aplicado"}, exatamente_um: [] },
  etapa: { tipo: "registro", padrao: ["estado", "usa_skills", "tentativas", "tentativas_usadas", "rodada"], compoe: [], refs: {"processo_id": "processo_aplicado", "setor_id": "setor", "versao_modelo_id": "versao_modelo_etapa", "responsavel_id": "ator", "reservada_por_id": "ator"}, exatamente_um: [] },
  ponto_ancoragem: { tipo: "registro", padrao: ["estado", "tentativas"], compoe: [], refs: {"processo_id": "processo_aplicado", "liberado_por_id": "ator"}, exatamente_um: [] },
  item_validacao: { tipo: "registro", padrao: ["origem"], compoe: [], refs: {"ponto_id": "ponto_ancoragem", "decidido_por_id": "ator"}, exatamente_um: [] },
  resultado_teste: { tipo: "inclusao", padrao: [], compoe: [], refs: {"ponto_id": "ponto_ancoragem"}, exatamente_um: [] },
  sessao_agente: { tipo: "registro", padrao: ["etapas_feitas"], compoe: [], refs: {"ator_id": "ator"}, exatamente_um: [] },
  execucao: { tipo: "registro", padrao: ["rodada"], compoe: [], refs: {"etapa_id": "etapa", "ator_id": "ator", "sessao_id": "sessao_agente"}, exatamente_um: [] },
  ajuste: { tipo: "inclusao", padrao: [], compoe: [], refs: {"processo_id": "processo_aplicado", "bloco_aplicado_id": "bloco_aplicado"}, exatamente_um: [["um processo ou um bloco", ["processo_id", "bloco_aplicado_id"]]] },
  entrega: { tipo: "registro", padrao: ["situacao"], compoe: [], refs: {"processo_id": "processo_aplicado", "bloco_aplicado_id": "bloco_aplicado", "anterior_id": "entrega", "decidida_por_processo_id": "processo_aplicado"}, exatamente_um: [] },
  arquivo: { tipo: "registro", padrao: [], compoe: [], refs: {"conexao_id": "conexao", "etapa_id": "etapa"}, exatamente_um: [] },
  informacao_compartilhada: { tipo: "registro", padrao: [], compoe: [], refs: {"bloco_aplicado_id": "bloco_aplicado", "gravada_por_id": "processo_aplicado"}, exatamente_um: [] },
  aprendizado: { tipo: "registro", padrao: ["estado"], compoe: [], refs: {"ponto_id": "ponto_ancoragem"}, exatamente_um: [] },
  mh_parte_context: { tipo: "registro", padrao: ["ativa"], compoe: [], refs: {"modelo_processo_id": "modelo_processo"}, exatamente_um: [] },
  mh_context: { tipo: "registro", padrao: ["versao"], compoe: [], refs: {"parte_id": "mh_parte_context", "gravado_por_processo_id": "processo_aplicado"}, exatamente_um: [] },
  mh_context_registro: { tipo: "inclusao", padrao: [], compoe: [], refs: {"parte_id": "mh_parte_context", "processo_id": "processo_aplicado", "ponto_id": "ponto_ancoragem", "aprovado_por_id": "ator"}, exatamente_um: [] },
  mh_centralizador: { tipo: "registro", padrao: ["de_fora"], compoe: [], refs: {}, exatamente_um: [] },
  mh_item: { tipo: "registro", padrao: ["chave", "situacao"], compoe: [], refs: {"centralizador_id": "mh_centralizador", "bloco_id": "bloco", "item_pai_id": "mh_item", "bloco_aplicado_id": "bloco_aplicado"}, exatamente_um: [] },
  mh_fato: { tipo: "registro", padrao: [], compoe: [], refs: {"centralizador_id": "mh_centralizador", "item_id": "mh_item", "gravado_por_item_id": "mh_item"}, exatamente_um: [] },
  mh_receita: { tipo: "registro", padrao: ["por_periodo", "ativa"], compoe: [], refs: {"bloco_id": "bloco"}, exatamente_um: [] },
  gatilho_evento: { tipo: "registro", padrao: ["ativo"], compoe: [], refs: {"modelo_processo_id": "modelo_processo", "bloco_id": "bloco"}, exatamente_um: [["um processo ou um bloco", ["modelo_processo_id", "bloco_id"]]] },
  rotina: { tipo: "registro", padrao: ["ativa", "pelo_centralizador"], compoe: [], refs: {"modelo_processo_id": "modelo_processo", "modelo_etapa_id": "modelo_etapa", "setor_id": "setor", "bloco_id": "bloco"}, exatamente_um: [] },
  ocorrencia: { tipo: "registro", padrao: [], compoe: [], refs: {"rotina_id": "rotina", "processo_id": "processo_aplicado", "etapa_id": "etapa", "bloco_aplicado_id": "bloco_aplicado", "item_id": "mh_item"}, exatamente_um: [] },
};

/** Cada regra, único e índice com nome do banco, com a frase dele (F-06): é assim que o erro do D1 vira uma mensagem clara. */
export const REGRAS_DO_BANCO: Record<string, { tabela: string; regra: string; colunas?: readonly string[] }> = {
  ck_ator__externo_diz_quem_representa_e_so_ele: { tabela: "ator", regra: "externo diz quem representa, e só ele" },
  ck_ator__representa_tem_tabela_e_registro_juntos: { tabela: "ator", regra: "representa tem tabela e registro juntos" },
  ck_ator__tipo_valores: { tabela: "ator", regra: "tipo só aceita: pessoa, agente, sistema, externo" },
  ck_ator__ativo_booleano: { tabela: "ator", regra: "ativo é sim ou não (0 ou 1)" },
  uq_ator__representa_entidade_representa_id: { tabela: "ator", regra: "não pode repetir: representa_entidade, representa_id", colunas: ["representa_entidade", "representa_id"] },
  uq_ator__email: { tabela: "ator", regra: "não pode repetir: email", colunas: ["email"] },
  ck_credencial_acesso__link_de_registro_aponta_para_um_ea021c: { tabela: "credencial_acesso", regra: "link de registro aponta para um registro" },
  ck_credencial_acesso__os_outros_tipos_tem_dono: { tabela: "credencial_acesso", regra: "os outros tipos têm dono" },
  ck_credencial_acesso__tipo_valores: { tabela: "credencial_acesso", regra: "tipo só aceita: token_mcp, token_programa, login_externo, link_registro" },
  ck_credencial_acesso__escopo_json: { tabela: "credencial_acesso", regra: "escopo precisa ser um JSON válido" },
  uq_credencial_acesso__segredo_hash: { tabela: "credencial_acesso", regra: "não pode repetir: segredo_hash", colunas: ["segredo_hash"] },
  ck_evento_historico__origem_valores: { tabela: "evento_historico", regra: "origem só aceita: ui, mcp, cron, evento, programa, externo" },
  ck_evento_historico__acao_valores: { tabela: "evento_historico", regra: "acao só aceita: criar, alterar, excluir" },
  ck_evento_historico__antes_json: { tabela: "evento_historico", regra: "antes precisa ser um JSON válido" },
  ck_evento_historico__depois_json: { tabela: "evento_historico", regra: "depois precisa ser um JSON válido" },
  ck_evento_historico__diferenca_json: { tabela: "evento_historico", regra: "diferenca precisa ser um JSON válido" },
  ck_evento_sistema__dados_json: { tabela: "evento_sistema", regra: "dados precisa ser um JSON válido" },
  uq_evento_sistema__ordem: { tabela: "evento_sistema", regra: "não pode repetir: ordem", colunas: ["ordem"] },
  ck_configuracao__valor_json: { tabela: "configuracao", regra: "valor precisa ser um JSON válido" },
  ck_configuracao__valor_padrao_json: { tabela: "configuracao", regra: "valor_padrao precisa ser um JSON válido" },
  uq_configuracao__grupo_chave: { tabela: "configuracao", regra: "não pode repetir: grupo, chave", colunas: ["grupo", "chave"] },
  ck_sugestao__decidida_tem_data: { tabela: "sugestao", regra: "decidida tem data" },
  ck_sugestao__origem_valores: { tabela: "sugestao", regra: "origem só aceita: agente, processo, usuario" },
  ck_sugestao__estado_valores: { tabela: "sugestao", regra: "estado só aceita: pendente, aprovado, parcialmente_aprovado, rejeitado" },
  ck_item_sugestao__aplicado_diz_o_registro: { tabela: "item_sugestao", regra: "aplicado diz o registro" },
  ck_item_sugestao__operacao_json: { tabela: "item_sugestao", regra: "operacao precisa ser um JSON válido" },
  ck_item_sugestao__estado_valores: { tabela: "item_sugestao", regra: "estado só aceita: pendente, aprovado, editado, rejeitado, aplicado" },
  uq_item_sugestao__sugestao_id_ordem: { tabela: "item_sugestao", regra: "não pode repetir: sugestao_id, ordem", colunas: ["sugestao_id", "ordem"] },
  ck_regra_lembrete__tipo_valores: { tabela: "regra_lembrete", regra: "tipo só aceita: antes_do_prazo, antes_do_campo_data, horario_fixo, atraso, prazo_em_risco, evento, sem_atividade, pontos_em_aberto" },
  ck_regra_lembrete__parametros_json: { tabela: "regra_lembrete", regra: "parametros precisa ser um JSON válido" },
  ck_regra_lembrete__canais_json: { tabela: "regra_lembrete", regra: "canais precisa ser um JSON válido" },
  ck_regra_lembrete__ativa_booleano: { tabela: "regra_lembrete", regra: "ativa é sim ou não (0 ou 1)" },
  ck_notificacao__enviada_tem_data: { tabela: "notificacao", regra: "enviada tem data" },
  ck_notificacao__situacao_envio_valores: { tabela: "notificacao", regra: "situacao_envio só aceita: pendente, enviada, falhou" },
  uq_notificacao__chave_unica: { tabela: "notificacao", regra: "não pode repetir: chave_unica", colunas: ["chave_unica"] },
  ck_setor__ativo_booleano: { tabela: "setor", regra: "ativo é sim ou não (0 ou 1)" },
  uq_setor__nome: { tabela: "setor", regra: "não pode repetir: nome", colunas: ["nome"] },
  uq_skill__nome: { tabela: "skill", regra: "não pode repetir: nome", colunas: ["nome"] },
  uq_skill__caminho_repositorio: { tabela: "skill", regra: "não pode repetir: caminho_repositorio", colunas: ["caminho_repositorio"] },
  ck_modelo_etapa__situacao_valores: { tabela: "modelo_etapa", regra: "situacao só aceita: ativo, arquivado" },
  uq_modelo_etapa__nome: { tabela: "modelo_etapa", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_versao_modelo_etapa__definicao_json: { tabela: "versao_modelo_etapa", regra: "definicao precisa ser um JSON válido" },
  uq_versao_modelo_etapa__modelo_id_numero: { tabela: "versao_modelo_etapa", regra: "não pode repetir: modelo_id, numero", colunas: ["modelo_id", "numero"] },
  ck_modelo_processo__situacao_valores: { tabela: "modelo_processo", regra: "situacao só aceita: ativo, arquivado" },
  uq_modelo_processo__nome: { tabela: "modelo_processo", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_versao_modelo_processo__definicao_json: { tabela: "versao_modelo_processo", regra: "definicao precisa ser um JSON válido" },
  uq_versao_modelo_processo__modelo_id_numero: { tabela: "versao_modelo_processo", regra: "não pode repetir: modelo_id, numero", colunas: ["modelo_id", "numero"] },
  ck_versao_processo_sequencia__ponto_nao_vem_da_biblio_66d7cc: { tabela: "versao_processo_sequencia", regra: "ponto não vem da biblioteca de etapas" },
  ck_versao_processo_sequencia__tipo_valores: { tabela: "versao_processo_sequencia", regra: "tipo só aceita: etapa, ponto" },
  pk_versao_processo_sequencia: { tabela: "versao_processo_sequencia", regra: "a ligação já existe: versao_modelo_processo_id, ordem", colunas: ["versao_modelo_processo_id", "ordem"] },
  uq_versao_processo_sequencia__versao_modelo_processo__583e80: { tabela: "versao_processo_sequencia", regra: "não pode repetir: versao_modelo_processo_id, apelido", colunas: ["versao_modelo_processo_id", "apelido"] },
  ck_bloco__situacao_valores: { tabela: "bloco", regra: "situacao só aceita: ativo, arquivado" },
  uq_bloco__nome: { tabela: "bloco", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_versao_bloco__definicao_json: { tabela: "versao_bloco", regra: "definicao precisa ser um JSON válido" },
  uq_versao_bloco__bloco_id_numero: { tabela: "versao_bloco", regra: "não pode repetir: bloco_id, numero", colunas: ["bloco_id", "numero"] },
  ck_funcao__situacao_valores: { tabela: "funcao", regra: "situacao só aceita: ativo, arquivado" },
  uq_funcao__nome: { tabela: "funcao", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_versao_funcao__aprovada_foi_testada_antes: { tabela: "versao_funcao", regra: "aprovada foi testada antes" },
  ck_versao_funcao__definicao_json: { tabela: "versao_funcao", regra: "definicao precisa ser um JSON válido" },
  ck_versao_funcao__estado_valores: { tabela: "versao_funcao", regra: "estado só aceita: rascunho, testada, aprovada, a_conferir" },
  ck_versao_funcao__teste_json: { tabela: "versao_funcao", regra: "teste precisa ser um JSON válido" },
  uq_versao_funcao__funcao_id_numero: { tabela: "versao_funcao", regra: "não pode repetir: funcao_id, numero", colunas: ["funcao_id", "numero"] },
  ck_uso_peca__dona_entidade_valores: { tabela: "uso_peca", regra: "dona_entidade só aceita: versao_modelo_etapa, versao_modelo_processo, versao_bloco, versao_funcao" },
  ck_uso_peca__peca_valores: { tabela: "uso_peca", regra: "peca só aceita: etapa, processo, funcao, tabela, conexao, skill" },
  ck_uso_peca__opcional_booleano: { tabela: "uso_peca", regra: "opcional é sim ou não (0 ou 1)" },
  pk_uso_peca: { tabela: "uso_peca", regra: "a ligação já existe: dona_entidade, dona_id, onde, peca, peca_nome, acao", colunas: ["dona_entidade", "dona_id", "onde", "peca", "peca_nome", "acao"] },
  ck_conexao__trocar_diz_por_qual: { tabela: "conexao", regra: "trocar diz por qual" },
  ck_conexao__problema_tem_motivo: { tabela: "conexao", regra: "problema tem motivo" },
  ck_conexao__a_reserva_e_outra: { tabela: "conexao", regra: "a reserva é outra" },
  ck_conexao__tipo_valores: { tabela: "conexao", regra: "tipo só aceita: arquivos, rag, mcp, api, modelo, aviso" },
  ck_conexao__ligada_booleano: { tabela: "conexao", regra: "ligada é sim ou não (0 ou 1)" },
  ck_conexao__estado_valores: { tabela: "conexao", regra: "estado só aceita: nao_testada, funcionando, com_problema" },
  ck_conexao__se_cair_valores: { tabela: "conexao", regra: "se_cair só aceita: esperar, trocar, passar_para_pessoa" },
  uq_conexao__nome: { tabela: "conexao", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_acao_conexao__efeito_valores: { tabela: "acao_conexao", regra: "efeito só aceita: le, altera, sensivel" },
  ck_acao_conexao__liberada_booleano: { tabela: "acao_conexao", regra: "liberada é sim ou não (0 ou 1)" },
  ck_acao_conexao__aceita_repeticao_booleano: { tabela: "acao_conexao", regra: "aceita_repeticao é sim ou não (0 ou 1)" },
  ck_acao_conexao__definicao_json: { tabela: "acao_conexao", regra: "definicao precisa ser um JSON válido" },
  uq_acao_conexao__conexao_id_nome: { tabela: "acao_conexao", regra: "não pode repetir: conexao_id, nome", colunas: ["conexao_id", "nome"] },
  ck_chamada__barrada_falha_e_incerta_tem_motivo: { tabela: "chamada", regra: "barrada, falha e incerta têm motivo" },
  ck_chamada__estado_valores: { tabela: "chamada", regra: "estado só aceita: barrada, esperando_voce, enviada, feita, falhou, incerta" },
  ck_chamada__resposta_json: { tabela: "chamada", regra: "resposta precisa ser um JSON válido" },
  uq_chamada__chave_repeticao: { tabela: "chamada", regra: "não pode repetir: chave_repeticao", colunas: ["chave_repeticao"] },
  ck_esquema_instalado__categoria_valores: { tabela: "esquema_instalado", regra: "categoria só aceita: essencial, livre" },
  ck_esquema_instalado__ligado_booleano: { tabela: "esquema_instalado", regra: "ligado é sim ou não (0 ou 1)" },
  ck_esquema_instalado__depende_json: { tabela: "esquema_instalado", regra: "depende precisa ser um JSON válido" },
  ck_esquema_instalado__visoes_json: { tabela: "esquema_instalado", regra: "visoes precisa ser um JSON válido" },
  uq_esquema_instalado__nome: { tabela: "esquema_instalado", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_definicao_tabela__regras_json: { tabela: "definicao_tabela", regra: "regras precisa ser um JSON válido" },
  uq_definicao_tabela__nome: { tabela: "definicao_tabela", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_definicao_campo__opcao_tem_as_opcoes: { tabela: "definicao_campo", regra: "opção tem as opções" },
  ck_definicao_campo__referencia_diz_a_tabela: { tabela: "definicao_campo", regra: "referência diz a tabela" },
  ck_definicao_campo__tipo_valores: { tabela: "definicao_campo", regra: "tipo só aceita: texto, texto_longo, inteiro, decimal, dinheiro, sim_nao, data, data_hora, opcao, lista, link, arquivo, referencia, registro, json" },
  ck_definicao_campo__opcoes_json: { tabela: "definicao_campo", regra: "opcoes precisa ser um JSON válido" },
  ck_definicao_campo__obrigatorio_booleano: { tabela: "definicao_campo", regra: "obrigatorio é sim ou não (0 ou 1)" },
  ck_definicao_campo__sigiloso_booleano: { tabela: "definicao_campo", regra: "sigiloso é sim ou não (0 ou 1)" },
  ck_definicao_campo__escondido_booleano: { tabela: "definicao_campo", regra: "escondido é sim ou não (0 ou 1)" },
  ck_definicao_campo__so_se_existir_booleano: { tabela: "definicao_campo", regra: "so_se_existir é sim ou não (0 ou 1)" },
  ck_definicao_campo__criado_booleano: { tabela: "definicao_campo", regra: "criado é sim ou não (0 ou 1)" },
  uq_definicao_campo__tabela_id_nome: { tabela: "definicao_campo", regra: "não pode repetir: tabela_id, nome", colunas: ["tabela_id", "nome"] },
  ck_peca_instalada__peca_valores: { tabela: "peca_instalada", regra: "peca só aceita: etapa, processo, bloco, funcao, conexao, esquema" },
  ck_peca_instalada__original_json: { tabela: "peca_instalada", regra: "original precisa ser um JSON válido" },
  ck_peca_instalada__pendente_json: { tabela: "peca_instalada", regra: "pendente precisa ser um JSON válido" },
  uq_peca_instalada__peca_peca_nome: { tabela: "peca_instalada", regra: "não pode repetir: peca, peca_nome", colunas: ["peca", "peca_nome"] },
  ck_bloco_aplicado__dispensado_tem_motivo: { tabela: "bloco_aplicado", regra: "dispensado tem motivo" },
  ck_bloco_aplicado__concluido_tem_data: { tabela: "bloco_aplicado", regra: "concluído tem data" },
  ck_bloco_aplicado__assunto_com_tabela_e_registro_juntos: { tabela: "bloco_aplicado", regra: "assunto com tabela e registro juntos" },
  ck_bloco_aplicado__gatilho_diz_qual_evento: { tabela: "bloco_aplicado", regra: "gatilho diz qual evento" },
  ck_bloco_aplicado__o_centralizador_diz_o_item: { tabela: "bloco_aplicado", regra: "o centralizador diz o item" },
  ck_bloco_aplicado__congelado_json: { tabela: "bloco_aplicado", regra: "congelado precisa ser um JSON válido" },
  ck_bloco_aplicado__recebe_json: { tabela: "bloco_aplicado", regra: "recebe precisa ser um JSON válido" },
  ck_bloco_aplicado__estado_valores: { tabela: "bloco_aplicado", regra: "estado só aceita: em_andamento, concluido, dispensado" },
  ck_bloco_aplicado__origem_valores: { tabela: "bloco_aplicado", regra: "origem só aceita: manual, rotina, gatilho, efeito_de_etapa, sugestao, bloco, centralizador" },
  uq_bloco_aplicado__gatilho_id_evento_origem_id: { tabela: "bloco_aplicado", regra: "não pode repetir: gatilho_id, evento_origem_id", colunas: ["gatilho_id", "evento_origem_id"] },
  uq_bloco_aplicado__item_id: { tabela: "bloco_aplicado", regra: "não pode repetir: item_id", colunas: ["item_id"] },
  ck_processo_aplicado__dispensado_tem_motivo: { tabela: "processo_aplicado", regra: "dispensado tem motivo" },
  ck_processo_aplicado__bloco_lugar_e_ramo_vem_juntos: { tabela: "processo_aplicado", regra: "bloco, lugar e ramo vêm juntos" },
  ck_processo_aplicado__origem_bloco_e_de_quem_esta_num_bloco: { tabela: "processo_aplicado", regra: "origem bloco é de quem está num bloco" },
  ck_processo_aplicado__concluido_tem_resultado_e_data: { tabela: "processo_aplicado", regra: "concluído tem resultado e data" },
  ck_processo_aplicado__sem_ancora_nao_tem_direcao_com__0d63fb: { tabela: "processo_aplicado", regra: "sem âncora não tem direção; com âncora tem" },
  ck_processo_aplicado__gatilho_diz_qual_evento: { tabela: "processo_aplicado", regra: "gatilho diz qual evento" },
  ck_processo_aplicado__efeito_de_etapa_diz_qual_etapa: { tabela: "processo_aplicado", regra: "efeito de etapa diz qual etapa" },
  ck_processo_aplicado__assunto_com_tabela_e_registro_juntos: { tabela: "processo_aplicado", regra: "assunto com tabela e registro juntos" },
  ck_processo_aplicado__congelado_json: { tabela: "processo_aplicado", regra: "congelado precisa ser um JSON válido" },
  ck_processo_aplicado__recebe_json: { tabela: "processo_aplicado", regra: "recebe precisa ser um JSON válido" },
  ck_processo_aplicado__estado_valores: { tabela: "processo_aplicado", regra: "estado só aceita: planejado, em_andamento, concluido, dispensado" },
  ck_processo_aplicado__ancora_valores: { tabela: "processo_aplicado", regra: "ancora só aceita: inicio, entrega, nenhuma" },
  ck_processo_aplicado__origem_ancora_valores: { tabela: "processo_aplicado", regra: "origem_ancora só aceita: manual, evento, recorrencia, registro, bloco" },
  ck_processo_aplicado__direcao_valores: { tabela: "processo_aplicado", regra: "direcao só aceita: para_frente, para_tras" },
  ck_processo_aplicado__tipo_prazo_valores: { tabela: "processo_aplicado", regra: "tipo_prazo só aceita: rigido, flexivel" },
  ck_processo_aplicado__origem_valores: { tabela: "processo_aplicado", regra: "origem só aceita: manual, rotina, gatilho, efeito_de_etapa, sugestao, bloco" },
  uq_processo_aplicado__gatilho_id_evento_origem_id: { tabela: "processo_aplicado", regra: "não pode repetir: gatilho_id, evento_origem_id", colunas: ["gatilho_id", "evento_origem_id"] },
  ck_ligacao_aplicada__cumprida_ou_descartada_com_motivo: { tabela: "ligacao_aplicada", regra: "cumprida ou descartada com motivo" },
  ck_ligacao_aplicada__estado_valores: { tabela: "ligacao_aplicada", regra: "estado só aceita: esperando_data, esperando_outros, cumprida, descartada" },
  ck_ligacao_aplicada__passa_json: { tabela: "ligacao_aplicada", regra: "passa precisa ser um JSON válido" },
  uq_ligacao_aplicada__de_processo_id_ligacao_item: { tabela: "ligacao_aplicada", regra: "não pode repetir: de_processo_id, ligacao, item", colunas: ["de_processo_id", "ligacao", "item"] },
  uq_ligacao_aplicada__bloco_aplicado_id_ramo: { tabela: "ligacao_aplicada", regra: "não pode repetir: bloco_aplicado_id, ramo", colunas: ["bloco_aplicado_id", "ramo"] },
  ck_etapa__dentro_de_um_processo_tem_apelido_e_posicao: { tabela: "etapa", regra: "dentro de um processo tem apelido e posição" },
  ck_etapa__avulsa_vem_da_biblioteca: { tabela: "etapa", regra: "avulsa vem da biblioteca" },
  ck_etapa__reserva_tem_quem_e_ate_quando: { tabela: "etapa", regra: "reserva tem quem e até quando" },
  ck_etapa__dispensada_tem_motivo: { tabela: "etapa", regra: "dispensada tem motivo" },
  ck_etapa__esperando_diz_o_que_falta_e_so_ela: { tabela: "etapa", regra: "esperando diz o que falta, e só ela" },
  ck_etapa__so_o_agente_tem_modelos: { tabela: "etapa", regra: "só o agente tem modelos" },
  ck_etapa__tentativas_nao_negativas: { tabela: "etapa", regra: "tentativas não negativas" },
  ck_etapa__concluida_entregou_e_tem_data: { tabela: "etapa", regra: "concluída entregou e tem data" },
  ck_etapa__assunto_com_tabela_e_registro_juntos: { tabela: "etapa", regra: "assunto com tabela e registro juntos" },
  ck_etapa__origem_com_tabela_e_registro_juntos: { tabela: "etapa", regra: "origem com tabela e registro juntos" },
  ck_etapa__estado_valores: { tabela: "etapa", regra: "estado só aceita: bloqueada, pronta, esperando, em_andamento, concluida, dispensada" },
  ck_etapa__recebido_json: { tabela: "etapa", regra: "recebido precisa ser um JSON válido" },
  ck_etapa__entregue_json: { tabela: "etapa", regra: "entregue precisa ser um JSON válido" },
  ck_etapa__usa_skills_booleano: { tabela: "etapa", regra: "usa_skills é sim ou não (0 ou 1)" },
  ck_etapa__contexto_json: { tabela: "etapa", regra: "contexto precisa ser um JSON válido" },
  ck_etapa__quem_valores: { tabela: "etapa", regra: "quem só aceita: pessoa, agente, funcao" },
  ck_etapa__modelos_json: { tabela: "etapa", regra: "modelos precisa ser um JSON válido" },
  ck_etapa__espera_por_valores: { tabela: "etapa", regra: "espera_por só aceita: entrada, conexao, esquema_desligado, limite_de_uso, computador, autorizacao, bloco, data, context" },
  uq_etapa__processo_id_apelido: { tabela: "etapa", regra: "não pode repetir: processo_id, apelido", colunas: ["processo_id", "apelido"] },
  ck_ponto_ancoragem__liberado_diz_quem_e_quando: { tabela: "ponto_ancoragem", regra: "liberado diz quem e quando" },
  ck_ponto_ancoragem__tentativas_nao_negativas: { tabela: "ponto_ancoragem", regra: "tentativas não negativas" },
  ck_ponto_ancoragem__preparo_tem_a_data: { tabela: "ponto_ancoragem", regra: "preparo tem a data" },
  ck_ponto_ancoragem__estado_valores: { tabela: "ponto_ancoragem", regra: "estado só aceita: inativo, aguardando_validacao, aprovado, reprovado, liberado_forcado, parado" },
  ck_ponto_ancoragem__foco_json: { tabela: "ponto_ancoragem", regra: "foco precisa ser um JSON válido" },
  ck_ponto_ancoragem__acompanhamento_testes_json: { tabela: "ponto_ancoragem", regra: "acompanhamento_testes precisa ser um JSON válido" },
  ck_ponto_ancoragem__preparo_json: { tabela: "ponto_ancoragem", regra: "preparo precisa ser um JSON válido" },
  ck_ponto_ancoragem__recebido_json: { tabela: "ponto_ancoragem", regra: "recebido precisa ser um JSON válido" },
  ck_ponto_ancoragem__entregue_json: { tabela: "ponto_ancoragem", regra: "entregue precisa ser um JSON válido" },
  uq_ponto_ancoragem__processo_id_apelido: { tabela: "ponto_ancoragem", regra: "não pode repetir: processo_id, apelido", colunas: ["processo_id", "apelido"] },
  ck_item_validacao__decidido_diz_quem_e_quando: { tabela: "item_validacao", regra: "decidido diz quem e quando" },
  ck_item_validacao__origem_valores: { tabela: "item_validacao", regra: "origem só aceita: usuario, externo" },
  ck_item_validacao__cumprido_booleano: { tabela: "item_validacao", regra: "cumprido é sim ou não (0 ou 1)" },
  ck_resultado_teste__falha_tem_motivo: { tabela: "resultado_teste", regra: "falha tem motivo" },
  ck_resultado_teste__passou_booleano: { tabela: "resultado_teste", regra: "passou é sim ou não (0 ou 1)" },
  ck_resultado_teste__etapas_devolvidas_json: { tabela: "resultado_teste", regra: "etapas_devolvidas precisa ser um JSON válido" },
  ck_sessao_agente__acionada_por_valores: { tabela: "sessao_agente", regra: "acionada_por só aceita: aviso, mensagem, botao, rotina" },
  ck_execucao__terminada_tem_fim: { tabela: "execucao", regra: "terminada tem fim" },
  ck_execucao__execucao_numa_sessao_do_agente_diz_a_ferramenta: { tabela: "execucao", regra: "execução numa sessão do agente diz a ferramenta" },
  ck_execucao__falha_tem_motivo: { tabela: "execucao", regra: "falha tem motivo" },
  ck_execucao__troca_tem_motivo: { tabela: "execucao", regra: "troca tem motivo" },
  ck_execucao__resultado_valores: { tabela: "execucao", regra: "resultado só aceita: entregue, falhou, interrompida" },
  ck_execucao__recebido_json: { tabela: "execucao", regra: "recebido precisa ser um JSON válido" },
  ck_execucao__entregue_json: { tabela: "execucao", regra: "entregue precisa ser um JSON válido" },
  ck_execucao__consumo_json: { tabela: "execucao", regra: "consumo precisa ser um JSON válido" },
  ck_execucao__ferramenta_e_prompt_json: { tabela: "execucao", regra: "ferramenta_e_prompt precisa ser um JSON válido" },
  ck_execucao__chamadas_json: { tabela: "execucao", regra: "chamadas precisa ser um JSON válido" },
  ck_ajuste__um_processo_ou_um_bloco: { tabela: "ajuste", regra: "um processo ou um bloco" },
  ck_ajuste__operacao_valores: { tabela: "ajuste", regra: "operacao só aceita: adicionar, remover, alterar_prazo, alterar_tipo_prazo, alterar_quem, alterar_modelo, desativar_skills, liberar_ponto, alterar_testes, alterar_contexto, alterar_tentativas, alterar_parametro, seguir_ligacao, descartar_ligacao" },
  ck_ajuste__valor_json: { tabela: "ajuste", regra: "valor precisa ser um JSON válido" },
  ck_ajuste__por_onde_valores: { tabela: "ajuste", regra: "por_onde só aceita: editor, texto, json, sugestao" },
  ck_entrega__a_primeira_nao_tem_anterior_as_outras_tem: { tabela: "entrega", regra: "a primeira não tem anterior; as outras têm" },
  ck_entrega__decidida_diz_por_qual_processo: { tabela: "entrega", regra: "decidida diz por qual processo" },
  ck_entrega__versao_comeca_em_1: { tabela: "entrega", regra: "versão começa em 1" },
  ck_entrega__itens_json: { tabela: "entrega", regra: "itens precisa ser um JSON válido" },
  ck_entrega__situacao_valores: { tabela: "entrega", regra: "situacao só aceita: pronta, aprovada, mudanca_pedida, substituida" },
  ck_entrega__veio_de_json: { tabela: "entrega", regra: "veio_de precisa ser um JSON válido" },
  uq_entrega__processo_id: { tabela: "entrega", regra: "não pode repetir: processo_id", colunas: ["processo_id"] },
  uq_entrega__bloco_aplicado_id_ramo_peca_versao: { tabela: "entrega", regra: "não pode repetir: bloco_aplicado_id, ramo, peca, versao", colunas: ["bloco_aplicado_id", "ramo", "peca", "versao"] },
  uq_arquivo__conexao_id_id_externo_marca: { tabela: "arquivo", regra: "não pode repetir: conexao_id, id_externo, marca", colunas: ["conexao_id", "id_externo", "marca"] },
  ck_informacao_compartilhada__valor_json: { tabela: "informacao_compartilhada", regra: "valor precisa ser um JSON válido" },
  uq_informacao_compartilhada__bloco_aplicado_id_ramo_chave: { tabela: "informacao_compartilhada", regra: "não pode repetir: bloco_aplicado_id, ramo, chave", colunas: ["bloco_aplicado_id", "ramo", "chave"] },
  ck_aprendizado__fora_do_geral_diz_onde_vale: { tabela: "aprendizado", regra: "fora do geral, diz onde vale" },
  ck_aprendizado__decidido_tem_data: { tabela: "aprendizado", regra: "decidido tem data" },
  ck_aprendizado__assunto_com_tabela_e_registro_juntos: { tabela: "aprendizado", regra: "assunto com tabela e registro juntos" },
  ck_aprendizado__vale_em_valores: { tabela: "aprendizado", regra: "vale_em só aceita: etapa, processo, setor, tudo" },
  ck_aprendizado__estado_valores: { tabela: "aprendizado", regra: "estado só aceita: proposto, ativo, desligado, recusado" },
  ck_mh_parte_context__ativa_booleano: { tabela: "mh_parte_context", regra: "ativa é sim ou não (0 ou 1)" },
  uq_mh_parte_context__nome: { tabela: "mh_parte_context", regra: "não pode repetir: nome", colunas: ["nome"] },
  ck_mh_context__assunto_com_tabela_e_registro_juntos: { tabela: "mh_context", regra: "assunto com tabela e registro juntos" },
  ck_mh_context__versao_comeca_em_1: { tabela: "mh_context", regra: "versão começa em 1" },
  ck_mh_context__conteudo_json: { tabela: "mh_context", regra: "conteudo precisa ser um JSON válido" },
  uq_mh_context__chave: { tabela: "mh_context", regra: "não pode repetir: chave", colunas: ["chave"] },
  ck_mh_context_registro__assunto_com_tabela_e_registro_juntos: { tabela: "mh_context_registro", regra: "assunto com tabela e registro juntos" },
  ck_mh_context_registro__versao_comeca_em_1: { tabela: "mh_context_registro", regra: "versão começa em 1" },
  ck_mh_context_registro__conteudo_json: { tabela: "mh_context_registro", regra: "conteudo precisa ser um JSON válido" },
  uq_mh_context_registro__chave_versao: { tabela: "mh_context_registro", regra: "não pode repetir: chave, versao", colunas: ["chave", "versao"] },
  ck_mh_centralizador__assunto_com_tabela_e_registro_juntos: { tabela: "mh_centralizador", regra: "assunto com tabela e registro juntos" },
  ck_mh_centralizador__de_fora_booleano: { tabela: "mh_centralizador", regra: "de_fora é sim ou não (0 ou 1)" },
  uq_mh_centralizador__chave: { tabela: "mh_centralizador", regra: "não pode repetir: chave", colunas: ["chave"] },
  ck_mh_item__dispensado_tem_motivo: { tabela: "mh_item", regra: "dispensado tem motivo" },
  ck_mh_item__em_andamento_ou_concluido_tem_o_bloco: { tabela: "mh_item", regra: "em andamento ou concluído tem o bloco" },
  ck_mh_item__concluido_tem_data: { tabela: "mh_item", regra: "concluído tem data" },
  ck_mh_item__receita_diz_qual: { tabela: "mh_item", regra: "receita diz qual" },
  ck_mh_item__devolve_so_quem_tem_pai: { tabela: "mh_item", regra: "devolve só quem tem pai" },
  ck_mh_item__pedido_com_tabela_e_registro_juntos: { tabela: "mh_item", regra: "pedido com tabela e registro juntos" },
  ck_mh_item__situacao_valores: { tabela: "mh_item", regra: "situacao só aceita: aguardando, liberado, em_andamento, concluido, dispensado" },
  ck_mh_item__origem_valores: { tabela: "mh_item", regra: "origem só aceita: receita, bloco, pessoa, outro_assunto, rotina" },
  ck_mh_item__recebe_json: { tabela: "mh_item", regra: "recebe precisa ser um JSON válido" },
  ck_mh_item__entregue_json: { tabela: "mh_item", regra: "entregue precisa ser um JSON válido" },
  uq_mh_item__chave_unica: { tabela: "mh_item", regra: "não pode repetir: chave_unica", colunas: ["chave_unica"] },
  ck_mh_fato__valor_json: { tabela: "mh_fato", regra: "valor precisa ser um JSON válido" },
  uq_mh_fato__chave: { tabela: "mh_fato", regra: "não pode repetir: chave", colunas: ["chave"] },
  ck_mh_receita__por_periodo_booleano: { tabela: "mh_receita", regra: "por_periodo é sim ou não (0 ou 1)" },
  ck_mh_receita__prazo_json: { tabela: "mh_receita", regra: "prazo precisa ser um JSON válido" },
  ck_mh_receita__ativa_booleano: { tabela: "mh_receita", regra: "ativa é sim ou não (0 ou 1)" },
  uq_mh_receita__receita_bloco_id: { tabela: "mh_receita", regra: "não pode repetir: receita, bloco_id", colunas: ["receita", "bloco_id"] },
  ck_gatilho_evento__um_processo_ou_um_bloco: { tabela: "gatilho_evento", regra: "um processo ou um bloco" },
  ck_gatilho_evento__filtro_json: { tabela: "gatilho_evento", regra: "filtro precisa ser um JSON válido" },
  ck_gatilho_evento__preenchimento_json: { tabela: "gatilho_evento", regra: "preenchimento precisa ser um JSON válido" },
  ck_gatilho_evento__ativo_booleano: { tabela: "gatilho_evento", regra: "ativo é sim ou não (0 ou 1)" },
  ck_rotina__pelo_centralizador_so_com_bloco_ou_receita: { tabela: "rotina", regra: "pelo centralizador só com bloco ou receita" },
  ck_rotina__receita_vai_pelo_centralizador: { tabela: "rotina", regra: "receita vai pelo centralizador" },
  ck_rotina__pedido_com_tabela_e_registro_juntos: { tabela: "rotina", regra: "pedido com tabela e registro juntos" },
  ck_rotina__exatamente_um_processo_etapa_bloco_ou_receita: { tabela: "rotina", regra: "exatamente um: processo, etapa, bloco ou receita" },
  ck_rotina__assunto_com_tabela_e_registro_juntos: { tabela: "rotina", regra: "assunto com tabela e registro juntos" },
  ck_rotina__recebe_json: { tabela: "rotina", regra: "recebe precisa ser um JSON válido" },
  ck_rotina__recorrencia_json: { tabela: "rotina", regra: "recorrencia precisa ser um JSON válido" },
  ck_rotina__ativa_booleano: { tabela: "rotina", regra: "ativa é sim ou não (0 ou 1)" },
  ck_rotina__pelo_centralizador_booleano: { tabela: "rotina", regra: "pelo_centralizador é sim ou não (0 ou 1)" },
  ck_ocorrencia__exatamente_um_processo_etapa_bloco_ou_item: { tabela: "ocorrencia", regra: "exatamente um: processo, etapa, bloco ou item" },
  uq_ocorrencia__rotina_id_periodo: { tabela: "ocorrencia", regra: "não pode repetir: rotina_id, periodo", colunas: ["rotina_id", "periodo"] },
  uq_ocorrencia__processo_id: { tabela: "ocorrencia", regra: "não pode repetir: processo_id", colunas: ["processo_id"] },
  uq_ocorrencia__etapa_id: { tabela: "ocorrencia", regra: "não pode repetir: etapa_id", colunas: ["etapa_id"] },
  uq_ocorrencia__bloco_aplicado_id: { tabela: "ocorrencia", regra: "não pode repetir: bloco_aplicado_id", colunas: ["bloco_aplicado_id"] },
  uq_ocorrencia__item_id: { tabela: "ocorrencia", regra: "não pode repetir: item_id", colunas: ["item_id"] },
};
