/* Anime Survivor — los mapas (MAPS, cada uno un bioma de SS.BIOMES con el mismo nombre; la lista de la partida está en
   SS.TERRAINS, en js/data/levels.js, y aparte la Arena Final del jefe final y la Grieta Dimensional de las grietas).
   Desde el 12-12-2026, todos son el mapa de baldosas de 32 x 32 de la Aldea de Konoha, con los dibujos del usuario
   (sceneKonoha, más abajo), cada uno con sus colores (ver PALETAS y tools/colorear-mapas.py): ese día, a petición del
   usuario, Konoha; luego los demás de la partida (Planeta Namek, Shibuya Town, Palacio Negro y Continente Oscuro), con
   los colores de cada uno; esa noche, Marineford en lugar de Wano Kuni, y al final la Grieta Dimensional. Los mapas de
   antes (de la carpeta «NUEVOS MAPAS» del usuario, del 09-12-2026, con su suelo en mosaico, sus árboles, rocas, hierba
   y charcos rectangulares) se borraron a petición suya: están en el historial de git. Menos la Arena Final, que sigue
   como antes, a petición suya (scene: su suelo de mármol en mosaico, assets/terrain/suelo/arena.png, sin nada encima).
   Todo se genera por sectores (CP px) a partir de la semilla del mundo: siempre igual para la misma semilla. Nada sale
   a menos de CLEAR px del origen del mundo (donde aparece el personaje al cambiar de mapa).
   Las arenas cerradas (world.bound: la Arena Final y la Grieta Dimensional): sin baldosas de curación ni nada a menos
   de una baldosa de su borde; fuera del cuadrado, el suelo se oscurece, con una línea en el borde. */
(function () {
  'use strict';
  const SS = window.SS, { hash2 } = SS.PX;
  const { CP, TC } = SS.WorldConst, TN = CP / TC;
  const DIR = 'assets/terrain/';
  const CLEAR = 120; // radio libre alrededor del origen
  // (la escena de antes, scene, solo para la Arena Final: G, la rejilla de sus elementos; POOL, sus charcos)
  const G = 64; // rejilla de los elementos: como mucho un obstáculo y una mata de hierba por celda
  // Charcos: uno como mucho por celda de POOL.grid px (con probabilidad chance del mapa), de w x h px (en múltiplos de
  // snap), dentro de su celda con margen. Baldosas de curación: como mucho una por celda de HEAL.grid px
  const POOL = { grid: 448, w: [64, 176], h: [48, 128], snap: 16, rim: 3 };
  const HEAL = { grid: 704, size: 28 };
  const ZONE_ID = [null, 'water', 'lava', 'elec', 'heal'];
  const ZN = { water: 1, lava: 2, elec: 3, heal: 4 };

  // Los mapas. heal: probabilidad de baldosa de curación por celda de HEAL.grid; bound: arena cerrada (la mitad de su
  // lado); dark: mapa oscuro (el personaje ilumina su alrededor: el Palacio Negro y la Grieta Dimensional, a petición
  // del usuario); bg: el color que se ve un instante donde aún no se ha pintado (si no, el de PALETAS)
  const MAPS = {
    // todos, desde el 12-12-2026: el diseño de Konoha, de baldosas de 32 x 32 (KONOHA, más abajo;
    // sceneKonoha), cada uno con sus dibujos en assets/terrain/<dir>/ (los de Konoha, de tools/pack-konoha.py; los
    // demás, los de Konoha con los colores del mapa de antes, de tools/colorear-mapas.py) y sus colores en PALETAS.
    // charcos: los tipos de sus charcos, con su peso (si no, los de KONOHA.charco.tipos: agua, lava y electricidad);
    // a cada mapa, los que tenía antes (Claude, al pasarlos al diseño de Konoha). charcosP y lagos: en vez de KONOHA.charco.p
    // (probabilidad de cada charco que se intenta poner por región) y de KONOHA.charco.grande.p (cuántos son lagos grandes)
    konoha: { konoha: true, dir: 'konoha', bg: '#4f9a2a', heal: 0.4 },
    // Marineford (12-12-2026 por la noche, Sergio: «quiero cambiar Wano Kuni por Marineford», con dos imágenes de
    // Marineford, la fortaleza de la Marina junto a su bahía): en lugar de Wano Kuni; solo agua, con más charcos y más
    // lagos grandes que los demás (el mar de la bahía; Claude)
    marineford: { konoha: true, dir: 'marineford', heal: 0.4, charcos: [['water', 1]], charcosP: [0.9, 0.5], lagos: 0.6 },
    namek: { konoha: true, dir: 'namek', heal: 0.4, charcos: [['water', 1]] },
    shibuya: { konoha: true, dir: 'shibuya', heal: 0.4, charcos: [['water', 1]] },
    palacio: { konoha: true, dir: 'palacio', dark: true, heal: 0.4, charcos: [['lava', 1]] },
    continente: { konoha: true, dir: 'continente', heal: 0.4, charcos: [['lava', 2], ['water', 1]] },
    // y la arena cerrada de las grietas (12-12-2026 por la noche, Sergio: «vamos a cambiar también los mapas de la grieta
    // y también del final igual que los otros mapas»; su cuadrado, RIFT_R en js/game.js). Como antes, sin baldosas de
    // curación; sus charcos (antes no tenía), de electricidad (Claude). Su color, desde que Sergio pidió «la grieta hazla
    // de otro color» (era morada, como la de antes): rojo carmesí (Claude), ver tools/colorear-mapas.py. Sus objetos,
    // desde el 17-12-2026, repartidos al azar en cada grieta (ver arenaPlan; ?mapa=grieta, la de prueba, los de siempre)
    grieta: { konoha: true, dir: 'grieta', dark: true, heal: 0, charcos: [['elec', 1]] },
    // Las 11 arenas legendarias de las grietas, una por tipo (18-12-2026, Sergio: «Jefes y grietas con 11 arenas
    // legendarias, una por tipo. Quiero que haya una arena con cada tipo de color y que en los bosses con dos tipos que
    // aparezcan a veces en una y otras en la otra»): grieta-<tipo>, la de la Grieta Dimensional con los colores de su
    // tipo (tools/colorear-mapas.py, ARENAS) y sus charcos; las oscuras, con la luz del personaje (Claude). Qué arena le
    // toca a cada grieta y su nombre: SS.RIFT_ARENAS en js/data/levels.js; sus efectos de pixelfx, Game.drawArenaFx
    ...Object.fromEntries([
      ['fuego', true, 'lava'], ['electrico', true, 'elec'], ['agua', false, 'water'], ['tierra', false, 'water'],
      ['oscuro', true, 'elec'], ['fantasmal', true, 'elec'], ['natural', false, 'water'], ['luz', false, 'water'],
      ['fisico', false, 'water'], ['viento', false, 'water'], ['psiquico', true, 'elec'],
    ].map(([t, dark, ch]) => ['grieta-' + t, { konoha: true, dir: 'grieta-' + t, dark, heal: 0, charcos: [[ch, 1]], perezosa: true }])),
    // La Arena Final, la del jefe final, sigue como antes (scene, abajo): su suelo de mármol, sin nada encima. (Esa noche
    // tuvo un rato el diseño de Konoha; Sergio: «la arena final déjala como estaba antes».) suelo: su textura
    // (assets/terrain/suelo/); bg: el color mientras carga; arbol / hierba: sus dibujos (null, sin); trees / rocks /
    // grass: probabilidad de árbol, roca o mata por celda de G px; pools, poolChance: sus charcos (ninguno)
    arena: { suelo: 'arena', bg: '#efe3cc', arbol: null, hierba: null, trees: 0, rocks: 0, grass: 0, pools: [], poolChance: 0, heal: 0, bound: 496 },
  };
  // (Hasta el 12-12-2026 por la noche había aquí una copia de los mapas de antes, MAPAS_ANTERIORES, y antes aún del
  // Konoha de antes, KONOHA_ANTIGUA: el usuario pidió borrarlos, «borra las versiones anteriores de los mapas, deja estas
  // nuevas»; con sus imágenes, en el historial de git, antes de ese commit.)

  // ---- Imágenes: se crean sin pedirlas (_src) y se piden con load (todas, o las de unos mapas) ----
  const images = [], bySc = {}, cache = {};
  // (path, dentro de assets/terrain/; o, si empieza por assets/, otra carpeta: la de un evento, ver EV)
  function img(path) {
    if (cache[path]) return cache[path];
    const im = new Image(); im._src = (path.startsWith('assets/') ? '' : DIR) + path; im.k = 1; images.push(im);
    return (cache[path] = im);
  }
  const done = (im) => im.complete && im.naturalWidth > 0 && !!im.src;
  function load(ids) {
    // (sin ids, todas menos las perezosas: las de las arenas de las grietas por tipo, que se piden al abrirse su portal)
    const list = ids ? ids.flatMap((id) => bySc[id] || []) : images.filter((im) => !im.perezosa);
    for (const im of list) if (!im.src) im.src = im._src;
    return Promise.all(list.map((im) => (done(im) || (im.src && im.complete) ? null : new Promise((res) => { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); }))));
  }
  const loaded = () => images.every((im) => im.perezosa || done(im));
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

  // ---- El bioma de un mapa con el diseño de antes (desde el 12-12-2026, solo la Arena Final: ver MAPS) ----
  // El borde de una arena cerrada (world.bound) en el lienzo g de un sector que empieza en (x0, y0): fuera, oscuro; en su
  // borde, una línea. La cuadrada (las grietas y la Arena Final), el cuadrado de lado 2 × bound; la redonda (world.round:
  // la etapa 3 de la búsqueda de las bolas de dragón, 13-12-2026), el círculo de radio bound, con un filo rojo por dentro
  function arenaEdge(g, world, x0, y0) {
    const o = world.origin, b = world.bound;
    g.fillStyle = 'rgba(8,4,16,0.74)';
    if (world.round) {
      const X = o.x - x0, Y = o.y - y0;
      g.beginPath(); g.rect(0, 0, CP, CP); g.arc(X, Y, b, 0, Math.PI * 2); g.fill('evenodd');
      g.strokeStyle = 'rgba(0,0,0,0.65)'; g.lineWidth = 4; g.beginPath(); g.arc(X, Y, b + 2, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = 'rgba(255,70,90,0.55)'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, b - 1, 0, Math.PI * 2); g.stroke();
      return;
    }
    const ax = o.x - b - x0, ay = o.y - b - y0, bx = o.x + b - x0, by = o.y + b - y0;
    g.beginPath(); g.rect(0, 0, CP, CP); g.rect(ax, ay, bx - ax, by - ay); g.fill('evenodd');
    g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 3; g.strokeRect(ax - 1.5, ay - 1.5, bx - ax + 3, by - ay + 3);
  }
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
    if (M.rocks) prop('roca', 'roca', { box: [[-13, -9, 13, 2]], sw: 30, brk: true, golpes: 2, gw: 31, gh: 24 }, (im) => Math.round(im.width / 2), (im) => im.height - 3);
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
      if (world.bound && (world.round ? Math.hypot(x - o.x, y - o.y) : Math.max(Math.abs(x - o.x), Math.abs(y - o.y))) > world.bound - 30) return false;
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
      if (world.bound) arenaEdge(g, world, x0, y0); // (la arena: fuera de ella, oscuro; en su borde, una línea)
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
  //     borde ondulado y punteado (ver KONOHA.tierra; esa tarde, en color arena de playa, y después, sin arena: manchas
  //     de la misma hierba en tonos más oscuros). Sus texturas, de 256 x 256 (un sector), se repiten sin juntas
  //     (tierra.png ya no se carga).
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
  // Desde el 12-12-2026, también todos los demás mapas (menos la Arena Final): los mismos dibujos con los colores de cada
  // uno (su carpeta, M.dir; sus colores, PALETAS). Todo lo de KONOHA vale para todos.
  // KONOHA_ATLAS (lo escribe tools/pack-konoha.py): por dibujo, t: sus baldosas [ancho, alto]; p: sus partes, cada una
  // con r: su recorte del atlas [x, y, ancho, alto]; o: dónde empieza dentro del dibujo (px desde su izquierda); a: sus
  // pies dentro de la parte [x, y] (por ellos se ordena con los personajes); b: su caja de colisión respecto a los pies
  // (0, ninguna). Las paredes en forma de L, T o cruz van en varias partes (una por cada brazo con su propio borde de
  // abajo) para que un personaje delante de un brazo y detrás de otro se vea bien.
  // <atlas-konoha>
  const KONOHA_ATLAS = {"arbol":{"t":[3,4],"p":[{"r":[0,0,96,128],"o":0,"a":[42,126],"b":[-7,-6,7,2]}]},"arbol-2":{"t":[3,4],"p":[{"r":[98,0,96,128],"o":0,"a":[54,126],"b":[-7,-6,7,2]}]},"arbusto-1":{"t":[1,1],"p":[{"r":[132,230,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-2":{"t":[1,1],"p":[{"r":[166,230,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-3":{"t":[1,1],"p":[{"r":[200,230,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-4":{"t":[1,1],"p":[{"r":[234,230,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-5":{"t":[1,1],"p":[{"r":[268,230,32,32],"o":0,"a":[16,30],"b":0}]},"arbusto-6":{"t":[1,1],"p":[{"r":[302,230,32,32],"o":0,"a":[16,30],"b":0}]},"hierba-alta":{"t":[1,1],"p":[{"r":[336,230,32,32],"o":0,"a":[16,30],"b":0}]},"hierba-campo":{"t":[2,1],"p":[{"r":[362,130,74,34],"o":0,"a":[37,32],"b":0}]},"hierba-campo-2":{"t":[2,1],"p":[{"r":[438,130,74,34],"o":0,"a":[37,32],"b":0}]},"hierba-pequena":{"t":[1,1],"p":[{"r":[370,230,32,32],"o":0,"a":[16,30],"b":0}]},"mancha-1":{"t":[3,2],"p":[{"r":[328,0,96,64],"o":0,"a":[48,62],"b":0}]},"mancha-2":{"t":[2,2],"p":[{"r":[98,130,64,64],"o":0,"a":[32,62],"b":0}]},"mancha-3":{"t":[2,2],"p":[{"r":[164,130,64,64],"o":0,"a":[32,62],"b":0}]},"mancha-4":{"t":[3,1],"p":[{"r":[190,196,96,32],"o":0,"a":[48,30],"b":0}]},"mancha-5":{"t":[1,1],"p":[{"r":[404,230,32,32],"o":0,"a":[16,30],"b":0}]},"mancha-6":{"t":[2,1],"p":[{"r":[288,196,64,32],"o":0,"a":[32,30],"b":0}]},"mancha-7":{"t":[3,2],"p":[{"r":[0,130,96,64],"o":0,"a":[48,62],"b":0}]},"mancha-8":{"t":[1,1],"p":[{"r":[438,230,32,32],"o":0,"a":[16,30],"b":0}]},"matojo-1":{"t":[1,1],"p":[{"r":[472,230,32,32],"o":0,"a":[16,18],"b":0}]},"matojo-2":{"t":[1,1],"p":[{"r":[0,264,32,32],"o":0,"a":[16,19],"b":0}]},"matojo-3":{"t":[1,1],"p":[{"r":[34,264,32,32],"o":0,"a":[16,17],"b":0}]},"matojo-4":{"t":[1,1],"p":[{"r":[68,264,32,32],"o":0,"a":[16,17],"b":0}]},"matojo-5":{"t":[1,1],"p":[{"r":[102,264,32,32],"o":0,"a":[16,18],"b":0}]},"matojo-6":{"t":[1,1],"p":[{"r":[136,264,32,32],"o":0,"a":[16,17],"b":0}]},"matojo-7":{"t":[1,1],"p":[{"r":[170,264,32,32],"o":0,"a":[16,18],"b":0}]},"muro-cara":{"t":[5,1],"p":[{"r":[0,196,188,32],"o":0,"a":[94,30],"b":0}]},"piedra-1":{"t":[1,1],"p":[{"r":[204,264,32,32],"o":0,"a":[16,16],"b":0}]},"piedra-2":{"t":[1,1],"p":[{"r":[238,264,32,32],"o":0,"a":[16,17],"b":0}]},"piedra-3":{"t":[1,1],"p":[{"r":[272,264,32,32],"o":0,"a":[16,15],"b":0}]},"piedra-4":{"t":[1,1],"p":[{"r":[306,264,32,32],"o":0,"a":[16,16],"b":0}]},"piedra-5":{"t":[1,1],"p":[{"r":[340,264,32,32],"o":0,"a":[16,15],"b":0}]},"pino":{"t":[2,3],"p":[{"r":[196,0,64,96],"o":0,"a":[30,94],"b":[-5,-6,5,2]}]},"pino-2":{"t":[2,3],"p":[{"r":[262,0,64,96],"o":0,"a":[32,94],"b":[-5,-6,5,2]}]},"roca-grande":{"t":[2,2],"p":[{"r":[230,130,64,64],"o":0,"a":[32,62],"b":[-29,-27,28,1]}]},"roca-mediana":{"t":[1,1],"p":[{"r":[374,264,32,32],"o":0,"a":[16,30],"b":[-13,-11,12,1]}]},"roca-musgo":{"t":[2,2],"p":[{"r":[296,130,64,64],"o":0,"a":[32,62],"b":[-29,-26,28,1]}]},"seta-1":{"t":[1,1],"p":[{"r":[408,264,32,32],"o":0,"a":[16,30],"b":0}]},"seta-2":{"t":[1,1],"p":[{"r":[442,264,32,32],"o":0,"a":[16,30],"b":0}]},"seta-3":{"t":[1,1],"p":[{"r":[476,264,32,32],"o":0,"a":[16,30],"b":0}]},"seta-4":{"t":[1,1],"p":[{"r":[0,298,32,32],"o":0,"a":[16,30],"b":0}]},"seta-5":{"t":[1,1],"p":[{"r":[34,298,32,32],"o":0,"a":[16,30],"b":0}]},"seta-6":{"t":[1,1],"p":[{"r":[68,298,32,32],"o":0,"a":[16,30],"b":0}]},"tronco-1":{"t":[2,1],"p":[{"r":[354,196,64,32],"o":0,"a":[32,30],"b":[-29,-12,28,1]}]},"tronco-2":{"t":[2,1],"p":[{"r":[420,196,64,32],"o":0,"a":[32,30],"b":[-23,-13,21,1]}]},"tronco-3":{"t":[2,1],"p":[{"r":[0,230,64,32],"o":0,"a":[32,30],"b":[-25,-13,23,1]}]},"tronco-4":{"t":[2,1],"p":[{"r":[66,230,64,32],"o":0,"a":[32,30],"b":[-26,-13,26,1]}]}};
  // </atlas-konoha>
  // Los colores que pinta el juego de cada mapa con el diseño de Konoha (los escribe tools/colorear-mapas.py, con los de
  // su mapa de antes): bg, el fondo mientras cargan sus imágenes; tinte y borde, los de la cima de sus muros (ver
  // KONOHA.muro); contorno, el de sus muros; tonos (si los tiene), los de las manchas de su suelo, en vez de los de
  // KONOHA.tierra.tonos. (Konoha, sin entrada: los de KONOHA.muro)
  // <paletas-mapas>
  const PALETAS = {"marineford":{"bg":"#a2adb8","tinte":"rgba(205,228,230,0.42)","borde":"rgba(243,254,255,0.55)","contorno":"#161e2c"},"namek":{"bg":"#2ea084","tinte":"rgba(78,215,128,0.42)","borde":"rgba(174,242,198,0.55)","contorno":"#0f160a"},"shibuya":{"bg":"#74767b","tinte":"rgba(178,185,189,0.42)","borde":"rgba(208,211,213,0.55)","contorno":"#10160c"},"palacio":{"bg":"#281f30","tinte":"rgba(84,80,118,0.42)","borde":"rgba(116,114,133,0.55)","contorno":"#060507"},"continente":{"bg":"#1a412b","tinte":"rgba(63,137,66,0.42)","borde":"rgba(118,155,119,0.55)","contorno":"#11170c"},"grieta":{"bg":"#5c181e","tinte":"rgba(206,62,58,0.42)","borde":"rgba(244,150,136,0.55)","contorno":"#1a0408"},"grieta-fuego":{"bg":"#4c2a22","tinte":"rgba(230,110,50,0.42)","borde":"rgba(255,190,120,0.55)","contorno":"#140604"},"grieta-electrico":{"bg":"#32364c","tinte":"rgba(234,200,60,0.42)","borde":"rgba(255,240,150,0.55)","contorno":"#080a16"},"grieta-agua":{"bg":"#88b4c7","tinte":"rgba(150,220,245,0.42)","borde":"rgba(225,248,255,0.55)","contorno":"#0a1e32"},"grieta-tierra":{"bg":"#a87d54","tinte":"rgba(220,160,90,0.42)","borde":"rgba(250,215,160,0.55)","contorno":"#281408"},"grieta-oscuro":{"bg":"#1d162b","tinte":"rgba(110,60,170,0.42)","borde":"rgba(170,130,230,0.55)","contorno":"#06020c"},"grieta-fantasmal":{"bg":"#4b3d52","tinte":"rgba(180,130,230,0.42)","borde":"rgba(225,200,255,0.55)","contorno":"#0e0814"},"grieta-natural":{"bg":"#174c20","tinte":"rgba(110,210,100,0.42)","borde":"rgba(200,250,170,0.55)","contorno":"#061408"},"grieta-luz":{"bg":"#e0d1a9","tinte":"rgba(255,230,140,0.42)","borde":"rgba(255,250,220,0.55)","contorno":"#3c2d14"},"grieta-fisico":{"bg":"#81868c","tinte":"rgba(190,195,205,0.42)","borde":"rgba(235,238,242,0.55)","contorno":"#14161a"},"grieta-viento":{"bg":"#498573","tinte":"rgba(110,220,200,0.42)","borde":"rgba(200,250,240,0.55)","contorno":"#061816"},"grieta-psiquico":{"bg":"#4c223b","tinte":"rgba(230,110,180,0.42)","borde":"rgba(255,190,230,0.55)","contorno":"#180412"}};
  // </paletas-mapas>
  const KT = 32, KN = CP / KT; // la baldosa (px) y cuántas hay por lado de sector
  const KC = 4, KCN = CP / KC; // casillas del suelo (px; por lado de sector): dónde hay tierra, para colocar los elementos
  const KG = 8, KGN = CP / KG + 1; // la rejilla del ruido de la tierra (px), con sus puntos por lado de sector (ver ground)
  const KONOHA = {
    // el suelo (12-12-2026, el usuario: «cambia la superficie del juego para que sea como esta [su Hierba lisa] y que
    // contraste con esta otra [su Tierra con matojos]; prioriza la simpleza y la calidad», como el suelo nevado de otro
    // juego, con sus manchas grandes): Hierba lisa en todo y manchas grandes de Tierra donde el ruido del suelo (de lado
    // scale px, con algo de detalle) pasa de th. Su borde (12-12-2026, Sergio: «haz que la transición entre arena y
    // césped sea más orgánica y difuminada»; antes, punteado píxel a píxel): ondulado (ondas: cuánto mueve el umbral un
    // ruido suave de grumos de 8 a 32 px, ver ONDA) y con un paso de la arena a la hierba (entre th − difu y
    // th + difu; ver tierraEnSector) que, desde esa misma tarde («el suelo hazlo pixel art», con la captura de otro
    // juego), no se difumina: va punteado, píxel a píxel (ver DIT). th, de 0.6 a 0.635 ese día (Sergio: «amplía un poco el césped, que sea más
    // grande»: menos arena). En la tierra no van árboles ni campos de hierba (sí rocas). (Hasta entonces:
    // hierba con helechos, manchas de hierba oscura y caminos de tierra; y hasta la petición siguiente, unos matojos y
    // piedrecitas sueltos sobre la tierra)
    // (12-12-2026, 17:23 UTC, Sergio: «quita la arena, que sean simplemente diferentes tonos de gradiente del terreno
    // principal», como las manchas más oscuras de la nieve de su captura: ya no hay arena; las manchas son la misma Hierba
    // lisa en tonos más oscuros, uno dentro de otro (tonos: cuánto más adentro empieza cada uno, sobre th, y el color por
    // el que se multiplica la hierba), cada uno con su borde punteado. Lo que se pone en el mapa no cambia: en las manchas
    // (donde antes estaba la arena) siguen sin ir árboles ni campos de hierba). El punteado del borde, en píxeles de px
    // px del juego (2, como los charcos)
    tierra: { scale: 230, th: 0.635, ondas: 0.07, difu: 0.03, tonos: [{ th: 0, mul: '#d6dde6' }, { th: 0.07, mul: '#b8c4d6' }], px: 2 },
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
    // (12-12-2026 por la tarde, Sergio: «cambia todos los árboles por estos», con su árbol en pixel art: los cuatro de
    // antes, grande, con copa irregular, mediano y pequeño, son ahora el suyo, tal cual y en espejo, en 3 x 4 baldosas;
    // rate de 0,05 a 0,065, para que ocupen lo mismo que antes: son menos, pero más grandes)
    veg: { rate: 0.065, lo: 0.15, hi: 1.9, items: [
      { k: 'arbol', w: 1, wd: 1, junto: 0.55 }, { k: 'arbol-2', w: 1, wd: 1, junto: 0.55 },
    ] },
    // los pinos (12-12-2026 por la tarde, Sergio: «añade estos árboles más pequeños por alrededor», con su pino en pixel
    // art, en 2 x 3 baldosas, más pequeño que el árbol grande): alrededor de cada árbol grande del sector, de n[0] a n[1]
    // intentos al azar (caben de media 1,5 por árbol), pegados a él por un lado, por detrás o por delante (aquí la copa
    // del pino puede tapar el pie del árbol: las baldosas de copa, 5 en occ, le valen salvo en su fila de abajo, la de
    // su tronco)
    pino: { k: ['pino', 'pino-2'], n: [2, 4] },
    // rocas: igual (algo más en los bosques que en las llanuras)
    deco: { rate: 0.02, lo: 0.6, hi: 1.4, items: [{ k: 'roca-musgo', w: 1, junto: 0.2 }] },
    // pequeñas manchas de tierra: probabilidad por baldosa libre de hierba (0: ya no salen)
    mancha: { p: 0, n: 8 },
    // los campos de hierba alta (como en la captura del usuario: matas en la rejilla, en campos grandes de borde
    // irregular alrededor de los árboles): en cada baldosa libre de hierba (también bajo la copa de un árbol, no en su
    // tronco) donde lo que hay de bosque (ver forest), más un azar por baldosa de hasta ±azar/2, pasa de th, una mata
    // (la segunda del usuario, desde el 12-12-2026 por la tarde: ver hierba_campo en tools/pack-konoha.py), unas veces
    // volteada; desde que Sergio pidió «haz que la hierba sea más grande» (matas al doble, de 74 x 34 px), en una baldosa
    // sí y otra no, al tresbolillo (las de tx + ty par). Se atraviesan, tapan a quien pasa por detrás, se mecen un poco con la brisa (sway en drawProp,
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
    // Su dibujo (12-12-2026 por la tarde, Sergio, con una captura de un estanque de otro juego: «cuando te he pedido
    // que difumines el agua es que la hagas igual que este estilo»; antes, el líquido con textura y una orilla oscura
    // escalonada, y durante un rato, un borde ondulado y difuminado): pixel art de colores planos por baldosas, con el
    // contorno escalonado de sus baldosas, en píxeles de px px del juego (2: como los de los árboles y la captura); por
    // dentro, desde el borde: 1 píxel de reborde claro (col[0]), hasta orilla píxeles de orilla (col[1]) y, en prof
    // píxeles, un punteado de píxeles sueltos y grumos que pasa de la orilla al medio (col[2]) y a lo hondo (col[3]),
    // donde aún quedan píxeles sueltos del medio (menos cuanto más hondo: de 0 a 2); y unas rayitas claras sueltas
    // (col[4]). Y se mueven (anim, «muy suave, con manchitas blancas
    // que se vayan moviendo, desapareciendo y apareciendo»): sus brillos (uno cada brillos.cada baldosas de dentro),
    // rayitas claras y manchitas blancas que aparecen, se corren unos px y se desvanecen en periodo s
    charco: { p: [0.7, 0.15], w: [6, 11], h: [4, 9], min: [3, 3], tipos: [['water', 2], ['lava', 1], ['elec', 1]],
      grande: { p: 0.3, w: [13, 20], h: [8, 13], min: [8, 6] },
      px: 2, orilla: 3, prof: 8, hondo: 1.75, rayas: 0.45,
      col: {
        water: ['#c4dcec', '#6496c8', '#3e76b2', '#2c5c96', '#8cb8e0'],
        lava: ['#ffd87a', '#ff9634', '#e2581e', '#a82a18', '#ffc860'],
        elec: ['#dce8ff', '#8678f6', '#5c46d6', '#3a2496', '#96e6ff'],
      },
      brillos: { cada: 1.5, periodo: [2.4, 4.2], blanco: '#ffffff' } },
    // muros (a petición del usuario, 12-12-2026: «de este estilo», los bloques elevados de la versión anterior con la
    // cima de hierba y la cara de piedra de sus Paredes; luego, «más largos en el mapa, con diferentes formas»):
    // probabilidades, tamaño de su recuadro (como los de los charcos) y sus formas, con su peso (ver formaGrande). Su
    // dibujo: tinte de la cima, borde de luz por dentro de la cima (color y ancho, px), grosor del contorno y su color
    // (ver drawMuro; en los demás mapas, el tinte, el borde y el color del contorno son los suyos: ver PALETAS)
    muro: { p: [0.75, 0.3], w: [9, 16], h: [4, 8], min: [5, 3], tinte: 'rgba(214,226,96,0.42)', borde: 'rgba(250,255,190,0.55)', lbor: 4, contorno: 3, color: '#121a0c', formas: [
      ['meseta', 4], ['cordillera', 3], ['escalera', 2], ['ele', 1], ['herradura', 1], ['cruz', 1],
    ] },
    // la arena de las grietas (17-12-2026, Sergio: «cambia la configuración de la grieta para que aparezcan
    // aleatoriamente los árboles, piedras y demás objetos»; ver arenaPlan): lo que se reparte al azar por ella, cada
    // grieta de una manera. tapan: de n[0] a n[1] de los que tapan (con su peso), con hueco baldosas libres entre ellos;
    // adorno: los que no tapan (arbustos y setas, que se rompen); campo: matas de hierba de campo (de matas[0] a
    // matas[1] cada una). Nada a menos de centro px del centro (donde sale el jefe y adonde vuelve en sus cambios de fase)
    // ni de tu.r px de donde apareces (tu.x, tu.y desde el centro). Los números, de Claude
    arena: {
      centro: 72, tu: { x: 0, y: 110, r: 44 },
      tapan: { n: [6, 9], hueco: 1, items: [['arbol', 3], ['arbol-2', 3], ['pino', 2], ['pino-2', 2], ['roca-musgo', 3], ['roca-grande', 2], ['tronco-1', 1], ['tronco-2', 1], ['tronco-3', 1], ['tronco-4', 1]] },
      adorno: { n: [5, 9], items: [['arbusto-1', 1], ['arbusto-2', 1], ['arbusto-3', 1], ['arbusto-4', 1], ['arbusto-5', 1], ['arbusto-6', 1], ['seta-1', 1], ['seta-2', 1], ['seta-3', 1], ['seta-4', 1], ['seta-5', 1], ['seta-6', 1]] },
      campo: { n: [2, 4], matas: [2, 5] },
    },
    // qué es cada dibujo: si se rompe (brk), si va plano bajo los personajes (flat), su sombra (sw: ancho; 0, ninguna).
    // La hierba de campo (12-12-2026, Sergio: «añade animación a la hierba para que parezca que se mueve con la brisa,
    // pero muy poquito; también la hierba se podrá romper con los ataques y soltará ramens de vez en cuando»): se mece
    // (sway: px que se mueven sus puntas; swayP, si un dibujo tuviera varias matas una encima de otra: cada cuántos px
    // de alto, desde abajo, empieza otra; ver drawProp en js/world.js), se rompe (brk) sin gastar lo que atraviesa un proyectil (blanda), con su zona
    // de golpe (radio hr, más que lo que da su ancho) y lo que suelta (drop: probabilidad y objetos con su peso, en vez
    // de PROP_BREAK de js/game.js: un ramen de cada 20), y al romperse sale con un anillo verde (anillo).
    // Las rocas (18-12-2026, Sergio: «las rocas se podrán romper con dos golpes»): golpes, los que aguantan antes de
    // romperse (js/game.js → breakProp). Las grandes (sin brk) siguen parando los ataques hasta que se rompen (solidAt en
    // js/world.js) y en la grieta no se rompen: son la cobertura de los especiales del jefe (gjTapan)
    def: {
      arbol: { sw: 46 }, pino: { sw: 28 },
      'roca-musgo': { sw: 56, golpes: 2, hr: 20 },
      'hierba-campo': { brk: true, blanda: true, sway: 2, hr: 24, drop: { chance: 0.05, drops: [['ramen', 1]] }, anillo: '#b6e05a' },
      arbusto: { sw: 24, brk: true }, 'hierba-alta': { sw: 20, brk: true }, 'hierba-pequena': { flat: true, brk: true },
      seta: { sw: 18, brk: true }, 'roca-mediana': { sw: 26, brk: true, golpes: 2 }, 'roca-grande': { sw: 56, golpes: 2, hr: 20 }, tronco: { sw: 52 },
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

  // Los eventos de temporada (19-12-2026; ver js/eventos.js): durante uno que cambie los mapas (la Navidad,
  // js/eventos/navidad.js), EV.mapa(id) dice lo que cambia de cada mapa (null: nada): la carpeta de sus dibujos (dir), sus
  // colores (pal, encima de los de PALETAS), el agua de sus charcos (agua) y si nieva (nieve); EV.atlas y EV.def, sus
  // dibujos nuevos (como KONOHA_ATLAS y KONOHA.def); EV.cambia(k, h), qué se dibuja en lugar de un dibujo del mapa. Sin
  // evento (EV null), los mapas de siempre: nada de esto se usa
  const EV = SS.Evento && SS.Evento.mapa ? SS.Evento : null;
  if (EV) { Object.assign(KONOHA_ATLAS, EV.atlas || {}); Object.assign(KONOHA.def, EV.def || {}); }

  function sceneKonoha(id, M) {
    const list = (bySc[id] = []);
    const use = (path) => { const im = img(path); if (!list.includes(im)) list.push(im); return im; };
    // (durante un evento de temporada, este mapa como lo cambia el evento, si lo cambia: ver EV)
    const EVM = EV ? EV.mapa(id) : null, dir = EVM ? EVM.dir : M.dir + '/';
    const tex = { hierba: use(dir + 'hierba.png') };
    const atlas = use(dir + 'elementos.png');
    // (M.perezosa: sus dibujos no se descargan al arrancar con los demás, sino cuando hacen falta: load([id]))
    if (M.perezosa) tex.hierba.perezosa = atlas.perezosa = true;
    // sus colores (ver PALETAS)
    const PAL = Object.assign({ bg: M.bg, tinte: KONOHA.muro.tinte, borde: KONOHA.muro.borde, contorno: KONOHA.muro.color }, PALETAS[id] || {}, EVM ? EVM.pal : {});
    // (los colores de sus charcos: los de KONOHA.charco.col, con el agua del evento si la cambia)
    const COL = EVM && EVM.agua ? Object.assign({}, KONOHA.charco.col, { water: EVM.agua }) : KONOHA.charco.col;
    const cura = M.heal ? use('elementos/curacion.png') : null;
    // (en las arenas cerradas, world.bound: si la baldosa tx, ty del mundo queda fuera de su cuadrado o a menos de una
    // baldosa de su borde; ahí no va nada, como antes en las arenas)
    const fuera = (world, tx, ty) => {
      if (!world.bound) return false;
      const o = world.origin, b = world.bound - KT;
      if (world.round) { const dx = Math.max(Math.abs(tx * KT - o.x), Math.abs((tx + 1) * KT - o.x)), dy = Math.max(Math.abs(ty * KT - o.y), Math.abs((ty + 1) * KT - o.y)); return Math.hypot(dx, dy) > b; }
      return tx * KT < o.x - b || (tx + 1) * KT > o.x + b || ty * KT < o.y - b || (ty + 1) * KT > o.y + b;
    };
    const liq = { [ZN.water]: use('liquidos/agua.png'), [ZN.lava]: use('liquidos/lava.png'), [ZN.elec]: use('liquidos/electricidad.png') };
    // los dibujos de cada parte: lienzos que se rellenan con el atlas en cuanto llega (hasta entonces, vacíos)
    const kinds = {}, partCv = [];
    for (const k in KONOHA_ATLAS) {
      if (/^(muro|matojo|piedra)-/.test(k)) continue; // (las texturas de los muros, ver pats; los matojos y piedrecitas de la tierra ya no salen)
      if (!EVM && EV && EV.atlas[k]) continue; // (los dibujos de un evento, solo en los mapas que cambia)
      const A = KONOHA_ATLAS[k], D = KONOHA.def[kGroup(k)] || {};
      kinds[k] = A.p.map((P, i) => {
        const t = id + '_' + k + (A.p.length > 1 ? '.' + i : ''), cv = canvas(P.r[2], P.r[3]);
        cv.ax = P.a[0]; cv.ay = P.a[1]; cv.k = 1; cv.r = P.r; partCv.push(cv);
        // (gw / gh: su tamaño en px del juego, para el radio con el que se golpea y el humo al romperse)
        SS.PROPS[t] = { spr: () => cv, box: P.b ? [P.b] : null, sw: D.sw || 0, noShadow: !D.sw, flat: !!D.flat, brk: !!D.brk, golpes: D.golpes || 0, gw: Math.min(P.r[2], 30), gh: Math.min(P.r[3], 28),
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
      cg.drawImage(h, 0, 0); cg.fillStyle = PAL.tinte; cg.fillRect(0, 0, cima.width, cima.height);
      pats = { cima: g.createPattern(cima, 'repeat'), cara: g.createPattern(cut('muro-cara'), 'repeat') };
      for (const t in liq) pats[t] = g.createPattern(liq[t], 'repeat');
      return pats;
    };
    // ---- el suelo de un sector: F, el ruido de la tierra en los puntos de su rejilla de KG px (de su esquina de arriba a
    // la izquierda a la de abajo a la derecha, incluidas), y G, por casillas de KC px, 0 hierba o 2 tierra: donde ya se
    // ve algo de la mancha (antes, la arena; con sus ondas, desde un poco antes de la mitad de su borde punteado: ver tierraEnSector), para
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
    // el punteado del pixel art (12-12-2026 por la tarde, Sergio: «el suelo hazlo pixel art», con la captura de otro
    // juego, donde las manchas del suelo y los charcos pasan de un color a otro con píxeles sueltos y grumos, sin
    // difuminar): por píxel, de 0 a 1, ruido al azar con grumos de unos 2 px, en una tabla de DN x DN que se repite
    const DIT = (() => {
      const r = SS.PX.rng(9127 + 7), c = 2, n = DN / c, gr = new Float32Array(n * n), t = new Float32Array(DN * DN);
      for (let k = 0; k < n * n; k++) gr[k] = r();
      for (let y = 0; y < DN; y++) for (let x = 0; x < DN; x++) t[y * DN + x] = 0.6 * r() + 0.4 * gr[((y / c) | 0) * n + ((x / c) | 0)];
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
      if (!world.bound && M.heal && h(0) < M.heal) {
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
        if (Math.max(Math.abs(x - o.x), Math.abs(y - o.y)) < CLEAR + KT * 2 || fuera(world, tx0 + i, ty0 + j)) occ[j * N + i] = 1;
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
      for (const p of M.charcosP || CH.p) if (r() < p) {
        const t = ZN[pick(M.charcos || CH.tipos)], big = r() < (M.lagos != null ? M.lagos : CH.grande.p);
        todo.push(() => put(big ? CH.grande : CH, (w, h) => ({ cat: 'charco', t, grande: big, b: formaCharco(r, w, h) })));
      }
      for (let k = todo.length - 1; k > 0; k--) { const u = Math.floor(r() * (k + 1)); [todo[k], todo[u]] = [todo[u], todo[k]]; }
      for (const f of todo) f();
      rc.set(key, out);
      if (rc.size > 80) rc.delete(rc.keys().next().value);
      return out;
    }

    // ---- la arena de una grieta (world.arena: ver Game.enterRift en js/game.js) ----
    // (17-12-2026, Sergio: «cambia la configuración de la grieta para que aparezcan aleatoriamente los árboles, piedras y
    // demás objetos».) Antes salía de los bosques y llanuras del mapa, que en su cuadrado dejaban uno o dos árboles y una
    // roca, y los mismos en todas las grietas de la partida (su semilla era siempre la misma). Ahora, cada grieta reparte
    // al azar (con su semilla, otra en cada una) por toda su arena lo de KONOHA.arena: los que tapan (árboles, pinos,
    // rocas y troncos: de los especiales y, en la grieta, de todos los ataques), los de adorno y unas matas de hierba de
    // campo. Lo de todas sus baldosas: [{ k, tx, ty, cat }], como lo de place (que reparte por sectores)
    function arenaPlan(world) {
      if (world._arena) return world._arena;
      const A = KONOHA.arena, o = world.origin, b = world.bound, out = [];
      const r = SS.PX.rng((hash2(7, 11, world.seed + 901) * 4294967296) >>> 0), ri = (v) => v[0] + Math.floor(r() * (v[1] - v[0] + 1));
      const pick = (L) => { let tot = 0; for (const [, w] of L) tot += w; let v = r() * tot; for (const [k, w] of L) if ((v -= w) <= 0) return k; return L[0][0]; };
      // sus baldosas: de i0, j0 a i0 + N, j0 + N. 1 = no va nada (fuera, el centro, donde apareces, los charcos y muros
      // grandes); 2 = un objeto que tapa (y alrededor, su hueco: 3); 4 = otro objeto
      const i0 = Math.floor((o.x - b) / KT), j0 = Math.floor((o.y - b) / KT), N = Math.ceil((2 * b) / KT) + 1, occ = new Uint8Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const tx = i0 + i, ty = j0 + j, x = tx * KT + KT / 2, y = ty * KT + KT / 2;
        if (fuera(world, tx, ty) || Math.max(Math.abs(x - o.x), Math.abs(y - o.y)) < A.centro + KT / 2 || Math.hypot(x - o.x - A.tu.x, y - o.y - A.tu.y) < A.tu.r + KT / 2) occ[j * N + i] = 1;
      }
      const R = KONOHA.grande.reg * KN;
      for (let ry = Math.floor(j0 / R); ry <= Math.floor((j0 + N) / R); ry++) for (let rx = Math.floor(i0 / R); rx <= Math.floor((i0 + N) / R); rx++) {
        for (const q of grandes(world, rx, ry)) for (const [x, y] of q.b) for (let d = -1; d <= 1; d++) for (let c = -1; c <= 1; c++) { const i = x + c - i0, j = y + d - j0; if (i >= 0 && j >= 0 && i < N && j < N) occ[j * N + i] = 1; }
      }
      const cabe = (k, i, j, libre) => {
        const [w, h] = KONOHA_ATLAS[k].t;
        if (i < 0 || j < 0 || i + w > N || j + h > N) return false;
        for (let d = 0; d < h; d++) for (let c = 0; c < w; c++) if (!libre(occ[(j + d) * N + i + c])) return false;
        return true;
      };
      const pon = (k, i, j, cat, v, hueco) => {
        const [w, h] = KONOHA_ATLAS[k].t;
        for (let d = -hueco; d < h + hueco; d++) for (let c = -hueco; c < w + hueco; c++) {
          const ii = i + c, jj = j + d; if (ii < 0 || jj < 0 || ii >= N || jj >= N) continue;
          const t = jj * N + ii, dentro = c >= 0 && d >= 0 && c < w && d < h;
          if (dentro) occ[t] = v; else if (!occ[t]) occ[t] = 3;
        }
        out.push({ k, tx: i0 + i, ty: j0 + j, cat });
      };
      // los que tapan, separados (ni encima ni en el hueco de otro); luego los de adorno y las matas, donde quede sitio
      const T = KONOHA.arena.tapan;
      for (let n = ri(T.n); n > 0; n--) {
        const k = pick(T.items), [w, h] = KONOHA_ATLAS[k].t;
        for (let tries = 0; tries < 40; tries++) { const i = Math.floor(r() * (N - w + 1)), j = Math.floor(r() * (N - h + 1)); if (cabe(k, i, j, (v) => !v)) { pon(k, i, j, 'veg', 2, T.hueco); break; } }
      }
      const AD = A.adorno;
      for (let n = ri(AD.n); n > 0; n--) {
        const k = pick(AD.items), [w, h] = KONOHA_ATLAS[k].t;
        for (let tries = 0; tries < 30; tries++) { const i = Math.floor(r() * (N - w + 1)), j = Math.floor(r() * (N - h + 1)); if (cabe(k, i, j, (v) => !v || v === 3)) { pon(k, i, j, 'deco', 4, 0); break; } }
      }
      const CA = A.campo;
      for (let n = ri(CA.n); n > 0; n--) {
        let i = Math.floor(r() * N), j = Math.floor(r() * N);
        for (let m = ri(CA.matas), tries = 0; m > 0 && tries < 20; tries++) {
          if (i >= 0 && j >= 0 && i < N && j < N && (!occ[j * N + i] || occ[j * N + i] === 3)) { occ[j * N + i] = 4; out.push({ k: r() < 0.5 ? 'hierba-campo' : 'hierba-campo-2', tx: i0 + i, ty: j0 + j, cat: 'campo' }); m--; }
          if (r() < 0.5) i += r() < 0.5 ? -1 : 1; else j += r() < 0.5 ? -1 : 1;
        }
      }
      return (world._arena = out);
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
        if (Math.max(Math.abs(x + KT / 2 - o.x), Math.abs(y + KT / 2 - o.y)) < CLEAR + KT / 2 || fuera(world, tx0 + i, ty0 + j)) occ[j * KN + i] = 1;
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
      // (los árboles y pinos: 2 en su tronco, las baldosas de abajo por las que pasa su caja de colisión; 5 en el resto de
      // su copa, donde aún puede ir hierba de campo)
      const put = (k, i, j, cat) => {
        const [w, h] = KONOHA_ATLAS[k].t, P = KONOHA_ATLAS[k].p[0], arbol = /^(arbol|pino)/.test(k);
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
          const tronco = !arbol || (b === h - 1 && (a + 1) * KT > P.a[0] + P.b[0] && a * KT < P.a[0] + P.b[2]);
          occ[(j + b) * KN + i + a] = tronco ? 2 : 5;
        }
        out.push({ k, tx: tx0 + i, ty: ty0 + j, cat });
      };
      const area = (k) => KONOHA_ATLAS[k].t[0] * KONOHA_ATLAS[k].t[1];
      // los charcos (3 en occ) y muros (2) grandes de su región; alrededor de un charco, su orilla (4: ahí no va nada,
      // ni hierba de campo, que le taparía el borde)
      const R = KONOHA.grande.reg;
      for (const q of grandes(world, Math.floor(cx / R), Math.floor(cy / R))) {
        if (q.x1 + 1 < tx0 || q.x0 - 1 >= tx0 + KN || q.y1 + 1 < ty0 || q.y0 - 1 >= ty0 + KN) continue;
        for (const [x, y] of q.b) {
          if (q.cat === 'charco') for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = x + a - tx0, j = y + b - ty0; if (i >= 0 && j >= 0 && i < KN && j < KN && !occ[j * KN + i]) occ[j * KN + i] = 4; }
          const i = x - tx0, j = y - ty0; if (i >= 0 && j >= 0 && i < KN && j < KN) occ[j * KN + i] = q.cat === 'charco' ? 3 : 2;
        }
        out.push(q);
      }
      // (la arena de una grieta: lo que su plan pone en este sector, en vez de bosques y llanuras; ver arenaPlan)
      if (world.arena) {
        for (const q of arenaPlan(world)) if (q.tx >= tx0 && q.tx < tx0 + KN && q.ty >= ty0 && q.ty < ty0 + KN) out.push(q);
        pc.set(key, out);
        return out;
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
          if (fits(it.k, i, j, it.cat)) { put(it.k, i, j, it.cat); placed.push([i, j, w, h, it.k]); break; }
        }
      }
      // los pinos, alrededor de los árboles grandes: su fila de abajo, de la de encima del árbol a la de debajo; de lado,
      // pegados a él (o tapándole un poco por delante)
      const PI = KONOHA.pino, cabe = (k, i, j) => {
        const [w, h] = KONOHA_ATLAS[k].t;
        if (i < 0 || j < 0 || i + w > KN || j + h > KN) return false;
        for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) {
          const t = (j + b) * KN + i + a;
          if (tierra[t] || (occ[t] && (occ[t] !== 5 || b === h - 1))) return false;
        }
        return true;
      };
      for (const a of placed.filter((q) => q[4] && q[4].startsWith('arbol'))) {
        for (let n = PI.n[0] + Math.floor(r() * (PI.n[1] - PI.n[0] + 1)); n > 0; n--) {
          const k = PI.k[Math.floor(r() * PI.k.length)], [w, h] = KONOHA_ATLAS[k].t;
          for (let tries = 0; tries < 20; tries++) {
            const i = a[0] - w + Math.floor(r() * (a[2] + w + 1)), j = a[1] - h + Math.floor(r() * (a[3] + 2));
            if (cabe(k, i, j)) { put(k, i, j, 'veg'); break; }
          }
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
        if ((tx0 + i + ty0 + j) & 1) continue; // (al tresbolillo)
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
        // (durante un evento, en los mapas que cambia, algunos dibujos son otros, en su mismo sitio: ver EV)
        const k = EVM && EV.cambia ? EV.cambia(q.k, hash2(q.tx, q.ty, world.seed + 977)) : q.k;
        for (const P of kinds[k] || kinds[q.k]) out.push({ t: P.t, x: q.tx * KT + P.o + P.a[0], y: q.ty * KT + P.a[1] });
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
        // (sus baldosas enteras)
        for (const q of cs) for (const [tx, ty] of q.b) {
          const i0 = (tx - cx * KN) * n, j0 = (ty - cy * KN) * n;
          if (i0 < 0 || j0 < 0 || i0 >= TN || j0 >= TN) continue;
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) zone[(j0 + j) * TN + i0 + i] = q.t;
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
    // un charco (ver KONOHA.charco) en el suelo de un sector (g, en px del mundo; x0, y0: su esquina): píxel a píxel,
    // sus baldosas del sector; de cada píxel, lo que le separa del borde del charco (d: px hasta la baldosa de al lado,
    // o de la esquina, que ya no es charco; así los rincones quedan en ángulo recto, como en la captura) da su color
    const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const poolCv = canvas(CP, CP), NB8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
    const poolTipo = (q) => (q.t === ZN.lava ? 'lava' : q.t === ZN.elec ? 'elec' : 'water');
    const drawPool = (g, q, P, x0, y0) => {
      const C = KONOHA.charco, col = COL[poolTipo(q)].map(hexRGB), tx0 = x0 / KT, ty0 = y0 / KT, S = C.px, n = KT / S;
      const mine = q.b.filter(([tx, ty]) => tx >= tx0 && ty >= ty0 && tx < tx0 + KN && ty < ty0 + KN);
      if (!mine.length) return;
      const cg = poolCv.getContext('2d'), id = cg.createImageData(CP, CP), d = id.data, has = (x, y) => q.S.has(x + ',' + y);
      // (un píxel del dibujo: S x S px del sector, desde ox, oy)
      const pon = (ox, oy, c) => { for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const o = ((oy + b) * CP + ox + a) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; } };
      for (const [tx, ty] of mine) {
        const miss = NB8.filter(([a, b]) => !has(tx + a, ty + b)), ox = (tx - tx0) * KT, oy = (ty - ty0) * KT;
        for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) {
          let dd = 99;
          for (const [a, b] of miss) { const e = Math.max(a < 0 ? u : a > 0 ? n - 1 - u : 0, b < 0 ? v : b > 0 ? n - 1 - v : 0); if (e < dd) dd = e; }
          const X = (x0 + ox) / S + u, Y = (y0 + oy) / S + v;
          let c;
          if (dd < 1) c = col[0];
          else if (dd < C.orilla) c = col[1];
          else {
            // (de la orilla al medio y a lo hondo: un punteado, con grumos)
            const k = Math.min(1, (dd - C.orilla) / C.prof) * C.hondo + DIT[(Y & (DN - 1)) * DN + (X & (DN - 1))] - 0.5;
            c = col[k < 0.5 ? 1 : k < 1.5 ? 2 : 3];
          }
          pon(ox + u * S, oy + v * S, c);
        }
        // (las rayitas claras: hasta dos por baldosa, de 2 a 4 píxeles, lejos del borde)
        for (let k = 0; k < 2; k++) {
          if (hash2(tx * 3 + k, ty, 4111) > C.rayas) continue;
          const w = 2 + Math.floor(hash2(tx, ty * 5 + k, 4112) * 3), u0 = 3 + Math.floor(hash2(tx + k, ty, 4113) * (n - 6 - w)), v0 = 3 + Math.floor(hash2(tx, ty + k, 4114) * (n - 6));
          let lejos = true;
          for (const [a, b] of NB8) if (!has(tx + a, ty + b) && ((a < 0 && u0 < 5) || (a > 0 && u0 + w > n - 5) || (b < 0 && v0 < 5) || (b > 0 && v0 > n - 5))) lejos = false;
          if (!lejos) continue;
          for (let u = u0; u < u0 + w; u++) pon(ox + u * S, oy + v0 * S, col[4]);
        }
      }
      cg.putImageData(id, 0, 0);
      g.drawImage(poolCv, x0, y0);
    };
    // Lo que se mueve en los charcos, en cada fotograma (desde js/game.js, encima del suelo; ctx en px del juego, la
    // cámara en cx, cy; t: el tiempo de la partida; al: opacidad): sus brillos (ver KONOHA.charco), unos de su color de
    // rayitas y otros blancos, en sus baldosas de dentro (q._in: las que tienen charco alrededor; si no hay, todas)
    const RGP = KONOHA.grande.reg * CP;
    const anim = (world, ctx, cx, cy, vw, vh, t, al = 1) => {
      const C = KONOHA.charco, B = C.brillos, h2 = hash2, ga = ctx.globalAlpha;
      for (let ry = Math.floor((cy - KT) / RGP); ry <= Math.floor((cy + vh + KT) / RGP); ry++) for (let rx = Math.floor((cx - KT) / RGP); rx <= Math.floor((cx + vw + KT) / RGP); rx++) {
        for (const q of grandes(world, rx, ry)) {
          if (q.cat !== 'charco' || (q.x1 + 1) * KT < cx || q.x0 * KT > cx + vw || (q.y1 + 1) * KT < cy || q.y0 * KT > cy + vh) continue;
          if (!q._in) { q._in = q.b.filter(([x, y]) => NB8.every(([a, b]) => q.S.has(x + a + ',' + (y + b)))); if (!q._in.length) q._in = q.b.slice(); }
          const raya = COL[poolTipo(q)][4], nb = Math.max(2, Math.round(q._in.length / B.cada));
          for (let i = 0; i < nb; i++) {
            const T = B.periodo[0] + (B.periodo[1] - B.periodo[0]) * h2(i, 3, q.x0 + q.y0 * 977), u = t / T + h2(i, 7, q.x0 * 31 + q.y0), n = Math.floor(u), ph = u - n;
            const tile = q._in[Math.floor(h2(i, n, q.x0 + 51) * q._in.length)], k = h2(n, i, q.y0 + 77);
            const x = tile[0] * KT + 6 + h2(i, n, 13) * (KT - 18) + (ph - 0.5) * (4 + 4 * k) - cx, y = tile[1] * KT + 7 + h2(n, i, 29) * (KT - 14) - cy;
            if (x < -8 || y < -4 || x > vw + 4 || y > vh + 4) continue;
            // (en la rejilla de los píxeles del charco, px: una de cada dos, blanca, de 1 o 2 píxeles; las otras, una
            // rayita de 2 a 4 píxeles del color de las rayitas del charco)
            const s = Math.sin(Math.PI * ph), S = C.px, X0 = Math.round(x / S) * S, Y0 = Math.round(y / S) * S;
            ctx.globalAlpha = al * 0.9 * s * s;
            if (i & 1) { ctx.fillStyle = B.blanco; ctx.fillRect(X0, Y0, S * (1 + Math.floor(k * 2)), S); }
            else { ctx.fillStyle = raya; ctx.fillRect(X0, Y0, S * (2 + Math.floor(k * 3)), S); }
          }
        }
      }
      ctx.globalAlpha = ga;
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
      g.fillStyle = PAL.borde;
      for (const [x, y] of q.b) {
        if (face(x, y)) continue;
        const X = x * KT, Y = y * KT, L = M.lbor;
        if (!has(x, y - 1)) g.fillRect(X, Y, KT, L);
        if (!has(x - 1, y)) g.fillRect(X, Y, L, KT);
        if (!has(x + 1, y)) g.fillRect(X + KT - L, Y, L, KT);
      }
      g.fillStyle = PAL.contorno;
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
      const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
      for (let j = Math.floor(y0 / h); j * h < y0 + CP; j++) for (let i = Math.floor(x0 / w); i * w < x0 + CP; i++) g.drawImage(im, i * w, j * h);
    };
    // los tonos de las manchas (ver KONOHA.tierra.tonos): la Hierba lisa multiplicada por su color (una vez, al llegar)
    const tonos = [];
    const tono = (k) => {
      if (tonos[k]) return tonos[k];
      const im = tex.hierba, c = canvas(im.naturalWidth, im.naturalHeight), g = c.getContext('2d');
      g.drawImage(im, 0, 0);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = (PAL.tonos && PAL.tonos[k]) || KONOHA.tierra.tonos[k].mul; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0);
      return (tonos[k] = c);
    };
    // las manchas de un sector, tono a tono: su textura donde el ruido de la tierra, más las ondas, pasa del umbral del
    // tono (punteada); píxel a píxel, en un lienzo aparte con esa máscara (si no hay ningún borde en el sector, todo o nada)
    const tierraEnSector = (g, G, x0, y0) => {
      const T = KONOHA.tierra, F = G.F, mg0 = T.ondas / 2 + T.difu;
      let lo = 1, hi = 0;
      for (const v of F) { if (v < lo) lo = v; if (v > hi) hi = v; }
      T.tonos.forEach((t, n) => {
        const th = T.th + t.th, dx = n * 37, dy = n * 59;
        if (hi + mg0 <= th) return;
        const c = canvas(CP, CP), cg = c.getContext('2d');
        cg.imageSmoothingEnabled = false;
        cg.translate(-x0, -y0); drawTex(cg, tono(n), x0, y0); cg.setTransform(1, 0, 0, 1, 0, 0);
        if (lo - mg0 <= th) {
          // (cuánto tono en cada píxel: 0 fuera, 1 dentro, y en medio, de th − difu a th + difu, cada vez más; y con el
          // punteado, DIT (en otro sitio de la tabla para cada tono), el píxel es de un tono o del otro: pixel art)
          const m = canvas(CP, CP), mg = m.getContext('2d'), id = mg.createImageData(CP, CP), d = id.data, k = 1 / (2 * T.difu);
          const S = T.px;
          for (let y = 0; y < CP; y += S) {
            const dr = ((y0 + y) & (DN - 1)) * DN, dr2 = (((y0 + y) / S + dy) & (DN - 1)) * DN;
            for (let x = 0; x < CP; x += S) {
              const a = (enF(F, x + S / 2, y + S / 2) + (ONDA[dr + ((x0 + x) & (DN - 1))] - 0.5) * T.ondas - th + T.difu) * k;
              if (a > DIT[dr2 + (((x0 + x) / S + dx) & (DN - 1))]) for (let b = 0; b < S; b++) for (let c2 = 0; c2 < S; c2++) d[((y + b) * CP + x + c2) * 4 + 3] = 255;
            }
          }
          mg.putImageData(id, 0, 0);
          cg.globalCompositeOperation = 'destination-in';
          cg.drawImage(m, 0, 0);
        }
        g.drawImage(c, 0, 0);
      });
    };
    // el suelo de un sector: la hierba, la tierra, las manchas, los charcos, los muros y las baldosas de curación
    function paint(world, cx, cy) {
      const cv = canvas(CP, CP), g = cv.getContext('2d'), x0 = cx * CP, y0 = cy * CP, P = patterns();
      g.imageSmoothingEnabled = false;
      if (!done(tex.hierba) || !P || !fill()) { g.fillStyle = PAL.bg; g.fillRect(0, 0, CP, CP); cv.temp = true; return cv; } // (aún sin sus imágenes: se repinta)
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
      if (world.bound) arenaEdge(g, world, x0, y0); // (las arenas cerradas, como antes)
      return cv;
    }
    return {
      bound: M.bound || 0, // (la arena de las grietas lo recibe al crearse, ver enterRift en js/game.js)
      bg: PAL.bg,
      dark: !!M.dark, // (el Palacio Negro y la Grieta: el personaje lleva luz, como antes)
      clouds: false,
      nieve: !!(EVM && EVM.nieve), // (durante la Navidad, nieve cayendo: World.drawClouds, js/world.js)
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
