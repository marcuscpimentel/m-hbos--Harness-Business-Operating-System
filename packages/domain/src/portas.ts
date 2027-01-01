// O que o núcleo pede ao mundo de fora. Quem responde são os adaptadores (D-036).
import type { Linha, Registro, Tabela } from "./registros.ts";

export interface Relogio {
  /** Agora, em UTC: 2027-01-04T12:00:00.000Z */
  agora(): string;
}

export interface GeradorDeId {
  /** Um identificador novo, em ordem de criação. */
  novo(): string;
}

type Simples = string | number | boolean;

/** O que se quer ler: os registros em que cada coluna tem o valor dado, ou um dos valores da lista. */
type BuscaEm<T extends Tabela> = {
  tabela: T;
  onde: { [C in keyof Linha<T>]?: Simples | null | readonly Simples[] };
  ordem?: { coluna: keyof Linha<T> & string; desce?: boolean };
  /** Nas versões e nos usos: só os da versão que vale hoje. O histórico cresce para sempre, e quase nunca interessa. */
  atual?: boolean;
  /** Lê só os primeiros. */
  limite?: number;
  /** Sem limite, lê tudo, e passar deste número é erro: lista cortada sem aviso faz decidir errado. Sem dizer, 500. */
  teto?: number;
};
export type Busca<T extends Tabela = Tabela> = { [X in T]: BuscaEm<X> }[T];
type Achados<B extends readonly Busca[]> = { -readonly [I in keyof B]: Linha<B[I]["tabela"]>[] };

/** O histórico acompanha a mudança dentro do mesmo comando: um não existe sem o outro. */
export type Comando =
  | { faz: "criar"; tabela: Tabela; registro: Registro; historico: Registro | null }
  /** versao é a que foi lida. Quem grava soma um: nenhum comando muda um registro sem subir a versão. */
  | { faz: "mudar"; tabela: Tabela; id: string; versao: number; campos: Registro; historico: Registro }
  | { faz: "conferir"; tabela: Tabela; id: string; versao: number }
  /** Só deixa o lote entrar se a mesma busca ainda acha a mesma quantidade: ninguém novo apareceu no meio do caminho. */
  | { faz: "conferir_quantos"; busca: Busca; quantos: number }
  | { faz: "avisar"; aviso: Registro }
  /** O lote só entra se nenhum outro com a mesma correlação entrou antes. */
  | { faz: "so_uma_vez"; correlacao: string };

export interface Banco {
  /** Lê tudo numa ida só ao banco. Cada resposta vem no lugar da sua busca. */
  buscar<const B extends readonly Busca[]>(...buscas: B): Promise<Achados<B>>;
  /**
   * Grava tudo ou nada.
   * - Se um registro mudou desde que foi lido, nada entra: EditadoPorOutro.
   * - Se este trabalho já foi gravado antes, nada entra de novo: JaFeito.
   * - Se uma regra do banco barra, nada entra: RegraViolada.
   * - Outro erro pode ter vindo depois de gravar. Leia de novo antes de repetir.
   */
  gravar(comandos: readonly Comando[]): Promise<void>;
}
