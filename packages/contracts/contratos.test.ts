import { describe, expect, test } from "vitest";
import * as C from "./src/index.ts";
import * as P from "./src/portas.ts";

const recebimento = {
  nome: "recebimento",
  descricao: "Um valor a receber",
  campos: [
    { nome: "descricao", tipo: "texto", rotulo: "Descrição", obrigatorio: true },
    { nome: "valor", tipo: "dinheiro", rotulo: "Valor", obrigatorio: true },
  ],
};
const empresa = { tabelas: { recebimento }, ligados: ["recebimentos"] } as unknown as Parameters<
  typeof C.comoTratar
>[3];
const tratar = (operacao: string, porta: C.Porta, dados: object) => {
  const resposta = C.comoTratar(operacao, porta, dados as never, empresa);
  return resposta.trata === "barrada" ? resposta.erro.codigo : resposta.trata;
};

describe("os contratos valem no lugar novo", () => {
  test("dada uma tabela da empresa, quando chega um valor em reais, então o pedido é barrado", () => {
    const pedido = (valor: number) => ({ tabela: "recebimento", dados: { descricao: "Entrada", valor } });
    expect(tratar("criar_registro", "tela", pedido(250.5))).toBe("formato_invalido");
    expect(tratar("criar_registro", "tela", pedido(25050))).toBe("direto");
  });

  test("dado um ponto esperando decisão, quando o agente tenta aprovar, então é barrado", () => {
    expect(tratar("aprovar_ponto", "mcp", {})).toBe("sem_permissao");
  });

  test("dado o catálogo, quando monta as portas, então nenhuma operação só da pessoa vira ferramenta do agente", () => {
    const doAgente = P.ferramentasMcp().filter((f) => f.operacao && C.OPERACOES[f.operacao]?.agente === "nunca");
    expect(doAgente).toEqual([]);
    expect(Object.keys(C.OPERACOES)).toHaveLength(103);
  });
});
