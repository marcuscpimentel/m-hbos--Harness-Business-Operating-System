// A foto do banco: tudo o que o trabalho deixou gravado, sem ids e contadores, que mudam de um motor para o outro.
// O motor de prova e o sistema novo passam pela mesma foto, com o relógio no mesmo minuto. Duas fotos iguais = o mesmo trabalho feito.

export type Linha = Record<string, unknown>;
/** Lê o banco. Serve para o SQLite do gabarito e para o D1. */
export type Leitor = (sql: string) => Promise<Linha[]> | Linha[];
export type Foto = { linhas: string[]; nomes: Map<string, string> };

// Controle do registro: cada motor grava na sua ordem. Quem confere isto e o histórico é o regras.ts.
const CONTROLE = new Set(["id", "criado_em", "criado_por_id", "alterado_em", "alterado_por_id", "versao_registro"]);
const FORA = new Set(["evento_historico", "ator", "d1_migrations"]);

const texto = (v: unknown): string => String(v ?? "");

type Nomes = { has(id: string): boolean; get(id: string): string | undefined };

/** No JSON, a ordem das chaves não muda nada, e um id vira o nome do registro. */
function arrumar(v: unknown, nome: Nomes): unknown {
  if (Array.isArray(v)) return v.map((x) => arrumar(x, nome));
  // Embrulhado, o nome de um registro nunca se confunde com um texto igual a ele, nem com um objeto que já viesse assim.
  if (typeof v === "string") return nome.has(v) ? { registro: nome.get(v) } : v;
  if (v && typeof v === "object") {
    return Object.fromEntries(
      Object.entries(v)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([k, x]) => [/^'*registro$/.test(k) ? `'${k}` : k, arrumar(x, nome)]),
    );
  }
  return v;
}

/** Uma marca curta de um conteúdo grande, ou do que separa dois registros parecidos. */
function marca(conteudo: string, casas = 16): string {
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < conteudo.length; i++) {
    const c = conteudo.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${(b >>> 0).toString(16).padStart(8, "0")}${(a >>> 0).toString(16).padStart(8, "0")}`.slice(0, casas);
}

type Tabelas = Map<string, { linhas: Linha[]; json: Set<string> }>;

/**
 * Dá a cada registro um nome só dele, que não depende do id: o lugar e o ramo do processo, o apelido da etapa, o conteúdo.
 * O número no fim só aparece quando dois registros têm o mesmo nome, e aí segue a ordem em que foram criados.
 */
function darNomes(tabelas: Tabelas): Map<string, string> {
  const nome = new Map<string, string>();
  const vezes = new Map<string, number>();
  const ids = new Set([...tabelas.values()].flatMap(({ linhas }) => linhas.map((r) => r.id)));
  // Um id que ainda não tem nome não pode entrar no nome de outro: ele muda de um motor para o outro.
  const de = (v: unknown): string => nome.get(texto(v)) ?? (ids.has(v) ? "?" : texto(v));
  const comDuvida: Nomes = { has: (id) => ids.has(id), get: (id) => nome.get(id) ?? "?" };
  const conteudo = (v: unknown): string => JSON.stringify(arrumar(JSON.parse(texto(v) || "null"), comDuvida));
  /** O que começa parecido se separa pelo que recebeu e por sobre quem é. */
  const sobre = (r: Linha): string => {
    const o = `${conteudo(r.recebe)}${texto(r.assunto_entidade)}${de(r.assunto_id)}`;
    return o === "null" || o === "{}" ? "" : ` (${marca(o, 6)})`;
  };
  const por = (tabela: string, como: (r: Linha) => string): void => {
    for (const r of tabelas.get(tabela)?.linhas ?? []) {
      if (!r.id || nome.has(texto(r.id))) continue;
      const base = como(r);
      const vez = (vezes.get(`${tabela}:${base}`) ?? 0) + 1;
      vezes.set(`${tabela}:${base}`, vez);
      nome.set(texto(r.id), vez > 1 ? `${base} #${vez}` : base);
    }
  };
  // Os que têm nome próprio vêm primeiro: os outros falam deles.
  const COM_LUGAR = new Set(["etapa", "ponto_ancoragem", "processo_aplicado", "bloco_aplicado", "execucao", "entrega"]);
  for (const [t, { linhas }] of tabelas) {
    if (linhas[0] && "nome" in linhas[0] && !COM_LUGAR.has(t)) por(t, (r) => `${t} ${texto(r.nome)}`);
  }
  por(
    "versao_modelo_processo",
    (r) => `processo ${nomeDe(tabelas, "modelo_processo", r.modelo_id)} v${texto(r.numero)}`,
  );
  por("versao_modelo_etapa", (r) => `etapa ${nomeDe(tabelas, "modelo_etapa", r.modelo_id)} v${texto(r.numero)}`);
  por("versao_bloco", (r) => `bloco ${nomeDe(tabelas, "bloco", r.bloco_id)} v${texto(r.numero)}`);
  por("versao_funcao", (r) => `função ${nomeDe(tabelas, "funcao", r.funcao_id)} v${texto(r.numero)}`);
  por("bloco_aplicado", (r) => `${de(r.versao_bloco_id)}${sobre(r)}`);
  por("processo_aplicado", (r) =>
    r.bloco_aplicado_id
      ? `${de(r.bloco_aplicado_id)} / ${texto(r.lugar)} ramo ${texto(r.ramo)}${sobre(r)}`
      : `${de(r.versao_modelo_id)}${sobre(r)}`,
  );
  por("etapa", (r) =>
    r.processo_id ? `${de(r.processo_id)} / ${texto(r.apelido)}` : `etapa solta ${texto(r.nome)}${sobre(r)}`,
  );
  por("ponto_ancoragem", (r) => `${de(r.processo_id)} / ${texto(r.apelido)}`);
  por("execucao", (r) => `${de(r.etapa_id)} / execução da rodada ${texto(r.rodada)}`);
  por("entrega", (r) => `${de(r.processo_id)} / peça ${texto(r.peca)} v${texto(r.versao)}`);
  // O resto vale pelo que tem dentro: dois registros diferentes nunca ficam com o mesmo nome.
  for (const [t] of tabelas) {
    por(t, (r) => {
      const dentro = Object.entries(r).filter(([c, v]) => v !== null && !CONTROLE.has(c) && c !== "ordem");
      return `${t} ${marca(JSON.stringify(dentro.map(([c, v]) => [c, c.endsWith("_id") ? de(v) : v])), 6)}`;
    });
  }
  return nome;
}
const nomeDe = (tabelas: Tabelas, tabela: string, id: unknown): string =>
  texto(tabelas.get(tabela)?.linhas.find((r) => r.id === id)?.nome);

/** Uma linha de texto por registro, em ordem. Só entra o que está preenchido. */
export async function fotografar(ler: Leitor): Promise<Foto> {
  const tabelas: Tabelas = new Map();
  for (const { name, sql } of await ler("SELECT name, sql FROM sqlite_master WHERE type='table' ORDER BY name")) {
    const t = texto(name);
    if (t.startsWith("sqlite_") || t.startsWith("_cf_") || FORA.has(t)) continue;
    // As colunas que guardam JSON: o próprio banco diz quais são.
    const json = new Set([...texto(sql).matchAll(/json_valid\("?(\w+)"?\)/g)].map((m) => m[1] ?? ""));
    tabelas.set(t, {
      linhas: await ler(`SELECT * FROM ${t} ORDER BY ${t === "evento_sistema" ? "ordem" : "rowid"}`),
      json,
    });
  }
  const nomes = darNomes(tabelas);
  // Quem fez vale pelo papel e pelo nome. Só nas colunas de id: "agente" também é uma palavra comum em outras colunas.
  const atores = new Map<string, string>();
  const atoresMudados: string[] = [];
  const mexidos = new Set(
    (await ler("SELECT entidade_id FROM evento_historico WHERE entidade='ator'")).map((r) => r.entidade_id),
  );
  for (const r of await ler("SELECT * FROM ator ORDER BY rowid")) {
    const base = `ator ${texto(r.tipo)} ${texto(r.nome)}`;
    const iguais = [...atores.values()].filter((n) => n === base || n.startsWith(`${base} #`)).length;
    atores.set(texto(r.id), iguais ? `${base} #${iguais + 1}` : base);
    // O ator como a instalação cria não aparece na foto. O que mudou ou nasceu depois, aparece.
    const resto = Object.entries(r).filter(([c, v]) => v !== null && !CONTROLE.has(c) && !["tipo", "nome"].includes(c));
    if (r.ativo !== 1 || resto.length > 1 || mexidos.has(r.id)) {
      atoresMudados.push(
        `${atores.get(texto(r.id))} | ${resto
          .map(([c, v]) => `${c}=${JSON.stringify(v)}`)
          .sort()
          .join(" | ")}`,
      );
    }
  }
  const linhas: string[] = [...atoresMudados];
  for (const [t, { linhas: registros, json }] of tabelas) {
    const vezDoAviso = new Map<string, number>();
    for (const r of registros) {
      const valor = (c: string, v: unknown): unknown => {
        if (json.has(c)) {
          const arrumado = arrumar(JSON.parse(texto(v)), nomes);
          return c === "congelado" || c === "definicao" ? `marca ${marca(JSON.stringify(arrumado))}` : arrumado;
        }
        return c.endsWith("_id") ? (nomes.get(texto(v)) ?? atores.get(texto(v)) ?? v) : v;
      };
      const campos = Object.entries(r)
        .filter(([c, v]) => v !== null && !CONTROLE.has(c) && !(t === "evento_sistema" && c === "ordem"))
        .map(([c, v]) => `${c}=${JSON.stringify(valor(c, v))}`);
      if (t === "evento_sistema") {
        // Avisos de coisas independentes podem trocar de ordem. Os de uma mesma coisa, não.
        const vez = (vezDoAviso.get(texto(r.entidade_id)) ?? 0) + 1;
        vezDoAviso.set(texto(r.entidade_id), vez);
        campos.push(`vez=${vez}`);
      }
      const quem = nomes.get(texto(r.id)) ?? "";
      linhas.push(`${t}${!quem || quem.startsWith(`${t} `) ? "" : `: ${quem}`} | ${campos.sort().join(" | ")}`);
    }
  }
  return { linhas: linhas.sort(), nomes };
}

export type Mudanca = { saiu: string[]; entrou: string[] };

/** O que há numa foto e não há na outra. Conta as repetidas: dois avisos iguais não valem por um. */
export function comparar(antes: string[], depois: string[]): Mudanca {
  const conta = new Map<string, number>();
  for (const l of antes) conta.set(l, (conta.get(l) ?? 0) - 1);
  for (const l of depois) conta.set(l, (conta.get(l) ?? 0) + 1);
  const pegar = (sinal: 1 | -1): string[] =>
    [...conta].flatMap(([l, n]) => (n * sinal > 0 ? Array<string>(Math.abs(n)).fill(l) : [])).sort();
  return { saiu: pegar(-1), entrou: pegar(1) };
}

/** Refaz uma foto a partir das mudanças de cada passo. */
export function somar(foto: string[], mudanca: Mudanca): string[] {
  const nova = [...foto];
  for (const l of mudanca.saiu) {
    const i = nova.indexOf(l);
    if (i < 0) throw new Error(`o gabarito tira uma linha que não existe: ${l}`);
    nova.splice(i, 1);
  }
  return [...nova, ...mudanca.entrou].sort();
}
