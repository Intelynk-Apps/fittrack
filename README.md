# FitTrack

Seguimiento rápido de **dieta, calorías aproximadas y ejercicio**, día a día y por semana.

- **Dieta del día:** marca con un toque si la cumpliste, fue parcial o la rompiste.
- **Rupturas:** indicador semanal (lunes a domingo) con límite recomendado de 1. Puedes registrar una 2.ª o 3.ª ruptura: nunca se bloquea, solo cambia el aviso a *excedido*.
- **Calorías:** alimentos frecuentes con calorías aproximadas (p. ej. *Famous Star con Queso de Carl's Jr. ~670 kcal*), atajos de porción (ligera, normal, abundante, excesiva) y totales por día, semana y mes.
- **Ejercicio:** rutina, duración, intensidad, detalles y calorías quemadas opcionales. Puedes repetir una rutina reciente con un toque.

## Empezar

Requiere Node 20 o superior.

```bash
npm install
cp .env.example .env
npm run setup      # crea la base SQLite y carga el catálogo de alimentos
npm run dev        # http://localhost:3000
```

Opcional: `npm run db:demo` agrega algunos días de ejemplo.

## Pantallas

| Ruta | Para qué |
|---|---|
| `/` | Registro del día: estado de dieta, calorías, alimentos con un toque, comidas, ejercicio y notas. Navega días con `‹ ›` |
| `/semana` | Semana de lunes a domingo: rupturas, calorías, balance contra el objetivo y ejercicio, día por día |
| `/resumen` | Mes: totales, adherencia y tabla por semana |
| `/alimentos` | Catálogo de alimentos frecuentes, objetivo de calorías y límite semanal de rupturas |

## Desarrollo

```bash
npm test           # pruebas de la lógica (vitest)
npm run lint
npm run typecheck
npm run build
```

La arquitectura y las reglas de negocio están en [`CLAUDE.md`](./CLAUDE.md).
