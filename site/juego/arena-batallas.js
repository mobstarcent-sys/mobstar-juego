/* Arena Clash Royale adaptada a negocios + Banco de 100+ batallas reales - Mobstar Center */
window.JM = window.JM || {};
(function (JM) {
'use strict';

/* ---------- 1. Inventario real base (18 productos sincronizados con Supabase) ---------- */
const INVENTARIO_REAL = [
  { id: 'inv20261230-u17pm', nombre: 'iPhone 17 Pro Max 2 TB Naranja', modelo: 'iPhone 17 Pro Max', capacidad: '2 TB', color: 'Naranja', precio: 19000, stock: 1, categoria: 'celulares', consigna: false, compania: 'Liberado', bateria: null, garantia: '90 días en funcionamiento (sin garantía en señal por liberación)', img: 'img/campana/u-17pm-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-u16pm', nombre: 'iPhone 16 Pro Max 256 GB Titanio del desierto', modelo: 'iPhone 16 Pro Max', capacidad: '256 GB', color: 'Titanio del desierto', precio: 8500, stock: 1, categoria: 'celulares', consigna: false, compania: 'Sin señal (solo wifi)', bateria: null, garantia: 'Sin garantía de señal; entrega con nota firmada', img: 'img/campana/u-16pm-cuadrado.jpg', metaSeguro: false },
  { id: 'inv20261230-u17e', nombre: 'iPhone 17e 256 GB Negro', modelo: 'iPhone 17e', capacidad: '256 GB', color: 'Negro', precio: 5500, stock: 1, categoria: 'celulares', consigna: false, compania: 'Sin señal (solo wifi)', bateria: null, garantia: 'Sin garantía de señal; entrega con nota firmada', img: 'img/campana/u-17e-cuadrado.jpg', metaSeguro: false },
  { id: 'inv20261230-uair', nombre: 'iPhone 17 Air 256 GB Blanco AT&T', modelo: 'iPhone Air', capacidad: '256 GB', color: 'Blanco', precio: 12900, stock: 1, categoria: 'celulares', consigna: false, compania: 'AT&T eSIM', bateria: null, garantia: '90 días (estrelladura ligera en tapa trasera no cubierta)', img: 'img/campana/c15-cuadrado.jpg', metaSeguro: false },
  { id: 'inv20261230-uwatch', nombre: 'Apple Watch Ultra 2', modelo: 'Apple Watch Ultra 2', capacidad: '', color: 'Titanio / correa azul marino', precio: 7900, stock: 1, categoria: 'relojes', consigna: false, compania: '', bateria: 99, garantia: '90 días', img: 'img/campana/u-watch-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-ucable', nombre: 'Cable USB-C trenzado 2 m 240 W original', modelo: 'Cable USB-C trenzado 2 m', capacidad: '', color: 'Blanco', precio: 450, promo: '2 por $850', stock: 14, categoria: 'cables', consigna: false, compania: '', bateria: null, garantia: '1 año', img: 'img/campana/u-cable-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-uugreen', nombre: 'Cargador Ugreen USB-C 30 W', modelo: 'Cargador Ugreen 30 W', capacidad: '', color: 'Negro', precio: 150, stock: 1, categoria: 'cargadores', consigna: false, compania: '', bateria: null, garantia: '30 días', img: 'img/campana/u-ugreen-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c10', nombre: 'iPhone 14 Pro Max 128 GB Negro', modelo: 'iPhone 14 Pro Max', capacidad: '128 GB', color: 'Negro', precio: 9700, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 100, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c10-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c11', nombre: 'iPhone 16 Plus 128 GB Negro', modelo: 'iPhone 16 Plus', capacidad: '128 GB', color: 'Negro', precio: 11900, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 100, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c11-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c12', nombre: 'iPhone 16 128 GB Negro', modelo: 'iPhone 16', capacidad: '128 GB', color: 'Negro', precio: 11200, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 99, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c12-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c13', nombre: 'iPhone 17 256 GB Lila', modelo: 'iPhone 17', capacidad: '256 GB', color: 'Lila', precio: 14600, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 94, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c13-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c14', nombre: 'iPhone 15 Plus 128 GB Azul', modelo: 'iPhone 15 Plus', capacidad: '128 GB', color: 'Azul', precio: 8700, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 86, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c14-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c15', nombre: 'iPhone Air 256 GB Blanco', modelo: 'iPhone Air', capacidad: '256 GB', color: 'Blanco', precio: 14600, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 100, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c15-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c16', nombre: 'iPhone 15 Pro 128 GB Azul', modelo: 'iPhone 15 Pro', capacidad: '128 GB', color: 'Azul', precio: 10400, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 98, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c16-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c17', nombre: 'iPhone 15 Plus 128 GB Rosa', modelo: 'iPhone 15 Plus', capacidad: '128 GB', color: 'Rosa', precio: 8700, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 100, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c17-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c18', nombre: 'iPhone 15 128 GB Negro', modelo: 'iPhone 15', capacidad: '128 GB', color: 'Negro', precio: 8200, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 99, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c18-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c19', nombre: 'iPhone 14 128 GB Negro', modelo: 'iPhone 14', capacidad: '128 GB', color: 'Negro', precio: 6300, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 85, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c19-cuadrado.jpg', metaSeguro: true },
  { id: 'inv20261230-c20', nombre: 'iPhone 16 Pro Max 256 GB Blanco', modelo: 'iPhone 16 Pro Max', capacidad: '256 GB', color: 'Blanco', precio: 15200, stock: 1, categoria: 'celulares', consigna: true, compania: 'Liberado de fábrica', bateria: 88, garantia: '90 días (señal en territorio nacional)', img: 'img/campana/c20-cuadrado.jpg', metaSeguro: true }
];

const IMG_POR_ID = {};
INVENTARIO_REAL.forEach(x => { IMG_POR_ID[x.id] = x.img; });

JM.INVENTARIO_REAL_BASE = function () {
  return INVENTARIO_REAL.map(x => Object.assign({}, x, {
    fechaIngreso: '2026-12-30',
    fechaEntrada: '2026-12-30',
    foto: x.img,
    estatus: 'disponible',
    sucursalId: 'suc_centro',
    ejemplo: false
  }));
};

JM.inventarioRealActual = function () {
  const reales = (JM.S && Array.isArray(JM.S.equipos) ? JM.S.equipos : [])
    .filter(e => !e.ejemplo && e.estatus === 'disponible');
  return reales.length ? reales : JM.INVENTARIO_REAL_BASE();
};

/* ---------- 2. Ilustraciones SVG estilo Clash Royale para las 6 Arenas ---------- */
JM.ilustracionArena = function (num) {
  const pal = {
    1: ['#262727', '#0F1010', '#A4A6A8', '#87888A', 'ARENA 1 · LOCAL MOBSTAR'],
    2: ['#242524', '#101010', '#87888A', '#A4A6A8', 'ARENA 2 · FLUJO SEMANAL'],
    3: ['#1A1B1A', '#061214', '#10B981', '#BEC0C3', 'ARENA 3 · BÓVEDA COLCHÓN'],
    4: ['#2E1B0A', '#110905', '#F59E0B', '#A4A6A8', 'ARENA 4 · INVENTARIO PROPIO'],
    5: ['#1D1F1E', '#0C0D0C', '#989A9C', '#87888A', 'ARENA 5 · RED DE ASESORES'],
    6: ['#2D2E2E', '#0B0B0B', '#FDE68A', '#BEC0C3', 'ARENA 6 · SEGUNDA SUCURSAL']
  }[num] || ['#262727', '#0F1010', '#A4A6A8', '#87888A', 'ARENA MOBSTAR'];

  const id = 'arG' + num;
  return '<svg viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + pal[4] + '">' +
    '<defs>' +
      '<linearGradient id="' + id + 'bg" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + pal[0] + '"/>' +
        '<stop offset="100%" stop-color="' + pal[1] + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + id + 'fl" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="' + pal[2] + '" stop-opacity="0.32"/>' +
        '<stop offset="100%" stop-color="' + pal[3] + '" stop-opacity="0.14"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<rect width="640" height="220" fill="url(#' + id + 'bg)"/>' +
    '<circle cx="320" cy="40" r="145" fill="' + pal[2] + '" opacity="0.14"/>' +
    // Perspectiva de tablero de arena
    '<polygon points="70,198 150,96 490,96 570,198" fill="url(#' + id + 'fl)" stroke="' + pal[2] + '" stroke-width="2" stroke-opacity="0.65"/>' +
    '<line x1="112" y1="146" x2="528" y2="146" stroke="' + pal[3] + '" stroke-width="2" stroke-dasharray="8 6" opacity="0.7"/>' +
    '<line x1="320" y1="96" x2="320" y2="198" stroke="' + pal[2] + '" stroke-width="1.5" opacity="0.45"/>' +
    // Torres laterales (estilo Clash Royale)
    '<rect x="148" y="64" width="44" height="58" rx="6" fill="#171818" stroke="' + pal[2] + '" stroke-width="2"/>' +
    '<polygon points="142,66 170,42 198,66" fill="' + pal[2] + '" opacity="0.85"/>' +
    '<rect x="448" y="64" width="44" height="58" rx="6" fill="#171818" stroke="' + pal[3] + '" stroke-width="2"/>' +
    '<polygon points="442,66 470,42 498,66" fill="' + pal[3] + '" opacity="0.85"/>' +
    // Torre central / trono
    '<rect x="282" y="42" width="76" height="74" rx="10" fill="#202221" stroke="' + pal[2] + '" stroke-width="2.5"/>' +
    '<polygon points="274,46 320,16 366,46" fill="' + pal[2] + '"/>' +
    '<circle cx="320" cy="78" r="16" fill="' + pal[3] + '" opacity="0.24" stroke="' + pal[3] + '" stroke-width="2"/>' +
    '<text x="320" y="84" text-anchor="middle" fill="#FFFFFF" font-family="Orbitron,sans-serif" font-size="16" font-weight="800">' + num + '</text>' +
    // Estrellas / energía neón
    '<circle cx="95" cy="44" r="3" fill="' + pal[3] + '" opacity="0.8"/>' +
    '<circle cx="545" cy="48" r="3" fill="' + pal[2] + '" opacity="0.8"/>' +
    '<circle cx="235" cy="30" r="2.2" fill="#FDE68A" opacity="0.85"/>' +
    '<circle cx="405" cy="30" r="2.2" fill="#FDE68A" opacity="0.85"/>' +
    '<text x="320" y="212" text-anchor="middle" fill="#E8EAEE" font-family="Orbitron,sans-serif" font-size="11" letter-spacing="2" opacity="0.85">' + pal[4] + '</text>' +
  '</svg>';
};

/* ---------- 3. Banco de 100+ batallas reales y rotativas ---------- */
const GUIONES_PLAN = [
  { id: 'reel-b', titulo: 'Reel: Tres precios, tres decisiones (30 s)', gancho: '¿CUÁL TE LLEVAS POR MENOS DE $10,000?', dialogo: '"Opción uno: iPhone 14 de 128 GB negro, batería 85%, $6,300. Opción dos: iPhone 15 Plus de 128 GB rosa, batería 100%, $8,700. Opción tres: iPhone 14 Pro Max de 128 GB negro, batería 100%, $9,700. Los tres son seminuevos, liberados de fábrica y con 90 días de garantía. ¿Uno, dos o tres? Comenta tu número y compara en mobstarcenter.com."', img: 'img/campana/c10-cuadrado.jpg', meta: 'Abono semanal ($7,500)' },
  { id: 'reel-c', titulo: 'Reel: Prepara un pedido con nosotros (20 s)', gancho: 'ASÍ SE PREPARA TU PEDIDO EN MOBSTAR', dialogo: 'Graba con lentes desde la fachada: "Un cliente eligió su equipo en mobstarcenter.com y nos escribió por WhatsApp." Muestra revisión de batería, pantalla y cámaras sin datos personales: "Antes de que pagues, lo revisas con nosotros. Elige el tuyo en mobstarcenter.com."', img: 'img/campana/u-17pm-cuadrado.jpg', meta: 'Renta ($6,500)' },
  { id: 'reel-2', titulo: 'Reel: 4 cosas que revisas antes de pagar (25 s)', gancho: '4 COSAS QUE DEBES REVISAR ANTES DE PAGAR UN IPHONE', dialogo: '"Uno, entra a Configuración > Batería y revisa la capacidad máxima. Dos, revisa pantalla y tapa con buena luz. Tres, prueba cámaras y bocinas. Cuatro, confirma que no tenga cuenta anterior. En Mobstar lo revisas antes de pagar. Ve los disponibles en mobstarcenter.com."', img: 'img/campana/c16-cuadrado.jpg', meta: 'Cochinito' },
  { id: 'reel-4', titulo: 'Reel: Cómo comprar desde la página (20 s)', gancho: 'ASÍ PIDES TU IPHONE EN MENOS DE UN MINUTO', dialogo: 'Grabación de pantalla: "Entra a mobstarcenter.com. Abre el catálogo y elige modelo y capacidad. Toca Pedir por WhatsApp. Te confirmamos disponibilidad y acordamos entrega. Pagas por transferencia, tarjeta o efectivo. Pruébalo en el enlace del perfil."', img: 'img/campana/c12-cuadrado.jpg', meta: 'Sueldo Mario ($1,500/jue)' },
  { id: 'reel-7', titulo: 'Reel: Recorrido por la tienda física (20 s)', gancho: '¿TE DA MIEDO COMPRAR IPHONE POR INTERNET? TE ENSEÑO DÓNDE ESTAMOS', dialogo: 'Con los lentes desde la fachada: "Somos Mobstar Center. Estamos en Calle Efraín González Luna 2496, Guadalajara. Atendemos de 11:00 a 18:00. Seminuevos con 90 días de garantía y nuevos con 1 año. Escoge tu equipo en mobstarcenter.com antes de venir."', img: 'img/campana/c20-cuadrado.jpg', meta: 'Renta ($6,500)' },
  { id: 'reel-8', titulo: 'Reel: Regalo o capricho por color (20 s)', gancho: 'SI ELIGIERAS IPHONE SOLO POR EL COLOR, ¿CUÁL SERÍA?', dialogo: 'Cortes de 1 segundo con imágenes listas: "Rosa: iPhone 15 Plus 128 GB, bat 100%, $8,700. Lila: iPhone 17 256 GB, bat 94%, $14,600. Blanco: iPhone Air 256 GB, bat 100%, $14,600. Todos seminuevos y liberados de fábrica. Mándaselo a quien te debe un regalo."', img: 'img/campana/c13-cuadrado.jpg', meta: 'Abono semanal ($7,500)' },
  { id: 'reel-3', titulo: 'Reel: Una entrega desde tus lentes (20 s)', gancho: 'ASÍ ENTREGAMOS UN IPHONE EN MOBSTAR CENTER', dialogo: 'Tomas de entrega real (difumina la cara del cliente): "Nos escribió después de ver el catálogo. Revisó batería y cámaras antes de pagar y se lo llevó con garantía por escrito. Tu siguiente iPhone está en mobstarcenter.com."', img: 'img/campana/c15-cuadrado.jpg', meta: 'Cochinito' },
  { id: 'reel-5', titulo: 'Reel: Duelo de precios — 15 Pro vs 16 (25 s)', gancho: 'DOS IPHONES PRO Y RECIENTES. ¿CUÁL TE LLEVAS?', dialogo: '"iPhone 15 Pro 128 GB azul, batería 98%, $10,400. O iPhone 16 128 GB negro, batería 99%, $11,200. Los dos seminuevos, liberados de fábrica y con 90 días de garantía. Comenta cuál eliges y compara en mobstarcenter.com."', img: 'img/campana/c11-cuadrado.jpg', meta: 'Abono semanal ($7,500)' }
];

const GANCHOS_GRUPOS = [
  '¿Buscas iPhone en Guadalajara sin arriesgarte? Lo revisas frente a ti antes de pagar.',
  'Precio público transparente en Guadalajara · 90 días de garantía por escrito.',
  'Entrega hoy en tienda (Efraín González Luna 2496) o plazas de Guadalajara.',
  '¿Cambias de celular antes de iniciar el año? Mira este equipo liberado de fábrica.',
  'Sin sorpresas: revisas batería, cámaras y pantalla antes de soltar un peso.'
];

const METAS_DINERO = [
  'Renta ($6,500)',
  'Abono semanal ($7,500)',
  'Sueldo Mario ($1,500/jue)',
  'Cochinito Mobstar'
];

const COPY_FOOTER = 'Tienda física: Calle Efraín González Luna 2496, Guadalajara (11:00 a 18:00).\nPagos: transferencia, tarjeta o efectivo.\nCatálogo: mobstarcenter.com · WhatsApp: 33 4927 5016\n#iPhoneGuadalajara #CelularesGDL #Zapopan';

function fmtPrecio(n) {
  return '$' + Math.round(Number(n) || 0).toLocaleString('es-MX');
}

JM.generarBancoBatallas = function (rol) {
  const esMario = rol !== 'dueno';
  const inv = JM.inventarioRealActual();
  const metaSeguros = inv.filter(x => x.metaSeguro !== false && x.categoria === 'celulares');
  const celulares = metaSeguros.length ? metaSeguros : inv.filter(x => x.categoria === 'celulares');
  const propiosSinSenal = inv.filter(x => x.metaSeguro === false);
  const bank = [];
  let seq = 1;
  const add = b => { b.num = seq++; bank.push(b); };

  // === BATALLAS ESTELARES (ejemplos exactos del dueño) ===
  const top1 = celulares[0] || inv[0];
  const top2 = celulares[1] || inv[1] || top1;
  const top3 = celulares[2] || inv[2] || top1;

  add({
    id: 'bat-blitz-3h-2ig-2fb',
    cat: 'redes',
    catLabel: 'Blitz Redes',
    titulo: 'Publica 3 historias, 2 posts en Instagram y 2 en Facebook',
    metaDinero: 'Renta ($6,500)',
    durMin: 20,
    bonusMin: 12,
    trofeos: 35,
    bonusTrofeos: 15,
    xp: 60,
    monedas: 45,
    cofre: 'plata',
    img: top1.img || 'img/campana/c10-cuadrado.jpg',
    prodNombre: top1.nombre + ' · ' + fmtPrecio(top1.precio),
    esVenta: false,
    pasos: [
      'Sube 3 historias seguidas (disponible hoy, revisión frente a ti y enlace a WhatsApp).',
      'Publica 2 posts en Instagram con los precios públicos del catálogo real.',
      'Publica 2 posts en Facebook con dirección de tienda y WhatsApp 33 4927 5016.',
      'Responde en menos de 5 min a cualquier comentario o mensaje.'
    ],
    materiales: [
      {
        titulo: 'Texto para 3 historias (IG + FB + WhatsApp)',
        texto: 'Historia 1: Disponible hoy en Guadalajara: ' + top1.nombre + ' en ' + fmtPrecio(top1.precio) + '. Lo revisas antes de pagar.\nHistoria 2: También disponible: ' + top2.nombre + ' en ' + fmtPrecio(top2.precio) + ' con 90 días de garantía por escrito.\nHistoria 3: Ve el catálogo completo en mobstarcenter.com o mándanos WhatsApp al 33 4927 5016.'
      },
      {
        titulo: 'Copy para 2 posts (Instagram y Facebook)',
        texto: 'iPhones seminuevos en Guadalajara, revisados y con garantía.\n\n• ' + top1.nombre + ' — ' + fmtPrecio(top1.precio) + '\n• ' + top2.nombre + ' — ' + fmtPrecio(top2.precio) + '\n• ' + top3.nombre + ' — ' + fmtPrecio(top3.precio) + '\n\n' + COPY_FOOTER
      }
    ]
  });

  add({
    id: 'bat-graba-2-videos-20m',
    cat: 'videos',
    catLabel: 'Estudio Reels',
    titulo: 'Graba 2 videos en 20 minutos con guion listo',
    metaDinero: 'Abono semanal ($7,500)',
    durMin: 20,
    bonusMin: 14,
    trofeos: 40,
    bonusTrofeos: 20,
    xp: 70,
    monedas: 55,
    cofre: 'oro',
    img: GUIONES_PLAN[0].img,
    prodNombre: '2 Reels listos del plan de contenido',
    esVenta: false,
    pasos: [
      'Limpia lente de cámara o lentes que graban y ten a la mano los equipos.',
      'Graba Video 1: "' + GUIONES_PLAN[0].titulo + '" (máx 30 s).',
      'Graba Video 2: "' + GUIONES_PLAN[1].titulo + '" (máx 20 s).',
      'Guarda ambos clips listos para subir a IG Reels, TikTok, Shorts y FB Reels.'
    ],
    materiales: [
      { titulo: 'Video 1 · Gancho y diálogo', texto: 'GANCHO EN PANTALLA: ' + GUIONES_PLAN[0].gancho + '\n\nDIÁLOGO: ' + GUIONES_PLAN[0].dialogo },
      { titulo: 'Video 2 · Gancho y diálogo', texto: 'GANCHO EN PANTALLA: ' + GUIONES_PLAN[1].gancho + '\n\nDIÁLOGO: ' + GUIONES_PLAN[1].dialogo }
    ]
  });

  add({
    id: 'bat-5-grupos-10m',
    cat: 'grupos',
    catLabel: 'Asalto Grupos',
    titulo: 'Únete a 5 grupos y publica este anuncio con gancho',
    metaDinero: 'Sueldo Mario ($1,500/jue)',
    durMin: 15,
    bonusMin: 10,
    trofeos: 35,
    bonusTrofeos: 20,
    xp: 55,
    monedas: 40,
    cofre: 'plata',
    img: top2.img || 'img/campana/c11-cuadrado.jpg',
    prodNombre: top2.nombre + ' · ' + fmtPrecio(top2.precio),
    esVenta: false,
    pasos: [
      'Únete a 5 grupos activos de compra-venta en Guadalajara o Zapopan.',
      'Copia el gancho y anuncio listo (sin modificar el precio público).',
      'Publica el anuncio con la foto real del equipo en los 5 grupos.',
      'Si terminas antes de 10 minutos, activas el BONUS de +20 trofeos.'
    ],
    materiales: [
      {
        titulo: 'Anuncio con gancho listo para 5 grupos',
        texto: GANCHOS_GRUPOS[0] + '\n\n' + top2.nombre + '\nPrecio: ' + fmtPrecio(top2.precio) + '\n' + (top2.compania ? 'Compañía: ' + top2.compania + '\n' : '') + (top2.bateria ? 'Batería: ' + top2.bateria + '%\n' : '') + 'Garantía: ' + (top2.garantia || '90 días') + '\n\n' + COPY_FOOTER
      }
    ]
  });

  add({
    id: 'bat-cierre-1-hora',
    cat: 'cierre',
    catLabel: 'Cierre 1 Hora',
    titulo: 'Consigue y cierra un cliente que te confirme en 1 hora',
    metaDinero: 'Abono semanal ($7,500)',
    durMin: 60,
    bonusMin: 35,
    trofeos: 65,
    bonusTrofeos: 25,
    xp: 110,
    monedas: 85,
    cofre: 'oro',
    img: top3.img || 'img/campana/c12-cuadrado.jpg',
    prodNombre: 'Cierre real + registro en panel',
    esVenta: true,
    pasos: [
      'Envía el mensaje de reactivación a 8 prospectos recientes de WhatsApp o Instagram.',
      'Ofrece revisión física en tienda hoy o apartado de $1,000 si es por encargo.',
      'Confirma hora exacta de entrega o depósito con el cliente.',
      'Registra la venta o pedido en el panel para que sume a tus totales reales.'
    ],
    materiales: [
      {
        titulo: 'Mensaje de cierre rápido por WhatsApp',
        texto: 'Hola, te escribo de Mobstar Center en Guadalajara. Hoy tenemos entrega inmediata en ' + top1.nombre + ' (' + fmtPrecio(top1.precio) + ') y ' + top3.nombre + ' (' + fmtPrecio(top3.precio) + '), revisados frente a ti y con 90 días de garantía. ¿Te aparto horario hoy entre 11:00 y 18:00 o te mando el catálogo en mobstarcenter.com?'
      },
      {
        titulo: 'Respuesta si pide descuento o desconfía',
        texto: 'Nuestros precios ya están ajustados al precio público más competitivo con 90 días de garantía por escrito. Lo revisas físicamente antes de pagar en Calle Efraín González Luna 2496. Si te lo llevas hoy, podemos armarte precio especial agregando cable USB-C trenzado original de 2 m (2 por $850 con 1 año de garantía).'
      }
    ]
  });

  // === 1. BATALLAS DE REDES Y GRUPOS POR CADA EQUIPO META-SEGURO (celulares x 3 variantes = ~36 batallas) ===
  celulares.forEach((eq, i) => {
    const meta = METAS_DINERO[i % METAS_DINERO.length];
    const gancho = GANCHOS_GRUPOS[i % GANCHOS_GRUPOS.length];
    const det = [eq.compania, eq.bateria ? 'Batería ' + eq.bateria + '%' : '', eq.garantia].filter(Boolean).join(' · ');

    // Variante A: Asalto a 5 grupos
    add({
      id: 'bat-grp-' + eq.id,
      cat: 'grupos',
      catLabel: 'Asalto Grupos',
      titulo: '5 grupos en 10 min: ' + eq.nombre,
      metaDinero: meta,
      durMin: 15,
      bonusMin: 10,
      trofeos: 30,
      bonusTrofeos: 15,
      xp: 50,
      monedas: 35,
      cofre: 'madera',
      img: eq.img || IMG_POR_ID[eq.id] || 'img/campana/c10-cuadrado.jpg',
      prodNombre: eq.nombre + ' · ' + fmtPrecio(eq.precio),
      esVenta: false,
      pasos: [
        'Abre 5 grupos locales de Guadalajara/Zapopan.',
        'Publica el anuncio de ' + eq.nombre + ' (' + fmtPrecio(eq.precio) + ') con su foto real.',
        'Deja el enlace a WhatsApp 33 4927 5016 y responde los primeros comentarios.'
      ],
      materiales: [
        { titulo: 'Anuncio listo para 5 grupos', texto: gancho + '\n\n' + eq.nombre + ' — ' + fmtPrecio(eq.precio) + '\n' + det + '\n\n' + COPY_FOOTER }
      ]
    });

    // Variante B: Historias + Marketplace
    add({
      id: 'bat-red-' + eq.id,
      cat: 'redes',
      catLabel: 'Blitz Redes',
      titulo: '3 historias + Marketplace: ' + eq.nombre,
      metaDinero: METAS_DINERO[(i + 1) % METAS_DINERO.length],
      durMin: 18,
      bonusMin: 10,
      trofeos: 30,
      bonusTrofeos: 15,
      xp: 50,
      monedas: 35,
      cofre: 'madera',
      img: eq.img || IMG_POR_ID[eq.id] || 'img/campana/c10-cuadrado.jpg',
      prodNombre: eq.nombre + ' · ' + fmtPrecio(eq.precio),
      esVenta: false,
      pasos: [
        'Publica ' + eq.nombre + ' en Facebook Marketplace con título limpio y precio ' + fmtPrecio(eq.precio) + '.',
        'Sube 3 historias (foto, ficha de garantía y botón/link a WhatsApp).',
        'Comparte la publicación en tu estado de WhatsApp.'
      ],
      materiales: [
        { titulo: 'Título y descripción Marketplace', texto: eq.nombre + ' · ' + fmtPrecio(eq.precio) + ' · Garantía en Guadalajara\n\n' + det + '\n' + COPY_FOOTER }
      ]
    });

    // Variante C: Cierre directo 1 hora por equipo
    add({
      id: 'bat-cie-' + eq.id,
      cat: 'cierre',
      catLabel: 'Cierre 1 Hora',
      titulo: 'Cierra cita o venta: ' + eq.nombre,
      metaDinero: METAS_DINERO[(i + 2) % METAS_DINERO.length],
      durMin: 60,
      bonusMin: 35,
      trofeos: 55,
      bonusTrofeos: 20,
      xp: 90,
      monedas: 70,
      cofre: 'oro',
      img: eq.img || IMG_POR_ID[eq.id] || 'img/campana/c10-cuadrado.jpg',
      prodNombre: eq.nombre + ' · ' + fmtPrecio(eq.precio),
      esVenta: true,
      pasos: [
        'Contacta a 5 clientes interesados en esta gama (' + fmtPrecio(eq.precio) + ').',
        'Mándales foto, batería y garantía por escrito de ' + eq.nombre + '.',
        'Agenda hora de revisión en tienda o registra la venta en el panel.'
      ],
      materiales: [
        { titulo: 'Mensaje directo WhatsApp', texto: 'Hola, tenemos disponible ' + eq.nombre + ' en ' + fmtPrecio(eq.precio) + ' (' + det + '). Lo revisas frente a ti en tienda (Efraín González Luna 2496) antes de pagar. ¿Te queda bien pasar hoy entre 11:00 y 18:00?' }
      ]
    });
  });

  // === 2. BATALLAS DE VIDEO / REELS DEL PLAN DE CONTENIDO (8 x 2 = 16 batallas) ===
  GUIONES_PLAN.forEach((g, idx) => {
    add({
      id: 'bat-vid-' + g.id,
      cat: 'videos',
      catLabel: 'Estudio Reels',
      titulo: 'Graba en 15 min: ' + g.titulo,
      metaDinero: g.meta,
      durMin: 15,
      bonusMin: 10,
      trofeos: 35,
      bonusTrofeos: 15,
      xp: 60,
      monedas: 45,
      cofre: 'plata',
      img: g.img,
      prodNombre: 'Guion del plan 31 dic – 6 ene',
      esVenta: false,
      pasos: [
        'Lee el diálogo 2 veces en voz alta para sonar natural.',
        'Graba el clip completo con buena luz en mostrador o con los lentes.',
        'Agrega texto grande con el gancho en los primeros 2 segundos.',
        'Publica en Instagram Reels, TikTok, Shorts y Facebook Reels.'
      ],
      materiales: [
        { titulo: 'Gancho y guion completo', texto: 'GANCHO: ' + g.gancho + '\n\nGUION: ' + g.dialogo },
        { titulo: 'Caption listo para las 4 plataformas', texto: 'iPhones nuevos y seminuevos en Guadalajara.\nConsulta precios y disponibilidad en mobstarcenter.com, enlace del perfil.\nTienda de 11:00 a 18:00 · WhatsApp 33 4927 5016\n#iPhoneGuadalajara #CelularesGDL #Zapopan' }
      ]
    });

    const g2 = GUIONES_PLAN[(idx + 1) % GUIONES_PLAN.length];
    add({
      id: 'bat-vid2-' + idx,
      cat: 'videos',
      catLabel: 'Estudio Reels',
      titulo: 'Combo 2 Reels en 20 min (Bloque ' + (idx + 1) + ')',
      metaDinero: METAS_DINERO[idx % METAS_DINERO.length],
      durMin: 20,
      bonusMin: 14,
      trofeos: 45,
      bonusTrofeos: 20,
      xp: 75,
      monedas: 60,
      cofre: 'oro',
      img: g2.img,
      prodNombre: 'Doble grabación express',
      esVenta: false,
      pasos: [
        'Graba Reel 1: ' + g.titulo + '.',
        'Sin guardar el equipo, graba Reel 2: ' + g2.titulo + '.',
        'Programa o publica al menos uno hoy mismo.'
      ],
      materiales: [
        { titulo: 'Reel 1', texto: g.gancho + '\n' + g.dialogo },
        { titulo: 'Reel 2', texto: g2.gancho + '\n' + g2.dialogo }
      ]
    });
  });

  // === 3. BATALLAS DE ACCESORIOS (REGLA META ESTRICTA) Y EQUIPOS PROPIOS (14 batallas) ===
  const accesoriosBatallas = [
    { id: 'acc-cables-1', t: 'Vende 2 cables USB-C trenzados originales ($850)', m: 'Sueldo Mario ($1,500/jue)', img: 'img/campana/u-cable-cuadrado.jpg', copy: 'Cable USB-C trenzado de 2 metros, carga de hasta 240 W, original, con 1 año de garantía.\n1 por $450 · Promoción: 2 por $850.\nEntrega en tienda (Efraín González Luna 2496, Guadalajara). WhatsApp 33 4927 5016.', venta: true },
    { id: 'acc-cables-2', t: 'Publica promo 2 cables por $850 en 5 grupos', m: 'Renta ($6,500)', img: 'img/campana/u-cable-cuadrado.jpg', copy: '¿Se te rompen los cables cada mes? Cable USB-C trenzado de 2 m (240 W) original con 1 AÑO de garantía.\n$450 c/u o llévate 2 por $850.\n' + COPY_FOOTER, venta: false },
    { id: 'acc-ugreen-1', t: 'Combo cargador Ugreen 30 W ($150) + cable ($450)', m: 'Cochinito Mobstar', img: 'img/campana/u-ugreen-cuadrado.jpg', copy: 'Combo carga rápida en Guadalajara:\n• Cubo cargador Ugreen USB-C 30 W ($150, garantía 30 días)\n• Cable USB-C trenzado 2 m 240 W ($450, garantía 1 año)\nPregunta en tienda o por WhatsApp: 33 4927 5016.', venta: true },
    { id: 'acc-watch-1', t: 'Mueve el Apple Watch Ultra 2 (99% bat, $7,900)', m: 'Abono semanal ($7,500)', img: 'img/campana/u-watch-cuadrado.jpg', copy: 'Apple Watch Ultra 2 original · Batería al 99% · Correa azul marino.\nPrecio: $7,900 · 90 días de garantía.\nLo revisas frente a ti en tienda (Efraín González Luna 2496, Guadalajara). WhatsApp 33 4927 5016.', venta: true },
    { id: 'acc-meta-1', t: 'Anuncio seguro Meta: Audífonos inalámbricos tipo Pro', m: 'Cochinito Mobstar', img: 'img/campana/u-ugreen-cuadrado.jpg', copy: 'Audífonos inalámbricos tipo Pro compatibles con iPhone y Android. Sonido limpio, estuche compacto y entrega en Guadalajara.\nPregunta por disponibilidad y precio hoy al WhatsApp 33 4927 5016.\n(Nota interna: nunca usar nombres ni logos de Apple en accesorios no originales).', venta: false },
    { id: 'acc-meta-2', t: 'Anuncio seguro Meta: Cargador magnético compatible con iPhone', m: 'Sueldo Mario ($1,500/jue)', img: 'img/campana/u-ugreen-cuadrado.jpg', copy: 'Cargador magnético compatible con iPhone · Carga práctica sin enredos.\nEntrega en tienda en Guadalajara de 11:00 a 18:00. WhatsApp 33 4927 5016.\n#CelularesGDL #Zapopan #AccesoriosGuadalajara', venta: false },
    { id: 'acc-meta-3', t: 'Anuncio seguro Meta: Smartwatch Serie 11 compatible', m: 'Renta ($6,500)', img: 'img/campana/u-watch-cuadrado.jpg', copy: 'Smartwatch Serie 11 compatible con iPhone y Android · Notificaciones, llamadas y deporte.\nEntrega hoy en Guadalajara. Escríbenos por WhatsApp al 33 4927 5016.', venta: false },
    { id: 'acc-post-fijado', t: 'Fija los 3 posts clave en el perfil de Instagram', m: 'Renta ($6,500)', img: 'img/campana/c10-cuadrado.jpg', copy: 'Orden izquierda a derecha:\n1) Cómo comprar en Mobstar Center\n2) Garantía y revisión frente a ti (90 días seminuevos / 1 año nuevos)\n3) Horario 11:00–18:00 y dirección Calle Efraín González Luna 2496, Guadalajara.', venta: false }
  ];
  accesoriosBatallas.forEach((a, i) => {
    add({
      id: 'bat-' + a.id,
      cat: 'combos',
      catLabel: 'Combos y Acc.',
      titulo: a.t,
      metaDinero: a.m,
      durMin: 15,
      bonusMin: 10,
      trofeos: 30,
      bonusTrofeos: 15,
      xp: 50,
      monedas: 35,
      cofre: i % 2 === 0 ? 'plata' : 'madera',
      img: a.img,
      prodNombre: 'Accesorios y tienda (100% seguro Meta)',
      esVenta: a.venta,
      pasos: [
        'Verifica que el texto cumpla la regla de Meta (sin nombres de Apple en accesorios no originales).',
        'Copia y publica o envía a tus clientes de hoy.',
        a.venta ? 'Ofrece el combo a cada cliente y registra la venta si cierra.' : 'Responde cada mensaje llevando al cliente a WhatsApp.'
      ],
      materiales: [{ titulo: 'Texto listo para copiar', texto: a.copy }]
    });
  });

  // Equipos propios con detalle (solo WhatsApp/local directo, NUNCA anuncios Meta)
  propiosSinSenal.forEach(eq => {
    add({
      id: 'bat-prop-' + eq.id,
      cat: 'cierre',
      catLabel: 'Venta Directa',
      titulo: 'Venta directa WhatsApp/tienda: ' + eq.nombre,
      metaDinero: 'Abono semanal ($7,500)',
      durMin: 30,
      bonusMin: 15,
      trofeos: 45,
      bonusTrofeos: 15,
      xp: 75,
      monedas: 60,
      cofre: 'plata',
      img: eq.img || IMG_POR_ID[eq.id] || 'img/campana/u-16pm-cuadrado.jpg',
      prodNombre: eq.nombre + ' · ' + fmtPrecio(eq.precio) + ' (fuera de anuncios Meta)',
      esVenta: true,
      pasos: [
        'NO lo subas a anuncios pagados de Meta (solo estados de WhatsApp o trato directo en tienda).',
        'Aclara desde el inicio las condiciones exactas (' + eq.compania + ').',
        'Si cierra, entrega con nota firmada y registra la venta en el panel.'
      ],
      materiales: [
        { titulo: 'Mensaje transparente para WhatsApp', texto: 'Disponible en venta directa en tienda: ' + eq.nombre + ' en ' + fmtPrecio(eq.precio) + ' aprox. Condición: ' + eq.compania + '. ' + (eq.garantia || '') + '. Se revisa en Calle Efraín González Luna 2496, Guadalajara.' }
      ]
    });
  });

  // === 4. ACADEMIA MARIO + ENTRENAMIENTO DE ASESORES (24+ batallas) ===
  const escuelaMario = [
    { id: 'mar-mod-1', t: 'Domina la gama 14 vs 15 (diferencias clave)', p: 'Explica en 30 s por qué el iPhone 15 ($8,200) ya trae USB-C y Dynamic Island frente al 14 ($6,300).', c: 'Cliente pregunta entre iPhone 14 ($6,300) y 15 ($8,200):\n"El 14 es excelente para empezar y ahorras casi $2,000. El 15 ya trae puerto USB-C, Dynamic Island y mejor cámara principal. Ambos seminuevos, liberados de fábrica y con 90 días de garantía."' },
    { id: 'mar-mod-2', t: 'Domina la gama 15 Plus vs 16 Plus (pantalla grande)', p: 'Compara 15 Plus ($8,700) contra 16 Plus ($11,900) para clientes que buscan batería larga.', c: '"Si quieres pantalla grande y gran batería gastando menos, el 15 Plus ($8,700) es ganador. Si buscas el botón de Control de Cámara y generación más nueva, el 16 Plus ($11,900) está al 100% de batería."' },
    { id: 'mar-mod-3', t: 'Domina los Pro Max (14 Pro Max vs 16 Pro Max)', p: 'Diferencia $9,700 vs $15,200 y cuándo recomendar cada uno sin perder la venta.', c: '"El 14 Pro Max ($9,700, bat 100%) te da triple cámara y pantalla grande por menos de $10,000. El 16 Pro Max ($15,200, 256 GB) sube a titanio, pantalla de 6.9 pulgadas y el doble de espacio."' },
    { id: 'mar-mod-4', t: 'Domina el iPhone Air y el iPhone 17 (lila y blanco)', p: 'Presenta los modelos de $14,600 con seguridad.', c: '"Por $14,600 tienes dos opciones de 256 GB liberadas de fábrica: iPhone 17 lila o iPhone Air blanco (batería 100%). Te los muestro en mobstarcenter.com o los revisamos en tienda."' },
    { id: 'mar-obj-1', t: 'Objeción: "¿Es lo menos? Dame descuento"', p: 'Defiende el precio público fijo sin perder al cliente.', c: '"El precio es fijo en tienda, Instagram y página para ser justos con todos y mantener tu garantía de 90 días por escrito. Donde sí te conviene es llevándote un cable original de 2 m: 2 por $850 con 1 año de garantía."' },
    { id: 'mar-obj-2', t: 'Objeción: "Solo quería ver el precio"', p: 'Rescata una consulta fría de solo precio en 2 mensajes.', c: '"Claro, el precio público es [PRECIO] ya revisado y con 90 días de garantía por escrito. ¿Buscas capacidad de 128 GB o 256 GB? Si me dices tu presupuesto te muestro las 2 mejores opciones disponibles hoy."' },
    { id: 'mar-obj-3', t: 'Objeción: "No tienen el modelo que busco"', p: 'Convierte falta de stock en encargo con $1,000 de anticipo.', c: '"Ese modelo te lo conseguimos sobre encargo con $1,000 de anticipo y entrega en 1 a 3 días (o 3 a 5 según proveedor). Llega revisado y con garantía por escrito. ¿Te confirmo el precio público fijo para apartarlo?"' },
    { id: 'mar-obj-4', t: 'Objeción: "Me da desconfianza comprar seminuevo"', p: 'Cierra con prueba física y garantía clara.', c: '"Te entiendo perfecto. Por eso aquí no pagas a ciegas: vienes a Calle Efraín González Luna 2496, revisas batería, cámaras, pantalla y señal frente a nosotros, y te lo llevas con garantía por escrito de 90 días."' },
    { id: 'mar-obj-5', t: 'Objeción: "Al rato paso" (evitar no-shows)', p: 'Confirma cita con hora exacta y recordatorio.', c: '"Perfecto, para tenerte listo el equipo, ¿te queda mejor a las 13:00 o a las 16:30? Te mando un mensaje 1 hora antes para confirmar tu visita."' },
    { id: 'mar-seg-1', t: 'Seguimiento post-venta a 3 clientes anteriores', p: 'Pide confirmación de que todo va bien y una reseña en Google.', c: '"Hola, ¿cómo te ha funcionado tu equipo de Mobstar Center? Si todo va excelente, nos ayudarías muchísimo con una reseña rápida en Google Maps para que más gente en Guadalajara confíe en nosotros."' },
    { id: 'mar-seg-2', t: 'Rescata 5 chats sin respuesta de los últimos 3 días', p: 'Envía mensaje corto de valor sin sonar insistente.', c: '"Hola, seguimos teniendo disponible el equipo que viste (y llegaron más opciones en mobstarcenter.com). Si todavía lo estás buscando, hoy atendemos hasta las 18:00."' },
    { id: 'mar-seg-3', t: 'Adjunta accesorio en cada cotización de hoy', p: 'Ofrece el cable trenzado original ($450 / 2×$850) o cargador Ugreen ($150) en cada chat.', c: '"¿Necesitas cable o cargador para estrenarlo bien? Tenemos cable USB-C trenzado original de 2 m en $450 (o 2 por $850 con 1 año de garantía) y cubo Ugreen 30 W en $150."' }
  ];

  escuelaMario.forEach((m, i) => {
    add({
      id: 'bat-' + m.id,
      cat: 'academia',
      catLabel: esMario ? 'Academia Mario' : 'Entrenamiento',
      titulo: m.t,
      metaDinero: METAS_DINERO[i % METAS_DINERO.length],
      durMin: 15,
      bonusMin: 8,
      trofeos: 30,
      bonusTrofeos: 15,
      xp: 55,
      monedas: 40,
      cofre: 'plata',
      img: (celulares[i % celulares.length] || inv[0]).img || 'img/campana/c10-cuadrado.jpg',
      prodNombre: 'Dominio de modelos, objeciones y cierre',
      esVenta: false,
      pasos: [
        'Lee el guion de respuesta y practícalo en voz alta 2 veces.',
        m.p,
        'Aplícalo hoy en al menos 2 conversaciones reales de WhatsApp o mostrador.'
      ],
      materiales: [{ titulo: 'Guion modelo para copiar y dominar', texto: m.c }]
    });
  });

  // === 5. BATALLAS DESBLOQUEABLES "ENTRENA A UN ASESOR" (Liderazgo de Mario / Red de Asesores) ===
  const liderazgo = [
    { id: 'lid-1', reqTrof: 100, t: 'Entrena a un asesor: Cómo presentar el catálogo sin regalar margen', pasos: ['Explícale a un asesor nuevo los 11 equipos de consigna y el precio público fijo.', 'Enséñale cómo funciona su margen como asesor y su enlace personal.', 'Haz 1 práctica de cotización por WhatsApp y corrígele el cierre.'], copy: 'Regla de oro para asesores Mobstar:\n1. El precio público es el mismo en página, IG y tienda.\n2. Por encargo se aparta con $1,000 (entrega 1–3 o 3–5 días).\n3. Siempre ofrece revisión física y garantía por escrito.' },
    { id: 'lid-2', reqTrof: 150, t: 'Entrena a un asesor: Replicar 5 grupos en 10 minutos', pasos: ['Muéstrale el anuncio con gancho y las reglas de Meta (sin marcas de Apple en accesorios no originales).', 'Supervisa que publique en 5 grupos locales en menos de 10 minutos.', 'Revisen juntos los primeros mensajes para cerrarlos por WhatsApp.'], copy: 'Checklist para tu nuevo asesor:\n• Foto real del equipo del catálogo.\n• Precio público claro + garantía de 90 días.\n• Cero marcas de Apple en accesorios no originales.\n• Llevar todo prospecto a WhatsApp.' },
    { id: 'lid-3', reqTrof: 250, t: 'Entrena a un asesor: Roleplay de 3 objeciones difíciles', pasos: ['Actúa como cliente pidiendo descuento, dudando de la garantía y pidiendo un modelo sin stock.', 'Evalúa que responda con precio fijo, revisión física y encargo con $1,000.', 'Anota 1 mejora concreta para su siguiente venta.'], copy: 'Guion de evaluación:\n1) ¿Defendió el precio público sin bajarlo?\n2) ¿Ofreció revisión en Efraín González Luna 2496?\n3) ¿Ofreció cable original o cargador Ugreen al cerrar?' },
    { id: 'lid-4', reqTrof: 350, t: 'Entrena a un asesor: Recluta y activa 1 revendedor nuevo', pasos: ['Envía el mensaje de invitación a 5 contactos con buena red en Guadalajara.', 'Explica comisiones y catálogo de asesores a quien responda.', 'Actívale su primera publicación hoy mismo.'], copy: 'Hola, en Mobstar Center estamos sumando asesores en Guadalajara para vender iPhones revisados con garantía (entrega inmediata y sobre encargo). Te pasamos catálogo listo con fotos y tú ganas por cada cierre. ¿Te paso los detalles?' },
    { id: 'lid-5', reqTrof: 500, t: 'Entrena a un asesor: Supervisa su primer cierre completo', pasos: ['Acompaña al asesor desde el primer WhatsApp hasta la entrega.', 'Verifica que revisen batería, pantalla, cámaras y cuenta frente al cliente.', 'Registra la venta en el panel y celebren el primer cierre.'], copy: 'Protocolo de entrega Mobstar:\n1. Revisión física de batería, pantalla, cámaras y bocinas.\n2. Confirmar sin cuenta anterior.\n3. Entregar garantía por escrito (90 días seminuevo / 1 año nuevo).\n4. Pedir reseña en Google.' },
    { id: 'lid-6', reqTrof: 650, t: 'Entrena a un asesor: Dirige el bloque semanal de historias y reels', pasos: ['Asigna 3 historias diarias al equipo con horarios 11:30, 14:30 y 17:00.', 'Revisa que las fotos y precios coincidan con el catálogo real.', 'Mide cuántos mensajes llegaron al final del día.'], copy: 'Rutina diaria del equipo:\n• 11:30 Historia equipo destacado del día\n• 14:30 Historia revisión / garantía en tienda\n• 17:00 Historia cierre con link a mobstarcenter.com y WhatsApp' }
  ];

  liderazgo.forEach((l, i) => {
    add({
      id: 'bat-' + l.id,
      cat: 'liderazgo',
      catLabel: 'Entrena Asesor',
      titulo: l.t,
      metaDinero: 'Red de Asesores · Crecimiento',
      durMin: 25,
      bonusMin: 15,
      trofeos: 60,
      bonusTrofeos: 25,
      xp: 100,
      monedas: 80,
      cofre: 'oro',
      reqTrofeos: l.reqTrof,
      img: (celulares[(i + 3) % celulares.length] || inv[0]).img || 'img/campana/c15-cuadrado.jpg',
      prodNombre: 'Desbloqueable · Liderazgo de asesores',
      esVenta: false,
      pasos: l.pasos,
      materiales: [{ titulo: 'Guía para entrenar al asesor', texto: l.copy }]
    });
  });

  // === 6. COMPLETAR HASTA 104 BATALLAS CON RETOS RELÁMPAGO DE SEMANA Y ROTACIÓN ===
  const extras = [
    ['Publica comparativa 14 ($6,300) vs 15 ($8,200) en IG y FB', 'redes', 'Renta ($6,500)'],
    ['Publica comparativa 15 Plus Azul vs Rosa ($8,700) en estados', 'redes', 'Sueldo Mario ($1,500/jue)'],
    ['Envía catálogo mobstarcenter.com a 10 contactos de WhatsApp', 'cierre', 'Abono semanal ($7,500)'],
    ['Actualiza 5 precios y fotos en Marketplace con stock real', 'grupos', 'Renta ($6,500)'],
    ['Graba historia de 15 s mostrando garantía por escrito', 'videos', 'Cochinito Mobstar'],
    ['Graba historia mostrando la fachada en Efraín González Luna 2496', 'videos', 'Renta ($6,500)'],
    ['Publica oferta de 14 cables trenzados originales en 5 grupos', 'grupos', 'Sueldo Mario ($1,500/jue)'],
    ['Cierra 1 encargo con anticipo de $1,000', 'cierre', 'Abono semanal ($7,500)'],
    ['Pide 3 reseñas en Google Maps a clientes pasados', 'redes', 'Cochinito Mobstar'],
    ['Responde todos los DMs de Instagram y pásalos a WhatsApp', 'cierre', 'Sueldo Mario ($1,500/jue)'],
    ['Arma paquete iPhone + cable trenzado + cargador Ugreen', 'combos', 'Cochinito Mobstar'],
    ['Publica top 3 equipos bajo $10,000 en 5 grupos de Zapopan', 'grupos', 'Abono semanal ($7,500)'],
    ['Publica top 3 equipos gama Pro/Air ($10,400–$15,200) en IG y FB', 'redes', 'Renta ($6,500)'],
    ['Graba demo rápida de revisión de batería en 20 segundos', 'videos', 'Cochinito Mobstar'],
    ['Contacta a 3 posibles revendedores en Guadalajara', 'grupos', 'Abono semanal ($7,500)'],
    ['Haz corte rápido de chats del día y agenda citas de mañana', 'cierre', 'Sueldo Mario ($1,500/jue)']
  ];
  let exIdx = 0;
  while (bank.length < 104) {
    const e = extras[exIdx % extras.length];
    const eq = celulares[exIdx % celulares.length] || inv[0];
    add({
      id: 'bat-rot-' + (exIdx + 1),
      cat: e[1],
      catLabel: e[1] === 'videos' ? 'Estudio Reels' : e[1] === 'grupos' ? 'Asalto Grupos' : e[1] === 'cierre' ? 'Cierre 1 Hora' : e[1] === 'combos' ? 'Combos y Acc.' : 'Blitz Redes',
      titulo: e[0] + (exIdx >= extras.length ? ' (Ronda ' + (Math.floor(exIdx / extras.length) + 1) + ')' : ''),
      metaDinero: e[2],
      durMin: e[1] === 'cierre' ? 45 : 15,
      bonusMin: e[1] === 'cierre' ? 25 : 10,
      trofeos: e[1] === 'cierre' ? 50 : 30,
      bonusTrofeos: 15,
      xp: e[1] === 'cierre' ? 80 : 50,
      monedas: e[1] === 'cierre' ? 60 : 35,
      cofre: e[1] === 'cierre' ? 'oro' : 'madera',
      img: eq.img || 'img/campana/c10-cuadrado.jpg',
      prodNombre: eq.nombre + ' · ' + fmtPrecio(eq.precio),
      esVenta: e[1] === 'cierre',
      pasos: [
        'Prepara el material listo de abajo y verifica precio público (' + fmtPrecio(eq.precio) + ').',
        'Ejecuta la misión completa sin distracciones antes de que acabe el reloj.',
        'Confirma resultados y toca Hecho para sumar trofeos.'
      ],
      materiales: [
        { titulo: 'Texto listo para usar', texto: GANCHOS_GRUPOS[exIdx % GANCHOS_GRUPOS.length] + '\n' + eq.nombre + ' — ' + fmtPrecio(eq.precio) + '\n' + COPY_FOOTER }
      ]
    });
    exIdx++;
  }

  return bank;
};

/* ---------- 4. Estado de batalla activa y rotación ---------- */
JM.ui = JM.ui || {};
JM.ui.arenaSub = JM.ui.arenaSub || 'batalla';
JM.ui.arenaCat = JM.ui.arenaCat || 'todas';
JM.ui.batallaActiva = null;
JM.ui.batallaIdx = 0;

function batallasCompletadasIds(pid) {
  return new Set((JM.S.partidas || []).filter(x => !x.ejemplo && x.personaId === pid && x.tipo === 'batalla_arena').map(x => x.refId));
}

JM.siguienteBatalla = function (p) {
  const bank = JM.generarBancoBatallas(p.rol);
  const j = JM.juegoDe(p.id);
  const hechas = batallasCompletadasIds(p.id);
  const disponibles = bank.filter(b => (!b.reqTrofeos || j.trofeos >= b.reqTrofeos));
  const pendientes = disponibles.filter(b => !hechas.has(b.id));
  const pool = pendientes.length ? pendientes : disponibles;
  const idx = ((JM.ui.batallaIdx || 0) % pool.length + pool.length) % pool.length;
  return { batalla: pool[idx], total: bank.length, disponibles: disponibles.length, hechas: hechas.size };
};

let arTimerInt = null;
function fmtReloj(seg) {
  const s = Math.max(0, Math.floor(seg));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

function detenerRelojArena() {
  if (arTimerInt) { clearInterval(arTimerInt); arTimerInt = null; }
}

function iniciarRelojArena() {
  detenerRelojArena();
  arTimerInt = setInterval(() => {
    const ba = JM.ui.batallaActiva;
    if (!ba || JM.ui.vista !== 'arena') { detenerRelojArena(); return; }
    const elapsed = Math.floor((Date.now() - ba.inicio) / 1000);
    const totalSeg = ba.batalla.durMin * 60;
    const bonusSeg = ba.batalla.bonusMin * 60;
    const left = Math.max(0, totalSeg - elapsed);
    const bonusLeft = Math.max(0, bonusSeg - elapsed);
    const clk = document.getElementById('arClock');
    if (clk) {
      clk.textContent = fmtReloj(left);
      clk.classList.toggle('warn', left <= 120);
    }
    const bp = document.getElementById('arBonusPill');
    if (bp) {
      if (bonusLeft > 0) {
        bp.classList.remove('off');
        bp.textContent = 'BONUS +' + ba.batalla.bonusTrofeos + ' TROFEOS · ' + fmtReloj(bonusLeft);
      } else {
        bp.classList.add('off');
        bp.textContent = 'Tiempo bonus terminado (sigue valiendo +' + ba.batalla.trofeos + ' trofeos)';
      }
    }
  }, 1000);
}

JM.iniciarBatallaArena = function (batallaId) {
  const p = JM.actual();
  if (!p) return;
  const bank = JM.generarBancoBatallas(p.rol);
  const j = JM.juegoDe(p.id);
  const b = (batallaId && bank.find(x => x.id === batallaId)) || JM.siguienteBatalla(p).batalla;
  if (!b) return;
  if (b.reqTrofeos && j.trofeos < b.reqTrofeos) {
    JM.toast('Necesitas ' + b.reqTrofeos + ' trofeos para desbloquear esta batalla.');
    return;
  }
  JM.ui.batallaActiva = {
    batalla: b,
    inicio: Date.now(),
    hechos: b.pasos.map(() => false),
    link: '',
    capturaNombre: ''
  };
  JM.ui.arenaSub = 'batalla';
  JM.sonido('clic');
  JM.render();
  iniciarRelojArena();
};

JM.completarBatallaArena = function () {
  const ba = JM.ui.batallaActiva;
  const p = JM.actual();
  if (!ba || !p) return;
  const b = ba.batalla;
  if (!ba.hechos.every(Boolean)) {
    JM.toast('Marca todos los objetivos antes de reclamar la victoria.');
    return;
  }
  detenerRelojArena();
  const elapsed = Math.floor((Date.now() - ba.inicio) / 1000);
  const conBonus = elapsed <= b.bonusMin * 60;
  const trofeosTotal = b.trofeos + (conBonus ? b.bonusTrofeos : 0);
  const j = JM.juegoDe(p.id);
  const antesArena = JM.arenaActual(j.trofeos).arena.num;

  j.trofeos += trofeosTotal;
  j.xp += b.xp;
  j.monedas += b.monedas;
  if (conBonus) j.gemas += 1;

  const cofreTipo = b.cofre || 'plata';
  const slotCofre = JM.otorgarCofre ? JM.otorgarCofre(p.id, cofreTipo) : -1;

  const detalle = [
    b.titulo,
    conBonus ? 'BONUS velocidad (+' + b.bonusTrofeos + ')' : '',
    ba.link ? 'Prueba: ' + ba.link : '',
    ba.capturaNombre ? 'Captura: ' + ba.capturaNombre : ''
  ].filter(Boolean).join(' · ');

  JM.S.partidas.push({
    id: JM.uid('bat'),
    personaId: p.id,
    fecha: JM.hoy(),
    tipo: 'batalla_arena',
    refId: b.id,
    trofeos: trofeosTotal,
    xp: b.xp,
    detalle: detalle,
    ejemplo: false
  });
  JM.S.feed.unshift({
    id: JM.uid('f'),
    fecha: JM.hoy(),
    personaId: p.id,
    texto: p.nombre + ' ganó batalla "' + b.titulo + '" (+' + trofeosTotal + ' trofeos' + (conBonus ? ' con bonus' : '') + ')',
    ejemplo: false
  });
  if (JM.revisarLogros) JM.revisarLogros(p.id);

  JM.ui.batallaActiva = null;
  JM.ui.batallaIdx = (JM.ui.batallaIdx || 0) + 1;
  JM.guardar();

  const despuesArena = JM.arenaActual(j.trofeos).arena;
  const subio = despuesArena.num > antesArena;
  JM.sonido(subio ? 'nivel' : 'trofeo');
  JM.render();

  // Mostrar overlay de victoria estilo Clash Royale
  const ov = document.getElementById('overlay');
  if (ov) {
    const sparks = Array.from({ length: 14 }, (_, k) => {
      const ang = (k / 14) * Math.PI * 2;
      const dist = 70 + (k % 3) * 35;
      return '<i class="ar-spark" style="left:50%;top:35%;--dx:' + Math.round(Math.cos(ang) * dist) + 'px;--dy:' + Math.round(Math.sin(ang) * dist) + 'px"></i>';
    }).join('');
    ov.innerHTML = '<div class="ar-victory" id="arVictoryCard">' +
      '<div class="ar-sparks">' + sparks + '</div>' +
      '<div class="ar-badge-live" style="margin-bottom:8px"><span class="ar-dot"></span>' + (conBonus ? 'VICTORIA RELÁMPAGO · BONUS ACTIVO' : 'BATALLA COMPLETADA') + '</div>' +
      '<h2 class="ar-victory-title">¡VICTORIA!</h2>' +
      '<p class="ar-victory-sub">' + JM.esc(b.titulo) + '</p>' +
      (subio ? '<div class="ar-tag bonus" style="display:inline-block;margin-bottom:10px;font-size:12px">SUBISTE A ARENA ' + despuesArena.num + ' · ' + JM.esc(despuesArena.nombre) + '</div>' : '') +
      '<div class="ar-rewards">' +
        '<div class="ar-rew gold"><b>+' + trofeosTotal + '</b><small>Trofeos' + (conBonus ? ' (+' + b.bonusTrofeos + ' bonus)' : '') + '</small></div>' +
        '<div class="ar-rew cyan"><b>+' + b.xp + '</b><small>XP Pase</small></div>' +
        '<div class="ar-rew"><b>+' + b.monedas + '</b><small>Monedas' + (conBonus ? ' · +1 gema' : '') + '</small></div>' +
      '</div>' +
      '<div class="ar-chest-pop">' +
        '<b style="color:#FDE68A;font-size:13px">' + (slotCofre >= 0 ? 'Recompensa: ' + JM.COFRES[cofreTipo].nombre + ' guardado en tu ranura' : 'Cofres llenos · Recompensa sumada a tus trofeos') + '</b>' +
        '<div style="font-size:11.5px;color:#E8EAEE;margin-top:3px">Tus trofeos totales: <b>' + j.trofeos + '</b> · Guardado en la nube</div>' +
      '</div>' +
      '<button class="ar-battle-btn" data-accion="cerrar-victoria-arena" style="padding:13px 16px;font-size:14px">CONTINUAR EN LA ARENA</button>' +
    '</div>';
    ov.hidden = false;
    ov.classList.add('on');
  }
};

/* ---------- 5. Render de la nueva pantalla Arena ---------- */
function renderCombate(p, ba) {
  const b = ba.batalla;
  const elapsed = Math.floor((Date.now() - ba.inicio) / 1000);
  const left = Math.max(0, b.durMin * 60 - elapsed);
  const bonusLeft = Math.max(0, b.bonusMin * 60 - elapsed);
  const doneCount = ba.hechos.filter(Boolean).length;
  const pct = Math.round((doneCount / b.pasos.length) * 100);
  const todoListo = doneCount === b.pasos.length;

  let html = '<section class="ar-combat" id="arCombat">' +
    '<div class="ar-combat-head">' +
      '<div class="ar-tags">' +
        '<span class="ar-tag">' + JM.esc(b.catLabel) + '</span>' +
        '<span class="ar-tag meta">' + JM.esc(b.metaDinero) + '</span>' +
      '</div>' +
      '<button class="ar-snd-btn" data-accion="salir-batalla-arena">Salir</button>' +
    '</div>' +
    '<h2 class="ar-stage-name" style="font-size:18px;margin:0"><span class="md-titulo">' + JM.esc(b.titulo) + '</span></h2>' +
    '<div class="ar-timer-box">' +
      '<div><div style="font-size:10px;color:#D7D9DC;text-transform:uppercase;letter-spacing:.08em">Tiempo restante</div><div id="arClock" class="ar-clock ' + (left <= 120 ? 'warn' : '') + '">' + fmtReloj(left) + '</div></div>' +
      '<div id="arBonusPill" class="ar-bonus-pill ' + (bonusLeft > 0 ? '' : 'off') + '">' +
        (bonusLeft > 0 ? 'BONUS +' + b.bonusTrofeos + ' TROFEOS · ' + fmtReloj(bonusLeft) : 'Tiempo bonus terminado (+' + b.trofeos + ' trofeos)') +
      '</div>' +
    '</div>' +
    '<div><div class="ar-prog-row"><span>Progreso de batalla</span><b>' + doneCount + ' de ' + b.pasos.length + ' (' + pct + '%)</b></div>' +
    '<div class="ar-prog-bar"><i data-w="' + pct + '" style="width:' + pct + '%"></i></div></div>';

  html += '<div class="ar-combat-cols">';
  // Columna 1: Objetivos
  html += '<div class="ar-steps">' +
    '<b style="font-size:12px;color:#BEC0C3;text-transform:uppercase;letter-spacing:.08em">Objetivos de la misión</b>' +
    b.pasos.map((paso, idx) =>
      '<button type="button" class="ar-step ' + (ba.hechos[idx] ? 'done' : '') + '" data-ar-paso="' + idx + '">' +
        '<span class="ar-step-box">' + (ba.hechos[idx] ? '✓' : (idx + 1)) + '</span>' +
        '<span>' + JM.esc(paso) + '</span>' +
      '</button>'
    ).join('') +
  '</div>';

  // Columna 2: Material listo + copiar
  html += '<div class="ar-kit">' +
    '<div class="ar-kit-prod">' +
      '<img src="' + JM.esc(b.img) + '" alt="' + JM.esc(b.prodNombre) + '">' +
      '<div><b style="font-size:13px;color:#FFF;display:block">' + JM.esc(b.prodNombre) + '</b><small style="color:#D7D9DC">Todo listo para copiar y ejecutar</small></div>' +
    '</div>' +
    b.materiales.map((m, mi) =>
      '<div class="ar-copy-block">' +
        '<div class="ar-copy-head"><b>' + JM.esc(m.titulo) + '</b>' +
        '<button type="button" class="ar-copy-btn" data-ar-copiar="' + mi + '">Copiar</button></div>' +
        '<p class="ar-copy-text">' + JM.esc(m.texto) + '</p>' +
      '</div>'
    ).join('') +
    (b.esVenta
      ? '<button type="button" class="btn sec" data-accion="ir-registrar-venta-panel" style="width:100%">Registrar venta en el panel</button>'
      : '') +
  '</div>';
  html += '</div>'; // ar-combat-cols

  // Prueba simple + botón victoria
  html += '<div class="ar-proof">' +
    '<label for="arProofLink">Prueba simple (opcional): pega el link de tu publicación o chat</label>' +
    '<input id="arProofLink" type="url" placeholder="https://instagram.com/... o nota rápida" value="' + JM.esc(ba.link || '') + '">' +
    '<div class="ar-file-row">' +
      '<label class="ar-file-lbl" for="arProofFile">Subir captura (opcional)</label>' +
      '<input id="arProofFile" type="file" accept="image/*" style="display:none">' +
      '<small id="arProofFileName" style="color:#A7F3D0;font-size:11.5px">' + (ba.capturaNombre ? 'Adjunta: ' + JM.esc(ba.capturaNombre) : 'No obligatorio') + '</small>' +
    '</div>' +
  '</div>';

  html += '<button type="button" class="ar-win-btn" id="arBtnVictoria" data-accion="completar-batalla-arena" ' + (todoListo ? '' : 'disabled') + '>' +
    (todoListo ? 'HECHO · RECLAMAR VICTORIA (+' + (b.trofeos + (bonusLeft > 0 ? b.bonusTrofeos : 0)) + ' TROFEOS)' : 'MARCA TODOS LOS OBJETIVOS (' + doneCount + '/' + b.pasos.length + ')') +
  '</button></section>';

  setTimeout(iniciarRelojArena, 0);
  return html;
}

JM.vistaArena = function (p) {
  const j = JM.juegoDe(p.id);
  const arInfo = JM.arenaActual(j.trofeos);
  const ar = arInfo.arena;
  const sig = arInfo.siguiente;
  const pctArena = sig ? Math.min(100, Math.round(((j.trofeos - ar.trofeos) / Math.max(1, sig.trofeos - ar.trofeos)) * 100)) : 100;
  const sub = JM.ui.arenaSub || 'batalla';
  const sonidoOn = !!JM.S.config.sonido;

  let html = '<div class="ar-wrap">';

  // Logo Mobstar Center grande en el inicio de Arena
  html += '<section class="ar-brand">' +
    '<div class="mobstar-word ar-brand-logo" role="img" aria-label="MOBSTAR">MOBSTAR</div>' +
    '<div class="ar-brand-row">' +
      '<span class="ar-badge-live"><span class="ar-dot"></span>ARENA DE NEGOCIOS · ' + (p.rol === 'dueno' ? 'DUEÑO' : 'MODO MARIO') + '</span>' +
      '<button type="button" class="ar-snd-btn ' + (sonidoOn ? 'on' : '') + '" data-accion="toggle-sonido-arena">Sonido: ' + (sonidoOn ? 'ON' : 'OFF') + '</button>' +
    '</div>' +
  '</section>';

  // Si hay batalla activa, mostrarla de inmediato
  if (JM.ui.batallaActiva) {
    html += renderCombate(p, JM.ui.batallaActiva);
    html += '</div>';
    return html;
  }

  // Navegación interna de Arena
  const nextInfo = JM.siguienteBatalla(p);
  html += '<div class="tabs">' +
    '<button class="' + (sub === 'batalla' ? 'on' : '') + '" data-arenasub="batalla">Batalla</button>' +
    '<button class="' + (sub === 'camino' ? 'on' : '') + '" data-arenasub="camino">Arenas</button>' +
    '<button class="' + (sub === 'banco' ? 'on' : '') + '" data-arenasub="banco">Banco (' + nextInfo.total + ')</button>' +
    '<button class="' + (sub === 'pase' ? 'on' : '') + '" data-arenasub="pase">Pase y Logros</button>' +
  '</div>';

  if (sub === 'batalla') {
    const b = nextInfo.batalla;
    html += '<div class="ar-home-grid">';
    // Escenario de Arena actual
    html += '<section class="ar-stage">' +
      '<div class="ar-stage-top">' +
        '<span class="ar-stage-kicker">Arena ' + ar.num + ' de ' + JM.ARENAS.length + '</span>' +
        '<span class="ar-trophy-pill" id="arTrophyCount">' + j.trofeos + ' TROFEOS</span>' +
      '</div>' +
      '<div class="ar-art-box">' + JM.ilustracionArena(ar.num) + '</div>' +
      '<h2 class="ar-stage-name"><span class="md-titulo">' + JM.esc(ar.nombre) + '</span></h2>' +
      '<p class="ar-stage-sub">' + JM.esc(ar.hito) + '</p>' +
      '<div class="ar-prog-row"><span>' + (sig ? 'Siguiente: Arena ' + sig.num + ' · ' + JM.esc(sig.nombre) : 'Arena máxima alcanzada') + '</span><b>' + (sig ? j.trofeos + ' / ' + sig.trofeos : '100%') + '</b></div>' +
      '<div class="ar-prog-bar"><i data-w="' + pctArena + '"></i></div>' +
    '</section>';

    // Tarjeta de siguiente batalla + botón gigante INICIAR BATALLA
    html += '<section class="ar-stage" style="display:flex;flex-direction:column;justify-content:space-between">' +
      '<div>' +
        '<div class="ar-stage-top" style="margin-bottom:8px">' +
          '<span class="ar-stage-kicker">Siguiente misión lista</span>' +
          '<button type="button" class="ar-snd-btn" data-accion="rotar-batalla-arena">Otra misión</button>' +
        '</div>' +
        '<div class="ar-next-card">' +
          '<img class="ar-next-img" src="' + JM.esc(b.img) + '" alt="' + JM.esc(b.prodNombre) + '">' +
          '<div class="ar-next-info">' +
            '<div class="ar-tags">' +
              '<span class="ar-tag">' + JM.esc(b.catLabel) + '</span>' +
              '<span class="ar-tag meta">' + JM.esc(b.metaDinero) + '</span>' +
              '<span class="ar-tag bonus">+' + b.trofeos + ' (+' + b.bonusTrofeos + ' bonus)</span>' +
            '</div>' +
            '<h3 class="ar-next-title">' + JM.esc(b.titulo) + '</h3>' +
            '<p class="ar-next-meta">' + b.durMin + ' min · Bonus si terminas en &lt; ' + b.bonusMin + ' min · ' + JM.esc(b.prodNombre) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="ar-cta-zone">' +
        '<button type="button" class="ar-battle-btn" id="btnIniciarBatalla" data-accion="iniciar-batalla-arena" data-batalla-id="' + JM.esc(b.id) + '">' +
          '<span>INICIAR BATALLA</span>' +
          '<small>' + b.pasos.length + ' objetivos · hasta +' + (b.trofeos + b.bonusTrofeos) + ' trofeos</small>' +
        '</button>' +
        '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:#D7D9DC;padding:0 4px">' +
          '<span>Batallas ganadas: <b>' + nextInfo.hechas + '</b></span>' +
          '<span>Banco activo: <b>' + nextInfo.total + ' misiones</b></span>' +
        '</div>' +
      '</div>' +
    '</section>';
    html += '</div>'; // ar-home-grid
  } else if (sub === 'camino') {
    html += '<section class="ar-road">' + JM.ARENAS.map(a => {
      const desb = j.trofeos >= a.trofeos;
      const actual = ar.id === a.id;
      const recl = j.arenasReclamadas.includes(a.id);
      return '<div class="ar-road-card ' + (actual ? 'actual' : desb ? 'desbloqueada' : 'bloqueada') + '">' +
        '<div class="ar-stage-top" style="margin:0"><b style="color:#FFF;font-family:Orbitron,sans-serif;font-size:14px">Arena ' + a.num + ' · ' + JM.esc(a.nombre) + '</b><span class="ar-tag ' + (desb ? 'bonus' : '') + '">' + a.trofeos + ' trofeos</span></div>' +
        '<div class="ar-road-art">' + JM.ilustracionArena(a.num) + '</div>' +
        '<p class="ar-stage-sub" style="margin:0">' + JM.esc(a.hito) + '</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">' +
          '<small style="color:#D7D9DC">Premio: +' + a.premio.monedas + ' mon · +' + a.premio.gemas + ' gem · ' + JM.COFRES[a.premio.cofre].nombre + '</small>' +
          (desb && !recl ? '<button class="btn mini" data-reclamar-arena="' + a.id + '">Reclamar</button>' : (recl ? '<span class="ar-tag meta">Reclamado</span>' : '<span style="font-size:11px;color:#A4A6A8">Faltan ' + Math.max(0, a.trofeos - j.trofeos) + ' trofeos</span>')) +
        '</div></div>';
    }).join('') + '</section>';
  } else if (sub === 'banco') {
    const bank = JM.generarBancoBatallas(p.rol);
    const cat = JM.ui.arenaCat || 'todas';
    const cats = [
      ['todas', 'Todas (' + bank.length + ')'],
      ['redes', 'Redes'],
      ['videos', 'Videos/Reels'],
      ['grupos', '5 Grupos'],
      ['cierre', 'Cierre 1h'],
      ['combos', 'Combos'],
      ['academia', p.rol === 'dueno' ? 'Entrenamiento' : 'Academia Mario'],
      ['liderazgo', 'Entrena Asesor']
    ];
    const filtradas = cat === 'todas' ? bank : bank.filter(b => b.cat === cat);
    const hechas = batallasCompletadasIds(p.id);

    html += '<div class="ar-bank-filters">' + cats.map(([k, n]) =>
      '<button type="button" class="ar-chip ' + (cat === k ? 'on' : '') + '" data-arenacat="' + k + '">' + n + '</button>'
    ).join('') + '</div>';

    html += '<div class="ar-bank-grid">' + filtradas.slice(0, 40).map(b => {
      const bloq = !!(b.reqTrofeos && j.trofeos < b.reqTrofeos);
      const hecha = hechas.has(b.id);
      return '<article class="ar-bcard ' + (bloq ? 'locked' : '') + '">' +
        '<img src="' + JM.esc(b.img) + '" alt="" loading="lazy">' +
        '<div class="ar-bcard-body">' +
          '<div class="ar-tags">' +
            '<span class="ar-tag">' + JM.esc(b.catLabel) + '</span>' +
            '<span class="ar-tag meta">' + JM.esc(b.metaDinero) + '</span>' +
            (hecha ? '<span class="ar-tag bonus">Ganada</span>' : '') +
            (bloq ? '<span class="ar-tag mario">Desbloquea con ' + b.reqTrofeos + ' trof</span>' : '') +
          '</div>' +
          '<b style="font-size:13px;color:#FFF;display:block;line-height:1.25">' + JM.esc(b.titulo) + '</b>' +
          '<div class="ar-bcard-foot">' +
            '<small style="color:#D7D9DC">' + b.durMin + ' min · +' + b.trofeos + '/+' + b.bonusTrofeos + ' bonus</small>' +
            (bloq ? '' : '<button type="button" class="btn mini" data-accion="iniciar-batalla-arena" data-batalla-id="' + JM.esc(b.id) + '">Jugar</button>') +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('') + '</div>';
    if (filtradas.length > 40) {
      html += '<p class="muted" style="text-align:center;font-size:12px">Mostrando 40 de ' + filtradas.length + ' batallas en esta categoría. Usa los filtros o toca "Otra misión" en Batalla para rotar las ' + bank.length + ' misiones.</p>';
    }
  } else {
    // Pase y logros
    const nv = JM.nivelPase(j.xp);
    html += '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center">' +
      '<h2 class="fut" style="margin:0">Pase de temporada · ' + JM.MESES[new Date().getMonth()] + '</h2>' +
      '<span class="ar-tag meta">' + JM.diasFinTemporada() + ' días</span></div>' +
      '<p class="muted" style="margin:4px 0 8px">Nivel <b>' + nv + ' de 30</b> · ' + j.xp + ' XP acumulado.</p>' +
      '<div class="barra" style="margin-bottom:12px"><i data-w="' + (nv / 30 * 100) + '"></i></div>' +
      '<div class="pase-lista">' + JM.PASE_TIERS.slice(0, 12).map(t => {
        const desb = j.xp >= t.xpReq;
        const recl = j.paseReclamado.includes(t.nivel);
        return '<div class="pase-tier ' + (desb && !recl ? 'listo' : '') + (recl ? ' reclamado' : '') + '">' +
          '<div class="tier-num">' + t.nivel + '</div>' +
          '<div><b>' + t.premio.texto + '</b><small style="display:block;color:var(--gris)">' + t.xpReq + ' XP</small></div>' +
          (desb && !recl ? '<button class="btn mini" data-reclamar-pase="' + t.nivel + '">Cobrar</button>' : (recl ? '<span class="muted">Cobrado</span>' : '<span class="muted">Bloq</span>')) +
          '</div>';
      }).join('') + '</div></section>';

    html += '<section class="card"><h2 class="fut">Logros (' + j.logros.length + '/' + JM.LOGROS.length + ')</h2>' +
      '<div class="logros-grid">' + JM.LOGROS.map(lg => {
        const ok = j.logros.includes(lg.id);
        return '<div class="logro ' + (ok ? 'ok' : 'pend') + '"><b>' + lg.nombre + '</b><span class="muted" style="font-size:11px">' + lg.desc + '</span>' +
          '<div style="margin-top:6px;font-size:11px;font-weight:700;color:var(--morado)">' + (ok ? 'Desbloqueado' : '+' + lg.monedas + ' mon · +' + lg.gemas + ' gem') + '</div></div>';
      }).join('') + '</div></section>';
  }

  html += '</div>';
  return html;
};

/* ---------- 6. Eventos de la Arena ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-arenasub],[data-arenacat],[data-ar-paso],[data-ar-copiar],[data-accion]');
  if (!el) return;

  if (el.dataset.arenasub) {
    JM.ui.arenaSub = el.dataset.arenasub;
    JM.render();
    return;
  }
  if (el.dataset.arenacat) {
    JM.ui.arenaCat = el.dataset.arenacat;
    JM.render();
    return;
  }
  if (el.dataset.arPaso !== undefined && JM.ui.batallaActiva) {
    const idx = Number(el.dataset.arPaso);
    JM.ui.batallaActiva.hechos[idx] = !JM.ui.batallaActiva.hechos[idx];
    JM.sonido('clic');
    JM.render();
    return;
  }
  if (el.dataset.arCopiar !== undefined && JM.ui.batallaActiva) {
    const m = JM.ui.batallaActiva.batalla.materiales[Number(el.dataset.arCopiar)];
    if (m && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(m.texto).catch(() => {});
    }
    el.textContent = 'Copiado';
    el.classList.add('ok');
    JM.toast('Texto copiado listo para pegar');
    setTimeout(() => { el.textContent = 'Copiar'; el.classList.remove('ok'); }, 1800);
    return;
  }

  const acc = el.dataset.accion;
  if (acc === 'iniciar-batalla-arena') {
    JM.iniciarBatallaArena(el.dataset.batallaId || null);
  } else if (acc === 'rotar-batalla-arena') {
    JM.ui.batallaIdx = (JM.ui.batallaIdx || 0) + 1;
    JM.sonido('clic');
    JM.render();
  } else if (acc === 'salir-batalla-arena') {
    detenerRelojArena();
    JM.ui.batallaActiva = null;
    JM.render();
  } else if (acc === 'completar-batalla-arena') {
    JM.completarBatallaArena();
  } else if (acc === 'cerrar-victoria-arena') {
    JM.cerrarOverlay();
    JM.render();
  } else if (acc === 'toggle-sonido-arena') {
    JM.S.config.sonido = !JM.S.config.sonido;
    JM.guardar();
    if (JM.S.config.sonido) JM.sonido('clic');
    JM.render();
  } else if (acc === 'ir-registrar-venta-panel') {
    try {
      if (window.parent && window.parent !== window && window.parent.abrirCobrar) {
        window.parent.abrirCobrar();
        return;
      }
    } catch (_) {}
    JM.ir('registrar');
  }
});

document.addEventListener('input', e => {
  if (e.target && e.target.id === 'arProofLink' && JM.ui.batallaActiva) {
    JM.ui.batallaActiva.link = e.target.value.trim();
  }
});

document.addEventListener('change', e => {
  if (e.target && e.target.id === 'arProofFile' && JM.ui.batallaActiva) {
    const f = e.target.files && e.target.files[0];
    if (f) {
      JM.ui.batallaActiva.capturaNombre = f.name;
      const lbl = document.getElementById('arProofFileName');
      if (lbl) lbl.textContent = 'Adjunta: ' + f.name;
    }
  }
});

})(window.JM);
