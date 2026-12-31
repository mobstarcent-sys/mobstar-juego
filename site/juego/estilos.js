/* Juego Mobstar - Experiencia Neón Morado & Negro (único estilo, micro-interacciones 60fps) */
window.JM = window.JM || {};
(function (JM) {
'use strict';

function montarParticulas() {
  if (document.getElementById('jmParticles')) return;
  const part = document.createElement('div');
  part.id = 'jmParticles';
  part.className = 'jm-particles';
  const dots = [];
  for (let i = 0; i < 18; i++) {
    const left = (i * 23 + 7) % 96;
    const top = (i * 19 + 11) % 92;
    const dur = (4.6 + (i % 5) * 1.1).toFixed(1);
    const dl = ((i % 7) * 0.65).toFixed(1);
    const cls = (i % 4 === 0 || i % 4 === 3) ? 'hoja' : (i % 3 === 0 ? 'plata' : '');
    dots.push('<i class="' + cls + '" style="left:' + left + '%;top:' + top + '%;--d:' + dur + 's;--dl:-' + dl + 's"></i>');
  }
  part.innerHTML = dots.join('');
  document.body.prepend(part);
}

/* Confetti neón + destello en recompensas */
JM.lanzarConfetti = function (x, y) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let layer = document.querySelector('.jm-confetti-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'jm-confetti-layer';
    document.body.appendChild(layer);
  }
  const ox = x || window.innerWidth / 2;
  const oy = y || window.innerHeight * 0.42;
  const cols = ['#FFFFFF', '#D5D9DC', '#9FA7A0', '#6F9B58', '#A8BE83', '#E8E8E2'];
  for (let i = 0; i < 28; i++) {
    const b = document.createElement('span');
    b.className = 'jm-confetti-bit';
    const ang = (Math.PI * 2 * i / 28) + (Math.random() * 0.3 - 0.15);
    const dist = 70 + Math.random() * 125;
    b.style.left = ox + 'px';
    b.style.top = oy + 'px';
    b.style.background = cols[i % cols.length];
    b.style.boxShadow = '0 0 10px ' + cols[i % cols.length];
    b.style.setProperty('--cx', Math.round(Math.cos(ang) * dist) + 'px');
    b.style.setProperty('--cy', Math.round(Math.sin(ang) * dist - 30) + 'px');
    b.style.setProperty('--cr', Math.round((Math.random() - 0.5) * 460) + 'deg');
    layer.appendChild(b);
    setTimeout(() => b.remove(), 950);
  }
};

/* Count-up luminoso de contadores del HUD */
function animarContadores() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.hud .res-pill').forEach(pill => {
    const lastText = pill.lastChild;
    if (!lastText || lastText.nodeType !== 3) return;
    const target = parseInt(lastText.textContent.trim(), 10);
    if (isNaN(target) || target <= 0) return;
    JM._prevCount = JM._prevCount || {};
    const key = pill.className;
    const prev = JM._prevCount[key];
    JM._prevCount[key] = target;
    const startVal = (typeof prev === 'number' && prev !== target) ? prev : Math.max(0, Math.round(target * 0.72));
    if (startVal === target) return;
    const t0 = performance.now();
    const dur = 420;
    function step(now) {
      const k = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 3);
      lastText.textContent = ' ' + Math.round(startVal + (target - startVal) * ease);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

function enriquecerNeon() {
  montarParticulas();
  animarContadores();

  const p = JM.actual && JM.actual();
  if (!p) return;
  const j = JM.juegoDe(p.id);

  if (JM.ui.vista === 'inicio') {
    const appEl = document.getElementById('app');
    const hero = appEl && appEl.querySelector(':scope > .hero');
    const ahora = appEl && appEl.querySelector(':scope > .ahora-card');
    const avisos = appEl ? Array.from(appEl.querySelectorAll(':scope > .aviso-tope')) : [];
    // Poner Hero + Qué hago ahora primero para impacto inmediato de juego
    if (hero && ahora && avisos.length) {
      avisos.forEach(av => ahora.after(av));
    }
    // Glowing Trophy Road dentro del Hero
    if (hero && !hero.querySelector('.trophy-road')) {
      const nodes = (JM.ARENAS || []).slice(0, 4).map(a => {
        const done = j.trofeos >= a.trofeos;
        const now = JM.arenaActual(j.trofeos).arena.id === a.id;
        return '<div class="tr-node ' + (done ? 'done ' : '') + (now ? 'now' : '') + '"><i class="tr-dot"></i><span>A' + a.num + ' · ' + a.trofeos + '</span></div>';
      }).join('');
      hero.insertAdjacentHTML('beforeend', '<div class="trophy-road">' + nodes + '</div>');
    }
    // Cofres con glow + Abanico de 3 cartas neón antes de Ver más
    const det = document.querySelector('details.mas-detalles');
    if (det && !document.querySelector('.neon-fan-wrap')) {
      const cofresHtml = '<section class="card" style="padding:12px 14px;margin:10px 0">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
        '<h2 class="fut" style="margin:0;font-size:12px">Cofres activos</h2>' +
        '<span class="ejemplo">' + (j.cofres.filter(Boolean).length) + '/4 espacios</span></div>' +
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
        }).join('') + '</div></section>';

      const fanHtml = '<section class="neon-fan-wrap">' +
        '<div class="neon-fan-head"><h2 class="fut" style="margin:0;font-size:12px;color:#E8EAEE">Tu mazo Mobstar</h2>' +
        '<button class="btn mini sec" data-ir="cartas">Ver álbum</button></div>' +
        '<div class="neon-fan" data-ir="cartas">' +
          '<div class="fan-card f1"><small>Épica</small><span>Cierre WhatsApp</span></div>' +
          '<div class="fan-card f2"><small>Legendaria</small><span>iPhone 16 Pro</span></div>' +
          '<div class="fan-card f3"><small>Rara</small><span>Combo Funda</span></div>' +
        '</div></section>';

      det.insertAdjacentHTML('beforebegin', cofresHtml + fanHtml);
    }
  }
}

/* Háptica + confetti neón en recompensas */
document.addEventListener('click', function (e) {
  const btn = e.target.closest('button, .ahora-btn, .check, .cofre-slot, .fan-card');
  if (!btn) return;
  if (JM.vibrar) JM.vibrar(14);
  if (btn.matches('[data-cumplir], [data-abrir-cofre], [data-accion="reclamar-login"], .ahora-btn')) {
    if (JM.vibrar) JM.vibrar([18, 28, 24]);
    JM.lanzarConfetti(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight * 0.45);
  }
}, true);

const prevRender = JM.render;
JM.render = function () {
  prevRender.apply(this, arguments);
  enriquecerNeon();
};

enriquecerNeon();
})(window.JM);
