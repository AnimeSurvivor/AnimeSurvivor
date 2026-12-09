/* Anime Survivor — terreno de la partida, SIN MAPAS (09-12-2026).
   A petición del usuario se quitaron todos los mapas del juego y todos sus elementos: los siete escenarios (Bosque de
   Konoha, Marineford, Namek, Shibuya, Palacio de las Sombras, Continente Oscuro y Coliseo Final), el Santuario Celestial
   de la batalla final, los mundos de cristal, el suelo en pixel art, las mesetas, los charcos y lagos, las nubes y todos
   los obstáculos y la decoración (antes: js/terrain.js, js/suelo.js, js/data/suelo.js, js/data/elementos.js,
   js/cristal.js, js/cristal-elementos.js, js/cielo.js y assets/terrain/; siguen en el historial de git, en el commit
   anterior a este cambio).
   Queda un único bioma vacío («vacio»): un suelo liso de un solo color, sin nada encima, para que la partida, las grietas
   y el fondo «Mundo» del inicio sigan funcionando hasta que lleguen los mapas nuevos. En un mundo cerrado (world.bound:
   la arena de las grietas) lo de fuera se pinta más oscuro, para que se vea el borde. */
(function () {
  'use strict';
  const SS = window.SS;
  const { CP } = SS.WorldConst;
  const GROUND = '#3b4250'; // el suelo
  const OUTSIDE = '#14171d'; // fuera de una arena cerrada

  // Suelo de un sector: CP x CP px del juego, a 1 px por píxel
  function paint(world, cx, cy) {
    const cv = document.createElement('canvas'); cv.width = cv.height = CP;
    const g = cv.getContext('2d');
    g.fillStyle = GROUND; g.fillRect(0, 0, CP, CP);
    if (world.bound) {
      // la arena: el cuadrado de lado 2 * bound alrededor del origen; fuera, oscuro
      const x0 = cx * CP, y0 = cy * CP, o = world.origin, b = world.bound;
      g.fillStyle = OUTSIDE;
      g.fillRect(0, 0, CP, CP);
      const ax = Math.max(0, o.x - b - x0), ay = Math.max(0, o.y - b - y0), bx = Math.min(CP, o.x + b - x0), by = Math.min(CP, o.y + b - y0);
      if (bx > ax && by > ay) { g.fillStyle = GROUND; g.fillRect(ax, ay, bx - ax, by - ay); }
    }
    return cv;
  }

  SS.BIOMES.vacio = {
    bound: 0,
    bg: GROUND,
    clouds: false,
    terrain: {
      paint,
      props: () => {}, // sin elementos
      cells: () => ({ solid: null, zone: null }), // sin mesetas ni charcos
      groundAt: () => 'llano',
    },
  };

  // (lo que esperan los demás archivos: no hay imágenes que descargar)
  const done = () => Promise.resolve();
  SS.Terrain = { load: done, loaded: () => true, ready: () => true, KINDS: {}, K: 0.5, ZONE_ID: [null], HIGH: {} };
})();
