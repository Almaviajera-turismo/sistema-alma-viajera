-- Numeración propia de los recibos de prueba de codigo.html (aparte del sistema). Arranca en 42.
create table if not exists public.codigo_recibos (
  id bigint generated always as identity primary key,
  numero int not null unique,
  pasajero text,
  datos jsonb not null default '{}',
  creado timestamptz not null default now()
);
alter table public.codigo_recibos enable row level security;
create policy codigo_recibos_solo_hernan on public.codigo_recibos for all using (es_hernan()) with check (es_hernan());
insert into public.codigo_recibos(numero, pasajero, datos) values (41, 'Milone / Santamaría', '{"nota":"emitido antes de esta solapa"}');
grant select, insert, update, delete on public.codigo_recibos to authenticated;
alter table public.codigo_recibos add column if not exists actualizado timestamptz not null default now();
