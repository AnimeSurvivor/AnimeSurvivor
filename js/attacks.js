/* Anime Survivor — perfiles de ataque y ataques con nombre.
   PERFIL = un tipo de ataque, con su mecánica: qué hace, sus números, sus niveles y cómo se dibuja. Hay 14 del jugador y
   1 de los enemigos (abajo). Cada perfil es también una técnica genérica que sirve para todos los personajes y se dibuja
   con formas provisionales de su color (`color`) mientras no tiene diseño.
   ATAQUE CON NOMBRE = un ataque concreto de un tipo (NAMED, al final): su nombre, su diseño, su color y su icono. Usa la
   mecánica y los niveles de su perfil (con algún número propio en `base`, si hace falta).
   TODOS LOS ATAQUES SON PARA TODOS LOS PERSONAJES (desde el 18-11-2026): ninguno tiene dueño, todos se ofrecen a todos al
   subir de nivel (el Rasen Shuriken también, aunque sea de Naruto en el anime). Lo único propio de un personaje es con qué
   empieza la partida: los ataques del `start` de su ficha (Naruto, el Rasen Shuriken).
   Peticiones: «Añade este diseño de ataque al perfil: Proyectil recto» → diseño de la técnica genérica (el `art` del
   perfil). «Añade este nuevo ataque: tipo Proyectil recto, nombre Rasen Shuriken» → un ataque con nombre en NAMED.
   Las imágenes se guardan en assets/attacks/<id>/ y se describen en `art`, parte por parte (ver DISEÑOS).

   Perfiles del jugador (sus HABILIDADES ACTIVAS, o técnicas: se consiguen y se mejoran al subir de nivel, 5 niveles;
   las pasivas están en js/data/jutsus.js), con el estado de sus diseños:
     recto (Proyectil recto): ya tiene diseños (Rasen Shuriken, Bijudama, Kunai Gigante, Chidori, Flecha de Fuego,
       Katon, Ráfaga de Ki, Tajo Antimagia, Aliento de Salamander, Doble Ametralladora, Flecha de Susanoo, Pheasant
       Beak y, desde el 05-12-2026, Agujas de Manipulación, Ice Block Partisan, Karate Gyojin, Memory Bomb, Mero Mero
       Mellow, Rasengan y Spirit of Zephyr, al final de NAMED; el Oni Giri se retiró el 05-12-2026, a petición: en
       _retirado/onigiri/; esa noche volvió, con otro diseño, en zona); faltan muchos más por añadir.
     linea (Ataque distante en línea): ya tiene diseños (Kamehameha, Cadena de Juicio, Kanmuru, Proporción, Dragón del
       Mar, Puño del Dragón, Boro Breath, Cañón de Relámpago, Makankōsappō, Máximo Uzumaki, Rayo de Ira y, desde el
       05-12-2026, Desert Spada, Dragón de Madera, Hiken, Spirit Storm y Transferencia Mental, al final de NAMED); faltan
       muchos más por añadir.
     meteoritos (Meteoritos): ya tiene diseños (Meteorito devastador, Espadas de Luz, Resonancia, Vacío Púrpura, Júpiter,
       Lluvia de Hielo, Supernova, Moko Meteoro y, desde el 05-12-2026, El Thor, Icefall, Invocación de Rika, Mil Fleur,
       Multiplicidad de Almas, Puño de Roca, Raíces Malditas, Sables, Telequinesis y Kirin, al final de NAMED; el Kirin
       de antes se retiró el 05-12-2026, a petición, y esa noche volvió con un diseño nuevo: el viejo, en
       _retirado/kirin/); faltan muchos más por añadir.
     circulo (Ataque en círculo bajo el jugador): ya tiene diseños (Black Hurricane, Destello Negro, Diable Jambe, Flor de
       Cerezo, Onda Explosiva, Barrera Androide, Black Hole, Bungee Gum, Jardín de Sombras, Zarzas y, desde el 05-12-2026,
       Ice Age, Spiritual Message, Tatsumaki y Tsukuyomi, al final de NAMED); faltan muchos más.
     estallido (Estallido de proyectiles): ya tiene diseños (Cartas de Póker, Cuchillas de Viento, Espada de Ki, Pound
       Ho, Arcilla Explosiva, Discurso Maldito, Fantasmas Kamikaze, Magatama, Palma Radial, Refracción de Espejos y,
       desde el 05-12-2026, Bosque de Árboles, Gran Tornado, Manos de Serpientes Ocultas y Pop Green, al final de
       NAMED); faltan muchos más por añadir.
     teledirigido (Proyectil teledirigido; desde el 04-12-2026): ya tiene diseños (Death Meteor, Misil de Tiburón de
       Agua y Thunder Shark Tempo; hasta el 05-12-2026, Rocas Psíquicas, Tiburón de Agua y Tiburón Relámpago); faltan muchos más por añadir.
     invocacion (Invocaciones; desde el 04-12-2026): ya tiene diseños (Death Swarm y Manipulación de Espíritus
       Malditos, cada uno su técnica; hasta el 05-12-2026, Banco de Agua y Criaturas de Sombra; hasta la tarde del
       04-12-2026, juntos en la genérica); se pueden añadir más criaturas.
     trampa (Trampa sobre enemigo aleatorio, daño continuo; desde el 04-12-2026): ya tiene diseños (Amaterasu, Costura de
       Sombras, Enjambre de Insectos, Brotes Malditos e Ilusión Demoníaca: Atadura del Árbol); faltan muchos más.
     orbital (Armas orbitales; desde el 05-12-2026): ya tiene un diseño (Puños Relámpago); faltan muchos más.
     desplegable (Torretas estáticas / Minas en el terreno; desde el 05-12-2026): ya tiene diseños (Magic Cannon Flower,
       torreta, y Muro de Tierra, mina que se queda como muro); faltan muchos más.
     barrido (Barrido horizontal; desde la noche del 05-12-2026, otra vez y con otra mecánica: el que hubo antes se quitó
       entero esa misma noche): ya tiene diseños (Onda Cortante de Agua, Tsunami de Arena, Corte Dimensional,
       Thunderbolt, Soul Parade y Kiai); faltan muchos más.
     frontal (Ataque frontal con evolución radial; desde la noche del 05-12-2026, con la mecánica nueva: el de ese mismo
       día, que golpeaba hacia donde miraba el personaje, se quitó entero antes): ya tiene diseños (Calidus Brachium,
       de Mereoleona, un puño de fuego, y Gomu Gomu no Gatling, una ráfaga de puñetazos); faltan muchos más.
     teletransporte (Ataque de teletransporte encadenado; desde el 05-12-2026): ya tiene diseños (Botas de Rayo, Hiraishin
       Asalto Relámpago y Shishi Sonson); faltan muchos más.
     zona (Ataque en círculo a distancia; desde el 05-12-2026, por la noche): ya tiene diseños (Atadura Psíquica, Ataúd
       de Arena, Danza de Decapitación Rápida, Desmantelar, Lazos del Destino, Room y Oni Giri, al final de NAMED); faltan
       muchos más.
   Perfil de los enemigos (la técnica a distancia de los personajes enemigos de rareza Épica o más, ver SS.foeSkillOf):
   tirador (Tirador). (Onda, Rayo y Meteorito individual, sin diseño, se quitaron el 02-12-2026.)

   Formato de un perfil:
     id, name, who: 'jugador' | 'enemigo', color (dibujo provisional), desc (qué hace),
     art: diseño ({} = aún ninguno) y parts: qué partes de diseño usa y qué es cada una,
     draw(G, ctx, o, cx, cy): dibuja la parte o.part de un proyectil o efecto suyo, con el diseño o.art (el del ataque con
       nombre que lo lanzó; si no, el del perfil) y su color o.color.
     Jugador: tag (tipo, en la carta de subida de nivel), base: números del nivel 1 antes de sus mejoras,
       levels: [5 mejoras, una por nivel, acumulativas; la del nivel 1 ya cuenta al conseguirlo]:
         n: +proyectiles (en el Barrido horizontal, +barridos; en el Ataque frontal, +golpes: los 8 de su evolución; en
         el Teletransporte encadenado, +teletransportes) ·
         cast: +% velocidad de lanzamiento (recarga ÷ (1 + cast)) · dmg: +% potencia ·
         len: +% distancia (en el Ataque frontal, su alcance) · w: +% grosor (en el Barrido horizontal, su anchura: lo
         que mide de un extremo al otro) · area: +% área · bounce: +rebotes · spd: +% velocidad de los
         proyectiles (en las Invocaciones, la de moverse; en el Teletransporte encadenado, su velocidad de movimiento:
         saltos por segundo) · seek: +% radio de detección (Proyectil teledirigido y Torretas / Minas; en el
         Teletransporte encadenado, su radio de alcance) · area: en las Torretas / Minas, +% área de impacto ·
         dur: +% duración (Invocaciones y Trampa) · atk: +% velocidad de ataque (tiempo entre ataques, rate ÷ (1 + atk);
         Invocaciones) · jump: +% radio de propagación (Trampa sobre enemigo) · rot: +% velocidad de rotación y size: +%
         tamaño de las armas (Armas orbitales) · pull: +% fuerza de atracción (Ataque en círculo a distancia; en él,
         area agranda el círculo y dur, lo que dura)
       t: [texto de cada nivel],
       fire(G, s, J): lo lanza con las estadísticas s (stats) como la técnica J (SS.JUTSU: nombre, diseño, color);
       false si no había a quién (se reintenta en 0,25 s). Si va hacia un sitio, gira al personaje hacia allí con
       G.aim(x, y, segundos) (el Proyectil recto y el Ataque distante en línea; los que salen en todas direcciones o caen
       alrededor, no). gesture: al lanzarla, el personaje hace su gesto de lanzar (G.castGesture: un puñetazo al aire;
       el Proyectil recto y el Ataque distante en línea).
       Su sonido al lanzarla lo pone SS.Weapons cada vez que sale (castSfx: `cast`, el mismo para todas); fire no lo hace.
       onLevel(G, s, J) (opcional): al subir de nivel, con las estadísticas del nivel nuevo (SS.Weapons.levelUp; las
       Armas orbitales sacan enseguida las armas nuevas).
       s.from: si la lanza otro desde su sitio (un clon del Kage Bunshin: SS.Weapons.castFrom), { x, y } de dónde sale
       (y a quién siguen sus efectos pegados, como el círculo o el rayo); sin from, el personaje (G.P). Con from no se
       gira al personaje.
       Las estadísticas del personaje (ficha, entrenamiento, mejoras de subida de nivel y habilidad especial) también cuentan:
       daño (×S.atk, su Ataque, o ×S.matk, su Ataque Mágico, según la categoría de la técnica, Física o Mágica: desde el
       11-12-2026, js/data/categorias.js; antes, ×S.dmg), recarga (÷S.cast, la velocidad de casteo) y área (×S.area:
       radios y grosor).
     Enemigo: base: { cd: [mín, máx] s, … }, keep: [cerca, lejos] (distancia que mantiene),
       can(G, e, d): si puede lanzarlo ahora (d: distancia al jugador), cast(G, e): lo lanza. */
(function () {
  'use strict';
  const SS = window.SS;
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const segDist = (...a) => SS.segDist(...a);

  // ================= DISEÑOS =================
  // art[parte] = { src: 'assets/attacks/<id>/<parte>.png', cols, rows (cuadrícula de fotogramas, 1 × 1 si es una sola
  //   imagen), n: fotogramas (por defecto cols × rows), w: ancho de la celda en px del juego (el alto, proporcional),
  //   ax, ay: punto de anclaje dentro de la celda (0 a 1; 0,5 y 0,5 = el centro), rot: gira hacia donde va el ataque
  //   (la imagen debe mirar a la derecha), stretch: se estira entre el origen y el final (rayos: el largo es la
  //   distancia y el alto, el grosor × hk), cap: [izq, der] (con stretch: fracciones del ancho de la celda que no se
  //   estiran, como la bola de salida y la punta del rayo; solo se estira el tramo del centro, y entonces ax es el punto
  //   de la celda que va en el origen), tile (con cap: el tramo del centro se repite a su tamaño en vez de estirarse,
  //   como los eslabones de una cadena; cada repetición se ajusta un poco para que quepa un número entero; con
  //   [y0, y1], solo esa franja de alto, y lo de encima y debajo se estira), reach (con
  //   cap: cuánto mide el rayo dibujado en cada momento, [[segundos, k], …] con k de 0 a 1: 0, su largo natural, la
  //   celda tal cual sin estirar; 1, el largo entero; entre medias, crece o mengua. Así los fotogramas en los que el
  //   ataque aún se forma, como un anillo o un dragón pequeño, no se deforman, y luego el rayo sale disparado hasta el
  //   final. El daño no cambia: es de golpe, al lanzarlo, en todo su largo), flip (con rot o stretch: si va hacia la
  //   izquierda, se voltea de arriba abajo, para que lo que tiene un lado de arriba, como un dragón, no salga boca abajo),
  //   mirror (sin rot: no gira, pero si va hacia la izquierda se voltea de lado; un impacto que mira hacia donde iba el
  //   proyectil y tiene un lado de arriba, como el mordisco del Misil de Tiburón de Agua con su chapoteo).
  //   Qué fotograma toca: phases = [[primero, último, segundos], …, [primero, último]] (fases seguidas; la última ocupa
  //   el resto de la vida de la parte; con un cuarto número, [primero, último, segundos, fps], esa fase va en bucle a
  //   esos fps; con segundos en negativo, −s, la fase dura hasta que a la parte le quedan s segundos de vida: así la
  //   última dura siempre s, aunque la vida cambie, como la de un proyectil, que sale donde su dibujo ya no toca a quien
  //   lo lanza y vive menos cuanto más largo es), fps (en bucle) o, sin nada, repartidos a lo largo de la vida de la parte }
  // la imagen de un diseño, si ya ha cargado (SS.img, js/dibujo.js: si falla la descarga, se vuelve a pedir al rato)
  function artImg(src) { const im = SS.img(src); return SS.imgOk(im) ? im : null; }
  // reach de un rayo (ver arriba) en el instante t: de un momento al siguiente, rápido al principio y suave al llegar
  function reachK(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
      const [t0, k0] = keys[i - 1], [t1, k1] = keys[i], u = Math.min(1, Math.max(0, (t - t0) / Math.max(1e-6, t1 - t0)));
      return k0 + (k1 - k0) * (1 - (1 - u) * (1 - u));
    }
    return keys[keys.length - 1][1];
  }
  // Pide de antemano las imágenes de todos los diseños que salen en partida (al empezar cada partida: js/game.js), para
  // que estén listas antes de lanzarlos por primera vez (antes se pedían al dibujarlos la primera vez)
  // (y, desde el 04-12-2026, se miden ya, fuera del hilo principal, las partes de las técnicas que salen del personaje:
  // measureArt; antes, al ofrecerse en la subida de nivel)
  SS.preloadAttackArt = () => {
    const each = (art, measure) => { for (const p in art || {}) if (art[p] && art[p].src) { SS.img(art[p].src); if (measure && (p === 'proj' || p === 'beam')) measureArt(art[p]); } };
    for (const id in SS.JUTSU) if (SS.JUTSU[id].prof && SS.JUTSU[id].ready) each(SS.JUTSU[id].art, true);
    for (const id in SS.ATTACKS) { const A = SS.ATTACKS[id]; if (A.ready) { each(A.art); for (const s in A.shots || {}) each(A.shots[s].art); } }
  };
  // Al entrar una técnica en la build (y las de inicio), sus imágenes se descodifican ya, fuera del hilo principal
  // (img.decode): si no, se descodificaban al dibujarla por primera vez, justo al cerrar la subida de nivel, y daba un
  // tirón (28-11-2026). id: de SS.JUTSU
  // Y se mide lo que ocupa de verdad el dibujo de lo que sale del personaje (sus proyectiles y su rayo: measureArt), para
  // que salga justo fuera de él
  SS.warmJutsuArt = (id) => {
    const J = SS.JUTSU[id]; if (!J) return;
    for (const p in J.art || {}) {
      const d = J.art[p]; if (!d || !d.src) continue;
      const im = SS.img(d.src), measure = p === 'proj' || p === 'beam' ? () => measureArt(d) : null;
      if (measure && SS.imgOk(im)) measure();
      if (im.decode) im.decode().then(() => { if (measure) measure(); }, () => {});
    }
  };
  function frameOf(d, n, o) {
    if (o.f !== undefined) return Math.min(n - 1, Math.max(0, o.f)); // (fotograma elegido por quien dibuja: las Invocaciones)
    const t = o.t || 0;
    if (d.phases) {
      let t0 = 0;
      for (let i = 0; i < d.phases.length; i++) {
        const [a, b, dur, fps] = d.phases[i], last = i === d.phases.length - 1;
        const D = last ? Math.max(0.001, (o.life || 1) - t0) : dur < 0 ? Math.max(0, (o.life || 1) + dur - t0) : dur;
        if (last || t < t0 + D) {
          if (fps) return Math.min(n - 1, a + (Math.floor(Math.max(0, t - t0) * fps) % (b - a + 1)));
          return Math.min(n - 1, a + Math.floor(Math.min(0.999, Math.max(0, (t - t0) / D)) * (b - a + 1)));
        }
        t0 += D;
      }
    }
    if (d.fps) return Math.floor(t * d.fps) % n;
    return Math.min(n - 1, Math.floor((o.k || 0) * n));
  }
  // Dibuja la parte `part` del diseño art en (x, y). o: t (segundos), life, k (avance de 0 a 1), a (dirección), len y w
  // (rayos), scale, alpha, f (un fotograma concreto, sin phases: lo elige quien dibuja, como las Invocaciones según lo
  // que hacen). Devuelve false si no hay diseño para esa parte (o aún no ha cargado): entonces, la provisional. (Unas
  // horas, la noche del 05-12-2026, dibujó también curvado, en tiras, para la Onda Cortante de Agua: se quitó con los
  // efectos de los barridos)
  function drawArt(ctx, art, part, x, y, o) {
    const d = art && art[part]; if (!d) return false;
    const im = artImg(d.src); if (!im) return false;
    const cols = d.cols || 1, rows = d.rows || 1, n = d.n || cols * rows, cw = im.naturalWidth / cols, chh = im.naturalHeight / rows;
    const fi = frameOf(d, n, o), sx = (fi % cols) * cw, sy = Math.floor(fi / cols) * chh;
    ctx.save();
    ctx.translate(x, y);
    if (o.alpha !== undefined) ctx.globalAlpha *= Math.max(0, o.alpha);
    if ((d.rot || d.stretch) && o.a) ctx.rotate(o.a);
    if (d.flip && o.a && Math.cos(o.a) < 0) ctx.scale(1, -1); // hacia la izquierda, volteado de arriba abajo: no sale boca abajo
    // mirror (sin rot): no gira, pero si va hacia la izquierda se voltea de lado (el mordisco del Misil de Tiburón de Agua: mira
    // hacia donde iba y el chapoteo sigue saliendo hacia arriba)
    if (d.mirror && !d.rot && o.a !== undefined && Math.cos(o.a) < 0) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    // Lanzada en su nivel máximo (artMax): desde la celda ya reducida y con su borde blanco (outlinedCell); sin ella (o
    // si aún no está hecha), desde la hoja. blit: un trozo de la celda (bx, by, bw, bh, en px de la celda) en (dx, dy,
    // dw, dh) (px del juego); con borde, los trozos que tocan el contorno de la celda se alargan lo que mide el borde
    let ol = null;
    const blit = (bx, by, bw, bh, dx, dy, dw, dh) => {
      if (!ol) { ctx.drawImage(im, sx + bx, sy + by, bw, bh, dx, dy, dw, dh); return; }
      const T = ol.T, kx = dw / (bw * ol.fx), ky = dh / (bh * ol.fy); // px del juego por px del lienzo con borde
      let X = T + bx * ol.fx, Y = T + by * ol.fy, W = bw * ol.fx, H = bh * ol.fy;
      if (bx <= 0.01) { X -= T; W += T; dx -= T * kx; dw += T * kx; }
      if (bx + bw >= cw - 0.01) { W += T; dw += T * kx; }
      if (by <= 0.01) { Y -= T; H += T; dy -= T * ky; dh += T * ky; }
      if (by + bh >= chh - 0.01) { H += T; dh += T * ky; }
      ctx.drawImage(ol.cv, X, Y, W, H, dx, dy, dw, dh);
    };
    // (f: px de la pantalla por px de la celda a los que se dibuja; con ellos se hace la celda con borde)
    const withOl = (f) => { if (artMax) ol = outlinedCell(im, d.src + '#' + fi, sx, sy, cw, chh, f); };
    if (d.stretch) {
      const h = (o.w || 10) * (d.hk || 1); let L = o.len || 0;
      if (d.cap) {
        // en tres tramos: los extremos (cap) mantienen su proporción y solo se estira (o se repite, con tile) el del
        // centro; el punto ax de la celda va en el origen (lo de antes queda detrás). Si el rayo es más corto que los
        // extremos, se encogen. o.cont: tramo que sigue a otro (rebote): sin el extremo de salida
        const s = h / chh, ax = o.cont ? d.cap[0] * cw : (d.ax || 0) * cw, l = d.cap[0] * cw, r = d.cap[1] * cw;
        if (d.reach) { const nat = (cw - ax) * s; if (L > nat) L = nat + (L - nat) * reachK(d.reach, o.t || 0); } // crece desde su largo natural
        const need = (l - ax + r) * s, k = need > L ? L / Math.max(0.001, need) : 1;
        const x0 = -ax * s * k, xm = x0 + l * s * k, rw = r * s * k, mw = Math.max(0, L - rw - xm), mc = cw - l - r;
        withOl(s * k * artRs);
        if (!o.cont) blit(0, 0, l, chh, x0, -h / 2, l * s * k, h);
        if (d.tile) { // repetido a su tamaño: tantas veces como quepan (cada una, ajustada para que encajen justas)
          // tile: [y0, y1] (fracciones del alto): solo se repite esa franja (la cadena) y lo de encima y debajo (brillos,
          // destellos) se estira, para que no salga repetido como un peine
          const [b0, b1] = Array.isArray(d.tile) ? d.tile : [0, 1], n = Math.max(1, Math.round(mw / Math.max(0.001, mc * s * k))), tw = mw / n;
          if (b0 > 0) blit(l, 0, mc, b0 * chh, xm - 0.3, -h / 2, mw + 0.6, b0 * h);
          if (b1 < 1) blit(l, b1 * chh, mc, (1 - b1) * chh, xm - 0.3, -h / 2 + b1 * h, mw + 0.6, (1 - b1) * h);
          for (let i = 0; i < n; i++) blit(l, b0 * chh, mc, (b1 - b0) * chh, xm + i * tw - 0.3, -h / 2 + b0 * h, tw + 0.6, (b1 - b0) * h);
        } else blit(l, 0, mc, chh, xm - 0.3, -h / 2, mw + 0.6, h); // solapa un poco: sin costuras
        blit(cw - r, 0, r, chh, L - rw, -h / 2, rw, h);
      } else { withOl((h / chh) * artRs); blit(0, 0, cw, chh, 0, -h / 2, L, h); }
    } else {
      const w = (d.w || 16) * (o.scale || 1), h = (w * chh) / cw, x0 = -(d.ax === undefined ? 0.5 : d.ax) * w, y0 = -(d.ay === undefined ? 0.5 : d.ay) * h;
      withOl((w / cw) * artRs);
      blit(0, 0, cw, chh, x0, y0, w, h);
    }
    ctx.restore();
    return true;
  }
  // ---- Borde blanco de las técnicas lanzadas en su nivel máximo (28-11-2026, a petición) ----
  // La celda del fotograma reducida a su tamaño en la pantalla (f px por px de la celda) con su silueta en blanco
  // ensanchada T px por detrás (T: un píxel del juego, como el borde rojo de los enemigos). La silueta es solo lo que
  // es bastante opaco (OL_ALPHA): los brillos suaves de alrededor no se vuelven una mancha blanca. Se hacen la primera
  // vez que se dibujan, como mucho OL_BUDGET ms por fotograma (si no da tiempo, ese fotograma va sin borde: así no da
  // tirones al llegar al nivel máximo), y se guardan los últimos OL_MAX. artMax / artRs: los pone el dibujo de las
  // técnicas del jugador (ver abajo, tras PLAYER) con el `max` de lo que dibuja y la resolución de la partida.
  let artMax = false, artRs = 1, olFrame = -1, olSpent = 0;
  const OL = new Map(), OL_MAX = 300, OL_BUDGET = 3, OL_ALPHA = 100;
  const cvOf = (w, h, read) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
  function outlinedCell(im, key, sx, sy, cw, chh, f) {
    const W = Math.max(1, Math.round(cw * f)), H = Math.max(1, Math.round(chh * f)), T = Math.max(1, Math.round(artRs)), k = key + '@' + W + 'x' + H + ':' + T;
    let c = OL.get(k); if (c) return c;
    if (olSpent > OL_BUDGET || W * H > 1200 * 1200) return null;
    const t0 = performance.now();
    // la celda, reducida por mitades (sin perder detalle) hasta W × H
    let src = im, x0 = sx, y0 = sy, sw = cw, sh = chh;
    while (sw >= W * 2 && sh >= H * 2) { const [t, x] = cvOf(Math.ceil(sw / 2), Math.ceil(sh / 2)); x.imageSmoothingQuality = 'high'; x.drawImage(src, x0, y0, sw, sh, 0, 0, t.width, t.height); src = t; x0 = 0; y0 = 0; sw = t.width; sh = t.height; }
    const [cell, cx] = cvOf(W, H, true); cx.imageSmoothingQuality = 'high'; cx.drawImage(src, x0, y0, sw, sh, 0, 0, W, H);
    // su silueta (lo bastante opaco), en blanco
    const px = cx.getImageData(0, 0, W, H), m = px.data, [sil, sx2] = cvOf(W, H), mk = sx2.createImageData(W, H), md = mk.data;
    for (let i = 3; i < m.length; i += 4) if (m[i] > OL_ALPHA) { md[i - 3] = md[i - 2] = md[i - 1] = 255; md[i] = 255; }
    sx2.putImageData(mk, 0, 0);
    // ensanchada T px, primero a lo ancho y luego a lo alto; sin lo de dentro (solo el anillo de fuera: debajo de lo
    // semitransparente del dibujo, como un brillo, no se ve blanco) y la celda encima
    const [wide, wx] = cvOf(W + 2 * T, H); for (let i = 0; i <= 2 * T; i++) wx.drawImage(sil, i, 0);
    const [out, ox] = cvOf(W + 2 * T, H + 2 * T); for (let j = 0; j <= 2 * T; j++) ox.drawImage(wide, 0, j);
    ox.globalCompositeOperation = 'destination-out'; ox.drawImage(sil, T, T); ox.globalCompositeOperation = 'source-over';
    ox.drawImage(cell, T, T);
    c = { cv: out, T, fx: W / cw, fy: H / chh };
    if (OL.size >= OL_MAX) OL.delete(OL.keys().next().value);
    OL.set(k, c);
    olSpent += performance.now() - t0;
    return c;
  }
  // escala para que la parte ocupe un diámetro de 2r (círculos que se ajustan a su radio)
  // rw (opcional): qué parte del ancho de la celda ocupa ese diámetro (el anillo o la cúpula de un diseño que no llena su
  // celda: así lo que se ve mide lo que golpea)
  const fit = (art, part, r) => (art && art[part] && art[part].w ? (r * 2) / (art[part].w * (art[part].rw || 1)) : 1);
  // ---- formas provisionales (mientras no hay diseño) ----
  function orb(ctx, x, y, r, col, a, len) {
    ctx.save(); ctx.translate(x, y); if (a) ctx.rotate(a);
    ctx.fillStyle = col;
    ctx.globalAlpha *= 0.3; ctx.beginPath(); ctx.ellipse(-(len || 0) * 0.35, 0, r * 1.7 + (len || 0) * 0.5, r * 1.5, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha /= 0.3; ctx.beginPath(); ctx.ellipse(0, 0, r + (len || 0) * 0.25, r, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(r * 0.2, -r * 0.15, r * 0.45 + (len || 0) * 0.1, r * 0.4, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function disc(ctx, x, y, r, col, alpha, edge) {
    ctx.save(); ctx.globalAlpha *= Math.max(0, alpha);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    if (edge) { ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 2.2); ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r - 0.5), 0, TAU); ctx.stroke(); }
    ctx.restore();
  }
  function beam(ctx, x1, y1, x2, y2, w, col, alpha) {
    ctx.save(); ctx.lineCap = 'round';
    ctx.globalAlpha *= Math.max(0, alpha) * 0.45; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.globalAlpha = Math.max(0, alpha); ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, w * 0.18); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }
  // chispazo al impactar (común a los proyectiles)
  function spark(ctx, x, y, k, col) { disc(ctx, x, y, 3 + k * 7, col, (1 - k) * 0.55, '#ffffff'); }

  // ================= ESTADÍSTICAS DEL JUGADOR =================
  // Las del perfil A al nivel lvl, con las del personaje y sus pasivas (S); own: números propios del ataque con nombre;
  // cat: su categoría (11-12-2026, js/data/categorias.js): su daño va × el Ataque del personaje (Física) o su Ataque
  // Mágico (Mágica); sin categoría, × la media de los dos (S.dmg, el Daño de antes).
  // Ninguna técnica se lanza más de una vez cada MIN_CD s: solo un seguro para que el navegador no se ahogue (20 por
  // segundo; con Manos ágiles a su tope, 50, la más rápida va a ~0,1 s: no se llega). Hasta el 21-11-2026 era 0,18 s
  const MIN_CD = 0.05;
  function stats(A, lvl, S, own, cat) {
    const b = Object.assign({}, A.base, own || {}), add = { n: 0, cast: 0, dmg: 0, len: 0, w: 0, area: 0, bounce: 0, spd: 0, seek: 0, dur: 0, atk: 0, jump: 0, rot: 0, size: 0, pull: 0, pierce: 0 };
    for (let i = 0; i < Math.min(lvl, A.levels.length); i++) for (const k in A.levels[i]) add[k] += A.levels[i][k];
    const s = Object.assign({}, b);
    s.n = (b.n || 1) + add.n;
    s.cd = Math.max(MIN_CD, (b.cd / (1 + add.cast)) / (S.cast || 1));
    s.dmg = b.dmg * (1 + add.dmg) * (SS.catMul ? SS.catMul(S, cat) : S.dmg || 1);
    if (b.len) s.len = b.len * (1 + add.len);
    if (b.w) s.w = b.w * (1 + add.w) * (S.area || 1);
    if (b.r) s.r = b.r * (1 + add.area) * (S.area || 1);
    if (b.spd) s.spd = b.spd * (1 + add.spd);
    if (b.seek) s.seek = b.seek * (1 + add.seek);
    if (b.dur) s.dur = b.dur * (1 + add.dur);
    if (b.rate) s.rate = b.rate / (1 + add.atk);
    if (b.jump) s.jump = b.jump * (1 + add.jump);
    if (b.rot) s.rot = b.rot * (1 + add.rot); // (velocidad de rotación de las Armas orbitales)
    if (b.size) s.size = b.size * (1 + add.size); // (tamaño de lo que golpea; solo lo mejoran las Armas orbitales)
    if (b.pull) s.pull = b.pull * (1 + add.pull); // (fuerza de atracción del Ataque en círculo a distancia)
    s.bounce = (b.bounce || 0) + add.bounce;
    // (enemigos que atraviesa antes de detenerse: solo los perfiles que lo llevan en su base, el Proyectil recto)
    if (b.pierce !== undefined) s.pierce = b.pierce + add.pierce;
    return s;
  }
  // altura del cuerpo de un objetivo (los proyectiles le apuntan ahí)
  const bodyY = (e) => e.y - (e.boss ? e.body : 13);

  // ---- Las técnicas salen fuera del cuerpo de quien las lanza (28-11-2026, a petición: que no tapen al personaje) ----
  // Su cuerpo: una elipse alrededor de su dibujo en reposo (centrada a media altura; semiejes, la mitad de su ancho y de
  // su alto más BODY_PAD px). Igual para los clones del Kage Bunshin, que son su mismo dibujo.
  const BODY_PAD = 2;
  function bodyOf(G) {
    const P = G.P, set = P.set; if (P._body && P._body.set === set) return P._body;
    let top = 54, w = 26; const f = set && set.anims.idle && set.anims.idle.f[0];
    if (f) { top = f.ay / set.k; w = f.w / set.k; }
    return (P._body = { set, cy: top / 2, rx: w / 2 + BODY_PAD, ry: top / 2 + BODY_PAD });
  }
  // Distancia desde (x0, y0) en la dirección a a la que se sale de la elipse B (centrada en bx, by) ensanchada m px
  function exitDist(bx, by, B, x0, y0, a, m) {
    const A2 = (B.rx + m) ** 2, B2 = (B.ry + m) ** 2, c = Math.cos(a), s = Math.sin(a), dx = x0 - bx, dy = y0 - by;
    const qa = (c * c) / A2 + (s * s) / B2, qb = 2 * ((dx * c) / A2 + (dy * s) / B2), qc = (dx * dx) / A2 + (dy * dy) / B2 - 1;
    const disc = qb * qb - 4 * qa * qc; if (disc <= 0) return 0;
    return Math.max(0, (-qb + Math.sqrt(disc)) / (2 * qa));
  }
  // Lo que ocupa el dibujo de una parte de su diseño alrededor de su punto, en px del juego: back, lo que queda detrás en
  // la dirección en la que va (las que giran: su celda por detrás del anclaje); side, lo que sobresale a los lados (las
  // que no giran, en todas direcciones). Sin diseño (o mientras carga su imagen, la celda cuadrada), la forma provisional
  // (De su dibujo cuenta lo que ocupa de verdad: measureArt, d._bb; mientras no está medido, la celda entera.) Lo que va
  // detrás y a los lados se cubre con una cápsula: el círculo de radio side, desde back − side por detrás del punto
  function extentOf(art, part) {
    const d = art && art[part]; if (!d) return { back: 6, side: 4 };
    const im = artImg(d.src), w = d.w || 16, h = im ? w * ((im.naturalHeight / (d.rows || 1)) / (im.naturalWidth / (d.cols || 1))) : w;
    const ax = d.ax === undefined ? 0.5 : d.ax, ay = d.ay === undefined ? 0.5 : d.ay, [x0, y0, x1, y1] = d._bb || [0, 0, 1, 1];
    const up = Math.max(0, ay - y0) * h, down = Math.max(0, y1 - ay) * h, left = Math.max(0, ax - x0) * w, right = Math.max(0, x1 - ax) * w;
    if (d.rot) return { back: left, side: Math.max(up, down) };
    return { back: 0, side: Math.max(left, right, up, down) };
  }
  // Lo del rayo (Ataque distante en línea) por detrás de su origen: su tramo de salida (cap) a la escala de su grosor w
  function beamExtent(art, w) {
    const d = art && art.beam, im = d && artImg(d.src); if (!d || !im) return { back: w / 2, side: w / 2 };
    const h = w * (d.hk || 1), cw = im.naturalWidth / (d.cols || 1), chh = im.naturalHeight / (d.rows || 1), [x0, y0, , y1] = d._bb || [0, 0, 1, 1];
    return { back: Math.max(0, (d.ax || 0) - x0) * cw * (h / chh), side: Math.max(0.5 - y0, y1 - 0.5) * h };
  }
  // A qué distancia de (x0, y0), en la dirección a, sale una técnica de P (el personaje o su clon) para que su dibujo
  // (ext: extentOf) no le toque, por LAUNCH_K: 18-12-2026, Sergio: «probar a que los ataques salgan más pegados al
  // personaje» → a la mitad de esa distancia (su dibujo puede pisar un poco el borde del personaje al salir)
  const LAUNCH_K = 0.5;
  function launchDist(G, P, x0, y0, a, ext) { const B = bodyOf(G); return LAUNCH_K * (exitDist(P.x, P.y - B.cy, B, x0, y0, a, ext.side) + Math.max(0, ext.back - ext.side)); }
  // Mide lo que ocupa de verdad el dibujo de una parte (lo bastante opaco, en todos sus fotogramas juntos), en
  // fracciones de su celda: d._bb = [x0, y0, x1, y1] (null si no se pudo). Una vez, al entrar la técnica en la build o
  // mientras se elige (SS.warmJutsuArt): las celdas traen márgenes transparentes y, sin medir, saldría más lejos
  // Desde el 04-12-2026 se mide fuera del hilo principal: hacerlo aquí (dibujar la imagen entera y leer sus píxeles)
  // costaba unos 20 ms justo al abrirse la subida de nivel. Lo hace un Worker con OffscreenCanvas, que pide la imagen por
  // su cuenta; mientras tanto, la parte cuenta como sin medir (la celda entera), igual que antes de medirla. Sin Worker
  // (o si falla), aquí, como antes. Al empezar cada partida se miden todas (SS.preloadAttackArt)
  // lo que ocupa (alfa > 60) en todos los fotogramas juntos, en fracciones de la celda; null si no hay nada (la usan el
  // Worker y measureHere: que sea la misma cuenta)
  function scanBB(px, W, H, cols, rows, n) {
    const cw = W / cols, ch = H / rows;
    let bx0 = Infinity, by0 = Infinity, bx1 = -1, by1 = -1;
    for (let f = 0; f < n; f++) {
      const ox = Math.floor((f % cols) * cw), oy = Math.floor(Math.floor(f / cols) * ch), cwi = Math.floor(cw), chi = Math.floor(ch);
      for (let yy = 0; yy < chi; yy++) {
        const row = ((oy + yy) * W + ox) * 4;
        for (let xx = 0; xx < cwi; xx++) if (px[row + xx * 4 + 3] > 60) { if (xx < bx0) bx0 = xx; if (xx > bx1) bx1 = xx; if (yy < by0) by0 = yy; if (yy > by1) by1 = yy; }
      }
    }
    return bx1 >= 0 ? [bx0 / cw, by0 / ch, (bx1 + 1) / cw, (by1 + 1) / ch] : null;
  }
  let bbW = null, bbSeq = 0; const bbWait = new Map();
  function bbWorker() {
    if (bbW !== null) return bbW;
    bbW = false;
    try {
      if (!window.Worker || !window.OffscreenCanvas || !window.fetch || location.protocol === 'file:') return bbW;
      const code = 'const scanBB = ' + scanBB.toString() + ';\n'
        + 'onmessage = async (e) => { const { id, url, cols, rows, n } = e.data; try {'
        + ' const bmp = await createImageBitmap(await (await fetch(url)).blob()); const W = bmp.width, H = bmp.height;'
        + " const c = new OffscreenCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0); bmp.close();"
        + ' postMessage({ id, ok: true, bb: scanBB(x.getImageData(0, 0, W, H).data, W, H, cols, rows, n) });'
        + ' } catch (err) { postMessage({ id, ok: false }); } };';
      bbW = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
      bbW.onmessage = (e) => { const cb = bbWait.get(e.data.id); bbWait.delete(e.data.id); if (cb) cb(e.data); };
    } catch (e) { bbW = false; }
    return bbW;
  }
  function measureArt(d) {
    if (!d || d._bb !== undefined || !d.src) return;
    const cols = d.cols || 1, rows = d.rows || 1, n = d.n || cols * rows, w = bbWorker();
    if (w) {
      d._bb = null; // (pedida: no se vuelve a pedir; hasta que llegue, la celda entera)
      const id = ++bbSeq;
      bbWait.set(id, (r) => { if (r.ok) d._bb = r.bb; else measureHere(d, cols, rows, n); });
      w.postMessage({ id, url: new URL(d.src, location.href).href, cols, rows, n });
      return;
    }
    const im = artImg(d.src); if (!im) return;
    d._bb = null;
    measureHere(d, cols, rows, n);
  }
  function measureHere(d, cols, rows, n) {
    const im = artImg(d.src); if (!im) return;
    try {
      const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      d._bb = scanBB(x.getImageData(0, 0, W, H).data, W, H, cols, rows, n);
    } catch (e) { d._bb = null; }
  }
  // Un proyectil que sale lejos de quien lo lanza golpea al salir a lo que haya entre (x0, y0) y donde aparece, como si
  // lo hubiera recorrido (del más cercano al más lejano; si no atraviesa, solo al primero, y se acaba ahí): así los
  // enemigos pegados al personaje siguen recibiendo. Si una meseta lo corta antes, se acaba en ella. (propsFree: los
  // elementos pequeños que se rompen, la hierba y demás, no le gastan perforación: el Proyectil recto los rompe y sigue)
  function sweepOut(G, p, x0, y0) {
    const h = p.h === undefined ? 12 : p.h, clip = G.world.rayClip(x0, y0 + h, p.x, p.y + h);
    if (clip < 1) { if (G.golpeTope) G.golpeTope(G.world.tope, p.hit); p.x = x0 + (p.x - x0) * clip; p.y = y0 + (p.y - y0) * clip; p.life = 0; G.choque(p.x, p.y + (p.vy > 0 ? h : 0), p.color); }
    const L = Math.hypot(p.x - x0, p.y - y0); if (L < 0.5) return;
    const list = [];
    G.query((x0 + p.x) / 2, (y0 + p.y) / 2, L / 2 + p.r, (e) => {
      const rr = p.r + e.r * (e.boss ? 1.6 : 1), ey = e.y - (e.boss ? e.body : 13);
      if (segDist(e.x, ey, x0, y0, p.x, p.y) <= rr) list.push({ d: ((e.x - x0) * (p.x - x0) + (ey - y0) * (p.y - y0)) / L, e });
    });
    if (!list.length) return;
    list.sort((u, v) => u.d - v.d);
    const ux = (p.x - x0) / L, uy = (p.y - y0) / L, ex = p.x, ey0 = p.y;
    for (const { d, e } of list) {
      if (p.hit.has(e)) continue;
      p.hit.add(e);
      // (el impacto, donde le alcanza)
      p.x = x0 + ux * Math.max(0, d); p.y = y0 + uy * Math.max(0, d);
      if (p.onHit) p.onHit(G, p, e); else G.hitEnemy(e, p.dmg, { src: p.src, tipo: p.tipo });
      if (p.pierce !== undefined && !(e.prop && (p.propsFree || e.p.def.blanda)) && --p.pierce < 0) { p.life = 0; return; } // (se acaba ahí: su impacto, en onEnd)
      p.x = ex; p.y = ey0;
    }
  }
  // Dónde estará el enemigo e dentro de T s si sigue andando como ahora (su paso, e.vx y e.vy, de js/game.js): en línea
  // recta, pero si va hacia el jugador, sin pasar de donde se para a golpearle (AHEAD_STOP px de él)
  const AHEAD_STOP = 24;
  function ahead(G, e, T) {
    const vx = e.vx || 0, vy = e.vy || 0, v = Math.hypot(vx, vy);
    if (!v || T <= 0) return [e.x, e.y];
    const ux = vx / v, uy = vy / v, dx = G.P.x - e.x, dy = G.P.y - e.y, d = Math.hypot(dx, dy) || 1;
    let L = v * T;
    if ((dx * ux + dy * uy) / d > 0.5) L = Math.min(L, Math.max(0, d - AHEAD_STOP));
    return [e.x + ux * L, e.y + uy * L];
  }
  // lo que llevan los proyectiles y efectos de una técnica J: con qué perfil se dibujan, su diseño, su color, a qué
  // técnica se apunta su daño (estadísticas y resultados) y max: si se lanzó en su nivel máximo (castMax, lo pone
  // SS.Weapons mientras la lanza): entonces se dibuja con un borde blanco (ver drawArt; 28-11-2026). tipo: el de la
  // técnica (tabla de tipos, js/data/tipos.js), que llevan sus golpes a hitEnemy (también los de los clones del Kage
  // Bunshin, que la lanzan con otro src)
  let castMax = false;
  const tag = (J, part) => ({ prof: J.prof, part, src: J.id, tipo: J.tipo, art: J.art, color: J.color, max: castMax });

  // ================= PERFILES =================
  const A = {};

  // ---------- JUGADOR · Proyectil recto ----------
  // Proyectil que va recto hacia el enemigo más cercano y se detiene en el primer enemigo al que golpea (desde el
  // 11-12-2026, a petición de Sergio; antes atravesaba a todos en todos sus niveles). pierce: los enemigos que atraviesa
  // antes de detenerse (0 al empezar; +1 en el nivel 4 y +2 más en el 5: atraviesa a 3 y se detiene en el 4.º; la Unión
  // Diabólica suma otros 2, ver addProj en js/game.js). Los edificios lo paran igual. 1 → 3 → 5 proyectiles: los nuevos salen en diagonal,
  // abiertos en cono alrededor del primero, y se van separando a medida que avanzan (spread: radianes entre uno y el
  // siguiente; 0,16, un 20 % más juntos que los 0,2 de antes). size: radio con el que golpea.
  // range: distancia de activación (se lanza si hay un enemigo a esa distancia como mucho) · reach: hasta dónde llega.
  // (Tuvo puntería automática, que se quitó: van rectos.)
  A.recto = {
    name: 'Proyectil recto', who: 'jugador', tag: 'Proyectil', color: '#ffb43a', gesture: true,
    desc: 'Un proyectil recto hacia el enemigo más cercano que se detiene en el primer enemigo al que golpea; con las mejoras, más proyectiles abiertos en cono que atraviesan enemigos.',
    base: { dmg: 12, cd: 1.2, n: 1, spd: 210, range: 390, reach: 510, size: 4, spread: 0.16, pierce: 0 }, // (range y reach: +50 %, antes 260 y 340)
    levels: [{}, { n: 2 }, { cast: 0.1 }, { n: 2, pierce: 1 }, { dmg: 0.25, pierce: 2 }],
    t: [
      'Lanza un proyectil recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
      '+2 proyectiles, que salen en diagonal formando un cono (3 en total).',
      '+10% de velocidad de lanzamiento.',
      '+2 proyectiles en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
      '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
    ],
    parts: { proj: 'el proyectil en vuelo, durante todo su recorrido (mirando a la derecha: gira hacia donde va)', hit: 'el impacto al dar a un enemigo' },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P, y0 = P.y - 12, T = G.nearest(P.x, P.y, s.range); if (!T) return false;
      // hacia el enemigo más cercano o, apuntando con el ratón (Ajustes → Accesibilidad; los clones, no), hacia el ratón
      const M = !s.from && G.mouseAim ? G.mouseAim() : null;
      const a0 = M ? Math.atan2(M.y - y0, M.x - P.x) : Math.atan2(bodyY(T) - y0, T.x - P.x), ext = extentOf(J.art, 'proj');
      if (!s.from) G.aim(M ? M.x : T.x, M ? M.y : T.y); // el personaje se gira hacia donde dispara
      for (let i = 0; i < s.n; i++) {
        // sale donde su dibujo ya no toca a quien lo lanza (antes, a 6 px de él) y llega igual de lejos; lo de en medio
        // lo golpea al salir (sweepOut)
        const a = a0 + (i - (s.n - 1) / 2) * s.spread, t = Math.max(6, launchDist(G, P, P.x, y0, a, ext));
        const p = G.addProj(Object.assign(tag(J, 'proj'), { x: P.x + Math.cos(a) * t, y: y0 + Math.sin(a) * t, a, vx: Math.cos(a) * s.spd, vy: Math.sin(a) * s.spd,
          r: s.size, dmg: s.dmg, life: Math.max(0.05, (s.reach - t) / s.spd), h: 12, pierce: s.pierce || 0, propsFree: true, onHit: pierceHit }));
        sweepOut(G, p, P.x, y0);
      }
      return true; // (su sonido, el de lanzar técnicas: castSfx, en SS.Weapons)
    },
    draw(G, ctx, o, cx, cy) {
      const x = o.x - cx, y = o.y - cy, art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'proj') { if (!drawArt(ctx, art, 'proj', x, y, { t: o.t, life: o.life, a: o.a })) orb(ctx, x, y, 2.6, col, o.a, 6); }
      else if (o.part === 'hit') { const k = o.t / o.life; if (!drawArt(ctx, art, 'hit', x, y, { k, t: o.t, life: o.life })) spark(ctx, x, y, k, col); }
    },
  };

  // ---------- JUGADOR · Ataque distante en línea ----------
  // Un rayo en forma de cilindro hacia delante (hacia el enemigo más cercano): aparece entero de golpe y daña una vez a
  // todos los enemigos que atraviesa. Los edificios lo cortan. Mientras se ve, va pegado a quien lo lanza: si se mueve,
  // el rayo se mueve con él (no se queda flotando donde salió). Con rebote, desde el último enemigo alcanzado salta al
  // enemigo más cercano que aún no ha tocado (a 60% de su distancia como mucho), tantas veces como rebotes.
  A.linea = {
    name: 'Ataque distante en línea', who: 'jugador', tag: 'Línea', color: '#5ad8ff', gesture: true,
    desc: 'Un rayo en línea recta hacia delante que atraviesa a todos los enemigos; con la última mejora, rebota entre ellos.',
    // len: su largo (antes 110); se lanza si hay un enemigo a len + 15 px como mucho (antes len + 10): los dos, +50 %
    base: { dmg: 16, cd: 1.8, len: 165, w: 9, life: 0.3 },
    levels: [{ cast: 0.1 }, { len: 0.3 }, { w: 0.1 }, { dmg: 0.25 }, { bounce: 2 }],
    t: [
      'Dispara un rayo en línea recta que atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
      '+30% de distancia de ataque.',
      '+10% de grosor del rayo.',
      '+25% de potencia.',
      'El rayo rebota entre enemigos (2 rebotes).',
    ],
    parts: { beam: 'el cuerpo del rayo (se estira de un extremo al otro; mirando a la derecha)', start: 'el destello de salida', end: 'el impacto en el extremo' },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P, T0 = G.nearest(P.x, P.y, s.len + 15); if (!T0) return false;
      // apuntando con el ratón (Ajustes → Accesibilidad; los clones, no), hacia el ratón en vez de al más cercano
      // (el rayo se dibuja 12 px sobre el suelo: para que pase por el ratón, se apunta al suelo 12 px por debajo)
      const M = !s.from && G.mouseAim ? G.mouseAim() : null, T = M ? { x: M.x, y: M.y + 12 } : T0;
      if (!s.from) G.aim(T.x, T.y, Math.max(0.35, s.life)); // se gira hacia el rayo y sigue mirándolo mientras se ve
      const hit = new Set(), segs = [];
      // un tramo del rayo: desde (x, y) (suelo) en la dirección a, de largo L; daña a todos los que atraviesa
      const shoot = (x, y, a, L0) => {
        const cl = G.world.rayClip(x, y, x + Math.cos(a) * L0, y + Math.sin(a) * L0), L = Math.max(8, L0 * cl), x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L;
        if (cl < 1 && G.golpeTope) G.golpeTope(G.world.tope, hit); // (una roca grande que lo para: le cuenta un golpe)
        let last = null, far = -1;
        G.query((x + x2) / 2, (y + y2) / 2, L / 2 + s.w, (e) => {
          if (hit.has(e) || segDist(e.x, e.y, x, y, x2, y2) > s.w / 2 + e.r) return;
          hit.add(e); G.hitEnemy(e, s.dmg, { src: J.id, tipo: J.tipo });
          const along = (e.x - x) * Math.cos(a) + (e.y - y) * Math.sin(a); if (along > far) { far = along; last = e; }
        });
        segs.push([x, y - 12, x2, y2 - 12]);
        if (cl < 1) G.choque(x2, y2 - (Math.sin(a) > 0 ? 0 : 12), J.color); // (un muro lo corta: choca con él)
        return last;
      };
      let from = shoot(P.x, P.y, Math.atan2(T.y - P.y, T.x - P.x), s.len);
      for (let b = 0; b < s.bounce && from; b++) {
        let nx = null, nd = (s.len * 0.6) ** 2;
        G.query(from.x, from.y, s.len * 0.6, (e) => { if (hit.has(e) || e.chest || e.prop || !G.vista(from.x, from.y, e.x, e.y)) return; const d = (e.x - from.x) ** 2 + (e.y - from.y) ** 2; if (d < nd) { nd = d; nx = e; } });
        if (!nx) break;
        from = shoot(from.x, from.y, Math.atan2(nx.y - from.y, nx.x - from.x), Math.sqrt(nd) + 6);
      }
      // su dibujo empieza donde ya no toca a quien lo lanza (28-11-2026; el daño, igual: desde él), sin pasar de casi
      // todo su largo
      const s0 = segs[0];
      if (s0) {
        const a = Math.atan2(s0[3] - s0[1], s0[2] - s0[0]), L = Math.hypot(s0[2] - s0[0], s0[3] - s0[1]);
        const t = Math.min(launchDist(G, P, s0[0], s0[1], a, beamExtent(J.art, s.w)), Math.max(0, L - 12));
        s0[0] += Math.cos(a) * t; s0[1] += Math.sin(a) * t;
      }
      // px, py: dónde estaba quien lo lanza; el rayo va pegado a él mientras dura (se dibuja desplazado lo que se haya
      // movido). from: quien lo lanza si no es el personaje (un clon del Kage Bunshin)
      G.addFx(Object.assign(tag(J, 'beam'), { type: 'atk', segs, w: s.w, x: 0, y: 0, px: P.x, py: P.y, from: s.from, life: s.life }));
      return true; // (su sonido, el de lanzar técnicas: castSfx, en SS.Weapons)
    },
    draw(G, ctx, o, cx, cy) {
      if (o.part !== 'beam') return;
      // sigue a quien lo lanzó: todo el rayo (rebotes incluidos) se mueve con él, sin cambiar de dirección
      const who = o.from || G.P; if (o.px !== undefined && who) { cx -= who.x - o.px; cy -= who.y - o.py; }
      const art = o.art || this.art, col = o.color || this.color, k = o.t / o.life, al = 1 - k * k, w = o.w * (1 - k * 0.5);
      // con diseño, sus fotogramas ya llevan cómo se forma y se apaga: grosor entero y solo se desvanece al final
      const aw = o.w, aal = Math.min(1, (1 - k) / 0.15);
      o.segs.forEach(([x1, y1, x2, y2], i) => {
        const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
        if (!drawArt(ctx, art, 'beam', x1 - cx, y1 - cy, { t: o.t, life: o.life, k, a, len, w: aw, alpha: aal, cont: i > 0 })) beam(ctx, x1 - cx, y1 - cy, x2 - cx, y2 - cy, w, col, al);
        drawArt(ctx, art, 'end', x2 - cx, y2 - cy, { k, a });
      });
      const s0 = o.segs[0]; if (s0) drawArt(ctx, art, 'start', s0[0] - cx, s0[1] - cy, { k, a: Math.atan2(s0[3] - s0[1], s0[2] - s0[0]) });
    },
  };

  // ---------- JUGADOR · Ataque en círculo bajo el jugador ----------
  // Cada cierto tiempo aparece un círculo bajo los pies del jugador (le sigue mientras dura) que daña una vez y aparta a
  // los enemigos que están dentro. Solo se lanza si hay alguno dentro. (Sus mejoras son provisionales.)
  A.circulo = {
    name: 'Ataque en círculo bajo el jugador', who: 'jugador', tag: 'Área', color: '#b07aff',
    desc: 'Un círculo bajo tus pies que daña y aparta a los enemigos que están dentro.',
    base: { dmg: 26, cd: 2.2, r: 38, life: 0.45 }, // (dmg 26 desde el 15-12-2026, equilibrio del juego entero: ver README; antes, 14)
    levels: [{}, { area: 0.15 }, { cast: 0.1 }, { area: 0.15 }, { dmg: 0.25 }],
    t: [
      'Cada pocos segundos, un círculo bajo tus pies daña y aparta a los enemigos que están dentro.',
      '+15% de área.',
      '+10% de velocidad de lanzamiento.',
      '+15% de área.',
      '+25% de potencia.',
    ],
    parts: { ring: 'el círculo en el suelo, visto desde arriba (centrado; se ajusta al radio)' },
    art: {},
    fire(G, s, J) {
      // (12-12-2026: no a través de los muros, como todos los golpes de área: ver vista en js/game.js)
      const P = s.from || G.P, list = G.enemiesIn(P.x, P.y, s.r).filter((e) => G.vista(P.x, P.y, e.x, e.y)); if (!list.length) return false;
      for (const e of list) G.hitEnemy(e, s.dmg, { src: J.id, tipo: J.tipo });
      G.addFx(Object.assign(tag(J, 'ring'), { type: 'atk', x: P.x, y: P.y, r: s.r, life: s.life, under: true, update: (g, f) => { const o = s.from || g.P; f.x = o.x; f.y = o.y; } }));
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, col = o.color || this.color, k = o.t / o.life, x = o.x - cx, y = o.y - cy;
      if (drawArt(ctx, art, 'ring', x, y, { k, t: o.t, life: o.life, scale: fit(art, 'ring', o.r) })) return;
      disc(ctx, x, y, o.r, col, 0.28 * (1 - k), null);
      disc(ctx, x, y, o.r * (0.55 + 0.45 * Math.min(1, k * 2.5)), col, 0.4 * (1 - k), '#ffffff');
    },
  };

  // ---------- JUGADOR · Estallido de proyectiles ----------
  // Muchos proyectiles a la vez desde el jugador, repartidos por igual en todas las direcciones (empezando en un ángulo
  // al azar). Solo se lanza si hay algún enemigo a su alcance.
  A.estallido = {
    name: 'Estallido de proyectiles', who: 'jugador', tag: 'Proyectiles', color: '#ff6a8a',
    desc: 'Muchos proyectiles a la vez en todas las direcciones.',
    base: { dmg: 17, cd: 2.4, n: 6, spd: 160, range: 195, size: 3.5 }, // (dmg 17 desde el 15-12-2026: ver README; antes, 8) range: activación y alcance (+50 %, antes 130)
    levels: [{ n: 2 }, { cast: 0.1 }, { n: 2 }, { cast: 0.1 }, { dmg: 0.25 }],
    t: [
      'Lanza 8 proyectiles a la vez en todas las direcciones.',
      '+10% de velocidad de lanzamiento.',
      '+2 proyectiles (10 en total).',
      '+10% de velocidad de lanzamiento.',
      '+25% de potencia.',
    ],
    parts: { proj: 'cada proyectil en vuelo (mirando a la derecha: gira hacia donde va)', hit: 'el impacto', burst: 'el destello al salir, alrededor del jugador' },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P, y0 = P.y - 12; if (!G.nearest(P.x, P.y, s.range)) return false;
      const o = Math.random() * TAU, ext = extentOf(J.art, 'proj');
      for (let i = 0; i < s.n; i++) {
        // cada uno sale donde su dibujo ya no toca a quien lo lanza (antes, a 5 px de él), como el Proyectil recto
        const a = o + (i * TAU) / s.n, t = Math.max(5, launchDist(G, P, P.x, y0, a, ext));
        const p = G.addProj(Object.assign(tag(J, 'proj'), { x: P.x + Math.cos(a) * t, y: y0 + Math.sin(a) * t, a, vx: Math.cos(a) * s.spd, vy: Math.sin(a) * s.spd,
          r: s.size, dmg: s.dmg, life: Math.max(0.05, (s.range - t) / s.spd), pierce: 0, h: 12, onEnd: impact }));
        sweepOut(G, p, P.x, y0);
      }
      // el destello al salir: lo que dure su parte (dur; si no, 0,3 s), debajo de los personajes (no tapa a quien lo lanza)
      if (J.art && J.art.burst) G.addFx(Object.assign(tag(J, 'burst'), { type: 'atk', x: P.x, y: y0, life: J.art.burst.dur || 0.3, under: true }));
      return true; // (su sonido, el de lanzar técnicas: castSfx, en SS.Weapons)
    },
    draw(G, ctx, o, cx, cy) {
      const x = o.x - cx, y = o.y - cy, art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'proj') { if (!drawArt(ctx, art, 'proj', x, y, { t: o.t, life: o.life, a: o.a })) orb(ctx, x, y, 2.2, col, o.a, 3); }
      else if (o.part === 'hit') { const k = o.t / o.life; if (!drawArt(ctx, art, 'hit', x, y, { k })) spark(ctx, x, y, k, col); }
      else if (o.part === 'burst') drawArt(ctx, art, 'burst', x, y, { k: o.t / o.life, t: o.t, life: o.life });
    },
  };

  // ---------- JUGADOR · Meteoritos ----------
  // De 4 a 8 meteoritos caen sobre los enemigos de alrededor (a `reach` px como mucho, 255; si hay menos enemigos que
  // meteoritos, el resto cae cerca al azar, a ±135 × ±105 px), uno tras otro (`gap` s entre uno y el siguiente), y al caer
  // dañan a todos los que estén dentro de su círculo (radio `r`). (Distancias +50 %: antes 170 y ±90 × ±70.)
  // ANIMACIÓN BASE (la de todos sus diseños, 18-11-2026): cada meteorito tarda `fall` s (1) desde que aparece hasta que
  // cae, y mientras, en el suelo, su marca crece hasta su radio:
  //   1. Aparición: los primeros `open` s (0,3), en el cielo, `drop` px (240) por encima de donde va a caer.
  //   2. Caída: el resto (0,7 s), desde ahí hasta el suelo, cada vez más deprisa (como algo que cae de verdad).
  //   3. Impacto: al tocar el suelo daña y estalla (la explosión dura el `dur` de su parte `impact`; si no, 0,4 s).
  // (Antes caía desde 150 px en 0,6 s, frenando al llegar, y sin aparición.)
  // CÓMO SE DIBUJA UN DISEÑO (sus partes): `sky` (la aparición: un portal, una nube…), `fall` (el meteorito que cae),
  // `impact` (la explosión) y `mark` (la marca en el suelo). sky, fall e impact comparten el mismo anclaje (ax, ay): el
  // punto de su celda que toca el suelo al caer, y la misma escala: su celda mide 2 × r de ancho (× `size` de la parte,
  // si se quiere más grande). sky se dibuja con ese punto `drop` px por encima de donde cae: sus fotogramas, repartidos
  // en la aparición; después, su primer fotograma (el portal solo) se queda ahí y se desvanece en la primera mitad de la
  // caída. fall, con ese punto bajando de ahí al suelo (sus fotogramas, repartidos en la caída, o los de sus `phases`).
  // impact, en el suelo. Así, un diseño dibujado entero en su sitio, en una sola celda (el portal se abre, sale el
  // meteorito y llega al suelo, como el Meteorito devastador), se reparte en partes sin descolocarse: la aparición con
  // sus primeros fotogramas y la caída con el último, que sigue bajando desde donde estaba. Las tres, encima de los
  // personajes; la marca, debajo (y es ella la que daña). Las partes que no tiene un diseño se dibujan provisionales.
  // Cada parte puede llevar su propio anclaje (lo que cae no siempre aterriza donde se ve el impacto, como unos clavos
  // que se hunden en el suelo) y sus `phases` (con sus tiempos: los de la aparición, la caída, la explosión o, en la
  // marca, desde que aparece hasta que cae). La marca dibujada aparece en 0,15 s, sin crecer (un círculo mágico).
  // Con `linger: false` en `sky` (cuando lo que aparece es lo mismo que cae, como el meteorito del Moko Meteoro), aparece
  // desvaneciéndose y no se queda arriba al empezar a caer.
  A.meteoritos = {
    name: 'Meteoritos', who: 'jugador', tag: 'Área', color: '#ff7a2a',
    desc: 'Caen meteoritos sobre los enemigos de alrededor y dañan a todos los que alcanzan.',
    // lead: cuánto se adelanta a los enemigos que se mueven (1 = a donde estarán al caer, si siguen andando igual; 0 = a
    // donde están al lanzarlo)
    base: { dmg: 12, cd: 3.0, n: 1, r: 20, fall: 1.0, open: 0.3, drop: 240, gap: 0.1, reach: 255, lead: 1 }, // (dmg 12 desde el 15-12-2026: ver README; antes, 18)
    levels: [{ n: 3 }, { cast: 0.1 }, { area: 0.25 }, { n: 4 }, { dmg: 0.25 }],
    t: [
      'Hace caer 4 meteoritos sobre los enemigos de alrededor.',
      '+10% de velocidad de lanzamiento.',
      '+25% de área de impacto.',
      '+4 meteoritos (8 en total).',
      '+25% de potencia.',
    ],
    parts: {
      mark: 'la marca en el suelo mientras cae (vista desde arriba; se ajusta al radio)',
      sky: 'la aparición en el cielo (un portal, una nube…): sus fotogramas, durante la aparición; luego su primer fotograma se queda y se desvanece',
      fall: 'el meteorito cayendo desde donde aparece hasta el suelo',
      impact: 'la explosión al caer',
    },
    art: {},
    fire(G, s, J) {
      // (12-12-2026: solo a los que se ven, sin un muro en medio; ver vista en js/game.js)
      const P = s.from || G.P, near = G.enemiesIn(P.x, P.y, s.reach).filter((e) => !e.chest && !e.prop && G.vista(P.x, P.y, e.x, e.y)); if (!near.length) return false;
      near.sort(() => Math.random() - 0.5);
      const art = J.art || {}, dur = (art.impact && art.impact.dur) || 0.4;
      for (let i = 0; i < s.n; i++) {
        const hitAt = s.fall + i * s.gap, t0 = hitAt - s.fall; // cada uno aparece `gap` s después del anterior
        // apunta a donde estará su enemigo cuando caiga (ahead); si no hay bastantes enemigos, cerca al azar
        const e = near[i], [ex, ey] = e ? ahead(G, e, hitAt * (s.lead || 0)) : [0, 0];
        let x = e ? ex + rand(-4, 4) : P.x + rand(-135, 135), y = e ? ey + rand(-4, 4) : P.y + rand(-105, 105);
        for (let k = 0; !e && k < 4 && !G.vista(P.x, P.y, x, y); k++) { x = P.x + rand(-135, 135); y = P.y + rand(-105, 105); } // (al azar, también donde se vea)
        // (17-12-2026: si aun así cae detrás de un muro, p. ej. porque su enemigo, al seguir andando, lo habrá cruzado, o
        // ninguno de los de al azar se veía: delante del muro)
        if (G.world.solidAt(x, y) || !G.vista(P.x, P.y, x, y)) { const k = G.world.rayClip(P.x, P.y, x, y), L = Math.hypot(x - P.x, y - P.y) || 1, d = Math.max(0, k * L - 8); x = P.x + ((x - P.x) * d) / L; y = P.y + ((y - P.y) * d) / L; }
        // en el suelo (debajo de los personajes): su marca, y es el que daña al caer
        G.addFx(Object.assign(tag(J, 'mark'), { type: 'atk', x, y, r: s.r, t0, hitAt, life: hitAt + dur, under: true, update: (g, f) => {
          if (f.done || f.t < f.hitAt) return;
          f.done = true;
          for (const t of g.enemiesIn(f.x, f.y, f.r)) if (g.vista(f.x, f.y, t.x, t.y)) g.hitEnemy(t, s.dmg, { src: J.id, tipo: J.tipo });
          g.cam.shake = Math.max(g.cam.shake, 2);
          // sin sonido al caer (desde el 28-11-2026; antes, una explosión, `boom`, por meteorito): solo suena al lanzarlos
          // (castSfx, en SS.Weapons: el mismo que las demás técnicas)
        } }));
        // el meteorito (encima de los personajes): aparición, caída y explosión
        G.addFx(Object.assign(tag(J, 'meteor'), { type: 'atk', x, y, r: s.r, t0, hitAt, open: s.open, drop: s.drop, life: hitAt + dur }));
      }
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const x = o.x - cx, y = o.y - cy, art = o.art || this.art, col = o.color || this.color;
      if (o.t < o.t0) return;
      if (o.part === 'mark') {
        if (o.t >= o.hitAt) return;
        const u = (o.t - o.t0) / (o.hitAt - o.t0);
        // la dibujada aparece en 0,15 s (la provisional, en cambio, crece)
        if (!drawArt(ctx, art, 'mark', x, y, { k: u, t: o.t - o.t0, life: o.hitAt - o.t0, alpha: Math.min(1, (o.t - o.t0) / 0.15), scale: fit(art, 'mark', o.r) })) disc(ctx, x, y, o.r * (0.4 + 0.6 * u), '#000000', 0.18 + 0.2 * u, col);
        return;
      }
      if (o.part !== 'meteor') return;
      // escala de una parte: su celda, 2 × r de ancho (× su `size`)
      const sc = (p) => fit(art, p, o.r) * ((art[p] && art[p].size) || 1);
      if (o.t >= o.hitAt) { // 3. impacto
        const k = (o.t - o.hitAt) / (o.life - o.hitAt);
        if (!drawArt(ctx, art, 'impact', x, y, { k, t: o.t - o.hitAt, life: o.life - o.hitAt, scale: sc('impact') })) { disc(ctx, x, y, o.r * (0.7 + 0.5 * k), col, 0.55 * (1 - k), '#fff2c0'); disc(ctx, x, y, o.r * 0.5 * (1 - k), '#ffffff', 0.7 * (1 - k), null); }
        return;
      }
      const T = o.t - o.t0, F = o.hitAt - o.t0, op = Math.min(o.open, F * 0.9), sy = y - o.drop;
      // linger: false (en sky): lo que aparece es lo mismo que cae (un meteorito suelto): aparece desvaneciéndose en la
      // primera mitad de la aparición y no se queda arriba al caer (si no, se vería dos veces)
      const once = art.sky && art.sky.linger === false;
      if (T < op) { // 1. aparición, en el cielo
        if (!drawArt(ctx, art, 'sky', x, sy, { k: T / op, t: T, life: op, scale: sc('sky'), alpha: once ? Math.min(1, T / (op * 0.5)) : undefined })) { ctx.save(); ctx.globalAlpha *= T / op; orb(ctx, x, sy - 4, 5, col, Math.PI / 2, 10); ctx.restore(); }
        return;
      }
      // 2. caída: el portal se desvanece arriba mientras el meteorito baja, cada vez más deprisa
      const u = (T - op) / (F - op), h = o.drop * (1 - u * u), fade = once ? 0 : 1 - u * 2;
      if (fade > 0) drawArt(ctx, art, 'sky', x, sy, { k: 0, scale: sc('sky'), alpha: fade });
      if (!drawArt(ctx, art, 'fall', x, y - h, { k: u, t: T - op, life: F - op, scale: sc('fall') })) orb(ctx, x, y - h - 4, 5, col, Math.PI / 2, 10);
    },
  };

  // ---------- JUGADOR · Proyectil teledirigido (04-12-2026, a petición) ----------
  // Un proyectil que busca solo al enemigo más cercano (a `seek` px como mucho: su radio de detección) y lo persigue:
  // en vuelo va girando hacia él poco a poco (`turn` rad/s; no de golpe: se le ve curvarse) hasta darle. Si su objetivo
  // muere antes de alcanzarlo, busca otro dentro de su radio de detección, desde donde está el proyectil (cada 0,1 s
  // mientras no haya ninguno; sin nadie, sigue recto). Los proyectiles extra van a por el mismo enemigo: salen abiertos
  // en abanico, uno a cada lado (`spread` rad entre uno y el siguiente), y se curvan hasta él. Da a lo primero que toca
  // (normalmente su objetivo, pero también a quien se cruce) y se acaba ahí, con su impacto; lo paran los edificios.
  // Duración máxima, `life` s: si no encuentra a quién, desaparece (se desvanece en sus últimos 0,2 s). Cada segundo en
  // vuelo gira un 150 % más deprisa, para que nunca se quede dando vueltas alrededor de un enemigo sin llegar a darle.
  // 1 → 3 → 5 proyectiles. Las mejoras de velocidad (`spd`) y de radio de detección (`seek`) son suyas (ver stats).
  A.teledirigido = {
    name: 'Proyectil teledirigido', who: 'jugador', tag: 'Teledirigido', color: '#3ae0c8', gesture: true,
    desc: 'Un proyectil que persigue al enemigo más cercano, girando en el aire hasta alcanzarlo; si muere antes, busca otro.',
    base: { dmg: 19, cd: 1.4, n: 1, spd: 170, seek: 300, turn: 4, life: 3.5, size: 6, spread: 0.55 }, // (dmg 19 desde el 15-12-2026: ver README; antes, 14)
    levels: [{}, { n: 2 }, { cast: 0.1, spd: 0.2 }, { n: 2, seek: 0.25 }, { dmg: 0.25 }],
    t: [
      'Lanza un proyectil que persigue al enemigo más cercano hasta alcanzarlo; si muere antes, busca otro.',
      '+2 proyectiles, que van a por el mismo enemigo (3 en total).',
      '+10% de velocidad de lanzamiento y +20% de velocidad de los proyectiles.',
      '+2 proyectiles (5 en total) y +25% de radio de detección.',
      '+25% de potencia.',
    ],
    parts: {
      proj: 'el proyectil en vuelo (mirando a la derecha: gira hacia donde va, también al curvarse)',
      hit: 'el impacto al dar a un enemigo (con mirror, mira hacia donde iba el proyectil)',
      burst: 'el destello al lanzarlo, a los pies de quien lo lanza (opcional; debajo de los personajes, le sigue)',
    },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P, y0 = P.y - 12;
      // a por el enemigo más cercano o, apuntando con el ratón (Ajustes → Accesibilidad; los clones, no), el más cercano
      // al ratón
      const M = !s.from && G.mouseAim ? G.mouseAim() : null;
      const T = (M && G.nearest(M.x, M.y, s.seek)) || G.nearest(P.x, P.y, s.seek); if (!T) return false;
      if (!s.from) G.aim(T.x, T.y); // el personaje se gira hacia él
      const a0 = Math.atan2(bodyY(T) - y0, T.x - P.x), ext = extentOf(J.art, 'proj');
      for (let i = 0; i < s.n; i++) {
        // el primero, derecho hacia él; los demás, uno a cada lado (+1, −1, +2, −2… × spread), y se curvan hasta él.
        // Salen donde su dibujo ya no toca a quien los lanza, como el Proyectil recto (lo de en medio, al salir: sweepOut)
        const k = Math.ceil(i / 2) * (i % 2 ? 1 : -1), a = a0 + k * s.spread, t = Math.max(6, launchDist(G, P, P.x, y0, a, ext));
        const p = G.addProj(Object.assign(tag(J, 'proj'), { x: P.x + Math.cos(a) * t, y: y0 + Math.sin(a) * t, a, vx: Math.cos(a) * s.spd, vy: Math.sin(a) * s.spd,
          spd: s.spd, r: s.size, dmg: s.dmg, life: s.life, h: 12, pierce: 0, target: T, seek: s.seek, turn: s.turn, look: 0, steer: homing, onHit: pierceHit }));
        sweepOut(G, p, P.x, y0);
      }
      // el destello al lanzarlo: a sus pies, debajo de los personajes, siguiéndole lo que dure (su dur; si no, 0,4 s)
      if (J.art && J.art.burst) G.addFx(Object.assign(tag(J, 'burst'), { type: 'atk', x: P.x, y: P.y, life: J.art.burst.dur || 0.4, under: true, update: (g, f) => { const o = s.from || g.P; f.x = o.x; f.y = o.y; } }));
      return true; // (su sonido, el de lanzar técnicas: castSfx, en SS.Weapons)
    },
    draw(G, ctx, o, cx, cy) {
      const x = o.x - cx, y = o.y - cy, art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'proj') {
        const al = Math.min(1, Math.max(0, (o.life - o.t) / 0.2)); // se desvanece al acabar su vida sin dar a nadie
        if (!drawArt(ctx, art, 'proj', x, y, { t: o.t, life: o.life, a: o.a, alpha: al })) { ctx.save(); ctx.globalAlpha *= al; orb(ctx, x, y, 3, col, o.a, 7); ctx.restore(); }
      } else if (o.part === 'hit') { // (se desvanece en su último cuarto)
        const k = o.t / o.life; if (!drawArt(ctx, art, 'hit', x, y, { k, t: o.t, life: o.life, a: o.a, alpha: Math.min(1, (1 - k) / 0.25) })) spark(ctx, x, y, k, col);
      } else if (o.part === 'burst') drawArt(ctx, art, 'burst', x, y, { k: o.t / o.life, t: o.t, life: o.life, alpha: Math.min(1, (1 - o.t / o.life) / 0.2) });
    },
  };
  // Lo que gira un proyectil teledirigido en cada momento (p.steer: G.updateProj lo llama antes de moverlo): hacia el
  // cuerpo de su objetivo, como mucho turn × (1 + 1,5 × segundos en vuelo) rad/s. Si su objetivo ha muerto, busca otro
  // (el más cercano a él, dentro de su radio de detección) cada 0,1 s; mientras no hay ninguno, sigue recto
  function homing(G, p, dt) {
    let T = p.target;
    // (si atraviesa enemigos, con la Unión Diabólica: tras dar a su blanco, busca otro al que no haya dado)
    if (T && (T.dead || T.hp <= 0 || p.hit.has(T))) T = p.target = null;
    if (!T) {
      if ((p.look -= dt) > 0) return;
      p.look = 0.1;
      T = p.target = G.nearest(p.x, p.y + p.h, p.seek, p.hit);
      if (!T) return;
    }
    let d = Math.atan2(bodyY(T) - p.y, T.x - p.x) - p.a;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const m = p.turn * (1 + 1.5 * p.t) * dt;
    p.a += d > m ? m : d < -m ? -m : d;
    p.vx = Math.cos(p.a) * p.spd; p.vy = Math.sin(p.a) * p.spd;
  }

  // ---------- JUGADOR · Invocaciones (Mascotas autónomas; 04-12-2026, a petición) ----------
  // Criaturas aliadas que van solas por el mapa. Cada ataque con nombre de este tipo es una criatura (su parte `minion`):
  // el Death Swarm y la Manipulación de Espíritus Malditos (hasta el 05-12-2026, el Banco de Agua y las Criaturas de
  // Sombra). (Hasta la tarde del 04-12-2026 eran una sola técnica, la genérica, con
  // las dos como diseños de su perfil y cada invocación de una al azar; a petición, se separaron.)
  // Aparece junto a quien la invoca (sus fotogramas `appear`, quieta, INV_IN s) y busca al enemigo más cercano a ella (a
  // `seek` px como mucho, y que no esté a más de `leash` px del personaje: no se va lejos; si ese está más lejos, el más
  // cercano al personaje, también a seek px como mucho), va a por él (a `spd` px/s)
  // y le ataca cada `rate` s: un mordisco que daña a su objetivo y a los que tenga pegados (`bite` px alrededor, × el
  // área del personaje). Cuando lo mata, busca otro enseguida. Sin enemigos a su alcance, vuelve junto al personaje y le
  // sigue, cada una en su sitio a su alrededor (si se queda muy atrás, más deprisa; muy lejos, como al entrar en una
  // grieta, aparece a su lado). Pasados `dur` s se va: su aparición al revés (INV_OUT s), desvaneciéndose. No recibe
  // daño, no choca con nada (ni con los enemigos ni con el personaje; tampoco con los edificios: las dos que hay flotan)
  // y nunca tapa al personaje (ver js/game.js: se dibuja entre los personajes, por su altura, `ysort`).
  // Cada vez que se lanza invoca las que falten hasta `n` (1 → 2 → 3): nunca hay más de n a la vez de la misma técnica
  // (las de los clones del Kage Bunshin cuentan aparte). Solo se lanza si hay algún enemigo a seek + 20 px del personaje
  // (que lo vean al salir); si no, o si ya están todas, se reintenta (0,25 s). La recarga (cd) es más larga que lo que duran: a nivel 1, 8 s de
  // invocación cada 11 s; con las mejoras de duración y de velocidad de lanzamiento del nivel máximo, casi seguidas.
  // Mejoras propias: dur (+% duración), atk (+% velocidad de ataque) y spd (+% velocidad de movimiento) (ver stats).
  // Diseño de la criatura (la parte `minion` del ataque con nombre): src, cols, rows, w, ax, ay (sus pies, en el
  // suelo), mirror (se voltea para mirar hacia donde va: la imagen mira a la derecha o, con left, a la izquierda), y sus
  // fotogramas appear: [primero, último] (sale del suelo), idle (quieta o atacando, en bucle a 5 fps) y run
  // (moviéndose, en bucle a 9 fps). Su tipo, el de la técnica (SS.ATTACK_TIPOS), y su color, el del ataque (el de su
  // chispazo al atacar y el de su dibujo provisional).
  const INV_IN = 0.5, INV_OUT = 0.45, INV_HOVER = 4, INV_RING = 36; // (INV_RING: a cuánto del personaje salen y le siguen)
  A.invocacion = {
    name: 'Invocaciones', who: 'jugador', tag: 'Invocación', color: '#ff5fa8',
    desc: 'Invoca criaturas aliadas que van solas a por los enemigos cercanos y los atacan durante un tiempo.',
    base: { dmg: 10, cd: 11, n: 1, dur: 8, rate: 0.75, spd: 88, seek: 170, leash: 230, reach: 12, bite: 12 },
    levels: [{}, { n: 1 }, { dur: 0.25, atk: 0.15 }, { n: 1, spd: 0.2 }, { dmg: 0.25, cast: 0.15 }],
    t: [
      'Invoca una criatura aliada durante 8 segundos que persigue y ataca sola a los enemigos cercanos.',
      '+1 invocación (2 a la vez).',
      '+25% de duración y +15% de velocidad de ataque.',
      '+1 invocación (3 a la vez) y +20% de velocidad de movimiento.',
      '+25% de potencia y +15% de velocidad de lanzamiento.',
    ],
    parts: {
      minion: 'la criatura que invoca: sale del suelo (appear), quieta o atacando (idle) y moviéndose (run)',
    },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P;
      let have = 0; for (const f of G.fx) if (f.part === 'minion' && f.src === J.id) have++;
      const free = s.n - have; if (free <= 0) return false; // (ya están todas)
      const T = G.nearest(P.x, P.y, s.seek + 20); if (!T) return false; // (alguien a quien vayan a ver al salir)
      // salen a su alrededor, repartidas, la primera por el lado del enemigo
      const a0 = T.x >= P.x ? 0 : Math.PI;
      for (let i = 0; i < free; i++) {
        const a = a0 + (i * TAU) / free + rand(-0.3, 0.3), x = P.x + Math.cos(a) * INV_RING, y = P.y + Math.sin(a) * INV_RING * 0.6;
        G.addFx(Object.assign(tag(J, 'minion'), { type: 'atk', x, y, life: s.dur, ysort: true,
          dmg: s.dmg, rate: s.rate, spd: s.spd, seek: s.seek, leash: s.leash, reach: s.reach, bite: s.bite * ((G.S && G.S.area) || 1) * (s.areaK || 1),
          ang: a, off: rand(-6, 6), face: T.x >= x ? 1 : -1, vx: 0, vy: 0, cd: 0.2, look: 0, lunge: 0, target: null, update: minionAI }));
      }
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const x = o.x - cx, y = o.y - cy, art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'hit') { spark(ctx, x, y, o.t / o.life, col); return; }
      if (o.part !== 'minion') return;
      const d = (art && art.minion) || {}, ap = d.appear || [0, 0], out = o.life - o.t;
      let f, al = 1, up = 0;
      if (o.t < INV_IN) f = ap[0] + Math.floor((o.t / INV_IN) * (ap[1] - ap[0] + 1)); // sale del suelo
      else if (out < INV_OUT) { const u = out / INV_OUT; f = ap[0] + Math.floor(u * (ap[1] - ap[0] + 1)); al = Math.min(1, u / 0.5); } // se va: al revés
      else {
        // flota un poco (subiendo al acabar de salir y bajando antes de irse), quieta o moviéndose
        up = INV_HOVER * Math.min(1, (o.t - INV_IN) / 0.25, (out - INV_OUT) / 0.25) + Math.sin(o.t * 4) * 1.2;
        const L = Math.hypot(o.vx, o.vy) > 22 || o.lunge > 0 ? d.run || ap : d.idle || ap, fps = L === d.run ? 9 : 5;
        f = L[0] + (Math.floor(o.t * fps) % (L[1] - L[0] + 1));
      }
      f = Math.min(Math.max(ap[0], f), Math.max(ap[1], (d.run || ap)[1]));
      // su sombra en el suelo mientras flota
      if (up > 0) { ctx.save(); ctx.globalAlpha *= 0.22 * al; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(x, y, 14, 4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      // al morder, se lanza un poco hacia su objetivo
      const lx = o.lunge > 0 ? Math.sin((o.lunge / 0.18) * Math.PI) * 6 * o.face : 0;
      if (!drawArt(ctx, art, 'minion', x + lx, y - up, { f, a: (d.left ? -o.face : o.face) < 0 ? Math.PI : 0, alpha: al })) disc(ctx, x + lx, y - 9 - up, 7, col, al, '#ffffff');
    },
  };
  // Lo que hace cada invocación en cada momento (su update, como efecto: G.updateFx). Ver arriba
  function minionAI(G, m, dt) {
    const P = G.P, out = m.life - m.t;
    m.lunge = Math.max(0, m.lunge - dt);
    if (m.t < INV_IN || out < INV_OUT || G.over) { m.vx = m.vy = 0; return; } // saliendo o yéndose: quieta
    // su objetivo: el que tenía mientras viva y no se aleje del personaje; si no, el más cercano a ella (o, si ese está
    // demasiado lejos del personaje, el más cercano a él). Al matarlo, otro enseguida (look = 0)
    const near = (e) => !!e && (e.x - P.x) ** 2 + (e.y - P.y) ** 2 < m.leash * m.leash;
    let T = m.target;
    if (T && (T.dead || T.hp <= 0 || !near(T))) { T = m.target = null; m.look = 0; }
    if (!T && (m.look -= dt) <= 0) {
      m.look = 0.15;
      T = G.nearest(m.x, m.y, m.seek); if (!near(T)) T = G.nearest(P.x, P.y, m.seek); if (!near(T)) T = null;
      m.target = T;
    }
    // adónde va: junto a su objetivo, por el lado en el que está ella; sin objetivo, a su sitio alrededor del personaje
    const er = (T && T.r ? T.r : 6) * (T && T.boss ? 1.6 : 1);
    let gx, gy;
    if (T) { gx = T.x + (m.x < T.x ? -1 : 1) * (m.reach + er); gy = T.y + m.off; }
    else { gx = P.x + Math.cos(m.ang) * INV_RING; gy = P.y + Math.sin(m.ang) * INV_RING * 0.6; }
    const dx = gx - m.x, dy = gy - m.y, dd = Math.hypot(dx, dy);
    if ((m.x - P.x) ** 2 + (m.y - P.y) ** 2 > 420 * 420) { // se quedó muy lejos del personaje (una grieta…): aparece a su lado
      m.x = P.x + Math.cos(m.ang) * INV_RING; m.y = P.y + Math.sin(m.ang) * INV_RING * 0.6; m.vx = m.vy = 0;
    } else {
      const sp = m.spd * (!T && dd > 90 ? 1.5 : 1), v = dd > 1 ? Math.min(sp, dd * 5) / dd : 0, k = Math.min(1, dt * 10);
      m.vx += (dx * v - m.vx) * k; m.vy += (dy * v - m.vy) * k;
      m.x += m.vx * dt; m.y += m.vy * dt;
    }
    if (T) { if (Math.abs(T.x - m.x) > 3) m.face = T.x > m.x ? 1 : -1; } else if (Math.abs(m.vx) > 12) m.face = m.vx > 0 ? 1 : -1;
    // ataca si lo tiene a su alcance: a su objetivo y a los que tenga pegados, con su chispazo
    m.cd -= dt;
    if (!T || m.cd > 0) return;
    const r = m.reach + er + 6;
    if ((T.x - m.x) ** 2 + (T.y - m.y) ** 2 > r * r) return;
    m.cd = m.rate; m.lunge = 0.18;
    const hit = G.enemiesIn(T.x, T.y, m.bite); if (!hit.includes(T)) hit.push(T);
    for (const e of hit) if (G.vista(m.x, m.y, e.x, e.y)) G.hitEnemy(e, m.dmg, { src: m.src, tipo: m.tipo }); // (no a través de un muro)
    if ((G.hitFxN || 0) < HIT_FX_MAX) { G.hitFxN = (G.hitFxN || 0) + 1; G.addFx({ type: 'atk', prof: m.prof, part: 'hit', color: m.color, x: T.x, y: bodyY(T), life: 0.2, hitFx: true, max: m.max }); }
  }

  // ---------- JUGADOR · Trampa sobre enemigo aleatorio (daño continuo y propagación; 04-12-2026, a petición) ----------
  // Una trampa o maldición que se pega a un enemigo elegido al azar entre los que hay a `range` px del personaje (su
  // radio de alcance) y le hace daño continuo: `dmg` por segundo, en golpes cada `tick` s, durante `dur` s. Le sigue a
  // donde vaya. Si muere antes de que acabe, salta al enemigo más cercano a él (a `jump` px como mucho: su radio de
  // propagación) que no tenga ya una de la misma técnica, con el tiempo que le quedaba (no se reinicia: la duración es
  // la de la trampa, no la de cada enemigo); si no hay ninguno, se acaba ahí. Un enemigo nunca tiene dos de la misma
  // técnica a la vez (sí de técnicas distintas).
  // Cada vez que se lanza pone las que falten hasta `n` (1 → 3 → 5 enemigos a la vez), cada una en un enemigo distinto:
  // primero en los que no tienen ninguna trampa y, si no hay bastantes, en los que tienen la de otra técnica. Si no hay
  // a quién o ya están todas, se reintenta (0,25 s). La recarga (6 s) es algo más larga que lo que duran (5 s): con las
  // mejoras de duración y de velocidad de lanzamiento del nivel 3, casi seguidas. (Las de los clones del Kage Bunshin
  // cuentan aparte para el máximo, pero tampoco se ponen en un enemigo que ya tenga la de esa técnica.)
  // Mejoras propias: dur (+% duración) y jump (+% radio de propagación) (ver stats).
  // Diseño (la parte `trap` de cada ataque con nombre): src, cols, rows, w, ax, ay (el punto que va en los pies del
  // enemigo; con `body`, en el centro de su cuerpo), front (se dibuja delante del enemigo; si no, detrás, como un aura),
  // y qué fotograma toca: appear [primero, último, segundos] (se forma; de nuevo en cada enemigo al que salta), loop
  // [primero, último, fps] (mientras dura, en bucle), vanish [primero, último, segundos] (se deshace al acabar; sin él, se
  // desvanece) y jump [primero, último, segundos] (lo que queda donde estaba al saltar a otro enemigo, como la semilla
  // que sale volando; sin él, vanish). Con mirror, lo de jump mira hacia el enemigo al que salta (la imagen, a la
  // derecha). En los jefes, más grande (según su alto: trapScale).
  // Sus estados (04-12-2026, tarde, a petición: lo que hace cada una según la lista del usuario), también en su `trap`:
  // - hold: true → **inmoviliza** a su enemigo mientras la tiene (no anda ni le apartan los demás; sigue golpeando si
  //   tiene al jugador a su alcance). Lo marca e.held (hasta G.time + 0,15 s, renovado cada fotograma; js/game.js lo
  //   mira en updateEnemies y en foeAI). Los jefes no se inmovilizan (sí reciben su daño): Costura de Sombras y
  //   Atadura del Árbol.
  // - fly: px/s → **vuela hasta su enemigo** desde quien la lanza (y, al saltar, desde donde estaba) en vez de aparecer
  //   en él; mientras vuela no hace daño y su reloj está parado (lo que dura cuenta desde que llega). flyF [primero,
  //   último, fps]: sus fotogramas en vuelo; arc: px que sube a mitad de camino (una semilla disparada; sin él, recto).
  //   Si su enemigo muere mientras vuela, busca otro como al saltar. Al saltar, donde estaba queda su jump (la planta
  //   que lanza la semilla) o nada (el enjambre se va entero): Enjambre de Insectos y Brotes Malditos.
  const TRAP_FADE = 0.3;
  A.trampa = {
    name: 'Trampa sobre enemigo', who: 'jugador', tag: 'Trampa', color: '#a6e22e',
    desc: 'Una trampa que se pega a un enemigo al azar y le hace daño cada segundo; si muere antes, salta al más cercano.',
    base: { dmg: 17, cd: 6, n: 1, dur: 5, range: 200, jump: 90, tick: 0.5 }, // (dmg 17 desde el 15-12-2026: ver README; antes, 10)
    levels: [{}, { n: 2 }, { dur: 0.25, cast: 0.1 }, { n: 2, jump: 0.25 }, { dmg: 0.25 }],
    t: [
      'Pone una trampa en un enemigo al azar que le hace daño cada segundo durante 5 segundos; si muere antes, salta al más cercano.',
      '+2 enemigos afectados a la vez (3 en total).',
      '+25% de duración y +10% de velocidad de lanzamiento.',
      '+2 enemigos afectados a la vez (5 en total) y +25% de radio de propagación.',
      '+25% de potencia.',
    ],
    parts: {
      trap: 'la trampa sobre el enemigo: se forma (appear), dura (loop) y se deshace (vanish); al saltar a otro, lo que queda donde estaba (jump, opcional)',
    },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P;
      // las trampas de esta técnica que hay ahora (de quien sea) y cuántas son de quien la lanza
      let have = 0; const mine = new Set(), any = new Set();
      for (const f of G.fx) if (f.part === 'trap' && f.host) { any.add(f.host); if (f.art === J.art) { mine.add(f.host); if (f.src === J.id) have++; } }
      const free = s.n - have; if (free <= 0) return false; // (ya están todas)
      const ok = G.enemiesIn(P.x, P.y, s.range).filter((e) => !e.chest && !e.prop && !e.dead && e.hp > 0 && !mine.has(e) && G.vista(P.x, P.y, e.x, e.y));
      if (!ok.length) return false;
      const clean = ok.filter((e) => !any.has(e)), rest = ok.filter((e) => any.has(e));
      const take = (l) => l.splice(Math.floor(Math.random() * l.length), 1)[0];
      for (let i = 0; i < free && (clean.length || rest.length); i++) {
        const e = take(clean.length ? clean : rest), d = J.art && J.art.trap, fly = !!(d && d.fly);
        // (las que vuelan, fly, salen de quien la lanza y van hasta él: ver trapAI)
        G.addFx(Object.assign(tag(J, 'trap'), { type: 'atk', host: e, x: fly ? P.x : e.x, y: fly ? P.y : e.y, life: s.dur, ysort: true, zy: d && d.front ? 0.5 : -0.5,
          dps: s.dmg, tick: s.tick, next: s.tick, jumpR: s.jump, t0: 0, scale: trapScale(e), oy: trapOy(d, e), update: trapAI },
          fly ? { flying: true, ft: 0, fk: 0, fd0: Math.max(1, Math.hypot(e.x - P.x, e.y - P.y)) } : null));
      }
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, d = art && art.trap, col = o.color || this.color, x = o.x - cx, y = o.y - cy + (o.oy || 0);
      if (o.part === 'gone') { // lo que queda donde estaba al saltar a otro enemigo (jump) o al acabarse en uno que muere
        const q = d && ((o.how === 'jump' && d.jump) || d.vanish), k = o.t / o.life;
        if (!d) { disc(ctx, x, y - 10, 7 * (1 - k), col, 0.5 * (1 - k), '#ffffff'); return; }
        if (o.f !== undefined) { drawArt(ctx, art, 'trap', x, y, { f: o.f, alpha: 1 - k }); return; } // (se acabó en el aire, volando)
        const L = d.loop || [0, 0], f = q ? q[0] + Math.floor(k * (q[1] - q[0] + 1)) : L[1];
        drawArt(ctx, art, 'trap', x, y, { f: Math.min(f, q ? q[1] : f), a: o.how === 'jump' ? o.a : undefined, scale: o.scale, alpha: q ? Math.min(1, (1 - k) / 0.3) : 1 - k });
        return;
      }
      if (o.part !== 'trap') return;
      const u = o.t - (o.t0 || 0), left = o.life - o.t;
      if (!d) { disc(ctx, x, y - 10, 6 + Math.sin(o.t * 6), col, 0.45 * Math.min(1, left / TRAP_FADE), '#ffffff'); return; } // provisional
      if (o.flying) { // en vuelo hacia su enemigo (fly): sus fotogramas flyF, subiendo arc px a mitad de camino
        const F = d.flyF || [0, 0, 1], up = (d.arc || 0) * Math.sin(Math.min(1, o.fk || 0) * Math.PI) + Math.sin(o.t * 13) * 1.2;
        drawArt(ctx, art, 'trap', x, y - up, { f: F[0] + (Math.floor(o.t * (F[2] || 8)) % (F[1] - F[0] + 1)), alpha: Math.min(1, (o.ft || 0) / 0.08) });
        return;
      }
      const ap = d.appear, vn = d.vanish, L = d.loop || [0, 0, 1];
      let f, al = 1;
      if (ap && u < ap[2]) f = ap[0] + Math.floor((u / ap[2]) * (ap[1] - ap[0] + 1)); // se forma
      else if (vn && left < vn[2]) f = vn[0] + Math.floor((1 - left / vn[2]) * (vn[1] - vn[0] + 1)); // se deshace
      else { f = L[0] + (Math.floor((u - (ap ? ap[2] : 0)) * (L[2] || 6)) % (L[1] - L[0] + 1)); if (!vn && left < TRAP_FADE) al = left / TRAP_FADE; }
      drawArt(ctx, art, 'trap', x, y, { f, scale: o.scale, alpha: al });
    },
  };
  // En los jefes, la trampa más grande (según su alto; los enemigos normales miden unos 40 px)
  const trapScale = (e) => (e && e.boss ? Math.min(2.6, Math.max(1.2, (e.top || 76) / 40)) : 1);
  // Las que van en el cuerpo (body), a media altura del enemigo
  const trapOy = (d, e) => (d && d.body ? -(e.boss ? e.body : 16) : 0);
  // Lo que hace cada trampa en cada momento (su update, como efecto: G.updateFx). Ver arriba
  function trapAI(G, f, dt) {
    const h = f.host; if (!h) return;
    const d = f.art && f.art.trap, fly = !!(d && d.fly);
    if (h.dead || h.hp <= 0) {
      // su enemigo ha muerto: salta al más cercano a donde está la trampa (a jumpR px) que no tenga una de esta técnica,
      // con lo que le queda; donde estaba queda lo de saltar (jump; si no vuela, o cómo se deshace) o, si no hay a quién,
      // cómo se deshace (y se acaba). Las que vuelan van hasta él (y si muere mientras vuelan, buscan otro igual)
      const busy = new Set([h]); for (const o of G.fx) if (o !== f && o.part === 'trap' && o.art === f.art && o.host) busy.add(o.host);
      let T = null;
      if (f.life - f.t > 0.15) for (let i = 0; i < 4 && !T; i++) { const c = G.nearest(f.x, f.y, f.jumpR, busy); if (!c) break; if (c.chest || c.prop) busy.add(c); else T = c; }
      // (si estaba volando: con otro enemigo, sigue volando hacia él sin dejar nada; sin nadie, se desvanece en el aire)
      const was = !!f.flying, q = d && !was && (T ? d.jump || (!fly && d.vanish) : d.vanish);
      if (!T || (!was && (q || !d || !fly))) {
        G.addFx({ type: 'atk', prof: f.prof, part: 'gone', how: T ? 'jump' : 'end', art: f.art, color: f.color, x: f.x, y: f.y, oy: f.oy, a: T ? Math.atan2(T.y - f.y, T.x - f.x) : 0,
          life: (q && q[2]) || TRAP_FADE, ysort: true, zy: f.zy, scale: was ? 1 : f.scale, max: f.max, f: was ? (d.flyF || [0])[0] : undefined });
      }
      if (!T) { f.host = null; f.life = f.t; return; }
      f.host = T; f.t0 = f.t; f.scale = trapScale(T); f.oy = trapOy(d, T); f.hops = (f.hops || 0) + 1;
      if (fly) { f.flying = true; f.ft = 0; f.fk = 0; f.fd0 = Math.max(1, Math.hypot(T.x - f.x, T.y - f.y)); }
    }
    const e = f.host;
    if (f.flying) {
      // vuela hacia su enemigo (persiguiéndole si se mueve); su reloj, parado hasta que llega (lo que dura cuenta desde
      // ahí), y sin hacer daño. Llega a los 2 s como mucho
      f.life += dt; f.next += dt; f.ft += dt;
      const dx = e.x - f.x, dy = e.y - f.y, dd = Math.hypot(dx, dy), step = d.fly * dt;
      if (dd <= step || f.ft > 2) { f.flying = false; f.t0 = f.t; }
      else { f.x += (dx / dd) * step; f.y += (dy / dd) * step; f.fk = Math.max(f.fk, 1 - (dd - step) / f.fd0); return; }
    }
    f.x = e.x; f.y = e.y; // le sigue
    if (d && d.hold && !e.boss) e.held = G.time + 0.15; // la inmoviliza (hold; los jefes, no)
    // su daño, cada tick s (el de los segundos que le quedaban: al saltar no se reinicia)
    while (f.t >= f.next - 1e-6 && f.next <= f.life + 1e-6) {
      f.next += f.tick;
      G.hitEnemy(e, f.dps * f.tick, { src: f.src, tipo: f.tipo, dot: true }); // (dot: daño continuo, para las pasivas)
      if (e.dead || e.hp <= 0) break; // (salta en el siguiente fotograma)
    }
  }

  // ---------- JUGADOR · Armas orbitales (05-12-2026, a petición) ----------
  // Armas (o entidades de energía) que giran sin parar alrededor de quien las lanza, a `orbit` px de él, y golpean a
  // todos los enemigos que tocan: `dmg` por golpe, con `size` px de radio de golpe. Cada arma no vuelve a golpear al
  // mismo enemigo hasta pasados `every` s (0,5: así el contacto prolongado no hace un daño excesivo). Le acompañan al
  // moverse (giran alrededor de donde esté, vaya hacia donde vaya) y duran `dur` s; luego no hay ninguna hasta la
  // siguiente vez que se lanza (la recarga, 7 s, es algo más larga que lo que duran, 5 s). Si se vuelve a lanzar
  // mientras siguen ahí (con mucha velocidad de lanzamiento), las mismas vuelven a durar `dur` s.
  // Van repartidas a la misma distancia unas de otras (n: 2 → 4 → 6). Las que se añaden al subir de nivel salen
  // enseguida, sin esperar a la siguiente vez (onLevel, desde js/game.js); todas se recolocan, deslizándose, hasta quedar
  // otra vez equidistantes.
  // La órbita es un círculo en el suelo visto en perspectiva (una elipse de ORB_SQ × su ancho de alto) y las armas van a
  // ORB_H px sobre él, a la altura de la cintura; se dibujan por su altura entre los personajes (ysort): las de detrás
  // del personaje, detrás de él. Al salir crecen desde él (ORB_IN s) y al acabarse se desvanecen (ORB_OUT s): mientras,
  // no golpean. Solo se lanza si hay algún enemigo a `range` px (si no, se reintenta, 0,25 s). Las de los clones del
  // Kage Bunshin giran alrededor de cada clon (y se acaban si se va).
  // Mejoras propias: rot (+% velocidad de rotación) y size (+% tamaño de las armas: su dibujo y su radio de golpe) (ver
  // stats). El área del personaje (pasivas) agranda la órbita y las armas.
  // Diseño (las partes del ataque con nombre): orb (el arma, mirando hacia donde gira: a la derecha en la imagen, con
  // rot y flip; sus fotogramas, en bucle a sus fps) y hit (el arma al golpear, ORB_FLASH s; sin él, la de orb). Su `w`,
  // con el tamaño base (size de base); con las mejoras de tamaño o de área, más grande. Detrás de cada una, su estela:
  // un trozo de la órbita que se apaga, del color del ataque.
  const ORB_SQ = 0.7, ORB_H = 12, ORB_IN = 0.3, ORB_OUT = 0.3, ORB_FLASH = 0.15, ORB_SLIDE = 6;
  A.orbital = {
    name: 'Armas orbitales', who: 'jugador', tag: 'Orbital', color: '#7cd6ff',
    desc: 'Armas que giran alrededor del personaje y golpean a todos los enemigos que tocan.',
    base: { dmg: 18, cd: 7, n: 2, dur: 5, orbit: 42, rot: 3.2, size: 10, every: 0.5, range: 160 }, // (dmg 18 desde el 15-12-2026: ver README; antes, 12)
    levels: [{}, { n: 2 }, { rot: 0.2, cast: 0.1 }, { n: 2, size: 0.25 }, { dmg: 0.25 }],
    t: [
      'Invoca 2 armas que giran alrededor del personaje durante 5 segundos y golpean a todos los enemigos que tocan.',
      '+2 armas orbitales (4 en total).',
      '+20% de velocidad de rotación y +10% de velocidad de lanzamiento.',
      '+2 armas orbitales (6 en total) y +25% de tamaño de las armas.',
      '+25% de potencia.',
    ],
    parts: {
      orb: 'el arma que gira (mirando hacia donde gira: a la derecha)',
      hit: 'el arma al golpear (opcional)',
    },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P, g = orbGroup(G, P, J);
      if (!g && !G.enemiesIn(P.x, P.y, s.range).some((e) => !e.chest && !e.prop)) return false; // (nadie cerca: espera)
      orbSet(G, P, s, J, g, true);
      return true;
    },
    // al subir de nivel: las que falten, enseguida, y las demás con sus números nuevos (sin volver a durar dur s)
    onLevel(G, s, J) { const g = orbGroup(G, G.P, J); if (g) orbSet(G, G.P, s, J, g, false); },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'hit') { spark(ctx, o.x - cx, o.y - cy, o.t / o.life, col); return; }
      if (o.part !== 'orb' || o.th === undefined) return;
      const g = o.grp, x = o.x - cx, y = o.y - cy - ORB_H, out = o.life - o.t, k = Math.min(1, o.t / ORB_IN);
      const al = Math.max(0, Math.min(1, k * 1.6, out / ORB_OUT)), sc = o.scale * (0.55 + 0.45 * k), dir = g.rot < 0 ? -1 : 1;
      // su estela: el trozo de órbita que acaba de recorrer, en tres tramos que se apagan
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col;
      for (let i = 0; i < 3; i++) {
        const a1 = o.th - dir * (0.08 + i * 0.2), a0 = a1 - dir * 0.22;
        ctx.globalAlpha = al * (0.42 - i * 0.13); ctx.lineWidth = (4.2 - i * 1.1) * sc;
        ctx.beginPath(); ctx.ellipse(o.ox - cx, o.oy - cy - ORB_H, o.R, o.R * ORB_SQ, 0, dir > 0 ? a0 : a1, dir > 0 ? a1 : a0); ctx.stroke();
      }
      ctx.restore();
      // el arma, mirando hacia donde gira (la tangente de la elipse); al golpear, su golpe (hit)
      const a = Math.atan2(Math.cos(o.th) * ORB_SQ * dir, -Math.sin(o.th) * dir);
      const part = o.flash > 0 && art && art.hit ? 'hit' : 'orb';
      if (!drawArt(ctx, art, part, x, y, { t: o.t, a, scale: sc, alpha: al })) orb(ctx, x, y, 4.5 * sc, col, a, 6 * sc); // provisional
    },
  };
  // El grupo de armas de la técnica J que giran ahora alrededor de P (sin contar las que se están desvaneciendo)
  function orbGroup(G, P, J) {
    for (const f of G.fx) if (f.part === 'orb' && f.grp && f.grp.owner === P && f.art === J.art && f.life - f.t > ORB_OUT) return f.grp;
    return null;
  }
  // Pone las armas del grupo g (o de uno nuevo, sin g) alrededor de P con las estadísticas s: añade las que falten hasta
  // s.n y las reparte; refresh: todas vuelven a durar s.dur s (al lanzarse; al subir de nivel, no: las nuevas duran lo
  // que les queda a las demás)
  function orbSet(G, P, s, J, g, refresh) {
    const area = ((G.S && G.S.area) || 1) * (s.areaK || 1), list = g ? G.fx.filter((f) => f.part === 'orb' && f.grp === g) : [];
    if (!g) g = { owner: P, ang: Math.random() * TAU, tick: G.time };
    g.rot = s.rot; g.R = s.orbit * area;
    const base = Object.assign({}, A.orbital.base, J.base || {}), scale = (s.size / base.size) * area;
    const left = list.length ? Math.max(0, list[0].life - list[0].t) : s.dur, m = list.length, n = Math.max(m, s.n);
    // las que ya estaban, por su orden alrededor, van a los huecos más parecidos a donde están (la primera no se mueve) y
    // las nuevas, a los que quedan
    const norm = (v) => ((v % TAU) + TAU) % TAU, r0 = m ? list[0].off : 0;
    list.sort((u, v) => norm(u.off - r0) - norm(v.off - r0));
    const o0 = m ? list[0].off : 0, used = new Set();
    list.forEach((f, i) => { const j = Math.round((i * n) / m) % n; used.add(j); f.slot = o0 + (j * TAU) / n; });
    for (let j = 0; j < n && list.length < n; j++) {
      if (used.has(j)) continue;
      const off = o0 + (j * TAU) / n;
      list.push(G.addFx(Object.assign(tag(J, 'orb'), { type: 'atk', grp: g, off, slot: off, x: P.x, y: P.y, life: refresh ? s.dur : left, ysort: true,
        hits: new Map(), flash: 0, update: orbAI })));
    }
    for (const f of list) {
      f.dmg = s.dmg; f.size = s.size * area; f.every = s.every; f.scale = scale; f.max = castMax;
      if (refresh && f.t >= ORB_IN) f.life = f.t + s.dur;
    }
  }
  // Lo que hace cada arma en cada momento (su update, como efecto: G.updateFx). Ver arriba
  function orbAI(G, f, dt) {
    const g = f.grp, P = g.owner;
    if (P !== G.P && !(G.clones && G.clones.includes(P)) && f.life - f.t > ORB_OUT) f.life = f.t + ORB_OUT; // (su clon se fue)
    if (g.tick !== G.time) { g.tick = G.time; g.ang += g.rot * dt; } // (el giro del grupo, una vez por fotograma)
    let dif = f.slot - f.off; dif -= Math.round(dif / TAU) * TAU; f.off += dif * Math.min(1, dt * ORB_SLIDE); // se recoloca
    const k = Math.min(1, f.t / ORB_IN), R = g.R * (0.3 + 0.7 * (1 - (1 - k) * (1 - k))); // (al salir, crece desde él)
    f.th = g.ang + f.off; f.R = R; f.ox = P.x; f.oy = P.y;
    f.x = P.x + Math.cos(f.th) * R; f.y = P.y + Math.sin(f.th) * R * ORB_SQ;
    f.flash = Math.max(0, f.flash - dt);
    if (G.over || f.t < ORB_IN || f.life - f.t < ORB_OUT) return; // (saliendo o desvaneciéndose: no golpea)
    // golpea a lo que toca; a cada enemigo, como mucho una vez cada `every` s
    const H = f.hits;
    for (const e of G.enemiesIn(f.x, f.y, f.size)) {
      if ((H.get(e) || 0) > G.time) continue;
      if (!G.vista(P.x, P.y, e.x, e.y)) continue; // (no a través de un muro)
      H.set(e, G.time + f.every);
      G.hitEnemy(e, f.dmg, { src: f.src, tipo: f.tipo });
      f.flash = ORB_FLASH;
      if ((G.hitFxN || 0) < HIT_FX_MAX) { G.hitFxN = (G.hitFxN || 0) + 1; G.addFx({ type: 'atk', prof: f.prof, part: 'hit', color: f.color, x: e.x, y: bodyY(e), life: 0.2, hitFx: true, max: f.max }); }
    }
    if (H.size > 40) for (const [e, t] of H) if (t <= G.time) H.delete(e); // (los que ya pueden volver a recibir)
  }

  // ---------- JUGADOR · Torretas estáticas / Minas en el terreno (Deployables; 05-12-2026, a petición) ----------
  // Cada vez que se lanza despliega `n` entidades estáticas (1 → 3 → 5) en el suelo, repartidas alrededor de quien la
  // lanza (a `ring` px, la primera hacia el enemigo más cercano y las demás a la misma distancia unas de otras: cubren
  // más terreno; si el sitio choca con un edificio o un elemento del mapa, más cerca, y si tampoco, a sus pies). Se
  // quedan donde se desplegaron aunque el personaje se mueva, durante `dur` s. Solo se lanza si hay algún enemigo a
  // `range` px (si no, se reintenta, 0,25 s). Límite: como mucho `cap` a la vez de la misma técnica (y de quien la
  // lanza: las de los clones del Kage Bunshin cuentan aparte); si se pasa, las más antiguas se van para dejar sitio.
  // Qué hace cada una lo dice su diseño (`kind` en su parte `dep`):
  // - 'turret' (**torreta**): sale (appear) y, cada `rate` s, si hay un enemigo a `seek` px (su radio de detección),
  //   carga (charge), se gira hacia él y le dispara (fire): un rayo (la parte `shot`) desde su boca (`muzzle`: [x, y] de
  //   su celda, mirando a la derecha) hasta él, que le hace `dmg` y lo mismo a los que tenga a `r` px (su área de
  //   impacto); luego se recompone (recover) y espera (idle). Al acabarse, se deshace (su aparición al revés).
  // - 'mine' (**mina**): se queda armada en el suelo (armed: plana, debajo de los personajes) y, en cuanto un enemigo
  //   entra en su radio de detección (`seek`), estalla (erupt): a los `hitAt` s, `dmg` a todos los enemigos a `r` px.
  //   Sin `wall`, se acaba ahí (o al agotar su tiempo sin estallar). Con `wall: s` (el Muro de Tierra), lo que sale se
  //   queda como un **muro** (settle, luego hold) hasta el final de su duración (y al menos `wall` s) que **bloquea el
  //   avance de los enemigos** (no el del personaje ni los proyectiles): un segmento horizontal de `block` [medio ancho,
  //   grosor] px, en fracciones del ancho de su celda; js/game.js aparta de él a los enemigos (efectos con `solid`). Los
  //   jefes no se bloquean (sí reciben el golpe). Al acabarse, se hunde (sus fotogramas de salir, al revés).
  // Mejoras (las del usuario): n, dur, cast, seek (+% radio de detección) y area (+% área de impacto: r) (ver stats).
  // Diseño: dep (la entidad; src, cols, rows, w, ax, ay en el suelo, mirror: mira hacia su objetivo, con la imagen a la
  // derecha) con sus fotogramas: cada estado, [primero, último, segundos] (o, los que van en bucle, idle y armed,
  // [primero, último, fps]); y shot (el rayo de la torreta, que se estira desde su boca hasta el enemigo: stretch, cap,
  // hk; dura `dur` s, 0,22 por defecto). Sin diseño, un disco de su color.
  const DEP_SQ = 0.75, DEP_FADE = 0.3, DEP_VANISH = 0.4, SHOT_W = 4;
  A.desplegable = {
    name: 'Torretas estáticas / Minas en el terreno', who: 'jugador', tag: 'Desplegable', color: '#c8a050',
    desc: 'Despliega en el suelo, alrededor del personaje, torretas que disparan solas a los enemigos cercanos o minas que estallan cuando se acercan.',
    base: { dmg: 12, cd: 8, n: 1, dur: 10, seek: 150, r: 16, rate: 1.2, range: 240, ring: 56, cap: 8 },
    levels: [{}, { n: 2 }, { dur: 0.25, cast: 0.1 }, { n: 2, seek: 0.25 }, { dmg: 0.25, area: 0.2 }],
    t: [
      'Despliega una torreta o mina estática en el suelo durante 10 segundos.',
      '+2 entidades desplegables (3 en total).',
      '+25% de duración y +10% de velocidad de lanzamiento.',
      '+2 entidades desplegables (5 en total) y +25% de radio de detección.',
      '+25% de potencia y +20% de área de impacto.',
    ],
    parts: {
      dep: 'la entidad desplegada: torreta (appear, idle, charge, fire, recover) o mina (armed, erupt y, si se queda como muro, settle y hold)',
      shot: 'el rayo de la torreta (se estira desde su boca hasta el enemigo)',
    },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P; let T = null, bd = Infinity;
      // (17-12-2026: ni por uno que está detrás de un muro, ni al otro lado de un muro: ver vista en js/game.js)
      for (const e of G.enemiesIn(P.x, P.y, s.range)) { if (e.chest || e.prop || e.dead) continue; const dd = (e.x - P.x) ** 2 + (e.y - P.y) ** 2; if (dd < bd && G.vista(P.x, P.y, e.x, e.y)) { bd = dd; T = e; } }
      if (!T) return false; // (nadie cerca: espera)
      const d = (J.art && J.art.dep) || {}, kind = d.kind || 'turret', a0 = Math.atan2(T.y - P.y, T.x - P.x);
      for (let i = 0; i < s.n; i++) {
        // su sitio: repartidas alrededor, la primera hacia el enemigo; si choca con algo, más cerca
        const a = a0 + (i * TAU) / s.n + rand(-0.15, 0.15);
        let x = P.x, y = P.y;
        for (const k of [1, 0.65, 0.35]) { const tx = P.x + Math.cos(a) * s.ring * k, ty = P.y + Math.sin(a) * s.ring * k * DEP_SQ; if (!G.world.blocked(tx, ty, 8) && G.vista(P.x, P.y, tx, ty)) { x = tx; y = ty; break; } }
        const turret = kind === 'turret';
        G.addFx(Object.assign(tag(J, 'dep'), { type: 'atk', kind, owner: P, x, y, life: s.dur, born: G.time, ysort: turret, under: !turret,
          st: turret ? 'appear' : 'armed', s0: 0, face: T.x >= x ? 1 : -1, cd: 0.3, target: null, fired: false,
          dmg: s.dmg, seek: s.seek, r: s.r, rate: s.rate, w: SHOT_W * (s.r / ((J.base && J.base.r) || A.desplegable.base.r)), update: depAI }));
      }
      // el límite: si hay más de cap de esta técnica (de quien la lanza), las más antiguas se van
      const mine = G.fx.filter((f) => f.part === 'dep' && f.src === J.id && f.art === J.art && f.st !== 'vanish').sort((u, v) => u.born - v.born);
      for (let i = 0; i < mine.length - s.cap; i++) depLeave(mine[i]);
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, d = art && art.dep, col = o.color || this.color;
      if (o.part === 'hit') { spark(ctx, o.x - cx, o.y - cy, o.t / o.life, col); return; }
      if (o.part === 'shot') { // el rayo: de la boca de la torreta al enemigo, apagándose al final
        const k = o.t / o.life, x = o.x - cx, y = o.y - cy, L = Math.hypot(o.x1 - o.x, o.y1 - o.y), a = Math.atan2(o.y1 - o.y, o.x1 - o.x), al = k < 0.6 ? 1 : (1 - k) / 0.4;
        if (!drawArt(ctx, art, 'shot', x, y, { a, len: L, w: o.w, t: o.t, alpha: al })) beam(ctx, x, y, o.x1 - cx, o.y1 - cy, o.w, col, al);
        return;
      }
      if (o.part !== 'dep') return;
      const x = o.x - cx, y = o.y - cy, left = o.life - o.t;
      if (!d) { // provisional: un disco (la mina, plano y pálido mientras está armada)
        const armed = o.st === 'armed' || o.from === 'armed';
        disc(ctx, x, y - (armed ? 0 : 9), armed ? 9 : 7 + (o.st === 'charge' ? 2 : 0), col, (armed ? 0.35 : 0.8) * Math.min(1, left / DEP_FADE), '#ffffff');
        return;
      }
      const [f, al] = depFrame(o, d);
      if (o.under) artMax = false; // (la mina armada, plana en el suelo, sin borde blanco: sus grietas finas se volvían blancas)
      drawArt(ctx, art, 'dep', x, y, { f, a: d.mirror && o.face < 0 ? Math.PI : 0, alpha: al });
    },
  };
  // Cambia de estado (el momento en que empieza, s0, en su reloj)
  const depSet = (f, st) => { f.st = st; f.s0 = f.t; };
  // Se va antes de tiempo (el límite) o al acabarse: se deshace en DEP_VANISH s (la mina armada, desvaneciéndose)
  function depLeave(f) {
    if (f.st === 'vanish') return;
    f.from = f.st; depSet(f, 'vanish'); f.solid = null;
    f.life = Math.min(f.life, f.t + (f.from === 'armed' ? DEP_FADE : DEP_VANISH));
  }
  // Qué fotograma toca y con qué opacidad, según su estado (ver arriba)
  function depFrame(o, d) {
    const u = o.t - (o.s0 || 0), run = (q, uu) => (q ? Math.min(q[1], q[0] + Math.floor((Math.max(0, uu) / (q[2] || 1)) * (q[1] - q[0] + 1))) : 0);
    const loop = (q) => (q ? q[0] + (Math.floor(o.t * (q[2] || 6)) % (q[1] - q[0] + 1)) : 0);
    switch (o.st) {
      case 'appear': return [run(d.appear, u), Math.min(1, u / 0.12)];
      case 'idle': return [loop(d.idle), 1];
      case 'charge': case 'fire': case 'recover': case 'erupt': case 'settle': return [run(d[o.st], u), 1];
      case 'hold': return [d.hold || 0, 1];
      case 'armed': return [loop(d.armed), Math.min(1, o.t / DEP_FADE, (o.life - o.t) / DEP_FADE)];
      case 'vanish': {
        const k = Math.min(1, u / Math.max(0.01, o.life - o.s0));
        if (o.from === 'armed') return [loop(d.armed), 1 - k];
        const q = d.vanish || d.appear || d.erupt; if (!q) return [0, 1 - k];
        // su aparición (o cómo sale) al revés
        return [d.vanish ? run(q, u) : q[1] - Math.min(q[1] - q[0], Math.floor(k * (q[1] - q[0] + 1))), Math.min(1, (1 - k) / 0.4)];
      }
    }
    return [0, 1];
  }
  // Lo que hace cada entidad en cada momento (su update, como efecto: G.updateFx). Ver arriba
  function depAI(G, f, dt) {
    const d = (f.art && f.art.dep) || {}, u = f.t - f.s0, dur = (q, def) => (q && q[2]) || def;
    if (f.st !== 'vanish' && f.life - f.t <= (f.st === 'armed' ? DEP_FADE : DEP_VANISH)) depLeave(f); // (se acaba)
    if (f.st === 'vanish' || G.over) return;
    if (f.kind === 'turret') {
      if (f.st === 'appear') { if (u >= dur(d.appear, 0.5)) depSet(f, 'idle'); return; }
      if (f.st === 'idle') {
        if ((f.cd -= dt) > 0) return;
        const T = G.nearest(f.x, f.y, f.seek); if (!T) { f.cd = 0.15; return; }
        f.target = T; f.face = T.x >= f.x ? 1 : -1; f.cd = f.rate; depSet(f, 'charge');
        return;
      }
      if (f.st === 'charge') {
        f.cd -= dt;
        if (u < dur(d.charge, 0.3)) return;
        // dispara: a su objetivo o, si ya no está, al más cercano; si no hay nadie, vuelve a esperar
        let T = f.target; if (!T || T.dead || T.hp <= 0 || !G.vista(f.x, f.y, T.x, T.y)) T = G.nearest(f.x, f.y, f.seek * 1.15); // (ni detrás de un muro)
        if (!T) { depSet(f, 'idle'); f.cd = 0.15; return; }
        f.face = T.x >= f.x ? 1 : -1;
        const [mx, my] = depMuzzle(f, d), ty = bodyY(T);
        G.addFx({ type: 'atk', prof: f.prof, part: 'shot', art: f.art, color: f.color, x: mx, y: my, x1: T.x, y1: ty, w: f.w, life: (f.art && f.art.shot && f.art.shot.dur) || 0.22, max: f.max });
        const hit = G.enemiesIn(T.x, T.y, f.r); if (!hit.includes(T)) hit.push(T);
        for (const e of hit) if (G.vista(T.x, T.y, e.x, e.y)) G.hitEnemy(e, f.dmg, { src: f.src, tipo: f.tipo });
        if ((G.hitFxN || 0) < HIT_FX_MAX) { G.hitFxN = (G.hitFxN || 0) + 1; G.addFx({ type: 'atk', prof: f.prof, part: 'hit', color: f.color, x: T.x, y: ty, life: 0.2, hitFx: true, max: f.max }); }
        depSet(f, 'fire');
        return;
      }
      if (f.st === 'fire') { f.cd -= dt; if (u >= dur(d.fire, 0.2)) depSet(f, 'recover'); return; }
      if (f.st === 'recover') { f.cd -= dt; if (u >= dur(d.recover, 0.15)) depSet(f, 'idle'); return; }
      return;
    }
    // mina
    if (f.st === 'armed') {
      if (f.t < DEP_FADE || !G.enemiesIn(f.x, f.y, f.seek).some((e) => !e.chest && !e.prop && !e.dead)) return;
      depSet(f, 'erupt'); f.under = false; f.ysort = true;
      if (d.wall) f.life = Math.max(f.life, f.t + dur(d.erupt, 0.4) + d.wall + DEP_VANISH); // (el muro dura al menos `wall` s)
      return;
    }
    if (f.st === 'erupt') {
      if (!f.fired && u >= (d.hitAt || 0)) { // estalla: a todos los de su área
        f.fired = true;
        for (const e of G.enemiesIn(f.x, f.y, f.r)) {
          if (!G.vista(f.x, f.y, e.x, e.y)) continue; // (no a través de un muro)
          G.hitEnemy(e, f.dmg, { src: f.src, tipo: f.tipo });
          if ((G.hitFxN || 0) < HIT_FX_MAX && !e.prop) { G.hitFxN = (G.hitFxN || 0) + 1; G.addFx({ type: 'atk', prof: f.prof, part: 'hit', color: f.color, x: e.x, y: bodyY(e), life: 0.2, hitFx: true, max: f.max }); }
        }
        if (d.wall) { const w = d.w || 40, b = d.block || [0.35, 0.12]; f.solid = { hw: b[0] * w, r: b[1] * w }; } // (desde aquí, muro)
      }
      if (u >= dur(d.erupt, 0.4)) { if (d.wall) depSet(f, 'settle'); else f.life = f.t; } // (sin muro, su estallido era lo último)
      return;
    }
    if (f.st === 'settle' && u >= dur(d.settle, 0.5)) depSet(f, 'hold');
  }
  // La boca de la torreta (muzzle, en su celda; mirando hacia su objetivo), en px del juego
  function depMuzzle(f, d) {
    const im = d.src && artImg(d.src), w = d.w || 40, h = im ? w * ((im.naturalHeight / (d.rows || 1)) / (im.naturalWidth / (d.cols || 1))) : w;
    const m = d.muzzle || [0.5, 0.5], ax = d.ax === undefined ? 0.5 : d.ax, ay = d.ay === undefined ? 0.5 : d.ay;
    return [f.x + (m[0] - ax) * w * (d.mirror ? f.face : 1), f.y + (m[1] - ay) * h];
  }

  // ---------- JUGADOR · Ataque frontal con evolución radial (Mecánica G; Frontal to Radial Attack; 05-12-2026, por la noche, a petición) ----------
  // (Hubo otro ese mismo día, que golpeaba hacia donde miraba el personaje: se quitó entero, a petición, y volvió esa
  // misma noche con esta descripción nueva y el mismo diseño de Calidus Brachium.)
  // Un golpe (un puño) que sale de quien lo lanza hacia el enemigo más cercano que se le acerca: antes de cada golpe lo
  // busca en su radio de detección (su alcance, `len`, y `seek` px más, para dar al que está a punto de llegar; ver
  // frontTarget), el personaje se gira hacia él (se mueva hacia donde se mueva, sin pararse; apuntando con el ratón,
  // hacia el ratón) y lo lanza hacia allí. Sin nadie en ese radio no se lanza: el personaje sigue mirando hacia donde
  // miraba y espera (se reintenta cada 0,25 s). Los clones del Kage Bunshin, hacia el más cercano a ellos.
  // Se estira a `spd` px/s hasta `len` px (su alcance), pegado a quien lo lanza (le sigue), y daña una vez a cada
  // enemigo de su área de impacto (no solo al que buscaba): lo que barre el golpe, una franja de `w` px de ancho desde
  // quien lo lanza hasta donde llega (nada de lo que tiene detrás). Al llegar, golpea (solo se ve) y se deshace.
  // Niveles 1 a 4: el mismo golpe, con más alcance y potencia. En el 5 evoluciona: `n` golpes a la vez (8), repartidos
  // por igual alrededor (cada 45°), cada uno con todas sus mejoras; ya no se gira hacia nadie (cubren todas las
  // direcciones): solo espera a que haya alguien en su radio, y el primero sale hacia él.
  // Efecto propio (en su base): burn: s → le quema (burnOn): arde esos segundos y cada `tick` s recibe burnK × el daño
  // del golpe por segundo (los jefes también: es daño, no un estado). Calidus Brachium.
  // Mejoras: len (+% alcance), dmg y, en el 5, n (los 8 golpes).
  // Diseño: fist, el puño entero mirando a la derecha (gira hacia donde va y, hacia la izquierda, se voltea de arriba
  // abajo), pegado a quien lo lanza: de él (FIST_GAP px por delante) hasta su alcance. src, cols, rows, w (ancho de la
  // celda en px del juego con el alcance de su base: con más alcance se alarga, y con más anchura, la `w` de su base,
  // engorda), ax y ay (el punto de la celda que va en quien lo lanza: ax 0, su borde de atrás), lift (px sobre el suelo:
  // a la altura del cuerpo), grow [primero, último] (sus fotogramas mientras se estira, según lo que lleva), hit
  // [primero, último] (al llegar, durante stay s) y stay. radial (opcional): en su nivel máximo, con sus `n` golpes, en
  // vez de un puño por golpe, un estallido centrado en quien lo lanza que crece con ellos (los golpes no se ven: es él),
  // girado con el primero (sus rayos, hacia donde van): src, cols, rows, w (ancho de la celda de referencia), ax y ay (su
  // centro), tip (lo lejos que quedan del centro las puntas de sus rayos, en fracciones del ancho de la celda: crece hasta
  // que llegan a donde van los golpes), start (px desde quien lo lanza a los que salen sus golpes), lift, grow [primero,
  // último] (mientras crece), end [primero, último] (al llegar, durante stay s) y stay. boom (opcional): un estallido
  // aparte al llegar cada puño, centrado donde llega. Sin diseño, un puño provisional de su color que va hasta donde llega
  // y un estallido de discos.
  const FIST_STAY = 0.22, FIST_BOOM = 0.3, FIST_GAP = 6;
  // Qué fotograma toca en un tramo q [primero, último] con u (de 0 a 1: lo que lleva de ese tramo; también el Barrido)
  const spanFrame = (q, u) => q[0] + Math.min(q[1] - q[0], Math.floor(Math.max(0, u) * (q[1] - q[0] + 1)));
  A.frontal = {
    name: 'Ataque frontal', who: 'jugador', tag: 'Frontal', color: '#6c6cff', gesture: true,
    desc: 'Un gran golpe hacia el enemigo más cercano, que daña a todos los enemigos de su área de impacto; en su nivel máximo evoluciona y sale en todas las direcciones a la vez.',
    base: { dmg: 26, cd: 2.2, n: 1, len: 150, seek: 10, spd: 1100, w: 56, burn: 0, burnK: 0.2, tick: 0.5 },
    levels: [{}, { len: 0.2 }, { dmg: 0.25 }, { len: 0.25, dmg: 0.2 }, { n: 7 }],
    t: [
      'Lanza un gran golpe hacia el enemigo más cercano que se acerca (el personaje se gira hacia él) que daña a todos los enemigos de su área de impacto.',
      '+20% de alcance.',
      '+25% de potencia.',
      '+25% de alcance y +20% de potencia.',
      'Evoluciona: 8 golpes a la vez, en todas las direcciones, con todas sus mejoras.',
    ],
    parts: {
      fist: 'el puño entero, mirando a la derecha (gira hacia donde va), desde quien lo lanza hasta su alcance: se estira (grow) y golpea al llegar (hit)',
      radial: 'en su nivel máximo (opcional), el estallido alrededor de quien lo lanza que crece con sus golpes (grow) y se deshace (end); sus rayos, hacia donde van',
      boom: 'el estallido al llegar el golpe (opcional), centrado donde llega',
    },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P;
      // a quién: el más cercano que se acerca, en su radio de detección (nadie: espera, sin girarse)
      const T = frontTarget(G, P, s.len + (s.seek || 0)); if (!T) return false;
      const M = !s.from && G.mouseAim ? G.mouseAim() : null;
      const a0 = M && Math.hypot(M.x - P.x, M.y - P.y) > 4 ? Math.atan2(M.y - P.y, M.x - P.x) : Math.atan2(T.y - P.y, T.x - P.x);
      const sc = s.w / ((J.base && J.base.w) || A.frontal.base.w), art = J.art || {};
      const rad = s.n > 1 && art.radial, d = rad || art.fist; // (en su nivel máximo, con estallido: él, en vez de los puños)
      // h0: lo lejos de quien lo lanza que salen sus golpes (el estallido, en start); fly: lo que tardan en llegar a su
      // alcance; luego, stay s golpeando (o deshaciéndose). kx: lo que se alarga el dibujo del puño para llegar a su
      // alcance (con el de su base, nada; sc, con la anchura, lo engorda)
      const h0 = rad ? d.start || 0 : 0, kx = s.len / ((J.base && J.base.len) || A.frontal.base.len) / sc;
      const fly = Math.max(0, s.len - h0) / s.spd, life = fly + (d && d.stay !== undefined ? d.stay : FIST_STAY);
      // se gira hacia él (niveles 1 a 4; en el 5, con golpes en todas las direcciones, no hace falta)
      if (!s.from && s.n < 2) G.aim(P.x + Math.cos(a0) * 60, P.y + Math.sin(a0) * 60, 0.3);
      for (let i = 0; i < s.n; i++) {
        const a = a0 + (i * TAU) / s.n, ux = Math.cos(a), uy = Math.sin(a);
        G.addFx(Object.assign(tag(J, 'fist'), { type: 'atk', owner: P, s, sc, kx, a, ux, uy, h0, fly, L: h0, x: P.x + ux * h0, y: P.y + uy * h0, life, hide: !!rad, hit: new Set(), ysort: !rad, update: fistAI }));
      }
      if (rad) G.addFx(Object.assign(tag(J, 'radial'), { type: 'atk', owner: P, s, a: a0, h0, fly, L: h0, x: P.x, y: P.y, life, ysort: true, update: radialAI }));
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'hit') { spark(ctx, o.x - cx, o.y - cy, o.t / o.life, col); return; }
      if (o.part === 'burn') { burnDraw(ctx, o, o.x - cx, o.y - cy, col); return; }
      if (o.part === 'boom') {
        const k = o.t / o.life;
        if (!drawArt(ctx, art, 'boom', o.x - cx, o.y - cy, { t: o.t, life: o.life, k, scale: o.sc, alpha: Math.min(1, (1 - k) / 0.3) })) {
          disc(ctx, o.x - cx, o.y - cy, (10 + 22 * k) * o.sc, col, 0.5 * (1 - k), '#ffffff'); // provisional: un estallido de su color
          disc(ctx, o.x - cx, o.y - cy, (6 + 10 * k) * o.sc, '#ffffff', 0.7 * (1 - k));
        }
        return;
      }
      const al = Math.min(1, (o.life - o.t) / 0.08), u = o.t < o.fly ? o.t / o.fly : (o.t - o.fly) / Math.max(0.01, o.life - o.fly);
      if (o.part === 'radial') { // su estallido, centrado en quien lo lanza, con las puntas de sus rayos donde van sus golpes
        const d = art && art.radial, P = o.owner; if (!d) return;
        const f = o.t < o.fly ? spanFrame(d.grow || [0, 0], u) : spanFrame(d.end || d.grow || [0, 0], u), C = Math.max(8, o.L) / (d.tip || 0.45);
        ctx.save();
        ctx.translate(P.x - cx, P.y - cy - (d.lift || 0));
        ctx.rotate(o.a);
        drawArt(ctx, art, 'radial', 0, 0, { f, scale: C / (d.w || 100), alpha: al });
        ctx.restore();
        return;
      }
      if (o.part !== 'fist' || o.hide) return;
      const d = art && art.fist, k = o.t / o.life, lift = d ? d.lift || 0 : 14, P = o.owner;
      if (d) { // pegado a quien lo lanza, girado hacia donde va (ver arriba): mientras se estira, sus fotogramas grow; al llegar, los hit
        const f = o.t < o.fly ? spanFrame(d.grow || [0, 0], u) : spanFrame(d.hit || d.grow || [0, 0], u);
        ctx.save();
        ctx.translate(P.x + o.ux * FIST_GAP - cx, P.y + o.uy * FIST_GAP - cy - lift);
        ctx.rotate(o.a); if (Math.cos(o.a) < -0.01) ctx.scale(1, -1);
        ctx.scale(o.kx || 1, 1);
        const ok = drawArt(ctx, art, 'fist', 0, 0, { f, scale: o.sc, alpha: al });
        ctx.restore();
        if (ok) return;
      }
      // provisional: la estela del golpe desde quien lo lanza y, delante, el puño
      const x = o.x - cx, y = o.y - cy - lift, bx = P.x + o.ux * 10 - cx, by = P.y + o.uy * 10 - cy - lift, r = o.s.w * 0.32;
      beam(ctx, bx, by, x - o.ux * r, y - o.uy * r, o.s.w * 0.45, col, al * 0.6);
      orb(ctx, x, y, r, col, o.a, r * 0.8 * (1 - Math.min(1, k * 2)));
    },
  };
  // El enemigo más cercano que se acerca a P (quien lanza el golpe), a r px como mucho (más su radio): entre los que van
  // hacia él o están quietos (pegados a él, golpeándole; su paso, e.vx y e.vy: ver updateEnemies en js/game.js), el más
  // cercano; si solo hay alguno que se aleja (el Tirador, que guarda las distancias), el más cercano de esos. Ni cofres ni objetos. Sin
  // nadie, null
  function frontTarget(G, P, r) {
    let best = null, bd = Infinity, away = null, ad = Infinity;
    G.query(P.x, P.y, r, (e) => {
      if (e.dead || e.prop || e.chest || e.hp <= 0) return;
      const dx = P.x - e.x, dy = P.y - e.y, d2 = dx * dx + dy * dy, rr = r + (e.r || 5);
      if (d2 > rr * rr) return;
      if ((e.vx || 0) * dx + (e.vy || 0) * dy >= 0) { if (d2 < bd) { bd = d2; best = e; } } else if (d2 < ad) { ad = d2; away = e; }
    });
    return best || away;
  }
  // Lo que hace cada golpe en cada momento (su update, como efecto: G.updateFx). Ver arriba
  function fistAI(G, f, dt) {
    const s = f.s, P = f.owner;
    if (P !== G.P && !(G.clones && G.clones.includes(P))) { f.life = Math.min(f.life, f.t); return; } // (su clon se fue)
    // (12-12-2026: un muro lo para; ahí choca con él: Lw, hasta dónde llega sin atravesarlo)
    const x0 = P.x, y0 = P.y, Lw = s.len * G.world.rayClip(x0, y0, x0 + f.ux * s.len, y0 + f.uy * s.len), tope = G.world.tope, L = (f.L = Math.min(s.len, Lw, f.h0 + s.spd * f.t));
    if (tope && Lw < s.len && f.h0 + s.spd * f.t >= Lw && G.golpeTope && !f.done) G.golpeTope(tope, f.hit); // (llega a una roca grande: le cuenta un golpe)
    f.x = x0 + f.ux * L; f.y = y0 + f.uy * L;
    if (f.done || G.over) return;
    // su área de impacto: lo que ha barrido (de quien lo lanza hasta donde llega, w px de ancho), una vez a cada uno
    const hw = s.w / 2;
    G.query((x0 + f.x) / 2, (y0 + f.y) / 2, L / 2 + hw, (e) => {
      if (f.hit.has(e) || e.dead) return;
      const dx = e.x - x0, dy = e.y - y0, r = e.r || 5, al = dx * f.ux + dy * f.uy;
      if (al < -r || al > L + r || Math.abs(dx * f.uy - dy * f.ux) > hw + r) return;
      f.hit.add(e);
      G.hitEnemy(e, s.dmg, { src: f.src, tipo: f.tipo });
      if ((G.hitFxN || 0) < HIT_FX_MAX && !e.prop && !e.chest) { G.hitFxN = (G.hitFxN || 0) + 1; G.addFx({ type: 'atk', prof: f.prof, part: 'hit', color: f.color, x: e.x, y: bodyY(e), life: 0.2, hitFx: true, max: f.max }); }
      burnOn(G, f, e);
    });
    if (L >= s.len || (Lw < s.len && L >= Lw)) { // llega (o a un muro): estalla (solo se ve; con diseño, si trae su boom: si no, su golpe va en su hoja)
      f.done = true;
      if (L < s.len) G.choque(f.x, f.y - (f.uy > 0 ? 0 : 14), f.color);
      const d = f.art && f.art.fist;
      if (!f.hide && (!d || f.art.boom)) G.addFx({ type: 'atk', prof: f.prof, part: 'boom', art: f.art, color: f.color, x: f.x, y: f.y - (d ? d.lift || 0 : 14), sc: f.sc, life: FIST_BOOM, max: f.max });
    }
  }
  // El estallido de su nivel máximo (radial): sigue a quien lo lanza y crece al paso de sus golpes (L, como el de ellos)
  function radialAI(G, f) {
    const P = f.owner;
    if (P !== G.P && !(G.clones && G.clones.includes(P))) { f.life = Math.min(f.life, f.t); return; } // (su clon se fue)
    f.L = Math.min(f.s.len, f.h0 + f.s.spd * f.t); f.x = P.x; f.y = P.y;
  }
  // ---- Quemadura (la del Ataque frontal) ----
  // El enemigo e arde f.s.burn s: cada f.s.tick s recibe f.s.burnK × el daño del golpe por segundo (de su tipo, apuntado a
  // su técnica). Si ya ardía por la misma técnica, se renueva (no se suma). Mientras arde, unas llamas en él (burnDraw) y
  // e.burnT (hasta cuándo), con el que js/game.js lo tiñe de naranja, parpadeando. Los jefes también arden
  function burnOn(G, f, e) {
    const s = f.s; if (!s.burn || e.chest || e.prop || e.dead || e.hp <= 0) return;
    e.burnT = Math.max(e.burnT || 0, G.time + s.burn);
    const m = e.burns || (e.burns = {}), o = m[f.src], dps = s.dmg * s.burnK;
    if (o && o.host === e && o.t < o.life) { o.life = o.t + s.burn; o.dps = Math.max(o.dps, dps); return; }
    m[f.src] = G.addFx({ type: 'atk', prof: f.prof, part: 'burn', host: e, src: f.src, tipo: f.tipo, color: f.color, x: e.x, y: e.y, life: s.burn, dps, tick: s.tick, next: s.tick,
      scale: trapScale(e), ysort: true, zy: 0.5, max: f.max, update: burnAI }) || null;
  }
  function burnAI(G, f, dt) {
    const e = f.host; if (!e) return;
    if (e.dead || e.hp <= 0) { f.host = null; f.life = Math.min(f.life, f.t + 0.2); return; } // (se apaga)
    f.x = e.x; f.y = e.y;
    while (f.t >= f.next - 1e-6 && f.next <= f.life + 1e-6) {
      f.next += f.tick;
      G.hitEnemy(e, f.dps * f.tick, { src: f.src, tipo: f.tipo, dot: true });
      if (e.dead || e.hp <= 0) break;
    }
  }
  // Las llamas de un enemigo que arde: tres lenguas de fuego que suben y parpadean, a sus pies (más grandes en los jefes)
  function burnDraw(ctx, o, x, y, col) {
    const k = o.scale || 1, a = Math.min(1, (o.life - o.t) / 0.25, o.t / 0.1);
    const tongue = (fx, fy, w, h) => { ctx.beginPath(); ctx.moveTo(fx - w, fy); ctx.quadraticCurveTo(fx - w, fy - h * 0.55, fx, fy - h); ctx.quadraticCurveTo(fx + w, fy - h * 0.55, fx + w, fy); ctx.arc(fx, fy, w, 0, Math.PI); ctx.fill(); };
    ctx.save(); ctx.globalAlpha *= Math.max(0, a);
    for (let i = 0; i < 3; i++) {
      const ph = o.t * 11 + i * 2.1, h = (9 + Math.sin(ph) * 3) * k, w = 3.4 * k, fx = x + (i - 1) * 5 * k, fy = y - 2 + Math.abs(i - 1) * 2 * k;
      ctx.fillStyle = '#ff4a12'; tongue(fx, fy, w, h);
      ctx.fillStyle = '#ffc93a'; tongue(fx, fy, w * 0.5, h * 0.55);
    }
    ctx.restore();
  }

  // ---------- JUGADOR · Barrido horizontal (Mecánica F; 05-12-2026, por la noche, a petición) ----------
  // Una onda alargada, estrecha y de lado (una pared de energía) que aparece justo delante de quien la lanza (a
  // SWEEP_GAP px) y avanza en línea recta, a `spd` px/s, hacia el enemigo más cercano (antes de lanzarla, el personaje se
  // gira hacia él, se mueva hacia donde se mueva; apuntando con el ratón, hacia el ratón), en cualquiera de los 360°: de
  // lado respecto a hacia donde va (si el enemigo está a la derecha, la línea va de arriba abajo y avanza hacia la
  // derecha; si está arriba, de lado a lado y avanza hacia arriba; en diagonal, inclinada). Mantiene su forma, su largo
  // y su dirección todo el camino y daña una vez a cada enemigo que atraviesa, sin detenerse ni desviarse. No va pegada
  // a quien la lanza, no gira ni crece, y no deja rastro: al recorrer `len` px, desaparece. Los edificios no la paran.
  // Se lanza si hay algún enemigo a `len` px como mucho. Con más barridos (n), salen seguidos, cada `gap` s, y cada uno
  // busca de nuevo al enemigo más cercano antes de salir (sin nadie, va hacia donde fue el anterior).
  // Su forma: w, su anchura (lo que mide de un extremo al otro; +25 % en el nivel 2, y con el área de las pasivas) y
  // thk, su grosor (la franja que golpea, de delante atrás; con más anchura, proporcional).
  // Sin efectos propios: solo daña. (Unas horas, esa misma noche, cada ataque con nombre tuvo el suyo: curvada, la Onda
  // Cortante de Agua; arrastrar, el Tsunami de Arena; más daño, el Corte Dimensional; aturdir, el Thunderbolt;
  // congelar, Soul Parade, y empujar, el Kiai. Se quitaron todos, a petición, con lo que los hacía en js/game.js.)
  // Mejoras: w (+% anchura), n (+barridos), cast, len (+% distancia) y dmg.
  // Diseño: sweep, la onda entera, de lado (de izquierda a derecha) y con lo de arriba hacia donde avanza (gira hacia
  // donde va): src, cols, rows, w (ancho de la celda en px del juego con la anchura de su base: con más anchura, más
  // grande), ax y ay (su centro: el punto de la celda que va en su línea), lift (px sobre el suelo), appear [primero,
  // último, segundos] (al aparecer), loop [primero, último, fps] (mientras avanza, en bucle) y end [primero, último,
  // segundos] (al final de su recorrido, mientras se deshace). Sin diseño, una franja de su color.
  const SWEEP_GAP = 12; // (20 hasta el 18-12-2026: más pegado al personaje, ver LAUNCH_K)
  A.barrido = {
    name: 'Barrido horizontal', who: 'jugador', tag: 'Barrido', color: '#cfd6e6', gesture: true,
    desc: 'Una onda alargada que aparece delante del personaje y avanza en línea recta hacia el enemigo más cercano, dañando a todos los enemigos que atraviesa; con las mejoras, varias oleadas seguidas.',
    // (dmg 14 desde el 15-12-2026: ver README; antes, 20. cd 4,6 desde el 16-12-2026, Sergio: «los ataques de barrido en
    // horizontal del jugador tendrán más cooldown, añádele 2 segundos»; antes, 2,6)
    base: { dmg: 14, cd: 4.6, n: 1, w: 120, thk: 26, len: 220, spd: 260, gap: 0.25 },
    levels: [{}, { w: 0.25 }, { n: 1, cast: 0.1 }, { n: 1, len: 0.25 }, { dmg: 0.25 }],
    t: [
      'Lanza un barrido: una onda alargada que avanza en línea recta hacia el enemigo más cercano y daña a todos los enemigos que atraviesa.',
      '+25% de anchura de la línea.',
      '+1 barrido (2 en total) y +10% de velocidad de lanzamiento.',
      '+1 barrido (3 en total) y +25% de distancia recorrida.',
      '+25% de potencia.',
    ],
    parts: {
      sweep: 'la onda entera, de lado (de izquierda a derecha) y con lo de arriba hacia donde avanza (gira hacia donde va): aparece (appear), avanza en bucle (loop) y se deshace al final de su recorrido (end)',
      hit: 'el impacto al dar a un enemigo (opcional)',
    },
    art: {},
    fire(G, s, J) {
      const from = s.from, P0 = from || G.P;
      if (!G.nearest(P0.x, P0.y, s.len)) return false; // (nadie a su alcance: espera)
      const mx = castMax, sc = s.w / ((J.base && J.base.w) || A.barrido.base.w);
      let last = null;
      // uno: desde donde está ahora quien la lanza, hacia el más cercano en ese momento
      const launch = () => {
        if (from && !(G.clones && G.clones.includes(from))) return; // (su clon se fue)
        const P = from || G.P, M = !from && G.mouseAim ? G.mouseAim() : null, T = M || G.nearest(P.x, P.y, s.len);
        const a = T ? Math.atan2(T.y - P.y, T.x - P.x) : last; if (a === null) return;
        last = a;
        if (!from) G.aim(P.x + Math.cos(a) * 60, P.y + Math.sin(a) * 60, 0.3); // (se gira hacia allí)
        const ux = Math.cos(a), uy = Math.sin(a);
        G.addFx(Object.assign(tag(J, 'sweep'), { max: mx, type: 'atk', s, sc, a, ux, uy, x: P.x + ux * SWEEP_GAP, y: P.y + uy * SWEEP_GAP,
          hw: s.w / 2, ht: (s.thk * sc) / 2, life: Math.max(0.1, (s.len - SWEEP_GAP) / s.spd), hit: new Set(), update: sweepAI }));
      };
      launch();
      // los siguientes, cada gap s (con su sonido y, el personaje, su gesto)
      for (let i = 1; i < s.n; i++) G.addFx({ type: 'atk', prof: 'barrido', part: 'queue', at: i * s.gap, life: i * s.gap + 0.05,
        update: (g, f) => {
          if (f.done || f.t < f.at || g.over) return;
          f.done = true; launch();
          if (SS.Audio) SS.Audio.sfx('cast');
          if (!from && g.castGesture) g.castGesture();
        } });
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'hit') { const k = o.t / o.life; if (!drawArt(ctx, art, 'hit', o.x - cx, o.y - cy, { k, t: o.t, life: o.life })) spark(ctx, o.x - cx, o.y - cy, k, col); return; }
      if (o.part !== 'sweep') return;
      const d = art && art.sweep, lift = d ? (d.lift === undefined ? 8 : d.lift) : 10;
      if (d) { // de lado, con lo de arriba hacia donde va: aparece, avanza en bucle y se deshace al final
        const F = d.appear || [0, 0, 0.1], L = d.loop || [F[1], F[1], 8], E = d.end || [L[1], L[1], 0.15], te = o.life - E[2];
        const f = o.t < F[2] ? spanFrame(F, o.t / F[2]) : o.t >= te ? spanFrame(E, (o.t - te) / E[2]) : L[0] + (Math.floor((o.t - F[2]) * L[2]) % (L[1] - L[0] + 1));
        ctx.save();
        ctx.translate(o.x - cx, o.y - cy - lift);
        ctx.rotate(o.a + Math.PI / 2);
        const ok = drawArt(ctx, art, 'sweep', 0, 0, { f, scale: o.sc });
        ctx.restore();
        if (ok) return;
      }
      // provisional: una franja de su color de un extremo al otro
      const vx = -o.uy, vy = o.ux, x = o.x - cx, y = o.y - cy - lift, al = Math.min(1, (o.life - o.t) / 0.15, o.t / 0.08);
      beam(ctx, x + vx * o.hw, y + vy * o.hw, x - vx * o.hw, y - vy * o.hw, o.ht * 2, col, al);
    },
  };
  // Lo que hace cada barrido en cada momento (su update, como efecto: G.updateFx). Ver arriba
  function sweepAI(G, f, dt) {
    const s = f.s, step = s.spd * dt;
    if (f.muro) return; // (ya ha chocado con un muro: se deshace ahí)
    f.x += f.ux * step; f.y += f.uy * step;
    // (12-12-2026: un muro lo para; ahí choca con él y se deshace)
    if (G.world.solidAt(f.x, f.y)) { f.muro = true; if (G.golpeTope) G.golpeTope(G.world.tope, f.hit); f.x -= f.ux * step; f.y -= f.uy * step; G.choque(f.x, f.y - (f.uy > 0 ? 0 : 10), f.color); f.life = Math.min(f.life, f.t + 0.12); return; }
    if (G.over) return;
    // su franja: hw a cada lado de su línea y ht por delante y por detrás (más lo que ha avanzado ahora, para no saltarse
    // a nadie); una vez a cada uno
    const vx = -f.uy, vy = f.ux, hw = f.hw, ht = f.ht;
    G.query(f.x, f.y, hw + ht + step, (e) => {
      if (e.dead || f.hit.has(e) || !G.vista(f.x, f.y, e.x, e.y)) return;
      const dx = e.x - f.x, dy = e.y - f.y, r = e.r || 5;
      if (Math.abs(dx * vx + dy * vy) > hw + r) return;
      const al = dx * f.ux + dy * f.uy;
      if (al > ht + r || al < -ht - r - step) return;
      f.hit.add(e);
      G.hitEnemy(e, s.dmg, { src: f.src, tipo: f.tipo });
      if ((G.hitFxN || 0) < HIT_FX_MAX && !e.prop && !e.chest) { G.hitFxN = (G.hitFxN || 0) + 1; G.addFx({ type: 'atk', prof: f.prof, part: 'hit', art: f.art, color: f.color, x: e.x, y: bodyY(e), life: 0.2, hitFx: true, max: f.max }); }
    });
  }

  // ---------- JUGADOR · Ataque de teletransporte encadenado (Mecánica H; Chained Teleport Attack; 05-12-2026, a petición) ----------
  // El personaje desaparece de donde está y aparece al instante junto a un enemigo cercano (al otro lado de él, como si
  // lo hubiera atravesado) y le golpea. Con las mejoras encadena varios teletransportes seguidos (n: 1 en el nivel 1, sin
  // cadena; 5 en el máximo), cada uno contra un enemigo: golpea y desaparece enseguida hacia el siguiente.
  // A quién: antes de cada salto, entre los enemigos que hay a `seek` px (su radio de alcance) de donde está el personaje
  // en ese momento (no de donde empezó): en el primero, el más cercano; en los siguientes, uno al azar de los que aún no
  // ha golpeado en esta secuencia y, si no queda ninguno, uno de los ya golpeados (con más de uno, otro que el último).
  // Ni cofres ni objetos. Sin ningún enemigo a su alcance no se lanza (se reintenta en 0,25 s); si se queda sin enemigos
  // a mitad, la secuencia se acaba ahí.
  // Mientras dura (G.P.warp, ver js/game.js) el personaje es invulnerable y no se controla: no se mueve con el joystick ni
  // con las teclas. Al acabar se queda donde dio el último golpe (no vuelve), recupera el control al instante y deja de
  // ser invulnerable. Entre el final de una secuencia y el principio de la siguiente, al menos WARP_FREE s de control
  // (si la recarga es muy corta, no se encadenan una tras otra sin dejarle moverse).
  // Cada salto: donde desaparece, su efecto (blink); unas estelas de velocidad de su color del sitio que deja al que
  // llega (warpTrail) e imágenes residuales del personaje por el camino (sus fantasmas, P.ghosts, como el dash del Super
  // Saiyan). Durante WARP_HIDE s no se le ve; luego aparece, se gira hacia el enemigo y le golpea (su gesto de golpear,
  // el puñetazo). Ritmo: `spd` saltos por segundo (su «velocidad de movimiento»).
  // Golpe: s.dmg al enemigo y a lo que tenga a `r` px (un poco de área; con la de las pasivas, más), con su efecto (strike).
  // Al acabar, donde se queda el personaje, su efecto final (end).
  // Los clones del Kage Bunshin no se mueven: la secuencia va de enemigo en enemigo desde ellos, con sus estelas y sus
  // golpes (sin imágenes residuales).
  // Mejoras: n (+teletransportes), seek (+% radio de alcance), cast, spd (+% velocidad de movimiento: más saltos por
  // segundo) y dmg.
  // Diseño (una hoja, con cada parte en sus fotogramas): blink, donde desaparece en cada salto (sin girar); strike, el
  // golpe, centrado en el cuerpo del enemigo y girado hacia donde iba el salto (la imagen mira a la derecha; con flip,
  // hacia la izquierda se voltea de arriba abajo), y end (opcional), al acabar, donde se queda el personaje (sin girar).
  // De cada una: src, cols, rows, w (ancho de la celda en px del juego), ax y ay (el punto de la celda que va en su sitio:
  // en blink y end, a sus pies, más lift px por encima), rot y flip (strike), frames [primero, último] (repartidos a lo
  // largo de su vida) y dur (segundos). Sin diseño, discos y chispas de su color.
  const WARP_HIDE = 0.04, WARP_HOLD = 0.12, WARP_GAP = 6, WARP_FREE = 0.4, WARP_LIFT = 14;
  A.teletransporte = {
    name: 'Ataque de teletransporte encadenado', who: 'jugador', tag: 'Teletransporte', color: '#f03cff',
    desc: 'El personaje se teletransporta junto a un enemigo cercano y lo golpea; con las mejoras, encadena varios teletransportes entre enemigos distintos. Es invulnerable mientras dura y se queda donde da el último golpe.',
    base: { dmg: 30, cd: 3.4, n: 1, seek: 140, spd: 7, r: 14 },
    levels: [{}, { n: 1, seek: 0.1 }, { n: 1, cast: 0.1 }, { n: 1, spd: 0.2 }, { n: 1, dmg: 0.25 }],
    t: [
      'Se teletransporta junto a un enemigo cercano y lo golpea. Es invulnerable mientras dura y se queda donde da el golpe.',
      '+1 teletransporte (2 encadenados) y +10% de radio de alcance.',
      '+1 teletransporte (3 encadenados) y +10% de velocidad de lanzamiento.',
      '+1 teletransporte (4 encadenados) y +20% de velocidad de movimiento.',
      '+1 teletransporte (5 encadenados) y +25% de potencia.',
    ],
    parts: {
      blink: 'donde desaparece el personaje en cada salto (sin girar)',
      strike: 'el golpe en cada enemigo, mirando a la derecha (gira hacia donde iba el salto)',
      end: 'al acabar la secuencia, donde se queda el personaje (opcional; sin girar)',
    },
    art: {},
    fire(G, s, J) {
      const from = s.from, P = from || G.P;
      // el personaje: no si ya está en una, ni justo después de otra (WARP_FREE), ni mientras le empuja la onda de un jefe
      if (!from && (G.P.warp || G.P.dashT > 0 || (G.P.warpFree || 0) > G.time)) return false;
      if (!warpPick(G, P, s.seek, null, null)) return false; // (nadie a su alcance: no se lanza)
      const f = G.addFx(Object.assign(tag(J, 'seq'), { type: 'atk', s, from, pos: { x: P.x, y: P.y }, k: 0, at: 0, pend: null, done: new Set(), last: null, a: 0,
        x: P.x, y: P.y, life: 60, update: warpAI }));
      // (left: un seguro, por si la secuencia se perdiera: js/game.js se la quita al acabarse ese tiempo)
      if (!from) G.P.warp = { fx: f, hide: 0, left: s.n / s.spd + WARP_HOLD + 0.5 };
      warpAI(G, f); // (el primer salto, ya)
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, col = o.color || this.color;
      if (o.part === 'trail') { warpTrail(ctx, o, cx, cy, col); return; }
      if (o.part !== 'blink' && o.part !== 'strike' && o.part !== 'end') return; // (seq: la secuencia, no se ve)
      const d = art && art[o.part], k = o.t / o.life;
      if (d && drawArt(ctx, art, o.part, o.x - cx, o.y - cy - (d.lift || 0), { f: spanFrame(d.frames || [0, 0], k), a: o.a, alpha: Math.min(1, (o.life - o.t) / 0.08) })) return;
      // provisional: un chispazo en el golpe y un disco de su color en el suelo donde desaparece o se queda
      if (o.part === 'strike') { disc(ctx, o.x - cx, o.y - cy, 8 + 14 * k, col, 0.5 * (1 - k), '#ffffff'); spark(ctx, o.x - cx, o.y - cy, k, '#ffffff'); }
      else disc(ctx, o.x - cx, o.y - cy - 2, 6 + 14 * k, col, 0.45 * (1 - k), '#ffffff');
    },
  };
  // El enemigo al que salta desde P ({ x, y }), a r px como mucho (más su radio): sin done (el primer salto), el más
  // cercano; si no, uno al azar de los que no están en done (los ya golpeados en esta secuencia) o, si no queda ninguno,
  // de los ya golpeados (con más de uno, otro que last). Ni cofres ni objetos. Sin nadie, null
  function warpPick(G, P, r, done, last) {
    let near = null, nd = Infinity; const fresh = [], old = [];
    G.query(P.x, P.y, r, (e) => {
      if (e.dead || e.prop || e.chest || e.hp <= 0 || !G.vista(P.x, P.y, e.x, e.y)) return; // (ni detrás de un muro)
      const d2 = (e.x - P.x) ** 2 + (e.y - P.y) ** 2, rr = r + (e.r || 5);
      if (d2 > rr * rr) return;
      if (d2 < nd) { nd = d2; near = e; }
      (done && done.has(e) ? old : fresh).push(e);
    });
    if (!done) return near;
    if (fresh.length) return fresh[Math.floor(Math.random() * fresh.length)];
    const o = old.length > 1 ? old.filter((e) => e !== last) : old;
    return o.length ? o[Math.floor(Math.random() * o.length)] : null;
  }
  // lo que deja la secuencia f (sus efectos): con su diseño, su color y su borde de nivel máximo
  const warpFx = (f, part, o) => Object.assign({ type: 'atk', prof: f.prof, part, art: f.art, color: f.color, max: f.max }, o);
  const warpDur = (f, part, def) => (f.art && f.art[part] && f.art[part].dur) || def;
  // La secuencia (su update, como efecto: G.updateFx; también al lanzarla, para el primer salto). f.at: cuándo toca lo
  // siguiente; f.pend: el enemigo al que acaba de saltar (aún sin verse: le golpea al aparecer). Ver arriba
  function warpAI(G, f) {
    const s = f.s, me = !f.from;
    // se acaba: si se fue su clon, si acabó la partida o si el personaje ya no está en ella (otra cosa se la quitó: al
    // entrar en una grieta o salir de ella)
    if ((!me && !(G.clones && G.clones.includes(f.from))) || G.over || (me && (!G.P.warp || G.P.warp.fx !== f))) { warpEnd(G, f, false); return; }
    const step = 1 / s.spd;
    for (let guard = 0; f.t >= f.at && guard < 8; guard++) {
      if (f.pend) { // aparece y golpea
        warpHit(G, f, f.pend);
        f.pend = null; f.k++;
        if (f.k >= s.n) { f.ending = true; f.at += WARP_HOLD; } else f.at += Math.max(0.02, step - WARP_HIDE);
        continue;
      }
      if (f.ending) { warpEnd(G, f, true); return; }
      const pos = me ? G.P : f.pos, e = warpPick(G, pos, s.seek, f.k ? f.done : null, f.last);
      if (!e) { warpEnd(G, f, f.k > 0); return; } // (ya no queda nadie a su alcance: se acaba aquí)
      // salta: al otro lado del enemigo, como si lo hubiera atravesado (si allí hay un edificio, justo fuera de él)
      const x0 = pos.x, y0 = pos.y, L = Math.hypot(e.x - x0, e.y - y0);
      let ux = (e.x - x0) / L, uy = (e.y - y0) / L;
      if (!(L > 0.5)) { const a = Math.random() * TAU; ux = Math.cos(a); uy = Math.sin(a); }
      const gap = (e.r || 5) * (e.boss ? 1.6 : 1) + (me ? G.P.r : 6) + WARP_GAP, q = { x: e.x + ux * gap, y: e.y + uy * gap, r: me ? G.P.r : 6 };
      G.world.collide(q);
      f.done.add(e); f.last = e; f.pend = e; f.a = Math.atan2(uy, ux); f.at += WARP_HIDE;
      G.addFx(warpFx(f, 'blink', { x: x0, y: y0, life: warpDur(f, 'blink', 0.3), ysort: true }));
      G.addFx(warpFx(f, 'trail', { x: x0, y: y0, x2: q.x, y2: q.y, life: 0.2 }));
      if (me) {
        // imágenes residuales por el camino: más claras cuanto más cerca de donde llega
        const P = G.P;
        for (let i = 0; i < 3; i++) { P.ghosts.push({ x: x0 + (q.x - x0) * (i / 3), y: y0 + (q.y - y0) * (i / 3), t: 0.1 - i * 0.03 }); if (P.ghosts.length > 8) P.ghosts.shift(); }
        P.x = q.x; P.y = q.y; P.warp.hide = WARP_HIDE;
      } else { f.pos.x = q.x; f.pos.y = q.y; }
      if (f.k > 0 && SS.Audio) SS.Audio.sfx('swoosh'); // (el primero suena al lanzarla: cast)
    }
  }
  // Aparece junto al enemigo e y le golpea: a él (si sigue vivo) y a lo que tenga a s.r px. Si ya ha caído, el golpe sale
  // igual donde estaba
  function warpHit(G, f, e) {
    const s = f.s, me = !f.from, hx = e.x, hy = e.y;
    if (me) { const P = G.P; P.warp.hide = 0; G.aim(hx, hy, 0.3); P.act = null; if (G.castGesture) G.castGesture(); }
    const list = [];
    if (!e.dead && e.hp > 0) list.push(e);
    G.query(hx, hy, s.r, (o) => { if (o === e || o.dead || !G.vista(hx, hy, o.x, o.y)) return; const rr = s.r + (o.r || 5); if ((o.x - hx) ** 2 + (o.y - hy) ** 2 <= rr * rr) list.push(o); });
    for (const o of list) G.hitEnemy(o, s.dmg, { src: f.src, tipo: f.tipo });
    G.addFx(warpFx(f, 'strike', { x: hx, y: e.dead ? hy - 13 : bodyY(e), a: f.a, life: warpDur(f, 'strike', 0.32) }));
    G.cam.shake = Math.max(G.cam.shake, 2);
  }
  // Se acaba la secuencia: el personaje recupera el control y deja de ser invulnerable (y, si ha saltado, su efecto
  // final donde se queda)
  function warpEnd(G, f, ok) {
    if (f.over) return;
    f.over = true; f.life = Math.min(f.life, f.t);
    const me = !f.from, pos = me ? G.P : f.pos;
    if (me && G.P.warp && G.P.warp.fx === f) { G.P.warp = null; G.P.warpFree = G.time + WARP_FREE; }
    if (ok && f.art && f.art.end) G.addFx(warpFx(f, 'end', { x: pos.x, y: pos.y, life: warpDur(f, 'end', 0.3), ysort: true }));
  }
  // Las estelas de velocidad de un salto: tres rayas finas de su color con el centro blanco, a la altura del cuerpo, del
  // sitio que deja (x, y) al que llega (x2, y2): la cola alcanza a la cabeza y se apagan
  function warpTrail(ctx, o, cx, cy, col) {
    const k = o.t / o.life, dx = o.x2 - o.x, dy = o.y2 - o.y, L = Math.hypot(dx, dy); if (L < 1) return;
    const nx = -dy / L, ny = dx / L;
    for (let i = -1; i <= 1; i++) {
      const u = Math.min(1, k + (i ? 0.25 : 0)), off = i * 6, w = i ? 1.4 : 3, lift = WARP_LIFT + (i ? 2 : 0);
      if (u >= 1) continue;
      beam(ctx, o.x + dx * u + nx * off - cx, o.y + dy * u + ny * off - cy - lift, o.x2 + nx * off - cx, o.y2 + ny * off - cy - lift, w, col, (1 - k) * (i ? 0.6 : 1));
    }
  }

  // ---------- JUGADOR · Ataque en círculo a distancia (05-12-2026, por la noche, a petición) ----------
  // Un círculo en el suelo, lejos de quien lo lanza, que atrae a los enemigos cercanos hacia su centro, los atrapa
  // dentro y les hace daño cada segundo mientras están en él; al acabar su duración, suelta a los que siguen vivos.
  // - Dónde: sobre el enemigo (a `range` px como mucho de quien lo lanza) que tiene más enemigos alrededor, a su radio
  //   de atracción; a igualdad, el más cercano. Solo se lanza si hay alguno (si no, se reintenta en 0,25 s).
  // - Atracción: los enemigos a `reach` × su radio del centro (el doble del círculo) quedan inmovilizados (e.held, como
  //   las trampas con hold: no andan ni les apartan los demás; siguen golpeando si tienen al personaje a su alcance) y el
  //   círculo los arrastra hacia su centro a `pull` px/s (dentro del círculo, a la mitad), hasta ZONE_CORE × su radio:
  //   así se quedan repartidos dentro, sin amontonarse en un punto. Chocan con las mesetas como al andar (world.move).
  //   Cada enemigo, de un solo círculo a la vez. Los jefes (también Shenron) ni se mueven ni se quedan: solo reciben el daño.
  // - Daño: `dmg` por segundo, en golpes cada `tick` s, a los que están dentro del círculo (los de fuera que se acercan,
  //   aún no).
  // - Dura `dur` s; luego, mientras se deshace (vanish de su diseño), ya no atrae ni daña: los suelta.
  // Mejoras propias: pull (+% fuerza de atracción) y dur (+% duración); area agranda el círculo (y con él lo que atrae).
  // Diseño (la parte `zone` de cada ataque con nombre): src, cols, rows, w (ancho de la celda en px del juego; se ajusta
  // al radio con rw, la parte del ancho que ocupa el círculo), ax, ay (el centro del círculo en el suelo), y qué
  // fotograma toca, como las trampas: appear [primero, último, segundos] (se forma), loop [primero, último, fps]
  // (mientras dura) y vanish [primero, último, segundos] (se deshace, al acabar). Lo que está en el suelo se dibuja
  // debajo de los personajes; con front, delante de todo (lo que pasa a la altura del cuerpo, como los tajos de
  // Desmantelar), lift px más arriba, y con alpha, translúcido (la cúpula de Room: se ve a los atrapados dentro).
  const ZONE_CORE = 0.6, ZONE_HOLD = 0.15;
  A.zona = {
    name: 'Ataque en círculo a distancia', who: 'jugador', tag: 'Atracción', color: '#c8507a',
    desc: 'Un círculo lejos de ti que atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
    base: { dmg: 6, cd: 5, r: 44, reach: 2, pull: 90, dur: 3, range: 210, tick: 0.5 }, // (dmg 6 desde el 15-12-2026: ver README; antes, 9)
    levels: [{}, { area: 0.25 }, { cast: 0.1 }, { pull: 0.25, dur: 0.2 }, { dmg: 0.25 }],
    t: [
      'Crea un círculo a distancia que atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
      '+25% de radio del círculo.',
      '+10% de velocidad de lanzamiento.',
      '+25% de fuerza de atracción y +20% de duración.',
      '+25% de potencia.',
    ],
    parts: { zone: 'el círculo, visto en perspectiva (centrado en el suelo; se ajusta al radio): se forma (appear), dura (loop) y se deshace (vanish)' },
    art: {},
    fire(G, s, J) {
      const P = s.from || G.P;
      const cand = G.enemiesIn(P.x, P.y, s.range).filter((e) => !e.chest && !e.prop && !e.dead && e.hp > 0 && G.vista(P.x, P.y, e.x, e.y));
      if (!cand.length) return false;
      // el centro: el enemigo con más enemigos a su radio de atracción (de los 40 más cercanos); a igualdad, el más cercano
      const R = s.r * s.reach, d2 = (e) => (e.x - P.x) ** 2 + (e.y - P.y) ** 2;
      const list = cand.length > 40 ? cand.slice().sort((u, v) => d2(u) - d2(v)).slice(0, 40) : cand;
      let best = null, bn = -1, bd = Infinity;
      for (const e of list) {
        let n = 0; for (const o of cand) if ((o.x - e.x) ** 2 + (o.y - e.y) ** 2 < R * R) n++;
        const d = d2(e); if (n > bn || (n === bn && d < bd)) { best = e; bn = n; bd = d; }
      }
      const d = J.art && J.art.zone, out = (d && d.vanish && d.vanish[2]) || 0.3;
      G.addFx(Object.assign(tag(J, 'zone'), { type: 'atk', x: best.x, y: best.y, r: s.r, pullR: R, pull: s.pull, dps: s.dmg, tick: s.tick, next: s.tick,
        dur: s.dur, life: s.dur + out, under: !(d && d.front), update: zoneAI }));
      return true;
    },
    draw(G, ctx, o, cx, cy) {
      const art = o.art || this.art, d = art && art.zone, col = o.color || this.color, x = o.x - cx, y = o.y - cy;
      if (!d) { // provisional: el círculo de su color, que late, y al deshacerse se apaga
        const al = Math.min(1, (o.life - o.t) / 0.3, o.t / 0.2);
        disc(ctx, x, y, o.r, col, 0.22 * al, null);
        disc(ctx, x, y, o.r * (0.85 + 0.08 * Math.sin(o.t * 8)), col, 0.3 * al, '#ffffff');
        return;
      }
      const u = o.t, left = o.life - o.t, ap = d.appear, vn = d.vanish, L = d.loop || [0, 0, 1];
      let f;
      if (ap && u < ap[2]) f = ap[0] + Math.floor((u / ap[2]) * (ap[1] - ap[0] + 1)); // se forma
      else if (vn && left < vn[2]) f = Math.min(vn[1], vn[0] + Math.floor((1 - left / vn[2]) * (vn[1] - vn[0] + 1))); // se deshace
      else f = L[0] + (Math.floor((u - (ap ? ap[2] : 0)) * (L[2] || 8)) % (L[1] - L[0] + 1)); // mientras dura, en bucle
      drawArt(ctx, art, 'zone', x, y - (d.lift || 0), { f, scale: fit(art, 'zone', o.r), alpha: (d.alpha || 1) * (vn ? 1 : Math.min(1, left / 0.3)) });
    },
  };
  // Lo que hace cada círculo en cada momento (su update, como efecto: G.updateFx, después de mover a los enemigos)
  function zoneAI(G, f, dt) {
    if (f.t >= f.dur) return; // (se deshace: ya los ha soltado)
    const R = f.pullR, core = f.r * ZONE_CORE, inside = [];
    G.query(f.x, f.y, R, (e) => {
      if (e.dead || e.chest || e.prop || !(e.hp > 0) || !G.vista(f.x, f.y, e.x, e.y)) return; // (ni a través de un muro)
      const dx = f.x - e.x, dy = f.y - e.y, d = Math.hypot(dx, dy);
      if (d > R + e.r) return;
      if (d <= f.r + e.r * 0.5) inside.push(e); // dentro del círculo: recibe su daño
      if (e.boss) return; // los jefes ni se mueven ni se quedan
      if (e._zone && e._zone !== f && e._zoneT > G.time) return; // ya lo tiene otro círculo
      e._zone = f; e._zoneT = G.time + ZONE_HOLD; e.held = G.time + ZONE_HOLD;
      if (d > core) { const st = Math.min(d - core, f.pull * dt * (d > f.r ? 1 : 0.5)); G.world.move(e, (dx / d) * st, (dy / d) * st); }
    });
    while (f.t >= f.next - 1e-6 && f.next <= f.dur + 1e-6) {
      f.next += f.tick;
      for (const e of inside) if (!e.dead && e.hp > 0) G.hitEnemy(e, f.dps * f.tick, { src: f.src, tipo: f.tipo, dot: true });
    }
  }

  // ---------- ENEMIGO · Tirador ----------
  // Se mueve como los enemigos a distancia: se queda a entre keep[0] y keep[1] px del jugador (si se acerca, retrocede)
  // y le dispara un proyectil recto (en el fotograma de golpe de su puñetazo, su gesto de lanzar). Esquivable:
  // va recto y lo paran los edificios. Si el jugador le alcanza, le golpea cuerpo a cuerpo como todos.
  // Su proyectil tiene 6 diseños (`shots`: sombra, viento, relámpago, roca, agua y fuego). Cada personaje que usa el
  // Tirador lanza siempre el mismo (SS.foeShotOf: el `foeShot` de su ficha o, si no lo tiene, por turnos). Al dar al
  // jugador, chocar con algo o acabar su recorrido, se deshace (parte `hit`) donde estaba, siguiendo un poco hacia delante.
  A.tirador = {
    name: 'Tirador', who: 'enemigo', color: '#ff7a3a',
    desc: 'Guarda las distancias y dispara proyectiles rectos al jugador.',
    base: { cd: [2.2, 3.2], spd: 110, dmg: 0.8, range: 170, size: 4 },
    keep: [70, 120],
    parts: { proj: 'su proyectil en vuelo (mirando a la derecha: gira hacia donde va)', hit: 'cómo se deshace al dar, al chocar o al acabar su recorrido' },
    art: {},
    // Diseños de su proyectil: assets/attacks/tirador/<id>.png (original en src/), 10 fotogramas en 5 × 2 alineados por la
    // punta (tools/pack-attack.ps1). Los fotogramas 1-5 se forma (0,2 s), el 5 y el 6 se alternan en vuelo (10 fps) y
    // los 7-10 se deshace (0,25 s). cw, ax, ay: celda (px de la hoja) y punta, como los da el script. El dibujo mide
    // cw × SHOT_K px del juego (unos 22 de largo) y el punto del proyectil va SHOT_HEAD px por detrás de la punta.
    shots: {
      sombra: { name: 'Sombra', color: '#9a4aff', cw: 201, ax: 0.963, ay: 0.495 },
      viento: { name: 'Viento', color: '#5ad83a', cw: 196, ax: 0.977, ay: 0.521 },
      relampago: { name: 'Relámpago', color: '#ffd83a', cw: 190, ax: 0.974, ay: 0.518 },
      roca: { name: 'Roca', color: '#a8743a', cw: 198, ax: 0.972, ay: 0.47 },
      agua: { name: 'Agua', color: '#3a9aff', cw: 200, ax: 0.973, ay: 0.506 },
      fuego: { name: 'Fuego', color: '#ff7a2a', cw: 178, ax: 0.966, ay: 0.487 },
    },
    can: (G, e, d) => d > 30 && d < A.tirador.base.range,
    cast(G, e) {
      const b = this.base, P = G.P, pa = e.set.anims.punch, S = this.shots[e.shot || (e.shot = SS.foeShotOf(e.type))] || {};
      const shoot = () => {
        if (e.dead) return;
        const y = e.y - 13, a = Math.atan2(P.y - 10 - y, P.x - e.x);
        // (tipo: el principal del que lo lanza, para la tabla de tipos al dar al jugador)
        G.enemyShot(e.x + Math.cos(a) * 8, y, a, b.spd, e.dmg * b.dmg, { prof: 'tirador', part: 'proj', art: S.art, color: S.color, r: b.size, life: b.range / b.spd + 0.3, onEnd: shotEnd, tipo: e.tipos && e.tipos[0] });
        SS.Audio && SS.Audio.sfx('throw');
      };
      e.face = P.x >= e.x ? 1 : -1;
      if (pa) e.act = { name: 'punch', a: pa, t: 0, ht: (pa.hit || 0) / pa.fps, hit: false, onHit: shoot };
      else shoot();
    },
    draw(G, ctx, q, cx, cy) {
      const x = q.x - cx, y = q.y - cy, art = q.art || this.art;
      if (q.part === 'hit') { const k = q.t / q.life; if (!drawArt(ctx, art, 'hit', x, y, { t: q.t, life: q.life, a: q.a })) spark(ctx, x, y, k, q.color || this.color); return; }
      if (!drawArt(ctx, art, 'proj', x, y, { t: q.t || 0, a: q.a })) orb(ctx, x, y, 2.6, q.color || this.color, q.a, 5);
    },
  };
  // el diseño (art) de cada proyectil del Tirador: las dos partes salen de la misma hoja
  const SHOT_K = 0.12, SHOT_HEAD = 4;
  for (const id in A.tirador.shots) {
    const s = A.tirador.shots[id], w = s.cw * SHOT_K, base = { src: 'assets/attacks/tirador/' + id + '.png', cols: 5, rows: 2, w, ax: s.ax - SHOT_HEAD / w, ay: s.ay, rot: true };
    s.id = id;
    s.art = { proj: Object.assign({ phases: [[0, 4, 0.2], [4, 5, 0, 10]] }, base), hit: Object.assign({ phases: [[6, 9]] }, base) };
  }
  // se deshace donde estaba, siguiendo un poco hacia delante
  function shotEnd(G, q) {
    G.addFx({ type: 'atk', prof: q.prof, part: 'hit', art: q.art, color: q.color, x: q.x, y: q.y, a: q.a, life: 0.25,
      update: (g, f, dt) => { f.x += q.vx * 0.3 * dt; f.y += q.vy * 0.3 * dt; } });
  }
  // Qué proyectil del Tirador lanza cada personaje: el `foeShot` de su ficha (sombra, viento, relampago, roca, agua o
  // fuego) o, si no lo tiene, por turnos: los personajes que usan el Tirador, en el orden de la Colección, se reparten
  // los diseños uno a uno, así hay de todos más o menos por igual
  const shotOf = {};
  SS.foeShotOf = (id) => {
    if (shotOf[id]) return shotOf[id];
    const S = A.tirador.shots, ids = Object.keys(S), c = SS.CHARS[id];
    if (c && c.foeShot && S[c.foeShot]) return (shotOf[id] = c.foeShot);
    const list = (SS.CHAR_ORDER || Object.keys(SS.CHARS)).filter((k) => (SS.CHARS[k].rarity || 0) >= 2 && SS.foeSkillOf(k) === 'tirador' && !SS.CHARS[k].foeShot);
    return (shotOf[id] = ids[Math.max(0, list.indexOf(id)) % ids.length]);
  };

  // (Los perfiles de enemigo Onda, Rayo y Meteorito individual, sin diseño y por eso sin usar, se quitaron el 02-12-2026
  // con su gesto a cámara lenta durante el aviso, windup, y los efectos de la hoja que lanzaban, G.foeFx: los personajes
  // que los tenían lanzan el Tirador)

  // impacto de un proyectil del jugador (solo si ha dado a algo), con el diseño y el color de su técnica: dura 0,2 s o,
  // si su diseño lo dice, lo de su `dur`, y sale donde está el proyectil o, si su diseño tiene `foot` y ha dado a un
  // enemigo e, a sus pies (la columna de fuego de la Flecha de Fuego)
  // Con muchos impactos a la vez (más de HIT_FX_MAX en pantalla: técnicas muy mejoradas contra multitudes), los nuevos
  // ya no salen hasta que se apaguen algunos: tantos juntos se ven como uno y solo cargaban el dibujo (28-11-2026)
  const HIT_FX_MAX = 50;
  const hitFx = (G, p, e) => {
    if ((G.hitFxN || 0) >= HIT_FX_MAX) return;
    const h = p.art && p.art.hit, foot = !!(h && h.foot && e);
    G.hitFxN = (G.hitFxN || 0) + 1;
    // (a: hacia dónde iba el proyectil, para los impactos que miran hacia ahí: mirror, el Misil de Tiburón de Agua)
    G.addFx({ type: 'atk', prof: p.prof, part: 'hit', art: p.art, color: p.color, x: foot ? e.x : p.x, y: foot ? e.y : p.y, a: p.a, life: (h && h.dur) || 0.2, hitFx: true, max: p.max });
  };
  function impact(G, p) { if (p.hit && p.hit.size) hitFx(G, p); }
  // golpe de un proyectil: daña y pone su impacto en cada enemigo que toca (sin `pierce`, atraviesa a todos; con él, se
  // detiene al agotarlo: ver updateProj en js/game.js y sweepOut)
  function pierceHit(G, p, e) { G.hitEnemy(e, p.dmg, { src: p.src, tipo: p.tipo }); hitFx(G, p, e); }

  for (const id in A) A[id].id = id;
  SS.ATTACKS = A;

  // ================= ATAQUES CON NOMBRE =================
  // id: { name, prof: id del perfil (tipo), color (el de sus partes sin diseño), icon (assets/attacks/<id>/icono.png:
  //   icono del HUD y de la subida de nivel), base: números propios (se mezclan con los de su perfil), t: textos de sus
  //   5 niveles (si no, los del perfil), art: su diseño (formato en DISEÑOS; las partes son las de su perfil), desc }
  // Todos se ofrecen a todos los personajes al subir de nivel (no tienen dueño). Para que un personaje empiece la partida
  // con uno, su id va en el `pool` y el `start` de su ficha (js/data/characters.js).
  // Diseño de Meteoritos dibujado entero en su sitio en una hoja de 5 × 2 (assets/attacks/<id>/meteor.png, cortada con
  // tools/pack-attack.ps1 -Align grid: cada fotograma donde estaba en su celda), sin caer desde el cielo (base.drop 0: lo
  // que cae o brota ya viene dibujado en la hoja): marca (su fotograma 1, quieto, debajo de los personajes), aparición
  // (sky), caída (fall) e impacto, cada uno con sus fotogramas ([primero, último], de 0), todos anclados en el mismo
  // punto del suelo (ax, ay) y a la misma escala (w 40 y rw: lo que mide de ancho lo que golpea). La aparición no se
  // queda arriba al caer (linger: false). Los nueve del 05-12-2026, al final de NAMED
  const inPlace = (id, rw, ax, ay, sky, fall, impact, dur) => {
    const d = { src: 'assets/attacks/' + id + '/meteor.png', cols: 5, rows: 2, w: 40, rw, ax, ay };
    return {
      mark: Object.assign({}, d, { phases: [[0, 0]] }),
      sky: Object.assign({}, d, { phases: [sky], linger: false }),
      fall: Object.assign({}, d, { phases: [fall] }),
      impact: Object.assign({}, d, { phases: [impact], dur: dur || 0.5 }),
    };
  };
  const NAMED = {
    // Rasen Shuriken (tipo Proyectil recto; el de Naruto en el anime, que empieza con él, pero se ofrece a todos). Diseño: assets/attacks/rasenshuriken/proj.png, 10 fotogramas en una
    // cuadrícula de 5 × 2 (celdas de 276 × 234 px, alineadas por el centro del núcleo; original en src/): 1-5, la
    // esfera de chakra que se forma y le crecen las cuatro aspas (los primeros 0,2 s del vuelo, saliendo de su mano); 6-7,
    // el shuriken entero girando, y 8-10, en pleno vuelo con su estela, cada vez más lejos (el resto del recorrido, hasta
    // su alcance). Gira hacia donde va (la estela, siempre detrás). Mide 34 px del juego de celda (el shuriken entero,
    // unos 28) y golpea con un radio de 8 px (el del perfil, 4, es para un proyectil pequeño).
    rasenshuriken: {
      name: 'Rasen Shuriken', prof: 'recto', color: '#4ab4ff', icon: 'assets/attacks/rasenshuriken/icono.png',
      desc: 'Un shuriken de viento que se forma al salir de la mano y vuela recto hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 8 },
      t: [
        'Lanza un Rasen Shuriken recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Rasen Shuriken, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Rasen Shuriken en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/rasenshuriken/proj.png', cols: 5, rows: 2, w: 34, ax: 0.519, ay: 0.5064, rot: true, phases: [[0, 4, 0.2], [5, 9]] } },
    },
    // Bijudama (tipo Proyectil recto; no es de nadie: se ofrece a todos los personajes). Diseño:
    // assets/attacks/bijudama/proj.png, 10 fotogramas en una cuadrícula de 5 × 2 (celdas de 334 × 330 px, alineadas por
    // el centro de la esfera; original en src/): 1-5, la esfera de chakra oscuro que se forma y crece entre rayos (los
    // primeros 0,25 s del vuelo); 6-10, la esfera entera con su remolino, que se va cargando de luz (el resto del
    // recorrido). No gira (es una esfera; sus rayos quedan siempre igual). Mide 33 px del juego de celda (la esfera
    // entera, unos 23 a 27) y golpea con un radio de 10 px.
    bijudama: {
      name: 'Bijudama', prof: 'recto', color: '#9b4dff', icon: 'assets/attacks/bijudama/icono.png',
      desc: 'Una esfera de chakra oscuro que se forma entre rayos y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 10 },
      t: [
        'Lanza una Bijudama recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Bijudamas, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Bijudamas en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/bijudama/proj.png', cols: 5, rows: 2, w: 33, phases: [[0, 4, 0.25], [5, 9]] } },
    },
    // Kunai Gigante (tipo Proyectil recto; no es de nadie: se ofrece a todos los personajes). Diseño:
    // assets/attacks/kunaigigante/proj.png, 10 fotogramas en una cuadrícula de 5 × 2 (celdas de 205 × 182 px, alineadas por
    // el centro de la hoja del kunai, sin la energía morada: tools/pack-attack.ps1 -Align core; original en src/): 1-5, el
    // kunai gira hasta apuntar hacia donde va mientras se carga de energía morada (los primeros 0,2 s, al salir de la mano);
    // 6-9, en pleno vuelo entre rayos morados, en bucle a 12 fps; 10, se deshace en un destello al acabar su recorrido (los
    // últimos 0,15 s: la fase del bucle dura lo que queda hasta ahí, 510 / 210 − 0,2 − 0,15 ≈ 2,08 s; si se cambian el
    // alcance o la velocidad del Proyectil recto, hay que retocarla). Gira hacia donde va (en vuelo, mirando a la derecha).
    // Mide 46 px del juego de celda (el kunai, unos 28 de largo) y golpea con un radio de 8 px.
    kunaigigante: {
      name: 'Kunai Gigante', prof: 'recto', color: '#9a4aff', icon: 'assets/attacks/kunaigigante/icono.png',
      desc: 'Un kunai enorme cargado de energía morada que gira al salir de la mano y vuela recto hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 8 },
      t: [
        'Lanza un Kunai Gigante recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Kunai Gigantes, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Kunai Gigantes en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/kunaigigante/proj.png', cols: 5, rows: 2, w: 46, ax: 0.6, ay: 0.562, rot: true, phases: [[0, 4, 0.2], [5, 8, 2.08, 12], [9, 9]] } },
    },
    // ---- Los seis del 18-11-2026 (tipo Proyectil recto; se ofrecen a todos; quedan cinco: el Oni Giri se retiró el
    // 05-12-2026) ----
    // Cada uno: assets/attacks/<id>/proj.png, de su original de 5 × 2 fotogramas (en src/), con tools/pack-attack.ps1:
    // todos alineados por la punta delantera (-Align nose; el Oni Giri, una X, iba por el centro), así la punta no tiembla en vuelo
    // y el anclaje (ax, ay) es la punta, donde golpea. Giran hacia donde van (en vuelo, mirando a la derecha). Icono:
    // icono.png (128 px), uno de sus fotogramas con tools/pack-attack-icon.ps1. Las fases que acaban antes del final de
    // su recorrido (una fase en bucle y luego la que se deshace) cuentan con su vida, 510 / 210 ≈ 2,43 s (el alcance y
    // la velocidad del Proyectil recto): si se cambian, hay que retocarlas. Si los para un edificio antes, desaparecen
    // sin deshacerse.
    // Chidori: el rayo azul. 1-4, el chispazo que se hace rayo (0,25 s, al salir de la mano); 5-7, en pleno vuelo, en
    // bucle a 12 fps (1,93 s); 8-10, se encoge hasta una chispa (los últimos 0,25 s). Celda de 186 × 177 px; mide 34 px
    // del juego de celda (el rayo, unos 32 de largo) y golpea con un radio de 9 px.
    chidori: {
      name: 'Chidori', prof: 'recto', color: '#4a9bff', icon: 'assets/attacks/chidori/icono.png',
      desc: 'Un rayo de chakra eléctrico azul que chisporrotea al salir de la mano y vuela recto hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 9 },
      t: [
        'Lanza un Chidori recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Chidori, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Chidori en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/chidori/proj.png', cols: 5, rows: 2, w: 34, ax: 0.97, ay: 0.458, rot: true, phases: [[0, 3, 0.25], [4, 6, 1.93, 12], [7, 9]] } },
    },
    // Flecha de Fuego: una flecha de llamas que, en cada enemigo que atraviesa, deja una columna de fuego. Su original
    // trae las dos cosas, en dos filas: proj.png, la fila 1 (5 × 1, celda de 201 × 135 px): 1-3, las chispas que se hacen
    // flecha (0,2 s); 4-5, la flecha en llamas, en bucle a 8 fps (el resto del recorrido; 40 px del juego de celda, la
    // flecha, unos 36 de largo; golpea con un radio de 7). hit.png, la fila 2 cortada sin alinear y sin su fotograma 6
    // (-Align grid -Row 2 -Skip 6: 4 × 1, celda de 199 × 199): su impacto (`hit`, 0,45 s, `dur`), los fotogramas 7-10, la
    // columna de fuego que sube y se apaga (el 6, la flecha que revienta, miraba a la derecha y no se usaba: el impacto
    // no gira; quitado de la hoja el 02-12-2026). Celda de 33 px del juego (la columna, hasta unos 30 de alto), de pie a
    // los pies del enemigo al que da (`foot`: el suelo de la celda, el 89 %, en sus pies; sin `foot`, el impacto sale
    // donde está el proyectil).
    flechadefuego: {
      name: 'Flecha de Fuego', prof: 'recto', color: '#ff6a1a', icon: 'assets/attacks/flechadefuego/icono.png',
      desc: 'Una flecha de llamas que vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea y dejando una columna de fuego en cada enemigo que alcanza.',
      base: { size: 7 },
      t: [
        'Lanza una Flecha de Fuego recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Flechas de Fuego, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Flechas de Fuego en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: {
        proj: { src: 'assets/attacks/flechadefuego/proj.png', cols: 5, rows: 1, w: 40, ax: 0.973, ay: 0.47, rot: true, phases: [[0, 2, 0.2], [3, 4, 0, 8]] },
        hit: { src: 'assets/attacks/flechadefuego/hit.png', cols: 4, rows: 1, w: 33, ax: 0.49, ay: 0.89, foot: true, dur: 0.45, phases: [[0, 3]] },
      },
    },
    // Katon: la gran bola de fuego. 1-5, la bola que crece (0,3 s); 6-10, la bola entera con su cola de llamas, en bucle
    // a 12 fps. Celda de 199 × 178 px; mide 36 px del juego de celda (la bola, unos 19 de alto, y su cola) y golpea con
    // un radio de 10 px.
    katon: {
      name: 'Katon', prof: 'recto', color: '#ff7a1a', icon: 'assets/attacks/katon/icono.png',
      desc: 'Una gran bola de fuego que crece al salir de la mano y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 10 },
      t: [
        'Lanza un Katon recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Katon, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Katon en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/katon/proj.png', cols: 5, rows: 2, w: 36, ax: 0.977, ay: 0.53, rot: true, phases: [[0, 4, 0.3], [5, 9, 0, 12]] } },
    },
    // (Aquí iba el Oni Giri de antes, un tajo rojo en forma de X: retirado del juego el 05-12-2026, a petición; su entrada
    // y su arte, en _retirado/onigiri/. Esa noche volvió con otro diseño, de Ataque en círculo a distancia, al final de
    // NAMED.)
    // Ráfaga de Ki: una bola de energía amarilla. 1-3, el destello que se hace bola (0,2 s); 4-10, la ráfaga entera con
    // su estela, en bucle a 12 fps. Celda de 185 × 155 px; mide 34 px del juego de celda (la ráfaga, unos 32 de largo) y
    // golpea con un radio de 9 px.
    rafagadeki: {
      name: 'Ráfaga de Ki', prof: 'recto', color: '#ffc82a', icon: 'assets/attacks/rafagadeki/icono.png',
      desc: 'Una ráfaga de energía amarilla que se concentra en la mano y sale disparada recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 9 },
      t: [
        'Lanza una Ráfaga de Ki recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Ráfagas de Ki, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Ráfagas de Ki en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/rafagadeki/proj.png', cols: 5, rows: 2, w: 34, ax: 0.97, ay: 0.423, rot: true, phases: [[0, 2, 0.2], [3, 9, 0, 12]] } },
    },
    // Tajo Antimagia: un tajo de energía negra y roja. 1-3, el remolino que se hace tajo (0,2 s); 4-7, en pleno vuelo, en
    // bucle a 10 fps (1,98 s); 8-10, se deshace en jirones (los últimos 0,25 s). Celda de 207 × 193 px; mide 36 px del
    // juego de celda (el tajo, unos 34 de largo) y golpea con un radio de 9 px.
    tajoantimagia: {
      name: 'Tajo Antimagia', prof: 'recto', color: '#d0143c', icon: 'assets/attacks/tajoantimagia/icono.png',
      desc: 'Un tajo de energía negra y roja que se forma en un remolino y vuela recto hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 9 },
      t: [
        'Lanza un Tajo Antimagia recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Tajos Antimagia, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Tajos Antimagia en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/tajoantimagia/proj.png', cols: 5, rows: 2, w: 36, ax: 0.976, ay: 0.503, rot: true, phases: [[0, 2, 0.2], [3, 6, 1.98, 10], [7, 9]] } },
    },
    // ---- Los cuatro del 20-11-2026 (tipo Proyectil recto; se ofrecen a todos) ----
    // Como los seis de arriba (anclados en su punta, giran hacia donde van, las fases cuentan con su vida de 2,43 s),
    // pero sus originales traen los fotogramas grandes metidos en la celda de al lado (en la Flecha de Susanoo, los 6-9 se
    // tocan): se cortan por sus huecos con tools/pack-frames.ps1 -Align nose, que los alinea por la punta (lo macizo más a
    // la derecha) y los centra de alto en su eje, en proj.png (5 × 2).
    // Aliento de Salamander: un chorro de fuego. 1-2, un remolino de llamas con un núcleo brillante; 3-5, sale el chorro
    // (0,25 s); 6-8, el chorro entero, en bucle a 10 fps (1,93 s); 9-10, se deshace en llamitas. Celda de 196 × 164 px;
    // 40 px del juego de celda (el chorro, unos 36 de largo) y golpea con un radio de 9 px.
    alientodesalamander: {
      name: 'Aliento de Salamander', prof: 'recto', color: '#ff5a1a', icon: 'assets/attacks/alientodesalamander/icono.png',
      desc: 'Un remolino de llamas se concentra en la boca y sale como un chorro de fuego recto hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 9 },
      t: [
        'Lanza un Aliento de Salamander recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Alientos de Salamander, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Alientos de Salamander en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/alientodesalamander/proj.png', cols: 5, rows: 2, w: 40, ax: 0.936, ay: 0.5, rot: true, phases: [[0, 4, 0.25], [5, 7, 1.93, 10], [8, 9]] } },
    },
    // Doble Ametralladora: una bala dorada. 1-2, el fogonazo; 3-5, sale la bala (0,2 s); 6-10, la bala en vuelo, con su
    // estela cada vez más corta (el resto del recorrido). Su original traía un velo gris casi invisible arriba (restos
    // del fondo): -Clean 48 lo quita. Celda de 215 × 184 px; 34 px del juego de celda (la bala con su estela, unos 22 de
    // largo) y golpea con un radio de 6 px.
    dobleametralladora: {
      name: 'Doble Ametralladora', prof: 'recto', color: '#ffb020', icon: 'assets/attacks/dobleametralladora/icono.png',
      desc: 'Un fogonazo dispara una bala dorada recta hacia el enemigo más cercano, que se detiene en el primer enemigo al que golpea.',
      base: { size: 6 },
      t: [
        'Dispara una bala de la Doble Ametralladora recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 balas, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 balas en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/dobleametralladora/proj.png', cols: 5, rows: 2, w: 34, ax: 0.937, ay: 0.5, rot: true, phases: [[0, 4, 0.2], [5, 9]] } },
    },
    // Flecha de Susanoo: una flecha de energía morada. 1, una chispa; 2-5, la flecha se forma y se alarga (0,25 s);
    // 6-9, entera entre llamas oscuras, en bucle a 10 fps (1,93 s); 10, estalla al acabar su recorrido (los últimos
    // 0,25 s). Celda de 223 × 313 px; 44 px del juego de celda (la flecha, unos 38 de largo) y golpea con un radio de 8.
    flechadesusanoo: {
      name: 'Flecha de Susanoo', prof: 'recto', color: '#b04aff', icon: 'assets/attacks/flechadesusanoo/icono.png',
      desc: 'Una flecha de energía morada envuelta en llamas oscuras que vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 8 },
      t: [
        'Lanza una Flecha de Susanoo recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Flechas de Susanoo, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Flechas de Susanoo en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/flechadesusanoo/proj.png', cols: 5, rows: 2, w: 44, ax: 0.942, ay: 0.5, rot: true, phases: [[0, 4, 0.25], [5, 8, 1.93, 10], [9, 9]] } },
    },
    // Pheasant Beak: un ave de hielo azul. 1, unos cristales; 2-5, el ave se forma y crece (0,25 s); 6-8, entera,
    // batiendo las alas, en bucle a 8 fps (1,93 s); 9-10, se deshace en cristales. Hacia la izquierda se voltea (flip),
    // para no volar boca abajo. Celda de 214 × 297 px; 44 px del juego de celda (el ave, unos 38 de largo) y golpea con
    // un radio de 10 px.
    pheasantbeak: {
      name: 'Pheasant Beak', prof: 'recto', color: '#4ab4ff', icon: 'assets/attacks/pheasantbeak/icono.png',
      desc: 'Un ave de hielo azul que se forma de cristales y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 10 },
      t: [
        'Lanza un Pheasant Beak recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Pheasant Beak, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Pheasant Beak en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/pheasantbeak/proj.png', cols: 5, rows: 2, w: 44, ax: 0.939, ay: 0.5, rot: true, flip: true, phases: [[0, 4, 0.25], [5, 7, 1.93, 8], [8, 9]] } },
    },
    // Kamehameha (tipo Ataque distante en línea; no es de nadie: se ofrece a todos los personajes). Diseño:
    // assets/attacks/kamehameha/proj.png, 10 fotogramas en una cuadrícula de 5 × 2 (celdas de 467 × 318 px, alineadas por
    // el inicio del núcleo brillante y el eje del rayo; original en src/): 1-4, la bola de energía que se carga entre
    // estelas (los primeros 0,1 s); 5, sale el rayo; 6-8, el rayo entero, y 9-10, se adelgaza y se deshace (el resto, hasta
    // los 0,5 s que dura; el rayo genérico dura 0,3). Se dibuja en tres tramos (cap): la salida (hasta el 76% de la celda:
    // toda la carga y la llamarada) y la punta (el último 10%) mantienen su proporción y solo se estira el cuerpo. La
    // bola empieza unos 5 px por delante del jugador (ax). Alto: el grosor del rayo × 5 (el cuerpo, unos 13 px; la bola,
    // unos 21). En los rebotes, el tramo sigue sin la bola.
    kamehameha: {
      name: 'Kamehameha', prof: 'linea', color: '#3aa8ff', icon: 'assets/attacks/kamehameha/icono.png',
      desc: 'Una bola de energía que se carga entre las manos y sale como un gran rayo en línea recta que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Dispara un Kamehameha en línea recta que atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Kamehameha.',
        '+10% de grosor del Kamehameha.',
        '+25% de potencia.',
        'El Kamehameha rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/kamehameha/proj.png', cols: 5, rows: 2, stretch: true, hk: 5, cap: [0.76, 0.1], ax: 0.16, phases: [[0, 3, 0.1], [4, 9]] } },
    },
    // ---- Los cinco del 20-11-2026 (tipo Ataque distante en línea; no son de nadie: se ofrecen a todos los personajes) ----
    // Cada uno: assets/attacks/<id>/proj.png, de su original de 5 × 2 fotogramas (en src/), con tools/pack-attack.ps1
    // -Align beam -Pad 12: cada fotograma donde estaba en su celda (el origen del rayo, a la izquierda, no se mueve) y
    // centrado de alto en su eje. Duran 0,5 s, como el Kamehameha (el daño, de golpe al lanzarlos, en todo su largo). Se
    // dibujan en tres tramos (cap): la salida y la punta a su tamaño y el centro estirado (o repetido, en la cadena). Con
    // reach, mientras se forman (el anillo, el dragón pequeño) se ven tal cual, sin estirar, y luego salen disparados
    // hasta su largo. Icono: icono.png (128 px), uno de sus fotogramas con tools/pack-attack-icon.ps1.
    // Cadena de Juicio: una cadena dorada que sale de un sello. 1, el sello; 2-4, la cadena se alarga (0,12 s; desde el
    // 4 sale disparada hasta el final); 5-6, un estallido en la punta; 7-8, se recoge, y 9-10, el sello se apaga. El
    // tramo del centro, un eslabón (34 px de la celda, lo que mide en los fotogramas 4-6), se repite: los eslabones no se
    // estiran. Solo se repite la franja de la cadena (del 42 al 58 % del alto); los brillos de encima y debajo se estiran
    // (repetidos salían como un peine). Celda de 202 × 180 px; alto, el grosor × 7,8 (la cadena, unos 6 px; el sello, unos 21).
    cadenadejuicio: {
      name: 'Cadena de Juicio', prof: 'linea', color: '#ffc83a', icon: 'assets/attacks/cadenadejuicio/icono.png',
      desc: 'Una cadena dorada que sale disparada de un sello en línea recta, atraviesa a todos los enemigos y estalla en la punta.',
      base: { life: 0.5 },
      t: [
        'Lanza la Cadena de Juicio en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia de la Cadena de Juicio.',
        '+10% de grosor de la Cadena de Juicio.',
        '+25% de potencia.',
        'La Cadena de Juicio rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/cadenadejuicio/proj.png', cols: 5, rows: 2, stretch: true, tile: [0.42, 0.58], hk: 7.8, cap: [0.267, 0.565], ax: 0.12,
        phases: [[0, 0, 0.05], [1, 3, 0.12], [4, 5, 0.12], [6, 6, 0.05], [7, 7, 0.05], [8, 9]], reach: [[0.13, 0], [0.2, 1], [0.32, 1], [0.4, 0]] } },
    },
    // Kanmuru: un rayo eléctrico azul. 1-3, un anillo de chispas que se cierra en una bola (0,12 s); 4, la bola se hace
    // rayo; 5, sale (de 4 a 5, disparado hasta el final); 6-7, el rayo entero, chisporroteando a 16 fps (0,16 s); 8-10,
    // se adelgaza y se deshace. Celda de 202 × 180 px; alto, el grosor × 4,8 (unos 43 px con sus chispas).
    kanmuru: {
      name: 'Kanmuru', prof: 'linea', color: '#4aa8ff', icon: 'assets/attacks/kanmuru/icono.png',
      desc: 'Una bola de electricidad que se carga en la mano y sale como un rayo azul en línea recta que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Dispara el Kanmuru en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Kanmuru.',
        '+10% de grosor del Kanmuru.',
        '+25% de potencia.',
        'El Kanmuru rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/kanmuru/proj.png', cols: 5, rows: 2, stretch: true, hk: 4.8, cap: [0.32, 0.15], ax: 0.08,
        phases: [[0, 2, 0.12], [3, 3, 0.04], [4, 4, 0.04], [5, 6, 0.16, 16], [7, 9]], reach: [[0.12, 0], [0.2, 1]] } },
    },
    // Proporción: un haz dorado. 1-3, una mira que se cierra en un destello (0,15 s); 4, sale un haz fino; 5, el haz
    // entero (de 4 a 5, disparado hasta el final); 6-9, se ensancha hacia la punta (0,19 s); 10, se deshace en destellos.
    // Celda de 202 × 188 px; alto, el grosor × 5,4 (el haz, hasta unos 18 px en la punta).
    proporcion: {
      name: 'Proporción', prof: 'linea', color: '#ffd24a', icon: 'assets/attacks/proporcion/icono.png',
      desc: 'Una mira se cierra sobre el punto débil y sale un haz dorado en línea recta que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Dispara la Proporción en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia de la Proporción.',
        '+10% de grosor de la Proporción.',
        '+25% de potencia.',
        'La Proporción rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/proporcion/proj.png', cols: 5, rows: 2, stretch: true, hk: 5.4, cap: [0.3, 0.2], ax: 0.12,
        phases: [[0, 2, 0.15], [3, 3, 0.04], [4, 4, 0.04], [5, 8, 0.19], [9, 9]], reach: [[0.15, 0], [0.23, 1]] } },
    },
    // Dragón del Mar: un dragón de agua. 1-4, el dragón que se forma y crece (0,16 s; desde el 4 sale disparado hasta el
    // final, con la cabeza delante); 5-7, entero, entre olas, a 12 fps (0,2 s); 8-10, se deshace en espuma. La cabeza
    // (el 47 % derecho de la celda) va a su tamaño en la punta y el cuerpo se estira hasta el origen. Celda de 223 × 194
    // px; alto, el grosor × 6,2 (unos 56 px con la espuma; la cabeza, unos 24 de largo). Hacia la izquierda se voltea
    // (flip), para no salir boca abajo; lo mismo el Puño del Dragón.
    dragondelmar: {
      name: 'Dragón del Mar', prof: 'linea', color: '#2a9bff', icon: 'assets/attacks/dragondelmar/icono.png',
      desc: 'Un dragón de agua que se forma en la mano y sale en línea recta, con las fauces abiertas, atravesando a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Lanza el Dragón del Mar en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Dragón del Mar.',
        '+10% de grosor del Dragón del Mar.',
        '+25% de potencia.',
        'El Dragón del Mar rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/dragondelmar/proj.png', cols: 5, rows: 2, stretch: true, flip: true, hk: 6.2, cap: [0.09, 0.47], ax: 0.054,
        phases: [[0, 3, 0.16], [4, 6, 0.2, 12], [7, 9]], reach: [[0.12, 0], [0.2, 1]] } },
    },
    // Puño del Dragón: un dragón dorado. 1, un destello; 2-4, el dragón que se forma (0,16 s en total; desde el 4 sale
    // disparado hasta el final); 5-7, entero, a 12 fps (0,18 s); 8, un estallido en sus fauces; 9-10, se deshace en
    // chispas. La cabeza (el 37 % derecho de la celda) va a su tamaño en la punta. Celda de 223 × 156 px; alto, el grosor
    // × 5,7 (unos 51 px).
    punodeldragon: {
      name: 'Puño del Dragón', prof: 'linea', color: '#ffb020', icon: 'assets/attacks/punodeldragon/icono.png',
      desc: 'Un dragón dorado de energía que sale del puño en línea recta, atraviesa a todos los enemigos y estalla en sus fauces.',
      base: { life: 0.5 },
      t: [
        'Lanza el Puño del Dragón en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Puño del Dragón.',
        '+10% de grosor del Puño del Dragón.',
        '+25% de potencia.',
        'El Puño del Dragón rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/punodeldragon/proj.png', cols: 5, rows: 2, stretch: true, flip: true, hk: 5.7, cap: [0.09, 0.37], ax: 0.054,
        phases: [[0, 3, 0.16], [4, 6, 0.18, 12], [7, 7, 0.06], [8, 9]], reach: [[0.12, 0], [0.2, 1]] } },
    },
    // ---- Otros cinco del 20-11-2026 (tipo Ataque distante en línea; se ofrecen a todos) ----
    // Sus originales traen los fotogramas separados por huecos pero no en una cuadrícula exacta (4 o 5 por fila, a
    // distancias distintas, y los rayos largos se meten en la celda de al lado), así que se cortan por sus huecos con
    // tools/pack-frames.ps1 -Align beam: todos con el borde izquierdo de lo macizo (el origen del rayo) en el mismo sitio y
    // centrados de alto en su eje, en proj.png (5 × 2 o 4 × 2, en orden). Como los de arriba: duran 0,5 s, se dibujan en
    // tres tramos (cap: la salida y la punta a su tamaño, el centro estirado) y, con reach, mientras se forman se ven tal
    // cual y luego salen disparados hasta su largo. Los fotogramas más cortos (los que se apagan) se estiran en proporción:
    // el rayo se ve recogerse.
    // Boro Breath: un torrente de fuego. 1-2, un remolino de llamas entre humo (0,12 s); 3-4, sale el chorro (de 3 a 5,
    // disparado hasta el final); 5-7, entero (0,18 s); 8-10, se adelgaza y se deshace en chispas. Celda de 274 × 221 px.
    borobreath: {
      name: 'Boro Breath', prof: 'linea', color: '#ff8a1a', icon: 'assets/attacks/borobreath/icono.png',
      desc: 'Un remolino de fuego y humo se arremolina en la mano y sale como un torrente de llamas en línea recta que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Dispara el Boro Breath en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Boro Breath.',
        '+10% de grosor del Boro Breath.',
        '+25% de potencia.',
        'El Boro Breath rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/borobreath/proj.png', cols: 5, rows: 2, stretch: true, hk: 5.5, cap: [0.36, 0.18], ax: 0.08,
        phases: [[0, 1, 0.12], [2, 2, 0.04], [3, 3, 0.04], [4, 6, 0.18], [7, 9]], reach: [[0.12, 0], [0.2, 1]] } },
    },
    // Cañón de Relámpago: un cañón eléctrico azul. 1, un anillo con un destello; 2-3, sale el rayo (0,11 s; de 2 a 4,
    // disparado hasta el final); 4-6, entero, chisporroteando a 15 fps (0,2 s); 7-8, se adelgaza y se apaga. En los
    // fotogramas 1 y 2 el anillo venía más a la derecha que en los demás: -Shift los mueve 11 y 3 px a la izquierda.
    // Celda de 293 × 194 px (4 × 2).
    canonderelampago: {
      name: 'Cañón de Relámpago', prof: 'linea', color: '#3ac8ff', icon: 'assets/attacks/canonderelampago/icono.png',
      desc: 'Un anillo de electricidad se carga en la mano y dispara un cañón de relámpagos azules en línea recta que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Dispara el Cañón de Relámpago en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Cañón de Relámpago.',
        '+10% de grosor del Cañón de Relámpago.',
        '+25% de potencia.',
        'El Cañón de Relámpago rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/canonderelampago/proj.png', cols: 4, rows: 2, stretch: true, hk: 5, cap: [0.24, 0.1], ax: 0.08,
        phases: [[0, 0, 0.06], [1, 1, 0.05], [2, 2, 0.05], [3, 5, 0.2, 15], [6, 7]], reach: [[0.06, 0], [0.16, 1]] } },
    },
    // Makankōsappō: un rayo envuelto en una espiral. 1-2, una bola de energía que destella (0,1 s); 3-4, sale el rayo con
    // su espiral (de 3 a 5, disparado hasta el final); 5-7, entero (0,16 s); 8-10, se adelgaza y se recoge. Celda de
    // 280 × 241 px.
    makankosappo: {
      name: 'Makankōsappō', prof: 'linea', color: '#ffcc3a', icon: 'assets/attacks/makankosappo/icono.png',
      desc: 'Una bola de energía se concentra en la punta de los dedos y sale como un rayo envuelto en una espiral que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Dispara el Makankōsappō en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Makankōsappō.',
        '+10% de grosor del Makankōsappō.',
        '+25% de potencia.',
        'El Makankōsappō rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/makankosappo/proj.png', cols: 5, rows: 2, stretch: true, hk: 5.5, cap: [0.24, 0.1], ax: 0.08,
        phases: [[0, 1, 0.1], [2, 2, 0.04], [3, 3, 0.04], [4, 6, 0.16], [7, 9]], reach: [[0.1, 0], [0.18, 1]] } },
    },
    // Máximo Uzumaki: un torbellino morado. 1, el remolino; 2-4, avanza en arcos hasta la cabeza en espiral (de 2 a 5,
    // disparado hasta el final); 5-7, entero, a 12 fps (0,2 s); 8, más tenue, hasta que se desvanece. Celda de 237 × 198
    // px (4 × 2).
    maximouzumaki: {
      name: 'Máximo Uzumaki', prof: 'linea', color: '#9a3aff', icon: 'assets/attacks/maximouzumaki/icono.png',
      desc: 'Un remolino de energía oscura gira en la mano y avanza en línea recta como un torbellino que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Lanza el Máximo Uzumaki en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Máximo Uzumaki.',
        '+10% de grosor del Máximo Uzumaki.',
        '+25% de potencia.',
        'El Máximo Uzumaki rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/maximouzumaki/proj.png', cols: 4, rows: 2, stretch: true, hk: 4.6, cap: [0.36, 0.22], ax: 0.1,
        phases: [[0, 0, 0.08], [1, 1, 0.04], [2, 2, 0.04], [3, 3, 0.04], [4, 6, 0.2, 12], [7, 7]], reach: [[0.08, 0], [0.2, 1]] } },
    },
    // Rayo de Ira: un rayo carmesí. 1, una esfera que se carga entre arcos; 2, destella (0,12 s); 3, sale el rayo (de 3
    // a 4, disparado hasta el final); 4-6, entero, con sus anillos (0,2 s); 7-8, se adelgaza y se deshace en jirones.
    // Celda de 289 × 193 px (4 × 2).
    rayodeira: {
      name: 'Rayo de Ira', prof: 'linea', color: '#ff3a7a', icon: 'assets/attacks/rayodeira/icono.png',
      desc: 'Una esfera de energía carmesí se carga entre arcos de furia y sale como un rayo en línea recta que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Dispara el Rayo de Ira en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Rayo de Ira.',
        '+10% de grosor del Rayo de Ira.',
        '+25% de potencia.',
        'El Rayo de Ira rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/rayodeira/proj.png', cols: 4, rows: 2, stretch: true, hk: 5, cap: [0.2, 0.12], ax: 0.08,
        phases: [[0, 0, 0.07], [1, 1, 0.05], [2, 2, 0.05], [3, 5, 0.2], [6, 7]], reach: [[0.12, 0], [0.17, 1]] } },
    },
    // ---- Los cinco del 20-11-2026 (tipo Ataque en círculo bajo el jugador; no son de nadie: se ofrecen a todos) ----
    // Cada uno: assets/attacks/<id>/ring.png, de su original de 5 × 2 fotogramas en pixel art (en src/), con
    // tools/pack-attack.ps1 -Align cells -Pad 12: cada fotograma centrado de lado en su caja y, de alto, donde estaba (el
    // suelo no se mueve; a Diable Jambe y Flor de Cerezo, cuya 2.ª fila venía más alta, -RowShift la baja 15 y 18 px).
    // Vistos en perspectiva, como el resto del juego. Su punto de apoyo (ax, ay) es el centro del círculo en el suelo,
    // que va a los pies del personaje (le siguen mientras duran), y el anillo o la cúpula mide de ancho lo que golpea:
    // el diámetro del círculo, 2 × r (rw: la parte del ancho de la celda que ocupa; w no cuenta, solo hace falta para
    // fit). Se dibujan debajo de los personajes, como todo el perfil. Duran 0,6 s en vez de 0,45 (para que se vea su
    // animación; el daño, de golpe, al lanzarlos), con los 10 fotogramas repartidos. Icono: icono.png (128 px).
    // Black Hurricane: un torbellino rojo y negro que se forma a su alrededor (1-5), gira entero (6-7) y se deshace
    // (8-10). Celda de 223 × 223 px.
    blackhurricane: {
      name: 'Black Hurricane', prof: 'circulo', color: '#d0203a', icon: 'assets/attacks/blackhurricane/icono.png',
      desc: 'Un torbellino de energía roja y negra que gira a tu alrededor y daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Black Hurricane gira a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Black Hurricane.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Black Hurricane.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/blackhurricane/ring.png', cols: 5, rows: 2, w: 100, rw: 0.85, ax: 0.5, ay: 0.48 } },
    },
    // Destello Negro: un chispazo (1), rayos negros que suben de un círculo en el suelo (2-4), el estallido (5-6) y los
    // restos que se apagan (7-10). Celda de 223 × 223 px; el círculo del suelo, al 65 % del alto.
    destellonegro: {
      name: 'Destello Negro', prof: 'circulo', color: '#e0102a', icon: 'assets/attacks/destellonegro/icono.png',
      desc: 'Un golpe que estalla a tus pies entre rayos negros y rojos y daña y aparta a los enemigos de alrededor.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Destello Negro estalla a tus pies: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Destello Negro.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Destello Negro.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/destellonegro/ring.png', cols: 5, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.65 } },
    },
    // Diable Jambe: un anillo de fuego que prende (1-4), arde entero entre llamas (5-7) y se apaga en brasas (8-10).
    // Celda de 202 × 246 px; el anillo, centrado al 66 % del alto.
    diablejambe: {
      name: 'Diable Jambe', prof: 'circulo', color: '#ff7a1a', icon: 'assets/attacks/diablejambe/icono.png',
      desc: 'Un anillo de fuego que prende a tus pies y quema y aparta a los enemigos de alrededor.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Diable Jambe prende un anillo de fuego a tus pies: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Diable Jambe.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Diable Jambe.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/diablejambe/ring.png', cols: 5, rows: 2, w: 100, rw: 0.75, ax: 0.5, ay: 0.66 } },
    },
    // Flor de Cerezo: un remolino de pétalos (1-2), el golpe que levanta del suelo energía rosa y rocas (3-6), un anillo
    // y un remolino que suben (7-9) y los pétalos que caen (10). Celda de 178 × 280 px; el suelo, al 75 % del alto.
    flordecerezo: {
      name: 'Flor de Cerezo', prof: 'circulo', color: '#ff7ab8', icon: 'assets/attacks/flordecerezo/icono.png',
      desc: 'Un golpe al suelo que hace brotar a tu alrededor una explosión de pétalos rosas y rocas, y daña y aparta a los enemigos.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, la Flor de Cerezo estalla a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área de la Flor de Cerezo.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área de la Flor de Cerezo.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/flordecerezo/ring.png', cols: 5, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.75 } },
    },
    // Onda Explosiva: un destello en el suelo (1) que se hace una cúpula dorada (2-5), estalla entre polvo y rocas (6-8)
    // y se deshace en anillos (9-10). Celda de 202 × 246 px; la base de la cúpula, al 68 % del alto.
    ondaexplosiva: {
      name: 'Onda Explosiva', prof: 'circulo', color: '#ffd21a', icon: 'assets/attacks/ondaexplosiva/icono.png',
      desc: 'Una cúpula de energía dorada que estalla a tu alrededor y daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, la Onda Explosiva estalla a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área de la Onda Explosiva.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área de la Onda Explosiva.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/ondaexplosiva/ring.png', cols: 5, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.68 } },
    },
    // ---- Otros cinco del 20-11-2026 (tipo Ataque en círculo bajo el jugador; se ofrecen a todos) ----
    // Sus originales traen 8 fotogramas, 4 por fila, separados por huecos (no en la cuadrícula de 5 × 2): se cortan por
    // sus huecos con tools/pack-frames.ps1 -Align ring, que los centra en el centro de la elipse del suelo (su fila más
    // ancha), así el centro no se mueve aunque el anillo crezca o le salgan llamas por encima, en ring.png (4 × 2). Como
    // los de arriba: anclados en ese centro (ax 0,5, ay), a los pies del personaje, debajo de los personajes, con rw (lo
    // que mide de ancho lo que golpea) y 0,6 s (los 8 fotogramas, repartidos; el daño, de golpe al lanzarlos).
    // Barrera Androide: un anillo de energía verde que se carga de rayos y se apaga. Celda de 239 × 250 px.
    barreraandroide: {
      name: 'Barrera Androide', prof: 'circulo', color: '#3aff5a', icon: 'assets/attacks/barreraandroide/icono.png',
      desc: 'Una barrera de energía verde se levanta a tu alrededor entre descargas y daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, la Barrera Androide se levanta a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área de la Barrera Androide.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área de la Barrera Androide.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/barreraandroide/ring.png', cols: 4, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.662 } },
    },
    // Black Hole: unos jirones morados que se cierran en un agujero negro con humo oscuro (1-4), que gira entero (5-8).
    // Celda de 236 × 241 px.
    blackhole: {
      name: 'Black Hole', prof: 'circulo', color: '#7a2aff', icon: 'assets/attacks/blackhole/icono.png',
      desc: 'Se abre un agujero negro a tus pies, entre humo oscuro, que daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Black Hole se abre a tus pies: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Black Hole.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Black Hole.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/blackhole/ring.png', cols: 4, rows: 2, w: 100, rw: 0.85, ax: 0.5, ay: 0.661 } },
    },
    // Bungee Gum: un anillo de goma rosa que se extiende, chorrea y lanza púas (6-7). En el fotograma 2, la fila más
    // ancha eran los arcos de encima y no el anillo: -Shift lo sube 36 px. Celda de 237 × 256 px.
    bungeegum: {
      name: 'Bungee Gum', prof: 'circulo', color: '#ff4ad8', icon: 'assets/attacks/bungeegum/icono.png',
      desc: 'Un charco de goma rosa se extiende a tu alrededor y lanza púas que dañan y apartan a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Bungee Gum se extiende a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Bungee Gum.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Bungee Gum.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/bungeegum/ring.png', cols: 4, rows: 2, w: 100, rw: 0.85, ax: 0.5, ay: 0.659 } },
    },
    // Jardín de Sombras: unos anillos de sombra que se abren en el suelo, sueltan humo negro (4-6) y se cierran.
    // Celda de 238 × 212 px.
    jardindesombras: {
      name: 'Jardín de Sombras', prof: 'circulo', color: '#8a5aff', icon: 'assets/attacks/jardindesombras/icono.png',
      desc: 'Un jardín de sombras brota del suelo a tu alrededor en anillos de humo negro que dañan y apartan a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Jardín de Sombras brota a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Jardín de Sombras.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Jardín de Sombras.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/jardindesombras/ring.png', cols: 4, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.678 } },
    },
    // Zarzas: una corona de zarzas con rosas que se levanta (2-4), gira entre tajos rosas (5-6), estalla (7) y vuelve al
    // suelo (8). Su original es de 1536 × 1024 (4 × 2). Celda de 213 × 268 px.
    zarzas: {
      name: 'Zarzas', prof: 'circulo', color: '#d0204a', icon: 'assets/attacks/zarzas/icono.png',
      desc: 'Una corona de zarzas con rosas se levanta a tu alrededor, gira y estalla, dañando y apartando a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, las Zarzas se levantan a tu alrededor: dañan y apartan a los enemigos que están dentro.',
        '+15% de área de las Zarzas.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área de las Zarzas.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/zarzas/ring.png', cols: 4, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.618 } },
    },
    // ---- Los cuatro del 20-11-2026 (tipo Estallido de proyectiles; no son de nadie: se ofrecen a todos) ----
    // Cada original (en src/) es una hoja de 5 × 2 fotogramas en pixel art con el estallido entero visto alrededor del
    // personaje: se carga (1-4), estalla (5-6) y los proyectiles salen volando (7-10). En partida los proyectiles son de
    // verdad (8, y 10 con la mejora; vuelan 195 px y golpean), así que la hoja se reparte en dos partes:
    //   burst.png: el destello al lanzarlo, sus fotogramas 1-6 (la carga y el estallido) en 0,3 s, centrado en quien lo
    //     lanza (a la altura de su pecho) y debajo de los personajes; con tools/pack-attack.ps1 -Align cells -Pad 12 (cada
    //     fotograma centrado de lado; -RowShift baja la 2.ª fila donde venía más alta). Unos 70 px de celda.
    //   proj.png: un proyectil suelto, recortado de un fotograma con tools/pack-crop.ps1 (girado para mirar a la derecha)
    //     y anclado en su punta: gira hacia donde va. Mide 22-26 px del juego de celda y golpea con un radio de 6 (7 la
    //     media luna), en vez de los 3,5 del proyectil genérico, para que acierte a lo que toca su dibujo.
    // Su impacto no tiene diseño: un destello de su color. Icono: icono.png (128 px), su fotograma 5 o 6.
    // Cartas de Póker: cartas moradas entre llamas. El proyectil, la carta de la derecha del fotograma 7 con su estela.
    cartasdepoker: {
      name: 'Cartas de Póker', prof: 'estallido', color: '#a84aff', icon: 'assets/attacks/cartasdepoker/icono.png',
      desc: 'Un remolino de cartas moradas que estalla y las lanza en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 Cartas de Póker a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 Cartas de Póker (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/cartasdepoker/proj.png', w: 26, ax: 0.939, ay: 0.516, rot: true },
        burst: { src: 'assets/attacks/cartasdepoker/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.63 },
      },
    },
    // Cuchillas de Viento: cuchillas verdes en remolino. El proyectil, la cuchilla de arriba a la derecha del fotograma 9
    // con su estela, girada 41°.
    cuchillasdeviento: {
      name: 'Cuchillas de Viento', prof: 'estallido', color: '#3ad04a', icon: 'assets/attacks/cuchillasdeviento/icono.png',
      desc: 'Un remolino de viento que estalla en cuchillas verdes en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 Cuchillas de Viento a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 Cuchillas de Viento (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/cuchillasdeviento/proj.png', w: 24, ax: 0.938, ay: 0.541, rot: true },
        burst: { src: 'assets/attacks/cuchillasdeviento/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.52 },
      },
    },
    // Espada de Ki: un destello azul del que salen hojas de ki. El proyectil, la hoja de la derecha del fotograma 7.
    espadadeki: {
      name: 'Espada de Ki', prof: 'estallido', color: '#3aa8ff', icon: 'assets/attacks/espadadeki/icono.png',
      desc: 'Un destello de ki que estalla en hojas de energía azul en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 Espadas de Ki a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 Espadas de Ki (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/espadadeki/proj.png', w: 26, ax: 0.934, ay: 0.5, rot: true },
        burst: { src: 'assets/attacks/espadadeki/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.485 },
      },
    },
    // Pound Ho: tajos verdes en forma de media luna que salen girando. El proyectil, la media luna de la derecha del
    // fotograma 5 (con la parte curva delante).
    poundho: {
      name: 'Pound Ho', prof: 'estallido', color: '#2ad07a', icon: 'assets/attacks/poundho/icono.png',
      desc: 'Un remolino de tajos verdes en forma de media luna que salen volando en todas las direcciones.',
      base: { size: 7 },
      t: [
        'Lanza 8 Pound Ho a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 Pound Ho (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/poundho/proj.png', w: 22, ax: 0.935, ay: 0.512, rot: true },
        burst: { src: 'assets/attacks/poundho/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.515 },
      },
    },
    // ---- Otros seis del 20-11-2026 (tipo Estallido de proyectiles; se ofrecen a todos) ----
    // Igual que los cuatro de arriba: burst.png, el destello al lanzarlo (sus primeros fotogramas, en 0,3 s, centrado en
    // quien lo lanza y debajo de los personajes; tools/pack-attack.ps1 -Align cells -Pad 12, celdas de 242 × 205 px, las
    // de los Fantasmas Kamikaze, 223 × 223; el centro de cada fotograma cae en la misma altura en las dos filas), y
    // proj.png, un proyectil suelto recortado con tools/pack-crop.ps1 y anclado en su punta. Su impacto, un destello de su
    // color. Icono: uno de sus fotogramas.
    // Arcilla Explosiva: arañas de arcilla blanca. Destello: 1-4 (unos arcos y las arañas que se abren). El proyectil, la
    // araña de la derecha del fotograma 3, con la estela roja de detrás.
    arcillaexplosiva: {
      name: 'Arcilla Explosiva', prof: 'estallido', color: '#ff9a3a', icon: 'assets/attacks/arcillaexplosiva/icono.png',
      desc: 'Unas arañas de arcilla explosiva salen corriendo en todas las direcciones y revientan contra los enemigos.',
      base: { size: 6 },
      t: [
        'Lanza 8 arañas de Arcilla Explosiva a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 arañas de Arcilla Explosiva (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/arcillaexplosiva/proj.png', w: 24, ax: 0.925, ay: 0.546, rot: true },
        burst: { src: 'assets/attacks/arcillaexplosiva/burst.png', cols: 5, rows: 2, n: 4, w: 70, ax: 0.5, ay: 0.49 },
      },
    },
    // Discurso Maldito: un círculo de runas moradas. Destello: 1-6 (el círculo que crece y estalla en esquirlas). El
    // proyectil, la esquirla de abajo a la derecha del fotograma 7, girada 14°.
    discursomaldito: {
      name: 'Discurso Maldito', prof: 'estallido', color: '#a04aff', icon: 'assets/attacks/discursomaldito/icono.png',
      desc: 'Un círculo de runas malditas se abre a tu alrededor y estalla en esquirlas moradas en todas las direcciones.',
      base: { size: 5 },
      t: [
        'Lanza 8 esquirlas del Discurso Maldito a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 esquirlas del Discurso Maldito (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/discursomaldito/proj.png', w: 20, ax: 0.861, ay: 0.527, rot: true },
        burst: { src: 'assets/attacks/discursomaldito/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.505 },
      },
    },
    // Fantasmas Kamikaze: fantasmas azules que salen volando. Destello: 1-3 (los fantasmas que aparecen). El proyectil,
    // el fantasma de la derecha del fotograma 4 (sin la punta de su cola, que tocaba otra estela); hacia la izquierda se
    // voltea (flip), para no ir boca abajo.
    fantasmaskamikaze: {
      name: 'Fantasmas Kamikaze', prof: 'estallido', color: '#5ad8ff', icon: 'assets/attacks/fantasmaskamikaze/icono.png',
      desc: 'Unos fantasmas burlones salen volando en todas las direcciones y se lanzan contra los enemigos.',
      base: { size: 6 },
      t: [
        'Lanza 8 Fantasmas Kamikaze a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 Fantasmas Kamikaze (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/fantasmaskamikaze/proj.png', w: 24, ax: 0.923, ay: 0.513, rot: true, flip: true },
        burst: { src: 'assets/attacks/fantasmaskamikaze/burst.png', cols: 5, rows: 2, n: 3, w: 70, ax: 0.5, ay: 0.48 },
      },
    },
    // Magatama: un destello dorado. Destello: 1-6 (crece entre rayos y suelta gotas). El proyectil, la gota de la derecha
    // del fotograma 9.
    magatama: {
      name: 'Magatama', prof: 'estallido', color: '#ffd21a', icon: 'assets/attacks/magatama/icono.png',
      desc: 'Un destello dorado estalla a tu alrededor y suelta gotas de luz en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 Magatama a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 Magatama (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/magatama/proj.png', w: 24, ax: 0.923, ay: 0.47, rot: true },
        burst: { src: 'assets/attacks/magatama/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.478 },
      },
    },
    // Palma Radial: palmas doradas. Destello: 1-6 (un destello del que salen palmas). El proyectil, la palma de la
    // derecha del fotograma 9, con su estela; hacia la izquierda se voltea (flip).
    palmaradial: {
      name: 'Palma Radial', prof: 'estallido', color: '#ffc23a', icon: 'assets/attacks/palmaradial/icono.png',
      desc: 'Un destello dorado lanza golpes de palma en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 golpes de Palma Radial a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 golpes de Palma Radial (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/palmaradial/proj.png', w: 26, ax: 0.95, ay: 0.439, rot: true, flip: true },
        burst: { src: 'assets/attacks/palmaradial/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.487 },
      },
    },
    // Refracción de Espejos: espejos alrededor de un destello. Destello: 1-6 (el destello crece entre los espejos). El
    // proyectil, el espejo en rombo de arriba a la derecha del fotograma 1, girado 90° (la punta, delante).
    refracciondeespejos: {
      name: 'Refracción de Espejos', prof: 'estallido', color: '#c8d8ff', icon: 'assets/attacks/refracciondeespejos/icono.png',
      desc: 'Unos espejos te rodean y refractan un destello que lanza esquirlas de espejo en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 esquirlas de espejo a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 esquirlas de espejo (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/refracciondeespejos/proj.png', w: 18, ax: 0.911, ay: 0.514, rot: true },
        burst: { src: 'assets/attacks/refracciondeespejos/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.485 },
      },
    },
    // Meteorito devastador (tipo Meteoritos). Diseño: una cuadrícula regular de 5 × 2 (original en src/), dibujada entera
    // en su sitio, cortada sin alinear (tools/pack-attack.ps1 -Align grid: cada fotograma se queda donde está en su celda)
    // en dos tiras de 5 × 1 con celdas de 178 × 222 px, y repartida en las partes de la animación base de Meteoritos:
    //   fall.png (fila 1): `sky`, la aparición (0,3 s), sus fotogramas 1-4: una nube morada que se abre en un anillo de
    //     fuego (el 1, que luego se queda y se desvanece) y de la que sale un meteorito de roca con grietas de lava, cada
    //     vez más grande; `fall`, la caída (0,7 s), su 5.º fotograma: el meteorito envuelto en llamas, que sigue bajando
    //     desde donde estaba hasta el suelo.
    //   impact.png (fila 2): `impact`, la explosión (0,6 s, `dur`): 6, el meteorito revienta contra el suelo; 7, la bola
    //     de fuego; 8-9, el humo con rocas y brasas; 10, el humo que se disipa.
    // Todas con el mismo anclaje, el suelo de la explosión (ax 0,49, ay 0,88), y a la escala de su radio (la celda, 2 × r
    // de ancho: 40 px del juego con el radio base, 20). En el suelo, la marca provisional del perfil.
    meteoritodevastador: {
      name: 'Meteorito devastador', prof: 'meteoritos', color: '#ff7a2a', icon: 'assets/attacks/meteoritodevastador/icono.png',
      desc: 'Se abre una nube de fuego en el cielo y de ella caen meteoritos en llamas sobre los enemigos de alrededor, que estallan en una gran explosión.',
      t: [
        'Hace caer 4 Meteoritos devastadores sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 Meteoritos devastadores (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        sky: { src: 'assets/attacks/meteoritodevastador/fall.png', cols: 5, rows: 1, n: 4, w: 40, ax: 0.49, ay: 0.88 },
        fall: { src: 'assets/attacks/meteoritodevastador/fall.png', cols: 5, rows: 1, w: 40, ax: 0.49, ay: 0.88, phases: [[4, 4]] },
        impact: { src: 'assets/attacks/meteoritodevastador/impact.png', cols: 5, rows: 1, w: 40, ax: 0.49, ay: 0.88, dur: 0.6 },
      },
    },
    // Espadas de Luz (tipo Meteoritos). Diseño: 5 × 2 dibujado entero en su sitio (original en src/): 1, un círculo
    // mágico en el suelo del que suben rayos de luz; 2, un halo en lo alto; 3-4, salen tres espadas del halo y bajan;
    // 5, se clavan en el círculo; 6-8, estallan; 9-10, se apaga y queda el círculo. Cortado en celdas
    // (tools/pack-attack.ps1 -Align cells: el suelo no sube ni baja) en meteor.png (202 × 246 px), y la fila 1 partida por
    // el borde del círculo (tools/pack-split.ps1) en sky.png (lo de encima: rayos, halo y espadas) y mark.png (el
    // círculo), para que las espadas caigan del cielo como todos los Meteoritos y el círculo se quede en el suelo:
    //   `mark`, la marca (1 s, desde que aparece hasta que cae): el círculo de los fotogramas 1-4;
    //   `sky`, la aparición (0,3 s): lo de encima de los fotogramas 1-3 (los rayos, el halo, las espadas que salen);
    //   `fall`, la caída (0,7 s): lo de encima del 4 (el halo con las espadas), que al llegar encaja con su círculo;
    //   `impact`, la explosión (0,6 s): los fotogramas 5-10 enteros.
    // Todas con el mismo anclaje, el centro del círculo (ay 0,795), y rw 0,68: el círculo mide lo que golpea.
    espadasdeluz: {
      name: 'Espadas de Luz', prof: 'meteoritos', color: '#ffc83a', icon: 'assets/attacks/espadasdeluz/icono.png',
      desc: 'Un halo de luz se abre en el cielo y de él caen espadas doradas sobre un círculo mágico a los pies de los enemigos de alrededor, que estallan al clavarse.',
      t: [
        'Hace caer 4 tandas de Espadas de Luz sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 tandas de Espadas de Luz (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        mark: { src: 'assets/attacks/espadasdeluz/mark.png', cols: 5, rows: 1, n: 4, w: 40, rw: 0.68, ax: 0.5, ay: 0.795 },
        sky: { src: 'assets/attacks/espadasdeluz/sky.png', cols: 5, rows: 1, n: 3, w: 40, rw: 0.68, ax: 0.5, ay: 0.795 },
        fall: { src: 'assets/attacks/espadasdeluz/sky.png', cols: 5, rows: 1, w: 40, rw: 0.68, ax: 0.5, ay: 0.795, phases: [[3, 3]] },
        impact: { src: 'assets/attacks/espadasdeluz/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.68, ax: 0.5, ay: 0.795, dur: 0.6, phases: [[4, 9]] },
      },
    },
    // Resonancia (tipo Meteoritos). Diseño: 5 × 2 (original en src/): 1, tres destellos; 2, aparecen tres clavos; 3-4,
    // caen envueltos en llamas azules; 5-6, clavados en el suelo con un anillo; 7-8, estallan; 9, el humo; 10, las
    // chispas que quedan. Cortado en celdas (tools/pack-attack.ps1 -Align cells -RowShift '0,11': la fila 2 venía 11 px
    // más alta) en meteor.png (223 × 223 px):
    //   `sky`, la aparición (0,3 s): 1-2; `fall`, la caída (0,7 s): 3-4;
    //   `impact`, la explosión (0,6 s): 5-6 un instante (0,1 s: los clavos ya clavados) y 7-10.
    // La caída se ancla en las puntas de los clavos (ay 0,82), y el impacto, en el centro de sus anillos (ay 0,70): así
    // los clavos aterrizan donde se clavan y se hunden un poco al clavarse. rw 0,85: las tres explosiones miden lo que
    // golpea.
    resonancia: {
      name: 'Resonancia', prof: 'meteoritos', color: '#3a8aff', icon: 'assets/attacks/resonancia/icono.png',
      desc: 'Tres clavos envueltos en llamas azules caen sobre cada uno de los enemigos de alrededor, se clavan en el suelo y estallan a la vez.',
      t: [
        'Hace caer 4 tandas de clavos de Resonancia sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 tandas de clavos de Resonancia (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        sky: { src: 'assets/attacks/resonancia/meteor.png', cols: 5, rows: 2, n: 2, w: 40, rw: 0.85, ax: 0.5, ay: 0.82 },
        fall: { src: 'assets/attacks/resonancia/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.85, ax: 0.5, ay: 0.82, phases: [[2, 3]] },
        impact: { src: 'assets/attacks/resonancia/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.85, ax: 0.5, ay: 0.7, dur: 0.6, phases: [[4, 5, 0.1], [6, 9]] },
      },
    },
    // Vacío Púrpura (tipo Meteoritos). Diseño: 5 × 2 dibujado en su sitio (original en src/): 1-2, un destello; 3-4, se
    // forma una esfera púrpura; 5, la esfera entera con llamas hacia arriba; 6, toca el suelo; 7-8, estalla en un anillo;
    // 9-10, se deshace en jirones. Cortado en celdas (tools/pack-attack.ps1 -Align cells) en meteor.png (223 × 223 px;
    // de la celda 10 se quitó una mota del orbe de abajo del 5, que asomaba al cortar):
    //   `sky`, la aparición (0,3 s): 1-4; `fall`, la caída (0,7 s): 5; `impact`, la explosión (0,6 s): 6-10.
    // Todas con el mismo anclaje, el centro del anillo de la explosión (ay 0,715), y rw 0,8: el anillo mide lo que golpea.
    vaciopurpura: {
      name: 'Vacío Púrpura', prof: 'meteoritos', color: '#a04aff', icon: 'assets/attacks/vaciopurpura/icono.png',
      desc: 'Una esfera de energía púrpura se forma en el cielo y cae sobre los enemigos de alrededor, donde estalla en un anillo de vacío.',
      t: [
        'Hace caer 4 esferas de Vacío Púrpura sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 esferas de Vacío Púrpura (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        sky: { src: 'assets/attacks/vaciopurpura/meteor.png', cols: 5, rows: 2, n: 4, w: 40, rw: 0.8, ax: 0.5, ay: 0.715 },
        fall: { src: 'assets/attacks/vaciopurpura/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.8, ax: 0.5, ay: 0.715, phases: [[4, 4]] },
        impact: { src: 'assets/attacks/vaciopurpura/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.8, ax: 0.5, ay: 0.715, dur: 0.6, phases: [[5, 9]] },
      },
    },
    // ---- Otros cinco del 20-11-2026 (tipo Meteoritos; se ofrecen a todos; quedan cuatro: Kirin se retiró el 05-12-2026) ----
    // Júpiter, Lluvia de Hielo y Supernova (y Kirin) vienen como las Espadas de Luz: dibujados enteros en su sitio, con el
    // círculo (o el hielo) del suelo y lo que cae en los mismos fotogramas. Cortados en celdas en meteor.png
    // (tools/pack-attack.ps1 -Align cells -Pad 12; a los que traían una fila más alta que la otra, -RowShift), y su
    // fila 1 partida por el borde del suelo (tools/pack-split.ps1 -Ellipse) en sky.png (lo de encima: cae desde el cielo)
    // y mark.png (el suelo: la marca, que aparece donde va a caer y se queda); al caer, encajan. La explosión
    // (`impact`), los fotogramas siguientes enteros. Todas las partes, ancladas en el centro del suelo y con rw: el
    // círculo mide lo que golpea.
    // Júpiter: una roca gigante. 1, un portal morado en el suelo; 2-3, aparece la roca encima y crece (la 3 es la que
    // cae: en la 4 la roca ya tapa el portal y el corte la partiría); 4-10, aplasta el suelo, estalla entre púas
    // moradas y deja un cráter. Marca: 1-3; aparición: 1-2 (las llamas del portal, que se quedan arriba, y la roca
    // pequeña); caída: 3; explosión: 4-10 (0,7 s). Celda de 242 × 205 px.
    jupiter: {
      name: 'Júpiter', prof: 'meteoritos', color: '#a04aff', icon: 'assets/attacks/jupiter/icono.png',
      desc: 'Se abre un portal morado a los pies de los enemigos de alrededor y una roca gigante cae del cielo y los aplasta.',
      t: [
        'Hace caer 4 rocas de Júpiter sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 rocas de Júpiter (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        mark: { src: 'assets/attacks/jupiter/mark.png', cols: 5, rows: 1, n: 3, w: 40, rw: 0.66, ax: 0.5, ay: 0.735 },
        sky: { src: 'assets/attacks/jupiter/sky.png', cols: 5, rows: 1, n: 2, w: 40, rw: 0.66, ax: 0.5, ay: 0.735 },
        fall: { src: 'assets/attacks/jupiter/sky.png', cols: 5, rows: 1, w: 40, rw: 0.66, ax: 0.5, ay: 0.735, phases: [[2, 2]] },
        impact: { src: 'assets/attacks/jupiter/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.66, ax: 0.5, ay: 0.735, dur: 0.7, phases: [[3, 9]] },
      },
    },
    // (Aquí iba el Kirin de antes, un dragón de rayos que bajaba de una nube de tormenta: retirado del juego el
    // 05-12-2026, a petición; su entrada y su arte, en _retirado/kirin/. Esa noche volvió con un diseño nuevo, al final
    // de NAMED.)
    // Lluvia de Hielo: carámbanos. 1-5, se extiende una capa de hielo con anillos; 4, brillan cristalitos encima; 5,
    // aparecen los carámbanos; 6-10, caen, brotan púas de hielo y se apagan. La fila 2 venía 12 px más alta:
    // -RowShift '0,12'. Marca: 1-5 (la capa de hielo); aparición: 4-5 (los cristalitos, que se quedan arriba, y los
    // carámbanos); caída: 5; explosión: 6-10. Celda de 223 × 223 px.
    lluviadehielo: {
      name: 'Lluvia de Hielo', prof: 'meteoritos', color: '#8ad8ff', icon: 'assets/attacks/lluviadehielo/icono.png',
      desc: 'El suelo se congela a los pies de los enemigos de alrededor y una lluvia de carámbanos cae sobre ellos entre púas de hielo.',
      t: [
        'Hace caer 4 lluvias de carámbanos sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 lluvias de carámbanos (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        mark: { src: 'assets/attacks/lluviadehielo/mark.png', cols: 5, rows: 1, n: 5, w: 40, rw: 0.85, ax: 0.5, ay: 0.74 },
        sky: { src: 'assets/attacks/lluviadehielo/sky.png', cols: 5, rows: 1, w: 40, rw: 0.85, ax: 0.5, ay: 0.74, phases: [[3, 4]] },
        fall: { src: 'assets/attacks/lluviadehielo/sky.png', cols: 5, rows: 1, w: 40, rw: 0.85, ax: 0.5, ay: 0.74, phases: [[4, 4]] },
        impact: { src: 'assets/attacks/lluviadehielo/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.85, ax: 0.5, ay: 0.74, dur: 0.6, phases: [[5, 9]] },
      },
    },
    // Supernova: una bola de fuego. 1, un anillo de fuego en el suelo; 2, sube un haz de luz; 3, se forma la bola arriba;
    // 4, la bola entera entre llamas; 5-10, estalla y se deshace en humo. La fila 2 venía 13 px más alta:
    // -RowShift '0,13'. Marca: 1-4; aparición: 1-3 (las llamas del anillo, que se quedan arriba, el haz y la bola que se
    // forma); caída: 4; explosión: 5-10. Celda de 241 × 206 px.
    supernova: {
      name: 'Supernova', prof: 'meteoritos', color: '#ff7a1a', icon: 'assets/attacks/supernova/icono.png',
      desc: 'Un anillo de fuego se enciende a los pies de los enemigos de alrededor y una bola de fuego cae del cielo y estalla.',
      t: [
        'Hace caer 4 Supernovas sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 Supernovas (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        mark: { src: 'assets/attacks/supernova/mark.png', cols: 5, rows: 1, n: 4, w: 40, rw: 0.68, ax: 0.5, ay: 0.81 },
        sky: { src: 'assets/attacks/supernova/sky.png', cols: 5, rows: 1, n: 3, w: 40, rw: 0.68, ax: 0.5, ay: 0.81 },
        fall: { src: 'assets/attacks/supernova/sky.png', cols: 5, rows: 1, w: 40, rw: 0.68, ax: 0.5, ay: 0.81, phases: [[3, 3]] },
        impact: { src: 'assets/attacks/supernova/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.68, ax: 0.5, ay: 0.81, dur: 0.6, phases: [[4, 9]] },
      },
    },
    // Moko Meteoro: un meteorito en llamas que acaba en un tornado. Su original trae 10 fotogramas en tres filas de 3, 3 y
    // 4 (1254 × 1254): tools/pack-frames.ps1 -Count '3,3,4' -Cols 5 -Align ring los corta por sus huecos y los centra en
    // el anillo del suelo, en meteor.png (5 × 2, celda de 226 × 267 px; en el tornado, 8-10, la fila más ancha era un
    // anillo de arriba: -Shift los baja al del suelo). 1-2, un anillo morado del que brotan púas; 3, cae un meteorito en
    // llamas; 4-6, se estrella y llueven rocas encendidas; 7-10, se levanta un tornado de anillos. El meteorito se saca
    // del fotograma 3 con tools/pack-split.ps1 -Rect -Frames 3: sky.png (el meteorito solo) y mark.png (1-3 sin él).
    // Marca: 1-3; aparición y caída: el meteorito, anclado en el pie de la roca (ax 0,465, ay 0,475), que aparece
    // desvaneciéndose y no se queda arriba (linger: false); explosión: 4-10 (0,7 s).
    mokometeoro: {
      name: 'Moko Meteoro', prof: 'meteoritos', color: '#b04aff', icon: 'assets/attacks/mokometeoro/icono.png',
      desc: 'Un meteorito en llamas cae sobre los enemigos de alrededor, hace llover rocas encendidas y levanta un tornado de energía morada.',
      t: [
        'Hace caer 4 Moko Meteoros sobre los enemigos de alrededor.',
        '+10% de velocidad de lanzamiento.',
        '+25% de área de impacto.',
        '+4 Moko Meteoros (8 en total).',
        '+25% de potencia.',
      ],
      art: {
        mark: { src: 'assets/attacks/mokometeoro/mark.png', cols: 5, rows: 1, n: 3, w: 40, rw: 0.72, ax: 0.5, ay: 0.625 },
        sky: { src: 'assets/attacks/mokometeoro/sky.png', cols: 5, rows: 1, w: 40, rw: 0.72, ax: 0.465, ay: 0.475, phases: [[2, 2]], linger: false },
        fall: { src: 'assets/attacks/mokometeoro/sky.png', cols: 5, rows: 1, w: 40, rw: 0.72, ax: 0.465, ay: 0.475, phases: [[2, 2]] },
        impact: { src: 'assets/attacks/mokometeoro/meteor.png', cols: 5, rows: 2, w: 40, rw: 0.72, ax: 0.5, ay: 0.625, dur: 0.7, phases: [[3, 9]] },
      },
    },
    // ---- Los tres primeros de Proyectil teledirigido (04-12-2026; se ofrecen a todos) ----
    // Cada original (en src/, 5 × 2 fotogramas en pixel art con fondo transparente) se reparte en sus partes:
    //   proj.png: tools/pack-frames.ps1 -Count '5,5' -Align nose (todos alineados por la punta, donde golpea: no tiembla
    //     al curvarse); solo se usan los fotogramas del vuelo (sus phases; n: los primeros que cuentan al medirlo).
    //   hit.png: los fotogramas del impacto, cortados sin alinear con tools/pack-attack.ps1 -Align grid -Row 2 -Skip.
    // Todas las partes de cada uno, a la misma escala (px del juego por px de la hoja). Icono: icono.png (128 px), uno de
    // sus fotogramas con tools/pack-attack-icon.ps1.
    // Death Meteor (hasta el 05-12-2026, Rocas Psíquicas): rocas que se arrancan del suelo con energía morada. burst.png, la fila 1 (-Align grid -Row 1: 5 × 1,
    // celda de 178 × 222): las rocas que se arrancan del suelo y levitan en corro, el destello al lanzarlo, a sus pies
    // (anclado en el suelo de la celda, ay 0,86), 0,4 s. proj.png (celda de 198 × 228; punta en ax 0,934): las rocas que
    // salen volando con su estela, fotogramas 7-8 (0,25 s) y luego 9-10 en bucle a 8 fps; 36 px del juego de celda (las
    // rocas con su estela, unos 31 × 28). hit.png, el 6 (-Skip '7,8,9,10'): las rocas que revientan en un destello, 0,25 s.
    rocaspsiquicas: {
      name: 'Death Meteor', prof: 'teledirigido', color: '#c04aff', icon: 'assets/attacks/rocaspsiquicas/icono.png',
      desc: 'Rocas que se arrancan del suelo envueltas en energía psíquica morada y persiguen al enemigo más cercano, girando en el aire hasta alcanzarlo.',
      base: { size: 8 },
      t: [
        'Lanza un Death Meteor: una ráfaga de rocas que persigue al enemigo más cercano hasta alcanzarlo; si muere antes, busca otro.',
        '+2 ráfagas de rocas, que van a por el mismo enemigo (3 en total).',
        '+10% de velocidad de lanzamiento y +20% de velocidad de las rocas.',
        '+2 ráfagas de rocas (5 en total) y +25% de radio de detección.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/rocaspsiquicas/proj.png', cols: 5, rows: 2, w: 36, ax: 0.934, ay: 0.5, rot: true, flip: true, phases: [[6, 7, 0.25], [8, 9, 0, 8]] },
        hit: { src: 'assets/attacks/rocaspsiquicas/hit.png', w: 32, ax: 0.514, ay: 0.51, dur: 0.25 },
        burst: { src: 'assets/attacks/rocaspsiquicas/burst.png', cols: 5, rows: 1, w: 54, ax: 0.495, ay: 0.86, dur: 0.4 },
      },
    },
    // Misil de Tiburón de Agua (hasta el 05-12-2026, Tiburón de Agua): un tiburón de agua que salta entre olas. proj.png (celda de 210 × 305; punta en ax 0,938): 1-2, sale
    // del agua (0,16 s); 3-5, salta y se estira (0,3 s); 6-8, en pleno vuelo con su ola, abriendo las fauces, en bucle a
    // 8 fps. 42 px del juego de celda (el tiburón con su ola, unos 37 de largo). hit.png (-Skip '6,7,8': 2 × 1, celda de
    // 199 × 199): 9, el mordisco entre espuma, y 10, el chapoteo, 0,4 s; sale a los pies del enemigo al que muerde
    // (`foot`, anclado en la base del chapoteo, ay 0,86) y mira hacia donde iba el tiburón (`mirror`).
    tiburondeagua: {
      name: 'Misil de Tiburón de Agua', prof: 'teledirigido', color: '#2a9bff', icon: 'assets/attacks/tiburondeagua/icono.png',
      desc: 'Un tiburón de agua que salta entre olas y persigue al enemigo más cercano, girando en el aire hasta morderlo en un chapoteo.',
      base: { size: 8 },
      t: [
        'Lanza un Misil de Tiburón de Agua que persigue al enemigo más cercano hasta morderlo; si muere antes, busca otro.',
        '+2 Misiles de Tiburón de Agua, que van a por el mismo enemigo (3 en total).',
        '+10% de velocidad de lanzamiento y +20% de velocidad de los tiburones.',
        '+2 Misiles de Tiburón de Agua (5 en total) y +25% de radio de detección.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/tiburondeagua/proj.png', cols: 5, rows: 2, n: 8, w: 42, ax: 0.938, ay: 0.5, rot: true, flip: true, phases: [[0, 1, 0.16], [2, 4, 0.3], [5, 7, 0, 8]] },
        hit: { src: 'assets/attacks/tiburondeagua/hit.png', cols: 2, rows: 1, w: 40, ax: 0.5, ay: 0.86, dur: 0.4, foot: true, mirror: true },
      },
    },
    // Thunder Shark Tempo (hasta el 05-12-2026, Tiburón Relámpago): un tiburón de rayos azules y amarillos. proj.png (celda de 170 × 178; punta en ax 0,926): 1, el
    // chispazo del que sale (0,1 s); 2-7, el tiburón que nada, se retuerce y embiste entre relámpagos, en bucle a 10 fps.
    // 40 px del juego de celda (el tiburón, unos 31 de largo). hit.png (-Skip '6,7': 3 × 1, celda de 150 × 150): 8-10, el
    // estallido, el anillo de rayos y las chispas que se apagan, 0,36 s, centrado donde da.
    tiburonrelampago: {
      name: 'Thunder Shark Tempo', prof: 'teledirigido', color: '#4aa8ff', icon: 'assets/attacks/tiburonrelampago/icono.png',
      desc: 'Un tiburón de relámpagos azules que persigue al enemigo más cercano, girando en el aire hasta estallar en una descarga eléctrica.',
      base: { size: 8 },
      t: [
        'Lanza un Thunder Shark Tempo que persigue al enemigo más cercano hasta alcanzarlo; si muere antes, busca otro.',
        '+2 Thunder Shark Tempo, que van a por el mismo enemigo (3 en total).',
        '+10% de velocidad de lanzamiento y +20% de velocidad de los tiburones.',
        '+2 Thunder Shark Tempo (5 en total) y +25% de radio de detección.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/tiburonrelampago/proj.png', cols: 5, rows: 2, n: 7, w: 40, ax: 0.926, ay: 0.5, rot: true, flip: true, phases: [[0, 0, 0.1], [1, 6, 0, 10]] },
        hit: { src: 'assets/attacks/tiburonrelampago/hit.png', cols: 3, rows: 1, w: 35, ax: 0.49, ay: 0.5, dur: 0.36 },
      },
    },
    // ---- Dos de Invocaciones (04-12-2026, a petición; hasta la tarde del mismo día, juntos en la técnica genérica) ----
    // Cada uno, una criatura: su parte `minion` (ver el perfil), una hoja de 10 fotogramas en 5 × 2 (minion.png, original
    // en src/), cortada sin alinear con tools/pack-attack.ps1 -Align grid: 1-5, sale de su charco (appear); 6-7, quieta
    // o mordiendo (idle); 8-10, lanzada al moverse (run). Icono: icono.png, el fotograma 6 con tools/pack-attack-icon.ps1.
    // Death Swarm (hasta el 05-12-2026, Banco de Agua): peces y tiburones que saltan de un charco. Celda de 150 × 188; pies en ay 0,9 (el fondo del
    // charco); 42 px del juego de celda (unos 40 × 41). Lanzados hacia la IZQUIERDA (las bocas, a ese lado): `left`.
    bancodeagua: {
      name: 'Death Swarm', prof: 'invocacion', color: '#2a9bff', icon: 'assets/attacks/bancodeagua/icono.png',
      desc: 'Un banco de peces y tiburones que salta de un charco y va solo a por los enemigos cercanos, mordiéndolos durante un tiempo.',
      t: [
        'Invoca un Death Swarm durante 8 segundos que persigue y muerde solo a los enemigos cercanos.',
        '+1 invocación (2 a la vez).',
        '+25% de duración y +15% de velocidad de ataque.',
        '+1 invocación (3 a la vez) y +20% de velocidad de movimiento.',
        '+25% de potencia y +15% de velocidad de lanzamiento.',
      ],
      art: { minion: { src: 'assets/attacks/bancodeagua/minion.png', cols: 5, rows: 2, w: 42, ax: 0.5, ay: 0.9, mirror: true, left: true, appear: [0, 4], idle: [5, 6], run: [7, 9] } },
    },
    // Manipulación de Espíritus Malditos (hasta el 05-12-2026, Criaturas de Sombra): un cuervo encapuchado, un gusano de fauces verdes y un espectro de ojo amarillo que salen de
    // un charco de sombra. Celda de 178 × 222; lanzadas hacia la derecha; pies en ay 0,89; 40 px del juego de celda
    // (unos 39 × 40).
    criaturasdesombra: {
      name: 'Manipulación de Espíritus Malditos', prof: 'invocacion', color: '#9a4aff', icon: 'assets/attacks/criaturasdesombra/icono.png',
      desc: 'Un cuervo, un gusano y un espectro que salen de un charco de sombra y van solos a por los enemigos cercanos, atacándolos durante un tiempo.',
      t: [
        'Con la Manipulación de Espíritus Malditos invoca durante 8 segundos unas criaturas de sombra que persiguen y atacan solas a los enemigos cercanos.',
        '+1 invocación (2 a la vez).',
        '+25% de duración y +15% de velocidad de ataque.',
        '+1 invocación (3 a la vez) y +20% de velocidad de movimiento.',
        '+25% de potencia y +15% de velocidad de lanzamiento.',
      ],
      art: { minion: { src: 'assets/attacks/criaturasdesombra/minion.png', cols: 5, rows: 2, w: 40, ax: 0.5, ay: 0.89, mirror: true, appear: [0, 4], idle: [5, 6], run: [7, 9] } },
    },
    // ---- Cinco de Trampa sobre enemigo aleatorio (04-12-2026, a petición) ----
    // Llegaron con nombres provisionales elegidos por Claude (Fuego Maldito, Semilla Parásita, Espinas de Sombra, Plaga de
    // Insectos y Árbol Espectral); esa misma tarde, con la lista del usuario, cada uno tomó su nombre, su descripción y su
    // estado (ver el perfil: hold, fly). Las cuentas con los ids de antes pasan a los nuevos (js/save.js).
    // Cada uno, una hoja de 10 fotogramas en 5 × 2 (assets/attacks/<id>/trap.png, original en src/), cortada sin alinear
    // con tools/pack-attack.ps1 -Align grid (el suelo se queda en su sitio en todos). Su parte `trap` (ver el perfil):
    // appear, loop, vanish, jump y flyF son índices de fotograma (del 0 al 9). Icono: icono.png, uno de sus fotogramas
    // con tools/pack-attack-icon.ps1.
    // Amaterasu (Itachi): llamas negras de bordes violetas que brotan de un anillo en el suelo, bajo el enemigo. Celda de
    // 178 × 222: 1-5, el anillo y las llamas que crecen (0,4 s); 6-8, en llamas, en bucle a 7 fps; 9-10, se apagan
    // (0,3 s). Detrás del enemigo, como un aura (más ancho que él, para que las llamas asomen a su alrededor); anillo en
    // sus pies (ay 0,88); 52 px del juego de celda (unos 65 de alto). Icono: el fotograma 6.
    amaterasu: {
      name: 'Amaterasu', prof: 'trampa', color: '#a04aff', icon: 'assets/attacks/amaterasu/icono.png',
      desc: 'Llamas negras de bordes violetas que aparecen bajo un enemigo al azar y lo queman sin parar durante varios segundos; si muere, se propagan al enemigo más cercano.',
      t: [
        'Prende Amaterasu bajo un enemigo al azar, que le quema cada segundo durante 5 segundos; si muere antes, las llamas se propagan al más cercano.',
        '+2 enemigos en llamas a la vez (3 en total).',
        '+25% de duración y +10% de velocidad de lanzamiento.',
        '+2 enemigos en llamas a la vez (5 en total) y +25% de radio de propagación.',
        '+25% de potencia.',
      ],
      art: { trap: { src: 'assets/attacks/amaterasu/trap.png', cols: 5, rows: 2, w: 52, ax: 0.5, ay: 0.88, appear: [0, 4, 0.4], loop: [5, 7, 7], vanish: [8, 9, 0.3] } },
    },
    // Costura de Sombras (Shikamaru): tentáculos negros y puntiagudos que brotan de un charco de sombra y se cruzan sobre
    // el enemigo, que **queda inmovilizado** (hold). Celda de 199 × 199: 1-5, brotan (0,4 s); 5-7, cruzados, en bucle a
    // 4 fps; 8-10, se hunden en el charco (0,35 s). Delante del enemigo (lo envuelven); charco en sus pies (ay 0,9); 46 px
    // de celda. Icono: el fotograma 5.
    costuradesombras: {
      name: 'Costura de Sombras', prof: 'trampa', color: '#5a3a8a', icon: 'assets/attacks/costuradesombras/icono.png',
      desc: 'Tentáculos de sombra que emergen del suelo bajo un enemigo al azar, lo atraviesan y lo inmovilizan mientras le hieren; si muere, buscan al más cercano.',
      t: [
        'Atrapa a un enemigo al azar con la Costura de Sombras, que lo inmoviliza y le hiere cada segundo durante 5 segundos; si muere antes, salta al más cercano.',
        '+2 enemigos atrapados a la vez (3 en total).',
        '+25% de duración y +10% de velocidad de lanzamiento.',
        '+2 enemigos atrapados a la vez (5 en total) y +25% de radio de propagación.',
        '+25% de potencia.',
      ],
      art: { trap: { src: 'assets/attacks/costuradesombras/trap.png', cols: 5, rows: 2, w: 46, ax: 0.5, ay: 0.9, front: true, hold: true, appear: [0, 4, 0.4], loop: [4, 6, 4], vanish: [7, 9, 0.35] } },
    },
    // Enjambre de Insectos (Shino): una nube de insectos negros que **vuela hasta su enemigo** (fly, 170 px/s: le persigue)
    // y se abre en un anillo a su alrededor; al saltar, el enjambre entero vuela al siguiente. Celda de 150 × 150: 1, la
    // nube en vuelo (flyF); 1-5, el enjambre que se abre (0,4 s); 6-8, el anillo que zumba, en bucle a 8 fps; 9-10, se
    // dispersa (0,3 s). Delante del enemigo, en el centro de su cuerpo (body; ay 0,5); 54 px de celda. Icono: el
    // fotograma 1 (los insectos, más grandes).
    enjambredeinsectos: {
      name: 'Enjambre de Insectos', prof: 'trampa', color: '#8a6a4a', icon: 'assets/attacks/enjambredeinsectos/icono.png',
      desc: 'Un enjambre de insectos que vuela hasta un enemigo al azar, lo rodea y le pica sin descanso; si muere, el enjambre se traslada al más cercano.',
      t: [
        'Suelta un Enjambre de Insectos que persigue a un enemigo al azar y le pica cada segundo durante 5 segundos; si muere antes, vuela al más cercano.',
        '+2 enemigos con enjambre a la vez (3 en total).',
        '+25% de duración y +10% de velocidad de lanzamiento.',
        '+2 enemigos con enjambre a la vez (5 en total) y +25% de radio de propagación.',
        '+25% de potencia.',
      ],
      art: { trap: { src: 'assets/attacks/enjambredeinsectos/trap.png', cols: 5, rows: 2, w: 54, ax: 0.5, ay: 0.5, body: true, front: true, fly: 170, flyF: [0, 0, 1], appear: [0, 4, 0.4], loop: [5, 7, 8], vanish: [8, 9, 0.3] } },
    },
    // Brotes Malditos (Hanami): **dispara una semilla maldita** (fly, 240 px/s, en arco: arc 26) que se pega al enemigo,
    // echa raíces y germina hasta dar tres brotes. Celda de 199 × 199: 1, la semilla en vuelo (flyF); 1-8, la semilla, sus
    // raíces y la planta que crece (1 s); 8-9, los brotes que laten, en bucle a 3 fps; 10, la planta que lanza otra
    // semilla (jump: al saltar a otro enemigo, 0,35 s; con mirror, hacia él; la semilla vuela hasta él). Delante del
    // enemigo, con las raíces en sus pies (ay 0,85); 44 px de celda. Icono: el fotograma 9.
    brotesmalditos: {
      name: 'Brotes Malditos', prof: 'trampa', color: '#7ac83a', icon: 'assets/attacks/brotesmalditos/icono.png',
      desc: 'Dispara una semilla maldita que se pega a un enemigo al azar y germina poco a poco, haciéndole daño mientras crece; si muere, lanza otra semilla al más cercano.',
      t: [
        'Dispara una semilla maldita a un enemigo al azar, que germina y le hace daño cada segundo durante 5 segundos; si muere antes, lanza otra al más cercano.',
        '+2 enemigos con semilla a la vez (3 en total).',
        '+25% de duración y +10% de velocidad de lanzamiento.',
        '+2 enemigos con semilla a la vez (5 en total) y +25% de radio de propagación.',
        '+25% de potencia.',
      ],
      art: { trap: { src: 'assets/attacks/brotesmalditos/trap.png', cols: 5, rows: 2, w: 44, ax: 0.5, ay: 0.85, front: true, mirror: true, fly: 240, flyF: [0, 0, 1], arc: 26, appear: [0, 7, 1], loop: [7, 8, 3], jump: [9, 9, 0.35] } },
    },
    // Ilusión Demoníaca: Atadura del Árbol (Kurenai, que aún no está en el juego): un árbol ilusorio, violeta y
    // semitransparente, con una espiral de luz, que brota bajo el enemigo; sus ramas **lo inmovilizan** (hold) y le hacen
    // daño mental (tipo Psíquico). Celda de 150 × 188: 1-5, crece (0,5 s); 6-8, en bucle a 5 fps; 9-10, se desvanece
    // (0,4 s). Detrás del enemigo; raíces en sus pies (ay 0,92); 50 px de celda (unos 63 de alto). Icono: el fotograma 6.
    ataduradelarbol: {
      name: 'Ilusión Demoníaca: Atadura del Árbol', prof: 'trampa', color: '#c070ff', icon: 'assets/attacks/ataduradelarbol/icono.png',
      desc: 'Un árbol ilusorio que brota bajo un enemigo al azar: sus ramas lo atrapan, lo inmovilizan y le hacen daño mental sin parar; si muere, brota bajo el más cercano.',
      t: [
        'Hace brotar un árbol ilusorio bajo un enemigo al azar, que lo inmoviliza y le hace daño mental cada segundo durante 5 segundos; si muere antes, salta al más cercano.',
        '+2 enemigos atrapados a la vez (3 en total).',
        '+25% de duración y +10% de velocidad de lanzamiento.',
        '+2 enemigos atrapados a la vez (5 en total) y +25% de radio de propagación.',
        '+25% de potencia.',
      ],
      art: { trap: { src: 'assets/attacks/ataduradelarbol/trap.png', cols: 5, rows: 2, w: 50, ax: 0.5, ay: 0.92, hold: true, appear: [0, 4, 0.5], loop: [5, 7, 5], vanish: [8, 9, 0.4] } },
    },
    // ---- El primero de Armas orbitales (05-12-2026, a petición; nombre y tipo, provisionales, elegidos por Claude) ----
    // Puños Relámpago: dos puños azules envueltos en rayos que giran en un anillo (src/punosrelampago.webp: 5 × 2
    // fotogramas del anillo entero, no del arma suelta). De ahí se recortaron a mano (con tools/pack-crop.ps1, girados
    // 25° para que miren a la derecha, y quitando antes el halo casi transparente del fondo) dos puños para orb.png
    // (fotogramas 1 y 10: se alternan a 12 fps, el rayo parpadea) y los dos impactos de los fotogramas 6 y 7 para hit.png
    // (el puño en un estallido de rayos, a 14 fps), alineados por su centro (tools/pack-attack.ps1 -Align core). Celdas
    // de 66 × 76 y 99 × 98 a la misma escala: hit, 1,5 veces el ancho de orb. Icono: el fotograma 1 del original (el
    // anillo con sus dos puños).
    punosrelampago: {
      name: 'Puños Relámpago', prof: 'orbital', color: '#4ab8ff', icon: 'assets/attacks/punosrelampago/icono.png',
      desc: 'Puños envueltos en rayos que giran alrededor del personaje y golpean a todos los enemigos que tocan.',
      t: [
        'Invoca 2 Puños Relámpago que giran alrededor del personaje durante 5 segundos y golpean a todos los enemigos que tocan.',
        '+2 puños (4 en total).',
        '+20% de velocidad de rotación y +10% de velocidad de lanzamiento.',
        '+2 puños (6 en total) y +25% de tamaño de los puños.',
        '+25% de potencia.',
      ],
      art: {
        orb: { src: 'assets/attacks/punosrelampago/orb.png', cols: 2, rows: 1, w: 26, ax: 0.469, ay: 0.544, rot: true, flip: true, fps: 12 },
        hit: { src: 'assets/attacks/punosrelampago/hit.png', cols: 2, rows: 1, w: 39, ax: 0.58, ay: 0.555, rot: true, flip: true, fps: 14 },
      },
    },
    // ---- Dos de Torretas estáticas / Minas en el terreno (05-12-2026, a petición; los tipos, elegidos por Claude) ----
    // Cada original (src/, .webp) es una hoja de 5 × 2 fotogramas con todo en su sitio (el suelo, en el mismo punto), así
    // que se corta tal cual: dep.png, con tools/pack-attack.ps1 -Align grid. Icono: uno de sus fotogramas.
    // Magic Cannon Flower (Mimosa): una gran flor naranja que brota y dispara rayos de energía vegetal (torreta). Celda de
    // 200 × 183: 1-4, brota y se abre (0,6 s); 5-6, carga (su centro brilla; 0,35 s) y el 6 mientras dispara; 9, las
    // hojas que suelta al disparar; 10, quieta. Los fotogramas 7 y 8 traen el rayo dibujado hacia la derecha: no se usan
    // tal cual (el rayo va hacia el enemigo, en cualquier dirección): de la punta del 8 sale shot.png (con
    // tools/pack-crop.ps1, sin las puntas de las ramas de la flecha a la izquierda, para que el tramo que se estira sea
    // solo el rayo), que se estira desde su boca (muzzle: el centro que brilla en el 6) hasta el enemigo. Mira hacia
    // donde dispara (mirror). Icono: el fotograma 8.
    magiccannonflower: {
      name: 'Magic Cannon Flower', prof: 'desplegable', color: '#9be23a', icon: 'assets/attacks/magiccannonflower/icono.png',
      desc: 'Una gran flor naranja que brota del suelo y se queda quieta como una torreta, disparando sola rayos de energía vegetal a los enemigos cercanos.',
      t: [
        'Invoca una Magic Cannon Flower durante 10 segundos que dispara sola rayos de energía vegetal a los enemigos cercanos.',
        '+2 flores (3 en total).',
        '+25% de duración y +10% de velocidad de lanzamiento.',
        '+2 flores (5 en total) y +25% de radio de detección.',
        '+25% de potencia y +20% de área de impacto.',
      ],
      art: {
        dep: { src: 'assets/attacks/magiccannonflower/dep.png', cols: 5, rows: 2, w: 50, ax: 0.49, ay: 0.93, mirror: true, kind: 'turret', muzzle: [0.54, 0.47],
          appear: [0, 3, 0.6], idle: [9, 9, 1], charge: [4, 5, 0.35], fire: [5, 5, 0.22], recover: [8, 8, 0.2] },
        shot: { src: 'assets/attacks/magiccannonflower/shot.png', cols: 1, rows: 1, stretch: true, cap: [0.02, 0.8], ax: 0, hk: 5.4, dur: 0.22 },
      },
    },
    // Muro de Tierra (Hiruzen): grietas en el suelo de las que emergen muros de piedra (mina que se queda como muro).
    // Celda de 178 × 222: 1, el anillo de grietas (armada, en el suelo); 2-6, se agrieta y salen las rocas con polvo
    // (0,45 s; golpea al salir las rocas, a los 0,18 s); 6-10, el polvo que se asienta (0,7 s); 10, el muro. Al
    // acabarse, se hunde (2-6 al revés). Bloquea en un segmento de 0,36 × su ancho a cada lado (y 0,12 de grosor).
    // Su suelo (ay 0,8): entre el anillo y el pie del muro. Icono: el fotograma 6.
    murodetierra: {
      name: 'Muro de Tierra', prof: 'desplegable', color: '#a8743a', icon: 'assets/attacks/murodetierra/icono.png',
      desc: 'Grietas en el suelo alrededor del personaje de las que emergen muros de piedra cuando se acerca un enemigo: le hacen daño al aparecer y bloquean el avance de los enemigos.',
      base: { dmg: 30, seek: 32, r: 40, ring: 48 },
      t: [
        'Agrieta el suelo junto al personaje durante 10 segundos: cuando se acerca un enemigo, emerge un Muro de Tierra que hace daño al aparecer y bloquea su avance.',
        '+2 muros (3 en total).',
        '+25% de duración y +10% de velocidad de lanzamiento.',
        '+2 muros (5 en total) y +25% de radio de detección.',
        '+25% de potencia y +20% de área de impacto.',
      ],
      art: {
        dep: { src: 'assets/attacks/murodetierra/dep.png', cols: 5, rows: 2, w: 56, ax: 0.5, ay: 0.8, kind: 'mine', wall: 3, block: [0.36, 0.12],
          armed: [0, 0, 1], erupt: [1, 5, 0.45], hitAt: 0.18, settle: [5, 9, 0.7], hold: 9 },
      },
    },
    // ---- Los seis de Barrido horizontal (05-12-2026, por la noche, a petición, con la mecánica nueva) ----
    // Cada diseño: una hoja de 5 × 2 de la onda de lado, que crece (1-5), está entera (6) y mengua (7-10); se usan 1-4 al
    // aparecer, 5 y 6 en bucle mientras avanza y 7-10 al final de su recorrido. Sus hojas, hechas con
    // `pack-attack.ps1 -Align cells` (la segunda fila de casi todas venía más arriba que la primera: -RowShift la baja
    // para que la línea no salte al cambiar de fila). Su celda, para que la onda entera mida su anchura (120 px); su
    // centro (ay), el de la onda entera. Icono: la onda entera (fotograma 6). Todos hacen lo mismo, sin efectos propios:
    // los que tuvieron unas horas esa noche (curvada, arrastrar, más daño, aturdir, congelar y empujar) se quitaron, a
    // petición. Se distinguen por su diseño, su color y su tipo
    // Onda Cortante de Agua (Tobirama, aún sin personaje)
    ondacortantedeagua: {
      name: 'Onda Cortante de Agua', prof: 'barrido', color: '#4fb4ff',
      icon: 'assets/attacks/ondacortantedeagua/icono.png',
      desc: 'Un chorro de agua a presión extrema que avanza hacia el enemigo más cercano y corta a todos los enemigos que encuentra.',
      t: [
        'Lanza la Onda Cortante de Agua: una cuchilla de agua que avanza hacia el enemigo más cercano y corta a todos los enemigos que atraviesa.',
        '+25% de anchura de la línea.',
        '+1 barrido (2 en total) y +10% de velocidad de lanzamiento.',
        '+1 barrido (3 en total) y +25% de distancia recorrida.',
        '+25% de potencia.',
      ],
      art: { sweep: { src: 'assets/attacks/ondacortantedeagua/sweep.png', cols: 5, rows: 2, w: 131, ax: 0.5, ay: 0.56, lift: 8, appear: [0, 3, 0.14], loop: [4, 5, 8], end: [6, 9, 0.24] } },
    },
    // Tsunami de Arena (Gaara, aún sin personaje)
    tsunamidearena: {
      name: 'Tsunami de Arena', prof: 'barrido', color: '#d9a441',
      icon: 'assets/attacks/tsunamidearena/icono.png',
      desc: 'Una enorme ola de arena que avanza hacia el enemigo más cercano y daña a todos los enemigos que atraviesa.',
      t: [
        'Lanza el Tsunami de Arena: una ola de arena que avanza hacia el enemigo más cercano y daña a todos los enemigos que atraviesa.',
        '+25% de anchura de la línea.',
        '+1 barrido (2 en total) y +10% de velocidad de lanzamiento.',
        '+1 barrido (3 en total) y +25% de distancia recorrida.',
        '+25% de potencia.',
      ],
      art: { sweep: { src: 'assets/attacks/tsunamidearena/sweep.png', cols: 5, rows: 2, w: 134, ax: 0.5, ay: 0.56, lift: 8, appear: [0, 3, 0.14], loop: [4, 5, 8], end: [6, 9, 0.24] } },
    },
    // Corte Dimensional (Yami)
    cortedimensional: {
      name: 'Corte Dimensional', prof: 'barrido', color: '#9b4dff',
      icon: 'assets/attacks/cortedimensional/icono.png',
      desc: 'Un enorme corte de energía oscura que avanza hacia el enemigo más cercano y atraviesa a todos los enemigos que encuentra sin detenerse.',
      t: [
        'Lanza el Corte Dimensional: un corte de energía oscura que avanza hacia el enemigo más cercano y atraviesa a todos los enemigos sin detenerse.',
        '+25% de anchura de la línea.',
        '+1 barrido (2 en total) y +10% de velocidad de lanzamiento.',
        '+1 barrido (3 en total) y +25% de distancia recorrida.',
        '+25% de potencia.',
      ],
      art: { sweep: { src: 'assets/attacks/cortedimensional/sweep.png', cols: 5, rows: 2, w: 137, ax: 0.5, ay: 0.6, lift: 8, appear: [0, 3, 0.14], loop: [4, 5, 8], end: [6, 9, 0.24] } },
    },
    // Thunderbolt (Killua)
    thunderbolt: {
      name: 'Thunderbolt', prof: 'barrido', color: '#3a9bff',
      icon: 'assets/attacks/thunderbolt/icono.png',
      desc: 'Una larga línea de relámpagos que avanza hacia el enemigo más cercano y daña a todos los enemigos que atraviesa.',
      t: [
        'Lanza el Thunderbolt: una línea de relámpagos que avanza hacia el enemigo más cercano y daña a los enemigos que atraviesa.',
        '+25% de anchura de la línea.',
        '+1 barrido (2 en total) y +10% de velocidad de lanzamiento.',
        '+1 barrido (3 en total) y +25% de distancia recorrida.',
        '+25% de potencia.',
      ],
      art: { sweep: { src: 'assets/attacks/thunderbolt/sweep.png', cols: 5, rows: 2, w: 136, ax: 0.5, ay: 0.54, lift: 8, appear: [0, 3, 0.14], loop: [4, 5, 8], end: [6, 9, 0.24] } },
    },
    // Soul Parade (Brook)
    soulparade: {
      name: 'Soul Parade', prof: 'barrido', color: '#4fe0b0',
      icon: 'assets/attacks/soulparade/icono.png',
      desc: 'Un enorme corte de energía espectral que avanza hacia el enemigo más cercano y causa daño fantasmal a todos los enemigos de su recorrido.',
      t: [
        'Lanza Soul Parade: un corte de energía espectral que avanza hacia el enemigo más cercano y daña a los enemigos que atraviesa.',
        '+25% de anchura de la línea.',
        '+1 barrido (2 en total) y +10% de velocidad de lanzamiento.',
        '+1 barrido (3 en total) y +25% de distancia recorrida.',
        '+25% de potencia.',
      ],
      art: { sweep: { src: 'assets/attacks/soulparade/sweep.png', cols: 5, rows: 2, w: 137, ax: 0.5, ay: 0.49, lift: 8, appear: [0, 3, 0.14], loop: [4, 5, 8], end: [6, 9, 0.24] } },
    },
    // Kiai (Ten Shin Han)
    kiai: {
      name: 'Kiai', prof: 'barrido', color: '#dfe4ee',
      icon: 'assets/attacks/kiai/icono.png',
      desc: 'Una potente onda de presión del aire que avanza hacia el enemigo más cercano y daña a todos los enemigos que alcanza.',
      t: [
        'Lanza el Kiai: una onda de presión del aire que avanza hacia el enemigo más cercano y daña a los enemigos que alcanza.',
        '+25% de anchura de la línea.',
        '+1 barrido (2 en total) y +10% de velocidad de lanzamiento.',
        '+1 barrido (3 en total) y +25% de distancia recorrida.',
        '+25% de potencia.',
      ],
      art: { sweep: { src: 'assets/attacks/kiai/sweep.png', cols: 5, rows: 2, w: 142, ax: 0.5, ay: 0.58, lift: 8, appear: [0, 3, 0.14], loop: [4, 5, 8], end: [6, 9, 0.24] } },
    },
    // ---- Uno de Ataque frontal con evolución radial (Mecánica G; 05-12-2026, por la noche, a petición) ----
    // Calidus Brachium (Mereoleona): un puño de fuego con aspecto de garra de león que golpea al enemigo más cercano que
    // se acerca y quema (burn); en su nivel máximo, una explosión de fuego que lo lanza en todas las direcciones. Su
    // diseño, el de la primera vez (ese mismo día; se quitó y volvió con la mecánica nueva): una hoja de 5×2 (celdas de
    // 199×199): la chispa, la garra de llamas que crece hacia la derecha, el impacto, un estallido, el estallido de ocho
    // rayos, ocho llamaradas que salen y las brasas. Un puñetazo pegado al personaje del tamaño de un proyectil recto
    // (celda de 52 px, como el Kunai Gigante; lo pidió así el usuario la primera vez): su alcance, lo que mide el dibujo
    // (52 px; con sus mejoras se alarga, hasta ~75 px en el nivel 4). En los niveles 1 a 4, solo la garra (fotogramas
    // 1-6: 1-5 mientras se estira y 6, el impacto, al llegar), y en el 5, el estallido (radial: 8-10, el de ocho rayos y
    // las llamaradas mientras crece y las brasas al final; el 7, sin usar). Franja de 26 px (lo alto de la garra) a 260
    // px/s. Icono: la garra entera (fotograma 5)
    calidusbrachium: {
      name: 'Calidus Brachium', prof: 'frontal', color: '#ff6a1a',
      icon: 'assets/attacks/calidusbrachium/icono.png',
      desc: 'Un puño de fuego con aspecto de garra de león que golpea al enemigo más cercano que se acerca y daña y quema a los enemigos; en su nivel máximo, una explosión de fuego que lanza ocho llamaradas en todas las direcciones.',
      base: { dmg: 24, burn: 3, w: 26, len: 52, spd: 260 },
      t: [
        'Lanza Calidus Brachium: un puño de fuego hacia el enemigo más cercano, que daña a los enemigos de su área de impacto y los quema 3 segundos.',
        '+20% de alcance.',
        '+25% de potencia.',
        '+25% de alcance y +20% de potencia.',
        'Evoluciona: una explosión de fuego que lanza 8 llamaradas a la vez, en todas las direcciones, con todas sus mejoras.',
      ],
      art: {
        fist: { src: 'assets/attacks/calidusbrachium/fist.png', cols: 5, rows: 2, w: 52, ax: 0, ay: 0.5, lift: 10, grow: [0, 4], hit: [5, 5], stay: 0.14 },
        radial: { src: 'assets/attacks/calidusbrachium/fist.png', cols: 5, rows: 2, w: 100, ax: 0.49, ay: 0.49, tip: 0.45, start: 20, lift: 10, grow: [7, 8], end: [9, 9], stay: 0.18 },
      },
    },
    // ---- Los de Ataque de teletransporte encadenado (Mecánica H; 05-12-2026, a petición) ----
    // Cada uno, una hoja de 5×2 con su efecto entero, en el orden en que pasa (tools/pack-attack.ps1 -Align grid: cada
    // fotograma donde estaba en su celda): los primeros, donde desaparece (blink); los del medio, el golpe (strike), y el
    // último, donde se queda al acabar (end). Icono: un fotograma del golpe
    // Botas de Rayo: rayos azules y amarillos. Celdas de 178×222: 1-2, el anillo eléctrico en el suelo y su estallido de
    // púas (blink, a sus pies); 3-9, tajos, descargas y estallidos (strike); 10, el anillo que se apaga (end). Icono: el 4
    botasderayo: {
      name: 'Botas de Rayo', prof: 'teletransporte', color: '#3aa8ff',
      icon: 'assets/attacks/botasderayo/icono.png',
      desc: 'Con la velocidad del rayo, el personaje desaparece y reaparece junto a los enemigos cercanos, golpeándolos uno tras otro con descargas eléctricas.',
      t: [
        'Lanza Botas de Rayo: se teletransporta junto a un enemigo cercano y lo golpea con una descarga eléctrica. Es invulnerable mientras dura y se queda donde da el golpe.',
        '+1 teletransporte (2 encadenados) y +10% de radio de alcance.',
        '+1 teletransporte (3 encadenados) y +10% de velocidad de lanzamiento.',
        '+1 teletransporte (4 encadenados) y +20% de velocidad de movimiento.',
        '+1 teletransporte (5 encadenados) y +25% de potencia.',
      ],
      art: {
        blink: { src: 'assets/attacks/botasderayo/fx.png', cols: 5, rows: 2, w: 50, ax: 0.47, ay: 0.76, frames: [0, 1], dur: 0.3 },
        strike: { src: 'assets/attacks/botasderayo/fx.png', cols: 5, rows: 2, w: 62, ax: 0.5, ay: 0.52, rot: true, flip: true, frames: [2, 8], dur: 0.34 },
        end: { src: 'assets/attacks/botasderayo/fx.png', cols: 5, rows: 2, w: 50, ax: 0.48, ay: 0.73, frames: [9, 9], dur: 0.3 },
      },
    },
    // Hiraishin Asalto Relámpago (Minato): el sello y el kunai, en amarillo. Celdas de 150×188: 1-2, el sello sobre su
    // círculo y la columna de luz (blink, a sus pies); 3-9, el kunai con sus imágenes residuales y los impactos
    // (strike); 10, el círculo del sello (end). Icono: el 4
    hiraishin: {
      name: 'Hiraishin Asalto Relámpago', prof: 'teletransporte', color: '#ffd23a',
      icon: 'assets/attacks/hiraishin/icono.png',
      desc: 'Con el sello del Dios del Trueno Volador, el personaje aparece en un destello amarillo junto a los enemigos cercanos y los golpea con su kunai uno tras otro.',
      t: [
        'Lanza Hiraishin Asalto Relámpago: aparece en un destello amarillo junto a un enemigo cercano y lo golpea con su kunai. Es invulnerable mientras dura y se queda donde da el golpe.',
        '+1 teletransporte (2 encadenados) y +10% de radio de alcance.',
        '+1 teletransporte (3 encadenados) y +10% de velocidad de lanzamiento.',
        '+1 teletransporte (4 encadenados) y +20% de velocidad de movimiento.',
        '+1 teletransporte (5 encadenados) y +25% de potencia.',
      ],
      art: {
        blink: { src: 'assets/attacks/hiraishin/fx.png', cols: 5, rows: 2, w: 50, ax: 0.49, ay: 0.86, frames: [0, 1], dur: 0.3 },
        strike: { src: 'assets/attacks/hiraishin/fx.png', cols: 5, rows: 2, w: 60, ax: 0.52, ay: 0.55, rot: true, flip: true, frames: [2, 8], dur: 0.34 },
        end: { src: 'assets/attacks/hiraishin/fx.png', cols: 5, rows: 2, w: 50, ax: 0.5, ay: 0.84, frames: [9, 9], dur: 0.3 },
      },
    },
    // Shishi Sonson (Zoro): tajos blancos. Celdas de 178×222: 1, un remolino de cortes (blink, a la altura del cuerpo);
    // 2-9, estocadas y destellos (strike); 10, los cortes que se deshacen (end, a la altura del cuerpo). Icono: el 3
    shishisonson: {
      name: 'Shishi Sonson', prof: 'teletransporte', color: '#e6e9f0',
      icon: 'assets/attacks/shishisonson/icono.png',
      desc: 'Un corte de espada tan rápido que el personaje parece desaparecer: reaparece junto a los enemigos cercanos y los atraviesa con un tajo uno tras otro.',
      t: [
        'Lanza Shishi Sonson: reaparece junto a un enemigo cercano y lo atraviesa con un tajo veloz. Es invulnerable mientras dura y se queda donde da el golpe.',
        '+1 teletransporte (2 encadenados) y +10% de radio de alcance.',
        '+1 teletransporte (3 encadenados) y +10% de velocidad de lanzamiento.',
        '+1 teletransporte (4 encadenados) y +20% de velocidad de movimiento.',
        '+1 teletransporte (5 encadenados) y +25% de potencia.',
      ],
      art: {
        blink: { src: 'assets/attacks/shishisonson/fx.png', cols: 5, rows: 2, w: 54, ax: 0.49, ay: 0.56, lift: 14, frames: [0, 0], dur: 0.26 },
        strike: { src: 'assets/attacks/shishisonson/fx.png', cols: 5, rows: 2, w: 64, ax: 0.55, ay: 0.55, rot: true, flip: true, frames: [1, 8], dur: 0.34 },
        end: { src: 'assets/attacks/shishisonson/fx.png', cols: 5, rows: 2, w: 54, ax: 0.5, ay: 0.53, lift: 14, frames: [9, 9], dur: 0.3 },
      },
    },
    // ---- Los cinco del 05-12-2026 (tipo Ataque distante en línea; a petición del usuario, con su tipo: Desert Spada,
    // Tierra; Dragón de Madera, Natural; Hiken, Fuego; Spirit Storm, Viento, y Transferencia Mental, Psíquico) ----
    // Van al final de NAMED a propósito: el orden de NAMED decide la técnica gratis de cada personaje (la primera de su
    // tipo: Save.freeStart, js/save.js), y así no cambia la de nadie.
    // Cada uno: assets/attacks/<id>/proj.png, de su original de 5 × 2 fotogramas (en src/, fondo transparente), con
    // tools/pack-frames.ps1 -Count '5,5' -Align beam: el origen del rayo (el borde izquierdo de lo macizo) en el mismo
    // sitio y centrados de alto en su eje. Como los demás rayos con diseño: duran 0,5 s (el daño, de golpe al lanzarlos,
    // en todo su largo), se dibujan en tres tramos (cap: la salida y la punta a su tamaño y el centro estirado) y, con
    // reach, mientras se forman se ven tal cual y luego salen disparados hasta su largo. Sus niveles, los del perfil (los
    // que pidió el usuario: +10% de lanzamiento, +30% de distancia, +10% de grosor, +25% de potencia y 2 rebotes).
    // Icono: icono.png (128 px), uno de sus fotogramas con tools/pack-attack-icon.ps1.
    // Desert Spada: una espada de arena dorada que gira como un taladro. 1-4, un remolino de arena del que sale y crece
    // (0,16 s; desde el 4 sale disparada hasta el final); 5-7, entera (0,18 s); 8-10, se adelgaza y queda el polvo. La
    // punta (el último 26% de la celda) va a su tamaño. Celda de 246 × 154 px; alto, el grosor × 3,4 (el taladro, unos
    // 14 px). Icono: el 6.
    desertspada: {
      name: 'Desert Spada', prof: 'linea', color: '#e0a23a', icon: 'assets/attacks/desertspada/icono.png',
      desc: 'Una espada de arena dorada que gira como un taladro y sale en línea recta entre remolinos de arena, atravesando a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Lanza la Desert Spada en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia de la Desert Spada.',
        '+10% de grosor de la Desert Spada.',
        '+25% de potencia.',
        'La Desert Spada rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/desertspada/proj.png', cols: 5, rows: 2, stretch: true, hk: 3.4, cap: [0.36, 0.26], ax: 0.051,
        phases: [[0, 3, 0.16], [4, 6, 0.18], [7, 9]], reach: [[0.12, 0], [0.2, 1]] } },
    },
    // Dragón de Madera: un dragón de madera envuelto en enredaderas. 1, brota del suelo; 2-4, se alza y crece (0,16 s;
    // desde el 4 sale disparado hasta el final, con la cabeza delante); 5-7, entero (0,2 s); 8-10, se deshace en astillas
    // y hojas. La cabeza (el 45% derecho de la celda) va a su tamaño en la punta y el tronco se estira hasta el origen.
    // Hacia la izquierda se voltea (flip), para no salir boca abajo. Celda de 213 × 194 px; alto, el grosor × 5,2 (el
    // tronco, unos 14 px). Icono: el 5.
    dragondemadera: {
      name: 'Dragón de Madera', prof: 'linea', color: '#7aa83a', icon: 'assets/attacks/dragondemadera/icono.png',
      desc: 'Un dragón de madera envuelto en enredaderas brota del suelo y se lanza en línea recta con las fauces abiertas, atravesando a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Lanza el Dragón de Madera en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Dragón de Madera.',
        '+10% de grosor del Dragón de Madera.',
        '+25% de potencia.',
        'El Dragón de Madera rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/dragondemadera/proj.png', cols: 5, rows: 2, stretch: true, flip: true, hk: 5.2, cap: [0.1, 0.45], ax: 0.059,
        phases: [[0, 3, 0.16], [4, 6, 0.2], [7, 9]], reach: [[0.12, 0], [0.2, 1]] } },
    },
    // Hiken: un puño de fuego. 1-5, las llamas se juntan y forman el puño (0,2 s), a su tamaño junto a quien lo lanza;
    // 6-10, sale disparado (de 0,18 a 0,26 s, hasta el final) con su estela de fuego, que se va deshaciendo. El puño y
    // sus llamas (la mitad derecha de la celda) van a su tamaño en la punta y la estela se estira hasta el origen. Hacia
    // la izquierda se voltea (flip). Celda de 172 × 244 px; alto, el grosor × 4,8 (el puño entre llamas, unos 20 px).
    // Icono: el 5.
    hiken: {
      name: 'Hiken', prof: 'linea', color: '#ff6a1a', icon: 'assets/attacks/hiken/icono.png',
      desc: 'Las llamas se juntan en un gran puño de fuego que sale disparado en línea recta con una estela ardiente, atravesando a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Lanza el Hiken en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Hiken.',
        '+10% de grosor del Hiken.',
        '+25% de potencia.',
        'El Hiken rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/hiken/proj.png', cols: 5, rows: 2, stretch: true, flip: true, hk: 4.8, cap: [0.12, 0.5], ax: 0.073,
        phases: [[0, 4, 0.2], [5, 9]], reach: [[0.18, 0], [0.26, 1]] } },
    },
    // Spirit Storm: un torbellino de viento verde con hojas. 1-2, el remolino (0,08 s); 3-5, se alarga en un tubo
    // (0,12 s; disparado hasta el final); 6-7, entero (0,14 s); 8-10, se deshace en hojas y destellos. La boca del
    // torbellino (el 30% derecho de la celda) va a su tamaño en la punta. Celda de 169 × 214 px; alto, el grosor × 3,9
    // (el tubo, unos 14 px). Icono: el 6.
    spiritstorm: {
      name: 'Spirit Storm', prof: 'linea', color: '#3ad46a', icon: 'assets/attacks/spiritstorm/icono.png',
      desc: 'Un remolino de viento con hojas se convierte en un torbellino que avanza en línea recta, atravesando a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Lanza el Spirit Storm en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia del Spirit Storm.',
        '+10% de grosor del Spirit Storm.',
        '+25% de potencia.',
        'El Spirit Storm rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/spiritstorm/proj.png', cols: 5, rows: 2, stretch: true, hk: 3.9, cap: [0.2, 0.3], ax: 0.077,
        phases: [[0, 1, 0.08], [2, 4, 0.12], [5, 6, 0.14], [7, 9]], reach: [[0.08, 0], [0.2, 1]] } },
    },
    // Transferencia Mental: un rayo rosa de energía mental. 1, unas ondas alrededor de un punto (0,08 s); 2-4, sale el
    // rayo (0,12 s; disparado hasta el final); 5-8, entero (0,18 s); 9-10, se deshace en motas. Las ondas de la salida (el
    // 34% izquierdo de la celda) y el extremo redondeado (el último 14%) van a su tamaño. Celda de 197 × 336 px; alto, el
    // grosor × 7 (el rayo, unos 10 px; las ondas, unos 24). Icono: el 6.
    transferenciamental: {
      name: 'Transferencia Mental', prof: 'linea', color: '#e05ad8', icon: 'assets/attacks/transferenciamental/icono.png',
      desc: 'Ondas de energía mental se concentran en un punto y sale un rayo rosa en línea recta que atraviesa a todos los enemigos.',
      base: { life: 0.5 },
      t: [
        'Lanza la Transferencia Mental en línea recta: atraviesa a todos los enemigos que toca (+10% de velocidad de lanzamiento).',
        '+30% de distancia de la Transferencia Mental.',
        '+10% de grosor de la Transferencia Mental.',
        '+25% de potencia.',
        'La Transferencia Mental rebota entre enemigos (2 rebotes).',
      ],
      art: { beam: { src: 'assets/attacks/transferenciamental/proj.png', cols: 5, rows: 2, stretch: true, hk: 7, cap: [0.34, 0.14], ax: 0.063,
        phases: [[0, 0, 0.08], [1, 3, 0.12], [4, 7, 0.18], [8, 9]], reach: [[0.08, 0], [0.2, 1]] } },
    },
    // ---- Los seis del 05-12-2026, por la noche (tipo Ataque en círculo a distancia, nuevo ese día; a petición del
    // usuario, con su tipo: Atadura Psíquica y Lazos del Destino, Psíquico; Ataúd de Arena, Tierra; Danza de Decapitación
    // Rápida, Viento; Desmantelar y Room, Normal) ----
    // También al final de NAMED (su orden decide la técnica gratis de cada personaje: así no cambia la de nadie).
    // Cada uno: assets/attacks/<id>/zone.png, de su original de 5 × 2 fotogramas (el Ataúd de Arena, 4 × 2; en src/, con
    // fondo transparente). Los que son un círculo en el suelo (Atadura Psíquica, Ataúd de Arena, Danza de Decapitación
    // Rápida y Room), con tools/pack-frames.ps1 -Align ring: centrados en el centro de la elipse del suelo, que es su
    // punto (ax, ay); Lazos del Destino, con -Align center, y Desmantelar, que viene en una cuadrícula justa pero con dos
    // fotogramas que se tocan, con tools/pack-attack.ps1 -Align center -Pad 12. rw: la parte del ancho de la celda que
    // ocupa el círculo (lo que atrapa: el radio del ataque). Icono: icono.png (128 px), uno de sus fotogramas con
    // tools/pack-attack-icon.ps1.
    // Atadura Psíquica: un círculo violeta. 1-3, se dibuja el anillo (0,3 s); 4-8, el círculo lleno con arcos y rocas que
    // flotan, en bucle a 8 fps; 9-10, se apaga. Celda de 194 × 245. Icono: el 6.
    atadurapsiquica: {
      name: 'Atadura Psíquica', prof: 'zona', color: '#b04aff', icon: 'assets/attacks/atadurapsiquica/icono.png',
      desc: 'Un círculo de energía psíquica se abre en el suelo, lejos de ti: atrae a los enemigos cercanos hacia su centro, los atrapa entre arcos violetas y les hace daño cada segundo.',
      t: [
        'Crea la Atadura Psíquica a distancia: atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
        '+25% de radio de la Atadura Psíquica.',
        '+10% de velocidad de lanzamiento.',
        '+25% de fuerza de atracción y +20% de duración.',
        '+25% de potencia.',
      ],
      art: { zone: { src: 'assets/attacks/atadurapsiquica/zone.png', cols: 5, rows: 2, w: 100, rw: 0.86, ax: 0.5, ay: 0.695, appear: [0, 2, 0.3], loop: [3, 7, 8], vanish: [8, 9, 0.3] } },
    },
    // Ataúd de Arena: un remolino de arena. 1-2, se levanta (0,2 s); 3-7, gira con sus lenguas de arena, en bucle a 8 fps;
    // 8, se hunde. Celda de 230 × 268 (4 × 2). Icono: el 5.
    ataudearena: {
      name: 'Ataúd de Arena', prof: 'zona', color: '#d8a050', icon: 'assets/attacks/ataudearena/icono.png',
      desc: 'Un remolino de arena se levanta lejos de ti, arrastra a los enemigos cercanos hacia su centro, los atrapa y los aplasta cada segundo.',
      t: [
        'Crea el Ataúd de Arena a distancia: atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
        '+25% de radio del Ataúd de Arena.',
        '+10% de velocidad de lanzamiento.',
        '+25% de fuerza de atracción y +20% de duración.',
        '+25% de potencia.',
      ],
      art: { zone: { src: 'assets/attacks/ataudearena/zone.png', cols: 4, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.574, appear: [0, 1, 0.2], loop: [2, 6, 8], vanish: [7, 7, 0.25] } },
    },
    // Danza de Decapitación Rápida: un torbellino de viento verde con cuchillas. 1-2, se forma (0,2 s); 3-9, gira con sus
    // cuchillas, en bucle a 10 fps; 10, se deshace. Celda de 198 × 220. Icono: el 6.
    danzadedecapitacion: {
      name: 'Danza de Decapitación Rápida', prof: 'zona', color: '#5ae07a', icon: 'assets/attacks/danzadedecapitacion/icono.png',
      desc: 'Un torbellino de viento con cuchillas aparece lejos de ti, atrae a los enemigos cercanos hacia su centro y los corta cada segundo mientras están dentro.',
      t: [
        'Crea la Danza de Decapitación Rápida a distancia: atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
        '+25% de radio de la Danza de Decapitación Rápida.',
        '+10% de velocidad de lanzamiento.',
        '+25% de fuerza de atracción y +20% de duración.',
        '+25% de potencia.',
      ],
      art: { zone: { src: 'assets/attacks/danzadedecapitacion/zone.png', cols: 5, rows: 2, w: 100, rw: 0.84, ax: 0.5, ay: 0.562, appear: [0, 1, 0.2], loop: [2, 8, 10], vanish: [9, 9, 0.25] } },
    },
    // Desmantelar: tajos rojos que se cruzan. 1-4, los primeros tajos (0,3 s); 5-7, la lluvia de tajos, en bucle a 10 fps;
    // 8-10, se apagan. No están en el suelo: delante de los personajes (front), a la altura del cuerpo (lift). Celda de
    // 220 × 214. Icono: el 6.
    desmantelar: {
      name: 'Desmantelar', prof: 'zona', color: '#e8283a', icon: 'assets/attacks/desmantelar/icono.png',
      desc: 'Una lluvia de tajos invisibles cae sobre una zona lejos de ti: atrae a los enemigos cercanos hacia su centro, los atrapa y los corta cada segundo.',
      t: [
        'Crea Desmantelar a distancia: atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
        '+25% de radio de Desmantelar.',
        '+10% de velocidad de lanzamiento.',
        '+25% de fuerza de atracción y +20% de duración.',
        '+25% de potencia.',
      ],
      art: { zone: { src: 'assets/attacks/desmantelar/zone.png', cols: 5, rows: 2, w: 100, rw: 0.9, ax: 0.484, ay: 0.485, front: true, lift: 14, appear: [0, 3, 0.3], loop: [4, 6, 10], vanish: [7, 9, 0.35] } },
    },
    // Lazos del Destino: lazos de energía rosa. 1-3, brotan de un orbe (0,3 s); 4-6, los lazos abiertos, en bucle a 8
    // fps; 7-10, se cierran y estallan (0,45 s). Delante de los personajes (front), a la altura del cuerpo (lift). Celda de
    // 204 × 201. Icono: el 5.
    lazosdeldestino: {
      name: 'Lazos del Destino', prof: 'zona', color: '#ff4ab4', icon: 'assets/attacks/lazosdeldestino/icono.png',
      desc: 'Unos lazos de energía rosa brotan de un punto lejos de ti, atrapan a los enemigos cercanos, los arrastran hacia el centro, les hacen daño cada segundo y estallan al final.',
      t: [
        'Crea los Lazos del Destino a distancia: atraen a los enemigos cercanos hacia su centro, los atrapan y les hacen daño cada segundo mientras están dentro.',
        '+25% de radio de los Lazos del Destino.',
        '+10% de velocidad de lanzamiento.',
        '+25% de fuerza de atracción y +20% de duración.',
        '+25% de potencia.',
      ],
      art: { zone: { src: 'assets/attacks/lazosdeldestino/zone.png', cols: 5, rows: 2, w: 100, rw: 0.88, ax: 0.5, ay: 0.5, front: true, lift: 12, appear: [0, 2, 0.3], loop: [3, 5, 8], vanish: [6, 9, 0.45] } },
    },
    // Room: una cúpula azul. 1-3, se levanta (0,3 s); 4-8, cerrada, con tajos que la cruzan, en bucle a 10 fps; 9-10, se
    // deshace. Delante de los personajes y translúcida (front, alpha), para que se vea a los atrapados dentro; su punto,
    // el centro de su base (ay 0,73: la tool daba 0,7, su fila más ancha, algo por encima de la base). Celda de 209 × 210.
    // Icono: el 7.
    room: {
      name: 'Room', prof: 'zona', color: '#3aa8ff', icon: 'assets/attacks/room/icono.png',
      desc: 'Una cúpula azul se cierra sobre una zona lejos de ti: atrae a los enemigos cercanos hacia su centro, los encierra y los corta cada segundo.',
      t: [
        'Crea la Room a distancia: atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
        '+25% de radio de la Room.',
        '+10% de velocidad de lanzamiento.',
        '+25% de fuerza de atracción y +20% de duración.',
        '+25% de potencia.',
      ],
      art: { zone: { src: 'assets/attacks/room/zone.png', cols: 5, rows: 2, w: 100, rw: 0.87, ax: 0.5, ay: 0.73, front: true, alpha: 0.6, appear: [0, 2, 0.3], loop: [3, 7, 10], vanish: [8, 9, 0.35] } },
    },
    // ---- Los cuatro del 05-12-2026, por la noche (tipo Ataque en círculo bajo el jugador; a petición del usuario, con su
    // tipo: Ice Age, Agua (lo pidió «de tipo Hielo», que no es uno de los 11: el hielo es del Agua, «Agua, hielo y
    // nieve»); Spiritual Message y Tsukuyomi, Psíquico; Tatsumaki, Viento) ----
    // También al final de NAMED (su orden decide la técnica gratis de cada personaje: así no cambia la de nadie).
    // Como los demás círculos: assets/attacks/<id>/ring.png (de su original de 5 × 2 en src/, con fondo transparente),
    // anclados en el centro del círculo en el suelo (ax, ay), a los pies del personaje (le siguen), debajo de los
    // personajes, con rw (lo que mide de ancho lo que golpea) y 0,6 s, con los 10 fotogramas repartidos (el daño, de golpe
    // al lanzarlos). Ice Age, con tools/pack-frames.ps1 -Align ring; Spiritual Message y Tsukuyomi, que son discos vistos
    // desde arriba, con -Align center; Tatsumaki, que viene en una cuadrícula justa con dos tornados que se tocan, con
    // tools/pack-attack.ps1 -Align cells -Pad 12 -RowShift '0,33' (su 2.ª fila venía 33 px más alta: el suelo saltaba).
    // Icono: icono.png (128 px), su fotograma 6, con tools/pack-attack-icon.ps1.
    // Ice Age: una placa de hielo con púas que se congela (1-4), entera entre vapor (5-8) y se funde (9-10). Celda de
    // 179 × 180; el centro de la placa, al 57,5 % del alto.
    iceage: {
      name: 'Ice Age', prof: 'circulo', color: '#5ac8ff', icon: 'assets/attacks/iceage/icono.png',
      desc: 'Una placa de hielo con púas se congela a tus pies entre vapor helado y daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Ice Age congela el suelo a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Ice Age.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Ice Age.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/iceage/ring.png', cols: 5, rows: 2, w: 100, rw: 0.85, ax: 0.5, ay: 0.575 } },
    },
    // Spiritual Message: una espiral de energía, como una galaxia, que crece (1-4), gira entera (5-6) y se deshace en
    // motas (7-10). Vista desde arriba, centrada. Celda de 165 × 165.
    spiritualmessage: {
      name: 'Spiritual Message', prof: 'circulo', color: '#d070ff', icon: 'assets/attacks/spiritualmessage/icono.png',
      desc: 'Una espiral de energía espiritual gira a tus pies como una galaxia y daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Spiritual Message gira a tus pies: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Spiritual Message.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Spiritual Message.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/spiritualmessage/ring.png', cols: 5, rows: 2, w: 100, rw: 0.82, ax: 0.5, ay: 0.5 } },
    },
    // Tatsumaki: un tornado verde que sube de un anillo en el suelo (1-5), gira entero (6-7) y vuelve a ser un anillo
    // (8-10). Celda de 202 × 246; el centro del anillo del suelo, al 71,5 % del alto.
    tatsumaki: {
      name: 'Tatsumaki', prof: 'circulo', color: '#3ad45a', icon: 'assets/attacks/tatsumaki/icono.png',
      desc: 'Un tornado de viento verde se levanta a tu alrededor y daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Tatsumaki se levanta a tu alrededor: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Tatsumaki.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Tatsumaki.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/tatsumaki/ring.png', cols: 5, rows: 2, w: 100, rw: 0.78, ax: 0.5, ay: 0.715 } },
    },
    // Tsukuyomi: un círculo carmesí con las tomoe, la luna roja y cuervos negros que crece (1-4), entero (5-7) y se
    // apaga (8-10). Visto desde arriba, centrado. Celda de 213 × 232.
    tsukuyomi: {
      name: 'Tsukuyomi', prof: 'circulo', color: '#d01a3a', icon: 'assets/attacks/tsukuyomi/icono.png',
      desc: 'Un círculo carmesí con la luna roja y cuervos negros envuelve el suelo a tus pies y daña y aparta a los enemigos que están dentro.',
      base: { life: 0.6 },
      t: [
        'Cada pocos segundos, el Tsukuyomi envuelve el suelo a tus pies: daña y aparta a los enemigos que están dentro.',
        '+15% de área del Tsukuyomi.',
        '+10% de velocidad de lanzamiento.',
        '+15% de área del Tsukuyomi.',
        '+25% de potencia.',
      ],
      art: { ring: { src: 'assets/attacks/tsukuyomi/ring.png', cols: 5, rows: 2, w: 100, rw: 0.8, ax: 0.5, ay: 0.5 } },
    },
    // ---- Gomu Gomu no Gatling (05-12-2026, por la noche; tipo Ataque frontal con evolución radial, Mecánica G; a petición
    // del usuario, Normal; de su lista de ataques, que ya estaba pendiente) ----
    // También al final de NAMED (su orden decide la técnica gratis de cada personaje: así no cambia la de nadie).
    // Una ráfaga de puñetazos de goma hacia el enemigo más cercano que se acerca; en su nivel máximo, ocho ráfagas a la
    // vez en todas las direcciones (no trae estallido radial: se ven los ocho puños, cada uno hacia donde va). Su hoja,
    // fist.png (de su original de 1500 × 600 en src/, con tools/pack-attack.ps1 -Align grid: cada fotograma donde estaba
    // en su celda, con los puños y el impacto siempre en el mismo sitio), celdas de 150 × 150: 1-5, los puños se
    // multiplican mientras la ráfaga llega (grow, 0,2 s); 6-10, la ráfaga entera golpea y se va quedando en un puño
    // (hit, stay 0,3 s). Su alcance, 64 px (len; con sus mejoras se alarga, hasta 96 en el nivel 4): la celda, de 62 px, va
    // desde quien lo lanza (ax 0) y su impacto queda justo en el alcance; los puños, a la altura del pecho (lift 12).
    // Franja de 36 px (w: lo alto de la ráfaga) a 320 px/s. Elegidos por Claude: alcance, franja, velocidad y daño (28,
    // algo más que los 26 del perfil: llega menos lejos). Icono: el fotograma 6.
    gomugomunogatling: {
      name: 'Gomu Gomu no Gatling', prof: 'frontal', color: '#ffa060', icon: 'assets/attacks/gomugomunogatling/icono.png',
      desc: 'Una ráfaga de puñetazos de goma hacia el enemigo más cercano, que daña a todos los enemigos de su área de impacto; en su nivel máximo, lanza ocho ráfagas en todas las direcciones.',
      base: { dmg: 28, w: 36, len: 64, spd: 320 },
      t: [
        'Lanza Gomu Gomu no Gatling: una ráfaga de puñetazos hacia el enemigo más cercano, que daña a todos los enemigos de su área de impacto.',
        '+20% de alcance.',
        '+25% de potencia.',
        '+25% de alcance y +20% de potencia.',
        'Evoluciona: 8 ráfagas de puñetazos a la vez, en todas las direcciones, con todas sus mejoras.',
      ],
      art: { fist: { src: 'assets/attacks/gomugomunogatling/fist.png', cols: 5, rows: 2, w: 62, ax: 0, ay: 0.5, lift: 12, grow: [0, 4], hit: [5, 9], stay: 0.3 } },
    },
    // ---- Los cuatro del 05-12-2026, por la noche (tipo Estallido de proyectiles; a petición del usuario, con su tipo:
    // Bosque de Árboles, Manos de Serpientes Ocultas y Pop Green, Natural; Gran Tornado, Viento) ----
    // También al final de NAMED (su orden decide la técnica gratis de cada personaje: así no cambia la de nadie).
    // Como los demás estallidos: cada original (en src/, 5 × 2 con fondo transparente) se reparte en dos partes:
    //   burst.png: el destello al lanzarlo, sus primeros fotogramas (n), en 0,3 s, centrado en quien lo lanza (a la altura
    //     de su pecho) y debajo de los personajes; con tools/pack-attack.ps1 -Align cells -Pad 12 (cada fotograma centrado
    //     de lado y, de alto, donde estaba). 70 px de celda.
    //   proj.png: un proyectil suelto, recortado de un fotograma con tools/pack-crop.ps1 (girado para mirar a la derecha;
    //     las piezas se eligieron con un recuento de las piezas sueltas de cada fotograma y su ángulo desde el centro: la
    //     que sale hacia la derecha o casi) y anclado en su punta. Golpea con un radio de 6.
    // Su impacto, un destello de su color. Icono: uno de sus fotogramas.
    // Bosque de Árboles: estacas de madera que brotan del suelo entre hojas. Destello: 1-6 (de unas ramitas a la estrella
    // de estacas). El proyectil, la estaca de la derecha del fotograma 9. Icono: el 6.
    bosquedearboles: {
      name: 'Bosque de Árboles', prof: 'estallido', color: '#a07a3a', icon: 'assets/attacks/bosquedearboles/icono.png',
      desc: 'Un bosque de estacas de madera brota a tu alrededor y las lanza en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 estacas del Bosque de Árboles a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 estacas del Bosque de Árboles (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/bosquedearboles/proj.png', w: 26, ax: 0.925, ay: 0.564, rot: true },
        burst: { src: 'assets/attacks/bosquedearboles/burst.png', cols: 5, rows: 2, n: 6, w: 70, ax: 0.5, ay: 0.5 },
      },
    },
    // Gran Tornado: remolinos de viento blancos y verdes. Destello: 1-5 (el remolino que se abre en tornados). El
    // proyectil, el tornado de la derecha del fotograma 6, girado 5°. Icono: el 6.
    grantornado: {
      name: 'Gran Tornado', prof: 'estallido', color: '#a8e08a', icon: 'assets/attacks/grantornado/icono.png',
      desc: 'Un remolino de viento se abre a tu alrededor en tornados que salen girando en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 remolinos del Gran Tornado a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 remolinos del Gran Tornado (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/grantornado/proj.png', w: 24, ax: 0.94, ay: 0.469, rot: true },
        burst: { src: 'assets/attacks/grantornado/burst.png', cols: 5, rows: 2, n: 5, w: 70, ax: 0.5, ay: 0.56 },
      },
    },
    // Manos de Serpientes Ocultas: serpientes blancas y moradas. Destello: 1-5 (un estallido morado del que salen). El
    // proyectil, la serpiente de arriba a la derecha del fotograma 8, girada 25°; hacia la izquierda se voltea (flip),
    // para no ir boca abajo. Icono: el 6.
    manosdeserpientes: {
      name: 'Manos de Serpientes Ocultas', prof: 'estallido', color: '#9a5ad8', icon: 'assets/attacks/manosdeserpientes/icono.png',
      desc: 'Un estallido de energía morada del que salen serpientes que se lanzan contra los enemigos en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 serpientes de las Manos de Serpientes Ocultas a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 serpientes de las Manos de Serpientes Ocultas (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/manosdeserpientes/proj.png', w: 26, ax: 0.941, ay: 0.533, rot: true, flip: true },
        burst: { src: 'assets/attacks/manosdeserpientes/burst.png', cols: 5, rows: 2, n: 5, w: 70, ax: 0.5, ay: 0.55 },
      },
    },
    // Pop Green: semillas que estallan y brotan en plantas carnívoras. Destello: 1-5 (las semillas que salen). El
    // proyectil, la planta de la derecha del fotograma 6, girada 11°; hacia la izquierda se voltea (flip). Icono: el 9.
    popgreen: {
      name: 'Pop Green', prof: 'estallido', color: '#6ad83a', icon: 'assets/attacks/popgreen/icono.png',
      desc: 'Unas semillas estallan a tu alrededor y brotan en plantas carnívoras que salen disparadas en todas las direcciones.',
      base: { size: 6 },
      t: [
        'Lanza 8 plantas carnívoras del Pop Green a la vez en todas las direcciones.',
        '+10% de velocidad de lanzamiento.',
        '+2 plantas carnívoras del Pop Green (10 en total).',
        '+10% de velocidad de lanzamiento.',
        '+25% de potencia.',
      ],
      art: {
        proj: { src: 'assets/attacks/popgreen/proj.png', w: 24, ax: 0.929, ay: 0.353, rot: true, flip: true },
        burst: { src: 'assets/attacks/popgreen/burst.png', cols: 5, rows: 2, n: 5, w: 70, ax: 0.5, ay: 0.51 },
      },
    },
    // ---- Los nueve del 05-12-2026, por la noche (tipo Meteoritos; a petición del usuario, con su tipo: El Thor,
    // Eléctrico; Icefall, Agua; Invocación de Rika y Multiplicidad de Almas, Fantasmal; Mil Fleur y Raíces Malditas,
    // Natural; Puño de Roca y Sables, Tierra; Telequinesis, Psíquico) ----
    // También al final de NAMED (su orden decide la técnica gratis de cada personaje: así no cambia la de nadie).
    // Cada uno, su hoja de 5 × 2 dibujada entera en su sitio (inPlace, arriba: marca, aparición, caída e impacto en el
    // mismo punto, sin caer desde el cielo: drop 0), cortada con tools/pack-attack.ps1 -Align grid. A las de El Thor y
    // Sables, su 2.ª fila venía 20 y 17 px más alta: se bajó (el suelo saltaba al cambiar de fila); a Icefall e
    // Invocación de Rika, 5 y 9 px, sin mover (se habría cortado el dibujo). Su punto (ax, ay), el centro de lo que
    // marca en el suelo en su primer fotograma; rw, su ancho. Impacto, 0,5 s. Icono: uno de sus fotogramas.
    // El Thor: tres anillos eléctricos (1-2), rayos que bajan (3-5) y la descarga (6-10). Celda de 150 × 188. Icono: el 6.
    elthor: {
      name: 'El Thor', prof: 'meteoritos', color: '#3aa8ff', icon: 'assets/attacks/elthor/icono.png',
      desc: 'Tres anillos de electricidad se abren a los pies de cada uno de los enemigos de alrededor y descargan sobre ellos una lluvia de rayos.',
      base: { drop: 0 },
      t: ['Hace caer 4 descargas de El Thor sobre los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 descargas de El Thor (8 en total).', '+25% de potencia.'],
      art: inPlace('elthor', 0.88, 0.506, 0.75, [0, 1], [2, 4], [5, 9]),
    },
    // Icefall: un círculo helado (1-2), cristales que caen (3-5) y el gran cristal que estalla en esquirlas (6-10). Celda
    // de 150 × 150. Icono: el 6.
    icefall: {
      name: 'Icefall', prof: 'meteoritos', color: '#8ad8ff', icon: 'assets/attacks/icefall/icono.png',
      desc: 'Un círculo helado se abre bajo cada uno de los enemigos de alrededor y les cae encima un gran cristal de hielo que estalla en esquirlas.',
      base: { drop: 0 },
      t: ['Hace caer 4 cristales de Icefall sobre los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 cristales de Icefall (8 en total).', '+25% de potencia.'],
      art: inPlace('icefall', 0.82, 0.495, 0.73, [0, 1], [2, 4], [5, 9]),
    },
    // Invocación de Rika: un círculo maldito (1-2), el puño que sale del suelo (3-5) y entero hasta que se hunde (6-10).
    // Celda de 199 × 199. Icono: el 6.
    invocacionderika: {
      name: 'Invocación de Rika', prof: 'meteoritos', color: '#b05aff', icon: 'assets/attacks/invocacionderika/icono.png',
      desc: 'Un círculo maldito se abre bajo cada uno de los enemigos de alrededor y de él surge el gran puño de Rika.',
      base: { drop: 0 },
      t: ['Invoca 4 puños de Rika bajo los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 puños de Rika (8 en total).', '+25% de potencia.'],
      art: inPlace('invocacionderika', 0.8, 0.474, 0.87, [0, 1], [2, 4], [5, 9]),
    },
    // Mil Fleur: un remolino de pétalos (1-2), manos que brotan del suelo (3-5) y la gran mano que aplasta (6-10). Celda de
    // 178 × 222. Icono: el 5.
    milfleur: {
      name: 'Mil Fleur', prof: 'meteoritos', color: '#ff8ac0', icon: 'assets/attacks/milfleur/icono.png',
      desc: 'Entre un remolino de pétalos, brotan del suelo manos bajo cada uno de los enemigos de alrededor y los aplastan.',
      base: { drop: 0 },
      t: ['Hace brotar 4 manos de Mil Fleur bajo los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 manos de Mil Fleur (8 en total).', '+25% de potencia.'],
      art: inPlace('milfleur', 0.8, 0.5, 0.82, [0, 1], [2, 4], [5, 9]),
    },
    // Multiplicidad de Almas: tres círculos (1-2), almas que gritan y crecen (3-6) y estallan (7-10). Celda de 150 × 188.
    // Icono: el 6.
    multiplicidaddealmas: {
      name: 'Multiplicidad de Almas', prof: 'meteoritos', color: '#8a3ae0', icon: 'assets/attacks/multiplicidaddealmas/icono.png',
      desc: 'Almas que gritan brotan de tres círculos bajo cada uno de los enemigos de alrededor y estallan.',
      base: { drop: 0 },
      t: ['Hace brotar 4 tandas de almas de la Multiplicidad de Almas bajo los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 tandas de almas de la Multiplicidad de Almas (8 en total).', '+25% de potencia.'],
      art: inPlace('multiplicidaddealmas', 0.8, 0.49, 0.78, [0, 1], [2, 5], [6, 9]),
    },
    // Puño de Roca: el suelo que se agrieta (1-2), puños de roca que caen (3-5) y el impacto entre polvo (6-10). Celda de
    // 199 × 199. Icono: el 6.
    punoderoca: {
      name: 'Puño de Roca', prof: 'meteoritos', color: '#8a7a6a', icon: 'assets/attacks/punoderoca/icono.png',
      desc: 'Puños de roca caen sobre cada uno de los enemigos de alrededor, agrietan el suelo y levantan una nube de polvo.',
      base: { drop: 0 },
      t: ['Hace caer 4 tandas de Puños de Roca sobre los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 tandas de Puños de Roca (8 en total).', '+25% de potencia.'],
      art: inPlace('punoderoca', 0.78, 0.508, 0.84, [0, 1], [2, 4], [5, 9]),
    },
    // Raíces Malditas: tres círculos malditos que se dibujan (1-3), raíces que asoman (4-5) y brotan enteras (6-10). Celda
    // de 178 × 222. Icono: el 7.
    raicesmalditas: {
      name: 'Raíces Malditas', prof: 'meteoritos', color: '#7a4a9a', icon: 'assets/attacks/raicesmalditas/icono.png',
      desc: 'Tres círculos malditos se abren bajo cada uno de los enemigos de alrededor y de ellos brotan raíces que los atraviesan.',
      base: { drop: 0 },
      t: ['Hace brotar 4 tandas de Raíces Malditas bajo los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 tandas de Raíces Malditas (8 en total).', '+25% de potencia.'],
      art: inPlace('raicesmalditas', 0.86, 0.5, 0.62, [0, 2], [3, 4], [5, 9]),
    },
    // Sables: un anillo de arena (1-2), lenguas de arena que se alzan (3-5) y el tornado de arena (6-10). Celda de
    // 168 × 236. Icono: el 6.
    sables: {
      name: 'Sables', prof: 'meteoritos', color: '#e0b050', icon: 'assets/attacks/sables/icono.png',
      desc: 'Un remolino de arena se levanta bajo cada uno de los enemigos de alrededor y se alza en un tornado de arena.',
      base: { drop: 0 },
      t: ['Levanta 4 tornados de Sables bajo los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 tornados de Sables (8 en total).', '+25% de potencia.'],
      art: inPlace('sables', 0.8, 0.5, 0.68, [0, 1], [2, 4], [5, 9]),
    },
    // Telequinesis: un círculo dorado (1-2), una roca envuelta en energía que flota y cae (3-5) y estalla en una onda
    // (6-10). Celda de 199 × 199. Icono: el 4.
    telequinesis: {
      name: 'Telequinesis', prof: 'meteoritos', color: '#ffd23a', icon: 'assets/attacks/telequinesis/icono.png',
      desc: 'Un círculo dorado aparece bajo cada uno de los enemigos de alrededor y una roca envuelta en energía cae sobre ellos y estalla.',
      base: { drop: 0 },
      t: ['Hace caer 4 rocas de Telequinesis sobre los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 rocas de Telequinesis (8 en total).', '+25% de potencia.'],
      art: inPlace('telequinesis', 0.62, 0.5, 0.84, [0, 1], [2, 4], [5, 9]),
    },
    // ---- Los siete de Proyectil recto del 05-12-2026 (al final de NAMED, para que la técnica gratis de nadie cambie) ----
    // Como los de arriba: assets/attacks/<id>/proj.png, de su original de 5 × 2 (en src/), cortados por sus huecos con
    // tools/pack-frames.ps1 -Align nose (la punta delantera en el mismo sitio, que es donde golpea; el Rasengan, una
    // esfera, -Align center). Giran hacia donde van (mirando a la derecha); los que tienen dibujos que no deben ir boca
    // abajo (corazones, la espiral), con flip. Viven unos 2,2 s, no 2,43 (salen donde su dibujo ya no toca a quien los
    // lanza, a unos 50 px de él): en vez de contar con su vida, su fase en bucle dura hasta que les quedan los segundos
    // de la última (dur negativo; ver «Qué fotograma toca», arriba).
    // Icono: icono.png, uno de sus fotogramas con tools/pack-attack-icon.ps1.
    // Agujas de Manipulación: una aguja de Nen con cabeza dorada. 1, un destello; 2-5, la aguja sale y le crece la estela
    // morada (0,25 s); 6-7, en pleno vuelo, a 8 fps; 8, revienta en un destello en la punta, y 9-10, se deshace
    // en motas (los últimos 0,25 s). En su original, el estallido asoma por delante de la punta y las motas quedan más a
    // la derecha: se cortan con -Pad 24 -Shift '8:17:0,9:11:0,10:21:0' para que la aguja no salte hacia atrás. Celda de
    // 218 × 116; 50 px del juego de celda (la aguja con su estela, unos 38 de largo). Icono: el 6.
    agujasdemanipulacion: {
      name: 'Agujas de Manipulación', prof: 'recto', color: '#a040e0', icon: 'assets/attacks/agujasdemanipulacion/icono.png',
      desc: 'Una aguja de Nen con la cabeza dorada que deja una estela morada y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 7 },
      t: [
        'Lanza una Aguja de Manipulación recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Agujas de Manipulación, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Agujas de Manipulación en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/agujasdemanipulacion/proj.png', cols: 5, rows: 2, w: 50, ax: 0.888, ay: 0.5, rot: true, phases: [[0, 4, 0.25], [5, 6, -0.25, 8], [7, 9]] } },
    },
    // Ice Block Partisan: una lanza de hielo. 1, una nube helada; 2-5, la lanza sale de la nube (0,25 s); 6-10, en vuelo,
    // dejando atrás la nube y los cristales (el resto del recorrido). -Clean 40 quita unas motas sueltas del original.
    // Celda de 166 × 127; 44 px del juego de celda (la lanza con su estela, unos 36 de largo). Icono: el 6.
    iceblockpartisan: {
      name: 'Ice Block Partisan', prof: 'recto', color: '#5aa8ff', icon: 'assets/attacks/iceblockpartisan/icono.png',
      desc: 'Una lanza de hielo que sale de una nube helada y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 8 },
      t: [
        'Lanza un Ice Block Partisan recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Ice Block Partisan, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Ice Block Partisan en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/iceblockpartisan/proj.png', cols: 5, rows: 2, w: 44, ax: 0.913, ay: 0.5, rot: true, phases: [[0, 4, 0.25], [5, 9]] } },
    },
    // Karate Gyojin: una onda de agua. 1-4, el agua que se arremolina y se hace onda (0,2 s); 5-6, la onda entera, a 8 fps;
    // 7-8, rompe en espuma, y 9-10, se deshace en salpicaduras (los últimos 0,35 s). Celda de 174 × 248; 36 px
    // del juego de celda (la onda, unos 30 de ancho y de alto: en cono, 5 más grandes parecían un muro). Icono: el 6.
    karategyojin: {
      name: 'Karate Gyojin', prof: 'recto', color: '#2a8aff', icon: 'assets/attacks/karategyojin/icono.png',
      desc: 'Una onda de agua que se arremolina en el puño y sale recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 11 },
      t: [
        'Lanza una onda de Karate Gyojin recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 ondas de Karate Gyojin, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 ondas de Karate Gyojin en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/karategyojin/proj.png', cols: 5, rows: 2, w: 36, ax: 0.925, ay: 0.5, rot: true, phases: [[0, 3, 0.2], [4, 5, -0.35, 8], [6, 9]] } },
    },
    // Memory Bomb: una esfera de energía rosa con una espiral. 1-4, la esfera se forma y se estira (0,25 s); 5-8, el
    // cometa entero, a 10 fps; 9-10, se deshace (los últimos 0,25 s). Hacia la izquierda se voltea (flip), para
    // que la espiral no vaya boca abajo. Celda de 191 × 166; 45 px del juego de celda (el cometa, unos 38 de largo).
    // Icono: el 6.
    memorybomb: {
      name: 'Memory Bomb', prof: 'recto', color: '#e040c0', icon: 'assets/attacks/memorybomb/icono.png',
      desc: 'Una esfera de energía rosa que se estira como un cometa y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 9 },
      t: [
        'Lanza una Memory Bomb recta hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Memory Bombs, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Memory Bombs en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/memorybomb/proj.png', cols: 5, rows: 2, w: 45, ax: 0.935, ay: 0.5, rot: true, flip: true, phases: [[0, 3, 0.25], [4, 7, -0.25, 10], [8, 9]] } },
    },
    // Mero Mero Mellow: una ráfaga de corazones. 1-2, un corazón que se forma en un remolino; 3-5, salen los corazones
    // (0,3 s); 6-8, la ráfaga entera, a 10 fps; 9-10, se convierte en piedra y se deshace (los últimos 0,3 s).
    // Hacia la izquierda se voltea (flip), para que los corazones no vayan boca abajo. Celda de 165 × 228; 40 px del juego
    // de celda (la ráfaga, unos 33 de ancho y de alto: en cono, 5 más grandes parecían un muro). Icono: el 7.
    meromeromellow: {
      name: 'Mero Mero Mellow', prof: 'recto', color: '#ff4aa8', icon: 'assets/attacks/meromeromellow/icono.png',
      desc: 'Una ráfaga de corazones rosas que vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea, y acaba convertida en piedra.',
      base: { size: 11 },
      t: [
        'Lanza un Mero Mero Mellow recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Mero Mero Mellow, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Mero Mero Mellow en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/meromeromellow/proj.png', cols: 5, rows: 2, w: 40, ax: 0.921, ay: 0.5, rot: true, flip: true, phases: [[0, 4, 0.3], [5, 7, -0.3, 10], [8, 9]] } },
    },
    // Rasengan: una esfera de chakra azul girando. Sus 10 fotogramas, en bucle a 12 fps durante todo el recorrido. No
    // gira hacia donde va (es una esfera). Celda de 177 × 178, alineada por el centro; 30 px del juego de celda (la
    // esfera, unos 26) y golpea con un radio de 10 px. Icono: el 6.
    rasengan: {
      name: 'Rasengan', prof: 'recto', color: '#3a9aff', icon: 'assets/attacks/rasengan/icono.png',
      desc: 'Una esfera de chakra azul que gira sin parar y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 10 },
      t: [
        'Lanza un Rasengan recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Rasengan, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Rasengan en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/rasengan/proj.png', cols: 5, rows: 2, w: 30, phases: [[0, 9, 0, 12]] } },
    },
    // Spirit of Zephyr: una media luna de viento verde. 1, un destello entre hojas; 2-4, la media luna se forma (0,25 s);
    // 5-7, entera, a 8 fps; 8-10, se deshace (los últimos 0,25 s). Celda de 199 × 268; 43 px del juego de celda
    // (la media luna con su estela, unos 38 de ancho). Icono: el 6.
    spiritofzephyr: {
      name: 'Spirit of Zephyr', prof: 'recto', color: '#3ac870', icon: 'assets/attacks/spiritofzephyr/icono.png',
      desc: 'Una media luna de viento verde que se forma entre hojas y vuela recta hacia el enemigo más cercano, deteniéndose en el primer enemigo al que golpea.',
      base: { size: 11 },
      t: [
        'Lanza un Spirit of Zephyr recto hacia el enemigo más cercano; se detiene en el primer enemigo al que golpea.',
        '+2 Spirit of Zephyr, que salen en diagonal formando un cono (3 en total).',
        '+10% de velocidad de lanzamiento.',
        '+2 Spirit of Zephyr en el cono (5 en total). Perforación +1: cada uno atraviesa a 1 enemigo antes de detenerse.',
        '+25% de potencia. Perforación +2: cada uno atraviesa a 3 enemigos antes de detenerse.',
      ],
      art: { proj: { src: 'assets/attacks/spiritofzephyr/proj.png', cols: 5, rows: 2, w: 43, ax: 0.937, ay: 0.5, rot: true, phases: [[0, 3, 0.25], [4, 6, -0.25, 8], [7, 9]] } },
    },
    // ---- Kirin, con un diseño nuevo (05-12-2026, por la noche; tipo Meteoritos, Eléctrico) ----
    // El de antes (un dragón que bajaba de una nube, del 20-11-2026) se retiró ese mismo día y está en _retirado/kirin/;
    // este vuelve con el mismo id (quien aún tenía comprado el de antes, tiene este) y al final de NAMED, como los
    // nuevos (no cambia la técnica gratis de nadie). Dibujado entero en su sitio, como los nueve de arriba (inPlace,
    // meteor.png con tools/pack-attack.ps1 -Align grid): 1, un anillo de rayos en el suelo (la marca); 2, saltan
    // chispas (aparición); 3-5, un dragón de rayos sale del anillo y se alza (0,7 s); 6-10, se lanza contra el suelo,
    // estalla y se apaga (0,6 s: el golpe, al empezar). Celda de 199 × 199; el anillo, centrado en ax 0,5 y ay 0,91 (su
    // fila más ancha), con rw 0,62 (el anillo y sus púas). Icono: el 5.
    kirin: {
      name: 'Kirin', prof: 'meteoritos', color: '#2a8aff', icon: 'assets/attacks/kirin/icono.png',
      desc: 'Un anillo de rayos se abre a los pies de cada uno de los enemigos de alrededor y de él sale un dragón de rayos que se lanza contra ellos.',
      base: { drop: 0 },
      t: ['Hace surgir 4 dragones de Kirin bajo los enemigos de alrededor.', '+10% de velocidad de lanzamiento.', '+25% de área de impacto.', '+4 dragones de Kirin (8 en total).', '+25% de potencia.'],
      art: inPlace('kirin', 0.62, 0.5, 0.91, [0, 1], [2, 4], [5, 9], 0.6),
    },
    // ---- Oni Giri, con un diseño nuevo (05-12-2026, por la noche; tipo Ataque en círculo a distancia, Viento) ----
    // El de antes (un tajo en X, Proyectil recto, Normal, del 18-11-2026) se retiró ese mismo día y está en
    // _retirado/onigiri/; este vuelve con el mismo id, al final de NAMED (no cambia la técnica gratis de nadie) y con
    // otro tipo (quien aún tenía comprado el de antes en un personaje que no es de Viento recupera lo que costó: la regla
    // de los tipos, en migrate). zone.png, de su original de 5 × 2 con tools/pack-frames.ps1 -Align ring y, a los
    // fotogramas 3 y 4 (remolinos sin elipse aún, que la herramienta dejaba bajos), -Shift '3:0:-12,4:0:-10'. Un
    // remolino de viento verde en el suelo: 1-4, las ráfagas se juntan (0,3 s); 5-8, el círculo cerrado con púas de
    // viento, en bucle a 8 fps; 9-10, se deshace en ráfagas (0,3 s). Celda de 192 × 242; el centro de la elipse en ax
    // 0,5, ay 0,61; rw 0,84. Icono: el 6.
    onigiri: {
      name: 'Oni Giri', prof: 'zona', color: '#2ad07a', icon: 'assets/attacks/onigiri/icono.png',
      desc: 'Un remolino de viento verde se abre en el suelo, lejos de ti: atrae a los enemigos cercanos hacia su centro, los atrapa entre sus cuchillas de viento y les hace daño cada segundo.',
      t: [
        'Crea el Oni Giri a distancia: atrae a los enemigos cercanos hacia su centro, los atrapa y les hace daño cada segundo mientras están dentro.',
        '+25% de radio del Oni Giri.',
        '+10% de velocidad de lanzamiento.',
        '+25% de fuerza de atracción y +20% de duración.',
        '+25% de potencia.',
      ],
      art: { zone: { src: 'assets/attacks/onigiri/zone.png', cols: 5, rows: 2, w: 100, rw: 0.84, ax: 0.5, ay: 0.61, appear: [0, 3, 0.3], loop: [4, 7, 8], vanish: [8, 9, 0.3] } },
    },
  };

  // ---------- Técnicas del jugador: se registran como jutsus (subida de nivel, huecos del HUD, resultados) ----------
  // Las genéricas (una por perfil del jugador, con el diseño del perfil) y los ataques con nombre: todas se ofrecen a
  // todos los personajes (las que tienen diseño)
  const PLAYER = Object.keys(A).filter((id) => A[id].who === 'jugador');
  const FREE = Object.keys(NAMED).filter((id) => A[NAMED[id].prof]);
  // (tipo: su tipo de la tabla de tipos, SS.ATTACK_TIPOS de js/data/tipos.js; las genéricas de cada perfil, sin tipo.
  // cat: su categoría, Física o Mágica, SS.ATTACK_CATS de js/data/categorias.js, desde el 11-12-2026; sin ella, ninguna)
  const reg = (id, d, pr) => {
    SS.JUTSU[id] = { id, name: d.name, el: pr.tag, t: d.t || pr.t, L: pr.levels, prof: pr.id, art: d.art || {}, color: d.color || pr.color, base: d.base || null, desc: d.desc || pr.desc,
      tipo: (SS.ATTACK_TIPOS && SS.ATTACK_TIPOS[id]) || null, cat: (SS.ATTACK_CATS && SS.ATTACK_CATS[id]) || null };
    if (d.icon && SS.Icons && SS.Icons.addArt) SS.Icons.addArt('j_' + id, d.icon);
  };
  for (const id of PLAYER) reg(id, A[id], A[id]);
  for (const id in NAMED) if (A[NAMED[id].prof]) reg(id, NAMED[id], A[NAMED[id].prof]);
  // El dibujo de las técnicas del jugador: lo lanzado en su nivel máximo (o.max) lleva su borde blanco (artMax, ver
  // drawArt y outlinedCell), a la resolución de la partida (artRs); el tiempo para hacer bordes nuevos, por fotograma
  for (const id of PLAYER) {
    const draw0 = A[id].draw;
    A[id].draw = function (G, ctx, o, cx, cy) {
      artMax = !!o.max; artRs = G.rs || 1;
      if (G.realTime !== olFrame) { olFrame = G.realTime; olSpent = 0; }
      try { return draw0.call(this, G, ctx, o, cx, cy); } finally { artMax = false; }
    };
  }
  SS.NAMED_ATTACKS = NAMED;

  // ---------- Solo salen en partida los ataques con diseño ----------
  // Los que aún no tienen (su `art` vacío) siguen aquí, con su mecánica y su dibujo provisional, pero no se usan en
  // partida: las técnicas no se ofrecen al subir de nivel, no se llevan de inicio ni salen en las misiones, y los
  // enemigos con una técnica sin diseño no la lanzan (solo golpean cuerpo a cuerpo). En cuanto un ataque tiene diseño
  // (al menos una parte en su `art`; el Tirador, en sus `shots`), vuelve a salir solo. ready: si tiene diseño.
  const hasArt = (art) => !!art && Object.keys(art).length > 0;
  for (const id in A) A[id].ready = hasArt(A[id].art) || (!!A[id].shots && Object.values(A[id].shots).some((s) => hasArt(s.art)));
  for (const id in SS.JUTSU) if (SS.JUTSU[id].prof) SS.JUTSU[id].ready = hasArt(SS.JUTSU[id].art);
  // si una técnica del jugador (id de SS.JUTSU) o un perfil de enemigo (id de SS.ATTACKS) puede salir en partida
  SS.jutsuReady = (id) => !!SS.JUTSU[id] && SS.JUTSU[id].ready !== false;
  SS.foeSkillReady = (id) => !!A[id] && A[id].ready;
  SS.GENERIC_JUTSU = (SS.GENERIC_JUTSU || []).filter((id) => !PLAYER.includes(id) && !FREE.includes(id)).concat(PLAYER, FREE);
  // Sonido al lanzar una técnica del jugador, el mismo sea del tipo que sea (también las de los clones del Kage Bunshin):
  // un «pop» cremoso, agradable y poco intrusivo (`cast`, js/audio.js). Solo al salir: ni sus impactos ni sus choques
  // contra edificios o cofres suenan (js/game.js). (Antes, el
  // soplido `throw` en el Proyectil recto, la Línea y el Estallido, y nada en el Círculo ni en Meteoritos, que sonaban
  // al caer. El 28-11-2026 Meteoritos tuvo un rato su propia burbuja, una octava más grave, `castLow`: se quitó.)
  const castSfx = () => SS.Audio && SS.Audio.sfx('cast');
  // Se lanzan solas, cada una con su recarga (G.P.attacks: { id, lvl, t })
  SS.Weapons = {
    stats,
    update(G, dt) {
      const P = G.P; if (P.hp <= 0 || G.over) return;
      for (const a of P.attacks) {
        const J = SS.JUTSU[a.id], pr = J && A[J.prof]; if (!pr || !pr.fire) continue;
        a.t -= dt; if (a.t > 0) continue;
        const s = stats(pr, a.lvl, G.S, J.base, G.catDe ? G.catDe(J) : J.cat);
        if (G.pasCast) G.pasCast(s, J); // (la habilidad pasiva del personaje: js/game.js)
        castMax = a.lvl >= (SS.JUTSU_MAX_LVL || 5); // (lo que lance ahora, con su borde blanco: ver tag)
        const ok = pr.fire(G, s, J) !== false;
        castMax = false;
        a.t = ok ? s.cd : 0.25;
        if (ok) castSfx();
        // (misiones y logros, 17-12-2026: las técnicas lanzadas, y las mágicas)
        if (ok && G.stats) { G.stats.casts++; if ((G.catDe ? G.catDe(J) : J.cat) === 'magica') G.stats.castsMag++; }
        if (ok && pr.gesture && G.castGesture) G.castGesture(); // gesto al lanzarla: un puñetazo al aire
      }
    },
    // La técnica a (una de G.P.attacks, a su nivel) lanzada por otro desde su sitio (from: { x, y }; los clones del Kage
    // Bunshin), con dmg × el daño y cast × la velocidad de casteo del personaje. src: a qué se apunta su daño en los
    // resultados. Devuelve cuánto esperar hasta la siguiente (su recarga; si no había a quién, 0,25 s)
    castFrom(G, a, from, dmg, cast, src) {
      const J = SS.JUTSU[a.id], pr = J && A[J.prof]; if (!pr || !pr.fire) return 1;
      const s = stats(pr, a.lvl, G.S, J.base, G.catDe ? G.catDe(J) : J.cat);
      if (G.pasCast) G.pasCast(s, J);
      s.dmg *= dmg; s.cd /= cast; s.from = from;
      castMax = a.lvl >= (SS.JUTSU_MAX_LVL || 5);
      const ok = pr.fire(G, s, src ? Object.assign({}, J, { id: src }) : J) !== false;
      castMax = false;
      if (!ok) return 0.25;
      castSfx();
      return s.cd;
    },
    // La recarga entera de la técnica a ahora (con la velocidad de casteo del personaje y su pasiva), en segundos: la que
    // espera al ponerse activa por primera vez desde la reserva del Nexo Dimensional (js/game.js → nexoIn). Las
    // técnicas pasivas, que no se lanzan, 0
    cdOf(G, a) {
      const J = SS.JUTSU[a.id], pr = J && A[J.prof]; if (!pr || !pr.fire) return 0;
      const s = stats(pr, a.lvl, G.S, J.base, G.catDe ? G.catDe(J) : J.cat); if (G.pasCast) G.pasCast(s, J);
      return s.cd;
    },
    // Al subir de nivel la técnica a (js/game.js, ya con su nivel nuevo): las que tienen algo que hacer en ese momento
    // (onLevel: las Armas orbitales sacan enseguida las armas nuevas, sin esperar a lanzarse otra vez)
    levelUp(G, a) {
      const J = SS.JUTSU[a.id], pr = J && A[J.prof]; if (!pr || !pr.onLevel) return;
      castMax = a.lvl >= (SS.JUTSU_MAX_LVL || 5);
      const s = stats(pr, a.lvl, G.S, J.base, G.catDe ? G.catDe(J) : J.cat); if (G.pasCast) G.pasCast(s, J);
      try { pr.onLevel(G, s, J); } finally { castMax = false; }
    },
  };

  // ---------- Técnica de cada personaje como enemigo ----------
  // La de su ficha (foeSkill: id de un perfil de enemigo) o, si no la tiene, por turnos: los personajes de rareza Épica
  // o más, en el orden de la Colección, se reparten los perfiles uno a uno, así hay de todos más o menos por igual (desde
  // el 02-12-2026 solo queda el Tirador: todos lanzan ese)
  SS.FOE_SKILLS = Object.keys(A).filter((id) => A[id].who === 'enemigo');
  SS.foeSkillOf = (id) => {
    const c = SS.CHARS[id]; if (c && c.foeSkill && A[c.foeSkill]) return c.foeSkill;
    const list = (SS.CHAR_ORDER || Object.keys(SS.CHARS)).filter((k) => (SS.CHARS[k].rarity || 0) >= 2 && !SS.CHARS[k].foeSkill);
    const i = list.indexOf(id);
    return SS.FOE_SKILLS[Math.max(0, i) % SS.FOE_SKILLS.length];
  };
})();
