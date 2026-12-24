-- SALT OKUMA. Çıktının tamamını paylaş; politikalar buna göre değerlendirilecek.

select schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname in ('public', 'storage', 'realtime')
order by schemaname, tablename, cmd;

-- RLS'i kapalı public tabloları
select c.relname as rls_kapali_tablo
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;
