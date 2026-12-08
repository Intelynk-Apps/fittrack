# FitTrack

Seguimiento rápido de **dieta, calorías aproximadas y ejercicio**, día a día y por semana.

**App:** https://intelynk-apps.github.io/fittrack/

- **Cuenta propia:** entras con tu nombre de usuario y contraseña; tus datos se guardan en la nube y los ves en cualquier dispositivo. Nadie más puede verlos.
- **Dieta del día:** marca con un toque si la cumpliste, fue parcial o la rompiste.
- **Rupturas:** indicador semanal (lunes a domingo) con límite recomendado de 1. Puedes registrar una 2.ª o 3.ª ruptura: nunca se bloquea, solo cambia el aviso a *excedido*.
- **Calorías:** alimentos frecuentes con calorías aproximadas (p. ej. *Famous Star con Queso de Carl's Jr. ~670 kcal*), atajos de porción y totales por día, semana y mes.
- **Ejercicio:** rutina, duración, intensidad, detalles y calorías quemadas opcionales; repite una rutina reciente con un toque.

## Cómo funciona

Sitio estático (Next.js exportado) publicado en GitHub Pages. El login y los datos están en **Supabase**: Postgres con *Row Level Security*, así cada usuario solo puede leer y modificar sus propias filas. El esquema está en [`supabase/migrations`](./supabase/migrations).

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
