// Cámara del teléfono y consulta a Open Food Facts.
import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { cleanBarcode, readProduct, type Found } from "../helpers/barcode";
import { APP_VERSION } from "./version";

const API = "https://world.openfoodfacts.org/api/v3/product";
const FIELDS = "code,product_name,product_name_es,brands,serving_quantity,serving_quantity_unit,product_quantity,product_quantity_unit,nutrition_data_per,nutriments";

export const hasScanner = () => Capacitor.isNativePlatform();

export type Scan = { status: "ok"; code: string } | { status: "cancel" | "denied" | "invalid" | "error" };

export async function scan(): Promise<Scan> {
  try {
    const { CapacitorBarcodeScanner, CapacitorBarcodeScannerTypeHint, CapacitorBarcodeScannerAndroidScanningLibrary } = await import("@capacitor/barcode-scanner");
    const r = await CapacitorBarcodeScanner.scanBarcode({
      hint: CapacitorBarcodeScannerTypeHint.ALL,
      scanInstructions: "Apunta al código de barras",
      cancelButtonAccessibilityLabel: "Cancelar",
      torchButtonOnAccessibilityLabel: "Apagar la luz",
      torchButtonOffAccessibilityLabel: "Encender la luz",
      android: { scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.MLKIT },
    });
    const code = cleanBarcode(r.ScanResult);
    return code ? { status: "ok", code } : { status: "invalid" };
  } catch (e) {
    // Códigos del lector: 0006 cancelado, 0007 sin permiso de cámara.
    const c = String((e as { code?: unknown })?.code ?? "");
    return { status: c.endsWith("0006") ? "cancel" : c.endsWith("0007") ? "denied" : "error" };
  }
}

/** Lanza un error si no hay internet o el servicio falla. */
export async function lookup(code: string): Promise<Found> {
  const r = await CapacitorHttp.get({
    url: `${API}/${code}.json?fields=${FIELDS}&lc=es`,
    // Open Food Facts pide que cada app se identifique.
    headers: Capacitor.isNativePlatform() ? { "User-Agent": `Platilandia/${APP_VERSION || "dev"} (Android)` } : {},
    connectTimeout: 12_000,
    readTimeout: 12_000,
  });
  if (r.status === 404) return { status: "missing" };
  if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
  const json: unknown = typeof r.data === "string" ? JSON.parse(r.data) : r.data;
  return readProduct(code, json);
}
