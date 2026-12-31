
/* Mobstar · capa moderna: sonido real, navegación simple, recorrido guiado, paralaje, revelado al hacer scroll */
(function () {
  'use strict';
  if (window.__moderno) return;
  window.__moderno = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LS = window.localStorage;
  function leer(k, d) { try { var v = LS.getItem(k); return v == null ? d : v; } catch (_) { return d; } }
  function escribir(k, v) { try { LS.setItem(k, v); } catch (_) {} }

  /* ================= SONIDO ================= */
  var Sonido = {
    on: leer('mobstar-sonido', '0') === '1',
    desbloqueado: false,
    amb: null,
    ambTipo: '',
    sfx: {},
    ctx: null
  };
  function sesionPlayback() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
  }
  function crearAudio(src, loop, vol) {
    var a = new Audio();
    a.preload = 'auto';
    a.src = src;
    a.loop = !!loop;
    a.volume = vol;
    a.setAttribute('playsinline', '');
    return a;
  }
  var puedeAAC = (function () { try { return !!document.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"'); } catch (_) { return false; } })();
  function ruta(nombre) { return 'audio/' + nombre + (puedeAAC ? '.m4a' : '.mp3') + '?v=24'; }
  function tipoAmbiente() { return document.body.dataset.momento === 'noche' ? 'noche' : 'ambiente'; }
  function prepararSfx() {
    if (!Sonido.sfx.trofeo) {
      Sonido.sfx.trofeo = crearAudio(ruta('trofeo'), false, 0.75);
      Sonido.sfx.amuleto = crearAudio(ruta('amuleto'), false, 0.85);
      Sonido.sfx.toque = crearAudio(ruta('toque'), false, 0.35);
    }
  }
  function tocarSfx(nombre) {
    if (!Sonido.on) return;
    prepararSfx();
    var base = Sonido.sfx[nombre] || Sonido.sfx.toque;
    try {
      var a = base.cloneNode(true);
      a.volume = base.volume;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (_) {}
  }
  function iniciarAmbiente() {
    var tipo = tipoAmbiente();
    if (Sonido.amb && Sonido.ambTipo === tipo) {
      if (Sonido.amb.paused) { var q = Sonido.amb.play(); if (q && q.catch) q.catch(function () {}); }
      return;
    }
    if (Sonido.amb) { try { Sonido.amb.pause(); } catch (_) {} }
    Sonido.amb = crearAudio(ruta(tipo), true, 0);
    Sonido.ambTipo = tipo;
    var p = Sonido.amb.play();
    if (p && p.catch) p.catch(function () { Sonido.desbloqueado = false; pintarBoton(); });
    var a = Sonido.amb, t0 = performance.now();
    (function subir() {
      if (Sonido.amb !== a || !Sonido.on) return;
      var k = Math.min(1, (performance.now() - t0) / 1800);
      a.volume = 0.55 * k;
      if (k < 1) requestAnimationFrame(subir);
    })();
  }
  function detenerAmbiente() {
    var a = Sonido.amb;
    if (!a) return;
    var v0 = a.volume, t0 = performance.now();
    (function bajar() {
      var k = Math.min(1, (performance.now() - t0) / 500);
      a.volume = Math.max(0, v0 * (1 - k));
      if (k < 1) requestAnimationFrame(bajar); else { a.pause(); }
    })();
  }
  /* Desbloqueo dentro del gesto del usuario: reproduce en silencio los efectos y crea/reanuda AudioContext */
  function desbloquear() {
    sesionPlayback();
    prepararSfx();
    if (!Sonido.desbloqueado) {
      ['trofeo', 'amuleto', 'toque'].forEach(function (n) {
        var a = Sonido.sfx[n];
        try { a.muted = true; var p = a.play(); if (p && p.then) p.then(function () { a.pause(); a.currentTime = 0; a.muted = false; }).catch(function () { a.muted = false; }); else a.muted = false; } catch (_) {}
      });
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          if (!Sonido.ctx) Sonido.ctx = new AC();
          if (Sonido.ctx.state !== 'running') Sonido.ctx.resume().catch(function () {});
          var b = Sonido.ctx.createBuffer(1, 1, 22050), s = Sonido.ctx.createBufferSource();
          s.buffer = b; s.connect(Sonido.ctx.destination); s.start(0);
        }
      } catch (_) {}
    }
    Sonido.desbloqueado = true;
  }
  function encender() {
    desbloquear();
    Sonido.on = true;
    escribir('mobstar-sonido', '1');
    if (window.JM && JM.S && JM.S.config) { JM.S.config.sonido = true; try { JM.guardar(); } catch (_) {} }
    iniciarAmbiente();
    setTimeout(function () { tocarSfx('trofeo'); }, 120);
    pintarBoton();
  }
  function apagar() {
    Sonido.on = false;
    escribir('mobstar-sonido', '0');
    if (window.JM && JM.S && JM.S.config) { JM.S.config.sonido = false; try { JM.guardar(); } catch (_) {} }
    detenerAmbiente();
    pintarBoton();
  }
  window.MobstarSonido = Sonido;
  Sonido.estado = function () {
    return { on: Sonido.on, desbloqueado: Sonido.desbloqueado, ambiente: Sonido.amb ? { pausado: Sonido.amb.paused, tiempo: Sonido.amb.currentTime, volumen: Sonido.amb.volume, src: Sonido.amb.currentSrc, listo: Sonido.amb.readyState } : null, ctx: Sonido.ctx ? Sonido.ctx.state : null, sesion: navigator.audioSession ? navigator.audioSession.type : null };
  };

  /* Los efectos del juego pasan por archivos de audio (suenan también con el interruptor de silencio en iPhone si la sesión es "playback") */
  if (window.JM) {
    var origSonido = JM.sonido;
    JM.sonido = function (tipo) {
      if (!Sonido.on) return;
      if (tipo === 'trofeo' || tipo === 'nivel' || tipo === 'cofre') tocarSfx('trofeo');
      else tocarSfx('toque');
    };
    JM.sonidoOriginal = origSonido;
  }

  function pintarBoton() {
    document.querySelectorAll('[data-md-sonido]').forEach(function (b) {
      var pendiente = Sonido.on && (!Sonido.amb || Sonido.amb.paused);
      b.classList.toggle('on', Sonido.on && !pendiente);
      b.setAttribute('aria-pressed', String(Sonido.on));
      b.setAttribute('aria-label', Sonido.on ? (pendiente ? 'Toca para escuchar el sonido' : 'Sonido encendido, toca para apagar') : 'Activar sonido');
      b.querySelector('span').textContent = Sonido.on ? (pendiente ? 'Toca para escuchar' : 'Sonido') : 'Activar sonido';
    });
  }

  /* Primer toque en cualquier parte: si el sonido quedó encendido de antes, arranca el ambiente */
  function gestoGlobal(e) {
    if (e.target && e.target.closest && e.target.closest('[data-md-sonido]')) return;
    desbloquear();
    if (Sonido.on && (!Sonido.amb || Sonido.amb.paused)) { iniciarAmbiente(); setTimeout(pintarBoton, 300); }
  }
  document.addEventListener('pointerdown', gestoGlobal, { capture: true, passive: true });
  document.addEventListener('touchend', gestoGlobal, { capture: true, passive: true });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-md-sonido]');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      if (Sonido.on && Sonido.amb && !Sonido.amb.paused) apagar(); else encender();
      return;
    }
    /* botones antiguos de sonido: se ocultan, pero si algo los activa, unificar */
    var viejo = e.target.closest && e.target.closest('[data-accion="toggle-sonido-arena"],[data-ambiente]');
    if (viejo) { e.stopPropagation(); }
  }, true);
  document.addEventListener('visibilitychange', function () {
    if (!Sonido.amb) return;
    if (document.hidden) Sonido.amb.pause();
    else if (Sonido.on && Sonido.desbloqueado) { var p = Sonido.amb.play(); if (p && p.catch) p.catch(function () {}); }
  });
  setInterval(function () {
    if (Sonido.on && Sonido.amb && !Sonido.amb.paused && tipoAmbiente() !== Sonido.ambTipo) iniciarAmbiente();
  }, 60000);

  /* amuleto revelado */
  var ovObs = new MutationObserver(function () {
    var rev = document.querySelector('#overlay .am-reveal');
    if (rev && !rev.dataset.mdSon) {
      rev.dataset.mdSon = '1';
      rev.classList.add('md-amuleto-show');
      tocarSfx('amuleto');
    }
  });
  var ov = document.getElementById('overlay');
  if (ov) ovObs.observe(ov, { childList: true, subtree: true });

  /* ================= NAVEGACIÓN ================= */
  var ICONO_SONIDO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="onda" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>';
  function persona() { try { return JM.actual && JM.actual(); } catch (_) { return null; } }
  function leccionEnCurso(p) {
    try {
      var st = JM.academiaDe(p.id);
      var pasos = st.leccionesPaso || {};
      var hechas = st.lecciones || {};
      for (var k in pasos) { if (pasos[k] > 0 && !hechas[k]) return Number(k); }
    } catch (_) {}
    return 0;
  }
  function clickOriginal(sel) { var el = document.querySelector(sel); if (el) el.click(); }

  function menuHoja(tipo) {
    var previo = document.getElementById('md-hoja');
    if (previo) previo.remove();
    var p = persona();
    var items = [];
    if (tipo === 'arena') {
      items = [
        ['camino', 'Camino de lecciones', 'Aprende paso a paso en cada arena'],
        ['arenas', 'Las 9 arenas', 'Trofeos, lecciones y exámenes'],
        ['amuletos', 'Amuletos', 'Tu colección y sus bonus'],
        ['banco', 'Banco de misiones', 'Elige otra misión'],
        ['pase', 'Pase y logros', 'Recompensas de temporada']
      ];
    } else {
      items = [
        ['inicio', 'Inicio', 'Tu resumen'],
        ['cartas', 'Cartas', 'Colección de cartas'],
        ['clan', 'Clan', 'Tu equipo'],
        ['tienda', 'Tienda', 'Canjea tus monedas'],
        ['stats', 'Estadísticas', 'Tu progreso']
      ];
      if (p && p.rol === 'dueno') items.push(['finanzas', 'Finanzas', 'Solo para el dueño']);
    }
    var hoja = document.createElement('div');
    hoja.id = 'md-hoja';
    hoja.className = 'md-hoja';
    hoja.innerHTML = '<div class="md-hoja-fondo" data-md-cerrar></div><div class="md-hoja-panel" role="dialog" aria-label="Menú">' +
      '<div class="md-hoja-titulo">' + (tipo === 'arena' ? 'Explorar' : 'Más secciones') + '</div>' +
      items.map(function (it) { return '<button type="button" class="md-hoja-item" data-md-ir="' + it[0] + '"><b>' + it[1] + '</b><small>' + it[2] + '</small></button>'; }).join('') +
      '<button type="button" class="md-hoja-cerrar" data-md-cerrar>Cerrar</button></div>';
    document.body.appendChild(hoja);
    requestAnimationFrame(function () { hoja.classList.add('abierta'); });
  }
  function cerrarHoja() {
    var h = document.getElementById('md-hoja');
    if (!h) return;
    h.classList.remove('abierta');
    setTimeout(function () { h.remove(); }, reduce ? 0 : 280);
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t.closest) return;
    if (t.closest('[data-md-cerrar]')) { cerrarHoja(); return; }
    var ir = t.closest('[data-md-ir]');
    if (ir) {
      var d = ir.dataset.mdIr;
      cerrarHoja();
      if (d === 'camino') clickOriginal('[data-arenasub="duolingo"]');
      else if (d === 'arenas') clickOriginal('[data-arenasub="camino"]');
      else if (d === 'banco') clickOriginal('[data-arenasub="banco"]');
      else if (d === 'pase') clickOriginal('[data-arenasub="pase"]');
      else if (d === 'amuletos') clickOriginal('[data-am="vitrina"][data-am-tab]');
      else clickOriginal('.nav [data-ir="' + d + '"]');
      return;
    }
    var m = t.closest('[data-md-menu]');
    if (m) { menuHoja(m.dataset.mdMenu); return; }
    var tab = t.closest('[data-md-sub]');
    if (tab) {
      if (tab.dataset.mdSub === 'batalla') clickOriginal('[data-arenasub="batalla"]');
      else if (tab.dataset.mdSub === 'camino') clickOriginal('[data-arenasub="duolingo"]');
      return;
    }
    var lec = t.closest('[data-md-leccion]');
    if (lec) { clickOriginal('[data-abrir-leccion="' + lec.dataset.mdLeccion + '"]'); return; }
    if (t.closest('[data-md-tour]')) { tourPaso(Number(t.closest('[data-md-tour]').dataset.mdTour)); return; }
    if (t.closest('[data-md-saltar]')) { terminarTour(); return; }
  });

  function simplificar() {
    var app = document.getElementById('app');
    if (!app) return;
    var p = persona();
    var wrap = app.querySelector('.ar-wrap');
    var nav = app.querySelector('nav.nav');

    /* Barra inferior: Arena · Inicio · Menú */
    if (nav && p && !nav.dataset.md) {
      nav.dataset.md = '1';
      var vista = JM.ui.vista || 'inicio';
      var enArena = vista === 'arena';
      var enInicio = vista === 'inicio';
      Array.prototype.forEach.call(nav.querySelectorAll('button'), function (b) { b.classList.add('md-oculto'); b.setAttribute('tabindex', '-1'); b.setAttribute('aria-hidden', 'true'); });
      var extra = document.createElement('div');
      extra.className = 'md-nav';
      extra.innerHTML =
        '<button type="button" class="' + (enInicio ? 'on' : '') + '" data-md-ir="inicio"><svg viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/></svg><span>Inicio</span></button>' +
        '<button type="button" class="md-nav-arena ' + (enArena ? 'on' : '') + '" data-md-ir="arena"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/></svg><span>Arena</span></button>' +
        '<button type="button" class="' + (!enInicio && !enArena ? 'on' : '') + '" data-md-menu="general"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><span>Menú</span></button>';
      nav.appendChild(extra);
    }

    if (!wrap || !p) return;
    var tabs = wrap.querySelector(':scope > .tabs');
    if (tabs) tabs.classList.add('md-oculto');

    /* Un solo control de sonido */
    wrap.querySelectorAll('[data-accion="toggle-sonido-arena"],[data-ambiente]').forEach(function (b) { b.classList.add('md-oculto'); });
    var brand = wrap.querySelector('.ar-brand');
    if (brand && !brand.querySelector('[data-md-sonido]')) {
      var sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'md-sonido';
      sb.dataset.mdSonido = '1';
      sb.innerHTML = ICONO_SONIDO + '<span>Activar sonido</span>';
      brand.querySelector('.ar-brand-row') ? brand.querySelector('.ar-brand-row').insertAdjacentElement('afterend', sb) : brand.appendChild(sb);
      pintarBoton();
    } else if (brand) {
      wrap.querySelectorAll('.ar-brand-row [data-ambiente]').forEach(function (b) { b.classList.add('md-oculto'); });
      pintarBoton();
    }

    if (JM.ui.batallaActiva || !tabs) { revelar(wrap); return; }

    /* Pestañas simples: Jugar · Camino · Explorar */
    if (!wrap.querySelector('.md-tabs')) {
      var sub = JM.ui.arenaSub || 'batalla';
      var mt = document.createElement('nav');
      mt.className = 'md-tabs';
      mt.setAttribute('aria-label', 'Secciones de la arena');
      var nuevos = persona() ? 0 : 0;
      try { nuevos = JM.amuletos ? JM.amuletos.lista().filter(function (a) { return !a.visto; }).length : 0; } catch (_) {}
      mt.innerHTML =
        '<button type="button" data-md-sub="batalla" class="' + (sub === 'batalla' ? 'on' : '') + '">Jugar</button>' +
        '<button type="button" data-md-sub="camino" class="' + (sub === 'duolingo' ? 'on' : '') + '">Camino</button>' +
        '<button type="button" data-md-menu="arena" class="' + (sub !== 'batalla' && sub !== 'duolingo' ? 'on' : '') + '">Explorar' + (nuevos ? '<i class="md-punto" aria-label="' + nuevos + ' amuletos nuevos"></i>' : '') + '</button>';
      tabs.parentNode.insertBefore(mt, tabs.nextSibling);
    }

    if ((JM.ui.arenaSub || 'batalla') === 'batalla') {
      var grid = wrap.querySelector('.ar-home-grid');
      var cta = wrap.querySelector('.ar-cta-zone');
      var stage = grid && grid.querySelector('.ar-stage');
      if (grid && cta && stage && !grid.querySelector('.md-principal')) {
        var pend = leccionEnCurso(p);
        var zona = document.createElement('div');
        zona.className = 'md-principal';
        var btn = cta.querySelector('#btnIniciarBatalla');
        if (pend) {
          zona.innerHTML = '<button type="button" class="ar-battle-btn md-cta" data-md-leccion="' + pend + '"><span>CONTINUAR LECCIÓN</span><small>Retoma donde te quedaste en la Arena ' + pend + '</small></button>';
          zona.appendChild(cta);
          if (btn) { btn.classList.add('md-secundario'); }
        } else {
          zona.appendChild(cta);
          if (btn) btn.classList.add('md-cta');
        }
        stage.insertAdjacentElement('afterend', zona);
        /* acceso a la lección de la arena actual si no hay una en curso */
        if (!pend) {
          var ar = null;
          try { ar = JM.arenaActual(JM.juegoDe(p.id).trofeos).arena; } catch (_) {}
          var n = ar ? (ar.num || 1) : 1;
          var l = document.createElement('button');
          l.type = 'button';
          l.className = 'md-link-leccion';
          l.dataset.mdLeccion = String(n);
          l.textContent = 'O sigue con la lección de esta arena';
          zona.appendChild(l);
        }
      }
      /* progreso animado */
      wrap.querySelectorAll('.ar-prog-bar i').forEach(function (i) {
        if (i.dataset.mdProg) return;
        i.dataset.mdProg = '1';
        var w = i.style.width || (i.dataset.w ? i.dataset.w + '%' : '');
        if (!w) return;
        if (reduce) { i.style.width = w; return; }
        i.style.width = '0%';
        requestAnimationFrame(function () { requestAnimationFrame(function () { i.style.width = w; }); });
      });
    }
    revelar(wrap);
  }

  /* ================= REVELADO AL HACER SCROLL ================= */
  var io = null;
  if ('IntersectionObserver' in window && !reduce) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { var elVisto = en.target; elVisto.classList.add('md-visto'); io.unobserve(en.target); setTimeout(function () { elVisto.classList.add('md-nitido'); }, 1600); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }
  function revelar(wrap) {
    var els = wrap.querySelectorAll('.ar-stage, .duo-node-wrap, .arena-tier-card, .ar-road-card, .tryhard-card, .duo-streak-bar, .md-principal, .arena-stoic-strip');
    els.forEach(function (el, idx) {
      if (el.dataset.mdRev) return;
      el.dataset.mdRev = '1';
      if (!io) { el.classList.add('md-visto'); return; }
      el.classList.add('md-revela');
      el.style.setProperty('--md-delay', Math.min(idx, 4) * 60 + 'ms');
      io.observe(el);
    });
    /* seguridad: nada queda invisible */
    setTimeout(function () { els.forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { el.classList.add('md-visto'); setTimeout(function () { el.classList.add('md-nitido'); }, 1600); } }); }, 1400);
  }

  document.addEventListener('transitionend', function (e) {
    if (e.propertyName === 'filter' && e.target.classList && e.target.classList.contains('md-visto')) e.target.classList.add('md-nitido');
  });

  /* ================= PARALAJE POR CAPAS ================= */
  var px = 0, py = 0, tx = 0, ty = 0, rafP = 0;
  function aplicarParallax() {
    rafP = 0;
    px += (tx - px) * 0.08; py += (ty - py) * 0.08;
    var root = document.documentElement;
    root.style.setProperty('--md-x', px.toFixed(3));
    root.style.setProperty('--md-y', py.toFixed(3));
    if (Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002) rafP = requestAnimationFrame(aplicarParallax);
  }
  function objetivo(x, y) { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!rafP) rafP = requestAnimationFrame(aplicarParallax); }
  if (!reduce) {
    window.addEventListener('pointermove', function (e) { objetivo((e.clientX / innerWidth - 0.5) * 2, (e.clientY / innerHeight - 0.5) * 2); }, { passive: true });
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      objetivo(e.gamma / 30, ((e.beta || 45) - 45) / 30);
    }, { passive: true });
    var scrollTick = false;
    window.addEventListener('scroll', function () {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(function () {
        scrollTick = false;
        document.documentElement.style.setProperty('--md-scroll', String(Math.min(1, scrollY / Math.max(1, innerHeight))));
      });
    }, { passive: true });
  }

  /* ================= ISLAS AL TACTO ================= */
  document.addEventListener('pointerdown', function (e) {
    var isla = e.target.closest && e.target.closest('.isla-escena');
    if (!isla) return;
    isla.classList.remove('md-pulso');
    void isla.offsetWidth;
    isla.classList.add('md-pulso');
    var r = isla.getBoundingClientRect();
    isla.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    isla.style.setProperty('--ty', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  }, { passive: true });

  /* ================= RECORRIDO GUIADO ================= */
  var pasoTour = 0;
  var PASOS = [
    { sel: '.md-principal', titulo: 'Tu acción principal', texto: 'Aquí empiezas: toca el botón grande para iniciar una batalla o continuar tu lección.' },
    { sel: '.isla-escena', titulo: 'Tu arena', texto: 'Esta isla es tu arena actual. La barra de abajo muestra cuánto te falta para la siguiente.' },
    { sel: '.md-tabs', titulo: 'Camino y Explorar', texto: 'En Camino sigues tus lecciones. En Explorar encuentras las arenas, los amuletos y las misiones.' },
    { sel: '[data-md-sonido]', titulo: 'Sonido de la selva', texto: 'Toca "Activar sonido" para escuchar el agua y las aves. Puedes apagarlo cuando quieras.' }
  ];
  function tourPaso(n) {
    pasoTour = n;
    var capa = document.getElementById('md-tour');
    if (!capa) {
      capa = document.createElement('div');
      capa.id = 'md-tour';
      document.body.appendChild(capa);
    }
    if (n >= PASOS.length) { terminarTour(); return; }
    var paso = PASOS[n];
    var el = document.querySelector(paso.sel);
    if (!el && n < PASOS.length - 1) { tourPaso(n + 1); return; }
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () {
      var r = el ? el.getBoundingClientRect() : { left: innerWidth / 2 - 60, top: innerHeight / 2 - 40, width: 120, height: 80 };
      var abajo = r.bottom + 190 < innerHeight;
      capa.innerHTML = '<div class="md-tour-foco" style="left:' + (r.left - 8) + 'px;top:' + (r.top - 8) + 'px;width:' + (r.width + 16) + 'px;height:' + (r.height + 16) + 'px"></div>' +
        '<div class="md-tour-globo" style="' + (abajo ? 'top:' + (r.bottom + 18) + 'px' : 'top:' + Math.max(12, r.top - 180) + 'px') + '">' +
        '<small>Paso ' + (n + 1) + ' de ' + PASOS.length + '</small><b>' + paso.titulo + '</b><p>' + paso.texto + '</p>' +
        '<div class="md-tour-acciones"><button type="button" data-md-saltar>Saltar</button><button type="button" class="md-tour-sig" data-md-tour="' + (n + 1) + '">' + (n === PASOS.length - 1 ? 'Listo' : 'Siguiente') + '</button></div></div>';
    }, reduce ? 0 : 380);
  }
  function terminarTour() {
    escribir('mobstar-tour-v1', '1');
    var c = document.getElementById('md-tour');
    if (c) c.remove();
  }
  function quizasTour() {
    if (leer('mobstar-tour-v1', '') === '1') return;
    if (document.getElementById('md-tour')) return;
    var p = persona();
    if (!p || !document.querySelector('.ar-wrap .md-tabs')) return;
    if ((JM.ui.vista || '') !== 'arena' || JM.ui.batallaActiva) return;
    setTimeout(function () { if (!document.getElementById('md-tour')) tourPaso(0); }, 900);
  }

  /* ================= ENGANCHE AL RENDER ================= */
  var pendiente = false;
  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () { pendiente = false; try { simplificar(); quizasTour(); } catch (err) { console.warn(err); } });
  }
  if (window.JM && JM.render) {
    var origRender = JM.render;
    JM.render = function () { var r = origRender.apply(this, arguments); programar(); return r; };
  }
  var appEl = document.getElementById('app');
  if (appEl) new MutationObserver(programar).observe(appEl, { childList: true, subtree: false });
  if (!document.querySelector('.md-polvo')) {
    var polvo = document.createElement('div');
    polvo.className = 'md-polvo';
    polvo.setAttribute('aria-hidden', 'true');
    var html = '';
    var n = innerWidth < 500 ? 14 : 22;
    for (var i = 0; i < n; i++) {
      html += '<i style="left:' + ((i * 37) % 100) + '%;--s:' + (3 + (i % 4) * 1.5) + 'px;--d:' + (16 + (i % 7) * 3) + 's;--dl:-' + ((i * 2.3) % 18).toFixed(1) + 's"></i>';
    }
    polvo.innerHTML = html;
    document.body.appendChild(polvo);
  }
  programar();
  setTimeout(programar, 600);
})();
