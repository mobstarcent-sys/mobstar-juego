/* Juego Mobstar v3 - Pantallas: Mi dinero, secundarias, batallas, Top Global, respuestas, supervisión */
window.JM = window.JM || {};
(function (JM) {
'use strict';

JM.ui = JM.ui || {};
JM.ui.personalTab = JM.ui.personalTab || 'tope';
JM.ui.clanTab = JM.ui.clanTab || 'clan';
JM.ui.topModo = JM.ui.topModo || 'temporada';
JM.ui.respTab = JM.ui.respTab || 'biblioteca';
JM.ui.supPersona = JM.ui.supPersona || 'per_asesor';
JM.ui.supDias = JM.ui.supDias || 7;
JM.ui.gastoCat = JM.ui.gastoCat || 'comida';

const pct = n => Math.round(n) + '%';

/* ---------- Avisos y tarjetas del lobby ---------- */
JM.avisosV3 = function (p, sinPagos) {
  let html = '';
  const e = JM.estadoTope(p.id);
  if (e.nivel === 'pasado') {
    html += '<div class="aviso-tope pasado"><b>Te pasaste del tope de hoy</b><span>Llevas ' + JM.money(e.gastado) + ' de ' + JM.money(e.tope) + '. Mañana es un nuevo día para volver al tope. Hoy solo pierdes el bono de día disciplinado.</span></div>';
  } else if (e.nivel === 'alerta') {
    html += '<div class="aviso-tope alerta"><b>Vas en ' + pct(e.pct) + ' de tu tope de hoy</b><span>Te quedan ' + JM.money(Math.max(0, e.restante)) + ' para hoy. Cuida los gastos que faltan.</span></div>';
  }
  const rec = sinPagos ? [] : JM.recordatoriosPago(p);
  if (rec.length) {
    html += '<div class="aviso-tope pago"><b>Recordatorio de pagos</b>' + rec.map(o => '<span>' + JM.esc(o.pago.nombre) + ' · ' + JM.money(o.pago.monto) + ' · ' + (o.dias < 0 ? 'venció hace ' + (-o.dias) + ' días' : (o.dias === 0 ? 'vence hoy' : 'vence en ' + o.dias + (o.dias === 1 ? ' día' : ' días'))) + '</span>').join('') + '</div>';
  }
  return html;
};

JM.tarjetasV3 = function (p) {
  const e = JM.estadoTope(p.id);
  const ancho = JM.clamp(e.pct, 0, 100);
  let html = '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 class="fut" style="margin:0">Mi dinero · tope de hoy</h2>' +
    '<button class="btn mini" data-ir="personal" data-ptab="tope">Gasté</button></div>' +
    '<p style="margin:6px 0"><b>' + JM.money(e.gastado) + '</b> de ' + JM.money(e.tope) + ' (' + pct(e.pct) + ')</p>' +
    '<div class="barra"><i class="' + (e.nivel === 'pasado' ? 'rojo' : (e.nivel === 'alerta' ? 'ambar' : '')) + '" data-w="' + ancho + '"></i></div>' +
    '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">' +
    '<button class="check" data-ir="personal" data-ptab="pronostico">Pronóstico</button>' +
    '<button class="check" data-ir="personal" data-ptab="pagos">Pagos</button>' +
    '<button class="check" data-ir="respuestas">Respuestas</button>' +
    (p.rol === 'dueno' ? '<button class="check" data-ir="supervision">Supervisión</button>' : '') +
    '</div></section>';

  const prox = JM.proximosPagos(p, 30).filter(o => !o.hecho).slice(0, 3);
  const sobre = p.rol === 'dueno' ? JM.sobreFijosRestante() : null;
  html += '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center"><h2 class="fut" style="margin:0">Próximos pagos</h2>' +
    '<button class="btn mini sec" data-ir="personal" data-ptab="pagos">Ver calendario</button></div>' +
    (prox.length ? '<div class="lista" style="margin-top:8px">' + prox.map(o => {
      const cubre = sobre ? sobre.restante >= JM.num(o.pago.monto) : null;
      return '<div class="item"><div><b>' + JM.esc(o.pago.nombre) + '</b> ' + (o.pago.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
        '<small>' + JM.fechaLarga(o.fecha) + (o.dias === 0 ? ' · hoy' : (o.dias > 0 ? ' · en ' + o.dias + ' días' : ' · vencido')) + '</small>' +
        (cubre === false ? '<small class="neg">El sobre de gastos fijos no alcanza todavía</small>' : (cubre === true ? '<small class="pos">El sobre de gastos fijos lo cubre</small>' : '')) + '</div>' +
        '<div class="der">' + JM.money(o.pago.monto) + '</div></div>';
    }).join('') + '</div>' : '<p class="muted" style="margin:8px 0 0">No hay pagos próximos.</p>') + '</section>';
  return html;
};

/* ---------- Mi dinero ---------- */
JM.vistaPersonal = function (p) {
  const tab = JM.ui.personalTab || 'tope';
  let html = JM.hud(p);
  html += '<div class="tabs"><button class="' + (tab === 'tope' ? 'on' : '') + '" data-accion="ptab" data-ptab="tope">Tope diario</button>' +
    '<button class="' + (tab === 'pronostico' ? 'on' : '') + '" data-accion="ptab" data-ptab="pronostico">Pronóstico</button>' +
    '<button class="' + (tab === 'pagos' ? 'on' : '') + '" data-accion="ptab" data-ptab="pagos">Pagos</button></div>';
  html += JM.avisosV3(p, tab === 'pagos');
  if (tab === 'tope') html += JM.tabTope(p);
  else if (tab === 'pronostico') html += JM.tabPronostico(p);
  else html += JM.tabPagos(p);
  return html;
};

JM.tabTope = function (p) {
  const pf = JM.pfDe(p.id);
  const e = JM.estadoTope(p.id);
  const mes = JM.mesDe(JM.hoy());
  const gastadoMes = JM.gastoPersonalMes(p.id, mes);
  const racha = JM.rachaDisciplina(p.id);
  const hoyGastos = JM.S.personal.gastos.filter(g => g.personaId === p.id && g.fecha === JM.hoy());
  const recientes = JM.S.personal.gastos.filter(g => g.personaId === p.id).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
  let html = '<section class="hero"><div class="kicker fut">Tope diario personal</div>' +
    '<div class="nivel fut">' + JM.money(e.gastado) + ' de ' + JM.money(e.tope) + '</div>' +
    '<div class="sub">Tu presupuesto personal es ' + JM.money(pf.presupuestoMensual) + ' al mes, unos ' + JM.money(e.tope) + ' por día.</div>' +
    '<div class="barra clara" style="margin:10px 0 6px"><i data-w="' + JM.clamp(e.pct, 0, 100) + '"></i></div>' +
    '<div class="sub">' + (e.restante >= 0 ? 'Te quedan ' + JM.money(e.restante) + ' hoy' : 'Te pasaste por ' + JM.money(-e.restante)) + ' · Racha disciplinada: ' + racha + (racha === 1 ? ' día' : ' días') + '</div></section>';

  html += '<section class="card"><h2 class="fut">Gasté</h2>' +
    '<label for="gp_monto">Cantidad</label><input id="gp_monto" inputmode="decimal" placeholder="$">' +
    '<label>Categoría</label><div class="seg cats">' + Object.entries(JM.CATS_PERSONALES).map(([k, v]) => '<button class="' + (JM.ui.gastoCat === k ? 'on' : '') + '" data-accion="gcat" data-gcat="' + k + '">' + v + '</button>').join('') + '</div>' +
    '<label for="gp_nota">Nota (opcional)</label><input id="gp_nota" placeholder="Ej. Comida con un cliente">' +
    '<div class="grid2" style="margin-top:10px"><button class="btn" data-accion="guardar-gasto-personal">Guardar gasto</button>' +
    '<button class="btn sec" data-accion="sin-gasto">Hoy no gasté</button></div>' +
    (p.rol === 'dueno' ? '<p class="muted" style="margin:8px 0 0">Tus gastos personales se guardan aparte de los gastos del negocio.</p>' : '<p class="muted" style="margin:8px 0 0">Solo tú ves tus gastos personales.</p>') +
    '</section>';

  html += '<section class="card suave"><h2 class="fut">Tu presupuesto</h2>' +
    '<div class="fila-cfg"><span>Presupuesto personal al mes</span><input id="pf_pres" inputmode="decimal" value="' + JM.num(pf.presupuestoMensual) + '"></div>' +
    '<button class="btn sec" data-accion="guardar-presupuesto">Guardar presupuesto</button>' +
    '<div class="grid2" style="margin-top:10px"><div class="stat"><small>Gastado este mes</small><b>' + JM.money(gastadoMes) + '</b></div>' +
    '<div class="stat"><small>Días disciplinados</small><b>' + JM.pfDe(p.id).premiosDia.length + '</b></div></div>' +
    '<p class="muted" style="margin:8px 0 0">Cada día que terminas sin pasarte del tope suma +10 monedas y cuenta para tu racha y el logro Semana sin pasarse del tope.</p></section>';

  html += '<section class="card"><h2 class="fut">Gastos personales recientes</h2>' +
    (recientes.length ? '<div class="lista">' + recientes.map(g => '<div class="item"><div><b>' + (JM.CATS_PERSONALES[g.categoria] || 'Otros') + '</b> ' + (g.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
      '<small>' + JM.fechaLarga(g.fecha) + (g.nota ? ' · ' + JM.esc(g.nota) : '') + '</small></div><div class="der">' + JM.money(g.monto) + ' <button class="check" data-accion="borrar-gasto-personal" data-id="' + g.id + '">Borrar</button></div></div>').join('') + '</div>' : '<p class="muted">Aún no hay gastos personales anotados.</p>') +
    (hoyGastos.length ? '' : '') + '</section>';
  return html;
};

JM.tabPronostico = function (p) {
  JM.marcarMision(p.id, 'disc_pronostico');
  JM.guardar();
  if (p.rol === 'dueno') {
    const f = JM.pronosticoDueno();
    const pos = f.cierre >= 0;
    let html = '<section class="hero pronostico ' + (pos ? 'pos-bg' : 'neg-bg') + '"><div class="kicker fut">Pronóstico de fin de mes</div>' +
      '<div class="cierre-grande">' + (pos ? 'Vas a cerrar en +' + JM.money(f.cierre) : 'Vas a cerrar en -' + JM.money(-f.cierre)) + '</div>' +
      '<div class="sub">Negocio y tu pago, al ritmo de los primeros ' + f.dEl + ' días del mes.</div></section>';
    html += '<section class="card"><h2 class="fut">Cómo se calcula</h2><div class="lista">' +
      '<div class="item"><div>Ganancia del negocio hasta hoy<small>Ventas menos gastos del negocio</small></div><div class="der">' + JM.money(f.ganancia) + '</div></div>' +
      '<div class="item"><div>Ganancia proyectada al cierre<small>Ritmo de ' + JM.money(f.ritmo) + ' por día</small></div><div class="der">' + JM.money(f.proyGanancia) + '</div></div>' +
      '<div class="item"><div>Gastos fijos del mes<small>Incluye el sueldo base de Mario: ' + JM.sueldoMarioMes().cantidad + ' × ' + JM.money(JM.sueldoMarioMes().semanal) + ' = ' + JM.money(JM.sueldoMarioMes().total) + ' este mes</small></div><div class="der">-' + JM.money(f.fijos) + '</div></div>' +
      '<div class="item"><div>Tu sueldo del mes<small>Se resta para ver tu cierre real</small></div><div class="der">-' + JM.money(f.sueldo) + '</div></div>' +
      '<div class="item"><div>Tu gasto personal proyectado<small>Llevas ' + JM.money(f.gastoPers) + ' este mes</small></div><div class="der">-' + JM.money(f.proyPersonal) + '</div></div>' +
      '</div></section>';
    html += '<section class="card"><h2 class="fut">Lo que falta</h2><div class="grid2">' +
      '<div class="stat"><small>Para llegar a $0</small><b>' + (f.falta0 > 0 ? JM.money(f.extraDia0) + ' más al día' : 'Ya vas arriba') + '</b><small>' + (f.falta0 > 0 ? 'Unas ' + (Math.round(f.ventasDia0 * 10) / 10) + ' ventas al día extra' : '') + '</small></div>' +
      '<div class="stat"><small>Para llegar a Nivel 1 (' + JM.money(f.n1) + ')</small><b>' + (f.faltaN1 > 0 ? JM.money(f.extraDiaN1) + ' más al día' : 'Ya vas arriba') + '</b><small>' + (f.faltaN1 > 0 ? 'Unas ' + (Math.round(f.ventasDiaN1 * 10) / 10) + ' ventas al día extra' : '') + '</small></div>' +
      '</div><p class="muted" style="margin:8px 0 0">Quedan ' + f.restantes + ' días contando hoy. Se calcula con ' + JM.money(f.prom) + ' de ganancia promedio por equipo.</p></section>';
    html += '<section class="card insight"><h2 class="fut">Sugerencia</h2><p style="margin:0;font-size:13px">' + f.sugerencia + '</p></section>';
    return html;
  }
  const f = JM.pronosticoPersona(p.id);
  const pf = JM.pfDe(p.id);
  const pos = f.cierre >= 0;
  let html = '<section class="hero pronostico ' + (pos ? 'pos-bg' : 'neg-bg') + '"><div class="kicker fut">Tu pronóstico de fin de mes</div>' +
    '<div class="cierre-grande">' + (pos ? 'Vas a cerrar en +' + JM.money(f.cierre) : 'Vas a cerrar en -' + JM.money(-f.cierre)) + '</div>' +
    '<div class="sub">Tus ingresos menos tus gastos personales, proyectados al cierre del mes.</div></section>';
  html += '<section class="card"><h2 class="fut">Tus ingresos del mes</h2><div class="lista">' +
    '<div class="item"><div>Sueldo' + (p.id === 'per_asesor' && pf.sueldoMarioSemanal !== false ? '<small>Base de $1,500 cada jueves · ' + JM.pagosSemanalesMes(4) + ' jueves este mes</small>' : '') + '</div><div class="der">' + JM.money(f.ing.sueldo) + '</div></div>' +
    '<div class="item"><div>Tu ganancia por ventas<small>' + f.ing.ventas + ' ventas · precio final menos precio base</small></div><div class="der">' + JM.money(f.ing.diferencias) + '</div></div>' +
    '<div class="item"><div>Bonos aprobados</div><div class="der">' + JM.money(f.ing.bonos) + '</div></div>' +
    '<div class="item"><div><b>Total hasta hoy</b></div><div class="der"><b>' + JM.money(f.ing.total) + '</b></div></div>' +
    '<div class="item"><div>Ingreso proyectado al cierre</div><div class="der">' + JM.money(f.proyIngreso) + '</div></div>' +
    '<div class="item"><div>Gasto personal proyectado<small>Llevas ' + JM.money(f.gasto) + '</small></div><div class="der">-' + JM.money(f.proyGasto) + '</div></div>' +
    '</div></section>';
  html += '<section class="card suave"><h2 class="fut">Tu meta personal de ingresos</h2>' +
    '<div class="fila-cfg"><span>Meta del mes</span><input id="pf_meta" inputmode="decimal" value="' + JM.num(pf.metaIngreso) + '"></div>' +
    '<div class="fila-cfg"><span>Sueldo mensual (si tienes)</span><input id="pf_sueldo" inputmode="decimal" value="' + JM.num(f.ing.sueldo) + '"></div>' +
    '<button class="btn sec" data-accion="guardar-meta-personal">Guardar</button>' +
    '<p style="margin:10px 0 0;font-size:13px">' + (f.faltaCierre > 0 ? 'Para llegar a tu meta de ' + JM.money(f.meta) + ' cubriendo tus gastos, te faltan unas <b>' + f.ventasMeta + ' ventas</b> (' + (Math.round(f.ventasDia * 10) / 10) + ' por día en los ' + f.restantes + ' días que quedan).' : 'Ya vas en camino de cumplir tu meta personal. Sigue así.') + '</p>' +
    '<p class="muted" style="margin:6px 0 0">Se usa tu ganancia promedio por venta de ' + JM.money(f.promDif) + '.</p></section>';
  return html;
};

JM.tabPagos = function (p) {
  const esDueno = p.rol === 'dueno';
  const pagos = JM.pagosDe(p);
  const prox = JM.proximosPagos(p, 35);
  const sobre = esDueno ? JM.sobreFijosRestante() : null;
  let html = '<section class="card suave"><h2 class="fut">' + (esDueno ? 'Calendario de pagos del negocio' : 'Tus pagos personales') + '</h2>' +
    '<p class="muted" style="margin:0">Te avisamos 3 días antes y el mismo día.' + (esDueno ? ' El sobre de gastos fijos tiene <b>' + JM.money(sobre.restante) + '</b> disponible.' : ' Solo tú ves esta lista.') + '</p></section>';
  html += '<section class="card"><h2 class="fut">Próximos</h2>' +
    (prox.length ? '<div class="lista">' + prox.map(o => {
      const cubre = sobre ? sobre.restante >= JM.num(o.pago.monto) : null;
      const aviso = !o.hecho && o.dias <= 3;
      return '<div class="item ' + (aviso ? 'pago-aviso' : '') + '"><div><b>' + JM.esc(o.pago.nombre) + '</b> ' + (o.pago.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
        '<small>' + JM.fechaLarga(o.fecha) + ' · ' + (o.pago.frecuencia === 'semanal' ? (o.pago.id === 'pg_mario' && Number(o.pago.diaSemana) === 4 ? 'cada jueves' : 'cada semana') : 'cada mes') + (o.dias === 0 ? ' · hoy' : (o.dias > 0 ? ' · en ' + o.dias + ' días' : ' · vencido')) + '</small>' +
        (o.hecho ? '<small class="pos">Pagado' + (o.hecho.aTiempo ? ' a tiempo' : '') + '</small>' : (cubre === false ? '<small class="neg">El sobre de gastos fijos no alcanza para este pago</small>' : (cubre === true ? '<small class="pos">El sobre de gastos fijos lo cubre</small>' : ''))) +
        '</div><div class="der">' + JM.money(o.pago.monto) + (o.hecho ? '' : '<br><button class="check" data-accion="pagar" data-pago="' + o.pago.id + '" data-periodo="' + o.periodo + '" data-vence="' + o.fecha + '">Pagado</button>') + '</div></div>';
    }).join('') + '</div>' : '<p class="muted">No hay pagos próximos.</p>') + '</section>';

  html += '<section class="card"><h2 class="fut">Lista de pagos</h2>' +
    (pagos.length ? pagos.map(pg => '<div class="pago-edit"><div class="fila-cfg"><span>Nombre</span><input data-pg-nombre="' + pg.id + '" value="' + JM.esc(pg.nombre) + '"></div>' +
      '<div class="grid2"><div class="fila-cfg"><span>Monto</span><input inputmode="decimal" data-pg-monto="' + pg.id + '" value="' + pg.monto + '"></div>' +
      '<div class="fila-cfg"><span>' + (pg.frecuencia === 'semanal' ? 'Día semana' : 'Día del mes') + '</span><input inputmode="numeric" data-pg-dia="' + pg.id + '" value="' + (pg.frecuencia === 'semanal' ? pg.diaSemana : pg.dia) + '"></div></div>' +
      '<div class="seg"><button class="' + (pg.frecuencia !== 'semanal' ? 'on' : '') + '" data-accion="pg-frec" data-pago="' + pg.id + '" data-frec="mensual">Mensual</button><button class="' + (pg.frecuencia === 'semanal' ? 'on' : '') + '" data-accion="pg-frec" data-pago="' + pg.id + '" data-frec="semanal">Semanal</button></div>' +
      (pg.frecuencia === 'semanal' ? '<small class="muted">Día de la semana: 1 lunes, 2 martes ... 7 domingo.</small>' : '') +
      '<div style="display:flex;gap:6px;margin-top:6px"><button class="check" data-accion="guardar-pago" data-pago="' + pg.id + '">Guardar</button><button class="check" data-accion="borrar-pago" data-pago="' + pg.id + '">Quitar</button></div></div>').join('') : '<p class="muted">Aún no tienes pagos. Agrega uno abajo.</p>') +
    '</section>';
  html += '<section class="card"><h2 class="fut">Agregar pago</h2><label for="np_nombre">Nombre</label><input id="np_nombre" placeholder="' + (esDueno ? 'Ej. Internet del local' : 'Ej. Renta de casa') + '">' +
    '<div class="grid2"><div><label for="np_monto">Monto</label><input id="np_monto" inputmode="decimal" placeholder="$"></div><div><label for="np_dia">Día del mes</label><input id="np_dia" inputmode="numeric" value="1"></div></div>' +
    '<button class="btn" style="margin-top:10px" data-accion="nuevo-pago">Agregar pago</button></section>';
  return html;
};

/* ---------- Misiones secundarias ---------- */
JM.bloqueSecundarias = function (p) {
  const abierto = JM.diariasCompletas(p.id);
  const hechas = JM.secundariasHechasHoy(p.id);
  let html = '<section class="card ' + (abierto ? 'suave' : '') + '"><div style="display:flex;justify-content:space-between;align-items:center"><h2 class="fut" style="margin:0">Misiones secundarias</h2><span class="muted">' + hechas.length + ' de ' + JM.TOPE_SECUNDARIAS + ' hoy</span></div>';
  if (!abierto) {
    return html + '<p class="muted" style="margin:6px 0 0">Se abren cuando terminas tus misiones del día. Así el juego sigue cuando tienes tiempo libre.</p></section>';
  }
  html += '<p class="muted" style="margin:4px 0 8px">Trabajo útil para tus ratos libres. Cada una da trofeos y XP. Máximo ' + JM.TOPE_SECUNDARIAS + ' al día.</p><div class="lista">' +
    JM.secundariasHoy(p.id).map(s => {
      const ok = hechas.some(h => h.id === s.id);
      const lleno = hechas.length >= JM.TOPE_SECUNDARIAS;
      return '<div class="item"><div><b>' + s.titulo + '</b><small>' + s.paso + '</small></div><div class="der">' + (ok ? '<span class="pos">Hecha</span>' : '<button class="check" data-accion="secundaria" data-sec="' + s.id + '" ' + (lleno ? 'disabled' : '') + '>+' + s.trofeos + ' trof</button>') + '</div></div>';
    }).join('') + '</div></section>';
  return html;
};

/* ---------- Clan: batallas, top global ---------- */
JM.tabBatallas = function (p) {
  const personas = JM.S.equipo.filter(x => x.activo);
  let html = '<section class="card suave"><h2 class="fut">Batallas de la semana</h2><p class="muted" style="margin:0">Duelos de lunes a domingo en una métrica. Al terminar la semana, quien va arriba gana un cofre. Si empatan, gana quien tiene mejor racha.</p></section>';
  html += JM.S.batallas.length ? JM.S.batallas.slice().sort((a, b) => b.semana.localeCompare(a.semana)).map(bt => {
    const st = JM.estadoBatalla(bt);
    const total = Math.max(1, st.va + st.vb);
    const nombreB = JM.nombreLado(bt, bt.b);
    const participa = bt.a === p.id || bt.b === p.id;
    const puede = st.terminada && st.ganador === p.id && !(bt.reclamado || []).includes(p.id);
    return '<section class="card batalla"><div style="display:flex;justify-content:space-between"><h2 class="fut" style="margin:0">' + JM.esc(JM.nombreLado(bt, bt.a)) + ' vs ' + JM.esc(nombreB) + '</h2>' + (bt.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') + '</div>' +
      '<p class="muted" style="margin:4px 0 8px">' + JM.METRICAS_BATALLA[bt.metrica] + ' · semana del ' + JM.fechaLarga(bt.semana) + (st.terminada ? ' · terminada' : ' · en juego') + '</p>' +
      '<div class="duelo"><div><b>' + st.va + '</b><small>' + JM.esc(JM.nombreLado(bt, bt.a)) + '</small></div><span class="vs fut">VS</span><div><b>' + st.vb + '</b><small>' + JM.esc(nombreB) + '</small></div></div>' +
      '<div class="barra duelo-barra"><i data-w="' + (st.va / total * 100) + '"></i></div>' +
      (st.terminada ? '<p style="margin:8px 0 0;font-size:13px"><b>Ganó: ' + JM.esc(JM.nombreLado(bt, st.ganador)) + '</b></p>' : '') +
      (puede ? '<button class="btn" style="margin-top:8px" data-accion="reclamar-batalla" data-batalla="' + bt.id + '">Reclamar cofre de ganador</button>' : '') +
      (participa && st.terminada && (bt.reclamado || []).includes(p.id) ? '<p class="muted" style="margin:6px 0 0">Cofre reclamado.</p>' : '') +
      '</section>';
  }).join('') : '<p class="muted">Aún no hay batallas.</p>';
  html += '<section class="card"><h2 class="fut">Crear batalla</h2>' +
    '<label for="bt_a">Retador</label><select id="bt_a">' + personas.map(x => '<option value="' + x.id + '" ' + (x.id === p.id ? 'selected' : '') + '>' + JM.esc(x.nombre) + '</option>').join('') + '</select>' +
    '<label for="bt_b">Rival</label><select id="bt_b"><option value="pasada">Su propia semana pasada</option>' + personas.map(x => '<option value="' + x.id + '">' + JM.esc(x.nombre) + '</option>').join('') + '</select>' +
    '<label for="bt_m">Métrica</label><select id="bt_m">' + Object.entries(JM.METRICAS_BATALLA).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select>' +
    '<button class="btn" style="margin-top:10px" data-accion="crear-batalla">Crear batalla</button></section>';
  return html;
};

JM.tabTop = function (p) {
  const modo = JM.ui.topModo || 'temporada';
  const lista = JM.topGlobal(modo);
  const mvp = JM.mvpSemanal(0);
  const mvpAnt = JM.mvpSemanal(-1);
  let html = '<section class="hero"><div class="kicker fut">Ranking interno</div><div class="nivel fut">Top Global</div>' +
    '<div class="sub">Mobstar, Mario y los asesores. En empate gana quien tiene mejor racha.</div>' +
    (mvp ? '<div class="mvp"><small>MVP de la semana</small><b>' + JM.esc(mvp.persona.nombre) + '</b><span>' + mvp.trofeos + ' trofeos · racha ' + mvp.racha + '</span></div>' : '<div class="sub">El MVP aparece cuando hay trofeos esta semana.</div>') +
    '</section>';
  if (mvpAnt) html += '<p class="muted" style="margin:-4px 0 10px">MVP de la semana pasada: <b>' + JM.esc(mvpAnt.persona.nombre) + '</b> (' + mvpAnt.trofeos + ' trofeos).</p>';
  html += '<div class="seg" style="margin-bottom:10px"><button class="' + (modo === 'temporada' ? 'on' : '') + '" data-accion="topmodo" data-modo="temporada">Temporada</button><button class="' + (modo === 'total' ? 'on' : '') + '" data-accion="topmodo" data-modo="total">Histórico</button></div>';
  html += '<section class="card"><div class="lista">' + lista.map((r, i) => '<div class="item ' + (r.persona.id === p.id ? 'yo' : '') + '"><div class="puesto puesto-' + (i + 1) + '">' + (i + 1) + '</div><div style="flex:1"><b>' + JM.esc(r.persona.nombre) + '</b> ' + (r.persona.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
    '<small>' + JM.ROLES[r.persona.rol] + ' · Arena ' + r.arena.num + ' · racha ' + r.racha + '</small></div>' +
    '<div class="der">' + (modo === 'total' ? r.total : r.temporada) + ' trof<br><span class="liga-badge liga-' + r.liga.id + '">' + r.liga.nombre + '</span></div></div>').join('') + '</div></section>';
  return html;
};

/* ---------- Biblioteca de respuestas ---------- */
JM.vistaRespuestas = function (p) {
  const tab = JM.ui.respTab || 'biblioteca';
  const esDueno = p.rol === 'dueno';
  let html = JM.hud(p);
  html += '<div class="tabs"><button class="' + (tab === 'biblioteca' ? 'on' : '') + '" data-accion="rtab" data-rtab="biblioteca">Biblioteca</button>' +
    '<button class="' + (tab === 'nueva' ? 'on' : '') + '" data-accion="rtab" data-rtab="nueva">Anotar</button>' +
    '<button class="' + (tab === 'stats' ? 'on' : '') + '" data-accion="rtab" data-rtab="stats">Estadísticas</button></div>';
  if (tab === 'nueva') {
    html += '<section class="card"><h2 class="fut">Anotar una respuesta que usaste</h2>' +
      '<label for="rs_texto">Texto de la respuesta</label><textarea id="rs_texto" rows="4" placeholder="Escribe la respuesta tal como la mandaste"></textarea>' +
      '<label for="rs_canal">Canal</label><select id="rs_canal">' + Object.entries(JM.CANALES).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select>' +
      '<label for="rs_sit">Situación</label><select id="rs_sit">' + Object.entries(JM.SITUACIONES).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select>' +
      '<label for="rs_res">Qué pasó con el cliente</label><select id="rs_res">' + Object.entries(JM.RESULTADOS).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') + '</select>' +
      '<button class="btn" style="margin-top:10px" data-accion="guardar-respuesta">Guardar respuesta</button>' +
      '<p class="muted" style="margin:8px 0 0">Las respuestas se anotan a mano. La app no lee WhatsApp ni Instagram.</p></section>';
    return html;
  }
  if (tab === 'stats') {
    const mia = JM.statsServicio(p.id);
    html += '<section class="card suave"><h2 class="fut">Tu atención</h2><div class="grid2">' +
      '<div class="stat"><small>Tu conversión</small><b>' + pct(mia.tasa * 100) + '</b></div>' +
      '<div class="stat"><small>Veces usadas tus respuestas</small><b>' + mia.usos + '</b></div></div>' +
      '<p class="muted" style="margin:8px 0 0">Conversión = clientes que compraron o vinieron al local, entre veces usada.</p></section>';
    const grupo = (campo, mapa) => Object.entries(mapa).map(([k, v]) => {
      const rs = JM.S.respuestas.filter(r => r[campo] === k && (esDueno || r.personaId === p.id));
      const usos = rs.reduce((a, r) => a + JM.num(r.usos), 0);
      const conv = rs.reduce((a, r) => a + JM.convRespuesta(r).conv, 0);
      return { nombre: v, usos, tasa: usos ? conv / usos : 0 };
    }).filter(x => x.usos > 0);
    const bloque = (titulo, arr) => '<section class="card"><h2 class="fut">' + titulo + '</h2><div class="lista">' + (arr.length ? arr.map(x => '<div class="item"><div><b>' + x.nombre + '</b><small>' + x.usos + ' usos</small><div class="barra" style="margin-top:4px"><i data-w="' + JM.clamp(x.tasa * 100, 0, 100) + '"></i></div></div><div class="der">' + pct(x.tasa * 100) + '</div></div>').join('') : '<p class="muted">Sin datos todavía.</p>') + '</div></section>';
    html += bloque(esDueno ? 'Por canal (todo el equipo)' : 'Por canal (tus respuestas)', grupo('canal', JM.CANALES));
    html += bloque(esDueno ? 'Por situación (todo el equipo)' : 'Por situación (tus respuestas)', grupo('situacion', JM.SITUACIONES));
    if (esDueno) {
      html += '<section class="card"><h2 class="fut">Conversión promedio por persona</h2><div class="lista">' + JM.S.equipo.filter(x => x.activo).map(x => {
        const s = JM.statsServicio(x.id);
        return '<div class="item"><div><b>' + JM.esc(x.nombre) + '</b> ' + (x.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') + '<small>' + s.respuestas + ' respuestas · ' + s.usos + ' usos</small></div><div class="der">' + pct(s.tasa * 100) + '</div></div>';
      }).join('') + '</div></section>';
    }
    html += '<section class="card"><h2 class="fut">Mejores respuestas por conversión</h2><div class="lista">' + JM.topRespuestas().slice(0, 5).map((r, i) => {
      const c = JM.convRespuesta(r); const a = JM.persona(r.personaId);
      return '<div class="item"><div><b>' + (i + 1) + '. ' + (JM.SITUACIONES[r.situacion] || '') + ' · ' + (JM.CANALES[r.canal] || '') + '</b><small>' + JM.esc(a ? a.nombre : '') + ' · ' + c.conv + ' de ' + c.usos + '</small></div><div class="der">' + pct(c.tasa * 100) + '</div></div>';
    }).join('') + '</div></section>';
    return html;
  }
  const sem = JM.respuestaSemana();
  if (sem) {
    const a = JM.persona(sem.personaId); const c = JM.convRespuesta(sem);
    html += '<section class="hero"><div class="kicker fut">Respuesta de la semana</div><div class="sub" style="margin-top:6px;font-size:14px;color:#fff">' + JM.esc(sem.texto) + '</div>' +
      '<div class="sub" style="margin-top:6px">' + JM.esc(a ? a.nombre : '') + ' · ' + (JM.CANALES[sem.canal] || '') + ' · conversión ' + pct(c.tasa * 100) + '</div>' +
      '<button class="btn" style="margin-top:10px;background:#fff;color:var(--morado)" data-copiar-texto="' + JM.esc(sem.texto) + '">Copiar respuesta</button></section>';
  }
  const top = JM.topRespuestas();
  html += '<p class="muted" style="margin:0 0 10px">Las mejores respuestas se pueden copiar con un toque para tus seguimientos. Todo se anota a mano; la app no lee WhatsApp ni Instagram.</p>';
  html += top.map((r, i) => {
    const a = JM.persona(r.personaId); const c = JM.convRespuesta(r); const res = r.resultados || {};
    return '<section class="card"><div style="display:flex;justify-content:space-between;gap:6px"><div><b>' + (JM.SITUACIONES[r.situacion] || '') + '</b> ' + (i < 5 ? '<span class="liga-badge liga-oro">Top ' + (i + 1) + '</span>' : '') + ' ' + (r.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
      '<div class="muted" style="font-size:12px">' + (JM.CANALES[r.canal] || '') + ' · ' + JM.esc(a ? a.nombre : '') + '</div></div><div class="der"><b>' + pct(c.tasa * 100) + '</b><small class="muted">' + c.usos + ' usos</small></div></div>' +
      '<div class="copiable" style="margin-top:8px"><div class="texto-copia">' + JM.esc(r.texto) + '</div></div>' +
      '<div class="chips-res">' + Object.entries(JM.RESULTADOS).map(([k, v]) => '<span>' + v + ': ' + JM.num(res[k]) + '</span>').join('') + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="check" data-copiar-texto="' + JM.esc(r.texto) + '">Copiar</button>' +
      '<button class="check" data-accion="uso-respuesta" data-id="' + r.id + '">La usé otra vez</button>' +
      '<button class="check" data-accion="llego-respuesta" data-id="' + r.id + '">+1 cliente llegó por esta respuesta</button>' +
      '<button class="check" data-accion="compro-respuesta" data-id="' + r.id + '">+1 compró</button></div></section>';
  }).join('') || '<p class="muted">Aún no hay respuestas.</p>';
  return html;
};

/* ---------- Supervisión (solo dueño, datos de trabajo) ---------- */
JM.vistaSupervision = function (p) {
  let html = JM.hud(p);
  const personas = JM.S.equipo.filter(x => x.activo && x.rol !== 'dueno');
  if (!personas.length) return html + '<section class="card"><p class="muted">Todavía no hay personas en el equipo para supervisar.</p></section>';
  if (!personas.some(x => x.id === JM.ui.supPersona)) JM.ui.supPersona = personas[0].id;
  const dias = Number(JM.ui.supDias) || 7;
  const s = JM.supervision(JM.ui.supPersona, dias);
  const nombre = s.persona.nombre;
  html += '<div class="seg" style="margin-bottom:8px;flex-wrap:wrap">' + personas.map(x => '<button class="' + (x.id === JM.ui.supPersona ? 'on' : '') + '" data-accion="sup-persona" data-id="' + x.id + '">' + JM.esc(x.nombre) + '</button>').join('') + '</div>' +
    '<div class="seg" style="margin-bottom:10px"><button class="' + (dias === 7 ? 'on' : '') + '" data-accion="sup-dias" data-dias="7">Últimos 7 días</button><button class="' + (dias === 30 ? 'on' : '') + '" data-accion="sup-dias" data-dias="30">Últimos 30 días</button></div>';
  html += '<section class="hero"><div class="kicker fut">Supervisión de ' + JM.esc(nombre) + '</div><div class="nivel fut">' + JM.esc(s.nivel.nombre) + '</div>' +
    '<div class="sub">Arena ' + s.arena.num + ' · ' + s.arena.nombre + '</div>' +
    '<div class="grid4"><div><b>' + s.hoyHechas + '/' + s.hoyTotal + '</b><small>Misiones hoy</small></div><div><b>' + s.racha + '</b><small>Racha</small></div><div><b>' + s.puntos + '</b><small>Puntos</small></div><div><b>' + s.trofeos + '</b><small>Trofeos</small></div></div></section>';
  html += '<section class="card"><h2 class="fut">Misiones de hoy</h2>' +
    (s.pendientesHoy.length ? '<p class="muted" style="margin:0 0 6px">Pendientes:</p><div class="lista">' + s.pendientesHoy.map(t => '<div class="item"><div>' + JM.esc(t.titulo) + '</div></div>').join('') + '</div>' : '<p class="pos" style="margin:0">Terminó todas sus misiones de hoy.</p>') + '</section>';

  const bien = [];
  if (s.racha >= 3) bien.push('Lleva una racha de ' + s.racha + ' días. Esa constancia se nota.');
  if (s.hoyTotal && s.hoyHechas === s.hoyTotal) bien.push('Hoy ya completó todas sus misiones.');
  s.consistentes.slice(0, 3).forEach(x => bien.push('Cumple "' + x.titulo + '" ' + pct(x.tasa * 100) + ' de las veces.'));
  if (s.ventas + s.encargos > 0) bien.push('En estos ' + dias + ' días sumó ' + s.ventas + ' ventas y ' + s.encargos + ' encargos.');
  if (s.resenas > 0) bien.push('Consiguió ' + s.resenas + ' reseñas de clientes.');
  if (s.tendencia === 'sube') bien.push('Sus trofeos van subiendo en la segunda mitad del periodo.');
  if (!bien.length) bien.push('Está aprendiendo el ritmo del juego. Cada misión que completa es un avance para reconocer.');

  const mejorar = [];
  s.flojas.slice(0, 3).forEach(x => mejorar.push('"' + x.titulo + '" se cumplió ' + x.hechas + ' de ' + x.total + ' veces. Podemos buscar juntos qué lo hace difícil y dejarlo más fácil de empezar.'));
  if (s.seguimientos < 3) mejorar.push('Los seguimientos todavía son pocos (' + s.seguimientos + '). Un buen momento es a media tarde, con la Biblioteca de respuestas a la mano.');
  if (s.tendencia === 'baja') mejorar.push('Sus trofeos bajaron en la segunda mitad del periodo. Vale la pena preguntarle cómo se ha sentido y qué le ayudaría.');
  if (!mejorar.length) mejorar.push('Va muy constante. El siguiente paso puede ser una responsabilidad nueva o ayudar a reclutar asesores.');

  const temas = [];
  temas.push('Reconocer algo concreto: ' + (s.consistentes[0] ? '"' + s.consistentes[0].titulo + '" es lo que mejor sostiene.' : 'su esfuerzo por aprender las misiones.'));
  temas.push(s.flojas[0] ? 'Preguntar: ¿qué te ayudaría a hacer "' + s.flojas[0].titulo + '" más seguido?' : 'Preguntar: ¿qué parte del día te gusta más y cuál te cuesta?');
  temas.push('Acordar una meta pequeña para la próxima semana y revisarla juntos.');

  html += '<section class="card bien"><h2 class="fut">Lo que está haciendo bien</h2><ul>' + bien.map(x => '<li>' + JM.esc(x) + '</li>').join('') + '</ul></section>';
  html += '<section class="card"><h2 class="fut">Dónde podemos mejorar</h2><ul>' + mejorar.map(x => '<li>' + JM.esc(x) + '</li>').join('') + '</ul></section>';
  html += '<section class="card suave"><h2 class="fut">Temas para platicar en su 1 a 1</h2><ol>' + temas.map(x => '<li>' + JM.esc(x) + '</li>').join('') + '</ol></section>';
  html += '<section class="card"><h2 class="fut">Constancia por misión (' + dias + ' días)</h2><div class="lista">' +
    [...s.consistentes, ...s.flojas].map(x => '<div class="item"><div style="flex:1"><b>' + JM.esc(x.titulo) + '</b><small>' + x.hechas + ' de ' + x.total + '</small><div class="barra" style="margin-top:4px"><i data-w="' + (x.tasa * 100) + '"></i></div></div><div class="der">' + pct(x.tasa * 100) + '</div></div>').join('') + '</div>' +
    '<p class="muted" style="margin:8px 0 0">Tendencia de trofeos: ' + (s.tendencia === 'sube' ? 'va subiendo' : (s.tendencia === 'baja' ? 'bajó un poco' : 'se mantiene')) + ' (' + s.t1 + ' antes, ' + s.t2 + ' después).</p></section>';
  html += '<section class="card"><h2 class="fut">Actividad de trabajo (' + dias + ' días)</h2><div class="grid2">' +
    '<div class="stat"><small>Ventas</small><b>' + s.ventas + '</b></div><div class="stat"><small>Encargos</small><b>' + s.encargos + '</b></div>' +
    '<div class="stat"><small>Seguimientos</small><b>' + s.seguimientos + '</b></div><div class="stat"><small>Reseñas</small><b>' + s.resenas + '</b></div></div>' +
    '<p class="muted" style="margin:8px 0 0">Aquí solo se muestran datos de trabajo. Sus gastos, presupuesto y pagos personales son privados.</p></section>';
  return html;
};

/* ---------- Datos reales ---------- */
JM.bloqueDatosReales = function () {
  if (JM.S.modoReal) return '<section class="card suave"><h2 class="fut">Datos reales</h2><p class="muted" style="margin:0">Estás trabajando con tus datos reales. Se guardan en este teléfono y se sincronizan con la nube cuando inicias sesión.</p></section>';
  return '<section class="card"><h2 class="fut">Empezar con mis datos reales</h2>' +
    '<p class="muted">Borra ventas, gastos, asesores de ejemplo y pagos de ejemplo. Conserva tu configuración financiera y tu calendario de pagos, que puedes editar.</p>' +
    '<button class="btn" data-accion="datos-reales">Empezar con mis datos reales</button></section>';
};
})(window.JM);
