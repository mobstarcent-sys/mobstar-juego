/* Juego Mobstar v2 - Router, eventos, timers en vivo, ruleta animada y SW */
window.JM = window.JM || {};
(function (JM) {
'use strict';

JM.ui = {
  vista: 'inicio',
  jugarTab: 'misiones',
  cartasTab: 'album',
  rarFiltro: 'todas',
  arenaTab: 'camino',
  clanTab: 'clan',
  ligaPer: 'semanal',
  finTab: 'cochinito',
  regTab: 'venta',
  ajTab: 'negocio',
  ruletaAngulo: 0,
  ruletaGirando: false,
  ruletaResultado: null,
  venta: null,
  quiz: null,
  editMision: null
};

JM.actual = function () { return JM.persona(JM.S.perfilActual); };
JM.esDueno = function (p) { return !!(p && p.rol === 'dueno'); };

const $app = () => document.getElementById('app');
const $modal = () => document.getElementById('modal');
const $overlay = () => document.getElementById('overlay');

JM.toast = function (msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(JM._toastTimer);
  JM._toastTimer = setTimeout(() => t.classList.remove('on'), 2800);
};

JM.modal = function (html) {
  const m = $modal();
  m.innerHTML = '<div class="hoja">' + html + '</div>';
  m.hidden = false;
  m.classList.add('on');
};

JM.cerrarModal = function () { $modal().classList.remove('on'); $modal().hidden = true; };

JM.cerrarOverlay = function () {
  const o = $overlay();
  o.classList.remove('on');
  o.hidden = true;
  o.innerHTML = '';
};

JM.ir = function (vista) {
  JM.ui.vista = vista;
  JM.render();
  window.scrollTo({ top: 0, behavior: 'instant' });
};

JM.animarBarras = function () {
  requestAnimationFrame(() => {
    document.querySelectorAll('[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
    document.querySelectorAll('[data-ring]').forEach(el => { el.style.strokeDashoffset = el.dataset.ring; });
  });
};

JM.render = function () {
  const app = $app();
  if (!app) return;
  JM.actualizarCofres();
  const p = JM.actual();
  if (!p) {
    app.innerHTML = JM.vistaPerfiles();
    return;
  }
  const esDueno = JM.esDueno(p);
  let v = JM.ui.vista || 'inicio';
  if (!esDueno && ['finanzas', 'registrar', 'ajustes'].includes(v)) v = 'inicio';

  let body = '';
  if (v === 'inicio') body = JM.vistaInicio(p);
  else if (v === 'jugar') body = JM.vistaJugar(p);
  else if (v === 'cartas') body = JM.vistaCartas(p);
  else if (v === 'arena') body = JM.vistaArena(p);
  else if (v === 'clan') body = JM.vistaClan(p);
  else if (v === 'tienda') body = JM.vistaTienda(p);
  else if (v === 'stats') body = JM.vistaStats(p);
  else if (v === 'finanzas') body = JM.vistaFinanzas(p);
  else if (v === 'registrar') body = JM.vistaRegistrar(p);
  else if (v === 'ajustes') body = JM.vistaAjustes(p);
  else if (v === 'personal') body = JM.vistaPersonal(p);
  else if (v === 'respuestas') body = JM.vistaRespuestas(p);
  else if (v === 'supervision') body = JM.esDueno(p) ? JM.vistaSupervision(p) : JM.vistaInicio(p);
  else body = JM.vistaInicio(p);

  app.innerHTML = '<main class="app">' + body + '</main>' + JM.barraNav(p);
  JM.animarBarras();
};

/* ---------- Ruleta giratoria ---------- */
JM.accionGirarRuleta = function () {
  if (JM.ui.ruletaGirando) return;
  const p = JM.actual();
  if (!p) return;
  const res = JM.girarRuleta(p.id);
  if (!res) { JM.toast('Aún no tienes giros disponibles'); return; }
  JM.ui.ruletaGirando = true;
  JM.sonido('click');

  const segs = JM.S.config.ruleta || JM.RULETA_BASE;
  const step = 360 / segs.length;
  const centroSlice = res.idx * step + step / 2;
  const vueltas = 5 * 360;
  const baseActual = JM.ui.ruletaAngulo - (JM.ui.ruletaAngulo % 360);
  const destino = baseActual + vueltas + (360 - centroSlice);
  JM.ui.ruletaAngulo = destino;

  const disco = document.getElementById('ruleta-disco');
  const btn = document.getElementById('btn-girar-ruleta');
  if (btn) btn.disabled = true;
  if (disco) {
    disco.style.transition = 'transform 4.2s cubic-bezier(.14,.84,.2,1)';
    disco.style.transform = 'rotate(' + destino + 'deg)';
  }
  setTimeout(() => {
    JM.ui.ruletaGirando = false;
    JM.ui.ruletaResultado = res;
    JM.sonido('cofre');
    JM.render();
    JM.toast(res.mensaje);
  }, 4350);
};

/* ---------- Delegación de eventos ---------- */
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-ir],[data-perfil],[data-jugartab],[data-cartastab],[data-rar],[data-arenatab],[data-clantab],[data-ligaper],[data-fintab],[data-regtab],[data-ajtab],[data-accion],[data-abrir-cofre],[data-iniciar-cofre],[data-flip],[data-reclamar-arena],[data-reclamar-pase],[data-canjear],[data-aprobar-canje],[data-rechazar-canje],[data-partida],[data-cumplir],[data-copiar-mision],[data-copiar-texto],[data-quiz],[data-reto],[data-reto-ver],[data-apartado-ok],[data-vtipo],[data-vacc],[data-vpago],[data-vseg],[data-equipo-vendido],[data-editar-persona],[data-editar-mision]');
  if (!el) {
    if (e.target.id === 'modal') JM.cerrarModal();
    return;
  }
  const p = JM.actual();

  if (el.dataset.perfil) {
    JM.S.perfilActual = el.dataset.perfil;
    JM.guardar();
    JM.sonido('click');
    JM.ui.vista = 'inicio';
    JM.render();
    return;
  }
  if (el.dataset.ir) {
    JM.sonido('click');
    JM.ir(el.dataset.ir);
    return;
  }
  if (el.dataset.jugartab) { JM.ui.jugarTab = el.dataset.jugartab; JM.render(); return; }
  if (el.dataset.cartastab) { JM.ui.cartasTab = el.dataset.cartastab; JM.render(); return; }
  if (el.dataset.rar) { JM.ui.rarFiltro = el.dataset.rar; JM.render(); return; }
  if (el.dataset.arenatab) { JM.ui.arenaTab = el.dataset.arenatab; JM.render(); return; }
  if (el.dataset.clantab) { JM.ui.clanTab = el.dataset.clantab; JM.render(); return; }
  if (el.dataset.ligaper) { JM.ui.ligaPer = el.dataset.ligaper; JM.render(); return; }
  if (el.dataset.fintab) { JM.ui.finTab = el.dataset.fintab; JM.render(); return; }
  if (el.dataset.regtab) { JM.ui.regTab = el.dataset.regtab; JM.render(); return; }
  if (el.dataset.ajtab) { JM.ui.ajTab = el.dataset.ajtab; JM.render(); return; }

  if (el.dataset.flip) {
    const card = el.closest('.carta-wrap') || el.closest('.carta-flip') || el;
    card.classList.toggle('volteada');
    JM.sonido('click');
    return;
  }
  if (el.dataset.iniciarCofre !== undefined) {
    if (!p) return;
    if (JM.iniciarCofre(p.id, Number(el.dataset.iniciarCofre))) {
      JM.sonido('click');
      JM.toast('Cofre abriéndose');
      JM.render();
    } else {
      JM.toast('Ya tienes otro cofre abriéndose');
    }
    return;
  }
  if (el.dataset.abrirCofre !== undefined) {
    if (!p) return;
    const res = JM.abrirCofre(p.id, Number(el.dataset.abrirCofre));
    if (!res) { JM.toast('Este cofre todavía no está listo'); return; }
    JM.mostrarOverlayCofre(res);
    JM.render();
    return;
  }
  if (el.dataset.reclamarArena) {
    if (!p) return;
    const j = JM.juegoDe(p.id);
    const n = Number(el.dataset.reclamarArena);
    if (j.arenasReclamadas.includes(n)) return;
    j.arenasReclamadas.push(n);
    const ar = JM.ARENAS.find(a => a.n === n);
    if (ar) { j.monedas += (ar.monedas || 80); j.gemas += (ar.gemas || 5); JM.darCofre(p.id, ar.cofre || 'oro'); }
    JM.guardar();
    JM.sonido('nivel');
    JM.toast('Premio de Arena ' + n + ' reclamado');
    JM.render();
    return;
  }
  if (el.dataset.reclamarPase) {
    if (!p) return;
    const j = JM.juegoDe(p.id);
    const tier = Number(el.dataset.reclamarPase);
    if (j.paseReclamados.includes(tier)) return;
    const pv = JM.PASE_TIERS.find(x => x.tier === tier);
    if (!pv) return;
    j.paseReclamados.push(tier);
    if (pv.tipo === 'monedas') j.monedas += pv.valor;
    else if (pv.tipo === 'gemas') j.gemas += pv.valor;
    else if (pv.tipo === 'cofre') JM.darCofre(p.id, pv.valor);
    JM.guardar();
    JM.sonido('nivel');
    JM.toast('Nivel ' + tier + ' del Pase reclamado');
    JM.render();
    return;
  }
  if (el.dataset.canjear) {
    if (!p) return;
    const item = JM.S.premios.find(t => t.id === el.dataset.canjear);
    if (!item) return;
    const j = JM.juegoDe(p.id);
    const fp = JM.fondoPremios();
    if (item.requiereFondo && fp.disponible < JM.num(item.costoPesos)) { JM.toast('El fondo de premios aún no cubre este canje'); return; }
    if (j.monedas < JM.num(item.monedas)) { JM.toast('Te faltan monedas'); return; }
    j.monedas -= JM.num(item.monedas);
    if (!item.requiereFondo) {
      if (item.efecto === 'cofre_oro') JM.darCofre(p.id, 'oro');
      else if (item.efecto === 'cofre_magico') JM.darCofre(p.id, 'magico');
      else if (item.efecto === 'giro_ruleta') j.girosRuleta = (j.girosRuleta || 0) + 1;
      else if (item.efecto === 'escudo') j.escudosRacha = (j.escudosRacha || 0) + 1;
      JM.toast('Canje listo: ' + item.nombre);
    } else {
      JM.S.canjes.unshift({ id: JM.uid('cj'), personaId: p.id, premioId: item.id, premioNombre: item.nombre, monedas: item.monedas, costoPesos: item.costoPesos, requiereFondo: true, fecha: JM.hoy(), estatus: 'pendiente' });
      JM.toast('Solicitud enviada al dueño para aprobar');
    }
    JM.guardar();
    JM.sonido('moneda');
    JM.render();
    return;
  }
  if (el.dataset.aprobarCanje) {
    const c = JM.S.canjes.find(x => x.id === el.dataset.aprobarCanje);
    if (c) { c.estatus = 'aprobado'; JM.guardar(); JM.toast('Canje aprobado'); JM.render(); }
    return;
  }
  if (el.dataset.rechazarCanje) {
    const c = JM.S.canjes.find(x => x.id === el.dataset.rechazarCanje);
    if (c) { c.estatus = 'rechazado'; JM.guardar(); JM.toast('Canje rechazado'); JM.render(); }
    return;
  }
  if (el.dataset.partida) {
    if (!p) return;
    const r = JM.registrarPartida(p.id, el.dataset.partida, el.dataset.detalle || 'Partida rápida');
    JM.sonido('moneda');
    JM.toast('+' + r.trofeos + ' trofeos, +' + r.monedas + ' monedas' + (r.cofreDado ? ' y 1 cofre nuevo' : ''));
    JM.render();
    return;
  }
  if (el.dataset.cumplir) {
    if (!p) return;
    const mid = el.dataset.cumplir;
    if (JM.cumplida(mid, p.id, JM.hoy())) return;
    const t = JM.S.plantillas.find(x => x.id === mid);
    if (!t) return;
    JM.marcarMision(p.id, mid);
    JM.S.registros = JM.S.registros || [];
    JM.S.registros.push({ id: JM.uid('r'), personaId: p.id, plantillaId: mid, fecha: JM.hoy(), nota: '', puntos: t ? t.puntos : 15 });
    const r = JM.registrarMisionObjetivo ? JM.registrarMisionObjetivo(p.id, t) : JM.registrarPartida(p.id, 'mision', t ? t.titulo : 'Misión');
    JM.sonido('moneda');
    JM.toast('Misión lista · +' + r.trofeos + ' trofeos');
    JM.render();
    return;
  }
  if (el.dataset.copiarMision) {
    let t = JM.S.plantillas.find(x => x.id === el.dataset.copiarMision);
    if (t && JM.objetivoVista && p) t = JM.objetivoVista(t, p.id);
    if (t && t.ejemplo && navigator.clipboard) navigator.clipboard.writeText(t.ejemplo).catch(() => {});
    JM.toast('Mensaje copiado');
    return;
  }
  if (el.dataset.copiarTexto) {
    if (navigator.clipboard) navigator.clipboard.writeText(el.dataset.copiarTexto).catch(() => {});
    JM.toast('Enlace copiado');
    return;
  }
  if (el.dataset.quiz !== undefined) {
    const q = JM.ui.quiz;
    if (!q || q.elegida !== null) return;
    q.elegida = el.dataset.quiz;
    if (q.elegida === q.correcta) { q.aciertos++; JM.sonido('moneda'); }
    JM.render();
    return;
  }
  if (el.dataset.apartadoOk) {
    const ap = JM.S.apartados.find(x => x.id === el.dataset.apartadoOk);
    if (ap) { ap.estatus = 'liquidado'; JM.guardar(); JM.toast('Apartado liquidado'); JM.render(); }
    return;
  }

  // Venta toggles
  if (el.dataset.vtipo) { JM.ui.venta.tipo = el.dataset.vtipo; JM.render(); return; }
  if (el.dataset.vacc) { JM.ui.venta.accesorio = el.dataset.vacc === '1'; JM.render(); return; }
  if (el.dataset.vpago) { JM.ui.venta.pago = el.dataset.vpago; JM.render(); return; }
  if (el.dataset.vseg) { JM.ui.venta.seguimiento = el.dataset.vseg === '1'; JM.render(); return; }

  if (el.dataset.equipoVendido) {
    const eq = JM.S.equipos.find(x => x.id === el.dataset.equipoVendido);
    if (eq) { eq.estatus = 'vendido'; JM.guardar(); JM.toast('Equipo marcado como vendido'); JM.render(); }
    return;
  }
  if (el.dataset.editarPersona) {
    const x = JM.S.equipo.find(a => a.id === el.dataset.editarPersona);
    if (x) JM.formPersona(x, x.sucursalId);
    return;
  }
  if (el.dataset.editarMision) {
    const t = JM.S.plantillas.find(a => a.id === el.dataset.editarMision);
    if (t) JM.formMision(t);
    return;
  }

  const acc = el.dataset.accion;
  if (!acc) return;

  if (acc === 'cambiar' || acc === 'cambiar-perfil') { JM.S.perfilActual = null; JM.guardar(); JM.render(); return; }
  if (acc === 'toggle-sonido' || acc === 'sonido') { JM.S.config.sonido = !JM.S.config.sonido; JM.guardar(); JM.render(); return; }
  if (acc === 'cerrar-modal') { JM.cerrarModal(); return; }
  if (acc === 'cerrar-modal-render') { JM.cerrarModal(); JM.render(); return; }
  if (acc === 'cerrar-overlay') { JM.cerrarOverlay(); JM.render(); return; }
  if (acc === 'girar-ruleta') { JM.accionGirarRuleta(); return; }
  if (acc === 'quiz-siguiente') {
    if (!JM.ui.quiz) return;
    JM.ui.quiz.n++;
    if (JM.ui.quiz.n > 5) {
      if (JM.ui.quiz.aciertos >= 4 && p) JM.registrarPartida(p.id, 'quiz', 'Quiz de modelos (' + JM.ui.quiz.aciertos + '/5)');
      JM.ui.quiz.fin = true;
    } else {
      Object.assign(JM.ui.quiz, JM.nuevaPregunta());
      JM.ui.quiz.elegida = null;
    }
    JM.render();
    return;
  }
  if (acc === 'quiz-reiniciar') { JM.ui.quiz = null; JM.render(); return; }
  if (acc === 'reclamar-clan') {
    if (!p) return;
    const cs = JM.clanSemana();
    if (!cs.completa) return;
    JM.S.clanReclamado[cs.wk] = true;
    JM.S.equipo.filter(x => x.activo).forEach(x => {
      JM.darCofre(x.id, 'clan');
      JM.juegoDe(x.id).girosRuleta = (JM.juegoDe(x.id).girosRuleta || 0) + 1;
    });
    JM.guardar();
    JM.sonido('nivel');
    JM.toast('Cofre del Clan y +1 giro de Ruleta entregados a todo el equipo');
    JM.render();
    return;
  }
  if (acc === 'reclamar-login') {
    if (!p) return;
    const res = JM.reclamarLogin(p.id);
    if (res) { JM.sonido('nivel'); JM.toast('Regalo diario del día ' + res.dia + ' reclamado'); JM.render(); }
    return;
  }
  if (acc === 'guardar-venta') {
    const v = JM.ui.venta || {};
    const modelo = (document.getElementById('v_modelo')?.value || '').trim();
    const precioBase = JM.num(document.getElementById('v_base')?.value);
    const precio = JM.num(document.getElementById('v_precio')?.value);
    const costo = JM.num(document.getElementById('v_costo')?.value);
    const gAcc = v.accesorio ? JM.num(document.getElementById('v_gacc')?.value) : 0;
    const vendId = document.getElementById('v_vend')?.value || (p ? p.id : 'per_dueno');
    const enlaceId = document.getElementById('v_enlace')?.value || '';
    if (!modelo || !precio || !precioBase) { JM.toast('Completa modelo, precio base y precio final'); return; }
    const acreditadoId = enlaceId || vendId;
    const nueva = {
      id: JM.uid('v'), fecha: JM.hoy(), modelo, precio, precioBase, costo,
      accesorio: !!v.accesorio, gananciaAccesorio: gAcc, pago: v.pago || 'Transferencia',
      tipo: v.tipo || 'venta', seguimiento: !!v.seguimiento,
      vendedorId: acreditadoId, enlaceAsesorId: enlaceId || null,
      sucursalId: JM.S.sucursales[0]?.id || 'suc_1', ejemplo: false
    };
    JM.S.ventas.push(nueva);
    const tipoPartida = nueva.tipo === 'encargo' ? 'encargo' : (nueva.accesorio ? 'ventaAccesorio' : 'venta');
    const r = JM.registrarPartida(acreditadoId, tipoPartida, nueva.modelo, nueva.modelo);
    const rec = JM.revisarReclutamiento(acreditadoId);
    JM.ui.venta = null;
    JM.guardar();
    JM.sonido('nivel');
    JM.toast('Venta guardada · +' + r.trofeos + ' trofeos' + (rec ? ' + Cofre de Reclutador para ' + rec.reclutador.nombre : ''));
    JM.ir('inicio');
    return;
  }
  if (acc === 'guardar-gasto') {
    const concepto = (document.getElementById('g_con')?.value || '').trim();
    const categoria = document.getElementById('g_cat')?.value || 'Otros';
    const monto = JM.num(document.getElementById('g_monto')?.value);
    if (!concepto || !monto) { JM.toast('Escribe concepto y monto'); return; }
    JM.S.gastos.push({ id: JM.uid('g'), fecha: JM.hoy(), concepto, categoria, monto, ejemplo: false });
    JM.guardar();
    JM.sonido('moneda');
    JM.toast('Gasto guardado');
    JM.ir('finanzas');
    return;
  }
  if (acc === 'agregar-equipo') {
    const mod = (document.getElementById('eq_modelo')?.value || '').trim();
    const fecha = document.getElementById('eq_fecha')?.value || JM.hoy();
    if (!mod) { JM.toast('Escribe el modelo'); return; }
    JM.S.equipos.push({ id: JM.uid('eq'), modelo: mod, fechaEntrada: fecha, foto: 'img/real-17.jpg', estatus: 'disponible', ejemplo: false });
    JM.guardar();
    JM.toast('Equipo agregado');
    JM.render();
    return;
  }
  if (acc === 'mover') {
    const sobre = document.getElementById('mv_sobre')?.value || 'colchon';
    const monto = JM.num(document.getElementById('mv_monto')?.value);
    if (!monto) { JM.toast('Escribe un monto'); return; }
    JM.S.movimientosSobres.push({ id: JM.uid('mv'), fecha: JM.hoy(), sobre, tipo: el.dataset.tipo, monto });
    JM.guardar();
    JM.toast('Movimiento guardado');
    JM.render();
    return;
  }
  if (acc === 'guardar-negocio') {
    const c = JM.S.config;
    document.querySelectorAll('[data-fijo]').forEach(inp => {
      const f = c.gastosFijos.find(x => x.id === inp.dataset.fijo);
      if (f) {
          f.monto = JM.num(inp.value);
          if (f.id === 'sueldo_asesor' && f.frecuencia === 'semanal') {
            const pg = JM.S.personal && JM.S.personal.pagos.find(x => x.id === 'pg_mario');
            if (pg) pg.monto = f.monto;
          }
        }
    });
    c.sueldoDueno = JM.num(document.getElementById('cfg_sueldo')?.value);
    c.metaInventario = JM.num(document.getElementById('cfg_inv')?.value);
    c.metaLocal = JM.num(document.getElementById('cfg_local')?.value);
    c.diasAlertaEquipo = JM.num(document.getElementById('cfg_dias')?.value) || 5;
    c.pctFondoPremios = JM.clamp(JM.num(document.getElementById('cfg_pct_fondo')?.value), 1, 50);
    c.metaClanVentas = JM.num(document.getElementById('cfg_clan')?.value) || 10;
    document.querySelectorAll('[data-meta]').forEach(inp => {
      const m = c.metasLargo.find(x => x.id === inp.dataset.meta);
      if (m) m.avance = JM.clamp(JM.num(inp.value), 0, 100);
    });
    JM.guardar();
    JM.toast('Cambios guardados');
    JM.render();
    return;
  }
  if (acc === 'guardar-juego-cfg') {
    const c = JM.S.config;
    document.querySelectorAll('[data-trof]').forEach(inp => { c.trofeos[inp.dataset.trof] = Math.max(1, JM.num(inp.value)); });
    document.querySelectorAll('[data-tcof]').forEach(inp => { c.tiemposCofreMin[inp.dataset.tcof] = Math.max(0.1, JM.num(inp.value)); });
    JM.guardar();
    JM.toast('Reglas del juego actualizadas');
    JM.render();
    return;
  }
  if (acc === 'nueva-persona') { JM.formPersona(null, el.dataset.sucursal); return; }
  if (acc === 'guardar-persona') {
    const id = el.dataset.id;
    const nombre = (document.getElementById('pp_nombre')?.value || '').trim();
    const rol = document.getElementById('pp_rol')?.value || 'asesor_externo';
    const codigo = (document.getElementById('pp_codigo')?.value || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const rec = document.getElementById('pp_rec')?.value || null;
    const suc = document.getElementById('pp_suc')?.value || JM.S.sucursales[0]?.id;
    if (!nombre) { JM.toast('Escribe un nombre'); return; }
    if (id) {
      const ex = JM.S.equipo.find(x => x.id === id);
      if (ex) { ex.nombre = nombre; ex.rol = rol; ex.codigoEnlace = codigo; ex.reclutadoPor = rec; ex.sucursalId = suc; }
    } else {
      const nid = JM.uid('per');
      JM.S.equipo.push({ id: nid, nombre, rol, sucursalId: suc, nivel: 'nuevo', horario: rol === 'asesor_externo' ? 'Libre' : 'Lun-Vie', codigoEnlace: codigo, reclutadoPor: rec, activo: true, ejemplo: false });
      JM.juegoDe(nid);
    }
    JM.guardar();
    JM.cerrarModal();
    JM.toast('Persona guardada');
    JM.render();
    return;
  }
  if (acc === 'nueva-sucursal') {
    const n = JM.S.sucursales.length + 1;
    JM.S.sucursales.push({ id: JM.uid('suc'), nombre: 'Sucursal ' + n });
    JM.guardar();
    JM.toast('Sucursal ' + n + ' agregada');
    JM.render();
    return;
  }
  if (acc === 'nueva-mision') {
    JM.formMision({ id: '', titulo: '', paso: '', ejemplo: '', puntos: 15, nivelMin: 'nuevo', roles: ['asesor', 'asesor_externo'], activa: true });
    return;
  }
  if (acc === 'guardar-mision') {
    const id = el.dataset.id;
    const titulo = (document.getElementById('pm_titulo')?.value || '').trim();
    const paso = (document.getElementById('pm_paso')?.value || '').trim();
    const ejemplo = (document.getElementById('pm_ej')?.value || '').trim();
    const puntos = JM.num(document.getElementById('pm_pts')?.value) || 15;
    const nivelMin = document.getElementById('pm_nivel')?.value || 'nuevo';
    if (!titulo) { JM.toast('Escribe un título'); return; }
    if (id) {
      const t = JM.S.plantillas.find(x => x.id === id);
      if (t) { t.titulo = titulo; t.paso = paso; t.ejemplo = ejemplo; t.puntos = puntos; t.nivelMin = nivelMin; }
    } else {
      JM.S.plantillas.push({ id: JM.uid('m'), roles: ['asesor', 'asesor_externo'], nivelMin, titulo, paso, ejemplo, puntos, categoria: 'ventas', activa: true });
    }
    JM.guardar();
    JM.cerrarModal();
    JM.toast('Misión guardada');
    JM.render();
    return;
  }
  if (acc === 'exportar') {
    const blob = new Blob([JSON.stringify(JM.S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'juego-mobstar-respaldo-' + JM.hoy() + '.json';
    a.click();
    JM.toast('Respaldo descargado');
    return;
  }
  if (acc === 'borrar-ejemplo') {
    JM.modal('<h2 class="fut" style="color:var(--morado);font-size:13px">Empezar con mis datos reales</h2>' +
      '<p style="font-size:13px">Se quitan los datos de muestra y el progreso de ejemplo. Después, tu avance real se guarda en la nube cuando inicias sesión.</p>' +
      '<div class="grid2" style="margin-top:12px"><button class="btn" data-accion="confirmar-datos-reales">Sí, empezar</button><button class="btn sec" data-accion="cerrar-modal">Cancelar</button></div>');
    return;
    JM.S.ventas = JM.S.ventas.filter(v => !v.ejemplo);
    JM.S.gastos = JM.S.gastos.filter(g => !g.ejemplo);
    JM.S.equipos = JM.S.equipos.filter(eq => !eq.ejemplo);
    JM.S.equipo = JM.S.equipo.filter(x => !x.ejemplo);
    JM.S.ejemploActivo = false;
    JM.guardar();
    JM.toast('Datos de ejemplo borrados');
    JM.render();
    return;
  }
  if (acc === 'reiniciar') {
    localStorage.removeItem(JM.KEY);
    JM.S = JM.semilla();
    JM.asegurarRed(JM.S);
    JM.guardar();
    JM.toast('Reiniciado con datos de ejemplo');
    JM.render();
    return;
  }
});

// Live calculation on sale form inputs
document.addEventListener('input', (e) => {
  const id = e.target.id;
  if (!JM.ui.venta) return;
  if (['v_modelo', 'v_base', 'v_precio', 'v_costo', 'v_gacc', 'v_vend', 'v_enlace'].includes(id)) {
    JM.ui.venta.modelo = document.getElementById('v_modelo')?.value || '';
    JM.ui.venta.precioBase = document.getElementById('v_base')?.value || '';
    JM.ui.venta.precio = document.getElementById('v_precio')?.value || '';
    JM.ui.venta.costo = document.getElementById('v_costo')?.value || '';
    JM.ui.venta.gananciaAccesorio = document.getElementById('v_gacc')?.value || '';
    JM.ui.venta.vendedorId = document.getElementById('v_vend')?.value || JM.ui.venta.vendedorId;
    JM.ui.venta.enlaceAsesorId = document.getElementById('v_enlace')?.value || '';
    const box = document.getElementById('v_res');
    if (box) box.innerHTML = JM.resultadoVenta(JM.ui.venta);
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'imp' && e.target.files?.[0]) {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const parsed = JSON.parse(fr.result);
        if (parsed && parsed.equipo) { JM.S = parsed; JM.guardar(); JM.toast('Respaldo cargado'); JM.render(); }
      } catch (_) { JM.toast('Archivo no válido'); }
    };
    fr.readAsText(e.target.files[0]);
  }
  if (['v_vend', 'v_enlace'].includes(e.target.id) && JM.ui.venta) {
    JM.ui.venta.vendedorId = document.getElementById('v_vend')?.value || JM.ui.venta.vendedorId;
    JM.ui.venta.enlaceAsesorId = document.getElementById('v_enlace')?.value || '';
    const box = document.getElementById('v_res');
    if (box) box.innerHTML = JM.resultadoVenta(JM.ui.venta);
  }
});

// Live chest countdown updater every 1s
setInterval(() => {
  const p = JM.actual();
  if (!p) return;
  JM.actualizarCofres();
  document.querySelectorAll('[data-hasta]').forEach(el => {
    const fin = Number(el.dataset.hasta);
    const left = Math.max(0, fin - Date.now());
    el.textContent = JM.formatoTiempo(left);
    if (left === 0 && JM.ui.vista === 'inicio') JM.render();
  });
}, 1000);

// URL query params for direct navigation
JM.aplicarQuery = function () {
  const q = new URLSearchParams(location.search);
  const perf = q.get('perfil');
  if (perf) {
    const map = { dueno: 'per_dueno', asesor: 'per_asesor', mario: 'per_asesor', luis: 'per_ext_luis', sofia: 'per_ext_sofia', diego: 'per_ext_diego' };
    JM.S.perfilActual = map[perf] || perf;
    JM.guardar();
  }
  const vista = q.get('vista');
  if (vista) JM.ui.vista = vista;
  const clantab = q.get('clantab');
  if (clantab) JM.ui.clanTab = clantab;
  const sub = q.get('subtab');
  if (sub) {
    if (vista === 'clan') JM.ui.clanTab = sub;
    if (vista === 'arena') JM.ui.arenaTab = sub;
    if (vista === 'jugar') JM.ui.jugarTab = sub;
    if (vista === 'finanzas') JM.ui.finTab = sub;
    if (vista === 'registrar') JM.ui.regTab = sub;
    if (vista === 'ajustes') JM.ui.ajTab = sub;
    if (vista === 'personal') JM.ui.personalTab = sub;
    if (vista === 'respuestas') JM.ui.respTab = sub;
  }
};

// Boot
JM.aplicarQuery();
JM.render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

})(window.JM);
