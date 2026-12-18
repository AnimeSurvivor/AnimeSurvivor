/* Anime Survivor — las imágenes del Perfil del jugador (los datos, en js/data/perfil.js; la pantalla, en js/ui.js,
   SCREENS.perfil). Desde el 18-12-2026, los marcos de la foto, los banners de la píldora y los fondos del perfil son los
   diseños de Sergio (imágenes, en assets/ui/perfil/: «añade los nuevos diseños… elimina los anteriores creados»). Hasta
   entonces, aquí se dibujaban unos provisionales en pixel art con código; ya no están.
   - SS.Perfil.marco(id): la ruta de la imagen del marco id (el de siempre, si no existe); SS.Perfil.marcoMini(id), la
     de su miniatura fija, si es animado (o null).
   - SS.Perfil.fondo(id, mini): la del fondo id; mini: su miniatura fija, la de la pestaña Fondo.
   - SS.Perfil.banner(id): la del banner id (null: Cristal, sin imagen). */
(function () {
  'use strict';
  const SS = window.SS;
  const find = (L, id) => L.find((x) => x.id === id);
  SS.Perfil = {
    marco: (id) => (find(SS.PF_MARCOS, SS.pfId('marco', id)) || SS.PF_MARCOS[0]).img,
    // (la miniatura fija de un marco animado, que se ve mientras se descarga; null si no tiene)
    marcoMini: (id) => (find(SS.PF_MARCOS, SS.pfId('marco', id)) || SS.PF_MARCOS[0]).mini || null,
    fondo: (id, mini) => { const F = find(SS.PF_FONDOS, SS.pfId('fondo', id)) || SS.PF_FONDOS[0]; return mini ? F.mini : F.img; },
    banner: (id) => { const B = find(SS.PF_BANNERS, id); return B && B.img ? B.img : null; },
  };
})();
