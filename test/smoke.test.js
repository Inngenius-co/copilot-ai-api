import { test, before, after } from "node:test";
import assert from "node:assert";
import { spawn } from "node:child_process";

const PORT = 3107;
const BASE = `http://127.0.0.1:${PORT}`;
let server;

before(async () => {
  server = spawn("node", ["src/server.js"], {
    env: { ...process.env, PORT: String(PORT), API_KEY: "test-key",
           OPENAI_API_KEY: "", DEEPSEEK_API_KEY: "" },
    stdio: "ignore"
  });
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`${BASE}/health`)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("El servidor no arranco");
});
after(() => server.kill());

const auth = { Authorization: "Bearer test-key", "Content-Type": "application/json" };

test("health publico", async () => {
  const r = await fetch(`${BASE}/health`);
  assert.equal(r.status, 200);
});

test("sin llave -> 401", async () => {
  const r = await fetch(`${BASE}/v1/models`);
  assert.equal(r.status, 401);
});

test("models lista compat y copilot", async () => {
  const r = await fetch(`${BASE}/v1/models`, { headers: auth });
  const body = await r.json();
  assert.equal(body.data.length, 2);
  assert.match(body.data[0].id, /^compat\//);
  assert.match(body.data[1].id, /^copilot\//);
});

test("messages invalidos -> 400", async () => {
  const r = await fetch(`${BASE}/v1/chat/completions`, {
    method: "POST", headers: auth, body: JSON.stringify({ messages: [] })
  });
  assert.equal(r.status, 400);
});

test("sin llave del proveedor -> 503 claro, no truena", async () => {
  const r = await fetch(`${BASE}/v1/chat/completions`, {
    method: "POST", headers: auth,
    body: JSON.stringify({ messages: [{ role: "user", content: "hola" }] })
  });
  assert.equal(r.status, 503);
});
