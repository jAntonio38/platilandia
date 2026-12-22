// Busca si hay una versión nueva de Platilandia en GitHub (el repositorio es público,
// así que no hace falta iniciar sesión). Al abrir la app se mira como mucho cada 6 horas.
import { Capacitor } from "@capacitor/core";
import { AppLauncher } from "@capacitor/app-launcher";
import { APP_VERSION } from "./version";

const API = "https://api.github.com/repos/jAntonio38/platilandia/releases/latest";
export const APK_URL = "https://github.com/jAntonio38/platilandia/releases/latest/download/Platilandia.apk";
const KEY = "platilandia-actualizacion";
const EVERY = 6 * 60 * 60 * 1000;

export type UpdateResult =
  | { status: "new"; latest: number }
  | { status: "current"; latest: number }
  | { status: "error" };

const mine = () => Number(APP_VERSION) || 0;

/** "Platilandia (versión 24)" → 24 */
function versionOf(name: string | undefined): number | null {
  const m = name?.match(/versi[oó]n\s*(\d+)/i);
  return m ? Number(m[1]) : null;
}

function remember(latest: number) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), latest }));
  } catch {
    // sin guardar: se vuelve a mirar la próxima vez
  }
}

export async function checkForUpdate(): Promise<UpdateResult> {
  try {
    const ctl = new AbortController();
    const timer = window.setTimeout(() => ctl.abort(), 10_000);
    const res = await fetch(API, { headers: { Accept: "application/vnd.github+json" }, signal: ctl.signal, cache: "no-store" });
    window.clearTimeout(timer);
    if (!res.ok) return { status: "error" };
    const data = (await res.json()) as { name?: string };
    const latest = versionOf(data.name);
    if (latest == null) return { status: "error" };
    remember(latest);
    // Compilada fuera de GitHub (sin número): nunca se avisa.
    return mine() > 0 && latest > mine() ? { status: "new", latest } : { status: "current", latest };
  } catch {
    return { status: "error" };
  }
}

/** Al abrir la app: mira en silencio (sin avisos si no hay internet) y llama a onNew si hay una nueva. */
export function autoCheckForUpdate(onNew: (latest: number) => void): () => void {
  if (mine() <= 0) return () => undefined;
  let last: { at?: number; latest?: number } = {};
  try {
    last = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    last = {};
  }
  if (last.at && Date.now() - last.at < EVERY) {
    // Ya se miró hace poco: si entonces había una nueva, se recuerda.
    if (last.latest && last.latest > mine()) onNew(last.latest);
    return () => undefined;
  }
  let alive = true;
  const t = window.setTimeout(() => {
    void checkForUpdate().then((r) => {
      if (alive && r.status === "new") onNew(r.latest);
    });
  }, 3000);
  return () => {
    alive = false;
    window.clearTimeout(t);
  };
}

/** Abre la descarga en el navegador del teléfono (que guarda el APK y ofrece abrirlo). */
export async function downloadUpdate() {
  if (Capacitor.isNativePlatform()) {
    try {
      const r = await AppLauncher.openUrl({ url: APK_URL });
      if (r.completed) return;
    } catch {
      // se intenta como en la web
    }
  }
  window.open(APK_URL, "_blank", "noopener");
}

// "Ahora no" en el aviso: se esconde un día para esa versión.
const LATER = "platilandia-actualizacion-luego";
export function snoozed(latest: number): boolean {
  try {
    const s = JSON.parse(localStorage.getItem(LATER) ?? "{}") as { v?: number; at?: number };
    return s.v === latest && !!s.at && Date.now() - s.at < 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}
export function snooze(latest: number) {
  try {
    localStorage.setItem(LATER, JSON.stringify({ v: latest, at: Date.now() }));
  } catch {
    // nada
  }
}
