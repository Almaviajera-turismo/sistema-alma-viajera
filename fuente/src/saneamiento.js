/* ---------- 🩺 Saneamiento: salidas con señas cobradas por la sociedad anterior (solo socios) ----------
   Cada salida tiene una planilla propia (tabla saneamiento, datos jsonb): filas por pasajero, pagos al operador y tarifas.
   Falta cubrir = neto al operador − pagado al operador − lo que falta cobrar a los pasajeros + lo que hay que devolver. */
pageTitles.saneamiento='Saneamiento de salidas';
ALMA_FIN_PAGES.push('saneamiento');
{const st=document.createElement('style');st.textContent='body.alma-admin [data-page="saneamiento"]{display:none!important}';document.head.appendChild(st)}
{const fin=document.querySelector('nav [data-page="tesoreria"]')||document.querySelector('[data-page="tesoreria"]');
 if(fin&&!document.querySelector('[data-page="saneamiento"]')){
  fin.insertAdjacentHTML('afterend','<button data-page="saneamiento" data-admin-only="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12h6M12 9v6"/></svg><span>Saneamiento</span></button>');
  const b=fin.nextElementSibling;b.addEventListener('click',()=>switchPage('saneamiento'));if(window.demoRole==='vendedor')b.style.display='none'}
 const tes=$('tesoreria');if(tes&&!$('saneamiento'))tes.insertAdjacentHTML('afterend','<section class="page" id="saneamiento"><p class="description">Salidas con señas que cobró la sociedad anterior. Cuánto hay que pagar al operador, cuánto falta cobrar, qué hay que devolver y cuánto falta cubrir para que viajen todos. Solo socios.</p>'
  +'<div class="panel"><div class="alma-san-top"><div class="alma-restabs" id="almaSanTabs"></div><button class="btn ghost tiny" type="button" onclick="almaSanAgregar()">+ Agregar salida</button></div><div id="almaSanBody"><p class="empty">Cargando…</p></div></div></section>')}
{const o=window.switchPage;window.switchPage=(id,...a)=>{if(id==='saneamiento'&&!adminOnly())return;const r=o(id,...a);if(id==='saneamiento')almaSanCargar();return r}}
let ALMA_SAN=[],ALMA_SAN_SEL=(()=>{try{return localStorage.getItem('almaSan.sel')||''}catch(e){return ''}})(),almaSanTimer=null,almaSanEstado='';
const almaSanAlma=x=>x&&ALMA_SAN_SIS[x.id]!=null?ALMA_SAN_SIS[x.id]:almaSanN(x?.alma);
const almaSanN=v=>{const n=Number(String(v??'').replace(',','.'));return isFinite(n)?n:0};
const almaSanR2=n=>Math.round(n*100)/100;
function almaSanGrupo(id){return state.groups.find(g=>g.id===id)}
function almaSanCalc(d){const f=d.filas||[],vi=f.filter(x=>x.viaja!==false),no=f.filter(x=>x.viaja===false);
 const neto=x=>almaSanN(x.aereo)+almaSanN(x.terrestre)+almaSanN(x.varios);
 const s={venta:0,sena:0,alma:0,saldo:0,neto:0,devolver:0,pax:0,her:{venta:0,neto:0,saldo:0},nue:{venta:0,neto:0,rent:0}};
 for(const x of vi){const p=almaSanN(x.precio),se=almaSanN(x.sena),al=almaSanAlma(x),n=neto(x);s.venta+=p;s.sena+=se;s.alma+=al;s.saldo+=p-se-al;s.neto+=n;s.pax+=almaSanN(x.pax)||1;
  const k=x.bloque==='new'?'nue':'her';s[k].venta+=p;s[k].neto+=n;if(k==='her')s.her.saldo+=p-se-al;else s.nue.rent+=p-n}
 for(const x of no){s.alma+=almaSanAlma(x);s.devolver+=x.devolver!=null&&x.devolver!==''?almaSanN(x.devolver):almaSanN(x.sena)}
 s.pagadoOp=(d.pagosOp||[]).reduce((t,p)=>t+almaSanN(p.monto),0);
 s.falta=almaSanR2(s.neto-s.pagadoOp-s.saldo-s.alma+s.devolver);s.resto=almaSanR2(s.neto-s.pagadoOp);s.rent=almaSanR2(s.venta-s.neto);return s}
async function almaSanCargar(){const body=$('almaSanBody');if(!body)return;
 if(!window.almaSan){body.innerHTML='<p class="empty">Esta sección necesita el sistema en línea.</p>';return}
 try{ALMA_SAN=await window.almaSan.listar();ALMA_SAN.forEach(x=>x.orig=JSON.parse(JSON.stringify(x.datos||{})))}catch(e){body.innerHTML='<p class="empty">No se pudo cargar: '+esc(e.message)+'</p>';return}
 if(!ALMA_SAN.find(x=>x.salida_id===ALMA_SAN_SEL))ALMA_SAN_SEL=ALMA_SAN[0]?.salida_id||'';almaSanRender()}
window.almaSanVer=id=>{ALMA_SAN_SEL=id;try{localStorage.setItem('almaSan.sel',id)}catch(e){}almaSanRender()};
function almaSanTabs(){const el=$('almaSanTabs');if(!el)return;el.innerHTML=ALMA_SAN.map(x=>{const g=almaSanGrupo(x.salida_id);ALMA_SAN_SIS=almaSanCaja(x.salida_id,(x.datos||{}).filas,(x.datos||{}).salidasCaja).porFila;const s=almaSanCalc(x.datos||{});
 return '<button type="button" class="'+(x.salida_id===ALMA_SAN_SEL?'on':'')+'" onclick="almaSanVer(\''+x.salida_id+'\')">'+esc(g?.name||'Salida')+' <span>'+(s.falta>0?'falta '+money(Math.round(s.falta),'USD'):'✓')+'</span></button>'}).join('')}
function almaSanSistema(sid){const bs=state.bookings.filter(b=>b.groupId===sid&&accountStatus(b)!=='Baja');
 const t=bs.reduce((a,b)=>({n:a.n+1,venta:a.venta+total(b),cob:a.cob+paid(b),saldo:a.saldo+balance(b)}),{n:0,venta:0,cob:0,saldo:0});return t}
const ALMA_SAN_COLS=[['nombre','Pasajero/s','t'],['base','Base','b'],['pax','Pax','n'],['precio','Precio venta','n'],['sena','Pag. soc. anterior','n'],['alma','Alma Global','n'],['aereo','Aéreo','n'],['terrestre','Terrestre','n'],['varios','Varios','n']];
function almaSanFila(x){const n=almaSanN(x.aereo)+almaSanN(x.terrestre)+almaSanN(x.varios),vi=x.viaja!==false,p=almaSanN(x.precio),se=almaSanN(x.sena)+almaSanAlma(x);
 const inp=([k,,t])=>k==='alma'?'<td class="r" title="Cobrado en el sistema (se actualiza solo)"><b>'+money(almaSanAlma(x),'USD')+'</b></td>':t==='b'?'<td><select data-k="'+k+'">'+['SGL','DBL','TPL','CPL'].map(o=>'<option'+(x[k]===o?' selected':'')+'>'+o+'</option>').join('')+'</select></td>'
  :'<td><input data-k="'+k+'" '+(t==='n'?'inputmode="decimal" class="r" ':'')+'value="'+esc(x[k]??'')+'"'+(k==='nombre'?' style="min-width:170px"':'')+'></td>';
 return '<tr data-id="'+esc(x.id)+'" class="'+(vi?'':'alma-san-no')+'">'+ALMA_SAN_COLS.map(inp).join('')
  +'<td class="r"><b>'+money(almaSanR2(vi?p-se:0),'USD')+'</b></td><td class="r">'+money(almaSanR2(vi?n:0),'USD')+'</td><td class="r '+(vi&&p-n<0?'neg':'')+'">'+money(almaSanR2(vi?p-n:0),'USD')+'</td>'
  +'<td><label class="alma-san-ck"><input type="checkbox" data-k="viaja"'+(vi?' checked':'')+'> viaja</label>'+(vi?'':'<input data-k="devolver" inputmode="decimal" class="r" title="A devolver" placeholder="A devolver" value="'+esc(x.devolver??se)+'">')+'</td>'
  +'<td><input data-k="obs" value="'+esc(x.obs||'')+'" style="min-width:180px"></td><td><button class="btn ghost tiny" type="button" title="Borrar fila" onclick="almaSanBorrarFila(\''+esc(x.id)+'\')">🗑</button></td></tr>'}
function almaSanTabla(d,bloque,tit){const fs=(d.filas||[]).filter(x=>(x.bloque==='new'?'new':'her')===bloque),vi=fs.filter(x=>x.viaja!==false);
 const sum=k=>vi.reduce((t,x)=>t+almaSanN(x[k]),0),neto=vi.reduce((t,x)=>t+almaSanN(x.aereo)+almaSanN(x.terrestre)+almaSanN(x.varios),0);
 return '<h3 class="alma-san-h">'+tit+' <small>'+vi.length+' fila'+(vi.length===1?'':'s')+' que viajan</small></h3><div class="tw alma-san-tw"><table class="alma-san-t"><thead><tr>'+ALMA_SAN_COLS.map(c=>'<th'+(c[2]==='n'?' class="r"':'')+'>'+c[1]+'</th>').join('')
  +'<th class="r">Saldo pax</th><th class="r">Neto</th><th class="r">Rentab.</th><th>Estado</th><th>Obs.</th><th></th></tr></thead><tbody>'+fs.map(almaSanFila).join('')
  +'</tbody><tfoot><tr><td colspan="3"><button class="btn ghost tiny" type="button" onclick="almaSanNuevaFila(\''+bloque+'\')">+ Agregar fila</button></td><td class="r">'+money(sum('precio'),'USD')+'</td><td class="r">'+money(sum('sena'),'USD')+'</td><td class="r">'+money(vi.reduce((t,x)=>t+almaSanAlma(x),0),'USD')+'</td><td colspan="3"></td><td class="r"><b>'+money(almaSanR2(sum('precio')-sum('sena')-vi.reduce((t,x)=>t+almaSanAlma(x),0)),'USD')+'</b></td><td class="r">'+money(almaSanR2(neto),'USD')+'</td><td class="r">'+money(almaSanR2(sum('precio')-neto),'USD')+'</td><td colspan="3"></td></tr></tfoot></table></div>'}
function almaSanRender(){almaSanTabs();const body=$('almaSanBody');if(!body)return;const x=ALMA_SAN.find(y=>y.salida_id===ALMA_SAN_SEL);
 if(!x){body.innerHTML='<p class="empty">Todavía no hay salidas en saneamiento. Tocá «+ Agregar salida».</p>';return}
 const d=x.datos||(x.datos={}),cj=almaSanCaja(x.salida_id,d.filas,d.salidasCaja);ALMA_SAN_SIS=cj.porFila;const s=almaSanCalc(d),g=almaSanGrupo(x.salida_id),sis=almaSanSistema(x.salida_id),pct=s.neto>0?Math.max(0,Math.min(100,Math.round((1-Math.max(0,s.falta)/s.neto)*100))):100;
 const card=(l,v,h,cls)=>'<div class="alma-san-card '+(cls||'')+'"><span>'+l+'</span><b>'+v+'</b>'+(h?'<small>'+h+'</small>':'')+'</div>';
 const tar=(d.tarifas||[]).map((t,i)=>{const r=almaSanN(t.venta)-almaSanN(t.neto),k=r>0&&s.falta>0?Math.ceil(s.falta/r):0;
  return '<tr data-t="'+i+'"><td><input data-tk="tipo" style="min-width:120px" value="'+esc(t.tipo||'')+'"></td><td><input data-tk="venta" class="r" inputmode="decimal" value="'+esc(t.venta??'')+'"></td><td><input data-tk="neto" class="r" inputmode="decimal" value="'+esc(t.neto??'')+'"></td><td class="r">'+money(almaSanR2(r),'USD')+'</td><td class="r"><b>'+(s.falta<=0?'—':k?k+' más':'—')+'</b></td><td><button class="btn ghost tiny" type="button" onclick="almaSanBorrarTarifa('+i+')">🗑</button></td></tr>'}).join('');
 const pagos=(d.pagosOp||[]).map((p,i)=>'<tr data-p="'+i+'"><td><input type="date" data-pk="fecha" value="'+esc(p.fecha||'')+'"></td><td><input data-pk="operador" value="'+esc(p.operador||'')+'" placeholder="Operador"></td><td><input data-pk="monto" class="r" inputmode="decimal" value="'+esc(p.monto??'')+'"></td><td><input data-pk="nota" value="'+esc(p.nota||'')+'" placeholder="Detalle"></td><td><button class="btn ghost tiny" type="button" onclick="almaSanBorrarPago('+i+')">🗑</button></td></tr>').join('');
 body.innerHTML='<div class="alma-san-head"><div><h2 style="margin:0">'+esc(g?.name||'Salida')+'</h2><span class="sub">'+esc(g?.fileNumber||'')+(g?.departure?' · sale '+fmt(g.departure):'')+' · '+s.pax+' pasajeros viajan</span></div><span class="sub" id="almaSanEstado">'+esc(almaSanEstado)+'</span></div>'
  +'<div class="alma-san-cards">'+card('Falta cubrir',money(Math.max(0,s.falta),'USD'),s.falta>0?'aunque todos paguen su saldo':'¡Saneada! Sobra '+money(-s.falta,'USD'),s.falta>0?'bad':'ok')
  +card('Neto al operador',money(almaSanR2(s.neto),'USD'),'pagado '+money(s.pagadoOp,'USD')+' · resta '+money(s.resto,'USD'))
  +card('Falta cobrar a pasajeros',money(almaSanR2(s.saldo),'USD'),'venta '+money(s.venta,'USD'))
  +card('Se llevó la sociedad anterior',money(almaSanR2(s.sena+s.devolver),'USD'),'señas que ya no están (incluye las a devolver)')
  +card('Cobrado por Alma Global',money(almaSanR2(s.alma),'USD'),'según el sistema')
  +card('A devolver',money(s.devolver,'USD'),'pasajeros que no viajan',s.devolver?'warn':'')
  +card('Ganancia ventas nuevas',money(almaSanR2(s.nue.rent),'USD'),'ya restada de lo que falta')+'</div>'
  +'<div class="alma-san-bar"><i style="width:'+pct+'%"></i></div><p class="hint" style="margin:4px 0 14px">'+pct+'% cubierto · <b>Cuenta:</b> se llevó la sociedad anterior '+money(almaSanR2(s.sena+s.devolver),'USD')+' − ganancia de la salida '+money(s.rent,'USD')+(s.pagadoOp?' − pagos al operador '+money(s.pagadoOp,'USD'):'')+' = falta cubrir '+money(s.falta,'USD')+'.<br>Según el sistema: '+sis.n+' reservas, venta '+money(almaSanR2(sis.venta),'USD')+', cobrado '+money(almaSanR2(sis.cob),'USD')+' (incluye saldo a favor de la sociedad anterior), saldo '+money(almaSanR2(sis.saldo),'USD')+'. <a href="#" onclick="event.preventDefault();showGroupDetail(\''+x.salida_id+'\')">Ver salida</a></p>'
  +almaSanCajaHtml(cj,g,d)+almaSanTabla(d,'her','Pasajeros de la sociedad anterior')+almaSanTabla(d,'new','Ventas nuevas')
  +'<div class="alma-san-2"><div><h3 class="alma-san-h">Cómo cubrir lo que falta <small>ganancia por cada venta nueva</small></h3><div class="tw"><table class="alma-san-t"><thead><tr><th>Tipo</th><th class="r">Venta</th><th class="r">Neto</th><th class="r">Ganancia</th><th class="r">Hacen falta</th><th></th></tr></thead><tbody id="almaSanTar">'+tar+'</tbody></table></div><button class="btn ghost tiny" type="button" onclick="almaSanNuevaTarifa()">+ Tipo</button></div>'
  +'<div><h3 class="alma-san-h">Pagos al operador <small>solo los que se pagan con plata de los socios: se restan de lo que falta</small></h3><div class="tw"><table class="alma-san-t"><thead><tr><th>Fecha</th><th>Operador</th><th class="r">USD</th><th>Detalle</th><th></th></tr></thead><tbody id="almaSanPag">'+pagos+'</tbody><tfoot><tr><td colspan="2"><b>Total</b></td><td class="r"><b>'+money(s.pagadoOp,'USD')+'</b></td><td colspan="2"></td></tr></tfoot></table></div><button class="btn ghost tiny" type="button" onclick="almaSanNuevoPago()">+ Pago</button></div></div>'
  +'<label class="field full" style="margin-top:14px">Notas<textarea id="almaSanNotas" rows="2">'+esc(d.notas||'')+'</textarea></label>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn ghost tiny" type="button" onclick="almaSanQuitar()">Quitar esta salida de Saneamiento</button></div>';
 body.querySelectorAll('tr[data-id] [data-k]').forEach(i=>i.addEventListener(i.type==='checkbox'?'change':'input',()=>{const f=(d.filas||[]).find(z=>z.id===i.closest('tr').dataset.id);if(!f)return;
  f[i.dataset.k]=i.type==='checkbox'?i.checked:i.value;almaSanGuardarLuego(x,i.type==='checkbox'||i.tagName==='SELECT')}));
 body.querySelectorAll('tr[data-t] [data-tk]').forEach(i=>i.addEventListener('input',()=>{d.tarifas[+i.closest('tr').dataset.t][i.dataset.tk]=i.value;almaSanGuardarLuego(x)}));
 body.querySelectorAll('tr[data-p] [data-pk]').forEach(i=>i.addEventListener(i.type==='date'?'change':'input',()=>{d.pagosOp[+i.closest('tr').dataset.p][i.dataset.pk]=i.value;almaSanGuardarLuego(x)}));
 body.querySelectorAll('tr[data-o] [data-ok]').forEach(i=>i.addEventListener(i.type==='date'?'change':'input',()=>{d.salidasCaja[+i.closest('tr').dataset.o][i.dataset.ok]=i.value;almaSanGuardarLuego(x)}));
 $('almaSanNotas').addEventListener('input',e=>{d.notas=e.target.value;almaSanGuardarLuego(x,false,true)})}
function almaSanSetEstado(t){almaSanEstado=t;const e=$('almaSanEstado');if(e)e.textContent=t}
function almaSanGuardarLuego(x,ya,sinPintar){almaSanSetEstado('Guardando…');clearTimeout(almaSanTimer);
 almaSanTimer=setTimeout(async()=>{try{await almaSanMerge(x);await window.almaSan.guardar(x.salida_id,x.datos);x.orig=JSON.parse(JSON.stringify(x.datos));almaSanSetEstado('✓ Guardado '+new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'}))}catch(e){almaSanSetEstado('⚠ No se guardó: '+e.message)}
  if(!sinPintar){const a=document.activeElement,k=a?.dataset?.k||a?.dataset?.tk||a?.dataset?.pk||a?.dataset?.ok,row=a?.closest('tr'),rid=row?.dataset.id??row?.dataset.t??row?.dataset.p??row?.dataset.o,pos=a?.selectionStart;almaSanRender();
   if(k&&rid!=null){const n=document.querySelector('#almaSanBody tr[data-id="'+rid+'"] [data-k="'+k+'"],#almaSanBody tr[data-t="'+rid+'"] [data-tk="'+k+'"],#almaSanBody tr[data-p="'+rid+'"] [data-pk="'+k+'"],#almaSanBody tr[data-o="'+rid+'"] [data-ok="'+k+'"]');if(n){n.focus();try{if(pos!=null)n.setSelectionRange(pos,pos)}catch(e){}}}}},ya?50:700)}
function almaSanActual(){return ALMA_SAN.find(y=>y.salida_id===ALMA_SAN_SEL)}
window.almaSanNuevaFila=b=>{const x=almaSanActual();if(!x)return;(x.datos.filas||(x.datos.filas=[])).push({id:'f'+Date.now().toString(36),bloque:b,nombre:'',base:'DBL',pax:1,precio:'',sena:b==='new'?0:'',alma:0,aereo:'',terrestre:'',varios:'',viaja:true,obs:''});almaSanRender();almaSanGuardarLuego(x,true,true);
 const fs=document.querySelectorAll('#almaSanBody tr[data-id] [data-k="nombre"]');fs[fs.length-1]?.focus()};
window.almaSanBorrarFila=id=>{const x=almaSanActual();const f=x?.datos.filas.find(z=>z.id===id);if(!f||!confirm('¿Borrar la fila «'+(f.nombre||'sin nombre')+'»?'))return;x.datos.filas=x.datos.filas.filter(z=>z.id!==id);almaSanRender();almaSanGuardarLuego(x,true,true)};
window.almaSanNuevaTarifa=()=>{const x=almaSanActual();if(!x)return;(x.datos.tarifas||(x.datos.tarifas=[])).push({tipo:'',venta:'',neto:''});almaSanRender();almaSanGuardarLuego(x,true,true)};
window.almaSanBorrarTarifa=i=>{const x=almaSanActual();if(!x)return;x.datos.tarifas.splice(i,1);almaSanRender();almaSanGuardarLuego(x,true,true)};
window.almaSanNuevoPago=()=>{const x=almaSanActual();if(!x)return;(x.datos.pagosOp||(x.datos.pagosOp=[])).push({fecha:today(),operador:'',monto:'',nota:''});almaSanRender();almaSanGuardarLuego(x,true,true)};
window.almaSanBorrarPago=i=>{const x=almaSanActual();if(!x||!confirm('¿Borrar este pago al operador?'))return;x.datos.pagosOp.splice(i,1);almaSanRender();almaSanGuardarLuego(x,true,true)};
window.almaSanAgregar=async()=>{const libres=state.groups.filter(g=>!ALMA_SAN.find(x=>x.salida_id===g.id));if(!libres.length){alert('Todas las salidas ya están en Saneamiento.');return}
 const op=prompt('¿Qué salida agregás? Escribí el número:\n'+libres.map((g,i)=>(i+1)+'. '+g.name+(g.fileNumber?' ('+g.fileNumber+')':'')).join('\n'));const g=libres[Number(op)-1];if(!g)return;
 const x={salida_id:g.id,datos:{filas:[],pagosOp:[],tarifas:[{tipo:'Single',venta:'',neto:''},{tipo:'Doble (c/u)',venta:'',neto:''}],notas:''}};
 try{await window.almaSan.guardar(x.salida_id,x.datos)}catch(e){alert('No se pudo agregar: '+e.message);return}ALMA_SAN.push(x);almaSanVer(g.id)};
window.almaSanQuitar=async()=>{const x=almaSanActual();if(!x)return;const g=almaSanGrupo(x.salida_id);if(!confirm('¿Quitar «'+(g?.name||'la salida')+'» de Saneamiento? Se borra esta planilla (la salida y sus reservas no se tocan).'))return;
 try{await window.almaSan.borrar(x.salida_id)}catch(e){alert(e.message);return}ALMA_SAN=ALMA_SAN.filter(y=>y!==x);ALMA_SAN_SEL=ALMA_SAN[0]?.salida_id||'';almaSanRender()};

/* Guardado sin pisar a otro socio: se trae la versión del servidor y se le aplican solo los cambios hechos acá desde la última carga */
async function almaSanMerge(x){let srv;try{srv=(await window.almaSan.listar()).find(y=>y.salida_id===x.salida_id)?.datos}catch(e){return}
 if(!srv||!x.orig)return;const o=x.orig,l=x.datos,J=v=>JSON.stringify(v??null),m=JSON.parse(JSON.stringify(srv));
 const oF=new Map((o.filas||[]).map(f=>[f.id,f])),lF=new Map((l.filas||[]).map(f=>[f.id,f]));let filas=(m.filas||[]).filter(f=>!(oF.has(f.id)&&!lF.has(f.id)));
 for(const f of l.filas||[]){const of=oF.get(f.id),sf=filas.find(z=>z.id===f.id);
  if(!of){if(!sf)filas.push(JSON.parse(JSON.stringify(f)));continue}
  if(!sf)continue;for(const k of Object.keys(f))if(J(f[k])!==J(of[k]))sf[k]=f[k]}
 m.filas=filas;for(const k of ['tarifas','pagosOp','notas','salidasCaja'])if(J(l[k])!==J(o[k]))m[k]=l[k];
 for(const k of Object.keys(l))delete l[k];Object.assign(l,m)}

/* ---- Caja de la salida: cobros reales del sistema (sin saldos a favor de la sociedad anterior) y pagos al operador ---- */
const almaSanNorm=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function almaSanCaja(sid,filas,otras){const bs=state.bookings.filter(b=>b.groupId===sid),ids=new Set(bs.map(b=>b.id));
 const cob=state.payments.filter(p=>ids.has(p.bookingId)&&!p.voidedAt&&!/^saldo a favor/i.test(p.method||'')).map(p=>({p,b:bs.find(b=>b.id===p.bookingId)})).sort((a,b)=>String(b.p.date).localeCompare(String(a.p.date)));
 const exp=new Set((state.expenses||[]).filter(e=>e.operationKey==='G:'+sid||[...ids].some(i=>e.operationKey==='B:'+i)).map(e=>e.id));
 const pag=(state.supplierPayments||[]).filter(p=>exp.has(p.expenseId)).map(p=>({p,e:state.expenses.find(e=>e.id===p.expenseId)})).sort((a,b)=>String(b.p.date).localeCompare(String(a.p.date)));
 // a qué fila va cada reserva: el apellido (última palabra) del pasajero dentro del nombre de la fila
 const fila={},porFila={};for(const b of bs){const ws=almaSanNorm(b.client).split(/\s+/).filter(w=>w.length>2),ap=ws[ws.length-1];
  const f=(filas||[]).find(f=>ap&&almaSanNorm(f.nombre).split(/[^a-z]+/).includes(ap));if(f)fila[b.id]=f.id}
 for(const c of cob){const fid=fila[c.b.id];if(fid)porFila[fid]=(porFila[fid]||0)+Number(c.p.amount||0)}
 const tc=cob.reduce((t,c)=>t+Number(c.p.amount||0),0),tp=pag.reduce((t,c)=>t+Number(c.p.amount||0),0);
 const to=(otras||[]).reduce((t,o)=>t+almaSanN(o.monto),0);
 return {cob,pag,porFila,fila,tc,tp,to,disp:tc-tp-to,sinFila:cob.filter(c=>!fila[c.b.id])}}
let ALMA_SAN_SIS={};
function almaSanCajaHtml(cj,g,d){const otras=(d.salidasCaja||[]).map((o,i)=>'<tr data-o="'+i+'"><td><input type="date" data-ok="fecha" value="'+esc(o.fecha||'')+'"></td><td><input data-ok="detalle" value="'+esc(o.detalle||'')+'" placeholder="Ej.: entregado a Hernan" style="min-width:200px"></td><td><input data-ok="monto" class="r" inputmode="decimal" value="'+esc(o.monto??'')+'"></td><td><button class="btn ghost tiny" type="button" onclick="almaSanBorrarOtra('+i+')">🗑</button></td></tr>').join('');const row=c=>'<tr><td>'+fmt(c.p.date)+'</td><td>'+esc(c.b?.client||'—')+'</td><td>'+esc(c.p.number||'')+'</td><td>'+esc(c.p.method||'')+'</td><td class="r"><b>'+money(Number(c.p.amount||0),c.b?.currency||'USD')+'</b></td></tr>';
 const prow=c=>'<tr><td>'+fmt(c.p.date)+'</td><td>'+esc(c.e?.concept||'Pago al operador')+'</td><td>'+esc(c.p.method||'')+'</td><td class="r"><b>'+money(Number(c.p.amount||0),c.e?.currency||'USD')+'</b></td></tr>';
 return '<div class="alma-san-caja"><h3 class="alma-san-h">💰 Caja '+esc(g?.name||'de la salida')+' <small>se arma sola con los cobros del sistema (no incluye saldos a favor de la sociedad anterior)</small></h3>'
  +'<div class="alma-san-cards"><div class="alma-san-card"><span>Cobrado por Alma Global</span><b>'+money(almaSanR2(cj.tc),'USD')+'</b><small>'+cj.cob.length+' cobro'+(cj.cob.length===1?'':'s')+'</small></div>'
  +'<div class="alma-san-card"><span>Pagado al operador</span><b>'+money(almaSanR2(cj.tp),'USD')+'</b><small>pagos registrados en el sistema</small></div>'+'<div class="alma-san-card '+(cj.to?'warn':'')+'"><span>Otras salidas</span><b>'+money(almaSanR2(cj.to),'USD')+'</b><small>plata de la salida usada en otra cosa</small></div>'
  +'<div class="alma-san-card '+(cj.disp>=0?'ok':'bad')+'"><span>Disponible de la salida</span><b>'+money(almaSanR2(cj.disp),'USD')+'</b><small>plata a reservar para el operador</small></div></div>'
  +'<div class="alma-san-2"><div><h4 style="margin:12px 0 6px">Entradas</h4><div class="tw"><table class="alma-san-t"><thead><tr><th>Fecha</th><th>Pasajero</th><th>Recibo</th><th>Medio</th><th class="r">Monto</th></tr></thead><tbody>'+(cj.cob.map(row).join('')||'<tr><td colspan="5" class="sub">Todavía no hay cobros.</td></tr>')+'</tbody></table></div></div>'
  +'<div><h4 style="margin:12px 0 6px">Salidas (pagos al operador)</h4><div class="tw"><table class="alma-san-t"><thead><tr><th>Fecha</th><th>Concepto</th><th>Medio</th><th class="r">Monto</th></tr></thead><tbody>'+(cj.pag.map(prow).join('')||'<tr><td colspan="4" class="sub">Todavía no hay pagos al operador registrados para esta salida.</td></tr>')+'</tbody></table></div></div></div>'
  +'<h4 style="margin:14px 0 6px">Otras salidas de esta plata <small class="sub">(retiros, plata entregada a un socio, etc.)</small></h4><div class="tw"><table class="alma-san-t"><thead><tr><th>Fecha</th><th>Detalle</th><th class="r">USD</th><th></th></tr></thead><tbody>'+(otras||'<tr><td colspan="4" class="sub">Ninguna.</td></tr>')+'</tbody></table></div><button class="btn ghost tiny" type="button" onclick="almaSanNuevaOtra()">+ Salida</button>'
  +(cj.sinFila.length?'<p class="hint">⚠ Cobros que no encontré en la planilla (agregá la fila con su apellido): '+cj.sinFila.map(c=>esc(c.b?.client||'')+' '+money(Number(c.p.amount||0),'USD')).join(' · ')+'</p>':'')+'</div>'}

window.almaSanNuevaOtra=()=>{const x=almaSanActual();if(!x)return;(x.datos.salidasCaja||(x.datos.salidasCaja=[])).push({fecha:today(),detalle:'',monto:''});almaSanRender();almaSanGuardarLuego(x,true,true)};
window.almaSanBorrarOtra=i=>{const x=almaSanActual();if(!x||!confirm('¿Borrar esta salida?'))return;x.datos.salidasCaja.splice(i,1);almaSanRender();almaSanGuardarLuego(x,true,true)};

/* ---------- Gastos bancarios por reserva (impuesto por transferencia): campo en Editar reserva + panel en Finanzas ---------- */
{const f=$('editBookingForm'),dl=f?.elements.discount?.closest('label');
 if(f&&dl&&!f.elements.bankFee)dl.insertAdjacentHTML('beforebegin','<label class="field" id="almaEBankWrap">Gastos bancarios (impuesto por transferencia)<input name="bankFee" type="number" min="0" step="0.01" placeholder="0 = no tiene"><small class="hint">Solo para este pasajero. Se suma a su total y en Finanzas se ve aparte de la tarifa.</small></label>');
 const o=window.editBooking;window.editBooking=id=>{const r=o(id);const b=findBooking(id),w=$('almaEBankWrap');if(w){const ok=adminView();w.style.display=ok?'':'none';f.elements.bankFee.value=b&&Number(b.bankFee)>0?b.bankFee:''}return r};
 let pend=null;
 f?.addEventListener('submit',()=>{pend=adminView()?{id:f.elements.editId.value,v:f.elements.bankFee.value}:null},true);
 f?.addEventListener('submit',()=>{const p=pend;pend=null;if(!p)return;setTimeout(()=>{if($('editBookingDialog')?.open)return;const b=findBooking(p.id);if(!b)return;
  const n=p.v===''?0:Number(p.v);if(!(n>=0))return;const was=Number(b.bankFee||0);if(Math.abs(n-was)<0.005)return;
  b.bankFee=n;if(total(b)<paid(b)-0.001){b.bankFee=was;alert('Con esos gastos bancarios el total quedaría por debajo de lo que el pasajero ya pagó. No se cambiaron.');return}
  audit('Gastos bancarios de la reserva','Reservas',(b.client||'')+' · '+money(was,cur(b))+' → '+money(n,cur(b)));save();render()},0)})}
ALMA_FT_MAP.push([/gastos bancarios/i,'viajes']);
{const sec=$('tesoreria'),ref=$('almaSueldosPanel')||$('almaCtasPanel');if(sec&&ref&&!$('almaBankPanel')){const d=document.createElement('div');d.className='panel';d.id='almaBankPanel';
 d.innerHTML='<div class="panelhead"><div><h2>🏦 Gastos bancarios de pasajeros</h2><p class="hint">Impuesto por pagar con transferencia, separado de la tarifa. «Cobrado» es la parte proporcional a lo que ya pagó cada pasajero.</p></div></div><div id="almaBankBody"></div>';ref.before(d)}}
function almaBankRender(){const el=$('almaBankBody');if(!el)return;const bs=state.bookings.filter(b=>Number(b.bankFee)>0&&accountStatus(b)!=='Baja');
 if(!bs.length){el.innerHTML='<p class="empty">Ningún pasajero tiene gastos bancarios cargados. Se cargan en «Editar reserva».</p>';return}
 const tot={},rows=bs.map(b=>{const c=cur(b),fee=Number(b.bankFee),t=total(b),pg=paid(b),cob=t>0?Math.min(fee,fee*Math.min(1,pg/t)):0;const k=tot[c]||(tot[c]={fee:0,cob:0});k.fee+=fee;k.cob+=cob;
  const est=cob>=fee-0.005?'<span class="chip ok">Pagado</span>':cob>0?'<span class="chip warn">Parcial</span>':'<span class="chip">Pendiente</span>';
  return '<tr><td><b>'+esc(b.client||'')+'</b></td><td>'+esc(trip(b))+'<div class="sub">File '+esc(bookingFile(b))+'</div></td><td class="r">'+money(t-fee,c)+'</td><td class="r"><b>'+money(fee,c)+'</b></td><td class="r">'+money(Math.round(cob*100)/100,c)+'</td><td>'+est+'</td></tr>'}).join('');
 el.innerHTML='<div class="tw"><table><thead><tr><th>Pasajero</th><th>Viaje</th><th class="r">Tarifa</th><th class="r">Gastos bancarios</th><th class="r">Cobrado</th><th>Estado</th></tr></thead><tbody>'+rows+'</tbody><tfoot>'
  +Object.entries(tot).map(([c,k])=>'<tr><td colspan="3"><b>Total '+c+'</b></td><td class="r"><b>'+money(Math.round(k.fee*100)/100,c)+'</b></td><td class="r"><b>'+money(Math.round(k.cob*100)/100,c)+'</b></td><td></td></tr>').join('')+'</tfoot></table></div>'}
{const o=render;render=(...a)=>{const r=o(...a);try{almaBankRender()}catch(e){}return r}}
