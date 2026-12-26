import { ChevronLeft, ChevronRight } from "lucide-react";
import { totals, type Data } from "../helpers/store";
import { addDays, fmt, shortDate, weekday, weekStart } from "../helpers/dates";

export function Week({ data, goal, day, today, setDay, onOpen }: { data: Data; goal: number; day: string; today: string; setDay: (d: string) => void; onOpen: (d: string) => void }) {
  const start = weekStart(day);
  const first = addDays(start, 0), last = addDays(start, 6);
  const week = data.entries.filter((e) => e.day >= first && e.day <= last);
  const days = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(start, i);
    const list = week.filter((e) => e.day === key);
    return { key, kcal: totals(list).kcal, has: list.length > 0 };
  });
  const logged = days.filter((d) => d.has);
  const avg = logged.length ? Math.round(logged.reduce((s, d) => s + d.kcal, 0) / logged.length) : 0;
  const max = Math.max(goal * 1.2, ...days.map((d) => d.kcal));
  const go = (n: number) => { const d = addDays(start, n); setDay(d > today ? today : d); };
  return (
    <>
      <div className="daybar">
        <button type="button" className="icon-btn" aria-label="Semana anterior" onClick={() => go(-7)}><ChevronLeft /></button>
        <h1>{start === weekStart(today) ? "Esta semana" : `${shortDate(start)} al ${shortDate(addDays(start, 6))}`}</h1>
        <button type="button" className="icon-btn" aria-label="Semana siguiente" disabled={addDays(start, 7) > today} onClick={() => go(7)}><ChevronRight /></button>
      </div>
      <div className="avg">
        {logged.length ? (
          <><p className="big-kcal">{fmt(avg)}<small> kcal al día</small></p><p className="hint">Promedio de {logged.length === 1 ? "1 día registrado" : `${logged.length} días registrados`}. Tu meta es {fmt(goal)}.</p></>
        ) : <p className="empty">No hay comidas registradas esta semana.</p>}
      </div>
      <ul className="week">
        {days.map((d) => (
          <li key={d.key}>
            <button type="button" disabled={d.key > today} onClick={() => onOpen(d.key)}>
              <span className={d.key === today ? "now" : ""}>{weekday(d.key)}</span>
              <div className="wbar"><i style={{ width: `${(d.kcal / max) * 100}%` }} /><em style={{ left: `${(goal / max) * 100}%` }} /></div>
              <b>{d.has ? fmt(d.kcal) : <><span aria-hidden="true">–</span><span className="sr">sin registro</span></>}</b>
            </button>
          </li>
        ))}
      </ul>
      <p className="hint legend"><em /> Tu meta. Toca un día para abrirlo.</p>
    </>
  );
}
