// A biblioteca: publicar etapas e processos, copiar um modelo e arquivar uma peça.
// Publicar é conferir tudo antes e gravar uma versão nova. As versões antigas ficam, e o que está rodando não muda.
import { LigacaoQuebrada as EncaixeQuebrado, type Pecas } from "@mhbos/contracts";
import {
  conferirEncaixesDoBloco,
  conferirEncaixesDoProcesso,
  type Funcoes,
  type Processos,
  processosDoLugar,
} from "./encaixes.ts";
import { EditadoPorOutro, LigacaoQuebrada, NaoEncontrado, PrecisaConfirmar, RegraViolada } from "./erros.ts";
import { gravar, type Lote } from "./lote.ts";
import type { Banco, Busca } from "./portas.ts";
import type { Linha } from "./registros.ts";
import { abrirLote, type Chamada, operar, type Servicos } from "./servicos.ts";

type Etapa = Pecas.Etapa;
type Processo = Pecas.Processo;

/** O máximo que se lê de uma vez. Passar disso é erro, e não lista cortada. */
const MUITOS = 5000;

export type Publicada = { nome: string; versao_id: string; numero: number; avisos: string[] };
type Uso = {
  onde: string;
  peca: "funcao" | "skill" | "tabela" | "conexao";
  peca_nome: string;
  acao: string;
  opcional: boolean;
};

const umaVez = <T>(lista: T[]): T[] => [...new Set(lista)];

/** Tudo o que as etapas usam: conexões e tabelas, funções e skills. Uma linha por etapa, peça e ação. */
export function usosDasEtapas(etapas: readonly Etapa[]): Uso[] {
  const usos = new Map<string, Uso>();
  const anotar = (u: Uso): void => {
    const chave = JSON.stringify([u.onde, u.peca, u.peca_nome, u.acao]);
    const antes = usos.get(chave);
    // Pedida duas vezes, só é opcional se for nas duas.
    usos.set(chave, { ...u, opcional: u.opcional && (antes?.opcional ?? true) });
  };
  for (const e of etapas) {
    const onde = e.apelido;
    for (const [tipo, lista] of Object.entries(e.conexoes ?? {})) {
      const peca = tipo === "tabelas" ? "tabela" : "conexao";
      for (const c of lista ?? []) {
        for (const acao of c.acoes) anotar({ onde, peca, peca_nome: c.conexao, acao, opcional: c.opcional ?? false });
      }
    }
    for (const f of e.funcoes ?? []) anotar({ onde, peca: "funcao", peca_nome: f.funcao, acao: "", opcional: false });
    if (e.funcao) anotar({ onde, peca: "funcao", peca_nome: e.funcao, acao: "faz_a_etapa", opcional: false });
    for (const k of e.skill ?? []) anotar({ onde, peca: "skill", peca_nome: k, acao: "", opcional: false });
  }
  return [...usos.values()];
}

/** As funções citadas: o estado de cada uma, e o registro dela. Vale a aprovada mais nova e, se não há, a mais nova. */
async function lerFuncoes(banco: Banco, nomes: string[]): Promise<{ donas: Linha<"funcao">[]; funcoes: Funcoes }> {
  if (!nomes.length) return { donas: [], funcoes: {} };
  const [donas] = await banco.buscar({ tabela: "funcao", onde: { nome: nomes, excluido_em: null } });
  const ultima = (funcao_id: string, mais: object) =>
    ({
      tabela: "versao_funcao",
      onde: { funcao_id, excluido_em: null, ...mais },
      ordem: { coluna: "numero", desce: true },
      limite: 1,
    }) as const;
  const lidas = await banco.buscar(...donas.flatMap((f) => [ultima(f.id, { estado: "aprovada" }), ultima(f.id, {})]));
  const funcoes = donas.map((f, i) => {
    const vale = lidas[i * 2]?.[0] ?? lidas[i * 2 + 1]?.[0];
    return [f.nome, vale && { estado: vale.estado, definicao: vale.definicao as Pecas.Funcao }];
  });
  return { donas, funcoes: Object.fromEntries(funcoes) };
}

/** Uma busca que pesou na decisão, e quantos ela achou: a gravação cai se aparecer mais alguém. */
type Lido = { busca: Busca; quantos: number };
type Dono = Linha<"modelo_processo"> | Linha<"modelo_etapa"> | Linha<"bloco">;
type Dona = { tabela: "modelo_processo" | "modelo_etapa" | "bloco"; dono: Dono; definicao: unknown };
const ativa = (d: Dona): boolean => d.dono.situacao === "ativo";

/**
 * As peças que usam outra, na versão atual, em ordem de nome. As arquivadas vêm junto: podem voltar bem na hora da gravação.
 * Se alguém publica entre uma leitura e outra, o que foi lido não combina, e tudo começa de novo.
 */
async function donasDoUso(
  banco: Banco,
  peca: "processo" | "funcao",
  nome: string,
): Promise<{ donas: Dona[]; lido: Lido }> {
  const busca: Busca = { tabela: "uso_peca", onde: { peca, peca_nome: nome }, atual: true, teto: MUITOS };
  const [usos] = await banco.buscar(busca);
  const lido = { busca, quantos: usos.length };
  if (!usos.length) return { donas: [], lido };
  const de = (entidade: string) => ({
    id: umaVez(usos.filter((u) => u.dona_entidade === entidade).map((u) => u.dona_id)),
  });
  const [deProcesso, deBloco, deEtapa] = await banco.buscar(
    { tabela: "versao_modelo_processo", onde: de("versao_modelo_processo"), teto: MUITOS },
    { tabela: "versao_bloco", onde: de("versao_bloco"), teto: MUITOS },
    { tabela: "versao_modelo_etapa", onde: de("versao_modelo_etapa"), teto: MUITOS },
  );
  const ordem = { coluna: "nome" } as const;
  const [processos, blocos, etapas] = await banco.buscar(
    { tabela: "modelo_processo", onde: { id: deProcesso.map((v) => v.modelo_id) }, ordem, teto: MUITOS },
    { tabela: "bloco", onde: { id: deBloco.map((v) => v.bloco_id) }, ordem, teto: MUITOS },
    { tabela: "modelo_etapa", onde: { id: deEtapa.map((v) => v.modelo_id) }, ordem, teto: MUITOS },
  );
  const juntar = (
    tabela: Dona["tabela"],
    donos: Dono[],
    versoes: { dono: string; numero: number; definicao: unknown }[],
  ): Dona[] => {
    const versao = new Map(versoes.map((v) => [v.dono, v]));
    return donos.map((dono) => {
      const v = versao.get(dono.id);
      if (v?.numero !== dono.versao_atual || dono.excluido_em) throw new EditadoPorOutro(tabela, dono.id);
      return { tabela, dono, definicao: v.definicao };
    });
  };
  const doModelo = <V extends { modelo_id: string }>(v: V) => ({ ...v, dono: v.modelo_id });
  return {
    donas: [
      ...juntar("modelo_processo", processos, deProcesso.map(doModelo)),
      ...juntar(
        "bloco",
        blocos,
        deBloco.map((v) => ({ ...v, dono: v.bloco_id })),
      ),
      ...juntar("modelo_etapa", etapas, deEtapa.map(doModelo)),
    ],
    lido,
  };
}

/** A gravação cai se aparecer mais alguém, ou se alguém dos que já estavam mudar. */
function guardarDonas(l: Lote, { donas, lido }: { donas: Dona[]; lido: Lido }): void {
  l.conferirQuantos(lido.busca, lido.quantos);
  for (const d of donas) l.conferir(d.tabela, d.dono);
}

type DosBlocos = { modelos: Linha<"modelo_processo">[]; processos: Processos };

/** A versão atual de cada processo que os blocos usam, contando as opções de um lugar que escolhe o processo. */
async function processosDosBlocos(banco: Banco, blocos: Pecas.Bloco[]): Promise<DosBlocos> {
  const nome = umaVez(blocos.flatMap((b) => b.nos.flatMap(processosDoLugar)));
  if (!nome.length) return { modelos: [], processos: {} };
  const [modelos] = await banco.buscar({ tabela: "modelo_processo", onde: { nome, excluido_em: null }, teto: MUITOS });
  const [versoes] = await banco.buscar({
    tabela: "versao_modelo_processo",
    onde: { modelo_id: modelos.map((m) => m.id) },
    atual: true,
    teto: MUITOS,
  });
  const definicao = new Map(versoes.map((v) => [v.modelo_id, v.definicao as Processo]));
  return { modelos, processos: Object.fromEntries(modelos.map((m) => [m.nome, definicao.get(m.id)])) };
}

/**
 * Um processo que quebra um bloco ativo não é publicado. Só conta o que esta mudança quebra:
 * se o bloco já não encaixava antes, avisa, senão nem o conserto passaria.
 * Vale também para um processo arquivado: se ele mudasse sem encaixar, voltaria quebrando o bloco.
 * Põe no lote o que pesou na decisão.
 */
async function conferirBlocosQueUsam(banco: Banco, l: Lote, p: Processo): Promise<string[]> {
  const usam = await donasDoUso(banco, "processo", p.nome);
  guardarDonas(l, usam);
  const ativos = usam.donas.filter((d) => d.tabela === "bloco" && ativa(d)).map((d) => d.definicao as Pecas.Bloco);
  const { modelos, processos } = await processosDosBlocos(banco, ativos);
  for (const m of modelos) if (m.nome !== p.nome) l.conferir("modelo_processo", m);
  const erros: string[] = [];
  const avisos: string[] = [];
  for (const bloco of ativos) {
    const antes = conferirEncaixesDoBloco(bloco, processos);
    const depois = conferirEncaixesDoBloco(bloco, { ...processos, [p.nome]: p });
    if (!depois.defeito) {
      const novos = depois.avisos.filter((a) => !antes.avisos.includes(a));
      avisos.push(...novos.map((a) => `o bloco ${bloco.nome}: ${a}`));
    } else if (antes.defeito) avisos.push(`o bloco ${bloco.nome} já não encaixava: ${depois.defeito}`);
    else erros.push(`o bloco ${bloco.nome} deixaria de encaixar: ${depois.defeito}`);
  }
  if (erros.length) throw new LigacaoQuebrada(erros);
  return avisos;
}

/** O bloco só volta se tudo o que ele usa está ativo e encaixa: enquanto estava arquivado, os processos podiam mudar à vontade. */
async function conferirVolta(banco: Banco, l: Lote, dono: Linha<"bloco">): Promise<void> {
  const [[versao]] = await banco.buscar({
    tabela: "versao_bloco",
    onde: { bloco_id: dono.id, numero: dono.versao_atual },
  });
  const bloco = versao?.definicao as Pecas.Bloco;
  const { modelos, processos } = await processosDosBlocos(banco, [bloco]);
  for (const m of modelos) l.conferir("modelo_processo", m);
  const parados = modelos.filter((m) => m.situacao === "arquivado").map((m) => m.nome);
  if (parados.length) {
    throw new LigacaoQuebrada(parados.map((n) => `o bloco ${dono.nome} usa o processo ${n}, que está arquivado`));
  }
  const { defeito } = conferirEncaixesDoBloco(bloco, processos);
  if (defeito) throw new LigacaoQuebrada([`o bloco ${dono.nome} não encaixa mais: ${defeito}`]);
}

/** Troca o erro do contrato pelo do núcleo. Só o que é encaixe quebrado: um defeito do código continua aparecendo como defeito. */
function conferindo<R>(fazer: () => R): R {
  try {
    return fazer();
  } catch (e) {
    throw e instanceof EncaixeQuebrado ? new LigacaoQuebrada([e.message]) : e;
  }
}

/** Duas pessoas criando a mesma peça juntas: a segunda lê de novo, e a dela vira a versão seguinte. */
async function gravarPeca(s: Servicos, l: Lote, tabela: string, nome: string): Promise<void> {
  try {
    await gravar(s.banco, l);
  } catch (e) {
    if (e instanceof RegraViolada && e.erro.regra === `uq_${tabela}__nome`)
      throw new EditadoPorOutro(tabela, nome, undefined);
    throw e;
  }
}

/**
 * Grava a versão nova de um processo. Encaixe errado barra, e nada é gravado.
 * O que só impede de rodar, como uma função que falta instalar, vira aviso: dá para montar as peças em qualquer ordem.
 */
export const publicarProcesso = (
  s: Servicos,
  c: Chamada,
  pedido: { processo: Processo; nota_mudanca?: string },
): Promise<Publicada> => operar(s, c, () => gravarProcesso(s, c, pedido));

/** soNovo: se o nome já tem dono, recusa, em vez de gravar mais uma versão dele. */
async function gravarProcesso(
  s: Servicos,
  c: Chamada,
  pedido: { processo: Processo; nota_mudanca?: string },
  soNovo = false,
): Promise<Publicada> {
  const p = pedido.processo;
  const usos = usosDasEtapas(p.etapas);
  const [[modelo], setores] = await s.banco.buscar(
    { tabela: "modelo_processo", onde: { nome: p.nome, excluido_em: null } },
    { tabela: "setor", onde: { nome: p.setor ?? "", excluido_em: null } },
  );
  if (modelo && soNovo) throw new LigacaoQuebrada([`já existe um processo com o nome ${p.nome}`]);
  const nomes = umaVez(usos.filter((u) => u.peca === "funcao").map((u) => u.peca_nome));
  const { donas, funcoes } = await lerFuncoes(s.banco, nomes);
  const avisos = conferindo(() => conferirEncaixesDoProcesso(p, funcoes));
  for (const f of donas) if (f.situacao === "arquivado") avisos.push(`a função ${f.nome} está arquivada`);
  if (p.setor && !setores.length) avisos.push(`o setor ${p.setor} ainda não está cadastrado`);
  if (modelo?.situacao === "arquivado")
    avisos.push(`o processo ${p.nome} está arquivado: a versão nova fica guardada, mas ele não começa`);

  const l = abrirLote(s, c);
  // Duas mudanças que passam sozinhas podem não passar juntas: se algo que pesou aqui mudou, confere tudo de novo.
  for (const f of donas) l.conferir("funcao", f);
  if (modelo) avisos.push(...(await conferirBlocosQueUsam(s.banco, l, p)));
  // Setor escrito errado avisa, e não tira o processo do setor em que ele já está.
  const setor_id = setores[0]?.id ?? (p.setor ? (modelo?.setor_id ?? null) : null);
  const dados = { descricao: p.descricao ?? null, setor_id };
  const numero = (modelo?.versao_atual ?? 0) + 1;
  const dono = modelo
    ? l.mudar("modelo_processo", modelo, { ...dados, versao_atual: numero })
    : l.criar("modelo_processo", { nome: p.nome, ...dados });
  const versao = l.criar("versao_modelo_processo", {
    modelo_id: dono.id,
    numero,
    publicada_em: s.relogio.agora(),
    nota_mudanca: pedido.nota_mudanca ?? null,
    definicao: p,
  });
  for (const [i, e] of p.etapas.entries()) {
    l.criar("versao_processo_sequencia", {
      versao_modelo_processo_id: versao.id,
      ordem: i + 1,
      tipo: e.ponto ? "ponto" : "etapa",
      apelido: e.apelido,
    });
  }
  for (const u of usos) l.criar("uso_peca", { dona_entidade: "versao_modelo_processo", dona_id: versao.id, ...u });
  await gravarPeca(s, l, "modelo_processo", p.nome);
  return { nome: p.nome, versao_id: versao.id, numero, avisos: umaVez(avisos) };
}

/** Grava a versão nova de uma etapa da biblioteca, para usar em mais de um processo ou sozinha. */
export async function publicarEtapa(
  s: Servicos,
  c: Chamada,
  pedido: { etapa: Etapa; nota_mudanca?: string },
): Promise<{ nome: string; versao_id: string; numero: number; processos_conferidos: number }> {
  const e = pedido.etapa;
  if (e.ponto) throw new LigacaoQuebrada([`${e.nome}: um ponto de ancoragem é de um processo, e não da biblioteca`]);
  return operar(s, c, async () => {
    const [[modelo]] = await s.banco.buscar({ tabela: "modelo_etapa", onde: { nome: e.nome, excluido_em: null } });
    const l = abrirLote(s, c);
    const numero = (modelo?.versao_atual ?? 0) + 1;
    const dono = modelo
      ? l.mudar("modelo_etapa", modelo, { versao_atual: numero })
      : l.criar("modelo_etapa", { nome: e.nome });
    const versao = l.criar("versao_modelo_etapa", {
      modelo_id: dono.id,
      numero,
      publicada_em: s.relogio.agora(),
      nota_mudanca: pedido.nota_mudanca ?? null,
      definicao: e,
    });
    for (const u of usosDasEtapas([e])) {
      l.criar("uso_peca", { dona_entidade: "versao_modelo_etapa", dona_id: versao.id, ...u });
    }
    await gravarPeca(s, l, "modelo_etapa", e.nome);
    // O formato do processo ainda não diz quando uma etapa dele veio da biblioteca (pendência da F3-04). Até lá, não há o que conferir.
    return { nome: e.nome, versao_id: versao.id, numero, processos_conferidos: 0 };
  });
}

/** Cria um processo da empresa a partir de outro. A cópia é dela: mudar o original depois não mexe na cópia (D-133). */
export async function copiarModelo(
  s: Servicos,
  c: Chamada,
  pedido: { modelo: string; nome: string },
): Promise<Publicada> {
  return operar(s, c, async () => {
    const [[origem]] = await s.banco.buscar({
      tabela: "modelo_processo",
      onde: { nome: pedido.modelo, excluido_em: null },
    });
    if (!origem) throw new NaoEncontrado(`não existe o processo ${pedido.modelo}`);
    const [[versao]] = await s.banco.buscar({
      tabela: "versao_modelo_processo",
      onde: { modelo_id: origem.id, numero: origem.versao_atual },
    });
    if (!versao) throw new NaoEncontrado(`o processo ${pedido.modelo} não tem a versão ${origem.versao_atual}`);
    const { versao: _numero, ...definicao } = versao.definicao as Processo;
    const copia = {
      processo: { ...definicao, nome: pedido.nome },
      nota_mudanca: `Copiado de ${pedido.modelo}, versão ${versao.numero}`,
    };
    return gravarProcesso(s, c, copia, true);
  });
}

export type PecaDaBiblioteca = "etapa" | "processo" | "bloco" | "funcao";
const TABELA = { etapa: "modelo_etapa", processo: "modelo_processo", bloco: "bloco", funcao: "funcao" } as const;
const ARTIGO = { etapa: "a etapa", processo: "o processo", bloco: "o bloco", funcao: "a função" } as const;

/** Quem aponta para a peça dentro da própria definição: começa ou pede quando termina, ou espera dela o que falta. */
async function quemAponta(banco: Banco, peca: "processo" | "bloco", nome: string): Promise<string[]> {
  const ativo = {
    onde: { situacao: "ativo", excluido_em: null },
    ordem: { coluna: "nome" },
    teto: MUITOS,
  } as const;
  const [processos, etapas, blocos] = await banco.buscar(
    { tabela: "modelo_processo", ...ativo },
    { tabela: "modelo_etapa", ...ativo },
    { tabela: "bloco", ...ativo },
  );
  const [deProcesso, deEtapa, deBloco] = await banco.buscar(
    { tabela: "versao_modelo_processo", onde: { modelo_id: processos.map((m) => m.id) }, atual: true, teto: MUITOS },
    { tabela: "versao_modelo_etapa", onde: { modelo_id: etapas.map((m) => m.id) }, atual: true, teto: MUITOS },
    { tabela: "versao_bloco", onde: { bloco_id: blocos.map((m) => m.id) }, atual: true, teto: MUITOS },
  );
  const como = (lista: Etapa[]): string[] => [
    ...(lista.some((e) => e.efeitos?.some((x) => x.op === `aplicar_${peca}` && x.dados[peca] === nome))
      ? ["começa esta peça ao terminar"]
      : []),
    ...(peca === "processo" && lista.some((e) => e.funcoes?.some((f) => f.quem_produz === nome))
      ? ["espera o que esta peça produz"]
      : []),
  ];
  const doProcesso = new Map(deProcesso.map((v) => [v.modelo_id, como((v.definicao as Processo).etapas)]));
  const daEtapa = new Map(deEtapa.map((v) => [v.modelo_id, como([v.definicao as Etapa])]));
  const pedem = new Set(
    deBloco
      .filter((v) => (v.definicao as Pecas.Bloco).regras?.ao_terminar_grava?.itens?.some((x) => x.bloco === nome))
      .map((v) => v.bloco_id),
  );
  return [
    ...processos.flatMap((m) => (doProcesso.get(m.id) ?? []).map((c) => `o processo ${m.nome} ${c}`)),
    ...etapas.flatMap((m) => (daEtapa.get(m.id) ?? []).map((c) => `a etapa ${m.nome} ${c}`)),
    ...(peca === "bloco"
      ? blocos.filter((m) => pedem.has(m.id)).map((m) => `o bloco ${m.nome} pede esta peça ao terminar`)
      : []),
  ];
}

const ARTIGO_DA_DONA = { modelo_processo: "o processo", modelo_etapa: "a etapa", bloco: "o bloco" } as const;

/** Quem para se a peça sair de uso. Põe no lote o que foi lido: se alguém passar a usar bem nessa hora, a gravação cai, e a pergunta aparece. */
async function quemUsa(
  banco: Banco,
  l: Lote,
  peca: PecaDaBiblioteca,
  dono: { id: string; nome: string },
): Promise<string[]> {
  const usa: string[] = [];
  if (peca === "processo" || peca === "funcao") {
    const usam = await donasDoUso(banco, peca, dono.nome);
    guardarDonas(l, usam);
    usa.push(...usam.donas.filter(ativa).map((d) => `${ARTIGO_DA_DONA[d.tabela]} ${d.dono.nome} usa`));
  }
  if (peca === "processo" || peca === "bloco") usa.push(...(await quemAponta(banco, peca, dono.nome)));
  const ler = async <const B extends Busca>(busca: B) => {
    const [achados] = await banco.buscar(busca);
    l.conferirQuantos(busca, achados.length);
    return achados;
  };
  const conta = (quantas: number, uma: string, varias: string): void => {
    if (quantas) usa.push(quantas === 1 ? `1 ${uma}` : `${quantas} ${varias}`);
  };
  const vale = { excluido_em: null } as const;
  if (peca !== "funcao") {
    const coluna = ({ etapa: "modelo_etapa_id", processo: "modelo_processo_id", bloco: "bloco_id" } as const)[peca];
    const rotinas = await ler({ tabela: "rotina", onde: { [coluna]: dono.id, ativa: true, ...vale }, teto: MUITOS });
    conta(rotinas.length, "rotina usa", "rotinas usam");
  }
  if (peca === "processo" || peca === "bloco") {
    const coluna = peca === "processo" ? "modelo_processo_id" : "bloco_id";
    const gatilhos = await ler({
      tabela: "gatilho_evento",
      onde: { [coluna]: dono.id, ativo: true, ...vale },
      teto: MUITOS,
    });
    conta(gatilhos.length, "gatilho usa", "gatilhos usam");
  }
  if (peca === "processo") {
    const partes = await ler({
      tabela: "mh_parte_context",
      onde: { modelo_processo_id: dono.id, ativa: true, ...vale },
      ordem: { coluna: "nome" },
      teto: MUITOS,
    });
    usa.push(...partes.map((x) => `só ele escreve a parte ${x.nome} do context`));
  }
  if (peca === "bloco") {
    const receitas = await ler({
      tabela: "mh_receita",
      onde: { bloco_id: dono.id, ativa: true, ...vale },
      ordem: { coluna: "receita" },
      teto: MUITOS,
    });
    usa.push(...umaVez(receitas.map((r) => `a receita ${r.receita} usa`)));
    const itens = await ler({
      tabela: "mh_item",
      onde: { bloco_id: dono.id, situacao: ["aguardando", "liberado"], ...vale },
      teto: MUITOS,
    });
    conta(itens.length, "item na lista espera para começar", "itens na lista esperam para começar");
  }
  return usa;
}

/** Tira uma peça de uso, ou traz de volta. Se alguém usa, mostra e espera a confirmação. O que está rodando continua. */
export async function arquivarPeca(
  s: Servicos,
  c: Chamada,
  pedido: { peca: PecaDaBiblioteca; nome: string; arquivada: boolean; confirmar?: boolean },
): Promise<{ situacao: "ativo" | "arquivado" }> {
  const { peca, nome } = pedido;
  const tabela = TABELA[peca];
  const situacao = pedido.arquivada ? "arquivado" : "ativo";
  return operar(s, c, async () => {
    const [[achada]] = await s.banco.buscar({ tabela, onde: { nome, excluido_em: null } });
    if (!achada) throw new NaoEncontrado(`não existe ${ARTIGO[peca]} ${nome}`);
    if (achada.situacao === situacao) return { situacao };
    const l = abrirLote(s, c);
    if (pedido.arquivada && !pedido.confirmar) {
      const usa = await quemUsa(s.banco, l, peca, achada);
      if (usa.length)
        throw new PrecisaConfirmar(`${ARTIGO[peca]} ${nome} está em uso. O que depende disso deixa de começar`, usa);
    }
    if (peca === "bloco" && !pedido.arquivada) await conferirVolta(s.banco, l, achada as Linha<"bloco">);
    l.mudar(tabela, achada as Linha<"modelo_processo">, { situacao });
    await gravar(s.banco, l);
    return { situacao };
  });
}
