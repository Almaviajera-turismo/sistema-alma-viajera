/* ---------- 👥 Cuenta compartida en salidas grupales ----------
   Dos o más pasajeros de la misma salida pueden tener UNA cuenta (una solicitud, un saldo), con un titular.
   · «Pagan juntos» (ej. matrimonio): los cobros van a la cuenta en común (recibo a nombre de todos) y lo pagado
     se reparte entre cada uno según su tarifa.
   · «Pagan por separado» (ej. amigos): solicitud en común, pero cada uno cobra y tiene su saldo.
   Pasar de «juntos» a «separado» divide la cuenta: lo ya pagado en común queda repartido según la tarifa y
   desde ahí cada uno paga lo suyo. Datos: reserva.extra {cuentaId, cuentaModo, cuentaTitular}; cobro.extra.cuentaId. */
function almaCtaMiembros(b){if(!b?.cuentaId)return b?[b]:[];return state.bookings.filter(x=>x.cuentaId===b.cuentaId&&accountStatus(x)!=='Baja')}
function almaCtaJuntos(b){return !!(b?.cuentaId&&b.cuentaModo==='juntos'&&almaCtaMiembros(b).length>1)}
function almaCtaTitular(b){const m=almaCtaMiembros(b);return m.find(x=>x.cuentaTitular)||m[0]||b}
function almaCtaTotal(b){return almaCtaJuntos(b)?almaCtaMiembros(b).reduce((s,x)=>s+total(x),0):total(b)}
function almaCtaPagado(b){return almaCtaJuntos(b)?almaCtaMiembros(b).reduce((s,x)=>s+paid(x),0):paid(b)}
function almaCtaSaldo(b){return Math.round((almaCtaTotal(b)-almaCtaPagado(b))*100)/100}
function almaCtaNombre(b){if(!almaCtaJuntos(b))return b.client;const t=almaCtaTitular(b),m=almaCtaMiembros(b);return [t,...m.filter(x=>x.id!==t.id)].map(x=>x.client).join(' y ')}
/* Lo pagado de cada pasajero: sus cobros propios + su parte (según tarifa) de los cobros hechos a la cuenta en común */
{const base=paid;paid=function(b){if(!b)return 0;let own=0;for(const x of state.payments)if(x.bookingId===b.id&&!x.voidedAt&&!x.cuentaId)own+=Number(x.amount);
  if(!b.cuentaId)return own;
  const pool=state.payments.filter(x=>x.cuentaId===b.cuentaId&&!x.voidedAt).reduce((s,x)=>s+Number(x.amount),0);if(!pool)return own;
  const m=state.bookings.filter(x=>x.cuentaId===b.cuentaId&&accountStatus(x)!=='Baja'),tt=m.reduce((s,x)=>s+total(x),0);
  const share=tt>0?pool*total(b)/tt:pool/(m.length||1);return Math.round((own+share)*100)/100}}

{document.body.insertAdjacentHTML('beforeend','<dialog id="almaCtaDlg" class="dialog"><div class="modalhead"><h2 id="almaCtaTit">Cuenta compartida</h2><button class="btn ghost tiny" type="button" onclick="goBack()">← Volver</button></div><div class="modalbody">'
 +'<p class="hint" style="margin-top:0">Elegí los pasajeros de esta salida que van en la misma cuenta (una solicitud y un saldo), quién es el titular y cómo pagan.</p><div id="almaCtaLista"></div>'
 +'<div class="formgrid" style="margin-top:12px"><label class="field full">¿Cómo pagan?<select id="almaCtaModo"><option value="juntos">Pagan juntos — una cuenta y un recibo a nombre de todos (ej. matrimonio)</option><option value="separado">Pagan por separado — solicitud en común, cada uno su saldo y sus recibos (ej. amigos)</option></select></label></div>'
 +'<p class="hint" id="almaCtaInfo"></p></div><div class="modalfoot"><button class="btn plain" type="button" id="almaCtaQuitar" onclick="almaCtaDisolver()" style="margin-right:auto;color:#b42318">Quitar cuenta compartida</button><button class="btn plain" type="button" onclick="closeDialog(\'almaCtaDlg\')">Cancelar</button><button class="btn" type="button" onclick="almaCtaGuardar()">Guardar</button></div></dialog>');
 const st=document.createElement('style');st.textContent='.alma-cta-row{display:flex;gap:10px;align-items:center;padding:7px 4px;border-bottom:1px solid var(--line,#eee);font-size:13px}.alma-cta-row .n{flex:1}.alma-cta-tag{display:inline-block;margin-top:3px;font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:#efe9fb;color:#4b2a7b}';document.head.appendChild(st)}
let ALMA_CTA_B=null;
window.almaCtaAbrir=id=>{const b=findBooking(id);if(!b||b.kind!=='grupal'){alert('La cuenta compartida es para salidas grupales.');return}ALMA_CTA_B=b;
 const g=findGroup(b.groupId),act=state.bookings.filter(x=>x.kind==='grupal'&&x.groupId===b.groupId&&accountStatus(x)!=='Baja'&&(!x.cuentaId||x.cuentaId===b.cuentaId));
 const enCta=new Set(b.cuentaId?almaCtaMiembros(b).map(x=>x.id):[b.id,...act.filter(x=>b.roomId&&x.roomId===b.roomId).map(x=>x.id)]),tit=b.cuentaId?almaCtaTitular(b).id:b.id;
 act.sort((x,y)=>(enCta.has(y.id)-enCta.has(x.id))||String(x.client).localeCompare(String(y.client),'es'));
 $('almaCtaTit').textContent='Cuenta compartida · '+(g?.name||'');
 $('almaCtaLista').innerHTML=act.map(x=>'<label class="alma-cta-row"><input type="checkbox" data-cta="'+esc(x.id)+'"'+(enCta.has(x.id)?' checked':'')+(x.id===b.id?' disabled':'')+'><span class="n"><b>'+esc(x.client)+'</b><span class="sub">'+esc(x.roomType||'')+' · tarifa '+money(total(x),cur(x))+' · pagado '+money(paid(x),cur(x))+'</span></span><span><input type="radio" name="almaCtaTit" value="'+esc(x.id)+'"'+(x.id===tit?' checked':'')+'> titular</span></label>').join('');
 $('almaCtaModo').value=b.cuentaModo||'juntos';$('almaCtaQuitar').style.display=b.cuentaId?'':'none';almaCtaInfo();openDlg('almaCtaDlg')};
function almaCtaSel(){return [...document.querySelectorAll('#almaCtaLista [data-cta]')].filter(i=>i.checked||i.disabled).map(i=>findBooking(i.dataset.cta)).filter(Boolean)}
function almaCtaInfo(){const m=almaCtaSel(),c=cur(ALMA_CTA_B),tt=m.reduce((s,x)=>s+total(x),0),pg=m.reduce((s,x)=>s+paid(x),0),modo=$('almaCtaModo').value;
 $('almaCtaInfo').innerHTML=m.length<2?'Marcá al menos otro pasajero.':(modo==='juntos'?'<b>Cuenta en común</b>: '+m.length+' pasajeros · total '+money(tt,c)+' · pagado '+money(pg,c)+' · <b>saldo '+money(tt-pg,c)+'</b>. Los próximos cobros salen a nombre de todos y se reparten según la tarifa de cada uno.':'Solicitud en común para '+m.length+' pasajeros; cada uno sigue con su saldo y sus recibos.'+(ALMA_CTA_B.cuentaModo==='juntos'?' <b>Lo ya pagado en común queda repartido según la tarifa de cada uno.</b>':''))}
$('almaCtaDlg')?.addEventListener('change',almaCtaInfo);
function almaCtaPool(id){return state.payments.filter(x=>x.cuentaId===id&&!x.voidedAt).reduce((s,x)=>s+Number(x.amount),0)}
window.almaCtaGuardar=()=>{const b=ALMA_CTA_B,m=almaCtaSel();if(m.length<2){alert('Marcá al menos otro pasajero para compartir la cuenta.');return}
 if(m.some(x=>cur(x)!==cur(b))){alert('Todos tienen que estar en la misma moneda.');return}
 const tit=document.querySelector('#almaCtaLista [name=almaCtaTit]:checked')?.value||b.id;if(!m.some(x=>x.id===tit)){alert('El titular tiene que ser uno de los pasajeros marcados.');return}
 const id=b.cuentaId||uid(),antes=state.bookings.filter(x=>x.cuentaId===id),sacados=antes.filter(x=>!m.includes(x));
 if(sacados.length&&almaCtaPool(id)>0.009){alert('No se puede sacar a '+sacados.map(x=>x.client).join(', ')+' porque la cuenta ya tiene cobros en común. Si cada uno va a pagar lo suyo, elegí «Pagan por separado».');return}
 const modo=$('almaCtaModo').value;
 for(const x of sacados){delete x.cuentaId;delete x.cuentaModo;delete x.cuentaTitular}
 for(const x of m){x.cuentaId=id;x.cuentaModo=modo;x.cuentaTitular=x.id===tit}
 audit('Cuenta compartida','Reservas',m.map(x=>x.client).join(' + ')+' · '+(modo==='juntos'?'pagan juntos':'pagan por separado'));save();closeDialog('almaCtaDlg');render();
 notify(modo==='juntos'?'Cuenta en común creada: '+almaCtaNombre(b):'Solicitud en común; cada uno paga lo suyo')};
window.almaCtaDisolver=()=>{const b=ALMA_CTA_B;if(!b?.cuentaId)return;const id=b.cuentaId;
 if(almaCtaPool(id)>0.009){if(!confirm('La cuenta tiene cobros en común. Si la quitás, esos cobros siguen repartidos según la tarifa de cada uno y desde ahora cada uno paga lo suyo.\n\n¿Seguir?'))return;for(const x of state.bookings.filter(x=>x.cuentaId===id)){x.cuentaModo='separado'}}
 else for(const x of state.bookings.filter(x=>x.cuentaId===id)){delete x.cuentaId;delete x.cuentaModo;delete x.cuentaTitular}
 save();closeDialog('almaCtaDlg');render();notify('Cuenta compartida quitada')};
/* Botón y aviso en la ficha de la reserva */
{const o=window.almaVerReserva;if(o)window.almaVerReserva=(id,...a)=>{const r=o(id,...a);const b=findBooking(id);if(b?.kind==='grupal')setTimeout(()=>{const dlg=$('almaVerResDialog'),acc=dlg?.querySelector('.modalbody');if(!acc||dlg.querySelector('#almaCtaBox'))return;
  const m=almaCtaMiembros(b),j=almaCtaJuntos(b),c=cur(b);
  acc.insertAdjacentHTML('afterbegin','<div id="almaCtaBox" style="border:1px solid #d9cdf0;background:#faf7ff;border-radius:12px;padding:8px 10px;margin:0 0 10px;font-size:13px">'+(b.cuentaId&&m.length>1?'👥 <b>Cuenta compartida</b> ('+(j?'pagan juntos':'pagan por separado')+'): '+esc(m.map(x=>x.client+(x.cuentaTitular?' (titular)':'')).join(', '))+(j?'<br>Total '+money(almaCtaTotal(b),c)+' · pagado '+money(almaCtaPagado(b),c)+' · <b>saldo '+money(almaCtaSaldo(b),c)+'</b>':'')+' ':'¿Viaja con otros pasajeros de la salida y quieren una sola cuenta? ')+'<button class="btn ghost tiny" type="button" onclick="almaCtaAbrir(&quot;'+b.id+'&quot;)">👥 '+(b.cuentaId?'Editar cuenta compartida':'Armar cuenta compartida')+'</button></div>')},30);return r}}
/* Cobro: si la cuenta es en común, el aviso del formulario muestra la cuenta de todos */
{const o=window.openPayment;window.openPayment=(id,...a)=>{const r=o(id,...a);setTimeout(()=>{const b=findBooking($('payBooking')?.value),box=$('paymentBalancePreview');let av=$('almaCtaPayAv');
  if(!av&&box){box.insertAdjacentHTML('beforebegin','<p class="hint" id="almaCtaPayAv" style="display:none;background:#faf7ff;border-radius:10px;padding:8px 10px;margin:0 0 8px"></p>');av=$('almaCtaPayAv')}
  if(av){const j=almaCtaJuntos(b);av.style.display=j?'':'none';if(j)av.innerHTML='👥 <b>Cuenta en común</b>: '+esc(almaCtaNombre(b))+'. El recibo sale a nombre de todos y el pago se reparte según la tarifa de cada uno.'}},40);return r}}
