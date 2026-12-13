/* Anime Survivor — la búsqueda de las siete bolas de dragón (13-12-2026, a petición de Sergio: «Nueva mecánica: las
   siete bolas de dragón»). La partida tiene tres etapas:
     1. Hasta el minuto 30, como siempre.
     2. Al minuto 30 llega Shenron (su cinemática) y empieza la búsqueda: hay que conseguir las siete bolas (de 1 a 7
        estrellas, cada una una sola vez) mientras se sobrevive a Shenron, que te ronda de lejos (Sergio, en la tarjeta:
        «Te ronda y ataca suave»; desde el 13-12-2026 a mediodía, con ataques que pueden matar). Cada bola sale de una
        oportunidad, una cada 3 minutos (a petición: «deja que haya más espacio entre la aparición de las bolas, unos 3
        min por bola»): los tres guardianes dimensionales (jefes), tres cofres o eventos y, siempre la última, «Protege el
        artilugio». Qué bola da cada oportunidad, al azar. Si una oportunidad se falla, su bola se pierde para siempre
        (Sergio: «no se podrán volver a conseguir las bolas que ya se hayan intentado conseguir, así que se quedará un
        hueco y la partida continuará»).
     3. Cuando ya no queda ninguna bola por intentar (las siete conseguidas, o con huecos), termina la búsqueda: con las
        siete, se reúnen y Shenron hace su presentación. Luego (a petición: «volveremos a aparecer en el centro con la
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
    // Las siete oportunidades, una cada `cada` minutos (Sergio: «unos 3 min por bola»; la primera, a los `cada` de
    // empezar). Si la anterior aún dura (o su guardián sigue vivo), la siguiente espera a que acabe, más `hueco` s. El
    // orden: los tres guardianes, nunca dos seguidos, entre las tres de `otros` (en orden al azar; una lista dentro,
    // una de ellas al azar) y, siempre la última, `ultimo` (Sergio: «esta siempre será la última fase»)
    cada: 3,
    hueco: 15,
    otros: ['cofre', 'altar', ['cofreDim', 'meteoritos']],
    ultimo: 'artilugio',
    // los tres guardianes dimensionales: hp × la vida de un jefe del mapa en ese minuto (Sergio: «está bien que tengan
    // tanta vida, pero que salga cómo les va bajando»: su barra arriba y su % en el HUD); limite: s que tienes para
    // derrotarlo (después se vuelve a su dimensión y su bola se pierde); aviso: s antes de irse en que lo avisa
    guardian: { hp: 3, limite: 150, aviso: 30, color: '#b46aff' },
    // Cofre del dragón (exploración): aparece lejos (dist px), en una dirección al azar dentro de la arena. El HUD dice
    // hacia dónde queda (norte, noreste…, siempre al día) y su señal (débil, media o fuerte a menos de senal[1] y
    // senal[0] px); a menos de `ver` px sale su flecha en el borde de la pantalla, y de lejos se ve su columna de luz.
    // Se abre quedándose a su lado `abrir` s. Dura `dur` s: si no se abre, se esfuma y su bola se pierde. (Más fácil
    // desde el 13-12-2026 a mediodía, a petición: «haz que sea un poco más fácil encontrar el cofre del dragón»; antes,
    // dist 1050-1500, ver 620 y la dirección solo al salir)
    cofre: { dist: [650, 1000], ver: 1000, abrir: 1, dur: 150, reach: 34, senal: [320, 700] },
    // Los eventos:
    eventos: {
      // Cofre dimensional: un cofre sellado a dist px; al llegar a `cerca` px salen sus guardas (n[0] + n[1] × minuto
      // enemigos de los que hay, con hp × su vida, en corro alrededor). Mientras quede alguno, el sello no se rompe; sin
      // ellos, se abre quedándose a su lado `abrir` s. Dura `dur` s
      cofreDim: { name: 'Cofre dimensional', dist: [420, 620], cerca: 300, n: [8, 0.1], hp: 2.5, abrir: 1.2, dur: 150, reach: 40 },
      // Lluvia de meteoritos: caen n meteoritos, uno cada `cada` s, a entre dist px de ti (cada uno avisa en el suelo
      // warn s antes: r px; si te pilla, dmg × tu vida máxima). Cada uno deja un cráter; uno de ellos (no de los dos
      // primeros) guarda la bola: al pisarlo (reach px), sale. Los demás, al pisarlos, sueltan algo de experiencia. Cerca
      // del bueno (brillo, a menos de `brillo` px) se ven chispas doradas. Dura `dur` s desde el primero
      meteoritos: { name: 'Lluvia de meteoritos', n: 9, cada: 1.4, dist: [140, 480], r: 30, warn: 1.4, dmg: 0.12, reach: 24, brillo: 150, dur: 100, xp: 12 },
      // Protege el artilugio (antes, la grieta dimensional; desde el 13-12-2026 a mediodía, a petición: «en el momento
      // en el que aparece el artilugio que hay que proteger, los enemigos van directamente a por él, pero solo pueden
      // pegarle con ataques físicos … y no sale ninguna grieta; ponle de nombre a la fase "Protege el artilugio"»). El
      // artilugio (el núcleo, imagen de Sergio: assets/pickups/bolas/nucleo.png, a `escala` px del juego por px de la
      // imagen; r: su radio, hasta donde llegan los que lo atacan) aparece a dist px y la defensa empieza ya: a los
      // `espera` s y luego cada `cada` s llegan de fuera (a lejos px de él, por un lado) n[0] + n[1] × minuto enemigos,
      // con hp × su vida, que van a por él y no a por ti, solo a golpes (sin técnicas a distancia, rayos ni saltos);
      // cada golpe le quita `golpe` de su vida (vida). Si aguanta hold s, suelta la bola; si se rompe, se pierde
      artilugio: { name: 'Protege el artilugio', dist: [240, 360], espera: 4, hold: 40, vida: 100, golpe: 4, cada: 4.5, n: [3, 0.08], lejos: [250, 320], hp: 1.5, escala: 0.5, r: 22 },
      // Altar de invocación: aparece a dist px. Subido a él (dentro de su plataforma) se carga (hold s en total; fuera,
      // se descarga `baja` veces más despacio). Mientras estás arriba, cada `cada` s salen enemigos a su alrededor (n[0]
      // + n[1] × minuto). Dura `dur` s. Desde el 13-12-2026 a mediodía, con la imagen de Sergio (assets/pickups/bolas/
      // altar.png; «intenta que sea un objeto físico, es decir que puedas subir y bajar por sus cuatro lados; también
      // dale animación a los cuatro fuegos que tiene alrededor»). img: su dibujo, medido en px de la imagen original
      // (assets/pickups/src/bolas/altar.png): origen y paso, lo que imprime tools/pack-bolas.py; k: px del juego por px
      // de la original; centro: el punto del altar que va en su sitio (el remolino de la plataforma). zona: los radios
      // de la plataforma (elipse). solidos: los pies de las columnas y los braseros [x, y, r], por los que no se pasa.
      // partes: lo alto (columnas y braseros), que tapa lo que pasa por detrás: y, su base; cajas, lo que ocupa; fuego,
      // dónde arde su fuego [x, y, tamaño]. Todo lo demás es suelo: se sube por cualquier lado
      altar: {
        name: 'Altar de invocación', dist: [380, 560], hold: 25, baja: 0.5, cada: 3, n: [3, 0.05], dur: 150,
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
    ronda: { dist: 240, spd: 1.05, pace: 3.2, fMax: 0.45, fDur: 20, dmg: [0.16, 0.26], pats: ['orbes', 'lluvia', 'onda', 'rayo', 'esferas', 'relampago', 'torbellino', 'aliento'], aliento: 8 },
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
    },
    // La reunión de las siete (al conseguir la séptima): la partida se para; las bolas salen del personaje, giran a su
    // alrededor y se juntan en un destello mientras Shenron ruge. dur s; r: el radio del corro (px); despeja: los
    // enemigos a menos de esos px salen despedidos hasta ahí; shenron: a cuántos px por encima del personaje se pone;
    // cam: cuántos px por encima del personaje queda el centro de la cámara
    reunion: { dur: 5.2, r: 46, despeja: 300, shenron: 95, cam: 70 },
    // Partida de prueba de la búsqueda (?bolas o #bolas en la dirección): empieza en el 30:00 con la cinemática de
    // Shenron; los tiempos de la búsqueda, × k (más seguidos), y los enemigos y los guardianes, con la fuerza del minuto
    // min (no del 30). Se guarda como cualquier partida
    prueba: { k: 0.3, min: 3 },
  };
  SS.PRUEBA_BOLAS = (() => { try { return /[?#&]bolas\b/i.test((location.search || '') + (location.hash || '')); } catch (e) { return false; } })();
})();
