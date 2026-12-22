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
 +'.vcup{position:relative;border:3px solid #2f2a8f;border-radius:4px;margin:0 0 16px;break-inside:avoid;page-break-inside:avoid;background:#fff}'
 +'.vcup table{width:100%;border-collapse:collapse;table-layout:fixed}.vcup td{border:1.5px solid #2f2a8f;padding:6px 9px;vertical-align:middle;font-size:12px}'
 +'.vcup .vlogo{text-align:center}.vcup .vlogo img{height:44px}.vcup .vlogo div{font-size:10.5px;line-height:1.35;margin-top:3px}.vcup .k{font-size:11.5px;color:#333}.vcup .v{font-weight:700;font-size:13px}'
 +'.vcup .vtot{text-align:center}.vcup .vtot .k{font-size:10px;display:block}.vcup .vtot .v{font-size:15px}'
 +'.vcup .vsrv{font-size:12.5px;line-height:1.55;font-weight:700;text-transform:uppercase;white-space:pre-wrap;padding:8px 10px}.vcup .vsrv i{font-style:italic;font-weight:600;letter-spacing:.06em;text-decoration:underline;text-transform:none}'
 +'.vcup .vnota{font-size:11px;font-weight:700;white-space:pre-wrap;background:#ececec}.vcup .vfirma{text-align:center;font-size:11px;line-height:1.4;height:74px;vertical-align:bottom}'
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
