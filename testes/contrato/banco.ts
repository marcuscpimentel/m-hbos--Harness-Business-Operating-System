// O que todo banco do mHBOS tem de cumprir. Roda contra o D1 hoje, e contra qualquer outro que um dia entre no lugar (D-036).
import { TABELAS } from "@mhbos/contracts";
import {
  type Banco,
  type Busca,
  type Comando,
  EditadoPorOutro,
  type GeradorDeId,
  gravar,
  insistir,
  JaFeito,
  type Linha,
  Lote,
  RegraViolada,
  type Relogio,
  type Tabela,
} from "@mhbos/domain";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { type Cai, Queda, sortear } from "../bancada/banco_contado.ts";
import { fotografar, type Leitor } from "../bancada/foto.ts";
import { historicoIncompleto, regrasQuebradas } from "../bancada/regras.ts";

/** Um banco vazio, com os atores "pessoa", "agente" e "sistema" já cadastrados. */
export type BancoDeTeste = {
  banco: Banco;
  ler: Leitor;
  /** Liga ou desliga as quedas. */
  cair: (cai: Cai | null) => void;
  /** O banco grava, mas não consegue ler. */
  quebrarLeitura: (sim: boolean) => void;
  /** As idas ao banco desde a última vez que zerou. */
  idas: () => number;
};

const DIA = "2027-01-04";
const ETAPAS = 5;
const CAMINHO = ["bloqueada", "pronta", "em_andamento", "concluida"] as const;

export function contratoDoBanco(nome: string, abrir: () => Promise<BancoDeTeste>): void {
  let b: BancoDeTeste;
  let minuto = 0;
  let numero = 0;
  const relogio: Relogio = { agora: () => `${DIA}T12:${String(minuto).padStart(2, "0")}:00.000Z` };
  const ids: GeradorDeId = { novo: () => `id-${String(++numero).padStart(6, "0")}` };
  const lote = (ator = "pessoa") => new Lote({ relogio, ids }, { ator_id: ator, origem: "ui" });
  const um = async <T extends Tabela>(tabela: T, id: string): Promise<Linha<T>> => {
    const [achados] = await b.banco.buscar({ tabela, onde: { id } } as Busca);
    const linha = achados[0];
    if (!linha) throw new Error(`não achei ${tabela} ${id}`);
    return linha as unknown as Linha<T>;
  };
  /** O histórico de um registro, na ordem das versões. Nem a hora nem o id servem: dois servidores podem gravar no mesmo instante. */
  const historicoDe = async (id: string) => {
    const [h] = await b.banco.buscar({ tabela: "evento_historico", onde: { entidade_id: id } });
    const versao = (e: (typeof h)[number]): number =>
      (e.diferenca as { versao_registro?: { depois: number } } | null)?.versao_registro?.depois ?? 1;
    return h.sort((x, y) => versao(x) - versao(y));
  };
  const quantos = async (tabela: string): Promise<number> =>
    Number((await b.ler(`SELECT count(*) AS n FROM ${tabela}`))[0]?.n);
  const setor = async (nomeDoSetor: string) => {
    const l = lote();
    const s = l.criar("modelo_etapa", { nome: nomeDoSetor, versao_atual: 1 });
    await gravar(b.banco, l);
    return s;
  };
  /** Cinco etapas soltas, que o teste faz andar. */
  const etapas = async (): Promise<string[]> => {
    const l = lote();
    const modelo = l.criar("modelo_etapa", { nome: "conferir" });
    const versao = l.criar("versao_modelo_etapa", {
      modelo_id: modelo.id,
      numero: 1,
      definicao: { apelido: "conferir", nome: "Conferir", quem: "pessoa", recebe: {}, entrega: [] },
      publicada_em: relogio.agora(),
    });
    const criadas = Array.from({ length: ETAPAS }, (_, i) =>
      l.criar("etapa", { nome: `etapa ${i}`, quem: "pessoa", versao_modelo_id: versao.id, prioridade: i }),
    );
    await gravar(b.banco, l);
    return criadas.map((e) => e.id);
  };

  describe(nome, () => {
    beforeEach(async () => {
      minuto = 0;
      numero = 0;
      b = await abrir();
    });

    // Depois de qualquer teste: tudo o que está gravado sai do histórico, e nenhuma regra quebrou.
    afterEach(async () => {
      b.cair(null);
      expect(await historicoIncompleto(b.ler, ["pessoa", "agente", "sistema"])).toEqual([]);
      expect(await regrasQuebradas(b.ler)).toEqual([]);
    });

    test("dado um lote com um registro e um aviso, quando grava, então entram o registro, o histórico e o aviso", async () => {
      const l = lote();
      const criado = l.criar("modelo_etapa", { nome: "Marketing", versao_atual: 1 });
      l.avisar("registro_criado", "modelo_etapa", criado.id);
      await gravar(b.banco, l);
      const lido = await um("modelo_etapa", criado.id);
      expect(lido).toEqual(criado);
      expect(TABELAS.modelo_etapa.safeParse(lido).error).toBeUndefined();
      const historico = await historicoDe(criado.id);
      expect(historico).toMatchObject([
        { acao: "criar", ator_id: "pessoa", origem: "ui", antes: null, depois: criado, correlacao: l.correlacao },
      ]);
      expect(historico.map((h) => TABELAS.evento_historico.safeParse(h).error)).toEqual([undefined]);
      expect(await b.ler("SELECT ordem,tipo,entidade_id FROM evento_sistema")).toEqual([
        { ordem: 1, tipo: "registro_criado", entidade_id: criado.id },
      ]);
    });

    test("dado um registro, quando muda um campo, então a versão sobe e o histórico guarda o antes e o depois dele", async () => {
      const s = await setor("Marketing");
      minuto = 5;
      const l = lote("agente");
      const novo = l.mudar("modelo_etapa", s, { nome: "Comunicação", versao_atual: 1 });
      await gravar(b.banco, l);
      expect(await um("modelo_etapa", s.id)).toEqual(novo);
      expect(novo).toMatchObject({ nome: "Comunicação", versao_registro: 2, alterado_por_id: "agente" });
      expect((await historicoDe(s.id))[1]).toMatchObject({
        acao: "alterar",
        ator_id: "agente",
        diferenca: { nome: { antes: "Marketing", depois: "Comunicação" }, versao_registro: { antes: 1, depois: 2 } },
      });
    });

    test("dadas duas pessoas que leram a mesma versão, quando as duas gravam, então a segunda é barrada e vê como ficou", async () => {
      const s = await setor("Marketing");
      const [a, c] = [lote(), lote("agente")];
      a.mudar("modelo_etapa", s, { nome: "Comunicação" });
      c.mudar("modelo_etapa", s, { nome: "Redes" });
      await gravar(b.banco, a);
      const erro = await gravar(b.banco, c).catch((e: unknown) => e);
      expect(erro).toBeInstanceOf(EditadoPorOutro);
      expect((erro as EditadoPorOutro).erro).toMatchObject({
        codigo: "editado_por_outro",
        versao_atual: 2,
        registro_atual: { id: s.id, nome: "Comunicação" },
      });
      expect((await um("modelo_etapa", s.id)).nome).toBe("Comunicação");
      expect(await historicoDe(s.id)).toHaveLength(2);
    });

    test("dado um lote grande, quando um registro só foi mudado por outro, então nada do lote entra", async () => {
      const todos = [];
      for (const n of ["A", "B", "C"]) todos.push(await setor(n));
      const outro = lote();
      outro.mudar("modelo_etapa", todos[2] as Linha<"modelo_etapa">, { versao_atual: 9 });
      await gravar(b.banco, outro);
      const antes = (await fotografar(b.ler)).linhas;
      const l = lote();
      l.criar("modelo_etapa", { nome: "D", versao_atual: 4 });
      for (const s of todos) l.mudar("modelo_etapa", s, { versao_atual: 7 });
      l.avisar("registro_alterado", "modelo_etapa", "x");
      const erro = await gravar(b.banco, l).catch((e: unknown) => e);
      expect((erro as EditadoPorOutro).erro.registro_atual).toMatchObject({ nome: "C", versao_atual: 9 });
      expect((await fotografar(b.ler)).linhas).toEqual(antes);
      expect(await quantos("evento_historico")).toBe(4);
    });

    test("dado um registro que o lote só confere, quando outro o mudou, então o lote cai; quando não, nada a mais é gravado", async () => {
      const [s, t] = [await setor("A"), await setor("B")];
      const certo = lote();
      certo.conferir("modelo_etapa", s);
      certo.mudar("modelo_etapa", t, { versao_atual: 2 });
      await gravar(b.banco, certo);
      expect(await historicoDe(s.id)).toHaveLength(1);
      const outro = lote();
      outro.mudar("modelo_etapa", s, { versao_atual: 5 });
      await gravar(b.banco, outro);
      const atrasado = lote();
      atrasado.conferir("modelo_etapa", s);
      atrasado.criar("modelo_etapa", { nome: "C", versao_atual: 3 });
      await expect(gravar(b.banco, atrasado)).rejects.toThrow(EditadoPorOutro);
      expect(await quantos("modelo_etapa")).toBe(2);
    });

    test("dado um registro mudado duas vezes no mesmo lote, quando grava, então as duas mudanças ficam no histórico", async () => {
      const l = lote();
      const s = l.criar("modelo_etapa", { nome: "A", versao_atual: 1 });
      const s2 = l.mudar("modelo_etapa", s, { versao_atual: 2 });
      const s3 = l.mudar("modelo_etapa", s2, { versao_atual: 3 });
      await gravar(b.banco, l);
      expect(await um("modelo_etapa", s.id)).toEqual(s3);
      expect((await historicoDe(s.id)).map((h) => h.acao)).toEqual(["criar", "alterar", "alterar"]);
      expect(await regrasQuebradas(b.ler)).toEqual([]);
    });

    test("dado um registro excluído, quando olha o banco, então ele continua lá, com a data e o registro inteiro no histórico", async () => {
      const s = await setor("Marketing");
      const l = lote();
      const fora = l.excluir("modelo_etapa", s);
      await gravar(b.banco, l);
      expect(await um("modelo_etapa", s.id)).toEqual(fora);
      expect(fora.excluido_em).toBe(relogio.agora());
      expect((await historicoDe(s.id))[1]).toMatchObject({ acao: "excluir", antes: s });
      const [abertos] = await b.banco.buscar({ tabela: "modelo_etapa", onde: { excluido_em: null } });
      expect(abertos).toEqual([]);
    });

    test("dado o histórico, quando se volta no tempo, então se refaz o registro de qualquer momento", async () => {
      let s: Linha<"modelo_etapa"> = await setor("A");
      const comoEra = [s];
      for (const campos of [{ nome: "B" }, { versao_atual: 7, nome: "C" }, { situacao: "arquivado" as const }]) {
        minuto += 1;
        const l = lote();
        s = l.mudar("modelo_etapa", s, campos);
        await gravar(b.banco, l);
        comoEra.push(s);
      }
      const refeitos: Record<string, unknown>[] = [];
      for (const h of await historicoDe(s.id)) {
        const d = Object.entries((h.diferenca ?? {}) as Record<string, { depois: unknown }>);
        refeitos.push({ ...(h.depois ?? refeitos.at(-1)), ...Object.fromEntries(d.map(([c, v]) => [c, v.depois])) });
      }
      const conteudo = (r: object) => {
        const { nome: n, versao_atual, situacao } = r as Linha<"modelo_etapa">;
        return { n, versao_atual, situacao };
      };
      expect(refeitos.map(conteudo)).toEqual(comoEra.map(conteudo));
    });

    test("dado algo que o banco proíbe, quando grava, então o erro diz a regra e nada entra", async () => {
      const [id] = await etapas();
      const e = await um("etapa", id as string);
      const casos: [string, (l: Lote) => void][] = [
        ["ck_etapa__dispensada_tem_motivo", (l) => l.mudar("etapa", e, { estado: "dispensada" })],
        ["nao_repete", (l) => l.criar("modelo_etapa", { id: "pessoa-1", nome: "A", versao_atual: 1 })],
        ["aponta_para_algo_que_existe", (l) => l.mudar("etapa", e, { setor_id: "nao-existe" })],
      ];
      const primeiro = lote();
      primeiro.criar("modelo_etapa", { id: "pessoa-1", nome: "Z", versao_atual: 1 });
      await gravar(b.banco, primeiro);
      const antes = (await fotografar(b.ler)).linhas;
      for (const [regra, fazer] of casos) {
        const l = lote();
        l.criar("modelo_etapa", { nome: "junto", versao_atual: 2 });
        fazer(l);
        const erro = await gravar(b.banco, l).catch((x: unknown) => x);
        expect(erro).toBeInstanceOf(RegraViolada);
        expect((erro as RegraViolada).erro.regra).toBe(regra);
      }
      expect((await fotografar(b.ler)).linhas).toEqual(antes);
    });

    test("dados vários avisos ao mesmo tempo, quando gravam, então os números saem em ordem, sem buraco e sem repetir", async () => {
      const lotes = Array.from({ length: 8 }, () => {
        const l = lote();
        for (let i = 0; i < 3; i++) l.avisar("bloco_iniciado", "bloco_aplicado", "x");
        return l;
      });
      await Promise.all(lotes.map((l) => gravar(b.banco, l)));
      const ordens = (await b.ler("SELECT ordem FROM evento_sistema ORDER BY ordem")).map((r) => r.ordem);
      expect(ordens).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    });

    test("dada uma busca que pesou na decisão, quando aparece mais um antes de gravar, então nada entra", async () => {
      const busca = { tabela: "modelo_etapa", onde: { nome: ["A", "B"] } } as const;
      await setor("A");
      const l = lote();
      l.conferirQuantos(busca, 1);
      l.criar("modelo_etapa", { nome: "C" });
      await setor("B");
      await expect(gravar(b.banco, l)).rejects.toThrow(EditadoPorOutro);
      expect(await quantos("modelo_etapa")).toBe(2);
      const outro = lote();
      outro.conferirQuantos(busca, 2);
      outro.criar("modelo_etapa", { nome: "C" });
      await gravar(b.banco, outro);
      expect(await quantos("modelo_etapa")).toBe(3);
    });

    test("dada uma busca que passa do teto, quando ninguém pediu só os primeiros, então é erro, e não lista cortada", async () => {
      for (const n of ["a", "b", "c"]) await setor(n);
      const busca = { tabela: "modelo_etapa", onde: { excluido_em: null } } as const;
      await expect(b.banco.buscar({ ...busca, teto: 2 })).rejects.toThrow("passou de 2 registros");
      expect((await b.banco.buscar({ ...busca, teto: 3 }))[0]).toHaveLength(3);
      expect((await b.banco.buscar({ ...busca, limite: 2 }))[0]).toHaveLength(2);
    });

    test("dadas várias buscas, quando lê, então é uma ida só, e uma lista de 300 cabe", async () => {
      const l = lote();
      const todos = Array.from({ length: 300 }, (_, i) =>
        l.criar("setor", { nome: `s${String(i).padStart(3, "0")}`, ativo: i > 9 }),
      );
      await gravar(b.banco, l);
      const antes = b.idas();
      const [lista, desligados, ultimos] = await b.banco.buscar(
        { tabela: "setor", onde: { id: todos.map((s) => s.id) }, ordem: { coluna: "nome" } },
        { tabela: "setor", onde: { ativo: false } },
        { tabela: "setor", onde: { excluido_em: null }, ordem: { coluna: "nome", desce: true }, limite: 2 },
      );
      expect(b.idas() - antes).toBe(1);
      expect(lista).toEqual(todos);
      expect(desligados).toHaveLength(10);
      expect(ultimos.map((s) => s.nome)).toEqual(["s299", "s298"]);
    });

    test("dada uma configuração sem valor, quando grava e lê, então continua sem valor", async () => {
      const l = lote();
      const c = l.criar("configuracao", { grupo: "prazos", chave: "x", valor: null, valor_padrao: [] });
      const nova = l.mudar("configuracao", c, { valor: { lista: [1, "dois", null] } });
      await gravar(b.banco, l);
      expect(c.valor).toBeNull();
      expect(await um("configuracao", c.id)).toEqual(nova);
      const outro = lote();
      outro.mudar("configuracao", nova, { valor: null });
      await gravar(b.banco, outro);
      expect((await um("configuracao", c.id)).valor).toBeNull();
    });

    test("dado que a resposta se perdeu depois de gravar, quando tenta de novo a partir da leitura, então nada se repete", async () => {
      const [id] = (await etapas()) as [string];
      const pronta = async () => {
        const e = await um("etapa", id);
        if (e.estado !== "bloqueada") return;
        const l = lote();
        l.mudar("etapa", e, { estado: "pronta" });
        l.avisar("etapa_pronta", "etapa", id, { quem: e.quem });
        await gravar(b.banco, l);
      };
      b.cair((quando) => quando === "depois");
      await expect(pronta()).rejects.toThrow(Queda);
      // A primeira vez gravou mesmo: só a resposta se perdeu.
      expect((await um("etapa", id)).estado).toBe("pronta");
      expect(await historicoDe(id)).toHaveLength(2);
      expect(await quantos("evento_sistema")).toBe(1);
      b.cair(null);
      await pronta();
      expect(await historicoDe(id)).toHaveLength(2);
      expect(await quantos("evento_sistema")).toBe(1);
    });

    test("dado que outro mudou no meio, quando o sistema insiste, então ele lê de novo e as duas mudanças ficam", async () => {
      const s = await setor("A");
      let vezes = 0;
      await insistir(async () => {
        const atual = await um("modelo_etapa", s.id);
        if (++vezes === 1) {
          const outro = lote("agente");
          outro.mudar("modelo_etapa", atual, { nome: "B" });
          await gravar(b.banco, outro);
        }
        const l = lote();
        l.mudar("modelo_etapa", atual, { versao_atual: atual.versao_atual + 1 });
        await gravar(b.banco, l);
      });
      expect(vezes).toBe(2);
      expect(await um("modelo_etapa", s.id)).toMatchObject({ nome: "B", versao_atual: 2, versao_registro: 3 });
    });

    test("dado um trabalho com muitas gravações, quando o servidor cai em qualquer uma, então o resultado é o mesmo de quando nada cai", async () => {
      const trabalhar = async (cai: Cai | null): Promise<string[]> => {
        const lista = await etapas();
        b.cair(cai);
        const passo = async (): Promise<boolean> => {
          const [todas] = await b.banco.buscar({
            tabela: "etapa",
            onde: { id: lista },
            ordem: { coluna: "prioridade" },
          });
          const e = todas.find((x) => x.estado !== "concluida");
          if (!e) return false;
          const estado = CAMINHO[CAMINHO.indexOf(e.estado as "pronta") + 1] ?? "concluida";
          const l = lote();
          l.mudar("etapa", e, {
            estado,
            ...(estado === "concluida" ? { entregue: { ok: e.nome }, concluida_em: relogio.agora() } : {}),
          });
          if (estado === "concluida") l.criar("modelo_etapa", { nome: `feito ${e.nome}`, versao_atual: 1 });
          l.avisar("registro_alterado", "etapa", e.id);
          await gravar(b.banco, l);
          return true;
        };
        for (let seguir = true; seguir; ) {
          try {
            seguir = await insistir(passo);
          } catch (erro) {
            if (!(erro instanceof Queda)) throw erro;
          }
        }
        b.cair(null);
        expect(await regrasQuebradas(b.ler)).toEqual([]);
        return (await fotografar(b.ler)).linhas;
      };
      const certo = await trabalhar(null);
      let quedas = 0;
      for (const semente of [1, 2, 3, 4]) {
        b = await abrir();
        const sorteio = sortear(semente);
        expect(
          await trabalhar(() => {
            const cai = sorteio() < 0.3;
            quedas += cai ? 1 : 0;
            return cai;
          }),
        ).toEqual(certo);
      }
      expect(quedas).toBeGreaterThan(20);
    });

    test("dado o mesmo pedido que chega duas vezes ao mesmo tempo, quando os dois gravam, então só um entra", async () => {
      const pedido = (chave: string) => {
        const l = new Lote({ relogio, ids }, { ator_id: "pessoa", origem: "ui" }, chave).soUmaVez();
        l.criar("configuracao", { grupo: "g", chave: ids.novo(), valor: 1, valor_padrao: 1 });
        return gravar(b.banco, l);
      };
      const respostas = await Promise.allSettled([pedido("chave-1"), pedido("chave-1"), pedido("chave-2")]);
      expect(respostas.map((r) => r.status)).toEqual(["fulfilled", "rejected", "fulfilled"]);
      expect((respostas[1] as PromiseRejectedResult).reason).toBeInstanceOf(JaFeito);
      b.cair((quando) => quando === "depois");
      await expect(pedido("chave-3")).rejects.toThrow(Queda);
      b.cair(null);
      await expect(pedido("chave-3")).rejects.toThrow(JaFeito);
      expect(await quantos("configuracao")).toBe(3);
    });

    test("dado um registro criado e mudado no lote, quando outro registro foi mudado antes, então o erro aponta o outro", async () => {
      const s = await setor("B");
      const outro = lote();
      outro.mudar("modelo_etapa", s, { nome: "B2" });
      await gravar(b.banco, outro);
      const l = lote();
      l.mudar("modelo_etapa", l.criar("modelo_etapa", { nome: "X" }), { nome: "X2" });
      l.mudar("modelo_etapa", s, { nome: "B3" });
      const erro = await gravar(b.banco, l).catch((e: unknown) => e);
      expect((erro as EditadoPorOutro).erro).toMatchObject({
        versao_atual: 2,
        registro_atual: { id: s.id, nome: "B2" },
      });
    });

    test("dado um valor mexido depois de entrar no lote, quando grava, então vale o que entrou", async () => {
      const valor = { lista: [1] };
      const l = lote();
      const c = l.criar("configuracao", { grupo: "g", chave: "x", valor, valor_padrao: 1 });
      valor.lista.push(99);
      (c.valor as typeof valor).lista.push(98);
      await gravar(b.banco, l);
      const lido = await um("configuracao", c.id);
      expect(lido.valor).toEqual({ lista: [1] });
      const m = lote();
      const novo = { lista: [2] };
      m.mudar("configuracao", lido, { valor: novo });
      (lido.valor as typeof valor).lista.push(97);
      novo.lista.push(96);
      await gravar(b.banco, m);
      expect((await historicoDe(c.id))[1]?.diferenca).toMatchObject({
        valor: { antes: { lista: [1] }, depois: { lista: [2] } },
      });
    });

    test("dado um nome que já existe, quando grava, então o erro diz qual regra, e não só que repetiu", async () => {
      await setor("A");
      const erro = await setor("A").catch((e: unknown) => e);
      expect((erro as RegraViolada).erro.regra).toBe("uq_modelo_etapa__nome");
    });

    test("dado um conteúdo grande demais, sozinho ou somado ao antigo no histórico, quando grava, então avisa e nada entra", async () => {
      const grande = (letra: string, vezes: number) => ({
        grupo: "g",
        chave: letra,
        valor: letra.repeat(vezes),
        valor_padrao: 1,
      });
      const barrado = async (l: Lote) => {
        const erro = await gravar(b.banco, l).catch((e: unknown) => e);
        expect((erro as RegraViolada).erro?.regra).toBe("grande_demais");
      };
      const l = lote();
      const c = l.criar("configuracao", grande("a", 1_100_000));
      await gravar(b.banco, l);
      const m = lote();
      m.mudar("configuracao", c, { valor: "b".repeat(1_100_000) });
      await barrado(m);
      const n = lote();
      n.criar("configuracao", grande("ç", 1_100_000));
      await barrado(n);
      expect((await um("configuracao", c.id)).versao_registro).toBe(1);
      expect(await quantos("configuracao")).toBe(1);
    });

    test("dado um histórico estragado, quando refaz os registros por ele, então cada estrago é acusado", async () => {
      const estragos: [string, string][] = [
        ["UPDATE modelo_etapa SET nome='outro'", "nome não sai do histórico"],
        ["UPDATE modelo_etapa SET versao_registro=1", "versao_registro não sai do histórico"],
        ["UPDATE evento_historico SET diferenca=NULL WHERE acao='alterar'", "mudança sem a versão"],
        ["UPDATE evento_historico SET ator_id='agente' WHERE acao='alterar'", "alterado_por_id não sai do histórico"],
        ["UPDATE evento_historico SET ator_id='agente' WHERE acao='criar'", "quem criou não bate"],
        ["DELETE FROM evento_historico WHERE acao='criar'", "sem a criação no histórico"],
        [
          "UPDATE evento_historico SET diferenca=json_set(diferenca,'$.nome.antes','z') WHERE acao='alterar'",
          "o antes de nome não bate",
        ],
        ["DELETE FROM modelo_etapa", "histórico de um registro que não existe"],
        ["UPDATE evento_historico SET acao='excluir' WHERE acao='alterar'", "a ação não é a que o registro mostra"],
        [
          "UPDATE evento_historico SET diferenca=json_set(diferenca,'$.versao_registro.antes',2) WHERE acao='alterar'",
          "pula ou repete uma versão",
        ],
      ];
      for (const [sql, acusa] of estragos) {
        b = await abrir();
        const s = await setor("A");
        const l = lote();
        l.mudar("modelo_etapa", s, { nome: "B" });
        await gravar(b.banco, l);
        const atores = ["pessoa", "agente", "sistema"];
        expect(await historicoIncompleto(b.ler, atores)).toEqual([]);
        await b.ler(sql);
        expect((await historicoIncompleto(b.ler, atores)).join("\n"), sql).toContain(acusa);
      }
      b = await abrir();
    });

    test("dado um histórico que pula da versão 1 para a 3, quando confere, então é acusado", async () => {
      const s = await setor("A");
      const l = lote();
      l.mudar("modelo_etapa", s, { nome: "B" });
      await gravar(b.banco, l);
      const atores = ["pessoa", "agente", "sistema"];
      const para = async (v: number) => {
        await b.ler(`UPDATE modelo_etapa SET versao_registro=${v}`);
        await b.ler(
          `UPDATE evento_historico SET diferenca=json_set(diferenca,'$.versao_registro.depois',${v}) WHERE acao='alterar'`,
        );
      };
      await para(3);
      expect((await historicoIncompleto(b.ler, atores)).join()).toContain("pula ou repete uma versão");
      await para(2);
    });

    test("dada uma exclusão sem o registro inteiro no histórico, quando confere, então é acusada", async () => {
      const s = await setor("A");
      const l = lote();
      l.excluir("modelo_etapa", s);
      await gravar(b.banco, l);
      const atores = ["pessoa", "agente", "sistema"];
      const guardado = (await b.ler("SELECT antes FROM evento_historico WHERE acao='excluir'"))[0]?.antes;
      await b.ler("UPDATE evento_historico SET antes=json_set(antes,'$.nome','Z') WHERE acao='excluir'");
      expect((await historicoIncompleto(b.ler, atores)).join()).toContain("a exclusão não guardou o registro");
      await b.ler(`UPDATE evento_historico SET antes='${guardado}' WHERE acao='excluir'`);
    });

    test("dado um sim ou não dentro de um JSON, quando confere pelo histórico, então não se confunde com 1 ou 0", async () => {
      const l = lote();
      l.criar("configuracao", { grupo: "g", chave: "x", valor: true, valor_padrao: { b: 1, a: false } });
      await gravar(b.banco, l);
      const atores = ["pessoa", "agente", "sistema"];
      expect(await historicoIncompleto(b.ler, atores)).toEqual([]);
      await b.ler("UPDATE configuracao SET valor='1'");
      expect((await historicoIncompleto(b.ler, atores)).join()).toContain("valor não sai do histórico");
      await b.ler("UPDATE configuracao SET valor='true'");
    });

    test("dado um conflito em que não dá para ler de novo, quando grava, então o erro ainda diz que nada entrou", async () => {
      const s = await setor("A");
      const outro = lote();
      outro.mudar("modelo_etapa", s, { nome: "B" });
      await gravar(b.banco, outro);
      b.quebrarLeitura(true);
      const l = lote();
      l.mudar("modelo_etapa", s, { nome: "C" });
      const erro = await gravar(b.banco, l).catch((e: unknown) => e);
      b.quebrarLeitura(false);
      expect(erro).toBeInstanceOf(EditadoPorOutro);
      expect((erro as Error).message).toContain("Nada foi gravado");
      expect((erro as Error).message).not.toContain("não existe mais");
      // Sem ler, não dá para saber qual foi: não aponta nenhum.
      expect((erro as EditadoPorOutro).erro.registro_atual).toEqual({});
    });

    test("dado um aviso ou uma busca grande demais, quando vai ao banco, então avisa antes", async () => {
      const l = lote();
      l.avisar("bloco_iniciado", "bloco_aplicado", "x", { a: "a".repeat(2_100_000) });
      await expect(gravar(b.banco, l)).rejects.toThrow("grande demais");
      const id = Array.from({ length: 60_000 }, (_, i) => `id-${"0".repeat(30)}${i}`);
      await expect(b.banco.buscar({ tabela: "modelo_etapa", onde: { id } })).rejects.toThrow("grande demais");
    });

    test("dados comandos que não saíram de um lote, ou que mudaram depois, quando grava, então são recusados", async () => {
      const s = await setor("A");
      const l = lote();
      l.mudar("modelo_etapa", s, { nome: "B" });
      const comandos = l.comandos;
      const [mudar] = comandos as [Comando & { faz: "mudar" }];
      // O que já saiu do lote não muda mais: nem o valor, nem o histórico dele.
      const antes = mudar.historico.diferenca as { nome: { antes: unknown } };
      expect(() => Object.assign(antes.nome, { antes: "inventado" })).toThrow(TypeError);
      expect(() => (comandos as Comando[]).pop()).toThrow(TypeError);
      const chave: Comando = { faz: "so_uma_vez", correlacao: "pedido" };
      const ruins: Comando[][] = [
        [mudar],
        [...comandos],
        [chave, ...comandos],
        structuredClone(comandos) as Comando[],
        [{ ...mudar, historico: { ...mudar.historico, diferenca: null } }],
      ];
      for (const ruim of ruins) await expect(b.banco.gravar(ruim)).rejects.toThrow("só grava o que um lote montou");
      expect(await um("modelo_etapa", s.id)).toEqual(s);
      await b.banco.gravar(comandos);
      expect((await um("modelo_etapa", s.id)).nome).toBe("B");
    });

    test("dado um ator da instalação que só mudou de nome, quando fotografa, então aparece", async () => {
      const antes = (await fotografar(b.ler)).linhas;
      const [[agente]] = await b.banco.buscar({ tabela: "ator", onde: { id: "agente" } });
      if (!agente) throw new Error("falta o agente");
      const l = lote();
      l.mudar("ator", agente, { nome: "Outro agente" });
      await gravar(b.banco, l);
      const depois = (await fotografar(b.ler)).linhas;
      expect(depois.filter((x) => !antes.includes(x))).toEqual(["ator agente Outro agente | ativo=1"]);
    });

    test("dada uma busca com limite, quando serve de guarda, então é recusada: ela não diz quantos existem", () => {
      const busca = { tabela: "modelo_etapa", onde: { excluido_em: null }, limite: 1 } as const;
      expect(() => lote().conferirQuantos(busca, 1)).toThrow("lê tudo");
    });

    test("dada uma tabela, uma coluna ou um JSON que não se busca, quando lê, então é recusado antes de ir ao banco", async () => {
      await expect(
        b.banco.buscar({ tabela: "configuracao", onde: { valor: null } } as unknown as Busca),
      ).rejects.toThrow("não se busca pelo conteúdo");
      await expect(b.banco.buscar({ tabela: "modelo_etapa", onde: { "nome=1;--": 1 } } as Busca)).rejects.toThrow(
        /não tem a coluna/,
      );
      await expect(
        b.banco.buscar({ tabela: "setor; DROP TABLE etapa" as Tabela, onde: { id: "x" } } as Busca),
      ).rejects.toThrow(/não tem a tabela/);
      await expect(b.banco.buscar({ tabela: "modelo_etapa", onde: {} })).rejects.toThrow(/não tem filtro/);
    });
  });
}
