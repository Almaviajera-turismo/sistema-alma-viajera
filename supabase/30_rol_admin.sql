-- Rol «admin»: puede editar todo lo operativo (pasajeros, pedidos, reservas, salidas, aéreos, cobros,
-- documentos) como un socio, pero no ve Finanzas: proveedores y pagos, movimientos de caja de otros,
-- transferencias, comisiones, cuentas, gastos de socios, bitácora y backups siguen siendo solo de socios.

alter table public.perfiles drop constraint if exists perfiles_rol_check;
alter table public.perfiles add constraint perfiles_rol_check check (rol = any (array['socio','vendedor','admin']));

create or replace function public.es_gestor() returns boolean
language sql stable security definer set search_path to 'public' as $$
  select coalesce(public.mi_rol() in ('socio','admin'), false)
$$;
grant execute on function public.es_gestor() to authenticated;

-- Borrar y editar lo operativo
alter policy pasajeros_borrar on public.pasajeros using (public.es_gestor());
alter policy pedidos_borrar on public.pedidos using (public.es_gestor());
alter policy reservas_borrar on public.reservas using (public.es_gestor());
alter policy extensiones_borrar on public.extensiones using (public.es_gestor());
alter policy aereos_borrar on public.aereos using (public.es_gestor());
alter policy salidas_socio on public.salidas using (public.es_gestor()) with check (public.es_gestor());
alter policy extras_salida_socio on public.extras_salida using (public.es_gestor()) with check (public.es_gestor());
alter policy contadores_file_socio on public.contadores_file using (public.es_gestor()) with check (public.es_gestor());
alter policy cobros_anular on public.cobros using (public.es_gestor()) with check (public.es_gestor());
alter policy firmas_alta on public.firmas with check (public.es_gestor() or nombre = public.mi_nombre());
alter policy firmas_cambio on public.firmas using (public.es_gestor() or nombre = public.mi_nombre()) with check (public.es_gestor() or nombre = public.mi_nombre());
alter policy firmas_baja on public.firmas using (public.es_gestor() or nombre = public.mi_nombre());
alter policy pasaportes_borrar on storage.objects using (bucket_id = 'pasaportes' and public.es_gestor());
alter policy folletos_borrar on storage.objects using (bucket_id = 'folletos' and public.es_gestor());
alter policy cotizaciones_borrar on storage.objects using (bucket_id = 'cotizaciones' and public.es_gestor());
alter policy comprobantes_borrar on storage.objects using (bucket_id = 'comprobantes' and public.es_gestor());

-- La liquidación del operador: el admin la carga en cualquier reserva (como el vendedor en las suyas)
create or replace function public.es_mi_reserva(p_id text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select public.mi_rol() = 'admin' or exists (select 1 from public.reservas r where r.id::text = p_id
    and (r.vendedor = public.mi_nombre() or r.responsable = public.mi_nombre()))
$$;

-- Tarifa distinta de la salida: socio o admin
create or replace function public.preparar_reserva() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare s public.salidas; ocupados int;
begin
  if new.tipo = 'grupal' then
    select * into s from public.salidas where id = new.salida_id;
    new.moneda := s.moneda;
    if not public.es_gestor() and new.precio <> s.precio and (tg_op = 'INSERT' or new.precio is distinct from old.precio) then
      raise exception 'Solo un socio o administrador puede fijar una tarifa distinta del precio de la salida';
    end if;
    if tg_op = 'INSERT' and s.cupos > 0 then
      select count(*) into ocupados from public.reservas where salida_id = s.id and estado <> 'Baja';
      if ocupados >= s.cupos then raise exception 'La salida no tiene cupos disponibles'; end if;
    end if;
  end if;
  if tg_op = 'INSERT' and new.tipo = 'individual' and new.file is null then
    new.file := public.proximo_file('VI', new.fecha_salida);
  end if;
  return new;
end $function$;

-- Reabrir una caja cerrada: socio o admin
create or replace function public.validar_turno() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare yo text := nullif(public.mi_nombre(), 'sistema');
begin
  if tg_op = 'INSERT' then
    if exists (select 1 from public.turnos_caja where caja = new.caja and fecha = new.fecha and estado = 'cerrada')
       and yo is not null and not public.es_gestor() then
      raise exception 'Solo un socio o administrador puede reabrir una caja cerrada';
    end if;
    new.abierto_por := coalesce(yo, 'Sistema (apertura automática)'); new.abierto := now();
  elsif tg_op = 'UPDATE' then
    if old.estado = 'cerrada' then raise exception 'Un arqueo cerrado no se puede modificar'; end if;
    if new.estado = 'cerrada' then new.cerrado_por := coalesce(yo, 'Sistema (cierre automático)'); new.cerrado := now(); end if;
  end if;
  return new;
end $function$;

-- Romina pasa a administradora (oficina Centro)
update public.perfiles set rol = 'admin' where id = 'd7fdb647-6661-442b-b5dc-dacb7872b9e5';
-- es_vendedor_nombre
create or replace function public.es_vendedor_nombre(p text) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists (select 1 from public.perfiles where nombre = p and rol in ('vendedor','admin')) $$;
