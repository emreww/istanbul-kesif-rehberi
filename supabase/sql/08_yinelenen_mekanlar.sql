-- 07_ilceler.sql'den SONRA çalıştır. Tek işlemdir; hiçbir kayıt silinmez.
-- Adı ve koordinatı aynı olan kayıtlardan kategorili (OpenStreetMap) olan kalır, eksik bilgileri
-- diğerlerinden tamamlanır, fazla kopyalar status = 'hidden' olur. Gebze (Kocaeli) kayıtları da gizlenir.
-- Favori, yorum, liste vb. tarafından kullanılan ya da bir üyeye ait kopyalara dokunulmaz.

begin;
set local statement_timeout = '5min';

do $$
declare
  c record;
begin
  if exists (select 1 from public.places where district = 'İstanbul' and osm_id is not null) then
    raise exception 'Önce 07_ilceler.sql çalıştırılmalı, hiçbir şey değiştirilmedi';
  end if;
  -- status üzerinde değer kısıtı varsa 'hidden' değerine izin ver
  for c in
    select conname from pg_constraint
    where conrelid = 'public.places'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) ~ '\mstatus\M'
      and pg_get_constraintdef(oid) !~ '''hidden'''
  loop
    execute format('alter table public.places drop constraint %I', c.conname);
    execute format('alter table public.places add constraint %I
      check (status in (''pending'', ''approved'', ''rejected'', ''hidden''))', c.conname);
  end loop;
end;
$$;

create temp table _eslesme on commit drop as
select id, kalan_id from (
  select id, osm_id,
         first_value(id) over w as kalan_id,
         first_value(osm_id) over w as kalan_osm
  from public.places
  where status = 'approved' and latitude is not null and longitude is not null
  window w as (partition by btrim(name), latitude, longitude
               order by (osm_id is null), (category_id is null), id)
) t
where id <> kalan_id and kalan_osm is not null;

-- Başka tabloların kullandığı kopyaları listeden çıkar
do $$
declare
  f record;
begin
  for f in
    select c.conrelid::regclass as tablo, a.attname as sutun
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    where c.contype = 'f' and c.confrelid = 'public.places'::regclass
      and array_length(c.conkey, 1) = 1
  loop
    execute format('delete from _eslesme e using %s t where t.%I = e.id', f.tablo, f.sutun);
  end loop;
end;
$$;
delete from _eslesme e using public.places p
where p.id = e.id and (p.created_by is not null or p.owner_id is not null);

create index on _eslesme (kalan_id);
create unique index on _eslesme (id);
analyze _eslesme;

create schema if not exists yedek;
revoke all on schema yedek from public, anon, authenticated;
create table if not exists yedek.places_birlestirme as
  select p.* from public.places p
  where p.district = 'Gebze'
     or p.id in (select id from _eslesme)
     or p.id in (select kalan_id from _eslesme);

-- Kalan kaydın eksiklerini kopyadan tamamla. OpenStreetMap adresleri yalnızca ilçe
-- içerdiğinden ("İstanbul, Kartal Mah.") sokak adresi varsa onun yerine geçer.
update public.places k
set address       = case
                      when k.address ~ '^İstanbul, .+ Mah\.$' and d.address is not null
                        then d.address || ', ' || k.district || '/İstanbul'
                      else coalesce(k.address, d.address)
                    end,
    description   = coalesce(nullif(btrim(k.description), ''), d.description),
    phone         = coalesce(nullif(btrim(k.phone), ''), d.phone),
    website       = coalesce(nullif(btrim(k.website), ''), d.website),
    instagram     = coalesce(nullif(btrim(k.instagram), ''), d.instagram),
    working_hours = coalesce(k.working_hours, d.working_hours),
    price_range   = coalesce(k.price_range, d.price_range),
    image_url     = coalesce(k.image_url, d.image_url)
from (
  select distinct on (e.kalan_id) e.kalan_id,
         nullif(btrim(p.address), '') as address, nullif(btrim(p.description), '') as description,
         nullif(btrim(p.phone), '') as phone, nullif(btrim(p.website), '') as website,
         nullif(btrim(p.instagram), '') as instagram, p.working_hours, p.price_range, p.image_url
  from _eslesme e join public.places p on p.id = e.id
  where p.osm_id is null
  order by e.kalan_id, (nullif(btrim(p.address), '') is null), p.id
) d
where d.kalan_id = k.id
  and (d.address is not null or d.description is not null or d.phone is not null
       or d.website is not null or d.instagram is not null or d.working_hours is not null
       or d.price_range is not null or d.image_url is not null);

update public.places p set status = 'hidden'
from _eslesme e where e.id = p.id;

update public.places set status = 'hidden'
where district = 'Gebze' and status = 'approved';

commit;

select
  (select count(*) from public.places where status = 'approved') as gorunen,
  (select count(*) from public.places where status = 'hidden') as gizlenen,
  (select count(*) from public.places where status = 'approved' and category_id is null) as kategorisiz_kalan;

-- Geri alma (yalnızca gizlemeyi):
-- update public.places p set status = y.status from yedek.places_birlestirme y where y.id = p.id;
-- Birleştirilen alanlar da dahil eski değerlerin tamamı yedek.places_birlestirme tablosundadır.
