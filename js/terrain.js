/* Anime Survivor — terreno de la partida (desde el 02-12-2026: el mismo terreno generado para todos los escenarios).
   La partida recorre estos escenarios: uno distinto cada 5 minutos (SS.TERRAINS, en js/data/levels.js) y otro para el
   jefe final y las grietas (SS.FINAL_TERRAIN). Cada vez que cambia, el nuevo empieza alrededor del personaje (el origen
   de su mundo, world.origin). Todos se generan igual, en sectores de 256 px a medida que se explora (siempre igual para
   la misma semilla); de un escenario a otro solo cambian los colores de su suelo (SUELOS) y sus elementos (los de su
   temática, en pixel art: tools/pack-elementos.ps1 → js/data/elementos.js). Desde el 02-12-2026 (por la tarde), el
   dibujo del suelo es el de sus referencias (assets/terrain/src/suelo/; ver js/suelo.js):
   - Suelo: el césped de la referencia (verde con motas, matas de hierba y florecillas), en todos los escenarios con los
     colores de su temática.
   - Segundo nivel (mesetas, HIGH): islas de terreno alto hechas de bloques cuadrados, de roca con musgo (desde la noche
     del 02-12-2026, como la meseta de una referencia del usuario: contorno oscuro, canto claro, su pared oscura en vetas
     por el lado de abajo y una sombra suave; antes, césped con una franja lima y pared de tierra, en
     _retirado/mesetas-de-hierba/). No se pueden atravesar (ni el personaje ni los enemigos; las técnicas pasan
     por encima). Entre ellas quedan caminos: hay una red de caminos rectos que siempre está libre (uno cada HIGH.road px
     en cada sentido) y zonas más cerradas (donde el ruido de HIGH.dense baja el umbral) por las que cuesta más avanzar.
   - Charcos y lagos (ZONE): agua (frena), lava (quema unos segundos) y electricidad (acelera), rectangulares (o de
     varios rectángulos), con las texturas de sus referencias, un poco hundidos y con su orilla (de tierra y hierba en el
     agua, un cráter de roca volcánica en la lava, de pizarra con brillo en la electricidad) y sus adornos (POOL); lo que
     hacen está
     en js/game.js (ZONES).
   El mundo es cuadrado (desde el 02-12-2026, por la noche): todo tiene los lados rectos, también la arena; solo al
   pintar, las esquinas de las mesetas y de los charcos se redondean un poco.
   - Elementos: obstáculos sólidos y decoración plana (KINDS), nunca en una meseta ni en un charco. Los pequeños y
     medianos (MEDIUM_AREA) se rompen con las técnicas y a veces sueltan un objeto (js/game.js); los grandes, no, y los
     proyectiles los atraviesan. Los proyectiles chocan con las mesetas (js/world.js, solidAt).
   - El del jefe final y las grietas, el Coliseo Final, es una arena cerrada (ARENA): sin mesetas ni charcos.
   El suelo está en pixel art: cada sector se pinta píxel a píxel, 1 px del juego por píxel, y se amplía sin suavizar.
   Lo de antes: el dibujo del suelo generado de la primera versión de estos mapas (dos materiales de 4 tonos, mesetas de
   roca, charcos con ondas, costra y rayos dibujados por código, sus brillos), en
   _retirado/terreno-procedural-antes-de-referencias/; y la forma de la imagen de cada escenario (js/data/terrain.js,
   tools/pack-terrain.ps1), el suelo de losas de Marineford y del Palacio, la ciudad de Shibuya, las grietas, los cráteres
   y el resplandor, en _retirado/terreno-antes-de-mapas-procedurales/. */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX, SU = SS.Suelo, { hash2, vnoise } = PX;
  const { CP, TC } = SS.WorldConst, TN = CP / TC; // (TC: las casillas del terreno de cada sector, ver cells)
  const K = 0.5; // px del juego por px de los dibujos de los elementos (un árbol mide unos 90 px; el personaje, 56)
  // px del dibujo del suelo por px del juego: 1 (desde el 02-12-2026; antes, 2). El pintado de los sectores (paint) da
  // por hecho que es 1
  const R = 1;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const { mod, bay, u32 } = SU;

  // Tipos de elemento. Caja de colisión (la base, respecto a los pies): side = margen a cada lado, en fracción del
  // ancho del dibujo; depth = fondo, en fracción de su alto (el árbol, solo el tronco: trunk y depth en px del juego).
  // grass / dirt: peso con el que sale al generar el terreno en cada uno de los dos tipos de zona del mapa (field: antes,
  // el césped y la tierra del suelo; ya no se ven, pero siguen repartiendo los elementos; en los escenarios que eran de
  // un solo suelo, one en TUNE, siempre los de dirt). big: no se pega a otro grande.
  // sw: ancho de su sombra, en fracción del ancho del dibujo (por defecto, el de su caja). row: se pone en fila: true,
  // de 2 o 3 separados 1,45 veces su ancho (los postes sueltos); o { step, n: [a, b] }: su separación (en anchos) y
  // cuántos (b el 65 % de las veces; si no, a), y entonces la fila entera cuenta como un obstáculo de su ancho.
  // flat: decoración tumbada en el suelo, por debajo de todo, que se pisa (no es un obstáculo). Se generan aparte de los
  // obstáculos: freq = probabilidad de que una celda tenga una de ese tipo, por grass / dirt (de 0 a 1).
  const KINDS = {
    canon: { side: 0.08, depth: 0.32, grass: 0, dirt: 1.0, big: true },
    ancla: { side: 0.25, depth: 0.18, grass: 0, dirt: 0.5, big: true },
    ruina: { side: 0.06, depth: 0.25, grass: 0, dirt: 0.8, big: true }, // muro en ruinas (con el emblema de la Marina)
    casa: { side: 0.06, depth: 0.35, grass: 0.12, dirt: 0.18, big: true }, // casa de cúpulas de Namek (pocas)
    meseta: { side: 0.07, depth: 0.42, grass: 0.7, dirt: 0.4, big: true }, // meseta de roca con césped encima (Namek)
    // (las manchas planas redondeadas de Namek, tierra, hierba y mixta, se quitaron el 02-12-2026 con el mundo cuadrado:
    // en _retirado/manchas-planas-namek/; y la grieta de hielo de Marineford, escarcha, esa misma noche:
    // { flat: true, freq: 0.03, grass: 0, dirt: 1 }, en _retirado/escarcha-marineford/; y después sus pinchos de hielo,
    // hielo: { side: 0.12, depth: 0.3, grass: 0, dirt: 0.7, big: true }, en _retirado/hielo-marineford/)
    arbol: { trunk: 7, depthPx: 6, sw: 0.55, grass: 3, dirt: 0, big: true },
    arbusto: { side: 0.14, depth: 0.22, grass: 5, dirt: 0.3 },
    roca: { side: 0.08, depth: 0.3, grass: 0.6, dirt: 1.2, big: true },
    piedra: { side: 0.12, depth: 0.45, grass: 1, dirt: 2.4 },
    muro: { side: 0.03, depth: 0.32, grass: 0, dirt: 1.2, big: true },
    cajas: { side: 0.06, depth: 0.4, grass: 0, dirt: 1.4, big: true },
    tronco: { side: 0.05, depth: 0.38, grass: 0.5, dirt: 1.2, big: true },
    poste: { side: 0.14, depth: 0.1, grass: 0, dirt: 1.2, big: true, row: true },
    // Shibuya (grass: la acera, su material principal; dirt: el asfalto). Los escombros y cascotes son roca y piedra
    coche: { side: 0.06, depth: 0.42, grass: 0, dirt: 0.9, big: true },               // taxi destrozado
    valla: { side: 0.04, depth: 0.3, grass: 0.4, dirt: 0.7, big: true, row: { step: 0.98, n: [1, 2] } }, // vallas rojas y blancas
    barrera: { side: 0.04, depth: 0.3, grass: 0.2, dirt: 0.8, big: true, row: { step: 0.97, n: [2, 3] } }, // barreras de hormigón
    bolardo: { side: 0.15, depth: 0.12, grass: 0.8, dirt: 0, big: true, row: { step: 2.2, n: [2, 3] } },
    maquinas: { side: 0.04, depth: 0.3, grass: 0.8, dirt: 0, big: true },            // máquinas expendedoras
    farola: { side: 0.25, depth: 0.15, grass: 0.6, dirt: 0.2, big: true },            // farola caída entre cascotes
    guarda: { side: 0.04, depth: 0.35, grass: 0.4, dirt: 0.4, big: true },            // quitamiedos
    cartel: { side: 0.1, depth: 0.15, grass: 0.6, dirt: 0.1, big: true },             // panel publicitario roto
    parada: { side: 0.04, depth: 0.3, grass: 0.4, dirt: 0, big: true },               // parada de autobús
    cono: { side: 0.12, depth: 0.35, grass: 0.3, dirt: 1.2 },
    grieta: { flat: true, freq: 0.04, grass: 0.3, dirt: 1 },                          // grieta de energía morada
    // Palacio de las Sombras. Los muros son muro; la columna rota, ruina; los escombros y las rocas del trébol, roca; los
    // pilares con estandarte, poste (en filas); las columnas caídas, tronco
    puerta: { side: 0.03, depth: 0.28, grass: 0, dirt: 0.15, big: true }, // la puerta del palacio (pocas: mide 250 px)
    arco: { side: 0.04, depth: 0.2, grass: 0, dirt: 0.5, big: true },     // arcos en ruinas
    cristal: { side: 0.14, depth: 0.25, grass: 0, dirt: 0.8, big: true }, // cristales morados (los grandes)
    cristalito: { side: 0.18, depth: 0.35, grass: 0, dirt: 1.0 },         // y los pequeños
    // Continente Oscuro (grass: el musgo; dirt: la tierra roja). Las setas gigantes y la palmera son arbol; las plantas
    // grandes, la rafflesia y las flores, arbusto; las rocas y el termitero, roca; el tronco hueco, tronco
    hueso: { side: 0.06, depth: 0.3, grass: 0.3, dirt: 1.0, big: true },  // cráneo, costillas, espinazo, colmillos, vértebras
    huevos: { side: 0.1, depth: 0.35, grass: 0.5, dirt: 0.7 },
    seta: { side: 0.15, depth: 0.3, grass: 0.8, dirt: 0.4 },              // setas pequeñas que brillan
    // Coliseo Final. La puerta, las estatuas, los braseros y los estandartes van en el borde de la arena y el emblema en su
    // centro (ver ARENA): no se generan (pesos 0). Las cajas y el barril son cajas; las columnas rotas, ruina; la columna
    // caída, tronco
    portico: { side: 0.04, depth: 0.3, grass: 0, dirt: 0, big: true },    // la puerta del coliseo
    estatua: { side: 0.14, depth: 0.25, grass: 0, dirt: 0, big: true },
    brasero: { side: 0.16, depth: 0.3, grass: 0, dirt: 0, big: true },
    estandarte: { side: 0.3, depth: 0.08, grass: 0, dirt: 0, big: true },
    emblema: { flat: true, freq: 0, grass: 0, dirt: 0 },                  // el laurel del centro
    losas: { flat: true, freq: 0.14, grass: 0, dirt: 1 },                 // trozos de enlosado (se pisan)
    guijarro: { flat: true, freq: 0.12, grass: 0, dirt: 1 },              // piedrecitas
  };
  // Generación: un hueco para un obstáculo cada G px; DIRT: umbral del ruido para que haya material secundario. Los
  // elementos no salen a menos de CLEAR px del origen (donde aparece el personaje)
  const G = 64, DIRT = 0.6, CLEAR = 120;
  // celdas vecinas que mira la regla de que dos obstáculos grandes no se peguen (ver cell): la de la izquierda y las tres
  // de arriba; y, si uno de los dos mide más de WIDE px de ancho, también las de 2 y 3 celdas de lado
  const WIDE = 160, NEIGH = [[-1, 0], [-1, -1], [0, -1], [1, -1], [-2, 0], [-3, 0], [-2, -1], [-3, -1], [2, -1], [3, -1]];
  // Cuántos obstáculos se generan: DENSITY multiplica la probabilidad de que una celda tenga uno (la de todos los mapas;
  // un escenario puede llevar la suya en TUNE). Desde el 02-12-2026, la mitad de elementos que antes (medido en 4
  // semillas de 4096 × 4096 px cada una): con las mesetas y los charcos, que también quitan sitio, 0,52 (antes, 0,775); y
  // ese mismo día, por la noche, un 30 % menos (0,35: medido, de 0,70 a 0,71 de los de antes). La decoración plana, igual
  // (FLAT_K: 0,75 y luego 0,52). Los cofres no cuentan aquí (los pone la partida, js/game.js)
  const DENSITY = 0.35, FLAT_K = 0.52;
  // Elementos rompibles (los rompen las técnicas de un golpe, js/game.js; def.brk): los pequeños y, desde la noche del
  // 02-12-2026, también los medianos, los obstáculos de hasta MEDIUM_AREA px² del juego (ancho × alto de su dibujo):
  // arbustos, cajas, piedras y rocas, postes, muros bajos, vallas, barreras, cañones, anclas, cristales, huesos… Los
  // grandes (árboles, casas, ruinas, coches, farolas, puertas…) no se rompen, y los proyectiles los atraviesan (ver
  // solidAt en js/world.js). Antes solo los pequeños, de hasta 800 px²
  const MEDIUM_AREA = 2600;
  // Ajustes de un escenario: density = su propia densidad, en vez de DENSITY; one = era de un solo suelo (el empedrado de
  // Marineford, las losas del Palacio, la arena del Coliseo): sus elementos salen con los pesos de dirt en los dos
  // materiales; kinds = pesos propios de algunos tipos (se mezclan con los de KINDS); flat = cuánta decoración plana (× la de todos); arena = la mitad del lado
  // de una arena cerrada (ver ARENA; 496, la superficie del círculo de 560 px de radio que era hasta el 02-12-2026). Las
  // densidades, también un 30 % menos de elementos desde la noche del 02-12-2026 (antes: 0,58, 0,17, 0,44, 0,5 y 0,49;
  // y el flat del Coliseo, 0,6)
  const TUNE = {
    continente: { kinds: { arbol: { dirt: 0.5 } }, density: 0.4 }, // las setas gigantes y la palmera también salen en la tierra roja
    coliseo: { arena: 496, density: 0.12, one: true, flat: 0.55 }, // pocos obstáculos dentro de la arena, para la batalla final
    marineford: { one: true, density: 0.28 },
    palacio: { one: true, density: 0.33 }, // sus obstáculos grandes (la puerta, los arcos) dejan más hueco alrededor
    shibuya: { density: 0.33, flat: 1.4 },           // sus filas (bolardos, vallas, barreras) son varios objetos
  };
  // Colores del suelo de cada escenario: null, los de la referencia (el Bosque); si no, el color que toma la base del
  // césped (cesped) y el de los bloques de la pared (pared), los de su temática; los demás tonos se mueven con ellos (ver
  // lut en js/suelo.js). Los charcos, en todos los mismos. Todo escenario tiene que estar aquí: es la lista de escenarios
  const SUELOS = {
    bosque: null,
    marineford: { cesped: '#bbadba', pared: '#7d8796' }, // empedrado gris lila y piedra azulada
    namek: { cesped: '#07bd88', pared: '#9a5a32' },      // hierba turquesa y tierra anaranjada
    shibuya: { cesped: '#9a88b0', pared: '#4e4a64' },    // acera lila y asfalto
    palacio: { cesped: '#563d7c', pared: '#3a2a58' },    // morados
    continente: { cesped: '#685d3b', pared: '#764a4c' }, // musgo oscuro y tierra roja
    coliseo: { cesped: '#e78b4e', pared: '#a2502e' },    // arena anaranjada y arcilla
  };
  // Desde el 02-12-2026 (por la noche), el mundo es cuadrado: las mesetas, los charcos, los lagos y la arena tienen los
  // lados rectos (horizontales y verticales). Al pintarlos, sus esquinas se redondean un poco (CORNER: radio, en px, en
  // las mesetas y en los charcos; ver roundCorners); su forma de verdad (la colisión, dónde quema la lava…) sigue en
  // ángulo recto. Lo de antes (formas de ruido de borde curvo, charcos ovalados, caminos ondulados, la arena redonda), en
  // _retirado/terreno-curvo/. Las mesetas, desde que son de roca (la noche del 02-12-2026), en ángulo recto (0).
  const CORNER = { high: 0, pool: 4 };
  // Segundo nivel (mesetas), en bloques de block px (una rejilla fija al mundo, desde (0, 0)): un bloque es meseta donde
  // el ruido (scale y fine: sus escalas, en px) pasa de from en su centro (from baja hasta dense en las zonas más
  // cerradas, las de denseScale px donde su propio ruido es alto); se quitan los bloques sueltos y se rellenan los huecos
  // de un bloque (highBlock). Nunca a menos de clear px del origen (en un cuadrado), ni sobre la red de caminos (rectos:
  // uno cada road px en cada sentido, de roadW px de ancho, contados desde el bloque del origen) ni junto a un lago. Lo
  // que se ve de la meseta (los bloques) es su cara de arriba; es alta: debajo se ve su pared, de H px, y a la derecha su
  // lado, de HX px. Desde que son de roca (la noche del 02-12-2026, como la referencia), sin lado: solo su contorno
  // (antes, 10 y 4; y unas horas, 12 y 12)
  const HIGH = { block: 32, scale: 300, fine: 90, from: 0.7, dense: 0.14, denseScale: 1400, H: 12, HX: 0, clear: 224, road: 576, roadW: 64 };
  // Charcos y lagos de agua, lava y electricidad: rectángulos (o varios juntos: en L, con brazos…) con los lados en la
  // rejilla de snap px. Charcos: en cada casilla de grid px, uno con probabilidad chance, de w × h px, a veces (extra) con
  // otro rectángulo más pequeño que asoma por una de sus esquinas; nunca junto a una meseta ni a un lago. Lagos: en cada
  // casilla de lakeGrid px, uno con probabilidad lakeChance, mucho más grande (lakeW × lakeH px), con de arms[0] a arms[1]
  // brazos (de arm px de largo) que salen de sus lados; las mesetas se apartan de ellos. Ninguno a menos de clear px del
  // origen (en un cuadrado). Su tipo, por estos pesos (types), en los charcos y en los lagos. Cómo se pintan (su orilla,
  // distinta en cada líquido, y sus adornos), en POOL
  const ZONE = {
    snap: 16, grid: 320, chance: 0.5, w: [48, 144], h: [48, 112], extra: 0.55,
    lakeGrid: 1280, lakeChance: 0.45, lakeW: [256, 544], lakeH: [192, 384], arms: [2, 4], arm: [96, 256],
    clear: 208, types: [[1, 0.4], [2, 0.3], [3, 0.3]],
  };
  const ZONE_ID = [null, 'water', 'lava', 'elec'];
  // Arena (TUNE: arena, el Coliseo Final): un cuadrado alrededor del origen del mundo (world.bound: la mitad de su lado,
  // el del escenario o el que le dé la partida, como el de las grietas; hasta el 02-12-2026 era un círculo, y el
  // cuadrado tiene su misma superficie). Su borde es un marco de bloques de piedra (W px de ancho, la mitad por fuera del
  // límite y oscurecida como el resto de fuera; bloques de BLOCK px a lo largo de cada lado, cada uno de un tono de ST,
  // con su contorno, luz en el canto de dentro y sombra hacia dentro); justo por dentro, la puerta del coliseo arriba (al
  // fondo) y, repartidos por el resto del borde cada RING_GAP px, braseros, estatuas (cada una mirando hacia dentro) y
  // estandartes (desde el 02-12-2026, la mitad que antes: cada 140 px; y esa noche, un 30 % menos: cada 200). En el
  // centro, el emblema de laurel. Los obstáculos se generan solo dentro, a más de RING_IN px del borde (y no en el
  // centro, donde aparece el personaje)
  const ARENA = {
    RING_GAP: 200, RING_IN: 70, CYCLE: ['brasero', 'estatua', 'brasero', 'estandarte'], W: 14, BLOCK: 26,
    ST: { edge: u32('#5e3826'), joint: u32('#8a5e44'), shade: u32('#b38d74'), body: u32('#d6b39a'), alt: u32('#cba78d'), light: u32('#efdccb') },
  };
  // distancia «cuadrada» de un punto al origen del mundo (la mayor de las dos: su borde es un cuadrado)
  const cheb = (world, x, y) => Math.max(Math.abs(x - world.origin.x), Math.abs(y - world.origin.y));

  // Imágenes del terreno (sus elementos: unos 0,8 MB entre todos los escenarios). Se crean ya, pero no se piden hasta
  // load(): así no retrasan el arranque y el menú pide primero solo las de su terreno de fondo; las demás, justo después.
  // Se apuntan también por escenario (bySc)
  const images = [], bySc = {}; let curSc = null;
  const img = (src) => { const im = new Image(); im._src = src; images.push(im); if (curSc) (bySc[curSc] = bySc[curSc] || []).push(im); return im; };
  const done = (im) => !!im.src && im.complete; // pedida y ya cargada (o fallida); sin pedir, complete también es true
  // Pide y espera las imágenes del terreno: las de los escenarios ids, si se dan, o todas (la partida, antes de empezar)
  function load(ids) {
    const list = ids ? ids.flatMap((id) => bySc[id] || []) : images;
    for (const im of list) if (!im.src) im.src = im._src;
    return Promise.all(list.map((im) => (done(im) ? null : new Promise((res) => { im.addEventListener('load', res, { once: true }); im.addEventListener('error', res, { once: true }); }))));
  }
  const loaded = () => images.every(done); // ¿ya están todas?
  const ready = (id) => (bySc[id] || []).every(done); // ¿ya están las de este escenario?

  // ---- Pintado de un sector en pixel art: S x S px (1 px del juego cada uno). Cada píxel guarda primero su papel (IDX:
  // base del césped, punta de una mata, bloque de la pared, color del agua…; ver js/suelo.js) y al final toma el color
  // de su escenario en BUF, que pasa a un lienzo que la partida guarda (world.groundCv) y amplía sin suavizar ----
  const S = CP * R, IMG = new ImageData(S, S), BUF = new Uint32Array(IMG.data.buffer), IDX = new Uint8Array(S * S);
  const toCanvas = () => { const cv = canvas(S, S); cv.getContext('2d').putImageData(IMG, 0, 0); return cv; };
  // Borde de un mundo cerrado (world.bound: la arena del Coliseo Final y las grietas), pintado en el suelo: fuera del
  // cuadrado, oscuro (VOID, al 74 %) y una línea más oscura en el límite. En una arena (ring), además, su marco de
  // bloques de piedra (ver ARENA) y su sombra hacia dentro sobre el suelo
  const VOID = u32('#0e0618'), BLACK = u32('#000000');
  function bound(world, x0, y0, ax0, ay0, ring) {
    const o = world.origin, Rb = world.bound, a = Rb - ARENA.W / 2, b = Rb + ARENA.W / 2, rin = ring ? a - 6 : Rb - 1.5;
    if (Math.max(Math.abs(x0 - o.x), Math.abs(x0 + CP - o.x), Math.abs(y0 - o.y), Math.abs(y0 + CP - o.y)) < rin) return; // todo el sector por dentro
    const ST = ARENA.ST, BL = ARENA.BLOCK;
    let lastC = -1, lastV = 0;
    for (let j = 0, k = 0; j < S; j++) {
      const dy = y0 + (j + 0.5) / R - o.y, ady = Math.abs(dy);
      for (let i = 0; i < S; i++, k++) {
        const dx = x0 + (i + 0.5) / R - o.x, adx = Math.abs(dx), d = adx > ady ? adx : ady;
        if (d < rin) continue;
        if (d > Rb + 1.5 && !(ring && d <= b)) { const c = BUF[k]; if (c !== lastC) { lastC = c; lastV = SU.blend(c, VOID, 0.74); } BUF[k] = lastV; continue; }
        if (ring && d <= b) {
          if (d < a) { if (d >= a - 3 || bay(ax0 + i, ay0 + j) < 0.5) BUF[k] = SU.blend(BUF[k], BLACK, 0.25); }
          else {
            // los bloques, a lo largo de su lado (en los de arriba y abajo, según x; en los de los lados, según y)
            const side = adx > ady, pos = ((side ? dy : dx) + b) / BL, blk = Math.floor(pos), f = (pos - blk) * BL;
            BUF[k] = d < a + 0.5 || d > b - 0.5 ? ST.edge : f < 1 ? ST.joint : d < a + 2.5 ? ST.light : d > b - 2.5 ? ST.shade : (blk + (side ? 1 : 0)) & 1 ? ST.alt : ST.body;
          }
        }
        if (d > Rb + 1.5) BUF[k] = SU.blend(BUF[k], VOID, 0.74);
        else if (d > Rb) BUF[k] = SU.blend(SU.blend(BUF[k], VOID, 0.74), BLACK, 0.45);
        else if (d > Rb - 1.5) BUF[k] = SU.blend(BUF[k], BLACK, 0.45);
      }
    }
  }

  // ================= EL TERRENO (igual en todos los escenarios) =================
  // Tipo de zona de cada punto para repartir los elementos (0 a 1; el borde está en 0,5: más de 0,5 usa los pesos dirt
  // de KINDS; menos, los grass): claros grandes y pequeños (ruido a varias escalas). Antes era el material del suelo (la
  // tierra sobre el césped); desde el 02-12-2026 no se ve
  function field(world, x, y) {
    const s = world.seed;
    const n = vnoise(x / 430, y / 430, s + 11) * 0.58 + vnoise(x / 150, y / 150, s + 12) * 0.27 + vnoise(x / 38, y / 38, s + 13) * 0.1 + vnoise(x / 11, y / 11, s + 14) * 0.05;
    return clamp(0.5 + (n - DIRT) * 5, 0, 1);
  }
  const B = HIGH.block, lerp = (r, t) => r[0] + (r[1] - r[0]) * t, snapZ = (v) => Math.round(v / ZONE.snap) * ZONE.snap;
  const inter = (b, x0, y0, x1, y1) => b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0; // ¿toca el recuadro b al de x0-x1, y0-y1?
  const bbox = (rects) => rects.reduce((b, r) => [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])], [Infinity, Infinity, -Infinity, -Infinity]);
  const cacheOf = (world, k) => world[k] || (world[k] = new Map());
  function pickType(world, i, j, salt) { let r = hash2(i, j, world.seed + salt), t = ZONE.types[0][0]; for (const [tt, p] of ZONE.types) if ((r -= p) <= 0) { t = tt; break; } return t; }
  // El lago de la casilla (i, j) de ZONE.lakeGrid: { t, r: sus rectángulos [x0, y0, x1, y1], b: su recuadro } o null (una
  // vez por mundo). Un rectángulo grande y sus brazos, que entran 32 px en él
  function lakeCell(world, i, j) {
    const cache = cacheOf(world, '_lakes'), key = i * 65536 + j;
    if (cache.has(key)) return cache.get(key);
    let z = null;
    const Z = ZONE, G = Z.lakeGrid, h = (k) => hash2(i, j, world.seed + 200 + k);
    if (!world.bound && h(0) < Z.lakeChance) {
      const w = snapZ(lerp(Z.lakeW, h(1))), hh = snapZ(lerp(Z.lakeH, h(2))), ext = Z.arm[1] * 0.75;
      const x0 = snapZ(i * G + G / 2 + (h(3) - 0.5) * Math.max(0, G - w - 2 * ext) - w / 2), y0 = snapZ(j * G + G / 2 + (h(4) - 0.5) * Math.max(0, G - hh - 2 * ext) - hh / 2);
      const x1 = x0 + w, y1 = y0 + hh, rects = [[x0, y0, x1, y1]], n = Z.arms[0] + Math.floor(h(5) * (Z.arms[1] - Z.arms[0] + 1)), o = 32;
      for (let k = 0; k < n; k++) {
        const side = Math.floor(h(10 + k) * 4), len = snapZ(lerp(Z.arm, h(20 + k))), dep = snapZ(lerp(Z.arm, h(30 + k)) * 0.75), f = h(40 + k);
        if (side === 0 || side === 2) { const L = Math.min(len, w), ax = snapZ(x0 + (w - L) * f); rects.push(side === 0 ? [ax, y0 - dep + o, ax + L, y0 + o] : [ax, y1 - o, ax + L, y1 + dep - o]); }
        else { const L = Math.min(len, hh), ay = snapZ(y0 + (hh - L) * f); rects.push(side === 3 ? [x0 - dep + o, ay, x0 + o, ay + L] : [x1 - o, ay, x1 + dep - o, ay + L]); }
      }
      const b = bbox(rects), c = Z.clear, ox = world.origin.x, oy = world.origin.y;
      if (!inter(b, ox - c, oy - c, ox + c, oy + c)) z = { t: pickType(world, i, j, 207), r: rects, b, lake: true };
    }
    cache.set(key, z);
    return z;
  }
  // ¿Hay un lago a menos de m px de (x, y)? (las mesetas se apartan)
  function lakeNear(world, x, y, m) {
    const G = ZONE.lakeGrid, i0 = Math.floor(x / G), j0 = Math.floor(y / G);
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const z = lakeCell(world, i, j); if (z && inter(z.b, x - m, y - m, x + m, y + m)) return true; }
    return false;
  }
  // ¿Es meseta el bloque (bi, bj) según el ruido? 1 sí, 0 no, -1 nunca (cerca del origen, en un camino o junto a un lago)
  function highRaw(world, bi, bj) {
    const cache = cacheOf(world, '_hr'), key = bi * 65536 + bj;
    let r = cache.get(key);
    if (r !== undefined) return r;
    const s = world.seed, o = world.origin, Hh = HIGH, x = (bi + 0.5) * B, y = (bj + 0.5) * B, RB = Hh.road / B, WB = Hh.roadW / B;
    const road = mod(bi - Math.floor(o.x / B) + (WB >> 1), RB) < WB || mod(bj - Math.floor(o.y / B) + (WB >> 1), RB) < WB;
    if (road || cheb(world, x, y) < Hh.clear || lakeNear(world, x, y, B / 2 + 40)) r = -1;
    else r = vnoise(x / Hh.scale, y / Hh.scale, s + 81) * 0.72 + vnoise(x / Hh.fine, y / Hh.fine, s + 82) * 0.28 - (Hh.from - Hh.dense * vnoise(x / Hh.denseScale, y / Hh.denseScale, s + 83)) > 0 ? 1 : 0;
    cache.set(key, r);
    return r;
  }
  // ¿Es meseta el bloque (bi, bj)? Los del ruido con al menos 2 vecinos de lado (sin trozos sueltos ni puntas de un
  // bloque) y los huecos de un bloque rellenos (los que tienen 3 o 4 vecinos de meseta). Sin mesetas en un mundo cerrado
  // (la arena y las grietas)
  function highBlock(world, bi, bj) {
    if (world.bound) return 0;
    const cache = cacheOf(world, '_hb'), key = bi * 65536 + bj;
    let v = cache.get(key);
    if (v !== undefined) return v;
    const r = highRaw(world, bi, bj);
    if (r < 0) v = 0;
    else {
      const n = (highRaw(world, bi - 1, bj) > 0) + (highRaw(world, bi + 1, bj) > 0) + (highRaw(world, bi, bj - 1) > 0) + (highRaw(world, bi, bj + 1) > 0);
      v = r > 0 ? (n >= 2 ? 1 : 0) : n >= 3 ? 1 : 0;
    }
    cache.set(key, v);
    return v;
  }
  // ¿Ocupa la meseta este punto? Su cara de arriba (los bloques), su pared (H px por debajo) o su lado (HX px a la
  // derecha): como la pared y el lado son más cortos que un bloque, basta mirar 4 puntos
  const hb = (world, x, y) => highBlock(world, Math.floor(x / B), Math.floor(y / B));
  const highAt = (world, x, y) => !!(hb(world, x, y) || hb(world, x - HIGH.HX, y) || hb(world, x, y - HIGH.H) || hb(world, x - HIGH.HX, y - HIGH.H));
  // El charco de la casilla (i, j) de ZONE.grid: { t, r, b } (como un lago) o null, una vez por mundo
  function pondCell(world, i, j) {
    const cache = cacheOf(world, '_ponds'), key = i * 65536 + j;
    if (cache.has(key)) return cache.get(key);
    let z = null;
    const Z = ZONE, g = Z.grid, h = (k) => hash2(i, j, world.seed + 91 + k * 13);
    if (!world.bound && h(0) < Z.chance) {
      const w = snapZ(lerp(Z.w, h(1))), hh = snapZ(lerp(Z.h, h(2)));
      const x0 = snapZ(i * g + g / 2 + (h(3) - 0.5) * (g - w - 64) - w / 2), y0 = snapZ(j * g + g / 2 + (h(4) - 0.5) * (g - hh - 64) - hh / 2);
      const rects = [[x0, y0, x0 + w, y0 + hh]];
      if (h(5) < Z.extra) { // otro más pequeño, asomando por una esquina
        const w2 = Math.max(32, snapZ(w * (0.4 + 0.4 * h(6)))), h2 = Math.max(32, snapZ(hh * (0.4 + 0.4 * h(7)))), c = Math.floor(h(8) * 4);
        const ex = snapZ(c & 1 ? x0 + w - w2 / 2 : x0 - w2 / 2), ey = snapZ(c & 2 ? y0 + hh - h2 / 2 : y0 - h2 / 2);
        rects.push([ex, ey, ex + w2, ey + h2]);
      }
      const b = bbox(rects), c = Z.clear, ox = world.origin.x, oy = world.origin.y, m = 24;
      let ok = !inter(b, ox - c, oy - c, ox + c, oy + c) && !lakeNear(world, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(b[2] - b[0], b[3] - b[1]) / 2 + 48);
      // ni junto a una meseta (ni a su pared ni a su lado)
      for (let bj = Math.floor((b[1] - m - HIGH.H) / B); ok && bj <= Math.floor((b[3] + m) / B); bj++) for (let bi = Math.floor((b[0] - m - HIGH.HX) / B); bi <= Math.floor((b[2] + m) / B); bi++) if (highBlock(world, bi, bj)) { ok = false; break; }
      if (ok) z = { t: pickType(world, i, j, 96), r: rects, b };
    }
    cache.set(key, z);
    return z;
  }
  // Charcos y lagos que tocan el recuadro x0-x1, y0-y1 (se añaden a out)
  function poolsIn(world, x0, y0, x1, y1, out) {
    if (world.bound) return out;
    const LG = ZONE.lakeGrid, g = ZONE.grid;
    for (let j = Math.floor(y0 / LG) - 1; j <= Math.floor(y1 / LG) + 1; j++) for (let i = Math.floor(x0 / LG) - 1; i <= Math.floor(x1 / LG) + 1; i++) { const z = lakeCell(world, i, j); if (z && inter(z.b, x0 - 1, y0 - 1, x1 + 1, y1 + 1)) out.push(z); }
    for (let j = Math.floor(y0 / g) - 1; j <= Math.floor(y1 / g) + 1; j++) for (let i = Math.floor(x0 / g) - 1; i <= Math.floor(x1 / g) + 1; i++) { const z = pondCell(world, i, j); if (z && inter(z.b, x0 - 1, y0 - 1, x1 + 1, y1 + 1)) out.push(z); }
    return out;
  }
  const inPool = (z, x, y) => { for (const r of z.r) if (x >= r[0] && x < r[2] && y >= r[1] && y < r[3]) return true; return false; };
  // El tipo de charco de un punto (1 agua, 2 lava, 3 electricidad) o 0
  const ZTMP = [];
  function zoneAt(world, x, y) {
    if (world.bound) return 0;
    ZTMP.length = 0; poolsIn(world, x, y, x, y, ZTMP);
    for (const z of ZTMP) if (inPool(z, x, y)) return z.t;
    return 0;
  }
  // Para las colisiones y los efectos de la partida, cada sector guarda, en casillas de TC px, si es meseta (solid) y de
  // qué charco es (zone). Los dos, null si el sector no tiene nada
  function cells(world, cx, cy) {
    if (world.bound) return { solid: null, zone: null };
    const x0 = cx * CP, y0 = cy * CP;
    let solid = null, zone = null, near = false;
    // (rápido: si no hay ningún bloque de meseta en el sector, ni a su izquierda o encima por su pared y su lado, no hay
    // que mirar casilla por casilla)
    for (let bj = Math.floor((y0 - HIGH.H) / B); bj <= Math.floor((y0 + CP) / B) && !near; bj++) for (let bi = Math.floor((x0 - HIGH.HX) / B); bi <= Math.floor((x0 + CP) / B); bi++) if (highBlock(world, bi, bj)) { near = true; break; }
    const zs = poolsIn(world, x0, y0, x0 + CP, y0 + CP, []);
    for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) {
      const x = x0 + (i + 0.5) * TC, y = y0 + (j + 0.5) * TC, k = j * TN + i;
      if (near && highAt(world, x, y)) { (solid || (solid = new Uint8Array(TN * TN)))[k] = 1; continue; }
      for (const z of zs) if (inPool(z, x, y)) { (zone || (zone = new Uint8Array(TN * TN)))[k] = z.t; break; }
    }
    return { solid, zone };
  }

  // ---- Pintado de los desniveles: las mesetas ----
  // Un desnivel es terreno alto junto a terreno bajo: TM, en cada píxel del sector y de un margen de M px alrededor, si
  // es alto (1, la cara de arriba de una meseta) o bajo (0). Lo alto proyecta hacia abajo su pared (H filas) y hacia la
  // derecha su lado (HX columnas): un rectángulo alto se ve como una caja. DM, lo que se ve en cada píxel: 0 lo alto; de
  // 1 a H, la fila de la pared; SIDE + a, la columna a del lado; 255, lo bajo. (Hasta la noche del 02-12-2026 también la
  // orilla de los charcos, que estaban hundidos)
  const M = 16, PW = S + 2 * M, TM = new Uint8Array(PW * PW), DM = new Uint8Array(PW * PW), VA = new Uint8Array(PW * PW), RT = new Uint8Array(PW), RC = new Int32Array(PW), SIDE = 32;
  // VA: a cuántas filas queda lo alto justo encima (0 si es alto; 255 si a más de H). El lado: a cuántas columnas queda
  // por la izquierda lo último alto o de la pared en la fila (last)
  function depth(H, HX) {
    for (let j = 0, p = 0; j < PW; j++) {
      let last = -1000;
      for (let i = 0; i < PW; i++, p++) {
        if (TM[p]) { VA[p] = 0; DM[p] = 0; last = i; continue; }
        const up = j ? VA[p - PW] : 255, v = up < H ? up + 1 : 255;
        VA[p] = v;
        if (v !== 255) { DM[p] = v; last = i; continue; }
        DM[p] = i - last <= HX ? SIDE + i - last : 255;
      }
    }
  }
  // Pinta un desnivel (ya calculado en DM) en IDX, en las filas ja-jb y columnas ia-ib del sector, con su esquina en
  // (x0, y0) del mundo, como la meseta de roca de la referencia (desde la noche del 02-12-2026; lo de antes, en
  // _retirado/mesetas-de-hierba/):
  // - Lo alto: roca con musgo (SU.rock), rodeada de un contorno oscuro de 1 px (arriba, a la izquierda y a la derecha);
  //   por dentro, un canto claro de 2 px bajo el contorno de arriba y otro encima de la pared; junto a los lados, algo
  //   más oscura (1 px a la derecha; 3 a la izquierda).
  // - La pared (SU.wall): una línea oscura bajo el canto, vetas y el pie oscuro (2 filas; también donde la corta otra
  //   meseta), con el contorno a sus lados.
  // - En lo bajo, su sombra suave: 2 filas debajo de la pared y 3 columnas a la derecha.
  function step(H, x0, y0, ja, jb, ia, ib) {
    const RL = SU.ROLE, SH1 = SU.SHADE1, SH2 = SU.SHADE2;
    for (let j = ja; j < jb; j++) {
      const ay = y0 + j;
      for (let i = ia, p = (j + M) * PW + i + M, k = j * S + i; i < ib; i++, p++, k++) {
        const d = DM[p], ax = x0 + i;
        if (d === 0) { // lo alto
          IDX[k] = DM[p - PW] !== 0 || DM[p - 1] !== 0 || DM[p + 1] !== 0 ? RL.TOUT
            : DM[p - 2 * PW] !== 0 || DM[p - 3 * PW] !== 0 || DM[p + PW] !== 0 || DM[p + 2 * PW] !== 0 ? RL.RIM
            : DM[p - 2] !== 0 || DM[p + 2] !== 0 ? RL.T4
            : DM[p - 3] !== 0 || DM[p - 4] !== 0 ? RL.T1
            : SU.rock(ax, ay);
        } else if (d <= H) { // la pared
          const n1 = DM[p + PW] === d + 1, n2 = n1 && DM[p + 2 * PW] === d + 2; // (¿sigue la pared 1 y 2 filas más abajo?)
          IDX[k] = DM[p - 1] === 255 || DM[p + 1] === 255 ? RL.OUT : !n1 ? RL.OUT : !n2 && d > 1 ? RL.SEAM : SU.wall(d, 99, ax, ay);
        } else if (DM[p - PW] !== 255 && DM[p - PW] !== 0) IDX[k] = SH1[IDX[k]]; // la sombra, debajo de la pared
        else if ((DM[p - 2 * PW] !== 255 && DM[p - 2 * PW] !== 0) || DM[p - 1] !== 255 || DM[p - 2] !== 255 || DM[p - 3] !== 255) IDX[k] = SH2[IDX[k]];
      }
    }
  }

  // Esquinas un poco redondeadas (solo al pintar): MK es una máscara del sector y su margen (con su esquina en (bx, by)
  // del mundo) hecha de celdas de g px; cellAt(ci, cj), el valor de cada celda (0, vacía). En cada vértice de la rejilla
  // donde se junta una celda llena con tres vacías (o dos llenas en diagonal), se quitan los píxeles de la llena que
  // quedan fuera de un arco de radio r; donde se juntan tres llenas y una vacía (una esquina hacia dentro), se rellenan los
  // de la vacía, con el valor de la de enfrente
  const ARCS = {};
  function arc(r) { // por cada (dx, dy) de 0 a r − 1 desde el vértice: 1 si queda fuera del arco
    if (ARCS[r]) return ARCS[r];
    const a = new Uint8Array(r * r);
    for (let dy = 0; dy < r; dy++) for (let dx = 0; dx < r; dx++) a[dy * r + dx] = (r - dx - 0.5) ** 2 + (r - dy - 0.5) ** 2 > r * r ? 1 : 0;
    return (ARCS[r] = a);
  }
  function roundCorners(MK, bx, by, g, r, cellAt, PW_ = PW) {
    const PW = PW_; // (el ancho de la máscara: el de las mesetas o el de los charcos, ver MZ)
    const A = arc(r), ci0 = Math.floor(bx / g), ci1 = Math.floor((bx + PW) / g), cj0 = Math.floor(by / g), cj1 = Math.floor((by + PW) / g);
    const nc = ci1 - ci0 + 2, CV = new Uint8Array(nc * (cj1 - cj0 + 2)); // (las celdas, una vez)
    for (let j = 0; j < cj1 - cj0 + 2; j++) for (let i = 0; i < nc; i++) CV[j * nc + i] = cellAt(ci0 - 1 + i, cj0 - 1 + j);
    const q = [0, 0, 0, 0];
    for (let cj = cj0; cj <= cj1; cj++) for (let ci = ci0; ci <= ci1; ci++) {
      // las 4 celdas del vértice (ci·g, cj·g): 0 arriba a la izquierda, 1 arriba a la derecha, 2 abajo a la izquierda, 3 abajo a la derecha
      const c = (cj - cj0) * nc + (ci - ci0);
      q[0] = CV[c]; q[1] = CV[c + 1]; q[2] = CV[c + nc]; q[3] = CV[c + nc + 1];
      const n = (q[0] ? 1 : 0) + (q[1] ? 1 : 0) + (q[2] ? 1 : 0) + (q[3] ? 1 : 0);
      if (n === 0 || n === 4 || (n === 2 && !q[0] !== !q[3])) continue; // (2 de un mismo lado: un borde recto)
      const vx = ci * g - bx, vy = cj * g - by;
      for (let k = 0; k < 4; k++) {
        if (n === 3 ? q[k] : !q[k]) continue;
        const val = n === 3 ? q[3 - k] : 0, sx = k & 1, sy = k & 2;
        for (let dy = 0; dy < r; dy++) {
          const y = sy ? vy + dy : vy - 1 - dy; if (y < 0 || y >= PW) continue;
          for (let dx = 0; dx < r; dx++) {
            const x = sx ? vx + dx : vx - 1 - dx;
            if (A[dy * r + dx] && x >= 0 && x < PW) MK[y * PW + x] = val;
          }
        }
      }
    }
  }

  // Mesetas del sector: TM, sus bloques (con las esquinas redondeadas, si CORNER.high). RT: si cada fila tiene algo
  // alto. Devuelve false si no hay ninguno
  function highMask(world, x0, y0) {
    const bx = x0 - M, by = y0 - M;
    let any = false;
    for (let j = 0; j < PW; j++) {
      const row = j * PW, bj = Math.floor((by + j) / B);
      RT[j] = 0;
      for (let i = 0; i < PW;) {
        const bi = Math.floor((bx + i) / B), end = Math.min(PW, (bi + 1) * B - bx), v = highBlock(world, bi, bj);
        TM.fill(v, row + i, row + end);
        if (v) { RT[j] = 1; any = true; }
        i = end;
      }
    }
    if (any && CORNER.high) roundCorners(TM, bx, by, B, CORNER.high, (ci, cj) => highBlock(world, ci, cj));
    return any;
  }
  // Pinta las mesetas (las filas sin nada alto cerca se saltan)
  function cliffs(x0, y0) {
    const H = HIGH.H;
    depth(H, HIGH.HX);
    for (let j = 0, c = 0; j < PW; j++) RC[j] = c += RT[j];
    const near = (a, b) => (b = Math.min(PW - 1, b)) >= 0 && RC[b] - (a > 0 ? RC[a - 1] : 0) > 0; // ¿algo alto en las filas a-b?
    for (let j = 0; j < S; j++) if (near(j + M - H - 4, j + M + 4)) step(H, x0, y0, j, j + 1, 0, S);
  }

  // ---- Charcos y lagos ----
  // Del sector y un margen de MZ px (más ancho que el de las mesetas: lo hondo y los adornos miran más lejos): ZT, el
  // tipo de cada píxel (con las esquinas redondeadas); ZB, el recuadro que ocupan (columnas y filas, con el margen).
  // Devuelve false si no hay
  const MZ = 40, PZ = S + 2 * MZ, ZT = new Uint8Array(PZ * PZ), ZB = [0, 0, 0, 0];
  function zoneMask(world, x0, y0) {
    const bx = x0 - MZ, by = y0 - MZ, zs = poolsIn(world, bx, by, bx + PZ, by + PZ, []);
    if (!zs.length) return false;
    ZT.fill(0); ZB[0] = PZ; ZB[1] = 0; ZB[2] = PZ; ZB[3] = 0;
    for (const z of zs) for (const r of z.r) {
      const ia = clamp(Math.floor(r[0] - bx), 0, PZ), ib = clamp(Math.ceil(r[2] - bx), 0, PZ), ja = clamp(Math.floor(r[1] - by), 0, PZ), jb = clamp(Math.ceil(r[3] - by), 0, PZ);
      if (ia >= ib || ja >= jb) continue;
      for (let j = ja; j < jb; j++) ZT.fill(z.t, j * PZ + ia, j * PZ + ib);
      if (ia < ZB[0]) ZB[0] = ia; if (ib > ZB[1]) ZB[1] = ib; if (ja < ZB[2]) ZB[2] = ja; if (jb > ZB[3]) ZB[3] = jb;
    }
    if (ZB[1] <= ZB[0]) return false;
    const g = ZONE.snap; // (sus lados están en la rejilla de snap px: cada celda, llena o vacía)
    roundCorners(ZT, bx, by, g, CORNER.pool, (ci, cj) => { const x = (ci + 0.5) * g, y = (cj + 0.5) * g; for (const z of zs) if (inPool(z, x, y)) return z.t; return 0; }, PZ);
    poolDist();
    return true;
  }
  // Distancia aproximada de cada sitio al otro lado de la orilla (la del líquido a la tierra y la de la tierra al
  // líquido), a media resolución: en celdas de 2 × 2 px (H2 × H2; cada una, del tipo de su píxel de arriba a la
  // izquierda, Z2), por chaflán 3-4 en dos pasadas (DZ2, en tercios de celda: px = DZ2 × 2/3; con contornos
  // redondeados). Basta para lo que se degrada con la distancia (lo hondo, dónde van los adornos); lo de 1 px (los
  // bordes) mira ZT. Solo en el recuadro DB (en celdas: el de ZB y algo más de POOL.out px alrededor; fuera, 65535). (A
  // resolución completa tardaba unas 4 veces más)
  const H2 = PZ >> 1, Z2 = new Uint8Array(H2 * H2), DZ2 = new Uint16Array(H2 * H2), DB = [0, 0, 0, 0], C2 = 2 / 3;
  function poolDist() {
    const O = (POOL.out >> 1) + 2, i0 = DB[0] = Math.max(0, (ZB[0] >> 1) - O), i1 = DB[1] = Math.min(H2, ((ZB[1] + 1) >> 1) + O), j0 = DB[2] = Math.max(0, (ZB[2] >> 1) - O), j1 = DB[3] = Math.min(H2, ((ZB[3] + 1) >> 1) + O);
    DZ2.fill(65535);
    for (let j = j0; j < j1; j++) for (let i = i0, c = j * H2 + i0, p = 2 * j * PZ + 2 * i0; i < i1; i++, c++, p += 2) Z2[c] = ZT[p];
    // ida: el vecino de la izquierda y los tres de la fila de arriba; vuelta: el de la derecha y los tres de abajo (f)
    for (let pass = 0; pass < 2; pass++) {
      const f = pass ? -1 : 1, fr = f * H2;
      for (let jj = 0; jj < j1 - j0; jj++) {
        const j = pass ? j1 - 1 - jj : j0 + jj, prev = jj > 0, row = j * H2;
        for (let ii = 0; ii < i1 - i0; ii++) {
          const i = pass ? i1 - 1 - ii : i0 + ii, p = row + i, w = Z2[p] !== 0, back = ii > 0, fwd = ii < i1 - i0 - 1;
          let d = DZ2[p], q = 0, v = 0;
          if (back) { q = p - f; v = (Z2[q] !== 0) === w ? DZ2[q] + 3 : 3; if (v < d) d = v; }
          if (prev) {
            q = p - fr; v = (Z2[q] !== 0) === w ? DZ2[q] + 3 : 3; if (v < d) d = v;
            if (back) { q = p - fr - f; v = (Z2[q] !== 0) === w ? DZ2[q] + 4 : 4; if (v < d) d = v; }
            if (fwd) { q = p - fr + f; v = (Z2[q] !== 0) === w ? DZ2[q] + 4 : 4; if (v < d) d = v; }
          }
          DZ2[p] = d;
        }
      }
    }
  }
  // la distancia (px) del píxel q de ZT
  const dq = (q) => { const i = q % PZ, j = (q - i) / PZ; return DZ2[(j >> 1) * H2 + (i >> 1)] * C2; };
  const LQ = [null, SU.LIQ[1], SU.LIQ[2], SU.LIQ[3]], ROWT = [0, 0, 0, 0];
  // Cómo se ven (desde la noche del 02-12-2026): un poco hundidos en el césped, los tres con la misma orilla.
  // - out: hasta dónde llega su efecto en la tierra de alrededor (px). bank: la orilla por dentro del borde de arriba (px;
  //   la cara que se ve de su hueco, como la pared de una meseta); side: el lado por dentro del de la izquierda.
  // - Alrededor, la franja de hierba de las mesetas encima de su orilla (con sus gotas colgando) y un borde lima en los
  //   demás lados; su orilla y su lado, de tierra (la pared de las mesetas, más baja); debajo, su sombra y algún brillo
  //   contra ella (una ola; en la lava y la electricidad, su luz).
  // - Junto a los demás bordes, una línea oscura, un brillo a trozos (la espuma del agua; el amarillo de la lava; el
  //   blanco de la electricidad) y una franja más clara de ancho irregular (el agua poco profunda; la lava y la
  //   electricidad, brillando).
  // - Lo hondo del agua y de la electricidad (a más de deep[0] px de la orilla y, hasta deep[0] + deep[1], según un
  //   ruido), más oscuro. Nenúfares en el agua, en grupos cerca de la orilla (pads: un grupo de 1 a n por casilla de cell
  //   px con probabilidad p, a menos de near px de la orilla; a veces con flor), y placas de costra flotando en la lava
  //   (crust).
  // Lo de antes: una mancha plana; y antes, hundidos con una orilla de tierra de 6 px (_retirado/manchas-planas-namek/).
  // (Unas horas, también, la lava y la electricidad con un anillo de piedras y el césped chamuscado o brillando
  // alrededor: se veían mal integrados.)
  const POOL = {
    out: 6, bank: 4, side: 2, deep: [12, 20],
    pads: { cell: 40, p: 0.6, n: 4, near: 20, lotus: 0.4 }, crust: { cell: 56, p: 0.45 },
  };
  // el brillo de cada líquido contra su orilla: [fuerte, suave] (en el agua, su espuma)
  const GLINT = [null, [SU.PR.FOAM, SU.PR.FOAM2], [LQ[2].o + LQ[2].k - 1, LQ[2].o + LQ[2].k - 1 + 96], [SU.PR.CRY_W, LQ[3].o + LQ[3].k - 1 + 96]];
  // Pinta los charcos del sector (después del césped y antes de las mesetas): cada píxel del líquido (wet) y de la tierra
  // de alrededor (dry) y luego sus adornos (decor)
  const COLT = [0, 0, 0, 0], NROW = new Float32Array(H2);
  function pools(x0, y0, s) {
    // (G: hasta dónde de la orilla se mira cada píxel con wet)
    const P = POOL, OUT = P.out, G = P.bank + 8, D0 = P.deep[0], D1 = P.deep[0] + P.deep[1];
    const ja = Math.max(DB[2] * 2, MZ), jb = Math.min(DB[3] * 2, MZ + S), ia = Math.max(DB[0] * 2, MZ), ib = Math.min(DB[1] * 2, MZ + S);
    for (let j = ja; j < jb; j++) {
      const ay = y0 + j - MZ, crow = (j >> 1) * H2;
      // la fila y la columna de cada textura (la columna avanza con el píxel); el ruido de lo hondo, una vez por celda
      for (let t = 1; t <= 3; t++) if (LQ[t].d) { ROWT[t] = mod(ay, LQ[t].h) * LQ[t].w; COLT[t] = mod(x0 + ia - MZ, LQ[t].w); }
      if (j === ja || !(j & 1)) NROW.fill(-1);
      for (let i = ia, p = j * PZ + i, k = (j - MZ) * S + ia - MZ; i < ib; i++, p++, k++) {
        const t = ZT[p], c = crow + (i >> 1), d = DZ2[c] * C2;
        if (t) {
          const L = LQ[t];
          if (L.d) {
            if (d > G) { // lejos de la orilla: su color o, en lo hondo (a más de D0 px y, hasta D1, según un ruido: un borde irregular), más oscuro
              const b = L.d[ROWT[t] + COLT[t]];
              let deep = false;
              if (t !== 2 && d > D0) {
                if (d > D1) deep = true;
                else { let n = NROW[i >> 1]; if (n < 0) n = NROW[i >> 1] = vnoise((x0 + (i & ~1) - MZ) / 13, (y0 + (j & ~1) - MZ) / 13, s + 161); deep = d > D0 + n * P.deep[1]; }
              }
              IDX[k] = deep ? b + 64 : b;
            } else IDX[k] = wet(t, p, x0 + i - MZ, ay, s);
          }
        } else if (d <= OUT) IDX[k] = dry(p, d, x0 + i - MZ, ay, s, IDX[k]);
        for (let tt = 1; tt <= 3; tt++) if (++COLT[tt] === LQ[tt].w) COLT[tt] = 0;
      }
    }
    decor(x0, y0, s);
  }
  // Un píxel del líquido t cerca de su orilla (p: en ZT)
  function wet(t, p, ax, ay, s) {
    const L = LQ[t], BH = POOL.bank, SX = POOL.side, b = L.d[mod(ay, L.h) * L.w + mod(ax, L.w)];
    // a cuántas filas queda la tierra por arriba y por abajo, y a cuántas columnas por la izquierda y por la derecha (0: más lejos)
    let up = 0, lf = 0, dn = 0, rt = 0;
    for (let q = 1; q <= BH + 3; q++) if (!ZT[p - q * PZ]) { up = q; break; }
    if (up && up <= BH) return SU.bank(up, BH, ax, ay); // la orilla
    for (let q = 1; q <= SX + 2; q++) if (!ZT[p - q]) { lf = q; break; }
    if (lf && lf <= SX) return SU.poolSide(lf, SX, hash2(ax, ay, s + 152));
    for (let q = 1; q <= 5; q++) if (!ZT[p + q * PZ]) { dn = q; break; }
    for (let q = 1; q <= 5; q++) if (!ZT[p + q]) { rt = q; break; }
    // el borde de abajo o de la derecha más cercano (en las esquinas, en diagonal)
    const e = !ZT[p + PZ + 1] || !ZT[p + PZ - 1] || !ZT[p - PZ + 1] ? 1 : Math.min(dn || 9, rt || 9);
    const h = hash2(ax >> 1, ay >> 1, s + 153), gl = GLINT[t];
    let lv = 0; // 0 su color; 1 algo más oscuro (+64); 2 más oscuro (+32); 3 claro (+96)
    if (up === BH + 1) { // bajo la orilla: su sombra y algún brillo contra ella
      if (h < 0.22) return gl[1];
      lv = 2;
    } else if (up === BH + 2 || (up === BH + 3 && h < 0.5) || lf === SX + 1) lv = 1;
    else if (e === 1) return b + 32; // oscuro contra la orilla
    else if (e === 2) return h < 0.35 ? gl[0] : h < 0.65 ? gl[1] : b + 96; // su brillo, a trozos
    else if (e <= 6 && e <= 2 + vnoise(ax / 5, ay / 5, s + 162) * 4.5) lv = 3; // más claro, de ancho irregular
    return b + (lv === 1 ? 64 : lv === 2 ? 32 : lv === 3 ? 96 : 0);
  }
  // Un píxel de la tierra a d px de un charco (cur: lo que ya tiene, el césped): encima de su orilla, un canto claro de
  // 2 px (como el de las mesetas encima de su pared) y un borde lima en los demás lados
  function dry(p, d, ax, ay, s, cur) {
    const RL = SU.ROLE;
    let f = -1;
    if (d <= 4) {
      const h = hash2(ax, ay, s + 143);
      if (ZT[p + PZ] || ZT[p + 2 * PZ]) f = ZT[p + PZ] && h < 0.25 ? RL.LIME2 : RL.LIME; // encima de su orilla: 2 px
      else if (ZT[p - PZ] || ZT[p - 1]) f = h < 0.25 ? RL.LIME2 : RL.LIME; // abajo y a la derecha del charco: 1 px
      else if (ZT[p + 1] || ZT[p + 2]) f = ZT[p + 1] && h < 0.3 ? RL.LIME2 : RL.LIME; // a su izquierda: 2 px
      else if (ZT[p - PZ - 1] || ZT[p - PZ + 1] || ZT[p + PZ - 1] || ZT[p + PZ + 1]) f = RL.LIME; // (las esquinas)
    }
    return f >= 0 ? f : cur;
  }
  // Los adornos de los charcos del sector (x0, y0), en casillas fijas al mundo: cada uno se decide mirando ZT y DZ2 en su
  // sitio, que cae dentro del margen (así es igual en los dos sectores que toca)
  function decor(x0, y0, s) {
    const P = POOL, PR = SU.PR;
    const at = (x, y) => (x - x0 + MZ) + (y - y0 + MZ) * PZ; // el píxel (x, y) del mundo en ZT
    const put = (x, y, v) => { const i = x - x0, j = y - y0; if (i >= 0 && i < S && j >= 0 && j < S) IDX[j * S + i] = v; };
    // recorre las casillas de c px cuyo sitio (al azar) cae a menos de 16 px del sector (lo más lejos que llega un adorno,
    // un grupo de nenúfares, es a 13 px; y lo que miran, dentro del margen): fn(x, y, h), su sitio y su azar
    const cells_ = (c, salt, prob, fn) => {
      for (let gy = Math.floor((y0 - 16) / c); gy <= Math.floor((y0 + S + 16) / c); gy++) for (let gx = Math.floor((x0 - 16) / c); gx <= Math.floor((x0 + S + 16) / c); gx++) {
        if (hash2(gx, gy, s + salt) > prob) continue;
        const x = gx * c + Math.floor(hash2(gx, gy, s + salt + 1) * c), y = gy * c + Math.floor(hash2(gx, gy, s + salt + 2) * c);
        if (x < x0 - 16 || x >= x0 + S + 16 || y < y0 - 16 || y >= y0 + S + 16) continue;
        fn(x, y, (k) => hash2(gx, gy, s + salt + 3 + k));
      }
    };
    // ¿Caben todos los píxeles del dibujo spr con su esquina en (x, y) en el líquido t, a más de m px de su orilla?
    const fits = (spr, x, y, t, m) => {
      for (let j = 0; j < spr.length; j++) for (let i = 0; i < spr[j].length; i++) {
        if (spr[j][i] === 255) continue;
        const q = at(x + i, y + j);
        if (ZT[q] !== t || dq(q) < m) return false;
      }
      return true;
    };
    const clearAbove = (x, y, t, n) => { for (let q = 1; q <= n; q++) if (ZT[at(x, y - q)] !== t) return false; return true; };
    const stamp = (spr, x, y) => { for (let j = 0; j < spr.length; j++) for (let i = 0; i < spr[j].length; i++) if (spr[j][i] !== 255) put(x + i, y + j, spr[j][i]); };
    // nenúfares (agua), en grupos de 1 a pads.n cerca de la orilla (a menos de pads.near px), con su sombra debajo y, a
    // veces, su flor
    cells_(P.pads.cell, 301, P.pads.p, (x, y, h) => {
      const q0 = at(x, y);
      if (ZT[q0] !== 1 || dq(q0) > P.pads.near) return;
      const L = SU.LIQ[1], n = 1 + Math.floor(h(0) * P.pads.n), done = [];
      for (let k = 0; k < n; k++) {
        const spr = SU.PADS[Math.floor(h(10 + k) * SU.PADS.length)], w = spr[0].length, hh = spr.length;
        const px = x + Math.round((h(20 + k) - 0.5) * 18) - (w >> 1), py = y + Math.round((h(30 + k) - 0.5) * 12) - (hh >> 1);
        if (done.some((b) => px < b[2] + 1 && px + w + 1 > b[0] && py < b[3] + 1 && py + hh + 1 > b[1])) continue; // (sin tocarse)
        if (!fits(spr, px, py, 1, 3) || !clearAbove(px + 2, py, 1, P.bank + 5)) continue;
        done.push([px, py, px + w, py + hh]);
        for (let i = 0; i < w; i++) { let j = hh - 1; while (j >= 0 && spr[j][i] === 255) j--; if (j < 0) continue; const yy = py + j + 1; if (ZT[at(px + i, yy)] === 1) put(px + i, yy, L.d[mod(yy, L.h) * L.w + mod(px + i, L.w)] + 32); }
        stamp(spr, px, py);
        if (h(40 + k) < P.pads.lotus) stamp(SU.LOTUS, px + 1 + Math.floor(h(50 + k) * (w - 4)), py - 1);
      }
    });
    // placas de costra flotando en la lava (de 2 a 3 elipses juntas, de hasta 13 × 7 px): roca con su luz arriba y su
    // sombra abajo y a la derecha, rodeada de lava enfriándose (más oscura)
    cells_(P.crust.cell, 311, P.crust.p, (x, y, h) => {
      const q0 = at(x, y);
      if (ZT[q0] !== 2 || dq(q0) < 12 || !clearAbove(x, y - 5, 2, P.bank + 3)) return;
      const E = [], m = 2 + Math.floor(h(0) * 2);
      for (let k = 0; k < m; k++) E.push([Math.round((h(1 + k) - 0.5) * 6), Math.round((h(4 + k) - 0.5) * 3), 2.4 + h(7 + k) * 2.2, 1.5 + h(10 + k) * 1.1]);
      const ins = (i, j) => { for (const e of E) if (((i - e[0]) / e[2]) ** 2 + ((j - e[1]) / e[3]) ** 2 <= 1) return true; return false; };
      const L = SU.LIQ[2];
      for (let j = -5; j <= 5; j++) for (let i = -8; i <= 8; i++) {
        const X = x + i, Y = y + j;
        if (ins(i, j)) put(X, Y, !ins(i, j - 1) ? PR.CR_L : !ins(i, j + 1) || !ins(i + 1, j) ? PR.CR_D : hash2(X, Y, s + 315) < 0.18 ? PR.CR_L : PR.CR);
        else if ((ins(i - 1, j) || ins(i + 1, j) || ins(i, j - 1) || ins(i, j + 1)) && ZT[at(X, Y)] === 2) put(X, Y, L.d[mod(Y, L.h) * L.w + mod(X, L.w)] + 32);
      }
    });
  }

  function scene(id) {
    const T = TUNE[id] || {}, density = T.density || DENSITY, arena = !!T.arena;
    // tipos de obstáculo de este escenario: los de KINDS, con sus pesos propios si los tiene (T.kinds)
    const KK = {}; for (const k in KINDS) KK[k] = T.kinds && T.kinds[k] ? Object.assign({}, KINDS[k], T.kinds[k]) : KINDS[k];
    // los colores de su suelo (cada papel de js/suelo.js, en 32 bits), con los de su temática (SUELOS)
    const PAL = SU.lut(SUELOS[id]);
    // MUNDOS DE CRISTAL (08-12-2026): con el estilo de mapas «Cristal» (el de serie: Ajustes → Gráficos), el suelo y los
    // elementos se dibujan con js/cristal.js en vez de en pixel art. Lo demás (dónde va cada cosa, sus tamaños y sus
    // colisiones) es lo mismo: solo cambia el dibujo. Se mira al pintar cada sector y al pedir cada dibujo
    const CR = () => !!(SS.Cristal && SS.Cristal.on());

    // ---- Elementos: cada uno es un tipo de PROPS (dibujo a su resolución, con su caja) ----
    // Desde la noche del 08-12-2026, dos juegos, cada uno con sus tipos, sus pesos y su densidad: los de pixel art de
    // siempre (PIX) y los de los Mundos de cristal (su propio catálogo, diseñado aparte: js/cristal-elementos.js). El
    // generador de abajo usa el del estilo de mapas de ahora (cfg). (Del 08-12-2026 a esa noche, en cristal se veía una
    // versión de cristal de cada dibujo de pixel art: _retirado/elementos-cristal-primeros/)
    // Pixel art de tools/pack-elementos.ps1 (js/data/elementos.js), cada uno ya a su tamaño (k: px del juego por píxel del
    // dibujo), que se dibuja sin suavizar. brk: rompible (ver MEDIUM_AREA)
    const ITEMS = (SS.TERRAIN_ELEMENTS || {})[id] || [];
    const byKind = {};
    for (const it of ITEMS) {
      const k = KK[it.kind], sc = it.k, spr = img(it.src);
      spr.ax = it.ax; spr.ay = it.ay; spr.k = sc;
      const box = k.trunk ? [-k.trunk, -k.depthPx, k.trunk, 0]
        : [(-it.ax + it.w * k.side) * sc, -it.h * k.depth * sc, (it.w - it.ax - it.w * k.side) * sc, 0];
      const brk = !k.flat && it.w * sc * it.h * sc <= MEDIUM_AREA;
      SS.PROPS[id + '_' + it.id] = k.flat ? { spr: () => spr, box: null, flat: true, kind: it.kind }
        : { spr: () => spr, box: [box.map((v) => Math.round(v))], sw: k.sw ? it.w * sc * k.sw : undefined, kind: it.kind, brk, gw: it.w * sc, gh: it.h * sc };
      it.gw = it.w * sc; // ancho en px del juego (para poner los postes en fila)
      (byKind[it.kind] = byKind[it.kind] || []).push(it);
    }
    // tipos de obstáculo y de decoración plana de un juego
    const kindsOf = (KX, BX) => ({ solid: Object.keys(KX).filter((k) => BX[k] && !KX[k].flat), flats: Object.keys(KX).filter((k) => BX[k] && KX[k].flat) });
    const PIX = Object.assign({ KK, byKind, density, one: !!T.one, flatK: FLAT_K * (T.flat || 1) }, kindsOf(KK, byKind));
    // los de cristal: su catálogo (la primera vez que hace falta), con sus tipos (pesos, grandes, filas, planos) y un
    // PROPS por variante («<escenario>_g_<id><n>»), dibujado la primera vez que se pide
    let GLS = null;
    function glassCfg() {
      if (GLS) return GLS;
      const cat = SS.Cristal && SS.Cristal.catalog ? SS.Cristal.catalog(id) : null;
      if (!cat) return (GLS = PIX);
      const KG = {}, BG = {};
      for (const e of cat.items) {
        KG[e.kind] = { grass: e.grass || 0, dirt: e.dirt || 0, big: !!e.big, row: e.row, flat: !!e.flat, freq: e.freq || 0 };
        const it = { id: 'g_' + e.key, gw: e.w, kind: e.kind };
        let cv = null; const spr = () => cv || (cv = SS.Cristal.element(id, e));
        SS.PROPS[id + '_' + it.id] = e.flat ? { spr, box: null, flat: true, kind: e.kind }
          : { spr, box: [e.box], sw: e.sw, kind: e.kind, brk: !!e.brk, gw: e.w, gh: e.h };
        (BG[e.kind] = BG[e.kind] || []).push(it);
      }
      return (GLS = Object.assign({ KK: KG, byKind: BG, density: cat.density, one: cat.one, flatK: FLAT_K * cat.flatK }, kindsOf(KG, BG)));
    }
    const cfg = () => (CR() ? glassCfg() : PIX);

    // ---- Pintado de un sector: el césped (SU.grass), los charcos y las mesetas (en papeles, IDX) y luego sus colores.
    // En un mundo cerrado (la arena), además, su borde ----
    function paint(world, cx, cy) {
      if (CR()) return SS.Cristal.ground(world, cx, cy, id, GEO, arena); // (Mundos de cristal)
      const s = world.seed, x0 = cx * CP, y0 = cy * CP;
      SU.grass(IDX, S, x0, y0, s);
      if (!world.bound) {
        const zones = zoneMask(world, x0, y0);
        if (zones) pools(x0, y0, s);
        if (highMask(world, x0, y0)) cliffs(x0, y0);
      }
      for (let k = 0; k < IDX.length; k++) BUF[k] = PAL[IDX[k]];
      if (world.bound) bound(world, x0, y0, x0, y0, arena);
      return toCanvas();
    }

    // ---- Obstáculos generados: como mucho uno por celda de G px, según la zona de su sitio (field) ----
    // ¿Se puede poner algo de ancho w con los pies en (x, y)? Ni en una meseta (también su cara de arriba) ni en un charco
    const freeAt = (world, x, y, w) => !highAt(world, x, y) && !highAt(world, x - w / 2, y) && !highAt(world, x + w / 2, y) && !zoneAt(world, x, y) && !zoneAt(world, x - w / 2, y) && !zoneAt(world, x + w / 2, y) && !zoneAt(world, x, y - 10);
    function raw(world, gx, gy) {
      const s = world.seed, mx = gx * G + G / 2, my = gy * G + G / 2, C = cfg();
      if (cheb(world, mx, my) < CLEAR) return null; // sitio libre para aparecer
      if (arena && cheb(world, mx, my) > world.bound - ARENA.RING_IN) return null; // solo dentro de la arena
      if (hash2(gx, gy, s + 32) > (0.18 + 0.36 * vnoise(gx / 5, gy / 5, s + 31)) * C.density) return null; // zonas más y menos pobladas
      const x = gx * G + 10 + hash2(gx, gy, s + 33) * (G - 20), y = gy * G + 14 + hash2(gx, gy, s + 34) * (G - 20);
      const where = C.one || field(world, x, y) > 0.5 ? 'dirt' : 'grass';
      let tot = 0; for (const k of C.solid) tot += C.KK[k][where];
      let r = hash2(gx, gy, s + 35) * tot, kind = null;
      for (const k of C.solid) if ((r -= C.KK[k][where]) <= 0) { kind = k; break; }
      if (!kind) return null;
      const list = C.byKind[kind], it = list[Math.floor(hash2(gx, gy, s + 36) * list.length)], row = C.KK[kind].row;
      if (!row) return freeAt(world, x, y, it.gw) ? { it, kind, x, y, m: 1, step: 0, w: it.gw } : null;
      const ro = row === true ? { step: 1.45, n: [2, 3] } : row, m = hash2(gx, gy, s + 37) < 0.65 ? ro.n[1] : ro.n[0], step = it.gw * ro.step;
      const w = row === true ? it.gw : it.gw + step * (m - 1);
      return freeAt(world, x, y, it.gw + step * (m - 1)) ? { it, kind, x, y, m, step, w } : null;
    }
    function cell(world, gx, gy) {
      const KX = cfg().KK, p = raw(world, gx, gy); if (!p || !KX[p.kind].big) return p;
      // dos grandes no se pegan: si la celda de la izquierda o una de arriba tiene otro grande cerca, esta se queda vacía
      for (const [dx, dy] of NEIGH) {
        const q = raw(world, gx + dx, gy + dy);
        if (!q || !KX[q.kind].big || (Math.abs(dx) > 1 && Math.max(p.w, q.w) <= WIDE)) continue;
        if (Math.abs(q.x - p.x) < Math.max(80, (q.w + p.w) / 2) && Math.abs(q.y - p.y) < 56) return null;
      }
      return p;
    }
    // Decoración plana de una celda (aparte de los obstáculos): como mucho una, con la probabilidad de cada tipo según
    // el material de su sitio (KINDS[k].freq por su grass / dirt, × FLAT_K)
    function deco(world, gx, gy) {
      const C = cfg();
      if (!C.flats.length) return null;
      const s = world.seed, x = gx * G + hash2(gx, gy, s + 41) * G, y = gy * G + hash2(gx, gy, s + 42) * G;
      if (arena) { const d = cheb(world, x, y); if (d > world.bound - 24 || d < 100) return null; }
      const where = C.one || field(world, x, y) > 0.5 ? 'dirt' : 'grass';
      let r = hash2(gx, gy, s + 43);
      for (const k of C.flats) if ((r -= C.KK[k].freq * C.KK[k][where] * C.flatK) < 0) { const list = C.byKind[k], it = list[Math.floor(hash2(gx, gy, s + 44) * list.length)]; return freeAt(world, x, y, it.gw) ? { it, x, y } : null; }
      return null;
    }
    // Arena: el emblema del centro y lo que va en su borde (la puerta arriba y el resto repartido por el perímetro del
    // cuadrado, cada RING_GAP px, en el sentido de las agujas del reloj), una vez por mundo. Los del borde llevan ring: no
    // se rompen (son el marco de la arena; ver updateBreakables en js/game.js)
    // (perim: el punto del perímetro del cuadrado de lado 2r a s px de la mitad de su lado de arriba)
    const perim = (s, r) => { s = mod(s + r, 8 * r); const side = Math.floor(s / (2 * r)), f = s - side * 2 * r - r; return side === 0 ? [f, -r] : side === 1 ? [r, f] : side === 2 ? [-f, r] : [-r, -f]; };
    function arenaItems(world) {
      if (world._ring) return world._ring;
      const BK = cfg().byKind, o = world.origin, Rr = world.bound - 14, out = [], pick = (kind, i) => (BK[kind] ? id + '_' + BK[kind][i % BK[kind].length].id : null);
      if (BK.emblema) out.push({ t: pick('emblema', 0), x: o.x, y: o.y });
      let gap = 0;
      if (BK.portico) { const g = BK.portico[0]; out.push({ t: id + '_' + g.id, x: o.x, y: Math.round(o.y - Rr + 10), ring: true }); gap = g.gw / 2 + 26; }
      const span = 8 * Rr - gap * 2, n = Math.max(4, Math.round(span / ARENA.RING_GAP));
      for (let i = 0; i < n; i++) {
        const [x, y] = perim(gap + ((i + 0.5) / n) * span, Rr), kind = ARENA.CYCLE[i % ARENA.CYCLE.length];
        const t = pick(kind, kind === 'estatua' ? (x < 0 ? 0 : 1) : Math.floor(i / ARENA.CYCLE.length));
        if (t) out.push({ t, x: Math.round(o.x + x), y: Math.round(o.y + y), ring: true });
      }
      return (world._ring = out);
    }
    // Objetos de un sector: los del borde de la arena que caen en él, los generados y la decoración plana
    function props(world, cx, cy, out) {
      if (arena && world.bound) for (const it of arenaItems(world)) if (Math.floor(it.x / CP) === cx && Math.floor(it.y / CP) === cy) out.push(it);
      const g0x = (cx * CP) / G, g0y = (cy * CP) / G, n = CP / G, s = world.seed;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const gx = g0x + i, gy = g0y + j, p = cell(world, gx, gy); if (!p) continue;
        if (p.m === 1) { out.push({ t: id + '_' + p.it.id, x: Math.round(p.x), y: Math.round(p.y) }); continue; }
        const list = cfg().byKind[p.kind];
        for (let k = 0; k < p.m; k++) out.push({ t: id + '_' + list[Math.floor(hash2(gx * 3 + k, gy, s + 38) * list.length)].id, x: Math.round(p.x + (k - (p.m - 1) / 2) * p.step), y: Math.round(p.y) });
      }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = deco(world, g0x + i, g0y + j); if (d) out.push({ t: id + '_' + d.it.id, x: Math.round(d.x), y: Math.round(d.y) }); }
    }

    const bgPixel = '#' + (((PAL[0] & 255) << 16) | (PAL[0] & 0xff00) | ((PAL[0] >>> 16) & 255)).toString(16).padStart(6, '0');
    return {
      bound: T.arena || 0, // la arena: su radio (el mundo lo usa si la partida no le da otro)
      // color de fondo (la base del césped: lo que se ve un instante donde aún no se ha pintado el suelo; en cristal, la
      // del suelo de su escenario)
      get bg() { return CR() ? SS.Cristal.bg(id) : bgPixel; },
      clouds: true,
      terrain: {
        paint, field, props, cells,
        groundAt: (world, x, y) => (field(world, x, y) > 0.5 ? 'llano' : 'cesped'),
      },
    };
  }

  // Lo que js/cristal.js necesita para pintar el suelo de cristal con las mismas formas (08-12-2026): las mesetas (sus
  // bloques), los charcos y lagos, el tipo de zona (field), la red de caminos y el marco de la arena
  const GEO = { highBlock, poolsIn, field, B, H: HIGH.H, road: HIGH.road, roadW: HIGH.roadW, arenaW: ARENA.W, arenaBlock: ARENA.BLOCK, mod };
  // cada escenario de SUELOS es un bioma con su nombre (el que usan SS.TERRAINS y SS.FINAL_TERRAIN)
  for (const id in SUELOS) { curSc = id; SS.BIOMES[id] = scene(id); curSc = null; }
  // (Del 05-12-2026 por la tarde a esa noche, también add(id, im), con el que el Santuario Celestial ilustrado apuntaba
  // sus imágenes: en _retirado/santuario-ilustrado/)
  SS.Terrain = { load, loaded, ready, KINDS, K, ZONE_ID, HIGH };
})();
