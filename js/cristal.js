/* Anime Survivor — MUNDOS DE CRISTAL (08-12-2026)
   Los mapas de la partida (y del fondo «Mundo» del inicio) rediseñados con la estética de la interfaz glass y del fondo
   «Aurora»: los mismos siete escenarios, de noche, con su luz de aurora, en vez del pixel art. El terreno (mesetas,
   charcos, sendas) es el de siempre, con sus colisiones (js/terrain.js lo genera igual y llama aquí para pintarlo); los
   elementos son otros (js/cristal-elementos.js). Con el estilo «Pixel art» de Ajustes → Gráficos se ve todo como antes.
   - El suelo de cada sector (ground), pintado al doble de resolución y ampliado con suavizado:
     · una base de dos tonos de su escenario que se mezclan según el tipo de zona (field, la misma que reparte los
       elementos) con un ruido suave, sin costuras entre sectores (se toma en puntos fijos del mundo);
     · las sendas: la red de caminos que siempre está libre de mesetas, marcada con una banda de luz tenue (y, según el
       escenario, puntos de luz, carriles con su raya y pasos de cebra en los cruces, o unas líneas de enlosado);
     · manchas de luz grandes de su color (la aurora reflejada en el suelo);
     · el detalle de su temática: briznas y florecillas que brillan (bosque, Namek), musgo y esporas (Continente), losas
       (Marineford, Palacio), asfalto con grietas (Shibuya), ondas de arena (Coliseo);
     · los charcos y lagos, luminosos: agua turquesa con reflejos, magma con su núcleo encendido y costra, plasma con
       rayos; con una orilla que brilla hacia dentro y un resplandor en la tierra de alrededor; con las esquinas
       redondeadas y hundidos en el terreno (desde el 08-12-2026, por la tarde: ver pools);
     · las mesetas: bloques de cristal en relieve (su cara de arriba con facetas y juntas, su pared oscura con vetas, un
       canto de luz del color del escenario y su sombra), con las esquinas redondeadas (desde el 08-12-2026, por la tarde:
       tanto sus esquinas de fuera como las de dentro son curvas; ver plateShape);
     · el borde de las arenas (Coliseo Final, grietas): fuera, la oscuridad; en el borde, un marco de bloques de cristal
       con una línea dorada que brilla.
   - Los elementos (los obstáculos y la decoración) NO están aquí: desde el 08-12-2026 por la tarde tienen su propio
     catálogo y su propio dibujo, nuevos para cada mapa, en js/cristal-elementos.js (los primeros, que eran un
     redibujado de los de pixel art, se retiraron: _retirado/elementos-cristal-primeros/).
   - Las sombras de los elementos (shadow): óvalos difuminados.
   Lo de antes (el pixel art de js/suelo.js y de tools/pack-elementos.ps1) sigue entero: Ajustes → Gráficos → Estilo de
   los mapas (settings.worldStyle: 'cristal', de serie, o 'pixel'). Copia de los archivos de antes de este cambio, en
   _retirado/mapas-pixel-art-antes-de-cristal/. El Santuario Celestial (js/cielo.js, la batalla final) no cambia. */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  const PX = SS.PX, { hash2, vnoise } = PX;
  const TAU = Math.PI * 2;
  const GR = 2; // px del dibujo del suelo por px del juego
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const lift = (c, k) => (k >= 0 ? mix(c, [255, 255, 255], k) : mix(c, [0, 0, 0], -k));

  // ¿Mapas de cristal? (Ajustes → Gráficos → Estilo de los mapas; sin cuenta o sin elegir, sí)
  function on() { const d = SS.Save && SS.Save.data; return !(d && d.settings && d.settings.worldStyle === 'pixel'); }

  // ================= PALETAS DE LOS ESCENARIOS =================
  // g0 / g1: los dos tonos de su suelo (según field: < 0,5 / > 0,5); acc y acc2: sus luces; flora: colores de lo que
  // brilla en el suelo; blade: sus briznas; deco: el detalle del suelo; road: cómo se marcan las sendas; plate: las
  // mesetas (cara de arriba, pared, canto y su luz); stone / glass / warm / metal / bone / flame: materiales de los
  // elementos (claro arriba, oscuro abajo)
  const RAW = {
    bosque: { g0: '#122722', g1: '#1b2a20', acc: '#7fe3c4', acc2: '#ffe39a', flora: ['#a6f0cf', '#9fd8ff', '#c8a6ff'], blade: '#5bbf93', deco: 'blades', road: 'lights',
      plate: ['#2d4c43', '#1e352e', '#152621', '#08110e', '#7fe3c4'], stone: ['#66786f', '#1c2723'], glass: ['#93f2d0', '#1d6a54'], warm: ['#c79a66', '#4a311c'], car: ['#7fe3c4', '#1d5e4c'] },
    marineford: { g0: '#1a2131', g1: '#1f2638', acc: '#9cc8ff', acc2: '#ffd27a', flora: ['#bfe0ff', '#ffffff'], blade: '#8ea6c8', deco: 'tiles', tile: [46, 30], road: 'inlay',
      plate: ['#3c4864', '#2a3249', '#1a2031', '#0b0f18', '#9cc8ff'], stone: ['#8d9bb8', '#262e40'], glass: ['#b6d6ff', '#2c4f86'], warm: ['#b8946a', '#3e2c1e'], car: ['#9cc8ff', '#2c4f86'] },
    namek: { g0: '#0f2c2a', g1: '#2a2418', acc: '#6ff0d8', acc2: '#ffb86a', flora: ['#7ff5e0', '#bff8ff'], blade: '#3fd6b0', deco: 'blades', road: 'lights',
      plate: ['#5c402b', '#412c1d', '#2a1c12', '#140c08', '#ffb86a'], stone: ['#b48660', '#3c2618'], glass: ['#8ff7e2', '#127a69'], warm: ['#d6a070', '#4a2c18'], car: ['#6ff0d8', '#127a69'] },
    shibuya: { g0: '#17172a', g1: '#1d1b2e', acc: '#6fd5ff', acc2: '#ff6fb5', flora: ['#ff6fb5', '#6fd5ff'], blade: '#6a6a8a', deco: 'city', road: 'lanes',
      plate: ['#302e4c', '#221f38', '#17162a', '#0a0a14', '#ff6fb5'], stone: ['#7a7896', '#24233a'], glass: ['#9fe2ff', '#2a4a8a'], warm: ['#b9a07a', '#3e3424'], car: ['#ffd36a', '#8a5a1a'] },
    palacio: { g0: '#1c1230', g1: '#21163a', acc: '#b48cff', acc2: '#7fe3ff', flora: ['#c9a6ff', '#7fe3ff', '#ffffff'], blade: '#7a5aa8', deco: 'tiles', tile: [40, 40], road: 'inlay',
      plate: ['#3d2c60', '#2b1e47', '#1a1230', '#0c0818', '#b48cff'], stone: ['#7c68a4', '#221838'], glass: ['#d2b2ff', '#4a2a8c'], warm: ['#a88a6a', '#3a2a22'], car: ['#b48cff', '#4a2a8c'] },
    continente: { g0: '#191d12', g1: '#2a1818', acc: '#c4ff6a', acc2: '#ff8a7a', flora: ['#c4ff6a', '#ff8a7a', '#7ff0ff'], blade: '#8fbf4a', deco: 'moss', road: 'lights',
      plate: ['#4c2e2e', '#341e1f', '#221213', '#100808', '#ff8a7a'], stone: ['#86675c', '#2a1a18'], glass: ['#d6ff86', '#3f6e1e'], warm: ['#a8865a', '#3a2818'], car: ['#c4ff6a', '#3f6e1e'] },
    coliseo: { g0: '#2b1c14', g1: '#33221a', acc: '#ffcf6a', acc2: '#ff8a4a', flora: ['#ff9a5a', '#fff1c8'], blade: '#a57a52', deco: 'sand', road: 'inlay',
      plate: ['#5c3c28', '#42291b', '#2a1a10', '#140c06', '#ffcf6a'], stone: ['#caa07a', '#5a3a26'], glass: ['#ffe0a0', '#8a4a1a'], warm: ['#c99a62', '#4e3420'], car: ['#ffcf6a', '#8a4a1a'] },
  };
  const PAL = {};
  for (const id in RAW) {
    const r = RAW[id];
    PAL[id] = {
      id, g0: hex(r.g0), g1: hex(r.g1), acc: hex(r.acc), acc2: hex(r.acc2), flora: r.flora.map(hex), blade: hex(r.blade), deco: r.deco, road: r.road, tile: r.tile,
      plate: { top0: hex(r.plate[0]), top1: hex(r.plate[1]), wall0: hex(r.plate[2]), wall1: hex(r.plate[3]), edge: hex(r.plate[4]) },
      m: {
        stone: { top: hex(r.stone[0]), bot: hex(r.stone[1]), a: 1 },
        glass: { top: hex(r.glass[0]), bot: hex(r.glass[1]), a: 0.9 },
        warm: { top: hex(r.warm[0]), bot: hex(r.warm[1]), a: 1 },
        metal: { top: hex('#a6b2be'), bot: hex('#2a3239'), a: 1 },
        bone: { top: hex('#f6eedd'), bot: hex('#a49579'), a: 1 },
        car: { top: hex(r.car[0]), bot: hex(r.car[1]), a: 1 },
        dark: { top: hex('#3a3f48'), bot: hex('#0e1014'), a: 1 },
        flower: { top: lift(hex(r.acc2), 0.25), bot: lift(hex(r.acc2), -0.55), a: 0.95 },
      },
    };
  }
  const pal = (id) => PAL[id] || PAL.bosque;
  const bg = (id) => rgba(pal(id).g0);

  // un punto de luz (blanco, difuminado) que se tiñe: para las motas del suelo
  const glowCache = new Map();
  function glowDot(c) {
    const key = c.join(',');
    let s = glowCache.get(key); if (s) return s;
    s = canvas(32, 32); const g = s.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, rgba(c, 1)); r.addColorStop(0.25, rgba(c, 0.55)); r.addColorStop(1, rgba(c, 0));
    g.fillStyle = r; g.fillRect(0, 0, 32, 32); glowCache.set(key, s); return s;
  }

  // ================= EL SUELO =================
  let baseCv = null, baseImg = null;
  function ground(world, cx, cy, id, G, ring) {
    const P = pal(id), CP = SS.WorldConst.CP, x0 = cx * CP, y0 = cy * CP, s = world.seed | 0, S = CP * GR;
    const cv = canvas(S, S), g = cv.getContext('2d'); cv.smooth = true;
    base(g, world, x0, y0, CP, P, G, s);
    g.setTransform(GR, 0, 0, GR, -x0 * GR, -y0 * GR); // (desde aquí, en px del mundo)
    if (!world.bound) roads(g, world, x0, y0, CP, P, G);
    lights(g, x0, y0, CP, P, s);
    detail(g, x0, y0, CP, P, s);
    if (!world.bound) { pools(g, world, x0, y0, CP, P, G, s); plateaus(g, world, x0, y0, CP, P, G, s); }
    else arenaEdge(g, world, x0, y0, CP, P, G, ring);
    return cv;
  }
  // la base: sus dos tonos según field y un ruido suave, en puntos cada 16 px del mundo, ampliados con suavizado
  function base(g, world, x0, y0, CP, P, G, s) {
    const N = CP / 16 + 1;
    if (!baseCv || baseCv.width !== N) { baseCv = canvas(N, N); baseImg = baseCv.getContext('2d').createImageData(N, N); }
    const d = baseImg.data;
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) {
      const x = x0 + i * 16, y = y0 + j * 16, f = clamp01(G.field(world, x, y));
      const n = vnoise(x / 240, y / 240, s + 501), m = vnoise(x / 70, y / 70, s + 502), b = (0.8 + 0.4 * n) * (0.93 + 0.14 * m);
      const c = mix(P.g0, P.g1, f);
      d[k] = Math.min(255, c[0] * b); d[k + 1] = Math.min(255, c[1] * b); d[k + 2] = Math.min(255, c[2] * b); d[k + 3] = 255;
    }
    baseCv.getContext('2d').putImageData(baseImg, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(baseCv, 0, 0, N, N, -8 * GR, -8 * GR, N * 16 * GR, N * 16 * GR);
  }
  // las sendas: la red de caminos rectos sin mesetas (cada road px, de roadW de ancho, desde el bloque del origen)
  function roads(g, world, x0, y0, CP, P, G) {
    const B = G.B, RB = G.road / B, WB = G.roadW / B, o = world.origin, span = RB * B, wide = WB * B;
    const startX = (Math.floor(o.x / B) - (WB >> 1)) * B, startY = (Math.floor(o.y / B) - (WB >> 1)) * B;
    const band = (vert, a) => { // a: el borde izquierdo (o de arriba) de la senda
      const gr = vert ? g.createLinearGradient(a - 8, 0, a + wide + 8, 0) : g.createLinearGradient(0, a - 8, 0, a + wide + 8);
      gr.addColorStop(0, rgba(P.acc, 0)); gr.addColorStop(0.22, rgba(P.acc, 0.05)); gr.addColorStop(0.5, rgba(P.acc, 0.075)); gr.addColorStop(0.78, rgba(P.acc, 0.05)); gr.addColorStop(1, rgba(P.acc, 0));
      g.fillStyle = gr;
      if (vert) g.fillRect(a - 8, y0, wide + 16, CP); else g.fillRect(x0, a - 8, CP, wide + 16);
      const mid = a + wide / 2;
      g.save(); g.lineCap = 'round';
      if (P.road === 'lanes') { // carriles: las rayas del borde y la discontinua del centro
        g.strokeStyle = rgba(P.acc, 0.16); g.lineWidth = 0.8; g.beginPath();
        for (const e of [a + 4, a + wide - 4]) { if (vert) { g.moveTo(e, y0); g.lineTo(e, y0 + CP); } else { g.moveTo(x0, e); g.lineTo(x0 + CP, e); } }
        g.stroke();
        g.strokeStyle = rgba(P.acc2, 0.3); g.lineWidth = 1.3; g.setLineDash([10, 12]); g.lineDashOffset = G.mod(vert ? y0 : x0, 22); g.beginPath();
        if (vert) { g.moveTo(mid, y0); g.lineTo(mid, y0 + CP); } else { g.moveTo(x0, mid); g.lineTo(x0 + CP, mid); }
        g.stroke(); g.setLineDash([]);
      } else if (P.road === 'inlay') { // enlosado: dos líneas finas y una incrustación de luz en el centro
        g.strokeStyle = rgba(P.acc, 0.12); g.lineWidth = 0.7; g.beginPath();
        for (const e of [a + 6, a + wide - 6]) { if (vert) { g.moveTo(e, y0); g.lineTo(e, y0 + CP); } else { g.moveTo(x0, e); g.lineTo(x0 + CP, e); } }
        g.stroke();
        g.strokeStyle = rgba(P.acc, 0.2); g.lineWidth = 1; g.setLineDash([2, 6]); g.lineDashOffset = G.mod(vert ? y0 : x0, 8); g.beginPath();
        if (vert) { g.moveTo(mid, y0); g.lineTo(mid, y0 + CP); } else { g.moveTo(x0, mid); g.lineTo(x0 + CP, mid); }
        g.stroke(); g.setLineDash([]);
      } else { // puntos de luz (de su color, no amarillos: no parecen botín) a lo largo de la senda, cada 36 px del mundo, a un lado y al otro
        const dot = glowDot(P.acc);
        for (let t = Math.floor((vert ? y0 : x0) / 36) * 36 - 36; t < (vert ? y0 : x0) + CP + 36; t += 36) {
          const side = (Math.floor(t / 36) & 1) ? 7 : -7, px = vert ? mid + side : t, py = vert ? t : mid + side;
          g.globalAlpha = 0.35; g.drawImage(dot, px - 2.5, py - 2.5, 5, 5); g.globalAlpha = 1;
        }
      }
      g.restore();
    };
    for (let k = Math.floor((x0 - 40 - startX) / span); k <= Math.floor((x0 + CP + 40 - startX) / span); k++) band(true, startX + k * span);
    for (let k = Math.floor((y0 - 40 - startY) / span); k <= Math.floor((y0 + CP + 40 - startY) / span); k++) band(false, startY + k * span);
    // (08-12-2026) Calles con carriles: un paso de cebra a cada lado de cada cruce (barras claras, gastadas por los bordes)
    if (P.road === 'lanes') {
      g.save(); g.fillStyle = 'rgba(226,230,248,.22)';
      const bar = (x, y, w, h) => { g.beginPath(); g.moveTo(x + 1, y); g.arcTo(x + w, y, x + w, y + h, 1); g.arcTo(x + w, y + h, x, y + h, 1); g.arcTo(x, y + h, x, y, 1); g.arcTo(x, y, x + w, y, 1); g.closePath(); g.fill(); };
      for (let i = Math.floor((x0 - 80 - startX) / span); i <= Math.floor((x0 + CP + 80 - startX) / span); i++)
        for (let j = Math.floor((y0 - 80 - startY) / span); j <= Math.floor((y0 + CP + 80 - startY) / span); j++) {
          const ax = startX + i * span, ay = startY + j * span;
          for (let s = 8; s <= wide - 11; s += 6) {
            bar(ax + s, ay - 18, 3, 12); bar(ax + s, ay + wide + 6, 3, 12); // en la calle de arriba a abajo, antes y después del cruce
            bar(ax - 18, ay + s, 12, 3); bar(ax + wide + 6, ay + s, 12, 3); // en la de lado a lado
          }
        }
      g.restore();
    }
  }
  // manchas de luz grandes (en casillas de 300 px del mundo)
  function lights(g, x0, y0, CP, P, s) {
    const C = 300, M = 230;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let gj = Math.floor((y0 - M) / C); gj <= Math.floor((y0 + CP + M) / C); gj++) for (let gi = Math.floor((x0 - M) / C); gi <= Math.floor((x0 + CP + M) / C); gi++) {
      if (hash2(gi, gj, s + 510) > 0.55) continue;
      const x = gi * C + hash2(gi, gj, s + 511) * C, y = gj * C + hash2(gi, gj, s + 512) * C, r = 90 + hash2(gi, gj, s + 513) * 130;
      if (x + r < x0 || x - r > x0 + CP || y + r < y0 || y - r > y0 + CP) continue;
      const c = hash2(gi, gj, s + 514) < 0.7 ? P.acc : P.acc2, a = 0.035 + hash2(gi, gj, s + 515) * 0.05;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(0.5, rgba(c, a * 0.4)); gr.addColorStop(1, rgba(c, 0));
      g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.restore();
  }
  // el detalle de la temática, en casillas fijas al mundo (así no hay costuras): todo lo de un tipo en un solo trazo
  function detail(g, x0, y0, CP, P, s) {
    const cells = (c, m, fn) => { for (let j = Math.floor((y0 - m) / c); j <= Math.floor((y0 + CP + m) / c); j++) for (let i = Math.floor((x0 - m) / c); i <= Math.floor((x0 + CP + m) / c); i++) fn(i, j); };
    const specks = new Path2D(), halos = [];
    g.save(); g.lineCap = 'round';
    if (P.deco === 'tiles') {
      const [tw, th] = P.tile, dark = new Path2D(), light = new Path2D();
      for (let r = Math.floor(y0 / th) - 1; r <= Math.floor((y0 + CP) / th) + 1; r++) {
        const y = r * th, off = (r & 1) ? tw / 2 : 0;
        dark.moveTo(x0, y); dark.lineTo(x0 + CP, y); light.moveTo(x0, y + 0.9); light.lineTo(x0 + CP, y + 0.9);
        for (let c = Math.floor((x0 - off) / tw) - 1; c <= Math.floor((x0 + CP - off) / tw) + 1; c++) {
          const x = c * tw + off; dark.moveTo(x, y); dark.lineTo(x, y + th); light.moveTo(x + 0.9, y); light.lineTo(x + 0.9, y + th);
          const h = hash2(c, r, s + 530); // algunas losas, algo más claras u oscuras
          if (h < 0.22) { g.fillStyle = h < 0.1 ? 'rgba(255,255,255,.028)' : 'rgba(0,0,0,.07)'; g.fillRect(x, y, tw, th); }
        }
      }
      g.lineWidth = 0.8; g.strokeStyle = 'rgba(0,0,0,.28)'; g.stroke(dark); g.strokeStyle = 'rgba(255,255,255,.05)'; g.stroke(light);
      cells(34, 4, (i, j) => { const h = hash2(i, j, s + 531); if (h > 0.18) return; const x = i * 34 + hash2(i, j, s + 532) * 34, y = j * 34 + hash2(i, j, s + 533) * 34; halos.push([x, y, P.flora[Math.floor(hash2(i, j, s + 534) * P.flora.length)], 1.6 + h * 6]); });
    } else if (P.deco === 'sand') {
      const lt = new Path2D(), dk = new Path2D();
      cells(22, 22, (i, j) => {
        const h = hash2(i, j, s + 540); if (h > 0.55) return;
        const x = i * 22 + hash2(i, j, s + 541) * 22, y = j * 22 + hash2(i, j, s + 542) * 22, L = 8 + h * 18;
        lt.moveTo(x - L / 2, y); lt.quadraticCurveTo(x, y - 3, x + L / 2, y); dk.moveTo(x - L / 2, y + 1.2); dk.quadraticCurveTo(x, y - 1.8, x + L / 2, y + 1.2);
      });
      g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,220,170,.07)'; g.stroke(lt); g.strokeStyle = 'rgba(0,0,0,.14)'; g.stroke(dk);
      cells(16, 4, (i, j) => { const h = hash2(i, j, s + 543); if (h > 0.2) return; const x = i * 16 + hash2(i, j, s + 544) * 16, y = j * 16 + hash2(i, j, s + 545) * 16; specks.moveTo(x + 0.7, y); specks.arc(x, y, 0.7, 0, TAU); });
      g.fillStyle = 'rgba(255,230,190,.18)'; g.fill(specks);
      cells(40, 4, (i, j) => { const h = hash2(i, j, s + 546); if (h > 0.12) return; halos.push([i * 40 + hash2(i, j, s + 547) * 40, j * 40 + hash2(i, j, s + 548) * 40, P.flora[0], 2 + h * 10]); });
    } else if (P.deco === 'city') {
      const cr = new Path2D();
      cells(10, 2, (i, j) => { const h = hash2(i, j, s + 550); if (h > 0.4) return; const x = i * 10 + hash2(i, j, s + 551) * 10, y = j * 10 + hash2(i, j, s + 552) * 10; specks.moveTo(x + 0.5, y); specks.arc(x, y, 0.5, 0, TAU); });
      g.fillStyle = 'rgba(200,200,240,.08)'; g.fill(specks);
      cells(70, 30, (i, j) => { // grietas del asfalto
        if (hash2(i, j, s + 553) > 0.35) return;
        let x = i * 70 + hash2(i, j, s + 554) * 70, y = j * 70 + hash2(i, j, s + 555) * 70; cr.moveTo(x, y);
        for (let k = 0; k < 5; k++) { x += (hash2(i, j, s + 556 + k) - 0.5) * 16; y += 3 + hash2(i, j, s + 566 + k) * 6; cr.lineTo(x, y); }
      });
      g.lineWidth = 0.7; g.strokeStyle = 'rgba(0,0,0,.4)'; g.stroke(cr); g.strokeStyle = 'rgba(255,255,255,.04)'; g.translate(0.8, 0.8); g.stroke(cr); g.translate(-0.8, -0.8);
      cells(46, 4, (i, j) => { const h = hash2(i, j, s + 557); if (h > 0.14) return; halos.push([i * 46 + hash2(i, j, s + 558) * 46, j * 46 + hash2(i, j, s + 559) * 46, P.flora[Math.floor(h * 21) % P.flora.length], 1.4 + h * 8]); });
    } else { // briznas, musgo y florecillas
      const blades = new Path2D(), moss = [];
      cells(12, 10, (i, j) => {
        const h = hash2(i, j, s + 520); if (h > (P.deco === 'moss' ? 0.5 : 0.58)) return;
        const x = i * 12 + hash2(i, j, s + 521) * 12, y = j * 12 + hash2(i, j, s + 522) * 12, t = hash2(i, j, s + 523);
        if (t < 0.74) {
          if (P.deco === 'moss' && t < 0.3) { moss.push([x, y, 1.6 + t * 6]); return; }
          const n = 2 + Math.floor(hash2(i, j, s + 524) * 3);
          for (let b = 0; b < n; b++) {
            const bx = x + (b - n / 2) * 1.4, L = 3 + hash2(i + b, j, s + 525) * 4.5, lean = (hash2(i, j + b, s + 526) - 0.5) * 3.5;
            blades.moveTo(bx, y); blades.quadraticCurveTo(bx + lean * 0.2, y - L * 0.6, bx + lean, y - L);
          }
        } else if (t < 0.82) halos.push([x, y, P.flora[Math.floor(hash2(i, j, s + 527) * P.flora.length)], 0.8 + hash2(i, j, s + 528) * 0.7]);
        else if (t > 0.95) { // una florecilla
          const c = P.flora[Math.floor(hash2(i, j, s + 529) * P.flora.length)];
          g.fillStyle = rgba(c, 0.6); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1, 0.7, 0, TAU); g.fill(); }
          halos.push([x, y, c, 1.4]);
        }
      });
      for (const [x, y, r] of moss) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(lift(P.blade, -0.1), 0.32)); gr.addColorStop(1, rgba(P.blade, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      g.lineWidth = 0.7; g.strokeStyle = rgba(P.blade, 0.3); g.stroke(blades);
      g.lineWidth = 0.45; g.strokeStyle = rgba(lift(P.blade, 0.35), 0.22); g.stroke(blades);
    }
    // las motas que brillan: un punto con su halo, pequeños y tenues (que no se confundan con el botín de la partida: por
    // eso tampoco hay amarillos en su flora)
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, c, r] of halos) { g.globalAlpha = 0.38; g.drawImage(glowDot(c), x - r * 1.8, y - r * 1.8, r * 3.6, r * 3.6); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const [x, y, c] of halos) { g.fillStyle = rgba(lift(c, 0.4), 0.7); g.beginPath(); g.arc(x, y, 0.45, 0, TAU); g.fill(); }
    g.restore();
  }

  // ---- Charcos y lagos (agua 1, lava 2, electricidad 3): su forma como máscara (con un margen, para que lo que se
  // difumina cerca del borde del sector no se corte), su resplandor en la tierra, su cuerpo, la orilla que brilla por
  // dentro y su detalle, recortados a la máscara.
  // (08-12-2026, por la tarde) Con las esquinas redondeadas (POOL_R; las de dentro también) y hundidos en el terreno:
  // el líquido está DEPTH px más abajo que el suelo, así que su orilla de enfrente (la de arriba) se ve como una pared de
  // tierra, con su canto de luz arriba, sus vetas y, abajo, la luz del líquido; y esa pared da sombra al líquido. (Los
  // efectos de la partida siguen usando sus rectángulos: js/terrain.js) ----
  const POOL_R = 16; // radio de las esquinas (px del mundo; menos en los lados cortos)
  const DEPTH = 7; // cuánto más hondo está el líquido que el suelo (px del mundo)
  // La silueta de una unión de rectángulos de una rejilla de Q px (los charcos y lagos encajan en la de 16), con todas sus
  // esquinas redondeadas: arcTo redondea igual las de fuera y las de dentro, con radio R o la mitad de sus lados, si son
  // más cortos. Se marcan las casillas, se sigue su contorno (con la forma a la derecha; en un vértice donde dos casillas
  // solo se tocan en diagonal, girando a la derecha: quedan separadas) y se quitan los vértices que no son esquina
  function roundUnion(rects, Q, R) {
    let i0 = Infinity, j0 = Infinity, i1 = -Infinity, j1 = -Infinity;
    for (const r of rects) { i0 = Math.min(i0, Math.floor(r[0] / Q)); j0 = Math.min(j0, Math.floor(r[1] / Q)); i1 = Math.max(i1, Math.ceil(r[2] / Q)); j1 = Math.max(j1, Math.ceil(r[3] / Q)); }
    const ox = i0 - 1, oy = j0 - 1, w = i1 - ox + 1, h = j1 - oy + 1, cell = new Uint8Array(w * h);
    for (const r of rects) for (let j = Math.floor(r[1] / Q); j < Math.ceil(r[3] / Q); j++) for (let i = Math.floor(r[0] / Q); i < Math.ceil(r[2] / Q); i++) cell[(j - oy) * w + (i - ox)] = 1;
    const on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && cell[j * w + i] === 1;
    const W1 = w + 1, out = new Map(), add = (a, b, c, d) => { const k = b * W1 + a; let l = out.get(k); if (!l) out.set(k, (l = [])); l.push([c, d]); };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) {
      if (!on(i, j - 1)) add(i, j, i + 1, j);
      if (!on(i + 1, j)) add(i + 1, j, i + 1, j + 1);
      if (!on(i, j + 1)) add(i + 1, j + 1, i, j + 1);
      if (!on(i - 1, j)) add(i, j + 1, i, j);
    }
    const p = new Path2D();
    for (const [k0, l0] of out) while (l0.length) {
      const si = k0 % W1, sj = (k0 - si) / W1, vs = [[si, sj]];
      let [ci, cj] = l0.pop(), dx = ci - si, dy = cj - sj;
      while (ci !== si || cj !== sj) {
        vs.push([ci, cj]);
        const l = out.get(cj * W1 + ci); if (!l || !l.length) break;
        let k = l.findIndex(([a, b]) => a - ci === -dy && b - cj === dx); if (k < 0) k = 0; // (a la derecha, si puede)
        const [ni, nj] = l.splice(k, 1)[0]; dx = ni - ci; dy = nj - cj; ci = ni; cj = nj;
      }
      const m0 = vs.length, pts = [];
      for (let k = 0; k < m0; k++) {
        const a = vs[(k + m0 - 1) % m0], b = vs[k], c = vs[(k + 1) % m0];
        if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) !== 0) pts.push([(b[0] + ox) * Q, (b[1] + oy) * Q]);
      }
      const m = pts.length; if (m < 3) continue;
      const len = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), a0 = pts[m - 1], b0 = pts[0];
      p.moveTo((a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2);
      for (let k = 0; k < m; k++) { const a = pts[(k + m - 1) % m], b = pts[k], c = pts[(k + 1) % m]; p.arcTo(b[0], b[1], c[0], c[1], Math.min(R, len(a, b) / 2, len(b, c) / 2)); }
      p.closePath();
    }
    return p;
  }
  const LIQ = {
    1: { deep: hex('#0b3442'), mid: hex('#126a78'), shallow: hex('#46d6dc'), rim: hex('#dffeff'), glow: hex('#3fd0d8'), glowA: 0.42 },
    2: { deep: hex('#4a0d06'), mid: hex('#b2300e'), shallow: hex('#ff8a2a'), rim: hex('#ffe7a0'), glow: hex('#ff6a2a'), glowA: 0.55 },
    3: { deep: hex('#160f3a'), mid: hex('#3a2a96'), shallow: hex('#8a7dff'), rim: hex('#f0ecff'), glow: hex('#8c78ff'), glowA: 0.5 },
  };
  const PM = 32; // margen de las máscaras (px del mundo)
  let mk = null; // lienzos de trabajo, del tamaño del sector con su margen
  function work() {
    const n = (SS.WorldConst.CP + 2 * PM) * GR;
    if (!mk || mk.n !== n) mk = { n, mask: canvas(n, n), liq: canvas(n, n), a: canvas(n, n), b: canvas(n, n) };
    return mk;
  }
  function pools(g, world, x0, y0, CP, P, G, s) {
    const zs = G.poolsIn(world, x0 - PM - 8, y0 - PM - 8, x0 + CP + PM + 8, y0 + CP + PM + 8, []);
    if (!zs.length) return;
    const W = work(), n = W.n, ox = (x0 - PM) * GR, oy = (y0 - PM) * GR, D = DEPTH * GR;
    const toW = (c) => c.setTransform(GR, 0, 0, GR, -ox, -oy); // (dibujar en px del mundo en un lienzo de trabajo)
    const reset = (c) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none'; c.clearRect(0, 0, n, n); };
    // en el lienzo de trabajo a: la máscara A desplazada ay px menos la B desplazada by px (una franja junto a sus bordes),
    // y luego de un color
    const A = W.a.getContext('2d');
    const diff = (MA, ay, MB, by) => { reset(A); A.drawImage(MA, 0, ay); A.globalCompositeOperation = 'destination-out'; A.drawImage(MB, 0, by); A.globalCompositeOperation = 'source-over'; };
    const tint = (c, a) => { A.globalCompositeOperation = 'source-in'; A.fillStyle = rgba(c, a); A.fillRect(0, 0, n, n); A.globalCompositeOperation = 'source-over'; };
    // la tierra de la orilla: el suelo del escenario, en sombra (como las paredes de las mesetas, mira hacia nosotros)
    const ground0 = mix(P.g0, P.g1, 0.5), earth = lift(ground0, -0.42);
    for (const t of [1, 3, 2]) {
      const list = zs.filter((z) => z.t === t); if (!list.length) continue;
      const L = LIQ[t], mc = W.mask.getContext('2d');
      // la forma (redondeada) y el líquido: la forma sin la franja de su orilla de arriba, que queda como pared
      reset(mc); toW(mc); mc.fillStyle = '#fff'; mc.fill(roundUnion(list.flatMap((z) => z.r), 16, POOL_R));
      const lc = W.liq.getContext('2d'); reset(lc); lc.drawImage(W.mask, 0, 0); lc.globalCompositeOperation = 'destination-in'; lc.drawImage(W.mask, 0, D); lc.globalCompositeOperation = 'source-over';
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      const ax = -PM * GR, ay = -PM * GR; // (dónde va cada lienzo de trabajo en el del sector)
      // 1) su resplandor sobre la tierra (algo menos que antes: ahora está hundido)
      reset(A); A.drawImage(W.mask, 0, 0); tint(L.glow, 1);
      g.globalAlpha = L.glowA * 0.65; g.filter = `blur(${10 * GR}px)`; g.drawImage(W.a, ax, ay); g.filter = 'none'; g.globalAlpha = 1;
      // 2) la orilla hundida: la pared de tierra (la forma menos el líquido), sus vetas, su canto de luz arriba, el canto
      //    de delante y, abajo, la luz del líquido que la alumbra
      diff(W.mask, 0, W.liq, 0); tint(earth, 1);
      A.globalCompositeOperation = 'source-atop'; toW(A); A.strokeStyle = 'rgba(0,0,0,.22)'; A.lineWidth = 0.8; A.beginPath();
      for (let x = Math.floor((x0 - PM) / 4) * 4; x < x0 + CP + PM; x += 4) if (hash2(x >> 2, 0, s + 640) < 0.5) { A.moveTo(x, y0 - PM); A.lineTo(x, y0 + CP + PM); }
      A.stroke(); A.setTransform(1, 0, 0, 1, 0, 0); A.globalCompositeOperation = 'source-over';
      g.drawImage(W.a, ax, ay);
      diff(W.liq, -D * 0.55, W.liq, 0); A.globalCompositeOperation = 'destination-in'; A.drawImage(W.mask, 0, 0); tint([0, 0, 0], 0.25); g.drawImage(W.a, ax, ay); // (más oscura abajo)
      diff(W.mask, 0, W.mask, 1.2 * GR); tint(lift(ground0, 0.3), 0.5); g.drawImage(W.a, ax, ay); // el canto de arriba
      diff(W.mask, 0, W.mask, -1.2 * GR); tint(lift(ground0, 0.3), 0.35); g.drawImage(W.a, ax, ay + 1.2 * GR); // el de delante, por fuera
      diff(W.liq, -3 * GR, W.liq, 0); A.globalCompositeOperation = 'destination-in'; A.drawImage(W.mask, 0, 0); tint(L.glow, 0.55);
      g.globalCompositeOperation = 'lighter'; g.filter = `blur(${GR}px)`; g.drawImage(W.a, ax, ay); g.filter = 'none'; g.globalCompositeOperation = 'source-over';
      // 3) su cuerpo: lo hondo oscuro y, hacia la orilla, más claro (la máscara del líquido difuminada lo dice)
      const Bc = W.b.getContext('2d'); reset(Bc);
      Bc.fillStyle = rgba(L.deep); Bc.fillRect(0, 0, n, n);
      band(Bc, W.a, W.liq, n, L.mid, 22 * GR, 0.85);
      band(Bc, W.a, W.liq, n, L.shallow, 7 * GR, 0.7);
      band(Bc, W.a, W.liq, n, L.rim, 1.4 * GR, 0.85);
      // 4) su detalle, en px del mundo
      toW(Bc); liquidDetail(Bc, t, list, x0 - PM, y0 - PM, CP + 2 * PM, s, L); Bc.setTransform(1, 0, 0, 1, 0, 0);
      // 5) la sombra de la orilla sobre el líquido: la de la pared, arriba, y (con la luna arriba a la izquierda) un poco
      //    la del lado izquierdo
      diff(W.liq, 0, W.liq, 7 * GR); tint([0, 0, 0], 0.55); Bc.filter = `blur(${2.5 * GR}px)`; Bc.drawImage(W.a, 0, 0);
      reset(A); A.drawImage(W.liq, 0, 0); A.globalCompositeOperation = 'destination-out'; A.drawImage(W.liq, 4 * GR, 0); tint([0, 0, 0], 0.35); Bc.drawImage(W.a, 0, 0); Bc.filter = 'none';
      // recortado al líquido
      Bc.globalCompositeOperation = 'destination-in'; Bc.drawImage(W.liq, 0, 0); Bc.globalCompositeOperation = 'source-over';
      g.drawImage(W.b, ax, ay);
      g.restore();
    }
  }
  // una franja de color c pegada a la orilla por dentro, de unos w px de ancho: c donde la máscara difuminada aún no es
  // entera (cerca de la orilla); se pinta en dst (que ya tiene lo de debajo)
  function band(dst, tmp, mask, n, c, w, a) {
    const T = tmp.getContext('2d');
    T.setTransform(1, 0, 0, 1, 0, 0); T.globalCompositeOperation = 'source-over'; T.clearRect(0, 0, n, n);
    T.fillStyle = rgba(c); T.fillRect(0, 0, n, n);
    T.globalCompositeOperation = 'destination-out'; T.filter = `blur(${w / 2}px)`; T.drawImage(mask, 0, 0); T.filter = 'none';
    T.globalCompositeOperation = 'destination-in'; T.drawImage(mask, 0, 0); T.globalCompositeOperation = 'source-over';
    dst.save(); dst.setTransform(1, 0, 0, 1, 0, 0); dst.globalAlpha = a; dst.drawImage(tmp, 0, 0); dst.restore();
  }
  function liquidDetail(c, t, list, bx, by, bw, s, L) {
    const inside = (x, y) => list.some((z) => z.r.some((r) => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]));
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    if (t === 1) { // agua: reflejos ondulados y destellos
      const p = new Path2D();
      for (let y = Math.floor(by / 9) * 9; y < by + bw; y += 9) {
        const ph = hash2(0, Math.floor(y / 9), s + 601) * TAU; let started = false;
        for (let x = bx; x <= bx + bw; x += 4) {
          const yy = y + Math.sin(x / 11 + ph) * 1.6, on_ = inside(x, yy) && (Math.sin(x / 23 + ph * 2) > 0.1);
          if (on_ && !started) { p.moveTo(x, yy); started = true; } else if (on_) p.lineTo(x, yy); else started = false;
        }
      }
      c.lineWidth = 0.8; c.strokeStyle = rgba(L.shallow, 0.22); c.stroke(p);
      c.globalCompositeOperation = 'lighter';
      for (let j = Math.floor(by / 20); j <= Math.floor((by + bw) / 20); j++) for (let i = Math.floor(bx / 20); i <= Math.floor((bx + bw) / 20); i++) {
        if (hash2(i, j, s + 602) > 0.22) continue;
        const x = i * 20 + hash2(i, j, s + 603) * 20, y = j * 20 + hash2(i, j, s + 604) * 20; if (!inside(x, y)) continue;
        c.globalAlpha = 0.7; c.drawImage(glowDot(L.rim), x - 3, y - 3, 6, 6);
      }
    } else if (t === 2) { // magma: placas de costra oscura y su núcleo encendido entre ellas
      c.globalCompositeOperation = 'lighter';
      for (let j = Math.floor(by / 26); j <= Math.floor((by + bw) / 26); j++) for (let i = Math.floor(bx / 26); i <= Math.floor((bx + bw) / 26); i++) {
        const x = i * 26 + hash2(i, j, s + 611) * 26, y = j * 26 + hash2(i, j, s + 612) * 26; if (!inside(x, y)) continue;
        const r = 8 + hash2(i, j, s + 613) * 12, gr = c.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(255,230,140,.55)'); gr.addColorStop(0.4, 'rgba(255,140,40,.25)'); gr.addColorStop(1, 'rgba(255,90,20,0)');
        c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      c.globalCompositeOperation = 'source-over';
      for (let j = Math.floor(by / 34); j <= Math.floor((by + bw) / 34); j++) for (let i = Math.floor(bx / 34); i <= Math.floor((bx + bw) / 34); i++) {
        if (hash2(i, j, s + 614) > 0.5) continue;
        const x = i * 34 + hash2(i, j, s + 615) * 34, y = j * 34 + hash2(i, j, s + 616) * 34; if (!inside(x, y)) continue;
        const r = 4 + hash2(i, j, s + 617) * 5, k = 6, p = new Path2D();
        for (let q = 0; q < k; q++) { const a = (q / k) * TAU, rr = r * (0.7 + hash2(i * 7 + q, j, s + 618) * 0.5); if (q) p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); else p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.7); }
        p.closePath(); c.fillStyle = 'rgba(40,12,8,.85)'; c.fill(p); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,170,80,.75)'; c.stroke(p);
      }
    } else { // plasma: pulsos de luz por dentro, rayos que lo cruzan y chispas
      c.globalCompositeOperation = 'lighter';
      for (let j = Math.floor(by / 30); j <= Math.floor((by + bw) / 30); j++) for (let i = Math.floor(bx / 30); i <= Math.floor((bx + bw) / 30); i++) {
        const x = i * 30 + hash2(i, j, s + 631) * 30, y = j * 30 + hash2(i, j, s + 632) * 30; if (!inside(x, y)) continue;
        const r = 10 + hash2(i, j, s + 633) * 14, gr = c.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, 'rgba(170,150,255,.32)'); gr.addColorStop(1, 'rgba(120,90,255,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      c.globalCompositeOperation = 'source-over';
      c.shadowColor = rgba(L.glow); c.shadowBlur = 6 * GR;
      for (let j = Math.floor(by / 32); j <= Math.floor((by + bw) / 32); j++) for (let i = Math.floor(bx / 32); i <= Math.floor((bx + bw) / 32); i++) {
        if (hash2(i, j, s + 621) > 0.7) continue;
        let x = i * 32 + hash2(i, j, s + 622) * 32, y = j * 32 + hash2(i, j, s + 623) * 32; if (!inside(x, y)) continue;
        const p = new Path2D(); p.moveTo(x, y); const a0 = hash2(i, j, s + 624) * TAU;
        for (let q = 0; q < 6; q++) { const a = a0 + (hash2(i, j * 9 + q, s + 625) - 0.5) * 1.6; x += Math.cos(a) * 7; y += Math.sin(a) * 7; p.lineTo(x, y); }
        c.lineWidth = 1.1; c.strokeStyle = rgba(L.shallow, 0.8); c.stroke(p); c.lineWidth = 0.5; c.strokeStyle = rgba(L.rim, 0.95); c.stroke(p);
      }
    }
    c.restore();
  }

  // ---- Mesetas: losas de cristal en relieve, con las esquinas redondeadas (a petición, la noche del 08-12-2026; antes,
  // en ángulo recto: _retirado/elementos-cristal-primeros/). Su forma (los bloques de B px de highBlock que tocan el
  // sector, con un margen) se hace máscara con trazos: cada bloque con sus esquinas de fuera redondeadas (las que no
  // tienen otro bloque a ninguno de sus dos lados) y, en cada esquina de dentro (dos lados de meseta y la diagonal
  // libre), un relleno curvo; todas de radio ROUND. Con esa máscara, a la resolución del suelo: su sombra, su pared (la
  // máscara barrida H px hacia abajo, más clara arriba, con vetas y el pie oscuro), su cara de arriba (un mismo cristal
  // con tonos de un ruido del mundo, algún reflejo y destello) y sus cantos (claros arriba y a los lados; delante, donde
  // empieza la pared, la luz del escenario). Todo sigue la curva. (La colisión sigue en los bloques cuadrados:
  // js/terrain.js) (La primera versión difuminaba la máscara y la volvía a cortar leyendo sus píxeles: igual de redonda,
  // pero unos ms más lenta por sector) ----
  const ROUND = 10; // el radio de las esquinas (px del mundo; los bloques son de 32: hasta 16 no se tocan dos curvas)
  const PH = 24; // margen de la máscara alrededor del sector (px del mundo; más que lo que llegan su sombra y sus cantos)
  let pw = null;
  function pwork(CP) {
    const n1 = CP + 2 * PH, n2 = n1 * GR;
    if (!pw || pw.n1 !== n1) pw = { n1, n2, noise: null, M: canvas(n2, n2), A: canvas(n2, n2), W: canvas(n2, n2), T: canvas(n2, n2) };
    return pw;
  }
  // la silueta redondeada de una lista de bloques [i, j] de B px (sol(i, j): ¿es meseta?)
  function plateShape(list, B, sol) {
    const R = ROUND, p = new Path2D();
    for (const [i, j] of list) {
      const x = i * B, y = j * B, X = x + B, Y = y + B, n = sol(i, j - 1), s = sol(i, j + 1), w = sol(i - 1, j), e = sol(i + 1, j);
      const tl = !n && !w ? R : 0, tr = !n && !e ? R : 0, br = !s && !e ? R : 0, bl = !s && !w ? R : 0;
      p.moveTo(x + tl, y); p.lineTo(X - tr, y); if (tr) p.arcTo(X, y, X, y + tr, tr);
      p.lineTo(X, Y - br); if (br) p.arcTo(X, Y, X - br, Y, br);
      p.lineTo(x + bl, Y); if (bl) p.arcTo(x, Y, x, Y - bl, bl);
      p.lineTo(x, y + tl); if (tl) p.arcTo(x, y, x + tl, y, tl);
      p.closePath();
      // las esquinas de dentro, en el hueco de la diagonal (sx, sy: hacia él)
      for (const [vx, vy, sx, sy, a, b] of [[x, y, -1, -1, w, n], [X, y, 1, -1, e, n], [X, Y, 1, 1, e, s], [x, Y, -1, 1, w, s]]) {
        if (!a || !b || sol(i + sx, j + sy)) continue;
        p.moveTo(vx, vy); p.lineTo(vx + sx * R, vy); p.arcTo(vx, vy, vx, vy + sy * R, R); p.closePath();
      }
    }
    return p;
  }
  function plateaus(g, world, x0, y0, CP, P, G, s) {
    const B = G.B, H = G.H, hb = (i, j) => G.highBlock(world, i, j), m = PH + 4;
    const bi0 = Math.floor((x0 - m) / B), bi1 = Math.floor((x0 + CP + m) / B), bj0 = Math.floor((y0 - m - H) / B), bj1 = Math.floor((y0 + CP + m) / B);
    const list = [];
    for (let j = bj0; j <= bj1; j++) for (let i = bi0; i <= bi1; i++) if (hb(i, j)) list.push([i, j]);
    if (!list.length) return;
    const K = pwork(CP), n1 = K.n1, n2 = K.n2, bx = x0 - PH, by = y0 - PH, C = P.plate, off = -PH * GR;
    // 1) la máscara redondeada
    const Mc = K.M.getContext('2d'); Mc.setTransform(1, 0, 0, 1, 0, 0); Mc.clearRect(0, 0, n2, n2);
    Mc.setTransform(GR, 0, 0, GR, -bx * GR, -by * GR); Mc.fillStyle = '#fff'; Mc.fill(plateShape(list, B, hb)); Mc.setTransform(1, 0, 0, 1, 0, 0);
    // (un lienzo de trabajo T con la máscara menos ella misma desplazada dx, dy px del mundo: una franja junto a sus bordes)
    const Tc = K.T.getContext('2d');
    const tReset = () => { Tc.setTransform(1, 0, 0, 1, 0, 0); Tc.globalCompositeOperation = 'source-over'; Tc.globalAlpha = 1; Tc.filter = 'none'; Tc.clearRect(0, 0, n2, n2); };
    const tColor = (c, a) => { Tc.globalCompositeOperation = 'source-in'; Tc.fillStyle = rgba(c, a); Tc.fillRect(0, 0, n2, n2); Tc.globalCompositeOperation = 'source-over'; };
    const tBand = (dx, dy, ox = 0, oy = 0) => { tReset(); Tc.drawImage(K.M, ox * GR, oy * GR); Tc.globalCompositeOperation = 'destination-out'; Tc.drawImage(K.M, (ox + dx) * GR, (oy + dy) * GR); Tc.globalCompositeOperation = 'source-over'; };
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    // 2) su sombra: la forma con su pared, difuminada, abajo y a la derecha
    tReset(); Tc.drawImage(K.M, 0, 0); Tc.drawImage(K.M, 0, H * GR); tColor([0, 0, 0], 1);
    g.globalAlpha = 0.42; g.filter = `blur(${5 * GR}px)`; g.drawImage(K.T, off + 3 * GR, off + 5 * GR); g.filter = 'none'; g.globalAlpha = 1;
    // 3) su pared: la máscara barrida hacia abajo, oscura, y encima copias claras que se acumulan arriba (más clara junto
    //    al canto); vetas; el pie oscuro; y sin lo que tapa la cara de arriba
    const Wc = K.W.getContext('2d'); Wc.setTransform(1, 0, 0, 1, 0, 0); Wc.globalCompositeOperation = 'source-over'; Wc.globalAlpha = 1; Wc.clearRect(0, 0, n2, n2);
    tReset(); Tc.drawImage(K.M, 0, 0); tColor(C.wall1, 1);
    for (let t = 1; t <= H; t += 0.75) Wc.drawImage(K.T, 0, Math.round(t * GR));
    tReset(); Tc.drawImage(K.M, 0, 0); tColor(C.wall0, 1);
    Wc.globalAlpha = 0.1; for (let t = 0.75; t <= H; t += 0.75) Wc.drawImage(K.T, 0, Math.round(t * GR)); Wc.globalAlpha = 1;
    Wc.globalCompositeOperation = 'source-atop'; Wc.setTransform(GR, 0, 0, GR, -bx * GR, -by * GR); Wc.strokeStyle = 'rgba(255,255,255,.06)'; Wc.lineWidth = 0.6; Wc.beginPath();
    for (let x = Math.floor(bx / 5) * 5; x < bx + n1; x += 5) if (hash2(Math.floor(x / 5), 0, s + 701) < 0.45) { Wc.moveTo(x, by); Wc.lineTo(x + 0.6, by + n1); }
    Wc.stroke(); Wc.setTransform(1, 0, 0, 1, 0, 0); Wc.globalCompositeOperation = 'source-over';
    tBand(0, -1.3, 0, H); tColor([0, 0, 0], 0.42); Wc.drawImage(K.T, 0, 0);
    Wc.globalCompositeOperation = 'destination-out'; Wc.drawImage(K.M, 0, 0); Wc.globalCompositeOperation = 'source-over';
    g.drawImage(K.W, off, off);
    // 4) su cara de arriba: sus tonos (un ruido suave del mundo, cada 16 px, ampliado con suavizado), reflejos y destellos,
    //    recortada a la máscara
    const Ac = K.A.getContext('2d'); Ac.setTransform(1, 0, 0, 1, 0, 0); Ac.globalCompositeOperation = 'source-over'; Ac.globalAlpha = 1; Ac.clearRect(0, 0, n2, n2);
    const N = Math.ceil(n1 / 16) + 1;
    if (!K.noise || K.noise.width !== N) { K.noise = canvas(N, N); K.noiseImg = K.noise.getContext('2d').createImageData(N, N); }
    const nd = K.noiseImg.data;
    for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 4) { const c = mix(C.top0, C.top1, vnoise((bx + i * 16) / 150, (by + j * 16) / 150, s + 702)); nd[k] = c[0]; nd[k + 1] = c[1]; nd[k + 2] = c[2]; nd[k + 3] = 255; }
    K.noise.getContext('2d').putImageData(K.noiseImg, 0, 0);
    Ac.imageSmoothingEnabled = true; Ac.drawImage(K.noise, 0, 0, N, N, -8 * GR, -8 * GR, N * 16 * GR, N * 16 * GR);
    Ac.setTransform(GR, 0, 0, GR, -bx * GR, -by * GR); Ac.lineCap = 'round';
    const refl = new Path2D();
    for (const [i, j] of list) {
      const x = i * B, y = j * B;
      if (hash2(i, j, s + 707) < 0.12) { const t = 6 + hash2(i, j, s + 708) * 14; refl.moveTo(x + t, y + 3); refl.lineTo(x + 3, y + t); refl.moveTo(x + t + 5, y + 3); refl.lineTo(x + 3, y + t + 5); }
      if (hash2(i, j, s + 703) < 0.12) { Ac.globalCompositeOperation = 'lighter'; Ac.globalAlpha = 0.45; const r = 1.6 + hash2(i, j, s + 704) * 2.4; Ac.drawImage(glowDot(C.edge), x + 6 + hash2(i, j, s + 705) * (B - 12) - r, y + 6 + hash2(i, j, s + 706) * (B - 12) - r, 2 * r, 2 * r); Ac.globalAlpha = 1; Ac.globalCompositeOperation = 'source-over'; }
    }
    Ac.lineWidth = 0.8; Ac.strokeStyle = 'rgba(255,255,255,.05)'; Ac.stroke(refl);
    Ac.setTransform(1, 0, 0, 1, 0, 0); Ac.globalCompositeOperation = 'destination-in'; Ac.drawImage(K.M, 0, 0); Ac.globalCompositeOperation = 'source-over';
    g.drawImage(K.A, off, off);
    // 5) sus cantos: claro arriba, más tenue a los lados y, delante, la luz del escenario con su resplandor
    tBand(0, 1.1); tColor([255, 255, 255], 0.42); g.drawImage(K.T, off, off);
    tBand(0.9, 0); tColor([255, 255, 255], 0.2); g.drawImage(K.T, off, off);
    tBand(-0.9, 0); tColor([255, 255, 255], 0.14); g.drawImage(K.T, off, off);
    tBand(0, -1.4); tColor(lift(C.edge, 0.3), 0.85);
    g.shadowColor = rgba(C.edge, 0.9); g.shadowBlur = 5 * GR; g.drawImage(K.T, off, off);
    g.restore();
  }

  // ---- El borde de una arena (world.bound): fuera, oscuro; el límite, una línea de luz; en el Coliseo (ring), un marco
  // de bloques de cristal con su canto dorado por dentro ----
  function arenaEdge(g, world, x0, y0, CP, P, G, ring) {
    const o = world.origin, Rb = world.bound, W = G.arenaW, far = Rb + W;
    // (¿toca el sector al borde?)
    const near = (v0, v1, c) => Math.max(Math.abs(v0 - c), Math.abs(v1 - c));
    const dMax = Math.max(near(x0, x0 + CP, o.x), near(y0, y0 + CP, o.y));
    if (dMax < Rb - W - 12) return;
    g.save();
    const sq = (r) => { g.rect(o.x - r, o.y - r, 2 * r, 2 * r); };
    g.fillStyle = 'rgba(4,5,9,.82)'; g.beginPath(); g.rect(x0 - 2, y0 - 2, CP + 4, CP + 4); sq(Rb); g.fill('evenodd');
    if (ring) {
      const a = Rb - W / 2, b = Rb + W / 2, st = P.m.stone;
      // sombra hacia dentro
      for (const [d, al] of [[10, 0.08], [5, 0.12], [2, 0.18]]) { g.strokeStyle = `rgba(0,0,0,${al})`; g.lineWidth = d * 2; g.beginPath(); sq(a - d); g.stroke(); }
      g.beginPath(); sq(b); sq(a); const gr = g.createLinearGradient(o.x - b, o.y - b, o.x + b, o.y + b); gr.addColorStop(0, rgba(lift(st.top, 0.05))); gr.addColorStop(1, rgba(st.bot)); g.fillStyle = gr; g.fill('evenodd');
      // juntas de los bloques a lo largo de cada lado
      const BL = G.arenaBlock, j = new Path2D();
      for (let t = -b; t <= b; t += BL) { j.moveTo(o.x + t, o.y - b); j.lineTo(o.x + t, o.y - a); j.moveTo(o.x + t, o.y + a); j.lineTo(o.x + t, o.y + b); j.moveTo(o.x - b, o.y + t); j.lineTo(o.x - a, o.y + t); j.moveTo(o.x + a, o.y + t); j.lineTo(o.x + b, o.y + t); }
      g.lineWidth = 0.7; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(j);
      g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); sq(b - 0.6); g.stroke();
      g.shadowColor = rgba(P.acc, 0.9); g.shadowBlur = 6 * GR; g.lineWidth = 1.3; g.strokeStyle = rgba(lift(P.acc, 0.2), 0.9); g.beginPath(); sq(a + 0.6); g.stroke();
    } else {
      g.shadowColor = rgba(P.acc, 0.9); g.shadowBlur = 8 * GR; g.lineWidth = 1.4; g.strokeStyle = rgba(lift(P.acc, 0.3), 0.85); g.beginPath(); sq(Rb); g.stroke();
    }
    g.restore();
  }

  // ================= SOMBRAS DE LOS ELEMENTOS =================
  function shadow(w, h) {
    const k = 4, s = canvas((w + 8) * k, (h + 6) * k), g = s.getContext('2d');
    const cx = s.width / 2, cy = s.height / 2, gr = g.createRadialGradient(cx, cy, 0, cx, cy, (w / 2 + 3) * k);
    gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.setTransform(1, 0, 0, (h + 6) / (w + 8), 0, cy * (1 - (h + 6) / (w + 8)));
    g.fillStyle = gr; g.fillRect(0, 0, s.width, s.width);
    s.gw = w + 8; s.gh = h + 6; s.smooth = true;
    return s;
  }

  // (Los primeros elementos de cristal, una versión de cada dibujo de pixel art de js/data/elementos.js con su mismo
  // tamaño, se quitaron la noche del 08-12-2026 a petición: no gustaron. Están en _retirado/elementos-cristal-primeros/.
  // Los de ahora, diseñados de nuevo para cada mapa, en js/cristal-elementos.js)

  SS.Cristal = { on, ground, shadow, bg, PAL, glowDot, rgba, mix, lift, hex };
})();
