/* Anime Survivor — los mapas de la partida (09-12-2026, los nuevos del usuario: su carpeta «NUEVOS MAPAS», ahora en
   assets/terrain/src/, preparada con tools/pack-mapas.py).
   La Aldea de Konoha, desde el 12-12-2026, es otra cosa: un mapa de baldosas de 32 x 32 con los dibujos del usuario
   (sceneKonoha, más abajo; el de antes, guardado en KONOHA_ANTIGUA). Lo de aquí abajo es para los demás.
   Cada mapa (MAPS, un bioma de SS.BIOMES con el mismo nombre; la lista de la partida está en SS.TERRAINS, en
   js/data/levels.js) tiene:
   - Su suelo: la textura del usuario en mosaico (assets/terrain/suelo/<suelo>.png, ya repetida en espejo para que no se
     vean las costuras), anclada al mundo, a 1 px del juego por píxel.
   - Sus elementos (assets/terrain/elementos/):
     · Árboles (arbol-<mapa>): obstáculos grandes; solo choca el tronco; no se rompen.
     · Rocas (roca, la misma en todos): obstáculos medianos; las técnicas las rompen (def.brk; a veces sueltan un objeto,
       ver PROP_BREAK en js/game.js).
     · Hierba (hierba-<mapa>): decoración plana que se pisa (no choca); las técnicas también la rompen y a veces suelta
       un objeto, como las rocas.
   - Charcos (los rectángulos de agua y lava, assets/terrain/liquidos/, con su borde): el agua frena y la lava quema
     (lo hace js/game.js, ZONES). Y baldosas de curación (elementos/curacion.png): mientras se está encima, curan
     (ZONES.heal en js/game.js); brillan con un resplandor verde que late (drawHealGlow en js/game.js, con heals).
   Nada sale a menos de CLEAR px del origen del mundo (donde aparece el personaje al cambiar de mapa). Todo se genera
   por sectores (CP px) a partir de la semilla del mundo: siempre igual para la misma semilla.
   Las arenas cerradas (world.bound: la Arena Final del jefe final y la Grieta Dimensional de las grietas): sin charcos ni
   baldosas; fuera del cuadrado, el suelo se oscurece, con una línea en el borde.
   (Del 09-12-2026 por la mañana a este cambio, sin mapas: un único bioma vacío, «vacio», un suelo liso de un color; los
   mapas de antes, en el historial de git, antes del commit «Quitar todos los mapas y sus elementos».) */
(function () {
  'use strict';
  const SS = window.SS, { hash2 } = SS.PX;
  const { CP, TC } = SS.WorldConst, TN = CP / TC;
  const DIR = 'assets/terrain/';
  const CLEAR = 120; // radio libre alrededor del origen
  const G = 64; // rejilla de los elementos: como mucho un obstáculo y una mata de hierba por celda
  // Charcos: uno como mucho por celda de POOL.grid px (con probabilidad chance del mapa), de w x h px (en múltiplos de
  // snap), dentro de su celda con margen. Baldosas de curación: como mucho una por celda de HEAL.grid px
  const POOL = { grid: 448, w: [64, 176], h: [48, 128], snap: 16, rim: 3 };
  const HEAL = { grid: 704, size: 28 };
  const ZONE_ID = [null, 'water', 'lava', 'elec', 'heal'];
  const ZN = { water: 1, lava: 2, elec: 3, heal: 4 };

  // Los mapas. suelo: su textura; bg: el color que se ve un instante donde aún no se ha pintado; arbol / hierba: sus
  // dibujos (null, sin); trees / rocks: probabilidad de que una celda de G px tenga un árbol o una roca; grass: la de
  // que tenga una mata de hierba; pools: [tipo, peso] de sus charcos; poolChance: probabilidad de charco por celda;
  // heal: probabilidad de baldosa de curación por celda; bound: arena cerrada (la mitad de su lado); dark: mapa oscuro
  // (el personaje ilumina su alrededor: el Palacio Negro y la Grieta Dimensional, a petición del usuario)
  const MAPS = {
    // la Aldea de Konoha, desde el 12-12-2026: la de baldosas de 32 x 32 (KONOHA, más abajo; sceneKonoha)
    konoha: { konoha: true, bg: '#4f9a2a', heal: 0.4 },
    wano: { suelo: 'wano', bg: '#4fae24', arbol: null, hierba: 'wano', trees: 0, rocks: 0.08, grass: 0.4, pools: [['water', 1]], poolChance: 0.5, heal: 0.4 },
    namek: { suelo: 'namek', bg: '#1cb08a', arbol: 'namek', hierba: 'namek', trees: 0.1, rocks: 0.05, grass: 0.3, pools: [['water', 1]], poolChance: 0.55, heal: 0.4 },
    shibuya: { suelo: 'shibuya', bg: '#7a7e80', arbol: 'shibuya', hierba: 'shibuya', trees: 0.08, rocks: 0.07, grass: 0.25, pools: [['water', 1]], poolChance: 0.35, heal: 0.4 },
    palacio: { dark: true, suelo: 'palacio', bg: '#1c1624', arbol: 'palacio', hierba: null, trees: 0.1, rocks: 0.07, grass: 0, pools: [['lava', 1]], poolChance: 0.45, heal: 0.4 },
    continente: { suelo: 'continente', bg: '#1c4a1c', arbol: 'continente', hierba: 'continente', trees: 0.12, rocks: 0.05, grass: 0.3, pools: [['lava', 2], ['water', 1]], poolChance: 0.5, heal: 0.4 },
    grieta: { dark: true, suelo: 'grieta', bg: '#1a0f2e', arbol: null, hierba: null, trees: 0, rocks: 0.03, grass: 0, pools: [], poolChance: 0, heal: 0 },
    arena: { suelo: 'arena', bg: '#efe3cc', arbol: null, hierba: null, trees: 0, rocks: 0, grass: 0, pools: [], poolChance: 0, heal: 0, bound: 496 },
  };
  // COPIA DEL MAPA DE KONOHA DE ANTES (hasta el 12-12-2026, a petición del usuario, por si no le gusta el nuevo): sus
  // imágenes siguen en assets/terrain/ (suelo/konoha.png, elementos/arbol-konoha.png y hierba-konoha.png). Para volver a
  // él, KONOHA_ANTIGUA = true (y el mapa nuevo deja de usarse; sus imágenes, en assets/terrain/konoha/, ni se piden)
  const KONOHA_ANTIGUA = false;
  if (KONOHA_ANTIGUA) MAPS.konoha = { suelo: 'konoha', bg: '#4cbc1c', arbol: 'konoha', hierba: 'konoha', trees: 0.13, rocks: 0.04, grass: 0.3, pools: [['water', 1]], poolChance: 0.45, heal: 0.4 };

  // ---- Imágenes: se crean sin pedirlas (_src) y se piden con load (todas, o las de unos mapas) ----
  const images = [], bySc = {}, cache = {};
  function img(path) {
    if (cache[path]) return cache[path];
    const im = new Image(); im._src = DIR + path; im.k = 1; images.push(im);
    return (cache[path] = im);
  }
  const done = (im) => im.complete && im.naturalWidth > 0 && !!im.src;
  function load(ids) {
    const list = ids ? ids.flatMap((id) => bySc[id] || []) : images;
    for (const im of list) if (!im.src) im.src = im._src;
    return Promise.all(list.map((im) => (done(im) || (im.src && im.complete) ? null : new Promise((res) => { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); }))));
  }
  const loaded = () => images.every(done);
  const ready = (id) => (bySc[id] || []).every(done);

  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const snap = (v, s) => Math.round(v / s) * s;
  const lerp = (r, t) => r[0] + (r[1] - r[0]) * t;

  // ---- Charcos y baldosas de curación: rectángulos { t: tipo (número de ZONE_ID), x0, y0, x1, y1 } ----
  // (cada uno se calcula una vez por mundo; world._zc los guarda)
  function poolAt(world, M, i, j) {
    const key = 'p' + i + ',' + j, zc = world._zc || (world._zc = new Map());
    if (zc.has(key)) return zc.get(key);
    let z = null;
    const s = world.seed, h = (k) => hash2(i, j, s + 300 + k * 17);
    if (!world.bound && M.poolChance && h(0) < M.poolChance) {
      const w = snap(lerp(POOL.w, h(1)), POOL.snap), hh = snap(lerp(POOL.h, h(2)), POOL.snap), m = 24;
      const x0 = snap(i * POOL.grid + m + h(3) * (POOL.grid - w - 2 * m), POOL.snap), y0 = snap(j * POOL.grid + m + h(4) * (POOL.grid - hh - 2 * m), POOL.snap);
      let tot = 0; for (const [, p] of M.pools) tot += p;
      let r = h(5) * tot, t = M.pools[0][0]; for (const [tt, p] of M.pools) if ((r -= p) <= 0) { t = tt; break; }
      z = { t: ZN[t], x0, y0, x1: x0 + w, y1: y0 + hh };
      if (nearOrigin(world, z, CLEAR + 40)) z = null;
    }
    zc.set(key, z); return z;
  }
  function healAt(world, M, i, j) {
    const key = 'h' + i + ',' + j, zc = world._zc || (world._zc = new Map());
    if (zc.has(key)) return zc.get(key);
    let z = null;
    const s = world.seed, h = (k) => hash2(i, j, s + 500 + k * 23);
    if (!world.bound && M.heal && h(0) < M.heal) {
      const S = HEAL.size, x0 = snap(i * HEAL.grid + 40 + h(1) * (HEAL.grid - S - 80), TC), y0 = snap(j * HEAL.grid + 40 + h(2) * (HEAL.grid - S - 80), TC);
      z = { t: ZN.heal, x0, y0, x1: x0 + S, y1: y0 + S };
      if (nearOrigin(world, z, CLEAR) || zonesIn(world, M, x0 - 8, y0 - 8, z.x1 + 8, z.y1 + 8, true).length) z = null;
    }
    zc.set(key, z); return z;
  }
  function nearOrigin(world, z, d) {
    const o = world.origin;
    return o.x > z.x0 - d && o.x < z.x1 + d && o.y > z.y0 - d && o.y < z.y1 + d;
  }
  // los charcos (y, si no noHeal, las baldosas) que tocan el recuadro dado
  function zonesIn(world, M, x0, y0, x1, y1, noHeal) {
    const out = [];
    for (let j = Math.floor(y0 / POOL.grid); j <= Math.floor(y1 / POOL.grid); j++) for (let i = Math.floor(x0 / POOL.grid); i <= Math.floor(x1 / POOL.grid); i++) {
      const z = poolAt(world, M, i, j); if (z && z.x1 > x0 && z.x0 < x1 && z.y1 > y0 && z.y0 < y1) out.push(z);
    }
    if (!noHeal) for (let j = Math.floor(y0 / HEAL.grid); j <= Math.floor(y1 / HEAL.grid); j++) for (let i = Math.floor(x0 / HEAL.grid); i <= Math.floor(x1 / HEAL.grid); i++) {
      const z = healAt(world, M, i, j); if (z && z.x1 > x0 && z.x0 < x1 && z.y1 > y0 && z.y0 < y1) out.push(z);
    }
    return out;
  }

  // ---- El bioma de un mapa ----
  function scene(id, M) {
    const list = (bySc[id] = []);
    const use = (path) => { const im = img(path); if (!list.includes(im)) list.push(im); return im; };
    const suelo = use('suelo/' + M.suelo + '.png');
    const liq = { 1: use('liquidos/agua.png'), 2: use('liquidos/lava.png') };
    const cura = M.heal ? use('elementos/curacion.png') : null;
    // los elementos: su dibujo (con sus pies en ax, ay) y su caja de colisión respecto a los pies
    const kinds = {};
    const prop = (key, path, def, ax, ay) => {
      const im = use('elementos/' + path + '.png');
      if (!('ax' in im)) Object.defineProperties(im, { ax: { get: () => ax(im) }, ay: { get: () => ay(im) } });
      SS.PROPS[id + '_' + key] = Object.assign({ spr: () => im }, def);
      kinds[key] = id + '_' + key;
    };
    // (ax / ay se calculan al dibujar, con la imagen ya cargada: hasta entonces mide 0 y no se dibuja)
    if (M.arbol) prop('arbol', 'arbol-' + M.arbol, { box: [[-5, -5, 5, 2]], sw: 34 }, (im) => Math.round(im.width / 2), (im) => im.height - 2);
    // (gw / gh: su tamaño en px del juego; los usa la partida para el radio con el que se golpea y el humo al romperse)
    if (M.rocks) prop('roca', 'roca', { box: [[-13, -9, 13, 2]], sw: 30, brk: true, gw: 31, gh: 24 }, (im) => Math.round(im.width / 2), (im) => im.height - 3);
    // la hierba se pisa y también se rompe con las técnicas (y a veces suelta un objeto, como las rocas)
    if (M.hierba) prop('hierba', 'hierba-' + M.hierba, { box: null, flat: true, brk: true, gw: 32, gh: 20 }, (im) => Math.round(im.width / 2), (im) => im.height - 2);

    // patrones (cuando ya están las imágenes)
    let pat = null;
    const patterns = () => {
      if (pat) return pat;
      if (!done(suelo)) return null;
      const g = canvas(1, 1).getContext('2d');
      const p = { suelo: g.createPattern(suelo, 'repeat') };
      let all = true;
      for (const k in liq) if (done(liq[k])) p[k] = g.createPattern(liq[k], 'repeat'); else all = false;
      if (all) pat = p; else p.partial = true; // (si aún falta un líquido, se vuelven a hacer la próxima vez)
      return p;
    };
    const free = (world, x, y, w) => {
      const o = world.origin;
      if (Math.abs(x - o.x) < CLEAR && Math.abs(y - o.y) < CLEAR) return false;
      if (world.bound && Math.max(Math.abs(x - o.x), Math.abs(y - o.y)) > world.bound - 30) return false;
      return !zonesIn(world, M, x - w / 2 - 6, y - 14, x + w / 2 + 6, y + 6).length;
    };
    // obstáculo de la celda (gx, gy): { k: 'arbol' | 'roca', x, y } o null
    function raw(world, gx, gy) {
      const s = world.seed, r = hash2(gx, gy, s + 11);
      let k = null;
      if (r < M.trees) k = 'arbol'; else if (r < M.trees + M.rocks) k = 'roca';
      if (!k || !kinds[k]) return null;
      const x = Math.round(gx * G + 12 + hash2(gx, gy, s + 12) * (G - 24)), y = Math.round(gy * G + 16 + hash2(gx, gy, s + 13) * (G - 24));
      return free(world, x, y, k === 'arbol' ? 40 : 30) ? { k, x, y } : null;
    }
    // dos árboles no se pegan: si la celda de la izquierda o una de arriba ya tiene uno, esta se queda sin él
    function cell(world, gx, gy) {
      const p = raw(world, gx, gy); if (!p || p.k !== 'arbol') return p;
      for (const [dx, dy] of [[-1, 0], [-1, -1], [0, -1], [1, -1]]) { const q = raw(world, gx + dx, gy + dy); if (q && q.k === 'arbol' && Math.abs(q.x - p.x) < 56 && Math.abs(q.y - p.y) < 48) return null; }
      return p;
    }
    function props(world, cx, cy, out) {
      const n = CP / G, g0x = (cx * CP) / G, g0y = (cy * CP) / G, s = world.seed;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const gx = g0x + i, gy = g0y + j, p = cell(world, gx, gy);
        if (p) out.push({ t: kinds[p.k], x: p.x, y: p.y });
        if (kinds.hierba && hash2(gx, gy, s + 21) < M.grass) {
          const x = Math.round(gx * G + hash2(gx, gy, s + 22) * G), y = Math.round(gy * G + hash2(gx, gy, s + 23) * G);
          if (free(world, x, y, 30) && (!p || Math.abs(p.x - x) > 30 || Math.abs(p.y - y) > 20)) out.push({ t: kinds.hierba, x, y });
        }
      }
    }
    // casillas de TC px del sector: los charcos y baldosas (zone); sin mesetas (solid)
    function cells(world, cx, cy) {
      const x0 = cx * CP, y0 = cy * CP, zs = zonesIn(world, M, x0, y0, x0 + CP, y0 + CP);
      if (!zs.length) return { solid: null, zone: null };
      const zone = new Uint8Array(TN * TN);
      for (const z of zs) {
        const i0 = Math.max(0, Math.floor((z.x0 - x0) / TC)), i1 = Math.min(TN, Math.ceil((z.x1 - x0) / TC)), j0 = Math.max(0, Math.floor((z.y0 - y0) / TC)), j1 = Math.min(TN, Math.ceil((z.y1 - y0) / TC));
        for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) zone[j * TN + i] = z.t;
      }
      return { solid: null, zone };
    }
    // el suelo de un sector: la textura (anclada al mundo), los charcos con su borde, las baldosas y el borde de la arena
    function paint(world, cx, cy) {
      const cv = canvas(CP, CP), g = cv.getContext('2d'), x0 = cx * CP, y0 = cy * CP, P = patterns();
      g.imageSmoothingEnabled = false;
      if (!P) { g.fillStyle = M.bg; g.fillRect(0, 0, CP, CP); cv.temp = true; return cv; } // (aún sin su imagen: se repinta)
      g.translate(-x0, -y0);
      g.fillStyle = P.suelo; g.fillRect(x0, y0, CP, CP);
      for (const z of zonesIn(world, M, x0 - 8, y0 - 8, x0 + CP + 8, y0 + CP + 8)) {
        const w = z.x1 - z.x0, h = z.y1 - z.y0;
        if (z.t === ZN.heal) { if (cura && done(cura)) g.drawImage(cura, z.x0, z.y0, w, h); continue; }
        const R = POOL.rim;
        // borde: sombra alrededor, orilla oscura, el líquido y la sombra de la orilla de arriba sobre él
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(z.x0 - R - 2, z.y0 - R - 1, w + 2 * R + 4, h + 2 * R + 3);
        g.fillStyle = z.t === ZN.lava ? '#2a1410' : '#3a3428'; g.fillRect(z.x0 - R, z.y0 - R, w + 2 * R, h + 2 * R);
        g.fillStyle = z.t === ZN.lava ? '#4a2a1e' : '#5a5040'; g.fillRect(z.x0 - R, z.y0 + h, w + 2 * R, R);
        g.fillStyle = P[z.t] || (z.t === ZN.lava ? '#e0501a' : '#2a8ad8'); g.fillRect(z.x0, z.y0, w, h);
        g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(z.x0, z.y0, w, 3);
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (P.partial) cv.temp = true;
      if (world.bound) {
        // la arena: fuera del cuadrado de lado 2 * bound, oscuro; en su borde, una línea
        const o = world.origin, b = world.bound, ax = o.x - b - x0, ay = o.y - b - y0, bx = o.x + b - x0, by = o.y + b - y0;
        g.fillStyle = 'rgba(8,4,16,0.74)';
        g.beginPath(); g.rect(0, 0, CP, CP); g.rect(ax, ay, bx - ax, by - ay); g.fill('evenodd');
        g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 3; g.strokeRect(ax - 1.5, ay - 1.5, bx - ax + 3, by - ay + 3);
      }
      return cv;
    }
    return {
      bound: M.bound || 0,
      bg: M.bg,
      dark: !!M.dark, // (mapa oscuro: el personaje lleva luz, ver drawPlayerLight en js/game.js)
      clouds: false,
      terrain: { paint, props, cells, groundAt: () => 'llano', heals: (world, x0, y0, x1, y1) => zonesIn(world, M, x0, y0, x1, y1).filter((z) => z.t === ZN.heal) },
    };
  }


  // ================= ALDEA DE KONOHA (12-12-2026) =================
  // El mapa de los dibujos del usuario (su carpeta en assets/terrain/src/KONOHA/, preparada con tools/pack-konoha.py en
  // assets/terrain/konoha/), todo en una rejilla de baldosas de 32 x 32 px:
  //   - El suelo: Hierba principal en mosaico, con manchas grandes de Hierba oscura (los bosques: ahí se juntan los
  //     árboles) y caminos de Tierra que serpentean (sin nada encima). Las tres texturas son de 96 x 96 (3 x 3 baldosas) y
  //     cada bloque de 96 sale volteado o no (por columnas y filas de bloques, así las juntas siguen casando), para que no
  //     se note tanto que se repite. Encima, como dibujos planos, las Pequeñas manchas (de tierra con matas).
  //   - Los elementos, cada uno en 1 o más baldosas (su dibujo, en el atlas elementos.png; sus datos, KONOHA_ATLAS):
  //     · Árboles (grande, con copa irregular, mediano y pequeño), Arbustos, Hierba alta y Hierba pequeña: la vegetación.
  //       Los árboles chocan solo con el tronco; arbustos y hierbas se atraviesan y las técnicas los rompen (a veces
  //       sueltan un objeto, como las rocas; ver PROP_BREAK en js/game.js).
  //     · Rocas (grande y mediana), Setas, Troncos caídos y Paredes (bloques de hierba con su pared de tierra, en forma
  //       de I, L, T o cruz): rocas, decoración y estructuras. Rocas, troncos y paredes chocan; la roca mediana y las
  //       setas se rompen.
  //   - Proporciones (de las baldosas, contando lo que ocupa cada dibujo): ~70 % de terreno libre (hierba, hierba oscura,
  //     caminos y manchas), ~20 % de árboles, arbustos y hierbas, ~10 % de rocas, decoración y estructuras. Se ajustan
  //     con KONOHA.veg y KONOHA.deco (medido con muchos sectores: ver SS.Terrain.KONOHA.stats).
  //   - Sin charcos (no estaban en la lista del usuario); las baldosas de curación, sí, en la rejilla.
  // Todo cabe dentro de su sector (CP px = 8 x 8 baldosas): cada sector reparte lo suyo sin mirar a los vecinos.
  // (El mapa de antes sigue en MAPS, KONOHA_ANTIGUA.)
  // KONOHA_ATLAS (lo escribe tools/pack-konoha.py): por dibujo, t: sus baldosas [ancho, alto]; p: sus partes, cada una
  // con r: su recorte del atlas [x, y, ancho, alto]; o: dónde empieza dentro del dibujo (px desde su izquierda); a: sus
  // pies dentro de la parte [x, y] (por ellos se ordena con los personajes); b: su caja de colisión respecto a los pies
  // (0, ninguna). Las paredes en forma de L, T o cruz van en varias partes (una por cada brazo con su propio borde de
  // abajo) para que un personaje delante de un brazo y detrás de otro se vea bien.
  // <atlas-konoha>
  const KONOHA_ATLAS = {"arbol-grande":{"t":[3,3],"p":[{"r":[0,0,96,96],"o":0,"a":[45,94],"b":[-9,-6,9,2]}]},"arbol-irregular":{"t":[3,3],"p":[{"r":[98,0,96,96],"o":0,"a":[38,94],"b":[-7,-6,7,2]}]},"arbol-mediano":{"t":[2,2],"p":[{"r":[392,0,64,64],"o":0,"a":[29,62],"b":[-5,-6,5,2]}]},"arbol-pequeno":{"t":[1,1],"p":[{"r":[330,164,32,32],"o":0,"a":[15,30],"b":[-3,-6,3,2]}]},"arbusto-1":{"t":[1,1],"p":[{"r":[364,164,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-2":{"t":[1,1],"p":[{"r":[398,164,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-3":{"t":[1,1],"p":[{"r":[432,164,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-4":{"t":[1,1],"p":[{"r":[466,164,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-5":{"t":[1,1],"p":[{"r":[0,198,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-6":{"t":[1,1],"p":[{"r":[34,198,32,32],"o":0,"a":[16,30],"b":0}]},"hierba-alta":{"t":[1,1],"p":[{"r":[68,198,32,32],"o":0,"a":[16,30],"b":0}]},"hierba-pequena":{"t":[1,1],"p":[{"r":[102,198,32,32],"o":0,"a":[16,30],"b":0}]},"mancha-1":{"t":[3,2],"p":[{"r":[196,0,96,64],"o":0,"a":[48,62],"b":0}]},"mancha-2":{"t":[2,2],"p":[{"r":[0,98,64,64],"o":0,"a":[32,62],"b":0}]},"mancha-3":{"t":[2,2],"p":[{"r":[66,98,64,64],"o":0,"a":[32,62],"b":0}]},"mancha-4":{"t":[3,1],"p":[{"r":[388,98,96,32],"o":0,"a":[48,30],"b":0}]},"mancha-5":{"t":[1,1],"p":[{"r":[136,198,32,32],"o":0,"a":[16,30],"b":0}]},"mancha-6":{"t":[2,1],"p":[{"r":[0,164,64,32],"o":0,"a":[32,30],"b":0}]},"mancha-7":{"t":[3,2],"p":[{"r":[294,0,96,64],"o":0,"a":[48,62],"b":0}]},"mancha-8":{"t":[1,1],"p":[{"r":[170,198,32,32],"o":0,"a":[16,30],"b":0}]},"muro-cara":{"t":[5,1],"p":[{"r":[198,98,188,32],"o":0,"a":[94,30],"b":0}]},"roca-grande":{"t":[2,2],"p":[{"r":[132,98,64,64],"o":0,"a":[32,62],"b":[-29,-27,28,1]}]},"roca-mediana":{"t":[1,1],"p":[{"r":[204,198,32,32],"o":0,"a":[16,30],"b":[-13,-11,12,1]}]},"seta-1":{"t":[1,1],"p":[{"r":[238,198,32,32],"o":0,"a":[16,30],"b":0}]},"seta-2":{"t":[1,1],"p":[{"r":[272,198,32,32],"o":0,"a":[16,30],"b":0}]},"seta-3":{"t":[1,1],"p":[{"r":[306,198,32,32],"o":0,"a":[16,30],"b":0}]},"seta-4":{"t":[1,1],"p":[{"r":[340,198,32,32],"o":0,"a":[16,30],"b":0}]},"seta-5":{"t":[1,1],"p":[{"r":[374,198,32,32],"o":0,"a":[16,30],"b":0}]},"seta-6":{"t":[1,1],"p":[{"r":[408,198,32,32],"o":0,"a":[16,30],"b":0}]},"tronco-1":{"t":[2,1],"p":[{"r":[66,164,64,32],"o":0,"a":[32,30],"b":[-29,-12,28,1]}]},"tronco-2":{"t":[2,1],"p":[{"r":[132,164,64,32],"o":0,"a":[32,30],"b":[-23,-13,21,1]}]},"tronco-3":{"t":[2,1],"p":[{"r":[198,164,64,32],"o":0,"a":[32,30],"b":[-25,-13,23,1]}]},"tronco-4":{"t":[2,1],"p":[{"r":[264,164,64,32],"o":0,"a":[32,30],"b":[-26,-13,26,1]}]}};
  // </atlas-konoha>
  const KT = 32, KN = CP / KT; // la baldosa (px) y cuántas hay por lado de sector
  const KC = 4, KCN = CP / KC; // casillas del suelo (px; por lado de sector): la rejilla de las manchas de hierba oscura y de los caminos
  const KONOHA = {
    // hierba oscura donde el ruido (lado de su rejilla: scale px) pasa de th; camino donde el otro ruido está a menos de w
    // de 0,5 (una franja que serpentea)
    oscura: { scale: 300, th: 0.57 },
    camino: { scale: 560, w: 0.028 },
    // qué volteos de los bloques de 96 de las texturas se usan ('x', 'y', 'xy' o '': ninguno; en vertical, las matas
    // quedaban boca abajo y se veían dibujos de caleidoscopio: solo en horizontal)
    voltear: 'x',
    // vegetación: qué parte de las baldosas de cada sector ocupa (rate, por lo que va de lo, sin bosque, a hi, todo
    // bosque) y sus dibujos con su peso (los árboles grandes pesan más en el bosque: wd)
    // (12-12-2026, «quita objetos, hay muchos»: rate de 0,18 a 0,09 y deco de 0,062 a 0,03; muros de 0,36 a 0,3)
    veg: { rate: 0.09, lo: 0.55, hi: 2.1, items: [
      { k: 'arbol-grande', w: 3, wd: 10 }, { k: 'arbol-irregular', w: 3, wd: 8 }, { k: 'arbol-mediano', w: 5, wd: 8 }, { k: 'arbol-pequeno', w: 6, wd: 4 },
      { k: 'arbusto', n: 6, w: 14, wd: 10 }, { k: 'hierba-alta', w: 10, wd: 7 }, { k: 'hierba-pequena', w: 14, wd: 6 },
    ] },
    // rocas, decoración y estructuras: igual, sin bosque
    deco: { rate: 0.03, items: [
      { k: 'seta', n: 6, w: 22 }, { k: 'roca-mediana', w: 20 }, { k: 'tronco', n: 4, w: 14 }, { k: 'roca-grande', w: 8 },
    ] },
    // pequeñas manchas de tierra: probabilidad por baldosa libre
    mancha: { p: 0.012, n: 8 },
    // charcos (los de la versión anterior: el agua frena, la lava quema y la electricidad acelera; ver ZONES en
    // js/game.js): probabilidad de uno por sector, su tamaño en baldosas (ancho w, alto h, de min a max) y el peso de cada
    // tipo. El líquido queda rim px por dentro de sus baldosas, con su borde. Si no cabe (caminos, curación, la zona de
    // aparición), se prueba más pequeño, hasta min (12-12-2026, «más grandes»: antes, de 2-4 x 2-3)
    charco: { p: 0.17, w: [4, 7], h: [3, 5], min: [3, 3], rim: 4, tipos: [['water', 2], ['lava', 1], ['elec', 1]] },
    // muros (a petición del usuario, 12-12-2026, «de este estilo»: los bloques elevados de la versión anterior, con la
    // cima de hierba y la cara de piedra de sus Paredes): probabilidad de una formación por sector y sus formas, cada una
    // como unión de rectángulos de baldosas [x, y, ancho, alto] (todos de 2 de alto como mínimo, para que cada columna
    // tenga cima encima de su cara). W y H: los tamaños que se eligen al azar para las que llevan esas letras (ver muroShape)
    muro: { p: 0.3, tinte: 'rgba(176,182,58,0.3)', formas: {
      bloque: (W, H) => [[0, 0, W, H]],
      largo: (W) => [[0, 0, W + 2, 2]],
      columna: (W, H) => [[0, 0, 2, H + 1]],
      ele: (W, H) => [[0, 0, 2, H + 1], [0, H - 1, W + 1, 2]],
      gamma: (W, H) => [[0, 0, W + 1, 2], [0, 0, 2, H + 1]],
      te: (W, H) => [[0, 0, W + 2, 2], [(W >> 1), 0, 2, H + 1]],
      teInvertida: (W, H) => [[(W >> 1), 0, 2, H + 1], [0, H - 1, W + 2, 2]],
      cruz: () => [[1, 0, 2, 4], [0, 1, 4, 2]],
      escalera: () => [[2, 0, 3, 4], [1, 2, 2, 2], [0, 3, 2, 2]],
      u: (W, H) => [[0, 0, 2, H + 1], [W + 1, 0, 2, H + 1], [0, H - 1, W + 3, 2]],
      libre: null, // (2 o 3 rectángulos al azar, pegados)
    } },
    // qué es cada dibujo: si se rompe (brk), si va plano bajo los personajes (flat), su sombra (sw: ancho; 0, ninguna)
    def: {
      'arbol-grande': { sw: 46 }, 'arbol-irregular': { sw: 40 }, 'arbol-mediano': { sw: 30 }, 'arbol-pequeno': { sw: 16 },
      arbusto: { sw: 24, brk: true }, 'hierba-alta': { sw: 20, brk: true }, 'hierba-pequena': { flat: true, brk: true },
      seta: { sw: 18, brk: true }, 'roca-mediana': { sw: 26, brk: true }, 'roca-grande': { sw: 56 }, tronco: { sw: 52 },
    },
  };
  const kGroup = (k) => k.replace(/-\d+$/, ''); // 'arbusto-3' -> 'arbusto'
  // Una formación de muro al azar (r: el generador del sector): { forma, w, h, t: sus baldosas [[x, y]...] }, volteada en
  // horizontal la mitad de las veces; null si no cabe en el sector con 1 baldosa de margen
  function muroShape(r) {
    const F = KONOHA.muro.formas, names = Object.keys(F), forma = names[Math.floor(r() * names.length)];
    const W = 2 + Math.floor(r() * 3), H = 2 + Math.floor(r() * 2);
    let rects;
    if (F[forma]) rects = F[forma](W, H);
    else {
      rects = [[0, 0, 2 + Math.floor(r() * 2), 2 + Math.floor(r() * 2)]];
      const n = 1 + Math.floor(r() * 2);
      for (let k = 0; k < n; k++) { const b = rects[Math.floor(r() * rects.length)], w = 2 + Math.floor(r() * 2), h = 2 + Math.floor(r() * 2); rects.push([b[0] + Math.floor(r() * (b[2] + 1)) - 1, b[1] + Math.floor(r() * (b[3] + 1)) - 1, w, h]); }
    }
    const S = new Set();
    for (const [x, y, w, h] of rects) for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) S.add((x + a) + ',' + (y + b));
    let t = [...S].map((k) => k.split(',').map(Number));
    const mx = Math.min(...t.map((p) => p[0])), my = Math.min(...t.map((p) => p[1]));
    t = t.map(([x, y]) => [x - mx + 1, y - my + 1]); // (con 1 de margen)
    const w = Math.max(...t.map((p) => p[0])) + 2, h = Math.max(...t.map((p) => p[1])) + 2;
    if (w > KN || h > KN) return null;
    if (r() < 0.5) t = t.map(([x, y]) => [w - 1 - x, y]);
    return { forma, w, h, t };
  }
  const fbm = (x, y, s) => 0.68 * SS.PX.vnoise(x, y, s) + 0.32 * SS.PX.vnoise(x * 2.3 + 17.3, y * 2.3 - 9.1, s + 1);

  function sceneKonoha(id, M) {
    const list = (bySc[id] = []);
    const use = (path) => { const im = img(path); if (!list.includes(im)) list.push(im); return im; };
    const tex = { hierba: use('konoha/hierba.png'), oscura: use('konoha/hierba-oscura.png'), tierra: use('konoha/tierra.png') };
    const atlas = use('konoha/elementos.png');
    const cura = M.heal ? use('elementos/curacion.png') : null;
    const liq = { [ZN.water]: use('liquidos/agua.png'), [ZN.lava]: use('liquidos/lava.png'), [ZN.elec]: use('liquidos/electricidad.png') };
    // los dibujos de cada parte: lienzos que se rellenan con el atlas en cuanto llega (hasta entonces, vacíos)
    const kinds = {}, partCv = [];
    for (const k in KONOHA_ATLAS) {
      if (k.startsWith('muro-')) continue; // (las texturas de los muros: ver pats)
      const A = KONOHA_ATLAS[k], D = KONOHA.def[kGroup(k)] || {};
      kinds[k] = A.p.map((P, i) => {
        const t = id + '_' + k + (A.p.length > 1 ? '.' + i : ''), cv = canvas(P.r[2], P.r[3]);
        cv.ax = P.a[0]; cv.ay = P.a[1]; cv.k = 1; cv.r = P.r; partCv.push(cv);
        // (gw / gh: su tamaño en px del juego, para el radio con el que se golpea y el humo al romperse)
        SS.PROPS[t] = { spr: () => cv, box: P.b ? [P.b] : null, sw: D.sw || 0, noShadow: !D.sw, flat: !!D.flat, brk: !!D.brk, gw: Math.min(P.r[2], 30), gh: Math.min(P.r[3], 28) };
        return { t, o: P.o, a: P.a };
      });
    }
    let filled = false;
    const fill = () => {
      if (filled || !done(atlas)) return filled;
      for (const cv of partCv) cv.getContext('2d').drawImage(atlas, cv.r[0], cv.r[1], cv.r[2], cv.r[3], 0, 0, cv.r[2], cv.r[3]);
      return (filled = true);
    };
    atlas.addEventListener('load', fill);
    // patrones de los charcos y de los muros (cima y cara, recortadas del atlas), cuando ya están sus imágenes
    let pats = null;
    const patterns = () => {
      if (pats) return pats;
      if (!done(atlas) || !done(tex.hierba) || !Object.values(liq).every(done)) return null;
      const g = canvas(1, 1).getContext('2d'), cut = (k) => { const R = KONOHA_ATLAS[k].p[0].r, c = canvas(R[2], R[3]); c.getContext('2d').drawImage(atlas, R[0], R[1], R[2], R[3], 0, 0, R[2], R[3]); return c; };
      // (la cima: la Hierba principal teñida del verde oliva de la hierba de las Paredes; un recorte de la de las Paredes,
      // repetido, hacía rayas)
      const h = tex.hierba, cima = canvas(h.naturalWidth, h.naturalHeight), cg = cima.getContext('2d');
      cg.drawImage(h, 0, 0); cg.fillStyle = KONOHA.muro.tinte; cg.fillRect(0, 0, cima.width, cima.height);
      pats = { cima: g.createPattern(cima, 'repeat'), cara: g.createPattern(cut('muro-cara'), 'repeat') };
      for (const t in liq) pats[t] = g.createPattern(liq[t], 'repeat');
      return pats;
    };
    // las texturas, en sus 4 versiones (sin voltear, volteada en horizontal, en vertical y en las dos)
    let flips = null;
    const texFlips = () => {
      if (flips) return flips;
      if (!Object.values(tex).every(done)) return null;
      flips = {};
      for (const k in tex) {
        const im = tex[k], w = im.naturalWidth, h = im.naturalHeight;
        flips[k] = [0, 1, 2, 3].map((f) => { const c = canvas(w, h), g = c.getContext('2d'); g.translate(f & 1 ? w : 0, f & 2 ? h : 0); g.scale(f & 1 ? -1 : 1, f & 2 ? -1 : 1); g.drawImage(im, 0, 0); return c; });
        flips[k].w = w; flips[k].h = h;
      }
      return flips;
    };

    // ---- el suelo por casillas de KC px: 0 hierba, 1 hierba oscura, 2 camino (cada sector se calcula una vez) ----
    function ground(world, cx, cy) {
      const fc = world._kg || (world._kg = new Map()), key = cx + ',' + cy;
      let G = fc.get(key);
      if (G) return G;
      G = new Uint8Array(KCN * KCN);
      const s = world.seed, O = KONOHA.oscura, C = KONOHA.camino;
      for (let j = 0; j < KCN; j++) for (let i = 0; i < KCN; i++) {
        const x = cx * CP + i * KC + KC / 2, y = cy * CP + j * KC + KC / 2;
        if (Math.abs(fbm(x / C.scale, y / C.scale, s + 801) - 0.5) < C.w) G[j * KCN + i] = 2;
        else if (fbm(x / O.scale, y / O.scale, s + 811) > O.th) G[j * KCN + i] = 1;
      }
      fc.set(key, G);
      if (fc.size > 160) fc.delete(fc.keys().next().value);
      return G;
    }
    // cuánto bosque hay en un punto (0 a 1): lo oscuro del ruido de la hierba oscura, algo más ancho que sus manchas
    const forest = (world, x, y) => { const O = KONOHA.oscura, v = fbm(x / O.scale, y / O.scale, world.seed + 811); return Math.max(0, Math.min(1, (v - (O.th - 0.1)) / 0.2)); };

    // ---- baldosas de curación: como mucho una por celda de HEAL.grid px, en una baldosa ----
    function healAt(world, i, j) {
      const key = 'h' + i + ',' + j, zc = world._zc || (world._zc = new Map());
      if (zc.has(key)) return zc.get(key);
      let z = null;
      const s = world.seed, h = (k) => hash2(i, j, s + 500 + k * 23);
      if (M.heal && h(0) < M.heal) {
        const n = HEAL.grid / KT, tx = i * n + 1 + Math.floor(h(1) * (n - 2)), ty = j * n + 1 + Math.floor(h(2) * (n - 2)), S = HEAL.size, m = (KT - S) / 2;
        z = { t: ZN.heal, x0: tx * KT + m, y0: ty * KT + m, x1: tx * KT + m + S, y1: ty * KT + m + S, tx, ty };
        const o = world.origin;
        if (Math.abs(o.x - (z.x0 + S / 2)) < CLEAR && Math.abs(o.y - (z.y0 + S / 2)) < CLEAR) z = null;
      }
      zc.set(key, z); return z;
    }
    function healsIn(world, x0, y0, x1, y1) {
      const out = [];
      for (let j = Math.floor(y0 / HEAL.grid); j <= Math.floor(y1 / HEAL.grid); j++) for (let i = Math.floor(x0 / HEAL.grid); i <= Math.floor(x1 / HEAL.grid); i++) {
        const z = healAt(world, i, j); if (z && z.x1 > x0 && z.x0 < x1 && z.y1 > y0 && z.y0 < y1) out.push(z);
      }
      return out;
    }

    // ---- lo que hay en cada sector: [{ k: dibujo, tx, ty: su baldosa de arriba a la izquierda }] ----
    function place(world, cx, cy) {
      const pc = world._kp || (world._kp = new Map()), key = cx + ',' + cy;
      if (pc.has(key)) return pc.get(key);
      const s = world.seed, G = ground(world, cx, cy), o = world.origin, out = [];
      const r = SS.PX.rng((hash2(cx, cy, s + 821) * 4294967296) >>> 0);
      // 1 = no se puede poner nada (camino, la zona de aparición, una baldosa de curación); 2 = ya ocupada
      const occ = new Uint8Array(KN * KN), tx0 = cx * KN, ty0 = cy * KN;
      for (let j = 0; j < KN; j++) for (let i = 0; i < KN; i++) {
        const x = (tx0 + i) * KT, y = (ty0 + j) * KT;
        if (Math.max(Math.abs(x + KT / 2 - o.x), Math.abs(y + KT / 2 - o.y)) < CLEAR + KT / 2) { occ[j * KN + i] = 1; continue; }
        // (camino: si alguna casilla de la baldosa lo es)
        const n = KT / KC;
        for (let b = 0; b < n && !occ[j * KN + i]; b++) for (let a = 0; a < n; a++) if (G[(j * n + b) * KCN + i * n + a] === 2) { occ[j * KN + i] = 1; break; }
      }
      for (const z of healsIn(world, cx * CP, cy * CP, (cx + 1) * CP, (cy + 1) * CP)) { const i = z.tx - tx0, j = z.ty - ty0; if (i >= 0 && i < KN && j >= 0 && j < KN) occ[j * KN + i] = 1; }
      const fits = (k, i, j) => {
        const [w, h] = KONOHA_ATLAS[k].t;
        if (i < 0 || j < 0 || i + w > KN || j + h > KN) return false;
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (occ[(j + b) * KN + i + a]) return false;
        return true;
      };
      const put = (k, i, j, cat) => {
        const [w, h] = KONOHA_ATLAS[k].t;
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) occ[(j + b) * KN + i + a] = 2;
        out.push({ k, tx: tx0 + i, ty: ty0 + j, cat });
      };
      const area = (k) => KONOHA_ATLAS[k].t[0] * KONOHA_ATLAS[k].t[1];
      // un charco: un rectángulo de baldosas libres (3 en occ: así los muros no se le pegan)
      const C = KONOHA.charco;
      if (r() < C.p) {
        let w = C.w[0] + Math.floor(r() * (C.w[1] - C.w[0] + 1)), h = C.h[0] + Math.floor(r() * (C.h[1] - C.h[0] + 1));
        let tot = 0; for (const [, p] of C.tipos) tot += p;
        let v = r() * tot, tipo = C.tipos[0][0]; for (const [t, p] of C.tipos) if ((v -= p) <= 0) { tipo = t; break; }
        for (let tries = 0; tries < 24; tries++) {
          // (cada 4 intentos fallidos, 1 baldosa menos por su lado más largo)
          if (tries && tries % 4 === 0) { if (w >= h && w > C.min[0]) w--; else if (h > C.min[1]) h--; else if (w > C.min[0]) w--; }
          const i = Math.floor(r() * (KN - w + 1)), j = Math.floor(r() * (KN - h + 1));
          let ok = true;
          for (let b = 0; b < h && ok; b++) for (let a = 0; a < w; a++) if (occ[(j + b) * KN + i + a]) { ok = false; break; }
          if (!ok) continue;
          for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) occ[(j + b) * KN + i + a] = 3;
          const R = C.rim, X = (tx0 + i) * KT, Y = (ty0 + j) * KT;
          out.push({ cat: 'charco', t: ZN[tipo], tx: tx0 + i, ty: ty0 + j, w, h, x0: X + R, y0: Y + R, x1: X + w * KT - R, y1: Y + h * KT - R });
          break;
        }
      }
      // un muro: una formación (muroShape) donde todas sus baldosas estén libres y sin charcos alrededor
      if (r() < KONOHA.muro.p) {
        const sh = muroShape(r);
        for (let tries = 0; sh && tries < 12; tries++) {
          const i0 = Math.floor(r() * (KN - sh.w + 1)), j0 = Math.floor(r() * (KN - sh.h + 1));
          let ok = true;
          for (const [a, b] of sh.t) {
            if (occ[(j0 + b) * KN + i0 + a]) { ok = false; break; }
            for (const [da, db] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const ii = i0 + a + da, jj = j0 + b + db; if (ii >= 0 && jj >= 0 && ii < KN && jj < KN && occ[jj * KN + ii] === 3) ok = false; }
            if (!ok) break;
          }
          if (!ok) continue;
          for (const [a, b] of sh.t) occ[(j0 + b) * KN + i0 + a] = 2;
          out.push({ cat: 'muro', forma: sh.forma, t: sh.t.map(([a, b]) => [tx0 + i0 + a, ty0 + j0 + b]) });
          break;
        }
      }
      // cuánto bosque hay en cada baldosa y en todo el sector (de 0 a 1)
      const dens = new Float32Array(KN * KN);
      let fs = 0;
      for (let t = 0; t < KN * KN; t++) fs += dens[t] = forest(world, (tx0 + (t % KN) + 0.5) * KT, (ty0 + ((t / KN) | 0) + 0.5) * KT);
      fs /= KN * KN;
      // lo que va en el sector: de cada lista, dibujos al azar (por sus pesos; con más bosque, con wd) hasta llenar las
      // baldosas que le tocan (rate de las del sector; la vegetación, de lo a hi según el bosque)
      const want = [];
      const fillList = (L, cat, n) => {
        n = Math.floor(n) + (r() < n % 1 ? 1 : 0);
        let tot = 0;
        const ws = L.items.map((it) => { const w = it.wd !== undefined ? it.w + (it.wd - it.w) * fs : it.w; tot += w; return w; });
        while (n > 0) {
          let v = r() * tot, it = L.items[0];
          for (let q = 0; q < ws.length; q++) if ((v -= ws[q]) <= 0) { it = L.items[q]; break; }
          const k = it.n ? it.k + '-' + (1 + Math.floor(r() * it.n)) : it.k, a = area(k);
          // (uno más grande que lo que queda, con probabilidad n / a: así salen las baldosas pedidas de media y, con
          // pocas, los árboles grandes no desaparecen)
          if (a > n && r() > n / a) break;
          want.push({ k, cat }); n -= a;
        }
      };
      const V = KONOHA.veg, D = KONOHA.deco;
      fillList(V, 'veg', V.rate * KN * KN * (V.lo + (V.hi - V.lo) * fs));
      fillList(D, 'deco', D.rate * KN * KN);
      // se colocan de los más grandes a los más pequeños, cada uno en una baldosa al azar donde quepa (la vegetación,
      // mejor donde hay más bosque)
      want.sort((p, q) => area(q.k) - area(p.k));
      for (const it of want) {
        const [w, h] = KONOHA_ATLAS[it.k].t;
        for (let tries = 0; tries < 24; tries++) {
          const i = Math.floor(r() * (KN - w + 1)), j = Math.floor(r() * (KN - h + 1));
          if (it.cat === 'veg' && r() > 0.3 + 0.7 * dens[(j + h - 1) * KN + i]) continue;
          if (fits(it.k, i, j)) { put(it.k, i, j, it.cat); break; }
        }
      }
      const order = [];
      for (let t = 0; t < KN * KN; t++) order.push(t);
      for (let t = order.length - 1; t > 0; t--) { const u = Math.floor(r() * (t + 1)); [order[t], order[u]] = [order[u], order[t]]; }
      // las pequeñas manchas de tierra (en el suelo)
      for (const t of order) {
        if (occ[t] || r() >= KONOHA.mancha.p) continue;
        const i = t % KN, j = (t / KN) | 0, k = 'mancha-' + (1 + Math.floor(r() * KONOHA.mancha.n));
        if (fits(k, i, j)) put(k, i, j, 'suelo');
      }
      pc.set(key, out);
      if (pc.size > 160) pc.delete(pc.keys().next().value);
      return out;
    }

    function props(world, cx, cy, out) {
      for (const q of place(world, cx, cy)) {
        if (q.cat === 'suelo' || q.cat === 'charco' || q.cat === 'muro') continue; // (van pintados en el suelo)
        for (const P of kinds[q.k]) out.push({ t: P.t, x: q.tx * KT + P.o + P.a[0], y: q.ty * KT + P.a[1] });
      }
    }
    // casillas de TC px del sector: los charcos y las baldosas de curación (zone) y los muros (solid: como las mesetas
    // de antes, no se atraviesan andando y paran los proyectiles; ver solidAt en js/world.js)
    function cells(world, cx, cy) {
      const x0 = cx * CP, y0 = cy * CP, P = place(world, cx, cy), zs = healsIn(world, x0, y0, x0 + CP, y0 + CP).concat(P.filter((q) => q.cat === 'charco'));
      const ms = P.filter((q) => q.cat === 'muro');
      let zone = null, solid = null;
      if (zs.length) {
        zone = new Uint8Array(TN * TN);
        for (const z of zs) {
          const i0 = Math.max(0, Math.floor((z.x0 - x0) / TC)), i1 = Math.min(TN, Math.ceil((z.x1 - x0) / TC)), j0 = Math.max(0, Math.floor((z.y0 - y0) / TC)), j1 = Math.min(TN, Math.ceil((z.y1 - y0) / TC));
          for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) zone[j * TN + i] = z.t;
        }
      }
      if (ms.length) {
        solid = new Uint8Array(TN * TN);
        const n = KT / TC;
        for (const q of ms) for (const [tx, ty] of q.t) { const i0 = (tx - cx * KN) * n, j0 = (ty - cy * KN) * n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) solid[(j0 + j) * TN + i0 + i] = 1; }
      }
      return { solid, zone };
    }
    // un charco: sombra alrededor, orilla oscura, el líquido y la sombra de la orilla de arriba sobre él (como los de antes)
    const ORILLA = { [ZN.water]: ['#3a3428', '#5a5040'], [ZN.lava]: ['#2a1410', '#4a2a1e'], [ZN.elec]: ['#1e1636', '#3a2c5c'] };
    const drawPool = (g, z, P) => {
      const w = z.x1 - z.x0, h = z.y1 - z.y0, R = 3, O = ORILLA[z.t];
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(z.x0 - R - 1, z.y0 - R, w + 2 * R + 2, h + 2 * R + 2);
      g.fillStyle = O[0]; g.fillRect(z.x0 - R, z.y0 - R, w + 2 * R, h + 2 * R);
      g.fillStyle = O[1]; g.fillRect(z.x0 - R, z.y0 + h, w + 2 * R, R);
      g.fillStyle = P[z.t]; g.fillRect(z.x0, z.y0, w, h);
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(z.x0, z.y0, w, 3);
    };
    // un muro: cada baldosa es cima (la hierba de las Paredes) o, si debajo ya no hay muro, cara (su pared de piedra, una
    // baldosa de alto, con el borde de hierba que cuelga arriba y el contorno abajo); contorno oscuro por fuera y entre
    // una cara y la cima de al lado; sombra en el suelo bajo las caras
    const drawMuro = (g, q, P) => {
      const S = new Set(q.t.map(([x, y]) => x + ',' + y)), has = (x, y) => S.has(x + ',' + y), face = (x, y) => has(x, y) && !has(x, y + 1);
      g.fillStyle = 'rgba(0,0,0,0.22)';
      for (const [x, y] of q.t) if (face(x, y)) g.fillRect(x * KT + 2, (y + 1) * KT, KT, 5);
      for (const [x, y] of q.t) { g.fillStyle = face(x, y) ? P.cara : P.cima; g.fillRect(x * KT, y * KT, KT, KT); }
      // (un brillo en el borde de arriba de la cima, que se lea como elevada)
      g.fillStyle = 'rgba(236,244,150,0.45)';
      for (const [x, y] of q.t) if (!has(x, y - 1) && !face(x, y)) g.fillRect(x * KT, y * KT + 2, KT, 2);
      g.fillStyle = '#16200f';
      for (const [x, y] of q.t) {
        const X = x * KT, Y = y * KT, f = face(x, y);
        if (!has(x, y - 1)) g.fillRect(X, Y, KT, 2);
        if (!has(x - 1, y) || (f && !face(x - 1, y))) g.fillRect(X, Y, 2, KT);
        if (!has(x + 1, y) || (f && !face(x + 1, y))) g.fillRect(X + KT - 2, Y, 2, KT);
      }
    };
    // una textura en el sector (g, con el origen ya en el del mundo), en bloques de su tamaño, cada uno volteado o no
    // según su columna y su fila (semilla fs)
    const drawTex = (g, F, x0, y0, fs) => {
      const w = F.w, h = F.h;
      for (let j = Math.floor(y0 / h); j * h < y0 + CP; j++) for (let i = Math.floor(x0 / w); i * w < x0 + CP; i++) {
        const f = (KONOHA.voltear.includes('x') && hash2(i, 0, fs) < 0.5 ? 1 : 0) | (KONOHA.voltear.includes('y') && hash2(0, j, fs + 1) < 0.5 ? 2 : 0);
        g.drawImage(F[f], i * w, j * h);
      }
    };
    // una capa del suelo (la hierba oscura o el camino): su textura, solo en las casillas de ese tipo
    const layer = (g, G, type, F, x0, y0, fs) => {
      const m = canvas(KCN, KCN), mg = m.getContext('2d'), id = mg.createImageData(KCN, KCN);
      let any = false;
      for (let t = 0; t < G.length; t++) if (G[t] === type) { id.data[t * 4 + 3] = 255; any = true; }
      if (!any) return;
      mg.putImageData(id, 0, 0);
      // (la textura en todo el sector y luego se deja solo donde está la máscara, de una vez: con source-in, cada bloque
      // de textura borraba lo de fuera de él)
      const c = canvas(CP, CP), cg = c.getContext('2d');
      cg.imageSmoothingEnabled = false;
      cg.translate(-x0, -y0); drawTex(cg, F, x0, y0, fs); cg.setTransform(1, 0, 0, 1, 0, 0);
      cg.globalCompositeOperation = 'destination-in';
      cg.drawImage(m, 0, 0, CP, CP);
      g.drawImage(c, 0, 0);
    };
    // el suelo de un sector: la hierba, la hierba oscura, los caminos con su borde, las manchas, los charcos, los muros y
    // las baldosas de curación
    function paint(world, cx, cy) {
      const cv = canvas(CP, CP), g = cv.getContext('2d'), x0 = cx * CP, y0 = cy * CP, F = texFlips(), P = patterns();
      g.imageSmoothingEnabled = false;
      if (!F || !P || !fill()) { g.fillStyle = M.bg; g.fillRect(0, 0, CP, CP); cv.temp = true; return cv; } // (aún sin sus imágenes: se repinta)
      const s = world.seed, G = ground(world, cx, cy);
      g.translate(-x0, -y0); drawTex(g, F.hierba, x0, y0, s + 831); g.setTransform(1, 0, 0, 1, 0, 0);
      // (la hierba oscura es la misma textura más oscura: con los mismos volteos, casa con la clara)
      layer(g, G, 1, F.oscura, x0, y0, s + 831);
      layer(g, G, 2, F.tierra, x0, y0, s + 841);
      // el borde del camino: una línea oscura por dentro de la tierra y otra más suave por fuera, en la hierba
      g.fillStyle = 'rgba(58,30,14,0.55)';
      const at = (i, j) => (i < 0 || j < 0 || i >= KCN || j >= KCN ? -1 : G[j * KCN + i]);
      for (let j = 0; j < KCN; j++) for (let i = 0; i < KCN; i++) {
        if (G[j * KCN + i] !== 2) continue;
        const x = i * KC, y = j * KC;
        if (at(i - 1, j) === 0 || at(i - 1, j) === 1) g.fillRect(x, y, 1, KC);
        if (at(i + 1, j) === 0 || at(i + 1, j) === 1) g.fillRect(x + KC - 1, y, 1, KC);
        if (at(i, j - 1) === 0 || at(i, j - 1) === 1) g.fillRect(x, y, KC, 1);
        if (at(i, j + 1) === 0 || at(i, j + 1) === 1) g.fillRect(x, y + KC - 1, KC, 1);
      }
      g.translate(-x0, -y0);
      const Q = place(world, cx, cy);
      for (const q of Q) if (q.cat === 'suelo') { const R = KONOHA_ATLAS[q.k].p[0].r; g.drawImage(atlas, R[0], R[1], R[2], R[3], q.tx * KT, q.ty * KT, R[2], R[3]); }
      for (const q of Q) if (q.cat === 'charco') drawPool(g, q, P);
      for (const q of Q) if (q.cat === 'muro') drawMuro(g, q, P);
      if (cura && done(cura)) for (const z of healsIn(world, x0, y0, x0 + CP, y0 + CP)) g.drawImage(cura, z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      return cv;
    }
    return {
      bound: 0,
      bg: M.bg,
      dark: false,
      clouds: false,
      terrain: { paint, props, cells, groundAt: () => 'llano', heals: (world, x0, y0, x1, y1) => healsIn(world, x0, y0, x1, y1) },
      place, // (para medir las proporciones: SS.Terrain.KONOHA.stats)
    };
  }
  // Proporciones del mapa nuevo de Konoha en n x n sectores de un mundo de esa semilla (para ajustar KONOHA.veg y .deco):
  // fracción de baldosas libres, de vegetación y de rocas/decoración/estructuras (las manchas cuentan como suelo libre)
  KONOHA.stats = (seed = 1, n = 40) => {
    const W = new SS.World('konoha', seed, { origin: { x: -1e6, y: -1e6 } }), B = SS.BIOMES.konoha, c = { veg: 0, deco: 0, suelo: 0, charco: 0, muro: 0 }, per = {};
    let path = 0, dark = 0;
    for (let cy = 0; cy < n; cy++) for (let cx = 0; cx < n; cx++) {
      for (const q of B.place(W, cx, cy)) {
        const a = q.cat === 'muro' ? q.t.length : q.cat === 'charco' ? q.w * q.h : KONOHA_ATLAS[q.k].t[0] * KONOHA_ATLAS[q.k].t[1];
        c[q.cat] += a; const g = q.cat === 'muro' ? 'muro-' + q.forma : q.cat === 'charco' ? 'charco-' + SS.Terrain.ZONE_ID[q.t] : kGroup(q.k); per[g] = (per[g] || 0) + 1;
      }
      for (const v of W._kg.get(cx + ',' + cy)) { if (v === 2) path++; else if (v === 1) dark++; }
    }
    const tot = n * n * KN * KN, cells = n * n * KCN * KCN;
    return { libre: 1 - (c.veg + c.deco + c.muro) / tot, vegetacion: c.veg / tot, rocas: (c.deco + c.muro) / tot, muros: c.muro / tot, charcos: c.charco / tot, manchas: c.suelo / tot, camino: path / cells, oscura: dark / cells, cuantos: per };
  };

  for (const id in MAPS) SS.BIOMES[id] = MAPS[id].konoha ? sceneKonoha(id, MAPS[id]) : scene(id, MAPS[id]);
  SS.Terrain = { load, loaded, ready, KINDS: {}, K: 1, ZONE_ID, HIGH: {}, MAPS, KONOHA };
})();
