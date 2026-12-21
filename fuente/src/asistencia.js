/* ---------- 🛡 Asistencia al viajero (Assisto) ----------
   Venta de asistencia sola o junto con un viaje. Cada venta es una reserva tipo «asistencia»
   (con su cuenta, cobros y recibos) y, si se carga el neto, un compromiso con el proveedor Assisto. */
pageTitles.asistencia='Asistencia al viajero';
const ALMA_AS_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/></svg>';
{const ae=document.querySelector('nav [data-page="aereos"]')||document.querySelector('[data-page="aereos"]');
 if(ae&&!document.querySelector('[data-page="asistencia"]')){
  ae.insertAdjacentHTML('afterend','<button data-page="asistencia">'+ALMA_AS_SVG+'<span>Asistencia al viajero</span></button>');
  ae.nextElementSibling.addEventListener('click',()=>switchPage('asistencia'))}
 const sec=$('aereos');if(sec&&!$('asistencia'))sec.insertAdjacentHTML('afterend','<section class="page" id="asistencia"><p class="description">Venta de asistencia al viajero de <b>Assisto</b>. Cada venta tiene su cuenta para cobrar y emitir recibos; si cargás el neto, queda el compromiso a pagar a Assisto.</p>'
  +'<div class="panel"><div class="panelhead"><h2>Asistencias vendidas</h2><button class="btn" type="button" onclick="almaAsAbrir()">+ Nueva asistencia</button></div>'
  +'<div class="alma-as-filtros"><input type="search" id="almaAsQ" placeholder="🔍 Buscar pasajero, destino o voucher" oninput="almaAsRender()"><select id="almaAsVer" onchange="almaAsRender()"><option value="vig">Vigentes y próximas</option><option value="">Todas</option><option value="saldo">Con saldo a cobrar</option></select><span class="sub" id="almaAsInfo"></span></div>'
  +'<div id="almaAsTabla"></div></div></section>');
 document.body.insertAdjacentHTML('beforeend','<dialog id="almaAsDialog" class="dialog"><div class="modalhead"><h2 id="almaAsTit">Nueva asistencia al viajero</h2><button class="btn ghost tiny" type="button" onclick="goBack()">← Volver</button></div><form id="almaAsForm"><div class="modalbody"><div class="formgrid">'
  +'<label class="field full">Pasajero titular<select id="almaAsPax"></select></label>'
  +'<label class="field" id="almaAsNuevoBox">Nombre y apellido (si es nuevo)<input id="almaAsNuevo" placeholder="Si no está en la base"></label>'
  +'<label class="field">Teléfono<input id="almaAsTel" inputmode="tel"></label>'
  +'<div class="field full"><span>Otros pasajeros cubiertos</span><div id="almaAsComp" class="alma-as-chips"></div><div class="alma-as-add"><select id="almaAsCompSel"></select><button class="btn ghost tiny" type="button" onclick="almaAsAddComp()">+ Agregar</button></div></div>'
  +'<label class="field">Destino<input id="almaAsDest" required placeholder="Ej.: Europa, EEUU, Brasil"></label>'
  +'<label class="field">Cobertura / plan<input id="almaAsPlan" list="almaAsPlanes" placeholder="Ej.: Assisto 60, Assisto 150"><datalist id="almaAsPlanes"></datalist></label>'
  +'<label class="field">Vigencia desde<input type="date" id="almaAsDesde" required></label>'
  +'<label class="field">Vigencia hasta<input type="date" id="almaAsHasta" required></label>'
  +'<label class="field">Voucher/s<input id="almaAsVoucher" placeholder="Número de voucher (al emitir)"></label>'
  +'<label class="field">Estado<select id="almaAsEstado"><option>Cotizada</option><option>Vendida</option><option>Emitida</option></select></label>'
  +'<label class="field">Moneda<select id="almaAsMon"><option>USD</option><option>ARS</option></select></label>'
  +'<label class="field">Precio de venta (total)<input type="number" id="almaAsVenta" min="0.01" step="0.01" required></label>'
  +'<label class="field">Neto Assisto (total)<input type="number" id="almaAsNeto" min="0" step="0.01" placeholder="Opcional"></label>'
  +'<label class="field full">Observaciones<textarea id="almaAsNotas" placeholder="Edades, preexistencias, upgrades, etc."></textarea></label>'
  +'</div><p class="hint" id="almaAsHint" style="margin-top:10px"></p></div><div class="modalfoot"><button class="btn plain" type="button" onclick="closeDialog(\'almaAsDialog\')">Cancelar</button><button class="btn" type="submit">Guardar asistencia</button></div></form></dialog>');
 const st=document.createElement('style');st.textContent='.alma-as-filtros{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.alma-as-filtros input{flex:1;min-width:200px}'
  +'.alma-as-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.alma-as-chips span{background:var(--soft,#f1eef8);border-radius:999px;padding:4px 10px;font-size:13px}.alma-as-chips button{border:0;background:none;cursor:pointer;margin-left:4px;color:#b42318}'
  +'.alma-as-add{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.alma-as-add select{flex:1;min-width:180px}.alma-as-vig{font-size:12px;border-radius:999px;padding:2px 8px;background:#e8f5ec;color:#1d6b3a}.alma-as-vig.fut{background:#eef3fb;color:#1f4f8f}.alma-as-vig.ven{background:#f1f1f1;color:#666}';
 document.head.appendChild(st)}
{const o=window.switchPage;window.switchPage=(id,...a)=>{const r=o(id,...a);if(id==='asistencia')almaAsRender();return r}}

let ALMA_AS_COMP=[],ALMA_AS_EDIT=null;
const almaAsHoy=()=>new Date().toISOString().slice(0,10);
const almaAsDias=(d,h)=>d&&h?Math.round((Date.parse(h)-Date.parse(d))/864e5)+1:0;
function almaAsProv(){return state.providers.find(p=>/assist/i.test(p.name||''))}
function almaAsComp(b){return state.expenses.find(e=>e.bookingId===b.id&&e.auto&&e.category==='Asistencia al viajero')}
function almaAsPaxNom(id){return state.passengers.find(p=>p.id===id)?.name||''}
function almaAsPaxOpts(primera){return '<option value="">'+primera+'</option>'+state.passengers.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name),'es')).map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+(p.doc?' · '+esc(p.doc):'')+'</option>').join('')}
function almaAsChips(){const el=$('almaAsComp');if(!el)return;el.innerHTML=ALMA_AS_COMP.map(id=>'<span>'+esc(almaAsPaxNom(id))+'<button type="button" title="Quitar" onclick="almaAsQuitar(\''+esc(id)+'\')">✕</button></span>').join('')||'<span class="sub" style="background:none;padding:0">Solo el titular</span>';almaAsHint()}
window.almaAsAddComp=()=>{const v=$('almaAsCompSel').value;if(!v)return;if(v!==$('almaAsPax').value&&!ALMA_AS_COMP.includes(v))ALMA_AS_COMP.push(v);$('almaAsCompSel').value='';const q=$('almaAsCompSelBuscar');if(q)q.value='';almaAsChips()};
window.almaAsQuitar=id=>{ALMA_AS_COMP=ALMA_AS_COMP.filter(x=>x!==id);almaAsChips()};
function almaAsHint(){const h=$('almaAsHint');if(!h)return;const n=1+ALMA_AS_COMP.length,d=almaAsDias($('almaAsDesde').value,$('almaAsHasta').value),v=Number($('almaAsVenta').value)||0,ne=Number($('almaAsNeto').value)||0,m=$('almaAsMon').value;
 h.innerHTML=[n+' pasajero'+(n>1?'s':''),d>0?d+' día'+(d>1?'s':''):'',v&&n>1?'venta por persona '+money(v/n,m):'',v&&ne&&adminView()?'ganancia '+money(v-ne,m):''].filter(Boolean).join(' · ')}
window.almaAsAbrir=id=>{const b=id?findBooking(id):null;ALMA_AS_EDIT=b?b.id:null;$('almaAsForm').reset();
 $('almaAsTit').textContent=b?'Editar asistencia · '+b.client:'Nueva asistencia al viajero';
 $('almaAsPax').innerHTML=almaAsPaxOpts('Pasajero nuevo (escribí el nombre abajo)');$('almaAsCompSel').innerHTML=almaAsPaxOpts('Elegí un pasajero de la base');
 almaBuscadorReset('almaAsPax');almaBuscadorReset('almaAsCompSel');
 const planes=[...new Set(state.bookings.filter(x=>x.kind==='asistencia'&&x.assistPlan).map(x=>x.assistPlan))];$('almaAsPlanes').innerHTML=planes.map(p=>'<option value="'+esc(p)+'">').join('');
 ALMA_AS_COMP=b?(b.companions||[]).slice():[];
 if(b){$('almaAsPax').value=b.passengerId||'';$('almaAsTel').value=b.phone||'';$('almaAsDest').value=b.assistDest||'';$('almaAsPlan').value=b.assistPlan||'';$('almaAsDesde').value=b.departure||'';$('almaAsHasta').value=b.returnDate||'';
  $('almaAsVoucher').value=b.operatorRef||'';$('almaAsEstado').value=b.stage||'Vendida';$('almaAsMon').value=b.currency||'USD';$('almaAsVenta').value=b.total||'';$('almaAsNeto').value=almaAsComp(b)?.amount??(b.assistNet||'');$('almaAsNotas').value=b.notes||''}
 else{$('almaAsDesde').value='';$('almaAsEstado').value='Vendida'}
 const cob=b?paid(b):0;$('almaAsMon').disabled=cob>0;
 almaAsSyncNuevo();almaAsChips();openDlg('almaAsDialog')};
function almaAsSyncNuevo(){$('almaAsNuevoBox').style.display=$('almaAsPax').value?'none':''}
$('almaAsPax')?.addEventListener('change',()=>{almaAsSyncNuevo();const p=state.passengers.find(x=>x.id===$('almaAsPax').value);if(p&&p.phone&&!$('almaAsTel').value)$('almaAsTel').value=p.phone;almaAsChips()});
['almaAsDesde','almaAsHasta','almaAsVenta','almaAsNeto','almaAsMon'].forEach(id=>$(id)?.addEventListener('input',almaAsHint));
$('almaAsDesde')?.addEventListener('change',()=>{const h=$('almaAsHasta');if(!h.value||h.value<$('almaAsDesde').value)h.value=$('almaAsDesde').value;almaAsHint()});
$('almaAsForm')?.addEventListener('submit',e=>{e.preventDefault();
 const desde=$('almaAsDesde').value,hasta=$('almaAsHasta').value,venta=Number($('almaAsVenta').value),neto=$('almaAsNeto').value===''?null:Number($('almaAsNeto').value),mon=$('almaAsMon').value;
 if(hasta<desde){alert('La vigencia «hasta» no puede ser anterior a «desde».');return}
 if(desde.slice(0,4)<'2020'||hasta.slice(0,4)>'2035'){alert('Revisá el año de la vigencia.');return}
 if(!(venta>0)){alert('Ingresá el precio de venta.');return}
 if(neto!=null&&(neto<0||neto>venta)&&!confirm('El neto es mayor que la venta. ¿Guardar igual?'))return;
 let pid=$('almaAsPax').value,nombre='';
 if(pid)nombre=almaAsPaxNom(pid);else{nombre=(window.almaNombreProp?almaNombreProp($('almaAsNuevo').value):$('almaAsNuevo').value).trim();if(!nombre){alert('Elegí el pasajero o escribí su nombre.');return}pid=passengerId(nombre,$('almaAsTel').value)}
 const p=state.passengers.find(x=>x.id===pid);if(p&&$('almaAsTel').value&&!p.phone)p.phone=$('almaAsTel').value;
 const dest=$('almaAsDest').value.trim(),plan=$('almaAsPlan').value.trim(),n=1+ALMA_AS_COMP.filter(x=>x!==pid).length;
 let b=ALMA_AS_EDIT?findBooking(ALMA_AS_EDIT):null;const nuevo=!b;
 if(nuevo){b={id:uid(),kind:'asistencia',status:'Abierta',extensions:[]};captureSeller(b);b.owner=currentDemoOperator()}
 if(!nuevo&&paid(b)>venta+0.001){alert('El precio no puede ser menor a lo ya cobrado ('+money(paid(b),b.currency)+').');return}
 Object.assign(b,{client:nombre,passengerId:pid,phone:$('almaAsTel').value,companions:ALMA_AS_COMP.filter(x=>x!==pid),tour:'Asistencia '+(/assist/i.test(plan)?plan:'Assisto'+(plan?' '+plan:''))+(dest?' · '+dest:''),
  departure:desde,returnDate:hasta,total:venta,currency:mon,operator:'Assisto',operatorRef:$('almaAsVoucher').value.trim(),stage:$('almaAsEstado').value,notes:$('almaAsNotas').value,
  assistDest:dest,assistPlan:plan,assistPax:n,solAssist:'SI',assistance:[/assist/i.test(plan)?plan:['Assisto',plan].filter(Boolean).join(' · '),$('almaAsVoucher').value.trim()?'Voucher '+$('almaAsVoucher').value.trim():''].filter(Boolean).join(' · ')});
 if(neto!=null)b.assistNet=neto;
 if(nuevo)state.bookings.unshift(b);
 const pr=almaAsProv();let comp=almaAsComp(b);
 if(neto>0&&pr){const datos={providerId:pr.id,provider:pr.name,operationKey:'B:'+b.id,bookingId:b.id,passengerId:pid,supplierRef:b.operatorRef,category:'Asistencia al viajero',concept:'Asistencia · '+nombre+(n>1?' + '+(n-1):'')+' · '+(plan||'Assisto'),amount:neto,currency:mon,notes:'Cargado desde Asistencia al viajero',auto:true};
  if(comp){if(paidSupplier(comp)>neto+0.001){alert('Ya se pagó a Assisto más que ese neto. No se cambió el compromiso.')}else Object.assign(comp,datos)}
  else state.expenses.unshift({id:uid(),...datos,depositDueDate:'',depositAmount:'',dueDate:desde||'',liquidaciones:[]})}
 else if(neto>0&&!pr)alert('No está cargado el proveedor Assisto: la venta se guardó, pero el compromiso hay que cargarlo a mano.');
 audit(nuevo?'Asistencia vendida':'Asistencia modificada','Asistencia',nombre+' · '+b.tour);save();closeDialog('almaAsDialog');
 notify(nuevo?'Asistencia registrada. Ya podés cobrarla.':'Asistencia actualizada');almaAsRender()});

function almaAsVig(b){const h=almaAsHoy();if(b.departure>h)return '<span class="alma-as-vig fut">Próxima</span>';if(b.returnDate&&b.returnDate<h)return '<span class="alma-as-vig ven">Vencida</span>';return '<span class="alma-as-vig">Vigente</span>'}
window.almaAsRender=()=>{if(!$('almaAsTabla'))return;const q=almaNorm($('almaAsQ')?.value||'').trim(),ver=$('almaAsVer')?.value||'',h=almaAsHoy(),isAdmin=adminView();
 const todas=state.bookings.filter(b=>b.kind==='asistencia');
 const lista=todas.filter(b=>accountStatus(b)!=='Baja'||ver==='').filter(b=>ver!=='vig'||!b.returnDate||b.returnDate>=h).filter(b=>ver!=='saldo'||balance(b)>0.001)
  .filter(b=>!q||almaNorm([b.client,b.assistDest,b.assistPlan,b.operatorRef,...(b.companions||[]).map(almaAsPaxNom)].join(' ')).includes(q))
  .sort((a,b)=>String(a.departure||'').localeCompare(String(b.departure||'')));
 $('almaAsInfo').textContent=lista.length===todas.length?todas.length+' asistencias':lista.length+' de '+todas.length;
 const heads=['Pasajero/s','Cobertura','Vigencia','Importes'].concat(isAdmin?['Neto / ganancia']:[]).concat(['Acción']);
 table('almaAsTabla',heads,lista.map(b=>{const c=b.currency||'USD',n=1+(b.companions||[]).length,comp=almaAsComp(b),neto=comp?Number(comp.amount):Number(b.assistNet)||0,d=almaAsDias(b.departure,b.returnDate);
  return '<tr><td><b>'+esc(b.client)+'</b>'+((b.companions||[]).length?'<span class="sub">+ '+esc(b.companions.map(almaAsPaxNom).join(', '))+'</span>':'')+sellerDetail(b)+'</td>'
  +'<td>'+esc(b.assistPlan||'Assisto')+'<span class="sub">'+esc(b.assistDest||'')+(b.operatorRef?' · Voucher '+esc(b.operatorRef):'')+'</span><span class="sub">'+esc(b.stage||'')+'</span></td>'
  +'<td>'+fmt(b.departure)+' → '+fmt(b.returnDate)+'<span class="sub">'+(d>0?d+' días · ':'')+n+' pax</span>'+almaAsVig(b)+'</td>'
  +'<td><b>'+money(total(b),c)+'</b><span class="sub">Cobrado '+money(paid(b),c)+'</span><span class="sub"'+(balance(b)>0.001?' style="color:#b42318;font-weight:600"':'')+'>Saldo '+money(balance(b),c)+'</span></td>'
  +(isAdmin?'<td>'+(neto?money(neto,c)+'<span class="sub"><b>Gana '+money(Number(b.total)-neto,c)+'</b></span>'+(comp?'<span class="sub">Pagado a Assisto '+money(paidSupplier(comp),c)+'</span>':''):'<span class="sub">Sin neto</span>')+'</td>':'')
  +'<td><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn tiny" type="button" onclick="openPayment(&quot;'+b.id+'&quot;)" '+(payable(b)?'':'disabled')+'>Cobrar</button><button class="btn ghost tiny" type="button" onclick="almaAsAbrir(&quot;'+b.id+'&quot;)">✎ Editar</button>'+'<button class="btn ghost tiny" type="button" onclick="almaVouDeReserva(&quot;'+b.id+'&quot;)">🎫 Voucher</button>'+(window.almaVerReserva?'<button class="btn ghost tiny" type="button" onclick="almaVerReserva(&quot;'+b.id+'&quot;)">👁 Ver</button>':'')+'</div></td></tr>'}),
  'Todavía no hay asistencias'+(todas.length?' con ese filtro':'. Tocá «+ Nueva asistencia» para registrar la primera'))};
{const o=renderFlights;renderFlights=(...a)=>{const r=o(...a);almaAsRender();return r}}
