/* Anime Survivor — combate de los jefes de las grietas dimensionales (13-12-2026, a petición de Sergio: «sistema de
   combate especial para los jefes de las grietas», distinto del de Shenron, el jefe final, que no cambia). Aquí, todos
   sus números y lo que usa cada jefe; cómo funciona, en js/jefes-grieta.js. Solo en las grietas: los jefes que salen en
   el mapa siguen con sus patrones de siempre (pats de SS.BOSSES, bossPattern en js/game.js).

   Unidades: tiempos en segundos, distancias y tamaños en px del juego, velocidades en px/s, ángulos en radianes. El
   daño (dmg) es un multiplicador del daño del jefe (el de su ficha × la escala del minuto: ver spawnBoss en js/game.js),
   y pasa por la tabla de tipos como sus golpes de siempre (su tipo principal contra el del personaje).
   De cada ataque: aviso (lo que se ve la marca antes del daño), dura (lo que dura el daño, si dura), alcance, dmg y cd
   (su recarga: lo que tarda en poder volver a usarlo). Cada jefe puede cambiar cualquiera de ellos para él (ajustes).

   Los colores no van aquí: todos los ataques de un jefe salen del color de su tipo principal (SS.tipoPaleta, en
   js/data/tipos.js), sin tocar cada ataque. */
(function () {
  'use strict';
  const SS = window.SS;

  SS.JEFES_GRIETA = {
    // ---------- Fases ----------
    // la vida en tres tramos iguales: al vaciar uno, la transición (y la fase siguiente); al vaciar el último, cae
    fases: 3,
    // la transición: ida (lo que tarda en aparecer en el centro de la arena tras desvanecerse), carga (los 2 s
    // invulnerable preparando el ataque especial, que se ve) y pausa (tras el ataque, antes de volver a pelear)
    trans: { ida: 0.4, carga: 2, pausa: 0.6 },
    // en cada fase (1.ª, 2.ª, 3.ª): ritmo, los segundos entre un ataque y el siguiente; vel, su velocidad al andar (× la
    // de su ficha); extra, cuántos más lanza de lo que lleva n (proyectiles, impactos, descargas, anillos; los pinchos,
    // el doble); usa, cuántos ataques de su lista (en orden: los primeros desde el principio, el resto se suman)
    ritmo: [2.1, 1.75, 1.45],
    vel: [1, 1.12, 1.25],
    extra: [0, 1, 2],
    usa: [3, 4, 9],

    // ---------- Ataques normales ----------
    ataques: {
      // 1. Proyectil dimensional: esferas de energía hacia el jugador, una detrás de otra (cada), apuntadas cada vez;
      //    abre: lo que se desvía al azar cada una menos la primera (que va justo hacia ti); r: su radio; alcance: hasta dónde llegan
      proyectil: { aviso: 0.4, n: 3, cada: 0.2, vel: 150, r: 5, abre: 0.08, alcance: 560, dmg: 0.75, cd: 2.4 },
      // 2. Golpe de impacto: un círculo en el suelo donde estás (y, con n > 1, otros cerca, a menos de alcance) y,
      //    al llenarse, una explosión de radio r (las mesetas la tapan, como las explosiones de siempre)
      impacto: { aviso: 0.9, n: 1, cada: 0.15, r: 36, alcance: 55, dmg: 1.2, cd: 4 },
      // 3. Rayo horizontal: marca la línea hacia ti y dispara un rayo recto (ancho px) que se queda dura s; lo corta
      //    un muro
      rayo: { aviso: 0.85, dura: 0.45, alcance: 480, ancho: 22, dmg: 1.3, cd: 5 },
      // 4. Onda expansiva: marca su círculo y suelta una onda que crece a su alrededor hasta alcance en dura s (grosor:
      //    lo ancho de la onda)
      onda: { aviso: 0.65, dura: 0.8, alcance: 190, grosor: 16, dmg: 1.1, cd: 5 },
      // 5. Descargas eléctricas: marcas en el suelo (la primera donde estás, las demás a menos de alcance) y un rayo del
      //    cielo en cada una (radio r)
      descargas: { aviso: 1, n: 4, cada: 0.1, r: 24, alcance: 100, dmg: 1, cd: 5 },
      // 6. Pinchos dimensionales: salen del suelo donde estás y a tu alrededor (a menos de alcance), uno tras otro
      //    (cada), y se quedan fuera dura s
      pinchos: { aviso: 0.6, n: 6, cada: 0.07, r: 15, alcance: 75, dura: 0.6, dmg: 0.9, cd: 4.5 },
      // 7. Remolino dimensional: se forma junto al jefe y te sigue despacio (vel, girando como mucho giro rad/s) durante
      //    dura s; hace daño al tocarlo (radio r). Como mucho max a la vez
      remolino: { aviso: 0.55, dura: 5, r: 22, vel: 48, giro: 1.4, max: 2, dmg: 0.7, cd: 8 },
      // 8. Anillos de energía: n anillos que salen del jefe, uno cada `cada` s, y crecen hasta alcance (grosor). Cada uno
      //    con un hueco de `hueco` rad por donde pasar (0: sin hueco), a un lado de donde estás, `lado` rad (entre uno y
      //    otro, al azar), un anillo a la izquierda y el siguiente a la derecha; con arco > 0, en vez de anillos enteros,
      //    arcos de ese ancho dirigidos hacia ti.
      //    Desde el 14-12-2026 (Sergio: «el ataque en círculo que va avanzando y tiene huecos para esquivar es
      //    prácticamente imposible esquivarlo: hazlo o más lento o pon una zona más grande para esquivar»), las dos cosas:
      //    más lentos (vel 80; antes, 125), más separados (cada 1; antes, 0,45) y con el hueco casi el doble de grande
      //    (1,4, unos 80°; antes, 0,75), con su borde justo al lado de donde estás (lado 0,72-0,82; antes, 0,35-0,8).
      //    Antes, como cada hueco sale al otro lado que el anterior, había que cruzar de uno al siguiente en menos de
      //    medio segundo: ni moviéndose perfecto se esquivaban (de 4 anillos, 3 golpes). Ahora, quieto te dan todos y,
      //    moviéndote hacia cada hueco, ninguno (si estás muy lejos del jefe, de 4, a veces uno)
      anillos: { aviso: 0.45, n: 2, cada: 1, vel: 80, alcance: 330, grosor: 9, hueco: 1.4, lado: [0.72, 0.82], arco: 0, dmg: 0.9, cd: 5 },
      // --- (13-12-2026) Solo los usan, de momento, los jefes de la búsqueda de las bolas de dragón (ver
      //     SS.BUSQUEDA.jefes.deSusPatrones, en js/data/bolas.js): los jefes de las grietas siguen con los suyos ---
      // 9. Abanico de rayos: n rayos que salen de él, repartidos en abre rad hacia ti (con su línea de aviso); los corta un muro
      abanico: { aviso: 0.9, dura: 0.4, n: 5, abre: 1.1, alcance: 430, ancho: 16, dmg: 1.1, cd: 5.5 },
      // 10. Línea que cruza: n rayos largos (largo px) por donde estás, en horizontal, vertical o diagonal, uno cada
      //     `cada` s (los siguientes, a menos de abre px de ti); bajan del cielo: no los para nada
      linea: { aviso: 1, dura: 0.35, n: 2, cada: 0.4, largo: 720, ancho: 24, abre: 50, dmg: 1.2, cd: 6.5 },
      // 11. Estela de impactos: n círculos en fila desde él hacia ti (cada paso px), que estallan uno detrás de otro
      estela: { aviso: 0.55, n: 7, cada: 0.11, r: 24, paso: 42, dmg: 1, cd: 5 },
      // 12. Zona: un círculo grande donde estás (radio r) que estalla al llenarse (fn: con la forma del impacto)
      zona: { fn: 'impacto', aviso: 1.3, n: 1, cada: 0, r: 82, alcance: 0, dmg: 1.5, cd: 7.5 },
    },

    // ---------- Ataques especiales de transición ----------
    // Salen del jefe, en el centro de la arena, y cubren casi todo: solo se esquivan escondiéndose detrás de algo
    // (la cobertura de js/jefes-grieta.js). Un golpe de cada uno como mucho, salvo los rayos del barrido (uno por rayo) y
    // los meteoritos (uno por meteorito)
    especiales: {
      // A. Explosión dimensional: ondas (frentes concéntricos, uno cada `cada` s) que crecen a vel hasta cubrir el mapa
      explosion: { ondas: 3, cada: 0.2, vel: 360, grosor: 24, dmg: 2 },
      // B. Barrido dimensional: rayos repartidos alrededor del jefe que giran `giro` rad en dura s (crece: lo que tardan
      //    en alargarse al salir); ancho: el de cada rayo
      barrido: { rayos: 4, giro: 3.14, dura: 2.6, crece: 0.25, ancho: 18, dmg: 1.4 },
      // C. Lluvia de meteoritos: oleadas de n meteoritos por toda la arena (y `apuntados` más donde estás), una cada
      //    `cada` s; cada uno avisa en el suelo aviso s y cae en sus últimos cae s; r: el radio de su explosión. Las
      //    marcas de la primera oleada salen ya durante la carga
      meteoritos: { oleadas: 3, n: 13, apuntados: 2, cada: 0.8, aviso: 1.1, cae: 0.45, r: 26, dmg: 1.2 },
    },

    // ---------- Refugios ----------
    // Tapan los ataques especiales los elementos grandes del mapa que no se rompen (árboles, pinos, rocas grandes,
    // troncos) y los muros. Sus cajas para andar son pequeñas (el tronco de un árbol): para cubrir, al menos ancho px.
    // Donde no hay bastante, la grieta levanta Pilares de refugio (dibujados con código) al empezar la transición: uno
    // cerca de ti si no tienes ningún refugio a tu alcance (alcanza: la parte del camino que harías en la transición;
    // cerca: a qué distancia de ti) y uno en cada cuarto de la arena que no tenga nada que tape (dist: a cuánto del
    // centro). Hasta max. r: su radio; alto: su altura; sube y baja: lo que tardan en salir y en hundirse al acabar
    refugio: { ancho: 18, alcanza: 0.55, cerca: [58, 96], dist: [100, 265], borde: 34, sep: 70, max: 6, r: 13, alto: 38, sube: 0.45, baja: 0.55 },

    // ---------- Cada jefe ----------
    // ataques: los suyos, en orden (en la 1.ª fase usa los usa[0] primeros; en la 2.ª, usa[1]; en la 3.ª, todos);
    // especiales: el de la transición a la 2.ª fase y el de la transición a la 3.ª; ajustes: sus números distintos.
    // Elegidos por Claude según el tipo y lo que es cada bestia (ver SS.BOSSES en js/data/levels.js y SS.BOSS_TIPOS)
    jefes: {
      // los bijū
      kurama: { ataques: ['proyectil', 'impacto', 'onda', 'rayo', 'anillos'], especiales: ['explosion', 'barrido'], ajustes: { rayo: { ancho: 28 } } }, // ráfagas de chakra, zarpazos, rugido y la Bijūdama
      shukaku: { ataques: ['pinchos', 'proyectil', 'impacto', 'onda'], especiales: ['meteoritos', 'explosion'], ajustes: { pinchos: { n: 8 } } }, // estacas de arena y balas de aire
      matatabi: { ataques: ['proyectil', 'remolino', 'descargas', 'anillos'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 195, n: 4, cada: 0.14 } } }, // veloz: llamas azules seguidas
      isobu: { ataques: ['onda', 'impacto', 'anillos', 'pinchos'], especiales: ['explosion', 'meteoritos'], ajustes: { onda: { alcance: 220 } } }, // lenta y dura: olas y coral
      songoku: { ataques: ['impacto', 'pinchos', 'proyectil', 'onda'], especiales: ['meteoritos', 'explosion'], ajustes: { impacto: { n: 2 } } }, // lava: rocas fundidas
      kokuo: { ataques: ['onda', 'remolino', 'proyectil', 'impacto'], especiales: ['explosion', 'barrido'] }, // vapor que aparta
      saiken: { ataques: ['proyectil', 'remolino', 'anillos', 'impacto'], especiales: ['meteoritos', 'explosion'], ajustes: { proyectil: { vel: 115, n: 5, abre: 0.25 } } }, // burbujas ácidas lentas
      chomei: { ataques: ['proyectil', 'remolino', 'anillos', 'rayo'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 200 }, anillos: { arco: 2.2, hueco: 0 } } }, // vuela: rápido y en ráfagas
      gyuki: { ataques: ['pinchos', 'impacto', 'rayo', 'onda', 'proyectil'], especiales: ['barrido', 'explosion'] }, // tentáculos, tinta y su Bijūdama
      jubi: { ataques: ['rayo', 'descargas', 'anillos', 'pinchos', 'impacto', 'onda'], especiales: ['meteoritos', 'barrido'], ajustes: { descargas: { n: 5 } } }, // el más fuerte: de todo
      // las bestias de One Piece
      laboon: { ataques: ['onda', 'anillos', 'impacto', 'proyectil'], especiales: ['explosion', 'meteoritos'] }, // embiste y salpica
      senorcosta: { ataques: ['rayo', 'proyectil', 'impacto', 'onda'], especiales: ['barrido', 'explosion'] },
      momoo: { ataques: ['impacto', 'onda', 'pinchos', 'proyectil'], especiales: ['explosion', 'meteoritos'] }, // pesada
      megalo: { ataques: ['proyectil', 'remolino', 'anillos', 'impacto'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 190 }, anillos: { arco: 2, hueco: 0 } } }, // tiburón veloz
      wadatsumi: { ataques: ['onda', 'impacto', 'rayo', 'pinchos'], especiales: ['explosion', 'barrido'], ajustes: { onda: { alcance: 230, grosor: 20 } } }, // se hincha y sopla
      zunesha: { ataques: ['impacto', 'pinchos', 'onda', 'anillos'], especiales: ['meteoritos', 'explosion'], ajustes: { impacto: { r: 44 } } }, // pisotones y escombros de la isla
      devorador: { ataques: ['remolino', 'onda', 'proyectil', 'anillos'], especiales: ['barrido', 'explosion'], ajustes: { remolino: { r: 28 } } }, // remolinos que lo engullen todo
      birdy: { ataques: ['proyectil', 'remolino', 'anillos', 'rayo'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 200, cada: 0.12 } } }, // ave ágil
      mottled: { ataques: ['anillos', 'onda', 'proyectil', 'remolino'], especiales: ['explosion', 'barrido'] },
      pulpoglobo: { ataques: ['descargas', 'anillos', 'remolino', 'proyectil'], especiales: ['meteoritos', 'barrido'] }, // tormenta
      // los diablos de Black Clover (14-12-2026)
      adramelech: { ataques: ['proyectil', 'descargas', 'rayo', 'remolino', 'anillos'], especiales: ['barrido', 'explosion'], ajustes: { descargas: { n: 5 } } }, // rayos oscuros
      gemelos: { ataques: ['proyectil', 'pinchos', 'anillos', 'impacto', 'rayo'], especiales: ['meteoritos', 'barrido'], ajustes: { proyectil: { n: 4 } } }, // fuego y hielo a la vez
      lilith: { ataques: ['pinchos', 'proyectil', 'onda', 'anillos'], especiales: ['explosion', 'barrido'], ajustes: { pinchos: { n: 7, dura: 0.8 } } }, // carámbanos que se quedan
      lucifero: { ataques: ['impacto', 'onda', 'rayo', 'pinchos', 'anillos', 'descargas'], especiales: ['explosion', 'meteoritos'], ajustes: { impacto: { n: 2, r: 40 }, onda: { alcance: 230 } } }, // gravedad: el más fuerte
      megicula: { ataques: ['remolino', 'proyectil', 'anillos', 'descargas'], especiales: ['barrido', 'meteoritos'], ajustes: { remolino: { max: 3, vel: 54 } } }, // maldiciones que te siguen
      naamah: { ataques: ['proyectil', 'impacto', 'remolino', 'rayo'], especiales: ['meteoritos', 'explosion'], ajustes: { proyectil: { vel: 185, n: 4, cada: 0.15 } } }, // llamaradas seguidas
      zagred: { ataques: ['rayo', 'proyectil', 'pinchos', 'onda'], especiales: ['barrido', 'explosion'], ajustes: { rayo: { ancho: 26 } } }, // lo que dice se hace realidad
    },
    // (un jefe de grieta nuevo sin ficha aquí usa esta, hasta que se le haga la suya)
    porDefecto: { ataques: ['proyectil', 'impacto', 'onda', 'rayo'], especiales: ['explosion', 'barrido'] },
  };
})();
