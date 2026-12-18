/* Anime Survivor — jefes, terrenos, grietas dimensionales y habilidades especiales de los jefes (los territorios se
   quitaron el 29-11-2026: _retirado/territorios/).
   Los enemigos de la partida son, de momento, los personajes de la Colección (todos menos el que se juega): se
   configuran en FOE, al principio de js/game.js (los enemigos anteriores están en _retirado/; SS.ENEMIES y
   SS.ENEMY_SKILLS, los esbirros que podía invocar un jefe, vacíos, se quitaron el 02-12-2026). Jefes: los de las
   grietas (SS.BOSSES, con su hoja de animación; en cada grieta sale uno al azar; desde el 28-11-2026, 20: Kurama, los
   otros nueve bijū y diez bestias de One Piece; desde el 14-12-2026, 27, con siete diablos de Black Clover). El provisional, el Campeón del Coliseo dibujado a mano, se quitó al
   llegar Kurama.

   Jefe (SS.BOSSES[id]): name, title, hp, spd, dmg, pats: ['fan', 'ring', 'dash', 'slam', 'spiral', 'meteor', 'push', 'beam', 'teleport'],
     rift (sale en las grietas), color (el de sus proyectiles y su aura), r (radio de
     su cuerpo en el suelo), body (altura del centro de su cuerpo: ahí le dan los proyectiles), top (altura de su
     cabeza: ahí salen los números de daño), mouth (altura desde la que lanza sus proyectiles), sheet (su hoja de
     animación, como la de un personaje: ver js/sprites/anim.js; se pide como 'boss:<id>'). Sus animaciones: idle
     (quieto), walk (caminando hacia el jugador), punch (su ataque: lo hace antes de cada patrón, que sale en su
     fotograma `hit`) y dead (derrota; luego se desvanece).
   La partida va por tiempo (ver js/game.js). Al minuto 30 llega el jefe final, Shenron, al que no se puede derrotar. */
(function () {
  'use strict';
  const SS = window.SS;

  // Hoja de un jefe exportado de PixelLab como Kurama (28-11-2026, los 19 nuevos): quieto (la imagen de cada dirección,
  // sin reposo animado), caminando (8 fotogramas), ataque (9: el patrón sale en su fotograma hit, contando desde 0) y
  // derrota (9). k: 1,5 px de la hoja por px del juego, como Kurama (todos vienen dibujados a la misma escala). o: filas
  // distintas de las 8 o 9 de siempre (p. ej. o.punch, si sobran fotogramas al final)
  const seq = (n, c) => Array.from({ length: c }, (_, i) => n + '-' + (i + 1));
  const plSheet = (hit, o = {}) => ({
    k: 1.5,
    anims: {},
    dirAnims: {
      idle: { rows: ['idle-1'], fps: 1, side: 3 },
      walk: { rows: o.walk || seq('walk', 8), fps: 10, side: 2 },
      punch: { rows: o.punch || seq('punch', 9), fps: 14, once: true, hit, side: 3 },
      dead: { rows: o.dead || seq('dead', 9), fps: 9, once: true, side: 3 },
    },
  });
  const WIN = ' · derrótalo para ganar una habilidad especial';
  // Jefes de las grietas: en cada grieta sale uno al azar de los que tienen hoja (SS.riftBosses; si hay varios, no
  // repite hasta haber salido todos en la partida). Su vida se escala con el minuto en que se entra (ver spawnBoss).
  // Llegan como exportaciones de PixelLab (pixel art en 8 direcciones) en assets/bosses/src/<id>/: se pasa
  // tools/pack-characters.ps1 -Only <id> y se añade aquí su ficha.
  SS.BOSSES = {
    // Kurama, el Zorro de Nueve Colas (PERSONAJES/JEFES DE LAS GRIETAS/KURAMA): quieto (la imagen de cada dirección,
    // la exportación no trae reposo animado), caminando (8 fotogramas), ataque (9: se agazapa y lanza un mordisco; el
    // patrón sale en el 5.º) y derrota (9: se desploma). Unos 150 × 140 px por fotograma: a 1,5 px de la hoja por px del
    // juego mide unos 95 de alto, algo menos del doble que el jugador (en partida, desde el 28-11-2026, se dibuja
    // BOSS_SIZE veces más grande, ~145: ver js/game.js; r, body, top y mouth, a este tamaño). Ataques: ráfagas de chakra en abanico y en
    // círculo, embestida, zarpazos que caen donde está el jugador, rugido que empuja y la Bijūdama en línea (beam).
    kurama: {
      name: 'Kurama', title: 'El Zorro de Nueve Colas · derrótalo para ganar una habilidad especial', rift: true, color: '#ff7a1a',
      hp: 1200, spd: 40, dmg: 12, r: 24, body: 40, top: 100, mouth: 40,
      pats: ['fan', 'dash', 'slam', 'ring', 'push', 'beam'],
      sheet: {
        k: 1.5,
        anims: {},
        // side: la columna para cuando no se dibuja en 8 direcciones (no se usa en partida)
        dirAnims: {
          idle: { rows: ['idle-1'], fps: 1, side: 3 },
          walk: { rows: ['walk-1', 'walk-2', 'walk-3', 'walk-4', 'walk-5', 'walk-6', 'walk-7', 'walk-8'], fps: 10, side: 2 },
          punch: { rows: ['punch-1', 'punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3 },
        },
      },
    },
    // ---- Nuevos jefes (28-11-2026; PERSONAJES/JEFES DE LAS GRIETAS/NUEVOS JEFES): los otros nueve bijū de Naruto y diez
    // bestias de One Piece. Como Kurama: exportaciones de PixelLab en 8 direcciones, de 65 a 105 px del juego de alto
    // (Kurama, 97; en partida, × BOSS_SIZE, 1,5). Su vida (hp), velocidad (spd) y daño (dmg), cerca de los de Kurama (1200, 40, 12): los grandes y
    // lentos, más vida; los ágiles, menos. r, body, top y mouth, medidos sobre su dibujo (ver arriba). ----
    // Bijū, por número de colas
    shukaku: {
      name: 'Shukaku', title: 'El Mapache de Arena de Una Cola' + WIN, rift: true, color: '#e0b45a',
      hp: 1100, spd: 38, dmg: 12, r: 21, body: 38, top: 94, mouth: 50,
      pats: ['fan', 'spiral', 'slam', 'meteor', 'beam'], // balas de aire, lluvia de arena y su rayo
      sheet: plSheet(5),
    },
    matatabi: {
      name: 'Matatabi', title: 'La Gata de Fuego Azul de Dos Colas' + WIN, rift: true, color: '#3a8cff',
      hp: 1000, spd: 52, dmg: 12, r: 20, body: 36, top: 88, mouth: 48,
      pats: ['fan', 'dash', 'teleport', 'spiral', 'ring'], // ágil: salta sobre ti y escupe llamas azules
      sheet: plSheet(4),
    },
    isobu: {
      name: 'Isobu', title: 'La Tortuga de Tres Colas' + WIN, rift: true, color: '#5ab4d8',
      hp: 1400, spd: 32, dmg: 11, r: 25, body: 32, top: 86, mouth: 28,
      pats: ['ring', 'dash', 'push', 'slam', 'beam'], // lenta y dura: rueda contra ti y levanta olas
      sheet: plSheet(5),
    },
    songoku: {
      name: 'Son Gokū', title: 'El Rey Mono de Cuatro Colas' + WIN, rift: true, color: '#ff5a1a',
      hp: 1200, spd: 42, dmg: 13, r: 19, body: 32, top: 78, mouth: 44,
      pats: ['meteor', 'fan', 'slam', 'dash', 'beam'], // lava: rocas fundidas que caen donde estás
      sheet: plSheet(5),
    },
    kokuo: {
      name: 'Kokuō', title: 'El Caballo Delfín de Cinco Colas' + WIN, rift: true, color: '#e6ecff',
      hp: 1150, spd: 48, dmg: 13, r: 23, body: 46, top: 108, mouth: 70,
      pats: ['dash', 'push', 'ring', 'fan', 'slam'], // embestidas y vapor que aparta
      sheet: plSheet(4),
    },
    saiken: {
      name: 'Saiken', title: 'La Babosa de Seis Colas' + WIN, rift: true, color: '#b4f06a',
      hp: 1300, spd: 30, dmg: 11, r: 25, body: 34, top: 88, mouth: 44,
      pats: ['spiral', 'ring', 'slam', 'push', 'snakes'], // burbujas ácidas, algunas te persiguen
      sheet: plSheet(5),
    },
    chomei: {
      name: 'Chōmei', title: 'El Escarabajo de Siete Colas' + WIN, rift: true, color: '#a6e04a',
      hp: 1000, spd: 50, dmg: 12, r: 24, body: 40, top: 88, mouth: 46,
      pats: ['snakes', 'fan', 'teleport', 'dash', 'spiral'], // vuela: aparece a tu lado y suelta insectos que te persiguen
      sheet: plSheet(4),
    },
    gyuki: {
      name: 'Gyūki', title: 'El Toro Pulpo de Ocho Colas' + WIN, rift: true, color: '#e0466e',
      hp: 1300, spd: 40, dmg: 13, r: 25, body: 38, top: 92, mouth: 52,
      pats: ['slam', 'dash', 'fan', 'beam', 'push', 'snakes'], // tentáculos que golpean, tinta y su Bijūdama
      sheet: plSheet(5),
    },
    jubi: {
      name: 'Jūbi', title: 'El Diez Colas' + WIN, rift: true, color: '#e0283c',
      hp: 1500, spd: 36, dmg: 14, r: 25, body: 34, top: 88, mouth: 40,
      pats: ['ring', 'meteor', 'beam', 'slam', 'spiral', 'push'], // el más fuerte: de todo un poco
      sheet: plSheet(5),
    },
    // Bestias de One Piece
    laboon: {
      name: 'Laboon', title: 'La Ballena del Cabo Gemelo' + WIN, rift: true, color: '#4a8ad8',
      hp: 1400, spd: 34, dmg: 12, r: 24, body: 28, top: 70, mouth: 22,
      pats: ['dash', 'push', 'ring', 'slam'], // embiste y salpica en círculo
      sheet: plSheet(5),
    },
    senorcosta: {
      name: 'Señor de la Costa', title: 'El Rey Marino que se llevó el brazo de Shanks' + WIN, rift: true, color: '#3ab4a0',
      hp: 1300, spd: 42, dmg: 13, r: 24, body: 40, top: 98, mouth: 62,
      pats: ['dash', 'fan', 'beam', 'slam', 'ring'],
      sheet: plSheet(6),
    },
    momoo: {
      name: 'Momoo', title: 'La Vaca Marina de Arlong' + WIN, rift: true, color: '#7ad07a',
      hp: 1200, spd: 40, dmg: 12, r: 24, body: 34, top: 88, mouth: 36,
      pats: ['dash', 'push', 'fan', 'ring'],
      sheet: plSheet(6),
    },
    megalo: {
      name: 'Megalo', title: 'El Tiburón de la Princesa Shirahoshi' + WIN, rift: true, color: '#ffd23a',
      hp: 1100, spd: 46, dmg: 12, r: 24, body: 34, top: 84, mouth: 30,
      pats: ['dash', 'fan', 'slam', 'ring'],
      sheet: plSheet(7),
    },
    wadatsumi: {
      name: 'Wadatsumi', title: 'El Gigante de las Profundidades' + WIN, rift: true, color: '#ffa07a',
      hp: 1400, spd: 32, dmg: 13, r: 22, body: 34, top: 84, mouth: 50,
      pats: ['push', 'slam', 'meteor', 'beam'], // se hincha y sopla
      sheet: plSheet(4),
    },
    zunesha: {
      name: 'Zunesha', title: 'El Elefante que Carga Zou' + WIN, rift: true, color: '#b4c88a',
      hp: 1500, spd: 30, dmg: 14, r: 24, body: 44, top: 100, mouth: 50,
      pats: ['slam', 'meteor', 'push', 'ring'], // pisotones y escombros de la isla que lleva encima
      sheet: plSheet(5),
    },
    devorador: {
      name: 'Devorador de Islas', title: 'El Pez Gigante que Engulle Islas' + WIN, rift: true, color: '#ff4a5a',
      hp: 1300, spd: 36, dmg: 13, r: 24, body: 34, top: 88, mouth: 30,
      pats: ['dash', 'fan', 'ring', 'push'],
      // (su «derrota» de PixelLab no lo es: en las 8 direcciones abre la boca y vuelve a cerrarla. Mientras no llegue otra,
      // abre la boca y se queda así mientras se desvanece; del 5.º al 9.º, en los que la cierra, ya no van en su hoja desde
      // el 02-12-2026: ver $PL_SKIP en tools/pack-characters.ps1)
      sheet: plSheet(5, { dead: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-4', 'dead-4', 'dead-4'] }),
    },
    birdy: {
      name: 'Birdy', title: 'El Ave Marina de Plumón Rosa' + WIN, rift: true, color: '#ff8ac8',
      hp: 1000, spd: 48, dmg: 11, r: 21, body: 38, top: 94, mouth: 64,
      pats: ['fan', 'dash', 'spiral', 'teleport'],
      sheet: plSheet(5),
    },
    mottled: {
      name: 'Mottled', title: 'La Bestia Marina de Rayas' + WIN, rift: true, color: '#dcdcff',
      hp: 1200, spd: 40, dmg: 12, r: 24, body: 32, top: 84, mouth: 28,
      pats: ['ring', 'spiral', 'dash', 'push'],
      sheet: plSheet(4),
    },
    pulpoglobo: {
      name: 'Pulpo Globo', title: 'El Pulpo que Flota como un Globo' + WIN, rift: true, color: '#c86ad8',
      hp: 1100, spd: 34, dmg: 12, r: 18, body: 42, top: 94, mouth: 50,
      pats: ['snakes', 'meteor', 'ring', 'teleport'], // tentáculos que te persiguen
      sheet: plSheet(6),
    },
    // ---- Diablos de Black Clover (14-12-2026, Sergio: «vamos a añadir bosses nuevos y quiero que les pongas todo lo
    // que tienen los bosses anteriores»): exportaciones de PixelLab como las de antes (168 px de lienzo, en 8
    // direcciones; quietos, caminando, ataque y derrota), en assets/bosses/src/<id>/, empaquetadas con
    // tools/pack-pixellab.py --jefe. Humanoides con alas: de 96 (Adramelech) a 109 px del juego de alto (alas y cuernos
    // incluidos); su r, más estrecho que el de las bestias (solo pisan sus pies o su capa). Vida, velocidad y daño
    // elegidos por Claude: Lucifero, el rey del Inframundo, como el Jūbi (el más fuerte); las diablesas sueltas, ágiles
    // y con menos vida. Sus tipos, en SS.BOSS_TIPOS (js/data/tipos.js); su combate en las grietas, en
    // js/data/jefes-grieta.js ----
    adramelech: {
      name: 'Adramelech', title: 'Uno de los Tres Reyes del Inframundo' + WIN, rift: true, color: '#8a7cff',
      hp: 1400, spd: 38, dmg: 13, r: 20, body: 44, top: 100, mouth: 56,
      pats: ['teleport', 'fan', 'spiral', 'beam', 'slam'], // aparece a tu lado y lanza rayos oscuros
      sheet: plSheet(5),
    },
    gemelos: {
      name: 'Demonios Gemelos', title: 'La Fusión de Lilith y Naamah' + WIN, rift: true, color: '#ff8a4a',
      hp: 1450, spd: 40, dmg: 14, r: 22, body: 50, top: 111, mouth: 64,
      pats: ['fan', 'spiral', 'ring', 'meteor', 'beam', 'dash'], // fuego y hielo por todas partes
      sheet: plSheet(5),
    },
    lilith: {
      name: 'Lilith', title: 'La Diablesa del Hielo' + WIN, rift: true, color: '#8fd8ff',
      hp: 1100, spd: 46, dmg: 12, r: 18, body: 48, top: 108, mouth: 62,
      pats: ['fan', 'ring', 'slam', 'spiral', 'push'], // carámbanos y ventisca
      sheet: plSheet(5),
    },
    lucifero: {
      name: 'Lucifero', title: 'El Rey Supremo del Inframundo' + WIN, rift: true, color: '#b48cff',
      hp: 1500, spd: 40, dmg: 14, r: 20, body: 50, top: 108, mouth: 64,
      pats: ['slam', 'push', 'meteor', 'ring', 'dash', 'beam'], // gravedad: te aplasta, te empuja y hace caer rocas
      sheet: plSheet(4),
    },
    megicula: {
      name: 'Megicula', title: 'La Diablesa de las Maldiciones' + WIN, rift: true, color: '#c86ae0',
      hp: 1300, spd: 36, dmg: 13, r: 22, body: 44, top: 104, mouth: 60,
      pats: ['snakes', 'teleport', 'ring', 'spiral', 'slam'], // maldiciones que te persiguen
      sheet: plSheet(5),
    },
    naamah: {
      name: 'Naamah', title: 'La Diablesa del Fuego' + WIN, rift: true, color: '#ff5a7a',
      hp: 1100, spd: 48, dmg: 12, r: 18, body: 50, top: 110, mouth: 64,
      pats: ['fan', 'meteor', 'dash', 'spiral', 'beam'], // llamaradas y lluvia de fuego
      sheet: plSheet(5),
    },
    zagred: {
      name: 'Zagred', title: 'El Diablo que Engañó a los Elfos' + WIN, rift: true, color: '#9aa8d8',
      hp: 1250, spd: 44, dmg: 13, r: 18, body: 50, top: 112, mouth: 64,
      pats: ['beam', 'teleport', 'snakes', 'fan', 'slam'], // sus palabras se hacen realidad: rayos y conjuros que persiguen
      sheet: plSheet(4),
    },
  };
  // Los jefes que pueden salir en las grietas: los de rift con hoja de animación
  SS.riftBosses = () => Object.keys(SS.BOSSES).filter((id) => SS.BOSSES[id].rift && SS.Anim && SS.Anim.has('boss:' + id));

  // ---------- Terrenos de la partida ----------
  // Los mapas nuevos del usuario (09-12-2026; sus biomas, en js/terrain.js). Toda partida empieza en el primero y
  // cambia al siguiente cada 5 minutos: 6 mapas hasta el minuto 30. FINAL_TERRAIN es el del jefe final (minuto 30), una
  // arena cerrada; RIFT_TERRAIN, el de las grietas dimensionales (cerrado en un cuadrado: ver enterRift en js/game.js).
  // color: el del aviso con su nombre al llegar a él. (Del 09-12-2026 por la mañana a este cambio no hubo mapas: un
  // suelo vacío, «vacio»; los de antes, en el historial de git.)
  SS.TERRAINS = [
    { name: 'Aldea de Konoha', biome: 'konoha', color: '#9ad86a' }, // el primer mapa de toda partida
    // (12-12-2026 por la noche, Sergio: «quiero cambiar Wano Kuni por Marineford»; antes, aquí: Wano Kuni, biome 'wano',
    // color '#ffb0c8', borrado con los demás mapas de antes)
    { name: 'Marineford', biome: 'marineford', color: '#8fd0ff' },
    { name: 'Planeta Namek', biome: 'namek', color: '#7ae0c8' },
    { name: 'Shibuya Town', biome: 'shibuya', color: '#c8c8d8' },
    { name: 'Palacio Negro', biome: 'palacio', color: '#d887ff' },
    { name: 'Continente Oscuro', biome: 'continente', color: '#ff8a6a' },
  ];
  SS.FINAL_TERRAIN = { name: 'Arena Final', biome: 'arena', color: '#ffd27a' };
  SS.RIFT_TERRAIN = { name: 'Grieta Dimensional', biome: 'grieta', color: '#b46aff' };
  // Las 11 arenas legendarias de las grietas, una por tipo (18-12-2026, Sergio: «Jefes y grietas con 11 arenas
  // legendarias, una por tipo. Quiero que haya una arena con cada tipo de color y que en los bosses con dos tipos que
  // aparezcan a veces en una y otras en la otra; puedes usar efectos pixelfx»): cada grieta es la arena del tipo de su
  // jefe (con dos tipos, uno de los dos al azar, SS.riftArena); sin tipo, la Grieta Dimensional de siempre
  // (RIFT_TERRAIN). Su suelo y sus dibujos, los de la grieta con los colores del tipo (biome grieta-<tipo>, js/terrain.js);
  // su nombre (Claude), con el del jefe al entrar (UI.riftIntro), y sus adornos de pixelfx (aspecto arena-<tipo>,
  // js/data/jefes-fx.js). Ningún jefe es de Luz todavía: su arena, el Templo del Alba, solo sale con ?mapa=grieta-luz
  SS.RIFT_ARENAS = {};
  for (const [t, name] of [['fuego', 'Caldera Carmesí'], ['electrico', 'Santuario del Trueno'], ['agua', 'Glaciar Abisal'],
    ['tierra', 'Cañón de Ámbar'], ['oscuro', 'Abismo del Vacío'], ['fantasmal', 'Cementerio de Almas'],
    ['natural', 'Selva Primigenia'], ['luz', 'Templo del Alba'], ['fisico', 'Coliseo de Piedra'],
    ['viento', 'Cumbres del Vendaval'], ['psiquico', 'Laberinto Onírico']]) {
    // (color: el de su tipo; js/data/tipos.js carga después que este archivo)
    SS.RIFT_ARENAS[t] = { name, biome: 'grieta-' + t, tipo: t, fx: 'arena-' + t, get color() { return (SS.TIPOS && SS.TIPOS[t] && SS.TIPOS[t].color) || '#b46aff'; } };
  }
  // el tipo de la arena de la grieta del jefe id (uno de los suyos al azar; null, sin tipo o sin su arena)
  SS.riftArena = (id, rnd = Math.random) => {
    const tp = ((SS.BOSSES && SS.BOSSES[id] && SS.BOSSES[id].tipos) || []).filter((t) => SS.RIFT_ARENAS[t]);
    return tp.length ? tp[Math.floor(rnd() * tp.length)] : null;
  };
  // Partida de prueba de un mapa (12-12-2026, Sergio: «dame una versión de prueba de todos los mapas que has cambiado»):
  // con ?mapa=<su biome> (o #mapa=...) en la dirección, por ejemplo ?mapa=namek, la partida empieza en ese mapa y se
  // queda en él hasta el minuto 30 (ver el constructor de Game, updateTime y terrainIntro en js/game.js). También la
  // Arena Final (?mapa=arena) y la Grieta Dimensional (?mapa=grieta), cerradas en su cuadrado, con los enemigos de
  // siempre. El terreno (de SS.TERRAINS, salvo el primero, que ya es donde empieza toda partida, o uno de esos dos), o
  // null: sin prueba
  SS.MAPA_PRUEBA = (() => {
    try {
      // (y las arenas de las grietas por tipo: ?mapa=grieta-fuego...)
      const m = /[?#&]mapa=([a-z-]+)/i.exec((location.search || '') + (location.hash || ''));
      return (m && [...SS.TERRAINS.slice(1), SS.FINAL_TERRAIN, SS.RIFT_TERRAIN, ...Object.values(SS.RIFT_ARENAS)].find((T) => T.biome === m[1].toLowerCase())) || null;
    } catch (e) { return null; }
  })();

  // (Hasta el 29-11-2026 había 6 territorios, SS.LEVELS: cada partida era de uno, con su dificultad y su música, y
  // aguantar 30 minutos desbloqueaba el siguiente. Se quitaron: están en _retirado/territorios/. Toda partida es igual.)

  // ---------- Grietas dimensionales ----------
  // Se abren de vez en cuando durante la partida (si hay algún jefe de grieta: SS.riftBosses). Dentro se lucha contra
  // un jefe al azar en el terreno de las grietas (SS.RIFT_TERRAIN) cerrado en un cuadrado; al entrar, su nombre
  // en grande (UI.riftIntro); al derrotarlo se gana una habilidad especial (SS.SPECIALS, abajo) (y hasta el 01-12-2026, 5 tickets de invocación).
  // (Hasta el 21-11-2026 cada grieta tenía dos reliquias, relics, que se elegían al ganar: se quitaron; están en
  // _retirado/reliquias-dimensionales/.)
  // Desde el 21-11-2026 no tienen nombres propios: todas son la «Grieta Dimensional», del morado de su portal. Antes había
  // 4, cada una con su nombre, su subtítulo y su color: Prisión de Kurama (El interior de Naruto, naranja), Monte Myōboku
  // (La tierra de los sapos, verde), Mundo del Tsukuyomi (Genjutsu del Mangekyō, rojo) y Dimensión Kamui (El espacio de
  // Obito, lavanda). Sus 4 músicas siguen: biome, una al azar cada vez que se entra.
  SS.RIFTS = [
    { id: 'grieta', name: 'Grieta Dimensional', biome: ['kuramaCage', 'myoboku', 'tsukuyomi', 'kamui'], color: '#b46aff' },
  ];

  // Habilidades especiales (21-11-2026): cada jefe derrotado da, además de su experiencia, una al azar (no se elige;
  // todas con la misma probabilidad; pueden repetirse). Solo se lleva una a la vez: si ya tienes una, el siguiente jefe
  // te ofrece otra al azar (cualquiera menos la que llevas) y decides si la cambias o te quedas con la tuya
  // (Game.grantSpecial y UI.specialGain). Mientras la llevas, sus estadísticas (s, con las
  // mismas claves que las pasivas: dmg es la potencia, todo el daño que haces; cast, la velocidad de casteo) y su aura
  // alrededor del personaje (aura: el dibujo de js/game.js, ver drawAura). icon: su icono (assets/specials/<carpeta>/
  // icono.png, 128 px; s_<id> en SS.Icons). Todo lo que se puede retocar está aquí.
  //  - Manto del Kyubi: +50 % de potencia y +10 % de velocidad de casteo; aura roja translúcida con burbujas.
  //  - Super Saiyan: +50 % de velocidad de movimiento y un dash (dash: recarga cd s; recorre dist px del juego en time s,
  //    sin recibir daño; ver Game.dash) con Espacio / Mayús o su botón; aura dorada que parpadea, con destellos y rayos.
  //  - Ayuda de Nero: Nero (el pájaro de Secre) te acompaña volando y se lanza contra los enemigos cercanos, dañando a
  //    los que atraviesa (pet: su compañero, ver NERO y updateNero en js/game.js); y la cámara se aleja (zoom: el campo
  //    de visión, 1,75 veces más ancho y alto que el de la cámara normal).
  //  - Kage Bunshin: dos clones de sombra del personaje a su espalda, uno a cada lado, algo translúcidos (clones: n
  //    clones; cada uno lanza una sola técnica al azar de la build, con dmg × su daño y cast × su velocidad de casteo;
  //    ver KAGE y updateClones en js/game.js).
  //  - Arena Protectora de Gaara (10-12-2026, la primera de las nuevas de Sergio; kind: su clase, «Reliquia», que sale
  //    junto a su nombre al ganarla): −10 % de daño recibido (s.dmgIn: lo que resta a cada golpe, después de la
  //    armadura) y un escudo de arena que bloquea un ataque mortal cada block.cd s (block: el golpe que le dejaría sin
  //    vida, también los del jefe final, no hace nada; sube una cúpula de arena alrededor del personaje, que es
  //    invulnerable mientras dura, y el que le ha golpeado sale empujado push px en pushT s, si está a menos de near px;
  //    ver blockHit y SAND en js/game.js).
  //  - Modo Sabio (10-12-2026, Sergio; Transformación): +15 % de área (s.area) y +10 % de probabilidad de crítico
  //    (s.crit), siempre (Sergio lo pensó para 12 s y eligió que fuera siempre activo). Y los ojos del Modo Sabio encima
  //    del personaje (eyes, ver EYES y drawEyes en js/game.js).
  //  - Mangekyō Sharingan (10-12-2026, Sergio; Reliquia): +15 % de daño crítico (s.critDmg, se suma al ×1,5) y, en un
  //    crítico, a veces (amaterasu.chance) llamas negras de Amaterasu sobre el enemigo: arde dur s y cada tick s recibe
  //    k × el daño del crítico por segundo (amaterasuOn). Siempre, los ojos del Mangekyō encima del personaje.
  //  - Semilla del Ermitaño (10-12-2026, Sergio; Reliquia): con la vida por debajo de seed.below (35 %) y la semilla
  //    lista, se la come sola: recupera seed.heal (20 %) de su vida máxima y vuelve a tenerla seed.cd s después (75; la
  //    misma recarga, P.specCd, que el bloqueo de Gaara, con su cortina en el HUD; ver seedTick en js/game.js).
  //  - Scouter Saiyan (10-12-2026, Sergio; Reliquia): +scouter (18 %) de daño contra élites y jefes, que llevan encima
  //    su marca de punto débil (drawScouter).
  //  - Godspeed de Killua (10-12-2026, Sergio; Transformación): +20 % de velocidad de movimiento (s.spd) y +10 % de
  //    velocidad de ataque (s.cast), siempre (Sergio lo pensó para 10 s; como con el Modo Sabio, siempre activo), un aura
  //    eléctrica pequeña (aura 'godspeed', drawGodspeed) y descargas: cada golpe (no los de daño continuo) tiene
  //    shock.chance de electrocutar al enemigo, un rayo que le hace shock.k × el daño del golpe, de tipo Eléctrico
  //    (shockHit).
  //  - Potclean (APR) (10-12-2026, Sergio; Compañero): se pega al enemigo más fuerte que tenga cerca (a menos de
  //    potclean.range px; un jefe antes que un élite y un élite antes que uno normal) y le marca: +mark (10 %) de daño
  //    contra él. Mientras no te peguen, la deuda de Nen se llena sola en potclean.fill s (desde el 11-12-2026, a
  //    petición de Sergio; antes solo con golpes), y cada golpe que le das la adelanta 1/hits. Llena, explota: dmg × la
  //    potencia del personaje (S.dmg) más k × el daño de los golpes de la racha, al marcado y a los que estén a menos de
  //    r px, y los aturde stun s (los jefes, stunBoss s; el jefe final, no). Si te pegan, la deuda vuelve a 0 (potTick,
  //    potHit y potBoom en js/game.js).
  //  - Cadenas de Kurapika (10-12-2026, Sergio; Reliquia): +chains.boss (12 %) de daño contra jefes y, cada chains.cd s
  //    (6; la recarga P.specCd, con su cortina en el HUD), una cadena envuelve al enemigo más peligroso a menos de
  //    chains.range px y lo inmoviliza chains.dur s (1): ni anda ni ataca. «Vulnerables»: los enemigos normales y los
  //    élites (un élite antes que uno normal; entre iguales, el que más daño hace y, si no, el más cercano); los jefes no
  //    (chainTick en js/game.js; el dibujo, CHAINS).
  //  - Rika (10-12-2026, Sergio; Compañero): +rika.melee (10 %) de daño con las técnicas cuerpo a cuerpo (las de los
  //    perfiles de rika.prof: el Ataque frontal, el Barrido horizontal y el Ataque de teletransporte, que golpean al
  //    enemigo de cerca) y, cada rika.cd s (8; P.specCd, con su cortina en el HUD), se manifiesta: se lanza contra el
  //    grupo más grande de enemigos a menos de rika.range px y golpea a todos los que estén a menos de rika.r px, con
  //    rika.dmg × la potencia del personaje; luego desaparece (rikaTick en js/game.js; el dibujo, RIKA).
  //  - Seis Ojos (10-12-2026, Sergio; Reliquia): −10 % de tiempo de recarga de las técnicas (s.cdr: la recarga × 0,9,
  //    aparte de la velocidad de casteo) y +8 % de probabilidad de crítico (s.crit).
  //  - Dedo de Sukuna (10-12-2026, Sergio; Reliquia maldita): +18 % de daño (s.dmg, la potencia) y +8 % de daño recibido
  //    (s.vuln: lo contrario de dmgIn, después de la armadura).
  //  - Sylph (Bell) (10-12-2026, Sergio; Compañero): un hada vuela junto al jugador. +8 % de velocidad de proyectiles
  //    (s.projSpd: los de las técnicas que disparan, ver addProj) y, cada sylph.cd s (7; P.specCd, con su cortina en el
  //    HUD), tres cuchillas de viento a los enemigos más cercanos (sylphTick en js/game.js; el dibujo, SYLPH).
  //  - Rouge, el Gato del Destino (10-12-2026, Sergio; Compañero): +8 % de evasión (s.dodge) y, cada rouge.cd s (40;
  //    P.specCd, con su cortina en el HUD), anula un golpe importante: el que le quitaría rouge.big (15 %) de su vida
  //    máxima o más, o le mataría (rougeHit en js/game.js; el gato que cruza, ROUGE); queda invulnerable rouge.inv s.
  //  - Unión Diabólica (10-12-2026, Sergio; Transformación): +15 % de potencia (s.dmg) y +2 perforaciones (s.pierce: los
  //    proyectiles que se paran al dar a alguien, el Estallido, el teledirigido y, desde el 11-12-2026, el Proyectil
  //    recto, atraviesan a dos más; los demás ya
  //    atraviesan a todos; ver addProj), siempre (Sergio lo pensó para 12 s; como con el Modo Sabio, siempre activo), y
  //    un aura oscura con detalles rojos (aura 'diabolica', drawDiabolica).
  //  - Grimorio de Cuatro Hojas (10-12-2026, Sergio; Reliquia): +10 % de potencia (s.dmg: el daño de las técnicas) y
  //    −5 % de recarga (s.cdr).
  //  - Zeus (10-12-2026, Sergio; Compañero): una pequeña nube vuela junto al jugador y, cada zeus.cd s (8; P.specCd, con
  //    su cortina en el HUD), lanza un rayo que rebota entre tres enemigos cercanos (zeusTick en js/game.js; la nube,
  //    ZEUS). +10 % de daño eléctrico (zeus.elec: los golpes de tipo eléctrico, en hitEnemy) y, al primero, con
  //    zeus.stun de probabilidad, un aturdimiento (e.stunT; los números de daño, alcance y aturdimiento, de Claude).
  //  - Enma (10-12-2026, Sergio; Reliquia): +12 % de potencia (s.dmg) y sangrado acumulable (bleed: cada golpe suma un
  //    stack, hasta 5, y lo renueva 3 s; cada stack hace un 4 % del último golpe por segundo; bleedOn en js/game.js;
  //    los números, de Claude). Sin espada flotando (lo pidió Sergio): solo las gotas de sangre en los enemigos.
  //  - Gear 5 (10-12-2026, Sergio; Transformación): +15 % de área (s.area) y +15 % de potencia (s.dmg), siempre (Sergio lo
  //    pensó para 12 s; como con el Modo Sabio, siempre activo), un aura blanca (aura 'gear5', drawGear5) y, a veces
  //    (gear5.chance), el golpe hace rebotar al enemigo (no a los jefes): sale empujado dando dos botes (gear5Bounce).
  SS.SPECIALS = {
    mantoKyubi: { name: 'Manto del Kyubi', desc: '+50 % de potencia (daño de tus técnicas) y +10 % de velocidad de casteo', s: { dmg: 0.5, cast: 0.1 }, icon: 'assets/specials/manto-kyubi/icono.png', color: '#ff8a1a', aura: 'kyubi' },
    superSaiyan: { name: 'Super Saiyan', desc: '+50 % de velocidad de movimiento y un dash (Espacio o su botón) que se recarga cada 10 s', s: { spd: 0.5 }, icon: 'assets/specials/super-saiyan/icono.png', color: '#ffd23a', aura: 'ssj', dash: { cd: 10, dist: 78, time: 0.16 } },
    nero: { name: 'Ayuda de Nero', desc: 'Nero te acompaña y ataca a los enemigos a su paso, y la cámara se aleja un 50 % (ves mucho más campo)', s: {}, icon: 'assets/specials/nero/icono.png', color: '#c8405a', pet: 'nero', zoom: 1.5 }, // (zoom 1,75, «un 75 %», hasta el 11-12-2026: a petición, «bájala a un 50 %»)
    kageBunshin: { name: 'Kage Bunshin', desc: 'Dos clones de sombra te acompañan, uno a cada lado. Cada uno lanza una técnica al azar de tu build, con el 20 % de tu daño y el 75 % de tu velocidad de casteo', s: {}, icon: 'assets/specials/kage-bunshin/icono.png', color: '#5aa0ff', clones: { n: 2, dmg: 0.2, cast: 0.75 } },
    arenaGaara: { name: 'Arena Protectora de Gaara', kind: 'Reliquia', desc: 'Un escudo de arena bloquea periódicamente un golpe y empuja ligeramente al atacante: −10 % de daño recibido y un bloqueo automático de un ataque mortal cada 1 minuto', s: { dmgIn: 0.1 }, icon: 'assets/specials/arena-gaara/icono.png', color: '#e8b45a', block: { cd: 60, push: 34, pushT: 0.25, near: 120 } },
    modoSabio: { name: 'Modo Sabio', kind: 'Transformación', desc: 'Aumenta la percepción y el alcance del personaje: +15 % de área de ataque y +10 % de probabilidad de crítico', s: { area: 0.15, crit: 0.1 }, icon: 'assets/specials/modo-sabio/icono.png', color: '#f5932a', eyes: 'sabio' },
    mangekyo: { name: 'Mangekyō Sharingan', kind: 'Reliquia', desc: 'Los golpes críticos ocasionalmente generan pequeñas llamas negras de Amaterasu sobre el enemigo: +15 % de daño crítico y quemadura durante 2 segundos', s: { critDmg: 0.15 }, icon: 'assets/specials/mangekyo/icono.png', color: '#e3122c', eyes: 'mangekyo', amaterasu: { chance: 0.25, dur: 2, k: 0.25, tick: 0.4 } },
    semilla: { name: 'Semilla del Ermitaño', kind: 'Reliquia', desc: 'Se consume automáticamente cuando la salud cae por debajo del 35 %, regenerándose después de un tiempo: recupera 20 % de vida. Recarga de 75 segundos', s: {}, icon: 'assets/specials/semilla/icono.png', color: '#5fd83a', seed: { below: 0.35, heal: 0.2, cd: 75 } },
    scouter: { name: 'Scouter Saiyan', kind: 'Reliquia', desc: 'Detecta puntos débiles de enemigos élite y jefes, marcándolos con un pequeño símbolo: +18 % de daño contra élites y jefes', s: {}, icon: 'assets/specials/scouter/icono.png', color: '#6cf03a', scouter: 0.18 },
    godspeed: { name: 'Godspeed de Killua', kind: 'Transformación', desc: 'Una pequeña aura eléctrica rodea al personaje y añade descargas a sus ataques: +20 % de movimiento, +10 % de velocidad de ataque y posibilidad de electrocutar', s: { spd: 0.2, cast: 0.1 }, icon: 'assets/specials/godspeed/icono.png', color: '#7cc4ff', aura: 'godspeed', shock: { chance: 0.15, k: 0.4, tipo: 'electrico' } },
    potclean: { name: 'Potclean (APR)', kind: 'Compañero', desc: 'Se adhiere a un enemigo fuerte. Mientras no te peguen, su deuda de Nen se llena sola, y más rápido con cada golpe que le das, hasta provocar una explosión de daño y un breve aturdimiento: +10 % de daño sobre enemigos marcados', s: {}, icon: 'assets/specials/potclean/icono.png', color: '#ffd84a', potclean: { mark: 0.1, fill: 6, hits: 12, dmg: 60, k: 0.5, r: 48, stun: 1, stunBoss: 0.5, range: 220 } },
    cadenas: { name: 'Cadenas de Kurapika', kind: 'Reliquia', desc: 'Una cadena inmoviliza temporalmente al enemigo más peligroso cercano: +12 % de daño contra jefes y una inmovilización periódica de 1 segundo en enemigos vulnerables', s: {}, icon: 'assets/specials/cadenas/icono.png', color: '#ff4a5e', chains: { boss: 0.12, cd: 6, dur: 1, range: 200 } },
    rika: { name: 'Rika', kind: 'Compañero', desc: 'Se manifiesta brevemente cada 8 segundos para golpear a varios enemigos y vuelve a desaparecer: +10 % de daño cuerpo a cuerpo y un golpe en área periódico', s: {}, icon: 'assets/specials/rika/icono.png', color: '#b06cff', rika: { melee: 0.1, prof: ['frontal', 'barrido', 'teletransporte'], cd: 8, dmg: 60, r: 56, range: 220 } },
    seisOjos: { name: 'Seis Ojos', kind: 'Reliquia', desc: 'El jugador percibe mejor a sus enemigos y ejecuta habilidades con mayor precisión: −10 % de tiempo de recarga y +8 % de probabilidad crítica', s: { cdr: 0.1, crit: 0.08 }, icon: 'assets/specials/seis-ojos/icono.png', color: '#4ab8ff' },
    dedoSukuna: { name: 'Dedo de Sukuna', kind: 'Reliquia maldita', desc: 'Concede más poder ofensivo, pero vuelve al personaje vulnerable: +18 % de daño infligido, pero +8 % de daño recibido', s: { dmg: 0.18, vuln: 0.08 }, icon: 'assets/specials/dedo-sukuna/icono.png', color: '#e0284a' },
    sylph: { name: 'Sylph (Bell)', kind: 'Compañero', desc: 'Una pequeña hada vuela junto al jugador y le ayuda atacando a rivales: +8 % de velocidad de proyectiles y tres cuchillas de viento cada 7 segundos', s: { projSpd: 0.08 }, icon: 'assets/specials/sylph/icono.png', color: '#8fe05a', sylph: { cd: 7, n: 3, dmg: 35, spd: 240, reach: 260, pierce: 2, r: 6 } },
    rouge: { name: 'Rouge, el Gato del Destino', kind: 'Compañero', desc: 'El gato rojo aparece cuando un enemigo va a acertar un golpe importante y cambia el destino para evitarlo: +8 % de evasión y anulación de un golpe cada 40 segundos', s: { dodge: 0.08 }, icon: 'assets/specials/rouge/icono.png', color: '#e0305a', rouge: { cd: 40, big: 0.15, inv: 0.6 } },
    unionDiabolica: { name: 'Unión Diabólica', kind: 'Transformación', desc: 'Aura oscura con detalles rojos; los ataques atraviesan más enemigos: +15 % de daño y +2 perforaciones adicionales', s: { dmg: 0.15, pierce: 2 }, icon: 'assets/specials/union-diabolica/icono.png', color: '#e0263a', aura: 'diabolica' },
    grimorio: { name: 'Grimorio de Cuatro Hojas', kind: 'Reliquia', desc: 'Potencia el rendimiento mágico del jugador y aumenta la frecuencia de habilidades: +10 % de daño de habilidades y −5 % de recarga', s: { dmg: 0.1, cdr: 0.05 }, icon: 'assets/specials/grimorio-cuatro-hojas/icono.png', color: '#5fd07a' },
    zeus: { name: 'Zeus', kind: 'Compañero', desc: 'La pequeña nube lanza un rayo que rebota entre tres enemigos cercanos cada 8 segundos: +10 % de daño eléctrico y posibilidad de aturdir al primer objetivo', s: {}, icon: 'assets/specials/zeus/icono.png', color: '#ffd23f', zeus: { cd: 8, n: 3, dmg: 50, reach: 230, jump: 130, elec: 0.1, stun: 0.35, stunT: 1, stunBoss: 0.5 } },
    enma: { name: 'Enma', kind: 'Reliquia', desc: 'La energía de la espada provoca heridas persistentes: +12 % de daño y sangrado acumulable en golpes consecutivos', s: { dmg: 0.12 }, icon: 'assets/specials/enma/icono.png', color: '#b15cff', bleed: { k: 0.04, max: 5, dur: 3, tick: 0.5 } },
    gear5: { name: 'Gear 5', kind: 'Transformación', desc: 'El personaje obtiene un aura blanca y sus golpes ocasionalmente hacen rebotar a los enemigos: +15 % de área de ataque y +15 % de daño', s: { area: 0.15, dmg: 0.15 }, icon: 'assets/specials/gear-5/icono.png', color: '#f4f0ff', aura: 'gear5', gear5: { chance: 0.1, dist: 46, time: 0.45 } },
  };
  // Las que tienen recarga (P.cds en js/game.js, con su cortina en el HUD): cuál es (su efecto, que da nombre a la
  // recarga), o undefined. Desde el 10-12-2026 cada una lleva la suya: con el Segundo y el Tercer objeto se pueden llevar
  // varias a la vez (antes, una sola recarga, P.specCd)
  const SP_CD = ['block', 'seed', 'chains', 'rika', 'sylph', 'rouge', 'zeus'];
  SS.spCdKey = (X) => (X ? SP_CD.find((k) => X[k] && X[k].cd) : undefined);
})();
