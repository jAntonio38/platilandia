import type { AiError } from "../app/ai";

export const AI_ERR: Record<AiError, string> = {
  code: "Ese código de acceso no es válido. Revísalo.",
  limit: "Se acabaron los análisis de hoy. Mientras tanto, puedes buscar el alimento o escanearlo.",
  setup: "El servidor todavía no tiene la clave de la IA.",
  ai: "La IA no pudo responder. Inténtalo de nuevo en un momento.",
  offline: "No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo.",
};
