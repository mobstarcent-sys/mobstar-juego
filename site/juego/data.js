/* Juego Mobstar v2 - Catálogos, configuración base y semilla de ejemplo */
window.JM = window.JM || {};
(function (JM) {
'use strict';

JM.KEY = 'juegoMobstar.v3';
JM.OLD_KEY = 'juegoMobstar.v2';
JM.TEL = '+52 33 4927 5016';

JM.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
JM.money = n => (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('es-MX');
JM.num = v => { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; };
JM.uid = p => p + '_' + Math.random().toString(36).slice(2, 9);
JM.pad = n => String(n).padStart(2, '0');
JM.iso = d => d.getFullYear() + '-' + JM.pad(d.getMonth() + 1) + '-' + JM.pad(d.getDate());
JM.hoy = () => JM.iso(new Date());
JM.parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
JM.addDias = (s, n) => { const d = JM.parseD(s); d.setDate(d.getDate() + n); return JM.iso(d); };
JM.diasEntre = (a, b) => Math.round((JM.parseD(b) - JM.parseD(a)) / 86400000);
JM.dow = s => JM.parseD(s).getDay();
JM.esHabil = s => JM.dow(s) >= 1 && JM.dow(s) <= 5;
JM.lunesDe = s => { const d = JM.dow(s); return JM.addDias(s, d === 0 ? -6 : 1 - d); };
JM.mesDe = s => s.slice(0, 7);
JM.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
JM.DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
JM.MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
JM.fechaLarga = s => { const d = JM.parseD(s); return JM.DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + JM.MESES[d.getMonth()]; };

JM.ROLES = { dueno: 'Dueño', encargado: 'Encargado', asesor: 'Asesor' };
JM.CATEGORIAS = { contenido: 'Contenido', clientes: 'Clientes', registro: 'Registro', equipo: 'Equipo', aprendizaje: 'Aprender modelos', finanzas: 'Finanzas' };
JM.FRECUENCIAS = { diaria: 'Diaria (lunes a viernes)', semanal: 'Semanal', miercoles: 'Solo miércoles' };
JM.EVIDENCIAS = { ninguna: 'Sin evidencia', palomita: 'Palomita', nota: 'Nota corta', foto: 'Foto', quiz: 'Resultado del reto' };

JM.NIVELES_PERSONA = [
  { id: 'novato', nombre: 'Novato', puntos: 0 },
  { id: 'asesor', nombre: 'Asesor', puntos: 150 },
  { id: 'pro', nombre: 'Pro', puntos: 400 },
  { id: 'lider', nombre: 'Líder', puntos: 800 }
];

/* 1. Arenas (hitos reales del negocio) */
JM.ARENAS = [
  { id: 'a1', num: 1, nombre: 'Arena Local', trofeos: 0, hito: 'Operación diaria con orden y registro', premio: { monedas: 60, gemas: 2, cofre: 'madera' } },
  { id: 'a2', num: 2, nombre: 'Gastos Cubiertos', trofeos: 150, hito: 'Cubrir los gastos del mes con utilidad', premio: { monedas: 120, gemas: 5, cofre: 'plata' } },
  { id: 'a3', num: 3, nombre: 'Colchón', trofeos: 350, hito: 'Un mes de gastos guardado aparte', premio: { monedas: 200, gemas: 8, cofre: 'oro' } },
  { id: 'a4', num: 4, nombre: 'Inventario Propio', trofeos: 650, hito: 'Fondo propio para comprar equipos', premio: { monedas: 320, gemas: 12, cofre: 'oro' } },
  { id: 'a5', num: 5, nombre: 'Red de Asesores', trofeos: 1050, hito: 'Equipo y revendedores vendiendo cada semana', premio: { monedas: 450, gemas: 18, cofre: 'magico' } },
  { id: 'a6', num: 6, nombre: 'Segunda Sucursal', trofeos: 1600, hito: 'Negocio listo para abrir otra sucursal', premio: { monedas: 700, gemas: 30, cofre: 'magico' } }
];

/* 2. Cartas coleccionables (1 por modelo de iPhone con rareza) */
JM.RAREZAS = {
  comun: { nombre: 'Común', peso: 55 },
  rara: { nombre: 'Rara', peso: 28 },
  epica: { nombre: 'Épica', peso: 13 },
  legendaria: { nombre: 'Legendaria', peso: 4 }
};
JM.MODELOS = [
  { id: 'm14', nombre: 'iPhone 14', rareza: 'comun', img: 'img/m14.jpg', camaras: '2 cámaras traseras en diagonal', pantalla: '6.1 pulgadas', rasgo: 'Notch clásico y cuerpo ligero', dato: 'Entrada accesible para clientes que buscan iPhone confiable.' },
  { id: 'm15', nombre: 'iPhone 15', rareza: 'comun', img: 'img/m15.jpg', camaras: '2 cámaras traseras en diagonal', pantalla: '6.1 pulgadas', rasgo: 'Dynamic Island y entrada USB-C', dato: 'Primer modelo base con Dynamic Island y USB-C.' },
  { id: 'm16', nombre: 'iPhone 16', rareza: 'comun', img: 'img/m16.jpg', camaras: '2 cámaras traseras en vertical', pantalla: '6.1 pulgadas', rasgo: 'Cámaras verticales y Control de Cámara', dato: 'Se distingue del 15 por sus cámaras en línea vertical.' },
  { id: 'm17', nombre: 'iPhone 17', rareza: 'comun', img: 'img/m17.jpg', camaras: '2 cámaras traseras en vertical', pantalla: '6.3 pulgadas', rasgo: 'Pantalla fluida de 120 Hz', dato: 'Modelo base de generación 17 con pantalla más fluida.' },

  { id: 'm14plus', nombre: 'iPhone 14 Plus', rareza: 'rara', img: 'img/m14plus.jpg', camaras: '2 cámaras traseras en diagonal', pantalla: '6.7 pulgadas', rasgo: 'Pantalla grande con gran batería', dato: 'Ideal para quien busca pantalla grande sin pagar versión Pro.' },
  { id: 'm16plus', nombre: 'iPhone 16 Plus', rareza: 'rara', img: 'img/m16plus.jpg', camaras: '2 cámaras traseras en vertical', pantalla: '6.7 pulgadas', rasgo: 'Cámaras verticales y pantalla grande', dato: 'Muy pedido por duración de batería y tamaño.' },
  { id: 'm17air', nombre: 'iPhone 17 Air', rareza: 'rara', img: 'img/m17air.jpg', camaras: '1 cámara trasera en barra delgada', pantalla: '6.6 pulgadas', rasgo: 'Cuerpo ultradelgado y ligero', dato: 'Se reconoce al instante por lo delgado y su barra trasera.' },

  { id: 'm14p', nombre: 'iPhone 14 Pro', rareza: 'epica', img: 'img/m14p.jpg', camaras: '3 cámaras traseras', pantalla: '6.1 pulgadas', rasgo: 'Dynamic Island y marco de acero', dato: 'Fue el primer iPhone con Dynamic Island.' },
  { id: 'm15p', nombre: 'iPhone 15 Pro', rareza: 'epica', img: 'img/m15p.jpg', camaras: '3 cámaras traseras', pantalla: '6.1 pulgadas', rasgo: 'Titanio y botón de Acción', dato: 'Trae botón de Acción en lugar del interruptor lateral.' },
  { id: 'm16p', nombre: 'iPhone 16 Pro', rareza: 'epica', img: 'img/m16p.jpg', camaras: '3 cámaras traseras', pantalla: '6.3 pulgadas', rasgo: 'Botón de Control de Cámara', dato: 'Uno de los favoritos por tamaño y potencia de cámara.' },
  { id: 'm17p', nombre: 'iPhone 17 Pro', rareza: 'epica', img: 'img/m17p.jpg', camaras: '3 cámaras traseras', pantalla: '6.3 pulgadas', rasgo: 'Barra de cámaras horizontal de lado a lado', dato: 'Muy fácil de reconocer por su módulo trasero horizontal.' },
  { id: 'm18p', nombre: 'iPhone 18 Pro', rareza: 'epica', img: 'img/m18p.jpg', camaras: '3 cámaras traseras', pantalla: '6.3 pulgadas', rasgo: 'Generación 18 Pro', dato: 'De los equipos más nuevos y buscados del catálogo.' },

  { id: 'm15pm', nombre: 'iPhone 15 Pro Max', rareza: 'legendaria', img: 'img/m15pm.jpg', camaras: '3 cámaras traseras con zoom 5x', pantalla: '6.7 pulgadas', rasgo: 'Titanio, botón de Acción y zoom 5x', dato: 'El más grande de la serie 15, muy buscado en seminuevo.' },
  { id: 'm16pm', nombre: 'iPhone 16 Pro Max', rareza: 'legendaria', img: 'img/m16pm.jpg', camaras: '3 cámaras traseras', pantalla: '6.9 pulgadas', rasgo: 'Pantalla de 6.9 y Control de Cámara', dato: 'Uno de los principales vendedores de gama alta.' },
  { id: 'm17pm', nombre: 'iPhone 17 Pro Max', rareza: 'legendaria', img: 'img/m17pm.jpg', camaras: '3 cámaras traseras', pantalla: '6.9 pulgadas', rasgo: 'Barra de cámaras horizontal en tamaño grande', dato: 'El rey de la generación 17 en ventas.' },
  { id: 'm18pm', nombre: 'iPhone 18 Pro Max', rareza: 'legendaria', img: 'img/m18pm.jpg', camaras: '3 cámaras traseras', pantalla: '6.9 pulgadas', rasgo: 'Tope de gama generación 18', dato: 'La carta legendaria más alta del catálogo.' }
];
JM.modeloPorId = id => JM.MODELOS.find(m => m.id === id) || JM.MODELOS[0];
JM.COPIAS_NIVEL = [0, 1, 3, 6, 12, 20, 35]; // copias acumuladas para niveles 1..7

/* 3. Cofres */
JM.COFRES = {
  madera: { id: 'madera', nombre: 'Cofre de Madera', clase: 'r-madera', monedas: [20, 45], gemas: [0, 1], probGema: 0.25, cartas: 1, pesos: { comun: 72, rara: 22, epica: 5, legendaria: 1 } },
  plata:  { id: 'plata',  nombre: 'Cofre de Plata',  clase: 'r-plata',  monedas: [50, 95], gemas: [1, 2], probGema: 0.55, cartas: 2, pesos: { comun: 50, rara: 33, epica: 14, legendaria: 3 } },
  oro:    { id: 'oro',    nombre: 'Cofre de Oro',    clase: 'r-oro',    monedas: [110, 190], gemas: [2, 4], probGema: 0.85, cartas: 3, pesos: { comun: 28, rara: 40, epica: 24, legendaria: 8 } },
  magico: { id: 'magico', nombre: 'Cofre Mágico',    clase: 'r-magico', monedas: [180, 320], gemas: [5, 10], probGema: 1.0,  cartas: 4, pesos: { comun: 10, rara: 30, epica: 40, legendaria: 20 } },
  clan:   { id: 'clan',   nombre: 'Cofre de Clan',   clase: 'r-clan',   monedas: [240, 400], gemas: [6, 12], probGema: 1.0,  cartas: 4, pesos: { comun: 10, rara: 28, epica: 40, legendaria: 22 } }
};

/* 4. Pase de temporada (30 niveles gratuitos mensuales) */
JM.PASE_TIERS = Array.from({ length: 30 }, (_, i) => {
  const n = i + 1;
  let premio;
  if (n === 30) premio = { tipo: 'cofre', cofre: 'magico', texto: 'Cofre Mágico + 10 gemas', gemas: 10 };
  else if (n % 10 === 0) premio = { tipo: 'cofre', cofre: 'oro', texto: 'Cofre de Oro' };
  else if (n % 5 === 0) premio = { tipo: 'cofre', cofre: 'plata', texto: 'Cofre de Plata' };
  else if (n % 3 === 0) premio = { tipo: 'gemas', cantidad: 2 + Math.floor(n / 6), texto: (2 + Math.floor(n / 6)) + ' gemas' };
  else premio = { tipo: 'monedas', cantidad: 25 + n * 5, texto: (25 + n * 5) + ' monedas Mobstar' };
  return { nivel: n, xpReq: n * 60, premio };
});

/* 5. Logros e insignias */
JM.LOGROS = [
  { id: 'primera_venta', nombre: 'Primera venta del día', desc: 'Registra tu primera venta del día', gemas: 3, monedas: 40 },
  { id: 'racha_7', nombre: 'Racha de 7 días', desc: 'Mantén 7 días hábiles seguidos cumpliendo', gemas: 8, monedas: 120 },
  { id: 'seg_10', nombre: '10 seguimientos', desc: 'Completa 10 seguimientos a clientes', gemas: 5, monedas: 90 },
  { id: 'primera_resena', nombre: 'Primera reseña en Google', desc: 'Consigue tu primera reseña real de cliente', gemas: 6, monedas: 100 },
  { id: 'maestro_modelos', nombre: 'Maestro de modelos', desc: 'Pasa 3 retos de modelos o sube 3 cartas a nivel 2', gemas: 6, monedas: 100 },
  { id: 'combo_pro', nombre: 'Caza-combos', desc: 'Logra 3 ventas con accesorio agregado', gemas: 5, monedas: 90 }
];

/* 6. Retos de contenido */
JM.RETOS_CONTENIDO = [
  { id: 'idea', nombre: 'Idea del día', desc: 'Inventa una idea nueva para una historia o reel usando un equipo disponible.', pasos: ['Elige un equipo disponible del día.', 'Piensa qué le importa al cliente: batería, cámara, precio o garantía.', 'Escribe la idea en una línea y graba 10 a 15 segundos.'], foto: 'img/real-17p.jpg' },
  { id: 'viral', nombre: 'Recrear un reel viral', desc: 'Busca un reel de celulares con muchas vistas y recrea la idea con tu estilo y tus equipos.', pasos: ['Guarda un reel que te haya gustado.', 'Copia la estructura, no el contenido exacto.', 'Grábalo en el local con un equipo real.'], foto: 'img/real-17pm.jpg' },
  { id: 'testimonio', nombre: 'Testimonio de cliente', desc: 'Pide a un cliente contento que diga en pocas palabras cómo le fue con su compra.', pasos: ['Pide permiso antes de grabar.', 'Pregunta: ¿qué te gustó de tu equipo y de la atención?', 'Graba de 10 a 20 segundos, vertical.'], foto: 'img/real-16plus.jpg' },
  { id: 'antesdespues', nombre: 'Antes y después de revisión', desc: 'Muestra cómo llega un equipo y cómo queda después de revisarlo y limpiarlo.', pasos: ['Toma foto o video del equipo al recibirlo.', 'Graba la revisión: batería, cámaras, pantalla y señal.', 'Muestra el equipo listo para entregar.'], foto: 'img/real-17.jpg' }
];

/* 7. Plantillas de misiones (1 paso, con ejemplo para copiar, sin emojis, sin nombres de Apple en accesorios) */
JM.plantillasBase = function () {
  return [
    // Dueño: 3 misiones diarias al mediodía
    { id: 'dueno_registro', titulo: 'Anota las ventas y gastos de hoy', categoria: 'finanzas', puntos: 15, accion: 'venta', frecuencia: 'diaria', evidencia: 'palomita', dificultad: 1, nivelMin: 'novato', roles: ['dueno'], foto: 'img/m17pm.jpg', activa: true, orden: 1,
      paso: 'Entra a Finanzas y anota cada venta (precio base, precio final y costo) y cada gasto.', ejemplo: '' },
    { id: 'dueno_mover', titulo: 'Mueve un equipo que lleva días sin venderse', categoria: 'contenido', puntos: 20, accion: 'historia', frecuencia: 'diaria', evidencia: 'palomita', dificultad: 2, nivelMin: 'novato', roles: ['dueno'], foto: 'img/real-16plus.jpg', activa: true, orden: 2,
      paso: 'Elige el equipo con más días sin venderse, súbelo a historias con su precio y ofrécelo en combo.',
      ejemplo: 'iPhone seminuevos en Guadalajara, revisados y con garantía\n\nDisponible hoy: [modelo] [capacidad] [color]\nCompañía: [Libre o AT&T]\nBatería: [__]%\nPrecio: $[____]\n\nLlévatelo en combo con funda y mica protectora.\nWhatsApp: +52 33 4927 5016' },
    { id: 'dueno_numeros', titulo: 'Revisa tu cochinito y los canjes del equipo', categoria: 'finanzas', puntos: 10, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'palomita', dificultad: 1, nivelMin: 'novato', roles: ['dueno'], foto: 'img/m18p.jpg', activa: true, orden: 3,
      paso: 'Mira cuánto avanzó el cochinito hoy, revisa equipos parados y aprueba canjes pendientes.', ejemplo: '' },

    // Mario y encargados: 1 paso, con foto y ejemplo para copiar
    { id: 'hist_wa', titulo: 'Sube historias de WhatsApp con los equipos disponibles', categoria: 'contenido', puntos: 15, accion: 'historia', frecuencia: 'diaria', evidencia: 'foto', dificultad: 1, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/real-17pm.jpg', activa: true,
      paso: 'Toma una foto con buena luz de un equipo disponible y súbela a tus estados de WhatsApp con el texto de ejemplo.',
      ejemplo: 'iPhone seminuevos en Guadalajara, revisados y con garantía\n\n[modelo] [capacidad] [color]\nCompañía: [Libre o AT&T]\nBatería: [__]%\nPrecio: $[____]\n\nEntrega en el local o en plaza comercial.\nWhatsApp: +52 33 4927 5016' },
    { id: 'hist_ig', titulo: 'Publica una historia en Instagram', categoria: 'contenido', puntos: 15, accion: 'historia', frecuencia: 'diaria', evidencia: 'foto', dificultad: 1, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/real-17p.jpg', activa: true,
      paso: 'Publica una historia vertical de un equipo o una entrega con el texto de ejemplo.',
      ejemplo: 'Disponible hoy en Mobstar Center\n[modelo] [capacidad]\nBatería [__]% · Revisado y con garantía\nMándanos mensaje para apartarlo: +52 33 4927 5016' },
    { id: 'seg_24h', titulo: 'Seguimiento a las 24 horas', categoria: 'clientes', puntos: 20, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'nota', dificultad: 1, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/real-16plus.jpg', activa: true,
      paso: 'Escribe a quien preguntó el precio ayer y ya no contestó, copiando este mensaje.',
      ejemplo: 'Hola, ¿qué tal? Te escribo de Mobstar Center por el [modelo] que preguntaste. Sigue disponible, revisado y con garantía. ¿Te gustaría apartarlo o venir a verlo? Con gusto te mando fotos y detalles.' },
    { id: 'registro', titulo: 'Anota las ventas y apartados del día', categoria: 'registro', puntos: 15, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'nota', dificultad: 1, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/real-17.jpg', activa: true,
      paso: 'Anota cada venta y apartado del día con modelo, precio final, forma de pago y fecha.', ejemplo: '' },
    { id: 'quiz', titulo: 'Haz el reto de modelos', categoria: 'aprendizaje', puntos: 15, accion: 'quiz', frecuencia: 'diaria', evidencia: 'quiz', dificultad: 1, nivelMin: 'novato', roles: ['asesor', 'encargado', 'dueno'], foto: 'img/m16pm.jpg', activa: true,
      paso: 'Contesta las 5 preguntas del reto en la pestaña Cartas para subir de nivel tus modelos.', ejemplo: '' },
    { id: 'creatividad', titulo: 'Haz el reto de creatividad del día', categoria: 'contenido', puntos: 15, accion: 'historia', frecuencia: 'diaria', evidencia: 'nota', dificultad: 2, nivelMin: 'novato', roles: ['asesor', 'encargado', 'dueno'], foto: 'img/real-17e.jpg', activa: true,
      paso: 'Haz el reto del día con un equipo real y guarda tu idea.', ejemplo: '' },

    // Cuando se presente (suman trofeos y puntos, no rompen la racha)
    { id: 'descuento', opcional: true, titulo: 'Si piden descuento, ofrece un combo', categoria: 'clientes', puntos: 20, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'nota', dificultad: 2, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/real-17.jpg', activa: true,
      paso: 'Cuando alguien pida descuento, no bajes el precio: ofrece un accesorio compatible o combo con este mensaje.',
      ejemplo: 'Gracias por tu interés. El precio ya es el mejor que podemos dar por este equipo. Lo que sí puedo hacer es armarte un combo: te agrego funda, mica y cargador magnético compatible con iPhone por $[____] más. ¿Te lo preparo?' },
    { id: 'cita', opcional: true, titulo: 'Recuerda las citas (1 día y 1 hora antes)', categoria: 'clientes', puntos: 15, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'nota', dificultad: 1, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/real-17e.jpg', activa: true,
      paso: 'Manda el recordatorio un día antes y otra vez 1 hora antes de cada cita.',
      ejemplo: 'Un día antes:\nHola, te recuerdo tu cita mañana a las [hora] en Mobstar Center para ver tu [modelo]. ¿Me confirmas que sí puedes?\n\n1 hora antes:\nHola, te esperamos en 1 hora en Mobstar Center. Ya tenemos tu [modelo] listo para que lo revises.' },
    { id: 'encargo', opcional: true, titulo: 'Si no hay el modelo, ofrece un encargo', categoria: 'clientes', puntos: 25, accion: 'encargo', frecuencia: 'diaria', evidencia: 'nota', dificultad: 2, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/m17p.jpg', activa: true,
      paso: 'Si piden un modelo que no está en existencia, ofrece encargarlo con anticipo de $1,000.',
      ejemplo: 'Ese modelo no lo tenemos ahorita para entrega inmediata, pero te lo conseguimos por encargo. Se aparta con un anticipo de $1,000 y llega en 1 a 3 días o en 3 a 5 días, según disponibilidad. ¿Te lo encargo?' },
    { id: 'postventa', opcional: true, titulo: 'Seguimiento a la semana (reseña en Google)', categoria: 'clientes', puntos: 25, accion: 'resena', frecuencia: 'diaria', evidencia: 'nota', dificultad: 1, nivelMin: 'novato', roles: ['asesor', 'encargado'], foto: 'img/real-17pm.jpg', activa: true,
      paso: 'Escribe a quien compró hace una semana, pide una reseña en Google y una recomendación.',
      ejemplo: 'Hola, ¿qué tal? Te escribimos de Mobstar Center para saber cómo te ha ido con tu equipo. Si todo está bien, ¿nos apoyarías con una reseña en Google? Nos ayuda mucho. Y si conoces a alguien que busque iPhone, con gusto lo atendemos. Gracias por tu confianza.' },

    // Semanales y desbloqueables por nivel (camino a encargado)
    { id: 'reclutar', titulo: 'Invita a un revendedor nuevo al grupo', categoria: 'equipo', puntos: 25, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'nota', dificultad: 3, nivelMin: 'asesor', roles: ['asesor', 'encargado'], foto: 'img/m17p.jpg', activa: true,
      paso: 'Manda la invitación al grupo de asesores a una persona nueva.',
      ejemplo: 'Hola, ¿qué tal? En Mobstar Center estamos sumando revendedores. Te pasamos equipos con precio de asesor y tú decides tu precio de venta y te quedas con la diferencia. Si te interesa, te agrego al grupo de asesores.' },
    { id: 'reel', titulo: 'Publica un reel de una entrega', categoria: 'contenido', puntos: 30, accion: 'reel', frecuencia: 'semanal', evidencia: 'foto', dificultad: 3, nivelMin: 'asesor', roles: ['asesor', 'encargado', 'dueno'], foto: 'img/real-17pm.jpg', activa: true,
      paso: 'Publica en Instagram y TikTok un reel de una entrega real. Meta: 3 reels por semana entre los dos.',
      ejemplo: 'Entrega de hoy en Mobstar Center. Equipos revisados y con garantía en Guadalajara.' },
    { id: 'grabacion', titulo: 'Graba el material de la semana (miércoles)', categoria: 'contenido', puntos: 35, accion: 'reel', frecuencia: 'miercoles', evidencia: 'foto', dificultad: 2, nivelMin: 'novato', roles: ['asesor', 'encargado', 'dueno'], foto: 'img/real-16plus.jpg', activa: true,
      paso: 'Graba en una hora clips verticales de equipos, entregas y unboxing para toda la semana.', ejemplo: '' },
    { id: 'resp_pro', titulo: 'Revisa los apartados y seguimientos del día', categoria: 'equipo', puntos: 25, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'nota', dificultad: 3, nivelMin: 'pro', roles: ['asesor', 'encargado'], foto: 'img/m16pm.jpg', activa: true,
      paso: 'Revisa que todos los apartados tengan fecha y que ningún seguimiento se haya quedado sin hacer.', ejemplo: '' },
    { id: 'resp_lider', titulo: 'Abre y cierra el día del local', categoria: 'equipo', puntos: 35, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'nota', dificultad: 4, nivelMin: 'lider', roles: ['asesor', 'encargado'], foto: 'img/m18pm.jpg', activa: true,
      paso: 'Al abrir, revisa equipos disponibles e historias; al cerrar, confirma que ventas y apartados estén anotados.', ejemplo: '' },
    { id: 'lider_semana', titulo: 'Propón una mejora para el equipo', categoria: 'equipo', puntos: 35, accion: 'seguimiento', frecuencia: 'semanal', evidencia: 'nota', dificultad: 4, nivelMin: 'lider', roles: ['asesor', 'encargado'], foto: 'img/m18p.jpg', activa: true,
      paso: 'Escribe una mejora concreta para vender más o atender mejor y compártela con el dueño.', ejemplo: '' }
  ];
};

/* 8. Premios reales de la tienda (accesorios siempre con nombre genérico) */
JM.premiosBase = function () {
  return [
    { id: 'pr_comida', nombre: 'Comida pagada en el local', desc: 'Una comida del día pagada por Mobstar Center', monedas: 180, costoPesos: 180, requiereFondo: true, activo: true, ejemplo: true },
    { id: 'pr_accesorio', nombre: 'Audífonos inalámbricos tipo Pro', desc: 'Accesorio genérico compatible de regalo', monedas: 320, costoPesos: 280, requiereFondo: true, activo: true, ejemplo: true },
    { id: 'pr_bono300', nombre: 'Bono en efectivo de $300', desc: 'Transferencia o efectivo al aprobar el dueño', monedas: 450, costoPesos: 300, requiereFondo: true, activo: true, ejemplo: true },
    { id: 'pr_bono500', nombre: 'Bono en efectivo de $500', desc: 'Premio grande cuando el fondo de utilidad lo cubra', monedas: 750, costoPesos: 500, requiereFondo: true, activo: true, ejemplo: true },
    { id: 'pr_libre', nombre: 'Medio día libre con goce de sueldo', desc: 'Se coordina con el dueño en día tranquilo', monedas: 400, costoPesos: 0, requiereFondo: false, activo: true, ejemplo: true }
  ];
};

JM.configBase = function () {
  return {
    gastosFijos: [
      { id: 'renta', nombre: 'Renta del local', monto: 0 },
      { id: 'sueldo_asesor', nombre: 'Sueldo base de Mario (cada jueves)', monto: 1500, frecuencia: 'semanal', diaSemana: 4 },
      { id: 'shopify', nombre: 'Shopify y apps', monto: 0 },
      { id: 'celular', nombre: 'Plan de celular', monto: 0 },
      { id: 'transporte', nombre: 'Transporte y gasolina', monto: 0 },
      { id: 'comida', nombre: 'Comida en el local', monto: 0 }
    ],
    sueldoDueno: 0,
    gananciaPromedio: 750,
    ventasMes: 12,
    gananciaAccesorioTipica: 200,
    metaInventario: 50000,
    metaLocal: 150000,
    alertaGananciaBaja: 500,
    diasAlertaEquipo: 5,
    castigoRacha: 10,
    pctFondoPremios: 10, // % de utilidad POR ENCIMA de gastos fijos
    metaClanVentas: 10,  // ventas semanales del equipo para abrir Cofre de Clan
    bonos: { accesorio: 50, encargo: 100, seguimiento: 50, esEjemplo: true },
    trofeos: {
      venta: 25,
      ventaAccesorio: 40,
      encargo: 35,
      seguimiento: 10,
      historia: 8,
      reel: 20,
      resena: 30,
      quiz: 15
    },
    tiemposCofreMin: { madera: 0.25, plata: 1, oro: 3, magico: 5, clan: 0.1 }, // minutos (cortos para probar; editables)
    sonido: true,
    nivelesPersona: JSON.parse(JSON.stringify(JM.NIVELES_PERSONA)),
    metasLargo: [
      { id: 'sucursal2', nombre: 'Segunda sucursal', avance: 0 },
      { id: 'empleados', nombre: '2 o más empleados', avance: 0 },
      { id: 'revendedores', nombre: 'Una red grande de revendedores', avance: 0 },
      { id: 'clothes', nombre: 'Mobstar Clothes vendiendo', avance: 0 }
    ]
  };
};

JM.equiposEjemplo = function () {
  const h = JM.hoy();
  return [
    { id: 'eq_ej1', modelo: 'iPhone 17 Pro Max 256 GB Naranja', fechaEntrada: JM.addDias(h, -19), foto: 'img/real-17pm.jpg', estatus: 'disponible', ejemplo: true },
    { id: 'eq_ej2', modelo: 'iPhone 16 Plus 128 GB Azul', fechaEntrada: JM.addDias(h, -19), foto: 'img/real-16plus.jpg', estatus: 'disponible', ejemplo: true },
    { id: 'eq_ej3', modelo: 'iPhone 17 256 GB Lila', fechaEntrada: JM.addDias(h, -19), foto: 'img/real-17.jpg', estatus: 'disponible', ejemplo: true },
    { id: 'eq_ej4', modelo: 'iPhone 17e 256 GB Rosa', fechaEntrada: JM.addDias(h, -3), foto: 'img/real-17e.jpg', estatus: 'disponible', ejemplo: true },
    { id: 'eq_ej5', modelo: 'iPhone 17 Pro 256 GB Blanco', fechaEntrada: JM.addDias(h, -2), foto: 'img/real-17p.jpg', estatus: 'disponible', ejemplo: true }
  ];
};

JM.perfilJuegoVacio = function () {
  return {
    trofeos: 0, monedas: 0, gemas: 0, xp: 0,
    cofres: [null, null, null, null],
    cartas: {}, // { m17p: { copias: 2, nivel: 1 } }
    arenasReclamadas: [],
    paseReclamado: [],
    logros: [],
    loginRacha: 0,
    ultimoLogin: null,
    clanReclamadoSemana: null
  };
};

JM.semilla = function () {
  const h = JM.hoy();
  const mes = JM.mesDe(h);
  const lunes = JM.lunesDe(h);
  const st = {
    version: 3,
    prngSeed: 20261230,
    ejemploActivo: true,
    sucursales: [{ id: 'suc_centro', nombre: 'Mobstar Center', ciudad: 'Guadalajara', activa: true }],
    equipo: [
      { id: 'per_dueno', nombre: 'Mobstar', rol: 'dueno', sucursalId: 'suc_centro', activo: true, ajustePuntos: 0 },
      { id: 'per_asesor', nombre: 'Mario', rol: 'asesor', sucursalId: 'suc_centro', activo: true, ajustePuntos: 0 }
    ],
    plantillas: JM.plantillasBase(),
    premios: JM.premiosBase(),
    canjes: [],
    cumplidos: [],
    ventas: [],
    gastos: [],
    movimientos: [],
    apartados: [],
    equipos: JM.equiposEjemplo(),
    retos: [],
    penalizaciones: [],
    partidas: [], // log de acciones con trofeos
    feed: [],     // actividad del clan
    juego: {
      per_dueno: JM.perfilJuegoVacio(),
      per_asesor: JM.perfilJuegoVacio()
    },
    config: JM.configBase()
  };

  // Ventas de ejemplo del mes (con precio base y ganancia de Mario)
  const diasMes = [];
  for (let i = 1; i < JM.parseD(h).getDate(); i++) diasMes.push(mes + '-' + JM.pad(i));
  const habiles = diasMes.filter(JM.esHabil);
  const pick = k => habiles.length ? habiles[Math.min(habiles.length - 1, Math.floor(k * habiles.length))] : JM.addDias(h, -1);
  const V = [
    [0.05, 'iPhone 16 Pro', 'm16p', 12800, 12500, 11800, true, 250, 'Transferencia', 'per_asesor', 'venta', true],
    [0.18, 'iPhone 15 Plus', 'm15', 7000, 7000, 7200, false, 0, 'Efectivo', 'per_asesor', 'venta', false],
    [0.30, 'iPhone 17 Pro', 'm17p', 18500, 18500, 17600, true, 300, 'Tarjeta', 'per_dueno', 'venta', false],
    [0.42, 'iPhone 14 Pro', 'm14p', 8200, 7800, 7400, false, 0, 'Transferencia', 'per_asesor', 'venta', true],
    [0.55, 'iPhone 17', 'm17', 12200, 11900, 11500, false, 0, 'Efectivo', 'per_asesor', 'venta', false],
    [0.66, 'iPhone 15 Pro Max', 'm15pm', 10500, 10150, 9600, true, 200, 'Transferencia', 'per_asesor', 'encargo', false],
    [0.78, 'iPhone 16 Plus', 'm16plus', 11900, 11900, 11100, false, 0, 'Tarjeta', 'per_dueno', 'venta', false],
    [0.90, 'iPhone 17 Pro Max', 'm17pm', 20800, 20350, 19600, true, 350, 'Transferencia', 'per_asesor', 'venta', true]
  ];
  V.forEach((v, i) => st.ventas.push({
    id: 'v_ej' + i, fecha: pick(v[0]), modelo: v[1], modeloId: v[2], precio: v[3], precioBase: v[4], costo: v[5],
    accesorio: v[6], gananciaAccesorio: v[7], pago: v[8], vendedorId: v[9], tipo: v[10], seguimiento: v[11],
    sucursalId: 'suc_centro', ejemplo: true
  }));
  [
    [JM.addDias(lunes, -4), 'iPhone 16 Pro Max', 'm16pm', 15900, 15500, 14700, true, 250, 'Transferencia', 'per_asesor', 'venta', true],
    [JM.addDias(lunes, -3), 'iPhone 15', 'm15', 9400, 9100, 8600, false, 0, 'Efectivo', 'per_asesor', 'venta', false],
    [lunes, 'iPhone 17 Pro', 'm17p', 18200, 17850, 17100, true, 300, 'Transferencia', 'per_asesor', 'venta', true],
    [JM.addDias(lunes, 1), 'iPhone 14 Plus', 'm14plus', 7300, 7300, 6800, false, 0, 'Efectivo', 'per_dueno', 'venta', false]
  ].forEach((v, i) => {
    if (v[0] <= h && v[0].slice(0, 7) === mes) st.ventas.push({
      id: 'v_ejs' + i, fecha: v[0], modelo: v[1], modeloId: v[2], precio: v[3], precioBase: v[4], costo: v[5],
      accesorio: v[6], gananciaAccesorio: v[7], pago: v[8], vendedorId: v[9], tipo: v[10], seguimiento: v[11],
      sucursalId: 'suc_centro', ejemplo: true
    });
  });

  st.gastos.push({ id: 'g_ej1', fecha: pick(0.25), concepto: 'Gasolina', categoria: 'Transporte', monto: 450, sucursalId: 'suc_centro', ejemplo: true });
  st.gastos.push({ id: 'g_ej2', fecha: pick(0.6), concepto: 'Bolsas y etiquetas', categoria: 'Otros', monto: 180, sucursalId: 'suc_centro', ejemplo: true });
  st.apartados.push({ id: 'ap_ej1', fecha: JM.addDias(h, -2), modelo: 'iPhone 16 Pro', cliente: 'Cliente de ejemplo', anticipo: 1000, vence: JM.addDias(h, 5), personaId: 'per_asesor', estatus: 'apartado', ejemplo: true });

  // Partidas, cumplidos y cofres de ejemplo para probar todo de inmediato
  const dPrev = [];
  for (let d = JM.addDias(lunes, -7); d < h; d = JM.addDias(d, 1)) if (JM.esHabil(d)) dPrev.push(d);
  const mIds = ['hist_wa', 'hist_ig', 'seg_24h', 'registro', 'quiz'];
  dPrev.forEach((d, idx) => {
    mIds.forEach((mid, j) => {
      if (idx === 1 && j === 2) return;
      const pl = st.plantillas.find(x => x.id === mid);
      st.cumplidos.push({ id: JM.uid('c'), plantillaId: mid, personaId: 'per_asesor', fecha: d, puntos: pl.puntos, evidencia: '', ejemplo: true });
      st.partidas.push({ id: JM.uid('p'), personaId: 'per_asesor', fecha: d, tipo: pl.accion, trofeos: st.config.trofeos[pl.accion] || 10, xp: pl.puntos * 2, detalle: pl.titulo, ejemplo: true });
    });
    if (idx % 2 === 0) {
      st.cumplidos.push({ id: JM.uid('c'), plantillaId: 'dueno_registro', personaId: 'per_dueno', fecha: d, puntos: 15, evidencia: '', ejemplo: true });
      st.partidas.push({ id: JM.uid('p'), personaId: 'per_dueno', fecha: d, tipo: 'venta', trofeos: 25, xp: 40, detalle: 'Registro diario', ejemplo: true });
    }
  });

  // Estado de juego de ejemplo: Dueño (Arena 2) y Mario (Arena 2) con cofres listos para abrir
  const now = Date.now();
  st.juego.per_dueno = {
    trofeos: 235, monedas: 280, gemas: 9, xp: 340,
    cofres: [
      { id: 'cf_d1', tipo: 'oro', estado: 'listo', desbloqueaEn: 0, ejemplo: true },
      { id: 'cf_d2', tipo: 'plata', estado: 'abriendo', desbloqueaEn: now + 45000, ejemplo: true },
      { id: 'cf_d3', tipo: 'madera', estado: 'bloqueado', desbloqueaEn: 0, ejemplo: true },
      null
    ],
    cartas: {
      m17pm: { copias: 3, nivel: 2 }, m17p: { copias: 4, nivel: 2 }, m16pm: { copias: 2, nivel: 1 },
      m16p: { copias: 5, nivel: 2 }, m16plus: { copias: 2, nivel: 1 }, m15: { copias: 4, nivel: 2 },
      m14p: { copias: 2, nivel: 1 }, m17: { copias: 2, nivel: 1 }
    },
    arenasReclamadas: ['a1'], paseReclamado: [1, 2], logros: ['primera_venta', 'combo_pro'],
    loginRacha: 3, ultimoLogin: JM.addDias(h, -1), clanReclamadoSemana: null
  };
  st.juego.per_asesor = {
    trofeos: 310, monedas: 340, gemas: 11, xp: 430,
    cofres: [
      { id: 'cf_m1', tipo: 'magico', estado: 'listo', desbloqueaEn: 0, ejemplo: true },
      { id: 'cf_m2', tipo: 'plata', estado: 'listo', desbloqueaEn: 0, ejemplo: true },
      { id: 'cf_m3', tipo: 'madera', estado: 'bloqueado', desbloqueaEn: 0, ejemplo: true },
      null
    ],
    cartas: {
      m17pm: { copias: 2, nivel: 1 }, m17p: { copias: 5, nivel: 2 }, m16p: { copias: 4, nivel: 2 },
      m15pm: { copias: 1, nivel: 1 }, m15: { copias: 3, nivel: 2 }, m14p: { copias: 2, nivel: 1 },
      m17: { copias: 3, nivel: 2 }, m17air: { copias: 1, nivel: 1 }
    },
    arenasReclamadas: ['a1'], paseReclamado: [1, 2, 3], logros: ['primera_venta', 'seg_10', 'combo_pro'],
    loginRacha: 4, ultimoLogin: JM.addDias(h, -1), clanReclamadoSemana: null
  };

  st.feed = [
    { id: 'f1', fecha: h, texto: 'Mario cerró venta de iPhone 17 Pro con accesorio (+40 trofeos)', personaId: 'per_asesor', ejemplo: true },
    { id: 'f2', fecha: JM.addDias(h, -1), texto: 'Mobstar desbloqueó Arena 2 · Gastos Cubiertos', personaId: 'per_dueno', ejemplo: true },
    { id: 'f3', fecha: JM.addDias(h, -1), texto: 'Mario subió su carta iPhone 16 Pro a Nivel 2', personaId: 'per_asesor', ejemplo: true },
    { id: 'f4', fecha: JM.addDias(h, -2), texto: 'Mario logró seguimiento convertido en venta', personaId: 'per_asesor', ejemplo: true }
  ];

  st.canjes = [
    { id: 'cj_ej1', fecha: JM.addDias(h, -1), personaId: 'per_asesor', premioId: 'pr_libre', premioNombre: 'Medio día libre con goce de sueldo', monedas: 400, costoPesos: 0, requiereFondo: false, estatus: 'pendiente', ejemplo: true }
  ];

  return st;
};
})(window.JM);
