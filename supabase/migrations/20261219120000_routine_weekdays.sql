-- Días opcionales de cada rutina: 0 = lunes … 6 = domingo (como weekdayIndex).
alter table public.routines
  add column weekdays smallint[] not null default '{}'
  constraint routines_weekdays_valid check (weekdays <@ array[0,1,2,3,4,5,6]::smallint[] and cardinality(weekdays) <= 7);

comment on column public.routines.weekdays is
  'Días de la semana en que toca la rutina (0 = lunes … 6 = domingo). Vacío: sin día fijo.';
