
/* Mobstar: refugio natural vivo, ligero y adaptable a la hora real */
(function () {
'use strict';
const JM = window.JM = window.JM || {};
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.createElement('div');
root.id = 'paraiso-vivo';
root.setAttribute('aria-hidden','true');
const bird = '<svg viewBox="0 0 40 18"><path class="pv-ala" d="M2 4 Q11 1 20 12 Q29 1 38 4 Q29 7 20 16 Q11 7 2 4Z"/></svg>';
let leaves = '';
for (let i=0;i<7;i++) leaves += '<i class="pv-hoja" style="left:'+(8+i*14)+'%;--dur:'+(15+i%4*4)+'s;--delay:-'+(i*3.7)+'s"></i>';
let birds='';
for(let i=0;i<4;i++) birds+='<span class="pv-ave" style="top:'+(15+i*5)+'%;--dur:'+(23+i*6)+'s;--delay:-'+(4+i*7)+'s;--sz:'+(22-i*3)+'px">'+bird+'</span>';
root.innerHTML =
 '<div class="pv-amplio"></div>'+
 '<div class="pv-escena">'+
   '<img class="pv-base" src="img/arenas/paraiso.webp?v=21" alt="" decoding="async">'+
   '<canvas class="pv-agua" width="360" height="640"></canvas>'+
   '<div class="pv-rayos"></div>'+
   '<img class="pv-follaje pv-follaje-izq" src="img/arenas/follaje-izq.webp?v=21" alt="" decoding="async">'+
   '<img class="pv-follaje pv-follaje-der" src="img/arenas/follaje-der.webp?v=21" alt="" decoding="async">'+
 '</div>'+
 '<div class="pv-tema"></div>'+
 '<div class="pv-sol"></div>'+
 '<div class="pv-niebla"></div>'+
 birds+leaves+
 '<div class="pv-velo"></div>';
document.body.prepend(root);

const scene=root.querySelector('.pv-escena');
const canvas=root.querySelector('canvas');
const ctx=canvas.getContext('2d');
const base=root.querySelector('.pv-base');
let last=0, raf=0, ready=false;
let water=null, mask=null;

const waterLayer=document.createElement('canvas');
waterLayer.width=canvas.width;waterLayer.height=canvas.height;
const wc=waterLayer.getContext('2d');
let ancho=null;
function size(){
 const w=window.innerWidth,h=window.innerHeight;
 const wide=w/h>.9;
 const ratio=wide?16/9:9/16;
 const sw=Math.max(w,h*ratio),sh=sw/ratio;
 scene.style.width=sw+'px';scene.style.height=sh+'px';
 scene.classList.toggle('ancha',wide);
 if(ancho!==wide){
   const first=ancho===null;
   ancho=wide;
   if(!first){
     ready=false;
     canvas.width=wide?640:360;canvas.height=wide?360:640;
     waterLayer.width=canvas.width;waterLayer.height=canvas.height;
     base.src=(wide?'img/arenas/paraiso-h.webp':'img/arenas/paraiso.webp')+'?v=21';
   }else if(wide){
     canvas.width=640;canvas.height=360;
     waterLayer.width=640;waterLayer.height=360;
     base.src='img/arenas/paraiso-h.webp?v=21';
   }
 }
}
size();
window.addEventListener('resize',size,{passive:true});

function momento(){
 let hora=new Date().getHours(), min=new Date().getMinutes();
 try{
   const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Mexico_City',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date());
   hora=Number(parts.find(p=>p.type==='hour').value);
   min=Number(parts.find(p=>p.type==='minute').value);
 }catch(_){}
 const t=hora+min/60;
 return t>=5.5&&t<8.5?'amanecer':t>=8.5&&t<17?'mediodia':t>=17&&t<19.5?'atardecer':'noche';
}
function actualizarHora(){
 const m=momento();
 root.dataset.momento=m;
 document.body.dataset.momento=m;
}
actualizarHora();
setInterval(actualizarHora,60000);

function preparar(){
 const w=canvas.width,h=canvas.height;
 water=document.createElement('canvas');water.width=w;water.height=h;
 const c=water.getContext('2d');
 c.drawImage(base,0,0,w,h);
 mask=document.createElement('canvas');mask.width=w;mask.height=h;
 const m=mask.getContext('2d');
 m.filter='blur(2px)';
 m.fillStyle='#fff';
 const poly=pts=>{m.beginPath();pts.forEach((p,i)=>i?m.lineTo(w*p[0],h*p[1]):m.moveTo(w*p[0],h*p[1]));m.closePath();m.fill();};
 if(ancho){
   poly([[.499,.20],[.542,.198],[.548,.64],[.491,.65]]);
   poly([[.34,.70],[.72,.70],[.66,.76],[.42,.81],[.36,.77]]);
   poly([[.35,.835],[.64,.835],[.65,.925],[.36,.91]]);
   poly([[.29,.94],[.70,.94],[.75,1],[.28,1]]);
 }else{
   poly([[.493,.246],[.568,.244],[.578,.40],[.582,.615],[.465,.615],[.475,.40]]);
   m.beginPath();m.moveTo(w*.22,h*.635);m.quadraticCurveTo(w*.52,h*.615,w*.91,h*.63);
   m.lineTo(w*.84,h*.675);m.lineTo(w*.70,h*.755);m.lineTo(w*.24,h*.744);m.closePath();m.fill();
   poly([[.435,.766],[.535,.76],[.69,.768],[.71,.825],[.46,.823]]);
   poly([[.31,.835],[.78,.83],[.68,.94],[.55,1],[.40,1],[.23,.91]]);
 }
 ready=true;
 start();
}
base.addEventListener('load',preparar);
if(base.complete&&base.naturalWidth) preparar();



function draw(ts){
 const t=ts/1000,w=canvas.width,h=canvas.height;
 wc.clearRect(0,0,w,h);
 wc.globalCompositeOperation='source-over';
 const top=ancho?.20:.245, bottom=ancho?.65:.62;
 const low1=ancho?.835:.765,low2=ancho?.925:.825;
 for(let y=Math.floor(h*top);y<h;y+=3){
   const f=y/h;
   const cascade=f<bottom||(f>low1&&f<low2);
   if(cascade){
     const dx=Math.sin(y*.12-t*3.1)*.7;
     const dy=Math.sin(y*.08-t*4.0)*1.6;
     wc.drawImage(water,0,y,w,3,dx,y+dy,w,3.5);
   }else{
     const dx=Math.sin(y*.19+t*1.25)*2.2+Math.sin(y*.07-t*.8)*1.2;
     wc.drawImage(water,0,y,w,3,dx,y,w,3.5);
   }
 }
 for(let i=0;i<26;i++){
   const x=(ancho?.501:.482)+((i*37)%23)/23*(ancho?.039:.091);
   const ph=(i*.618+t*(.36+(i%4)*.045))%1;
   const y=top+ph*(bottom-top);
   wc.fillStyle='rgba(240,255,250,'+(.12+.20*Math.sin(ph*Math.PI))+')';
   wc.fillRect(w*x,h*y,1+(i%2),8+(i%5)*3);
 }
 for(let i=0;i<12;i++){
   const x=(ancho?.38:.45)+(i/12)*(ancho?.25:.23),ph=(i*.37+t*.6)%1;
   wc.fillStyle='rgba(240,255,250,.28)';
   wc.fillRect(w*x,h*(low1+ph*(low2-low1)),2,5);
 }
 for(let i=0;i<7;i++){
   const ph=(t*.16+i/7)%1;
   const cx=.51+Math.sin(i*2.4)*.12;
   const cy=i<4?(ancho?.715:.65)+(i%3)*.018:(ancho?.95:.86)+(i%3)*.018;
   wc.strokeStyle='rgba(225,255,245,'+(.30*(1-ph))+')';wc.lineWidth=1;
   wc.beginPath();wc.ellipse(w*cx,h*cy,5+ph*48,1.5+ph*10,0,0,Math.PI*2);wc.stroke();
 }
 for(let i=0;i<18;i++){
   const x=.38+((i*29)%25)/100;
   const y=i<11?(ancho?.71:.645)+(i%5)*.012:(ancho?.945:.85)+(i%5)*.012;
   const a=Math.max(0,Math.sin(t*1.3+i*2.1))*.42;
   wc.fillStyle='rgba(240,255,235,'+a+')';wc.fillRect(w*x,h*y,4+(i%4)*2,1);
 }
 wc.globalCompositeOperation='destination-in';wc.drawImage(mask,0,0);
 wc.globalCompositeOperation='source-over';
 ctx.clearRect(0,0,w,h);ctx.drawImage(waterLayer,0,0);
 for(let k=0;k<2;k++){
   for(let i=0;i<7;i++){
     const cx=w*((k?(ancho?.52:.56):.522)+Math.sin(i*1.9+t*.35)*(k?.10:.045));
     const cy=h*((k?(ancho?.92:.815):(ancho?.65:.621))+Math.cos(i+t*.4)*.004);
     const rr=12+i%3*7+Math.sin(t+i)*3;
     const g=ctx.createRadialGradient(cx,cy,0,cx,cy,rr);
     g.addColorStop(0,'rgba(235,255,248,.23)');g.addColorStop(1,'rgba(235,255,248,0)');
     ctx.fillStyle=g;ctx.fillRect(cx-rr,cy-rr,rr*2,rr*2);
   }
 }
}
function loop(ts){
 raf=0;
 if(document.hidden||reduce||!ready)return;
 if(ts-last>50){last=ts;draw(ts);canvas.dataset.frames=String(Number(canvas.dataset.frames||0)+1);}
 raf=requestAnimationFrame(loop);
}
function start(){if(!raf&&!reduce&&!document.hidden&&ready)raf=requestAnimationFrame(loop);}
document.addEventListener('visibilitychange',()=>{
 document.body.classList.toggle('pv-pausa',document.hidden);
 if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}
 else{actualizarHora();start();}
});

let audio=null;
function detenerAmbiente(){
 if(!audio)return;
 const a=audio;audio=null;
 try{a.master.gain.setTargetAtTime(0,a.ctx.currentTime,.15);}catch(_){}
 clearInterval(a.timer);
 setTimeout(()=>a.ctx.close().catch(()=>{}),500);
}
function iniciarAmbiente(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 detenerAmbiente();
 const ac=new AC();
 const master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
 master.gain.setTargetAtTime(.11,ac.currentTime,.8);
 const len=ac.sampleRate*4,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
 let prev=0;
 for(let i=0;i<len;i++){prev=(prev+.04*(Math.random()*2-1))/1.04;d[i]=prev*3.5;}
 // smooth the loop boundary
 const noise=ac.createBufferSource();noise.buffer=buf;noise.loop=true;
 const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1100;
 noise.connect(filter);filter.connect(master);noise.start();
 function ave(){
   if(!audio||document.hidden||document.body.dataset.momento==='noche')return;
   const now=ac.currentTime;
   for(let i=0;i<3;i++){
     const o=ac.createOscillator(),g=ac.createGain(),st=now+i*.22;
     o.type='sine';o.frequency.setValueAtTime(1800+i*170,st);
     o.frequency.exponentialRampToValueAtTime(2600-i*100,st+.12);
     g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(.09,st+.03);g.gain.exponentialRampToValueAtTime(.001,st+.18);
     o.connect(g);g.connect(master);o.start(st);o.stop(st+.2);
   }
 }
 audio={ctx:ac,master,timer:setInterval(ave,6500)};
 ac.resume().catch(()=>{});
}
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-ambiente]');
 if(b){
   if(audio)detenerAmbiente();else iniciarAmbiente();
   document.querySelectorAll('[data-ambiente]').forEach(x=>{x.textContent=audio?'Ambiente: encendido':'Ambiente: apagado';x.setAttribute('aria-pressed',String(!!audio));});
   return;
 }
 const next=e.target.closest&&e.target.closest('[data-otra-mision]');
 if(next){
   JM.cerrarOverlay();
   JM.ir('arena');
   JM.iniciarBatallaArena(next.dataset.otraMision||null);
   window.scrollTo({top:0,behavior:'instant'});
 }
});

function enriquecer(){
 const app=document.getElementById('app');
 if(!app)return;
 const wrap=app.querySelector('.ar-wrap');
 if(wrap&&!wrap.dataset.enriquecido){
   wrap.dataset.enriquecido='1';
   const row=wrap.querySelector('.ar-brand-row');
   if(row){
     const b=document.createElement('button');
     b.type='button';b.className='ar-snd-btn';b.dataset.ambiente='1';
     b.textContent=audio?'Ambiente: encendido':'Ambiente: apagado';
     b.setAttribute('aria-pressed',String(!!audio));
     row.appendChild(b);
   }
   wrap.querySelectorAll('.ar-stage,.arena-tier-card,.duo-node-card').forEach(card=>{
     const sc=card.querySelector('.isla-escena');
     if(sc)card.dataset.arena=sc.dataset.isla;
   });
 }
 const p=JM.actual&&JM.actual();
 if(!wrap){
   const main=app.querySelector(':scope > .app');
   if(main&&!main.querySelector('.mobstar-word')){
     const brand=document.createElement('div');
     brand.className='mobstar-word palabra-global';
     brand.textContent='MOBSTAR';
     main.prepend(brand);
   }
 }
 if(p&&wrap){
   const pKey='pv_ultima_victoria';
 }
}
const prev=JM.render;
JM.render=function(){
 const r=prev.apply(this,arguments);
 enriquecer();
 return r;
};

// Reward: add an invitation to the next mission after the existing completion logic.
const prevComplete=JM.completarBatallaArena;
JM.completarBatallaArena=function(){
 const p=JM.actual();
 const before=p?JM.juegoDe(p.id).trofeos:0;
 const result=prevComplete.apply(this,arguments);
 const card=document.getElementById('arVictoryCard');
 if(!p||!card||JM.juegoDe(p.id).trofeos<=before)return result;
 const j=JM.juegoDe(p.id),info=JM.arenaActual(j.trofeos),ar=info.arena,sig=info.siguiente;
 const next=JM.siguienteBatalla(p).batalla;
 const pct=sig?Math.max(0,Math.min(100,Math.round((j.trofeos-ar.trofeos)/Math.max(1,sig.trofeos-ar.trofeos)*100))):100;
 const sub=card.querySelector('.ar-victory-sub');
 if(sub)sub.textContent='Lo hiciste muy bien. '+sub.textContent;
 const visual=document.createElement('div');
 visual.className='pv-premio';
 visual.innerHTML='<span class="pv-premio-luz"></span><img src="'+JM.islaArena(ar.num)+'" alt=""><span class="pv-premio-hojas">✦　✧　✦</span>';
 card.insertBefore(visual,card.querySelector('.ar-sparks')?.nextSibling||card.firstChild);
 const reward=card.querySelector('.ar-rew b');
 if(reward){
   const total=j.trofeos-before;
   if(!reduce){
     const st=performance.now();
     const tick=now=>{
       const k=Math.min(1,(now-st)/1100);
       reward.textContent='+'+Math.round(total*(1-Math.pow(1-k,3)));
       if(k<1&&reward.isConnected)requestAnimationFrame(tick);
     };
     requestAnimationFrame(tick);
     setTimeout(()=>{if(reward.isConnected)reward.textContent='+'+(JM.juegoDe(p.id).trofeos-before);},1300);
   }
 }
 const inv=document.createElement('div');
 inv.className='pv-siguiente';
 inv.innerHTML='<p>'+(sig?'Te faltan '+Math.max(0,sig.trofeos-j.trofeos)+' trofeos para '+JM.esc(sig.nombre):'Llegaste a la arena más alta')+'</p>'+
   '<div class="ar-prog-bar"><i style="width:'+pct+'%"></i></div>'+
   (next?'<button class="ar-battle-btn" data-otra-mision="'+JM.esc(next.id)+'"><span>¿Otra más? +'+(next.trofeos+next.bonusTrofeos)+' trofeos máx.</span><small>'+JM.esc(next.titulo)+'</small></button>':'');
 card.insertBefore(inv,card.querySelector('[data-accion="cerrar-victoria-arena"]'));
 if(!reduce){
   card.classList.add('pv-celebrar');
   const home=document.querySelector('.isla-escena');
   if(home)home.classList.add('pv-florece');
 }
 return result;
};
enriquecer();
})();
