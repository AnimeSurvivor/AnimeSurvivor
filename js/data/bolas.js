/* Anime Survivor — la búsqueda de las siete bolas de dragón (13-12-2026, a petición de Sergio: «Nueva mecánica: las
   siete bolas de dragón»). La partida tiene tres etapas:
     1. Hasta el minuto 30, como siempre.
     2. Al minuto 30 llega Shenron (su cinemática) y empieza la búsqueda: hay que conseguir las siete bolas (de 1 a 7
        estrellas, cada una una sola vez) mientras se sobrevive a Shenron, que te ronda de lejos con ataques suaves
        (Sergio, en la tarjeta: «Te ronda y ataca suave»). Cada bola sale de una oportunidad: los tres guardianes
        dimensionales (jefes) y cuatro más que abre el tiempo (cofres del dragón por el mapa y eventos). Qué bola da cada
        oportunidad, al azar. Si una oportunidad se falla, su bola se pierde para siempre (Sergio: «no se podrán volver
        a conseguir las bolas que ya se hayan intentado conseguir, así que se quedará un hueco y la partida continuará»).
     3. Cuando ya no queda ninguna bola por intentar (las siete conseguidas, o con huecos), termina la búsqueda: con las
        siete, se reúnen y Shenron hace su presentación. Empieza la supervivencia infinita: Shenron vuelve a perseguirte
        como en su batalla final, cada vez más fuerte, y siguen las oleadas y los jefes. El reloj no se para.
   La lógica y el dibujo, en js/bolas.js; los resultados y Récords (más bolas primero, luego más tiempo), en js/ui.js y
   js/save.js. Las imágenes de las bolas, de Sergio: assets/pickups/bolas/ (tools/pack-bolas.py). */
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
  // Shenron, en el 30:00), salvo los que dicen s. Números elegidos por Claude salvo los minutos de los guardianes y las
  // ventanas, que son los de Sergio (35, 40 y 45; 32-34, 37-39, 42-44 y desde el 45)
  SS.BUSQUEDA = {
    color: '#ffa21a',     // el naranja de las bolas: avisos, flechas, halos
    // la Arena Final, mientras dura la búsqueda y después: un cuadrado de 2 × arena px de lado (antes de la búsqueda, el
    // de su bioma, 496: solo para Shenron). Hay sitio para buscar cofres
    arena: 1900,
    // los tres guardianes dimensionales: cuándo salen (si ya hay otro jefe, en cuanto se va); hp: × la vida de un jefe
    // del mapa en ese minuto; limite: s que tienes para derrotarlo (después se vuelve a su dimensión y su bola se pierde);
    // aviso: s antes de irse en que lo avisa. (hp 3: con 1,5, en la simulación de un personaje entrenado,
    // equilibrio/sim.js con un bot que va a por las bolas, caían en 2-5 s; los de las grietas llevan 2,1 y los del mapa, 0,8)
    jefes: [5, 10, 15],
    guardian: { hp: 3, limite: 180, aviso: 30, color: '#b46aff' },
    // las otras cuatro oportunidades: cada una, en un momento al azar de su ventana; qué es cada una, al azar en cada
    // partida entre: 'hito' (el tiempo abre un evento), 'cofre' (un cofre del dragón escondido por el mapa), 'evento'
    // y 'extra' (cofre o evento, mitad y mitad). Nunca dos a la vez: si toca otra mientras dura una, espera a que acabe
    // (más `hueco` s)
    ventanas: [[2, 4], [7, 9], [12, 14], [16, 18]],
    hueco: 8,
    // Cofre del dragón (exploración): aparece lejos (dist px), en una dirección al azar dentro de la arena, sin flecha:
    // solo se dice hacia dónde queda (norte, noreste…). A menos de `ver` px sale su flecha en el borde de la pantalla; en
    // el HUD, una señal que crece al acercarse (fría, templada, caliente). Se abre quedándose a su lado `abrir` s. Dura
    // `dur` s: si no se abre, se esfuma y su bola se pierde
    cofre: { dist: [1050, 1500], ver: 620, abrir: 1, dur: 180, reach: 34 },
    // Los cuatro eventos (cada uno sale como mucho una vez por partida, en orden al azar):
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
      // Grieta dimensional: se abre a dist px (el portal de las grietas) y, delante, el núcleo que la contiene (desde la
      // noche del 13-12-2026, a petición: «en vez de que salgan enemigos de la grieta pon un objeto que haya que
      // proteger»; su imagen, de Sergio: assets/pickups/bolas/nucleo.png, a `escala` px del juego por px de la imagen;
      // r: su radio, hasta donde llegan los que lo atacan). Al acercarte (cerca px) empieza la defensa: cada `cada` s
      // llegan de fuera (a lejos px del núcleo, por un lado) n[0] + n[1] × minuto enemigos, con hp × su vida, que van a
      // por el núcleo y no a por ti; cada golpe le quita `golpe` de su vida (vida). Si aguanta hold s, la grieta se cierra
      // y el núcleo suelta la bola; si se rompe, la bola se pierde. Dura `dur` s (si empiezas la defensa tarde, lo que
      // haga falta para acabarla)
      grieta: { name: 'Grieta dimensional', dist: [300, 460], cerca: 200, hold: 35, vida: 100, golpe: 4, cada: 4.5, n: [3, 0.08], lejos: [250, 320], hp: 1.5, escala: 0.5, r: 22, dur: 120 },
      // Altar de invocación: aparece a dist px; dentro de su círculo (r px) se carga (hold s en total; fuera, se
      // descarga `baja` veces más despacio). Mientras te quedas, cada `cada` s salen enemigos a su alrededor (n[0] +
      // n[1] × minuto). Dura `dur` s
      altar: { name: 'Altar de invocación', dist: [380, 560], r: 46, hold: 25, baja: 0.5, cada: 3, n: [3, 0.05], dur: 150 },
    },
    // Shenron durante la búsqueda («Te ronda y ataca suave»): se queda a dist px rodeándote (más cerca por arriba y por
    // abajo: distY, como en su batalla), a spd × tu velocidad; si te acercas, se aparta. Ataca cada pace s (±15 %) con
    // `pats` (de los de su batalla final, y desde la noche del 13-12-2026 los cinco nuevos de js/shenron.js), al nivel f
    // que sube de 0 a fMax en fDur minutos (ver FINAL_FIGHT en js/game.js); el aliento, solo desde el minuto `aliento` de
    // la búsqueda. Tocarle quita toque × tu vida máxima (no es mortal, como en la etapa 3)
    ronda: { dist: 240, spd: 1.05, pace: 3.4, fMax: 0.35, fDur: 20, toque: 0.25, pats: ['orbes', 'lluvia', 'onda', 'rayo', 'esferas', 'relampago', 'torbellino', 'aliento'], aliento: 8 },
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
