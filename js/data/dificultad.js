/* Anime Survivor — Dificultades (10-12-2026, a petición, con la captura de otro juego: «Normal», «Difícil ×1,5» y
   «Pesadilla ×2»).
   Se elige en la barra superior del menú (el desplegable de la dificultad, js/ui.js) y vale para todas las partidas de la
   cuenta hasta que se cambie (d.dif, js/save.js). El Desafío semanal va siempre en Normal: es la misma partida para todos.
   Cada una multiplica, sobre lo que ya tiene el juego (sin tocar la vida ni el daño base de los enemigos, ver FOE y
   BOSS_DMG en js/game.js):
   - hp: la vida de los enemigos y de los jefes (los del mapa y los de las grietas; el jefe final no cae nunca);
   - dmg: el daño que te hacen (todos sus golpes, sus técnicas y sus proyectiles, en hurtPlayer; el mordisco y el contacto
     del jefe final ya matan de un golpe);
   - premio: los ShuriKoins de la partida (aparte en el resumen, ryoParts.dificultad) y los puntos de maestría
     (js/data/maestria.js).
   El número que se ve junto al nombre (×1,5, ×2) es ese multiplicador. (Los tres a la vez: elección de Claude; la
   captura solo traía el número)
   - objetos (12-12-2026, a petición: «en modo normal 1 objetos, en modo difícil 2, en pesadilla 3»): cuántos objetos
     (habilidades especiales) puede llevar a la vez en la partida, como mucho. Es un tope: los huecos de más siguen
     saliendo del Segundo y el Tercer objeto del Entrenamiento (js/data/progression.js → SS.extraObjs), así que en
     Difícil hacen falta el Segundo para llevar 2, y en Pesadilla los dos para llevar 3 (js/game.js → initPlayer,
     P.slots). (Que sea un tope y no un regalo: elección de Claude) */
(function () {
  'use strict';
  const SS = window.SS;

  // color: el del punto de la lista, el del botón Jugar del dock (assets/ui/dock/play*.png, de tools/pack-dock.py) y el
  // del nombre. Hasta el 14-12-2026, los de la captura: azul claro, naranja y rojo; ese día, a petición, «el color de la
  // dificultad normal ahora será verde» y «el color de la dificultad pesadilla ahora será rojo ennegrecido».
  // txt: el del nombre escrito (en el desplegable, en la partida y en el resumen), si es otro: el rojo ennegrecido, tal
  // cual, apenas se lee sobre el cristal oscuro, así que el texto lleva el mismo rojo algo más claro
  SS.DIFICULTADES = {
    normal: { name: 'Normal', mul: 1, hp: 1, dmg: 1, premio: 1, color: '#3fca5e', objetos: 1, desc: 'La partida de siempre. Solo puedes llevar 1 objeto a la vez.' },
    dificil: { name: 'Difícil', mul: 1.5, hp: 1.5, dmg: 1.5, premio: 1.5, objetos: 2, color: '#ffae3a', desc: 'Los enemigos y los jefes tienen un 50 % más de vida y hacen un 50 % más de daño. Ganas un 50 % más de ShuriKoins y de puntos de maestría. Puedes llevar hasta 2 objetos a la vez, con el Segundo objeto del Entrenamiento.' },
    pesadilla: { name: 'Pesadilla', mul: 2, hp: 2, dmg: 2, premio: 2, objetos: 3, color: '#8a1520', txt: '#cf3a40', desc: 'Los enemigos y los jefes tienen el doble de vida y hacen el doble de daño. Ganas el doble de ShuriKoins y de puntos de maestría. Puedes llevar hasta 3 objetos a la vez, con el Segundo y el Tercer objeto del Entrenamiento.' },
  };
  SS.DIF_ORDER = ['normal', 'dificil', 'pesadilla'];
  // la dificultad id (la normal, si no existe)
  SS.difOf = (id) => SS.DIFICULTADES[id] || SS.DIFICULTADES.normal;
  // el color de su nombre escrito (ver txt)
  SS.difTxt = (D) => D.txt || D.color;
  // su multiplicador escrito como en la captura: «×1,5», «×2» (la normal, nada)
  SS.difMulTxt = (D) => (D.mul === 1 ? '' : '×' + String(D.mul).replace('.', ','));
})();
