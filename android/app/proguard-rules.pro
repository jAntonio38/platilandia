# Reglas para recortar el código (R8). Capacitor y sus plugins ya traen las suyas.
# El lector de códigos pasa datos entre pantallas y con código nativo: se deja entero.
-keep class com.outsystems.plugins.barcode.** { *; }
-keep class com.google.mlkit.vision.barcode.** { *; }
-keep class com.google.android.libraries.barhopper.** { *; }
# Errores legibles si algo falla en el teléfono.
-keepattributes SourceFile,LineNumberTable
