/* Anime Survivor — los mapas de la partida (09-12-2026, los nuevos del usuario: su carpeta «NUEVOS MAPAS», ahora en
   assets/terrain/src/, preparada con tools/pack-mapas.py).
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
    konoha: { suelo: 'konoha', bg: '#4cbc1c', arbol: 'konoha', hierba: 'konoha', trees: 0.13, rocks: 0.04, grass: 0.3, pools: [['water', 1]], poolChance: 0.45, heal: 0.4 },
    wano: { suelo: 'wano', bg: '#4fae24', arbol: null, hierba: 'wano', trees: 0, rocks: 0.08, grass: 0.4, pools: [['water', 1]], poolChance: 0.5, heal: 0.4 },
    namek: { suelo: 'namek', bg: '#1cb08a', arbol: 'namek', hierba: 'namek', trees: 0.1, rocks: 0.05, grass: 0.3, pools: [['water', 1]], poolChance: 0.55, heal: 0.4 },
    shibuya: { suelo: 'shibuya', bg: '#7a7e80', arbol: 'shibuya', hierba: 'shibuya', trees: 0.08, rocks: 0.07, grass: 0.25, pools: [['water', 1]], poolChance: 0.35, heal: 0.4 },
    palacio: { dark: true, suelo: 'palacio', bg: '#1c1624', arbol: 'palacio', hierba: null, trees: 0.1, rocks: 0.07, grass: 0, pools: [['lava', 1]], poolChance: 0.45, heal: 0.4 },
    continente: { suelo: 'continente', bg: '#1c4a1c', arbol: 'continente', hierba: 'continente', trees: 0.12, rocks: 0.05, grass: 0.3, pools: [['lava', 2], ['water', 1]], poolChance: 0.5, heal: 0.4 },
    grieta: { dark: true, suelo: 'grieta', bg: '#1a0f2e', arbol: null, hierba: null, trees: 0, rocks: 0.03, grass: 0, pools: [], poolChance: 0, heal: 0 },
    arena: { suelo: 'arena', bg: '#efe3cc', arbol: null, hierba: null, trees: 0, rocks: 0, grass: 0, pools: [], poolChance: 0, heal: 0, bound: 496 },
  };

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

  for (const id in MAPS) SS.BIOMES[id] = scene(id, MAPS[id]);
  SS.Terrain = { load, loaded, ready, KINDS: {}, K: 1, ZONE_ID, HIGH: {}, MAPS };
})();
