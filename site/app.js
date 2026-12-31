[... earlier output omitted: 3532 lines, 372032 characters dropped from the start ...]
      ['conteo', 'list', 'Conteo de inventario', 'Cuenta lo que tienes contra el sistema', () => { ui.prodSub = 'conteo'; go('productos'); }],
      ['kits', 'bag', 'Kits', 'Paquetes de productos con precio especial', () => { ui.prodSub = 'kits'; go('productos'); }]]],
    ['Dinero', [
      ['finanzas', 'wallet', 'Finanzas', 'Ventas, utilidad y comisiones por periodo', () => { ui.finSub = 'resumen'; go('finanzas'); }],
      ['gastos', 'cash', 'Gastos', 'Renta, publicidad y otros gastos', () => { ui.finSub = 'gastos'; go('finanzas'); }],
      ['corte', 'calendar', 'Corte de caja', 'Cuadra el efectivo y los pagos del día', () => { ui.finSub = 'corte'; go('finanzas'); }]]],
    ['Tienda y cuenta', [
      ['config', 'gear', 'Configuración', 'Métodos de pago, comisiones, zonas y folios', () => { ui.ajSub = 'config'; go('ajustes'); }],
      ['marca', 'store', 'Marca y catálogo de la tienda', 'Logo, nombre y catálogo público', () => { ui.ajSub = 'marca'; go('ajustes'); }],
      ['respaldo', 'download', 'Respaldos y CSV', 'Descarga o restaura tus datos', () => { ui.ajSub = 'respaldo'; go('ajustes'); }],
      ['bitacora', 'clock', 'Bitácora', 'Quién cambió qué y cuándo', () => { ui.ajSub = 'bitacora'; go('ajustes'); }],
      ['cuenta', 'lock', 'Cuenta y seguridad', 'PIN, contraseña y cerrar sesión', () => { ui.ajSub = 'cuenta'; go('ajustes'); }],
      ['completo', 'eye', 'Cambiar a modo completo', 'Ver todas las pestañas como antes', () => fijarModo(false)]]]
  ];
  const fns = {};
  el.innerHTML = `<div class="sb-home"><div class="sb-hola"><h2>Más opciones</h2><p>Todo lo demás del panel. Nada se borró: solo está guardado aquí.</p></div>
    ${ops.map(([g, xs]) => `<div class="sb-card"><h3>${g}</h3><div class="sb-list">${xs.map(([k, i, n, dsc, fn]) => { fns[k] = fn; return `<button class="sb-row sb-op" data-m="${k}">${ic(i)}<span><b>${n}</b><small>${dsc}</small></span><span class="r">›</span></button>`; }).join('')}</div></div>`).join('')}</div>`;
  $$('[data-m]', el).forEach(b => b.onclick = () => fns[b.dataset.m]());
}

/* ---------- COBRAR: asistente en 3 pasos ---------- */
function metodosSencillos() {
  const ms = cfg().metodosPago, out = [], usados = new Set();
  const add = (m, n) => { if (m && !usados.has(m.id)) { usados.add(m.id); out.push({ v: m.id, n }); } };
  add(ms.find(m => m.id === 'efectivo'), 'Efectivo');
  add(ms.find(m => m.id === 'transferencia'), 'Transferencia');
  add(ms.find(m => m.id === 'tarjeta') || ms.find(m => m.id === 'terminal'), 'Tarjeta'); /* "Terminal (tarjeta)" se muestra como Tarjeta; la configuración no cambia */
  add(ms.find(m => m.msi), 'Meses (MP Point)');
  add(ms.find(m => m.id === 'mercadopago'), 'Mercado Pago');
  ms.forEach(m => add(m, m.nombre));
  return out;
}
function abrirCobrar(pre = {}) {
  if (!esDueno()) return;
  if (typeof OFFLINE !== 'undefined' && OFFLINE) { toast('Sin conexión: espera a que vuelva el internet para cobrar.', true); return; }
  const C = cfg();
  const canal0 = C.canales.some(c => c.id === 'whatsapp') ? 'whatsapp' : (C.canales[0] || {}).id || '';
  const zona0 = (C.zonas.find(z => z.id === 'local') || C.zonas[0] || {}).id || '';
  const w = { paso: 1, q: '', items: [], cliente: '', telefono: '', metodo: '', monto: null, meses: '', comision: '', referencia: '', serieDe: null,
    det: { canal: canal0, tipoVenta: 'directo', entrega: 'recoger', zona: zona0, direccion: '', envioCobrado: 0, fuenteCampana: '', ventaIphoneRelacionada: '', notas: '', es_prueba: !!db.modoPrueba } };
  const d = modal({ title: `${ic('cash')} Cobrar`, body: '<div id="wz" class="wz"></div>', cls: 'wiz', onClose: () => render() });
  d.id = 'dlgCobrar';
  const wz = $('#wz', d);
  const armar = () => Object.assign({ id: w.id || (w.id = uid()), cliente: w.cliente.trim(), telefono: w.telefono.trim(), asesor: '', estado: 'confirmado', items: w.items, descuentoExtra: 0, envioCostoReal: 0, metodoPreferido: '', stockAplicado: { q: {}, u: [] } }, w.det, { envioCobrado: num(w.det.envioCobrado) });
  const tot = () => total(armar());
  const enCarrito = p => sum(w.items.filter(i => i.productoId === p.id), i => i.cantidad);
  const unidadesLibres = p => unidadesDisponibles(p).filter(u => !w.items.some(i => (i.unidades || []).includes(u.id)));
  const disp = p => esSerial(p) ? unidadesLibres(p).length : Math.max(0, stockLibre(p) - enCarrito(p));
  const vendible = p => p.estado !== 'descontinuado' && (p.estado === 'activo' || (p.estado === 'pausado' && costoRef(p) > 0)) && (!p.es_prueba || w.det.es_prueba);
  const barra = () => `<div class="wz-steps">${['¿Qué vendiste?', '¿Quién compra?', '¿Cómo pagó?'].map((t, k) => `<span class="${w.paso === k + 1 ? 'on' : w.paso > k + 1 ? 'ok' : ''}"><i>${k + 1}</i>${t}</span>`).join('')}</div>${w.det.es_prueba ? `<div class="wz-prueba-b">${ic('alert', 'sm')} Pedido de prueba: no cuenta en tus reportes ni mueve inventario.</div>` : ''}`;
  const agregar = (p, unidadId) => {
    if (esSerial(p)) {
      const un = unidadId ? p.unidades.find(u => u.id === unidadId) : null;
      if (!un && !w.det.es_prueba) return;
      w.items.push({ id: uid(), productoId: p.id, sku: p.sku || '', nombre: nombreProd(p), variante: '', categoria: p.categoria, cantidad: 1, precio: Number(p.precio) || 0, costo: un ? Number(un.costo) : costoRef(p), descuento: 0, kit: '', ventaCruzada: false, unidades: un ? [un.id] : [] });
    } else {
      const ex = w.items.find(i => i.productoId === p.id);
      if (ex) ex.cantidad++;
      else w.items.push({ id: uid(), productoId: p.id, sku: p.sku || '', nombre: nombreProd(p), variante: '', categoria: p.categoria, cantidad: 1, precio: Number(p.precio) || 0, costo: costoRef(p), descuento: 0, kit: '', ventaCruzada: false, unidades: [] });
    }
    w.serieDe = null;
  };
  const tocar = p => {
    if (!w.det.es_prueba && disp(p) <= 0) { toast(`${nombreProd(p)} está agotado.`, true); return; }
    if (esSerial(p)) { const l = unidadesLibres(p); if (l.length === 1) agregar(p, l[0].id); else if (!l.length && w.det.es_prueba) agregar(p); else w.serieDe = p.id; }
    else agregar(p);
    paso1Dibujar();
  };
  /* paso 1 */
  const paso1 = () => {
    wz.innerHTML = `${barra()}<h4 class="wz-q">¿Qué vendiste?</h4>
      <div class="wz-busw">${ic('search')}<input type="search" id="wzBus" class="wz-bus" placeholder="Busca: iPhone 13, funda, cargador o IMEI" autocomplete="off" value="${esc(w.q)}"></div>
      ${ayuda('Toca un producto para agregarlo. Si es un equipo con IMEI, eliges cuál vendiste.')}
      <div id="wzMsg"></div><div id="wzSerie"></div><div id="wzCart"></div><div class="wz-cards" id="wzCards"></div>
      <div class="wz-nav"><button class="btn sec" data-c>Cancelar</button><button class="btn wz-next" id="wzSig1">Siguiente<span id="wzSigT"></span> ${ic('arrow')}</button></div>`;
    const bus = $('#wzBus', wz);
    bus.oninput = () => { w.q = bus.value; paso1Dibujar(); };
    $('[data-c]', wz).onclick = () => d.close();
    $('#wzSig1', wz).onclick = () => { if (!w.items.length) { toast('Agrega al menos un producto.', true); return; } if (w.items.some(i => !(i.cantidad > 0) || !(num(i.precio) >= 0))) { toast('Revisa cantidades y precios.', true); return; } w.paso = 2; draw(); };
    paso1Dibujar();
    setTimeout(() => bus.focus(), 60);
  };
  const paso1Dibujar = () => {
    const q = norm(w.q).trim();
    const coincide = p => !q || q.split(/\s+/).every(x => textoBusquedaProd(p).includes(x)) || (esSerial(p) && q.length >= 4 && p.unidades.some(u => u.estado === 'disponible' && norm(u.serie).includes(q)));
    let lista = db.productos.filter(p => vendible(p) && coincide(p));
    if (!q) lista = lista.filter(p => disp(p) > 0 || enCarrito(p) > 0);
    lista.sort((a, b) => (disp(b) > 0) - (disp(a) > 0) || nombreProd(a).localeCompare(nombreProd(b)));
    lista = lista.slice(0, q ? 30 : 12);
    const msg = $('#wzMsg', wz);
    if (q && !lista.length) {
      if (!w.det.es_prueba && hayProductoPrueba(q)) msg.innerHTML = `<div class="wz-aviso" id="wzPrueba">${ic('alert', 'sm')}<span>${esc(MSG_PROD_PRUEBA)}</span><button class="btn sec sm" id="wzMarcarPrueba">Marcar Pedido de prueba</button></div>`;
      else msg.innerHTML = `<div class="wz-aviso">${ic('search', 'sm')}<span>No encontramos “${esc(w.q)}”. ¿Es nuevo?</span><button class="btn sec sm" id="wzNuevoProd">Agregar producto</button></div>`;
      const mp = $('#wzMarcarPrueba', msg); if (mp) mp.onclick = () => { w.det.es_prueba = true; paso1(); };
      const np = $('#wzNuevoProd', msg); if (np) np.onclick = () => { d.close(); agregarProductoSencillo({ nombre: w.q }); };
    } else msg.innerHTML = !q && !lista.length ? `<div class="wz-aviso">${ic('box', 'sm')}<span>No tienes productos con existencias. Agrega uno primero.</span></div>` : '';
    $('#wzCards', wz).innerHTML = lista.map(p => { const n = disp(p), f = (p.fotos || [])[0]; return `<button class="wz-card ${n > 0 || w.det.es_prueba ? '' : 'agotado'}" data-p="${p.id}">
      <span class="wz-ph">${f ? `<img src="${esc(f)}" alt="">` : `<span class="wz-ini">${esc(nombreProd(p).slice(0, 1).toUpperCase())}</span>`}</span>
      <span class="wz-nm">${esc(nombreProd(p))}</span><span class="wz-pr">${money0(p.precio)}</span>
      <span class="wz-st ${n > 0 ? '' : 'bad'}">${n > 0 ? `${n} ${n === 1 ? 'disponible' : 'disponibles'}` : 'Agotado'}</span>
      ${p.estado !== 'activo' ? '<span class="tag warn">Borrador</span>' : ''}${p.es_prueba ? '<span class="tag">Prueba</span>' : ''}${enCarrito(p) ? `<span class="wz-en">${ic('check', 'sm')} ${enCarrito(p)}</span>` : ''}</button>`; }).join('');
    $$('[data-p]', $('#wzCards', wz)).forEach(b => b.onclick = () => tocar(prodById(b.dataset.p)));
    /* elegir IMEI */
    const sp = w.serieDe && prodById(w.serieDe), se = $('#wzSerie', wz);
    if (sp) {
      const l = unidadesLibres(sp);
      se.innerHTML = `<div class="wz-serie" id="wzSerieBox"><b>¿Cuál ${esc(nombreProd(sp))} vendiste?</b>${ayuda('Cada equipo tiene su número de serie (IMEI). Elige el que se lleva tu cliente.')}<div class="wz-unis">${l.map(u => `<button class="wz-uni" data-u="${u.id}"><b>IMEI …${esc(u.serie.slice(-6))}</b><small>${[u.color, u.condicion, u.bateria !== null && u.bateria !== undefined ? 'batería ' + u.bateria + ' %' : ''].filter(Boolean).map(esc).join(' · ')}</small></button>`).join('')}</div><button class="btn ghost sm" id="wzSerieX">Cancelar</button></div>`;
      $$('[data-u]', se).forEach(b => b.onclick = () => { agregar(sp, b.dataset.u); paso1Dibujar(); });
      $('#wzSerieX', se).onclick = () => { w.serieDe = null; paso1Dibujar(); };
    } else se.innerHTML = '';
    /* carrito */
    const sgt = $('#wzSigT', wz); if (sgt) sgt.textContent = w.items.length ? ` · ${money0(tot())}` : '';
    const ca = $('#wzCart', wz);
    ca.innerHTML = w.items.length ? `<div class="wz-cart"><h5>Lo que se lleva</h5>${w.items.map(i => { const p = prodById(i.productoId), us = (i.unidades || []).map(id => (p.unidades.find(u => u.id === id) || {}).serie).filter(Boolean); return `<div class="wz-li" data-i="${i.id}">
        <div class="wz-li-n"><b>${esc(i.nombre)}</b>${us.length ? `<small>IMEI ${us.map(esc).join(', ')}</small>` : ''}</div>
        <div class="wz-li-c">${us.length || (p && esSerial(p)) ? `<span class="wz-q1">1</span>` : `<button class="btn sec sm" data-menos aria-label="Menos">${ic('minus')}</button><span class="wz-q1">${i.cantidad}</span><button class="btn sec sm" data-mas aria-label="Más">${ic('plus')}</button>`}</div>
        <label class="wz-li-p"><small>Precio c/u</small><input type="number" inputmode="decimal" min="0" step="1" data-precio value="${i.precio}"></label>
        <button class="btn ghost sm" data-quitar aria-label="Quitar">${ic('x')}</button></div>`; }).join('')}
      <div class="wz-tot">Total <b id="wzTotal">${money(tot())}</b></div></div>` : '';
    $$('[data-i]', ca).forEach(r => {
      const it = w.items.find(i => i.id === r.dataset.i), p = prodById(it.productoId);
      const mas = $('[data-mas]', r), menos = $('[data-menos]', r);
      if (mas) mas.onclick = () => { if (!w.det.es_prueba && disp(p) <= 0) { toast(`Solo hay ${enCarrito(p)} de ${nombreProd(p)}.`, true); return; } it.cantidad++; paso1Dibujar(); };
      if (menos) menos.onclick = () => { it.cantidad--; if (it.cantidad <= 0) w.items = w.items.filter(x => x !== it); paso1Dibujar(); };
      $('[data-quitar]', r).onclick = () => { w.items = w.items.filter(x => x !== it); paso1Dibujar(); };
      $('[data-precio]', r).oninput = e => { it.precio = Math.max(0, num(e.target.value)); const t = $('#wzTotal', wz); if (t) t.textContent = money(tot()); if (sgt) sgt.textContent = ` · ${money0(tot())}`; };
    });
  };
  /* paso 2 */
  const paso2 = () => {
    const cl = db.clientes.filter(c => !c.es_prueba || w.det.es_prueba);
    wz.innerHTML = `${barra()}<h4 class="wz-q">¿Quién compra?</h4>
      <label class="f" for="wzCli">Nombre <span class="req">*</span></label><input type="text" id="wzCli" list="wzCliL" autocomplete="off" placeholder="Ej. Ana López" value="${esc(w.cliente)}">
      <datalist id="wzCliL">${cl.map(c => `<option value="${esc(c.nombre)}">`).join('')}</datalist>
      ${ayuda('Así lo encuentras después en Clientes. Si ya te compró, aparece al escribir.')}
      <label class="f" for="wzTel">WhatsApp <small>(opcional)</small></label><input type="tel" id="wzTel" inputmode="tel" autocomplete="off" placeholder="Ej. 33 1234 5678" value="${esc(w.telefono)}">
      ${ayuda('Para mandarle su comprobante o recordarle si te queda debiendo.')}
      <div class="wz-nav"><button class="btn sec" id="wzAtras">${ic('back')} Atrás</button><button class="btn wz-next" id="wzSig2">Siguiente ${ic('arrow')}</button></div>`;
    const ci = $('#wzCli', wz), te = $('#wzTel', wz);
    ci.oninput = () => { w.cliente = ci.value; const c = cl.find(x => norm(x.nombre) === norm(ci.value)); if (c && c.telefono && !te.value) { te.value = c.telefono; w.telefono = c.telefono; } };
    te.oninput = () => { w.telefono = te.value; };
    $('#wzAtras', wz).onclick = () => { w.paso = 1; draw(); };
    $('#wzSig2', wz).onclick = () => { if (!w.cliente.trim()) { ci.classList.add('err'); toast('Escribe el nombre de quien compra.', true); ci.focus(); return; } w.paso = 3; draw(); };
    setTimeout(() => ci.focus(), 60);
  };
  /* paso 3 */
  const paso3 = () => {
    const mets = metodosSencillos();
    if (!w.metodo) w.metodo = (mets[0] || {}).v || '';
    const T = tot(); if (w.monto === null) w.monto = T;
    const D = w.det;
    wz.innerHTML = `${barra()}<h4 class="wz-q">¿Cómo pagó?</h4>
      <div class="wz-total">Total a cobrar <b id="wzTot3">${money(T)}</b></div>
      ${pickHTML('wzMet', mets, w.metodo, { cls: 'wz-mets', label: 'Método de pago' })}
      <div id="wzMesesBox" class="wz-meses hidden">
        <label class="f">¿A cuántos meses?</label><div id="wzMesesW"></div>
        <label class="f" for="wzCom">Comisión que te cobra Mercado Pago ($) <span class="req">*</span></label><input type="number" inputmode="decimal" min="0" step="0.01" id="wzCom" placeholder="Ej. 245.50 (viene en tu app de Mercado Pago)" value="${esc(w.comision)}">
        <div id="wzComHelp"></div>
      </div>
      <label class="f" for="wzMonto">¿Cuánto te pagó hoy?</label><input type="number" inputmode="decimal" min="0" step="0.01" id="wzMonto" class="wz-monto" value="${w.monto}" placeholder="Ej. ${Math.round(T)}">
      ${ayuda('Si te pagó menos, queda como anticipo y te decimos cuánto te falta cobrar.')}
      <div id="wzRes" class="wz-res"></div>
      <label class="f" for="wzRef">Referencia <small>(opcional)</small></label><input type="text" id="wzRef" placeholder="Ej. folio de transferencia o últimos 4 de la tarjeta" value="${esc(w.referencia)}">
      <details class="wz-det" id="wzDet"><summary>Más detalles <small>(opcional: canal, entrega, envío, campaña)</small></summary>
        <div class="row r2"><div><label class="f">Canal</label><select id="wzCanal">${C.canales.map(c => `<option value="${c.id}" ${D.canal === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select><p class="sb-help sm">Por dónde te contactó.</p></div>
        <div><label class="f">Tipo de venta</label><select id="wzTipo"><option value="directo" ${D.tipoVenta === 'directo' ? 'selected' : ''}>Pago directo</option><option value="whatsapp" ${D.tipoVenta === 'whatsapp' ? 'selected' : ''}>Apartar por WhatsApp</option></select><p class="sb-help sm">Casi siempre: pago directo.</p></div></div>
        <div class="row r2"><div><label class="f">Entrega</label><select id="wzEnt"><option value="recoger" ${D.entrega === 'recoger' ? 'selected' : ''}>Recoge en local</option><option value="domicilio" ${D.entrega === 'domicilio' ? 'selected' : ''}>A domicilio</option></select></div>
        <div><label class="f">Zona</label><select id="wzZona"><option value="">—</option>${C.zonas.map(z => `<option value="${z.id}" ${D.zona === z.id ? 'selected' : ''}>${esc(z.nombre)}</option>`).join('')}</select></div></div>
        <div class="row r2"><div><label class="f">Dirección</label><input type="text" id="wzDir" placeholder="Ej. Av. Chapultepec 100, Col. Americana" value="${esc(D.direccion)}"></div>
        <div><label class="f">Envío que cobras ($)</label><input type="number" min="0" step="1" id="wzEnv" placeholder="Ej. 80" value="${D.envioCobrado || ''}"><p class="sb-help sm">Se suma al total.</p></div></div>
        <div class="row r2"><div><label class="f">Campaña (utm)</label><input type="text" id="wzCamp" placeholder="Ej. fb-iphone-octubre" value="${esc(D.fuenteCampana)}"><p class="sb-help sm">De qué anuncio llegó, si sabes.</p></div>
        <div><label class="f">Folio relacionado</label><input type="text" id="wzRel" placeholder="Ej. MC-0012" value="${esc(D.ventaIphoneRelacionada)}"><p class="sb-help sm">Si es accesorio de un iPhone ya vendido.</p></div></div>
        <label class="f">Notas</label><input type="text" id="wzNotas" placeholder="Ej. entregar después de las 6" value="${esc(D.notas)}">
        <label class="chk"><input type="checkbox" id="wzEsPrueba" ${D.es_prueba ? 'checked' : ''}> Pedido de prueba <small>(no cuenta en reportes ni mueve inventario)</small></label>
      </details>
      <div class="wz-nav"><button class="btn sec" id="wzAtras">${ic('back')} Atrás</button><button class="btn wz-next wz-ok" id="wzOk">${ic('check')} Confirmar</button></div>`;
    pickInit(wz);
    const met = $('#wzMet', wz), mon = $('#wzMonto', wz), com = $('#wzCom', wz);
    const esMsi = () => !!metodoById(met.value).msi;
    const leerDet = () => { Object.assign(D, { canal: $('#wzCanal', wz).value, tipoVenta: $('#wzTipo', wz).value, entrega: $('#wzEnt', wz).value, zona: $('#wzZona', wz).value, direccion: $('#wzDir', wz).value.trim(), envioCobrado: num($('#wzEnv', wz).value), fuenteCampana: $('#wzCamp', wz).value.trim(), ventaIphoneRelacionada: $('#wzRel', wz).value.trim().toUpperCase(), notas: $('#wzNotas', wz).value.trim(), es_prueba: $('#wzEsPrueba', wz).checked }); };
    const resumen = () => {
      const T2 = tot(), m = num(mon.value), f = r2(T2 - m);
      $('#wzTot3', wz).textContent = money(T2);
      const r = $('#wzRes', wz);
      if (m > T2 + 0.009) r.innerHTML = `<div class="wz-r bad">${ic('alert', 'sm')} No puede ser más que el total (${money(T2)}).</div>`;
      else if (m <= 0) r.innerHTML = `<div class="wz-r warn">${ic('alert', 'sm')} Sin pago hoy: te falta cobrar <b>${money(T2)}</b>.</div>`;
      else if (f > 0.009) r.innerHTML = `<div class="wz-r warn" id="wzResAnt">Queda como <b>anticipo</b>. Te falta cobrar <b>${money(f)}</b>.</div>`;
      else r.innerHTML = `<div class="wz-r ok" id="wzResOk">${ic('checkc', 'sm')} Pago completo: queda <b>Cobrado</b>.</div>`;
      $('#wzOk', wz).innerHTML = `${ic('check')} ${m > 0 ? 'Cobrar ' + money0(Math.min(m, T2)) : 'Guardar venta'}`;
    };
    const mesesSync = () => {
      const box = $('#wzMesesBox', wz); box.classList.toggle('hidden', !esMsi()); if (!esMsi()) return;
      const m = metodoById(met.value), ops = mesesOpts(m);
      if (!$('#wzMeses', wz)) { $('#wzMesesW', wz).innerHTML = pickHTML('wzMeses', ops, w.meses || '', { cls: 'wz-mesesp', label: 'Meses' }); pickInit(wz); $('#wzMeses', wz).onchange = () => { w.meses = $('#wzMeses', wz).value; comSync(true); }; }
      comSync(false);
    };
    const comSync = (cambioMeses) => {
      const m = metodoById(met.value), ms = $('#wzMeses', wz).value, h = $('#wzComHelp', wz);
      if (!ms) { h.innerHTML = ayuda('Elige a cuántos meses lo pagó tu cliente.'); return; }
      const pm = pctMeses(m, ms);
      if (pm !== null) { const c = comisionSugerida(m.id, num(mon.value), num(ms)); if (cambioMeses || com.value === '') com.value = c; h.innerHTML = ayuda(`Tasa configurada para ${ms} meses: ${pm} % → ${money(c)}. Corrígela si tu comprobante dice otra cosa.`); }
      else { if (cambioMeses) com.value = ''; h.innerHTML = `<p class="sb-help warn" id="wzSinTasa">${ic('alert', 'sm')}<span>No tienes tasa guardada para ${ms} meses. Escribe la comisión que aparece en tu app de Mercado Pago; no la inventamos.</span></p>`; }
    };
    met.onchange = () => { w.metodo = met.value; mesesSync(); };
    mon.oninput = () => { w.monto = mon.value; resumen(); if (esMsi() && $('#wzMeses', wz) && $('#wzMeses', wz).value && pctMeses(metodoById(met.value), $('#wzMeses', wz).value) !== null) com.value = comisionSugerida(met.value, num(mon.value), num($('#wzMeses', wz).value)); };
    com.oninput = () => { w.comision = com.value; };
    $('#wzRef', wz).oninput = e => { w.referencia = e.target.value; };
    $('#wzEnv', wz).oninput = () => { const viejo = tot(); leerDet(); const nuevo = tot(); if (num(mon.value) === viejo) { mon.value = nuevo; w.monto = nuevo; } resumen(); };
    $('#wzZona', wz).onchange = () => { const z = zonaById($('#wzZona', wz).value); if (z) { $('#wzEnv', wz).value = z.costo || ''; if (z.id !== 'local') $('#wzEnt', wz).value = 'domicilio'; } $('#wzEnv', wz).oninput(); };
    $('#wzEsPrueba', wz).onchange = () => { leerDet(); };
    $('#wzAtras', wz).onclick = () => { leerDet(); w.paso = 2; draw(); };
    $('#wzOk', wz).onclick = () => { leerDet(); confirmarCobro(); };
    mesesSync(); resumen();
  };
  const confirmarCobro = () => {
    const o = armar(), T = total(o), m = r2(num($('#wzMonto', wz).value)), metId = $('#wzMet', wz).value, mt = metodoById(metId);
    if (m < 0) { toast('El monto no puede ser negativo.', true); return; }
    if (m > T + 0.009) { toast(`No puede ser más que el total (${money(T)}).`, true); return; }
    let meses, comision = 0;
    if (m > 0) {
      if (!metId) { toast('Elige cómo te pagó.', true); return; }
      if (mt.msi) {
        meses = num(($('#wzMeses', wz) || {}).value);
        if (!(meses > 1)) { toast('Elige a cuántos meses.', true); return; }
        if ($('#wzCom', wz).value === '') { $('#wzCom', wz).classList.add('err'); toast('Escribe la comisión de meses que te cobró Mercado Pago (viene en tu app). No la inventamos para que tu ganancia sea real.', true); return; }
        comision = num($('#wzCom', wz).value);
      } else { const cs = comisionSugerida(metId, m); comision = cs || 0; }
    }
    try {
      guardarPedido(o, true, 'Cobro rápido (modo sencillo)');
    } catch (e) { toast(e.message, true); return; }
    let errPago = '';
    if (m > 0) { try { registrarPago(o, { monto: m, metodo: metId, comision, meses: mt.msi ? meses : undefined, referencia: w.referencia.trim() }); } catch (e) { errPago = e.message; } }
    w.hecho = o.id; listo(errPago);
  };
  const listo = (errPago) => {
    const o = pedById(w.hecho), s = saldo(o), pg = pagado(o);
    wz.innerHTML = `<div class="wz-fin" id="wzFin">
      <div class="wz-fin-ic ${s > 0.009 ? 'warn' : 'ok'}">${ic(s > 0.009 ? 'clock' : 'checkc')}</div>
      <h4>${s > 0.009 ? (pg > 0 ? 'Anticipo registrado' : 'Venta registrada') : '¡Cobrado!'}</h4>
      <p class="wz-folio">Folio <b id="wzFolio">${esc(o.folio)}</b> · ${esc(o.cliente)}${o.es_prueba ? ' · <span class="tag">Prueba</span>' : ''}</p>
      <dl class="wz-kv"><dt>Total</dt><dd>${money(total(o))}</dd><dt>Te pagó</dt><dd>${money(pg)}</dd>
        <dt>Te falta cobrar</dt><dd id="wzFalta" class="${s > 0.009 ? 'warn' : 'ok'}">${money(s)}</dd>
        <dt>Estado</dt><dd id="wzEstado">${esc(EST[o.estado].n)}${s > 0.009 && pg > 0 ? ' · anticipo' : ''}</dd>
        <dt>Lo que ganaste</dt><dd>${o.es_prueba ? '<small>No cuenta (prueba)</small>' : money(utilidadPedido(o))}</dd></dl>
      ${errPago ? `<div class="wz-r bad">${ic('alert', 'sm')} La venta se guardó pero el pago no: ${esc(errPago)} Regístralo en “Ver pedido”.</div>` : ''}
      ${s > 0.009 ? ayuda('Cuando te pague lo que falta, abre el pedido y toca “Registrar pago”: pasa a Cobrado solo.') : ''}
      <div class="wz-nav wz-nav3"><button class="btn sec" id="wzVer">${ic('eye')} Ver pedido</button><button class="btn sec" id="wzOtra">${ic('plus')} Cobrar otra venta</button><button class="btn" id="wzInicio">Ir al inicio</button></div></div>`;
    $('#wzVer', wz).onclick = () => { const id = o.id; d.close(); abrirDetalle(id); };
    $('#wzOtra', wz).onclick = () => { d.close(); abrirCobrar(); };
    $('#wzInicio', wz).onclick = () => { d.close(); if (modoSencillo()) go('inicio'); else render(); };
    toast(s > 0.009 ? `Pedido ${o.folio}: te falta cobrar ${money(s)}` : `Pedido ${o.folio} cobrado`);
  };
  const draw = () => { if (w.paso === 1) paso1(); else if (w.paso === 2) paso2(); else paso3(); };
  if (pre.prod) { const p = prodById(pre.prod); if (p && vendible(p)) tocar(p); }
  draw();
  return d;
}

/* ---------- AGREGAR PRODUCTO (alta rápida) ---------- */
function skuUnico(base) { let s = base || 'GEN', k = 2; while (db.productos.some(p => p.sku === s)) s = `${base}-${k++}`; return s; }
function faltaParaPublicar(p) { return validarProducto(Object.assign({}, p, { estado: 'activo' })).map(e => e.msg); }
function agregarProductoSencillo(pre = {}) {
  if (!esDueno()) return;
  const cats = cfg().categorias;
  const st = { cat: pre.categoria || (cats[0] || {}).id, foto: '' };
  const body = `<div class="ap" id="apForm">
    <label class="f" for="apNom">Nombre <span class="req">*</span></label><input type="text" id="apNom" placeholder="Ej. Funda MagSafe iPhone 15 negra" value="${esc(pre.nombre || '')}" autocomplete="off">
    ${ayuda('Como lo verás al cobrar y en tu tienda.')}
    <label class="f">Categoría <span class="req">*</span></label>${pickHTML('apCat', cats.map(c => ({ v: c.id, n: c.nombre })), st.cat, { cls: 'ap-cats', label: 'Categoría' })}
    ${ayuda('Sirve para ordenar tu catálogo y tus reportes.')}
    <div class="row r2"><div><label class="f" for="apPre">Precio de venta ($) <span class="req">*</span></label><input type="number" inputmode="decimal" min="0" step="1" id="apPre" placeholder="Ej. 450">${ayuda('Lo que paga tu cliente.')}</div>
    <div><label class="f" for="apCos">Costo ($) <span class="req">*</span></label><input type="number" inputmode="decimal" min="0" step="0.01" id="apCos" placeholder="Ej. 150">${ayuda('Lo que te costó a ti.')}</div></div>
    <div class="ap-margen" id="apMargen">Escribe precio y costo para ver cuánto ganas.</div>
    <div id="apCantBox"><label class="f" for="apCant">Cantidad</label><input type="number" inputmode="numeric" min="0" step="1" id="apCant" value="1" placeholder="Ej. 10">${ayuda('Cuántas piezas tienes ahorita.')}</div>
    <div id="apSerBox" class="hidden"><label class="f" for="apSer">IMEI / número de serie <span class="req">*</span></label><textarea id="apSer" rows="3" placeholder="Uno por renglón&#10;Ej. 356789101112131"></textarea>
      <p class="sb-help" id="apSerHelp">${ic('alert', 'sm')}<span>Cada equipo tiene su número de serie (IMEI). Escribe uno por renglón; la cantidad se cuenta sola: <b id="apSerN">0</b>.</span></p></div>
    <label class="f">Foto <small>(opcional)</small></label>
    <div class="ap-foto"><span id="apFotoPrev" class="ap-prev">${ic('image')}</span><label class="btn sec sm">${ic('camera')} Tomar o elegir foto<input type="file" id="apFoto" accept="image/*" hidden></label><button class="btn ghost sm hidden" id="apFotoX">Quitar</button></div>
    ${ayuda('Se guarda como Borrador: ya lo puedes cobrar. Para publicarlo en tu tienda complétalo después (foto, proveedor…).')}
    <p class="ap-cod">Código: <b id="apCod">—</b> <small>(se crea solo)</small></p>
  </div>`;
  const d = modal({ title: `${ic('plus')} Agregar producto`, body, cls: 'narrow wiz', foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn" id="apOk">${ic('save')} Guardar producto</button>`, onClose: () => render() });
  d.id = 'dlgAgregar';
  const g = s => $(s, d);
  const series = () => g('#apSer').value.split(/[\n,;]+/).map(s => s.trim().toUpperCase()).filter(Boolean);
  const cand = () => { const nombre = g('#apNom').value.trim(); const p = { id: uid(), sku: '', nombre, categoria: g('#apCat').value || st.cat, marca: '', modelo: '', capacidad: '', color: '', condicion: cfg().condiciones[0] || '', bateria: null, originalidad: '', fotos: st.foto ? [st.foto] : [], modelosCompatibles: [], costo: num(g('#apCos').value), precio: num(g('#apPre').value), precioKit: '', tipoVenta: '', proveedor: '', diasSurtido: '', garantiaDias: '', estado: 'pausado', descripcion: '', stock: 0, unidades: [], solicitudes: [], es_prueba: !!db.modoPrueba }; p.sku = nombre ? skuUnico(sugerirSKU(p)) : ''; return p; };
  const upd = () => {
    const ser = !!catById(g('#apCat').value).serializado;
    g('#apCantBox').classList.toggle('hidden', ser); g('#apSerBox').classList.toggle('hidden', !ser);
    g('#apSerN').textContent = series().length;
    const pr = num(g('#apPre').value), co = num(g('#apCos').value), mg = g('#apMargen');
    if (pr > 0 && co > 0) { const gan = r2(pr - co); mg.className = 'ap-margen ' + (gan > 0 ? 'ok' : 'bad'); mg.innerHTML = gan > 0 ? `Ganas <b>${money(gan)}</b> por pieza <small>(${Math.round(gan / pr * 100)} % del precio)</small>` : `${ic('alert', 'sm')} Ojo: lo venderías en lo mismo o menos de lo que te costó (${money(gan)}).`; }
    else { mg.className = 'ap-margen'; mg.textContent = 'Escribe precio y costo para ver cuánto ganas.'; }
    const p = cand(); g('#apCod').textContent = p.sku || '—';
  };
  pickInit(d);
  g('#apCat').onchange = upd;
  ['#apNom', '#apPre', '#apCos', '#apSer'].forEach(s => g(s).addEventListener('input', upd));
  g('#apFoto').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { st.foto = await comprimirFoto(f); g('#apFotoPrev').innerHTML = `<img src="${st.foto}" alt="Foto">`; g('#apFotoX').classList.remove('hidden'); } catch (er) { toast('No se pudo leer la foto.', true); } };
  g('#apFotoX').onclick = () => { st.foto = ''; g('#apFotoPrev').innerHTML = ic('image'); g('#apFotoX').classList.add('hidden'); };
  $('[data-c]', d).onclick = () => d.close();
  g('#apOk').onclick = () => {
    const p = cand(), ser = esSerial(p), err = [];
    $$('.err', d).forEach(x => x.classList.remove('err'));
    if (!p.nombre) { err.push('Escribe el nombre.'); g('#apNom').classList.add('err'); }
    if (!(p.precio > 0)) { err.push('Escribe el precio de venta.'); g('#apPre').classList.add('err'); }
    if (!(p.costo > 0)) { err.push('Escribe cuánto te costó (lo usamos para calcular lo que ganas).'); g('#apCos').classList.add('err'); }
    let ss = [], cant = 0;
    if (ser) {
      ss = series();
      if (!ss.length) { err.push('Escribe al menos un IMEI / número de serie.'); g('#apSer').classList.add('err'); }
      const dup = ss.find((s, k) => ss.indexOf(s) !== k); if (dup) err.push(`El IMEI ${dup} está repetido.`);
      const ya = ss.find(s => db.productos.some(x => x.unidades.some(u => norm(u.serie) === norm(s)))); if (ya) err.push(`El IMEI ${ya} ya está en tu inventario.`);
      if (err.length) g('#apSer').classList.add('err');
    } else { cant = Math.trunc(num(g('#apCant').value)); if (cant < 0) { err.push('La cantidad no puede ser negativa.'); g('#apCant').classList.add('err'); } }
    if (!err.length) validarProducto(p).forEach(e => err.push(e.msg));
    if (err.length) { toast(err.join(' '), true); return; }
    try {
      p.creado = nowISO(); db.productos.push(p);
      log('producto', p.id, 'Producto creado', `${p.sku} · ${p.nombre} · costo ${money(p.costo, 1)} · precio ${money(p.precio, 1)} · Borrador`, 'Alta rápida (modo sencillo)');
      if (ser) ss.forEach(s => altaUnidad(p, { serie: s, costo: p.costo }, 'Alta de producto (modo sencillo)'));
      else if (cant > 0) ajustarStock(p, 'entrada', cant, 'Alta de producto (stock inicial)', p.costo);
      save();
    } catch (e) { toast(e.message, true); return; }
    const falta = faltaParaPublicar(p);
    $('.dlg-b', d).innerHTML = `<div class="wz-fin" id="apListo"><div class="wz-fin-ic ok">${ic('checkc')}</div><h4>¡Listo! Ya puedes cobrarlo</h4>
      <p class="wz-folio"><b>${esc(p.nombre)}</b> · Código ${esc(p.sku)} · ${ser ? ss.length + ' equipo' + (ss.length === 1 ? '' : 's') : stockDe(p) + ' pieza' + (stockDe(p) === 1 ? '' : 's')}</p>
      <div class="wz-r warn" id="apBorrador">Se guardó como <b>Borrador</b>: no se publica en tu tienda todavía. Para publicarlo falta:<ul>${falta.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="wz-nav wz-nav3"><button class="btn sec" id="apCompletar">${ic('edit')} Completar ahora</button><button class="btn sec" id="apOtro">${ic('plus')} Agregar otro</button><button class="btn" id="apCobrar">${ic('cash')} Cobrar este producto</button></div></div>`;
    $('.dlg-f', d).innerHTML = `<button class="btn ghost" data-c2>Cerrar</button>`;
    $('[data-c2]', d).onclick = () => d.close();
    $('#apCompletar', d).onclick = () => { d.close(); editarProducto(p.id); };
    $('#apOtro', d).onclick = () => { d.close(); agregarProductoSencillo({ categoria: p.categoria }); };
    $('#apCobrar', d).onclick = () => { d.close(); abrirCobrar({ prod: p.id }); };
    toast(`Producto ${p.nombre} guardado (borrador)`);
  };
  upd();
  setTimeout(() => g('#apNom').focus(), 60);
  return d;
}
/* ==========================================================================
   EMPLEADO (acceso limitado) — v2, 17 dic 2026: panel parecido al panel básico del dueño.
   Pestañas: Inicio (estadísticas propias), Catálogo (todo lo disponible + agregar equipo + pedir equipo), Cobrar, Citas.
   - El empleado entra con SU correo y SU contraseña (el dueño solo lo da de alta; nunca ve la contraseña).
   - Solo habla con la base por funciones (RPC): mi_rol, catalogo_empleado, equipo_agregar, registrar_venta, mis_estadisticas, mis_citas…
     No lee productos, costos, proveedores, pedidos, finanzas ni datos de otros.
   - Si la migración del empleado aún no está aplicada en Supabase, mi_rol no existe y el panel del dueño funciona igual que antes.
   ========================================================================== */
const EMP = { info: null, tab: 'inicio', sub: '', equipo: [], catalogo: [], altas: [], stats: null, ventas: [], citas: [], lugares: [], solicitudes: [], error: '', ult: 0, cargando: false,
  filtro: { q: '', cond: '' }, citaVista: 'proximas' };
const EMP_CANALES = [['local', 'Tienda física'], ['marketplace', 'Marketplace'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['tienda', 'Tienda en línea'], ['asesor', 'Asesor'], ['otro', 'Otro']];
const EMP_PAGOS = [['transferencia', 'Transferencia'], ['efectivo', 'Efectivo'], ['tarjeta', 'Tarjeta / meses'], ['mercadopago', 'Mercado Pago']];
const EMP_EST_VENTA = { por_confirmar: ['Por confirmar', 'warn'], confirmada: ['Confirmada', 'ok'], rechazada: ['Rechazada', 'bad'], anulada: ['Anulada', 'muted'] };
const EMP_EST_SOL = { pendiente: ['Enviada', 'warn'], en_revision: ['En revisión', 'info'], asignada: ['Equipo asignado', 'ok'], no_disponible: ['No disponible', 'bad'], cancelada: ['Cancelada', 'muted'] };
const EMP_EST_CITA = { programada: ['Programada', 'info'], realizada: ['Realizada', 'ok'], cancelada: ['Cancelada', 'muted'], no_asistio: ['No llegó', 'bad'] };
const EMP_EST_ALTA = { pendiente: ['Esperando al dueño', 'warn'], aceptada: ['En inventario', 'ok'], rechazada: ['No aceptado', 'bad'], cancelada: ['Cancelado', 'muted'] };
const empMx = n => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(Number(n) || 0);
const empFecha = iso => { try { return new Date(iso).toLocaleString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
const empFechaCorta = iso => { try { return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
const empDia = s => { try { return new Date(s + 'T12:00:00').toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }); } catch (e) { return s; } };
const empRpc = (fn, args) => sbOk(SB.rpc(fn, args || {}));
const empTag = (txt, cls) => `<span class="emp-tag ${cls}">${esc(txt)}</span>`;
const empPagoTxt = v => v.metodo === 'msi_mp_point' ? `Tarjeta a ${v.meses} meses` : v.metodo === 'terminal' ? 'Tarjeta (contado)' : (EMP_PAGOS.find(p => p[0] === v.metodo) || [0, v.metodo])[1];
const empCanalTxt = c => (EMP_CANALES.find(x => x[0] === c) || [0, c])[1];
const empNorm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const empFotoOk = f => typeof f === 'string' && (/^data:image\/(jpeg|png|webp);base64,/.test(f) || /^https:\/\//.test(f));
const empFotoMini = (c, cls) => empFotoOk(c.foto) ? `<img class="${cls}" src="${esc(c.foto)}" alt="${esc(c.nombre || c.modelo || '')}" loading="lazy">` : `<span class="${cls} emp-foto-vacia">${ic('phone')}</span>`;
const empDet = c => [c.capacidad, c.color, c.condicion, (c.compania || '').trim() ? (c.compania || '').trim() : '', c.bateria !== null && c.bateria !== undefined ? 'Batería ' + c.bateria + '%' : '', c.serie_fin ? 'IMEI …' + c.serie_fin : ''].filter(Boolean).map(esc).join(' · ');
const empVendible = c => !c.en_venta && !c.asignado_otro && Number(c.precio_publico) > 0;

/* ---------- arranque: ¿la cuenta es de empleado? ---------- */
const trasLoginDueno = trasLogin;
trasLogin = async function () {
  let rol = null;
  try { rol = await empRpc('mi_rol'); }
  catch (e) { if (esErrorRed(e)) { ERROR_INICIO = msgError(e); ESTADO_APP = 'sinred'; render(); return; } rol = null; /* función inexistente (migración sin aplicar) o sin permiso: flujo del dueño */ }
  if (rol && rol.rol === 'empleado') { EMP.info = rol; EMP.tab = 'inicio'; EMP.sub = ''; ESTADO_APP = 'empleado'; render(); await empCargar(true); return; }
  return trasLoginDueno();
};

/* enlace de invitación del correo: el empleado crea SU contraseña (el dueño nunca la conoce) */
const arrancarBase = arrancar;
arrancar = async function () {
  const h = location.hash || '';
  if (SB && /(^|[#&])(access_token|error_code|error)=/.test(h)) {
    const q = new URLSearchParams(h.replace(/^#/, ''));
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* */ }
    if (q.get('error') || q.get('error_code')) { ESTADO_APP = 'empleadoClave'; EMP.error = 'El enlace venció o ya se usó. Pide al dueño que te envíe otra invitación.'; render(); return; }
    if (q.get('access_token') && q.get('refresh_token') && /^(invite|recovery)$/.test(q.get('type') || '')) {
      try {
        const d = await sbOk(SB.auth.setSession({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token') }));
        AUTH = d.session;
        const rol = await empRpc('mi_rol').catch(() => null);
        if (rol && rol.rol === 'empleado') { EMP.info = rol; EMP.error = ''; ESTADO_APP = 'empleadoClave'; render(); return; }
        try { await SB.auth.signOut(); } catch (e) { /* */ } AUTH = null;           /* no es un empleado: se ignora el enlace */
      } catch (e) { AUTH = null; }
    }
  }
  return arrancarBase();
};

/* ---------- datos ---------- */
async function empCargar(primera) {
  if (EMP.cargando) return; EMP.cargando = true;
  try {
    const [catalogo, altas, stats, ventas, citas, lugares, solicitudes] = await Promise.all(['catalogo_empleado', 'mis_altas', 'mis_estadisticas', 'mis_ventas', 'mis_citas', 'mis_lugares', 'mis_solicitudes'].map(f => empRpc(f)));
    Object.assign(EMP, { catalogo: catalogo || [], altas: altas || [], stats: stats || null, ventas: ventas || [], citas: citas || [], lugares: lugares || [], solicitudes: solicitudes || [], error: '', ult: Date.now() });
  } catch (e) {
    if (esNoAutorizado(e) && !esErrorRed(e)) { toast('Tu acceso ya no está activo. Habla con el dueño.', true); EMP.cargando = false; await empSalir(); return; }
    EMP.error = esErrorRed(e) ? 'Sin conexión. Lo que ves puede no estar al día.' : 'No se pudo cargar: ' + msgError(e);
  } finally { EMP.cargando = false; }
  if (ESTADO_APP === 'empleado') render();
}
async function empAccion(fn, args, okMsg) {
  if (navigator.onLine === false) { toast('Sin conexión: no se guardó. Intenta de nuevo con internet.', true); return null; }
  try { const r = await empRpc(fn, args); if (okMsg) toast(okMsg); await empCargar(); return r === null || r === undefined ? true : r; }
  catch (e) { toast(esErrorRed(e) ? 'Sin conexión: no se guardó.' : (e.message || 'No se pudo guardar.'), true); return null; }
}
async function empSalir() {
  EMP.info = null; EMP.stats = null; ['equipo', 'catalogo', 'altas', 'ventas', 'citas', 'lugares', 'solicitudes'].forEach(k => { EMP[k] = []; });
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  await cerrarSesion(true);
}
function empIr(tab, sub) { EMP.tab = tab; EMP.sub = sub || ''; empRender(); window.scrollTo(0, 0); }

/* ---------- interfaz ---------- */
render = (orig => function () {
  if ((ESTADO_APP === 'empleado' && AUTH) || ESTADO_APP === 'empleadoClave') { const l = $('#lockscreen'); if (l) l.remove(); document.body.classList.remove('bloqueado'); empRender(); return; }
  const app = document.getElementById('empApp'); if (app) app.remove();
  document.body.classList.remove('emp-modo');
  orig();
})(render);

function empRender() {
  let app = document.getElementById('empApp');
  if (!app) { app = document.createElement('div'); app.id = 'empApp'; document.body.appendChild(app); }
  document.body.classList.add('emp-modo');
  const logo = `<span class="emp-logo">MOBSTAR</span>`;
  if (ESTADO_APP === 'empleadoClave') { empPantallaClave(app, logo); return; }
  const T = [['inicio', 'Inicio', 'chart'], ['catalogo', 'Catálogo', 'box'], ['cobrar', 'Cobrar', 'cash'], ['citas', 'Citas', 'calendar'], ['juego', 'Juego', 'chart']];
  const activo = k => EMP.tab === k || (k === 'catalogo' && ['agregar', 'pedir'].includes(EMP.tab));
  app.innerHTML = `<header class="emp-top">${logo}<div class="emp-who"><span>${esc((EMP.info && EMP.info.nombre) || 'Empleado')}</span><button class="emp-link" id="empSalir">Salir</button></div></header>
    <main class="emp-main" id="empMain">${EMP.error ? `<div class="emp-aviso">${esc(EMP.error)}</div>` : ''}${EMP.ult ? '' : '<p class="emp-vacio">Cargando…</p>'}<div id="empVista"></div></main>
    <nav class="emp-tabs" role="tablist">${T.map(([k, n, i]) => `<button role="tab" data-t="${k}" class="${activo(k) ? 'on' : ''}" aria-selected="${activo(k)}">${ic(i)}<span>${n}</span></button>`).join('')}</nav>`;
  $('#empSalir', app).onclick = empSalir;
  $$('[data-t]', app).forEach(b => b.onclick = () => empIr(b.dataset.t));
  if (!EMP.ult) return;
  const v = $('#empVista', app);
  ({ inicio: empInicio, catalogo: empCatalogo, agregar: empAgregar, pedir: empPedir, cobrar: empCobrarTab, citas: empCitas, juego: empJuego }[EMP.tab] || empInicio)(v);
}


function empJuego(v) {
  document.body.classList.add('neon-juego-shell');
  v.innerHTML = '<div style="margin:-10px -10px 0"><iframe src="juego/?modo=mario" title="Juego Mobstar" style="width:100%;height:calc(100dvh - 122px);min-height:580px;border:0;display:block;background:#07050F"></iframe></div>';
}

function empPantallaClave(app, logo) {
  app.innerHTML = `<main class="emp-main emp-clave">${logo}<h1>${EMP.info ? 'Crea tu contraseña' : 'Enlace no válido'}</h1>
    ${EMP.info ? `<p class="emp-sub">Hola${EMP.info.nombre ? ', ' + esc(EMP.info.nombre.split(' ')[0]) : ''}. Elige una contraseña de al menos 12 caracteres. Solo tú la conoces.</p>
    <form id="empClaveF" autocomplete="off" novalidate><label class="emp-l">Contraseña nueva</label><input type="password" id="empC1" autocomplete="new-password" minlength="12" required>
    <label class="emp-l">Repite la contraseña</label><input type="password" id="empC2" autocomplete="new-password" minlength="12" required>
    <p class="emp-err" id="empClaveMsg" role="alert">${esc(EMP.error)}</p><button class="emp-btn" type="submit">Guardar y entrar</button></form>`
    : `<p class="emp-err" role="alert">${esc(EMP.error)}</p><button class="emp-btn" id="empVolver">Ir a entrar</button>`}</main>`;
  const f = $('#empClaveF', app);
  if (f) f.onsubmit = async ev => {
    ev.preventDefault();
    const a = $('#empC1', app).value, b = $('#empC2', app).value, m = $('#empClaveMsg', app);
    if (a.length < 12) { m.textContent = 'Usa al menos 12 caracteres.'; return; }
    if (a !== b) { m.textContent = 'Las contraseñas no coinciden.'; return; }
    try { const d = await sbOk(SB.auth.updateUser({ password: a })); $('#empC1', app).value = $('#empC2', app).value = ''; if (d && d.user) { /* contraseña lista */ } ESTADO_APP = 'empleado'; EMP.error = ''; render(); await empCargar(true); toast('Listo, ya puedes trabajar'); }
    catch (e) { m.textContent = esErrorRed(e) ? 'Sin conexión.' : (e.message || 'No se pudo guardar la contraseña.'); }
  };
  const vb = $('#empVolver', app); if (vb) vb.onclick = () => { ESTADO_APP = 'listo'; EMP.error = ''; render(); };
}


/* ----- Inicio: accesos rápidos + estadísticas propias ----- */
function empStatCard(titulo, sub, s) {
  s = s || {};
  return `<div class="sb-card emp-stat"><h3>${titulo} <small>${esc(sub)}</small></h3>
    <div class="sb-kpis">
      <div><small>Equipos vendidos</small><b data-k="n">${Number(s.equipos) || 0}</b><span>${(Number(s.equipos) || 0) === 1 ? 'equipo' : 'equipos'}</span></div>
      <div><small>Monto vendido</small><b data-k="monto">${empMx(s.monto)}</b><span>a precio de venta</span></div>
      <div class="ok"><small>Confirmadas</small><b data-k="conf">${Number(s.confirmadas) || 0}</b><span>aceptadas por el dueño</span></div>
      <div class="${Number(s.por_confirmar) ? 'warn' : ''}"><small>Por confirmar</small><b data-k="pend">${Number(s.por_confirmar) || 0}</b><span>esperando al dueño</span></div>
    </div></div>`;
}
function empInicio(v) {
  const st = EMP.stats || {}, nombre = (EMP.info && EMP.info.nombre || '').split(' ')[0];
  const ahora = Date.now();
  const prox = EMP.citas.filter(c => c.estado === 'programada' && new Date(c.fecha_hora).getTime() >= ahora - 3600000).slice(0, 3);
  const pendAltas = EMP.altas.filter(a => a.estado === 'pendiente').length;
  const sem = st.semana_desde ? `desde el ${empDia(st.semana_desde)}` : '', mes = st.mes_desde ? new Date(st.mes_desde + 'T12:00:00').toLocaleDateString('es-MX', { month: 'long' }) : '';
  v.innerHTML = `<div class="sb-home emp-home">
    <div class="sb-hola"><h2>Hola${nombre ? ', ' + esc(nombre) : ''}</h2><p>¿Qué quieres hacer?</p></div>
    <div class="sb-big emp-big">
      <button class="sb-btn sb-cobrar" id="ehCobrar">${ic('cash')}<b>Cobrar</b><span>Registra una venta y cómo te pagaron</span></button>
      <button class="sb-btn" id="ehAgregar">${ic('plus')}<b>Agregar equipo</b><span>Da de alta un equipo con sus detalles</span></button>
      <button class="sb-btn" id="ehCatalogo">${ic('box')}<b>Ver catálogo</b><span>Todo lo disponible de entrega inmediata</span></button>
      <button class="sb-btn" id="ehCita">${ic('calendar')}<b>Nueva cita</b><span>Agenda en la tienda o en una plaza</span></button>
    </div>
    <h3 class="emp-sec">Cómo vas <small>solo tus ventas</small></h3>
    ${empStatCard('Esta semana', sem, st.semana)}
    ${empStatCard('Este mes', mes, st.mes)}
    <div class="sb-card"><h3>Ventas recientes</h3>
      ${EMP.ventas.length ? `<div class="sb-list">${EMP.ventas.slice(0, 8).map(x => { const [t, c] = EMP_EST_VENTA[x.estado] || [x.estado, 'muted']; return `<div class="sb-row emp-row"><span><b>${esc(x.equipo_nombre)}</b><small>${esc(x.cliente)} · ${esc(empCanalTxt(x.canal))} · ${empFechaCorta(x.creado)}</small></span><span class="r"><b>${empMx(x.precio_venta)}</b>${empTag(t, c)}${x.estado === 'por_confirmar' ? `<button class="emp-link" data-anular="${esc(x.id)}">Anular</button>` : ''}</span></div>`; }).join('')}</div>` : `<p class="sb-vacio">Aún no tienes ventas. Toca <b>Cobrar</b> para registrar la primera.</p>`}</div>
    <div class="sb-card"><h3>Próximas citas <small>${prox.length ? '' : ''}</small></h3>
      ${prox.length ? `<div class="sb-list">${prox.map(c => `<div class="sb-row emp-row"><span><b>${esc(c.cliente)}</b><small>${esc(empFecha(c.fecha_hora))} · ${esc(c.lugar)}</small></span><span class="r"><small>${esc(c.modelo_interes)}</small></span></div>`).join('')}</div>` : '<p class="sb-vacio">No tienes citas próximas.</p>'}
      <button class="btn sec sb-masbtn" id="ehCitas" style="margin-top:10px">${ic('calendar')} Ver mis citas</button></div>
    ${pendAltas ? `<div class="emp-aviso">${pendAltas} ${pendAltas === 1 ? 'equipo que agregaste espera' : 'equipos que agregaste esperan'} que el dueño lo pase a inventario.</div>` : ''}
    <button class="btn sec sb-masbtn" id="ehPedir">${ic('inbox')} Pedir un equipo al dueño</button>
  </div>`;
  $('#ehCobrar', v).onclick = () => empIr('cobrar');
  $('#ehAgregar', v).onclick = () => empIr('agregar');
  $('#ehCatalogo', v).onclick = () => empIr('catalogo');
  $('#ehCita', v).onclick = () => { empIr('citas'); empDlgCita(); };
  $('#ehCitas', v).onclick = () => empIr('citas');
  $('#ehPedir', v).onclick = () => empIr('pedir');
  $$('[data-anular]', v).forEach(b => b.onclick = async () => { if (!(await confirmar('El equipo vuelve a quedar disponible y el dueño ya no verá esta venta.', { ok: 'Anular venta', danger: true, titulo: '¿Anular esta venta?' }))) return; await empAccion('venta_anular', { p_id: b.dataset.anular }, 'Venta anulada'); });
}

/* ----- Catálogo ----- */
function empCatalogo(v) {
  const f = EMP.filtro, q = empNorm(f.q);
  const lista = EMP.catalogo.filter(c => (!q || empNorm([c.nombre, c.modelo, c.capacidad, c.color, c.compania, c.serie_fin].join(' ')).includes(q)) && (!f.cond || c.condicion === f.cond));
  const conds = [...new Set(EMP.catalogo.map(c => c.condicion).filter(Boolean))];
  const card = c => `<article class="emp-card emp-prod">
    <div class="emp-prod-f">${empFotoMini(c, 'emp-foto-cat')}</div>
    <div class="emp-prod-b"><div class="emp-card-t"><b>${esc(c.nombre || c.modelo)}</b>${c.asignado_a_mi ? empTag('Asignado a ti', 'info') : ''}${c.en_venta ? empTag('Venta por confirmar', 'warn') : ''}${c.asignado_otro ? empTag('Asignado a otra persona', 'muted') : ''}</div>
      <p class="emp-meta">${[c.capacidad, c.color, c.condicion, c.compania ? 'Compañía: ' + c.compania.trim() : '', c.bateria !== null && c.bateria !== undefined ? 'Batería ' + c.bateria + '%' : '', c.serie_fin ? 'IMEI …' + c.serie_fin : ''].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="emp-card-f"><span class="emp-precio">${empMx(c.precio_publico)}<small>precio base · tú pones el precio de venta</small></span>
      <div class="emp-acts"><button class="emp-btn sec" data-det="${esc(c.unidad_id)}">Detalles</button><button class="emp-btn" data-cob="${esc(c.unidad_id)}" ${empVendible(c) ? '' : 'disabled'}>${ic('cash')} Cobrar</button></div></div></div></article>`;
  v.innerHTML = `<div class="sb-home emp-home">
    <div class="emp-head"><h2 class="emp-h">Catálogo</h2><button class="emp-btn" id="ctAgregar">${ic('plus')} Agregar equipo</button></div>
    <p class="emp-sub">${EMP.catalogo.length} ${EMP.catalogo.length === 1 ? 'equipo disponible' : 'equipos disponibles'} en inventario.</p>
    <div class="emp-filtros"><input type="search" id="ctQ" placeholder="Buscar modelo, color, capacidad…" value="${esc(f.q)}">
      <select id="ctCond"><option value="">Todos los estados</option>${conds.map(c => `<option ${c === f.cond ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
    ${lista.length ? `<div class="emp-grid">${lista.map(card).join('')}</div>` : '<p class="emp-vacio">No hay equipos que coincidan.</p>'}
    ${EMP.altas.length ? `<div class="sb-card"><h3>Equipos que agregaste</h3><div class="sb-list">${EMP.altas.slice(0, 20).map(a => { const [t, k] = EMP_EST_ALTA[a.estado] || [a.estado, 'muted']; return `<div class="sb-row emp-row"><span><b>${esc(a.modelo)} ${esc(a.capacidad)} ${esc(a.color)}</b><small>…${esc(a.serie_fin)} · ${empFechaCorta(a.creado)}${a.estado === 'rechazada' && a.motivo ? ' · ' + esc(a.motivo) : ''}</small></span><span class="r"><b>${empMx(a.precio_publico)}</b>${empTag(t, k)}${a.estado === 'pendiente' ? `<button class="emp-link" data-calta="${esc(a.id)}">Cancelar</button>` : ''}</span></div>`; }).join('')}</div></div>` : ''}
    <button class="btn sec sb-masbtn" id="ctPedir">${ic('inbox')} ¿Un cliente pide algo que no está? Pedir equipo al dueño</button>
  </div>`;
  $('#ctAgregar', v).onclick = () => empIr('agregar');
  $('#ctPedir', v).onclick = () => empIr('pedir');
  $('#ctQ', v).oninput = e => { EMP.filtro.q = e.target.value; const pos = e.target.selectionStart; empCatalogo(v); const i = $('#ctQ', v); i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { /* */ } };
  $('#ctCond', v).onchange = e => { EMP.filtro.cond = e.target.value; empCatalogo(v); };
  $$('[data-det]', v).forEach(b => b.onclick = () => empDlgDetalle(EMP.catalogo.find(c => c.unidad_id === b.dataset.det)));
  $$('[data-cob]', v).forEach(b => b.onclick = () => empCobrar(b.dataset.cob));
  $$('[data-calta]', v).forEach(b => b.onclick = async () => { if (await confirmar('El dueño ya no lo verá.', { ok: 'Cancelar equipo', danger: true, titulo: '¿Cancelar este equipo agregado?' })) await empAccion('alta_cancelar', { p_id: b.dataset.calta }, 'Equipo cancelado'); });
}
function empDlgDetalle(c) {
  if (!c) return;
  const filas = [['Modelo', c.modelo], ['Capacidad', c.capacidad], ['Color', c.color], ['Estado', c.condicion], ['Compañía', (c.compania || '').trim()], ['Batería', c.bateria !== null && c.bateria !== undefined ? c.bateria + ' %' : ''],
    ['IMEI (últimos 4)', c.serie_fin ? '…' + c.serie_fin : ''], ['Garantía', c.garantia_dias ? c.garantia_dias + ' días' : ''], ['Precio base (referencia)', empMx(c.precio_publico)]].filter(x => x[1]);
  const d = modal({ title: `${ic('phone')} ${esc(c.nombre || c.modelo)}`, cls: 'narrow emp-dlg', body: `${empFotoOk(c.foto) ? `<img class="emp-foto-g" src="${esc(c.foto)}" alt="">` : ''}
    <dl class="kv">${filas.map(([k, val]) => `<dt>${esc(k)}</dt><dd>${esc(val)}</dd>`).join('')}</dl>${c.descripcion ? `<p class="emp-desc" style="margin-top:10px">${esc(c.descripcion)}</p>` : ''}`,
    foot: `<button class="btn sec" data-c>Cerrar</button>${empVendible(c) ? `<button class="emp-btn" id="dtCob">${ic('cash')} Cobrar</button>` : ''}` });
  $('[data-c]', d).onclick = () => d.close();
  const b = $('#dtCob', d); if (b) b.onclick = () => { d.close(); empCobrar(c.unidad_id); };
}

/* ----- Agregar equipo ----- */
function empAgregar(v) {
  v.innerHTML = `<div class="sb-home emp-home">
    <button class="emp-link emp-volver" id="agVolver">${ic('back', 'sm')} Catálogo</button>
    <h2 class="emp-h">Agregar equipo</h2>
    <p class="emp-sub">Captura los detalles del equipo. <b>El costo y el proveedor los pone el dueño después.</b> El equipo queda esperando a que el dueño lo pase a inventario.</p>
    <form id="agForm" class="emp-form" autocomplete="off" novalidate>
      <label class="emp-l">Tipo</label><select id="agCat"><option value="celulares">Celular (iPhone)</option><option value="relojes">Reloj (Apple Watch)</option></select>
      <label class="emp-l">Modelo <span class="req">*</span></label><input type="text" id="agMod" maxlength="80" placeholder="Ej. iPhone 15 Pro">
      <div class="emp-2"><div><label class="emp-l">Capacidad</label><select id="agGB"><option value="">Sin especificar</option>${['64 GB', '128 GB', '256 GB', '512 GB', '1 TB', '2 TB'].map(g => `<option>${g}</option>`).join('')}</select></div>
      <div><label class="emp-l">Color</label><input type="text" id="agCol" maxlength="40" placeholder="Ej. Titanio natural"></div></div>
      <div class="emp-2"><div><label class="emp-l">Compañía</label><select id="agCia"><option value="">Sin especificar</option><option>Libre</option><option>AT&amp;T</option><option>Telcel</option><option>Movistar</option><option>Otra</option></select></div>
      <div><label class="emp-l">Batería (%)</label><input type="number" id="agBat" inputmode="numeric" min="1" max="100" placeholder="Ej. 92"></div></div>
      <div class="emp-2"><div><label class="emp-l">Estado</label><select id="agCond"><option>Seminuevo</option><option>Nuevo sellado</option><option>Nuevo abierto</option><option>Reacondicionado</option></select></div>
      <div><label class="emp-l">Precio público ($) <span class="req">*</span></label><input type="number" id="agPre" inputmode="decimal" min="1" step="1" placeholder="Ej. 12500"></div></div>
      <label class="emp-l">IMEI / número de serie <span class="req">*</span></label><input type="text" id="agImei" maxlength="20" placeholder="Los 15 dígitos, o al menos los últimos 4">
      <label class="emp-l">Detalles</label><input type="text" id="agDet" maxlength="500" placeholder="Ej. grado estético, incluye caja, accesorios…">
      <label class="emp-l">Notas para el dueño</label><input type="text" id="agNota" maxlength="500" placeholder="Opcional">
      <label class="emp-l">Foto <small>(opcional)</small></label>
      <div class="emp-foto-in"><span id="agPrev" class="emp-nofoto">${ic('image')}</span><label class="emp-btn sec">${ic('camera')} Tomar o elegir foto<input type="file" id="agFoto" accept="image/*" hidden></label><button type="button" class="emp-link hidden" id="agFotoX">Quitar</button></div>
      <p class="emp-err" id="agMsg" role="alert"></p><button class="emp-btn" type="submit">${ic('save')} Guardar equipo</button></form></div>`;
  let foto = '';
  $('#agVolver', v).onclick = () => empIr('catalogo');
  $('#agFoto', v).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { foto = await comprimirFoto(f); $('#agPrev', v).outerHTML = `<img id="agPrev" class="emp-prev" src="${foto}" alt="Foto">`; $('#agFotoX', v).classList.remove('hidden'); } catch (er) { toast('No se pudo leer la foto.', true); } };
  $('#agFotoX', v).onclick = () => { foto = ''; const p = $('#agPrev', v); p.outerHTML = `<span id="agPrev" class="emp-nofoto">${ic('image')}</span>`; $('#agFotoX', v).classList.add('hidden'); };
  $('#agForm', v).onsubmit = async ev => {
    ev.preventDefault();
    const m = $('#agMsg', v), g = s => $(s, v).value.trim();
    const bat = g('#agBat'), pre = Number(g('#agPre')), imei = g('#agImei').replace(/\s/g, '');
    const err = g('#agMod').length < 2 ? 'Escribe el modelo.' : !(pre > 0) ? 'Escribe el precio público.' : !/^[0-9A-Za-z-]{4,20}$/.test(imei) ? 'Escribe el IMEI o número de serie (mínimo 4 caracteres).' : (bat && !(Number(bat) >= 1 && Number(bat) <= 100)) ? 'La batería va de 1 a 100.' : '';
    if (err) { m.textContent = err; return; }
    const b = $('#agForm button[type=submit]', v); b.disabled = true;
    const r = await empAccion('equipo_agregar', { p_modelo: g('#agMod'), p_capacidad: g('#agGB'), p_color: g('#agCol'), p_compania: g('#agCia'), p_bateria: bat ? Number(bat) : null, p_condicion: g('#agCond'),
      p_precio: pre, p_imei: imei, p_detalles: g('#agDet'), p_notas: g('#agNota'), p_categoria: g('#agCat'), p_foto: foto || null }, 'Equipo guardado. El dueño lo revisará.');
    if (r) empIr('catalogo'); else b.disabled = false;
  };
}

/* ----- Cobrar: asistente de 3 pasos, igual que el panel básico del dueño ----- */
function empCobrarTab(v) {
  const disp = EMP.catalogo.filter(empVendible);
  v.innerHTML = `<div class="sb-home emp-home"><h2 class="emp-h">Cobrar</h2><p class="emp-sub">Elige el equipo que vendiste. El precio base es solo referencia: tú escribes el precio al que lo vendiste. Tu venta queda <b>por confirmar</b> hasta que el dueño la acepte.</p>
    ${disp.length ? `<div class="sb-card"><h3>Equipos disponibles <small>${disp.length}</small></h3><div class="sb-list">${disp.map(c => `<button class="sb-row emp-con-foto" data-cob="${esc(c.unidad_id)}">${empFotoMini(c, 'emp-foto-cob')}<span><b>${esc(c.nombre || c.modelo)}</b><small>${empDet(c)}${c.asignado_a_mi ? ' · Asignado a ti' : ''}</small></span><span class="r"><b>${empMx(c.precio_publico)}</b><small>base · Cobrar ›</small></span></button>`).join('')}</div></div>` : '<p class="emp-vacio">No hay equipos disponibles para cobrar.</p>'}
    <div class="sb-card"><h3>Mis ventas</h3>${EMP.ventas.length ? `<div class="sb-list">${EMP.ventas.slice(0, 15).map(x => { const [t, c] = EMP_EST_VENTA[x.estado] || [x.estado, 'muted']; return `<div class="sb-row emp-row"><span><b>${esc(x.equipo_nombre)}</b><small>${esc(x.cliente)} · ${esc(empCanalTxt(x.canal))} · ${esc(empPagoTxt(x))} · ${empFechaCorta(x.creado)}</small>${x.estado === 'rechazada' && x.motivo ? `<small class="emp-bad">Motivo: ${esc(x.motivo)}</small>` : ''}</span><span class="r"><b>${empMx(x.precio_venta)}</b>${empTag(t, c)}${x.estado === 'por_confirmar' ? `<button class="emp-link" data-anular="${esc(x.id)}">Anular</button>` : ''}</span></div>`; }).join('')}</div>` : '<p class="sb-vacio">Todavía no has registrado ventas.</p>'}</div></div>`;
  $$('[data-cob]', v).forEach(b => b.onclick = () => empCobrar(b.dataset.cob));
  $$('[data-anular]', v).forEach(b => b.onclick = async () => { if (!(await confirmar('El equipo vuelve a quedar disponible y el dueño ya no verá esta venta.', { ok: 'Anular venta', danger: true, titulo: '¿Anular esta venta?' }))) return; await empAccion('venta_anular', { p_id: b.dataset.anular }, 'Venta anulada'); });
}
function empCobrar(unidadId) {
  const w = { paso: unidadId ? 2 : 1, unidad: unidadId || '', q: '', precio: null, canal: '', pago: '', meses: 0, monto: null, ref: '', cli: '', tel: '', nota: '' };
  const d = modal({ title: `${ic('cash')} Cobrar`, body: '<div id="ew" class="wz emp-wz"></div>', cls: 'wiz emp-dlg', onClose: () => render() });
  d.id = 'dlgCobrarEmp';
  const wz = $('#ew', d);
  const eq = () => EMP.catalogo.find(c => c.unidad_id === w.unidad);
  const barra = () => `<div class="wz-steps">${['¿Qué vendiste?', '¿Quién compra?', '¿Cómo pagó?'].map((t, k) => `<span class="${w.paso === k + 1 ? 'on' : w.paso > k + 1 ? 'ok' : ''}"><i>${k + 1}</i>${t}</span>`).join('')}</div>`;
  const resumenEq = () => { const c = eq(); return c ? `<div class="emp-resumen emp-resumen-foto">${empFotoMini(c, 'emp-foto-res')}<div><b>${esc(c.nombre || c.modelo)}</b><small>${empDet(c)}</small><span>${empMx(c.precio_publico)} <small>precio base (referencia)</small></span></div></div>` : ''; };
  const paso1 = () => {
    const q = empNorm(w.q), l = EMP.catalogo.filter(empVendible).filter(c => !q || empNorm([c.nombre, c.capacidad, c.color, c.compania, c.serie_fin].join(' ')).includes(q));
    wz.innerHTML = `${barra()}<h4 class="wz-q">¿Qué vendiste?</h4><input type="search" id="ewQ" placeholder="Buscar equipo…" value="${esc(w.q)}">
      <div class="sb-list emp-pick">${l.map(c => `<button type="button" class="sb-row emp-con-foto ${c.unidad_id === w.unidad ? 'on' : ''}" data-u="${esc(c.unidad_id)}">${empFotoMini(c, 'emp-foto-cob')}<span><b>${esc(c.nombre || c.modelo)}</b><small>${empDet(c)}</small></span><span class="r"><b>${empMx(c.precio_publico)}</b><small>base</small></span></button>`).join('') || '<p class="sb-vacio">No hay equipos disponibles.</p>'}</div>`;
    $('#ewQ', wz).oninput = e => { w.q = e.target.value; const pos = e.target.selectionStart; paso1(); const i = $('#ewQ', wz); i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { /* */ } };
    $$('[data-u]', wz).forEach(b => b.onclick = () => { w.unidad = b.dataset.u; w.precio = null; w.monto = null; w.paso = 2; draw(); });
  };
  const paso2 = () => {
    wz.innerHTML = `${barra()}${resumenEq()}<h4 class="wz-q">¿Quién compra?</h4>
      <label class="emp-l">Nombre del cliente <span class="req">*</span></label><input type="text" id="ewCli" maxlength="120" autocomplete="off" value="${esc(w.cli)}">
      <label class="emp-l">Teléfono <small>(10 dígitos, opcional)</small></label><input type="tel" id="ewTel" inputmode="numeric" maxlength="10" autocomplete="off" value="${esc(w.tel)}">
      <label class="emp-l">¿Cómo se vendió? <span class="req">*</span></label><select id="ewCanal"><option value="">Elige…</option>${EMP_CANALES.map(([k, n]) => `<option value="${k}" ${k === w.canal ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <label class="emp-l">Nota <small>(opcional)</small></label><input type="text" id="ewNota" maxlength="300" placeholder="Ej. entregado en plaza, dejó anticipo…" value="${esc(w.nota)}">
      <p class="emp-err" id="ewMsg" role="alert"></p>
      <div class="wz-nav"><button class="btn sec" id="ewAtras">Atrás</button><button class="emp-btn" id="ewSig">Siguiente</button></div>`;
    $('#ewAtras', wz).onclick = () => { leer2(); w.paso = 1; draw(); };
    $('#ewSig', wz).onclick = () => {
      leer2(); const m = $('#ewMsg', wz);
      if (!w.cli) { m.textContent = 'Escribe el nombre de quien compra.'; return; }
      if (w.tel && !/^\d{10}$/.test(w.tel)) { m.textContent = 'El teléfono debe tener 10 dígitos.'; return; }
      if (!w.canal) { m.textContent = 'Elige cómo se vendió.'; return; }
      w.paso = 3; draw();
    };
  };
  const leer2 = () => { w.cli = $('#ewCli', wz).value.trim(); w.tel = $('#ewTel', wz).value.trim(); w.canal = $('#ewCanal', wz).value; w.nota = $('#ewNota', wz).value.trim(); };
  const paso3 = () => {
    const c = eq(), pub = Number(c.precio_publico) || 0; if (w.precio === null) w.precio = ''; if (w.monto === null) w.monto = w.precio;
    wz.innerHTML = `${barra()}${resumenEq()}<h4 class="wz-q">¿Cómo pagó?</h4>
      <label class="emp-l">Precio al que lo vendiste</label><input type="number" inputmode="decimal" id="ewPrecio" min="${pub}" step="1" placeholder="Escribe el precio al que lo vendiste" value="${w.precio === '' ? '' : w.precio}">
      <p class="emp-hint">Precio base de referencia: ${empMx(pub)}. Escribe el precio final al que lo vendiste; no puede ser menor al base.</p>
      <label class="emp-l">Forma de pago</label><div class="emp-pagos" id="ewPagos">${EMP_PAGOS.map(([k, n]) => `<label class="emp-chip"><input type="radio" name="ewPago" value="${k}" ${k === w.pago ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div>
      <div id="ewMesesBox" class="${w.pago === 'tarjeta' ? '' : 'hidden'}"><label class="emp-l">¿A cuántos meses?</label><select id="ewMeses"><option value="0" ${!w.meses ? 'selected' : ''}>De contado (sin meses)</option>${[3, 6, 9, 12].map(n => `<option ${w.meses === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <label class="emp-l">¿Cuánto pagó hoy?</label><input type="number" inputmode="decimal" min="0" step="0.01" id="ewMonto" value="${w.monto}">
      <p class="emp-hint">Si pagó menos, queda como anticipo y el dueño verá cuánto falta.</p>
      <label class="emp-l">Referencia <small>(opcional)</small></label><input type="text" id="ewRef" maxlength="80" placeholder="Ej. folio de transferencia o últimos 4 de la tarjeta" value="${esc(w.ref)}">
      <div class="emp-resumen emp-resumen2"><b>Resumen</b><small id="ewRes"></small></div>
      <p class="emp-err" id="ewMsg" role="alert"></p>
      <div class="wz-nav"><button class="btn sec" id="ewAtras">Atrás</button><button class="emp-btn" id="ewOk">${ic('check')} Registrar venta</button></div>`;
    const leer3 = () => { w.precio = $('#ewPrecio', wz).value === '' ? '' : Number($('#ewPrecio', wz).value); w.pago = (wz.querySelector('input[name=ewPago]:checked') || {}).value || ''; w.meses = Number(($('#ewMeses', wz) || {}).value) || 0; w.monto = Number($('#ewMonto', wz).value); w.ref = $('#ewRef', wz).value.trim(); if ($('#ewMonto', wz).value === '' && Number(w.precio) > 0) w.monto = Number(w.precio); };
    const res = () => { leer3(); const pago = EMP_PAGOS.find(p => p[0] === w.pago); $('#ewRes', wz).textContent = `${w.cli} · ${empCanalTxt(w.canal)} · ${pago ? pago[1] + (w.pago === 'tarjeta' && w.meses ? ' a ' + w.meses + ' meses' : '') : 'falta forma de pago'} · precio ${empMx(w.precio)} · pagó hoy ${empMx(w.monto)}${w.monto < w.precio ? ' (anticipo)' : ''}`; };
    $('#ewPrecio', wz).addEventListener('input', () => { const m = $('#ewMonto', wz); if (!m.dataset.tocado) m.value = $('#ewPrecio', wz).value; }); $('#ewMonto', wz).addEventListener('input', ev => { ev.target.dataset.tocado = '1'; }); wz.addEventListener('input', res); wz.addEventListener('change', () => { leer3(); $('#ewMesesBox', wz).classList.toggle('hidden', w.pago !== 'tarjeta'); res(); });
    res();
    $('#ewAtras', wz).onclick = () => { leer3(); w.paso = 2; draw(); };
    $('#ewOk', wz).onclick = async () => {
      leer3(); const m = $('#ewMsg', wz);
      const err = !(Number(w.precio) > 0) ? 'Escribe el precio al que lo vendiste.' : w.precio < pub ? `El precio no puede ser menor a ${empMx(pub)}.` : !w.pago ? 'Elige cómo pagó el cliente.' : (w.monto < 0 || w.monto > w.precio) ? 'Lo que pagó hoy debe estar entre 0 y el precio.' : '';
      if (err) { m.textContent = err; return; }
      let metodo = w.pago, meses = null; if (w.pago === 'tarjeta') { metodo = w.meses > 0 ? 'msi_mp_point' : 'terminal'; meses = w.meses > 0 ? w.meses : null; }
      const b = $('#ewOk', wz); b.disabled = true;
      const r = await empAccion('registrar_venta', { p_unidad_id: w.unidad, p_canal: w.canal, p_metodo: metodo, p_meses: meses, p_precio: w.precio, p_cliente: w.cli, p_telefono: w.tel, p_nota: w.nota, p_monto_cobrado: w.monto, p_referencia: w.ref }, 'Venta enviada al dueño para confirmar');
      if (r) { w.paso = 4; draw(); } else { b.disabled = false; m.textContent = 'No se pudo registrar. Revisa los datos e intenta otra vez.'; }
    };
  };
  const fin = () => {
    const c = eq();
    wz.innerHTML = `<div class="wz-fin" id="ewFin"><div class="wz-fin-ic ok">${ic('checkc')}</div><h4>Venta registrada</h4>
      <p class="wz-folio"><b>${esc(c ? c.nombre : '')}</b> · ${esc(w.cli)}</p>
      <dl class="wz-kv"><dt>Precio</dt><dd>${empMx(w.precio)}</dd><dt>Pagó hoy</dt><dd>${empMx(w.monto)}</dd><dt>Estado</dt><dd>Por confirmar por el dueño</dd></dl>
      <div class="wz-nav"><button class="btn sec" id="ewOtra">${ic('plus')} Cobrar otra venta</button><button class="emp-btn" id="ewIni">Ir al inicio</button></div></div>`;
    $('#ewOtra', wz).onclick = () => { d.close(); empCobrar(); };
    $('#ewIni', wz).onclick = () => { d.close(); empIr('inicio'); };
  };
  const draw = () => { if (w.paso === 1) paso1(); else if (w.paso === 2) paso2(); else if (w.paso === 3) paso3(); else fin(); };
  draw();
}
/* ----- Mis citas ----- */
function empLugarOpts(sel) {
  const t = EMP.lugares.filter(l => l.tipo === 'tienda'), p = EMP.lugares.filter(l => l.tipo === 'plaza');
  const op = l => `<option value="${esc(l.id)}" ${l.id === sel ? 'selected' : ''}>${esc(l.nombre)}</option>`;
  return `<option value="">Elige el lugar…</option>${t.length ? `<optgroup label="Tienda">${t.map(op).join('')}</optgroup>` : ''}${p.length ? `<optgroup label="Plazas comerciales">${p.map(op).join('')}</optgroup>` : ''}`;
}
const empLocalInput = d => { const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return x.toISOString().slice(0, 16); };
function empCitas(v) {
  const ahora = Date.now(), cs = EMP.citas.slice();
  const prox = cs.filter(c => c.estado === 'programada' && new Date(c.fecha_hora).getTime() >= ahora - 3600000), resto = cs.filter(c => !prox.includes(c)).reverse();
  const card = c => { const [t, k] = EMP_EST_CITA[c.estado] || [c.estado, 'muted']; return `<article class="emp-card"><div class="emp-card-t"><b>${esc(c.cliente)}</b>${empTag(t, k)}</div>
    <p class="emp-meta">${ic('clock', 'sm')} ${esc(empFecha(c.fecha_hora))}<br>${ic('store', 'sm')} ${esc(c.lugar)}<br>${ic('phone', 'sm')} Interesado en: ${esc(c.modelo_interes)} · <a href="tel:${esc(c.telefono)}">${esc(c.telefono)}</a></p>${c.nota ? `<p class="emp-desc">${esc(c.nota)}</p>` : ''}
    ${c.estado === 'programada' ? `<div class="emp-acts"><button class="emp-btn sec" data-re="${esc(c.id)}">Reprogramar</button><button class="emp-btn sec" data-es="realizada" data-id="${esc(c.id)}">Ya se hizo</button><button class="emp-btn sec" data-es="no_asistio" data-id="${esc(c.id)}">No llegó</button><button class="emp-btn sec danger" data-es="cancelada" data-id="${esc(c.id)}">Cancelar</button></div>` : ''}</article>`; };
  const vista = EMP.citaVista;
  v.innerHTML = `<div class="emp-head"><h2 class="emp-h">Mis citas</h2><button class="emp-btn" id="cNueva">${ic('plus')} Nueva cita</button></div>
    <p class="emp-sub">Las citas y entregas se hacen <b>solo en plazas comerciales o en la tienda</b>. Solo ves tus propias citas.</p>
    ${EMP.lugares.some(l => l.tipo === 'plaza') ? '' : '<div class="emp-aviso">El dueño todavía no registra plazas comerciales: por ahora solo puedes citar en la tienda.</div>'}
    <div class="emp-seg" role="tablist"><button data-cv="proximas" class="${vista === 'proximas' ? 'on' : ''}">Próximas (${prox.length})</button><button data-cv="pasadas" class="${vista === 'pasadas' ? 'on' : ''}">Pasadas (${resto.length})</button></div>
    ${vista === 'proximas' ? (prox.length ? `<div class="emp-grid">${prox.map(card).join('')}</div>` : '<p class="emp-vacio">No tienes citas próximas.</p>') : (resto.length ? `<div class="emp-grid">${resto.slice(0, 40).map(card).join('')}</div>` : '<p class="emp-vacio">No tienes citas pasadas.</p>')}`;
  $$('[data-cv]', v).forEach(b => b.onclick = () => { EMP.citaVista = b.dataset.cv; empCitas(v); });
  $('#cNueva', v).onclick = () => empDlgCita();
  $$('[data-re]', v).forEach(b => b.onclick = () => empDlgCita(EMP.citas.find(c => c.id === b.dataset.re)));
  $$('[data-es]', v).forEach(b => b.onclick = async () => {
    if (b.dataset.es === 'cancelada' && !(await confirmar('Se marcará como cancelada.', { ok: 'Cancelar cita', danger: true, titulo: '¿Cancelar esta cita?' }))) return;
    await empAccion('cita_actualizar', { p_id: b.dataset.id, p_estado: b.dataset.es }, 'Cita actualizada');
  });
}
function empDlgCita(c) {
  if (!EMP.lugares.length) { toast('No hay lugares disponibles. Avisa al dueño.', true); return; }
  const re = !!c, f0 = c ? new Date(c.fecha_hora) : new Date(Date.now() + 86400000 - ((Date.now() + 86400000) % 900000));
  const d = modal({ title: `${ic('calendar')} ${re ? 'Reprogramar cita' : 'Nueva cita'}`, cls: 'narrow emp-dlg', body: `
    ${re ? `<p class="emp-meta"><b>${esc(c.cliente)}</b> · ${esc(c.modelo_interes)}</p>` : `<label class="emp-l">Cliente</label><input type="text" id="ctCli" maxlength="120" autocomplete="off">
    <label class="emp-l">Teléfono <small>(10 dígitos)</small></label><input type="tel" id="ctTel" inputmode="numeric" maxlength="10" autocomplete="off">
    <label class="emp-l">Modelo de interés</label><input type="text" id="ctMod" maxlength="120" placeholder="Ej. iPhone 15 Pro 256 GB">`}
    <label class="emp-l">Fecha y hora</label><input type="datetime-local" id="ctFecha" value="${empLocalInput(f0)}" min="${empLocalInput(new Date())}">
    <label class="emp-l">Lugar <small>(tienda o plaza comercial)</small></label><select id="ctLugar">${empLugarOpts(c ? c.lugar_id : '')}</select>
    ${re ? '' : '<label class="emp-l">Nota <small>(opcional)</small></label><input type="text" id="ctNota" maxlength="300">'}
    <p class="emp-err" id="ctMsg" role="alert"></p>`, foot: `<button class="btn sec" data-c>Cancelar</button><button class="emp-btn" id="ctOk">${ic('check')} Guardar</button>` });
  $('[data-c]', d).onclick = () => d.close();
  $('#ctOk', d).onclick = async () => {
    const m = $('#ctMsg', d), fh = $('#ctFecha', d).value, lugar = $('#ctLugar', d).value;
    const cli = re ? '' : $('#ctCli', d).value.trim(), tel = re ? '' : $('#ctTel', d).value.trim(), mod = re ? '' : $('#ctMod', d).value.trim();
    const err = !re && !cli ? 'Escribe el nombre del cliente.' : !re && !/^\d{10}$/.test(tel) ? 'El teléfono debe tener 10 dígitos.' : !re && !mod ? 'Escribe el modelo de interés.' : !fh ? 'Elige fecha y hora.' : new Date(fh).getTime() < Date.now() - 300000 ? 'La fecha y hora deben ser futuras.' : !lugar ? 'Elige un lugar: tienda o plaza comercial.' : '';
    if (err) { m.textContent = err; return; }
    const b = $('#ctOk', d); b.disabled = true;
    const iso = new Date(fh).toISOString();
    const r = re ? await empAccion('cita_actualizar', { p_id: c.id, p_fecha_hora: iso, p_lugar_id: lugar }, 'Cita reprogramada')
                 : await empAccion('cita_crear', { p_cliente: cli, p_telefono: tel, p_modelo: mod, p_fecha_hora: iso, p_lugar_id: lugar, p_nota: $('#ctNota', d).value.trim() }, 'Cita agendada');
    if (r) d.close(); else b.disabled = false;
  };
}

/* ----- Pedir equipo ----- */
function empPedir(v) {
  const ss = EMP.solicitudes;
  v.innerHTML = `<button class="emp-link emp-volver" id="spVolver">${ic('back', 'sm')} Catálogo</button><h2 class="emp-h">Pedir equipo al dueño</h2><p class="emp-sub">Si un cliente pide un modelo que no tienes, mándalo aquí. El dueño decide qué unidad darte.</p>
    <form id="spForm" class="emp-form" autocomplete="off"><label class="emp-l">Modelo</label><input type="text" id="spMod" maxlength="120" placeholder="Ej. iPhone 16 Pro" required>
    <div class="emp-2"><div><label class="emp-l">Capacidad</label><select id="spGB"><option value="">Cualquiera</option>${['64 GB', '128 GB', '256 GB', '512 GB', '1 TB'].map(g => `<option>${g}</option>`).join('')}</select></div>
    <div><label class="emp-l">Color</label><input type="text" id="spCol" maxlength="40" placeholder="Cualquiera"></div></div>
    <div class="emp-2"><div><label class="emp-l">Presupuesto del cliente</label><input type="number" id="spPres" inputmode="decimal" min="1" step="1" placeholder="$"></div>
    <div><label class="emp-l">Lo necesita para</label><input type="date" id="spFecha" min="${empLocalInput(new Date()).slice(0, 10)}"></div></div>
    <label class="emp-l">Cliente</label><input type="text" id="spCli" maxlength="120" required>
    <label class="emp-l">Teléfono del cliente <small>(10 dígitos, opcional)</small></label><input type="tel" id="spTel" inputmode="numeric" maxlength="10">
    <label class="emp-l">Nota <small>(opcional)</small></label><input type="text" id="spNota" maxlength="300" placeholder="Batería mínima, libre/AT&T, etc.">
    <p class="emp-err" id="spMsg" role="alert"></p><button class="emp-btn" type="submit">${ic('inbox')} Enviar al dueño</button></form>
    <h3 class="emp-h2">Mis solicitudes</h3>
    ${ss.length ? `<div class="emp-lista">${ss.map(s => { const [t, k] = EMP_EST_SOL[s.estado] || [s.estado, 'muted']; return `<div class="emp-fila"><div><b>${esc(s.modelo)}</b> <small>${[s.capacidad, s.color].filter(Boolean).map(esc).join(' · ')}</small><br><small>${esc(s.cliente)}${s.presupuesto ? ' · ' + empMx(s.presupuesto) : ''}${s.fecha_necesaria ? ' · para ' + empFechaCorta(s.fecha_necesaria + 'T12:00:00') : ''} · pedida ${empFechaCorta(s.creado)}</small>
      ${s.respuesta ? `<br><small class="emp-resp">Dueño: ${esc(s.respuesta)}</small>` : ''}${s.estado === 'asignada' && s.equipo_asignado ? `<br><small class="emp-ok">Se te asignó: ${esc(s.equipo_asignado)} (míralo en Catálogo)</small>` : ''}</div>
      <div class="emp-r">${empTag(t, k)}${['pendiente', 'en_revision'].includes(s.estado) ? `<button class="emp-link" data-can="${esc(s.id)}">Cancelar</button>` : ''}</div></div>`; }).join('')}</div>` : '<p class="emp-vacio">Aún no has pedido equipos.</p>'}`;
  $('#spVolver', v).onclick = () => empIr('catalogo');
  $('#spForm', v).onsubmit = async ev => {
    ev.preventDefault();
    const m = $('#spMsg', v), tel = $('#spTel', v).value.trim(), pres = $('#spPres', v).value;
    if (tel && !/^\d{10}$/.test(tel)) { m.textContent = 'El teléfono debe tener 10 dígitos.'; return; }
    if (pres && !(Number(pres) > 0)) { m.textContent = 'Presupuesto inválido.'; return; }
    const r = await empAccion('solicitud_crear', { p_modelo: $('#spMod', v).value.trim(), p_capacidad: $('#spGB', v).value, p_color: $('#spCol', v).value.trim(), p_presupuesto: pres ? Number(pres) : null,
      p_cliente: $('#spCli', v).value.trim(), p_telefono: tel, p_fecha_necesaria: $('#spFecha', v).value || null, p_nota: $('#spNota', v).value.trim() }, 'Solicitud enviada al dueño');
    if (!r) m.textContent = 'No se pudo enviar. Revisa los datos.';
  };
  $$('[data-can]', v).forEach(b => b.onclick = async () => { if (await confirmar('El dueño ya no la verá.', { ok: 'Cancelar solicitud', danger: true, titulo: '¿Cancelar esta solicitud?' })) await empAccion('solicitud_cancelar', { p_id: b.dataset.can }, 'Solicitud cancelada'); });
}

/* al volver a la app, se actualiza el estado de lo que mandaste */
document.addEventListener('visibilitychange', () => { if (!document.hidden && ESTADO_APP === 'empleado' && Date.now() - EMP.ult > 20000 && !document.querySelector('dialog[open]')) empCargar(); });
/* ==========================================================================
   EQUIPO (solo dueño): empleados, equipos asignados, ventas por confirmar, solicitudes, lugares y citas.
   Todo pasa por funciones del servidor que exigen la cuenta del dueño (equipo_resumen, asignar_unidad, resolver_venta…).
   Si la migración del empleado no está aplicada, el botón no aparece y el panel sigue igual que antes.
   ========================================================================== */
const EQ = { res: null, altas: [], ok: null, ult: 0, cargando: false };
const eqNombreEmp = id => { const e = ((EQ.res || {}).empleados || []).find(x => x.id === id); return e ? e.nombre : 'Empleado'; };
const eqPend = () => EQ.res ? EQ.res.ventas.filter(v => v.estado === 'por_confirmar').length + EQ.res.solicitudes.filter(s => ['pendiente', 'en_revision'].includes(s.estado)).length + (EQ.altas || []).filter(a => a.estado === 'pendiente').length : 0;
async function eqCargar() {
  if (EQ.cargando || !SB || !AUTH || !PIN_OK) return EQ.res;
  EQ.cargando = true;
  try { EQ.res = await sbOk(SB.rpc('equipo_resumen')); EQ.ok = true; EQ.ult = Date.now();
    try { EQ.altas = (await sbOk(SB.rpc('altas_pendientes'))) || []; } catch (e) { EQ.altas = []; } /* migración v2 sin aplicar: sin altas */ }
  catch (e) { if (EQ.ok === null) EQ.ok = false; /* sin migración: la función no existe → se oculta */ }
  finally { EQ.cargando = false; }
  return EQ.res;
}
const eqRpc = async (fn, args, okMsg) => {
  if (OFFLINE || navigator.onLine === false) { toast('Sin conexión: no se guardó.', true); return null; }
  try { const r = await sbOk(SB.rpc(fn, args || {})); if (okMsg) toast(okMsg); await eqCargar(); return r === null || r === undefined ? true : r; }
  catch (e) { toast(e.message || 'No se pudo guardar.', true); return null; }
};
const eqMx = n => money0(Number(n) || 0);
const eqPagoTxt = v => v.metodo === 'msi_mp_point' ? `Tarjeta a ${v.meses} meses` : v.metodo === 'terminal' ? 'Tarjeta (contado)' : ({ transferencia: 'Transferencia', efectivo: 'Efectivo', mercadopago: 'Mercado Pago' }[v.metodo] || v.metodo);
const eqCanalTxt = c => ({ local: 'Tienda física', marketplace: 'Marketplace', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', tienda: 'Tienda en línea', asesor: 'Asesor', otro: 'Otro' }[c] || c);
const eqF = iso => { try { return new Date(iso).toLocaleString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
function eqBuscarUnidad(unidadId) { for (const p of db.productos) { const u = (p.unidades || []).find(x => x.id === unidadId); if (u) return { p, u }; } return null; }
function eqEtiqueta(p, u) { return `${nombreProd(p)} · …${String(u.serie || '').slice(-4)}${u.color ? ' · ' + u.color : ''}${u.bateria ? ' · ' + u.bateria + '%' : ''}${u.condicion ? ' · ' + u.condicion : ''}`; }
function eqLibres() {
  const asig = new Set(((EQ.res || {}).asignaciones || []).map(a => a.unidad_id)), vivas = new Set(((EQ.res || {}).ventas || []).filter(v => ['por_confirmar', 'confirmada'].includes(v.estado)).map(v => v.unidad_id));
  const out = [];
  db.productos.forEach(p => { if (!esSerial(p) || p.es_prueba || p.estado === 'descontinuado') return; unidadesDisponibles(p).forEach(u => { if (!asig.has(u.id) && !vivas.has(u.id)) out.push({ p, u }); }); });
  return out.sort((a, b) => nombreProd(a.p).localeCompare(nombreProd(b.p)));
}


/* Números del empleado (semana y mes): solo ventas de ventas_empleado y citas ya cargadas en Equipo. No toca las finanzas del dueño. */
function eqNumerosHtml(R, citas) {
  const emps = (R.empleados || []).filter(e => e.activo);
  if (!emps.length) return '';
  const hoy = new Date(), dow = (hoy.getDay() + 6) % 7, lunes = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - dow);
  const iniMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const cuenta = v => ['confirmada', 'por_confirmar'].includes(v.estado);
  const filas = emps.map(e => {
    const vs = (R.ventas || []).filter(v => v.empleado_id === e.id && cuenta(v));
    const sem = vs.filter(v => new Date(v.creado) >= lunes), mes = vs.filter(v => new Date(v.creado) >= iniMes);
    const suma = a => a.reduce((t, v) => t + (Number(v.precio_venta) || 0), 0);
    const conf = mes.filter(v => v.estado === 'confirmada').length, pend = mes.filter(v => v.estado === 'por_confirmar').length;
    const cit = citas.filter(c => c.empleadoId === e.id).length;
    return `<div class="eq-num" data-emp="${esc(e.id)}"><b class="eq-num-n">${esc(e.nombre)}</b>
      <div class="eq-num-g">
        <div><small>Esta semana</small><b data-n="sem">${sem.length}</b><span>${sem.length === 1 ? 'venta' : 'ventas'} · ${eqMx(suma(sem))}</span></div>
        <div><small>Este mes</small><b data-n="mes">${mes.length}</b><span>${mes.length === 1 ? 'venta' : 'ventas'} · ${eqMx(suma(mes))}</span></div>
        <div><small>Confirmadas / por confirmar</small><b data-n="conf">${conf} / ${pend}</b><span>del mes</span></div>
        <div><small>Citas próximas</small><b data-n="citas">${cit}</b><span>${cit === 1 ? 'cita' : 'citas'}</span></div>
      </div></div>`;
  }).join('');
  return `<section class="eq-sec" id="eqNumeros"><h4 class="emp-h2">Números del empleado (semana y mes)</h4><p class="emp-sub">Solo las ventas y citas de tu equipo. No incluye tus finanzas.</p>${filas}</section>`;
}

function eqAbrir() {
  const d = modal({ title: `${ic('users')} Equipo`, cls: 'wide', body: '<div id="eqB"><p class="emp-vacio">Cargando…</p></div>' });
  d.id = 'dlgEquipo';
  const pintar = () => eqPintar(d);
  eqCargar().then(() => { if (d.isConnected) pintar(); });
  d._pintar = pintar;
}
function eqRepintar() { const d = document.getElementById('dlgEquipo'); if (d && d._pintar) d._pintar(); }

function eqPintar(d) {
  const B = $('#eqB', d), R = EQ.res;
  if (!R) { B.innerHTML = `<p class="emp-vacio">No se pudo cargar el equipo. ¿Ya aplicaste la actualización de la base de datos (supabase/migraciones/2026-12-09_empleado.sql)?</p>`; return; }
  const vp = R.ventas.filter(v => v.estado === 'por_confirmar'), sp = R.solicitudes.filter(s => ['pendiente', 'en_revision'].includes(s.estado));
  const citas = R.citas.filter(c => c.estado === 'programada' && new Date(c.fecha).getTime() > Date.now() - 3600000);
  const plazas = R.lugares.filter(l => l.tipo === 'plaza' && l.activo).length;
  const altas = EQ.altas || [], ap = altas.filter(a => a.estado === 'pendiente');
  B.innerHTML = `
  <div class="eq-kpis"><div class="eq-kpi ${vp.length ? 'alerta' : ''}"><small>Ventas por confirmar</small><b>${vp.length}</b></div><div class="eq-kpi ${sp.length ? 'alerta' : ''}"><small>Solicitudes por atender</small><b>${sp.length}</b></div>
    <div class="eq-kpi ${ap.length ? 'alerta' : ''}"><small>Equipos agregados por revisar</small><b>${ap.length}</b></div><div class="eq-kpi"><small>Equipos con empleados</small><b>${R.asignaciones.length}</b></div><div class="eq-kpi"><small>Citas próximas</small><b>${citas.length}</b></div></div>

  <section class="eq-sec"><h4 class="emp-h2">Ventas que marcó el empleado</h4><p class="emp-sub">Confirmar crea el pedido normal (cobro, utilidad e inventario salen igual que una venta tuya). Mientras no confirmes, el equipo sigue en tu inventario.</p>
    ${vp.length ? `<div class="emp-lista">${vp.map(v => `<div class="eq-fila"><div><b>${esc(v.equipo_nombre)}</b> <small>…${esc(v.serie_fin)}</small><br><small>${esc(eqNombreEmp(v.empleado_id))} · ${esc(v.cliente)}${v.telefono ? ' · ' + esc(v.telefono) : ''}<br>${esc(eqCanalTxt(v.canal))} · ${esc(eqPagoTxt(v))} · ${eqF(v.creado)}${v.nota ? '<br>' + esc(v.nota) : ''}</small></div>
      <div class="emp-r"><b>${eqMx(v.precio_venta)}</b>${Number(v.precio_venta) > Number(v.precio_publico) ? `<small>+${eqMx(v.precio_venta - v.precio_publico)} sobre público</small>` : ''}<div class="eq-acts"><button class="btn sm" data-vc="${esc(v.id)}">Confirmar</button><button class="btn sec sm" data-vr="${esc(v.id)}">Rechazar</button></div></div></div>`).join('')}</div>` : '<p class="emp-vacio">Nada por confirmar.</p>'}</section>

  <section class="eq-sec"><h4 class="emp-h2">Equipos que agregó tu empleado</h4><p class="emp-sub">Al pasarlos a tu inventario quedan como <b>Borrador</b>, con <b>costo y proveedor vacíos</b> para que tú los completes.</p>
    ${altas.length ? `<div class="emp-lista">${altas.slice(0, 40).map(a => `<div class="eq-fila"><div><b>${esc(a.modelo)} ${esc(a.capacidad)} ${esc(a.color)}</b> <small>IMEI ${esc(a.imei)}</small><br><small>${esc(a.empleado)} · ${esc(a.condicion)}${a.compania ? ' · ' + esc(a.compania) : ''}${a.bateria ? ' · batería ' + a.bateria + '%' : ''} · precio público ${eqMx(a.precio_publico)}${a.detalles ? '<br>' + esc(a.detalles) : ''}${a.notas ? '<br>Nota: ' + esc(a.notas) : ''}${a.estado === 'rechazada' && a.motivo ? '<br>Motivo: ' + esc(a.motivo) : ''}</small></div>
      <div class="emp-r"><span class="emp-tag ${a.estado === 'pendiente' ? 'warn' : a.estado === 'aceptada' ? 'ok' : 'muted'}">${esc({ pendiente: 'Por revisar', aceptada: 'En inventario', rechazada: 'Rechazado', cancelada: 'Cancelado por el empleado' }[a.estado] || a.estado)}</span>
      ${a.estado === 'pendiente' ? `<div class="eq-acts"><button class="btn sm" data-aa="${esc(a.id)}">Pasar a inventario</button><button class="btn sec sm" data-ar="${esc(a.id)}">Rechazar</button></div>` : ''}</div></div>`).join('')}</div>` : '<p class="emp-vacio">Tu empleado no ha agregado equipos.</p>'}</section>

  <section class="eq-sec"><h4 class="emp-h2">Solicitudes de equipo</h4>
    ${R.solicitudes.length ? `<div class="emp-lista">${R.solicitudes.slice(0, 40).map(s => { const abierta = ['pendiente', 'en_revision'].includes(s.estado); return `<div class="eq-fila"><div><b>${esc(s.modelo)}</b> <small>${[s.capacidad, s.color].filter(Boolean).map(esc).join(' · ')}</small><br><small>${esc(eqNombreEmp(s.empleado_id))} · para ${esc(s.cliente)}${s.presupuesto ? ' · presupuesto ' + eqMx(s.presupuesto) : ''}${s.fecha_necesaria ? ' · lo necesita ' + esc(s.fecha_necesaria) : ''}${s.nota ? '<br>' + esc(s.nota) : ''}${s.respuesta ? '<br>Tu respuesta: ' + esc(s.respuesta) : ''}</small></div>
      <div class="emp-r"><span class="emp-tag ${s.estado === 'asignada' ? 'ok' : abierta ? 'warn' : s.estado === 'no_disponible' ? 'bad' : 'muted'}">${esc({ pendiente: 'Nueva', en_revision: 'En revisión', asignada: 'Asignada', no_disponible: 'No disponible', cancelada: 'Cancelada' }[s.estado] || s.estado)}</span>
      ${abierta ? `<div class="eq-acts"><button class="btn sm" data-sa="${esc(s.id)}">Asignar equipo</button>${s.estado === 'pendiente' ? `<button class="btn sec sm" data-sr="${esc(s.id)}">En revisión</button>` : ''}<button class="btn sec sm" data-sn="${esc(s.id)}">No hay</button></div>` : ''}</div></div>`; }).join('')}</div>` : '<p class="emp-vacio">Sin solicitudes.</p>'}</section>

  <section class="eq-sec"><h4 class="emp-h2">Equipos con empleados</h4><p class="emp-sub">Los equipos que apartas para un empleado quedan marcados “Asignado a ti” en su catálogo; solo él puede cobrarlos.</p>
    ${R.asignaciones.length ? `<div class="emp-lista">${R.asignaciones.map(a => { const f = eqBuscarUnidad(a.unidad_id); return `<div class="eq-fila"><div><b>${f ? esc(eqEtiqueta(f.p, f.u)) : esc(a.unidad_id)}</b><br><small>${esc(eqNombreEmp(a.empleado_id))} · desde ${eqF(a.creado)}</small></div><div class="eq-acts"><button class="btn sec sm" data-lib="${esc(a.id)}">Regresar a inventario</button></div></div>`; }).join('')}</div>` : '<p class="emp-vacio">No hay equipos asignados.</p>'}
    ${R.empleados.some(e => e.activo) ? `<div style="margin-top:8px"><button class="btn sec sm" id="eqAsigDir">${ic('plus')} Asignar un equipo a un empleado</button></div>` : ''}</section>

  <section class="eq-sec"><h4 class="emp-h2">Empleados</h4>
    ${R.empleados.length ? `<div class="emp-lista">${R.empleados.map(e => `<div class="eq-fila"><div><b>${esc(e.nombre)}</b> <small>${esc(e.email)}</small><br><small>${e.conCuenta ? 'Ya creó su contraseña' : 'Aún no entra: falta invitarlo desde Supabase (Authentication → Invite user)'}</small></div>
      <div class="eq-acts"><span class="emp-tag ${e.activo ? 'ok' : 'muted'}">${e.activo ? 'Activo' : 'Sin acceso'}</span><button class="btn sec sm" data-ea="${esc(e.id)}" data-v="${e.activo ? 0 : 1}">${e.activo ? 'Quitar acceso' : 'Reactivar'}</button></div></div>`).join('')}</div>` : '<p class="emp-vacio">Aún no das de alta a nadie.</p>'}
    <div style="margin-top:8px"><button class="btn sec sm" id="eqAddEmp">${ic('plus')} Dar de alta a un empleado</button></div></section>

  ${eqNumerosHtml(R, citas)}

  <section class="eq-sec"><h4 class="emp-h2">Citas próximas de tu equipo</h4>
    ${citas.length ? `<div class="emp-lista">${citas.map(c => `<div class="eq-fila"><div><b>${esc(c.cliente)}</b> <small>${esc(c.telefono)}</small><br><small>${esc(eqF(c.fecha))} · ${esc(c.lugar)} · ${esc(c.modelo)} · ${esc(eqNombreEmp(c.empleadoId))}</small></div></div>`).join('')}</div>` : '<p class="emp-vacio">Sin citas próximas.</p>'}</section>

  <section class="eq-sec"><h4 class="emp-h2">Lugares permitidos para citas y entregas</h4><p class="emp-sub">Solo la tienda y las plazas comerciales que registres aquí. ${plazas ? '' : '<b>Aún no hay plazas: agrega al menos una.</b>'}</p>
    <div class="emp-lista">${R.lugares.map(l => `<div class="eq-fila"><div><b>${esc(l.nombre)}</b> <small>${l.tipo === 'tienda' ? 'Tienda' : 'Plaza comercial'}${l.direccion ? ' · ' + esc(l.direccion) : ''}</small></div><div class="eq-acts"><button class="btn sec sm" data-lg="${esc(l.id)}">${l.activo ? 'Desactivar' : 'Activar'}</button></div></div>`).join('') || '<p class="emp-vacio">Sin lugares.</p>'}</div>
    <div style="margin-top:8px"><button class="btn sec sm" id="eqAddLug">${ic('plus')} Agregar plaza comercial</button></div></section>`;

  const por = (sel, fn) => $$(sel, B).forEach(b => b.onclick = () => fn(b));
  por('[data-vc]', b => eqConfirmarVenta(R.ventas.find(v => v.id === b.dataset.vc)));
  por('[data-vr]', async b => { const r = await confirmar('El equipo vuelve a estar solo en tu inventario y el empleado verá el motivo.', { ok: 'Rechazar venta', danger: true, motivo: true, titulo: 'Rechazar venta' }); if (r && await eqRpc('resolver_venta', { p_id: b.dataset.vr, p_accion: 'rechazar', p_motivo: r.motivo }, 'Venta rechazada')) eqRepintar(); });
  por('[data-aa]', b => eqAceptarAlta(ap.find(a => a.id === b.dataset.aa)));
  por('[data-ar]', async b => { const r = await confirmar('El empleado verá que no se aceptó y el motivo.', { ok: 'Rechazar equipo', danger: true, motivo: true, titulo: 'Rechazar equipo agregado' }); if (r && await eqRpc('resolver_alta', { p_id: b.dataset.ar, p_accion: 'rechazar', p_motivo: r.motivo }, 'Equipo rechazado')) eqRepintar(); });
  por('[data-sa]', b => eqAsignarSolicitud(R.solicitudes.find(s => s.id === b.dataset.sa)));
  por('[data-sr]', async b => { if (await eqRpc('resolver_solicitud', { p_id: b.dataset.sr, p_estado: 'en_revision', p_respuesta: '' }, 'Marcada en revisión')) eqRepintar(); });
  por('[data-sn]', async b => { const r = await confirmar('El empleado verá que no hay ese equipo.', { ok: 'Marcar no disponible', motivo: true, titulo: 'No hay ese equipo' }); if (r && await eqRpc('resolver_solicitud', { p_id: b.dataset.sn, p_estado: 'no_disponible', p_respuesta: r.motivo }, 'Respuesta enviada')) eqRepintar(); });
  por('[data-lib]', async b => { if (await confirmar('El equipo deja de verse para el empleado.', { ok: 'Regresar', titulo: '¿Regresar a inventario?' }) && await eqRpc('liberar_asignacion', { p_id: b.dataset.lib }, 'Equipo regresado')) eqRepintar(); });
  por('[data-ea]', async b => { if (await eqRpc('empleado_estado', { p_id: b.dataset.ea, p_activo: b.dataset.v === '1' }, b.dataset.v === '1' ? 'Acceso reactivado' : 'Acceso retirado')) eqRepintar(); });
  por('[data-lg]', async b => { const l = R.lugares.find(x => x.id === b.dataset.lg); if (await eqRpc('lugar_guardar', { p_id: l.id, p_nombre: l.nombre, p_tipo: l.tipo, p_direccion: l.direccion, p_activo: !l.activo }, 'Lugar actualizado')) eqRepintar(); });
  const ad = $('#eqAsigDir', B); if (ad) ad.onclick = () => eqAsignarDirecto();
  $('#eqAddEmp', B).onclick = eqAltaEmpleado;
  $('#eqAddLug', B).onclick = eqAltaLugar;
}

function eqOpcionesUnidad(filtro) {
  const l = eqLibres().filter(x => !filtro || norm(nombreProd(x.p)).includes(norm(filtro)));
  return `<option value="">Elige el equipo…</option>${l.map(({ p, u }) => `<option value="${esc(u.id)}">${esc(eqEtiqueta(p, u))}</option>`).join('')}`;
}
function eqAsignarSolicitud(s) {
  if (!s) return;
  let q0 = String(s.modelo || '').replace(/iphone/i, '').trim(); if (!eqLibres().some(x => norm(nombreProd(x.p)).includes(norm(q0)))) q0 = '';   /* si nada coincide, se muestran todos */
  const d = modal({ title: `${ic('phone')} Asignar equipo`, cls: 'narrow', body: `<p class="emp-meta"><b>${esc(s.modelo)}</b> ${esc([s.capacidad, s.color].filter(Boolean).join(' · '))}<br>Para ${esc(s.cliente)} · pidió ${esc(eqNombreEmp(s.empleado_id))}${s.presupuesto ? ' · presupuesto ' + eqMx(s.presupuesto) : ''}</p>
    <label class="f">Buscar en tu inventario</label><input type="text" id="asQ" placeholder="Ej. 15 pro" value="${esc(q0)}"><label class="f" style="margin-top:8px">Equipo disponible</label><select id="asU"></select>
    <label class="f" style="margin-top:8px">Mensaje para el empleado <small>(opcional)</small></label><input type="text" id="asR" maxlength="300">`, foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn" id="asOk">Asignar</button>` });
  const U = $('#asU', d); const p = () => { U.innerHTML = eqOpcionesUnidad($('#asQ', d).value); }; p(); $('#asQ', d).oninput = p; $('[data-c]', d).onclick = () => d.close();
  $('#asOk', d).onclick = async () => { if (!U.value) { toast('Elige el equipo.', true); return; } const b = $('#asOk', d); b.disabled = true; if (await eqRpc('resolver_solicitud', { p_id: s.id, p_estado: 'asignada', p_respuesta: $('#asR', d).value, p_unidad_id: U.value }, 'Equipo asignado')) { d.close(); eqRepintar(); } else b.disabled = false; };
}
function eqAsignarDirecto() {
  const emps = EQ.res.empleados.filter(e => e.activo);
  const d = modal({ title: `${ic('phone')} Asignar equipo a un empleado`, cls: 'narrow', body: `<label class="f">Empleado</label><select id="adE">${emps.map(e => `<option value="${esc(e.id)}">${esc(e.nombre)}</option>`).join('')}</select>
    <label class="f" style="margin-top:8px">Buscar</label><input type="text" id="adQ" placeholder="Ej. 15 pro"><label class="f" style="margin-top:8px">Equipo disponible</label><select id="adU"></select>`, foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn" id="adOk">Asignar</button>` });
  const U = $('#adU', d); const p = () => { U.innerHTML = eqOpcionesUnidad($('#adQ', d).value); }; p(); $('#adQ', d).oninput = p; $('[data-c]', d).onclick = () => d.close();
  $('#adOk', d).onclick = async () => { if (!U.value) { toast('Elige el equipo.', true); return; } if (await eqRpc('asignar_unidad', { p_empleado: $('#adE', d).value, p_unidad_id: U.value }, 'Equipo asignado')) { d.close(); eqRepintar(); } };
}
function eqAltaEmpleado() {
  const d = modal({ title: `${ic('users')} Dar de alta a un empleado`, cls: 'narrow', body: `<p class="emp-sub">Aquí solo registras su nombre y correo. <b>Tú no ves ni escribes su contraseña</b>: se la invitas desde Supabase y él la crea desde el enlace del correo.</p>
    <label class="f">Nombre</label><input type="text" id="aeN" maxlength="80" autocomplete="off"><label class="f" style="margin-top:8px">Correo</label><input type="email" id="aeC" autocomplete="off" style="width:100%">
    <ol class="emp-sub" style="margin:12px 0 0 18px;padding:0"><li>Guarda aquí su nombre y correo.</li><li>En Supabase → Authentication → Users → <b>Invite user</b>, escribe ese mismo correo.</li><li>Él abre el correo, crea su contraseña y entra a ${esc(location.host)}.</li></ol>`, foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn" id="aeOk">Guardar</button>` });
  $('[data-c]', d).onclick = () => d.close();
  $('#aeOk', d).onclick = async () => { const n = $('#aeN', d).value.trim(), c = $('#aeC', d).value.trim(); if (!n || !/^\S+@\S+\.\S+$/.test(c)) { toast('Escribe nombre y un correo válido.', true); return; } if (await eqRpc('empleado_agregar', { p_email: c, p_nombre: n }, 'Empleado registrado')) { d.close(); eqRepintar(); } };
}
function eqAltaLugar() {
  const d = modal({ title: `${ic('store')} Agregar plaza comercial`, cls: 'narrow', body: `<label class="f">Nombre de la plaza</label><input type="text" id="alN" maxlength="120" placeholder="Ej. Plaza Galerías" autocomplete="off"><label class="f" style="margin-top:8px">Dirección o referencia <small>(opcional)</small></label><input type="text" id="alD" maxlength="200">`, foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn" id="alOk">Guardar</button>` });
  $('[data-c]', d).onclick = () => d.close();
  $('#alOk', d).onclick = async () => { const n = $('#alN', d).value.trim(); if (n.length < 2) { toast('Escribe el nombre de la plaza.', true); return; } if (await eqRpc('lugar_guardar', { p_id: null, p_nombre: n, p_tipo: 'plaza', p_direccion: $('#alD', d).value.trim(), p_activo: true }, 'Plaza agregada')) { d.close(); eqRepintar(); } };
}

/* Pasar a inventario un equipo que agregó el empleado: lo crea el panel del dueño (así su copia en memoria queda igual) con costo y proveedor vacíos */
async function eqAceptarAlta(a) {
  if (!a) return;
  if (OFFLINE || navigator.onLine === false) { toast('Sin conexión.', true); return; }
  if (!(await confirmar(`Se agregará <b>${esc(a.modelo)} ${esc(a.capacidad)} ${esc(a.color)}</b> a tu inventario como Borrador, sin costo ni proveedor. Después complétalo en Productos.`, { ok: 'Pasar a inventario', titulo: 'Equipo agregado por el empleado' }))) return;
  const imei = String(a.imei || '').toUpperCase();
  if (db.productos.some(x => (x.unidades || []).some(u => norm(u.serie) === norm(imei)))) { toast(`El IMEI ${imei} ya está en tu inventario. Rechaza este alta o revisa.`, true); return; }
  const pid = uid(), unid = uid(), t = nowISO();
  const nombre = [a.modelo, a.capacidad, a.color].filter(Boolean).join(' ');
  const desc = [`Estado: ${a.condicion}`, a.compania ? `Compañía: ${a.compania}` : '', a.bateria ? `Batería: ${a.bateria} %` : '', `IMEI termina en ${imei.slice(-4)}`, a.detalles || ''].filter(Boolean).join(' · ');
  const p = { id: pid, sku: '', nombre, categoria: a.categoria || 'celulares', marca: 'Apple', modelo: a.modelo, capacidad: a.capacidad || '', color: a.color || '', condicion: a.condicion || '', bateria: a.bateria || null,
    originalidad: '', fotos: a.foto ? [a.foto] : [], modelosCompatibles: [], costo: null, precio: Number(a.precio_publico), precioKit: '', tipoVenta: '', proveedor: '', diasSurtido: '', garantiaDias: '', estado: 'pausado',
    descripcion: desc, stock: 0, es_prueba: false, creado: t, actualizado: t, agregadoPor: 'empleado', agregadoPorNombre: a.empleado || '',
    unidades: [{ id: unid, serie: imei, costo: null, bateria: a.bateria || null, condicion: a.condicion || '', color: a.color || '', nota: `Agregado por ${a.empleado || 'empleado'}${a.notas ? ' · ' + a.notas : ''}`, estado: 'disponible', pedidoId: null, entrada: t }] };
  db.productos.push(p);
  log('producto', pid, 'Equipo agregado por empleado pasado a inventario', `${nombre} · …${imei.slice(-4)} · precio ${money(p.precio, 1)} · costo pendiente · Borrador`, 'Equipo del empleado');
  save();
  try { await esperarSync(); } catch (e) { db.productos = db.productos.filter(x => x.id !== pid); toast('No se pudo guardar en la nube: ' + msgError(e), true); return; }
  if (await eqRpc('resolver_alta', { p_id: a.id, p_accion: 'aceptar', p_producto_id: pid, p_unidad_id: unid }, 'Equipo pasado a tu inventario. Completa costo y proveedor.')) { render(); eqRepintar(); }
}

/* Confirmar: crea el pedido normal con la unidad, lo guarda en la nube y SOLO después marca la venta como confirmada */
function eqConfirmarVenta(v) {
  if (!v) return;
  const f = eqBuscarUnidad(v.unidad_id);
  if (!f) { toast('Ese equipo ya no está en tu inventario. Rechaza la venta o revisa el inventario.', true); return; }
  if (!unidadesDisponibles(f.p).some(x => x.id === v.unidad_id)) { toast('Ese equipo ya no figura como disponible (¿ya lo vendiste?). Revisa antes de confirmar.', true); return; }
  const msi = v.metodo === 'msi_mp_point';
  const d = modal({ title: `${ic('cash')} Confirmar venta`, cls: 'narrow', body: `<p class="emp-meta"><b>${esc(eqEtiqueta(f.p, f.u))}</b><br>${esc(eqNombreEmp(v.empleado_id))} → ${esc(v.cliente)} · ${esc(eqCanalTxt(v.canal))} · ${esc(eqPagoTxt(v))}</p>
    <label class="f">Precio de venta</label><input type="number" id="cvP" value="${Number(v.precio_venta)}" disabled><label class="f" style="margin-top:8px">¿Cuánto te entró? <small>(si fue menos, queda como anticipo)</small></label><input type="number" id="cvM" inputmode="decimal" min="0" step="0.01" value="${v.monto_cobrado !== null && v.monto_cobrado !== undefined ? Number(v.monto_cobrado) : Number(v.precio_venta)}">${v.monto_cobrado !== null && v.monto_cobrado !== undefined && Number(v.monto_cobrado) < Number(v.precio_venta) ? `<p class="emp-hint">El empleado registró un anticipo de ${eqMx(v.monto_cobrado)}.</p>` : ''}${v.referencia ? `<p class="emp-hint">Referencia: ${esc(v.referencia)}</p>` : ''}
    ${msi ? `<label class="f" style="margin-top:8px">Comisión de Mercado Pago por los ${v.meses} meses ($) <span class="req">*</span></label><input type="number" id="cvC" inputmode="decimal" min="0" step="0.01" placeholder="Viene en tu app de Mercado Pago">` : ''}
    <p class="emp-err" id="cvE" role="alert"></p>`, foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn" id="cvOk">Confirmar y crear pedido</button>` });
  $('[data-c]', d).onclick = () => d.close();
  $('#cvOk', d).onclick = async () => {
    const E = $('#cvE', d), btn = $('#cvOk', d), monto = r2(num($('#cvM', d).value)), T = r2(Number(v.precio_venta));
    if (monto < 0 || monto > T + 0.009) { E.textContent = `El monto debe estar entre 0 y ${money(T)}.`; return; }
    if (msi && monto > 0 && $('#cvC', d).value === '') { E.textContent = 'Escribe la comisión de Mercado Pago (no la inventamos).'; return; }
    if (OFFLINE || navigator.onLine === false) { E.textContent = 'Sin conexión.'; return; }
    btn.disabled = true;
    const C = cfg(), canal = C.canales.some(c => c.id === v.canal) ? v.canal : (C.canales.some(c => c.id === 'whatsapp') ? 'whatsapp' : (C.canales[0] || {}).id);
    const zona = (C.zonas.find(z => z.id === 'local') || C.zonas[0] || {}).id || '';
    const o = { id: uid(), cliente: v.cliente, telefono: v.telefono || '', asesor: '', estado: 'confirmado', descuentoExtra: 0, envioCostoReal: 0, metodoPreferido: '', stockAplicado: { q: {}, u: [] },
      items: [{ id: uid(), productoId: f.p.id, sku: f.p.sku || '', nombre: nombreProd(f.p), variante: '', categoria: f.p.categoria, cantidad: 1, precio: Number(v.precio_venta), costo: Number(f.u.costo) || 0, descuento: 0, kit: '', ventaCruzada: false, unidades: [f.u.id] }],
      canal, tipoVenta: 'directo', entrega: 'recoger', zona, direccion: '', envioCobrado: 0, fuenteCampana: '', ventaIphoneRelacionada: '', notas: `Venta de ${eqNombreEmp(v.empleado_id)} (empleado)${canal !== v.canal ? ' · canal: ' + eqCanalTxt(v.canal) : ''}${v.nota ? ' · ' + v.nota : ''}`, es_prueba: false };
    try {
      guardarPedido(o, true, 'Venta de empleado confirmada');
      if (monto > 0) { const meses = msi ? v.meses : undefined; registrarPago(o, { monto, metodo: v.metodo, comision: msi ? num($('#cvC', d).value) : (comisionSugerida(v.metodo, monto) || 0), meses, referencia: 'Empleado: ' + eqNombreEmp(v.empleado_id) }); }
      await esperarSync();
    } catch (e) { E.textContent = e.message || 'No se pudo crear el pedido.'; btn.disabled = false; return; }
    if (await eqRpc('resolver_venta', { p_id: v.id, p_accion: 'confirmar', p_pedido_id: o.id }, `Venta confirmada · pedido ${o.folio}`)) { d.close(); render(); eqRepintar(); }
    else { E.textContent = `El pedido ${o.folio} ya se creó, pero no se pudo marcar la venta como confirmada. NO lo repitas: vuelve a abrir Equipo y confirma de nuevo solo si sigue "por confirmar".`; btn.disabled = false; }
  };
}

/* ---------- puntos de entrada en el panel del dueño ---------- */
const trasPinBase = trasPin;
trasPin = async function () { await trasPinBase(); eqCargar().then(() => { if (EQ.ok && eqPend()) { try { render(); } catch (e) { /* */ } } }); };
renderMas = (orig => function () {
  orig(); const el = $('#v-mas'), home = el && $('.sb-home', el);
  if (!home || !EQ.ok) return;
  const n = eqPend(), c = document.createElement('div'); c.className = 'sb-card';
  c.innerHTML = `<h3>Equipo</h3><div class="sb-list"><button class="sb-row sb-op" id="mEquipo">${ic('users')}<span><b>Empleados y ventas por confirmar${n ? ` · ${n} por atender` : ''}</b><small>Asigna equipos, confirma ventas, responde solicitudes, ve citas y lugares</small></span><span class="r">›</span></button></div>`;
  const hola = $('.sb-hola', home); (hola ? hola.after(c) : home.prepend(c));
  $('#mEquipo', c).onclick = eqAbrir;
})(renderMas);
renderInicio = (orig => function () {
  orig(); const el = $('#v-inicio'); const n = EQ.ok ? eqPend() : 0;
  if (!el || !n || $('#eqAviso', el)) return;
  const b = document.createElement('button'); b.id = 'eqAviso'; b.className = 'emp-aviso'; b.style.cssText = 'width:100%;text-align:left;border:1px solid var(--warn);cursor:pointer;font:inherit;margin:0 0 10px';
  b.innerHTML = `<b>Tu equipo te espera:</b> ${n} ${n === 1 ? 'cosa por atender' : 'cosas por atender'} (ventas por confirmar o solicitudes). Toca para verlas.`; b.onclick = eqAbrir;
  (el.querySelector('.sb-home') || el).prepend(b);
})(renderInicio);
