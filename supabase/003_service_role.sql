-- 讓 Mac 上的 secret key（service_role）讀寫得到
grant select, insert, update, delete on public.spend, public.kv to service_role;
select 'service_role 可以用了' as 結果;
