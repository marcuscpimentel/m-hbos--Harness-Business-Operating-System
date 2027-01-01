// O formato dos arquivos de testes/gabarito. Quem escreve é o npm run gabarito:gravar; ninguém muda à mão.
import { comparar, type Mudanca, somar } from "./foto.ts";

export type Passo = {
  dia: string;
  pedido: string;
  com: [unknown[], Record<string, unknown>];
  resposta?: unknown;
  erro?: string;
  mudou: Mudanca;
};
export type Gabarito = { titulo: string; passos: Passo[] };

/** A foto que o banco tem de ter depois de tantos passos. */
export function fotoEsperada(g: Gabarito, passos = g.passos.length): string[] {
  return g.passos.slice(0, passos).reduce<string[]>((foto, p) => somar(foto, p.mudou), []);
}

/** Explica a diferença entre o que o sistema fez e o que o gabarito manda. Lista vazia = igual. */
export function diferencas(esperada: string[], real: string[]): string[] {
  const { saiu, entrou } = comparar(esperada, real);
  return [...saiu.map((l) => `faltou: ${l}`), ...entrou.map((l) => `sobrou: ${l}`)];
}

type Peca = { nome: string; setor?: string; etapas: { apelido: string; funcao?: string }[] };
const pecaDe = (p: Passo): Peca => p.com[0][0] as Peca;

/**
 * O que a biblioteca grava a mais do que o motor de prova, de propósito, linha por linha: a função que faz a etapa sozinha conta como uso.
 * Sem isso, arquivar a função não avisaria ninguém (F3-04).
 */
export function usosAMais(publicados: Passo[]): string[] {
  const vez = new Map<string, number>();
  return publicados.flatMap((passo) => {
    if (passo.erro) return [];
    const { nome, etapas } = pecaDe(passo);
    const v = (vez.get(nome) ?? 0) + 1;
    vez.set(nome, v);
    return etapas.flatMap((e) =>
      e.funcao
        ? [
            `uso_peca | acao="faz_a_etapa" | dona_entidade="versao_modelo_processo" | dona_id="processo ${nome} v${v}" | onde="${e.apelido}" | opcional=0 | peca="funcao" | peca_nome="${e.funcao}"`,
          ]
        : [],
    );
  });
}

/** Os avisos que a biblioteca dá num banco sem funções e sem setores: os do motor de prova, sem repetir, e os dois que são só dela. */
export function avisosEsperados(passo: Passo): string[] {
  const { setor, etapas } = pecaDe(passo);
  const deFuncao = etapas.flatMap((e) => (e.funcao ? [`falta instalar a função ${e.funcao}`] : []));
  const deSetor = setor ? [`o setor ${setor} ainda não está cadastrado`] : [];
  return [...new Set([...(passo.resposta as string[]), ...deFuncao, ...deSetor])].sort();
}
