// Meta diaria: se escribe a mano o se calcula con los datos del cuerpo.
import { useState } from "react";
import { ACTIVITY, bodyError, GOAL_MAX, GOAL_MIN, suggestGoal, type Aim, type Body, type Sex } from "../helpers/goal";
import { fmt } from "../helpers/dates";
import { Sheet } from "./Sheet";

export function GoalSheet({ goal, body, onSave, onClose }: { goal: number | null; body: Body | null; onSave: (goal: number, body: Body | null) => void; onClose: () => void }) {
  const [mode, setMode] = useState<"calc" | "hand">(goal && !body ? "hand" : "calc");
  const [hand, setHand] = useState(String(goal ?? 2000));
  const [sex, setSex] = useState<Sex>(body?.sex ?? "h");
  const [aim, setAim] = useState<Aim>(body?.aim ?? "mantener");
  const [act, setAct] = useState(body?.activity ?? 1.2);
  const [t, setT] = useState({ age: body ? String(body.age) : "", height: body ? String(body.height) : "", weight: body ? String(body.weight) : "" });

  const num = (s: string) => Number(s.replace(",", ".")) || 0;
  const b: Body = { sex, aim, activity: act, age: num(t.age), height: num(t.height), weight: num(t.weight) };
  const filled = t.age && t.height && t.weight;
  const problem = filled ? bodyError(b) : null;
  const calc = filled && !problem ? suggestGoal(b) : null;
  const handN = Math.round(num(hand));
  const handOk = handN >= GOAL_MIN && handN <= GOAL_MAX;
  const value = mode === "calc" ? calc : handOk ? handN : null;

  const field = (k: keyof typeof t, label: string, unit: string) => (
    <label className="field"><span>{label}</span><span className="inp"><input inputMode="decimal" value={t[k]} onChange={(e) => setT({ ...t, [k]: e.target.value })} /><i>{unit}</i></span></label>
  );
  return (
    <Sheet title="Tu meta diaria" onClose={onClose} foot={
      <button type="button" className="btn main wide" disabled={!value} onClick={() => value && onSave(value, mode === "calc" ? b : null)}>
        {value ? `Usar ${fmt(value)} kcal al día` : "Completa los datos"}
      </button>
    }>
      <div className="seg" role="group" aria-label="Cómo poner la meta">
        <button type="button" aria-pressed={mode === "calc"} onClick={() => setMode("calc")}>Calcularla</button>
        <button type="button" aria-pressed={mode === "hand"} onClick={() => setMode("hand")}>Escribirla</button>
      </div>
      {mode === "hand" ? (
        <>
          <label className="field"><span>Calorías al día</span><span className="inp"><input inputMode="numeric" value={hand} onChange={(e) => setHand(e.target.value)} /><i>kcal</i></span></label>
          <p className={handOk ? "hint" : "err"}>Entre {fmt(GOAL_MIN)} y {fmt(GOAL_MAX)}. Comer menos de {fmt(GOAL_MIN)} solo debe hacerse con seguimiento médico.</p>
        </>
      ) : (
        <>
          <h3>Quiero</h3>
          <div className="chips" role="group" aria-label="Objetivo">
            {([["bajar", "Bajar poco a poco"], ["mantener", "Mantenerme"], ["subir", "Subir"]] as const).map(([v, l]) => <button type="button" key={v} aria-pressed={aim === v} onClick={() => setAim(v)}>{l}</button>)}
          </div>
          <div className="grid3">{field("age", "Edad", "años")}{field("height", "Estatura", "cm")}{field("weight", "Peso", "kg")}</div>
          {problem && <p className="err" role="alert">{problem}</p>}
          <h3>Sexo, para la fórmula</h3>
          <div className="chips" role="group" aria-label="Sexo">
            <button type="button" aria-pressed={sex === "h"} onClick={() => setSex("h")}>Hombre</button>
            <button type="button" aria-pressed={sex === "m"} onClick={() => setSex("m")}>Mujer</button>
          </div>
          <h3>Actividad</h3>
          <div className="chips col" role="group" aria-label="Actividad">
            {ACTIVITY.map((a) => <button type="button" key={a.v} aria-pressed={act === a.v} onClick={() => setAct(a.v)}>{a.label}</button>)}
          </div>
          <p className="hint">Es una estimación general, no un consejo médico. Si estás en embarazo o lactancia, o tienes una condición de salud, consulta a un profesional.</p>
        </>
      )}
    </Sheet>
  );
}
