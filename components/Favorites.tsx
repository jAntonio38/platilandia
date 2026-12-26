import { CirclePlus, Plus } from "lucide-react";
import { FOODS, type Food } from "../helpers/foods";
import { MEALS, type Data, type MealId } from "../helpers/store";
import { FoodRow } from "./FoodRow";

export function Favorites({ data, meal, onOpen, onQuick, onNew }: { data: Data; meal: MealId; onOpen: (f: Food) => void; onQuick: (f: Food) => void; onNew: () => void }) {
  const byId = new Map([...data.own, ...FOODS].map((f) => [f.id, f]));
  const favs = data.favs.map((id) => byId.get(id)).filter((f): f is Food => !!f);
  const own = data.own.filter((f) => !data.favs.includes(f.id));
  const list = (foods: Food[]) => (
    <ul className="foods card">
      {foods.map((f) => <FoodRow key={f.id} food={f} onOpen={() => onOpen(f)} action={<button type="button" className="round" aria-label={`Agregar ${f.name} ahora`} onClick={() => onQuick(f)}><Plus /></button>} />)}
    </ul>
  );
  return (
    <>
      <div className="daybar solo"><h1>Favoritos</h1></div>
      {favs.length ? <><p className="hint">El botón + agrega una porción a {MEALS.find((m) => m.id === meal)!.name.toLowerCase()} de hoy.</p>{list(favs)}</>
        : <p className="empty card">Aquí van tus comidas de siempre, para agregarlas con un toque. Abre un alimento y toca «Guardar en favoritos».</p>}
      {own.length > 0 && <><h2 className="sub">Guardados por ti</h2>{list(own)}</>}
      <button type="button" className="btn quiet wide" onClick={onNew}><CirclePlus /> Crear un alimento</button>
    </>
  );
}
