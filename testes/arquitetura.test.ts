import { existsSync, globSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  importacoesProibidasNoNucleo,
  palavrasDeNegocio,
  riscosNaAutomacao,
  temSql,
  versoesSoltas,
} from "./arquitetura.ts";

const raiz = new URL("..", import.meta.url).pathname;
const ler = (arquivo: string) => readFileSync(raiz + arquivo, "utf8");
const achar = (padrao: string) =>
  globSync(padrao, { cwd: raiz, exclude: (nome) => nome === "node_modules" }).map((a) => a.replaceAll("\\", "/"));

const PASTAS = [
  "packages/contracts",
  "packages/domain",
  "packages/adapters",
  "apps/api",
  "apps/mcp",
  "apps/web",
  "apps/channel",
  "apps/iniciador",
  "apps/computador",
  "apps/portal",
  "db/migrations",
  "db/seeds",
  "skills",
];

describe("o repositório segue o AGENTS.md", () => {
  test("toda pasta do projeto diz para que serve", () => {
    expect(PASTAS.filter((pasta) => !existsSync(`${raiz}${pasta}/README.md`))).toEqual([]);
  });

  test("nenhuma ferramenta tem versão solta", () => {
    const pacotes = ["package.json", ...achar("{packages,apps}/**/package.json")];
    expect(pacotes.flatMap((p) => versoesSoltas(JSON.parse(ler(p))))).toEqual([]);
  });

  test("o núcleo não importa nada de fora", () => {
    const erros = achar("packages/domain/**/*.ts").flatMap((a) => importacoesProibidasNoNucleo(ler(a)));
    expect(erros).toEqual([]);
  });

  test("o núcleo não cita nenhum negócio nem fornecedor", () => {
    const erros = achar("packages/domain/**/*.ts").flatMap((a) => palavrasDeNegocio(ler(a)));
    expect(erros).toEqual([]);
  });

  test("só o adaptador do banco escreve SQL", () => {
    const arquivos = achar("{packages,apps}/**/*.{ts,tsx}").filter((a) => !a.startsWith("packages/adapters/"));
    expect(arquivos.filter((a) => temSql(ler(a)))).toEqual([]);
  });

  test("a automação do GitHub é segura e a conferência continua ligada", () => {
    const arquivos = achar(".github/workflows/*.{yml,yaml}");
    expect(arquivos).toContain(".github/workflows/conferencia.yml");
    expect(arquivos.flatMap((a) => riscosNaAutomacao(ler(a)))).toEqual([]);
    expect(ler(".github/workflows/conferencia.yml")).toMatch(/^ {8}run: npm run conferir$/m);
  });
});

describe("a conferência pega o erro", () => {
  test("dado um núcleo que importa o banco, quando confere, então acusa", () => {
    expect(importacoesProibidasNoNucleo('import { drizzle } from "drizzle-orm/d1";')).toEqual(["drizzle-orm/d1"]);
    expect(importacoesProibidasNoNucleo('import "node:fs";')).toEqual(["node:fs"]);
    expect(importacoesProibidasNoNucleo('import { x } from "@mhbos/contracts";\nimport { y } from "./y.ts";')).toEqual(
      [],
    );
  });

  test("dado um núcleo que fala de cliente, quando confere, então acusa", () => {
    expect(palavrasDeNegocio("const clienteId = 1; const id_proposta = 2;")).toEqual(["cliente", "proposta"]);
    expect(palavrasDeNegocio("const processo = 1; const postergar = true;")).toEqual([]);
  });

  test("dada uma rota que escreve SQL, quando confere, então acusa", () => {
    expect(temSql('db.prepare("SELECT id FROM etapa")')).toBe(true);
    expect(temSql("`update etapa set estado = ?`")).toBe(true);
    expect(temSql("const selecionada = lista.from; atualizar(etapa);")).toBe(false);
  });

  test("dada uma versão que muda sozinha, quando confere, então acusa", () => {
    expect(versoesSoltas({ dependencies: { zod: "^4.6.7", hono: "4.0.0" } })).toEqual(["zod@^4.6.7"]);
    expect(versoesSoltas({ dependencies: { "@mhbos/contracts": "*" } })).toEqual([]);
  });

  test("dada uma automação perigosa, quando confere, então acusa", () => {
    const travada = `actions/checkout@${"a".repeat(40)}`;
    expect(riscosNaAutomacao("on: pull_request_target\njobs:\n  - uses: actions/checkout@v7")).toEqual([
      "versão solta: actions/checkout@v7",
      "usa pull_request_target",
      "não declara as permissões",
    ]);
    expect(riscosNaAutomacao("permissions: write-all\n    continue-on-error: true")).toHaveLength(2);
    const comChave = "permissions:\n  contents: read\njobs:\n  publicar:\n    env:\n      A: secrets.CHAVE\n";
    expect(riscosNaAutomacao(comChave)).toEqual(["usa chave antes de juntar ou sem a conferência verde"]);
    expect(riscosNaAutomacao(`permissions:\n  contents: read\n  - uses: ${travada} # v7`)).toEqual([]);
  });
});
