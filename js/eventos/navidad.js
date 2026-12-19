/* Anime Survivor — el evento de Navidad (19-12-2026, Sergio: «Quiero añadir un aspecto navideño a la interfaz del juego y
   a los mapas. Pero solo por un tiempo concreto. Cuando termine el evento navideño todo volverá a la normalidad»; las
   fechas, «desde el 1 de diciembre hasta el 6 de enero», y qué cambia, «menú, ventanas y mapas»). Ver js/eventos.js: sin
   el evento en marcha, este archivo no hace nada.
   Aquí, lo que el evento cambia en el código (los estilos del menú y de las ventanas están en css/eventos/navidad.css):
     - los mapas de la partida, nevados: sus dibujos de assets/eventos/navidad/terrain/<mapa>/ (los hace
       tools/navidad-mapas.py a partir de los de siempre, que no se tocan) y sus colores (MAPAS, abajo): la cima de los
       muros, las manchas del suelo y el agua de los charcos, helada. Las grietas y la Arena Final siguen como siempre;
     - en esos mapas, algunos pinos son pinos de Navidad (con bolas, luces y estrella) y algunas Rocas con musgo, muñecos
       de nieve o pilas de regalos (en su mismo sitio y con su mismo tamaño: el mapa se reparte igual que siempre; se
       rompen como las rocas, con dos golpes), ver cambia;
     - nieve cayendo sobre esos mapas, en la partida y en el fondo del menú (nieve, la llama World.drawClouds); y el fondo
       del menú, solo con los mapas nevados (fondoMenu).
   js/terrain.js, js/world.js y js/ui.js solo preguntan a SS.Evento (si no hay evento, todo como siempre). */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  // Los colores de los mapas nevados y los dibujos nuevos del atlas (los escribe tools/navidad-mapas.py): paletas, por
  // mapa, los de PALETAS en js/terrain.js (bg, tinte y borde de la cima de los muros, tonos de las manchas del suelo);
  // hielo, los del agua de los charcos (como KONOHA.charco.col.water); atlas, los dibujos nuevos (como KONOHA_ATLAS)
  // <navidad-mapas>
  const MAPAS = {"paletas":{"konoha":{"bg":"#d2ddec","tinte":"rgba(255,255,255,0.3)","borde":"rgba(255,255,255,0.75)","tonos":["#dfe7f3","#c6d3e8"]},"marineford":{"bg":"#c9d3e2","tinte":"rgba(255,255,255,0.3)","borde":"rgba(255,255,255,0.75)","tonos":["#dfe7f3","#c6d3e8"]},"namek":{"bg":"#c7dedc","tinte":"rgba(255,255,255,0.3)","borde":"rgba(255,255,255,0.75)","tonos":["#dfe7f3","#c6d3e8"]},"shibuya":{"bg":"#bac0cd","tinte":"rgba(255,255,255,0.3)","borde":"rgba(255,255,255,0.75)","tonos":["#dfe7f3","#c6d3e8"]},"palacio":{"bg":"#66648c","tinte":"rgba(190,196,240,0.3)","borde":"rgba(210,214,255,0.6)","tonos":["#d2d4ec","#b4b8dc"]},"continente":{"bg":"#8c979e","tinte":"rgba(190,196,240,0.3)","borde":"rgba(210,214,255,0.6)","tonos":["#d2d4ec","#b4b8dc"]}},"hielo":["#eef9ff","#a9d6f0","#84bfe3","#669fd0","#e0f4ff"],"atlas":{"nv-pino":{"t":[2,3],"p":[{"r":[0,332,64,96],"o":0,"a":[32,94],"b":[-5,-6,5,2]}]},"nv-muneco":{"t":[2,2],"p":[{"r":[66,332,64,64],"o":0,"a":[32,62],"b":[-14,-10,14,1]}]},"nv-regalos":{"t":[2,2],"p":[{"r":[132,332,64,64],"o":0,"a":[32,62],"b":[-20,-10,20,1]}]}}};
  // </navidad-mapas>
  const E = SS.Evento;
  if (!E || E.id !== 'navidad') return;
  const DIR = 'assets/eventos/navidad/terrain/';

  // ---- Los mapas nevados (js/terrain.js, sceneKonoha: lo que cambia de cada mapa; null, los que siguen igual) ----
  E.mapa = (id) => (MAPAS.paletas && MAPAS.paletas[id] ? { dir: DIR + id + '/', pal: MAPAS.paletas[id], agua: MAPAS.hielo, nieve: true } : null);
  // los dibujos nuevos: dónde están en el atlas nevado y cómo son (como KONOHA.def: su sombra y los golpes que aguantan;
  // los de las rocas a las que sustituyen)
  E.atlas = MAPAS.atlas || {};
  E.def = { 'nv-pino': { sw: 28 }, 'nv-muneco': { sw: 34, golpes: 2, hr: 16 }, 'nv-regalos': { sw: 44, golpes: 2, hr: 18 } };
  // qué se dibuja en lugar de un dibujo del mapa (h: un número de 0 a 1, el mismo siempre para esa baldosa): de los
  // pinos, uno de cada cinco es un pino de Navidad; de las Rocas con musgo, una de cada tres, un muñeco de nieve, y una
  // de cada cuatro, una pila de regalos (Claude)
  E.cambia = (k, h) => {
    if (k === 'pino' || k === 'pino-2') return h < 0.2 ? 'nv-pino' : k;
    if (k === 'roca-musgo') return h < 0.33 ? 'nv-muneco' : h < 0.58 ? 'nv-regalos' : k;
    return k;
  };
  // el fondo del menú: solo los mapas nevados
  E.fondoMenu = (T) => !!(MAPAS.paletas && MAPAS.paletas[T.biome]);

  // ---- La guirnalda de luces del menú (css/eventos/navidad.css) cuelga de la barra de arriba: --nv-tb, su borde de
  // abajo (cambia con el tamaño de la ventana: en el móvil la barra es más baja, y en pantallas estrechas tiene dos filas) ----
  const barra = () => {
    const tb = document.getElementById('topbar'), m = document.getElementById('menu');
    if (!tb || !m || m.classList.contains('hidden')) return;
    const r = tb.getBoundingClientRect(), y = Math.round(r.bottom - m.getBoundingClientRect().top);
    if (r.height > 0) m.style.setProperty('--nv-tb', y + 'px');
  };
  const vigila = () => {
    const tb = document.getElementById('topbar'), m = document.getElementById('menu');
    if (!tb || !m) return;
    if (window.ResizeObserver) new ResizeObserver(barra).observe(tb);
    if (window.MutationObserver) new MutationObserver(barra).observe(m, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', barra);
    barra();
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', vigila) : vigila();

  // ---- Nieve cayendo (en px del juego; la cámara en camX, camY; t: el tiempo en s) ----
  // Copos de píxel: los de lejos, de 1 px y más transparentes, van más despacio y se mueven menos con la cámara; los de
  // cerca, de 2 px. Cada copo baja a su velocidad meciéndose de lado, con un poco de viento; su sitio sale de su número
  // (siempre el mismo), así que no se guarda nada entre fotogramas. Uno por cada DENS px² de la vista (con tope)
  const DENS = 850, TOPE = 420;
  const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  // (cada capa: qué parte de los copos, su velocidad de caída en px/s, su tamaño, su opacidad, su color, cuánto se mueve
  // con la cámara y su sombra, un píxel más abajo a la derecha, para que se vean también sobre el suelo nevado)
  const CAPAS = [
    { p: 0.5, v: [10, 16], s: 1, a: 0.7, c: '#f2f7ff', par: 0.8, sombra: 0 },
    { p: 0.35, v: [16, 26], s: 2, a: 0.9, c: '#ffffff', par: 1, sombra: 0.2 },
    { p: 0.15, v: [24, 34], s: 2, a: 1, c: '#ffffff', par: 1.2, sombra: 0.3 },
  ];
  const mod = (a, b) => ((a % b) + b) % b;
  const CAPA_XY = new Float32Array(2 * TOPE); // (el sitio de los copos de una capa, para pintar antes sus sombras)
  E.nieve = function (ctx, camX, camY, vw, vh, t) {
    const n = Math.min(TOPE, Math.round((vw * vh) / DENS)), M = 24, W = vw + 2 * M, H = vh + 2 * M;
    const ga = ctx.globalAlpha, viento = 6;
    let i = 0;
    for (const L of CAPAS) {
      const m = Math.round(n * L.p), pos = CAPA_XY;
      for (let q = 0; q < m; q++, i++) {
        const v = L.v[0] + rnd(i, 1) * (L.v[1] - L.v[0]), f = 0.4 + rnd(i, 2) * 0.9, amp = 3 + rnd(i, 3) * 7;
        pos[2 * q] = Math.round(mod(rnd(i, 4) * 4096 + viento * t + Math.sin(t * f + rnd(i, 5) * 6.28) * amp - camX * L.par, W) - M);
        pos[2 * q + 1] = Math.round(mod(rnd(i, 6) * 4096 + v * t - camY * L.par, H) - M);
      }
      if (L.sombra) { ctx.globalAlpha = ga * L.sombra; ctx.fillStyle = '#28385a'; for (let q = 0; q < m; q++) ctx.fillRect(pos[2 * q] + 1, pos[2 * q + 1] + 1, L.s, L.s); }
      ctx.globalAlpha = ga * L.a; ctx.fillStyle = L.c;
      for (let q = 0; q < m; q++) ctx.fillRect(pos[2 * q], pos[2 * q + 1], L.s, L.s);
    }
    ctx.globalAlpha = ga;
  };
})();
