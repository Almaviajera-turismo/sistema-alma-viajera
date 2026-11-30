-- Caja automática (cron UTC: cierre 03:00 = 00:00 AR; apertura 11:00 = 08:00 AR): se abre sola a las 08:00 (con lo que quedó en el último cierre) y se cierra sola a las 00:00
-- (contado = esperado, sin arqueo físico). Solo para las cajas que ya se usaron alguna vez.
create or replace function public.validar_turno() returns trigger language plpgsql security definer set search_path = public as $$
declare yo text := nullif(public.mi_nombre(), 'sistema');   -- sin sesión (tareas programadas) mi_nombre() da 'sistema'
begin
  if tg_op = 'INSERT' then
    if exists (select 1 from public.turnos_caja where caja = new.caja and fecha = new.fecha and estado = 'cerrada')
       and yo is not null and not public.es_socio() then
      raise exception 'Solo un socio puede reabrir una caja cerrada'; end if;
    new.abierto_por := coalesce(yo, 'Sistema (apertura automática)'); new.abierto := now();
  elsif tg_op = 'UPDATE' then
    if old.estado = 'cerrada' then raise exception 'Un arqueo cerrado no se puede modificar'; end if;
    if new.estado = 'cerrada' then new.cerrado_por := coalesce(yo, 'Sistema (cierre automático)'); new.cerrado := now(); end if;
  end if;
  return new;
end $$;

-- Efectivo neto de un turno en una moneda (misma regla que el sistema: movimientos en efectivo de la fecha del turno,
-- dentro del horario del turno; lo anterior a la apertura cuenta solo para el primer turno del día).
create or replace function public.neto_turno(p_turno uuid, p_moneda text) returns numeric language sql stable security definer set search_path = public as $$
  with t as (select *, (select id from public.turnos_caja x where x.caja = tc.caja and x.fecha = tc.fecha order by x.abierto, x.id limit 1) = tc.id as primero
             from public.turnos_caja tc where tc.id = p_turno),
  m as (
    select c.caja, c.fecha, coalesce(c.extra->>'payCurrency', c.moneda) mon, coalesce(public.num_seguro(c.extra->>'payAmount'), 0) pa, c.importe imp, c.registrado reg, 1 signo
      from public.cobros c where c.medio = 'Efectivo'
    union all
    select c.caja, coalesce(nullif(c.extra->>'voidDate','')::date, (c.anulado at time zone 'America/Argentina/Buenos_Aires')::date), coalesce(c.extra->>'payCurrency', c.moneda), coalesce(public.num_seguro(c.extra->>'payAmount'), 0), c.importe, c.anulado, -1
      from public.cobros c where c.medio = 'Efectivo' and c.anulado is not null
    union all
    select p.caja, p.fecha, coalesce(k.moneda, 'USD'), 0, p.importe, p.registrado, -1
      from public.pagos_proveedores p left join public.compromisos k on k.id = p.compromiso_id where p.medio = 'Efectivo'
    union all
    select mc.caja, mc.fecha, mc.moneda, 0, mc.importe, mc.registrado, case when mc.tipo = 'ingreso' then 1 else -1 end
      from public.movimientos_caja mc where mc.medio = 'Efectivo'
    union all
    select tr.desde, tr.fecha, tr.moneda, 0, tr.importe, tr.registrado, -1 from public.transferencias_caja tr
    union all
    select tr.hacia, tr.fecha, tr.moneda, 0, tr.importe, tr.registrado, 1 from public.transferencias_caja tr)
  select coalesce(sum(m.signo * case when m.pa > 0 then m.pa else m.imp end), 0)
  from m, t
  where m.caja = t.caja and m.mon = p_moneda and m.fecha = t.fecha
    and (m.reg >= t.abierto or t.primero) and (t.cerrado is null or m.reg <= t.cerrado) $$;

create or replace function public.cerrar_cajas_auto() returns int language plpgsql security definer set search_path = public as $$
declare t record; ea numeric; eu numeric; n int := 0;
begin
  for t in select * from public.turnos_caja where estado = 'abierta' loop
    ea := coalesce(t.apertura_ars, 0) + public.neto_turno(t.id, 'ARS');
    eu := coalesce(t.apertura_usd, 0) + public.neto_turno(t.id, 'USD');
    update public.turnos_caja set estado = 'cerrada', esperado_ars = ea, esperado_usd = eu, contado_ars = ea, contado_usd = eu,
      notas_cierre = 'Cierre automático 00:00 · sin arqueo físico (contado = esperado)',
      extra = coalesce(extra, '{}'::jsonb) || jsonb_build_object('difference', jsonb_build_object('ARS', 0, 'USD', 0), 'autoClose', true)
    where id = t.id;
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function public.abrir_cajas_auto() returns int language plpgsql security definer set search_path = public as $$
declare c text; ult record; n int := 0; hoy date := (now() at time zone 'America/Argentina/Buenos_Aires')::date;
begin
  for c in select distinct caja from public.turnos_caja loop
    if exists (select 1 from public.turnos_caja where caja = c and estado = 'abierta') then continue; end if;
    select * into ult from public.turnos_caja where caja = c order by coalesce(cerrado, abierto) desc limit 1;
    insert into public.turnos_caja(id, caja, fecha, estado, apertura_ars, apertura_usd, notas_apertura, extra)
    values (gen_random_uuid(), c, hoy, 'abierta', coalesce(ult.contado_ars, 0), coalesce(ult.contado_usd, 0),
      'Apertura automática 08:00 · con lo que quedó en el último cierre', jsonb_build_object('autoOpen', true));
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.neto_turno(uuid, text), public.cerrar_cajas_auto(), public.abrir_cajas_auto() from public, anon, authenticated;

select cron.schedule('caja-cierre-auto', '0 3 * * *', $$select public.cerrar_cajas_auto()$$);
select cron.schedule('caja-apertura-auto', '0 11 * * *', $$select public.abrir_cajas_auto()$$);
