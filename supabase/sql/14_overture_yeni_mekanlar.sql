-- 13'ten SONRA çalıştır. Sitede hiç olmayan Overture mekanlarını, seçilen ilçelerde yayına ekler.
-- Önce yalnızca Kadıköy; sonuç iyiyse aşağıdaki listeye ilçe ekleyip tekrar çalıştır.
-- 75 m içinde benzer adlı bir mekan varsa (gizli ya da reddedilmiş olsa bile) eklenmez.

begin;
set local lock_timeout = '10s';
set local statement_timeout = '5min';

create temp table _ilce (ad text primary key) on commit drop;
insert into _ilce values
  ('Kadıköy');
  -- ,('Beşiktaş'), ('Beyoğlu')   <- eklerken üst satırın sonundaki ; işaretini buraya taşı

create temp table _yer on commit drop as
select id, status, district, public.fold_tr(name) as ad,
       point(longitude::float8 * 0.7542, latitude::float8) as p
from public.places
where latitude is not null and longitude is not null;
create index on _yer using gist (p);
analyze _yer;

create temp table _ekle on commit drop as
select o.*, gen_random_uuid() as yeni_id, n.district
from (
  -- Overture'ın kendi içindeki aynı ad + aynı nokta tekrarları
  select distinct on (public.fold_tr(name), round(latitude::numeric, 3), round(longitude::numeric, 3)) *
  from public.places_overture
  where place_id is null
  order by public.fold_tr(name), round(latitude::numeric, 3), round(longitude::numeric, 3),
           confidence desc nulls last, overture_id
) o
cross join lateral (
  select y.district, y.p <-> point(o.longitude * 0.7542, o.latitude) as uzaklik
  from _yer y
  where y.status = 'approved' and y.district is not null
  order by y.p <-> point(o.longitude * 0.7542, o.latitude) limit 1
) n
where n.uzaklik < 0.009 -- yaklaşık 1 km
  and n.district in (select ad from _ilce)
  and not exists (
    select 1 from _yer y
    where y.p <@ circle(point(o.longitude * 0.7542, o.latitude), 0.000674)
      and extensions.similarity(public.fold_tr(o.name), y.ad) >= 0.4
  );

insert into public.places
  (id, name, category_id, district, address, latitude, longitude, phone, website, instagram, status)
select yeni_id, name, category_id, district,
       case when nullif(btrim(address), '') is not null
            then btrim(address) || case
              when position(public.fold_tr(district) in public.fold_tr(address)) > 0 then ''
              else ', ' || district || '/İstanbul' end
            else district || ', İstanbul' end,
       latitude, longitude, nullif(btrim(phone), ''), nullif(btrim(website), ''),
       nullif(btrim(instagram), ''), 'approved'
from _ekle;

update public.places_overture o set place_id = e.yeni_id, eklendi = true
from _ekle e where e.overture_id = o.overture_id;

commit;

select p.district, c.name as kategori, count(*) as eklenen
from public.places_overture o
join public.places p on p.id = o.place_id
left join public.categories c on c.id = p.category_id
where o.eklendi
group by 1, 2 order by 1, 3 desc;

-- Geri alma (kayıt silinmez, gizlenir):
-- update public.places set status = 'hidden'
--   where id in (select place_id from public.places_overture where eklendi);
