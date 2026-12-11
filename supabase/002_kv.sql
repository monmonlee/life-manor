-- 晨釣、水果籃的鏡像：一個 key 一列，內容原封不動存成文字
create table if not exists public.kv (
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  app text not null,
  key text not null,
  value text not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, app, key)
);
alter table public.kv enable row level security;
drop policy if exists "own rows" on public.kv;
create policy "own rows" on public.kv for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant select, insert, update, delete on public.kv to authenticated;
select 'kv 建好了' as 結果;
