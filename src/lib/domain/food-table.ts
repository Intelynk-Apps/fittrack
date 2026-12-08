/**
 * Tabla de alimentos comunes en México con kcal aproximadas.
 *
 * Valores redondeados a partir de USDA FoodData Central (dominio público) y
 * de porciones caseras habituales. Son aproximados: sirven para estimar lo
 * que trae un plan de dieta, no como dato de etiqueta.
 *
 * - `g`: kcal por 100 g (o 100 ml en líquidos).
 * - `u`: kcal por unidad casera (pieza, taza, cucharada…).
 * - `def`: porción típica cuando el plan no dice cantidad.
 * - `dish`: platillo preparado; si aparece, no se suman además sus ingredientes.
 */

export type Unit = "pieza" | "taza" | "cda" | "cdita" | "rebanada" | "lata" | "plato" | "punado" | "scoop";

export interface Food {
  names: string[];
  g?: number;
  u: Partial<Record<Unit, number>>;
  def: [number, Unit | "g"];
  dish?: boolean;
}

const f = (names: string, def: Food["def"], u: Food["u"], g?: number, dish = false): Food => ({
  names: names.split("|"),
  def,
  u,
  g,
  dish,
});

export const FOODS: Food[] = [
  // Cereales y tubérculos
  f("tortilla de maiz|tortilla", [1, "pieza"], { pieza: 60 }, 218),
  f("tortilla de harina", [1, "pieza"], { pieza: 110 }, 310),
  f("tostada horneada|tostada", [1, "pieza"], { pieza: 50 }),
  f("pan integral|pan de caja|pan tostado|pan", [1, "rebanada"], { rebanada: 70, pieza: 70 }, 250),
  f("bolillo|telera", [1, "pieza"], { pieza: 230 }, 270),
  f("pan dulce|concha|dona", [1, "pieza"], { pieza: 300 }, 400),
  f("avena cocida|avena con agua|avena preparada", [1, "taza"], { taza: 160 }, 71),
  f("avena", [0.5, "taza"], { taza: 300 }, 380),
  f("arroz integral|arroz blanco|arroz", [1, "taza"], { taza: 205 }, 130),
  f("pasta|espagueti|spaghetti|fideo|macarrones", [1, "taza"], { taza: 220 }, 158),
  f("papa cocida|papa|pure de papa", [1, "pieza"], { pieza: 130, taza: 135 }, 87),
  f("camote", [1, "pieza"], { pieza: 115, taza: 180 }, 86),
  f("elote|granos de elote|maiz", [1, "pieza"], { pieza: 90, taza: 130 }, 96),
  f("granola", [0.25, "taza"], { taza: 450 }, 470),
  f("cereal de caja|cereal integral|hojuelas de maiz", [1, "taza"], { taza: 110 }, 375),
  f("galleta maria|galletas marias|galleta habanera|galleta salada|galleta", [1, "pieza"], { pieza: 25 }, 440),
  f("amaranto", [0.5, "taza"], { taza: 110 }, 370),
  f("palomitas naturales|palomitas", [1, "taza"], { taza: 31 }, 387),
  f("quinoa|quinua", [1, "taza"], { taza: 222 }, 120),
  // Leguminosas
  f("frijoles refritos", [0.5, "taza"], { taza: 240 }, 140),
  f("frijol|frijoles de la olla|frijoles negros", [0.5, "taza"], { taza: 225 }, 127),
  f("lenteja", [0.5, "taza"], { taza: 230 }, 116),
  f("garbanzo", [0.5, "taza"], { taza: 270 }, 164),
  f("haba", [0.5, "taza"], { taza: 190 }, 110),
  f("edamame|soya", [0.5, "taza"], { taza: 190 }, 121),
  // Origen animal
  f("clara de huevo|clara", [1, "pieza"], { pieza: 17, taza: 125 }, 52),
  f("huevo|huevo entero|huevo cocido|huevo estrellado", [1, "pieza"], { pieza: 72 }, 143),
  f("pechuga de pollo|pollo deshebrado|pollo asado|pollo a la plancha|pechuga|pollo", [120, "g"], { pieza: 200, taza: 230 }, 165),
  f("muslo de pollo|pierna de pollo", [1, "pieza"], { pieza: 210 }, 210),
  f("pavo|pechuga de pavo", [100, "g"], { rebanada: 30 }, 135),
  f("jamon de pavo|jamon", [1, "rebanada"], { rebanada: 30 }, 110),
  f("salchicha de pavo|salchicha", [1, "pieza"], { pieza: 50 }, 180),
  f("bistec de res|bistec|carne asada|carne de res|res|arrachera", [100, "g"], { pieza: 210 }, 210),
  f("carne molida", [100, "g"], { taza: 330 }, 250),
  f("cerdo|lomo de cerdo|chuleta de cerdo|chuleta", [100, "g"], { pieza: 200 }, 200),
  f("filete de pescado|pescado blanco|pescado|tilapia|robalo|huachinango|mojarra", [1, "pieza"], { pieza: 190 }, 128),
  f("salmon", [1, "pieza"], { pieza: 310 }, 208),
  f("atun en agua|atun", [1, "lata"], { lata: 120, taza: 180 }, 116),
  f("camaron|camarones", [100, "g"], { taza: 145, pieza: 7 }, 99),
  f("queso panela|panela", [40, "g"], { rebanada: 75, pieza: 75, taza: 330 }, 250),
  f("queso fresco", [30, "g"], { rebanada: 85, pieza: 85 }, 290),
  f("queso oaxaca|quesillo", [30, "g"], { rebanada: 100, taza: 400 }, 330),
  f("queso cottage|cottage", [0.5, "taza"], { taza: 205 }, 98),
  f("queso manchego|queso amarillo|queso chihuahua|queso", [1, "rebanada"], { rebanada: 70 }, 370),
  f("requeson", [0.25, "taza"], { taza: 170 }, 150),
  f("yogur griego|yogurt griego|yoghurt griego", [1, "pieza"], { pieza: 105, taza: 170 }, 70),
  f("yogur natural|yogurt natural|yogur|yogurt|yoghurt", [1, "pieza"], { pieza: 95, taza: 150 }, 61),
  f("leche descremada|leche light|leche deslactosada light", [1, "taza"], { taza: 85 }, 35),
  f("leche semidescremada|leche deslactosada|leche", [1, "taza"], { taza: 120 }, 50),
  f("leche entera", [1, "taza"], { taza: 150 }, 62),
  f("leche de almendra|leche de almendras|bebida de almendra", [1, "taza"], { taza: 40 }, 17),
  f("leche de soya|bebida de soya", [1, "taza"], { taza: 100 }, 41),
  f("proteina en polvo|proteina whey|whey|proteina|batido de proteina|licuado de proteina", [1, "scoop"], { scoop: 120 }),
  // Frutas
  f("manzana", [1, "pieza"], { pieza: 95, taza: 65 }, 52),
  f("platano|banana", [1, "pieza"], { pieza: 105, taza: 135 }, 89),
  f("naranja", [1, "pieza"], { pieza: 62 }, 47),
  f("mandarina", [1, "pieza"], { pieza: 45 }, 53),
  f("toronja", [1, "pieza"], { pieza: 100 }, 42),
  f("papaya", [1, "taza"], { taza: 55 }, 43),
  f("melon", [1, "taza"], { taza: 55 }, 34),
  f("sandia", [1, "taza"], { taza: 46 }, 30),
  f("pina", [1, "taza"], { taza: 82, rebanada: 40 }, 50),
  f("fresa", [1, "taza"], { taza: 50, pieza: 4 }, 32),
  f("frutos rojos|moras|zarzamora|frambuesa|arandano|blueberries", [1, "taza"], { taza: 70 }, 50),
  f("mango", [1, "pieza"], { pieza: 150, taza: 100 }, 60),
  f("pera", [1, "pieza"], { pieza: 100 }, 57),
  f("uva", [1, "taza"], { taza: 104, pieza: 3 }, 69),
  f("guayaba", [1, "pieza"], { pieza: 37 }, 68),
  f("kiwi", [1, "pieza"], { pieza: 42 }, 61),
  f("durazno", [1, "pieza"], { pieza: 60 }, 39),
  f("ciruela", [1, "pieza"], { pieza: 30 }, 46),
  f("jicama", [1, "taza"], { taza: 46 }, 38),
  f("fruta picada|fruta|coctel de frutas|ensalada de frutas", [1, "taza"], { taza: 80 }, 50),
  f("jugo de naranja|jugo verde|jugo", [1, "taza"], { taza: 110 }, 45),
  // Verduras
  f("lechuga", [1, "taza"], { taza: 5 }, 15),
  f("espinaca", [1, "taza"], { taza: 7 }, 23),
  f("jitomate|tomate", [1, "pieza"], { pieza: 22, taza: 32, rebanada: 4 }, 18),
  f("pepino", [1, "taza"], { taza: 16, pieza: 45 }, 15),
  f("nopal|nopales", [1, "taza"], { taza: 22, pieza: 15 }, 16),
  f("brocoli", [1, "taza"], { taza: 55 }, 35),
  f("coliflor", [1, "taza"], { taza: 29 }, 23),
  f("calabacita|calabaza", [1, "taza"], { taza: 20, pieza: 30 }, 17),
  f("zanahoria", [1, "pieza"], { pieza: 25, taza: 50 }, 41),
  f("chayote", [1, "taza"], { taza: 39 }, 24),
  f("ejote", [1, "taza"], { taza: 31 }, 31),
  f("champinon|champinones|hongos", [1, "taza"], { taza: 15 }, 22),
  f("pimiento|chile morron", [1, "pieza"], { pieza: 30 }, 26),
  f("cebolla", [0.25, "taza"], { taza: 64 }, 40),
  f("apio", [1, "taza"], { taza: 16 }, 14),
  f("verdura cocida|verdura al vapor|verdura|verduras mixtas", [1, "taza"], { taza: 50 }, 35),
  f("ensalada verde|ensalada", [1, "taza"], { taza: 20 }, 17),
  f("sopa de verdura|crema de verdura", [1, "taza"], { taza: 70, plato: 110 }, 30, true),
  f("caldo de pollo|consome", [1, "plato"], { taza: 90, plato: 250 }, 40, true),
  f("salsa|pico de gallo", [2, "cda"], { taza: 70 }, 30),
  // Grasas, oleaginosas y semillas
  f("aguacate|guacamole", [0.33, "pieza"], { pieza: 240, taza: 370 }, 160),
  f("aceite de oliva|aceite de canola|aceite vegetal|aceite", [1, "cdita"], { cda: 120, cdita: 40 }, 884),
  f("mantequilla", [1, "cdita"], { cda: 100, cdita: 34 }, 717),
  f("mayonesa", [1, "cda"], { cda: 90, cdita: 30 }, 680),
  f("crema", [1, "cda"], { cda: 45, cdita: 15 }, 300),
  f("crema de cacahuate|mantequilla de cacahuate|crema de mani", [1, "cda"], { cda: 95, cdita: 32 }, 590),
  f("almendra", [10, "pieza"], { pieza: 7, punado: 170, cda: 50, taza: 820 }, 580),
  f("nuez|nueces", [5, "pieza"], { pieza: 26, punado: 185, cda: 50 }, 654),
  f("cacahuate|mani", [10, "pieza"], { pieza: 6, punado: 170, cda: 53 }, 567),
  f("pistache|pistacho", [10, "pieza"], { pieza: 4, punado: 160 }, 560),
  f("semillas de girasol|semilla de calabaza|pepitas", [1, "cda"], { cda: 50, punado: 165 }, 570),
  f("chia|semillas de chia", [1, "cda"], { cda: 60 }, 486),
  f("linaza", [1, "cda"], { cda: 55 }, 534),
  f("aceituna", [5, "pieza"], { pieza: 5 }, 115),
  // Azúcares, bebidas y otros
  f("azucar", [1, "cdita"], { cdita: 16, cda: 48 }, 387),
  f("miel de abeja|miel|maple|jarabe", [1, "cda"], { cda: 64, cdita: 21 }, 304),
  f("mermelada|cajeta|nutella", [1, "cda"], { cda: 55, cdita: 18 }, 270),
  f("chocolate amargo|chocolate oscuro|chocolate", [20, "g"], { pieza: 50 }, 560),
  f("gelatina light|gelatina sin azucar", [1, "taza"], { taza: 10 }, 5),
  f("gelatina", [1, "taza"], { taza: 80 }, 62),
  f("cafe negro|cafe americano|cafe|te|infusion|te verde", [1, "taza"], { taza: 2 }, 1),
  f("agua natural|agua mineral|agua simple|agua", [1, "taza"], { taza: 0 }, 0),
  f("refresco light|refresco sin azucar|refresco zero", [1, "lata"], { lata: 0 }, 0),
  f("refresco", [1, "lata"], { lata: 140, taza: 95 }, 42),
  // Platillos
  f("quesadilla", [1, "pieza"], { pieza: 150 }, undefined, true),
  f("mollete", [2, "pieza"], { pieza: 200 }, undefined, true),
  f("hot cake|hotcake|panqueque|waffle", [2, "pieza"], { pieza: 120 }, undefined, true),
  f("tinga", [0.5, "taza"], { taza: 300 }, undefined, true),
  f("huevos a la mexicana|huevo a la mexicana|huevos rancheros|huevos con jamon|huevo con jamon", [2, "pieza"], { pieza: 110 }, undefined, true),
  f("sincronizada", [1, "pieza"], { pieza: 300 }, undefined, true),
  f("taco", [1, "pieza"], { pieza: 170 }, undefined, true),
  f("enchilada|enfrijolada|entomatada", [1, "pieza"], { pieza: 150 }, undefined, true),
  f("tostada de pollo|tostada de tinga|tostada de atun|tostada de ceviche", [1, "pieza"], { pieza: 170 }, undefined, true),
  f("tamal", [1, "pieza"], { pieza: 285 }, undefined, true),
  f("torta", [1, "pieza"], { pieza: 500 }, undefined, true),
  f("sandwich|sandwichito|emparedado", [1, "pieza"], { pieza: 300 }, undefined, true),
  f("burrito", [1, "pieza"], { pieza: 450 }, undefined, true),
  f("wrap", [1, "pieza"], { pieza: 350 }, undefined, true),
  f("chilaquiles", [1, "plato"], { taza: 300, plato: 450 }, undefined, true),
  f("pozole", [1, "plato"], { taza: 230, plato: 400 }, undefined, true),
  f("omelette|omelet|omelet de claras", [1, "pieza"], { pieza: 220 }, undefined, true),
  f("hamburguesa", [1, "pieza"], { pieza: 500 }, undefined, true),
  f("pizza", [1, "rebanada"], { rebanada: 285 }, undefined, true),
  f("hot dog|hotdog", [1, "pieza"], { pieza: 300 }, undefined, true),
  f("licuado de platano|licuado", [1, "taza"], { taza: 200 }, undefined, true),
  f("smoothie", [1, "taza"], { taza: 180 }, undefined, true),
  f("ceviche", [1, "taza"], { taza: 180 }, undefined, true),
  f("coctel de camaron", [1, "taza"], { taza: 180 }, undefined, true),
];

/**
 * Sistema Mexicano de Alimentos Equivalentes: kcal por equivalente.
 * Muchos nutriólogos escriben la dieta así ("2 cereales, 1 AOA bajo en grasa").
 */
export const EQUIVALENTS = {
  verdura: 25,
  fruta: 60,
  cereal: 70,
  cerealConGrasa: 115,
  leguminosa: 120,
  aoaMuyBajo: 40,
  aoaBajo: 55,
  aoaModerado: 75,
  aoaAlto: 100,
  lecheDescremada: 95,
  lecheSemidescremada: 110,
  lecheEntera: 150,
  lecheConAzucar: 200,
  grasa: 45,
  grasaConProteina: 70,
  azucar: 40,
  azucarConGrasa: 85,
} as const;
