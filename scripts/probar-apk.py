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
times("publicada")

adb("logcat", "-c")
adb("install", "-r", new)
times("nueva")
find(r"Tortilla de maíz")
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

start()
tap(r"^Agregar comida$")
tap(r"Usar foto, texto o voz")
tap(r"Código de acceso")
adb("shell", "input", "text", "incorrecto")
adb("shell", "input", "keyevent", "BACK")
time.sleep(1)
tap(r"^Continuar$")
find(r"no es válido")
shot("servidor")
print("ok: habla con el servidor")

start()
tap(r"^Ajustes$")
time.sleep(2)
shot("ajustes")

log = adb("logcat", "-d")
open("prueba/logcat.txt", "w").write(log)
bad = [l for l in log.splitlines() if "FATAL EXCEPTION" in l or ("Capacitor" in l and " E " in l)]
print("\n".join(bad[:20]))
assert not any("FATAL" in l for l in bad), "FALLO: la app se cerró sola"
print("ok: ningún cierre inesperado")
