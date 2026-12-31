/* Juego Mobstar v3 - Integración con pantallas existentes, eventos y estilos */
window.JM = window.JM || {};
(function (JM) {
'use strict';

/* ---------- Envolver pantallas existentes ---------- */
const hudBase = JM.hud;
JM.hud = function (p) {
  let html = hudBase(p);
  const v = JM.ui.vista;
  const strip = '<div class="owner-strip personal-strip">' +
    '<button class="' + (v === 'personal' ? 'on' : '') + '" data-ir="personal">Mi dinero</button>' +
    '<button class="' + (v === 'respuestas' ? 'on' : '') + '" data-ir="respuestas">Respuestas</button>' +
    (p.rol === 'dueno' ? '<button class="' + (v === 'supervision' ? 'on' : '') + '" data-ir="supervision">Supervisión</button>' : '') +
    '</div>';
  if (p.rol === 'dueno') {
    // Insertar después de la tira del dueño
    const idx = html.indexOf('</div>', html.indexOf('owner-strip'));
    if (idx > 0) return html.slice(0, idx + 6) + strip + html.slice(idx + 6);
  }
  return html + strip;
};

const inicioBase = JM.vistaInicio;
JM.vistaInicio = function (p) {
  let html = inicioBase(p);
  return html + JM.tarjetasV3(p);
};

const jugarBase = JM.vistaJugar;
JM.vistaJugar = function (p) {
  let html = jugarBase(p);
  const tab = JM.ui.jugarTab || 'misiones';
  if (tab !== 'misiones') return html;
  html += JM.bloqueSecundarias(p);
  return html;
};

const clanBase = JM.vistaClan;
JM.vistaClan = function (p) {
  const tab = JM.ui.clanTab || 'clan';
  const j = JM.juegoDe(p.id);
  let html = JM.hud(p);
  html += '<div class="tabs tabs-5"><button class="' + (tab === 'clan' ? 'on' : '') + '" data-clantab="clan">Clan</button>' +
    '<button class="' + (tab === 'liga' ? 'on' : '') + '" data-clantab="liga">Liga</button>' +
    '<button class="' + (tab === 'top' ? 'on' : '') + '" data-clantab="top">Top</button>' +
    '<button class="' + (tab === 'batallas' ? 'on' : '') + '" data-clantab="batallas">Batallas</button>' +
    '<button class="' + (tab === 'ruleta' ? 'on' : '') + '" data-clantab="ruleta">Ruleta</button></div>';
  if (tab === 'top') return html + JM.tabTop(p);
  if (tab === 'batallas') return html + JM.tabBatallas(p);
  // Reusar contenido original quitando su hud y sus pestañas
  const base = clanBase(p);
  const marca = '</button></div>';
  const idx = base.indexOf(marca, base.indexOf('data-clantab="ruleta"'));
  return html + (idx > 0 ? base.slice(idx + marca.length) : base);
};

const ajustesBase = JM.vistaAjustes;
JM.vistaAjustes = function (p) {
  let html = ajustesBase(p);
  if ((JM.ui.ajTab || 'negocio') === 'respaldo') html += JM.bloqueDatosReales();
  return html;
};

/* Avisos arriba del lobby: se agregan al inicio del contenido */
const inicioBase2 = JM.vistaInicio;
JM.vistaInicio = function (p) {
  let html = inicioBase2(p);
  const avisos = JM.avisosV3(p);
  if (!avisos) return html;
  const marca = '<section class="hero"';
  const idx = html.indexOf(marca) - 0;
  if (idx < 0) return avisos + html;
  return html.slice(0, idx) + avisos + html.slice(idx);

};

/* ---------- Eventos ---------- */
function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }

document.addEventListener('click', (e) => {
  const ir = e.target.closest('[data-ir]');
  if (ir) {
    if (ir.dataset.ptab) JM.ui.personalTab = ir.dataset.ptab;
    if (ir.dataset.subtab && ir.dataset.ir === 'clan') JM.ui.clanTab = ir.dataset.subtab;
    if (ir.dataset.subtab && ir.dataset.ir === 'personal') JM.ui.personalTab = ir.dataset.subtab;
  }
  const ct = e.target.closest('[data-clantab]');
  if (ct) { JM.ui.clanTab = ct.dataset.clantab; JM.render(); return; }

  const el = e.target.closest('[data-accion]');
  if (!el) return;
  const acc = el.dataset.accion;
  const p = JM.actual();
  if (!p) return;
  const P = JM.S.personal;

  if (acc === 'ptab') { JM.ui.personalTab = el.dataset.ptab; JM.render(); return; }
  if (acc === 'rtab') { JM.ui.respTab = el.dataset.rtab; JM.render(); return; }
  if (acc === 'gcat') { JM.ui.gastoCat = el.dataset.gcat; document.querySelectorAll('[data-gcat]').forEach(b => b.classList.toggle('on', b === el)); return; }
  if (acc === 'topmodo') { JM.ui.topModo = el.dataset.modo; JM.render(); return; }
  if (acc === 'sup-persona') { JM.ui.supPersona = el.dataset.id; JM.render(); return; }
  if (acc === 'sup-dias') { JM.ui.supDias = Number(el.dataset.dias); JM.render(); return; }

  if (acc === 'guardar-gasto-personal') {
    const monto = JM.num(val('gp_monto'));
    if (monto <= 0) { JM.toast('Escribe la cantidad que gastaste'); return; }
    const antes = JM.estadoTope(p.id).nivel;
    P.gastos.push({ id: JM.uid('gp'), personaId: p.id, fecha: JM.hoy(), monto, categoria: JM.ui.gastoCat || 'comida', nota: val('gp_nota').trim(), ejemplo: false });
    const pf = JM.pfDe(p.id);
    pf.sinGasto = pf.sinGasto.filter(d => d !== JM.hoy());
    JM.marcarMision(p.id, 'disc_gastos');
    JM.guardar();
    const ahora = JM.estadoTope(p.id).nivel;
    if (ahora !== antes && ahora === 'pasado') { JM.vibrar([80, 40, 80]); JM.toast('Te pasaste del tope de hoy'); }
    else if (ahora !== antes && ahora === 'alerta') { JM.vibrar(60); JM.toast('Llegaste al 80% de tu tope de hoy'); }
    else JM.toast('Gasto personal anotado');
    JM.sonido('clic');
    JM.render();
    return;
  }
  if (acc === 'sin-gasto') {
    const pf = JM.pfDe(p.id);
    if (!pf.sinGasto.includes(JM.hoy())) pf.sinGasto.push(JM.hoy());
    JM.marcarMision(p.id, 'disc_gastos');
    JM.guardar();
    JM.toast('Anotado: hoy no gastaste');
    JM.render();
    return;
  }
  if (acc === 'borrar-gasto-personal') {
    const g = P.gastos.find(x => x.id === el.dataset.id);
    if (g && g.personaId === p.id) { P.gastos = P.gastos.filter(x => x.id !== g.id); JM.guardar(); JM.toast('Gasto borrado'); JM.render(); }
    return;
  }
  if (acc === 'guardar-presupuesto') {
    const n = JM.num(val('pf_pres'));
    if (n <= 0) { JM.toast('Escribe un presupuesto mayor a cero'); return; }
    JM.pfDe(p.id).presupuestoMensual = n;
    JM.guardar(); JM.toast('Presupuesto guardado'); JM.render();
    return;
  }
  if (acc === 'guardar-meta-personal') {
    const pf = JM.pfDe(p.id);
    pf.metaIngreso = JM.num(val('pf_meta'));
    pf.sueldo = JM.num(val('pf_sueldo'));
    if (p && p.id === 'per_asesor') pf.sueldoMarioSemanal = pf.sueldo === 1500 * JM.pagosSemanalesMes(4);
    JM.guardar(); JM.toast('Meta guardada'); JM.render();
    return;
  }
  if (acc === 'pagar') {
    const pg = P.pagos.find(x => x.id === el.dataset.pago);
    if (!pg) return;
    if (pg.ambito === 'negocio' && p.rol !== 'dueno') return;
    if (pg.ambito === 'personal' && pg.personaId !== p.id) return;
    const aTiempo = JM.hoy() <= el.dataset.vence;
    P.pagosHechos.push({ id: JM.uid('ph'), pagoId: pg.id, periodo: el.dataset.periodo, fecha: JM.hoy(), aTiempo, monto: JM.num(pg.monto), ejemplo: false });
    const j = JM.juegoDe(p.id);
    if (aTiempo) { j.monedas += 20; j.trofeos += 5; }
    JM.revisarLogros(p.id);
    JM.guardar();
    JM.sonido('trofeo');
    JM.toast(aTiempo ? 'Pago a tiempo · +20 monedas' : 'Pago registrado');
    JM.render();
    return;
  }
  if (acc === 'pg-frec') {
    const pg = P.pagos.find(x => x.id === el.dataset.pago);
    if (pg) { pg.frecuencia = el.dataset.frec; JM.guardar(); JM.render(); }
    return;
  }
  if (acc === 'guardar-pago') {
    const id = el.dataset.pago;
    const pg = P.pagos.find(x => x.id === id);
    if (!pg) return;
    const q = a => document.querySelector('[' + a + '="' + id + '"]');
    const nombre = q('data-pg-nombre'), monto = q('data-pg-monto'), dia = q('data-pg-dia');
    if (nombre) pg.nombre = nombre.value.trim() || pg.nombre;
    if (monto) pg.monto = JM.num(monto.value);
    if (dia) { const d = Math.max(1, Math.round(JM.num(dia.value))); if (pg.frecuencia === 'semanal') pg.diaSemana = JM.clamp(d, 1, 7) % 7; else pg.dia = JM.clamp(d, 1, 31); }
    pg.ejemplo = false;
    JM.guardar(); JM.toast('Pago guardado'); JM.render();
    return;
  }
  if (acc === 'borrar-pago') {
    const pg = P.pagos.find(x => x.id === el.dataset.pago);
    if (pg) { pg.activo = false; JM.guardar(); JM.toast('Pago quitado'); JM.render(); }
    return;
  }
  if (acc === 'nuevo-pago') {
    const nombre = val('np_nombre').trim();
    const monto = JM.num(val('np_monto'));
    const dia = JM.clamp(Math.round(JM.num(val('np_dia')) || 1), 1, 31);
    if (!nombre || monto <= 0) { JM.toast('Escribe nombre y monto'); return; }
    P.pagos.push({ id: JM.uid('pg'), ambito: p.rol === 'dueno' ? 'negocio' : 'personal', personaId: p.rol === 'dueno' ? null : p.id, nombre, monto, frecuencia: 'mensual', dia, diaSemana: 1, activo: true, ejemplo: false });
    JM.guardar(); JM.toast('Pago agregado'); JM.render();
    return;
  }
  if (acc === 'secundaria') {
    if (!JM.diariasCompletas(p.id)) { JM.toast('Primero termina tus misiones del día'); return; }
    const hechas = JM.secundariasHechasHoy(p.id);
    if (hechas.length >= JM.TOPE_SECUNDARIAS) { JM.toast('Ya hiciste las ' + JM.TOPE_SECUNDARIAS + ' secundarias de hoy'); return; }
    const s = JM.SECUNDARIAS.find(x => x.id === el.dataset.sec);
    if (!s || hechas.some(h => h.id === s.id)) return;
    JM.S.secundarias.push({ id: s.id, personaId: p.id, fecha: JM.hoy() });
    const j = JM.juegoDe(p.id);
    const ev = JM.eventoActivo();
    j.trofeos += s.trofeos;
    j.xp += s.trofeos * 2 * (ev ? ev.multXP : 1);
    j.monedas += Math.max(5, Math.round(s.trofeos * 0.8));
    JM.S.partidas.push({ id: JM.uid('p'), personaId: p.id, fecha: JM.hoy(), tipo: 'secundaria', trofeos: s.trofeos, xp: s.trofeos * 2, detalle: s.titulo });
    if (s.tipo === 'quiz') JM.ui.cartasTab = 'quiz';
    JM.revisarLogros(p.id);
    JM.guardar();
    JM.sonido('trofeo');
    JM.toast('+' + s.trofeos + ' trofeos · ' + s.titulo);
    JM.render();
    return;
  }
  if (acc === 'crear-batalla') {
    const a = val('bt_a'), b = val('bt_b'), m = val('bt_m') || 'trofeos';
    if (!a || a === b) { JM.toast('Elige dos lados distintos'); return; }
    JM.S.batallas.push({ id: JM.uid('bt'), a, b, metrica: m, semana: JM.lunesDe(JM.hoy()), creadoPor: p.id, ejemplo: false, reclamado: [] });
    JM.guardar(); JM.toast('Batalla creada'); JM.render();
    return;
  }
  if (acc === 'reclamar-batalla') {
    const bt = JM.S.batallas.find(x => x.id === el.dataset.batalla);
    if (!bt) return;
    const st = JM.estadoBatalla(bt);
    if (!st.terminada || st.ganador !== p.id) return;
    bt.reclamado = bt.reclamado || [];
    if (bt.reclamado.includes(p.id)) return;
    bt.reclamado.push(p.id);
    const dio = JM.darCofre(p.id, 'oro');
    if (!dio) JM.juegoDe(p.id).monedas += 100;
    JM.guardar(); JM.sonido('cofre');
    JM.toast(dio ? 'Ganaste un Cofre de Oro por la batalla' : 'Tus cofres están llenos: +100 monedas');
    JM.render();
    return;
  }
  if (acc === 'guardar-respuesta') {
    const texto = val('rs_texto').trim();
    if (texto.length < 5) { JM.toast('Escribe la respuesta'); return; }
    const res = val('rs_res') || 'respondio';
    const resultados = { respondio: 0, vino: 0, aparto: 0, compro: 0, no_respondio: 0 };
    resultados[res] = 1;
    const r = { id: JM.uid('rs'), personaId: p.id, texto, canal: val('rs_canal') || 'whatsapp', situacion: val('rs_sit') || 'precio', usos: 1, resultados, fecha: JM.hoy(), ejemplo: false, top5Premiado: false };
    JM.S.respuestas.push(r);
    let msg = 'Respuesta guardada';
    if (res === 'compro' || res === 'vino') {
      const j = JM.juegoDe(p.id); j.trofeos += 15; j.monedas += 20;
      JM.S.partidas.push({ id: JM.uid('p'), personaId: p.id, fecha: JM.hoy(), tipo: 'respuesta', trofeos: 15, xp: 30, detalle: 'Respuesta que convirtió' });
      msg = 'Respuesta guardada · +15 trofeos por convertir';
    }
    if (JM.revisarTop5(r)) msg += ' · entró al Top 5, cofre de premio';
    JM.revisarLogros(p.id);
    JM.guardar(); JM.sonido('trofeo'); JM.toast(msg); JM.ui.respTab = 'biblioteca'; JM.render();
    return;
  }
  if (acc === 'uso-respuesta' || acc === 'llego-respuesta' || acc === 'compro-respuesta') {
    const r = JM.S.respuestas.find(x => x.id === el.dataset.id);
    if (!r) return;
    r.resultados = r.resultados || {};
    let msg = 'Uso anotado';
    if (acc === 'uso-respuesta') r.usos = JM.num(r.usos) + 1;
    else {
      const k = acc === 'llego-respuesta' ? 'vino' : 'compro';
      r.resultados[k] = JM.num(r.resultados[k]) + 1;
      const autor = JM.juegoDe(r.personaId);
      autor.trofeos += 15; autor.monedas += 20;
      JM.S.partidas.push({ id: JM.uid('p'), personaId: r.personaId, fecha: JM.hoy(), tipo: 'respuesta', trofeos: 15, xp: 30, detalle: 'Respuesta que convirtió' });
      msg = '+15 trofeos para ' + (JM.persona(r.personaId) || {}).nombre + ' por convertir';
    }
    if (JM.revisarTop5(r)) msg += ' · entró al Top 5';
    JM.revisarLogros(r.personaId);
    JM.guardar(); JM.toast(msg); JM.render();
    return;
  }
  if (acc === 'datos-reales') {
    JM.modal('<h2 class="fut" style="color:var(--morado);font-size:13px">Empezar con mis datos reales</h2>' +
      '<p style="font-size:13px">Se borran todos los datos de ejemplo: ventas, gastos, asesores de ejemplo, pagos de ejemplo y el progreso de juego de muestra. Se conserva tu configuración real de la entrevista y el calendario de pagos reales.</p>' +
      '<p class="muted">Los datos se guardan en este teléfono y se sincronizan con la nube cuando inicias sesión.</p>' +
      '<div class="grid2" style="margin-top:12px"><button class="btn" data-accion="confirmar-datos-reales">Sí, empezar</button><button class="btn sec" data-accion="cerrar-modal">Cancelar</button></div>');
    return;
  }
  if (acc === 'confirmar-datos-reales') {
    JM.empezarDatosReales();
    JM.cerrarModal();
    JM.toast('Listo: ahora trabajas con tus datos reales');
    JM.ui.jugarTab = 'misiones';
    JM.ir('jugar');
    return;
  }
}, true);

/* Query params */
const q = new URLSearchParams(location.search);
const vista = q.get('vista');
const sub = q.get('subtab') || q.get('ptab');
if (vista === 'personal' && sub) JM.ui.personalTab = sub;
if (vista === 'clan' && (sub || q.get('clantab'))) JM.ui.clanTab = sub || q.get('clantab');
if (vista === 'respuestas' && sub) JM.ui.respTab = sub;
if (q.get('sup')) JM.ui.supPersona = q.get('sup');
})(window.JM);
