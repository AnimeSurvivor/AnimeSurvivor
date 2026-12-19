/* Anime Survivor — los eventos de temporada (19-12-2026, Sergio: «Quiero añadir un aspecto navideño a la interfaz del juego
   y a los mapas. Pero solo por un tiempo concreto. Cuando termine el evento navideño todo volverá a la normalidad. Cómo
   puedo hacerlo para que la interfaz original no se pierda?»; las fechas: «desde el 1 de diciembre hasta el 6 de enero»).
   Un evento es una capa que va encima del juego, sin tocar nada de lo de siempre: todo lo suyo va en sus propios archivos
   (css/eventos/<id>.css, js/eventos/<id>.js y assets/eventos/<id>/) y solo se usa entre sus fechas. Fuera de ellas no se
   descarga ninguna de sus imágenes y el juego se ve como siempre: la interfaz y los mapas originales no se tocan.
   Este archivo, el primero que se carga (en el <head>, antes de pintar nada), mira la fecha del dispositivo y, si hay un
   evento en marcha:
     - pone en <html> la clase ev-<id> (ev-navidad): sus estilos (css/eventos/<id>.css) solo valen con ella;
     - deja SS.Evento = { id, ... }: su código (js/eventos/<id>.js) se apunta ahí; sin evento, SS.Evento es null.
   Para probarlo en cualquier fecha: ?navidad (o #navidad) en la dirección lo enciende, y ?sin-navidad lo apaga aunque sea
   la fecha (los dos se acuerdan en esa pestaña hasta que se cierra; ?evento=no lo olvida).
   Para el año que viene no hay que hacer nada: las fechas son cada año. Para otro evento (Halloween…): una entrada más en
   EVENTOS y sus archivos, como los de la Navidad. */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  // Los eventos: id (el nombre de su clase y de sus archivos), y desde y hasta, [mes, día], los dos incluidos (si hasta
  // es antes que desde, el evento cruza el año: del 1 de diciembre al 6 de enero)
  const EVENTOS = [
    { id: 'navidad', desde: [12, 1], hasta: [1, 6] },
  ];
  // ¿está en marcha en esa fecha (la del dispositivo, a la hora de allí)?
  const enFecha = (E, d) => {
    const n = (d.getMonth() + 1) * 100 + d.getDate(), a = E.desde[0] * 100 + E.desde[1], b = E.hasta[0] * 100 + E.hasta[1];
    return a <= b ? n >= a && n <= b : n >= a || n <= b;
  };
  // los enlaces de prueba (?navidad, ?sin-navidad; ?evento=no olvida los dos), recordados en la pestaña
  const KEY = 'animeSurvivor.evento';
  const url = decodeURIComponent((location.search || '') + (location.hash || ''));
  let forzado = null;
  try { forzado = sessionStorage.getItem(KEY); } catch (e) { /* sin almacenamiento */ }
  if (/[?#&]evento=no\b/i.test(url)) forzado = null;
  for (const E of EVENTOS) {
    if (new RegExp('[?#&]' + E.id + '\\b', 'i').test(url)) forzado = E.id;
    else if (new RegExp('[?#&]sin-' + E.id + '\\b', 'i').test(url)) forzado = 'sin-' + E.id;
  }
  try { forzado ? sessionStorage.setItem(KEY, forzado) : sessionStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento */ }
  const hoy = new Date();
  const E = EVENTOS.find((E) => forzado === E.id) || EVENTOS.find((E) => forzado !== 'sin-' + E.id && enFecha(E, hoy)) || null;
  SS.EVENTOS = EVENTOS;
  SS.Evento = E ? { id: E.id, desde: E.desde, hasta: E.hasta, prueba: forzado === E.id } : null;
  if (E) document.documentElement.classList.add('ev-' + E.id);
})();
