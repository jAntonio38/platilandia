import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSwipeTabs } from "../helpers/useSwipeTabs";
import { CalendarDays, Plus, Settings as Gear, Star, Utensils } from "lucide-react";
import { AiSheet } from "../components/AiSheet";
import { AmountSheet } from "../components/AmountSheet";
import { Favorites } from "../components/Favorites";
import { GoalSheet } from "../components/GoalSheet";
import { OwnFoodSheet } from "../components/OwnFoodSheet";
import { ScanSheet } from "../components/ScanSheet";
import { PickSheet } from "../components/PickSheet";
import { JJStudioIntro } from "../components/JJStudio";
import { Settings } from "../components/Settings";
import { Today } from "../components/Today";
import { Week } from "../components/Week";
import { FOODS, type Food } from "../helpers/foods";
import { dayKey } from "../helpers/dates";
import { loadData, mealNow, MEALS, newId, saveData, type Data, type Entry, type MealId } from "../helpers/store";
import { setBackHandler } from "./nativeShell";
import { autoCheckForUpdate, snooze, snoozed } from "./updates";
import { pendingUpdate, useUpdateStep } from "./inAppUpdate";
import { UpdateBox } from "../components/UpdateBox";

type Tab = "hoy" | "semana" | "fav" | "ajustes";
type View =
  | { t: "pick"; meal: MealId }
  | { t: "amount"; food: Food; meal: MealId; from: "pick" | "page" }
  | { t: "edit"; entry: Entry }
  | { t: "scan" | "ai"; meal: MealId }
  | { t: "own"; food?: Food; name?: string; code?: string; meal: MealId; from: "pick" | "page" }
  | { t: "goal" };

const TABS = [
  { id: "hoy", name: "Hoy", Icon: Utensils },
  { id: "semana", name: "Semana", Icon: CalendarDays },
  { id: "fav", name: "Favoritos", Icon: Star },
  { id: "ajustes", name: "Ajustes", Icon: Gear },
] as const;

export default function App() {
  const [data, setData] = useState<Data>(loadData);
  const [tab, setTab] = useState<Tab>("hoy");
  const [today, setToday] = useState(dayKey);
  const [day, setDay] = useState(today);
  const [view, setView] = useState<View | null>(null);
  const [query, setQuery] = useState("");
  const [toast, setToast] = useState<{ msg: string; undo?: (d: Data) => Data } | null>(null);
  const [update, setUpdate] = useState<number | null>(null);
  const [splash, setSplash] = useState(true);
  const goal = data.goal ?? 2000;

  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    // Primero se dibuja la pantalla y enseguida se guarda. Si la app pasa al fondo antes, se guarda en ese momento.
    let pending = true;
    const save = () => {
      if (!pending) return;
      pending = false;
      if (!saveData(data)) setToast({ msg: "No se pudo guardar: el teléfono no tiene espacio." });
    };
    const t = window.setTimeout(save, 30);
    const now = () => { if (document.hidden) save(); };
    document.addEventListener("visibilitychange", now);
    window.addEventListener("pagehide", save);
    return () => { window.clearTimeout(t); document.removeEventListener("visibilitychange", now); window.removeEventListener("pagehide", save); };
  }, [data]);

  useEffect(() => {
    let off = () => undefined as void;
    // Si quedó una versión descargada sin instalar, se ofrece «Instalar»; si no, se busca una nueva.
    void pendingUpdate().then((ready) => {
      if (ready) { setUpdate(ready); return; }
      off = autoCheckForUpdate((n) => { if (!snoozed(n)) setUpdate(n); });
    });
    return () => { off(); };
  }, []);
  const upStep = useUpdateStep();

  // Si la app se queda abierta de un día para otro, al volver muestra el día nuevo.
  useEffect(() => {
    const look = () => {
      const now = dayKey();
      if (document.hidden || now === today) return;
      setToday(now);
      setDay((d) => (d === today ? now : d));
    };
    document.addEventListener("visibilitychange", look);
    const timer = window.setInterval(look, 60_000);
    return () => { document.removeEventListener("visibilitychange", look); window.clearInterval(timer); };
  }, [today]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const close = useCallback(() => { setView(null); setQuery(""); }, []);
  const back = useCallback(() => {
    if (view && (view.t === "scan" || view.t === "ai" || ((view.t === "amount" || view.t === "own") && view.from === "pick"))) setView({ t: "pick", meal: view.meal });
    else close();
  }, [view, close]);

  useEffect(() => {
    setBackHandler(() => {
      if (view) { back(); return true; }
      if (tab !== "hoy") { setTab("hoy"); return true; }
      if (day !== today) { setDay(today); return true; }
      return false;
    });
    return () => setBackHandler(null);
  }, [view, back, tab, day, today]);

  useEffect(() => { window.scrollTo(0, 0); }, [tab]);

  const mealName = (m: MealId) => MEALS.find((x) => x.id === m)!.name.toLowerCase();
  // Un producto escaneado se guarda al usarlo: la próxima vez sale sin internet.
  const keep = (food: Food) => (food.code && !data.own.some((f) => f.id === food.id) ? [food, ...data.own] : data.own);
  const add = (food: Food, qty: number, meal: MealId, on: string) => {
    const id = newId();
    setToast({ msg: `${food.name}: agregado a ${mealName(meal)}`, undo: (d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }) });
    setData({ ...data, own: keep(food), entries: [...data.entries, { id, day: on, meal, food, qty }] });
  };
  // Un favorito tiene que existir en la lista: si vino de la IA, se guarda ahora.
  const known = (id: string) => data.own.some((f) => f.id === id) || FOODS.some((f) => f.id === id);
  const toggleFav = ({ id, ...rest }: Food) => setData({ ...data, own: known(id) ? data.own : [{ id, ...rest, own: true }, ...data.own], favs: data.favs.includes(id) ? data.favs.filter((x) => x !== id) : [id, ...data.favs] });
  const openTab = (t: Tab) => { if (t === "hoy") setDay(today); setTab(t); };
  // Deslizar a los lados cambia de pestaña (en el orden de la barra de abajo).
  const mainRef = useRef<HTMLElement>(null);
  const tabIndex = TABS.findIndex((t) => t.id === tab);
  const swipe = useSwipeTabs(mainRef, tabIndex, TABS.length, (i) => openTab(TABS[i].id), !view);
  // La marca de la pestaña elegida se desliza hasta su botón.
  const navRef = useRef<HTMLElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const place = () => {
      const b = navRef.current?.querySelector<HTMLElement>(".nav[aria-current]"), ind = indRef.current;
      if (!b || !ind) return;
      ind.style.width = `${b.offsetWidth}px`;
      ind.style.transform = `translateX(${b.offsetLeft}px)`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [tab]);
  // En Favoritos se agrega siempre a hoy; en las demás pantallas, al día que se está viendo.
  const target = tab === "hoy" ? day : today;

  return (
    <>
      {splash && <JJStudioIntro onDone={() => setSplash(false)} />}
      <main ref={mainRef} {...swipe}>
        {(update || upStep.step !== "idle") && tab === "hoy" && (
          <div className="upd">
            <UpdateBox latest={update} keeps="tus datos" onLater={update ? () => { snooze(update); setUpdate(null); } : undefined} />
          </div>
        )}
        {tab === "hoy" && <Today data={data} goal={goal} day={day} today={today} setDay={setDay} onGoal={() => setView({ t: "goal" })} onAdd={(meal) => setView({ t: "pick", meal })} onEdit={(entry) => setView({ t: "edit", entry })} />}
        {tab === "semana" && <Week data={data} goal={goal} day={day} today={today} setDay={setDay} onOpen={(d) => { setDay(d); setTab("hoy"); }} />}
        {tab === "fav" && <Favorites data={data} meal={mealNow()} onQuick={(f) => add(f, 1, mealNow(), today)} onOpen={(food) => setView({ t: "amount", food, meal: mealNow(), from: "page" })} onNew={() => setView({ t: "own", meal: mealNow(), from: "page" })} />}
        {tab === "ajustes" && <Settings data={data} goal={goal} say={(msg) => setToast({ msg })} onGoal={() => setView({ t: "goal" })} onRestore={(d) => { setToast({ msg: "Datos recuperados", undo: () => data }); setData(d); }} />}
      </main>

      <nav aria-label="Secciones" ref={navRef}>
        <span className="nav-ind" ref={indRef} aria-hidden="true" />
        {TABS.slice(0, 2).map((t) => <NavBtn key={t.id} {...t} on={tab === t.id} go={() => openTab(t.id)} />)}
        <button type="button" className="fab" aria-label="Agregar comida" onClick={() => setView({ t: "pick", meal: mealNow() })}><Plus /></button>
        {TABS.slice(2).map((t) => <NavBtn key={t.id} {...t} on={tab === t.id} go={() => openTab(t.id)} />)}
      </nav>

      {view?.t === "pick" && <PickSheet data={data} title={`Agregar a ${mealName(view.meal)}`} query={query} setQuery={setQuery} onClose={close} onPick={(food) => setView({ t: "amount", food, meal: view.meal, from: "pick" })} onAi={() => setView({ t: "ai", meal: view.meal })} onScan={() => setView({ t: "scan", meal: view.meal })} onNew={() => setView({ t: "own", name: query.trim(), meal: view.meal, from: "pick" })} />}
      {view?.t === "ai" && <AiSheet own={data.own} meal={view.meal} onClose={close} onBack={back} onAdd={(items, meal) => {
        const news = items.map(({ food, qty }) => ({ id: newId(), day: target, meal, food, qty }));
        const ids = new Set(news.map((e) => e.id));
        setToast({ msg: `${items.length === 1 ? items[0].food.name : `${items.length} alimentos`}: agregado a ${mealName(meal)}`, undo: (d) => ({ ...d, entries: d.entries.filter((e) => !ids.has(e.id)) }) });
        setData({ ...data, entries: [...data.entries, ...news] });
        close();
      }} />}
      {view?.t === "scan" && <ScanSheet own={data.own} onClose={close} onBack={back}
        onFood={(food) => setView({ t: "amount", food, meal: view.meal, from: "pick" })}
        onManual={(code, name) => setView({ t: "own", code, name, meal: view.meal, from: "pick" })} />}
      {view?.t === "amount" && <AmountSheet key={view.food.id} food={view.food} meal={view.meal} qty={1} editing={false} favs={data.favs} own={data.own} onFav={toggleFav}
        onEditFood={view.food.own ? () => setView({ t: "own", food: view.food, meal: view.meal, from: view.from }) : undefined}
        onSave={(food, qty, meal) => { add(food, qty, meal, target); close(); }} onClose={close} onBack={view.from === "pick" ? back : undefined} />}
      {view?.t === "edit" && <AmountSheet food={view.entry.food} meal={view.entry.meal} qty={view.entry.qty} editing favs={data.favs} own={data.own} onFav={toggleFav}
        onSave={(food, qty, meal) => { setData({ ...data, entries: data.entries.map((e) => (e.id === view.entry.id ? { ...e, food, qty, meal } : e)) }); close(); }}
        onDelete={() => { setToast({ msg: `${view.entry.food.name}: borrado`, undo: (d) => ({ ...d, entries: [...d.entries, view.entry] }) }); setData({ ...data, entries: data.entries.filter((e) => e.id !== view.entry.id) }); close(); }} onClose={close} />}
      {view?.t === "own" && <OwnFoodSheet food={view.food} name={view.name} code={view.code} onClose={close} onBack={view.from === "pick" ? back : undefined}
        onSave={(food) => { setData({ ...data, own: data.own.some((f) => f.id === food.id) ? data.own.map((f) => (f.id === food.id ? food : f)) : [food, ...data.own] }); setView({ t: "amount", food, meal: view.meal, from: view.from }); }}
        onDelete={view.food ? () => { const food = view.food!, id = food.id, wasFav = data.favs.includes(id); setToast({ msg: `${food.name}: borrado de tus alimentos`, undo: (d) => ({ ...d, own: [food, ...d.own], favs: wasFav ? [id, ...d.favs] : d.favs }) }); setData({ ...data, own: data.own.filter((f) => f.id !== id), favs: data.favs.filter((x) => x !== id) }); close(); } : undefined} />}
      {view?.t === "goal" && <GoalSheet goal={data.goal} body={data.body} onClose={close} onSave={(g, body) => { setData({ ...data, goal: g, body }); close(); }} />}

      {toast && !view && <div className="toast" role="status"><span>{toast.msg}</span>{toast.undo && <button type="button" onClick={() => { setData(toast.undo!(data)); setToast(null); }}>Deshacer</button>}</div>}
    </>
  );
}

function NavBtn({ name, Icon, on, go }: { name: string; Icon: typeof Star; on: boolean; go: () => void }) {
  return <button type="button" className="nav" aria-current={on ? "page" : undefined} onClick={go}><Icon /><span>{name}</span></button>;
}
