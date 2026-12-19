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

  // ---- Shenlong, con su gorro de Papá Noel (desde el 18-12-2026; desde el 19-12, solo en la Navidad: Sergio, «quiero que
  // el gorro de Shenlong también salga solo durante este evento»): su hoja con el gorro en todos sus fotogramas, que
  // sustituye a la de siempre (js/data/bosssheets.js), y su icono (Ranking). Los hace tools/gorro-shenlong.py ----
  // <shenlong-gorro>
  const SHENLONG = { src: 'assets/eventos/navidad/shenron-gorro.png', pad: 2, gorro: true, names: ['idle-1', 'spawn-2', 'spawn-3', 'spawn-4', 'spawn-5', 'spawn-6', 'spawn-7', 'spawn-8', 'spawn-9', 'spawn-10', 'spawn-11', 'spawn-12', 'spawn-13', 'spawn-14', 'spawn-15', 'spawn-16', 'spawn-17', 'spawn-18', 'spawn-19', 'spawn-20', 'spawn-21', 'spawn-22', 'spawn-23', 'spawn-24', 'spawn-25', 'spawn-26', 'spawn-27', 'spawn-28', 'spawn-29', 'walk-1', 'walk-2', 'walk-3', 'walk-4', 'walk-5', 'walk-6', 'walk-7', 'walk-8', 'punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], rows: [
    [[0, 0, 89, 121, 44, 113, 86, 83], [91, 0, 94, 111, 49, 107, 91, 59], [187, 0, 123, 95, 63, 99, 120, 39], [312, 0, 109, 100, 56, 101, 106, 33], [423, 0, 119, 105, 59, 105, 116, 43], [544, 0, 109, 102, 53, 103, 106, 60], [655, 0, 123, 95, 60, 99, 120, 61], [780, 0, 93, 115, 45, 111, 90, 71]],
    [[0, 123, 1, 1, 0, 0, 0, 0], [3, 123, 1, 1, 0, 0, 0, 0], [6, 123, 1, 1, 0, 0, 0, 0], [9, 123, 1, 1, 0, 0, 0, 0], [12, 123, 119, 116, 58, 116, 116, 44], [133, 123, 1, 1, 0, 0, 0, 0], [136, 123, 1, 1, 0, 0, 0, 0], [139, 123, 1, 1, 0, 0, 0, 0]],
    [[0, 241, 1, 1, 0, 0, 0, 0], [3, 241, 1, 1, 0, 0, 0, 0], [6, 241, 1, 1, 0, 0, 0, 0], [9, 241, 1, 1, 0, 0, 0, 0], [12, 241, 114, 144, 59, 142, 111, 56], [128, 241, 1, 1, 0, 0, 0, 0], [131, 241, 1, 1, 0, 0, 0, 0], [134, 241, 1, 1, 0, 0, 0, 0]],
    [[0, 387, 1, 1, 0, 0, 0, 0], [3, 387, 1, 1, 0, 0, 0, 0], [6, 387, 1, 1, 0, 0, 0, 0], [9, 387, 1, 1, 0, 0, 0, 0], [12, 387, 87, 135, 44, 135, 84, 26], [101, 387, 1, 1, 0, 0, 0, 0], [104, 387, 1, 1, 0, 0, 0, 0], [107, 387, 1, 1, 0, 0, 0, 0]],
    [[0, 524, 1, 1, 0, 0, 0, 0], [3, 524, 1, 1, 0, 0, 0, 0], [6, 524, 1, 1, 0, 0, 0, 0], [9, 524, 1, 1, 0, 0, 0, 0], [12, 524, 57, 104, 25, 135, 54, 21], [71, 524, 1, 1, 0, 0, 0, 0], [74, 524, 1, 1, 0, 0, 0, 0], [77, 524, 1, 1, 0, 0, 0, 0]],
    [[0, 630, 1, 1, 0, 0, 0, 0], [3, 630, 1, 1, 0, 0, 0, 0], [6, 630, 1, 1, 0, 0, 0, 0], [9, 630, 1, 1, 0, 0, 0, 0], [12, 630, 16, 58, 4, 135, 11, 33], [30, 630, 1, 1, 0, 0, 0, 0], [33, 630, 1, 1, 0, 0, 0, 0], [36, 630, 1, 1, 0, 0, 0, 0]],
    [[0, 690, 1, 1, 0, 0, 0, 0], [3, 690, 1, 1, 0, 0, 0, 0], [6, 690, 1, 1, 0, 0, 0, 0], [9, 690, 1, 1, 0, 0, 0, 0], [12, 690, 14, 24, 7, 135, 11, 15], [28, 690, 1, 1, 0, 0, 0, 0], [31, 690, 1, 1, 0, 0, 0, 0], [34, 690, 1, 1, 0, 0, 0, 0]],
    [[0, 716, 1, 1, 0, 0, 0, 0], [3, 716, 1, 1, 0, 0, 0, 0], [6, 716, 1, 1, 0, 0, 0, 0], [9, 716, 1, 1, 0, 0, 0, 0], [12, 716, 1, 1, 0, 0, 0, 0], [15, 716, 1, 1, 0, 0, 0, 0], [18, 716, 1, 1, 0, 0, 0, 0], [21, 716, 1, 1, 0, 0, 0, 0]],
    [[0, 719, 1, 1, 0, 0, 0, 0], [3, 719, 1, 1, 0, 0, 0, 0], [6, 719, 1, 1, 0, 0, 0, 0], [9, 719, 1, 1, 0, 0, 0, 0], [12, 719, 48, 16, 22, 135, 29, 12], [62, 719, 1, 1, 0, 0, 0, 0], [65, 719, 1, 1, 0, 0, 0, 0], [68, 719, 1, 1, 0, 0, 0, 0]],
    [[0, 737, 1, 1, 0, 0, 0, 0], [3, 737, 1, 1, 0, 0, 0, 0], [6, 737, 1, 1, 0, 0, 0, 0], [9, 737, 1, 1, 0, 0, 0, 0], [12, 737, 76, 62, 36, 144, 69, 32], [90, 737, 1, 1, 0, 0, 0, 0], [93, 737, 1, 1, 0, 0, 0, 0], [96, 737, 1, 1, 0, 0, 0, 0]],
    [[0, 801, 1, 1, 0, 0, 0, 0], [3, 801, 1, 1, 0, 0, 0, 0], [6, 801, 1, 1, 0, 0, 0, 0], [9, 801, 1, 1, 0, 0, 0, 0], [12, 801, 82, 85, 39, 135, 79, 36], [96, 801, 1, 1, 0, 0, 0, 0], [99, 801, 1, 1, 0, 0, 0, 0], [102, 801, 1, 1, 0, 0, 0, 0]],
    [[0, 888, 1, 1, 0, 0, 0, 0], [3, 888, 1, 1, 0, 0, 0, 0], [6, 888, 1, 1, 0, 0, 0, 0], [9, 888, 1, 1, 0, 0, 0, 0], [12, 888, 82, 111, 39, 135, 79, 61], [96, 888, 1, 1, 0, 0, 0, 0], [99, 888, 1, 1, 0, 0, 0, 0], [102, 888, 1, 1, 0, 0, 0, 0]],
    [[0, 1001, 1, 1, 0, 0, 0, 0], [3, 1001, 1, 1, 0, 0, 0, 0], [6, 1001, 1, 1, 0, 0, 0, 0], [9, 1001, 1, 1, 0, 0, 0, 0], [12, 1001, 93, 122, 47, 135, 90, 74], [107, 1001, 1, 1, 0, 0, 0, 0], [110, 1001, 1, 1, 0, 0, 0, 0], [113, 1001, 1, 1, 0, 0, 0, 0]],
    [[0, 1125, 1, 1, 0, 0, 0, 0], [3, 1125, 1, 1, 0, 0, 0, 0], [6, 1125, 1, 1, 0, 0, 0, 0], [9, 1125, 1, 1, 0, 0, 0, 0], [12, 1125, 105, 115, 57, 126, 102, 77], [119, 1125, 1, 1, 0, 0, 0, 0], [122, 1125, 1, 1, 0, 0, 0, 0], [125, 1125, 1, 1, 0, 0, 0, 0]],
    [[0, 1242, 1, 1, 0, 0, 0, 0], [3, 1242, 1, 1, 0, 0, 0, 0], [6, 1242, 1, 1, 0, 0, 0, 0], [9, 1242, 1, 1, 0, 0, 0, 0], [12, 1242, 116, 89, 55, 102, 113, 61], [130, 1242, 1, 1, 0, 0, 0, 0], [133, 1242, 1, 1, 0, 0, 0, 0], [136, 1242, 1, 1, 0, 0, 0, 0]],
    [[0, 1333, 1, 1, 0, 0, 0, 0], [3, 1333, 1, 1, 0, 0, 0, 0], [6, 1333, 1, 1, 0, 0, 0, 0], [9, 1333, 1, 1, 0, 0, 0, 0], [12, 1333, 120, 91, 58, 97, 117, 41], [134, 1333, 1, 1, 0, 0, 0, 0], [137, 1333, 1, 1, 0, 0, 0, 0], [140, 1333, 1, 1, 0, 0, 0, 0]],
    [[0, 1426, 1, 1, 0, 0, 0, 0], [3, 1426, 1, 1, 0, 0, 0, 0], [6, 1426, 1, 1, 0, 0, 0, 0], [9, 1426, 1, 1, 0, 0, 0, 0], [12, 1426, 119, 105, 59, 105, 116, 43], [133, 1426, 1, 1, 0, 0, 0, 0], [136, 1426, 1, 1, 0, 0, 0, 0], [139, 1426, 1, 1, 0, 0, 0, 0]],
    [[0, 1533, 1, 1, 0, 0, 0, 0], [3, 1533, 1, 1, 0, 0, 0, 0], [6, 1533, 1, 1, 0, 0, 0, 0], [9, 1533, 1, 1, 0, 0, 0, 0], [12, 1533, 119, 105, 59, 105, 116, 43], [133, 1533, 1, 1, 0, 0, 0, 0], [136, 1533, 1, 1, 0, 0, 0, 0], [139, 1533, 1, 1, 0, 0, 0, 0]],
    [[0, 1640, 1, 1, 0, 0, 0, 0], [3, 1640, 1, 1, 0, 0, 0, 0], [6, 1640, 1, 1, 0, 0, 0, 0], [9, 1640, 1, 1, 0, 0, 0, 0], [12, 1640, 119, 105, 59, 105, 116, 43], [133, 1640, 1, 1, 0, 0, 0, 0], [136, 1640, 1, 1, 0, 0, 0, 0], [139, 1640, 1, 1, 0, 0, 0, 0]],
    [[0, 1747, 1, 1, 0, 0, 0, 0], [3, 1747, 1, 1, 0, 0, 0, 0], [6, 1747, 1, 1, 0, 0, 0, 0], [9, 1747, 1, 1, 0, 0, 0, 0], [12, 1747, 119, 105, 59, 105, 116, 43], [133, 1747, 1, 1, 0, 0, 0, 0], [136, 1747, 1, 1, 0, 0, 0, 0], [139, 1747, 1, 1, 0, 0, 0, 0]],
    [[0, 1854, 1, 1, 0, 0, 0, 0], [3, 1854, 1, 1, 0, 0, 0, 0], [6, 1854, 1, 1, 0, 0, 0, 0], [9, 1854, 1, 1, 0, 0, 0, 0], [12, 1854, 119, 105, 59, 105, 116, 43], [133, 1854, 1, 1, 0, 0, 0, 0], [136, 1854, 1, 1, 0, 0, 0, 0], [139, 1854, 1, 1, 0, 0, 0, 0]],
    [[0, 1961, 1, 1, 0, 0, 0, 0], [3, 1961, 1, 1, 0, 0, 0, 0], [6, 1961, 1, 1, 0, 0, 0, 0], [9, 1961, 1, 1, 0, 0, 0, 0], [12, 1961, 119, 105, 59, 105, 116, 43], [133, 1961, 1, 1, 0, 0, 0, 0], [136, 1961, 1, 1, 0, 0, 0, 0], [139, 1961, 1, 1, 0, 0, 0, 0]],
    [[0, 2068, 1, 1, 0, 0, 0, 0], [3, 2068, 1, 1, 0, 0, 0, 0], [6, 2068, 1, 1, 0, 0, 0, 0], [9, 2068, 1, 1, 0, 0, 0, 0], [12, 2068, 119, 105, 59, 105, 116, 43], [133, 2068, 1, 1, 0, 0, 0, 0], [136, 2068, 1, 1, 0, 0, 0, 0], [139, 2068, 1, 1, 0, 0, 0, 0]],
    [[0, 2175, 1, 1, 0, 0, 0, 0], [3, 2175, 1, 1, 0, 0, 0, 0], [6, 2175, 1, 1, 0, 0, 0, 0], [9, 2175, 1, 1, 0, 0, 0, 0], [12, 2175, 119, 105, 59, 105, 116, 43], [133, 2175, 1, 1, 0, 0, 0, 0], [136, 2175, 1, 1, 0, 0, 0, 0], [139, 2175, 1, 1, 0, 0, 0, 0]],
    [[0, 2282, 1, 1, 0, 0, 0, 0], [3, 2282, 1, 1, 0, 0, 0, 0], [6, 2282, 1, 1, 0, 0, 0, 0], [9, 2282, 1, 1, 0, 0, 0, 0], [12, 2282, 119, 105, 59, 105, 116, 43], [133, 2282, 1, 1, 0, 0, 0, 0], [136, 2282, 1, 1, 0, 0, 0, 0], [139, 2282, 1, 1, 0, 0, 0, 0]],
    [[0, 2389, 1, 1, 0, 0, 0, 0], [3, 2389, 1, 1, 0, 0, 0, 0], [6, 2389, 1, 1, 0, 0, 0, 0], [9, 2389, 1, 1, 0, 0, 0, 0], [12, 2389, 119, 105, 59, 105, 116, 43], [133, 2389, 1, 1, 0, 0, 0, 0], [136, 2389, 1, 1, 0, 0, 0, 0], [139, 2389, 1, 1, 0, 0, 0, 0]],
    [[0, 2496, 1, 1, 0, 0, 0, 0], [3, 2496, 1, 1, 0, 0, 0, 0], [6, 2496, 1, 1, 0, 0, 0, 0], [9, 2496, 1, 1, 0, 0, 0, 0], [12, 2496, 119, 105, 59, 105, 116, 43], [133, 2496, 1, 1, 0, 0, 0, 0], [136, 2496, 1, 1, 0, 0, 0, 0], [139, 2496, 1, 1, 0, 0, 0, 0]],
    [[0, 2603, 1, 1, 0, 0, 0, 0], [3, 2603, 1, 1, 0, 0, 0, 0], [6, 2603, 1, 1, 0, 0, 0, 0], [9, 2603, 1, 1, 0, 0, 0, 0], [12, 2603, 119, 105, 59, 105, 116, 43], [133, 2603, 1, 1, 0, 0, 0, 0], [136, 2603, 1, 1, 0, 0, 0, 0], [139, 2603, 1, 1, 0, 0, 0, 0]],
    [[0, 2710, 1, 1, 0, 0, 0, 0], [3, 2710, 1, 1, 0, 0, 0, 0], [6, 2710, 1, 1, 0, 0, 0, 0], [9, 2710, 1, 1, 0, 0, 0, 0], [12, 2710, 119, 105, 59, 105, 116, 43], [133, 2710, 1, 1, 0, 0, 0, 0], [136, 2710, 1, 1, 0, 0, 0, 0], [139, 2710, 1, 1, 0, 0, 0, 0]],
    [[0, 2817, 89, 120, 45, 115, 86, 82], [91, 2817, 94, 111, 52, 106, 91, 59], [187, 2817, 123, 95, 67, 99, 120, 39], [312, 2817, 109, 100, 58, 100, 106, 33], [423, 2817, 119, 104, 59, 108, 116, 42], [544, 2817, 109, 102, 52, 102, 106, 60], [655, 2817, 123, 95, 56, 99, 120, 61], [780, 2817, 94, 115, 42, 110, 91, 71]],
    [[0, 2939, 89, 125, 44, 117, 86, 88], [91, 2939, 95, 112, 54, 106, 92, 59], [188, 2939, 126, 95, 68, 99, 123, 43], [316, 2939, 107, 102, 58, 100, 104, 36], [425, 2939, 119, 108, 59, 109, 116, 44], [546, 2939, 107, 104, 50, 102, 104, 60], [655, 2939, 126, 95, 58, 99, 123, 63], [783, 2939, 95, 116, 40, 110, 92, 71]],
    [[0, 3066, 88, 127, 43, 117, 85, 88], [90, 3066, 100, 109, 54, 106, 97, 52], [192, 3066, 129, 95, 68, 99, 126, 42], [323, 3066, 109, 101, 58, 100, 106, 40], [434, 3066, 119, 108, 59, 108, 116, 44], [555, 3066, 109, 102, 52, 101, 106, 59], [666, 3066, 129, 95, 61, 99, 126, 65], [797, 3066, 100, 113, 46, 110, 97, 71]],
    [[0, 3195, 89, 122, 43, 114, 86, 85], [91, 3195, 101, 104, 52, 106, 98, 55], [194, 3195, 131, 95, 68, 99, 128, 42], [327, 3195, 110, 103, 58, 101, 107, 37], [439, 3195, 118, 111, 58, 108, 115, 44], [559, 3195, 110, 103, 53, 101, 107, 59], [671, 3195, 131, 95, 63, 99, 128, 65], [804, 3195, 101, 108, 50, 110, 98, 71]],
    [[0, 3319, 90, 115, 44, 110, 87, 74], [92, 3319, 103, 104, 50, 106, 100, 57], [197, 3319, 129, 96, 65, 99, 126, 42], [328, 3319, 113, 100, 58, 102, 110, 57], [443, 3319, 117, 111, 57, 107, 114, 43], [562, 3319, 113, 100, 56, 102, 110, 60], [677, 3319, 129, 96, 64, 99, 126, 64], [808, 3319, 103, 108, 54, 110, 100, 81]],
    [[0, 3436, 94, 116, 48, 108, 91, 73], [96, 3436, 110, 109, 56, 106, 107, 62], [208, 3436, 128, 99, 63, 99, 125, 39], [338, 3436, 120, 99, 58, 101, 117, 25], [460, 3436, 117, 109, 57, 106, 114, 42], [579, 3436, 120, 101, 63, 103, 117, 61], [701, 3436, 128, 99, 65, 99, 125, 61], [831, 3436, 110, 113, 54, 110, 107, 94]],
    [[0, 3554, 91, 118, 45, 108, 88, 72], [93, 3554, 100, 111, 52, 106, 97, 64], [195, 3554, 129, 95, 63, 99, 126, 35], [326, 3554, 119, 99, 58, 101, 116, 26], [447, 3554, 123, 107, 61, 107, 120, 42], [572, 3554, 119, 101, 62, 103, 116, 61], [693, 3554, 129, 95, 66, 99, 126, 61], [824, 3554, 100, 115, 48, 110, 97, 94]],
    [[0, 3674, 94, 119, 48, 110, 91, 74], [96, 3674, 93, 111, 48, 106, 90, 62], [191, 3674, 128, 95, 65, 99, 125, 35], [321, 3674, 115, 98, 58, 100, 112, 26], [438, 3674, 122, 104, 61, 108, 119, 41], [562, 3674, 115, 100, 58, 102, 112, 60], [679, 3674, 128, 95, 63, 99, 125, 60], [809, 3674, 93, 115, 44, 110, 90, 76]],
    [[0, 3795, 93, 112, 50, 107, 90, 62], [95, 3795, 93, 112, 50, 107, 90, 62], [190, 3795, 122, 96, 63, 100, 119, 40], [314, 3795, 104, 102, 56, 102, 101, 37], [420, 3795, 113, 100, 56, 100, 110, 39], [535, 3795, 104, 104, 48, 104, 101, 61], [641, 3795, 122, 96, 59, 100, 119, 62], [765, 3795, 93, 116, 43, 111, 90, 71]],
    [[0, 3913, 90, 114, 50, 108, 87, 68], [92, 3913, 90, 114, 50, 108, 87, 68], [184, 3913, 118, 96, 64, 100, 115, 39], [304, 3913, 95, 105, 57, 104, 92, 55], [401, 3913, 103, 92, 52, 92, 100, 33], [506, 3913, 95, 106, 38, 105, 92, 62], [603, 3913, 118, 96, 54, 100, 115, 62], [723, 3913, 90, 117, 40, 111, 87, 71]],
    [[0, 4032, 88, 115, 51, 108, 85, 72], [90, 4032, 88, 115, 51, 108, 85, 72], [180, 4032, 112, 97, 64, 101, 109, 40], [294, 4032, 90, 108, 58, 106, 87, 68], [386, 4032, 112, 95, 50, 90, 109, 52], [500, 4032, 90, 110, 32, 108, 87, 61], [592, 4032, 112, 97, 48, 101, 109, 63], [706, 4032, 88, 118, 37, 111, 85, 71]],
    [[0, 4152, 89, 115, 53, 108, 86, 83], [91, 4152, 89, 115, 53, 108, 86, 83], [182, 4152, 104, 97, 65, 101, 101, 42], [288, 4152, 91, 108, 59, 106, 88, 70], [381, 4152, 112, 96, 50, 90, 109, 54], [495, 4152, 91, 110, 32, 108, 88, 59], [588, 4152, 104, 97, 39, 101, 101, 63], [694, 4152, 89, 119, 36, 112, 86, 71]],
    [[0, 4273, 124, 107, 58, 101, 121, 32], [126, 4273, 124, 107, 58, 101, 121, 32], [252, 4273, 140, 83, 67, 87, 137, 28], [394, 4273, 122, 99, 53, 93, 119, 43], [518, 4273, 105, 92, 52, 92, 102, 41], [625, 4273, 122, 99, 69, 93, 119, 50], [749, 4273, 140, 84, 73, 88, 137, 50], [891, 4273, 124, 111, 66, 105, 121, 61]],
    [[0, 4386, 116, 107, 46, 100, 113, 32], [118, 4386, 116, 107, 46, 100, 113, 32], [236, 4386, 138, 83, 62, 87, 135, 29], [376, 4386, 121, 94, 54, 93, 118, 44], [499, 4386, 113, 100, 56, 100, 110, 41], [614, 4386, 121, 94, 67, 93, 118, 50], [737, 4386, 138, 84, 76, 88, 135, 50], [877, 4386, 116, 111, 70, 104, 113, 65]],
    [[0, 4499, 115, 97, 47, 100, 112, 34], [117, 4499, 115, 97, 47, 100, 112, 34], [234, 4499, 136, 84, 62, 88, 133, 29], [372, 4499, 119, 92, 54, 94, 116, 43], [493, 4499, 119, 104, 59, 104, 116, 45], [614, 4499, 119, 92, 65, 94, 116, 50], [735, 4499, 136, 86, 74, 90, 133, 52], [873, 4499, 115, 101, 68, 104, 112, 70]],
    [[0, 4605, 107, 105, 48, 105, 104, 55], [109, 4605, 107, 105, 48, 105, 104, 55], [218, 4605, 127, 92, 63, 96, 124, 40], [347, 4605, 121, 98, 56, 99, 118, 38], [470, 4605, 119, 105, 59, 105, 116, 43], [591, 4605, 121, 100, 65, 101, 118, 58], [714, 4605, 127, 92, 64, 96, 124, 58], [843, 4605, 107, 110, 59, 110, 104, 71]]
  ] };
  // </shenlong-gorro>
  if (SS.BOSS_SHEETS) SS.BOSS_SHEETS.shenron = SHENLONG;
  E.iconoShenlong = 'assets/eventos/navidad/shenron-icono-gorro.png';

  // ---- El marco de perfil de Navidad (19-12-2026, Sergio: «Añade también durante esta época un marco en el perfil
  // navideño»): una corona de abeto con nieve, acebo, luces que parpadean, estrella y lazo (tools/navidad-marco.py). Solo
  // se puede elegir durante el evento, para todos; sale en su propio grupo, el primero de la pestaña Marco (ev: su
  // nombre). Si alguien lo lleva puesto cuando acaba, vuelve al de siempre (SS.pfId, js/data/perfil.js) ----
  if (SS.PF_MARCOS) SS.PF_MARCOS.push({ id: 'navidad', name: 'Corona navideña', img: 'assets/eventos/navidad/perfil/marco.webp',
    mini: 'assets/eventos/navidad/perfil/marco-mini.webp', anim: true, ev: 'Navidad' });

  // ---- La guirnalda de luces del menú (css/eventos/navidad.css) cuelga de la barra de arriba: --nv-tb, su borde de
  // abajo (cambia con el tamaño de la ventana: en el móvil la barra es más baja, y en pantallas estrechas tiene dos filas) ----
  const barra = () => {
    const tb = document.getElementById('topbar'), m = document.getElementById('menu');
    if (!tb || !m || m.classList.contains('hidden')) return;
    const r = tb.getBoundingClientRect(), y = Math.round(r.bottom - m.getBoundingClientRect().top);
    if (r.height > 0) m.style.setProperty('--nv-tb', y + 'px');
  };
  // ---- «¡FELIZ NAVIDAD!» en el menú principal (19-12-2026, Sergio: «pon en la pantalla del menú principal un mensaje
  // de ¡FELIZ NAVIDAD! con alguna animación básica»; luego, «coloca el mensaje de feliz navidad debajo de la barra
  // superior a la derecha. Y anima el texto»): con la letra de Pixel Glass y su contorno oscuro; las letras saltan en
  // ola, cambian de color por turnos (rojo, crema y verde, como luces de Navidad), unos brillos se encienden alrededor
  // y al abrirse el menú aparece con un salto (css/eventos/navidad.css). Debajo de la barra de arriba, pegado a su borde
  // derecho, bajo las bombillas de la guirnalda, del tamaño que quepa sin tapar lo que haya debajo (la píldora del
  // perfil, los récords o el grupo); si no cabe bajo las bombillas (móviles), sobre ellas ----
  // (el texto, traducido: el diccionario del idioma llega después que este archivo, así que se mira cada vez y, si ha
  // cambiado, se rehacen las letras)
  const feliz = () => {
    const m = document.getElementById('menu');
    if (!m) return;
    const txt = SS.I18N && SS.I18N.tr ? SS.I18N.tr('¡FELIZ NAVIDAD!') : '¡FELIZ NAVIDAD!';
    let el = document.getElementById('nv-feliz');
    if (el && el.getAttribute('aria-label') === txt) return;
    if (!el) {
      el = document.createElement('div');
      el.id = 'nv-feliz'; el.setAttribute('translate', 'no'); el.setAttribute('role', 'img');
      el.appendChild(document.createElement('span')).className = 'nvf-t';
      for (let i = 0; i < 5; i++) { const b = document.createElement('i'); b.classList.add('nvf-b', 'b' + i); el.appendChild(b); }
      m.appendChild(el);
    }
    el.setAttribute('aria-label', txt);
    const t = el.firstChild;
    t.textContent = '';
    [...txt].forEach((c, i) => {
      const l = document.createElement('span'); l.textContent = c; l.style.setProperty('--i', i);
      if (c === ' ') l.className = 'sp'; else if (/[¡!！]/.test(c)) l.className = 'c3';
      t.appendChild(l);
    });
  };
  const colocaFeliz = () => {
    const el = document.getElementById('nv-feliz'), m = document.getElementById('menu'), tb = document.getElementById('topbar');
    if (!el || !m || !tb || m.classList.contains('hidden')) return;
    const M = m.getBoundingClientRect(), B = tb.getBoundingClientRect();
    if (!B.width) { el.hidden = true; return; }
    const t = el.firstChild;
    el.hidden = false; el.style.fontSize = '100px';
    const w = t.offsetWidth / 100 || 7, h = 1.25; // (su ancho y su alto, con la ola, por cada px de letra)
    const der = B.right, nivel = B.bottom - M.top; // (el borde derecho de la barra y su borde de abajo)
    // lo que puede quedar debajo: si se cruza con el ancho del mensaje, el mensaje acaba encima
    const debajo = ['#hero-prof', '#hero-stats', '#hero-card', '.lb-slot.ls2 .lb-tile', '.lb-slot.ls3 .lb-tile', '.lb-tile.on']
      .flatMap((q) => [...m.querySelectorAll(q)]).map((x) => x.getBoundingClientRect()).filter((r) => r.width && r.top > B.bottom - 4);
    const tope = (fs) => { const izq = der - fs * w; return Math.min(M.bottom, ...debajo.filter((r) => r.right > izq && r.left < der).map((r) => r.top)) - 6; };
    const cabe = (arriba) => {
      let fs = Math.min(72, M.width * 0.04, (M.width * 0.48) / w);
      for (let i = 0; i < 3; i++) fs = Math.min(fs, (tope(fs) - arriba) / h);
      return Math.floor(fs);
    };
    // (bajo las bombillas; si así queda pequeño, encima de ellas, justo bajo la barra)
    let arriba = B.bottom + 30, fs = cabe(arriba);
    if (fs < 26) { const a2 = B.bottom + 3, f2 = cabe(a2); if (f2 > fs) { arriba = a2; fs = f2; } }
    el.hidden = fs < 14;
    el.style.fontSize = fs + 'px';
    el.style.setProperty('--u', Math.max(2, Math.round(fs * 0.055)) + 'px');
    el.style.right = Math.round(M.right - der) + 'px';
    el.style.top = Math.round(arriba - M.top + fs * 0.18) + 'px';
  };
  const coloca = () => { barra(); feliz(); colocaFeliz(); };
  const vigila = () => {
    const tb = document.getElementById('topbar'), m = document.getElementById('menu'), lb = document.getElementById('lobby');
    if (!tb || !m) return;
    if (window.ResizeObserver) { const o = new ResizeObserver(coloca); o.observe(tb); if (lb) o.observe(lb); }
    if (window.MutationObserver) {
      new MutationObserver(coloca).observe(m, { attributes: true, attributeFilter: ['class'] });
      // (el grupo se mueve con su style: --lb-x, --lb-y, js/ui.js)
      if (lb) new MutationObserver(coloca).observe(lb, { attributes: true, attributeFilter: ['style', 'class'] });
    }
    window.addEventListener('resize', coloca);
    // (la letra de Pixel Glass llega después: se vuelve a medir)
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', coloca);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(coloca);
    coloca();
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
