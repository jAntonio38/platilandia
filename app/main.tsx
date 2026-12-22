import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Letras incluidas en la app (funcionan sin internet).
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "@fontsource-variable/figtree/wght.css";
import "../base.css";
import App from "./App";
import { installNativeShell } from "./nativeShell";

installNativeShell();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
