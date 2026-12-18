/* Anime Survivor — Maestría (10-12-2026, a petición, con la captura de otro juego: «Maestría»).
   Cada personaje sube su maestría al jugar con él: un punto por cada 6 enemigos derrotados y 25 por cada minuto
   aguantado en una partida (solo; el Desafío semanal no cuenta, porque el personaje va prestado), por el multiplicador
   de premio de la dificultad (×1,5 en Difícil, ×2 en Pesadilla: js/data/dificultad.js). Se guarda por personaje
   (d.maestria, js/save.js), con sus partidas, el tiempo aguantado, los enemigos derrotados y las veces que ha llegado
   al jefe final (minuto 30). Las partidas de antes del 10-12-2026 que seguían en Récords ya cuentan (en Normal).
   Al llegar a cada umbral gana una recompensa (SS.MAE_TIERS), para siempre:
   - Foto de maestría: su cara puede ser la foto de tu cuenta (la píldora del perfil, encima de la tarjeta del personaje,
     desde el 14-12-2026; antes, en la barra superior), tocándola en la Maestría;
   - Título de maestro: «Maestro» bajo su nombre, en el inicio y en su ficha de la Colección;
   - Marco de maestría: un marco dorado en su tarjeta de la Colección, en su ficha y en el inicio;
   - Aura de maestro: un aura dorada a su alrededor en la partida (js/game.js, drawMaeAura) y en el inicio.
   (Los umbrales y los nombres, los de la captura; lo que hace cada recompensa, elección de Claude)
   Desde el 14-12-2026, con el Perfil del jugador (js/data/perfil.js), cada una da también algo para el perfil: la foto
   dorada del personaje, el título «Maestro de …», el marco Oro y el fondo Dunas de oro (hasta el 18-12-2026, el
   marco Maestría y el fondo Aura de maestro).
   La pantalla está en js/ui.js (SCREENS.maestria), con su botón en la barra superior. */
(function () {
  'use strict';
  const SS = window.SS;

  // kills: enemigos derrotados por punto · min: puntos por minuto aguantado (minutos enteros)
  SS.MAESTRIA = { kills: 6, min: 25 };
  // los puntos de una partida: k enemigos derrotados y s segundos aguantados, con el multiplicador de premio m
  SS.maePts = (k, s, m = 1) => Math.round((Math.floor((k || 0) / SS.MAESTRIA.kills) + Math.floor((s || 0) / 60) * SS.MAESTRIA.min) * m);
  // las recompensas, de menos a más: id, puntos, su nombre, su icono (js/sprites/icons.js) y qué da
  SS.MAE_TIERS = [
    { id: 'foto', pts: 10000, name: 'Foto de maestría', icon: 'm_foto', desc: 'Su foto dorada para tu perfil: elígela en el Perfil o toca este icono en su tarjeta.' },
    { id: 'titulo', pts: 25000, name: 'Título de maestro', icon: 'm_titulo', desc: 'El título «Maestro» bajo su nombre, en el inicio y en su ficha de la Colección, y «Maestro de…» para tu perfil.' },
    { id: 'marco', pts: 50000, name: 'Marco de maestría', icon: 'm_marco', desc: 'Un marco dorado en su tarjeta de la Colección, en su ficha y en el inicio, y el marco Oro para tu foto de perfil.' },
    { id: 'aura', pts: 100000, name: 'Aura de maestro', icon: 'm_aura', desc: 'Un aura dorada a su alrededor en la partida y en el inicio, y el fondo Dunas de oro para tu perfil.' },
  ];
  // cuántas recompensas tiene con p puntos (0 a 4) y si tiene la de id
  SS.maeTier = (p) => SS.MAE_TIERS.filter((T) => (p || 0) >= T.pts).length;
  SS.maeHas = (p, id) => SS.MAE_TIERS.some((T) => T.id === id && (p || 0) >= T.pts);
})();
