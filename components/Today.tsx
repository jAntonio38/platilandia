import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { MEALS, totals, type Data, type Entry, type MealId } from "../helpers/store";
import { macroGoals } from "../helpers/goal";
import { addDays, dayLabel, fmt } from "../helpers/dates";
import { FoodRow } from "./FoodRow";
import { Plate } from "./Plate";

const amount = (e: Entry) => (e.qty === 1 ? e.food.portion : `${fmt(e.qty)} × ${e.food.portion}`);

export function Today({ data, goal, day, today, setDay, onAdd, onEdit, onGoal }: { data: Data; goal: number; day: string; today: string; setDay: (d: string) => void; onAdd: (m: MealId) => void; onEdit: (e: Entry) => void; onGoal: () => void }) {
  const entries = data.entries.filter((e) => e.day === day);
  const t = totals(entries);
  const mg = macroGoals(goal);
  const macros = [["p", "Proteína"], ["c", "Carbohidratos"], ["f", "Grasa"]] as const;
  return (
    <>
      <div className="daybar">
        <button type="button" className="icon-btn" aria-label="Día anterior" onClick={() => setDay(addDays(day, -1))}><ChevronLeft /></button>
        <h1>{dayLabel(day, today)}</h1>
        <button type="button" className="icon-btn" aria-label="Día siguiente" disabled={day >= today} onClick={() => setDay(addDays(day, 1))}><ChevronRight /></button>
      </div>
      <Plate eaten={t.kcal} goal={goal} />
      {!data.goal && <button type="button" className="tip" onClick={onGoal}><b>Pon tu meta diaria</b><span>Por ahora usamos {fmt(goal)} kcal de ejemplo.</span><ChevronRight /></button>}
      <div className="macros">
        {macros.map(([k, name]) => (
          <div key={k} className={`macro m-${k}`}>
            <span>{name}</span>
            <div className="bar"><i style={{ width: `${Math.min(100, (t[k] / mg[k]) * 100)}%` }} /></div>
            <small><b>{fmt(Math.round(t[k]))}</b> de {mg[k]} g</small>
          </div>
        ))}
      </div>
      {MEALS.map((m) => {
        const list = entries.filter((e) => e.meal === m.id);
        return (
          <section key={m.id} className="meal">
            <header>
              <h2>{m.name}</h2>
              {list.length > 0 && <span>{fmt(totals(list).kcal)} kcal</span>}
              <button type="button" className="round" aria-label={`Agregar a ${m.name}`} onClick={() => onAdd(m.id)}><Plus /></button>
            </header>
            {list.length > 0 && <ul className="foods">{list.map((e) => <FoodRow key={e.id} food={e.food} detail={amount(e)} kcal={Math.round(e.food.kcal * e.qty)} onOpen={() => onEdit(e)} />)}</ul>}
          </section>
        );
      })}
    </>
  );
}
