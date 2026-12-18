/* Anime Survivor — la búsqueda de las siete bolas de dragón (13-12-2026, a petición de Sergio: «Nueva mecánica: las
   siete bolas de dragón»). La partida tiene tres etapas:
     1. Hasta el minuto 30, como siempre.
     2. Al minuto 30 llega Shenron (su cinemática) y empieza la búsqueda: hay que conseguir las siete bolas (de 1 a 7
        estrellas, cada una una sola vez) mientras se sobrevive a Shenron, que te ronda de lejos (Sergio, en la tarjeta:
        «Te ronda y ataca suave»; desde el 13-12-2026 a mediodía, con ataques que pueden matar). Desde el 13-12-2026 por
        la tarde (a petición, «Actualización de la fase 2»), sin enemigos normales: solo Shenron y jefes de verdad, con
        la vida ×10 (×8 desde las 21:35 UTC), más defensa y un daño que crece de forma exponencial (jefes). Desde esa noche (a petición, con un
        vídeo de referencia), muchos a la vez: sale uno cada 6-8 s por fuera de la pantalla y los anteriores se quedan,
        cada uno con sus ataques y su ritmo, hasta un máximo que crece con la búsqueda. Cada bola sale de
        una oportunidad, la primera a los 35 s y cada una de las demás 35 s después de la anterior (desde el 14-12-2026;
        antes, una cada 3 minutos): guardianes dimensionales (el jefe que
        lucha guarda la bola) y cofres o eventos, uno y uno, y «Protege el artilugio» para la última. Qué bola da cada
        oportunidad, al azar. Cada oportunidad dura 45 s, hasta recoger su bola: si se acaba el tiempo, su bola vuelve a
        esconderse y saldrá en otra (hasta esa tarde, se perdía para siempre).
     3. Con las siete, termina la búsqueda: se reúnen y Shenron hace su presentación. Luego (a petición: «volveremos a aparecer en el centro con la
        aparición de Shenlong y esta vez el mapa será más pequeño y circular; ahí tendremos que aguantar todo lo
        posible»), el personaje vuelve al centro de la Arena Final, que se encoge a un círculo, y Shenron llega otra vez
        con su cinemática. Ya no salen enemigos ni jefes: solo él, con todos sus ataques al máximo, y cada poco te
        debilita un poco más (fase3). El reloj no se para.
   La lógica y el dibujo, en js/bolas.js; los resultados y Récords (más bolas primero, luego más tiempo), en js/ui.js y
   js/save.js. Las imágenes de las bolas, el núcleo del artilugio y el altar, de Sergio: assets/pickups/bolas/
   (tools/pack-bolas.py). */
(function () {
  'use strict';
  const SS = window.SS;
  // la imagen de la bola de n estrellas (1 a 7)
  SS.bolaImg = (n) => 'assets/pickups/bolas/bola-' + n + '.png';
  // cuántas bolas hay en una máscara (bit n − 1: la de n estrellas) y la lista de las que hay
  SS.bolasN = (m) => { let c = 0; for (let n = 0; n < 7; n++) if ((m >> n) & 1) c++; return c; };
  SS.bolasDe = (m) => [1, 2, 3, 4, 5, 6, 7].filter((n) => (m >> (n - 1)) & 1);
  // el nombre de la bola de n estrellas (así, entero, para que se traduzca: «Bola de {} estrellas»)
  SS.bolaName = (n) => (n === 1 ? 'Bola de 1 estrella' : 'Bola de ' + n + ' estrellas');
  // Todo lo que se puede retocar de la búsqueda. Tiempos en minutos desde que empieza (al acabar la cinemática de
  // Shenron, en el 30:00), salvo los que dicen s. Números elegidos por Claude salvo los que dicen que son de Sergio
  SS.BUSQUEDA = {
    color: '#ffa21a',     // el naranja de las bolas: avisos, flechas, halos
    // la Arena Final, mientras dura la búsqueda: un cuadrado de 2 × arena px de lado (antes de la búsqueda, el de su
    // bioma, 496: solo para Shenron). Hay sitio para buscar cofres
    arena: 1900,
    // Las oportunidades: la primera, a los `primera` s de empezar la búsqueda, y cada una de las demás, `hueco` s después
    // de que acabe la anterior (al recoger su bola o al perderla), de una en una. (14-12-2026, a petición: «la primera bola
    // del dragón aparece a los 35 segundos, las demás a los 35 segundos también»; leído así: 35 s de espera entre una y
    // la siguiente. Hasta entonces, una cada 3 minutos, «unos 3 min por bola», y 15 s de hueco como mínimo.)
    // Desde el 13-12-2026 por la tarde (a petición, «Actualización de la fase 2»), cada una dura como mucho `tiempo` s
    // (también en la partida de prueba), contando desde que aparece hasta que recoges su bola: si no, desaparece y su
    // bola vuelve a esconderse (sigue pendiente y saldrá en otra oportunidad; ya no se pierde para siempre). A
    // `aviso` s del final, un aviso; desde `urge` s, el HUD en rojo y la bola del suelo parpadeando. Las oportunidades
    // salen hasta tener las siete: guardián y evento, uno y uno (la primera, al azar); los eventos, de la bolsa `otros`
    // (cuando se vacía, se rellena; en orden al azar), y cuando solo queda una bola por conseguir, `ultimo` (Sergio:
    // «esta siempre será la última fase»)
    primera: 35,
    hueco: 35,
    tiempo: 45,
    aviso: 15,
    urge: 10,
    otros: ['cofre', 'altar', 'cofreDim', 'meteoritos'],
    ultimo: 'artilugio',
    // Los jefes de la etapa 2 (13-12-2026 por la tarde, a petición: «el combate debe centrarse exclusivamente en
    // Shenron y en los jefes … no deben aparecer enemigos normales … bastantes enfrentamientos contra jefes … auténticos
    // jefes del juego»; y esa noche, con un vídeo de referencia: «un enfrentamiento de supervivencia con múltiples jefes
    // que van apareciendo progresivamente», «cuando aparece un jefe nuevo, los anteriores deben permanecer»).
    //  - Aparición: el primero a los `primero` s de empezar la búsqueda y luego uno cada `cada` s (al azar entre los
    //    dos; también en la partida de prueba), por fuera de la pantalla (a `fuera` px más allá de su borde), cada uno
    //    por otro lado (lo más lejos posible de por donde salieron los últimos), y van a por ti. Los anteriores se quedan.
    //  - Cuántos a la vez, como mucho: max.base + max.bola por cada bola conseguida + 1 cada max.cadaMin minutos de
    //    búsqueda, hasta max.tope. Con el máximo, no sale ninguno más hasta que caiga uno (y entonces, a los `pausa` s
    //    como pronto).
    //  - Cada uno, uno distinto de los que ya están (si se puede), de los del mapa de siempre (los que tienen hoja). Sus
    //    ataques: los suyos de las grietas (SS.JEFES_GRIETA.jefes) más los que le tocan según sus patrones del mapa
    //    (deSusPatrones: p. ej. quien embestía, `dash`, lanza la línea que cruza), y su ritmo propio: entre un ataque y el
    //    siguiente, ritmo s (uno al azar entre los dos, suyo para siempre) × (1 - ritmoBola por bola conseguida, hasta
    //    ritmoMin), ±15 % cada vez. Cada ataque tiene además su recarga (cd en js/data/jefes-grieta.js). Cada uno va a lo
    //    suyo: no esperan a los demás.
    //  - lejos: la parte de ellos que pelea de lejos (se queda a entre lejosD px de ti); el resto se acerca hasta quedarse
    //    a `cerca` px de tocarte. No se amontonan: se apartan entre ellos (separa: × la suma de sus radios), y el que
    //    tapa al personaje se ve medio transparente. tam: su tamaño (× el de los jefes del mapa).
    //  Y, como los de antes:
    //  - vida: × su vida normal en ese minuto (Sergio: «multiplicar por 10 la vida que tendría normalmente cada jefe»;
    //    desde las 21:35 UTC del 13-12-2026, «bájales un poco la vida»: ×8);
    //  - defensa: la parte del daño que le hacen que para (de 0 a 1; antes, los jefes no tenían ninguna): base al
    //    empezar la búsqueda, + min por cada minuto de búsqueda y + bola por cada bola conseguida, hasta max;
    //  - dano: × el daño normal de un jefe en el minuto en que empezó la búsqueda (desde ahí ya no crece con la curva de
    //    siempre, sino así): base × min^minutos de búsqueda × bola^bolas conseguidas, hasta max. Crece de forma
    //    exponencial, y cada jefe pega distinto según cuándo sale (y sigue creciendo mientras dura). (Desde las 21:35 UTC
    //    del 13-12-2026, «aumenta el daño de los enemigos»: base 1,6 en vez de 1,25 y tope 10 en vez de 8, un 28 % más)
    //  Su defensa y su daño se rehacen cada `rehacer` s. Todo esto, solo en la búsqueda: sus fichas no cambian
    //  (17-12-2026, Sergio: «bajarle el daño un poco a los bosses de la fase 2, reducir un poco la cadencia de los
    //  ataques»: dano base 1,3 y tope 8, un 19-20 % menos (antes 1,6 y 10), y entre un ataque y el siguiente, ritmo de 1,6
    //  a 2,5 s (antes de 1,1 a 1,8): con lo que dura cada ataque, cada jefe ataca un 15 % menos a menudo)
    jefes: {
      primero: 3, cada: [6, 8], fuera: 40, pausa: 2,
      max: { base: 4, bola: 1, cadaMin: 3, tope: 10 },
      ritmo: [1.6, 2.5], ritmoBola: 0.05, ritmoMin: 0.65,
      lejos: 0.45, lejosD: [120, 190], cerca: 40, separa: 2, tam: 0.8,
      deSusPatrones: { fan: 'abanico', beam: 'abanico', dash: 'linea', slam: 'zona', meteor: 'descargas', snakes: 'estela', teleport: 'estela', spiral: 'proyectil', ring: 'anillos', push: 'onda' },
      vida: 8, rehacer: 1,
      defensa: { base: 0.35, min: 0.01, bola: 0.02, max: 0.6 },
      dano: { base: 1.3, min: 1.06, bola: 1.08, max: 8 },
      // La vida y el daño «normales» de un jefe en un minuto, sobre los que van vida y dano: los de los jefes y los
      // enemigos de la partida hasta el 15-12-2026 (vida: BOSS_CURVE; daño: base, BOSS_DMG, × 1 + dano[0] × minuto +
      // dano[1] × minuto², la de FOE.dmgCurve). Ese día se equilibró la partida (más suave con el minuto: ver js/game.js)
      // y aquí se guardan las de antes, para que la búsqueda siga igual que se dejó a petición
      escala: { vida: [0.06, 0.01], base: 0.8, dano: [0.12, 0.025] },
    },
    // Guardián dimensional: uno de los jefes que están luchando (el más cercano; o el siguiente, si no hay ninguno)
    // guarda la bola, con su aura
    // morada. Para que la suelte, hay que derrotarlo antes de que se acabe el tiempo de la oportunidad (Sergio, en la
    // tarjeta del 13-12-2026: «Derrotarlo en 45 s», aunque con tanta vida casi nunca dé tiempo); si no, la bola vuelve a
    // esconderse y él sigue luchando como los demás
    // vida: la parte de su vida que le queda al hacerse guardián (18-12-2026, Sergio: «en la fase 2 los guardianes
    // dimensionales deben tener un poco menos de vida para que sea más fácil matarlos en el tiempo que está
    // establecido»): ×0,7, un 30 % menos (su vida máxima y la que le quede; elección de Claude). Si se escapa, sigue
    // luchando así
    guardian: { color: '#b46aff', vida: 0.7 },
    // Cofre del dragón (exploración): aparece lejos (dist px), en una dirección al azar dentro de la arena. El HUD dice
    // hacia dónde queda (norte, noreste…, siempre al día) y su señal (débil, media o fuerte a menos de senal[1] y
    // senal[0] px); a menos de `ver` px sale su flecha en el borde de la pantalla, y de lejos se ve su columna de luz.
    // Se abre quedándose a su lado `abrir` s
    cofre: { dist: [600, 900], ver: 1000, abrir: 1, reach: 34, senal: [320, 700] },
    // Los eventos:
    eventos: {
      // Cofre dimensional: un cofre sellado a dist px. Al llegar a `cerca` px, el jefe que está luchando viene a
      // guardarlo (si no hay ninguno, sale uno ya, a su lado). El sello se rompe quedándose a su lado (a menos de reach
      // px) `sello` s (si te alejas, se va descargando, el doble de deprisa); entonces se abre y suelta la bola
      cofreDim: { name: 'Cofre dimensional', dist: [360, 520], cerca: 260, sello: 5, reach: 46 },
      // Lluvia de meteoritos: caen n meteoritos, uno cada `cada` s, a entre dist px de ti (cada uno avisa en el suelo
      // warn s antes: r px; si te pilla, dmg × tu vida máxima). Cada uno deja un cráter; uno de ellos (no de los dos
      // primeros) guarda la bola: al pisarlo (reach px), sale. Los demás, al pisarlos, sueltan algo de experiencia. Cerca
      // del bueno (brillo, a menos de `brillo` px) se ven chispas doradas
      meteoritos: { name: 'Lluvia de meteoritos', n: 9, cada: 1.4, dist: [140, 480], r: 30, warn: 1.4, dmg: 0.12, reach: 24, brillo: 150, xp: 12 },
      // Protege el artilugio (antes, la grieta dimensional; a petición: «en el momento en el que aparece el artilugio
      // que hay que proteger, los enemigos van directamente a por él, pero solo pueden pegarle con ataques físicos … y no
      // sale ninguna grieta»; desde el 13-12-2026 por la tarde, sin enemigos normales: va a por él el jefe que está
      // luchando, o el siguiente; con varios a la vez, los `jefes` más cercanos a él). El artilugio (el núcleo, imagen de Sergio: assets/pickups/bolas/nucleo.png, a `escala`
      // px del juego por px de la imagen; r: su radio) aparece a dist px. El jefe va a por él y no a por ti, solo a golpes
      // (sin sus ataques a distancia): cada `cadaGolpe` s que lo tiene al lado, le quita `golpe` de su vida (vida). Para
      // apartarlo, pégale: cada vez que le quitas `empuje` de su vida (de la que tiene entera), sale despedido `retro` px
      // hacia atrás y se queda aturdido `aturde` s. Si aguanta hold s, suelta la bola; si se rompe, la bola vuelve a
      // esconderse
      artilugio: { name: 'Protege el artilugio', jefes: 1, dist: [220, 320], hold: 30, vida: 100, golpe: 9, cadaGolpe: 1.2, empuje: 0.025, retro: 110, aturde: 0.7, escala: 0.5, r: 22 },
      // Altar de invocación: aparece a dist px. Subido a él (dentro de su plataforma) se carga: hold s en total (Sergio:
      // «el jugador deberá permanecer en la zona durante 30 segundos»; desde las 21:35 UTC del 13-12-2026, «baja el tiempo
      // del altar a 15 segundos»; desde el 14-12-2026, «el tiempo de estar en el altar 10 segundos»); fuera, se descarga
      // `baja` veces más despacio.
      // Mientras, el jefe que está luchando te sigue atacando. Con la imagen de Sergio (assets/pickups/bolas/altar.png;
      // «intenta que sea un objeto físico, es decir que puedas subir y bajar por sus cuatro lados; también dale animación
      // a los cuatro fuegos que tiene alrededor»). img: su dibujo, medido en px de la imagen original
      // (assets/pickups/src/bolas/altar.png): origen y paso, lo que imprime tools/pack-bolas.py; k: px del juego por px
      // de la original; centro: el punto del altar que va en su sitio (el remolino de la plataforma). zona: los radios
      // de la plataforma (elipse). solidos: los pies de las columnas y los braseros [x, y, r], por los que no se pasa.
      // partes: lo alto (columnas y braseros), que tapa lo que pasa por detrás: y, su base; cajas, lo que ocupa; fuego,
      // dónde arde su fuego [x, y, tamaño]. Todo lo demás es suelo: se sube por cualquier lado
      altar: {
        name: 'Altar de invocación', dist: [280, 420], hold: 10, baja: 0.5,
        img: { origen: [219, 43], paso: 4.8, k: 0.18, centro: [770, 462] },
        zona: [225, 145],
        solidos: [[552, 330, 72], [988, 330, 72], [393, 505, 58], [1142, 505, 58], [436, 838, 72], [1098, 838, 72]],
        partes: [
          { y: 372, cajas: [[462, 44, 620, 165], [478, 160, 618, 300], [462, 250, 642, 372]] },
          { y: 372, cajas: [[918, 44, 1072, 165], [920, 160, 1060, 300], [900, 240, 1075, 372]] },
          { y: 542, cajas: [[316, 300, 468, 372], [336, 368, 450, 475], [322, 470, 468, 542]], fuego: [391, 342, 1] },
          { y: 542, cajas: [[1072, 296, 1214, 372], [1084, 368, 1200, 480], [1070, 474, 1214, 542]], fuego: [1143, 336, 1] },
          { y: 880, cajas: [[348, 596, 528, 690], [366, 686, 514, 805], [342, 798, 528, 880]], fuego: [439, 632, 1.1] },
          { y: 882, cajas: [[1006, 590, 1194, 690], [1014, 686, 1190, 805], [998, 798, 1196, 882]], fuego: [1098, 626, 1.1] },
        ],
      },
    },
    // Shenron durante la búsqueda: se queda a dist px rodeándote (más cerca por arriba y por abajo: distY, como en su
    // batalla), a spd × tu velocidad; si te acercas, se aparta. Ataca cada pace s (±15 %) con `pats` (de los de su
    // batalla final y los cinco de js/shenron.js), al nivel f que sube de 0 a fMax en fDur minutos (ver FINAL_FIGHT en
    // js/game.js); el aliento, solo desde el minuto `aliento` de la búsqueda. Solo ataca de lejos: tocarle no hace nada.
    // Su daño, dmg × tu vida máxima (de dmg[0] a dmg[1] en fDur minutos; × lo de cada ataque), y de tu armadura solo
    // cuenta `armadura` contra él (a petición, 13-12-2026 a mediodía: «haz que Shenlong haga más daño en esta segunda
    // fase; solo puede atacar de lejos, pero que sus ataques te puedan matar»; antes, el de su batalla, 0,06-0,11)
    // (Desde el 13-12-2026 por la tarde, mientras hay un jefe luchando, ataca conJefe veces más despacio: los dos a la
    // vez, sin que se le quite ningún ataque)
    ronda: { dist: 240, spd: 1.05, pace: 3.2, conJefe: 1.35, fMax: 0.45, fDur: 20, dmg: [0.16, 0.26], pats: ['orbes', 'lluvia', 'onda', 'rayo', 'esferas', 'relampago', 'torbellino', 'aliento'], aliento: 8 },
    armadura: 0.35,
    // Etapa 3 (a petición, 13-12-2026 a mediodía: «en la fase tres ya no aparecerán enemigos normales, solo estará
    // Shenlong, pero atacándote al máximo de sus capacidades con todo lo que tiene; conforme pase el tiempo te irá
    // aplicando nerfeos»): la Arena Final se encoge a un círculo de `radio` px alrededor de su centro, al que vuelve el
    // personaje. Shenron, con todos sus ataques y su fuerza al máximo (f), te persigue a spd × tu velocidad (sin
    // debilitar; de spd[0] a spd[1] en ramp s), ataca cada pace s (de pace[0] a pace[1] en ramp s) y su daño es dmg ×
    // tu vida máxima (de dmg[0] a dmg[1] en ramp s). Su contacto y su mordisco, mortales. Cada `cada` s te debilita (en
    // este orden, y vuelta a empezar): lento (−lento de velocidad cada vez, hasta minVel), fragil (+fragil de daño
    // recibido), debil (−debil de daño, hasta minDano) y herida (−herida de curación y regeneración, hasta 0)
    fase3: {
      radio: 380, f: 1, spd: [0.85, 1.15], pace: [1.3, 0.8], dmg: [0.14, 0.22], ramp: 300,
      debil: { cada: 30, orden: ['lento', 'fragil', 'debil', 'herida'], lento: 0.07, minVel: 0.5, fragil: 0.15, debil: 0.1, minDano: 0.3, herida: 0.2 },
      // El Juicio Final (18-12-2026, Sergio, con la pelea de otro juego como referencia: «todo esto aplícalo para la
      // pelea de la fase 3, tómalo como referencia que en mi juego sigue siendo Shenlong con sus ataques»; lo hace
      // js/juicio.js; sus ataques nuevos, en js/shenron.js). Los minutos y los segundos, desde que empieza su lucha:
      //  - vel: lo deprisa que te persigue, [minuto, × tu velocidad sin debilitar], en línea recta entre uno y otro
      //    (iguala tu velocidad al minuto 1, te supera al 3 y va al 140 % al 10). Sustituye a spd;
      //  - toque: tocarle o su mordisco te quitan ese tanto de tu vida máxima (y te apartan empuje px); desde el minuto
      //    ko, te dejan KO. Tras el toque, se queda quieto quieto s;
      //  - toma: la parte de tu daño que le llega, ini × baja ^ minutos (nunca menos de min). Golpearle no cura;
      //  - tipo: lleva un tipo al azar (la tabla de tipos, para tu daño); su daño es puro (sin tipos ni defensas);
      //  - huida: si te alejas más de lejos px, aparece delante de ti (delante px por donde vas), con su sello dorado en
      //    el suelo (sello s; tocar su sello al llegar es como tocarle, r px); y también cada cada s. Si te alcanza así,
      //    por alejarte, veces veces en ventana s, te sella la huida (sin dash el resto de la lucha; sin dash, Lentitud);
      //  - rompe: a esos minutos te rompe una de tus reliquias (al azar);
      //  - legendario: llegar a esos minutos en el Juicio Final es legendario (el Ranking lo marca).
      juicio: {
        vel: [[0, 0.85], [1, 1], [3, 1.12], [10, 1.4]],
        toque: 0.45, ko: 10, empuje: 70, quieto: 0.7,
        toma: { ini: 0.5, baja: 0.85, min: 0.05 },
        huida: { lejos: 300, cada: 20, sello: 0.9, r: 40, delante: 120, veces: 3, ventana: 45 },
        rompe: [2, 4, 6, 8],
        legendario: 10,
        // Escamas Doradas: desde el minuto min de cada carril, escamas doradas que giran para siempre por un carril
        // redondo (a r × el radio de la arena), en grupos (grupos de por, sep rad entre una y otra) a v rad/s (la
        // segunda, al revés y más dentro). Cada una, de radio er; si te da, golpe × tu vida máxima y te saca del carril
        escamas: { golpe: 0.35, er: 11, empuje: 36, entra: 1.5, carriles: [{ min: 5, r: 0.82, grupos: 5, por: 3, sep: 0.085, v: 0.5 }, { min: 7, r: 0.5, grupos: 3, por: 3, sep: 0.13, v: -0.6 }] },
      },
    },
    // La reunión de las siete (al conseguir la séptima): la partida se para; las bolas salen del personaje, giran a su
    // alrededor y se juntan en un destello mientras Shenron ruge. dur s; r: el radio del corro (px); despeja: los
    // enemigos a menos de esos px salen despedidos hasta ahí; shenron: a cuántos px por encima del personaje se pone;
    // cam: cuántos px por encima del personaje queda el centro de la cámara
    reunion: { dur: 5.2, r: 46, despeja: 300, shenron: 95, cam: 70 },
    // El Deseo de Shenlong (18-12-2026, a petición; js/bolas.js → bqDeseo): tras la reunión, «Deseo de Shenlong» en
    // grande (fase, name, color: como los de las etapas, abajo) y, espera s después, la ventana para elegir el deseo.
    // ops: los deseos, en su orden (reliquia: un hueco de reliquia más y la que quieras; llaves y sk: el doble de las
    // llaves o de los ShuriKoins ganados en la partida, al acabar), con su nombre, su icono y lo que hacen (txt). x: por
    // cuánto se multiplican las llaves o los ShuriKoins
    deseo: {
      espera: 2.2, fase: 'Has reunido las siete bolas de dragón', name: 'Deseo de Shenlong', color: '#ffd84a', x: 2,
      ops: [
        { id: 'reliquia', name: 'Una reliquia más', ic: 'i_objeto', txt: 'Un hueco de reliquia más en esta partida: elige la que quieras de todas, menos las que ya llevas.' },
        { id: 'llaves', name: 'Llaves ×2', ic: 'k_legendaria', txt: 'Al acabar la partida, el doble de todas las llaves que hayas conseguido en ella.' },
        { id: 'sk', name: 'ShuriKoins ×2', ic: 'ryo', txt: 'Al acabar la partida, el doble de todos los ShuriKoins que hayas conseguido en ella.' },
      ],
    },
    // El nombre de cada etapa, que sale en grande al empezar (17-12-2026, Sergio: «de la fase 1 a la 2 se llamará Fase 2:
    // Búsqueda de las bolas de dragón y de la fase 2 a la 3 se llamará Los deseos de Shenlong»; la 3, desde el 18-12-2026,
    // «¡Juicio Final!»: «cámbiale el nombre a la fase 3 por ¡Juicio Final!»), con un destello blanco:
    // cambioFase en js/game.js y UI.fasePop en js/ui.js. fase: la línea pequeña de encima; name: el nombre; color: el de
    // sus rayas y su brillo (la 2, el naranja de las bolas; la 3, el verde de Shenlong)
    etapas: {
      2: { fase: 'Fase 2', name: 'Búsqueda de las bolas de dragón', color: '#ffa21a' },
      3: { fase: 'Fase 3', name: '¡Juicio Final!', color: '#22d06a' },
    },
    // Partida de prueba de la búsqueda (?bolas o #bolas en la dirección): empieza en el 30:00 con la cinemática de
    // Shenron; los tiempos entre oportunidades y entre jefes, × k (más seguidos; lo que dura cada oportunidad, no), y los
    // jefes, con la vida y el daño del minuto min (no del 30). Se guarda como cualquier partida.
    // build (13-12-2026, a petición: «solo para la prueba dame una build completa de 3 ataques y la pasiva de
    // velocidad»): empieza con su Nexo entero, `ataques` técnicas de ataque de su personaje y la técnica pasiva `pasiva`
    // (Impulso, la de velocidad de movimiento), todas al nivel máximo, y el Impulso con todas sus cargas (js/bolas.js →
    // bqPruebaBuild). Solo en la partida de prueba: la normal empieza como siempre
    prueba: { k: 0.3, min: 3, build: { ataques: 3, pasiva: 'impulso' } },
  };
  // Partida de prueba de Shenlong (?shenlong o #shenlong; 16-12-2026, Sergio: «dame una prueba en la que Shenlong me pueda
  // atacar con todos sus ataques como si estuviéramos en la tercera fase»): la de la búsqueda (con su build), pero sin
  // la búsqueda: al llegar, directamente su etapa 3 (la arena redonda, con su cinemática; js/game.js → summonFinal), con
  // sus debilitamientos a su ritmo de siempre (sin el × k) y sus ataques en orden al azar sin repetir hasta que salen
  // todos (updateFinal), para verlos todos enseguida
  // Partida de prueba de las siete (?siete o #siete; 18-12-2026, Sergio: «dame una prueba de justo cuando consigues las
  // siete bolas del dragón»): la de la búsqueda (con su build), pero al minuto 30, sin la cinemática de Shenlong, ya con
  // seis bolas y la séptima cayendo enseguida cerca del personaje (js/bolas.js → bqPruebaSiete): al recogerla, la reunión,
  // el Deseo de Shenlong y la etapa 3, como en una partida de verdad. Las bolas regaladas no cuentan para el Ranking
  const dir = (() => { try { return (location.search || '') + (location.hash || ''); } catch (e) { return ''; } })();
  SS.PRUEBA_SHENLONG = /[?#&]shenlong\b/i.test(dir);
  SS.PRUEBA_SIETE = !SS.PRUEBA_SHENLONG && /[?#&]siete\b/i.test(dir);
  SS.PRUEBA_BOLAS = SS.PRUEBA_SHENLONG || SS.PRUEBA_SIETE || /[?#&]bolas\b/i.test(dir);
  // (y ?shenlong&juicio=5: su Juicio Final empieza ya en el minuto 5, para ver lo que llega tarde, como las Escamas
  // Doradas; 18-12-2026)
  { const m = SS.PRUEBA_SHENLONG && /[?#&]juicio=(\d+(?:\.\d+)?)/i.exec(dir); SS.PRUEBA_JUICIO = m ? Math.min(30, +m[1]) : 0; }
})();
