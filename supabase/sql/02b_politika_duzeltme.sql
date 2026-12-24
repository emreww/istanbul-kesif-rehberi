-- 02_rol_kilidi.sql'den sonra çalıştır. Yayını beklemez; tek işlemdir, hata olursa hiçbiri uygulanmaz.

begin;

-- 1) Yönetici kontrolü içeren politikalar ziyaretçi (anon) için hiç değerlendirilmesin.
--    Ziyaretçinin uid()'i olmadığı için zaten hiçbir satır vermiyorlardı. Bu yapılmadan
--    03_eposta_gizle.sql çalışırsa mekan listesi ziyaretçilere "permission denied" verir.
alter policy "Admins can delete all places" on public.places to authenticated;
alter policy "Admins can view all places" on public.places to authenticated;
alter policy "Admins can update all places" on public.places to authenticated;
alter policy "Only owner or admin can update place" on public.places to authenticated;
alter policy "Users can view own requests" on public.ownership_requests to authenticated;
alter policy "Admins can update ownership requests" on public.ownership_requests to authenticated;
alter policy "Admins can delete reports" on public.reports to authenticated;
alter policy "Admins can view all reports" on public.reports to authenticated;
alter policy "Admins can update reports" on public.reports to authenticated;
alter policy "Admins can delete any review" on public.reviews to authenticated;
alter policy "Adminler rota ekleyip düzenleyebilir" on public.audio_tours to authenticated;
alter policy "Adminler durak ekleyip düzenleyebilir" on public.tour_stops to authenticated;

-- Yayınlanmamış turları yöneticiler yukarıdaki iki ALL politikasıyla görmeye devam eder.
alter policy "Yayındaki rotalar herkese açık" on public.audio_tours
  using (is_published = true);
alter policy "Yayındaki rotaların durakları herkese açık" on public.tour_stops
  using (exists (
    select 1 from public.audio_tours t
    where t.id = tour_stops.tour_id and t.is_published = true
  ));

-- 2) Üye kendi mekanını onaylayamasın, puanını ya da sahipliğini değiştiremesin.
create or replace function public.guard_place_moderation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- SQL editörü / service_role ve sayaçları güncelleyen iç tetikleyiciler serbest
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') or pg_trigger_depth() > 1 then
    return new;
  end if;

  if exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (p.is_admin = true or p.role::text in ('moderator', 'admin', 'superadmin'))
  ) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.is_verified := false;
    new.owner_id := null;
    new.average_rating := 0;
    new.total_ratings := 0;
    new.total_reviews := 0;
    new.total_photos := 0;
    return new;
  end if;

  if new.status is distinct from old.status
     or new.is_verified is distinct from old.is_verified
     or new.owner_id is distinct from old.owner_id
     or new.created_by is distinct from old.created_by
     or new.average_rating is distinct from old.average_rating
     or new.total_ratings is distinct from old.total_ratings
     or new.total_reviews is distinct from old.total_reviews
     or new.total_photos is distinct from old.total_photos then
    raise exception 'Onay, sahiplik ve puan alanlarını yalnızca yönetim değiştirebilir'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

revoke execute on function public.guard_place_moderation() from public, anon, authenticated;

drop trigger if exists guard_place_moderation on public.places;
create trigger guard_place_moderation
  before insert or update on public.places
  for each row execute function public.guard_place_moderation();

-- 3) Mesajlar: gevşek politika, karşılıklı takip şartını geçersiz kılıyordu.
drop policy if exists "Users can send messages" on public.messages;
--    Alıcı yalnızca "okundu" bilgisini değiştirebilsin, mesajın içeriğini değil.
revoke update on public.messages from public, anon, authenticated;
grant update (is_read) on public.messages to authenticated;

-- 4) Yasaklı üyenin profili kendisinden de gizleniyordu; uygulama yasağı bu yüzden göremiyor.
drop policy if exists "Kullanıcı kendi profilini görebilir" on public.profiles;
create policy "Kullanıcı kendi profilini görebilir" on public.profiles
  for select to authenticated using (auth.uid() = id);

commit;

-- Yetkili hesaplar: burada tanımadığın biri varsa rol açığı kullanılmış olabilir.
select id, username, role, is_admin, created_at
from public.profiles
where is_admin = true or coalesce(role, 'user') <> 'user'
order by created_at;
