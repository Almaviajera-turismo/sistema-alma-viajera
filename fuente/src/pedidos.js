/* Alma Viajera · Pedidos: filtro por estado, botón «Pedidos cancelados» (los cancelados salen de la lista principal),
   cotizaciones pendientes primero (la más antigua arriba) y en rojo si pasan más de 2 días sin enviar.
   Las enviadas siguen en violeta (clase alma-enviada). Se inserta dentro del script principal (build.py). */
window.almaPedEstado=window.almaPedEstado||'';
const ALMA_PED_PEND=['Pendiente','En preparación'];
function almaPedidoPend(o){return ALMA_PED_PEND.includes(o.status||'Pendiente')}
function almaPedidoFiltro(o){const f=window.almaPedEstado||'';
 if(f==='cancelado')return o.status==='Cancelado';
 if(o.status==='Cancelado')return false;
 if(f==='pendiente')return almaPedidoPend(o);
 if(f==='enviada')return o.status==='Cotización enviada';
 return true}
function almaPedidoDias(o){if(!o.date)return 0;const d=Math.floor((Date.parse(today())-Date.parse(o.date))/864e5);return isNaN(d)?0:d}
function almaPedidoAtrasado(o){return almaPedidoPend(o)&&almaPedidoDias(o)>2}
function almaPedidoClase(o){return o.status==='Cotización enviada'?' class="alma-enviada"':almaPedidoAtrasado(o)?' class="alma-atrasado"':''}
function almaPedidoAviso(o){if(!almaPedidoPend(o))return '';const d=almaPedidoDias(o);
 return '<span class="sub" style="'+(d>2?'color:#b42318;font-weight:700':'')+'">⏰ Sin enviar '+(d<=0?'· llegó hoy':d===1?'hace 1 día':'hace '+d+' días')+'</span>'}
function almaPedidosOrden(records){
 const b=$('almaPedCancBtn');if(b&&window.almaPedEstado!=='cancelado'){const n=state.orders.filter(o=>o.status==='Cancelado').length;b.textContent='Pedidos cancelados'+(n?' ('+n+')':'')}
 const grupos=[],idx=new Map();
 records.forEach((r,i)=>{const g=optionGroupOf(r);if(!idx.has(g)){idx.set(g,grupos.length);grupos.push({i,list:[]})}grupos[idx.get(g)].list.push(r)});
 for(const g of grupos){const p=g.list.filter(almaPedidoPend).map(o=>o.date||'9999-12-31').sort();g.key=p.length?p[0]:null}
 const pend=grupos.filter(g=>g.key!==null).sort((a,b)=>a.key.localeCompare(b.key)||b.i-a.i),resto=grupos.filter(g=>g.key===null);
 return [...pend,...resto].flatMap(g=>g.list)}
window.almaPedFiltrar=v=>{window.almaPedEstado=v||'';const s=$('almaPedFiltro');if(s)s.value=window.almaPedEstado;
 const b=$('almaPedCancBtn');if(b){b.textContent=v==='cancelado'?'← Volver a pedidos':'Pedidos cancelados';b.classList.toggle('ghost',v!=='cancelado')}
 const h=document.querySelector('#pedidos .panelhead h2');if(h)h.textContent=v==='cancelado'?'Pedidos cancelados':'Pedidos de cotización';
 renderOrders()};
window.almaPedCancelados=()=>almaPedFiltrar(window.almaPedEstado==='cancelado'?'':'cancelado');

/* Cotización armada por fuera: «📎 Adjuntar cotización» sube el archivo al pedido y lo deja listado para abrirlo */
function almaCotAdjLista(o){const l=(o.attachments||[]).slice(0,1);if(!l.length)return '';
 return '<div class="alma-adj">'+l.map((a,i)=>'<span><button class="textlink" onclick="almaCotAdjAbrir(&quot;'+o.id+'&quot;,'+i+')">📎 '+esc(a.name)+'</button> <small>'+fmt(String(a.at||'').slice(0,10))+(a.by?' · '+esc(a.by):'')+'</small>'
  +(window.demoRole==='socio'?' <button class="btn plain tiny" title="Quitar" onclick="almaCotAdjQuitar(&quot;'+o.id+'&quot;,'+i+')">✕</button>':'')+'</span>').join('')+'</div>'}
window.almaCotAdjuntar=id=>{const o=state.orders.find(x=>x.id===id);if(!o)return;const prev=(o.attachments||[])[0];
 if(prev&&!confirm('Este pedido ya tiene una cotización adjunta («'+prev.name+'»).\n\n¿La reemplazás por otra?'))return;
 const inp=document.createElement('input');inp.type='file';inp.accept='.pdf,image/*,.doc,.docx,.xls,.xlsx,.ppt,.pptx';
 inp.onchange=async()=>{const f=inp.files[0];if(!f)return;notify('Subiendo cotización…');
  try{const path=await window.almaCotAdj.subir(o.id,f);
   for(const a of o.attachments||[]){try{await window.almaCotAdj.borrar(a.path)}catch(e){}}
   o.attachments=[{path,name:f.name,at:new Date().toISOString(),by:currentDemoOperator()}];
   const pend=['Pendiente','En preparación'].includes(o.status||'Pendiente');if(pend)o.status='Cotización enviada';
   save();renderOrders();notify((prev?'Cotización reemplazada':'Cotización adjuntada')+(pend?' · el pedido pasó a «Cotización enviada»':''))}
  catch(e){alert('No se pudo subir: '+e.message)}};
 inp.click()};
window.almaCotAdjAbrir=(id,i)=>{const a=state.orders.find(x=>x.id===id)?.attachments?.[i];if(a)window.almaCotAdj.abrir(a.path,a.name)};
window.almaCotAdjQuitar=async(id,i)=>{const o=state.orders.find(x=>x.id===id),a=o?.attachments?.[i];if(!a||!confirm('¿Quitar «'+a.name+'» del pedido?'))return;
 try{await window.almaCotAdj.borrar(a.path)}catch(e){}o.attachments.splice(i,1);save();renderOrders()};
