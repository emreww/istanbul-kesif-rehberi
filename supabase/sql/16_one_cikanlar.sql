-- Keşfet'in "Öne çıkanlar" sıralaması. Tek işlemdir, tekrar çalıştırmak güvenlidir.
-- Çalıştırılmadan önce site daha basit bir sıralamaya düşer; çalışınca kendiliğinden buna geçer.
-- Sıra: ORDER BY sube_sirasi, vitrin_puani DESC, id  (id sayesinde sayfalar arasında tekrar/atlama olmaz)
--  * vitrin_puani: simge mekan > fotoğraflı > yorumlu > bilgisi dolu. Satır değişince kendiliğinden güncellenir.
--  * sube_sirasi : aynı adlı mekanların kaçıncısı olduğu. 1. şubeler önce, 2. şubeler hepsinden sonra gelir.
--    Toplu veri ekledikten sonra yenile:  select public.sube_sirasini_yenile();

begin;
set local lock_timeout = '10s';
set local statement_timeout = '5min';

alter table public.places add column if not exists vitrin_puani int
  generated always as (
    -- lib/landmarks.ts ile aynı altı mekan
    case when id in (
      '72340f6a-eb1c-4176-a448-774f8306f883', 'ab96f9d0-f40b-42c9-87c4-cc6363b25a4f',
      'af5da1d6-03ae-40b0-8e75-15c106f11a79', 'af609a81-6dc7-4db8-82c8-36cfcb068b08',
      '691deefa-69ef-461c-b98f-3d858101a4e7', 'c2245c1c-7004-4b2c-9991-400886e92a0a'
    ) then 2000 else 0 end
    + case when coalesce(image_url, '') <> '' then 1000 else 0 end
    + case when coalesce(total_reviews, 0) > 0 then 500 else 0 end
    -- Bazı açıklamalar yalnızca bir site adresi; onlar sayılmaz
    + case when coalesce(description, '') <> '' and description !~* '^\s*https?://\S+\s*$' then 60 else 0 end
    + case when coalesce(working_hours, '') <> '' then 40 else 0 end
    + case when coalesce(website, '') <> '' then 30 else 0 end
    + case when coalesce(phone, '') <> '' then 25 else 0 end
    + case when coalesce(instagram, '') <> '' then 15 else 0 end
    + case when coalesce(address, '') <> '' then 10 else 0 end
  ) stored;

alter table public.places add column if not exists sube_sirasi int not null default 1;

create or replace function public.sube_sirasini_yenile()
returns void language sql security definer set search_path = '' as $$
  update public.places p
  set sube_sirasi = s.sira
  from (
    select id, row_number() over (partition by public.fold_tr(name) order by vitrin_puani desc, id) as sira
    from public.places
    where status = 'approved'
  ) s
  where s.id = p.id and p.sube_sirasi is distinct from s.sira;
$$;
revoke all on function public.sube_sirasini_yenile() from public, anon, authenticated;

select public.sube_sirasini_yenile();

create index if not exists places_one_cikan_idx
  on public.places (sube_sirasi, vitrin_puani desc, id) where status = 'approved';

commit;

notify pgrst, 'reload schema';

-- Kontrol: ilk 24 mekan; aynı ad iki kez görünmemeli
select name, district, vitrin_puani, sube_sirasi
from public.places
where status = 'approved' and category_id is not null
order by sube_sirasi, vitrin_puani desc, id
limit 24;
