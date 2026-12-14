begin;
create table public.garage_profiles (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 100),
  email_updates boolean not null default false,
  preference_changed_at timestamptz not null default now(),
  preference_version text not null default 'offset-lab-updates-v1'
);
alter table public.garage_profiles enable row level security;
revoke all on public.garage_profiles from public, anon, authenticated;
grant select on public.garage_profiles to authenticated;
grant insert (full_name, email_updates), update (full_name, email_updates)
  on public.garage_profiles to authenticated;
create policy garage_profile_read_own on public.garage_profiles for select to authenticated
  using (owner_id = (select auth.uid()));
create policy garage_profile_insert_own on public.garage_profiles for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy garage_profile_update_own on public.garage_profiles for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create function public.garage_record_email_preference() returns trigger
  language plpgsql security invoker set search_path = '' as $$
begin
  if new.email_updates is distinct from old.email_updates then
    new.preference_changed_at := now();
    new.preference_version := 'offset-lab-updates-v1';
  end if;
  return new;
end;
$$;
revoke all on function public.garage_record_email_preference() from public, anon, authenticated;
create trigger garage_email_preference_change before update on public.garage_profiles
  for each row execute function public.garage_record_email_preference();
create table public.garage_vehicles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  model_year smallint not null check (model_year between 1900 and 2100),
  make text not null check (char_length(btrim(make)) between 1 and 100),
  model text not null check (char_length(btrim(model)) between 1 and 100),
  trim text not null check (char_length(btrim(trim)) between 1 and 120),
  nickname text not null default '' check (char_length(nickname) <= 60),
  front text not null default '' check (char_length(front) <= 60),
  rear text not null default '' check (char_length(rear) <= 60),
  front_tire text not null default '' check (char_length(front_tire) <= 60),
  rear_tire text not null default '' check (char_length(rear_tire) <= 60)
);
create index garage_vehicles_owner_created_idx on public.garage_vehicles(owner_id, created_at desc);
alter table public.garage_vehicles enable row level security;
revoke all on public.garage_vehicles from public, anon, authenticated;
grant select, delete on public.garage_vehicles to authenticated;
grant insert (model_year, make, model, trim, nickname, front, rear, front_tire, rear_tire)
  on public.garage_vehicles to authenticated;
grant update (model_year, make, model, trim, nickname, front, rear, front_tire, rear_tire)
  on public.garage_vehicles to authenticated;
create policy garage_read_own on public.garage_vehicles for select to authenticated
  using (owner_id = (select auth.uid()));
create policy garage_insert_own on public.garage_vehicles for insert to authenticated
  with check (owner_id = (select auth.uid()) and exists (select 1 from public.garage_profiles where owner_id = (select auth.uid())));
create policy garage_update_own on public.garage_vehicles for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy garage_delete_own on public.garage_vehicles for delete to authenticated
  using (owner_id = (select auth.uid()));
commit;
