/* Anime Survivor — Nexo Dimensional (11-12-2026, a petición: «Nueva mecánica: Nexo Dimensional», con sus nombres y
   textos tal cual)
   En la partida, las técnicas se separan en dos:
   - adquiridas (G.P.owned): todas las que ha conseguido en esta partida, sin límite. Conservan su nivel aunque no se
     usen, y al subir de nivel también se pueden mejorar las que están en reserva;
   - activas (G.P.attacks, las mismas, en el orden de sus huecos): las que usa ahora. Solo estas se lanzan, y las técnicas
     pasivas (Impulso, Robustez, Concentración y Frenesí) solo suben su estadística mientras están activas.
   Cuántas activas a la vez: la capacidad del Nexo (G.P.nexo), de 1 a 4 (SS.MAX_SLOTS, js/data/jutsus.js). Empieza en 1
   (Nexo I) y cada jefe de grieta derrotado da un Fragmento de Nexo (G.P.frags, hasta NEXO.maxFrag por partida), que la
   sube en uno, además de su habilidad especial de siempre (js/game.js → riftWon, nexoFrag). Todo eso se pierde al acabar
   la partida, como lo demás de la partida.
   Cambiar técnicas (desde la barra de abajo, js/ui.js → nexoTap; G.nexoSwap): una de la reserva entra por una activa (o a
   un hueco libre), con NEXO.swapCd s entre cambio y cambio. La recarga de una técnica no corre mientras está en reserva y
   no se reinicia al quitarla: al volver, le falta lo mismo que cuando salió (y la que nunca ha estado activa, su recarga
   entera: no ataca nada más entrar). Lo que había dejado en el campo (invocaciones, trampas, armas orbitales, torretas,
   círculos y proyectiles teledirigidos) se deshace al quitarla. */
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
    maxFrag: 3, // Fragmentos de Nexo por partida (uno por jefe de grieta derrotado: 1 + 3 = 4 activas)
    swapCd: 3, // segundos entre un cambio de técnicas y el siguiente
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
