import type { ReactNode } from "react";
import type { Food } from "../helpers/foods";
import { fmt } from "../helpers/dates";

export function FoodRow({ food, detail, kcal, onOpen, action }: { food: Food; detail?: string; kcal?: number; onOpen: () => void; action?: ReactNode }) {
  return (
    <li className="food">
      <button type="button" className="food-main" onClick={onOpen}>
        <span className="dish" aria-hidden="true">{food.emoji}</span>
        <span className="food-txt"><b>{food.name}</b><small>{detail ?? food.portion}</small></span>
        <span className="food-kcal">{fmt(kcal ?? food.kcal)}<small> kcal</small></span>
      </button>
      {action}
    </li>
  );
}
