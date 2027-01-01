import type { GeradorDeId, Relogio } from "@mhbos/domain";

export const relogioDoSistema: Relogio = { agora: () => new Date().toISOString() };

/** UUIDv7: começa pela hora, e por isso fica em ordem de criação. No mesmo milésimo, um contador mantém a ordem. */
export function criarGeradorDeId(hora: () => number = Date.now): GeradorDeId {
  let ultima = 0;
  let contador = 0;
  return {
    novo() {
      const sorteio = crypto.getRandomValues(new Uint8Array(10));
      const agora = hora();
      if (agora > ultima) {
        ultima = agora;
        contador = (((sorteio[0] ?? 0) << 8) | (sorteio[1] ?? 0)) & 0x7ff;
      } else if (++contador > 0xfff) {
        ultima += 1;
        contador = 0;
      }
      const resto = [...sorteio.slice(2)];
      resto[0] = ((resto[0] ?? 0) & 0x3f) | 0x80;
      const hexa = (n: number, casas: number) => n.toString(16).padStart(casas, "0");
      const t = hexa(ultima, 12);
      const r = resto.map((b) => hexa(b, 2)).join("");
      return `${t.slice(0, 8)}-${t.slice(8)}-7${hexa(contador, 3)}-${r.slice(0, 4)}-${r.slice(4)}`;
    },
  };
}
