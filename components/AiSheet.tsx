// Registrar con foto, texto o voz. La IA propone y la persona corrige antes de agregar.
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Camera, ChevronDown, Images, Mic, Minus, Plus, Square, X } from "lucide-react";
import { AiFail, analyze, checkCode, getCode, MAX_SECONDS, record, setCode, shrinkPhoto, type Ask, type Recording } from "../app/ai";
import type { Guess } from "../helpers/ai";
import { MEALS, type MealId } from "../helpers/store";
import { fmt } from "../helpers/dates";
import type { Food, Part } from "../helpers/foods";
import { sumParts } from "../helpers/parts";
import { AI_ERR } from "./aiErrors";
import { Ingredients } from "./Ingredients";
import { Sheet } from "./Sheet";

export function AiSheet({ meal: meal0, own, onAdd, onClose, onBack }: { meal: MealId; own: Food[]; onAdd: (items: Guess[], meal: MealId) => void; onClose: () => void; onBack: () => void }) {
  const [ready, setReady] = useState(() => !!getCode());
  const [codeText, setCodeText] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState("");
  const [rec, setRec] = useState<{ r: Recording; at: number } | null>(null);
  const [secs, setSecs] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ items: Guess[]; note: string } | null>(null);
  const [form, setForm] = useState(false);
  const [open, setOpen] = useState("");
  const [fix, setFix] = useState("");
  const [meal, setMeal] = useState(meal0);
  const last = useRef<Ask>({});
  const alive = useRef(true);
  const recRef = useRef<Recording | null>(null);
  const cam = useRef<HTMLInputElement>(null);
  const gal = useRef<HTMLInputElement>(null);

  // Al cerrar la hoja se apaga el micrófono y se ignora lo que llegue tarde.
  useEffect(() => { alive.current = true; return () => { alive.current = false; recRef.current?.cancel(); }; }, []);

  const fail = (e: unknown) => {
    if (!alive.current) return;
    const kind = e instanceof AiFail ? e.kind : "ai";
    if (kind === "code") { setCode(""); setReady(false); }
    setErr(AI_ERR[kind]);
  };

  const send = async (ask: Ask) => {
    setBusy(true); setErr("");
    try {
      const r = await analyze(ask);
      if (!alive.current) return;
      last.current = ask;
      setResult(r); setFix("");
    } catch (e) { fail(e); }
    if (alive.current) setBusy(false);
  };

  const enter = async (e: FormEvent) => {
    e.preventDefault();
    const c = codeText.trim().toLowerCase();
    setBusy(true); setErr("");
    try { await checkCode(c); setCode(c); if (alive.current) setReady(true); } catch (x) { fail(x); }
    if (alive.current) setBusy(false);
  };

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try { const p = await shrinkPhoto(file); setPhoto(p); setErr(""); } catch { setErr("No se pudo abrir esa foto. Prueba con otra."); }
  };

  const startRec = async () => {
    setErr("");
    try {
      const r = await record();
      if (!alive.current) return r.cancel();
      recRef.current = r;
      setSecs(0); setRec({ r, at: Date.now() });
    } catch { setErr("No se pudo usar el micrófono. Revisa el permiso en Ajustes del teléfono, Aplicaciones, Platilandia, Permisos."); }
  };
  const stopRec = async () => {
    if (!rec) return;
    setRec(null); setBusy(true);
    recRef.current = null;
    const audio = await rec.r.stop().catch(() => null);
    if (!alive.current) return;
    if (!audio) { setBusy(false); return setErr("No se escuchó nada. Inténtalo otra vez."); }
    await send({ audio, text: text.trim(), image: photo });
  };
  const stopRef = useRef(stopRec);
  stopRef.current = stopRec;
  useEffect(() => {
    if (!rec) return;
    const t = window.setInterval(() => {
      const s = Math.floor((Date.now() - rec.at) / 1000);
      setSecs(s);
      if (s >= MAX_SECONDS) void stopRef.current();
    }, 250);
    return () => window.clearInterval(t);
  }, [rec]);

  const setQty = (i: number, d: number) => setResult((r) => r && { ...r, items: r.items.map((x, k) => (k === i ? { ...x, qty: Math.max(0.5, Math.round((x.qty + d) * 100) / 100) } : x)) });
  const setParts = (i: number, parts: Part[]) => setResult((r) => r && { ...r, items: r.items.map((x, k) => (k === i ? { ...x, food: { ...x.food, ...sumParts(parts) } } : x)) });
  const drop = (i: number) => setResult((r) => r && { ...r, items: r.items.filter((_, k) => k !== i) });
  const correct = () => {
    const now = result!.items.map((x) => `${x.qty} × ${x.food.portion} de ${x.food.name}${x.food.parts ? ` (cada una: ${x.food.parts.map((p) => `${p.name} ${Math.round(p.g)} g`).join(", ")})` : ""}`).join("; ");
    void send({ ...last.current, text: `${last.current.text ? `${last.current.text}\n` : ""}Tu respuesta anterior: ${now}\nCorrección: ${fix.trim()}`.slice(-1500) });
  };
  const again = () => { setResult(null); setPhoto(""); setText(""); setErr(""); };

  if (!ready) {
    return (
      <Sheet noDrag title="Foto, texto o voz" onClose={onClose} onBack={onBack}>
        <form onSubmit={enter}>
          <p>Escribe tu código de acceso. Solo se pide la primera vez.</p>
          <label className="field"><span>Código de acceso</span><span className="inp"><input autoCapitalize="none" autoComplete="off" spellCheck={false} value={codeText} onChange={(e) => setCodeText(e.target.value)} /></span></label>
          {err && <p className="err" role="alert">{err}</p>}
          <p className="note">Lo que mandes lo analiza Google Gemini, y con el plan gratuito Google puede usarlo para mejorar sus productos. Fotografía solo la comida, sin personas ni datos personales.</p>
          <button type="submit" className="btn main wide" style={{ marginTop: 14 }} disabled={busy || !codeText.trim()}>{busy ? "Comprobando…" : "Continuar"}</button>
        </form>
      </Sheet>
    );
  }

  if (result) {
    const total = result.items.reduce((s, x) => s + Math.round(x.food.kcal * x.qty), 0);
    return (
      <Sheet noDrag title="Revisa antes de agregar" onClose={onClose} onBack={again} foot={result.items.length > 0 &&
        <button type="button" className="btn main wide" disabled={busy || form} onClick={() => onAdd(result.items, meal)}>Agregar {fmt(total)} kcal</button>}>
        <div aria-busy={busy} className={busy ? "dim" : ""}>
          {photo && <img className="shot" src={photo} alt="Tu foto" />}
          {result.items.length === 0 && <p className="empty">{result.note || "No se encontró comida. Prueba con otra foto o descríbela con palabras."}</p>}
          <ul className="guesses">
            {result.items.map((x, i) => (
              <li key={x.food.id}>
                <span className="dish" aria-hidden="true">{x.food.emoji}</span>
                <div className="food-txt"><b>{x.food.name}</b><small>{x.food.portion}{x.food.g ? ` (${x.food.g} g)` : ""}{!x.sure && <em> · Revísalo</em>}</small></div>
                <button type="button" className="icon-btn" aria-label={`Quitar ${x.food.name}`} onClick={() => drop(i)}><X /></button>
                <div className="qty">
                  <button type="button" className="round" aria-label={`Menos ${x.food.name}`} onClick={() => setQty(i, -0.5)}><Minus /></button>
                  <b>{fmt(x.qty)}</b>
                  <button type="button" className="round" aria-label={`Más ${x.food.name}`} onClick={() => setQty(i, 0.5)}><Plus /></button>
                </div>
                <span className="food-kcal">{fmt(Math.round(x.food.kcal * x.qty))}<small> kcal</small></span>
                {x.food.parts && <div className="more">
                  <button type="button" className="link" aria-expanded={open === x.food.id} onClick={() => setOpen(open === x.food.id ? "" : x.food.id)}><ChevronDown /> {x.food.parts.length} {x.food.parts.length === 1 ? "ingrediente" : "ingredientes"}</button>
                  {open === x.food.id && <Ingredients parts={x.food.parts} qty={x.qty} own={own} onChange={(p) => setParts(i, p)} onForm={setForm} />}
                </div>}
              </li>
            ))}
          </ul>
          {result.items.length > 0 && <>
            <p className="note">{result.note ? `${result.note} ` : ""}Es una estimación: el aceite, el azúcar y las salsas no siempre se ven.</p>
            <h3>¿Algo no está bien?</h3>
            <div className="fix"><input aria-label="Corrección" placeholder="Eran de pollo, sin crema" value={fix} onChange={(e) => setFix(e.target.value)} /><button type="button" className="btn quiet" disabled={busy || !fix.trim()} onClick={correct}>{busy ? "Corrigiendo…" : "Corregir"}</button></div>
            {err && <p className="err" role="alert">{err}</p>}
            <h3>¿En qué comida?</h3>
            <div className="chips" role="group" aria-label="Comida">{MEALS.map((m) => <button type="button" key={m.id} aria-pressed={meal === m.id} onClick={() => setMeal(m.id)}>{m.name}</button>)}</div>
          </>}
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet noDrag title="Foto, texto o voz" onClose={onClose} onBack={onBack} foot={!rec &&
      <button type="button" className="btn main wide" disabled={busy || (!text.trim() && !photo)} onClick={() => void send({ text: text.trim(), image: photo })}>{busy ? "Analizando…" : "Analizar"}</button>}>
      <input ref={cam} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
      <input ref={gal} type="file" accept="image/*" hidden onChange={pick} />
      {rec ? (
        <div className="recording">
          <p className="big-kcal" aria-hidden="true">0:{String(secs).padStart(2, "0")}</p>
          <p role="status">Te escucho. Di qué comiste y cuánto.</p>
          <button type="button" className="btn main wide" onClick={() => void stopRec()}><Square /> Terminar</button>
          <button type="button" className="btn quiet wide" onClick={() => { rec.r.cancel(); recRef.current = null; setRec(null); }}>Cancelar</button>
        </div>
      ) : (
        <fieldset disabled={busy} className={busy ? "dim" : ""}>
          {photo ? (
            <div className="shot-box"><img className="shot" src={photo} alt="Tu foto" /><button type="button" className="icon-btn" aria-label="Quitar la foto" onClick={() => setPhoto("")}><X /></button></div>
          ) : null}
          <div className="ways">
            <button type="button" onClick={() => cam.current?.click()}><Camera /> {photo ? "Otra foto" : "Tomar foto"}</button>
            <button type="button" onClick={() => gal.current?.click()}><Images /> Galería</button>
            <button type="button" onClick={() => void startRec()}><Mic /> Hablar</button>
          </div>
          <label className="field"><span>{photo ? "Detalles que no se ven (opcional)" : "O escribe qué comiste"}</span>
            <textarea rows={3} maxLength={600} placeholder={photo ? "Frito con poco aceite, me comí la mitad" : "Dos huevos con frijoles, 3 tortillas y café con leche"} value={text} onChange={(e) => setText(e.target.value)} /></label>
          {err && <p className="err" role="alert">{err}</p>}
          {busy && <p className="hint" role="status">Mirando tu plato. Suele tardar unos segundos; si la IA está muy ocupada, hasta un minuto.</p>}
        </fieldset>
      )}
    </Sheet>
  );
}
