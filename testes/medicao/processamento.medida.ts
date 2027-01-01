import { expect, test } from "vitest";

// O relógio do Worker para durante a conta, na nuvem. Aqui, rodando local, ele anda; a primeira conferência garante isso.
test("dado o relógio do ambiente local, quando o processador trabalha, então o tempo passa", () => {
  const inicio = performance.now();
  let x = 0;
  for (let i = 0; i < 3e7; i++) x += i % 7;
  expect(x).toBeGreaterThan(0);
  expect(performance.now() - inicio).toBeGreaterThan(1);
});

test("mede cada trabalho: a primeira vez, com tudo frio, e depois de aquecido", async () => {
  const antes = performance.now();
  const { TRABALHOS } = await import("./trabalho.ts");
  const carregar = performance.now() - antes;
  const tabela: string[] = [];
  const vez = (f: () => void): number => {
    const t = performance.now();
    f();
    return performance.now() - t;
  };
  for (const [nome, fazer] of Object.entries(TRABALHOS)) {
    const primeira = vez(fazer);
    // O relógio só marca milésimos inteiros: as seguintes são medidas de 50 em 50, e divididas.
    const grupos = Array.from({ length: 30 }, () => vez(() => Array.from({ length: 50 }, fazer)) / 50).slice(10);
    const metade = grupos.sort((a, b) => a - b)[10] ?? 0;
    tabela.push(`${nome.padEnd(54)}${primeira.toFixed(0).padStart(7)}${metade.toFixed(2).padStart(10)}`);
  }
  console.log(
    [
      `carregar os contratos e o resto: ${carregar.toFixed(0)} ms`,
      `${"em milésimos de segundo".padEnd(54)} 1ª vez  aquecido`,
      ...tabela,
    ].join("\n"),
  );
});
