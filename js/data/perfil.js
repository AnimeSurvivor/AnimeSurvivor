/* Anime Survivor — el Perfil del jugador (14-12-2026, a petición: «vamos a crear la sección de perfil»: cambiar la foto
   de perfil, elegir el marco de la foto, el banner de la píldora (aún no hay diseños), el título, el fondo del perfil y
   el personaje favorito, y un pequeño texto con las horas jugadas).
   Se abre tocando la píldora del perfil, encima de la tarjeta del personaje (js/ui.js, SCREENS.perfil). Lo elegido se
   guarda en la cuenta (d.perfil, js/save.js) y se ve en la tarjeta del perfil y, la foto, su marco y el banner, en la
   píldora del inicio. Desde el 18-12-2026, los marcos, los banners y los fondos son los diseños de Sergio (imágenes, en
   assets/ui/perfil/: 20 de cada, 10 fijos y 10 animados); hasta entonces, unos provisionales dibujados con código.
   Qué hay y cómo se consigue (elección de Claude; Sergio no lo pidió):
   - Fotos: la del personaje escogido (la de siempre, y cambia con él), el icono de una persona o la cara de cualquier
     personaje que tengas. Con la Foto de maestría de un personaje (10.000 puntos de su maestría), su foto dorada.
   - Marcos (los de Sergio desde el 18-12-2026; los desbloqueos de antes pasaron a los que más se les parecen): 10 para
     todos; uno por rareza, al tener un personaje de esa rareza (Esmeralda, Zafiro, Amatista, Solar y Demoníaco); y
     cuatro por hazañas (Tormenta: derrotar a un jefe de grieta; Inferno: reunir las 7 bolas de dragón; Vampiro:
     aguantar 30 minutos en Pesadilla; Oro: el Marco de maestría de un personaje, 50.000 puntos).
   - Banners de la píldora: Cristal (el de siempre) y, desde el 18-12-2026, los 20 diseños de Sergio (10 fijos y 10
     animados), para todos.
   - Títulos: uno por cada categoría de logros completada (Misiones → Logros; desde el 17-12-2026, el sistema de logros
     nuevo: hasta entonces, el nombre de cada logro), «Maestro de …» por cada personaje con el Título de maestro (25.000
     puntos) y cuatro por hazañas. Completar los logros Secretos da el marco Eclipse; los de Prestigio, el fondo Aurora
     boreal (hasta el 18-12-2026, el marco Enigma y el fondo Renacimiento).
   - Fondos (los de Sergio desde el 18-12-2026; los desbloqueos de antes, igual que los marcos): 15 para todos y cuatro
     por hazañas (Órbita violeta: entrar en una grieta; Dragón celestial: aguantar 30 minutos; Eclipse carmesí:
     aguantar 10 minutos en Pesadilla; Dunas de oro: el Aura de maestro de un personaje, 100.000 puntos).
   - Personaje favorito: cualquiera de los que tienes (o ninguno). Desde el 19-12-2026, tres (Sergio: «Sus 3 personajes
     favoritos»), de pie en sus pedestales en la tarjeta del perfil: SS.pfFavs. */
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

  // Marcos de la foto de perfil. Desde el 18-12-2026, los diseños de Sergio («añade los nuevos diseños para los marcos
  // del perfil, elimina los anteriores creados»): un PNG o WebP animado de 162 × 162 px con la foto en un círculo de
  // 108 px en el centro (vacío): se ve a 1,5 veces el tamaño de la foto. img: su imagen; anim: animado (y mini, su
  // primer fotograma, fijo y pequeño, que se ve mientras se descarga: tools/pack-perfil-mini.py); ok: si está
  // desbloqueado (sin ok, para todos); how: cómo se consigue. Los desbloqueos de los marcos de antes (por rareza y por
  // hazañas) pasaron a los nuevos que más se les parecen (elección de Claude; Sergio puede cambiarlo)
  const PM = 'assets/ui/perfil/marcos/';
  const RH = ['Consigue un personaje común', 'Consigue un personaje raro', 'Consigue un personaje épico', 'Consigue un personaje legendario', 'Consigue un personaje único'];
  const porRar = (r) => ({ ok: (x) => !!x.rar[r], how: RH[r] });
  SS.PF_MARCOS = [
    ...[['basico', 'Básico'], ['oro', 'Oro', { ok: (x) => x.mae.marco.length > 0, how: 'Consigue el Marco de maestría de un personaje (50.000 puntos)' }],
      ['demoniaco', 'Demoníaco', porRar(4)], ['amatista', 'Amatista', porRar(2)], ['esmeralda', 'Esmeralda', porRar(0)], ['zafiro', 'Zafiro', porRar(1)],
      ['engranajes', 'Engranajes'], ['neko', 'Neko'], ['reactor', 'Reactor'], ['koi', 'Koi']].map(([id, name, o]) => ({ id, name, img: PM + id + '.png', ...o })),
    ...[['inferno', 'Inferno', { ok: (x) => x.bolas7, how: 'Reúne las 7 bolas de dragón en una partida' }], ['marea', 'Marea'],
      ['tormenta', 'Tormenta', { ok: (x) => (x.st.riftWins || 0) >= 1, how: 'Derrota a un jefe de grieta' }], ['solar', 'Solar', porRar(3)], ['glaciar', 'Glaciar'],
      ['espectros', 'Espectros'], ['sakura', 'Sakura'], ['eclipse', 'Eclipse', { ok: (x) => x.lg.catHecha('sec'), how: 'Completa todos los logros secretos (Misiones → Logros)' }],
      ['vampiro', 'Vampiro', { ok: (x) => x.pesWin, how: 'Aguanta 30 minutos en Pesadilla' }], ['celestial', 'Celestial']].map(([id, name, o]) => ({ id, name, img: PM + id + '.webp', mini: PM + 'mini/' + id + '.webp', anim: true, ...o })),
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

  // Fondos del perfil. Desde el 18-12-2026, los diseños de Sergio: un PNG o WebP animado de 360 × 600 px que cubre la
  // tarjeta del perfil (recortado por los lados o por arriba y abajo, según lo que mida). img: su imagen; mini: su
  // miniatura fija (240 × 400, la primera imagen de los animados), para la pestaña Fondo; anim, ok y how, como los marcos
  const PF = 'assets/ui/perfil/fondos/';
  SS.PF_FONDOS = [
    ...[['torii-del-ocaso', 'Torii del ocaso'], ['gruta-de-amatista', 'Gruta de amatista'], ['islas-del-viento', 'Islas del viento'],
      ['sendero-de-bambu', 'Sendero de bambú'], ['eclipse-carmesi', 'Eclipse carmesí', { ok: (x) => x.pes10, how: 'Aguanta 10 minutos en Pesadilla' }],
      ['dunas-de-oro', 'Dunas de oro', { ok: (x) => x.mae.aura.length > 0, how: 'Consigue el Aura de maestro de un personaje (100.000 puntos)' }],
      ['puente-de-sakura', 'Puente de sakura'], ['reino-sumergido', 'Reino sumergido'], ['cumbres-de-jade', 'Cumbres de jade'],
      ['calle-de-neon', 'Calle de neón']].map(([id, name, o]) => ({ id, name, img: PF + id + '.png', mini: PF + 'mini/' + id + '.webp', ...o })),
    ...[['dragon-celestial', 'Dragón celestial', { ok: (x) => (x.st.cleared || 0) >= 1, how: 'Aguanta 30 minutos en una partida' }],
      ['aurora-boreal', 'Aurora boreal', { ok: (x) => x.lg.catHecha('pre'), how: 'Completa todos los logros de Prestigio (Misiones → Logros)' }],
      ['caldera-de-fuego', 'Caldera de fuego'], ['orbita-violeta', 'Órbita violeta', { ok: (x) => (x.st.riftsEntered || 0) >= 1, how: 'Entra en una grieta dimensional' }],
      ['bosque-de-luciernagas', 'Bosque de luciérnagas'], ['festival-de-faroles', 'Festival de faroles'], ['refugio-de-invierno', 'Refugio de invierno'],
      ['cascada-de-cristal', 'Cascada de cristal'], ['trigal-al-atardecer', 'Trigal al atardecer'], ['faro-de-la-tormenta', 'Faro de la tormenta']].map(([id, name, o]) => ({ id, name, img: PF + id + '.webp', mini: PF + 'mini/' + id + '.webp', anim: true, ...o })),
  ];
  // los de siempre (el primero de cada lista) y lo que pasa con lo que se eligió de los de antes (18-12-2026): los que
  // se conseguían con algo, al nuevo con ese mismo desbloqueo; los demás, al de siempre
  SS.PF_MARCO0 = 'basico'; SS.PF_FONDO0 = 'torii-del-ocaso';
  SS.PF_ANTES = {
    marco: { comun: 'esmeralda', raro: 'zafiro', epico: 'amatista', legendario: 'solar', unico: 'demoniaco', dimensional: 'tormenta', dragon: 'inferno', pesadilla: 'vampiro', maestria: 'oro', enigma: 'eclipse' },
    fondo: { grieta: 'orbita-violeta', shenron: 'dragon-celestial', pesadilla: 'eclipse-carmesi', maestro: 'dunas-de-oro', renacer: 'aurora-boreal' },
  };
  // el marco (o fondo) id que vale: el mismo, el nuevo de uno de antes o el de siempre
  SS.pfId = (k, id) => {
    const L = k === 'marco' ? SS.PF_MARCOS : SS.PF_FONDOS, has = (v) => L.some((x) => x.id === v);
    if (has(id)) return id;
    const n = SS.PF_ANTES[k][id];
    return n && has(n) ? n : k === 'marco' ? SS.PF_MARCO0 : SS.PF_FONDO0;
  };

  // Los tres personajes favoritos de la tarjeta del perfil (19-12-2026, Sergio: «Sus 3 personajes favoritos»; hasta
  // entonces, uno: perfil.fav), de una cuenta d (la tuya o cualquier otra de este dispositivo, tal como está guardada):
  // [el del pedestal de en medio, el de la izquierda, el de la derecha], cada uno el id de un personaje que tiene o null.
  // Las cuentas de antes, con su favorito de entonces en medio. (perfil.fav se sigue guardando, el primero que haya: es lo
  // que leen las versiones de antes del juego, que comparten el guardado con las vistas previas)
  SS.PF_FAVS_N = 3;
  SS.pfFavs = (d) => {
    const p = (d && d.perfil) || {}, chars = (d && d.chars) || {}, out = [], seen = new Set();
    const L = Array.isArray(p.favs) && p.favs.some(Boolean) ? p.favs : [p.fav];
    for (let i = 0; i < SS.PF_FAVS_N; i++) {
      const id = L[i];
      const ok = typeof id === 'string' && SS.CHARS[id] && chars[id] && chars[id].owned && !seen.has(id);
      if (ok) seen.add(id);
      out.push(ok ? id : null);
    }
    return out;
  };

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
