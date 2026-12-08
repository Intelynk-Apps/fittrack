-- FitTrack: datos por usuario, protegidos con Row Level Security.
-- Aplicada al proyecto Supabase "fittrack" (gcnfzztoepgzlpjzgdzp) de la organización Intelynk-Apps.

create table public.settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  default_target_kcal integer not null default 2000 check (default_target_kcal between 500 and 10000),
  weekly_off_plan_limit integer not null default 1 check (weekly_off_plan_limit between 0 and 14)
);

create table public.daily_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  diet_status text not null default 'ON_TRACK' check (diet_status in ('ON_TRACK', 'PARTIAL', 'BROKEN')),
  target_kcal integer not null default 2000 check (target_kcal between 500 and 10000),
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

create table public.meal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  daily_log_id uuid not null references public.daily_logs (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in ('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK', 'DRINK')),
  calories integer not null check (calories between 0 and 10000),
  is_off_plan boolean not null default false,
  created_at timestamptz not null default now()
);
create index meal_entries_daily_log_id_idx on public.meal_entries (daily_log_id);
create index meal_entries_user_id_idx on public.meal_entries (user_id);

create table public.workout_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  daily_log_id uuid not null references public.daily_logs (id) on delete cascade,
  routine_name text not null check (char_length(routine_name) between 1 and 120),
  duration_minutes integer not null check (duration_minutes between 1 and 1440),
  intensity text not null default 'MODERATE' check (intensity in ('LOW', 'MODERATE', 'HIGH')),
  details text check (char_length(details) <= 1000),
  calories_burned integer check (calories_burned between 0 and 10000),
  created_at timestamptz not null default now()
);
create index workout_entries_daily_log_id_idx on public.workout_entries (daily_log_id);
create index workout_entries_user_id_idx on public.workout_entries (user_id);

create table public.food_presets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  calories integer not null check (calories between 0 and 10000),
  is_off_plan boolean not null default false,
  category text check (category in ('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK', 'DRINK')),
  icon text not null default '🍽️' check (char_length(icon) <= 8),
  unique (user_id, name)
);

-- updated_at automático
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger daily_logs_touch before update on public.daily_logs
  for each row execute function public.touch_updated_at();

-- Row Level Security: cada usuario solo ve y modifica lo suyo.
alter table public.settings enable row level security;
alter table public.daily_logs enable row level security;
alter table public.meal_entries enable row level security;
alter table public.workout_entries enable row level security;
alter table public.food_presets enable row level security;

create policy "own settings" on public.settings for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own daily logs" on public.daily_logs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own food presets" on public.food_presets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Las entradas solo pueden colgar de un día del mismo usuario.
create policy "own meal entries" on public.meal_entries for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.daily_logs d where d.id = daily_log_id and d.user_id = (select auth.uid()))
  );
create policy "own workout entries" on public.workout_entries for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.daily_logs d where d.id = daily_log_id and d.user_id = (select auth.uid()))
  );

-- Sin acceso anónimo.
revoke all on public.settings, public.daily_logs, public.meal_entries, public.workout_entries, public.food_presets from anon;

-- Al registrarse: ajustes por defecto y catálogo inicial (calorías aproximadas).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.settings (user_id) values (new.id) on conflict do nothing;
  insert into public.food_presets (user_id, name, calories, icon, category, is_off_plan) values
    (new.id, 'Huevos revueltos (3) con espinaca', 280, '🍳', 'BREAKFAST', false),
    (new.id, 'Avena con fruta', 350, '🥣', 'BREAKFAST', false),
    (new.id, 'Yogur griego natural', 150, '🥛', 'SNACK', false),
    (new.id, 'Batido de proteína', 200, '🥤', 'SNACK', false),
    (new.id, 'Manzana', 95, '🍎', 'SNACK', false),
    (new.id, 'Puñado de almendras (30 g)', 175, '🥜', 'SNACK', false),
    (new.id, 'Pechuga de pollo con verduras', 450, '🍗', null, false),
    (new.id, 'Ensalada con atún', 380, '🥗', null, false),
    (new.id, 'Arroz, frijoles y carne asada', 650, '🍛', 'LUNCH', false),
    (new.id, 'Café americano', 5, '☕', 'DRINK', false),
    (new.id, 'Famous Star con Queso (Carl''s Jr.)', 670, '🍔', null, true),
    (new.id, 'Western Bacon Cheeseburger (Carl''s Jr.)', 760, '🍔', null, true),
    (new.id, 'Papas medianas', 430, '🍟', null, true),
    (new.id, 'Pizza (2 rebanadas)', 560, '🍕', null, true),
    (new.id, 'Tacos al pastor (3)', 450, '🌮', null, true),
    (new.id, 'Refresco 600 ml', 250, '🥤', 'DRINK', true),
    (new.id, 'Cerveza 355 ml', 150, '🍺', 'DRINK', true),
    (new.id, 'Postre / pan dulce', 350, '🍰', 'SNACK', true)
  on conflict do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
