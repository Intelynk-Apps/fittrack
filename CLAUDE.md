# FitTrack — guía para Claude Code

App personal para registrar dieta, calorías aproximadas y ejercicio, día a día y por semana.

## Stack
Next.js 15 exportado como sitio estático (`output: "export"`) · TypeScript estricto · Tailwind CSS 4 · Supabase (Auth + Postgres con Row Level Security + Storage) · Open Food Facts · pdf.js · zod · vitest.
Se publica en GitHub Pages en `https://intelynk-apps.github.io/fittrack/` con `.github/workflows/deploy.yml` al integrar en `main`.

No hay servidor propio: el navegador habla directo con Supabase. El proyecto Supabase es `fittrack` (`gcnfzztoepgzlpjzgdzp`) en la organización **Intelynk-Apps**. **La seguridad depende de RLS**: toda tabla nueva lleva `user_id default auth.uid()`, RLS activado y políticas `user_id = (select auth.uid())`. La clave publicable de Supabase es pública por diseño; nunca uses ni subas la `service_role`.

## Cuentas
- Se entra con **nombre de usuario y contraseña**, sin correo. Cada nombre se guarda en Supabase Auth como `<nombre>@usuarios.fittrack.app`, un correo interno que no existe.
- Por eso en Supabase **"Confirm email" debe estar desactivado**, y no hay "olvidé mi contraseña": el usuario la cambia en Perfil → Cuenta, o un administrador la restablece desde el panel de Supabase.
- Nombres: 3 a 24 caracteres `a-z 0-9 . _ -`, en minúsculas (`usernameError`).

## Filosofía de producto
- **Zero-Friction Logging:** ningún registro diario debe tomar más de 10 segundos. Prefiere un toque (alimentos frecuentes, rutinas recientes, atajos de porción) a formularios largos.
- **Las calorías son estimaciones.** Prioriza velocidad sobre precisión de báscula.

## Reglas de negocio (no romper)
1. La semana va de **lunes 00:00 a domingo 23:59** (`weekRange` en `src/lib/domain/dates.ts`).
2. El límite de rupturas es **una recomendación** (1 por semana por defecto, configurable). El sistema **NUNCA bloquea** registrar una 2.ª, 3.ª… ruptura; solo cambia el estado visual: OK → AT_LIMIT → EXCEEDED.
3. Rupturas: cada comida o bebida con `isOffPlan` cuenta 1. Un día marcado como "Rota" sin entradas fuera de plan cuenta 1 (`rupturesForDay`).
4. Agregar una entrada fuera de plan marca el día como `BROKEN`; si se borra la última y el día estaba `BROKEN`, vuelve a `ON_TRACK` (`statusAfterOffPlanChange`).
5. El límite diario de kcal se edita en **Perfil → Objetivo diario** (se guarda solo, sin botón); al guardarlo se aplica desde hoy en adelante (los días pasados conservan su límite).
6. Rutinas de gimnasio: al registrar una sesión se precargan series, reps y kg de **la última vez** (`prefillFromLast`); el usuario solo sube reps o peso. Cada sesión guarda una copia por ejercicio en `workout_exercise_logs`, así el historial sobrevive aunque la rutina se edite o se borre.
7. Plan de dieta por día: al subir el PDF de dieta se extrae su texto con posiciones (`extractPdfText`) y `parseDietPlan` lo convierte en 7 días con comidas. Reconoce tablas (días en columnas o en filas), secciones por día ("Lunes", "Día 1", "Lunes a viernes") y menú único (se repite toda la semana). Es heurístico: el usuario corrige cada día en Perfil → Mi dieta (`source = 'manual'`). Un PDF escaneado no tiene texto y se avisa.
8. Estado de la dieta sin respuesta: un día sin `diet_status_confirmed` y en `ON_TRACK` se muestra sin opción marcada (`dietStatusAnswered` en `getDay`). Elegir el estado o que una comida fuera de plan lo cambie lo confirma. Los resúmenes no cambian.
9. Plan como lista: palomear una comida del plan la registra con sus kcal estimadas, con nombre `"<Comida>: <alimentos>"` (`planEntryName`); está palomeada si hay una comida del día que empieza con `"<Comida>:"` (`findPlanEntry`). Despalomear borra esa entrada.
10. Rutinas por día (opcional): `routines.weekdays` (0 = lunes … 6 = domingo, como `weekdayIndex`). En Hoy, `TodayRoutine` muestra la rutina que toca con sus ejercicios (valores de la última vez); «Hice otra rutina» permite elegir y registrar otra en su lugar. Una rutina está hecha ese día si hay un `workout_entries.routine_id` con su id.
11. Las fechas son `YYYY-MM-DD` en la zona horaria del dispositivo. Nunca uses `new Date()` para decidir el día: usa `today()` de `src/lib/clock.ts`.

## Estructura
```
supabase/migrations/        esquema SQL, RLS y trigger que crea ajustes + catálogo al registrarse
src/lib/domain/             lógica pura y testeada: fechas, rupturas, calorías, resúmenes,
                            food-facts (parseo de Open Food Facts), progress (progreso y precarga),
                            diet-plan (lectura del PDF de dieta por día)
src/lib/validation.ts       esquemas zod para toda entrada de formularios
src/lib/supabase.ts         cliente tipado (database.types.ts)
src/lib/data/queries.ts     lecturas (día, semana, mes, catálogo)
src/lib/data/mutations.ts   escrituras: validan con zod y devuelven ActionResult
src/lib/data/openfoodfacts.ts  búsqueda por nombre y código de barras
src/lib/data/routines.ts    rutinas de gimnasio, sesiones y progreso
src/lib/data/diet-plan.ts   leer, guardar y corregir el plan por día (tabla diet_plans)
src/lib/pdf-text.ts         carga de pdf.js y extracción de texto con posiciones
src/lib/data/documents.ts   PDFs de dieta y rutina en Storage (bucket privado `documents/<uid>/`)
src/lib/data/live.ts        useLiveQuery: recarga las vistas tras cada mutación
src/lib/username.ts         nombre de usuario ↔ correo interno (Supabase Auth exige correo)
src/components/auth/        AuthGate, login/registro por nombre, cambio de contraseña
src/components/food/        buscador de Open Food Facts
src/components/diet/        "Hoy te toca" y editor del plan por día
src/components/gym/         editor de rutinas, registro rápido con steppers, gráfica de progreso
src/components/documents/   subida y visor de PDF (pdf.js, sin abrir otra app)
src/components/views/       pantallas (client components que leen ?fecha=)
src/app/                    rutas: / (Hoy), /progreso (semana; ?vista=mes), /gym, /perfil (?seccion=…), /documento; /semana y /resumen redirigen a /progreso
```

## Kcal del plan de dieta
- `src/lib/domain/kcal-estimate.ts` estima las kcal de cada renglón del plan con la tabla local `food-table.ts` (valores aproximados de USDA FoodData Central y porciones caseras) y con los equivalentes del SMAE ("2 cereales", "1 AOA bajo en grasa").
- Lee cantidades entre paréntesis o en el texto (fracciones, palabras, g/ml/taza/cda/pieza…). Sin cantidad usa la porción típica y lo marca como aproximado (≈). Un platillo (`dish`) no suma además sus ingredientes.
- Para ampliar la tabla, agrega alimentos a `FOODS` con alias sin acentos y una prueba en `kcal-estimate.test.ts`.

## Open Food Facts
- Búsqueda por nombre: `search.openfoodfacts.org` (Search-a-licious), filtrando primero por México (`countries:"en:mexico"`) y completando con resultados globales. El buscador clásico `mx.openfoodfacts.org/cgi-bin/search.pl` ya no responde a apps, y `/api/v2/search` ignora el texto.
- Código de barras (8–14 dígitos): `mx.openfoodfacts.org/api/v2/product/{code}.json`.
- Son llamadas desde el navegador (CORS abierto), sin clave. Las kcal vienen por 100 g o 100 ml; si solo hay kJ se convierte (÷ 4.184).

## Diseño
- Concepto: grafito y oro antiguo, limpio y minimalista. Secciones abiertas separadas por una línea fina (sin recuadros ni sombras); un solo botón dorado por pantalla (`buttonClass`), el resto `secondaryButtonClass` o `ghostButtonClass`; el dorado es acento, no relleno. Texto secundario solo si aporta. Colores solo con los tokens semánticos de `src/app/globals.css` (`canvas`, `surface`, `sunken`, `line`, `ink`, `ink-soft`, `muted`, `faint`, `gold`, `gold-ink`, `gold-soft`, `good`, `warn`, `bad`, `chrome*`). No uses paletas de Tailwind (`emerald-500`, `slate-200`, etc.): no tendrían modo oscuro.
- Tema claro/oscuro con la clase `.dark` en `<html>` (`src/lib/theme.ts`). Preferencia en `localStorage` (`fittrack-theme`): claro, oscuro o sistema.
- Estilo de color: «Grafito y oro» (por defecto) o «Rosa» (paleta #541B3D–#F391BD, modo claro rosa pastel con texto ciruela; modo oscuro ciruela con letras blancas) con `data-accent="rosa"` en `<html>` (`fittrack-accent`). El rosa redefine los mismos tokens en `globals.css`, así que los componentes no cambian: usa siempre los tokens: `gold` es el acento de botones y `mark` el de indicadores (barras, gráficas, ícono activo, foco).
- Un script en `<head>` aplica tema y estilo antes de pintar para evitar el parpadeo.
- Tipografía: Nunito (redondeada y amistosa) para todo, autoalojada con fontsource; títulos en `font-extrabold`, cifras con la utilidad `numeral`.
- Navegación: 4 pestañas (Hoy, Progreso, Gym, Perfil). Hoy es corto: calorías, «¿Cómo vas con la dieta?», el plan como lista, lo de fuera del plan en una línea por comida y un solo botón «Registrar comida o ejercicio» que abre la hoja `RegisterSheet` (búsqueda única en frecuentes, plan y Open Food Facts; chips Comida | Ejercicio | A mano). Notas y objetivo de un solo día van en el menú «⋯». Perfil es un índice y cada fila abre `?seccion=`.
- Hojas: `Sheet` (`src/components/sheet.tsx`) usa `<dialog>` modal; los avisos (`Toaster`) son un popover para verse encima.
- Todo lo tocable mide al menos 44 × 44 px (`min-h-11`).
- Íconos de `lucide-react`; nada de emojis en la interfaz (los de los alimentos frecuentes son del usuario). Etiquetas en tipo oración, sin mayúsculas sostenidas ni separadores «·».
- Piezas compartidas en `src/components/ui.tsx` (`Card` con `tone="plaque"`, `Stat`, `buttonClass`, `choiceClass`…). Los textos `muted` pasan AA; `faint` solo para placeholders y decoración.

## Seguridad
- CSP por `<meta>` en producción (`src/app/layout.tsx`): si agregas un servicio externo, añade su origen a `connect-src`/`img-src`.
- Imágenes de terceros solo por `safeImageUrl` (https de `openfoodfacts.org`).
- Cambiar la contraseña exige la actual (se verifica con `signInWithPassword`).
- Las acciones de GitHub van fijadas por SHA y el deploy corre `npm audit --omit=dev --audit-level=high`.

## Convenciones
- La lógica de negocio va en `src/lib/domain` como funciones puras con prueba en `*.test.ts`. Las páginas y acciones solo orquestan.
- Toda escritura pasa por `src/lib/data/mutations.ts`: valida con zod y devuelve `{ ok, message | error }`; no lances errores para fallas de validación.
- Storage: cada archivo va bajo `<uid>/` y las políticas comparan `(storage.foldername(name))[1]` con el usuario.
- Cambios de esquema: nueva migración en `supabase/migrations/`, aplicarla al proyecto y regenerar `src/lib/database.types.ts`.
- Las rutas son estáticas: lee parámetros con `useSearchParams` dentro de `<Suspense>`; enlaces internos con barra final (`/progreso/?fecha=`).
- Textos de la interfaz en español (es-MX).

## Comandos
- `cp .env.example .env.local && npm run dev`
- Antes de entregar: `npm run lint && npm run typecheck && npm test && npm run build`
