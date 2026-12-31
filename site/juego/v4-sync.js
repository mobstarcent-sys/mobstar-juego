/* Juego Mobstar v4 - Sincronización Supabase + caché offline + PIN en app + Lobby simple (Qué hago ahora) + ?modo= */
window.JM = window.JM || {};
(function (JM) {
'use strict';

const SB_URL = 'https://kqatnyyxqkkttyaodrpe.supabase.co';
const SB_KEY = 'sb_publishable_EE_ukM__vylXfmoAiqPkpQ_LjpdRR-p';
const AUTH_STORAGE_KEY = 'sb-kqatnyyxqkkttyaodrpe-auth-token';

const params = new URLSearchParams(location.search);
const MODO = (params.get('modo') || '').toLowerCase(); // 'dueno' | 'mario' | 'externo' | ''
JM.MODO = MODO;

JM.sync = {
  estado: 'local', // 'local' | 'conectado' | 'sincronizando' | 'offline' | 'error'
  ultimoSync: null,
  token: null,
  userEmail: null,
  pinsEstado: {}
};

/* ---------- 1. Bloqueo de rol según ?modo= ---------- */
function aplicarModo() {
  if (!JM.S || !JM.S.equipo) return;
  if (MODO === 'dueno') {
    JM.S.perfilActual = 'per_dueno';
  } else if (MODO === 'mario') {
    JM.S.perfilActual = 'per_asesor';
  } else if (MODO === 'externo') {
    const ext = JM.S.equipo.find(x => x.rol === 'asesor_externo' && x.activo);
    if (ext) JM.S.perfilActual = ext.id;
  }
}

/* ---------- 2. Sesión Supabase (hereda del panel padre o localStorage) ---------- */
async function obtenerToken() {
  try {
    if (window.parent && window.parent !== window && window.parent.SB && window.parent.SB.auth) {
      const r = await window.parent.SB.auth.getSession();
      const s = r && r.data && r.data.session;
      if (s && s.access_token) {
        JM.sync.token = s.access_token;
        JM.sync.userEmail = s.user && s.user.email || null;
        return s.access_token;
      }
    }
  } catch (e) {}
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY) || (window.parent && window.parent !== window ? window.parent.localStorage.getItem(AUTH_STORAGE_KEY) : null);
    if (raw) {
      const parsed = JSON.parse(raw);
      const tok = parsed && (parsed.access_token || (parsed.currentSession && parsed.currentSession.access_token));
      if (tok) {
        JM.sync.token = tok;
        JM.sync.userEmail = (parsed.user && parsed.user.email) || null;
        return tok;
      }
    }
  } catch (e) {}
  return JM.sync.token || null;
}

async function sbFetch(path, opts) {
  const tok = await obtenerToken();
  if (!tok) return { ok: false, status: 0, data: null, sinSesion: true };
  if (!navigator.onLine) {
    JM.sync.estado = 'offline';
    return { ok: false, status: 0, data: null, offline: true };
  }
  const headers = Object.assign({
    'apikey': SB_KEY,
    'Authorization': 'Bearer ' + tok,
    'Content-Type': 'application/json'
  }, (opts && opts.headers) || {});
  const res = await fetch(SB_URL + '/rest/v1/' + path, Object.assign({}, opts || {}, { headers }));
  let data = null;
  try { data = await res.json(); } catch (e) {}
  return { ok: res.ok, status: res.status, data };
}

JM.sbRest = sbFetch;
JM.sbRpc = function (fn, body) {
  return sbFetch('rpc/' + fn, { method: 'POST', body: JSON.stringify(body || {}) });
};

/* ---------- 3. Sincronización en ambos sentidos respetando RLS ---------- */
const copia = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
function estable(x) {
  if (x === undefined) return undefined;
  if (x === null || typeof x !== 'object') return JSON.stringify(x);
  if (Array.isArray(x)) return '[' + x.map(v => estable(v === undefined ? null : v)).join(',') + ']';
  return '{' + Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => JSON.stringify(k) + ':' + estable(x[k])).join(',') + '}';
}
const igual = (a, b) => estable(a) === estable(b);
const numero = x => { const v = Number(x); return Number.isFinite(v) ? v : 0; };
let aplicandoNube = false;
let colaNube = Promise.resolve();

/* [local, nube, tipo, valor predeterminado] */
function coleccion(nombre, tabla, get, campos, opciones) {
  return Object.assign({ nombre, tabla, get, campos, pk: 'id', localId: 'id' }, opciones || {});
}
function convertir(v, tipo, def) {
  if (v === undefined || v === null) v = def;
  if (tipo === 'n') return numero(v);
  if (tipo === 'b') return !!v;
  if (tipo === 'j') return copia(v === undefined || v === null ? null : v);
  if (tipo === 'null') return v === undefined || v === '' ? null : v;
  return v === undefined || v === null ? '' : v;
}
function aFila(c, obj) {
  const r = {};
  r[c.pk] = obj[c.localId];
  c.campos.forEach(([l, db, t, def]) => { r[db] = convertir(obj[l], t, def); });
  return r;
}
function deFila(c, row, anterior) {
  const o = anterior || {};
  o[c.localId] = row[c.pk];
  c.campos.forEach(([l, db, t, def]) => { o[l] = convertir(row[db], t, def); });
  if (!anterior && !c.singleton) o.ejemplo = false;
  return o;
}
function filaNormal(c, row) {
  return aFila(c, deFila(c, row, {}));
}

async function peticion(path, opts) {
  const r = await sbFetch(path, opts);
  if (!r.ok) {
    const e = new Error('No se pudo sincronizar ' + path.split('?')[0]);
    e.status = r.status;
    throw e;
  }
  return r.data;
}
async function leerTabla(tabla, filtro) {
  const r = await peticion(tabla + '?select=*' + (filtro || ''));
  if (!Array.isArray(r)) throw new Error('Respuesta inválida');
  return r;
}
async function escribir(tabla, fila) {
  const r = await peticion(tabla, {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: JSON.stringify([fila])
  });
  if (!Array.isArray(r) || r.length !== 1) throw new Error('La nube no confirmó el guardado');
}

function definiciones(p) {
  const S = JM.S;
  const P = S.personal;
  const dueno = p.rol === 'dueno';
  const propia = x => x.personaId === p.id;
  const defs = [];

  defs.push(coleccion('progreso', 'juego_progreso', null, [
    ['trofeos','trofeos','n',0], ['xp','xp','n',0], ['monedas','monedas','n',0],
    ['gemas','gemas','n',0], ['cofres','cofres','j',[null,null,null,null]],
    ['cartas','cartas','j',{}], ['arenasReclamadas','arenas_reclamadas','j',[]],
    ['paseReclamado','pase_reclamado','j',[]], ['logros','logros','j',[]],
    ['loginRacha','login_racha','n',0], ['ultimoLogin','ultimo_login','null',null],
    ['clanReclamadoSemana','clan_reclamado_semana','null',null],
    ['girosRuleta','giros_ruleta','n',1]
  ], {
    pk: 'persona_id', localId: 'persona_id', singleton: true,
    leerLocal: () => {
      const ids = new Set((S.equipo || []).filter(x => !x.ejemplo).map(x => x.id));
      return Array.from(ids).filter(id => S.juego[id]).map(id => Object.assign({}, S.juego[id], { persona_id: id }));
    },
    poner: (id, row) => { deFila(defs[0], row, JM.juegoDe(id)); },
    puedeEscribir: id => id === p.id,
    filtroRemoto: row => !!JM.persona(row.persona_id)
  }));

  if (dueno) {
    defs.push(coleccion('config', 'juego_config', null, [
      ['datos','datos','j',{}]
    ], {
      singleton: true,
      leerLocal: () => [{ id: 'default', datos: S.config }],
      poner: (id, row) => {
        if (row.datos && typeof row.datos === 'object') {
          S.config = Object.assign(JM.configBase(), copia(row.datos));
          (S.config.gastosFijos || []).forEach(g => {
            if (g.id === 'sueldo_asesor' && g.frecuencia !== 'semanal') {
              Object.assign(g, { nombre: 'Sueldo base de Mario (cada jueves)', monto: 1500, frecuencia: 'semanal', diaSemana: 4 });
            }
          });
        }
      },
      filtroRemoto: row => row.id === 'default',
      puedeEscribir: () => true
    }));
  }

  defs.push(coleccion('presupuesto', 'juego_presupuestos_personales', null, [
    ['presupuestoMensual','presupuesto_mensual','n',4000],
    ['metaIngreso','meta_ingreso','n',0], ['sueldo','sueldo','n',0],
    ['premiosDia','premios_dia','j',[]], ['sinGasto','sin_gasto','j',[]]
  ], {
    pk: 'persona_id', localId: 'personaId', singleton: true,
    leerLocal: () => [Object.assign({}, JM.pfDe(p.id), { personaId: p.id })],
    poner: (id, row) => {
      const c = defs.find(d => d.nombre === 'presupuesto');
      deFila(c, row, JM.pfDe(id));
      delete JM.pfDe(id).personaId;
    },
    puedeEscribir: id => id === p.id,
    filtroRemoto: row => row.persona_id === p.id
  }));

  defs.push(coleccion('ventas', 'juego_ventas', () => S.ventas, [
    ['fecha','fecha','s',''], ['modelo','modelo','s',''], ['modeloId','modelo_id','null',null],
    ['precio','precio','n',0], ['precioBase','precio_base','n',0],
    ['accesorio','accesorio','b',false], ['pago','pago','s','Transferencia'],
    ['tipo','tipo','s','venta'], ['seguimiento','seguimiento','b',false],
    ['vendedorId','vendedor_id','s',''], ['enlaceAsesorId','enlace_asesor_id','null',null],
    ['sucursalId','sucursal_id','s','suc_centro']
  ].concat(dueno ? [
    ['costo','costo','n',0], ['gananciaAccesorio','ganancia_accesorio','n',0]
  ] : []), {
    puedeEscribir: () => dueno,
    ventas: true
  }));

  if (dueno) {
    defs.push(coleccion('gastos', 'juego_gastos', () => S.gastos, [
      ['fecha','fecha','s',''], ['concepto','concepto','s','Gasto'],
      ['categoria','categoria','s','Otros'], ['monto','monto','n',0],
      ['sucursalId','sucursal_id','s','suc_centro']
    ], { puedeEscribir: () => true }));
  }

  defs.push(coleccion('personales', 'juego_gastos_personales', () => P.gastos, [
    ['personaId','persona_id','s',''], ['fecha','fecha','s',''],
    ['monto','monto','n',0], ['categoria','categoria','s','otros'], ['nota','nota','s','']
  ], {
    filtroLocal: propia, filtroRemoto: row => row.persona_id === p.id,
    puedeEscribir: () => true, borrar: true,
    quitar: id => { S.personal.gastos = S.personal.gastos.filter(g => !(g.id === id && g.personaId === p.id)); }
  }));

  const pagoVisible = pg => pg && (pg.ambito === 'negocio' ? dueno : pg.personaId === p.id);
  defs.push(coleccion('pagos', 'juego_pagos', () => P.pagos, [
    ['ambito','ambito','s','personal'], ['personaId','persona_id','null',null],
    ['nombre','nombre','s',''], ['monto','monto','n',0],
    ['frecuencia','frecuencia','s','mensual'], ['dia','dia','n',1],
    ['diaSemana','dia_semana','n',0], ['activo','activo','b',true]
  ], {
    filtroLocal: pagoVisible,
    filtroRemoto: row => row.ambito === 'negocio' ? dueno : row.persona_id === p.id,
    puedeEscribir: () => true
  }));
  defs.push(coleccion('pagosHechos', 'juego_pagos_hechos', () => P.pagosHechos, [
    ['pagoId','pago_id','s',''], ['periodo','periodo','s',''],
    ['fecha','fecha','s',''], ['aTiempo','a_tiempo','b',false], ['monto','monto','n',0]
  ], {
    filtroLocal: x => pagoVisible(S.personal.pagos.find(pg => pg.id === x.pagoId)),
    filtroRemoto: row => pagoVisible(S.personal.pagos.find(pg => pg.id === row.pago_id)),
    puedeEscribir: () => true
  }));

  defs.push(coleccion('respuestas', 'juego_respuestas', () => S.respuestas, [
    ['personaId','persona_id','s',''], ['texto','texto','s',''],
    ['canal','canal','s','whatsapp'], ['situacion','situacion','s','precio'],
    ['resultados','resultados','j',{}], ['usos','usos','n',1],
    ['fecha','fecha','s',''], ['top5Premiado','top5_premiado','b',false]
  ], {
    filtroLocal: x => dueno || x.personaId === p.id,
    puedeEscribir: (id, row) => dueno || (row && row.persona_id === p.id)
  }));
  defs.push(coleccion('batallasArena', 'juego_misiones', () => S.partidas, [
    ['personaId','persona_id','s',''], ['fecha','fecha','s',''],
    ['tipo','clase','s','batalla_arena'], ['refId','ref_id','s',''],
    ['trofeos','trofeos','n',0], ['xp','xp','n',0], ['detalle','detalle','s','']
  ], {
    filtroLocal: x => x && !x.ejemplo && x.tipo === 'batalla_arena' && x.personaId === p.id,
    filtroRemoto: row => row && row.clase === 'batalla_arena' && (dueno || row.persona_id === p.id),
    puedeEscribir: (id, row) => row && row.persona_id === p.id
  }));
  return defs;
}

function progresoVacio(row) {
  return row && !numero(row.trofeos) && !numero(row.xp) && !numero(row.monedas) &&
    !numero(row.gemas) && !(row.cartas && Object.keys(row.cartas).length) &&
    !(row.logros && row.logros.length) && !(row.cofres && row.cofres.some(Boolean)) && !row.ultimo_login;
}

async function ejecutarSync(silencioso) {
  const tok = await obtenerToken();
  if (!tok) {
    JM.sync.estado = 'local';
    if (!silencioso) JM.toast('Inicia sesión en tu panel para sincronizar tus datos');
    return false;
  }
  let S = JM.S;
  const p = JM.actual();
  if (!p) return false;
  let cambio = false, reintentar = false;
  const errores = [];
  try {
    const personas = await leerTabla('juego_personas');
    const presupuestos = await leerTabla('juego_presupuestos_personales');
    try {
      const pins = await JM.sbRpc('juego_pin_estado', {});
      if (pins.ok && Array.isArray(pins.data)) {
        JM.sync.pinsEstado = {};
        pins.data.forEach(x => { JM.sync.pinsEstado[x.persona_id] = !!x.tiene_pin; });
      }
    } catch (e) {}
    if (JM.S !== S || !JM.actual() || JM.actual().id !== p.id) return false;

    // Los montos reales del negocio solo se descargan con la cuenta del dueño.
    if (p.rol === 'dueno') {
      const privados = await leerTabla('juego_config', '&id=eq.default');
      const pagosPrivados = await leerTabla('juego_pagos', '&ambito=eq.negocio');
      if (JM.S !== S || !JM.actual() || JM.actual().id !== p.id) return false;
      const pagosConvertidos = pagosPrivados.map(row => ({
        id: row.id, ambito: row.ambito, personaId: row.persona_id, nombre: row.nombre,
        monto: numero(row.monto), frecuencia: row.frecuencia, dia: numero(row.dia),
        diaSemana: numero(row.dia_semana), activo: row.activo, ejemplo: false
      }));
      JM.finanzasPrivadas = { config: privados[0] ? copia(privados[0].datos) : null, pagos: pagosConvertidos };
      if (!S.modoReal) {
        if (privados[0] && privados[0].datos && Object.keys(privados[0].datos).length) {
          S.config = Object.assign(JM.configBase(), copia(privados[0].datos));
          cambio = true;
        }
        pagosConvertidos.forEach(remoto => {
          const local = S.personal.pagos.find(x => x.id === remoto.id);
          if (local) Object.assign(local, remoto, { ejemplo: !!local.ejemplo });
          else S.personal.pagos.push(Object.assign({}, remoto, { ejemplo: !!S.ejemploActivo }));
        });
        cambio = true;
        try { localStorage.setItem(JM.KEY, JSON.stringify(S)); } catch (_) {}
      }
    }

    // Un teléfono nuevo recupera los datos reales si esta persona ya empezó con ellos.
    if (!S.modoReal && presupuestos.some(x => x.persona_id === p.id)) {
      aplicandoNube = true;
      try { JM.empezarDatosReales(); } finally { aplicandoNube = false; }
      cambio = true;
    }
    // Sincroniza inventario real (18 productos) desde Supabase sin exponer costos a Mario
    try {
      const basePorId = {};
      if (JM.INVENTARIO_REAL_BASE) JM.INVENTARIO_REAL_BASE().forEach(x => { basePorId[x.id] = x; });
      if (p.rol === 'dueno') {
        const prods = await leerTabla('productos', '&estado=eq.activo');
        if (Array.isArray(prods) && prods.length) {
          S.equipos = prods.map(row => {
            const d = row.data || {};
            const base = basePorId[row.id] || {};
            const foto = (Array.isArray(d.fotos) && d.fotos[0]) || base.img || 'img/campana/c10-cuadrado.jpg';
            return {
              id: row.id,
              nombre: d.nombre || base.nombre || row.id,
              modelo: d.nombre || d.modelo || base.nombre || row.id,
              capacidad: d.capacidad || base.capacidad || '',
              color: d.color || base.color || '',
              precio: numero(d.precio) || base.precio || 0,
              stock: numero(d.stock) || 1,
              categoria: d.categoria || base.categoria || 'celulares',
              consigna: !!d.consigna,
              compania: d.compania || base.compania || '',
              bateria: d.bateria != null ? d.bateria : (base.bateria ?? null),
              garantia: base.garantia || (d.garantiaDias ? d.garantiaDias + ' días' : ''),
              img: base.img || foto,
              foto: foto,
              fechaEntrada: String(d.creado || '2026-12-30').slice(0, 10),
              estatus: 'disponible',
              metaSeguro: base.metaSeguro !== undefined ? base.metaSeguro : !/sin señal|imei reportado/i.test(String(d.descripcion || '')),
              ejemplo: false
            };
          });
          cambio = true;
        }
      } else {
        const catRes = await JM.sbRpc('catalogo_empleado', {});
        if (catRes.ok && Array.isArray(catRes.data) && catRes.data.length) {
          const vistos = new Map();
          catRes.data.forEach(c => {
            const pid = c.producto_id;
            const base = basePorId[pid] || {};
            if (vistos.has(pid)) { vistos.get(pid).stock += 1; return; }
            vistos.set(pid, {
              id: pid,
              nombre: c.nombre || base.nombre || pid,
              modelo: c.nombre || c.modelo || base.nombre || pid,
              capacidad: c.capacidad || base.capacidad || '',
              color: c.color || base.color || '',
              precio: numero(c.precio_publico) || base.precio || 0,
              stock: 1,
              categoria: c.categoria || base.categoria || 'celulares',
              consigna: /^inv20261230-c/.test(pid),
              compania: (c.compania || base.compania || '').trim(),
              bateria: c.bateria != null ? c.bateria : (base.bateria ?? null),
              garantia: base.garantia || (c.garantia_dias ? c.garantia_dias + ' días' : ''),
              img: base.img || c.foto || 'img/campana/c10-cuadrado.jpg',
              foto: c.foto || base.img || 'img/campana/c10-cuadrado.jpg',
              fechaEntrada: '2026-12-30',
              estatus: 'disponible',
              metaSeguro: base.metaSeguro !== undefined ? base.metaSeguro : !/sin señal|imei reportado/i.test(String(c.descripcion || '')),
              ejemplo: false
            });
          });
          S.equipos = Array.from(vistos.values());
          cambio = true;
        }
      }
    } catch (_) {}

    if (!S.modoReal) {
      JM.sync.estado = 'conectado';
      JM.sync.ultimoSync = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
      if (!silencioso) JM.toast('Los datos de ejemplo no se suben. Empieza con tus datos reales en Ajustes para sincronizar.');
      return true;
    }

    personas.forEach(row => {
      const existente = S.equipo.find(x => x.id === row.id);
      if (!existente) {
        S.equipo.push({
          id: row.id, nombre: row.nombre, rol: row.rol, sucursalId: row.sucursal_id,
          activo: row.activo, codigoEnlace: row.codigo_enlace, reclutadoPor: row.reclutado_por,
          ajustePuntos: row.ajuste_puntos || 0, ejemplo: false
        });
        JM.juegoDe(row.id);
        JM.pfDe(row.id);
        cambio = true;
      }
    });
    const idsPersonas = new Set(personas.map(x => x.id));
    S.nubeV6 = S.nubeV6 || {};
    const bases = S.nubeV6[p.id] = S.nubeV6[p.id] || {};
    const defs = definiciones(p);
    // El presupuesto indica a otros teléfonos que ya se usan datos reales; se sube al final.
    defs.push(defs.splice(defs.findIndex(d => d.nombre === 'presupuesto'), 1)[0]);

    for (const c of defs) {
      try {
        const remoto = await leerTabla(c.tabla);
        let costos = [];
        if (c.ventas && p.rol === 'dueno') costos = await leerTabla('juego_ventas_costos');
        if (JM.S !== S || !JM.actual() || JM.actual().id !== p.id) return false;

        const R = new Map();
        remoto.filter(row => !c.filtroRemoto || c.filtroRemoto(row)).forEach(row => {
          let data = row;
          if (c.ventas && p.rol === 'dueno') {
            const co = costos.find(x => x.venta_id === row.id);
            data = Object.assign({}, row, { costo: co ? co.costo : 0, ganancia_accesorio: co ? co.ganancia_accesorio : 0 });
            row = Object.assign({}, data, { _sinCosto: !co });
          }
          R.set(String(row[c.pk]), { row: filaNormal(c, data), sinCosto: !!row._sinCosto });
        });
        const localAhora = () => {
          const arr = c.leerLocal ? c.leerLocal() : (c.get() || []);
          return new Map(arr.filter(x => x && !x.ejemplo && (!c.filtroLocal || c.filtroLocal(x)))
            .map(x => [String(x[c.localId]), x]));
        };
        const L = localAhora();
        const B = bases[c.nombre] = bases[c.nombre] || {};
        const ids = new Set([...L.keys(), ...R.keys(), ...Object.keys(B)]);

        for (const id of ids) {
          if (JM.S !== S || !JM.actual() || JM.actual().id !== p.id) return false;
          const obj = localAhora().get(id);
          const l = obj ? aFila(c, obj) : undefined;
          const rr = R.get(id);
          const r = rr ? rr.row : undefined;
          const tieneBase = Object.prototype.hasOwnProperty.call(B, id);
          const b = B[id];
          const puede = c.puedeEscribir ? c.puedeEscribir(id, l || r) : true;
          let accion = 'nada';

          if (igual(l, r)) accion = 'igual';
          else if (!l && r) {
            accion = c.borrar && tieneBase && igual(b, r) && puede ? 'borrarNube' : 'bajar';
          } else if (l && !r) {
            if (c.borrar && tieneBase && igual(b, l)) accion = 'borrarLocal';
            else accion = puede ? 'subir' : 'nada';
          } else if (!puede) accion = 'bajar';
          else if (tieneBase && igual(l, b)) accion = 'bajar';
          else if (tieneBase && igual(r, b)) accion = 'subir';
          else if (!tieneBase && c.nombre === 'progreso' && progresoVacio(r) && !progresoVacio(l)) accion = 'subir';
          else if (!tieneBase && c.nombre === 'config' && r && (!r.datos || !Object.keys(r.datos).length)) accion = 'subir';
          else {
            if (tieneBase) {
              S.conflictosNube = S.conflictosNube || [];
              S.conflictosNube.push({ tabla: c.tabla, id, fecha: new Date().toISOString(), local: copia(l), nube: copia(r) });
              S.conflictosNube = S.conflictosNube.slice(-30);
            }
            accion = 'bajar';
          }

          if (c.ventas && puede && rr && rr.sinCosto && l && accion !== 'borrarLocal') accion = 'subir';

          if (accion === 'subir') {
            if (c.ventas) {
              if (!idsPersonas.has(l.vendedor_id) || (l.enlace_asesor_id && !idsPersonas.has(l.enlace_asesor_id))) {
                errores.push('Venta con una persona que no está registrada en la nube');
                continue;
              }
              const venta = copia(l);
              const costo = { venta_id: l.id, costo: venta.costo, ganancia_accesorio: venta.ganancia_accesorio };
              delete venta.costo; delete venta.ganancia_accesorio;
              await escribir('juego_ventas', venta);
              await escribir('juego_ventas_costos', costo);
            } else {
              await escribir(c.tabla, l);
            }
            B[id] = copia(l);
          } else if (accion === 'bajar') {
            // El usuario pudo editar mientras se guardaban otros registros.
            const actual = localAhora().get(id);
            if (!igual(actual ? aFila(c, actual) : undefined, l)) { reintentar = true; continue; }
            if (c.poner) c.poner(id, r);
            else {
              const arr = c.get();
              const existente = arr.find(x => String(x[c.localId]) === id);
              if (existente) { deFila(c, r, existente); existente.ejemplo = false; }
              else arr.push(deFila(c, r, null));
            }
            B[id] = copia(r);
            cambio = true;
          } else if (accion === 'borrarNube') {
            const borrados = await peticion(c.tabla + '?' + c.pk + '=eq.' + encodeURIComponent(id), {
              method: 'DELETE', headers: { Prefer: 'return=representation' }
            });
            if (!Array.isArray(borrados) || !borrados.length) {
              const comprobar = await leerTabla(c.tabla, '&' + c.pk + '=eq.' + encodeURIComponent(id));
              if (comprobar.length) throw new Error('No se pudo borrar en la nube');
            }
            delete B[id];
          } else if (accion === 'borrarLocal') {
            c.quitar(id); delete B[id]; cambio = true;
          } else if (accion === 'igual') {
            if (l) B[id] = copia(l); else delete B[id];
          }
        }
      } catch (e) {
        errores.push(e.message || String(e));
      }
    }
    if (JM.S === S) {
      try { localStorage.setItem(JM.KEY, JSON.stringify(S)); } catch (e) { errores.push('No se pudo guardar en este teléfono'); }
    }
    JM.sync.estado = errores.length ? 'error' : 'conectado';
    if (!errores.length) JM.sync.ultimoSync = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    JM.sync.errores = errores;
    if (!silencioso) {
      JM.toast(errores.length ? 'No se pudo sincronizar todo. Tus datos siguen guardados en este teléfono.' : 'Datos sincronizados con la nube');
    }
    if ((cambio || !silencioso) && JM.render) {
      const modal = document.getElementById('modal');
      if (!modal || modal.hidden) JM.render();
    }
    if (reintentar) programarNube();
    return !errores.length;
  } catch (e) {
    JM.sync.estado = navigator.onLine ? 'error' : 'offline';
    JM.sync.errores = [e.message || String(e)];
    if (!silencioso) JM.toast('No se pudo sincronizar ahora. Tus datos siguen guardados en este teléfono.');
    if (cambio && JM.S === S) {
      try { localStorage.setItem(JM.KEY, JSON.stringify(S)); } catch (_) {}
    }
    return false;
  }
}

function sincronizarNube(silencioso) {
  const resultado = colaNube.catch(() => false).then(() => ejecutarSync(silencioso));
  colaNube = resultado.catch(() => false);
  return resultado;
}
JM.cargarDeNube = function (silencioso) { return sincronizarNube(silencioso); };
JM.migrarLocalANube = function () { return sincronizarNube(false); };

// Auto-sync suave al guardar (offline-first: primero localStorage, luego nube si hay sesión)
const origGuardar = JM.guardar;
let syncTimer = null;
function programarNube() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { sincronizarNube(true); }, 4500);
}
JM.guardar = function () {
  origGuardar.apply(this, arguments);
  if (!aplicandoNube && JM.sync.token && navigator.onLine) programarNube();
};

/* ---------- 4. "Qué hago ahora" (1 toque) ---------- */
JM.siguientePaso = function (p) {
  const j = JM.juegoDe(p.id);
  const idxCofre = (j.cofres || []).findIndex(c => c && c.estado === 'listo');
  if (idxCofre >= 0) {
    return {
      kicker: 'Recompensa lista',
      titulo: 'Abre tu cofre listo',
      desc: 'Ya terminó de desbloquearse. Ábrelo en un toque para sumar cartas y monedas.',
      cta: 'Abrir cofre',
      attr: 'data-abrir-cofre="' + idxCofre + '"'
    };
  }
  if (j.ultimoLogin !== JM.hoy()) {
    return {
      kicker: 'Premio del día',
      titulo: 'Reclama tu premio diario',
      desc: 'Un toque para sumar monedas hoy y cuidar tu racha.',
      cta: 'Reclamar ahora',
      attr: 'data-accion="reclamar-login"'
    };
  }
  const misiones = p.rol === 'dueno'
    ? JM.misionesDuenoHoy(p.id).filter(t => !JM.cumplida(t.id, p.id, JM.hoy()))
    : JM.misionesDe(p.id, JM.hoy()).filter(t => t.frecuencia !== 'semanal' && !t.opcional && !JM.cumplida(t.id, p.id, JM.hoy()));
  if (misiones.length) {
    const m = misiones[0];
    return {
      kicker: 'Siguiente jugada · +' + m.puntos + ' pts',
      titulo: m.titulo,
      desc: m.paso || m.desc || 'Haz esta jugada rápida para subir trofeos y acercar tu siguiente cofre.',
      cta: 'Hacerlo ahora',
      attr: 'data-ir="jugar"'
    };
  }
  return {
    kicker: 'Día al corriente',
    titulo: 'Registra una venta o gasto rápido',
    desc: 'Ya cumpliste tus misiones de hoy. Ya puedes hacer misiones secundarias.',
    cta: p.rol === 'dueno' ? 'Registrar venta' : 'Ir a Mi dinero',
    attr: p.rol === 'dueno' ? 'data-ir="registrar"' : 'data-ir="personal"'
  };
};

/* ---------- 5. Lobby simplificado (principio: juego ligero + revelación progresiva) ---------- */
const origInicio = JM.vistaInicio;
JM.vistaInicio = function (p) {
  aplicarModo();
  JM.actualizarCofres(p.id);
  const j = JM.juegoDe(p.id);
  const arInfo = JM.arenaActual(j.trofeos);
  const ar = arInfo.arena, sig = arInfo.siguiente;
  const pctArena = sig ? JM.clamp((j.trofeos - ar.trofeos) / (sig.trofeos - ar.trofeos) * 100, 0, 100) : 100;
  const racha = JM.racha(p.id);
  const paso = JM.siguientePaso(p);
  const tope = JM.estadoTope(p.id);
  const loginPend = j.ultimoLogin !== JM.hoy();
  const diaLogin = j.loginRacha || 0;

  let html = JM.hud(p);

  // Avisos importantes (tope / pagos próximos)
  if (JM.avisosV3) html += JM.avisosV3(p);

  // Hero compacto: Arena + Racha
  html += '<section class="hero">' +
    '<div class="lobby-top"><div><div class="kicker fut">Arena ' + ar.num + ' · ' + JM.ligaDe(j.trofeos).liga.nombre + '</div>' +
    '<div class="nivel fut">' + ar.nombre + '</div>' +
    '<div class="sub">' + (sig ? 'Faltan ' + (sig.trofeos - j.trofeos) + ' trofeos para ' + sig.nombre : 'Arena máxima alcanzada') + '</div>' +
    '<div class="streak-pill">' + JM.ICO.llama + ' Racha de ' + racha + (racha === 1 ? ' día' : ' días') + '</div></div>' +
    '<div class="arena-crest">' + JM.ICO.arena + '</div></div>' +
    '<div class="barra clara" style="margin-top:10px"><i data-w="' + pctArena + '"></i></div>' +
    '</section>';

  // Tarjeta principal de 1 toque: QUÉ HAGO AHORA
  html += '<section class="ahora-card">' +
    '<div class="ahora-kicker">Qué hago ahora</div>' +
    '<div class="ahora-titulo">' + JM.esc(paso.titulo) + '</div>' +
    '<p class="ahora-desc">' + JM.esc(paso.desc) + '</p>' +
    '<button class="ahora-btn" ' + paso.attr + '><span>' + JM.esc(paso.cta) + '</span><span class="ahora-tag">1 toque</span></button>' +
    '</section>';

  // Acciones rápidas claras (2 botones)
  html += '<div class="grid2" style="margin:8px 0">' +
    '<button class="btn" data-ir="jugar">Misiones y partidas</button>' +
    (p.rol === 'dueno'
      ? '<button class="btn sec" data-ir="supervision">Supervisión</button>'
      : '<button class="btn sec" data-ir="personal">Mi dinero (' + JM.money(Math.max(0, tope.restante)) + ')</button>') +
    '</div>';

  // Asesor externo: enlace personal siempre a la mano
  if (p.rol === 'asesor_externo' && p.codigoEnlace) {
    const link = 'https://mobstarcenter.com/?asesor=' + p.codigoEnlace;
    html += '<section class="card"><h2 class="fut">Tu enlace personal de ventas</h2>' +
      '<p class="muted" style="margin:0">Cada venta por este enlace se acredita a tu cuenta y suma trofeos.</p>' +
      '<div class="enlace-box"><code>' + JM.esc(link) + '</code><button class="check" data-copiar-texto="' + JM.esc(link) + '">Copiar</button></div></section>';
  }

  // Revelación progresiva: todo lo secundario guardado limpio en <details>
  let mas = '';
  // Cofres
  mas += '<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">' +
    '<b style="font-size:13px">Cofres</b><button class="btn mini sec" data-ir="clan" data-subtab="ruleta">Ruleta (' + (j.girosRuleta || 0) + ')</button></div>' +
    '<div class="cofres-grid">' + j.cofres.map((c, idx) => {
      if (!c) return '<div class="cofre-slot vacio"><span>Libre</span></div>';
      const def = JM.COFRES[c.tipo] || JM.COFRES.madera;
      const rest = c.estado === 'abriendo' ? Math.max(0, c.desbloqueaEn - Date.now()) : 0;
      const cta = c.estado === 'listo'
        ? '<button class="cofre-cta" data-abrir-cofre="' + idx + '">Abrir</button>'
        : (c.estado === 'abriendo'
          ? '<small class="timer" data-hasta="' + c.desbloqueaEn + '">' + JM.formatoTiempo(rest) + '</small>'
          : '<button class="cofre-cta sec" data-iniciar-cofre="' + idx + '">Desbloquear</button>');
      return '<div class="cofre-slot ' + def.clase + ' ' + c.estado + '" ' + (c.estado === 'listo' ? 'data-abrir-cofre="' + idx + '"' : '') + '>' +
        JM.svgCofre(c.tipo, false) + '<b>' + def.nombre.replace('Cofre de ', '') + '</b>' + cta + '</div>';
    }).join('') + '</div></div>';

  // Mi dinero resumen
  mas += '<div class="item" style="padding:8px 0;border-top:1px solid #F0ECFA"><div><b>Mi dinero · tope de hoy</b><small>' + JM.money(tope.gastado) + ' de ' + JM.money(tope.tope) + '</small></div>' +
    '<button class="btn mini" data-ir="personal" data-ptab="tope">Gasté</button></div>';

  // Dueño: Cochinito + Pronóstico rápido
  if (p.rol === 'dueno') {
    const c = JM.cochinito();
    const f = JM.pronosticoDueno();
    mas += '<div class="item" style="padding:8px 0;border-top:1px solid #F0ECFA"><div><b>Cochinito · Nivel ' + c.actualNivel.n + '</b><small>' + JM.money(c.actualNivel.avance) + ' de ' + JM.money(c.actualNivel.meta) + '</small></div>' +
      '<button class="btn mini sec" data-ir="finanzas">Finanzas</button></div>';
    mas += '<div class="item" style="padding:8px 0;border-top:1px solid #F0ECFA"><div><b>Pronóstico del mes</b><small>' + (f.cierre >= 0 ? 'Cierre estimado +' + JM.money(f.cierre) : 'Cierre estimado -' + JM.money(-f.cierre)) + '</small></div>' +
      '<button class="btn mini sec" data-ir="personal" data-ptab="pronostico">Ver</button></div>';
  }

  // Premio diario
  mas += '<div style="padding-top:8px;border-top:1px solid #F0ECFA"><b style="font-size:12px">Premio diario (Día ' + Math.min(7, diaLogin + (loginPend ? 1 : 0)) + '/7)</b>' +
    (loginPend ? ' <button class="btn mini" data-accion="reclamar-login" style="margin-left:6px">Reclamar</button>' : ' <span class="muted">Reclamado hoy</span>') + '</div>';

  // Estado nube
  const syncCls = JM.sync.estado === 'conectado' ? 'ok' : (JM.sync.estado === 'offline' ? 'off' : '');
  const syncLbl = JM.sync.estado === 'conectado'
    ? 'Nube activa' + (JM.sync.ultimoSync ? ' · ' + JM.sync.ultimoSync : '')
    : (JM.sync.estado === 'offline' ? 'Sin conexión (guardado local)' : 'Guardado en este teléfono');
  mas += '<div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;margin-top:8px;border-top:1px solid #F0ECFA">' +
    '<span class="sync-pill ' + syncCls + '">' + syncLbl + '</span>' +
    '<button class="btn mini sec" data-accion="migrar-nube">Sincronizar</button></div>';

  html += '<details class="mas-detalles"><summary>Ver más (cofres, dinero y nube)</summary>' + mas + '</details>';
  return html;
};

/* ---------- 6. En Ajustes > Equipo: gestión de PINs en la app + Nube (solo dueño) ---------- */
const origAjustes = JM.vistaAjustes;
if (origAjustes) {
  JM.vistaAjustes = function (p) {
    let html = origAjustes.apply(this, arguments);
    if (p.rol === 'dueno') {
      const filasPin = JM.S.equipo.filter(x => x.activo).map(x => {
        const tiene = !!JM.sync.pinsEstado[x.id];
        return '<div class="item" style="flex-direction:column;align-items:stretch;gap:6px">' +
          '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + JM.esc(x.nombre) + ' (' + JM.ROLES[x.rol] + ')</b>' +
          '<span class="sync-pill ' + (tiene ? 'ok' : 'off') + '">' + (tiene ? 'PIN activo' : 'Sin PIN') + '</span></div>' +
          '<div class="pin-fila"><input type="password" inputmode="numeric" maxlength="6" placeholder="Nuevo PIN (4 a 6 dígitos)" id="pin_' + x.id + '">' +
          '<button class="btn mini" data-accion="guardar-pin" data-id="' + x.id + '">Guardar PIN</button></div></div>';
      }).join('');
      const extUrl = location.origin + location.pathname + '?modo=externo';
      html += '<section class="card"><h2 class="fut">PINs de acceso y nube</h2>' +
        '<p class="muted" style="margin:0 0 8px">Tú eliges y cambias cada PIN aquí. Nunca se muestran ni se envían por mensaje.</p>' +
        '<div class="lista">' + filasPin + '</div>' +
        '<div style="margin-top:12px;padding-top:10px;border-top:1px solid #EFEAF9">' +
        '<b style="font-size:12.5px">Enlace separado para asesores externos</b>' +
        '<p class="muted" style="margin:4px 0 6px">Los asesores externos entran aquí, nunca al panel de inventario de Mario.</p>' +
        '<div class="enlace-box"><code>' + JM.esc(extUrl) + '</code><button class="check" data-copiar-texto="' + JM.esc(extUrl) + '">Copiar</button></div></div>' +
        '<div style="margin-top:12px"><button class="btn sec" data-accion="migrar-nube">Subir mis datos locales a la nube</button></div></section>';
    }
    return html;
  };
}

/* ---------- 7. Ocultar cambio de perfil cuando ?modo= está bloqueado ---------- */
const origRender = JM.render;
JM.render = function () {
  aplicarModo();
  origRender.apply(this, arguments);
  if (MODO === 'mario' || MODO === 'externo' || MODO === 'dueno') {
    document.querySelectorAll('[data-accion="cambiar-perfil"], [data-perfil]').forEach(el => {
      el.style.display = 'none';
    });
  }
};

/* ---------- 8. Eventos v4 ---------- */
document.addEventListener('click', async function (e) {
  const el = e.target.closest('[data-accion]');
  if (!el) return;
  const acc = el.dataset.accion;
  if (acc === 'migrar-nube') {
    e.stopImmediatePropagation();
    await JM.migrarLocalANube();
    return;
  }
  if (acc === 'guardar-pin') {
    e.stopImmediatePropagation();
    const pid = el.dataset.id;
    const inp = document.getElementById('pin_' + pid);
    const pin = inp ? inp.value.trim() : '';
    if (!/^[0-9]{4,6}$/.test(pin)) {
      JM.toast('El PIN debe tener entre 4 y 6 números');
      return;
    }
    const r = await JM.sbRpc('juego_pin_guardar', { p_persona_id: pid, p_pin: pin });
    if (r.ok) {
      if (inp) inp.value = '';
      JM.sync.pinsEstado[pid] = true;
      JM.toast('PIN guardado con cifrado en Supabase');
      JM.render();
    } else if (r.sinSesion) {
      JM.toast('Abre desde tu panel con sesión iniciada para guardar el PIN en la nube');
    } else {
      JM.toast('No se pudo guardar el PIN (' + (r.status || 'error') + ')');
    }
    return;
  }
}, true);

window.addEventListener('online', () => { JM.cargarDeNube(true); });
document.addEventListener('visibilitychange', function () {
  if (!document.hidden && JM.S && JM.S.modoReal) JM.cargarDeNube(true);
});
window.addEventListener('offline', () => { JM.sync.estado = 'offline'; JM.render(); });

// Arranque inicial: si viene ?modo=, entra directo al rol bloqueado sin mostrar 'Elige tu perfil'
aplicarModo();
if (MODO) {
  const v = params.get('vista');
  JM.ui.vista = v || 'inicio';
  JM.render();
}
setTimeout(() => { JM.cargarDeNube(true); }, 600);

})(window.JM);
