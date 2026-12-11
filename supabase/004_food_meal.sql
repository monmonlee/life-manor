-- 吃飯簿：每一餐一列（不存照片）。由吃飯簿透過 Supabase 連接器寫入，莊園只讀
drop table if exists public.food_day;
create table if not exists public.food_meal (
  id text primary key,
  user_id uuid not null references auth.users on delete cascade,
  d date not null,
  at timestamptz,
  items jsonb not null default '[]',
  kcal_low integer not null default 0,
  kcal_high integer not null default 0,
  protein integer not null default 0,
  starch integer not null default 0,
  fiber integer not null default 0,
  note text,
  updated_at timestamptz not null default now()
);
create index if not exists food_meal_d on public.food_meal (user_id, d);
alter table public.food_meal enable row level security;
drop policy if exists "own rows" on public.food_meal;
create policy "own rows" on public.food_meal for select to authenticated using (user_id = (select auth.uid()));
grant select on public.food_meal to authenticated;
grant select, insert, update, delete on public.food_meal to service_role;
select 'food_meal 建好了' as 結果;
