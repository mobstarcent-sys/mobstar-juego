
(function(){
'use strict';
const JM=window.JM;
const E=s=>JM.esc(String(s==null?'':s));
const R=[
 {n:'Común',c:'#d8ddd5'},{n:'Raro',c:'#e5edf0'},{n:'Épico',c:'#8ee6b0'},{n:'Mítico',c:'#a9ead8'},{n:'Legendario',c:'#f6df9c'}
];
const HITOS=[1,3,5,10,25,50,100];
const NOMBRES=['Laurel','Semilla','Sello','Escudo','Rama','Lámpara','Columna','Hoja','Anillo','Fuente','Corona','Moneda','Raíz','Copa'];
const VIRTUDES=['de la Calma','de Atenea','del Bosque','de la Constancia','del Alba','de la Prudencia','del Olivo','de la Justicia','del Almendro','de la Claridad','del Horizonte','de la Templanza','del Roble','de la Perseverancia'];
const MATERIALES=[
 ['piedra de río','madera de olivo','bronce antiguo','jade suave'],
 ['plata labrada','mármol blanco','nácar','cuarzo verde'],
 ['esmeralda','plata y malaquita','mármol con incrustaciones de jade'],
 ['cristal turquesa','oro y nefrita','piedra lunar y plata'],
 ['oro solar','oro y esmeralda real','oro blanco y laurel eterno']
];
const FRASES=[
 'Entiende primero qué necesita el cliente; después recomienda el equipo adecuado.',
 'La confianza se construye mostrando el estado real de cada producto.',
 'Una pequeña acción diaria vale más que un esfuerzo aislado.',
 'Aparta el dinero de tus compromisos antes de decidir en qué gastar.',
 'Escuchar una objeción te ayuda a descubrir qué duda necesita resolver el cliente.',
 'Prueba una idea en pequeño, mide sus resultados y mejora lo que funcionó.',
 'Un seguimiento amable y útil mantiene viva la relación con el cliente.',
 'Enseña con el ejemplo y explica el motivo de cada paso.',
 'El precio se sostiene cuando el cliente comprende el valor que recibe.',
 'Concéntrate en lo que depende de ti y deja de preocuparte por lo demás.',
 'Una promesa cumplida genera más recomendaciones que una promesa exagerada.',
 'Preguntar bien permite vender sin presionar.',
 'Dedica tu mejor energía a las actividades que acercan a Mobstar a sus metas.',
 'Revisa tus resultados sin culparte: cada dato te enseña cómo mejorar.',
 'Personaliza la atención según el uso que cada persona dará a su teléfono.',
 'Lo que documentas hoy facilita el trabajo de todo tu equipo mañana.'
];
const PODERES=['multiplicador','racha','extra','pista','tiempo'];
const MISIONES=[
 'Pregunta a un cliente para qué usará su teléfono y recomienda un equipo disponible según su respuesta.',
 'Muestra a un cliente la batería, el estado y la garantía de un equipo, con palabras claras.',
 'Da seguimiento sin presionar a un cliente que quedó interesado y ofrécele resolver una duda.',
 'Comparte una historia con un equipo disponible, su precio público y una invitación a WhatsApp.',
 'Contacta a un cliente anterior para preguntarle cómo le funciona su teléfono.',
 'Explica a un compañero las características de un modelo y practiquen una objeción.',
 'Registra los pendientes de atención del día y deja preparada la primera tarea de mañana.'
];
const stores={},loading={},status={},syncedAt={};
let timer=null,vista='vitrina',detalle=null,filtro=-1,mensaje='';
const pidNow=()=>JM.actual()&&JM.actual().id;
const clone=x=>JSON.parse(JSON.stringify(x));
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){let a=hash(String(seed));return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function randomSeed(){const a=new Uint32Array(2);if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(a);else{a[0]=Math.random()*4294967296;a[1]=Date.now();}return a[0].toString(36)+'-'+a[1].toString(36);}
function elegir(arr,r){return arr[Math.floor(r()*arr.length)];}
function sorteo(w,r){let x=r()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){x-=w[i];if(x<0)return i;}return w.length-1;}
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();

function generar(seed,rareza,origen,id){
 const r=rng(seed),poder=elegir(PODERES,r);
 const valores={multiplicador:[10,15,25,35,50],racha:[1,1,2,2,3],extra:[15,20,30,40,60],pista:[1,2,2,3,4],tiempo:[3,5,8,10,15]};
 const v=valores[poder][rareza];
 return {id:id||'am-'+seed,seed,rareza,nombre:elegir(NOMBRES,r)+' '+elegir(VIRTUDES,r),material:elegir(MATERIALES[rareza],r),
 poder,valor:v,usos:1,frase:elegir(FRASES,r),origen,fecha:new Date().toISOString(),visto:false,
 mision:elegir(MISIONES,r),variacion:Math.floor(r()*1000)};
}
function describir(a){
 switch(a.poder){
 case 'multiplicador':return 'Multiplica los trofeos: +'+a.valor+'% en tu siguiente batalla ganada.';
 case 'racha':return (a.valor===1?'Protege automáticamente tu racha si faltas un día.':'Protege automáticamente tu racha si faltas hasta '+a.valor+' días.');
 case 'extra':return 'Desbloquea una misión extra que da '+a.valor+' trofeos.';
 case 'pista':return a.valor+(a.valor===1?' pista gratis':' pistas gratis')+' para lecciones y exámenes.';
 case 'tiempo':return '+'+a.valor+' minutos para tu siguiente batalla, incluido el tiempo de bonus.';
 }
 return '';
}
function store(pid){
 if(stores[pid])return stores[pid];
 let s=null;try{s=JSON.parse(localStorage.getItem('mobstar_amuletos_v1_'+pid)||'null');}catch(_){}
 s=s&&s.rows?s:{rows:{},dirty:{},pending:[]};
 s.pending=s.pending||[];
 return stores[pid]=s;
}
function persist(pid){try{localStorage.setItem('mobstar_amuletos_v1_'+pid,JSON.stringify(store(pid)));}catch(_){}}
function put(pid,id,tipo,datos){
 const s=store(pid);s.rows[id]={persona_id:pid,id,tipo,datos:clone(datos),actualizado_en:new Date().toISOString()};
 s.dirty[id]=(s.dirty[id]||0)+1;
 // Unique revision token prevents acknowledging a newer local change.
 s.dirty[id]=Date.now()+'-'+randomSeed();
 persist(pid);programar();
}
function lista(pid){pid=pid||pidNow();if(!pid)return [];return Object.values(store(pid).rows).filter(x=>x.tipo==='amuleto').map(x=>x.datos).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));}
function disponibles(power,pid){return lista(pid).filter(a=>a.poder===power&&a.usos>0).reverse();}
function consumir(pid,a){a.usos=Math.max(0,(a.usos||0)-1);put(pid,a.id,'amuleto',a);}

function programar(){clearTimeout(timer);timer=setTimeout(()=>{const p=pidNow();if(p)sync(p,false);},700);}
async function req(path,opts){
 if(!JM.sbRest)return {ok:false,status:0};
 return await JM.sbRest(path,opts);
}
async function leerPaginas(path){
 let all=[];
 for(let offset=0;;offset+=1000){
   const r=await req(path+'&limit=1000&offset='+offset);
   if(!r.ok||!Array.isArray(r.data))throw Object.assign(new Error('sync'),{status:r.status,sinSesion:r.sinSesion});
   all=all.concat(r.data);if(r.data.length<1000)break;
 }
 return all;
}
async function sync(pid,ventas){
 if(!pid)return;
 if(loading[pid]){await loading[pid];if(ventas)return sync(pid,true);if(Object.keys(store(pid).dirty).length&&status[pid]==='ok')return sync(pid,false);return;}
 loading[pid]=(async()=>{
  const s=store(pid);let realSales=null;
  try{
   const remote=await leerPaginas('juego_amuletos?select=persona_id,id,tipo,datos,actualizado_en&persona_id=eq.'+encodeURIComponent(pid)+'&order=id.asc');
   for(const row of remote){
     if(!s.dirty[row.id])s.rows[row.id]=row;
   }
   if(remote.some(r=>r.id==='academia')){
     const ac=s.rows.academia.datos;
     if(!JM.S.academia)JM.S.academia={};
     if(!s.dirty.academia&&!acadRestored[pid]){
       JM.S.academia[pid]=Object.assign({},JM.academiaDe(pid),clone(ac));
     }
   }
   acadRestored[pid]=true;
   persist(pid);
   ready[pid]=true;
   if(ventas){
     const sales=await leerPaginas('juego_ventas?select=id,vendedor_id,enlace_asesor_id,tipo&or=(vendedor_id.eq.'+encodeURIComponent(pid)+',enlace_asesor_id.eq.'+encodeURIComponent(pid)+')&order=id.asc');
     realSales=sales.map(v=>({id:v.id,vendedorId:v.vendedor_id,enlaceAsesorId:v.enlace_asesor_id,tipo:v.tipo}));
     revisarVentas(pid,realSales);
     s.ventas=contar(pid,realSales);
   }
   procesarPendientes(pid);
   const ids=Object.keys(s.dirty);
   for(let i=0;i<ids.length;i+=100){
     const chunk=ids.slice(i,i+100),versions={};
     chunk.forEach(k=>versions[k]=s.dirty[k]);
     const rows=chunk.map(k=>s.rows[k]);
     const w=await req('juego_amuletos?on_conflict=persona_id,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify(rows)});
     if(!w.ok||!Array.isArray(w.data)||w.data.length!==rows.length)throw new Error('write');
     chunk.forEach(k=>{if(s.dirty[k]===versions[k])delete s.dirty[k];});
   }
   persist(pid);status[pid]='ok';syncedAt[pid]=Date.now();
  }catch(e){
   status[pid]=e&&e.sinSesion?'local':'pendiente';
   if(e&&e.sinSesion){ready[pid]=true;procesarPendientes(pid);revisarVentas(pid,JM.S.ventas||[]);s.ventas=contar(pid,JM.S.ventas||[]);persist(pid);}
  }
 })();
 try{await loading[pid];}finally{delete loading[pid];}
 refrescarEstado();
 if(Object.keys(store(pid).dirty).length&&status[pid]==='ok')programar();
}
const ready={},acadRestored={};

function contar(pid,sales){
 const seen=new Set();
 (sales||[]).forEach((v,i)=>{
   if(!v||v.ejemplo||(v.vendedorId!==pid&&v.enlaceAsesorId!==pid))return;
   if(['cancelada','cancelado','devolucion','devolución','anulada','apartado'].includes(String(v.tipo||'').toLowerCase()))return;
   seen.add(v.id||String(i));
 });
 return seen.size;
}
function revisarVentas(pid,sales){
 const n=contar(pid,sales),s=store(pid);
 HITOS.forEach((h,i)=>{
   if(n<h||s.rows['evento-venta-'+h])return;
   const seed=randomSeed(),r=rng(seed);
   const weights=[[100,0,0,0,0],[0,100,0,0,0],[0,60,40,0,0],[0,0,100,0,0],[0,0,50,50,0],[0,0,0,100,0],[0,0,0,0,100]][i];
   const key='am-venta-'+h;
   put(pid,'evento-venta-'+h,'evento',{fecha:new Date().toISOString(),origen:'ventas'});
   put(pid,key,'amuleto',generar(seed,sorteo(weights,r),h+(h===1?' venta registrada':' ventas registradas'),key));
 });
}
function procesar(pid,ev){
 const s=store(pid),eid='evento-'+ev.key;
 if(s.rows[eid])return null;
 const seed=randomSeed(),r=rng(seed+'-sorteo');
 let d=Math.max(1,Math.min(5,Number(ev.dificultad)||1));
 if(ev.mejora)d=Math.min(5,d+1);
 let chance=[0,.25,.60,.85,1,1][d];
 let weights=[[],[82,14,3.2,.7,.1],[60,28,9,2.5,.5],[30,38,23,7,2],[10,30,35,20,5],[3,12,35,35,15]][d];
 if(ev.tipo==='innovacion'){chance=1;weights=[0,10,45,35,10];}
 if(ev.tipo==='simple'){chance=.25;weights=[82,14,3.2,.7,.1];}
 put(pid,eid,'evento',{fecha:new Date().toISOString(),origen:ev.tipo});
 if(r()>=chance)return null;
 let a=generar(seed,sorteo(weights,r),ev.origen||ev.tipo,'am-'+ev.key);
 // Avoid repeating the same name/material combination when possible.
 const existing=new Set(lista(pid).map(x=>x.nombre+'|'+x.material));
 for(let k=1;k<20&&existing.has(a.nombre+'|'+a.material);k++){
   const candidate=generar(seed+'-'+k,a.rareza,a.origen,a.id);
   a=candidate;
 }
 put(pid,a.id,'amuleto',a);
 if(JM.toast)JM.toast('Encontraste un amuleto. Descúbrelo al continuar.');
 refrescarEstado();
 return a;
}
function procesarPendientes(pid){
 const s=store(pid);if(!ready[pid]||!s.pending.length)return;
 const q=s.pending.slice();s.pending=[];persist(pid);
 q.forEach(ev=>procesar(pid,ev));
}
function evento(tipo,key,dificultad,opts){
 opts=opts||{};
 const pid=opts.pid||pidNow();if(!pid)return;
 const s=store(pid),ev={tipo,key,dificultad,origen:opts.origen,mejora:!!opts.mejora};
 if(s.rows['evento-'+key]||s.pending.some(x=>x.key===key))return;
 if(!ready[pid]){
   s.pending.push(ev);persist(pid);
   sync(pid,true);
   return;
 }
 return procesar(pid,ev);
}
function art(a,cls){
 const v=a.variacion||0;
 return '<span class="am-art am-r'+a.rareza+' '+(cls||'')+'" style="--am-color:'+R[a.rareza].c+'"><span class="am-halo"></span><img src="img/amuletos/amuleto-'+a.rareza+'.webp?v=21" alt="'+E(a.nombre)+'" style="transform:rotate('+((v%7)-3)+'deg)"><span class="am-power">'+({multiplicador:'×',racha:'✦',extra:'＋',pista:'◇',tiempo:'◷'}[a.poder]||'✦')+'</span></span>';
}
function abrir(v){
 if(v)vista=v;
 mensaje='';renderOverlay();
 const pid=pidNow();if(pid&&Date.now()-(syncedAt[pid]||0)>10000)sync(pid,true);
}
function renderOverlay(){
 const pid=pidNow();if(!pid)return;
 const s=store(pid),all=lista(pid);
 let h='<div class="acad-modal am-modal"><div class="acad-head"><span class="arena-badge">COLECCIÓN DE '+E((JM.actual()||{}).nombre||'Mobstar')+'</span><button class="arena-mini-btn" data-am="cerrar">Cerrar</button></div>';
 if(vista==='revelar'){
   const a=all.find(x=>x.id===detalle);
   if(a){
    h+='<div class="am-reveal am-reveal-'+a.rareza+'" style="--am-color:'+R[a.rareza].c+'"><div class="am-rareza">Amuleto '+R[a.rareza].n+'</div><div class="am-stage">'+art(a,'am-big')+
      Array.from({length:6+a.rareza*3},(_,i)=>'<i class="am-spark" style="--a:'+Math.round(i*360/(6+a.rareza*3))+'deg;--t:'+(i%4)*.12+'s"></i>').join('')+'</div>'+
      '<h2>'+E(a.nombre)+'</h2><p class="am-material">'+E(a.material)+'</p><p class="am-bonus">'+E(describir(a))+'</p><p class="am-frase">«'+E(a.frase)+'»</p><p class="am-origen">Conseguido por: '+E(({leccion:'Completar una lección'})[a.origen]||a.origen)+'</p>';
    if(a.poder==='extra'){
      h+='<p class="lg-texto"><b>Misión extra:</b> '+E(a.mision)+'</p>';
      if(a.usos>0)h+='<button class="arena-btn-battle" data-am="extra" data-id="'+E(a.id)+'"><span class="arena-btn-battle-main">Hecho · cobrar '+a.valor+' trofeos</span></button>';
    }
    h+='<p class="am-estado" data-am-estado>'+estadoTexto(pid)+'</p>';
    if(a.usos<=0)h+='<p>Bonus utilizado · conservas el amuleto en tu colección</p>';
    h+='<div class="lg-nav"><button class="arena-btn-battle" data-am="continuar"><span class="arena-btn-battle-main">Ver mi colección</span></button></div></div>';
   }
 }else if(vista==='innovacion'){
   h+='<h2>Romper paradigmas</h2><p class="lg-texto">Cuéntanos algo nuevo que probaste y funcionó. Puede ser una idea, una segmentación o una forma distinta de hacer marketing.</p>'+
   '<label class="acad-field-lbl" for="amInnovTipo">¿Qué probaste?</label><select id="amInnovTipo" class="am-input"><option>Idea nueva</option><option>Innovación</option><option>Nueva segmentación</option><option>Marketing nuevo</option></select>'+
   '<label class="acad-field-lbl" for="amInnovDesc">¿Qué hiciste y qué resultado obtuviste?</label><textarea id="amInnovDesc" class="acad-textarea" rows="5" maxlength="1200" placeholder="Describe la idea y cómo funcionó…"></textarea>'+
   '<p class="lg-feedback" id="amError" role="status">'+E(mensaje)+'</p><div class="lg-nav"><button class="arena-mini-btn" data-am="vitrina">Volver</button><button class="arena-btn-battle" data-am="guardar-innovacion"><span class="arena-btn-battle-main">Registrar innovación</span></button></div>';
 }else{
   h+='<h2>Vitrina de amuletos</h2><p class="lg-texto">'+all.length+(all.length===1?' amuleto descubierto.':' amuletos descubiertos.')+' Siempre puede aparecer uno nuevo.</p>';
   h+='<div class="am-actions"><button class="arena-btn-battle" data-am="innovacion"><span class="arena-btn-battle-main">Romper paradigmas</span></button><button class="arena-mini-btn" data-am="guardar-academia-noop">Tareas de hoy</button></div>';
   // Replace placeholder below.
   h+='<div class="am-tareas" id="amTareas">'+tareasHtml(pid)+'</div>';
   h+='<div class="am-filtros"><button class="arena-mini-btn '+(filtro<0?'sel':'')+'" data-am="filtro" data-id="-1">Todos</button>'+R.map((r,i)=>'<button class="arena-mini-btn '+(filtro===i?'sel':'')+'" data-am="filtro" data-id="'+i+'">'+r.n+'</button>').join('')+'</div>';
   h+='<div class="am-grid">';
   filtro=== -1 || filtro>=0;
   all.filter(a=>filtro<0||a.rareza===filtro).forEach(a=>{
     h+='<button class="am-item" data-am="ver" data-id="'+E(a.id)+'" style="--am-color:'+R[a.rareza].c+'">'+art(a)+'<small>'+R[a.rareza].n+(a.visto?'':' · Nuevo')+'</small><b>'+E(a.nombre)+'</b><span>'+E(a.usos>0?describir(a):'Bonus utilizado')+'</span></button>';
   });
   const mystery=filtro<0?[0,1,2,3,4]:[filtro];
   mystery.forEach(i=>{
     if(filtro<0||all.filter(a=>a.rareza===i).length===0||true)
       h+='<button class="am-item am-misterio" data-am="misterio" data-id="'+i+'" aria-label="Amuleto '+R[i].n+' por descubrir"><span class="am-silueta"><img src="img/amuletos/amuleto-'+i+'.webp?v=21" alt=""></span><small>'+R[i].n+'</small><b>Por descubrir</b><span>?</span></button>';
   });
   h+='</div><p class="lg-feedback" role="status">'+E(mensaje)+'</p>';
   const n=s.ventas||0,next=HITOS.find(x=>x>n);
   h+='<div class="am-hitos"><h3>Hitos de ventas</h3><p>'+n+(n===1?' venta real registrada. ':' ventas reales registradas. ')+(next?'El siguiente amuleto garantizado llega con '+next+(next===1?' venta.':' ventas.'):'Alcanzaste todos los hitos; sigue ganando amuletos con tus actividades.')+'</p><div>'+HITOS.map(x=>'<span class="'+(n>=x?'alcanzado':'')+'">'+(n>=x?'✓ ':'')+x+'</span>').join('')+'</div></div>';
   h+='<p class="am-explicacion">Las tareas sencillas pueden darte una sorpresa. Las batallas difíciles, los exámenes y tus mejoras ofrecen mejores posibilidades. Las innovaciones que funcionaron aumentan la probabilidad de amuletos épicos y míticos.</p>';
   const ideas=Object.values(s.rows).filter(x=>x.tipo==='innovacion').map(x=>x.datos);
   if(ideas.length)h+='<details class="am-ideas"><summary>Mis innovaciones ('+ideas.length+')</summary>'+ideas.map(x=>'<p><b>'+E(x.tipo)+':</b> '+E(x.descripcion)+'</p>').join('')+'</details>';
   h+='<p class="am-estado" data-am-estado>'+estadoTexto(pid)+'</p><button class="arena-mini-btn" data-am="sync">Sincronizar ahora</button>';
 }
 h+='</div>';
 h=h.replace('<button class="arena-mini-btn" data-am="guardar-academia-noop">Tareas de hoy</button>','');
 const ov=document.getElementById('overlay');ov.innerHTML=h;ov.hidden=false;ov.classList.add('on');
}
function estadoTexto(pid){
 if(status[pid]==='ok'&&!Object.keys(store(pid).dirty).length)return 'Guardado en la nube';
 if(status[pid]==='local')return 'Guardado en este dispositivo · inicia sesión para sincronizar';
 return 'Guardado en este dispositivo · pendiente de sincronizar';
}
const TAREAS=[
 ['inventario','Revisar el inventario disponible'],
 ['orden','Ordenar y limpiar el área de atención'],
 ['pendientes','Dejar anotados los pendientes del día']
];
function tareasHtml(pid){
 const s=store(pid),day=JM.hoy();
 return '<h3>Pequeñas tareas de hoy</h3><div>'+TAREAS.map(([k,n])=>{
 const done=!!s.rows['evento-simple-'+day+'-'+k]||s.pending.some(x=>x.key==='simple-'+day+'-'+k);
 return '<button class="arena-mini-btn" data-am="tarea" data-id="'+k+'" '+(done?'disabled':'')+'>'+(done?'✓ ':'')+n+'</button>';
 }).join('')+'</div>';
}
function mostrarNuevos(){
 const pid=pidNow();if(!pid)return false;
 const a=lista(pid).filter(x=>!x.visto).slice(-1)[0];
 if(!a)return false;
 detalle=a.id;vista='revelar';renderOverlay();return true;
}
function refrescarEstado(){
 const pid=pidNow();if(!pid)return;
 document.querySelectorAll('[data-am-estado]').forEach(e=>e.textContent=estadoTexto(pid));
 const n=lista(pid).filter(x=>!x.visto).length;
 document.querySelectorAll('[data-am-tab]').forEach(e=>e.textContent='Amuletos'+(n?' ('+n+')':''));
 enriquecer();
}
function enriquecer(){
 const p=JM.actual&&JM.actual();if(!p)return;
 const wrap=document.querySelector('#app .ar-wrap');if(!wrap)return;
 const tabs=wrap.querySelector(':scope > .tabs');
 if(tabs&&!tabs.querySelector('[data-am-tab]')){
   const b=document.createElement('button');b.type='button';b.dataset.am='vitrina';b.dataset.amTab='1';
   const n=lista(p.id).filter(x=>!x.visto).length;b.textContent='Amuletos'+(n?' ('+n+')':'');tabs.appendChild(b);
 }
}
function marcarVisto(){
 const pid=pidNow();if(!pid||vista!=='revelar')return;
 const a=lista(pid).find(x=>x.id===detalle);
 if(a&&!a.visto){a.visto=true;put(pid,a.id,'amuleto',a);}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest&&e.target.closest('[data-am]');
 if(!b){
   const close=e.target.closest&&e.target.closest('[data-accion="cerrar-victoria-arena"],[data-accion="cerrar-acad-modal"],[data-lg="cerrar"],[data-otra-mision]');
   if(close){
     const pid=pidNow();
     if(pid&&!close.dataset.otraMision&&lista(pid).some(a=>!a.visto)){
       e.preventDefault();e.stopImmediatePropagation();JM.ui.examenActivo=null;mostrarNuevos();
     }
   }
   return;
 }
 e.preventDefault();e.stopImmediatePropagation();
 const pid=pidNow();if(!pid)return;
 const act=b.dataset.am,id=b.dataset.id,s=store(pid);
 if(act==='nuevo'){mostrarNuevos();}
 else if(act==='cerrar'){marcarVisto();if(vista==='revelar'&&lista(pid).some(a=>!a.visto)){mostrarNuevos();return;}JM.cerrarOverlay();JM.render();}
 else if(act==='vitrina'){marcarVisto();abrir('vitrina');}
 else if(act==='continuar'){marcarVisto();if(!mostrarNuevos()){abrir('vitrina');}}
 else if(act==='ver'){detalle=id;vista='revelar';renderOverlay();}
 else if(act==='innovacion')abrir('innovacion');
 else if(act==='filtro'){filtro=Number(id);renderOverlay();}
 else if(act==='misterio'){mensaje='Aquí puede aparecer un amuleto '+R[Number(id)].n.toLowerCase()+'. Completa actividades, comparte innovaciones o alcanza un hito de ventas.';renderOverlay();}
 else if(act==='sync'){await sync(pid,true);renderOverlay();}
 else if(act==='tarea'){
   evento('simple','simple-'+JM.hoy()+'-'+id,1,{origen:'Tarea diaria'});
   JM.registrarActividadLeccion(pid);JM.guardar();
   if(!mostrarNuevos()){mensaje='Tarea registrada. Sigue así: cualquier actividad puede traerte una sorpresa.';vista='vitrina';renderOverlay();}
 }
 else if(act==='guardar-innovacion'){
   const input=document.getElementById('amInnovDesc'),desc=(input.value||'').trim(),tipo=document.getElementById('amInnovTipo').value;
   const normal=norm(desc);
   if(desc.length<30||normal.split(' ').filter(Boolean).length<6){document.getElementById('amError').textContent='Describe con un poco más de detalle qué hiciste y qué resultado obtuviste.';return;}
   const duplicate=Object.values(s.rows).some(x=>x.tipo==='innovacion'&&norm(x.datos.descripcion)===normal)||s.pending.some(x=>x.key==='innovacion-'+hash(normal));
   if(duplicate){document.getElementById('amError').textContent='Esta innovación ya está registrada. Comparte otra idea cuando funcione.';return;}
   const key='innovacion-'+hash(normal);
   put(pid,key,'innovacion',{tipo,descripcion:desc,fecha:new Date().toISOString()});
   evento('innovacion',key,4,{origen:'Romper paradigmas'});
   if(!mostrarNuevos()){vista='vitrina';mensaje='Innovación registrada. Tu amuleto aparecerá al sincronizar.';renderOverlay();}
 }
 else if(act==='extra'){
   const a=lista(pid).find(x=>x.id===id);if(!a||a.usos<=0)return;
   a.visto=true;consumir(pid,a);
   const j=JM.juegoDe(pid);j.trofeos=(j.trofeos||0)+a.valor;
   JM.registrarActividadLeccion(pid);JM.guardar();JM.toast('Misión extra completada · +'+a.valor+' trofeos');
   renderOverlay();
 }
},true);

function pistas(){return disponibles('pista').length;}
function usarPista(){
 const pid=pidNow(),a=pid&&disponibles('pista',pid)[0];if(!a)return false;
 a.pistasUsadas=(a.pistasUsadas||0)+1;
 if(a.pistasUsadas>=a.valor)a.usos=0;
 put(pid,a.id,'amuleto',a);return true;
}
function proteger(pid,st){
 if(!st.ultimoDia)return false;
 const hoy=JM.hoy();
 const diff=Math.round((Date.parse(hoy+'T12:00:00')-Date.parse(st.ultimoDia+'T12:00:00'))/86400000);
 if(diff<=1)return false;
 const a=disponibles('racha',pid).find(x=>diff-1<=x.valor);
 if(!a)return false;
 consumir(pid,a);return true;
}
const start=JM.iniciarBatallaArena;
JM.iniciarBatallaArena=function(){
 const result=start.apply(this,arguments),p=JM.actual(),ba=JM.ui.batallaActiva;
 if(p&&ba&&!ba.amuletosAplicados){
   ba.amuletosAplicados=true;ba.personaId=p.id;
   const a=disponibles('tiempo',p.id)[0];
   if(a){
     ba.batalla=Object.assign({},ba.batalla,{durMin:ba.batalla.durMin+a.valor,bonusMin:ba.batalla.bonusMin+a.valor});
     consumir(p.id,a);JM.render();JM.toast('Tu amuleto agregó '+a.valor+' minutos a esta batalla');
   }
 }
 return result;
};
const complete=JM.completarBatallaArena;
JM.completarBatallaArena=function(){
 const p=JM.actual(),ba=JM.ui.batallaActiva;
 if(!p||!ba)return complete.apply(this,arguments);
 const before=JM.juegoDe(p.id).trofeos;
 const result=complete.apply(this,arguments);
 const j=JM.juegoDe(p.id),ganados=j.trofeos-before;
 if(ganados<=0)return result;
 const mult=disponibles('multiplicador',p.id).sort((a,b)=>b.valor-a.valor)[0];
 if(mult){
   const extra=Math.max(1,Math.round(ganados*mult.valor/100));
   j.trofeos+=extra;consumir(p.id,mult);
   const part=JM.S.partidas.filter(x=>x.personaId===p.id&&x.tipo==='batalla_arena').slice(-1)[0];
   if(part){part.trofeos+=extra;part.detalle+=' · Amuleto +'+extra;}
   const card=document.getElementById('arVictoryCard');
   if(card){
      const rw=card.querySelector('.ar-rew b');
      setTimeout(()=>{if(rw)rw.textContent='+'+(ganados+extra);},1250);
      const note=document.createElement('p');note.className='am-bonus';note.textContent='Tu amuleto sumó +'+extra+' trofeos';
      card.insertBefore(note,card.querySelector('.ar-rewards')?.nextSibling||null);
      const chest=card.querySelector('.ar-chest-pop b + div b');
      // Update the displayed total without changing other reward values.
      card.querySelectorAll('.ar-chest-pop div').forEach(x=>{if(x.textContent.includes('Tus trofeos totales')){const b=x.querySelector('b');if(b)b.textContent=j.trofeos;}});
      const info=JM.arenaActual(j.trofeos),inv=card.querySelector('.pv-siguiente');
      if(inv){const text=inv.querySelector('p');if(text)text.textContent=info.siguiente?'Te faltan '+Math.max(0,info.siguiente.trofeos-j.trofeos)+' trofeos para '+info.siguiente.nombre:'Llegaste a la arena más alta';
       const bar=inv.querySelector('.ar-prog-bar i');if(bar&&info.siguiente)bar.style.width=Math.max(0,Math.min(100,(j.trofeos-info.arena.trofeos)/Math.max(1,info.siguiente.trofeos-info.arena.trofeos)*100))+'%';}
   }
   JM.guardar();JM.render();
 }
 const b=ba.batalla;
 const d=b.cat==='liderazgo'?4:b.reqTrofeos>=720?4:b.durMin>=60?4:b.trofeos>=35||b.durMin>=30?3:2;
 const a=evento('batalla','batalla-'+JM.hoy()+'-'+b.id,d,{origen:'Batalla: '+b.titulo});
 const card=document.getElementById('arVictoryCard');
 if(card&&lista(p.id).some(x=>!x.visto)){
   const btn=document.createElement('button');btn.className='arena-mini-btn am-victory';btn.dataset.am='nuevo';
   btn.textContent='Descubrir amuleto';card.appendChild(btn);
 }
 return result;
};
// A separate capture handler opens the newest amulet from victory.
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-am="nuevo"]');
 if(b){e.preventDefault();e.stopImmediatePropagation();mostrarNuevos();}
},true);

const mark=JM.marcarMision;
if(mark)JM.marcarMision=function(pid,mid){
 const before=JM.cumplida(mid,pid,JM.hoy());
 const r=mark.apply(this,arguments);
 if(!before&&JM.cumplida(mid,pid,JM.hoy()))evento('simple','mision-'+JM.hoy()+'-'+mid,1,{pid,origen:'Misión diaria'});
 return r;
};

function guardarAcademia(pid){
 if(!pid)return;
 const st=JM.academiaDe(pid),s=store(pid);
 put(pid,'academia','academia',st);
}
JM.amuletos={evento,pistas,usarPista,proteger,guardarAcademia,generar,sync,abrir,lista,contar};

// Academic activities: capture prior state and observe the result after the original handlers.
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('[data-guardar-taller],[data-accion="calificar-examen"],[data-accion="completar-tryhard"],[data-ar-copiar]');
 if(!el)return;
 const p=JM.actual();if(!p)return;
 const st=JM.academiaDe(p.id),before=clone(st);
 const ba=JM.ui.batallaActiva;
 const copyKey=ba&&el.dataset.arCopiar!==undefined?'copiar-'+JM.hoy()+'-'+ba.batalla.id:null;
 setTimeout(()=>{
   const now=JM.academiaDe(p.id);
   if(el.dataset.guardarTaller){
     const n=Number(el.dataset.guardarTaller),ar=JM.ARENAS_ESTOICAS.find(a=>a.n===n);
     if(ar&&JSON.stringify(before.talleres[ar.taller.id])!==JSON.stringify(now.talleres[ar.taller.id]))
       evento('taller','taller-'+n,3,{origen:'Taller: '+ar.nombre});
     guardarAcademia(p.id);
   }else if(el.dataset.accion==='calificar-examen'){
     Object.keys(now.examenes||{}).forEach(n=>{
       const old=(before.examenes||{})[n],cur=now.examenes[n];
       if(cur.aprobado){
         const d=Math.min(5,3+Math.floor((Number(n)-1)/3));
         if(!(old&&old.aprobado))evento('examen','examen-'+n,d,{origen:'Examen de Arena '+n,mejora:!!old&&cur.mejorPct>old.mejorPct});
         else if(cur.mejorPct===100&&old.mejorPct<100)evento('examen','examen-perfecto-'+n,d,{origen:'Mejora en examen de Arena '+n,mejora:true});
       }
     });
     guardarAcademia(p.id);
   }else if(el.dataset.accion==='completar-tryhard'){
     if(now.tryhard.fecha&&now.tryhard.fecha!==(before.tryhard||{}).fecha){
       evento('logro','tryhard-'+JM.hoy(),now.tryhard.dorada?5:4,{origen:'Misión Tryhard'});
       guardarAcademia(p.id);
     }
   }else if(copyKey)evento('simple',copyKey,1,{origen:'Preparar material de venta'});
 },0);
},true);

const prevRender=JM.render;
let lastUser=null;
JM.render=function(){
 const r=prevRender.apply(this,arguments);
 enriquecer();
 const pid=pidNow();
 if(pid&&pid!==lastUser){lastUser=pid;setTimeout(()=>sync(pid,true),300);}
 return r;
};
window.addEventListener('online',()=>{const p=pidNow();if(p)sync(p,true);});
window.addEventListener('visibilitychange',()=>{if(!document.hidden){const p=pidNow();if(p)sync(p,true);}});
setInterval(()=>{const p=pidNow();if(p&&!document.hidden)sync(p,true);},60000);
setTimeout(()=>{const p=pidNow();if(p){lastUser=p;sync(p,true);}enriquecer();},1200);
})();
