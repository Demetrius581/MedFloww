-- MedFlow migration 002: optional CPF for demo-friendly patient registration + initial sample data.
-- Run this file in Supabase SQL Editor after 001_initial_schema.sql.

alter table public.patients alter column cpf drop not null;
alter table public.patients drop constraint if exists patients_cpf_check;
alter table public.patients add constraint patients_cpf_optional_check
  check (cpf is null or length(regexp_replace(cpf, '\\D', '', 'g')) = 11);

-- Two fictional records per main entity. Re-running this script does not duplicate the samples.
insert into public.patients (full_name, cpf, phone, email, birth_date, notes)
values
 ('Paciente Demonstração A', '00000000000', '(81) 90000-0001', 'paciente.a@example.invalid', '1990-04-12', 'Registro fictício para apresentação acadêmica.'),
 ('Paciente Demonstração B', '11111111111', '(81) 90000-0002', 'paciente.b@example.invalid', '1985-09-23', 'Registro fictício para apresentação acadêmica.')
on conflict (cpf) do nothing;

insert into public.doctors (full_name, crm, specialty, phone, email, schedule_notes, active)
values
 ('Dra. Ana Exemplo', '999991-PE', 'Clínica geral', '(81) 90000-0011', 'ana.exemplo@example.invalid', 'Segunda a sexta, 08h às 12h', true),
 ('Dr. Bruno Exemplo', '999992-PE', 'Cardiologia', '(81) 90000-0012', 'bruno.exemplo@example.invalid', 'Terças e quintas, 13h às 17h', true)
on conflict (crm) do nothing;

insert into public.rooms (name, description, active)
values
 ('Consultório Demonstração 01', 'Sala fictícia para apresentação acadêmica.', true),
 ('Consultório Demonstração 02', 'Sala fictícia para apresentação acadêmica.', true)
on conflict (name) do nothing;

insert into public.insurance_plans (provider_name, details, active)
values
 ('Convênio Demonstração A', 'Operadora fictícia para apresentação acadêmica.', true),
 ('Convênio Demonstração B', 'Operadora fictícia para apresentação acadêmica.', true)
on conflict (provider_name) do nothing;

insert into public.appointments (patient_id, doctor_id, room_id, starts_at, ends_at, status, reason)
select p.id, d.id, r.id, date_trunc('day', now()) + interval '1 day 9 hours', date_trunc('day', now()) + interval '1 day 9 hours 30 minutes', 'agendada', 'Consulta fictícia para demonstração'
from public.patients p
join public.doctors d on d.crm = '999991-PE'
join public.rooms r on r.name = 'Consultório Demonstração 01'
where p.cpf = '00000000000'
and not exists (select 1 from public.appointments a where a.patient_id=p.id and a.starts_at=date_trunc('day', now()) + interval '1 day 9 hours');

insert into public.appointments (patient_id, doctor_id, room_id, starts_at, ends_at, status, reason)
select p.id, d.id, r.id, date_trunc('day', now()) + interval '1 day 10 hours', date_trunc('day', now()) + interval '1 day 10 hours 30 minutes', 'agendada', 'Consulta fictícia para demonstração'
from public.patients p
join public.doctors d on d.crm = '999992-PE'
join public.rooms r on r.name = 'Consultório Demonstração 02'
where p.cpf = '11111111111'
and not exists (select 1 from public.appointments a where a.patient_id=p.id and a.starts_at=date_trunc('day', now()) + interval '1 day 10 hours');
