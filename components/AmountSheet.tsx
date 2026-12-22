// Cuánto se comió: por porciones o por gramos.
import { useState } from "react";
import { Minus, Pencil, Plus, Star, Trash2 } from "lucide-react";
import type { Food } from "../helpers/foods";
import { MEALS, type MealId } from "../helpers/store";
import { fmt } from "../helpers/dates";
import { Sheet } from "./Sheet";

const parse = (s: string) => Number(s.replace(",", "."));
const round = (n: number) => Math.round(n * 100) / 100;

export function AmountSheet({ food, meal: meal0, qty: qty0, editing, fav, onFav, onSave, onDelete, onEditFood, onClose, onBack }: {
  food: Food; meal: MealId; qty: number; editing: boolean; fav: boolean;
  onFav?: () => void; onSave: (qty: number, meal: MealId) => void; onDelete?: () => void; onEditFood?: () => void; onClose: () => void; onBack?: () => void;
}) {
  const [unit, setUnit] = useState<"por" | "g">("por");
  const [text, setText] = useState(String(round(qty0)));
  const [meal, setMeal] = useState(meal0);
  const n = parse(text);
  const qty = unit === "g" ? n / food.g! : n;
  const ok = Number.isFinite(qty) && qty > 0 && qty <= 50;
  const q = ok ? qty : 0;

  const step = (dir: 1 | -1) => {
    const s = unit === "g" ? 10 : 0.5;
    const next = round((Number.isFinite(n) ? n : 0) + dir * s);
    setText(String(Math.max(unit === "g" ? 5 : 0.5, next)));
  };
  const whole = food.pack && food.g && food.pack !== food.g ? food.pack / food.g : null;
  const size = food.g ? `${food.g} ${food.unit ?? "g"}` : "";
  const change = (u: "por" | "g") => {
    if (u === unit) return;
    const base = ok ? qty : 1;
    setText(String(u === "g" ? Math.round(base * food.g!) : round(base)));
    setUnit(u);
  };

  return (
    <Sheet title={food.name} onClose={onClose} onBack={onBack} foot={
      <div className="foot-row">
        {onDelete && <button type="button" className="btn quiet" onClick={onDelete}><Trash2 /> Borrar</button>}
        <button type="button" className="btn main" disabled={!ok} onClick={() => onSave(qty, meal)}>{editing ? "Guardar cambios" : "Agregar"}</button>
      </div>
    }>
      <div className="amount-top">
        <span className="dish big" aria-hidden="true">{food.emoji}</span>
        <p className="big-kcal" aria-live="polite">{fmt(Math.round(food.kcal * q))}<small> kcal</small></p>
        <p className="mini-macros">Proteína {fmt(food.p * q)} g, carbohidratos {fmt(food.c * q)} g, grasa {fmt(food.f * q)} g</p>
      </div>

      {food.g && (
        <div className="seg" role="group" aria-label="Medir en">
          <button type="button" aria-pressed={unit === "por"} onClick={() => change("por")}>Porciones</button>
          <button type="button" aria-pressed={unit === "g"} onClick={() => change("g")}>Gramos o ml</button>
        </div>
      )}
      <div className="stepper">
        <button type="button" className="round" aria-label="Menos" onClick={() => step(-1)}><Minus /></button>
        <input inputMode="decimal" aria-label={unit === "g" ? "Gramos o mililitros" : "Porciones"} value={text} onChange={(e) => setText(e.target.value)} onFocus={(e) => e.target.select()} />
        <button type="button" className="round" aria-label="Más" onClick={() => step(1)}><Plus /></button>
      </div>
      <p className="hint center">{ok ? `${size && (food.portion === size || food.portion === "1 porción") ? `Una porción son ${size}` : `Una porción es ${food.portion}${size ? ` (${size})` : ""}`}` : "Escribe una cantidad mayor que cero."}</p>

      {whole && <button type="button" className="btn quiet wide" onClick={() => setText(String(unit === "g" ? food.pack! : round(whole)))}>Me comí todo ({fmt(food.pack!)} {food.unit ?? "g"})</button>}
      {food.code && <p className="note">Los datos vienen de la etiqueta o de Open Food Facts, una base abierta hecha por voluntarios. Compáralos con el paquete y corrígelos si hace falta.</p>}

      <h3>¿En qué comida?</h3>
      <div className="chips" role="group" aria-label="Comida">
        {MEALS.map((m) => <button type="button" key={m.id} aria-pressed={meal === m.id} onClick={() => setMeal(m.id)}>{m.name}</button>)}
      </div>

      <div className="links">
        {onFav && <button type="button" className="link" aria-pressed={fav} onClick={onFav}><Star className={fav ? "star on" : "star"} /> {fav ? "Quitar de favoritos" : "Guardar en favoritos"}</button>}
        {onEditFood && <button type="button" className="link" onClick={onEditFood}><Pencil /> Editar este alimento</button>}
      </div>
    </Sheet>
  );
}
