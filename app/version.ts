// Datos de la versión, puestos al compilar (vite.config.ts).
declare const __PLATI_VERSION__: string;

/** Número de versión ("3"), o vacío si se compiló fuera de GitHub. */
export const APP_VERSION = __PLATI_VERSION__;

export interface Release {
  version: string;
  date: string;
  notes: string[];
}

/** Novedades de cada versión, lo más nuevo arriba. El número es el de la compilación en GitHub. */
export const CHANGELOG: Release[] = [
  {
    version: "8",
    date: "26 dic 2026",
    notes: [
      "App optimizada: abre y responde más rápido, y la descarga pesa mucho menos.",
      "Buscar alimentos, ver la lista completa y guardar una comida es más ágil, aunque tengas meses de registros.",
    ],
  },
  {
    version: "7",
    date: "25 dic 2026",
    notes: [
      "Actualiza sin salir de la app: toca «Actualizar», mira cómo avanza la descarga y luego «Instalar». La primera vez Android pide permitirlo. (Tus datos se quedan.) Esta versión todavía se instala como antes; las siguientes, ya desde la app.",
      "Desliza a los lados para cambiar entre Hoy, Semana, Favoritos y Ajustes; la marca de la barra de abajo se mueve con la pestaña.", "Las hojas que salen de abajo se cierran bajando la rayita con el dedo.",
    ],
  },
  {
    version: "6",
    date: "22 dic 2026",
    notes: [
      "Edita los ingredientes: cambia los gramos, corrige, quita o agrega, y las calorías se recalculan solas.",
      "Lo que registraste antes también se puede separar en ingredientes con IA.",
      "Fotos mucho más rápidas: si un modelo de IA está ocupado, se pregunta a otro sin esperar.",
    ],
  },
  {
    version: "5",
    date: "22 dic 2026",
    notes: [
      "Nuevo sello de JJ Studio: al abrir la app, el monograma JJ se convierte en Chispa, la estrellita con audífonos (un toque lo salta).",
      "En Ajustes está la tarjeta «Hecho con cariño por JJ Studio»: tócala para ver la animación otra vez.",
    ],
  },
  {
    version: "4",
    date: "22 dic 2026",
    notes: [
      "Registra con una foto, escribiendo o hablando: la IA propone los alimentos y tú los corriges antes de agregar.",
      "Si algo salió mal, dilo con palabras («eran de pollo») y lo vuelve a calcular.",
    ],
  },
  {
    version: "2",
    date: "22 dic 2026",
    notes: [
      "Escanea el código de barras de un producto y sus calorías salen solas.",
      "Si un producto no está, copias la etiqueta una vez y queda guardado con su código.",
      "Botón «Me comí todo» para registrar el paquete completo.",
      "Firma fija: desde ahora cada versión se instala encima de la anterior y tus datos se quedan.",
    ],
  },
  {
    version: "1",
    date: "22 dic 2026",
    notes: [
      "Primera versión: registro de comidas, favoritos, meta diaria y resumen de la semana.",
      "Más de 130 alimentos incluidos, y puedes crear los tuyos.",
      "Copia de seguridad para no perder tus datos.",
    ],
  },
];
