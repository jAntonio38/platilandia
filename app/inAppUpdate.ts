// Actualizar la app sin salir de ella (Android): baja el APK publicado, lo comprueba y abre el
// instalador de Android, que siempre pide confirmar. El trabajo nativo está en UpdatePlugin.java,
// donde también está fija la dirección de descarga. En el navegador, se abre la descarga.
// Mismo archivo en las apps de JJ Studio (Numilandia, Platilandia): solo cambia APK_URL en updates.ts.
import { useSyncExternalStore } from "react";
import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";
import { AppLauncher } from "@capacitor/app-launcher";
import { APK_URL } from "./updates";

interface UpdatePlugin {
  state(): Promise<{ ready: number; allowed: boolean }>;
  download(): Promise<{ ready: number }>;
  cancel(): Promise<void>;
  /** opened: false si falta que el usuario permita instalar. */
  install(o: { ask: boolean }): Promise<{ opened: boolean }>;
  addListener(event: "progress", f: (p: { got: number; total: number }) => void): Promise<PluginListenerHandle>;
}
const Update = registerPlugin<UpdatePlugin>("Update");

/** ¿Se puede actualizar desde dentro? (app de Android con el plugin). */
export const inApp = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("Update");

export type UpdateStep =
  | { step: "idle" }
  | { step: "downloading"; got: number; total: number }
  /** Descargada y comprobada. `blocked`: Android aún no permite que la app la instale. */
  | { step: "ready"; version: number; blocked?: boolean }
  | { step: "failed"; why: string };

let now: UpdateStep = { step: "idle" };
const watchers = new Set<() => void>();
const set = (s: UpdateStep) => {
  now = s;
  watchers.forEach((f) => f());
};
export const getUpdateStep = () => now;
export const useUpdateStep = () =>
  useSyncExternalStore(
    (f) => { watchers.add(f); return () => { watchers.delete(f); }; },
    () => now,
    () => now,
  );

/** Abre la descarga en el navegador (salida de emergencia, o en la versión web). */
export async function downloadInBrowser() {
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

/** Baja la versión nueva dentro de la app y abre el instalador. */
export async function startUpdate(): Promise<void> {
  if (!inApp()) return downloadInBrowser();
  if (now.step === "downloading") return;
  if (now.step === "ready") return installUpdate();
  set({ step: "downloading", got: 0, total: 0 });
  let ear: PluginListenerHandle | undefined;
  try {
    ear = await Update.addListener("progress", (p) => { if (now.step === "downloading") set({ step: "downloading", ...p }); });
    const { ready } = await Update.download();
    if (!ready) throw new Error("No se pudo comprobar la descarga");
    set({ step: "ready", version: ready });
    // Si está en otra app, se instala al volver: Android no deja abrir pantallas desde el fondo.
    if (document.visibilityState === "visible") await installUpdate();
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    set(why === "cancelada" ? { step: "idle" } : { step: "failed", why });
  } finally {
    void ear?.remove();
  }
}

export const cancelUpdate = () => { void Update.cancel().catch(() => undefined); };

export async function installUpdate(): Promise<void> {
  if (now.step !== "ready") return;
  const { version } = now;
  try {
    const { opened } = await Update.install({ ask: true });
    set({ step: "ready", version, blocked: !opened });
  } catch (e) {
    set({ step: "failed", why: e instanceof Error ? e.message : String(e) });
  }
}

/** Al abrir la app: ¿quedó una versión descargada sin instalar? (Android puede cerrar la app al dar el permiso). */
export async function pendingUpdate(): Promise<number> {
  if (!inApp() || now.step !== "idle") return 0;
  try {
    const { ready } = await Update.state();
    if (ready && now.step === "idle") set({ step: "ready", version: ready });
    return ready;
  } catch {
    return 0;
  }
}

/** "4.1 de 9.4 MB" */
export const mb = (b: number) => (b / 1048576).toFixed(1);
