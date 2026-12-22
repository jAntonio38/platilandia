// Respuesta de la IA → alimentos de la app. Todo número se revisa antes de usarlo.
import type { Food } from "./foods";
import { newId } from "./store";

export interface Guess { food: Food; qty: number; sure: boolean }

const num = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max ? v : null);
const r1 = (n: number) => Math.round(n * 10) / 10;

export function readGuesses(json: unknown): { items: Guess[]; note: string } {
  const root = (json ?? {}) as { foods?: unknown; note?: unknown };
  const items: Guess[] = [];
  for (const x of Array.isArray(root.foods) ? root.foods : []) {
    const f = (x ?? {}) as Record<string, unknown>;
    const name = typeof f.name === "string" ? f.name.trim().slice(0, 80) : "";
    const [kcal, count, p, c, fat, g] = [num(f.kcal, 5000), num(f.count, 50), num(f.protein, 1000), num(f.carbs, 1000), num(f.fat, 1000), num(f.grams, 5000)];
    if (!name || kcal == null || !count) continue;
    const emoji = typeof f.emoji === "string" && /^\p{Extended_Pictographic}/u.test(f.emoji) && f.emoji.length <= 8 ? f.emoji : "🍽️";
    items.push({
      sure: f.sure !== false,
      qty: Math.round(count * 100) / 100,
      food: {
        id: `ia-${newId()}`, own: true, name, emoji, portion: (typeof f.unit === "string" && f.unit.trim().slice(0, 40)) || "1 porción",
        ...(g ? { g: Math.round(g) || 1 } : {}), kcal: Math.round(kcal), p: r1(p ?? 0), c: r1(c ?? 0), f: r1(fat ?? 0),
      },
    });
  }
  return { items, note: typeof root.note === "string" ? root.note.trim() : "" };
}
