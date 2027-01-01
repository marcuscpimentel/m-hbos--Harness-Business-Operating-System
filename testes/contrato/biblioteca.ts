// A biblioteca contra o gabarito e contra as regras que o motor de prova não tem.
import { Pecas } from "@mhbos/contracts";
import {
  arquivarPeca,
  type Busca,
  type Chamada,
  conferirEncaixesDoBloco,
  copiarModelo,
  ErroDoNucleo,
  type GeradorDeId,
  gravar,
  JaFeito,
  Lote,
  publicarEtapa,
  publicarProcesso,
  type Relogio,
  type Servicos,
} from "@mhbos/domain";
import { beforeEach, describe, expect, test } from "vitest";
import { fotografar } from "../bancada/foto.ts";
import { avisosEsperados, diferencas, fotoEsperada, type Gabarito, usosAMais } from "../bancada/gabarito.ts";
import { historicoIncompleto, regrasQuebradas } from "../bancada/regras.ts";
import type { BancoDeTeste } from "./banco.ts";

type Processo = Pecas.Processo;

const etapa = (apelido: string, mais: object = {}): object => ({
  apelido,
  nome: apelido,
  quem: "pessoa",
  recebe: {},
  entrega: [{ chave: "s", tipo: "texto" }],
  ...mais,
});
const processo = (nome: string, etapas: object[] = [etapa("e")], mais: object = {}): Processo =>
  Pecas.Processo.parse({ peca: "processo", nome, recebe: [], etapas, ...mais });

export function contratoDaBiblioteca(nome: string, abrir: () => Promise<BancoDeTeste>, gabaritos: Gabarito[]): void {
  let b: BancoDeTeste;
  let s: Servicos;
  let dia = "2027-01-04";
  const voce: Chamada = { autor: { ator_id: "pessoa", origem: "ui" } };
  const comecar = async (): Promise<void> => {
    b = await abrir();
    let numero = 0;
    const relogio: Relogio = { agora: () => `${dia}T12:00:00.000Z` };
    const ids: GeradorDeId = { novo: () => `id-${String(++numero).padStart(6, "0")}` };
    s = { banco: b.banco, relogio, ids };
  };
  const conferirBanco = async (): Promise<void> => {
    expect(await regrasQuebradas(b.ler)).toEqual([]);
    expect(await historicoIncompleto(b.ler, ["pessoa", "agente", "sistema"])).toEqual([]);
  };
  const erroDe = async (f: Promise<unknown>) => {
    const e = await f.then(
      () => null,
      (x: unknown) => x,
    );
    if (!(e instanceof ErroDoNucleo)) throw e ?? new Error("devia ter recusado");
    return e.erro;
  };
  /** Faz outra coisa acontecer entre a leitura e a gravação. */
  const noMeio = (outra: () => Promise<unknown>): Servicos => {
    let falta = true;
    const gravarDepois: Servicos["banco"]["gravar"] = async (comandos) => {
      if (falta) {
        falta = false;
        await outra();
      }
      return b.banco.gravar(comandos);
    };
    return { ...s, banco: { buscar: b.banco.buscar.bind(b.banco), gravar: gravarDepois } as Servicos["banco"] };
  };
  /** Faz outra coisa acontecer logo depois de ler os usos, antes de ler quem usa. */
  const entreLeituras = (outra: () => Promise<unknown>): Servicos => {
    let falta = true;
    const buscar = async (...buscas: Busca[]) => {
      const achados = await b.banco.buscar(...buscas);
      if (falta && buscas.some((x) => x.tabela === "uso_peca")) {
        falta = false;
        await outra();
      }
      return achados;
    };
    return { ...s, banco: { buscar, gravar: b.banco.gravar.bind(b.banco) } as Servicos["banco"] };
  };
  const publicar = (p: Processo) => publicarProcesso(s, voce, { processo: p });
  const contar = async (tabela: string): Promise<number> => (await b.ler(`SELECT * FROM ${tabela}`)).length;
  const funcao = async (
    apelido: string,
    estado: "rascunho" | "aprovada" | "a_conferir",
    precisa: Pecas.Funcao["precisa"] = [],
  ) => {
    const l = new Lote(s, voce.autor);
    const [[ja]] = await b.banco.buscar({ tabela: "funcao", onde: { nome: apelido } });
    const f = ja ?? l.criar("funcao", { nome: apelido, faz: "busca" });
    const [antes] = await b.banco.buscar({ tabela: "versao_funcao", onde: { funcao_id: f.id } });
    const quando = estado === "aprovada" ? s.relogio.agora() : null;
    l.criar("versao_funcao", {
      funcao_id: f.id,
      numero: antes.length + 1,
      definicao: { peca: "funcao", nome: apelido, faz: "busca", precisa } as Pecas.Funcao,
      estado,
      testada_em: quando,
      aprovada_em: quando,
    });
    await gravar(b.banco, l);
  };

  describe(nome, () => {
    beforeEach(async () => {
      dia = "2027-01-04";
      await comecar();
    });

    test.each(gabaritos.map((g) => [g.titulo, g] as const))(
      "dado o gabarito '%s', quando publica os mesmos processos, então aceita, recusa e grava igual",
      async (_, g) => {
        const eProcesso = (p: (typeof g.passos)[number]) =>
          p.pedido === "publicar" && (p.com[0][0] as { peca?: string })?.peca === "processo";
        const fim = g.passos.findIndex((p) => !eProcesso(p));
        const publicados = fim < 0 ? g.passos : g.passos.slice(0, fim);
        expect(publicados.length).toBeGreaterThan(0);
        // Um cenário que publique um processo depois de outra coisa precisa de outro teste: aqui ele passaria sem ser visto.
        expect(g.passos.filter(eProcesso)).toHaveLength(publicados.length);
        for (const [i, passo] of publicados.entries()) {
          dia = passo.dia;
          // Como está no gabarito: a forma da peça é conferida na entrada, e não aqui.
          const resposta = publicar(passo.com[0][0] as Processo);
          if (passo.erro) expect((await erroDe(resposta)).mensagem).toBe(passo.erro);
          else expect((await resposta).avisos.sort()).toEqual(avisosEsperados(passo));
          const esperada = [...fotoEsperada(g, i + 1), ...usosAMais(publicados.slice(0, i + 1))];
          expect(diferencas(esperada, (await fotografar(b.ler)).linhas)).toEqual([]);
        }
        await conferirBanco();
      },
    );

    test("dado um processo publicado, quando publica de novo, então nasce a versão 2 e a 1 continua guardada", async () => {
      const um = await publicar(processo("p", [etapa("e", { nome: "antes" })]));
      const dois = await publicarProcesso(s, voce, {
        processo: processo("p", [etapa("e", { nome: "depois" })]),
        nota_mudanca: "mudei o nome",
      });
      expect([um.numero, dois.numero]).toEqual([1, 2]);
      const [versoes] = await b.banco.buscar({
        tabela: "versao_modelo_processo",
        onde: { id: [um.versao_id, dois.versao_id] },
        ordem: { coluna: "numero" },
      });
      expect(versoes.map((v) => (v.definicao as Processo).etapas[0]?.nome)).toEqual(["antes", "depois"]);
      expect(versoes[1]?.nota_mudanca).toBe("mudei o nome");
      await conferirBanco();
    });

    test("dado um processo com erro, quando tenta publicar, então nada é gravado e a versão que vale não muda", async () => {
      await publicar(processo("p"));
      const antes = (await fotografar(b.ler)).linhas;
      const erro = await erroDe(publicar(processo("p", [etapa("e", { recebe: { a: "{{outra.s}}" } })])));
      expect(erro).toMatchObject({ codigo: "ligacao_quebrada", erros: ["p/e: outra não vem antes"] });
      expect((await fotografar(b.ler)).linhas).toEqual(antes);
    });

    test("dadas duas pessoas publicando o mesmo processo juntas, quando é novo ou já existe, então as duas versões ficam", async () => {
      for (const esperado of [
        [1, 2],
        [3, 4],
      ]) {
        const feitas = await Promise.all([publicar(processo("p")), publicar(processo("p", [etapa("outra")]))]);
        expect(feitas.map((f) => f.numero).sort()).toEqual(esperado);
      }
      await conferirBanco();
    });

    test("dado o mesmo pedido de publicar que chega duas vezes, quando tem chave, então não nasce outra versão", async () => {
      const pedido = () => publicarProcesso(s, { ...voce, chave: "pedido-1" }, { processo: processo("p") });
      await pedido();
      await expect(pedido()).rejects.toThrow(JaFeito);
      expect(await contar("versao_modelo_processo")).toBe(1);
    });

    test("dada uma função, quando falta, espera conferência, não foi aprovada ou pede o que a etapa não liberou, então avisa ou recusa", async () => {
      const usa = (conexoes?: object) =>
        processo("p", [etapa("e", { funcoes: [{ funcao: "ultimos" }], ...(conexoes ? { conexoes } : {}) })]);
      expect((await publicar(usa())).avisos).toEqual(["falta instalar a função ultimos"]);
      await funcao("ultimos", "rascunho");
      expect((await erroDe(publicar(usa()))).mensagem).toContain("ainda não foi aprovada");
      await funcao("ultimos", "a_conferir");
      expect((await publicar(usa())).avisos).toEqual(["a função ultimos espera você conferir"]);
      await funcao("ultimos", "aprovada", [{ tipo: "tabelas", conexao: "itens", acao: "ler" }]);
      // Uma versão nova em rascunho não derruba a que já foi aprovada.
      await funcao("ultimos", "rascunho");
      expect((await erroDe(publicar(usa()))).mensagem).toContain("precisa de ler em itens, que a etapa não liberou");
      expect((await publicar(usa({ tabelas: [{ conexao: "itens", acoes: ["ler"] }] }))).avisos).toEqual([]);
    });

    test("dado um setor, quando existe, então o processo fica nele; quando não, avisa e publica", async () => {
      const no = processo("p", undefined, { setor: "Marketing", descricao: "faz posts" });
      expect((await publicar(no)).avisos).toEqual(["o setor Marketing ainda não está cadastrado"]);
      const l = new Lote(s, voce.autor);
      const marketing = l.criar("setor", { nome: "Marketing" });
      await gravar(b.banco, l);
      expect((await publicar(no)).avisos).toEqual([]);
      const [[modelo]] = await b.banco.buscar({ tabela: "modelo_processo", onde: { nome: "p" } });
      expect(modelo).toMatchObject({ setor_id: marketing.id, descricao: "faz posts", versao_atual: 2 });
    });

    test("dado um processo que já tem setor, quando o setor da versão nova está escrito errado, então avisa e ele fica onde está", async () => {
      const l = new Lote(s, voce.autor);
      const marketing = l.criar("setor", { nome: "Marketing" });
      await gravar(b.banco, l);
      await publicar(processo("p", undefined, { setor: "Marketing" }));
      const { avisos } = await publicar(processo("p", undefined, { setor: "Marketin" }));
      expect(avisos).toEqual(["o setor Marketin ainda não está cadastrado"]);
      const setorDoP = async () =>
        (await b.banco.buscar({ tabela: "modelo_processo", onde: { nome: "p" } }))[0][0]?.setor_id;
      expect(await setorDoP()).toBe(marketing.id);
      await publicar(processo("p"));
      expect(await setorDoP()).toBeNull();
    });

    /** O bloco "junto": o processo faz entrega s, e o processo le recebe isso em x. */
    const blocoJunto = async (mais: object = {}) => {
      await publicar(faz());
      await publicar(le());
      await criarJunto(mais);
    };
    const criarJunto = async (mais: object = {}) => {
      const definicao = Pecas.Bloco.parse({
        peca: "bloco",
        nome: "junto",
        recebe: [],
        comeca_em: "a",
        comeca_com: [{ tipo: "manual" }],
        nos: [
          { id: "a", processo: "faz" },
          { id: "b", processo: "le" },
        ],
        ligacoes: [
          { de: "a", para: "b", tipo: "termino_inicio", resultado: "pronto", folga_dias: 0, passa: { x: "{{de.s}}" } },
        ],
        ...mais,
      });
      const l = new Lote(s, voce.autor);
      const bloco = l.criar("bloco", { nome: "junto" });
      const v = l.criar("versao_bloco", { bloco_id: bloco.id, numero: 1, definicao, publicada_em: s.relogio.agora() });
      for (const n of definicao.nos) {
        for (const peca_nome of n.processo ? [n.processo] : Object.values(n.processo_por?.opcoes ?? {})) {
          l.criar("uso_peca", {
            dona_entidade: "versao_bloco",
            dona_id: v.id,
            onde: n.id,
            peca: "processo",
            peca_nome,
          });
        }
      }
      await gravar(b.banco, l);
    };
    const entrega = (...chaves: string[]) => ({ entrega: chaves.map((chave) => ({ chave, tipo: "texto" })) });
    const faz = (...chaves: string[]) => processo("faz", [etapa("e", entrega(...(chaves.length ? chaves : ["s"])))]);
    const le = (...exige: string[]) =>
      processo("le", [etapa("e", { recebe: { x: "{{recebe.x}}" } })], {
        recebe: ["x", ...exige].map((chave) => ({ chave, tipo: "texto", obrigatoria: true })),
      });
    const arquivarJunto = (arquivada: boolean) =>
      arquivarPeca(s, voce, { peca: "bloco", nome: "junto", arquivada, confirmar: true });

    test("dado um bloco ativo que usa o processo, quando a versão nova não encaixa nele, então não publica e diz qual bloco e por quê", async () => {
      await blocoJunto();
      expect((await publicar(processo("faz", [etapa("outra")]))).avisos).toEqual([]);
      const antes = (await fotografar(b.ler)).linhas;
      expect(await erroDe(publicar(faz("z")))).toMatchObject({
        codigo: "ligacao_quebrada",
        erros: ["o bloco junto deixaria de encaixar: a não entrega s"],
      });
      expect((await erroDe(publicar(le("y")))).erros).toEqual([
        "o bloco junto deixaria de encaixar: b precisa de y e a não passa",
      ]);
      expect((await fotografar(b.ler)).linhas).toEqual(antes);
      // O que o bloco não usa pode mudar.
      expect((await publicar(faz("s", "z"))).avisos).toEqual([]);
    });

    test("dado um processo que passa a pedir algo que não é obrigatório, quando publica, então o bloco não impede: a etapa consegue de outro jeito", async () => {
      await blocoJunto();
      const pede = { recebe: [...le().recebe, { chave: "y", tipo: "texto", obrigatoria: false }] };
      expect((await publicar({ ...le(), ...pede } as Processo)).avisos).toEqual([]);
    });

    test("dado um bloco que já não encaixava, quando o processo muda, então publica e avisa, para dar para consertar", async () => {
      await blocoJunto({ comeca_em: "b" });
      expect((await publicar(faz("z"))).avisos[0]).toContain("o bloco junto já não encaixava");
    });

    test("dado um bloco arquivado, quando o processo dele muda, então não impede; e o bloco só volta quando encaixa", async () => {
      await blocoJunto();
      await arquivarJunto(true);
      expect((await publicar(faz("z"))).avisos).toEqual([]);
      const erro = await erroDe(arquivarJunto(false));
      expect(erro.erros).toEqual(["o bloco junto não encaixa mais: a não entrega s"]);
      await publicar(faz());
      expect(await arquivarJunto(false)).toEqual({ situacao: "ativo" });
      await conferirBanco();
    });

    test("dado um bloco que escolhe entre dois processos, quando um deles deixa de encaixar, então não publica", async () => {
      await publicar(processo("faz_outro", [etapa("e")]));
      await blocoJunto({
        recebe: [{ chave: "formato", tipo: "texto", obrigatoria: true }],
        nos: [
          { id: "a", processo_por: { valor: "{{recebe.formato}}", opcoes: { um: "faz", outro: "faz_outro" } } },
          { id: "b", processo: "le" },
        ],
      });
      const erro = await erroDe(publicar(processo("faz_outro", [etapa("e", entrega("z"))])));
      expect(erro.erros?.[0]).toContain("o bloco junto deixaria de encaixar: com outro (faz_outro)");
    });

    test("dado um bloco que volta bem na hora em que o processo dele muda, quando os dois gravam, então só entra o primeiro", async () => {
      await blocoJunto();
      await arquivarJunto(true);
      const muda = publicarProcesso(
        noMeio(() => arquivarJunto(false)),
        voce,
        { processo: faz("z") },
      );
      expect((await erroDe(muda)).erros).toEqual(["o bloco junto deixaria de encaixar: a não entrega s"]);
      await arquivarJunto(true);
      const volta = arquivarPeca(
        noMeio(() => publicar(faz("z"))),
        voce,
        { peca: "bloco", nome: "junto", arquivada: false },
      );
      expect((await erroDe(volta)).erros).toEqual(["o bloco junto não encaixa mais: a não entrega s"]);
      await conferirBanco();
    });

    test("dadas duas mudanças que só quebram o bloco juntas, quando chegam ao mesmo tempo, então só uma entra", async () => {
      await blocoJunto();
      // Um passa a entregar só texto; o outro passa a exigir um número. Cada um encaixa com a versão antiga do outro.
      const tipo = (t: string) => [{ chave: "s", tipo: t }];
      const exige = processo("le", [etapa("e")], { recebe: [{ chave: "x", tipo: "numero", obrigatoria: true }] });
      await publicar(processo("faz", [etapa("e", { entrega: tipo("json") })]));
      const so = processo("faz", [etapa("e", { entrega: tipo("texto") })]);
      const r = await Promise.allSettled([publicar(so), publicar(exige)]);
      expect(r.map((x) => x.status).sort()).toEqual(["fulfilled", "rejected"]);
      const recusa = r.find((x) => x.status === "rejected") as PromiseRejectedResult;
      expect((recusa.reason as ErroDoNucleo).erro.codigo).toBe("ligacao_quebrada");
      await conferirBanco();
    });

    test("dada uma função que faz a etapa sozinha, quando não está pronta, então publica e avisa o motivo", async () => {
      const faz = processo("p", [etapa("e", { quem: "funcao", funcao: "somar" })]);
      expect((await publicar(faz)).avisos).toEqual(["falta instalar a função somar"]);
      await funcao("somar", "rascunho");
      expect((await publicar(faz)).avisos).toEqual(["a função somar ainda não foi aprovada"]);
      await funcao("somar", "a_conferir");
      expect((await publicar(faz)).avisos).toEqual(["a função somar espera você conferir"]);
      await funcao("somar", "aprovada");
      expect((await publicar(faz)).avisos).toEqual([]);
    });

    test("dada a mesma conexão pedida duas vezes na etapa, quando publica, então conta uma vez, e como obrigatória", async () => {
      const livre = { conexao: "correio", acoes: ["enviar"], opcional: true };
      const exigida = { conexao: "correio", acoes: ["enviar"] };
      for (const [nomeDoProcesso, api] of [
        ["p", [livre, exigida]],
        ["q", [exigida, livre]],
      ] as const) {
        await publicar(processo(nomeDoProcesso, [etapa("e", { conexoes: { api } })]));
      }
      const uma = { peca_nome: "correio", opcional: 0 };
      expect(await b.ler("SELECT peca_nome,opcional FROM uso_peca")).toEqual([uma, uma]);
    });

    test("dado um bloco, quando arquiva, então mostra as rotinas, os gatilhos e as receitas ligadas que dependem dele", async () => {
      const l = new Lote(s, voce.autor);
      const bloco = l.criar("bloco", { nome: "mensal" });
      l.criar("rotina", { bloco_id: bloco.id, recorrencia: { frequencia: "mensal" }, inicio: "2027-01-04" });
      const gatilho = { bloco_id: bloco.id, tipo_evento: "etapa_pronta", preenchimento: {} } as const;
      l.criar("gatilho_evento", gatilho);
      l.criar("gatilho_evento", gatilho);
      l.criar("gatilho_evento", { ...gatilho, ativo: false });
      l.criar("mh_receita", { bloco_id: bloco.id, receita: "relatorio" });
      l.criar("mh_receita", { bloco_id: bloco.id, receita: "parada", ativa: false });
      await gravar(b.banco, l);
      const pedido = { peca: "bloco", nome: "mensal", arquivada: true } as const;
      expect((await erroDe(arquivarPeca(s, voce, pedido))).efeito).toEqual([
        "1 rotina usa",
        "2 gatilhos usam",
        "a receita relatorio usa",
      ]);
      expect(await arquivarPeca(s, voce, { ...pedido, confirmar: true })).toEqual({ situacao: "arquivado" });
      await conferirBanco();
    });

    test("dada uma etapa da biblioteca, quando publica duas vezes, então as versões ficam; um ponto é recusado", async () => {
      const e = (mais: object = {}) => Pecas.Etapa.parse(etapa("conferir", { skill: ["revisao"], ...mais }));
      const um = await publicarEtapa(s, voce, { etapa: e() });
      const dois = await publicarEtapa(s, voce, { etapa: e({ instrucoes: "confira tudo" }) });
      expect([um.numero, dois.numero]).toEqual([1, 2]);
      expect(await contar("uso_peca")).toBe(2);
      expect((await erroDe(publicarEtapa(s, voce, { etapa: e({ ponto: true }) }))).codigo).toBe("ligacao_quebrada");
      await conferirBanco();
    });

    test("dado um modelo copiado, quando o modelo muda, então a cópia fica como estava", async () => {
      await publicar(processo("modelo", [etapa("e", { nome: "antes" })]));
      await publicar(processo("modelo", [etapa("e", { nome: "atual" })]));
      const copia = await copiarModelo(s, voce, { modelo: "modelo", nome: "da_empresa" });
      await publicar(processo("modelo", [etapa("e", { nome: "depois" })]));
      const [[versao]] = await b.banco.buscar({ tabela: "versao_modelo_processo", onde: { id: copia.versao_id } });
      expect(versao?.definicao).toMatchObject({ nome: "da_empresa", etapas: [{ nome: "atual" }] });
      expect(versao?.nota_mudanca).toBe("Copiado de modelo, versão 2");
      expect((await erroDe(copiarModelo(s, voce, { modelo: "nada", nome: "x" }))).codigo).toBe("nao_encontrado");
      const jaTem = await erroDe(copiarModelo(s, voce, { modelo: "modelo", nome: "da_empresa" }));
      expect(jaTem.mensagem).toContain("já existe um processo");
      await conferirBanco();
    });

    test("dado um processo em uso, quando arquiva, então mostra quem usa e espera; confirmado, sai de uso e pode voltar", async () => {
      const { versao_id } = await publicar(processo("p"));
      const [[modelo]] = await b.banco.buscar({ tabela: "modelo_processo", onde: { nome: "p" } });
      const l = new Lote(s, voce.autor);
      // Dois blocos: um ativo que usa na versão atual, e outro que já deixou de usar.
      for (const [nomeDoBloco, atual] of [
        ["usa", 1],
        ["ja_usou", 2],
      ] as const) {
        const bloco = l.criar("bloco", { nome: nomeDoBloco, versao_atual: atual });
        const v = l.criar("versao_bloco", {
          bloco_id: bloco.id,
          numero: 1,
          definicao: Pecas.Bloco.parse({
            peca: "bloco",
            nome: nomeDoBloco,
            recebe: [],
            comeca_em: "a",
            comeca_com: [{ tipo: "manual" }],
            nos: [{ id: "a", processo: "p" }],
            ligacoes: [],
          }),
          publicada_em: s.relogio.agora(),
        });
        l.criar("uso_peca", {
          dona_entidade: "versao_bloco",
          dona_id: v.id,
          onde: "a",
          peca: "processo",
          peca_nome: "p",
        });
      }
      const rotina = {
        modelo_processo_id: modelo?.id ?? "",
        recorrencia: { frequencia: "diaria" as const },
        inicio: "2027-01-04",
      };
      l.criar("rotina", rotina);
      l.criar("rotina", { ...rotina, ativa: false });
      await gravar(b.banco, l);
      const pedido = { peca: "processo", nome: "p", arquivada: true } as const;
      expect(await erroDe(arquivarPeca(s, voce, pedido))).toMatchObject({
        codigo: "precisa_confirmar",
        efeito: ["o bloco usa usa", "1 rotina usa"],
      });
      expect(await arquivarPeca(s, voce, { ...pedido, confirmar: true })).toEqual({ situacao: "arquivado" });
      expect((await publicar(processo("p"))).avisos[0]).toContain("está arquivado");
      expect(await arquivarPeca(s, voce, { ...pedido, arquivada: false })).toEqual({ situacao: "ativo" });
      expect((await b.banco.buscar({ tabela: "versao_modelo_processo", onde: { id: versao_id } }))[0]).toHaveLength(1);
      expect((await erroDe(arquivarPeca(s, voce, { ...pedido, nome: "nada" }))).codigo).toBe("nao_encontrado");
      await conferirBanco();
    });

    test("dada uma função, quando arquiva, então mostra os processos e as etapas que usam, também quando é ela que faz a etapa", async () => {
      await funcao("somar", "aprovada");
      await publicar(processo("chama", [etapa("e", { funcoes: [{ funcao: "somar" }] })]));
      await publicar(processo("faz", [etapa("e", { quem: "funcao", funcao: "somar" })]));
      await publicar(processo("usava", [etapa("e", { funcoes: [{ funcao: "somar" }] })]));
      await publicar(processo("usava"));
      await publicar(processo("parado", [etapa("e", { funcoes: [{ funcao: "somar" }] })]));
      await arquivarPeca(s, voce, { peca: "processo", nome: "parado", arquivada: true });
      await publicarEtapa(s, voce, { etapa: Pecas.Etapa.parse(etapa("solta", { funcoes: [{ funcao: "somar" }] })) });
      const erro = await erroDe(arquivarPeca(s, voce, { peca: "funcao", nome: "somar", arquivada: true }));
      expect(erro.efeito).toEqual(["o processo chama usa", "o processo faz usa", "a etapa solta usa"]);
    });

    test("dado um nome que a linguagem já usa, quando o processo cita algo com ele, então recusa, e não finge que existe", async () => {
      const ruins: object[][] = [
        [etapa("e", { recebe: { x: "{{constructor.name}}" } })],
        [etapa("e"), etapa("f", { recebe: { x: "{{e.toString}}" } })],
        [etapa("constructor")],
        [etapa("e", { funcoes: [{ funcao: "constructor" }] })],
        [etapa("e", { quem: "funcao", funcao: "constructor" })],
      ];
      for (const etapas of ruins) {
        expect((await erroDe(publicar(processo("p", etapas)))).mensagem).toContain("é um nome reservado do sistema");
      }
      expect(await contar("modelo_processo")).toBe(0);
    });

    test("dado um tipo que não combina, quando o processo diz que entrega uma coisa e a etapa entrega outra, então recusa", async () => {
      const diz = (tipo: string, real: string) =>
        processo("faz", [etapa("e", { entrega: [{ chave: "s", tipo: real }] })], {
          entrega: [{ chave: "s", tipo, de: "e" }],
        });
      expect((await erroDe(publicar(diz("texto", "numero")))).erros).toEqual([
        "faz: a entrega s diz texto, e e entrega numero",
      ]);
      expect((await publicar(diz("texto", "texto_longo"))).numero).toBe(1);
    });

    test("dado um bloco que compartilha um valor, quando o processo passa a compartilhar outro tipo, então não publica", async () => {
      const compartilha = (tipo: string) =>
        processo("faz", [etapa("e", { entrega: [{ chave: "s", tipo }], compartilha: ["s"] })]);
      const mais = { compartilhado: [{ chave: "s", tipo: "texto", grava: ["a"], le: ["b"] }] };
      await blocoJunto({
        ...mais,
        ligacoes: [
          {
            de: "a",
            para: "b",
            tipo: "termino_inicio",
            resultado: "pronto",
            folga_dias: 0,
            passa: { x: "{{bloco.s}}" },
          },
        ],
      });
      // O processo que o bloco encontrou não compartilhava nada: o conserto passa.
      await publicar(compartilha("texto"));
      expect((await erroDe(publicar(compartilha("numero")))).erros).toEqual([
        "o bloco junto deixaria de encaixar: a compartilha s como numero, e o bloco espera texto",
      ]);
    });

    test("dado um bloco que dá uma volta, quando ninguém mais decide nela, então publica e avisa", async () => {
      const volta = { de: "b", para: "a", tipo: "termino_inicio", resultado: "pronto", folga_dias: 0 };
      const ida = { ...volta, de: "a", para: "b", passa: { x: "{{de.s}}" } };
      await blocoJunto({ ligacoes: [ida, volta] });
      const comAgente = (p: Processo): Processo => ({ ...p, etapas: p.etapas.map((e) => ({ ...e, quem: "agente" })) });
      expect((await publicar(comAgente(faz()))).avisos).toEqual([]);
      const { avisos } = await publicar(comAgente(le()));
      expect(avisos).toEqual(["o bloco junto: volta sem decisão de pessoa: a > b > a"]);
      // O aviso é da mudança: quem já sabia não ouve de novo.
      expect((await publicar(comAgente(le()))).avisos).toEqual([]);
    });

    test("dado um bloco e o processo dele arquivados, quando só o bloco volta, então recusa e diz qual processo falta", async () => {
      await blocoJunto();
      const guardar = (arquivada: boolean) =>
        arquivarPeca(s, voce, { peca: "processo", nome: "faz", arquivada, confirmar: true });
      await arquivarJunto(true);
      await guardar(true);
      expect((await erroDe(arquivarJunto(false))).erros).toEqual([
        "o bloco junto usa o processo faz, que está arquivado",
      ]);
      await guardar(false);
      expect(await arquivarJunto(false)).toEqual({ situacao: "ativo" });
    });

    test("dado um bloco que muda de versão no meio da leitura, quando o processo grava, então confere a versão nova dele", async () => {
      const ligacao = { de: "a", para: "b", tipo: "termino_inicio", resultado: "pronto", folga_dias: 0 } as const;
      await blocoJunto({ ligacoes: [{ ...ligacao, passa: { x: "um texto fixo" } }] });
      const trocarBloco = async () => {
        const [[bloco]] = await b.banco.buscar({ tabela: "bloco", onde: { nome: "junto" } });
        const [[velha]] = await b.banco.buscar({ tabela: "versao_bloco", onde: { bloco_id: bloco?.id ?? "" } });
        if (!bloco || !velha) throw new Error("falta o bloco");
        const l = new Lote(s, voce.autor);
        l.mudar("bloco", bloco, { versao_atual: 2 });
        const definicao = { ...velha.definicao, ligacoes: [{ ...ligacao, passa: { x: "{{de.s}}" } }] };
        const v = l.criar("versao_bloco", {
          bloco_id: bloco.id,
          numero: 2,
          definicao,
          publicada_em: s.relogio.agora(),
        });
        for (const [onde, peca_nome] of [
          ["a", "faz"],
          ["b", "le"],
        ] as const) {
          l.criar("uso_peca", { dona_entidade: "versao_bloco", dona_id: v.id, onde, peca: "processo", peca_nome });
        }
        await gravar(b.banco, l);
      };
      const muda = publicarProcesso(entreLeituras(trocarBloco), voce, { processo: faz("z") });
      expect((await erroDe(muda)).erros).toEqual(["o bloco junto deixaria de encaixar: a não entrega s"]);
    });

    test("dado um bloco que nasce bem na hora em que o processo muda, quando o processo grava, então confere também o bloco novo", async () => {
      await publicar(faz());
      await publicar(le());
      const muda = publicarProcesso(
        noMeio(() => criarJunto()),
        voce,
        { processo: faz("z") },
      );
      expect((await erroDe(muda)).erros).toEqual(["o bloco junto deixaria de encaixar: a não entrega s"]);
    });

    test("dadas duas cópias com o mesmo nome, quando chegam juntas, então só a primeira vale, e a outra não vira uma versão dela", async () => {
      await publicar(processo("original_a", [etapa("a")]));
      await publicar(processo("original_b", [etapa("b")]));
      const copiar = (com: Servicos, modelo: string) => copiarModelo(com, voce, { modelo, nome: "destino" });
      const erro = await erroDe(
        copiar(
          noMeio(() => copiar(s, "original_b")),
          "original_a",
        ),
      );
      expect(erro.erros).toEqual(["já existe um processo com o nome destino"]);
      const [[modelo]] = await b.banco.buscar({ tabela: "modelo_processo", onde: { nome: "destino" } });
      expect(modelo?.versao_atual).toBe(1);
      const [[versao]] = await b.banco.buscar({
        tabela: "versao_modelo_processo",
        onde: { modelo_id: modelo?.id ?? "" },
      });
      expect(versao?.nota_mudanca).toContain("original_b");
    });

    test("dado um pedido já feito, quando chega de novo depois que tudo mudou, então responde que já foi feito, e não um erro novo", async () => {
      const com = (chave: string): Chamada => ({ ...voce, chave });
      await publicar(processo("original"));
      const copiar = () => copiarModelo(s, com("copia"), { modelo: "original", nome: "novo" });
      await copiar();
      await expect(copiar()).rejects.toThrow(JaFeito);
      const primeiro = () => publicarProcesso(s, com("faz"), { processo: faz("velha") });
      await primeiro();
      await blocoJunto();
      await expect(primeiro()).rejects.toThrow(JaFeito);
      // Os dois iguais ao mesmo tempo: o segundo encontra o nome ocupado pelo primeiro, que é ele mesmo.
      const junto = { modelo: "original", nome: "outro" };
      const repete = copiarModelo(
        noMeio(() => copiarModelo(s, com("junto"), junto)),
        com("junto"),
        junto,
      );
      await expect(repete).rejects.toThrow(JaFeito);
      expect(await contar("versao_modelo_processo")).toBe(6);
    });

    test("dado um processo, quando arquiva, então mostra também a parte do context que só ele escreve e quem o começa ao terminar", async () => {
      await publicar(processo("p"));
      const comeca = (op: string, dados: object) => [etapa("e", { efeitos: [{ op, dados }] })];
      await publicar(processo("dispara", comeca("aplicar_processo", { processo: "p" })));
      await publicar(processo("dispara_outro", comeca("aplicar_processo", { processo: "outro" })));
      await publicar(processo("disparava", comeca("aplicar_processo", { processo: "p" })));
      await publicar(processo("disparava"));
      const [solta] = comeca("aplicar_processo", { processo: "p" });
      await publicarEtapa(s, voce, { etapa: Pecas.Etapa.parse({ ...solta, nome: "solta" }) });
      const [[modelo]] = await b.banco.buscar({ tabela: "modelo_processo", onde: { nome: "p" } });
      const l = new Lote(s, voce.autor);
      l.criar("mh_parte_context", { nome: "identidade", modelo_processo_id: modelo?.id ?? "" });
      l.criar("mh_parte_context", { nome: "parada", modelo_processo_id: modelo?.id ?? "", ativa: false });
      await gravar(b.banco, l);
      const erro = await erroDe(arquivarPeca(s, voce, { peca: "processo", nome: "p", arquivada: true }));
      expect(erro.efeito).toEqual([
        "o processo dispara começa esta peça ao terminar",
        "a etapa solta começa esta peça ao terminar",
        "só ele escreve a parte identidade do context",
      ]);
    });

    test("dado um bloco com trabalho na lista, quando arquiva, então mostra o que espera para começar; o que já começou segue", async () => {
      await publicar(
        processo("dispara", [etapa("e", { efeitos: [{ op: "aplicar_bloco", dados: { bloco: "junto" } }] })]),
      );
      await blocoJunto();
      const [[bloco]] = await b.banco.buscar({ tabela: "bloco", onde: { nome: "junto" } });
      const l = new Lote(s, voce.autor);
      const c = l.criar("mh_centralizador", { chave: "c1", nome: "c1", assunto_entidade: "cliente", assunto_id: "c1" });
      const item = { centralizador_id: c.id, bloco_id: bloco?.id ?? "", origem: "pessoa" } as const;
      l.criar("mh_item", { ...item, chave_unica: "1" });
      l.criar("mh_item", { ...item, chave_unica: "2", situacao: "liberado" });
      l.criar("mh_item", { ...item, chave_unica: "3", situacao: "dispensado", motivo_dispensa: "não precisa" });
      await gravar(b.banco, l);
      const erro = await erroDe(arquivarPeca(s, voce, { peca: "bloco", nome: "junto", arquivada: true }));
      expect(erro.efeito).toEqual([
        "o processo dispara começa esta peça ao terminar",
        "2 itens na lista esperam para começar",
      ]);
    });

    test("dada uma função sem uso, quando alguém passa a usar bem na hora de arquivar, então pergunta; e o contrário avisa quem publica", async () => {
      await funcao("somar", "aprovada");
      const usa = processo("usa", [etapa("e", { quem: "funcao", funcao: "somar" })]);
      const arquivar = (com: Servicos) => arquivarPeca(com, voce, { peca: "funcao", nome: "somar", arquivada: true });
      expect((await erroDe(arquivar(noMeio(() => publicar(usa))))).efeito).toEqual(["o processo usa usa"]);
      await publicar(processo("usa"));
      const { avisos } = await publicarProcesso(
        noMeio(() => arquivar(s)),
        voce,
        { processo: usa },
      );
      expect(avisos).toEqual(["a função somar está arquivada"]);
    });

    test("dada uma função em uso, quando quem usa muda ou volta bem na hora de arquivar, então ainda pergunta", async () => {
      await funcao("somar", "aprovada");
      const usa = processo("usa", [etapa("e", { quem: "funcao", funcao: "somar" })]);
      await publicar(usa);
      const arquivar = (com: Servicos) => arquivarPeca(com, voce, { peca: "funcao", nome: "somar", arquivada: true });
      // Troca a versão, e continua usando: a quantidade é a mesma.
      expect((await erroDe(arquivar(entreLeituras(() => publicar(usa))))).efeito).toEqual(["o processo usa usa"]);
      // Estava arquivado, e volta: a quantidade também é a mesma.
      const guardar = (arquivada: boolean) => arquivarPeca(s, voce, { peca: "processo", nome: "usa", arquivada });
      await guardar(true);
      expect((await erroDe(arquivar(noMeio(() => guardar(false))))).efeito).toEqual(["o processo usa usa"]);
      const [[f]] = await b.banco.buscar({ tabela: "funcao", onde: { nome: "somar" } });
      expect(f?.situacao).toBe("ativo");
      await guardar(true);
      expect(await arquivar(s)).toEqual({ situacao: "arquivado" });
    });

    test("dado um processo que produz o que falta a outro, quando arquiva, então mostra quem espera por ele", async () => {
      await publicar(processo("produz"));
      const espera = [{ funcao: "somar", se_vazio: "esperar", quem_produz: "produz" }];
      await publicar(processo("consome", [etapa("e", { funcoes: espera })]));
      const arquivar = () => arquivarPeca(s, voce, { peca: "processo", nome: "produz", arquivada: true });
      expect((await erroDe(arquivar())).efeito).toEqual(["o processo consome espera o que esta peça produz"]);
      await publicar(processo("consome"));
      expect(await arquivar()).toEqual({ situacao: "arquivado" });
    });

    test("dado um bloco que outro pede ao terminar, quando arquiva, então mostra quem pede; se quem pede está arquivado, não", async () => {
      await publicar(processo("p"));
      const l = new Lote(s, voce.autor);
      const bloco = (nomeDoBloco: string, regras?: object) => {
        const definicao = Pecas.Bloco.parse({
          peca: "bloco",
          nome: nomeDoBloco,
          recebe: [],
          comeca_em: "a",
          comeca_com: [{ tipo: "manual" }],
          nos: [{ id: "a", processo: "p" }],
          ligacoes: [],
          ...(regras ? { regras } : {}),
        });
        const dono = l.criar("bloco", { nome: nomeDoBloco });
        l.criar("versao_bloco", { bloco_id: dono.id, numero: 1, definicao, publicada_em: s.relogio.agora() });
      };
      bloco("filho");
      bloco("pai", { tempo_estimado_dias: 1, ao_terminar_grava: { itens: [{ bloco: "filho" }] } });
      await gravar(b.banco, l);
      const arquivar = (nomeDoBloco: string) =>
        arquivarPeca(s, voce, { peca: "bloco", nome: nomeDoBloco, arquivada: true });
      expect((await erroDe(arquivar("filho"))).efeito).toEqual(["o bloco pai pede esta peça ao terminar"]);
      await arquivar("pai");
      expect(await arquivar("filho")).toEqual({ situacao: "arquivado" });
    });

    test("dado um processo que repassa como json, quando a etapa passa a entregar outro tipo, então não publica: o tipo de verdade é o da etapa", async () => {
      const repassa = (tipo: string) =>
        processo("faz", [etapa("e", { entrega: [{ chave: "s", tipo }] })], {
          entrega: [{ chave: "s", tipo: "json", de: "e" }],
        });
      await blocoJunto();
      expect((await publicar(repassa("texto"))).avisos).toEqual([]);
      expect((await erroDe(publicar(repassa("numero")))).erros?.[0]).toContain("encaixe não combina: numero em texto");
      // Quando a própria etapa só diz json, não há o que saber.
      expect((await publicar(repassa("json"))).avisos).toEqual([]);
    });

    test("dado um valor compartilhado como json, quando quem grava muda o tipo, então confere com quem lê", async () => {
      const compartilha = (tipo: string) =>
        processo("faz", [etapa("e", { entrega: [{ chave: "s", tipo }], compartilha: ["s"] })]);
      const passa = { x: "{{bloco.s}}" };
      await blocoJunto({
        compartilhado: [{ chave: "s", tipo: "json", grava: ["a"], le: ["b"] }],
        ligacoes: [{ de: "a", para: "b", tipo: "termino_inicio", resultado: "pronto", folga_dias: 0, passa }],
      });
      await publicar(compartilha("texto"));
      expect((await erroDe(publicar(compartilha("numero")))).erros?.[0]).toContain("numero em texto");
    });

    describe("dado um bloco em que vários lugares gravam o mesmo valor", () => {
      const grava = (nomeDoProcesso: string, tipo: string) =>
        processo(nomeDoProcesso, [etapa("e", { entrega: [{ chave: "s", tipo }], compartilha: ["s"] })]);
      const liga = (de: string, para: string, mais: object = {}) => ({
        ...{ de, para, tipo: "termino_inicio", resultado: "pronto", folga_dias: 0 },
        ...mais,
      });
      const passa = { x: "{{bloco.s}}" };
      const definir = (ligacoes: object[], mais: object = {}) =>
        Pecas.Bloco.parse({
          peca: "bloco",
          nome: "varios",
          recebe: [],
          comeca_em: "a",
          comeca_com: [{ tipo: "manual" }],
          nos: [
            { id: "a", processo: "primeiro" },
            { id: "b", processo: "segundo" },
            { id: "c", processo: "le" },
          ],
          ligacoes,
          compartilhado: [{ chave: "s", tipo: "json", grava: ["a", "b"], le: ["c"] }],
          ...mais,
        });
      const defeito = (bloco: Pecas.Bloco, primeiro: Processo, segundo: Processo) =>
        conferirEncaixesDoBloco(bloco, { primeiro, segundo, le: le() }).defeito;
      const emFila = definir([liga("a", "b"), liga("b", "c", { passa })]);
      const [texto, numero] = [grava("p", "texto"), grava("p", "numero")];

      test("quando o segundo muda de tipo, então não publica", async () => {
        for (const p of [grava("primeiro", "texto"), grava("segundo", "texto"), le()]) await publicar(p);
        const l = new Lote(s, voce.autor);
        const dono = l.criar("bloco", { nome: "varios" });
        const quando = s.relogio.agora();
        const v = l.criar("versao_bloco", { bloco_id: dono.id, numero: 1, definicao: emFila, publicada_em: quando });
        for (const n of emFila.nos) {
          const uso = { onde: n.id, peca: "processo", peca_nome: n.processo ?? "" } as const;
          l.criar("uso_peca", { dona_entidade: "versao_bloco", dona_id: v.id, ...uso });
        }
        await gravar(b.banco, l);
        expect((await erroDe(publicar(grava("segundo", "numero")))).erros).toEqual([
          "o bloco varios deixaria de encaixar: encaixe não combina: numero em texto (c)",
        ]);
        expect((await publicar(grava("segundo", "texto_longo"))).numero).toBe(2);
      });

      test("quando confere, então vale quem pode ter gravado por último antes da leitura", () => {
        const ruim = "encaixe não combina: numero em texto (c)";
        expect(defeito(emFila, texto, numero)).toBe(ruim);
        // O segundo sempre grava por cima do primeiro.
        expect(defeito(emFila, numero, texto)).toBeUndefined();
        // O primeiro também chega direto em quem lê.
        const atalho = definir([liga("a", "b"), liga("a", "c", { passa }), liga("b", "c", { passa })]);
        expect(defeito(atalho, numero, texto)).toBe(ruim);
        // O segundo só grava depois da leitura.
        const depois = definir([liga("a", "c", { passa }), liga("c", "b")]);
        expect(defeito(depois, texto, numero)).toBeUndefined();
        // Os dois lados andam juntos: não dá para saber quem grava antes.
        const juntos = definir([liga("a", "b"), liga("a", "c", { passa })]);
        expect(defeito(juntos, texto, numero)).toBe(ruim);
        // Quem lê começa junto com o segundo, que ainda não gravou: vale o primeiro.
        const comeco = definir([liga("a", "b"), liga("b", "c", { tipo: "inicio_inicio", passa })]);
        expect(defeito(comeco, numero, texto)).toBe(ruim);
        // Quando nem quem grava sabe o tipo, não há o que conferir.
        expect(defeito(emFila, texto, grava("p", "json"))).toBeUndefined();
      });

      test("quando um lugar faz a versão nova da peça de outro, então a versão nova também tem de servir", () => {
        const nos = [
          { id: "a", processo: "primeiro" },
          { id: "b", processo: "segundo", versao_de: "a" },
          { id: "c", processo: "le" },
        ];
        const ligacoes = [liga("a", "b"), liga("b", "c", { passa: { x: "{{entrega.a.s}}" } })];
        const bloco = definir(ligacoes, { nos, compartilhado: [] });
        expect(defeito(bloco, texto, texto)).toBeUndefined();
        expect(defeito(bloco, texto, numero)).toBe("encaixe não combina: numero em texto (c)");
      });
    });

    test("dadas duas peças de tipos diferentes com o mesmo id de versão, quando arquiva, então não confunde uma com a outra", async () => {
      await funcao("somar", "aprovada");
      const { versao_id } = await publicar(processo("usa", [etapa("e", { quem: "funcao", funcao: "somar" })]));
      const l = new Lote(s, voce.autor);
      const dono = l.criar("bloco", { nome: "outro" });
      const definicao = Pecas.Bloco.parse({
        ...{ peca: "bloco", nome: "outro", recebe: [], comeca_em: "a", comeca_com: [{ tipo: "manual" }] },
        ...{ nos: [{ id: "a", processo: "usa" }], ligacoes: [] },
      });
      const publicada_em = s.relogio.agora();
      l.criar("versao_bloco", { id: versao_id, bloco_id: dono.id, numero: 1, definicao, publicada_em });
      await gravar(b.banco, l);
      const erro = await erroDe(arquivarPeca(s, voce, { peca: "funcao", nome: "somar", arquivada: true }));
      expect(erro.efeito).toEqual(["o processo usa usa"]);
    });

    test("dada uma função que faz a etapa sozinha, quando pede uma conexão que a etapa não liberou, então recusa", async () => {
      await funcao("somar", "aprovada", [{ tipo: "api", conexao: "correio", acao: "enviar" }]);
      const faz = (mais: object = {}) => processo("p", [etapa("e", { quem: "funcao", funcao: "somar", ...mais })]);
      expect((await erroDe(publicar(faz()))).mensagem).toBe(
        "a função somar precisa de enviar em correio, que a etapa não liberou",
      );
      const api = [{ conexao: "correio", acoes: ["enviar"] }];
      expect((await publicar(faz({ conexoes: { api } }))).avisos).toEqual([]);
      // A definição guardada é a que o usuário escreveu.
      const [[versao]] = await b.banco.buscar({ tabela: "versao_modelo_processo", onde: { numero: 1 } });
      expect(versao?.definicao).toEqual(faz({ conexoes: { api } }));
    });

    test("dado um histórico enorme de usos antigos, quando arquiva ou publica, então só conta o que vale hoje", async () => {
      await funcao("somar", "aprovada");
      await publicar(processo("p"));
      // Seis mil versões que usavam a função, e a que vale hoje não usa.
      const [[p]] = await b.banco.buscar({ tabela: "modelo_processo", onde: { nome: "p" } });
      const n = "WITH RECURSIVE n(i) AS (SELECT 2 UNION ALL SELECT i+1 FROM n WHERE i<6001)";
      await b.ler(`${n} INSERT INTO versao_modelo_processo(id,modelo_id,numero,definicao,publicada_em,criado_em,criado_por_id)
        SELECT 'velha-'||i,'${p?.id}',i,'{}','x','x','pessoa' FROM n`);
      await b.ler(`${n} INSERT INTO uso_peca(dona_entidade,dona_id,onde,peca,peca_nome,acao,opcional)
        SELECT 'versao_modelo_processo','velha-'||i,'e','funcao','somar','',0 FROM n`);
      const arquivada = await arquivarPeca(s, voce, { peca: "funcao", nome: "somar", arquivada: true });
      expect(arquivada).toEqual({ situacao: "arquivado" });
    });

    test("dado um processo grande, quando publica, então cabe no limite de idas ao banco", async () => {
      const muitas = Array.from({ length: 40 }, (_, i) =>
        etapa(`e${i}`, { skill: ["a", "b"], ...(i ? { recebe: { x: `{{e${i - 1}.s}}` } } : {}) }),
      );
      const antes = b.idas();
      await publicar(processo("grande", muitas));
      expect(b.idas() - antes).toBeLessThanOrEqual(4);
    });
  });
}
