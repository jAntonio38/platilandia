# Platilandia

App para Android que lleva la cuenta de las calorías del día. El plato de la pantalla de inicio
se va pintando, pétalo por pétalo, hasta llegar a la meta.

**[Descargar Platilandia.apk](https://github.com/jAntonio38/platilandia/releases/latest/download/Platilandia.apk)**

## Qué hace

- Registro por comida (desayuno, comida, cena y antojos), por porciones o por gramos.
- 149 alimentos incluidos, y se pueden crear otros.
- Código de barras: lee el producto con la cámara y trae sus datos de [Open Food Facts](https://world.openfoodfacts.org)
  (licencia ODbL). Lo escaneado queda guardado en el teléfono y se puede corregir.
- Registro con foto, texto o voz por medio de IA, con ingredientes que se pueden corregir uno por uno.
- Favoritos y recientes, para agregar lo de siempre con un toque.
- Meta diaria escrita a mano o calculada (fórmula de Mifflin-St Jeor).
- Resumen de la semana y copia de seguridad.

El diario se guarda solo en el teléfono. Las calorías son promedios aproximados.

## Foto, texto y voz

La app manda la foto, el texto o el audio al servidor de `server/` (en Vercel), que le pregunta a
Google Gemini. La IA propone los alimentos y la persona los corrige antes de agregarlos. Los datos
del diario nunca se mandan.

El servidor solo responde a quien tenga un código de acceso. Sus claves se guardan en Vercel, en
*Settings → Environment Variables*, **nunca** en este repositorio ni en el APK:

| Variable | Qué es |
| --- | --- |
| `GEMINI_API_KEY` | Clave de [Google AI Studio](https://aistudio.google.com/apikey) |
| `ACCESS_CODES` | Códigos de acceso separados por comas, uno por persona |
| `DAILY_LIMIT` | Opcional. Análisis al día por código (40), aproximado |

Los modelos y su orden están en `MODELS`, en `server/api/analizar.js`. Si el primero falla o no contesta en
4 segundos se pregunta también al siguiente, y gana la primera respuesta buena.

Después de cambiar una variable hay que volver a publicar (*Deployments → Redeploy*).

## Instalar y actualizar

Cada cambio en `main` compila un APK y lo publica en **Releases**. Ábrelo en el teléfono y permite
"instalar apps de origen desconocido" si te lo pide. La app avisa cuando hay una versión nueva.
Es un APK para instalar a mano: Google Play pide otro formato (AAB).

### La firma

Para que cada versión se instale encima de la anterior sin perder datos, el APK se firma siempre
con la misma clave, guardada en los secretos del repositorio `PLATI_FIRMA` (el archivo .jks en
base64) y `PLATI_FIRMA_CLAVE`. Sin ellos la firma cambia en cada compilación, y habría que
desinstalar antes de cada versión nueva.

## Trabajar en el ordenador

Hecho con React, Vite y Capacitor, la misma base que JJMusik y Numilandia. Necesita Node 24.

```bash
npm install
npm run dev          # abre la app en el navegador
npm run typecheck
npm run check:barcode
npm run check:server
npm run check:foods  # revisa que las calorías cuadren con los macronutrientes
```

Las novedades de cada versión se anotan en `CHANGELOG`, en `app/version.ts`.

## Sello de JJ Studio

`components/JJStudio.tsx` y `components/JJStudio.css` tienen el sello de JJ Studio: la presentación al
abrir la app y la tarjeta de Ajustes. Son los mismos archivos que en JJMusik y Numilandia: para una app
nueva, cópialos tal cual.
