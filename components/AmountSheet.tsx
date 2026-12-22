// Cuánto se comió: por porciones o por gramos.
import { useEffect, useRef, useState } from "react";
import { AiFail, getCode, split } from "../app/ai";
import { Minus, Pencil, Plus, Sparkles, Star, Trash2 } from "lucide-react";
import type { Food, Part } from "../helpers/foods";
import { sumParts } from "../helpers/parts";
import { MEALS, newId, type MealId } from "../helpers/store";
import { fmt } from "../helpers/dates";
import { AI_ERR } from "./aiErrors";
import { Ingredients } from "./Ingredients";
import { Sheet } from "./Sheet";

const parse = (s: string) => Number(s.replace(",", "."));
const round = (n: number) => Math.round(n * 100) / 100;

export function AmountSheet({ food: food0, meal: meal0, qty: qty0, editing, favs, own, onFav, onSave, onDelete, onEditFood, onClose, onBack }: {
  food: Food; meal: MealId; qty: number; editing: boolean; favs: string[]; own: Food[];
  onFav?: (food: Food) => void; onSave: (food: Food, qty: number, meal: MealId) => void; onDelete?: () => void; onEditFood?: () => void; onClose: () => void; onBack?: () => void;
}) {
  const [food, setFood] = useState(food0);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(false);
  const [err, setErr] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const fav = favs.includes(food.id);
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

  // Con otros ingredientes ya es otro alimento: el original (de la lista o favorito) no se toca.
  const setParts = (parts: Part[]) => {
    const { code: _c, pack: _p, alias: _a, ...rest } = food;
    const next: Food = { ...rest, ...sumParts(parts), own: true, id: food.id === food0.id || fav ? `ia-${newId()}` : food.id };
    setFood(next);
    if (unit === "g" && ok) setText(String(Math.round(qty * next.g!)));
  };
  const ask = async () => {
    setBusy(true); setErr("");
    try {
      const parts = await split(food);
      if (!alive.current) return;
      if (parts.length) setParts(parts); else setErr("No se encontraron ingredientes que separar.");
    } catch (e) {
      if (alive.current) setErr(AI_ERR[e instanceof AiFail ? e.kind : "ai"]);
    }
    if (alive.current) setBusy(false);
  };

  return (
    <Sheet title={food.name} onClose={onClose} onBack={onBack} foot={
      <div className="foot-row">
        {onDelete && <button type="button" className="btn quiet" onClick={onDelete}><Trash2 /> Borrar</button>}
        <button type="button" className="btn main" disabled={!ok || busy || form} onClick={() => onSave(food, qty, meal)}>{editing ? "Guardar cambios" : "Agregar"}</button>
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

      {food.parts ? <>
        <h3>Ingredientes</h3>
        <p className="hint">En lo que comiste. Cambia los gramos o toca un nombre para corregirlo.</p>
        {ok && <Ingredients parts={food.parts} qty={qty} own={own} onChange={setParts} onForm={setForm} />}
      </> : !food.code && food.kcal > 0 && getCode() && (
        <button type="button" className="link" disabled={busy} onClick={() => void ask()}><Sparkles /> {busy ? "Separando ingredientes…" : "Separar en ingredientes con IA"}</button>
      )}
      {err && <p className="err" role="alert">{err}</p>}

      <h3>¿En qué comida?</h3>
      <div className="chips" role="group" aria-label="Comida">
        {MEALS.map((m) => <button type="button" key={m.id} aria-pressed={meal === m.id} onClick={() => setMeal(m.id)}>{m.name}</button>)}
      </div>

      <div className="links">
        {onFav && <button type="button" className="link" aria-pressed={fav} onClick={() => onFav(food)}><Star className={fav ? "star on" : "star"} /> {fav ? "Quitar de favoritos" : "Guardar en favoritos"}</button>}
        {onEditFood && <button type="button" className="link" onClick={onEditFood}><Pencil /> Editar este alimento</button>}
      </div>
    </Sheet>
  );
}
