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
      // --- (15-12-2026) Los cinco nuevos, hechos para los efectos de pixelfx (Sergio: «cambiar los ataques de los bosses
      //     con los efectos nuevos»; los números, de Claude) ---
      // 13. Aliento: un cono hacia ti (alcance px, abre rad) que avisa aviso s; luego sopla en esa dirección dura s y te
      //     da cada `cada` s mientras estés dentro
      aliento: { aviso: 0.75, dura: 1.1, alcance: 165, abre: 0.62, cada: 0.3, dmg: 0.45, cd: 6 },
      // 14. Sismo: una franja desde él hasta más allá de ti (ancho px, hasta alcance o un muro); lo suyo sale del suelo a lo
      //     largo de ella, cada paso px, a vel px/s desde él. Un golpe como mucho
      sismo: { aviso: 0.7, vel: 320, paso: 24, alcance: 360, ancho: 26, dmg: 1.1, cd: 5.5 },
      // 15. Charco: n zonas de radio r (la primera donde estás, las demás a menos de alcance) que duran dura s; dentro, te
      //     dan cada `cada` s. Una tanda suya a la vez
      charco: { aviso: 0.8, n: 2, r: 30, alcance: 70, dura: 4.5, cada: 0.5, dmg: 0.35, cd: 9 },
      // 16. Zarpazo: solo si estás a menos de cerca px de su cuerpo; un sector delante de él hacia ti (hasta alcance px
      //     más allá de su cuerpo, abre rad) que golpea al acabar el aviso
      zarpazo: { aviso: 0.45, alcance: 62, abre: 2.1, cerca: 110, dmg: 1.25, cd: 3.2 },
      // 17. Orbe: una esfera lenta (vel px/s) hacia donde estabas, que estalla al llegar (radio r)
      orbe: { aviso: 0.55, vel: 85, r: 56, dmg: 1.5, cd: 8.5 },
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
      // Desde el 15-12-2026, cada uno con sus ataques de los efectos de pixelfx (fx: el aspecto de cada ataque, de los de
      // SS.JEFES_FX en js/data/jefes-fx.js, del color de su tipo; fin: lo que queda donde se deshace su proyectil; borde:
      // lo que salpica la onda al pasar; orboom: el estallido del orbe). Ninguno lleva lo mismo que otro: lo eligió Claude
      // según lo que es cada uno
      // ---- los bijū ----
      kurama: { // garras, ráfagas de chakra, la Bijūdama (un orbe oscuro), su aliento de fuego y su rugido
        ataques: ['zarpazo', 'proyectil', 'orbe', 'aliento', 'onda', 'impacto', 'anillos'], especiales: ['explosion', 'barrido'], ajustes: { proyectil: { n: 4, cada: 0.16 } },
        fx: { zarpazo: 'garras', proyectil: 'bola-fuego', fin: 'chispa', orbe: 'orbe-vacio', orboom: 'estallido-oscuro', aliento: 'aliento-fuego', onda: 'anillo-fuego', borde: 'chispa', impacto: 'pilar-llamas', explosion: 'estallido-oscuro', barrido: 'haz-arcano' },
      },
      shukaku: { // estacas de arena, balas de aire, el suelo que se abre y tornados de arena
        ataques: ['pinchos', 'proyectil', 'sismo', 'remolino', 'impacto', 'onda'], especiales: ['meteoritos', 'explosion'], ajustes: { pinchos: { n: 7 } },
        fx: { pinchos: 'pico-tierra', proyectil: 'laser', fin: 'golpe-seco', sismo: 'sismo', remolino: 'tornado', impacto: 'tierra-vuela', onda: 'golpe-suelo', borde: 'golpe-seco', meteoritos: 'roca', explosion: 'gran-explosion' },
      },
      matatabi: { // veloz: llamas espectrales seguidas, zarpazos dobles, torbellinos y charcos de fuego
        ataques: ['proyectil', 'zarpazo', 'remolino', 'charco', 'descargas', 'anillos'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 195, n: 4, cada: 0.14 } },
        fx: { proyectil: 'llama-espiritu', fin: 'chispa', zarpazo: 'tajo-doble', remolino: 'tornado-fuego', charco: 'llamas-sombra', descargas: 'castigo', barrido: 'haz-fuego', meteoritos: 'meteoro' },
      },
      isobu: { // lenta y dura: olas, coral que brota, esferas de agua y géiseres
        ataques: ['onda', 'orbe', 'sismo', 'pinchos', 'impacto', 'anillos'], especiales: ['explosion', 'meteoritos'], ajustes: { onda: { alcance: 220 } },
        fx: { onda: 'salpicon', borde: 'golpe-seco', orbe: 'orbe-agua-grande', orboom: 'salpicon', sismo: 'pico-tierra', pinchos: 'picos-hielo', impacto: 'geiser', explosion: 'nova-hielo', meteoritos: 'carambano' },
      },
      songoku: { // lava: explosiones, el suelo que se raja, charcos de lava y rocas fundidas
        ataques: ['impacto', 'sismo', 'charco', 'proyectil', 'onda', 'pinchos'], especiales: ['meteoritos', 'explosion'], ajustes: { impacto: { n: 2 } },
        fx: { impacto: 'explosion', sismo: 'sismo', charco: 'charco-toxico', proyectil: 'plasma', fin: 'golpe-seco', onda: 'anillo-fuego', borde: 'golpe-seco', pinchos: 'pico-tierra', meteoritos: 'meteoro', explosion: 'gran-explosion' },
      },
      kokuo: { // vapor: lo sopla, lo hace girar y estallar
        ataques: ['aliento', 'onda', 'remolino', 'impacto', 'proyectil'], especiales: ['explosion', 'barrido'],
        fx: { aliento: 'vaho', onda: 'pulso', borde: 'golpe-seco', remolino: 'ventisca', impacto: 'geiser', proyectil: 'orbe-agua', fin: 'salpicon', explosion: 'pulso', barrido: 'haz-agua' },
      },
      saiken: { // ácido: burbujas, charcos, nubes tóxicas y una burbuja enorme
        ataques: ['proyectil', 'charco', 'remolino', 'impacto', 'orbe'], especiales: ['meteoritos', 'explosion'], ajustes: { proyectil: { vel: 115, n: 5, abre: 0.25 } },
        fx: { proyectil: 'plasma', fin: 'acido', charco: 'charco-toxico', remolino: 'nube-toxica', impacto: 'acido', orbe: 'orbe-agua-grande', orboom: 'esporas', meteoritos: 'acido', explosion: 'esporas' },
      },
      chomei: { // vuela: alas cortantes, torbellinos, tajos al girar y luz que cae
        ataques: ['proyectil', 'remolino', 'zarpazo', 'anillos', 'descargas', 'rayo'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 200 }, anillos: { arco: 2.2, hueco: 0 } },
        fx: { proyectil: 'disco', fin: 'chispa', remolino: 'tornado', zarpazo: 'tajo-giro', descargas: 'pilar-luz', rayo: 'haz-arcano', barrido: 'haz-arcano', meteoritos: 'castigo' },
      },
      gyuki: { // tentáculos que azotan y brotan del suelo, tinta y su Bijūdama
        ataques: ['zarpazo', 'pinchos', 'rayo', 'sismo', 'onda', 'proyectil'], especiales: ['barrido', 'explosion'],
        fx: { zarpazo: 'latigo', pinchos: 'tentaculos', rayo: 'haz-agua', sismo: 'tentaculos', onda: 'salpicon', borde: 'golpe-seco', proyectil: 'plasma', fin: 'salpicon', barrido: 'haz-agua', explosion: 'estallido-oscuro' },
      },
      jubi: { // el más fuerte: de todo, oscuro
        ataques: ['rayo', 'descargas', 'pinchos', 'orbe', 'impacto', 'charco', 'onda', 'anillos'], especiales: ['meteoritos', 'barrido'], ajustes: { descargas: { n: 5 } },
        fx: { rayo: 'haz-arcano', descargas: 'rayo-cielo', pinchos: 'manos', orbe: 'agujero-negro', orboom: 'implosion', impacto: 'estallido-oscuro', charco: 'llamas-sombra', onda: 'trueno', borde: 'zap', meteoritos: 'castigo', barrido: 'haz-arcano' },
      },
      // ---- las bestias de One Piece ----
      laboon: { // la ballena: chorros, salpicones y embestidas
        ataques: ['onda', 'aliento', 'impacto', 'anillos', 'proyectil'], especiales: ['explosion', 'meteoritos'],
        fx: { onda: 'salpicon', borde: 'golpe-seco', aliento: 'chorro', impacto: 'golpe-suelo', proyectil: 'orbe-agua', fin: 'salpicon', explosion: 'gran-explosion', meteoritos: 'salpicon' },
      },
      senorcosta: { // mordiscos, lanzas de agua y su chorro
        ataques: ['zarpazo', 'rayo', 'proyectil', 'impacto', 'onda'], especiales: ['barrido', 'explosion'],
        fx: { zarpazo: 'hachazo', rayo: 'haz-agua', proyectil: 'lanza-hielo', fin: 'salpicon', impacto: 'golpe-suelo', onda: 'pulso', borde: 'chispa', barrido: 'haz-agua', explosion: 'estallido-plasma' },
      },
      momoo: { // pesada: pisotones, el suelo que se abre y cornadas
        ataques: ['impacto', 'sismo', 'zarpazo', 'onda', 'proyectil'], especiales: ['explosion', 'meteoritos'],
        fx: { impacto: 'golpe-suelo', sismo: 'sismo', zarpazo: 'hachazo', onda: 'trueno', borde: 'golpe-seco', proyectil: 'orbe-agua', fin: 'salpicon', explosion: 'salpicon', meteoritos: 'roca' },
      },
      megalo: { // tiburón veloz: aletas que cortan el suelo, mordiscos y remolinos
        ataques: ['proyectil', 'zarpazo', 'sismo', 'remolino', 'anillos'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 190 }, anillos: { arco: 2, hueco: 0 } },
        fx: { proyectil: 'lanza-hielo', fin: 'chispa', zarpazo: 'garras', sismo: 'picos-hielo', remolino: 'remolino-agua', barrido: 'haz-agua', meteoritos: 'carambano' },
      },
      wadatsumi: { // se hincha y sopla
        ataques: ['aliento', 'onda', 'impacto', 'pinchos', 'rayo'], especiales: ['explosion', 'barrido'], ajustes: { onda: { alcance: 230, grosor: 20 }, aliento: { alcance: 190, abre: 0.75 } },
        fx: { aliento: 'vaho', onda: 'trueno', borde: 'chispa', impacto: 'golpe-suelo', pinchos: 'geiser', rayo: 'haz-agua', explosion: 'gran-explosion', barrido: 'haz-agua' },
      },
      zunesha: { // pisotones y escombros de la isla que lleva encima
        ataques: ['impacto', 'sismo', 'pinchos', 'onda', 'anillos'], especiales: ['meteoritos', 'explosion'], ajustes: { impacto: { r: 44 } },
        fx: { impacto: 'tierra-vuela', sismo: 'sismo', pinchos: 'espinas', onda: 'golpe-suelo', borde: 'golpe-seco', meteoritos: 'roca', explosion: 'tierra-vuela' },
      },
      devorador: { // lo engulle todo: remolinos, un agujero negro y el mar que se lo traga
        ataques: ['remolino', 'orbe', 'charco', 'onda', 'proyectil', 'anillos'], especiales: ['barrido', 'explosion'], ajustes: { remolino: { r: 28 } },
        fx: { remolino: 'remolino-agua', orbe: 'agujero-negro', orboom: 'implosion', charco: 'remolino-agua', onda: 'pulso', borde: 'golpe-seco', proyectil: 'plasma', fin: 'salpicon', barrido: 'haz-arcano', explosion: 'estallido-oscuro' },
      },
      birdy: { // ave ágil: plumas que cortan, ventiscas y lluvia de plumas
        ataques: ['proyectil', 'remolino', 'descargas', 'anillos', 'rayo'], especiales: ['barrido', 'meteoritos'], ajustes: { proyectil: { vel: 200, cada: 0.12 } },
        fx: { proyectil: 'lanza-hielo', fin: 'chispa', remolino: 'ventisca', descargas: 'plumas', rayo: 'haz-arcano', barrido: 'haz-arcano', meteoritos: 'plumas' },
      },
      mottled: { // bestia de las aguas frías: ondas heladas y picos de hielo
        ataques: ['anillos', 'onda', 'sismo', 'proyectil', 'remolino'], especiales: ['explosion', 'barrido'],
        fx: { onda: 'nova-hielo', borde: 'copo', sismo: 'picos-hielo', proyectil: 'plasma', fin: 'copo', remolino: 'remolino-agua', explosion: 'nova-hielo', barrido: 'haz-agua' },
      },
      pulpoglobo: { // tormenta: rayos, nubarrones que te siguen y nubes que se quedan
        ataques: ['descargas', 'remolino', 'charco', 'anillos', 'proyectil'], especiales: ['meteoritos', 'barrido'],
        fx: { descargas: 'rayo-cielo', remolino: 'tormenta', charco: 'nube-toxica', proyectil: 'orbe-arcano', fin: 'zap', meteoritos: 'rayo-cielo', barrido: 'haz-arcano' },
      },
      // ---- los diablos de Black Clover (14-12-2026) ----
      adramelech: { // rayos oscuros: descargas, tormentas, un haz y una esfera de plasma
        ataques: ['proyectil', 'descargas', 'rayo', 'remolino', 'orbe', 'anillos'], especiales: ['barrido', 'explosion'], ajustes: { descargas: { n: 5 } },
        fx: { proyectil: 'laser', fin: 'zap', descargas: 'rayo-cielo', rayo: 'haz-arcano', remolino: 'tormenta', orbe: 'orbe-vacio', orboom: 'estallido-plasma', barrido: 'haz-arcano', explosion: 'estallido-plasma' },
      },
      gemelos: { // fuego y hielo a la vez: bolas de fuego, lanzallamas, picos de hielo y pilares de llamas
        ataques: ['proyectil', 'aliento', 'pinchos', 'impacto', 'anillos', 'rayo'], especiales: ['meteoritos', 'barrido'], ajustes: { proyectil: { n: 4 } },
        fx: { proyectil: 'bola-fuego', fin: 'golpe-seco', aliento: 'lanzallamas', pinchos: 'picos-hielo', impacto: 'pilar-llamas', rayo: 'haz-fuego', meteoritos: 'meteoro', barrido: 'haz-fuego' },
      },
      lilith: { // hielo: carámbanos que se quedan, lanzas, filas de picos y la nova helada
        ataques: ['pinchos', 'proyectil', 'sismo', 'onda', 'descargas'], especiales: ['explosion', 'barrido'], ajustes: { pinchos: { n: 7, dura: 0.8 } },
        fx: { pinchos: 'picos-hielo', proyectil: 'lanza-hielo', fin: 'copo', sismo: 'picos-hielo', onda: 'nova-hielo', borde: 'copo', descargas: 'carambano', explosion: 'nova-hielo', barrido: 'haz-agua' },
      },
      lucifero: { // gravedad: te aplasta (implosiones), un agujero negro, manos que te agarran: el más fuerte
        ataques: ['impacto', 'orbe', 'onda', 'pinchos', 'rayo', 'descargas', 'anillos'], especiales: ['explosion', 'meteoritos'], ajustes: { impacto: { n: 2, r: 40 }, onda: { alcance: 230 } },
        fx: { impacto: 'implosion', orbe: 'agujero-negro', orboom: 'estallido-oscuro', onda: 'golpe-suelo', borde: 'golpe-seco', pinchos: 'manos', rayo: 'haz-arcano', descargas: 'castigo', meteoritos: 'roca', explosion: 'estallido-oscuro' },
      },
      megicula: { // maldiciones que te siguen: calaveras, almas en pena, llamas y tentáculos
        ataques: ['proyectil', 'remolino', 'charco', 'pinchos', 'descargas', 'anillos'], especiales: ['barrido', 'meteoritos'], ajustes: { remolino: { max: 3, vel: 54 } },
        fx: { proyectil: 'calavera', fin: 'zap', remolino: 'calaveras', charco: 'llamas-sombra', pinchos: 'tentaculos', descargas: 'castigo', barrido: 'haz-arcano', meteoritos: 'castigo' },
      },
      naamah: { // fuego: llamaradas seguidas, lanzallamas, pilares y torbellinos de fuego
        ataques: ['proyectil', 'aliento', 'impacto', 'remolino', 'rayo'], especiales: ['meteoritos', 'explosion'], ajustes: { proyectil: { vel: 185, n: 4, cada: 0.15 } },
        fx: { proyectil: 'bola-fuego', fin: 'chispa', aliento: 'lanzallamas', impacto: 'pilar-llamas', remolino: 'tornado-fuego', rayo: 'haz-fuego', meteoritos: 'meteoro', explosion: 'anillo-fuego' },
      },
      zagred: { // magia de palabras: runas en el suelo, círculos mágicos, esferas y tentáculos que surgen de la nada
        ataques: ['proyectil', 'charco', 'impacto', 'rayo', 'pinchos', 'onda'], especiales: ['barrido', 'explosion'], ajustes: { rayo: { ancho: 26 } },
        fx: { proyectil: 'orbe-arcano', fin: 'chispa', charco: 'runas', impacto: 'circulo-magico', rayo: 'haz-arcano', pinchos: 'tentaculos', onda: 'mana', borde: 'chispa', barrido: 'haz-arcano', explosion: 'mana' },
      },
    },
    // (un jefe de grieta nuevo sin ficha aquí usa esta, hasta que se le haga la suya)
    porDefecto: {
      ataques: ['proyectil', 'impacto', 'onda', 'rayo'], especiales: ['explosion', 'barrido'],
      fx: { proyectil: 'plasma', fin: 'chispa', impacto: 'explosion', onda: 'pulso', borde: 'chispa', rayo: 'haz-arcano', explosion: 'gran-explosion', barrido: 'haz-arcano' },
    },
  };
})();
