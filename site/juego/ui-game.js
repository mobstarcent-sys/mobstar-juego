/* Juego Mobstar v2 - Pantallas del juego (Lobby, Cofres, Cartas, Arena, Clan/Liga/Ruleta, Tienda, Stats, Jugar) */
window.JM = window.JM || {};
(function (JM) {
'use strict';

JM.ICO = {
  trofeo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/></svg>',
  moneda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 10.5c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.7-2.5 2-2.5.8-2.5 2 1.1 2 2.5 2 2.5-.8 2.5-2"/></svg>',
  gema: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><polygon points="6 3 18 3 22 9 12 21 2 9 6 3"/><polyline points="2 9 22 9"/><polyline points="12 21 8 9 12 3 16 9 12 21"/></svg>',
  llama: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.3 2.2c.6 3.1-1.3 5.2-2.5 6.8-.9 1.2-1.3 2.4-1.3 3.7 0 2 1.5 3.6 3.5 3.6s3.5-1.6 3.5-3.6c0-1.1-.4-2.2-1-3.1 2.2 1.2 3.8 3.6 3.8 6.4 0 3.7-2.9 6.3-6.3 6.3S5.7 19.7 5.7 16c0-4.6 3.3-7.7 5.3-10.3.6-.8 1-1.9 1.3-3.5z"/></svg>',
  sonidoOn: '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
  sonidoOff: '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  perfil: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>',
  inicio: '<svg viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  cartas: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  arena: '<svg viewBox="0 0 24 24"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/></svg>',
  clan: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/></svg>',
  tienda: '<svg viewBox="0 0 24 24"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  finanzas: '<svg viewBox="0 0 24 24"><path d="M5 11a7 6 0 0 1 14 0v1a7 6 0 0 1-3 4.6V19h-3v-1.5h-2V19H8v-2.4A7 6 0 0 1 5 12z"/><path d="M9 7.5h5"/></svg>',
  ajustes: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>',
  mas: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'
};

JM.svgCofre = function (tipo, grande) {
  const pal = {
    madera: ['#B07D4F', '#8C5E35', '#E7D4B5'],
    plata:  ['#B1B3B6', '#7B7C7E', '#ECEEF2'],
    oro:    ['#E8B931', '#B3800A', '#FFF4C2'],
    magico: ['#A8AAAD', '#727375', '#EDEFF3'],
    clan:   ['#909294', '#525253', '#E7EAED'],
    reclutador: ['#A3A5A7', '#666768', '#F1F3F7']
  }[tipo] || ['#A8AAAD', '#727375', '#EDEFF3'];
  const sz = grande ? 136 : 42;
  return '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" fill="none">' +
    '<rect x="8" y="24" width="48" height="30" rx="8" fill="' + pal[1] + '" stroke="' + pal[2] + '" stroke-width="2.5"/>' +
    '<path d="M8 26c0-8 6-14 14-14h20c8 0 14 6 14 14v4H8v-4z" fill="' + pal[0] + '" stroke="' + pal[2] + '" stroke-width="2.5"/>' +
    '<rect x="8" y="27" width="48" height="6" fill="' + pal[2] + '"/>' +
    '<rect x="27" y="24" width="10" height="14" rx="3" fill="#FFFFFF" stroke="' + pal[1] + '" stroke-width="2"/>' +
    '<circle cx="32" cy="31" r="2.2" fill="' + pal[1] + '"/>' +
    '</svg>';
};

JM.formatoTiempo = function (ms) {
  if (ms <= 0) return 'Listo';
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60), r = s % 60;
  return m > 0 ? m + 'm ' + JM.pad(r) + 's' : r + 's';
};

/* ---------- Top HUD + Owner quick strip ---------- */
JM.hud = function (p) {
  const j = JM.juegoDe(p.id);
  const np = JM.nivelPersona(p.id);
  const ar = JM.arenaActual(j.trofeos).arena;
  const iniciales = p.nombre.slice(0, 2).toUpperCase();
  const canjesPend = JM.S.canjes.filter(c => c.estatus === 'pendiente').length;
  let html = '<header class="hud">' +
    '<div class="hud-izq"><div class="avatar">' + JM.esc(iniciales) + '<span class="nv-tag">' + (np.idx + 1) + '</span></div>' +
    '<div class="hud-nombre"><b>' + JM.esc(p.nombre) + '</b><small>' + JM.ROLES[p.rol] + ' · A' + ar.num + '</small></div></div>' +
    '<div class="hud-recursos">' +
    '<span class="res-pill trof" title="Trofeos">' + JM.ICO.trofeo + j.trofeos + '</span>' +
    '<span class="res-pill mon" title="Monedas Mobstar">' + JM.ICO.moneda + j.monedas + '</span>' +
    '<span class="res-pill gem" title="Gemas">' + JM.ICO.gema + j.gemas + '</span>' +
    '<button class="ico-btn" data-accion="toggle-sonido" title="Sonido">' + (JM.S.config.sonido ? JM.ICO.sonidoOn : JM.ICO.sonidoOff) + '</button>' +
    '<button class="ico-btn" data-accion="cambiar" title="Cambiar perfil">' + JM.ICO.perfil + '</button>' +
    '</div></header>';

  if (p.rol === 'dueno') {
    const v = JM.ui.vista;
    html += '<div class="owner-strip">' +
      '<button class="' + (v === 'finanzas' ? 'on' : '') + '" data-ir="finanzas">' + JM.ICO.finanzas + 'Finanzas</button>' +
      '<button class="' + (v === 'registrar' ? 'on' : '') + '" data-ir="registrar">' + JM.ICO.mas + 'Venta' + (canjesPend ? ' (' + canjesPend + ')' : '') + '</button>' +
      '<button class="' + (v === 'ajustes' ? 'on' : '') + '" data-ir="ajustes">' + JM.ICO.ajustes + 'Ajustes</button>' +
      '</div>';
  }
  if (JM.S.ejemploActivo) {
    html += '<div class="banner"><span><span class="ejemplo">Ejemplo</span> Datos de muestra activos para probar.</span>' +
      (p.rol === 'dueno' ? '<button class="btn mini sec" data-accion="borrar-ejemplo">Borrar ejemplos</button>' : '') + '</div>';
  }
  return html;
};

JM.barraNav = function (actual) {
  const tabs = [
    { id: 'inicio', nombre: 'Inicio', ico: 'inicio' },
    { id: 'cartas', nombre: 'Cartas', ico: 'cartas' },
    { id: 'arena', nombre: 'Arena', ico: 'arena' },
    { id: 'clan', nombre: 'Clan', ico: 'clan' },
    { id: 'tienda', nombre: 'Tienda', ico: 'tienda' },
    { id: 'stats', nombre: 'Stats', ico: 'stats' }
  ];
  return '<nav class="nav">' + tabs.map(t => '<button class="' + (actual === t.id ? 'on' : '') + '" data-ir="' + t.id + '">' + JM.ICO[t.ico] + '<span>' + t.nombre + '</span></button>').join('') + '</nav>';
};

/* ---------- Pantalla de perfiles ---------- */
JM.vistaPerfiles = function () {
  const personas = JM.S.equipo.filter(x => x.activo);
  return '<div class="hud"><div class="hud-izq"><div class="avatar">M</div><div class="hud-nombre"><b class="fut">Juego Mobstar</b><small>Misiones, cofres y finanzas</small></div></div></div>' +
    '<section class="hero"><div class="kicker fut">Mobstar Center · v2</div><div class="nivel fut">Elige tu perfil</div><div class="sub">Cada jugador ve sus trofeos, cofres y cartas. Las finanzas son solo para el dueño.</div></section>' +
    '<div class="perfil">' + personas.map(p => {
      const suc = JM.S.sucursales.find(s => s.id === p.sucursalId);
      const j = JM.juegoDe(p.id);
      const ar = JM.arenaActual(j.trofeos).arena;
      return '<button data-perfil="' + p.id + '"><span class="ico">' + (p.rol === 'dueno' ? JM.ICO.finanzas : JM.ICO.arena) + '</span>' +
        '<span><b>' + JM.esc(p.nombre) + ' ' + (p.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') + '</b>' +
        '<small>' + JM.ROLES[p.rol] + (suc ? ' · ' + JM.esc(suc.nombre) : '') + ' · Arena ' + ar.num + ' (' + j.trofeos + ' trofeos)' + (p.codigoEnlace ? ' · ?asesor=' + JM.esc(p.codigoEnlace) : '') + '</small></span></button>';
    }).join('') + '</div>' +
    '<div class="nota">Prototipo: por ahora se entra eligiendo perfil. El acceso con PIN real llegará cuando se integre al panel.</div>';
};

/* ---------- 1. LOBBY (Inicio) ---------- */
JM.vistaInicio = function (p) {
  JM.actualizarCofres(p.id);
  const j = JM.juegoDe(p.id);
  const arInfo = JM.arenaActual(j.trofeos);
  const ar = arInfo.arena, sig = arInfo.siguiente;
  const pctArena = sig ? JM.clamp((j.trofeos - ar.trofeos) / (sig.trofeos - ar.trofeos) * 100, 0, 100) : 100;
  const ev = JM.eventoActivo();
  const racha = JM.racha(p.id);
  const loginPend = j.ultimoLogin !== JM.hoy();
  const diaLogin = (j.loginRacha || 0);
  const nvPase = JM.nivelPase(j.xp);
  const pendientesHoy = p.rol === 'dueno'
    ? JM.misionesDuenoHoy(p.id).filter(t => !JM.cumplida(t.id, p.id, JM.hoy())).length
    : JM.misionesDe(p.id, JM.hoy()).filter(t => t.frecuencia !== 'semanal' && !t.opcional && !JM.cumplida(t.id, p.id, JM.hoy())).length;

  let html = JM.hud(p);

  if (ev) {
    html += '<div class="evento-bar"><div><b class="fut">' + ev.nombre + '</b><small>' + ev.desc + '</small></div><span class="badge-x2">XP x' + ev.multXP + '</span></div>';
  }

  // Hero Lobby: Arena + Trofeos + Racha
  html += '<section class="hero">' +
    '<div class="lobby-top"><div><div class="kicker fut">Arena ' + ar.num + ' · ' + JM.ligaDe(j.trofeos).liga.nombre + '</div>' +
    '<div class="nivel fut">' + ar.nombre + '</div>' +
    '<div class="sub">' + (sig ? (sig.trofeos - j.trofeos) + ' trofeos para ' + sig.nombre : 'Arena máxima alcanzada') + '</div>' +
    '<div class="streak-pill">' + JM.ICO.llama + ' Racha de ' + racha + (racha === 1 ? ' día' : ' días') + '</div></div>' +
    '<div class="arena-crest">' + JM.ICO.arena + '</div></div>' +
    '<div class="barra clara" style="margin-top:12px"><i data-w="' + pctArena + '"></i></div>' +
    '<div style="display:flex;justify-content:space-between;font-size:11px;opacity:.9;margin-top:6px"><span>Pase de temporada: Nivel ' + nvPase + ' / 30</span><span>Quedan ' + JM.diasFinTemporada() + ' días</span></div>' +
    '</section>';

  // Botón gigante JUGAR
  html += '<button class="btn-jugar" data-ir="jugar">' +
    '<span>JUGAR<small>' + (p.rol === 'dueno' ? 'Tus 3 misiones del mediodía y partidas' : (pendientesHoy > 0 ? pendientesHoy + ' misiones pendientes hoy' : 'Todas las misiones base hechas · juega extras')) + '</small></span>' +
    '<span class="play-badge">ENTRAR</span></button>';

  // Espacios de cofres (4)
  html += '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center">' +
    '<h2 class="fut" style="margin:0">Espacios de cofres</h2>' +
    '<button class="btn mini sec" data-ir="clan" data-subtab="ruleta">Ruleta (' + (j.girosRuleta || 0) + ')</button></div>' +
    '<div class="cofres-grid">' + j.cofres.map((c, idx) => {
      if (!c) return '<div class="cofre-slot vacio"><span>Espacio libre</span></div>';
      const def = JM.COFRES[c.tipo] || JM.COFRES.madera;
      const rest = c.estado === 'abriendo' ? Math.max(0, c.desbloqueaEn - Date.now()) : 0;
      const cta = c.estado === 'listo'
        ? '<button class="cofre-cta" data-abrir-cofre="' + idx + '">Abrir</button>'
        : (c.estado === 'abriendo'
          ? '<small class="timer" data-hasta="' + c.desbloqueaEn + '">' + JM.formatoTiempo(rest) + '</small>'
          : '<button class="cofre-cta sec" data-iniciar-cofre="' + idx + '">Desbloquear</button>');
      return '<div class="cofre-slot ' + def.clase + ' ' + c.estado + '" ' + (c.estado === 'listo' ? 'data-abrir-cofre="' + idx + '"' : '') + '>' +
        JM.svgCofre(c.tipo, false) + '<b>' + def.nombre.replace('Cofre de ', '') + '</b>' + cta + '</div>';
    }).join('') + '</div></section>';

  // Premio por entrar cada día (7 días)
  html += '<section class="card suave"><div style="display:flex;justify-content:space-between;align-items:center">' +
    '<h2 class="fut" style="margin:0">Premio diario</h2><span class="muted">Día ' + Math.min(7, diaLogin + (loginPend ? 1 : 0)) + ' / 7</span></div>' +
    '<div class="login-dias">' + [1,2,3,4,5,6,7].map(d => {
      const cls = d <= diaLogin ? 'hecho' : (d === diaLogin + 1 && loginPend ? 'hoy' : '');
      const lbl = d === 7 ? 'Oro' : (d === 3 ? 'Plata' : '+' + (15 + d * 10));
      return '<div class="login-dia ' + cls + '">D' + d + '<b>' + lbl + '</b></div>';
    }).join('') + '</div>' +
    (loginPend ? '<button class="btn" data-accion="reclamar-login">Reclamar premio de hoy</button>' : '<p class="muted" style="margin:0">Ya reclamaste el premio de hoy. Vuelve mañana para no perder tu racha.</p>') +
    '</section>';

  // Si es asesor externo, mostrar su enlace personal ?asesor=codigo
  if (p.rol === 'asesor_externo' && p.codigoEnlace) {
    const link = 'https://mobstarcenter.com/?asesor=' + p.codigoEnlace;
    html += '<section class="card"><h2 class="fut">Tu enlace de ventas</h2>' +
      '<p class="muted" style="margin:0">Comparte este enlace. Cada venta que entre por aquí se acredita a tu cuenta y suma trofeos.</p>' +
      '<div class="enlace-box"><code>' + JM.esc(link) + '</code><button class="check" data-copiar-texto="' + JM.esc(link) + '">Copiar</button></div></section>';
  }

  // Dueño: resumen rápido de cochinito + equipos sin vender
  if (p.rol === 'dueno') {
    const c = JM.cochinito();
    const lentos = JM.equiposLentos();
    html += '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center">' +
      '<h2 class="fut" style="margin:0">Cochinito · Nivel ' + c.actualNivel.n + '</h2>' +
      '<button class="btn mini sec" data-ir="finanzas">Ver finanzas</button></div>' +
      '<p style="margin:6px 0"><b>' + JM.money(c.actualNivel.avance) + '</b> de ' + JM.money(c.actualNivel.meta) + ' (' + Math.round(c.actualNivel.avance / Math.max(1, c.actualNivel.meta) * 100) + '%)</p>' +
      '<div class="barra"><i data-w="' + JM.clamp(c.actualNivel.avance / Math.max(1, c.actualNivel.meta) * 100, 0, 100) + '"></i></div>' +
      (lentos.length ? '<p class="neg" style="font-size:12px;margin:8px 0 0"><b>Alerta:</b> ' + lentos.length + ' equipos llevan ' + JM.S.config.diasAlertaEquipo + ' días o más sin venderse.</p>' : '') +
      '</section>';
  } else {
    // Asesor / Externo: resumen rápido de su ganancia propia (NUNCA costos)
    const vs = JM.S.ventas.filter(v => (v.vendedorId === p.id || v.enlaceAsesorId === p.id) && JM.mesDe(v.fecha) === JM.mesDe(JM.hoy()));
    const gan = vs.reduce((a, v) => a + JM.gananciaMario(v), 0);
    html += '<section class="card"><h2 class="fut">Tu ganancia este mes</h2>' +
      '<div class="grande">' + JM.money(gan) + '</div>' +
      '<p class="muted" style="margin:0">' + vs.length + ' ventas acreditadas (precio final menos precio base). Toca Jugar para ver el detalle y tus bonos.</p></section>';
  }

  return html;
};

/* ---------- 2. JUGAR (Misiones del día, Partidas rápidas, Quiz, Contenido) ---------- */
JM.vistaJugar = function (p) {
  const tab = JM.ui.jugarTab || 'misiones';
  let html = JM.hud(p);
  html += '<div class="tabs">' +
    '<button class="' + (tab === 'misiones' ? 'on' : '') + '" data-jugartab="misiones">Misiones</button>' +
    '<button class="' + (tab === 'partidas' ? 'on' : '') + '" data-jugartab="partidas">Partida rápida</button>' +
    '<button class="' + (tab === 'contenido' ? 'on' : '') + '" data-jugartab="contenido">Contenido</button>' +
    (p.rol !== 'dueno' ? '<button class="' + (tab === 'ganancia' ? 'on' : '') + '" data-jugartab="ganancia">Mi ganancia</button>' : '') +
    '</div>';

  if (tab === 'misiones') {
    html += JM.vistaMisionesV5(p);
  } else if (tab === 'partidas') {
    const tr = JM.S.config.trofeos;
    const acciones = [
      { tipo: 'seguimiento', nombre: 'Seguimiento a cliente', desc: 'Escribiste a un prospecto o cliente de 24 h', pts: tr.seguimiento },
      { tipo: 'historia', nombre: 'Historia publicada', desc: 'Estado de WhatsApp o historia de Instagram', pts: tr.historia },
      { tipo: 'reel', nombre: 'Reel grabado o publicado', desc: 'Video corto de entrega, unboxing o revisión', pts: tr.reel },
      { tipo: 'resena', nombre: 'Reseña en Google obtenida', desc: 'Un cliente dejó su reseña real en Google', pts: tr.resena },
      { tipo: 'encargo', nombre: 'Encargo cerrado ($1,000)', desc: 'Cliente apartó un modelo por encargo', pts: tr.encargo }
    ];
    html += '<section class="card"><h2 class="fut">Registrar partida rápida</h2>' +
      '<p class="muted" style="margin:0 0 10px">Cada acción real suma trofeos, XP del pase, monedas y puede darte un cofre.</p>' +
      '<div class="lista">' + acciones.map(a => '<div class="item"><div><b>' + a.nombre + '</b><small>' + a.desc + '</small></div>' +
        '<button class="btn mini" data-partida="' + a.tipo + '" data-detalle="' + JM.esc(a.nombre) + '">+' + a.pts + ' trof</button></div>').join('') + '</div>' +
      (p.rol === 'dueno' ? '<button class="btn sec" style="margin-top:10px" data-ir="registrar">Registrar una venta completa</button>' : '') +
      '</section>';
  } else if (tab === 'contenido') {
    html += JM.vistaContenido(p);
  } else if (tab === 'ganancia') {
    html += JM.vistaGananciaAsesor(p);
  }
  return html;
};

JM.tarjetaMision = function (t, pid, numIdx) {
  const ok = !!JM.cumplida(t.id, pid, JM.hoy());
  const tr = JM.S.config.trofeos[t.accion] || t.puntos;
  return '<article class="mision ' + (ok ? 'hecha' : '') + '"><img src="' + t.foto + '" alt="Equipo" loading="lazy"><div>' +
    '<h3>' + (numIdx ? numIdx + '. ' : '') + JM.esc(t.titulo) + '</h3>' +
    '<div class="pts">+' + tr + ' trofeos · +' + t.puntos + ' pts · ' + (JM.CATEGORIAS[t.categoria] || t.categoria) + '</div>' +
    '<p class="paso"><b>Haz esto:</b> ' + JM.esc(t.paso || '') + '</p>' +
    (t.ejemplo ? '<div class="copiable"><small>Ejemplo para copiar</small><div class="texto-copia">' + JM.esc(t.ejemplo) + '</div><button class="check" data-copiar-mision="' + t.id + '">Copiar texto</button></div>' : '') +
    '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">' +
    (t.evidencia === 'quiz' ? '<button class="check" data-ir="cartas" data-subtab="quiz">Ir al quiz</button>' : '') +
    '<button class="check ' + (ok ? 'on' : '') + '" data-cumplir="' + t.id + '" data-persona="' + pid + '">' + (ok ? 'Hecho' : 'Marcar hecho') + '</button>' +
    '</div></div></article>';
};

JM.vistaContenido = function (p) {
  const d = JM.parseD(JM.hoy());
  const diaIdx = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  const r = JM.ui.retoId ? JM.RETOS_CONTENIDO.find(x => x.id === JM.ui.retoId) : JM.RETOS_CONTENIDO[diaIdx % JM.RETOS_CONTENIDO.length];
  const hecho = JM.S.retos.find(x => x.personaId === p.id && x.fecha === JM.hoy() && x.retoId === r.id);
  const lunes = JM.lunesDe(JM.hoy());
  const reels = JM.S.partidas.filter(x => x.tipo === 'reel' && x.fecha >= lunes && x.fecha <= JM.addDias(lunes, 6)).length;
  return '<section class="card"><h2 class="fut">Reto de creatividad</h2>' +
    '<img class="reto-foto" src="' + r.foto + '" alt="Equipo" style="margin-top:8px">' +
    '<h3 style="margin:10px 0 4px">' + r.nombre + '</h3><p class="muted" style="margin:0">' + r.desc + '</p>' +
    '<details open><summary>Pasos</summary><ol class="muted" style="padding-left:18px;margin:6px 0 0">' + r.pasos.map(x => '<li>' + JM.esc(x) + '</li>').join('') + '</ol></details>' +
    '<div class="regla"><b>Regla de marca:</b> los accesorios que no son originales nunca llevan nombres ni logos de Apple. Usa nombres genéricos como "Audífonos inalámbricos tipo Pro" o "Cargador magnético compatible con iPhone". Sin letras de grado en publicaciones.</div>' +
    '<label for="reto_nota">¿Qué grabaste o preparaste?</label><textarea id="reto_nota" rows="2" placeholder="Anota tu idea">' + JM.esc(hecho ? hecho.nota : '') + '</textarea>' +
    '<button class="btn" style="margin-top:10px" data-accion="guardar-reto" data-reto="' + r.id + '">' + (hecho ? 'Actualizar reto' : 'Guardar reto (+trofeos)') + '</button>' +
    '<div class="seg" style="margin-top:10px">' + JM.RETOS_CONTENIDO.map(x => '<button class="' + (x.id === r.id ? 'on' : '') + '" data-reto-ver="' + x.id + '">' + x.nombre + '</button>').join('') + '</div>' +
    '<p class="muted" style="margin:10px 0 0">Reels del equipo esta semana: <b>' + reels + ' de 3</b>. El miércoles es día de grabación (XP x2).</p></section>';
};

JM.vistaGananciaAsesor = function (p) {
  const vs = JM.S.ventas.filter(v => v.vendedorId === p.id || v.enlaceAsesorId === p.id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const mes = vs.filter(v => JM.mesDe(v.fecha) === JM.mesDe(JM.hoy()));
  const total = mes.reduce((a, v) => a + JM.gananciaMario(v), 0);
  const b = JM.S.config.bonos, bx = JM.bonosDe(p.id);
  const abs = JM.S.apartados.filter(a => a.estatus === 'apartado');
  return '<section class="card"><h2 class="fut">Mi ganancia por ventas</h2>' +
    '<div class="grande">' + JM.money(total) + '</div>' +
    '<p class="muted" style="margin:0 0 10px">Tu ganancia es el precio final de venta menos el precio base. Nunca se muestran costos.</p>' +
    (vs.length ? '<div class="lista">' + vs.slice(0, 12).map(v => '<div class="item"><div><b>' + JM.esc(v.modelo) + '</b> ' + (v.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
      '<small>' + JM.fechaLarga(v.fecha) + ' · base ' + JM.money(JM.precioBaseDe(v)) + ' · final ' + JM.money(v.precio) + '</small></div>' +
      '<div class="der ' + (JM.gananciaMario(v) < 0 ? 'neg' : 'pos') + '">' + JM.money(JM.gananciaMario(v)) + '</div></div>').join('') + '</div>' : '<p class="muted">Aún no hay ventas acreditadas.</p>') + '</section>' +
    '<section class="card"><h2 class="fut">Bonos por valor agregado</h2>' +
    '<div class="lista"><div class="item"><div>Accesorio agregado</div><div class="der">' + bx.acc + ' × ' + JM.money(b.accesorio) + '</div></div>' +
    '<div class="item"><div>Encargo cerrado</div><div class="der">' + bx.enc + ' × ' + JM.money(b.encargo) + '</div></div>' +
    '<div class="item"><div>Seguimiento convertido en venta</div><div class="der">' + bx.seg + ' × ' + JM.money(b.seguimiento) + '</div></div></div>' +
    (b.esEjemplo ? '<p class="muted" style="margin:8px 0 0"><span class="ejemplo">Ejemplo</span> Montos configurables por el dueño.</p>' : '') + '</section>' +
    '<section class="card"><h2 class="fut">Apartados (7 días)</h2>' +
    (abs.length ? '<div class="lista" style="margin-bottom:8px">' + abs.map(a => '<div class="item"><div><b>' + JM.esc(a.modelo) + '</b><small>' + JM.esc(a.cliente) + ' · vence ' + a.vence + '</small></div><button class="check" data-apartado-ok="' + a.id + '">Pagado</button></div>').join('') : '<p class="muted">Sin apartados activos.</p>') +
    '<div class="grid2"><div><label for="ap_modelo">Modelo</label><input id="ap_modelo" placeholder="iPhone 16 Pro"></div><div><label for="ap_cliente">Cliente</label><input id="ap_cliente" placeholder="Nombre"></div></div>' +
    '<label for="ap_anticipo">Anticipo</label><input id="ap_anticipo" inputmode="decimal" placeholder="$">' +
    '<button class="btn sec" style="margin-top:10px" data-accion="guardar-apartado">Anotar apartado</button></section>';
};

/* ---------- 3. CARTAS COLECCIONABLES + QUIZ ---------- */
JM.vistaCartas = function (p) {
  const tab = JM.ui.cartasTab || 'album';
  const j = JM.juegoDe(p.id);
  const desb = Object.values(j.cartas).filter(c => c.copias > 0).length;
  let html = JM.hud(p);
  html += '<div class="tabs"><button class="' + (tab === 'album' ? 'on' : '') + '" data-cartastab="album">Álbum (' + desb + '/' + JM.MODELOS.length + ')</button>' +
    '<button class="' + (tab === 'quiz' ? 'on' : '') + '" data-cartastab="quiz">Quiz de modelos</button></div>';

  if (tab === 'album') {
    const filtro = JM.ui.filtroRar || 'todas';
    html += '<div class="seg" style="margin-bottom:10px">' +
      [['todas','Todas'],['comun','Común'],['rara','Rara'],['epica','Épica'],['legendaria','Legendaria']].map(([k, lbl]) =>
        '<button class="' + (filtro === k ? 'on' : '') + '" data-rar="' + k + '">' + lbl + '</button>').join('') + '</div>';
    html += '<p class="muted" style="margin:0 0 10px">Toca cualquier carta para voltearla y ver la ficha del equipo. Sube de nivel vendiendo el modelo o pasando su quiz.</p>';
    const lista = JM.MODELOS.filter(m => filtro === 'todas' || m.rareza === filtro);
    html += '<div class="album-grid">' + lista.map(m => {
      const c = j.cartas[m.id] || { copias: 0, nivel: 0 };
      const nv = JM.nivelCarta(c.copias);
      const sig = JM.copiasSigNivel(c.copias);
      const pct = sig ? JM.clamp(c.copias / sig * 100, 0, 100) : 100;
      const flipped = JM.ui.flipped && JM.ui.flipped[m.id];
      return '<div class="carta-wrap rar-' + m.rareza + (flipped ? ' flipped' : '') + '" data-flip="' + m.id + '"><div class="carta-inner">' +
        '<div class="carta-cara front"><div class="carta-top"><span class="rar-pill">' + JM.RAREZAS[m.rareza].nombre + '</span><span class="nv-pill">' + (nv > 0 ? 'Nv ' + nv : 'Bloq') + '</span></div>' +
        '<img class="carta-img" src="' + m.img + '" alt="' + JM.esc(m.nombre) + '" style="' + (nv === 0 ? 'filter:grayscale(1) opacity(.5)' : '') + '">' +
        '<div><div class="carta-nom">' + JM.esc(m.nombre) + '</div><div class="barra" style="height:6px;margin:5px 0 3px"><i data-w="' + pct + '"></i></div><small class="muted" style="font-size:10px">' + c.copias + (sig ? ' / ' + sig + ' copias' : ' copias · Máx') + '</small></div></div>' +
        '<div class="carta-cara back"><div class="carta-top"><span class="rar-pill">' + JM.esc(m.nombre) + '</span><span class="nv-pill">Ficha</span></div>' +
        '<div class="carta-spec"><div><span>Cámaras</span><span>' + JM.esc(m.camaras) + '</span></div>' +
        '<div><span>Pantalla</span><span>' + JM.esc(m.pantalla) + '</span></div>' +
        '<div><span>Rasgo</span><span>' + JM.esc(m.rasgo) + '</span></div></div>' +
        '<p class="muted" style="font-size:10px;margin:4px 0">' + JM.esc(m.dato) + ' (El dueño puede verificar estos datos.)</p>' +
        '<button class="btn mini" data-quiz-modelo="' + m.id + '">Practicar quiz</button></div>' +
        '</div></div>';
    }).join('') + '</div>';
  } else {
    html += JM.vistaQuiz(p);
  }
  return html;
};

JM.nuevaPregunta = function (usadas, forzadoId) {
  let m = forzadoId ? JM.modeloPorId(forzadoId) : null;
  if (!m) {
    let i = 0;
    do { m = JM.MODELOS[Math.floor(Math.random() * JM.MODELOS.length)]; i++; } while (usadas.includes(m.id) && i < 20);
  }
  const tipos = ['modelo', 'camaras', 'rasgo'];
  const tipo = forzadoId ? 'rasgo' : tipos[Math.floor(Math.random() * tipos.length)];
  let pregunta, correcta, opciones;
  if (tipo === 'modelo') {
    pregunta = '¿Qué modelo es?'; correcta = m.nombre;
    opciones = [correcta, ...JM.MODELOS.filter(x => x.id !== m.id).sort(() => Math.random() - .5).slice(0, 3).map(x => x.nombre)];
  } else if (tipo === 'camaras') {
    pregunta = '¿Cómo son las cámaras traseras del ' + m.nombre + '?'; correcta = m.camaras;
    opciones = [...new Set([correcta, '3 cámaras traseras', '2 cámaras traseras en diagonal', '2 cámaras traseras en vertical', '1 cámara trasera en barra delgada'])].slice(0, 4);
  } else {
    pregunta = '¿Qué rasgo ayuda a reconocer el ' + m.nombre + '?'; correcta = m.rasgo;
    const otras = [...new Set(JM.MODELOS.filter(x => x.id !== m.id && x.rasgo !== m.rasgo).map(x => x.rasgo))].sort(() => Math.random() - .5).slice(0, 3);
    opciones = [correcta, ...otras];
  }
  opciones = [...new Set(opciones)].sort(() => Math.random() - .5);
  return { modelo: m, pregunta, correcta, opciones, elegida: null };
};

JM.vistaQuiz = function (p) {
  if (!JM.ui.quiz) JM.ui.quiz = { n: 0, aciertos: 0, usadas: [], actual: null, total: 5, terminado: false };
  const q = JM.ui.quiz;
  if (q.terminado) {
    return '<section class="card" style="text-align:center"><h2 class="fut">Quiz terminado</h2>' +
      '<div class="grande">' + q.aciertos + ' / ' + q.total + '</div>' +
      '<p class="muted">Ganaste trofeos, XP y copias de carta por los modelos que acertaste.</p>' +
      '<button class="btn" data-accion="quiz-reiniciar">Jugar otro quiz</button></section>';
  }
  if (!q.actual) { q.actual = JM.nuevaPregunta(q.usadas, q.forzadoId); q.forzadoId = null; q.usadas.push(q.actual.modelo.id); }
  const a = q.actual;
  return '<section class="card"><div style="display:flex;justify-content:space-between"><h2 class="fut" style="margin:0">Reto de modelos</h2><span class="muted">Pregunta ' + (q.n + 1) + ' / ' + q.total + '</span></div>' +
    '<div class="barra" style="margin:8px 0 12px"><i data-w="' + (q.n / q.total * 100) + '"></i></div>' +
    '<img class="quiz-foto" src="' + a.modelo.img + '" alt="iPhone">' +
    '<p style="font-weight:700;margin:10px 0 0">' + JM.esc(a.pregunta) + '</p>' +
    '<div class="opciones">' + a.opciones.map(o => {
      let cls = '';
      if (a.elegida != null) { if (o === a.correcta) cls = 'ok'; else if (o === a.elegida) cls = 'mal'; }
      return '<button class="' + cls + '" data-quiz="' + JM.esc(o) + '" ' + (a.elegida != null ? 'disabled' : '') + '>' + JM.esc(o) + '</button>';
    }).join('') + '</div>' +
    (a.elegida != null ? '<div class="ficha"><b>' + JM.esc(a.modelo.nombre) + '</b><div><span>Cámaras</span><span>' + JM.esc(a.modelo.camaras) + '</span></div><div><span>Pantalla</span><span>' + JM.esc(a.modelo.pantalla) + '</span></div><div><span>Rasgo</span><span>' + JM.esc(a.modelo.rasgo) + '</span></div></div>' +
      '<button class="btn" style="margin-top:10px" data-accion="quiz-siguiente">' + (q.n + 1 >= q.total ? 'Ver resultado' : 'Siguiente') + '</button>' : '') + '</section>';
};

/* ---------- 4. ARENA (Camino de Arenas + Pase de Temporada + Logros) ---------- */
JM.vistaArena = function (p) {
  const tab = JM.ui.arenaTab || 'camino';
  const j = JM.juegoDe(p.id);
  const arInfo = JM.arenaActual(j.trofeos);
  let html = JM.hud(p);
  html += '<div class="tabs"><button class="' + (tab === 'camino' ? 'on' : '') + '" data-arenatab="camino">Camino</button>' +
    '<button class="' + (tab === 'pase' ? 'on' : '') + '" data-arenatab="pase">Pase (30)</button>' +
    '<button class="' + (tab === 'logros' ? 'on' : '') + '" data-arenatab="logros">Logros (' + j.logros.length + ')</button></div>';

  if (tab === 'camino') {
    html += '<section class="card suave"><h2 class="fut">Camino de Arenas</h2>' +
      '<p class="muted" style="margin:0 0 12px">Tus trofeos actuales: <b>' + j.trofeos + '</b>. Cada arena representa un hito real de Mobstar Center.</p>' +
      '<div class="arena-track">' + JM.ARENAS.map(a => {
        const desb = j.trofeos >= a.trofeos;
        const actual = arInfo.arena.id === a.id;
        const recl = j.arenasReclamadas.includes(a.id);
        return '<div class="arena-nodo ' + (desb ? 'desbloqueada ' : 'bloqueada ') + (actual ? 'actual' : '') + '">' +
          '<div class="arena-head"><b>Arena ' + a.num + ' · ' + a.nombre + '</b><span>' + a.trofeos + ' trof</span></div>' +
          '<p class="muted" style="margin:4px 0 8px">' + a.hito + '</p>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
          '<small class="muted">Premio: +' + a.premio.monedas + ' mon, +' + a.premio.gemas + ' gem, ' + JM.COFRES[a.premio.cofre].nombre + '</small>' +
          (desb && !recl ? '<button class="btn mini" data-reclamar-arena="' + a.id + '">Reclamar</button>' : (recl ? '<span class="ejemplo">Reclamado</span>' : '<span class="muted">Bloqueada</span>')) +
          '</div></div>';
      }).join('') + '</div></section>';
  } else if (tab === 'pase') {
    const nv = JM.nivelPase(j.xp);
    html += '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center">' +
      '<h2 class="fut" style="margin:0">Pase de temporada · ' + JM.MESES[new Date().getMonth()] + '</h2>' +
      '<span class="ejemplo">' + JM.diasFinTemporada() + ' días</span></div>' +
      '<p class="muted" style="margin:4px 0 8px">Nivel <b>' + nv + ' de 30</b> · ' + j.xp + ' XP acumulado. Todas las acciones dan XP.</p>' +
      '<div class="barra" style="margin-bottom:12px"><i data-w="' + (nv / 30 * 100) + '"></i></div>' +
      '<div class="pase-lista">' + JM.PASE_TIERS.map(t => {
        const desb = j.xp >= t.xpReq;
        const recl = j.paseReclamado.includes(t.nivel);
        return '<div class="pase-tier ' + (desb && !recl ? 'listo' : '') + (recl ? ' reclamado' : '') + '">' +
          '<div class="tier-num">' + t.nivel + '</div>' +
          '<div><b>' + t.premio.texto + '</b><small style="display:block;color:var(--gris)">' + t.xpReq + ' XP</small></div>' +
          (desb && !recl ? '<button class="btn mini" data-reclamar-pase="' + t.nivel + '">Cobrar</button>' : (recl ? '<span class="muted">Cobrado</span>' : '<span class="muted">Bloq</span>')) +
          '</div>';
      }).join('') + '</div></section>';
  } else {
    html += '<section class="card"><h2 class="fut">Logros e insignias</h2>' +
      '<p class="muted" style="margin:0 0 10px">Cada logro desbloqueado otorga monedas y gemas.</p>' +
      '<div class="logros-grid">' + JM.LOGROS.map(lg => {
        const ok = j.logros.includes(lg.id);
        return '<div class="logro ' + (ok ? 'ok' : 'pend') + '"><b>' + lg.nombre + '</b><span class="muted" style="font-size:11px">' + lg.desc + '</span>' +
          '<div style="margin-top:6px;font-size:11px;font-weight:700;color:var(--morado)">' + (ok ? 'Desbloqueado' : '+' + lg.monedas + ' mon · +' + lg.gemas + ' gem') + '</div></div>';
      }).join('') + '</div></section>';
  }
  return html;
};

/* ---------- 5. CLAN MOBSTAR + LIGA DE ASESORES + RULETA DE PREMIOS ---------- */
JM.vistaClan = function (p) {
  const tab = JM.ui.clanTab || 'clan';
  const j = JM.juegoDe(p.id);
  let html = JM.hud(p);
  html += '<div class="tabs"><button class="' + (tab === 'clan' ? 'on' : '') + '" data-clantab="clan">Clan</button>' +
    '<button class="' + (tab === 'liga' ? 'on' : '') + '" data-clantab="liga">Liga</button>' +
    '<button class="' + (tab === 'ruleta' ? 'on' : '') + '" data-clantab="ruleta">Ruleta (' + (j.girosRuleta || 0) + ')</button></div>';

  if (tab === 'clan') {
    const cl = JM.clanSemana();
    const yaRecl = j.clanReclamadoSemana === cl.semana;
    const miSem = JM.statsSemana(0, p.id), miAnt = JM.statsSemana(-1, p.id);
    const tabla = JM.tablaLiga('semana');

    html += '<section class="hero"><div class="kicker fut">Meta cooperativa semanal</div>' +
      '<div class="nivel fut">Clan Mobstar</div>' +
      '<div class="sub">Ventas del equipo esta semana: <b>' + cl.ventas + ' de ' + cl.meta + '</b> (' + cl.pct + '%)</div>' +
      '<div class="barra clara" style="margin:10px 0"><i data-w="' + cl.pct + '"></i></div>' +
      (cl.completo && !yaRecl ? '<button class="btn" style="background:#fff;color:var(--morado)" data-accion="reclamar-clan">Abrir Cofre de Clan</button>' :
        (yaRecl ? '<div class="sub">Cofre de Clan de esta semana ya abierto.</div>' : '<div class="sub">Al llegar a ' + cl.meta + ' ventas se abre un Cofre de Clan para todos.</div>')) +
      '</section>';

    // Tú vs tu semana pasada
    html += '<section class="card"><h2 class="fut">Tú vs tu semana pasada</h2>' +
      '<div class="grid2"><div class="stat"><small>Tus trofeos esta semana</small><b>' + miSem.trofeos + '</b></div><div class="stat"><small>Semana pasada</small><b>' + miAnt.trofeos + '</b></div></div>' +
      '<p class="muted" style="margin:8px 0 0">' + (miSem.trofeos > miAnt.trofeos ? 'Ya superaste tu semana pasada.' : 'Te faltan ' + Math.max(1, miAnt.trofeos - miSem.trofeos + 1) + ' trofeos para superar tu semana pasada.') + '</p></section>';

    // Tabla semanal amigable
    html += '<section class="card"><h2 class="fut">Tabla semanal del equipo</h2><div class="lista">' +
      tabla.map((r, i) => '<div class="item"><div><b>' + (i + 1) + '. ' + JM.esc(r.persona.nombre) + '</b> ' + (r.persona.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
        '<small>' + JM.ROLES[r.persona.rol] + ' · ' + r.ventas + ' ventas · ' + r.reclutados + ' reclutados</small></div>' +
        '<div class="der">' + r.trofeosPeriodo + ' trof<br><span class="liga-badge liga-' + r.liga.id + '">' + r.liga.nombre + '</span></div></div>').join('') +
      '</div></section>';

    // Actividad del clan
    html += '<section class="card"><h2 class="fut">Actividad reciente del clan</h2><div class="lista">' +
      JM.S.feed.slice(0, 10).map(f => '<div class="item"><div>' + JM.esc(f.texto) + '<small>' + JM.fechaLarga(f.fecha) + '</small></div></div>').join('') +
      '</div></section>';
  } else if (tab === 'liga') {
    const per = JM.ui.ligaPeriodo || 'semana';
    const tabla = JM.tablaLiga(per);
    const miLiga = JM.ligaDe(j.trofeos);
    html += '<section class="card suave"><div style="display:flex;justify-content:space-between;align-items:center">' +
      '<h2 class="fut" style="margin:0">Liga de Asesores</h2>' +
      '<div class="seg" style="width:160px"><button class="' + (per === 'semana' ? 'on' : '') + '" data-ligaper="semana" style="padding:6px">Semana</button>' +
      '<button class="' + (per === 'mes' ? 'on' : '') + '" data-ligaper="mes" style="padding:6px">Mes</button></div></div>' +
      '<p class="muted" style="margin:6px 0 10px">Tu rango actual: <span class="liga-badge liga-' + miLiga.liga.id + '">' + miLiga.liga.nombre + '</span> · ' + miLiga.liga.bono + '</p>' +
      '<div class="lista">' + tabla.map((r, i) => '<div class="item"><div><b>#' + (i + 1) + ' ' + JM.esc(r.persona.nombre) + '</b> ' + (r.persona.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
        '<small>' + r.ventas + ' ventas · ' + r.reclutados + ' reclutas · ' + r.segs + ' seg · ' + r.resenas + ' reseñas</small></div>' +
        '<div class="der"><span class="liga-badge liga-' + r.liga.id + '">' + r.liga.nombre + '</span><br><small>' + r.puntaje + ' pts</small></div></div>').join('') +
      '</div></section>';

    html += '<section class="card"><h2 class="fut">Rangos y beneficios de la Liga</h2><div class="lista">' +
      JM.LIGAS.map(l => '<div class="item"><div><span class="liga-badge liga-' + l.id + '">' + l.nombre + '</span><small>' + l.bono + '</small></div><div class="der">' + l.puntos + ' trof</div></div>').join('') +
      '</div><p class="muted" style="margin:10px 0 0"><b>Cofre de Reclutador:</b> cuando invitas a un asesor nuevo y cierra su primera venta, recibes automáticamente un Cofre de Reclutador y +1 giro de Ruleta.</p></section>';
  } else {
    // Ruleta de premios
    const segs = JM.S.config.ruleta || JM.RULETA_BASE;
    const fp = JM.fondoPremios();
    const ang = JM.ui.ruletaAng || 0;
    const n = segs.length, step = 360 / n;
    const slices = segs.map((s, i) => {
      const a0 = (i * step - 90) * Math.PI / 180, a1 = ((i + 1) * step - 90) * Math.PI / 180;
      const x0 = 136 + 132 * Math.cos(a0), y0 = 136 + 132 * Math.sin(a0);
      const x1 = 136 + 132 * Math.cos(a1), y1 = 136 + 132 * Math.sin(a1);
      const mid = ((i + 0.5) * step - 90) * Math.PI / 180;
      const tx = 136 + 84 * Math.cos(mid), ty = 136 + 84 * Math.sin(mid);
      const rot = (i + 0.5) * step;
      return '<path d="M136,136 L' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' A132,132 0 0,1 ' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' Z" fill="' + (s.color || '#F0F2F6') + '" stroke="#FFFFFF" stroke-width="2"/>' +
        '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" dominant-baseline="middle" font-size="9.5" font-weight="700" fill="#151515" transform="rotate(' + rot.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ')">' + JM.esc(s.nombre.slice(0, 14)) + '</text>';
    }).join('');

    html += '<section class="card suave" style="text-align:center"><h2 class="fut">Ruleta de premios</h2>' +
      '<p class="muted" style="margin:0">Tienes <b>' + (j.girosRuleta || 0) + '</b> ' + ((j.girosRuleta || 0) === 1 ? 'giro disponible' : 'giros disponibles') + '. Ganas giros al cumplir la meta semanal, llegar a 5 ventas o cuando tu reclutado cierra su primera venta.</p>' +
      '<div class="ruleta-wrap"><div class="ruleta-puntero"></div>' +
      '<svg id="ruleta-disco" class="ruleta-disco" viewBox="0 0 272 272" style="transform:rotate(' + ang + 'deg)">' + slices + '</svg>' +
      '<button class="ruleta-centro" data-accion="girar-ruleta" ' + ((j.girosRuleta || 0) <= 0 ? 'disabled' : '') + '>GIRAR</button></div>' +
      (JM.ui.ruletaRes ? '<div class="resultado buena" style="text-align:left"><b>Resultado: ' + JM.esc(JM.ui.ruletaRes.seg.nombre) + '</b><br>' + JM.esc(JM.ui.ruletaRes.mensaje) + '</div>' : '') +
      '<div class="nota" style="text-align:left"><b>Regla del fondo seguro:</b> ' + (p.rol === 'dueno' ? 'los premios en efectivo o físicos salen del fondo de premios (' + fp.pct + '% de la utilidad arriba de gastos fijos)' : 'los premios en efectivo o físicos salen del fondo de premios del negocio') + ' y requieren aprobación del dueño. Si el fondo no alcanza, la ruleta los cambia automáticamente por monedas, gemas y un cofre.</div>' +
      '</section>';
  }
  return html;
};

/* ---------- 6. TIENDA DE PREMIOS REALES (con seguridad de fondo) ---------- */
JM.vistaTienda = function (p) {
  const j = JM.juegoDe(p.id);
  const fp = JM.fondoPremios();
  const esDueno = p.rol === 'dueno';
  let html = JM.hud(p);

  html += '<section class="pool-box"><h2 class="fut" style="color:var(--morado3);margin:0 0 6px">Fondo seguro de premios reales</h2>';
  if (esDueno) {
    html += '<div style="display:flex;justify-content:space-between;align-items:baseline"><b>Disponible: ' + JM.money(fp.disponible) + '</b><span class="muted">Regla: ' + fp.pct + '% sobre gastos fijos</span></div>' +
      '<div class="barra" style="margin:8px 0"><i data-w="' + fp.pctGastos + '"></i></div>' +
      '<p class="muted" style="margin:0">Gastos fijos del mes cubiertos al <b>' + fp.pctGastos + '%</b> (' + JM.money(Math.max(0, fp.neto)) + ' de ' + JM.money(fp.meta) + '). Solo cuando superas ' + JM.money(fp.meta) + ', el ' + fp.pct + '% del excedente entra a este fondo. Los premios en dinero quedan bloqueados hasta que el fondo los cubra.</p>';
  } else {
    html += '<div class="barra" style="margin:8px 0"><i data-w="' + fp.pctGastos + '"></i></div>' +
      '<p class="muted" style="margin:0">Avance del equipo para activar premios en efectivo este mes: <b>' + fp.pctGastos + '%</b>. Los premios en dinero se desbloquean automáticamente cuando el negocio supera su meta del mes. Todos los canjes los aprueba el dueño.</p>';
  }
  html += '</section>';

  html += '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 class="fut" style="margin:0">Canjear monedas</h2><span class="res-pill mon">' + JM.ICO.moneda + j.monedas + '</span></div>' +
    '<div style="margin-top:10px">' + JM.S.premios.filter(x => x.activo).map(pr => {
      const faltaFondo = pr.requiereFondo && fp.disponible < JM.num(pr.costoPesos);
      const faltaMon = j.monedas < JM.num(pr.monedas);
      const bloq = faltaFondo || faltaMon;
      return '<div class="premio ' + (faltaFondo ? 'bloqueado' : '') + '"><div><b>' + JM.esc(pr.nombre) + ' ' + (pr.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') + '</b>' +
        '<small>' + JM.esc(pr.desc) + '</small>' +
        (faltaFondo ? '<small class="neg">Bloqueado: el fondo de premios aún no cubre este premio.</small>' : '<small class="pos">Disponible para solicitar canje</small>') +
        '</div><button class="btn mini ' + (bloq ? 'sec' : '') + '" data-canjear="' + pr.id + '" ' + (bloq ? 'disabled' : '') + '>' + pr.monedas + ' mon</button></div>';
    }).join('') + '</div></section>';

  // Canjes pendientes y aprobados
  const canjes = esDueno ? JM.S.canjes : JM.S.canjes.filter(c => c.personaId === p.id);
  html += '<section class="card"><h2 class="fut">' + (esDueno ? 'Canjes del equipo (aprobación)' : 'Mis canjes') + '</h2>' +
    (canjes.length ? '<div class="lista">' + canjes.slice(0, 15).map(c => {
      const per = JM.persona(c.personaId);
      return '<div class="item"><div><b>' + JM.esc(c.premioNombre) + '</b><small>' + (per ? JM.esc(per.nombre) + ' · ' : '') + JM.fechaLarga(c.fecha) + ' · ' + c.estatus + '</small></div>' +
        (esDueno && c.estatus === 'pendiente'
          ? '<div style="display:flex;gap:5px"><button class="check on" data-aprobar-canje="' + c.id + '">Aprobar</button><button class="check" data-rechazar-canje="' + c.id + '">No</button></div>'
          : '<span class="ejemplo">' + c.estatus + '</span>') + '</div>';
    }).join('') + '</div>' : '<p class="muted">Todavía no hay canjes registrados.</p>') + '</section>';

  return html;
};

/* ---------- 7. ESTADÍSTICAS (Gráficas SVG por semana) ---------- */
JM.graficaBarras = function (titulo, datos, formato, color) {
  const max = Math.max(1, ...datos.map(d => Math.abs(d.val)));
  const W = 320, H = 128, padB = 22, padT = 18;
  const bw = 44, gap = (W - bw * datos.length) / (datos.length + 1);
  const bars = datos.map((d, i) => {
    const h = Math.max(4, Math.round(Math.max(0, d.val) / max * (H - padB - padT)));
    const x = gap + i * (bw + gap), y = H - padB - h;
    return '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="7" fill="' + (color || '#727375') + '" opacity="' + (i === datos.length - 1 ? '1' : '.62') + '"/>' +
      '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#151515">' + formato(d.val) + '</text>' +
      '<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" fill="#6A6B6C">' + d.lbl + '</text>';
  }).join('');
  return '<section class="card"><h2 class="fut">' + titulo + '</h2><div class="chart-box"><svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '">' + bars + '</svg></div></section>';
};

JM.vistaStats = function (p) {
  const esDueno = p.rol === 'dueno';
  const pid = esDueno ? null : p.id;
  const sems = [-3, -2, -1, 0].map(off => JM.statsSemana(off, pid));
  const totalSegs = sems.reduce((a, s) => a + s.segs, 0);
  const totalConv = sems.reduce((a, s) => a + s.segConv, 0);
  const convPct = totalSegs > 0 ? Math.round(totalConv / totalSegs * 100) : 0;
  const totalVentas = sems.reduce((a, s) => a + s.ventas, 0);
  const totalAcc = sems.reduce((a, s) => a + s.accesorios, 0);

  let html = JM.hud(p);
  html += '<div class="grid2" style="margin-bottom:12px">' +
    '<div class="stat"><small>Conversión de seguimientos</small><b>' + convPct + '%</b></div>' +
    '<div class="stat"><small>Ventas con accesorio</small><b>' + totalAcc + ' / ' + totalVentas + '</b></div></div>';

  html += JM.graficaBarras('Trofeos por semana', sems.map((s, i) => ({ lbl: i === 3 ? 'Esta' : s.etiqueta, val: s.trofeos })), n => String(n), '#727375');
  html += JM.graficaBarras('Ventas por semana', sems.map((s, i) => ({ lbl: i === 3 ? 'Esta' : s.etiqueta, val: s.ventas })), n => String(n), '#9FA0A3');
  if (esDueno) {
    html += JM.graficaBarras('Ganancia por semana (solo dueño)', sems.map((s, i) => ({ lbl: i === 3 ? 'Esta' : s.etiqueta, val: s.ganancia })), n => JM.money(n), '#18794E');
  }
  html += JM.graficaBarras('Misiones cumplidas por semana', sems.map((s, i) => ({ lbl: i === 3 ? 'Esta' : s.etiqueta, val: s.misiones })), n => String(n), '#7F8082');
  return html;
};

/* ---------- Overlay animado de apertura de cofre ---------- */
JM.mostrarOverlayCofre = function (res, demoStage) {
  const ov = document.getElementById('overlay');
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    const dist = 70 + (i % 3) * 28;
    return '<i class="spark" style="--tx:' + Math.round(Math.cos(a) * dist) + 'px;--ty:' + Math.round(Math.sin(a) * dist) + 'px"></i>';
  }).join('');

  ov.innerHTML = '<div class="chest-stage">' +
    '<div class="kicker fut">Recompensa Mobstar</div>' +
    '<h2 class="fut">' + JM.esc(res.tipo.nombre) + '</h2>' +
    '<div class="chest-arena">' +
    '<div class="burst-ring" id="br1"></div><div class="burst-ring r2" id="br2"></div>' +
    '<div class="sparks" id="sparks" hidden>' + sparks + '</div>' +
    '<div class="chest-svg-wrap shaking" id="chest-wrap">' + JM.svgCofre(res.tipo.id, true) + '</div>' +
    '</div>' +
    '<div id="loot-area" class="loot-grid"></div>' +
    '<button id="btn-cofre-ok" class="btn" style="background:#fff;color:var(--morado)" hidden data-accion="cerrar-overlay">Listo</button>' +
    '</div>';
  ov.hidden = false;
  JM.sonido('cofre');

  const revelar = () => {
    const wrap = document.getElementById('chest-wrap');
    if (wrap) { wrap.classList.remove('shaking'); wrap.classList.add('opened'); }
    const b1 = document.getElementById('br1'), b2 = document.getElementById('br2'), sp = document.getElementById('sparks');
    if (b1) b1.classList.add('go');
    if (b2) b2.classList.add('go');
    if (sp) sp.hidden = false;
    const area = document.getElementById('loot-area');
    if (!area) return;
    const items = [
      '<div class="loot-item" style="animation-delay:.05s"><div class="loot-ico">' + JM.ICO.moneda + '</div><div><b>+' + res.monedas + ' Monedas Mobstar</b><small>Úsalas en la Tienda de premios</small></div></div>'
    ];
    if (res.gemas > 0) {
      items.push('<div class="loot-item" style="animation-delay:.18s"><div class="loot-ico">' + JM.ICO.gema + '</div><div><b>+' + res.gemas + ' Gemas</b><small>Recurso raro por logros reales</small></div></div>');
    }
    res.cartas.forEach((c, idx) => {
      items.push('<div class="loot-item" style="animation-delay:' + (0.3 + idx * 0.14).toFixed(2) + 's"><img src="' + c.modelo.img + '" alt=""><div><b>' + JM.esc(c.modelo.nombre) + '</b><small>' + JM.RAREZAS[c.modelo.rareza].nombre + ' · Nivel ' + c.nivel + (c.subio ? ' · SUBIÓ DE NIVEL' : (c.nueva ? ' · NUEVA CARTA' : ' · +1 copia')) + '</small></div></div>');
    });
    area.innerHTML = items.join('');
    const okBtn = document.getElementById('btn-cofre-ok');
    if (okBtn) okBtn.hidden = false;
  };

  if (demoStage === 'burst') {
    revelar();
  } else {
    setTimeout(revelar, 950);
  }
};

})(window.JM);
