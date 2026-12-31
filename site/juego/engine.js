/* Juego Mobstar v2 - Motor de finanzas, partidas, cofres, arenas, cartas, clan y estadísticas */
window.JM = window.JM || {};
(function (JM) {
'use strict';

/* ---------- Carga, guardado y migración desde v2 ---------- */
JM.cargar = function () {
  try {
    const raw = localStorage.getItem(JM.KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && s.version === 3) return JM.normalizar(s);
    }
    const oldRaw = localStorage.getItem(JM.OLD_KEY);
    if (oldRaw) {
      const old = JSON.parse(oldRaw);
      if (old && old.equipo) {
        const s = JM.semilla();
        s.sucursales = old.sucursales || s.sucursales;
        s.equipo = old.equipo || s.equipo;
        if (old.ventas && old.ventas.length) s.ventas = old.ventas;
        if (old.gastos && old.gastos.length) s.gastos = old.gastos;
        if (old.movimientos && old.movimientos.length) s.movimientos = old.movimientos;
        if (old.apartados && old.apartados.length) s.apartados = old.apartados;
        if (old.equipos && old.equipos.length) s.equipos = old.equipos;
        if (old.config) s.config = Object.assign(JM.configBase(), old.config);
        s.ejemploActivo = !!old.ejemploActivo;
        JM.S = JM.normalizar(s);
        JM.guardar();
        return JM.S;
      }
    }
  } catch (e) {}
  const s = JM.semilla();
  try { localStorage.setItem(JM.KEY, JSON.stringify(s)); } catch (e) {}
  return s;
};

JM.normalizar = function (s) {
  s.config = Object.assign(JM.configBase(), s.config || {});
  s.config.trofeos = Object.assign(JM.configBase().trofeos, s.config.trofeos || {});
  s.config.tiemposCofreMin = Object.assign(JM.configBase().tiemposCofreMin, s.config.tiemposCofreMin || {});
  if (!Array.isArray(s.equipo) || !s.equipo.length) s.equipo = [{ id: 'per_dueno', nombre: 'Mobstar', rol: 'dueno', sucursalId: 'suc_centro', activo: true, ajustePuntos: 0 }, { id: 'per_asesor', nombre: 'Mario', rol: 'asesor', sucursalId: 'suc_centro', activo: true, ajustePuntos: 0 }];
  s.juego = s.juego || {};
  (s.equipo || []).forEach(p => { if (!s.juego[p.id]) s.juego[p.id] = JM.perfilJuegoVacio(); });
  s.partidas = s.partidas || [];
  s.feed = s.feed || [];
  s.premios = s.premios || JM.premiosBase();
  s.canjes = s.canjes || [];
  s.equipos = s.equipos || [];
  // Purga automática de datos de ejemplo viejos en localStorage (sin tocar trofeos ni pagos reales)
  const teniaEjemplos = !!s.ejemploActivo || !s.modoReal ||
    (s.ventas || []).some(x => x && x.ejemplo) ||
    (s.equipos || []).some(x => x && x.ejemplo);
  if (teniaEjemplos) {
    const eraModoEjemplo = !s.modoReal || !!s.ejemploActivo;
    s.ventas = (s.ventas || []).filter(x => x && !x.ejemplo);
    s.gastos = (s.gastos || []).filter(x => x && !x.ejemplo);
    s.movimientos = (s.movimientos || []).filter(x => x && !x.ejemplo);
    s.apartados = (s.apartados || []).filter(x => x && !x.ejemplo);
    s.equipos = (s.equipos || []).filter(x => x && !x.ejemplo);
    s.cumplidos = (s.cumplidos || []).filter(x => x && !x.ejemplo);
    s.partidas = (s.partidas || []).filter(x => x && !x.ejemplo);
    s.feed = (s.feed || []).filter(x => x && !x.ejemplo);
    if (s.personal) {
      s.personal.gastos = (s.personal.gastos || []).filter(x => x && !x.ejemplo);
      s.personal.pagosHechos = (s.personal.pagosHechos || []).filter(x => x && !x.ejemplo);
      (s.personal.pagos || []).forEach(pg => { if (pg && pg.ambito === 'negocio') pg.ejemplo = false; });
    }
    if (eraModoEjemplo) {
      // Solo limpia los trofeos/monedas sembrados de ejemplo exactos (235/310); nunca borra progreso real
      const jd = s.juego && s.juego.per_dueno;
      if (jd && jd.trofeos === 235 && jd.monedas === 280 && jd.xp === 340) s.juego.per_dueno = JM.perfilJuegoVacio();
      const jm = s.juego && s.juego.per_asesor;
      if (jm && jm.trofeos === 310 && jm.monedas === 340 && jm.xp === 430) s.juego.per_asesor = JM.perfilJuegoVacio();
    }
    s.ejemploActivo = false;
    s.modoReal = true;
  }
  if (!s.equipos.length && JM.INVENTARIO_REAL_BASE) {
    s.equipos = JM.INVENTARIO_REAL_BASE();
  }
  return s;
};

JM.S = JM.cargar();
JM.guardar = function () {
  try { localStorage.setItem(JM.KEY, JSON.stringify(JM.S)); } catch (e) { if (JM.toast) JM.toast('No se pudo guardar en este navegador'); }
};

/* ---------- PRNG con semilla (mulberry32) ---------- */
JM.rand = function () {
  let t = (JM.S.prngSeed = ((JM.S.prngSeed || 20261230) + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
JM.randInt = (min, max) => Math.floor(JM.rand() * (max - min + 1)) + min;

/* ---------- Sonidos sutiles (Web Audio API, con silencio) ---------- */
let audioCtx = null;
JM.sonido = function (tipo) {
  if (!JM.S.config.sonido) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const play = (freq, dur, delay, type, gainVal) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, now + (delay || 0));
      g.gain.setValueAtTime(0.0001, now + (delay || 0));
      g.gain.exponentialRampToValueAtTime(gainVal || 0.06, now + (delay || 0) + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (delay || 0) + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(now + (delay || 0)); o.stop(now + (delay || 0) + dur + 0.02);
    };
    if (tipo === 'clic') play(520, 0.07, 0, 'triangle', 0.04);
    else if (tipo === 'trofeo') { play(523, 0.12, 0, 'triangle', 0.05); play(659, 0.14, 0.08, 'triangle', 0.05); play(784, 0.22, 0.16, 'sine', 0.06); }
    else if (tipo === 'cofre') { play(330, 0.12, 0, 'sine', 0.05); play(440, 0.12, 0.1, 'sine', 0.05); play(587, 0.15, 0.2, 'triangle', 0.06); play(880, 0.35, 0.3, 'triangle', 0.07); }
    else if (tipo === 'nivel') { play(523, 0.1, 0, 'triangle', 0.06); play(659, 0.1, 0.09, 'triangle', 0.06); play(784, 0.12, 0.18, 'triangle', 0.06); play(1046, 0.32, 0.28, 'sine', 0.07); }
  } catch (e) {}
};

/* ---------- Finanzas (Cochinito, Sobres, Ganancia de Mario, Fondo de Premios) ---------- */
JM.precioBaseDe = v => (v.precioBase != null && v.precioBase !== '') ? JM.num(v.precioBase) : JM.num(v.precio);
JM.gananciaMario = v => JM.num(v.precio) - JM.precioBaseDe(v);
JM.gananciaVenta = v => (JM.precioBaseDe(v) - JM.num(v.costo)) + (v.accesorio ? JM.num(v.gananciaAccesorio) : 0);
JM.pagosSemanalesMes = function (diaSemana, fecha) {
  const h = fecha || JM.hoy();
  const n = JM.diasDelMes(h);
  let c = 0;
  for (let d = 1; d <= n; d++) {
    if (JM.dow(h.slice(0, 7) + '-' + String(d).padStart(2, '0')) === Number(diaSemana)) c++;
  }
  return c;
};
JM.sueldoMarioMes = function () {
  const pg = JM.S.personal && (JM.S.personal.pagos || []).find(x => x.id === 'pg_mario');
  if (pg) {
    if (pg.activo === false) return { cantidad: 0, semanal: JM.num(pg.monto), total: 0 };
    if (pg.frecuencia === 'semanal') {
      const c = JM.pagosSemanalesMes(pg.diaSemana);
      return { cantidad: c, semanal: JM.num(pg.monto), total: c * JM.num(pg.monto) };
    }
    return { cantidad: 1, semanal: JM.num(pg.monto), total: JM.num(pg.monto) };
  }
  const c = JM.pagosSemanalesMes(4);
  return { cantidad: c, semanal: 1500, total: c * 1500 };
};
JM.fijosNegocio = () => JM.S.config.gastosFijos.reduce((a, g) => {
  if (g.id === 'sueldo_asesor' && g.frecuencia === 'semanal') {
    const pg = JM.S.personal && (JM.S.personal.pagos || []).find(x => x.id === 'pg_mario');
    if (pg) return a + JM.sueldoMarioMes().total;
    return a + JM.num(g.monto) * JM.pagosSemanalesMes(g.diaSemana == null ? 4 : g.diaSemana);
  }
  return a + JM.num(g.monto);
}, 0);
JM.metaNivel1 = () => JM.fijosNegocio() + JM.num(JM.S.config.sueldoDueno);

JM.netoMes = function (mes) {
  const gv = JM.S.ventas.filter(v => JM.mesDe(v.fecha) === mes).reduce((a, v) => a + JM.gananciaVenta(v), 0);
  const ge = JM.S.gastos.filter(g => JM.mesDe(g.fecha) === mes).reduce((a, g) => a + JM.num(g.monto), 0);
  return gv - ge;
};
JM.mesesConDatos = function () {
  const set = new Set([...JM.S.ventas, ...JM.S.gastos].map(x => JM.mesDe(x.fecha)));
  set.add(JM.mesDe(JM.hoy()));
  return [...set].sort();
};
JM.cochinito = function () {
  const actual = JM.mesDe(JM.hoy());
  const meses = JM.mesesConDatos();
  const m1 = JM.metaNivel1();
  const netoActual = JM.netoMes(actual);
  const n1 = JM.clamp(netoActual, 0, m1);
  let ahorro = 0;
  meses.forEach(m => { if (m < actual) ahorro += Math.max(0, JM.netoMes(m) - m1); });
  ahorro += Math.max(0, netoActual - m1);
  JM.S.movimientos.forEach(mv => { ahorro += mv.tipo === 'deposito' ? JM.num(mv.monto) : -JM.num(mv.monto); });
  ahorro = Math.max(0, ahorro);
  const m2 = m1;
  const m3 = JM.num(JM.S.config.metaInventario);
  const m4 = JM.num(JM.S.config.metaLocal);
  const niveles = [
    { n: 1, nombre: 'Sobrevivir', meta: m1, avance: n1, desc: 'Cubrir gastos fijos y sueldo del mes con tu ganancia' },
    { n: 2, nombre: 'Colchón', meta: m2, avance: JM.clamp(ahorro, 0, m2), desc: 'Un mes de gastos guardado aparte' },
    { n: 3, nombre: 'Inventario propio', meta: m3, avance: JM.clamp(ahorro - m2, 0, m3), desc: 'Fondo para comprar equipos sin ahogarte' },
    { n: 4, nombre: 'El local', meta: m4, avance: JM.clamp(ahorro - m2 - m3, 0, m4), desc: 'Meta de ' + JM.money(m4) + ' para tu local' }
  ];
  const actualNivel = niveles.find(l => l.avance < l.meta) || niveles[3];
  return { niveles, actualNivel, netoActual, ahorro, m1 };
};

JM.sobres = function () {
  const c = JM.cochinito();
  const neto = Math.max(0, c.netoActual);
  const fijos = JM.fijosNegocio();
  const sFijos = Math.min(neto, fijos);
  const sSueldo = Math.min(Math.max(0, neto - fijos), JM.num(JM.S.config.sueldoDueno));
  const colchon = Math.min(c.ahorro, c.niveles[1].meta);
  const inventario = Math.max(0, c.ahorro - c.niveles[1].meta);
  return [
    { id: 'fijos', nombre: 'Gastos fijos', monto: sFijos, meta: fijos, desc: 'Renta, sueldo del asesor y gastos del local' },
    { id: 'sueldo', nombre: 'Sueldo del dueño', monto: sSueldo, meta: JM.num(JM.S.config.sueldoDueno), desc: 'Tu pago fijo mensual' },
    { id: 'colchon', nombre: 'Colchón', monto: colchon, meta: c.niveles[1].meta, desc: 'Respaldo para meses flojos' },
    { id: 'inventario', nombre: 'Inventario', monto: inventario, meta: c.niveles[2].meta + c.niveles[3].meta, desc: 'Para reinvertir en equipos' }
  ];
};

/* Seguridad crítica: Fondo de premios reales SOLO se llena con % de utilidad POR ENCIMA de gastos fijos */
JM.fondoPremios = function () {
  const actual = JM.mesDe(JM.hoy());
  const neto = JM.netoMes(actual);
  const meta = JM.metaNivel1();
  const excedente = Math.max(0, neto - meta);
  const pct = JM.clamp(JM.num(JM.S.config.pctFondoPremios), 0, 50);
  const generado = Math.floor(excedente * (pct / 100));
  const gastado = JM.S.canjes.filter(c => c.requiereFondo && c.estatus === 'aprobado' && JM.mesDe(c.fecha) === actual).reduce((a, c) => a + JM.num(c.costoPesos), 0);
  const disponible = Math.max(0, generado - gastado);
  const pctGastos = meta > 0 ? JM.clamp(Math.round(Math.max(0, neto) / meta * 100), 0, 100) : 0;
  return { neto, meta, excedente, pct, generado, gastado, disponible, pctGastos, desbloqueado: excedente > 0 };
};

JM.equiposLentos = function () {
  const n = JM.num(JM.S.config.diasAlertaEquipo) || 5;
  return JM.S.equipos.filter(e => e.estatus === 'disponible' && JM.diasEntre(e.fechaEntrada, JM.hoy()) >= n).sort((a, b) => a.fechaEntrada.localeCompare(b.fechaEntrada));
};

/* ---------- Personas, niveles, misiones y rachas ---------- */
JM.persona = id => JM.S.equipo.find(p => p.id === id);
JM.juegoDe = id => { if (!JM.S.juego[id]) JM.S.juego[id] = JM.perfilJuegoVacio(); return JM.S.juego[id]; };
JM.nivelesOrden = () => [...JM.S.config.nivelesPersona].sort((a, b) => a.puntos - b.puntos);
JM.ordenNivel = id => Math.max(0, JM.nivelesOrden().findIndex(n => n.id === id));

JM.puntosPersona = function (pid) {
  const p = JM.persona(pid); if (!p) return 0;
  const gan = JM.S.cumplidos.filter(c => c.personaId === pid).reduce((a, c) => a + JM.num(c.puntos), 0);
  const pen = JM.S.penalizaciones.filter(x => x.personaId === pid).reduce((a, x) => a + JM.num(x.puntos), 0);
  return Math.max(0, gan - pen + JM.num(p.ajustePuntos));
};
JM.nivelPersona = function (pid) {
  const pts = JM.puntosPersona(pid); const ns = JM.nivelesOrden();
  let i = 0; ns.forEach((n, k) => { if (pts >= n.puntos) i = k; });
  return { idx: i, nivel: ns[i], siguiente: ns[i + 1] || null, puntos: pts };
};
JM.misionesDe = function (pid, fecha) {
  const p = JM.persona(pid); if (!p) return [];
  const nv = JM.nivelPersona(pid).idx;
  const d = JM.dow(fecha);
  return JM.S.plantillas.filter(t => t.activa && t.roles.includes(p.rol) && JM.ordenNivel(t.nivelMin) <= nv &&
    ((t.frecuencia === 'diaria' && JM.esHabil(fecha)) || (t.frecuencia === 'miercoles' && d === 3) || t.frecuencia === 'semanal'));
};
JM.misionesDuenoHoy = pid => JM.misionesDe(pid, JM.hoy()).filter(t => t.frecuencia !== 'semanal').sort((a, b) => (a.orden || 9) - (b.orden || 9)).slice(0, 3);
JM.bloqueadasDe = function (pid) {
  const p = JM.persona(pid); if (!p) return [];
  const nv = JM.nivelPersona(pid).idx;
  return JM.S.plantillas.filter(t => t.activa && t.roles.includes(p.rol) && JM.ordenNivel(t.nivelMin) > nv);
};
JM.cumplida = function (plantillaId, pid, fecha) {
  const t = JM.S.plantillas.find(x => x.id === plantillaId);
  if (t && t.frecuencia === 'semanal') {
    const l = JM.lunesDe(fecha), f = JM.addDias(l, 6);
    return JM.S.cumplidos.find(c => c.plantillaId === plantillaId && c.personaId === pid && c.fecha >= l && c.fecha <= f);
  }
  return JM.S.cumplidos.find(c => c.plantillaId === plantillaId && c.personaId === pid && c.fecha === fecha);
};
JM.diaCompleto = function (pid, fecha) {
  const ms = JM.misionesDe(pid, fecha).filter(t => t.frecuencia !== 'semanal' && !t.opcional);
  if (!ms.length) return null;
  return ms.every(t => JM.cumplida(t.id, pid, fecha));
};
JM.racha = function (pid) {
  let n = 0; let d = JM.hoy();
  if (JM.diaCompleto(pid, d) !== true) d = JM.addDias(d, -1);
  for (let i = 0; i < 120; i++) {
    if (!JM.esHabil(d)) { d = JM.addDias(d, -1); continue; }
    if (JM.diaCompleto(pid, d) === true) { n++; d = JM.addDias(d, -1); } else break;
  }
  return Math.max(n, JM.juegoDe(pid).loginRacha || 0);
};
JM.semanaDias = fecha => { const l = JM.lunesDe(fecha); return [0, 1, 2, 3, 4].map(i => JM.addDias(l, i)); };

/* ---------- Eventos activos ---------- */
JM.eventoActivo = function () {
  const d = JM.dow(JM.hoy());
  if (d === 3) return { nombre: 'Miércoles de grabación', desc: 'XP doble en todas tus partidas de hoy', multXP: 2 };
  if (d === 0 || d === 6) return { nombre: 'Evento de fin de semana', desc: 'XP doble y más probabilidad de cofre', multXP: 2 };
  return null;
};

/* ---------- Arenas, Pase de Temporada, Cofres y Cartas ---------- */
JM.arenaActual = function (trofeos) {
  let a = JM.ARENAS[0];
  JM.ARENAS.forEach(x => { if (trofeos >= x.trofeos) a = x; });
  const idx = JM.ARENAS.indexOf(a);
  return { arena: a, idx, siguiente: JM.ARENAS[idx + 1] || null };
};
JM.diasFinTemporada = function () {
  const now = new Date();
  const fin = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return Math.max(1, fin.getDate() - now.getDate() + 1);
};
JM.nivelPase = function (xp) {
  let n = 0;
  JM.PASE_TIERS.forEach(t => { if (xp >= t.xpReq) n = t.nivel; });
  return n;
};

JM.nivelCarta = function (copias) {
  let nv = 0;
  JM.COPIAS_NIVEL.forEach((req, idx) => { if (copias >= req && req > 0) nv = idx; });
  return nv;
};
JM.copiasSigNivel = function (copias) {
  const nv = JM.nivelCarta(copias);
  return JM.COPIAS_NIVEL[nv + 1] || null;
};
JM.agregarCarta = function (pid, modeloId, cantidad) {
  const j = JM.juegoDe(pid);
  const cur = j.cartas[modeloId] || { copias: 0, nivel: 0 };
  const antes = JM.nivelCarta(cur.copias);
  cur.copias += (cantidad || 1);
  cur.nivel = JM.nivelCarta(cur.copias);
  j.cartas[modeloId] = cur;
  const subio = cur.nivel > antes && antes > 0;
  if (subio) {
    const p = JM.persona(pid);
    JM.S.feed.unshift({ id: JM.uid('f'), fecha: JM.hoy(), personaId: pid, texto: (p ? p.nombre : '') + ' subió su carta ' + JM.modeloPorId(modeloId).nombre + ' a Nivel ' + cur.nivel });
  }
  return { modelo: JM.modeloPorId(modeloId), copias: cur.copias, nivel: cur.nivel, subio, nueva: antes === 0 && cur.nivel === 1 };
};

JM.darCofre = function (pid, tipo) {
  const j = JM.juegoDe(pid);
  const idx = j.cofres.findIndex(c => !c);
  if (idx < 0) return false;
  j.cofres[idx] = { id: JM.uid('cf'), tipo, estado: 'bloqueado', desbloqueaEn: 0 };
  return true;
};
JM.iniciarCofre = function (pid, slotIdx) {
  const j = JM.juegoDe(pid);
  const c = j.cofres[slotIdx];
  if (!c || c.estado !== 'bloqueado') return false;
  if (j.cofres.some(x => x && x.estado === 'abriendo')) return 'otro';
  const mins = JM.num(JM.S.config.tiemposCofreMin[c.tipo]) || 0.25;
  c.estado = 'abriendo';
  c.desbloqueaEn = Date.now() + Math.round(mins * 60000);
  JM.guardar();
  return true;
};
JM.actualizarCofres = function (pid) {
  const j = JM.juegoDe(pid);
  const now = Date.now();
  let cambio = false;
  j.cofres.forEach(c => {
    if (c && c.estado === 'abriendo' && now >= c.desbloqueaEn) {
      c.estado = 'listo'; c.desbloqueaEn = 0; cambio = true;
    }
  });
  if (cambio) JM.guardar();
};
JM.abrirCofre = function (pid, slotIdx, tipoForzado) {
  const j = JM.juegoDe(pid);
  let tipo = tipoForzado;
  if (slotIdx != null) {
    const c = j.cofres[slotIdx];
    if (!c || c.estado !== 'listo') return null;
    tipo = c.tipo;
    j.cofres[slotIdx] = null;
  }
  const def = JM.COFRES[tipo] || JM.COFRES.madera;
  const monedas = JM.randInt(def.monedas[0], def.monedas[1]);
  const gemas = JM.rand() < def.probGema ? JM.randInt(def.gemas[0], def.gemas[1]) : 0;
  j.monedas += monedas;
  j.gemas += gemas;
  const cartasGanadas = [];
  for (let i = 0; i < def.cartas; i++) {
    const rareza = JM.elegirRareza(def.pesos);
    const pool = JM.MODELOS.filter(m => m.rareza === rareza);
    const mod = pool[Math.floor(JM.rand() * pool.length)] || JM.MODELOS[0];
    cartasGanadas.push(JM.agregarCarta(pid, mod.id, 1));
  }
  const p = JM.persona(pid);
  JM.S.feed.unshift({ id: JM.uid('f'), fecha: JM.hoy(), personaId: pid, texto: (p ? p.nombre : '') + ' abrió un ' + def.nombre + ' (+' + monedas + ' monedas' + (gemas ? ', +' + gemas + ' gemas' : '') + ')' });
  JM.S.feed = JM.S.feed.slice(0, 30);
  JM.revisarLogros(pid);
  JM.guardar();
  return { tipo: def, monedas, gemas, cartas: cartasGanadas };
};
JM.elegirRareza = function (pesos) {
  const entries = Object.entries(pesos);
  const total = entries.reduce((a, [, w]) => a + w, 0);
  let r = JM.rand() * total;
  for (const [k, w] of entries) { r -= w; if (r <= 0) return k; }
  return 'comun';
};

/* ---------- Registrar una "partida" (acción real -> trofeos, XP, monedas, cofre, arena) ---------- */
JM.registrarPartida = function (pid, tipo, detalle, modeloNombre) {
  const j = JM.juegoDe(pid);
  const ev = JM.eventoActivo();
  const mult = ev ? ev.multXP : 1;
  const trofeosBase = JM.num(JM.S.config.trofeos[tipo]) || 10;
  const xpGanado = Math.round(trofeosBase * 2 * mult);
  const monedas = Math.max(5, Math.round(trofeosBase * 0.8));
  const antesArena = JM.arenaActual(j.trofeos).idx;

  j.trofeos += trofeosBase;
  j.xp += xpGanado;
  j.monedas += monedas;
  if (tipo === 'resena' || tipo === 'encargo' || tipo === 'ventaAccesorio') j.gemas += 1;

  JM.S.partidas.push({ id: JM.uid('p'), personaId: pid, fecha: JM.hoy(), tipo, trofeos: trofeosBase, xp: xpGanado, detalle: detalle || tipo });

  // Carta del modelo si hubo modelo
  let cartaInfo = null;
  if (modeloNombre) {
    const mod = JM.MODELOS.find(m => modeloNombre.toLowerCase().includes(m.nombre.toLowerCase()));
    if (mod) cartaInfo = JM.agregarCarta(pid, mod.id, 1);
  }

  // Cofre ganado según acción
  let cofreDado = null;
  if (tipo === 'ventaAccesorio' || tipo === 'encargo' || tipo === 'resena') {
    if (JM.darCofre(pid, 'oro')) cofreDado = 'Cofre de Oro';
  } else if (tipo === 'venta' || tipo === 'reel') {
    if (JM.darCofre(pid, 'plata')) cofreDado = 'Cofre de Plata';
  } else if (JM.rand() < (ev ? 0.65 : 0.45)) {
    if (JM.darCofre(pid, 'madera')) cofreDado = 'Cofre de Madera';
  }

  const p = JM.persona(pid);
  JM.S.feed.unshift({ id: JM.uid('f'), fecha: JM.hoy(), personaId: pid, texto: (p ? p.nombre : '') + ': ' + (detalle || tipo) + ' (+' + trofeosBase + ' trofeos)' });
  JM.S.feed = JM.S.feed.slice(0, 30);

  const despArena = JM.arenaActual(j.trofeos);
  const subioArena = despArena.idx > antesArena ? despArena.arena : null;
  if (subioArena) {
    JM.S.feed.unshift({ id: JM.uid('f'), fecha: JM.hoy(), personaId: pid, texto: (p ? p.nombre : '') + ' desbloqueó Arena ' + subioArena.num + ' · ' + subioArena.nombre });
  }
  JM.revisarLogros(pid);
  JM.guardar();
  return { trofeos: trofeosBase, xp: xpGanado, monedas, cofreDado, subioArena, cartaInfo };
};

JM.reclamarLogin = function (pid) {
  const j = JM.juegoDe(pid);
  const h = JM.hoy();
  if (j.ultimoLogin === h) return null;
  j.loginRacha = j.ultimoLogin === JM.addDias(h, -1) ? (j.loginRacha % 7) + 1 : 1;
  j.ultimoLogin = h;
  const dia = j.loginRacha;
  const monedas = 15 + dia * 10;
  const gemas = dia === 7 ? 5 : (dia === 4 ? 2 : 0);
  j.monedas += monedas; j.gemas += gemas; j.xp += 25;
  let cofre = null;
  if (dia === 7 && JM.darCofre(pid, 'oro')) cofre = 'Cofre de Oro';
  else if (dia === 3 && JM.darCofre(pid, 'plata')) cofre = 'Cofre de Plata';
  JM.revisarLogros(pid);
  JM.guardar();
  return { dia, monedas, gemas, cofre };
};

JM.revisarLogros = function (pid) {
  const j = JM.juegoDe(pid);
  const dar = id => {
    if (j.logros.includes(id)) return;
    const lg = JM.LOGROS.find(x => x.id === id);
    if (!lg) return;
    j.logros.push(id);
    j.gemas += lg.gemas;
    j.monedas += lg.monedas;
  };
  if (JM.S.ventas.some(v => v.vendedorId === pid && v.fecha === JM.hoy())) dar('primera_venta');
  if (JM.racha(pid) >= 7) dar('racha_7');
  if (JM.S.partidas.filter(p => p.personaId === pid && p.tipo === 'seguimiento').length >= 10) dar('seg_10');
  if (JM.S.partidas.some(p => p.personaId === pid && p.tipo === 'resena')) dar('primera_resena');
  const cartasNv2 = Object.values(j.cartas).filter(c => JM.nivelCarta(c.copias) >= 2).length;
  if (cartasNv2 >= 3 || JM.S.partidas.filter(p => p.personaId === pid && p.tipo === 'quiz').length >= 3) dar('maestro_modelos');
  if (JM.S.ventas.filter(v => v.vendedorId === pid && v.accesorio).length >= 3) dar('combo_pro');
};

/* ---------- Clan y Estadísticas por semana ---------- */
JM.rangoSemana = function (offset) {
  const l = JM.addDias(JM.lunesDe(JM.hoy()), 7 * offset);
  return [l, JM.addDias(l, 6)];
};
JM.statsSemana = function (offset, pid) {
  const [a, b] = JM.rangoSemana(offset);
  const en = f => f >= a && f <= b;
  const vs = JM.S.ventas.filter(v => en(v.fecha) && (!pid || v.vendedorId === pid));
  const ps = JM.S.partidas.filter(p => en(p.fecha) && (!pid || p.personaId === pid));
  const cs = JM.S.cumplidos.filter(c => en(c.fecha) && (!pid || c.personaId === pid));
  const trofeos = ps.reduce((s, p) => s + JM.num(p.trofeos), 0);
  const ganancia = vs.reduce((s, v) => s + JM.gananciaVenta(v), 0);
  const segs = ps.filter(p => p.tipo === 'seguimiento').length;
  const segConv = vs.filter(v => v.seguimiento).length;
  return { desde: a, hasta: b, etiqueta: a.slice(5), ventas: vs.length, accesorios: vs.filter(v => v.accesorio).length, trofeos, misiones: cs.length, ganancia, segs, segConv };
};
JM.clanSemana = function () {
  const st = JM.statsSemana(0, null);
  const meta = Math.max(1, JM.num(JM.S.config.metaClanVentas) || 10);
  const pct = JM.clamp(Math.round(st.ventas / meta * 100), 0, 100);
  return { ventas: st.ventas, meta, pct, completo: st.ventas >= meta, semana: st.desde };
};
JM.bonosDe = function (pid) {
  const b = JM.S.config.bonos;
  const vs = JM.S.ventas.filter(v => v.vendedorId === pid);
  const acc = vs.filter(v => v.accesorio).length;
  const enc = vs.filter(v => v.tipo === 'encargo').length;
  const seg = vs.filter(v => v.seguimiento).length;
  return { acc, enc, seg, total: acc * JM.num(b.accesorio) + enc * JM.num(b.encargo) + seg * JM.num(b.seguimiento) };
};

})(window.JM);

/* ================= Extensión: Red de Asesores Externos, Ruleta y Liga ================= */
(function (JM) {
'use strict';

JM.ROLES.asesor_externo = 'Asesor externo';

JM.COFRES.reclutador = {
  id: 'reclutador', nombre: 'Cofre de Reclutador', clase: 'r-magico',
  monedas: [160, 260], gemas: [4, 8], probGema: 1.0, cartas: 3,
  pesos: { comun: 15, rara: 32, epica: 38, legendaria: 15 }
};

JM.LIGAS = [
  { id: 'bronce',   nombre: 'Bronce',   puntos: 0,    bono: 'Acceso a Liga semanal y enlace de referido' },
  { id: 'plata',    nombre: 'Plata',    puntos: 150,  bono: '+1 giro de Ruleta cada semana cumplida' },
  { id: 'oro',      nombre: 'Oro',      puntos: 350,  bono: 'Cofre de Oro al cierre de mes' },
  { id: 'diamante', nombre: 'Diamante', puntos: 700,  bono: 'Prioridad en equipos recién llegados y +10% monedas' },
  { id: 'leyenda',  nombre: 'Leyenda',  puntos: 1200, bono: 'Estatus Leyenda Mobstar y acceso a premio especial' }
];

JM.RULETA_BASE = [
  { id: 'r_mon1', nombre: '+80 Monedas', tipo: 'monedas', cantidad: 80, peso: 26, requiereFondo: false, costoPesos: 0, color: '#EFEAFB' },
  { id: 'r_gem',  nombre: '+5 Gemas', tipo: 'gemas', cantidad: 5, peso: 18, requiereFondo: false, costoPesos: 0, color: '#E3DAFC' },
  { id: 'r_cof',  nombre: 'Cofre de Oro', tipo: 'cofre', cofre: 'oro', peso: 16, requiereFondo: false, costoPesos: 0, color: '#F6F0FF' },
  { id: 'r_acc',  nombre: 'Accesorio compatible', corto: 'Accesorio', tipo: 'real', premioNombre: 'Audífonos inalámbricos tipo Pro', peso: 12, requiereFondo: true, costoPesos: 240, color: '#DDD1FA' },
  { id: 'r_mon2', nombre: '+150 Monedas', tipo: 'monedas', cantidad: 150, peso: 14, requiereFondo: false, costoPesos: 0, color: '#F2EEFC' },
  { id: 'r_bono', nombre: 'Bono $250', tipo: 'real', premioNombre: 'Bono en efectivo de $250 (Ruleta)', peso: 8, requiereFondo: true, costoPesos: 250, color: '#D3C4F7' },
  { id: 'r_esp',  nombre: 'Premio especial', corto: 'Premio Top', tipo: 'real', premioNombre: 'Premio especial del mes (Ruleta)', peso: 6, requiereFondo: true, costoPesos: 400, color: '#C6B4F4' }
];

JM.ligaDe = function (trofeos) {
  let l = JM.LIGAS[0];
  JM.LIGAS.forEach(x => { if (trofeos >= x.puntos) l = x; });
  const idx = JM.LIGAS.indexOf(l);
  return { liga: l, idx, siguiente: JM.LIGAS[idx + 1] || null };
};

JM.asegurarRed = function () {
  const S = JM.S;
  if (!S.config.ruleta) S.config.ruleta = JSON.parse(JSON.stringify(JM.RULETA_BASE));
  if (!S.config.tiemposCofreMin.reclutador) S.config.tiemposCofreMin.reclutador = 0.25;
  if (!S.config.trofeos.recluta) S.config.trofeos.recluta = 50;
  (S.equipo || []).forEach(p => {
    const j = JM.juegoDe(p.id);
    if (j.girosRuleta == null) j.girosRuleta = 1;
  });
  // Agregar 3 asesores externos de ejemplo si la semilla de ejemplo está activa y aún no existen
  if (S.ejemploActivo && !S.equipo.some(x => x.rol === 'asesor_externo')) {
    const h = JM.hoy();
    const lunes = JM.lunesDe(h);
    const exts = [
      { id: 'per_ext_luis', nombre: 'Luis', rol: 'asesor_externo', sucursalId: 'suc_centro', activo: true, ajustePuntos: 0, codigoEnlace: 'luis', reclutadoPor: 'per_asesor', primeraVentaReclutaCobrada: true, ejemplo: true },
      { id: 'per_ext_sofia', nombre: 'Sofía', rol: 'asesor_externo', sucursalId: 'suc_centro', activo: true, ajustePuntos: 0, codigoEnlace: 'sofia', reclutadoPor: 'per_dueno', primeraVentaReclutaCobrada: true, ejemplo: true },
      { id: 'per_ext_diego', nombre: 'Diego', rol: 'asesor_externo', sucursalId: 'suc_centro', activo: true, ajustePuntos: 0, codigoEnlace: 'diego', reclutadoPor: 'per_ext_luis', primeraVentaReclutaCobrada: false, ejemplo: true }
    ];
    exts.forEach(x => S.equipo.push(x));
    S.juego.per_ext_luis = Object.assign(JM.perfilJuegoVacio(), {
      trofeos: 420, monedas: 390, gemas: 14, xp: 520, girosRuleta: 2,
      cofres: [{ id: 'cf_l1', tipo: 'reclutador', estado: 'listo', desbloqueaEn: 0, ejemplo: true }, { id: 'cf_l2', tipo: 'oro', estado: 'listo', desbloqueaEn: 0, ejemplo: true }, null, null],
      cartas: { m17p: { copias: 4, nivel: 2 }, m16pm: { copias: 3, nivel: 2 }, m15: { copias: 4, nivel: 2 }, m17pm: { copias: 2, nivel: 1 } },
      arenasReclamadas: ['a1', 'a2'], paseReclamado: [1, 2, 3], logros: ['primera_venta', 'combo_pro'], loginRacha: 5, ultimoLogin: JM.addDias(h, -1)
    });
    S.juego.per_ext_sofia = Object.assign(JM.perfilJuegoVacio(), {
      trofeos: 265, monedas: 210, gemas: 7, xp: 310, girosRuleta: 1,
      cofres: [{ id: 'cf_s1', tipo: 'plata', estado: 'listo', desbloqueaEn: 0, ejemplo: true }, null, null, null],
      cartas: { m16plus: { copias: 3, nivel: 2 }, m15p: { copias: 2, nivel: 1 }, m17air: { copias: 2, nivel: 1 } },
      arenasReclamadas: ['a1'], paseReclamado: [1, 2], logros: ['primera_venta'], loginRacha: 3, ultimoLogin: JM.addDias(h, -1)
    });
    S.juego.per_ext_diego = Object.assign(JM.perfilJuegoVacio(), {
      trofeos: 95, monedas: 90, gemas: 2, xp: 110, girosRuleta: 1,
      cofres: [{ id: 'cf_di1', tipo: 'madera', estado: 'listo', desbloqueaEn: 0, ejemplo: true }, null, null, null],
      cartas: { m14: { copias: 2, nivel: 1 }, m15: { copias: 1, nivel: 1 } },
      arenasReclamadas: ['a1'], paseReclamado: [1], logros: [], loginRacha: 1, ultimoLogin: JM.addDias(h, -1)
    });
    // Ventas y partidas de ejemplo de asesores externos (por enlace)
    S.ventas.push(
      { id: 'v_ext1', fecha: lunes, modelo: 'iPhone 17 Pro', modeloId: 'm17p', precio: 19600, precioBase: 19100, costo: 18300, accesorio: true, gananciaAccesorio: 200, pago: 'Transferencia', vendedorId: 'per_ext_luis', enlaceAsesorId: 'per_ext_luis', tipo: 'encargo', seguimiento: true, sucursalId: 'suc_centro', ejemplo: true },
      { id: 'v_ext2', fecha: JM.addDias(lunes, 1), modelo: 'iPhone 16 Plus', modeloId: 'm16plus', precio: 12400, precioBase: 11900, costo: 11100, accesorio: false, gananciaAccesorio: 0, pago: 'Transferencia', vendedorId: 'per_ext_sofia', enlaceAsesorId: 'per_ext_sofia', tipo: 'venta', seguimiento: false, sucursalId: 'suc_centro', ejemplo: true }
    );
    S.partidas.push(
      { id: 'p_ext1', personaId: 'per_ext_luis', fecha: lunes, tipo: 'encargo', trofeos: 35, xp: 70, detalle: 'Venta por enlace ?asesor=luis', ejemplo: true },
      { id: 'p_ext2', personaId: 'per_ext_luis', fecha: lunes, tipo: 'resena', trofeos: 30, xp: 60, detalle: 'Reseña en Google de cliente', ejemplo: true },
      { id: 'p_ext3', personaId: 'per_ext_sofia', fecha: JM.addDias(lunes, 1), tipo: 'venta', trofeos: 25, xp: 50, detalle: 'Venta por enlace ?asesor=sofia', ejemplo: true },
      { id: 'p_ext4', personaId: 'per_ext_diego', fecha: JM.addDias(lunes, 1), tipo: 'seguimiento', trofeos: 10, xp: 20, detalle: 'Seguimiento 24h', ejemplo: true }
    );
    // Agregar rol asesor_externo a misiones clave de ventas/referidos
    ['hist_wa', 'hist_ig', 'seg_24h', 'descuento', 'encargo', 'postventa', 'reclutar', 'quiz', 'creatividad'].forEach(id => {
      const pl = S.plantillas.find(t => t.id === id);
      if (pl && !pl.roles.includes('asesor_externo')) pl.roles.push('asesor_externo');
    });
    S.feed.unshift({ id: 'f_ext1', fecha: h, personaId: 'per_ext_luis', texto: 'Luis cerró encargo por su enlace ?asesor=luis (+35 trofeos)', ejemplo: true });
    S.feed.unshift({ id: 'f_ext2', fecha: JM.addDias(h, -1), personaId: 'per_asesor', texto: 'Mario recibió Cofre de Reclutador por la primera venta de Luis', ejemplo: true });
    JM.guardar();
  }
};

/* Girar la Ruleta de premios (con seguridad de fondo real) */
JM.girarRuleta = function (pid) {
  const j = JM.juegoDe(pid);
  if ((j.girosRuleta || 0) <= 0) return null;
  const segs = JM.S.config.ruleta || JM.RULETA_BASE;
  const total = segs.reduce((a, s) => a + JM.num(s.peso), 0);
  let r = JM.rand() * total;
  let idx = 0;
  for (let i = 0; i < segs.length; i++) { r -= JM.num(segs[i].peso); if (r <= 0) { idx = i; break; } }
  const seg = segs[idx];
  j.girosRuleta -= 1;

  let sustituido = false;
  let mensaje = '';
  let cofreGanado = null;
  const fp = JM.fondoPremios();

  if (seg.requiereFondo && fp.disponible < JM.num(seg.costoPesos)) {
    // Seguridad: el fondo no alcanza -> cambiar por premio dentro del juego
    sustituido = true;
    j.gemas += 6;
    j.monedas += 120;
    const dio = JM.darCofre(pid, 'oro');
    cofreGanado = dio ? 'Cofre de Oro' : null;
    mensaje = 'El fondo de premios reales aún no cubre "' + seg.nombre + '". Se cambió por +120 monedas, +6 gemas' + (dio ? ' y un Cofre de Oro' : '') + '.';
  } else if (seg.tipo === 'real') {
    JM.S.canjes.unshift({
      id: JM.uid('cj'), fecha: JM.hoy(), personaId: pid, premioId: seg.id,
      premioNombre: seg.premioNombre || seg.nombre, monedas: 0, costoPesos: JM.num(seg.costoPesos),
      requiereFondo: true, estatus: 'pendiente', origen: 'ruleta'
    });
    mensaje = 'Ganaste "' + (seg.premioNombre || seg.nombre) + '". Quedó enviado al dueño para su aprobación.';
  } else if (seg.tipo === 'monedas') {
    j.monedas += JM.num(seg.cantidad);
    mensaje = 'Ganaste +' + seg.cantidad + ' monedas Mobstar.';
  } else if (seg.tipo === 'gemas') {
    j.gemas += JM.num(seg.cantidad);
    mensaje = 'Ganaste +' + seg.cantidad + ' gemas.';
  } else if (seg.tipo === 'cofre') {
    const dio = JM.darCofre(pid, seg.cofre || 'oro');
    mensaje = dio ? 'Ganaste un ' + (JM.COFRES[seg.cofre || 'oro'].nombre) + ' en tus espacios de cofre.' : 'Ganaste un cofre, pero tus 4 espacios están llenos (+100 monedas en su lugar).';
    if (!dio) j.monedas += 100;
  }

  const p = JM.persona(pid);
  JM.S.feed.unshift({ id: JM.uid('f'), fecha: JM.hoy(), personaId: pid, texto: (p ? p.nombre : '') + ' giró la Ruleta y obtuvo: ' + (sustituido ? 'Premio equivalente en el juego' : seg.nombre) });
  JM.guardar();
  return { idx, seg, sustituido, mensaje, cofreGanado };
};

/* Verificar reclutamiento al registrar una venta de un asesor reclutado */
JM.revisarReclutamiento = function (vendedorId) {
  const v = JM.persona(vendedorId);
  if (!v || !v.reclutadoPor || v.primeraVentaReclutaCobrada) return null;
  const reclutador = JM.persona(v.reclutadoPor);
  if (!reclutador) return null;
  v.primeraVentaReclutaCobrada = true;
  const j = JM.juegoDe(reclutador.id);
  j.girosRuleta = (j.girosRuleta || 0) + 1;
  j.trofeos += JM.num(JM.S.config.trofeos.recluta) || 50;
  const dio = JM.darCofre(reclutador.id, 'reclutador');
  JM.S.feed.unshift({ id: JM.uid('f'), fecha: JM.hoy(), personaId: reclutador.id, texto: reclutador.nombre + ' ganó Cofre de Reclutador y +1 giro de Ruleta por la primera venta de ' + v.nombre });
  JM.guardar();
  return { reclutador, dio };
};

/* Tabla de Liga (semanal o mensual) */
JM.tablaLiga = function (periodo) {
  const h = JM.hoy();
  const [aSem, bSem] = JM.rangoSemana(0);
  const mes = JM.mesDe(h);
  const en = f => periodo === 'mes' ? JM.mesDe(f) === mes : (f >= aSem && f <= bSem);
  return JM.S.equipo.filter(x => x.activo).map(x => {
    const j = JM.juegoDe(x.id);
    const ventas = JM.S.ventas.filter(v => en(v.fecha) && (v.vendedorId === x.id || v.enlaceAsesorId === x.id)).length;
    const reclutados = JM.S.equipo.filter(r => r.reclutadoPor === x.id).length;
    const segs = JM.S.partidas.filter(p => en(p.fecha) && p.personaId === x.id && p.tipo === 'seguimiento').length;
    const resenas = JM.S.partidas.filter(p => en(p.fecha) && p.personaId === x.id && p.tipo === 'resena').length;
    const trofeosPeriodo = JM.S.partidas.filter(p => en(p.fecha) && p.personaId === x.id).reduce((s, p) => s + JM.num(p.trofeos), 0);
    const puntaje = ventas * 30 + reclutados * 40 + segs * 8 + resenas * 35 + trofeosPeriodo;
    return { persona: x, ventas, reclutados, segs, resenas, trofeos: j.trofeos, trofeosPeriodo, puntaje, liga: JM.ligaDe(j.trofeos).liga };
  }).sort((a, b) => b.puntaje - a.puntaje);
};

JM.asegurarRed();
})(window.JM);

