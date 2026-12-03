-- Cobros: medio «Saldo a favor (sociedad anterior)»: plata que el pasajero pagó antes de la nueva sociedad y ya se usó.
-- Descuenta del saldo del pasajero, pero no entra en caja, ni en cuentas, ni en la liquidez del viaje.
do $$ declare c text; begin
 select conname into c from pg_constraint where conrelid='public.cobros'::regclass and contype='c' and pg_get_constraintdef(oid) like '%Transferencia%';
 execute format('alter table public.cobros drop constraint %I', c);
end $$;
alter table public.cobros add constraint cobros_medio_check check (medio = any (array['Transferencia','Efectivo','Tarjeta','Depósito','Otro','Saldo a favor (sociedad anterior)']));
