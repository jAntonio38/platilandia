// Ingredientes de un platillo: cambiar gramos, corregir, quitar y agregar.
// Se muestran en la cantidad que se comió (porción × qty), para que sumen el total de arriba.
import { useEffect, useState } from "react";
import { Check, Pencil, Plus, X } from "lucide-react";
import { FOODS, searchFoods, type Food, type Part } from "../helpers/foods";
import { partOf, scalePart } from "../helpers/parts";
import { fmt } from "../helpers/dates";

const parse = (s: string) => Number(s.replace(",", "."));
const show = (n: number) => String(Math.round(n));

export function Ingredients({ parts, qty, own, onChange, onForm }: { parts: Part[]; qty: number; own: Food[]; onChange: (p: Part[]) => void; onForm: (open: boolean) => void }) {
  /** Fila abierta para corregir; parts.length = ingrediente nuevo. */
  const [open, setOpen] = useState<number | null>(null);
  // Con un ingrediente a medio corregir no se puede guardar: se perdería sin avisar.
  useEffect(() => { onForm(open !== null); return () => onForm(false); }, [open, onForm]);
  const put = (i: number, p: Part) => onChange(i < parts.length ? parts.map((x, k) => (k === i ? p : x)) : [...parts, p]);

  return (
    <div className="parts">
      <ul>
        {parts.map((x, i) => open === i ? (
          <li key={i}><PartForm part={scalePart(x, qty)} own={own} onCancel={() => setOpen(null)} onSave={(p) => { put(i, scalePart(p, 1 / qty)); setOpen(null); }} /></li>
        ) : (
          <li key={i} className="part">
            <button type="button" className="part-name" aria-label={`Editar ${x.name}`} onClick={() => setOpen(i)}><span>{x.name}</span><Pencil /></button>
            <Grams name={x.name} g={x.g * qty} onG={(g) => put(i, scalePart(x, g / (x.g * qty)))} />
            <span className="part-kcal">{fmt(Math.round(x.kcal * qty))}<small> kcal</small></span>
            <button type="button" className="icon-btn" aria-label={`Quitar ${x.name}`} disabled={parts.length === 1} onClick={() => { setOpen(null); onChange(parts.filter((_, k) => k !== i)); }}><X /></button>
          </li>
        ))}
      </ul>
      {open === parts.length
        ? <PartForm own={own} onCancel={() => setOpen(null)} onSave={(p) => { put(parts.length, scalePart(p, 1 / qty)); setOpen(null); }} />
        : <button type="button" className="link" onClick={() => setOpen(parts.length)}><Plus /> Agregar ingrediente</button>}
    </div>
  );
}

function Grams({ name, g, onG }: { name: string; g: number; onG: (g: number) => void }) {
  // Mientras se escribe manda el texto; al salir vuelve a mostrar el valor real.
  const [text, setText] = useState<string | null>(null);
  return (
    <span className="part-g">
      <input inputMode="decimal" aria-label={`Gramos de ${name}`} value={text ?? show(g)} onFocus={(e) => { setText(show(g)); e.target.select(); }} onBlur={() => setText(null)}
        onChange={(e) => { setText(e.target.value); const n = parse(e.target.value); if (n > 0 && n <= 5000) onG(n); }} /> g
    </span>
  );
}

function PartForm({ part, own, onSave, onCancel }: { part?: Part; own: Food[]; onSave: (p: Part) => void; onCancel: () => void }) {
  const [name, setName] = useState(part?.name ?? "");
  const [g, setG] = useState(part ? show(part.g) : "");
  const [kcal, setKcal] = useState(part ? show(part.kcal) : "");
  /** De dónde salen proteína, carbohidratos y grasa. */
  const [base, setBase] = useState<Part | null>(part ?? null);
  const [touched, setTouched] = useState(false);
  const [err, setErr] = useState("");
  const found = touched && name.trim().length > 1 ? searchFoods([...own, ...FOODS].filter((f) => f.g && !f.parts), name).slice(0, 4) : [];

  const pick = (f: Food) => {
    const p = partOf(f, parse(g) > 0 ? parse(g) : f.g!);
    setBase(p); setName(p.name); setG(show(p.g)); setKcal(show(p.kcal)); setTouched(false); setErr("");
  };
  const grams = (t: string) => {
    setErr(""); setG(t);
    if (base && base.g > 0 && parse(t) > 0) setKcal(show((base.kcal * parse(t)) / base.g));
  };
  const save = () => {
    const [n, k] = [parse(g), kcal.trim() === "" ? NaN : parse(kcal)];
    if (!name.trim()) return setErr("Escribe el nombre del ingrediente.");
    if (!(n > 0 && n <= 5000)) return setErr("Escribe cuántos gramos lleva.");
    if (!(k >= 0 && k <= 5000)) return setErr("Escribe sus calorías, o elige uno de la lista.");
    const same = base ? scalePart(base, n / base.g) : null;
    // Si se corrigieron las calorías a mano, los macronutrientes cambian en la misma proporción.
    const ratio = same && same.kcal > 0 && show(same.kcal) !== kcal.trim() ? k / same.kcal : 1;
    onSave({ name: name.trim(), g: n, kcal: same && ratio === 1 && same.kcal > 0 ? same.kcal : k, p: (same?.p ?? 0) * ratio, c: (same?.c ?? 0) * ratio, f: (same?.f ?? 0) * ratio });
  };

  return (
    <div className="part-form">
      <label className="field"><span>Ingrediente</span><span className="inp"><input autoFocus={!part} maxLength={60} placeholder="Busca: arroz, queso, aceite…" value={name} onChange={(e) => { setName(e.target.value); setTouched(true); setErr(""); }} /></span></label>
      {found.length > 0 && <div className="found">{found.map((f) => <button type="button" key={f.id} onClick={() => pick(f)}><span>{f.emoji} {f.name}</span><small>{fmt(Math.round((f.kcal / f.g!) * 100))} kcal en 100 g</small></button>)}</div>}
      <div className="grid2">
        <label className="field"><span>Peso</span><span className="inp"><input inputMode="decimal" value={g} onChange={(e) => grams(e.target.value)} /><i>g</i></span></label>
        <label className="field"><span>Calorías</span><span className="inp"><input inputMode="decimal" value={kcal} onChange={(e) => { setKcal(e.target.value); setErr(""); }} /><i>kcal</i></span></label>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="foot-row">
        <button type="button" className="btn quiet" onClick={onCancel}>Cancelar</button>
        <button type="button" className="btn main" onClick={save}><Check /> Listo</button>
      </div>
    </div>
  );
}
