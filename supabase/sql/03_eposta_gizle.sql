-- ÖNCE 02b_politika_duzeltme.sql çalışmış VE yeni kod canlıya çıkmış olmalı
-- (profil sayfası ve yönetici paneli select('*') kullanmamalı).
-- Tek işlem: ön kontrol takılırsa hiçbir şey değişmez.

begin;

-- RLS politikalarındaki alt sorgular da çağıranın sütun izinleriyle çalışır. Bir politika
-- anon için profiles.is_admin / role okuyorsa, izin kalkınca o tablo ziyaretçilere hata verir.
do $$
declare
  bad text;
begin
  select string_agg(format('%s.%s -> %s', schemaname, tablename, policyname), E'\n')
    into bad
    from pg_policies
   where concat_ws(' ', qual, with_check) ~* '\mprofiles\M'
     and (
       (roles && array['public', 'anon']::name[]
        and concat_ws(' ', qual, with_check) ~* '\.?\m(is_admin|role|is_banned|ban_reason|email)\M')
       or concat_ws(' ', qual, with_check) ~* '\mprofiles\.email\M'
     );
  if bad is not null then
    raise exception E'Önce bu politikalar düzeltilmeli, hiçbir şey değiştirilmedi:\n%', bad;
  end if;
end;
$$;

revoke select on public.profiles from public, anon, authenticated;

grant select (id, username, avatar_url, bio, total_reviews, total_photos,
  total_ratings, total_favorites, total_followers, total_following,
  instagram, twitter, tiktok, website, created_at)
  on public.profiles to anon;

grant select (id, username, avatar_url, bio, total_reviews, total_photos,
  total_ratings, total_favorites, total_followers, total_following,
  instagram, twitter, tiktok, website, created_at,
  is_admin, role, is_banned, ban_reason)
  on public.profiles to authenticated;

commit;

notify pgrst, 'reload schema';

-- Geri alma (sorun çıkarsa): grant select on public.profiles to anon, authenticated;
