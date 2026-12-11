-- 記帳資料表：每一列屬於一個登入帳號，只有本人能讀寫
create table if not exists public.spend (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  item text not null,
  amt integer not null check (amt > 0),
  d date not null,
  ts bigint not null,
  created_at timestamptz not null default now()
);
alter table public.spend enable row level security;
drop policy if exists "own rows" on public.spend;
create policy "own rows" on public.spend for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.spend to authenticated;
