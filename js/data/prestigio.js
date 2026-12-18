/* Anime Survivor — PRESTIGIO: VOLUNTAD LEGENDARIA (16-12-2026, a petición, con dos capturas del Entrenamiento de otro
   juego de supervivientes y su propuesta escrita: «añade esto tal y como lo ves, cámbialo un poco, pero déjalo todo tal
   y como lo tengo puesto»).
   El de CADA PERSONAJE, hasta 50 prestigios con cada uno. Cada prestigio le da +0,4 % a sus seis estadísticas, solo a
   él (Vida, Velocidad, Daño (el Ataque y el Ataque Mágico), Armadura, Regeneración y Crítico), acumulado: +20 % con los
   50 (js/game.js → recalc; no en el Desafío semanal, donde el personaje va prestado y sin mejoras). En el Crítico,
   +0,4 puntos de probabilidad cada uno (como Puntos Vitales, «+2 % crítico», que también suma puntos): un 0,4 % del 5 %
   de base no se notaría nunca. Lo demás multiplica (vida máxima, velocidad, daño, armadura y vida por segundo).
   (Así desde el 16-12-2026 22:18 UTC: «que las mejoras no sean para todos, solo para uno, el que se está desbloqueando,
   y las primeras 3 misiones que se tengan que hacer solo con Asta y la cuarta sí debe ser con otro personaje». Antes,
   unas horas, era uno de toda la cuenta para todos los personajes, con la misión 1 del que más Entrenamiento tenía y las
   otras tres con personajes al azar; y antes, en la propuesta, 100 prestigios de +0,2 %: «que se suba 0,4 y sea máximo
   50 niveles de prestigio».)
   Para conseguir cada prestigio de un personaje hay que completar sus cuatro misiones (SS.PREST_MIS):
   1. Dominio absoluto: todas sus mejoras del Entrenamiento al máximo (las 21, 78 niveles; las de la captura de
      referencia, «Todas las mejoras al máximo», que reinicia «sus mejoras a 0»).
   2. Cazador de jefes: derrota jefes (los del mapa y los de las grietas) jugando con él.
   3. Exterminador: derrota enemigos jugando con él.
   4. Superviviente: llega a un minuto de una partida con OTRO personaje: uno al azar de los demás que tienes (con un
      solo personaje, con él mismo), que cambia en cada prestigio (SS.prestOtro).
   Lo de jefes y enemigos se acumula entre partidas; el minuto, en una sola. Las metas suben cada 5 prestigios del
   personaje (SS.PREST_TRAMOS: los diez tramos de la propuesta, que eran de 10 en 10 hasta 100). Lo de cada partida se
   suma al acabarla (js/save.js → applyRun → prestRun), salvo en el Desafío semanal y en las partidas de prueba (?bolas,
   el jefe final).
   Al prestigiar (Save.prestigiar, con una ventana de confirmación antes): su Entrenamiento vuelve a 0 (lo que elegiste
   en él, su Movimiento Inicial, sus sellos, su reliquia inicial…, se recuerda para cuando lo vuelvas a comprar); se
   conserva todo lo demás: personajes, ShuriKoins, reliquias, llaves, cosméticos, rangos, maestría, el Entrenamiento y
   los prestigios de los demás y la bonificación de sus prestigios de antes. Salen las misiones del siguiente. Todo se
   guarda de una vez (una sola escritura de la partida guardada).
   La pantalla: arriba del todo del Entrenamiento, el del personaje escogido en él (js/ui.js → prestHtml), como en la
   captura: a la izquierda, el emblema con sus prestigios; en medio, las cuatro misiones con su icono, el personaje, su
   barra y su contador; a la derecha, el siguiente prestigio, la bonificación y el botón. */
(function () {
  'use strict';
  const SS = window.SS;

  // max: prestigios · paso: lo que da cada uno (0,4 %)
  SS.PRESTIGIO = { max: 50, paso: 0.004 };
  // Las metas, cada 5 prestigios (hasta: el último prestigio del tramo): jefes, enemigos y el minuto al que llegar
  SS.PREST_TRAMOS = [
    { hasta: 5, jefes: 3, kills: 1000, min: 6 },
    { hasta: 10, jefes: 4, kills: 1500, min: 7 },
    { hasta: 15, jefes: 5, kills: 2000, min: 8 },
    { hasta: 20, jefes: 6, kills: 2500, min: 9 },
    { hasta: 25, jefes: 7, kills: 3000, min: 10 },
    { hasta: 30, jefes: 8, kills: 3500, min: 11 },
    { hasta: 35, jefes: 9, kills: 4000, min: 12 },
    { hasta: 40, jefes: 10, kills: 4500, min: 13 },
    { hasta: 45, jefes: 11, kills: 5000, min: 14 },
    { hasta: 50, jefes: 12, kills: 5500, min: 15 },
  ];
  // las metas para conseguir el prestigio p (1 a 50)
  SS.prestTramo = (p) => SS.PREST_TRAMOS.find((T) => p <= T.hasta) || SS.PREST_TRAMOS[SS.PREST_TRAMOS.length - 1];
  // la bonificación con n prestigios (0,4 % cada uno: 0,004 × n, hasta 0,2)
  SS.prestBonus = (n) => Math.max(0, Math.min(SS.PRESTIGIO.max, n || 0)) * SS.PRESTIGIO.paso;
  // «+0,4 %», «+2 %», «+12,4 %»: la bonificación b en texto
  SS.prestPct = (b) => '+' + String(Math.round(b * 1000) / 10).replace('.', ',') + '\u00a0%'; // (sin partir el «%» de su número)
  // las cuatro misiones, en su orden: id, su nombre (el de la propuesta) y su icono (js/sprites/icons.js)
  SS.PREST_MIS = [
    { id: 'mejoras', name: 'Dominio absoluto', icon: 'i_pasivas' },
    { id: 'jefes', name: 'Cazador de jefes', icon: 'i_kurama' },
    { id: 'kills', name: 'Exterminador', icon: 'i_skull' },
    { id: 'min', name: 'Superviviente', icon: 'i_clock' },
  ];
  // los niveles de Entrenamiento que tiene un personaje con todas sus mejoras al máximo (76 con las 21 de hoy: desde el 18-12-2026 el Fūinjutsu llega a 3)
  SS.trainMaxTotal = () => SS.TRAINING.reduce((s, t) => s + t.max, 0);
  // El personaje de la misión 4 de id: uno al azar de los demás que tienes (owned: sus ids), y si se puede, no el de la
  // vez anterior (evita); con un solo personaje, él mismo. rnd: el azar (Math.random)
  SS.prestOtro = (owned, id, evita, rnd = Math.random) => {
    const otros = owned.filter((x) => x !== id), pool = otros.length > 1 ? otros.filter((x) => x !== evita) : otros;
    return pool.length ? pool[Math.floor(rnd() * pool.length)] : id;
  };
})();
