/* Anime Survivor — el Perfil del jugador (14-12-2026, a petición: «vamos a crear la sección de perfil»: cambiar la foto
   de perfil, elegir el marco de la foto, el banner de la píldora (aún no hay diseños), el título, el fondo del perfil y
   el personaje favorito, y un pequeño texto con las horas jugadas).
   Se abre tocando la píldora del perfil, encima de la tarjeta del personaje (js/ui.js, SCREENS.perfil). Lo elegido se
   guarda en la cuenta (d.perfil, js/save.js) y se ve en la tarjeta del perfil y, la foto, su marco y el banner, en la
   píldora del inicio. Los marcos y los fondos se dibujan en pixel art con código (js/perfil.js); los banners, desde el
   18-12-2026, son los diseños de Sergio (imágenes, en assets/ui/perfil/pildoras/).
   Qué hay y cómo se consigue (elección de Claude; Sergio no lo pidió):
   - Fotos: la del personaje escogido (la de siempre, y cambia con él), el icono de una persona o la cara de cualquier
     personaje que tengas. Con la Foto de maestría de un personaje (10.000 puntos de su maestría), su foto dorada.
   - Marcos: Sencillo y Cristal, para todos; uno por rareza, al tener un personaje de esa rareza; y cuatro por hazañas
     (derrotar a un jefe de grieta, reunir las 7 bolas de dragón, aguantar 30 minutos en Pesadilla y el Marco de
     maestría de un personaje, 50.000 puntos).
   - Banners de la píldora: Cristal (el de siempre) y, desde el 18-12-2026, los 20 diseños de Sergio (10 fijos y 10
     animados), para todos.
   - Títulos: uno por cada categoría de logros completada (Misiones → Logros; desde el 17-12-2026, el sistema de logros
     nuevo: hasta entonces, el nombre de cada logro), «Maestro de …» por cada personaje con el Título de maestro (25.000
     puntos) y cuatro por hazañas. Completar los logros Secretos da el marco Enigma; los de Prestigio, el fondo
     Renacimiento.
   - Fondos: cuatro para todos y cuatro por hazañas (entrar en una grieta, llegar a Shenron, aguantar 10 minutos en
     Pesadilla y el Aura de maestro de un personaje, 100.000 puntos).
   - Personaje favorito: cualquiera de los que tienes (o ninguno). */
(function () {
  'use strict';
  const SS = window.SS;

  // Lo que se sabe de la cuenta d para ver qué tiene desbloqueado (se calcula una vez cada vez que se dibuja el perfil)
  SS.perfilCtx = (d) => {
    const owned = Object.keys(d.chars || {}).filter((id) => SS.CHARS[id] && d.chars[id].owned);
    const rar = [0, 0, 0, 0, 0]; for (const id of owned) rar[SS.CHARS[id].rarity] = 1;
    const runs = Array.isArray(d.runs) ? d.runs : [], st = d.stats || {};
    const lg = SS.logroCtx(d);
    const maeIds = (t) => owned.filter((id) => d.maestria && d.maestria[id] && SS.maeHas(d.maestria[id].pts, t));
    return {
      owned, rar, st,
      mae: { foto: maeIds('foto'), titulo: maeIds('titulo'), marco: maeIds('marco'), aura: maeIds('aura') },
      pesWin: runs.some((r) => r.dif === 'pesadilla' && r.win),
      pes10: runs.some((r) => r.dif === 'pesadilla' && (r.time || 0) >= 600),
      bolas7: runs.some((r) => SS.bolasN && SS.bolasN(r.bo || 0) >= 7),
      desafio: runs.some((r) => r.des && (r.time || 0) >= (SS.DESAFIO ? SS.DESAFIO.meta : 600)),
      // (los logros, 17-12-2026: lg, lo que lleva la cuenta en cada uno, para los títulos, el marco y el fondo de sus
      // categorías)
      lg,
      ach: (id) => { const a = SS.LOGRO[id]; return !!a && lg.done(a); },
    };
  };

  // Marcos de la foto de perfil. c: sus colores [oscuro, medio, claro, brillo]; orn: sus adornos (js/perfil.js); ok: si
  // está desbloqueado (sin ok, para todos); how: cómo se consigue
  const RC = SS.RARITY.map((R) => R.color);
  SS.PF_MARCOS = [
    { id: 'sencillo', name: 'Sencillo', c: ['#6d6680', '#b9b2c8', '#e8e2f2', '#ffffff'] },
    { id: 'cristal', name: 'Cristal', c: ['#4f6c8a', '#9fc4e6', '#d8ecff', '#ffffff'], glass: true },
    { id: 'comun', name: 'Común', c: ['#1d6b2e', RC[0], '#9bf2a8', '#e8ffe8'], orn: 'r0', ok: (x) => !!x.rar[0], how: 'Consigue un personaje común' },
    { id: 'raro', name: 'Raro', c: ['#173f8a', RC[1], '#9cc8ff', '#eaf4ff'], orn: 'r1', ok: (x) => !!x.rar[1], how: 'Consigue un personaje raro' },
    { id: 'epico', name: 'Épico', c: ['#4a1784', RC[2], '#d2a6ff', '#f6ecff'], orn: 'r2', ok: (x) => !!x.rar[2], how: 'Consigue un personaje épico' },
    { id: 'legendario', name: 'Legendario', c: ['#8a5a08', RC[3], '#ffe48a', '#fffbe0'], orn: 'r3', ok: (x) => !!x.rar[3], how: 'Consigue un personaje legendario' },
    { id: 'unico', name: 'Único', c: ['#3a0408', RC[4], '#e0383e', '#ffb0a8'], orn: 'r4', ok: (x) => !!x.rar[4], how: 'Consigue un personaje único' },
    { id: 'dimensional', name: 'Dimensional', c: ['#2a0b52', '#7a2fd0', '#c98cff', '#ffe0ff'], orn: 'grieta', ok: (x) => (x.st.riftWins || 0) >= 1, how: 'Derrota a un jefe de grieta' },
    { id: 'dragon', name: 'Dragón', c: ['#7a3204', '#f08a1a', '#ffc95a', '#fff3c0'], orn: 'bolas', ok: (x) => x.bolas7, how: 'Reúne las 7 bolas de dragón en una partida' },
    { id: 'pesadilla', name: 'Pesadilla', c: ['#1a0204', '#8a1520', '#cf3a40', '#ff9a8a'], orn: 'pinchos', ok: (x) => x.pesWin, how: 'Aguanta 30 minutos en Pesadilla' },
    { id: 'maestria', name: 'Maestría', c: ['#7a4c06', '#e0a826', '#ffe07a', '#fffbe8'], orn: 'laurel', ok: (x) => x.mae.marco.length > 0, how: 'Consigue el Marco de maestría de un personaje (50.000 puntos)' },
    { id: 'enigma', name: 'Enigma', c: ['#1a0f3a', '#5a3aa8', '#a88aff', '#f0e8ff'], orn: 'enigma', ok: (x) => x.lg.catHecha('sec'), how: 'Completa todos los logros secretos (Misiones → Logros)' },
  ];

  // Banners de la píldora del perfil. Desde el 18-12-2026, los diseños de Sergio («añade los nuevos diseños para los
  // banners del perfil, elimina los anteriores creados»: los 6 provisionales, dibujados con código, ya no están): una
  // placa de 324 × 42 px con su marco y sus adornos en los dos extremos y el centro liso, donde va el nombre. img: su
  // imagen (assets/ui/perfil/pildoras/); anim: animada (webp). Cristal, el de siempre: sin imagen. Todos, para todos
  const PB = 'assets/ui/perfil/pildoras/';
  SS.PF_BANNERS = [
    { id: 'cristal', name: 'Cristal' },
    ...[['shuriken', 'Shuriken'], ['sombrero-de-paja', 'Sombrero de paja'], ['esfera-solar', 'Esfera solar'], ['sakura', 'Sakura'],
      ['trebol', 'Trébol'], ['luna-roja', 'Luna roja'], ['ancla', 'Ancla'], ['glaciar', 'Glaciar'], ['grimorio', 'Grimorio'],
      ['kitsune', 'Kitsune']].map(([id, name]) => ({ id, name, img: PB + id + '.png' })),
    ...[['incendio', 'Incendio'], ['marea', 'Marea'], ['relampago', 'Relámpago'], ['galaxia', 'Galaxia'], ['corona', 'Corona'],
      ['arce', 'Arce'], ['mariposa', 'Mariposa'], ['dragon', 'Dragón'], ['rubi', 'Rubí'], ['nevada', 'Nevada']].map(([id, name]) => ({ id, name, img: PB + id + '.webp', anim: true })),
  ];
  // (la placa: su tamaño y lo que miden sus extremos, que no se estiran; el centro se estira si el nombre es largo)
  SS.PF_BANNER_IMG = { w: 324, h: 42, e: 96 };

  // Fondos del perfil (js/perfil.js los dibuja: escenas de pixel art)
  SS.PF_FONDOS = [
    { id: 'aurora', name: 'Aurora' },
    { id: 'atardecer', name: 'Atardecer' },
    { id: 'noche', name: 'Noche estrellada' },
    { id: 'bosque', name: 'Bosque' },
    { id: 'grieta', name: 'Grieta dimensional', ok: (x) => (x.st.riftsEntered || 0) >= 1, how: 'Entra en una grieta dimensional' },
    { id: 'shenron', name: 'Cielo de Shenlong', ok: (x) => (x.st.cleared || 0) >= 1, how: 'Aguanta 30 minutos en una partida' },
    { id: 'pesadilla', name: 'Pesadilla', ok: (x) => x.pes10, how: 'Aguanta 10 minutos en Pesadilla' },
    { id: 'maestro', name: 'Aura de maestro', ok: (x) => x.mae.aura.length > 0, how: 'Consigue el Aura de maestro de un personaje (100.000 puntos)' },
    { id: 'renacer', name: 'Renacimiento', ok: (x) => x.lg.catHecha('pre'), how: 'Completa todos los logros de Prestigio (Misiones → Logros)' },
  ];

  // Títulos: de los logros (su nombre, al completarlo), de la Maestría («Maestro de …») y de hazañas. g: su grupo
  SS.pfTitulos = (x) => {
    const out = [{ id: 'aspirante', name: 'Aspirante', g: 'base' }, { id: 'superviviente-novato', name: 'Superviviente novato', g: 'base' }];
    // (uno por categoría de logros, al completarla entera; 17-12-2026, con los logros nuevos. Hasta entonces, uno por logro)
    for (const C of SS.LOGRO_CATS) if (C.titulo) out.push({ id: 'cat:' + C.id, name: C.titulo, g: 'logro', ok: (c) => c.lg.catHecha(C.id), how: 'Completa todos los logros de ' + C.name + ' (Misiones → Logros)' });
    out.push(
      { id: 'elegido', name: 'Elegido por Shenlong', g: 'hazana', ok: (c) => c.bolas7, how: 'Reúne las 7 bolas de dragón en una partida' },
      { id: 'pesadilla', name: 'Pesadilla viviente', g: 'hazana', ok: (c) => c.pesWin, how: 'Aguanta 30 minutos en Pesadilla' },
      { id: 'retador', name: 'Retador semanal', g: 'hazana', ok: (c) => c.desafio, how: 'Aguanta 10 minutos en el Desafío semanal' },
      { id: 'cazagrietas', name: 'Cazagrietas', g: 'hazana', ok: (c) => (c.st.riftWins || 0) >= 1, how: 'Derrota a un jefe de grieta' },
    );
    // (los de maestría: solo los de los personajes que ya lo tienen, así la lista no se llena de cien bloqueados)
    for (const id of x.mae.titulo) out.push({ id: 'maestro:' + id, name: `Maestro de ${SS.CHARS[id].short}`, g: 'maestro' });
    return out;
  };
  SS.PF_TIT_GROUPS = { base: 'Para todos', logro: 'Logros', hazana: 'Hazañas', maestro: 'Maestría' };
})();
