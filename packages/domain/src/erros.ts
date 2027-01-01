// Os erros que o núcleo entende. Cada um já sai no formato do contrato, com a mensagem em português.
import type { ErroOperacao } from "@mhbos/contracts";
import type { Registro } from "./registros.ts";

export class ErroDoNucleo extends Error {
  readonly erro: ErroOperacao;
  constructor(erro: ErroOperacao) {
    super(erro.mensagem);
    this.name = new.target.name;
    this.erro = erro;
  }
}

/** Alguém mudou o registro depois que ele foi lido. Nada foi gravado: leia de novo e decida outra vez (L-06). */
export class EditadoPorOutro extends ErroDoNucleo {
  /** atual: como o registro está agora; null, se não existe; undefined, se não deu para ler de novo. */
  constructor(tabela?: string, id?: string, atual?: Registro | null) {
    super({
      codigo: "editado_por_outro",
      mensagem:
        atual === null
          ? "Este registro não existe mais. Nada foi gravado."
          : `Isto mudou enquanto você trabalhava. Nada foi gravado. ${atual ? "Veja como está agora e decida de novo." : "Abra de novo para ver como está."}`,
      versao_atual: Number(atual?.versao_registro ?? 0),
      registro_atual: atual ?? (tabela ? { tabela, id } : {}),
    });
  }
}

/** As peças não encaixam. Nada foi gravado. */
export class LigacaoQuebrada extends ErroDoNucleo {
  constructor(erros: string[]) {
    super({ codigo: "ligacao_quebrada", mensagem: erros.join("; "), erros });
  }
}

export class NaoEncontrado extends ErroDoNucleo {
  constructor(mensagem: string) {
    super({ codigo: "nao_encontrado", mensagem });
  }
}

/** Mostra o que vai mudar e espera a confirmação. Nada foi feito. */
export class PrecisaConfirmar extends ErroDoNucleo {
  constructor(mensagem: string, efeito: string[]) {
    super({ codigo: "precisa_confirmar", mensagem, efeito });
  }
}

/** Este trabalho já foi gravado, com a mesma chave. Nada entrou de novo: leia o que foi feito da primeira vez. */
export class JaFeito extends Error {
  readonly correlacao: string;
  constructor(correlacao: string) {
    super("isto já foi feito");
    this.name = "JaFeito";
    this.correlacao = correlacao;
  }
}

/** Uma regra do banco barrou a gravação. Nada foi gravado. */
export class RegraViolada extends ErroDoNucleo {
  constructor(regra: string, mensagem: string) {
    super({ codigo: "regra_violada", regra, mensagem });
  }
}
