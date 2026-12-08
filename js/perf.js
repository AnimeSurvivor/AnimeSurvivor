/* Anime Survivor — contador de FPS y ping (Ajustes → Gráficos: Mostrar FPS, Mostrar ping; 30-11-2026)
   Un recuadro pequeño arriba a la derecha (#perf), en el menú, en las pantallas y en la partida, justo debajo de lo
   que ya haya en esa esquina (place: la barra superior del menú, la cabecera de una pantalla en móvil, la barra de
   experiencia, el botín y la pausa de la partida). Hasta el 30-11-2026 (un rato), abajo a la derecha.
   - FPS: en la partida, los fotogramas que pinta de verdad (se los pasa js/game.js con gameFps, también con el límite
     de FPS); fuera de ella, los del navegador (un requestAnimationFrame propio, solo mientras se muestra).
   - Ping: el juego no tiene servidor de partida, así que es lo que tarda en ir y volver una petición pequeñísima al
     servidor desde el que se juega (HEAD a la propia página, sin caché), cada 2 s. Sin conexión, «—». */
(function () {
  'use strict';
  const SS = window.SS;
  let el = null, showFps = false, showPing = false, fps = null, ping = null, game = null, raf = 0, pingT = 0;
  let n = 0, t0 = 0;
  // lo que puede haber en la esquina de arriba a la derecha (lo que no se ve mide 0 y no cuenta)
  const CORNER = '#topbar > *, .screen-cur, #hud-xp, #hud-loot, #hud-pause';
  const M = 8; // margen con el borde y con lo de encima
  // arriba a la derecha, debajo de lo más bajo de lo que ocupa su sitio (en los 160 px de arriba)
  function place() {
    if (!el || el.classList.contains('hidden')) return;
    const W = innerWidth, x0 = W - M - el.offsetWidth;
    let top = M;
    for (const o of document.querySelectorAll(CORNER)) {
      const r = o.getBoundingClientRect();
      if (!r.width || r.top > 160 || r.right <= x0 - 4 || r.left >= W - M) continue;
      top = Math.max(top, Math.ceil(r.bottom) + 6);
    }
    el.style.top = top + 'px';
  }
  const draw = () => {
    if (!el) return;
    const parts = [];
    if (showFps) parts.push((game !== null ? Math.round(game) : fps !== null ? Math.round(fps) : '—') + ' FPS');
    if (showPing) parts.push('Ping ' + (ping !== null ? Math.round(ping) + ' ms' : '—'));
    el.textContent = parts.join(' · ');
    el.classList.toggle('hidden', !parts.length);
    place();
  };
  window.addEventListener('resize', () => place());
  const loop = (t) => {
    raf = 0;
    if (!showFps) return;
    if (!t0) t0 = t;
    n++;
    if (t - t0 >= 500) { fps = (n * 1000) / (t - t0); n = 0; t0 = t; if (game === null) draw(); }
    raf = requestAnimationFrame(loop);
  };
  const measure = async () => {
    if (!showPing) return;
    const a = performance.now();
    try { await fetch(location.href.split('#')[0].split('?')[0] + '?ping=' + Date.now(), { method: 'HEAD', cache: 'no-store' }); ping = performance.now() - a; }
    catch (e) { ping = null; }
    draw();
  };
  SS.Perf = {
    // aplica los ajustes (al empezar, al cambiarlos en Ajustes y al entrar en una cuenta)
    apply(s) {
      if (!el) { el = document.createElement('div'); el.id = 'perf'; el.className = 'hidden'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); }
      showFps = !!(s && s.showFps); showPing = !!(s && s.showPing);
      if (showFps && !raf) { t0 = 0; n = 0; raf = requestAnimationFrame(loop); }
      clearInterval(pingT); pingT = 0;
      if (showPing) { measure(); pingT = setInterval(measure, 2000); } else ping = null;
      draw();
    },
    // FPS de la partida (null al acabar: vuelven a contar los del navegador)
    gameFps(v) { game = v; draw(); },
  };
})();
