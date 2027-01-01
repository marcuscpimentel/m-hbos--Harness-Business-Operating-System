// O banco da Cloudflare com um contador e com quedas de propósito. Por fora, é um D1 comum: qualquer adaptador usa sem saber.

import type { D1Database, D1PreparedStatement, D1Result } from "@cloudflare/workers-types";

/** O que o D1 cobra e limita. Uma ida é uma chamada ao banco; um lote inteiro é uma ida só. */
export type Gasto = { idas: number; comandos: number; lidas: number; gravadas: number };

/** O servidor caiu. Só existe nos testes. */
export class Queda extends Error {
  constructor(quando: string) {
    super(`o servidor caiu ${quando} de gravar`);
    this.name = "Queda";
  }
}

/** Decide se cai. É perguntada antes e depois de cada lote. */
export type Cai = (quando: "antes" | "depois") => boolean;

export type BancoContado = { db: D1Database; gasto: Gasto; zerar: () => void; cair: (cai: Cai | null) => void };

/** Se o comando grava. Olha fora dos textos, dos nomes entre aspas e dos comentários, porque a gravação pode vir depois de um WITH. */
const grava = (sql: string): boolean =>
  /\b(insert|update|delete|replace\s+into|create|alter|drop)\b/i.test(
    sql.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\]|--[^\n]*|\/\*[\s\S]*?\*\//g, " "),
  );

export function contar(original: D1Database): BancoContado {
  const gasto: Gasto = { idas: 0, comandos: 0, lidas: 0, gravadas: 0 };
  let cai: Cai | null = null;
  const originais = new WeakMap<object, { real: D1PreparedStatement; muda: boolean }>();

  const somar = (r: D1Result | undefined): void => {
    gasto.lidas += r?.meta?.rows_read ?? 0;
    gasto.gravadas += r?.meta?.rows_written ?? 0;
  };
  /** O gasto entra na conta mesmo quando a resposta se perde: o banco trabalhou. */
  async function ida<T>(comandos: number, muda: boolean, fazer: () => Promise<T>, conta: (r: T) => void): Promise<T> {
    if (muda && cai?.("antes")) throw new Queda("antes");
    gasto.idas += 1;
    gasto.comandos += comandos;
    const r = await fazer();
    conta(r);
    if (muda && cai?.("depois")) throw new Queda("depois");
    return r;
  }

  const embrulhar = (sql: string, s: D1PreparedStatement): D1PreparedStatement => {
    const muda = grava(sql);
    const pelo = () => ida(1, muda, () => s.all<Record<string, unknown>>(), somar);
    const novo = {
      bind: (...valores: unknown[]) => embrulhar(sql, s.bind(...valores)),
      all: pelo,
      run: pelo,
      first: async (coluna?: string) => {
        const linha = (await pelo()).results[0];
        if (!linha) return null;
        if (coluna === undefined) return linha;
        if (!(coluna in linha)) throw new Error(`D1_COLUMN_NOTFOUND: Column not found (${coluna})`);
        return linha[coluna];
      },
      // O raw do D1 não devolve o gasto. As linhas lidas dele ficam de fora da conta; as idas, não.
      raw: (opcoes?: { columnNames: true }) =>
        ida(
          1,
          muda,
          () => (opcoes ? s.raw(opcoes) : s.raw()),
          () => {},
        ),
    } as unknown as D1PreparedStatement;
    originais.set(novo, { real: s, muda });
    return novo;
  };

  const db = {
    prepare: (sql: string) => embrulhar(sql, original.prepare(sql)),
    batch: async (comandos: D1PreparedStatement[]) => {
      const meus = comandos.map((c) => {
        const meu = originais.get(c);
        if (!meu) throw new Error("este comando não nasceu deste banco");
        return meu;
      });
      const reais = meus.map((m) => m.real);
      return ida(
        reais.length,
        meus.some((m) => m.muda),
        () => original.batch(reais),
        (r) => {
          for (const x of r) somar(x);
        },
      );
    },
    exec: () => {
      throw new Error("use prepare ou batch: o exec não grava tudo de uma vez");
    },
  } as unknown as D1Database;

  return {
    db,
    gasto,
    zerar: () => Object.assign(gasto, { idas: 0, comandos: 0, lidas: 0, gravadas: 0 }),
    cair: (nova) => {
      cai = nova;
    },
  };
}

/** Sorteio que se repete: a mesma semente dá sempre a mesma sequência. */
export function sortear(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
