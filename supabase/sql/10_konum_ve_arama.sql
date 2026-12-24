-- 15 ve 16. maddeler: mesafeye göre sıralama (PostGIS) ve Türkçe karaktere duyarsız arama.
-- Tek işlemdir, tekrar çalıştırmak güvenlidir. Kod yayına çıkmadan önce çalışmalı.

begin;
set local lock_timeout = '10s';
set local statement_timeout = '2min';

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
create extension if not exists pg_trgm with schema extensions;

do $$
begin
  if exists (
    select 1 from pg_extension e join pg_namespace n on n.oid = e.extnamespace
    where e.extname in ('postgis', 'pg_trgm') and n.nspname <> 'extensions'
  ) then
    raise exception 'postgis/pg_trgm "extensions" dışında bir şemada kurulu, hiçbir şey değiştirilmedi';
  end if;
end;
$$;

-- Küçük harf + aksansız biçim. lib/search.ts içindeki foldTr ile aynı tabloyu kullanmalı.
create or replace function public.fold_tr(metin text)
returns text language sql immutable strict parallel safe as $$
  select lower(translate(metin,
    'İIıŞşĞğÜüÖöÇçÂâÎîÛûÉéÈèÊêÁáÀàÓóÔôÚúÑñ',
    'iiissgguuooccaaiiuueeeeeeaaaaoooouunn'));
$$;

alter table public.places add column if not exists arama text
  generated always as (
    public.fold_tr(coalesce(name, '') || ' ' || coalesce(district, '') || ' ' || coalesce(address, ''))
  ) stored;

create index if not exists places_arama_trgm_idx
  on public.places using gin (arama extensions.gin_trgm_ops);

create index if not exists places_konum_idx on public.places using gist (
  (extensions.st_setsrid(extensions.st_makepoint(longitude::float8, latitude::float8), 4326)::extensions.geography)
) where status = 'approved';

-- Yakındaki mekanlar, en yakından uzağa. RLS çağıranın yetkisiyle uygulanır.
create or replace function public.nearby_places(
  lat float8, lng float8,
  radius_km float8 default 5,       -- 0: sınırsız
  category int default null,
  excluded int[] default '{}',      -- category boşsa bu kategoriler ve kategorisizler gelmez
  price int default null,
  min_rating float8 default null,
  search text default null,
  sort_by text default 'distance',  -- 'distance' | 'rating'
  max_count int default 30
) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(s) order by s.sira), '[]'::jsonb)
  from (
    select c.*, row_number() over (
      order by case when sort_by = 'rating' then c.average_rating end desc nulls last, c.distance_km
    ) as sira
    from (
      select p.id, p.name, p.address, p.average_rating, p.total_reviews,
             p.latitude, p.longitude, p.price_range, p.category_id,
             extensions.st_distance(k.konum, h.hedef) / 1000 as distance_km
      from public.places p
      cross join lateral (
        select extensions.st_setsrid(extensions.st_makepoint(p.longitude::float8, p.latitude::float8), 4326)::extensions.geography as konum
      ) k
      cross join (
        select extensions.st_setsrid(extensions.st_makepoint(lng, lat), 4326)::extensions.geography as hedef
      ) h
      where p.status = 'approved'
        and p.latitude is not null and p.longitude is not null
        and (radius_km <= 0 or extensions.st_dwithin(k.konum, h.hedef, radius_km * 1000))
        and case when category is null then p.category_id <> all (excluded)
                 else p.category_id = category end
        and (price is null or p.price_range = price)
        and (min_rating is null or p.average_rating >= min_rating)
        and not exists (
          select 1 from unnest(string_to_array(public.fold_tr(coalesce(search, '')), ' ')) kelime
          where kelime <> '' and position(kelime in p.arama) = 0
        )
    ) c
    order by sira
    limit least(greatest(max_count, 1), 100)
  ) s;
$$;

-- Rota sayfası: bir kategorinin tüm mekanları tek yanıtta (API'nin 1.000 satır sınırına takılmaz)
create or replace function public.places_by_category(category int)
returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb)
  from (
    select p.id, p.name, p.address, p.district, p.latitude, p.longitude, p.average_rating, p.category_id
    from public.places p
    where p.status = 'approved' and p.category_id = category
      and p.latitude is not null and p.longitude is not null
    order by p.average_rating desc nulls last, p.id
    limit 6000
  ) s;
$$;

grant execute on function public.fold_tr(text) to anon, authenticated;
grant execute on function public.nearby_places(float8, float8, float8, int, int[], int, float8, text, text, int) to anon, authenticated;
grant execute on function public.places_by_category(int) to anon, authenticated;

commit;

notify pgrst, 'reload schema';

select
  (select string_agg(m ->> 'name', ', ') from jsonb_array_elements(
     public.nearby_places(41.0256, 28.9741, 1, max_count => 3)) m) as galata_en_yakin,
  jsonb_array_length(public.places_by_category(1)) as restoran,
  (select count(*) from public.places
    where status = 'approved' and arama like '%kiz%' and arama like '%kulesi%') as kiz_kulesi;
