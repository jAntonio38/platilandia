// Pestañas que se cambian deslizando el dedo a los lados, con animación. La pantalla sigue al dedo
// y, al soltar, pasa a la pestaña de al lado o regresa si te arrepientes. Al tocar una pestaña,
// la nueva entra desde su lado. Mismo archivo en las apps de JJ Studio.
// La zona que se desliza lleva touch-action: pan-y, para que el scroll de arriba abajo siga siendo del navegador.
import { useEffect, useLayoutEffect, useRef, type PointerEvent, type RefObject } from "react";

const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const EASE = "cubic-bezier(0.2, 0.8, 0.3, 1)";

export function useSwipeTabs(el: RefObject<HTMLElement | null>, index: number, count: number, go: (i: number) => void, enabled = true) {
  const drag = useRef<{ x: number; y: number; dx: number; t: number; v: number; mode: "" | "h" | "v"; id: number } | null>(null);
  const fromSwipe = useRef(false);
  const last = useRef(index);

  const place = (x: number, ms: number, fade = false) => {
    const n = el.current;
    if (!n) return;
    n.style.transition = ms ? `transform ${ms}ms ${EASE}, opacity ${ms}ms ${EASE}` : "none";
    n.style.transform = x ? `translateX(${x}px)` : "";
    n.style.opacity = fade ? "0" : "";
  };

  // La pestaña nueva entra desde su lado (desde el borde si se deslizó; un poco si se tocó el botón).
  useLayoutEffect(() => {
    const prev = last.current;
    last.current = index;
    if (prev === index || !el.current || reduced()) { fromSwipe.current = false; return; }
    const dir = index > prev ? 1 : -1;
    const w = el.current.offsetWidth || window.innerWidth;
    place(dir * (fromSwipe.current ? w * 0.6 : 56), 0, !fromSwipe.current);
    fromSwipe.current = false;
    void el.current.offsetWidth; // aplica la posición inicial antes de animar
    place(0, 240);
  }, [index]);

  // Un toque que fue en realidad un deslizamiento no debe pulsar nada.
  useEffect(() => {
    const n = el.current;
    if (!n) return;
    const eat = (e: Event) => {
      if (n.dataset.swiped) { e.stopPropagation(); e.preventDefault(); delete n.dataset.swiped; }
    };
    n.addEventListener("click", eat, true);
    return () => n.removeEventListener("click", eat, true);
  }, [el]);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!enabled || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    if ((e.target as HTMLElement).closest("input, textarea, select, [data-noswipe]")) return;
    drag.current = { x: e.clientX, y: e.clientY, dx: 0, t: e.timeStamp, v: 0, mode: "", id: e.pointerId };
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.mode) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        d.mode = "h";
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* nada */ }
      } else if (Math.abs(dy) > 12) d.mode = "v";
      else return;
    }
    if (d.mode !== "h") return;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.v = d.v * 0.6 + ((dx - d.dx) / dt) * 0.4;
    d.dx = dx;
    d.t = e.timeStamp;
    // En la primera y la última pestaña, el dedo «tira» pero cuesta más (no hay más allá).
    const edge = (index === 0 && dx > 0) || (index === count - 1 && dx < 0);
    place(edge ? dx * 0.25 : dx, 0);
  };
  const end = (e: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.mode !== "h" || !el.current) return;
    el.current.dataset.swiped = "1";
    window.setTimeout(() => { if (el.current) delete el.current.dataset.swiped; }, 350);
    const w = el.current.offsetWidth || window.innerWidth;
    const flick = e.timeStamp - d.t < 90 && Math.abs(d.v) > 0.45 && Math.abs(d.dx) > 30;
    const want = d.dx < 0 ? index + 1 : index - 1;
    if (cancelled || want < 0 || want >= count || (!flick && Math.abs(d.dx) < Math.min(140, w * 0.25))) {
      place(0, 260);
      return;
    }
    if (reduced()) { place(0, 0); go(want); return; }
    place(d.dx < 0 ? -w * 0.6 : w * 0.6, 150, true);
    window.setTimeout(() => { fromSwipe.current = true; go(want); }, 140);
  };

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: (e: PointerEvent<HTMLElement>) => end(e, false),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => end(e, true),
    style: { touchAction: "pan-y" } as const,
  };
}
