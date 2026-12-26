// Cuentas con los ingredientes de un platillo.
import type { Food, Part } from "./foods";

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Sin decimales infinitos: ocupan espacio en el teléfono y no aportan nada. */
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Los valores del platillo a partir de sus ingredientes. */
export function sumParts(parts: Part[]): Pick<Food, "g" | "kcal" | "p" | "c" | "f" | "parts"> {
  const sum = (k: "g" | "kcal" | "p" | "c" | "f") => parts.reduce((t, x) => t + x[k], 0);
  return { parts: parts.map((x) => ({ name: x.name, g: r3(x.g), kcal: r3(x.kcal), p: r3(x.p), c: r3(x.c), f: r3(x.f) })), g: Math.max(1, Math.round(sum("g"))), kcal: Math.round(sum("kcal")), p: r1(sum("p")), c: r1(sum("c")), f: r1(sum("f")) };
}

export const scalePart = (x: Part, k: number): Part => ({ ...x, g: x.g * k, kcal: x.kcal * k, p: x.p * k, c: x.c * k, f: x.f * k });

/** Un alimento de la lista convertido en ingrediente de g gramos. */
export const partOf = (food: Food, g: number): Part => scalePart({ name: food.name, g: food.g!, kcal: food.kcal, p: food.p, c: food.c, f: food.f }, g / food.g!);
