// Hoja que sube desde abajo. Usa <dialog>, que ya se encarga del foco y de tapar lo de atrás.
import { useEffect, useRef, type ReactNode } from "react";
import { useSheetDrag } from "../helpers/useSheetDrag";
import { ChevronLeft, X } from "lucide-react";

/** noDrag: sin cerrar arrastrando (hojas que guardan algo que se perdería, como la foto o la grabación). */
export function Sheet({ title, onClose, onBack, children, foot, noDrag }: { title: string; onClose: () => void; onBack?: () => void; children: ReactNode; foot?: ReactNode; noDrag?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  // Se cierra bajando la rayita o la cabecera con el dedo.
  const drag = useSheetDrag(inner, onClose);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); (onBack ?? onClose)(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      <div className="sheet-in" ref={inner}>
        {!noDrag && <div className="sheet-grab" {...drag}><span /></div>}
        <div className="sheet-head" {...(noDrag ? {} : drag)}>
          {onBack && <button type="button" className="icon-btn" aria-label="Volver" onClick={onBack}><ChevronLeft /></button>}
          <h2>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Cerrar" onClick={onClose}><X /></button>
        </div>
        <div className="sheet-body">{children}</div>
        {foot && <div className="sheet-foot">{foot}</div>}
      </div>
    </dialog>
  );
}
