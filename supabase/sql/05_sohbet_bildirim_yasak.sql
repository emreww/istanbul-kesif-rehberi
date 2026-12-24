-- 12. madde. Yayından önce ya da sonra çalışabilir, tekrar çalıştırmak güvenlidir.
-- Ana bölüm tek işlemdir. Realtime ve depolama bölümleri ayrı denenir; yetki yetmezse
-- diğerlerini bozmaz, sondaki tabloda "HATA" olarak görünür.

begin;

create temp table if not exists _sonuc (sira int, adim text, durum text) on commit preserve rows;
truncate _sonuc;

-- 1) Bildirimleri veritabanı yazar; üye başkasına serbest metin gönderemez.
create or replace function public.notify_new_message()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  sender text;
begin
  select username into sender from public.profiles where id = new.sender_id;
  insert into public.notifications (user_id, message, type, read)
  values (
    new.receiver_id,
    coalesce(sender, 'Bir kullanıcı') || ' sana yeni bir mesaj gönderdi: "'
      || left(new.content, 60) || case when length(new.content) > 60 then '...' else '' end || '"',
    'info', false);
  return new;
exception when others then
  raise warning 'Mesaj bildirimi eklenemedi: %', sqlerrm; -- bildirim hatası mesajı engellemesin
  return new;
end;
$$;

create or replace function public.notify_review_like()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  owner uuid;
  likes bigint;
  msg text;
begin
  select user_id into owner from public.reviews where id = new.review_id;
  if owner is null or owner = new.user_id then
    return new;
  end if;
  select count(*) into likes from public.review_likes where review_id = new.review_id;
  msg := 'Yorumunuz ' || likes || ' kişi tarafından beğenildi 👍';

  -- Aynı yorumun beğenileri tek bildirimde toplanır
  update public.notifications
     set message = msg, read = false, created_at = now()
   where user_id = owner and group_key = 'like-' || new.review_id;
  if not found then
    insert into public.notifications (user_id, message, type, read, group_key)
    values (owner, msg, 'success', false, 'like-' || new.review_id);
  end if;
  return new;
exception when others then
  raise warning 'Beğeni bildirimi eklenemedi: %', sqlerrm;
  return new;
end;
$$;

revoke execute on function public.notify_new_message() from public, anon, authenticated;
revoke execute on function public.notify_review_like() from public, anon, authenticated;

drop trigger if exists notify_new_message on public.messages;
create trigger notify_new_message after insert on public.messages
  for each row execute function public.notify_new_message();
drop trigger if exists notify_review_like on public.review_likes;
create trigger notify_review_like after insert on public.review_likes
  for each row execute function public.notify_review_like();

-- Üyenin yetkisiyle çalışıp bildirim yazan başka bir tetikleyici varsa (ör. takip bildirimi),
-- politika kaldırılınca o işlem hata verirdi. O durumda politikaya dokunulmaz, raporlanır.
do $$
declare
  risky text;
begin
  select string_agg(distinct p.proname, ', ') into risky
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prokind = 'f' and not p.prosecdef
     and p.prosrc ~* 'insert\s+into\s+(public\.)?"?notifications';
  if risky is null then
    drop policy if exists "Authenticated users insert notifications" on public.notifications;
    insert into _sonuc values (1, 'Sahte bildirim engeli', 'TAMAM');
  else
    insert into _sonuc values (1, 'Sahte bildirim engeli',
      'BEKLİYOR: security definer olmayan fonksiyonlar: ' || risky);
  end if;
end;
$$;

-- 2) Yasaklı üye veritabanı düzeyinde yazamaz. RESTRICTIVE: mevcut izinlere ek şarttır.
create or replace function public.current_user_is_banned()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and is_banned = true
  );
$$;
revoke execute on function public.current_user_is_banned() from public, anon;
grant execute on function public.current_user_is_banned() to authenticated;

do $$
declare
  t text;
begin
  foreach t in array array[
    'reviews', 'review_replies', 'review_photos', 'review_reply_photos', 'review_likes',
    'review_reply_likes', 'photos', 'places', 'messages', 'user_lists', 'user_list_items',
    'user_list_likes', 'user_follows', 'ownership_requests'
  ] loop
    execute format('drop policy if exists "Yasaklı üye ekleyemez" on public.%I', t);
    execute format('create policy "Yasaklı üye ekleyemez" on public.%I as restrictive
      for insert to authenticated with check (not (select public.current_user_is_banned()))', t);
  end loop;

  foreach t in array array['reviews', 'places', 'profiles', 'user_lists'] loop
    execute format('drop policy if exists "Yasaklı üye değiştiremez" on public.%I', t);
    execute format('create policy "Yasaklı üye değiştiremez" on public.%I as restrictive
      for update to authenticated using (not (select public.current_user_is_banned()))', t);
  end loop;
  insert into _sonuc values (2, 'Yasaklı üye engeli', 'TAMAM');
end;
$$;

-- 3) Yönetim başkasının fotoğrafını silebilsin (panelde "Medya" sekmesi: moderatör ve üstü)
drop policy if exists "Yönetim fotoğraf silebilir" on public.photos;
create policy "Yönetim fotoğraf silebilir" on public.photos
  for delete to authenticated using (exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and (p.is_admin = true or p.role in ('moderator', 'admin', 'superadmin'))
  ));
insert into _sonuc values (3, 'Yönetici fotoğraf silme', 'TAMAM');

commit;

-- 4) Sohbet: mesaj olayları RLS'ten geçerek canlı gelsin
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
  insert into _sonuc values (4, 'Canlı mesaj akışı', 'TAMAM');
exception when others then
  insert into _sonuc values (4, 'Canlı mesaj akışı', 'HATA: ' || sqlerrm);
end;
$$;

-- "Yazıyor..." kanalı: adı chat-<uuid>-<uuid>, yalnızca bu iki üye katılabilir
do $$
begin
  execute 'drop policy if exists "Sohbet kanalını iki taraf dinler" on realtime.messages';
  execute 'drop policy if exists "Sohbet kanalına iki taraf yazar" on realtime.messages';
  execute $p$
    create policy "Sohbet kanalını iki taraf dinler" on realtime.messages
      for select to authenticated using (
        realtime.messages.extension = 'broadcast'
        and (select realtime.topic()) ~ '^chat-[0-9a-f-]{36}-[0-9a-f-]{36}$'
        and (select auth.uid())::text in (
          substr((select realtime.topic()), 6, 36), substr((select realtime.topic()), 43, 36))
      )$p$;
  execute $p$
    create policy "Sohbet kanalına iki taraf yazar" on realtime.messages
      for insert to authenticated with check (
        realtime.messages.extension = 'broadcast'
        and (select realtime.topic()) ~ '^chat-[0-9a-f-]{36}-[0-9a-f-]{36}$'
        and (select auth.uid())::text in (
          substr((select realtime.topic()), 6, 36), substr((select realtime.topic()), 43, 36))
        and not (select public.current_user_is_banned())
      )$p$;
  insert into _sonuc values (5, 'Özel sohbet kanalı', 'TAMAM');
exception when others then
  insert into _sonuc values (5, 'Özel sohbet kanalı', 'HATA: ' || sqlerrm);
end;
$$;

-- 5) Dosya yükleme: yalnızca üyeler, yalnızca resim, yalnızca bu iki kova
do $$
declare
  kovalar text;
begin
  execute 'drop policy if exists "Üyeler resim yükleyebilir" on storage.objects';
  execute $p$
    create policy "Üyeler resim yükleyebilir" on storage.objects
      for insert to authenticated with check (
        lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'heic')
        and (
          bucket_id = 'photos'
          or (bucket_id = 'avatars' and name like (select auth.uid())::text || '-%')
        )
        and not (select public.current_user_is_banned())
      )$p$;
  select string_agg(format('%s (%s)', id, case when public then 'herkese açık' else 'ÖZEL' end), ', ')
    into kovalar from storage.buckets where id in ('photos', 'avatars');
  insert into _sonuc values (6, 'Fotoğraf yükleme izni',
    'TAMAM, kovalar: ' || coalesce(kovalar, 'YOK'));
exception when others then
  insert into _sonuc values (6, 'Fotoğraf yükleme izni', 'HATA: ' || sqlerrm);
end;
$$;

select adim, durum from _sonuc order by sira;
