-- Overture kayıtlarının bekleme tablosu. places tablosuna dokunmaz, tekrar çalıştırmak güvenlidir.
-- Sonraki adım: Table Editor > places_overture > Insert > Import data from CSV
--   dosya: scripts/overture/veri/places_overture.csv

create table if not exists public.places_overture (
  overture_id text primary key,
  name text not null,
  latitude float8 not null,
  longitude float8 not null,
  category_id int not null references public.categories (id),
  overture_category text,
  confidence real,
  address text,
  phone text,
  website text,
  instagram text,
  sources text,
  place_id uuid references public.places (id) on delete set null,
  eklendi boolean not null default false -- true: places kaydı bu veriden oluşturuldu
);

-- Politika yok: tabloya yalnızca SQL editörü ve service_role erişir.
alter table public.places_overture enable row level security;
revoke all on public.places_overture from anon, authenticated;
