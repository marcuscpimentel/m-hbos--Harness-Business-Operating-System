// Os encaixes: as conferências dos contratos, e o que elas ainda deixam passar.
// Os complementos daqui vão para as especificações na próxima versão. Quando chegarem aos contratos, saem daqui.
import { conferirBloco, conferirProcesso, type EstadoFuncao, LigacaoQuebrada, Pecas } from "@mhbos/contracts";

type Processo = Pecas.Processo;
type Bloco = Pecas.Bloco;
export type Processos = Record<string, Processo | undefined>;
export type Funcoes = Record<string, EstadoFuncao | undefined>;

/** Nomes que todo objeto do JavaScript já tem. Como apelido, chave ou peça, seriam achados mesmo sem existir. */
const daLinguagem = (nome: string): boolean => nome in Object.prototype;

// Os mesmos pares que os contratos aceitam ao ligar um processo ao outro.
const PARECIDOS = [
  ["texto", "texto_longo", "opcao"],
  ["arquivo", "link"],
];
const combina = (sai: string, entra: string): boolean =>
  sai === entra || sai === "json" || entra === "json" || PARECIDOS.some((g) => g.includes(sai) && g.includes(entra));

/** Os processos que um lugar do bloco pode rodar: um, ou as opções entre as quais ele escolhe. */
export const processosDoLugar = (n: Bloco["nos"][number]): string[] =>
  n.processo ? [n.processo] : Object.values(n.processo_por?.opcoes ?? {});

/** Encaixe errado dá erro. Devolve os avisos. */
export function conferirEncaixesDoProcesso(p: Processo, funcoes: Funcoes): string[] {
  const nomes = [
    ...p.recebe.map((r) => r.chave),
    ...p.etapas.flatMap((e) => [
      e.apelido,
      ...e.entrega.map((x) => x.chave),
      ...(e.funcoes ?? []).map((f) => f.funcao),
      ...(e.funcao ? [e.funcao] : []),
      ...Pecas.referencias(e.recebe ?? {}).flatMap((r) => r.split(".").slice(0, 2)),
    ]),
    ...(p.entrega ?? []).flatMap((x) => [x.chave, x.de ?? ""]),
    ...(p.resultado_de ?? []),
  ];
  const ruim = nomes.find(daLinguagem);
  if (ruim) throw new LigacaoQuebrada(`${p.nome}: ${ruim} é um nome reservado do sistema. Use outro`);

  // A função que faz a etapa sozinha também só usa o que a etapa liberou. Se ela ainda não está pronta, quem publica é avisado.
  const avisos: string[] = [];
  const etapas = p.etapas.map((e) => {
    if (!e.funcao) return e;
    const estado = funcoes[e.funcao]?.estado;
    if (estado === "aprovada" || estado === "a_conferir") {
      return { ...e, funcoes: [...(e.funcoes ?? []), { funcao: e.funcao }] };
    }
    avisos.push(estado ? `a função ${e.funcao} ainda não foi aprovada` : `falta instalar a função ${e.funcao}`);
    return e;
  });
  const doContrato = conferirProcesso({ ...p, etapas } as Processo, funcoes);

  for (const x of p.entrega ?? []) {
    const tipo = p.etapas.find((e) => e.apelido === x.de)?.entrega.find((y) => y.chave === x.chave)?.tipo;
    if (tipo && !combina(tipo, x.tipo)) {
      throw new LigacaoQuebrada(`${p.nome}: a entrega ${x.chave} diz ${x.tipo}, e ${x.de} entrega ${tipo}`);
    }
  }
  return [...doContrato, ...avisos];
}

/** Quem repassa um valor como json não apaga o que se sabe dele: se a etapa diz o tipo, é esse que chega na outra ponta. */
function comTiposDeVerdade(p: Processo): Processo {
  if (!p.entrega?.some((x) => x.tipo === "json")) return p;
  const daEtapa = (x: { chave: string; de?: string }) =>
    p.etapas.find((e) => e.apelido === x.de)?.entrega.find((y) => y.chave === x.chave)?.tipo;
  return { ...p, entrega: p.entrega.map((x) => (x.tipo === "json" ? { ...x, tipo: daEtapa(x) ?? x.tipo } : x)) };
}

type Lugar = Bloco["nos"][number];
/** O que um lugar pode gravar com um nome, com o tipo de cada um: um processo, ou qualquer das opções dele. */
const tiposDoLugar = (n: Lugar, processos: Processos, tirar: (p: Processo) => { chave: string; tipo: string }[]) =>
  processosDoLugar(n).flatMap((nome) => {
    const p = processos[nome];
    return p ? tirar(p) : [];
  });
const compartilhadas = (chave: string) => (p: Processo) =>
  p.etapas.filter((e) => e.compartilha?.includes(chave)).flatMap((e) => e.entrega.filter((x) => x.chave === chave));
const entregues = (chave: string) => (p: Processo) =>
  (p.entrega?.length ? p.entrega : (p.etapas.at(-1)?.entrega ?? [])).filter((x) => x.chave === chave);

/** Dá para ir de um lugar a outro pelas ligações que começam algo? Quem troca o valor fecha a passagem, menos para o que começa junto com ele. */
function chega(b: Bloco, de: string, ate: string, troca: ReadonlySet<string> = new Set()): boolean {
  const vistos = new Set<string>();
  const frente = [de];
  while (frente.length) {
    const daqui = frente.pop();
    for (const l of b.ligacoes) {
      const comecaJunto = l.tipo === "inicio_inicio";
      if (l.de !== daqui || !(comecaJunto || l.tipo === "termino_inicio")) continue;
      if (daqui !== de && troca.has(daqui) && !comecaJunto) continue;
      if (l.para === ate) return true;
      if (!vistos.has(l.para)) {
        vistos.add(l.para);
        frente.push(l.para);
      }
    }
  }
  return false;
}

/**
 * Um valor que vários lugares gravam: o tipo de cada um que pode ser o último antes de quem lê tem de servir.
 * Quem está num caminho à parte também conta, porque pode gravar antes. Quem só grava depois da leitura, não.
 */
function conferirQuemGrava(b: Bloco, processos: Processos): void {
  const lugar = new Map(b.nos.map((n) => [n.id, n]));
  for (const l of b.ligacoes) {
    const leitor = lugar.get(l.para);
    // Quem espera todos os itens recebe uma lista, e o contrato já confere.
    if (!leitor || leitor.espera === "todos_os_itens") continue;
    for (const [entrada, valor] of Object.entries(l.passa ?? {})) {
      const [origem, a, c] =
        (typeof valor === "string" ? Pecas.PADRAO_REFERENCIA.exec(valor)?.[1] : "")?.split(".") ?? [];
      let quem: Lugar[];
      let tirar: ReturnType<typeof entregues>;
      if (origem === "bloco" && a) {
        const grava = b.compartilhado?.find((x) => x.chave === a)?.grava ?? [];
        quem = b.nos.filter((n) => grava.includes(n.id));
        tirar = compartilhadas(a);
      } else if ((origem === "entrega" || origem === "aprovada") && a && c) {
        quem = b.nos.filter((n) => n.id === a || n.versao_de === a);
        tirar = entregues(c);
      } else continue;
      const gravam = quem
        .map((n) => ({ id: n.id, tipos: tiposDoLugar(n, processos, tirar).map((x) => x.tipo) }))
        .filter((g) => g.tipos.length);
      // A última versão aprovada pode ser uma antiga: uma versão nova não fecha a passagem.
      const troca = new Set(origem === "aprovada" ? [] : gravam.map((g) => g.id));
      const podem = gravam.filter(
        (g) =>
          chega(b, g.id, leitor.id, troca) ||
          (g.id !== leitor.id && !chega(b, g.id, leitor.id) && !chega(b, leitor.id, g.id)),
      );
      const aceitos = tiposDoLugar(leitor, processos, (p) => p.recebe.filter((r) => r.chave === entrada));
      for (const sai of new Set(podem.flatMap((g) => g.tipos))) {
        const ruim = aceitos.find((r) => !combina(sai, r.tipo));
        if (ruim) throw new LigacaoQuebrada(`encaixe não combina: ${sai} em ${ruim.tipo} (${leitor.id})`);
      }
    }
  }
}

/** O que há de errado no bloco, se há, e os avisos. */
export function conferirEncaixesDoBloco(b: Bloco, processos: Processos): { defeito?: string; avisos: string[] } {
  try {
    const deVerdade = Object.fromEntries(
      Object.entries(processos).map(([nome, p]) => [nome, p && comTiposDeVerdade(p)]),
    ) as Processos;
    for (const c of b.compartilhado ?? []) {
      for (const n of b.nos.filter((n) => c.grava.includes(n.id))) {
        const errado = tiposDoLugar(n, processos, compartilhadas(c.chave)).find((x) => !combina(x.tipo, c.tipo));
        if (errado) {
          throw new LigacaoQuebrada(`${n.id} compartilha ${c.chave} como ${errado.tipo}, e o bloco espera ${c.tipo}`);
        }
      }
    }
    const avisos = conferirBloco(b, deVerdade);
    conferirQuemGrava(b, deVerdade);
    return { avisos };
  } catch (e) {
    if (e instanceof LigacaoQuebrada) return { defeito: e.message, avisos: [] };
    throw e;
  }
}
