// O que nunca pode acontecer no banco, em nenhum momento, com ou sem queda. Vale para qualquer motor.
import type { Leitor, Linha } from "./foto.ts";

const REGRAS: Record<string, string> = {
  "ligação cumprida sem o processo que ela começou":
    "SELECT 1 FROM ligacao_aplicada WHERE estado='cumprida' AND processo_criado_id IS NULL LIMIT 1",
  "processo do bloco que nenhuma ligação começou":
    "SELECT 1 FROM processo_aplicado p JOIN bloco_aplicado b ON b.id=p.bloco_aplicado_id WHERE p.lugar<>json_extract(b.congelado,'$.bloco.comeca_em') AND NOT EXISTS(SELECT 1 FROM ligacao_aplicada l WHERE l.processo_criado_id=p.id AND l.estado='cumprida' AND l.bloco_aplicado_id=p.bloco_aplicado_id AND l.para_lugar=p.lugar AND l.ramo=p.ramo) LIMIT 1",
  "bloco que começou duas vezes":
    "SELECT p.bloco_aplicado_id FROM processo_aplicado p WHERE p.bloco_aplicado_id IS NOT NULL AND NOT EXISTS(SELECT 1 FROM ligacao_aplicada l WHERE l.processo_criado_id=p.id AND l.estado='cumprida' AND l.bloco_aplicado_id=p.bloco_aplicado_id AND l.para_lugar=p.lugar AND l.ramo=p.ramo) GROUP BY p.bloco_aplicado_id HAVING count(*)>1 LIMIT 1",
  "processo concluído com etapa aberta":
    "SELECT 1 FROM processo_aplicado p JOIN etapa e ON e.processo_id=p.id WHERE p.estado='concluido' AND e.estado NOT IN('concluida','dispensada') LIMIT 1",
  "processo concluído com ponto sem decisão":
    "SELECT 1 FROM processo_aplicado p JOIN ponto_ancoragem o ON o.processo_id=p.id WHERE p.estado='concluido' AND o.excluido_em IS NULL AND o.estado NOT IN('aprovado','liberado_forcado') LIMIT 1",
  "bloco concluído com processo aberto":
    "SELECT 1 FROM bloco_aplicado b JOIN processo_aplicado p ON p.bloco_aplicado_id=b.id WHERE b.estado='concluido' AND p.estado IN('planejado','em_andamento') LIMIT 1",
  "duas etapas abertas no mesmo processo":
    "SELECT processo_id FROM etapa WHERE processo_id IS NOT NULL AND estado IN('pronta','em_andamento','esperando') GROUP BY processo_id HAVING count(*)>1 LIMIT 1",
  "etapa do agente em andamento sem reserva":
    "SELECT 1 FROM etapa WHERE estado='em_andamento' AND quem='agente' AND reservada_por_id IS NULL LIMIT 1",
  "o mesmo processo com duas versões da peça":
    "SELECT processo_id FROM entrega GROUP BY processo_id HAVING count(*)>1 LIMIT 1",
  "avisos com número repetido ou com buraco":
    "SELECT 1 FROM (SELECT count(*) n, count(DISTINCT ordem) d, min(ordem) a, max(ordem) z FROM evento_sistema) WHERE n>0 AND (d<>n OR a<>1 OR z<>n)",
  "bloco avisou que terminou antes do último processo dele":
    "SELECT 1 FROM evento_sistema b JOIN processo_aplicado p ON p.bloco_aplicado_id=b.entidade_id JOIN evento_sistema e ON e.entidade_id=p.id AND e.tipo='processo_concluido' WHERE b.tipo='bloco_concluido' AND e.ordem>b.ordem LIMIT 1",
  "aviso de etapa ou ponto fora do começo e do fim do processo":
    "SELECT 1 FROM evento_sistema p JOIN (SELECT id,processo_id FROM etapa UNION ALL SELECT id,processo_id FROM ponto_ancoragem) x ON x.processo_id=p.entidade_id JOIN evento_sistema e ON e.entidade_id=x.id WHERE (p.tipo='processo_iniciado' AND e.ordem<p.ordem) OR (p.tipo='processo_concluido' AND e.ordem>p.ordem) LIMIT 1",
  "processo avisou que começou antes do bloco dele":
    "SELECT 1 FROM evento_sistema b JOIN processo_aplicado p ON p.bloco_aplicado_id=b.entidade_id JOIN evento_sistema e ON e.entidade_id=p.id AND e.tipo='processo_iniciado' WHERE b.tipo='bloco_iniciado' AND e.ordem<b.ordem LIMIT 1",
  "ligação com um registro que não existe": "PRAGMA foreign_key_check",
};

/** Os nomes das regras quebradas. Lista vazia = tudo certo. */
export async function regrasQuebradas(ler: Leitor): Promise<string[]> {
  const quebradas: string[] = [];
  for (const [nome, sql] of Object.entries(REGRAS)) if ((await ler(sql)).length) quebradas.push(nome);
  // Toda tabela com número de versão: cada mudança tem o seu registro no histórico, nem mais, nem menos.
  const tabelas = await ler(
    "SELECT m.name FROM sqlite_master m WHERE m.type='table' AND m.sql LIKE '%versao_registro%' ORDER BY m.name",
  );
  for (const { name } of tabelas) {
    const sem = await ler(
      `SELECT 1 FROM ${name} r WHERE r.versao_registro<>(SELECT count(*) FROM evento_historico h WHERE h.entidade='${name}' AND h.entidade_id=r.id) AND '${name}'<>'ator' LIMIT 1`,
    );
    if (sem.length) quebradas.push(`mudança sem histórico em ${name}`);
  }
  return quebradas;
}

type Evento = { acao: string; antes: string | null; depois: string | null; diferenca: string | null } & Linha;
type Diferenca = Record<string, { antes: unknown; depois: unknown } | undefined>;
const SEM_HISTORICO = new Set(["evento_historico", "evento_sistema", "uso_peca", "versao_processo_sequencia"]);

/** Compara valores sem olhar a ordem das chaves, e sem confundir verdadeiro com 1. */
const mesmo = (a: unknown, b: unknown): boolean => JSON.stringify(emOrdem(a)) === JSON.stringify(emOrdem(b));
function emOrdem(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(emOrdem);
  if (!v || typeof v !== "object") return v ?? null;
  return Object.fromEntries(
    Object.entries(v)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([c, x]) => [c, emOrdem(x)]),
  );
}

/**
 * Refaz cada registro só pelo histórico e compara com o que está gravado: conteúdo, versão, ação, quem e quando.
 * Vale para o sistema novo. O motor de prova guarda um histórico resumido, e não passa aqui.
 */
export async function historicoIncompleto(ler: Leitor, atoresDaInstalacao: string[] = []): Promise<string[]> {
  const erros: string[] = [];
  const eventos = new Map<string, Evento[]>();
  for (const e of (await ler("SELECT * FROM evento_historico ORDER BY rowid")) as Evento[]) {
    const chave = `${e.entidade}:${e.entidade_id}`;
    eventos.set(chave, [...(eventos.get(chave) ?? []), e]);
  }
  for (const { name, sql } of await ler("SELECT name, sql FROM sqlite_master WHERE type='table' ORDER BY name")) {
    const t = String(name);
    if (SEM_HISTORICO.has(t) || /^(sqlite_|_cf_|d1_)/.test(t)) continue;
    const json = new Set([...String(sql).matchAll(/json_valid\("?(\w+)"?\)/g)].map((m) => m[1]));
    for (const linha of await ler(`SELECT * FROM ${t}`)) {
      const gravado = Object.fromEntries(
        Object.entries(linha).map(([c, v]) => [c, json.has(c) && v !== null ? JSON.parse(String(v)) : v]),
      );
      const dele = eventos.get(`${t}:${linha.id}`) ?? [];
      eventos.delete(`${t}:${linha.id}`);
      const daInstalacao = t === "ator" && atoresDaInstalacao.includes(String(linha.id));
      erros.push(...conferirUm(gravado, dele, json, daInstalacao).map((e) => `${t} ${linha.id}: ${e}`));
    }
  }
  return [...erros, ...[...eventos.keys()].map((k) => `${k}: histórico de um registro que não existe`)];
}

function conferirUm(gravado: Linha, eventos: Evento[], json: Set<string | undefined>, daInstalacao: boolean): string[] {
  const erros: string[] = [];
  const ler = (e: Evento): Diferenca => JSON.parse(e.diferenca ?? "{}");
  // A ordem é a das versões. A hora e a ordem de gravação podem enganar.
  const mudancas = eventos
    .filter((e) => e.acao !== "criar")
    .sort((a, b) => Number(ler(a).versao_registro?.depois) - Number(ler(b).versao_registro?.depois));
  const criacoes = eventos.filter((e) => e.acao === "criar");
  let atual: Linha;
  if (daInstalacao) {
    // Nasceu com a instalação, sem histórico: volta do que está gravado até o começo, e confere dali para a frente.
    atual = { ...gravado, versao_registro: 1, alterado_em: null, alterado_por_id: null };
    for (const m of [...mudancas].reverse()) for (const [c, v] of Object.entries(ler(m))) atual[c] = v?.antes;
  } else {
    const [criacao] = criacoes;
    if (criacoes.length !== 1 || !criacao?.depois) return ["sem a criação no histórico"];
    atual = JSON.parse(criacao.depois);
    if (criacao.ator_id !== gravado.criado_por_id || criacao.momento !== gravado.criado_em)
      erros.push("quem criou não bate");
    if ("versao_registro" in gravado && atual.versao_registro !== 1) erros.push("não nasceu na versão 1");
  }
  for (const m of mudancas) {
    const d = ler(m);
    if (!d.versao_registro) erros.push("mudança sem a versão");
    else if (d.versao_registro.depois !== Number(atual.versao_registro) + 1) erros.push("pula ou repete uma versão");
    else if (d.versao_registro.antes !== atual.versao_registro) erros.push("pula ou repete uma versão");
    if ((m.acao === "excluir") !== Boolean(d.excluido_em?.depois)) erros.push("a ação não é a que o registro mostra");
    if (m.acao === "excluir" && !mesmo(JSON.parse(m.antes ?? "null"), atual))
      erros.push("a exclusão não guardou o registro");
    for (const [c, v] of Object.entries(d)) {
      if (!(c in gravado)) erros.push(`${c} não existe no registro`);
      if (!mesmo(atual[c], v?.antes)) erros.push(`o antes de ${c} não bate`);
      atual[c] = v?.depois;
    }
    Object.assign(atual, { alterado_em: m.momento, alterado_por_id: m.ator_id });
  }
  for (const [c, v] of Object.entries(gravado)) {
    // Sim e não, no banco, são 1 e 0. Dentro de um JSON, não.
    const esperado = typeof atual[c] === "boolean" && !json.has(c) ? Number(atual[c]) : atual[c];
    if (!mesmo(v, esperado)) erros.push(`${c} não sai do histórico`);
  }
  return erros;
}
