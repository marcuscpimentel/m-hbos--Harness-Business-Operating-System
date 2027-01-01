import { criarGeradorDeId, relogioDoSistema } from "@mhbos/adapter-sistema";
import { Id, META, TABELAS } from "@mhbos/contracts";
import { EditadoPorOutro, formaDe, insistir, type Linha, Lote, PADROES, type Tabela } from "@mhbos/domain";
import { getTableColumns, getTableName, is, Table } from "drizzle-orm";
import { describe, expect, test } from "vitest";
import * as esquema from "../../packages/adapters/d1/src/schema.ts";

const lote = () => {
  let n = 0;
  return new Lote(
    { relogio: { agora: () => "2027-01-04T12:00:00.000Z" }, ids: { novo: () => `id-${++n}` } },
    { ator_id: "pessoa", origem: "ui" },
  );
};

describe("o lote", () => {
  test("dado um campo que não existe, ou que é do sistema, quando tenta gravar, então é recusado na hora", () => {
    expect(() => lote().criar("modelo_etapa", { nome: "A", versao_atual: 1, cor: "azul" } as never)).toThrow(
      "modelo_etapa não tem cor",
    );
    const s = lote().criar("modelo_etapa", { nome: "A", versao_atual: 1 });
    expect(() => lote().mudar("modelo_etapa", s, { versao_registro: 9 } as never)).toThrow("é preenchido pelo sistema");
  });

  test("dado o id, o aviso ou o histórico, quando tenta mudar ou criar direto, então é recusado", () => {
    const s = lote().criar("modelo_etapa", { nome: "A" });
    const campos = { id: "outro", nome: "B" };
    expect(() => lote().mudar("modelo_etapa", s, campos)).toThrow("o id de modelo_etapa não muda");
    for (const t of ["evento_sistema", "evento_historico"] as const) {
      expect(() => lote().criar(t, {} as never)).toThrow("não se cria direto");
    }
  });

  test("dado um lote que vale uma vez só, quando não cria nem muda nada, então avisa que não teria como saber", () => {
    const l = lote().soUmaVez();
    l.avisar("bloco_iniciado", "bloco_aplicado", "x");
    expect(() => l.comandos).toThrow("precisa criar ou mudar");
  });

  test("dados os comandos, o aviso ou o autor mexidos depois, quando grava, então vale o que entrou", () => {
    const autor = { ator_id: "pessoa", origem: "ui" as const };
    const l = new Lote({ relogio: { agora: () => "2027-01-04T12:00:00.000Z" }, ids: { novo: () => "x" } }, autor);
    const dados = { rodada: 1 };
    autor.ator_id = "outro";
    l.avisar("bloco_iniciado", "bloco_aplicado", "x", dados);
    l.criar("modelo_etapa", { nome: "A" });
    dados.rodada = 2;
    for (const c of l.comandos) {
      expect(() => {
        if (c.faz === "criar") c.registro.nome = "Z";
        else throw new TypeError();
      }).toThrow(TypeError);
    }
    expect(l.comandos).toMatchObject([
      { aviso: { dados: { rodada: 1 }, criado_por_id: "pessoa" } },
      { registro: { nome: "A" }, historico: { depois: { nome: "A" }, ator_id: "pessoa" } },
    ]);
  });

  test("dado um campo obrigatório vazio, quando cria, então diz qual falta", () => {
    expect(() => lote().criar("modelo_etapa", { versao_atual: 1 })).toThrow("falta dizer nome ao criar modelo_etapa");
  });

  test("dado um registro igual ao que já está gravado, quando muda, então não grava nada", () => {
    const e = { ...lote().criar("modelo_etapa", { nome: "A", versao_atual: 1 }) };
    const l = lote();
    expect(l.mudar("modelo_etapa", e, { nome: "A" })).toBe(e);
    expect(l.vazio).toBe(true);
  });

  test("dado um JSON com as chaves em outra ordem, quando muda, então não conta como mudança; outro valor conta", () => {
    const base = lote().criar("configuracao", {
      grupo: "prazos",
      chave: "x",
      valor_padrao: null,
      valor: { a: 1, b: [1, { c: 2 }] },
    });
    const l = lote();
    l.mudar("configuracao", base, { valor: { b: [1, { c: 2 }], a: 1 } });
    expect(l.vazio).toBe(true);
    l.mudar("configuracao", base, { valor: { b: [1, { c: 3 }], a: 1 } });
    expect(l.comandos).toHaveLength(1);
  });

  test("dado um registro já mudado no lote, quando usa a leitura velha, então avisa o erro de quem programou", () => {
    const l = lote();
    const s = l.criar("modelo_etapa", { nome: "A", versao_atual: 1 });
    l.mudar("modelo_etapa", s, { versao_atual: 2 });
    expect(() => l.mudar("modelo_etapa", s, { versao_atual: 3 })).toThrow(
      "use o registro que a mudança anterior devolveu",
    );
  });

  test("dada uma tabela que só cresce, quando tenta mudar, então é recusado", () => {
    const aviso = { id: "x", tipo: "bloco_iniciado" } as unknown as Linha<"evento_sistema"> & {
      versao_registro: number;
    };
    expect(() => lote().mudar("evento_sistema", aviso, { ordem: 2 })).toThrow("só se cria");
  });

  test("dado um erro que não é de edição cruzada, quando insiste, então não repete; e desiste depois de três vezes", async () => {
    let vezes = 0;
    const falhar = (erro: Error) =>
      insistir(async () => {
        vezes += 1;
        throw erro;
      });
    await expect(falhar(new Error("outro"))).rejects.toThrow("outro");
    expect(vezes).toBe(1);
    vezes = 0;
    await expect(falhar(new EditadoPorOutro("modelo_etapa", "x", null))).rejects.toThrow(EditadoPorOutro);
    expect(vezes).toBe(3);
  });
});

describe("os registros", () => {
  const doBanco = new Map<string, ReturnType<typeof getTableColumns>>();
  for (const t of Object.values(esquema)) if (is(t, Table)) doBanco.set(getTableName(t), getTableColumns(t));

  test("as tabelas, as colunas e as obrigatórias do contrato são as do banco", () => {
    expect([...doBanco.keys()].sort()).toEqual(Object.keys(TABELAS).sort());
    for (const [tabela, colunas] of doBanco) {
      const { colunas: nomes, obrigatorias } = formaDe(tabela as Tabela);
      expect([...nomes].sort(), tabela).toEqual(Object.keys(colunas).sort());
      const vazias = Object.entries(colunas).filter(([, c]) => c.notNull || c.primary);
      expect([...obrigatorias].sort(), tabela).toEqual(vazias.map(([n]) => n).sort());
    }
  });

  test("os valores padrão do núcleo são os do banco", () => {
    for (const [tabela, colunas] of doBanco) {
      const padroes = Object.entries(colunas).flatMap(([nome, c]) => {
        if (!c.hasDefault || nome === "versao_registro") return [];
        const texto = String((c.default as { queryChunks: { value: string[] }[] }).queryChunks[0]?.value[0]);
        return [[nome, c.mapFromDriverValue(texto.startsWith("'") ? texto.slice(1, -1) : Number(texto))]];
      });
      expect(PADROES[tabela as Tabela] ?? {}, tabela).toEqual(Object.fromEntries(padroes));
      expect(
        (META[tabela]?.padrao ?? []).filter((p) => !padroes.some(([n]) => n === p)),
        tabela,
      ).toEqual([]);
    }
  });
});

describe("os identificadores", () => {
  test("dados muitos de uma vez, quando compara, então não repetem, ficam em ordem e cabem no contrato", () => {
    const ids = criarGeradorDeId();
    const muitos = Array.from({ length: 20_000 }, () => ids.novo());
    expect(new Set(muitos).size).toBe(muitos.length);
    expect([...muitos].sort()).toEqual(muitos);
    expect(muitos[0]).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(Id.safeParse(muitos[0]).success).toBe(true);
  });

  test("dado um relógio que volta, quando gera, então a ordem continua", () => {
    const horas = [1000, 2000, 1500, 1500, 3000];
    const ids = criarGeradorDeId(() => horas.shift() ?? 4000);
    const lista = Array.from({ length: 5 }, () => ids.novo());
    expect([...lista].sort()).toEqual(lista);
  });

  test("o relógio dá a hora em UTC, no formato do contrato", () => {
    expect(relogioDoSistema.agora()).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  });
});
