// O lote: tudo o que um passo muda, junto. Entra inteiro, com o histórico e os avisos, ou não entra nada (MOTOR.md §6).
import type { OrigemAcao, TipoEvento } from "@mhbos/contracts";
import { EditadoPorOutro } from "./erros.ts";
import type { Banco, Busca, Comando, GeradorDeId, Relogio } from "./portas.ts";
import { CONTROLE, formaDe, type Linha, PADROES, type Registro, type Tabela } from "./registros.ts";

/** Quem faz e por onde. Vai para o histórico de cada mudança. */
export type Autor = { ator_id: string; origem: OrigemAcao; execucao_id?: string; sugestao_id?: string };

/** O que tem versão: só nele dá para saber se alguém mexeu no meio do caminho. */
type ComVersao = { id: string; versao_registro: number };
type Campos<T extends Tabela> = Partial<Omit<Linha<T>, "id" | (typeof CONTROLE)[number]>>;

/** As ligações simples não têm linha própria no histórico: contam na do dono. */
export const SEM_HISTORICO: ReadonlySet<Tabela> = new Set<Tabela>(["uso_peca", "versao_processo_sequencia"]);
/** Nestas só o próprio lote escreve: o aviso tem número, e o histórico acompanha cada mudança. */
export const SO_DO_LOTE: ReadonlySet<Tabela> = new Set<Tabela>(["evento_historico", "evento_sistema"]);

/** Uma cópia só do lote: mexer depois no valor original não muda o que vai ser gravado. */
const copiar = <V>(v: V): V => (v && typeof v === "object" ? structuredClone(v) : v);

/** Congela tudo o que há dentro: depois de pronto, um comando não muda mais. */
function congelar<V>(v: V): V {
  if (v && typeof v === "object" && !Object.isFrozen(v)) {
    Object.freeze(v);
    for (const x of Object.values(v)) congelar(x);
  }
  return v;
}

/** Os comandos que saíram de um lote, e de mais nenhum lugar. */
const DE_UM_LOTE = new WeakSet<readonly Comando[]>();
/**
 * O banco só grava o que um lote montou, do jeito que ele montou. Comandos feitos à mão, copiados ou mexidos são recusados:
 * é assim que nenhuma mudança entra sem o histórico dela, e nenhum histórico conta outra coisa.
 */
export const veioDeUmLote = (comandos: readonly Comando[]): boolean => DE_UM_LOTE.has(comandos);

/** Dois valores iguais, sem olhar a ordem das chaves. */
export function igual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
  const [x, y] = [a as Registro, b as Registro];
  const chaves = Object.keys(x).filter((c) => x[c] !== undefined);
  return (
    chaves.length === Object.keys(y).filter((c) => y[c] !== undefined).length && chaves.every((c) => igual(x[c], y[c]))
  );
}

export class Lote {
  readonly #comandos: Comando[] = [];
  #soUmaVez = false;
  /** O mesmo para tudo o que entra junto: acha depois o que foi feito de uma vez só. */
  readonly correlacao: string;
  readonly #momento: string;
  readonly #versoes = new Map<string, number>();
  readonly #ids: GeradorDeId;
  readonly #autor: Autor;

  constructor(de: { relogio: Relogio; ids: GeradorDeId }, autor: Autor, correlacao?: string) {
    this.#ids = de.ids;
    this.#autor = { ...autor };
    this.#momento = de.relogio.agora();
    this.correlacao = correlacao ?? de.ids.novo();
  }

  get vazio(): boolean {
    return this.#comandos.length === 0;
  }

  /** O que vai ser gravado, na ordem. É uma cópia fechada: ninguém mexe nela. */
  get comandos(): readonly Comando[] {
    if (this.#soUmaVez && !this.#comandos.some((c) => "historico" in c && c.historico)) {
      throw new Error("para valer uma vez só, o lote precisa criar ou mudar algum registro");
    }
    const chave: Comando[] = this.#soUmaVez ? [{ faz: "so_uma_vez", correlacao: this.correlacao }] : [];
    const comandos = congelar([...chave, ...copiar(this.#comandos)]);
    DE_UM_LOTE.add(comandos);
    return comandos;
  }

  /**
   * Para o que não pode se repetir, como um pedido que chegou duas vezes: a correlação é a chave do pedido.
   * Se um lote com a mesma chave já entrou, este não entra (JaFeito), nem que os dois cheguem juntos.
   */
  soUmaVez(): this {
    this.#soUmaVez = true;
    return this;
  }

  /** Cria um registro e devolve como ele fica. O id pode vir pronto, para outro registro do lote apontar para ele. */
  criar<T extends Tabela>(tabela: T, campos: Campos<T> & { id?: string }): Linha<T> {
    if (SO_DO_LOTE.has(tabela)) throw new Error(`${tabela} não se cria direto: o lote cuida disso`);
    this.#conferirCampos(tabela, campos);
    const { colunas, obrigatorias, nulas } = formaDe(tabela);
    const automaticos: Registro = {
      id: this.#ids.novo(),
      criado_em: this.#momento,
      criado_por_id: this.#autor.ator_id,
      versao_registro: 1,
      ...PADROES[tabela],
    };
    const dado = campos as Registro;
    const registro = Object.fromEntries(colunas.map((c) => [c, copiar(dado[c]) ?? automaticos[c] ?? null]));
    const faltam = obrigatorias.filter((c) => registro[c] === null && !(dado[c] === null && nulas.has(c)));
    if (faltam.length) throw new Error(`falta dizer ${faltam.join(", ")} ao criar ${tabela}`);
    const historico = SEM_HISTORICO.has(tabela)
      ? null
      : this.#historico(tabela, String(registro.id), "criar", { depois: registro });
    if (colunas.includes("versao_registro")) this.#versoes.set(`${tabela}:${registro.id}`, 1);
    this.#comandos.push({ faz: "criar", tabela, registro, historico });
    return copiar(registro) as Linha<T>;
  }

  /** Muda um registro lido e devolve como ele fica. Se alguém mudou antes, o lote inteiro cai. Sem nada diferente, não grava. */
  mudar<T extends Tabela>(tabela: T, lido: Linha<T> & ComVersao, campos: Campos<T>): Linha<T> & ComVersao {
    this.#conferirCampos(tabela, campos);
    if ("id" in campos) throw new Error(`o id de ${tabela} não muda`);
    const antes = lido as Registro;
    const novos = Object.entries(campos).filter(([c, v]) => v !== undefined && !igual(antes[c], v));
    if (!novos.length) return lido;
    return this.#alterar(tabela, lido, Object.fromEntries(novos.map(([c, v]) => [c, copiar(v)])), "alterar");
  }

  /** Nada é apagado de verdade: o registro some das telas e continua guardado. */
  excluir<T extends Tabela>(tabela: T, lido: Linha<T> & ComVersao): Linha<T> & ComVersao {
    if (!formaDe(tabela).colunas.includes("excluido_em")) throw new Error(`${tabela} não se exclui`);
    if ((lido as Registro).excluido_em) return lido;
    return this.#alterar(tabela, lido, { excluido_em: this.#momento }, "excluir");
  }

  /** Não muda o registro, mas só deixa o lote entrar se ele ainda for o que foi lido. */
  conferir<T extends Tabela>(tabela: T, lido: Linha<T> & ComVersao): void {
    this.#conferirVersao(tabela, lido);
    this.#comandos.push({ faz: "conferir", tabela, id: lido.id, versao: lido.versao_registro });
  }

  /**
   * Só deixa o lote entrar se esta busca ainda achar a mesma quantidade. Pega quem chegou ou saiu.
   * Quem continua lá e mudou se pega com conferir: para garantir que o grupo é o mesmo, usam-se os dois.
   */
  conferirQuantos(busca: Busca, quantos: number): void {
    if (busca.limite !== undefined) throw new Error("só se confere a quantidade de uma busca que lê tudo");
    this.#comandos.push({ faz: "conferir_quantos", busca: copiar(busca), quantos });
  }

  /** Um aviso para quem ouve: o agente, os gatilhos e os lembretes. Só ids, datas, números e palavras do sistema. */
  avisar(tipo: TipoEvento, tabela: string, id: string, dados?: Record<string, string | number | boolean | null>): void {
    const aviso = { id: this.#ids.novo(), tipo, entidade: tabela, entidade_id: id, dados: copiar(dados) ?? null };
    this.#comandos.push({
      faz: "avisar",
      aviso: { ...aviso, criado_em: this.#momento, criado_por_id: this.#autor.ator_id },
    });
  }

  #alterar<T extends Tabela>(
    tabela: T,
    lido: Linha<T> & ComVersao,
    campos: Registro,
    acao: "alterar" | "excluir",
  ): Linha<T> & ComVersao {
    this.#conferirVersao(tabela, lido);
    const antes = lido as Registro;
    // A versão vai junto na diferença: é ela que põe as mudanças de um registro em ordem, e não a hora nem o id.
    const diferenca = Object.fromEntries(
      Object.entries({ ...campos, versao_registro: lido.versao_registro + 1 }).map(([c, v]) => [
        c,
        { antes: copiar(antes[c]) ?? null, depois: v },
      ]),
    );
    const controle = {
      alterado_em: this.#momento,
      alterado_por_id: this.#autor.ator_id,
      versao_registro: lido.versao_registro + 1,
    };
    const historico = this.#historico(tabela, lido.id, acao, {
      diferenca,
      ...(acao === "excluir" ? { antes: copiar(lido) } : {}),
    });
    this.#versoes.set(`${tabela}:${lido.id}`, controle.versao_registro);
    this.#comandos.push({
      faz: "mudar",
      tabela,
      id: lido.id,
      versao: lido.versao_registro,
      campos: { ...campos, alterado_em: controle.alterado_em, alterado_por_id: controle.alterado_por_id },
      historico,
    });
    return { ...lido, ...copiar(campos), ...controle };
  }

  #historico(tabela: Tabela, id: string, acao: string, oque: Registro): Registro {
    return {
      id: this.#ids.novo(),
      momento: this.#momento,
      ator_id: this.#autor.ator_id,
      origem: this.#autor.origem,
      entidade: tabela,
      entidade_id: id,
      acao,
      antes: null,
      depois: null,
      diferenca: null,
      ...oque,
      sugestao_id: this.#autor.sugestao_id ?? null,
      execucao_id: this.#autor.execucao_id ?? null,
      correlacao: this.correlacao,
    };
  }

  #conferirCampos(tabela: Tabela, campos: object): void {
    const { colunas } = formaDe(tabela);
    for (const c of Object.keys(campos)) {
      if (!colunas.includes(c)) throw new Error(`${tabela} não tem ${c}`);
      if ((CONTROLE as readonly string[]).includes(c)) throw new Error(`${c} é preenchido pelo sistema`);
    }
  }

  /** Dois comandos sobre o mesmo registro andam em sequência: o segundo usa o que o primeiro devolveu. */
  #conferirVersao(tabela: Tabela, lido: ComVersao): void {
    if (!Number.isInteger(lido.versao_registro)) throw new Error(`${tabela} só se cria: o registro não muda`);
    const aqui = this.#versoes.get(`${tabela}:${lido.id}`);
    if (aqui !== undefined && aqui !== lido.versao_registro) {
      throw new Error(`${tabela} já mudou neste lote: use o registro que a mudança anterior devolveu`);
    }
  }
}

/** Grava o lote. Lote vazio não vai ao banco. */
export async function gravar(banco: Banco, lote: Lote): Promise<void> {
  if (!lote.vazio) await banco.gravar(lote.comandos);
}

/**
 * Roda um passo inteiro de novo quando outro mudou o registro no meio: ler, decidir e gravar.
 * O passo tem de começar pela leitura. Só serve para o que o sistema decide sozinho; quando é uma pessoa, ela vê o aviso e escolhe.
 */
export async function insistir<R>(passo: () => Promise<R>, vezes = 3): Promise<R> {
  for (let vez = 1; ; vez++) {
    try {
      return await passo();
    } catch (erro) {
      if (!(erro instanceof EditadoPorOutro) || vez >= vezes) throw erro;
    }
  }
}
