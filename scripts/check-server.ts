// Prueba el servidor sin gastar análisis: Gemini se simula. Uso: npm run check:server
import assert from "node:assert/strict";
import { readGuesses } from "../helpers/ai";

// @ts-expect-error: es JavaScript, sin tipos
const { POST } = await import("../server/api/analizar.js");
console.error = () => undefined;
let sent: { headers: Record<string, string>; body: any } | null = null;
let upstream = () => Response.json({ steps: [{ type: "thought" }, { type: "model_output", content: [{ type: "text", text: JSON.stringify({ foods: [{ name: "Taco", emoji: "🌮", unit: "1 pieza", count: 3, grams: 75, kcal: 161.4, protein: 9, carbs: 14, fat: 7.5, sure: false }], note: "x" }) }] }] });
globalThis.fetch = (async (_u: string, o: any) => { sent = { headers: o.headers, body: JSON.parse(o.body) }; return upstream(); }) as typeof fetch;
const call = (body: unknown, code = "uno") => POST(new Request("https://x/api", { method: "POST", headers: { "x-plati-code": code }, body: typeof body === "string" ? body : JSON.stringify(body) })) as Promise<Response>;

process.env.ACCESS_CODES = "uno, dos";
process.env.DAILY_LIMIT = "4";
assert.equal((await call({ text: "a" }, "malo")).status, 401);
assert.equal((await call({ text: "a" }, "")).status, 401);
assert.equal((await call({ text: "a" })).status, 503);
process.env.GEMINI_API_KEY = "clave";
assert.equal((await call({ check: true })).status, 200);
assert.equal(sent, null); // comprobar el código no gasta
assert.equal((await call("{")).status, 400);
assert.equal((await call({})).status, 400);
assert.equal((await call({ image: { type: "text/html", data: "AAAA" } })).status, 400);
const ok = await call({ text: "3 tacos", image: { type: "image/jpeg", data: "AAAA" } });
assert.equal(ok.status, 200);
assert.equal(sent!.body.store, false);
assert.equal(sent!.body.input.length, 2);
const g = readGuesses(await ok.json());
assert.deepEqual([g.items[0].qty, g.items[0].food.kcal, g.items[0].sure], [3, 161, false]);
// Modelo saturado: contesta el segundo.
const good = upstream;
let tries = 0;
process.env.DAILY_LIMIT = "5";
upstream = () => (++tries === 1 ? new Response("no", { status: 503 }) : good());
assert.equal((await call({ text: "a" })).status, 200);
assert.equal(sent!.body.model, "gemini-4-hydrogen");
upstream = () => new Response("no", { status: 429 });
assert.equal((await call({ text: "a" })).status, 429);
upstream = () => new Response("no", { status: 500 });
assert.equal((await call({ text: "a" })).status, 502);
upstream = () => Response.json({ steps: [] });
assert.equal((await call({ text: "a" })).status, 502);
const before = sent; assert.equal((await call({ text: "a" })).status, 429); assert.equal(sent, before); // tope diario
assert.equal((await call({ text: "a" }, "dos")).status, 502); // cada código lleva su cuenta
delete process.env.ACCESS_CODES;
assert.equal((await call({ text: "a" }, "")).status, 401);
assert.deepEqual(readGuesses({ foods: [{ name: "X", kcal: -1, count: 1 }, { name: "", kcal: 1, count: 1 }, null] }).items, []);
console.log("servidor: todo bien");
