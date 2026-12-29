/* Alma Viajera · «📝 Solicitud de reserva»: el formulario oficial de la agencia, lleno con los datos
   de la reserva y de las fichas de los pasajeros. Lo que falta se completa tocando la línea punteada
   (domicilio, estado civil, asiento, dónde sube…) y queda guardado. Se imprime o se baja en PDF.
   Va dentro del script principal (build.py), así usa state, LOGO y las funciones del sistema. */
(function(){
 if(document.getElementById('almaSolDialog'))return;
 const d=document.createElement('dialog');d.className='dialog';d.id='almaSolDialog';
 d.innerHTML='<div class="modalhead"><h2>Solicitud de reserva</h2><div style="display:flex;gap:6px;flex-wrap:wrap">'
  +'<button class="btn tiny" type="button" onclick="almaSolImprimir()">🖨 Imprimir</button>'
  +'<button class="btn ghost tiny" type="button" onclick="almaSolPdf()">⬇ PDF</button>'
  +'<button class="btn ghost tiny" type="button" onclick="closeDialog(&quot;almaSolDialog&quot;)">← Volver</button></div></div>'
  +'<div class="modalbody"><p class="hint" style="margin:0 0 8px">Lo que está en la ficha ya aparece cargado. Tocá cualquier línea punteada para completar o corregir; los datos del pasajero (domicilio, localidad, CP, estado civil) y de la reserva (asiento, dónde sube, asistencia) quedan guardados.</p>'
  +'<div style="overflow:auto"><div id="almaSolPaper"></div></div></div>';
 document.body.appendChild(d);
})();
const ALMA_SOL_CSS=`
#almaSolPaper,.alma-sol{font-family:Arial,Helvetica,sans-serif;color:#2d2d2d;background:#fff}
.alma-sol{width:760px;margin:0 auto;padding:22px 26px;box-sizing:border-box;font-size:12.5px}
.alma-sol *{box-sizing:border-box}
.alma-sol .sh{display:flex;align-items:center;gap:18px}
.alma-sol .sh img{height:74px}
.alma-sol .sh .sc{border-left:3px solid #f39200;padding-left:14px;line-height:1.6;font-weight:600;font-size:13px}
.alma-sol .sh .sc b{color:#5b2c8c}
.alma-sol .tit{display:flex;justify-content:space-between;align-items:flex-end;margin:16px 0 6px}
.alma-sol .lab{display:inline-block;background:#5b2c8c;color:#fff;font-weight:700;font-size:15px;padding:5px 16px;border-radius:0 12px 12px 0;border-left:6px solid #f39200;letter-spacing:.3px}
.alma-sol .box{border:1.5px solid #8b6db5;border-radius:12px;overflow:hidden}
.alma-sol .row{display:flex;border-top:1.5px solid #8b6db5}.alma-sol .row:first-child{border-top:0}
.alma-sol .cell{padding:7px 10px;border-left:1.5px solid #8b6db5;min-height:36px}.alma-sol .cell:first-child{border-left:0}
.alma-sol .k{color:#5b2c8c;font-weight:700;font-size:11.5px}
.alma-sol .v{font-weight:600}
.alma-sol .f{display:flex;align-items:flex-end;gap:6px;margin:9px 0}
.alma-sol .f .k{color:#333;white-space:nowrap}
.alma-sol .ed{flex:1;min-width:60px;border-bottom:1.2px dotted #777;min-height:17px;padding:0 3px;font-weight:600;outline:none}
.alma-sol .ed:focus{background:#fff6e6}
.alma-sol .meals{display:inline-flex;flex-wrap:wrap;gap:3px 6px}.alma-sol .meal{cursor:pointer;padding:0 5px;border:1.2px solid transparent;border-radius:10px;color:#777}.alma-sol .meal.on{border-color:#222;color:#111;font-weight:800}
.alma-sol table{width:100%;border-collapse:collapse}
.alma-sol th{color:#5b2c8c;font-size:12px;padding:6px;border-left:1.5px solid #8b6db5}.alma-sol th:first-child{border-left:0}
.alma-sol td{border-top:1.5px solid #8b6db5;border-left:1.5px solid #8b6db5;padding:5px 7px;height:26px;font-weight:600}.alma-sol td:first-child{border-left:0}
.alma-sol .chk{display:inline-block;width:17px;height:17px;border:1.5px solid #8b6db5;border-radius:3px;vertical-align:middle;text-align:center;line-height:15px;font-weight:700;cursor:pointer;margin:0 4px}
.alma-sol .legal{font-size:9.5px;line-height:1.45;font-weight:600}
.alma-sol .firma{text-align:right;margin-top:34px}.alma-sol .firma span{display:inline-block;border-top:1.5px dotted #555;width:220px;text-align:center;padding-top:3px;font-weight:700}
@media print{@page{size:A4 portrait;margin:8mm}html,body{margin:0}.alma-sol .firma,.alma-sol .legal{break-inside:avoid}.alma-sol .ed{border-bottom-color:#999}.alma-sol .ed:focus{background:none}}`;
(function(){const s=document.createElement('style');s.textContent=ALMA_SOL_CSS;document.head.appendChild(s)})();
let almaSolId=null;
function almaSolFecha(d){if(!d)return '';const p=String(d).slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:String(d)}
function almaSolDoc(p){if(!p)return '';const n=String(p.doc||'').replace(/\D/g,'');
 if(n)return 'DNI '+n.replace(/\B(?=(\d{3})+(?!\d))/g,'.');return p.passportNumber?'Pasaporte '+p.passportNumber:''}
const ALMA_SOL_MEALS=['Sin comidas','DES.','MAP','PC','All inclusive'];
function almaSolMealSel(b){if(b.solMeals!=null)return b.solMeals;const m=String(b.meals||(b.kind==='grupal'?findGroup(b.groupId)?.meals:'')||'').toLowerCase();
 return /all ?inclusive|todo inclu/.test(m)?'All inclusive':/pensi[oó]n completa|\bpc\b/.test(m)?'PC':/media pensi|\bmap\b/.test(m)?'MAP':/desayuno|\bdes\b/.test(m)?'DES.':/sin comida|solo aloj/.test(m)?'Sin comidas':''}
window.almaSolMeal=el=>{const b=findBooking(almaSolId);if(!b)return;const v=el.classList.contains('on')?'':el.dataset.m;el.parentNode.querySelectorAll('.meal').forEach(x=>x.classList.toggle('on',x===el&&!!v));b.solMeals=v;save()};
function almaSolEd(k,v,ancho){return '<span class="ed" contenteditable="true" data-k="'+k+'"'+(ancho?' style="flex:0 0 '+ancho+'px"':'')+'>'+esc(v||'')+'</span>'}
function almaSolAcomp(b){
 const ids=almaViajeros(b).filter(x=>x!==b.passengerId);
 if(b.cuentaId)for(const x of almaCtaMiembros(b))if(x.id!==b.id)almaViajeros(x).forEach(i=>!ids.includes(i)&&i!==b.passengerId&&ids.push(i));
 if(b.kind==='grupal'&&b.roomId){for(const x of state.bookings)if(x.id!==b.id&&x.kind==='grupal'&&x.groupId===b.groupId&&x.roomId===b.roomId&&accountStatus(x)!=='Baja')almaViajeros(x).forEach(i=>!ids.includes(i)&&i!==b.passengerId&&ids.push(i))}
 return ids.map(i=>state.passengers.find(p=>p.id===i)||{name:paxName(i)})}
window.almaSolicitud=id=>{
 const b=findBooking(id);if(!b)return;almaSolId=id;
 const g=b.kind==='grupal'?findGroup(b.groupId):null,c=cur(b),p=state.passengers.find(x=>x.id===b.passengerId)||{name:b.client};
 const sal=g?g.departure:b.departure,reg=g?g.returnDate:b.returnDate;
 const noches=g?almaNochesAloj(g,sal,reg):(sal&&reg?Math.round((Date.parse(reg)-Date.parse(sal))/864e5):null);
 const room=g?(g.rooms||[]).find(r=>r.id===b.roomId):null;
 const hab=b.room||b.roomType||room?.type||'';
 const acomp=almaSolAcomp(b),npax=1+acomp.length,tot=almaCtaJuntos(b)?almaCtaTotal(b):total(b);
 const porPersona=b.kind==='grupal'?total(b):tot/Math.max(1,almaViajeros(b).length); // grupal: cada pasajero tiene su cuenta → su tarifa con suplementos (single, impuestos, gastos, extensiones)
 const hoy=new Date().toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'});
 const asist=b.solAssist||'';
 const filas=[];for(let i=0;i<Math.max(6,acomp.length);i++){const a=acomp[i];
  filas.push('<tr><td>'+esc(a?.name||'')+'</td><td>'+esc(a?almaSolDoc(a)+(a.cuil?' · CUIL '+a.cuil:''):'')+'</td><td>'+esc(a?almaSolFecha(a.birthDate):'')+'</td><td>'+esc(a?.nationality||'')+'</td></tr>')}
 const h='<div class="alma-sol" id="almaSolDoc">'
  +'<div class="sh"><img src="'+LOGO+'" alt="Alma Viajera Turismo"><div class="sc">Cerrito 228 - 8º piso – Of. A, Buenos Aires<br>Correo Electrónico: <b>info@almaviajeraturismo.com</b><br>Tel: 1126713436 / <b>1149924267</b> <b>www.almaviajeraturismo.com</b></div></div>'
  +'<div class="tit"><span class="lab">SOLICITUD DE RESERVA</span><div class="f" style="margin:0;width:300px"><span class="k" style="font-weight:400">BUENOS AIRES,</span>'+almaSolEd('_fecha',hoy)+'</div></div>'
  +'<div class="box">'
   +'<div class="row"><div class="cell" style="flex:1.6"><span class="k">CIRCUITO: </span><span class="v">'+esc(trip(b))+(g?.destination?' · '+esc(g.destination):'')+'</span><span class="sub" style="display:block;font-size:10.5px;color:#666">File '+esc(bookingFile(b))+'</span></div><div class="cell" style="flex:1"><span class="k">SALIDA: </span><span class="v">'+esc(almaSolFecha(sal))+(reg?' al '+esc(almaSolFecha(reg)):'')+'</span></div><div class="cell" style="flex:1;display:flex;gap:4px;align-items:flex-end"><span class="k">Nº Asiento/s:</span>'+almaSolEd('solSeat',b.solSeat)+'</div></div>'
   +'<div class="row"><div class="cell" style="flex:1.6;display:flex;gap:4px;align-items:flex-end"><span class="k">Transporte y Servicios:</span>'+almaSolEd('solTransport',b.solTransport||b.transport||'')+'</div><div class="cell" style="flex:1.2"><span class="k" style="font-size:13px">Asistencia al viajero: SI</span><span class="chk" data-a="SI" onclick="almaSolAsist(this)">'+(asist==='SI'?'✕':'')+'</span><span class="k">/ NO</span><span class="chk" data-a="NO" onclick="almaSolAsist(this)">'+(asist==='NO'?'✕':'')+'</span>'+(b.assistance&&asist!=='NO'?'<span class="v" style="margin-left:6px;font-size:10.5px">'+esc(b.assistance)+'</span>':'')+'</div></div>'
   +'<div class="row"><div class="cell" style="flex:1.6"><div style="display:flex;gap:4px;align-items:flex-end"><span class="k">Hotel/es:</span>'+almaSolEd('solHotel',b.solHotel||b.hotel||(b.kind==='grupal'?findGroup(b.groupId)?.hotel:'')||'')+'</div>'+'<span class="k">Noches de Alojamiento: </span><span class="v">'+(noches!=null&&noches>=0?noches:'')+'</span></div><div class="cell" style="flex:1"><span class="k">Tipo de Habitación: </span><span class="v">'+esc(hab)+'</span></div><div class="cell" style="flex:1"><span class="k">Régimen de Comidas: </span><span class="meals">'+ALMA_SOL_MEALS.map(m=>'<span class="meal'+(almaSolMealSel(b)===m?' on':'')+'" data-m="'+m+'" onclick="almaSolMeal(this)">'+m+'</span>').join(' ')+'</span></div></div>'
   +'<div class="row"><div class="cell" style="flex:1;display:flex;gap:4px;align-items:flex-end"><span class="k">Siendo salida Grupal sube en:</span>'+almaSolEd('solBoarding',b.solBoarding)+'</div></div>'
  +'</div>'
  +'<div style="margin-top:16px"><span class="lab">DATOS DEL PASAJERO:</span></div>'
  +'<div class="f"><span class="k">Apellido y Nombre/s:</span>'+almaSolEd('_n',p.name)+'</div>'
  +'<div class="f"><span class="k">Tipo y Nº Documento</span>'+almaSolEd('_d',almaSolDoc(p))+'<span class="k">Fecha Nacimiento:</span>'+almaSolEd('_b',almaSolFecha(p.birthDate),150)+'</div>'
  +'<div class="f"><span class="k">Nacionalidad:</span>'+almaSolEd('_na',p.nationality,170)+'<span class="k">Domicilio:</span>'+almaSolEd('p.address',p.address)+'</div>'
  +'<div class="f"><span class="k">Localidad:</span>'+almaSolEd('p.city',p.city)+'<span class="k">Código Postal:</span>'+almaSolEd('p.zip',p.zip,90)+'<span class="k">Estado Civil:</span>'+almaSolEd('p.civil',p.civil,130)+'</div>'
  +'<div class="f"><span class="k">Teléfono Particular:</span>'+almaSolEd('p.homePhone',p.homePhone)+'<span class="k">Celular:</span>'+almaSolEd('_cel',p.phone||b.phone)+'</div>'
  +'<div class="f"><span class="k">Correo Electrónico:</span>'+almaSolEd('_e',p.email)+'</div>'
  +'<div class="f"><span class="k">CUIL o CUIT:</span>'+almaSolEd('_cu',p.cuil,300)+'</div>'
  +'<div style="margin-top:14px"><span class="lab">PERSONAS QUE ACOMPAÑAN:</span></div>'
  +'<div class="box" style="margin-top:8px"><table><thead><tr><th style="width:36%">Apellido y Nombre/s</th><th>Tipo y NºDNI-<br>CUIL O CUIT</th><th style="width:15%">Fecha de<br>Nacimiento</th><th style="width:17%">Nacionalidad</th></tr></thead><tbody>'+filas.join('')+'</tbody></table></div>'
  +'<div class="box" style="width:58%;margin-top:14px"><div class="row"><div class="cell"><span class="k">PRECIO POR PERSONA: </span><span class="v">'+money(porPersona,c)+'</span>'+(Number(b.bankFee)>0?' <span style="font-weight:400;font-size:10.5px">(incluye '+money(Number(b.bankFee),c)+' de gastos bancarios)</span>':'')+'</div></div><div class="row"><div class="cell"><span class="k">TOTAL A ABONAR: </span><span class="v">'+money(tot,c)+(almaCtaJuntos(b)?' <span style="font-weight:400;font-size:10.5px">(cuenta en común de '+almaCtaMiembros(b).length+' pasajeros)</span>':npax>1&&b.kind==='grupal'?' <span style="font-weight:400;font-size:10.5px">(esta cuenta; los acompañantes tienen la suya)</span>':'')+'</span></div></div></div>'
  +'<div style="margin-top:14px"><span class="lab" style="font-size:12px">DE CONOCIMIENTO DEL PASAJERO:</span></div>'
  +'<div class="legal" style="margin-top:6px">Al efectuar la contratación de nuestros servicios, acepta y declara conocer nuestras <i>Condiciones Generales</i>, (a su disposición), y Particulares de cada destino.<br>*Cancelación de Reserva:<br>-Por pedido de los pasajeros cualquiera fuere la razón que la originase incluirá gastos de cancelación, sujeta a los términos de las Condiciones Generales.<br>-Si por causas ajenas a los pasajeros y a Alma Viajera E.V.T en el marco de la situación sanitaria y relacionado con lo que se establece en el ámbito nacional y/o provincial, se produjere la cancelación de los servicios, los montos abonados quedarán como crédito para futuras reservas al destino y servicio siendo aplicable oportunamente la tarifa que correspondiere para la nueva fecha de viaje.<br><br><i>-La presente solicitud tendrá validez presentándose firmada y completa.</i></div>'
  +'<div class="firma"><span>Firma</span></div>'
  +'</div>';
 $('almaSolPaper').innerHTML=h;
 openDlg('almaSolDialog');
 requestAnimationFrame(()=>{const w=$('almaSolPaper').parentNode.clientWidth,el=$('almaSolDoc');if(el&&w&&w<760)el.style.zoom=(w/760).toFixed(3)})};
window.almaSolAsist=el=>{const v=el.dataset.a;el.parentNode.querySelectorAll('.chk').forEach(x=>x.textContent=x===el&&x.textContent!=='✕'?'✕':'');
 const b=findBooking(almaSolId);if(b){b.solAssist=el.textContent==='✕'?v:'';save()}};
function almaSolGuardar(){const b=findBooking(almaSolId);if(!b)return;const p=state.passengers.find(x=>x.id===b.passengerId);let cb=false,cp=false;
 $('almaSolPaper').querySelectorAll('.ed[data-k]').forEach(el=>{const k=el.dataset.k,v=el.textContent.trim();if(k[0]==='_')return;
  if(k.startsWith('p.')){if(p&&(p[k.slice(2)]||'')!==v){p[k.slice(2)]=v;cp=true}}else if((b[k]||'')!==v&&!(k==='solTransport'&&v===(b.transport||''))&&!(k==='solHotel'&&v===(b.hotel||''))){b[k]=v;cb=true}});
 if(cb||cp)save()}
function almaSolHtml(){const n=$('almaSolDoc').cloneNode(true);n.style.zoom='';n.querySelectorAll('[contenteditable]').forEach(x=>x.removeAttribute('contenteditable'));return n.outerHTML}
/* Imprime en UNA hoja A4: mide el contenido y lo achica lo necesario (área útil ≈ 733 × 1060 px con márgenes de 8 mm) */
function almaUnaHoja(w){const d=w.document.querySelector('.alma-sol');if(!d)return;d.style.zoom='';const h=d.scrollHeight,k=Math.min(733/760,1050/h);d.style.zoom=k.toFixed(3)}
window.almaSolImprimir=()=>{almaSolGuardar();
 const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0';document.body.appendChild(f);
 const w=f.contentWindow;w.document.open();w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Solicitud de reserva</title><style>'+ALMA_SOL_CSS+'body{margin:0}</style></head><body>'+almaSolHtml()+'</body></html>');w.document.close();
 const go=()=>{almaUnaHoja(w);try{w.focus();w.print()}catch(e){window.print()}setTimeout(()=>f.remove(),60000)};
 const img=w.document.querySelector('img');if(img&&!img.complete)img.onload=go;else setTimeout(go,150)};
window.almaSolPdf=async()=>{almaSolGuardar();const b=findBooking(almaSolId);
 try{if(!window.html2canvas)await almaJs(ALMA_H2C);if(!window.jspdf)await almaJs(ALMA_JSPDF);
  const box=document.createElement('div');box.style.cssText='position:fixed;left:-12000px;top:0;background:#fff';box.innerHTML=almaSolHtml();document.body.appendChild(box);
  try{const cv=await window.html2canvas(box.firstChild,{scale:2,backgroundColor:'#ffffff',logging:false});
   const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});let w=200,h=cv.height*w/cv.width;if(h>287){w=w*287/h;h=287}
   doc.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',(210-w)/2,5,w,h);doc.save('Solicitud de reserva - '+String(b?.client||'pasajero').replace(/[\\/:*?"<>|]/g,'')+'.pdf')}finally{box.remove()}
 }catch(e){alert('No se pudo generar el PDF: '+e.message)}};

/* Salida grupal: noches de alojamiento a mano (en bus pueden ser menos que los días del viaje). Vacío = se calculan por las fechas */
{const f=$('groupForm'),rd=f?.elements.returnDate?.closest('label');
 if(rd&&!f.elements.nights)rd.insertAdjacentHTML('afterend','<label class="field">Noches de alojamiento<input name="nights" type="number" min="0" step="1" placeholder="Por las fechas"><small class="hint" id="almaNightsHint">Si viajan en bus pueden ser menos que los días del viaje. Vacío = se calculan por las fechas.</small></label>');
 const hint=()=>{const h=$('almaNightsHint'),n=almaNoches(f.elements.departure.value,f.elements.returnDate.value);if(h)h.textContent=(n!=null?'Por las fechas serían '+n+' noches · ':'')+'en bus pueden ser menos. Vacío = se calculan por las fechas.'};
 ['departure','returnDate'].forEach(k=>f?.elements[k]?.addEventListener('change',hint));
 {const o=window.openGroup;window.openGroup=(...a)=>{const r=o(...a);if(f?.elements.nights){f.elements.nights.value='';hint()}return r}}
 {const o=window.almaEditarSalida;window.almaEditarSalida=id=>{o(id);const g=findGroup(id);if(g&&f?.elements.nights&&window.__almaEditGroup===id){f.elements.nights.value=g.nights??'';hint()}}}
 document.addEventListener('submit',e=>{if(e.target?.id!=='groupForm')return;const id=window.__almaEditGroup,v=f.elements.nights?.value??'',nv=v===''?'':Number(v);
  setTimeout(()=>{if($('groupDialog')?.open)return;const g=id?findGroup(id):state.groups[state.groups.length-1];if(!g)return;if((g.nights??'')!==nv){g.nights=nv;save();render();if(window.currentGroupDetail===g.id)renderGroupDetail()}},0)},true)}
// Lo que se escribe en la solicitud (hotel, transporte, asiento…) se guarda también al cerrarla, no solo al imprimir
{const d=$('almaSolDialog');if(d&&!d.dataset.almaSave){d.dataset.almaSave='1';d.addEventListener('close',()=>{try{almaSolGuardar()}catch(e){}})}}
window.almaSolGuardarYa=()=>almaSolGuardar();

/* Editar reserva: asistencia al viajero (sí/no + empresa/plan/voucher). Es el mismo dato que el «SI / NO» de la solicitud */
{const f=$('editBookingForm'),ml=f?.elements.meals?.closest('label');
 if(f&&ml&&!$('almaEAsist'))ml.insertAdjacentHTML('afterend','<label class="field">Asistencia al viajero<select id="almaEAsist"><option value="">— Sin definir —</option><option value="SI">Sí, incluida</option><option value="NO">No</option></select></label><label class="field" id="almaEAsistDetWrap">Empresa / plan / voucher<input id="almaEAsistDet" list="almaAsistEmp" placeholder="Ej.: Assisto · Plan … · Voucher …"><datalist id="almaAsistEmp"><option value="Assisto"></option></datalist></label>');
 const tog=()=>{const w=$('almaEAsistDetWrap');if(w)w.style.display=$('almaEAsist').value==='NO'?'none':''};$('almaEAsist')?.addEventListener('change',()=>{tog();const d=$('almaEAsistDet');if($('almaEAsist').value==='SI'&&d&&!d.value.trim())d.value='Assisto'});
 const o=window.editBooking;window.editBooking=id=>{const r=o(id);const b=findBooking(id);if(b&&$('almaEAsist')){$('almaEAsist').value=b.solAssist||'';$('almaEAsistDet').value=b.assistance||'';tog()}return r};
 let pend=null;
 f?.addEventListener('submit',()=>{pend={id:f.elements.editId.value,a:$('almaEAsist').value,d:$('almaEAsistDet').value.trim()}},true);
 f?.addEventListener('submit',()=>{const p=pend;pend=null;if(!p)return;setTimeout(()=>{if($('editBookingDialog')?.open)return;const b=findBooking(p.id);if(!b)return;
  if((b.solAssist||'')===p.a&&(b.assistance||'')===p.d)return;b.solAssist=p.a;b.assistance=p.a==='NO'?'':p.d;save();render()},0)})}
/* Salida grupal: hotel/es y régimen de la salida (salen en la ficha, en los recibos y en la solicitud de los pasajeros) */
{const f=$('groupForm'),ref=f?.elements.nights?.closest('label')||f?.elements.returnDate?.closest('label');
 if(ref&&!f.elements.gHotel)ref.insertAdjacentHTML('afterend','<label class="field">Hotel/es<input name="gHotel" placeholder="Ej.: Iberostar Hacienda Dominicus"></label><label class="field">Régimen de comidas<select name="gMeals"><option value="">— Sin indicar —</option><option>Sin comidas</option><option>Desayuno</option><option>Media pensión</option><option>Pensión completa</option><option>All inclusive</option></select></label><label class="field">Tipo de salida<select name="gTipo"><option value="propia">Propia (armada por Alma, aunque salga a través de un operador)</option><option value="operador">De operador (salida de catálogo de un operador)</option></select></label>');
 {const o=window.openGroup;window.openGroup=(...a)=>{const r=o(...a);if(f?.elements.gHotel){f.elements.gHotel.value='';f.elements.gMeals.value='';f.elements.gTipo.value='propia'}return r}}
 {const o=window.almaEditarSalida;window.almaEditarSalida=id=>{o(id);const g=findGroup(id);if(g&&f?.elements.gHotel&&window.__almaEditGroup===id){f.elements.gHotel.value=g.hotel||'';f.elements.gMeals.value=g.meals||'';f.elements.gTipo.value=g.salidaTipo||'propia'}}}
 document.addEventListener('submit',e=>{if(e.target?.id!=='groupForm')return;const id=window.__almaEditGroup,h=String(f.elements.gHotel?.value||'').trim(),m=f.elements.gMeals?.value||'',tp=f.elements.gTipo?.value||'propia';
  setTimeout(()=>{if($('groupDialog')?.open)return;const g=id?findGroup(id):state.groups[state.groups.length-1];if(!g)return;if((g.hotel||'')!==h||(g.meals||'')!==m||(g.salidaTipo||'propia')!==tp){g.hotel=h;g.meals=m;g.salidaTipo=tp;save();render();if(window.currentGroupDetail===g.id)renderGroupDetail()}},0)},true)}
