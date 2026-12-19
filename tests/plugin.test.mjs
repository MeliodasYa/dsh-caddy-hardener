import assert from "node:assert/strict";
import test from "node:test";
import { apply as applyPlugin } from "../index.mjs";
import { generate } from "../server/generator.mjs";
import { scanText } from "../server/scanner.mjs";

test("scanner catches all 5 Caddyfile hardening flaws", () => {
  const dirty = [
    "{ auto_https off }",
    "app.example.com {",
    "  file_server browse",
    "  reverse_proxy https://backend.example.com {",
    "    header_up X-Forwarded-For {http.request.header.X-Forwarded-For}",
    "    transport http { tls_insecure_skip_verify }",
    "  }",
    "}",
  ].join("\n");
  const rules = new Set(scanText(dirty, "Caddyfile").map((f) => f.ruleId));
  assert.equal(rules.size, 5);
  assert.equal(scanText(generate().code, "Caddyfile").length, 0);
});

test("generator validates domain/upstream and outputs hardened Caddyfile", () => {
  assert.equal(generate({ input: "domain=badhost" }).ok, false);
  const res = generate({ input: "domain=api.example.com upstream=127.0.0.1:4000" });
  assert.equal(res.ok, true);
  assert.equal(res.code.includes("Strict-Transport-Security"), true);
  assert.equal(res.code.includes("reverse_proxy 127.0.0.1:4000"), true);
});

test("Cordis plugin owner gate works", async () => {
  const routes = []; const tools = new Map();
  applyPlugin({
    inject: (deps, fn) => {
      if (deps.includes("tools")) fn({ tools: { register: (t) => tools.set(t.name, t) } });
      if (deps.includes("webServer")) fn({ connection: { ownerId: "u1" }, webServer: { register: (r) => routes.push(r) } });
    },
  });
  let status = 0;
  const resMock = { headersSent: false, writeHead: (s) => { status = s; }, end: () => {} };
  await routes[0].handler({ method: "GET", url: "/dsh-caddy-hardener/api/state", headers: {} }, resMock, { principal: { kind: "guest" } });
  assert.equal(status, 403);
  await routes[0].handler({ method: "GET", url: "/dsh-caddy-hardener/api/state", headers: {} }, resMock, { principal: { kind: "owner" } });
  assert.equal(status, 200);
  assert.equal(tools.size, 2);
});
