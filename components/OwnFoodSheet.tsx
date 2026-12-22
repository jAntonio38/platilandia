// Crear o editar un alimento propio.
import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";
import type { Food } from "../helpers/foods";
import { newId } from "../helpers/store";
import { Sheet } from "./Sheet";

const EMOJIS = ["🍽️", "🛒", "🍲", "🥗", "🌮", "🍛", "🥪", "🍗", "🥩", "🐟", "🍚", "🍝", "🍎", "🥤", "🍰", "🍪", "🥣"];
const val = (s: string) => (s.trim() === "" ? 0 : Number(s.replace(",", ".")));

export function OwnFoodSheet({ food, name, code, onSave, onDelete, onClose, onBack }: { food?: Food; name?: string; code?: string; onSave: (f: Food) => void; onDelete?: () => void; onClose: () => void; onBack?: () => void }) {
  const [f, setF] = useState({
    name: food?.name ?? name ?? "", portion: food?.portion ?? "1 porción", g: food?.g ? String(food.g) : "",
    kcal: food ? String(food.kcal) : "", p: food ? String(food.p) : "", c: food ? String(food.c) : "", f: food ? String(food.f) : "",
  });
  const [emoji, setEmoji] = useState(food?.emoji ?? EMOJIS[0]);
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => { setErr(""); setF({ ...f, [k]: e.target.value }); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = { g: val(f.g), kcal: val(f.kcal), p: val(f.p), c: val(f.c), f: val(f.f) };
    if (!f.name.trim()) return setErr("Escribe el nombre del alimento.");
    if (f.kcal.trim() === "" || !(n.kcal >= 0 && n.kcal <= 5000)) return setErr("Escribe las calorías de una porción, de 0 a 5000.");
    if (![n.g, n.p, n.c, n.f].every((x) => x >= 0 && x <= 5000)) return setErr("Revisa los gramos: solo números, sin letras.");
    onSave({
      id: food?.id ?? `own-${newId()}`, own: true, emoji, name: f.name.trim(), portion: f.portion.trim() || "1 porción",
      ...(food?.code ?? code ? { code: food?.code ?? code } : {}), ...(food?.unit ? { unit: food.unit } : {}), ...(food?.pack ? { pack: food.pack } : {}),
      ...(n.g > 0 ? { g: n.g } : {}), kcal: Math.round(n.kcal), p: n.p, c: n.c, f: n.f,
      // Si se escribieron otros números, los ingredientes ya no cuadran.
      ...(food?.parts && n.g === food.g && n.kcal === food.kcal && n.p === food.p && n.c === food.c && n.f === food.f ? { parts: food.parts } : {}),
    });
  };
  const field = (k: keyof typeof f, label: string, unit?: string) => (
    <label className="field"><span>{label}</span>
      <span className="inp"><input inputMode={unit ? "decimal" : "text"} maxLength={60} value={f[k]} onChange={set(k)} />{unit && <i>{unit}</i>}</span>
    </label>
  );
  return (
    <Sheet title={food ? "Editar alimento" : "Nuevo alimento"} onClose={onClose} onBack={onBack} foot={
      <>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="foot-row">
          {onDelete && <button type="button" className="btn quiet" onClick={onDelete}><Trash2 /> Borrar</button>}
          <button type="submit" form="own-food" className="btn main">Guardar alimento</button>
        </div>
      </>
    }>
      <form id="own-food" onSubmit={submit} noValidate>
        {code && !food && <p className="hint">Copia los datos de la etiqueta una sola vez: la próxima vez que lo escanees ya estará guardado.</p>}
        {field("name", "Nombre")}
        <div className="grid2">{field("portion", "Porción")}{field("g", "Peso (opcional)", food?.unit ?? "g")}</div>
        {field("kcal", "Calorías por porción", "kcal")}
        <div className="grid3">{field("p", "Proteína", "g")}{field("c", "Carbohid.", "g")}{field("f", "Grasa", "g")}</div>
        {!code && <p className="hint">En los productos empaquetados, copia los datos de la etiqueta.</p>}
        <h3>Dibujo</h3>
        <div className="emojis" role="group" aria-label="Dibujo">
          {EMOJIS.map((x) => <button type="button" key={x} className="dish" aria-label={`Dibujo ${x}`} aria-pressed={x === emoji} onClick={() => setEmoji(x)}>{x}</button>)}
        </div>
      </form>
    </Sheet>
  );
}
