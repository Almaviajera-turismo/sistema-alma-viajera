/* ---------- 🎫 Vouchers de servicios ----------
   Voucher para entregar al pasajero (PDF o impreso), con numeración correlativa del servidor (V-000001).
   Se arma desde una reserva (pasajeros, fechas, hotel, transporte, aéreo, asistencia, operador) y se puede editar.
   Tabla vouchers (online.js → window.almaVou). No se borran: se anulan. Va dentro del script principal. */
pageTitles.vouchers='Vouchers';
const ALMA_VOU_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>';
const ALMA_VOU_TIPOS=['Alojamiento','Traslado','Excursión','Transporte','Aéreo','Asistencia al viajero','Crucero','Entradas','Otro'];
const ALMA_VOU_IND='Presentar este voucher al prestador de cada servicio junto con el documento de identidad. Los horarios de traslados y excursiones se confirman en destino.';
const ALMA_VOU_EMER='Alma Viajera Turismo · Tel. 1126713436 / 1149924267 · info@almaviajeraturismo.com';
const ALMA_VOU_CSS='.alma-sol .vno{font-size:18px;font-weight:800;color:#5b2c8c}.alma-sol .vsec{margin-top:14px}.alma-sol .vpax td,.alma-sol .vsrv td{height:auto}.alma-sol .vnote{border:1.5px solid #8b6db5;border-radius:12px;padding:9px 12px;font-size:11.5px;line-height:1.5;font-weight:600;white-space:pre-wrap}'
 +'.alma-sol .vanul{position:absolute;top:40%;left:0;right:0;text-align:center;font-size:80px;font-weight:900;color:rgba(180,35,24,.22);transform:rotate(-18deg);pointer-events:none}.alma-sol{position:relative}';
let ALMA_VOU=[],ALMA_VOU_CUR=null,ALMA_VOU_D=null;
{const re=document.querySelector('nav [data-page="reservas"]')||document.querySelector('[data-page="reservas"]');
 if(re&&!document.querySelector('[data-page="vouchers"]')){re.insertAdjacentHTML('afterend','<button data-page="vouchers">'+ALMA_VOU_SVG+'<span>Vouchers</span></button>');re.nextElementSibling.addEventListener('click',()=>switchPage('vouchers'))}
 const sec=$('reservas');if(sec&&!$('vouchers'))sec.insertAdjacentHTML('afterend','<section class="page" id="vouchers"><p class="description">Vouchers de servicios para entregar al pasajero, en PDF para WhatsApp o impresos. Se arman con los datos de la reserva y tienen numeración propia.</p>'
  +'<div class="panel"><div class="panelhead"><h2>Vouchers emitidos</h2><button class="btn" type="button" onclick="almaVouElegir()">+ Nuevo voucher</button></div>'
  +'<div class="alma-as-filtros"><input type="search" id="almaVouQ" placeholder="🔍 Buscar número, pasajero o programa" oninput="almaVouLista()"><span class="sub" id="almaVouInfo"></span></div><div id="almaVouTabla"><p class="empty">Cargando…</p></div></div></section>');
 document.body.insertAdjacentHTML('beforeend',
  '<dialog id="almaVouPick" class="dialog"><div class="modalhead"><h2>Nuevo voucher</h2><button class="btn ghost tiny" type="button" onclick="goBack()">← Volver</button></div><div class="modalbody"><label class="field">¿De qué reserva?<select id="almaVouRes"></select></label><p class="hint">Se completa solo con los datos de la reserva. Después podés editar todo.</p></div><div class="modalfoot"><button class="btn plain" type="button" onclick="closeDialog(\'almaVouPick\')">Cancelar</button><button class="btn ghost" type="button" onclick="closeDialog(\'almaVouPick\');almaVouNuevo(null)">Sin reserva</button><button class="btn" type="button" onclick="almaVouArmar()">Armar voucher</button></div></dialog>'
  +'<dialog id="almaVouDialog" class="dialog alma-vou-dlg"><div class="modalhead"><h2 id="almaVouTit">Voucher</h2><button class="btn ghost tiny" type="button" onclick="goBack()">← Volver</button></div><div class="modalbody">'
  +'<div id="almaVouAviso"></div><div class="formgrid">'
  +'<label class="field">Programa / viaje<input data-v="programa"></label><label class="field">Destino<input data-v="destino"></label>'
  +'<label class="field">Desde<input type="date" data-v="desde"></label><label class="field">Hasta<input type="date" data-v="hasta"></label>'
  +'<label class="field">Operador<input data-v="operador"></label><label class="field">Localizador / reserva del operador<input data-v="localizador"></label>'
  +'<label class="field">File<input data-v="file"></label><label class="field">Fecha de emisión<input type="date" data-v="emision"></label></div>'
  +'<h4 class="alma-vou-h">Pasajeros</h4><div id="almaVouPax"></div><button class="btn ghost tiny" type="button" onclick="almaVouAdd(\'pasajeros\')">+ Agregar pasajero</button>'
  +'<h4 class="alma-vou-h">Servicios incluidos</h4><div id="almaVouSrv"></div><button class="btn ghost tiny" type="button" onclick="almaVouAdd(\'servicios\')">+ Agregar servicio</button>'
  +'<div class="formgrid" style="margin-top:12px"><label class="field full">Indicaciones para el pasajero<textarea data-v="indicaciones" rows="3"></textarea></label><label class="field full">Contacto de emergencia<input data-v="emergencia"></label></div>'
  +'<h4 class="alma-vou-h">Vista previa</h4><div class="alma-vou-prev"><div id="almaVouPaper"></div></div></div>'
  +'<div class="modalfoot"><button class="btn plain" type="button" id="almaVouAnular" onclick="almaVouAnular()" style="margin-right:auto;color:#b42318">Anular</button><button class="btn ghost" type="button" onclick="almaVouSalida(\'print\')">🖨 Imprimir</button><button class="btn ghost" type="button" onclick="almaVouSalida(\'pdf\')">⬇ PDF</button><button class="btn" type="button" id="almaVouGuardarBtn" onclick="almaVouGuardar()">Guardar voucher</button></div></dialog>');
 const st=document.createElement('style');st.textContent='.alma-vou-h{margin:16px 0 6px}.alma-vou-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 6px;padding:6px;border:1px solid var(--line,#e5e1ee);border-radius:10px}.alma-vou-row input,.alma-vou-row select{flex:1;min-width:120px}.alma-vou-row input[type=date]{flex:0 1 150px}.alma-vou-row .w2{flex:2;min-width:200px}'
  +'.alma-vou-prev{overflow:auto;border:1px solid var(--line,#e5e1ee);border-radius:12px;background:#f6f5f9;padding:10px}.alma-vou-dlg{width:min(860px,96vw)}.alma-vou-anul{color:#b42318;font-weight:700}'
  +ALMA_VOU_CSS;document.head.appendChild(st)}
{const o=window.switchPage;window.switchPage=(id,...a)=>{const r=o(id,...a);if(id==='vouchers')almaVouCargar();return r}}

const almaVouNum=n=>'V-'+String(n||0).padStart(6,'0');
async function almaVouCargar(){if(!window.almaVou){$('almaVouTabla').innerHTML='<p class="empty">Necesita el sistema en línea.</p>';return}
 try{ALMA_VOU=await window.almaVou.listar()}catch(e){$('almaVouTabla').innerHTML='<p class="empty">No se pudo cargar: '+esc(e.message)+'</p>';return}almaVouLista()}
window.almaVouLista=()=>{if(!$('almaVouTabla'))return;const q=almaNorm($('almaVouQ')?.value||'').trim();
 const l=ALMA_VOU.filter(v=>!q||almaNorm([almaVouNum(v.numero),v.numero,v.pasajero,v.datos?.programa,v.datos?.destino,v.datos?.file].join(' ')).includes(q));
 $('almaVouInfo').textContent=l.length+' voucher'+(l.length===1?'':'s');
 table('almaVouTabla',['Número','Pasajero/s','Programa','Fechas','Acción'],l.map(v=>{const d=v.datos||{};
  return '<tr><td><b>'+almaVouNum(v.numero)+'</b>'+(v.anulado?'<span class="sub alma-vou-anul">ANULADO</span>':'')+'<span class="sub">'+fmt(String(v.creado).slice(0,10))+' · '+esc(v.creado_por||'')+'</span></td><td>'+esc(v.pasajero||'')+'</td><td>'+esc(d.programa||'')+'<span class="sub">'+esc(d.destino||'')+(d.file?' · File '+esc(d.file):'')+'</span></td><td>'+fmt(d.desde)+(d.hasta?' → '+fmt(d.hasta):'')+'</td>'
  +'<td><button class="btn ghost tiny" type="button" onclick="almaVouAbrir(&quot;'+v.id+'&quot;)">Abrir</button></td></tr>'}),'Todavía no hay vouchers. Tocá «+ Nuevo voucher».')};
window.almaVouArmar=()=>{const v=$('almaVouRes').value;if(!v){alert('Elegí la reserva');return}closeDialog('almaVouPick');almaVouNuevo(v)};
window.almaVouElegir=()=>{const bs=state.bookings.filter(b=>accountStatus(b)!=='Baja').slice().sort((a,b)=>String(b.departure||findGroup(b.groupId)?.departure||'').localeCompare(String(a.departure||findGroup(a.groupId)?.departure||'')));
 $('almaVouRes').innerHTML='<option value="">Elegí la reserva</option>'+bs.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.client)+' · '+esc(trip(b))+' · '+esc(bookingFile(b))+'</option>').join('');almaBuscadorReset('almaVouRes');openDlg('almaVouPick')};

function almaVouDesde(b){const g=b?.kind==='grupal'?findGroup(b.groupId):null,hoy=new Date().toISOString().slice(0,10);
 if(!b)return {programa:'',destino:'',desde:'',hasta:'',operador:'',localizador:'',file:'',emision:hoy,pasajeros:[{nombre:'',doc:''}],servicios:[{tipo:'Alojamiento',detalle:'',desde:'',hasta:'',conf:''}],indicaciones:ALMA_VOU_IND,emergencia:ALMA_VOU_EMER};
 const p=state.passengers.find(x=>x.id===b.passengerId)||{name:b.client},pax=[p,...almaSolAcomp(b)].map(x=>({nombre:x.name||'',doc:almaSolDoc(x)}));
 const desde=g?g.departure:b.departure,hasta=g?g.returnDate:b.returnDate,exp=state.expenses.find(e=>e.bookingId===b.id||e.operationKey===(g?'G:'+g.id:'B:'+b.id));
 const srv=[],hotel=b.solHotel||b.hotel||'',hab=b.room||b.roomType||'',meal=almaSolMealSel(b)||b.meals||'';
 if(hotel)srv.push({tipo:'Alojamiento',detalle:hotel+(hab?' · Habitación '+hab:'')+(meal?' · '+meal:''),desde,hasta,conf:''});
 const tr=b.solTransport||b.transport||'';if(tr)srv.push({tipo:/aerol|latam|flybondi|jetsmart|\bgol\b|avianca|copa|iberia|american|united|emirates|air/i.test(tr)?'Aéreo':b.kind==='grupal'?'Transporte':'Traslado',detalle:tr,desde,hasta:'',conf:''});
 if(b.kind==='aereo'){const fl=state.flights.find(z=>z.bookingId===b.id);if(fl)srv.push({tipo:'Aéreo',detalle:fl.destination||'',desde:fl.departure||'',hasta:'',conf:fl.reference||''})}
 if(b.kind==='asistencia'||(b.solAssist==='SI'&&b.assistance))srv.push({tipo:'Asistencia al viajero',detalle:b.assistance||'Assisto',desde,hasta,conf:b.kind==='asistencia'?(b.operatorRef||''):''});
 if(!srv.length)srv.push({tipo:'Alojamiento',detalle:'',desde,hasta,conf:''});
 return {reservaId:b.id,programa:trip(b),destino:g?.destination||b.assistDest||'',desde,hasta,operador:b.operator||exp?.provider||'',localizador:b.operatorRef||exp?.supplierRef||'',file:bookingFile(b)==='—'?'':bookingFile(b),emision:hoy,pasajeros:pax,servicios:srv,indicaciones:ALMA_VOU_IND,emergencia:ALMA_VOU_EMER}}
window.almaVouNuevo=id=>{ALMA_VOU_CUR=null;ALMA_VOU_D=almaVouDesde(id?findBooking(id):null);const prev=id?ALMA_VOU.filter(v=>v.reserva_id===id&&!v.anulado):[];
 $('almaVouAviso').innerHTML=prev.length?'<p class="hint" style="margin:0 0 10px">Esta reserva ya tiene '+prev.map(v=>'<a href="#" onclick="event.preventDefault();almaVouAbrir(&quot;'+v.id+'&quot;)">'+almaVouNum(v.numero)+'</a>').join(', ')+'. Si guardás, se emite uno nuevo.</p>':'';almaVouMostrar()};
window.almaVouDeReserva=async id=>{if(window.almaVou&&!ALMA_VOU.length){try{ALMA_VOU=await window.almaVou.listar()}catch(e){}}almaVouNuevo(id)};
window.almaVouAbrir=id=>{const v=ALMA_VOU.find(x=>x.id===id);if(!v)return;ALMA_VOU_CUR=v;ALMA_VOU_D=JSON.parse(JSON.stringify(v.datos||{}));$('almaVouAviso').innerHTML=v.anulado?'<p class="hint alma-vou-anul" style="margin:0 0 10px">Voucher anulado el '+fmt(String(v.anulado).slice(0,10))+(v.anulado_por?' por '+esc(v.anulado_por):'')+'.</p>':'';almaVouMostrar()};
function almaVouMostrar(){const d=ALMA_VOU_D,v=ALMA_VOU_CUR;$('almaVouTit').textContent=v?'Voucher '+almaVouNum(v.numero):'Nuevo voucher';
 document.querySelectorAll('#almaVouDialog [data-v]').forEach(el=>{el.value=d[el.dataset.v]??''});
 $('almaVouAnular').style.display=v&&!v.anulado?'':'none';$('almaVouGuardarBtn').style.display=v?.anulado?'none':'';$('almaVouGuardarBtn').textContent=v?'Guardar cambios':'Guardar y numerar';
 almaVouFilas();almaVouPrev();if(!$('almaVouDialog').open)openDlg('almaVouDialog')}
function almaVouFilas(){const d=ALMA_VOU_D;
 $('almaVouPax').innerHTML=(d.pasajeros||[]).map((p,i)=>'<div class="alma-vou-row" data-l="pasajeros" data-i="'+i+'"><input class="w2" data-f="nombre" placeholder="Apellido y nombre" value="'+esc(p.nombre||'')+'"><input data-f="doc" placeholder="DNI / Pasaporte" value="'+esc(p.doc||'')+'"><button class="btn ghost tiny" type="button" onclick="almaVouQuitar(\'pasajeros\','+i+')">🗑</button></div>').join('');
 $('almaVouSrv').innerHTML=(d.servicios||[]).map((s,i)=>'<div class="alma-vou-row" data-l="servicios" data-i="'+i+'"><select data-f="tipo">'+ALMA_VOU_TIPOS.map(t=>'<option'+(s.tipo===t?' selected':'')+'>'+t+'</option>').join('')+'</select><input class="w2" data-f="detalle" placeholder="Detalle (hotel, habitación, régimen, horario…)" value="'+esc(s.detalle||'')+'"><input type="date" data-f="desde" title="Desde" value="'+esc(s.desde||'')+'"><input type="date" data-f="hasta" title="Hasta" value="'+esc(s.hasta||'')+'"><input data-f="conf" placeholder="Nº confirmación" value="'+esc(s.conf||'')+'"><button class="btn ghost tiny" type="button" onclick="almaVouQuitar(\'servicios\','+i+')">🗑</button></div>').join('')}
window.almaVouAdd=l=>{almaVouLeer();ALMA_VOU_D[l]=ALMA_VOU_D[l]||[];ALMA_VOU_D[l].push(l==='pasajeros'?{nombre:'',doc:''}:{tipo:'Traslado',detalle:'',desde:'',hasta:'',conf:''});almaVouFilas();almaVouPrev()};
window.almaVouQuitar=(l,i)=>{almaVouLeer();ALMA_VOU_D[l].splice(i,1);almaVouFilas();almaVouPrev()};
function almaVouLeer(){const d=ALMA_VOU_D;if(!d)return;document.querySelectorAll('#almaVouDialog [data-v]').forEach(el=>{d[el.dataset.v]=el.value});
 document.querySelectorAll('#almaVouDialog .alma-vou-row').forEach(r=>{const o=d[r.dataset.l]?.[r.dataset.i];if(o)r.querySelectorAll('[data-f]').forEach(el=>{o[el.dataset.f]=el.value})})}
$('almaVouDialog')?.addEventListener('input',e=>{if(e.target.closest('.alma-vou-prev'))return;almaVouLeer();almaVouPrev()});
$('almaVouDialog')?.addEventListener('change',e=>{if(e.target.closest('.alma-vou-prev'))return;almaVouLeer();almaVouPrev()});
function almaVouRango(a,b){a=almaSolFecha(a);b=almaSolFecha(b);return a&&b&&a!==b?a+' al '+b:a||b||''}
function almaVouPaperHtml(d,v){const pax=(d.pasajeros||[]).filter(p=>p.nombre||p.doc),srv=(d.servicios||[]).filter(s=>s.detalle||s.conf);
 return '<div class="alma-sol" id="almaVouDoc">'+(v?.anulado?'<div class="vanul">ANULADO</div>':'')
  +'<div class="sh"><img src="'+LOGO+'" alt="Alma Viajera Turismo"><div class="sc">Cerrito 228 - 8º piso – Of. A, Buenos Aires<br>Correo Electrónico: <b>info@almaviajeraturismo.com</b><br>Tel: 1126713436 / <b>1149924267</b> <b>www.almaviajeraturismo.com</b></div></div>'
  +'<div class="tit"><span class="lab">VOUCHER DE SERVICIOS</span><div style="text-align:right"><div class="vno">Nº '+(v?almaVouNum(v.numero):'(sin numerar)')+'</div><span class="k">Emisión: </span><span class="v">'+esc(almaSolFecha(d.emision))+'</span></div></div>'
  +'<div class="box"><div class="row"><div class="cell" style="flex:1.6"><span class="k">PROGRAMA: </span><span class="v">'+esc(d.programa||'')+'</span>'+(d.destino?'<br><span class="k">DESTINO: </span><span class="v">'+esc(d.destino)+'</span>':'')+'</div><div class="cell" style="flex:1"><span class="k">FECHAS: </span><span class="v">'+esc(almaVouRango(d.desde,d.hasta))+'</span>'+(d.file?'<br><span class="k">FILE: </span><span class="v">'+esc(d.file)+'</span>':'')+'</div></div>'
  +'<div class="row"><div class="cell" style="flex:1.6"><span class="k">OPERADOR: </span><span class="v">'+esc(d.operador||'')+'</span></div><div class="cell" style="flex:1"><span class="k">LOCALIZADOR: </span><span class="v">'+esc(d.localizador||'')+'</span></div></div></div>'
  +'<div class="vsec"><span class="lab">PASAJEROS ('+pax.length+')</span></div><div class="box vpax" style="margin-top:8px"><table><thead><tr><th style="width:8%">#</th><th>Apellido y nombre</th><th style="width:34%">Documento</th></tr></thead><tbody>'+(pax.map((p,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(p.nombre)+'</td><td>'+esc(p.doc)+'</td></tr>').join('')||'<tr><td></td><td></td><td></td></tr>')+'</tbody></table></div>'
  +'<div class="vsec"><span class="lab">SERVICIOS INCLUIDOS</span></div><div class="box vsrv" style="margin-top:8px"><table><thead><tr><th style="width:20%">Servicio</th><th>Detalle</th><th style="width:21%">Fechas</th><th style="width:16%">Confirmación</th></tr></thead><tbody>'+(srv.map(s=>'<tr><td>'+esc(s.tipo)+'</td><td>'+esc(s.detalle)+'</td><td>'+esc(almaVouRango(s.desde,s.hasta))+'</td><td>'+esc(s.conf||'')+'</td></tr>').join('')||'<tr><td></td><td></td><td></td><td></td></tr>')+'</tbody></table></div>'
  +(d.indicaciones?'<div class="vsec"><span class="lab" style="font-size:12px">INDICACIONES</span></div><div class="vnote" style="margin-top:6px">'+esc(d.indicaciones)+'</div>':'')
  +(d.emergencia?'<div class="vsec"><span class="lab" style="font-size:12px">CONTACTO DE EMERGENCIA</span></div><div class="vnote" style="margin-top:6px">'+esc(d.emergencia)+'</div>':'')
  +'<p style="font-size:9.5px;color:#666;margin-top:14px">Este voucher no es comprobante fiscal. Servicios sujetos a las condiciones generales y particulares del operador.'+(v?.creado_por?' · Emitido por '+esc(v.creado_por):'')+'</p></div>'}
function almaVouPrev(){const el=$('almaVouPaper');if(!el)return;el.innerHTML=almaVouPaperHtml(ALMA_VOU_D,ALMA_VOU_CUR);
 requestAnimationFrame(()=>{const w=el.parentNode.clientWidth-20,doc=$('almaVouDoc');if(doc&&w&&w<760)doc.style.zoom=(w/760).toFixed(3)})}
window.almaVouGuardar=async(silencio)=>{almaVouLeer();const d=ALMA_VOU_D,pas=(d.pasajeros||[]).map(p=>p.nombre).filter(Boolean).join(', ');
 if(!pas){alert('Cargá al menos un pasajero.');return false}
 if(!(d.servicios||[]).some(s=>s.detalle)){alert('Cargá al menos un servicio con su detalle.');return false}
 if(ALMA_VOU_CUR?.anulado)return true;
 const btn=$('almaVouGuardarBtn');btn.disabled=true;
 try{const v=ALMA_VOU_CUR?await window.almaVou.guardar(ALMA_VOU_CUR.id,pas,d):await window.almaVou.crear(d.reservaId,pas,d);
  if(!v)throw new Error('No tenés permiso para guardar el voucher.');
  const i=ALMA_VOU.findIndex(x=>x.id===v.id);if(i>=0)ALMA_VOU[i]=v;else ALMA_VOU.unshift(v);ALMA_VOU_CUR=v;
  $('almaVouTit').textContent='Voucher '+almaVouNum(v.numero);btn.textContent='Guardar cambios';$('almaVouAnular').style.display='';$('almaVouAviso').innerHTML='';
  almaVouPrev();almaVouLista();if(silencio!==true)notify('Voucher '+almaVouNum(v.numero)+' guardado');return true}
 catch(e){alert('No se pudo guardar el voucher: '+e.message);return false}finally{btn.disabled=false}};
window.almaVouAnular=async()=>{const v=ALMA_VOU_CUR;if(!v||v.anulado)return;if(!confirm('¿Anular el voucher '+almaVouNum(v.numero)+'? Queda en la lista marcado como anulado.'))return;
 try{const n=await window.almaVou.anular(v.id);const i=ALMA_VOU.findIndex(x=>x.id===v.id);if(i>=0)ALMA_VOU[i]=n;almaVouAbrir(v.id);almaVouLista();notify('Voucher anulado')}catch(e){alert('No se pudo anular: '+e.message)}};
function almaVouHtml(){const n=$('almaVouDoc').cloneNode(true);n.style.zoom='';return n.outerHTML}
window.almaVouSalida=async tipo=>{if(!ALMA_VOU_CUR?.anulado&&!(await almaVouGuardar(true)))return;const v=ALMA_VOU_CUR,nom='Voucher '+almaVouNum(v.numero)+' - '+String(v.pasajero||'').split(',')[0].replace(/[\\/:*?"<>|]/g,'');
 if(tipo==='print'){const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0';document.body.appendChild(f);
  const w=f.contentWindow;w.document.open();w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+esc(nom)+'</title><style>@page{size:A4;margin:8mm}'+ALMA_SOL_CSS+ALMA_VOU_CSS+'body{margin:0}</style></head><body>'+almaVouHtml()+'</body></html>');w.document.close();
  const go=()=>{almaUnaHoja(w);try{w.focus();w.print()}catch(e){window.print()}setTimeout(()=>f.remove(),60000)};const img=w.document.querySelector('img');if(img&&!img.complete)img.onload=go;else setTimeout(go,200);return}
 try{if(!window.html2canvas)await almaJs(ALMA_H2C);if(!window.jspdf)await almaJs(ALMA_JSPDF);
  const box=document.createElement('div');box.style.cssText='position:fixed;left:-12000px;top:0;background:#fff';box.innerHTML='<style>'+ALMA_VOU_CSS+'</style>'+almaVouHtml();document.body.appendChild(box);
  try{const cv=await window.html2canvas(box.querySelector('.alma-sol'),{scale:2,backgroundColor:'#ffffff',logging:false});
   const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'}),w=200,hp=287,hTot=cv.height*w/cv.width;
   if(hTot<=hp*1.08){const k=Math.min(1,hp/hTot);doc.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',(210-w*k)/2,5,w*k,hTot*k)}
   else{const pxPag=Math.floor(cv.width*hp/w);for(let y=0,pg=0;y<cv.height;y+=pxPag,pg++){const c=document.createElement('canvas');c.width=cv.width;c.height=Math.min(pxPag,cv.height-y);c.getContext('2d').drawImage(cv,0,-y);if(pg)doc.addPage();doc.addImage(c.toDataURL('image/jpeg',0.92),'JPEG',5,5,w,c.height*w/cv.width)}}
   doc.save(nom+'.pdf')}finally{box.remove()}
 }catch(e){alert('No se pudo generar el PDF: '+e.message)}};
