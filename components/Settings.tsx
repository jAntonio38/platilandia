import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { parseData, type Data } from "../helpers/store";
import { fmt } from "../helpers/dates";
import { checkForUpdate } from "../app/updates";
import { useUpdateStep } from "../app/inAppUpdate";
import { UpdateBox } from "./UpdateBox";
import { APP_VERSION, CHANGELOG } from "../app/version";
import { JJStudioCard } from "./JJStudio";

export function Settings({ data, goal, onGoal, onRestore, say }: { data: Data; goal: number; onGoal: () => void; onRestore: (d: Data) => void; say: (m: string) => void }) {
  const [upd, setUpd] = useState<"" | "busy" | "new" | "current" | "error">("");
  const step = useUpdateStep();
  const [restore, setRestore] = useState(false);
  const [text, setText] = useState("");
  const [manual, setManual] = useState("");
  const incoming = text.trim() ? parseData(text) : null;

  const copy = async () => {
    const json = JSON.stringify(data);
    try {
      await navigator.clipboard.writeText(json);
      setManual("");
      say("Copia lista. Pégala en un mensaje para ti o en tus notas.");
    } catch {
      setManual(json);
    }
  };
  const check = async () => {
    setUpd("busy");
    setUpd((await checkForUpdate()).status);
  };
  return (
    <>
      <div className="daybar solo"><h1>Ajustes</h1></div>
      <section className="card pad">
        <button type="button" className="setting" onClick={onGoal}><span><b>Meta diaria</b><small>{data.goal ? "Toca para cambiarla" : "Aún no la has puesto"}</small></span><strong>{fmt(goal)} kcal</strong><ChevronRight /></button>
      </section>

      <section className="card pad">
        <h2>Copia de seguridad</h2>
        <p>Tus comidas se guardan solo en este teléfono. Haz una copia antes de desinstalar la app o cambiar de teléfono.</p>
        <div className="foot-row">
          <button type="button" className="btn quiet" onClick={copy}>Copiar mis datos</button>
          <button type="button" className="btn quiet" aria-expanded={restore} onClick={() => setRestore(!restore)}>Recuperar</button>
        </div>
        {manual && <label className="field"><span>No se pudo copiar solo. Selecciona todo y cópialo:</span><textarea readOnly rows={4} value={manual} onFocus={(e) => e.target.select()} /></label>}
        {restore && (
          <>
            <label className="field"><span>Pega aquí tu copia</span><textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} /></label>
            {text.trim() && !incoming && <p className="err" role="alert">Esto no parece una copia de Platilandia. Revisa que esté completa.</p>}
            {incoming && <>
              <p className="hint">La copia tiene {incoming.entries.length} registros. Reemplazará los {data.entries.length} que hay ahora.</p>
              <button type="button" className="btn main wide" onClick={() => { onRestore(incoming); setText(""); setRestore(false); }}>Reemplazar mis datos</button>
            </>}
          </>
        )}
      </section>

      <section className="card pad">
        <h2>Versión {APP_VERSION || "de prueba"}</h2>
        <p aria-live="polite">{upd === "new" ? "Hay una versión nueva." : upd === "current" ? "Tienes la última versión." : upd === "error" ? "No se pudo revisar. Comprueba tu internet e inténtalo de nuevo." : upd === "busy" ? "Buscando…" : "La app avisa sola cuando hay una nueva."}</p>
        {upd === "new" || step.step !== "idle" ? <div className="upd upd-in"><UpdateBox keeps="tus datos" bare /></div>
          : <button type="button" className="btn quiet wide" disabled={upd === "busy"} onClick={check}>Buscar actualizaciones</button>}
        <details><summary>Novedades</summary>
          {CHANGELOG.map((r) => <div key={r.version}><b>Versión {r.version}</b> <small>{r.date}</small><ul>{r.notes.map((n) => <li key={n}>{n}</li>)}</ul></div>)}
        </details>
      </section>
      <JJStudioCard appName="Platilandia" />
      <p className="hint">Las calorías incluidas son promedios aproximados: una receta casera puede variar bastante. Los productos escaneados vienen de Open Food Facts (openfoodfacts.org), con licencia ODbL. Platilandia no sustituye a un profesional de la salud.</p>
    </>
  );
}
