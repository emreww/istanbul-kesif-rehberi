-- Yayın sırasından bağımsız: HEMEN çalıştırılabilir, tekrar çalıştırmak güvenlidir.
-- Üyenin kendi role / is_admin / is_banned / ban_reason alanını değiştirmesini,
-- RLS politikası izin verse bile engeller.
--   role, is_admin        -> yalnızca superadmin
--   is_banned, ban_reason -> admin ve üstü
-- SQL editörü, service_role ve kayıt sırasındaki sunucu işlemleri etkilenmez.
-- Rol çözümleme mantığı lib/admin/roles.ts içindeki resolveRole ile aynıdır.

create or replace function public.guard_profile_privileges()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller text;
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated') then
    return new;
  end if;

  select case
           when p.role is not null and p.role::text <> 'user' then p.role::text
           when p.is_admin then 'superadmin'
           else 'user'
         end
    into caller
    from public.profiles p
   where p.id = auth.uid();
  caller := coalesce(caller, 'user');

  if tg_op = 'INSERT' then
    if caller <> 'superadmin'
       and (coalesce(new.is_admin, false) or coalesce(new.role::text, 'user') <> 'user') then
      raise exception 'Rol alanları yalnızca süper yönetici tarafından atanabilir'
        using errcode = '42501';
    end if;
    return new;
  end if;

  if (new.role is distinct from old.role or new.is_admin is distinct from old.is_admin)
     and caller <> 'superadmin' then
    raise exception 'Rol alanları yalnızca süper yönetici tarafından değiştirilebilir'
      using errcode = '42501';
  end if;

  if (new.is_banned is distinct from old.is_banned or new.ban_reason is distinct from old.ban_reason)
     and caller not in ('admin', 'superadmin') then
    raise exception 'Yasak alanları yalnızca yönetici tarafından değiştirilebilir'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

revoke execute on function public.guard_profile_privileges() from public, anon, authenticated;

drop trigger if exists guard_profile_privileges on public.profiles;
create trigger guard_profile_privileges
  before insert or update on public.profiles
  for each row execute function public.guard_profile_privileges();

-- Kontrol: sıradan bir üye gibi kendini yönetici yapmayı dener.
-- Başarırsa hata verir ve her şey geri alınır; veri hiçbir durumda değişmez.
do $$
declare
  member uuid;
  changed int := 0;
begin
  select id into member from public.profiles
   where not coalesce(is_admin, false) and coalesce(role::text, 'user') = 'user'
   limit 1;
  if member is null then
    raise notice 'Denenecek sıradan üye yok, kontrol atlandı';
    return;
  end if;

  perform set_config('request.jwt.claims',
    json_build_object('sub', member, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', member::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  perform set_config('role', 'authenticated', true);

  begin
    update public.profiles set is_admin = true where id = member;
    get diagnostics changed = row_count;
  exception when insufficient_privilege then
    changed := 0;
  end;

  if changed > 0 then
    raise exception 'KİLİT ÇALIŞMIYOR: üye kendini yönetici yapabildi';
  end if;
  raise notice 'Tamam: üye kendi rolünü değiştiremiyor';
end;
$$;
