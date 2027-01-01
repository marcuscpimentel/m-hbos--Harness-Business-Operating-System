/// <reference types="@cloudflare/vitest-plugin/types" />
declare namespace Cloudflare {
  interface Env {
    DB: import("@cloudflare/workers-types").D1Database;
    MIGRACOES: import("cloudflare:test").D1Migration[];
  }
}
/** O Vite troca isto pelos arquivos na hora de montar o teste. */
interface ImportMeta {
  glob<T>(arquivos: string[], como: { eager: true; import: "default" }): Record<string, T>;
}
