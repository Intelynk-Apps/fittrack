-- FitTrack: rutinas de gimnasio, progreso por ejercicio y PDFs de dieta/rutina.

-- Rutinas con sus ejercicios (plantilla con valores iniciales).
create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table public.routine_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  routine_id uuid not null references public.routines (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  position integer not null default 0,
  sets integer not null default 3 check (sets between 1 and 20),
  reps integer not null default 10 check (reps between 1 and 100),
  weight_kg numeric(6, 2) not null default 0 check (weight_kg between 0 and 1000),
  created_at timestamptz not null default now()
);
create index routine_exercises_routine_id_idx on public.routine_exercises (routine_id, position);
create index routine_exercises_user_id_idx on public.routine_exercises (user_id);

-- Una sesión de ejercicio puede venir de una rutina.
alter table public.workout_entries
  add column routine_id uuid references public.routines (id) on delete set null;
create index workout_entries_routine_id_idx on public.workout_entries (routine_id);

-- Lo que realmente se hizo en cada ejercicio de una sesión (para medir progreso).
create table public.workout_exercise_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  workout_entry_id uuid not null references public.workout_entries (id) on delete cascade,
  routine_exercise_id uuid references public.routine_exercises (id) on delete set null,
  exercise_name text not null check (char_length(exercise_name) between 1 and 80),
  position integer not null default 0,
  sets integer not null check (sets between 1 and 20),
  reps integer not null check (reps between 1 and 100),
  weight_kg numeric(6, 2) not null default 0 check (weight_kg between 0 and 1000),
  created_at timestamptz not null default now()
);
create index workout_exercise_logs_entry_idx on public.workout_exercise_logs (workout_entry_id);
create index workout_exercise_logs_exercise_idx on public.workout_exercise_logs (routine_exercise_id);
create index workout_exercise_logs_user_idx on public.workout_exercise_logs (user_id, created_at);

alter table public.routines enable row level security;
alter table public.routine_exercises enable row level security;
alter table public.workout_exercise_logs enable row level security;

create policy "own routines" on public.routines for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own routine exercises" on public.routine_exercises for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid()))
  );

create policy "own exercise logs" on public.workout_exercise_logs for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.workout_entries w where w.id = workout_entry_id and w.user_id = (select auth.uid()))
    and (
      routine_exercise_id is null
      or exists (select 1 from public.routine_exercises e where e.id = routine_exercise_id and e.user_id = (select auth.uid()))
    )
  );

-- La sesión solo puede apuntar a una rutina propia.
drop policy "own workout entries" on public.workout_entries;
create policy "own workout entries" on public.workout_entries for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.daily_logs d where d.id = daily_log_id and d.user_id = (select auth.uid()))
    and (
      routine_id is null
      or exists (select 1 from public.routines r where r.id = routine_id and r.user_id = (select auth.uid()))
    )
  );

revoke all on public.routines, public.routine_exercises, public.workout_exercise_logs from anon;

-- PDFs privados: documents/<user_id>/dieta.pdf y documents/<user_id>/rutina.pdf
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 10485760, array['application/pdf'])
on conflict (id) do nothing;

create policy "own documents read" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own documents insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own documents update" on storage.objects for update to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own documents delete" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
