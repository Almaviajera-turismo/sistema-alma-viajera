/* Alma Viajera · Sueldos (Finanzas, solo socios): «💵 Pagar sueldo» registra el pago como un gasto
   («Sueldos y honorarios») en la caja (efectivo) o desde una cuenta (transferencia), y arma el recibo
   para que el empleado firme que recibió la plata (original y duplicado en una hoja A4, imprimible o PDF).
   Cada sueldo es un movimiento de caja con datos extra: employee, period, lines, salaryNo, source.
   «🤝 Retiros de socios» usa lo mismo: movimiento tipo «retiro» (categoría «Retiro de socios») con withdrawNo y su recibo.
   Va dentro del script principal (build.py): usa state, save, render, LOGO, money, fmt, esc… */
const ALMA_RS={
 sueldo:{key:'salaryNo',pref:'RS-',type:'gasto',cat:'Sueldos y honorarios',tit:'💵 Pagar sueldo',quien:'Empleado',btn:'Registrar pago y ver recibo',recTit:'RECIBO DE PAGO DE SUELDO',concepto:p=>'sueldo correspondiente a '+almaMesTxt(p),firma:'Firma del empleado',copia:'PARA EL EMPLEADO',ref:'Sueldo ',pie:'Comprobante interno de pago. No reemplaza el recibo de haberes que emite el estudio contable para el personal registrado.'},
 retiro:{key:'withdrawNo',pref:'RR-',type:'retiro',cat:'Retiro de socios',tit:'🤝 Registrar retiro de socio',quien:'Socio',btn:'Registrar retiro y ver recibo',recTit:'RECIBO DE RETIRO DE SOCIO',concepto:p=>'retiro a cuenta de utilidades de '+almaMesTxt(p),firma:'Firma del socio',copia:'PARA EL SOCIO',ref:'Retiro ',pie:'Comprobante interno de retiro de socio a cuenta de utilidades.'}};
let almaRSKind='sueldo';
const almaRSDe=m=>m.withdrawNo?'retiro':'sueldo';
function almaSueldos(k='sueldo'){const key=ALMA_RS[k].key;return state.cashMovements.filter(m=>m[key]).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b[key]).localeCompare(String(a[key])))}
function almaSueldoNro(k='sueldo'){const c=ALMA_RS[k];const n=state.cashMovements.reduce((mx,m)=>Math.max(mx,Number(String(m[c.key]||'').replace(/\D/g,''))||0),0);return c.pref+String(n+1).padStart(6,'0')}
function almaMesTxt(p){if(!/^\d{4}-\d{2}$/.test(String(p||'')))return String(p||'');const [y,m]=p.split('-').map(Number);return ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][m-1]+' de '+y}
// Número en letras (para el «la suma de …»)
function almaLetras(n){n=Math.floor(Math.abs(n));if(n===0)return 'cero';
 const U=['','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte','veintiuno','veintidós','veintitrés','veinticuatro','veinticinco','veintiséis','veintisiete','veintiocho','veintinueve'];
 const D=['','','','treinta','cuarenta','cincuenta','sesenta','setenta','ochenta','noventa'],C=['','ciento','doscientos','trescientos','cuatrocientos','quinientos','seiscientos','setecientos','ochocientos','novecientos'];
 const m99=x=>x<30?U[x]:D[Math.floor(x/10)]+(x%10?' y '+U[x%10]:'');
 const m999=x=>x===100?'cien':(C[Math.floor(x/100)]+(x%100?(x>=100?' ':'')+m99(x%100):'')).trim();
 const parts=[];const mill=Math.floor(n/1e6),miles=Math.floor(n/1000)%1000,resto=n%1000;
 if(mill)parts.push(mill===1?'un millón':m999(mill).replace(/uno$/,'un')+' millones');
 if(miles)parts.push(miles===1?'mil':m999(miles).replace(/uno$/,'un')+' mil');
 if(resto)parts.push(m999(resto));
 return parts.join(' ')}
function almaMontoLetras(v,c){const ent=Math.floor(Math.abs(v)+1e-9),cent=Math.round((Math.abs(v)-ent)*100);
 return (c==='USD'?'dólares estadounidenses ':'pesos ')+almaLetras(ent).replace(/uno$/,'un')+' con '+String(cent).padStart(2,'0')+'/100'}

(function(){
 if(document.getElementById('almaSueldoDialog'))return;
 const d=document.createElement('dialog');d.className='dialog';d.id='almaSueldoDialog';
 d.innerHTML='<form id="almaSueldoForm" method="dialog"><div class="modalhead"><h2 id="almaRSTit">💵 Pagar sueldo</h2><button class="btn ghost tiny" type="button" onclick="closeDialog(&quot;almaSueldoDialog&quot;)">← Volver</button></div>'
  +'<div class="modalbody"><div class="formgrid">'
  +'<label class="field"><span id="almaRSQuien">Empleado</span><input name="employee" list="almaSueldoEquipo" required placeholder="Nombre y apellido"><datalist id="almaSueldoEquipo"></datalist></label>'
  +'<label class="field"><span id="almaRSMes">Mes que se paga</span><input name="period" type="month" required></label>'
  +'<label class="field">Fecha de pago<input name="date" type="date" required></label>'
  +'<label class="field">Moneda<select name="currency"><option value="ARS">Pesos (ARS)</option><option value="USD">Dólares (USD)</option></select></label>'
  +'<div class="field full alma-rs-s"><b>Detalle</b></div>'
  +'<label class="field"><span id="almaRSImp">Sueldo</span><input name="l_sueldo" type="number" min="0" step="0.01" placeholder="0" oninput="almaSueldoTotal()"></label>'
  +'<label class="field alma-rs-s">Comisiones<input name="l_comis" type="number" min="0" step="0.01" placeholder="0" oninput="almaSueldoTotal()"></label>'
  +'<label class="field alma-rs-s">Otro concepto (premio, viáticos…)<input name="l_otroTxt" placeholder="Concepto"></label>'
  +'<label class="field alma-rs-s">Importe del otro concepto<input name="l_otro" type="number" min="0" step="0.01" placeholder="0" oninput="almaSueldoTotal()"></label>'
  +'<label class="field alma-rs-s">Se descuenta (adelantos, faltas…)<input name="l_descTxt" placeholder="Concepto del descuento"></label>'
  +'<label class="field alma-rs-s">Importe a descontar<input name="l_desc" type="number" min="0" step="0.01" placeholder="0" oninput="almaSueldoTotal()"></label>'
  +'<div class="field full"><div id="almaSueldoTot" style="font-size:18px;font-weight:700;color:#3b2f7a"></div></div>'
  +'<label class="field">¿Cómo se paga?<select name="method" onchange="almaSueldoMedio()"><option value="Efectivo">Efectivo de la caja</option><option value="Transferencia">Transferencia desde una cuenta</option><option value="Ya descontado">Ya salió de la caja (no descontar de nuevo)</option></select></label>'
  +'<label class="field" id="almaSueldoCajaF">Caja<select name="cashbox"><option value="centro">Centro</option><option value="policlinico">Gaona</option></select></label>'
  +'<label class="field" id="almaSueldoCtaF" style="display:none">Cuenta desde la que se transfiere<input name="source" list="almaSueldoCtas" placeholder="Ej.: BBVA pesos (agencia)"><datalist id="almaSueldoCtas"></datalist></label>'
  +'<label class="field full" id="almaSueldoYaF" style="display:none">¿De dónde salió la plata?<input name="paidFrom" placeholder="Ej.: USD 1.250 retirados de la caja Centro y cambiados a $1.650"></label>'
  +'<label class="field full">Observaciones<input name="notes" placeholder="Opcional"></label>'
  +'</div><p class="hint" id="almaRSHint"></p></div>'
  +'<div class="modalfoot"><button class="btn ghost" type="button" onclick="closeDialog(&quot;almaSueldoDialog&quot;)">Cancelar</button><button class="btn" type="submit" id="almaRSBtn">Registrar pago y ver recibo</button></div></form>';
 document.body.appendChild(d);
 const r=document.createElement('dialog');r.className='dialog';r.id='almaSueldoRecDialog';
 r.innerHTML='<div class="modalhead"><h2 id="almaRSRecTit">Recibo de sueldo</h2><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn tiny" type="button" onclick="almaSueldoImprimir()">🖨 Imprimir</button><button class="btn ghost tiny" type="button" onclick="almaSueldoPdf()">⬇ PDF</button><button class="btn ghost tiny" type="button" onclick="closeDialog(&quot;almaSueldoRecDialog&quot;)">← Volver</button></div></div><div class="modalbody"><div style="overflow:auto"><div id="almaSueldoPaper"></div></div></div>';
 document.body.appendChild(r);
 document.getElementById('almaSueldoForm').addEventListener('submit',e=>{e.preventDefault();almaSueldoGuardar(e.target)});
})();
const ALMA_RS_CSS=`
.alma-rs{font-family:Arial,Helvetica,sans-serif;color:#222;background:#fff;width:760px;margin:0 auto;box-sizing:border-box}
.alma-rs *{box-sizing:border-box}
.alma-rs .copia{border:1.5px solid #3b2f7a;border-radius:10px;padding:16px 20px;height:530px;position:relative;font-size:13px}
.alma-rs .copia+.copia{margin-top:22px}
.alma-rs .corte{border-top:1.5px dashed #999;margin:11px 0 -11px;text-align:center;font-size:9px;color:#999}
.alma-rs .hd{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #f39200;padding-bottom:8px}
.alma-rs .hd img{height:54px}
.alma-rs .hd .t{text-align:right}.alma-rs .hd .t b{display:block;color:#3b2f7a;font-size:16px}.alma-rs .hd .t span{font-size:11.5px;color:#555}
.alma-rs .tag{position:absolute;top:10px;left:50%;transform:translateX(-50%);font-size:10px;letter-spacing:2px;color:#999;font-weight:700}
.alma-rs .txt{margin:14px 0 10px;line-height:1.7;font-size:13.5px}
.alma-rs table{width:100%;border-collapse:collapse;font-size:12.5px}
.alma-rs td{padding:4px 8px;border-bottom:1px solid #eee}.alma-rs td:last-child{text-align:right;white-space:nowrap}
.alma-rs tr.tot td{border-top:2px solid #3b2f7a;border-bottom:0;font-weight:700;font-size:14px;color:#3b2f7a}
.alma-rs .medio{margin-top:8px;font-size:12px;color:#444}
.alma-rs .firmas{position:absolute;left:20px;right:20px;bottom:30px;display:flex;justify-content:space-between;gap:30px}
.alma-rs .firmas>div{flex:1;text-align:center;font-size:11.5px}
.alma-rs .firmas .ln{border-top:1.2px solid #444;padding-top:4px;margin-top:6px}
.alma-rs .firmas img{height:58px;display:block;margin:0 auto -6px}
.alma-rs .firmas .vacio{height:52px}
.alma-rs .pie{position:absolute;left:20px;right:20px;bottom:8px;font-size:9px;color:#999;text-align:center}
@media print{@page{size:A4 portrait;margin:8mm}.alma-rs{width:100%}.alma-rs .copia{height:136mm}}`;
(function(){const s=document.createElement('style');s.textContent=ALMA_RS_CSS;document.head.appendChild(s)})();

window.almaSueldoTotal=()=>{const f=$('almaSueldoForm'),v=k=>Number(f.elements[k].value||0);
 const t=v('l_sueldo')+v('l_comis')+v('l_otro')-v('l_desc');$('almaSueldoTot').textContent='Total a pagar: '+money(t,f.elements.currency.value);return t};
window.almaSueldoMedio=()=>{const f=$('almaSueldoForm'),v=f.elements.method.value;$('almaSueldoCajaF').style.display=v==='Efectivo'?'':'none';$('almaSueldoCtaF').style.display=v==='Transferencia'?'':'none';$('almaSueldoYaF').style.display=v==='Ya descontado'?'':'none'};
window.almaPagarSueldo=async(k='sueldo')=>{if(window.demoRole!=='socio'||window.almaAdmin)return alert('Esto lo registra un socio.');almaRSKind=k;const C=ALMA_RS[k],ret=k==='retiro';
 const f=$('almaSueldoForm');f.reset();
 $('almaRSTit').textContent=C.tit;$('almaRSQuien').textContent=C.quien;$('almaRSMes').textContent=ret?'A cuenta de utilidades del mes':'Mes que se paga';$('almaRSImp').textContent=ret?'Importe del retiro':'Sueldo';$('almaRSBtn').textContent=C.btn;
 f.querySelectorAll('.alma-rs-s').forEach(e=>e.style.display=ret?'none':'');
 $('almaRSHint').textContent=ret?'Se registra como «Retiro de socios». En efectivo, sale de la caja (tiene que estar abierta hoy); por transferencia, se resta de la cuenta en «Plata en cuentas». Después se abre el recibo para que el socio firme.':'Se registra como gasto «Sueldos y honorarios». En efectivo, sale de la caja (tiene que estar abierta hoy); por transferencia, se resta de la cuenta en «Plata en cuentas». Después se abre el recibo para imprimir y que el empleado firme.';const h=today();f.elements.date.value=h;{const d=new Date(h+'T12:00:00');if(d.getDate()<=15)d.setMonth(d.getMonth()-1);f.elements.period.value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}f.elements.currency.value='ARS';
 try{const eq=ALMA_EQUIPO.length?ALMA_EQUIPO:(window.almaTareas?await window.almaTareas.equipo():[]);
  $('almaSueldoEquipo').innerHTML=(eq||[]).filter(p=>ret?p.rol==='socio':p.rol!=='socio').map(p=>'<option value="'+esc(p.nombre)+'">').join('')}catch(e){}
 try{$('almaSueldoCtas').innerHTML=almaCtas().map(k=>k.name).filter(n=>n!=='Sin cuenta indicada').map(n=>'<option value="'+esc(n)+'">').join('')}catch(e){}
 f.elements.currency.onchange=almaSueldoTotal;almaSueldoMedio();almaSueldoTotal();openDlg('almaSueldoDialog')};
function almaSueldoGuardar(f){const x=formData(f),n=k=>Number(x[k]||0),K=almaRSKind,C=ALMA_RS[K],ret=K==='retiro';
 const lines=[];if(ret){if(n('l_sueldo')>0)lines.push({c:'Retiro a cuenta de utilidades de '+almaMesTxt(x.period),v:n('l_sueldo')})}else{if(n('l_sueldo')>0)lines.push({c:'Sueldo de '+almaMesTxt(x.period),v:n('l_sueldo')});if(n('l_comis')>0)lines.push({c:'Comisiones',v:n('l_comis')});
 if(n('l_otro')>0)lines.push({c:String(x.l_otroTxt||'Otro concepto').trim()||'Otro concepto',v:n('l_otro')});if(n('l_desc')>0)lines.push({c:'Descuento: '+(String(x.l_descTxt||'adelanto').trim()||'adelanto'),v:-n('l_desc')})}
 const total=Math.round(lines.reduce((s,l)=>s+l.v,0)*100)/100,emp=String(x.employee||'').trim();
 if(!emp)return alert('Indicá '+(ret?'el socio':'el empleado')+'.');if(!/^\d{4}-\d{2}$/.test(x.period||''))return alert('Indicá el mes que se paga.');if(!(total>0))return alert('El total a pagar tiene que ser mayor a cero.');
 const ya=x.method==='Ya descontado',ef=x.method==='Efectivo',cashbox=ef?x.cashbox:'centro',src=String(x.source||'').trim(),de=String(x.paidFrom||'').trim();
 if(x.method==='Transferencia'&&!src)return alert('Indicá desde qué cuenta se transfiere.');if(ya&&!de)return alert('Indicá de dónde salió la plata (por ejemplo: USD 1.250 retirados de la caja y cambiados a $1.650).');
 if(ef){if(!requireCashOpen(cashbox,x.date))return;if(cashBalance(cashbox,x.currency)+.001<total)return alert('No hay suficiente efectivo registrado en la caja de '+cashboxName(cashbox)+' ('+money(cashBalance(cashbox,x.currency),x.currency)+').')}
 if(!confirm((ret?'Registrar el retiro de '+emp+' (a cuenta de utilidades de ':'Registrar el pago del sueldo de '+emp+' (')+almaMesTxt(x.period)+') por '+money(total,x.currency)+(ya?'? Ya salió de la caja ('+de+'), así que no se descuenta de nuevo':ef?' en efectivo de la caja '+cashboxName(cashbox):' por transferencia desde '+src)+'?'))return;
 const m={id:uid(),cashbox,type:C.type,category:C.cat,currency:x.currency,amount:total,date:x.date,method:ya?'Ya descontado':ef?'Efectivo':'Transferencia',
  reference:C.ref+almaMesTxt(x.period)+' · '+emp,notes:String(x.notes||''),recordedBy:currentDemoOperator(),recordedAt:new Date().toISOString(),
  [C.key]:almaSueldoNro(K),employee:emp,period:x.period,lines,...(ya?{noCash:true,paidFrom:de}:ef?{}:{source:src})};
 state.cashMovements.unshift(m);audit(ret?'Retiro de socio':'Pago de sueldo','Caja',m[C.key]+' · '+emp+' · '+almaMesTxt(x.period)+' · '+money(total,x.currency)+' · '+m.method);
 save();closeDialog('almaSueldoDialog');render();notify((ret?'Retiro registrado · ':'Sueldo registrado · ')+m[C.key]);almaSueldoRecibo(m.id)}
let almaRSId=null;
function almaSueldoCopia(m,tag){const c=m.currency,firma=(window.ALMA_FIRMAS||{})[m.recordedBy],C=ALMA_RS[almaRSDe(m)],no=m[C.key];
 return '<div class="copia"><div class="tag">'+tag+'</div><div class="hd"><img src="'+LOGO+'" alt="Alma Viajera Turismo"><div class="t"><b>'+C.recTit+'</b><span>N.º '+esc(no)+' · '+fmt(m.date)+'</span></div></div>'
  +'<div class="txt">Recibí de <b>Alma Viajera Turismo</b> la suma de <b>'+money(m.amount,c)+'</b> ('+esc(almaMontoLetras(m.amount,c))+') en concepto de <b>'+esc(C.concepto(m.period))+'</b>, según el siguiente detalle:</div>'
  +'<table><tbody>'+(m.lines||[]).map(l=>'<tr><td>'+esc(l.c)+'</td><td>'+(l.v<0?'− ':'')+money(Math.abs(l.v),c)+'</td></tr>').join('')+'<tr class="tot"><td>TOTAL RECIBIDO</td><td>'+money(m.amount,c)+'</td></tr></tbody></table>'
  +'<div class="medio">Forma de pago: <b>'+(m.noCash?'efectivo · '+esc(m.paidFrom||''):m.method==='Efectivo'?'efectivo (caja '+esc(cashboxName(m.cashbox))+')':'transferencia'+(m.source?' desde '+esc(m.source):''))+'</b>'+(m.notes?' · '+esc(m.notes):'')+'</div>'
  +'<div class="firmas"><div>'+(firma?'<img src="'+firma+'" alt="">':'<div class="vacio"></div>')+'<div class="ln">Entregó: '+esc(m.recordedBy||'')+'<br>por Alma Viajera Turismo</div></div>'
  +'<div><div class="vacio"></div><div class="ln">'+C.firma+'</div></div><div><div class="vacio"></div><div class="ln">Aclaración: '+esc(m.employee)+'<br>DNI: ............................</div></div></div>'
  +'<div class="pie">'+C.pie+'</div></div>'}
window.almaSueldoRecibo=async id=>{const m=state.cashMovements.find(x=>x.id===id);if(!m)return;almaRSId=id;
 try{if(!window.ALMA_FIRMAS&&window.almaFirmas)await window.almaFirmas.cargar()}catch(e){}
 const C=ALMA_RS[almaRSDe(m)];$('almaRSRecTit').textContent=almaRSDe(m)==='retiro'?'Recibo de retiro de socio':'Recibo de sueldo';
 $('almaSueldoPaper').innerHTML='<div class="alma-rs" id="almaRSDoc">'+almaSueldoCopia(m,'ORIGINAL · '+C.copia)+'<div class="corte">✂ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -</div>'+almaSueldoCopia(m,'DUPLICADO · PARA LA AGENCIA')+'</div>';
 openDlg('almaSueldoRecDialog');
 requestAnimationFrame(()=>{const w=$('almaSueldoPaper').parentNode.clientWidth,el=$('almaRSDoc');if(el&&w&&w<760)el.style.zoom=(w/760).toFixed(3)})};
function almaRSHtml(){const n=$('almaRSDoc').cloneNode(true);n.style.zoom='';return n.outerHTML}
window.almaSueldoImprimir=()=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
 const w=f.contentWindow;w.document.open();w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Recibo de sueldo</title><style>'+ALMA_RS_CSS+'body{margin:0}</style></head><body>'+almaRSHtml()+'</body></html>');w.document.close();
 const go=()=>{try{w.focus();w.print()}catch(e){window.print()}setTimeout(()=>f.remove(),60000)};setTimeout(go,300)};
window.almaSueldoPdf=async()=>{const m=state.cashMovements.find(x=>x.id===almaRSId);
 try{if(!window.html2canvas)await almaJs(ALMA_H2C);if(!window.jspdf)await almaJs(ALMA_JSPDF);
  const box=document.createElement('div');box.style.cssText='position:fixed;left:-12000px;top:0;background:#fff';box.innerHTML=almaRSHtml();document.body.appendChild(box);
  try{const cv=await window.html2canvas(box.firstChild,{scale:2,backgroundColor:'#ffffff',logging:false});
   const doc=new window.jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});let w=200,h=cv.height*w/cv.width;if(h>287){w=w*287/h;h=287}
   doc.addImage(cv.toDataURL('image/jpeg',0.92),'JPEG',(210-w)/2,5,w,h);doc.save((m?.withdrawNo?'Recibo de retiro ':'Recibo de sueldo ')+(m?.withdrawNo||m?.salaryNo||'')+' - '+String(m?.employee||'').replace(/[\\/:*?"<>|]/g,'')+'.pdf')}finally{box.remove()}
 }catch(e){alert('No se pudo generar el PDF: '+e.message)}};
function almaSueldosRender(){for(const k of ['sueldo','retiro']){const box=$(k==='retiro'?'almaRetirosBody':'almaSueldosBody');if(!box)continue;const C=ALMA_RS[k],l=almaSueldos(k);
 let tot='';if(k==='retiro'&&l.length){const t={};for(const m of l){const kk=m.employee+'|'+m.currency;t[kk]=(t[kk]||0)+Number(m.amount)}
  tot='<p class="sub" style="margin:0 0 8px">Total retirado: '+Object.entries(t).map(([kk,v])=>{const [n,c]=kk.split('|');return '<b>'+esc(n)+'</b> '+money(v,c)}).join(' · ')+'</p>'}
 box.innerHTML=l.length?tot+'<div class="tablewrap"><table><thead><tr><th>Recibo</th><th>'+C.quien+'</th><th>Mes</th><th>Fecha</th><th>Importe</th><th>Cómo</th><th></th></tr></thead><tbody>'
  +l.map(m=>'<tr><td>'+esc(m[C.key])+'</td><td><b>'+esc(m.employee)+'</b></td><td>'+esc(almaMesTxt(m.period))+'</td><td>'+fmt(m.date)+'</td><td><b>'+money(m.amount,m.currency)+'</b></td><td class="sub">'+(m.noCash?'Ya descontado · '+esc(m.paidFrom||''):m.method==='Efectivo'?'Efectivo · caja '+esc(cashboxName(m.cashbox)):'Transferencia · '+esc(m.source||''))+'</td><td><button class="btn ghost tiny" type="button" onclick="almaSueldoRecibo(&quot;'+m.id+'&quot;)">🖨 Recibo</button></td></tr>').join('')+'</tbody></table></div>'
  :'<p class="empty">'+(k==='retiro'?'Todavía no se registraron retiros de socios.':'Todavía no se registraron pagos de sueldo.')+'</p>'}}
{const sec=$('tesoreria'),ref=$('almaCtasPanel')||$('financeDashboard');if(sec&&ref&&!$('almaSueldosPanel')){const d=document.createElement('div');d.className='panel';d.id='almaSueldosPanel';
 d.innerHTML='<div class="panelhead"><h2>💵 Sueldos</h2><div class="actionset"><button class="btn tiny" type="button" onclick="almaPagarSueldo(&quot;sueldo&quot;)">+ Pagar sueldo</button></div></div><p class="hint">Registra el pago (sale de la caja o de una cuenta) y arma el recibo para que el empleado firme que lo recibió.</p><div id="almaSueldosBody"></div>';
 ref.after(d);const r2=document.createElement('div');r2.className='panel';r2.id='almaRetirosPanel';
 r2.innerHTML='<div class="panelhead"><h2>🤝 Retiros de socios</h2><div class="actionset"><button class="btn tiny" type="button" onclick="almaPagarSueldo(&quot;retiro&quot;)">+ Registrar retiro</button></div></div><p class="hint">Como un sueldo: sale de la caja o de una cuenta y arma el recibo para que el socio firme lo que retiró a cuenta de utilidades.</p><div id="almaRetirosBody"></div>';
 d.after(r2)}}
{const o=render;render=(...a)=>{const r=o(...a);try{almaSueldosRender()}catch(e){console.error(e)}return r}}

/* ---------- 💱 Cambio de dólares a pesos: sale USD de una caja o cuenta y entran ARS en una caja o cuenta.
   Son dos movimientos («Cambio de moneda», con el mismo fxId): no es ganancia ni gasto, solo cambia la moneda de la plata. ---------- */
(function(){
 if(document.getElementById('almaFxDialog'))return;
 const opts='<option value="centro">Caja Centro (efectivo)</option><option value="policlinico">Caja Gaona (efectivo)</option><option value="cuenta">Una cuenta (BBVA, Mercado Pago…)</option>';
 const d=document.createElement('dialog');d.className='dialog';d.id='almaFxDialog';
 d.innerHTML='<form id="almaFxForm" method="dialog"><div class="modalhead"><h2>💱 Cambiar dólares a pesos</h2><button class="btn ghost tiny" type="button" onclick="closeDialog(&quot;almaFxDialog&quot;)">← Volver</button></div><div class="modalbody"><div class="formgrid">'
  +'<label class="field">Fecha<input name="date" type="date" required></label>'
  +'<label class="field">Dólares que se cambian (USD)<input name="usd" type="number" min="0.01" step="0.01" required oninput="almaFxCalc()"></label>'
  +'<label class="field">Tipo de cambio ($ por dólar)<input name="rate" type="number" min="0.01" step="0.01" required oninput="almaFxCalc()"></label>'
  +'<label class="field">Pesos que entran (ARS)<input name="ars" type="number" min="0.01" step="0.01" required></label>'
  +'<label class="field">Salen los dólares de<select name="from" onchange="almaFxSync()">'+opts+'</select></label>'
  +'<label class="field" id="almaFxFromCta" style="display:none">Cuenta en dólares<input name="fromAcc" list="almaFxCtas" placeholder="Ej.: BBVA dólares (agencia)"></label>'
  +'<label class="field">Entran los pesos en<select name="to" onchange="almaFxSync()">'+opts+'</select></label>'
  +'<label class="field" id="almaFxToCta" style="display:none">Cuenta en pesos<input name="toAcc" list="almaFxCtas" placeholder="Ej.: BBVA pesos (agencia)"></label>'
  +'<datalist id="almaFxCtas"></datalist>'
  +'<label class="field full">Observaciones<input name="notes" placeholder="Ej.: cambio en la cueva, para sueldos de diciembre"></label>'
  +'</div><p class="hint">Se registran dos movimientos «Cambio de moneda»: salen los dólares y entran los pesos. No cuenta como ganancia ni como gasto. Con efectivo, la caja tiene que estar abierta hoy. Después pagás sueldos y gastos en pesos de forma normal.</p></div>'
  +'<div class="modalfoot"><button class="btn ghost" type="button" onclick="closeDialog(&quot;almaFxDialog&quot;)">Cancelar</button><button class="btn" type="submit">Registrar cambio</button></div></form>';
 document.body.appendChild(d);
 document.getElementById('almaFxForm').addEventListener('submit',e=>{e.preventDefault();almaFxGuardar(e.target)});
})();
window.almaFxCalc=()=>{const f=$('almaFxForm'),u=Number(f.elements.usd.value||0),r=Number(f.elements.rate.value||0);if(u>0&&r>0)f.elements.ars.value=(Math.round(u*r*100)/100).toFixed(2)};
window.almaFxSync=()=>{const f=$('almaFxForm');$('almaFxFromCta').style.display=f.elements.from.value==='cuenta'?'':'none';$('almaFxToCta').style.display=f.elements.to.value==='cuenta'?'':'none'};
window.almaCambiar=()=>{if(window.demoRole!=='socio'||window.almaAdmin)return alert('Esto lo registra un socio.');const f=$('almaFxForm');f.reset();f.elements.date.value=today();
 try{$('almaFxCtas').innerHTML=almaCtas().map(k=>k.name).filter(n=>n!=='Sin cuenta indicada').map(n=>'<option value="'+esc(n)+'">').join('')}catch(e){}
 const ult=state.cashMovements.find(m=>m.fx&&m.rate);if(ult)f.elements.rate.value=ult.rate;almaFxSync();openDlg('almaFxDialog')};
function almaFxGuardar(f){const x=formData(f),usd=Number(x.usd),ars=Number(x.ars),rate=Number(x.rate);
 if(!(usd>0&&ars>0&&rate>0))return alert('Revisá dólares, tipo de cambio y pesos.');
 const lado=(v,acc,cur)=>v==='cuenta'?{method:'Transferencia',cashbox:'centro',acc:String(acc||'').trim()}:{method:'Efectivo',cashbox:v,acc:''};
 const de=lado(x.from,x.fromAcc),a=lado(x.to,x.toAcc);
 if(x.from==='cuenta'&&!de.acc)return alert('Indicá de qué cuenta salen los dólares.');if(x.to==='cuenta'&&!a.acc)return alert('Indicá en qué cuenta entran los pesos.');
 if(de.method==='Efectivo'){if(!requireCashOpen(de.cashbox,x.date))return;if(cashBalance(de.cashbox,'USD')+.001<usd)return alert('No hay suficientes dólares en la caja de '+cashboxName(de.cashbox)+' ('+money(cashBalance(de.cashbox,'USD'),'USD')+').')}
 if(a.method==='Efectivo'&&!requireCashOpen(a.cashbox,x.date))return;
 const txtDe=de.method==='Efectivo'?'caja '+cashboxName(de.cashbox):de.acc,txtA=a.method==='Efectivo'?'caja '+cashboxName(a.cashbox):a.acc;
 if(!confirm('Registrar el cambio de '+money(usd,'USD')+' a $'+rate.toLocaleString('es-AR')+' = '+money(ars,'ARS')+'?\n\nSalen los dólares de: '+txtDe+'\nEntran los pesos en: '+txtA))return;
 const fxId=uid(),now=new Date().toISOString(),ref='Cambio '+money(usd,'USD')+' a $'+rate.toLocaleString('es-AR')+' = '+money(ars,'ARS'),by=currentDemoOperator(),notes=String(x.notes||'');
 state.cashMovements.unshift({id:uid(),cashbox:a.cashbox,type:'ingreso',category:'Cambio de moneda',currency:'ARS',amount:ars,date:x.date,method:a.method,reference:ref,notes,recordedBy:by,recordedAt:now,fx:true,fxId,rate,usd,ars,...(a.acc?{destination:a.acc}:{})});
 state.cashMovements.unshift({id:uid(),cashbox:de.cashbox,type:'gasto',category:'Cambio de moneda',currency:'USD',amount:usd,date:x.date,method:de.method,reference:ref,notes,recordedBy:by,recordedAt:now,fx:true,fxId,rate,usd,ars,...(de.acc?{source:de.acc}:{})});
 audit('Cambio de moneda','Caja',ref+' · de '+txtDe+' a '+txtA);save();closeDialog('almaFxDialog');render();notify('Cambio registrado: '+money(ars,'ARS'))}
function almaFxRender(){const box=$('almaFxBody');if(!box)return;const l=state.cashMovements.filter(m=>m.fx&&m.currency==='USD').sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
 if(!l.length){box.innerHTML='<p class="empty">Todavía no se registraron cambios de moneda.</p>';return}
 const tu=l.reduce((n,m)=>n+Number(m.usd||m.amount),0),ta=l.reduce((n,m)=>n+Number(m.ars||0),0);
 box.innerHTML='<p class="sub" style="margin:0 0 8px">Total cambiado: <b>'+money(tu,'USD')+'</b> → <b>'+money(ta,'ARS')+'</b>'+(tu>0?' · cambio promedio $'+(ta/tu).toLocaleString('es-AR',{maximumFractionDigits:2}):'')+'</p><div class="tablewrap"><table><thead><tr><th>Fecha</th><th>Dólares</th><th>Cambio</th><th>Pesos</th><th>De → a</th><th>Registró</th></tr></thead><tbody>'
  +l.map(m=>{const i=state.cashMovements.find(z=>z.fxId===m.fxId&&z.currency==='ARS'),d=m.method==='Efectivo'?'Caja '+cashboxName(m.cashbox):(m.source||''),h=i?(i.method==='Efectivo'?'Caja '+cashboxName(i.cashbox):(i.destination||'')):'';
   return '<tr><td>'+fmt(m.date)+'</td><td>'+money(m.usd||m.amount,'USD')+'</td><td>$'+Number(m.rate||0).toLocaleString('es-AR')+'</td><td><b>'+money(m.ars||i?.amount||0,'ARS')+'</b></td><td class="sub">'+esc(d)+' → '+esc(h)+(m.notes?' · '+esc(m.notes):'')+'</td><td class="sub">'+esc(m.recordedBy||'')+'</td></tr>'}).join('')+'</tbody></table></div>'}
{const ref=$('almaSueldosPanel');if(ref&&!$('almaFxPanel')){const d=document.createElement('div');d.className='panel';d.id='almaFxPanel';
 d.innerHTML='<div class="panelhead"><h2>💱 Cambio de dólares a pesos</h2><div class="actionset"><button class="btn tiny" type="button" onclick="almaCambiar()">+ Registrar cambio</button></div></div><p class="hint">Cuando cambian dólares para tener pesos: salen los USD de la caja o cuenta y entran los pesos. Después los sueldos y pagos en pesos salen de esa plata.</p><div id="almaFxBody"></div>';
 ref.before(d)}}
{const o=render;render=(...a)=>{const r=o(...a);try{almaFxRender()}catch(e){console.error(e)}return r}}
