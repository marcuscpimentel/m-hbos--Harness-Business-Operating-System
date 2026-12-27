// Lê a estrutura de um banco SQLite, para comparar dois bancos sem depender de como o SQL foi escrito.
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

type Linha = Record<string, string | number | null>;

export interface Tabela {
  colunas: string[];
  chaves: string[];
  indices: string[];
  regras: string[];
}

export function bancoDasMigracoes(pasta: string): DatabaseSync {
  const banco = new DatabaseSync(":memory:");
  for (const nome of readdirSync(pasta)
    .filter((n) => n.endsWith(".sql"))
    .sort()) {
    banco.exec(readFileSync(pasta + nome, "utf8"));
  }
  return banco;
}

/** Tira aspas, espaços e o nome da tabela antes da coluna: `ator`.`tipo` e tipo são a mesma coisa. */
function limpar(trecho: string): string {
  return trecho
    .replace(/[`"]?\w+[`"]?\.(?=[`"]?\w)/g, "")
    .replace(/[\s`"]/g, "")
    .toLowerCase();
}

function regrasDe(sql: string): string[] {
  const regras: string[] = [];
  for (const inicio of sql.matchAll(/CHECK\s*\(/gi)) {
    const comeco = inicio.index + inicio[0].length;
    let abertos = 1;
    let fim = comeco;
    while (abertos > 0 && fim < sql.length) {
      if (sql[fim] === "(") abertos++;
      if (sql[fim] === ")") abertos--;
      fim++;
    }
    regras.push(limpar(sql.slice(comeco, fim - 1)));
  }
  return regras.sort();
}

export function lerEstrutura(banco: DatabaseSync): Record<string, Tabela> {
  const consultar = (sql: string, ...valores: string[]) => banco.prepare(sql).all(...valores) as Linha[];
  const estrutura: Record<string, Tabela> = {};
  for (const { name, sql } of consultar(
    "SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  )) {
    const tabela = String(name);
    const indices = consultar("SELECT * FROM pragma_index_list(?)", tabela).filter((i) => i.origin !== "pk");
    estrutura[tabela] = {
      colunas: consultar("SELECT * FROM pragma_table_info(?)", tabela).map((c) =>
        [c.name, c.type, c.notnull || c.pk ? "obrigatória" : "", limpar(String(c.dflt_value ?? "")), c.pk].join("|"),
      ),
      chaves: consultar("SELECT * FROM pragma_foreign_key_list(?)", tabela)
        .map((k) => `${k.from}>${k.table}`)
        .sort(),
      indices: indices
        .map((i) => {
          const campos = consultar("SELECT name FROM pragma_index_info(?)", String(i.name)).map((c) => c.name);
          const criado = consultar("SELECT sql FROM sqlite_master WHERE name = ?", String(i.name))[0]?.sql;
          const parte = i.partial ? limpar(String(criado).split(/\sWHERE\s/i)[1] ?? "") : "";
          return `${i.unique ? "único" : "índice"}|${campos.join(",")}|${parte}`;
        })
        .sort(),
      regras: regrasDe(String(sql)),
    };
  }
  return estrutura;
}

export function diferencas(certo: Record<string, Tabela>, atual: Record<string, Tabela>): string[] {
  const erros: string[] = [];
  for (const nome of new Set([...Object.keys(certo), ...Object.keys(atual)])) {
    const a = certo[nome];
    const b = atual[nome];
    if (!a || !b) {
      erros.push(a ? `falta a tabela ${nome}` : `sobra a tabela ${nome}`);
      continue;
    }
    for (const parte of ["colunas", "chaves", "indices", "regras"] as const) {
      for (const x of a[parte].filter((v) => !b[parte].includes(v))) erros.push(`${nome}, ${parte}: falta ${x}`);
      for (const x of b[parte].filter((v) => !a[parte].includes(v))) erros.push(`${nome}, ${parte}: sobra ${x}`);
      if (a[parte].length !== b[parte].length) erros.push(`${nome}, ${parte}: ${a[parte].length} × ${b[parte].length}`);
    }
  }
  return erros;
}
