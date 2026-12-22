// Alimentos incluidos en la app. Los valores son promedios aproximados por 100 g;
// una receta casera puede variar bastante. "g" son los gramos de la porción habitual.
/** Ingrediente de un platillo, en los gramos que lleva UNA porción. */
export interface Part { name: string; g: number; kcal: number; p: number; c: number; f: number }

export interface Food {
  id: string;
  name: string;
  emoji: string;
  /** Texto de la porción: "1 pieza", "1 taza"… */
  portion: string;
  /** Gramos (o ml) de la porción. Sin este dato solo se puede registrar por porciones. */
  g?: number;
  /** Valores de UNA porción. */
  kcal: number;
  p: number;
  c: number;
  f: number;
  /** Otros nombres con los que se puede buscar. */
  alias?: string;
  own?: boolean;
  /** Código de barras, si vino de un producto. */
  code?: string;
  unit?: "g" | "ml";
  /** Contenido de todo el paquete, en g o ml. */
  pack?: number;
  /** Ingredientes. Si los hay, los valores del platillo son la suma de todos. */
  parts?: Part[];
}

type Row = [id: string, emoji: string, name: string, portion: string, g: number, kcal: number, p: number, c: number, f: number, alias?: string];

export const ROWS: Row[] = [
  // Tortillas, pan y cereales
  ["tortilla-maiz", "🫓", "Tortilla de maíz", "1 pieza", 28, 218, 5.7, 44.6, 2.9],
  ["tortilla-harina", "🫓", "Tortilla de harina", "1 pieza", 40, 310, 8.2, 51, 7.8],
  ["arepa", "🫓", "Arepa de maíz", "1 pieza", 100, 219, 5, 42, 3.4],
  ["pan-blanco", "🍞", "Pan de caja blanco", "1 rebanada", 27, 265, 9, 49, 3.2, "molde lactal"],
  ["pan-integral", "🍞", "Pan de caja integral", "1 rebanada", 30, 250, 12.5, 42, 3.5, "molde lactal"],
  ["bolillo", "🥖", "Bolillo", "1 pieza", 70, 275, 9, 55, 2, "telera frances pan"],
  ["concha", "🥯", "Concha", "1 pieza", 80, 390, 8, 57, 14.5, "pan dulce"],
  ["croissant", "🥐", "Cuernito", "1 pieza", 57, 406, 8.2, 45.8, 21, "croissant medialuna"],
  ["dona", "🍩", "Dona glaseada", "1 pieza", 60, 420, 5.5, 50, 22.5, "donut rosquilla"],
  ["arroz-blanco", "🍚", "Arroz blanco cocido", "1 taza", 158, 130, 2.7, 28.2, 0.3],
  ["arroz-rojo", "🍚", "Arroz rojo", "1 taza", 165, 155, 3, 27, 3.8, "mexicano"],
  ["arroz-integral", "🍚", "Arroz integral cocido", "1 taza", 195, 123, 2.7, 25.6, 1],
  ["pasta", "🍝", "Pasta cocida", "1 taza", 140, 158, 5.8, 30.9, 0.9, "espagueti fideos"],
  ["avena", "🥣", "Avena en hojuelas (seca)", "½ taza", 40, 379, 13.2, 67.7, 6.5],
  ["cereal", "🥣", "Cereal de maíz", "1 taza", 30, 370, 7, 84, 0.5, "hojuelas corn flakes"],
  ["granola", "🥣", "Granola", "½ taza", 55, 460, 10, 62, 19],
  ["elote", "🌽", "Elote cocido", "1 pieza", 100, 96, 3.4, 21, 1.5, "maiz choclo mazorca"],
  ["papa", "🥔", "Papa cocida", "1 mediana", 150, 87, 1.9, 20.1, 0.1, "patata"],
  ["pure", "🥔", "Puré de papa", "1 taza", 210, 110, 2, 16, 4.2, "patata"],
  ["camote", "🍠", "Camote cocido", "1 mediano", 130, 90, 2, 20.7, 0.2, "batata boniato"],
  ["platano-macho", "🍌", "Plátano macho frito", "1 taza", 120, 236, 1.5, 38, 9.5, "tajadas maduro"],
  ["yuca", "🥔", "Yuca cocida", "1 taza", 150, 150, 1.3, 36, 0.3, "mandioca"],

  // Huevo, lácteos y quesos
  ["huevo-cocido", "🥚", "Huevo cocido", "1 pieza", 50, 155, 12.6, 1.1, 10.6, "duro hervido"],
  ["huevo-frito", "🍳", "Huevo frito", "1 pieza", 46, 196, 13.6, 0.8, 14.8, "estrellado"],
  ["huevo-revuelto", "🍳", "Huevos revueltos", "2 huevos", 120, 160, 10.5, 1.6, 12.2],
  ["leche-entera", "🥛", "Leche entera", "1 vaso", 240, 61, 3.2, 4.8, 3.3],
  ["leche-descremada", "🥛", "Leche descremada", "1 vaso", 240, 35, 3.4, 5, 0.1, "light"],
  ["leche-almendra", "🥛", "Bebida de almendra sin azúcar", "1 vaso", 240, 15, 0.5, 0.6, 1.2, "leche"],
  ["yogur-natural", "🥣", "Yogur natural", "1 taza", 240, 61, 3.5, 4.7, 3.3, "yogurt"],
  ["yogur-griego", "🥣", "Yogur griego sin grasa", "1 envase", 170, 59, 10.2, 3.6, 0.4, "yogurt"],
  ["yogur-fruta", "🍓", "Yogur con fruta", "1 envase", 150, 95, 3.8, 17, 1.4, "yogurt"],
  ["queso-fresco", "🧀", "Queso fresco", "1 rebanada", 30, 299, 18.1, 3, 23.8, "panela"],
  ["queso-oaxaca", "🧀", "Queso Oaxaca", "1 porción", 30, 300, 22, 2.5, 22.4, "quesillo mozzarella"],
  ["queso-manchego", "🧀", "Queso amarillo o cheddar", "1 rebanada", 25, 403, 23, 3, 33],
  ["crema", "🥛", "Crema ácida", "1 cucharada", 15, 198, 2.4, 4.6, 19.4],
  ["mantequilla", "🧈", "Mantequilla", "1 cucharadita", 5, 717, 0.9, 0.1, 81],

  // Carnes, pescado y leguminosas
  ["pechuga", "🍗", "Pechuga de pollo a la plancha", "1 pieza", 120, 165, 31, 0, 3.6, "asada"],
  ["muslo", "🍗", "Muslo de pollo asado", "1 pieza", 100, 209, 26, 0, 10.9],
  ["pollo-frito", "🍗", "Pollo frito empanizado", "1 pieza", 140, 260, 22, 9, 15],
  ["bistec", "🥩", "Bistec de res asado", "1 pieza", 120, 217, 28, 0, 11, "carne"],
  ["carne-molida", "🥩", "Carne molida de res cocida", "1 porción", 100, 250, 26, 0, 16, "picada"],
  ["milanesa", "🥩", "Milanesa de res", "1 pieza", 130, 265, 20, 14, 14.5, "empanizada"],
  ["chuleta", "🥩", "Chuleta de cerdo", "1 pieza", 120, 231, 26, 0, 13.5, "puerco"],
  ["carnitas", "🥩", "Carnitas", "1 porción", 100, 290, 25, 0, 21, "cerdo puerco"],
  ["chorizo", "🌭", "Chorizo cocido", "1 porción", 50, 430, 22, 3, 37],
  ["jamon", "🥓", "Jamón de pavo", "2 rebanadas", 40, 110, 16, 4, 3.3],
  ["salchicha", "🌭", "Salchicha", "1 pieza", 45, 290, 11, 4, 26, "hot dog"],
  ["tocino", "🥓", "Tocino", "2 tiras", 16, 541, 37, 1.4, 42, "bacon panceta"],
  ["atun-agua", "🐟", "Atún en agua escurrido", "1 lata", 100, 116, 25.5, 0, 0.8],
  ["atun-aceite", "🐟", "Atún en aceite escurrido", "1 lata", 100, 198, 29, 0, 8.2],
  ["salmon", "🐟", "Salmón a la plancha", "1 filete", 130, 206, 22, 0, 12.4],
  ["pescado", "🐟", "Pescado blanco a la plancha", "1 filete", 130, 128, 26, 0, 2.7, "tilapia mojarra"],
  ["camarones", "🍤", "Camarones cocidos", "1 porción", 100, 99, 24, 0.2, 0.3, "gambas"],
  ["frijoles-olla", "🫘", "Frijoles de la olla", "1 taza", 180, 120, 7.8, 21.5, 0.5, "porotos caraotas habichuelas"],
  ["frijoles-refritos", "🫘", "Frijoles refritos", "½ taza", 120, 145, 6.5, 18, 5.2],
  ["lentejas", "🫘", "Lentejas cocidas", "1 taza", 198, 116, 9, 20.1, 0.4],
  ["garbanzos", "🫘", "Garbanzos cocidos", "1 taza", 164, 164, 8.9, 27.4, 2.6],
  ["tofu", "🧊", "Tofu firme", "1 porción", 100, 125, 14, 3, 7],

  // Platillos
  ["taco-pastor", "🌮", "Taco al pastor", "1 pieza", 75, 215, 12, 19, 10],
  ["taco-asada", "🌮", "Taco de carne asada", "1 pieza", 80, 210, 14.5, 17, 9.3, "bistec"],
  ["taco-dorado", "🌮", "Taco dorado de pollo", "1 pieza", 60, 275, 12, 23, 15, "flauta"],
  ["quesadilla", "🫓", "Quesadilla de maíz", "1 pieza", 65, 270, 12, 26, 13],
  ["burrito", "🌯", "Burrito de carne y frijol", "1 pieza", 220, 205, 9.5, 23, 8.2],
  ["torta", "🥪", "Torta de jamón", "1 pieza", 230, 230, 10, 27, 9],
  ["torta-milanesa", "🥪", "Torta de milanesa", "1 pieza", 320, 245, 12, 26, 10.2],
  ["enchiladas", "🍛", "Enchiladas de pollo", "3 piezas", 280, 170, 9, 14.5, 8.4],
  ["chilaquiles", "🍛", "Chilaquiles con pollo", "1 plato", 300, 185, 8.5, 16, 9.8],
  ["tamal", "🫔", "Tamal", "1 pieza", 150, 230, 6, 25, 12],
  ["pozole", "🍲", "Pozole", "1 plato", 400, 90, 6.5, 8.5, 3.4],
  ["mole", "🍛", "Pollo con mole", "1 plato", 250, 185, 14, 9, 10.5],
  ["sopa-fideo", "🍜", "Sopa de fideo", "1 plato", 250, 65, 2, 10, 2],
  ["caldo-pollo", "🍲", "Caldo de pollo con verduras", "1 plato", 350, 55, 5, 4.5, 1.9, "sopa"],
  ["ceviche", "🐟", "Ceviche de pescado", "1 taza", 200, 85, 13, 5, 1.4],
  ["empanada", "🥟", "Empanada de carne", "1 pieza", 100, 290, 9.5, 28, 15.5],
  ["arroz-pollo", "🍛", "Arroz con pollo", "1 plato", 300, 155, 9, 18, 5],
  ["gallo-pinto", "🍛", "Arroz con frijoles", "1 taza", 200, 145, 4.8, 25, 2.8, "gallo pinto casamiento moros"],
  ["pupusa", "🫓", "Pupusa de queso", "1 pieza", 110, 230, 9, 27, 9.5],
  ["ensalada-cesar", "🥗", "Ensalada César con pollo", "1 plato", 250, 140, 10, 5, 9],
  ["ensalada-verde", "🥗", "Ensalada verde sin aderezo", "1 plato", 150, 20, 1.3, 3.7, 0.2],
  ["pizza", "🍕", "Pizza de pepperoni", "1 rebanada", 110, 280, 12, 31, 12],
  ["hamburguesa", "🍔", "Hamburguesa con queso", "1 pieza", 200, 260, 13.5, 20, 14],
  ["hotdog", "🌭", "Hot dog con pan", "1 pieza", 110, 270, 9.5, 22, 16, "perro caliente completo"],
  ["papas-fritas", "🍟", "Papas a la francesa", "1 porción", 115, 312, 3.4, 41, 15, "patatas"],
  ["nuggets", "🍗", "Nuggets de pollo", "6 piezas", 96, 290, 15, 16, 18.5],
  ["sushi", "🍣", "Rollo de sushi", "8 piezas", 200, 160, 5.5, 26, 3.6],
  ["sandwich", "🥪", "Sándwich de jamón y queso", "1 pieza", 145, 240, 13, 24, 10],
  ["lasana", "🍝", "Lasaña de carne", "1 porción", 250, 150, 9, 13, 6.8],
  ["espagueti-carne", "🍝", "Espagueti con carne", "1 plato", 300, 130, 7, 16, 4.2, "bolonesa"],

  // Fruta
  ["platano", "🍌", "Plátano", "1 mediano", 118, 89, 1.1, 22.8, 0.3, "banana guineo cambur"],
  ["manzana", "🍎", "Manzana", "1 mediana", 180, 52, 0.3, 13.8, 0.2],
  ["naranja", "🍊", "Naranja", "1 mediana", 140, 47, 0.9, 11.8, 0.1],
  ["mandarina", "🍊", "Mandarina", "1 pieza", 88, 53, 0.8, 13.3, 0.3],
  ["pera", "🍐", "Pera", "1 mediana", 178, 57, 0.4, 15.2, 0.1],
  ["uvas", "🍇", "Uvas", "1 taza", 150, 69, 0.7, 18.1, 0.2],
  ["fresas", "🍓", "Fresas", "1 taza", 150, 32, 0.7, 7.7, 0.3, "frutillas"],
  ["mango", "🥭", "Mango", "1 taza", 165, 60, 0.8, 15, 0.4],
  ["pina", "🍍", "Piña", "1 taza", 165, 50, 0.5, 13.1, 0.1, "anana"],
  ["sandia", "🍉", "Sandía", "1 taza", 152, 30, 0.6, 7.6, 0.2, "patilla"],
  ["melon", "🍈", "Melón", "1 taza", 160, 34, 0.8, 8.2, 0.2],
  ["papaya", "🥭", "Papaya", "1 taza", 145, 43, 0.5, 10.8, 0.3, "lechosa"],
  ["kiwi", "🥝", "Kiwi", "1 pieza", 69, 61, 1.1, 14.7, 0.5],
  ["durazno", "🍑", "Durazno", "1 pieza", 150, 39, 0.9, 9.5, 0.3, "melocoton"],
  ["aguacate", "🥑", "Aguacate", "½ pieza", 75, 160, 2, 8.5, 14.7, "palta guacamole"],

  // Verdura
  ["jitomate", "🍅", "Jitomate", "1 mediano", 123, 18, 0.9, 3.9, 0.2, "tomate"],
  ["zanahoria", "🥕", "Zanahoria", "1 mediana", 61, 41, 0.9, 9.6, 0.2],
  ["pepino", "🥒", "Pepino", "1 taza", 104, 15, 0.7, 3.6, 0.1],
  ["brocoli", "🥦", "Brócoli cocido", "1 taza", 156, 35, 2.4, 7.2, 0.4],
  ["lechuga", "🥬", "Lechuga", "1 taza", 47, 17, 1.2, 3.3, 0.3],
  ["nopales", "🌵", "Nopales cocidos", "1 taza", 149, 15, 1.4, 3.3, 0.1],
  ["calabacita", "🥒", "Calabacita cocida", "1 taza", 180, 17, 1.1, 3.5, 0.3, "zucchini calabacin"],
  ["champinones", "🍄", "Champiñones cocidos", "1 taza", 156, 28, 2.2, 5.3, 0.5, "hongos setas"],

  // Grasas, untables y salsas
  ["aceite", "🫒", "Aceite", "1 cucharada", 14, 884, 0, 0, 100, "oliva vegetal"],
  ["mayonesa", "🥄", "Mayonesa", "1 cucharada", 14, 680, 1, 0.6, 75],
  ["catsup", "🥫", "Cátsup", "1 cucharada", 17, 101, 1, 27.4, 0.1, "ketchup"],
  ["salsa-mexicana", "🌶️", "Salsa mexicana", "¼ taza", 60, 27, 1.1, 5.8, 0.2, "pico de gallo"],
  ["crema-cacahuate", "🥜", "Crema de cacahuate", "1 cucharada", 16, 588, 25, 20, 50, "mani mantequilla"],
  ["miel", "🍯", "Miel", "1 cucharada", 21, 304, 0.3, 82.4, 0],
  ["azucar", "🥄", "Azúcar", "1 cucharadita", 4, 387, 0, 100, 0],
  ["mermelada", "🍓", "Mermelada", "1 cucharada", 20, 278, 0.4, 69, 0.1],

  // Botanas y dulces
  ["cacahuates", "🥜", "Cacahuates", "1 puño", 30, 585, 24, 21, 50, "mani"],
  ["almendras", "🌰", "Almendras", "1 puño", 28, 579, 21, 21.6, 50],
  ["nueces", "🌰", "Nueces", "1 puño", 28, 654, 15, 13.7, 65],
  ["papitas", "🥔", "Papas fritas de bolsa", "1 bolsa chica", 45, 536, 7, 53, 35, "sabritas chips"],
  ["totopos", "🫓", "Totopos", "1 porción", 30, 490, 7, 64, 23, "nachos"],
  ["palomitas", "🍿", "Palomitas con aceite", "3 tazas", 33, 500, 9, 57, 28, "canchitas pochoclo"],
  ["galletas", "🍪", "Galletas con chispas", "2 piezas", 30, 488, 5.1, 64, 24],
  ["galletas-saladas", "🍘", "Galletas saladas", "5 piezas", 15, 420, 9.5, 73, 9, "crackers"],
  ["galletas-maria", "🍪", "Galletas Marías", "5 piezas", 28, 440, 7, 75, 12],
  ["chocolate", "🍫", "Chocolate con leche", "1 barra", 40, 535, 7.6, 59, 30],
  ["chocolate-amargo", "🍫", "Chocolate amargo 70 %", "2 cuadros", 20, 598, 7.8, 46, 43],
  ["helado", "🍨", "Helado de vainilla", "1 bola", 66, 207, 3.5, 23.6, 11, "nieve"],
  ["pastel", "🍰", "Pastel de chocolate", "1 rebanada", 95, 370, 4.5, 53, 16, "torta tarta"],
  ["flan", "🍮", "Flan", "1 porción", 150, 145, 4.5, 23, 4],
  ["gelatina", "🍮", "Gelatina", "1 taza", 135, 62, 1.2, 14, 0],
  ["barrita", "🍫", "Barrita de granola", "1 pieza", 28, 470, 9, 64, 20],

  // Bebidas
  ["agua", "💧", "Agua", "1 vaso", 250, 0, 0, 0, 0],
  ["cafe", "☕", "Café negro", "1 taza", 240, 1, 0.1, 0, 0],
  ["cafe-leche", "☕", "Café con leche sin azúcar", "1 taza", 240, 35, 2, 3, 1.7, "latte capuchino"],
  ["te", "🍵", "Té sin azúcar", "1 taza", 240, 1, 0, 0.3, 0],
  ["refresco", "🥤", "Refresco de cola", "1 lata", 355, 42, 0, 10.6, 0, "gaseosa coca soda"],
  ["refresco-light", "🥤", "Refresco sin azúcar", "1 lata", 355, 0, 0, 0, 0, "zero light gaseosa"],
  ["jugo-naranja", "🧃", "Jugo de naranja", "1 vaso", 240, 45, 0.7, 10.4, 0.2, "zumo"],
  ["agua-fresca", "🍹", "Agua de fruta con azúcar", "1 vaso", 240, 38, 0.1, 9.4, 0, "fresca jamaica"],
  ["horchata", "🥛", "Agua de horchata", "1 vaso", 240, 55, 0.4, 11.5, 0.9],
  ["atole", "🥛", "Atole con leche", "1 taza", 240, 80, 2.5, 13, 2.2, "champurrado"],
  ["licuado", "🥤", "Licuado de plátano con leche", "1 vaso", 300, 75, 2.8, 11.5, 2.3, "batido"],
  ["proteina", "🥤", "Proteína en polvo", "1 medida", 30, 390, 78, 7, 5.5, "whey suero scoop"],
  ["cerveza", "🍺", "Cerveza", "1 lata", 355, 43, 0.5, 3.6, 0],
  ["vino", "🍷", "Vino tinto", "1 copa", 150, 85, 0.1, 2.6, 0],
];

const r1 = (n: number) => Math.round(n * 10) / 10;

export const FOODS: Food[] = ROWS.map(([id, emoji, name, portion, g, kcal, p, c, f, alias]) => ({
  id, emoji, name, portion, g, alias,
  kcal: Math.round((kcal * g) / 100),
  p: r1((p * g) / 100),
  c: r1((c * g) / 100),
  f: r1((f * g) / 100),
}));

/** Sin mayúsculas ni acentos, para que "platano" encuentre "Plátano". */
export const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Busca por palabras: primero el nombre exacto, luego lo que empieza igual y al final lo demás. */
export function searchFoods(all: Food[], query: string): Food[] {
  const q = plain(query);
  if (!q) return all;
  const words = q.split(/\s+/);
  const scored: { food: Food; s: number }[] = [];
  for (const food of all) {
    const name = plain(food.name);
    const hay = `${name} ${plain(food.alias ?? "")}`;
    if (!words.every((w) => hay.includes(w))) continue;
    const s = name === q ? -1 : name.startsWith(q) ? 0 : name.split(/\s+/).some((w) => w.startsWith(q)) ? 1 : 2;
    scored.push({ food, s });
  }
  return scored.sort((a, b) => a.s - b.s).map((x) => x.food);
}
