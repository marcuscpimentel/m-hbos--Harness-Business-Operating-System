// O trabalho que se mede: o que o sistema faz com o processador em cada pedido, sem o banco.
// Enquanto o motor não existe, são os pedaços que já se sabe que ele vai fazer. As tarefas seguintes trocam pelos pedidos de verdade.
import { criarBancoD1 } from "@mhbos/adapter-d1";
import { criarGeradorDeId, relogioDoSistema } from "@mhbos/adapter-sistema";
import { type Linha, Lote } from "@mhbos/domain";
import * as C from "../../packages/contracts/src/index.ts";
import banco from "../../testes/gabarito/banco_de_exemplo.json" with { type: "json" };

const linhas = banco as unknown as Record<string, Record<string, string>[]>;
const definicao = (tabela: string): string[] => (linhas[tabela] ?? []).map((r) => String(r.definicao));
const processos = definicao("versao_modelo_processo");
const bloco = definicao("versao_bloco")[0] ?? "";
const congelado = String(linhas.bloco_aplicado?.[0]?.congelado);
const longo = "texto de uma legenda de post ".repeat(70);

const ids = criarGeradorDeId();
const etapas = Array.from(
  { length: 25 },
  (_, i) => ({ id: `e${i}`, estado: "em_andamento", entregue: null, versao_registro: 1 }) as unknown as Linha<"etapa">,
);

function exigir(certo: unknown, oque: string): void {
  if (!certo) throw new Error(`a medida não fez o trabalho: ${oque}`);
}

export const TRABALHOS: Record<string, () => void> = {
  "nada, só para comparar": () => {},
  "conferir a entrega de uma etapa": () => {
    const r = C.comoTratar("entregar_resultado", "mcp", {
      etapa_id: "0193b0a0-0000-7000-8000-000000000001",
      entregue: { legenda: longo },
      ferramenta: "claude_code",
      modelo: "padrao",
      chave_repeticao: "0193b0a0-0000-7000-8000-000000000002",
    });
    exigir(r.trata !== "barrada", JSON.stringify(r));
  },
  "abrir um bloco congelado, oito vezes": () => {
    for (let i = 0; i < 8; i++) exigir(JSON.parse(congelado).bloco, "congelado");
  },
  "montar um lote de 50 gravações, com o nosso lote": () => {
    const l = new Lote({ relogio: relogioDoSistema, ids }, { ator_id: "a", origem: "ui" });
    for (const e of etapas) {
      l.mudar("etapa", e, {
        estado: "concluida",
        entregue: { legenda: longo },
        concluida_em: "2027-01-04T12:00:00.000Z",
      });
    }
    let comandos = 0;
    const preparado = { bind: () => preparado };
    criarBancoD1({
      prepare: () => preparado,
      batch: async (c) => {
        comandos = c.length;
        return [];
      },
    }).gravar(l.comandos);
    exigir(comandos === 50, `lote de ${comandos}`);
  },
  "conferir um bloco com quatro processos, ao publicar": () => {
    const lidos = Object.fromEntries(
      processos.map((p) => C.Pecas.Processo.parse(JSON.parse(p))).map((p) => [p.nome, p]),
    );
    exigir(C.conferirBloco(C.Pecas.Bloco.parse(JSON.parse(bloco)), lidos), "bloco");
  },
};
