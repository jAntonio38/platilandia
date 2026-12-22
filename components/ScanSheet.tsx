// Escanear un producto, o escribir su código a mano.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ScanBarcode } from "lucide-react";
import { hasScanner, lookup, scan } from "../app/products";
import { cleanBarcode } from "../helpers/barcode";
import type { Food } from "../helpers/foods";
import { Sheet } from "./Sheet";

type State = { s: "ready"; msg?: string } | { s: "camera" } | { s: "busy" } | { s: "offline"; code: string } | { s: "none"; code: string; name: string };

export function ScanSheet({ own, onFood, onManual, onClose, onBack }: { own: Food[]; onFood: (f: Food) => void; onManual: (code: string, name: string) => void; onClose: () => void; onBack: () => void }) {
  const [st, setSt] = useState<State>({ s: hasScanner() ? "camera" : "ready" });
  const [text, setText] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const find = useCallback(async (code: string) => {
    // Primero lo guardado en el teléfono: respeta tus correcciones y funciona sin internet.
    const mine = own.find((f) => f.code === code);
    if (mine) return onFood(mine);
    setSt({ s: "busy" });
    try {
      const r = await lookup(code);
      if (!alive.current) return;
      if (r.status === "ok") onFood(r.food);
      else setSt({ s: "none", code, name: r.status === "partial" ? r.name : "" });
    } catch {
      if (alive.current) setSt({ s: "offline", code });
    }
  }, [own, onFood]);

  const camera = useCallback(async () => {
    setSt({ s: "camera" });
    const r = await scan();
    if (!alive.current) return;
    if (r.status === "ok") return void find(r.code);
    if (r.status === "cancel") return setSt({ s: "ready" });
    setSt({ s: "ready", msg: r.status === "denied" ? "Falta el permiso de la cámara. Actívalo en Ajustes del teléfono, Aplicaciones, Platilandia, Permisos." : r.status === "invalid" ? "Ese no es un código de producto. Busca el de barras, con números debajo." : "No se pudo abrir la cámara. Puedes escribir el código." });
  }, [find]);

  const started = useRef(false);
  useEffect(() => {
    if (started.current || !hasScanner()) return;
    started.current = true;
    void camera();
  }, [camera]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const code = cleanBarcode(text);
    if (code) void find(code);
    else setSt({ s: "ready", msg: "Revisa el código: son 8, 12 o 13 números y alguno no coincide." });
  };

  return (
    <Sheet title="Código de barras" onClose={onClose} onBack={onBack}>
      <div className="scan-box" aria-live="polite">
        {st.s === "camera" && <p className="empty">Abriendo la cámara…</p>}
        {st.s === "busy" && <p className="empty">Buscando el producto…</p>}
        {st.s === "offline" && (
          <>
            <p className="empty">No se pudo consultar el producto. Revisa tu internet e inténtalo de nuevo.</p>
            <button type="button" className="btn main wide" onClick={() => void find(st.code)}>Reintentar</button>
            <button type="button" className="btn quiet wide" onClick={() => onManual(st.code, "")}>Copiar los datos de la etiqueta</button>
          </>
        )}
        {st.s === "none" && (
          <>
            <p className="empty">{st.name ? <><b>{st.name}</b> está en la base, pero sin calorías.</> : "Este producto todavía no está en la base."} Copia los datos de la etiqueta y queda guardado con su código.</p>
            <button type="button" className="btn main wide" onClick={() => onManual(st.code, st.name)}>Copiar los datos de la etiqueta</button>
            <button type="button" className="btn quiet wide" onClick={() => { setText(""); if (hasScanner()) void camera(); else setSt({ s: "ready" }); }}>Escanear otro</button>
          </>
        )}
        {st.s === "ready" && (
          <>
            {hasScanner() && <button type="button" className="btn main wide" onClick={() => void camera()}><ScanBarcode /> Abrir la cámara</button>}
            {st.msg && <p className="err" role="alert">{st.msg}</p>}
            <form onSubmit={submit}>
              <label className="field"><span>Escribe los números del código</span><span className="inp"><input inputMode="numeric" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} /></span></label>
              <button type="submit" className="btn quiet wide" disabled={!text.trim()}>Buscar producto</button>
            </form>
          </>
        )}
      </div>
    </Sheet>
  );
}
