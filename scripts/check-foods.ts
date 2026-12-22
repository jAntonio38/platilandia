// Comprueba la lista de alimentos: sin repetidos y con calorías que cuadran con
// 4·proteína + 4·carbohidratos + 9·grasa. Uso: npm run check:foods
import { ROWS } from "../helpers/foods";

const ALCOHOL = new Set(["cerveza", "vino"]);
let bad = 0;
const ids = new Set<string>();
for (const [id, , name, , g, kcal, p, c, f] of ROWS) {
  if (ids.has(id)) { console.log("repetido:", id); bad++; }
  ids.add(id);
  const calc = 4 * p + 4 * c + 9 * f;
  if (!(g > 0) || p + c + f > 101) { console.log("imposible:", name); bad++; }
  if (!ALCOHOL.has(id) && Math.abs(calc - kcal) > Math.max(12, kcal * 0.16)) {
    console.log(`no cuadra: ${name} dice ${kcal}, sale ${Math.round(calc)}`);
    bad++;
  }
}
console.log(`${ROWS.length} alimentos, ${bad} problemas`);
if (bad) process.exit(1);
