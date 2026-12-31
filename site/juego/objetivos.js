/* Juego Mobstar - Campaña para juntar dinero, desde el 30 de diciembre de 2026 */
(function (JM) {
'use strict';
const E = JM.esc;
const WA = 'https://wa.me/523349275016';
const CONSIGNA = [
  {
    "id": "mobstar-consigna-01",
    "nombre": "iPhone 17 Pro Max 256 GB, naranja",
    "precio": "$21,100",
    "cuadrado": "img/campana/c01-cuadrado.jpg",
    "historia": "img/campana/c01-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 17 Pro Max 256 GB, naranja\nPrecio: $21,100\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-02",
    "nombre": "iPhone 17 Pro 256 GB, naranja",
    "precio": "$19,100",
    "cuadrado": "img/campana/c02-cuadrado.jpg",
    "historia": "img/campana/c02-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 17 Pro 256 GB, naranja\nPrecio: $19,100\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-03",
    "nombre": "iPhone Air 256 GB, azul",
    "precio": "$14,600",
    "cuadrado": "img/campana/c03-cuadrado.jpg",
    "historia": "img/campana/c03-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone Air 256 GB, azul\nPrecio: $14,600\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-04",
    "nombre": "iPhone 16 Pro Max 256 GB, desértico",
    "precio": "$15,200",
    "cuadrado": "img/campana/c04-cuadrado.jpg",
    "historia": "img/campana/c04-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 16 Pro Max 256 GB, desértico\nPrecio: $15,200\nCompañía: Liberado de fábrica\nBatería: 93%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-05",
    "nombre": "iPhone 16 Pro 128 GB, negro",
    "precio": "$12,400",
    "cuadrado": "img/campana/c05-cuadrado.jpg",
    "historia": "img/campana/c05-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 16 Pro 128 GB, negro\nPrecio: $12,400\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-06",
    "nombre": "iPhone 15 Pro Max 256 GB, negro",
    "precio": "$12,400",
    "cuadrado": "img/campana/c06-cuadrado.jpg",
    "historia": "img/campana/c06-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 15 Pro Max 256 GB, negro\nPrecio: $12,400\nCompañía: Liberado de fábrica\nBatería: 86%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-07",
    "nombre": "iPhone 15 Pro 256 GB, natural",
    "precio": "$11,100",
    "cuadrado": "img/campana/c07-cuadrado.jpg",
    "historia": "img/campana/c07-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 15 Pro 256 GB, natural\nPrecio: $11,100\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-09",
    "nombre": "iPhone 14 Pro 128 GB, negro",
    "precio": "$8,400",
    "cuadrado": "img/campana/c09-cuadrado.jpg",
    "historia": "img/campana/c09-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 14 Pro 128 GB, negro\nPrecio: $8,400\nCompañía: Liberado de fábrica\nBatería: 88%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-10",
    "nombre": "iPhone 14 Pro Max 128 GB, negro",
    "precio": "$9,700",
    "cuadrado": "img/campana/c10-cuadrado.jpg",
    "historia": "img/campana/c10-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 14 Pro Max 128 GB, negro\nPrecio: $9,700\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-11",
    "nombre": "iPhone 16 Plus 128 GB, negro",
    "precio": "$11,900",
    "cuadrado": "img/campana/c11-cuadrado.jpg",
    "historia": "img/campana/c11-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 16 Plus 128 GB, negro\nPrecio: $11,900\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-12",
    "nombre": "iPhone 16 128 GB, negro",
    "precio": "$11,200",
    "cuadrado": "img/campana/c12-cuadrado.jpg",
    "historia": "img/campana/c12-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 16 128 GB, negro\nPrecio: $11,200\nCompañía: Liberado de fábrica\nBatería: 99%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-13",
    "nombre": "iPhone 17 256 GB, lila",
    "precio": "$14,600",
    "cuadrado": "img/campana/c13-cuadrado.jpg",
    "historia": "img/campana/c13-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 17 256 GB, lila\nPrecio: $14,600\nCompañía: Liberado de fábrica\nBatería: 94%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-14",
    "nombre": "iPhone 15 Plus 128 GB, azul",
    "precio": "$8,700",
    "cuadrado": "img/campana/c14-cuadrado.jpg",
    "historia": "img/campana/c14-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 15 Plus 128 GB, azul\nPrecio: $8,700\nCompañía: Liberado de fábrica\nBatería: 86%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-15",
    "nombre": "iPhone Air 256 GB, blanco",
    "precio": "$14,600",
    "cuadrado": "img/campana/c15-cuadrado.jpg",
    "historia": "img/campana/c15-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone Air 256 GB, blanco\nPrecio: $14,600\nCompañía: Liberado de fábrica\nBatería: 100%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-16",
    "nombre": "iPhone 15 Pro 128 GB, azul",
    "precio": "$10,400",
    "cuadrado": "img/campana/c16-cuadrado.jpg",
    "historia": "img/campana/c16-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 15 Pro 128 GB, azul\nPrecio: $10,400\nCompañía: Liberado de fábrica\nBatería: 98%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-19",
    "nombre": "iPhone 14 128 GB, negro",
    "precio": "$6,300",
    "cuadrado": "img/campana/c19-cuadrado.jpg",
    "historia": "img/campana/c19-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 14 128 GB, negro\nPrecio: $6,300\nCompañía: Liberado de fábrica\nBatería: 85%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  },
  {
    "id": "mobstar-consigna-20",
    "nombre": "iPhone 16 Pro Max 256 GB, blanco",
    "precio": "$15,200",
    "cuadrado": "img/campana/c20-cuadrado.jpg",
    "historia": "img/campana/c20-historia.jpg",
    "texto": "iPhone seminuevos en Guadalajara, revisados y con garantía\n\niPhone 16 Pro Max 256 GB, blanco\nPrecio: $15,200\nCompañía: Liberado de fábrica\nBatería: 88%\nGarantía de 90 días.\nConfirma disponibilidad, lugar y hora de entrega por WhatsApp antes de pagar.\nWhatsApp: https://wa.me/523349275016"
  }
];
const URGENTES = [
 {id:'17pm',nombre:'iPhone 17 Pro Max 2 TB naranja',precio:'$19,000',detalle:'Liberado, con señal. Funciona con cualquier compañía; sin garantía de señal porque el equipo fue liberado.'},
 {id:'16pm',nombre:'iPhone 16 Pro Max 256 GB sin señal',precio:'aprox. $8,500',detalle:'NO tiene señal de ninguna compañía. Funciona solo con wifi: fotos, juegos o segundo equipo. La entrega incluye una nota de que no tiene señal.'},
 {id:'17e',nombre:'iPhone 17e 256 GB sin señal',precio:'aprox. $5,500',detalle:'NO tiene señal de ninguna compañía. Funciona solo con wifi: fotos, juegos o segundo equipo. La entrega incluye una nota de que no tiene señal.'},
 {id:'air',nombre:'iPhone Air 256 GB AT&T',precio:'$12,900',detalle:'Funciona con eSIM de AT&T y sí tiene señal. Tiene una pequeña estrelladura en la tapa trasera, que no cubre la garantía.'},
 {id:'watch',nombre:'Apple Watch Ultra 2 original',precio:'$7,900',detalle:'Seminuevo, batería al 99%.'},
 {id:'cable',nombre:'Cables USB-C trenzados de 2 m',precio:'$450 cada uno',detalle:'USB-C en ambos extremos. Tenemos 14 cables disponibles.'}
];
URGENTES.forEach(u=>{
 if(u.id==='air'){u.cuadrado='img/m17air.jpg';u.historia='';}
 else {u.cuadrado='img/campana/u-'+u.id+'-cuadrado.jpg';u.historia='img/campana/u-'+u.id+'-historia.jpg';}
 u.texto=u.nombre+'\nPrecio: '+u.precio+'\n'+u.detalle+'\nCoordina la entrega por WhatsApp: '+WA;
});

function indice(fecha){
 let n=0;
 for(let f='2026-12-30';f<fecha;f=JM.addDias(f,1)) if(JM.esHabil(f)) n++;
 return n;
}
function urgentesDia(p,fecha){
 const n=indice(fecha);
 const offset=p && p.rol!=='dueno'?3:0;
 return (n+offset)%URGENTES.length;
}
function consignaDia(p,fecha){
 let n=indice(fecha);
 if(p && p.rol!=='dueno') n+=1; // se combinan en pares distintos cuando es posible
 // Dos equipos por día; dueño y Mario publican equipos distintos.
 const start=(indice(fecha)*4 + (p && p.rol!=='dueno'?2:0))%CONSIGNA.length;
 return [CONSIGNA[start],CONSIGNA[(start+1)%CONSIGNA.length]];
}

const MSG_NUEVO='Hola, soy de Mobstar Center. Este es mi nuevo número de WhatsApp; guárdalo para seguir en contacto. Me acordé de que estabas buscando equipo. ¿Todavía te interesa? Si quieres, te mando el que más se ajuste a lo que buscas.';
const CABLE='Tengo cable USB-C trenzado de 2 metros en $450 cada uno. ¿Quieres llevarte uno?';

function crear(){
 const out=[];
 function add(plan,grupo,bucket,id,titulo,paso,horario,trofeos,extra){
  out.push(Object.assign({
   id,titulo,paso,horario,trofeosMision:trofeos,
   categoria:bucket==='contenido_servicio'?'contenido':(bucket||'registro'),
   puntos:trofeos+10,accion:'seguimiento',
   frecuencia:grupo==='miercoles'?'miercoles':'diaria',
   evidencia:'palomita',dificultad:1,nivelMin:'novato',
   roles:plan==='dueno'?['dueno']:['asesor','encargado','asesor_externo'],
   foto:'img/real-17pm.jpg',activa:true,ejemplo:'',plan,grupo,bucket:bucket||'',
   ordenV5:out.length+1,campana:1
  },extra||{}));
 }
 const M='Mediodía · 12:00 a 14:00', T='Tarde · 14:00 a 17:00', C='Cierre · 10 minutos';

 add('dueno','fija','clientes','dueno_mover','Ofrece el equipo urgente de hoy','Publica este equipo o envíaselo directamente a 2 clientes que puedan comprarlo. Si ya se vendió, elige otro de la lista.',M,20,{material:'urgente'});
 add('dueno','fija','clientes','urg_d_whatsapp','Escribe a 5 clientes desde tu nuevo WhatsApp','Elige 5 clientes que ya conoces y escríbeles uno por uno desde el 33 4927 5016. Usa su nombre y recuerda qué buscaban. Pausa para contestar; si alguien no quiere mensajes, no insistas.',M,20,{material:'whatsapp',ejemplo:MSG_NUEVO});
 add('dueno','fija','','dueno_registro','Registra lo cobrado y aparta para tus pagos','Anota las ventas y gastos de hoy. Separa una parte del dinero cobrado para tus pagos pendientes; si hoy no hubo ventas, registra la revisión.','Cierre · 10 minutos',15,{material:'pagos',destino:'finanzas',categoria:'finanzas'});

 add('dueno','rotativa','crecimiento','urg_d_meta','Sube 5 equipos a Meta Business Suite','Descarga el CSV de los equipos de consigna confirmados. En Meta Business Suite abre Administrador comercial, elige tu catálogo de WhatsApp e importa el archivo con un origen de datos. Empieza con una carga manual de 5 equipos si prefieres revisar uno por uno.',M,25,{material:'meta'});
 add('dueno','rotativa','crecimiento','urg_d_cierre','Cierra 3 conversaciones con interesados','Contesta a 3 clientes que respondieron, aclárales sus dudas y propónles una hora para ver el equipo. La misión cuenta aunque todavía no compren.',M,25,{material:'urgente',ejemplo:'Te comparto los detalles para que lo revises. ¿Qué horario te acomoda para verlo y probarlo?'});
 add('dueno','rotativa','crecimiento','urg_d_reventa','Comparte un equipo urgente con 3 revendedores','Envía el equipo de hoy a 3 revendedores activos y pídeles que lo ofrezcan a sus clientes.',M,20,{material:'urgente'});
 add('dueno','rotativa','crecimiento','urg_d_pagos','Acuerda uno de tus pagos pendientes','Elige un pago pendiente. Si ya tienes el dinero, haz el abono; si no, escribe a esa persona y propón una cantidad y una fecha que sí puedas cumplir.',T,20,{material:'pagos'});
 add('dueno','rotativa','crecimiento','urg_d_mario','Coordina con Mario las ventas de mañana','Pregunta a Mario qué anuncios trajeron interesados. Acuerden qué equipo va a ofrecer cada uno y reconócele algo que hizo bien.',T,15,{destino:'supervision'});

 add('dueno','rotativa','contenido_servicio','urg_d_market','Publica un equipo de consigna en Marketplace','Confirma que siga disponible y publica uno de estos equipos en Facebook Marketplace.',M,20,{material:'consigna'});
 add('dueno','rotativa','contenido_servicio','urg_d_instagram','Publica un equipo de consigna en Instagram','Confirma disponibilidad y sube uno de estos equipos a Instagram. Invita a escribir al nuevo WhatsApp.',T,20,{material:'consigna'});
 add('dueno','rotativa','contenido_servicio','urg_d_estados','Sube 2 estados de equipos de consigna','Sube los 2 equipos de hoy a tus estados del nuevo WhatsApp con su precio y batería.',M,15,{material:'consigna2'});
 add('dueno','rotativa','contenido_servicio','urg_d_reel','Graba un reel corto para vender un equipo','Graba de 15 a 30 segundos mostrando un equipo urgente y sus detalles reales. Publícalo en Instagram o Facebook.',T,20,{material:'urgente'});
 add('dueno','rotativa','contenido_servicio','urg_d_cables','Ofrece cables a 3 clientes','Al atender a 3 clientes, ofréceles uno de los 14 cables. Meta: vender al menos uno, pero ganas el premio por hacer las 3 ofertas.',T,15,{material:'cable',ejemplo:CABLE,categoria:'servicio'});

 add('asesor','fija','contenido','hist_wa','Sube estados del equipo urgente y de consigna','Sube 2 estados a WhatsApp: el equipo urgente y un equipo de consigna de hoy. Confirma primero que sigan disponibles.',M,15,{material:'ambos'});
 add('asesor','fija','clientes','seg_24h','Da seguimiento desde el nuevo WhatsApp','Escribe desde el 33 4927 5016 a quienes preguntaron precio ayer. Personaliza cada mensaje y ofrece solo opciones que les sirvan.',M,20,{material:'whatsapp',ejemplo:'Hola, te escribo de Mobstar Center desde mi nuevo número. Ayer me preguntaste por un equipo, ¿todavía lo buscas? Con gusto te comparto las opciones disponibles.'});
 add('asesor','fija','clientes','registro','Anota las ventas y apartados del día','Registra cada venta y cada apartado de hoy con modelo, precio y forma de pago. Si no hubo, confirma que revisaste tu día.',C,15,{categoria:'registro'});
 add('asesor','fija','','quiz','Pregunta del día','Responde en un minuto tres preguntas sobre el iPhone del día.',C,10,{categoria:'aprendizaje',accion:'quiz',evidencia:'quiz'});

 add('asesor','rotativa','contenido','urg_m_market','Publica un equipo de consigna en Marketplace','Publica uno de estos equipos en Facebook Marketplace después de confirmar que está disponible.',M,20,{material:'consigna',soloTienda:true});
 add('asesor','rotativa','contenido','urg_m_instagram','Publica un equipo de consigna en Instagram','Sube uno de estos equipos a Instagram con su precio, compañía y batería.',T,20,{material:'consigna'});
 add('asesor','rotativa','contenido','urg_m_estados','Comparte 2 equipos de consigna en estados','Publica los dos equipos de consigna en tus estados y contesta a quien reaccione.',T,15,{material:'consigna2'});
 add('asesor','rotativa','contenido','urg_m_reel','Graba un reel de un equipo urgente','Graba un video vertical de 15 a 30 segundos. Muestra el equipo real y menciona cualquier detalle con claridad.',T,20,{material:'urgente'});
 add('asesor','rotativa','contenido','urg_m_urgente_pub','Publica el equipo urgente en otra red','Publica el equipo urgente en una red donde todavía no lo hayas subido hoy.',M,20,{material:'urgente'});
 add('asesor','miercoles','contenido','grabacion','Grabación de la semana','Graba 3 clips verticales cortos de equipos urgentes disponibles para usarlos durante la semana.',M,30,{material:'urgente',accion:'reel'});

 add('asesor','rotativa','clientes','urg_m_whatsapp','Reactiva 5 chats desde el nuevo WhatsApp','Escribe uno por uno a 5 clientes anteriores desde el número nuevo. Usa su nombre y lo que buscaban; atiende primero a quienes respondan.',M,25,{material:'whatsapp',ejemplo:MSG_NUEVO});
 add('asesor','rotativa','clientes','urg_m_urgente','Ofrece un equipo urgente a 2 interesados','Elige 2 clientes a quienes les sirva este equipo y mándales los detalles completos, incluidas sus fallas.',M,20,{material:'urgente'});
 add('asesor','rotativa','clientes','urg_m_cita','Agenda una cita con 2 interesados','Escribe a 2 clientes interesados y propónles un horario para ver el equipo.',M,20,{ejemplo:'Hola, ¿te gustaría venir a ver el equipo que buscabas? ¿Qué día y hora te acomodan?'});
 add('asesor','rotativa','clientes','urg_m_cables','Ofrece cables a 3 clientes','Ofrece uno de los 14 cables a 3 clientes durante la conversación o en la entrega.',T,15,{material:'cable',ejemplo:CABLE});

 add('asesor','rotativa','crecimiento','urg_m_revendedor','Comparte inventario con 2 revendedores','Envía a 2 revendedores un equipo urgente y uno de consigna para que los ofrezcan a sus clientes.',T,20,{material:'ambos'});
 add('asesor','rotativa','crecimiento','urg_m_exhibidor','Pon los equipos urgentes al frente','Acomoda en el exhibidor los equipos urgentes con su precio público y sus detalles.',T,15,{soloTienda:true,material:'lista'});
 add('asesor','rotativa','crecimiento','urg_m_pitch','Practica cómo explicar los equipos con detalles','Practica en 1 minuto cómo explicar un equipo sin señal o con estrelladura, con honestidad y ofreciendo otra opción si necesita llamadas.',T,15);
 add('asesor','rotativa','crecimiento','urg_m_disponibilidad','Revisa tus anuncios y quita lo vendido','Revisa 3 anuncios de consigna o de venta urgente. Confirma disponibilidad y retira o avisa de los que ya se vendieron.',T,15,{material:'consigna'});
 add('asesor','rotativa','crecimiento','urg_m_respuesta','Guarda la respuesta que más te ayudó a vender','Anota en Respuestas una contestación que convenció a un cliente o le resolvió una duda de precio.',C,15,{destino:'respuestas'});
 return out;
}
const NUEVAS=crear();

JM.asegurarObjetivos=function(versionRemota){
 const S=JM.S;
 if(!S||!Array.isArray(S.plantillas))return;
 if(versionRemota===1)S.objetivosV1=1;
 if(S.objetivosV1===1)return;
 const ids=new Set(NUEVAS.map(x=>x.id));
 const prev=[];
 S.plantillas.forEach(t=>{
  if(ids.has(t.id))return;
  const c=Object.assign({},t);
  if(c.grupo!=='semanal' && c.activa){c.grupo='archivo';c.activa=false;}
  prev.push(c);
 });
 // Conservar en el archivo las versiones anteriores de las misiones reutilizadas
 S.plantillas.filter(t=>ids.has(t.id)).forEach(t=>{
  if(!prev.some(x=>x.id==='antes_'+t.id))prev.push(Object.assign({},t,{id:'antes_'+t.id,grupo:'archivo',activa:false}));
 });
 S.plantillas=JSON.parse(JSON.stringify(NUEVAS)).concat(prev);
 S.objetivosV1=1;
};
JM.prioridadObjetivo=function(p,fecha,bucket,libres){
 const plan={
  '2026-12-30':{dueno:['urg_d_meta','urg_d_market'],asesor:['urg_m_instagram','urg_m_whatsapp','urg_m_revendedor']},
  '2026-12-31':{dueno:['urg_d_pagos','urg_d_estados'],asesor:['urg_m_market','urg_m_urgente','urg_m_exhibidor']}
 };
 const d=plan[fecha]; if(!d)return null;
 const ids=d[p.rol==='dueno'?'dueno':'asesor'];
 return libres.find(t=>t.bucket===bucket&&ids.includes(t.id))||null;
};

let privado=null, cargando=false;
async function cargarPrivado(){
 const p=JM.actual&&JM.actual();
 if(!p||p.rol!=='dueno'||!JM.sbRest||cargando)return;
 cargando=true;
 try{
  const r=await JM.sbRest('juego_config?select=datos&id=eq.objetivos-privados');
  if(r.ok){
   const nuevo=r.data&&r.data[0]?r.data[0].datos:null;
   const cambio=JSON.stringify(nuevo)!==JSON.stringify(privado);
   privado=nuevo;
   if(cambio&&JM.render){
     const mod=document.getElementById('modal');
     if(!mod||mod.hidden)JM.render();
   }
  }
 }catch(e){}finally{cargando=false;}
}
function verPrivado(){
 const p=JM.actual&&JM.actual();
 return p&&p.rol==='dueno'?privado:null;
}

function adapt(texto,p){
 if(!texto)return '';
 if(p&&p.rol==='asesor_externo'){
   return texto.split('\n').filter(l=>!l.includes(WA)).join('\n')
    .replace(/Coordina la entrega por WhatsApp: \S+/g,'')
    .replace(/Hola, soy de Mobstar Center\./g,'Hola.')
    .replace(/Hola, te escribo de Mobstar Center desde mi nuevo número\./g,'Hola, te escribo de nuevo.');
 }
 return texto;
}

JM.objetivoVista=function(t,pid){
 if(!t||!t.campana||!t.material)return t;
 const p=JM.persona(pid), f=JM.hoy();
 const c=Object.assign({},t);
 const u=URGENTES[urgentesDia(p,f)];
 const cs=consignaDia(p,f);
 let items=[];
 if(t.material==='urgente')items=[u];
 else if(t.material==='cable')items=[URGENTES[5]];
 else if(t.material==='consigna')items=[cs[0]];
 else if(t.material==='consigna2')items=cs;
 else if(t.material==='ambos')items=[u,cs[0]];
 else if(t.material==='lista')items=URGENTES;
 else if(t.material==='whatsapp')items=[u];
 else if(t.material==='meta'){
   const hechas=(JM.S.cumplidos||[]).filter(x=>x.personaId===pid&&x.plantillaId===t.id&&x.fecha<f).length;
   const inicio=(hechas*5)%CONSIGNA.length;
   for(let i=0;i<5;i++)items.push(CONSIGNA[(inicio+i)%CONSIGNA.length]);
 }
 const original=NUEVAS.find(x=>x.id===t.id);
 c.items=items.map(x=>Object.assign({},x,{texto:adapt(x.texto,p)}));
 if(t.material==='urgente'){
   if(t.id==='dueno_mover')c.titulo='Vende o promociona: '+u.nombre;
   c.ejemplo=adapt(u.texto,p);
 }
 if(t.material==='consigna')c.ejemplo=adapt(cs[0].texto,p);
 if(t.material==='consigna2')c.ejemplo=adapt(cs.map(x=>x.texto).join('\n\n'),p);
 if(t.material==='ambos')c.ejemplo=adapt([u.texto,cs[0].texto].join('\n\n'),p);
 if(t.material==='whatsapp'){
   c.items=[];
   c.paso+=' Si te contestan y les sirve, puedes ofrecerles: '+u.nombre+' ('+u.precio+').';
   if(u.id==='16pm'||u.id==='17e')c.paso+=' Aclara desde el primer mensaje que no tiene señal.';
 }
 if(t.material==='pagos'){
   const pr=verPrivado();
   if(pr&&pr.pagos)c.extraPrivado=pr.pagos;
 }
 if(p&&p.rol==='asesor_externo'){
   c.ejemplo=adapt(c.ejemplo,p);
   c.paso=c.paso.replace(/desde el 33 4927 5016/g,'desde tu propio WhatsApp').replace(/Invita a escribir al nuevo WhatsApp\./g,'Invita a escribirte.');
 }
 if(items.length&&t.material!=='whatsapp')c.foto=items[0].cuadrado;
 if(t.editadaCampana && original){
   if(t.titulo!==original.titulo)c.titulo=t.titulo;
   if(t.ejemplo!==original.ejemplo)c.ejemplo=t.ejemplo;
 }
 return c;
};

JM.objetivoExtra=function(t){
 let h='';
 if(t.extraPrivado)h+='<ul class="obj-lista">'+t.extraPrivado.map(x=>'<li><b>'+E(x.nombre)+'</b><span>'+E(x.detalle)+'</span></li>').join('')+'</ul>';
 if(t.items&&t.items.length){
   h+='<details class="v5-copia obj-material"><summary>'+(t.material==='meta'?'Ver equipos para subir':'Ver fotos y detalles')+'</summary><div class="obj-items">'+
   t.items.map((x,i)=>'<div class="obj-item"><b>'+E(x.nombre)+'</b><span>'+E(x.precio)+'</span>'+
    (t.material==='lista'||t.material==='meta'?'':'<img class="obj-img" src="'+E(x.cuadrado)+'" alt="'+E(x.nombre)+'" loading="lazy">')+
    '<div class="v5-acciones">'+(t.material==='lista'?'':'<a class="check" href="'+E(x.cuadrado)+'" download>Descargar publicación</a>'+(x.historia?'<a class="check" href="'+E(x.historia)+'" download>Descargar estado</a>':''))+'</div>'+
    '<details class="v5-copia"><summary>Ver anuncio</summary><div class="copiable"><div class="texto-copia">'+E(x.texto)+'</div><button class="check" data-obj-copiar="'+E(t.id)+'" data-i="'+i+'">Copiar anuncio</button></div></details></div>').join('')+
   '</div></details>';
 }
 if(t.material==='meta')h+='<div class="v5-acciones"><a class="check v5-primario" href="catalogo-meta-mobstar.csv" download>Descargar CSV para Meta</a><a class="check" href="https://business.facebook.com/" target="_blank" rel="noopener noreferrer">Abrir Meta Business Suite</a></div>';
 if(t.material==='whatsapp')h+='<div class="v5-acciones"><a class="check" href="https://web.whatsapp.com/" target="_blank" rel="noopener noreferrer">Abrir WhatsApp Web</a></div>';
 return h;
};

JM.objetivoCabecera=function(p){
 const pr=p.rol==='dueno'?verPrivado():null;
 let h='<section class="card obj-cabecera">';
 const sinConexion=JM.sync&&!JM.sync.token;
 if(!JM.S.modoReal){
   h+='<div class="obj-aviso"><b>Juega y guarda tu avance real</b><span>'+
    (sinConexion?'Entra por el panel para guardar en la nube. ':'Antes de empezar, ')+
    (sinConexion?'También puedes activar tus datos reales aquí.':'quita los datos de muestra activando tus datos reales.')+
    '</span><div class="v5-acciones">'+
    (sinConexion?'<a class="check v5-primario" href="../#juego" target="_top">Entrar por el panel</a>':'')+
    '<button class="check" data-accion="datos-reales">Empezar con mis datos reales</button></div></div>';
 }else{
   h+='<p class="obj-guardado">'+(sinConexion?'Guardado en este teléfono. <a href="../#juego" target="_top" style="color:#E9D5FF">Entra por el panel</a> para guardarlo en la nube.':'Guardado en este teléfono; se sincroniza con la nube.')+'</p>';
 }
 h+='<details class="obj-metas" '+(pr?'open':'')+'><summary>'+(p.rol==='dueno'?'Objetivo: juntar dinero para tus pagos':'Objetivo: mover equipos y generar ventas')+'</summary>';
 if(pr&&pr.pagos)h+='<ul class="obj-lista">'+pr.pagos.map(x=>'<li><b>'+E(x.nombre)+'</b><span>'+E(x.detalle)+'</span></li>').join('')+'</ul>';
 const hora=new Date().getHours();
 h+='<p>De 12:00 a 14:00 empieza por ventas y clientes. En la tarde publica contenido y al cierre registra tus ventas. '+
   (hora>=18||hora<11?'Si entras ahora, una misión corta de 10 minutos también cuenta.':'')+'</p></details></section>';
 return h;
};

// Recompensa garantizada y visible por misión
const registrar=JM.registrarPartida;
let pendiente=null;
JM.registrarMisionObjetivo=function(pid,t){
 const anterior=t&&t.trofeosMision;
 if(!anterior)return registrar(pid,'mision',t?t.titulo:'Misión');
 const cfg=JM.S.config.trofeos, base=cfg.mision;
 cfg.mision=anterior;
 try{return registrar(pid,'mision',JM.objetivoVista(t,pid).titulo);}
 finally{cfg.mision=base;}
};

document.addEventListener('click',function(e){
 const b=e.target.closest('[data-obj-copiar]');if(!b)return;
 const p=JM.actual();if(!p)return;
 const t=JM.S.plantillas.find(x=>x.id===b.dataset.objCopiar);if(!t)return;
 const v=JM.objetivoVista(t,p.id), x=v.items&&v.items[Number(b.dataset.i)];
 if(x&&navigator.clipboard)navigator.clipboard.writeText(x.texto).then(()=>JM.toast('Anuncio copiado')).catch(()=>JM.toast('No se pudo copiar; selecciona el texto'));
});
setTimeout(cargarPrivado,700);
window.addEventListener('online',cargarPrivado);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cargarPrivado();});
})(window.JM);
