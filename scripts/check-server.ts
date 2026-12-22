// Prueba el servidor sin gastar análisis: Gemini se simula. Uso: npm run check:server
import assert from "node:assert/strict";
import { readGuesses } from "../helpers/ai";

// @ts-expect-error: es JavaScript, sin tipos
const { POST } = await import("../server/api/analizar.js");
console.error = () => undefined;
let sent: { headers: Record<string, string>; body: any } | null = null;
const ing = (name: string, grams: number, kcal: number) => ({ name, grams, kcal, protein: 4, carbs: 7, fat: 3 });
let upstream = (): Response | Promise<Response> => Response.json({ steps: [{ type: "thought" }, { type: "model_output", content: [{ type: "text", text: JSON.stringify({ foods: [{ name: "Taco", emoji: "🌮", unit: "1 pieza", count: 3, ingredients: [ing("Tortilla", 28, 61.4), ing("Carne", 47, 100)], sure: false }], note: "x" }) }] }] });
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
assert.deepEqual(g.items[0].food.parts?.map((p) => [p.name, p.g, p.kcal]), [["Tortilla", 28, 61.4], ["Carne", 47, 100]]);
assert.equal(g.items[0].food.g, 75);
assert.deepEqual([g.items[0].qty, g.items[0].food.kcal, g.items[0].sure], [3, 161, false]);
// Modelo saturado: contesta el segundo.
const good = upstream;
let tries = 0;
process.env.DAILY_LIMIT = "5";
upstream = () => (++tries === 1 ? new Response("no", { status: 503 }) : good());
assert.equal((await call({ text: "a" })).status, 200);
assert.equal(sent!.body.model, "gemini-3.1-flash-lite");
// Modelo lento: a los 4 segundos se pregunta a otro, y ese contesta.
process.env.DAILY_LIMIT = "6";
tries = 0;
upstream = () => (++tries === 1 ? new Promise<Response>(() => undefined) : good());
const t0 = Date.now();
assert.equal((await call({ text: "a" })).status, 200);
assert.ok(tries === 2 && Date.now() - t0 < 5_000);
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
assert.equal(readGuesses({ foods: [{ name: "Té", kcal: 2, count: 1 }] }).items[0].food.parts, undefined); // servidor anterior
console.log("servidor: todo bien");
