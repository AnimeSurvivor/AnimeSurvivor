/* Anime Survivor — Nexo Dimensional (11-12-2026, a petición: «Nueva mecánica: Nexo Dimensional», con sus nombres y
   textos tal cual)
   En la partida, las técnicas se separan en dos:
   - adquiridas (G.P.owned): todas las que ha conseguido en esta partida, sin límite. Conservan su nivel aunque no se
     usen, y al subir de nivel también se pueden mejorar las que están en reserva;
   - activas (G.P.attacks, las mismas, en el orden de sus huecos): las que usa ahora. Solo estas se lanzan, y las técnicas
     pasivas (Impulso, Robustez, Concentración y Frenesí) solo suben su estadística mientras están activas.
   Cuántas activas a la vez: las del Nexo activo (G.P.nx; su nivel, G.P.nexo, de 1 a 4: SS.MAX_SLOTS,
   js/data/jutsus.js) y, aparte, una suelta (G.P.suelta; 11-12-2026, a petición: «un hueco suelto aparte del Nexo»).
   Empieza en 1, sin Nexo todavía (en la barra de abajo, sin cuadro): solo la técnica inicial, suelta. Cada jefe de
   grieta derrotado da un Fragmento de Nexo (G.P.frags), que sube el nivel en uno, además de su habilidad especial de
   siempre (js/game.js → riftWon, nexoFrag). Todo eso se pierde al acabar la partida.
   Varios Nexos (11-12-2026, a petición: «cuando ya acabes uno te podrás seguir creando otro con otras cuatro
   habilidades, y también podrás ir cambiando de Nexos»): con un Nexo ya completo (Nexo IV, NEXO.maxFrag fragmentos), el
   siguiente fragmento empieza otro (con 2), y así hasta NEXO.maxNexos (G.P.nexos). Solo uno está activo a la vez
   (G.P.nxA): se cambia tocando otro en la barra (G.nexoSwitch, con la misma espera, NEXO.swapCd), y sus técnicas entran
   todas juntas.
   Nexo o técnicas de fuera, nunca juntas (11-12-2026, a petición: «no es imperativo usar el Nexo: también se puede
   cambiar y seguir usando otras habilidades aunque no estén dentro del Nexo, pero no se podrán usar juntas habilidades
   que estén dentro del Nexo y fuera de este»): se usa un Nexo entero o una sola técnica de fuera (la suelta; G.P.nxA −1),
   tocándolo en la barra o con las teclas 1 a 9 y 0 (G.nexoItems, nexoPick_). Hasta entonces, la suelta iba además de
   las del Nexo (Nexo IV y la suelta: 5 activas). El primer Nexo, al formarse, pasa a ser el activo. Un fragmento llega solo si hay técnicas fuera de los Nexos para él (2 para empezar
   uno, 1 para ampliarlo): si no, esa grieta da solo su habilidad especial.
   Qué técnicas entran (desde el 11-12-2026, a petición; antes se cambiaban tocándolas en la barra): con el primer
   fragmento, el jugador elige las 2 que forman el Nexo (Nexo II), entre la suelta y las de la reserva, técnicas pasivas
   incluidas; con cada uno de los siguientes, 1 más, hasta 4 (js/ui.js → UI.nexoPick; G.nexoChoose, nexoJoin). Las que
   entran ya no se pueden cambiar. La suelta sí: cuando quiera, por una de la reserva, tocándola en la barra (G.nexoSwap,
   con NEXO.swapCd s entre cambios). La recarga de una técnica no corre mientras está en reserva (y la que nunca ha
   estado activa, su recarga entera: no ataca nada más entrar). Al cambiar la suelta, lo que había dejado en el campo
   (invocaciones, trampas, armas orbitales, torretas, círculos y proyectiles teledirigidos) se deshace. */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  SS.NEXO = {
    // los cuatro niveles del Nexo (niveles[n − 1]: con n técnicas activas a la vez)
    niveles: [
      { name: 'Nexo I', sub: 'Despertar' },
      { name: 'Nexo II', sub: 'Conexión' },
      { name: 'Nexo III', sub: 'Resonancia' },
      { name: 'Nexo IV', sub: 'Trascendencia' },
    ],
    maxFrag: 3, // Fragmentos de Nexo por Nexo (uno por jefe de grieta derrotado: el primero lo forma, con 2; con 3, Nexo IV)
    maxNexos: 3, // Nexos por partida (elegido por Claude: 3 × 4 técnicas, 9 fragmentos; ver G.nexoNext)
    maxTec: 12, // técnicas por partida, todas (las pasivas también; 11-12-2026, a petición: «un tope de ataques… en 12»; ver G.choices)
    // lo que puede haber en la barra de abajo (G.nexoItems): cada Nexo cuenta como una y cada técnica de fuera, otra, la
    // del principio y las pasivas incluidas; con estas, ya no salen técnicas nuevas al subir de nivel, solo sus mejoras
    // (18-12-2026, a petición: «SIEMPRE TENDRÁN QUE SUMAR CUATRO COMO MÁXIMO»; ver G.choices). Del 17-12-2026 a ese día,
    // los ataques fuera de los Nexos completos («será de 4 hasta que logres unirlas con un nexo»)
    activas: 4,
    swapCd: 3, // segundos entre un cambio (la suelta por una de la reserva, G.nexoSwap, o de Nexo, G.nexoSwitch) y el siguiente
    color: '#b45cff', // el del Nexo y su Fragmento (su borde en la barra, su animación)
    // el Fragmento de Nexo (su ventana, la ficha de la pausa): su dibujo es el del usuario (assets/ui/nexo/fragmento.png;
    // su icono, i_nexo, en assets/ui/icons/)
    fragmento: {
      name: 'Fragmento de Nexo', kind: 'Objeto dimensional · Exclusivo de partida',
      desc: 'Un fragmento de energía dimensional capaz de conectar los poderes del personaje, permitiéndole utilizar una técnica adicional simultáneamente.',
      img: 'assets/ui/nexo/fragmento.png',
    },
  };
  // el nivel del Nexo con n técnicas activas a la vez (1 a 4)
  SS.nexoNivel = (n) => SS.NEXO.niveles[Math.max(1, Math.min(SS.NEXO.niveles.length, n || 1)) - 1];
})();
