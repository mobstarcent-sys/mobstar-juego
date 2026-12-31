/* Juego Mobstar v3 - Finanzas personales, disciplina, misiones secundarias, batallas, Top Global, biblioteca de respuestas y supervisión */
window.JM = window.JM || {};
(function (JM) {
'use strict';

/* ===================== Utilidades ===================== */
JM.diasDelMes = function (f) { const d = JM.parseD(f || JM.hoy()); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
JM.diaDelMes = function (f) { return JM.parseD(f || JM.hoy()).getDate(); };
JM.CATS_PERSONALES = { comida: 'Comida', antojos: 'Antojos', transporte: 'Transporte', salidas: 'Salidas', otros: 'Otros' };
JM.CANALES = { whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook / Marketplace', tiktok: 'TikTok', local: 'En el local' };
JM.SITUACIONES = { precio: 'Precio', descuento: 'Piden descuento', disponibilidad: 'Disponibilidad', garantia: 'Garantía', encargo: 'Encargo', objecion: 'Objeción', seguimiento: 'Seguimiento', postventa: 'Postventa' };
JM.RESULTADOS = { respondio: 'Respondió', vino: 'Vino al local', aparto: 'Apartó', compro: 'Compró', no_respondio: 'No respondió' };
JM.METRICAS_BATALLA = { trofeos: 'Trofeos', ventas: 'Ventas', seguimientos: 'Seguimientos', misiones: 'Misiones cumplidas' };
JM.TOPE_SECUNDARIAS = 4;

JM.vibrar = function (patron) { try { if (navigator.vibrate) navigator.vibrate(patron); } catch (e) {} };

/* ===================== Estado v3 ===================== */
JM.pagosNegocioBase = function (ejemplo) {
  return [
    { id: 'pg_renta', ambito: 'negocio', personaId: null, nombre: 'Renta del local', monto: 0, frecuencia: 'mensual', dia: 1, diaSemana: 1, activo: true, ejemplo: !!ejemplo },
    { id: 'pg_mario', ambito: 'negocio', personaId: null, nombre: 'Sueldo base de Mario', monto: 1500, frecuencia: 'semanal', dia: 1, diaSemana: 4, activo: true, ejemplo: !!ejemplo },
    { id: 'pg_shopify', ambito: 'negocio', personaId: null, nombre: 'Shopify y apps', monto: 0, frecuencia: 'mensual', dia: 5, diaSemana: 1, activo: true, ejemplo: !!ejemplo },
    { id: 'pg_celular', ambito: 'negocio', personaId: null, nombre: 'Plan de celular', monto: 0, frecuencia: 'mensual', dia: 10, diaSemana: 1, activo: true, ejemplo: !!ejemplo }
  ];
};

JM.respuestasEjemplo = function () {
  const h = JM.hoy();
  return [
    { id: 'rs_ej1', personaId: 'per_asesor', texto: 'Hola, ¿qué tal? El precio de este equipo ya es el mejor que podemos dar. Si quieres, te armo un combo con funda, mica y cargador magnético compatible con iPhone por un poco más. ¿Te lo preparo?', canal: 'whatsapp', situacion: 'descuento', usos: 6, resultados: { respondio: 5, vino: 2, aparto: 1, compro: 3, no_respondio: 1 }, fecha: JM.addDias(h, -6), ejemplo: true, top5Premiado: false },
    { id: 'rs_ej2', personaId: 'per_dueno', texto: 'Sí, está disponible. Todos nuestros equipos se revisan antes de entregarse y llevan garantía. ¿Te gustaría venir a verlo al local o prefieres que te mande fotos y video?', canal: 'instagram', situacion: 'disponibilidad', usos: 5, resultados: { respondio: 4, vino: 2, aparto: 1, compro: 1, no_respondio: 1 }, fecha: JM.addDias(h, -4), ejemplo: true, top5Premiado: false },
    { id: 'rs_ej3', personaId: 'per_ext_luis', texto: 'Ese modelo te lo conseguimos por encargo. Se aparta con $1,000 y llega en 1 a 3 días o en 3 a 5 días, según disponibilidad. ¿Te lo encargo?', canal: 'facebook', situacion: 'encargo', usos: 4, resultados: { respondio: 3, vino: 0, aparto: 2, compro: 1, no_respondio: 1 }, fecha: JM.addDias(h, -2), ejemplo: true, top5Premiado: false }
  ];
};

JM.asegurarV3 = function () {
  const S = JM.S;
  const h = JM.hoy();
  let cambio = false;
  if (!S.personal) {
    S.personal = { perfiles: {}, gastos: [], pagos: [], pagosHechos: [] };
    cambio = true;
  }
  const P = S.personal;
  P.perfiles = P.perfiles || {}; P.gastos = P.gastos || []; P.pagos = P.pagos || []; P.pagosHechos = P.pagosHechos || [];
  if (!P.pagos.some(x => x.ambito === 'negocio')) { P.pagos.push(...JM.pagosNegocioBase(!!S.ejemploActivo)); cambio = true; }

  (S.equipo || []).forEach(p => {
    if (!P.perfiles[p.id]) {
      const esDueno = p.rol === 'dueno';
      P.perfiles[p.id] = {
        presupuestoMensual: esDueno ? 10000 : (p.rol === 'asesor' ? 6000 : 4000),
        metaIngreso: esDueno ? 10000 : (p.rol === 'asesor' ? 9000 : 3000),
        sueldo: p.id === 'per_asesor' ? 1500 * JM.pagosSemanalesMes(4) : (p.rol === 'asesor' ? 1500 * JM.pagosSemanalesMes(4) : 0),
        sinGasto: [], revisiones: [], premiosDia: [], ejemplo: !!S.ejemploActivo && !esDueno
      };
      cambio = true;
    }
    const pf = P.perfiles[p.id];
    pf.sinGasto = pf.sinGasto || []; pf.revisiones = pf.revisiones || []; pf.premiosDia = pf.premiosDia || [];
  });

  if (S.ejemploActivo && !P.sembrado) {
    const G = (pid, dias, monto, cat, nota) => P.gastos.push({ id: JM.uid('gp'), personaId: pid, fecha: JM.addDias(h, -dias), monto, categoria: cat, nota: nota || '', ejemplo: true });
    // Dueño: hoy cerca del 85% del tope para mostrar el aviso de 80%
    G('per_dueno', 0, 170, 'comida', 'Comida'); G('per_dueno', 0, 105, 'antojos', 'Café y postre');
    G('per_dueno', 1, 240, 'transporte', 'Gasolina'); G('per_dueno', 2, 150, 'comida', ''); G('per_dueno', 3, 420, 'salidas', 'Salida');
    G('per_dueno', 4, 210, 'comida', ''); G('per_dueno', 6, 380, 'otros', ''); G('per_dueno', 8, 190, 'antojos', '');
    G('per_asesor', 0, 60, 'transporte', 'Camión'); G('per_asesor', 0, 85, 'comida', 'Comida');
    G('per_asesor', 1, 120, 'comida', ''); G('per_asesor', 2, 250, 'salidas', ''); G('per_asesor', 3, 90, 'antojos', '');
    G('per_ext_luis', 0, 70, 'transporte', ''); G('per_ext_luis', 1, 150, 'comida', '');
    G('per_ext_sofia', 1, 110, 'comida', ''); G('per_ext_diego', 2, 95, 'antojos', '');
    ['per_dueno', 'per_asesor'].forEach(pid => { const pf = P.perfiles[pid]; if (pf) { pf.sinGasto.push(JM.addDias(h, -5)); } });
    P.pagos.push(
      { id: 'pg_ej_mario_cel', ambito: 'personal', personaId: 'per_asesor', nombre: 'Plan de celular personal', monto: 300, frecuencia: 'mensual', dia: Math.min(28, JM.diaDelMes() + 2), diaSemana: 1, activo: true, ejemplo: true },
      { id: 'pg_ej_luis_tel', ambito: 'personal', personaId: 'per_ext_luis', nombre: 'Recarga de celular', monto: 200, frecuencia: 'mensual', dia: Math.min(28, JM.diaDelMes() + 3), diaSemana: 1, activo: true, ejemplo: true }
    );
    P.sembrado = true;
    cambio = true;
  }

  // Misiones de disciplina
  const nuevas = [
    { id: 'disc_pronostico', titulo: 'Revisa tu pronóstico y tu tope de hoy', categoria: 'finanzas', puntos: 10, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'palomita', dificultad: 1, nivelMin: 'novato', roles: ['dueno'], foto: 'img/m18p.jpg', activa: true, orden: 4, disciplina: true,
      paso: 'Abre Mi dinero, mira cómo vas a cerrar el mes y cuánto llevas gastado hoy contra tu tope.', ejemplo: '' },
    { id: 'disc_gastos', titulo: 'Anota tus gastos personales de hoy', categoria: 'finanzas', puntos: 10, accion: 'seguimiento', frecuencia: 'diaria', evidencia: 'palomita', dificultad: 1, nivelMin: 'novato', roles: ['dueno', 'encargado', 'asesor', 'asesor_externo'], foto: 'img/real-17e.jpg', activa: true, orden: 5, disciplina: true,
      paso: 'En Mi dinero toca Gasté y anota cada gasto personal del día, aunque sea pequeño. Si hoy no gastaste, toca Hoy no gasté.', ejemplo: '' }
  ];
  nuevas.forEach(t => { if (!S.plantillas.some(x => x.id === t.id)) { S.plantillas.push(t); cambio = true; } });

  if (!JM.LOGROS.some(l => l.id === 'semana_tope')) {
    JM.LOGROS.push(
      { id: 'semana_tope', nombre: 'Semana sin pasarse del tope', desc: 'Termina 5 días seguidos sin pasar tu tope diario personal', gemas: 6, monedas: 120 },
      { id: 'pago_puntual', nombre: 'Pago puntual', desc: 'Marca un pago como pagado en su fecha o antes', gemas: 4, monedas: 60 },
      { id: 'maestro_servicio', nombre: 'Maestro del servicio', desc: 'Consigue 3 clientes que compraron o vinieron por tus respuestas', gemas: 8, monedas: 140 }
    );
  }

  if (!S.secundarias) { S.secundarias = []; cambio = true; }
  if (!S.batallas) {
    S.batallas = [];
    if (S.ejemploActivo) {
      const lunes = JM.lunesDe(h);
      S.batallas.push(
        { id: 'bt_ej1', a: 'per_asesor', b: 'pasada', metrica: 'trofeos', semana: lunes, creadoPor: 'per_dueno', ejemplo: true, reclamado: [] },
        { id: 'bt_ej2', a: 'per_asesor', b: 'per_ext_luis', metrica: 'ventas', semana: lunes, creadoPor: 'per_dueno', ejemplo: true, reclamado: [] }
      );
    }
    cambio = true;
  }
  if (!S.respuestas) { S.respuestas = S.ejemploActivo ? JM.respuestasEjemplo() : []; cambio = true; }
  if (cambio) JM.guardar();
};

JM.pfDe = function (pid) {
  const P = JM.S.personal;
  if (!P.perfiles[pid]) P.perfiles[pid] = { presupuestoMensual: 6000, metaIngreso: 5000, sueldo: 0, sinGasto: [], revisiones: [], premiosDia: [] };
  return P.perfiles[pid];
};

/* ===================== Tope diario ===================== */
JM.topeDiario = function (pid) {
  const pres = JM.num(JM.pfDe(pid).presupuestoMensual);
  return pres / JM.diasDelMes();
};
JM.gastoPersonalDia = function (pid, fecha) {
  return JM.S.personal.gastos.filter(g => g.personaId === pid && g.fecha === fecha).reduce((a, g) => a + JM.num(g.monto), 0);
};
JM.gastoPersonalMes = function (pid, mes) {
  return JM.S.personal.gastos.filter(g => g.personaId === pid && JM.mesDe(g.fecha) === mes).reduce((a, g) => a + JM.num(g.monto), 0);
};
JM.estadoTope = function (pid, fecha) {
  fecha = fecha || JM.hoy();
  const tope = JM.topeDiario(pid);
  const gastado = JM.gastoPersonalDia(pid, fecha);
  const pct = tope > 0 ? gastado / tope * 100 : 0;
  const pf = JM.pfDe(pid);
  const registro = JM.S.personal.gastos.some(g => g.personaId === pid && g.fecha === fecha) || pf.sinGasto.includes(fecha);
  return { tope, gastado, pct, restante: tope - gastado, nivel: pct > 100 ? 'pasado' : (pct >= 80 ? 'alerta' : 'bien'), registro };
};
// Día disciplinado: terminó sin pasarse y registró sus gastos (o marcó que no gastó)
JM.diaDisciplinado = function (pid, fecha) {
  const e = JM.estadoTope(pid, fecha);
  return e.registro && e.nivel !== 'pasado';
};
JM.rachaDisciplina = function (pid) {
  let n = 0; let d = JM.hoy();
  if (!JM.diaDisciplinado(pid, d)) d = JM.addDias(d, -1);
  for (let i = 0; i < 60; i++) {
    if (JM.diaDisciplinado(pid, d)) { n++; d = JM.addDias(d, -1); } else break;
  }
  return n;
};
JM.marcarMision = function (pid, mid) {
  if (JM.cumplida(mid, pid, JM.hoy())) return;
  const t = JM.S.plantillas.find(x => x.id === mid);
  if (!t) return;
  JM.S.cumplidos.push({ id: JM.uid('c'), plantillaId: mid, personaId: pid, fecha: JM.hoy(), puntos: t.puntos, evidencia: '' });
};
JM.premiarDisciplina = function (pid) {
  const pf = JM.pfDe(pid);
  const j = JM.juegoDe(pid);
  let premios = [];
  // Días anteriores cerrados sin pasarse
  for (let i = 1; i <= 7; i++) {
    const d = JM.addDias(JM.hoy(), -i);
    if (JM.diaDisciplinado(pid, d) && !pf.premiosDia.includes(d)) {
      pf.premiosDia.push(d);
      j.monedas += 10;
      premios.push(d);
    }
  }
  if (premios.length) JM.guardar();
  return premios;
};

/* ===================== Pronóstico ===================== */
JM.pronosticoDueno = function () {
  const h = JM.hoy();
  const mes = JM.mesDe(h);
  const dEl = JM.diaDelMes(h), dMes = JM.diasDelMes(h);
  const restantes = Math.max(1, dMes - dEl + 1);
  const ganancia = JM.netoMes(mes);
  const ritmo = ganancia / dEl;
  const proyGanancia = ritmo * dMes;
  const gastoPers = JM.gastoPersonalMes('per_dueno', mes);
  const proyPersonal = gastoPers / dEl * dMes;
  const fijos = JM.fijosNegocio();
  const sueldo = JM.num(JM.S.config.sueldoDueno);
  const n1 = JM.metaNivel1();
  const cierre = proyGanancia - fijos - sueldo - proyPersonal;
  const falta0 = Math.max(0, -cierre);
  const faltaN1 = Math.max(0, n1 + proyPersonal - proyGanancia);
  const prom = JM.num(JM.S.config.gananciaPromedio) || 750;
  const ventasMes = JM.S.ventas.filter(v => JM.mesDe(v.fecha) === mes).length;
  let sugerencia;
  if (cierre < 0) sugerencia = 'Vas abajo de cero. Enfócate en cerrar seguimientos pendientes, ofrecer combo con accesorio y mover los equipos que llevan días sin venderse.';
  else if (proyGanancia < n1) sugerencia = 'Vas en positivo, pero todavía falta para cubrir gastos fijos y tu sueldo. Suma encargos y ventas con accesorio cada día.';
  else sugerencia = 'Vas muy bien: el ritmo alcanza el Nivel 1. Mantén la constancia y aparta una parte para tu colchón.';
  return { ganancia, ritmo, proyGanancia, gastoPers, proyPersonal, fijos, sueldo, n1, cierre, falta0, faltaN1, restantes, dEl, dMes, prom, ventasMes,
    extraDia0: falta0 / restantes, extraDiaN1: faltaN1 / restantes,
    ventasDia0: falta0 / restantes / prom, ventasDiaN1: faltaN1 / restantes / prom, sugerencia };
};

JM.ingresoPersonal = function (pid) {
  const mes = JM.mesDe(JM.hoy());
  const pf = JM.pfDe(pid);
  const vs = JM.S.ventas.filter(v => (v.vendedorId === pid || v.enlaceAsesorId === pid) && JM.mesDe(v.fecha) === mes);
  const diferencias = vs.reduce((a, v) => a + JM.gananciaMario(v), 0);
  const bonos = JM.S.canjes.filter(c => c.personaId === pid && c.estatus === 'aprobado' && JM.mesDe(c.fecha) === mes).reduce((a, c) => a + JM.num(c.costoPesos), 0);
  const sueldo = pid === 'per_asesor' && pf.sueldoMarioSemanal !== false
    ? 1500 * JM.pagosSemanalesMes(4) : JM.num(pf.sueldo);
  return { sueldo, diferencias, bonos, ventas: vs.length, total: sueldo + diferencias + bonos, promDif: vs.length ? diferencias / vs.length : 0 };
};

JM.pronosticoPersona = function (pid) {
  const h = JM.hoy();
  const mes = JM.mesDe(h);
  const dEl = JM.diaDelMes(h), dMes = JM.diasDelMes(h);
  const restantes = Math.max(1, dMes - dEl + 1);
  const ing = JM.ingresoPersonal(pid);
  // El sueldo es mensual completo; las diferencias y bonos se proyectan al ritmo del mes
  const proyVariable = (ing.diferencias + ing.bonos) / dEl * dMes;
  const proyIngreso = ing.sueldo + proyVariable;
  const gasto = JM.gastoPersonalMes(pid, mes);
  const proyGasto = gasto / dEl * dMes;
  const cierre = proyIngreso - proyGasto;
  const meta = JM.num(JM.pfDe(pid).metaIngreso);
  const faltaMeta = Math.max(0, meta - (ing.total));
  const faltaCierre = Math.max(0, meta + proyGasto - proyIngreso);
  const promDif = ing.promDif > 0 ? ing.promDif : 500;
  return { ing, proyIngreso, gasto, proyGasto, cierre, meta, faltaMeta, faltaCierre, restantes, dEl, dMes, promDif,
    ventasMeta: Math.ceil(faltaCierre / promDif), ventasDia: faltaCierre / restantes / promDif };
};

/* ===================== Calendario de pagos ===================== */
JM.pagosDe = function (p) {
  const all = JM.S.personal.pagos.filter(x => x.activo !== false);
  if (p.rol === 'dueno') return all.filter(x => x.ambito === 'negocio');
  return all.filter(x => x.ambito === 'personal' && x.personaId === p.id);
};
JM.ocurrenciasPago = function (pago, desde, dias) {
  const out = [];
  for (let i = -31; i <= dias; i++) {
    const f = JM.addDias(desde, i);
    let toca = false;
    if (pago.frecuencia === 'semanal') toca = JM.dow(f) === Number(pago.diaSemana);
    else {
      const dia = Math.min(Number(pago.dia) || 1, JM.diasDelMes(f));
      toca = JM.diaDelMes(f) === dia;
    }
    if (!toca) continue;
    const periodo = pago.frecuencia === 'semanal' ? 's' + JM.lunesDe(f) : JM.mesDe(f);
    const hecho = JM.S.personal.pagosHechos.find(x => x.pagoId === pago.id && x.periodo === periodo);
    out.push({ pago, fecha: f, periodo, hecho, dias: JM.diasEntre(desde, f) });
  }
  return out;
};
JM.proximosPagos = function (p, dias) {
  dias = dias == null ? 30 : dias;
  const h = JM.hoy();
  let lista = [];
  JM.pagosDe(p).forEach(pg => { lista = lista.concat(JM.ocurrenciasPago(pg, h, dias)); });
  // Mostrar vencidos no pagados de los últimos días también
  lista = lista.filter(o => o.dias >= 0 || !o.hecho).filter(o => o.dias >= -10);
  return lista.sort((a, b) => a.fecha.localeCompare(b.fecha));
};
JM.sobreFijosRestante = function () {
  const mes = JM.mesDe(JM.hoy());
  const sobre = JM.sobres().find(s => s.id === 'fijos');
  const ids = JM.S.personal.pagos.filter(x => x.ambito === 'negocio').map(x => x.id);
  const pagado = JM.S.personal.pagosHechos.filter(x => ids.includes(x.pagoId) && JM.mesDe(x.fecha) === mes).reduce((a, x) => a + JM.num(x.monto), 0);
  return { inicial: sobre ? sobre.monto : 0, pagado, restante: Math.max(0, (sobre ? sobre.monto : 0) - pagado) };
};
JM.recordatoriosPago = function (p) {
  return JM.proximosPagos(p, 3).filter(o => !o.hecho && o.dias <= 3);
};

/* ===================== Misiones secundarias ===================== */
JM.SECUNDARIAS = [
  { id: 'sec_quiz', titulo: 'Quiz de ficha técnica', paso: 'Entra a Cartas, haz el quiz de modelos y revisa chip, cámara y batería de un modelo.', trofeos: 10, tipo: 'quiz' },
  { id: 'sec_compat', titulo: 'Compatibilidad de accesorios', paso: 'Elige un modelo y di en voz alta qué funda, mica y cargador compatible le quedan. Anota una línea.', trofeos: 8 },
  { id: 'sec_pitch', titulo: 'Practica tu discurso de venta (30 segundos)', paso: 'Graba 30 segundos presentando un equipo: estado, batería, garantía y precio.', trofeos: 12 },
  { id: 'sec_foto', titulo: 'Limpia y fotografía un equipo para el catálogo', paso: 'Limpia un equipo disponible y toma fotos claras de frente, atrás y costados.', trofeos: 12 },
  { id: 'sec_chats', titulo: 'Contesta chats viejos', paso: 'Revisa conversaciones de días anteriores sin respuesta y contesta al menos 3.', trofeos: 12 },
  { id: 'sec_ideas', titulo: 'Escribe 3 ideas de historias', paso: 'Anota 3 ideas de historias con equipos disponibles para publicar esta semana.', trofeos: 8 },
  { id: 'sec_precio', titulo: 'Actualiza el precio del exhibidor', paso: 'Revisa que cada equipo del exhibidor tenga su precio público correcto y actualízalo si cambió.', trofeos: 8 },
  { id: 'sec_orden', titulo: 'Ordena el exhibidor', paso: 'Acomoda equipos y accesorios del exhibidor, limpia el vidrio y deja los modelos Pro al frente.', trofeos: 8 },
  { id: 'sec_resena', titulo: 'Pide una reseña a un cliente anterior', paso: 'Escribe a un cliente que compró hace tiempo y pídele una reseña en Google.', trofeos: 12 },
  { id: 'sec_tip', titulo: 'Ve y resume un tip de ventas', paso: 'Ve un video corto con un tip de ventas y escribe en una línea qué vas a aplicar.', trofeos: 8 },
  { id: 'sec_recluta', titulo: 'Practica el discurso para invitar revendedores', paso: 'Ensaya cómo invitarías a alguien a vender con precio de asesor y quedarse con la diferencia.', trofeos: 10 },
  { id: 'sec_garantia', titulo: 'Repasa la garantía con tus palabras', paso: 'Explica en voz alta la garantía: 1 año en nuevos y 90 días en seminuevos.', trofeos: 8 },
  { id: 'sec_inventario', titulo: 'Cuenta los equipos disponibles', paso: 'Cuenta los equipos disponibles y compáralos con la lista para detectar diferencias.', trofeos: 8 },
  { id: 'sec_combo', titulo: 'Arma un combo del día', paso: 'Elige un equipo y 2 accesorios compatibles y escribe el combo con su precio.', trofeos: 10 }
];
JM.diariasCompletas = function (pid) {
  const p = JM.persona(pid);
  if (!p) return false;
  let ms;
  if (p.rol === 'dueno') ms = JM.misionesDuenoHoy(pid).filter(t => !t.disciplina);
  else ms = JM.misionesDe(pid, JM.hoy()).filter(t => t.frecuencia !== 'semanal' && !t.opcional && !t.disciplina);
  if (!ms.length) return true;
  return ms.every(t => JM.cumplida(t.id, pid, JM.hoy()));
};
JM.secundariasHoy = function (pid) {
  const d = JM.parseD(JM.hoy());
  const idx = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  const n = JM.SECUNDARIAS.length;
  const out = [];
  for (let i = 0; i < 6; i++) out.push(JM.SECUNDARIAS[(idx * 3 + i * 2 + (i > 2 ? 1 : 0)) % n]);
  return out.filter((x, i, a) => a.findIndex(y => y.id === x.id) === i);
};
JM.secundariasHechasHoy = function (pid) {
  return JM.S.secundarias.filter(s => s.personaId === pid && s.fecha === JM.hoy());
};

/* ===================== Batallas ===================== */
JM.metricaBatalla = function (pid, metrica, offset) {
  const [a, b] = JM.rangoSemana(offset || 0);
  const en = f => f >= a && f <= b;
  if (metrica === 'trofeos') return JM.S.partidas.filter(x => x.personaId === pid && en(x.fecha)).reduce((s, x) => s + JM.num(x.trofeos), 0);
  if (metrica === 'ventas') return JM.S.ventas.filter(v => en(v.fecha) && (v.vendedorId === pid || v.enlaceAsesorId === pid)).length;
  if (metrica === 'seguimientos') return JM.S.partidas.filter(x => x.personaId === pid && en(x.fecha) && x.tipo === 'seguimiento').length;
  if (metrica === 'misiones') return JM.S.cumplidos.filter(c => c.personaId === pid && en(c.fecha)).length;
  return 0;
};
JM.estadoBatalla = function (bt) {
  const lunesActual = JM.lunesDe(JM.hoy());
  const offset = Math.round(JM.diasEntre(lunesActual, bt.semana) / 7);
  const va = JM.metricaBatalla(bt.a, bt.metrica, offset);
  const vb = bt.b === 'pasada' ? JM.metricaBatalla(bt.a, bt.metrica, offset - 1) : JM.metricaBatalla(bt.b, bt.metrica, offset);
  const terminada = bt.semana < lunesActual;
  let ganador = null;
  if (terminada) {
    if (va > vb) ganador = bt.a;
    else if (vb > va) ganador = bt.b === 'pasada' ? 'pasada' : bt.b;
    else ganador = JM.racha(bt.a) >= (bt.b === 'pasada' ? 0 : JM.racha(bt.b)) ? bt.a : bt.b;
  }
  return { va, vb, terminada, ganador, offset };
};
JM.nombreLado = function (bt, lado) {
  if (lado === 'pasada') { const a = JM.persona(bt.a); return (a ? a.nombre : '') + ' (semana pasada)'; }
  const p = JM.persona(lado);
  return p ? p.nombre : 'Jugador';
};

/* ===================== Top Global ===================== */
JM.topGlobal = function (modo) {
  const mes = JM.mesDe(JM.hoy());
  return JM.S.equipo.filter(x => x.activo).map(x => {
    const j = JM.juegoDe(x.id);
    const temporada = JM.S.partidas.filter(pt => pt.personaId === x.id && JM.mesDe(pt.fecha) === mes).reduce((s, pt) => s + JM.num(pt.trofeos), 0);
    return { persona: x, temporada, total: j.trofeos, racha: JM.racha(x.id), arena: JM.arenaActual(j.trofeos).arena, liga: JM.ligaDe(j.trofeos).liga };
  }).sort((a, b) => (modo === 'total' ? (b.total - a.total) : (b.temporada - a.temporada)) || (b.racha - a.racha) || (b.total - a.total));
};
JM.mvpSemanal = function (offset) {
  const lista = JM.S.equipo.filter(x => x.activo).map(x => ({ persona: x, trofeos: JM.metricaBatalla(x.id, 'trofeos', offset || 0), racha: JM.racha(x.id) }))
    .sort((a, b) => (b.trofeos - a.trofeos) || (b.racha - a.racha));
  return lista[0] && lista[0].trofeos > 0 ? lista[0] : null;
};

/* ===================== Biblioteca de respuestas ===================== */
JM.convRespuesta = function (r) {
  const res = r.resultados || {};
  const conv = JM.num(res.vino) + JM.num(res.compro);
  const usos = Math.max(1, JM.num(r.usos));
  return { conv, usos, tasa: conv / usos };
};
JM.topRespuestas = function () {
  return [...JM.S.respuestas].sort((a, b) => {
    const ca = JM.convRespuesta(a), cb = JM.convRespuesta(b);
    return (cb.tasa - ca.tasa) || (cb.conv - ca.conv);
  });
};
JM.revisarTop5 = function (r) {
  const top = JM.topRespuestas().slice(0, 5);
  if (top.includes(r) && !r.top5Premiado && JM.convRespuesta(r).conv > 0) {
    r.top5Premiado = true;
    const dio = JM.darCofre(r.personaId, 'plata');
    const p = JM.persona(r.personaId);
    JM.S.feed.unshift({ id: JM.uid('f'), fecha: JM.hoy(), personaId: r.personaId, texto: (p ? p.nombre : '') + ' entró al Top 5 de respuestas' + (dio ? ' y ganó un Cofre de Plata' : '') });
    return true;
  }
  return false;
};
JM.statsServicio = function (pid) {
  const rs = JM.S.respuestas.filter(r => !pid || r.personaId === pid);
  const usos = rs.reduce((a, r) => a + JM.num(r.usos), 0);
  const conv = rs.reduce((a, r) => a + JM.convRespuesta(r).conv, 0);
  return { respuestas: rs.length, usos, conv, tasa: usos ? conv / usos : 0 };
};
JM.respuestaSemana = function () {
  const lunes = JM.lunesDe(JM.hoy());
  const cand = JM.S.respuestas.filter(r => JM.convRespuesta(r).conv > 0);
  const semana = cand.filter(r => r.fecha >= lunes);
  return JM.topRespuestas().filter(r => (semana.length ? semana : cand).includes(r))[0] || null;
};

/* ===================== Supervisión (solo dueño, datos de trabajo) ===================== */
JM.supervision = function (pid, dias) {
  const p = JM.persona(pid);
  const h = JM.hoy();
  const desde = JM.addDias(h, -(dias - 1));
  const porMision = {};
  for (let i = 0; i < dias; i++) {
    const f = JM.addDias(desde, i);
    if (f > h) break;
    JM.misionesDe(pid, f).filter(t => t.frecuencia !== 'semanal' && !t.opcional).forEach(t => {
      porMision[t.id] = porMision[t.id] || { t, total: 0, hechas: 0 };
      porMision[t.id].total++;
      if (JM.cumplida(t.id, pid, f)) porMision[t.id].hechas++;
    });
  }
  const lista = Object.values(porMision).map(x => ({ titulo: x.t.titulo, total: x.total, hechas: x.hechas, tasa: x.total ? x.hechas / x.total : 0 }));
  const hoy = JM.misionesDe(pid, h).filter(t => t.frecuencia !== 'semanal');
  const en = f => f >= desde && f <= h;
  const vs = JM.S.ventas.filter(v => en(v.fecha) && (v.vendedorId === pid || v.enlaceAsesorId === pid));
  const ps = JM.S.partidas.filter(x => x.personaId === pid && en(x.fecha));
  // Tendencia: primera mitad vs segunda mitad del periodo
  const mitad = JM.addDias(desde, Math.floor(dias / 2));
  const t1 = JM.S.partidas.filter(x => x.personaId === pid && x.fecha >= desde && x.fecha < mitad).reduce((s, x) => s + JM.num(x.trofeos), 0);
  const t2 = JM.S.partidas.filter(x => x.personaId === pid && x.fecha >= mitad && x.fecha <= h).reduce((s, x) => s + JM.num(x.trofeos), 0);
  return {
    persona: p, dias,
    hoyHechas: hoy.filter(t => JM.cumplida(t.id, pid, h)).length, hoyTotal: hoy.length,
    pendientesHoy: hoy.filter(t => !JM.cumplida(t.id, pid, h)),
    racha: JM.racha(pid), puntos: JM.puntosPersona(pid), trofeos: JM.juegoDe(pid).trofeos,
    nivel: JM.nivelPersona(pid).nivel, arena: JM.arenaActual(JM.juegoDe(pid).trofeos).arena,
    consistentes: lista.filter(x => x.tasa >= 0.7).sort((a, b) => b.tasa - a.tasa),
    flojas: lista.filter(x => x.tasa < 0.7).sort((a, b) => a.tasa - b.tasa),
    ventas: vs.filter(v => v.tipo !== 'encargo').length, encargos: vs.filter(v => v.tipo === 'encargo').length,
    seguimientos: ps.filter(x => x.tipo === 'seguimiento').length, resenas: ps.filter(x => x.tipo === 'resena').length,
    tendencia: t2 > t1 ? 'sube' : (t2 < t1 ? 'baja' : 'igual'), t1, t2
  };
};

/* ===================== Empezar con datos reales ===================== */
JM.empezarDatosReales = function () {
  const S = JM.S;
  const quitar = arr => (arr || []).filter(x => !x.ejemplo);
  S.ventas = quitar(S.ventas);
  S.gastos = quitar(S.gastos);
  S.equipos = quitar(S.equipos);
  S.partidas = quitar(S.partidas);
  S.feed = quitar(S.feed);
  S.canjes = quitar(S.canjes);
  S.cumplidos = quitar(S.cumplidos);
  S.apartados = quitar(S.apartados);
  S.movimientos = quitar(S.movimientos);
  if (S.movimientosSobres) S.movimientosSobres = quitar(S.movimientosSobres);
  if (S.retos) S.retos = quitar(S.retos);
  const fuera = S.equipo.filter(x => x.ejemplo).map(x => x.id);
  S.equipo = S.equipo.filter(x => !x.ejemplo);
  fuera.forEach(id => { delete S.juego[id]; if (S.personal) delete S.personal.perfiles[id]; });
  // Reinicia el progreso de juego que venía de los ejemplos
  S.equipo.forEach(x => {
    const vacio = JM.perfilJuegoVacio();
    vacio.girosRuleta = 0;
    S.juego[x.id] = vacio;
  });
  S.partidas = []; S.feed = []; S.cumplidos = S.cumplidos.filter(c => !fuera.includes(c.personaId));
  S.secundarias = [];
  S.batallas = (S.batallas || []).filter(b => !b.ejemplo);
  S.respuestas = (S.respuestas || []).filter(r => !r.ejemplo);
  // Configuración real de la entrevista
  const reales = { renta: 0, sueldo_asesor: 1500, shopify: 0, celular: 0, transporte: 0, comida: 0 };
  const privado = JM.finanzasPrivadas || null;
  if (privado && privado.config) {
    (privado.config.gastosFijos || []).forEach(g => { reales[g.id] = g.monto; });
  } else {
    (S.config.gastosFijos || []).forEach(g => { if (g.id !== 'sueldo_asesor') reales[g.id] = JM.num(g.monto); });
  }
  (S.config.gastosFijos || []).forEach(g => {
    if (reales[g.id] != null) g.monto = reales[g.id];
    if (g.id === 'sueldo_asesor') { g.frecuencia = 'semanal'; g.diaSemana = 4; g.nombre = 'Sueldo base de Mario (cada jueves)'; }
  });
  S.config.sueldoDueno = privado && privado.config ? JM.num(privado.config.sueldoDueno) : JM.num(S.config.sueldoDueno);
  // Pagos reales (fechas editables)
  const P = S.personal;
  P.pagos = P.pagos.filter(x => !x.ejemplo && x.ambito === 'negocio' ? true : !x.ejemplo && x.ambito === 'personal' && !fuera.includes(x.personaId));
  JM.pagosNegocioBase(false).forEach(pg => {
    if (privado && Array.isArray(privado.pagos)) {
      const remoto = privado.pagos.find(x => x.id === pg.id);
      if (remoto) Object.assign(pg, remoto, { ejemplo: false });
    }
    if (!P.pagos.some(x => x.id === pg.id)) P.pagos.push(pg);
  });
  P.pagos.forEach(x => { if (x.ambito === 'negocio') x.ejemplo = false; });
  P.pagosHechos = P.pagosHechos.filter(x => !x.ejemplo && P.pagos.some(pg => pg.id === x.pagoId));
  P.gastos = P.gastos.filter(g => !g.ejemplo && !fuera.includes(g.personaId));
  Object.values(P.perfiles).forEach(pf => { pf.ejemplo = false; });
  if (P.perfiles.per_dueno) P.perfiles.per_dueno.presupuestoMensual = P.perfiles.per_dueno.presupuestoMensual || 10000;
  S.ejemploActivo = false;
  S.modoReal = true;
  if (fuera.includes(S.perfilActual)) S.perfilActual = 'per_dueno';
  JM.guardar();
};

/* ===================== Logros y racha ===================== */
const revisarLogrosBase = JM.revisarLogros;
JM.revisarLogros = function (pid) {
  revisarLogrosBase(pid);
  if (!JM.S.personal) return;
  const j = JM.juegoDe(pid);
  const dar = id => {
    if (j.logros.includes(id)) return;
    const lg = JM.LOGROS.find(x => x.id === id);
    if (!lg) return;
    j.logros.push(id); j.gemas += lg.gemas; j.monedas += lg.monedas;
  };
  if (JM.rachaDisciplina(pid) >= 5) dar('semana_tope');
  const ids = JM.S.personal.pagos.filter(x => x.ambito === 'personal' ? x.personaId === pid : JM.persona(pid).rol === 'dueno').map(x => x.id);
  if (JM.S.personal.pagosHechos.some(x => ids.includes(x.pagoId) && x.aTiempo)) dar('pago_puntual');
  const conv = JM.S.respuestas.filter(r => r.personaId === pid).reduce((a, r) => a + JM.convRespuesta(r).conv, 0);
  if (conv >= 3) dar('maestro_servicio');
};
const rachaBase = JM.racha;
JM.racha = function (pid) {
  const base = rachaBase(pid);
  if (!JM.S.personal) return base;
  return Math.max(base, JM.rachaDisciplina(pid));
};

JM.migrarSueldoMario = function () {
  const S = JM.S;
  if (!S || !S.personal || S.sueldoMarioV1) return;
  const P = S.personal;
  let pg = P.pagos.find(x => x.id === 'pg_mario');
  if (!pg) {
    pg = JM.pagosNegocioBase(!!S.ejemploActivo).find(x => x.id === 'pg_mario');
    P.pagos.push(pg);
  }
  Object.assign(pg, { nombre: 'Sueldo base de Mario', monto: 1500, frecuencia: 'semanal', diaSemana: 4, activo: true });
  const g = (S.config.gastosFijos || []).find(x => x.id === 'sueldo_asesor');
  const nuevo = { id: 'sueldo_asesor', nombre: 'Sueldo base de Mario (cada jueves)', monto: 1500, frecuencia: 'semanal', diaSemana: 4 };
  if (g) Object.assign(g, nuevo); else S.config.gastosFijos.push(nuevo);
  const pf = P.perfiles.per_asesor;
  if (pf) { pf.sueldo = 1500 * JM.pagosSemanalesMes(4); pf.sueldoMarioSemanal = true; }
  S.sueldoMarioV1 = 1;
  JM.guardar();
};
JM.asegurarV3();
JM.migrarSueldoMario();
JM.premiarTodos = function () { (JM.S.equipo || []).forEach(p => JM.premiarDisciplina(p.id)); };
JM.premiarTodos();
})(window.JM);
