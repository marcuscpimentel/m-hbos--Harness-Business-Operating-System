// A prova da própria bancada: ela reconhece o que está certo e acusa cada erro plantado de propósito.
import type { D1Database } from "@cloudflare/workers-types";
import { drizzle } from "drizzle-orm/d1";
import { beforeEach, describe, expect, test } from "vitest";
import { ator as tabelaAtor } from "../../packages/adapters/d1/src/schema.ts";
import { contar, Queda, sortear } from "../bancada/banco_contado.ts";
import { fotografar, type Linha } from "../bancada/foto.ts";
import { diferencas, fotoEsperada, type Gabarito } from "../bancada/gabarito.ts";
import { regrasQuebradas } from "../bancada/regras.ts";
import exemplo from "../gabarito/banco_de_exemplo.json" with { type: "json" };
import gabarito from "../gabarito/peca_com_versoes.json" with { type: "json" };
import { bancoVazio, carregar, leitor } from "./preparar.ts";

const esperada = fotoEsperada(gabarito as unknown as Gabarito);
const ator = (db: D1Database, id: string) =>
  db
    .prepare("INSERT INTO ator(id,tipo,nome,criado_em,criado_por_id) VALUES(?,'pessoa',?,'2027-01-04T12:00:00.000Z',?)")
    .bind(id, id, id);
const quantos = async (db: D1Database): Promise<number> =>
  (await db.prepare("SELECT count(*) n FROM ator").first<number>("n")) ?? -1;
let db: D1Database;

describe("a comparação com o gabarito", () => {
  beforeEach(async () => {
    db = await bancoVazio();
    await carregar(db, exemplo as unknown as Record<string, Linha[]>);
  });

  test("dado o banco do motor de prova, quando é lido no D1, então é igual ao gabarito e nenhuma regra quebra", async () => {
    expect(diferencas(esperada, (await fotografar(leitor(db))).linhas)).toEqual([]);
    expect(await regrasQuebradas(leitor(db))).toEqual([]);
  });

  // Cada erro é do tipo que um motor errado deixaria no banco.
  const erros: [string, string, string?][] = [
    [
      "a etapa ficou aberta",
      "UPDATE etapa SET estado='pronta' WHERE apelido='legenda'",
      "processo concluído com etapa aberta",
    ],
    [
      "a versão aprovada é a antiga",
      "UPDATE entrega SET situacao=CASE versao WHEN 1 THEN 'aprovada' ELSE 'mudanca_pedida' END",
    ],
    [
      "a arte errada foi publicada",
      `UPDATE etapa SET recebido=replace(recebido,'v2.png','v1.png') WHERE apelido='publicar'`,
    ],
    ["um aviso não saiu", "DELETE FROM evento_sistema WHERE rowid=(SELECT max(rowid) FROM evento_sistema)"],
    [
      "um aviso saiu duas vezes",
      "INSERT INTO evento_sistema(id,ordem,tipo,entidade,entidade_id,dados,criado_em,criado_por_id) SELECT 'repetido',ordem+1,tipo,entidade,entidade_id,dados,criado_em,criado_por_id FROM evento_sistema ORDER BY ordem DESC LIMIT 1",
    ],
    ["a data de início mudou", "UPDATE processo_aplicado SET inicio='2027-01-05' WHERE lugar='publicar'"],
    [
      "a peça congelada mudou",
      `UPDATE processo_aplicado SET congelado=replace(congelado,'Publicar','Postar') WHERE lugar='publicar'`,
    ],
    ["o motivo da decisão se perdeu", "UPDATE ponto_ancoragem SET entregue=NULL WHERE apelido='resposta'"],
    ["a reserva vale até outra hora", "UPDATE etapa SET espera_ate='2027-01-04T23:59:00.000Z' WHERE apelido='arte'"],
    [
      "o processo avisou que terminou antes da última etapa ficar pronta",
      "UPDATE evento_sistema SET ordem=1000 WHERE tipo='etapa_pronta' AND entidade_id=(SELECT e.id FROM etapa e JOIN processo_aplicado p ON p.id=e.processo_id WHERE p.lugar='publicar')",
      "aviso de etapa ou ponto fora do começo e do fim do processo",
    ],
    [
      "a ligação que começou o processo é de outro lugar",
      "UPDATE ligacao_aplicada SET para_lugar='avaliar' WHERE para_lugar='publicar'",
      "processo do bloco que nenhuma ligação começou",
    ],
    [
      "a ligação que começou o processo não foi cumprida",
      "UPDATE ligacao_aplicada SET estado='esperando_data' WHERE para_lugar='publicar'",
      "processo do bloco que nenhuma ligação começou",
    ],
    [
      "pulou um número nos avisos",
      "UPDATE evento_sistema SET ordem=100 WHERE ordem=1",
      "avisos com número repetido ou com buraco",
    ],
    [
      "dois avisos da mesma coisa trocaram de ordem",
      "UPDATE evento_sistema SET tipo=CASE tipo WHEN 'processo_iniciado' THEN 'processo_concluido' ELSE 'processo_iniciado' END WHERE entidade_id=(SELECT id FROM processo_aplicado WHERE lugar='criar') AND tipo IN('processo_iniciado','processo_concluido')",
    ],
    [
      "o processo terminou com o ponto em aberto",
      "UPDATE ponto_ancoragem SET estado='aguardando_validacao' WHERE apelido='revisao'",
      "processo concluído com ponto sem decisão",
    ],
    ["quem decidiu aparece como o agente", "UPDATE execucao SET ator_id='agente' WHERE ator_id='voce'"],
    [
      "o assunto se perdeu",
      "UPDATE processo_aplicado SET assunto_entidade=NULL, assunto_id=NULL WHERE lugar='alterar'",
    ],
  ];
  test.each(erros)("dado um motor errado, quando %s, então a bancada acusa", async (_, sql, regra) => {
    const mexeu = await db.prepare(sql).run();
    expect(mexeu.meta.changes).toBeGreaterThan(0);
    const quebradas = await regrasQuebradas(leitor(db));
    if (regra) expect(quebradas).toContain(regra);
    else expect(diferencas(esperada, (await fotografar(leitor(db))).linhas)).not.toEqual([]);
  });

  test("dados dois registros parecidos, quando a referência troca de um para o outro, então a bancada acusa", async () => {
    const aponta = (n: number) =>
      `UPDATE evento_sistema SET entidade='execucao', entidade_id=(SELECT id FROM execucao ORDER BY rowid LIMIT 1 OFFSET ${n}) WHERE ordem=3`;
    await db.prepare(aponta(0)).run();
    const uma = (await fotografar(leitor(db))).linhas;
    await db.prepare(aponta(1)).run();
    expect((await fotografar(leitor(db))).linhas).not.toEqual(uma);
  });

  test("dados dois registros sem nome próprio, quando a referência troca, então a bancada também acusa", async () => {
    const veioDo = async (ordem: number) => {
      await db
        .prepare("UPDATE bloco_aplicado SET evento_origem_id=(SELECT id FROM evento_sistema WHERE ordem=?)")
        .bind(ordem)
        .run();
      return (await fotografar(leitor(db))).linhas;
    };
    expect(await veioDo(1)).not.toEqual(await veioDo(2));
  });

  test("dado um texto igual ao nome de um registro, quando antes era o id dele, então a bancada acusa a troca", async () => {
    const id = exemplo.modelo_processo[0]?.id;
    const guardar = async (valor: unknown) => {
      await db.prepare("UPDATE informacao_compartilhada SET valor=?").bind(JSON.stringify(valor)).run();
      return fotografar(leitor(db));
    };
    const { linhas, nomes } = await guardar(id);
    expect((await guardar(nomes.get(String(id)))).linhas).not.toEqual(linhas);
    expect((await guardar({ registro: nomes.get(String(id)) })).linhas).not.toEqual(linhas);
  });

  test("dado um ator desligado, ou dois com o mesmo nome, quando compara, então a bancada acusa", async () => {
    await db.prepare("UPDATE ator SET ativo=0 WHERE id='voce'").run();
    expect(diferencas(esperada, (await fotografar(leitor(db))).linhas)).not.toEqual([]);
    await db.prepare("UPDATE ator SET ativo=1 WHERE id='voce'").run();
    await db
      .prepare(
        "INSERT INTO ator(id,tipo,nome,criado_em,criado_por_id) SELECT 'outro',tipo,nome,criado_em,'voce' FROM ator WHERE id='voce'",
      )
      .run();
    const antes = (await fotografar(leitor(db))).linhas;
    await db.prepare("UPDATE execucao SET ator_id='outro' WHERE ator_id='voce'").run();
    expect((await fotografar(leitor(db))).linhas).not.toEqual(antes);
  });

  test("dado um ator criado depois da instalação, quando compara, então a bancada acusa, mesmo sem nada de diferente nele", async () => {
    await ator(db, "novo").run();
    await db
      .prepare(
        "INSERT INTO evento_historico(id,momento,ator_id,origem,entidade,entidade_id,acao) VALUES('h','2027-01-04T12:00:00.000Z','voce','ui','ator','novo','criar')",
      )
      .run();
    expect(diferencas(esperada, (await fotografar(leitor(db))).linhas)).toEqual(["sobrou: ator pessoa novo | ativo=1"]);
  });

  test("dado um processo que recebeu a referência de um registro, quando o id dele é outro, então a foto é a mesma", async () => {
    const com = async (modelo: string, item: string) => {
      db = await bancoVazio();
      const troca = (v: unknown) =>
        JSON.parse(JSON.stringify(v).replaceAll(String(exemplo.modelo_processo[0]?.id), modelo));
      await carregar(db, troca(exemplo) as Record<string, Linha[]>);
      const aviso = "UPDATE evento_sistema SET id=? WHERE rowid=(SELECT min(rowid) FROM evento_sistema)";
      await db.prepare(aviso).bind(item).run();
      await db.prepare("UPDATE processo_aplicado SET recebe=?").bind(JSON.stringify({ modelo, item })).run();
      return (await fotografar(leitor(db))).linhas;
    };
    expect(await com("um", "aviso-1")).toEqual(await com("dois", "aviso-2"));
  });

  test("dado o mesmo trabalho gravado em outra ordem e com outros ids, quando compara, então é igual", async () => {
    const trocado = JSON.stringify(exemplo).replace(/\b([a-z_]{1,3})-(\d{9})\b/g, "novo-$2-$1");
    const fixas = new Set(["evento_sistema", "evento_historico"]);
    const invertido = Object.entries(JSON.parse(trocado) as Record<string, Linha[]>).map(
      ([t, linhas]) => [t, fixas.has(t) ? linhas : [...linhas].reverse()] as const,
    );
    db = await bancoVazio();
    await carregar(db, Object.fromEntries(invertido));
    expect(diferencas(esperada, (await fotografar(leitor(db))).linhas)).toEqual([]);
    expect(await regrasQuebradas(leitor(db))).toEqual([]);
  });

  test("dados dois textos que se confundem quando colados, quando compara, então são diferentes", async () => {
    const skill = async (nome: string, descricao: string) => {
      const vazio = await bancoVazio();
      const nova = vazio
        .prepare(
          "INSERT INTO skill(id,nome,descricao,caminho_repositorio,criado_em,criado_por_id) VALUES('s',?,?,'c','x','a')",
        )
        .bind(nome, descricao);
      await vazio.batch([ator(vazio, "a"), nova]);
      return (await fotografar(leitor(vazio))).linhas;
    };
    expect(await skill("[1, 2]", "x")).not.toEqual(await skill("[1,2]", "x"));
    expect(await skill("n | x=1", "d")).not.toEqual(await skill("n", "d | x=1"));
  });

  test("dada uma mudança sem histórico, quando o resultado parece certo, então as regras acusam", async () => {
    await db.prepare("UPDATE etapa SET versao_registro=versao_registro+1 WHERE apelido='arte'").run();
    expect(diferencas(esperada, (await fotografar(leitor(db))).linhas)).toEqual([]);
    expect(await regrasQuebradas(leitor(db))).toEqual(["mudança sem histórico em etapa"]);
  });
});

describe("o banco contado", () => {
  beforeEach(async () => {
    db = await bancoVazio();
  });

  test("dado um lote, quando um comando falha, então nada é gravado", async () => {
    await expect(db.batch([ator(db, "a"), ator(db, "b"), ator(db, "a")])).rejects.toThrow(/UNIQUE/);
    expect(await quantos(db)).toBe(0);
  });

  test("dado um lote de três comandos e uma leitura, quando conta, então são duas idas e quatro comandos", async () => {
    const c = contar(db);
    await c.db.batch(["a", "b", "c"].map((x) => ator(c.db, x)));
    expect(await quantos(c.db)).toBe(3);
    expect(c.gasto).toMatchObject({ idas: 2, comandos: 4 });
    expect(c.gasto.gravadas).toBeGreaterThanOrEqual(3);
    c.zerar();
    expect(c.gasto).toEqual({ idas: 0, comandos: 0, lidas: 0, gravadas: 0 });
  });

  test("dada uma queda antes de gravar, então nada entrou; dada uma queda depois, então tudo entrou", async () => {
    const c = contar(db);
    c.cair((quando) => quando === "antes");
    await expect(c.db.batch([ator(c.db, "a")])).rejects.toThrow(Queda);
    expect(await quantos(db)).toBe(0);
    c.cair((quando) => quando === "depois");
    await expect(c.db.batch([ator(c.db, "a"), ator(c.db, "b")])).rejects.toThrow(Queda);
    expect(await quantos(db)).toBe(2);
    c.cair(null);
    await ator(c.db, "c").run();
    expect(await quantos(db)).toBe(3);
  });

  test("dado o Drizzle por cima do banco contado, quando grava um lote e lê, então funciona e é contado", async () => {
    const c = contar(db);
    const banco = drizzle(c.db as unknown as Parameters<typeof drizzle>[0]);
    const novo = (id: string) =>
      banco
        .insert(tabelaAtor)
        .values({ id, tipo: "pessoa", nome: id, criado_em: "2027-01-04T12:00:00.000Z", criado_por_id: id });
    await banco.batch([novo("a"), novo("b")]);
    expect((await banco.select().from(tabelaAtor)).map((x) => x.id)).toEqual(["a", "b"]);
    expect(c.gasto).toMatchObject({ idas: 2, comandos: 3 });
    c.cair((quando) => quando === "antes");
    await expect(banco.batch([novo("c"), novo("d")])).rejects.toThrow();
    expect(await quantos(db)).toBe(2);
  });

  test("dada uma leitura em lote, quando o servidor cai ao gravar, então a leitura passa; e o que gravou entra na conta", async () => {
    const c = contar(db);
    c.cair(() => true);
    await c.db.batch([c.db.prepare("SELECT * FROM ator"), c.db.prepare("SELECT 'delete from x' AS texto")]);
    await c.db.prepare('SELECT 1 AS "update", 2 AS [delete], 3 AS `insert`').all();
    c.cair((quando) => quando === "depois");
    await expect(ator(c.db, "a").run()).rejects.toThrow(Queda);
    expect(c.gasto.gravadas).toBeGreaterThan(0);
    const com =
      "/* nota */ WITH n AS (SELECT 'b' AS id) INSERT INTO ator(id,tipo,nome,criado_em,criado_por_id) SELECT id,'pessoa',id,'x',id FROM n";
    await expect(c.db.prepare(com).run()).rejects.toThrow(Queda);
    await expect(c.db.prepare("SELECT 1 a").first("nada")).rejects.toThrow("D1_COLUMN_NOTFOUND");
  });

  test("dada a mesma semente, quando sorteia de novo, então a sequência é a mesma", () => {
    const [x, y, z] = [sortear(7), sortear(7), sortear(8)];
    const dez = (f: () => number) => Array.from({ length: 10 }, f);
    const primeira = dez(x);
    expect(dez(y)).toEqual(primeira);
    expect(dez(z)).not.toEqual(primeira);
  });
});
