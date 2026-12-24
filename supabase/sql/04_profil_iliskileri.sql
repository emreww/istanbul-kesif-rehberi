-- reviews, review_replies, photos ve user_lists tablolarını profiles'a bağlar.
-- Uygulama bu kayıtları üye adıyla birlikte ister (profiles ( username, ... )); ilişki
-- olmadığı için API sorgunun tamamını reddediyordu (PGRST200).
-- on delete cascade: profil silinince üyenin bu içerikleri de silinir.
-- Tek işlemdir, tekrar çalıştırmak güvenlidir. Profili olmayan içerik varsa durur, veri silmez.

begin;

do $$
declare
  t text;
  n bigint;
begin
  foreach t in array array['reviews', 'review_replies', 'photos', 'user_lists'] loop
    execute format(
      'select count(*) from public.%I x where x.user_id is not null
         and not exists (select 1 from public.profiles p where p.id = x.user_id)', t) into n;
    if n > 0 then
      raise exception '% tablosunda profili olmayan % kayıt var, hiçbir şey değiştirilmedi', t, n;
    end if;

    execute format('alter table public.%I drop constraint if exists %I', t, t || '_user_id_profiles_fkey');
    execute format(
      'alter table public.%I add constraint %I foreign key (user_id)
         references public.profiles (id) on delete cascade', t, t || '_user_id_profiles_fkey');
    execute format('create index if not exists %I on public.%I (user_id)', t || '_user_id_idx', t);
  end loop;
end;
$$;

commit;

notify pgrst, 'reload schema';

-- iliski_sayisi 4, profilsiz_uye 0 olmalı. Profili olmayan üye içerik ekleyemez.
select
  (select count(*) from pg_constraint where conname like '%\_user\_id\_profiles\_fkey') as iliski_sayisi,
  (select count(*) from auth.users u
    where not exists (select 1 from public.profiles p where p.id = u.id)) as profilsiz_uye;
