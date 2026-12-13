// VISTA PREVIA SIN SERVICE WORKER (13-12-2026). .github/pages/construir.mjs mete esta función en pr/<número>/__sin-sw.html,
// justo tras <base href="../../"> (la raíz, main) y antes del juego. Esa página ya trae a mano lo que pide el HTML del PR;
// esto desvía a la carpeta del PR las imágenes y los fetch que el juego pide por su cuenta cuando son archivos del PR.
// Lo que el juego mete con innerHTML (<img src=…>) sale de main: si el PR cambia una de esas imágenes, aquí no se ve.
// (El worker que mide el arte de los ataques pide sus imágenes junto a esta página y da 404: el juego las mide entonces
// por su cuenta, como en file://.)
(function (PREF, propios) {
  var RAIZ = new URL(document.baseURI).pathname, P = {};
  propios.forEach(function (p) { P[p] = 1; });
  function mapa(u) {
    try {
      var a = new URL(u, document.baseURI), rel = a.pathname.slice(RAIZ.length), r = rel;
      if (a.origin !== location.origin || a.pathname.indexOf(RAIZ) !== 0 || rel.indexOf(PREF) === 0) return u;
      try { r = decodeURIComponent(rel); } catch (e) { /* tal cual */ }
      return P[r] === 1 ? RAIZ + PREF + rel + a.search + a.hash : u;
    } catch (e) { return u; }
  }
  var s = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: s.enumerable, get: s.get, set: function (v) { s.set.call(this, mapa(String(v))); },
  });
  var f = window.fetch;
  window.fetch = function (i, o) { return f.call(this, typeof i === 'string' ? mapa(i) : i instanceof URL ? mapa(i.href) : i, o); };
  console.info('Vista previa sin service worker: si el PR cambia una imagen que el juego pone con innerHTML, sale la de main.');
})
