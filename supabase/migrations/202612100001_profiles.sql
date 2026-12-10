begin;

-- Existing installations already use profiles.id as the corresponding auth user ID.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  major text,
  bio text
);

alter table public.profiles
  add column if not exists major text,
  add column if not exists bio text,
  add column if not exists availability text default '',
  add column if not exists skills text[] default '{}',
  add column if not exists wanted text[] default '{}';

alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select (id, name, major, bio, availability, skills, wanted),
  insert (id, name, major, bio, availability, skills, wanted),
  update (id, name, major, bio, availability, skills, wanted)
  on public.profiles to authenticated;

create policy skillswap_profiles_directory on public.profiles
  for select to authenticated using (true);
create policy skillswap_profiles_insert_self on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy skillswap_profiles_insert_boundary on public.profiles
  as restrictive for insert to authenticated with check ((select auth.uid()) = id);
create policy skillswap_profiles_update_self on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy skillswap_profiles_update_boundary on public.profiles
  as restrictive for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create function public.skillswap_seed_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is null then return new; end if;

  insert into public.profiles (id, name, major, bio)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'name'), ''), 'SkillSwap Student'), 100),
    left(coalesce(new.raw_user_meta_data ->> 'major', ''), 120),
    left(coalesce(new.raw_user_meta_data ->> 'bio', ''), 1000)
  ) on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.skillswap_seed_profile() from public, anon, authenticated;
create trigger skillswap_seed_profile after insert or update of email_confirmed_at on auth.users
  for each row execute function public.skillswap_seed_profile();

-- Preserve populated profiles and supply missing rows for confirmed existing accounts.
insert into public.profiles (id, name, major, bio)
select id,
  left(coalesce(nullif(btrim(raw_user_meta_data ->> 'name'), ''), 'SkillSwap Student'), 100),
  left(coalesce(raw_user_meta_data ->> 'major', ''), 120),
  left(coalesce(raw_user_meta_data ->> 'bio', ''), 1000)
from auth.users
where email_confirmed_at is not null
on conflict (id) do nothing;

commit;
