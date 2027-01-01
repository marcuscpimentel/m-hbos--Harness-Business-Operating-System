/// <reference types="@cloudflare/vitest-plugin/types" />
declare namespace Cloudflare {
  interface Env {
    DB: import("@cloudflare/workers-types").D1Database;
    MIGRACOES: import("cloudflare:test").D1Migration[];
  }
}
