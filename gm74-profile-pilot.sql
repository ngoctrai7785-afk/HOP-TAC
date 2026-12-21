-- GM74 pilot: only supervisor display name and territory. REVIEW / TEST ONLY.
-- Run in isolated staging database with gm71_members already present; not production.
begin;
create table public.gm74_supervisor_profiles (
  org text not null,
  account_code text not null check (account_code ~ '^SUP[0-9]{2,8}$'),
  name text not null check (length(btrim(name)) between 1 and 160),
  area text not null check (length(btrim(area)) between 1 and 200),
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  primary key (org, account_code)
);
alter table public.gm74_supervisor_profiles enable row level security;
revoke all on public.gm74_supervisor_profiles from public, anon, authenticated;
grant select, insert, update on public.gm74_supervisor_profiles to authenticated;
create policy gm74_read on public.gm74_supervisor_profiles for select to authenticated
using (exists (select 1 from public.gm71_members m where m.user_id=(select auth.uid()) and m.enabled and m.org=gm74_supervisor_profiles.org and (m.account_role='manager' or (m.account_role='supervisor' and m.account_code=gm74_supervisor_profiles.account_code))));
create policy gm74_insert on public.gm74_supervisor_profiles for insert to authenticated
with check (revision=1 and exists (select 1 from public.gm71_members m where m.user_id=(select auth.uid()) and m.enabled and m.org=gm74_supervisor_profiles.org and m.account_role='manager'));
create policy gm74_update on public.gm74_supervisor_profiles for update to authenticated
using (exists (select 1 from public.gm71_members m where m.user_id=(select auth.uid()) and m.enabled and m.org=gm74_supervisor_profiles.org and m.account_role='manager'))
with check (exists (select 1 from public.gm71_members m where m.user_id=(select auth.uid()) and m.enabled and m.org=gm74_supervisor_profiles.org and m.account_role='manager'));
create schema if not exists gm74_private;
revoke all on schema gm74_private from public, anon, authenticated;
create function gm74_private.profile_revision() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if tg_op='UPDATE' then
    if new.org is distinct from old.org or new.account_code is distinct from old.account_code or new.revision <> old.revision+1 then
      raise exception 'Invalid profile revision or identity' using errcode='23514';
    end if;
  end if;
  new.updated_at=clock_timestamp();
  return new;
end;
$$;
revoke all on function gm74_private.profile_revision() from public, anon, authenticated;
create trigger gm74_revision before insert or update on public.gm74_supervisor_profiles
for each row execute function gm74_private.profile_revision();
commit;
