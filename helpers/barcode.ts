// Códigos de barras de productos: comprobar el número y leer la ficha de Open Food Facts.
import type { Food } from "./foods";

/** Dígito de control de EAN-8, UPC-A, EAN-13 y GTIN-14. */
function valid(code: string) {
  const d = [...code].reverse().map(Number);
  const sum = d.slice(1).reduce((s, n, i) => s + n * (i % 2 === 0 ? 3 : 1), 0);
  return (10 - (sum % 10)) % 10 === d[0];
}

/** UPC-E (el código corto de algunas latas) → UPC-A. */
function expandUpcE(c: string) {
  const [n, a, b, x, d, e, last, chk] = c;
  if (n !== "0" && n !== "1") return null;
  const mid = "012".includes(last) ? `${a}${b}${last}0000${x}${d}${e}` : last === "3" ? `${a}${b}${x}00000${d}${e}` : last === "4" ? `${a}${b}${x}${d}00000${e}` : `${a}${b}${x}${d}${e}0000${last}`;
  return `${n}${mid}${chk}`;
}

/** Deja el código en su forma larga, o null si no es de un producto (por ejemplo, un QR). */
export function cleanBarcode(text: string): string | null {
  const c = text.replace(/[\s-]/g, "");
  if (!/^(\d{8}|\d{12,14})$/.test(c)) return null;
  if (valid(c)) return c.length === 12 ? `0${c}` : c;
  const upc = c.length === 8 ? expandUpcE(c) : null;
  return upc && valid(upc) ? `0${upc}` : null;
}

const num = (v: unknown): number | null => {
  const n = typeof v === "string" && v.trim() ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : null;
};
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const r1 = (n: number) => Math.round(n * 10) / 10;

export type Found =
  | { status: "ok"; food: Food }
  /** Está en la base pero sin calorías: se pide copiarlas de la etiqueta. */
  | { status: "partial"; name: string }
  | { status: "missing" };

/** Respuesta de la API (v3) → alimento. */
export function readProduct(code: string, json: unknown): Found {
  const root = (json ?? {}) as Record<string, unknown>;
  const p = root.product as Record<string, unknown> | undefined;
  if (!p || typeof p !== "object") return { status: "missing" };
  const brand = str(p.brands).split(",")[0].trim();
  const base = str(p.product_name_es) || str(p.product_name);
  if (!base && !brand) return { status: "missing" };
  const name = (!base ? brand : brand && !base.toLowerCase().includes(brand.toLowerCase()) ? `${base} (${brand})` : base).slice(0, 80);

  const n = (p.nutriments ?? {}) as Record<string, unknown>;
  const serving = num(p.serving_quantity);
  const pack = num(p.product_quantity);
  const kj = (s: string) => { const v = num(n[`energy${s}`]); return v == null ? null : v / 4.184; };
  const kcal100 = num(n["energy-kcal_100g"]) ?? kj("_100g");
  // Más de 900 kcal por 100 g no existe (el aceite puro tiene 900): dato mal capturado.
  if (kcal100 == null || kcal100 > 905) return { status: "partial", name };

  const g = serving && serving >= 1 && serving <= 1000 ? serving : 100;
  const unit = [p.serving_quantity_unit, p.product_quantity_unit].some((u) => str(u).toLowerCase() === "ml") || str(p.nutrition_data_per) === "100ml" ? "ml" : "g";
  const of = (k: string) => r1(((num(n[`${k}_100g`]) ?? 0) * g) / 100);
  return {
    status: "ok",
    food: {
      id: `cod-${code}`, code, own: true, name, emoji: unit === "ml" ? "🥤" : "🛒",
      portion: g === serving ? "1 porción" : `100 ${unit}`, g, unit,
      ...(pack && pack >= 1 && pack <= 5000 ? { pack } : {}),
      kcal: Math.round((kcal100 * g) / 100), p: of("proteins"), c: of("carbohydrates"), f: of("fat"),
    },
  };
}
