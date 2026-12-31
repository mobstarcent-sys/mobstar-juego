'use strict';
/* ==========================================================================
   Panel de operaciones — plantilla. La marca, el catálogo y la Configuración
   viven en datos (bloque #defaults + localStorage), no en el código.
   ========================================================================== */
const DEF = JSON.parse(document.getElementById('defaults').textContent);
const KEY = DEF.app.storageKey;
const V1KEY = DEF.app.v1Key;
const SKEY = KEY + '.sesion';
const IKEY = KEY + '.intentos';   /* intentos fallidos de PIN y bloqueos temporales */
const AKEY = KEY + '.actividad';  /* última actividad (bloqueo por inactividad) */
const MOTIVO_RESCATE = 'Cliente dejó de responder (tras 2 seguimientos)';

/* ---------- utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const num = v => { if (typeof v === 'number') return isFinite(v) ? v : 0; const n = parseFloat(String(v ?? '').replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; };
const numOrNull = v => (v === '' || v === null || v === undefined) ? null : num(v);
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const telKey = t => String(t || '').replace(/\D/g, '').slice(-10);
const sum = (a, f) => a.reduce((s, x) => s + (f ? (Number(f(x)) || 0) : (Number(x) || 0)), 0);
const ic = (n, c = '') => `<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
let RELOJ = null, PAUSA_GUARDADO = false, USUARIO_FORZADO = null; /* usados por el generador de demostración */
const nowISO = () => (RELOJ !== null ? new Date(RELOJ) : new Date()).toISOString();

let db;
const cfg = () => db.config;
const LOC = () => cfg().locale || 'es-MX';
let _mf = null, _mfKey = '';
function money(n, dec) {
  const k = LOC() + cfg().moneda + (dec ? 1 : 0);
  if (_mfKey !== k) { _mf = { a: new Intl.NumberFormat(LOC(), { style: 'currency', currency: cfg().moneda || 'MXN', maximumFractionDigits: 0 }), b: new Intl.NumberFormat(LOC(), { style: 'currency', currency: cfg().moneda || 'MXN', minimumFractionDigits: 2, maximumFractionDigits: 2 }) }; _mfKey = k; }
  const v = Number(n) || 0;
  return (dec || Math.abs(v - Math.round(v)) > 0.004 ? _mf.b : _mf.a).format(v);
}
const money0 = n => { const v = Math.round(Number(n) || 0); return new Intl.NumberFormat(LOC(), { style: 'currency', currency: cfg().moneda || 'MXN', maximumFractionDigits: 0 }).format(v); };
const pct = (x, d = 1) => (x === null || x === undefined || !isFinite(x)) ? '—' : (x * 100).toLocaleString(LOC(), { maximumFractionDigits: d, minimumFractionDigits: 0 }) + ' %';
const nfmt = (x, d = 1) => (x === null || x === undefined || !isFinite(x)) ? '—' : Number(x).toLocaleString(LOC(), { maximumFractionDigits: d });

/* ---------- fechas: se guardan en UTC, se muestran y agrupan en la zona configurada ---------- */
const TZ = () => cfg().zonaHoraria || 'America/Mexico_City';
const _pf = {};
function partsTZ(d) {
  const tz = TZ();
  if (!_pf[tz]) _pf[tz] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
  const o = {}; _pf[tz].formatToParts(d).forEach(p => o[p.type] = p.value); if (o.hour === '24') o.hour = '00'; return o;
}
const dayKey = iso => { if (!iso) return ''; const p = partsTZ(new Date(iso)); return `${p.year}-${p.month}-${p.day}`; };
const todayKey = () => dayKey(nowISO());
function addDays(key, n) { const [y, m, d] = key.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); }
function daysBetween(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }
const dow = key => new Date(key + 'T12:00:00Z').getUTCDay();
const daysInMonth = key => { const [y, m] = key.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); };
function tzOffsetMs(d) { const p = partsTZ(d); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - Math.floor(d.getTime() / 60000) * 60000; }
function fromLocal(v) {
  if (!v) return nowISO();
  const [a, b] = v.split('T'); const [y, m, d] = a.split('-').map(Number); const [h, mi] = (b || '12:00').split(':').map(Number);
  const g = Date.UTC(y, m - 1, d, h || 0, mi || 0); let t = g - tzOffsetMs(new Date(g)); t = g - tzOffsetMs(new Date(t));
  return new Date(t).toISOString();
}
function toLocalInput(iso) { const p = partsTZ(new Date(iso || nowISO())); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }
function fmtFecha(iso, conHora = true) {
  if (!iso) return '—';
  const o = { timeZone: TZ(), weekday: 'short', day: 'numeric', month: 'short' };
  if (conHora) { o.hour = 'numeric'; o.minute = '2-digit'; }
  return new Intl.DateTimeFormat(LOC(), o).format(new Date(iso)).replace(/\.,/g, ',');
}
function fmtDia(key, o = { weekday: 'short', day: 'numeric', month: 'short' }) { return new Intl.DateTimeFormat(LOC(), Object.assign({ timeZone: 'UTC' }, o)).format(new Date(key + 'T12:00:00Z')); }
function fmtHora(iso) { return new Intl.DateTimeFormat(LOC(), { timeZone: TZ(), hour: 'numeric', minute: '2-digit' }).format(new Date(iso)); }
function minsSince(iso) { return iso ? Math.max(0, (Date.now() - Date.parse(iso)) / 60000) : 0; }
/* ---------- horario estructurado por día (0 = domingo). Los SLA cuentan solo minutos en horario ---------- */
const DIAS_SEM = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const horarioDia = i => { const h = (cfg().horarioSemana || [])[i] || {}; return /^\d{1,2}:\d{2}$/.test(h.abre || '') && /^\d{1,2}:\d{2}$/.test(h.cierra || '') && h.cierra > h.abre ? h : null; };
const horarioConfigurado = () => [0, 1, 2, 3, 4, 5, 6].some(horarioDia);
function minsHabiles(desdeISO, hastaMs) {
  if (!desdeISO) return 0;
  const a = Date.parse(desdeISO), b = hastaMs === undefined ? Date.now() : hastaMs;
  if (!(b > a)) return 0;
  if (!horarioConfigurado()) return (b - a) / 60000;
  let tot = 0, k = dayKey(new Date(a).toISOString()); const fin = dayKey(new Date(b).toISOString());
  for (let n = 0; k <= fin && n < 120; n++, k = addDays(k, 1)) {
    const h = horarioDia(dow(k)); if (!h) continue;
    const ab = Date.parse(fromLocal(`${k}T${h.abre.padStart(5, '0')}`)), ci = Date.parse(fromLocal(`${k}T${h.cierra.padStart(5, '0')}`));
    const x = Math.max(a, ab), y = Math.min(b, ci); if (y > x) tot += (y - x) / 60000;
  }
  return tot;
}
function horarioTexto() {
  if (cfg().horario) return cfg().horario;
  if (!horarioConfigurado()) return '';
  const g = []; for (let i = 1; i <= 7; i++) { const d = i % 7, h = horarioDia(d), t = h ? `${h.abre}–${h.cierra}` : 'cerrado'; const last = g[g.length - 1]; if (last && last.t === t) last.b = d; else g.push({ a: d, b: d, t }); }
  return g.map(x => `${DIAS_SEM[x.a].slice(0, 3)}${x.a !== x.b ? '–' + DIAS_SEM[x.b].slice(0, 3) : ''} ${x.t}`).join(' · ');
}
function dur(min) {
  min = Math.max(0, Math.round(min));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60); if (h < 24) return `${h} h ${min % 60 ? (min % 60) + ' min' : ''}`.trim();
  const d = Math.floor(h / 24); return `${d} d ${h % 24 ? (h % 24) + ' h' : ''}`.trim();
}

/* ---------- toast ---------- */
let _tt;
let TOAST_FIJO = 0; /* tras un error de guardado, un aviso de éxito no lo tapa */
function toast(msg, bad, fijo) { if (!bad && Date.now() < TOAST_FIJO) return; if (fijo) TOAST_FIJO = Date.now() + 6000; const t = $('#toast'); t.textContent = msg; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(_tt); _tt = setTimeout(() => t.className = 'toast', fijo ? 7000 : bad ? 4200 : 2600); }

/* ---------- base de datos ---------- */
function emptyDB() {
  return { schema: 2, app: 'PanelOperaciones', folio: 0, config: clone(DEF.config), usuarios: clone(DEF.usuarios), productos: [], kits: [], pedidos: [], pagos: [], clientes: [], movimientos: [], gastos: [], cortes: [], bitacora: [], modoPrueba: false, demo: false, creado: nowISO() };
}
function deepMerge(base, over) {
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (base && typeof base === 'object') {
    const o = Object.assign({}, base);
    if (over && typeof over === 'object' && !Array.isArray(over)) for (const k of Object.keys(over)) o[k] = (k in base) ? deepMerge(base[k], over[k]) : over[k];
    return o;
  }
  return over === undefined ? base : over;
}
function sanitizeDB(d) {
  const e = emptyDB();
  if (!d || typeof d !== 'object') return e;
  const o = Object.assign(e, d);
  o.config = deepMerge(clone(DEF.config), d.config || {});
  ['usuarios', 'productos', 'kits', 'pedidos', 'pagos', 'clientes', 'movimientos', 'gastos', 'cortes', 'bitacora'].forEach(k => { if (!Array.isArray(o[k])) o[k] = k === 'usuarios' ? clone(DEF.usuarios) : []; });
  if (!o.usuarios.some(u => u.rol === 'dueno')) o.usuarios.unshift(clone(DEF.usuarios[0]));
  o.folio = Math.max(Number(o.folio) || 0, ...o.pedidos.map(p => Number(p.num) || 0), 0);
  o.productos.forEach(p => { if (!Array.isArray(p.unidades)) p.unidades = []; if (!Array.isArray(p.modelosCompatibles)) p.modelosCompatibles = []; if (!Array.isArray(p.solicitudes)) p.solicitudes = []; p.stock = Number(p.stock) || 0; });
  o.pedidos.forEach(p => {
    if (!Array.isArray(p.items)) p.items = []; if (!p.stockAplicado) p.stockAplicado = { q: {}, u: [] };
    /* 1ª respuesta: solo cuenta en pedidos que entraron "sin confirmar" (los creados ya confirmados no se miden) */
    if (p.recibidoSinConfirmar === undefined) p.recibidoSinConfirmar = p.estado === 'enviado' || !!(p.primeraRespuestaEn && p.primeraRespuestaEn !== p.creadoEn);
  });
  /* “Cliente no respondió” ya no está en la lista general: solo existe al marcar Perdido tras el rescate 2 */
  o.config.motivosPerdida = (o.config.motivosPerdida || []).filter(m => m !== 'Cliente no respondió' && m !== MOTIVO_RESCATE);
  o.pedidos.forEach(p => { if (p.motivoPerdida === 'Cliente no respondió') p.motivoPerdida = MOTIVO_RESCATE; });
  if (o.config.sla) delete o.config.sla.rescatePerdido;
  /* Meses sin intereses (MP Point): se agrega UNA vez a configuraciones guardadas que no lo tienen (sin duplicar;
     si el dueño lo borra después, no se vuelve a agregar) */
  if (!o.config.msiAgregado) {
    const mp = Array.isArray(o.config.metodosPago) ? o.config.metodosPago : (o.config.metodosPago = []);
    const def = (DEF.config.metodosPago || []).find(m => m.msi);
    if (def && !mp.some(m => m && (m.msi || m.id === def.id))) { const i = mp.findIndex(m => m && m.id === 'terminal'); mp.splice(i >= 0 ? i + 1 : mp.length, 0, clone(def)); }
    o.config.msiAgregado = true;
  }
  /* Reparación: "Cobrado" solo aplica sin saldo. Un pedido Cobrado que aún debe dinero regresa a su estado
     anterior razonable (el de antes de pasar a Cobrado, si era del flujo confirmado; si no, Confirmado) y queda en bitácora. */
  const reparados = [];
  const pagSum = {}; o.pagos.forEach(x => { if (x && x.pedidoId) pagSum[x.pedidoId] = (pagSum[x.pedidoId] || 0) + (Number(x.monto) || 0); });
  o.pedidos.forEach(p => {
    if (p.estado !== 'cobrado') return;
    let T; try { T = total(p); } catch (err) { return; }
    const S = Math.round((T - (pagSum[p.id] || 0)) * 100) / 100;
    if (!(S > 0.009)) return;
    const nom = Object.fromEntries(ESTADOS.map(e => [e.n, e.id]));
    const ult = o.bitacora.filter(b => b && b.entidadId === p.id && /^Estado: .+ → Cobrado$/.test(b.accion || '')).pop();
    const ant = ult ? nom[(ult.accion.match(/^Estado: (.+) → Cobrado$/) || [])[1]] : '';
    const prev = ant && CONF.has(ant) && ant !== 'cobrado' ? ant : 'confirmado';
    const t = nowISO();
    p.estado = prev; p.estadoDesde = t; p.cobradoEn = null; if (!p.confirmadoEn) p.confirmadoEn = p.creadoEn || t;
    const fmt = (() => { try { return new Intl.NumberFormat(o.config.locale || 'es-MX', { style: 'currency', currency: o.config.moneda || 'MXN' }).format(S); } catch (err) { return '$' + S.toFixed(2); } })();
    const b = { id: uid(), t, usuario: '', usuarioNombre: 'Sistema', entidad: 'pedido', entidadId: p.id, accion: `Estado: Cobrado → ${(ESTADOS.find(e => e.id === prev) || {}).n || prev}`, detalle: `Corrección automática: estaba Cobrado con ${fmt} por cobrar`, motivo: 'Cobrado solo aplica cuando ya no hay saldo' };
    o.bitacora.push(b); reparados.push({ pedidoId: p.id, bitacoraId: b.id });
  });
  Object.defineProperty(o, '_reparados', { value: reparados, enumerable: false, configurable: true });
  o.schema = 2;
  return o;
}
/* Datos ilegibles: nunca se sobrescriben. Se guarda una copia aparte y no se guarda nada
   hasta que el dueño restaure un respaldo o decida empezar de cero. */
let ILEGIBLE = null; /* { clave, bytes, error } */
function load() {
  const raw = localStorage.getItem(KEY);
  let parsed = null, err = '';
  if (raw !== null) { try { parsed = JSON.parse(raw); if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) err = 'el contenido no es un objeto de datos'; } catch (e) { err = e.message || 'JSON inválido'; } }
  if (err) {
    const clave = KEY + '.ilegible.' + new Date().toISOString().replace(/[:.]/g, '-');
    const yaHay = Object.keys(localStorage).find(k => k.startsWith(KEY + '.ilegible.') && localStorage.getItem(k) === raw);
    try { if (!yaHay) localStorage.setItem(clave, raw); } catch (e) { /* sin espacio: la clave original sigue intacta */ }
    ILEGIBLE = { clave: yaHay || clave, bytes: raw.length, error: err };
    db = emptyDB();
    return;
  }
  ILEGIBLE = null;
  db = sanitizeDB(parsed);
  ULTIMO_GUARDADO = raw ?? JSON.stringify(db);
  if (db._reparados && db._reparados.length) save(); /* la corrección de "Cobrado con saldo" queda guardada */
}
/* Último estado que sí quedó guardado: si un guardado falla (almacenamiento lleno), los cambios en memoria
   se deshacen para que lo que ves sea lo que está guardado. */
let ULTIMO_GUARDADO = null, REVERSIONES = 0;
function revertirCambios() {
  if (ULTIMO_GUARDADO === null) return false;
  try { db = sanitizeDB(JSON.parse(ULTIMO_GUARDADO)); } catch (e) { return false; }
  REVERSIONES++;
  /* los diálogos abiertos apuntan a datos viejos: se cierran, salvo los que releen por id al guardar (producto) */
  document.querySelectorAll('dialog[open]:not([data-reintento])').forEach(d => d.close());
  setTimeout(() => { try { render(); } catch (e) { /* */ } }, 0);
  return true;
}
function save() {
  if (PAUSA_GUARDADO) return true;
  if (ILEGIBLE) { toast('No se guardó: los datos de este navegador están ilegibles. Restaura un respaldo o elige “Empezar de cero”.', true); return false; }
  let txt;
  try { txt = JSON.stringify(db); localStorage.setItem(KEY, txt); ULTIMO_GUARDADO = txt; return true; }
  catch (e) {
    const rev = revertirCambios();
    toast(`No se pudo guardar: el almacenamiento del navegador está lleno.${rev ? ' El cambio se deshizo (nada quedó a medias).' : ''} Descarga un respaldo y libera espacio (quita fotos grandes).`, true, true);
    return false;
  }
}

/* ---------- sesión y roles ---------- */
/* El PIN es un candado de pantalla, no seguridad: los datos están sin cifrar en el navegador.
   Sin sesión válida nadie entra como dueño: se pide elegir usuario (y PIN). */
const INVITADO = { id: '', nombre: 'Sin sesión', rol: 'invitado', pin: '' };
const duenoPrincipal = () => db.usuarios.find(u => u.rol === 'dueno' && u.activo !== false) || db.usuarios.find(u => u.rol === 'dueno');
const tienePin = u => !!(u && (u.pinHash || (u.pin && String(u.pin).length)));
const faltaPinDueno = () => !db.usuarios.some(u => u.rol === 'dueno' && u.activo !== false && tienePin(u));

/* ---------- PIN: solo se guarda un hash con sal (PBKDF2-SHA256 de WebCrypto) ----------
   Un PIN de 4 a 8 dígitos sigue siendo adivinable con tiempo y acceso a los datos: es un candado
   de pantalla. El hash evita que el PIN se lea a simple vista en el respaldo o en el navegador. */
const PIN_ITER = 120000;
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function pbkdf2(pin, saltBytes, iter) {
  if (!(window.crypto && crypto.subtle)) throw new Error('Este navegador no permite cifrar el PIN (WebCrypto no disponible).');
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations: iter }, k, 256);
}
async function hashPin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { alg: 'PBKDF2-SHA256', iter: PIN_ITER, salt: b64(salt), hash: b64(await pbkdf2(pin, salt, PIN_ITER)) };
}
async function verificarPin(u, pin) {
  if (!u) return false;
  pin = String(pin || '');
  if (u.pinHash) { const h = b64(await pbkdf2(pin, unb64(u.pinHash.salt), u.pinHash.iter || PIN_ITER)); return h === u.pinHash.hash; }
  if (u.pin) return pin === String(u.pin); /* PIN aún sin migrar */
  return true;
}
async function fijarPin(u, pin) { u.pinHash = pin ? await hashPin(pin) : null; delete u.pin; if (!u.pinHash) delete u.pinHash; }
/* migra PIN en texto plano a hash (al cargar, al restaurar y tras la demostración) */
async function migrarPins() {
  /* también los usuarios guardados en demoPrevio (respaldos v2 con la demostración cargada) */
  const prevUs = db.demoPrevio && Array.isArray(db.demoPrevio.usuarios) ? db.demoPrevio.usuarios : [];
  const lst = db.usuarios.concat(prevUs).filter(u => u && u.pin !== undefined);
  if (!lst.length) return 0;
  let n = 0;
  for (const u of lst) { if (u.pin && String(u.pin).length) { u.pinHash = await hashPin(u.pin); n++; } delete u.pin; }
  if (n) { const prev = USUARIO_FORZADO; USUARIO_FORZADO = { id: '', nombre: 'Sistema', rol: 'sistema' }; log('usuario', 'pin', 'PIN guardados como hash', `${n} usuario(s): el PIN ya no se guarda en texto`); USUARIO_FORZADO = prev; }
  if (!ILEGIBLE) save();
  return n;
}

/* ---------- intentos fallidos: bloqueo temporal escalonado ----------
   5 intentos fallidos → 1 min; cada bloqueo siguiente duplica (2, 4, 8… hasta 60 min). Un acierto lo reinicia. */
const MAX_INTENTOS = 5;
function leerIntentos() { try { return JSON.parse(localStorage.getItem(IKEY) || '{}') || {}; } catch (e) { return {}; } }
function escribirIntentos(x) { try { localStorage.setItem(IKEY, JSON.stringify(x)); } catch (e) { /* sin espacio */ } }
function bloqueoRestante(uid_, ahora = Date.now()) { const r = leerIntentos()[uid_]; return r && r.hasta > ahora ? r.hasta - ahora : 0; }
function registrarFallo(u, ahora = Date.now()) {
  const x = leerIntentos(); const r = x[u.id] || { n: 0, bloqueos: 0, hasta: 0 };
  r.n++;
  let min = 0;
  if (r.n >= MAX_INTENTOS) { min = Math.min(60, Math.pow(2, r.bloqueos)); r.bloqueos++; r.n = 0; r.hasta = ahora + min * 60000; }
  x[u.id] = r; escribirIntentos(x);
  if (min) { log('sesion', u.id, 'Bloqueo por PIN incorrecto', `${MAX_INTENTOS} intentos fallidos · ${u.nombre} · espera ${min} min`); save(); }
  return { min, quedan: MAX_INTENTOS - r.n };
}
function reiniciarIntentos(id) { const x = leerIntentos(); if (x[id]) { delete x[id]; escribirIntentos(x); } }
const fmtEspera = ms => { const s = Math.ceil(ms / 1000); return s >= 60 ? `${Math.ceil(s / 60)} min` : `${s} s`; };
/* intento de PIN con bloqueo: devuelve {ok} o {ok:false, msg} */
async function intentarPin(u, pin) {
  const resta = bloqueoRestante(u.id);
  if (resta) return { ok: false, msg: `Demasiados intentos. Espera ${fmtEspera(resta)}.`, bloqueado: true };
  if (await verificarPin(u, pin)) { reiniciarIntentos(u.id); return { ok: true }; }
  const f = registrarFallo(u);
  return { ok: false, msg: f.min ? `PIN incorrecto. Demasiados intentos: espera ${f.min} min.` : `PIN incorrecto · ${plural(f.quedan, 'intento', 'intentos')} antes de bloquear`, bloqueado: !!f.min };
}

/* ---------- bloqueo por inactividad ---------- */
function marcarActividad(ahora = Date.now()) { try { localStorage.setItem(AKEY, String(ahora)); } catch (e) { /* */ } }
function revisarInactividad(ahora = Date.now()) {
  const min = Number(cfg().autoBloqueoMin) || 0; if (!min || USUARIO_FORZADO) return false;
  const id = localStorage.getItem(SKEY); if (!id) return false;
  const ult = Number(localStorage.getItem(AKEY)) || ahora;
  if (ahora - ult < min * 60000) return false;
  localStorage.removeItem(SKEY); const u = db.usuarios.find(x => x.id === id) || { nombre: '' };
  document.querySelectorAll('dialog[open]').forEach(d => { d.dataset.bloqueo = '1'; d.close(); });
  log('sesion', id, 'Bloqueo por inactividad', `${u.nombre} · ${min} min sin actividad`); save();
  return true;
}
/* tiempo que falta para el bloqueo (ms) o null si no aplica */
function restanteBloqueo(ahora = Date.now()) {
  const min = Number(cfg().autoBloqueoMin) || 0; if (!min || USUARIO_FORZADO || !localStorage.getItem(SKEY)) return null;
  const ult = Number(localStorage.getItem(AKEY)) || ahora;
  return min * 60000 - (ahora - ult);
}
/* ---------- borrador del pedido en captura (sobrevive al bloqueo por inactividad) ---------- */
const AVISO_BLOQUEO_MS = 30000;
const BKEY = KEY + '.borrador', BORRADOR_HORAS = 24;
function guardarBorrador(b) { try { localStorage.setItem(BKEY, JSON.stringify(Object.assign({ v: 1, t: Date.now() }, b))); } catch (e) { /* sin espacio: el borrador es opcional */ } }
function leerBorrador() { try { const b = JSON.parse(localStorage.getItem(BKEY) || 'null'); if (!b || !b.o || Date.now() - (b.t || 0) > BORRADOR_HORAS * 3600000) return null; return b; } catch (e) { return null; } }
function borrarBorrador() { try { localStorage.removeItem(BKEY); } catch (e) { /* */ } }
function usuario() {
  if (USUARIO_FORZADO) return USUARIO_FORZADO;
  if (faltaPinDueno()) return INVITADO;
  const id = localStorage.getItem(SKEY);
  return db.usuarios.find(u => u.id === id && u.activo !== false) || INVITADO;
}
const esDueno = () => usuario().rol === 'dueno';
function exigirDueno() { if (!esDueno()) throw new Error('Solo el dueño puede hacer esto.'); }
/* alcance del asesor: solo sus pedidos (y en la lista, los nuevos sin asignar para poder atenderlos) */
function filtroAlcance() { if (esDueno()) return () => true; const id = usuario().id; return o => !!id && o.asesor === id; }
function filtroLista() { if (esDueno()) return () => true; const id = usuario().id; return o => (!!id && o.asesor === id) || (!o.asesor && ABIERTO.has(o.estado)); }
const userName = id => (db.usuarios.find(u => u.id === id) || {}).nombre || (id ? '—' : '');

/* ---------- bitácora (regla 9: cada cambio con fecha, usuario y motivo) ---------- */
function log(entidad, id, accion, detalle = '', motivo = '') {
  db.bitacora.push({ id: uid(), t: nowISO(), usuario: usuario().id, usuarioNombre: usuario().nombre, entidad, entidadId: id, accion, detalle, motivo });
  if (db.bitacora.length > 20000) db.bitacora.splice(0, db.bitacora.length - 20000);
}

/* ---------- catálogo y configuración ---------- */
const catById = id => cfg().categorias.find(c => c.id === id) || { id, nombre: id || 'Sin categoría', sku: 'GEN', serializado: false, ancla: false, accesorio: false, tipoVenta: 'directo', garantia: 'accesorio' };
const prodById = id => db.productos.find(p => p.id === id);
const pedById = id => db.pedidos.find(p => p.id === id);
const canalName = id => (cfg().canales.find(c => c.id === id) || { nombre: id || '—' }).nombre;
const metodoById = id => cfg().metodosPago.find(m => m.id === id) || { id, nombre: id || '—', comisionPct: null };
const zonaById = id => cfg().zonas.find(z => z.id === id);
const esSerial = p => !!(p && catById(p.categoria).serializado);
function nombreAuto(p) { const marca = p.marca && norm(p.marca) !== 'apple' && !norm(p.modelo).startsWith(norm(p.marca)) ? p.marca : ''; /* “iPhone 16 Pro…”, no “Apple iPhone…” */ return [marca, p.modelo, p.capacidad, p.color].filter(Boolean).join(' '); }
function nombreProd(p) { if (!p) return ''; return p.nombre || nombreAuto(p); }
function unidadesDisponibles(p, exceptPedidoId) {
  if (!p) return [];
  const res = new Set();
  db.pedidos.forEach(o => { if (o.id === exceptPedidoId || SALIDA.has(o.estado) || o.es_prueba) return; o.items.forEach(i => (i.unidades || []).forEach(u => res.add(u))); });
  return p.unidades.filter(u => u.estado === 'disponible' && !res.has(u.id));
}
function stockDe(p) { if (!p) return 0; return esSerial(p) ? p.unidades.filter(u => u.estado === 'disponible').length : (Number(p.stock) || 0); }
function stockLibre(p) { if (!p) return 0; if (esSerial(p)) return unidadesDisponibles(p).length; let res = 0; db.pedidos.forEach(o => { if (SALIDA.has(o.estado) || CONF.has(o.estado) || o.es_prueba) return; o.items.forEach(i => { if (i.productoId === p.id) res += i.cantidad; }); }); return Math.max(0, stockDe(p) - res); }
function costoInventario(p) { return esSerial(p) ? sum(p.unidades.filter(u => u.estado === 'disponible'), u => u.costo) : stockDe(p) * (Number(p.costo) || 0); }
function costoRef(p) { if (!p) return 0; if (esSerial(p)) { const av = p.unidades.filter(u => u.estado === 'disponible'); if (av.length) return r2(sum(av, u => u.costo) / av.length); } return Number(p.costo) || 0; }

/* ---------- estados del pedido ---------- */
const ESTADOS = [
  { id: 'enviado', n: 'Enviado, sin confirmar', c: 'Sin confirmar' },
  { id: 'confirmado', n: 'Confirmado', c: 'Confirmado' },
  { id: 'cobrado', n: 'Cobrado', c: 'Cobrado' },
  { id: 'preparando', n: 'Preparando', c: 'Preparando' },
  { id: 'en_camino', n: 'En camino', c: 'En camino' },
  { id: 'listo', n: 'Listo para recoger', c: 'Listo' },
  { id: 'entregado', n: 'Entregado', c: 'Entregado' },
  { id: 'perdido', n: 'Perdido', c: 'Perdido' },
  { id: 'cancelado', n: 'Cancelado', c: 'Cancelado' },
  { id: 'devuelto', n: 'Devuelto', c: 'Devuelto' }
];
const EST = Object.fromEntries(ESTADOS.map(e => [e.id, e]));
const CONF = new Set(['confirmado', 'cobrado', 'preparando', 'en_camino', 'listo', 'entregado']);
const SALIDA = new Set(['perdido', 'cancelado', 'devuelto']);
const ABIERTO = new Set(['enviado', 'confirmado', 'cobrado', 'preparando', 'en_camino', 'listo']);
const estTag = e => `<span class="tag st st-${e}">${esc((EST[e] || { c: e }).c)}</span>`;

/* ---------- cálculos de un pedido (precio, costo y descuento congelados por renglón) ---------- */
const pagosDe = o => db.pagos.filter(p => p.pedidoId === o.id);
const subtotal = o => r2(sum(o.items, i => i.cantidad * i.precio));
const descLineas = o => r2(sum(o.items, i => i.descuento || 0));
const descTotal = o => r2(descLineas(o) + (Number(o.descuentoExtra) || 0));
const total = o => r2(subtotal(o) - descTotal(o) + (Number(o.envioCobrado) || 0));
const costoTotal = o => r2(sum(o.items, i => i.cantidad * (i.costo || 0)));
const pagado = o => r2(sum(pagosDe(o), p => p.monto));
const saldo = o => SALIDA.has(o.estado) ? 0 : r2(total(o) - pagado(o)); /* un pedido fuera del flujo ya no debe nada */
const comisiones = o => r2(sum(pagosDe(o), p => p.comision || 0));
const envioAbsorbido = o => r2((Number(o.envioCostoReal) || 0) - (Number(o.envioCobrado) || 0));
/* Utilidad bruta = Total − costo − comisión de pago − costo real de envío  (≡ mercancía − costo − comisión − envío absorbido) */
const utilidadPedido = o => r2(total(o) - costoTotal(o) - comisiones(o) - (Number(o.envioCostoReal) || 0));
const piezas = o => sum(o.items, i => i.cantidad);
const esAnclaItem = i => !!catById(i.categoria).ancla;
const esAccItem = i => !!catById(i.categoria).accesorio;
function metodosTxt(o) { const ms = [...new Set(pagosDe(o).filter(p => p.monto > 0).map(p => metodoById(p.metodo).nombre))]; return ms.join(' + ') || (o.metodoPreferido ? metodoById(o.metodoPreferido).nombre + ' (pref.)' : 'Sin pago'); }
function itemsTxt(o, sep = ', ') { return o.items.map(i => `${i.cantidad}× ${i.nombre}${i.variante ? ' (' + i.variante + ')' : ''}`).join(sep); }

/* ==========================================================================
   Lógica de negocio
   ========================================================================== */
function nuevoFolio() { db.folio = (Number(db.folio) || 0) + 1; return { num: db.folio, folio: (cfg().prefijoFolio || '') + String(db.folio).padStart(Number(cfg().digitosFolio) || 4, '0') }; }

/* ---------- movimientos de inventario (Entrada, Venta, Ajuste, Merma, Devolución) ---------- */
const TIPOS_MOV = { entrada: 'Entrada', venta: 'Venta', ajuste: 'Ajuste', merma: 'Merma', devolucion: 'Devolución' };
function movimiento(p, tipo, cantidad, extra = {}) {
  const m = Object.assign({ id: uid(), productoId: p.id, sku: p.sku || '', producto: nombreProd(p), tipo, cantidad, costoUnitario: costoRef(p), pedidoId: null, folio: '', unidadId: null, serie: '', motivo: '', usuario: usuario().id, fecha: nowISO() }, extra);
  db.movimientos.push(m);
  return m;
}
/* Entrada / ajuste / merma de producto por cantidad. Nadie toca el stock sin motivo. */
function ajustarUnidadesAccesorio(p, cambio, pedidoId) {
  p.unidades = p.unidades || [];
  for (let n = 0; n < Math.abs(cambio); n++) {
    if (cambio < 0) {
      const pedido = pedidoId && db.pedidos.find(o => o.id === pedidoId);
      const idsPedido = pedido ? pedido.items.filter(i => i.productoId === p.id).flatMap(i => i.unidades || []) : [];
      const u = p.unidades.find(x => x.estado === 'disponible' && idsPedido.includes(x.id)) || p.unidades.find(x => x.estado === 'disponible');
      if (u) { u.estado = pedidoId ? 'vendido' : 'baja'; u.pedidoId = pedidoId || null; }
    } else {
      const prev = p.unidades.find(x => pedidoId && x.estado === 'vendido' && x.pedidoId === pedidoId);
      if (prev) { prev.estado = 'disponible'; prev.pedidoId = null; }
      else p.unidades.push({ id: uid(), nota: '', color: p.color || '', costo: p.costo ?? null, serie: '', estado: 'disponible', bateria: null, entrada: nowISO(), pedidoId: null, condicion: p.condicion || '' });
    }
  }
}
function ajustarStock(p, tipo, cant, motivo, costo) {
  exigirDueno();
  cant = Math.trunc(num(cant));
  if (!cant) throw new Error('Indica una cantidad distinta de cero.');
  if (!motivo || !motivo.trim()) throw new Error('El motivo es obligatorio para mover inventario.');
  const signed = (tipo === 'merma' || tipo === 'venta') ? -Math.abs(cant) : (tipo === 'entrada' || tipo === 'devolucion') ? Math.abs(cant) : cant;
  if (stockDe(p) + signed < 0) throw new Error(`No hay suficiente stock (actual ${stockDe(p)}).`);
  if (tipo === 'entrada' && costo !== undefined && costo !== null && costo !== '' && num(costo) > 0 && num(costo) !== Number(p.costo)) {
    /* costo promedio ponderado al recibir mercancía */
    const prev = stockDe(p) * (Number(p.costo) || 0); const nuevoC = r2((prev + signed * num(costo)) / (stockDe(p) + signed));
    log('producto', p.id, 'Costo actualizado', `${money(p.costo, 1)} → ${money(nuevoC, 1)} (promedio ponderado)`, motivo);
    p.costo = nuevoC;
  }
  p.stock = stockDe(p) + signed;
  if (p.inventarioCarga && !esSerial(p)) ajustarUnidadesAccesorio(p, signed, null);
  p.actualizado = nowISO();
  movimiento(p, tipo, signed, { motivo, costoUnitario: tipo === 'entrada' && num(costo) > 0 ? num(costo) : (Number(p.costo) || 0) });
  log('producto', p.id, TIPOS_MOV[tipo], `${signed > 0 ? '+' : ''}${signed} → stock ${p.stock}`, motivo);
}
function altaUnidad(p, u, motivo) {
  exigirDueno();
  const serie = String(u.serie || '').trim().toUpperCase();
  if (!serie) throw new Error('Captura el IMEI o número de serie.');
  if (db.productos.some(x => x.unidades.some(y => norm(y.serie) === norm(serie)))) throw new Error(`El IMEI/serie ${serie} ya existe en el inventario.`);
  const costo = num(u.costo);
  if (!(costo > 0)) throw new Error('El costo de la unidad es obligatorio.');
  const un = { id: uid(), serie, costo, bateria: numOrNull(u.bateria), condicion: u.condicion || p.condicion || '', color: u.color || p.color || '', nota: u.nota || '', estado: 'disponible', pedidoId: null, entrada: nowISO() };
  p.unidades.push(un);
  if (!(Number(p.costo) > 0)) p.costo = costo;
  p.actualizado = nowISO();
  movimiento(p, 'entrada', 1, { unidadId: un.id, serie, costoUnitario: costo, motivo: motivo || 'Alta de unidad' });
  log('producto', p.id, 'Entrada de unidad', `${serie} · costo ${money(costo, 1)}${un.bateria !== null ? ' · batería ' + un.bateria + ' %' : ''}`, motivo || 'Alta de unidad');
  return un;
}
function bajaUnidad(p, un, tipo, motivo) {
  exigirDueno();
  if (!motivo || !motivo.trim()) throw new Error('El motivo es obligatorio.');
  if (un.estado !== 'disponible') throw new Error('Solo se pueden dar de baja unidades disponibles.');
  un.estado = 'baja'; un.bajaMotivo = motivo;
  movimiento(p, tipo, -1, { unidadId: un.id, serie: un.serie, costoUnitario: un.costo, motivo });
  log('producto', p.id, TIPOS_MOV[tipo] + ' de unidad', un.serie, motivo);
}

/* ---------- aplicar / revertir stock según el estado del pedido ---------- */
function syncStock(o, motivoTxt) {
  const quiere = { q: {}, u: [] };
  /* los pedidos de prueba nunca mueven inventario real */
  if (CONF.has(o.estado) && !o.es_prueba) o.items.forEach(i => {
    const p = prodById(i.productoId); if (!p) return;
    if (esSerial(p)) (i.unidades || []).forEach(u => quiere.u.push(u));
    else quiere.q[p.id] = (quiere.q[p.id] || 0) + i.cantidad;
  });
  const tiene = o.stockAplicado || { q: {}, u: [] };
  const tipoRev = o.estado === 'devuelto' ? 'devolucion' : 'ajuste';
  const mot = motivoTxt || `Pedido ${o.folio} · ${EST[o.estado].n}`;
  const ids = new Set([...Object.keys(quiere.q), ...Object.keys(tiene.q || {})]);
  ids.forEach(pid => {
    const p = prodById(pid); if (!p) return;
    const delta = (quiere.q[pid] || 0) - ((tiene.q || {})[pid] || 0);
    if (!delta) return;
    if (p.inventarioCarga && !esSerial(p)) ajustarUnidadesAccesorio(p, -delta, o.id);
    const it = o.items.find(i => i.productoId === pid);
    p.stock = (Number(p.stock) || 0) - delta;
    movimiento(p, delta > 0 ? 'venta' : tipoRev, -delta, { pedidoId: o.id, folio: o.folio, costoUnitario: it ? it.costo : (Number(p.costo) || 0), motivo: mot });
  });
  const qu = new Set(quiere.u), te = new Set(tiene.u || []);
  db.productos.forEach(p => p.unidades.forEach(un => {
    if (qu.has(un.id) && !te.has(un.id)) { un.estado = 'vendido'; un.pedidoId = o.id; movimiento(p, 'venta', -1, { pedidoId: o.id, folio: o.folio, unidadId: un.id, serie: un.serie, costoUnitario: un.costo, motivo: mot }); }
    else if (!qu.has(un.id) && te.has(un.id)) { un.estado = 'disponible'; un.pedidoId = null; movimiento(p, tipoRev, 1, { pedidoId: o.id, folio: o.folio, unidadId: un.id, serie: un.serie, costoUnitario: un.costo, motivo: mot }); }
  }));
  o.stockAplicado = quiere;
  db.productos.forEach(p => { if (p.stock < 0 && !esSerial(p)) p.stock = p.stock; });
}

/* ---------- clientes (teléfono único) ---------- */
function upsertCliente(nombre, telefono, extra = {}) {
  const k = telKey(telefono);
  let c = k ? db.clientes.find(x => telKey(x.telefono) === k) : db.clientes.find(x => norm(x.nombre) === norm(nombre) && !x.telefono);
  if (!c) {
    c = Object.assign({ id: uid(), nombre: nombre || 'Cliente', telefono: telefono || '', modeloIphone: '', aceptaMensajes: null, notas: '', es_prueba: !!extra.es_prueba, creado: nowISO() }, extra);
    db.clientes.push(c);
    log('cliente', c.id, 'Alta de cliente', `${c.nombre} ${c.telefono}`);
  } else if (nombre && (!c.nombre || c.nombre === 'Cliente')) c.nombre = nombre;
  return c;
}
const pedidosDeCliente = c => db.pedidos.filter(o => o.clienteId === c.id);

/* ---------- validación y guardado de pedido ---------- */
function validarPedido(o) {
  const errs = [];
  if (!o.cliente || !o.cliente.trim()) errs.push('Falta el nombre del cliente.');
  if (!o.items.length) errs.push('Agrega al menos un artículo.');
  o.items.forEach(i => {
    if (!(i.cantidad > 0)) errs.push(`Cantidad inválida en ${i.nombre}.`);
    const p = prodById(i.productoId);
    if (p && esSerial(p) && CONF.has(o.estado) && !o.es_prueba && (i.unidades || []).length !== i.cantidad) errs.push(`Elige el IMEI/serie de ${i.nombre} (${(i.unidades || []).length} de ${i.cantidad}).`);
    if ((i.descuento || 0) > i.cantidad * i.precio) errs.push(`El descuento de ${i.nombre} supera el importe.`);
  });
  if (total(o) < 0) errs.push('El total no puede ser negativo.');
  /* stock suficiente para productos por cantidad al confirmar */
  if (CONF.has(o.estado) && !o.es_prueba) {
    const need = {}; o.items.forEach(i => { const p = prodById(i.productoId); if (p && !esSerial(p)) need[p.id] = (need[p.id] || 0) + i.cantidad; });
    Object.entries(need).forEach(([pid, q]) => { const p = prodById(pid); const ya = ((o.stockAplicado || {}).q || {})[pid] || 0; if (stockDe(p) + ya < q) errs.push(`Sin stock suficiente de ${nombreProd(p)} (hay ${stockDe(p) + ya}).`); });
  }
  return errs;
}
function guardarPedido(o, esNuevo, motivo) {
  const errs = validarPedido(o);
  if (errs.length) throw new Error(errs.join(' '));
  const c = upsertCliente(o.cliente, o.telefono, { es_prueba: !!o.es_prueba });
  o.clienteId = c.id;
  if (o.direccion && !c.direccion) c.direccion = o.direccion;
  if (esNuevo && o.estado === 'cobrado') o.estado = 'confirmado'; /* Cobrado llega solo al registrar el pago completo */
  if (esNuevo) {
    const f = nuevoFolio(); o.num = f.num; o.folio = f.folio;
    o.creadoEn = o.creadoEn || nowISO(); o.estadoDesde = o.creadoEn;
    /* 1ª respuesta solo se mide en pedidos que entran "sin confirmar"; los creados ya confirmados no cuentan como 0 min */
    o.recibidoSinConfirmar = o.estado === 'enviado';
    if (CONF.has(o.estado)) o.confirmadoEn = o.confirmadoEn || o.creadoEn;
    db.pedidos.push(o);
    log('pedido', o.id, 'Pedido creado', `${o.folio} · ${canalName(o.canal)} · ${money(total(o))} · ${EST[o.estado].n}`, motivo || '');
  } else {
    const i = db.pedidos.findIndex(x => x.id === o.id); db.pedidos[i] = o;
    log('pedido', o.id, 'Pedido editado', `${itemsTxt(o)} · total ${money(total(o))}`, motivo || '');
  }
  syncStock(o);
  o.actualizado = nowISO();
  revisarCobrado(o);
  save();
  return o;
}

/* ---------- cambio de estado ---------- */
function setEstado(o, nuevo, motivo, nota) {
  const prev = o.estado;
  if (prev === nuevo) return;
  if (SALIDA.has(nuevo) && !motivo) throw new Error('Elige el motivo.');
  if (motivo === MOTIVO_RESCATE && !(nuevo === 'perdido' && prev === 'enviado' && o.rescate2En)) throw new Error(`“${MOTIVO_RESCATE}” solo se usa al marcar Perdido después del rescate 2.`);
  /* "Cobrado" nunca se elige ni se asigna con saldo: llega solo al liquidar */
  if (nuevo === 'cobrado') { const S = r2(total(o) - pagado(o)); if (S > 0.009) throw new Error(`“Cobrado” se marca solo cuando ya no hay saldo: faltan ${money(S, 1)}. Registra el pago y el pedido pasa a Cobrado solo.`); }
  if (CONF.has(nuevo)) {
    const errs = validarPedido(Object.assign({}, o, { estado: nuevo }));
    if (errs.length) throw new Error(errs.join(' '));
  }
  if (SALIDA.has(prev) && !SALIDA.has(nuevo)) {
    /* reabrir: comprobar que las unidades sigan libres */
    for (const i of o.items) for (const uId of (i.unidades || [])) { const p = prodById(i.productoId); const un = p && p.unidades.find(u => u.id === uId); if (un && (un.estado !== 'disponible' || unidadesDisponibles(p, o.id).every(x => x.id !== uId))) throw new Error(`La unidad ${un.serie} ya no está disponible.`); }
  }
  const t = nowISO();
  o.estado = nuevo; o.estadoDesde = t;
  if (prev === 'enviado' && !o.primeraRespuestaEn) o.primeraRespuestaEn = t;
  if (CONF.has(nuevo) && !o.confirmadoEn) o.confirmadoEn = t;
  if (nuevo === 'entregado') o.entregadoEn = t;
  if (SALIDA.has(nuevo)) { o.motivoPerdida = motivo; o.notaPerdida = nota || ''; o.cerradoEn = t; }
  else { o.motivoPerdida = ''; if (o.retencion) { log('pedido', o.id, 'Retención anulada al reabrir', money(o.retencion.monto, 1)); o.retencion = null; } }
  log('pedido', o.id, `Estado: ${EST[prev].n} → ${EST[nuevo].n}`, nota || '', motivo || '');
  syncStock(o);
  save();
}

/* ---------- pagos (vendido ≠ cobrado) ---------- */
/* % de comisión del método; en meses sin intereses puede depender del número de meses ("3:4.5, 6:7.9") */
function pctMeses(m, meses) { const t = String(m.comisionMeses || ''); const x = t.split(/[,;\s]+/).map(s => s.split(':')).find(([a]) => +a === +meses); return x && x[1] !== undefined && x[1] !== '' && isFinite(+x[1]) ? +x[1] : null; }
function mesesOpciones(m) { const l = String(m.meses || '3,6,9,12').split(/[,;\s]+/).map(Number).filter(n => n > 1 && n <= 48); return l.length ? [...new Set(l)] : [3, 6, 9, 12]; }
function comisionSugerida(metodo, monto, meses) { const m0 = metodoById(metodo); if (m0.msi && meses) { const pm = pctMeses(m0, meses); if (pm !== null) return r2(Math.abs(monto) * pm / 100 + (Number(m0.comisionFija) || 0) * (monto > 0 ? 1 : 0)); } const m = m0; if (m.comisionPct === null || m.comisionPct === undefined || m.comisionPct === '') return null; return r2(Math.abs(monto) * (Number(m.comisionPct) || 0) / 100 + (Number(m.comisionFija) || 0) * (monto > 0 ? 1 : 0)); }
function registrarPago(o, d) {
  const monto = r2(num(d.monto));
  if (!monto) throw new Error('Captura el monto.');
  if (!d.metodo) throw new Error('Elige el método de pago.');
  const s = saldo(o);
  if (monto > 0 && monto > s + 0.009) throw new Error(`El pago (${money(monto, 1)}) supera el saldo (${money(s, 1)}).`);
  if (monto < 0) exigirDueno(); /* decidir reembolsos es del dueño */
  if (monto < 0 && -monto > pagado(o) + 0.009) throw new Error('El reembolso supera lo cobrado.');
  const previos = pagosDe(o).length;
  const tipo = monto < 0 ? 'reembolso' : (monto >= s - 0.009 ? (previos ? 'liquidacion' : 'pago total') : (previos ? 'abono' : 'anticipo'));
  const p = { id: uid(), pedidoId: o.id, folio: o.folio, monto, metodo: d.metodo, comision: r2(num(d.comision)), referencia: d.referencia || '', recibidoPor: d.recibidoPor || usuario().id, fecha: d.fecha || nowISO(), tipo, nota: d.nota || '', es_prueba: !!o.es_prueba };
  if (metodoById(d.metodo).msi) { const ms = Math.round(num(d.meses)); if (monto > 0 && !(ms > 1)) throw new Error('Elige a cuántos meses sin intereses.'); if (ms > 1) { p.meses = ms; if (pctMeses(metodoById(d.metodo), ms) === null) p.sinTasa = true; } if (d.comisionPct !== undefined && d.comisionPct !== null && d.comisionPct !== '') p.comisionPct = r2(num(d.comisionPct)); }
  db.pagos.push(p);
  log('pago', o.id, monto < 0 ? 'Reembolso registrado' : `Pago registrado (${tipo === "liquidacion" ? "liquidación" : tipo})`, `${money(monto, 1)} · ${metodoById(d.metodo).nombre}${p.meses ? ' a ' + p.meses + ' meses' : ''}${p.referencia ? ' · ref ' + p.referencia : ''}${p.comision ? ' · comisión ' + money(p.comision, 1) : ''}`, d.nota || '');
  if (monto > 0 && o.estado === 'enviado') { /* un pago confirma el pedido */
    try { setEstado(o, 'confirmado', '', 'Confirmado al recibir pago'); } catch (e) { /* falta IMEI: queda sin confirmar */ }
  }
  revisarCobrado(o);
  save();
  return p;
}
/* Anticipo de un pedido cancelado / perdido / devuelto: se reembolsa o se retiene (otro ingreso, etiquetado) */
function retenerAnticipo(o, motivo) {
  exigirDueno(); /* retener o reembolsar el anticipo lo decide solo el dueño */
  if (!SALIDA.has(o.estado)) throw new Error('Solo aplica a pedidos cancelados, perdidos o devueltos.');
  const P = pagado(o); if (!(P > 0.009)) throw new Error('No hay anticipo que retener.');
  if (!motivo || !motivo.trim()) throw new Error('Indica el motivo de la retención.');
  o.retencion = { monto: P, fecha: nowISO(), motivo: motivo.trim(), usuario: usuario().id };
  log('pedido', o.id, 'Anticipo retenido (otro ingreso)', money(P, 1), motivo.trim());
  save();
}
const anticipoPendiente = o => SALIDA.has(o.estado) && pagado(o) > 0.009 && !o.retencion;
function eliminarPago(pid, motivo) {
  exigirDueno();
  const p = db.pagos.find(x => x.id === pid); if (!p) return;
  if (!motivo) throw new Error('Indica el motivo.');
  db.pagos = db.pagos.filter(x => x.id !== pid);
  log('pago', p.pedidoId, 'Pago eliminado', `${money(p.monto, 1)} · ${metodoById(p.metodo).nombre}`, motivo);
  const o = pedById(p.pedidoId); if (o) revisarCobrado(o);
  save();
}
function revisarCobrado(o) {
  if (SALIDA.has(o.estado)) return; /* fuera del flujo: no cambia cobradoEn */
  if (total(o) > 0 && saldo(o) <= 0.009) {
    if (!o.cobradoEn) o.cobradoEn = (pagosDe(o).slice(-1)[0] || {}).fecha || nowISO();
    if (o.estado === 'confirmado') { o.estado = 'cobrado'; o.estadoDesde = nowISO(); log('pedido', o.id, 'Estado: Confirmado → Cobrado', 'Automático al liquidar'); }
  } else {
    o.cobradoEn = null;
    /* si vuelve a haber saldo (pago eliminado, total editado), deja de estar Cobrado */
    if (o.estado === 'cobrado' && saldo(o) > 0.009) { o.estado = 'confirmado'; o.estadoDesde = nowISO(); log('pedido', o.id, 'Estado: Cobrado → Confirmado', `Automático: quedó saldo de ${money(saldo(o), 1)}`); }
  }
}

/* ---------- WhatsApp ---------- */
function waNumero(t) { let d = String(t || '').replace(/\D/g, ''); if (d.length === 10) d = (cfg().codigoPais || '52') + d; return d; }
function plantilla(clave, o) {
  const tpl = cfg().plantillas[clave] || '';
  const map = { cliente: (o.cliente || '').split(' ')[0], folio: o.folio, negocio: cfg().marca.nombre, total: money(total(o), 1), saldo: money(saldo(o), 1), articulos: o.items.map(i => `• ${i.cantidad}× ${i.nombre}${i.variante ? ' (' + i.variante + ')' : ''}`).join('\n'), direccion: cfg().direccion || '(dirección por definir)', horario: horarioTexto() || '(horario por definir)', resena: cfg().resenaUrl || '' };
  return tpl.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
}
function abrirWhatsApp(o, clave) {
  const txt = plantilla(clave, o);
  const url = `https://wa.me/${waNumero(o.telefono)}?text=${encodeURIComponent(txt)}`;
  if (!o.primeraRespuestaEn) o.primeraRespuestaEn = nowISO();
  if (clave === 'rescate1' && !o.rescate1En) o.rescate1En = nowISO();
  if (clave === 'rescate2' && !o.rescate2En) { o.rescate2En = nowISO(); if (!o.rescate1En) o.rescate1En = o.rescate2En; }
  log('pedido', o.id, `Mensaje de WhatsApp: ${({ confirmar: 'confirmar', cobro: 'recordar saldo', camino: 'en camino', listo: 'listo para recoger', resena: 'pedir reseña', seguimiento: 'seguimiento', rescate1: 'rescate 1', rescate2: 'rescate 2 (último)' })[clave] || clave}`, '');
  if (clave === 'resena') o.resenaPedida = nowISO();
  save();
  window.__lastWa = url;
  window.open(url, '_blank', 'noopener');
}

/* ==========================================================================
   Métricas (todas excluyen es_prueba)
   ========================================================================== */
const real = x => !x.es_prueba;
const fechaVenta = o => o.confirmadoEn || o.creadoEn;
function rangoDe(per, desde, hasta) {
  const t = todayKey();
  let a, b, pa, pb, label;
  if (per === 'hoy') { a = b = t; pa = pb = addDays(t, -1); label = 'Hoy'; }
  else if (per === '7d') { a = addDays(t, -6); b = t; pa = addDays(a, -7); pb = addDays(a, -1); label = 'Últimos 7 días'; }
  else if (per === 'mes') { a = t.slice(0, 8) + '01'; b = t; const pm = addDays(a, -1).slice(0, 8) + '01'; pa = pm; pb = addDays(pm, Math.min(daysBetween(a, b), daysInMonth(pm) - 1)); label = 'Mes en curso'; }
  else { a = desde || t; b = hasta || t; if (a > b) [a, b] = [b, a]; const n = daysBetween(a, b) + 1; pb = addDays(a, -1); pa = addDays(a, -n); label = 'Personalizado'; }
  return { a, b, pa, pb, label, dias: daysBetween(a, b) + 1 };
}
const enR = (k, a, b) => k >= a && k <= b;
/* Todas las métricas respetan el alcance: el asesor solo ve sus pedidos. */
function vendidos(a, b) { const al = filtroAlcance(); return db.pedidos.filter(o => real(o) && CONF.has(o.estado) && al(o) && enR(dayKey(fechaVenta(o)), a, b)); }
function pagosEn(a, b) { const al = filtroAlcance(); return db.pagos.filter(p => { const o = pedById(p.pedidoId); return o && real(o) && al(o) && enR(dayKey(p.fecha), a, b); }); }
/* Base única de margen (devengado): Utilidad bruta = Vendido confirmado − costo congelado − comisiones de pago − envío absorbido.
   Margen = Utilidad ÷ Vendido. Cobrado es caja y se muestra aparte. Cancelados, perdidos y devueltos no dejan utilidad. */
function retencionesEn(a, b) { const al = filtroAlcance(); return db.pedidos.filter(o => real(o) && al(o) && SALIDA.has(o.estado) && o.retencion && enR(dayKey(o.retencion.fecha), a, b)); }
function gastosEn(a, b) { return db.gastos.filter(g => enR(g.fecha, a, b)); }
/* gastos fijos del periodo: los del mes prorrateados por día (un mes completo = el total del mes) */
function fijosProrrateados(a, b) { return prorrateoFijos(a, b).monto; }
/* detalle legible: “4 de 31 días = $4,445” (por mes si el rango cruza meses) */
function prorrateoFijos(a, b) {
  const meses = {}; let k = a;
  while (k <= b) { const m = k.slice(0, 7); if (!meses[m]) meses[m] = { dias: 0, delMes: daysInMonth(k), totalMes: r2(sum(db.gastos.filter(g => g.fijo === 'fijo' && g.fecha.slice(0, 7) === m), g => g.monto)) }; meses[m].dias++; k = addDays(k, 1); }
  const partes = Object.values(meses).map(x => ({ ...x, monto: r2(x.totalMes * x.dias / x.delMes) }));
  const monto = r2(sum(partes, x => x.monto));
  return { monto, partes, texto: partes.map(x => `${x.dias} de ${x.delMes} días`).join(' + ') + ` = ${money0(monto)}` };
}
function kpis(a, b) {
  const vs = vendidos(a, b), ps = pagosEn(a, b);
  const vendido = r2(sum(vs, total)), cobrado = r2(sum(ps, p => p.monto));
  const costo = r2(sum(vs, costoTotal)), comV = r2(sum(vs, comisiones)), envioReal = r2(sum(vs, o => Number(o.envioCostoReal) || 0));
  const utilidad = r2(sum(vs, utilidadPedido));
  const rets = retencionesEn(a, b), otros = r2(sum(rets, o => o.retencion.monto));
  const n = vs.length;
  /* tasa de adjunto */
  let anc = 0, adj = 0;
  vs.forEach(o => { const u = sum(o.items.filter(esAnclaItem), i => i.cantidad); if (!u) return; anc += u; const conAcc = o.items.some(esAccItem) || db.pedidos.some(x => x !== o && real(x) && CONF.has(x.estado) && x.ventaIphoneRelacionada && x.ventaIphoneRelacionada.trim().toUpperCase() === o.folio && x.items.some(esAccItem)); if (conAcc) adj += u; });
  return { vendido, cobrado, utilidad, margen: vendido > 0 ? utilidad / vendido : null, ticket: n ? vendido / n : null, pedidos: n, piezas: sum(vs, piezas), artPorPedido: n ? sum(vs, piezas) / n : null, ancla: anc, adjuntos: adj, adjunto: anc ? adj / anc : null, comisiones: r2(sum(ps, p => p.comision || 0)), costo, comisionesVendido: comV, envioReal, envioCobrado: r2(sum(vs, o => Number(o.envioCobrado) || 0)), otros, retenciones: rets, vs, ps };
}
function porCobrar() { const al = filtroAlcance(); return db.pedidos.filter(o => real(o) && al(o) && CONF.has(o.estado) && saldo(o) > 0.009).map(o => ({ o, saldo: saldo(o), dias: Math.floor(minsSince(fechaVenta(o)) / 1440) })).sort((x, y) => y.dias - x.dias); }
function ventasProducto30(p) { const a = addDays(todayKey(), -29); return sum(vendidos(a, todayKey()).flatMap(o => o.items.filter(i => i.productoId === p.id)), i => i.cantidad); }
function infoProducto(p) {
  const v30 = ventasProducto30(p), diaria = v30 / 30, st = stockDe(p);
  const surt = Number(p.diasSurtido) || null;
  const cobertura = diaria > 0 ? st / diaria : null;
  const reorden = diaria > 0 && surt ? Math.ceil(diaria * (surt + (Number(cfg().seguridadDias) || 0))) : null;
  const ult = db.pedidos.filter(o => real(o) && CONF.has(o.estado) && o.items.some(i => i.productoId === p.id)).map(fechaVenta).sort().pop() || null;
  const ref = ult || p.creado;
  const parado = st > 0 && ref && minsSince(ref) / 1440 >= (Number(cfg().paradoDias) || 60);
  return { v30, diaria, st, libre: stockLibre(p), cobertura, reorden, ultimaVenta: ult, parado, bajo: surt && cobertura !== null ? cobertura < surt : (reorden !== null && st <= reorden), agotado: st <= 0, valor: costoInventario(p) };
}
function valorInventario() { return r2(sum(db.productos.filter(real), costoInventario)); }
function costoVendido(a, b) { return r2(sum(vendidos(a, b), costoTotal)); }
function mediana(arr) { if (!arr.length) return null; const s = [...arr].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function indicadores(a, b) {
  const al = filtroAlcance();
  const creados = db.pedidos.filter(o => real(o) && al(o) && enR(dayKey(o.creadoEn), a, b));
  const wa = creados.filter(o => o.canal === 'whatsapp' || o.tipoVenta === 'whatsapp');
  const waCob = wa.filter(o => CONF.has(o.estado) && saldo(o) <= 0.009 && total(o) > 0);
  /* solo pedidos que entraron "sin confirmar"; minutos contados dentro del horario */
  const medibles = creados.filter(o => o.recibidoSinConfirmar && o.primeraRespuestaEn);
  const resp = medibles.map(o => minsHabiles(o.creadoEn, Date.parse(o.primeraRespuestaEn))).filter(x => x >= 0);
  const t = todayKey(), a30 = addDays(t, -29);
  const cv = costoVendido(a30, t) / 30;
  const inv = valorInventario();
  /* recompra a 90 días */
  const a90 = addDays(t, -89);
  const porCli = {}; vendidos(a90, t).forEach(o => { porCli[o.clienteId] = (porCli[o.clienteId] || 0) + 1; });
  const cl = Object.values(porCli);
  return { cierreWA: wa.length ? waCob.length / wa.length : null, waN: wa.length, waCob: waCob.length, primeraResp: mediana(resp), primeraRespN: resp.length, diasInventario: cv > 0 ? inv / cv : null, inventario: inv, recompra90: cl.length ? cl.filter(x => x >= 2).length / cl.length : null, perdidos: creados.filter(o => SALIDA.has(o.estado) && o.estado !== 'devuelto').length, creados: creados.length };
}
function metaPeriodo(r, clave = 'metaMensual') {
  const m = Number(cfg()[clave]) || 0; if (!m) return 0;
  let tot = 0, k = r.a; while (k <= r.b) { tot += m / daysInMonth(k); k = addDays(k, 1); } return r2(tot);
}
/* Rescate de pedidos sin confirmar (plan: 30 min → seguimiento; 24 h → segundo y último; después Perdido).
   Aplica cuando ya contestamos y el cliente no confirmó. */
function rescateDe(o) {
  if (o.estado !== 'enviado' || !o.primeraRespuestaEn) return null;
  const s = cfg().sla;
  if (!o.rescate1En) return minsHabiles(o.creadoEn) > (Number(s.rescate1) || 30) ? { paso: 1, min: minsHabiles(o.creadoEn) } : null;
  if (!o.rescate2En) return minsSince(o.creadoEn) > (Number(s.rescate2) || 1440) ? { paso: 2, min: minsSince(o.creadoEn) } : null;
  /* tras el segundo y último mensaje, el plan dice marcar Perdido: sin espera adicional */
  return { paso: 3, min: minsSince(o.creadoEn) };
}
function atrasoDe(o) {
  const sla = cfg().sla;
  if (o.estado === 'cobrado') return minsHabiles(o.estadoDesde) > sla.cobrado;
  if (o.estado === 'preparando') return minsHabiles(o.estadoDesde) > sla.preparando;
  if (o.estado === 'en_camino') return dayKey(o.estadoDesde) < todayKey();
  if (o.estado === 'confirmado') return saldo(o) <= 0.009 && minsHabiles(o.estadoDesde) > sla.confirmado;
  return false;
}
function atiendeAhora() {
  const sla = cfg().sla, t = todayKey();
  const lista = filtroLista();
  const reales = db.pedidos.filter(o => real(o) && lista(o));
  const sinResp = reales.filter(o => o.estado === 'enviado' && !o.primeraRespuestaEn).map(o => { const m = minsHabiles(o.creadoEn); return { o, min: m, late: m > sla.enviado }; }).sort((a, b) => b.min - a.min);
  const rescate = reales.map(o => ({ o, r: rescateDe(o) })).filter(x => x.r).map(x => ({ o: x.o, paso: x.r.paso, min: x.r.min, late: true })).sort((a, b) => b.paso - a.paso || b.min - a.min);
  const cobros = porCobrar().filter(x => lista(x.o)).map(x => ({ o: x.o, saldo: x.saldo, min: minsSince(fechaVenta(x.o)), late: x.o.estado === 'confirmado' && minsHabiles(x.o.estadoDesde) > sla.confirmado }));
  const listos = reales.filter(o => o.estado === 'listo').map(o => ({ o, min: minsSince(o.estadoDesde), late: minsSince(o.estadoDesde) > sla.listoDias * 1440 })).sort((a, b) => b.min - a.min);
  const atrasados = reales.filter(atrasoDe).map(o => ({ o, min: minsSince(o.estadoDesde), late: true }));
  const anticipos = reales.filter(anticipoPendiente).map(o => ({ o, monto: pagado(o), min: minsSince(o.cerradoEn || o.estadoDesde), late: true }));
  const a30 = addDays(t, -29);
  const agotados = db.productos.filter(p => real(p) && p.estado !== 'descontinuado' && stockLibre(p) <= 0).map(p => {
    const sol = (p.solicitudes || []).filter(s => dayKey(s.fecha) >= a30).length;
    const perd = reales.filter(o => SALIDA.has(o.estado) && /stock|disponible/i.test(o.motivoPerdida || '') && dayKey(o.creadoEn) >= a30 && o.items.some(i => i.productoId === p.id)).length;
    const esp = reales.filter(o => o.estado === 'enviado' && o.items.some(i => i.productoId === p.id)).length;
    return { p, n: sol + perd + esp };
  }).filter(x => x.n > 0).sort((a, b) => b.n - a.n);
  return { sinResp, rescate, cobros, listos, atrasados, anticipos, agotados, total: sinResp.length + rescate.length + cobros.length + listos.length + atrasados.length + anticipos.length + agotados.length };
}
function comisionAsesor(uidA, a, b) {
  const u = db.usuarios.find(x => x.id === uidA); if (!u || u.comisionPct === null || u.comisionPct === undefined || u.comisionPct === '') return null;
  const vs = db.pedidos.filter(o => real(o) && CONF.has(o.estado) && o.asesor === uidA && enR(dayKey(fechaVenta(o)), a, b));
  const base = cfg().comisionBase === 'utilidad' ? sum(vs, utilidadPedido) : sum(vs, total);
  return r2(base * Number(u.comisionPct) / 100);
}

/* ==========================================================================
   UI base: diálogos, encabezado, pestañas, roles
   ========================================================================== */
let vista = 'resumen';
const VISTAS_EXTRA = {}; /* vistas adicionales (p. ej. modo sencillo de producción) */
const ui = { per: 'mes', desde: '', hasta: '', pedFiltro: { q: '', estado: 'abiertos', canal: '', pago: '', desde: '', hasta: '', pruebas: false }, prodSub: 'catalogo', prodFiltro: { q: '', cat: '', estado: '', alerta: '' }, finSub: 'resumen', ajSub: 'config', cliQ: '' };

/* Selector de opciones como botones (radio segmentado, un toque, estado marcado visible).
   Mantiene la interfaz de un <select>: el contenedor tiene .value (leer/asignar) y recibe el evento change. */
let PICK_N = 0;
function pickItems(name, opts, sel) { return opts.map(o => `<label class="pick-o"><input type="radio" name="${name}" value="${esc(String(o.v))}" ${String(o.v) === String(sel) ? 'checked' : ''}><span>${esc(o.n)}</span></label>`).join(''); }
function pickHTML(id, opts, sel, { cls = '', label = '' } = {}) {
  const name = `${id}-${++PICK_N}`;
  return `<div class="pick ${cls}" id="${id}" role="radiogroup" ${label ? `aria-label="${esc(label)}"` : ''} data-pick data-name="${name}">${pickItems(name, opts, sel)}</div>`;
}
function pickInit(root) {
  $$('[data-pick]', root).forEach(el => {
    if (el._pick) return; el._pick = 1;
    Object.defineProperty(el, 'value', { configurable: true,
      get() { const r = el.querySelector('input:checked'); return r ? r.value : ''; },
      set(v) { el.querySelectorAll('input').forEach(i => { i.checked = i.value === String(v); }); } });
  });
}
function pickSet(el, opts, sel) { el.innerHTML = pickItems(el.dataset.name || el.id, opts, sel); }
const metodoOpts = (filtro = () => true) => cfg().metodosPago.filter(filtro).map(m => ({ v: m.id, n: m.nombre }));
const mesesOpts = m => mesesOpciones(m).map(n => ({ v: n, n: `${n} meses` }));
function modal({ title, body, foot = '', cls = '', onClose }) {
  const d = document.createElement('dialog');
  d.className = cls;
  d.innerHTML = `<div class="dlg"><div class="dlg-h"><h3>${title}</h3><button class="btn ghost" data-x aria-label="Cerrar">${ic('x')}</button></div><div class="dlg-b">${body}</div>${foot ? `<div class="dlg-f">${foot}</div>` : ''}</div>`;
  document.body.appendChild(d); pickInit(d);
  d.addEventListener('close', () => { d.remove(); if (onClose) onClose(); });
  d.addEventListener('cancel', e => { /* Esc cierra */ });
  $('[data-x]', d).onclick = () => d.close();
  d.showModal();
  return d;
}
function confirmar(msg, { ok = 'Confirmar', danger = false, motivo = false, motivos = null, titulo = 'Confirmar' } = {}) {
  return new Promise(res => {
    const body = `<p style="margin:0 0 12px">${msg}</p>${motivos ? `<label class="f">Motivo <span class="req">*</span></label><select id="cfMot"><option value="">Elige…</option>${motivos.map(m => `<option>${esc(m)}</option>`).join('')}</select><label class="f" style="margin-top:10px">Nota (opcional)</label><input type="text" id="cfNota">` : ''}${motivo ? `<label class="f">Motivo <span class="req">*</span></label><input type="text" id="cfMot" placeholder="¿Por qué?">` : ''}`;
    let done = false;
    const d = modal({ title: esc(titulo), body, cls: 'narrow', foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn ${danger ? 'danger' : ''}" data-ok>${esc(ok)}</button>`, onClose: () => { if (!done) res(null); } });
    $('[data-c]', d).onclick = () => d.close();
    $('[data-ok]', d).onclick = () => {
      const m = $('#cfMot', d); if (m && !m.value.trim()) { m.classList.add('err'); m.focus(); return; }
      done = true; res({ motivo: m ? m.value.trim() : '', nota: ($('#cfNota', d) || {}).value || '' }); d.close();
    };
  });
}

/* Salida del flujo (cancelar / perdido / devuelto). Si el cliente ya pagó algo, obliga a decidir:
   reembolso (se registra el pago negativo) o retención (otro ingreso, etiquetado). */
function dialogoSalida(o, nuevo, opt = {}) {
  return new Promise(res => {
    const P = pagado(o), own = esDueno();
    /* excepción a la lista fija: solo al marcar Perdido desde el rescate 2 */
    const rescate = !!(opt.rescate && nuevo === 'perdido' && o.estado === 'enviado' && o.rescate2En);
    const motOpts = (rescate ? `<option selected>${esc(MOTIVO_RESCATE)}</option>` : '') + cfg().motivosPerdida.map(m => `<option>${esc(m)}</option>`).join('');
    const metsR = metodoOpts(m => !m.msi);
    const body = `<p style="margin:0 0 12px">¿Marcar <b>${esc(o.folio)}</b> como <b>${esc(EST[nuevo].n)}</b>?</p>
      <label class="f">Motivo <span class="req">*</span></label><select id="cfMot"><option value="">Elige…</option>${motOpts}</select>${rescate ? `<p class="hint" style="margin:6px 0 0">Ya se enviaron los 2 seguimientos (30 min y 24 h) sin respuesta del cliente.</p>` : ''}
      <label class="f" style="margin-top:10px">Nota (opcional)</label><input type="text" id="cfNota">
      ${P > 0.009 && !own ? `<div class="card" style="margin:14px 0 0;padding:12px;border-color:var(--warn)" id="antBox"><b>El cliente pagó ${money(P, 1)}.</b> Reembolsar o retener ese dinero lo decide el dueño: quedará en “Anticipos por reembolsar o decidir”.
        <label class="chk" style="margin-top:8px"><input type="radio" name="antDec" value="pendiente" checked> Que lo decida el dueño</label></div>` : ''}
      ${P > 0.009 && own ? `<div class="card" style="margin:14px 0 0;padding:12px;border-color:var(--warn)" id="antBox"><b>El cliente pagó ${money(P, 1)}.</b> Decide qué pasa con ese dinero <span class="req">*</span>
        <label class="chk" style="margin-top:8px"><input type="radio" name="antDec" value="reembolso"> Reembolsar ${money(P, 1)}</label><div style="margin:4px 0 6px 24px"><span class="f" style="display:block;margin-bottom:4px">Método del reembolso</span>${pickHTML('cfMet', metsR, (metsR.find(x => x.v === 'efectivo') || metsR[0] || {}).v, { label: 'Método del reembolso' })}</div>
        <label class="chk" style="margin-top:6px"><input type="radio" name="antDec" value="retencion"> Retener (cuenta como <b>otro ingreso: anticipo retenido</b>, no como venta)</label>
        <label class="chk" style="margin-top:6px"><input type="radio" name="antDec" value="pendiente"> Decidir después (queda en “Anticipos por reembolsar o decidir”)</label></div>` : ''}`;
    let done = false;
    const d = modal({ title: 'Sacar del flujo', body, cls: 'narrow', foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn danger" data-ok>${esc(EST[nuevo].n)}</button>`, onClose: () => { if (!done) res(null); } });
    const cm = $('#cfMet', d); if (cm) cm.onchange = () => { const r = $('input[name=antDec][value=reembolso]', d); if (r) r.checked = true; };
    $('[data-c]', d).onclick = () => d.close();
    $('[data-ok]', d).onclick = () => {
      const m = $('#cfMot', d); if (!m.value.trim()) { m.classList.add('err'); m.focus(); return; }
      let dec = '';
      if (P > 0.009) { const r = $('input[name=antDec]:checked', d); if (!r) { $('#antBox', d).classList.add('err'); toast('Elige: reembolso, retención o decidir después.', true); return; } dec = r.value; }
      done = true; res({ motivo: m.value.trim(), nota: $('#cfNota', d).value, decision: dec, metodo: ($('#cfMet', d) || {}).value || '' }); d.close();
    };
  });
}
async function sacarDelFlujo(o, nuevo, opt = {}) {
  const r = await dialogoSalida(o, nuevo, opt); if (!r) return false;
  const P = pagado(o);
  setEstado(o, nuevo, r.motivo, r.nota);
  if (r.decision === 'reembolso') registrarPago(o, { monto: -P, metodo: r.metodo || 'efectivo', comision: 0, nota: `Reembolso por ${EST[nuevo].n.toLowerCase()}: ${r.motivo}` });
  else if (r.decision === 'retencion') retenerAnticipo(o, r.motivo + (r.nota ? ' · ' + r.nota : ''));
  return true;
}

/* ---------- marca (plantilla) ---------- */
function logoHTML(cls = 'lg') {
  const m = cfg().marca;
  if (m.logo) return `<img class="lg-img" src="${esc(m.logo)}" alt="${esc(m.nombre)}">`;
  if (m.logoPredeterminado !== false && document.getElementById('lg-full')) return `<svg class="${cls}" viewBox="4 3 732 331" role="img" aria-label="${esc(m.nombre)}"><use href="#lg-full"/></svg>`;
  return `<span style="font-family:var(--serif);font-size:1.6rem;letter-spacing:.06em">${esc(m.nombre)}</span>`;
}
function aplicarMarca() {
  const m = cfg().marca;
  $('#brandLogo').innerHTML = logoHTML();
  $('#brandName').textContent = m.nombre;
  $('#brandSub').textContent = m.subtitulo || '';
  document.title = `${m.subtitulo || 'Panel'} · ${m.nombre}`;
  document.documentElement.style.setProperty('--acc', m.acento || '#9a7b4f');
  $('#hoyTxt').textContent = fmtDia(todayKey(), { weekday: 'long', day: 'numeric', month: 'long' });
}
function renderHeader() {
  aplicarMarca();
  const u = usuario(), own = u.rol === 'dueno';
  document.body.classList.toggle('rol-empleado', !own);
  $('#userChip').innerHTML = `<span class="av">${esc((u.nombre || '?').slice(0, 1).toUpperCase())}</span><span class="nm">${esc(u.nombre)}</span><span class="rl">${own ? 'Dueño' : u.id ? 'Asesor' : '—'}</span>`;
  const n = atiendeAhora();
  const c = n.sinResp.length + n.rescate.length + n.atrasados.length;
  $('#cntPed').textContent = c; $('#cntPed').classList.toggle('hidden', !c);
  const b = [];
  if (ILEGIBLE) b.push(`<div class="danger-b" id="bnIlegible">${ic('alert')}<span><b>No se pudieron leer los datos guardados en este navegador.</b> No se borró nada: se guardó una copia aparte (${nfmt(ILEGIBLE.bytes / 1024, 0)} KB) y el panel <b>no guardará cambios</b> hasta que decidas. Detalle: ${esc(ILEGIBLE.error)}</span><span class="sp"></span><button class="btn sm sec" id="bnIlegDesc">Descargar copia</button><button class="btn sm sec" id="bnIlegRest">Restaurar respaldo</button><button class="btn sm danger" id="bnIlegCero">Empezar de cero</button></div>`);
  if (db.demo) b.push(`<div class="demo">${ic('alert')}<span><b>Datos de demostración.</b> Información ficticia para conocer el panel.${own ? ' PIN demo: dueño 0000 · Ana 1234 · Luis 5678.' : ''}</span><span class="sp"></span>${own ? '<button class="btn sm sec" id="bnQuitarDemo">Quitar demostración</button>' : ''}</div>`);
  if (db.modoPrueba) b.push(`<div class="test">${ic('alert')}<span><b>Modo prueba activo:</b> los pedidos nuevos se marcan como prueba, no cuentan en reportes ni mueven inventario.</span><span class="sp"></span>${own ? '<button class="btn sm sec" id="bnModoPrueba">Desactivar</button>' : ''}</div>`);
  $('#banners').innerHTML = b.join('');
  $('#banners').classList.toggle('hidden', !b.length);
  const q = $('#bnQuitarDemo'); if (q) q.onclick = quitarDemo;
  const mp = $('#bnModoPrueba'); if (mp) mp.onclick = () => { if (!esDueno()) return; db.modoPrueba = false; log('config', 'modoPrueba', 'Modo prueba desactivado'); save(); render(); };
  if (ILEGIBLE) {
    $('#bnIlegDesc').onclick = () => descargarTexto(localStorage.getItem(ILEGIBLE.clave) || '', `datos-ilegibles-${todayKey()}.json`);
    $('#bnIlegRest').onclick = () => $('#fileIn').click();
    $('#bnIlegCero').onclick = async () => {
      if (!await confirmar('Se empezará con un panel vacío. La copia ilegible <b>se conserva aparte</b> en este navegador y puedes descargarla cuando quieras.', { ok: 'Empezar de cero', danger: true, titulo: 'Empezar de cero' })) return;
      const cl = ILEGIBLE.clave; ILEGIBLE = null; db = emptyDB(); log('respaldo', cl, 'Datos ilegibles apartados; se empezó de cero', `Copia conservada en ${cl}`); save(); render();
    };
  }
}
function go(v) {
  if (v === 'finanzas' && !esDueno()) v = 'resumen';
  vista = v;
  $$('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.v === v));
  $$('section.view').forEach(s => s.classList.toggle('active', s.id === 'v-' + v));
  render();
  window.scrollTo(0, 0);
  const tb = $('#tabs button.active'); if (tb && tb.scrollIntoView) tb.scrollIntoView({ block: 'nearest', inline: 'center' });
  tabsFade();
}
function descargarTexto(txt, nombre, tipo = 'application/json') {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
/* ---------- candado de pantalla: PIN del dueño obligatorio y sesión obligatoria ---------- */
function estadoCandado() { if (ILEGIBLE || USUARIO_FORZADO) return null; if (faltaPinDueno()) return 'crear'; if (!usuario().id) return 'sesion'; return null; }
const AVISO_PIN = 'El PIN es un <b>candado de pantalla, no seguridad</b>: los datos se guardan sin cifrar en este navegador y alguien con acceso al equipo podría leerlos.';
function renderCandado() {
  const st = estadoCandado();
  let el = $('#lockscreen');
  document.body.classList.toggle('bloqueado', !!st);
  if (!st) { if (el) el.remove(); return false; }
  if (!el) { el = document.createElement('div'); el.id = 'lockscreen'; el.className = 'lockscreen'; document.body.appendChild(el); }
  if (el.dataset.st === st) return true;
  el.dataset.st = st;
  const vacio = !db.productos.length && !db.pedidos.length;
  if (st === 'crear') {
    const d = duenoPrincipal();
    el.innerHTML = `<div class="lk-card"><div class="lk-logo">${logoHTML()}</div><h2>Crea el PIN del dueño</h2>
      <p class="muted">Primer uso en este navegador. El dueño entra con un PIN de 4 a 8 dígitos; los asesores eligen su usuario.</p>
      <label class="f">Nombre del dueño</label><input type="text" id="pinNombre" value="${esc(d.nombre === 'Dueño' ? '' : d.nombre)}" placeholder="Dueño">
      <div class="grid2e" style="gap:10px"><div><label class="f">PIN nuevo <span class="req">*</span></label><input type="password" inputmode="numeric" maxlength="8" id="pinNuevo" autocomplete="new-password"></div><div><label class="f">Repite el PIN <span class="req">*</span></label><input type="password" inputmode="numeric" maxlength="8" id="pinNuevo2" autocomplete="new-password"></div></div>
      <button class="btn" id="pinCrear" style="width:100%;margin-top:14px">Crear PIN y entrar</button>
      <p class="hint" style="margin-top:12px">${AVISO_PIN}</p>
      ${vacio ? `<div class="lk-or"><span>o</span></div><button class="btn sec" id="btnDemoInicio" style="width:100%">Explorar con datos de demostración</button><p class="hint">Negocio ficticio en Guadalajara. Se quita con un clic; PIN demo del dueño: 0000.</p>` : ''}</div>`;
    $('#pinCrear', el).onclick = async () => {
      const a = $('#pinNuevo', el).value.trim(), b = $('#pinNuevo2', el).value.trim();
      if (!/^\d{4,8}$/.test(a)) { $('#pinNuevo', el).classList.add('err'); toast('El PIN debe tener de 4 a 8 dígitos.', true); return; }
      if (a !== b) { $('#pinNuevo2', el).classList.add('err'); toast('Los PIN no coinciden.', true); return; }
      const nm = $('#pinNombre', el).value.trim(); if (nm) d.nombre = nm;
      $('#pinCrear', el).disabled = true;
      try { await fijarPin(d, a); } catch (e) { $('#pinCrear', el).disabled = false; toast(e.message, true); return; }
      localStorage.setItem(SKEY, d.id); marcarActividad();
      log('usuario', d.id, 'PIN del dueño creado', 'Primer uso');
      save(); render(); toast('PIN creado. Sesión: ' + d.nombre);
    };
    const bd = $('#btnDemoInicio', el); if (bd) bd.onclick = cargarDemo;
  } else {
    const us = db.usuarios.filter(u => u.activo !== false);
    el.innerHTML = `<div class="lk-card"><div class="lk-logo">${logoHTML()}</div><h2>¿Quién eres?</h2>
      <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0">${us.map((u, i) => `<label class="chk" style="border:1px solid var(--line);padding:10px 12px;border-radius:2px"><input type="radio" name="lkUsr" value="${u.id}" ${i === 0 ? 'checked' : ''}> <b>${esc(u.nombre)}</b> <span class="tag ${u.rol === 'dueno' ? 'dark' : ''}">${u.rol === 'dueno' ? 'Dueño' : 'Asesor'}</span></label>`).join('')}</div>
      <div id="lkPinBox"><label class="f">PIN</label><input type="password" inputmode="numeric" maxlength="8" id="lkPin" autocomplete="off"></div>
      <p class="lk-msg" id="lkMsg" role="alert"></p>
      <button class="btn" id="lkOk" style="width:100%;margin-top:14px">Entrar</button>
      <p class="hint" style="margin-top:12px">${AVISO_PIN}</p></div>`;
    const upd = () => { const u = db.usuarios.find(x => x.id === $('input[name=lkUsr]:checked', el).value); $('#lkPinBox', el).classList.toggle('hidden', !tienePin(u)); };
    $$('input[name=lkUsr]', el).forEach(r => r.onchange = upd); upd();
    let ocupado = false, pendiente = false;
    const entrar = async () => {
      if (ocupado) { pendiente = true; return; } /* se revisa en cuanto termine el intento en curso (no se pierde) */
      const u = db.usuarios.find(x => x.id === $('input[name=lkUsr]:checked', el).value);
      if (tienePin(u)) {
        const pin = $('#lkPin', el).value;
        ocupado = true; const r = await intentarPin(u, pin); ocupado = false;
        if (!r.ok) {
          $('#lkMsg', el).textContent = r.msg; toast(r.msg, true);
          if ($('#lkPin', el).value === pin) { $('#lkPin', el).classList.add('err'); $('#lkPin', el).value = ''; }
          if (pendiente) { pendiente = false; if ($('#lkPin', el).value) entrar(); }
          return;
        }
      }
      pendiente = false;
      localStorage.setItem(SKEY, u.id); marcarActividad(); log('sesion', u.id, 'Inicio de sesión', u.nombre); save(); render(); toast('Sesión: ' + u.nombre);
    };
    $('#lkOk', el).onclick = entrar; $('#lkPin', el).onkeydown = e => { if (e.key === 'Enter') entrar(); };
  }
  return true;
}
function render() {
  renderHeader();
  if (renderCandado()) { $$('section.view').forEach(s => s.innerHTML = ''); return; }
  if (vista === 'finanzas' && !esDueno()) { vista = 'resumen'; $$('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.v === vista)); $$('section.view').forEach(s => s.classList.toggle('active', s.id === 'v-' + vista)); }
  const f = { resumen: renderResumen, pedidos: renderPedidos, productos: renderProductos, clientes: renderClientes, finanzas: renderFinanzas, ajustes: renderAjustes }[vista] || VISTAS_EXTRA[vista];
  try { f(); } catch (e) { console.error(e); $('#v-' + vista).innerHTML = `<div class="card"><b>Error al mostrar esta sección.</b><pre style="white-space:pre-wrap">${esc(e.stack || e)}</pre></div>`; }
  ofrecerBorrador();
}
/* tras desbloquear (o recargar), el mismo usuario recupera el pedido que estaba capturando */
function ofrecerBorrador() {
  const b = leerBorrador(); if (!b || document.querySelector('dialog[open]')) return;
  const u = usuario(); if (!u.id || b.usuario !== u.id) return;
  if (b.editId && !pedById(b.editId)) { borrarBorrador(); return; }
  setTimeout(() => { if (document.querySelector('dialog[open]') || !usuario().id) return; const bb = leerBorrador(); if (!bb || bb.usuario !== usuario().id) return; editarPedido(bb.editId || undefined, null, bb); toast('Pedido sin guardar recuperado'); }, 0);
}

function tabsFade() { const t = $('#tabs'); if (!t) return; t.classList.toggle('fade-r', t.scrollLeft + t.clientWidth < t.scrollWidth - 4); t.classList.toggle('fade-l', t.scrollLeft > 4); }

/* ---------- cambio de usuario con PIN ---------- */
function cambiarUsuario() {
  const act = usuario();
  const body = `<p class="muted" style="margin:0 0 12px;font-size:.84rem">Cambio rápido de usuario en este dispositivo. El asesor no ve costos, utilidad, gastos ni configuración.</p>
  <div style="display:flex;flex-direction:column;gap:8px">${db.usuarios.filter(u => u.activo !== false).map(u => `<label class="chk" style="border:1px solid var(--line);padding:10px 12px;border-radius:2px"><input type="radio" name="usr" value="${u.id}" ${u.id === act.id ? 'checked' : ''}> <b>${esc(u.nombre)}</b> <span class="tag ${u.rol === 'dueno' ? 'dark' : ''}">${u.rol === 'dueno' ? 'Dueño' : 'Empleado / asesor'}</span>${tienePin(u) ? ic('lock', 'sm') : ''}</label>`).join('')}</div>
  <div id="pinBox" style="margin-top:12px" class="hidden"><label class="f">PIN</label><input type="password" inputmode="numeric" id="pinIn" autocomplete="off"></div>
  <p class="hint" style="margin-top:10px">${AVISO_PIN}</p>`;
  const d = modal({ title: 'Usuario', body, cls: 'narrow', foot: `<button class="btn ghost" id="btnBloquear">${ic('lock')} Bloquear pantalla</button><span class="sp" style="flex:1"></span><button class="btn sec" data-c>Cancelar</button><button class="btn" data-ok>Entrar</button>` });
  $('#btnBloquear', d).onclick = () => { localStorage.removeItem(SKEY); log('sesion', act.id, 'Pantalla bloqueada', act.nombre); save(); d.close(); render(); };
  const upd = () => { const id = $('input[name=usr]:checked', d).value; const u = db.usuarios.find(x => x.id === id); $('#pinBox', d).classList.toggle('hidden', !(tienePin(u) && id !== act.id)); };
  $$('input[name=usr]', d).forEach(r => r.onchange = upd);
  $('[data-c]', d).onclick = () => d.close();
  $('[data-ok]', d).onclick = async () => {
    const id = $('input[name=usr]:checked', d).value; const u = db.usuarios.find(x => x.id === id);
    if (tienePin(u) && id !== act.id) { const pin = $('#pinIn', d).value; const r = await intentarPin(u, pin); if (!r.ok) { if ($('#pinIn', d).value === pin) { $('#pinIn', d).classList.add('err'); $('#pinIn', d).value = ''; } toast(r.msg, true); return; } }
    localStorage.setItem(SKEY, id); marcarActividad();
    log('sesion', id, 'Cambio de usuario', `${act.nombre} → ${u.nombre}`);
    save(); d.close(); go(u.rol !== 'dueno' && (vista === 'finanzas') ? 'resumen' : vista);
    toast(`Sesión: ${u.nombre}`);
  };
}

/* ---------- campos de producto visibles por rol ---------- */
const soloDueno = html => esDueno() ? html : '';

/* ==========================================================================
   Resumen: 5 franjas
   ========================================================================== */
function semanaActual() { const t = todayKey(); const d = dow(t); const a = addDays(t, -((d + 6) % 7)); return { a, b: t }; }
function respuestaSemana() {
  const { a, b } = semanaActual();
  const k = kpis(a, b);
  const pf = prorrateoFijos(a, b), fij = pf.monto;
  const vari = r2(sum(gastosEn(a, b).filter(g => g.fijo !== 'fijo'), g => g.monto));
  const neto = r2(k.utilidad + k.otros - fij - vari);
  return { a, b, k, fij, fijTxt: pf.texto, vari, neto };
}
function cmpHTML(cur, prev, tipo) {
  if (cur === null || prev === null || cur === undefined || prev === undefined) return `<span class="eq">—</span> sin comparación`;
  if (tipo === 'pp') { const d = (cur - prev) * 100; const cl = Math.abs(d) < 0.05 ? 'eq' : d > 0 ? 'up' : 'dn'; return `<span class="${cl}">${d > 0 ? '▲' : d < 0 ? '▼' : '•'} ${Math.abs(d).toLocaleString(LOC(), { maximumFractionDigits: 1 })} pts</span> vs anterior`; }
  if (!prev) return cur ? `<span class="up">▲ nuevo</span> vs anterior (0)` : `<span class="eq">• igual</span> vs anterior`;
  const d = (cur - prev) / Math.abs(prev); const cl = Math.abs(d) < 0.005 ? 'eq' : d > 0 ? 'up' : 'dn';
  return `<span class="${cl}">${d > 0 ? '▲' : d < 0 ? '▼' : '•'} ${Math.abs(d * 100).toLocaleString(LOC(), { maximumFractionDigits: 0 })} %</span> vs ${tipo === 'n' ? nfmt(prev, 0) : money0(prev)}`;
}
function goalHTML(cur, meta, fmt) {
  if (!meta) return `<div class="goal"><span style="width:0"></span></div><div class="goal-t none">Sin meta · se define en Configuración</div>`;
  const p = Math.max(0, Math.min(1, (cur || 0) / meta));
  return `<div class="goal"><span class="${p >= 1 ? 'done' : ''}" style="width:${(p * 100).toFixed(1)}%"></span></div><div class="goal-t">${Math.round(((cur || 0) / meta) * 100)} % de la meta ${fmt(meta)}</div>`;
}
function kpiCard(lbl, val, cmp, goal, id) { return `<div class="kpi" data-k="${id}"><div class="lbl">${lbl}</div><div class="val num">${val}</div><div class="cmp">${cmp}</div>${goal}</div>`; }

function renderResumen() {
  const el = $('#v-resumen');
  const own = esDueno();
  const r = rangoDe(ui.per, ui.desde, ui.hasta);
  const k = kpis(r.a, r.b), kp = kpis(r.pa, r.pb);
  const at = atiendeAhora();
  let h = '';
  if (!db.productos.length && !db.pedidos.length) h += `<div class="card welcome" id="bienvenida"><h2>Bienvenido a tu panel <small>${esc(cfg().marca.nombre)}</small></h2>
    <p class="muted" style="margin:0 0 14px;font-size:.88rem;max-width:720px">El panel está vacío: no trae datos inventados. Empieza en este orden, o carga un negocio ficticio para recorrerlo.</p>
    <ol class="steps"><li><b>Configura tu tienda</b> — WhatsApp, zonas, métodos de pago, meta mensual. <button class="btn ghost sm" data-go="ajustes">Abrir</button></li><li><b>Da de alta productos</b> — equipos por IMEI con su costo, accesorios por cantidad. <button class="btn ghost sm" data-go="productos">Abrir</button></li><li><b>Registra tu primer pedido</b> y sus pagos. <button class="btn ghost sm" id="bvNuevo">Nuevo pedido</button></li></ol>
    <div class="toolbar" style="margin-top:14px">${esDueno() && !$('#lockscreen') ? `<button class="btn acc" id="btnDemoInicio">Cargar datos de demostración</button><span class="muted" style="font-size:.74rem">Se marcan como demostración y se quitan con un clic.</span>` : ''}</div></div>`;

  /* 1. Atiende ahora (solo si hay algo pendiente) */
  if (at.total) {
    const row = (o, txt, t, late) => `<div class="attn-row" data-ped="${o.id}"><span class="nm"><b>${esc(o.folio)}</b> · ${esc(o.cliente)}${txt ? ' · ' + txt : ''}</span><span class="t ${late ? 'late' : ''}">${t}</span></div>`;
    const col = (t, arr, f, vacio, id) => `<div class="attn-c" id="${id}"><h4>${t}<span class="n">${arr.length || ''}</span></h4>${arr.length ? arr.slice(0, 5).map(f).join('') + (arr.length > 5 ? `<div class="attn-empty">y ${arr.length - 5} más…</div>` : '') : `<div class="attn-empty">${vacio}</div>`}</div>`;
    h += `<div class="attn" id="atiende"><div class="attn-h"><span class="k">Franja 1</span><b>Atiende ahora</b><span class="sp"></span><span style="font-size:.72rem;color:#cfc9bf">${plural(at.total, 'pendiente')}</span></div><div class="attn-g">
      ${col('Sin respuesta', at.sinResp, x => row(x.o, 'esperando', dur(x.min), x.late), 'Todos respondidos', 'colSinResp')}
      ${at.rescate.length ? col('Rescate', at.rescate, x => row(x.o, x.paso === 3 ? 'marcar perdido' : 'enviar rescate ' + x.paso, dur(x.min), true), '', 'colRescate') : ''}
      ${at.atrasados.length ? col('Atrasados', at.atrasados, x => row(x.o, EST[x.o.estado].c.toLowerCase(), dur(x.min), true), '', 'colAtrasados') : ''}
      ${at.cobros.length ? col('Cobros pendientes', at.cobros, x => row(x.o, money0(x.saldo), dur(x.min), x.late), '', 'colCobros') : ''}
      ${at.listos.length ? col('Listos sin recoger', at.listos, x => row(x.o, '', dur(x.min), x.late), '', 'colListos') : ''}
      ${at.anticipos.length ? col('Anticipos por reembolsar o decidir', at.anticipos, x => row(x.o, EST[x.o.estado].c.toLowerCase() + ' · ' + money0(x.monto), dur(x.min), true), '', 'colAnticipos') : ''}
      ${at.agotados.length ? col('Agotados que pidieron', at.agotados, x => `<div class="attn-row" data-prod="${x.p.id}"><span class="nm">${esc(nombreProd(x.p))}</span><span class="t late">${plural(x.n, 'vez', 'veces')}</span></div>`, '', 'colAgotados') : ''}
    </div>${!horarioConfigurado() ? '<div class="attn-note">Los tiempos cuentan 24 h: captura el horario por día en Tienda y respaldo → Configuración para medir solo horas abiertas.</div>' : ''}</div>`;
  } else h += `<div class="allgood">${ic('checkc')}<span><b style="color:var(--ink)">Nada pendiente.</b> No hay pedidos sin respuesta, rescates, atrasos, cobros, entregas en espera, anticipos por decidir ni agotados solicitados.</span></div>`;
  if (own && (db.productos.length || db.pedidos.length)) {
    const ref = db.ultimoRespaldo || db.creado; const dias = Math.max(0, daysBetween(dayKey(ref), todayKey()));
    const cls = !db.ultimoRespaldo && dias >= 1 || dias >= 7 ? 'bad' : dias >= 3 ? 'warn' : 'ok';
    h += `<div class="backup-strip ${cls}" id="respaldoStrip">${ic('download')}<span><b id="diasSinRespaldo">${db.ultimoRespaldo ? plural(dias, 'día', 'días') + ' sin respaldo' : 'Nunca has descargado un respaldo'}</b>${db.ultimoRespaldo ? ` · último: ${fmtFecha(db.ultimoRespaldo)}` : ''}. <span class="muted">Los datos viven solo en <b>este navegador de este dispositivo</b>: no se sincronizan con otro equipo y se pierden si se borra el navegador.</span></span><span class="sp"></span><button class="btn sm" id="btnRespaldoYa">Descargar respaldo</button></div>`;
  }

  /* 2. Dinero */
  h += `<div class="strip-t"><h2><span class="k">Franja 2</span>Dinero</h2><div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px"><div class="seg" id="perSeg">${[['hoy', 'Hoy'], ['7d', '7 días'], ['mes', 'Mes'], ['custom', 'Personalizado']].map(([v, n]) => `<button data-p="${v}" class="${ui.per === v ? 'on' : ''}">${n}</button>`).join('')}</div>${ui.per === 'custom' ? `<span class="custom-r"><input type="date" id="perDesde" value="${r.a}"><input type="date" id="perHasta" value="${r.b}"></span>` : ''}</div></div>`;
  if (own) {
    const s = respuestaSemana();
    const si = s.neto > 0;
    const sinDatos = !s.k.vendido && !s.k.cobrado && !s.fij && !s.vari;
    h += `<div class="answer" id="ganeSemana"><div><div class="q">¿Gané dinero esta semana?</div><div class="a ${sinDatos ? '' : si ? 'si' : 'no'}">${sinDatos ? 'Aún sin movimientos' : (si ? 'Sí, ' : 'No, ') + money0(s.neto)}</div></div><div class="d">Del ${fmtDia(s.a, { weekday: 'short', day: 'numeric' })} a hoy: utilidad bruta <b>${money0(s.k.utilidad)}</b> (sobre ${money0(s.k.vendido)} vendidos)${s.k.otros ? ` + anticipos retenidos <b>${money0(s.k.otros)}</b>` : ''} − gastos fijos prorrateados <b id="fijSemTxt">${esc(s.fijTxt)}</b> − gastos variables <b>${money0(s.vari)}</b>.${!db.gastos.some(g => g.fijo === 'fijo') ? ' <span style="color:#e8c48d">Registra tus gastos fijos para que la respuesta sea real.</span>' : ''}</div></div>`;
  }
  const meta = own ? metaPeriodo(r) : 0, metaC = own ? metaPeriodo(r, 'metaCobrado') : 0, M = own ? (cfg().metas || {}) : {};
  const prorr = v => { if (!v) return 0; let t = 0, x = r.a; while (x <= r.b) { t += v / daysInMonth(x); x = addDays(x, 1); } return t; };
  h += `<div class="kpis" id="kpis">
    ${kpiCard(own ? 'Vendido' : 'Mis ventas', money0(k.vendido), cmpHTML(k.vendido, kp.vendido), own ? goalHTML(k.vendido, meta, money0) : '', 'vendido')}
    ${kpiCard(own ? 'Cobrado <span class="muted">· caja</span>' : 'Cobrado de mis pedidos', money0(k.cobrado), cmpHTML(k.cobrado, kp.cobrado), own ? goalHTML(k.cobrado, metaC, money0).replace('Sin meta · se define en Configuración', 'Sin meta de cobro · se define en Configuración') : '', 'cobrado')}
    ${own ? kpiCard('Utilidad bruta', money0(k.utilidad), cmpHTML(k.utilidad, kp.utilidad), goalHTML(k.utilidad, prorr(M.utilidad), money0), 'utilidad') : kpiCard('Mi comisión', (() => { const c = comisionAsesor(usuario().id, r.a, r.b); return c === null ? '—' : money0(c); })(), '<span class="eq">según tu % configurado</span>', '', 'comision')}
    ${own ? kpiCard('Margen', pct(k.margen), cmpHTML(k.margen, kp.margen, 'pp'), goalHTML(k.margen, M.margen ? M.margen / 100 : 0, v => pct(v, 0)), 'margen') : kpiCard('Piezas', nfmt(k.piezas, 0), cmpHTML(k.piezas, kp.piezas, 'n'), '', 'piezas')}
    ${kpiCard('Ticket promedio', k.ticket === null ? '—' : money0(k.ticket), cmpHTML(k.ticket, kp.ticket), goalHTML(k.ticket, M.ticket, money0), 'ticket')}
    ${kpiCard('Pedidos', nfmt(k.pedidos, 0), cmpHTML(k.pedidos, kp.pedidos, 'n'), goalHTML(k.pedidos, Math.round(prorr(M.pedidos)), v => nfmt(v, 0)), 'pedidos')}
  </div>`;
  const ind = indicadores(r.a, r.b);
  const pc = porCobrar();
  h += `<div class="mini" id="indicadores">
    <div><div class="l">${own ? 'Por cobrar' : 'Mis pedidos por cobrar'}</div><div class="v">${money0(sum(pc, x => x.saldo))}</div><div class="s">${plural(pc.length, 'pedido')}${pc.length ? ' · el más viejo ' + pc[0].dias + ' d' : ''}</div></div>
    <div><div class="l">Tasa de adjunto</div><div class="v" id="attachRate">${pct(k.adjunto, 0)}</div><div class="s">${k.adjuntos} de ${plural(k.ancla, 'equipo ancla', 'equipos ancla')}</div></div>
    <div><div class="l">Artículos / pedido</div><div class="v">${nfmt(k.artPorPedido, 2)}</div><div class="s">${plural(k.piezas, 'pieza')}</div></div>
    <div><div class="l">Cierre por WhatsApp</div><div class="v">${pct(ind.cierreWA, 0)}</div><div class="s">${ind.waCob} cobrados de ${ind.waN}</div></div>
    <div><div class="l">1ª respuesta (mediana)</div><div class="v" id="primeraResp">${ind.primeraResp === null ? '—' : dur(ind.primeraResp)}</div><div class="s">${plural(ind.primeraRespN, 'pedido')} que entraron sin confirmar · meta ≤ ${cfg().sla.enviado} min${horarioConfigurado() ? ' en horario' : ''}</div></div>
    ${own ? `<div><div class="l">Inventario a costo</div><div class="v">${money0(ind.inventario)}</div><div class="s">${ind.diasInventario === null ? 'sin ventas 30 d' : nfmt(ind.diasInventario, 0) + ' días de inventario'}</div></div>` : `<div><div class="l">Perdidos</div><div class="v">${ind.perdidos}</div><div class="s">de ${ind.creados} recibidos</div></div>`}
  </div>`;

  /* 3. Tendencia diaria */
  h += `<div class="card" id="tendencia"><h2><span><span class="strip-t" style="display:inline"><span class="k">Franja 3</span></span>Tendencia diaria</span><small>${esc(r.label)} vs periodo anterior</small></h2>${chartHTML(r)}</div>`;

  /* 4. Productos  5. Canales */
  h += `<div class="grid2"><div class="card" id="rankProd"><h2><span><span class="strip-t" style="display:inline"><span class="k">Franja 4</span></span>Productos</span><small>${own ? 'por utilidad' : 'por unidades'} · ${esc(r.label)}</small></h2>${rankingHTML(k, own)}<div class="sec-t" style="margin-top:18px">Cobertura de stock <span class="muted" style="letter-spacing:.1em">días = stock ÷ venta diaria (30 d)</span></div>${coberturaHTML()}</div>
  <div class="card" id="canales"><h2><span><span class="strip-t" style="display:inline"><span class="k">Franja 5</span></span>Canales y clientes</span><small>${esc(r.label)}</small></h2>${canalesHTML(k, r)}</div></div>`;

  el.innerHTML = h;
  const bd = $('#btnDemoInicio', el); if (bd) bd.onclick = cargarDemo;
  const br = $('#btnRespaldoYa', el); if (br) br.onclick = () => { exportarRespaldo(); renderResumen(); };
  const bn = $('#bvNuevo', el); if (bn) bn.onclick = () => editarPedido();
  $$('[data-go]', el).forEach(b => b.onclick = () => go(b.dataset.go));
  $$('#perSeg button', el).forEach(b => b.onclick = () => { ui.per = b.dataset.p; renderResumen(); });
  const pd = $('#perDesde', el), ph = $('#perHasta', el);
  if (pd) { pd.onchange = ph.onchange = () => { ui.desde = pd.value; ui.hasta = ph.value; renderResumen(); }; }
  $$('[data-ped]', el).forEach(x => x.onclick = () => abrirDetalle(x.dataset.ped));
  $$('[data-prod]', el).forEach(x => x.onclick = () => editarProducto(x.dataset.prod));
}

function chartHTML(r) {
  let a = r.a, b = r.b, pa = r.pa;
  if (ui.per === 'hoy') { a = addDays(r.b, -13); pa = addDays(a, -14); }
  let n = daysBetween(a, b) + 1; if (n > 62) { a = addDays(b, -61); n = 62; pa = addDays(a, -62); }
  const dias = [], vend = {}, cob = {}, prevV = {};
  for (let i = 0; i < n; i++) dias.push(addDays(a, i));
  vendidos(a, b).forEach(o => { const d = dayKey(fechaVenta(o)); const T = total(o); vend[d] = (vend[d] || 0) + T; cob[d] = (cob[d] || 0) + Math.min(T, Math.max(0, pagado(o))); });
  vendidos(pa, addDays(pa, n - 1)).forEach(o => { const i = daysBetween(pa, dayKey(fechaVenta(o))); prevV[i] = (prevV[i] || 0) + total(o); });
  const metaD = esDueno() ? (Number(cfg().metaMensual) || 0) / daysInMonth(b) : 0;
  const maxV = Math.max(1, ...dias.map(d => vend[d] || 0), ...Object.values(prevV), metaD) * 1.12;
  const W = 1000, H = 250, L = 56, R = 10, T = 12, B = 30, cw = (W - L - R) / n, bw = Math.max(3, Math.min(34, cw * .62));
  const y = v => T + (H - T - B) * (1 - v / maxV);
  const step = niceStep(maxV / 4);
  let g = '';
  for (let v = 0; v <= maxV; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#eee9e0"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="10.5" fill="#7a756d">${compact(v)}</text>`;
  let bars = '', lbl = '';
  const every = Math.ceil(n / 15);
  dias.forEach((d, i) => {
    const x = L + cw * i + (cw - bw) / 2, v = vend[d] || 0, c = cob[d] || 0;
    if (v > 0) { bars += `<rect x="${x}" y="${y(v)}" width="${bw}" height="${y(0) - y(v)}" fill="#d9cdb8"><title>${fmtDia(d)} · vendido ${money0(v)} · por cobrar ${money0(v - c)}</title></rect>`; if (c > 0) bars += `<rect x="${x}" y="${y(c)}" width="${bw}" height="${y(0) - y(c)}" fill="#111"><title>${fmtDia(d)} · cobrado ${money0(c)}</title></rect>`; }
    if (i % every === 0 || i === n - 1) lbl += `<text x="${L + cw * i + cw / 2}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="${d === todayKey() ? '#111' : '#7a756d'}" font-weight="${d === todayKey() ? 700 : 400}">${fmtDia(d, { day: 'numeric', month: n > 20 ? undefined : 'short' }).replace('.', '')}</text>`;
  });
  const pts = dias.map((d, i) => `${L + cw * i + cw / 2},${y(prevV[i] || 0)}`).join(' ');
  const line = `<polyline points="${pts}" fill="none" stroke="${getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#9a7b4f'}" stroke-width="2" stroke-linejoin="round"/>`;
  const meta = metaD ? `<line x1="${L}" x2="${W - R}" y1="${y(metaD)}" y2="${y(metaD)}" stroke="#3d7a57" stroke-width="1.4" stroke-dasharray="5 5"/><text x="${W - R}" y="${y(metaD) - 6}" text-anchor="end" font-size="10.5" fill="#3d7a57">meta diaria ${money0(metaD)}</text>` : '';
  const vacio = !Object.keys(vend).length && !Object.keys(prevV).length ? `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13" fill="#a39d93">Sin ventas en este periodo</text>` : '';
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Ventas diarias">${g}${bars}${line}${meta}${lbl}${vacio}</svg></div>
  <div class="legend"><span><i style="background:#111"></i>Cobrado</span><span><i style="background:#d9cdb8"></i>Por cobrar</span><span><i style="background:var(--acc);height:2px;vertical-align:3px"></i>Periodo anterior</span><span><i style="border-top:2px dashed #3d7a57;height:0;vertical-align:3px"></i>Meta diaria${metaD ? '' : ' (sin definir)'}</span></div>`;
}
function niceStep(x) { const p = Math.pow(10, Math.floor(Math.log10(Math.max(x, 1)))); const f = x / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
function compact(v) { return v >= 1e6 ? '$' + (v / 1e6).toLocaleString(LOC(), { maximumFractionDigits: 1 }) + ' M' : v >= 1000 ? '$' + (v / 1000).toLocaleString(LOC(), { maximumFractionDigits: 1 }) + ' k' : '$' + Math.round(v); }

function utilidadPorProducto(vs) {
  const m = {};
  /* misma base que la utilidad bruta: los ajustes del pedido (descuento general, envío cobrado − costo real, comisiones)
     se reparten entre sus renglones en proporción a su importe; la suma del ranking = utilidad bruta del periodo */
  vs.forEach(o => {
    const neto = i => i.cantidad * i.precio - (i.descuento || 0);
    const base = sum(o.items, neto); const aj = -(Number(o.descuentoExtra) || 0) + (Number(o.envioCobrado) || 0) - comisiones(o) - (Number(o.envioCostoReal) || 0);
    o.items.forEach(i => { const key = i.productoId || i.nombre; const x = m[key] || (m[key] = { nombre: i.nombre, pid: i.productoId, u: 0, util: 0, venta: 0 }); const sh = base > 0 ? neto(i) / base : 1 / o.items.length; x.u += i.cantidad; x.venta += neto(i); x.util += neto(i) - i.cantidad * (i.costo || 0) + aj * sh; });
  });
  return m;
}
function rankingHTML(k, own) {
  const m = utilidadPorProducto(k.vs);
  const arr = Object.values(m).sort((a, b) => own ? b.util - a.util : b.u - a.u).slice(0, 8);
  if (!arr.length) return `<div class="empty">Sin ventas en el periodo.</div>`;
  const mx = Math.max(...arr.map(x => own ? x.util : x.u), 1);
  return `<div class="tbl-wrap"><table class="t"><thead><tr><th>#</th><th>Producto</th><th class="n">Unidades</th>${own ? '<th class="n">Venta</th><th class="n">Utilidad</th>' : ''}</tr></thead><tbody>${arr.map((x, i) => `<tr><td class="muted">${i + 1}</td><td><span class="prod-name">${esc(x.nombre)}</span><div class="rank-bar"><span style="width:${Math.max(2, ((own ? x.util : x.u) / mx) * 100)}%"></span></div></td><td class="n">${x.u}</td>${own ? `<td class="n">${money0(x.venta)}</td><td class="n"><b>${money0(x.util)}</b></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}
function coberturaHTML() {
  const arr = db.productos.filter(p => real(p) && p.estado === 'activo').map(p => ({ p, i: infoProducto(p) })).filter(x => x.i.v30 > 0 || x.i.st > 0);
  arr.sort((a, b) => (a.i.cobertura ?? 1e9) - (b.i.cobertura ?? 1e9) || b.i.v30 - a.i.v30);
  const top = arr.slice(0, 8);
  if (!top.length) return `<div class="empty">Aún no hay productos activos con stock o ventas.</div>`;
  return `<div class="tbl-wrap"><table class="t"><thead><tr><th>Producto</th><th class="n">Stock</th><th class="n">Venta/día</th><th>Cobertura</th><th class="n">Surtido</th><th class="n">Reorden</th></tr></thead><tbody>${top.map(({ p, i }) => {
    const surt = Number(p.diasSurtido) || 0; const c = i.cobertura;
    const cls = c === null ? '' : surt && c < surt ? 'low' : surt && c < surt + (Number(cfg().seguridadDias) || 0) ? 'mid' : '';
    const w = c === null ? 100 : Math.min(100, (c / Math.max(surt * 2, 30)) * 100);
    return `<tr class="click" data-prod="${p.id}"><td><span class="prod-name">${esc(nombreProd(p))}</span>${cls === 'low' ? ` <span class="tag bad">Pedir ya</span>` : ''}${i.agotado ? ` <span class="tag bad">Agotado</span>` : ''}</td><td class="n">${i.st}</td><td class="n">${nfmt(i.diaria, 2)}</td><td class="nowrap"><span class="cov-bar"><span class="${cls}" style="width:${w}%"></span></span>${c === null ? '<span class="muted">sin ventas</span>' : nfmt(c, 0) + ' d'}</td><td class="n">${surt ? surt + ' d' : '<span class="muted">—</span>'}</td><td class="n">${i.reorden ?? '—'}</td></tr>`;
  }).join('')}</tbody></table></div>${arr.some(x => !Number(x.p.diasSurtido)) ? '<div class="hint">Captura los días de surtido del proveedor en cada producto para activar la alerta de reorden.</div>' : ''}`;
}
function canalesHTML(k, r) {
  const m = {}; k.vs.forEach(o => { const x = m[o.canal] || (m[o.canal] = { v: 0, n: 0 }); x.v += total(o); x.n++; });
  const arr = Object.entries(m).sort((a, b) => b[1].v - a[1].v);
  const mx = Math.max(1, ...arr.map(x => x[1].v));
  const clientes = [...new Set(k.vs.map(o => o.clienteId))];
  const rec = clientes.filter(cid => db.pedidos.filter(o => o.clienteId === cid && real(o) && CONF.has(o.estado) && dayKey(fechaVenta(o)) <= r.b).length >= 2).length;
  const ind = indicadores(r.a, r.b);
  const ases = {}; k.vs.forEach(o => { if (!o.asesor) return; const x = ases[o.asesor] || (ases[o.asesor] = { v: 0, n: 0 }); x.v += total(o); x.n++; });
  return `${arr.length ? arr.map(([c, x]) => `<div class="chan-row"><span>${esc(canalName(c))}</span><span class="b"><span style="width:${(x.v / mx) * 100}%"></span></span><span class="num nowrap">${money0(x.v)} <span class="muted">· ${x.n}</span></span></div>`).join('') : '<div class="empty">Sin ventas en el periodo.</div>'}
  <div class="grid2e" style="margin-top:16px;gap:12px"><div class="ring"><div class="pct" id="pctRecurrentes">${clientes.length ? Math.round((rec / clientes.length) * 100) + ' %' : '—'}</div><div class="muted" style="font-size:.74rem">clientes recurrentes<br>${rec} de ${clientes.length} del periodo ya habían comprado</div></div>
  ${esDueno() ? `<div class="ring" id="recompra90"><div class="pct">${pct(ind.recompra90, 0)}</div><div class="muted" style="font-size:.74rem">recompra a 90 días<br>compraron 2+ veces · <b>últimos 90 días, no depende del periodo</b></div></div>` : ''}</div>
  ${esDueno() && Object.keys(ases).length ? `<div class="sec-t" style="margin-top:16px">Por asesor</div>${Object.entries(ases).map(([a, x]) => `<div class="chan-row"><span>${esc(userName(a))}</span><span class="b"><span style="width:${(x.v / Math.max(...Object.values(ases).map(z => z.v))) * 100}%"></span></span><span class="num nowrap">${money0(x.v)} <span class="muted">· ${x.n}</span></span></div>`).join('')}` : ''}
  <div class="hint" style="margin-top:12px">Conversión de la tienda (visitas → pedidos): requiere eventos de la tienda en línea; este panel solo registra pedidos.</div>`;
}

/* ==========================================================================
   Pedidos
   ========================================================================== */
const PRIO = { enviado: 0, confirmado: 1, cobrado: 2, preparando: 3, en_camino: 4, listo: 5, entregado: 6, perdido: 7, cancelado: 8, devuelto: 9 };
function slaLate(o) {
  const s = cfg().sla, m = minsHabiles(o.estadoDesde);
  return (o.estado === 'enviado' && !o.primeraRespuestaEn && minsHabiles(o.creadoEn) > s.enviado) || !!rescateDe(o) || (o.estado === 'confirmado' && m > s.confirmado) || (o.estado === 'cobrado' && m > s.cobrado) || (o.estado === 'preparando' && m > s.preparando) || (o.estado === 'en_camino' && dayKey(o.estadoDesde) < todayKey()) || (o.estado === 'listo' && minsSince(o.estadoDesde) > s.listoDias * 1440);
}
function filtrarPedidos() {
  const f = ui.pedFiltro, q = norm(f.q), al = filtroLista();
  return db.pedidos.filter(o => {
    if (!al(o)) return false;
    if (!f.pruebas && o.es_prueba) return false;
    if (f.pruebas === 'solo' && !o.es_prueba) return false;
    if (f.estado === 'abiertos' && !ABIERTO.has(o.estado)) return false;
    if (f.estado === 'salida' && !SALIDA.has(o.estado)) return false;
    if (EST[f.estado] && o.estado !== f.estado) return false;
    if (f.canal && o.canal !== f.canal) return false;
    if (f.pago === 'saldo' && !(saldo(o) > 0.009)) return false;
    if (f.pago === 'pagado' && !(!SALIDA.has(o.estado) && saldo(o) <= 0.009 && total(o) > 0)) return false;
    if (f.pago === 'sinpago' && pagado(o) > 0) return false;
    const d = dayKey(o.creadoEn);
    if (f.desde && d < f.desde) return false;
    if (f.hasta && d > f.hasta) return false;
    if (q) { const hay = norm([o.folio, o.cliente, o.telefono, o.ref, itemsTxt(o), ...o.items.flatMap(i => (i.unidades || []).map(u => { const p = prodById(i.productoId); const un = p && p.unidades.find(x => x.id === u); return un ? un.serie : ''; }))].join(' ')); if (!hay.includes(q) && !telKey(o.telefono).includes(q.replace(/\D/g, '') || '¬')) return false; }
    return true;
  }).sort((a, b) => ABIERTO.has(a.estado) && ABIERTO.has(b.estado) ? (PRIO[a.estado] - PRIO[b.estado]) || (Date.parse(a.estadoDesde) - Date.parse(b.estadoDesde)) : (Date.parse(b.creadoEn) - Date.parse(a.creadoEn)));
}
function ocardHTML(o) {
  const T = total(o), P = pagado(o), late = slaLate(o);
  return `<div class="ocard s-${o.estado} ${SALIDA.has(o.estado) ? 'salida' : ''}" data-ped="${o.id}">
    <div class="c1"><div class="nm"><span class="num">${esc(o.folio)}</span><span style="color:var(--muted-2)">·</span>${esc(o.cliente)} ${estTag(o.estado)}${o.es_prueba ? '<span class="tag bad">Prueba</span>' : ''}${o.tipoVenta === 'whatsapp' ? '<span class="tag">Apartado WA</span>' : ''}</div>
      <div class="meta"><span>${ic('store', 'sm')} ${esc(canalName(o.canal))}</span><span>${ic('cash', 'sm')} ${esc(metodosTxt(o))}</span>${o.asesor ? `<span>${ic('users', 'sm')} ${esc(userName(o.asesor))}</span>` : ''}<span class="${late ? 'late' : ''}">${ic('clock', 'sm')} ${dur(minsSince(o.estadoDesde))} en estado</span></div></div>
    <div class="c2 items">${esc(itemsTxt(o))}</div>
    <div class="c3 meta" style="flex-direction:column;gap:2px;margin:0"><span>${fmtFecha(o.creadoEn)}</span><span>${o.entrega === 'domicilio' ? ic('truck', 'sm') + ' ' + esc((zonaById(o.zona) || {}).nombre || 'Domicilio') : ic('bag', 'sm') + ' Recoge'}</span></div>
    <div class="c4"><div class="tot num">${money(T)}</div><div class="paid ${P >= T - 0.009 && T > 0 ? 'ok' : P > 0 ? 'warn' : 'muted'}">${P >= T - 0.009 && T > 0 ? 'Pagado' : P > 0 ? 'Pagó ' + money0(P) + ' · debe ' + money0(T - P) : 'Sin pago'}</div><div class="paybar"><span style="width:${T > 0 ? Math.min(100, (P / T) * 100) : 0}%"></span></div></div>
  </div>`;
}
function renderPedidos() {
  const el = $('#v-pedidos'), f = ui.pedFiltro;
  const arr = filtrarPedidos();
  const opt = (v, n, cur) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${n}</option>`;
  el.innerHTML = `<div class="card"><h2>Pedidos <small>${plural(arr.length, 'resultado')}</small></h2>
   <div class="filters">
    <div><label class="f">Buscar</label><input type="search" id="pfQ" placeholder="Folio, cliente, teléfono, IMEI, producto…" value="${esc(f.q)}"></div>
    <div><label class="f">Estado</label><select id="pfEst">${opt('abiertos', 'Abiertos', f.estado)}${opt('todos', 'Todos', f.estado)}${ESTADOS.map(e => opt(e.id, e.n, f.estado)).join('')}${opt('salida', 'Perdidos / cancelados / devueltos', f.estado)}</select></div>
    <div><label class="f">Canal</label><select id="pfCan">${opt('', 'Todos', f.canal)}${cfg().canales.map(c => opt(c.id, esc(c.nombre), f.canal)).join('')}</select></div>
    <div><label class="f">Pago</label><select id="pfPago">${opt('', 'Todos', f.pago)}${opt('saldo', 'Con saldo', f.pago)}${opt('pagado', 'Pagados', f.pago)}${opt('sinpago', 'Sin pago', f.pago)}</select></div>
    <div><label class="f">Desde</label><input type="date" id="pfDe" value="${f.desde}"></div>
    <div><label class="f">Hasta</label><input type="date" id="pfHa" value="${f.hasta}"></div>
   </div>
   <div class="toolbar"><label class="chk"><input type="checkbox" id="pfPr" ${f.pruebas ? 'checked' : ''}> Incluir pedidos de prueba</label><span class="sp"></span><button class="btn sec sm" id="pfCsv">${ic('download')} CSV</button><button class="btn sm" id="pfNuevo">${ic('plus')} Nuevo pedido</button></div>
   ${esDueno() ? '' : '<div class="hint" style="margin:0 0 10px">Ves tus pedidos y los nuevos sin asesor asignado.</div>'}
   <div class="olist" id="olist">${arr.length ? arr.map(ocardHTML).join('') : `<div class="empty"><b>${db.pedidos.length ? 'Sin resultados' : 'Aún no hay pedidos'}</b>${db.pedidos.length ? 'Ajusta los filtros.' : 'Crea el primero con “Nuevo pedido” o importa un mensaje PEDIDO-WEB de WhatsApp.'}</div>`}</div></div>`;
  const bind = (id, k, ev = 'change') => { $(id, el).addEventListener(ev, e => { f[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (k === 'q') { const pos = e.target.selectionStart; renderPedidos(); const n = $('#pfQ'); n.focus(); n.setSelectionRange(pos, pos); } else renderPedidos(); }); };
  bind('#pfQ', 'q', 'input'); bind('#pfEst', 'estado'); bind('#pfCan', 'canal'); bind('#pfPago', 'pago'); bind('#pfDe', 'desde'); bind('#pfHa', 'hasta'); bind('#pfPr', 'pruebas');
  $('#pfNuevo', el).onclick = () => editarPedido();
  $('#pfCsv', el).onclick = () => exportCSV('pedidos', arr);
  $$('.ocard', el).forEach(c => c.onclick = () => abrirDetalle(c.dataset.ped));
}

/* búsqueda: si lo único que coincide son productos de prueba, se explica en vez de "Sin coincidencias" */
const MSG_PROD_PRUEBA = 'Este producto es de prueba: marca Pedido de prueba para usarlo';
function textoBusquedaProd(p) { return norm([p.sku, nombreProd(p), p.marca, p.modelo, p.capacidad, p.color, (p.modelosCompatibles || []).join(' '), catById(p.categoria).nombre].join(' ')); }
function hayProductoPrueba(q) { return !!q && db.productos.some(p => p.es_prueba && p.estado !== 'descontinuado' && (q.split(' ').every(w => textoBusquedaProd(p).includes(w)) || (esSerial(p) && q.length >= 4 && p.unidades.some(x => x.estado === 'disponible' && norm(x.serie).includes(q))))); }

/* ---------- editor de pedido ---------- */
function editarPedido(id, preset, borrador) {
  if (id && !filtroLista()(pedById(id) || {})) { toast('Este pedido es de otro asesor.', true); return; }
  if (!usuario().id) return;
  const base = borrador ? clone(borrador.o) : id ? clone(pedById(id)) : Object.assign({ id: uid(), cliente: '', telefono: '', canal: 'whatsapp', asesor: usuario().rol !== 'dueno' ? usuario().id : '', tipoVenta: 'directo', estado: 'confirmado', entrega: 'recoger', zona: (cfg().zonas[0] || {}).id || '', direccion: '', items: [], descuentoExtra: 0, envioCobrado: 0, envioCostoReal: 0, ventaIphoneRelacionada: '', fuenteCampana: '', notas: '', es_prueba: !!db.modoPrueba, metodoPreferido: '', stockAplicado: { q: {}, u: [] } }, preset || {});
  const o = base, nuevo = !id;
  const own = esDueno();
  const conf = !nuevo && CONF.has(pedById(id).estado);
  const body = `<div class="row r3">
      <div><label class="f">Cliente <span class="req">*</span></label><input type="text" id="peCli" value="${esc(o.cliente)}" list="dlCli" autocomplete="off"></div>
      <div><label class="f">Teléfono (WhatsApp)</label><input type="tel" id="peTel" value="${esc(o.telefono)}" inputmode="tel"></div>
      <div><label class="f">Canal</label><select id="peCanal">${cfg().canales.map(c => `<option value="${c.id}" ${o.canal === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></div>
    </div>
    <datalist id="dlCli">${db.clientes.filter(c => !c.es_prueba || o.es_prueba).slice(-300).map(c => `<option value="${esc(c.nombre)}" label="${esc(c.telefono)}">`).join('')}</datalist>
    <div class="row r4">
      <div class="campo-asesor"><label class="f">Asesor</label><select id="peAse" ${own ? '' : 'disabled title="Los pedidos que registras quedan a tu nombre"'}><option value="">—</option>${db.usuarios.filter(u => u.activo !== false && (own || u.id === usuario().id)).map(u => `<option value="${u.id}" ${o.asesor === u.id ? 'selected' : ''}>${esc(u.nombre)}</option>`).join('')}</select></div>
      <div><label class="f">Tipo de venta</label><select id="peTipo"><option value="directo" ${o.tipoVenta === 'directo' ? 'selected' : ''}>Pago directo</option><option value="whatsapp" ${o.tipoVenta === 'whatsapp' ? 'selected' : ''}>Apartar por WhatsApp</option></select></div>
      <div><label class="f">Estado</label><select id="peEst" ${nuevo ? '' : 'disabled title="Cámbialo desde el detalle"'}>${ESTADOS.filter(e => !SALIDA.has(e.id) && (e.id !== 'cobrado' || !nuevo)).map(e => `<option value="${e.id}" ${o.estado === e.id ? 'selected' : ''}>${e.n}</option>`).join('')}</select></div>
      <div><label class="f">Fecha y hora</label><input type="datetime-local" id="peFecha" value="${toLocalInput(o.creadoEn)}" ${nuevo ? '' : 'disabled'}></div>
    </div>
    <div class="sec-t">Artículos <span class="muted" style="letter-spacing:.1em">precio, costo y descuento quedan congelados en el pedido</span></div>
    <div class="row" style="grid-template-columns:1fr auto;align-items:end">
      <div class="picker"><input type="search" id="peBus" placeholder="Agregar producto: nombre, SKU, IMEI, modelo…" autocomplete="off"><div class="picker-r hidden" id="peRes"></div></div>
      <div>${db.kits.length ? `<select id="peKit" style="width:auto"><option value="">+ Kit…</option>${db.kits.map(k => `<option value="${k.id}">${esc(k.nombre)}</option>`).join('')}</select>` : ''}</div>
    </div>
    <div class="lines" id="peLines"></div>
    <div class="row r2" style="margin-top:14px">
      <div>
        <div class="row r2"><div><label class="f">Entrega</label><select id="peEnt"><option value="recoger" ${o.entrega === 'recoger' ? 'selected' : ''}>Recoge en local</option><option value="domicilio" ${o.entrega === 'domicilio' ? 'selected' : ''}>A domicilio</option></select></div>
        <div><label class="f">Zona</label><select id="peZona"><option value="">—</option>${cfg().zonas.map(z => `<option value="${z.id}" ${o.zona === z.id ? 'selected' : ''}>${esc(z.nombre)}</option>`).join('')}</select></div></div>
        <div class="row"><div><label class="f">Dirección</label><input type="text" id="peDir" value="${esc(o.direccion)}"></div></div>
        <div class="row r2"><div><label class="f">Venta de iPhone relacionada</label><input type="text" id="peRel" value="${esc(o.ventaIphoneRelacionada)}" placeholder="Folio, ej. ${esc(cfg().prefijoFolio)}0001"></div>
        <div><label class="f">Fuente / campaña</label><input type="text" id="peCamp" value="${esc(o.fuenteCampana)}" placeholder="utm, anuncio…"></div></div>
        <div class="row"><div><label class="f">Notas</label><textarea id="peNotas">${esc(o.notas)}</textarea></div></div>
        <label class="chk"><input type="checkbox" id="pePrueba" ${o.es_prueba ? 'checked' : ''}> Pedido de prueba (no cuenta en reportes ni mueve inventario)</label>
      </div>
      <div>
        <div class="row r2"><div><label class="f">Descuento extra al pedido</label><input type="number" min="0" step="1" id="peDesc" value="${o.descuentoExtra || ''}"></div>
        <div><label class="f">Envío cobrado</label><input type="number" min="0" step="1" id="peEnvC" value="${o.envioCobrado || ''}"></div></div>
        ${own ? `<div class="row r2"><div><label class="f">Costo real de envío</label><input type="number" min="0" step="1" id="peEnvR" value="${o.envioCostoReal || ''}"></div><div></div></div>` : ''}
        <div class="totbox" id="peTot"></div>
        ${nuevo ? `<div class="sec-t">Anticipo o pago inicial (opcional)</div><div class="row r3"><div><label class="f">Monto</label><input type="number" min="0" step="1" id="pePagoM"></div><div><label class="f">Referencia</label><input type="text" id="pePagoRef"></div><div class="full"><label class="f">Método</label>${pickHTML('pePagoMet', metodoOpts(), '', { label: 'Método del anticipo' })}</div><div class="full hidden" id="pePagoMesesBox"><label class="f">Meses sin intereses</label>${pickHTML('pePagoMeses', [], '', { label: 'Meses sin intereses' })}<div class="hint hidden" id="pePagoSinTasa" style="margin-top:6px"></div></div></div>` : ''}
      </div>
    </div>`;
  const foot = `${!nuevo ? `<input type="text" id="peMotivo" placeholder="Motivo del cambio${conf ? ' (obligatorio)' : ''}" style="max-width:300px">` : ''}<span class="sp"></span><button class="btn sec" data-c>Cancelar</button><button class="btn" id="peSave">${ic('save')} ${nuevo ? 'Crear pedido' : 'Guardar cambios'}</button>`;
  /* borrador: se guarda en cada cambio; se borra al guardar o al cerrar a propósito; si el cierre lo provoca
     el bloqueo por inactividad, se conserva y se reabre tras desbloquear */
  const d = modal({ title: nuevo ? 'Nuevo pedido' : `Editar ${esc(o.folio)}`, body: (borrador ? `<div class="okb" id="peBorrador" style="margin:0 0 12px;padding:8px 10px;border:1px solid var(--line);font-size:.82rem">${ic('checkc', 'sm')} Recuperamos lo que estabas capturando antes de que se bloqueara la pantalla. Revísalo y guarda.</div>` : '') + body, foot, cls: 'wide', onClose: () => { if (d.dataset.bloqueo !== '1') borrarBorrador(); } });
  d.id = 'dlgPedido';
  $('[data-c]', d).onclick = () => { borrarBorrador(); d.close(); };
  $('[data-x]', d).addEventListener('click', borrarBorrador);
  const extras = () => ({ pagoM: ($('#pePagoM', d) || {}).value || '', pagoMet: ($('#pePagoMet', d) || {}).value || '', pagoRef: ($('#pePagoRef', d) || {}).value || '', pagoMeses: ($('#pePagoMeses', d) || {}).value || '', motivo: ($('#peMotivo', d) || {}).value || '', bus: ($('#peBus', d) || {}).value || '' });
  let autosaveOn = false;
  const autosave = () => { if (!autosaveOn || !d.open) return; guardarBorrador({ usuario: usuario().id, editId: nuevo ? null : id, o: clone(o), extras: extras() }); };

  const readHead = () => {
    o.cliente = $('#peCli', d).value.trim(); o.telefono = $('#peTel', d).value.trim(); o.canal = $('#peCanal', d).value; o.asesor = own ? $('#peAse', d).value : usuario().id; o.tipoVenta = $('#peTipo', d).value;
    if (nuevo) { o.estado = $('#peEst', d).value; o.creadoEn = fromLocal($('#peFecha', d).value); }
    o.entrega = $('#peEnt', d).value; o.zona = $('#peZona', d).value; o.direccion = $('#peDir', d).value.trim(); o.ventaIphoneRelacionada = $('#peRel', d).value.trim().toUpperCase(); o.fuenteCampana = $('#peCamp', d).value.trim(); o.notas = $('#peNotas', d).value.trim(); o.es_prueba = $('#pePrueba', d).checked;
    o.descuentoExtra = num($('#peDesc', d).value); o.envioCobrado = num($('#peEnvC', d).value); if ($('#peEnvR', d)) o.envioCostoReal = num($('#peEnvR', d).value);
    autosave();
  };
  const drawTot = () => {
    readHead();
    const T = total(o);
    $('#peTot', d).innerHTML = `<div><span class="muted">Subtotal</span><span class="num">${money(subtotal(o), 1)}</span></div><div><span class="muted">Descuentos</span><span class="num">−${money(descTotal(o), 1)}</span></div><div><span class="muted">Envío</span><span class="num">${money(o.envioCobrado || 0, 1)}</span></div><div class="big"><span>Total</span><span class="num" id="peTotal">${money(T, 1)}</span></div>${own ? `<div><span class="muted">Costo</span><span class="num">${money(costoTotal(o), 1)}</span></div><div><span class="muted">Utilidad estimada</span><span class="num ${T - costoTotal(o) - (o.envioCostoReal || 0) < 0 ? 'bad' : 'ok'}">${money(T - costoTotal(o) - (o.envioCostoReal || 0), 1)}</span></div>` : ''}`;
  };
  const drawLines = () => {
    const L = $('#peLines', d);
    if (!o.items.length) { L.innerHTML = `<div class="empty" style="padding:16px">Busca un producto arriba para agregarlo.</div>`; drawTot(); return; }
    L.innerHTML = `<div class="line line-h"><span>Artículo</span><span>Cant.</span><span>Precio</span><span class="c-desc">Descuento</span><span class="right">Importe</span><span></span></div>` + o.items.map((i, ix) => {
      const p = prodById(i.productoId), ser = p && esSerial(p);
      const units = ser ? unidadesDisponibles(p, o.id).concat(p.unidades.filter(u => (i.unidades || []).includes(u.id) && u.estado !== 'disponible')) : [];
      const uniq = [...new Map(units.map(u => [u.id, u])).values()];
      return `<div class="line" data-ix="${ix}"><div class="ln"><b>${esc(i.nombre)}${i.variante ? ' · ' + esc(i.variante) : ''}</b><span class="sub">${esc(i.sku || '')}${own ? ` · costo ${money(i.costo, 1)}` : ''}${i.kit ? ` · <span class="tag acc">${esc(i.kit)}</span>` : ''} <label class="chk" style="font-size:.68rem;margin-left:6px"><input type="checkbox" data-f="ventaCruzada" ${i.ventaCruzada ? 'checked' : ''}> venta cruzada</label></span>
        ${ser ? `<div class="units">${uniq.length ? uniq.map(u => `<span class="unit-pill ${(i.unidades || []).includes(u.id) ? 'on' : ''}" data-u="${u.id}">${esc(u.serie)}${u.bateria !== null && u.bateria !== undefined ? ' · ' + u.bateria + '%' : ''}${own ? ' · ' + money0(u.costo) : ''}</span>`).join('') : '<span class="sub bad">Sin unidades disponibles</span>'}</div>` : ''}</div>
        <input type="number" min="1" step="1" data-f="cantidad" value="${i.cantidad}" ${ser ? 'readonly title="Se calcula con los IMEI elegidos"' : ''}>
        <input type="number" min="0" step="1" data-f="precio" value="${i.precio}">
        <input class="c-desc" type="number" min="0" step="1" data-f="descuento" value="${i.descuento || ''}" placeholder="0">
        <span class="lt">${money(i.cantidad * i.precio - (i.descuento || 0), 1)}</span>
        <button class="btn ghost" data-del title="Quitar">${ic('trash')}</button></div>`;
    }).join('');
    $$('.line[data-ix]', L).forEach(row => {
      const i = o.items[+row.dataset.ix];
      $$('[data-f]', row).forEach(inp => inp.onchange = () => { const k = inp.dataset.f; if (k === 'ventaCruzada') i.ventaCruzada = inp.checked; else i[k] = k === 'cantidad' ? Math.max(1, Math.trunc(num(inp.value))) : r2(num(inp.value)); drawLines(); });
      $('[data-del]', row).onclick = () => { o.items.splice(+row.dataset.ix, 1); drawLines(); };
      $$('[data-u]', row).forEach(pill => pill.onclick = () => {
        const p = prodById(i.productoId); i.unidades = i.unidades || [];
        const k = i.unidades.indexOf(pill.dataset.u); if (k >= 0) i.unidades.splice(k, 1); else i.unidades.push(pill.dataset.u);
        i.cantidad = Math.max(1, i.unidades.length);
        const us = p.unidades.filter(u => i.unidades.includes(u.id)); if (us.length) i.costo = r2(sum(us, u => u.costo) / us.length);
        drawLines();
      });
    });
    drawTot();
  };
  const addProd = (p, extra = {}) => {
    if (p.estado !== 'activo' && !extra.force) { toast(`${nombreProd(p)} está ${p.estado}. Actívalo en Productos (requiere costo y foto).`, true); return; }
    const ser = esSerial(p);
    const ex = !ser && !extra.kit && o.items.find(i => i.productoId === p.id && !i.kit);
    if (ex) ex.cantidad++;
    else {
      const it = { id: uid(), productoId: p.id, sku: p.sku || '', nombre: nombreProd(p), variante: '', categoria: p.categoria, cantidad: 1, precio: extra.precio ?? (Number(p.precio) || 0), costo: costoRef(p), descuento: 0, kit: extra.kit || '', ventaCruzada: !!extra.ventaCruzada, unidades: [] };
      if (ser) { const av = unidadesDisponibles(p, o.id).filter(u => !o.items.some(x => (x.unidades || []).includes(u.id))); if (extra.unidadId) it.unidades = [extra.unidadId]; else if (av.length === 1) it.unidades = [av[0].id]; if (it.unidades.length) { const us = p.unidades.filter(u => it.unidades.includes(u.id)); it.costo = r2(sum(us, u => u.costo) / us.length); } }
      o.items.push(it);
    }
    drawLines();
  };
  /* buscador de productos */
  const bus = $('#peBus', d), res = $('#peRes', d);
  let hits = [], sel = 0;
  const drawRes = () => {
    const q = norm(bus.value);
    if (!q) { res.classList.add('hidden'); return; }
    hits = [];
    db.productos.filter(p => p.estado !== 'descontinuado' && (!p.es_prueba || o.es_prueba)).forEach(p => {
      const hay = norm([p.sku, nombreProd(p), p.marca, p.modelo, p.capacidad, p.color, (p.modelosCompatibles || []).join(' '), catById(p.categoria).nombre].join(' '));
      const u = esSerial(p) && p.unidades.find(x => x.estado === 'disponible' && norm(x.serie).includes(q) && q.length >= 4);
      if (q.split(' ').every(w => hay.includes(w)) || u) hits.push({ p, u });
    });
    hits = hits.slice(0, 12); sel = 0;
    const deP = !hits.length && !o.es_prueba && hayProductoPrueba(q);
    res.innerHTML = hits.length ? hits.map((h, k) => `<div data-k="${k}" class="${k === 0 ? 'on' : ''}"><span><b>${esc(nombreProd(h.p))}</b>${h.u ? ' · IMEI ' + esc(h.u.serie) : ''}<br><span class="s">${esc(h.p.sku || '')} · ${esc(catById(h.p.categoria).nombre)}${h.p.estado !== 'activo' ? ' · ' + h.p.estado : ''}</span></span><span class="right num">${money(h.p.precio)}<br><span class="s">${stockLibre(h.p)} disp.</span></span></div>`).join('') : deP ? `<div class="s" id="peResPrueba">${esc(MSG_PROD_PRUEBA)}</div>` : `<div class="s">Sin coincidencias</div>`;
    res.classList.remove('hidden');
    $$('[data-k]', res).forEach(x => x.onmousedown = e => { e.preventDefault(); pick(+x.dataset.k); });
  };
  const pick = k => { const h = hits[k]; if (!h) return; addProd(h.p, h.u ? { unidadId: h.u.id } : {}); bus.value = ''; res.classList.add('hidden'); bus.focus(); };
  bus.oninput = drawRes;
  bus.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(hits.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); $$('[data-k]', res).forEach((x, k) => x.classList.toggle('on', k === sel)); } else if (e.key === 'Enter') { e.preventDefault(); pick(sel); } else if (e.key === 'Escape') { res.classList.add('hidden'); } };
  bus.onblur = () => setTimeout(() => res.classList.add('hidden'), 150);
  const kitSel = $('#peKit', d);
  if (kitSel) kitSel.onchange = () => { const k = db.kits.find(x => x.id === kitSel.value); kitSel.value = ''; if (!k) return; k.productos.forEach(pid => { const p = prodById(pid); if (p) addProd(p, { kit: k.nombre, ventaCruzada: true, precio: Number(p.precioKit) > 0 ? Number(p.precioKit) : Number(p.precio) }); }); toast(`Kit ${k.nombre} agregado`); };
  /* autocompletar cliente */
  $('#peCli', d).onchange = () => { const c = db.clientes.find(x => x.nombre === $('#peCli', d).value); if (c && !$('#peTel', d).value) $('#peTel', d).value = c.telefono; };
  $('#peTel', d).onchange = () => { const c = db.clientes.find(x => telKey(x.telefono) && telKey(x.telefono) === telKey($('#peTel', d).value)); if (c && !$('#peCli', d).value) $('#peCli', d).value = c.nombre; };
  $('#peZona', d).onchange = () => { const z = zonaById($('#peZona', d).value); if (z) { $('#peEnvC', d).value = z.costo || ''; if ($('#peEnvR', d)) $('#peEnvR', d).value = z.costoReal || ''; if (z.id !== 'local') $('#peEnt', d).value = 'domicilio'; } drawTot(); };
  $$('input,select,textarea', $('.dlg-b', d)).forEach(x => { if (!x.closest('#peLines') && x !== bus) x.addEventListener('input', drawTot); });
  const apMet = $('#pePagoMet', d), apMes = $('#pePagoMeses', d);
  const apSync = (mesSel) => { if (!apMet) return; const m = metodoById(apMet.value); const box = $('#pePagoMesesBox', d); box.classList.toggle('hidden', !m.msi); if (!m.msi) return;
    const ops = mesesOpts(m); if (apMes.dataset.met !== m.id) { pickSet(apMes, ops, mesSel || ops[0].v); apMes.dataset.met = m.id; } else if (mesSel) apMes.value = mesSel;
    const pm = pctMeses(m, apMes.value), st = $('#pePagoSinTasa', d); st.classList.toggle('hidden', pm !== null); st.innerHTML = pm !== null ? `Comisión ${pm} % (${apMes.value} meses)` : `${ic('alert', 'sm')} No hay tasa configurada para ${apMes.value} meses en “${esc(m.nombre)}”. Configúrala en Configuración → Métodos de pago o registra este pago desde el detalle del pedido (ahí puedes capturar la comisión a mano).`; };
  if (apMet) { apMet.onchange = () => apSync(); apMes.onchange = () => apSync(); }
  if (borrador && borrador.extras) { const x = borrador.extras; [['#pePagoM', x.pagoM], ['#pePagoMet', x.pagoMet], ['#pePagoRef', x.pagoRef], ['#peMotivo', x.motivo]].forEach(([s, v]) => { const e = $(s, d); if (e && v) e.value = v; }); apSync(x.pagoMeses); }
  $$('input,select,textarea', d).forEach(x => x.addEventListener('input', autosave));
  autosaveOn = true;
  drawLines();
  $('#peSave', d).onclick = () => {
    readHead();
    const mot = $('#peMotivo', d) ? $('#peMotivo', d).value.trim() : '';
    if (conf && !mot) { $('#peMotivo', d).classList.add('err'); toast('Indica el motivo del cambio: el pedido ya está confirmado.', true); return; }
    if (!o.cliente) { $('#peCli', d).classList.add('err'); }
    try {
      guardarPedido(o, nuevo, mot);
      if (nuevo) { const m = num(($('#pePagoM', d) || {}).value); const met = ($('#pePagoMet', d) || {}).value; if (m > 0) { if (!met) throw new Error('Elige el método del anticipo.'); const mm = metodoById(met).msi ? num(($('#pePagoMeses', d) || {}).value) : undefined; const cs = comisionSugerida(met, m, mm); if (metodoById(met).msi && cs === null) throw new Error('Configura la comisión de meses sin intereses (Configuración → Métodos de pago) o registra el pago desde el pedido.'); registrarPago(o, { monto: m, metodo: met, meses: mm, comision: cs || 0, referencia: $('#pePagoRef', d).value }); } }
      borrarBorrador(); d.close(); toast(nuevo ? `Pedido ${o.folio} creado` : `Pedido ${o.folio} actualizado`); render();
      if (nuevo) abrirDetalle(o.id);
    } catch (e) { toast(e.message, true); }
  };
  setTimeout(() => (nuevo && !o.cliente ? $('#peCli', d) : bus).focus(), 50);
}

/* ---------- detalle del pedido ---------- */
function abrirDetalle(id) {
  const o = pedById(id); if (!o) return;
  if (!filtroLista()(o)) { toast('Este pedido es de otro asesor.', true); return; }
  const own = esDueno();
  const d = modal({ title: '', body: '', cls: 'wide', onClose: () => render() });
  d.id = 'dlgDetalle';
  const draw = () => {
    const T = total(o), P = pagado(o), S = saldo(o);
    $('.dlg-h h3', d).innerHTML = `<span class="num">${esc(o.folio)}</span> ${estTag(o.estado)} ${o.es_prueba ? '<span class="tag bad">Prueba</span>' : ''}<span class="muted" style="font-family:var(--font);font-size:.74rem">${esc(o.cliente)}</span>`;
    const flujo = ['enviado', 'confirmado', 'cobrado', 'preparando', o.entrega === 'domicilio' ? 'en_camino' : 'listo', 'entregado'];
    const idx = flujo.indexOf(o.estado);
    const hist = db.bitacora.filter(b => b.entidadId === o.id).slice().reverse();
    const pays = pagosDe(o).slice().sort((a, b) => a.fecha.localeCompare(b.fecha));
    $('.dlg-b', d).innerHTML = `
    <div class="flow" id="flow">${flujo.map((e, k) => `<button data-e="${e}" class="${o.estado === e ? 'on' : idx > k ? 'done' : ''}" ${e === 'cobrado' && o.estado !== 'cobrado' && r2(T - P) > 0.009 ? `disabled title="Se marca solo al cobrar todo (faltan ${money(r2(T - P), 1)})"` : ''}>${k + 1}. ${EST[e].c}</button>`).join('')}<span style="width:10px"></span>${['perdido', 'cancelado', 'devuelto'].map(e => `<button class="out ${o.estado === e ? 'on' : ''}" data-e="${e}">${EST[e].c}</button>`).join('')}</div>
    ${SALIDA.has(o.estado) ? `<div class="banner" style="padding:0;margin:0 0 12px"><div class="test" id="salidaBanner">${ic('alert')} ${EST[o.estado].n}: <b>${esc(o.motivoPerdida || '')}</b>${o.notaPerdida ? ' · ' + esc(o.notaPerdida) : ''}${o.retencion ? `<span class="sp"></span><span>Anticipo retenido ${money(o.retencion.monto, 1)} · <b>otro ingreso</b>, no venta · ${fmtFecha(o.retencion.fecha)}</span>` : P > 0.009 ? `<span class="sp"></span><span><b>Anticipo de ${money(P, 1)} por reembolsar o decidir</b></span>${own ? '<button class="btn sm sec" id="btnReemb">Reembolsar</button><button class="btn sm sec" id="btnRetener">Retener</button>' : '<span class="muted" id="decideDueno">lo decide el dueño</span>'}` : ''}</div></div>` : ''}
    ${(() => { const r = rescateDe(o); if (o.estado !== 'enviado' || (!r && !o.rescate1En)) return ''; return `<div class="rescue-b" id="rescateBox">${ic('clock')} <span><b>Rescate</b> · ${o.rescate1En ? 'rescate 1 enviado ' + fmtFecha(o.rescate1En) : 'sin confirmar desde hace ' + dur(minsHabiles(o.creadoEn)) + ' en horario'}${o.rescate2En ? ' · rescate 2 enviado ' + fmtFecha(o.rescate2En) : ''}</span><span class="sp"></span>${r && r.paso < 3 ? `<button class="btn wa sm" data-wa="rescate${r.paso}" ${o.telefono ? '' : 'disabled'}>${ic('chat')} Enviar rescate ${r.paso}</button>` : ''}${r && r.paso === 3 ? '<button class="btn sm danger" id="dtPerdido">Marcar perdido</button>' : ''}</div>`; })()}
    <div class="det-grid"><div>
      <dl class="kv">
        <dt>Cliente</dt><dd><b>${esc(o.cliente)}</b> ${o.telefono ? `· <span class="num">${esc(o.telefono)}</span>` : '<span class="muted">sin teléfono</span>'}</dd>
        <dt>Canal</dt><dd>${esc(canalName(o.canal))} · ${o.tipoVenta === 'whatsapp' ? 'Apartar por WhatsApp' : 'Pago directo'}</dd>
        <dt>Pago</dt><dd>${esc(metodosTxt(o))}</dd>
        <dt>Asesor</dt><dd>${esc(userName(o.asesor) || '—')}</dd>
        <dt>Entrega</dt><dd>${o.entrega === 'domicilio' ? 'A domicilio' : 'Recoge en local'}${o.zona && o.entrega === 'domicilio' ? ' · ' + esc((zonaById(o.zona) || {}).nombre || o.zona) : ''}${o.direccion ? '<br><span class="muted">' + esc(o.direccion) + '</span>' : ''}</dd>
        <dt>En estado</dt><dd class="${slaLate(o) ? 'bad' : ''}"><b>${dur(minsSince(o.estadoDesde))}</b> · desde ${fmtFecha(o.estadoDesde)}</dd>
        <dt>Creado</dt><dd>${fmtFecha(o.creadoEn)}${o.recibidoSinConfirmar && o.primeraRespuestaEn ? ` · 1ª respuesta en ${dur(minsHabiles(o.creadoEn, Date.parse(o.primeraRespuestaEn)))}${horarioConfigurado() ? ' en horario' : ''}` : !o.recibidoSinConfirmar ? ' · <span class="muted">se registró ya confirmado (no cuenta para 1ª respuesta)</span>' : ''}</dd>
        ${o.ventaIphoneRelacionada ? `<dt>Relacionado</dt><dd>${esc(o.ventaIphoneRelacionada)}</dd>` : ''}
        ${o.fuenteCampana ? `<dt>Campaña</dt><dd>${esc(o.fuenteCampana)}</dd>` : ''}
        ${o.ref ? `<dt>Ref. web</dt><dd>${esc(o.ref)}</dd>` : ''}
        ${o.notas ? `<dt>Notas</dt><dd>${esc(o.notas)}</dd>` : ''}
      </dl>
      <div class="sec-t">Artículos</div>
      <div class="tbl-wrap"><table class="t stack-m" id="detItems"><thead><tr><th>Artículo</th><th class="n">Cant.</th><th class="n">Precio</th><th class="n">Desc.</th><th class="n">Importe</th>${own ? '<th class="n">Costo</th>' : ''}</tr></thead><tbody>${o.items.map(i => { const p = prodById(i.productoId); const ser = (i.unidades || []).map(u => { const un = p && p.unidades.find(x => x.id === u); return un ? un.serie : ''; }).filter(Boolean); return `<tr><td class="it"><b>${esc(i.nombre)}</b>${i.variante ? ' · ' + esc(i.variante) : ''}<div class="sub">${esc(i.sku || '')}${ser.length ? ' · IMEI/serie ' + ser.map(esc).join(', ') : ''}${i.kit ? ' · ' + esc(i.kit) : ''}${i.ventaCruzada ? ' · venta cruzada' : ''}</div></td><td class="n" data-l="Cant.">${i.cantidad}</td><td class="n" data-l="Precio">${money(i.precio, 1)}</td><td class="n" data-l="Desc.">${i.descuento ? '−' + money(i.descuento, 1) : '—'}</td><td class="n imp" data-l="Importe">${money(i.cantidad * i.precio - (i.descuento || 0), 1)}</td>${own ? `<td class="n" data-l="Costo">${money(i.cantidad * i.costo, 1)}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>
      <div class="totbox" style="margin-top:8px"><div><span class="muted">Subtotal</span><span class="num">${money(subtotal(o), 1)}</span></div>${descTotal(o) ? `<div><span class="muted">Descuentos</span><span class="num">−${money(descTotal(o), 1)}</span></div>` : ''}${o.envioCobrado ? `<div><span class="muted">Envío</span><span class="num">${money(o.envioCobrado, 1)}</span></div>` : ''}<div class="big"><span>Total</span><span class="num">${money(T, 1)}</span></div>
      ${own ? `<div><span class="muted">Costo de mercancía</span><span class="num">−${money(costoTotal(o), 1)}</span></div><div><span class="muted">Comisiones de pago</span><span class="num">−${money(comisiones(o), 1)}</span></div>${o.envioCostoReal ? `<div><span class="muted">Costo real de envío</span><span class="num">−${money(o.envioCostoReal, 1)}</span></div>` : ''}${SALIDA.has(o.estado) ? `<div><b>Utilidad bruta</b><span class="muted" id="detUtil">no aplica · ${EST[o.estado].n.toLowerCase()}</span></div>${o.retencion ? `<div><span class="muted">Otro ingreso: anticipo retenido</span><span class="num">${money(o.retencion.monto, 1)}</span></div>` : ''}` : `<div><b>Utilidad bruta</b><b class="num ${utilidadPedido(o) < 0 ? 'bad' : 'ok'}" id="detUtil">${money(utilidadPedido(o), 1)}</b></div>`}` : ''}</div>
      <div class="sec-t">Mensajes por WhatsApp ${o.telefono ? '' : '<span class="bad">sin teléfono</span>'}</div>
      <div class="msgs">${[['confirmar', 'Confirmar'], ['cobro', 'Recordar saldo'], ['camino', 'En camino'], ['listo', 'Listo para recoger'], ['resena', 'Pedir reseña'], ['seguimiento', 'Seguimiento'], ...(o.estado === 'enviado' ? [['rescate1', 'Rescate 1'], ['rescate2', 'Rescate 2 (último)']] : [])].map(([k, n]) => `<button class="btn wa sm" data-wa="${k}" ${o.telefono ? '' : 'disabled'}>${ic('chat')} ${n}</button>`).join('')}</div>
    </div><div>
      <div class="money-box" id="moneyBox"><div class="big"><div><div class="l">Total</div><div class="v">${money(T)}</div></div><div><div class="l">Cobrado</div><div class="v ok" id="detPagado">${money(P)}</div></div><div><div class="l">Saldo</div><div class="v ${S > 0.009 ? 'bad' : ''}" id="detSaldo">${money(S)}</div></div></div>
        <div class="pay-list" id="payList">${pays.length ? pays.map(p => `<div><span><b>${p.monto < 0 ? 'Reembolso' : esc(({ anticipo: 'Anticipo', abono: 'Abono', liquidacion: 'Liquidación', 'pago total': 'Pago total' })[p.tipo] || p.tipo)}</b> · ${esc(metodoById(p.metodo).nombre)}${p.meses ? ' · ' + p.meses + ' meses' : ''}${own && p.sinTasa ? ' <span class="tag warn" title="Se registró sin tasa configurada: la comisión se capturó a mano">sin tasa configurada</span>' : ''}<br><span class="muted" style="font-size:.7rem">${fmtFecha(p.fecha)} · recibió ${esc(userName(p.recibidoPor))}${p.referencia ? ' · ref ' + esc(p.referencia) : ''}${own && p.comision ? ' · comisión ' + money(p.comision, 1) : ''}</span></span><span class="num ${p.monto < 0 ? 'bad' : ''}">${money(p.monto, 1)}</span>${own ? `<button class="btn ghost" data-delpago="${p.id}" title="Eliminar pago">${ic('x')}</button>` : '<span></span>'}</div>`).join('') : '<div class="muted" style="grid-template-columns:1fr">Sin pagos registrados.</div>'}</div>
        ${(SALIDA.has(o.estado) ? own && (S > 0.009 || (P > 0.009 && !o.retencion)) : S > 0.009) ? `<div class="pay-form" id="payForm">
          <div><label class="f">${SALIDA.has(o.estado) ? 'Monto a reembolsar (negativo)' : 'Monto'}</label><input type="number" step="1" id="pgMonto" value="${S > 0.009 ? S : SALIDA.has(o.estado) ? -P : ''}"></div>
          <div class="full"><label class="f">Método</label>${pickHTML('pgMet', metodoOpts(), cfg().metodosPago.some(m => m.id === o.metodoPreferido) ? o.metodoPreferido : (cfg().metodosPago[0] || {}).id, { label: 'Método de pago' })}</div>
          <div class="full hidden" id="pgMsiBox"><label class="f">Meses sin intereses</label>${pickHTML('pgMeses', [], '', { label: 'Meses sin intereses' })}</div><div class="hidden" id="pgPctBox"><label class="f">Comisión %</label><input type="number" step="0.01" min="0" id="pgPct" placeholder="por definir"></div><div class="full hidden bad" id="pgSinTasa" style="font-size:.76rem"></div>
          <div><label class="f">Comisión</label><input type="number" step="0.01" min="0" id="pgCom" placeholder="0"></div>
          <div><label class="f">Referencia</label><input type="text" id="pgRef"></div>
          <div class="full"><label class="f">Fecha</label><input type="datetime-local" id="pgFecha" value="${toLocalInput(nowISO())}"></div>
          <div class="full" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="pgAdd">${ic('cash')} ${SALIDA.has(o.estado) ? 'Registrar reembolso' : 'Registrar pago'}</button>${S > 0.009 ? `<button class="btn sec" id="pgTodo">Liquidar ${money(S, 1)}</button>` : ''}</div>
        </div>` : SALIDA.has(o.estado) && P > 0.009 && !o.retencion ? `<div class="muted" style="font-size:.8rem;margin-top:8px" id="anticipoDueno">${ic('lock', 'sm')} Anticipo de ${money(P, 1)}: reembolsarlo o retenerlo lo decide el dueño.</div>` : SALIDA.has(o.estado) ? `<div class="muted" style="font-size:.8rem;margin-top:8px">${ic('checkc')} Sin saldo · pedido ${EST[o.estado].n.toLowerCase()}${o.retencion ? ' · anticipo retenido' : pays.length ? ' y reembolsado' : ''}</div>` : `<div class="ok" style="font-size:.8rem;margin-top:8px">${ic('checkc')} Pagado por completo${o.cobradoEn ? ' · ' + fmtFecha(o.cobradoEn) : ''}</div>`}
      </div>
      <div class="sec-t">Historial</div>
      <div class="hist" id="hist">${hist.map(b => `<div><b>${esc(b.accion)}</b>${b.detalle ? ' · ' + esc(b.detalle) : ''}${b.motivo ? ' · <i>' + esc(b.motivo) + '</i>' : ''}<div class="w">${fmtFecha(b.t)} · ${esc(b.usuarioNombre || userName(b.usuario))}</div></div>`).join('')}</div>
    </div></div>`;
    $('.dlg-f', d) || $('.dlg', d).insertAdjacentHTML('beforeend', '<div class="dlg-f"></div>');
    $('.dlg-f', d).innerHTML = `<button class="btn sec sm" id="dtEdit">${ic('edit')} Editar</button>${own ? `<button class="btn ghost sm" id="dtPrueba">${o.es_prueba ? 'Quitar marca de prueba' : 'Marcar como prueba'}</button>` : ''}<span class="sp"></span><button class="btn" data-close>Cerrar</button>`;
    $('[data-close]', d).onclick = () => d.close();
    $('#dtEdit', d).onclick = () => { if (SALIDA.has(o.estado)) { toast('Reabre el pedido para editarlo.', true); return; } d.close(); editarPedido(o.id); };
    const pr = $('#dtPrueba', d); if (pr) pr.onclick = () => {
      if (!esDueno()) return;
      /* prueba ↔ real: un pedido de prueba no mueve inventario; al volverlo real se valida stock/IMEI y se aplica */
      if (o.es_prueba) { const errs = validarPedido(Object.assign({}, o, { es_prueba: false })); if (errs.length) { toast('No se puede volver real: ' + errs.join(' '), true); return; } }
      o.es_prueba = !o.es_prueba; pagosDe(o).forEach(p => p.es_prueba = o.es_prueba);
      const c = db.clientes.find(x => x.id === o.clienteId); if (c && !o.es_prueba) c.es_prueba = false;
      syncStock(o, `Pedido ${o.folio} · ${o.es_prueba ? 'marcado como prueba' : 'desmarcado como prueba'}`);
      log('pedido', o.id, o.es_prueba ? 'Marcado como prueba' : 'Desmarcado como prueba', o.es_prueba ? 'El inventario regresa' : 'Inventario aplicado'); save(); draw();
    };
    $$('#flow button', d).forEach(b => b.onclick = async () => {
      const e = b.dataset.e; if (e === o.estado) return;
      try {
        if (SALIDA.has(e)) { if (await sacarDelFlujo(o, e)) { toast(`${o.folio}: ${EST[e].n}`); draw(); } return; }
        setEstado(o, e, '', ''); toast(`${o.folio}: ${EST[e].n}`); draw();
      } catch (err) { toast(err.message, true); draw(); if (/IMEI/.test(err.message)) { d.close(); editarPedido(o.id); } }
    });
    const dp = $('#dtPerdido', d); if (dp) dp.onclick = async () => { try { if (await sacarDelFlujo(o, 'perdido', { rescate: true })) { toast(`${o.folio}: Perdido`); draw(); } } catch (err) { toast(err.message, true); } };
    const rt = $('#btnRetener', d); if (rt) rt.onclick = async () => { const r = await confirmar(`Retener el anticipo de <b>${money(pagado(o), 1)}</b>. Se reporta como <b>otro ingreso (anticipo retenido)</b>, no como venta.`, { ok: 'Retener', motivo: true, titulo: 'Retener anticipo' }); if (!r) return; try { retenerAnticipo(o, r.motivo); draw(); } catch (e) { toast(e.message, true); } };
    $$('[data-wa]', d).forEach(b => b.onclick = () => { abrirWhatsApp(o, b.dataset.wa); draw(); });
    pickInit(d);
    const met = $('#pgMet', d), com = $('#pgCom', d), mon = $('#pgMonto', d);
    const mes = $('#pgMeses', d), pctI = $('#pgPct', d);
    const esMsi = () => !!(met && metodoById(met.value).msi);
    const sug = (desdePct) => { if (!met) return; const m = metodoById(met.value);
      $('#pgMsiBox', d).classList.toggle('hidden', !m.msi); $('#pgPctBox', d).classList.toggle('hidden', !m.msi);
      if (m.msi) { const ops = mesesOpciones(m); if (mes.dataset.met !== m.id) { pickSet(mes, mesesOpts(m), ops[0]); mes.dataset.met = m.id; }
        const pmC = pctMeses(m, mes.value); const st = $('#pgSinTasa', d); st.classList.toggle('hidden', pmC !== null); st.innerHTML = pmC !== null ? '' : `${ic('alert', 'sm')} No hay tasa configurada para ${mes.value} meses en “${esc(m.nombre)}”. Captura la comisión real (% o monto) o configúrala en Tienda y respaldo → Configuración → Métodos de pago.`;
        if (desdePct !== true) pctI.value = pmC !== null ? pmC : '';
        if (pctI.value !== '') { com.value = r2(Math.abs(num(mon.value)) * num(pctI.value) / 100 + (Number(m.comisionFija) || 0) * (num(mon.value) > 0 ? 1 : 0)); com.placeholder = '0'; } else { com.value = ''; com.placeholder = 'captura la comisión'; } return; }
      const c = comisionSugerida(met.value, num(mon.value)); com.value = c === null ? '' : c; com.placeholder = c === null ? 'captura la comisión' : '0'; };
    if (met) { met.onchange = sug; mon.oninput = () => sug(true); mes.onchange = sug; pctI.oninput = () => sug(true); sug(); }
    const add = (monto) => { try { if (esMsi() && com.value === '') { toast('Captura la comisión de meses sin intereses (% o monto) para que la utilidad sea real.', true); return; } registrarPago(o, { monto, metodo: met.value, comision: num(com.value), meses: esMsi() ? num(mes.value) : undefined, comisionPct: esMsi() ? pctI.value : undefined, referencia: $('#pgRef', d).value.trim(), fecha: fromLocal($('#pgFecha', d).value) }); toast(monto < 0 ? 'Reembolso registrado' : 'Pago registrado'); draw(); } catch (e) { toast(e.message, true); } };
    const pa = $('#pgAdd', d); if (pa) pa.onclick = () => add(num(mon.value));
    const pt = $('#pgTodo', d); if (pt) pt.onclick = () => { mon.value = saldo(o); sug(); add(saldo(o)); };
    const rb = $('#btnReemb', d); if (rb) rb.onclick = () => { mon.value = -pagado(o); sug(); mon.focus(); toast('Revisa el monto negativo y registra el reembolso'); };
    $$('[data-delpago]', d).forEach(b => b.onclick = async () => { const r = await confirmar('¿Eliminar este pago? Queda registrado en la bitácora.', { ok: 'Eliminar', danger: true, motivo: true }); if (!r) return; try { eliminarPago(b.dataset.delpago, r.motivo); draw(); } catch (e) { toast(e.message, true); } });
  };
  draw();
}

/* ==========================================================================
   Productos: catálogo, unidades (IMEI/serie), movimientos, kits, conteo
   ========================================================================== */
function sugerirSKU(p) {
  const c = catById(p.categoria).sku || 'GEN';
  const m = norm(p.modelo || p.nombre || '').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(iphone|apple|ipad|macbook|watch|airpods|para|de|con|gen|series)\b/g, ' ').trim().split(/\s+/).filter(Boolean).map(w => /^\d/.test(w) ? w : w[0]).join('').toUpperCase().slice(0, 6);
  const col = norm(p.color).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase();
  const cap = String(p.capacidad || '').replace(/\D/g, '');
  return [c, m, cap, col].filter(Boolean).join('-');
}
function renderProductos() {
  const el = $('#v-productos');
  const own = esDueno();
  const subs = [['catalogo', 'Catálogo'], ['unidades', 'Unidades IMEI / serie'], ['movimientos', 'Movimientos'], ['conteo', 'Conteo'], ['kits', 'Kits']];
  el.innerHTML = `<div class="card"><h2>Productos <small>${plural(db.productos.filter(p => real(p) && !(p.archivado && p.estado === 'descontinuado')).length, 'producto')} · inventario ${own ? 'a costo ' + money0(valorInventario()) : ''}</small></h2>
    <div class="subtabs" id="prodSubs">${subs.map(([k, n]) => `<button data-s="${k}" class="${ui.prodSub === k ? 'on' : ''}">${n}</button>`).join('')}</div><div id="prodBody"></div></div>`;
  $$('#prodSubs button', el).forEach(b => b.onclick = () => { ui.prodSub = b.dataset.s; renderProductos(); });
  ({ catalogo: prodCatalogo, unidades: prodUnidades, movimientos: prodMovs, conteo: prodConteo, kits: prodKits })[ui.prodSub]($('#prodBody', el));
}
function prodCatalogo(box) {
  const own = esDueno(), f = ui.prodFiltro, q = norm(f.q);
  let arr = db.productos.filter(p => {
    if (f.cat && p.categoria !== f.cat) return false;
    if (!f.estado && p.archivado && p.estado === 'descontinuado') return false;
    if (f.estado && p.estado !== f.estado) return false;
    if (q && !norm([p.sku, nombreProd(p), p.marca, p.modelo, p.color, p.proveedor, (p.modelosCompatibles || []).join(' '), ...p.unidades.map(u => u.serie)].join(' ')).includes(q)) return false;
    return true;
  }).map(p => ({ p, i: infoProducto(p) }));
  if (f.alerta === 'bajo') arr = arr.filter(x => x.i.bajo || x.i.agotado);
  if (f.alerta === 'parado') arr = arr.filter(x => x.i.parado);
  if (f.alerta === 'sincosto') arr = arr.filter(x => !(Number(x.p.costo) > 0));
  arr.sort((a, b) => (a.p.categoria || '').localeCompare(b.p.categoria || '') || nombreProd(a.p).localeCompare(nombreProd(b.p)));
  const opt = (v, n, cur) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${n}</option>`;
  box.innerHTML = `<div class="toolbar"><input type="search" id="pcQ" placeholder="Buscar nombre, SKU, IMEI, proveedor…" value="${esc(f.q)}">
    <select id="pcCat">${opt('', 'Todas las categorías', f.cat)}${cfg().categorias.map(c => opt(c.id, esc(c.nombre), f.cat)).join('')}</select>
    <select id="pcEst">${opt('', 'Inventario actual', f.estado)}${opt('activo', 'Activo', f.estado)}${opt('pausado', 'Pausado', f.estado)}${opt('descontinuado', 'Archivados / descontinuados', f.estado)}</select>
    <select id="pcAl">${opt('', 'Sin filtro de alerta', f.alerta)}${opt('bajo', 'Stock bajo / agotado', f.alerta)}${opt('parado', 'Stock parado (' + cfg().paradoDias + ' d)', f.alerta)}${own ? opt('sincosto', 'Sin costo', f.alerta) : ''}</select>
    <span class="sp"></span>${own ? `<button class="btn sec sm" id="pcCsv">${ic('download')} CSV</button><button class="btn sm" id="pcNuevo">${ic('plus')} Nuevo producto</button>` : ''}</div>
    ${arr.length ? `<div class="tbl-wrap"><table class="t" id="tblProd"><thead><tr><th>Producto</th><th>Condición</th><th>Estado</th><th class="n">Precio</th>${own ? '<th class="n">Costo</th><th class="n">Margen</th>' : ''}<th class="n">Stock</th><th>Alertas</th><th></th></tr></thead><tbody>${arr.map(({ p, i }) => {
      const mg = Number(p.precio) > 0 && Number(p.costo) > 0 ? (p.precio - costoRef(p)) / p.precio : null;
      return `<tr class="click" data-prod="${p.id}"><td><span class="prod-name">${esc(nombreProd(p))}</span> ${p.originalidad === 'compatible' ? '<span class="tag">Compatible</span>' : p.originalidad === 'original' ? '<span class="tag dark">Original</span>' : ''}${p.es_prueba ? ' <span class="tag bad">Prueba</span>' : ''}${p.consigna ? ' <span class="tag info">Consigna</span>' : ''}<div class="prod-sub">${esc(p.sku || 'sin SKU')} · ${esc(catById(p.categoria).nombre)}${esSerial(p) ? ' · por IMEI/serie' : ''}${p.proveedor ? ' · ' + esc(p.proveedor) : ''}</div></td>
      <td class="sub">${esc(p.condicion || '—')}</td><td><span class="tag ${p.estado === 'activo' ? 'ok' : p.estado === 'pausado' ? 'warn' : ''}">${esc(p.archivado && p.estado === 'descontinuado' ? 'archivado' : p.estado)}</span></td><td class="n">${p.precioPorConfirmar && !(Number(p.precio) > 0) ? 'Precio por confirmar' : (p.precioAproximado ? '~' : '') + money(p.precio)}</td>
      ${own ? `<td class="n">${Number(p.costo) > 0 ? money(Math.round(costoRef(p))) : '<span class="bad">falta</span>'}</td><td class="n">${pct(mg, 0)}</td>` : ''}
      <td class="n"><b>${i.st}</b>${i.libre !== i.st ? `<div class="sub">${i.libre} libres</div>` : ''}</td>
      <td>${i.agotado ? '<span class="tag bad">Agotado</span> ' : i.bajo ? '<span class="tag warn">Reordenar</span> ' : ''}${i.parado ? '<span class="tag">Parado</span> ' : ''}${(p.solicitudes || []).length ? `<span class="tag info">Pedido ${p.solicitudes.length}×</span>` : ''}</td>
      <td class="nowrap right">${own ? `<button class="btn ghost sm" data-mov="${p.id}" title="${esSerial(p) ? 'Agregar unidad' : 'Mover inventario'}">${ic(esSerial(p) ? 'plus' : 'swap')}</button>` : ''}<button class="btn ghost sm" data-sol="${p.id}" title="Alguien lo pidió">${ic('inbox')}</button></td></tr>`;
    }).join('')}</tbody></table></div>` : `<div class="empty"><b>${db.productos.length ? 'Sin resultados' : 'Catálogo vacío'}</b>${db.productos.length ? 'Ajusta los filtros.' : (own ? 'Agrega tu primer producto. Los equipos (iPhone, iPad, Mac, Watch) se controlan por IMEI/serie; los accesorios por cantidad.' : 'El dueño aún no registra productos.')}</div>`}`;
  const bind = (id, k, ev = 'change') => { $(id, box).addEventListener(ev, e => { f[k] = e.target.value; if (k === 'q') { const pos = e.target.selectionStart; renderProductos(); const n = $('#pcQ'); n.focus(); n.setSelectionRange(pos, pos); } else renderProductos(); }); };
  bind('#pcQ', 'q', 'input'); bind('#pcCat', 'cat'); bind('#pcEst', 'estado'); bind('#pcAl', 'alerta');
  const nv = $('#pcNuevo', box); if (nv) nv.onclick = () => editarProducto();
  const cs = $('#pcCsv', box); if (cs) cs.onclick = () => exportCSV('productos', arr.map(x => x.p));
  $$('tr[data-prod]', box).forEach(r => r.onclick = e => { if (e.target.closest('button')) return; editarProducto(r.dataset.prod); });
  $$('[data-mov]', box).forEach(b => b.onclick = () => { const p = prodById(b.dataset.mov); esSerial(p) ? dlgUnidad(p) : dlgMovimiento(p); });
  $$('[data-sol]', box).forEach(b => b.onclick = () => registrarSolicitud(prodById(b.dataset.sol)));
}
async function registrarSolicitud(p) {
  const r = await confirmar(`Registrar que un cliente pidió <b>${esc(nombreProd(p))}</b>. Sirve para detectar agotados que se piden.`, { ok: 'Registrar', titulo: 'Alguien lo pidió' });
  if (!r) return;
  p.solicitudes.push({ fecha: nowISO(), usuario: usuario().id });
  log('producto', p.id, 'Solicitud de cliente', `stock libre ${stockLibre(p)}`);
  save(); render(); toast('Solicitud registrada');
}
function editarProducto(id) {
  const own = esDueno();
  const nuevo = !id;
  const p = id ? clone(prodById(id)) : { id: uid(), sku: '', nombre: '', categoria: (cfg().categorias[0] || {}).id, marca: '', modelo: '', capacidad: '', color: '', condicion: cfg().condiciones[0] || '', bateria: null, originalidad: '', fotos: [], modelosCompatibles: [], costo: '', precio: '', precioKit: '', tipoVenta: '', proveedor: '', diasSurtido: '', garantiaDias: '', estado: 'pausado', descripcion: '', stock: 0, unidades: [], solicitudes: [], es_prueba: !!db.modoPrueba };
  if (!p) return;
  const ro = own ? '' : 'disabled';
  const cat = catById(p.categoria);
  const body = `<div class="row r4">
      <div><label class="f">Categoría</label><select id="ppCat" ${ro || (!nuevo && (p.unidades.length || p.stock) ? 'disabled title="Tiene inventario"' : '')}>${cfg().categorias.map(c => `<option value="${c.id}" ${p.categoria === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`).join('')}</select></div>
      <div><label class="f">Marca</label><input type="text" id="ppMarca" value="${esc(p.marca)}" ${ro}></div>
      <div><label class="f">Modelo</label><input type="text" id="ppModelo" value="${esc(p.modelo)}" placeholder="iPhone 16 Pro" ${ro}></div>
      <div><label class="f">Capacidad</label><input type="text" id="ppCap" value="${esc(p.capacidad)}" placeholder="256 GB" ${ro}></div>
    </div>
    <div class="row r4">
      <div><label class="f">Color</label><input type="text" id="ppColor" value="${esc(p.color)}" ${ro}></div>
      <div><label class="f">Condición</label><select id="ppCond" ${ro}>${cfg().condiciones.map(c => `<option ${p.condicion === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <div><label class="f">Originalidad</label><select id="ppOrig" ${ro}><option value="" ${!p.originalidad ? 'selected' : ''}>Elige…</option><option value="original" ${p.originalidad === 'original' ? 'selected' : ''}>Original Apple</option><option value="compatible" ${p.originalidad === 'compatible' ? 'selected' : ''}>Compatible con iPhone</option></select></div>
      <div><label class="f">SKU</label><input type="text" id="ppSku" value="${esc(p.sku)}" placeholder="FUN-16P-NEG" ${ro}></div>
    </div>
    <div class="row r2"><div><label class="f">Nombre visible</label><input type="text" id="ppNom" value="${esc(p.nombre)}" placeholder="Se arma con marca, modelo, capacidad y color" ${ro}></div>
      <div><label class="f">Modelos compatibles</label><input type="text" id="ppCompat" value="${esc((p.modelosCompatibles || []).join(', '))}" placeholder="iPhone 16 Pro, iPhone 16 Pro Max" ${ro}></div></div>
    <div class="row r5">
      ${own ? `<div><label class="f">Costo <span class="req">*</span></label><input type="number" min="0" step="0.01" id="ppCosto" value="${p.costo}"></div>` : ''}
      <div><label class="f">Precio de venta</label><input type="number" min="0" step="1" id="ppPrecio" value="${p.precio}" ${ro}></div>
      <div><label class="f">Precio dentro de kit</label><input type="number" min="0" step="1" id="ppPKit" value="${p.precioKit || ''}" ${ro}></div>
      <div><label class="f">Tipo de venta</label><select id="ppTipo" ${ro}><option value="">Según categoría (${cat.tipoVenta === 'whatsapp' ? 'Apartar por WhatsApp' : 'Pago directo'})</option><option value="directo" ${p.tipoVenta === 'directo' ? 'selected' : ''}>Pago directo</option><option value="whatsapp" ${p.tipoVenta === 'whatsapp' ? 'selected' : ''}>Apartar por WhatsApp</option></select></div>
      <div><label class="f">Estado</label><select id="ppEst" ${ro}>${['activo', 'pausado', 'descontinuado'].map(e => `<option value="${e}" ${p.estado === e ? 'selected' : ''}>${e.charAt(0).toUpperCase() + e.slice(1)}</option>`).join('')}</select></div>
    </div>
    <div class="row r5">
      <div><label class="f">ID en tienda en línea</label><input type="text" id="ppIdT" value="${esc(p.idTienda || '')}" placeholder="para importar pedidos web" ${ro}></div>
      <div><label class="f">Proveedor</label><input type="text" id="ppProv" value="${esc(p.proveedor)}" ${ro}></div>
      <div><label class="f">Días de surtido</label><input type="number" min="0" step="1" id="ppSurt" value="${p.diasSurtido || ''}" ${ro}></div>
      <div><label class="f">Garantía (días)</label><input type="number" min="0" step="1" id="ppGar" value="${p.garantiaDias ?? ''}" placeholder="${(() => { const g = cat.garantia === 'equipo' ? cfg().garantiaEquiposDias : cfg().garantiaAccesoriosDias; return g === null || g === undefined || g === '' ? 'sin definir' : 'config: ' + g; })()}" ${ro}></div>
      <div id="ppStockBox">${!cat.serializado && nuevo && own ? `<label class="f">Stock inicial</label><input type="number" min="0" step="1" id="ppStock" value="">` : !cat.serializado ? `<label class="f">Stock</label><div style="padding-top:8px"><b>${stockDe(p)}</b> <span class="muted">· ${stockLibre(prodById(p.id) || p)} libres</span></div>` : ''}</div>
    </div>
    ${p.inventarioCarga ? '<div class="hint">' + (p.consigna ? '<b>Consigna.</b> ' : '<b>Inventario propio.</b> ') + (own && p.precioAsesor != null ? '<b>Precio de asesor: ' + money(p.precioAsesor) + '</b>. ' : '') + (p.promocion ? 'Promoción: ' + esc(p.promocion.cantidad) + ' por ' + money(p.promocion.precio) + '.' : '') + '</div>' : ''}
    <div class="row"><div><label class="f">Descripción / notas</label><textarea id="ppDesc" ${ro}>${esc(p.descripcion)}</textarea></div></div>
    <div class="sec-t">Fotos <span class="muted" style="letter-spacing:.1em">hasta ${MAX_FOTOS} · se comprimen y guardan en este navegador</span></div>
    <div class="fotos" id="ppFotosBox"></div>
    ${own ? `<label class="btn sec sm" style="margin-top:6px">${ic('camera')} Agregar fotos<input type="file" id="ppFotos" accept="image/*" multiple hidden></label>` : ''}
    ${own ? `<div class="hint" id="ppReqs">Para <b>Activo</b>: al menos una foto, costo, originalidad, proveedor, días de surtido${catById(p.categoria).accesorio ? ', modelos compatibles' : ''}${catById(p.categoria).kit ? ', precio dentro de kit' : ''}.</div>` : ''}
    ${own ? `<label class="chk"><input type="checkbox" id="ppPrueba" ${p.es_prueba ? 'checked' : ''}> Producto de prueba (no cuenta en reportes)</label>` : ''}
    <div id="ppUnits"></div>
    ${!nuevo ? `<div class="sec-t">Últimos movimientos</div>${movsTabla(db.movimientos.filter(m => m.productoId === p.id).slice(-8).reverse(), true)}` : ''}`;
  const foot = `${!nuevo && own ? `<button class="btn sec sm" id="ppMov">${cat.serializado ? ic('plus') + ' Agregar unidad' : ic('swap') + ' Mover inventario'}</button>` : ''}${!nuevo ? `<button class="btn ghost sm" id="ppSol">${ic('inbox')} Alguien lo pidió</button>` : ''}<span class="sp"></span>${!nuevo && own ? '<input type="text" id="ppMotivo" placeholder="Motivo (obligatorio si cambias precio o costo)" style="max-width:300px">' : ''}<button class="btn sec" data-c>${own ? 'Cancelar' : 'Cerrar'}</button>${own ? `<button class="btn" id="ppSave">${ic('save')} Guardar</button>` : ''}`;
  const d = modal({ title: nuevo ? 'Nuevo producto' : esc(nombreProd(p)), body, foot, cls: 'wide' });
  d.dataset.reintento = '1'; /* si el guardado falla, el formulario sigue abierto para reintentar (relee el producto por id) */
  $('[data-c]', d).onclick = () => d.close();
  const drawUnits = () => {
    const c = catById($('#ppCat', d).value);
    const box = $('#ppUnits', d);
    if (!c.serializado) { box.innerHTML = ''; return; }
    const real = prodById(p.id);
    const us = real ? real.unidades : [];
    box.innerHTML = `<div class="sec-t">Unidades por IMEI / serie <span>${us.filter(u => u.estado === 'disponible').length} disponibles</span></div>
      ${us.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>IMEI / serie</th><th>Condición</th><th class="n">Batería</th>${own ? '<th class="n">Costo</th>' : ''}<th>Estado</th><th>Entrada</th><th></th></tr></thead><tbody>${us.map(u => `<tr><td class="num"><b>${esc(u.serie)}</b>${u.nota ? `<div class="sub">${esc(u.nota)}</div>` : ''}</td><td class="sub">${esc(u.condicion || '—')}</td><td class="n">${u.bateria !== null && u.bateria !== undefined ? u.bateria + ' %' : '—'}</td>${own ? `<td class="n">${money(u.costo)}</td>` : ''}<td>${unidadEstadoTag(u, real)}</td><td class="sub">${fmtFecha(u.entrada, false)}</td><td>${own && u.estado === 'disponible' ? `<button class="btn ghost sm" data-baja="${u.id}" title="Merma / baja">${ic('trash')}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty" style="padding:14px">${nuevo ? 'Guarda el producto y luego agrega cada unidad con su IMEI/serie y costo.' : 'Sin unidades. Agrega la primera con su IMEI/serie y costo.'}</div>`}`;
    $$('[data-baja]', box).forEach(b => b.onclick = async () => { const un = real.unidades.find(x => x.id === b.dataset.baja); const r = await confirmar(`Dar de baja la unidad <b>${esc(un.serie)}</b> como merma.`, { ok: 'Dar de baja', danger: true, motivo: true, titulo: 'Merma de unidad' }); if (!r) return; try { bajaUnidad(real, un, 'merma', r.motivo); save(); drawUnits(); toast('Unidad dada de baja'); } catch (e) { toast(e.message, true); } });
  };
  drawUnits();
  const fotos = (p.fotos || []).slice();
  const drawFotos = () => {
    const b = $('#ppFotosBox', d);
    b.innerHTML = fotos.length ? fotos.map((f, k) => `<span class="foto"><img src="${esc(f)}" alt="Foto ${k + 1}">${own ? `<button class="btn ghost sm" data-delfoto="${k}" title="Quitar">${ic('x')}</button>` : ''}</span>`).join('') : '<span class="muted" style="font-size:.78rem">Sin fotos.</span>';
    $$('[data-delfoto]', b).forEach(x => x.onclick = () => { fotos.splice(+x.dataset.delfoto, 1); drawFotos(); });
  };
  drawFotos();
  const fi = $('#ppFotos', d);
  if (fi) fi.onchange = async () => {
    for (const f of [...fi.files]) { if (fotos.length >= MAX_FOTOS) { toast(`Máximo ${MAX_FOTOS} fotos.`, true); break; } try { fotos.push(await comprimirFoto(f)); } catch (e) { toast('No se pudo leer ' + f.name, true); } }
    fi.value = ''; drawFotos();
  };
  if (own) {
    $('#ppCat', d).addEventListener('change', () => { const c = catById($('#ppCat', d).value); $('#ppReqs', d).innerHTML = `Para <b>Activo</b>: al menos una foto, costo, originalidad, proveedor, días de surtido${c.accesorio ? ', modelos compatibles' : ''}${c.kit ? ', precio dentro de kit' : ''}.`; });
    $('#ppCat', d).onchange = () => { drawUnits(); const c = catById($('#ppCat', d).value); $('#ppStockBox', d).innerHTML = !c.serializado && nuevo ? `<label class="f">Stock inicial</label><input type="number" min="0" step="1" id="ppStock" value="">` : ''; };
    ['#ppModelo', '#ppColor', '#ppCap', '#ppCat'].forEach(s => $(s, d).addEventListener('change', () => { if (!$('#ppSku', d).value || $('#ppSku', d).dataset.auto) { $('#ppSku', d).value = sugerirSKU({ categoria: $('#ppCat', d).value, modelo: $('#ppModelo', d).value, color: $('#ppColor', d).value, capacidad: $('#ppCap', d).value }); $('#ppSku', d).dataset.auto = '1'; } }));
    $('#ppSave', d).onclick = () => {
      if (!esDueno()) return;
      const g = s => $(s, d).value.trim();
      $$('.err', d).forEach(x => x.classList.remove('err'));
      const antes = prodById(p.id) ? clone(prodById(p.id)) : null;
      /* Regla 5 / B1: se valida sobre una COPIA; el producto real solo cambia si todo es válido */
      const cand = Object.assign(clone(antes || p), {
        categoria: $('#ppCat', d).value, marca: g('#ppMarca'), modelo: g('#ppModelo'), capacidad: g('#ppCap'), color: g('#ppColor'), condicion: $('#ppCond', d).value, originalidad: $('#ppOrig', d).value, sku: g('#ppSku').toUpperCase(), nombre: g('#ppNom'),
        modelosCompatibles: g('#ppCompat').split(',').map(x => x.trim()).filter(Boolean), costo: r2(num(g('#ppCosto'))), precio: r2(num(g('#ppPrecio'))), precioKit: numOrNull(g('#ppPKit')), tipoVenta: $('#ppTipo', d).value, estado: $('#ppEst', d).value,
        proveedor: g('#ppProv'), diasSurtido: numOrNull(g('#ppSurt')), garantiaDias: numOrNull(g('#ppGar')), descripcion: g('#ppDesc'), idTienda: g('#ppIdT'), es_prueba: $('#ppPrueba', d).checked, fotos: fotos.slice()
      });
      if (!cand.nombre) cand.nombre = nombreAuto(cand);
      if (!cand.sku && cand.nombre) cand.sku = sugerirSKU(cand);
      const mot = ($('#ppMotivo', d) || { value: '' }).value.trim();
      const errs = validarProducto(cand, antes, mot);
      if (errs.length) { errs.forEach(e => e.campo && $(e.campo, d) && $(e.campo, d).classList.add('err')); toast(errs.map(e => e.msg).join(' '), true); return; }
      const ini = nuevo && !catById(cand.categoria).serializado ? Math.trunc(num(($('#ppStock', d) || {}).value)) : 0;
      cand.actualizado = nowISO();
      let out;
      if (nuevo) { out = cand; out.creado = nowISO(); out.stock = 0; db.productos.push(out); log('producto', out.id, 'Producto creado', `${out.sku} · ${out.nombre} · costo ${money(out.costo, 1)} · precio ${money(out.precio, 1)}`); if (ini > 0) ajustarStock(out, 'entrada', ini, 'Alta de producto (stock inicial)', out.costo); }
      else {
        out = prodById(p.id); Object.assign(out, cand);
        const ch = ['nombre', 'sku', 'categoria', 'condicion', 'originalidad', 'costo', 'precio', 'precioKit', 'tipoVenta', 'estado', 'proveedor', 'diasSurtido', 'garantiaDias', 'es_prueba', 'modelosCompatibles'].filter(k => JSON.stringify(antes[k]) !== JSON.stringify(out[k])).map(k => `${k}: ${antes[k] ?? '—'} → ${out[k] ?? '—'}`);
        if ((antes.fotos || []).length !== out.fotos.length || (antes.fotos || []).some((f, i) => f !== out.fotos[i])) ch.push(`fotos: ${(antes.fotos || []).length} → ${out.fotos.length}`);
        const precioCambio = ['precio', 'costo', 'precioKit'].some(k => JSON.stringify(antes[k]) !== JSON.stringify(out[k]));
        log('producto', out.id, precioCambio ? 'Cambio de precio/costo' : 'Producto editado', `${out.sku} · ${ch.join(' · ') || 'sin cambios'}`, mot);
      }
      if (!save()) return;
      d.close(); render(); toast(nuevo ? 'Producto creado' : 'Producto guardado');
      if (nuevo && catById(out.categoria).serializado) dlgUnidad(out);
    };
    const mv = $('#ppMov', d); if (mv) mv.onclick = () => { d.close(); const r = prodById(p.id); catById(r.categoria).serializado ? dlgUnidad(r) : dlgMovimiento(r); };
  }
  const so = $('#ppSol', d); if (so) so.onclick = () => { d.close(); registrarSolicitud(prodById(p.id)); };
}
const MAX_FOTOS = 6;
/* foto → JPEG comprimido (lado mayor 600 px, calidad 0.72) como dataURL */
function comprimirFoto(file, max = 600, q = 0.72) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
}
/* Reglas del producto. Activo exige: costo > 0 (regla 5), originalidad, proveedor, días de surtido,
   modelos compatibles (accesorios) y precio dentro de kit (categorías con kit o productos que están en un kit). */
function validarProducto(c, antes, motivo) {
  const e = [], cat = catById(c.categoria), add = (msg, campo) => e.push({ msg, campo });
  if (c.estado === 'activo' && !(c.costo > 0)) add('No se puede publicar (Activo) sin costo. Captura el costo o déjalo Pausado.', '#ppCosto');
  if (!c.nombre) add('Escribe al menos el modelo o el nombre.', '#ppModelo');
  if (c.sku && db.productos.some(x => x.id !== c.id && x.sku && x.sku === c.sku)) add(`El SKU ${c.sku} ya existe.`, '#ppSku');
  if (!(c.precio > 0)) add('Captura el precio de venta.', '#ppPrecio');
  if (c.estado === 'activo') {
    if (!(c.fotos || []).length) add('Agrega al menos una foto (el plan las pide para publicar).', '#ppFotosBox');
    if (!c.originalidad) add('Elige la originalidad.', '#ppOrig');
    if (!c.proveedor) add('Captura el proveedor.', '#ppProv');
    if (!(Number(c.diasSurtido) > 0)) add('Captura los días de surtido.', '#ppSurt');
    if (cat.accesorio && !(c.modelosCompatibles || []).length) add('Indica los modelos compatibles.', '#ppCompat');
    if ((cat.kit || db.kits.some(k => k.productos.includes(c.id))) && !(Number(c.precioKit) > 0)) add('Captura el precio dentro de kit.', '#ppPKit');
  }
  if (antes && ['precio', 'costo', 'precioKit'].some(k => JSON.stringify(antes[k] ?? null) !== JSON.stringify(c[k] ?? null)) && !motivo) add('Indica el motivo del cambio de precio o costo.', '#ppMotivo');
  return e;
}
function unidadEstadoTag(u, p) {
  if (u.estado === 'vendido') { const o = pedById(u.pedidoId); return `<span class="tag">Vendido${o ? ' · ' + esc(o.folio) : ''}</span>`; }
  if (u.estado === 'baja') return `<span class="tag bad">Baja</span>`;
  if (u.estado === 'archivado') return `<span class="tag">Archivado</span>`;
  const res = db.pedidos.find(o => !SALIDA.has(o.estado) && o.items.some(i => (i.unidades || []).includes(u.id)));
  return res ? `<span class="tag warn">Apartado · ${esc(res.folio)}</span>` : `<span class="tag ok">Disponible</span>`;
}
function dlgUnidad(p) {
  const body = `<p class="muted" style="margin:0 0 12px;font-size:.84rem">${esc(nombreProd(p))} · cada equipo se registra con su IMEI o número de serie y su costo.</p>
   <div class="row r2"><div><label class="f">IMEI / serie <span class="req">*</span></label><input type="text" id="unSerie" autocomplete="off" inputmode="numeric"></div><div><label class="f">Costo <span class="req">*</span></label><input type="number" min="0" step="0.01" id="unCosto" value="${Number(p.costo) > 0 ? p.costo : ''}"></div></div>
   <div class="row r3"><div><label class="f">Condición</label><select id="unCond">${cfg().condiciones.map(c => `<option ${p.condicion === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div><div><label class="f">Salud de batería %</label><input type="number" min="0" max="100" step="1" id="unBat" placeholder="${/nuevo/i.test(p.condicion) ? '100' : ''}"></div><div><label class="f">Color</label><input type="text" id="unColor" value="${esc(p.color || '')}"></div></div>
   <div class="row"><div><label class="f">Nota / motivo de entrada</label><input type="text" id="unNota" placeholder="Compra a proveedor, factura…"></div></div>
   <label class="chk"><input type="checkbox" id="unOtra" checked> Agregar otra después de guardar</label>`;
  const d = modal({ title: 'Agregar unidad', body, cls: 'narrow', foot: `<button class="btn sec" data-c>Cerrar</button><button class="btn" id="unSave">${ic('save')} Guardar unidad</button>` });
  $('[data-c]', d).onclick = () => { d.close(); render(); };
  $('#unSave', d).onclick = () => {
    try {
      const un = altaUnidad(p, { serie: $('#unSerie', d).value, costo: $('#unCosto', d).value, bateria: $('#unBat', d).value, condicion: $('#unCond', d).value, color: $('#unColor', d).value, nota: $('#unNota', d).value }, $('#unNota', d).value.trim() || 'Entrada de unidad');
      if (!save()) { d.close(); return; }
      toast(`Unidad ${un.serie} agregada`);
      if ($('#unOtra', d).checked) { $('#unSerie', d).value = ''; $('#unBat', d).value = ''; $('#unSerie', d).focus(); } else { d.close(); render(); }
    } catch (e) { toast(e.message, true); }
  };
  setTimeout(() => $('#unSerie', d).focus(), 50);
}
function dlgMovimiento(p) {
  const body = `<p class="muted" style="margin:0 0 12px;font-size:.84rem">${esc(nombreProd(p))} · stock actual <b>${stockDe(p)}</b>. Todo cambio de inventario queda en la bitácora con su motivo.</p>
   <div class="row r3"><div><label class="f">Tipo</label><select id="mvTipo"><option value="entrada">Entrada (compra)</option><option value="ajuste">Ajuste (+/−)</option><option value="merma">Merma (pérdida)</option></select></div><div><label class="f">Cantidad</label><input type="number" step="1" id="mvCant"></div><div><label class="f">Costo unitario</label><input type="number" step="0.01" min="0" id="mvCosto" value="${p.costo || ''}"></div></div>
   <div class="row"><div><label class="f">Motivo <span class="req">*</span></label><input type="text" id="mvMot" placeholder="Compra a proveedor, conteo, dañado…"></div></div>`;
  const d = modal({ title: 'Mover inventario', body, cls: 'narrow', foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn" id="mvSave">${ic('save')} Registrar</button>` });
  $('[data-c]', d).onclick = () => d.close();
  $('#mvTipo', d).onchange = () => { $('#mvCosto', d).disabled = $('#mvTipo', d).value !== 'entrada'; };
  $('#mvSave', d).onclick = () => { try { ajustarStock(p, $('#mvTipo', d).value, $('#mvCant', d).value, $('#mvMot', d).value, $('#mvCosto', d).value); if (!save()) { d.close(); return; } d.close(); render(); toast(`Stock de ${nombreProd(p)}: ${stockDe(p)}`); } catch (e) { toast(e.message, true); } };
  setTimeout(() => $('#mvCant', d).focus(), 50);
}
function movsTabla(arr, compacto) {
  const own = esDueno();
  if (!arr.length) return `<div class="empty" style="padding:14px">Sin movimientos.</div>`;
  return `<div class="tbl-wrap"><table class="t" id="tblMovs"><thead><tr><th>Fecha</th>${compacto ? '' : '<th>Producto</th>'}<th>Tipo</th><th class="n">Cant.</th>${own ? '<th class="n">Costo u.</th>' : ''}<th>Pedido</th><th>Motivo</th><th>Usuario</th></tr></thead><tbody>${arr.map(m => `<tr><td class="sub nowrap">${fmtFecha(m.fecha)}</td>${compacto ? '' : `<td>${esc(m.producto)}<div class="sub">${esc(m.sku)}${m.serie ? ' · ' + esc(m.serie) : ''}</div></td>`}<td><span class="tag ${m.tipo === 'entrada' || m.tipo === 'devolucion' ? 'ok' : m.tipo === 'venta' ? 'info' : m.tipo === 'merma' ? 'bad' : 'warn'}">${TIPOS_MOV[m.tipo] || m.tipo}</span></td><td class="n"><b>${m.cantidad > 0 ? '+' : ''}${m.cantidad}</b></td>${own ? `<td class="n">${money(m.costoUnitario, 1)}</td>` : ''}<td class="num">${esc(m.folio || '')}</td><td class="sub">${esc(m.motivo)}${compacto && m.serie ? ' · ' + esc(m.serie) : ''}</td><td class="sub">${esc(userName(m.usuario))}</td></tr>`).join('')}</tbody></table></div>`;
}
function prodMovs(box) {
  ui.movF = ui.movF || { q: '', tipo: '' };
  const f = ui.movF, q = norm(f.q);
  const arr = db.movimientos.filter(m => (!f.tipo || m.tipo === f.tipo) && (!q || norm([m.producto, m.sku, m.serie, m.folio, m.motivo].join(' ')).includes(q))).slice().reverse();
  box.innerHTML = `<div class="toolbar"><input type="search" id="mvQ" placeholder="Producto, SKU, IMEI, folio, motivo…" value="${esc(f.q)}"><select id="mvT"><option value="">Todos los tipos</option>${Object.entries(TIPOS_MOV).map(([k, n]) => `<option value="${k}" ${f.tipo === k ? 'selected' : ''}>${n}</option>`).join('')}</select><span class="sp"></span><span class="muted" style="font-size:.74rem">${plural(arr.length, 'movimiento')}</span><button class="btn sec sm" id="mvCsv">${ic('download')} CSV</button></div>${movsTabla(arr.slice(0, 400))}${arr.length > 400 ? '<div class="hint">Se muestran los 400 más recientes; el CSV incluye todos.</div>' : ''}`;
  $('#mvQ', box).oninput = e => { f.q = e.target.value; const pos = e.target.selectionStart; renderProductos(); const n = $('#mvQ'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#mvT', box).onchange = e => { f.tipo = e.target.value; renderProductos(); };
  $('#mvCsv', box).onclick = () => exportCSV('movimientos', arr);
}
function prodUnidades(box) {
  const own = esDueno();
  ui.unF = ui.unF || 'disponible';
  const rows = [];
  db.productos.filter(esSerial).forEach(p => p.unidades.forEach(u => rows.push({ p, u })));
  const arr = rows.filter(x => ui.unF === 'todas' || x.u.estado === ui.unF).sort((a, b) => a.u.entrada.localeCompare(b.u.entrada));
  box.innerHTML = `<div class="toolbar"><div class="seg" id="unSeg">${[['disponible', 'Disponibles'], ['vendido', 'Vendidas'], ['baja', 'Bajas'], ['todas', 'Todas']].map(([k, n]) => `<button data-u="${k}" class="${ui.unF === k ? 'on' : ''}">${n}</button>`).join('')}</div><span class="sp"></span>${own ? `<span class="muted" style="font-size:.76rem">Valor disponible a costo: <b>${money0(sum(rows.filter(x => x.u.estado === 'disponible'), x => x.u.costo))}</b></span>` : ''}</div>
  ${arr.length ? `<div class="tbl-wrap"><table class="t" id="tblUnits"><thead><tr><th>IMEI / serie</th><th>Producto</th><th>Condición</th><th class="n">Batería</th>${own ? '<th class="n">Costo</th>' : ''}<th>Estado</th><th class="n">Días en inventario</th></tr></thead><tbody>${arr.map(({ p, u }) => { const dias = Math.floor(minsSince(u.entrada) / 1440); return `<tr class="click" data-prod="${p.id}"><td class="num"><b>${esc(u.serie)}</b></td><td>${esc(nombreProd(p))}<div class="sub">${esc(p.sku)}</div></td><td class="sub">${esc(u.condicion || '—')}</td><td class="n">${u.bateria ?? '—'}${u.bateria !== null && u.bateria !== undefined ? ' %' : ''}</td>${own ? `<td class="n">${money(u.costo)}</td>` : ''}<td>${unidadEstadoTag(u, p)}</td><td class="n ${u.estado === 'disponible' && dias >= cfg().paradoDias ? 'bad' : ''}">${u.estado === 'disponible' ? dias : '—'}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">Sin unidades en esta vista.</div>'}`;
  $$('#unSeg button', box).forEach(b => b.onclick = () => { ui.unF = b.dataset.u; renderProductos(); });
  $$('tr[data-prod]', box).forEach(r => r.onclick = () => editarProducto(r.dataset.prod));
}
function prodConteo(box) {
  const own = esDueno();
  const arr = db.productos.filter(p => !esSerial(p) && p.estado !== 'descontinuado' && real(p)).sort((a, b) => nombreProd(a).localeCompare(nombreProd(b)));
  box.innerHTML = `<p class="muted" style="font-size:.84rem;margin:0 0 12px">Conteo físico semanal o mensual. Captura lo que hay en anaquel; las diferencias se guardan como movimientos de <b>Ajuste</b> con el motivo que indiques. Los equipos por IMEI se revisan en “Unidades”.</p>
  ${arr.length ? `<div class="tbl-wrap"><table class="t" id="tblConteo"><thead><tr><th>Producto</th><th class="n">Sistema</th><th class="n" style="width:120px">Contado</th><th class="n">Diferencia</th></tr></thead><tbody>${arr.map(p => `<tr><td>${esc(nombreProd(p))}<div class="sub">${esc(p.sku)}</div></td><td class="n">${stockDe(p)}</td><td class="n"><input type="number" min="0" step="1" data-cnt="${p.id}" style="min-height:30px;padding:3px 8px;text-align:right" ${own ? '' : 'disabled'}></td><td class="n" data-dif="${p.id}">—</td></tr>`).join('')}</tbody></table></div>
  <div class="toolbar" style="margin-top:12px"><select id="cnMot"><option>Conteo semanal</option><option>Conteo mensual</option><option>Conteo extraordinario</option></select><span class="sp"></span>${own ? `<button class="btn" id="cnSave">${ic('check')} Guardar ajustes</button>` : '<span class="lock">' + ic('lock') + ' Solo el dueño guarda ajustes</span>'}</div>` : '<div class="empty">No hay productos por cantidad.</div>'}`;
  $$('[data-cnt]', box).forEach(i => i.oninput = () => { const p = prodById(i.dataset.cnt); const dif = i.value === '' ? null : Math.trunc(num(i.value)) - stockDe(p); const c = $(`[data-dif="${p.id}"]`, box); c.textContent = dif === null ? '—' : (dif > 0 ? '+' : '') + dif; c.className = 'n ' + (dif ? (dif < 0 ? 'bad' : 'ok') : ''); });
  const sv = $('#cnSave', box); if (sv) sv.onclick = () => {
    let n = 0; const mot = $('#cnMot', box).value;
    try { $$('[data-cnt]', box).forEach(i => { if (i.value === '') return; const p = prodById(i.dataset.cnt); const dif = Math.trunc(num(i.value)) - stockDe(p); if (dif) { ajustarStock(p, 'ajuste', dif, mot); n++; } }); save(); toast(n ? `${plural(n, 'ajuste')} registrados` : 'Sin diferencias'); renderProductos(); } catch (e) { toast(e.message, true); }
  };
}
function prodKits(box) {
  const own = esDueno();
  box.innerHTML = `<p class="muted" style="font-size:.84rem;margin:0 0 12px">Kits sugeridos al vender un equipo (por ejemplo Protección, Carga, Completo). Al agregarlos a un pedido cada artículo usa su “precio dentro de kit” y cuenta como venta cruzada.</p>
   ${db.kits.length ? `<div class="tbl-wrap"><table class="t"><thead><tr><th>Kit</th><th>Incluye</th><th class="n">Precio kit</th><th class="n">Precio suelto</th><th></th></tr></thead><tbody>${db.kits.map(k => { const ps = k.productos.map(prodById).filter(Boolean); return `<tr><td><b>${esc(k.nombre)}</b></td><td class="sub">${ps.map(p => esc(nombreProd(p))).join(' + ')}</td><td class="n">${money(sum(ps, p => Number(p.precioKit) > 0 ? p.precioKit : p.precio))}</td><td class="n muted">${money(sum(ps, p => p.precio))}</td><td class="right">${own ? `<button class="btn ghost sm" data-kit="${k.id}">${ic('edit')}</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">Sin kits definidos.</div>'}
   ${own ? `<div class="toolbar" style="margin-top:12px"><span class="sp"></span><button class="btn sm" id="kitNuevo">${ic('plus')} Nuevo kit</button></div>` : ''}`;
  const nk = $('#kitNuevo', box); if (nk) nk.onclick = () => editarKit();
  $$('[data-kit]', box).forEach(b => b.onclick = () => editarKit(b.dataset.kit));
}
function editarKit(id) {
  const k = id ? clone(db.kits.find(x => x.id === id)) : { id: uid(), nombre: '', productos: [] };
  const accs = db.productos.filter(p => !esSerial(p) && p.estado !== 'descontinuado');
  const d = modal({ title: id ? 'Editar kit' : 'Nuevo kit', cls: 'narrow', body: `<div class="row"><div><label class="f">Nombre</label><input type="text" id="kNom" value="${esc(k.nombre)}" placeholder="Protección"></div></div><label class="f">Productos</label><div style="max-height:300px;overflow:auto;border:1px solid var(--line);padding:8px">${accs.map(p => `<label class="chk" style="display:flex;padding:3px 0"><input type="checkbox" value="${p.id}" ${k.productos.includes(p.id) ? 'checked' : ''}> ${esc(nombreProd(p))} <span class="muted">· ${money(Number(p.precioKit) > 0 ? p.precioKit : p.precio)}</span></label>`).join('') || '<span class="muted">Primero crea accesorios.</span>'}</div>`, foot: `${id ? '<button class="btn ghost sm" id="kDel">Eliminar</button>' : ''}<span class="sp"></span><button class="btn sec" data-c>Cancelar</button><button class="btn" id="kSave">Guardar</button>` });
  $('[data-c]', d).onclick = () => d.close();
  const del = $('#kDel', d); if (del) del.onclick = () => { db.kits = db.kits.filter(x => x.id !== id); log('kit', id, 'Kit eliminado', k.nombre); save(); d.close(); render(); };
  $('#kSave', d).onclick = () => { if (!esDueno()) return; k.nombre = $('#kNom', d).value.trim(); k.productos = $$('input[type=checkbox]:checked', d).map(x => x.value); if (!k.nombre || !k.productos.length) { toast('Pon nombre y al menos un producto.', true); return; } const i = db.kits.findIndex(x => x.id === k.id); if (i >= 0) db.kits[i] = k; else db.kits.push(k); log('kit', k.id, id ? 'Kit editado' : 'Kit creado', k.nombre); save(); d.close(); render(); };
}

/* ==========================================================================
   Clientes
   ========================================================================== */
function infoCliente(c) {
  const al = filtroAlcance();
  const ps = pedidosDeCliente(c).filter(o => al(o)).filter(o => CONF.has(o.estado)).sort((a, b) => fechaVenta(a).localeCompare(fechaVenta(b)));
  const iphone = ps.some(o => o.items.some(esAnclaItem));
  return { n: ps.length, total: r2(sum(ps, total)), primera: ps[0] ? fechaVenta(ps[0]) : null, ultima: ps.length ? fechaVenta(ps[ps.length - 1]) : null, canal: ps[0] ? ps[0].canal : '', iphone, dormido: ps.length && minsSince(fechaVenta(ps[ps.length - 1])) / 1440 > (cfg().dormidoDias || 90), ps };
}
function renderClientes() {
  const el = $('#v-clientes');
  ui.cliSeg = ui.cliSeg || '';
  const q = norm(ui.cliQ);
  const al = filtroLista(), own = esDueno();
  const visible = c => own || pedidosDeCliente(c).some(al);
  let arr = db.clientes.filter(visible).filter(c => !c.es_prueba || ui.cliPr).map(c => ({ c, i: infoCliente(c) }));
  if (q) arr = arr.filter(x => norm([x.c.nombre, x.c.telefono, x.c.modeloIphone].join(' ')).includes(q) || telKey(x.c.telefono).includes(q.replace(/\D/g, '') || '¬'));
  if (ui.cliSeg === 'recurrentes') arr = arr.filter(x => x.i.n >= 2);
  if (ui.cliSeg === 'dormidos') arr = arr.filter(x => x.i.dormido);
  if (ui.cliSeg === 'iphone') arr = arr.filter(x => x.i.iphone);
  if (ui.cliSeg === 'mensajes') arr = arr.filter(x => x.c.aceptaMensajes === true);
  arr.sort((a, b) => (b.i.ultima || '').localeCompare(a.i.ultima || ''));
  const todos = db.clientes.filter(real).filter(visible).map(c => infoCliente(c));
  el.innerHTML = `<div class="card"><h2>Clientes <small>${own ? '' : 'mis clientes · '}${plural(todos.length, 'cliente')} · ${todos.filter(x => x.n >= 2).length} recurrentes · ${todos.filter(x => x.dormido).length} dormidos (+${cfg().dormidoDias} d)</small></h2>
   <div class="toolbar"><input type="search" id="clQ" placeholder="Nombre, teléfono, modelo de iPhone…" value="${esc(ui.cliQ)}"><select id="clSeg"><option value="">Todos</option><option value="recurrentes" ${ui.cliSeg === 'recurrentes' ? 'selected' : ''}>Recurrentes (2+ compras)</option><option value="dormidos" ${ui.cliSeg === 'dormidos' ? 'selected' : ''}>Dormidos</option><option value="iphone" ${ui.cliSeg === 'iphone' ? 'selected' : ''}>Compraron equipo aquí</option><option value="mensajes" ${ui.cliSeg === 'mensajes' ? 'selected' : ''}>Aceptan mensajes</option></select><label class="chk"><input type="checkbox" id="clPr" ${ui.cliPr ? 'checked' : ''}> Incluir prueba</label><span class="sp"></span>${own ? `<button class="btn sec sm" id="clCsv">${ic('download')} CSV</button>` : ''}</div>
   ${arr.length ? `<div class="tbl-wrap"><table class="t" id="tblCli"><thead><tr><th>Cliente</th><th>Modelo de iPhone</th><th>Compró equipo aquí</th><th>Canal 1ª compra</th><th>Primera</th><th>Última</th><th class="n">Pedidos</th><th class="n">Total gastado</th><th>Mensajes</th></tr></thead><tbody>${arr.slice(0, 500).map(({ c, i }) => `<tr class="click" data-cli="${c.id}"><td><b>${esc(c.nombre)}</b>${c.es_prueba ? ' <span class="tag bad">Prueba</span>' : ''}<div class="sub num">${esc(c.telefono || 'sin teléfono')}</div></td><td class="sub">${esc(c.modeloIphone || '—')}</td><td>${i.iphone ? '<span class="tag ok">Sí</span>' : '<span class="muted">No</span>'}</td><td class="sub">${i.canal ? esc(canalName(i.canal)) : '—'}</td><td class="sub nowrap">${i.primera ? fmtFecha(i.primera, false) : '—'}</td><td class="sub nowrap">${i.ultima ? fmtFecha(i.ultima, false) : '—'}${i.dormido ? ' <span class="tag warn">Dormido</span>' : ''}</td><td class="n">${i.n}</td><td class="n">${money0(i.total)}</td><td>${c.aceptaMensajes === true ? '<span class="tag ok">Sí</span>' : c.aceptaMensajes === false ? '<span class="tag">No</span>' : '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><b>${db.clientes.length ? 'Sin resultados' : 'Aún no hay clientes'}</b>Se crean solos al registrar pedidos (el teléfono es único).</div>`}</div>`;
  $('#clQ', el).oninput = e => { ui.cliQ = e.target.value; const pos = e.target.selectionStart; renderClientes(); const n = $('#clQ'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#clSeg', el).onchange = e => { ui.cliSeg = e.target.value; renderClientes(); };
  $('#clPr', el).onchange = e => { ui.cliPr = e.target.checked; renderClientes(); };
  const cv = $('#clCsv', el); if (cv) cv.onclick = () => exportCSV('clientes', arr.map(x => x.c));
  $$('tr[data-cli]', el).forEach(r => r.onclick = () => editarCliente(r.dataset.cli));
}
function editarCliente(id) {
  const c = db.clientes.find(x => x.id === id); if (!c) return;
  if (!esDueno() && !pedidosDeCliente(c).some(filtroLista())) { toast('Este cliente es de otro asesor.', true); return; }
  const i = infoCliente(c), al = filtroLista(), mios = pedidosDeCliente(c).filter(al);
  const d = modal({ title: esc(c.nombre), cls: '', body: `<div class="row r2"><div><label class="f">Nombre</label><input type="text" id="ceNom" value="${esc(c.nombre)}"></div><div><label class="f">Teléfono</label><input type="tel" id="ceTel" value="${esc(c.telefono)}"></div></div>
   <div class="row r2"><div><label class="f">Modelo de iPhone</label><input type="text" id="ceMod" value="${esc(c.modeloIphone)}" placeholder="iPhone 15 Pro"></div><div><label class="f">Acepta mensajes</label><select id="ceAcp"><option value="" ${c.aceptaMensajes === null || c.aceptaMensajes === undefined ? 'selected' : ''}>Sin preguntar</option><option value="si" ${c.aceptaMensajes === true ? 'selected' : ''}>Sí</option><option value="no" ${c.aceptaMensajes === false ? 'selected' : ''}>No</option></select></div></div>
   <div class="row"><div><label class="f">Notas</label><textarea id="ceNotas">${esc(c.notas)}</textarea></div></div>
   <div class="sec-t">Pedidos (${mios.length}) · total confirmado ${money0(i.total)}</div>
   <div class="olist">${mios.slice().reverse().map(ocardHTML).join('') || '<div class="empty">Sin pedidos</div>'}</div>`, foot: `<span class="sp"></span><button class="btn sec" data-c>Cancelar</button><button class="btn" id="ceSave">Guardar</button>` });
  $('[data-c]', d).onclick = () => d.close();
  $$('.ocard', d).forEach(x => x.onclick = () => { d.close(); abrirDetalle(x.dataset.ped); });
  $('#ceSave', d).onclick = () => {
    const tel = $('#ceTel', d).value.trim();
    if (telKey(tel) && db.clientes.some(x => x.id !== c.id && telKey(x.telefono) === telKey(tel))) { toast('Ese teléfono ya pertenece a otro cliente.', true); return; }
    c.nombre = $('#ceNom', d).value.trim() || c.nombre; c.telefono = tel; c.modeloIphone = $('#ceMod', d).value.trim(); c.notas = $('#ceNotas', d).value.trim();
    const a = $('#ceAcp', d).value; c.aceptaMensajes = a === 'si' ? true : a === 'no' ? false : null;
    log('cliente', c.id, 'Cliente editado', `${c.nombre} ${c.telefono}`); save(); d.close(); render(); toast('Cliente guardado');
  };
}

/* ==========================================================================
   Finanzas (solo dueño)
   ========================================================================== */
function renderFinanzas() {
  const el = $('#v-finanzas');
  if (!esDueno()) { el.innerHTML = `<div class="card"><span class="lock">${ic('lock')} Solo el dueño ve finanzas.</span></div>`; return; }
  ui.finMes = ui.finMes || todayKey().slice(0, 7);
  const subs = [['resumen', 'Resultado del mes'], ['gastos', 'Gastos'], ['corte', 'Corte de caja']];
  el.innerHTML = `<div class="card"><h2>Finanzas <small>solo dueño</small></h2><div class="subtabs" id="finSubs">${subs.map(([k, n]) => `<button data-s="${k}" class="${ui.finSub === k ? 'on' : ''}">${n}</button>`).join('')}</div><div id="finBody"></div></div>`;
  $$('#finSubs button', el).forEach(b => b.onclick = () => { ui.finSub = b.dataset.s; renderFinanzas(); });
  ({ resumen: finResumen, gastos: finGastos, corte: finCorte })[ui.finSub]($('#finBody', el));
}
function resultadoMes(mes) {
  const a = mes + '-01', fin = addDays(mes + '-01', daysInMonth(a) - 1), t = todayKey();
  const b = fin > t && mes === t.slice(0, 7) ? t : fin;
  const k = kpis(a, b);
  const gs = gastosEn(a, fin);
  const fijosMes = r2(sum(gs.filter(g => g.fijo === 'fijo'), g => g.monto)), vari = r2(sum(gs.filter(g => g.fijo !== 'fijo' && g.fecha <= b), g => g.monto));
  /* mes en curso: los fijos se prorratean a los días transcurridos (no se resta el mes completo a una venta parcial) */
  const pr = prorrateoFijos(a, b), parcial = b < fin;
  const fijos = parcial ? pr.monto : fijosMes;
  const otros = r2(k.otros || 0);
  const neta = r2(k.utilidad + otros - fijos);
  const pe = k.margen > 0 ? fijos / k.margen : null, peMes = k.margen > 0 ? fijosMes / k.margen : null;
  return { a, b, fin, k, gs, fijos, fijosMes, parcial, fijosTxt: parcial ? `${pr.texto}` : `mes completo ${money0(fijosMes)}`, otros, vari, neta, despues: r2(neta - vari), pe, peMes };
}
function finResumen(box) {
  const R = resultadoMes(ui.finMes);
  const meta = Number(cfg().metaMensual) || 0, metaC = Number(cfg().metaCobrado) || 0;
  const porCat = {}; R.gs.forEach(g => porCat[g.categoria] = (porCat[g.categoria] || 0) + g.monto);
  /* semanas (lunes a domingo) */
  const semanas = []; let s = R.a; s = addDays(s, -((dow(s) + 6) % 7));
  while (s <= R.fin) { const e = addDays(s, 6); const a = s < R.a ? R.a : s, b = e > R.fin ? R.fin : e; if (a <= todayKey()) { const k = kpis(a, b > todayKey() ? todayKey() : b); const fij = fijosProrrateados(a, b > todayKey() ? todayKey() : b); const vari = sum(gastosEn(a, b).filter(g => g.fijo !== 'fijo'), g => g.monto); semanas.push({ a, b, k, fij, vari, res: k.utilidad + (k.otros || 0) - fij - vari }); } s = addDays(s, 7); }
  const asesores = db.usuarios.filter(u => u.comisionPct !== null && u.comisionPct !== undefined && u.comisionPct !== '').map(u => ({ u, c: comisionAsesor(u.id, R.a, R.b) }));
  box.innerHTML = `<div class="toolbar"><label class="f" style="margin:0">Mes</label><input type="month" id="fnMes" value="${ui.finMes}" style="width:auto"><span class="sp"></span><button class="btn sec sm" id="fnCsv">${ic('download')} CSV de pagos del mes</button></div>
   <div class="kpis" style="grid-template-columns:repeat(4,1fr)" id="finKpis">
     ${kpiCard('Vendido', money0(R.k.vendido), `${plural(R.k.pedidos, 'pedido')} confirmados`, goalHTML(R.k.vendido, meta, money0), 'f-vendido')}
     ${kpiCard('Cobrado · caja', money0(R.k.cobrado), `dinero que entró · ${metaC ? 'meta propia de cobranza' : 'sin meta de cobranza'}`, goalHTML(R.k.cobrado, metaC, money0), 'f-cobrado')}
     ${kpiCard('Utilidad bruta', money0(R.k.utilidad), `margen ${pct(R.k.margen)} sobre lo vendido`, '', 'f-bruta')}
     ${kpiCard('Utilidad neta', `<span class="${R.neta < 0 ? 'bad' : ''}" id="utilNeta">${money0(R.neta)}</span>`, `bruta${R.otros ? ' + otros ingresos' : ''} − fijos <span id="fijTxt">${R.parcial ? 'prorrateados: ' + esc(R.fijosTxt) : money0(R.fijos)}</span>`, '', 'f-neta')}
   </div>
   <div class="grid2"><div>
     <div class="sec-t">Estado de resultados</div>
     <table class="t" id="tblEdoRes"><tbody>
      <tr><td>Vendido (pedidos confirmados)</td><td class="n">${money(R.k.vendido)}</td></tr>
      <tr><td class="muted">− Costo congelado de lo vendido</td><td class="n muted">−${money(R.k.costo)}</td></tr>
      <tr><td class="muted">− Comisiones de pago</td><td class="n muted">−${money(R.k.comisionesVendido)}</td></tr>
      <tr><td class="muted">− Costo real de envíos <span class="muted">(el envío cobrado ya está en Vendido · absorbido neto ${money0(R.k.envioReal - R.k.envioCobrado)})</span></td><td class="n muted">−${money(R.k.envioReal)}</td></tr>
      <tr><td><b>Utilidad bruta</b> <span class="muted">· margen ${pct(R.k.margen)}</span></td><td class="n"><b id="edoUB">${money(R.k.utilidad)}</b></td></tr>
      ${R.otros ? `<tr><td>+ Otros ingresos: anticipos retenidos <span class="muted">(${plural(R.k.retenciones.length, 'pedido')} cancelado${R.k.retenciones.length === 1 ? '' : 's'}; no es venta)</span></td><td class="n" id="edoOtros">${money(R.otros)}</td></tr>` : ''}
      <tr><td class="muted">− Gastos fijos (renta, sueldos, plataformas…)${R.parcial ? ` · <b>prorrateados ${esc(R.fijosTxt)}</b> de ${money0(R.fijosMes)} del mes` : ''}</td><td class="n muted">−${money(R.fijos)}</td></tr>
      <tr><td><b>Utilidad neta</b></td><td class="n"><b class="${R.neta < 0 ? 'bad' : 'ok'}">${money(R.neta)}</b></td></tr>
      <tr><td class="muted">− Gastos variables (publicidad, envíos, otros)</td><td class="n muted">−${money(R.vari)}</td></tr>
      <tr><td>Resultado después de todos los gastos</td><td class="n"><b class="${R.despues < 0 ? 'bad' : ''}">${money(R.despues)}</b></td></tr>
      <tr class="cash-row"><td>Cobrado (caja, aparte) <span class="muted">· incluye anticipos y saldos de ventas de otros meses</span></td><td class="n" id="edoCobrado">${money(R.k.cobrado)}</td></tr>
     </tbody></table>
     <div class="sec-t">Semana por semana · ¿gané dinero?</div>
     <table class="t" id="tblSemanas"><thead><tr><th>Semana</th><th class="n">Vendido</th><th class="n">Cobrado</th><th class="n">Ut. bruta</th><th class="n">Gastos</th><th class="n">Resultado</th></tr></thead><tbody>${semanas.map(w => `<tr><td class="nowrap">${fmtDia(w.a, { day: 'numeric', month: 'short' })} – ${fmtDia(w.b, { day: 'numeric', month: 'short' })}</td><td class="n">${money0(w.k.vendido)}</td><td class="n">${money0(w.k.cobrado)}</td><td class="n">${money0(w.k.utilidad)}</td><td class="n">${money0(w.fij + w.vari)}</td><td class="n"><b class="${w.res < 0 ? 'bad' : 'ok'}">${w.res < 0 ? 'No ' : 'Sí '}${money0(w.res)}</b></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Sin datos</td></tr>'}</tbody></table>
     <div class="hint">Gastos fijos prorrateados por día; variables en su fecha real.</div>
   </div><div>
     <div class="money-box" id="puntoEq"><div class="sec-t" style="margin-top:0">Punto de equilibrio</div>
       <div style="font-family:var(--serif);font-size:1.7rem" id="peVal">${R.pe === null ? '—' : money0(R.pe)}</div>
       <div class="muted" style="font-size:.76rem">= gastos fijos ${R.parcial ? 'prorrateados (' + esc(R.fijosTxt) + ')' : money0(R.fijos)} ÷ margen bruto ${pct(R.k.margen)} (misma utilidad bruta que arriba).${R.parcial && R.peMes ? ` Para el mes completo: <b id="peMes">${money0(R.peMes)}</b>.` : ''} ${R.pe === null ? (R.fijos ? 'Sin margen positivo este mes.' : 'Registra tus gastos fijos para calcularlo.') : `Vendes ${money0(R.k.vendido)}: ${R.k.vendido >= R.pe ? '<b class="ok">ya lo cubriste</b>' : '<b class="bad">faltan ' + money0(R.pe - R.k.vendido) + '</b>'}.`}</div>
       ${R.pe ? `<div class="goal" style="height:6px;margin-top:10px"><span class="${R.k.vendido >= R.pe ? 'done' : ''}" style="width:${Math.min(100, (R.k.vendido / R.pe) * 100)}%"></span></div>` : ''}
     </div>
     <div class="sec-t">Gastos por categoría</div>
     ${Object.keys(porCat).length ? Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="chan-row"><span>${esc(c)}</span><span class="b"><span style="width:${(v / Math.max(...Object.values(porCat))) * 100}%"></span></span><span class="num">${money0(v)}</span></div>`).join('') : '<div class="muted" style="font-size:.8rem">Sin gastos registrados en el mes.</div>'}
     <div class="sec-t">Otros</div>
     <dl class="kv"><dt>Por cobrar</dt><dd>${money0(sum(porCobrar(), x => x.saldo))}</dd><dt>Inventario a costo</dt><dd>${money0(valorInventario())}</dd><dt>Tasa de adjunto</dt><dd>${pct(R.k.adjunto, 0)} (${R.k.adjuntos}/${R.k.ancla})</dd><dt>Ticket promedio</dt><dd>${R.k.ticket === null ? '—' : money0(R.k.ticket)}</dd>
     ${asesores.map(x => `<dt>Comisión ${esc(x.u.nombre)}</dt><dd>${x.c === null ? '—' : money0(x.c)} <span class="muted">(${x.u.comisionPct} % sobre ${cfg().comisionBase === 'utilidad' ? 'utilidad' : 'venta'})</span></dd>`).join('')}</dl>
   </div></div>`;
  $('#fnMes', box).onchange = e => { ui.finMes = e.target.value || todayKey().slice(0, 7); renderFinanzas(); };
  $('#fnCsv', box).onclick = () => exportCSV('pagos', db.pagos.filter(p => p.fecha && dayKey(p.fecha).slice(0, 7) === ui.finMes));
}
const FIJAS = ['Renta', 'Sueldos', 'Plataformas'];
function finGastos(box) {
  const arr = db.gastos.filter(g => g.fecha.slice(0, 7) === ui.finMes).sort((a, b) => b.fecha.localeCompare(a.fecha));
  box.innerHTML = `<div class="money-box" style="margin-bottom:14px"><div class="row r5" style="margin:0" id="gForm">
     <div><label class="f">Fecha</label><input type="date" id="gFecha" value="${todayKey()}"></div>
     <div><label class="f">Categoría</label><select id="gCat">${cfg().categoriasGasto.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
     <div><label class="f">Monto</label><input type="number" min="0" step="0.01" id="gMonto"></div>
     <div><label class="f">Fijo o variable</label><select id="gFijo"><option value="fijo">Fijo</option><option value="variable">Variable</option></select></div>
     </div><div style="margin-top:10px"><label class="f">Método</label>${pickHTML('gMet', metodoOpts(m => !m.msi), (cfg().metodosPago.find(m => m.id === 'efectivo') || cfg().metodosPago.find(m => !m.msi) || {}).id, { label: 'Método del gasto' })}</div><div class="row" style="grid-template-columns:1fr auto;margin:10px 0 0;align-items:end"><div><label class="f">Nota</label><input type="text" id="gNota" placeholder="Renta de octubre, campaña Meta…"></div><button class="btn" id="gAdd">${ic('plus')} Registrar gasto</button></div></div>
   <div class="toolbar"><label class="f" style="margin:0">Mes</label><input type="month" id="gMes" value="${ui.finMes}" style="width:auto"><span class="sp"></span><span class="muted" style="font-size:.78rem">Fijos <b>${money0(sum(arr.filter(g => g.fijo === 'fijo'), g => g.monto))}</b> · Variables <b>${money0(sum(arr.filter(g => g.fijo !== 'fijo'), g => g.monto))}</b></span><button class="btn sec sm" id="gCsv">${ic('download')} CSV</button></div>
   ${arr.length ? `<div class="tbl-wrap"><table class="t" id="tblGastos"><thead><tr><th>Fecha</th><th>Categoría</th><th>Tipo</th><th>Método</th><th>Nota</th><th class="n">Monto</th><th></th></tr></thead><tbody>${arr.map(g => `<tr><td class="nowrap">${fmtDia(g.fecha)}</td><td>${esc(g.categoria)}</td><td><span class="tag ${g.fijo === 'fijo' ? 'dark' : ''}">${g.fijo}</span></td><td class="sub">${esc(metodoById(g.metodo).nombre)}</td><td class="sub">${esc(g.nota)}</td><td class="n"><b>${money(g.monto, 1)}</b></td><td><button class="btn ghost sm" data-delg="${g.id}">${ic('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Sin gastos en este mes.</div>'}`;
  pickInit(box);
  const cat = $('#gCat', box), fj = $('#gFijo', box);
  const sync = () => fj.value = FIJAS.includes(cat.value) ? 'fijo' : 'variable'; cat.onchange = sync; sync();
  $('#gMes', box).onchange = e => { ui.finMes = e.target.value || todayKey().slice(0, 7); renderFinanzas(); };
  $('#gCsv', box).onclick = () => exportCSV('gastos', arr);
  $('#gAdd', box).onclick = () => {
    const m = r2(num($('#gMonto', box).value));
    if (!(m > 0)) { $('#gMonto', box).classList.add('err'); toast('Captura el monto del gasto.', true); return; }
    if (!$('#gMet', box).value) { toast('Elige el método del gasto.', true); return; }
    const g = { id: uid(), fecha: $('#gFecha', box).value || todayKey(), categoria: cat.value, monto: m, fijo: fj.value, metodo: $('#gMet', box).value, nota: $('#gNota', box).value.trim(), usuario: usuario().id, creado: nowISO() };
    db.gastos.push(g); log('gasto', g.id, 'Gasto registrado', `${g.categoria} · ${money(m, 1)} · ${g.fijo}`, g.nota); save();
    ui.finMes = g.fecha.slice(0, 7); toast('Gasto registrado'); renderFinanzas();
  };
  $$('[data-delg]', box).forEach(b => b.onclick = async () => { const g = db.gastos.find(x => x.id === b.dataset.delg); const r = await confirmar(`¿Eliminar el gasto ${esc(g.categoria)} de ${money(g.monto, 1)}?`, { ok: 'Eliminar', danger: true, motivo: true }); if (!r) return; db.gastos = db.gastos.filter(x => x.id !== g.id); log('gasto', g.id, 'Gasto eliminado', `${g.categoria} · ${money(g.monto, 1)}`, r.motivo); save(); renderFinanzas(); });
}
function finCorte(box) {
  ui.corteDia = ui.corteDia || todayKey();
  const dia = ui.corteDia;
  const ps = db.pagos.filter(p => dayKey(p.fecha) === dia && real(p) && pedById(p.pedidoId) && real(pedById(p.pedidoId)));
  const gs = db.gastos.filter(g => g.fecha === dia);
  const prev = db.cortes.filter(c => c.fecha === dia).slice(-1)[0];
  const extraMet = [...new Set(ps.map(p => p.metodo).concat(gs.map(g => g.metodo)))].filter(id => id && !cfg().metodosPago.some(m => m.id === id)).map(id => ({ id, nombre: `${id} (método ya no está en la lista)` }));
  const rows = cfg().metodosPago.concat(extraMet).map(m => { const cob = r2(sum(ps.filter(p => p.metodo === m.id), p => p.monto)); const gas = r2(sum(gs.filter(g => g.metodo === m.id), g => g.monto)); return { m, cob, gas, esp: r2(cob - gas), n: ps.filter(p => p.metodo === m.id).length }; });
  box.innerHTML = `<div class="toolbar"><label class="f" style="margin:0">Día</label><input type="date" id="ccDia" value="${dia}" style="width:auto"><span class="sp"></span>${prev ? `<span class="tag ok">Corte guardado ${fmtHora(prev.creado)} por ${esc(userName(prev.usuario))}</span>` : '<span class="tag warn">Sin corte guardado</span>'}</div>
   <div class="tbl-wrap"><table class="t" id="tblCorte"><thead><tr><th>Método</th><th class="n">Cobros</th><th class="n">Cobrado</th><th class="n">Gastos pagados</th><th class="n">Esperado</th><th class="n" style="width:140px">Contado</th><th class="n">Diferencia</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(r.m.nombre)}</b></td><td class="n">${r.n}</td><td class="n">${money(r.cob, 1)}</td><td class="n">${r.gas ? '−' + money(r.gas, 1) : '—'}</td><td class="n"><b>${money(r.esp, 1)}</b></td><td class="n"><input type="number" step="0.01" data-cc="${r.m.id}" data-esp="${r.esp}" data-n="${r.n}" placeholder="${Math.abs(r.esp) > 0.009 || r.n ? 'obligatorio' : '0'}" value="${prev && prev.contado[r.m.id] !== undefined ? prev.contado[r.m.id] : ''}" style="min-height:30px;padding:3px 8px;text-align:right"></td><td class="n" data-ccd="${r.m.id}">—</td></tr>`).join('')}
   <tr><td><b>Total</b></td><td class="n">${ps.length}</td><td class="n"><b>${money(sum(rows, r => r.cob), 1)}</b></td><td class="n">${money(sum(rows, r => r.gas), 1)}</td><td class="n"><b>${money(sum(rows, r => r.esp), 1)}</b></td><td class="n" id="ccTotC">—</td><td class="n" id="ccTotD">—</td></tr></tbody></table></div>
   ${(() => { const cobDia = r2(sum(ps, p => p.monto)), totC = r2(sum(rows, r => r.cob)), ok = Math.abs(cobDia - totC) < 0.01; const msi = ps.filter(p => p.meses); const comD = r2(sum(ps, p => p.comision || 0)); return `<p class="hint ${ok ? '' : 'bad'}" id="ccConcilia" style="margin:8px 0 0">${ok ? ic('checkc', 'sm') : ic('alert', 'sm')} Cobrado del día en pedidos: <b>${money(cobDia, 1)}</b> · total del corte: <b>${money(totC, 1)}</b> — ${ok ? 'cuadra' : 'NO cuadra: revisa los métodos de pago'}${comD ? ` · comisiones del día ${money(comD, 1)}` : ''}${msi.length ? ` · ${plural(msi.length, 'cobro')} a meses (${msi.map(p => p.meses + 'm').join(', ')})` : ''}</p>`; })()}
   <div class="row" style="grid-template-columns:1fr auto;margin-top:12px;align-items:end"><div><label class="f">Nota del corte</label><input type="text" id="ccNota" value="${esc(prev ? prev.nota : '')}"></div><button class="btn" id="ccSave">${ic('check')} Guardar corte</button></div>
   <div class="sec-t">Cortes anteriores</div>
   ${db.cortes.length ? `<table class="t"><thead><tr><th>Día</th><th class="n">Esperado</th><th class="n">Contado</th><th class="n">Diferencia</th><th>Usuario</th><th>Nota</th></tr></thead><tbody>${db.cortes.slice(-15).reverse().map(c => `<tr><td>${fmtDia(c.fecha)}</td><td class="n">${money(c.esperadoTotal, 1)}</td><td class="n">${money(c.contadoTotal, 1)}</td><td class="n ${Math.abs(c.diferencia) > 0.009 ? 'bad' : 'ok'}">${money(c.diferencia, 1)}</td><td class="sub">${esc(userName(c.usuario))}</td><td class="sub">${esc(c.nota)}</td></tr>`).join('')}</tbody></table>` : '<div class="muted" style="font-size:.8rem">Aún no hay cortes.</div>'}`;
  const upd = () => { let tc = 0, td = 0, any = false; $$('[data-cc]', box).forEach(i => { const c = $(`[data-ccd="${i.dataset.cc}"]`, box); if (i.value === '') { c.textContent = '—'; c.className = 'n'; return; } any = true; const dif = r2(num(i.value) - num(i.dataset.esp)); tc += num(i.value); td += dif; c.textContent = money(dif, 1); c.className = 'n ' + (Math.abs(dif) > 0.009 ? 'bad' : 'ok'); }); $('#ccTotC', box).textContent = any ? money(tc, 1) : '—'; $('#ccTotD', box).textContent = any ? money(td, 1) : '—'; };
  $$('[data-cc]', box).forEach(i => i.oninput = upd); upd();
  $('#ccDia', box).onchange = e => { ui.corteDia = e.target.value || todayKey(); renderFinanzas(); };
  $('#ccSave', box).onclick = () => {
    const contado = {}, esperado = {}, faltan = [];
    $$('[data-cc]', box).forEach(i => { i.classList.remove('err'); esperado[i.dataset.cc] = num(i.dataset.esp); const activo = Math.abs(num(i.dataset.esp)) > 0.009 || +i.dataset.n > 0; if (i.value === '') { if (activo) { faltan.push(i); i.classList.add('err'); } contado[i.dataset.cc] = 0; } else contado[i.dataset.cc] = r2(num(i.value)); });
    if (faltan.length) { toast(`Captura lo contado en ${plural(faltan.length, 'método')} (vacío no es $0; si no hubo nada, escribe 0).`, true); faltan[0].focus(); return; }
    const c = { id: uid(), fecha: dia, esperado, contado, esperadoTotal: r2(sum(Object.values(esperado))), contadoTotal: r2(sum(Object.values(contado))), nota: $('#ccNota', box).value.trim(), usuario: usuario().id, creado: nowISO() };
    c.diferencia = r2(c.contadoTotal - c.esperadoTotal);
    db.cortes.push(c); log('corte', c.id, 'Corte de caja', `${dia} · esperado ${money(c.esperadoTotal, 1)} · contado ${money(c.contadoTotal, 1)} · diferencia ${money(c.diferencia, 1)}`, c.nota); save(); toast('Corte guardado'); renderFinanzas();
  };
}

/* ==========================================================================
   Tienda y respaldo: configuración, marca, usuarios, importaciones, respaldo
   ========================================================================== */
function renderAjustes() {
  const el = $('#v-ajustes'), own = esDueno();
  const subs = own ? [['config', 'Configuración'], ['marca', 'Marca y catálogo'], ['usuarios', 'Usuarios y roles'], ['importar', 'Importar pedido web'], ['respaldo', 'Respaldo y CSV'], ['bitacora', 'Bitácora']] : [['importar', 'Importar pedido web'], ['info', 'Datos de la tienda']];
  if (!subs.some(s => s[0] === ui.ajSub)) ui.ajSub = subs[0][0];
  el.innerHTML = `<div class="card"><h2>Tienda y respaldo <small>${own ? 'configuración del negocio' : 'vista de asesor'}</small></h2><div class="subtabs" id="ajSubs">${subs.map(([k, n]) => `<button data-s="${k}" class="${ui.ajSub === k ? 'on' : ''}">${n}</button>`).join('')}</div><div id="ajBody"></div></div>`;
  $$('#ajSubs button', el).forEach(b => b.onclick = () => { ui.ajSub = b.dataset.s; renderAjustes(); });
  ({ config: ajConfig, marca: ajMarca, usuarios: ajUsuarios, importar: ajImportar, respaldo: ajRespaldo, bitacora: ajBitacora, info: ajInfo })[ui.ajSub]($('#ajBody', el));
}
function ajInfo(box) { const c = cfg(); box.innerHTML = `<dl class="kv"><dt>Negocio</dt><dd>${esc(c.marca.nombre)}</dd><dt>WhatsApp</dt><dd>${esc(c.whatsapp || '—')}</dd><dt>Dirección</dt><dd>${esc(c.direccion || '—')}</dd><dt>Horario</dt><dd>${esc(horarioTexto() || '—')}</dd><dt>Hora de corte</dt><dd>${esc(c.horaCorte || '—')}</dd><dt>Zonas</dt><dd>${c.zonas.map(z => esc(z.nombre) + ' · ' + money(z.costo) + (z.corte ? ' · corte ' + esc(z.corte) : '')).join('<br>')}</dd><dt>Garantía</dt><dd>Equipos: ${c.garantiaEquiposDias ?? 'sin definir'} días · Accesorios: ${c.garantiaAccesoriosDias ?? 'sin definir'} días</dd></dl><p class="lock" style="margin-top:14px">${ic('lock')} Solo el dueño cambia la configuración.</p>`; }

/* ---------- editor genérico de listas ---------- */
function listEditor(box, items, fields, nuevoItem, opt = {}) {
  const cols = fields.map(f => f.w || '1fr').join(' ') + ' 34px';
  const draw = () => {
    box.innerHTML = `<div class="list-ed"><div style="grid-template-columns:${cols}" class="line-h" >${fields.map(f => `<span>${f.label}</span>`).join('')}<span></span></div>${items.map((it, i) => `<div style="grid-template-columns:${cols}" data-i="${i}">${fields.map(f => f.type === 'check' ? `<label class="chk"><input type="checkbox" data-k="${f.k}" ${it[f.k] ? 'checked' : ''}></label>` : f.type === 'select' ? `<select data-k="${f.k}">${f.opts.map(([v, n]) => `<option value="${v}" ${it[f.k] === v ? 'selected' : ''}>${n}</option>`).join('')}</select>` : `<input type="${f.type || 'text'}" data-k="${f.k}" value="${esc(it[f.k] ?? '')}" ${f.ph ? `placeholder="${f.ph}"` : ''} ${f.type === 'number' ? 'step="any"' : ''}>`).join('')}${opt.fijo && opt.fijo(it) ? `<span class="muted" title="${esc(opt.fijoTxt || 'En uso')}">${ic('lock')}</span>` : `<button class="btn ghost sm" data-rm="${i}" title="Quitar">${ic('x')}</button>`}</div>`).join('')}</div><button class="btn sec sm" data-add>${ic('plus')} Agregar</button>`;
    $$('[data-i]', box).forEach(row => $$('[data-k]', row).forEach(inp => inp.onchange = () => { const f = fields.find(x => x.k === inp.dataset.k); items[+row.dataset.i][f.k] = f.type === 'check' ? inp.checked : f.type === 'number' ? numOrNull(inp.value) : inp.value; }));
    $$('[data-rm]', box).forEach(b => b.onclick = () => { items.splice(+b.dataset.rm, 1); draw(); });
    $('[data-add]', box).onclick = () => { items.push(nuevoItem()); draw(); };
  };
  draw();
}
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || uid();

function ajConfig(box) {
  const c = clone(cfg());
  const v = (k, val, t = 'text', ph = '') => `<input type="${t}" id="cf_${k}" value="${esc(val ?? '')}" ${ph ? `placeholder="${esc(ph)}"` : ''} ${t === 'number' ? 'step="any"' : ''}>`;
  box.innerHTML = `<p class="muted" style="margin:0 0 14px;font-size:.84rem">Una sola tabla de configuración. Lo que dejes vacío se muestra como “por definir”; el panel no inventa valores.</p>
   <div class="sec-t">Contacto y operación</div>
   <div class="row r4"><div><label class="f">WhatsApp del negocio</label>${v('whatsapp', c.whatsapp, 'tel')}</div><div><label class="f">Horario (texto libre, opcional)</label>${v('horario', c.horario, 'text', 'si lo dejas vacío se arma con la tabla')}</div><div><label class="f">Hora de corte general</label>${v('horaCorte', c.horaCorte, 'time')}</div><div><label class="f">Código de país</label>${v('codigoPais', c.codigoPais)}</div></div>
   <div class="row r2"><div><label class="f">Dirección</label>${v('direccion', c.direccion)}</div><div><label class="f">Enlace para reseñas (Google)</label>${v('resenaUrl', c.resenaUrl, 'url')}</div></div>
   <div class="sec-t">Horario por día <span class="muted" style="letter-spacing:.06em;text-transform:none">las alertas de minutos (5 min, rescates) solo corren con la tienda abierta · vacío = cerrado</span></div>
   <div class="horario-g" id="horarioSemana">${[1, 2, 3, 4, 5, 6, 0].map(i => { const h = (c.horarioSemana || [])[i] || {}; return `<div><label class="f">${DIAS_SEM[i]}</label><div class="hs"><input type="time" id="hs${i}a" value="${esc(h.abre || '')}" aria-label="${DIAS_SEM[i]} abre"><span>–</span><input type="time" id="hs${i}c" value="${esc(h.cierra || '')}" aria-label="${DIAS_SEM[i]} cierra"></div></div>`; }).join('')}</div>
   <div class="sec-t">Metas y garantías</div>
   <div class="row r6"><div><label class="f">Meta mensual de venta</label>${v('metaMensual', c.metaMensual || '', 'number')}</div><div><label class="f">Meta mensual de cobranza</label>${v('metaCobrado', c.metaCobrado || '', 'number', 'aparte de la venta')}</div><div><label class="f">Meta utilidad / mes</label>${v('m_utilidad', c.metas.utilidad || '', 'number')}</div><div><label class="f">Meta margen %</label>${v('m_margen', c.metas.margen || '', 'number')}</div><div><label class="f">Meta ticket</label>${v('m_ticket', c.metas.ticket || '', 'number')}</div><div><label class="f">Meta pedidos / mes</label>${v('m_pedidos', c.metas.pedidos || '', 'number')}</div></div>
   <div class="row r4"><div><label class="f">Garantía equipos (días)</label>${v('garantiaEquiposDias', c.garantiaEquiposDias, 'number', 'por definir')}</div><div><label class="f">Garantía accesorios (días)</label>${v('garantiaAccesoriosDias', c.garantiaAccesoriosDias, 'number', 'por definir')}</div><div><label class="f">Días de seguridad (reorden)</label>${v('seguridadDias', c.seguridadDias, 'number')}</div><div><label class="f">Stock parado tras (días)</label>${v('paradoDias', c.paradoDias, 'number')}</div></div>
   <div class="row r4"><div><label class="f">Cliente dormido tras (días)</label>${v('dormidoDias', c.dormidoDias, 'number')}</div><div><label class="f">Comisión de asesor sobre</label><select id="cf_comisionBase"><option value="venta" ${c.comisionBase !== 'utilidad' ? 'selected' : ''}>Venta</option><option value="utilidad" ${c.comisionBase === 'utilidad' ? 'selected' : ''}>Utilidad</option></select></div><div><label class="f">Prefijo de folio</label>${v('prefijoFolio', c.prefijoFolio)}</div><div><label class="f">Siguiente folio</label><input type="text" disabled value="${esc(c.prefijoFolio + String((db.folio || 0) + 1).padStart(c.digitosFolio || 4, '0'))}"></div></div>
   <div class="sec-t">Alertas por estado (minutos)</div>
   <div class="row r5"><div><label class="f">Enviado sin confirmar</label>${v('sla_enviado', c.sla.enviado, 'number')}</div><div><label class="f">Confirmado → cobrar</label>${v('sla_confirmado', c.sla.confirmado, 'number')}</div><div><label class="f">Cobrado → preparar</label>${v('sla_cobrado', c.sla.cobrado, 'number')}</div><div><label class="f">Preparando</label>${v('sla_preparando', c.sla.preparando, 'number')}</div><div><label class="f">Listo sin recoger (días)</label>${v('sla_listoDias', c.sla.listoDias, 'number')}</div></div>
   <div class="row r3"><div><label class="f">Rescate 1 tras (min en horario, ya contestado)</label>${v('sla_rescate1', c.sla.rescate1, 'number')}</div><div><label class="f">Rescate 2 tras (min desde que entró)</label>${v('sla_rescate2', c.sla.rescate2, 'number')}</div><div><label class="f">Bloqueo por inactividad (min, 0 = nunca)</label>${v('autoBloqueo', c.autoBloqueoMin ?? 10, 'number')}</div></div>
   <p class="hint" id="hintRescate" style="margin:6px 0 0">Según el plan: seguimiento a los 30 min, segundo y último a las 24 h; <b>al enviar el rescate 2</b> el pedido queda listo para marcarse Perdido con el motivo “${esc(MOTIVO_RESCATE)}”.</p>
   <div class="cfg-sec"><div class="sec-t">Zonas de entrega</div><div id="edZonas"></div></div>
   <div class="cfg-sec"><div class="sec-t">Métodos de pago y comisión (vacío = se captura en cada pago)</div><div id="edMet"></div></div>
   <div class="cfg-sec"><div class="sec-t">Canales</div><div id="edCan"></div></div>
   <div class="cfg-sec"><div class="sec-t">Listas</div><div class="row r3"><div><label class="f">Motivos de pérdida / cancelación <span class="muted">(lista fija; los usados no se renombran ni borran)</span></label><div id="edMotivos"></div><p class="hint" id="motRescateNota" style="margin:6px 0 0">${ic('lock', 'sm')} Excepción: “${esc(MOTIVO_RESCATE)}” no está en esta lista; solo aparece al marcar Perdido después del rescate 2.</p></div><div><label class="f">Categorías de gasto</label><textarea id="cf_gastos">${esc(c.categoriasGasto.join('\n'))}</textarea></div><div><label class="f">Condiciones de equipo</label><textarea id="cf_cond">${esc(c.condiciones.join('\n'))}</textarea></div></div></div>
   <div class="cfg-sec"><div class="sec-t">Mensajes de WhatsApp <span class="muted" style="letter-spacing:.06em;text-transform:none">variables: {cliente} {folio} {negocio} {total} {saldo} {articulos} {direccion} {horario} {resena}</span></div><div class="row r2">${Object.entries(c.plantillas).map(([k, t]) => `<div><label class="f">${({ confirmar: 'Confirmar', cobro: 'Recordar saldo', camino: 'En camino', listo: 'Listo para recoger', resena: 'Pedir reseña', seguimiento: 'Seguimiento', rescate1: 'Rescate 1', rescate2: 'Rescate 2 (último aviso)' })[k] || k}</label><textarea data-tpl="${k}" rows="4">${esc(t)}</textarea></div>`).join('')}</div></div>
   <div class="cfg-sec"><label class="chk"><input type="checkbox" id="cf_modoPrueba" ${db.modoPrueba ? 'checked' : ''}> Modo prueba: los pedidos nuevos se marcan <b>es_prueba</b> y no cuentan en reportes</label></div>
   <div class="toolbar" style="margin-top:16px"><span class="sp"></span><button class="btn" id="cfSave">${ic('save')} Guardar configuración</button></div>`;
  c.zonas.forEach(z => { if (z.corte === undefined) z.corte = ''; });
  listEditor($('#edZonas', box), c.zonas, [{ k: 'nombre', label: 'Zona', w: '2fr' }, { k: 'costo', label: 'Cobro al cliente', type: 'number' }, { k: 'costoReal', label: 'Costo real', type: 'number' }, { k: 'corte', label: 'Corte mismo día', type: 'time' }], () => ({ id: uid(), nombre: '', costo: null, costoReal: null, corte: '' }));
  /* motivos: lista fija. Se pueden agregar; los base y los que ya usa algún pedido quedan bloqueados (ni renombrar ni borrar) */
  const usados = new Set(db.pedidos.map(o => o.motivoPerdida).filter(Boolean)), base = new Set(DEF.config.motivosPerdida);
  const mots = c.motivosPerdida.map(n => ({ n, fijo: usados.has(n) || base.has(n), nuevo: false }));
  const drawMot = () => {
    const b = $('#edMotivos', box);
    b.innerHTML = `<div class="mot-list">${mots.map((m, i) => `<div class="mot" data-mi="${i}">${m.nuevo ? `<input type="text" data-mn="${i}" value="${esc(m.n)}" placeholder="Nuevo motivo">` : `<span>${esc(m.n)}</span>`}${m.fijo ? `<span class="muted" title="${usados.has(m.n) ? 'En uso en pedidos' : 'Motivo base'}">${ic('lock')}</span>` : `<button class="btn ghost sm" data-mrm="${i}" title="Quitar">${ic('x')}</button>`}</div>`).join('')}</div><button class="btn sec sm" id="motAdd">${ic('plus')} Agregar motivo</button>`;
    $$('[data-mn]', b).forEach(x => x.oninput = () => { mots[+x.dataset.mn].n = x.value; });
    $$('[data-mrm]', b).forEach(x => x.onclick = () => { mots.splice(+x.dataset.mrm, 1); drawMot(); });
    $('#motAdd', b).onclick = () => { mots.push({ n: '', fijo: false, nuevo: true }); drawMot(); $$('[data-mn]', b).pop().focus(); };
  };
  drawMot();
  { const faltan = c.metodosPago.filter(m => m.msi).map(m => ({ m, f: mesesOpciones(m).filter(n => pctMeses(m, n) === null) })).filter(x => x.f.length); const sinT = db.pagos.filter(p => p.sinTasa && real(p)).length;
    if (faltan.length || sinT) $('#edMet', box).insertAdjacentHTML('beforebegin', `<div class="pin-aviso" id="avisoTasasMsi">${ic('alert')} <span>${faltan.map(x => `<b>${esc(x.m.nombre)}</b>: falta la tasa de comisión para ${x.f.join(', ')} meses (escríbela en “% por meses”, formato <code>3:tasa, 6:tasa, 9:tasa, 12:tasa</code> con las tasas reales de tu contrato de Mercado Pago Point).`).join(' ')}${sinT ? ` ${plural(sinT, 'pago a meses registrado', 'pagos a meses registrados')} sin tasa configurada (comisión capturada a mano).` : ''}</span></div>`); }
  listEditor($('#edMet', box), c.metodosPago, [{ k: 'nombre', label: 'Método', w: '2fr' }, { k: 'comisionPct', label: 'Comisión %', type: 'number', ph: 'por definir' }, { k: 'comisionFija', label: 'Fija por cobro', type: 'number', ph: '0' }, { k: 'msi', label: 'Meses s/int.', type: 'check', w: '70px' }, { k: 'meses', label: 'Meses (lista)', ph: '3,6,9,12' }, { k: 'comisionMeses', label: '% por meses', ph: '3:tasa, 6:tasa…' }], () => ({ id: uid(), nombre: '', comisionPct: null, comisionFija: null }));
  listEditor($('#edCan', box), c.canales, [{ k: 'nombre', label: 'Canal' }], () => ({ id: uid(), nombre: '' }));
  $('#cfSave', box).onclick = () => {
    if (!esDueno()) return;
    const g = k => $('#cf_' + k, box).value.trim();
    const ab = num(g('autoBloqueo')); if (ab < 0 || ab > 240) { toast('Bloqueo por inactividad: de 0 a 240 min.', true); return; }
    ['whatsapp', 'horario', 'horaCorte', 'codigoPais', 'direccion', 'resenaUrl', 'prefijoFolio', 'comisionBase'].forEach(k => c[k] = g(k));
    c.metaMensual = num(g('metaMensual')); c.metaCobrado = num(g('metaCobrado')); c.metas = { utilidad: num(g('m_utilidad')), margen: num(g('m_margen')), ticket: num(g('m_ticket')), pedidos: num(g('m_pedidos')) };
    c.garantiaEquiposDias = numOrNull(g('garantiaEquiposDias')); c.garantiaAccesoriosDias = numOrNull(g('garantiaAccesoriosDias'));
    ['seguridadDias', 'paradoDias', 'dormidoDias'].forEach(k => c[k] = num(g(k)));
    c.sla = { ...c.sla, enviado: num(g('sla_enviado')), confirmado: num(g('sla_confirmado')), cobrado: num(g('sla_cobrado')), preparando: num(g('sla_preparando')), listoDias: num(g('sla_listoDias')), rescate1: num(g('sla_rescate1')), rescate2: num(g('sla_rescate2')) };
    delete c.sla.rescatePerdido; c.autoBloqueoMin = ab;
    const hs = [0, 1, 2, 3, 4, 5, 6].map(i => ({ abre: $('#hs' + i + 'a', box).value, cierra: $('#hs' + i + 'c', box).value }));
    const malH = hs.findIndex(h => (h.abre && !h.cierra) || (!h.abre && h.cierra) || (h.abre && h.cierra && h.cierra <= h.abre));
    if (malH >= 0) { toast(`Revisa el horario del ${DIAS_SEM[malH]}: abre y cierra (cierre después de apertura) o ambos vacíos.`, true); $('#hs' + malH + 'a', box).classList.add('err'); return; }
    c.horarioSemana = hs;
    const motN = mots.map(m => m.n.trim()).filter(Boolean);
    if (new Set(motN.map(norm)).size !== motN.length) { toast('Hay motivos repetidos.', true); return; }
    if (motN.some(m => [norm(MOTIVO_RESCATE), 'cliente no respondio'].includes(norm(m)) || /^cliente (dejo de responder|no respondio)/.test(norm(m)))) { toast(`“${MOTIVO_RESCATE}” solo se usa desde el rescate 2; no se agrega a la lista general.`, true); return; }
    if ([...usados].some(u => cfg().motivosPerdida.includes(u) && !motN.includes(u))) { toast('No puedes quitar motivos que ya usan pedidos.', true); return; }
    const lines = id => $('#' + id, box).value.split('\n').map(x => x.trim()).filter(Boolean);
    c.motivosPerdida = motN; c.categoriasGasto = lines('cf_gastos'); c.condiciones = lines('cf_cond');
    $$('[data-tpl]', box).forEach(t => c.plantillas[t.dataset.tpl] = t.value);
    c.zonas = c.zonas.filter(z => z.nombre); c.metodosPago = c.metodosPago.filter(z => z.nombre); c.canales = c.canales.filter(z => z.nombre);
    [c.zonas, c.metodosPago, c.canales].forEach(arr => arr.forEach(x => { if (!x.id || /^[a-z0-9]{10,}$/.test(x.id) && !cfg().zonas.concat(cfg().metodosPago, cfg().canales).some(y => y.id === x.id)) x.id = slug(x.nombre); }));
    if (!c.metodosPago.length || !c.canales.length) { toast('Debe haber al menos un método de pago y un canal.', true); return; }
    const cambios = Object.keys(c).filter(k => JSON.stringify(c[k]) !== JSON.stringify(cfg()[k]));
    db.config = c;
    const mp = $('#cf_modoPrueba', box).checked; if (mp !== db.modoPrueba) { db.modoPrueba = mp; cambios.push('modoPrueba'); }
    log('config', 'config', 'Configuración actualizada', cambios.join(', ') || 'sin cambios');
    save(); toast('Configuración guardada'); render();
  };
}
function ajMarca(box) {
  const m = clone(cfg().marca), cats = clone(cfg().categorias);
  cats.forEach(c => { c.tienda = c.tienda !== false; c.kit = !!c.kit; });
  box.innerHTML = `<p class="muted" style="margin:0 0 14px;font-size:.84rem">El panel es una plantilla: nombre, logo, color y catálogo de categorías son datos. Para otro negocio basta cambiar esta sección (o el bloque <code>#defaults</code> del archivo) sin tocar código.</p>
   <div class="grid2"><div>
    <div class="row r2"><div><label class="f">Nombre del negocio</label><input type="text" id="mkNom" value="${esc(m.nombre)}"></div><div><label class="f">Subtítulo</label><input type="text" id="mkSub" value="${esc(m.subtitulo)}"></div></div>
    <div class="row r2"><div><label class="f">Color de acento</label><input type="text" id="mkAcc" value="${esc(m.acento)}" placeholder="#9a7b4f"></div><div><label class="f">Logo</label><div style="display:flex;gap:6px"><button class="btn sec sm" id="mkLogo">${ic('image')} Subir logo</button>${m.logo ? `<button class="btn ghost sm" id="mkLogoX">Quitar</button>` : ''}</div></div></div>
   </div><div><label class="f">Vista previa</label><div style="background:#0b0b0b;color:#fff;padding:18px 22px;border-radius:2px;display:flex;align-items:center;gap:16px" id="mkPrev">${logoHTML()}</div></div></div>
   <div class="cfg-sec"><div class="sec-t">Categorías del catálogo</div><p class="hint" style="margin-top:-4px">“Por IMEI/serie” controla cada pieza; “Equipo ancla” cuenta para la tasa de adjunto; “Accesorio” es lo que se adjunta (exige modelos compatibles para activar); “Kit” exige precio dentro de kit. Todas las categorías siguen activas en el panel; <b>“Visible en tienda”</b> está <span id="tiendaPreparado"><b>preparado para cuando la tienda esté conectada</b>: hoy ninguna tienda lo lee</span> (se guarda y sale en el CSV de productos como <code>visible_en_tienda</code>).</p><div id="edCats"></div></div>
   <div class="toolbar" style="margin-top:16px"><span class="sp"></span><button class="btn" id="mkSave">${ic('save')} Guardar marca y catálogo</button></div>`;
  listEditor($('#edCats', box), cats, [{ k: 'nombre', label: 'Categoría', w: '2fr' }, { k: 'sku', label: 'Prefijo SKU', w: '90px' }, { k: 'serializado', label: 'Por IMEI', type: 'check', w: '70px' }, { k: 'ancla', label: 'Ancla', type: 'check', w: '60px' }, { k: 'accesorio', label: 'Accesorio', type: 'check', w: '80px' }, { k: 'kit', label: 'Kit', type: 'check', w: '44px' }, { k: 'tienda', label: 'Visible en tienda (preparado)', type: 'check', w: '92px' }, { k: 'tipoVenta', label: 'Tipo de venta', type: 'select', opts: [['directo', 'Pago directo'], ['whatsapp', 'Apartar WA']] }, { k: 'garantia', label: 'Garantía', type: 'select', opts: [['equipo', 'De equipo'], ['accesorio', 'De accesorio']] }], () => ({ id: '', nombre: '', sku: '', serializado: false, ancla: false, accesorio: true, kit: false, tienda: true, tipoVenta: 'directo', garantia: 'accesorio' }));
  $('#mkLogo', box).onclick = () => { if (!esDueno()) return; const fi = $('#logoIn'); fi.value = ''; fi.onchange = () => { const f = fi.files[0]; if (!f) return; if (f.size > 400000) { toast('El logo debe pesar menos de 400 KB.', true); return; } const r = new FileReader(); r.onload = () => { cfg().marca.logo = r.result; log('config', 'marca', 'Logo actualizado'); save(); render(); }; r.readAsDataURL(f); }; fi.click(); };
  const lx = $('#mkLogoX', box); if (lx) lx.onclick = () => { cfg().marca.logo = ''; log('config', 'marca', 'Logo restablecido'); save(); render(); };
  $('#mkSave', box).onclick = () => {
    if (!esDueno()) return;
    const usadas = new Set(db.productos.map(p => p.categoria));
    const fin = cats.filter(x => x.nombre); fin.forEach(x => { if (!x.id) x.id = slug(x.nombre); if (!x.sku) x.sku = norm(x.nombre).replace(/[^a-z]/g, '').slice(0, 3).toUpperCase(); });
    const falt = [...usadas].filter(id => !fin.some(x => x.id === id));
    if (falt.length) { toast(`No puedes quitar categorías con productos: ${falt.join(', ')}`, true); return; }
    const ser = fin.filter(x => { const o = cfg().categorias.find(y => y.id === x.id); return o && o.serializado !== x.serializado && db.productos.some(p => p.categoria === x.id && (p.unidades.length || p.stock)); });
    if (ser.length) { toast(`No se puede cambiar “Por IMEI” en categorías con inventario: ${ser.map(x => x.nombre).join(', ')}`, true); return; }
    cfg().marca = Object.assign(cfg().marca, { nombre: $('#mkNom', box).value.trim() || cfg().marca.nombre, subtitulo: $('#mkSub', box).value.trim(), acento: /^#[0-9a-f]{3,8}$/i.test($('#mkAcc', box).value.trim()) ? $('#mkAcc', box).value.trim() : cfg().marca.acento });
    cfg().categorias = fin;
    log('config', 'marca', 'Marca y catálogo actualizados', `${cfg().marca.nombre} · ${fin.length} categorías · ocultas en tienda: ${fin.filter(x => x.tienda === false).map(x => x.nombre).join(', ') || 'ninguna'}`);
    save(); toast('Guardado'); render();
  };
}
function ajUsuarios(box) {
  const us = clone(db.usuarios).map(u => Object.assign(u, { pinNuevo: '' }));
  box.innerHTML = `<p class="muted" style="margin:0 0 14px;font-size:.84rem"><b>Dueño</b> ve todo. <b>Empleado / asesor</b> ve pedidos, stock, mensajes y su comisión; no ve costos, utilidad, gastos ni configuración. </p>
   <div class="pin-aviso" id="avisoPin">${ic('lock')} <span><b>El PIN es un candado de pantalla, no seguridad.</b> Los datos están sin cifrar en este navegador: cualquiera con acceso al equipo puede leerlos. El dueño necesita PIN (4 a 8 dígitos). El PIN se guarda solo como <b>hash con sal</b> (no se puede leer ni recuperar): escribe uno nuevo para cambiarlo; vacío = sin cambio. Tras ${MAX_INTENTOS} intentos fallidos se bloquea unos minutos (cada bloqueo dura el doble).</span></div><div id="edUs"></div>
   <div class="toolbar" style="margin-top:14px"><span class="sp"></span><button class="btn" id="usSave">${ic('save')} Guardar usuarios</button></div>`;
  listEditor($('#edUs', box), us, [{ k: 'nombre', label: 'Nombre', w: '2fr' }, { k: 'rol', label: 'Rol', type: 'select', opts: [['dueno', 'Dueño'], ['empleado', 'Empleado / asesor']] }, { k: 'pinNuevo', label: 'PIN nuevo', type: 'password', ph: '•••• sin cambio' }, { k: 'comisionPct', label: 'Comisión %', type: 'number', ph: 'por definir' }, { k: 'activo', label: 'Activo', type: 'check', w: '60px' }], () => ({ id: uid(), nombre: '', rol: 'empleado', pinNuevo: '', comisionPct: null, activo: true }));
  $('#usSave', box).onclick = async () => {
    if (!esDueno()) return;
    const fin = us.filter(u => u.nombre.trim());
    fin.forEach(u => { u.pinNuevo = String(u.pinNuevo || '').trim(); });
    if (fin.some(u => u.pinNuevo && !/^\d{4,8}$/.test(u.pinNuevo))) { toast('El PIN debe tener de 4 a 8 dígitos.', true); return; }
    if (!db.demo && fin.some(u => u.rol === 'dueno' && u.pinNuevo === '0000')) { toast('El PIN 0000 es el de la demostración: elige otro.', true); return; }
    const conPin = u => !!u.pinNuevo || tienePin(u);
    if (!fin.some(u => u.rol === 'dueno' && u.activo !== false)) { toast('Debe quedar al menos un dueño activo.', true); return; }
    if (fin.some(u => u.rol === 'dueno' && u.activo !== false && !conPin(u))) { toast('Cada dueño activo necesita PIN de 4 a 8 dígitos.', true); return; }
    if (!fin.some(u => u.id === usuario().id && u.rol === 'dueno' && u.activo !== false)) { toast('No puedes quitarte el rol de dueño a ti mismo desde aquí.', true); return; }
    const cambios = [];
    try { for (const u of fin) { if (u.pinNuevo) { await fijarPin(u, u.pinNuevo); cambios.push(u.nombre); reiniciarIntentos(u.id); } else if (u.pin !== undefined) await fijarPin(u, u.pin); delete u.pinNuevo; } }
    catch (e) { toast(e.message, true); return; }
    db.usuarios = fin; log('config', 'usuarios', 'Usuarios actualizados', fin.map(u => `${u.nombre} (${u.rol})`).join(', ') + (cambios.length ? ` · PIN cambiado: ${cambios.join(', ')}` : ''));
    save(); toast('Usuarios guardados'); render();
  };
}

/* ---------- importar PEDIDO-WEB:v1 (WhatsApp) ---------- */
function b64ToUtf8(b) { const bin = atob(b.replace(/\s+/g, '')); const bytes = Uint8Array.from(bin, c => c.charCodeAt(0)); return new TextDecoder().decode(bytes); }
function parsePedidosWeb(txt) {
  const out = [], re = /PEDIDO-WEB:v1:([A-Za-z0-9+/=\s]+?):FIN/g; let m;
  while ((m = re.exec(txt))) { try { const j = JSON.parse(b64ToUtf8(m[1])); if (j && j.v === 1 && Array.isArray(j.i)) out.push(j); } catch (e) { /* código dañado */ } }
  return out;
}
function matchProducto(pid, nombre) {
  const n = norm(String(nombre || '').split(' — ')[0]);
  return db.productos.find(p => pid && (p.idTienda === pid || p.id === pid || (p.sku && p.sku === pid))) || db.productos.find(p => norm(nombreProd(p)) === n) || db.productos.find(p => n && norm(nombreProd(p)).includes(n));
}
function ajImportar(box) {
  box.innerHTML = `<p class="muted" style="margin:0 0 12px;font-size:.84rem">Pega el mensaje de WhatsApp que generó la tienda en línea (contiene <code>PEDIDO-WEB:v1:…:FIN</code>). Puedes pegar varios a la vez. El pedido entra como <b>Enviado, sin confirmar</b> y empieza a contar el tiempo de respuesta.</p>
   <textarea id="imTxt" rows="6" placeholder="Pega aquí el mensaje completo…"></textarea>
   <div class="toolbar" style="margin-top:10px"><span class="sp"></span><button class="btn" id="imLeer">${ic('inbox')} Leer pedido</button></div><div id="imPrev"></div>`;
  $('#imLeer', box).onclick = () => previewImport(box, $('#imTxt', box).value);
}
function previewImport(box, txt) {
  const arr = parsePedidosWeb(txt);
  const prev = $('#imPrev', box);
  if (!arr.length) { prev.innerHTML = `<div class="empty"><b>No se encontró un código válido</b>Revisa que el mensaje incluya PEDIDO-WEB:v1: … :FIN completo.</div>`; return; }
  prev.innerHTML = arr.map((j, k) => {
    const dup = j.r && db.pedidos.find(o => o.ref === j.r);
    return `<div class="money-box" style="margin-top:12px" data-k="${k}"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b style="font-family:var(--serif);font-size:1.15rem">${esc(j.c || 'Cliente')}</b><span class="muted">${esc(j.t || '')} · ref ${esc(j.r || '—')} · ${j.f ? fmtFecha(j.f) : ''}</span></div>
    ${dup ? `<div class="bad" style="margin:6px 0">Ya importado como ${esc(dup.folio)}.</div>` : ''}
    <table class="t" style="margin-top:8px"><tbody>${j.i.map((it, x) => { const p = matchProducto(it[0], it[1]); const dif = p && Math.abs(Number(p.precio) - Number(it[3])) > 0.009; return `<tr><td>${esc(it[1])}${it[4] ? ' · ' + esc(it[4]) : ''}</td><td class="n">${it[2]}×</td><td class="n">${money(it[3], 1)}</td><td><select data-map="${x}"><option value="">— sin vincular —</option>${db.productos.map(q => `<option value="${q.id}" ${p && p.id === q.id ? 'selected' : ''}>${esc(nombreProd(q))}</option>`).join('')}</select>${dif ? `<div class="warn" style="font-size:.7rem">Precio del catálogo ${money(p.precio, 1)}: se respeta el del mensaje</div>` : ''}</td></tr>`; }).join('')}</tbody></table>
    <div style="font-size:.8rem;margin-top:6px">${j.e === 'd' ? 'A domicilio: ' + esc(j.a || '') : 'Recoge en local'}${j.n ? ' · Nota: ' + esc(j.n) : ''}</div>
    <div class="toolbar" style="margin:10px 0 0"><span class="sp"></span><button class="btn sm" data-imp="${k}" ${dup ? 'disabled' : ''}>${ic('check')} Crear pedido</button></div></div>`;
  }).join('');
  $$('[data-imp]', prev).forEach(b => b.onclick = () => {
    const j = arr[+b.dataset.imp], card = b.closest('[data-k]');
    const items = j.i.map((it, x) => { const pid = $(`[data-map="${x}"]`, card).value; const p = prodById(pid); const [nom, vari] = String(it[1]).split(' — '); return { id: uid(), productoId: p ? p.id : null, sku: p ? p.sku : '', nombre: p ? nombreProd(p) : nom, variante: it[4] || vari || '', categoria: p ? p.categoria : 'accesorios', cantidad: Math.max(1, Math.trunc(num(it[2]))), precio: r2(num(it[3])), costo: p ? costoRef(p) : 0, descuento: 0, kit: '', ventaCruzada: false, unidades: [] }; });
    const tipo = items.some(i => { const p = prodById(i.productoId); return p && (p.tipoVenta || catById(p.categoria).tipoVenta) === 'whatsapp'; }) ? 'whatsapp' : 'directo';
    const o = { id: uid(), cliente: j.c || 'Cliente web', telefono: j.t || '', canal: 'tienda', asesor: '', tipoVenta: tipo, estado: 'enviado', entrega: j.e === 'd' ? 'domicilio' : 'recoger', zona: '', direccion: j.a || '', items, descuentoExtra: 0, envioCobrado: 0, envioCostoReal: 0, ventaIphoneRelacionada: '', fuenteCampana: j.u || '', notas: j.n || '', ref: j.r || '', creadoEn: j.f && !isNaN(Date.parse(j.f)) ? new Date(j.f).toISOString() : nowISO(), es_prueba: !!db.modoPrueba, stockAplicado: { q: {}, u: [] } };
    try { guardarPedido(o, true, 'Importado desde WhatsApp (PEDIDO-WEB:v1)'); toast(`Pedido ${o.folio} importado`); b.disabled = true; b.textContent = 'Importado ' + o.folio; renderHeader(); }
    catch (e) { toast(e.message, true); }
  });
}
function dlgImportar() {
  const d = modal({ title: 'Importar pedido de WhatsApp', body: `<p class="muted" style="margin:0 0 12px;font-size:.84rem">Pega el mensaje con <code>PEDIDO-WEB:v1:…:FIN</code>.</p><textarea id="imTxt" rows="6"></textarea><div class="toolbar" style="margin-top:10px"><span class="sp"></span><button class="btn" id="imLeer">${ic('inbox')} Leer pedido</button></div><div id="imPrev"></div>`, onClose: () => render() });
  const body = $('.dlg-b', d);
  $('#imLeer', d).onclick = () => previewImport(body, $('#imTxt', d).value);
  setTimeout(() => $('#imTxt', d).focus(), 50);
}

/* ---------- respaldo, restauración, migración v1, CSV ---------- */
function descargar(nombre, contenido, tipo) {
  const blob = new Blob([contenido], { type: tipo });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function exportarRespaldo() {
  if (!esDueno() && !ILEGIBLE) { toast('Solo el dueño descarga respaldos.', true); return false; }
  const data = Object.assign({ app: 'PanelOperaciones', exportado: nowISO() }, db);
  descargar(`respaldo_${slug(cfg().marca.nombre)}_${todayKey()}.json`, JSON.stringify(data, null, 1), 'application/json');
  db.ultimoRespaldo = nowISO(); log('respaldo', 'db', 'Respaldo descargado'); save();
  toast('Respaldo descargado');
  return true;
}
/* Un respaldo NUNCA trae PIN: los usuarios del respaldo pierden cualquier pin/pinHash;
   los que coinciden por id con un usuario actual toman el PIN actual; los usuarios actuales que no vienen
   en el respaldo se conservan (así el dueño actual nunca se queda fuera); los que solo vienen en el respaldo
   quedan inactivos y sin PIN. Lo mismo aplica a demoPrevio.usuarios (se restauraría al quitar la demo). */
function conservarPins(nuevo, actuales) {
  const res = { conservados: 0, inactivos: 0 };
  const limpiar = u => { delete u.pin; delete u.pinHash; };
  const porId = new Map(actuales.map(u => [u.id, u]));
  nuevo.usuarios.forEach(u => {
    limpiar(u);
    const a = porId.get(u.id);
    if (a) { if (a.pinHash) u.pinHash = clone(a.pinHash); else if (a.pin) u.pin = a.pin; u.rol = a.rol; u.activo = a.activo; res.conservados++; }
    else if (u.activo !== false) { u.activo = false; res.inactivos++; }
  });
  actuales.forEach(a => { if (!nuevo.usuarios.some(u => u.id === a.id)) nuevo.usuarios.push(clone(a)); });
  if (nuevo.demoPrevio && Array.isArray(nuevo.demoPrevio.usuarios)) nuevo.demoPrevio.usuarios.forEach(u => { limpiar(u); const a = porId.get(u.id); if (a && a.pinHash) u.pinHash = clone(a.pinHash); });
  return res;
}
function esV1(j) { return j && (j.app === 'MisVentas' || (j.version && Array.isArray(j.productos) && Array.isArray(j.pedidos) && j.ajustes && !j.config)); }
async function importarArchivo(j) {
  if (!esDueno() && !ILEGIBLE) throw new Error('Solo el dueño restaura o importa respaldos.');
  if (!j || typeof j !== 'object') throw new Error('Archivo no reconocido.');
  if (esV1(j)) { const r = await confirmar(`Este es un respaldo de <b>Mobstar v1</b> (${j.productos.length} productos, ${j.pedidos.length} pedidos). Se <b>agregará</b> a los datos actuales sin borrar nada.`, { ok: 'Migrar datos v1', titulo: 'Migración desde v1' }); if (!r) return; const res = migrarV1(j); render(); reporteMigracion(res); return; }
  if (j.app === 'PanelOperaciones' || j.schema === 2) {
    const r = await confirmar(`Restaurar este respaldo <b>reemplaza todos los datos actuales</b> (${j.pedidos ? j.pedidos.length : 0} pedidos, ${j.productos ? j.productos.length : 0} productos). Te sugerimos descargar un respaldo antes.<br><br><span id="rsAvisoPin">${ic('lock', 'sm')} <b>Los PIN no se restauran:</b> se conservan los PIN actuales de este navegador. Los usuarios que solo existen en el respaldo quedan <b>inactivos y sin PIN</b> hasta que les asignes uno.</span>`, { ok: 'Restaurar', danger: true, titulo: 'Restaurar respaldo' });
    if (!r) return;
    const exportado = j.exportado || '', quien = usuario();
    const actuales = ILEGIBLE ? [] : clone(db.usuarios);
    delete j.app; delete j.exportado;
    db = sanitizeDB(j); ILEGIBLE = null;
    const rp = conservarPins(db, actuales);
    if (exportado) db.ultimoRespaldo = exportado;
    db.bitacora.push({ id: uid(), t: nowISO(), usuario: quien.id, usuarioNombre: quien.nombre, entidad: 'respaldo', entidadId: 'db', accion: 'Respaldo restaurado', detalle: `respaldo del ${exportado ? fmtFecha(exportado) : 'fecha desconocida'} · ${db.pedidos.length} pedidos · ${db.productos.length} productos · PIN no restaurados (se conservan los actuales)${rp.inactivos ? ` · ${rp.inactivos} usuario(s) del respaldo inactivos sin PIN` : ''}`, motivo: '' });
    save(); await migrarPins().catch(e => toast(e.message, true)); render(); toast('Respaldo restaurado · los PIN actuales se conservan'); return;
  }
  throw new Error('No es un respaldo de este panel ni de Mobstar v1.');
}
const CAT_MAP = [[/funda|case|carcasa/, 'fundas'], [/mica|protector|cristal|vidrio/, 'micas'], [/cargador|adaptador|magsafe|power ?bank|bateria externa/, 'cargadores'], [/cable/, 'cables'], [/airpods|audifono|audífono|bocina|headphone/, 'audifonos'], [/watch|reloj/, 'relojes'], [/ipad|tablet/, 'tablets'], [/macbook|laptop|mac /, 'laptops'], [/iphone|celular|telefono|smartphone|equipo/, 'celulares']];
function mapCategoriaV1(cat, nombre) { const s = norm((cat || '') + ' ' + (nombre || '')); for (const [re, id] of CAT_MAP) if (re.test(s) && cfg().categorias.some(c => c.id === id)) return id; return cfg().categorias.some(c => c.id === 'accesorios') ? 'accesorios' : cfg().categorias[cfg().categorias.length - 1].id; }
function migrarV1(j) {
  const res = { productos: 0, pedidos: 0, pagos: 0, clientes0: db.clientes.length, sinCosto: 0, pendIMEI: [], omitidos: 0 };
  const mapId = {};
  (j.productos || []).forEach(v => {
    const ya = db.productos.find(p => p.origenV1 === v.id); if (ya) { mapId[v.id] = ya.id; res.omitidos++; return; }
    const cat = mapCategoriaV1(v.categoria, v.nombre);
    const p = { id: uid(), origenV1: v.id, idTienda: v.id, sku: '', nombre: String(v.nombre || 'Producto v1').slice(0, 120), categoria: cat, marca: /apple|iphone|ipad|mac|airpods|watch/i.test(v.nombre || '') ? 'Apple' : '', modelo: '', capacidad: '', color: '', condicion: cfg().condiciones[0] || '', originalidad: /original/i.test(v.nombre || '') ? 'original' : '', modelosCompatibles: [], costo: 0, precio: r2(num(v.precio)), precioKit: null, tipoVenta: '', proveedor: '', diasSurtido: null, garantiaDias: null, estado: 'pausado', descripcion: [v.descripcion, v.variantes && (Array.isArray(v.variantes) ? v.variantes.join(', ') : String(v.variantes)) ? 'Variantes v1: ' + (Array.isArray(v.variantes) ? v.variantes.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(', ') : String(v.variantes)) : ''].filter(Boolean).join('\n'), stock: 0, unidades: [], solicitudes: [], es_prueba: !!v.ejemplo, creado: nowISO(), actualizado: nowISO() };
    p.sku = sugerirSKU(Object.assign({}, p, { modelo: p.nombre }));
    let s = p.sku, n = 2; while (db.productos.some(x => x.sku === s)) s = p.sku + '-' + n++; p.sku = s;
    db.productos.push(p); mapId[v.id] = p.id; res.productos++; res.sinCosto++;
    const st = Math.max(0, Math.trunc(num(v.stock)));
    if (st > 0) { if (catById(cat).serializado) { p.pendienteIMEI = st; res.pendIMEI.push(`${p.nombre} (${st})`); } else { p.stock = st; movimiento(p, 'entrada', st, { motivo: 'Migración desde v1 (stock inicial)', costoUnitario: 0 }); } }
    log('producto', p.id, 'Migrado desde v1', `${p.nombre} · precio ${money(p.precio, 1)} · sin costo (pausado)`);
  });
  const estMap = { pendiente: 'enviado', proceso: 'preparando', entregado: 'entregado', cancelado: 'cancelado' };
  const peds = (j.pedidos || []).slice().sort((a, b) => String(a.fecha || a.creado || '').localeCompare(String(b.fecha || b.creado || '')));
  const needMet = peds.some(o => o.pagado), needCan = peds.some(o => o.origen !== 'tienda');
  if (needMet && !cfg().metodosPago.some(m => m.id === 'sin_especificar')) cfg().metodosPago.push({ id: 'sin_especificar', nombre: 'Sin especificar (v1)', comisionPct: 0, comisionFija: 0 });
  if (needCan && !cfg().canales.some(c => c.id === 'captura_v1')) cfg().canales.push({ id: 'captura_v1', nombre: 'Captura manual (v1)' });
  peds.forEach(v => {
    if (db.pedidos.some(o => o.origenV1 === v.id)) { res.omitidos++; return; }
    const creado = v.fecha ? fromLocal(String(v.fecha).slice(0, 16)) : (v.creado ? new Date(v.creado).toISOString() : nowISO());
    const estado = estMap[v.estado] || 'enviado';
    const items = (v.items || []).map(i => { const pid = mapId[i.productoId] || null; const p = prodById(pid); return { id: uid(), productoId: pid, sku: p ? p.sku : '', nombre: String(i.nombre || (p && p.nombre) || 'Artículo'), variante: i.variante || '', categoria: p ? p.categoria : mapCategoriaV1('', i.nombre), cantidad: Math.max(1, Math.trunc(num(i.cantidad)) || 1), precio: r2(num(i.precio)), costo: 0, descuento: 0, kit: '', ventaCruzada: false, unidades: [] }; });
    const f = nuevoFolio();
    const o = { id: uid(), origenV1: v.id, folioV1: v.folio, num: f.num, folio: f.folio, cliente: v.cliente || 'Cliente', telefono: v.telefono || '', canal: v.origen === 'tienda' ? 'tienda' : 'captura_v1', asesor: '', tipoVenta: 'directo', estado, entrega: v.entrega === 'domicilio' ? 'domicilio' : 'recoger', zona: '', direccion: v.direccion || '', items, descuentoExtra: 0, envioCobrado: 0, envioCostoReal: 0, ventaIphoneRelacionada: '', fuenteCampana: '', notas: [v.notas, v.folio ? `Folio v1 #${v.folio}` : ''].filter(Boolean).join(' · '), ref: v.ref || '', creadoEn: creado, estadoDesde: creado, es_prueba: false, stockAplicado: { q: {}, u: [] } };
    if (CONF.has(estado)) { o.confirmadoEn = creado; o.primeraRespuestaEn = creado; }
    if (estado === 'entregado') o.entregadoEn = creado;
    if (estado === 'cancelado') { o.motivoPerdida = 'Sin motivo (migrado de v1)'; o.cerradoEn = creado; }
    /* v1 ya descontó su stock: se marca como aplicado sin generar movimientos nuevos */
    if (CONF.has(estado)) items.forEach(i => { const p = prodById(i.productoId); if (p && !esSerial(p)) o.stockAplicado.q[p.id] = (o.stockAplicado.q[p.id] || 0) + i.cantidad; });
    const c = upsertCliente(o.cliente, o.telefono); o.clienteId = c.id;
    db.pedidos.push(o); res.pedidos++;
    log('pedido', o.id, 'Migrado desde v1', `v1 #${v.folio || '?'} · ${v.estado} · ${money(total(o))}`);
    if (v.pagado && total(o) > 0) { db.pagos.push({ id: uid(), pedidoId: o.id, folio: o.folio, monto: total(o), metodo: 'sin_especificar', comision: 0, referencia: 'Migrado de v1', recibidoPor: usuario().id, fecha: creado, tipo: 'pago total', nota: 'v1 solo registraba “pagado”', es_prueba: false }); o.cobradoEn = creado; res.pagos++; }
  });
  if (j.ajustes) { if (j.ajustes.whatsapp && !cfg().whatsapp) cfg().whatsapp = j.ajustes.whatsapp; }
  res.clientes = db.clientes.length - res.clientes0;
  log('respaldo', 'v1', 'Migración desde v1', `${res.productos} productos, ${res.pedidos} pedidos, ${res.pagos} pagos, ${res.clientes} clientes`);
  save();
  return res;
}
function reporteMigracion(r) {
  modal({ title: 'Migración desde v1 lista', cls: 'narrow', body: `<dl class="kv" id="migRes"><dt>Productos</dt><dd>${r.productos}</dd><dt>Pedidos</dt><dd>${r.pedidos}</dd><dt>Pagos</dt><dd>${r.pagos}</dd><dt>Clientes nuevos</dt><dd>${r.clientes}</dd>${r.omitidos ? `<dt>Ya existían</dt><dd>${r.omitidos}</dd>` : ''}</dl>
   <div class="sec-t">Pendientes para que los reportes sean reales</div><ul style="font-size:.82rem;padding-left:18px;margin:0">
   <li><b>${r.sinCosto} productos sin costo</b>: quedaron <i>Pausados</i>. Captura el costo para activarlos (regla: no se publica sin costo).</li>
   ${r.pendIMEI.length ? `<li><b>Equipos sin IMEI</b>: ${r.pendIMEI.map(esc).join(', ')}. Registra cada unidad con su IMEI/serie.</li>` : ''}
   <li>Los pedidos migrados tienen costo 0: su utilidad aparecerá inflada. v1 no guardaba método de pago (“Sin especificar (v1)”).</li></ul>`, foot: '<button class="btn" data-ok>Entendido</button>' }).querySelector('[data-ok]').onclick = e => e.target.closest('dialog').close();
}
const CSV_COLS = {
  pedidos: own => [['folio', o => o.folio], ['creado_en_local', o => toLocalInput(o.creadoEn).replace('T', ' ')], ['creado_en_utc', o => o.creadoEn], ['estado', o => EST[o.estado].n], ['canal_origen', o => canalName(o.canal)], ['asesor', o => userName(o.asesor)], ['cliente', o => o.cliente], ['telefono', o => o.telefono], ['tipo_venta', o => o.tipoVenta === 'whatsapp' ? 'Apartar por WhatsApp' : 'Pago directo'], ['entrega', o => o.entrega], ['zona_entrega', o => (zonaById(o.zona) || {}).nombre || ''], ['articulos', o => itemsTxt(o, ' | ')], ['subtotal', subtotal], ['descuento_total', descTotal], ['envio_cobrado', o => o.envioCobrado || 0], ...(own ? [['envio_costo_real', o => o.envioCostoReal || 0]] : []), ['total', total], ['cobrado', pagado], ['saldo', saldo], ['metodos_pago', metodosTxt], ...(own ? [['costo_total', costoTotal], ['comision_pago', comisiones], ['utilidad_bruta', utilidadPedido]] : []), ['venta_iphone_relacionada', o => o.ventaIphoneRelacionada || ''], ['fuente_campana', o => o.fuenteCampana || ''], ['motivo_perdida', o => o.motivoPerdida || ''], ['primera_respuesta_en', o => o.primeraRespuestaEn || ''], ['confirmado_en', o => o.confirmadoEn || ''], ['cobrado_en', o => o.cobradoEn || ''], ['entregado_en', o => o.entregadoEn || ''], ['ref_web', o => o.ref || ''], ['es_prueba', o => o.es_prueba ? 'sí' : 'no']],
  articulos: own => [['folio', x => x.o.folio], ['fecha_local', x => toLocalInput(x.o.creadoEn).replace('T', ' ')], ['estado', x => EST[x.o.estado].n], ['sku', x => x.i.sku], ['producto', x => x.i.nombre], ['variante', x => x.i.variante], ['categoria', x => catById(x.i.categoria).nombre], ['cantidad', x => x.i.cantidad], ['precio_unitario', x => x.i.precio], ...(own ? [['costo_unitario', x => x.i.costo]] : []), ['descuento', x => x.i.descuento || 0], ['kit', x => x.i.kit], ['venta_cruzada', x => x.i.ventaCruzada ? 'sí' : 'no'], ['imei_serie', x => (x.i.unidades || []).map(u => { const p = prodById(x.i.productoId); const un = p && p.unidades.find(y => y.id === u); return un ? un.serie : ''; }).join(' ')], ['es_prueba', x => x.o.es_prueba ? 'sí' : 'no']],
  pagos: own => [['folio', p => p.folio || (pedById(p.pedidoId) || {}).folio], ['fecha_local', p => toLocalInput(p.fecha).replace('T', ' ')], ['fecha_utc', p => p.fecha], ['tipo', p => p.tipo], ['monto', p => p.monto], ['metodo', p => metodoById(p.metodo).nombre], ...(own ? [['comision', p => p.comision || 0]] : []), ['referencia', p => p.referencia], ['recibido_por', p => userName(p.recibidoPor)], ['es_prueba', p => p.es_prueba ? 'sí' : 'no']],
  productos: own => [['sku', p => p.sku], ['nombre', nombreProd], ['categoria', p => catById(p.categoria).nombre], ['marca', p => p.marca], ['modelo', p => p.modelo], ['capacidad', p => p.capacidad], ['color', p => p.color], ['condicion', p => p.condicion], ['originalidad', p => ({ original: 'Original Apple', compatible: 'Compatible con iPhone', otra: 'Otra marca' })[p.originalidad] || ''], ['modelos_compatibles', p => (p.modelosCompatibles || []).join(', ')], ...(own ? [['costo', costoRef]] : []), ['precio', p => p.precio], ['precio_kit', p => p.precioKit ?? ''], ['tipo_venta', p => p.tipoVenta || catById(p.categoria).tipoVenta], ['proveedor', p => p.proveedor], ['dias_surtido', p => p.diasSurtido ?? ''], ['punto_reorden', p => infoProducto(p).reorden ?? ''], ['stock', stockDe], ['ultima_venta', p => infoProducto(p).ultimaVenta || ''], ['estado', p => p.estado], ['fotos', p => (p.fotos || []).length], ['visible_en_tienda', p => catById(p.categoria).tienda === false ? 'no' : 'sí'], ['es_prueba', p => p.es_prueba ? 'sí' : 'no']],
  movimientos: own => [['fecha_local', m => toLocalInput(m.fecha).replace('T', ' ')], ['sku', m => m.sku], ['producto', m => m.producto], ['imei_serie', m => m.serie], ['tipo', m => TIPOS_MOV[m.tipo]], ['cantidad', m => m.cantidad], ...(own ? [['costo_unitario', m => m.costoUnitario]] : []), ['pedido', m => m.folio], ['motivo', m => m.motivo], ['usuario', m => userName(m.usuario)]],
  gastos: () => [['fecha', g => g.fecha], ['categoria', g => g.categoria], ['monto', g => g.monto], ['fijo_o_variable', g => g.fijo], ['metodo', g => metodoById(g.metodo).nombre], ['nota', g => g.nota]],
  clientes: () => [['nombre', c => c.nombre], ['telefono', c => c.telefono], ['modelo_iphone', c => c.modeloIphone], ['compro_iphone_aqui', c => infoCliente(c).iphone ? 'sí' : 'no'], ['canal_primera_compra', c => canalName(infoCliente(c).canal)], ['primera_compra', c => infoCliente(c).primera || ''], ['ultima_compra', c => infoCliente(c).ultima || ''], ['numero_pedidos', c => infoCliente(c).n], ['total_gastado', c => infoCliente(c).total], ['acepta_mensajes', c => c.aceptaMensajes === true ? 'sí' : c.aceptaMensajes === false ? 'no' : '']],
  bitacora: () => [['fecha_local', b => toLocalInput(b.t).replace('T', ' ')], ['usuario', b => b.usuarioNombre || userName(b.usuario)], ['entidad', b => b.entidad], ['accion', b => b.accion], ['detalle', b => b.detalle], ['motivo', b => b.motivo]]
};
function csvCell(v) { if (v === null || v === undefined) return ''; if (typeof v === 'number') return String(r2(v)); const s = String(v); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
function exportCSV(tipo, rows) {
  const own = esDueno();
  if (tipo === 'articulos') rows = (rows || db.pedidos).flatMap(o => o.items.map(i => ({ o, i })));
  const cols = CSV_COLS[tipo](own);
  const data = rows || db[tipo];
  const csv = '\ufeff' + [cols.map(c => c[0]).join(','), ...data.map(r => cols.map(c => csvCell(c[1](r))).join(','))].join('\r\n');
  descargar(`${tipo}_${slug(cfg().marca.nombre)}_${todayKey()}.csv`, csv, 'text/csv;charset=utf-8');
  log('respaldo', tipo, 'CSV exportado', `${tipo} · ${data.length} filas`);
  save();
  toast(`CSV de ${tipo} descargado (${data.length} filas)`);
}
function ajRespaldo(box) {
  const v1 = (() => { try { return JSON.parse(localStorage.getItem(V1KEY) || 'null'); } catch (e) { return null; } })();
  box.innerHTML = `<div class="grid2e"><div>
     <div class="sec-t">Respaldo completo</div>
     <div class="pin-aviso">${ic('alert')} <span><b>Un solo dispositivo / navegador.</b> Los datos viven solo aquí (clave <code>${esc(KEY)}</code>): no se sincronizan con otro equipo y se pierden si se borra el navegador. Descarga un respaldo cada semana.</span></div>
     <p class="muted" style="font-size:.82rem;margin:8px 0 10px">${db.ultimoRespaldo ? ` Último: ${fmtFecha(db.ultimoRespaldo)}.` : ' <b class="warn">Aún no descargas ninguno.</b>'}</p>
     <div class="toolbar"><button class="btn" id="rsExp">${ic('download')} Descargar respaldo</button><button class="btn sec" id="rsImp">${ic('folder')} Restaurar / importar archivo</button></div>
     <div class="sec-t">Migrar desde Mobstar v1</div>
     <p class="muted" style="font-size:.82rem;margin:0 0 10px">Usa “Restaurar / importar archivo” con un respaldo <code>respaldo_ventas_*.json</code> de v1: se detecta solo y se <b>agrega</b> sin borrar. Productos quedan Pausados hasta capturar su costo.</p>
     ${v1 ? `<div class="toolbar"><button class="btn sec" id="rsV1">${ic('swap')} Migrar datos v1 de este navegador (${(v1.productos || []).length} productos, ${(v1.pedidos || []).length} pedidos)</button></div>` : `<div class="hint">No se detectaron datos de v1 (<code>${esc(V1KEY)}</code>) en este navegador.</div>`}
   </div><div>
     <div class="sec-t">Exportar CSV (abre en Excel / Sheets)</div>
     <div class="toolbar" id="csvBtns">${['pedidos', 'articulos', 'pagos', 'productos', 'movimientos', 'gastos', 'clientes', 'bitacora'].map(t => `<button class="btn sec sm" data-csv="${t}">${ic('download')} ${t}</button>`).join('')}</div>
     <div class="sec-t">Datos de demostración</div>
     <p class="muted" style="font-size:.82rem;margin:0 0 10px">Carga un negocio ficticio para conocer el panel. Se pueden quitar después; no se mezclan con tus datos si el panel está vacío.</p>
     <div class="toolbar">${db.demo ? `<button class="btn sec" id="rsDemoX">Quitar datos de demostración</button>` : `<button class="btn acc" id="rsDemo">Cargar datos de demostración</button>`}</div>
     <div class="sec-t">Borrar todo</div>
     <p class="muted" style="font-size:.78rem;margin:0 0 8px">Primero se descarga un respaldo automáticamente. La bitácora se conserva y queda registrado el borrado.</p>
     <div class="toolbar"><button class="btn danger sm" id="rsWipe">${ic('trash')} Respaldar y borrar todos los datos</button></div>
   </div></div>`;
  $('#rsExp', box).onclick = exportarRespaldo;
  $('#rsImp', box).onclick = () => { const fi = $('#fileIn'); fi.value = ''; fi.onchange = () => { const f = fi.files[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { try { await importarArchivo(JSON.parse(r.result)); } catch (e) { toast(e.message || 'Archivo inválido', true); } }; r.readAsText(f); }; fi.click(); };
  const b1 = $('#rsV1', box); if (b1) b1.onclick = () => importarArchivo(Object.assign({ app: 'MisVentas' }, v1)).catch(e => toast(e.message, true));
  $$('[data-csv]', box).forEach(b => b.onclick = () => exportCSV(b.dataset.csv));
  const dm = $('#rsDemo', box); if (dm) dm.onclick = cargarDemo;
  const dx = $('#rsDemoX', box); if (dx) dx.onclick = quitarDemo;
  $('#rsWipe', box).onclick = async () => {
    if (!esDueno()) return;
    const r = await confirmar('Esto borra pedidos, productos, clientes, pagos y gastos de este navegador. <b>Antes se descarga un respaldo completo.</b> La configuración, la marca, los usuarios y la bitácora se conservan. Escribe el motivo para continuar.', { ok: 'Respaldar y borrar', danger: true, motivo: true, titulo: 'Borrar todos los datos' }); if (!r) return;
    const n = { pedidos: db.pedidos.length, productos: db.productos.length, pagos: db.pagos.length };
    if (!exportarRespaldo()) { toast('No se pudo descargar el respaldo: no se borró nada.', true); return; }
    const keep = { config: db.config, usuarios: db.usuarios, bitacora: db.bitacora, folio: db.folio, ultimoRespaldo: db.ultimoRespaldo };
    db = Object.assign(emptyDB(), keep);
    log('respaldo', 'db', 'Datos borrados', `${n.pedidos} pedidos, ${n.productos} productos, ${n.pagos} pagos · respaldo descargado antes`, r.motivo); save(); render(); toast('Respaldo descargado y datos borrados');
  };
}
function ajBitacora(box) {
  ui.bitQ = ui.bitQ || '';
  const q = norm(ui.bitQ);
  const arr = db.bitacora.filter(b => !q || norm([b.accion, b.detalle, b.motivo, b.usuarioNombre, b.entidad].join(' ')).includes(q)).slice().reverse();
  box.innerHTML = `<div class="toolbar"><input type="search" id="btQ" placeholder="Buscar en la bitácora…" value="${esc(ui.bitQ)}"><span class="sp"></span><span class="muted" style="font-size:.76rem">${plural(arr.length, 'registro')}</span><button class="btn sec sm" id="btCsv">${ic('download')} CSV</button></div>
   <div class="tbl-wrap"><table class="t" id="tblBit"><thead><tr><th>Fecha</th><th>Usuario</th><th>Qué</th><th>Detalle</th><th>Motivo</th></tr></thead><tbody>${arr.slice(0, 500).map(b => `<tr><td class="sub nowrap">${fmtFecha(b.t)}</td><td class="sub">${esc(b.usuarioNombre || userName(b.usuario))}</td><td><b>${esc(b.accion)}</b><div class="sub">${esc(b.entidad)}</div></td><td class="sub">${esc(b.detalle)}</td><td class="sub">${esc(b.motivo)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Sin registros</td></tr>'}</tbody></table></div>`;
  $('#btQ', box).oninput = e => { ui.bitQ = e.target.value; const pos = e.target.selectionStart; renderAjustes(); const n = $('#btQ'); n.focus(); n.setSelectionRange(pos, pos); };
  $('#btCsv', box).onclick = () => exportCSV('bitacora', arr);
}

/* ==========================================================================
   Datos de demostración (ficticios, deterministas, relativos a hoy).
   Usan la misma lógica de negocio que la operación real.
   ========================================================================== */
function prng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function imeiLuhn(base14) { let s = 0; for (let i = 0; i < 14; i++) { let d = +base14[i]; if (i % 2 === 1) { d *= 2; if (d > 9) d -= 9; } s += d; } return base14 + ((10 - s % 10) % 10); }
async function cargarDemo() {
  if (!(esDueno() || faltaPinDueno())) { toast('Solo el dueño puede cargar la demostración.', true); return; }
  if (db.productos.length || db.pedidos.length) { toast('La demostración solo se carga en un panel vacío. Descarga un respaldo y borra los datos primero.', true); return; }
  const r = await confirmar('Se cargará un negocio <b>ficticio</b> (productos, pedidos de las últimas semanas, pagos y gastos) para que conozcas el panel. Se marca como demostración y lo quitas con un clic.', { ok: 'Cargar demostración', titulo: 'Datos de demostración' });
  if (!r) return;
  let hs;
  try { hs = { dueno: await hashPin('0000'), ana: await hashPin('1234'), luis: await hashPin('5678') }; } catch (e) { toast(e.message, true); return; }
  generarDemo(hs);
  localStorage.setItem(SKEY, duenoPrincipal().id); marcarActividad();
  render(); toast('Demostración cargada · PIN demo del dueño: 0000');
}
/* Al quitar la demostración el dueño elige su PIN real: el 0000 de la demo deja de servir */
function dialogoPinReal() {
  return new Promise(res => {
    let done = false;
    const d = modal({ title: 'Quitar demostración', cls: 'narrow', body: `<p style="margin:0 0 12px">Se borran todos los datos de demostración y el panel queda vacío, con tu configuración anterior.</p>
      <p style="margin:0 0 10px"><b>Elige tu PIN de dueño.</b> El PIN de la demostración (0000) deja de servir.</p>
      <div class="row r2"><div><label class="f">PIN nuevo (4 a 8 dígitos) <span class="req">*</span></label><input type="password" inputmode="numeric" maxlength="8" id="qdPin" autocomplete="new-password"></div>
      <div><label class="f">Repite el PIN <span class="req">*</span></label><input type="password" inputmode="numeric" maxlength="8" id="qdPin2" autocomplete="new-password"></div></div>`,
      foot: `<button class="btn sec" data-c>Cancelar</button><button class="btn danger" data-ok>Quitar demostración</button>`, onClose: () => { if (!done) res(null); } });
    $('[data-c]', d).onclick = () => d.close();
    $('[data-ok]', d).onclick = () => {
      const a = $('#qdPin', d).value.trim(), b = $('#qdPin2', d).value.trim();
      const err = !/^\d{4,8}$/.test(a) ? 'El PIN debe tener de 4 a 8 dígitos.' : a === '0000' ? 'El 0000 es el PIN de la demostración: elige otro.' : a !== b ? 'Los PIN no coinciden.' : '';
      if (err) { $('#qdPin', d).classList.add('err'); toast(err, true); return; }
      done = true; res(a); d.close();
    };
  });
}
async function quitarDemo() {
  if (!esDueno()) { toast('Solo el dueño puede quitar la demostración.', true); return; }
  const pin = await dialogoPinReal();
  if (!pin) return;
  const prev = db.demoPrevio || {};
  const quien = usuario();
  const usuarios = clone(prev.usuarios || DEF.usuarios);
  let dueno = usuarios.find(u => u.id === quien.id && u.rol === 'dueno') || usuarios.find(u => u.rol === 'dueno');
  if (!dueno) { dueno = { id: quien.id, nombre: quien.nombre, rol: 'dueno', comisionPct: null, activo: true }; usuarios.unshift(dueno); }
  dueno.activo = true;
  try { await fijarPin(dueno, pin); } catch (e) { toast(e.message, true); return; }
  for (const u of usuarios) if (u.pin !== undefined) await fijarPin(u, u.pin);
  db = Object.assign(emptyDB(), { config: prev.config || clone(DEF.config), usuarios });
  localStorage.setItem(SKEY, dueno.id); marcarActividad(); reiniciarIntentos(dueno.id);
  db.bitacora.push({ id: uid(), t: nowISO(), usuario: quien.id, usuarioNombre: quien.nombre, entidad: 'respaldo', entidadId: 'demo', accion: 'Datos de demostración quitados', detalle: 'PIN de dueño cambiado (el 0000 de la demostración ya no sirve)', motivo: '' });
  save(); render(); toast('Demostración quitada · tu PIN nuevo ya está activo');
}
/* foto de ejemplo (placeholder generado, liviano): el plan pide fotos para publicar un producto */
const FOTO_COLORES = { celulares: '#1d3557', relojes: '#6b2737', tablets: '#2a6f4e', laptops: '#3d3d3d', audifonos: '#5b4b8a', fundas: '#8a5a1f', micas: '#256d85', cargadores: '#7a3e00', cables: '#4a4a4a' };
function fotoDemo(txt, cat) {
  try {
    const c = document.createElement('canvas'); c.width = 160; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = FOTO_COLORES[cat] || '#333'; x.fillRect(0, 0, 160, 160);
    x.fillStyle = 'rgba(255,255,255,.9)'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center';
    const ws = String(txt).split(' '), ls = []; let l = ''; ws.forEach(w => { if ((l + ' ' + w).trim().length > 14) { ls.push(l.trim()); l = w; } else l += ' ' + w; }); ls.push(l.trim());
    ls.slice(0, 4).forEach((t, i) => x.fillText(t, 80, 70 + (i - (Math.min(4, ls.length) - 1) / 2) * 19));
    x.font = '10px sans-serif'; x.fillStyle = 'rgba(255,255,255,.6)'; x.fillText('FOTO DE EJEMPLO', 80, 148);
    return c.toDataURL('image/jpeg', 0.6);
  } catch (e) { return 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=='; }
}
function generarDemo(hs = null) {
  const rnd = prng(20261022), pick = a => a[Math.floor(rnd() * a.length)], between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const wpick = obj => { const t = sum(Object.values(obj)); let x = rnd() * t; for (const [k, v] of Object.entries(obj)) { if ((x -= v) < 0) return k; } return Object.keys(obj)[0]; };
  const NOW = Date.now(), HOY = todayKey();
  db.demoPrevio = { config: clone(db.config), usuarios: clone(db.usuarios) };
  db.demo = true;
  PAUSA_GUARDADO = true;
  const at = (dk, hh, mm) => Date.parse(fromLocal(`${dk}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`));
  const T = ms => { RELOJ = Math.min(ms, NOW - 60000); return RELOJ; };
  try {
    /* configuración de ejemplo (se restaura al quitar la demostración) */
    const c = cfg();
    Object.assign(c, { whatsapp: '3312345678', direccion: 'Av. Ejemplo 123, Col. Americana, Guadalajara, Jal.', horario: '', horaCorte: '16:00', garantiaEquiposDias: 30, garantiaAccesoriosDias: 7, resenaUrl: 'https://g.page/r/ejemplo' });
    c.horarioSemana = [0, 1, 2, 3, 4, 5, 6].map(i => i === 0 ? { abre: '11:00', cierra: '19:00' } : { abre: '11:00', cierra: '21:00' });
    c.zonas = [{ id: 'local', nombre: 'Recoge en local', costo: 0, costoReal: 0, corte: '' }, { id: 'centro', nombre: 'Guadalajara Centro', costo: 79, costoReal: 65, corte: '16:00' }, { id: 'zapopan', nombre: 'Zapopan', costo: 99, costoReal: 85, corte: '15:00' }, { id: 'tlaquepaque', nombre: 'Tlaquepaque', costo: 99, costoReal: 85, corte: '15:00' }, { id: 'tonala', nombre: 'Tonalá', costo: 129, costoReal: 110, corte: '14:00' }];
    c.metodosPago.forEach(m => { if (!m.msi && (m.comisionPct === null || m.comisionPct === undefined)) { m.comisionPct = m.id === 'mercadopago' ? 3.49 : 3.5; m.comisionFija = m.id === 'mercadopago' ? 4 : 0; } });
    const ana = { id: 'demo-ana', nombre: 'Ana (asesora)', rol: 'empleado', pin: '1234', comisionPct: 2, activo: true };
    const luis = { id: 'demo-luis', nombre: 'Luis (asesor)', rol: 'empleado', pin: '5678', comisionPct: 2, activo: true };
    db.usuarios = [Object.assign(clone(db.usuarios.find(u => u.rol === 'dueno')), { pin: '0000' }), ana, luis];
    delete db.usuarios[0].pinHash;
    /* PIN de la demo: hash si se calculó antes (cargarDemo); si no, se migran al siguiente arranque */
    if (hs) [[db.usuarios[0], hs.dueno], [ana, hs.ana], [luis, hs.luis]].forEach(([u, h]) => { u.pinHash = h; delete u.pin; });
    const dueno = db.usuarios[0];
    /* horario de la tienda: las acciones de la tienda (confirmar, cobrar, preparar, entregar) ocurren en horario */
    const hm = x => x.split(':').map(Number);
    const ab = dk => { const h = horarioDia(dow(dk)); return h ? at(dk, ...hm(h.abre)) : null; }, ci = dk => { const h = horarioDia(dow(dk)); return h ? at(dk, ...hm(h.cierra)) : null; };
    const hab = ms => { for (let i = 0; i < 10; i++) { const dk = dayKey(new Date(ms).toISOString()); if (horarioDia(dow(dk))) { if (ms < ab(dk)) return ab(dk) + between(3, 25) * 60000; if (ms < ci(dk) - 5 * 60000) return ms; } ms = at(addDays(dk, 1), 0, 1); } return ms; };
    const t0 = addDays(HOY, -48);
    USUARIO_FORZADO = dueno;

    /* catálogo */
    const P = {};
    const mk = (k, o, dia = t0) => { T(at(dia, 10, 0)); const p = Object.assign({ id: uid(), sku: '', marca: 'Apple', modelo: '', capacidad: '', color: '', condicion: 'Nuevo sellado', originalidad: 'original', modelosCompatibles: [], fotos: [fotoDemo(o.modelo || o.nombre || k, o.categoria)], precioKit: null, tipoVenta: '', proveedor: '', diasSurtido: 5, garantiaDias: null, estado: 'activo', descripcion: '', stock: 0, unidades: [], solicitudes: [], es_prueba: false, creado: nowISO(), actualizado: nowISO() }, o); if (!p.nombre) p.nombre = [p.modelo, p.capacidad, p.color].filter(Boolean).join(' '); p.sku = sugerirSKU(p); let s = p.sku, n = 2; while (db.productos.some(x => x.sku === s)) s = p.sku + '-' + n++; p.sku = s; db.productos.push(p); log('producto', p.id, 'Producto creado', `${p.sku} · ${p.nombre}`); P[k] = p; return p; };
    mk('i16p', { categoria: 'celulares', modelo: 'iPhone 16 Pro', capacidad: '256 GB', color: 'Titanio negro', costo: 22900, precio: 25999, proveedor: 'Distribuidor A', diasSurtido: 4 });
    mk('i16', { categoria: 'celulares', modelo: 'iPhone 16', capacidad: '128 GB', color: 'Ultramar', costo: 15900, precio: 17999, proveedor: 'Distribuidor A', diasSurtido: 4 });
    mk('i15', { categoria: 'celulares', modelo: 'iPhone 15', capacidad: '128 GB', color: 'Negro', costo: 12700, precio: 14499, proveedor: 'Distribuidor A', diasSurtido: 4 });
    mk('i14p', { categoria: 'celulares', modelo: 'iPhone 14 Pro', capacidad: '128 GB', color: 'Morado oscuro', condicion: 'Seminuevo', costo: 10900, precio: 13299, proveedor: 'Proveedor seminuevos', diasSurtido: 7 });
    mk('i13', { categoria: 'celulares', modelo: 'iPhone 13', capacidad: '128 GB', color: 'Medianoche', condicion: 'Reacondicionado', costo: 7600, precio: 9299, proveedor: 'Proveedor seminuevos', diasSurtido: 7 });
    mk('aw10', { categoria: 'relojes', modelo: 'Apple Watch Series 10', capacidad: '46 mm', color: 'Negro azabache', costo: 7300, precio: 8599, proveedor: 'Distribuidor A', diasSurtido: 6 });
    mk('ipad', { categoria: 'tablets', modelo: 'iPad 10.ª gen', capacidad: '64 GB', color: 'Azul', costo: 6400, precio: 7599, proveedor: 'Distribuidor A', diasSurtido: 6 });
    mk('mba', { categoria: 'laptops', modelo: 'MacBook Air M3 13"', capacidad: '256 GB', color: 'Medianoche', costo: 19900, precio: 22999, proveedor: 'Distribuidor A', diasSurtido: 8 });
    const todos = ['iPhone (todos)', 'iPad', 'Mac'];
    mk('app2', { categoria: 'audifonos', modelo: 'AirPods Pro 2', modelosCompatibles: todos, costo: 3900, precio: 4799, proveedor: 'Distribuidor A', diasSurtido: 4 });
    mk('ap4', { categoria: 'audifonos', modelo: 'AirPods 4', modelosCompatibles: todos, costo: 2550, precio: 3299, proveedor: 'Distribuidor A', diasSurtido: 4 });
    mk('fMag16p', { categoria: 'fundas', nombre: 'Funda MagSafe de silicón iPhone 16 Pro', modelo: 'iPhone 16 Pro', color: 'Negro', modelosCompatibles: ['iPhone 16 Pro'], costo: 690, precio: 1099, precioKit: 899, proveedor: 'Distribuidor A' });
    mk('fCl16p', { categoria: 'fundas', nombre: 'Funda transparente MagSafe iPhone 16 Pro', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 16 Pro', color: 'Transparente', modelosCompatibles: ['iPhone 16 Pro'], costo: 85, precio: 349, precioKit: 249, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('fCl16', { categoria: 'fundas', nombre: 'Funda transparente iPhone 16', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 16', color: 'Transparente', modelosCompatibles: ['iPhone 16', 'iPhone 15'], costo: 75, precio: 299, precioKit: 199, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('fSi13', { categoria: 'fundas', nombre: 'Funda de silicón iPhone 13/14', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 13', color: 'Azul', modelosCompatibles: ['iPhone 13', 'iPhone 14', 'iPhone 14 Pro'], costo: 60, precio: 249, precioKit: 179, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('mi16p', { categoria: 'micas', nombre: 'Mica cristal templado iPhone 16 Pro', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 16 Pro', modelosCompatibles: ['iPhone 16 Pro'], costo: 22, precio: 199, precioKit: 149, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('mi16', { categoria: 'micas', nombre: 'Mica cristal templado iPhone 15/16', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 16', modelosCompatibles: ['iPhone 16', 'iPhone 15'], costo: 22, precio: 199, precioKit: 149, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('miPriv', { categoria: 'micas', nombre: 'Mica de privacidad iPhone 13/14', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 13', modelosCompatibles: ['iPhone 13', 'iPhone 14', 'iPhone 14 Pro'], costo: 30, precio: 249, precioKit: 179, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    const usbc = ['iPhone 15', 'iPhone 16', 'iPhone 16 Pro', 'iPad'], todosIp = ['iPhone 8 en adelante'];
    mk('c20o', { categoria: 'cargadores', nombre: 'Cargador USB-C 20 W', modelo: 'USB-C 20W', modelosCompatibles: todosIp, costo: 290, precio: 499, precioKit: 399, proveedor: 'Distribuidor A' });
    mk('c20g', { categoria: 'cargadores', nombre: 'Cargador USB-C 20 W compatible', marca: 'Genérica', originalidad: 'compatible', modelo: 'USB-C 20W', modelosCompatibles: todosIp, costo: 70, precio: 249, precioKit: 199, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('cMag', { categoria: 'cargadores', nombre: 'Cargador MagSafe', modelo: 'MagSafe', modelosCompatibles: ['iPhone 12 en adelante'], costo: 690, precio: 999, precioKit: 899, proveedor: 'Distribuidor A', diasSurtido: 6 });
    mk('kCC', { categoria: 'cables', nombre: 'Cable USB-C a USB-C 1 m', modelo: 'USB-C 1m', modelosCompatibles: usbc, costo: 260, precio: 449, precioKit: 349, proveedor: 'Distribuidor A' });
    mk('kCL', { categoria: 'cables', nombre: 'Cable USB-C a Lightning 1 m compatible', marca: 'Genérica', originalidad: 'compatible', modelo: 'Lightning 1m', modelosCompatibles: ['iPhone 5 a iPhone 14'], costo: 45, precio: 179, precioKit: 129, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('fPiel12', { categoria: 'fundas', nombre: 'Funda de piel iPhone 12', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 12', color: 'Café', modelosCompatibles: ['iPhone 12', 'iPhone 12 Pro'], costo: 120, precio: 399, precioKit: 299, proveedor: 'Accesorios Mayoreo' }, addDays(HOY, -95));
    mk('fMax16', { categoria: 'fundas', nombre: 'Funda transparente MagSafe iPhone 16 Pro Max', marca: 'Genérica', originalidad: 'compatible', modelo: 'iPhone 16 Pro Max', modelosCompatibles: ['iPhone 16 Pro Max'], costo: 85, precio: 349, precioKit: 249, proveedor: 'Accesorios Mayoreo', diasSurtido: 3 });
    mk('pausa', { categoria: 'accesorios', nombre: 'Soporte de auto MagSafe', marca: 'Genérica', originalidad: 'compatible', costo: 0, precio: 399, estado: 'pausado', proveedor: 'Accesorios Mayoreo' });

    /* inventario inicial */
    let serial = 3548920000;
    const entradaUnidades = (p, n, dia, costoBase) => { T(at(dia, 11, 0)); for (let i = 0; i < n; i++) { serial += between(7, 97); const s = esSerial(p) && /relojes|tablets|laptops/.test(p.categoria) ? 'SN' + p.sku.replace(/[^A-Z0-9]/g, '').slice(0, 4) + String(serial).slice(-6) : imeiLuhn('35' + String(serial).padStart(12, '0').slice(-12)); const semi = /semi|reacon/i.test(p.condicion); altaUnidad(p, { serie: s, costo: costoBase + (semi ? between(-300, 300) : 0), bateria: semi ? between(84, 95) : 100, condicion: p.condicion, color: p.color, nota: '' }, 'Compra a proveedor'); } };
    const stockIni = { app2: 6, ap4: 6, fMag16p: 12, fCl16p: 30, fCl16: 30, fSi13: 24, mi16p: 40, mi16: 40, miPriv: 25, c20o: 15, c20g: 25, cMag: 5, kCC: 12, kCL: 25, fPiel12: 7, fMax16: 0, pausa: 10 };
    const unidadesIni = { i16p: 6, i16: 7, i15: 6, i14p: 4, i13: 4, aw10: 3, ipad: 2, mba: 2 };
    Object.entries(unidadesIni).forEach(([k, n]) => entradaUnidades(P[k], n, t0, P[k].costo));
    Object.entries(stockIni).forEach(([k, n]) => { if (n > 0) { T(at(k === 'fPiel12' ? addDays(HOY, -95) : t0, 11, 30)); ajustarStock(P[k], 'entrada', n, 'Inventario inicial', P[k].costo); } });
    db.kits = [{ id: uid(), nombre: 'Protección', productos: [P.fCl16p.id, P.mi16p.id] }, { id: uid(), nombre: 'Protección premium', productos: [P.fMag16p.id, P.mi16p.id] }, { id: uid(), nombre: 'Carga', productos: [P.c20o.id, P.kCC.id] }];

    /* clientes */
    const nombres = ['María Fernanda López', 'José Luis Hernández', 'Daniela Ramírez', 'Carlos Méndez', 'Valeria Torres', 'Jorge Castillo', 'Ximena Ruiz', 'Andrés Gómez', 'Paola Jiménez', 'Ricardo Flores', 'Sofía Morales', 'Miguel Ángel Cruz', 'Fernanda Ortiz', 'Luis Enrique Vargas', 'Regina Salinas', 'Emilio Navarro', 'Camila Aguilar', 'Diego Herrera', 'Mariana Delgado', 'Alejandro Rojas', 'Natalia Medina', 'Óscar Guzmán', 'Renata Sánchez', 'Pablo Domínguez', 'Andrea Castro', 'Héctor Ríos', 'Lucía Romero', 'Santiago Vega', 'Gabriela Peña', 'Iván Mendoza', 'Karla Estrada', 'Roberto Silva', 'Fátima Cabrera', 'Eduardo Núñez', 'Itzel Campos', 'Arturo León', 'Brenda Ponce', 'Raúl Espinoza', 'Daniel Fuentes', 'Alondra Ibarra', 'Mauricio Lara', 'Jimena Pacheco', 'Sergio Treviño', 'Paulina Soto', 'Tomás Villarreal'];
    const apellidos = ['García', 'Martínez', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores', 'Rivera', 'Gómez', 'Díaz', 'Reyes', 'Morales', 'Cruz', 'Ortiz', 'Gutiérrez', 'Chávez', 'Ramos', 'Ruiz', 'Mendoza', 'Álvarez'];
    const clientes = [];
    for (let i = 0; i < 170; i++) { const nb = nombres[i % nombres.length].split(' ')[0]; const n = i < nombres.length ? nombres[i] : `${nb} ${apellidos[(i * 7) % apellidos.length]} ${apellidos[(i * 3 + 5) % apellidos.length][0]}.`; clientes.push({ n, t: '33' + String(10000000 + ((i * 7919 + 3511) * 104729) % 89999999).padStart(8, '0') }); }
    let sigCli = 0;
    const cliPick = () => rnd() < 0.18 && sigCli > 5 ? clientes[Math.floor(rnd() * Math.min(sigCli, 40))] : clientes[sigCli++ % clientes.length];
    const asesorDe = canal => canal === 'local' ? pick([ana, luis, dueno]) : canal === 'whatsapp' ? pick([ana, ana, luis]) : canal === 'instagram' || canal === 'facebook' ? ana : null;
    const metodo = () => wpick({ efectivo: 30, transferencia: 38, terminal: 22, mercadopago: 10 });
    /* devuelven la hora (ya ajustada al horario) o 0 si cae en el futuro */
    const pagar = (o, monto, ms, met) => { ms = hab(ms); if (ms > NOW - 60000) return 0; T(ms); const m = met || metodo(); registrarPago(o, { monto, metodo: m, comision: comisionSugerida(m, monto) || 0, referencia: m === 'transferencia' ? 'SPEI ' + between(100000, 999999) : '', fecha: nowISO(), recibidoPor: (o.asesor ? db.usuarios.find(u => u.id === o.asesor) : dueno).id }); return ms; };
    const paso = (o, est, ms, mot) => { ms = hab(ms); if (ms > NOW - 60000) return 0; T(ms); setEstado(o, est, mot || '', ''); return ms; };

    const equipos = { i16p: 5, i16: 6, i15: 6, i14p: 3, i13: 3, aw10: 2, ipad: 1.5, mba: 1 };
    const accDe = { i16p: [['fCl16p', 'mi16p'], ['fMag16p', 'mi16p'], ['fCl16p', 'mi16p', 'c20o'], ['mi16p']], i16: [['fCl16', 'mi16'], ['fCl16', 'mi16', 'c20g'], ['mi16']], i15: [['fCl16', 'mi16'], ['mi16', 'c20g'], ['fCl16']], i14p: [['fSi13', 'miPriv'], ['miPriv']], i13: [['fSi13', 'miPriv', 'kCL'], ['fSi13']], aw10: [], ipad: [['c20o']], mba: [] };
    const sueltos = { fCl16p: 6, fCl16: 6, fSi13: 4, mi16p: 7, mi16: 7, miPriv: 4, c20o: 3, c20g: 5, cMag: 1.5, kCC: 2, kCL: 4, app2: 1.5, ap4: 2, fMag16p: 1.5 };
    const kitNombre = ks => ks.some(k => P[k].categoria === 'fundas') && ks.some(k => P[k].categoria === 'micas') ? (ks.includes('fMag16p') ? 'Protección premium' : 'Protección') : '';

    const linea = (p, q, extra = {}) => ({ id: uid(), productoId: p.id, sku: p.sku, nombre: nombreProd(p), variante: '', categoria: p.categoria, cantidad: q, precio: extra.precio ?? p.precio, costo: costoRef(p), descuento: extra.descuento || 0, kit: extra.kit || '', ventaCruzada: !!extra.vc, unidades: [] });

    /* simulador de un pedido */
    const crear = (ms, opt) => {
      T(ms);
      const canal = opt.canal || wpick({ whatsapp: 34, local: 26, tienda: 22, instagram: 9, shopify: 5, facebook: 4 });
      const cl = opt.cliente || cliPick();
      const items = [];
      let eq = opt.equipo !== undefined ? opt.equipo : (rnd() < 0.42 ? wpick(equipos) : null);
      if (eq) { const p = P[eq]; const libres = unidadesDisponibles(p); if (!libres.length) eq = null; else { const l = linea(p, 1, { descuento: rnd() < 0.18 ? pick([200, 300, 500]) : 0 }); l.unidades = [libres[0].id]; l.costo = r2(Number(libres[0].costo) || l.costo); /* costo del IMEI elegido, como en la captura real */ items.push(l); } }
      if (eq) { const opts = accDe[eq]; const att = opt.acc !== undefined ? opt.acc : (opts.length && rnd() < 0.62 ? pick(opts) : []); const kn = kitNombre(att); att.forEach(k => { const p = P[k]; if (stockLibre(p) >= 1) { const enKit = kn && /fundas|micas/.test(p.categoria); items.push(linea(p, 1, { precio: enKit && p.precioKit ? p.precioKit : p.precio, kit: enKit ? kn : '', vc: true })); } }); }
      else { const n = opt.sueltos || (rnd() < 0.7 ? 1 : 2); for (let i = 0; i < n; i++) { const k = wpick(sueltos), p = P[k]; const q = rnd() < 0.15 ? 2 : 1; if (stockLibre(p) >= q && !items.some(x => x.productoId === p.id)) items.push(linea(p, q)); } }
      if (!items.length) return null;
      const azar = rnd(), dom = opt.entrega ? opt.entrega === 'domicilio' : canal !== 'local' && azar < (canal === 'tienda' || canal === 'shopify' ? 0.6 : 0.3);
      const zona = dom ? wpick({ centro: 4, zapopan: 4, tlaquepaque: 2, tonala: 1 }) : 'local';
      const z = zonaById(zona) || { costo: 0, costoReal: 0 };
      const ase = asesorDe(canal);
      const o = { id: uid(), cliente: cl.n, telefono: cl.t, canal, asesor: ase ? ase.id : '', tipoVenta: items.some(i => catById(i.categoria).tipoVenta === 'whatsapp') ? 'whatsapp' : 'directo', estado: canal === 'local' ? 'confirmado' : 'enviado', entrega: dom ? 'domicilio' : 'recoger', zona, direccion: dom ? ({ centro: ['Av. Juárez 480, Centro', 'Calle Morelos 215, Centro', 'Av. Chapultepec 120, Americana'], zapopan: ['Av. Patria 1500, Jardines Universidad, Zapopan', 'Calle Pino 301, Ciudad Granja, Zapopan', 'Av. Vallarta 5400, Zapopan'], tlaquepaque: ['Calle Independencia 88, Centro, Tlaquepaque', 'Av. Niños Héroes 2100, Tlaquepaque'], tonala: ['Av. Tonaltecas 45, Centro, Tonalá', 'Calle Hidalgo 12, Tonalá'] }[zona] || ['Guadalajara']).at(between(0, 1)) : '', items, descuentoExtra: 0, envioCobrado: z.costo || 0, envioCostoReal: z.costoReal || 0, ventaIphoneRelacionada: opt.rel || '', fuenteCampana: canal === 'instagram' ? 'ig-' + pick(['16pro', 'accesorios', 'reels']) : canal === 'facebook' ? 'fb-marketplace' : '', notas: '', ref: canal === 'tienda' ? 'W' + between(10000, 99999) : '', es_prueba: false, stockAplicado: { q: {}, u: [] } };
      USUARIO_FORZADO = ase || dueno;
      guardarPedido(o, true, canal === 'tienda' ? 'Pedido web' : '');
      return o;
    };
    const responder = (o, ms) => { ms = hab(ms); if (ms > NOW - 60000) return 0; T(ms); if (!o.primeraRespuestaEn) o.primeraRespuestaEn = nowISO(); log('pedido', o.id, 'Mensaje de WhatsApp: confirmar', ''); return ms; };
    const flujo = (o, ms, fin, opt = {}) => {
      let t = ms;
      const resp = opt.resp ?? (o.canal === 'local' ? 0 : between(2, 40));
      t += resp * 60000;
      if (fin === 'perdido') {
        if (o.estado === 'enviado') { if (!(t = responder(o, t))) return; }
        /* parte de los perdidos sigue el plan de rescate: 30 min → seguimiento, 24 h → segundo y último → Perdido */
        if (o.estado === 'enviado' && !opt.motivo && rnd() < 0.45) {
          const t1 = hab(t + 35 * 60000); if (t1 > NOW - 60000) return; T(t1); o.rescate1En = nowISO(); log('pedido', o.id, 'Mensaje de WhatsApp: rescate 1', '');
          const t2 = hab(Date.parse(o.creadoEn) + (cfg().sla.rescate2 + 20) * 60000); if (t2 > NOW - 60000) return; T(t2); o.rescate2En = nowISO(); log('pedido', o.id, 'Mensaje de WhatsApp: rescate 2 (último)', '');
          paso(o, 'perdido', t2 + between(20, 120) * 60000, MOTIVO_RESCATE); return;
        }
        paso(o, 'perdido', t + between(60, 600) * 60000, opt.motivo || pick(cfg().motivosPerdida)); return;
      }
      if (fin === 'respondido') { responder(o, t); return; }
      if (o.estado === 'enviado') { if (!(t = paso(o, 'confirmado', t))) return; }
      if (fin === 'confirmado') return;
      const T0 = total(o);
      const apartado = fin === 'anticipo' || fin === 'cancelado' || (o.tipoVenta === 'whatsapp' && o.canal !== 'local' && rnd() < 0.55);
      if (apartado) { const ant = Math.min(T0 - 100, pick([1000, 1500, 2000, 3000])); if (!(t = pagar(o, ant, t + 10 * 60000))) return; if (fin === 'anticipo') return; if (fin === 'cancelado') { if (!(t = paso(o, 'cancelado', t + between(20, 30) * 3600000, opt.motivo || 'Cambió de opinión'))) return; if (opt.retener) { T(t + 15 * 60000); USUARIO_FORZADO = dueno; retenerAnticipo(o, 'Política de apartado: el anticipo no es reembolsable (cliente avisado)'); } return; } if (!(t = pagar(o, saldo(o), t + between(3, 30) * 3600000))) return; }
      else { if (!(t = pagar(o, T0, t + between(2, 40) * 60000, o.canal === 'tienda' ? pick(['terminal', 'mercadopago', 'transferencia']) : undefined))) return; }
      if (fin === 'cobrado') return;
      if (!(t = paso(o, 'preparando', t + between(15, 70) * 60000))) return; if (fin === 'preparando') return;
      if (o.entrega === 'domicilio') { if (!(t = paso(o, 'en_camino', t + between(60, 240) * 60000))) return; if (fin === 'en_camino') return; t += between(90, 300) * 60000; }
      else { if (!(t = paso(o, 'listo', t + between(20, 90) * 60000))) return; if (fin === 'listo') return; t += between(1, 30) * 3600000; }
      if (!(t = paso(o, 'entregado', t))) return;
      if (rnd() < 0.5) { const tr = hab(t + 3600000 * between(20, 60)); if (tr < NOW - 120000) { T(tr); o.resenaPedida = nowISO(); log('pedido', o.id, 'Mensaje de WhatsApp: pedir reseña', ''); } }
      if (fin === 'devuelto') { if ((t = paso(o, 'devuelto', t + between(1, 3) * 86400000, 'Cambió de opinión'))) { T(t + 600000); USUARIO_FORZADO = dueno; registrarPago(o, { monto: -pagado(o), metodo: 'transferencia', comision: 0, fecha: nowISO(), nota: 'Reembolso por devolución' }); } }
    };

    /* histórico: ~45 días hasta ayer */
    const hoy = HOY;
    for (let d = 46; d >= 1; d--) {
      const dk = addDays(hoy, -d), wd = dow(dk);
      if (d % 7 === 3) { USUARIO_FORZADO = dueno; T(at(dk, 11, 5)); Object.entries(stockIni).forEach(([k, n]) => { const p = P[k]; if (k !== 'fPiel12' && k !== 'fMax16' && k !== 'pausa' && stockDe(p) < Math.max(4, n / 2)) ajustarStock(p, 'entrada', n - stockDe(p) + (n > 10 ? 5 : 0), 'Compra a proveedor', p.costo); }); Object.entries(unidadesIni).forEach(([k, n]) => { const p = P[k]; const lib = unidadesDisponibles(p).length; if (lib < n) entradaUnidades(p, n - lib, dk, p.costo - (d < 20 ? 100 : 0)); }); }
      const n = (wd === 6 ? 7 : wd === 0 ? 3 : wd === 5 ? 6 : 4) + between(-1, 2);
      for (let i = 0; i < n; i++) {
        const ms = at(dk, between(11, wd === 0 ? 17 : 20), between(0, 59));
        const o = crear(ms, {}); if (!o) continue;
        const r = rnd();
        const fin = d === 1 && r < 0.12 ? 'listo' : r < 0.07 ? 'perdido' : r < 0.085 && d > 4 ? 'devuelto' : 'entregado';
        flujo(o, ms, fin);
      }
      if (wd === 1) { USUARIO_FORZADO = dueno; T(at(dk, 11, 10)); db.gastos.push({ id: uid(), fecha: dk, categoria: 'Publicidad', monto: 1500, fijo: 'variable', metodo: 'terminal', nota: 'Campaña Meta / Instagram', usuario: dueno.id, creado: nowISO() }); }
    }
    /* venta relacionada: accesorio días después del iPhone */
    const conIphone = db.pedidos.filter(o => o.estado === 'entregado' && o.items.some(esAnclaItem) && !o.items.some(esAccItem));
    conIphone.slice(0, 3).forEach((po, i) => { const dk = addDays(dayKey(po.creadoEn), 2 + i); if (dk >= hoy) return; const cl = clientes.find(c => c.t === po.telefono) || { n: po.cliente, t: po.telefono }; const ms = at(dk, 13, 15); const o = crear(ms, { canal: 'whatsapp', cliente: cl, equipo: null, sueltos: 1, rel: po.folio }); if (o) flujo(o, ms, 'entregado'); });

    /* hoy: escenarios para “Atiende ahora” */
    USUARIO_FORZADO = dueno; Object.entries(unidadesIni).forEach(([k, n]) => { const p = P[k]; const lib = unidadesDisponibles(p).length; if (lib < Math.ceil(n / 2) + 1) entradaUnidades(p, Math.ceil(n / 2) + 1 - lib, addDays(HOY, -1), p.costo - 100); });
    /* “hoy” se mide en minutos de horario hacia atrás desde el último momento abierto (si la tienda está cerrada, desde el cierre) */
    const REF = (() => { const t = NOW - 60000; for (let i = 0; i < 8; i++) { const k = addDays(HOY, -i); if (!horarioDia(dow(k))) continue; if (t >= ci(k)) return ci(k) - 60000; if (t >= ab(k)) return t; } return t; })();
    const hace = min => { let rest = min * 60000, t = REF; for (let i = 0; i < 20; i++) { const k = dayKey(new Date(t).toISOString()); if (horarioDia(dow(k))) { const av = t - ab(k); if (av >= rest) return t - rest; rest -= Math.max(0, av); } let k2 = addDays(k, -1); while (!horarioDia(dow(k2))) k2 = addDays(k2, -1); t = ci(k2); } return t; };
    const haceDias = (n, hh, mm) => at(addDays(HOY, -n), hh, mm);
    const casos = [
      [hace(3), { canal: 'tienda', equipo: null, sueltos: 2 }, null],
      [hace(18), { canal: 'tienda', equipo: 'i16', acc: ['fCl16', 'mi16'] }, null],
      [hace(41), { canal: 'whatsapp', equipo: 'i16p', acc: ['fMag16p', 'mi16p'] }, null],
      [hace(150), { canal: 'whatsapp', equipo: 'i15', acc: [] }, 'anticipo'],
      [hace(200), { canal: 'local', equipo: null, sueltos: 1 }, 'entregado'],
      [hace(95), { canal: 'tienda', equipo: null, sueltos: 1 }, 'cobrado'],
      [hace(240), { canal: 'instagram', equipo: 'i14p', acc: ['fSi13', 'miPriv'] }, 'preparando'],
      [hace(300), { canal: 'shopify', equipo: null, sueltos: 2 }, 'en_camino'],
      [haceDias(5, 12, 20), { canal: 'whatsapp', equipo: null, sueltos: 1, entrega: 'recoger' }, 'listo'],
      [hace(55), { canal: 'whatsapp', equipo: null, sueltos: 1 }, 'respondido'],
      [haceDias(1, 19, 10), { canal: 'instagram', equipo: 'i15', acc: ['fCl16'] }, 'rescate1'],
      [haceDias(3, 13, 40), { canal: 'whatsapp', equipo: null, sueltos: 2 }, 'rescate2'],
      [haceDias(2, 12, 5), { canal: 'whatsapp', equipo: 'i13', acc: [] }, 'cancelado'],
      [haceDias(11, 16, 30), { canal: 'whatsapp', equipo: 'i14p', acc: [] }, 'retenido'],
      [haceDias(2, 17, 45), { canal: 'whatsapp', equipo: 'i13', acc: ['fSi13'] }, 'anticipo'],
      [hace(120), { canal: 'local', equipo: 'i16', acc: ['fCl16', 'mi16', 'c20g'] }, 'entregado'],
      [hace(80), { canal: 'local', equipo: null, sueltos: 2 }, 'entregado']
    ];
    casos.forEach(([ms, opt, fin]) => {
      const o = crear(ms, opt); if (!o) return; if (!fin) return;
      if (fin === 'rescate1' || fin === 'rescate2') {
        /* contestamos, el cliente no confirmó: rescate 1 a los 30 min de horario; rescate 2 a las 24 h */
        let t = responder(o, ms + 4 * 60000); if (!t) return;
        let mins = 0; t = hab(t); while (minsHabiles(o.creadoEn, t) < cfg().sla.rescate1 + 2 && mins < 2000) { t = hab(t + 60000); mins++; }
        if (t > NOW - 60000) return; T(t); o.rescate1En = nowISO(); log('pedido', o.id, 'Mensaje de WhatsApp: rescate 1', '');
        if (fin === 'rescate2') { const t2 = hab(Date.parse(o.creadoEn) + (cfg().sla.rescate2 + 20) * 60000); if (t2 > NOW - 60000) return; T(t2); o.rescate2En = nowISO(); log('pedido', o.id, 'Mensaje de WhatsApp: rescate 2 (último)', ''); }
        return;
      }
      if (fin === 'retenido') return flujo(o, ms, 'cancelado', { resp: 6, retener: true });
      flujo(o, ms, fin, { resp: 4 });
    });
    /* agotado con demanda */
    USUARIO_FORZADO = dueno;
    [5, 3, 1].forEach(dd => P.fMax16.solicitudes.push({ fecha: new Date(NOW - dd * 86400000).toISOString(), usuario: ana.id }));
    /* gastos fijos del mes y del anterior */
    const meses = [...new Set([addDays(hoy, -46).slice(0, 7), hoy.slice(0, 7)])];
    meses.forEach(m => { const g = (dia, cat, monto, fijo, met, nota) => { const f = `${m}-${String(dia).padStart(2, '0')}`; if (f > hoy) return; db.gastos.push({ id: uid(), fecha: f, categoria: cat, monto, fijo, metodo: met, nota, usuario: dueno.id, creado: new Date(at(f, 9, 0)).toISOString() }); }; g(1, 'Renta', 16000, 'fijo', 'transferencia', 'Renta del local'); g(1, 'Sueldos', 8500, 'fijo', 'transferencia', 'Quincena asesores'); g(16, 'Sueldos', 8500, 'fijo', 'transferencia', 'Quincena asesores'); g(3, 'Plataformas', 1450, 'fijo', 'terminal', 'Shopify + dominio + WhatsApp Business'); g(20, 'Otros', 650, 'variable', 'efectivo', 'Bolsas y papelería'); });
    /* corte de ayer */
    const ay = addDays(hoy, -1);
    const esp = {}; cfg().metodosPago.forEach(m => esp[m.id] = r2(sum(db.pagos.filter(p => dayKey(p.fecha) === ay && p.metodo === m.id), p => p.monto) - sum(db.gastos.filter(g => g.fecha === ay && g.metodo === m.id), g => g.monto)));
    const cont = Object.assign({}, esp, { efectivo: r2((esp.efectivo || 0) - 50) });
    T(at(ay, 20, 15)); db.cortes.push({ id: uid(), fecha: ay, esperado: esp, contado: cont, esperadoTotal: r2(sum(Object.values(esp))), contadoTotal: r2(sum(Object.values(cont))), diferencia: -50, nota: 'Faltaron $50 en efectivo (cambio)', usuario: dueno.id, creado: nowISO() });
    /* metas realistas a partir de lo generado */
    const k30 = kpis(addDays(hoy, -30), addDays(hoy, -1));
    c.metaMensual = Math.round(k30.vendido * 1.08 / 10000) * 10000;
    c.metaCobrado = Math.round(k30.cobrado * 1.05 / 10000) * 10000;
    c.metas = { utilidad: Math.round(k30.utilidad * 1.1 / 5000) * 5000, margen: 15, ticket: Math.round((k30.ticket || 0) / 500) * 500, pedidos: Math.round(k30.pedidos * 1.1 / 10) * 10 };
    log('respaldo', 'demo', 'Datos de demostración cargados', `${db.productos.length} productos · ${db.pedidos.length} pedidos`);
  } finally { RELOJ = null; PAUSA_GUARDADO = false; USUARIO_FORZADO = null; }
  save();
}

/* ==========================================================================
   Arranque
   ========================================================================== */
function init() {
  load();
  /* sesión vieja: si pasó el tiempo de inactividad desde la última actividad registrada, se pide PIN */
  if (!ILEGIBLE) revisarInactividad();
  $$('#tabs button').forEach(b => b.onclick = () => go(b.dataset.v));
  $('#btnNuevo').onclick = () => editarPedido();
  $('#fab').onclick = () => editarPedido();
  $('#btnImport').onclick = dlgImportar;
  $('#userChip').onclick = cambiarUsuario;
  document.addEventListener('keydown', e => { if (e.key === 'n' && (e.ctrlKey || e.metaKey) && e.altKey) { e.preventDefault(); editarPedido(); } });
  render();
  /* pestañas en móvil: se desplazan; un degradado avisa que hay más a la derecha/izquierda */
  $('#tabs').addEventListener('scroll', tabsFade, { passive: true });
  window.addEventListener('resize', tabsFade);
  tabsFade();
  /* PIN en texto plano (datos anteriores) → hash; se vuelve a pintar al terminar */
  if (!ILEGIBLE) migrarPins().then(n => { if (n) render(); }).catch(e => console.warn(e.message));
  /* bloqueo por inactividad: cualquier interacción cuenta como actividad (guardado cada 5 s como máximo) */
  let ultMarca = 0;
  const act = () => { const t = Date.now(); const av = $('#avisoBloqueo'); if (t - ultMarca > 5000 || av) { ultMarca = t; if (localStorage.getItem(SKEY)) marcarActividad(t); if (av) av.remove(); } };
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(ev => window.addEventListener(ev, act, { passive: true, capture: true }));
  if (localStorage.getItem(SKEY)) marcarActividad();
  /* cada segundo: aviso 30 s antes del bloqueo (cualquier toque lo cancela) y bloqueo al cumplirse el tiempo */
  setInterval(() => {
    if (ILEGIBLE) return;
    const r = restanteBloqueo(); let av = $('#avisoBloqueo');
    if (r !== null && r > 0 && r <= AVISO_BLOQUEO_MS) {
      if (!av) { av = document.createElement('div'); av.id = 'avisoBloqueo'; av.className = 'aviso-bloqueo'; av.setAttribute('role', 'alert'); document.body.appendChild(av); }
      av.innerHTML = `${ic('lock', 'sm')} <span>La pantalla se bloqueará en <b id="avisoSeg">${Math.ceil(r / 1000)}</b> s por inactividad.${$('#dlgPedido') ? ' Tu pedido en captura se guarda como borrador.' : ''} Toca la pantalla para seguir.</span>`;
      /* capa superior (popover) para quedar visible encima de un diálogo modal abierto */
      if (av.showPopover) { av.setAttribute('popover', 'manual'); try { if (av.matches(':popover-open')) av.hidePopover(); av.showPopover(); } catch (e) { /* */ } }
    } else if (av) av.remove();
    if (revisarInactividad()) { const a = $('#avisoBloqueo'); if (a) a.remove(); render(); toast('Pantalla bloqueada por inactividad'); }
  }, 1000);
  /* temporizadores de “Atiende ahora” y SLA: refresco cada minuto si no hay un diálogo abierto */
  setInterval(() => { if (document.querySelector('dialog[open]')) return; if (vista === 'resumen' || vista === 'pedidos') render(); else renderHeader(); }, 60000);
  window.addEventListener('storage', e => { if ((e.key === KEY || e.key === SKEY) && !document.querySelector('dialog[open]')) { if (e.key === KEY) { load(); migrarPins().catch(() => {}); } render(); } });
}
document.addEventListener('DOMContentLoaded', init);

/* ==========================================================================
   VERSIÓN DE PRODUCCIÓN (solo dueño) — Supabase Auth + Postgres con RLS
   - Los datos viven en la nube (tablas con Row Level Security: owner_id = auth.uid()).
   - En el navegador NO se guardan datos del negocio: solo la sesión de Supabase,
     la hora de última actividad y, mientras capturas, el borrador del pedido.
   - El PIN es un segundo candado de pantalla y se verifica en el servidor (bcrypt).
   - Sin conexión NO se edita (política elegida: bloquear, no encolar). Ver README.
   Este archivo se carga DESPUÉS de los módulos de v3 y reemplaza funciones.
   ========================================================================== */
const PROD = true;
const CONF_APP = Object.freeze(Object.assign({}, window.MOBSTAR_CONFIG || {}));
const TABLAS = ['productos', 'kits', 'clientes', 'pedidos', 'pagos', 'movimientos', 'gastos', 'cortes'];
const NO_AJUSTES = new Set(TABLAS.concat(['bitacora', 'usuarios', 'demo', 'demoPrevio']));
const MAX_BITACORA = 20000, LOTE = 200, LOTE_BYTES = 1500000;
let SB = null, AUTH = null, PIN_OK = false, PIN_INFO = null, REMOTO_LISTO = false, CARGANDO = false;
let CONFIRMADO = null, OFFLINE = typeof navigator !== 'undefined' && navigator.onLine === false;
let ESTADO_APP = 'inicio', ERROR_CONFIG = '', ERROR_INICIO = '', RECHAZOS = 0, PENDIENTES = 0;
let COLA = Promise.resolve(), OBJETIVO = null, ULTIMO_ERROR_SYNC = null;
const REF_WEB = {}; /* ref → { s: origen } de los códigos PEDIDO-WEB leídos */

/* ---------- configuración (config.js) ---------- */
function decodificarJWT(k) { try { const p = String(k).split('.')[1]; return JSON.parse(atob(p.replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; } }
function revisarConfig() {
  const url = String(CONF_APP.SUPABASE_URL || '').trim(), key = String(CONF_APP.SUPABASE_ANON_KEY || '').trim();
  if (!url || !key || /PEGA_AQUI|TU-PROYECTO/i.test(url + key)) return 'Falta llenar config.js con SUPABASE_URL y SUPABASE_ANON_KEY.';
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)) return 'SUPABASE_URL debe ser https://<tu-proyecto>.supabase.co (solo HTTPS).';
  /* nunca una llave secreta en el navegador */
  if (/^sb_secret_/i.test(key)) return 'Pusiste una llave SECRETA en config.js. Bórrala de inmediato y usa la llave pública (anon / publishable). Si ya se publicó, rótala en Supabase.';
  const j = decodificarJWT(key);
  if (j && j.role && j.role !== 'anon') return `La llave de config.js tiene rol “${j.role}”. Solo se permite la llave pública anon. Si es la service_role, rótala en Supabase.`;
  if (!j && !/^sb_publishable_/i.test(key)) return 'SUPABASE_ANON_KEY no parece una llave pública de Supabase (anon o sb_publishable_…).';
  if (location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return 'Este panel solo funciona por HTTPS.';
  return '';
}
const RECUPERAR_EN_URL = new URLSearchParams((location.hash || '').replace(/^#/, ''));
function crearCliente() {
  ERROR_CONFIG = revisarConfig();
  if (ERROR_CONFIG) return null;
  if (!window.supabase || !window.supabase.createClient) { ERROR_CONFIG = 'No se cargó vendor/supabase.js.'; return null; }
  return window.supabase.createClient(String(CONF_APP.SUPABASE_URL).replace(/\/$/, ''), CONF_APP.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: RECUPERAR_EN_URL.get('type') === 'recovery', storageKey: 'mobstar-auth' }
  });
}
const sbOk = async p => { const { data, error } = await p; if (error) throw error; return data; };
const esNoAutorizado = e => !!e && (e.code === '42501' || /no autorizado|permission denied|row-level security/i.test(e.message || ''));
const esErrorRed = e => !!e && (/failed to fetch|networkerror|network request failed|load failed|fetch/i.test(e.message || '') || (typeof navigator !== 'undefined' && navigator.onLine === false));
const msgError = e => esErrorRed(e) ? 'sin conexión con el servidor' : (e && (e.message || e.error_description)) || String(e);

/* ---------- usuario: solo el dueño autenticado y con PIN verificado ---------- */
function usuarioDueno() { return { id: AUTH.user.id, nombre: (PIN_INFO && PIN_INFO.nombre) || 'Dueño', rol: 'dueno', activo: true, comisionPct: null, email: AUTH.user.email || '' }; }
function usuario() {
  if (USUARIO_FORZADO) return USUARIO_FORZADO;
  if (AUTH && PIN_OK && REMOTO_LISTO && db.usuarios[0] && db.usuarios[0].id === AUTH.user.id) return db.usuarios[0];
  return INVITADO;
}
/* los PIN locales de v3 no existen aquí: el PIN está en el servidor */
async function migrarPins() { return 0; }
async function intentarPin() { return { ok: false, msg: 'El PIN se verifica en el servidor.' }; }

/* ---------- armado del estado en memoria ---------- */
/* usuarios de respaldos (asesores, dueño anterior): solo nombres, para mostrar quién hizo qué. Nunca PIN. */
function historicosDe(j, previos = []) {
  const m = new Map(previos.map(u => [u.id, u.nombre]));
  const add = arr => (Array.isArray(arr) ? arr : []).forEach(u => { if (u && u.id && !m.has(u.id)) m.set(String(u.id).slice(0, 100), String(u.nombre || '').slice(0, 120)); });
  add(j.usuarios); if (j.demoPrevio) add(j.demoPrevio.usuarios); add(j.usuariosHistoricos);
  return [...m].map(([id, nombre]) => ({ id, nombre }));
}
function armarDB(raw) {
  const j = Object.assign({}, raw);
  const hist = historicosDe(j);
  delete j.usuarios; delete j.demoPrevio; delete j.demo;
  const d = sanitizeDB(j);
  d.demo = false; delete d.demoPrevio;
  d.usuariosHistoricos = hist.filter(h => !AUTH || h.id !== AUTH.user.id);
  d.usuarios = [usuarioDueno()].concat(d.usuariosHistoricos.map(h => ({ id: h.id, nombre: h.nombre, rol: 'historico', activo: false, comisionPct: null })));
  /* ids únicos y válidos en cada tabla (la llave en la nube es owner_id + id) */
  TABLAS.concat(['bitacora']).forEach(t => { const vistos = new Set(); d[t] = d[t].filter(x => x && typeof x === 'object'); d[t].forEach(x => { let id = String(x.id || '').slice(0, 100); if (!id) id = uid(); while (vistos.has(id)) id = (id.slice(0, 90) + '-' + uid().slice(-6)); x.id = id; vistos.add(id); }); });
  return d;
}
function ajustesDe(d) { const a = {}; Object.keys(d).forEach(k => { if (!NO_AJUSTES.has(k)) a[k] = d[k]; }); delete a.pin; delete a.pinHash; return a; }
function filasDe(d) {
  const f = {};
  TABLAS.forEach(t => { f[t] = new Map(d[t].map(x => [x.id, JSON.stringify(x)])); });
  f.ajustes = JSON.stringify(ajustesDe(d));
  f.bitacora = new Set(d.bitacora.map(b => b.id));
  return f;
}

/* ---------- leer todo de la nube (paginado) ---------- */
async function leerTabla(t) {
  const out = []; const desc = t === 'bitacora';
  for (let i = 0; ; i += 1000) {
    let q = SB.from(t).select('id,data');
    q = desc ? q.order('t', { ascending: false }).order('id', { ascending: false }) : q.order('id', { ascending: true });
    const filas = await sbOk(q.range(i, i + 999));
    out.push(...filas.map(x => x.data));
    if (filas.length < 1000 || (desc && out.length >= MAX_BITACORA)) break;
  }
  return desc ? out.slice(0, MAX_BITACORA).reverse() : out;
}
async function cargarRemoto() {
  CARGANDO = true;
  try {
    const res = {};
    await Promise.all(TABLAS.concat(['bitacora']).map(async t => { res[t] = await leerTabla(t); }));
    const aj = await sbOk(SB.from('ajustes').select('data').maybeSingle());
    const raw = Object.assign({}, aj ? aj.data : {}, res);
    db = armarDB(raw);
    CONFIRMADO = filasDe(db);
    if (!aj) CONFIRMADO.ajustes = null; /* primer uso: la configuración inicial se sube en el siguiente guardado */
    /* pedidos corregidos al cargar (Cobrado con saldo): se marcan como pendientes para que el siguiente guardado los suba */
    (db._reparados || []).forEach(r => { CONFIRMADO.pedidos.delete(r.pedidoId); CONFIRMADO.bitacora.delete(r.bitacoraId); });
    ULTIMO_GUARDADO = JSON.stringify(db);
    REMOTO_LISTO = true; OFFLINE = false;
    return !aj;
  } finally { CARGANDO = false; marcarSync(); }
}

/* ---------- guardar: diferencia contra lo confirmado y sube solo lo que cambió ---------- */
function rechazarCambio(msg) {
  RECHAZOS++;
  /* el borrador del pedido en captura se conserva (como en el bloqueo por inactividad) */
  document.querySelectorAll('dialog[open]').forEach(d => { d.dataset.bloqueo = '1'; });
  if (REMOTO_LISTO && CONFIRMADO) revertirCambios();
  toast(msg, true, true);
}
function save() {
  if (PAUSA_GUARDADO) return true;
  if (!AUTH || !REMOTO_LISTO || !PIN_OK) { RECHAZOS++; toast('No se guardó: inicia sesión y desbloquea con tu PIN.', true); return false; }
  if (OFFLINE || navigator.onLine === false) { OFFLINE = true; rechazarCambio('Sin conexión: el cambio NO se guardó (se deshizo). Sin internet el panel es de solo lectura; si capturabas un pedido, quedó como borrador.'); pintarOffline(); return false; }
  const txt = JSON.stringify(db);
  ULTIMO_GUARDADO = txt;
  OBJETIVO = filasDe(db);
  PENDIENTES++; marcarSync();
  COLA = COLA.then(empujar).catch(falloSync).finally(() => { PENDIENTES = Math.max(0, PENDIENTES - 1); marcarSync(); });
  return true;
}
function lotes(filas) {
  const out = []; let cur = [], bytes = 0;
  filas.forEach(f => { const b = JSON.stringify(f.data).length; if (cur.length && (cur.length >= LOTE || bytes + b > LOTE_BYTES)) { out.push(cur); cur = []; bytes = 0; } cur.push(f); bytes += b; });
  if (cur.length) out.push(cur);
  return out;
}
async function empujar() {
  for (let vuelta = 0; vuelta < 5; vuelta++) {
    const obj = OBJETIVO; if (!obj || !CONFIRMADO) return;
    const base = CONFIRMADO, dueno = AUTH.user.id;
    for (const t of TABLAS) {
      const ups = []; obj[t].forEach((j, id) => { if (base[t].get(id) !== j) ups.push({ owner_id: dueno, id, data: JSON.parse(j) }); });
      const dels = [...base[t].keys()].filter(id => !obj[t].has(id));
      for (const l of lotes(ups)) { await sbOk(SB.from(t).upsert(l, { onConflict: 'owner_id,id' })); l.forEach(f => base[t].set(f.id, obj[t].get(f.id))); }
      for (let i = 0; i < dels.length; i += LOTE) { const ids = dels.slice(i, i + LOTE); await sbOk(SB.from(t).delete().in('id', ids)); ids.forEach(id => base[t].delete(id)); }
    }
    if (base.ajustes !== obj.ajustes) { await sbOk(SB.from('ajustes').upsert({ owner_id: dueno, data: JSON.parse(obj.ajustes) }, { onConflict: 'owner_id' })); base.ajustes = obj.ajustes; }
    /* bitácora: solo se agrega (en la nube no se puede editar ni borrar) */
    const nuevos = db.bitacora.filter(b => obj.bitacora.has(b.id) && !base.bitacora.has(b.id)).map(b => ({ owner_id: dueno, id: b.id, data: b }));
    for (const l of lotes(nuevos)) { await sbOk(SB.from('bitacora').upsert(l, { onConflict: 'owner_id,id', ignoreDuplicates: true })); l.forEach(f => base.bitacora.add(f.id)); }
    if (OBJETIVO === obj) { ULTIMO_ERROR_SYNC = null; return; }
  }
}
async function falloSync(e) {
  console.warn('sync', e);
  ULTIMO_ERROR_SYNC = e; RECHAZOS++;
  if (esNoAutorizado(e) && !esErrorRed(e)) { toast('La nube rechazó el cambio: esta sesión no tiene permiso. Vuelve a iniciar sesión.', true, true); await cerrarSesion(true); return; }
  document.querySelectorAll('dialog[open]').forEach(d => { d.dataset.bloqueo = '1'; d.close(); });
  try {
    await cargarRemoto();
    toast(`No se guardó el último cambio (${msgError(e)}). Se recargó lo que está guardado en la nube; si capturabas un pedido quedó como borrador.`, true, true);
  } catch (e2) {
    OFFLINE = true; pintarOffline();
    toast(`No se guardó el último cambio (${msgError(e)}). Sin conexión: el panel queda en solo lectura hasta que vuelva internet.`, true, true);
  }
  render();
}
/* espera a que la nube confirme todo lo pendiente; lanza error si algo falló */
async function esperarSync() { const n = RECHAZOS; await COLA; if (RECHAZOS !== n) throw new Error('No se pudo guardar en la nube: ' + msgError(ULTIMO_ERROR_SYNC)); }

/* si guardarPedido no pudo guardar (sin conexión), el editor no debe cerrarse ni borrar el borrador */
guardarPedido = (orig => function (o, esNuevo, motivo) {
  if (motivo && /PEDIDO-WEB/.test(motivo)) { o.tipoVenta = 'whatsapp'; const x = REF_WEB[o.ref]; if (x && x.s === 'shopify') o.canal = 'shopify'; }
  const n = RECHAZOS; const res = orig.call(this, o, esNuevo, motivo);
  if (RECHAZOS !== n) throw new Error('No se guardó (sin conexión). Tu captura quedó como borrador y se reabre cuando vuelva internet.');
  return res;
})(guardarPedido);
/* el código PEDIDO-WEB puede traer s:'shopify' (botón de la tienda Shopify) */
parsePedidosWeb = (orig => function (txt) { const arr = orig(txt); arr.forEach(j => { if (j.r) REF_WEB[j.r] = { s: j.s || '' }; }); return arr; })(parsePedidosWeb);

/* ---------- indicador de sincronización y modo sin conexión ---------- */
function marcarSync() {
  let p = document.getElementById('syncPill');
  if (!p) { if (!document.body) return; p = document.createElement('div'); p.id = 'syncPill'; p.className = 'sync-pill'; p.setAttribute('role', 'status'); document.body.appendChild(p); }
  const visible = AUTH && PIN_OK && REMOTO_LISTO;
  p.classList.toggle('hidden', !visible);
  if (!visible) return;
  const st = OFFLINE ? 'off' : PENDIENTES ? 'sync' : 'ok';
  p.dataset.st = st;
  p.textContent = st === 'off' ? 'Sin conexión · solo lectura' : st === 'sync' ? 'Guardando en la nube…' : 'Guardado en la nube';
}
function pintarOffline() {
  const on = !!(OFFLINE && AUTH && PIN_OK && REMOTO_LISTO);
  document.body.classList.toggle('sin-conexion', on);
  let b = document.getElementById('bnOffline');
  if (on && !b) { b = document.createElement('div'); b.id = 'bnOffline'; b.className = 'offline-b'; b.setAttribute('role', 'alert'); b.innerHTML = `${ic('alert')}<span><b>Sin conexión.</b> Para no perder ni duplicar datos, el panel no permite editar sin internet: lo que ves es lo último guardado en la nube. Se reactiva solo al volver la conexión.</span>`; document.body.appendChild(b); }
  if (!on && b) b.remove();
  marcarSync();
}
async function alVolverConexion() {
  if (!AUTH || !PIN_OK) { OFFLINE = false; pintarOffline(); if (ESTADO_APP === 'sinred') arrancar(); return; }
  try { await COLA; if (document.querySelector('dialog[open]')) { OFFLINE = false; } else { await cargarRemoto(); } OFFLINE = false; pintarOffline(); render(); toast('Conexión recuperada'); }
  catch (e) { OFFLINE = true; pintarOffline(); }
}

/* ---------- bloqueo por inactividad (el PIN se vuelve a pedir; los datos se quitan de la pantalla y de memoria) ---------- */
function revisarInactividad(ahora = Date.now()) {
  const min = Number(cfg().autoBloqueoMin) || 0;
  if (!min || USUARIO_FORZADO || !PIN_OK) return false;
  const ult = Number(localStorage.getItem(AKEY)) || ahora;
  if (ahora - ult < min * 60000) return false;
  document.querySelectorAll('dialog[open]').forEach(d => { d.dataset.bloqueo = '1'; d.close(); });
  log('sesion', AUTH.user.id, 'Bloqueo por inactividad', `${min} min sin actividad`); save();
  bloquearPantalla(false);
  return true;
}
function restanteBloqueo(ahora = Date.now()) {
  const min = Number(cfg().autoBloqueoMin) || 0; if (!min || USUARIO_FORZADO || !PIN_OK) return null;
  const ult = Number(localStorage.getItem(AKEY)) || ahora;
  return min * 60000 - (ahora - ult);
}
function bloquearPantalla(registrar = true) {
  if (registrar && PIN_OK && REMOTO_LISTO) { log('sesion', AUTH.user.id, 'Pantalla bloqueada', usuario().nombre); save(); }
  document.querySelectorAll('dialog[open]').forEach(d => { d.dataset.bloqueo = '1'; d.close(); });
  PIN_OK = false;
  /* los datos salen de memoria cuando termine de subir lo pendiente; al desbloquear se vuelven a leer de la nube */
  COLA.then(() => { if (!PIN_OK) { REMOTO_LISTO = false; CONFIRMADO = null; db = sanitizeDB(null); db.usuarios = []; } });
  pintarOffline(); render();
}
function vaciarEstado() {
  PIN_OK = false; REMOTO_LISTO = false; CONFIRMADO = null; PIN_INFO = null; AUTH = null; OBJETIVO = null;
  db = sanitizeDB(null); db.usuarios = [];
}
async function cerrarSesion(forzado = false, global = false) {
  if (!forzado && PIN_OK && REMOTO_LISTO) { log('sesion', AUTH.user.id, 'Cierre de sesión', usuario().nombre); save(); try { await COLA; } catch (e) { /* */ } }
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  borrarBorrador();
  try { if (SB) await SB.auth.signOut(global ? { scope: 'global' } : undefined); } catch (e) { /* sin red: la sesión local se borra igual */ }
  try { Object.keys(localStorage).filter(k => k.startsWith('mobstar-auth')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* */ }
  vaciarEstado(); ESTADO_APP = 'listo'; pintarOffline(); render();
}

/* ---------- arranque: configuración → sesión → ¿es la cuenta dueña? → PIN → datos ---------- */
async function arrancar() {
  if (!SB) { ESTADO_APP = 'config'; render(); return; }
  ESTADO_APP = 'inicio'; render();
  try {
    const { data } = await SB.auth.getSession();
    AUTH = data && data.session ? data.session : null;
    if (AUTH) await trasLogin(); else { ESTADO_APP = 'listo'; render(); }
  } catch (e) { ERROR_INICIO = msgError(e); ESTADO_APP = 'sinred'; render(); }
}
async function trasLogin() {
  try { PIN_INFO = await sbOk(SB.rpc('pin_estado')); ESTADO_APP = 'listo'; }
  catch (e) {
    if (esNoAutorizado(e) && !esErrorRed(e)) { const em = AUTH && AUTH.user ? AUTH.user.email : ''; try { await SB.auth.signOut(); } catch (x) { /* */ } vaciarEstado(); ESTADO_APP = 'noDueno'; ERROR_INICIO = em; render(); return; }
    ERROR_INICIO = msgError(e); ESTADO_APP = 'sinred'; render(); return;
  }
  render();
}
async function trasPin() {
  PIN_OK = true; marcarActividad();
  ESTADO_APP = 'datos'; render();
  try {
    const primerUso = await cargarRemoto();
    ESTADO_APP = 'listo';
    log('sesion', AUTH.user.id, primerUso ? 'Primer inicio en la nube' : 'Inicio de sesión', usuario().nombre); save();
    pintarOffline(); render();
    toast('Sesión: ' + usuario().nombre);
  } catch (e) { PIN_OK = false; ERROR_INICIO = msgError(e); ESTADO_APP = 'sinred'; render(); }
}

/* ---------- candado: pantallas de configuración, login, PIN ---------- */
function estadoCandado() {
  if (typeof RECUPERACION !== 'undefined' && RECUPERACION && RECUPERACION.pantalla) return RECUPERACION.pantalla;
  if (USUARIO_FORZADO) return null;
  if (ESTADO_APP === 'config') return 'config';
  if (ESTADO_APP === 'inicio') return 'inicio';
  if (ESTADO_APP === 'sinred') return 'sinred';
  if (ESTADO_APP === 'noDueno') return 'noDueno';
  if (!AUTH) return 'login';
  if (!PIN_INFO) return 'inicio';
  if (!PIN_INFO.tienePin) return 'crear';
  if (!PIN_OK) return 'pin';
  if (!REMOTO_LISTO) return 'datos';
  return null;
}
const AVISO_PIN_PROD = 'Tu correo y contraseña protegen los datos en la nube; el PIN es un <b>candado de pantalla</b> extra en este equipo y se verifica en el servidor.';
function pinOk(v) { return /^\d{4,8}$/.test(v); }
function msgPin(x) {
  if (x.sinPin) return 'Aún no hay PIN.';
  if (x.bloqueadoHasta) return `Demasiados intentos. Espera hasta las ${new Date(x.bloqueadoHasta).toLocaleTimeString(LOC(), { hour: '2-digit', minute: '2-digit' })}.`;
  if (x.restantes !== undefined) return `PIN incorrecto. Te quedan ${x.restantes} intento${x.restantes === 1 ? '' : 's'}.`;
  return x.error || 'No se pudo verificar el PIN.';
}
function renderCandado() {
  const st = estadoCandado();
  let el = $('#lockscreen');
  document.body.classList.toggle('bloqueado', !!st);
  if (!st) { if (el) el.remove(); return false; }
  if (!el) { el = document.createElement('div'); el.id = 'lockscreen'; el.className = 'lockscreen'; document.body.appendChild(el); }
  const clave = st + '|' + ERROR_INICIO + '|' + ERROR_CONFIG;
  if (el.dataset.st === clave) return true;
  el.dataset.st = clave; el.dataset.estado = st;
  const card = h => `<div class="lk-card"><div class="lk-logo">${logoHTML()}</div>${h}</div>`;
  if (st === 'config') {
    el.innerHTML = card(`<h2>Falta configurar</h2><p class="lk-msg" id="cfgMsg" role="alert">${esc(ERROR_CONFIG)}</p><p class="muted">Edita el archivo <code>config.js</code> del sitio publicado (ver README-despliegue.md, paso “config.js”).</p>`);
  } else if (st === 'inicio' || st === 'datos') {
    el.innerHTML = card(`<h2>${st === 'datos' ? 'Cargando tus datos…' : 'Conectando…'}</h2><p class="muted">Un momento.</p>`);
  } else if (st === 'sinred') {
    el.innerHTML = card(`<h2>Sin conexión</h2><p class="muted">El panel necesita internet para entrar y para guardar (tus datos están en la nube, no en este equipo).</p><p class="lk-msg" role="alert">${esc(ERROR_INICIO)}</p><button class="btn" id="lkRetry" style="width:100%;margin-top:14px">Reintentar</button>`);
    $('#lkRetry', el).onclick = () => { ERROR_INICIO = ''; if (AUTH && PIN_INFO && PIN_OK) trasPin(); else if (AUTH && PIN_INFO) { ESTADO_APP = 'listo'; render(); } else arrancar(); };
  } else if (st === 'noDueno') {
    el.innerHTML = card(`<h2>Sin acceso</h2><p class="lk-msg" role="alert" id="lkNoDueno">La cuenta ${esc(ERROR_INICIO || '')} no es la cuenta dueña de este panel. Se cerró la sesión.</p><button class="btn" id="lkVolver" style="width:100%;margin-top:14px">Entrar con otra cuenta</button>`);
    $('#lkVolver', el).onclick = () => { ESTADO_APP = 'listo'; ERROR_INICIO = ''; render(); };
  } else if (st === 'login') {
    el.innerHTML = card(`<h2>Entrar</h2><p class="muted">Panel Mobstar. Usa el correo y la contraseña de tu cuenta (dueño o empleado).</p>
      <form id="lkForm" autocomplete="on"><label class="f">Correo</label><input type="email" id="lkEmail" autocomplete="username" required>
      <label class="f">Contraseña</label><input type="password" id="lkPass" autocomplete="current-password" required>
      <p class="lk-msg" id="lkMsg" role="alert"></p>
      <button class="btn" id="lkEntrar" type="submit" style="width:100%;margin-top:14px">Entrar</button></form>
      <button class="btn sec" id="lkOlvideClave" type="button" style="width:100%;margin-top:12px">¿Olvidaste tu contraseña?</button>
      <p class="hint" style="margin-top:12px">No hay registro público: las cuentas las da de alta el dueño. Conexión cifrada (HTTPS).</p>`);
    $('#lkForm', el).onsubmit = async ev => {
      ev.preventDefault();
      const b = $('#lkEntrar', el); b.disabled = true; $('#lkMsg', el).textContent = '';
      try {
        const d = await sbOk(SB.auth.signInWithPassword({ email: $('#lkEmail', el).value.trim(), password: $('#lkPass', el).value }));
        AUTH = d.session; $('#lkPass', el).value = ''; ESTADO_APP = 'inicio'; render(); await trasLogin();
      } catch (e) { b.disabled = false; $('#lkMsg', el).textContent = esErrorRed(e) ? 'Sin conexión. Revisa tu internet.' : (/confirm/i.test(e.message || '') ? 'Falta confirmar el correo de la cuenta (ver guía).' : 'Correo o contraseña incorrectos.'); }
    };
    $('#lkOlvideClave', el).onclick = () => {
      RECUPERACION.correo = $('#lkEmail', el).value.trim();
      RECUPERACION.pantalla = 'olvideClave'; RECUPERACION.error = ''; render();
    };
    if (RECUPERACION.correo) $('#lkEmail', el).value = RECUPERACION.correo;
    if (RECUPERACION.aviso) { $('#lkMsg', el).textContent = RECUPERACION.aviso; RECUPERACION.aviso = ''; }
  } else if (st === 'olvideClave') {
    el.innerHTML = card(`<h2>Recuperar contraseña</h2>
      <p class="muted">Escribe el correo de tu cuenta del panel. Te enviaremos un enlace para crear una contraseña nueva.</p>
      <form id="recForm" novalidate><label class="f" for="recEmail">Correo</label>
      <input type="email" id="recEmail" autocomplete="email" required value="${esc(RECUPERACION.correo || '')}">
      <p class="lk-msg" id="recMsg" role="status" aria-live="polite"></p>
      <button class="btn" id="recEnviar" type="submit" style="width:100%;margin-top:14px">Enviar enlace de recuperación</button></form>
      <button class="btn sec" id="recVolver" type="button" style="width:100%;margin-top:12px">Volver a entrar</button>`);
    $('#recVolver', el).onclick = () => { RECUPERACION.correo = $('#recEmail', el).value.trim(); RECUPERACION.pantalla = ''; render(); };
    $('#recForm', el).onsubmit = async ev => {
      ev.preventDefault();
      const input = $('#recEmail', el), msg = $('#recMsg', el), b = $('#recEnviar', el);
      const email = input.value.trim();
      if (!email || !input.checkValidity()) { msg.textContent = 'Escribe un correo válido.'; input.focus(); return; }
      RECUPERACION.correo = email; b.disabled = true; msg.textContent = 'Enviando…';
      try {
        await sbOk(SB.auth.resetPasswordForEmail(email, { redirectTo: 'https://mobstarcent-sys.github.io/mobstar-juego/?recuperar=1' }));
        msg.textContent = 'Si ese correo tiene una cuenta, recibirás un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.';
      } catch (e) {
        msg.textContent = esErrorRed(e) ? 'Sin conexión. Revisa tu internet.' :
          (e && (e.status === 429 || /rate|security purposes/i.test(e.message || '')) ? 'Se enviaron varios correos. Espera unos minutos y vuelve a intentarlo.' :
          'No se pudo enviar el correo de recuperación. Inténtalo de nuevo más tarde.');
      } finally { b.disabled = false; }
    };
  } else if (st === 'nuevaClave') {
    el.innerHTML = card(`<h2>Crea tu contraseña nueva</h2>
      <p class="muted">Usa al menos 12 caracteres y escríbela dos veces.</p>
      <form id="nuevaClaveForm" autocomplete="off" novalidate>
      <label class="f" for="nuevaClave1">Contraseña nueva</label>
      <input type="password" id="nuevaClave1" autocomplete="new-password" minlength="12" required>
      <label class="f" for="nuevaClave2">Repite la contraseña nueva</label>
      <input type="password" id="nuevaClave2" autocomplete="new-password" minlength="12" required>
      <p class="lk-msg" id="nuevaClaveMsg" role="alert"></p>
      <button class="btn" id="nuevaClaveGuardar" type="submit" style="width:100%;margin-top:14px">Guardar contraseña nueva</button></form>
      <button class="btn sec" id="nuevaClaveCancelar" type="button" style="width:100%;margin-top:12px">Cancelar</button>`);
    $('#nuevaClaveCancelar', el).onclick = () => terminarRecuperacion('');
    $('#nuevaClaveForm', el).onsubmit = async ev => {
      ev.preventDefault();
      const a = $('#nuevaClave1', el).value, c = $('#nuevaClave2', el).value;
      const b = $('#nuevaClaveGuardar', el), msg = $('#nuevaClaveMsg', el);
      if (a.length < 12) { msg.textContent = 'Usa al menos 12 caracteres.'; return; }
      if (a !== c) { msg.textContent = 'Las contraseñas no coinciden.'; return; }
      b.disabled = true; msg.textContent = 'Guardando…';
      try {
        const ses = await SB.auth.getSession();
        const user = ses.data && ses.data.session && ses.data.session.user;
        if (!user || (RECUPERACION.userId && user.id !== RECUPERACION.userId)) throw new Error('El enlace de recuperación ya no es válido. Solicita otro.');
        await sbOk(SB.auth.updateUser({ password: a }));
        if (user.email) RECUPERACION.correo = user.email;
        $('#nuevaClave1', el).value = ''; $('#nuevaClave2', el).value = '';
        await terminarRecuperacion('Contraseña actualizada. Entra con tu contraseña nueva.');
      } catch (e) {
        b.disabled = false;
        msg.textContent = esErrorRed(e) ? 'Sin conexión. Revisa tu internet.' :
          (e && e.code === 'same_password' ? 'La contraseña nueva debe ser diferente de la anterior.' :
          (e && (e.message || e.error_description)) || 'No se pudo guardar la contraseña.');
      }
    };
  } else if (st === 'recuperacionError') {
    el.innerHTML = card(`<h2>No se pudo abrir el enlace</h2>
      <p class="muted">${esc(RECUPERACION.error)}</p>
      <button class="btn" id="recOtro" type="button" style="width:100%">Solicitar otro enlace</button>
      <button class="btn sec" id="recErrorVolver" type="button" style="width:100%;margin-top:12px">Volver a entrar</button>`);
    $('#recOtro', el).onclick = () => { RECUPERACION.pantalla = 'olvideClave'; render(); };
    $('#recErrorVolver', el).onclick = () => { RECUPERACION.pantalla = ''; arrancarBase(); };
  } else if (st === 'crear') {
    el.innerHTML = card(`<h2>Crea tu PIN</h2><p class="muted">Segundo candado de pantalla para este panel: de 4 a 8 dígitos. Se guarda cifrado en el servidor.</p>
      <label class="f">Tu nombre</label><input type="text" id="pinNombre" value="${esc(PIN_INFO.nombre || '')}" placeholder="Dueño" maxlength="80">
      <div class="grid2e" style="gap:10px"><div><label class="f">PIN nuevo <span class="req">*</span></label><input type="password" inputmode="numeric" maxlength="8" id="pinNuevo" autocomplete="new-password"></div><div><label class="f">Repite el PIN <span class="req">*</span></label><input type="password" inputmode="numeric" maxlength="8" id="pinNuevo2" autocomplete="new-password"></div></div>
      <p class="lk-msg" id="lkMsg" role="alert"></p>
      <button class="btn" id="pinCrear" style="width:100%;margin-top:14px">Crear PIN y entrar</button>
      <button class="btn ghost" id="lkSalir" style="width:100%;margin-top:8px">Cerrar sesión</button>
      <p class="hint" style="margin-top:12px">${AVISO_PIN_PROD}</p>`);
    $('#pinCrear', el).onclick = async () => {
      const a = $('#pinNuevo', el).value.trim(), b2 = $('#pinNuevo2', el).value.trim();
      if (!pinOk(a)) { $('#pinNuevo', el).classList.add('err'); toast('El PIN debe tener de 4 a 8 dígitos.', true); return; }
      if (a !== b2) { $('#pinNuevo2', el).classList.add('err'); toast('Los PIN no coinciden.', true); return; }
      $('#pinCrear', el).disabled = true;
      try {
        const x = await sbOk(SB.rpc('pin_fijar', { p_nuevo: a, p_actual: null, p_nombre: $('#pinNombre', el).value.trim() || null }));
        if (!x.ok) throw new Error(msgPin(x));
        PIN_INFO = await sbOk(SB.rpc('pin_estado'));
        await trasPin(); log('usuario', AUTH.user.id, 'PIN del dueño creado', 'Primer uso'); save();
      } catch (e) { $('#pinCrear', el).disabled = false; $('#lkMsg', el).textContent = msgError(e); }
    };
    $('#lkSalir', el).onclick = () => cerrarSesion(true);
  } else if (st === 'pin') {
    el.innerHTML = card(`<h2>Hola, ${esc(PIN_INFO.nombre || 'Dueño')}</h2><p class="muted">Pantalla bloqueada. Escribe tu PIN.</p>
      <div id="lkPinBox"><label class="f">PIN</label><input type="password" inputmode="numeric" maxlength="8" id="lkPin" autocomplete="off"></div>
      <p class="lk-msg" id="lkMsg" role="alert"></p>
      <button class="btn" id="lkOk" style="width:100%;margin-top:14px">Desbloquear</button>
      <div class="toolbar" style="margin-top:10px;justify-content:space-between"><button class="btn ghost sm" id="lkOlvide">¿Olvidaste tu PIN?</button><button class="btn ghost sm" id="lkSalir">Cerrar sesión</button></div>
      <div id="lkReset" class="hidden"><p class="muted" style="font-size:.82rem">Para crear un PIN nuevo vuelve a escribir la contraseña de <b>${esc(AUTH.user.email || '')}</b>.</p>
        <label class="f">Contraseña</label><input type="password" id="lkResetPass" autocomplete="current-password">
        <div class="grid2e" style="gap:10px"><div><label class="f">PIN nuevo</label><input type="password" inputmode="numeric" maxlength="8" id="lkResetPin" autocomplete="new-password"></div><div><label class="f">Repite</label><input type="password" inputmode="numeric" maxlength="8" id="lkResetPin2" autocomplete="new-password"></div></div>
        <button class="btn sec" id="lkResetOk" style="width:100%;margin-top:10px">Cambiar PIN</button></div>
      <p class="hint" style="margin-top:12px">${AVISO_PIN_PROD}</p>`);
    if (PIN_INFO.bloqueadoHasta && new Date(PIN_INFO.bloqueadoHasta) > new Date()) $('#lkMsg', el).textContent = msgPin({ bloqueadoHasta: PIN_INFO.bloqueadoHasta });
    let ocupado = false;
    const entrar = async () => {
      if (ocupado) return; const pin = $('#lkPin', el).value; if (!pin) return;
      ocupado = true; $('#lkOk', el).disabled = true;
      try {
        const x = await sbOk(SB.rpc('pin_verificar', { p_pin: pin }));
        if (x.ok) { $('#lkPin', el).value = ''; await trasPin(); return; }
        $('#lkMsg', el).textContent = msgPin(x); $('#lkPin', el).classList.add('err'); $('#lkPin', el).value = '';
      } catch (e) { $('#lkMsg', el).textContent = esNoAutorizado(e) ? 'Sesión no válida.' : msgError(e); }
      finally { ocupado = false; const b = $('#lkOk', el); if (b) b.disabled = false; }
    };
    $('#lkOk', el).onclick = entrar; $('#lkPin', el).onkeydown = e => { if (e.key === 'Enter') entrar(); };
    $('#lkSalir', el).onclick = () => cerrarSesion(true);
    $('#lkOlvide', el).onclick = () => $('#lkReset', el).classList.toggle('hidden');
    $('#lkResetOk', el).onclick = async () => {
      const a = $('#lkResetPin', el).value.trim(), b2 = $('#lkResetPin2', el).value.trim();
      if (!pinOk(a) || a !== b2) { toast('El PIN nuevo debe tener 4 a 8 dígitos y coincidir.', true); return; }
      try {
        const d = await sbOk(SB.auth.signInWithPassword({ email: AUTH.user.email, password: $('#lkResetPass', el).value }));
        AUTH = d.session; $('#lkResetPass', el).value = '';
        const x = await sbOk(SB.rpc('pin_fijar', { p_nuevo: a, p_actual: null }));
        if (!x.ok) throw new Error(msgPin(x));
        PIN_INFO = await sbOk(SB.rpc('pin_estado'));
        await trasPin(); log('usuario', AUTH.user.id, 'PIN restablecido con la contraseña'); save(); toast('PIN cambiado');
      } catch (e) { $('#lkMsg', el).textContent = esErrorRed(e) ? 'Sin conexión.' : (e.message && /PIN|intento/.test(e.message) ? e.message : 'Contraseña incorrecta.'); }
    };
    setTimeout(() => { const i = $('#lkPin'); if (i) i.focus(); }, 30);
  }
  return true;
}

/* ---------- menú del usuario: bloquear o cerrar sesión (no hay asesores en esta versión) ---------- */
function cambiarUsuario() {
  if (!PIN_OK) return;
  const u = usuario();
  const d = modal({ title: 'Tu cuenta', cls: 'narrow', body: `<dl class="kv"><dt>Nombre</dt><dd>${esc(u.nombre)}</dd><dt>Correo</dt><dd id="ucEmail">${esc(AUTH.user.email || '')}</dd><dt>Rol</dt><dd>Dueño (única cuenta)</dd></dl><p class="hint" style="margin-top:10px">${AVISO_PIN_PROD}</p>`,
    foot: `<button class="btn ghost" id="btnBloquear">${ic('lock')} Bloquear pantalla</button><span class="sp" style="flex:1"></span><button class="btn sec" id="btnSalir">Cerrar sesión</button>` });
  $('#btnBloquear', d).onclick = () => { d.close(); bloquearPantalla(true); };
  $('#btnSalir', d).onclick = () => { d.close(); cerrarSesion(false); };
}
/* ==========================================================================
   PRODUCCIÓN: Ajustes (sin usuarios/asesores), cuenta y PIN, respaldos en la nube,
   restauración sin PIN, importación de pedidos web (WhatsApp) y CSV de Shopify.
   ========================================================================== */
function renderAjustes() {
  const el = $('#v-ajustes');
  if (!esDueno()) { el.innerHTML = ''; return; }
  const subs = [['config', 'Configuración'], ['marca', 'Marca y catálogo'], ['cuenta', 'Cuenta y seguridad'], ['importar', 'Importar pedidos'], ['respaldo', 'Respaldos y CSV'], ['bitacora', 'Bitácora']];
  if (!subs.some(s => s[0] === ui.ajSub)) ui.ajSub = subs[0][0];
  el.innerHTML = `<div class="card"><h2>Tienda y respaldo <small>solo el dueño</small></h2><div class="subtabs" id="ajSubs">${subs.map(([k, n]) => `<button data-s="${k}" class="${ui.ajSub === k ? 'on' : ''}">${n}</button>`).join('')}</div><div id="ajBody"></div></div>`;
  $$('#ajSubs button', el).forEach(b => b.onclick = () => { ui.ajSub = b.dataset.s; renderAjustes(); });
  ({ config: ajConfig, marca: ajMarca, cuenta: ajCuenta, importar: ajImportar, respaldo: ajRespaldo, bitacora: ajBitacora })[ui.ajSub]($('#ajBody', el));
}
/* los asesores no existen en esta versión */
function ajUsuarios(box) { box.innerHTML = '<div class="empty">Esta versión es solo para el dueño.</div>'; }

/* ---------- cuenta y seguridad ---------- */
function ajCuenta(box) {
  box.innerHTML = `<div class="grid2e"><div>
     <div class="sec-t">Cuenta</div>
     <dl class="kv"><dt>Correo</dt><dd>${esc(AUTH.user.email || '')}</dd><dt>Rol</dt><dd>Dueño · única cuenta permitida (lista en la base de datos)</dd><dt>Datos</dt><dd>En la nube (Supabase), protegidos por fila: solo esta cuenta puede leerlos o escribirlos.</dd></dl>
     <label class="f" style="margin-top:12px">Tu nombre (se muestra en la bitácora)</label><div class="toolbar"><input type="text" id="acNombre" maxlength="80" value="${esc(usuario().nombre)}"><button class="btn sec sm" id="acNombreOk">Guardar nombre</button></div>
     <div class="sec-t">Cerrar sesión</div>
     <div class="toolbar"><button class="btn sec" id="acSalir">Cerrar sesión en este equipo</button><button class="btn danger sm" id="acSalirTodo">Cerrar sesión en todos los equipos</button></div>
     <p class="hint">Si perdiste el teléfono: cierra sesión en todos los equipos y cambia tu contraseña en Supabase (ver README).</p>
   </div><div>
     <div class="sec-t">Cambiar PIN</div>
     <div class="row r3"><div><label class="f">PIN actual</label><input type="password" inputmode="numeric" maxlength="8" id="acPinAct" autocomplete="off"></div><div><label class="f">PIN nuevo</label><input type="password" inputmode="numeric" maxlength="8" id="acPinNuevo" autocomplete="new-password"></div><div><label class="f">Repite</label><input type="password" inputmode="numeric" maxlength="8" id="acPinNuevo2" autocomplete="new-password"></div></div>
     <div class="toolbar" style="margin-top:10px"><span class="sp"></span><button class="btn" id="acPinOk">Cambiar PIN</button></div>
     <p class="hint">${AVISO_PIN_PROD} El bloqueo automático por inactividad se configura en Configuración (minutos).</p>
   </div></div>`;
  $('#acNombreOk', box).onclick = async () => {
    const n = $('#acNombre', box).value.trim(); if (!n) return;
    try { const x = await sbOk(SB.rpc('pin_nombre', { p_nombre: n })); if (x && x.ok === false) throw new Error('No se pudo'); PIN_INFO.nombre = n; db.usuarios[0].nombre = n; log('usuario', AUTH.user.id, 'Nombre del dueño cambiado', n); save(); renderHeader(); toast('Nombre guardado'); }
    catch (e) { toast(msgError(e), true); }
  };
  $('#acPinOk', box).onclick = async () => {
    const a = $('#acPinAct', box).value.trim(), n = $('#acPinNuevo', box).value.trim(), n2 = $('#acPinNuevo2', box).value.trim();
    if (!pinOk(n)) { toast('El PIN nuevo debe tener de 4 a 8 dígitos.', true); return; }
    if (n !== n2) { toast('Los PIN nuevos no coinciden.', true); return; }
    try { const x = await sbOk(SB.rpc('pin_fijar', { p_nuevo: n, p_actual: a })); if (!x.ok) { toast(msgPin(x), true); return; } ['#acPinAct', '#acPinNuevo', '#acPinNuevo2'].forEach(s => $(s, box).value = ''); log('usuario', AUTH.user.id, 'PIN del dueño cambiado'); save(); toast('PIN cambiado'); }
    catch (e) { toast(msgError(e), true); }
  };
  $('#acSalir', box).onclick = () => cerrarSesion(false);
  $('#acSalirTodo', box).onclick = async () => { const ok = await confirmar('Se cerrará la sesión en <b>todos</b> tus equipos (teléfono, computadora). Tendrás que volver a entrar con correo y contraseña.', { ok: 'Cerrar en todos', danger: true, titulo: 'Cerrar sesión en todos los equipos' }); if (ok) cerrarSesion(false, true); };
}

/* ---------- respaldos ---------- */
function datosRespaldo() {
  const data = Object.assign({ app: 'PanelOperaciones', exportado: nowISO(), origen: 'produccion' }, db);
  delete data.usuarios; delete data.demoPrevio; data.demo = false;
  return data;
}
function exportarRespaldo() {
  if (!esDueno()) { toast('Solo el dueño descarga respaldos.', true); return false; }
  descargar(`respaldo_${slug(cfg().marca.nombre)}_${todayKey()}.json`, JSON.stringify(datosRespaldo(), null, 1), 'application/json');
  db.ultimoRespaldo = nowISO(); log('respaldo', 'db', 'Respaldo descargado'); save();
  toast('Respaldo descargado');
  return true;
}
async function respaldoNube(tipo) { return sbOk(SB.rpc('respaldo_ahora', { p_tipo: tipo })); }
const kb = n => `${nfmt((Number(n) || 0) / 1024, 0)} KB`;
const TIPO_RESP = { diario: 'Diario automático', manual: 'Manual', 'antes-de-restaurar': 'Antes de restaurar / borrar' };
async function listarRespaldos(box) {
  const tb = $('#rsLista', box), st = $('#rsStorage', box);
  try {
    const rows = await sbOk(SB.from('respaldos').select('id,creado,tipo,bytes').order('creado', { ascending: false }).limit(60));
    tb.innerHTML = rows.length ? `<table class="t"><thead><tr><th>Fecha</th><th>Tipo</th><th class="n">Tamaño</th><th></th></tr></thead><tbody>${rows.map(x => `<tr><td>${fmtFecha(x.creado)}</td><td>${esc(TIPO_RESP[x.tipo] || x.tipo)}</td><td class="n">${kb(x.bytes)}</td><td><button class="btn sec sm" data-rdl="${x.id}">${ic('download')} Descargar</button></td></tr>`).join('')}</tbody></table>` : '<div class="hint">Aún no hay respaldos en la nube. El primero automático se crea esta madrugada (03:15, hora del centro de México) si activaste el respaldo diario.</div>';
    $$('[data-rdl]', tb).forEach(b => b.onclick = async () => { try { const x = await sbOk(SB.from('respaldos').select('creado,tipo,datos').eq('id', +b.dataset.rdl).single()); descargar(`respaldo_nube_${x.tipo}_${String(x.creado).slice(0, 10)}.json`, JSON.stringify(x.datos, null, 1), 'application/json'); } catch (e) { toast(msgError(e), true); } });
  } catch (e) { tb.innerHTML = `<div class="bad">No se pudo leer la lista (${esc(msgError(e))}).</div>`; }
  try {
    const dueno = AUTH.user.id;
    const objs = (await sbOk(SB.storage.from('respaldos').list(dueno, { limit: 100, sortBy: { column: 'name', order: 'desc' } }))).filter(o => o.name && /\.json$/.test(o.name));
    st.innerHTML = objs.length ? `<table class="t"><tbody>${objs.map(o => `<tr><td><code>${esc(o.name)}</code></td><td class="n">${kb(o.metadata && o.metadata.size)}</td><td><button class="btn sec sm" data-sdl="${esc(o.name)}">${ic('download')} Descargar</button></td></tr>`).join('')}</tbody></table>` : '<div class="hint">Tu carpeta privada de Storage está vacía.</div>';
    $$('[data-sdl]', st).forEach(b => b.onclick = async () => { try { const blob = await sbOk(SB.storage.from('respaldos').download(`${dueno}/${b.dataset.sdl}`)); descargar(b.dataset.sdl, await blob.text(), 'application/json'); } catch (e) { toast(msgError(e), true); } });
  } catch (e) { st.innerHTML = `<div class="bad">No se pudo leer Storage (${esc(msgError(e))}).</div>`; }
}
function ajRespaldo(box) {
  box.innerHTML = `<div class="grid2e"><div>
     <div class="sec-t">Respaldos en la nube (privados, solo tu cuenta)</div>
     <p class="muted" style="font-size:.82rem;margin:0 0 10px">Se guarda uno <b>diario automático</b> y se conservan <b>30 días</b>. No incluyen tu PIN ni tu contraseña.${db.ultimoRespaldo ? ` Última descarga a este equipo: ${fmtFecha(db.ultimoRespaldo)}.` : ''}</p>
     <div class="toolbar"><button class="btn" id="rsNube">${ic('save')} Crear respaldo en la nube ahora</button><button class="btn sec" id="rsExp">${ic('download')} Descargar respaldo a este equipo</button></div>
     <div id="rsLista" style="margin-top:10px"><div class="hint">Cargando…</div></div>
     <div class="sec-t">Copias en Storage (carpeta privada)</div>
     <div class="toolbar"><button class="btn sec sm" id="rsSubir">${ic('up')} Guardar copia actual en Storage</button></div>
     <div id="rsStorage" style="margin-top:8px"><div class="hint">Cargando…</div></div>
   </div><div>
     <div class="sec-t">Restaurar / importar archivo</div>
     <div class="pin-aviso" id="rsAvisoPinFijo">${ic('lock')} <span><b>Restaurar nunca cambia tu PIN ni tu acceso.</b> Acepta respaldos de este panel (v2/v3, también los descargados en el panel local) y de Mobstar v1 (<code>respaldo_ventas_*.json</code>, se agregan sin borrar). Antes de restaurar se guarda un respaldo automático en la nube.</span></div>
     <div class="toolbar" style="margin-top:10px"><button class="btn sec" id="rsImp">${ic('folder')} Elegir archivo…</button></div>
     <div class="sec-t">Exportar CSV (abre en Excel / Sheets)</div>
     <div class="toolbar" id="csvBtns">${['pedidos', 'articulos', 'pagos', 'productos', 'movimientos', 'gastos', 'clientes', 'bitacora'].map(t => `<button class="btn sec sm" data-csv="${t}">${ic('download')} ${t}</button>`).join('')}</div>
     <div class="sec-t">Borrar todo</div>
     <p class="muted" style="font-size:.78rem;margin:0 0 8px">Antes se guarda un respaldo en la nube y se descarga otro a este equipo. La configuración y la bitácora se conservan.</p>
     <div class="toolbar"><button class="btn danger sm" id="rsWipe">${ic('trash')} Respaldar y borrar todos los datos</button></div>
   </div></div>`;
  $('#rsExp', box).onclick = exportarRespaldo;
  $('#rsNube', box).onclick = async () => { const b = $('#rsNube', box); b.disabled = true; try { await esperarSync(); await respaldoNube('manual'); log('respaldo', 'db', 'Respaldo en la nube creado'); save(); toast('Respaldo guardado en la nube'); listarRespaldos(box); } catch (e) { toast('No se pudo crear el respaldo: ' + msgError(e), true); } finally { b.disabled = false; } };
  $('#rsSubir', box).onclick = async () => {
    try {
      await esperarSync();
      const nombre = `${AUTH.user.id}/manual-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
      await sbOk(SB.storage.from('respaldos').upload(nombre, new Blob([JSON.stringify(datosRespaldo())], { type: 'application/json' }), { contentType: 'application/json', upsert: false }));
      log('respaldo', 'db', 'Copia guardada en Storage', nombre.split('/')[1]); save(); toast('Copia guardada en Storage'); listarRespaldos(box);
    } catch (e) { toast('No se pudo subir: ' + msgError(e), true); }
  };
  $('#rsImp', box).onclick = () => { const fi = $('#fileIn'); fi.value = ''; fi.onchange = () => { const f = fi.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = async () => { try { await importarArchivo(JSON.parse(rd.result)); } catch (e) { toast(e.message || 'Archivo inválido', true); } }; rd.readAsText(f); }; fi.click(); };
  $$('[data-csv]', box).forEach(b => b.onclick = () => exportCSV(b.dataset.csv));
  $('#rsWipe', box).onclick = async () => {
    const rr = await confirmar('Esto borra pedidos, productos, clientes, pagos, gastos y cortes <b>de la nube</b>. Antes se guarda un respaldo en la nube y se descarga otro a este equipo. La configuración y la bitácora se conservan. Escribe el motivo para continuar.', { ok: 'Respaldar y borrar', danger: true, motivo: true, titulo: 'Borrar todos los datos' }); if (!rr) return;
    try { await esperarSync(); await respaldoNube('antes-de-restaurar'); } catch (e) { toast('No se pudo respaldar en la nube: no se borró nada. ' + msgError(e), true); return; }
    if (!exportarRespaldo()) return;
    const n = { pedidos: db.pedidos.length, productos: db.productos.length, pagos: db.pagos.length };
    const keep = { config: db.config, bitacora: db.bitacora, folio: db.folio, ultimoRespaldo: db.ultimoRespaldo, usuariosHistoricos: db.usuariosHistoricos };
    db = armarDB(Object.assign(emptyDB(), keep));
    log('respaldo', 'db', 'Datos borrados', `${n.pedidos} pedidos, ${n.productos} productos, ${n.pagos} pagos · respaldo previo en la nube y descargado`, rr.motivo); save();
    try { await esperarSync(); toast('Datos borrados (respaldo previo guardado)'); } catch (e) { toast(e.message, true); }
    render();
  };
  listarRespaldos(box);
}

/* Restaurar: reemplaza los datos del negocio; NUNCA toca PIN, contraseña ni sesión.
   Los usuarios del respaldo (asesores, PIN de v2/v3) se descartan: solo quedan sus nombres para la bitácora. */
async function importarArchivo(j) {
  if (!esDueno()) throw new Error('Solo el dueño restaura o importa respaldos.');
  if (!j || typeof j !== 'object' || Array.isArray(j)) throw new Error('Archivo no reconocido.');
  if (OFFLINE || navigator.onLine === false) throw new Error('Sin conexión: no se puede restaurar.');
  if (esV1(j)) {
    const ok = await confirmar(`Este es un respaldo de <b>Mobstar v1</b> (${j.productos.length} productos, ${j.pedidos.length} pedidos). Se <b>agregará</b> a los datos actuales sin borrar nada. Antes se guarda un respaldo en la nube.`, { ok: 'Migrar datos v1', titulo: 'Migración desde v1' }); if (!ok) return;
    if (!ok) return;
    await esperarSync();
    try { await respaldoNube('antes-de-restaurar'); } catch (e) { throw new Error('No se pudo guardar el respaldo previo en la nube; no se migró nada. ' + msgError(e)); }
    const res = migrarV1(j); await esperarSync(); render(); reporteMigracion(res); return;
  }
  if (j.app === 'PanelOperaciones' || j.schema === 2) {
    if (j.demo) throw new Error('Este respaldo tiene cargados los datos de demostración. Quita la demostración en el panel local y vuelve a descargar el respaldo.');
    const nUs = (Array.isArray(j.usuarios) ? j.usuarios.length : 0);
    const ok = await confirmar(`Restaurar este respaldo <b>reemplaza todos los datos del negocio en la nube</b> (${j.pedidos ? j.pedidos.length : 0} pedidos, ${j.productos ? j.productos.length : 0} productos). Antes se guarda automáticamente un respaldo en la nube.<br><br><span id="rsAvisoPin">${ic('lock', 'sm')} <b>Los PIN y las cuentas no se restauran:</b> tu correo, tu contraseña y tu PIN actuales se conservan.${nUs ? ` Los ${nUs} usuario(s) del respaldo (asesores / PIN de la versión local) se descartan; solo se guardan sus nombres para la bitácora.` : ''}</span>`, { ok: 'Restaurar', danger: true, titulo: 'Restaurar respaldo' });
    if (!ok) return;
    await esperarSync();
    try { await respaldoNube('antes-de-restaurar'); } catch (e) { throw new Error('No se pudo guardar el respaldo previo en la nube; no se restauró nada. ' + msgError(e)); }
    const exportado = j.exportado || '';
    const bitActual = db.bitacora, histActual = db.usuariosHistoricos || [];
    const limpio = JSON.parse(JSON.stringify(j));
    delete limpio.app; delete limpio.exportado; delete limpio.origen;
    limpio.usuariosHistoricos = historicosDe(limpio, histActual);
    delete limpio.usuarios; delete limpio.demoPrevio;
    db = armarDB(limpio);
    const ids = new Set(db.bitacora.map(b => b.id));
    db.bitacora = bitActual.filter(b => !ids.has(b.id)).concat(db.bitacora).sort((a, b) => String(a.t).localeCompare(String(b.t)));
    if (exportado) db.ultimoRespaldo = exportado;
    log('respaldo', 'db', 'Respaldo restaurado', `respaldo del ${exportado ? fmtFecha(exportado) : 'fecha desconocida'} · ${db.pedidos.length} pedidos · ${db.productos.length} productos · PIN y cuenta no restaurados (se conservan los actuales)${nUs ? ` · ${nUs} usuario(s) del respaldo descartados` : ''}`);
    save();
    await esperarSync();
    render(); toast('Respaldo restaurado · tu PIN y tu acceso no cambiaron'); return;
  }
  throw new Error('No es un respaldo de este panel ni de Mobstar v1.');
}

/* ---------- importar: WhatsApp (PEDIDO-WEB) y CSV de pedidos de Shopify ---------- */
function ajImportar(box) {
  box.innerHTML = `<div class="sec-t">Pedido de WhatsApp (código PEDIDO-WEB)</div>
   <p class="muted" style="margin:0 0 12px;font-size:.84rem">Pega el mensaje de WhatsApp que generó la tienda (contiene <code>PEDIDO-WEB:v1:…:FIN</code>). Entra como <b>Enviado, sin confirmar</b> y tipo de venta <b>Apartar por WhatsApp</b>.</p>
   <textarea id="imTxt" rows="5" placeholder="Pega aquí el mensaje completo…"></textarea>
   <div class="toolbar" style="margin-top:10px"><span class="sp"></span><button class="btn" id="imLeer">${ic('inbox')} Leer pedido</button></div><div id="imPrev"></div>
   <div class="sec-t">Pedidos pagados en Shopify (CSV)</div>
   <p class="muted" style="margin:0 0 12px;font-size:.84rem">En Shopify: <b>Pedidos → Exportar → CSV para Excel</b>. Cada pedido entra con tipo de venta <b>Pago directo</b>, canal Shopify y su pago (Mercado Pago u otro). Los que ya importaste (mismo número #) se omiten; los cancelados no se importan.</p>
   <div class="toolbar"><input type="file" id="shCsv" accept=".csv,text/csv"><span class="sp"></span></div><div id="shPrev"></div>`;
  $('#imLeer', box).onclick = () => previewImport(box, $('#imTxt', box).value);
  $('#shCsv', box).onchange = () => { const f = $('#shCsv', box).files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { previewShopify($('#shPrev', box), String(rd.result)); $('#shCsv', box).value = ''; }; rd.readAsText(f); };
}
/* ==========================================================================
   PRODUCCIÓN: importación del CSV de pedidos de Shopify (Pedidos → Exportar)
   Columnas usadas: Name, Email, Financial Status, Paid at, Created at, Cancelled at, Subtotal, Shipping,
   Total, Discount Amount, Lineitem quantity/name/price/sku, Billing/Shipping Name, Phone, Shipping Address1/City,
   Notes, Payment Method, Payment Reference, Id. Un pedido con varios artículos ocupa varias filas.
   ========================================================================== */
function parseCSV(txt) {
  const rows = []; let row = [], cur = '', q = false;
  txt = String(txt || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  const head = (rows.shift() || []).map(h => h.trim());
  return rows.filter(r0 => r0.some(x => x.trim() !== '')).map(r0 => Object.fromEntries(head.map((h, i) => [h, (r0[i] || '').trim()])));
}
function fechaShopify(s) { if (!s) return ''; const m = String(s).match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)\s*([+-]\d{2}):?(\d{2})?$/); const d = m ? new Date(`${m[1]}T${m[2].length === 5 ? m[2] + ':00' : m[2]}${m[3]}:${m[4] || '00'}`) : new Date(s); return isNaN(d) ? '' : d.toISOString(); }
function metodoShopify(s) {
  const t = norm(s); const mets = cfg().metodosPago;
  const busca = re => (mets.find(m => re.test(norm(m.nombre)) && !m.msi) || {}).id;
  if (/mercado ?pago/.test(t)) return busca(/mercado ?pago/) || 'mercadopago';
  if (/transfer|spei|bank|deposit/.test(t)) return busca(/transfer/) || 'transferencia';
  if (/cash|efectivo|contra ?entrega|cod\b/.test(t)) return busca(/efectivo/) || 'efectivo';
  return busca(/mercado ?pago/) || (mets[0] || {}).id || 'mercadopago';
}
function pedidosShopify(txt) {
  const filas = parseCSV(txt);
  if (!filas.length || !('Name' in filas[0]) || !('Lineitem name' in filas[0])) throw new Error('No parece un CSV de pedidos de Shopify (faltan columnas Name / Lineitem name).');
  const porNombre = new Map();
  filas.forEach(f => { const n = f.Name; if (!n) return; if (!porNombre.has(n)) porNombre.set(n, { cab: f, lineas: [] }); const g = porNombre.get(n); if (!g.cab['Financial Status'] && f['Financial Status']) g.cab = Object.assign({}, f, g.cab); g.lineas.push(f); });
  return [...porNombre.values()].map(({ cab, lineas }) => {
    const ref = 'SHOPIFY-' + String(cab.Name).replace(/^#/, '');
    const fin = norm(cab['Financial Status']);
    return {
      ref, nombre: cab.Name, cliente: cab['Billing Name'] || cab['Shipping Name'] || cab.Email || 'Cliente Shopify', telefono: cab.Phone || cab['Shipping Phone'] || cab['Billing Phone'] || '',
      email: cab.Email || '', creado: fechaShopify(cab['Created at']) || nowISO(), pagadoEn: fechaShopify(cab['Paid at']),
      pagado: /^paid|partially_paid|pagado/.test(fin), estadoPago: cab['Financial Status'] || '', cancelado: !!cab['Cancelled at'] || /refunded|voided|reembols|anulad/.test(fin),
      total: r2(num(cab.Total)), envio: r2(num(cab.Shipping)), descuento: r2(num(cab['Discount Amount'])), metodo: metodoShopify(cab['Payment Method'] || cab['Payment Gateway'] || ''), metodoTxt: cab['Payment Method'] || '',
      referencia: cab['Payment Reference'] || cab['Payment ID'] || cab.Id || '', notas: cab.Notes || '', direccion: [cab['Shipping Address1'] || cab['Shipping Street'], cab['Shipping City']].filter(Boolean).join(', '),
      lineas: lineas.filter(l => l['Lineitem name']).map(l => ({ nombre: l['Lineitem name'], sku: l['Lineitem sku'] || '', cantidad: Math.max(1, Math.trunc(num(l['Lineitem quantity']) || 1)), precio: r2(num(l['Lineitem price'])) }))
    };
  });
}
function previewShopify(box, txt) {
  let arr;
  try { arr = pedidosShopify(txt); } catch (e) { box.innerHTML = `<div class="bad">${esc(e.message)}</div>`; return; }
  const est = arr.map(s => ({ s, dup: db.pedidos.find(o => o.ref === s.ref) }));
  const nuevos = est.filter(x => !x.dup && !x.s.cancelado);
  box.innerHTML = `<table class="t" style="margin-top:10px" id="shTabla"><thead><tr><th>Pedido</th><th>Cliente</th><th>Artículos</th><th class="n">Total</th><th>Pago</th><th></th></tr></thead><tbody>${est.map(({ s, dup }) => `<tr data-ref="${esc(s.ref)}"><td>${esc(s.nombre)}<br><span class="s">${fmtFecha(s.creado)}</span></td><td>${esc(s.cliente)}</td><td>${s.lineas.map(l => `${l.cantidad}× ${esc(l.nombre)}${matchProducto(l.sku, l.nombre) ? '' : ' <span class="warn">(sin vincular)</span>'}`).join('<br>')}</td><td class="n">${money(s.total, 1)}</td><td>${esc(s.estadoPago || '—')}${s.metodoTxt ? ' · ' + esc(s.metodoTxt) : ''}</td><td>${dup ? `<span class="muted">Ya importado (${esc(dup.folio)})</span>` : s.cancelado ? '<span class="muted">Cancelado: se omite</span>' : '<span class="ok">Nuevo</span>'}</td></tr>`).join('')}</tbody></table>
   <div class="toolbar" style="margin-top:10px"><span class="muted" style="font-size:.8rem">${plural(nuevos.length, 'pedido nuevo')} de ${arr.length}</span><span class="sp"></span><button class="btn" id="shImportar" ${nuevos.length ? '' : 'disabled'}>${ic('check')} Importar ${plural(nuevos.length, 'pedido')}</button></div><div id="shRes"></div>`;
  $('#shImportar', box).onclick = async () => {
    $('#shImportar', box).disabled = true;
    const res = importarShopify(nuevos.map(x => x.s));
    try { await esperarSync(); } catch (e) { toast(e.message, true); }
    $('#shRes', box).innerHTML = `<div class="${res.errores.length ? 'warn' : 'ok'}" id="shResumen" style="margin-top:8px">${plural(res.creados.length, 'pedido importado')}${res.pagos ? ` · ${plural(res.pagos, 'pago registrado')}` : ''}${res.errores.length ? ` · ${res.errores.length} con error: ${res.errores.map(esc).join('; ')}` : ''}</div>`;
    renderHeader();
  };
}
function importarShopify(lista) {
  const res = { creados: [], pagos: 0, errores: [] };
  lista.forEach(s => {
    if (db.pedidos.some(o => o.ref === s.ref)) return;
    try {
      const items = s.lineas.map(l => { const p = matchProducto(l.sku, l.nombre); const [nom, vari] = String(l.nombre).split(' - '); return { id: uid(), productoId: p ? p.id : null, sku: p ? p.sku : l.sku, nombre: p ? nombreProd(p) : nom, variante: p ? (vari || '') : (vari || ''), categoria: p ? p.categoria : 'accesorios', cantidad: l.cantidad, precio: l.precio, costo: p ? costoRef(p) : 0, descuento: 0, kit: '', ventaCruzada: false, unidades: [] }; });
      if (!items.length) throw new Error('sin artículos');
      const o = { id: uid(), cliente: s.cliente, telefono: s.telefono, canal: cfg().canales.some(c => c.id === 'shopify') ? 'shopify' : 'tienda', asesor: '', tipoVenta: 'directo', estado: 'enviado', entrega: s.direccion ? 'domicilio' : 'recoger', zona: '', direccion: s.direccion, items, descuentoExtra: s.descuento, envioCobrado: s.envio, envioCostoReal: 0, ventaIphoneRelacionada: '', fuenteCampana: 'Shopify', notas: [s.notas, s.email ? 'Correo: ' + s.email : ''].filter(Boolean).join(' · '), ref: s.ref, creadoEn: s.creado, es_prueba: !!db.modoPrueba, stockAplicado: { q: {}, u: [] } };
      guardarPedido(o, true, `Importado de Shopify (${s.nombre})`);
      res.creados.push(o.folio);
      if (s.pagado) {
        const monto = Math.min(r2(s.total), saldo(o));
        if (monto > 0) { try { registrarPago(o, { monto, metodo: s.metodo, comision: comisionSugerida(s.metodo, monto) || 0, referencia: `Shopify ${s.nombre}${s.referencia ? ' · ' + s.referencia : ''}`, fecha: s.pagadoEn || s.creado, nota: 'Pagado en el checkout de Shopify' }); res.pagos++; } catch (e) { res.errores.push(`${s.nombre}: pago no registrado (${e.message})`); } }
      }
    } catch (e) { res.errores.push(`${s.nombre}: ${e.message}`); }
  });
  log('importar', 'shopify', 'CSV de Shopify importado', `${res.creados.length} pedidos · ${res.pagos} pagos${res.errores.length ? ' · ' + res.errores.length + ' errores' : ''}`); save();
  return res;
}
/* ==========================================================================
   PRODUCCIÓN: arranque (reemplaza init de la versión local)
   ========================================================================== */
/* la demostración no existe en producción (los datos reales viven en la nube) */
function cargarDemo() { toast('La demostración solo existe en el panel local.', true); }
function quitarDemo() { toast('La demostración solo existe en el panel local.', true); }
render = (orig => function () { orig(); const bd = $('#btnDemoInicio'); if (bd && !bd.closest('#lockscreen')) { const t = bd.closest('.toolbar') || bd; t.remove(); } else if (bd) { const o = bd.previousElementSibling; if (o && o.classList.contains('lk-or')) o.remove(); const h = bd.nextElementSibling; if (h && h.classList.contains('hint')) h.remove(); bd.remove(); } marcarSync(); })(render);

function init() {
  try { SB = crearCliente(); } catch (e) { SB = null; ERROR_CONFIG = e.message; }
  db = sanitizeDB(null); db.usuarios = [];
  $$('#tabs button').forEach(b => b.onclick = () => go(b.dataset.v));
  $('#btnNuevo').onclick = () => editarPedido();
  $('#fab').onclick = () => editarPedido();
  $('#btnImport').onclick = dlgImportar;
  $('#userChip').onclick = cambiarUsuario;
  document.addEventListener('keydown', e => { if (e.key === 'n' && (e.ctrlKey || e.metaKey) && e.altKey && esDueno() && !OFFLINE) { e.preventDefault(); editarPedido(); } });
  $('#tabs').addEventListener('scroll', tabsFade, { passive: true });
  window.addEventListener('resize', tabsFade);
  /* inactividad: cualquier interacción cuenta (se anota cada 5 s como máximo) */
  let ultMarca = 0;
  const act = () => { if (!PIN_OK) return; const t = Date.now(); const av = $('#avisoBloqueo'); if (t - ultMarca > 5000 || av) { ultMarca = t; marcarActividad(t); if (av) av.remove(); } };
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(ev => window.addEventListener(ev, act, { passive: true, capture: true }));
  setInterval(() => {
    const r0 = restanteBloqueo(); let av = $('#avisoBloqueo');
    if (r0 !== null && r0 > 0 && r0 <= AVISO_BLOQUEO_MS) {
      if (!av) { av = document.createElement('div'); av.id = 'avisoBloqueo'; av.className = 'aviso-bloqueo'; av.setAttribute('role', 'alert'); document.body.appendChild(av); }
      av.innerHTML = `${ic('lock', 'sm')} <span>La pantalla se bloqueará en <b id="avisoSeg">${Math.ceil(r0 / 1000)}</b> s por inactividad.${$('#dlgPedido') ? ' Tu pedido en captura se guarda como borrador.' : ''} Toca la pantalla para seguir.</span>`;
      if (av.showPopover) { av.setAttribute('popover', 'manual'); try { if (av.matches(':popover-open')) av.hidePopover(); av.showPopover(); } catch (e) { /* */ } }
    } else if (av) av.remove();
    if (revisarInactividad()) { const a = $('#avisoBloqueo'); if (a) a.remove(); toast('Pantalla bloqueada por inactividad'); }
  }, 1000);
  setInterval(() => { if (!esDueno() || document.querySelector('dialog[open]')) return; if (vista === 'resumen' || vista === 'pedidos') render(); else renderHeader(); }, 60000);
  /* conexión */
  window.addEventListener('offline', () => { OFFLINE = true; pintarOffline(); });
  window.addEventListener('online', () => { alVolverConexion(); });
  /* al volver a la app: leer cambios hechos en otro equipo (si no hay nada abierto ni pendiente) */
  let ultLectura = Date.now();
  const refrescar = async () => {
    if (document.hidden || !PIN_OK || !REMOTO_LISTO || OFFLINE || PENDIENTES || document.querySelector('dialog[open]') || Date.now() - ultLectura < 15000) return;
    ultLectura = Date.now();
    try { await COLA; if (PENDIENTES || document.querySelector('dialog[open]')) return; await cargarRemoto(); render(); } catch (e) { if (esErrorRed(e)) { OFFLINE = true; pintarOffline(); } }
  };
  document.addEventListener('visibilitychange', refrescar);
  window.addEventListener('focus', refrescar);
  /* sesión: cierre en otra pestaña / token vencido */
  if (SB) SB.auth.onAuthStateChange((ev, ses) => {
    if (ev === 'SIGNED_OUT') { if (AUTH) { document.querySelectorAll('dialog[open]').forEach(d => { d.dataset.bloqueo = '1'; d.close(); }); vaciarEstado(); ESTADO_APP = 'listo'; pintarOffline(); setTimeout(render, 0); } }
    else if ((ev === 'TOKEN_REFRESHED' || ev === 'USER_UPDATED') && ses) AUTH = ses;
  });
  window.addEventListener('beforeunload', e => { if (PENDIENTES) { e.preventDefault(); e.returnValue = ''; } });
  /* PWA: el service worker guarda solo la interfaz (nunca datos ni respuestas de Supabase) */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(e => console.warn('SW', e.message));
  if (!SB) { ESTADO_APP = 'config'; render(); return; }
  arrancar();
}
/* ==========================================================================
   PRODUCCIÓN: MODO SENCILLO (predeterminado)
   Inicio con 3 botones grandes (Cobrar, Agregar producto, Ver cómo voy),
   asistente de cobro en 3 pasos, alta rápida de producto y lenguaje claro.
   Todo lo demás vive en "Más opciones" o en el modo completo (nada se borra).
   ========================================================================== */
const MODO_KEY = KEY + '.modo';
const VISTAS_SENCILLAS = ['inicio', 'comovoy', 'mas'];
function modoSencillo() { try { return localStorage.getItem(MODO_KEY) !== 'completo'; } catch (e) { return true; } }
function fijarModo(sencillo) {
  try { localStorage.setItem(MODO_KEY, sencillo ? 'sencillo' : 'completo'); } catch (e) { /* */ }
  aplicarModo();
  go(sencillo ? 'inicio' : 'resumen');
  toast(sencillo ? 'Modo sencillo: solo lo esencial' : 'Modo completo: todas las secciones');
}
function aplicarModo() {
  const s = modoSencillo();
  document.body.classList.toggle('modo-sencillo', s);
  const chk = $('#modoChk'); if (chk) chk.checked = !s;
  const bk = $('#sbBack');
  if (bk) { bk.classList.toggle('hidden', !(s && vista !== 'inicio' && PIN_OK && !estadoCandado())); const t = $('#sbBackT'); if (t) t.textContent = ({ comovoy: 'Cómo voy', mas: 'Más opciones', resumen: 'Tablero', pedidos: 'Pedidos', productos: 'Productos', clientes: 'Clientes', finanzas: 'Finanzas', ajustes: 'Tienda y respaldo' })[vista] || ''; }
}
/* lenguaje claro en modo sencillo (detalle de pedido, listas): solo cambia textos visibles */
const PALABRAS_CLARAS = { 'Saldo': 'Te falta cobrar', 'Saldo pendiente': 'Te falta cobrar', 'Utilidad bruta': 'Lo que ganaste', 'Utilidad': 'Lo que ganaste', 'SKU': 'Código', 'Pagado': 'Ya te pagó', 'Por cobrar': 'Te falta cobrar' };
function aclararTextos(root) {
  if (!modoSencillo() || !root) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && /^(INPUT|TEXTAREA|SELECT|OPTION|SCRIPT|STYLE)$/.test(n.parentElement.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const cambios = [];
  while (tw.nextNode()) { const n = tw.currentNode, t = n.nodeValue.trim(); if (!t) continue; if (PALABRAS_CLARAS[t]) cambios.push([n, n.nodeValue.replace(t, PALABRAS_CLARAS[t])]); else if (/^SKU\b/.test(t)) cambios.push([n, n.nodeValue.replace(/^(\s*)SKU/, '$1Código')]); }
  cambios.forEach(([n, v]) => { n.nodeValue = v; });
}
let _aclarando = false;
function vigilarTextos() {
  const obs = new MutationObserver(ms => {
    if (_aclarando || !modoSencillo()) return;
    _aclarando = true;
    try { const rs = new Set(); ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) rs.add(n.closest('dialog') || n); })); rs.forEach(r => { if (r.closest && (r.closest('dialog') || r.closest('main'))) aclararTextos(r); }); }
    finally { _aclarando = false; }
  });
  obs.observe(document.body, { childList: true, subtree: true });
}

/* ---------- armado de la interfaz sencilla (una vez) ---------- */
function prepSencillo() {
  if ($('#v-inicio')) return;
  const main = $('main');
  VISTAS_SENCILLAS.forEach(v => { const s = document.createElement('section'); s.className = 'view'; s.id = 'v-' + v; main.prepend(s); });
  const bk = document.createElement('div'); bk.id = 'sbBack'; bk.className = 'sb-back hidden';
  bk.innerHTML = `<button class="btn sec sm" id="sbBackBtn">${ic('back')} Inicio</button><span id="sbBackT"></span>`;
  main.parentNode.insertBefore(bk, main);
  $('#sbBackBtn').onclick = () => go('inicio');
  const acts = $('.acts');
  if (acts) {
    const sw = document.createElement('label'); sw.className = 'modo-sw'; sw.id = 'modoSw'; sw.title = 'Muestra todas las secciones (pedidos, finanzas, inventario, configuración)';
    sw.innerHTML = `<input type="checkbox" id="modoChk" role="switch" aria-label="Modo completo"><span class="sw" aria-hidden="true"></span><span class="tx">Modo completo</span>`;
    acts.prepend(sw);
    $('#modoChk').onchange = e => fijarModo(!e.target.checked);
  }
  Object.assign(VISTAS_EXTRA, { inicio: renderInicio, comovoy: renderComoVoy, mas: renderMas });
  vigilarTextos();
}
render = (orig => function () { orig(); aplicarModo(); })(render);
document.addEventListener('DOMContentLoaded', () => {
  prepSencillo();
  if (modoSencillo() && vista === 'resumen') vista = 'inicio';
  aplicarModo(); go(vista);
  setInterval(() => { if (!PIN_OK || document.querySelector('dialog[open]')) return; if (vista === 'inicio' || vista === 'comovoy') render(); }, 60000);
});

/* ---------- utilidades de periodo (hora de Ciudad de México / zona configurada) ---------- */
function rangoSemana() { const h = todayKey(); const dow = new Date(h + 'T12:00:00Z').getUTCDay(); return [addDays(h, -((dow + 6) % 7)), h]; }
function faltaCobrarEn(a, b) { return r2(sum(vendidos(a, b), o => saldo(o))); }
const ayuda = t => `<p class="sb-help">${ic('info', 'sm')}<span>${t}</span></p>`;

/* ---------- INICIO ---------- */
function renderInicio() {
  const el = $('#v-inicio'); if (!esDueno()) { el.innerHTML = ''; return; }
  const hoy = todayKey(), k = kpis(hoy, hoy), falta = faltaCobrarEn(hoy, hoy), u = usuario();
  const ult = db.pedidos.filter(o => real(o) && CONF.has(o.estado)).sort((a, b) => String(b.creadoEn).localeCompare(String(a.creadoEn))).slice(0, 5);
  el.innerHTML = `<div class="sb-home">
    <div class="sb-hola"><h2>Hola${u.nombre ? ', ' + esc(u.nombre.split(' ')[0]) : ''}</h2><p>¿Qué quieres hacer?</p></div>
    <div class="sb-big">
      <button class="sb-btn sb-cobrar" id="sbCobrar">${ic('cash')}<b>Cobrar</b><span>Registra una venta y cómo te pagaron</span></button>
      <button class="sb-btn" id="sbAgregar">${ic('plus')}<b>Agregar producto</b><span>Da de alta lo que vas a vender</span></button>
      <button class="sb-btn" id="sbComoVoy">${ic('trend')}<b>Ver cómo voy</b><span>Ventas, lo que ganaste y lo que te falta cobrar</span></button>
    </div>
    <div class="sb-hoy" id="sbHoy"><span>Hoy</span><div><b>${money0(k.vendido)}</b><small>vendiste</small></div><div><b>${money0(k.utilidad)}</b><small>ganaste</small></div><div class="${falta > 0.009 ? 'warn' : ''}"><b>${money0(falta)}</b><small>te falta cobrar</small></div></div>
    ${ult.length ? `<div class="sb-card"><h3>Últimas ventas</h3><div class="sb-list">${ult.map(o => { const s = saldo(o); return `<button class="sb-row" data-o="${o.id}"><span><b>${esc(o.cliente)}</b><small>${esc(o.folio)} · ${esc(itemsTxt(o))}</small></span><span class="r"><b>${money0(total(o))}</b>${s > 0.009 ? `<small class="warn">Te falta ${money0(s)}</small>` : `<small class="ok">${esc(EST[o.estado].n)}</small>`}</span></button>`; }).join('')}</div></div>` : `<div class="sb-card sb-vacio">Aún no hay ventas. Toca <b>Cobrar</b> para registrar la primera.</div>`}
    <button class="btn sec sb-masbtn" id="sbMas">${ic('list')} Más opciones</button>
  </div>`;
  $('#sbCobrar', el).onclick = () => abrirCobrar();
  $('#sbAgregar', el).onclick = () => agregarProductoSencillo();
  $('#sbComoVoy', el).onclick = () => go('comovoy');
  $('#sbMas', el).onclick = () => go('mas');
  $$('[data-o]', el).forEach(b => b.onclick = () => abrirDetalle(b.dataset.o));
}

/* ---------- VER CÓMO VOY ---------- */
function renderComoVoy() {
  const el = $('#v-comovoy'); if (!esDueno()) { el.innerHTML = ''; return; }
  const hoy = todayKey(), [lun] = rangoSemana();
  const bloque = (id, titulo, sub, a, b) => {
    const k = kpis(a, b), falta = faltaCobrarEn(a, b);
    return `<div class="sb-card" id="${id}"><h3>${titulo} <small>${sub}</small></h3><div class="sb-kpis">
      <div><small>Vendiste</small><b data-k="vendido">${money0(k.vendido)}</b><span>${k.pedidos} ${k.pedidos === 1 ? 'venta' : 'ventas'}</span></div>
      <div class="ok"><small>Lo que ganaste</small><b data-k="utilidad">${money0(k.utilidad)}</b><span>ya sin costo ni comisiones</span></div>
      <div><small>Cobraste</small><b data-k="cobrado">${money0(k.cobrado)}</b><span>dinero que te entró</span></div>
      <div class="${falta > 0.009 ? 'warn' : ''}"><small>Te falta cobrar</small><b data-k="falta">${money0(falta)}</b><span>de lo que vendiste</span></div>
    </div></div>`;
  };
  const pc = porCobrar().sort((a, b) => b.dias - a.dias), tot = r2(sum(pc, x => x.saldo));
  el.innerHTML = `<div class="sb-home">
    <div class="sb-hola"><h2>¿Cómo voy?</h2><p>Hora de Ciudad de México. No cuenta pedidos de prueba.</p></div>
    ${bloque('cvHoy', 'Hoy', fmtDia(hoy), hoy, hoy)}
    ${bloque('cvSemana', 'Esta semana', `${fmtDia(lun)} – ${fmtDia(hoy)}`, lun, hoy)}
    <div class="sb-card" id="cvPend"><h3>Te falta cobrar en total <b class="${tot > 0.009 ? 'warn' : 'ok'}">${money0(tot)}</b></h3>
      ${pc.length ? `<div class="sb-list">${pc.map(x => `<button class="sb-row" data-o="${x.o.id}"><span><b>${esc(x.o.cliente)}</b><small>${esc(x.o.folio)} · ${x.dias < 1 ? 'de hoy' : 'hace ' + x.dias + (x.dias === 1 ? ' día' : ' días')}${x.o.telefono ? ' · ' + esc(x.o.telefono) : ''}</small></span><span class="r"><b class="warn">${money0(x.saldo)}</b><small>Registrar pago ›</small></span></button>`).join('')}</div>` : '<p class="sb-vacio">Nadie te debe. ¡Todo cobrado!</p>'}
    </div>
    ${ayuda('“Lo que ganaste” = lo que vendiste menos lo que te costó, comisiones y envíos que pagaste.')}
  </div>`;
  $$('[data-o]', el).forEach(b => b.onclick = () => abrirDetalle(b.dataset.o));
}

/* ---------- MÁS OPCIONES ---------- */
function renderMas() {
  const el = $('#v-mas'); if (!esDueno()) { el.innerHTML = ''; return; }
  const ops = [
    ['Ventas', [
      ['pedidos', 'receipt', 'Pedidos', 'Todas tus ventas, estados, entregas y saldos', () => go('pedidos')],
      ['nuevoCompleto', 'note', 'Nuevo pedido con todas las opciones', 'Envío, descuentos, kits, campaña y más', () => editarPedido()],
      ['importar', 'inbox', 'Importar pedido de WhatsApp o tienda', 'Pega el mensaje del pedido web', () => dlgImportar()],
      ['clientes', 'users', 'Clientes', 'Quién te compra y cuánto te debe', () => go('clientes')],
      ['tablero', 'chart', 'Tablero completo', 'Todos los indicadores del negocio', () => go('resumen')]]],
    ['Inventario', [
      ['catalogo', 'box', 'Productos', 'Tu catálogo completo: precios, fotos y estado', () => { ui.prodSub = 'catalogo'; go('productos'); }],
      ['unidades', 'phone', 'Equipos con IMEI / serie', 'Cada iPhone o Apple Watch con su número', () => { ui.prodSub = 'unidades'; go('productos'); }],
      ['movimientos', 'swap', 'Movimientos de inventario', 'Entradas, ventas, ajustes y mermas', () => { ui.prodSub = 'movimientos'; go('productos'); }],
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
var RECUPERACION = { pantalla: '', correo: '', aviso: '', error: '', userId: '' };
const RECUPERAR_FLAG = 'mobstar-recuperar-clave';

function marcarRecuperacion(activa) {
  try {
    if (activa) sessionStorage.setItem(RECUPERAR_FLAG, RECUPERACION.userId || '1');
    else sessionStorage.removeItem(RECUPERAR_FLAG);
  } catch (e) { /* sin almacenamiento de sesión */ }
}
async function terminarRecuperacion(aviso) {
  try { await SB.auth.signOut({ scope: 'local' }); } catch (e) { /* */ }
  marcarRecuperacion(false);
  vaciarEstado();
  RECUPERACION.pantalla = ''; RECUPERACION.userId = ''; RECUPERACION.aviso = aviso;
  try { history.replaceState(null, '', location.pathname + '#juego'); } catch (e) { /* */ }
  ESTADO_APP = 'listo'; render();
}
try {
  const pendiente = sessionStorage.getItem(RECUPERAR_FLAG);
  if (pendiente) { RECUPERACION.pantalla = 'nuevaClave'; RECUPERACION.userId = pendiente === '1' ? '' : pendiente; }
} catch (e) { /* */ }

const RECUPERAR_QUERY = new URLSearchParams(location.search);
const ES_RECUPERACION = RECUPERAR_EN_URL.get('type') === 'recovery';
const ES_ERROR_RECUPERACION = RECUPERAR_QUERY.has('recuperar') && !!(RECUPERAR_EN_URL.get('error') || RECUPERAR_EN_URL.get('error_code') || RECUPERAR_QUERY.get('error') || RECUPERAR_QUERY.get('error_code'));

if (SB) SB.auth.onAuthStateChange((ev, ses) => {
  if (ev === 'PASSWORD_RECOVERY' && ses) {
    RECUPERACION.pantalla = 'nuevaClave';
    RECUPERACION.userId = ses.user.id;
    PIN_OK = false;
    marcarRecuperacion(true);
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* */ }
    setTimeout(render, 0);
  }
});

let recuperacionProcesada = false;
const arrancarBase = arrancar;
arrancar = async function () {
  if (SB && ((!recuperacionProcesada && (ES_RECUPERACION || ES_ERROR_RECUPERACION)) || RECUPERACION.pantalla === 'nuevaClave')) {
    recuperacionProcesada = true;
    if (ES_ERROR_RECUPERACION && RECUPERACION.pantalla !== 'nuevaClave') {
      try { history.replaceState(null, '', location.pathname); } catch (e) { /* */ }
      RECUPERACION.pantalla = 'recuperacionError';
      RECUPERACION.error = 'El enlace venció o ya se usó. Solicita otro enlace de recuperación.';
      render(); return;
    }
    const init = await SB.auth.initialize();
    const { data } = await SB.auth.getSession();
    const ses = data && data.session;
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* */ }
    if (!init.error && ses && (!RECUPERACION.userId || RECUPERACION.userId === ses.user.id)) {
      AUTH = ses;
      RECUPERACION.userId = ses.user.id;
      RECUPERACION.pantalla = 'nuevaClave';
      marcarRecuperacion(true);
      render(); return;
    }
    marcarRecuperacion(false);
    RECUPERACION.pantalla = 'recuperacionError';
    RECUPERACION.error = 'El enlace venció o ya no es válido. Solicita otro enlace de recuperación.';
    render(); return;
  }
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
  if (typeof RECUPERACION !== 'undefined' && RECUPERACION && RECUPERACION.pantalla && ESTADO_APP === 'empleado') {
    const app = document.getElementById('empApp'); if (app) app.remove();
    document.body.classList.remove('emp-modo');
  } else if ((ESTADO_APP === 'empleado' && AUTH) || ESTADO_APP === 'empleadoClave') { const l = $('#lockscreen'); if (l) l.remove(); document.body.classList.remove('bloqueado'); empRender(); return; }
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
  const accVisibles = ls => { const vistos = new Set(); return ls.filter(c => { if (!String(c.unidad_id || '').match(/^inv20261230-(ucable|uugreen)-/)) return true; const k = String(c.unidad_id).replace(/-u[^-]*$/, ''); if (vistos.has(k)) return false; vistos.add(k); return true; }); };
  const card = c => `<article class="emp-card emp-prod">
    <div class="emp-prod-f">${empFotoMini(c, 'emp-foto-cat')}</div>
    <div class="emp-prod-b"><div class="emp-card-t"><b>${esc(c.nombre || c.modelo)}</b>${c.asignado_a_mi ? empTag('Asignado a ti', 'info') : ''}${c.en_venta ? empTag('Venta por confirmar', 'warn') : ''}${c.asignado_otro ? empTag('Asignado a otra persona', 'muted') : ''}${/^inv20261230-(ucable|uugreen)-/.test(String(c.unidad_id || '')) ? empTag(EMP.catalogo.filter(x => String(x.unidad_id).replace(/-u[^-]*$/, '') === String(c.unidad_id).replace(/-u[^-]*$/, '')).length + ' disponibles', 'info') : ''}${/^inv20261230-c[0-9]+-/.test(String(c.unidad_id || '')) ? empTag('Consigna', 'info') : ''}</div>
      <p class="emp-meta">${[c.capacidad, c.color, c.condicion, c.compania ? 'Compañía: ' + c.compania.trim() : '', c.bateria !== null && c.bateria !== undefined ? 'Batería ' + c.bateria + '%' : '', c.serie_fin ? 'IMEI …' + c.serie_fin : ''].filter(Boolean).map(esc).join(' · ')}</p>
      <div class="emp-card-f"><span class="emp-precio">${empMx(c.precio_publico)}<small>precio base · tú pones el precio de venta</small></span>
      <div class="emp-acts"><button class="emp-btn sec" data-det="${esc(c.unidad_id)}">Detalles</button><button class="emp-btn" data-cob="${esc(c.unidad_id)}" ${empVendible(c) ? '' : 'disabled'}>${ic('cash')} Cobrar</button></div></div></div></article>`;
  v.innerHTML = `<div class="sb-home emp-home">
    <div class="emp-head"><h2 class="emp-h">Catálogo</h2><button class="emp-btn" id="ctAgregar">${ic('plus')} Agregar equipo</button></div>
    <p class="emp-sub">${accVisibles(EMP.catalogo).length === EMP.catalogo.length ? EMP.catalogo.length + (EMP.catalogo.length === 1 ? ' equipo disponible' : ' equipos disponibles') : accVisibles(EMP.catalogo).length + ' productos (' + EMP.catalogo.length + ' piezas)'} en inventario.</p>
    <div class="emp-filtros"><input type="search" id="ctQ" placeholder="Buscar modelo, color, capacidad…" value="${esc(f.q)}">
      <select id="ctCond"><option value="">Todos los estados</option>${conds.map(c => `<option ${c === f.cond ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
    ${lista.length ? `<div class="emp-grid">${accVisibles(lista).map(card).join('')}</div>` : '<p class="emp-vacio">No hay equipos que coincidan.</p>'}
    ${EMP.altas.length ? `<div class="sb-card"><h3>Equipos que agregaste</h3><div class="sb-list">${EMP.altas.slice(0, 20).map(a => { const [t, k] = EMP_EST_ALTA[a.estado] || [a.estado, 'muted']; return `<div class="sb-row emp-row"><span><b>${esc(a.modelo)} ${esc(a.capacidad)} ${esc(a.color)}</b><small>…${esc(a.serie_fin)} · ${empFechaCorta(a.creado)}${a.estado === 'rechazada' && a.motivo ? ' · ' + esc(a.motivo) : ''}</small></span><span class="r"><b>${empMx(a.precio_publico)}</b>${empTag(t, k)}${a.estado === 'pendiente' ? `<button class="emp-link" data-calta="${esc(a.id)}">Cancelar</button>` : ''}</span></div>`; }).join('')}</div></div>` : ''}
    <button class="btn sec sb-masbtn" id="ctPedir" style="white-space:normal;max-width:100%;height:auto;min-height:44px">${ic('inbox')} ¿Un cliente pide algo que no está? Pedir equipo al dueño</button>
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
