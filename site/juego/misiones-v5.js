/* Juego Mobstar v5 - Misiones diarias: base fija + variedad rotativa */
window.JM = window.JM || {};
(function (JM) {
'use strict';

const A = ['asesor', 'encargado', 'asesor_externo'];
const D = ['dueno'];
JM.BUCKETS_V5 = {
  asesor: { contenido: 'Contenido', clientes: 'Clientes', crecimiento: 'Crecimiento' },
  dueno: { crecimiento: 'Crecimiento', contenido_servicio: 'Contenido o Servicio' }
};
JM.CATEGORIAS.crecimiento = 'Crecimiento';
JM.CATEGORIAS.servicio = 'Servicio';

function base() {
  const out = [];
  const viejo = {};
  JM.plantillasBase().forEach(t => { viejo[t.id] = t; });
  function add(plan, grupo, bucket, id, titulo, paso, extra) {
    const o = viejo[id] || {};
    const cat = bucket === 'contenido_servicio' ? ((extra && extra.categoria) || 'contenido') : (bucket || o.categoria || 'registro');
    out.push(Object.assign({
      id, titulo, paso, categoria: cat, puntos: grupo === 'fija' ? 15 : 20,
      accion: cat === 'contenido' ? 'historia' : 'seguimiento',
      frecuencia: grupo === 'miercoles' ? 'miercoles' : 'diaria',
      evidencia: 'palomita', dificultad: 1, nivelMin: 'novato',
      roles: (plan === 'dueno' ? D : A).slice(),
      foto: o.foto || JM.MODELOS[out.length % JM.MODELOS.length].img,
      activa: true, ejemplo: o.ejemplo || '', plan, grupo, bucket: bucket || '', ordenV5: out.length + 1
    }, extra || {}));
  }
  // Mario y asesores: fijas
  add('asesor','fija','contenido','hist_wa','Sube historias de WhatsApp de los equipos de hoy','Sube a tus estados de WhatsApp los equipos disponibles hoy, con precio y batería.',{foto:'img/real-17pm.jpg'});
  add('asesor','fija','clientes','seg_24h','Da seguimiento a quienes preguntaron precio ayer','Escribe a las personas que ayer pidieron precio y todavía no compran.',{puntos:20});
  add('asesor','fija','clientes','registro','Anota las ventas y apartados del día','Registra cada venta y cada apartado de hoy con modelo, precio y forma de pago.',{categoria:'registro'});
  add('asesor','fija','','quiz','Pregunta del día','Responde en un minuto tres preguntas sobre el iPhone del día.',{categoria:'aprendizaje',accion:'quiz',evidencia:'quiz'});

  // Contenido
  add('asesor','rotativa','contenido','r_reel','Graba un reel de un equipo','Graba un video vertical corto mostrando un equipo disponible y publica en Instagram o TikTok.',{accion:'reel'});
  add('asesor','rotativa','contenido','r_foto','Toma la foto de catálogo de un equipo','Limpia un equipo y toma fotos claras de frente, atrás y costado para el catálogo.',{soloTienda:false});
  add('asesor','rotativa','contenido','r_historia','Publica una historia con una idea nueva','Haz una encuesta, una pregunta o un tip rápido en tus historias.',{ejemplo:viejo.hist_ig.ejemplo});
  add('asesor','rotativa','contenido','r_testimonio','Pide un testimonio a un cliente','Pide a un cliente satisfecho una foto, un video corto o unas palabras sobre su compra y pide permiso para publicarlo.');
  add('asesor','rotativa','contenido','r_antes','Muestra un antes y después','Graba cómo llega un equipo y cómo queda después de revisarlo y limpiarlo.');
  add('asesor','miercoles','contenido','grabacion','Grabación de la semana','Graba clips verticales de equipos, entregas y unboxing para los videos de toda la semana.',{puntos:35,accion:'reel',roles:['asesor','encargado','asesor_externo']});

  // Clientes
  add('asesor','rotativa','clientes','r_resena','Pide una reseña en Google','Pide a un cliente que ya recibió su equipo que nos deje una reseña en Google.',{accion:'resena',ejemplo:viejo.postventa.ejemplo});
  add('asesor','rotativa','clientes','r_chat','Reactiva un chat anterior','Escribe a un cliente que dejó de contestar hace más de una semana y ofrécele algo que le pueda interesar.',{ejemplo:'Hola, ¿qué tal? Te escribo de Mobstar Center. Me acordé de que buscabas equipo y quería saber si todavía te puedo ayudar. Tenemos opciones disponibles hoy, con garantía.'});
  add('asesor','rotativa','clientes','r_citas','Envía recordatorios de citas','Confirma las próximas citas o escribe a un interesado para proponerle una hora.',{ejemplo:viejo.cita.ejemplo});
  add('asesor','rotativa','clientes','r_combo','Ofrece un encargo o un combo','Ofrece a un cliente un equipo por encargo o un combo con funda y mica protectora.',{accion:'encargo',ejemplo:viejo.encargo.ejemplo});

  // Crecimiento
  add('asesor','rotativa','crecimiento','r_revendedor','Invita a un revendedor','Invita a una persona nueva a vender con Mobstar.',{puntos:25,ejemplo:viejo.reclutar.ejemplo});
  add('asesor','rotativa','crecimiento','r_exhibidor','Acomoda el exhibidor','Limpia el exhibidor, acomoda equipos y accesorios y revisa que los precios públicos estén al día.',{soloTienda:true});
  add('asesor','rotativa','crecimiento','r_pitch','Practica tu discurso de venta','Ensaya durante 30 segundos cómo presentarías un equipo: estado, batería, garantía y precio.');
  add('asesor','rotativa','crecimiento','r_respuesta','Guarda una mejor respuesta en la biblioteca','Anota en Respuestas una contestación que te funcionó hoy con un cliente.',{destino:'respuestas'});

  add('asesor','rotativa','crecimiento','r_catalogo_ext','Comparte tu catálogo con un cliente nuevo','Envía tu catálogo a una persona que todavía no lo conozca y ofrécele ayudarle a elegir.',{soloExterno:true});

  // Dueño
  add('dueno','fija','','dueno_registro','Anota las ventas y gastos de hoy',viejo.dueno_registro.paso,{destino:'finanzas'});
  add('dueno','fija','','disc_pronostico','Revisa tu pronóstico y tu tope de hoy','Abre Mi dinero, mira cómo vas a cerrar el mes y cuánto llevas gastado hoy contra tu tope.',{categoria:'finanzas',destino:'pronostico'});
  add('dueno','fija','','dueno_mover','Mueve un equipo que lleva días sin venderse',viejo.dueno_mover.paso,{puntos:20,categoria:'contenido'});
  add('dueno','rotativa','crecimiento','d_asesor','Recluta un asesor o da seguimiento a uno','Invita a una persona a vender con Mobstar o pregunta a un asesor activo cómo le va y qué necesita.');
  add('dueno','rotativa','crecimiento','d_reconocer','Revisa la supervisión de Mario y reconócelo','Abre Supervisión, revisa el trabajo de Mario y mándale un reconocimiento por algo que hizo bien.',{destino:'supervision'});
  add('dueno','rotativa','crecimiento','d_proveedor','Pide un mejor precio a un proveedor','Contacta a un proveedor y pregunta por un mejor precio o disponibilidad de los modelos que más se venden.');
  add('dueno','rotativa','crecimiento','d_encargos','Planea un impulso de encargos','Elige los modelos que puedes conseguir por encargo y define cómo ofrecerlos esta semana.');
  add('dueno','rotativa','contenido_servicio','d_reel','Graba un reel','Graba un video corto de una entrega, un equipo nuevo o un tip para los clientes.',{accion:'reel'});
  add('dueno','rotativa','contenido_servicio','d_resenas','Responde las reseñas de clientes','Revisa las reseñas recientes en Google y Facebook y responde las que falten.',{categoria:'servicio'});
  add('dueno','rotativa','contenido_servicio','d_respuesta','Guarda una mejor respuesta en la biblioteca','Anota en Respuestas una contestación que ayudó a cerrar una venta.',{categoria:'servicio',destino:'respuestas'});
  add('dueno','rotativa','contenido_servicio','d_historia','Publica una historia de Mobstar','Publica una historia con un equipo, una entrega o algo del día en el local.');
  return out;
}

const DEFECTO = function () {
  return {
    asesor: { fijas: 4, rotativas: 3, racha: 2 },
    dueno: { fijas: 3, rotativas: 2, racha: 1 }
  };
};
const planDe = p => p.rol === 'dueno' ? 'dueno' : 'asesor';
const cfg = plan => {
  JM.asegurarMisionesV5();
  return JM.S.configMisiones[plan];
};

JM.asegurarMisionesV5 = function () {
  const S = JM.S;
  if (!S || !Array.isArray(S.plantillas)) return;
  if (S.misionesV5 === 1 && S.configMisiones && S.configMisiones.asesor && S.configMisiones.dueno) return;
  const nuevas = base();
  const ids = new Set(nuevas.map(t => t.id));
  const anteriores = S.plantillas.filter(t => !ids.has(t.id)).map(t => {
    const c = Object.assign({}, t);
    const plan = (c.roles || []).includes('dueno') && !(c.roles || []).some(r => r !== 'dueno') ? 'dueno' : 'asesor';
    c.plan = plan;
    if (c.frecuencia === 'semanal') { c.grupo = 'semanal'; }
    else if (String(c.id).startsWith('m_')) {
      c.grupo = 'rotativa';
      c.bucket = plan === 'dueno' ? 'contenido_servicio' : (c.categoria === 'contenido' ? 'contenido' : c.categoria === 'clientes' ? 'clientes' : 'crecimiento');
      c.frecuencia = 'diaria';
    } else {
      c.grupo = 'archivo';
      c.activa = false;
    }
    return c;
  });
  // Conservar textos que el dueño ya había cambiado en misiones existentes
  const defaults = {};
  JM.plantillasBase().forEach(t => { defaults[t.id] = t; });
  nuevas.forEach(n => {
    const ex = S.plantillas.find(t => t.id === n.id);
    const df = defaults[n.id];
    if (ex && df) {
      if (ex.titulo && ex.titulo !== df.titulo) n.titulo = ex.titulo;
      if (typeof ex.puntos === 'number') n.puntos = ex.puntos;
    }
  });
  S.plantillas = nuevas.concat(anteriores);
  S.configMisiones = DEFECTO();
  S.misionesV5 = 1;
  // Datos de muestra: completar días anteriores de Mario con las nuevas rotativas
  if (S.ejemploActivo) {
    const dias = [...new Set((S.cumplidos || []).filter(c => c.ejemplo && c.personaId === 'per_asesor' && c.fecha < JM.hoy()).map(c => c.fecha))];
    dias.forEach(f => {
      const hechas = S.cumplidos.filter(c => c.personaId === 'per_asesor' && c.fecha === f).map(c => c.plantillaId);
      if (['hist_wa','seg_24h','registro','quiz'].every(id => hechas.includes(id))) {
        asignar(JM.persona('per_asesor'), f).filter(t => t.grupo !== 'fija').slice(0, 2).forEach(t => {
          if (!hechas.includes(t.id)) S.cumplidos.push({ id: JM.uid('c'), plantillaId: t.id, personaId: 'per_asesor', fecha: f, puntos: t.puntos, evidencia: '', ejemplo: true });
        });
      }
    });
  }
};

function hash(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function rng(s) {
  let a = hash(s);
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
JM.hashMision = hash;

function disponibles(p, plan) {
  const nv = JM.nivelPersona(p.id).idx;
  return JM.S.plantillas.filter(t => t.activa && t.plan === plan &&
    !(p.rol === 'asesor_externo' && t.soloTienda) &&
    !(p.rol !== 'asesor_externo' && t.soloExterno) &&
    (t.grupo !== 'fija' && t.grupo !== 'rotativa' && t.grupo !== 'miercoles' ? false : true) &&
    JM.ordenNivel(t.nivelMin) <= nv);
}

/* La selección depende solo de la fecha, la persona y el catálogo.
   Se recorren los días hábiles en orden para no repetir misiones recientes. */
const ANCLA = '2026-01-05';
let cache = { firma: '', datos: {} };
function firmaDe(p, lista, c) {
  return JM.S.misionesV5 + '|' + JSON.stringify(c) ;
}
function elegir(p, fecha, lista, c, rotadas) {
  const plan = planDe(p);
  const buckets = Object.keys(JM.BUCKETS_V5[plan]);
  const rand = rng(fecha + '|' + p.id);
  const res = [];
  for (let i = 0; i < c.rotativas; i++) {
    let pool = [];
    // Cada turno corresponde a un grupo. Si ese grupo no tiene opciones, se usa otro.
    for (let k = 0; k < buckets.length && !pool.length; k++) {
      const b = buckets[(i + k) % buckets.length];
      if (b === 'contenido' && plan === 'asesor' && JM.dow(fecha) === 3 && i === 0) {
        const g = lista.find(t => t.grupo === 'miercoles' && !res.includes(t));
        if (g) { pool = [g]; break; }
      }
      pool = lista.filter(t => t.grupo === 'rotativa' && t.bucket === b && !res.includes(t));
    }
    if (!pool.length) pool = lista.filter(t => t.grupo === 'rotativa' && !res.includes(t));
    if (!pool.length) break;
    const recientes = new Set();
    rotadas.slice(-3).forEach(dia => dia.forEach(id => recientes.add(id)));
    let libres = pool.filter(t => !recientes.has(t.id));
    if (!libres.length) {
      // Si el dueño redujo el catálogo, elegir la que lleva más tiempo sin salir.
      const ultima = t => { for (let j = rotadas.length - 1; j >= 0; j--) if (rotadas[j].includes(t.id)) return j; return -1; };
      const min = Math.min.apply(null, pool.map(ultima));
      libres = pool.filter(t => ultima(t) === min);
    }
    const propio = libres.length && libres[0].grupo !== 'miercoles' ? libres[0].bucket : '';
    const pref = JM.prioridadObjetivo ? JM.prioridadObjetivo(p, fecha, propio, libres) : null;
    res.push(pref || libres[Math.floor(rand() * libres.length)]);
  }
  return res;
}

function asignar(p, fecha) {
  if (!p || !fecha || !JM.esHabil(fecha)) return [];
  const plan = planDe(p);
  const c = JM.S.configMisiones[plan];
  const lista = disponibles(p, plan);
  const firma = JSON.stringify([JM.S.configMisiones, JM.S.plantillas.map(t => [t.id, t.plan, t.grupo, t.bucket, t.activa, t.nivelMin, t.soloTienda ? 1 : 0, t.soloExterno ? 1 : 0])]);
  if (cache.firma !== firma) cache = { firma, datos: {} };
  const key = p.id + '|' + p.rol + '|' + JM.nivelPersona(p.id).idx;
  let st = cache.datos[key];
  if (!st) st = cache.datos[key] = { desde: ANCLA, ultimo: null, dias: {}, historia: [] };

  // Fechas anteriores al ancla: ventana pequeña independiente
  const porId = {};
  lista.forEach(t => { porId[t.id] = t; });
  let rotIds;
  if (fecha < ANCLA) {
    const hist = [];
    for (let f = JM.addDias(fecha, -10); f <= fecha; f = JM.addDias(f, 1)) {
      if (!JM.esHabil(f)) continue;
      rotIds = elegir(p, f, lista, c, hist).map(t => t.id);
      hist.push(rotIds);
    }
  } else {
    if (!st.dias[fecha]) {
      let f = st.ultimo ? JM.addDias(st.ultimo, 1) : ANCLA;
      for (; f <= fecha; f = JM.addDias(f, 1)) {
        if (!JM.esHabil(f)) continue;
        if (f === '2026-12-30') st.historia = [];
        const ids = elegir(p, f, lista, c, st.historia).map(t => t.id);
        st.dias[f] = ids;
        st.historia.push(ids);
        if (st.historia.length > 6) st.historia.shift();
        st.ultimo = f;
      }
    }
    rotIds = st.dias[fecha] || [];
  }
  const fijas = lista.filter(t => t.grupo === 'fija').sort((a, b) => (a.ordenV5 || 99) - (b.ordenV5 || 99)).slice(0, c.fijas);
  return fijas.concat(rotIds.map(id => porId[id]).filter(Boolean));
}

JM.diariasDe = function (pid, fecha) {
  JM.asegurarMisionesV5();
  return asignar(JM.persona(pid), fecha || JM.hoy());
};
JM.misionesDe = function (pid, fecha) {
  JM.asegurarMisionesV5();
  const p = JM.persona(pid); if (!p) return [];
  const plan = planDe(p);
  const nv = JM.nivelPersona(pid).idx;
  const sem = JM.S.plantillas.filter(t => t.activa && t.grupo === 'semanal' && t.plan === plan && JM.ordenNivel(t.nivelMin) <= nv);
  return asignar(p, fecha).concat(sem);
};
JM.misionesDuenoHoy = pid => JM.diariasDe(pid, JM.hoy());
JM.bloqueadasDe = function () { return []; };

JM.estadoDia = function (pid, fecha) {
  fecha = fecha || JM.hoy();
  const p = JM.persona(pid);
  const ms = JM.diariasDe(pid, fecha);
  const fijas = ms.filter(t => t.grupo === 'fija');
  const rot = ms.filter(t => t.grupo !== 'fija');
  const done = t => !!JM.cumplida(t.id, pid, fecha);
  const c = p ? cfg(planDe(p)) : { racha: 1 };
  const req = Math.min(c.racha, rot.length);
  const fHechas = fijas.filter(done).length, rHechas = rot.filter(done).length;
  return {
    ms, fijas, rot, fHechas, rHechas, req,
    hechas: fHechas + rHechas, total: ms.length,
    racha: ms.length ? (fHechas === fijas.length && rHechas >= req) : null,
    todas: ms.every(done)
  };
};
JM.diaCompleto = (pid, fecha) => JM.estadoDia(pid, fecha).racha;
JM.diariasCompletas = pid => {
  const p = JM.persona(pid); if (!p) return false;
  return JM.estadoDia(pid, JM.hoy()).todas;
};
JM.racha = function (pid) {
  let n = 0, d = JM.hoy();
  if (JM.diaCompleto(pid, d) !== true) d = JM.addDias(d, -1);
  for (let i = 0; i < 120; i++) {
    if (!JM.esHabil(d)) { d = JM.addDias(d, -1); continue; }
    if (JM.diaCompleto(pid, d) === true) { n++; d = JM.addDias(d, -1); } else break;
  }
  return n;
};

const v3Sup = JM.supervision;
JM.supervision = function (pid, dias) {
  const r = v3Sup(pid, dias);
  const e = JM.estadoDia(pid, JM.hoy());
  r.hoyHechas = e.hechas;
  r.hoyTotal = e.total;
  r.pendientesHoy = e.ms.filter(t => !JM.cumplida(t.id, pid, JM.hoy()));
  return r;
};

/* ---------- Pregunta del día ---------- */
JM.modeloDelDia = function (pid, fecha) {
  return JM.MODELOS[hash('modelo|' + (fecha || JM.hoy()) + '|' + pid) % JM.MODELOS.length];
};
let quizDia = null, timer = null;
function preguntas(pid) {
  const m = JM.modeloDelDia(pid);
  const rand = rng('quiz|' + JM.hoy() + '|' + pid);
  const mezcla = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return [
    ['camaras', '¿Cómo son las cámaras del ' + m.nombre + '?'],
    ['pantalla', '¿Qué pantalla tiene el ' + m.nombre + '?'],
    ['rasgo', '¿Qué característica describe al ' + m.nombre + '?']
  ].map(([k, pregunta]) => {
    const otros = [...new Set(JM.MODELOS.map(x => x[k]).filter(x => x && x !== m[k]))];
    return { pregunta, correcta: m[k], opciones: mezcla([m[k]].concat(mezcla(otros).slice(0, 2))) };
  });
}
function pararTimer() { if (timer) { clearInterval(timer); timer = null; } }
function terminarQuiz(pid, mid) {
  if (JM.cumplida(mid, pid, JM.hoy())) return;
  const t = JM.S.plantillas.find(x => x.id === mid);
  JM.marcarMision(pid, mid);
  const r = t && JM.registrarMisionObjetivo ? JM.registrarMisionObjetivo(pid,t) : JM.registrarPartida(pid, 'mision', 'Pregunta del día');
  if (JM.sonido) JM.sonido('trofeo');
  if (JM.lanzarConfetti) JM.lanzarConfetti();
  JM.toast('Misión lista · +' + r.trofeos + ' trofeos');
}
function pintaQuiz() {
  const q = quizDia; if (!q) return;
  const m = q.modelo;
  if (q.fin) {
    pararTimer();
    JM.modal('<div class="kicker-m">Pregunta del día</div><h2 style="margin:6px 0">' + JM.esc(m.nombre) + '</h2>' +
      '<div class="grande">' + q.aciertos + ' / ' + q.qs.length + '</div>' +
      '<p class="muted">' + (q.tiempoAgotado ? 'Se acabó el minuto. ' : '') + 'Esto es lo más importante del modelo:</p>' +
      '<div class="ficha-v5"><div><b>Cámaras</b><span>' + JM.esc(m.camaras) + '</span></div><div><b>Pantalla</b><span>' + JM.esc(m.pantalla) + '</span></div><div><b>Característica</b><span>' + JM.esc(m.rasgo) + '</span></div></div>' +
      '<button class="btn" style="width:100%;margin-top:14px" data-v5="cerrar-quiz">Continuar</button>');
    return;
  }
  const a = q.qs[q.n];
  JM.modal('<div style="display:flex;justify-content:space-between;align-items:center"><div class="kicker-m">Pregunta del día · ' + (q.n + 1) + ' / ' + q.qs.length + '</div><b id="v5-tiempo" class="v5-tiempo">' + Math.max(0, Math.ceil((q.hasta - Date.now()) / 1000)) + ' s</b></div>' +
    '<div class="v5-quiz-modelo"><img src="' + JM.esc(m.img) + '" alt=""><b>' + JM.esc(m.nombre) + '</b></div>' +
    '<p style="font-weight:700">' + JM.esc(a.pregunta) + '</p><div class="opciones">' +
    a.opciones.map((o, i) => {
      let cl = '';
      if (q.elegida != null) cl = o === a.correcta ? 'ok' : (i === q.elegida ? 'mal' : '');
      return '<button class="' + cl + '" data-v5="respuesta" data-i="' + i + '" ' + (q.elegida != null ? 'disabled' : '') + '>' + JM.esc(o) + '</button>';
    }).join('') + '</div>' +
    (q.elegida != null ? '<button class="btn" style="width:100%;margin-top:10px" data-v5="siguiente">' + (q.n + 1 >= q.qs.length ? 'Terminar' : 'Siguiente') + '</button>' : '') +
    '<button class="btn sec" style="width:100%;margin-top:8px" data-v5="cancelar-quiz">Salir</button>');
}
function finalizar() {
  if (!quizDia || quizDia.fin) return;
  quizDia.fin = true;
  terminarQuiz(quizDia.pid, quizDia.mid);
  pintaQuiz();
  JM.render();
}
function iniciarQuiz(p, mid) {
  pararTimer();
  quizDia = { pid: p.id, mid, modelo: JM.modeloDelDia(p.id), qs: preguntas(p.id), n: 0, aciertos: 0, elegida: null, hasta: Date.now() + 60000, fin: false };
  pintaQuiz();
  timer = setInterval(() => {
    const mod = document.getElementById('modal');
    if (!quizDia || quizDia.fin || !mod || mod.hidden || !document.getElementById('v5-tiempo')) { pararTimer(); return; }
    const s = Math.ceil((quizDia.hasta - Date.now()) / 1000);
    document.getElementById('v5-tiempo').textContent = Math.max(0, s) + ' s';
    if (s <= 0) { quizDia.tiempoAgotado = true; finalizar(); }
  }, 250);
}

/* ---------- Vista de misiones ---------- */
const DESTINOS = { finanzas: 'Ir a Finanzas', pronostico: 'Ver pronóstico y tope', supervision: 'Ir a Supervisión', respuestas: 'Ir a Respuestas' };
function tarjeta(t, pid, n) {
  if (JM.objetivoVista) t = JM.objetivoVista(t, pid);
  const ok = !!JM.cumplida(t.id, pid, JM.hoy());
  const rot = t.grupo === 'rotativa' || t.grupo === 'miercoles';
  const tr = t.trofeosMision || JM.num(JM.S.config.trofeos.mision) || 10;
  const label = t.grupo === 'miercoles' ? 'Miércoles · Contenido' : (t.bucket && JM.BUCKETS_V5[t.plan] && JM.BUCKETS_V5[t.plan][t.bucket]) || JM.CATEGORIAS[t.categoria] || '';
  const esQuiz = t.evidencia === 'quiz';
  let paso = t.paso || '';
  let foto = t.foto;
  if (esQuiz) { const m = JM.modeloDelDia(pid); paso += ' Hoy: ' + m.nombre + '.'; foto = m.img; }
  return '<article class="mision v5-mision ' + (ok ? 'hecha ' : '') + (rot ? 'rotativa' : '') + '">' +
    '<img src="' + JM.esc(foto || 'img/m14.jpg') + '" alt="" loading="lazy"><div class="v5-cuerpo">' +
    '<div class="v5-meta"><span>' + JM.esc(label) + '</span>' + (rot ? '<span class="v5-nueva">nueva hoy</span>' : '') + '</div>' +
    '<h3>' + n + '. ' + JM.esc(t.titulo) + '</h3>' +
    '<div class="pts">+' + tr + ' trofeos · +' + JM.num(t.puntos) + ' pts</div>' +
    (t.horario ? '<div class="obj-horario">' + JM.esc(t.horario) + '</div>' : '') +
    '<p class="paso">' + JM.esc(paso) + '</p>' +
    (JM.objetivoExtra ? JM.objetivoExtra(t) : '') +
    (t.ejemplo ? '<details class="v5-copia"><summary>Ver texto para copiar</summary><div class="copiable"><div class="texto-copia">' + JM.esc(t.ejemplo) + '</div><button class="check" data-copiar-mision="' + JM.esc(t.id) + '">Copiar texto</button></div></details>' : '') +
    '<div class="v5-acciones">' +
    (!ok && esQuiz ? '<button class="check v5-primario" data-v5="quiz" data-id="' + JM.esc(t.id) + '">Empezar quiz · 1 min</button>' : '') +
    (!ok && t.destino ? '<button class="check" data-v5="destino" data-destino="' + JM.esc(t.destino) + '">' + (DESTINOS[t.destino] || 'Abrir') + '</button>' : '') +
    (!ok && esQuiz ? '' : '<button class="check ' + (ok ? 'on' : '') + '" data-cumplir="' + JM.esc(t.id) + '" data-persona="' + JM.esc(pid) + '" ' + (ok ? 'disabled' : '') + '>' + (ok ? 'Hecho' : 'Marcar hecho') + '</button>') +
    '</div></div></article>';
}

JM.vistaMisionesV5 = function (p) {
  const e = JM.estadoDia(p.id, JM.hoy());
  const pct = e.total ? e.hechas / e.total : 0;
  const racha = JM.racha(p.id);
  let html = '<section class="v5-resumen"><div class="v5-anillo" role="progressbar" aria-label="Misiones de hoy" aria-valuemin="0" aria-valuemax="' + e.total + '" aria-valuenow="' + e.hechas + '">' +
    '<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="v5grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A855F7"/><stop offset="1" stop-color="#E879F9"/></linearGradient></defs><circle cx="40" cy="40" r="33" class="v5-anillo-fondo"/><circle cx="40" cy="40" r="33" class="v5-anillo-valor" pathLength="100" stroke-dasharray="' + (pct * 100).toFixed(1) + ' 100"/></svg>' +
    '<b>' + e.hechas + '/' + e.total + '</b></div><div><div class="kicker-m">' + JM.fechaLarga(JM.hoy()) + '</div><h2 class="fut">' + (e.total ? 'Misiones de hoy' : 'Fin de semana') + '</h2>' +
    '<p>' + (e.total ? (e.racha ? 'Racha de hoy asegurada.' : 'Para tu racha: las ' + e.fijas.length + ' fijas y ' + e.req + ' del día.') : 'Hoy no hay misiones diarias de lunes a viernes.') + '</p>' +
    '<span class="v5-racha">Racha: ' + racha + (racha === 1 ? ' día' : ' días') + '</span></div></section>';
  if (JM.objetivoCabecera) html += JM.objetivoCabecera(p);
  if (e.total) {
    html += '<div class="v5-grupo"><h2 class="fut">Fijas</h2><span>' + e.fHechas + '/' + e.fijas.length + '</span></div>' +
      e.fijas.map((t, i) => tarjeta(t, p.id, i + 1)).join('');
    html += '<div class="v5-grupo"><h2 class="fut">Del día</h2><span>' + e.rHechas + '/' + e.rot.length + '</span></div>' +
      e.rot.map((t, i) => tarjeta(t, p.id, e.fijas.length + i + 1)).join('');
  }
  const sem = JM.misionesDe(p.id, JM.hoy()).filter(t => t.grupo === 'semanal');
  if (sem.length) html += '<details class="mas-detalles"><summary>Misiones semanales (' + sem.length + ')</summary>' + sem.map((t, i) => tarjeta(t, p.id, i + 1)).join('') + '</details>';
  if (p.rol === 'dueno') html += '<button class="btn sec" style="width:100%;margin:8px 0" data-v5="catalogo">Editar catálogo de misiones</button>';
  return html;
};

/* ---------- Catálogo editable del dueño ---------- */
function nombreGrupo(t) {
  if (t.grupo === 'fija') return 'Fija';
  if (t.grupo === 'miercoles') return 'Miércoles, reemplaza Contenido';
  if (t.grupo === 'semanal') return 'Semanal';
  if (t.grupo === 'rotativa') return 'Del día · ' + ((JM.BUCKETS_V5[t.plan] || {})[t.bucket] || t.bucket || '');
  return 'Anterior';
}
function catalogo() {
  JM.asegurarMisionesV5();
  const filtro = JM.ui.catV5 || 'asesor';
  const c = JM.S.configMisiones;
  const num = (plan, k, label, max) => '<label class="v5-num"><span>' + label + '</span><input type="number" min="0" max="' + max + '" step="1" inputmode="numeric" id="v5_' + plan + '_' + k + '" value="' + c[plan][k] + '"></label>';
  let html = '<section class="card v5-catalogo"><h2 class="fut">Cantidad de misiones diarias</h2><p class="muted">La racha pide todas las fijas más el mínimo de misiones del día.</p>';
  [['asesor','Mario y asesores'],['dueno','Dueño']].forEach(([plan, nombre]) => {
    html += '<div class="v5-cfg"><b>' + nombre + ' · ' + (c[plan].fijas + c[plan].rotativas) + ' al día</b><div class="v5-nums">' +
      num(plan,'fijas','Fijas',12) + num(plan,'rotativas','Del día',12) + num(plan,'racha','Del día para racha',12) + '</div></div>';
  });
  html += '<button class="btn" style="width:100%" data-v5="guardar-cantidades">Guardar cantidades</button></section>';
  html += '<section class="card"><h2 class="fut">Catálogo de misiones</h2><div class="tabs">' +
    [['asesor','Asesores'],['dueno','Dueño'],['archivo','Archivo']].map(([k,l]) => '<button class="' + (filtro === k ? 'on' : '') + '" data-v5="filtro" data-f="' + k + '">' + l + '</button>').join('') + '</div>';
  html += '<button class="btn" style="width:100%;margin-bottom:10px" data-v5="nueva">Agregar misión</button>';
  const lista = JM.S.plantillas.filter(t => filtro === 'archivo' ? t.grupo === 'archivo' : (t.plan === filtro && t.grupo !== 'archivo'));
  ['fija','miercoles','rotativa','semanal','archivo'].forEach(g => {
    const sub = lista.filter(t => t.grupo === g);
    if (!sub.length) return;
    html += '<div class="v5-grupo"><h2 class="fut">' + ({fija:'Fijas',miercoles:'Miércoles',rotativa:'Del día',semanal:'Semanales',archivo:'Misiones anteriores'})[g] + '</h2><span>' + sub.length + '</span></div><div class="lista">' +
      sub.map(t => '<div class="item v5-cat-item ' + (t.activa ? '' : 'inactiva') + '"><div><b>' + JM.esc(t.titulo) + '</b><small>' + JM.esc(nombreGrupo(t)) + ' · ' + JM.num(t.puntos) + ' pts' + (t.activa ? '' : ' · Desactivada') + '</small></div><div class="der"><button class="check" data-v5="editar" data-id="' + JM.esc(t.id) + '">Editar</button></div></div>').join('') + '</div>';
  });
  html += '<p class="muted" style="margin-top:10px">Las fijas se asignan en el orden de la lista. Si hay menos misiones del día disponibles que las necesarias para variar, se usa la que lleva más tiempo sin salir.</p>';
  if (filtro === 'archivo') html += '<p class="muted">Puedes editar una misión anterior y convertirla en fija o del día para volver a usarla.</p>';
  return html + '</section>';
}

function editor(t, nueva) {
  const plan = t.plan || 'asesor';
  JM.ui.editV5 = { id: nueva ? '' : t.id };
  const opts = (pl) => {
    const b = JM.BUCKETS_V5[pl];
    return [['fija','Fija']].concat(Object.keys(b).map(k => ['rotativa:' + k, 'Del día · ' + b[k]]))
      .concat(pl === 'asesor' ? [['miercoles','Miércoles, reemplaza Contenido']] : [])
      .concat([['semanal','Semanal'],['archivo','Archivada']]);
  };
  const actual = t.grupo === 'rotativa' ? 'rotativa:' + t.bucket : (t.grupo || 'fija');
  JM.v5Opciones = opts;
  const owner = plan;
  JM.modal('<h2 class="fut" style="color:#E9D5FF;font-size:13px">' + (nueva ? 'Nueva misión' : 'Editar misión') + '</h2>' +
    '<label>Para quién</label><select id="v5e_plan">' + [['asesor','Mario y asesores'],['dueno','Dueño']].map(([k,l]) => '<option value="' + k + '"' + (owner === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
    '<label>Grupo</label><select id="v5e_grupo">' + opts(owner).map(([k,l]) => '<option value="' + k + '"' + (actual === k ? ' selected' : '') + '>' + l + '</option>').join('') + '</select>' +
    '<label>Título</label><input id="v5e_titulo" value="' + JM.esc(t.titulo || '') + '">' +
    '<label>Qué hacer</label><textarea id="v5e_paso" rows="3">' + JM.esc(t.paso || '') + '</textarea>' +
    '<label>Texto de ejemplo para copiar (opcional)</label><textarea id="v5e_ej" rows="3">' + JM.esc(t.ejemplo || '') + '</textarea>' +
    '<label>Puntos</label><input id="v5e_pts" type="number" min="0" max="500" inputmode="numeric" value="' + JM.num(t.puntos == null ? 15 : t.puntos) + '">' +
    '<label class="v5-check"><input type="checkbox" id="v5e_activa" ' + (t.activa !== false ? 'checked' : '') + '> Activa</label>' +
    '<div class="grid2" style="margin-top:14px"><button class="btn" data-v5="guardar">Guardar</button><button class="btn sec" data-v5="cancelar">Cancelar</button></div>');
}

document.addEventListener('change', function (e) {
  if (e.target && e.target.id === 'v5e_plan') {
    const s = document.getElementById('v5e_grupo');
    s.innerHTML = JM.v5Opciones(e.target.value).map(([k,l]) => '<option value="' + k + '">' + l + '</option>').join('');
  }
});

function cambioCatalogo() {
  JM.S.misionesVersionLocal = Date.now();
  JM.S.misionesPendienteNube = true;
  cache.firma = '';
  JM.guardar();
  subirCatalogo();
}

/* ---------- Sincronización del catálogo con la nube ---------- */
function rest(path, opts) {
  return JM.sbRest ? JM.sbRest(path, opts) : Promise.resolve({ ok: false, sinSesion: true });
}
async function subirCatalogo() {
  if (!JM.S.misionesPendienteNube) return;
  try {
    const env = { objetivosV1: JM.S.objetivosV1 || 0, config: JM.S.configMisiones, plantillas: JM.S.plantillas, version: JM.S.misionesVersionLocal || Date.now() };
    const r = await rest('juego_reglas', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify([{ id: 'misiones-v5', plantillas: [env] }]) });
    if (r.ok && (JM.S.misionesVersionLocal || 0) === env.version) {
      JM.S.misionesPendienteNube = false;
      try { localStorage.setItem(JM.KEY, JSON.stringify(JM.S)); } catch (e) {}
    }
  } catch (e) {}
}
let ocupado = false;
async function sincronizar() {
  if (ocupado) return;
  ocupado = true;
  try {
    JM.asegurarMisionesV5();
    const p = JM.actual();
    let cambio = false;
    if (p && p.rol === 'dueno' && JM.S.misionesPendienteNube) await subirCatalogo();
    const r = await rest('juego_reglas?select=plantillas&id=eq.misiones-v5');
    if (!r.ok) return;
    const env = r.data && r.data[0] && Array.isArray(r.data[0].plantillas) ? r.data[0].plantillas[0] : null;
    if (env && env.config && Array.isArray(env.plantillas) && !JM.S.misionesPendienteNube && Number(env.version) > Number(JM.S.misionesVersionLocal || 0)) {
      JM.S.configMisiones = env.config;
      JM.S.plantillas = env.plantillas;
      JM.S.misionesVersionLocal = Number(env.version);
      JM.S.misionesV5 = 1;
      if (JM.asegurarObjetivos) {
        JM.S.objetivosV1 = env.objetivosV1 || 0;
        JM.asegurarObjetivos();
      }
      cache.firma = '';
      cambio = true;
    }
    const m = JM.S.modoReal ? await rest('juego_misiones?select=*&clase=eq.cumplido&fecha=gte.' + JM.addDias(JM.hoy(), -120)) : { ok: false };
    if (m.ok && Array.isArray(m.data)) {
      const remotos = new Set(m.data.map(x => x.id));
      m.data.forEach(x => {
        if (JM.persona(x.persona_id) && !JM.cumplida(x.ref_id, x.persona_id, x.fecha)) {
          JM.S.cumplidos.push({ id: x.id, plantillaId: x.ref_id, personaId: x.persona_id, fecha: x.fecha, puntos: x.puntos || 0, evidencia: '' });
          cambio = true;
        }
      });
      if (p) {
        const desde = JM.addDias(JM.hoy(), -120);
        const propias = (JM.S.cumplidos || []).filter(c => !c.ejemplo && c.personaId === p.id && c.fecha >= desde);
        const filas = propias.map(c => ({ id: c.personaId + '_' + c.fecha + '_' + c.plantillaId, persona_id: c.personaId, fecha: c.fecha, clase: 'cumplido', ref_id: c.plantillaId, puntos: Math.round(JM.num(c.puntos)), detalle: '' }))
          .filter((x, i, a) => !remotos.has(x.id) && a.findIndex(y => y.id === x.id) === i);
        if (filas.length) await rest('juego_misiones', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify(filas) });
      }
    }
    if (cambio) {
      try { localStorage.setItem(JM.KEY, JSON.stringify(JM.S)); } catch (e) {}
      const mod = document.getElementById('modal');
      if (!mod || mod.hidden) JM.render();
    }
  } catch (e) {
  } finally { ocupado = false; }
}
JM.sincronizarMisiones = sincronizar;

/* ---------- Integración con vistas existentes ---------- */
const ajustesBase = JM.vistaAjustes;
JM.vistaAjustes = function (p) {
  const html = ajustesBase.apply(this, arguments);
  if (!p || p.rol !== 'dueno') return html;
  const i = html.indexOf('<section class="card"><h2 class="fut">Catálogo de misiones (');
  if (i < 0) return html;
  const finTag = '<button class="btn sec" style="margin-top:10px" data-accion="nueva-mision">Agregar misión</button></section>';
  const j = html.indexOf(finTag, i);
  if (j < 0) return html;
  return html.slice(0, i) + catalogo() + html.slice(j + finTag.length);
};

document.addEventListener('click', async function (e) {
  const b = e.target.closest('[data-v5]');
  if (!b) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  const p = JM.actual(); if (!p) return;
  const a = b.dataset.v5;
  if (a === 'quiz') { iniciarQuiz(p, b.dataset.id); return; }
  if (a === 'respuesta') {
    if (!quizDia || quizDia.elegida != null) return;
    quizDia.elegida = Number(b.dataset.i);
    if (quizDia.qs[quizDia.n].opciones[quizDia.elegida] === quizDia.qs[quizDia.n].correcta) quizDia.aciertos++;
    pintaQuiz(); return;
  }
  if (a === 'siguiente') {
    if (!quizDia) return;
    quizDia.n++; quizDia.elegida = null;
    if (quizDia.n >= quizDia.qs.length) finalizar(); else pintaQuiz();
    return;
  }
  if (a === 'cerrar-quiz' || a === 'cancelar-quiz') { pararTimer(); quizDia = null; JM.cerrarModal(); JM.render(); return; }
  if (a === 'destino') {
    const d = b.dataset.destino;
    if (d === 'pronostico') { JM.ui.personalTab = 'pronostico'; JM.ir('personal'); }
    else JM.ir(d);
    return;
  }
  if (p.rol !== 'dueno') return;
  if (a === 'catalogo') { JM.ui.ajTab = 'equipo'; JM.ir('ajustes'); const el = Array.from(document.querySelectorAll('#app .card')).find(x => x.classList.contains('v5-catalogo')); if (el) el.scrollIntoView({ block: 'start' }); return; }
  if (a === 'filtro') { JM.ui.catV5 = b.dataset.f; const y = window.scrollY; JM.render(); window.scrollTo(0, y); return; }
  if (a === 'cancelar') { JM.cerrarModal(); return; }
  if (a === 'nueva') { const plan = JM.ui.catV5 === 'dueno' ? 'dueno' : 'asesor'; editor({ plan, grupo: 'rotativa', bucket: Object.keys(JM.BUCKETS_V5[plan])[0], puntos: 15, activa: true }, true); return; }
  if (a === 'editar') { const t = JM.S.plantillas.find(x => x.id === b.dataset.id); if (t) editor(t, false); return; }
  if (a === 'guardar-cantidades') {
    const nuevo = {};
    for (const plan of ['asesor','dueno']) {
      nuevo[plan] = {};
      for (const k of ['fijas','rotativas','racha']) {
        const raw = document.getElementById('v5_' + plan + '_' + k).value;
        const n = Number(raw);
        if (raw === '' || !Number.isInteger(n) || n < 0 || n > 12) { JM.toast('Escribe cantidades enteras de 0 a 12'); return; }
        nuevo[plan][k] = n;
      }
      if (nuevo[plan].racha > nuevo[plan].rotativas) { JM.toast('El mínimo para la racha no puede ser mayor que las misiones del día'); return; }
      const disp = JM.S.plantillas.filter(t => t.activa && t.plan === plan && t.grupo === 'fija').length;
      if (nuevo[plan].fijas > disp) { JM.toast((plan === 'dueno' ? 'Dueño' : 'Asesores') + ': solo hay ' + disp + ' misiones fijas activas en el catálogo'); return; }
      const dispR = JM.S.plantillas.filter(t => t.activa && t.plan === plan && (t.grupo === 'rotativa' || t.grupo === 'miercoles')).length;
      if (nuevo[plan].rotativas > dispR) { JM.toast((plan === 'dueno' ? 'Dueño' : 'Asesores') + ': solo hay ' + dispR + ' misiones del día activas en el catálogo'); return; }
    }
    JM.S.configMisiones = nuevo;
    cambioCatalogo(); const y = window.scrollY; JM.render(); window.scrollTo(0, y);
    JM.toast('Cantidades guardadas'); return;
  }
  if (a === 'guardar') {
    const val = id => document.getElementById(id).value.trim();
    const titulo = val('v5e_titulo');
    if (!titulo) { JM.toast('Escribe un título'); return; }
    const pts = Number(val('v5e_pts'));
    if (!Number.isFinite(pts) || pts < 0 || pts > 500) { JM.toast('Escribe puntos de 0 a 500'); return; }
    const plan = val('v5e_plan');
    const g = val('v5e_grupo').split(':');
    const id = JM.ui.editV5 && JM.ui.editV5.id;
    let t = id ? JM.S.plantillas.find(x => x.id === id) : null;
    if (!t) {
      t = { id: JM.uid('m'), foto: 'img/m14.jpg', accion: 'seguimiento', evidencia: 'palomita', dificultad: 1, ordenV5: 100 + JM.S.plantillas.length };
      JM.S.plantillas.push(t);
    }
    const eraArchivo = t.grupo === 'archivo';
    Object.assign(t, {
      titulo, paso: val('v5e_paso'), ejemplo: val('v5e_ej'), puntos: Math.round(pts),
      plan, roles: (plan === 'dueno' ? D : A).slice(),
      grupo: g[0], bucket: g[0] === 'rotativa' ? g[1] : (g[0] === 'miercoles' ? 'contenido' : ''),
      frecuencia: g[0] === 'semanal' ? 'semanal' : (g[0] === 'miercoles' ? 'miercoles' : 'diaria'),
      activa: g[0] === 'archivo' ? false : document.getElementById('v5e_activa').checked,
      nivelMin: 'novato', opcional: false
    });
    if (g[0] === 'rotativa') t.categoria = g[1] === 'contenido_servicio' ? 'contenido' : g[1];
    if (t.campana) t.editadaCampana = true;
    if (eraArchivo) JM.ui.catV5 = plan;
    cambioCatalogo(); JM.cerrarModal(); JM.render(); JM.toast('Misión guardada');
  }
}, true);

/* El catálogo también llega al resto del equipo */
let syncTimer = null;
function programar(ms) { clearTimeout(syncTimer); syncTimer = setTimeout(sincronizar, ms); }
document.addEventListener('click', function (e) {
  if (e.target.closest('[data-cumplir],[data-v5="siguiente"]')) programar(1200);
});
window.addEventListener('online', () => programar(500));
document.addEventListener('visibilitychange', () => { if (!document.hidden) programar(500); });
setTimeout(sincronizar, 1500);

const asegurarV5 = JM.asegurarMisionesV5;
JM.asegurarMisionesV5 = function () {
  asegurarV5();
  if (JM.asegurarObjetivos) JM.asegurarObjetivos();
};
JM.asegurarMisionesV5();
JM.guardar();
})(window.JM);
