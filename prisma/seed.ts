/**
 * Datos iniciales: ajustes y alimentos frecuentes con calorías aproximadas.
 * Idempotente: se puede ejecutar varias veces.
 *   npx tsx prisma/seed.ts          → solo catálogo
 *   npx tsx prisma/seed.ts --demo   → además, una semana de registros de ejemplo
 */
import { PrismaClient } from "@prisma/client";
import { addDays, todayIn } from "../src/lib/domain/dates";

const prisma = new PrismaClient();

// Valores aproximados por porción típica. Priorizar velocidad sobre precisión.
const PRESETS = [
  // Dentro del plan
  { name: "Huevos revueltos (3) con espinaca", calories: 280, icon: "🍳", category: "BREAKFAST" },
  { name: "Avena con fruta", calories: 350, icon: "🥣", category: "BREAKFAST" },
  { name: "Yogur griego natural", calories: 150, icon: "🥛", category: "SNACK" },
  { name: "Batido de proteína", calories: 200, icon: "🥤", category: "SNACK" },
  { name: "Manzana", calories: 95, icon: "🍎", category: "SNACK" },
  { name: "Puñado de almendras (30 g)", calories: 175, icon: "🥜", category: "SNACK" },
  { name: "Pechuga de pollo con verduras", calories: 450, icon: "🍗", category: null },
  { name: "Ensalada con atún", calories: 380, icon: "🥗", category: null },
  { name: "Arroz, frijoles y carne asada", calories: 650, icon: "🍛", category: "LUNCH" },
  { name: "Café americano", calories: 5, icon: "☕", category: "DRINK" },
  // Fuera del plan (cuentan como ruptura)
  { name: "Famous Star con Queso (Carl's Jr.)", calories: 670, icon: "🍔", category: null, isOffPlan: true },
  { name: "Western Bacon Cheeseburger (Carl's Jr.)", calories: 760, icon: "🍔", category: null, isOffPlan: true },
  { name: "Papas medianas", calories: 430, icon: "🍟", category: null, isOffPlan: true },
  { name: "Pizza (2 rebanadas)", calories: 560, icon: "🍕", category: null, isOffPlan: true },
  { name: "Tacos al pastor (3)", calories: 450, icon: "🌮", category: null, isOffPlan: true },
  { name: "Refresco 600 ml", calories: 250, icon: "🥤", category: "DRINK", isOffPlan: true },
  { name: "Cerveza 355 ml", calories: 150, icon: "🍺", category: "DRINK", isOffPlan: true },
  { name: "Postre / pan dulce", calories: 350, icon: "🍰", category: "SNACK", isOffPlan: true },
];

async function seedCatalog() {
  await prisma.settings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  for (const p of PRESETS) {
    const data = { calories: p.calories, icon: p.icon, category: p.category, isOffPlan: p.isOffPlan ?? false };
    await prisma.foodPreset.upsert({ where: { name: p.name }, update: data, create: { name: p.name, ...data } });
  }
  console.log(`✔ ${PRESETS.length} alimentos frecuentes`);
}

async function seedDemo() {
  const today = todayIn(process.env.APP_TIMEZONE || "America/Mexico_City");
  type Meal = [string, string, number, boolean?];
  type Workout = [string, number, string, string | null, number | null];
  const plan: Array<{ status: string; meals: Meal[]; workouts: Workout[] }> = [
    {
      status: "ON_TRACK",
      meals: [["Avena con fruta", "BREAKFAST", 350], ["Pechuga de pollo con verduras", "LUNCH", 450], ["Ensalada con atún", "DINNER", 380]],
      workouts: [["Push / Pecho y Tríceps", 60, "HIGH", "Press banca 4x8 70kg, fondos 3x12", 350]],
    },
    {
      status: "ON_TRACK",
      meals: [["Huevos revueltos (3) con espinaca", "BREAKFAST", 280], ["Arroz, frijoles y carne asada", "LUNCH", 650], ["Yogur griego natural", "SNACK", 150]],
      workouts: [["Cardio Zona 2", 40, "LOW", "Caminadora inclinada", 280]],
    },
    {
      status: "BROKEN",
      meals: [["Avena con fruta", "BREAKFAST", 350], ["Famous Star con Queso (Carl's Jr.)", "LUNCH", 670, true], ["Papas medianas", "LUNCH", 430, true]],
      workouts: [],
    },
    {
      status: "PARTIAL",
      meals: [["Batido de proteína", "BREAKFAST", 200], ["Pechuga de pollo con verduras", "LUNCH", 450], ["Cena ligera improvisada", "DINNER", 600]],
      workouts: [["Pull / Espalda y Bíceps", 55, "MODERATE", "Dominadas 4x6, remo 4x10", 300]],
    },
  ];
  for (let i = 0; i < plan.length; i++) {
    const date = addDays(today, -(plan.length - 1 - i) - 1);
    const day = plan[i];
    await prisma.dailyLog.deleteMany({ where: { date } });
    await prisma.dailyLog.create({
      data: {
        date,
        dietStatus: day.status,
        meals: { create: day.meals.map(([name, category, calories, isOffPlan]) => ({ name, category, calories, isOffPlan: isOffPlan ?? false })) },
        workouts: {
          create: day.workouts.map(([routineName, durationMinutes, intensity, details, caloriesBurned]) => ({
            routineName, durationMinutes, intensity, details, caloriesBurned,
          })),
        },
      },
    });
  }
  console.log(`✔ ${plan.length} días de ejemplo antes de ${today}`);
}

seedCatalog()
  .then(() => (process.argv.includes("--demo") ? seedDemo() : undefined))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
