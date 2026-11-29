create extension if not exists pgcrypto;
create extension if not exists btree_gist;

create type public.app_role as enum ('admin', 'recepcionista');
create type public.appointment_status as enum ('agendada', 'confirmada', 'concluida', 'cancelada');

create table public.profiles (id uuid primary key references auth.users(id) on delete cascade, full_name text not null default '', role public.app_role not null default 'recepcionista', created_at timestamptz not null default now());

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare assigned_role public.app_role;
begin
  if not exists (select 1 from public.profiles) then assigned_role := 'admin'; else assigned_role := 'recepcionista'; end if;
  insert into public.profiles (id, full_name, role) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), assigned_role) on conflict (id) do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.current_app_role() returns public.app_role language sql stable security definer set search_path = public as $$ select role from public.profiles where id = auth.uid() $$;

create table public.patients (id uuid primary key default gen_random_uuid(), full_name text not null check (length(trim(full_name)) >= 2), cpf text not null unique check (length(regexp_replace(cpf, '\D', '', 'g')) = 11), phone text not null default '', email text not null default '', birth_date date, notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.doctors (id uuid primary key default gen_random_uuid(), full_name text not null check (length(trim(full_name)) >= 2), crm text not null unique, specialty text not null default '', phone text not null default '', email text not null default '', schedule_notes text not null default '', active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.rooms (id uuid primary key default gen_random_uuid(), name text not null unique, description text not null default '', active boolean not null default true, created_at timestamptz not null default now());
create table public.insurance_plans (id uuid primary key default gen_random_uuid(), provider_name text not null unique, details text not null default '', active boolean not null default true, created_at timestamptz not null default now());
create table public.appointments (
 id uuid primary key default gen_random_uuid(), patient_id uuid not null references public.patients(id) on delete restrict, doctor_id uuid not null references public.doctors(id) on delete restrict, room_id uuid references public.rooms(id) on delete set null, insurance_plan_id uuid references public.insurance_plans(id) on delete set null, starts_at timestamptz not null, ends_at timestamptz not null, status public.appointment_status not null default 'agendada', reason text not null default '', created_by uuid references public.profiles(id) on delete set null default auth.uid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(), check (ends_at > starts_at), exclude using gist (doctor_id with =, tstzrange(starts_at, ends_at, '[)') with &&) where (status <> 'cancelada'), exclude using gist (room_id with =, tstzrange(starts_at, ends_at, '[)') with &&) where (room_id is not null and status <> 'cancelada'));
create index appointments_starts_at_idx on public.appointments(starts_at);
create index appointments_patient_id_idx on public.appointments(patient_id);
create index appointments_doctor_id_idx on public.appointments(doctor_id);
create index patients_name_idx on public.patients using gin (to_tsvector('simple', full_name));
create index doctors_name_idx on public.doctors using gin (to_tsvector('simple', full_name));

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
create trigger patients_updated_at before update on public.patients for each row execute procedure public.set_updated_at();
create trigger doctors_updated_at before update on public.doctors for each row execute procedure public.set_updated_at();
create trigger appointments_updated_at before update on public.appointments for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.patients enable row level security;
alter table public.doctors enable row level security;
alter table public.rooms enable row level security;
alter table public.insurance_plans enable row level security;
alter table public.appointments enable row level security;
create policy "profiles read own or admin" on public.profiles for select to authenticated using (id = auth.uid() or public.current_app_role() = 'admin');
create policy "admins update profiles" on public.profiles for update to authenticated using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');
create policy "admin all patients" on public.patients for all to authenticated using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');
create policy "admin all doctors" on public.doctors for all to authenticated using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');
create policy "admin all rooms" on public.rooms for all to authenticated using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');
create policy "admin all insurance" on public.insurance_plans for all to authenticated using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');
create policy "admin all appointments" on public.appointments for all to authenticated using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');

-- O primeiro usuário criado torna-se administrador. Desative cadastros públicos após criar o administrador inicial.
-- Nunca exponha a chave service_role no código do navegador.
