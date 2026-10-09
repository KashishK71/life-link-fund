create type public.app_role as enum ('admin', 'user');
create type public.request_status as enum ('pending', 'approved', 'rejected', 'fulfilled');
create type public.organ_listing_kind as enum ('donate', 'request');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  city text,
  blood_group text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (auth.uid() = id);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid() = id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles read" on public.user_roles for select to authenticated using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "admins read profiles" on public.profiles for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create table public.organ_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  kind organ_listing_kind not null,
  organ text not null,
  blood_group text not null,
  city text not null,
  hospital text,
  urgency text not null default 'normal',
  details text,
  status request_status not null default 'pending',
  created_at timestamptz not null default now()
);
grant select on public.organ_listings to anon;
grant select, insert, update, delete on public.organ_listings to authenticated;
grant all on public.organ_listings to service_role;
alter table public.organ_listings enable row level security;
create policy "public approved organ" on public.organ_listings for select to anon, authenticated using (status in ('approved','fulfilled'));
create policy "own organ read" on public.organ_listings for select to authenticated using (auth.uid() = user_id);
create policy "admin organ read" on public.organ_listings for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "own organ insert" on public.organ_listings for insert to authenticated with check (auth.uid() = user_id and status = 'pending');
create policy "own organ delete" on public.organ_listings for delete to authenticated using (auth.uid() = user_id);
create policy "admin organ update" on public.organ_listings for update to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.financial_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  title text not null,
  patient_name text not null,
  amount_needed numeric(12,2) not null check (amount_needed > 0),
  category text not null,
  hospital text,
  city text not null,
  story text not null,
  status request_status not null default 'pending',
  created_at timestamptz not null default now()
);
grant select on public.financial_requests to anon;
grant select, insert, update, delete on public.financial_requests to authenticated;
grant all on public.financial_requests to service_role;
alter table public.financial_requests enable row level security;
create policy "public approved fin" on public.financial_requests for select to anon, authenticated using (status in ('approved','fulfilled'));
create policy "own fin read" on public.financial_requests for select to authenticated using (auth.uid() = user_id);
create policy "admin fin read" on public.financial_requests for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "own fin insert" on public.financial_requests for insert to authenticated with check (auth.uid() = user_id and status = 'pending');
create policy "own fin delete" on public.financial_requests for delete to authenticated using (auth.uid() = user_id);
create policy "admin fin update" on public.financial_requests for update to authenticated using (public.has_role(auth.uid(), 'admin'));