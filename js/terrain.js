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
  //   - El suelo (desde el 12-12-2026, de otras dos imágenes del usuario): Hierba lisa con manchas grandes de Tierra de
  //     borde ondulado y difuminado (ver KONOHA.tierra; desde esa tarde, en color arena de playa). Sus texturas, de
  //     256 x 256 (un sector), se repiten sin juntas.
  //   - Los elementos (desde el 12-12-2026, solo los árboles, la Roca con musgo y la Hierba de campo del usuario; los
  //     demás dibujos siguen en el atlas, sin usar), cada uno en 1 o más baldosas (su dibujo, en el atlas elementos.png;
  //     sus datos, KONOHA_ATLAS): Árboles (grande, con copa irregular, mediano y pequeño), que chocan solo con el tronco y
  //     van en grupos, con mucho terreno abierto entre ellos; rocas, que chocan con su base; y campos de hierba alta
  //     alrededor de los árboles, dos matas por baldosa (ver KONOHA.campo), que se atraviesan, se mecen con la brisa y se
  //     rompen con las técnicas (y a veces sueltan un ramen). Lo demás no se rompe.
  //   - Charcos (agua, lava y electricidad, como en la versión anterior) y muros (mesetas: cima de hierba, cara de piedra
  //     de las Paredes y contorno oscuro; no se atraviesan) grandes, de contorno escalonado y formas distintas: se
  //     reparten por regiones de 2 x 2 sectores (ver grandes), uno de cada como mucho por región.
  //   - Proporciones (de las baldosas, contando lo que ocupa cada dibujo): se ajustan con KONOHA.veg, .deco, .charco y
  //     .muro (medido con muchos sectores: ver SS.Terrain.KONOHA.stats). Las baldosas de curación siguen, en la rejilla.
  // Los elementos caben dentro de su sector (CP px = 8 x 8 baldosas); los charcos y muros, dentro de su región.
  // (El mapa de antes sigue en MAPS, KONOHA_ANTIGUA.)
  // KONOHA_ATLAS (lo escribe tools/pack-konoha.py): por dibujo, t: sus baldosas [ancho, alto]; p: sus partes, cada una
  // con r: su recorte del atlas [x, y, ancho, alto]; o: dónde empieza dentro del dibujo (px desde su izquierda); a: sus
  // pies dentro de la parte [x, y] (por ellos se ordena con los personajes); b: su caja de colisión respecto a los pies
  // (0, ninguna). Las paredes en forma de L, T o cruz van en varias partes (una por cada brazo con su propio borde de
  // abajo) para que un personaje delante de un brazo y detrás de otro se vea bien.
  // <atlas-konoha>
  const KONOHA_ATLAS = {"arbol-grande":{"t":[3,3],"p":[{"r":[0,0,96,96],"o":0,"a":[45,94],"b":[-9,-6,9,2]}]},"arbol-irregular":{"t":[3,3],"p":[{"r":[98,0,96,96],"o":0,"a":[38,94],"b":[-7,-6,7,2]}]},"arbol-mediano":{"t":[2,2],"p":[{"r":[392,0,64,64],"o":0,"a":[29,62],"b":[-5,-6,5,2]}]},"arbol-pequeno":{"t":[1,1],"p":[{"r":[132,198,32,32],"o":0,"a":[15,30],"b":[-3,-6,3,2]}]},"arbusto-1":{"t":[1,1],"p":[{"r":[166,198,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-2":{"t":[1,1],"p":[{"r":[200,198,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-3":{"t":[1,1],"p":[{"r":[234,198,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-4":{"t":[1,1],"p":[{"r":[268,198,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-5":{"t":[1,1],"p":[{"r":[302,198,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-6":{"t":[1,1],"p":[{"r":[336,198,32,32],"o":0,"a":[16,30],"b":0}]},"hierba-alta":{"t":[1,1],"p":[{"r":[370,198,32,32],"o":0,"a":[16,30],"b":0}]},"hierba-campo":{"t":[1,1],"p":[{"r":[264,98,53,34],"o":0,"a":[26,32],"b":0}]},"hierba-campo-2":{"t":[1,1],"p":[{"r":[319,98,53,34],"o":0,"a":[26,32],"b":0}]},"hierba-pequena":{"t":[1,1],"p":[{"r":[404,198,32,32],"o":0,"a":[16,30],"b":0}]},"mancha-1":{"t":[3,2],"p":[{"r":[196,0,96,64],"o":0,"a":[48,62],"b":0}]},"mancha-2":{"t":[2,2],"p":[{"r":[0,98,64,64],"o":0,"a":[32,62],"b":0}]},"mancha-3":{"t":[2,2],"p":[{"r":[66,98,64,64],"o":0,"a":[32,62],"b":0}]},"mancha-4":{"t":[3,1],"p":[{"r":[190,164,96,32],"o":0,"a":[48,30],"b":0}]},"mancha-5":{"t":[1,1],"p":[{"r":[438,198,32,32],"o":0,"a":[16,30],"b":0}]},"mancha-6":{"t":[2,1],"p":[{"r":[288,164,64,32],"o":0,"a":[32,30],"b":0}]},"mancha-7":{"t":[3,2],"p":[{"r":[294,0,96,64],"o":0,"a":[48,62],"b":0}]},"mancha-8":{"t":[1,1],"p":[{"r":[472,198,32,32],"o":0,"a":[16,30],"b":0}]},"matojo-1":{"t":[1,1],"p":[{"r":[0,232,32,32],"o":0,"a":[16,18],"b":0}]},"matojo-2":{"t":[1,1],"p":[{"r":[34,232,32,32],"o":0,"a":[16,19],"b":0}]},"matojo-3":{"t":[1,1],"p":[{"r":[68,232,32,32],"o":0,"a":[16,17],"b":0}]},"matojo-4":{"t":[1,1],"p":[{"r":[102,232,32,32],"o":0,"a":[16,17],"b":0}]},"matojo-5":{"t":[1,1],"p":[{"r":[136,232,32,32],"o":0,"a":[16,18],"b":0}]},"matojo-6":{"t":[1,1],"p":[{"r":[170,232,32,32],"o":0,"a":[16,17],"b":0}]},"matojo-7":{"t":[1,1],"p":[{"r":[204,232,32,32],"o":0,"a":[16,18],"b":0}]},"muro-cara":{"t":[5,1],"p":[{"r":[0,164,188,32],"o":0,"a":[94,30],"b":0}]},"piedra-1":{"t":[1,1],"p":[{"r":[238,232,32,32],"o":0,"a":[16,16],"b":0}]},"piedra-2":{"t":[1,1],"p":[{"r":[272,232,32,32],"o":0,"a":[16,17],"b":0}]},"piedra-3":{"t":[1,1],"p":[{"r":[306,232,32,32],"o":0,"a":[16,15],"b":0}]},"piedra-4":{"t":[1,1],"p":[{"r":[340,232,32,32],"o":0,"a":[16,16],"b":0}]},"piedra-5":{"t":[1,1],"p":[{"r":[374,232,32,32],"o":0,"a":[16,15],"b":0}]},"roca-grande":{"t":[2,2],"p":[{"r":[132,98,64,64],"o":0,"a":[32,62],"b":[-29,-27,28,1]}]},"roca-mediana":{"t":[1,1],"p":[{"r":[408,232,32,32],"o":0,"a":[16,30],"b":[-13,-11,12,1]}]},"roca-musgo":{"t":[2,2],"p":[{"r":[198,98,64,64],"o":0,"a":[32,62],"b":[-29,-26,28,1]}]},"seta-1":{"t":[1,1],"p":[{"r":[442,232,32,32],"o":0,"a":[16,30],"b":0}]},"seta-2":{"t":[1,1],"p":[{"r":[476,232,32,32],"o":0,"a":[16,30],"b":0}]},"seta-3":{"t":[1,1],"p":[{"r":[0,266,32,32],"o":0,"a":[16,30],"b":0}]},"seta-4":{"t":[1,1],"p":[{"r":[34,266,32,32],"o":0,"a":[16,30],"b":0}]},"seta-5":{"t":[1,1],"p":[{"r":[68,266,32,32],"o":0,"a":[16,30],"b":0}]},"seta-6":{"t":[1,1],"p":[{"r":[102,266,32,32],"o":0,"a":[16,30],"b":0}]},"tronco-1":{"t":[2,1],"p":[{"r":[354,164,64,32],"o":0,"a":[32,30],"b":[-29,-12,28,1]}]},"tronco-2":{"t":[2,1],"p":[{"r":[420,164,64,32],"o":0,"a":[32,30],"b":[-23,-13,21,1]}]},"tronco-3":{"t":[2,1],"p":[{"r":[0,198,64,32],"o":0,"a":[32,30],"b":[-25,-13,23,1]}]},"tronco-4":{"t":[2,1],"p":[{"r":[66,198,64,32],"o":0,"a":[32,30],"b":[-26,-13,26,1]}]}};
  // </atlas-konoha>
  const KT = 32, KN = CP / KT; // la baldosa (px) y cuántas hay por lado de sector
  const KC = 4, KCN = CP / KC; // casillas del suelo (px; por lado de sector): dónde hay tierra, para colocar los elementos
  const KG = 8, KGN = CP / KG + 1; // la rejilla del ruido de la tierra (px), con sus puntos por lado de sector (ver ground)
  const KONOHA = {
    // el suelo (12-12-2026, el usuario: «cambia la superficie del juego para que sea como esta [su Hierba lisa] y que
    // contraste con esta otra [su Tierra con matojos]; prioriza la simpleza y la calidad», como el suelo nevado de otro
    // juego, con sus manchas grandes): Hierba lisa en todo y manchas grandes de Tierra donde el ruido del suelo (de lado
    // scale px, con algo de detalle) pasa de th. Su borde (12-12-2026, Sergio: «haz que la transición entre arena y
    // césped sea más orgánica y difuminada»; antes, punteado píxel a píxel): ondulado (ondas: cuánto mueve el umbral un
    // ruido suave de grumos de 8 a 32 px, ver ONDA) y difuminado (la arena se funde con la hierba entre th − difu y
    // th + difu; ver tierraEnSector). th, de 0.6 a 0.635 ese día (Sergio: «amplía un poco el césped, que sea más
    // grande»: menos arena). En la tierra no van árboles ni campos de hierba (sí rocas). (Hasta entonces:
    // hierba con helechos, manchas de hierba oscura y caminos de tierra; y hasta la petición siguiente, unos matojos y
    // piedrecitas sueltos sobre la tierra)
    tierra: { scale: 230, th: 0.635, ondas: 0.07, difu: 0.03 },
    // los bosques, donde se juntan los árboles: donde este otro ruido (de lado scale px) pasa de th (ya sin dibujarse:
    // antes eran las manchas de hierba oscura)
    bosque: { scale: 300, th: 0.57 },
    // vegetación: qué parte de las baldosas de cada sector ocupa (rate, por lo que va de lo, sin bosque, a hi, todo
    // bosque) y sus dibujos con su peso (los árboles grandes pesan más en el bosque: wd)
    // (12-12-2026, «quita objetos, hay muchos»: rate de 0,18 a 0,09 y deco de 0,062 a 0,03). Cada dibujo, con
    // probabilidad junto, va al lado de otro ya puesto (arboledas, setas y arbustos junto a los árboles); los que llevan
    // mata van en matas de ese número de baldosas seguidas (de min a max), como en el vídeo de referencia del usuario
    // (12-12-2026, «fíjate en la llanura de la tercera foto, con pocos elementos»: rate de 0,1 a 0,07 y lo de 0,55 a
    // 0,15: fuera de los bosques, llanuras casi vacías)
    // (y de 0,07 a 0,06 al quitar la Hierba pequeña, lo que ocupaba, para que no la sustituyan otras)
    // (12-12-2026, después: «quita todos los elementos menos los árboles y vamos a añadir estas rocas y este tipo de
    // hierba, que se vean como en el conjunto» de una captura de otro juego: sin arbustos, hierba alta ni pequeña,
    // setas, troncos, las otras rocas, las Pequeñas manchas ni los matojos y piedrecitas de la tierra (sus dibujos siguen
    // en el atlas); solo los árboles, su Roca con musgo y campos de su Hierba de campo: ver campo)
    veg: { rate: 0.05, lo: 0.15, hi: 1.9, items: [
      { k: 'arbol-grande', w: 3, wd: 10, junto: 0.5 }, { k: 'arbol-irregular', w: 3, wd: 8, junto: 0.5 }, { k: 'arbol-mediano', w: 5, wd: 8, junto: 0.55 }, { k: 'arbol-pequeno', w: 6, wd: 4, junto: 0.6 },
    ] },
    // rocas: igual (algo más en los bosques que en las llanuras)
    deco: { rate: 0.02, lo: 0.6, hi: 1.4, items: [{ k: 'roca-musgo', w: 1, junto: 0.2 }] },
    // pequeñas manchas de tierra: probabilidad por baldosa libre de hierba (0: ya no salen)
    mancha: { p: 0, n: 8 },
    // los campos de hierba alta (como en la captura del usuario: matas en la rejilla, en campos grandes de borde
    // irregular alrededor de los árboles): en cada baldosa libre de hierba (también bajo la copa de un árbol, no en su
    // tronco) donde lo que hay de bosque (ver forest), más un azar por baldosa de hasta ±azar/2, pasa de th, un dibujo
    // con dos matas (la segunda del usuario, desde el 12-12-2026 por la tarde: ver hierba_campo en tools/pack-konoha.py),
    // unas veces volteado. Se atraviesan, tapan a quien pasa por detrás, se mecen un poco con la brisa (sway en drawProp,
    // js/world.js) y se rompen con las técnicas sin gastarles los atravesados (ver def)
    campo: { th: 0.8, azar: 0.5 },
    // charcos y muros grandes (12-12-2026, a petición del usuario, como en su vídeo de referencia y sus capturas: lagos y
    // mesetas grandes, de contorno escalonado, con formas distintas): se reparten por regiones de reg x reg sectores, a
    // margen baldosas o más del borde de la región (así no se juntan los de dos regiones) y con hueco baldosas entre
    // ellos. Nunca encima de una baldosa de curación ni cerca de la aparición
    grande: { reg: 3, margen: 1, hueco: 2 },
    // charcos (los de la versión anterior: el agua frena, la lava quema y la electricidad acelera; ver ZONES en
    // js/game.js): probabilidad de cada uno de los que se intentan poner por región, tamaño de su recuadro en baldosas
    // (ancho w y alto h, de min a max; si no cabe, se prueba más pequeño, hasta min) y peso de cada tipo. Algunos
    // (grande.p de ellos) son lagos mucho más grandes (12-12-2026: «que algunos charcos, no todos, sean más grandes»).
    // Su borde (12-12-2026 por la tarde, Sergio: «haz lo mismo [que con la arena: más orgánico y difuminado] con la
    // electricidad, lava y agua»; antes, una orilla oscura escalonada por baldosas): el de sus baldosas suavizado (suave:
    // radio en px), ondulado (ondas, como el de la arena) y difuminado (difu); ver poolMask. Y se mueven (anim, «muy
    // suave, con manchitas blancas que se vayan moviendo, desapareciendo y apareciendo»): su líquido, una copia que va y
    // viene unos px (vaiven: px, opacidad) y sus brillos (uno cada brillos.cada baldosas de dentro, que aparecen, se
    // corren unos px y se desvanecen en periodo s; su color, por tipo)
    charco: { p: [0.7, 0.15], w: [6, 11], h: [4, 9], min: [3, 3], tipos: [['water', 2], ['lava', 1], ['elec', 1]],
      grande: { p: 0.3, w: [13, 20], h: [8, 13], min: [8, 6] },
      suave: 12, ondas: 1.8, difu: 0.13, vaiven: [2.5, 0.22],
      brillos: { cada: 1.5, periodo: [2.4, 4.2], color: { water: '#ffffff', lava: '#fff2c4', elec: '#f4fbff' } } },
    // muros (a petición del usuario, 12-12-2026: «de este estilo», los bloques elevados de la versión anterior con la
    // cima de hierba y la cara de piedra de sus Paredes; luego, «más largos en el mapa, con diferentes formas»):
    // probabilidades, tamaño de su recuadro (como los de los charcos) y sus formas, con su peso (ver formaGrande). Su
    // dibujo: tinte de la cima, borde de luz por dentro de la cima (color y ancho, px) y grosor del contorno (ver drawMuro)
    muro: { p: [0.75, 0.3], w: [9, 16], h: [4, 8], min: [5, 3], tinte: 'rgba(214,226,96,0.42)', borde: 'rgba(250,255,190,0.55)', lbor: 4, contorno: 3, formas: [
      ['meseta', 4], ['cordillera', 3], ['escalera', 2], ['ele', 1], ['herradura', 1], ['cruz', 1],
    ] },
    // qué es cada dibujo: si se rompe (brk), si va plano bajo los personajes (flat), su sombra (sw: ancho; 0, ninguna).
    // La hierba de campo (12-12-2026, Sergio: «añade animación a la hierba para que parezca que se mueve con la brisa,
    // pero muy poquito; también la hierba se podrá romper con los ataques y soltará ramens de vez en cuando»): se mece
    // (sway: px que se mueven sus puntas; swayP: cada cuántos px de alto, desde abajo, empieza otra mata del dibujo, su
    // alto; ver drawProp en js/world.js), se rompe (brk) sin gastar lo que atraviesa un proyectil (blanda), con su zona
    // de golpe (radio hr, más que lo que da su ancho) y lo que suelta (drop: probabilidad y objetos con su peso, en vez
    // de PROP_BREAK de js/game.js: un ramen de cada 20), y al romperse sale con un anillo verde (anillo)
    def: {
      'arbol-grande': { sw: 46 }, 'arbol-irregular': { sw: 40 }, 'arbol-mediano': { sw: 30 }, 'arbol-pequeno': { sw: 16 },
      'roca-musgo': { sw: 56 },
      'hierba-campo': { brk: true, blanda: true, sway: 1.5, swayP: 17, hr: 16, drop: { chance: 0.05, drops: [['ramen', 1]] }, anillo: '#b6e05a' },
      arbusto: { sw: 24, brk: true }, 'hierba-alta': { sw: 20, brk: true }, 'hierba-pequena': { flat: true, brk: true },
      seta: { sw: 18, brk: true }, 'roca-mediana': { sw: 26, brk: true }, 'roca-grande': { sw: 56 }, tronco: { sw: 52 },
    },
  };
  const kGroup = (k) => k.replace(/-\d+$/, ''); // 'arbusto-3' -> 'arbusto'
  // Las baldosas de un charco o un muro grande dentro de su recuadro de w x h: [[x, y]...] (r: el generador de su
  // región). Se hace por columnas (cada una, un tramo seguido de 2 baldosas de alto o más, para que tenga cima encima de
  // la cara), en tramos de 2 a 4 columnas iguales, así el contorno queda en escalones como los de las capturas:
  //   meseta: un bloque con escalones arriba y abajo (los charcos también son así); cordillera: una franja larga de 2-3
  //   de grosor que sube y baja; escalera: una franja más gruesa que baja en diagonal; ele, herradura y cruz: brazos de
  //   2-3 de grosor. Se voltea en horizontal y en vertical al azar.
  function formaGrande(r, forma, w, h, amp = 0.4) {
    const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
    const runs = [];
    for (let x = 0; x < w;) { let n = ri(2, 4); if (w - x - n === 1) n++; n = Math.min(n, w - x); runs.push([x, n]); x += n; }
    const top = new Array(w).fill(0), bot = new Array(w).fill(h);
    const col = (x, n, t, b) => { for (let k = x; k < x + n; k++) { top[k] = t; bot[k] = b; } };
    const arm = ri(2, 3), th = Math.min(ri(2, 3), h - 1);
    if (forma === 'meseta') {
      const A = Math.max(1, Math.floor(h * amp));
      let t = ri(0, A), b = h - ri(0, A);
      for (const [x, n] of runs) {
        if (r() < 0.75) t = ri(0, A);
        if (r() < 0.75) b = h - ri(0, A);
        col(x, n, t, Math.max(b, Math.min(h, t + 2)));
      }
    } else if (forma === 'cordillera') {
      const T = Math.min(h, ri(2, 3));
      let t = ri(0, h - T);
      for (const [x, n] of runs) { t = Math.max(0, Math.min(h - T, t + ri(-1, 1))); col(x, n, t, t + Math.min(h - t, T + (r() < 0.3 ? 1 : 0))); }
    } else if (forma === 'escalera') {
      const T = Math.min(h, ri(3, 4)), k = runs.length;
      runs.forEach(([x, n], q) => { const t = k > 1 ? Math.round((q * (h - T)) / (k - 1)) : 0; col(x, n, t, t + T); });
    } else if (forma === 'ele') {
      for (const [x, n] of runs) col(x, n, h - th, h);
      col(0, arm, 0, h);
    } else if (forma === 'herradura') {
      for (const [x, n] of runs) col(x, n, h - th, h);
      col(0, arm, 0, h); col(w - arm, arm, 0, h);
    } else { // cruz
      const m = ri(0, h - th), c0 = ri(1, Math.max(1, w - arm - 1));
      for (const [x, n] of runs) col(x, n, m, m + th);
      col(c0, arm, 0, h);
    }
    const fx = r() < 0.5, fy = r() < 0.5, out = [];
    for (let x = 0; x < w; x++) for (let y = top[x]; y < bot[x]; y++) out.push([fx ? w - 1 - x : x, fy ? h - 1 - y : y]);
    return out;
  }
  // Un charco: escalones por los cuatro lados (lo que tienen en común una meseta y otra de lado, con escalones menos
  // hondos que los de los muros), solo su parte más grande
  function formaCharco(r, w, h) {
    const A = new Set(formaGrande(r, 'meseta', w, h, 0.25).map(([x, y]) => x + ',' + y));
    const L = formaGrande(r, 'meseta', h, w, 0.25).map(([x, y]) => [y, x]).filter(([x, y]) => A.has(x + ',' + y));
    const S = new Set(L.map(([x, y]) => x + ',' + y)), seen = new Set();
    let best = [];
    for (const [x0, y0] of L) {
      if (seen.has(x0 + ',' + y0)) continue;
      const part = [], st = [[x0, y0]]; seen.add(x0 + ',' + y0);
      while (st.length) {
        const [x, y] = st.pop(); part.push([x, y]);
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = a + ',' + b; if (S.has(k) && !seen.has(k)) { seen.add(k); st.push([a, b]); } }
      }
      if (part.length > best.length) best = part;
    }
    return best;
  }
  const fbm = (x, y, s) => 0.68 * SS.PX.vnoise(x, y, s) + 0.32 * SS.PX.vnoise(x * 2.3 + 17.3, y * 2.3 - 9.1, s + 1);

  function sceneKonoha(id, M) {
    const list = (bySc[id] = []);
    const use = (path) => { const im = img(path); if (!list.includes(im)) list.push(im); return im; };
    const tex = { hierba: use('konoha/hierba.png'), tierra: use('konoha/tierra.png') };
    const atlas = use('konoha/elementos.png');
    const cura = M.heal ? use('elementos/curacion.png') : null;
    const liq = { [ZN.water]: use('liquidos/agua.png'), [ZN.lava]: use('liquidos/lava.png'), [ZN.elec]: use('liquidos/electricidad.png') };
    // los dibujos de cada parte: lienzos que se rellenan con el atlas en cuanto llega (hasta entonces, vacíos)
    const kinds = {}, partCv = [];
    for (const k in KONOHA_ATLAS) {
      if (/^(muro|matojo|piedra)-/.test(k)) continue; // (las texturas de los muros, ver pats; los matojos y piedrecitas de la tierra ya no salen)
      const A = KONOHA_ATLAS[k], D = KONOHA.def[kGroup(k)] || {};
      kinds[k] = A.p.map((P, i) => {
        const t = id + '_' + k + (A.p.length > 1 ? '.' + i : ''), cv = canvas(P.r[2], P.r[3]);
        cv.ax = P.a[0]; cv.ay = P.a[1]; cv.k = 1; cv.r = P.r; partCv.push(cv);
        // (gw / gh: su tamaño en px del juego, para el radio con el que se golpea y el humo al romperse)
        SS.PROPS[t] = { spr: () => cv, box: P.b ? [P.b] : null, sw: D.sw || 0, noShadow: !D.sw, flat: !!D.flat, brk: !!D.brk, gw: Math.min(P.r[2], 30), gh: Math.min(P.r[3], 28),
          blanda: !!D.blanda, sway: D.sway || 0, swayP: D.swayP || 0, hr: D.hr || 0, drop: D.drop || null, anillo: D.anillo || null };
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
    // ---- el suelo de un sector: F, el ruido de la tierra en los puntos de su rejilla de KG px (de su esquina de arriba a
    // la izquierda a la de abajo a la derecha, incluidas), y G, por casillas de KC px, 0 hierba o 2 tierra: donde ya se
    // ve algo de arena (con sus ondas, desde un poco antes de la mitad de su borde difuminado: ver tierraEnSector), para
    // que no quede hierba ni árboles sobre ella (cada sector se calcula una vez) ----
    const vn = SS.PX.vnoise;
    const tierraV = (x, y, s) => { const S = KONOHA.tierra.scale; x /= S; y /= S; return 0.62 * vn(x, y, s) + 0.27 * vn(x * 2.3 + 17.3, y * 2.3 - 9.1, s + 1) + 0.11 * vn(x * 5.3 - 3.7, y * 5.3 + 11.9, s + 2); };
    // (el ruido en un punto del sector, en px desde su esquina: entre los de la rejilla)
    const enF = (F, x, y) => {
      const u = x / KG, v = y / KG, i = Math.min(KGN - 2, u | 0), j = Math.min(KGN - 2, v | 0), a = u - i, b = v - j, k = j * KGN + i;
      return (F[k] * (1 - a) + F[k + 1] * a) * (1 - b) + (F[k + KGN] * (1 - a) + F[k + KGN + 1] * a) * b;
    };
    // las ondas del borde de la tierra: por píxel, de 0 a 1, un ruido suave (grumos de 32, 16 y 8 px) en una tabla de
    // DN x DN que se repite sin juntas. (Hasta el 12-12-2026 por la tarde, un punteado: ruido al azar con grumos de 4 px)
    const DN = 128, ONDA = (() => {
      const r = SS.PX.rng(9127), t = new Float32Array(DN * DN), sm = (v) => v * v * (3 - 2 * v);
      for (const [c, w] of [[32, 0.5], [16, 0.32], [8, 0.18]]) {
        const n = DN / c, gr = new Float32Array(n * n);
        for (let k = 0; k < n * n; k++) gr[k] = r();
        for (let y = 0; y < DN; y++) for (let x = 0; x < DN; x++) {
          const i = (x / c) | 0, j = (y / c) | 0, a = sm(x / c - i), b = sm(y / c - j), i1 = (i + 1) % n, j1 = (j + 1) % n;
          t[y * DN + x] += w * ((gr[j * n + i] * (1 - a) + gr[j * n + i1] * a) * (1 - b) + (gr[j1 * n + i] * (1 - a) + gr[j1 * n + i1] * a) * b);
        }
      }
      return t;
    })();
    function ground(world, cx, cy) {
      const fc = world._kg || (world._kg = new Map()), key = cx + ',' + cy;
      let G = fc.get(key);
      if (G) return G;
      const s = world.seed, F = new Float32Array(KGN * KGN), T = KONOHA.tierra, th = T.th - T.difu * 0.8;
      for (let j = 0; j < KGN; j++) for (let i = 0; i < KGN; i++) F[j * KGN + i] = tierraV(cx * CP + i * KG, cy * CP + j * KG, s + 801);
      G = new Uint8Array(KCN * KCN);
      for (let j = 0; j < KCN; j++) for (let i = 0; i < KCN; i++) {
        const x = i * KC + KC / 2, y = j * KC + KC / 2;
        if (enF(F, x, y) + (ONDA[((cy * CP + y) & (DN - 1)) * DN + ((cx * CP + x) & (DN - 1))] - 0.5) * T.ondas > th) G[j * KCN + i] = 2;
      }
      G.F = F;
      fc.set(key, G);
      if (fc.size > 160) fc.delete(fc.keys().next().value);
      return G;
    }
    // si la baldosa (del mundo) tx, ty tiene tierra (en su centro o cerca de alguna de sus esquinas)
    const tierraEn = (world, tx, ty) => {
      const scx = Math.floor(tx / KN), scy = Math.floor(ty / KN), n = KT / KC, G = ground(world, scx, scy), i = (tx - scx * KN) * n, j = (ty - scy * KN) * n;
      for (const [a, b] of [[n / 2, n / 2], [1, 1], [n - 2, 1], [1, n - 2], [n - 2, n - 2]]) if (G[(j + b) * KCN + i + a] === 2) return true;
      return false;
    };
    // cuánto bosque hay en un punto (0 a 1): lo oscuro de su ruido, algo más ancho que donde pasa del umbral
    const forest = (world, x, y) => { const O = KONOHA.bosque, v = fbm(x / O.scale, y / O.scale, world.seed + 811); return Math.max(0, Math.min(1, (v - (O.th - 0.1)) / 0.2)); };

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

    // ---- los charcos y muros grandes de una región de reg x reg sectores (cada una se calcula una vez) ----
    // [{ cat: 'charco' (t: su tipo, número de ZONE_ID) o 'muro' (forma), b: sus baldosas [[tx, ty]...] del mundo, S: las
    // mismas como 'tx,ty', x0, y0, x1, y1: su recuadro en baldosas (x1, y1 incluidos) }]
    function grandes(world, rx, ry) {
      const rc = world._kr || (world._kr = new Map()), key = rx + ',' + ry;
      if (rc.has(key)) return rc.get(key);
      const GR = KONOHA.grande, R = GR.reg, N = R * KN, tx0 = rx * N, ty0 = ry * N, o = world.origin, out = [];
      const r = SS.PX.rng((hash2(rx, ry, world.seed + 861) * 4294967296) >>> 0);
      // 1 = no puede ir nada grande (cerca de la aparición, baldosa de curación); 2 = ya hay algo grande (la tierra no
      // cuenta: pueden ir encima)
      const occ = new Uint8Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const x = (tx0 + i) * KT + KT / 2, y = (ty0 + j) * KT + KT / 2;
        if (Math.max(Math.abs(x - o.x), Math.abs(y - o.y)) < CLEAR + KT * 2) occ[j * N + i] = 1;
      }
      for (const z of healsIn(world, tx0 * KT, ty0 * KT, (tx0 + N) * KT, (ty0 + N) * KT)) {
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = z.tx - tx0 + a, j = z.ty - ty0 + b; if (i >= 0 && j >= 0 && i < N && j < N) occ[j * N + i] = 1; }
      }
      const ri = (v) => v[0] + Math.floor(r() * (v[1] - v[0] + 1)), m = GR.margen, gap = GR.hueco;
      const put = (C, mk) => {
        let w = ri(C.w), h = ri(C.h);
        for (let tries = 0; tries < 30; tries++) {
          // (cada 5 intentos fallidos, 1 baldosa menos por su lado más largo, hasta min)
          if (tries && tries % 5 === 0) { if (w >= h && w > C.min[0]) w--; else if (h > C.min[1]) h--; else if (w > C.min[0]) w--; }
          w = Math.min(w, N - 2 * m); h = Math.min(h, N - 2 * m);
          const q = mk(w, h), i0 = m + Math.floor(r() * (N - 2 * m - w + 1)), j0 = m + Math.floor(r() * (N - 2 * m - h + 1));
          let ok = true;
          for (const [a, b] of q.b) {
            const i = i0 + a, j = j0 + b;
            const v = occ[j * N + i];
            if (v) { ok = false; break; }
            for (let dj = -gap; dj <= gap && ok; dj++) for (let di = -gap; di <= gap; di++) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < N && jj < N && occ[jj * N + ii] === 2) { ok = false; break; } }
            if (!ok) break;
          }
          if (!ok) continue;
          for (const [a, b] of q.b) occ[(j0 + b) * N + i0 + a] = 2;
          q.b = q.b.map(([a, b]) => [tx0 + i0 + a, ty0 + j0 + b]);
          q.S = new Set(q.b.map(([x, y]) => x + ',' + y));
          q.x0 = tx0 + i0; q.y0 = ty0 + j0; q.x1 = q.x0 + w - 1; q.y1 = q.y0 + h - 1;
          out.push(q);
          return;
        }
      };
      const pick = (L) => { let tot = 0; for (const [, p] of L) tot += p; let v = r() * tot; for (const [t, p] of L) if ((v -= p) <= 0) return t; return L[0][0]; };
      const MU = KONOHA.muro, CH = KONOHA.charco, todo = [];
      for (const p of MU.p) if (r() < p) { const forma = pick(MU.formas); todo.push(() => put(MU, (w, h) => ({ cat: 'muro', forma, b: formaGrande(r, forma, w, h) }))); }
      for (const p of CH.p) if (r() < p) {
        const t = ZN[pick(CH.tipos)], big = r() < CH.grande.p;
        todo.push(() => put(big ? CH.grande : CH, (w, h) => ({ cat: 'charco', t, grande: big, b: formaCharco(r, w, h) })));
      }
      for (let k = todo.length - 1; k > 0; k--) { const u = Math.floor(r() * (k + 1)); [todo[k], todo[u]] = [todo[u], todo[k]]; }
      for (const f of todo) f();
      rc.set(key, out);
      if (rc.size > 80) rc.delete(rc.keys().next().value);
      return out;
    }

    // ---- lo que hay en cada sector: [{ k: dibujo, tx, ty: su baldosa de arriba a la izquierda }] y los charcos y muros
    // grandes que lo tocan (con 1 baldosa de margen, por sus sombras) ----
    function place(world, cx, cy) {
      const pc = world._kp || (world._kp = new Map()), key = cx + ',' + cy;
      if (pc.has(key)) return pc.get(key);
      const s = world.seed, o = world.origin, out = [];
      const r = SS.PX.rng((hash2(cx, cy, s + 821) * 4294967296) >>> 0);
      // 1 = no se puede poner nada (la zona de aparición, una baldosa de curación); 2 = ya ocupada. tierra: las baldosas
      // de tierra (ahí no va vegetación ni las manchas, que son de hierba)
      const occ = new Uint8Array(KN * KN), tierra = new Uint8Array(KN * KN), tx0 = cx * KN, ty0 = cy * KN;
      for (let j = 0; j < KN; j++) for (let i = 0; i < KN; i++) {
        const x = (tx0 + i) * KT, y = (ty0 + j) * KT;
        if (Math.max(Math.abs(x + KT / 2 - o.x), Math.abs(y + KT / 2 - o.y)) < CLEAR + KT / 2) occ[j * KN + i] = 1;
        tierra[j * KN + i] = tierraEn(world, tx0 + i, ty0 + j) ? 1 : 0;
      }
      for (const z of healsIn(world, cx * CP, cy * CP, (cx + 1) * CP, (cy + 1) * CP)) { const i = z.tx - tx0, j = z.ty - ty0; if (i >= 0 && i < KN && j >= 0 && j < KN) occ[j * KN + i] = 1; }
      const libre = (i, j, cat) => !occ[j * KN + i] && (cat === 'deco' || !tierra[j * KN + i]);
      const fits = (k, i, j, cat) => {
        const [w, h] = KONOHA_ATLAS[k].t;
        if (i < 0 || j < 0 || i + w > KN || j + h > KN) return false;
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) if (!libre(i + a, j + b, cat)) return false;
        return true;
      };
      // (los árboles: 2 en su tronco, las baldosas de abajo por las que pasa su caja de colisión; 5 en el resto de su copa,
      // donde aún puede ir hierba de campo)
      const put = (k, i, j, cat) => {
        const [w, h] = KONOHA_ATLAS[k].t, P = KONOHA_ATLAS[k].p[0], arbol = k.startsWith('arbol-');
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
          const tronco = !arbol || (b === h - 1 && (a + 1) * KT > P.a[0] + P.b[0] && a * KT < P.a[0] + P.b[2]);
          occ[(j + b) * KN + i + a] = tronco ? 2 : 5;
        }
        out.push({ k, tx: tx0 + i, ty: ty0 + j, cat });
      };
      const area = (k) => KONOHA_ATLAS[k].t[0] * KONOHA_ATLAS[k].t[1];
      // los charcos (3 en occ) y muros (2) grandes de su región; alrededor de un charco, su orilla (4: su borde
      // difuminado llega hasta ella; ahí no va nada, ni hierba de campo)
      const R = KONOHA.grande.reg;
      for (const q of grandes(world, Math.floor(cx / R), Math.floor(cy / R))) {
        if (q.x1 + 1 < tx0 || q.x0 - 1 >= tx0 + KN || q.y1 + 1 < ty0 || q.y0 - 1 >= ty0 + KN) continue;
        for (const [x, y] of q.b) {
          if (q.cat === 'charco') for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = x + a - tx0, j = y + b - ty0; if (i >= 0 && j >= 0 && i < KN && j < KN && !occ[j * KN + i]) occ[j * KN + i] = 4; }
          const i = x - tx0, j = y - ty0; if (i >= 0 && j >= 0 && i < KN && j < KN) occ[j * KN + i] = q.cat === 'charco' ? 3 : 2;
        }
        out.push(q);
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
          const k = it.n ? it.k + '-' + (1 + Math.floor(r() * it.n)) : it.k, mata = it.mata ? it.mata[0] + Math.floor(r() * (it.mata[1] - it.mata[0] + 1)) : 0, a = mata || area(k);
          // (uno más grande que lo que queda, con probabilidad n / a: así salen las baldosas pedidas de media y, con
          // pocas, los árboles grandes no desaparecen)
          if (a > n && r() > n / a) break;
          want.push({ k, cat, junto: it.junto || 0, mata }); n -= a;
        }
      };
      const V = KONOHA.veg, D = KONOHA.deco;
      fillList(V, 'veg', V.rate * KN * KN * (V.lo + (V.hi - V.lo) * fs));
      fillList(D, 'deco', D.rate * KN * KN * (D.lo + (D.hi - D.lo) * fs));
      // se colocan de los más grandes a los más pequeños, cada uno en una baldosa al azar donde quepa (la vegetación,
      // mejor donde hay más bosque) o, con probabilidad junto, al lado de uno ya puesto (a 0 o 1 baldosa de él); las
      // matas, baldosa a baldosa desde la primera, cada una pegada a otra de la mata
      want.sort((p, q) => area(q.k) - area(p.k));
      const placed = [], near = () => placed[Math.floor(r() * placed.length)];
      for (const it of want) {
        const [w, h] = KONOHA_ATLAS[it.k].t, join = placed.length && r() < it.junto;
        if (it.mata) {
          let seed = null;
          for (let tries = 0; tries < 24 && !seed; tries++) {
            let i, j;
            if (join && tries < 12) { const a = near(); i = a[0] - 1 + Math.floor(r() * (a[2] + 2)); j = a[1] - 1 + Math.floor(r() * (a[3] + 2)); }
            else { i = Math.floor(r() * KN); j = Math.floor(r() * KN); if (it.cat === 'veg' && r() > 0.3 + 0.7 * dens[j * KN + i]) continue; }
            if (i >= 0 && j >= 0 && i < KN && j < KN && libre(i, j, it.cat)) seed = [i, j];
          }
          if (!seed) continue;
          const front = [seed];
          for (let left = it.mata; left > 0 && front.length;) {
            const [i, j] = front.splice(Math.floor(r() * front.length), 1)[0];
            if (i < 0 || j < 0 || i >= KN || j >= KN || !libre(i, j, it.cat)) continue;
            put(it.k, i, j, it.cat); placed.push([i, j, 1, 1]); left--;
            front.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
          }
          continue;
        }
        for (let tries = 0; tries < 24; tries++) {
          let i, j;
          if (join && tries < 16) { const a = near(); i = a[0] - w - 1 + Math.floor(r() * (a[2] + w + 3)); j = a[1] - h - 1 + Math.floor(r() * (a[3] + h + 3)); }
          else { i = Math.floor(r() * (KN - w + 1)); j = Math.floor(r() * (KN - h + 1)); if (it.cat === 'veg' && r() > 0.3 + 0.7 * dens[(j + h - 1) * KN + i]) continue; }
          if (fits(it.k, i, j, it.cat)) { put(it.k, i, j, it.cat); placed.push([i, j, w, h]); break; }
        }
      }
      const order = [];
      for (let t = 0; t < KN * KN; t++) order.push(t);
      for (let t = order.length - 1; t > 0; t--) { const u = Math.floor(r() * (t + 1)); [order[t], order[u]] = [order[u], order[t]]; }
      // los campos de hierba
      const CA = KONOHA.campo;
      for (let t = 0; t < KN * KN; t++) {
        if ((occ[t] && occ[t] !== 5) || tierra[t]) continue;
        const i = t % KN, j = (t / KN) | 0;
        if (dens[t] + (hash2(tx0 + i, ty0 + j, s + 881) - 0.5) * CA.azar > CA.th) out.push({ k: hash2(tx0 + i, ty0 + j, s + 883) < 0.5 ? 'hierba-campo' : 'hierba-campo-2', tx: tx0 + i, ty: ty0 + j, cat: 'campo' });
      }
      // las pequeñas manchas de tierra (en el suelo)
      for (const t of order) {
        if (occ[t] || r() >= KONOHA.mancha.p) continue;
        const i = t % KN, j = (t / KN) | 0, k = 'mancha-' + (1 + Math.floor(r() * KONOHA.mancha.n));
        if (fits(k, i, j, 'suelo')) put(k, i, j, 'suelo');
      }
      pc.set(key, out);
      if (pc.size > 160) pc.delete(pc.keys().next().value);
      return out;
    }

    function props(world, cx, cy, out) {
      for (const q of place(world, cx, cy)) {
        if (q.cat === 'suelo' || q.cat === 'charco' || q.cat === 'muro') continue; // (van pintados en el suelo)
        // (la hierba de campo, más ancha que su baldosa: centrada en ella, con el pie en su borde de abajo)
        if (q.cat === 'campo') { out.push({ t: kinds[q.k][0].t, x: q.tx * KT + KT / 2, y: (q.ty + 1) * KT }); continue; }
        for (const P of kinds[q.k]) out.push({ t: P.t, x: q.tx * KT + P.o + P.a[0], y: q.ty * KT + P.a[1] });
      }
    }
    // casillas de TC px del sector: los charcos y las baldosas de curación (zone) y los muros (solid: como las mesetas
    // de antes, no se atraviesan andando y paran los proyectiles; ver solidAt en js/world.js)
    function cells(world, cx, cy) {
      const x0 = cx * CP, y0 = cy * CP, P = place(world, cx, cy), zs = healsIn(world, x0, y0, x0 + CP, y0 + CP);
      const ms = P.filter((q) => q.cat === 'muro'), cs = P.filter((q) => q.cat === 'charco');
      let zone = null, solid = null;
      if (zs.length) {
        zone = new Uint8Array(TN * TN);
        for (const z of zs) {
          const i0 = Math.max(0, Math.floor((z.x0 - x0) / TC)), i1 = Math.min(TN, Math.ceil((z.x1 - x0) / TC)), j0 = Math.max(0, Math.floor((z.y0 - y0) / TC)), j1 = Math.min(TN, Math.ceil((z.y1 - y0) / TC));
          for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) zone[j * TN + i] = z.t;
        }
      }
      const n = KT / TC;
      if (cs.length) {
        zone = zone || new Uint8Array(TN * TN);
        // (las casillas donde se ve más de medio charco: ver poolMask)
        for (const q of cs) {
          const M = poolMask(q), H = M.v.length / M.W, ox = (M.X - x0) / TC, oy = (M.Y - y0) / TC;
          for (let j = Math.max(0, -oy); j < Math.min(H, TN - oy); j++) for (let i = Math.max(0, -ox); i < Math.min(M.W, TN - ox); i++) if (M.v[j * M.W + i] > 0.5) zone[(oy + j) * TN + ox + i] = q.t;
        }
      }
      if (ms.length) {
        solid = new Uint8Array(TN * TN);
        for (const q of ms) for (const [tx, ty] of q.b) {
          const i0 = (tx - cx * KN) * n, j0 = (ty - cy * KN) * n;
          if (i0 < 0 || j0 < 0 || i0 >= TN || j0 >= TN) continue;
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) solid[(j0 + j) * TN + i0 + i] = 1;
        }
      }
      return { solid, zone };
    }
    // la máscara de un charco (ver KONOHA.charco): en casillas de CM px (las de las zonas, TC) de su recuadro (con 1
    // baldosa de margen), lo que tiene de charco: sus baldosas, suavizadas (dos pasadas de media de radio suave px), más
    // las ondas (de ONDA a la mitad: ondulaciones de 16 a 64 px; solo en el borde, para no agujerear el charco); de ahí, de 0 a 1, suave entre 0.5 − difu y 0.5 + difu. Se hace una vez por charco (q._m: su lienzo, de
    // CM px por casilla, dónde empieza, X, Y, su ancho W y cuánto charco hay en cada casilla, v: más de 0.5 es charco
    // también para jugar, ver cells; q._in: sus baldosas de dentro, donde salen los brillos). (Hasta el 12-12-2026 por
    // la tarde, cada baldosa con una orilla oscura escalonada)
    const CM = TC;
    const poolMask = (q) => {
      if (q._m) return q._m;
      const C = KONOHA.charco, n = KT / CM, X = (q.x0 - 1) * KT, Y = (q.y0 - 1) * KT, W = (q.x1 - q.x0 + 3) * n, H = (q.y1 - q.y0 + 3) * n;
      let a = new Float32Array(W * H), b = new Float32Array(W * H);
      for (const [tx, ty] of q.b) { const i0 = (tx - q.x0 + 1) * n, j0 = (ty - q.y0 + 1) * n; for (let j = 0; j < n; j++) a.fill(1, (j0 + j) * W + i0, (j0 + j) * W + i0 + n); }
      // (media de radio r casillas, en horizontal y luego en vertical, dos veces)
      const r = Math.max(1, Math.round(C.suave / CM / 2)), blur = (src, dst, hz) => {
        const L = hz ? W : H, M = hz ? H : W, st = hz ? 1 : W, ln = hz ? W : 1;
        for (let m = 0; m < M; m++) {
          const o = m * ln; let sum = 0;
          for (let k = 0; k <= r && k < L; k++) sum += src[o + k * st];
          for (let k = 0; k < L; k++) {
            dst[o + k * st] = sum / (2 * r + 1);
            if (k + r + 1 < L) sum += src[o + (k + r + 1) * st];
            if (k - r >= 0) sum -= src[o + (k - r) * st];
          }
        }
      };
      for (let pas = 0; pas < 2; pas++) { blur(a, b, true); blur(b, a, false); }
      const cv = canvas(W, H), cg = cv.getContext('2d'), id = cg.createImageData(W, H), d = id.data, k = 1 / (2 * C.difu), vv = new Float32Array(W * H);
      for (let j = 0; j < H; j++) {
        const dr = (((Y + j * CM) >> 1) & (DN - 1)) * DN;
        for (let i = 0; i < W; i++) {
          const c = a[j * W + i];
          if (c <= 0) continue;
          let v = (c + (ONDA[dr + (((X + i * CM) >> 1) & (DN - 1))] - 0.5) * C.ondas * 4 * c * (1 - c) - 0.5 + C.difu) * k;
          if (v <= 0) continue;
          if (v > 1) v = 1;
          vv[j * W + i] = v;
          const o = (j * W + i) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(255 * v * v * (3 - 2 * v));
        }
      }
      cg.putImageData(id, 0, 0);
      q._in = q.b.filter(([tx, ty]) => a[((ty - q.y0 + 1) * n + n / 2) * W + (tx - q.x0 + 1) * n + n / 2] > 0.92);
      if (!q._in.length) q._in = q.b.slice();
      return (q._m = { cv, X, Y, W, v: vv });
    };
    // un charco en el suelo de un sector (g, en px del mundo): su líquido (su patrón) con su máscara, ampliada con
    // suavizado, en un lienzo aparte
    const poolCv = canvas(CP, CP);
    const drawPool = (g, q, P, x0, y0) => {
      const M = poolMask(q), c = poolCv, cg = c.getContext('2d');
      cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, CP, CP);
      cg.translate(-x0, -y0); cg.fillStyle = P[q.t]; cg.fillRect(x0, y0, CP, CP);
      cg.globalCompositeOperation = 'destination-in'; cg.imageSmoothingEnabled = true;
      cg.drawImage(M.cv, M.X, M.Y, M.cv.width * CM, M.cv.height * CM);
      cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalCompositeOperation = 'source-over';
      g.drawImage(c, x0, y0);
    };
    // Lo que se mueve en los charcos, en cada fotograma (desde js/game.js, encima del suelo; ctx en px del juego, la
    // cámara en cx, cy; t: el tiempo de la partida; al: opacidad): una copia de su líquido que va y viene unos px, más
    // clara, y sus brillos (ver KONOHA.charco). La copia de cada charco (q._liq: su líquido con su máscara, en su
    // recuadro) se hace una vez
    const RGP = KONOHA.grande.reg * CP;
    const anim = (world, ctx, cx, cy, vw, vh, t, al = 1) => {
      const P = patterns(); if (!P) return;
      const C = KONOHA.charco, B = C.brillos, h2 = hash2, op = ctx.globalCompositeOperation, ga = ctx.globalAlpha;
      for (let ry = Math.floor((cy - KT) / RGP); ry <= Math.floor((cy + vh + KT) / RGP); ry++) for (let rx = Math.floor((cx - KT) / RGP); rx <= Math.floor((cx + vw + KT) / RGP); rx++) {
        for (const q of grandes(world, rx, ry)) {
          if (q.cat !== 'charco' || (q.x1 + 2) * KT < cx || (q.x0 - 1) * KT > cx + vw || (q.y1 + 2) * KT < cy || (q.y0 - 1) * KT > cy + vh) continue;
          const M = poolMask(q), f = (q.x0 * 7.3 + q.y0 * 3.1) % 6.28;
          if (!q._liq) {
            const w = M.cv.width * CM, h = M.cv.height * CM, c = canvas(w, h), g = c.getContext('2d');
            g.translate(-M.X, -M.Y); g.fillStyle = P[q.t]; g.fillRect(M.X, M.Y, w, h);
            g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(M.cv, 0, 0, w, h);
            q._liq = c;
          }
          // (el vaivén: la copia, corrida hasta vaiven[0] px en una elipse lenta, con su opacidad que sube y baja)
          const dx = Math.round(C.vaiven[0] * Math.sin(t * 0.55 + f)), dy = Math.round(C.vaiven[0] * 0.6 * Math.sin(t * 0.43 + f * 1.7));
          ctx.globalAlpha = al * C.vaiven[1] * (0.75 + 0.25 * Math.sin(t * 0.8 + f));
          ctx.drawImage(q._liq, M.X - cx + dx, M.Y - cy + dy);
          // (los brillos: cada uno, en su periodo, aparece en un sitio al azar de dentro, se corre unos px y se desvanece)
          const col = B.color[q.t === ZN.lava ? 'lava' : q.t === ZN.elec ? 'elec' : 'water'], nb = Math.max(2, Math.round(q._in.length / B.cada));
          ctx.fillStyle = col;
          for (let i = 0; i < nb; i++) {
            const T = B.periodo[0] + (B.periodo[1] - B.periodo[0]) * h2(i, 3, q.x0 + q.y0 * 977), u = t / T + h2(i, 7, q.x0 * 31 + q.y0), n = Math.floor(u), ph = u - n;
            const tile = q._in[Math.floor(h2(i, n, q.x0 + 51) * q._in.length)], k = h2(n, i, q.y0 + 77);
            const x = tile[0] * KT + 4 + h2(i, n, 13) * (KT - 8) + (ph - 0.5) * (4 + 4 * k) - cx, y = tile[1] * KT + 6 + h2(n, i, 29) * (KT - 12) - (ph - 0.5) * 2 - cy;
            if (x < -4 || y < -4 || x > vw + 4 || y > vh + 4) continue;
            // (una manchita de 4 a 6 x 2 px, con las esquinas de arriba recortadas; las más grandes, con un punto
            // encima)
            const s = Math.sin(Math.PI * ph), w = 4 + Math.floor(k * 3), X0 = Math.round(x), Y0 = Math.round(y);
            ctx.globalAlpha = al * 0.9 * s * s;
            ctx.fillRect(X0 + 1, Y0, w - 2, 1); ctx.fillRect(X0, Y0 + 1, w, 1);
            if (k > 0.8) ctx.fillRect(X0 + (w >> 1), Y0 - 2, 1, 1);
          }
        }
      }
      ctx.globalAlpha = ga; ctx.globalCompositeOperation = op;
    };
    // un muro: cada baldosa es cima (la hierba de las Paredes) o, si debajo ya no hay muro, cara (su pared de piedra, una
    // baldosa de alto, con el borde de hierba que cuelga arriba y el contorno abajo); contorno oscuro por fuera y entre
    // una cara y la cima de al lado; sombra en el suelo bajo las caras
    const drawMuro = (g, q, P) => {
      const has = (x, y) => q.S.has(x + ',' + y), face = (x, y) => has(x, y) && !has(x, y + 1), M = KONOHA.muro;
      // (12-12-2026, «que se diferencie que está la pared, parece parte del mapa»: sombra más grande abajo y a la derecha,
      // la cima más clara con un borde de luz por dentro y el contorno más grueso)
      g.fillStyle = 'rgba(0,0,0,0.3)';
      for (const [x, y] of q.b) if (face(x, y)) g.fillRect(x * KT + 3, (y + 1) * KT, KT, 6);
      for (const [x, y] of q.b) if (!has(x + 1, y)) g.fillRect((x + 1) * KT, y * KT + 5, 5, KT - (face(x, y) ? 0 : 5));
      g.fillStyle = 'rgba(0,0,0,0.14)';
      for (const [x, y] of q.b) if (face(x, y)) g.fillRect(x * KT + 5, (y + 1) * KT + 6, KT, 6);
      for (const [x, y] of q.b) { g.fillStyle = face(x, y) ? P.cara : P.cima; g.fillRect(x * KT, y * KT, KT, KT); }
      g.fillStyle = M.borde;
      for (const [x, y] of q.b) {
        if (face(x, y)) continue;
        const X = x * KT, Y = y * KT, L = M.lbor;
        if (!has(x, y - 1)) g.fillRect(X, Y, KT, L);
        if (!has(x - 1, y)) g.fillRect(X, Y, L, KT);
        if (!has(x + 1, y)) g.fillRect(X + KT - L, Y, L, KT);
      }
      g.fillStyle = '#121a0c';
      const O = M.contorno;
      for (const [x, y] of q.b) {
        const X = x * KT, Y = y * KT, f = face(x, y);
        if (!has(x, y - 1)) g.fillRect(X, Y, KT, O);
        if (!has(x - 1, y) || (f && !face(x - 1, y))) g.fillRect(X, Y, O, KT);
        if (!has(x + 1, y) || (f && !face(x + 1, y))) g.fillRect(X + KT - O, Y, O, KT);
        if (f) g.fillRect(X, Y + KT - 2, KT, 2);
      }
    };
    // una textura en el sector (g, con el origen ya en el del mundo), en bloques de su tamaño
    const drawTex = (g, im, x0, y0) => {
      const w = im.naturalWidth, h = im.naturalHeight;
      for (let j = Math.floor(y0 / h); j * h < y0 + CP; j++) for (let i = Math.floor(x0 / w); i * w < x0 + CP; i++) g.drawImage(im, i * w, j * h);
    };
    // la tierra de un sector: su textura donde el ruido de la tierra, más las ondas, pasa del umbral (difuminada); píxel
    // a píxel, en un lienzo aparte con esa máscara (si no hay ningún borde en el sector, todo o nada)
    const tierraEnSector = (g, G, x0, y0) => {
      const T = KONOHA.tierra, F = G.F, mg0 = T.ondas / 2 + T.difu;
      let lo = 1, hi = 0;
      for (const v of F) { if (v < lo) lo = v; if (v > hi) hi = v; }
      if (hi + mg0 <= T.th) return;
      const c = canvas(CP, CP), cg = c.getContext('2d');
      cg.imageSmoothingEnabled = false;
      cg.translate(-x0, -y0); drawTex(cg, tex.tierra, x0, y0); cg.setTransform(1, 0, 0, 1, 0, 0);
      if (lo - mg0 <= T.th) {
        // (cuánta arena en cada píxel: 0 en la hierba, 1 en la arena, y en medio, de th − difu a th + difu, suave)
        const m = canvas(CP, CP), mg = m.getContext('2d'), id = mg.createImageData(CP, CP), d = id.data, k = 1 / (2 * T.difu);
        for (let y = 0; y < CP; y++) {
          const dr = ((y0 + y) & (DN - 1)) * DN;
          for (let x = 0; x < CP; x++) {
            let a = (enF(F, x + 0.5, y + 0.5) + (ONDA[dr + ((x0 + x) & (DN - 1))] - 0.5) * T.ondas - T.th + T.difu) * k;
            if (a <= 0) continue;
            if (a > 1) a = 1;
            d[(y * CP + x) * 4 + 3] = Math.round(255 * a * a * (3 - 2 * a));
          }
        }
        mg.putImageData(id, 0, 0);
        cg.globalCompositeOperation = 'destination-in';
        cg.drawImage(m, 0, 0);
      }
      g.drawImage(c, 0, 0);
    };
    // el suelo de un sector: la hierba, la tierra, las manchas, los charcos, los muros y las baldosas de curación
    function paint(world, cx, cy) {
      const cv = canvas(CP, CP), g = cv.getContext('2d'), x0 = cx * CP, y0 = cy * CP, P = patterns();
      g.imageSmoothingEnabled = false;
      if (!done(tex.hierba) || !done(tex.tierra) || !P || !fill()) { g.fillStyle = M.bg; g.fillRect(0, 0, CP, CP); cv.temp = true; return cv; } // (aún sin sus imágenes: se repinta)
      const s = world.seed, G = ground(world, cx, cy);
      g.translate(-x0, -y0); drawTex(g, tex.hierba, x0, y0); g.setTransform(1, 0, 0, 1, 0, 0);
      tierraEnSector(g, G, x0, y0);
      g.translate(-x0, -y0);
      const Q = place(world, cx, cy);
      for (const q of Q) if (q.cat === 'suelo') { const R = KONOHA_ATLAS[q.k].p[0].r; g.drawImage(atlas, R[0], R[1], R[2], R[3], q.tx * KT, q.ty * KT, R[2], R[3]); }
      for (const q of Q) if (q.cat === 'charco') drawPool(g, q, P, x0, y0);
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
      terrain: { paint, props, cells, anim, groundAt: () => 'llano', heals: (world, x0, y0, x1, y1) => healsIn(world, x0, y0, x1, y1) },
      place, // (para medir las proporciones: SS.Terrain.KONOHA.stats)
    };
  }
  // Proporciones del mapa nuevo de Konoha en n x n sectores de un mundo de esa semilla (para ajustar KONOHA.veg y .deco):
  // fracción de baldosas libres, de vegetación y de rocas/decoración/estructuras (las manchas cuentan como suelo libre)
  KONOHA.stats = (seed = 1, n = 40) => {
    const W = new SS.World('konoha', seed, { origin: { x: -1e6, y: -1e6 } }), B = SS.BIOMES.konoha, c = { veg: 0, deco: 0, suelo: 0, charco: 0, muro: 0, campo: 0 }, per = {};
    let tierra = 0;
    for (let cy = 0; cy < n; cy++) for (let cx = 0; cx < n; cx++) {
      for (const q of B.place(W, cx, cy)) {
        const big = q.cat === 'muro' || q.cat === 'charco';
        const a = big ? q.b.filter(([x, y]) => Math.floor(x / KN) === cx && Math.floor(y / KN) === cy).length : KONOHA_ATLAS[q.k].t[0] * KONOHA_ATLAS[q.k].t[1];
        c[q.cat] += a;
        const g = q.cat === 'muro' ? 'muro-' + q.forma : q.cat === 'charco' ? 'charco-' + SS.Terrain.ZONE_ID[q.t] : kGroup(q.k);
        // (los grandes, una vez: en el sector de su esquina de arriba a la izquierda)
        if (!big || (Math.floor(q.x0 / KN) === cx && Math.floor(q.y0 / KN) === cy)) per[g] = (per[g] || 0) + 1;
      }
      for (const v of W._kg.get(cx + ',' + cy)) if (v === 2) tierra++;
    }
    const tot = n * n * KN * KN, cells = n * n * KCN * KCN;
    return { libre: 1 - (c.veg + c.deco + c.muro) / tot, vegetacion: c.veg / tot, rocas: (c.deco + c.muro) / tot, muros: c.muro / tot, charcos: c.charco / tot, manchas: c.suelo / tot, campo: c.campo / tot, tierra: tierra / cells, cuantos: per };
  };

  for (const id in MAPS) SS.BIOMES[id] = MAPS[id].konoha ? sceneKonoha(id, MAPS[id]) : scene(id, MAPS[id]);
  SS.Terrain = { load, loaded, ready, KINDS: {}, K: 1, ZONE_ID, HIGH: {}, MAPS, KONOHA };
})();
