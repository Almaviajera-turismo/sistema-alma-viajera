-- Vouchers de servicios (numeración correlativa V-000001, no se borran: se anulan)
create sequence if not exists public.numero_voucher;
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  numero int not null unique default nextval('public.numero_voucher'),
  reserva_id uuid references public.reservas(id) on delete set null,
  pasajero text,
  datos jsonb not null default '{}'::jsonb,
  creado timestamptz not null default now(),
  creado_por text default public.mi_nombre(),
  actualizado timestamptz,
  anulado timestamptz,
  anulado_por text
);
alter sequence public.numero_voucher owned by public.vouchers.numero;
create index if not exists vouchers_reserva on public.vouchers(reserva_id);
alter table public.vouchers enable row level security;
create policy vouchers_ver on public.vouchers for select to authenticated using (public.es_personal());
create policy vouchers_alta on public.vouchers for insert to authenticated with check (public.es_personal());
create policy vouchers_cambio on public.vouchers for update to authenticated using (public.es_personal()) with check (public.es_personal());
grant select, insert, update on public.vouchers to authenticated;
grant usage on sequence public.numero_voucher to authenticated;
create trigger bitacora_vouchers after insert or update or delete on public.vouchers
  for each row execute function public.registrar_bitacora();
