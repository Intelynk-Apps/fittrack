-- Plan de dieta por día, leído del PDF del usuario (y corregible a mano).
create table public.diet_plans (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  plan jsonb not null check (jsonb_typeof(plan) = 'object' and jsonb_array_length(plan -> 'days') = 7),
  source text not null default 'pdf' check (source in ('pdf', 'manual')),
  updated_at timestamptz not null default now()
);

alter table public.diet_plans enable row level security;

create policy "own diet plan" on public.diet_plans
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.diet_plans from anon;
grant select, insert, update, delete on public.diet_plans to authenticated;
