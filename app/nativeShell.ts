// Detalles de la app de Android que la web no controla por sí sola:
// el botón "atrás" del teléfono y el color de los iconos de la barra de estado.
import { Capacitor, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { App } from "@capacitor/app";

let backHandler: (() => boolean) | null = null;

/** Qué hacer al pulsar "atrás". Devuelve true si lo ha gestionado; si no, la app se cierra. */
export function setBackHandler(h: (() => boolean) | null) {
  backHandler = h;
}

export function installNativeShell() {
  if (!Capacitor.isNativePlatform()) return;
  void App.addListener("backButton", () => {
    if (backHandler?.()) return;
    void App.exitApp();
  });
  // Iconos (hora, batería) claros u oscuros según el tema del teléfono.
  void SystemBars.setStyle({ style: SystemBarsStyle.Default }).catch(() => undefined);
}
