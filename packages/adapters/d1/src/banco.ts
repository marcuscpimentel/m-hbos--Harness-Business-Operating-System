// O banco do motor no D1. O SQL é escrito aqui; os nomes e os tipos das colunas vêm do esquema do Drizzle.
import { traduzirErroDoBanco } from "@mhbos/contracts";
import {
  type Banco,
  type Busca,
  type Comando,
  EditadoPorOutro,
  igual,
  JaFeito,
  type Registro,
  RegraViolada,
  SEM_HISTORICO,
  SO_DO_LOTE,
} from "@mhbos/domain";
import { getTableColumns, getTableName, is, Table } from "drizzle-orm";
import * as esquema from "./schema.ts";

/** Só o que se usa do D1. Assim o banco contado dos testes também serve. */
export type D1 = {
  prepare(sql: string): Preparado;
  batch(comandos: Preparado[]): Promise<{ results: unknown[] }[]>;
};
export type Preparado = { bind(...valores: unknown[]): Preparado };

const LIMITE = 500;
/** O D1 aceita até 2 MB por linha. O banco que roda aqui não barra, e por isso quem confere é o adaptador. */
const LINHA_MAXIMA = 2_000_000;

type Coluna = {
  notNull: boolean;
  dataType: string;
  mapToDriverValue(v: unknown): unknown;
  mapFromDriverValue(v: unknown): unknown;
};
const TABELAS = new Map<string, Record<string, Coluna>>();
for (const t of Object.values(esquema)) {
  if (is(t, Table)) TABELAS.set(getTableName(t), getTableColumns(t) as unknown as Record<string, Coluna>);
}

function colunasDe(tabela: string): Record<string, Coluna> {
  const colunas = TABELAS.get(tabela);
  if (!colunas) throw new Error(`o banco não tem a tabela ${tabela}`);
  return colunas;
}
/** O nome de uma coluna nunca entra no SQL sem existir no esquema. */
function coluna(tabela: string, nome: string): Coluna {
  const c = Object.hasOwn(colunasDe(tabela), nome) ? colunasDe(tabela)[nome] : undefined;
  if (!c) throw new Error(`${tabela} não tem a coluna ${nome}`);
  return c;
}
function paraOBanco(tabela: string, nome: string, v: unknown): unknown {
  const c = coluna(tabela, nome);
  // Num JSON obrigatório, "nenhum" é um valor, e não a falta dele.
  if (v === null || v === undefined) return v === null && c.notNull && c.dataType === "json" ? "null" : null;
  return c.mapToDriverValue(v);
}

function doBanco(tabela: string, linha: Registro): Registro {
  return Object.fromEntries(
    Object.entries(linha).map(([c, v]) => [c, v === null ? null : coluna(tabela, c).mapFromDriverValue(v)]),
  );
}

const DO_SISTEMA = ["id", "versao_registro", "criado_em", "criado_por_id"];

/** O que o banco não aceita de ninguém, nem do próprio núcleo por engano: mudança sem o histórico exato dela. */
function conferir(c: Comando): void {
  if (c.faz === "criar") {
    const h = c.historico;
    if (SO_DO_LOTE.has(c.tabela)) throw new Error(`${c.tabela} não se cria direto`);
    if (SEM_HISTORICO.has(c.tabela)) return;
    if ((c.registro.versao_registro ?? 1) !== 1) throw new Error(`${c.tabela} nasce na versão 1`);
    if (
      h?.entidade !== c.tabela ||
      h.entidade_id !== c.registro.id ||
      h.acao !== "criar" ||
      !igual(h.depois, c.registro)
    ) {
      throw new Error(`criar ${c.tabela} sem o histórico dele`);
    }
  }
  if (c.faz === "mudar") {
    const h = c.historico;
    const fixo = DO_SISTEMA.find((n) => n in c.campos);
    if (fixo) throw new Error(`${fixo} não muda por aqui`);
    const { alterado_em, alterado_por_id, ...mudou } = { ...c.campos, versao_registro: c.versao + 1 } as Registro;
    const diferenca = (h?.diferenca ?? {}) as Record<string, { antes: unknown; depois: unknown }>;
    const depois = Object.fromEntries(Object.entries(diferenca).map(([n, v]) => [n, v.depois]));
    const certo =
      h?.entidade === c.tabela &&
      h.entidade_id === c.id &&
      h.acao === (mudou.excluido_em ? "excluir" : "alterar") &&
      h.momento === alterado_em &&
      h.ator_id === alterado_por_id &&
      diferenca.versao_registro?.antes === c.versao &&
      igual(depois, mudou);
    if (!certo) throw new Error(`mudar ${c.tabela} sem o histórico dele`);
  }
}

/** A chave de um pedido só protege se ela mesma fica gravada, no histórico do próprio lote. */
function conferirChave(comandos: readonly Comando[]): void {
  const i = comandos.findIndex((c) => c.faz === "so_uma_vez");
  const chave = comandos[i];
  if (chave?.faz !== "so_uma_vez") return;
  const grava = comandos.some((c) => "historico" in c && c.historico?.correlacao === chave.correlacao);
  if (i !== 0 || !grava) throw new Error("a chave do pedido vem primeiro, e o lote tem de deixá-la no histórico");
}

const grandeDemais = (): RegraViolada =>
  new RegraViolada("grande_demais", "o conteúdo é grande demais para guardar aqui: use um arquivo e guarde o endereço");

function caber(valores: unknown[]): unknown[] {
  const letras = valores.reduce<number>((n, v) => n + (typeof v === "string" ? v.length : 8), 0);
  // Uma letra ocupa até 3 bytes. Só conta de verdade quando há chance de passar.
  if (letras * 3 > LINHA_MAXIMA) {
    const conta = new TextEncoder();
    const bytes = valores.reduce<number>((n, v) => n + (typeof v === "string" ? conta.encode(v).length : 8), 0);
    if (bytes > LINHA_MAXIMA) {
      throw grandeDemais();
    }
  }
  return valores;
}

export function criarBancoD1(db: D1): Banco {
  const inserir = (tabela: string, registro: Registro): Preparado => {
    const nomes = Object.keys(registro);
    const valores = nomes.map((c) => paraOBanco(tabela, c, registro[c]));
    return db
      .prepare(`INSERT INTO ${tabela}(${nomes.join(",")}) VALUES(${nomes.map(() => "?").join(",")})`)
      .bind(...caber(valores));
  };

  /** O histórico só entra se o registro ainda é o que foi lido. Senão, entidade_id fica vazio, o banco recusa, e o lote inteiro cai. */
  const historicoComGuarda = (tabela: string, id: string, versao: number, historico: Registro): Preparado => {
    colunasDe(tabela);
    const nomes = Object.keys(historico);
    const guarda = `(SELECT id FROM ${tabela} WHERE id=? AND versao_registro=?)`;
    const valores = nomes.flatMap((c) =>
      c === "entidade_id" ? [id, versao] : [paraOBanco("evento_historico", c, historico[c])],
    );
    return db
      .prepare(
        `INSERT INTO evento_historico(${nomes.join(",")}) VALUES(${nomes.map((c) => (c === "entidade_id" ? guarda : "?")).join(",")})`,
      )
      .bind(...caber(valores));
  };

  const preparar = (c: Comando): Preparado[] => {
    conferir(c);
    if (c.faz === "so_uma_vez") {
      // Falha de propósito, como a guarda, se a chave já está no histórico. Num lote, ninguém entra no meio.
      return [
        db
          .prepare(
            "INSERT INTO evento_historico(id,momento,ator_id,origem,entidade,entidade_id,acao) SELECT '','','','ui',NULL,'','criar' WHERE EXISTS(SELECT 1 FROM evento_historico WHERE correlacao=?)",
          )
          .bind(c.correlacao),
      ];
    }
    if (c.faz === "criar") {
      const linhas = [inserir(c.tabela, c.registro)];
      return c.historico ? [...linhas, inserir("evento_historico", c.historico)] : linhas;
    }
    if (c.faz === "avisar") {
      const nomes = Object.keys(c.aviso);
      return [
        db
          .prepare(
            `INSERT INTO evento_sistema(ordem,${nomes.join(",")}) SELECT coalesce(max(ordem),0)+1,${nomes.map(() => "?").join(",")} FROM evento_sistema`,
          )
          .bind(...caber(nomes.map((n) => paraOBanco("evento_sistema", n, c.aviso[n])))),
      ];
    }
    if (c.faz === "conferir") {
      // Só insere, e falha, quando o registro mudou. Quando está tudo certo, não grava nada.
      colunasDe(c.tabela);
      return [
        db
          .prepare(
            `INSERT INTO evento_historico(id,momento,ator_id,origem,entidade,entidade_id,acao) SELECT '','','','ui','',NULL,'alterar' WHERE NOT EXISTS(SELECT 1 FROM ${c.tabela} WHERE id=? AND versao_registro=?)`,
          )
          .bind(c.id, c.versao),
      ];
    }
    const nomes = Object.keys(c.campos);
    return [
      historicoComGuarda(c.tabela, c.id, c.versao, c.historico),
      db
        .prepare(`UPDATE ${c.tabela} SET ${nomes.map((n) => `${n}=?`).join(",")},versao_registro=? WHERE id=?`)
        .bind(...caber([...nomes.map((n) => paraOBanco(c.tabela, n, c.campos[n])), c.versao + 1, c.id])),
    ];
  };

  const montarBusca = ({ tabela, onde, ordem, limite = LIMITE }: Busca): Preparado => {
    colunasDe(tabela);
    const valores: unknown[] = [];
    const filtros = Object.entries(onde).map(([nome, v]) => {
      if (coluna(tabela, nome).dataType === "json") throw new Error(`não se busca pelo conteúdo de ${nome}`);
      if (v === undefined) throw new Error(`a busca em ${tabela} não diz o valor de ${nome}`);
      if (v === null) return `${nome} IS NULL`;
      if (Array.isArray(v)) {
        // A lista vai num valor só: o D1 aceita no máximo cem por consulta.
        valores.push(JSON.stringify(v.map((x) => paraOBanco(tabela, nome, x))));
        return `${nome} IN (SELECT value FROM json_each(?))`;
      }
      valores.push(paraOBanco(tabela, nome, v));
      return `${nome}=?`;
    });
    if (!filtros.length) throw new Error(`a busca em ${tabela} não tem filtro`);
    if (ordem) coluna(tabela, ordem.coluna);
    const emOrdem = ordem ? ` ORDER BY ${ordem.coluna}${ordem.desce ? " DESC" : ""}` : "";
    return db
      .prepare(`SELECT * FROM ${tabela} WHERE ${filtros.join(" AND ")}${emOrdem} LIMIT ?`)
      .bind(...caber([...valores, limite]));
  };

  /** Qual registro mudou: o primeiro cuja versão gravada não é a que o lote esperava. */
  async function quemMudou(comandos: readonly Comando[]): Promise<EditadoPorOutro> {
    const esperados = new Map<string, { tabela: string; id: string; versao: number }>();
    // O que nasceu neste lote não estava no banco: a guarda dele não tem como falhar.
    const nascidos = new Set(comandos.flatMap((c) => (c.faz === "criar" ? [`${c.tabela}:${c.registro.id}`] : [])));
    for (const c of comandos) {
      if ("id" in c && nascidos.has(`${c.tabela}:${c.id}`)) continue;
      if ((c.faz === "mudar" || c.faz === "conferir") && !esperados.has(`${c.tabela}:${c.id}`)) {
        esperados.set(`${c.tabela}:${c.id}`, c);
      }
    }
    const lista = [...esperados.values()];
    let lidos: { results: unknown[] }[];
    try {
      lidos = await db.batch(lista.map(({ tabela, id }) => db.prepare(`SELECT * FROM ${tabela} WHERE id=?`).bind(id)));
    } catch {
      // O conflito é certo, e nada entrou. Só não deu para ver como o registro está agora.
      return new EditadoPorOutro(lista[0]?.tabela ?? "", lista[0]?.id ?? "", undefined);
    }
    const atual = lista.map((e, i) => {
      const linha = lidos[i]?.results[0] as Registro | undefined;
      return { ...e, linha: linha ? doBanco(e.tabela, linha) : null };
    });
    const mudou = atual.find((e) => e.linha?.versao_registro !== e.versao) ?? atual[0];
    return new EditadoPorOutro(mudou?.tabela ?? "", mudou?.id ?? "", mudou?.linha ?? null);
  }

  return {
    async buscar(...buscas) {
      if (!buscas.length) return [] as never;
      const respostas = await db.batch(buscas.map(montarBusca));
      return buscas.map((b, i) => (respostas[i]?.results ?? []).map((l) => doBanco(b.tabela, l as Registro))) as never;
    },

    async gravar(comandos) {
      if (!comandos.length) return;
      conferirChave(comandos);
      try {
        await db.batch(comandos.flatMap(preparar));
      } catch (erro) {
        const mensagem = erro instanceof Error ? erro.message : String(erro);
        if (/NOT NULL constraint failed: evento_historico\.entidade_id/.test(mensagem)) throw await quemMudou(comandos);
        if (/NOT NULL constraint failed: evento_historico\.entidade\b(?!_)/.test(mensagem)) {
          throw new JaFeito(comandos.find((c) => c.faz === "so_uma_vez")?.correlacao ?? "");
        }
        // O que cabe no comando pode não caber na linha inteira, com o que já estava lá.
        if (/SQLITE_TOOBIG|too big/i.test(mensagem)) throw grandeDemais();
        // O D1 põe o código do erro no fim da mensagem. A tradução espera só a regra.
        const regra = traduzirErroDoBanco(mensagem.replace(/: SQLITE_\w+.*$/s, ""));
        if (regra) throw new RegraViolada(regra.regra ?? "", regra.mensagem);
        const repetido = /UNIQUE constraint failed: ([\w., ]+)/.exec(mensagem);
        if (repetido) throw new RegraViolada("nao_repete", `já existe um registro com o mesmo valor em ${repetido[1]}`);
        if (/FOREIGN KEY constraint failed/.test(mensagem)) {
          throw new RegraViolada("aponta_para_algo_que_existe", "um dos registros aponta para outro que não existe");
        }
        throw erro;
      }
    },
  };
}
