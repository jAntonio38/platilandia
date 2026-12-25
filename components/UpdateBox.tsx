// Recuadro de «versión nueva»: botón Actualizar, barra de descarga, Instalar y qué hacer si falla.
// Mismo archivo en las apps de JJ Studio (con UpdateBox.css e inAppUpdate.ts).
import { cancelUpdate, downloadInBrowser, inApp, installUpdate, mb, startUpdate, useUpdateStep } from "../app/inAppUpdate";
import "./UpdateBox.css";

interface Props {
  /** Número de la versión nueva, si se sabe. */
  latest?: number | null;
  /** Lo que se queda al instalar ("tus datos", "las estrellas y el progreso"). */
  keeps: string;
  /** Botón «Ahora no» (solo antes de empezar). */
  onLater?: () => void;
  /** Sin el título (cuando ya hay uno encima). */
  bare?: boolean;
}

export function UpdateBox({ latest, keeps, onLater, bare }: Props) {
  const st = useUpdateStep();
  const native = inApp();
  const v = st.step === "ready" ? st.version : latest;
  return (
    <div className="ub" role="status" aria-live="polite">
      {!bare && <b className="ub-title">{st.step === "ready" ? `La versión ${v} está lista` : `Hay una versión nueva${v ? ` (${v})` : ""}`}</b>}

      {st.step === "idle" && (
        <>
          <p className="ub-text">{native ? `Se descarga aquí mismo y se instala encima: ${keeps} se quedan.` : `Descárgala e instálala encima: ${keeps} se quedan.`}</p>
          <div className="ub-btns">
            <button type="button" className="ub-go" onClick={() => void startUpdate()}>{native ? "Actualizar" : "Descargar"}</button>
            {onLater && <button type="button" className="ub-later" onClick={onLater}>Ahora no</button>}
          </div>
        </>
      )}

      {st.step === "downloading" && (
        <>
          <p className="ub-text">
            Descargando…{st.total > 0 ? ` ${Math.floor((st.got / st.total) * 100)} % (${mb(st.got)} de ${mb(st.total)} MB)` : st.got > 0 ? ` ${mb(st.got)} MB` : ""}
          </p>
          <div className="ub-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={st.total ? Math.floor((st.got / st.total) * 100) : undefined}>
            <i style={{ width: st.total ? `${(st.got / st.total) * 100}%` : "30%" }} className={st.total ? "" : "ub-indet"} />
          </div>
          <div className="ub-btns">
            <button type="button" className="ub-later" onClick={cancelUpdate}>Cancelar</button>
          </div>
        </>
      )}

      {st.step === "ready" && (
        <>
          <p className="ub-text">
            {st.blocked
              ? "Falta un paso: Android pide permitir que esta app instale actualizaciones. Toca «Dar permiso», activa la opción y vuelve."
              : `Ya se descargó y se comprobó. Toca «Instalar» y confirma: ${keeps} se quedan.`}
          </p>
          <div className="ub-btns">
            <button type="button" className="ub-go" onClick={() => void installUpdate()}>{st.blocked ? "Dar permiso" : "Instalar"}</button>
          </div>
        </>
      )}

      {st.step === "failed" && (
        <>
          <p className="ub-text ub-err">No se pudo actualizar: {st.why}.</p>
          <div className="ub-btns">
            <button type="button" className="ub-go" onClick={() => void startUpdate()}>Reintentar</button>
            <button type="button" className="ub-later" onClick={() => void downloadInBrowser()}>Descargar en el navegador</button>
          </div>
        </>
      )}
    </div>
  );
}
