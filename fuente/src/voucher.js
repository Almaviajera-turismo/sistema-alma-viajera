/* ---------- 🎫 Vouchers de servicios ----------
   Formato de la agencia: un CUPÓN por prestador (receptivo de traslados y excursiones, cada hotel, etc.),
   con «Sírvase suministrar los siguientes servicios», fechas de in/out con vuelos o ingreso y noches,
   nota operativa y datos del prestador; más una carta opcional al pasajero con recomendaciones.
   Numeración correlativa del servidor (V-000001). Tabla vouchers (online.js → window.almaVou). No se borran: se anulan. */
pageTitles.vouchers='Vouchers';
const ALMA_VOU_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>';
const almaVouRec=d=>(d.cupones||[]).find(c=>c.tipo==='servicios'&&c.prestador)?.prestador;
const ALMA_VOU_TIPOS={servicios:'Traslados y excursiones',alojamiento:'Alojamiento',otro:'Otro servicio'};
const ALMA_VOU_NOTA={servicios:'RECONFIRMAR VUELOS 24 HS ANTES DE LA PARTIDA. COMUNICAR AL OPERADOR SI HAY CAMBIOS.\n*No se incluyen entradas a Parques, Museos, Tasas, etc., ni servicios no especificados.',alojamiento:'*CHECK IN 14:00 HS.  /  CHECK OUT 10:00 HS.',otro:''};
const ALMA_VOU_CSS='.vou-doc{font-family:Arial,Helvetica,sans-serif;color:#222;background:#fff;width:760px;margin:0 auto;padding:14px 18px;box-sizing:border-box}.vou-doc *{box-sizing:border-box}'
 +'.vcup{position:relative;border:3px solid #2f2a8f;border-radius:4px;margin:0 0 13px;break-inside:avoid;page-break-inside:avoid;background:#fff}'
 +'.vcup table{width:100%;border-collapse:collapse;table-layout:fixed}.vcup td{border:1.5px solid #2f2a8f;padding:5px 8px;vertical-align:middle;font-size:12px}'
 +'.vcup .vlogo{text-align:center}.vcup .vlogo img{height:38px}.vcup .vlogo div{font-size:10.5px;line-height:1.35;margin-top:3px}.vcup .k{font-size:11.5px;color:#333}.vcup .v{font-weight:700;font-size:13px}'
 +'.vcup .vtot{text-align:center}.vcup .vtot .k{font-size:10px;display:block}.vcup .vtot .v{font-size:15px}'
 +'.vcup .vsrv{font-size:12px;line-height:1.5;font-weight:700;text-transform:uppercase;white-space:pre-wrap;padding:6px 9px}.vcup .vsrv i{font-style:italic;font-weight:600;letter-spacing:.06em;text-decoration:underline;text-transform:none}'
 +'.vcup .vnota{font-size:11px;font-weight:700;white-space:pre-wrap;background:#ececec}.vcup .vfirma{text-align:center;font-size:11px;line-height:1.35;height:56px;vertical-align:bottom}'
 +'.vcup .vprest{font-size:12px;line-height:1.45}.vcup .vprest b{font-size:13.5px;letter-spacing:.04em}.vcup .vprest .a{font-weight:700;margin-right:8px}'
 +'.vcup .vno{position:absolute;top:-10px;right:10px;background:#fff;padding:0 6px;font-size:10px;font-weight:700;color:#2f2a8f}'
 +'.vcarta{font-size:13px;line-height:1.5;padding:10px 26px;break-before:page;page-break-before:always}.vcarta img{height:58px}.vcarta h2{text-align:center;text-decoration:underline;font-size:16px;margin:22px 0 24px}.vcarta p{margin:0 0 12px;text-align:justify;white-space:pre-wrap}.vcarta .t{font-weight:700;text-decoration:underline}.vcarta .fin{text-align:right;font-weight:700;font-style:italic;margin-top:26px}'
 +'.vou-anul{position:absolute;top:18%;left:0;right:0;text-align:center;font-size:90px;font-weight:900;color:rgba(180,35,24,.2);transform:rotate(-16deg);pointer-events:none;z-index:2}.vou-doc{position:relative}';
let ALMA_VOU=[],ALMA_VOU_CUR=null,ALMA_VOU_D=null;
{const re=document.querySelector('nav [data-page="reservas"]')||document.querySelector('[data-page="reservas"]');
 if(re&&!document.querySelector('[data-page="vouchers"]')){re.insertAdjacentHTML('afterend','<button data-page="vouchers">'+ALMA_VOU_SVG+'<span>Vouchers</span></button>');re.nextElementSibling.addEventListener('click',()=>switchPage('vouchers'))}
 const sec=$('reservas');if(sec&&!$('vouchers'))sec.insertAdjacentHTML('afterend','<section class="page" id="vouchers"><p class="description">Vouchers para el pasajero con un cupón por prestador (receptivo, hoteles, etc.) y la carta de recomendaciones. Se arman con los datos de la reserva, tienen numeración propia y salen en PDF para WhatsApp o impresos.</p>'
  +'<div class="panel"><div class="panelhead"><h2>Vouchers emitidos</h2><button class="btn" type="button" onclick="almaVouElegir()">+ Nuevo voucher</button></div>'
  +'<div class="alma-as-filtros"><input type="search" id="almaVouQ" placeholder="🔍 Buscar número, pasajero, programa o prestador" oninput="almaVouLista()"><span class="sub" id="almaVouInfo"></span></div><div id="almaVouTabla"><p class="empty">Cargando…</p></div></div></section>');
 document.body.insertAdjacentHTML('beforeend',
  '<dialog id="almaVouPick" class="dialog"><div class="modalhead"><h2>Nuevo voucher</h2><button class="btn ghost tiny" type="button" onclick="goBack()">← Volver</button></div><div class="modalbody"><label class="field">¿De qué reserva?<select id="almaVouRes"></select></label><p class="hint">Se completa solo con los datos de la reserva (pasajeros, hoteles, fechas). Después podés editar todo.</p></div><div class="modalfoot"><button class="btn plain" type="button" onclick="closeDialog(\'almaVouPick\')">Cancelar</button><button class="btn ghost" type="button" onclick="closeDialog(\'almaVouPick\');almaVouNuevo(null)">Sin reserva</button><button class="btn" type="button" onclick="almaVouArmar()">Armar voucher</button></div></dialog>'
  +'<dialog id="almaVouDialog" class="dialog alma-vou-dlg"><div class="modalhead"><h2 id="almaVouTit">Voucher</h2><button class="btn ghost tiny" type="button" onclick="goBack()">← Volver</button></div><div class="modalbody">'
  +'<div id="almaVouAviso"></div><div class="formgrid">'
  +'<label class="field full">Pasajero (como figura en el voucher)<input data-v="pasajero" placeholder="Ej.: MONTAÑEZ GRACIELA & ACTE."></label>'
  +'<label class="field">Total pasajeros<input type="number" min="1" data-v="totalPax"></label><label class="field">Programa<input data-v="programa" placeholder="Ej.: Ushuaia y El Calafate"></label>'
  +'<label class="field">Firma (operador / emisor)<input data-v="firma" placeholder="Ej.: JUAN ALBERTO FERRERI"></label><label class="field">File<input data-v="file"></label></div>'
  +'<h4 class="alma-vou-h">Cupones (uno por prestador)</h4><div id="almaVouCup"></div>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost tiny" type="button" onclick="almaVouAddCup(\'servicios\')">+ Traslados y excursiones</button><button class="btn ghost tiny" type="button" onclick="almaVouAddCup(\'alojamiento\')">+ Alojamiento</button><button class="btn ghost tiny" type="button" onclick="almaVouAddCup(\'otro\')">+ Otro servicio</button></div>'
  +'<h4 class="alma-vou-h">Carta al pasajero</h4><label class="alma-vou-chk"><input type="checkbox" data-v="cartaOn"> Incluir la hoja de recomendaciones</label>'
  +'<div class="formgrid" id="almaVouCartaBox"><label class="field full">Título<input data-v="cartaTitulo"></label><label class="field full">Texto <small class="hint">(los títulos en MAYÚSCULAS seguidos de «:» salen subrayados)</small><textarea data-v="cartaTexto" rows="9"></textarea></label><div class="full"><button class="btn ghost tiny" type="button" onclick="almaVouRegenCarta()">↻ Rehacer el texto con los datos de los cupones</button></div></div>'
  +'<datalist id="almaVouPrestList"></datalist>'
  +'<h4 class="alma-vou-h">Vista previa</h4><div class="alma-vou-prev"><div id="almaVouPaper"></div></div></div>'
  +'<div class="modalfoot"><button class="btn plain" type="button" id="almaVouAnular" onclick="almaVouAnular()" style="margin-right:auto;color:#b42318">Anular</button><button class="btn ghost" type="button" onclick="almaVouSalida(\'print\')">🖨 Imprimir</button><button class="btn ghost" type="button" onclick="almaVouSalida(\'pdf\')">⬇ PDF</button><button class="btn" type="button" id="almaVouGuardarBtn" onclick="almaVouGuardar()">Guardar voucher</button></div></dialog>');
 const st=document.createElement('style');st.textContent='.alma-vou-h{margin:16px 0 8px}.alma-vou-dlg{width:min(900px,96vw)}.alma-vou-anul{color:#b42318;font-weight:700}.alma-vou-chk{display:flex;gap:8px;align-items:center;font-weight:600;margin:0 0 8px}'
  +'.alma-vcup-ed{border:1px solid var(--line,#e5e1ee);border-radius:12px;padding:10px 12px;margin:0 0 10px;background:var(--panel,#fff)}.alma-vcup-ed .hd{display:flex;gap:8px;align-items:center;margin:0 0 8px;flex-wrap:wrap}.alma-vcup-ed .hd b{flex:1}.alma-vcup-ed .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}.alma-vcup-ed label{font-size:12px;font-weight:600;display:flex;flex-direction:column;gap:3px}.alma-vcup-ed .full{grid-column:1/-1}.alma-vcup-ed textarea{min-height:64px}'
  +'.alma-vou-prev{overflow:auto;border:1px solid var(--line,#e5e1ee);border-radius:12px;background:#f6f5f9;padding:10px;max-height:70vh}'+ALMA_VOU_CSS;document.head.appendChild(st)}
{const o=window.switchPage;window.switchPage=(id,...a)=>{const r=o(id,...a);if(id==='vouchers')almaVouCargar();return r}}

const almaVouNum=n=>'V-'+String(n||0).padStart(6,'0');
const almaVouF=d=>{if(!d)return '';const [y,m,dd]=String(d).slice(0,10).split('-');return dd&&m&&y?dd+' / '+m+' / '+y:''};
const almaVouNoches=(a,b)=>a&&b?Math.max(0,Math.round((Date.parse(b)-Date.parse(a))/864e5)):'';
async function almaVouCargar(){if(!window.almaVou){$('almaVouTabla').innerHTML='<p class="empty">Necesita el sistema en línea.</p>';return}
 try{ALMA_VOU=await window.almaVou.listar()}catch(e){$('almaVouTabla').innerHTML='<p class="empty">No se pudo cargar: '+esc(e.message)+'</p>';return}almaVouLista()}
window.almaVouLista=()=>{if(!$('almaVouTabla'))return;const q=almaNorm($('almaVouQ')?.value||'').trim();
 const l=ALMA_VOU.filter(v=>!q||almaNorm([almaVouNum(v.numero),v.numero,v.pasajero,v.datos?.programa,v.datos?.file,...(v.datos?.cupones||[]).map(c=>c.prestador)].join(' ')).includes(q));
 $('almaVouInfo').textContent=l.length+' voucher'+(l.length===1?'':'s');
 table('almaVouTabla',['Número','Pasajero','Programa','Cupones','Acción'],l.map(v=>{const d=v.datos||{},cs=d.cupones||[],fs=cs.map(c=>c.in).filter(Boolean).sort();
  return '<tr><td><b>'+almaVouNum(v.numero)+'</b>'+(v.anulado?'<span class="sub alma-vou-anul">ANULADO</span>':'')+'<span class="sub">'+fmt(String(v.creado).slice(0,10))+' · '+esc(v.creado_por||'')+'</span></td><td>'+esc(d.pasajero||v.pasajero||'')+'<span class="sub">'+esc(d.totalPax||'')+' pax</span></td><td>'+esc(d.programa||'')+(fs[0]?'<span class="sub">Desde '+fmt(fs[0])+'</span>':'')+(d.file?'<span class="sub">File '+esc(d.file)+'</span>':'')+'</td>'
  +'<td>'+cs.length+'<span class="sub">'+esc(cs.map(c=>c.prestador).filter(Boolean).join(' · '))+'</span></td><td><button class="btn ghost tiny" type="button" onclick="almaVouAbrir(&quot;'+v.id+'&quot;)">Abrir</button></td></tr>'}),'Todavía no hay vouchers. Tocá «+ Nuevo voucher».')};
window.almaVouArmar=()=>{const v=$('almaVouRes').value;if(!v){alert('Elegí la reserva');return}closeDialog('almaVouPick');almaVouNuevo(v)};
window.almaVouElegir=()=>{const bs=state.bookings.filter(b=>accountStatus(b)!=='Baja').slice().sort((a,b)=>String(b.departure||findGroup(b.groupId)?.departure||'').localeCompare(String(a.departure||findGroup(a.groupId)?.departure||'')));
 $('almaVouRes').innerHTML='<option value="">Elegí la reserva</option>'+bs.map(b=>'<option value="'+esc(b.id)+'">'+esc(b.client)+' · '+esc(trip(b))+' · '+esc(bookingFile(b))+'</option>').join('');almaBuscadorReset('almaVouRes');openDlg('almaVouPick')};

/* Prestadores ya usados en otros vouchers: autocompletan dirección y teléfonos */
function almaVouPrestadores(){const m={};ALMA_VOU.forEach(v=>(v.datos?.cupones||[]).forEach(c=>{if(c.prestador&&(c.direccion||c.tel))m[c.prestador.trim().toUpperCase()]={prestador:c.prestador,direccion:c.direccion||'',tel:c.tel||''}}));return m}
function almaVouCup(tipo,extra){return Object.assign({tipo,prestador:'',direccion:'',tel:'',in:'',inVuelo:'',out:'',outVuelo:'',servicios:'',nota:ALMA_VOU_NOTA[tipo]||'',ref:''},extra||{})}
function almaVouCarta(d){const hoteles=(d.cupones||[]).filter(c=>c.tipo==='alojamiento'&&c.prestador).map(c=>c.prestador),rec=almaVouRec(d)||'el operador receptivo';
 return 'Señores pasajeros:\n\nCon la presente les recordamos algunos aspectos informados oportunamente al momento de su reserva, a fin del óptimo desarrollo de su viaje.\n\n'
  +'VUELOS: sugerimos realizar el chequeo de sus vuelos con 24 hs. de anticipación. Si hubiere alguna modificación en relación a lo informado al momento de su reserva, por favor comunicarlo a '+rec+'.\n\n'
  +'TRASLADOS Y EXCURSIONES: serán prestados por '+rec+', cuyos datos constan en cada voucher. El día de arribo serán esperados en el aeropuerto por personal de la empresa con clara identificación (Alma Viajera o sus propios nombres) para ser trasladados al hotel. En ese momento recibirán la información de días y horarios de las excursiones programadas y del traslado del día de partida. No están incluidas las entradas a Parques, Museos, Tasas de Puerto, etc.\n\nAlma Viajera Turismo no se responsabiliza por las excursiones opcionales que los pasajeros contraten por su cuenta en destino.\n\n'
  +'ALOJAMIENTO: '+(hoteles.length?'según lo previsto en '+hoteles.join(' y ')+'. ':'')+'El check in en general es a las 14 hs.; si llegan antes y el hotel tiene las habitaciones disponibles, podrán ingresar de manera anticipada. El check out es a las 10 hs. Tanto al ingreso como al egreso pueden dejar el equipaje en custodia en conserjería para aprovechar su tiempo libre.'}
function almaVouDesde(b){const g=b?.kind==='grupal'?findGroup(b.groupId):null;
 const base={reservaId:b?.id||null,pasajero:'',totalPax:1,programa:'',firma:'',file:'',cupones:[],cartaOn:true,cartaAuto:true,cartaTitulo:'',cartaTexto:''};
 if(!b){base.cupones=[almaVouCup('servicios')];base.cartaTexto=almaVouCarta(base);return base}
 const p=state.passengers.find(x=>x.id===b.passengerId),acomp=almaSolAcomp(b),nom=String(p?.name||b.client||'').trim();
 const partes=nom.includes(',')?nom.split(',').map(s=>s.trim()):(w=>w.length>1?[w.slice(-1)[0],w.slice(0,-1).join(' ')]:[nom,''])(nom.split(/\s+/));
 const n=1+acomp.length,desde=g?g.departure:b.departure,hasta=g?g.returnDate:b.returnDate,fc=d=>almaVouF(d).replace(/ /g,'');
 base.pasajero=(partes.filter(Boolean).join(' ')+(n>2?' & ACTES.':n===2?' & ACTE.':'')).toUpperCase();base.totalPax=Number(b.pax)||n;
 base.programa=g?.name||b.tour||trip(b);base.firma=String(b.operator||'').toUpperCase();base.file=bookingFile(b)==='—'?'':bookingFile(b);
 base.cupones.push(almaVouCup('servicios',{in:desde||'',out:hasta||'',servicios:'TRASLADO AEROPUERTO / HOTEL '+fc(desde)+'   ///   TRASLADO HOTEL / AEROPUERTO '+fc(hasta)}));
 const hoteles=String(b.solHotel||b.hotel||'').split(/\s*(?:\/|\+|,|\by\b)\s*/i).map(s=>s.trim()).filter(Boolean),hab=String(b.room||b.roomType||'DOBLE').toUpperCase(),meal=(m=>({'DES.':'DESAYUNO','MAP':'MEDIA PENSIÓN','PC':'PENSIÓN COMPLETA','SIN COMIDAS':''}[m]??m))(String(almaSolMealSel(b)||b.meals||'').toUpperCase());
 hoteles.forEach((h,i)=>base.cupones.push(almaVouCup('alojamiento',{prestador:h.toUpperCase(),in:i===0?desde||'':'',out:i===hoteles.length-1?hasta||'':'',servicios:'ALOJAMIENTO EN 01 HABITACIÓN '+hab+(meal?' CON '+meal:'')})));
 const pr=almaVouPrestadores();base.cupones.forEach(c=>{const m=pr[c.prestador.toUpperCase()];if(m){c.direccion=m.direccion;c.tel=m.tel}});
 base.cartaTitulo=(base.programa||'').toUpperCase()+(desde?' '+fc(desde):'');base.cartaTexto=almaVouCarta(base);return base}
window.almaVouNuevo=id=>{ALMA_VOU_CUR=null;ALMA_VOU_D=almaVouDesde(id?findBooking(id):null);const prev=id?ALMA_VOU.filter(v=>v.reserva_id===id&&!v.anulado):[];
 $('almaVouAviso').innerHTML=prev.length?'<p class="hint" style="margin:0 0 10px">Esta reserva ya tiene '+prev.map(v=>'<a href="#" onclick="event.preventDefault();almaVouAbrir(&quot;'+v.id+'&quot;)">'+almaVouNum(v.numero)+'</a>').join(', ')+'. Si guardás, se emite uno nuevo.</p>':'';almaVouMostrar()};
window.almaVouDeReserva=async id=>{if(window.almaVou&&!ALMA_VOU.length){try{ALMA_VOU=await window.almaVou.listar()}catch(e){}}almaVouNuevo(id)};
window.almaVouAbrir=async id=>{if(window.almaVou&&!ALMA_VOU.some(x=>x.id===id)){try{ALMA_VOU=await window.almaVou.listar()}catch(e){}}const v=ALMA_VOU.find(x=>x.id===id);if(!v)return;ALMA_VOU_CUR=v;ALMA_VOU_D=JSON.parse(JSON.stringify(v.datos||{}));ALMA_VOU_D.cupones=ALMA_VOU_D.cupones||[];
 $('almaVouAviso').innerHTML=v.anulado?'<p class="hint alma-vou-anul" style="margin:0 0 10px">Voucher anulado el '+fmt(String(v.anulado).slice(0,10))+(v.anulado_por?' por '+esc(v.anulado_por):'')+'.</p>':'';almaVouMostrar()};
function almaVouMostrar(){const d=ALMA_VOU_D,v=ALMA_VOU_CUR;$('almaVouTit').textContent=v?'Voucher '+almaVouNum(v.numero):'Nuevo voucher';
 document.querySelectorAll('#almaVouDialog [data-v]').forEach(el=>{if(el.type==='checkbox')el.checked=!!d[el.dataset.v];else el.value=d[el.dataset.v]??''});
 $('almaVouAnular').style.display=v&&!v.anulado?'':'none';$('almaVouGuardarBtn').style.display=v?.anulado?'none':'';$('almaVouGuardarBtn').textContent=v?'Guardar cambios':'Guardar y numerar';
 $('almaVouPrestList').innerHTML=Object.values(almaVouPrestadores()).map(p=>'<option value="'+esc(p.prestador)+'">').join('');
 almaVouFilas();almaVouPrev();if(!$('almaVouDialog').open)openDlg('almaVouDialog')}
function almaVouFilas(){const d=ALMA_VOU_D,cs=d.cupones,inp=(i,f,lab,x)=>{x=x||{};return '<label'+(x.full?' class="full"':'')+'>'+lab+(x.area?'<textarea data-i="'+i+'" data-f="'+f+'" rows="'+(x.rows||3)+'">'+esc(cs[i][f]||'')+'</textarea>':'<input data-i="'+i+'" data-f="'+f+'"'+(x.type?' type="'+x.type+'"':'')+(x.list?' list="'+x.list+'"':'')+(x.ph?' placeholder="'+esc(x.ph)+'"':'')+' value="'+esc(cs[i][f]||'')+'">')+'</label>'};
 $('almaVouCup').innerHTML=cs.map((c,i)=>{const alo=c.tipo==='alojamiento',n=almaVouNoches(c.in,c.out);
  return '<div class="alma-vcup-ed"><div class="hd"><b>Cupón '+(i+1)+' · '+ALMA_VOU_TIPOS[c.tipo]+'</b><button class="btn ghost tiny" type="button" onclick="almaVouMover('+i+',-1)" '+(i?'':'disabled')+'>↑</button><button class="btn ghost tiny" type="button" onclick="almaVouMover('+i+',1)" '+(i<cs.length-1?'':'disabled')+'>↓</button><button class="btn ghost tiny" type="button" onclick="almaVouQuitarCup('+i+')">🗑</button></div><div class="g">'
  +inp(i,'prestador',alo?'Hotel (prestador)':'Prestador (receptivo)',{list:'almaVouPrestList',ph:alo?'Ej.: CAP POLONIO HOTEL - USHUAIA':'Ej.: TIEMPO LIBRE'})+inp(i,'direccion','Dirección',{ph:'Calle, número, ciudad'})+inp(i,'tel','Teléfonos',{ph:'Tel. / WhatsApp / Guardia'})
  +inp(i,'in',alo?'Ingreso al hotel':'Transfer in',{type:'date'})+(alo?'':inp(i,'inVuelo','Vuelo de llegada',{ph:'Ej.: AR 1878'}))
  +inp(i,'out',alo?'Salida del hotel':'Transfer out',{type:'date'})+(alo?'<label>Duración<input data-dur disabled value="'+(n!==''?n+' noches':'')+'"></label>':inp(i,'outVuelo','Vuelo de regreso',{ph:'Ej.: AR 1895'}))
  +inp(i,'ref','Referencia / Nº de reserva',{ph:'Ej.: 91136'})
  +inp(i,'servicios','Sírvase suministrar los siguientes servicios',{area:1,full:1,rows:3})+inp(i,'nota','Nota (sale resaltada)',{area:1,full:1,rows:2})+'</div></div>'}).join('')||'<p class="empty">Agregá al menos un cupón.</p>';
 $('almaVouCartaBox').style.display=d.cartaOn?'':'none'}
window.almaVouAddCup=t=>{almaVouLeer();const ult=ALMA_VOU_D.cupones.slice(-1)[0];ALMA_VOU_D.cupones.push(almaVouCup(t,t==='alojamiento'&&ult?{in:ult.out||ult.in||''}:{}));almaVouFilas();almaVouPrev();$('almaVouCup').lastElementChild?.scrollIntoView({block:'nearest'})};
window.almaVouQuitarCup=i=>{if(!confirm('¿Quitar el cupón '+(i+1)+'?'))return;almaVouLeer();ALMA_VOU_D.cupones.splice(i,1);almaVouFilas();almaVouPrev()};
window.almaVouMover=(i,dir)=>{almaVouLeer();const cs=ALMA_VOU_D.cupones,j=i+dir;if(j<0||j>=cs.length)return;[cs[i],cs[j]]=[cs[j],cs[i]];almaVouFilas();almaVouPrev()};
function almaVouLeer(){const d=ALMA_VOU_D;if(!d)return;document.querySelectorAll('#almaVouDialog [data-v]').forEach(el=>{d[el.dataset.v]=el.type==='checkbox'?el.checked:el.value});
 document.querySelectorAll('#almaVouCup [data-i][data-f]').forEach(el=>{const c=d.cupones[el.dataset.i];if(c)c[el.dataset.f]=el.value})}
$('almaVouDialog')?.addEventListener('input',e=>{const t=e.target;if(t.closest('.alma-vou-prev'))return;if(t.dataset.v==='cartaTexto')ALMA_VOU_D.cartaAuto=false;almaVouLeer();
 if(t.dataset.f==='in'||t.dataset.f==='out'){const box=t.closest('.alma-vcup-ed'),c=ALMA_VOU_D.cupones[t.dataset.i],du=box?.querySelector('[data-dur]');if(du&&c){const n=almaVouNoches(c.in,c.out);du.value=n!==''?n+' noches':''}}
 almaVouAutoCarta();almaVouPrev()});
function almaVouAutoCarta(){const d=ALMA_VOU_D;if(!d?.cartaAuto)return;const t=almaVouCarta(d);if(t!==d.cartaTexto){d.cartaTexto=t;const el=document.querySelector('#almaVouDialog [data-v="cartaTexto"]');if(el&&document.activeElement!==el)el.value=t}}
window.almaVouRegenCarta=()=>{almaVouLeer();const d=ALMA_VOU_D;if(d.cartaTexto&&!d.cartaAuto&&!confirm('Se reemplaza el texto de la carta por el armado con los datos de los cupones. ¿Seguir?'))return;d.cartaAuto=true;d.cartaTexto=almaVouCarta(d);const el=document.querySelector('#almaVouDialog [data-v="cartaTexto"]');if(el)el.value=d.cartaTexto;almaVouPrev()};
$('almaVouDialog')?.addEventListener('change',e=>{const t=e.target;if(t.closest('.alma-vou-prev'))return;almaVouLeer();
 if(t.dataset.f==='prestador'){const c=ALMA_VOU_D.cupones[t.dataset.i],m=almaVouPrestadores()[String(t.value).trim().toUpperCase()],box=t.closest('.alma-vcup-ed');
  if(c&&m){for(const k of ['direccion','tel'])if(!c[k]&&m[k]){c[k]=m[k];const el=box?.querySelector('[data-f="'+k+'"]');if(el)el.value=m[k]}}almaVouAutoCarta()}
 if(t.dataset.v==='cartaOn')$('almaVouCartaBox').style.display=t.checked?'':'none';almaVouPrev()});

function almaVouSrvTxt(c){const alo=c.tipo==='alojamiento',n=almaVouNoches(c.in,c.out),fc=d=>almaVouF(d).replace(/ /g,'');let s=c.servicios||'';
 if(alo&&n!==''&&!/NOCHE/i.test(s))s=String(n).padStart(2,'0')+' NOCHES DE '+s;
 if(alo&&c.in&&c.out&&!/\bDEL\b/i.test(s))s+=' DEL '+fc(c.in)+' AL '+fc(c.out);return s}
function almaVouCupHtml(d,c,i,v){const alo=c.tipo==='alojamiento',n=almaVouNoches(c.in,c.out),total=(d.cupones||[]).length;
 const fila2=alo?'<td><span class="k">Ingreso al hotel: </span><span class="v">'+esc(almaVouF(c.in))+'</span></td><td colspan="2"><span class="k">Duración: </span><span class="v">'+(n!==''?String(n).padStart(2,'0')+' NOCHES':'')+'</span></td>'
  :'<td><span class="k">Transfer In: </span><span class="v">'+esc(almaVouF(c.in))+(c.inVuelo?'&nbsp;&nbsp; '+esc(c.inVuelo):'')+'</span></td><td colspan="2"><span class="k">Transfer Out: </span><span class="v">'+esc(almaVouF(c.out))+(c.outVuelo?'&nbsp;&nbsp; '+esc(c.outVuelo):'')+'</span></td>';
 return '<div class="vcup"><span class="vno">Voucher Nº '+(v?almaVouNum(v.numero):'(sin numerar)')+(total>1?' · Cupón '+(i+1)+' de '+total:'')+'</span><table><colgroup><col style="width:27%"><col style="width:30%"><col style="width:30%"><col style="width:13%"></colgroup>'
  +'<tr><td class="vlogo" rowspan="2"><img src="'+LOGO+'" alt="Alma Viajera Turismo"><div>Cerrito 228, 8º A, Buenos Aires<br>☎ 11 2671 3436 / 11 4992 4267</div></td><td colspan="2"><span class="k">Nombre del Pasajero: </span><span class="v">'+esc(d.pasajero||'')+'</span></td><td class="vtot"><span class="k">Total Pax:</span><span class="v">'+esc(String(d.totalPax||'').padStart(2,'0'))+'</span></td></tr>'
  +'<tr>'+fila2+'</tr>'
  +'<tr><td colspan="4" class="vsrv"><i>Sírvase suministrar los siguientes servicios:</i> '+esc(almaVouSrvTxt(c))+(c.ref?'  —  (REF: '+esc(c.ref)+')':'')+'</td></tr>'
  +(c.nota?'<tr><td colspan="4" class="vnota">'+esc(c.nota)+'</td></tr>':'')
  +'<tr><td colspan="2" class="vfirma">'+(d.firma?esc(d.firma)+'<br>':'')+'por Alma Viajera E.V. y T.'+(d.file?'<br><span style="color:#666">File '+esc(d.file)+'</span>':'')+'</td><td colspan="2" class="vprest"><span class="a">A:</span><b>'+esc(c.prestador||'')+'</b>'+(c.direccion?'<br>'+esc(c.direccion):'')+(c.tel?'<br>'+esc(c.tel):'')+'</td></tr></table></div>'}
function almaVouCartaHtml(d){const txt=String(d.cartaTexto||'').split(/\n{2,}/).map(p=>{const m=p.match(/^([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ \/.,&-]{2,40}):\s*/);return '<p>'+(m?'<span class="t">'+esc(m[1])+'</span>: '+esc(p.slice(m[0].length)):esc(p))+'</p>'}).join('');
 return '<div class="vcarta"><img src="'+LOGO+'" alt="Alma Viajera Turismo"><h2>'+esc(d.cartaTitulo||'')+'</h2>'+txt+'<div class="fin">¡Buen viaje!</div></div>'}
function almaVouPaperHtml(d,v){return '<div class="vou-doc" id="almaVouDoc">'+(v?.anulado?'<div class="vou-anul">ANULADO</div>':'')+(d.cupones||[]).map((c,i)=>almaVouCupHtml(d,c,i,v)).join('')+(d.cartaOn?almaVouCartaHtml(d):'')+'</div>'}
function almaVouPrev(){const el=$('almaVouPaper');if(!el)return;el.innerHTML=almaVouPaperHtml(ALMA_VOU_D,ALMA_VOU_CUR);
 requestAnimationFrame(()=>{const w=el.parentNode.clientWidth-20,doc=$('almaVouDoc');if(doc&&w&&w<760)doc.style.zoom=(w/760).toFixed(3)})}
window.almaVouGuardar=async(silencio)=>{almaVouLeer();const d=ALMA_VOU_D;
 if(!String(d.pasajero||'').trim()){alert('Completá el nombre del pasajero.');return false}
 if(!(d.cupones||[]).some(c=>c.prestador||c.servicios)){alert('Cargá al menos un cupón con el prestador y los servicios.');return false}
 if(ALMA_VOU_CUR?.anulado)return true;
 const btn=$('almaVouGuardarBtn');btn.disabled=true;
 try{const v=ALMA_VOU_CUR?await window.almaVou.guardar(ALMA_VOU_CUR.id,d.pasajero,d):await window.almaVou.crear(d.reservaId,d.pasajero,d);
  if(!v)throw new Error('No tenés permiso para guardar el voucher.');
  const i=ALMA_VOU.findIndex(x=>x.id===v.id);if(i>=0)ALMA_VOU[i]=v;else ALMA_VOU.unshift(v);ALMA_VOU_CUR=v;
  $('almaVouTit').textContent='Voucher '+almaVouNum(v.numero);btn.textContent='Guardar cambios';$('almaVouAnular').style.display='';$('almaVouAviso').innerHTML='';
  almaVouPrev();almaVouLista();if(silencio!==true)notify('Voucher '+almaVouNum(v.numero)+' guardado');return true}
 catch(e){alert('No se pudo guardar el voucher: '+e.message);return false}finally{btn.disabled=false}};
window.almaVouAnular=async()=>{const v=ALMA_VOU_CUR;if(!v||v.anulado)return;if(!confirm('¿Anular el voucher '+almaVouNum(v.numero)+'? Queda en la lista marcado como anulado.'))return;
 try{const n=await window.almaVou.anular(v.id);const i=ALMA_VOU.findIndex(x=>x.id===v.id);if(i>=0)ALMA_VOU[i]=n;almaVouAbrir(v.id);almaVouLista();notify('Voucher anulado')}catch(e){alert('No se pudo anular: '+e.message)}};
window.almaVouSalida=async tipo=>{if(!ALMA_VOU_CUR?.anulado&&!(await almaVouGuardar(true)))return;const v=ALMA_VOU_CUR,d=ALMA_VOU_D,nom='Voucher '+almaVouNum(v.numero)+' - '+String(d.pasajero||'').replace(/[&\\/:*?"<>|]/g,'').replace(/\s+/g,' ').trim();
 const html=almaVouPaperHtml(d,v);
 if(tipo==='print'){const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0';document.body.appendChild(f);
  const w=f.contentWindow;w.document.open();w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>'+esc(nom)+'</title><style>@page{size:A4;margin:8mm}body{margin:0}'+ALMA_VOU_CSS+'.vou-doc{width:100%;padding:8px 0 0}</style></head><body>'+html+'</body></html>');w.document.close();
  const go=()=>{try{w.focus();w.print()}catch(e){window.print()}setTimeout(()=>f.remove(),60000)};Promise.all([...w.document.images].map(im=>im.complete?1:new Promise(r=>{im.onload=im.onerror=r}))).then(()=>setTimeout(go,150));return}
 try{if(!window.html2canvas)await almaJs(ALMA_H2C);if(!window.jspdf)await almaJs(ALMA_JSPDF);
  const box=document.createElement('div');box.style.cssText='position:fixed;left:-12000px;top:0;background:#fff';box.innerHTML='<style>'+ALMA_VOU_CSS+'</style>'+html;document.body.appendChild(box);
  try{const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'}),W=194,X=8,TOP=10,MAX=289;let y=TOP,hay=false;
   const pegar=async(el,nueva)=>{const cv=await window.html2canvas(el,{scale:2,backgroundColor:'#ffffff',logging:false});let h=cv.height*W/cv.width,w=W;
    if(h>MAX-TOP){w=W*(MAX-TOP)/h;h=MAX-TOP}
    if(hay&&(nueva||y+h>MAX)){doc.addPage();y=TOP}
    doc.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',X+(W-w)/2,y,w,h);y+=h+6;hay=true};
   for(const el of box.querySelectorAll('.vcup'))await pegar(el,false);
   const ca=box.querySelector('.vcarta');if(ca)await pegar(ca,true);
   doc.save(nom+'.pdf')}finally{box.remove()}
 }catch(e){alert('No se pudo generar el PDF: '+e.message)}};

/* ---------- 📎 Adjuntar voucher: lee un voucher hecho afuera (Word .doc/.docx o PDF) y lo pasa al formato del sistema ----------
   Todo se lee en el navegador, sin IA ni servicios pagos. El archivo original queda guardado junto al voucher. */
/* Texto de un .doc binario (Word 97-2003): el cuerpo suele estar guardado como texto de 8 bits (cp1252) o UTF-16.
   Se toman las tiras de caracteres legibles y se elige la versión con más palabras clave de voucher. */
const ALMA_CP1252={128:'€',130:'‚',131:'ƒ',132:'„',133:'…',134:'†',135:'‡',136:'ˆ',137:'‰',138:'Š',139:'‹',140:'Œ',142:'Ž',145:'‘',146:'’',147:'“',148:'”',149:'•',150:'–',151:'—',152:'˜',153:'™',154:'š',155:'›',156:'œ',158:'ž',159:'Ÿ'};
function almaVouDocTexto(u8){
 const ok=c=>c===9||c===13||c===11||c===7||(c>=32&&c<127)||c>=160||ALMA_CP1252[c];
 let a='',run='';const flush=()=>{if(run.replace(/[\s\x07]/g,'').length>=4&&!/^(.)\1{5,}$/.test(run.trim()))a+=run+'\n';run=''};
 for(let i=0;i<u8.length;i++){const c=u8[i];if(ok(c)&&c!==255&&c!==0)run+=c===7?'\n':c===11?'\n':c===13?'\n':(ALMA_CP1252[c]||String.fromCharCode(c));else flush()}flush();
 let b='';run='';for(let i=0;i+1<u8.length;i+=2){const c=u8[i]|(u8[i+1]<<8);if(c===9||c===13||c===7||c===11||(c>=32&&c<0xd800&&c!==0xffff))run+=c===7||c===11||c===13?'\n':String.fromCharCode(c);else{if(run.replace(/\s/g,'').length>=6)b+=run+'\n';run=''}}if(run.replace(/\s/g,'').length>=6)b+=run;
 let b2='';run='';for(let i=1;i+1<u8.length;i+=2){const c=u8[i]|(u8[i+1]<<8);if(c===9||c===13||c===7||c===11||(c>=32&&c<0xd800&&c!==0xffff))run+=c===7||c===11||c===13?'\n':String.fromCharCode(c);else{if(run.replace(/\s/g,'').length>=6)b2+=run+'\n';run=''}}
 const score=t=>(t.match(/Pasajero|Sírvase|Total Pax|Transfer|Ingreso al hotel|Duraci/gi)||[]).length;
 return [a,b,b2].sort((x,y)=>score(y)-score(x))[0]}
const almaVouLimpia=s=>String(s||'').replace(/-{3,}/g,' ').replace(/[ \t\u00a0]+/g,' ').replace(/\s*\n\s*/g,'\n').trim();
function almaVouFecha(s){const m=String(s||'').match(/(\d{1,2})\s*[\/.-]\s*(\d{1,2})\s*[\/.-]\s*(\d{2,4})/);if(!m)return '';let y=m[3].length===2?'20'+m[3]:m[3];return y+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}
function almaVouSuma(d,n){if(!d||!n)return '';const t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+Number(n));return t.toISOString().slice(0,10)}
/* Arma los datos del voucher (cupones + carta) a partir del texto del voucher adjunto */
function almaVouParse(txt){
 txt=String(txt||'').replace(/\r/g,'\n').replace(/[\x07\x0b\f]/g,'\n').split('\n').filter(l=>!/SHAPE|MERGEFORMAT|INCLUDEPICTURE|HYPERLINK|Cerrito\s+228|2671\s*3436|4992\s*4267/i.test(l)).join('\n');
 const partes=txt.split(/(?=Nombre\s+del\s+Pasajero\s*:)/i).filter(p=>/Nombre\s+del\s+Pasajero\s*:/i.test(p));
 const res={pasajero:'',totalPax:'',firma:'',cupones:[],cartaOn:false,cartaAuto:false,cartaTitulo:'',cartaTexto:''};
 let resto='';
 partes.forEach((p,i)=>{
  const un=p.replace(/\s+/g,' ');
  const pax=(p.match(/Nombre\s+del\s+Pasajero\s*:\s*([^\n]+)/i)||[])[1]||'';
  const tot=(un.match(/Total\s+Pax\s*:?\s*(\d{1,3})/i)||[])[1]||'';
  const c={tipo:'servicios',prestador:'',direccion:'',tel:'',in:'',inVuelo:'',out:'',outVuelo:'',servicios:'',nota:'',ref:''};
  const tin=un.match(/Transfer\s+In\s*:\s*(\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{2,4})\s*([A-Z0-9]{1,3}\s?\d{2,5})?/i),tout=un.match(/Transfer\s+Out\s*:\s*(\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{2,4})\s*([A-Z0-9]{1,3}\s?\d{2,5})?/i);
  const ing=un.match(/Ingreso\s+al\s+hotel\s*:\s*(\d{1,2}\s*\/\s*\d{1,2}\s*\/\s*\d{2,4})/i),dur=un.match(/Duraci[oó]n\s*:\s*(\d{1,3})\s*NOCHES?/i);
  if(ing){c.tipo='alojamiento';c.in=almaVouFecha(ing[1]);if(dur)c.out=almaVouSuma(c.in,dur[1])}
  if(tin){c.in=almaVouFecha(tin[1]);c.inVuelo=(tin[2]||'').trim()}if(tout){c.out=almaVouFecha(tout[1]);c.outVuelo=(tout[2]||'').trim()}
  // servicios: desde «Sírvase…» hasta la firma / «A:»
  let s=(p.match(/S[ií]rvase\s+suministrar\s+los\s+siguientes\s+servicios\s*:\s*([\s\S]*?)(?=\n[^\n]*por\s+Alma\s+Viajera|\n\s*A\s*:\s|$)/i)||[])[1]||'';
  const ref=s.match(/\(?\s*REF\s*[:.]?\s*([A-Z0-9]+(?:-[A-Z0-9]+)*)\s*\)?/i)||s.match(/RESERVA\s*N[°ºo]?\s*[:.]?\s*([A-Z0-9]+(?:-[A-Z0-9]+)*)/i);if(ref){c.ref=ref[1];s=s.replace(ref[0],' ')}
  // nota: desde RECONFIRMAR / *CHECK / *No se incluyen
  const k=s.search(/RECONFIRMAR|\*\s*CHECK|\*\s*No\s+se\s+incluyen|CHECK\s+IN/i);let nota='';if(k>=0){nota=s.slice(k);s=s.slice(0,k)}
  c.servicios=almaVouLimpia(s).replace(/\n/g,' ').replace(/\s*\/\/\/\s*/g,'  ///  ').trim();
  c.nota=almaVouLimpia(nota).replace(/\s*(\*No se incluyen)/i,'\n$1').replace(/OUT(\d)/i,'OUT $1');
  if(c.tipo==='alojamiento'&&dur&&c.servicios&&!/^\d+\s*NOCHES/i.test(c.servicios)){}
  else if(c.tipo==='alojamiento')c.servicios=c.servicios.replace(/^\d+\s*NOCHES\s+DE\s+/i,'').replace(/\s+DEL\s+\d{1,2}\s*(AL\s+\d{1,2}\/\d{1,2}\/\d{2,4}|\/.*)$/i,'').replace(/\s+DEL\s+\d.*$/i,'');
  const fi=almaVouLimpia((p.match(/\n\s*([^\n]*?)\s*por\s+Alma\s+Viajera/i)||[])[1]||'');if(fi&&!res.firma)res.firma=fi;
  const sinFirma=t=>res.firma?t.split('\n').filter(l=>l.trim()!==res.firma).join('\n').trim():t;c.nota=sinFirma(c.nota);c.servicios=sinFirma(c.servicios);
  // prestador: después de «A:»
  const pm=p.match(/\n\s*A\s*:\s*([\s\S]*)$/);
  if(pm){const L=almaVouLimpia(pm[1]).split(/\n|\t/).map(x=>x.trim()).filter(Boolean);
   const cuerpo=[],tels=[];let nom='';
   for(const l of L){if(/^(Se[ñn]ores pasajeros|USHUAIA|EL CALAFATE)\b/.test(l)&&nom&&cuerpo.length+tels.length>=1)break;if(!nom){nom=l;continue}if(/\b(TE|TEL|Tel[eé]fono|Whats?app|Guardia|Cel)\b|\+?\d[\d\s-]{6,}/i.test(l))tels.push(l);else if(cuerpo.length<2)cuerpo.push(l);if(tels.length>=2)break}
   c.prestador=nom.replace(/\s+/g,' ').trim();c.direccion=cuerpo.join(' - ');c.tel=tels.join(' · ').replace(/\s{2,}/g,' · ').trim();
   if(i===partes.length-1)resto=pm[1]}
  if(!res.pasajero)res.pasajero=almaVouLimpia(pax);if(!res.totalPax)res.totalPax=String(Number(tot)||'');
  res.cupones.push(c)});
 // carta al pasajero: desde «Señores pasajeros» hasta «Buen viaje»
 const cm=txt.match(/([^\n]{4,80})\n+\s*Se[ñn]ores\s+pasajeros[\s\S]*?(?=¡?\s*Buen\s+viaje|$)/i);
 if(cm){const ini=txt.indexOf(cm[0]);const cuerpo=cm[0].slice(cm[1].length);
  res.cartaOn=true;res.cartaTitulo=cm[1].trim();
  res.cartaTexto=cuerpo.replace(/\r/g,'').split(/\n\s*\n|\n(?=[A-ZÁÉÍÓÚÑ ]{4,}:)/).map(x=>x.replace(/\s*\n\s*/g,' ').replace(/^\.\s*$/,'').trim()).filter(Boolean).join('\n\n')}
 return res}
async function almaVouDocxTexto(buf){const u8=new Uint8Array(buf),dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
 let e=-1;for(let i=u8.length-22;i>=Math.max(0,u8.length-66000);i--)if(dv.getUint32(i,true)===0x06054b50){e=i;break}if(e<0)throw new Error('El archivo .docx está dañado');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true),xml='';const dec=new TextDecoder('utf-8');
 for(let k=0;k<n;k++){const met=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),fl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=dec.decode(u8.subarray(p+46,p+46+fl));p+=46+fl+xl+cl;
  if(!/^word\/(document|header\d*|footer\d*)\.xml$/.test(name))continue;const lfl=dv.getUint16(lo+26,true),lxl=dv.getUint16(lo+28,true),data=u8.subarray(lo+30+lfl+lxl,lo+30+lfl+lxl+cs);
  let raw=data;if(met===8){const ds=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));raw=new Uint8Array(await new Response(ds).arrayBuffer())}
  if(name==='word/document.xml')xml=dec.decode(raw)+xml}
 return xml.replace(/<w:tab\/>/g,'\t').replace(/<w:br[^>]*\/>/g,'\n').replace(/<\/w:p>/g,'\n').replace(/<\/w:tc>/g,'\n').replace(/<w:instrText[^>]*>[\s\S]*?<\/w:instrText>/g,'').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&')}

async function almaVouPdfTexto(buf){if(!window.pdfjsLib)await almaJs('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js');const L=window.pdfjsLib;if(!L.GlobalWorkerOptions.workerSrc)L.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
 const pdf=await L.getDocument({data:new Uint8Array(buf)}).promise;let out='';
 for(let n=1;n<=pdf.numPages;n++){const tc=await (await pdf.getPage(n)).getTextContent(),filas=[];
  for(const it of tc.items){if(!it.str)continue;const y=Math.round(it.transform[5]),x=it.transform[4];let f=filas.find(r=>Math.abs(r.y-y)<=3);if(!f)filas.push(f={y,its:[]});f.its.push({x,s:it.str,w:it.width||0})}
  filas.sort((a,b)=>b.y-a.y).forEach(f=>{f.its.sort((a,b)=>a.x-b.x);let l='',fin=null;for(const i of f.its){if(fin!=null&&i.x-fin>25)l+='\n';else if(fin!=null&&i.x-fin>2)l+=' ';l+=i.s;fin=i.x+i.w}out+=l+'\n'});out+='\n'}
 return out}
let ALMA_VOU_ADJ=null,ALMA_VOU_FILE=null;const almaVouCupN=n=>n+(n===1?' cupón':' cupones');
{const head=document.querySelector('#vouchers .panelhead');if(head&&!$('almaVouAdjBtn')){head.querySelector('button')?.insertAdjacentHTML('beforebegin','<button class="btn ghost" type="button" id="almaVouAdjBtn" onclick="$(\'almaVouAdjFile\').click()" style="margin-right:8px">📎 Adjuntar voucher</button>');
  head.insertAdjacentHTML('beforeend','<input type="file" id="almaVouAdjFile" accept=".doc,.docx,.pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf" hidden>')}
 const btn=$('almaVouAdjBtn');if(btn)btn.setAttribute('onclick','almaVouAdjElegir()');
 $('almaVouAdjFile')?.addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)almaVouAdjLeer(f)})}
window.almaVouAdjElegir=()=>$('almaVouAdjFile').click();
async function almaVouAdjLeer(file){const ext=String(file.name.split('.').pop()||'').toLowerCase();let txt='';
 try{const buf=await file.arrayBuffer();
  if(ext==='docx')txt=await almaVouDocxTexto(buf);else if(ext==='pdf')txt=await almaVouPdfTexto(buf);else if(ext==='doc')txt=almaVouDocTexto(new Uint8Array(buf));
  else{alert('Adjuntá el voucher en Word (.doc o .docx) o en PDF.');return}}
 catch(e){alert('No se pudo leer el archivo: '+e.message);return}
 const d=almaVouParse(txt);
 if(!d.cupones.length){if(confirm('No encontré cupones con el formato de voucher («Nombre del Pasajero», «Sírvase suministrar los siguientes servicios»…) en «'+file.name+'».\n\n¿Querés armar el voucher a mano y dejar el archivo adjunto igual?')){ALMA_VOU_ADJ={datos:null,file};almaVouAdjReserva(null)}return}
 ALMA_VOU_ADJ={datos:d,file};
 const ap=almaNorm(String(d.pasajero||'').replace(/&.*$/,'')).split(/\s+/).filter(w=>w.length>2);
 const cand=state.bookings.filter(b=>accountStatus(b)!=='Baja'&&ap.length&&almaNorm([b.client,...almaViajeros(b).map(i=>almaPax(i)?.name)].join(' ')).includes(ap[0]));
 almaVouAdjReserva(cand)}
function almaVouAdjReserva(cand){almaVouElegir();$('almaVouPick').addEventListener('close',()=>setTimeout(()=>{ALMA_VOU_ADJ=null},0),{once:true});const s=$('almaVouRes');
 if(cand&&cand.length){const fs=d=>d.cupones?.map(c=>c.in).filter(Boolean).sort()[0]||'',f0=fs(ALMA_VOU_ADJ.datos||{}),dep=b=>b.departure||findGroup(b.groupId)?.departure||'';
  const mejor=cand.slice().sort((a,b)=>Math.abs(Date.parse(dep(a)||'2100-01-01')-Date.parse(f0||'2000-01-01'))-Math.abs(Date.parse(dep(b)||'2100-01-01')-Date.parse(f0||'2000-01-01')))[0];s.value=mejor.id;const q=$('almaVouResBuscar');if(q)q.value=''}
 const h=document.querySelector('#almaVouPick .hint');if(h)h.innerHTML=ALMA_VOU_ADJ?.datos?'Leí <b>'+esc(ALMA_VOU_ADJ.file.name)+'</b>: '+almaVouCupN(ALMA_VOU_ADJ.datos.cupones.length)+' para <b>'+esc(ALMA_VOU_ADJ.datos.pasajero||'')+'</b> — Elegí a qué reserva corresponde'+(cand&&cand.length?' (ya marqué la que coincide)':'')+'.':'Elegí a qué reserva corresponde el voucher adjunto.'}
const almaVouNuevoBase=window.almaVouNuevo;
window.almaVouNuevo=id=>{const adj=ALMA_VOU_ADJ;ALMA_VOU_ADJ=null;ALMA_VOU_FILE=adj?.file||null;
 if(!adj){const h=document.querySelector('#almaVouPick .hint');if(h)h.textContent='Se completa solo con los datos de la reserva (pasajeros, hoteles, fechas). Después podés editar todo.';return almaVouNuevoBase(id)}
 almaVouNuevoBase(id);const b=id?findBooking(id):null,base=ALMA_VOU_D,d=adj.datos;
 if(d){ALMA_VOU_D=Object.assign({},base,{pasajero:d.pasajero||base.pasajero,totalPax:d.totalPax||base.totalPax,firma:d.firma||base.firma,cupones:d.cupones,cartaOn:d.cartaOn,cartaAuto:!d.cartaOn,cartaTitulo:d.cartaOn?d.cartaTitulo:base.cartaTitulo,cartaTexto:d.cartaOn?d.cartaTexto:almaVouCarta(Object.assign({},base,{cupones:d.cupones}))});
  if(!b){const ins=d.cupones.map(c=>c.in).filter(Boolean).sort();ALMA_VOU_D.reservaId=null}}
 $('almaVouAviso').innerHTML='<p class="hint" style="margin:0 0 10px;background:#eef7ee;border-radius:10px;padding:8px 10px">📎 '+(d?'Pasé el voucher adjunto <b>'+esc(adj.file.name)+'</b> al formato del sistema ('+almaVouCupN(d.cupones.length)+(d.cartaOn?' + carta':'')+'). <b>Revisá los datos</b> y tocá «Guardar y numerar».':'Archivo adjunto: <b>'+esc(adj.file.name)+'</b>. Completá los cupones a mano.')+' El archivo original queda guardado con el voucher.</p>'+$('almaVouAviso').innerHTML;
 almaVouMostrar()};
{const g=window.almaVouGuardar;window.almaVouGuardar=async(...a)=>{const f=ALMA_VOU_FILE;
  if(f&&ALMA_VOU_D&&!ALMA_VOU_D.original&&window.almaVouAdjArch){try{const path=await window.almaVouAdjArch.subir(f);ALMA_VOU_D.original={path,nombre:f.name}}catch(e){if(!confirm('No se pudo guardar el archivo original ('+e.message+'). ¿Guardar el voucher igual?'))return false}}
  const r=await g(...a);if(r)ALMA_VOU_FILE=null;almaVouOrig();return r}}
window.almaVouOrigAbrir=()=>{const o=ALMA_VOU_D?.original;if(o)window.almaVouAdjArch.abrir(o.path,o.nombre)};
function almaVouOrig(){let el=$('almaVouOrig');const o=ALMA_VOU_D?.original;if(!el){$('almaVouAviso')?.insertAdjacentHTML('afterend','<div id="almaVouOrig"></div>');el=$('almaVouOrig')}
 el.innerHTML=o?'<p class="hint" style="margin:0 0 10px">📎 Voucher original: <a href="#" onclick="event.preventDefault();almaVouOrigAbrir()">'+esc(o.nombre)+'</a></p>':''}
{const m=almaVouMostrar;almaVouMostrar=(...a)=>{const r=m(...a);almaVouOrig();return r}}
