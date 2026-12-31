
(function(){
'use strict';
const JM=window.JM;
const D=window.MOBSTAR_LECCIONES;
const E=s=>JM.esc(String(s==null?'':s));
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let L=null;

function pasos(){
 const ar=L.ar,d=D[ar.n-1],out=[];
 ar.lecciones.forEach((l,i)=>out.push({tipo:'leer',titulo:l.titulo,texto:l.resumen,extra:d.profundiza[i]||'',accion:l.accion}));
 out.push({tipo:'leer',titulo:'Veámoslo en una venta',texto:JM.ejemploVenta[ar.n-1],extra:'Observa cómo la atención empieza por entender al cliente. Después se le ofrece información clara y un siguiente paso sencillo.',accion:ar.aplicacion});
 out.push({tipo:'opcion',etapa:'Comprueba lo que entendiste',q:ar.examen[0]});
 out.push({tipo:'opcion',etapa:'Otra situación',q:ar.examen[2]});
 out.push({tipo:'opcion',etapa:'Aplícalo con un cliente',q:ar.examen[4]});
 out.push({tipo:'escribir',etapa:'Práctica de venta'});
 out.push({tipo:'fin'});
 return out;
}
function cerrar(){L=null;JM.cerrarOverlay();JM.render();}
function abrir(n,p){
 const ar=JM.ARENAS_ESTOICAS.find(a=>a.n===n)||JM.ARENAS_ESTOICAS[0];
 const st=JM.academiaDe(p.id);
 L={ar,pid:p.id,i:0,errores:{},resuelto:{},feedback:'',texto:(st.practicas&&st.practicas[n])||'',pistaUsada:false};
 const prev=st.leccionesPaso&&st.leccionesPaso[n];
 if(Number.isInteger(prev)&&prev>0&&prev<pasos().length-1){
   L.i=prev;
   const saved=st.leccionesEstado&&st.leccionesEstado[n];
   if(saved){L.errores=saved.errores||{};L.resuelto=saved.resuelto||{};}
 }
 render();
}
function guardarPaso(){
 const st=JM.academiaDe(L.pid);
 st.leccionesPaso=st.leccionesPaso||{};
 st.leccionesPaso[L.ar.n]=L.i;
 st.leccionesEstado=st.leccionesEstado||{};
 st.leccionesEstado[L.ar.n]={errores:L.errores,resuelto:L.resuelto};
 if(JM.amuletos)JM.amuletos.guardarAcademia(L.pid);
 JM.guardar();
}
function arN(){return L.ar.n;}
function render(){
 if(!L)return;
 const all=pasos(),p=all[L.i],key=L.i,done=!!L.resuelto[key];
 let h='<div class="acad-modal leccion-guiada" data-leccion="'+L.ar.n+'"><div class="acad-head"><span class="arena-badge">'+E(L.ar.nombre)+' · '+(L.i+1)+' de '+all.length+'</span><button class="arena-mini-btn" data-lg="cerrar">Guardar y salir</button></div>';
 h+='<div class="ar-prog-bar"><i style="width:'+Math.round((L.i+1)/all.length*100)+'%"></i></div>';
 if(p.tipo==='leer'){
   h+='<h2>'+E(p.titulo)+'</h2><p class="lg-texto">'+E(p.texto)+'</p><p class="lg-texto">'+E(p.extra)+'</p><p class="lg-nota"><b>Para llevarlo a tu día:</b> '+E(p.accion)+'</p>';
 }else if(p.tipo==='opcion'){
   h+='<div class="lg-etapa">'+E(p.etapa)+'</div><h2 class="lg-pregunta">'+E(p.q.q)+'</h2><div class="lg-opciones">';
   p.q.opts.map((o,i)=>i).sort((a,b)=>((a+L.ar.n+L.i)%p.q.opts.length)-((b+L.ar.n+L.i)%p.q.opts.length)).forEach(i=>{const o=p.q.opts[i];h+='<button class="quiz-opt'+(done&&i===p.q.ok?' sel':'')+'" data-lg="opcion" data-o="'+i+'" '+(done?'disabled':'')+'>'+E(o)+'</button>'});
   h+='</div>';
   if(!done&&JM.amuletos&&JM.amuletos.pistas()>0)h+='<button class="arena-mini-btn" data-lg="pista">Usar pista de amuleto ('+JM.amuletos.pistas()+')</button>';
 }else if(p.tipo==='escribir'){
   h+='<div class="lg-etapa">Práctica de venta</div><h2 class="lg-pregunta">Ahora escribe tu propia respuesta</h2><p class="lg-texto">'+E(D[L.ar.n-1].practica)+'</p><textarea class="acad-textarea lg-textarea" id="lgTexto" rows="5" placeholder="Escribe aquí con tus palabras…" '+(done?'readonly':'')+'>'+E(L.texto)+'</textarea>';
   if(!done)h+='<button class="arena-btn-battle" data-lg="revisar"><span class="arena-btn-battle-main">Revisar mi respuesta</span></button>';
 }else{
   h+='<h2>Completaste esta lección</h2><p class="lg-texto">Ya recorriste la idea, comprobaste lo que entendiste y preparaste una respuesta para una venta. Tu práctica quedó guardada.</p><div class="lg-final">'+E(L.texto)+'</div>';
 }
 if(L.feedback)h+='<div class="lg-feedback" role="status" aria-live="polite">'+E(L.feedback)+'</div>';
 h+='<div class="lg-nav">';
 if(L.i>0&&p.tipo!=='fin')h+='<button class="arena-mini-btn" data-lg="anterior">Anterior</button>';
 if(p.tipo==='leer'||((p.tipo==='opcion'||p.tipo==='escribir')&&done))h+='<button class="arena-btn-battle" data-lg="siguiente"><span class="arena-btn-battle-main">Continuar</span></button>';
 if(p.tipo==='fin'){
   if(JM.amuletos&&JM.amuletos.lista().some(a=>!a.visto))h+='<button class="arena-btn-battle" data-am="nuevo"><span class="arena-btn-battle-main">Descubrir amuleto</span></button>';
   h+='<button class="arena-mini-btn" data-lg="taller">Abrir taller de la arena</button><button class="arena-btn-battle" data-lg="examen"><span class="arena-btn-battle-main">Ir al examen</span></button>';
 }
 h+='</div></div>';
 const ov=document.getElementById('overlay');
 ov.innerHTML=h;ov.hidden=false;ov.classList.add('on');
 ov.scrollTop=0;
}
function siguiente(){
 const p=pasos()[L.i];
 if((p.tipo==='opcion'||p.tipo==='escribir')&&!L.resuelto[L.i])return;
 L.i=Math.min(pasos().length-1,L.i+1);L.feedback='';
 if(pasos()[L.i].tipo==='fin'){
   const st=JM.academiaDe(L.pid);
   st.lecciones=st.lecciones||{};
   st.lecciones[L.ar.n]=true;
   JM.registrarActividadLeccion(L.pid);
   if(JM.amuletos)JM.amuletos.evento('leccion','leccion-'+L.ar.n,2,{origen:'Lección: '+L.ar.nombre});
 }
 guardarPaso();render();
}
function intentar(correcto,exp,accionCorrecta){
 const k=L.i;
 if(correcto){L.resuelto[k]=true;L.feedback='Muy bien. '+exp;if(accionCorrecta)accionCorrecta();}
 else{
   L.errores[k]=(L.errores[k]||0)+1;
   if(L.errores[k]===1){
     const p=pasos()[k];
     L.feedback='Todavía no. '+(p.tipo==='escribir'?D[L.ar.n-1].pista:pistaTeoria(p.q))+' Inténtalo de nuevo.';
   }else{
     const p=pasos()[k];
     L.resuelto[k]=true;
     L.feedback=(p.tipo==='escribir'?'Una posible respuesta: '+D[L.ar.n-1].modelo:'La respuesta adecuada es: '+p.q.opts[p.q.ok]+'. '+p.q.exp);
     if(p.tipo==='escribir'){L.texto=D[L.ar.n-1].modelo;accionCorrecta&&accionCorrecta();}
   }
 }
 guardarPaso();
 render();
}
const HINTS=["Ordena la atención: primero confirma qué está pasando y cuida que cada cliente reciba información clara.", "Piensa en proteger tanto el presupuesto del cliente como el dinero necesario para operar.", "Elige la acción que resuelve la necesidad más importante sin perder tiempo en distracciones.", "Observa qué depende de ti y cómo puedes aprender o mejorar la atención.", "Escucha al cliente y busca generar confianza con información verdadera.", "Piensa en quién recibe tu mensaje y en el beneficio que le interesa.", "Considera qué llamará la atención y qué información necesita la persona para confiar en Mobstar.", "Elige una respuesta respetuosa que aporte algo útil y mantenga una buena relación.", "Piensa cómo orientarías a otra persona con claridad, práctica y respeto."];
function pistaTeoria(q){return q.pista||HINTS[L.ar.n-1];}
document.addEventListener('click',e=>{
 const opener=e.target.closest&&e.target.closest('[data-abrir-leccion]');
 if(opener){
   const p=JM.actual();if(!p)return;
   e.preventDefault();e.stopImmediatePropagation();
   abrir(Number(opener.dataset.abrirLeccion),p);return;
 }
 const b=e.target.closest&&e.target.closest('[data-lg]');
 if(!b||!L)return;
 e.preventDefault();e.stopImmediatePropagation();
 const a=b.dataset.lg,p=pasos()[L.i];
 if(a==='cerrar'){const t=document.getElementById('lgTexto');if(t){L.texto=t.value;const st=JM.academiaDe(L.pid);st.practicas=st.practicas||{};st.practicas[L.ar.n]=L.texto;}guardarPaso();cerrar();}
 else if(a==='siguiente')siguiente();
 else if(a==='anterior'){const t=document.getElementById('lgTexto');if(t)L.texto=t.value;L.i=Math.max(0,L.i-1);L.feedback='';guardarPaso();render();}
 else if(a==='opcion'&&!L.resuelto[L.i])intentar(Number(b.dataset.o)===p.q.ok,p.q.exp);
 else if(a==='pista'){
   if(JM.amuletos&&JM.amuletos.usarPista()){L.feedback='Pista: '+pistaTeoria(p.q);render();}
 }
 else if(a==='revisar'){
   L.texto=document.getElementById('lgTexto').value.trim();
   const d=D[L.ar.n-1],t=norm(L.texto);
   const prohibido=L.ar.n===7&&/airpods|apple watch|magsafe/.test(t);
   const ok=t.length>=35&&!prohibido&&d.criterios.every(g=>g.some(w=>t.includes(norm(w))));
   intentar(ok,'Tu respuesta incluye los elementos principales y suena clara para el cliente.',()=>{
     const st=JM.academiaDe(L.pid);st.practicas=st.practicas||{};st.practicas[L.ar.n]=L.texto;JM.guardar();
   });
 }
 else if(a==='taller'){const n=L.ar.n;L=null;JM.abrirTallerOriginal(n,JM.actual());}
 else if(a==='examen'){const n=L.ar.n;L=null;JM.abrirExamenOriginal(n,JM.actual());}
},true);
JM.leccionesGuiadas={abrir};
})();
