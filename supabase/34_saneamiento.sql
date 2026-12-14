-- Saneamiento de salidas con señas de la sociedad anterior (solo socios): una planilla jsonb por salida
create table if not exists public.saneamiento (
  salida_id uuid primary key references public.salidas(id) on delete cascade,
  datos jsonb not null default '{}',
  actualizado timestamptz not null default now(),
  actualizado_por text
);
alter table public.saneamiento enable row level security;
create policy saneamiento_socios on public.saneamiento for all using (es_socio()) with check (es_socio());
grant select, insert, update, delete on public.saneamiento to authenticated;
