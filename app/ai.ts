// Foto, texto y voz: prepara lo que se manda y habla con el servidor de Platilandia.
import { CapacitorHttp } from "@capacitor/core";
import { partsFor, readGuesses, type Guess } from "../helpers/ai";
import type { Food, Part } from "../helpers/foods";
import { AI_URL } from "./aiUrl";

const KEY = "platilandia-acceso";
export const getCode = () => { try { return localStorage.getItem(KEY) ?? ""; } catch { return ""; } };
export const setCode = (c: string) => { try { if (c) localStorage.setItem(KEY, c); else localStorage.removeItem(KEY); } catch { /* solo dura esta vez */ } };

export type AiError = "code" | "limit" | "setup" | "ai" | "offline";
export class AiFail extends Error { constructor(public kind: AiError) { super(kind); } }

async function post(code: string, data: object): Promise<unknown> {
  let r: { status: number; data: unknown };
  try {
    r = await CapacitorHttp.post({ url: AI_URL, headers: { "Content-Type": "application/json", "x-plati-code": code }, data, connectTimeout: 15_000, readTimeout: 60_000 });
  } catch {
    throw new AiFail("offline");
  }
  if (r.status === 200) return typeof r.data === "string" ? JSON.parse(r.data) : r.data;
  throw new AiFail(r.status === 401 ? "code" : r.status === 429 ? "limit" : r.status === 503 ? "setup" : "ai");
}

export const checkCode = (code: string) => post(code, { check: true });

export interface Ask { text?: string; image?: string; audio?: string }
export async function analyze({ text, image, audio }: Ask): Promise<{ items: Guess[]; note: string }> {
  return readGuesses(await post(getCode(), {
    ...(text ? { text } : {}),
    ...(image ? { image: { type: "image/jpeg", data: image.slice(image.indexOf(",") + 1) } } : {}),
    ...(audio ? { audio: { type: "audio/wav", data: audio } } : {}),
  }));
}

/** Pregunta de qué está hecho un platillo que se registró sin ingredientes. */
export async function split(food: Food): Promise<Part[]> {
  const { items } = await analyze({ text: `Separa en ingredientes este único platillo, sin agregar guarniciones: ${food.name}. Cantidad: ${food.portion}${food.g ? `, ${food.g} ${food.unit ?? "g"}` : ""}, ${food.kcal} kcal en total.` });
  return partsFor(food, items);
}

/** Achica la foto (máx. 1024 px). Al redibujarla también se quitan la ubicación y demás datos ocultos. */
export async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(img.naturalWidth * k));
    cv.height = Math.max(1, Math.round(img.naturalHeight * k));
    cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/jpeg", 0.8);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const MAX_SECONDS = 40;
export interface Recording { stop: () => Promise<string | null>; cancel: () => void }

/** Graba la voz. stop() devuelve un WAV mono de 16 kHz en base64, o null si no se grabó nada. */
export async function record(): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  rec.start();
  const off = () => stream.getTracks().forEach((t) => t.stop());
  return {
    cancel: () => { if (rec.state !== "inactive") rec.stop(); off(); },
    stop: async () => {
      if (rec.state !== "inactive") {
        const done = new Promise((r) => rec.addEventListener("stop", r, { once: true }));
        rec.stop();
        await done;
      }
      off();
      const buf = await new Blob(parts, { type: rec.mimeType }).arrayBuffer();
      if (!buf.byteLength) return null;
      // OfflineAudioContext convierte solo a 16 kHz al decodificar.
      const audio = await new OfflineAudioContext(1, 1, 16_000).decodeAudioData(buf);
      if (audio.duration < 0.4) return null;
      return wav(audio);
    },
  };
}

function wav(audio: AudioBuffer): string {
  const ch = audio.getChannelData(0);
  const len = Math.min(ch.length, 16_000 * (MAX_SECONDS + 2));
  const v = new DataView(new ArrayBuffer(44 + len * 2));
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF"); v.setUint32(4, 36 + len * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16_000, true); v.setUint32(28, 32_000, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, len * 2, true);
  for (let i = 0; i < len; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ch[i])) * 32767, true);
  const bytes = new Uint8Array(v.buffer);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
