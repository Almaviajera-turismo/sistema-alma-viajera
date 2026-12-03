/* Alma Viajera · Finanzas ordenada en solapas (prueba reversible).
   Solapas fijas arriba; cada sección se despliega/pliega tocando su título; las listas muestran 10 filas + «Ver más».
   «Ver como antes» vuelve a la página larga de siempre (se recuerda en este navegador). Va dentro del script principal. */
const ALMA_FT_TABS=[['resumen','📊 Resumen'],['plata','💰 Plata'],['viajes','✈️ Viajes'],['proveedores','🏢 Proveedores'],['personal','👥 Personal'],['socios','🤝 Socios']];
const ALMA_FT_MAP=[[/^resumen$/i,'resumen'],[/secciones de finanzas/i,'resumen'],[/plata en cuentas/i,'plata'],[/cambio de d/i,'plata'],[/cajas por punto/i,'plata'],
 [/liquidez/i,'viajes'],[/rentabilidad/i,'viajes'],[/gastos y compromisos/i,'proveedores'],[/pagos a proveedores/i,'proveedores'],
 [/sueldos/i,'personal'],[/comisiones/i,'personal'],[/retiros de socios/i,'personal'],[/administración de dinero/i,'proveedores'],[/gastos adelantados/i,'socios'],[/backup/i,'socios'],[/cómo interpretar/i,'resumen']];
const almaFtLS={get:(k,d)=>{try{const v=localStorage.getItem('almaFt.'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem('almaFt.'+k,JSON.stringify(v))}catch(e){}}};
let almaFtMas={};
function almaFtOn(){return almaFtLS.get('on',true)}
function almaFtPaneles(){const sec=$('tesoreria');if(!sec)return [];return [...sec.querySelectorAll(':scope > .panel')].filter(p=>p.tagName!=='DETAILS')}
function almaFtTitulo(p){return (p.querySelector(':scope > .panelhead h2, :scope > h2')?.textContent||'').replace(/^[^\wÁÉÍÓÚáéíóúñÑ]+/,'').trim()}
function almaFtTab(p){const t=almaFtTitulo(p);for(const [re,k] of ALMA_FT_MAP)if(re.test(t))return k;return 'resumen'}
function almaFtAplicar(){const sec=$('tesoreria');if(!sec)return;const on=almaFtOn();sec.classList.toggle('alma-ft',on);
 // El bloque plegable «Más detalle…» trae varias secciones adentro: en solapas se sacan afuera; «como antes» se vuelven a guardar
 for(const d of sec.querySelectorAll(':scope > details.panel')){if(on&&!d.dataset.ftOut){const inner=[...d.querySelectorAll(':scope > .panel')];let ref=d;for(const x of inner){x.dataset.ftFrom='1';ref.after(x);ref=x}d.dataset.ftOut='1';d.style.display='none'}
  else if(!on&&d.dataset.ftOut){for(const x of sec.querySelectorAll(':scope > .panel[data-ft-from]'))d.appendChild(x);delete d.dataset.ftOut;d.style.display=''}}
 let bar=$('almaFtBar');
 if(!bar){bar=document.createElement('div');bar.id='almaFtBar';const desc=sec.querySelector(':scope > .description');if(desc)desc.after(bar);else sec.prepend(bar)}
 const act=almaFtLS.get('tab','resumen'),ps=almaFtPaneles();
 if(!on){bar.innerHTML='<div class="alma-ft-off"><span>¿Probás Finanzas ordenada en solapas?</span><button class="btn ghost tiny" type="button" onclick="almaFtSet(true)">Probar solapas</button></div>';
  ps.forEach(p=>{p.style.display='';p.classList.remove('alma-ft-col','alma-ft-p')});sec.querySelectorAll('.alma-ft-mas').forEach(b=>b.remove());sec.querySelectorAll('tr.alma-ft-hide').forEach(r=>r.classList.remove('alma-ft-hide'));return}
 const cuenta={};ps.forEach(p=>{const k=almaFtTab(p);cuenta[k]=(cuenta[k]||0)+1});
 bar.innerHTML='<div class="alma-ft-tabs">'+ALMA_FT_TABS.filter(([k])=>cuenta[k]).map(([k,l])=>'<button type="button" class="'+(k===act?'on':'')+'" onclick="almaFtIr(&quot;'+k+'&quot;)">'+l+'</button>').join('')
  +'<button type="button" class="alma-ft-volver" onclick="almaFtSet(false)" title="Volver a la página larga de siempre">↩ Ver como antes</button></div>';
 const abiertos=almaFtLS.get('open',{});let nTab=0;
 for(const p of ps){const k=almaFtTab(p),ve=k===act;p.style.display=ve?'':'none';p.classList.add('alma-ft-p');if(!ve)continue;
  const id=p.id||almaFtTitulo(p);const def=nTab<2;nTab++;const open=abiertos[id]??def;p.classList.toggle('alma-ft-col',!open);
  const h=p.querySelector('.panelhead');if(h&&!h.dataset.ft){h.dataset.ft='1';h.addEventListener('click',e=>{if(e.target.closest('button,a,select,input,label'))return;if(!$('tesoreria').classList.contains('alma-ft'))return;
   const o=almaFtLS.get('open',{});const nowOpen=p.classList.contains('alma-ft-col');o[p.id||almaFtTitulo(p)]=nowOpen;almaFtLS.set('open',o);p.classList.toggle('alma-ft-col',!nowOpen)})}
  // Listas largas: 10 filas + «Ver más»
  p.querySelectorAll('table').forEach((t,i)=>{const tb=t.tBodies[0];if(!tb)return;const rows=[...tb.rows];
   const key=id+'#'+i,lim=almaFtMas[key]?Infinity:10;let btn=t.parentElement.querySelector(':scope > .alma-ft-mas[data-k="'+CSS.escape(key)+'"]');
   rows.forEach((r,j)=>r.classList.toggle('alma-ft-hide',j>=lim&&!/total/i.test(r.textContent.slice(0,40))));
   const ocultas=rows.filter(r=>r.classList.contains('alma-ft-hide')).length;
   if(ocultas){if(!btn){btn=document.createElement('button');btn.type='button';btn.className='btn ghost tiny alma-ft-mas';btn.dataset.k=key;t.after(btn)}btn.textContent='Ver '+ocultas+' más ▾';btn.onclick=()=>{almaFtMas[key]=1;almaFtAplicar()}}
   else if(btn)btn.remove()})}}
window.almaFtIr=k=>{almaFtLS.set('tab',k);almaFtAplicar();const b=$('almaFtBar');if(b&&b.getBoundingClientRect().top<0)b.scrollIntoView({block:'start'})};
window.almaFtSet=v=>{almaFtLS.set('on',!!v);almaFtAplicar();notify(v?'Finanzas en solapas · para volver, «↩ Ver como antes»':'Finanzas como antes')};
(function(){const st=document.createElement('style');st.textContent=`
#almaFtBar{position:sticky;top:0;z-index:5;margin:0 0 12px}
.alma-ft-tabs{display:flex;gap:6px;overflow-x:auto;padding:8px;background:#f4f1fa;border:1px solid #e4def2;border-radius:14px;scrollbar-width:none}
.alma-ft-tabs::-webkit-scrollbar{display:none}
.alma-ft-tabs button{flex:0 0 auto;border:0;background:transparent;padding:8px 14px;border-radius:10px;font:inherit;font-weight:600;color:#5d547a;cursor:pointer;white-space:nowrap}
.alma-ft-tabs button.on{background:#3b2f7a;color:#fff;box-shadow:0 2px 6px rgba(59,47,122,.25)}
.alma-ft-tabs .alma-ft-volver{margin-left:auto;font-weight:500;font-size:12px;color:#8a80a8}
.alma-ft-off{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;border:1px dashed #d9d0ee;border-radius:12px;color:#6b6480;font-size:13px}
#tesoreria.alma-ft .alma-ft-p>.panelhead{cursor:pointer;user-select:none}
#tesoreria.alma-ft .alma-ft-p>.panelhead h2::after{content:' ▾';font-size:.8em;color:#8a80a8}
#tesoreria.alma-ft .alma-ft-p.alma-ft-col>.panelhead h2::after{content:' ▸'}
#tesoreria.alma-ft .alma-ft-p.alma-ft-col>:not(.panelhead){display:none!important}
#tesoreria.alma-ft .alma-ft-p.alma-ft-col{padding-bottom:6px}
#tesoreria.alma-ft tr.alma-ft-hide{display:none}
.alma-ft-mas{margin:8px 0 0}
#tesoreria.alma-ft .finance-menu{display:none!important}
`;document.head.appendChild(st)})();
{const o=render;render=(...a)=>{const r=o(...a);try{almaFtAplicar()}catch(e){console.error(e)}return r}}
{const o=window.switchPage;window.switchPage=(id,...a)=>{const r=o(id,...a);if(id==='tesoreria')try{almaFtAplicar()}catch(e){}return r}}
