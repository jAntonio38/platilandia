// Meta de calorías sugerida: fórmula de Mifflin-St Jeor × actividad.
export type Sex = "m" | "h";
export type Aim = "bajar" | "mantener" | "subir";

export interface Body {
  sex: Sex;
  age: number;
  /** cm */
  height: number;
  /** kg */
  weight: number;
  activity: number;
  aim: Aim;
}

export const ACTIVITY: { v: number; label: string }[] = [
  { v: 1.2, label: "Casi todo el día sentado" },
  { v: 1.375, label: "Ejercicio ligero, 1 a 3 días" },
  { v: 1.55, label: "Ejercicio moderado, 3 a 5 días" },
  { v: 1.725, label: "Ejercicio intenso, 6 a 7 días" },
];

export const GOAL_MIN = 1200;
export const GOAL_MAX = 6000;

export function bodyError(b: Body): string | null {
  if (!(b.age >= 18 && b.age <= 100)) return "El cálculo es para personas de 18 a 100 años.";
  if (!(b.height >= 120 && b.height <= 230)) return "Escribe la estatura en centímetros (por ejemplo, 170).";
  if (!(b.weight >= 35 && b.weight <= 300)) return "Escribe el peso en kilos (por ejemplo, 70).";
  return null;
}

/** Calorías sugeridas, redondeadas a 50. Nunca por debajo de un mínimo prudente. */
export function suggestGoal(b: Body): number {
  const rest = 10 * b.weight + 6.25 * b.height - 5 * b.age + (b.sex === "h" ? 5 : -161);
  const keep = rest * b.activity;
  // Con bajo peso (IMC < 18.5) no se sugiere comer menos.
  const bmi = b.weight / (b.height / 100) ** 2;
  const aim = b.aim === "bajar" && bmi < 18.5 ? "mantener" : b.aim;
  const k = aim === "bajar" ? keep * 0.85 : aim === "subir" ? keep * 1.1 : keep;
  const floor = b.sex === "h" ? 1500 : GOAL_MIN;
  return Math.min(GOAL_MAX, Math.max(floor, Math.round(k / 50) * 50));
}

/** Reparto orientativo: 25 % proteína, 45 % carbohidratos, 30 % grasa. */
export const macroGoals = (kcal: number) => ({
  p: Math.round((kcal * 0.25) / 4),
  c: Math.round((kcal * 0.45) / 4),
  f: Math.round((kcal * 0.3) / 9),
});
