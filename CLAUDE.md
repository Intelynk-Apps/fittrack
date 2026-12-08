# FitTrack — guía para Claude Code

App personal para registrar dieta, calorías aproximadas y ejercicio, día a día y por semana.

## Stack
Next.js 15 exportado como sitio estático (`output: "export"`) · TypeScript estricto · Tailwind CSS 4 · Supabase (Auth + Postgres con Row Level Security) · zod · vitest.
Se publica en GitHub Pages en `https://intelynk-apps.github.io/fittrack/` con `.github/workflows/deploy.yml` al integrar en `main`.

No hay servidor propio: el navegador habla directo con Supabase. El proyecto Supabase es `fittrack` (`gcnfzztoepgzlpjzgdzp`) en la organización **Intelynk-Apps**. **La seguridad depende de RLS**: toda tabla nueva lleva `user_id default auth.uid()`, RLS activado y políticas `user_id = (select auth.uid())`. La clave publicable de Supabase es pública por diseño; nunca uses ni subas la `service_role`.

## Cuentas
- Se entra con **nombre de usuario y contraseña**, sin correo. Cada nombre se guarda en Supabase Auth como `<nombre>@usuarios.fittrack.app`, un correo interno que no existe.
- Por eso en Supabase **"Confirm email" debe estar desactivado**, y no hay "olvidé mi contraseña": el usuario la cambia en Alimentos → Cuenta, o un administrador la restablece desde el panel de Supabase.
- Nombres: 3 a 24 caracteres `a-z 0-9 . _ -`, en minúsculas (`usernameError`).

## Filosofía de producto
- **Zero-Friction Logging:** ningún registro diario debe tomar más de 10 segundos. Prefiere un toque (alimentos frecuentes, rutinas recientes, atajos de porción) a formularios largos.
- **Las calorías son estimaciones.** Prioriza velocidad sobre precisión de báscula.

## Reglas de negocio (no romper)
1. La semana va de **lunes 00:00 a domingo 23:59** (`weekRange` en `src/lib/domain/dates.ts`).
2. El límite de rupturas es **una recomendación** (1 por semana por defecto, configurable). El sistema **NUNCA bloquea** registrar una 2.ª, 3.ª… ruptura; solo cambia el estado visual: OK → AT_LIMIT → EXCEEDED.
3. Rupturas: cada comida o bebida con `isOffPlan` cuenta 1. Un día marcado como "Rota" sin entradas fuera de plan cuenta 1 (`rupturesForDay`).
4. Agregar una entrada fuera de plan marca el día como `BROKEN`; si se borra la última y el día estaba `BROKEN`, vuelve a `ON_TRACK` (`statusAfterOffPlanChange`).
5. Las fechas son `YYYY-MM-DD` en la zona horaria del dispositivo. Nunca uses `new Date()` para decidir el día: usa `today()` de `src/lib/clock.ts`.

## Estructura
```
supabase/migrations/        esquema SQL, RLS y trigger que crea ajustes + catálogo al registrarse
src/lib/domain/             lógica pura y testeada: fechas, rupturas, calorías, resúmenes
src/lib/validation.ts       esquemas zod para toda entrada de formularios
src/lib/supabase.ts         cliente tipado (database.types.ts)
src/lib/data/queries.ts     lecturas (día, semana, mes, catálogo)
src/lib/data/mutations.ts   escrituras: validan con zod y devuelven ActionResult
src/lib/data/live.ts        useLiveQuery: recarga las vistas tras cada mutación
src/lib/username.ts         nombre de usuario ↔ correo interno (Supabase Auth exige correo)
src/components/auth/        AuthGate, login/registro por nombre, cambio de contraseña
src/components/views/       pantallas (client components que leen ?fecha=)
src/app/                    rutas: / (día), /semana, /resumen (mes), /alimentos
```

## Convenciones
- La lógica de negocio va en `src/lib/domain` como funciones puras con prueba en `*.test.ts`. Las páginas y acciones solo orquestan.
- Toda escritura pasa por `src/lib/data/mutations.ts`: valida con zod y devuelve `{ ok, message | error }`; no lances errores para fallas de validación.
- Cambios de esquema: nueva migración en `supabase/migrations/`, aplicarla al proyecto y regenerar `src/lib/database.types.ts`.
- Las rutas son estáticas: lee parámetros con `useSearchParams` dentro de `<Suspense>`; enlaces internos con barra final (`/semana/?fecha=`).
- Textos de la interfaz en español (es-MX).

## Comandos
- `cp .env.example .env.local && npm run dev`
- Antes de entregar: `npm run lint && npm run typecheck && npm test && npm run build`
