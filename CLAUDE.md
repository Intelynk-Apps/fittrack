# FitTrack - Contexto de Desarrollo
- Stack: Next.js 15 (App Router), TypeScript estricto, Tailwind CSS, Prisma + SQLite.
- Filosofía UX: "Zero-Friction Logging". Ningún registro diario debe tomar más de 10 segundos.
- Reglas de Negocio:
  1. Una semana comprende de Lunes 00:00 a Domingo 23:59.
  2. El límite sugerido de rupturas ("off-plan") es 1 por semana, pero el sistema NUNCA bloquea el registro de una 2da o 3ra ruptura; solo cambia el estado visual a advertencia/excedido.
  3. Las calorías son estimaciones aproximadas; priorizar velocidad sobre precisión de báscula.
- Comandos útiles: `npx prisma db push`, `npm run dev`, `npx tsx prisma/seed.ts`.