-- 12'den ve CSV yüklendikten SONRA çalıştır. Tek işlemdir, tekrar çalıştırmak güvenlidir.
-- Overture kayıtlarını mevcut mekanlarla eşler (75 m içinde, ad benzerliği en az 0,6) ve
-- yalnızca BOŞ olan telefon, web sitesi, instagram ve adresi doldurur. Dolu alan değişmez.
-- Sahibi olan mekanlara dokunmaz. Eski değerler yedek.places_overture_oncesi tablosunda durur.

begin;
set local lock_timeout = '10s';
set local statement_timeout = '5min';

do $$
begin
  if not exists (select 1 from public.places_overture) then
    raise exception 'places_overture boş: önce CSV dosyasını yükle';
  end if;
end;
$$;

create temp table _yer on commit drop as
select id, public.fold_tr(name) as ad,
       -- boylam, İstanbul enleminde kısaldığı için ölçeklenir (07_ilceler.sql ile aynı)
       point(longitude::float8 * 0.7542, latitude::float8) as p
from public.places
where status = 'approved' and latitude is not null and longitude is not null;
create index on _yer using gist (p);
analyze _yer;

create temp table _aday on commit drop as
select o.overture_id, y.id as place_id,
       extensions.similarity(public.fold_tr(o.name), y.ad) as benzerlik,
       y.p <-> point(o.longitude * 0.7542, o.latitude) as uzaklik
from public.places_overture o
join _yer y on y.p <@ circle(point(o.longitude * 0.7542, o.latitude), 0.000674) -- 75 m
where o.place_id is null
  and extensions.similarity(public.fold_tr(o.name), y.ad) >= 0.6
  and not exists (select 1 from public.places_overture v where v.place_id = y.id);

-- Bire bir eşleme: iki taraf da birbirinin en iyi adayı olmalı
update public.places_overture o set place_id = e.place_id
from (
  select overture_id, place_id,
         row_number() over (partition by overture_id order by benzerlik desc, uzaklik, place_id) as a,
         row_number() over (partition by place_id order by benzerlik desc, uzaklik, overture_id) as b
  from _aday
) e
where e.overture_id = o.overture_id and e.a = 1 and e.b = 1;

create temp table _yeni on commit drop as
select p.id,
       nullif(btrim(o.phone), '') as phone,
       nullif(btrim(o.website), '') as website,
       nullif(btrim(o.instagram), '') as instagram,
       case when nullif(btrim(o.address), '') is not null
            then btrim(o.address) || case
              -- ilçe adreste zaten yazıyorsa tekrar ekleme
              when position(public.fold_tr(p.district) in public.fold_tr(o.address)) > 0 then ''
              else ', ' || p.district || '/İstanbul' end
       end as address
from public.places_overture o
join public.places p on p.id = o.place_id
where not o.eklendi and p.owner_id is null and p.status = 'approved';

-- Yalnızca gerçekten boşluğu doldurulacak mekanlar kalsın
delete from _yeni y using public.places p
where p.id = y.id
  and not coalesce(
    (nullif(btrim(p.phone), '') is null and y.phone is not null)
    or (nullif(btrim(p.website), '') is null and y.website is not null)
    or (nullif(btrim(p.instagram), '') is null and y.instagram is not null)
    or ((nullif(btrim(p.address), '') is null or p.address ~ '^İstanbul, .+ Mah\.$') and y.address is not null),
    false);

create schema if not exists yedek;
revoke all on schema yedek from public, anon, authenticated;
create table if not exists yedek.places_overture_oncesi (
  id uuid primary key, phone text, website text, instagram text, address text);
insert into yedek.places_overture_oncesi
  select p.id, p.phone, p.website, p.instagram, p.address
  from public.places p join _yeni using (id)
on conflict (id) do nothing;

update public.places p
set phone     = coalesce(nullif(btrim(p.phone), ''), y.phone),
    website   = coalesce(nullif(btrim(p.website), ''), y.website),
    instagram = coalesce(nullif(btrim(p.instagram), ''), y.instagram),
    address   = case when nullif(btrim(p.address), '') is null or p.address ~ '^İstanbul, .+ Mah\.$'
                     then coalesce(y.address, p.address) else p.address end
from _yeni y where y.id = p.id;

commit;

select
  (select count(*) from public.places_overture) as overture_kaydi,
  (select count(*) from public.places_overture where place_id is not null and not eklendi) as eslesen,
  (select count(*) from yedek.places_overture_oncesi) as tamamlanan_mekan,
  (select count(*) from public.places_overture where place_id is null) as sitede_olmayan;

-- Eşleşmeleri gözle kontrol için:
-- select p.name, o.name as overture, p.district, o.phone, o.website
--   from public.places_overture o join public.places p on p.id = o.place_id
--   where not o.eklendi order by random() limit 50;

-- Geri alma:
-- update public.places p set phone = y.phone, website = y.website, instagram = y.instagram, address = y.address
--   from yedek.places_overture_oncesi y where y.id = p.id;
