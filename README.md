# Platilandia

App para Android que lleva la cuenta de las calorías del día. El plato de la pantalla de inicio
se va pintando, pétalo por pétalo, hasta llegar a la meta.

**[Descargar Platilandia.apk](https://github.com/jAntonio38/platilandia/releases/latest/download/Platilandia.apk)**

## Qué hace

- Registro por comida (desayuno, comida, cena y antojos), por porciones o por gramos.
- 149 alimentos incluidos, y se pueden crear otros.
- Código de barras: lee el producto con la cámara y trae sus datos de [Open Food Facts](https://world.openfoodfacts.org)
  (licencia ODbL). Lo escaneado queda guardado en el teléfono y se puede corregir.
- Favoritos y recientes, para agregar lo de siempre con un toque.
- Meta diaria escrita a mano o calculada (fórmula de Mifflin-St Jeor).
- Resumen de la semana y copia de seguridad.

Los datos se guardan solo en el teléfono. Las calorías son promedios aproximados.

## Lo que sigue

Foto, texto y voz con IA. La clave de la IA irá en un servidor intermedio, **nunca** en este
repositorio ni dentro del APK.

## Instalar y actualizar

Cada cambio en `main` compila un APK y lo publica en **Releases**. Ábrelo en el teléfono y permite
"instalar apps de origen desconocido" si te lo pide. La app avisa cuando hay una versión nueva.
Es un APK de prueba (debug): no sirve para subirlo a Google Play.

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
npm run check:foods  # revisa que las calorías cuadren con los macronutrientes
```

Las novedades de cada versión se anotan en `CHANGELOG`, en `app/version.ts`.
