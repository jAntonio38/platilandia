// Todo lo que guarda la app. Vive solo en el teléfono (localStorage).
import type { Food } from "./foods";
import { GOAL_MAX, type Body } from "./goal";

export type MealId = "desayuno" | "comida" | "cena" | "antojos";
export const MEALS: { id: MealId; name: string }[] = [
  { id: "desayuno", name: "Desayuno" },
  { id: "comida", name: "Comida" },
  { id: "cena", name: "Cena" },
  { id: "antojos", name: "Antojos" },
];

export interface Entry {
  id: string;
  day: string;
  meal: MealId;
  /** Copia del alimento: si después se edita o se borra, lo ya registrado no cambia. */
  food: Food;
  /** Porciones (1.5 = porción y media). */
  qty: number;
}

export interface Data {
  v: 1;
  goal: number | null;
  body: Body | null;
  entries: Entry[];
  favs: string[];
  own: Food[];
}

const KEY = "platilandia-v1";
export const EMPTY: Data = { v: 1, goal: null, body: null, entries: [], favs: [], own: [] };

const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const isFood = (v: unknown): v is Food =>
  obj(v) && [v.id, v.name, v.emoji, v.portion].every((x) => typeof x === "string") && [v.kcal, v.p, v.c, v.f].every(num) && (v.g === undefined || (num(v.g) && v.g > 0)) &&
  (v.parts === undefined || (Array.isArray(v.parts) && v.parts.every((x) => obj(x) && typeof x.name === "string" && [x.g, x.kcal, x.p, x.c, x.f].every(num))));
const isEntry = (v: unknown): v is Entry =>
  obj(v) && typeof v.id === "string" && typeof v.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.day) && MEALS.some((m) => m.id === v.meal) && num(v.qty) && isFood(v.food);
const isBody = (v: unknown): v is Body =>
  obj(v) && (v.sex === "m" || v.sex === "h") && [v.age, v.height, v.weight, v.activity].every(num) && ["bajar", "mantener", "subir"].includes(v.aim as string);

/** Lee datos guardados o una copia. Devuelve null si no son de Platilandia. */
export function parseData(text: string): Data | null {
  try {
    const v: unknown = JSON.parse(text);
    if (!obj(v) || v.v !== 1 || !Array.isArray(v.entries)) return null;
    return {
      v: 1,
      goal: num(v.goal) && v.goal > 0 && v.goal <= GOAL_MAX ? v.goal : null,
      body: isBody(v.body) ? v.body : null,
      entries: v.entries.filter(isEntry),
      favs: Array.isArray(v.favs) ? v.favs.filter((x): x is string => typeof x === "string") : [],
      own: Array.isArray(v.own) ? v.own.filter(isFood) : [],
    };
  } catch {
    return null;
  }
}

export function loadData(): Data {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return EMPTY;
    const data = parseData(text);
    if (data) return data;
    // Ilegible: se aparta en vez de sobrescribirlo.
    localStorage.setItem(`${KEY}-ilegible`, text);
  } catch {
    /* sin almacenamiento */
  }
  return EMPTY;
}

/** false si el teléfono no dejó guardar. */
export function saveData(d: Data): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export interface Totals { kcal: number; p: number; c: number; f: number }
export function totals(entries: Entry[]): Totals {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const { food, qty } of entries) {
    t.kcal += Math.round(food.kcal * qty);
    t.p += food.p * qty;
    t.c += food.c * qty;
    t.f += food.f * qty;
  }
  return t;
}

/** Comida que toca según la hora. */
export function mealNow(h = new Date().getHours()): MealId {
  if (h >= 5 && h < 12) return "desayuno";
  if (h >= 12 && h < 18) return "comida";
  if (h >= 18) return "cena";
  return "antojos";
}
