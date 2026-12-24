-- 17. madde: ünlü yerlerin kategorisini düzeltir, aynı yerin fazla kopyalarını gizler.
-- Tek işlemdir, kayıt silinmez. Ad da eşleşmezse satır değişmez.

begin;

create schema if not exists yedek;
revoke all on schema yedek from public, anon, authenticated;
create table if not exists yedek.places_unlu_yerler (id uuid primary key, category_id int, status text);

create temp table _kategori (id uuid, ad text, kategori int) on commit drop;
insert into _kategori values
  ('af5da1d6-03ae-40b0-8e75-15c106f11a79', 'Kız Kulesi', 6),
  ('72340f6a-eb1c-4176-a448-774f8306f883', 'Galata Kulesi', 6),
  ('c59c2c04-afba-4fc4-8070-86b55e85e442', 'Rumeli Hisarı', 6),
  ('62ca127c-d721-4977-ba34-22c825545e37', 'Anadolu Hisarı', 6),
  ('61800f84-d9e0-4aa8-9f3c-3854657b8dee', 'Sirkeci Garı', 6),
  ('b1c02f7e-d466-4d4c-91c7-5749a6f63be2', 'Bozdoğan Su Kemeri', 6),
  ('a2574113-db8a-42e7-bdd9-f0d250384eba', 'Yedikule hisarı', 6),
  ('153277d1-d3f8-42e5-8ec4-f95e201bc800', 'Kapalı Çarşı', 25),
  ('92fe6f3c-d811-4973-8c7f-53f144cd95d4', 'Mısır Çarşısı', 25),
  ('471eb58a-2a9e-40ed-9bc5-9e991786c5e7', 'Sultanahmet Meydanı', 25),
  ('e99c2407-389c-46d8-a558-3d7207d19fa0', 'Taksim Meydanı', 25),
  ('d46461db-ac9a-4947-b9d5-fa1a4ac33531', 'Miniatürk', 25),
  ('20dda2eb-b84a-4c43-91a9-647185e40929', 'İstanbul Akvaryum', 25),
  ('5cfc6e9e-946c-438a-bbd9-546d86ac56be', 'Örme Dikilitaş', 30),
  ('1a2b37d5-6e7f-4f21-abde-c67c7421cef0', 'Çemberlitaş Sütunu', 30),
  ('845e31d8-2a84-41a4-98df-0d1d960bebae', 'Atatürk Arboretumu', 4),
  ('ece11fd4-e01f-4b0e-b349-db75828d7c20', 'Anadolu Hisarı Namazgah', 136),
  ('ab96f9d0-f40b-42c9-87c4-cc6363b25a4f', 'Ayasofya', 6);

create temp table _gizle (id uuid, ad text) on commit drop;
insert into _gizle values
  ('2859ce29-3573-4e3f-a4ca-48faa95bbd74', 'Kız Kulesi'),
  ('696c0c7d-da57-4fe8-9c2d-819abc1a6b3a', 'Kız Kulesi'),
  ('c9d3ab3f-98e2-4e60-88c7-40c80d9d50d9', 'Rumeli Hisarı'),
  ('6c4db40d-ffbb-4c62-92a6-8543eb0addad', 'Kapali Carsi'),
  ('db960719-63dc-4117-b4aa-ee2afda38231', 'Sultanahmet Camii'),
  ('9ec315f9-78e9-46ce-b9d9-db83bb83007a', 'Atatürk Arboretumu'),
  ('b2b50fe9-dd61-42a8-a65d-681a964e0386', 'Topkapı Sarayı');

insert into yedek.places_unlu_yerler
  select id, category_id, status from public.places
  where id in (select id from _kategori union select id from _gizle)
on conflict (id) do nothing;

update public.places p set category_id = k.kategori
from _kategori k where k.id = p.id and k.ad = p.name;

update public.places p set status = 'hidden'
from _gizle g where g.id = p.id and g.ad = p.name and p.total_reviews = 0;

commit;

select
  (select count(*) from public.places p join yedek.places_unlu_yerler y using (id)
    where p.category_id is distinct from y.category_id) as kategorisi_duzelen,
  (select count(*) from public.places p join yedek.places_unlu_yerler y using (id)
    where p.status = 'hidden' and y.status <> 'hidden') as gizlenen;

-- Geri alma:
-- update public.places p set category_id = y.category_id, status = y.status
--   from yedek.places_unlu_yerler y where y.id = p.id;
