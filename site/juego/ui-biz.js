/* Juego Mobstar v2 - Pantallas exclusivas del Dueño (Finanzas, Registrar Venta/Gasto, Cortes, Ajustes) */
window.JM = window.JM || {};
(function (JM) {
'use strict';

JM.barraNivel = function (l, actual) {
  const pct = l.meta > 0 ? JM.clamp(l.avance / l.meta * 100, 0, 100) : 0;
  const hecho = l.avance >= l.meta && l.meta > 0;
  const bloq = l.n > actual.n && !hecho;
  return '<div class="nivel-fila ' + (hecho ? 'hecho' : '') + (bloq ? ' bloqueado' : '') + '"><div class="num">' + (hecho ? 'OK' : l.n) + '</div><div>' +
    '<div class="fila"><b>Nivel ' + l.n + ' · ' + l.nombre + '</b><span>' + Math.round(pct) + '%</span></div>' +
    '<div class="barra"><i data-w="' + pct + '"></i></div>' +
    '<small>' + JM.money(l.avance) + ' de ' + JM.money(l.meta) + ' · ' + l.desc + '</small></div></div>';
};

JM.vistaFinanzas = function (p) {
  const tab = JM.ui.finTab || 'cochinito';
  let html = JM.hud(p);
  html += '<div class="tabs">' +
    '<button class="' + (tab === 'cochinito' ? 'on' : '') + '" data-fintab="cochinito">Cochinito</button>' +
    '<button class="' + (tab === 'sobres' ? 'on' : '') + '" data-fintab="sobres">Sobres</button>' +
    '<button class="' + (tab === 'cortes' ? 'on' : '') + '" data-fintab="cortes">Cortes</button>' +
    '</div>';

  if (tab === 'cochinito') {
    const c = JM.cochinito(), l = c.actualNivel;
    const pct = l.meta > 0 ? JM.clamp(l.avance / l.meta * 100, 0, 100) : 0;
    const falta = Math.max(0, l.meta - l.avance);
    const prom = JM.num(JM.S.config.gananciaPromedio) || 1;
    const necesarios = Math.ceil(c.m1 / prom);
    const deja = Math.round(JM.num(JM.S.config.ventasMes) * prom);
    const conAcc = Math.ceil(c.m1 / (prom + JM.num(JM.S.config.gananciaAccesorioTipica)));
    const ventasMes = JM.S.ventas.filter(v => JM.mesDe(v.fecha) === JM.mesDe(JM.hoy())).length;
    const C = 2 * Math.PI * 46;
    const lentos = JM.equiposLentos();
    const disp = (JM.inventarioRealActual ? JM.inventarioRealActual() : JM.S.equipos.filter(e => e.estatus === 'disponible' && !e.ejemplo));
    const nDias = JM.num(JM.S.config.diasAlertaEquipo) || 5;

    html += '<section class="hero"><div class="kicker fut">Cochinito Mobstar · ' + JM.MESES[new Date().getMonth()] + '</div>' +
      '<div class="nivel fut">Nivel ' + l.n + ' · ' + l.nombre + '</div><div class="sub">' + l.desc + '</div>' +
      '<div class="pig"><div class="anillo"><svg width="108" height="108" viewBox="0 0 108 108"><circle cx="54" cy="54" r="46" stroke="rgba(255,255,255,.22)" stroke-width="9" fill="none"/><circle cx="54" cy="54" r="46" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '" data-ring="' + (C * (1 - pct / 100)) + '" style="transition:stroke-dashoffset 1.3s ease"/></svg><div class="centro"><div><b>' + Math.round(pct) + '%</b><small>lleno</small></div></div></div>' +
      '<div><div class="cifra">' + JM.money(l.avance) + ' <small>de ' + JM.money(l.meta) + '</small></div><div class="sub" style="margin-top:4px">Te faltan <b>' + JM.money(falta) + '</b></div><div class="sub" style="font-size:11px;margin-top:4px">Se llena con tu ganancia (precio base menos costo).</div></div></div></section>';

    html += '<div class="grid2" style="margin-bottom:12px"><div class="stat"><small>Tu ganancia del mes</small><b class="' + (c.netoActual < 0 ? 'neg' : '') + '">' + JM.money(c.netoActual) + '</b></div>' +
      '<div class="stat"><small>Ventas anotadas del mes</small><b>' + ventasMes + '</b></div></div>';

    html += '<section class="card"><h2 class="fut">Tus 4 niveles</h2><div class="niveles">' + c.niveles.map(x => JM.barraNivel(x, l)).join('') + '</div><p class="muted" style="margin:10px 0 0">Premio al llenar un nivel: reinvertir en inventario.</p></section>';

    // Equipos sin vender
    html += '<section class="card ' + (lentos.length ? 'alerta-lenta' : '') + '"><h2 class="fut">Equipos sin vender</h2>' +
      (lentos.length ? '<p style="margin:0 0 8px;font-size:13px"><b>' + lentos.length + ' equipos llevan ' + nDias + ' días o más sin venderse.</b> Muévelos con historias o combo.</p>' : '<p class="muted">Ningún equipo pasa de ' + nDias + ' días.</p>') +
      '<p class="muted" style="margin:0 0 8px;font-size:12px">' + disp.length + ' productos activos en inventario real.</p>' +
      '<div class="lista">' + disp.map(e => {
        const d = JM.diasEntre(e.fechaEntrada || e.fechaIngreso || '2026-12-30', JM.hoy());
        const foto = e.foto || e.img || 'img/campana/c10-cuadrado.jpg';
        const nombre = e.nombre || e.modelo;
        const metaTxt = [
          e.precio ? JM.money(e.precio) : '',
          e.stock > 1 ? e.stock + ' pzas' : '',
          e.consigna ? 'Consigna' : 'Propio',
          d + ' d'
        ].filter(Boolean).join(' · ');
        return '<div class="item"><div style="display:flex;gap:8px;align-items:center"><img src="' + JM.esc(foto) + '" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:8px;flex:0 0 40px"><div><b>' + JM.esc(nombre) + '</b><small class="' + (d >= nDias ? 'neg' : '') + '">' + JM.esc(metaTxt) + '</small></div></div><button class="check" data-equipo-vendido="' + JM.esc(e.id) + '">Vendido</button></div>';
      }).join('') + '</div>' +
      '<details style="margin-top:8px"><summary>Agregar equipo disponible</summary><label for="eq_modelo">Modelo</label><input id="eq_modelo" placeholder="iPhone 16 Pro 128 GB"><label for="eq_fecha">Fecha de entrada</label><input id="eq_fecha" type="date" value="' + JM.hoy() + '"><button class="btn sec" style="margin-top:8px" data-accion="agregar-equipo">Agregar</button></details></section>';

    // Insight financiero
    html += '<section class="card insight"><h2 class="fut">Lo que dicen tus números</h2>' +
      '<p style="margin:0 0 6px;font-size:13px">Con ' + JM.money(prom) + ' por iPhone (precio base menos costo) y ' + JM.num(JM.S.config.ventasMes) + ' ventas al mes, te quedan <b>' + JM.money(deja) + '</b> contra <b>' + JM.money(c.m1) + '</b> de gastos.</p>' +
      '<div class="grande">' + necesarios + ' iPhones</div>' +
      '<p class="muted" style="margin:0">Para cubrir el mes sin vender el triple: agrega accesorio o combo (bajarías a ~' + conAcc + ' equipos), cierra encargos a precio fijo, vende mayoreo y crece la red de asesores externos.</p></section>';

    // Metas de un año
    html += '<section class="card"><h2 class="fut">Metas de un año</h2><div class="niveles">' + JM.S.config.metasLargo.map((m, i) =>
      '<div class="nivel-fila"><div class="num">' + (i + 1) + '</div><div><div class="fila"><b>' + JM.esc(m.nombre) + '</b><span>' + JM.num(m.avance) + '%</span></div><div class="barra"><i data-w="' + JM.clamp(JM.num(m.avance), 0, 100) + '"></i></div></div></div>').join('') +
      '</div></section>';
  } else if (tab === 'sobres') {
    const ss = JM.sobres();
    html += '<section class="card suave"><h2 class="fut">Sobres virtuales</h2><p class="muted" style="margin:0">Separa el dinero por propósito mientras abres la cuenta exclusiva del negocio.</p></section>' +
      '<section class="card">' + ss.map(s => {
        const pct = s.meta > 0 ? JM.clamp(s.monto / s.meta * 100, 0, 100) : 0;
        return '<div class="sobre"><div class="sobre-ico"><i style="height:' + pct + '%"></i></div><div><div style="display:flex;justify-content:space-between"><b>' + s.nombre + '</b><b>' + JM.money(s.monto) + '</b></div><div class="barra" style="margin:5px 0"><i data-w="' + pct + '"></i></div><small class="muted">' + s.desc + ' · meta ' + JM.money(s.meta) + '</small></div></div>';
      }).join('') + '</section>' +
      '<section class="card"><h2 class="fut">Mover dinero a un sobre</h2><div class="grid2"><div><label for="mv_sobre">Sobre</label><select id="mv_sobre"><option value="colchon">Colchón</option><option value="inventario">Inventario</option></select></div><div><label for="mv_monto">Monto</label><input id="mv_monto" inputmode="decimal" placeholder="$"></div></div>' +
      '<div class="grid2" style="margin-top:10px"><button class="btn" data-accion="mover" data-tipo="deposito">Apartar</button><button class="btn sec" data-accion="mover" data-tipo="retiro">Sacar</button></div></section>';
  } else {
    const sem = JM.statsSemana(0, null), ant = JM.statsSemana(-1, null);
    html += '<section class="card suave"><h2 class="fut">Corte semanal (viernes)</h2>' +
      '<div class="grid2"><div class="stat"><small>Ganancia esta semana</small><b>' + JM.money(sem.ganancia) + '</b></div><div class="stat"><small>Semana pasada</small><b>' + JM.money(ant.ganancia) + '</b></div>' +
      '<div class="stat"><small>Ventas</small><b>' + sem.ventas + '</b></div><div class="stat"><small>Con accesorio</small><b>' + sem.accesorios + '</b></div></div></section>' +
      '<section class="card"><h2 class="fut">Resumen por persona</h2><div class="lista">' + JM.S.equipo.filter(x => x.activo).map(x => {
        const j = JM.juegoDe(x.id);
        return '<div class="item"><div><b>' + JM.esc(x.nombre) + '</b><small>' + JM.ROLES[x.rol] + ' · ' + j.trofeos + ' trofeos · racha ' + JM.racha(x.id) + ' días</small></div><div class="der">' + JM.ligaDe(j.trofeos).liga.nombre + '</div></div>';
      }).join('') + '</div></section>';
  }
  return html;
};

/* ---------- Registrar venta (30 segundos) y gastos ---------- */
JM.resultadoVenta = function (v) {
  if (v.precio === '' || v.costo === '' || v.precioBase === '' || v.precioBase == null) {
    return '<div class="resultado"><span class="muted">Escribe precio base, precio final y costo para ver tu ganancia.</span></div>';
  }
  const base = JM.num(v.precioBase), costo = JM.num(v.costo), final = JM.num(v.precio);
  const g = JM.gananciaVenta({ precio: final, precioBase: base, costo, accesorio: v.accesorio, gananciaAccesorio: JM.num(v.gananciaAccesorio) });
  const gm = final - base;
  const vend = JM.persona(v.vendedorId);
  const linea = '<br><span style="font-size:12px">' + (vend && vend.rol !== 'dueno' ? 'Ganancia de ' + JM.esc(vend.nombre) : 'Diferencia precio final - base') + ': ' + JM.money(gm) + '</span>';
  if (base <= costo && !(v.accesorio && g > 0)) return '<div class="resultado perdida"><b>Alarma: esta venta pierde dinero</b><br>Tu ganancia: ' + JM.money(g) + '. El precio base es igual o menor que el costo.' + linea + '</div>';
  if (g <= 0) return '<div class="resultado perdida"><b>Alarma: esta venta pierde dinero</b><br>Tu ganancia: ' + JM.money(g) + '.' + linea + '</div>';
  if (g < JM.num(JM.S.config.alertaGananciaBaja)) return '<div class="resultado baja"><b>Ganancia baja: ' + JM.money(g) + '</b><br>Es menor a ' + JM.money(JM.S.config.alertaGananciaBaja) + '. ¿Puedes agregar un accesorio?' + linea + '</div>';
  return '<div class="resultado buena"><b>Tu ganancia: ' + JM.money(g) + '</b><br>Suma al cochinito y otorga trofeos + cofre.' + linea + '</div>';
};

JM.vistaRegistrar = function (p) {
  const tab = JM.ui.regTab || 'venta';
  let html = JM.hud(p);
  html += '<div class="tabs"><button class="' + (tab === 'venta' ? 'on' : '') + '" data-regtab="venta">Venta</button>' +
    '<button class="' + (tab === 'gasto' ? 'on' : '') + '" data-regtab="gasto">Gasto</button>' +
    '<button class="' + (tab === 'lista' ? 'on' : '') + '" data-regtab="lista">Historial</button></div>';

  if (tab === 'venta') {
    const v = JM.ui.venta || (JM.ui.venta = { modelo: '', precio: '', precioBase: '', costo: '', accesorio: false, gananciaAccesorio: '', pago: 'Transferencia', tipo: 'venta', seguimiento: false, vendedorId: p.id, enlaceAsesorId: '' });
    const asesoresConEnlace = JM.S.equipo.filter(x => x.activo && x.codigoEnlace);
    html += '<section class="card"><h2 class="fut">Anotar venta en 30 segundos</h2>' +
      '<div class="seg"><button class="' + (v.tipo === 'venta' ? 'on' : '') + '" data-vtipo="venta">Venta</button><button class="' + (v.tipo === 'encargo' ? 'on' : '') + '" data-vtipo="encargo">Encargo</button><button class="' + (v.tipo === 'mayoreo' ? 'on' : '') + '" data-vtipo="mayoreo">Mayoreo</button></div>' +
      '<label for="v_modelo">Modelo</label><input id="v_modelo" list="modelos-dl" placeholder="Ej. iPhone 17 Pro 256 GB" value="' + JM.esc(v.modelo) + '"><datalist id="modelos-dl">' + JM.MODELOS.map(m => '<option value="' + m.nombre + '">').join('') + '</datalist>' +
      '<div class="grid2"><div><label for="v_base">Precio base (al asesor)</label><input id="v_base" inputmode="decimal" placeholder="$" value="' + JM.esc(v.precioBase) + '"></div><div><label for="v_precio">Precio final de venta</label><input id="v_precio" inputmode="decimal" placeholder="$" value="' + JM.esc(v.precio) + '"></div></div>' +
      '<label for="v_costo">Costo del equipo</label><input id="v_costo" inputmode="decimal" placeholder="$" value="' + JM.esc(v.costo) + '">' +
      '<label>¿Agregó accesorio?</label><div class="seg"><button class="' + (v.accesorio ? 'on' : '') + '" data-vacc="1">Sí</button><button class="' + (!v.accesorio ? 'on' : '') + '" data-vacc="0">No</button></div>' +
      (v.accesorio ? '<label for="v_gacc">Ganancia del accesorio</label><input id="v_gacc" inputmode="decimal" placeholder="$" value="' + JM.esc(v.gananciaAccesorio) + '">' : '') +
      '<label>Forma de pago</label><div class="seg">' + ['Efectivo', 'Transferencia', 'Tarjeta'].map(x => '<button class="' + (v.pago === x ? 'on' : '') + '" data-vpago="' + x + '">' + x + '</button>').join('') + '</div>' +
      '<label>¿Vino de seguimiento convertido en venta?</label><div class="seg"><button class="' + (v.seguimiento ? 'on' : '') + '" data-vseg="1">Sí</button><button class="' + (!v.seguimiento ? 'on' : '') + '" data-vseg="0">No</button></div>' +
      '<label for="v_vend">¿Quién vendió?</label><select id="v_vend">' + JM.S.equipo.filter(x => x.activo).map(x => '<option value="' + x.id + '" ' + ((v.vendedorId || p.id) === x.id ? 'selected' : '') + '>' + JM.esc(x.nombre) + ' (' + JM.ROLES[x.rol] + ')</option>').join('') + '</select>' +
      '<label for="v_enlace">¿Vino del enlace de algún asesor?</label><select id="v_enlace"><option value="">No, venta directa</option>' + asesoresConEnlace.map(x => '<option value="' + x.id + '" ' + (v.enlaceAsesorId === x.id ? 'selected' : '') + '>Enlace de ' + JM.esc(x.nombre) + ' (?asesor=' + JM.esc(x.codigoEnlace) + ')</option>').join('') + '</select>' +
      '<div id="v_res">' + JM.resultadoVenta(v) + '</div>' +
      '<button class="btn" style="margin-top:12px" data-accion="guardar-venta">Guardar venta (+trofeos)</button></section>';
  } else if (tab === 'gasto') {
    html += '<section class="card"><h2 class="fut">Anotar gasto</h2><label for="g_con">Concepto</label><input id="g_con" placeholder="Ej. Gasolina">' +
      '<label for="g_cat">Categoría</label><select id="g_cat"><option>Transporte</option><option>Comida</option><option>Servicios</option><option>Publicidad</option><option>Envíos</option><option>Otros</option></select>' +
      '<label for="g_monto">Monto</label><input id="g_monto" inputmode="decimal" placeholder="$">' +
      '<button class="btn" style="margin-top:12px" data-accion="guardar-gasto">Guardar gasto</button></section>';
  } else {
    const movs = [...JM.S.ventas.map(v => ({ ...v, cl: 'v' })), ...JM.S.gastos.map(g => ({ ...g, cl: 'g' }))].sort((a, b) => b.fecha.localeCompare(a.fecha));
    html += '<section class="card"><h2 class="fut">Historial</h2><div class="lista">' + movs.slice(0, 30).map(m =>
      m.cl === 'v'
        ? '<div class="item"><div><b>' + JM.esc(m.modelo) + '</b> ' + (m.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') + '<small>' + JM.fechaLarga(m.fecha) + ' · base ' + JM.money(JM.precioBaseDe(m)) + ' · final ' + JM.money(m.precio) + '</small></div><div class="der ' + (JM.gananciaVenta(m) <= 0 ? 'neg' : 'pos') + '">' + JM.money(JM.gananciaVenta(m)) + '</div></div>'
        : '<div class="item"><div><b>' + JM.esc(m.concepto) + '</b><small>' + JM.fechaLarga(m.fecha) + ' · ' + JM.esc(m.categoria) + '</small></div><div class="der neg">-' + JM.money(m.monto).replace('-', '') + '</div></div>'
    ).join('') + '</div></section>';
  }
  return html;
};

/* ---------- Ajustes (Todo configurable + Sucursales + Equipo + Misiones + Respaldo) ---------- */
JM.vistaAjustes = function (p) {
  const tab = JM.ui.ajTab || 'negocio';
  const c = JM.S.config;
  let html = JM.hud(p);
  html += '<div class="tabs">' +
    '<button class="' + (tab === 'negocio' ? 'on' : '') + '" data-ajtab="negocio">Negocio</button>' +
    '<button class="' + (tab === 'juego' ? 'on' : '') + '" data-ajtab="juego">Juego</button>' +
    '<button class="' + (tab === 'equipo' ? 'on' : '') + '" data-ajtab="equipo">Equipo</button>' +
    '<button class="' + (tab === 'respaldo' ? 'on' : '') + '" data-ajtab="respaldo">Datos</button></div>';

  if (tab === 'negocio') {
    html += '<section class="card"><h2 class="fut">Gastos fijos y metas</h2>' +
      c.gastosFijos.map(g => {
        const mario = g.id === 'sueldo_asesor' && g.frecuencia === 'semanal';
        const pg = mario && JM.S.personal && JM.S.personal.pagos.find(x => x.id === 'pg_mario');
        return '<div class="fila-cfg"><span>' + JM.esc(g.nombre) + '</span><input inputmode="decimal" data-fijo="' + g.id + '" value="' + (pg ? pg.monto : g.monto) + '"></div>';
      }).join('') +
      '<div class="fila-cfg"><span>Sueldo del dueño</span><input inputmode="decimal" id="cfg_sueldo" value="' + c.sueldoDueno + '"></div>' +
      '<div class="fila-cfg"><span>Meta Nivel 3 · Inventario</span><input inputmode="decimal" id="cfg_inv" value="' + c.metaInventario + '"></div>' +
      '<div class="fila-cfg"><span>Meta Nivel 4 · Local</span><input inputmode="decimal" id="cfg_local" value="' + c.metaLocal + '"></div>' +
      '<div class="fila-cfg"><span>Días alerta equipo sin vender</span><input inputmode="numeric" id="cfg_dias" value="' + c.diasAlertaEquipo + '"></div>' +
      '<div class="fila-cfg"><span>% de utilidad para Fondo de premios</span><input inputmode="numeric" id="cfg_pct_fondo" value="' + c.pctFondoPremios + '"></div>' +
      '<div class="fila-cfg"><span>Meta semanal del Clan (ventas)</span><input inputmode="numeric" id="cfg_clan" value="' + c.metaClanVentas + '"></div>' +
      '<h2 class="fut" style="margin-top:12px">Metas de un año (%)</h2>' +
      c.metasLargo.map(m => '<div class="fila-cfg"><span>' + JM.esc(m.nombre) + '</span><input inputmode="numeric" data-meta="' + m.id + '" value="' + m.avance + '"></div>').join('') +
      '<button class="btn" style="margin-top:10px" data-accion="guardar-negocio">Guardar cambios</button></section>';
  } else if (tab === 'juego') {
    const tr = c.trofeos, tc = c.tiemposCofreMin;
    html += '<section class="card"><h2 class="fut">Tabla de trofeos por partida</h2>' +
      [['venta','Venta normal'],['ventaAccesorio','Venta con accesorio'],['encargo','Encargo cerrado'],['seguimiento','Seguimiento'],['historia','Historia'],['reel','Reel'],['resena','Reseña Google'],['quiz','Quiz de modelos']].map(([k, lbl]) =>
        '<div class="fila-cfg"><span>' + lbl + '</span><input inputmode="numeric" data-trof="' + k + '" value="' + (tr[k] || 10) + '"></div>').join('') +
      '<h2 class="fut" style="margin-top:12px">Tiempo de cofres (minutos)</h2>' +
      [['madera','Madera'],['plata','Plata'],['oro','Oro'],['magico','Mágico']].map(([k, lbl]) =>
        '<div class="fila-cfg"><span>' + lbl + '</span><input inputmode="decimal" data-tcof="' + k + '" value="' + (tc[k] || 1) + '"></div>').join('') +
      '<button class="btn" style="margin-top:10px" data-accion="guardar-juego-cfg">Guardar reglas del juego</button></section>';
  } else if (tab === 'equipo') {
    html += JM.S.sucursales.map(s => '<section class="card"><h2 class="fut">Sucursal: ' + JM.esc(s.nombre) + '</h2>' +
      '<div class="lista">' + JM.S.equipo.filter(x => x.sucursalId === s.id).map(x =>
        '<div class="item"><div><b>' + JM.esc(x.nombre) + '</b> ' + (x.ejemplo ? '<span class="ejemplo">Ejemplo</span>' : '') +
        '<small>' + JM.ROLES[x.rol] + (x.codigoEnlace ? ' · ?asesor=' + JM.esc(x.codigoEnlace) : '') + '</small></div>' +
        '<button class="check" data-editar-persona="' + x.id + '">Editar</button></div>').join('') + '</div>' +
      '<button class="btn sec" style="margin-top:10px" data-accion="nueva-persona" data-sucursal="' + s.id + '">Agregar persona / asesor externo</button></section>').join('') +
      '<button class="btn sec" style="margin-bottom:12px" data-accion="nueva-sucursal">Agregar sucursal</button>' +
      '<section class="card"><h2 class="fut">Catálogo de misiones (' + JM.S.plantillas.length + ')</h2><div class="lista">' +
      JM.S.plantillas.slice(0, 12).map(t => '<div class="item"><div><b>' + JM.esc(t.titulo) + '</b><small>' + t.puntos + ' pts · ' + t.roles.map(r => JM.ROLES[r]).join(', ') + '</small></div><button class="check" data-editar-mision="' + t.id + '">Editar</button></div>').join('') +
      '</div><button class="btn sec" style="margin-top:10px" data-accion="nueva-mision">Agregar misión</button></section>';
  } else {
    html += '<section class="card"><h2 class="fut">Respaldo y datos de ejemplo</h2>' +
      '<p class="muted">Los datos viven en este teléfono (localStorage). Descarga un respaldo cuando quieras.</p>' +
      '<button class="btn sec" data-accion="exportar">Descargar respaldo JSON</button>' +
      '<label for="imp">Cargar respaldo JSON</label><input type="file" id="imp" accept="application/json,.json">' +
      (JM.S.ejemploActivo ? '<button class="btn sec" style="margin-top:10px" data-accion="borrar-ejemplo">Borrar datos de ejemplo</button>' : '') +
      '<button class="btn peligro" style="margin-top:10px" data-accion="reiniciar">Reiniciar con datos de ejemplo</button></section>' +
      '<section class="card"><h2 class="fut">Instalar en iPhone</h2><p class="muted" style="margin:0">En Safari toca Compartir y luego "Agregar a inicio".</p></section>';
  }
  return html;
};

JM.formPersona = function (x, sucursalId) {
  const posiblesReclutadores = JM.S.equipo.filter(e => e.activo && (!x || e.id !== x.id));
  JM.modal('<h2 class="fut" style="color:var(--morado);font-size:13px">' + (x ? 'Editar persona' : 'Agregar persona / asesor externo') + '</h2>' +
    '<label>Nombre</label><input id="pp_nombre" value="' + JM.esc(x ? x.nombre : '') + '">' +
    '<label>Rol</label><select id="pp_rol">' + Object.entries(JM.ROLES).map(([k, v]) => '<option value="' + k + '" ' + ((x ? x.rol : 'asesor_externo') === k ? 'selected' : '') + '>' + v + '</option>').join('') + '</select>' +
    '<label>Código de enlace (?asesor=codigo)</label><input id="pp_codigo" placeholder="Ej. luis" value="' + JM.esc(x && x.codigoEnlace ? x.codigoEnlace : '') + '">' +
    '<label>Reclutado por</label><select id="pp_rec"><option value="">Directo</option>' + posiblesReclutadores.map(e => '<option value="' + e.id + '" ' + (x && x.reclutadoPor === e.id ? 'selected' : '') + '>' + JM.esc(e.nombre) + '</option>').join('') + '</select>' +
    '<label>Sucursal</label><select id="pp_suc">' + JM.S.sucursales.map(s => '<option value="' + s.id + '" ' + ((x ? x.sucursalId : sucursalId) === s.id ? 'selected' : '') + '>' + JM.esc(s.nombre) + '</option>').join('') + '</select>' +
    '<div class="grid2" style="margin-top:14px"><button class="btn" data-accion="guardar-persona" data-id="' + (x ? x.id : '') + '">Guardar</button><button class="btn sec" data-accion="cerrar-modal">Cancelar</button></div>');
};

JM.formMision = function (t) {
  JM.ui.editMision = JSON.parse(JSON.stringify(t));
  JM.modal('<h2 class="fut" style="color:var(--morado);font-size:13px">' + (t.id ? 'Editar misión' : 'Nueva misión') + '</h2>' +
    '<label>Título</label><input id="pm_titulo" value="' + JM.esc(t.titulo || '') + '">' +
    '<label>Paso único (qué hacer)</label><textarea id="pm_paso" rows="2">' + JM.esc(t.paso || '') + '</textarea>' +
    '<label>Texto de ejemplo para copiar (opcional)</label><textarea id="pm_ej" rows="3">' + JM.esc(t.ejemplo || '') + '</textarea>' +
    '<div class="grid2"><div><label>Puntos</label><input id="pm_pts" inputmode="numeric" value="' + (t.puntos || 15) + '"></div><div><label>Nivel mínimo</label><select id="pm_nivel">' + JM.NIVELES_PERSONA.map(n => '<option value="' + n.id + '" ' + (t.nivelMin === n.id ? 'selected' : '') + '>' + n.nombre + '</option>').join('') + '</select></div></div>' +
    '<div class="grid2" style="margin-top:14px"><button class="btn" data-accion="guardar-mision" data-id="' + (t.id || '') + '">Guardar</button><button class="btn sec" data-accion="cerrar-modal">Cancelar</button></div>');
};

})(window.JM);
