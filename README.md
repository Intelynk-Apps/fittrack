# FitTrack

Seguimiento rápido de **dieta, calorías aproximadas y ejercicio**, día a día y por semana.

**App:** https://intelynk-apps.github.io/fittrack/

- **Cuenta propia:** entras con tu nombre de usuario y contraseña; tus datos se guardan en la nube y los ves en cualquier dispositivo. Nadie más puede verlos.
- **Hoy, en una pantalla:** tus calorías, «¿Cómo vas con la dieta?» (sin respuesta hasta que la elijas), tu plan como lista para palomear y un solo botón «Registrar comida o ejercicio» que busca a la vez en tus frecuentes, tu plan y Open Food Facts.
- **Rupturas:** indicador semanal (lunes a domingo) con límite recomendado de 1. Puedes registrar una 2.ª o 3.ª ruptura: nunca se bloquea, solo cambia el aviso a *excedido*.
- **Calorías reales de productos:** busca por nombre o código de barras en [Open Food Facts](https://mx.openfoodfacts.org) (prioriza productos de México) y la app calcula las kcal de tu porción.
- **Calorías:** alimentos frecuentes con calorías aproximadas (p. ej. *Famous Star con Queso de Carl's Jr. ~670 kcal*), atajos de porción y totales por día, semana y mes.
- **Gimnasio:** crea tus rutinas (ejercicios, series, reps y kg). Al registrar una sesión eliges la rutina con un toque y se llenan los valores de la última vez; solo subes reps o peso con − / +. La pestaña Gym muestra tu progreso por ejercicio.
- **Rutina del día:** asigna días a cada rutina (opcional) y en Hoy ves la que te toca con sus ejercicios. Si hiciste otra, eliges «Hice otra rutina» y registras esa en su lugar.
- **Otro ejercicio:** cardio, deporte o clases con duración, intensidad, detalles y calorías quemadas opcionales.
- **Tu dieta, día por día:** sube el PDF de tu nutriólogo (Perfil) y la app lo lee: en Hoy ves lo que te toca ese día. Entiende tablas semanales, secciones por día y menús únicos; puedes corregir cualquier día a mano. La app calcula las kcal aproximadas de cada comida del plan (entiende cantidades caseras y equivalentes del SMAE) y la registras al palomearla.
- **Tus PDFs:** el de tu dieta y el de tu rutina (Gym) se ven dentro de la app. Son privados.
- **Progreso:** semana y mes en una sola pestaña.
- **Perfil:** un índice corto (objetivo diario, rupturas por semana, mi dieta, alimentos frecuentes, apariencia, contraseña). Los ajustes se guardan solos.
- **Estilo y tema:** elige entre grafito y oro o rosa (pastel en modo claro, ciruela con letras blancas en oscuro), en modo claro, oscuro o el del sistema (Perfil → Apariencia; el botón del encabezado alterna claro y oscuro).

## Cómo funciona

Sitio estático (Next.js exportado) publicado en GitHub Pages. El login, los datos y los PDFs están en **Supabase**: Postgres y Storage con *Row Level Security*, así cada usuario solo puede leer y modificar lo suyo. Datos de alimentos: Open Food Facts (licencia ODbL). El esquema está en [`supabase/migrations`](./supabase/migrations).

Cada integración en `main` ejecuta lint, tipos, pruebas y build, y publica en Pages ([`deploy.yml`](./.github/workflows/deploy.yml)).

## Desarrollo local

Requiere Node 20 o superior.

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

```bash
npm test           # pruebas de la lógica (vitest)
npm run lint
npm run typecheck
npm run build      # genera el sitio estático en out/
```

La arquitectura y las reglas de negocio están en [`CLAUDE.md`](./CLAUDE.md).
