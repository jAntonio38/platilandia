"""Prueba en un Android virtual: instala la versión publicada, registra una comida, pone encima la nueva
y comprueba que los datos sigan, que abran el lector de códigos y los ajustes, y que nada se cierre solo.
Uso: python3 scripts/probar-apk.py publicada.apk nueva.apk (lo usa .github/workflows/prueba.yml)"""
import os, re, subprocess, sys, time
import xml.etree.ElementTree as ET

APP = "app.platilandia.calorias"
os.makedirs("prueba", exist_ok=True)
shots = 0


def adb(*a, check=True, binary=False):
    r = subprocess.run(["adb", *a], capture_output=True, timeout=180)
    if check and r.returncode:
        raise RuntimeError(f"adb {a}: {r.stderr.decode()[-400:]}{r.stdout.decode()[-400:]}")
    return r.stdout if binary else r.stdout.decode(errors="replace")


def today():
    return adb("shell", "date", "+%F").strip()


def shot(name):
    global shots
    shots += 1
    open(f"prueba/{shots:02d}-{name}.png", "wb").write(adb("exec-out", "screencap", "-p", binary=True))


def nodes():
    adb("shell", "uiautomator", "dump", "/sdcard/u.xml", check=False)
    text = adb("exec-out", "cat", "/sdcard/u.xml", check=False)
    try:
        return [(n.get("text") or n.get("content-desc") or "", n.get("bounds")) for n in ET.fromstring(text).iter("node")]
    except ET.ParseError:
        return []


def find(rx, secs=40):
    end = time.time() + secs
    seen = []
    while time.time() < end:
        seen = nodes()
        for t, b in seen:
            if t and re.search(rx, t):
                x0, y0, x1, y1 = map(int, re.findall(r"-?\d+", b))
                if x1 > x0 and y1 > y0:
                    return (x0 + x1) // 2, (y0 + y1) // 2
        time.sleep(1)
    shot("no-encontrado")
    raise SystemExit(f"FALLO: no aparece {rx!r}. En pantalla: {[t for t, _ in seen if t][:40]}")


def tap(rx):
    x, y = find(rx)
    adb("shell", "input", "tap", str(x), str(y))
    time.sleep(1.5)


def start():
    adb("shell", "am", "force-stop", APP)
    out = adb("shell", "am", "start", "-W", "-n", f"{APP}/.MainActivity")
    time.sleep(6)
    return int(re.search(r"TotalTime: (\d+)", out).group(1))


def times(label):
    t = sorted(start() for _ in range(5))
    print(f"{label}: abre en {t[2]} ms (mediana de {t})")


def online(label):
    """Los dos servicios de internet: Open Food Facts y el servidor de la IA (con un código falso)."""
    start()
    tap(r"^Agregar comida$")
    tap(r"^Escanear código de barras$")
    time.sleep(4)
    adb("shell", "input", "keyevent", "BACK")
    time.sleep(2)
    tap(r"(?i)código|números")
    adb("shell", "input", "text", "3017620422003")
    adb("shell", "input", "keyevent", "66")
    time.sleep(12)
    shot(f"{label}-producto")
    print(f"{label}, producto:", [t for t, _ in nodes() if t][:14])
    start()
    tap(r"^Agregar comida$")
    tap(r"Usar foto, texto o voz")
    tap(r"^Código de acceso$")
    adb("shell", "input", "text", "incorrecto")
    adb("shell", "input", "keyevent", "66")
    x, y = find(r"no es válido|No hay conexión|no pudo responder|todavía no tiene")
    text = [t for t, _ in nodes() if re.search(r"no es válido|No hay conexión|no pudo responder|todavía no tiene", t)]
    shot(f"{label}-servidor")
    print(f"{label}, servidor:", text)
    if not any("no es válido" in t for t in text):
        log = adb("logcat", "-d")
        print("\n".join([l[:300] for l in log.splitlines() if re.search(r"(?i)exception|CapacitorHttp|authenti", l)][-15:]))
        return False
    return True


def server(label, times):
    """El servidor de la IA, varias veces y siempre como primera conexión tras abrir la app."""
    good = 0
    for _ in range(times):
        start()
        tap(r"^Agregar comida$")
        tap(r"Usar foto, texto o voz")
        tap(r"^Código de acceso$")
        adb("shell", "input", "text", "incorrecto")
        adb("shell", "input", "keyevent", "66")
        rx = r"no es válido|No hay conexión|no pudo responder|todavía no tiene"
        find(rx)
        good += any("no es válido" in t for t, _ in nodes())
    print(f"{label}, servidor: {good} de {times}")
    return good


old, new = sys.argv[1:3]
for f in (old, new):
    print(f, f"{os.path.getsize(f) / 1e6:.1f} MB")
adb("shell", "settings", "put", "global", "window_animation_scale", "0")
adb("install", old)
start()
tap(r"^Agregar comida$")
tap(r"^🫓? ?Tortilla de maíz|Tortilla de maíz")
tap(r"^Agregar$")
find(r"Tortilla de maíz")
shot("publicada")
day = today()
times("publicada")
adb("shell", "pm", "grant", APP, "android.permission.CAMERA")
print("red:", adb("shell", "ping -c 2 -W 3 platilandia.vercel.app", check=False).strip().splitlines()[-2:])
server("publicada", 6)
antes = online("publicada")

adb("logcat", "-c")
adb("install", "-r", new)
times("nueva")
print("día al registrar y ahora:", day, today())
if today() != day:
    tap(r"^Día anterior$")  # pasó la medianoche durante la prueba
# Se miran las calorías del plato: según la hora, la comida puede quedar más abajo de lo que se ve.
find(r"Te quedan 1[,.]?939 calorías")
shot("nueva-con-datos")
print("ok: se instala encima y conserva los datos")

adb("shell", "pm", "grant", APP, "android.permission.CAMERA")
tap(r"^Agregar comida$")
tap(r"^Escanear código de barras$")
time.sleep(4)
if "OSBARCScannerActivity" not in adb("shell", "dumpsys", "activity", "activities"):
    shot("hoja-escaner")
    tap(r"(?i)abrir|escanear|cámara")
    time.sleep(4)
top = adb("shell", "dumpsys", "activity", "activities")
shot("escaner")
assert "OSBARCScannerActivity" in top, "FALLO: no abre el lector"
adb("shell", "input", "keyevent", "BACK")
time.sleep(2)
shot("al-volver")
print("ok: el lector abre y regresa")

seguidas = server("nueva", 12)
ahora = online("nueva")
assert seguidas >= 11, "FALLO: la nueva pierde la conexión"
assert ahora or not antes, "FALLO: la nueva no se conecta y la publicada sí"
print("internet:", "ok" if ahora else "tampoco funcionaba en la publicada")

start()
tap(r"^Ajustes$")
time.sleep(2)
shot("ajustes")

log = adb("logcat", "-d")
open("prueba/logcat.txt", "w").write(log)
lines = log.splitlines()
# Solo cuentan los cierres de Platilandia: la herramienta que lee la pantalla (UiAutomation) también falla a veces.
bad = [i for i, l in enumerate(lines) if "FATAL EXCEPTION" in l and any(f"Process: {APP}" in x for x in lines[i:i + 4])]
native = [l for l in lines if "Fatal signal" in l and "platilandia" in l]
for i in bad:
    print("\n".join(lines[i:i + 12]))
print("\n".join(native))
assert not bad and not native, "FALLO: la app se cerró sola"
print("ok: ningún cierre inesperado")
