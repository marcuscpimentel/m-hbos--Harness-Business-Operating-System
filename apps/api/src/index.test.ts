import { describe, expect, test } from "vitest";
import api from "./index.ts";

const pedir = (caminho: string, method = "GET") => api.fetch(new Request(`https://exemplo.test${caminho}`, { method }));

describe('a página "mHBOS no ar"', () => {
  test("dado o endereço inicial, quando alguém abre, então responde que está no ar", async () => {
    const resposta = pedir("/");
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await resposta.text()).toContain("<h1>mHBOS no ar</h1>");
  });

  test("dado qualquer outro endereço, quando alguém abre, então não existe", async () => {
    const resposta = pedir("/api/etapas?mostrar=<script>");
    expect(resposta.status).toBe(404);
    expect(await resposta.text()).not.toContain("script");
  });

  test("dada a página inicial, quando alguém tenta enviar algo, então é recusado", () => {
    expect(["POST", "PUT", "PATCH", "DELETE"].map((metodo) => pedir("/", metodo).status)).toEqual([405, 405, 405, 405]);
  });
});
