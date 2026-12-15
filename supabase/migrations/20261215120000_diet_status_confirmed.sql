-- ¿El usuario contestó cómo le fue con la dieta ese día?
-- Sin respuesta, Hoy no marca ninguna opción (antes aparecía «Cumplida» por defecto).
-- Columna con default constante: en Postgres 11+ se agrega sin reescribir la tabla.
alter table public.daily_logs
  add column diet_status_confirmed boolean not null default false;

-- Los días ya registrados conservan lo que mostraban.
update public.daily_logs set diet_status_confirmed = true;

comment on column public.daily_logs.diet_status_confirmed is
  'true cuando el usuario eligió el estado o una comida fuera de plan lo cambió';
