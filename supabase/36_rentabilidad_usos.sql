-- Usos de la rentabilidad (gastos, sueldos, retiros) asignados a pasajeros. Solo socios. No se borran: se anulan.
create table if not exists public.rentabilidad_usos (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  tipo text not null default 'Gasto',
  concepto text,
  moneda text not null default 'USD',
  total numeric(14,2) not null,
  detalle jsonb not null default '[]'::jsonb,   -- [{bookingId, monto}]
  creado timestamptz not null default now(),
  creado_por text default public.mi_nombre(),
  anulado timestamptz,
  anulado_por text
);
alter table public.rentabilidad_usos enable row level security;
create policy rent_usos_socio on public.rentabilidad_usos for all to authenticated using (public.es_socio()) with check (public.es_socio());
grant select, insert, update on public.rentabilidad_usos to authenticated;
create trigger bitacora_rentabilidad_usos after insert or update or delete on public.rentabilidad_usos for each row execute function public.registrar_bitacora();
-- Tipo de salida grupal (extra.salidaTipo): 'propia' (armada por Alma, aunque salga a través de un operador) u 'operador' (salida de catálogo de un operador)
update public.salidas set extra = coalesce(extra,'{}'::jsonb) || jsonb_build_object('salidaTipo', case when file in ('SG-2027-0003','SG-2027-0005','SG-2027-0006','SG-2026-0001') then 'operador' else 'propia' end);
