// Pruebas del lector de fichas, con respuestas reales de Open Food Facts recortadas.
// Uso: npm run check:barcode
import assert from "node:assert/strict";
import { cleanBarcode, readProduct } from "../helpers/barcode";

assert.equal(cleanBarcode("7501055300075"), "7501055300075");
assert.equal(cleanBarcode("7501055300076"), null); // último número equivocado
assert.equal(cleanBarcode("049000028911"), "0049000028911"); // UPC-A
assert.equal(cleanBarcode("04963406"), "0049000006346"); // UPC-E de lata
assert.equal(cleanBarcode("https://ejemplo.com"), null);

const coke = { product: { brands: "Coca-Cola", product_name: "Coca-Cola", product_quantity: 355, serving_quantity: "355", serving_quantity_unit: "ml", nutriments: { "energy-kcal_100g": 30, carbohydrates_100g: 7.5, proteins_100g: 0, fat_100g: 0 } } };
const a = readProduct("7501055300075", coke);
assert(a.status === "ok");
assert.deepEqual([a.food.name, a.food.kcal, a.food.c, a.food.g, a.food.unit], ["Coca-Cola", 107, 26.6, 355, "ml"]);

const nutella = { product: { brands: "Ferrero", product_name: "Nutella", product_quantity: 400, product_quantity_unit: "g", nutriments: { energy_100g: 2255, fat_100g: 30.9, carbohydrates_100g: 57.5, proteins_100g: 6.3 } } };
const b = readProduct("3017624010701", nutella);
assert(b.status === "ok");
assert.deepEqual([b.food.name, b.food.kcal, b.food.portion, b.food.pack], ["Nutella (Ferrero)", 539, "100 g", 400]);

assert.deepEqual(readProduct("1", { product: { product_name: "Queso" } }), { status: "partial", name: "Queso" });
assert.equal(readProduct("1", { status: "failure", result: { id: "product_not_found" } }).status, "missing");
assert.equal(readProduct("1", null).status, "missing");
console.log("código de barras: todo bien");
