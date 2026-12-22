// El plato del día: cada pétalo del borde es una parte de la meta y se pinta al comer.
import { fmt } from "../helpers/dates";

const N = 24;
const PETAL = "M0 -146 C 13 -138 13 -120 0 -112 C -13 -120 -13 -138 0 -146 Z";

export function Plate({ eaten, goal }: { eaten: number; goal: number }) {
  const pct = eaten / goal;
  const full = eaten > 0 ? Math.max(1, Math.min(N, Math.floor(pct * N))) : 0;
  // Lo que pasa de la meta se pinta en amarillo, encima, sin regañar a nadie.
  const extra = Math.min(N, Math.max(0, Math.ceil((pct - 1) * N)));
  const left = goal - eaten;
  const face = eaten === 0 ? "sleep" : pct >= 0.9 ? "full" : "awake";
  const label = left >= 0 ? `Te quedan ${fmt(left)} calorías de ${fmt(goal)}` : `${fmt(-left)} calorías más que tu meta de ${fmt(goal)}`;
  return (
    <svg className="plate" viewBox="-160 -160 320 320" role="img" aria-label={label}>
      <circle className="pl-edge" r="157" />
      <circle className="pl-body" r="152" />
      {Array.from({ length: N }, (_, i) => (
        <g key={i} transform={`rotate(${(360 / N) * i})`}>
          <path className={`petal ${i < extra ? "extra" : i < full ? "on" : ""}`} d={PETAL} style={{ transitionDelay: `${i * 18}ms` }} />
          <circle className="dot" cy="-106" r="2.2" transform={`rotate(${180 / N})`} />
        </g>
      ))}
      <circle className="pl-well" r="98" />
      <g className="face">
        {face === "awake" ? (
          <><circle cx="-17" cy="-58" r="5" /><circle cx="17" cy="-58" r="5" /></>
        ) : (
          <g className="stroke">
            <path d={face === "sleep" ? "M-24 -60 q7 7 14 0 M10 -60 q7 7 14 0" : "M-24 -55 q7 -8 14 0 M10 -55 q7 -8 14 0"} />
          </g>
        )}
        <g className="stroke"><path d={face === "sleep" ? "M-4 -47 h8" : "M-8 -50 q8 9 16 0"} /></g>
        {face !== "sleep" && <g className="cheek"><circle cx="-32" cy="-49" r="5" /><circle cx="32" cy="-49" r="5" /></g>}
      </g>
      <text className="pl-small" y="-20">{left >= 0 ? "Te quedan" : "Sobre tu meta"}</text>
      <text className="pl-num" y="28">{fmt(Math.abs(left))}</text>
      <text className="pl-small" y="52">calorías</text>
      <text className="pl-sub" y="76">{fmt(eaten)} de {fmt(goal)}</text>
    </svg>
  );
}
