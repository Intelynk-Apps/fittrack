# FitTrack — guía para Claude Code

App personal para registrar dieta, calorías aproximadas y ejercicio, día a día y por semana.

## Stack
Next.js 15 (App Router, Server Actions) · TypeScript estricto · Tailwind CSS 4 · Prisma 6 + SQLite · zod · vitest.

## Filosofía de producto
- **Zero-Friction Logging:** ningún registro diario debe tomar más de 10 segundos. Prefiere un toque (alimentos frecuentes, rutinas recientes, atajos de porción) a formularios largos.
- **Las calorías son estimaciones.** Prioriza velocidad sobre precisión de báscula.

## Reglas de negocio (no romper)
1. La semana va de **lunes 00:00 a domingo 23:59** (`weekRange` en `src/lib/domain/dates.ts`).
2. El límite de rupturas es **una recomendación** (1 por semana por defecto, configurable). El sistema **NUNCA bloquea** registrar una 2.ª, 3.ª… ruptura; solo cambia el estado visual: OK → AT_LIMIT → EXCEEDED.
3. Rupturas: cada comida o bebida con `isOffPlan` cuenta 1. Un día marcado como "Rota" sin entradas fuera de plan cuenta 1 (`rupturesForDay`).
4. Agregar una entrada fuera de plan marca el día como `BROKEN`; si se borra la última y el día estaba `BROKEN`, vuelve a `ON_TRACK` (`statusAfterOffPlanChange`).
5. Las fechas se guardan como texto `YYYY-MM-DD` en la zona `APP_TIMEZONE`. Nunca uses `new Date()` para decidir el día: usa `today()` de `src/lib/config.ts`.

## Estructura
```
prisma/schema.prisma        modelos (SQLite: los "enums" son String, validados en domain/constants.ts)
prisma/seed.ts              catálogo de alimentos frecuentes (+ --demo)
src/lib/domain/             lógica pura y testeada: fechas, rupturas, calorías, constantes
src/lib/validation.ts       esquemas zod para toda entrada de formularios
src/lib/config.ts           zona horaria, "hoy", lectura de ?fecha=
src/server/queries.ts       lecturas (día, semana, mes, catálogo) — solo servidor
src/server/actions/         server actions (mutaciones) — validan con zod y devuelven ActionResult
src/components/             UI; los componentes interactivos son "use client"
src/app/                    rutas: / (día), /semana, /resumen (mes), /alimentos (catálogo y ajustes)
```

## Convenciones
- La lógica de negocio va en `src/lib/domain` como funciones puras con prueba en `*.test.ts`. Las páginas y acciones solo orquestan.
- Toda mutación pasa por una server action que valida con zod y devuelve `{ ok, message | error }`; no lances errores para fallas de validación.
- Textos de la interfaz en español (es-MX).

## Comandos
- `npm run setup`: crea la base y carga el catálogo (`prisma db push` + seed)
- `npm run db:demo`: agrega días de ejemplo
- `npm run dev`
- Antes de entregar: `npm run lint && npm run typecheck && npm test && npm run build`
