/* ---------- 📈 Rentabilidad (solo socios) ----------
   Por pasajero: venta, neto del operador (compromisos de su reserva o, si el compromiso es de la salida, prorrateado por venta),
   ganancia, cobrado real (sin «saldo a favor» heredado), usado y DISPONIBLE = cobrado − neto − usado (nunca más que la ganancia).
   🔴 sin disponible · 🟢 cuánto se puede usar · ⚪ sin neto cargado (no se puede calcular).
   «Usar rentabilidad» registra gastos, sueldos o retiros y los reparte entre pasajeros (tabla rentabilidad_usos).
   Control de plata: lo que debería haber de pasajeros vs. lo que hay en cajas y cuentas. */
pageTitles.rentabilidad='Rentabilidad';
ALMA_FIN_PAGES.push('rentabilidad');
let ALMA_RENT_USOS=[],ALMA_RENT_TAB=(()=>{try{return localStorage.getItem('almaRent.tab')||'grupal'}catch(e){return 'grupal'}})(),ALMA_RENT_AB=new Set(),ALMA_RENT_CARGADO=false;
{const st=document.createElement('style');st.textContent='body.alma-admin [data-page="rentabilidad"]{display:none!important}'
 +'.alma-rt-res{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin:0 0 14px}.alma-rt-res>div{border:1px solid var(--line,#e5e1ee);border-radius:14px;padding:10px 12px;background:var(--panel,#fff)}.alma-rt-res small{display:block;color:var(--muted,#666)}.alma-rt-res strong{font-size:20px}'
 +'.alma-rt-g{border:1px solid var(--line,#e5e1ee);border-radius:14px;margin:0 0 8px;overflow:hidden;background:var(--panel,#fff)}.alma-rt-gh{display:flex;gap:10px;align-items:center;padding:10px 12px;cursor:pointer;flex-wrap:wrap}.alma-rt-gh .n{flex:1;min-width:180px}.alma-rt-gh .k{display:flex;gap:14px;flex-wrap:wrap;font-size:12px}.alma-rt-gh .k span b{display:block;font-size:14px}'
 +'.alma-rt-p{display:grid;grid-template-columns:1.4fr repeat(5,1fr) 1.2fr;gap:6px;align-items:center;padding:7px 12px;border-top:1px solid var(--line,#eee);font-size:12.5px}.alma-rt-p.hd{font-size:11px;font-weight:700;color:var(--muted,#666);background:var(--soft,#faf9fc)}.alma-rt-p .r{text-align:right}'
 +'@media(max-width:760px){.alma-rt-p{grid-template-columns:1fr 1fr;}.alma-rt-p.hd{display:none}.alma-rt-p>div:before{content:attr(data-l);display:block;font-size:10.5px;color:var(--muted,#777)}.alma-rt-p .r{text-align:left}}'
 +'.alma-rt-flag{display:inline-block;border-radius:999px;padding:3px 9px;font-weight:700;font-size:12px;white-space:nowrap}.alma-rt-flag.v{background:#e7f6ec;color:#17663a}.alma-rt-flag.r{background:#fde8e8;color:#b42318}.alma-rt-flag.s{background:#f1f1f1;color:#666}'
 +'.alma-rt-sub{margin:14px 0 8px;font-size:15px}.alma-rt-ctl{border:1px dashed #b9a6d8;border-radius:14px;padding:10px 12px;margin:0 0 14px;background:#fbf9ff;font-size:13px}.alma-rt-ctl table{width:100%;border-collapse:collapse}.alma-rt-ctl td{padding:4px 6px;border-bottom:1px solid #eee}.alma-rt-ctl td.r{text-align:right;white-space:nowrap}'
 +'.alma-rt-uso{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:6px;align-items:center;padding:5px 0;border-bottom:1px solid #eee;font-size:12.5px}';document.head.appendChild(st)}
{const ref=document.querySelector('nav [data-page="saneamiento"]')||document.querySelector('nav [data-page="tesoreria"]');
 if(ref&&!document.querySelector('[data-page="rentabilidad"]')){
  ref.insertAdjacentHTML('afterend','<button data-page="rentabilidad" data-admin-only="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg><span>Rentabilidad</span></button>');
  const b=ref.nextElementSibling;b.addEventListener('click',()=>switchPage('rentabilidad'));if(window.demoRole==='vendedor')b.style.display='none'}
 const sec=$('saneamiento')||$('tesoreria');if(sec&&!$('rentabilidad'))sec.insertAdjacentHTML('afterend','<section class="page" id="rentabilidad"><p class="description">Cuánto deja cada pasajero, cuánto de esa ganancia ya se cobró y se puede usar, y cuánto se usó. <b>🟢 Verde</b>: lo que se puede usar · <b>🔴 Rojo</b>: no tocar (lo cobrado todavía es del operador o ya se usó) · <b>⚪ Gris</b>: falta cargar el neto del operador. Solo socios.</p>'
  +'<div class="panel"><div class="alma-san-top"><div class="alma-restabs" id="almaRentTabs"></div><button class="btn" type="button" onclick="almaRentUsar()">− Usar rentabilidad</button></div><div id="almaRentBody"><p class="empty">Cargando…</p></div></div></section>');
 document.body.insertAdjacentHTML('beforeend','<dialog id="almaRentDlg" class="dialog"><div class="modalhead"><h2>Usar rentabilidad</h2><button class="btn ghost tiny" type="button" onclick="goBack()">← Volver</button></div><div class="modalbody"><div class="formgrid">'
  +'<label class="field">Fecha<input type="date" id="almaRuFecha"></label><label class="field">Tipo<select id="almaRuTipo"><option>Gasto</option><option>Sueldo</option><option>Retiro de socio</option><option>Pago a operador de otro viaje</option><option>Otro</option></select></label>'
  +'<label class="field full">Concepto<input id="almaRuConc" placeholder="Ej.: alquiler oficina Centro diciembre"></label>'
  +'<label class="field">Moneda<select id="almaRuMon"><option>USD</option><option>ARS</option></select></label><label class="field">Importe total<input type="number" id="almaRuTot" min="0.01" step="0.01"></label></div>'
  +'<div style="display:flex;gap:8px;align-items:center;margin:12px 0 6px;flex-wrap:wrap"><b style="flex:1">¿De qué pasajeros sale?</b><button class="btn ghost tiny" type="button" onclick="almaRentRepartir()">Repartir automático</button></div><p class="hint" id="almaRuInfo"></p><div id="almaRuLista"></div></div>'
  +'<div class="modalfoot"><button class="btn plain" type="button" onclick="closeDialog(\'almaRentDlg\')">Cancelar</button><button class="btn" type="button" id="almaRuOk" onclick="almaRentGuardarUso()">Registrar uso</button></div></dialog>')}
{const o=window.switchPage;window.switchPage=(id,...a)=>{if(id==='rentabilidad'&&!adminOnly())return;const r=o(id,...a);if(id==='rentabilidad')almaRentCargar();return r}}

const almaR2=n=>Math.round((Number(n)||0)*100)/100;
async function almaRentCargar(){if(window.almaRent){try{ALMA_RENT_USOS=await window.almaRent.listar()}catch(e){ALMA_RENT_USOS=[];notify('No se pudieron leer los usos de rentabilidad: '+e.message)}}ALMA_RENT_CARGADO=true;almaRentRender()}
function almaRentUsado(bid){let s=0;for(const u of ALMA_RENT_USOS){if(u.anulado)continue;for(const d of u.detalle||[])if(d.bookingId===bid)s+=Number(d.monto)||0}return almaR2(s)}
function almaRentCobrado(b){return state.payments.filter(x=>x.bookingId===b.id&&!x.voidedAt&&x.method!==ALMA_HER).reduce((s,x)=>s+Number(x.amount),0)}
function almaRentHeredado(b){return state.payments.filter(x=>x.bookingId===b.id&&!x.voidedAt&&x.method===ALMA_HER).reduce((s,x)=>s+Number(x.amount),0)}
/* Neto del operador de una reserva: compromisos propios + parte de los compromisos de la salida (prorrateado por venta) */
function almaRentNeto(b){const c=cur(b),act=x=>accountStatus(x)!=='Baja';let neto=0,pag=0,hay=false,otraMon=false;
 for(const e of state.expenses){if(e.bookingId===b.id||e.operationKey==='B:'+b.id){if(e.currency!==c){otraMon=true;continue}hay=true;neto+=Number(e.amount);pag+=paidSupplier(e)}}
 if(!hay&&b.kind==='grupal'&&b.groupId){const g=findGroup(b.groupId),gs=state.expenses.filter(e=>e.operationKey==='G:'+b.groupId&&!e.bookingId&&e.currency===c);
  otraMon=otraMon||state.expenses.some(e=>e.operationKey==='G:'+b.groupId&&!e.bookingId&&e.currency!==c);
  const gTot=gs.reduce((s,e)=>s+Number(e.amount),0),gPag=gs.reduce((s,e)=>s+paidSupplier(e),0);
  if(g&&Number(g.netPerPax)>0&&(g.currency||'USD')===c){ // neto por pasajero de la salida; lo pagado al operador de la salida se reparte en proporción
   hay=true;neto=Number(g.netPerPax)+(b.roomType==='Single'?Number(g.netSingle||0):0);pag=gTot>0?Math.min(neto,gPag*neto/gTot):0}
  else if(gs.length){const bs=state.bookings.filter(x=>x.groupId===b.groupId&&act(x)),tv=bs.reduce((s,x)=>s+total(x),0),k=tv>0?total(b)/tv:1/(bs.length||1);hay=true;neto=gTot*k;pag=gPag*k}}
 return {neto:almaR2(neto),pag:almaR2(pag),hay,otraMon}}
function almaRentFila(b){const c=cur(b),venta=almaR2(total(b)),n=almaRentNeto(b),cob=almaR2(almaRentCobrado(b)),her=almaR2(almaRentHeredado(b)),usado=almaRentUsado(b.id);
 const gan=n.hay?almaR2(venta-n.neto):null,disp=n.hay?almaR2(Math.min(cob-n.neto,gan)-usado):null;
 return {b,c,venta,neto:n.neto,pagOp:n.pag,falta:almaR2(n.neto-n.pag),hay:n.hay,otraMon:n.otraMon,cob,her,usado,gan,disp,estado:!n.hay?'s':disp>0.009?'v':'r'}}
function almaRentFlag(f){return f.estado==='v'?'<span class="alma-rt-flag v">🟢 '+money(f.disp,f.c)+'</span>':f.estado==='r'?'<span class="alma-rt-flag r">🚩 No tocar</span>':'<span class="alma-rt-flag s">⚪ Sin neto</span>'}
function almaRentPaxHtml(f){const b=f.b,why=f.estado==='r'?(f.usado>0&&f.cob-f.neto>0?'Ya se usó lo disponible':f.cob<=f.neto?'Lo cobrado todavía cubre al operador':'Sin ganancia'):f.estado==='s'?'Cargá el compromiso con el operador':'';
 return '<div class="alma-rt-p"><div data-l="Pasajero"><b>'+esc(b.client)+'</b>'+(b.kind!=='grupal'?'<span class="sub">'+esc(trip(b))+' · '+esc(bookingFile(b))+'</span>':'')+(f.her?'<span class="sub">Heredado sociedad anterior '+money(f.her,f.c)+'</span>':'')+(f.otraMon?'<span class="sub" style="color:#b54708">Hay compromisos en otra moneda</span>':'')+'</div>'
  +'<div class="r" data-l="Venta">'+money(f.venta,f.c)+'</div><div class="r" data-l="Neto operador">'+(f.hay?money(f.neto,f.c)+'<span class="sub">'+(f.falta>0.009?'Falta pagar '+money(f.falta,f.c):'Pagado')+'</span>':'<span class="sub">—</span>')+'</div>'
  +'<div class="r" data-l="Ganancia">'+(f.hay?'<b>'+money(f.gan,f.c)+'</b>':'—')+'</div><div class="r" data-l="Cobrado">'+money(f.cob,f.c)+'</div><div class="r" data-l="Usado">'+(f.usado?money(f.usado,f.c):'—')+'</div>'
  +'<div data-l="Se puede usar">'+almaRentFlag(f)+(why?'<span class="sub">'+why+'</span>':'')+'</div></div>'}
const ALMA_RT_HD='<div class="alma-rt-p hd"><div>Pasajero</div><div class="r">Venta</div><div class="r">Neto operador</div><div class="r">Ganancia</div><div class="r">Cobrado</div><div class="r">Usado</div><div>Se puede usar</div></div>';
function almaRentTot(fs){const t={};for(const f of fs){const x=t[f.c]||(t[f.c]={venta:0,gan:0,disp:0,usado:0,cob:0,sinNeto:0,rojo:0,verde:0});x.venta+=f.venta;x.cob+=f.cob;x.usado+=f.usado;if(f.hay){x.gan+=f.gan;if(f.disp>0)x.disp+=f.disp}if(f.estado==='s')x.sinNeto++;if(f.estado==='r')x.rojo++;if(f.estado==='v')x.verde++}return t}
function almaRentGrupoHtml(key,titulo,sub,fs){const t=almaRentTot(fs),ab=ALMA_RENT_AB.has(key);
 return '<div class="alma-rt-g"><div class="alma-rt-gh" onclick="almaRentAbrir(&quot;'+key+'&quot;)"><div class="n"><b>'+esc(titulo)+'</b><span class="sub">'+esc(sub)+'</span></div><div class="k">'
  +Object.entries(t).map(([c,x])=>x.sinNeto&&x.sinNeto===fs.filter(f=>f.c===c).length?'<span>Ganancia<b style="color:#888">Sin neto cargado</b></span>':'<span>Ganancia<b>'+money(x.gan,c)+'</b></span><span>Se puede usar<b style="color:'+(x.disp>0.009?'#17663a':'#b42318')+'">'+money(x.disp,c)+'</b></span>').join('')
  +'<span>'+(Object.values(t).reduce((n,x)=>n+x.verde,0)?'🟢'+Object.values(t).reduce((n,x)=>n+x.verde,0)+' ':'')+(Object.values(t).reduce((n,x)=>n+x.rojo,0)?'🚩'+Object.values(t).reduce((n,x)=>n+x.rojo,0)+' ':'')+(Object.values(t).reduce((n,x)=>n+x.sinNeto,0)?'⚪'+Object.values(t).reduce((n,x)=>n+x.sinNeto,0):'')+'<b>'+(ab?'▲':'▼')+'</b></span></div></div>'
  +(ab?ALMA_RT_HD+fs.map(almaRentPaxHtml).join(''):'')+'</div>'}
window.almaRentAbrir=k=>{ALMA_RENT_AB.has(k)?ALMA_RENT_AB.delete(k):ALMA_RENT_AB.add(k);almaRentRender()};
window.almaRentTab=t=>{ALMA_RENT_TAB=t;try{localStorage.setItem('almaRent.tab',t)}catch(e){}almaRentRender()};
function almaRentFilas(){return state.bookings.filter(b=>accountStatus(b)!=='Baja').map(almaRentFila)}
function almaRentControl(fs){
 const pagOpAll=c=>state.supplierPayments.filter(p=>{const e=state.expenses.find(e=>e.id===p.expenseId);return e&&e.currency===c}).reduce((s,p)=>s+Number(p.amount||0),0);
 const usos=c=>ALMA_RENT_USOS.filter(u=>!u.anulado&&u.moneda===c).reduce((s,u)=>s+Number(u.total),0);
 const real=c=>cashBalance('centro',c)+cashBalance('policlinico',c)+almaCtasTotal(c);
 const falta=c=>fs.filter(f=>f.c===c&&f.hay).reduce((s,f)=>s+Math.max(0,Math.min(f.falta,f.cob)),0);
 return '<div class="alma-rt-ctl"><b>¿La plata está?</b> <span class="sub" style="display:inline">Control general, por moneda (estimado)</span><table><tbody>'
  +['USD','ARS'].map(c=>{const cob=fs.filter(f=>f.c===c).reduce((s,f)=>s+f.cob,0),po=pagOpAll(c),u=usos(c),deb=cob-po-u,r=real(c),dif=r-deb,res=falta(c);
   return '<tr><td colspan="2" style="background:#f4f1fa"><b>'+(c==='USD'?'Dólares':'Pesos')+'</b></td></tr>'
    +'<tr><td>Cobrado a pasajeros (sin heredado)</td><td class="r">'+money(cob,c)+'</td></tr><tr><td>− Pagado a operadores</td><td class="r">'+money(po,c)+'</td></tr><tr><td>− Usos de rentabilidad registrados</td><td class="r">'+money(u,c)+'</td></tr>'
    +'<tr><td><b>= Debería haber</b><span class="sub">de eso, '+money(res,c)+' ya cobrado se le debe a operadores: no tocar</span></td><td class="r"><b>'+money(deb,c)+'</b></td></tr><tr><td>Hay en cajas y cuentas (Centro, Gaona, bancos, cuentas de socios)</td><td class="r">'+money(r,c)+'</td></tr>'
    +'<tr><td><b>'+(dif<-0.5?'⚠ Falta: se usó sin registrar (gastos, sueldos, retiros)':'Diferencia (ingresos o saldos iniciales que no son de pasajeros)')+'</b></td><td class="r"><b style="color:'+(dif<-0.5?'#b42318':'#17663a')+'">'+money(dif,c)+'</b></td></tr>'}).join('')+'</tbody></table></div>'}
function almaRentUsosHtml(){const us=ALMA_RENT_USOS;if(!us.length)return '<p class="sub">Todavía no se registraron usos de rentabilidad. Cuando hagas un gasto, pagues sueldos o retires plata, tocá «− Usar rentabilidad» y elegí de qué pasajeros sale.</p>';
 return us.map(u=>'<div class="alma-rt-uso"'+(u.anulado?' style="opacity:.5;text-decoration:line-through"':'')+'><div><b>'+esc(u.tipo)+'</b> · '+esc(u.concepto||'')+'<span class="sub">'+fmt(u.fecha)+' · '+esc(u.creado_por||'')+' · '+(u.detalle||[]).length+' pasajero/s: '+esc((u.detalle||[]).map(d=>findBooking(d.bookingId)?.client||'?').join(', '))+'</span></div><div class="r" style="text-align:right"><b>'+money(u.total,u.moneda)+'</b></div><div style="text-align:right">'+(u.anulado?'<span class="sub">Anulado</span>':'<button class="btn ghost tiny" type="button" onclick="almaRentAnular(&quot;'+u.id+'&quot;)">Anular</button>')+'</div></div>').join('')}
window.almaRentRender=()=>{const box=$('almaRentBody');if(!box)return;if(!ALMA_RENT_CARGADO){box.innerHTML='<p class="empty">Cargando…</p>';return}
 const fs=almaRentFilas(),tabs=[['grupal','👥 Grupales'],['individual','🧳 Individuales'],['usos','− Usos registrados'],['control','💰 ¿La plata está?']];
 $('almaRentTabs').innerHTML=tabs.map(([k,l])=>'<button type="button" class="'+(ALMA_RENT_TAB===k?'on':'')+'" onclick="almaRentTab(&quot;'+k+'&quot;)">'+l+'</button>').join('');
 const t=almaRentTot(fs);let h='<div class="alma-rt-res">'+Object.entries(t).sort().map(([c,x])=>'<div><small>'+(c==='USD'?'Dólares':'Pesos')+' · se puede usar hoy</small><strong style="color:'+(x.disp>0.009?'#17663a':'#b42318')+'">'+money(x.disp,c)+'</strong><small>Ganancia total '+money(x.gan,c)+' · usado '+money(x.usado,c)+(x.sinNeto?' · ⚪ '+x.sinNeto+' sin neto':'')+'</small></div>').join('')+'</div>';
 if(ALMA_RENT_TAB==='grupal'){const gs=state.groups.slice().sort((a,b)=>String(a.departure||'').localeCompare(String(b.departure||'')));
  for(const [tipo,tit,desc] of [['propia','Salidas propias','Armadas por Alma Viajera (aunque salgan a través de un operador)'],['operador','Salidas de operador','Salidas de catálogo de un operador']]){
   const gg=gs.filter(g=>(g.salidaTipo||'propia')===tipo).map(g=>({g,fs:fs.filter(f=>f.b.kind==='grupal'&&f.b.groupId===g.id)})).filter(x=>x.fs.length);
   h+='<h3 class="alma-rt-sub">'+tit+' <span class="sub" style="display:inline">· '+desc+'</span></h3>'+(gg.length?gg.map(x=>almaRentGrupoHtml('g'+x.g.id,x.g.name,(x.g.fileNumber||'')+' · '+(fmt(x.g.departure)||'sin fecha')+' · '+x.fs.length+' pasajero/s',x.fs)).join(''):'<p class="sub">No hay salidas de este tipo con pasajeros.</p>')}}
 else if(ALMA_RENT_TAB==='individual'){for(const [k,tit] of [['individual','Viajes individuales'],['aereo','Aéreos'],['asistencia','Asistencias']]){const ff=fs.filter(f=>f.b.kind===k).sort((a,b)=>String(a.b.departure||'').localeCompare(String(b.b.departure||'')));if(!ff.length)continue;
   h+='<h3 class="alma-rt-sub">'+tit+'</h3>'+almaRentGrupoHtml('k'+k,tit,ff.length+' reserva/s',ff)}}
 else if(ALMA_RENT_TAB==='usos')h+=almaRentUsosHtml();
 else h+=almaRentControl(fs);
 box.innerHTML=h};
{const o=render;render=(...a)=>{const r=o(...a);if($('rentabilidad')?.classList.contains('active'))almaRentRender();return r}}

/* ---------- Usar rentabilidad: reparte un gasto, sueldo o retiro entre pasajeros con disponible ---------- */
function almaRentDisponibles(c){return almaRentFilas().filter(f=>f.c===c&&f.estado==='v').sort((a,b)=>b.disp-a.disp)}
window.almaRentUsar=()=>{$('almaRuFecha').value=today();$('almaRuTipo').value='Gasto';$('almaRuConc').value='';$('almaRuTot').value='';almaRentListaUso();openDlg('almaRentDlg')};
function almaRentListaUso(){const c=$('almaRuMon').value,ds=almaRentDisponibles(c),tot=ds.reduce((s,f)=>s+f.disp,0);
 $('almaRuInfo').textContent=ds.length?'Disponible en '+c+': '+money(tot,c)+' entre '+ds.length+' pasajero/s. Poné cuánto sale de cada uno o tocá «Repartir automático».':'No hay pasajeros con rentabilidad disponible en '+c+'.';
 $('almaRuLista').innerHTML=ds.map(f=>'<div class="alma-rt-uso"><div><b>'+esc(f.b.client)+'</b><span class="sub">'+esc(trip(f.b))+'</span></div><div style="text-align:right">'+almaRentFlag(f)+'</div><div><input type="number" min="0" step="0.01" max="'+f.disp+'" data-bid="'+esc(f.b.id)+'" placeholder="0" style="width:100%"></div></div>').join('');almaRentSuma()}
function almaRentSuma(){const s=[...document.querySelectorAll('#almaRuLista [data-bid]')].reduce((n,i)=>n+(Number(i.value)||0),0),t=Number($('almaRuTot').value)||0,c=$('almaRuMon').value;
 $('almaRuOk').textContent='Registrar uso'+(t?' · asignado '+money(s,c)+' de '+money(t,c):'')}
$('almaRuMon')?.addEventListener('change',almaRentListaUso);$('almaRentDlg')?.addEventListener('input',almaRentSuma);
window.almaRentRepartir=()=>{let t=Number($('almaRuTot').value)||0;if(!t){alert('Primero poné el importe total.');return}
 for(const i of document.querySelectorAll('#almaRuLista [data-bid]')){const m=Math.min(Number(i.max)||0,t);i.value=m>0?almaR2(m):'';t=almaR2(t-m)}
 almaRentSuma();if(t>0.009)alert('No alcanza la rentabilidad disponible: faltan '+money(t,$('almaRuMon').value)+'. Registrá solo lo que hay o revisá los netos.')};
window.almaRentGuardarUso=async()=>{const c=$('almaRuMon').value,t=almaR2($('almaRuTot').value),det=[...document.querySelectorAll('#almaRuLista [data-bid]')].map(i=>({bookingId:i.dataset.bid,monto:almaR2(i.value)})).filter(d=>d.monto>0);
 const s=almaR2(det.reduce((n,d)=>n+d.monto,0));if(!(t>0)){alert('Poné el importe total.');return}if(!det.length){alert('Elegí de qué pasajeros sale.');return}
 if(Math.abs(s-t)>0.009){alert('Lo asignado a pasajeros ('+money(s,c)+') no coincide con el total ('+money(t,c)+').');return}
 for(const i of document.querySelectorAll('#almaRuLista [data-bid]'))if((Number(i.value)||0)>Number(i.max)+0.009){alert('A un pasajero le asignaste más de lo que tiene disponible.');return}
 const btn=$('almaRuOk');btn.disabled=true;
 try{const u=await window.almaRent.crear({fecha:$('almaRuFecha').value||today(),tipo:$('almaRuTipo').value,concepto:$('almaRuConc').value.trim(),moneda:c,total:t,detalle:det});if(!u)throw new Error('No tenés permiso (solo socios).');
  ALMA_RENT_USOS.unshift(u);closeDialog('almaRentDlg');notify('Uso de rentabilidad registrado');almaRentRender()}catch(e){alert('No se pudo registrar: '+e.message)}finally{btn.disabled=false}};
window.almaRentAnular=async id=>{if(!confirm('¿Anular este uso de rentabilidad? La plata vuelve a figurar como disponible en esos pasajeros.'))return;
 try{const u=await window.almaRent.anular(id);const i=ALMA_RENT_USOS.findIndex(x=>x.id===id);if(i>=0&&u)ALMA_RENT_USOS[i]=u;almaRentRender()}catch(e){alert('No se pudo anular: '+e.message)}};
