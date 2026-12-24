-- Uygulamanın kullandığı 'photos' ve 'avatars' kovalarını oluşturur (yükleme izni 05'te).
-- Herkes görüntüleyebilir; yalnızca resim kabul edilir. Tekrar çalıştırmak güvenlidir.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('photos',  'photos',  true, 10485760, array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic']),
  ('avatars', 'avatars', true,  5242880, array['image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

select id, public, file_size_limit / 1048576 as mb from storage.buckets where id in ('photos', 'avatars');
