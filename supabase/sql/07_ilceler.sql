-- 13. madde: places.district alanını düzeltir. Tek işlemdir, tekrar çalıştırmak güvenlidir.
--  * OpenStreetMap kayıtları (district = 'İstanbul'): ilçe, adreslerinde yazıyor ("İstanbul, Beşiktaş Mah.").
--  * Diğer kayıtlar: ilçe, en yakın OpenStreetMap kaydından alınır. Mevcut değerler Boğaz
--    çevresinde hatalıydı (ör. Levent -> Üsküdar). 1 km içinde komşu yoksa eski değer kalır.
-- Eski değerler yedek.places_district tablosunda durur; bu şema API'ye açık değildir.

begin;
set local statement_timeout = '5min';

create schema if not exists yedek;
revoke all on schema yedek from public, anon, authenticated;
create table if not exists yedek.places_district as
  select id, district from public.places;

create temp table _osm on commit drop as
  select id,
         substring(address from '^İstanbul, (.+) Mah\.$') as ilce,
         -- boylam, İstanbul enleminde kısaldığı için ölçeklenir
         point(longitude::float8 * 0.7542, latitude::float8) as p
  from public.places
  where osm_id is not null and address ~ '^İstanbul, (.+) Mah\.$'
    and latitude is not null and longitude is not null;
create index on _osm using gist (p);
analyze _osm;

update public.places pl
set district = o.ilce
from _osm o
where o.id = pl.id and pl.district is distinct from o.ilce;

update public.places pl
set district = y.ilce
from (
  select l.id, n.ilce
  from (
    select id, point(longitude::float8 * 0.7542, latitude::float8) as p
    from public.places
    where osm_id is null and latitude is not null and longitude is not null
  ) l
  cross join lateral (
    select o.ilce, o.p <-> l.p as uzaklik from _osm o order by o.p <-> l.p limit 1
  ) n
  where n.uzaklik < 0.009 -- yaklaşık 1 km
) y
where y.id = pl.id and pl.district is distinct from y.ilce;

create index if not exists places_district_idx on public.places (district);

commit;

select
  (select count(*) from public.places where district = 'İstanbul') as ilcesiz_kalan,
  (select count(*) from public.places where district = 'Beşiktaş') as besiktas,
  (select count(*) from public.places p join yedek.places_district y using (id)
    where p.district is distinct from y.district) as degisen;

-- Geri alma:
-- update public.places p set district = y.district from yedek.places_district y where y.id = p.id;
