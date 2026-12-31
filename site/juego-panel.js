/* Integración de sección Juego Neón en el Panel Mobstar (sin selector de estilos) */
(function () {
  'use strict';
  function montarJuegoDueno(vistaInicial) {
    const sec = document.getElementById('v-juego');
    if (!sec) return;
    document.body.classList.add('neon-juego-shell');
    const v = vistaInicial || sec.dataset.jvista || 'inicio';
    sec.dataset.jvista = v;
    const src = 'juego/?modo=dueno' + (v === 'supervision' ? '&vista=supervision' : '&vista=jugar&subtab=misiones');
    sec.innerHTML =
      '<div class="juego-bar">' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
          '<button type="button" class="jbtn ' + (v === 'inicio' ? 'on' : '') + '" data-jmodo="inicio">Mi juego y finanzas</button>' +
          '<button type="button" class="jbtn ' + (v === 'supervision' ? 'on' : '') + '" data-jmodo="supervision">Supervisión de Mario</button>' +
        '</div>' +
        '<a class="jbtn" href="juego/?modo=externo" target="_blank" rel="noopener">Asesores externos</a>' +
      '</div>' +
      '<iframe class="juego-frame" src="' + src + '" title="Juego Mobstar" style="width:100%;height:calc(100dvh - 172px);min-height:620px;display:block"></iframe>';
    sec.querySelectorAll('[data-jmodo]').forEach(btn => {
      btn.addEventListener('click', () => montarJuegoDueno(btn.dataset.jmodo));
    });
  }

  document.addEventListener('click', function (e) {
    const tab = e.target.closest('#tabs button[data-v]');
    if (tab) {
      if (tab.dataset.v === 'juego') setTimeout(() => montarJuegoDueno(), 0);
      else document.body.classList.remove('neon-juego-shell');
    }
    const empTab = e.target.closest('.emp-tabs button[data-t]');
    if (empTab) {
      document.body.classList.toggle('neon-juego-shell', empTab.dataset.t === 'juego');
    }
  });
  /* Abre directamente el juego cuando se entra por /#juego, después del acceso al panel. */
  let abrirJuego = location.hash === '#juego';
  if (abrirJuego) {
    const vigilar = setInterval(function () {
      if (!abrirJuego) { clearInterval(vigilar); return; }
      const tab = Array.from(document.querySelectorAll('#tabs button[data-v="juego"], .emp-tabs button[data-t="juego"]'))
        .find(x => x.getClientRects().length > 0);
      if (!tab) return;
      abrirJuego = false;
      clearInterval(vigilar);
      history.replaceState(null, '', location.pathname + location.search);
      tab.click();
    }, 500);
  }
})();
