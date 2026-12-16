/* Anime Survivor — personajes jugables, rarezas y animes de la Colección.
   Se están creando de nuevo, por colecciones, con los diseños nuevos (pixel art de PixelLab animado en las 8
   direcciones): Naruto (el personaje inicial de todas las cuentas) y los nueve de la Colección de Naruto (más otros diez
   desde el 28-11-2026: Shikamaru, Chōji, Ino, Kiba, Shino, Hinata, Sai, Yamato, Hiruzen y Orochimaru), los diez de la
   Colección de One Piece (más otros diez desde el 28-11-2026: Buggy, Crocodile, Kid, Law, Hancock, Mihawk, Sabo,
   Katakuri, Roger y Shanks), los diez de la de Dragon Ball y los diez de la de Jujutsu Kaisen (estos, nuevos). Los 70
   personajes anteriores (los de Naruto, One Piece y Dragon Ball, con sus
   ilustraciones en alta resolución) se retiraron el 16-11-2026: sus fichas, hojas y retratos están en
   _retirado/personajes-anteriores-a-pixellab/ (su characters.js tiene las fichas tal cual; los que vuelven conservan
   su nombre, rareza, estadísticas y descripción, con el diseño nuevo).

   Formato de un personaje (SS.CHARS[id]) que usan la Colección, la Invocación y la partida:
     anime: 'naruto' | 'onepiece' | 'dragonball' | 'jjk' | 'blackclover' | 'hxh'   (sección de la Colección y banner de la Invocación)
     name, short, rarity (0 Común … 4 Único), role, desc
     stats: { hp, spd, atk, matk, armor, regen, crit, area?, magnet? }
       hp: su vida, según su rareza (desde el 16-12-2026, a petición: «los de rango común tienen que estar entre 80 y 90
       de vida, los de raro entre 90 y 100, los de épico entre 100 y 115 y los de único entre 120 y 135»; Legendario, que
       no lo dijo, en el hueco entre Épico y Único, 115-120). Cada uno con un número fijo dentro de su rango, en el orden
       de antes: el que más vida tenía de su rareza, arriba, repartidos en proporción (antes iban de 100 a 175)
       atk y matk: su Ataque y su Ataque Mágico (desde el 11-12-2026, a petición: antes, una sola estadística de Daño,
       dmg). Son su Daño de antes repartido según su estilo de combate (la tabla del usuario: Físico puro 130 % / 70 %,
       Especialista físico 120 / 80… Mágico puro 70 / 130; ver SS.REPARTOS en js/data/categorias.js): el Ataque, para
       sus técnicas de categoría Física; el Ataque Mágico, para las Mágicas.
     pool: [sus técnicas favoritas: le salen algo más a menudo al subir de nivel], start: [con las que empieza la partida].
       Desde el 08-12-2026 cada uno tiene en `start` su habilidad básica (su técnica de serie, gratis: Save.freeStart,
       js/save.js): empieza con ella salvo que elija otra en el Entrenamiento. Tiene que ser de su tipo; si no, se usa la
       primera de su tipo. Se ve en su ficha de la Colección («Empieza con:», js/ui.js → colSkillsHtml).
       (Todas las técnicas se ofrecen a todos los personajes: ver js/attacks.js.)
     foeSkill?, foeShot?: su técnica como enemigo y el diseño de su proyectil (ver SS.foeSkillOf y SS.foeShotOf en
       js/attacks.js); sin ellos, por turnos
     sheet: { k | h, anims, dirAnims } — animaciones a partir de sus hojas (assets/characters/src/<id>/, ver
       tools/pack-characters.ps1 y js/sprites/anim.js): k = px de la hoja por px del juego (o h = altura en px del juego);
       anims.<nombre> = { row | f, pick, fps, once, hit, ev } (dibujadas de lado) o dirAnims.<nombre> = { rows,
       side, fps, once, hit, ev } (en 8 direcciones, como Naruto). Nombres que usa la partida (todos opcionales menos
       idle): idle (reposo), walk (caminar: al avanzar despacio), run (correr), punch (su ataque: también su gesto al
       lanzar técnicas), hurt (daño) y dead (derrota).
     (El clan, los ataques básicos cuerpo a cuerpo, attacks, y el definitivo, ult, se quitaron el 02-12-2026, y también
     las animaciones que ninguna hoja traía: start, levitate, ult, cheer, dash, heavy y kick)
   y su id se añade a SS.CHAR_ORDER (orden de la Colección). SS.STARTER es el personaje que tiene toda cuenta. */
(function () {
  'use strict';
  const SS = window.SS;

  SS.RARITY = [
    { id: 0, name: 'Común', color: '#3ecf5a' },
    { id: 1, name: 'Raro', color: '#3a8dff' },
    { id: 2, name: 'Épico', color: '#a24dff' },
    { id: 3, name: 'Legendario', color: '#ffc531' },
    // Único (desde el 30-11-2026; antes se llamaba Celestial): rojo ennegrecido. text: el de sus letras, algo más claro
    // (el rojo oscuro no se lee sobre el fondo morado; en CSS, --r4t). Como Celestial fue blanco y, hasta el
    // 17-11-2026,
    // cian (#7ff0ff). (glow, el color oscuro de cada rareza, sin usar, se quitó el 02-12-2026)
    { id: 4, name: 'Único', color: '#8e0e14', text: '#e0383e' },
  ];
  // el color de las letras de una rareza (el suyo, o text si es demasiado oscuro para leerse: Único)
  SS.rarityText = (r) => { const R = SS.RARITY[r] || SS.RARITY[0]; return R.text || R.color; };

  // Animes de la Colección (cada uno es una sección y un banner de la Invocación). Una sección sin personajes se
  // muestra
  // como "próximamente". icon: su emblema ilustrado (assets/ui/anime, ver ART en js/sprites/icons.js)
  SS.ANIMES = [
    { id: 'naruto', name: 'Naruto', icon: 'a_naruto', color: '#f07c1c' },
    { id: 'onepiece', name: 'One Piece', icon: 'a_onepiece', color: '#e8402a' },
    { id: 'dragonball', name: 'Dragon Ball', icon: 'a_dragonball', color: '#ff9a1a' },
    { id: 'jjk', name: 'Jujutsu Kaisen', icon: 'a_jjk', color: '#8a5ae0' },
    { id: 'blackclover', name: 'Black Clover', icon: 'a_blackclover', color: '#f0b41e' },
    { id: 'hxh', name: 'Hunter x Hunter', icon: 'a_hxh', color: '#3cb44a' },
  ];

  // Técnicas comunes que puede aprender cualquier personaje (ninguna por ahora)
  SS.GENERIC_JUTSU = [];

  // Escala de los diseños de PixelLab: px de la hoja por px del juego, la misma para todos (la de Naruto: 92 px de alto
  // → 56 px del juego), así conservan su altura relativa (Jiraiya, más alto; Tsunade, algo más baja)
  const PL_K = 92 / 56;
  // Mismo tamaño para todos (03-12-2026): la altura de pie (px del juego) a la que se igualan todos los personajes en la
  // partida, los menús y el fondo, sea cual sea su k (ver get en js/sprites/anim.js). Así ninguno sale más grande ni más
  // pequeño que otro aunque PixelLab los dibujara a distinta altura (Youpi, Recoome o Chaoz). 0: cada uno con su k, como
  // antes. (Copia de antes del cambio en _retirado/antes-de-igualar-tamano-y-calidad/)
  SS.CHAR_SIZE = 56;

  SS.CHARS = {
    naruto: {
      anime: 'naruto', name: 'Naruto Uzumaki', short: 'Naruto', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El ninja cabezota de la Hoja que nunca se rinde y sueña con ser Hokage. ¡Dattebayo! Aguanta lo que le echen, se recupera como nadie gracias al chakra del Kyūbi y remata con su Rasengan.',
      stats: { hp: 130, spd: 1.05, atk: 1.08, matk: 1.32, armor: 2, regen: 1.0, crit: 0.1 },
      // empieza la partida con el Rasen Shuriken (ataque con nombre de js/attacks.js; como todos, también se ofrece a
      // los
      // demás personajes al subir de nivel)
      pool: ['rasenshuriken'], start: ['rasenshuriken'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/naruto: la exportación tal
      // cual, con su metadata.json; ver C) en tools/pack-characters.ps1): reposo (8 fotogramas), correr (8), ataque
      // (9: se agacha y se lanza con el puño), golpe recibido (9: se echa hacia atrás con los brazos abiertos y se
      // recompone) y derrota (9: cae de rodillas y se encoge). En partida se dibuja en la dirección en la que
      // mira, con su propio dibujo (dirAnims); en los menús y como enemigo, la columna `side`. No trae levitar: el
      // ataque
      // es su gesto al lanzar técnicas a distancia (el puñetazo al aire de castGesture en js/game.js) y, como enemigo,
      // su
      // golpe cuerpo a cuerpo y su gesto de lanzar. Sin caminar (corre siempre), sin celebración (al ganar se queda en
      // reposo) y sin efectos propios. Diseños anteriores, cada uno con su ficha: _retirado/disenos-anteriores-2026-12-04/
      // (el de PixelLab del 16-11-2026, con ATACK, golpe_recibido y derrota, hasta el 04-12-2026),
      // _retirado/naruto-pixellab-levitar/ (la primera exportación de PixelLab, con levitar),
      // _retirado/naruto-vistas-chatgpt/ (el de ChatGPT con vistas en 8 direcciones) y
      // _retirado/naruto-antes-de-8-direcciones/ (con puñetazo, Rasengan y celebración).
      sheet: {
        h: 56,
        anims: {},
        // side: la columna que se usa en los menús y como enemigo (reflejada hacia la izquierda): de tres cuartos
        // mirando
        // abajo-derecha; correr, de perfil (derecha)
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (Diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Uzumaki Naruto: reposo, correr, ataque
          // «Lower_the_body…», golpe recibido «Snap_the_upper_body…» y derrota «Collapse_the_knees…», sin ningún arreglo
          // de direcciones. El anterior, con su ficha de entonces, en _retirado/disenos-anteriores-2026-12-04/)
          // ataque: del 2.º al 9.º fotograma (el 1.º es el reposo; vuelve poco a poco al reposo). Se lanza con el puño
          // por delante en el 4.º: ahí golpea y ahí sale la técnica
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          // golpe recibido: sin el primer fotograma (el reposo), medio segundo
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de rodillas y se encoge, apoyado en el suelo desde el 5.º (temblor); nunca llega a tumbarse
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    sakura: {
      anime: 'naruto', name: 'Sakura Haruno', short: 'Sakura', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Kunoichi de la Hoja con un control del chakra impecable. Pelea de cerca y encadena puñetazos y patadas sin descanso.',
      stats: { hp: 85, spd: 1.05, atk: 1.3, matk: 0.7, armor: 1, regen: 0.5, crit: 0.08 },
      pool: [], start: ['kunaigigante'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/sakura: la exportación tal
      // cual; original en PERSONAJES/COLECCION NARUTO/HARUNO SAKURA/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa y lanza el puño (mirando a la derecha, la variante east-dd1a1817: ver $PL_DIRFIX);
          // golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    sasuke: {
      anime: 'naruto', name: 'Sasuke Uchiha', short: 'Sasuke', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El último del clan Uchiha, frío y brillante, siempre un paso por delante de su rival. Golpes rápidos cargados de electricidad y un Chidori que atraviesa todo lo que tiene delante y deja a los enemigos entumecidos.',
      stats: { hp: 115, spd: 1.1, atk: 1.0925, matk: 1.2075, armor: 1, regen: 0.5, crit: 0.14 },
      pool: [], start: ['chidori'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/sasuke: la exportación tal
      // cual; original en PERSONAJES/COLECCION NARUTO/UCHIHA SASUKE/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y abre los brazos con el puño de delante adelantado; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    jiraiya: {
      anime: 'naruto', name: 'Jiraiya', short: 'Jiraiya', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Sannin de los sapos, ermitaño, escritor y maestro de Naruto, tan pervertido como poderoso. Duro y contundente: cada puñetazo levanta polvo y su Ōdama Rasengan revienta delante de él en una gran explosión.',
      stats: { hp: 118, spd: 1.0, atk: 1.035, matk: 1.265, armor: 2, regen: 0.6, crit: 0.1 },
      pool: [], start: ['flechadefuego'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/jiraiya: la exportación
      // tal
      // cual; original en PERSONAJES/COLECCION NARUTO/JIRAIYA/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: del 2.º al 8.º fotograma (en el 9.º, mirando a la izquierda se gira de espaldas y pierde el
          // pergamino, y
          // en otras vuelve de golpe a estar de pie); golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    tsunade: {
      anime: 'naruto', name: 'Tsunade', short: 'Tsunade', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'La Quinta Hokage, Sannin y la mejor ninja médica del mundo, con una fuerza descomunal (y muy mala suerte en el juego). Durísima y con una regeneración enorme: sus puñetazos aplastan y su Ōkashō parte el suelo y le cura al acertar.',
      stats: { hp: 119, spd: 1.0, atk: 1.625, matk: 0.875, armor: 2, regen: 1.0, crit: 0.1 },
      pool: [], start: ['kunaigigante'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/tsunade: la exportación
      // tal
      // cual; original en PERSONAJES/COLECCION NARUTO/TSUNADE/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: carga el puño en guardia (hacia arriba trae un destello dibujado); golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    pain: {
      anime: 'naruto', name: 'Pain', short: 'Pain', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El líder de Akatsuki, portador del Rinnegan, que se hace llamar dios. Frío e imparable: cada golpe hace estallar el suelo y su Shinra Tensei repele de un golpe todo lo que tiene alrededor.',
      stats: { hp: 132, spd: 1.0, atk: 0.875, matk: 1.625, armor: 3, regen: 0.6, crit: 0.1 },
      pool: [], start: ['bijudama'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/pain: la exportación tal
      // cual; original en PERSONAJES/COLECCION NARUTO/PAIN/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: abre los brazos y adelanta el de delante; golpea en el 6.º (arriba-derecha y arriba-izquierda, con
          // su
          // ataque de lado: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    itachi: {
      anime: 'naruto', name: 'Itachi Uchiha', short: 'Itachi', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El genio del clan Uchiha, sereno e implacable, que cargó con todo por proteger su aldea. Rapidísimo y muy certero: sus golpes dejan una estela de cuervos y su Tsukuyomi atrapa a los enemigos en un genjutsu del que tardan en salir.',
      stats: { hp: 120, spd: 1.1, atk: 0.875, matk: 1.625, armor: 1, regen: 0.5, crit: 0.16 },
      // Amaterasu: llamas negras que prenden bajo un enemigo y saltan al siguiente (Trampa sobre enemigo)
      pool: ['amaterasu'], start: ['ataduradelarbol'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/itachi: la exportación tal
      // cual; original en PERSONAJES/COLECCION NARUTO/UCHIHA ITACHI/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y abre los brazos con chispas en las manos; golpea en el 7.º (arriba-derecha, el de
          // arriba-izquierda reflejado: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 5, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    minato: {
      anime: 'naruto', name: 'Minato Namikaze', short: 'Minato', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Cuarto Hokage, el Relámpago Amarillo de la Hoja y padre de Naruto, el ninja más rápido de su tiempo. El más veloz de todos y muy certero: con el Hiraishin aparece en un destello dorado junto a los enemigos lejanos y los remata con su Rasengan.',
      stats: { hp: 122, spd: 1.2, atk: 1.26, matk: 1.14, armor: 1, regen: 0.6, crit: 0.16 },
      pool: ['hiraishin'], start: ['rafagadeki'], // (el Hiraishin Asalto Relámpago, su técnica, desde el 05-12-2026)
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/minato: la exportación tal
      // cual; original en PERSONAJES/COLECCION NARUTO/NAMIKAZE MINATO/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: del 2.º al 8.º fotograma (en el 9.º, mirando arriba-derecha y arriba-izquierda cambia de vista);
          // golpea en
          // el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    hashirama: {
      anime: 'naruto', name: 'Hashirama Senju', short: 'Hashirama', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Primer Hokage, fundador de la Aldea de la Hoja y Dios de los Shinobi, el único capaz de usar el Mokuton. Durísimo y con una regeneración enorme: sus puñetazos aplastan y su Jukai Kōtan hace brotar del suelo un bosque de raíces que atrapa a los enemigos.',
      stats: { hp: 135, spd: 1.0, atk: 0.875, matk: 1.625, armor: 3, regen: 1.1, crit: 0.1 },
      pool: [], start: ['zarzas'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/hashirama: la exportación
      // tal
      // cual; original en PERSONAJES/COLECCION NARUTO/SENJU HASHIRAMA/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se pone en guardia con los puños arriba; golpea en el 6.º (hacia arriba y arriba-izquierda, con el
          // de
          // arriba-derecha: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    madara: {
      anime: 'naruto', name: 'Madara Uchiha', short: 'Madara', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El legendario líder del clan Uchiha, rival eterno de Hashirama, que quiso atrapar al mundo entero en un sueño sin fin. Implacable y muy certero: golpea con una fuerza brutal y su Susanoo estalla en una onda de energía carmesí que barre todo a su alrededor.',
      stats: { hp: 132, spd: 1.05, atk: 1.17, matk: 1.43, armor: 3, regen: 0.6, crit: 0.14 },
      pool: [], start: ['flechadefuego'],
      // Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/madara: la exportación tal
      // cual; original en PERSONAJES/COLECCION NARUTO/UCHIHA MADARA/): reposo, correr, ataque (su gesto al lanzar
      // técnicas y, como enemigo, su golpe), golpe recibido y derrota. A la escala de Naruto (PL_K).
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: postura baja con los puños abiertos y el de delante adelantado; golpea en el 5.º. Sin el 6.º ni el
          // 7.º (en
          // las diagonales de arriba se gira hacia la cámara; hacia arriba, el de arriba-derecha: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },

    // ---------- Nuevos de la Colección de Naruto (28-11-2026) ----------
    // Diseños en pixel art de PixelLab, animados en las 8 direcciones (assets/characters/src/<id>: la exportación tal
    // cual; originales en PERSONAJES/COLECCION NARUTO/NUEVOS PERSONAJES/<NOMBRE>/): reposo, correr, ataque (su gesto al
    // lanzar técnicas y, como enemigo, su golpe), golpe recibido y derrota, a la escala de Naruto (PL_K). Sin levitar:
    // el
    // ataque hace de gesto de lanzar. Revisados fotograma a fotograma: las direcciones que se giraban o venían mal
    // salen de
    // otra (ver $PL_DIRFIX en tools/pack-characters.ps1). Los que ya estaban antes del 16-11-2026 (todos menos Shino y
    // Yamato; el `yamato` retirado era el de One Piece) conservan su nombre, rareza, estadísticas y descripción de
    // _retirado/personajes-anteriores-a-pixellab/. pool: técnicas de js/attacks.js que van con el personaje (le salen
    // algo más a menudo al subir de nivel); Orochimaru, ninguna (ninguna de hoy son serpientes). Shino, desde el
    // 04-12-2026, el Enjambre de Insectos.
    shikamaru: {
      anime: 'naruto', name: 'Shikamaru Nara', short: 'Shikamaru', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Estratega del clan Nara con un cociente intelectual de más de 200. «Qué fastidio...», pero cuando se pone, nadie se mueve: su Kagemane no Jutsu atrapa en su sombra a los enemigos que tiene delante y los deja paralizados.',
      stats: { hp: 92, spd: 1.0, atk: 0.665, matk: 1.235, armor: 1, regen: 0.6, crit: 0.1, area: 1.1 },
      // Jardín de Sombras: anillos de sombra que brotan del suelo a su alrededor; Costura de Sombras: tentáculos de sombra
      // que inmovilizan a un enemigo (Trampa sobre enemigo)
      pool: ['jardindesombras', 'costuradesombras'], start: ['jardindesombras'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza el brazo con un tajo blanco (3.º-4.º); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: de lado, las diagonales de abajo (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    choji: {
      anime: 'naruto', name: 'Chōji Akimichi', short: 'Chōji', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Ninja del clan Akimichi, bonachón y leal, que jamás abandona a un amigo (y no soporta que le llamen gordo). Duro y algo lento: sus puñetazos pesan como rocas y, al liberar el chakra de su clan, su Chōdan Bakugeki estalla en mariposas de chakra azul.',
      stats: { hp: 96, spd: 0.95, atk: 1.3, matk: 0.7, armor: 2, regen: 0.6, crit: 0.08 },
      // Onda Explosiva: una cúpula de energía que estalla a su alrededor (el chakra de su clan liberado)
      pool: ['ondaexplosiva'], start: ['kunaigigante'],
      // (más grande que los demás: su dibujo ocupa más lienzo y se ve más grueso a la misma escala)
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          // correr: abajo-derecha y abajo-izquierda, el de lado (ver $PL_DIRFIX)
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza un puñetazo con un remolino blanco (4.º); golpea en el 4.º (hacia arriba, el de
          // arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    ino: {
      anime: 'naruto', name: 'Ino Yamanaka', short: 'Ino', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Kunoichi del clan Yamanaka y del trío Ino-Shika-Chō, coqueta, decidida y rival de Sakura en todo. Ágil y certera: sus golpes sueltan pétalos de chakra y su Shintenshin no Jutsu se mete en la mente de los enemigos y los deja quietos un momento.',
      stats: { hp: 92, spd: 1.06, atk: 0.7, matk: 1.3, armor: 1, regen: 0.5, crit: 0.12 },
      // Flor de Cerezo: una explosión de pétalos a su alrededor (la floristería de su familia)
      pool: ['flordecerezo'], start: ['ataduradelarbol'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa y lanza el brazo con un tajo verde agua (4.º); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: en las diagonales de arriba, la de arriba (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    kiba: {
      anime: 'naruto', name: 'Kiba Inuzuka', short: 'Kiba', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Ninja del clan Inuzuka, impulsivo y salvaje, que pelea junto a su perro Akamaru. Rapidísimo y con instinto animal: golpes con zarpazos de viento y un Gatsūga que embiste girando como un tornado.',
      stats: { hp: 93, spd: 1.12, atk: 1.2, matk: 0.8, armor: 1, regen: 0.5, crit: 0.12 },
      // Black Hurricane: un torbellino que gira a su alrededor (como su Gatsūga)
      pool: ['blackhurricane'], start: ['kunaigigante'],
      // (su diseño no trae a Akamaru)
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          // reposo: arriba-derecha y arriba-izquierda, el de espaldas (ver $PL_DIRFIX)
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: zarpazo con un tajo blanco (3.º-4.º); golpea en el 4.º (hacia arriba, el de arriba-derecha; hacia
          // abajo,
          // el de abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    shino: {
      anime: 'naruto', name: 'Shino Aburame', short: 'Shino', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Ninja del clan Aburame, callado y metódico, que lleva en su cuerpo una colmena de insectos que se alimentan de chakra (y no perdona que se olviden de él). Paciente y certero: sus golpes sueltan nubes de insectos y su Kikaichū no Jutsu lanza un enjambre que devora el chakra de los enemigos y los deja aturdidos.',
      stats: { hp: 92, spd: 1.0, atk: 0.7, matk: 1.3, armor: 1, regen: 0.6, crit: 0.1, area: 1.1 },
      // Enjambre de Insectos: una nube de insectos que persigue a un enemigo y le pica (Trampa sobre enemigo)
      pool: ['enjambredeinsectos'], start: ['enjambredeinsectos'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: del 2.º al 7.º (en el 8.º y el 9.º, hacia arriba se gira al otro lado); se lanza con el brazo por
          // delante,
          // golpea en el 4.º (hacia arriba, el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    hinata: {
      anime: 'naruto', name: 'Hinata Hyūga', short: 'Hinata', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'La heredera del clan Hyūga, tímida y amable, que nunca deja de esforzarse (ni de admirar a Naruto). Ágil y certera: sus golpes de Puño Suave cortan el chakra y su Hakke Kūshō lanza una onda de chakra violeta que golpea lejos y aparta a los enemigos.',
      stats: { hp: 91, spd: 1.06, atk: 1.2, matk: 0.8, armor: 1, regen: 0.6, crit: 0.12 },
      // Palma Radial: golpes de palma en todas las direcciones (como sus Ocho Trigramas)
      pool: ['palmaradial'], start: ['palmaradial'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y empuja con la palma entre un tajo lila (3.º-4.º); golpea en el 4.º (hacia abajo, el de
          // abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    sai: {
      anime: 'naruto', name: 'Sai', short: 'Sai', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El ninja de la Raíz que acabó en el Equipo 7, que no entiende las emociones y sonríe sin querer decir nada. Ágil y con mucho alcance: sus golpes son rápidos y su Chōjū Giga da vida a un pájaro de tinta que vuela lejos y embiste a los enemigos.',
      stats: { hp: 91, spd: 1.08, atk: 0.8, matk: 1.2, armor: 1, regen: 0.5, crit: 0.12 },
      // Fantasmas Kamikaze: figuras que salen volando y se lanzan contra los enemigos (como sus bestias de tinta)
      pool: ['fantasmaskamikaze'], start: ['bijudama'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Sai; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha y se lanza con el brazo por delante; golpea en el 5.º y vuelve poco a poco al reposo (hacia
          // arriba, el de arriba-derecha: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (de lado, las diagonales de abajo: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    yamato: {
      anime: 'naruto', name: 'Yamato', short: 'Yamato', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Antiguo ANBU con el nombre en clave de Tenzō que capitaneó el Equipo 7 en lugar de Kakashi, y el único, aparte del Primer Hokage, que domina el Mokuton. Firme y muy duro: sus golpes hacen saltar astillas y su Mokuton: Shichūrō levanta una jaula de madera que atrapa a los enemigos que tiene delante.',
      stats: { hp: 110, spd: 1.0, atk: 0.88, matk: 1.32, armor: 3, regen: 0.7, crit: 0.1 },
      // Zarzas: una corona de ramas que brota a su alrededor (su Mokuton)
      pool: ['zarzas'], start: ['zarzas'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: del 2.º al 8.º (en el 9.º, de lado se retuerce de espaldas); adelanta la palma (hacia arriba saltan
          // astillas de madera, 7.º-8.º); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    hiruzen: {
      anime: 'naruto', name: 'Hiruzen Sarutobi', short: 'Hiruzen', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Tercer Hokage, «el Profesor», que conocía todos los jutsus de la Hoja y la gobernó durante décadas. Veterano, duro y algo lento: pega con la experiencia de mil batallas y su Katon: Karyū Endan escupe una gran llamarada que estalla delante de él.',
      stats: { hp: 118, spd: 0.97, atk: 0.96, matk: 1.44, armor: 2, regen: 0.6, crit: 0.1, area: 1.1 },
      // Katon: una gran bola de fuego (su Karyū Endan); Muro de Tierra (su Doryūheki; 05-12-2026)
      pool: ['katon', 'murodetierra'], start: ['katon'],
      // como enemigo, el Tirador con bolas de fuego (fijo en la ficha)
      foeSkill: 'tirador', foeShot: 'fuego',
      // (con la ropa de combate y la pipa: en reposo de lado suelta bocanadas de humo)
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza en una estocada baja con el brazo por delante; golpea en el 5.º (hacia arriba, el de
          // arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: hacia arriba, la de arriba-derecha; de lado, las diagonales de abajo (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    orochimaru: {
      anime: 'naruto', name: 'Orochimaru', short: 'Orochimaru', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Sannin de las serpientes, renegado de la Hoja y fundador de la Aldea del Sonido, obsesionado con la inmortalidad y con dominar todos los jutsus. Escurridizo y difícil de matar: se regenera sin parar y su Sen\'eijashu lanza serpientes que muerden muy lejos y paralizan con su veneno.',
      stats: { hp: 117, spd: 1.0, atk: 0.92, matk: 1.38, armor: 2, regen: 0.9, crit: 0.1 },
      pool: [], start: ['zarzas'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa con la mano por delante (4.º-7.º) y remata con un tajo (8.º); golpea en el 5.º, ya
          // agazapado
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 15, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: hacia arriba, la de arriba-derecha (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },

    // ---------- Colección de One Piece ----------
    // Diseños en pixel art de PixelLab, animados en las 8 direcciones (assets/characters/src/<id>: la exportación tal
    // cual; originales en PERSONAJES/COLECCION ONE PIECE/<NOMBRE>/): reposo, correr, ataque (su gesto al lanzar
    // técnicas
    // y, como enemigo, su golpe), golpe recibido y derrota, a la escala de Naruto (PL_K). Las direcciones que se
    // giraban
    // o venían mal se sacan de otra (ver $PL_DIRFIX en tools/pack-characters.ps1). Fichas: las de antes de retirarlos.
    zoro: {
      anime: 'onepiece', name: 'Roronoa Zoro', short: 'Zoro', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Espadachín de los Sombrero de Paja que no se rinde jamás. Aquí pelea a puño limpio: golpes secos y un puñetazo cargado que levanta un tajo de viento.',
      stats: { hp: 117, spd: 1.0, atk: 1.43, matk: 0.77, armor: 2, regen: 0.4, crit: 0.1 },
      pool: ['shishisonson'], start: ['rasenshuriken'], // (el Shishi Sonson, su técnica, desde el 05-12-2026)
      // Sin golpe recibido (su exportación no lo trae). Su ataque es atacar (el otro que traía, ataque, sin usar, se
      // quitó
      // de su exportación el 02-12-2026)
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa con las tres espadas a la cintura y el puño adelante; golpea en el 5.º (en las
          // diagonales
          // de arriba, el de lado)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          // derrota: cae al suelo en el 8.º (hacia arriba se queda sentado)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    usopp: {
      anime: 'onepiece', name: 'Usopp', short: 'Usopp', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Francotirador de los Sombrero de Paja y el mejor contador de historias del mar. Le tiemblan las piernas, pero da la cara: pelea a puñetazos y remata con un puño de pólvora que estalla.',
      stats: { hp: 100, spd: 1.08, atk: 0.9975, matk: 0.9025, armor: 0, regen: 0.5, crit: 0.14 },
      pool: [], start: ['zarzas'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante; golpea en el 6.º (en las diagonales de arriba, el de lado)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          // golpe recibido: hasta el 5.º, donde más se encoge (del 6.º en adelante, de lado se gira hacia la cámara)
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5'], fps: 12, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    sanji: {
      anime: 'onepiece', name: 'Sanji', short: 'Sanji', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Cocinero de los Sombrero de Paja y caballero hasta con sus enemigos. Rápido y elegante: encadena puñetazos y un golpe llameante con una estela azul. Si hay una dama cerca, se le van los ojos (y el corazón).',
      stats: { hp: 116, spd: 1.12, atk: 1.365, matk: 0.735, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['flechadefuego'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: en guardia, se lanza con el puño; golpea en el 5.º (arriba-derecha y la izquierda, reflejados)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    robin: {
      anime: 'onepiece', name: 'Nico Robin', short: 'Robin', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Arqueóloga de los Sombrero de Paja, serena y siempre un paso por delante. Golpes precisos, con muchos críticos y algo más de alcance, y un golpe certero que estalla justo donde duele.',
      stats: { hp: 102, spd: 1.0, atk: 1.2, matk: 0.8, armor: 1, regen: 0.6, crit: 0.16, area: 1.1 },
      pool: [], start: ['zarzas'],
      // Diseño del 04-12-2026 (PERSONAJES/DISEÑOS ARREGLADOS/Robin), a la escala de todos (PL_K). El anterior salía
      // mucho más alto (71 px del juego a PL_K) e iba a PL_K * 1.19; está en _retirado/disenos-anteriores-2026-12-04/
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza hacia delante con los brazos atrás; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de espaldas y queda tendida en el 7.º (hacia arriba y en las diagonales de arriba, la de lado;
          // hacia abajo, la de abajo-derecha: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    nami: {
      anime: 'onepiece', name: 'Nami', short: 'Nami', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Navegante de los Sombrero de Paja, lista y loca por el dinero. Ágil pero frágil: golpes rápidos, un golpe de tormenta con estela azul y un olfato para el botín que lo atrae desde más lejos que nadie.',
      stats: { hp: 101, spd: 1.1, atk: 0.665, matk: 1.235, armor: 0, regen: 0.5, crit: 0.12, magnet: 1.3 },
      pool: [], start: ['chidori'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con los brazos abiertos; golpea en el 7.º. Sin el 9.º (arriba-izquierda se
          // gira)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 5, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    luffy: {
      anime: 'onepiece', name: 'Monkey D. Luffy', short: 'Luffy', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'Capitán de los Sombrero de Paja y futuro Rey de los Piratas. Su cuerpo de goma estira los puñetazos: golpea más lejos de lo que llega su brazo, aguanta lo que le echen y se recupera comiendo.',
      stats: { hp: 130, spd: 1.08, atk: 1.56, matk: 0.84, armor: 2, regen: 0.8, crit: 0.1 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Monkey D. Luffy; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha en guardia y se lanza con el puño; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de espaldas y queda tendido en el 5.º (hacia arriba y en las diagonales de arriba, la de lado:
          // ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    jimbei: {
      anime: 'onepiece', name: 'Jimbei', short: 'Jimbei', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Timonel de los Sombrero de Paja y maestro del kárate gyojin. Tranquilo y sólido como una roca: aguanta los golpes y devuelve puñetazos que mueven el agua de todo lo que toca.',
      stats: { hp: 119, spd: 0.98, atk: 1.32, matk: 0.88, armor: 3, regen: 0.6, crit: 0.08 },
      pool: [], start: ['pheasantbeak'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se planta abierto de piernas y abre los brazos de golpe (kárate gyojin); golpea en el 6.º. Sin el
          // 9.º
          // (en las diagonales de arriba cambia de vista)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (hacia arriba se queda de rodillas)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    franky: {
      anime: 'onepiece', name: 'Franky', short: 'Franky', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Carpintero de los Sombrero de Paja y cíborg a base de cola. ¡SUPER! Sus brazos de acero pegan duro y aguantan mucho, y su Strong Right dispara el puño, que estalla lejos de su brazo.',
      stats: { hp: 110, spd: 0.98, atk: 1.05, matk: 1.05, armor: 3, regen: 0.5, crit: 0.08 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza el puño de acero; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          // golpe recibido: sin el 6.º ni el 7.º (de frente le sale un segundo tupé)
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 14, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    brook: {
      anime: 'onepiece', name: 'Brook', short: 'Brook', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Músico de los Sombrero de Paja, un esqueleto caballeroso y bromista. ¡Yohohoho! Ligero y rapidísimo, con golpes que dejan un tajo azul helado en el aire. Pelear le pone la piel de gallina... aunque no tenga piel.',
      stats: { hp: 100, spd: 1.14, atk: 1.1, matk: 0.9, armor: 0, regen: 0.7, crit: 0.14 },
      // Soul Parade: un corte de energía espectral (el suyo; 05-12-2026)
      pool: ['soulparade'], start: ['soulparade'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa con el bastón espada (iai); golpea en el 7.º. Sin el 9.º (de lado y en las diagonales de
          // arriba salta de golpe a una zancada). De lado, el de las diagonales de abajo (de lado le sale cara de
          // persona)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 5, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    chopper: {
      anime: 'onepiece', name: 'Tony Tony Chopper', short: 'Chopper', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El médico de los Sombrero de Paja, un reno que comió la Fruta Hito Hito. Pequeño y frágil, pero se recupera rapidísimo y su Kokutei Cross golpea con sus pezuñas en cruz y, de paso, le cura las heridas. ¡No me llames mono, que soy un reno!',
      stats: { hp: 101, spd: 1.04, atk: 1.235, matk: 0.665, armor: 1, regen: 1.0, crit: 0.08 },
      pool: [], start: ['zarzas'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Chopper; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha y embiste con un giro; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (de lado, las diagonales de abajo: ver $PL_DIRFIX; hacia arriba cae de
          // espaldas)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },

    // ---------- Nuevos de la Colección de One Piece (28-11-2026) ----------
    // Como los nuevos de Naruto: exportaciones de PixelLab (assets/characters/src/<id>; originales en
    // PERSONAJES/COLECCION ONE PIECE/NUEVOS PERSONAJES/<NOMBRE>/), reposo, correr, ataque (su gesto al lanzar
    // técnicas),
    // golpe recibido y derrota en las 8 direcciones, a la escala de Naruto (PL_K); revisadas fotograma a fotograma (las
    // direcciones que se giraban o venían mal, de otra: ver $PL_DIRFIX). Los diez estaban antes del 16-11-2026:
    // conservan
    // nombre, rareza, estadísticas y descripción de _retirado/personajes-anteriores-a-pixellab/. pool: técnicas de
    // js/attacks.js que van con cada uno. foeSkill y foeShot (Buggy, Mihawk y Sabo): el Tirador con un proyectil fijo
    // en
    // la ficha (los demás, por turnos: SS.foeShotOf en js/attacks.js; sus Onda, Rayo y Meteorito individual se quitaron
    // el 02-12-2026). (Luffy y Robin, que también trae esa carpeta, siguen con su diseño: su exportación nueva solo
    // trae
    // las imágenes quietas de cada dirección, sin animaciones.)
    buggy: {
      anime: 'onepiece', name: 'Buggy', short: 'Buggy', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El payaso pirata, capitán de los Piratas de Buggy y usuario de la Fruta Bara Bara: su cuerpo se separa en trozos. Escandaloso y con más suerte que talento, adora los tesoros (los atrae desde lejos) y su Bara Bara Hō lanza el puño lejos de su brazo, que revienta en una explosión de confeti.',
      stats: { hp: 103, spd: 1.02, atk: 1.2, matk: 0.8, armor: 1, regen: 0.5, crit: 0.1, magnet: 1.25 },
      // Cartas de Póker: un remolino de cartas en todas las direcciones (sus cuchillos de payaso)
      pool: ['cartasdepoker'], start: ['kunaigigante'],
      foeSkill: 'tirador', foeShot: 'roca', // (sus Bolas Buggy)
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    crocodile: {
      anime: 'onepiece', name: 'Crocodile', short: 'Crocodile', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Antiguo Shichibukai, jefe de Baroque Works y usuario de la Fruta Suna Suna: es arena. Frío y calculador, pelea con su garfio dorado y levanta tornados de arena, los Sables, que arrasan y lanzan por los aires a todo el que tiene delante.',
      stats: { hp: 117, spd: 1.0, atk: 0.805, matk: 1.495, armor: 2, regen: 0.5, crit: 0.1 },
      // Black Hurricane: un torbellino a su alrededor (sus tornados de arena)
      pool: ['blackhurricane'], start: ['meteoritodevastador'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa y lanza el garfio (de lado, con un destello en el 4.º); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: en las diagonales de arriba, la de arriba (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    kid: {
      anime: 'onepiece', name: 'Eustass Kid', short: 'Kid', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Capitán de los Piratas de Kid, de la Peor Generación, y usuario de la Fruta Jiki Jiki: magnetismo. Bruto e impaciente, pelea con su brazo de metal y lo hace estallar todo en una lluvia de chatarra; su Punk Gibson revienta lejos y lanza por los aires a todo el que pilla.',
      stats: { hp: 118, spd: 1.02, atk: 1.08, matk: 1.32, armor: 2, regen: 0.5, crit: 0.1 },
      // Cañón de Relámpago: un cañón de rayos en línea recta (su Damned Punk)
      pool: ['canonderelampago'], start: ['canonderelampago'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza el brazo de metal (hacia arriba, con un disco de metal y un tajo); golpea en el
          // 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: en las diagonales de arriba, la de arriba (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    law: {
      anime: 'onepiece', name: 'Trafalgar D. Water Law', short: 'Law', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Cirujano de la Muerte, capitán de los Piratas Heart y usuario de la Fruta Ope Ope. Dentro de su Room, él decide dónde está cada cosa: su Shambles despliega la cúpula delante de él, arrastra a los enemigos al centro y los deja aturdidos.',
      stats: { hp: 116, spd: 1.04, atk: 0.92, matk: 1.38, armor: 2, regen: 0.5, crit: 0.14 },
      // Barrera Androide: una cúpula que se levanta a su alrededor (su Room)
      pool: ['barreraandroide'], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha con la mano por delante y la nodachi a la espalda; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: hacia abajo, la de abajo-derecha (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    hancock: {
      anime: 'onepiece', name: 'Boa Hancock', short: 'Hancock', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'La Emperatriz Pirata, capitana de las Kuja y reina de Amazon Lily. Tan bella como implacable: sus golpes sueltan corazones y su Mero Mero Mellow deja petrificado a todo el que se queda mirándola.',
      stats: { hp: 116, spd: 1.06, atk: 1.035, matk: 1.265, armor: 2, regen: 0.5, crit: 0.12 },
      // Rayo de Ira: un rayo rosado en línea recta (su Mero Mero Mellow)
      pool: ['rayodeira'], start: ['ataduradelarbol'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa y lanza el puño; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: hacia arriba, la de arriba-derecha (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    mihawk: {
      anime: 'onepiece', name: 'Dracule Mihawk', short: 'Mihawk', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Ojo de Halcón, el mejor espadachín del mundo y antiguo Shichibukai. Ni siquiera necesita desenvainar a Yoru: con un solo gesto lanza un tajo que vuela lejos y revienta lo que encuentra. El más certero de todos.',
      stats: { hp: 117, spd: 1.04, atk: 1.625, matk: 0.875, armor: 2, regen: 0.4, crit: 0.2 },
      // Tajo Antimagia: un tajo negro y rojo que vuela recto (los de Yoru)
      pool: ['tajoantimagia'], start: ['rasenshuriken'],
      foeSkill: 'tirador', foeShot: 'viento', // (sus tajos que vuelan)
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          // correr: de lado, el de las diagonales de abajo (ver $PL_DIRFIX)
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: un tajo con la mano por delante (blanco en las diagonales de arriba, 4.º); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: en las diagonales de abajo, la de lado (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    sabo: {
      anime: 'onepiece', name: 'Sabo', short: 'Sabo', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Jefe del Estado Mayor del Ejército Revolucionario y hermano de Luffy y Ace. Heredó la Fruta Mera Mera de Ace y la combina con su Garra de Dragón: rápido y certero, cada golpe estalla en llamas y su Ryūsōken revienta lejos en una explosión de fuego.',
      stats: { hp: 117, spd: 1.08, atk: 1.2075, matk: 1.0925, armor: 2, regen: 0.5, crit: 0.12 },
      // Aliento de Salamander: un chorro de fuego en línea recta (la Mera Mera)
      pool: ['alientodesalamander'], start: ['alientodesalamander'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: tajo con la tubería (3.º-4.º, con un remolino blanco o azul); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: en las diagonales de arriba, la de arriba (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    katakuri: {
      anime: 'onepiece', name: 'Charlotte Katakuri', short: 'Katakuri', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Comandante Dulce de los Piratas de Big Mom y usuario de la Fruta Mochi Mochi. Su Haki de observación le deja ver el futuro: golpea siempre donde duele, y su mochi brota del suelo en un anillo que atrapa a los enemigos y los deja pegados.',
      stats: { hp: 118, spd: 1.02, atk: 1.32, matk: 1.08, armor: 3, regen: 0.5, crit: 0.15 },
      // Bungee Gum: un charco pegajoso que se extiende a su alrededor (su mochi)
      pool: ['bungeegum'], start: ['bungeegum'],
      // (el más grande de los nuevos: su dibujo ocupa más lienzo)
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza el puño; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se arrodilla y se hunde (abajo-izquierda, la de abajo-derecha reflejada: no la trae)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    roger: {
      anime: 'onepiece', name: 'Gol D. Roger', short: 'Roger', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Rey de los Piratas, el único que llegó al final de la Grand Line. Fuerte en todo y sin puntos débiles: cada golpe va cargado de Haki y su Kamusari desata delante de él un tajo rojo de relámpagos que aplasta, aparta y deja aturdidos a los enemigos.',
      stats: { hp: 133, spd: 1.06, atk: 1.69, matk: 0.91, armor: 3, regen: 0.6, crit: 0.15 },
      // Destello Negro: rayos negros y rojos que estallan a sus pies (su Haki del Rey). Desde el 05-12-2026 por la noche es
      // Oscuro, no de su tipo (Normal): ya no le sale ni es su técnica gratis (ahora, la primera de Normal)
      pool: ['destellonegro'], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y embiste con el abrigo al viento; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: en las diagonales de arriba, la de arriba (ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    shanks: {
      anime: 'onepiece', name: 'Shanks', short: 'Shanks', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Pelirrojo, uno de los Cuatro Emperadores del mar. Pelea con calma y una sonrisa, a puñetazos, y cuando se pone serio su Haki del Rey derriba todo lo que tiene alrededor.',
      stats: { hp: 127, spd: 1.05, atk: 1.495, matk: 0.805, armor: 2, regen: 0.5, crit: 0.15 },
      // Destello Negro: rayos negros y rojos que estallan a sus pies (su Haki del Rey, como el de Roger). Desde el
      // 05-12-2026 por la noche es Oscuro, no de su tipo (Normal): ya no le sale ni es su técnica gratis
      pool: ['destellonegro'], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con la capa al viento y la mano por delante; golpea en el 4.º (hacia arriba, el de
          // arriba-derecha: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: hacia arriba, la de arriba-derecha
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },

    // ---------- Colección de Dragon Ball ----------
    // Igual que los de One Piece (originales en PERSONAJES/COLECCION DRAGON BALL/<NOMBRE>/). (Gotenks volvió el
    // 03-12-2026 con los nuevos: ver abajo.)
    yamcha: {
      anime: 'dragonball', name: 'Yamcha', short: 'Yamcha', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'El antiguo bandido del desierto, galán y jugador de béisbol, que se unió a Goku y entrenó con el Maestro Tortuga (aunque no siempre sale bien parado). Ágil y voluntarioso: golpea rápido y su Sōkidan lanza una bola de energía que vuela lejos y estalla.',
      stats: { hp: 83, spd: 1.08, atk: 1.045, matk: 0.855, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa en guardia; golpea en el 6.º. Sin el 7.º, el 8.º ni el 9.º (de lado y en las diagonales
          // se gira
          // hacia la cámara o salta a otra pose)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    chaoz: {
      anime: 'dragonball', name: 'Chaoz', short: 'Chaoz', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'El pequeño guerrero de la Escuela de la Grulla, inseparable de Ten Shin Han, con la cara de muñeco y poderes psíquicos. Frágil pero útil: golpea flojo, pero su telequinesis estalla en energía rosa y deja a los enemigos inmóviles un buen rato.',
      stats: { hp: 80, spd: 1.05, atk: 0.63, matk: 1.17, armor: 0, regen: 0.5, crit: 0.1 },
      pool: [], start: ['ataduradelarbol'],
      // Diseño del 04-12-2026 (PERSONAJES/DISEÑOS ARREGLADOS/Chaoz), a la escala de todos (PL_K). El anterior salía
      // enorme (71 px del juego a PL_K: dibujado 1,35 veces más grande) e iba a PL_K * 1.5; está en
      // _retirado/disenos-anteriores-2026-12-04/
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          // correr: en las diagonales de arriba, la de lado (ver $PL_DIRFIX)
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con el puño; golpea en el 5.º y vuelve poco a poco al reposo
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (en las diagonales de arriba, la de arriba: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    krillin: {
      anime: 'dragonball', name: 'Krilin', short: 'Krilin', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El mejor amigo de Goku desde que entrenaron juntos con el Maestro Tortuga, el humano más fuerte de la Tierra (y el que más veces ha caído). Ágil y valiente: golpea rápido y su Kakusan Kidan lanza bolas de energía que estallan en el suelo delante de él en una nube de polvo.',
      stats: { hp: 93, spd: 1.08, atk: 0.945, matk: 1.155, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa cargando ki; golpea en el 7.º. Sin el 9.º (en las diagonales de abajo salta a otra pose)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 5, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    tenshinhan: {
      anime: 'dragonball', name: 'Ten Shin Han', short: 'Ten', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El guerrero de los tres ojos, antiguo alumno de la Escuela de la Grulla, serio, disciplinado e inseparable de Chaoz. Duro y contundente: golpea con fuerza y su Kikōhō dispara una ráfaga de energía que estalla delante de él.',
      stats: { hp: 95, spd: 1.0, atk: 1.1, matk: 1.1, armor: 2, regen: 0.5, crit: 0.1 },
      // Kiai: una onda de presión del aire (el suyo; 05-12-2026)
      pool: ['kiai'], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agazapa cargando ki; golpea en el 7.º. Sin el 9.º (vuelve de golpe a estar de pie)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 5, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º. Sin el 9.º (en las diagonales de abajo le sale una mancha en la cabeza)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    roshi: {
      anime: 'dragonball', name: 'Muten Roshi', short: 'Roshi', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El Maestro Tortuga, el viejo ermitaño de la Kame House que entrenó a Goku y a Krilin, tan sabio como pervertido. Lento pero duro, con más área: pega con la experiencia de siglos y su Kamehameha a máxima potencia lanza una gran onda de energía azul celeste.',
      stats: { hp: 107, spd: 0.95, atk: 1.15, matk: 1.15, armor: 2, regen: 0.6, crit: 0.12, area: 1.1 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se inclina y abre los brazos hacia atrás; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    piccolo: {
      anime: 'dragonball', name: 'Piccolo', short: 'Piccolo', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El guerrero de Namek, antiguo enemigo de Goku y maestro de Gohan, serio, estratega y con una capa que pesa una tonelada. Duro y con la mejor regeneración de Dragon Ball: golpea con aplomo y su Makankōsappō dispara un rayo en espiral que atraviesa muy lejos.',
      stats: { hp: 118, spd: 1.0, atk: 1.08, matk: 1.32, armor: 2, regen: 1.0, crit: 0.1 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se planta abierto de piernas con los puños cerrados; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    gohan: {
      anime: 'dragonball', name: 'Son Gohan', short: 'Gohan', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El hijo de Goku, discípulo de Piccolo, tranquilo y estudioso, que esconde un poder enorme que estalla cuando se enfada. Rápido y contundente: golpea con la técnica de su maestro y su Masenko estalla delante de él en un destello de energía dorada.',
      stats: { hp: 117, spd: 1.08, atk: 1.1875, matk: 1.3125, armor: 2, regen: 0.6, crit: 0.12 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se abre de brazos en guardia; golpea en el 6.º. Sin el 8.º ni el 9.º (de lado salta hacia delante
          // y se gira)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    trunks: {
      anime: 'dragonball', name: 'Trunks del Futuro', short: 'Trunks', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El hijo de Vegeta y Bulma que viajó desde un futuro arrasado por los androides para cambiar el destino, con su espada a la espalda. Rápido y certero: golpea sin titubear y su tajo de espada suelta una estela de energía morada que corta a todos los que tiene delante.',
      stats: { hp: 117, spd: 1.12, atk: 1.375, matk: 1.125, armor: 2, regen: 0.5, crit: 0.15 },
      pool: [], start: ['kunaigigante'],
      // Diseño del 04-12-2026 (PERSONAJES/DISEÑOS ARREGLADOS/Trunks), a la escala de todos (PL_K). El anterior salía
      // más grande (72 px del juego a PL_K) e iba a PL_K * 1.2; está en _retirado/disenos-anteriores-2026-12-04/
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza un tajo que deja una estela morada (4.º); golpea en el 4.º (hacia arriba, el de
          // arriba-derecha: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (de lado, las diagonales de abajo: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    goku: {
      anime: 'dragonball', name: 'Son Goku', short: 'Goku', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Saiyan criado en la Tierra, alumno del Maestro Tortuga, que solo piensa en comer y en pelear contra rivales cada vez más fuertes. Rápido, duro y muy contundente: sus golpes no dan respiro y su Kamehameha estalla delante de él en una gran onda de energía azul.',
      stats: { hp: 132, spd: 1.1, atk: 1.25, matk: 1.25, armor: 2, regen: 0.8, crit: 0.12 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: guardia cargando ki; golpea en el 6.º (en las diagonales de arriba, el de arriba)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    vegeta: {
      anime: 'dragonball', name: 'Vegeta', short: 'Vegeta', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El orgulloso príncipe de los Saiyans, eterno rival de Goku, que nunca acepta quedar en segundo lugar. El que más pega de Dragon Ball y muy certero: golpea con rabia y su Big Bang Attack revienta el suelo delante de él en una explosión de energía azul.',
      stats: { hp: 128, spd: 1.08, atk: 1.17, matk: 1.43, armor: 2, regen: 0.6, crit: 0.16 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se pone en guardia con el brazo de atrás echado hacia atrás; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },

    // ---------- Nuevos de la Colección de Dragon Ball (03-12-2026) ----------
    // Como los nuevos de las otras colecciones: exportaciones de PixelLab (assets/characters/src/<id>; originales en
    // PERSONAJES/COLECCION DRAGON BALL/NUEVOS PERSONAJES/<NOMBRE>/), reposo, correr, ataque (su gesto al lanzar
    // técnicas),
    // golpe recibido y derrota en las 8 direcciones, a la escala de Naruto (PL_K); revisadas fotograma a fotograma (las
    // direcciones que se giraban o venían mal, de otra: ver $PL_DIRFIX). Gotenks estaba antes del 16-11-2026 y conserva
    // nombre, rareza, estadísticas y descripción; los otros nueve tienen ficha nueva. Ataque: del 2.º al 8.º (en el 9.º
    // vuelve de golpe al reposo o se queda en otra pose). foeSkill y foeShot (los Épicos y Vegetto): su proyectil fijo,
    // así no cambia el de los demás (SS.foeShotOf). (Trunks, que también trae esa carpeta con un diseño nuevo, sigue
    // con
    // el suyo: su exportación solo trae las imágenes quietas de cada dirección, sin animaciones.)
    satan: {
      anime: 'dragonball', name: 'Mr. Satán', short: 'Mr. Satán', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'El campeón del mundo de artes marciales y, según él, el héroe que derrotó a Cell. Fanfarrón, cobarde y con un corazón de oro, el padre de Videl siempre sale bien parado. Frágil pero con mucha suerte: sus golpes rematan más a menudo de lo que nadie espera.',
      stats: { hp: 82, spd: 1.0, atk: 1.17, matk: 0.63, armor: 1, regen: 0.5, crit: 0.16 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza un directo; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de espaldas en el 6.º (hacia arriba y en las diagonales de arriba, la de lado: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    videl: {
      anime: 'dragonball', name: 'Videl', short: 'Videl', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'La hija de Mr. Satán, que patrulla la ciudad y ayuda a la policía a detener a los criminales, aunque su padre se lleve la fama. Aprendió a volar con Gohan. Rápida y valiente: no da un paso atrás y se lanza a por todos con sus puños.',
      stats: { hp: 83, spd: 1.1, atk: 1.235, matk: 0.665, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con el puño por delante; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de espaldas en el 6.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    dodoria: {
      anime: 'dragonball', name: 'Dodoria', short: 'Dodoria', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Uno de los hombres de confianza de Freezer, enorme, rosado y cubierto de pinchos, que arrasa planetas enteros sin pestañear. Lento pero muy duro: aguanta golpe tras golpe y reparte puñetazos que pesan como rocas.',
      stats: { hp: 90, spd: 0.92, atk: 1.1, matk: 0.9, armor: 2, regen: 0.5, crit: 0.06 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza un puñetazo (de frente, con un rayo rosa en el 4.º); golpea en el 4.º (hacia
          // arriba,
          // el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se desploma en el 6.º (en las diagonales de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    raditz: {
      anime: 'dragonball', name: 'Raditz', short: 'Raditz', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El hermano mayor de Goku, el primer Saiyan que llegó a la Tierra, con su larga melena y su cola de mono. Arrogante y cruel: rápido y certero, golpea sin piedad a cualquiera que crea más débil que él.',
      stats: { hp: 94, spd: 1.06, atk: 1.155, matk: 1.045, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['bijudama'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el brazo por delante (con un tajo en algunas direcciones); golpea en el 5.º (hacia
          // abajo,
          // el de abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (hacia arriba y en las diagonales de arriba, la de lado)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    nappa: {
      anime: 'dragonball', name: 'Nappa', short: 'Nappa', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El gigantesco Saiyan calvo que llegó a la Tierra con Vegeta, un bruto que disfruta destrozándolo todo. Lento pero muy duro, con más área: cada golpe hace temblar el suelo y su onda de energía arrasa todo lo que tiene alrededor.',
      stats: { hp: 99, spd: 0.94, atk: 1.155, matk: 1.045, armor: 2, regen: 0.5, crit: 0.08, area: 1.1 },
      // Onda Explosiva: una cúpula de energía que estalla a su alrededor (como la que arrasó la ciudad del Este)
      pool: ['ondaexplosiva'], start: ['ondaexplosiva'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha con los brazos abiertos y embiste (con un destello en el puño en el 5.º); golpea en el
          // 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se desploma en el 6.º (hacia abajo se queda de rodillas; en las diagonales de arriba, la de
          // arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    zarbon: {
      anime: 'dragonball', name: 'Zarbon', short: 'Zarbon', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'La mano derecha de Freezer, elegante y presumido, que esconde bajo su bello rostro una transformación monstruosa. Rápido y certero: pelea con estilo, con la capa al viento, y no falla un golpe.',
      stats: { hp: 94, spd: 1.06, atk: 1.21, matk: 0.99, armor: 1, regen: 0.5, crit: 0.15 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante y la capa al viento; golpea en el 5.º (hacia arriba, el de
          // arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de espaldas en el 6.º (de lado, las diagonales de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    recoome: {
      anime: 'dragonball', name: 'Recoome', short: 'Recoome', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El más grandote de las Fuerzas Especiales Ginyu, pelirrojo, bruto y aficionado a las poses de combate más ridículas. Lento pero durísimo: encaja lo que le echen y devuelve cada golpe con todo su peso.',
      stats: { hp: 100, spd: 0.93, atk: 1.296, matk: 0.864, armor: 2, regen: 0.5, crit: 0.08 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con los brazos por delante; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se desploma en el 6.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    ginyu: {
      anime: 'dragonball', name: 'Capitán Ginyu', short: 'Ginyu', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El líder de las Fuerzas Especiales Ginyu, el escuadrón de élite de Freezer, famoso por sus poses y por su Body Change, que le deja robar el cuerpo de su rival. Equilibrado y astuto: golpea con la experiencia de mil batallas.',
      stats: { hp: 107, spd: 1.04, atk: 1.035, matk: 1.265, armor: 2, regen: 0.5, crit: 0.12 },
      pool: [], start: ['ataduradelarbol'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          // correr: en las diagonales de arriba, la de lado (ver $PL_DIRFIX)
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante (con un tajo blanco en las diagonales de abajo); golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se derrumba en el 6.º (hacia arriba, la de arriba-derecha; de lado, las diagonales de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    gotenks: {
      anime: 'dragonball', name: 'Gotenks', short: 'Gotenks', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'La fusión de Goten y Trunks niños con la danza Metamoru: un fanfarrón con un poder descomunal que bautiza cada técnica con un nombre ridículo. Rapidísimo: golpea sin parar y sus fantasmas kamikaze explotan delante de él en una gran explosión dorada.',
      stats: { hp: 105, spd: 1.12, atk: 1.035, matk: 1.265, armor: 1, regen: 0.5, crit: 0.12 },
      // Fantasmas Kamikaze: fantasmas burlones que salen en todas las direcciones y estallan contra los enemigos
      pool: ['fantasmaskamikaze'], start: ['fantasmaskamikaze'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza un puñetazo (con un tajo o un destello en algunas direcciones); golpea en el 6.º
          // (hacia abajo, el de abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    vegetto: {
      anime: 'dragonball', name: 'Vegetto', short: 'Vegetto', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'La fusión de Goku y Vegeta con los pendientes Potara: la confianza de uno y el orgullo del otro en el guerrero más poderoso que ha existido. Rápido, durísimo y letal: juega con sus rivales y remata con su Final Kamehameha.',
      stats: { hp: 133, spd: 1.12, atk: 1.32, matk: 1.32, armor: 3, regen: 0.7, crit: 0.16 },
      // Kamehameha: un gran rayo de energía en línea recta (su Final Kamehameha)
      pool: ['kamehameha'], start: ['kamehameha'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante (con un tajo azul en las diagonales); golpea en el 5.º (hacia
          // arriba,
          // el de arriba-derecha; hacia abajo, el de abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de espaldas en el 7.º (en las diagonales de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },

    // ---------- Colección de Jujutsu Kaisen ----------
    // Igual que los de Dragon Ball (originales en PERSONAJES/COLECCION JUJUTSU KAISEN/<NOMBRE>/). Personajes nuevos (no
    // estaban entre los retirados): rareza, estadísticas y descripción hechas para el juego.
    panda: {
      anime: 'jjk', name: 'Panda', short: 'Panda', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Alumno de segundo de la Escuela de Jujutsu de Tokio: un cadáver maldito con forma de panda que creó el director Yaga, con tres núcleos y muy buen corazón. Lento pero muy duro: reparte zarpazos y, en su Modo Gorila, suelta un golpe que atraviesa la guardia del enemigo.',
      stats: { hp: 90, spd: 0.95, atk: 1.3, matk: 0.7, armor: 2, regen: 0.6, crit: 0.06 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se planta y lanza un directo; golpea en el 6.º. Sin el 9.º (vuelve de golpe al reposo)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    nobara: {
      anime: 'jjk', name: 'Nobara Kugisaki', short: 'Nobara', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Alumna de primero de la Escuela de Jujutsu de Tokio, de pueblo y con muchísimo carácter, que pelea con martillo y clavos. Valiente y directa: golpea fuerte y su Resonancia clava un clavo en un muñeco de paja que hiere al enemigo aunque esté lejos.',
      stats: { hp: 92, spd: 1.05, atk: 0.84, matk: 1.26, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['cadenadejuicio'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y abre los brazos como para lanzar (sin martillo: su diseño no lo trae); golpea en el
          // 6.º. Sin el
          // 9.º (en las diagonales de abajo salta a otra pose)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    megumi: {
      anime: 'jjk', name: 'Megumi Fushiguro', short: 'Megumi', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Alumno de primero de la Escuela de Jujutsu de Tokio, serio y reservado, que invoca shikigamis a partir de las sombras con la Técnica de las Diez Sombras. Ágil y versátil: golpea rápido y sus Perros Divinos se lanzan a morder a los enemigos que tiene delante.',
      stats: { hp: 105, spd: 1.08, atk: 0.77, matk: 1.43, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['bijudama'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: guardia baja con la mano de delante adelantada; golpea en el 6.º. Sin el 9.º (de lado se levanta
          // de golpe)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    nanami: {
      anime: 'jjk', name: 'Kento Nanami', short: 'Nanami', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Hechicero de grado 1, antiguo oficinista que odia hacer horas extra y pelea con un machete envuelto en tela. Metódico y certero: su técnica Ratio divide al enemigo en proporción 7:3 y golpea justo en su punto débil.',
      stats: { hp: 109, spd: 1.0, atk: 1.38, matk: 0.92, armor: 2, regen: 0.5, crit: 0.16 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza en una zancada con el brazo de atrás echado hacia atrás; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    toji: {
      anime: 'jjk', name: 'Toji Fushiguro', short: 'Toji', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Asesino de Hechiceros, padre de Megumi, nacido sin energía maldita a cambio de un cuerpo de fuerza y reflejos sobrehumanos. El más rápido de Jujutsu Kaisen: ataca sin dar tregua y su Lanza Invertida del Cielo atraviesa cualquier técnica.',
      stats: { hp: 118, spd: 1.18, atk: 1.625, matk: 0.875, armor: 2, regen: 0.5, crit: 0.16 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: guardia baja y abierta, con una estela de velocidad de lado; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    geto: {
      anime: 'jjk', name: 'Suguru Geto', short: 'Geto', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El antiguo mejor amigo de Gojo, hechicero de grado especial que absorbe maldiciones y las controla a su antojo. Sereno y calculador, con más área: golpea con aplomo y su Manipulación de Maldiciones suelta un torbellino de espíritus que arrasa todo a su alrededor.',
      stats: { hp: 117, spd: 1.0, atk: 0.84, matk: 1.56, armor: 2, regen: 0.6, crit: 0.12, area: 1.15 },
      pool: [], start: ['cadenadejuicio'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: guardia de artes marciales; golpea en el 7.º (de lado acaba con un directo). En las diagonales de
          // arriba, el
          // de arriba
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 5, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    yuta: {
      anime: 'jjk', name: 'Yuta Okkotsu', short: 'Yuta', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Hechicero de grado especial de la Escuela de Jujutsu de Tokio, tímido y amable, con una reserva enorme de energía maldita y su katana siempre a mano. Muy certero: golpea con precisión y Rika, la maldición que lo acompaña, arrasa con todo lo que se le pone delante.',
      stats: { hp: 117, spd: 1.1, atk: 1.125, matk: 1.375, armor: 2, regen: 0.7, crit: 0.14 },
      pool: [], start: ['cadenadejuicio'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza a fondo con los brazos abiertos; golpea en el 6.º (en las diagonales de arriba, el de
          // arriba)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    yuji: {
      anime: 'jjk', name: 'Yuji Itadori', short: 'Yuji', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El chico de fuerza sobrehumana que se tragó un dedo de Sukuna y se convirtió en su recipiente, alumno de primero de la Escuela de Jujutsu de Tokio. Rápido, duro y con un corazón enorme: encadena puñetazos y su Puño Divergente golpea dos veces, con un eco de energía maldita que estalla después del impacto.',
      stats: { hp: 130, spd: 1.12, atk: 1.56, matk: 0.84, armor: 2, regen: 0.8, crit: 0.12 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante (4.º), vuelve a la guardia y da otro directo (8.º); golpea en el
          // 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    sukuna: {
      anime: 'jjk', name: 'Ryomen Sukuna', short: 'Sukuna', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Rey de las Maldiciones, la maldición más poderosa que ha existido, cuyos dedos se reparten por todo el mundo. Cruel y devastador: sus golpes cortan como cuchillas invisibles y su Desmantelar hace pedazos todo lo que tiene delante.',
      stats: { hp: 133, spd: 1.08, atk: 1.04, matk: 1.56, armor: 2, regen: 0.8, crit: 0.14 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: guardia ancha con el puño de delante adelantado; golpea en el 5.º (en las diagonales de arriba, el
          // de lado)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          // golpe recibido: sin el 7.º (hacia arriba se le hunde la cabeza en los hombros)
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    gojo: {
      anime: 'jjk', name: 'Satoru Gojo', short: 'Gojo', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El hechicero más fuerte de su tiempo, profesor de la Escuela de Jujutsu de Tokio, con los Seis Ojos y el Infinito, que detiene todo lo que se le acerca. Imparable y con una defensa enorme: golpea con una ventaja aplastante y su Púrpura Hueco borra todo lo que encuentra a su paso.',
      stats: { hp: 127, spd: 1.12, atk: 0.91, matk: 1.69, armor: 3, regen: 0.6, crit: 0.16 },
      pool: [], start: ['bijudama'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se hunde en una guardia baja cargando energía; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },

    // ---------- Nuevos de la Colección de Jujutsu Kaisen (03-12-2026) ----------
    // Como los nuevos de Dragon Ball (originales en PERSONAJES/COLECCION JUJUTSU KAISEN/NUEVOS PERSONAJES/<NOMBRE>/),
    // revisados fotograma a fotograma (ver $PL_DIRFIX). Personajes nuevos: rareza, estadísticas y descripción hechas
    // para
    // el juego. foeSkill y foeShot (los Épicos y Legendarios): su proyectil fijo, así no cambia el de los demás.
    toge: {
      anime: 'jjk', name: 'Toge Inumaki', short: 'Toge', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Alumno de segundo de la Escuela de Jujutsu de Tokio y heredero del Habla Maldita: sus palabras son órdenes, así que solo habla con ingredientes de onigiri y lleva la boca tapada. Frágil pero con más área: cuando se baja el cuello, todos los que le rodean obedecen.',
      stats: { hp: 81, spd: 1.05, atk: 0.665, matk: 1.235, armor: 0, regen: 0.5, crit: 0.1, area: 1.1 },
      // Discurso Maldito: un círculo de runas que estalla en esquirlas en todas las direcciones (su Habla Maldita)
      pool: ['discursomaldito'], start: ['discursomaldito'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          // correr: de lado, las diagonales de abajo (ver $PL_DIRFIX)
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: no golpea: se inclina hacia delante con los brazos atrás y se baja el cuello para hablar; habla en
          // el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    dagon: {
      anime: 'jjk', name: 'Dagon', short: 'Dagon', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Una maldición de grado especial nacida del miedo de los humanos al mar, con cara de pulpo y capa oscura, que se incubó durante años hasta despertar. Lento pero muy duro: aguanta lo que le echen y, con su Expansión de Dominio, ahoga a sus rivales en un mar de peces malditos.',
      stats: { hp: 90, spd: 0.94, atk: 0.7, matk: 1.3, armor: 2, regen: 0.6, crit: 0.06 },
      // Dragón del Mar: un dragón de agua en línea recta (sus shikigami marinos)
      pool: ['dragondelmar'], start: ['dragondelmar'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: embiste agachado, con los tentáculos por delante y la capa al viento; golpea en el 5.º (hacia
          // arriba,
          // el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se desploma en el 6.º (hacia arriba, en las diagonales de arriba y de lado, las de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    hanami: {
      anime: 'jjk', name: 'Hanami', short: 'Hanami', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Una maldición de grado especial nacida del miedo de los humanos a los bosques, que quiere proteger el planeta de las personas. Tranquila y durísima, con la mejor regeneración de su colección: sus raíces y sus flores brotan del suelo y atrapan a todo el que se acerca.',
      stats: { hp: 96, spd: 0.97, atk: 0.84, matk: 1.26, armor: 2, regen: 0.9, crit: 0.08 },
      // Zarzas: una corona de zarzas con rosas que se levanta a su alrededor (sus raíces y flores malditas); Brotes
      // Malditos: semillas malditas que germinan en los enemigos (Trampa sobre enemigo)
      pool: ['zarzas', 'brotesmalditos'], start: ['zarzas'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y salta a una guardia amplia con los brazos abiertos, y vuelve poco a poco al reposo
          // (hasta el 9.º); golpea en el 5.º (hacia arriba, el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se deja caer sentada en el 7.º (en las diagonales de arriba, la de arriba; de lado, las
          // diagonales de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    jogo: {
      anime: 'jjk', name: 'Jogo', short: 'Jogo', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Una maldición de grado especial nacida del miedo de los humanos a los volcanes, con la cabeza en forma de cráter, muy orgullosa y de mecha corta. Frágil pero devastador, con más área: todo lo que toca arde y del cielo hace caer meteoritos en llamas.',
      stats: { hp: 92, spd: 1.0, atk: 0.784, matk: 1.456, armor: 1, regen: 0.5, crit: 0.1, area: 1.1 },
      // Meteorito devastador: una nube de fuego de la que caen meteoritos (su ¡Meteorito Máximo!)
      pool: ['meteoritodevastador'], start: ['meteoritodevastador'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se encorva y adelanta la cabeza de volcán con los brazos atrás, y vuelve poco a poco al reposo;
          // golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (de lado, las diagonales de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    maki: {
      anime: 'jjk', name: 'Maki Zenin', short: 'Maki', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Alumna de segundo de la Escuela de Jujutsu de Tokio, nacida en el clan Zenin sin apenas energía maldita, que lo compensa con un cuerpo y unos reflejos fuera de lo común. Rápida y certera: no necesita técnicas para tumbar a cualquiera que la subestime.',
      stats: { hp: 93, spd: 1.12, atk: 1.404, matk: 0.756, armor: 1, regen: 0.5, crit: 0.14 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          // correr: de lado, las diagonales de abajo (ver $PL_DIRFIX)
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante y vuelve poco a poco al reposo (hasta el 9.º); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (en las diagonales de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    todo: {
      anime: 'jjk', name: 'Aoi Todo', short: 'Todo', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Alumno de tercero de la Escuela de Jujutsu de Kioto, un coloso que solo respeta a quien le responde bien qué tipo de chica le gusta, y el mejor amigo (según él) de Yuji. Duro y contundente: con una palmada de su Boogie Woogie cambia de sitio y aparece donde menos lo esperas.',
      stats: { hp: 110, spd: 1.02, atk: 1.38, matk: 0.92, armor: 2, regen: 0.5, crit: 0.1 },
      pool: [], start: ['kunaigigante'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y embiste con los puños a la altura del pecho; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (de lado, las diagonales de abajo; en las de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    choso: {
      anime: 'jjk', name: 'Choso', short: 'Choso', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El mayor de los Nueve Cuadros de la Muerte, mitad humano y mitad maldición, que maneja su propia sangre como un arma y daría la vida por sus hermanos. Duro y certero: su Sangre Perforante sale disparada en un rayo carmesí que lo atraviesa todo.',
      stats: { hp: 107, spd: 1.04, atk: 0.92, matk: 1.38, armor: 2, regen: 0.6, crit: 0.13 },
      // Rayo de Ira: un rayo carmesí en línea recta (su Sangre Perforante)
      pool: ['rayodeira'], start: ['zarzas'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: un puñetazo agachado (con un anillo de sangre en las diagonales de abajo); golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba; de lado, las diagonales de
          // abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    hakari: {
      anime: 'jjk', name: 'Kinji Hakari', short: 'Hakari', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Alumno de tercero de la Escuela de Jujutsu de Tokio, apasionado de las apuestas y de las peleas, al que Gojo considera uno de los más prometedores. Su Expansión de Dominio es una máquina tragaperras: con suerte, se recupera de casi todo y remata más a menudo que nadie.',
      stats: { hp: 108, spd: 1.06, atk: 1.32, matk: 0.88, armor: 2, regen: 1.0, crit: 0.15 },
      pool: [], start: ['kunaigigante'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: un directo con las piernas abiertas (con un tajo o estelas en algunas direcciones), y vuelve al
          // reposo; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (de lado, las diagonales de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    mahito: {
      anime: 'jjk', name: 'Mahito', short: 'Mahito', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Una maldición de grado especial nacida del odio y el miedo que los humanos se tienen entre sí, infantil y cruel, con el rostro lleno de costuras. Su Transfiguración Inerte moldea el alma a su antojo: cambia de forma para esquivar, se recompone sin parar y deforma a todo el que toca.',
      stats: { hp: 117, spd: 1.08, atk: 0.976, matk: 1.464, armor: 2, regen: 0.9, crit: 0.12 },
      pool: [], start: ['cadenadejuicio'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza en guardia con el puño por delante; golpea en el 4.º (hacia arriba, el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (en las diagonales de arriba, la de arriba; de lado, las diagonales de
          // abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    yuki: {
      anime: 'jjk', name: 'Yuki Tsukumo', short: 'Yuki', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Una de las pocas hechiceras de grado especial, libre y despreocupada, que recorre el mundo buscando la forma de acabar con las maldiciones para siempre. Durísima y letal: su Furia Estelar le da a cada golpe la masa de una estrella y aplasta lo que tiene debajo.',
      stats: { hp: 118, spd: 1.05, atk: 1.5, matk: 1, armor: 2, regen: 0.6, crit: 0.14 },
      // Júpiter: una roca gigante que cae de un portal sobre los enemigos (la masa de su Furia Estelar)
      pool: ['jupiter'], start: ['kunaigigante'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha en una guardia amplia y echa el puño atrás para cargar; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    // ---------- Colección de Black Clover (03-12-2026) ----------
    // La primera tanda de Black Clover: como los nuevos de las otras colecciones, exportaciones de PixelLab
    // (assets/characters/src/<id>; originales en PERSONAJES/COLECCION BLACK CLOVER/<NOMBRE>/), revisadas fotograma a
    // fotograma (ver $PL_DIRFIX). Personajes nuevos: rareza, estadísticas y descripción hechas para el juego. Asta es
    // el protagonista (Único, como Naruto, Luffy, Goku y Yuji). foeSkill y foeShot (los Épicos o más): su proyectil
    // fijo, así no cambia el de los demás.
    charmy: {
      anime: 'blackclover', name: 'Charmy Pappitson', short: 'Charmy', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Maga de los Toros Negros, pequeña y con un apetito sin fondo, que solo piensa en comer y cocina con su magia del algodón. Frágil pero con muy buena regeneración: entre bocado y bocado, sus ovejas cocineras la dejan como nueva.',
      stats: { hp: 80, spd: 1.0, atk: 0.665, matk: 1.235, armor: 0, regen: 1.0, crit: 0.1 },
      pool: [], start: ['zarzas'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con el puño por delante; golpea en el 6.º (hacia abajo, el de abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de espaldas en el 6.º (de lado, las diagonales de abajo; en las de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    finral: {
      anime: 'blackclover', name: 'Finral Roulacase', short: 'Finral', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Mago de los Toros Negros, galán incorregible, que usa su magia espacial para abrir portales y llevar a toda la escuadra de un lado a otro. Frágil pero escurridizo: siempre encuentra un atajo para salir del lío.',
      stats: { hp: 80, spd: 1.12, atk: 0.644, matk: 1.196, armor: 0, regen: 0.5, crit: 0.1 },
      pool: [], start: ['ataduradelarbol'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: abre los brazos en una guardia amplia (su pose de magia espacial); en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    gordon: {
      anime: 'blackclover', name: 'Gordon Agrippa', short: 'Gordon', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Mago de los Toros Negros, siniestro por fuera y tierno por dentro, que solo quiere hacer amigos aunque nadie entienda lo que murmura. Lento pero duro: su magia de maldición venenosa va debilitando a quien se le acerca.',
      stats: { hp: 88, spd: 0.94, atk: 0.686, matk: 1.274, armor: 2, regen: 0.5, crit: 0.06 },
      pool: [], start: ['cadenadejuicio'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y embiste con la cabeza por delante y los brazos atrás; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    grey: {
      anime: 'blackclover', name: 'Grey', short: 'Grey', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Maga de los Toros Negros, tímida a más no poder, que se esconde tras su magia de transformación con la forma de un hombretón. Equilibrada y escurridiza: cambia de forma y confunde a sus rivales.',
      stats: { hp: 83, spd: 1.04, atk: 0.686, matk: 1.274, armor: 1, regen: 0.5, crit: 0.1 },
      pool: [], start: ['cadenadejuicio'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un brazo por delante y la capa al viento; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    magna: {
      anime: 'blackclover', name: 'Magna Swing', short: 'Magna', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Mago de los Toros Negros, plebeyo, pandillero y orgulloso de su magia de fuego, que siempre va de frente y se toma muy en serio ser el veterano de Asta. Valiente y contundente: sus bolas de fuego salen disparadas contra el primero que tiene delante.',
      stats: { hp: 94, spd: 1.04, atk: 0.88, matk: 1.32, armor: 1, regen: 0.5, crit: 0.1 },
      // Flecha de Fuego: una flecha de llamas que vuela recta (sus bolas de fuego)
      pool: ['flechadefuego'], start: ['flechadefuego'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha a cargar y lanza un directo en el 8.º (de frente y de espaldas, una ráfaga de energía)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 6, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º (en las diagonales de arriba, la de arriba; hacia abajo, la de
          // abajo-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    luck: {
      anime: 'blackclover', name: 'Luck Voltia', short: 'Luck', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Mago de los Toros Negros, siempre sonriente y obsesionado con pelear contra los más fuertes, que corre a la velocidad del rayo. Rapidísimo y certero: sus botas de relámpago le llevan de un enemigo a otro en un abrir y cerrar de ojos.',
      stats: { hp: 92, spd: 1.16, atk: 1.188, matk: 0.972, armor: 1, regen: 0.5, crit: 0.15 },
      // Kanmuru: un rayo azul en línea recta (su magia de relámpago)
      pool: ['kanmuru'], start: ['kanmuru'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se planta en una guardia amplia y lanza los puños, sonriendo; golpea en el 5.º (en las diagonales
          // de arriba, el de arriba)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º (hacia abajo, la de abajo-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    gauche: {
      anime: 'blackclover', name: 'Gauche Adlai', short: 'Gauche', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Mago de los Toros Negros que solo vive para su hermana pequeña Marie, con su parche y su magia de espejos. Certero y con más área: sus espejos multiplican cada ataque y lo devuelven desde todas direcciones.',
      stats: { hp: 92, spd: 1.04, atk: 0.756, matk: 1.404, armor: 1, regen: 0.5, crit: 0.14, area: 1.1 },
      // Refracción de Espejos: unos espejos le rodean y lanzan esquirlas en todas las direcciones (su magia de espejos)
      pool: ['refracciondeespejos'], start: ['refracciondeespejos'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con el puño; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba; hacia abajo, la de
          // abajo-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    vanessa: {
      anime: 'blackclover', name: 'Vanessa Enoteca', short: 'Vanessa', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Maga de los Toros Negros, bruja de la Selva Prohibida aficionada al vino, que teje con sus hilos el destino de sus compañeros. Ágil y escurridiza, con buena regeneración: su Gato Rojo del Destino tuerce la suerte a su favor.',
      stats: { hp: 92, spd: 1.08, atk: 0.714, matk: 1.326, armor: 1, regen: 0.8, crit: 0.12 },
      pool: [], start: ['cadenadejuicio'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: abre los brazos en una guardia amplia; en el 5.º. Sin el 9.º (de lado se agacha de golpe)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de bruces en el 8.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    henry: {
      anime: 'blackclover', name: 'Henry Legolant', short: 'Henry', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Mago de los Toros Negros, enfermizo y retraído, que absorbe la magia de su alrededor y convierte la base de la escuadra en un gigante de piedra. Lento pero durísimo: encaja golpe tras golpe con el cuerpo reforzado por su magia de reconstrucción.',
      stats: { hp: 98, spd: 0.92, atk: 0.832, matk: 1.248, armor: 3, regen: 0.6, crit: 0.06 },
      pool: [], start: ['meteoritodevastador'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y adelanta la palma, con el pelo blanco al viento; golpea en el 4.º (hacia arriba, el de
          // arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (hacia arriba, la de arriba-derecha; de lado, las diagonales de abajo; en
          // estas, la de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    noelle: {
      anime: 'blackclover', name: 'Noelle Silva', short: 'Noelle', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'La princesa de la familia real Silva, de los Toros Negros, que no sabía controlar su enorme poder mágico hasta que aprendió a creer en sí misma. Frágil pero devastadora: su Rugido del Dragón del Mar arrasa todo lo que tiene delante.',
      stats: { hp: 105, spd: 1.04, atk: 0.826, matk: 1.534, armor: 1, regen: 0.6, crit: 0.12 },
      // Dragón del Mar: un dragón de agua en línea recta (su Rugido del Dragón del Mar)
      pool: ['dragondelmar'], start: ['dragondelmar'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: no golpea: se agacha en una guardia amplia, con los brazos abiertos (su pose al lanzar magia); en
          // el 6.º (en las diagonales de arriba, el de arriba)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (en las diagonales de abajo, la de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    zora: {
      anime: 'blackclover', name: 'Zora Ideale', short: 'Zora', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El hijo de un antiguo capitán de los Toros Negros, que desprecia a los nobles y a los Caballeros Mágicos que solo buscan la fama. Astuto y certero: llena el campo de trampas mágicas y castiga a quien las pisa.',
      stats: { hp: 106, spd: 1.08, atk: 0.805, matk: 1.495, armor: 1, regen: 0.5, crit: 0.16 },
      pool: [], start: ['cadenadejuicio'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y lanza el puño; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    nero: {
      anime: 'blackclover', name: 'Nero', short: 'Nero', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Secre Swallowtail, la maga del sello que pasó siglos convertida en Nero, el pájaro que nunca se separa de Asta. Ágil y precisa: sella los movimientos de sus enemigos y los deja a merced de la escuadra.',
      stats: { hp: 103, spd: 1.12, atk: 0.77, matk: 1.43, armor: 1, regen: 0.6, crit: 0.14 },
      pool: [], start: ['cadenadejuicio'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante y una estela blanca; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (hacia arriba, la de arriba-derecha; de lado, las diagonales de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    fuegoleon: {
      anime: 'blackclover', name: 'Fuegoleon Vermillion', short: 'Fuegoleon', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El capitán de los Leones Carmesí, noble de la familia real Vermillion, firme y justo, que respeta a quien se esfuerza. Duro y contundente: Salamander, el espíritu del fuego, arrasa con su aliento todo lo que tiene delante.',
      stats: { hp: 109, spd: 1.02, atk: 0.826, matk: 1.534, armor: 2, regen: 0.5, crit: 0.12 },
      // Aliento de Salamander: un chorro de fuego en línea recta (el de su espíritu del fuego)
      pool: ['alientodesalamander'], start: ['alientodesalamander'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante y la capa al viento; golpea en el 5.º (hacia arriba, el de
          // arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    yuno: {
      anime: 'blackclover', name: 'Yuno', short: 'Yuno', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El rival y hermano de Asta, criado con él en la iglesia de Hage, de los Amanecer Dorado, con su grimorio de cuatro hojas y Sylph, el espíritu del viento. Rápido y certero: sus cuchillas de viento salen en todas direcciones.',
      stats: { hp: 117, spd: 1.14, atk: 0.976, matk: 1.464, armor: 2, regen: 0.5, crit: 0.15 },
      // Cuchillas de Viento: un remolino de viento que estalla en cuchillas en todas las direcciones (las de Sylph)
      pool: ['cuchillasdeviento'], start: ['cuchillasdeviento'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se planta abriendo los brazos y la capa (de lado y en las diagonales, con el puño por delante); en
          // el 5.º (hacia arriba, el de arriba-derecha). Sin el 9.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    mereoleona: {
      anime: 'blackclover', name: 'Mereoleona Vermillion', short: 'Mereoleona', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'La hermana mayor de Fuegoleon y antigua capitana de los Leones Carmesí, una fuerza de la naturaleza que vive en la selva para entrenar. Durísima y con más área: pelea a puñetazos envueltos en llamas que lo arrasan todo a su alrededor.',
      stats: { hp: 118, spd: 1.06, atk: 1.375, matk: 1.125, armor: 3, regen: 0.6, crit: 0.12, area: 1.1 },
      // Supernova: un anillo de fuego del que cae una bola de fuego (sus llamas salvajes); Calidus Brachium: su gran puño
      // de fuego con forma de garra de león (el suyo; 05-12-2026, y otra vez esa noche, con la mecánica nueva del Ataque
      // frontal)
      pool: ['supernova', 'calidusbrachium'], start: ['supernova'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con el puño por delante y la capa al viento (hacia arriba, un tajo en media luna); golpea
          // en el 4.º (hacia abajo, el de abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (de lado, las diagonales de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    nacht: {
      anime: 'blackclover', name: 'Nacht Faust', short: 'Nacht', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El vicecapitán de los Toros Negros, misterioso y seco, que se esconde en las sombras y ha pactado con cuatro demonios. Escurridizo y letal: aparece desde las sombras y remata a quien baja la guardia.',
      stats: { hp: 117, spd: 1.1, atk: 0.976, matk: 1.464, armor: 2, regen: 0.5, crit: 0.18 },
      // Jardín de Sombras: anillos de sombra que brotan a su alrededor (su magia de sombras)
      pool: ['jardindesombras'], start: ['jardindesombras'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con un tajo en media luna; golpea en el 4.º (en las diagonales de arriba, el
          // de lado; hacia abajo, el de abajo-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (de lado, las diagonales de abajo; hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    william: {
      anime: 'blackclover', name: 'William Vangeance', short: 'William', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El capitán de los Amanecer Dorado, con su máscara y su magia del Árbol del Mundo, que confía en cada uno de sus magos. Sereno y duro, con la mejor regeneración de su colección: sus raíces brotan del suelo y atrapan a todo el que se acerca.',
      stats: { hp: 118, spd: 1.0, atk: 0.84, matk: 1.56, armor: 2, regen: 1.0, crit: 0.12, area: 1.1 },
      // Zarzas: una corona de zarzas que se levanta a su alrededor (su magia del Árbol del Mundo)
      pool: ['zarzas'], start: ['zarzas'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/William Vangeance; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha y se lanza con la capa al viento; golpea en el 4.º (con un tajo dorado) y vuelve poco a
          // poco al reposo (hacia arriba, el de arriba-derecha: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    asta: {
      anime: 'blackclover', name: 'Asta', short: 'Asta', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El chico sin magia de la iglesia de Hage que sueña con ser Rey Mago, de los Toros Negros, con su grimorio de cinco hojas y sus espadas antimagia. Incansable y durísimo: nunca se rinde, se recupera como nadie y sus tajos antimagia cortan cualquier hechizo.',
      stats: { hp: 132, spd: 1.08, atk: 1.625, matk: 0.875, armor: 3, regen: 0.9, crit: 0.12 },
      // Tajo Antimagia: un tajo negro y rojo que vuela recto (el de sus espadas antimagia)
      pool: ['tajoantimagia'], start: ['tajoantimagia'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se planta en guardia con los puños abiertos y lanza un directo; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se arrodilla y cae de bruces en el 8.º (en todas las direcciones pasa de rodillas a tendido en un
          // fotograma)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    yami: {
      anime: 'blackclover', name: 'Yami Sukehiro', short: 'Yami', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El capitán de los Toros Negros, llegado del País del Sol, siempre con su katana y su cigarro, que obliga a todos a superar sus límites. Duro y letal: su magia de oscuridad corta hasta el espacio y se traga todo lo que tiene alrededor.',
      stats: { hp: 130, spd: 1.05, atk: 1.386, matk: 1.254, armor: 3, regen: 0.6, crit: 0.16 },
      // Black Hole: un agujero negro que se abre a sus pies (su magia de oscuridad); Corte Dimensional: un corte de
      // oscuridad que atraviesa el espacio (05-12-2026)
      pool: ['blackhole', 'cortedimensional'], start: ['blackhole'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un directo, con la katana envainada; golpea en el 5.º. Sin el 9.º (vuelve de golpe a
          // estar de pie)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de bruces en el 8.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    julius: {
      anime: 'blackclover', name: 'Julius Nova Chrono', short: 'Julius', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Rey Mago del Reino del Trébol, siempre curioso por toda clase de magia, que maneja el tiempo a su antojo. Rápido y certero como nadie: detiene el tiempo de sus rivales y golpea antes de que se den cuenta.',
      stats: { hp: 127, spd: 1.15, atk: 0.896, matk: 1.664, armor: 2, regen: 0.8, crit: 0.18 },
      pool: [], start: ['cadenadejuicio'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha con los puños apretados y la capa ondeando (cargando poder); en el 6.º (hacia arriba, el
          // de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    // ---------- Colección de Hunter x Hunter (03-12-2026) ----------
    // La primera tanda de Hunter x Hunter: como la de Black Clover (originales en PERSONAJES/COLECCION HUNTER X
    // HUNTER/<NOMBRE>/), revisadas fotograma a fotograma (ver $PL_DIRFIX). Personajes nuevos: rareza, estadísticas y
    // descripción hechas para el juego. Gon es el protagonista (Único). foeSkill y foeShot (los Épicos o más): su
    // proyectil fijo, así no cambia el de los demás.
    leorio: {
      anime: 'hxh', name: 'Leorio Paradinight', short: 'Leorio', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'El compañero de Gon en el examen de Cazador, que quiere ser médico para curar gratis a quien no pueda pagarlo, siempre con su traje y su maletín. Duro y con buena regeneración: su puñetazo de Nen sale por un portal y golpea desde lejos.',
      stats: { hp: 86, spd: 1.0, atk: 0.98, matk: 0.98, armor: 1, regen: 0.8, crit: 0.08 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un directo; golpea en el 5.º. Sin el 9.º (salta a otra pose, más grande)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    phinks: {
      anime: 'hxh', name: 'Phinks Magcub', short: 'Phinks', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Miembro de la Brigada Fantasma, bruto y fanfarrón, que gira el brazo una y otra vez antes de golpear: cuantas más vueltas da, más fuerte pega. Lento pero contundente: sus puñetazos tumban a cualquiera.',
      stats: { hp: 87, spd: 0.98, atk: 1.326, matk: 0.714, armor: 2, regen: 0.5, crit: 0.08 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un directo de derecha y vuelve poco a poco al reposo; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba; de lado, las diagonales de
          // abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    kite: {
      anime: 'hxh', name: 'Kite', short: 'Kite', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'El discípulo de Ging que enseñó a Gon lo que significa ser Cazador, un biólogo que investiga especies desconocidas. Equilibrado y certero: su Ruleta Loca le da un arma al azar, de una guadaña a un rifle.',
      stats: { hp: 84, spd: 1.04, atk: 1.1, matk: 0.9, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con la mano por delante y el pelo al viento (sin la guadaña); golpea en el 4.º
          // (hacia arriba, el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se dobla y cae al suelo en el 5.º (en las diagonales de arriba, la de arriba; de lado y en las
          // diagonales de abajo, la de abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    feitan: {
      anime: 'hxh', name: 'Feitan Portor', short: 'Feitan', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Miembro de la Brigada Fantasma, pequeño, rapidísimo y despiadado, con un paraguas que esconde una espada. Frágil pero devastador: cuanto más daño recibe, más arde el sol de su Dolor Abrasador.',
      stats: { hp: 91, spd: 1.14, atk: 1.176, matk: 1.064, armor: 1, regen: 0.5, crit: 0.15 },
      // Supernova: un anillo de fuego del que cae una bola de fuego (el sol de su Dolor Abrasador)
      pool: ['supernova'], start: ['supernova'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un puñetazo rapidísimo, con la bufanda al viento; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          // golpe recibido: sin el 9.º (de lado le salen unos arañazos blancos)
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 7.º (en las diagonales de arriba, la de arriba; de lado, las diagonales de
          // abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    pouf: {
      anime: 'hxh', name: 'Shaiapouf', short: 'Pouf', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El guardia real de las Hormigas Quimera más devoto del rey, refinado y retorcido, que puede dividirse en un enjambre de diminutas copias. Escurridizo y con más área: sus escamas lo cubren todo a su alrededor.',
      stats: { hp: 93, spd: 1.06, atk: 0.756, matk: 1.404, armor: 1, regen: 0.8, crit: 0.1, area: 1.1 },
      pool: [], start: ['ataduradelarbol'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha en una guardia de artes marciales y lanza un golpe corto; golpea en el 6.º (hacia arriba,
          // el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (en las diagonales de arriba, la de arriba; de lado, las diagonales de
          // abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    biscuit: {
      anime: 'hxh', name: 'Biscuit Krueger', short: 'Biscuit', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Una Cazadora de piedras preciosas con aspecto de niña que en realidad pasa de los cincuenta, y la maestra que entrenó a Gon y a Killua. Dura y certera: cuando se pone seria, su cuerpo de luchadora no deja a nadie en pie.',
      stats: { hp: 95, spd: 1.04, atk: 1.43, matk: 0.77, armor: 2, regen: 0.6, crit: 0.12 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un puñetazo y un remolino blanco; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (en las diagonales de arriba, la de arriba; de lado, las diagonales de
          // abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    alluka: {
      anime: 'hxh', name: 'Alluka Zoldyck', short: 'Alluka', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'La hermana de Killua, dulce y cariñosa, en cuyo interior vive Nanika, un ser capaz de conceder cualquier deseo. Frágil pero con muy buena regeneración: Nanika lo cura todo con solo pedírselo.',
      stats: { hp: 90, spd: 1.04, atk: 0.735, matk: 1.365, armor: 0, regen: 1.0, crit: 0.12 },
      pool: [], start: ['cadenadejuicio'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Alluka; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha y se lanza con los puños por delante; golpea en el 5.º (hacia arriba, el de
          // arriba-derecha: ver $PL_DIRFIX)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (de lado, las diagonales de abajo: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    illumi: {
      anime: 'hxh', name: 'Illumi Zoldyck', short: 'Illumi', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El hermano mayor de Killua, un asesino Zoldyck sin emociones que controla a la gente clavándole agujas de Nen. Frío y certero: sus agujas caen sobre los enemigos sin que lleguen a verlas.',
      stats: { hp: 105, spd: 1.08, atk: 0.92, matk: 1.38, armor: 1, regen: 0.5, crit: 0.16 },
      // Resonancia: clavos que caen sobre cada enemigo de alrededor (sus agujas de Nen)
      pool: ['resonancia'], start: ['ataduradelarbol'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Illumi; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha y se lanza con la melena al viento; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (hacia arriba, la de arriba-derecha; de lado, las diagonales de abajo: ver
          // $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    ging: {
      anime: 'hxh', name: 'Ging Freecss', short: 'Ging', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El padre de Gon, uno de los mejores Cazadores del mundo, que se pasa la vida viajando y desaparece justo cuando más se le busca. Rápido y astuto: copia cualquier técnica después de recibirla una sola vez.',
      stats: { hp: 107, spd: 1.1, atk: 1.15, matk: 1.15, armor: 2, regen: 0.6, crit: 0.13 },
      pool: [], start: ['kunaigigante'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y se lanza con un directo; golpea en el 5.º. Sin el 9.º (salta a una guardia de frente)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    youpi: {
      anime: 'hxh', name: 'Menthuthuyoupi', short: 'Youpi', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El guardia real más fuerte de las Hormigas Quimera, una mole que puede cambiar de forma a su antojo. Lento pero durísimo: cuando se enfada, toda su rabia estalla en una ráfaga de energía.',
      stats: { hp: 114, spd: 0.95, atk: 1.298, matk: 1.062, armor: 3, regen: 0.7, crit: 0.08 },
      // Rayo de Ira: un rayo carmesí en línea recta (su Ráfaga de Ira)
      pool: ['rayodeira'], start: ['rayodeira'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Youpi, más chibi; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha y lanza un zarpazo con un tajo blanco; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: se hunde en cuclillas y apoya las manos en el suelo en el 7.º; sin el 9.º (de lado pasa de golpe a
          // tendido: ver $PL_SKIP)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    silva: {
      anime: 'hxh', name: 'Silva Zoldyck', short: 'Silva', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El cabeza de la familia Zoldyck y padre de Killua, un asesino legendario de melena plateada. Durísimo y contundente: lanza esferas de Nen que estallan contra todo lo que encuentran.',
      stats: { hp: 110, spd: 1.0, atk: 1.121, matk: 1.239, armor: 3, regen: 0.5, crit: 0.12 },
      pool: [], start: ['bijudama'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Silva Zoldyck; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se agacha y se lanza con un puñetazo; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 5.º (hacia arriba, la de arriba-derecha: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 4, shake: 3 }] },
        },
      },
    },
    zeno: {
      anime: 'hxh', name: 'Zeno Zoldyck', short: 'Zeno', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El abuelo de Killua, un asesino Zoldyck veterano que lleva toda la vida en el oficio y nunca trabaja gratis. Certero y experimentado: su Cabeza de Dragón sale disparada del puño como un dragón de Nen.',
      stats: { hp: 108, spd: 1.04, atk: 0.936, matk: 1.404, armor: 2, regen: 0.5, crit: 0.14 },
      // Puño del Dragón: un dragón de energía que sale del puño en línea recta (su Cabeza de Dragón)
      pool: ['punodeldragon'], start: ['rafagadeki'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un directo y una estela blanca; golpea en el 6.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba; de lado, las diagonales de
          // abajo)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    killua: {
      anime: 'hxh', name: 'Killua Zoldyck', short: 'Killua', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El heredero de la familia de asesinos Zoldyck y mejor amigo de Gon, frío con sus enemigos y leal hasta el final con los suyos. Rapidísimo y certero: convierte su Nen en electricidad y se mueve como un relámpago.',
      stats: { hp: 116, spd: 1.18, atk: 1.26, matk: 1.14, armor: 2, regen: 0.5, crit: 0.18 },
      // Kanmuru: una bola de electricidad que sale como un rayo azul en línea recta (su Nen eléctrico); Thunderbolt: una
      // línea de relámpagos (05-12-2026)
      pool: ['kanmuru', 'thunderbolt'], start: ['kanmuru'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con los brazos por delante (de frente, con electricidad); golpea en el 6.º. Sin el 9.º (en
          // las diagonales de arriba salta a otra pose)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    kurapika: {
      anime: 'hxh', name: 'Kurapika', short: 'Kurapika', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El último superviviente del clan Kurta, cuyos ojos se vuelven escarlata, que juró vengarse de la Brigada Fantasma. Certero e implacable: sus cadenas de Nen atrapan, castigan y atraviesan a sus enemigos.',
      stats: { hp: 116, spd: 1.08, atk: 0.976, matk: 1.464, armor: 2, regen: 0.7, crit: 0.15 },
      // Cadena de Juicio: una cadena dorada que sale disparada en línea recta (la suya)
      pool: ['cadenadejuicio'], start: ['cadenadejuicio'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se pone en guardia y lanza un directo; golpea en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º (hacia abajo y en las diagonales de abajo, la de lado)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    hisoka: {
      anime: 'hxh', name: 'Hisoka', short: 'Hisoka', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Un mago caprichoso y peligroso que solo vive para enfrentarse a los rivales más fuertes, siempre con una carta en la mano. Escurridizo y letal: su Goma Elástica tiene las propiedades de la goma y del chicle, y no suelta a nadie.',
      stats: { hp: 117, spd: 1.1, atk: 1.342, matk: 1.098, armor: 2, regen: 0.6, crit: 0.18 },
      // Bungee Gum: un charco de goma que se extiende a su alrededor (su Goma Elástica)
      pool: ['bungeegum'], start: ['bungeegum'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un zarpazo y los brazos abiertos; golpea en el 6.º (en las diagonales de arriba, el de
          // arriba)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de bruces en el 7.º (hacia arriba y en las diagonales de arriba, la de lado)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 6, shake: 3 }] },
        },
      },
    },
    chrollo: {
      anime: 'hxh', name: 'Chrollo Lucilfer', short: 'Chrollo', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El líder de la Brigada Fantasma, sereno y calculador, que roba las habilidades de Nen de los demás con su libro, el Ladrón de Habilidades. Certero y astuto: siempre tiene a mano el truco que necesita.',
      stats: { hp: 117, spd: 1.08, atk: 0.854, matk: 1.586, armor: 2, regen: 0.6, crit: 0.16 },
      pool: [], start: ['bijudama'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha y abre los brazos en una explosión de poder (sin su libro); en el 5.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae de bruces en el 8.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    pitou: {
      anime: 'hxh', name: 'Neferpitou', short: 'Pitou', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'La primera de los guardias reales de las Hormigas Quimera, felina, curiosa y feroz, que daría la vida por su rey. Rapidísima y letal: salta sobre sus presas antes de que se den cuenta.',
      stats: { hp: 116, spd: 1.16, atk: 1.375, matk: 1.125, armor: 2, regen: 0.6, crit: 0.15 },
      pool: [], start: ['cadenadejuicio'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se lanza con un zarpazo; golpea en el 6.º (hacia arriba, el de arriba-derecha)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 4, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º (hacia arriba, la de arriba-derecha)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    gon: {
      anime: 'hxh', name: 'Gon Freecss', short: 'Gon', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'Un chico de la isla Ballena que se hizo Cazador para encontrar a su padre, Ging, alegre, testarudo y con un instinto salvaje. Incansable y durísimo: su Jajanken concentra todo su Nen en el puño y revienta lo que tiene delante.',
      stats: { hp: 132, spd: 1.1, atk: 1.5, matk: 1, armor: 2, regen: 0.9, crit: 0.12 },
      // Ráfaga de Ki: una ráfaga de energía amarilla que sale recta de la mano (su Jajanken)
      pool: ['rafagadeki'], start: ['kunaigigante'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: se agacha, gira el cuerpo y lanza un directo (de lado, con una caña roja y blanca y estelas de Nen;
          // de frente y de espaldas, con los brazos abiertos); golpea en el 7.º. Sin el 9.º (de lado salta hacia
          // delante)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8'], fps: 14, once: true, hit: 5, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 8.º
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    meruem: {
      anime: 'hxh', name: 'Meruem', short: 'Meruem', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Rey de las Hormigas Quimera, nacido para dominar el mundo, que descubrió en un tablero de gungi lo que significa ser humano. El más fuerte de su colección: rapidísimo, durísimo y letal, aprende de cada golpe que recibe.',
      stats: { hp: 135, spd: 1.12, atk: 1.584, matk: 1.056, armor: 3, regen: 0.8, crit: 0.14 },
      pool: [], start: ['bijudama'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // (diseño del 04-12-2026, de PERSONAJES/DISEÑOS ARREGLADOS/Meruem; el anterior, en
          // _retirado/disenos-anteriores-2026-12-04/)
          // ataque: se lanza con un zarpazo y la cola al viento; golpea en el 4.º (con un tajo blanco)
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          // golpe recibido: la exportación lo llama «derrota-eefc2a54» (ver $PL_NAMES)
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (de lado, las diagonales de abajo: ver $PL_DIRFIX)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    netero: {
      anime: 'hxh', name: 'Isaac Netero', short: 'Netero', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El presidente de la Asociación de Cazadores, el maestro de Nen más fuerte de su tiempo, que dio gracias con cada golpe que entrenó. Su Bodhisattva de las Cien Manos lanza palmas gigantes en todas direcciones más rápido de lo que nadie puede ver.',
      stats: { hp: 128, spd: 1.08, atk: 1.365, matk: 1.235, armor: 2, regen: 0.6, crit: 0.16, area: 1.1 },
      // Palma Radial: golpes de palma dorados en todas las direcciones (su Bodhisattva de las Cien Manos)
      pool: ['palmaradial'], start: ['palmaradial'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          // ataque: lanza un directo desde una guardia de artes marciales; golpea en el 4.º
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 2, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          // derrota: cae al suelo en el 6.º (en las diagonales de arriba, la de arriba; de lado, la de abajo-izquierda)
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 5, shake: 3 }] },
        },
      },
    },
    // ======== Los 60 personajes nuevos (14-12-2026, a petición: diez más de cada anime, de la carpeta Personajes) ========
    // Tipos, reparto de Ataque / Ataque Mágico, voluntad innata, desafío de ascenso y pergaminos: las tablas del usuario.
    // Rareza, vida, velocidad, Daño (la media de Ataque y Ataque Mágico), armadura, regeneración, crítico, técnica
    // inicial (siempre de su tipo), descripción y pasiva: de Claude, según cómo es cada uno en su anime y a la par de los
    // de su rareza. Diseño en pixel art de PixelLab, animado en las 8 direcciones (assets/characters/src/<id>: la
    // exportación tal cual; empaquetada con tools/pack-pixellab.py): reposo, correr (Perona: caminar, flota), ataque, golpe
    // recibido y derrota, como todos, a la escala de Naruto (PL_K). Sin arreglos de direcciones.
    // Como enemigos, los Épicos o más lanzan el Tirador con un proyectil fijo en su ficha (foeShot), así no cambia el de
    // ningún personaje de antes (los que no lo tienen se los reparten por turnos en el orden de la Colección).
    // ---- Naruto ----
    guy: {
      anime: 'naruto', name: 'Might Guy', short: 'Guy', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'La Bestia Verde de la Hoja, maestro de Rock Lee y eterno rival de Kakashi. Solo taijutsu y juventud ardiente: abre las Ocho Puertas y sus patadas llegan a doblar el espacio.',
      // reparto 130 % / 70 % (tabla del usuario) sobre un Daño de 1.22
      stats: { hp: 119, spd: 1.15, atk: 1.586, matk: 0.854, armor: 2, regen: 0.6, crit: 0.12 },
      pool: [], start: ['diablejambe'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    hagoromo: {
      anime: 'naruto', name: 'Hagoromo Ōtsutsuki', short: 'Hagoromo', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El Sabio de los Seis Caminos, fundador del ninshū y padre del chakra que usan todos los ninjas. Con sus Esferas de la Búsqueda de la Verdad y la Creación de Todas las Cosas guía a la nueva generación.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.27
      stats: { hp: 130, spd: 1.02, atk: 1.016, matk: 1.524, armor: 2, regen: 0.8, crit: 0.12 },
      pool: [], start: ['ondaexplosiva'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    kaguya: {
      anime: 'naruto', name: 'Kaguya Ōtsutsuki', short: 'Kaguya', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'La progenitora del chakra, que comió el fruto del Árbol Divino y se convirtió en una diosa. Salta de dimensión en dimensión, lanza huesos que desintegran y encierra al mundo en el Tsukuyomi Infinito.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.3
      stats: { hp: 128, spd: 1.05, atk: 0.91, matk: 1.69, armor: 2, regen: 0.6, crit: 0.12 },
      pool: [], start: ['ataduradelarbol'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    kakashi: {
      anime: 'naruto', name: 'Kakashi Hatake', short: 'Kakashi', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Ninja Copia, maestro del Equipo 7 y Sexto Hokage, siempre con su libro en la mano. Su Sharingan ha copiado más de mil técnicas y su Raikiri parte en dos hasta un rayo.',
      // reparto 100 % / 100 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 117, spd: 1.12, atk: 1.2, matk: 1.2, armor: 2, regen: 0.5, crit: 0.14 },
      pool: [], start: ['chidori'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    konan: {
      anime: 'naruto', name: 'Konan', short: 'Konan', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El ángel de Amegakure y la única mujer de Akatsuki, compañera de Nagato. Convierte su cuerpo en miles de hojas de papel que vuelan, cortan y explotan.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 105, spd: 1.05, atk: 0.92, matk: 1.38, armor: 1, regen: 0.9, crit: 0.1 },
      pool: [], start: ['spiritstorm'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    neji: {
      anime: 'naruto', name: 'Neji Hyūga', short: 'Neji', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El genio del clan Hyūga, que pasó de creer en el destino a luchar por cambiarlo. Su Byakugan ve todos los puntos de chakra, y su Rotación y sus Ocho Trigramas no dejan ni un hueco abierto.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 106, spd: 1.08, atk: 1.38, matk: 0.92, armor: 2, regen: 0.5, crit: 0.15 },
      pool: [], start: ['kiai'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    obito: {
      anime: 'naruto', name: 'Obito Uchiha', short: 'Obito', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Uchiha que todos dieron por muerto y que volvió tras una máscara para hundir el mundo en un sueño. Con el Kamui se vuelve intangible y se traga a sus enemigos a otra dimensión.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 117, spd: 1.08, atk: 1.08, matk: 1.32, armor: 1, regen: 0.9, crit: 0.12 },
      pool: [], start: ['blackhole'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    rin: {
      anime: 'naruto', name: 'Rin Nohara', short: 'Rin', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Ninja médica del equipo de Minato, compañera de Kakashi y Obito, siempre amable y pendiente de los demás. Cura heridas en pleno combate y nunca abandona a sus amigos.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 0.96
      stats: { hp: 82, spd: 1, atk: 0.672, matk: 1.248, armor: 1, regen: 1, crit: 0.08 },
      pool: [], start: ['rafagadeki'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    rocklee: {
      anime: 'naruto', name: 'Rock Lee', short: 'Rock Lee', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El alumno de Guy, incapaz de usar ninjutsu ni genjutsu, que se convirtió en un maestro del taijutsu a base de esfuerzo. Entrena con pesas en las piernas y abre las Puertas Internas cuando todo parece perdido.',
      // reparto 130 % / 70 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 108, spd: 1.12, atk: 1.495, matk: 0.805, armor: 2, regen: 0.5, crit: 0.12 },
      pool: [], start: ['gomugomunogatling'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    tenten: {
      anime: 'naruto', name: 'Tenten', short: 'Tenten', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'La experta en armas del equipo de Guy, compañera de Neji y Lee. Saca de sus pergaminos una lluvia de kunais, shuriken, espadas y cadenas, y no falla un lanzamiento.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 92, spd: 1.05, atk: 1.272, matk: 0.848, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    // ---- One Piece ----
    kizaru: {
      anime: 'onepiece', name: 'Borsalino (Kizaru)', short: 'Kizaru', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Almirante de la Marina, siempre tranquilo y hablando despacio… y el hombre más rápido del mar. Con la Pika Pika no Mi se mueve y patea a la velocidad de la luz y dispara lluvias de rayos.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.22
      stats: { hp: 117, spd: 1.18, atk: 1.098, matk: 1.342, armor: 2, regen: 0.5, crit: 0.14 },
      pool: [], start: ['magatama'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    diamante: {
      anime: 'onepiece', name: 'Diamante', short: 'Diamante', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Uno de los oficiales de Doflamingo y el héroe del Coliseo de Corrida. Con la Hira Hira no Mi vuelve flexible como una tela todo lo que toca, hasta el acero, y lo hace ondear contra sus rivales.',
      // reparto 110 % / 90 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 108, spd: 1.02, atk: 1.265, matk: 1.035, armor: 3, regen: 0.5, crit: 0.1 },
      pool: [], start: ['tatsumaki'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    doflamingo: {
      anime: 'onepiece', name: 'Donquixote Doflamingo', short: 'Doflamingo', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El Demonio Celestial, antiguo Dragón Celestial, señor del bajo mundo y rey de Dressrosa. Con la Ito Ito no Mi maneja a la gente como a marionetas y encierra islas enteras en su Jaula de Pájaro.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.22
      stats: { hp: 118, spd: 1.1, atk: 1.098, matk: 1.342, armor: 2, regen: 0.5, crit: 0.12 },
      pool: [], start: ['atadurapsiquica'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    rosinante: {
      anime: 'onepiece', name: 'Donquixote Rosinante (Corazón)', short: 'Rosinante', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El hermano pequeño de Doflamingo, oficial de la Marina infiltrado y torpe hasta lo imposible. Con la Nagi Nagi no Mi apaga todo el sonido a su alrededor, y dio la vida por salvar a Law.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.04
      stats: { hp: 93, spd: 1, atk: 0.832, matk: 1.248, armor: 1, regen: 0.8, crit: 0.08 },
      pool: [], start: ['resonancia'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    kuma: {
      anime: 'onepiece', name: 'Bartholomew Kuma', short: 'Kuma', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Antiguo rey, revolucionario y Guerrero del Mar, convertido después en el arma Pacifista. Con la Nikyu Nikyu no Mi repele cualquier cosa, hasta el dolor, y manda a sus enemigos volando a otra isla.',
      // reparto 100 % / 100 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 120, spd: 0.92, atk: 1.2, matk: 1.2, armor: 3, regen: 0.8, crit: 0.08 },
      pool: [], start: ['poundho'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    aokiji: {
      anime: 'onepiece', name: 'Kuzan (Aokiji)', short: 'Aokiji', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Antiguo almirante de la Marina, perezoso y siempre a punto de echarse una siesta. Con la Hie Hie no Mi congela el mar entero, y su Ice Age lo deja todo convertido en hielo.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.22
      stats: { hp: 118, spd: 1, atk: 0.976, matk: 1.464, armor: 2, regen: 0.6, crit: 0.12 },
      pool: [], start: ['iceage'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    perona: {
      anime: 'onepiece', name: 'Perona', short: 'Perona', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'La princesa fantasma de Thriller Bark, caprichosa y loca por todo lo que es mono. Con la Horo Horo no Mi lanza fantasmas que deprimen a quien atraviesan y otros que explotan.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 90, spd: 1.05, atk: 0.742, matk: 1.378, armor: 1, regen: 0.6, crit: 0.12 },
      pool: [], start: ['fantasmaskamikaze'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          // (su exportación no trae correr: camina flotando, a un paso algo más vivo)
          run: { rows: ['walk-1', 'walk-2', 'walk-3', 'walk-4', 'walk-5', 'walk-6', 'walk-7', 'walk-8'], fps: 12, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    pica: {
      anime: 'onepiece', name: 'Pica', short: 'Pica', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Oficial de Doflamingo, un gigante de piedra con una voz sorprendentemente aguda. Con la Ishi Ishi no Mi se funde con la roca y levanta un coloso del tamaño de una montaña.',
      // reparto 110 % / 90 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 115, spd: 0.92, atk: 1.265, matk: 1.035, armor: 3, regen: 0.5, crit: 0.08 },
      pool: [], start: ['punoderoca'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    akainu: {
      anime: 'onepiece', name: 'Sakazuki (Akainu)', short: 'Akainu', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'Almirante de flota de la Marina, fiel a su Justicia Absoluta hasta el final. Con la Magu Magu no Mi lanza puños de magma y lluvias de volcán que lo derriten todo.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.3
      stats: { hp: 133, spd: 1.02, atk: 1.17, matk: 1.43, armor: 3, regen: 0.5, crit: 0.12 },
      pool: [], start: ['supernova'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    trebol: {
      anime: 'onepiece', name: 'Trebol', short: 'Trebol', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El oficial más veterano de Doflamingo, pesado, pegajoso y siempre pegado a su cara. Con la Beta Beta no Mi lo llena todo de un moco que inmoviliza y arde con una sola chispa.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 106, spd: 0.92, atk: 0.805, matk: 1.495, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['brotesmalditos'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    // ---- Dragon Ball ----
    androide16: {
      anime: 'dragonball', name: 'Androide 16', short: 'Androide 16', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El androide gigante y pacífico del Dr. Gero, que adora la naturaleza y los pájaros. Sin un ki que se pueda sentir, aguanta los golpes como una muralla y responde con unos puñetazos tremendos.',
      // reparto 130 % / 70 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 100, spd: 0.95, atk: 1.378, matk: 0.742, armor: 3, regen: 0.5, crit: 0.08 },
      pool: [], start: ['palmaradial'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    androide17: {
      anime: 'dragonball', name: 'Androide 17', short: 'Androide 17', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El gemelo de 18, libre, rebelde y, con los años, guarda forestal. Su energía no se agota nunca: se protege con su barrera y no deja de atacar.',
      // reparto 110 % / 90 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 117, spd: 1.12, atk: 1.32, matk: 1.08, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['barreraandroide'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    androide18: {
      anime: 'dragonball', name: 'Androide 18', short: 'Androide 18', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'La gemela de 17, fría, elegante y con un carácter de cuidado (y esposa de Krilin). Sus golpes no fallan y sus discos de energía cortan a quien se le acerque.',
      // reparto 110 % / 90 % (tabla del usuario) sobre un Daño de 1.12
      stats: { hp: 106, spd: 1.1, atk: 1.232, matk: 1.008, armor: 1, regen: 0.5, crit: 0.13 },
      pool: [], start: ['punosrelampago'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    bardock: {
      anime: 'dragonball', name: 'Bardock', short: 'Bardock', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El padre de Goku, un guerrero saiyajin de clase baja que se atrevió a plantarle cara a Freezer. Duro, orgulloso y testarudo: cuanto más le golpean, más fuerte pelea.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 109, spd: 1.05, atk: 1.38, matk: 0.92, armor: 2, regen: 0.5, crit: 0.12 },
      pool: [], start: ['hiken'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    cell: {
      anime: 'dragonball', name: 'Cell (Célula)', short: 'Cell', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'La creación perfecta del Dr. Gero, nacida de las células de los mejores luchadores. Copia sus técnicas, se regenera de casi cualquier herida y persigue la perfección absoluta.',
      // reparto 100 % / 100 % (tabla del usuario) sobre un Daño de 1.28
      stats: { hp: 133, spd: 1.08, atk: 1.28, matk: 1.28, armor: 2, regen: 0.9, crit: 0.12 },
      pool: [], start: ['rayodeira'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    dabura: {
      anime: 'dragonball', name: 'Dabura', short: 'Dabura', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El rey de los demonios del Reino Oscuro, convertido en esbirro de Babidi. Escupe una saliva que convierte en piedra, empuña una lanza y escupe el fuego del inframundo.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 108, spd: 1, atk: 1.035, matk: 1.265, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['borobreath'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    freezer: {
      anime: 'dragonball', name: 'Freezer', short: 'Freezer', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'El tirano del universo, emperador de un ejército galáctico y verdugo del planeta Vegeta. Cruel y refinado, remata con su Rayo Mortal y su Bola de la Muerte, capaz de destruir planetas.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.28
      stats: { hp: 127, spd: 1.12, atk: 1.152, matk: 1.408, armor: 2, regen: 0.5, crit: 0.15 },
      pool: [], start: ['bijudama'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    majinbuu: {
      anime: 'dragonball', name: 'Majin Buu (Gordo)', short: 'Majin Buu', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El monstruo rosa despertado por Babidi, inocente como un niño y casi imposible de destruir. Se regenera de cualquier cosa, convierte a sus enemigos en caramelos y se vuelve loco por los dulces.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.18
      stats: { hp: 120, spd: 0.95, atk: 1.062, matk: 1.298, armor: 2, regen: 1, crit: 0.08 },
      pool: [], start: ['maximouzumaki'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    superbuu: {
      anime: 'dragonball', name: 'Super Buu', short: 'Super Buu', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'La mitad más malvada de Buu, sin rastro de su inocencia. Absorbe a los mejores guerreros para quedarse con su poder y lanza un ataque tras otro sin ninguna piedad.',
      // reparto 100 % / 100 % (tabla del usuario) sobre un Daño de 1.22
      stats: { hp: 118, spd: 1.08, atk: 1.22, matk: 1.22, armor: 1, regen: 0.8, crit: 0.12 },
      pool: [], start: ['jardindesombras'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    shin: {
      anime: 'dragonball', name: 'Shin (Supremo Kaiō)', short: 'Shin', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El Supremo Kaiō del Este, el dios que vela por el universo junto a Kibito. No es un gran luchador, pero su telequinesis, su teletransporte y su sabiduría divina salvan a los suyos.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.04
      stats: { hp: 92, spd: 1.05, atk: 0.728, matk: 1.352, armor: 1, regen: 0.7, crit: 0.1 },
      pool: [], start: ['refracciondeespejos'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    // ---- Jujutsu Kaisen ----
    kashimo: {
      anime: 'jjk', name: 'Hajime Kashimo', short: 'Kashimo', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Un hechicero de hace 400 años reencarnado para el Juego de la Matanza que solo busca a alguien más fuerte que él. Su energía maldita es electricidad pura, y cuando la desata, nada la detiene.',
      // reparto 110 % / 90 % (tabla del usuario) sobre un Daño de 1.22
      stats: { hp: 117, spd: 1.15, atk: 1.342, matk: 1.098, armor: 1, regen: 0.5, crit: 0.14 },
      pool: [], start: ['kanmuru'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    higuruma: {
      anime: 'jjk', name: 'Hiromi Higuruma', short: 'Higuruma', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Abogado convertido en hechicero en el Juego de la Matanza. Su Expansión de Dominio abre un juicio: si el acusado es culpable, le quita su técnica o lo condena con la espada del verdugo.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 116, spd: 1, atk: 0.84, matk: 1.56, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['spiritualmessage'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    miwa: {
      anime: 'jjk', name: 'Kasumi Miwa', short: 'Miwa', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Estudiante de Kioto, sencilla, trabajadora y con muy mala suerte en las peleas. Con su Dominio Simple corta en un instante todo lo que entra en su alcance.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 0.97
      stats: { hp: 83, spd: 1.05, atk: 1.164, matk: 0.776, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['cuchillasdeviento'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    mechamaru: {
      anime: 'jjk', name: 'Kokichi Muta (Mechamaru)', short: 'Mechamaru', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Kokichi Muta, un chico atado a una camilla por su restricción celestial, que lucha a distancia a través de su marioneta Mechamaru. Lo que le falta de cuerpo le sobra de energía maldita y de cañones.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 92, spd: 1, atk: 0.954, matk: 1.166, armor: 2, regen: 0.4, crit: 0.1 },
      pool: [], start: ['canonderelampago'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    mai: {
      anime: 'jjk', name: 'Mai Zenin', short: 'Mai', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'La gemela de Maki, orgullosa y sarcástica, del clan Zenin. Dispara su revólver con una puntería fina y, con su Construcción, crea de la nada esa última bala que nadie espera.',
      // reparto 110 % / 90 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 92, spd: 1.05, atk: 1.166, matk: 0.954, armor: 1, regen: 0.5, crit: 0.14 },
      pool: [], start: ['kunaigigante'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    meimei: {
      anime: 'jjk', name: 'Mei Mei', short: 'Mei Mei', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Hechicera de primer grado que solo se mueve por dinero. Pelea con un hacha enorme y lo ve todo a través de sus cuervos, a los que puede ordenar un devastador Ataque Suicida.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 107, spd: 1.05, atk: 1.38, matk: 0.92, armor: 1, regen: 0.5, crit: 0.14 },
      pool: [], start: ['enjambredeinsectos'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    naobito: {
      anime: 'jjk', name: 'Naobito Zenin', short: 'Naobito', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El viejo líder del clan Zenin, borracho y cascarrabias, pero el hechicero más rápido después de Gojo. Su Técnica de Proyección divide cada segundo en 24 imágenes y se mueve a una velocidad imposible.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 105, spd: 1.18, atk: 1.38, matk: 0.92, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['spiritofzephyr'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    kamo: {
      anime: 'jjk', name: 'Noritoshi Kamo', short: 'Kamo', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Heredero del clan Kamo y alumno de Kioto, serio y responsable. Domina la Manipulación de Sangre: flechas, Sangre Perforante y Supernova, con su propia sangre como munición.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 93, spd: 1.05, atk: 0.848, matk: 1.272, armor: 1, regen: 0.6, crit: 0.12 },
      pool: [], start: ['pheasantbeak'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    uraume: {
      anime: 'jjk', name: 'Uraume', short: 'Uraume', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El fiel servidor de Sukuna desde hace mil años, sereno y despiadado. Su energía maldita lo congela todo a su alrededor: la Calma Helada y sus lanzas de hielo acaban con cualquiera.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 116, spd: 1.02, atk: 0.84, matk: 1.56, armor: 1, regen: 0.7, crit: 0.12 },
      pool: [], start: ['lluviadehielo'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    gakuganji: {
      anime: 'jjk', name: 'Yoshinobu Gakuganji', short: 'Gakuganji', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'El anciano director de la escuela de Kioto, estricto y de la vieja escuela… y guitarrista de rock. Convierte su música en energía maldita y la lanza en ondas que arrasan el campo de batalla.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 106, spd: 0.92, atk: 0.92, matk: 1.38, armor: 2, regen: 0.6, crit: 0.1 },
      pool: [], start: ['thunderbolt'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    // ---- Black Clover ----
    charlotte: {
      anime: 'blackclover', name: 'Charlotte Roselei', short: 'Charlotte', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Capitana de las Rosas Azules, orgullosa y de corazón helado (salvo delante de Yami). Su magia de espinas brota del suelo, atrapa a los enemigos y los aprieta sin dejarlos escapar.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 108, spd: 1, atk: 0.805, matk: 1.495, armor: 2, regen: 0.6, crit: 0.1 },
      pool: [], start: ['brotesmalditos'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    dorothy: {
      anime: 'blackclover', name: 'Dorothy Unsworth', short: 'Dorothy', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Capitana de los Pavos Reales de Coral, que se pasa el día dormida. Cuando sueña, arrastra a sus enemigos a su Mundo de los Sueños, donde todo lo que imagina se hace realidad.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 116, spd: 0.95, atk: 0.84, matk: 1.56, armor: 1, regen: 0.7, crit: 0.1 },
      pool: [], start: ['tsukuyomi'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    jack: {
      anime: 'blackclover', name: 'Jack the Ripper', short: 'Jack', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Capitán de la Mantis Verde, un loco de las peleas que solo vive para cortar. Sus cuchillas de magia de corte le salen de brazos y piernas y lo atraviesan todo, incluso los hechizos.',
      // reparto 130 % / 70 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 107, spd: 1.1, atk: 1.495, matk: 0.805, armor: 1, regen: 0.5, crit: 0.15 },
      pool: [], start: ['shishisonson'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    langris: {
      anime: 'blackclover', name: 'Langris Vaude', short: 'Langris', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Vicecapitán del Amanecer Dorado, noble, brillante y lleno de rencor hacia su hermano Finral. Su magia espacial no abre portales: borra trozos de espacio y todo lo que haya en ellos.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 92, spd: 1.05, atk: 0.742, matk: 1.378, armor: 1, regen: 0.5, crit: 0.12 },
      pool: [], start: ['transferenciamental'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    leopold: {
      anime: 'blackclover', name: 'Leopold Vermillion', short: 'Leopold', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El impetuoso hermano pequeño de Fuegoleon y Mereoleona, que se ha jurado superar a Asta. Pura pasión: su magia de llamas ruge como un león y crece cuanto más se calienta el combate.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.08
      stats: { hp: 95, spd: 1.05, atk: 0.972, matk: 1.188, armor: 2, regen: 0.5, crit: 0.1 },
      pool: [], start: ['alientodesalamander'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    licht: {
      anime: 'blackclover', name: 'Licht (Patry)', short: 'Licht', rarity: 4, role: 'Cuerpo a cuerpo',
      desc: 'Patry, el elfo que ocupó el cuerpo de William y se hizo pasar por Licht al frente del Ojo del Sol de Medianoche. Su magia de luz llena el cielo de espadas que caen a la velocidad de la luz.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.27
      stats: { hp: 127, spd: 1.12, atk: 1.016, matk: 1.524, armor: 2, regen: 0.6, crit: 0.14 },
      pool: [], start: ['espadasdeluz'],
      foeSkill: 'tirador', foeShot: 'relampago',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    mimosa: {
      anime: 'blackclover', name: 'Mimosa Vermillion', short: 'Mimosa', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'La prima de Noelle, dulce, despistada y siempre dispuesta a curar a los demás. Su magia de plantas cierra heridas, señala el camino y, si hace falta, dispara con su Flor Cañón Mágica.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 0.97
      stats: { hp: 83, spd: 1, atk: 0.679, matk: 1.261, armor: 1, regen: 0.9, crit: 0.08 },
      pool: [], start: ['magiccannonflower'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    nozel: {
      anime: 'blackclover', name: 'Nozel Silva', short: 'Nozel', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Capitán de las Águilas Plateadas, serio, frío y hermano mayor de Noelle. Su magia de mercurio se vuelve escudo, lanza o una lluvia de plata que atraviesa todo lo que hay debajo.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 109, spd: 1, atk: 0.92, matk: 1.38, armor: 3, regen: 0.5, crit: 0.1 },
      // empieza con la Lluvia de Hielo (Agua, mágica, la misma forma de atacar que su Júpiter de antes: lluvias sobre los
      // enemigos de alrededor) desde que es de Agua (16-12-2026, a petición; antes, de Tierra)
      pool: [], start: ['lluviadehielo'],
      foeSkill: 'tirador', foeShot: 'agua',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    rill: {
      anime: 'blackclover', name: 'Rill Boismortier', short: 'Rill', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El joven capitán de las Águilas Azures, alegre como un niño y un genio del pincel. Con su magia de pintura da vida a todo lo que dibuja: bestias, bosques enteros y paisajes que aplastan al enemigo.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 91, spd: 1.05, atk: 0.742, matk: 1.378, armor: 1, regen: 0.5, crit: 0.1 },
      pool: [], start: ['bosquedearboles'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    vetto: {
      anime: 'blackclover', name: 'Vetto', short: 'Vetto', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'Uno de los Tres Ojos del Ojo del Sol de Medianoche, una mole convencida de que la desesperación es la verdadera felicidad. Con su magia de bestia se vuelve un monstruo de garras y puños que lo arrasa todo.',
      // reparto 130 % / 70 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 119, spd: 0.95, atk: 1.56, matk: 0.84, armor: 1, regen: 0.6, crit: 0.1 },
      pool: [], start: ['punodeldragon'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    // ---- Hunter x Hunter ----
    knov: {
      anime: 'hxh', name: 'Knov', short: 'Knov', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Cazador profesional y discípulo de Morel, elegante y calculador. Con su Escondite abre portales a un espacio que solo él controla, por donde entra, sale y desaparece a voluntad.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.12
      stats: { hp: 103, spd: 1.05, atk: 0.784, matk: 1.456, armor: 1, regen: 0.5, crit: 0.14 },
      pool: [], start: ['atadurapsiquica'],
      foeSkill: 'tirador', foeShot: 'sombra',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    knuckle: {
      anime: 'hxh', name: 'Knuckle Bine', short: 'Knuckle', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Cazador de bestias de buen corazón y genio vivo, discípulo de Morel. Cada golpe de su Banco del Interés le presta aura al enemigo y le cobra intereses hasta dejarlo en bancarrota.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 96, spd: 1.05, atk: 1.272, matk: 0.848, armor: 2, regen: 0.6, crit: 0.1 },
      pool: [], start: ['gomugomunogatling'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    machi: {
      anime: 'hxh', name: 'Machi Komacine', short: 'Machi', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Miembro de la Brigada Fantasma, fría, intuitiva y de pocas palabras. Sus hilos de nen son tan finos que no se ven: atrapa, corta y hasta cose heridas a una velocidad imposible.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 1.12
      stats: { hp: 105, spd: 1.08, atk: 1.008, matk: 1.232, armor: 1, regen: 0.6, crit: 0.14 },
      pool: [], start: ['lazosdeldestino'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    morel: {
      anime: 'hxh', name: 'Morel Mackernasey', short: 'Morel', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Cazador veterano y maestro de Knov y Knuckle, un hombretón tranquilo con una pipa gigante. Del humo de la pipa saca soldados y prisiones con los que acorrala a cualquiera.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 110, spd: 0.98, atk: 0.92, matk: 1.38, armor: 2, regen: 0.6, crit: 0.1 },
      pool: [], start: ['grantornado'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    nobunaga: {
      anime: 'hxh', name: 'Nobunaga Hazama', short: 'Nobunaga', rarity: 2, role: 'Cuerpo a cuerpo',
      desc: 'Espadachín de la Brigada Fantasma e inseparable amigo de Uvogin. Con la katana enfundada espera inmóvil dentro de su círculo de En: quien entra en él no ve venir el corte.',
      // reparto 130 % / 70 % (tabla del usuario) sobre un Daño de 1.15
      stats: { hp: 107, spd: 1.08, atk: 1.495, matk: 0.805, armor: 1, regen: 0.5, crit: 0.16 },
      pool: [], start: ['onigiri'],
      foeSkill: 'tirador', foeShot: 'viento',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    razor: {
      anime: 'hxh', name: 'Razor', short: 'Razor', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El guardián de la Isla Codicia, un condenado a muerte que trabaja para los creadores del juego. Lanza balones de nen con una fuerza brutal y juega acompañado de sus 14 demonios.',
      // reparto 120 % / 80 % (tabla del usuario) sobre un Daño de 1.2
      stats: { hp: 119, spd: 1.02, atk: 1.44, matk: 0.96, armor: 2, regen: 0.6, crit: 0.1 },
      pool: [], start: ['kunaigigante'],
      foeSkill: 'tirador', foeShot: 'fuego',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    shalnark: {
      anime: 'hxh', name: 'Shalnark', short: 'Shalnark', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'El cerebro de la Brigada Fantasma, siempre sonriente y pegado a su móvil. Le clava una antena a quien sea y lo maneja como a un muñeco; con su Piloto Automático se la clava a sí mismo.',
      // reparto 80 % / 120 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 91, spd: 1.08, atk: 0.848, matk: 1.272, armor: 1, regen: 0.5, crit: 0.1 },
      pool: [], start: ['agujasdemanipulacion'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    shizuku: {
      anime: 'hxh', name: 'Shizuku Murasaki', short: 'Shizuku', rarity: 1, role: 'Cuerpo a cuerpo',
      desc: 'Miembro de la Brigada Fantasma, despistadísima (se le olvida todo enseguida) pero letal. Su aspiradora Blinky se traga lo que sea, vivo o no, salvo la sangre y el aura.',
      // reparto 70 % / 130 % (tabla del usuario) sobre un Daño de 1.06
      stats: { hp: 93, spd: 1, atk: 0.742, matk: 1.378, armor: 1, regen: 0.6, crit: 0.1 },
      pool: [], start: ['discursomaldito'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    shoot: {
      anime: 'hxh', name: 'Shoot McMahon', short: 'Shoot', rarity: 0, role: 'Cuerpo a cuerpo',
      desc: 'Discípulo de Morel, inseguro y con el pelo tapándole la cara, pero valiente cuando importa. Sus tres manos flotantes golpean desde cualquier ángulo y encierran trozos del enemigo en su jaula.',
      // reparto 90 % / 110 % (tabla del usuario) sobre un Daño de 0.97
      stats: { hp: 83, spd: 1, atk: 0.873, matk: 1.067, armor: 1, regen: 0.5, crit: 0.1 },
      pool: [], start: ['ataduradelarbol'],
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
    uvogin: {
      anime: 'hxh', name: 'Uvogin', short: 'Uvogin', rarity: 3, role: 'Cuerpo a cuerpo',
      desc: 'El más bruto de la Brigada Fantasma, un salvaje que solo confía en su cuerpo. Su Big Bang Impact deja cráteres en el suelo y su rugido se oye a kilómetros.',
      // reparto 130 % / 70 % (tabla del usuario) sobre un Daño de 1.22
      stats: { hp: 120, spd: 1, atk: 1.586, matk: 0.854, armor: 1, regen: 0.6, crit: 0.1 },
      pool: [], start: ['flordecerezo'],
      foeSkill: 'tirador', foeShot: 'roca',
      sheet: {
        k: PL_K,
        anims: {},
        dirAnims: {
          idle: { rows: ['idle-1', 'idle-2', 'idle-3', 'idle-4', 'idle-5', 'idle-6', 'idle-7', 'idle-8'], fps: 8, side: 3 },
          run: { rows: ['run-1', 'run-2', 'run-3', 'run-4', 'run-5', 'run-6', 'run-7', 'run-8'], fps: 14, side: 2 },
          punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 14, once: true, hit: 3, side: 3 },
          hurt: { rows: ['hurt-2', 'hurt-3', 'hurt-4', 'hurt-5', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9'], fps: 16, once: true, side: 3 },
          dead: { rows: ['dead-1', 'dead-2', 'dead-3', 'dead-4', 'dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'], fps: 9, once: true, side: 3, ev: [{ f: 7, shake: 3 }] },
        },
      },
    },
  };
  // (los nuevos de Naruto del 28-11-2026, entre los de antes: los Raros tras Sakura, Yamato y luego Hiruzen y
  // Orochimaru
  // junto a los otros Hokage y Sannin)
  SS.CHAR_ORDER = ['sakura', 'shikamaru', 'choji', 'ino', 'kiba', 'shino', 'hinata', 'sai', 'yamato', 'naruto', 'sasuke',
    'jiraiya', 'tsunade', 'hiruzen', 'orochimaru', 'pain', 'itachi', 'minato', 'hashirama', 'madara',
    // (los nuevos de Naruto del 14-12-2026, tras los de antes y por rareza)
    'rin', 'tenten', 'konan', 'neji', 'rocklee', 'guy', 'kakashi', 'obito', 'hagoromo', 'kaguya',
    'zoro', 'usopp', 'sanji', 'robin', 'nami', 'luffy', 'jimbei', 'franky', 'brook', 'chopper',
    // (los nuevos de One Piece del 28-11-2026, tras los Sombrero de Paja y por rareza)
    'buggy', 'crocodile', 'kid', 'law', 'hancock', 'mihawk', 'sabo', 'katakuri', 'roger', 'shanks',
    // (los nuevos de One Piece del 14-12-2026, tras los de antes y por rareza)
    'rosinante', 'perona', 'diamante', 'pica', 'trebol', 'kizaru', 'doflamingo', 'kuma', 'aokiji', 'akainu',
    'yamcha', 'chaoz', 'krillin', 'tenshinhan', 'roshi', 'piccolo', 'gohan', 'trunks', 'goku', 'vegeta',
    // (los nuevos de Dragon Ball del 03-12-2026, tras los de antes y por rareza)
    'satan', 'videl', 'dodoria', 'raditz', 'nappa', 'zarbon', 'recoome', 'ginyu', 'gotenks', 'vegetto',
    // (los nuevos de Dragon Ball del 14-12-2026, tras los de antes y por rareza)
    'androide16', 'shin', 'androide18', 'bardock', 'dabura', 'androide17', 'majinbuu', 'superbuu', 'cell', 'freezer',
    'panda', 'nobara', 'megumi', 'nanami', 'toji', 'geto', 'yuta', 'yuji', 'sukuna', 'gojo',
    // (los nuevos de Jujutsu Kaisen del 03-12-2026, tras los de antes y por rareza)
    'toge', 'dagon', 'hanami', 'jogo', 'maki', 'todo', 'choso', 'hakari', 'mahito', 'yuki',
    // (los nuevos de Jujutsu Kaisen del 14-12-2026, tras los de antes y por rareza)
    'miwa', 'mechamaru', 'mai', 'kamo', 'meimei', 'naobito', 'gakuganji', 'kashimo', 'higuruma', 'uraume',
    // (Black Clover, desde el 03-12-2026: por rareza)
    'charmy', 'finral', 'gordon', 'grey', 'magna', 'luck', 'gauche', 'vanessa', 'henry', 'noelle', 'zora', 'nero', 'fuegoleon',
    'yuno', 'mereoleona', 'nacht', 'william', 'asta', 'yami', 'julius',
    // (los nuevos de Black Clover del 14-12-2026, tras los de antes y por rareza)
    'mimosa', 'langris', 'leopold', 'rill', 'charlotte', 'jack', 'nozel', 'dorothy', 'vetto', 'licht',
    // (Hunter x Hunter, desde el 03-12-2026: por rareza)
    'leorio', 'phinks', 'kite', 'feitan', 'pouf', 'biscuit', 'alluka', 'illumi', 'ging', 'youpi', 'silva', 'zeno', 'killua',
    'kurapika', 'hisoka', 'chrollo', 'pitou', 'gon', 'meruem', 'netero',
    // (los nuevos de Hunter x Hunter del 14-12-2026, tras los de antes y por rareza)
    'shoot', 'knuckle', 'shalnark', 'shizuku', 'knov', 'machi', 'morel', 'nobunaga', 'razor', 'uvogin'];
  SS.STARTER = 'naruto';
  for (const id in SS.CHARS) { const c = SS.CHARS[id]; if (!c.anime) c.anime = 'naruto'; }
})();
