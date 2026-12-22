// Buscar un alimento para agregarlo.
import { useMemo, useState } from "react";
import { Camera, CirclePlus, ScanBarcode, Search } from "lucide-react";
import { FOODS, searchFoods, type Food } from "../helpers/foods";
import type { Data } from "../helpers/store";
import { FoodRow } from "./FoodRow";
import { Sheet } from "./Sheet";

export function PickSheet({ data, title, query, setQuery, onPick, onNew, onScan, onAi, onClose }: { data: Data; title: string; query: string; setQuery: (q: string) => void; onPick: (f: Food) => void; onNew: () => void; onScan: () => void; onAi: () => void; onClose: () => void }) {
  const [tab, setTab] = useState<"rec" | "fav" | "all">("rec");
  const all = useMemo(() => [...data.own, ...FOODS], [data.own]);
  const byId = useMemo(() => new Map(all.map((f) => [f.id, f])), [all]);
  const recent = useMemo(() => {
    const out = new Map<string, Food>();
    for (let i = data.entries.length - 1; i >= 0 && out.size < 25; i--) {
      const f = byId.get(data.entries[i].food.id);
      if (f) out.set(f.id, f);
    }
    return [...out.values()];
  }, [data.entries, byId]);
  const favs = data.favs.map((id) => byId.get(id)).filter((f): f is Food => !!f);
  const searching = query.trim() !== "";
  const cur = tab === "rec" && recent.length === 0 ? "all" : tab;
  const list = searching ? searchFoods(all, query) : cur === "rec" ? recent : cur === "fav" ? favs : all;

  return (
    <Sheet title={title} onClose={onClose} foot={
      <button type="button" className="btn quiet wide" onClick={onNew}><CirclePlus /> {searching ? `Crear «${query.trim()}»` : "Crear un alimento"}</button>
    }>
      <div className="pick-top">
        <div className="search-row">
        <label className="search"><Search aria-hidden="true" /><input type="search" placeholder="Busca: tortilla, huevo, café…" aria-label="Buscar alimento" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
        <button type="button" className="scan" aria-label="Escanear código de barras" onClick={onScan}><ScanBarcode /></button>
        </div>
        {!searching && <button type="button" className="ai-row" onClick={onAi}><Camera /> Usar foto, texto o voz</button>}
        {!searching && (
          <div className="seg" role="group" aria-label="Ver">
            {recent.length > 0 && <button type="button" aria-pressed={cur === "rec"} onClick={() => setTab("rec")}>Recientes</button>}
            <button type="button" aria-pressed={cur === "fav"} onClick={() => setTab("fav")}>Favoritos</button>
            <button type="button" aria-pressed={cur === "all"} onClick={() => setTab("all")}>Todos</button>
          </div>
        )}
      </div>
      {list.length ? (
        <ul className="foods">{list.map((f) => <FoodRow key={f.id} food={f} onOpen={() => onPick(f)} />)}</ul>
      ) : (
        <p className="empty">{searching ? "No está en la lista. Créalo aquí abajo y quedará guardado." : "Todavía no tienes favoritos. Abre un alimento y toca «Guardar en favoritos»."}</p>
      )}
    </Sheet>
  );
}
