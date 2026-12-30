-- El número de recibo lo asigna el servidor (correlativo, sin choques entre oficinas).
-- Antes lo ponía cada navegador: si dos oficinas cobraban casi a la vez, el segundo
-- guardado fallaba por número repetido, pero el recibo ya se veía en pantalla y se podía imprimir.
create or replace function public.preparar_cobro()
 returns trigger language plpgsql security definer set search_path to 'public'
as $function$
declare r public.reservas; t numeric; c numeric; cid text; n int;
begin
  perform pg_advisory_xact_lock(hashtext('cobros_numero'));
  select coalesce(max(nullif(regexp_replace(numero,'\D','','g'),'')::int),0) + 1 into n from public.cobros;
  new.numero := 'RP-' || lpad(n::text, 6, '0');
  select * into r from public.reservas where id = new.reserva_id for update;
  if r.estado not in ('Abierta','Reabierta') then raise exception 'La cuenta no está abierta'; end if;
  cid := nullif(coalesce(new.extra->>'cuentaId',''),'');
  if cid is not null then
    if coalesce(r.extra->>'cuentaId','') <> cid then raise exception 'La reserva no pertenece a esa cuenta compartida'; end if;
    select coalesce(sum(public.total_reserva(x.id)),0), coalesce(sum(public.cobrado_asignado(x.id)),0) into t, c
      from public.reservas x where x.extra->>'cuentaId' = cid and x.estado <> 'Baja';
  else
    t := public.total_reserva(r.id);
    c := public.cobrado_asignado(r.id);
  end if;
  if new.importe > t - c + 0.001 then
    raise exception 'El cobro supera el saldo pendiente (% %)', round(t - c, 2), r.moneda;
  end if;
  if new.medio = 'Efectivo' and not public.caja_abierta(new.caja) then
    raise exception 'La caja % no está abierta. Abrila antes de cobrar en efectivo.', case new.caja when 'gaona' then 'Gaona' else 'Centro' end;
  end if;
  new.moneda := r.moneda;
  new.registrado_por := public.mi_nombre();
  new.registrado := now();
  new.anulado := null;
  new.concepto := case
    when c = 0 and new.importe < t - 0.001 then 'Seña'
    when c + new.importe >= t - 0.001 then 'Saldo'
    else 'A cuenta' end;
  new.foto := coalesce(new.foto, '{}') || jsonb_build_object('total', round(t,2), 'paidBefore', round(c,2), 'balanceAfter', greatest(0, round(t - c - new.importe, 2)));
  return new;
end $function$;
