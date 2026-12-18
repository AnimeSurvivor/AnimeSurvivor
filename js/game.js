/* Anime Survivor — motor de partida: jugador, enemigos, reloj, jefes, grietas, botín y render.
   La partida va por tiempo: se aguanta todo lo posible. Al minuto 30 llega Shenron, el jefe final (con su cinemática),
   al que no se puede derrotar: te ataca de lejos y cada vez más cerca, y solo se le puede esquivar para durar algo más y
   batir el récord de tiempo.
   El jugador se anima con su hoja (js/sprites/anim.js) y solo hace daño con sus técnicas.
   Los enemigos son, de momento, los personajes de la Colección (todos menos el que se juega, ver FOE e initFoes): salen
   cada vez más y con más vida (crece de forma exponencial con los minutos), van a por el jugador y le golpean cuerpo a
   cuerpo; los de rareza Épica o más tienen además una técnica a distancia. Las técnicas, del jugador y de los enemigos,
   tienen cada una su perfil de ataque en js/attacks.js (mecánica, niveles y diseño). De jefes, los de las grietas (uno
   al azar en cada una: SS.BOSSES y SS.riftBosses en js/data/levels.js), con su hoja de animación (drawBoss). */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX, FX = SS.FX;
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => k * k * (3 - 2 * k); // suave al empezar y al acabar
  // un color #rrggbb con opacidad a, u oscurecido (k: cuánto queda de él, de 0 a 1)
  const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const hexA = (h, a) => { const [r, g, b] = hexRgb(h); return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.max(0, a).toFixed(3) + ')'; };
  const BASE_SPD = 64, BASE_MAG = 34, CELL = 32;
  // cuántas mejoras se ofrecen al subir de nivel (4 desde el 20-11-2026; antes, 3): ver choices
  const LEVEL_CHOICES = 4;
  // lo a menudo que sale cada técnica pasiva nueva (Impulso, Robustez…; 11-12-2026) frente a una técnica de su tipo que no
  // es de sus favoritas (1,3) o que sí (2,6): ver choices. Elegido por Claude: algo menos, para que no tapen los ataques
  const TEC_PASIVA_W = 1;
  // Bolsa de ShuriKoins (14-12-2026, a petición de Sergio: «una categoría nueva de objeto para conseguir, una bolsa de
  // shurikoins que va a dar +100 […] no se recoge por el suelo sino que se consigue al subir de nivel, en una de las
  // opciones lo puedes elegir»): una carta más al subir de nivel (choices) que, si se elige, suma v ShuriKoins al botín
  // de la partida (los que se cobran al acabar, stats.ryo). w: lo a menudo que sale, frente a una técnica nueva de su tipo
  // (1,3, o 2,6 si es de sus favoritas) o a mejorar una pasiva (2,2): elegido por Claude. En partidas simuladas sale en
  // una de cada 7 u 8 subidas (en 14-19 de 113-120 en 30 minutos), y siempre cuando ya no queda ninguna mejora. Hasta
  // ese día, una «Bolsa de ShuriKoins» de +50 (la carta `ryo`) solo salía, con el ramen, cuando ya no quedaba ninguna
  const BOLSA = { v: 100, w: 1 };
  // Ramen Ichiraku como carta de siempre (17-12-2026, a petición: la «Baya Zidra» de la tabla de pasivas de otro juego,
  // «la sitrus berry en mi juego es el ramen»: sin límite, cura el 45 %): sale entre las demás cartas al subir de nivel,
  // todas las veces que se quiera, y cura v de la vida máxima. w: lo a menudo que sale, como la Bolsa (de Claude). Hasta
  // ese día solo salía, con la bolsa, cuando ya no quedaba ninguna mejora, y curaba el 40 %
  const RAMEN_CARTA = { v: 0.45, w: 1 };
  // Nexo Dimensional (11-12-2026): con SS.MAX_SLOTS técnicas adquiridas o más, lo a menudo que salen las nuevas (la
  // mitad: sin límite de adquiridas, si no, taparían las mejoras de las que ya lleva; elegido por Claude). Ver choices.
  // Desde el 17-12-2026, solo las técnicas pasivas: los ataques nuevos tienen su tope, SS.NEXO.activas (desde el
  // 18-12-2026, lo que hay en la barra de abajo, las pasivas también)
  const NEXO_NEW_W = 0.5;
  // (al cambiar la técnica suelta por una de la reserva, lo que había dejado en el campo y dura se deshace en NEXO_OFF s:
  // las partes de esos efectos, NEXO_LONG; ver nexoOff. Y lo que se espera, al ganar un Fragmento de Nexo en la grieta,
  // para elegir las técnicas que se unen al Nexo, viendo antes su animación (UI.nexoFrag): NEXO_FRAG_T s; sin fragmento,
  // la habilidad especial, a los 1,3 como siempre)
  const NEXO_OFF = 0.3, NEXO_LONG = { minion: 1, trap: 1, orb: 1, dep: 1, zone: 1 }, NEXO_FRAG_T = 2;
  // segundos que el personaje sigue mirando hacia donde lanzó una técnica a distancia (ver aim)
  const AIM_HOLD = 0.35;
  // Apuntar con el dedo (17-12-2026): a cuántos px del juego delante del personaje queda el punto al que se apunta con el
  // joystick de apuntar (touchAim; ver mouseAim). Las técnicas solo usan su dirección (el Rastreador, el enemigo más
  // cercano a ese punto)
  const TOUCH_AIM_R = 140;
  // La partida empieza con la técnica inicial que el personaje tiene elegida en su Entrenamiento (cfg.loadout, de
  // Save.startTech en js/ui.js); si no llega ninguna que salga en partida, con esta (sin golpes, no tendría cómo hacer
  // daño; ver SS.START_JUTSU en js/data/progression.js)
  const START_JUTSU = SS.START_JUTSU || 'bijudama';
  // Gesto al lanzar una técnica (castGesture): su puñetazo al aire, empezando CAST_LEAD s antes del fotograma en que
  // golpea, para que el puño se estire justo cuando sale la técnica
  const CAST_LEAD = 0.06;
  // Orbe de experiencia (lo que sueltan los enemigos y los cofres): pixel art de PixelLab, una esfera amarilla en
  // remolino con un anillo y destellos que gira y sube y baja (original, verde, en assets/pickups/src/orbe/: su animación
  // de frente, south). assets/pickups/xp.png: sus 9 fotogramas de 128x128 en una tira, pasados a amarillo
  // (tools/pack-strip.ps1 -HueMap '65,175,60,42'), con el orbe en el centro de cada celda. Gira en bucle (fps), cada uno desde un fotograma al azar, hasta que se recoge; se dibuja con
  // los píxeles nítidos (FX.pixCell). orb: el diámetro de la esfera (sin el anillo), en fracción de la celda · d: su
  // diámetro en px del juego según lo que vale (desde 100, desde 25, desde 5 y el resto). Mientras carga la imagen, el
  // pergamino de antes (iconos xp1…xp4). El orbe anterior (ilustrado) está en _retirado/orbe-xp-ilustrado/.
  // Desde el 21-11-2026, azul celeste (-HueMap '65,175,188,206'; el amarillo, en _retirado/orbe-xp-amarillo/) y con un
  // halo azul que late y un destello cada `glint` s, para que resalte.
  const XP_ORB = { img: new Image(), cell: 128, n: 9, fps: 10, orb: 0.53, d: [[100, 12], [25, 10], [5, 8], [0, 7]], glint: 2.2 };
  XP_ORB.img.src = 'assets/pickups/xp.png';
  // Orbes que se juntan (28-11-2026, para que no baje la fluidez): cada `every` s, si hay más de `max` orbes de
  // experiencia en el suelo, los que están en la misma casilla de `cell` px se juntan en uno que vale lo que sumaban
  // (se ven menos y más grandes; los que ya vuelan hacia el personaje, no). Ver clusterXp
  const XP_MERGE = { max: 150, cell: 26, every: 0.5 };
  // ShuriKoins del suelo (21-11-2026): el shuriken dorado de su icono (assets/ui/icons/shurikoin.png, 128 px) dibujado
  // directamente a su tamaño en pantalla con los píxeles nítidos (FX.pixCell, como el orbe), en vez del icono de 16 px
  // ampliado (se veía borroso); más pequeño: d px del juego (big, las bolsas de 20 o más). Con un halo dorado que late y un
  // destello en forma de estrella que aparece cada GLINT s, para que resalte.
  const COIN = { img: new Image(), cell: 128, d: 11, big: 13, glint: 1.6 };
  COIN.img.src = 'assets/ui/icons/shurikoin.png';
  // Objetos del suelo con diseño (21-11-2026): pixel art de ChatGPT pasado a sus píxeles de verdad con
  // tools/pack-pixel.ps1 (originales en assets/pickups/src/): el Ramen Ichiraku (ramen.webp, -Per 21.5), el Imán
  // (iman.webp, -Per 21.5; hasta el 21-11-2026 era el Byakugan) y el Sello explosivo gigante (sello.webp, -Per 13: más
  // fino, para que se lea el kanji). Cada uno, un dibujo quieto en una celda cuadrada de cell px, que se dibuja nítido
  // (FX.pixCell) a d px del juego, meciéndose como los demás. Mientras carga, su icono pixelado de antes.
  const ITEM_ART = { ramen: { cell: 45, d: 18, src: 'assets/pickups/ramen.png' }, magnet: { cell: 44, d: 16, src: 'assets/pickups/iman.png' }, bomb: { cell: 78, d: 19, src: 'assets/pickups/sello.png' } };
  for (const k in ITEM_ART) { ITEM_ART[k].img = new Image(); ITEM_ART[k].img.src = ITEM_ART[k].src; }
  // (El ticket de invocación y el lote de 10 tickets en el suelo se quitaron el 01-12-2026 con la Invocación: sus iconos
  // están en _retirado/invocacion/)
  // Llaves de la Tienda en el suelo (01-12-2026; caen según SS.KEY_DROPS, js/data/shop.js): su icono
  // (assets/tienda/llaves/<llave>-icono.png, 128 px), nítido a d px del juego, con un halo de su color que late, un
  // destello y, mientras no se recoge, una flecha en el borde de la pantalla si queda fuera
  const KEY_ART = {};
  for (const K of SS.KEYS || []) { const a = (KEY_ART[K.id] = { img: new Image(), cell: 128, d: 20 }); a.img.src = 'assets/tienda/llaves/' + K.id + '-icono.png'; }
  // Habilidades especiales en el suelo (12-12-2026, a petición de Sergio: «que en los cofres y los bosses que salen en el
  // mapa tengan una probabilidad del 30 % de soltar habilidades especiales»). Al romper un cofre (normal o maldito) o
  // derrotar a un jefe del mapa, con probabilidad chest / vault / mapBoss, cae una al azar de las que no lleva (ni hay ya
  // en el suelo): su icono (s_<id>), de d px del juego, con un halo de su color que late, un destello y, mientras no se
  // recoge, una flecha de su color en el borde de la pantalla. Se recoge como las llaves (desde reach × el radio del
  // imán) y se gana como la de una grieta (grantSpecial: a un hueco libre o la ventana para cambiar una por ella). Los
  // jefes de las grietas siguen dando la suya siempre (riftWon); en el Desafío semanal con la regla Sin objetos, no cae.
  // Desde el 14-12-2026 (a petición: «las habilidades especiales solo te las pueden dar los bosses, los baúles y las
  // grietas; en las grietas la probabilidad es del 100 %, pero los bosses y baúles que salen por el mapa, de un 5 % en los
  // bosses y 10 % en los baúles»): los cofres normales ya no sueltan ninguna (chest 0), los baúles (los cofres malditos,
  // vault) un 10 % y los jefes del mapa un 5 % (los de la búsqueda de las bolas de dragón también lo son). Hasta
  // entonces, un 30 % los tres
  const SPECIAL_DROP = { chest: 0, vault: 0.1, mapBoss: 0.05, d: 22, reach: 1.6 };
  // halos de lo que brilla en el suelo (ShuriKoins, orbes de experiencia): un círculo difuminado de su color, que se pinta
  // una vez (rgb: el centro, el medio y el borde) y se dibuja sumando luz
  // El borde de un aura de llama (el Manto del Kyubi y la Unión Diabólica; A: su configuración, con n, wob y flame):
  // n puntos alrededor del centro (mx, my; radios rx y ry; a: 0 arriba), que ondulan con el tiempo (t) y arriba se
  // estiran en lenguas de llama, unidos con curvas suaves
  function auraPath(ctx, A, mx, my, rx, ry, t) {
    const pts = [];
    for (let i = 0; i < A.n; i++) {
      const a = (i / A.n) * TAU, up = Math.max(0, Math.cos(a));
      const r = 1 + A.wob * (Math.sin(a * 5 + t * 7) + Math.sin(a * 3 - t * 5.3)) * 0.5 + A.flame * up * up * (0.55 + 0.45 * Math.sin(a * 9 - t * 10));
      pts.push([mx + Math.sin(a) * rx * r, my - Math.cos(a) * ry * r]);
    }
    ctx.beginPath();
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const m0 = mid(pts[A.n - 1], pts[0]); ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < A.n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % A.n]); ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    ctx.closePath();
  }
  const halos = {};
  const halo = (key, c0, c1, c2) => {
    if (halos[key]) return halos[key];
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(' + c0 + ',0.95)'); g.addColorStop(0.35, 'rgba(' + c1 + ',0.55)'); g.addColorStop(1, 'rgba(' + c2 + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (halos[key] = c);
  };
  const coinHalo = () => halo('coin', '255,236,140', '255,200,60', '255,170,0');
  // Aura roja de los ataques de los enemigos (11-12-2026, a petición de Sergio: «que los ataques de los enemigos tengan
  // una cierta aura roja», para distinguirlos de los tuyos): un halo rojo, sin sumar luz (con 'lighter', sobre la hierba
  // verde, el rojo se vuelve amarillo), debajo de cada proyectil (drawEProjAura) y una franja roja a los lados de sus
  // rayos (fx 'rayo'). a: su opacidad (late un poco: pulse, a puls Hz); tirador: el halo del proyectil del Tirador,
  // estirado a lo largo (rx, ry, px del juego) y centrado back px por detrás de su punta; orb: el de los demás (los de
  // los jefes y de Shenron), redondo, de su radio + orb px; beam: el ancho de la franja de los rayos, × el del rayo
  // (más fuerte cerca del proyectil y del rayo: un rojo flojo sobre la hierba verde se ve marrón)
  const FOE_AURA = { a: 0.8, pulse: 0.15, puls: 1.6, tirador: { rx: 19, ry: 12, back: 9 }, orb: 7, beam: 3.2, rim: 5 };
  const foeAuraImg = () => {
    if (halos.foeAura) return halos.foeAura;
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,40,40,1)'); g.addColorStop(0.6, 'rgba(240,16,28,0.9)'); g.addColorStop(0.82, 'rgba(220,0,20,0.45)'); g.addColorStop(1, 'rgba(200,0,20,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (halos.foeAura = c);
  };
  // el de una burbuja (el escudo de la Robustez, drawTecAura): transparente en el centro y de su color hacia el borde (c),
  // con el borde más claro (c2); se pinta una vez y se estira a la elipse
  const rimImg = (key, c, c2) => {
    if (halos[key + '-rim']) return halos[key + '-rim'];
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(' + c + ',0)'); g.addColorStop(0.55, 'rgba(' + c + ',0.05)'); g.addColorStop(0.84, 'rgba(' + c + ',0.2)');
    g.addColorStop(0.96, 'rgba(' + c2 + ',0.55)'); g.addColorStop(1, 'rgba(' + c2 + ',0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (halos[key + '-rim'] = cv);
  };
  // el de cada llave, de su color (el centro, más claro)
  const keyHalo = (k) => {
    const n = parseInt(((SS.KEY && SS.KEY[k]) || { color: '#ffd84a' }).color.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    return halo('key-' + k, c.map((v) => Math.round(v + (255 - v) * 0.55)).join(','), c.join(','), c.join(','));
  };
  // el de cada habilidad especial en el suelo (SPECIAL_DROP), del color de la habilidad, como el de las llaves
  const specHalo = (id) => {
    const n = parseInt(((SS.SPECIALS && SS.SPECIALS[id]) || { color: '#ffd84a' }).color.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255];
    return halo('spec-' + id, c.map((v) => Math.round(v + (255 - v) * 0.55)).join(','), c.join(','), c.join(','));
  };
  const orbHalo = () => halo('orb', '190,240,255', '90,200,255', '40,150,255');
  // destello en forma de estrella blanca en (gx, gy) (px del juego): crece y se apaga en 0,3 s (k: de 0 a 1 y vuelta)
  function glint(ctx, gx, gy, k, big) {
    const L = 1 + Math.round(k * big);
    ctx.fillStyle = 'rgba(255,255,245,' + (0.55 + 0.45 * k).toFixed(2) + ')';
    ctx.fillRect(gx - L, gy, L * 2 + 1, 1); ctx.fillRect(gx, gy - L, 1, L * 2 + 1);
  }
  // Cofre del mapa (21-11-2026): pixel art, un cofre de madera roja con la tapa abombada, bordes y esquinas de oro y una
  // cerradura dorada (original en assets/pickups/src/cofre-oro.webp, de 1536x1024; assets/pickups/cofre.png: sus
  // píxeles de verdad, 43x36 en una celda de 45x45, con tools/pack-pixel.ps1 -Per 20). Es un solo dibujo, quieto. Al
  // romperlo (openT, s desde que se rompe) se aplasta (squash s), salta estirándose lift px (hop s) y se desvanece en fade s
  // tras una nube de humo (que sale a mitad del salto), mientras sale el botín. Todos los cofres se ven iguales (siguen siendo de 3 tipos para el
  // botín; el raro, tier 2, con un contorno dorado que parpadea). k: px de la imagen por px del juego (mide ~25 px del
  // juego de ancho, algo menos de la mitad de alto que un personaje) · ax, ay: el punto de la celda que va sobre su
  // posición (el centro del suelo que pisa). El de antes (madera con flejes dorados, 18-11-2026) está en
  // _retirado/cofre-madera/; el anterior (escamas de dragón con vetas de lava, que abría la tapa), en
  // _retirado/cofre-escamas-dragon/, y los primeros (dibujados por código), en _retirado/cofres-pixel-codigo/.
  // Desde el 12-12-2026 por la tarde (Sergio: «cambia los cofres por estos y los baúles por estos, los baúles son más
  // grandes»), el suyo: un cofre de frente, de madera con la tapa, los cantos y la cerradura de oro (original en
  // assets/pickups/src/cofre-dorado.png; assets/pickups/cofre.png: 61 x 50 en una celda de 63, con tools/pack-cofres.py,
  // que escribe cell, ax y ay), de ~28 px del juego de ancho (k). El de arriba, en assets/pickups/src/anterior/.
  const CHEST = { img: new Image(), cell: 63, k: 61 / 28, ax: 31.5, ay: 59, squash: 0.07, hop: 0.13, lift: 5, fade: 0.16, smoke: [11, 1.15] };
  CHEST.img.src = 'assets/pickups/cofre.png';
  // Cofres generados con el mapa (21-11-2026; antes salían cada 16-24 s cerca del personaje): el terreno se reparte en
  // casillas de grid px y cada una tiene un cofre con probabilidad chance, en un sitio al azar a más de edge px de sus
  // bordes (sin pisar obstáculos, agua ni el vacío) y a más de clear px de donde empieza el terreno. Sitio y tipo salen de
  // la semilla del terreno: en una partida, siempre los mismos. Solo existen los que quedan a menos de near px del
  // personaje; a más de far px se quitan (vuelven a estar al regresar; los rotos, ya no). ~1 cofre por cada 510.000 px²:
  // andando sin parar, uno cada 27-40 s. (chance era 0,6 hasta que el 21-11-2026 se bajó un 25 %, a 0,45)
  const MAP_CHEST = { grid: 480, chance: 0.45, edge: 60, clear: 170, near: 560, far: 760, scan: 0.25 };
  // Charcos del terreno (js/terrain.js; 02-12-2026): el agua frena (WATER_SLOW, en js/world.js; también a los enemigos);
  // la electricidad acelera al personaje mientras la pisa (spd); la lava le quema: mientras la pisa y burn.dur s
  // después, cada burn.every s pierde burn.pct de su vida máxima (al menos burn.min), sin que le valga la armadura
  // Baldosas de curación (09-12-2026, js/terrain.js): mientras el personaje está encima, cada heal.every s recupera
  // heal.v de vida, siempre lo mismo (desde el 16-12-2026, Sergio: «los recuadros que hay en el suelo que suben la vida
  // solo subirán un +5»; antes, un 4 % de su vida máxima, al menos 2: con mucha vida, +10 o +20 cada segundo). Lo que
  // sume a las curaciones su habilidad pasiva se suma también aquí (heal)
  // Luz del personaje en los mapas oscuros (drawPlayerLight): radio en px del juego, cuánto aclara su centro (glow),
  // cuánto se oscurece lo lejano (dark) y en cuántos s aparece o se va (fade)
  const LIGHT = { r: 150, glow: 0.35, dark: 0.45, fade: 0.8 };
  // (la de la regla Noche cerrada del Desafío semanal, 10-12-2026: la misma luz, con lo lejano mucho más oscuro)
  const NIGHT = Object.assign({}, LIGHT, { r: 140, dark: 0.82 });
  const ZONES = { spd: 1.4, burn: { dur: 3, every: 0.5, pct: 0.03, min: 2 }, heal: { every: 1, v: 5 } };
  // Elementos pequeños y medianos del mapa (js/terrain.js, def.brk; 02-12-2026; los medianos, desde esa noche): las
  // técnicas los rompen de un golpe y, al romperse, con probabilidad chance sueltan un objeto (drops: sus pesos). Se
  // tienen en cuenta los que hay a menos de near px del personaje (se miran cada scan s); los del borde de la arena del
  // Coliseo (p.ring), no
  const PROP_BREAK = { chance: 0.2, drops: [['ramen', 50], ['magnet', 25], ['bomb', 25]], near: 420, scan: 0.25 };
  // Las rocas (18-12-2026, Sergio: «las rocas se podrán romper con dos golpes»): las que tienen def.golpes (js/terrain.js)
  // aguantan ese número de golpes de tus técnicas antes de romperse (breakProp); las grandes, que paran los ataques como
  // un muro, también cuentan el que se para en ellas (golpeTope). Dos golpes que llegan casi a la vez (en menos de cd s:
  // el mismo proyectil que da en su caja y en su zona de golpe) cuentan como uno. En la grieta no se rompen las grandes
  // (world.tapan): son la cobertura de los especiales del jefe
  const ROCA = { cd: 0.1 };
  // Cofre maldito (21-11-2026): un cofre de madera roja con herrajes de hierro oscuro agrietados de luz roja, remaches de
  // rubí y una cerradura con un emblema demoníaco (original en assets/pickups/src/cofre-maldito.webp, 1254x1254;
  // assets/pickups/cofre-maldito.png: 160x133 en una celda de 164, con tools/pack-pixel.ps1 -Per 7, una cuadrícula más
  // fina que la de su dibujo para que no se pierdan las grietas). Un 50 % más grande que el normal (~38 px del juego de
  // ancho; k, ax, ay como en CHEST). También sale con el mapa, en su propia cuadrícula (grid, chance, edge, clear, como
  // MAP_CHEST: ~1 por cada 1,5 millones de px², 3 veces menos que el normal) y a más de gap px de un cofre normal.
  // Las técnicas no lo abren: hay que quedarse a su lado (a menos de reach px de su borde, una elipse de rx × ry px que
  // además es sólida) hold s seguidos; al alejarse, lo ganado se pierde drain veces más deprisa. Mientras, una barra con
  // el progreso encima, un contorno rojo que se enciende y un temblor que crece. Al abrirse: lo de un cofre normal de su
  // tipo. Hasta el 01-12-2026 traía también siempre un ticket de invocación y a veces (un 20 %) un lote de 10. Se rompe
  // como el normal (squash, hop, lift, fade; smoke: altura y tamaño del humo).
  // Desde el 12-12-2026 por la tarde, el de Sergio (sus «baúles, más grandes»; ver CHEST): un baúl de madera naranja con
  // flejes, esquinas y cerradura de hierro (original en assets/pickups/src/cofre-baul.png; assets/pickups/cofre-maldito.png:
  // sus píxeles, 35 x 25 en una celda de 37, con tools/pack-cofres.py), de ~44 px del juego de ancho (k; su elipse, rx,
  // algo más ancha). El de arriba, en assets/pickups/src/anterior/.
  const VAULT = { img: new Image(), cell: 37, k: 35 / 44, ax: 18.5, ay: 34, hold: 3, reach: 12, drain: 2, rx: 19, ry: 8,
    grid: 960, chance: 0.6, edge: 110, clear: 220, gap: 90, squash: 0.09, hop: 0.16, lift: 6, fade: 0.2, smoke: [17, 1.7] };
  VAULT.img.src = 'assets/pickups/cofre-maldito.png';
  // Aura del Manto del Kyubi (habilidad especial, ver SS.SPECIALS y drawAura), en fracciones de la altura del personaje
  // (H, la de su fotograma en reposo): su centro a cy × H sobre los pies, sus radios rx × H y ry × H; n puntos en su
  // borde, que ondula wob y arriba se estira en lenguas de llama hasta flame; bubbles burbujas por dentro (cada una sube
  // en rise s, al azar entre los dos valores); glow: fuerza del halo que suma luz alrededor
  const KYUBI_AURA = { cy: 0.47, rx: 0.36, ry: 0.56, n: 36, wob: 0.05, flame: 0.26, bubbles: 12, rise: [1.1, 2], glow: 0.22 };
  // Aura del Super Saiyan (habilidad especial; ver drawAura): el dibujo de su icono, un aura de llamas doradas con rayos y
  // el centro vacío (assets/specials/super-saiyan/aura.png: sus píxeles de verdad, 144x177 en una celda de 181, con
  // tools/pack-pixel.ps1 -Per 7; el dibujo va de y top a bottom, centrado en cx). Mide h veces la altura del personaje,
  // con su base drop px bajo los pies. Parpadea al estilo Dragon Ball: fps veces por segundo cambia al azar su tamaño
  // (jit: cuánto, a lo ancho y a lo alto), si va reflejada y su opacidad (alpha: entre los dos valores); además, un
  // brillo que suma luz (glow) y, delante del personaje, una copia muy suave (front), destellos que suben (streaks) y a
  // veces un rayo (bolt: probabilidad en cada cambio)
  const SSJ_AURA = { img: new Image(), cell: 181, cx: 89.5, top: 2, bottom: 178, h: 1.42, drop: 3, fps: 12, jit: [0.04, 0.07], alpha: [0.5, 0.72], glow: 0.16, front: 0.2, streaks: 9, bolt: 0.2 };
  SSJ_AURA.img.src = 'assets/specials/super-saiyan/aura.png';
  // Nero, el compañero de la habilidad especial Ayuda de Nero (ver updateNero y drawNero): su vuelo, 8 fotogramas de
  // 160x160 en una tira (assets/specials/nero/vuelo.png: el original de 4 × 2 celdas de 443 px, en src/, reducido),
  // fps por segundo; cada celda se dibuja a size px del juego (el pájaro mide unos 26) y vuela a alt px sobre su sombra
  // (dive: mientras se lanza), subiendo y bajando bob px. Acompaña al personaje a su espalda (follow: px detrás y hacia
  // delante); cada every s busca el enemigo (o cofre) más cercano a menos de range px del personaje y se lanza contra
  // él a speed px/s, pasando de largo over px; daña a los que atraviesa (a menos de r px de su sombra) con dmg × la
  // potencia del personaje, a cada uno como mucho cada hitCd s, y vuelve.
  const NERO = { img: new Image(), cell: 160, n: 8, fps: 14, size: 33, alt: 30, dive: 14, bob: 2, follow: [18, 3], every: 0.35, range: 150, speed: 240, over: 26, r: 12, dmg: 14, hitCd: 0.5 };
  NERO.img.src = 'assets/specials/nero/vuelo.png';
  // Clones de la habilidad especial Kage Bunshin (SS.SPECIALS.kageBunshin.clones; ver updateClones): copias del
  // personaje a su espalda, una a cada lado (dx px a los lados y dy px más atrás, arriba en la pantalla), que le siguen
  // con suavidad (follow) y hacen lo mismo que él (su misma animación y hacia el mismo lado). Se ven algo translúcidas
  // (alpha) y con un borde de chakra azul (outline, como el de los enemigos: debajo, se transparenta y las tiñe de azul)
  const KAGE = { dx: 20, dy: -7, follow: 10, alpha: 0.62, outline: { c: '#5aa0ff', w: 1, a: 0.9 } };
  // Cúpula de la Arena Protectora de Gaara (habilidad especial, SS.SPECIALS.arenaGaara.block; ver blockHit y drawSand):
  // al bloquear un golpe, la arena sube alrededor del personaje, lo cubre y se deshace (assets/specials/arena-gaara/
  // barrera.png: 10 fotogramas de 200 × 200 en una tira, hecha con tools/pack-especial.py desde el original de Sergio, en
  // src/). En la celda, el suelo está en la fila base y lo más alto de la cúpula cerrada en la top, centrada en cx; mide
  // h veces la altura del personaje y baja drop px bajo sus pies. Cada fotograma dura lo suyo (dur, s): sube deprisa, se
  // queda cerrada un momento y se deshace; mientras, el personaje es invulnerable. Detrás de él, entera; delante, con
  // front de opacidad (se le intuye dentro de la arena)
  const SAND = { img: new Image(), cell: 200, n: 10, base: 198, top: 49, cx: 100, h: 1.35, drop: 3, dur: [0.04, 0.04, 0.04, 0.04, 0.05, 0.09, 0.09, 0.09, 0.07, 0.07], front: 0.8 };
  SAND.img.src = 'assets/specials/arena-gaara/barrera.png';
  SAND.T = SAND.dur.reduce((a, b) => a + b, 0);
  // Los ojos de las habilidades especiales que los llevan (SS.SPECIALS[id].eyes; ver drawEyes), encima de la cabeza del
  // personaje para que se vea que la tiene (10-12-2026, a petición): sabio, los dos ojos del Modo Sabio en una imagen;
  // mangekyo, un ojo del Mangekyō Sharingan dibujado dos veces, uno al lado del otro (gap px entre ellos). w: ancho de
  // cada imagen en px del juego (assets/specials/<carpeta>/, hechas con tools/pack-especial.py recorte). Flotan
  // EYES_POS.gap px sobre la cabeza (su borde de abajo), subiendo y bajando bob px. Con las dos (Segundo y Tercer
  // objeto), una fila encima de la otra, en el orden de sus huecos (la primera, la más cerca de la cabeza), con sep px de
  // aire entre el borde de arriba de una y el de abajo de la siguiente (17-12-2026, Sergio: «que salga una la otra arriba
  // para que no se superpongan»; hasta entonces, el centro de la primera iba a 2 px sobre la cabeza y el de la otra, a la
  // altura de la primera + 2 px: se tocaban, en el móvil se montaban, y los del Mangekyō rozaban el pelo al andar). Lo que
  // sale encima de la cabeza después, como la Semilla del Ermitaño, sube desde encima de la última (ver eyesStack)
  const EYES = {
    sabio: { src: 'assets/specials/modo-sabio/ojos.png', w: 22, n: 1 },
    mangekyo: { src: 'assets/specials/mangekyo/ojo.png', w: 8, n: 2, gap: 3 },
  };
  for (const k in EYES) { EYES[k].img = new Image(); EYES[k].img.src = EYES[k].src; }
  const EYES_POS = { gap: 1, bob: 0.8, sep: 3 };
  // Llamas negras de Amaterasu (Mangekyō Sharingan; ver amaterasuOn y drawAmaterasu): tres lenguas negras con el borde
  // rojo oscuro (edge) a los pies del enemigo, como las de las quemaduras pero negras, y su silueta oscurecida
  // parpadeando (tint: color y opacidad, como FOE_BURN)
  const AMAT = { fill: '#0c0408', edge: '#7a0a1e', core: '#3a0a2a', tint: { c: '#14000c', a: 0.45 } };
  // La Semilla del Ermitaño al comérsela (seedTick, drawSeed): su icono, de size px del juego, sube rise px sobre la
  // cabeza en life s, creciendo al aparecer y desvaneciéndose al final
  const SEED_FX = { img: new Image(), size: 13, rise: 10, life: 0.9 };
  SEED_FX.img.src = 'assets/specials/semilla/icono.png';
  // La marca del Scouter Saiyan en el punto débil de los élites y los jefes (drawScouter): una mira verde, como la del
  // cristal del scouter (un círculo de r px del juego con cuatro marcas, que gira despacio y late), en el centro de su
  // cuerpo; en los jefes, big veces más grande
  const SCOUTER = { r: 3.2, big: 2.2, c: '#7dff3a', dark: 'rgba(8,30,4,0.85)', spin: 1.2 };
  // El aura del Godspeed de Killua (drawGodspeed; fracciones de la altura del personaje): n rayos pequeños azules y
  // blancos que saltan alrededor de su cuerpo (una elipse de rx × ry, con su centro a cy sobre los pies), fps veces por
  // segundo cambian de sitio; detrás, un halo azul que suma luz (glow). Las descargas en los enemigos (shockHit): un
  // rayo que cae sobre ellos (zap) en life s
  const GODSPEED = { n: 3, cy: 0.45, rx: 0.3, ry: 0.5, fps: 14, glow: 0.38, zap: { len: 26, life: 0.18 } };
  // El aura de la Unión Diabólica (drawDiabolica; fracciones de la altura del personaje, como el Manto del Kyubi): una
  // llama oscura alrededor de él (su centro a cy sobre los pies, radios rx y ry; n puntos en su borde, que ondula wob y
  // arriba se estira en lenguas de llama hasta flame) con el borde rojo; detrás, un halo rojo que suma luz (glow);
  // delante, wisps jirones negros que suben y se deshacen (cada uno en rise s, al azar entre los dos valores) y sparks
  // chispas rojas que suben por dentro
  // El aura del Gear 5 (drawGear5; como la de la Unión Diabólica, en fracciones de la altura del personaje): una llama
  // blanca y suave alrededor de él con el borde blanco; detrás, un halo blanco que suma luz (glow); delante, puffs
  // nubecillas blancas que suben por su borde, crecen y se deshacen (cada una en rise s). Los enemigos que rebotan
  // (gear5Bounce): saltan hop px dos veces (el segundo bote, más bajo) en hopT s mientras salen empujados
  const GEAR5 = { cy: 0.47, rx: 0.36, ry: 0.56, n: 36, wob: 0.08, flame: 0.3, glow: 0.4, puffs: 10, rise: [0.9, 1.6], hop: 11, hopT: 0.45 };
  // Sangrado de Enma (fx 'sangre'; ver bleedOn y bleedTick): gotas que caen de su cuerpo (base, más una por cada
  // stack de sangrado), cada una en fall s; y el enemigo parpadea en rojo (tint, como FOE_BURN)
  const BLEED = { base: 2, fall: 0.55, tint: { c: '#e0101e', a: 0.38 } };
  const DIABOLICA = { cy: 0.47, rx: 0.34, ry: 0.55, n: 36, wob: 0.07, flame: 0.36, glow: 0.32, wisps: 10, sparks: 7, rise: [0.7, 1.3] };
  // ---------- Pixel Glass en las auras de las habilidades especiales (13-12-2026, Sergio: «Dibuja el aura de la
  // habilidad Manto del Kyubi, Super Sayian, Gear 5, Unión Diabólica también con el estilo Pixel Glass») ----------
  // Todas de píxeles del tamaño de los del dibujo del personaje (pgU). Las de llama (Manto del Kyubi, Gear 5, Unión
  // Diabólica; pgFlame) siguen su silueta (no un óvalo: ver pgFlame) y cada celda se pinta como el cristal de la
  // interfaz: el relleno a escalones tramados (Bayer) en vez de un degradado, un contorno de un píxel por fuera, un canto
  // de luz (fuerte arriba a la izquierda, con un reflejo abajo a la derecha) y un canto suave por dentro. El halo que suma
  // luz, tramado. Lo que sube (burbujas, nubecillas, jirones, chispas), de píxeles enteros. El del Super Saiyan (un
  // dibujo): su versión de cristal, de esos mismos píxeles (pgSsjCell), y sus destellos y rayos, de píxeles.
  // q: el paso de opacidad del relleno; L: de dónde viene la luz; fps: los pasos por segundo con que bailan las lenguas.
  // De cada una: sil, su forma ([lo que se separa de él y lo altas que son sus lenguas y cada cuánto va una, en veces su
  // altura; lo deprisa que bailan]); fill, el degradado de antes (de dentro afuera: [posición, r, g, b, opacidad]); rim, el
  // canto (y lit, su color donde le da la luz); lens, el canto de dentro; out, el contorno; veil, el velo de delante;
  // halo, los tres colores del halo de antes
  const PGA = {
    q: 0.07, L: [-0.62, -0.785], fps: 12,
    kyubi: { sil: [0.06, 0.2, 0.13, 7], fill: [[0, 235, 30, 24, 0.12], [0.65, 220, 18, 18, 0.26], [1, 170, 0, 12, 0.45]], rim: [255, 110, 96, 0.72], lit: [255, 222, 214], lens: [255, 150, 136, 0.26], out: [96, 0, 10, 0.55], veil: [230, 20, 20, 0.1], halo: ['255,50,40', '230,16,16', '150,0,0'] },
    gear5: { sil: [0.07, 0.16, 0.16, 5], fill: [[0, 255, 255, 255, 0.12], [0.7, 250, 248, 255, 0.3], [1, 240, 236, 255, 0.55]], rim: [255, 255, 255, 0.8], lit: [255, 255, 255], lens: [226, 218, 255, 0.4], out: [190, 178, 240, 0.5], veil: [255, 255, 255, 0.08], halo: ['255,255,255', '236,232,255', '170,160,230'] },
    diabolica: { sil: [0.05, 0.3, 0.11, 9], fill: [[0, 24, 2, 12, 0.4], [0.6, 14, 0, 8, 0.65], [0.92, 8, 0, 4, 0.88], [1, 70, 0, 14, 0.9]], rim: [255, 48, 52, 0.9], lit: [255, 170, 160], lens: [190, 0, 24, 0.5], out: [150, 0, 22, 0.65], veil: [14, 0, 8, 0.12], halo: ['255,70,60', '200,10,24', '110,0,12'] },
  };
  const PGB = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  const pgBay = (x, y) => PGB[((y & 7) << 3) | (x & 7)];
  // una celda encima de lo que haya (como source-over), en una ImageData de w celdas de ancho
  function pgCell(d, w, h, x, y, r, g, b, a) {
    if (a <= 0.01 || x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4, A = a < 1 ? a : 1;
    if (d[i + 3] === 0) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = A * 255; return; } // (sobre nada: tal cual)
    const B = d[i + 3] / 255, o = A + B * (1 - A);
    d[i] = (r * A + d[i] * B * (1 - A)) / o; d[i + 1] = (g * A + d[i + 1] * B * (1 - A)) / o; d[i + 2] = (b * A + d[i + 2] * B * (1 - A)) / o; d[i + 3] = o * 255;
  }
  // un círculo de píxeles (cx, cy, r en celdas): fill dentro, edge en su borde y un brillo arriba a la izquierda; cada
  // celda, con put(x, y, r, g, b, opacidad)
  function pgDot(put, cx, cy, r, fill, edge, hi, a) {
    const R = Math.max(0.6, r), x0 = Math.floor(cx - R - 1), y0 = Math.floor(cy - R - 1);
    for (let y = y0; y <= Math.ceil(cy + R + 1); y++) for (let x = x0; x <= Math.ceil(cx + R + 1); x++) {
      const dd = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (dd > R) continue;
      const c = dd > R - 1 && edge ? edge : fill; if (c) put(x, y, c[0], c[1], c[2], c[3] * a);
    }
    if (hi && R >= 1.4) put(Math.floor(cx - R * 0.45), Math.floor(cy - R * 0.5), hi[0], hi[1], hi[2], hi[3] * a);
  }
  let pgIds = 0; // (un número para cada fotograma, para saber cuándo cambia)
  const pgCv = {}; // lienzos de trabajo (la máscara y la salida, de cada capa), con su ImageData vacía (pgImg)
  function pgCanvas(k, w, h, read) {
    let o = pgCv[k];
    if (!o) { const c = document.createElement('canvas'); o = pgCv[k] = { c, x: c.getContext('2d', read ? { willReadFrequently: true } : undefined) }; }
    if (o.c.width !== w || o.c.height !== h) { o.c.width = w; o.c.height = h; o.im = null; }
    return o;
  }
  function pgImg(o) { if (!o.im) o.im = o.x.createImageData(o.c.width, o.c.height); else o.im.data.fill(0); return o.im; }
  // lo que ocupa de verdad un fotograma de un personaje (sin el margen vacío de su celda): [x0, y0, x1, y1] en px de su
  // hoja, y su máscara (f._pgm: 1 donde hay dibujo); se mira una vez por fotograma
  function pgBox(set, f) {
    if (f._pgbb) return f._pgbb;
    const c = document.createElement('canvas'); c.width = f.w; c.height = f.h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(set.k, 0, 0, set.k, 0, 0);
    SS.Anim.draw(x, set, f, f.ax / set.k, f.ay / set.k, 1, { rs: set.k });
    const d = x.getImageData(0, 0, f.w, f.h).data; let x0 = f.w, y0 = f.h, x1 = 0, y1 = 0;
    for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) if (d[(j * f.w + i) * 4 + 3] > 100) { if (i < x0) x0 = i; if (i >= x1) x1 = i + 1; if (j < y0) y0 = j; if (j >= y1) y1 = j + 1; }
    if (x1 <= x0) { x0 = y0 = 0; x1 = f.w; y1 = f.h; }
    const m = (f._pgm = new Uint8Array((x1 - x0) * (y1 - y0)));
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) m[(j - y0) * (x1 - x0) + i - x0] = d[(j * f.w + i) * 4 + 3] > 100 ? 1 : 0;
    return (f._pgbb = [x0, y0, x1, y1]);
  }
  // memorias de trabajo (de n elementos al menos, del tipo T), que se reutilizan de un fotograma a otro
  const pgBufs = {};
  function pgBuf(k, n, T) { let b = pgBufs[k]; if (!b || b.length < n) b = pgBufs[k] = new T(n); return b; }
  // lo lejos (en celdas, aproximado: chaflán 3-4) que queda cada celda de la más cercana con m distinto de 0, en o
  function pgDist(m, w, h, o) {
    const n = w * h;
    for (let i = 0; i < n; i++) o[i] = m[i] ? 0 : 1e6;
    for (let y = 0; y < h; y++) for (let x = 0, i = y * w; x < w; x++, i++) {
      let v = o[i]; if (v === 0) continue;
      if (x > 0 && o[i - 1] + 3 < v) v = o[i - 1] + 3;
      if (y > 0) { if (o[i - w] + 3 < v) v = o[i - w] + 3; if (x > 0 && o[i - w - 1] + 4 < v) v = o[i - w - 1] + 4; if (x < w - 1 && o[i - w + 1] + 4 < v) v = o[i - w + 1] + 4; }
      o[i] = v;
    }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1, i = y * w + x; x >= 0; x--, i--) {
      let v = o[i]; if (v === 0) continue;
      if (x < w - 1 && o[i + 1] + 3 < v) v = o[i + 1] + 3;
      if (y < h - 1) { if (o[i + w] + 3 < v) v = o[i + w] + 3; if (x < w - 1 && o[i + w + 1] + 4 < v) v = o[i + w + 1] + 4; if (x > 0 && o[i + w - 1] + 4 < v) v = o[i + w - 1] + 4; }
      o[i] = v;
    }
    for (let i = 0; i < n; i++) o[i] /= 3;
  }
  // el dibujo del Super Saiyan, de cristal y de píxeles del tamaño de los de los personajes: reducido a n × n píxeles
  // (n: lo que mide en celdas) y, a esa resolución, lo de dentro (alfa > 96) algo más transparente y tramado (dos
  // opacidades en damero de Bayer) y algo más saturado; en su canto (el píxel con un vecino vacío), luz: más blanco donde le da (arriba
  // a la izquierda) y opaco; en el píxel de dentro del canto, un reflejo suave abajo a la derecha. Se guarda por n
  const pgSsj = {};
  function pgSsjCell(A, n) {
    if (pgSsj[n]) return pgSsj[n];
    const sm = FX.pixCell(A, 0, n / A.cell), c = document.createElement('canvas'); c.width = c.height = n;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(sm, 0, 0, n, n);
    const id = x.getImageData(0, 0, n, n), d = id.data, al = new Uint8Array(n * n);
    for (let i = 0; i < al.length; i++) al[i] = d[i * 4 + 3] > 96 ? 1 : 0;
    const ins = (i, j) => i >= 0 && j >= 0 && i < n && j < n && al[j * n + i] === 1, [LX, LY] = PGA.L;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const o = (j * n + i) * 4;
      if (!al[j * n + i]) { d[o + 3] = 0; continue; }
      const e1 = !ins(i - 1, j) || !ins(i + 1, j) || !ins(i, j - 1) || !ins(i, j + 1);
      const e2 = !e1 && (!ins(i - 2, j) || !ins(i + 2, j) || !ins(i, j - 2) || !ins(i, j + 2));
      let dl = 0;
      if (e1 || e2) { let nx = 0, ny = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (!ins(i + a, j + b)) { nx += a; ny += b; } const l = Math.hypot(nx, ny) || 1; dl = (nx / l) * LX + (ny / l) * LY; }
      const wt = e1 ? 0.08 + 0.72 * Math.pow(Math.max(0, dl), 1.5) : e2 ? 0.25 * Math.max(0, -dl) : 0;
      const l = 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2]; // (un poco más saturado: que no se lave al reducirlo)
      for (let k = 0; k < 3; k++) { const v = clamp(l + (d[o + k] - l) * 1.25, 0, 255); d[o + k] = v + (255 - v) * wt; }
      d[o + 3] = e1 ? 255 : e2 ? 240 : pgBay(i, j) < 0.5 ? 180 : 222;
    }
    x.putImageData(id, 0, 0);
    return (pgSsj[n] = c);
  }
  // Auras de las técnicas pasivas (11-12-2026, a petición: «las habilidades pasivas tienen que tener un efecto alrededor
  // del personaje… cuanto más acumulable haya, más efecto»; drawTecAura). Una por cada técnica pasiva activa en el Nexo
  // (las de la reserva no hacen nada, ver recalc), de su color, y más fuerte cuantas más cargas le quedan (de x1 a x8, en
  // 5 pasos: L, de 1 a 5; k = L / 5): más elementos, más opacos y más deprisa; así se ve también cuánto le dura. Solo se
  // ve: lo que da es siempre lo mismo. Las medidas, en fracciones de la altura del personaje (H):
  //   impulso: 1 + L ráfagas de viento verdes (arcos de span rad) que giran alrededor de sus piernas, de y0 a y1 sobre los
  //     pies, con radio r (aplastado flat) y spin + spinL × L rad/s; al moverse, 1 + L estelas detrás de él (trail px, más
  //     largas con el nivel)
  //   robustez: un escudo azul alrededor de él (elipse rx × ry con su centro a cy, algo más grande con el nivel), con un
  //     borde que brilla más con el nivel (desde el 4, doble), 2 × L hexágonos que se encienden y apagan en su superficie
  //     (hex px) y un reflejo que lo recorre de arriba abajo cada sweep s; al recibir un golpe destella (flash s)
  //   concentracion: L orbes morados que giran a la altura del pecho (cy; radios rx × ry; spin rad/s) y, a sus pies, un
  //     círculo mágico que gira despacio (radio r + rL × L, aplastado flat), más claro con el nivel
  //   frenesi: un brillo rojo detrás de él que late como un corazón (dos latidos cada beat − beatL × L s), en cada latido
  //     una onda roja a sus pies, y 3 + 2 × L rayas de energía roja que suben a su alrededor (cada una en rise s, al azar
  //     entre los dos valores)
  const TEC_AURA = {
    impulso: { y0: 0.05, y1: 0.5, r: 0.36, flat: 0.32, span: 1.7, spin: 5, spinL: 0.7, trail: [7, 3] },
    robustez: { cy: 0.47, rx: 0.44, ry: 0.62, hex: 3.2, sweep: 2.6, flash: 0.35 },
    concentracion: { cy: 0.56, rx: 0.5, ry: 0.13, spin: 2.1, r: 0.38, rL: 0.03, flat: 0.34 },
    frenesi: { beat: 1.15, beatL: 0.08, rise: [0.45, 0.8] },
  };
  // Las flechitas de mejora de las técnicas pasivas al ganar una carga (tecUp, drawTecUps): n flechas de su color (una
  // detrás de otra, cada gap s, separadas dx px), que suben desde y0 hasta y1 (fracciones de la altura del personaje) en
  // life s y se apagan; de s px de ancho. Las de otra técnica pasiva que gane una carga a la vez, next s después
  const TEC_UP = { n: 3, gap: 0.09, dx: 10, y0: 0.25, y1: 1.3, life: 0.9, s: 5.5, next: 0.35 };
  // Potclean (APR) (SS.SPECIALS.potclean; ver potTick y drawPotclean): la tira de sus 8 fotogramas (apr.png, de la hoja
  // que mandó Sergio, con tools/pack-especial.py tira: celdas de 160 px; base, la fila del suelo; top, lo más alto del
  // dibujo). 0 y 7: quieto (se alternan, idle veces por segundo); 1: contento, happy s cada vez que un golpe sube la
  // deuda; 2: cargando, desde la mitad de la deuda; 3: a punto, desde load; 4-6: la explosión (boom s entre los tres).
  // h: su alto en px del juego; flota a un lado de la cabeza del enemigo marcado (side px más allá de su cuerpo) y va de
  // uno a otro volando (fly: lo que se acerca por segundo); con la deuda llena, explota en cuanto llega a menos de reach
  // px de su sitio junto al marcado. bar: la barrita de la deuda, debajo. stars: las estrellas que giran sobre la cabeza
  // del aturdido (n de r px, spin vueltas por segundo)
  const POT = { img: new Image(), cell: 160, n: 8, base: 159, top: 18, h: 19, side: 8, fly: 8, reach: 24, idle: 2.2, happy: 0.14, load: 0.8, boom: 0.6, bob: 1.2, bar: { w: 13, h: 1.6 }, stars: { n: 3, r: 5, spin: 1.2 } };
  POT.img.src = 'assets/specials/potclean/apr.png';
  // Las Cadenas de Kurapika al atrapar a un enemigo (fx 'cadenas', ver chainTick y drawChains): la tira de sus 10
  // fotogramas (cadenas.png, de la hoja de Sergio con tools/pack-especial.py tira: celdas de 160 px; base, la fila del
  // suelo; top, lo más alto del dibujo): llegan y se cruzan (0-4) y le envuelven (5-9), fps por segundo; después se
  // quedan en el último hasta que lo sueltan, y se desvanecen en fade s. h: su alto, en veces el del enemigo
  const CHAINS = { img: new Image(), cell: 160, n: 10, base: 159, top: 47, h: 1, fps: 24, fade: 0.15, drop: 2 };
  CHAINS.img.src = 'assets/specials/cadenas/cadenas.png';
  // Rika al manifestarse (fx 'rika', ver rikaTick, rikaStep y drawRika): la tira de su carrera, 10 fotogramas mirando a
  // la derecha (carrera.png, de la hoja de Sergio con tools/pack-especial.py tira: celdas de 160 px; base, la fila del
  // suelo; top, lo más alto del dibujo), fps por segundo. h: su alto en px del juego. Aparece a from px del grupo (del
  // lado del jugador) en appear s, se lanza contra él en run s, golpea al llegar, sigue after s y se desvanece en fade s;
  // detrás, un halo morado (glow). Se dibuja por delante de los que tenga cerca (zy: 16 px más abajo de lo que está)
  const RIKA = { img: new Image(), cell: 160, n: 10, base: 159, top: 50, h: 54, fps: 20, appear: 0.15, run: 0.3, after: 0.12, fade: 0.25, from: 52, glow: 0.45 };
  RIKA.img.src = 'assets/specials/rika/carrera.png';
  // Sylph (Bell) (this.sylph; ver sylphTick y drawSylph): la tira de su vuelo, 8 fotogramas mirando a la derecha
  // (vuelo.png, de la hoja de Sergio con tools/pack-especial.py tira: celdas de 160 px; base, la fila del suelo; top, lo
  // más alto del dibujo), fps por segundo. h: su alto en px del juego. Vuela junto al jugador, por detrás de él (side px)
  // y a up veces su altura, meciéndose (bob px), y le sigue acercándose follow veces lo que le falta por segundo. Sus
  // cuchillas de viento usan el dibujo del proyectil de las Cuchillas de Viento (art, en js/attacks.js)
  const SYLPH = { img: new Image(), cell: 160, n: 8, base: 159, top: 22, h: 22, fps: 14, side: 18, up: 0.88, bob: 2, follow: 6 };
  SYLPH.img.src = 'assets/specials/sylph/vuelo.png';
  // Rouge, el Gato del Destino (fx 'rouge'; ver rougeHit y drawRouge): la tira de su carrera, 8 fotogramas mirando a la
  // derecha (carrera.png, de la hoja de Sergio con tools/pack-especial.py tira: celdas de 160 px; base, la fila del
  // suelo; top, lo más alto del dibujo, la punta de la cola), fps por segundo. h: su alto en px del juego. Al anular un
  // golpe, cruza por delante del jugador (dy px más abajo) hacia quien se lo iba a dar: de from px detrás a to px delante
  // en lo que dura (appear + run + fade s), apareciendo y desvaneciéndose; detrás, un halo rojo (glow)
  const ROUGE = { img: new Image(), cell: 160, n: 8, base: 159, top: 55, h: 30, fps: 16, from: 44, to: 52, dy: 6, appear: 0.12, run: 0.5, fade: 0.22, glow: 0.5 };
  ROUGE.img.src = 'assets/specials/rouge/carrera.png';
  // Zeus (this.zeus; ver zeusTick y drawZeus): la tira de su vuelo, 8 fotogramas mirando a la derecha (vuelo.png, de la
  // hoja de Sergio con tools/pack-especial.py tira --sin-amarillo: celdas de 160 px; base, la fila donde se apoya la nube;
  // top, lo más alto del dibujo). h: su alto en px del juego. Flota detrás del jugador (side px) y a up veces su altura,
  // meciéndose (bob px), y le sigue acercándose follow veces lo que le falta por segundo. En reposo pasa por los
  // fotogramas idle (fps por segundo); al lanzar el rayo, por los de fire, con las chispas (fireFps por segundo). El
  // rayo que rebota (fx 'zeus'): life s, que se apaga, con sus tramos quebrados (cambian de forma jag veces por segundo)
  const ZEUS = { img: new Image(), cell: 160, n: 8, base: 149, top: 66, h: 26, fps: 7, side: 24, up: 1.08, bob: 2, follow: 5, idle: [0, 1, 5, 6, 7, 6, 5, 1], fire: [2, 3, 4, 3], fireFps: 11, bolt: { life: 0.32, jag: 30 } };
  ZEUS.img.src = 'assets/specials/zeus/vuelo.png';
  // estela del dash (los fantasmas del personaje): uno cada every s mientras dura, cada uno visible life s
  const DASH_GHOST = { every: 0.025, life: 0.22, max: 8 };
  // Campo de visión de la cámara: CAM_FAR veces más campo a lo ancho y a lo alto que el de la escala entera de la ventana
  // (ver resize y camZoom): desde el 02-12-2026, 1,2 (un 10 % más cerca que antes: 1,32 / 1,1; y antes de eso, desde el
  // 21-11-2026, primero 1,1 y luego un 20 % más sobre eso). La Ayuda de Nero lo multiplica además por su zoom (así, al
  // acercar esta, la de Nero se acerca lo mismo).
  const CAM_FAR = 1.2;
  // Fuerza del temblor de cámara: cam.shake (px del juego) se aplica al 10 %, en píxeles reales de la pantalla. Con
  // «Menos sacudidas y destellos» (Ajustes → Gráficos: lowFx), sin temblor ni fogonazos blancos de pantalla completa
  const SHAKE = 0.1;
  // Calidad gráfica (Ajustes → Gráficos, desde el 30-11-2026): cuánto se dibuja.
  //  - dpr: cuántos píxeles de la pantalla por píxel CSS se aprovechan como mucho (en pantallas de alta densidad, más
  //    nitidez pero muchos más píxeles que pintar);
  //  - px: píxeles del lienzo como mucho (por encima, baja la resolución interna: ver resize);
  //  - fx: la viñeta oscura de los bordes. (Hasta el 02-12-2026, también la niebla y los relámpagos del clima.)
  // Auto: la del dispositivo (qualityAuto: núcleos, memoria y si es táctil) y, en la partida, si va a menos de 40 FPS
  // durante 4 s, baja un escalón (ver frame).
  SS.QUALITY = { high: { dpr: 3, px: 5e6, fx: true }, medium: { dpr: 2, px: 2.5e6, fx: true }, low: { dpr: 1, px: 1.2e6, fx: false } };
  SS.qualityAuto = () => {
    const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8, touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (cores <= 4 || mem <= 4) return 'low';
    if (touch || cores <= 6) return 'medium';
    return 'high';
  };
  const QORDER = ['high', 'medium', 'low'];
  // Lo que se ve de la partida en una ventana de W × H px con la calidad Q y la cámara alejada zo veces (ver resize):
  //  - scale: px de pantalla por px del juego (entera; hasta el 21-11-2026 los ajustes tenían un zoom de cámara, Lejos /
  //    Normal / Cerca, que restaba o sumaba 1 aquí: se quitó, la distancia es siempre la normal; solo la aleja la
  //    habilidad especial Ayuda de Nero, ver camZoom);
  //  - rs, es: resolución interna. El lienzo tiene los píxeles reales de la pantalla (rs por cada píxel del juego) y ocupa
  //    exactamente esos píxeles: su tamaño en CSS es rs / dpr por píxel del juego (es). Así el navegador no lo reescala
  //    (con una escala no entera, como en pantallas al 125 % o 150 %, lo que se movía temblaba y se veía borroso). El
  //    pixel art se amplía sin suavizado; así también caben ilustraciones en alta resolución. dpr: hasta 3; en calidad
  //    media, 2; en baja, 1. Con la cámara alejada (CAM_FAR, × 1,2 siempre, y además la Ayuda de Nero, × 1,5; × 1,75 hasta el 11-12-2026) se ve zo
  //    veces más campo a lo ancho y a lo alto, y rs baja en la misma proporción (ya no es entera: el pixel art se dibuja
  //    como ilustración; eso lo termina resize);
  //  - vw, vh: lo que se ve, en px del juego
  function viewFor(W, H, Q, zo) {
    const scale = clamp(Math.round(Math.min(H, W * 0.9) / 280), 2, 7), dpr = Math.min(Q.dpr, window.devicePixelRatio || 1);
    const rs = Math.max(1, Math.round(scale * dpr)), es = rs / dpr / zo;
    return { scale, dpr, rs, es, vw: Math.ceil(W / es), vh: Math.ceil(H / es) };
  }
  // FINAL_T: segundo en que llega el jefe final (minuto 30). WAVE_T: cada cuántos segundos sube un escalón la dificultad
  // (escalón 1 al empezar, 16 al minuto 30; sigue subiendo después)
  const FINAL_T = 30 * 60, WAVE_T = 120;
  // el choque de un ataque con un muro (choque, fx 'choque'): lo que dura (s) y cuántos puede haber a la vez
  const CHOQUE_LIFE = 0.3, CHOQUE_MAX = 24;
  // (17-12-2026) ¿Choca con un muro (solidAt: las mesetas y los Pilares de refugio) lo que va de (x0, y0) a (x1, y1) en
  // el suelo? La fracción del camino hasta donde llega (1: no choca). Lo que se mueve 4 px o menos, solo su punto final
  const muro = (W, x0, y0, x1, y1) => (Math.abs(x1 - x0) + Math.abs(y1 - y0) > 4 ? W.rayClip(x0, y0, x1, y1) : W.solidAt(x1, y1) ? 0 : 1);
  // El «alcance» de cada tipo de ataque (perfil de js/attacks.js), lo que agranda el alcance de las habilidades pasivas
  // de los personajes (pasCast; 09-12-2026): la distancia a la que llega o a la que busca enemigos. El Ataque en círculo
  // bajo el jugador no tiene (su radio es su área)
  const PAS_RANGE = {
    recto: ['range', 'reach'], linea: ['len'], estallido: ['range'], meteoritos: ['reach'], teledirigido: ['seek'],
    invocacion: ['seek', 'leash'], trampa: ['range'], orbital: ['orbit', 'range'], desplegable: ['range', 'seek'],
    frontal: ['len'], barrido: ['len'], teletransporte: ['seek'], zona: ['range'],
  };
  // la mitad del lado de la arena cuadrada de las grietas (desde el 02-12-2026: 328, la superficie del círculo de 370 px
  // de radio que era desde el 21-11-2026; antes, 230)
  const RIFT_R = 328;
  // Lo que queda en el suelo de un golpe (18-12-2026, Sergio: «los ataques de los enemigos que dejan unas estelas o unas
  // explosiones tienen que seguir haciendo daño»): mientras se ve su explosión, lo que sale del suelo o su rayo (dura s),
  // si estás dentro te da dmg × su golpe cada `cada` s (el primero, `cada` s después del golpe; si entras luego, al
  // entrar). Ver quedaDano. Los números, elección de Claude
  const QUEDA = { cada: 0.45, dmg: 0.5, min: 0.15 };
  // el mundo con el que empieza la partida (T0: su terreno): alrededor de la aparición; en la partida de prueba de la
  // Grieta Dimensional (ver SS.MAPA_PRUEBA), cerrado en el cuadrado de las grietas (la Arena Final ya lleva el suyo)
  const worldOpts = (T0) => ({ origin: { x: 0, y: 30 }, bound: T0 === SS.RIFT_TERRAIN || (T0 && T0.tipo) ? RIFT_R : undefined }); // (y las arenas de las grietas por tipo: ?mapa=grieta-fuego...)
  // Los adornos de las arenas legendarias de las grietas (18-12-2026; SS.RIFT_ARENAS en js/data/levels.js): su efecto de
  // pixelfx (el aspecto arena-<tipo>, js/data/jefes-fx.js) en el borde del cuadrado de la arena (fuera: px hacia fuera
  // de su borde; negativo, hacia dentro: en la franja de su borde donde no se pone nada, ver fuera en js/terrain.js), en
  // sus esquinas y en medio de cada lado (sitios: en fracciones del lado, desde el centro); cada uno, desfasado del
  // anterior desfase s, y uno sí y otro no, volteado (Game.drawArenaFx)
  const ARENA_FX = { fuera: -10, desfase: 0.41, sitios: [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]] };
  const RIFT_BOSS_WAIT = 9; // s dentro de la grieta: si la hoja del jefe aún no ha cargado, sale igualmente (provisional)
  // Caer dentro de una grieta no acaba la partida (desde el 21-11-2026): te expulsa de ella (riftLost), sin su
  // recompensa, con esta parte de la vida
  const RIFT_LOST_HP = 0.5;
  // Grietas dimensionales (desde el 21-11-2026): se abre una cada 1:30, 2:00 o 2:30 minutos (RIFT_GAPS, en segundos: uno
  // de los tres al azar cada vez, también para la primera, contando desde el principio de la partida), sin contar el
  // tiempo dentro de una grieta, y sin límite por partida, hasta el minuto 30 (FINAL_T): desde ahí ya no se abren más.
  // (Antes, la primera siempre al minuto 1:30 y las siguientes cada 2:30-4:00 al azar, como mucho 3 por partida y no en
  // los 2 últimos minutos.)
  // Desde el 18-12-2026, a petición de Sergio («las grietas aparecerán cada 3 min y 45 segundos»), siempre cada 3:45
  // (225 s): la primera al 3:45 del reloj y las siguientes 3:45 después de la anterior, sin contar el tiempo dentro.
  // Y desde esa tarde (Sergio: «la primera grieta aparecerá a los 3 min 45 segundos y a partir de ese minuto habrá una
  // grieta cada 2 min y 30 segundos»), la primera al 3:45 (RIFT_PRIMERA) y las siguientes cada 2:30 (RIFT_GAPS), también
  // sin contar el tiempo dentro de una grieta
  const RIFT_PRIMERA = 225, RIFT_GAPS = [150];
  const riftGap = () => RIFT_GAPS[Math.floor(Math.random() * RIFT_GAPS.length)];
  // Jefe del mapa o grieta, nunca los dos a la vez (16-12-2026, Sergio: «no pueden aparecer bosses en el mapa y una
  // grieta al mismo tiempo: o uno u otra; si hay un boss, en cuanto muera aparecerá una grieta»). Si a la grieta le toca
  // abrirse mientras hay un jefe en el mapa (o llegando, con su aviso), espera a que caiga y se abre RIFT_TRAS_JEFE s
  // después (lo que dura su derrota y el «derrotado»). Y al revés: el jefe del mapa al que le toca salir mientras el
  // portal de una grieta está abierto espera a que se cierre o, si entras, a que vuelvas (ver updateTime). Antes, la
  // grieta se abría igual y el jefe del mapa se guardaba mientras estabas dentro
  const RIFT_TRAS_JEFE = 1.5;
  // Hordas: una cada `every` s (cada 2 minutos: al 2, 4… 28; al 30 llega el jefe final). Desde el 16-12-2026, a petición
  // de Sergio: «quiero que aparezca una horda de un tipo en concreto o de dos tipos y que los enemigos que salgan tengan
  // ese tipo tanto de primero como de secundario y que las hordas signifiquen que vienen muchos más enemigos; no quiero
  // que aparezcan las flechas y de repente aparezcan un montón de enemigos, quiero que estos aparezcan más lejos y vayan
  // llegando hacia ti». Cada horda es de un tipo (o de dos, con probabilidad `dos`; la grande, siempre de dos): sus
  // enemigos son personajes que tienen ese tipo como primero o como segundo (de cada tipo, hasta `chars` personajes
  // distintos, de los que pueden salir en ese minuto por su rareza: FOE.from). Se eligen `prep` s antes, para que sus
  // hojas ya estén preparadas al llegar (hordaPlan). Durante `dur` s van apareciendo, en grupos de grupo[0] a grupo[1],
  // lejos, de out[0] a out[1] px más allá del borde de la pantalla, y van llegando andando hacia el personaje: en total
  // n[0] + n[1] × minuto (31 al minuto 2, 59 al 10, 94 al 20, 122 al 28; la grande, × bigK: 68 al 6, 99 al 12, 131 al
  // 18 y 162 al 24), sin contar para el máximo de enemigos; mientras, los normales salen a `normal` × su ritmo. Por dónde
  // vienen: «frente», todos por un lado al azar (la del 2, 8, 14, 20 y 26); «pinza», por dos lados opuestos (la del 4,
  // 10, 16, 22 y 28); y la grande (una de cada `big`: la del 6, 12, 18 y 24), por todos los lados. Sin flechas: solo su
  // aviso, con su tipo. Como mucho `vivos` de la horda a la vez y `tope` enemigos en total (si no, espera a que caigan
  // algunos). Los números, elección de Claude.
  // (Del 11 al 16-12-2026, cada 2 minutos una horda en fila de 6 + 1,8 × minuto enemigos de cualquier tipo, todos de
  // golpe justo fuera de un borde de la pantalla, con flechas rojas en ese borde; y en la del 6, 12, 18 y 24, un anillo
  // de 18 + 8 × n enemigos alrededor y 20 s con 2,5 veces más enemigos)
  const WAVES = { every: 120, big: 3, prep: 25, dur: 30, n: [24, 3.5], bigK: 1.5, dos: 0.4, chars: 3, grupo: [3, 6], out: [110, 230], normal: 0.5, vivos: 140, tope: 230 };
  // Jefes del mapa (21-11-2026): cada `every` s (3 minutos: 3, 6… 27) aparece un jefe en el mapa (uno de los de las
  // grietas, con su hoja), si no queda otro vivo. Se pueden derrotar, dan experiencia y botín, pero NO habilidad especial
  // (solo los de las grietas). Su vida: hp × la de su ficha × la escala de vida de los jefes en ese minuto (bossHpMul);
  // menos que los de las grietas, porque se pelea con los demás enemigos alrededor
  // (vida de los del mapa: 0,8 desde el 28-11-2026; antes, 0,7).
  // Y cada uno más fuerte que el anterior (14-12-2026, Sergio: «los jefes del mapa que vayan aumentando gradualmente al
  // igual que los enemigos»; como los de las grietas, RIFT_BOSS_VIDA y RIFT_BOSS_DMG): vida, × vida[n] y daño, × dano[n]
  // según el que es en la partida (el 1.º, el 2.º…; desde el último de la lista, se queda en ese). Además de la escala del
  // minuto, que ya tenían, como los enemigos
  // Y más jefes (17-12-2026, Sergio: «que haya más probabilidades de que salgan bosses por el mapa»): además del de cada
  // 3 minutos, en cada minuto de entre medias (el 4, el 5, el 7, el 8… desde extra.desde hasta extra.hasta) sale otro con
  // probabilidad extra.prob, en cuanto no haya otro jefe del mapa, ni el portal de una grieta abierto o esperando, ni le
  // falten menos de extra.antes s a la siguiente grieta (para no dejarla esperando), si eso pasa antes de que acabe ese
  // minuto. Y el de cada 3 minutos, si aún queda otro vivo, sale en cuanto caiga (hasta entonces, ese no salía). Los de
  // más son tan fuertes como el último de los de cada 3 minutos (vida y dano por el tramo de 3 minutos, no por cuántos
  // han salido: así se van haciendo más fuertes al mismo ritmo que antes, aunque salgan más). Ver updateTime
  const MAP_BOSS = { every: 180, hp: 0.8, vida: [5, 6, 8, 10], dano: [2, 4, 6], extra: { prob: 0.4, desde: 4, hasta: 28, antes: 20 } };
  // Vida de los jefes de las grietas: hp × la de su ficha × la escala de los jefes (BOSS_CURVE) en el minuto en que se entra
  // (2,1 desde el 28-11-2026, algo más difíciles; antes, 1,8).
  // Su daño, RIFT_BOSS_DMG veces el de los del mapa, según cuántas grietas llevas en la partida (14-12-2026, Sergio:
  // «sube el daño un x2 en la primera, un x4 en la segunda y un x6 en la tercera de los bosses en grieta»): la 1.ª ×2,
  // la 2.ª ×4 y desde la 3.ª ×6 (esa misma noche, un rato antes, ×1,5 en todas; hasta entonces, el mismo que los del
  // mapa). Solo los de las grietas: los del mapa y los de la búsqueda de las bolas de dragón pegan lo de siempre
  const RIFT_BOSS_HP = 2.1, RIFT_BOSS_DMG = [2, 4, 6];
  // Y su vida, además, según cuántas grietas llevas en la partida (14-12-2026, Sergio: «súbele un x5 de vida a los bosses
  // y que conforme vayan habiendo más grietas, en la segunda un x6, en la tercera un x8 y en la cuarta un x10, y ya se
  // queda en x10 en todas las demás»): la 1.ª ×5, la 2.ª ×6, la 3.ª ×8 y desde la 4.ª ×10 (stats.riftsEntered: las
  // grietas en las que has entrado, contada la de ahora). Solo los de las grietas
  const RIFT_BOSS_VIDA = [5, 6, 8, 10];
  // Escala de vida de los jefes (los de las grietas y los del mapa) con el minuto: a × minuto + b × minuto² (al menos 0,1):
  // ×0,1 al minuto 2, ×0,28 al 5, ×0,8 al 10, ×2,6 al 20, ×4,5 al 27. Encima va lo de cada uno (RIFT_BOSS_HP y
  // RIFT_BOSS_VIDA en las grietas; MAP_BOSS.hp y .vida en el mapa). Su daño: BOSS_DMG × el de su ficha × la escala de
  // daño de los jefes (bossDmgMul: 1 + 0,08 × minuto, en línea: ×1,16 al minuto 2, ×1,8 al 10, ×2,6 al 20, ×3,2 al 27) ×
  // lo de cada uno (RIFT_BOSS_DMG y MAP_BOSS.dano).
  // Equilibrado el 15-12-2026 (a petición de Sergio: «haz muchas pruebas… para ajustar los daños y la vida de los enemigos
  // durante la partida, que esté todo balanceado»; ver README, «Equilibrio de la partida»). Desde el 14-12-2026 cada jefe
  // ya es más fuerte que el anterior (×5, ×6, ×8 y ×10 de vida y ×2, ×4 y ×6 de daño), y encima seguían creciendo con el
  // minuto como antes, en curva: desde la 3.ª grieta (y el 3.er jefe del mapa) quitaban más que toda tu vida de un golpe y
  // tenían tanta vida que casi nadie los ganaba (sin grietas ganadas, el Nexo no crece). Ahora lo del minuto crece más
  // suave y lo que sube de un jefe a otro son sobre todo esos multiplicadores: cada golpe quita de un 10 % (los
  // primeros) a un 20-35 % de la vida (los de después) y la pelea dura 30-55 s. Hasta entonces: BOSS_CURVE [0,06, 0,01],
  // BOSS_DMG 0,8 (0,7 hasta el 28-11-2026) y, de escala de daño, la de los enemigos (foeDmgMul: ×4,7 al minuto 10, ×13,4
  // al 20). Esa misma tarde (Sergio: «míralo todo, equilibra el juego entero»), algo más suaves al principio y algo más
  // duros al final, para el personaje recién conseguido: BOSS_CURVE [0,03, 0,005] (antes [0,05, 0,004]: ×0,12 al minuto
  // 2, ×0,35 al 5, ×0,9 al 10, ×2,6 al 20, ×4,3 al 27) y su daño BOSS_DMG 0,5 × (1 + 0,08 × minuto) (×0,58 al minuto 2,
  // ×0,9 al 10, ×1,3 al 20, ×1,58 al 27; antes 0,65 × (1 + 0,04 × minuto): ×0,7, ×0,91, ×1,17 y ×1,35)
  const BOSS_CURVE = [0.03, 0.005], BOSS_DMG = 0.5, BOSS_DMG_CURVE = [0.08, 0];
  // Tamaño de los jefes (28-11-2026): se dibujan BOSS_SIZE veces más grandes que su hoja (a su k, 1,5 px de la hoja por px
  // del juego: Kurama mediría 97 px de alto; así, unos 145, casi 3 veces el jugador). Su cuerpo en el suelo (r) y sus
  // alturas (body, top, mouth) de la ficha crecen igual (spawnBoss). BOSS_PACE: la pausa entre sus ataques, en
  // segundos (fase 1 y enfurecido; antes del 28-11-2026, 2,5 y 1,7)
  const BOSS_SIZE = 1.5, BOSS_PACE = [2.2, 1.5];
  // (Tickets de invocación en partida: del 21-11 al 01-12-2026, cuando la Invocación pasó a ser la Tienda de cajas. Los
  // soltaban los jefes, los élites, algún enemigo, los cofres y el cofre maldito, ~80-100 por partida, y 2 al ganar.
  // Ahora la partida solo da una llave: la única, al llegar al minuto 30, ver summonFinal y endRun)
  // Experiencia de cada nivel (ver xpNeed): 5 + 2 × nivel + nivel² / 4 desde el 14-12-2026, a petición de Sergio («que
  // sea más fácil subir de experiencia en niveles más bajos y se vaya complicando conforme subes de nivel; ahora mismo
  // es muy complicado subir de nivel»). Cada nivel cuesta: el 1, 7 (antes, 20); el 5, 21 (62); el 10, 50 (118); el 20,
  // 145 (242); el 30, 290 (382); el 40, 485 (538); el 50, 730 (710); el 60, 1.025 (898); el 80, 1.765 (1.322); el 100,
  // 2.705 (1.810). Hasta el nivel ~50 cada nivel cuesta menos que antes (al principio, un tercio) y desde ahí, más; en
  // total, llegar a un nivel es más barato que antes hasta el ~70. (Del 21-11 al 14-12-2026, [10, 10, 0.08])
  // Desde la noche del 16-12-2026, a petición de Sergio («que se suba de nivel mucho más rápido»): 1,5 + 0,75 × nivel +
  // nivel² / 10, menos de la mitad en todos los niveles: el 1 cuesta 2 (antes, 7); el 5, 8 (21); el 10, 19 (50); el 20,
  // 57 (145); el 30, 114 (290); el 50, 289 (730). En partidas simuladas del personaje recién conseguido (con menos
  // enemigos al principio, ver FOE.rateIni), el nivel 5 llega hacia el segundo 20 (antes, hacia el 60; en el otro juego
  // de referencia, a los 26 s), el 10 hacia el minuto 1,5 (antes, 2,5) y el 20 hacia el 4 (antes, el 7). (Del 14 al
  // 16-12-2026, [5, 2, 0.25])
  const XP_CURVE = [1.5, 0.75, 0.1];
  // Cada 10 niveles, subir cuesta más (17-12-2026, Sergio: «cada 10 niveles sea más complicado subir de experiencia y
  // que aumente proceduralmente la cantidad de experiencia que necesitas»; «endurecelo un 15 % en vez de un 30»): la
  // experiencia de XP_CURVE se multiplica por XP_DECENA una vez por cada decena de niveles que ya llevas (nivel 1-9,
  // ×1; 10-19, ×1,15; 20-29, ×1,32; 30-39, ×1,52…; 50-59, ×2; 100-109, ×4), así que cada decena es un 15 % más cara
  // que la anterior, sin fin. Los niveles 1 a 9 siguen igual de rápidos. En partidas simuladas, al minuto 30 se llega
  // al nivel ~100-125 (antes, ~220) y con el personaje recién conseguido se muere algo más (ver README, Niveles). Ver
  // xpNeed. (Esa misma tarde, primero, 1,3: nivel ~85 al minuto 30)
  const XP_DECENA = 1.15;
  // Lo que vale cada orbe de experiencia al recogerlo: XP_ORBE veces su valor (17-12-2026, Sergio: «si actualmente los
  // orbes de la experiencia dan 10, que aumente un ×5 la experiencia»; antes, ×1). Los orbes que caen son los mismos
  // (cuántos y de qué tamaño, dropXp); solo vale más cada uno (gainXp, al cogerlo). Vale para todos: los de los
  // enemigos, los jefes y los cofres. (×3 desde esa noche, Sergio: «cambia el ×5 de experiencia por un ×3»)
  const XP_ORBE = 3;
  // Los primeros 5 minutos de la partida, un 20 % menos de experiencia (18-12-2026, Sergio: «hacer que durante los
  // primeros 5 min sea un poco mas difícil subir de nivel bajale un 20% la cantidad de experiencia que consigues al
  // pasar los 5 min vuelve a su estado normal»): hasta XP_INI.t segundos del reloj de la partida (this.time, que sigue
  // en las grietas), cada orbe da XP_INI.k de lo que daría (gainXp); desde el minuto 5, lo de siempre
  const XP_INI = { t: 300, k: 0.8 };
  // Cambio de terreno: el terreno anterior se desvanece y se difumina durante FADE_T segundos mientras aparece el nuevo
  // (al entrar o salir de una grieta, la imagen de antes durante RIFT_FADE_T)
  const FADE_T = 1.6, RIFT_FADE_T = 0.9;
  // El jefe final, Shenron (desde el 05-12-2026; antes, ese mismo día, Calamidad Inmortal, en _retirado/jefe-final-calamidad/,
  // y hasta entonces Kurayami, un espíritu de humo dibujado a mano): no tiene vida, atraviesa los edificios (vuela) y su
  // contacto es mortal; te ataca de lejos y poco a poco se acerca (ver FINAL_FIGHT). Su hoja (pixel art en 8
  // direcciones, de PixelLab) es 'final:shenron' (js/sprites/anim.js; recortes en js/data/bosssheets.js): spawn, su
  // aparición (baja del cielo enroscándose; la de la cinemática, solo de frente), roar, el rugido (los fotogramas de su
  // ataque de frente, con las fauces abiertas), walk, al moverse, y punch, su ataque (se encoge y lanza un mordisco): lo
  // hace antes de cada ataque a distancia (hit: el fotograma en el que sale) y, si te tiene cerca, una y otra vez.
  // size: veces su hoja (a su k) a las que se dibuja (crisp lo ajusta a píxeles enteros; ~150 px de alto); r: radio de
  // su cuerpo (el contacto); reach: a qué distancia muerde; mouth: altura de su boca (de donde salen sus orbes); body y
  // top: la de su cuerpo y la de su cabeza (como en los jefes: a qué altura le dan las técnicas y salen sus números); aura:
  // los colores del halo que late detrás (centro y borde); pulse: el de su pulso; orb: el de sus orbes y explosiones; aviso:
  // el de los avisos del suelo de sus ataques (16-12-2026: verde esmeralda, como los de js/shenron.js; antes, rojos)
  const FINAL_BOSS = {
    id: 'shenron', name: 'Shenlong', title: 'El fin del camino · imparable: sobrevive y hazle todo el daño que puedas',
    size: 2.3, r: 20, reach: 70, mouth: 90, body: 70, top: 150, aura: ['#ffe27a', '#2f9a4a'], pulse: '#5fd07a', orb: '#ffd84a', aviso: '#22d06a',
    sheet: {
      k: 1.5, anims: {},
      dirAnims: {
        idle: { rows: ['idle-1'], fps: 1, side: 4 },
        walk: { rows: ['walk-1', 'walk-2', 'walk-3', 'walk-4', 'walk-5', 'walk-6', 'walk-7', 'walk-8'], fps: 9, side: 4 },
        punch: { rows: ['punch-2', 'punch-3', 'punch-4', 'punch-5', 'punch-6', 'punch-7', 'punch-8', 'punch-9'], fps: 11, hit: 4, side: 4 },
        // (su aparición entera, los 28 fotogramas que siguen al reposo: se enrosca, sube volando y desaparece, baja del cielo
        // y se posa; a 10 por segundo, 2,8 s: CINE.spawn. Lo que sale por arriba de su dibujo se desvanece: $PL_FADETOP en
        // tools/pack-characters.ps1. Hasta la noche del 05-12-2026, solo la bajada, 9 fotogramas en 4,4 s, a saltos)
        spawn: { rows: Array.from({ length: 28 }, (_, i) => 'spawn-' + (i + 2)), fps: 10, once: true, side: 4 },
        roar: { rows: ['punch-3', 'punch-4', 'punch-5', 'punch-6'], fps: 6, once: true, side: 4 },
      },
    },
  };
  const FINAL_SET = 'final:' + FINAL_BOSS.id;
  // La batalla final contra Shenron (05-12-2026, a petición: empieza fácil, con el jefe atacándote de lejos una y otra
  // vez; poco a poco se acerca y se vuelve cada vez más difícil, obligándote a correr y esquivar, hasta que te alcanza;
  // quien esquive bien aguanta unos minutos más). Todo depende de cuánto dura ya la lucha (t, en s) sobre ramp: f, de 0 al
  // empezar a 1 a los ramp s (luego se queda en 1). De cada par, el valor con f = 0 y con f = 1:
  //  - dist: la distancia (px) a la que se queda de ti, rodeándote (al principio, si te acercas, se aparta). Por encima y
  //    por debajo de ti cuenta más (distY: × arriba y × abajo), porque la pantalla es más baja que ancha: a los lados se
  //    queda a dist, encima a dist / 1,7 y debajo a dist / 1,3 (así casi siempre se le ve; la cámara, centrada en el
  //    personaje: ver la nota de debajo);
  //  - spd: su velocidad, × la del personaje (no se queda en el 2.º: sigue subiendo al mismo ritmo): al empezar no te
  //    alcanza aunque quiera; a los 3 minutos va tan deprisa como tú y después, más (×1,3 a los 5);
  //  - pace: la pausa entre sus ataques (s, ±15 %); dmg: el daño de cada impacto, en parte de la vida máxima del
  //    personaje (le vale su armadura); warn: lo que dura el aviso en el suelo de los que lo tienen (s);
  //  - from: desde qué segundo sale cada ataque (ver finalPattern); combo: desde qué segundo y con qué probabilidad
  //    encadena otro enseguida.
  // Su contacto sigue siendo mortal (r de FINAL_BOSS). (Hasta el 05-12-2026, Calamidad Inmortal solo te perseguía,
  // acelerando: ×1,5 a los 27 s y ×2 a los 50 s)
  // Desde el 09-12-2026, a petición, siempre va a por ti: ya no se queda a distancia ni se aparta (dist: 0), te persigue
  // desde el principio (spd desde ×0,8) mientras te ataca de lejos, y si te alcanza te muerde (su mordisco, como su
  // contacto, es mortal: ver 'mordisco' en finalPattern). Antes: dist [215, 0], spd [0,55, 1,15], pace [2,6, 0,85]
  const FINAL_FIGHT = {
    ramp: 240, dist: [0, 0], distY: [1.7, 1.3], spd: [0.8, 1.2], pace: [2, 0.8], dmg: [0.06, 0.2], warn: [1.15, 0.6],
    from: { orbes: 0, lluvia: 0, aliento: 20, anillo: 45, embestida: 80, espiral: 130 }, combo: [150, 0.35],
  };
  // (Durante la lucha contra él, hasta el 18-12-2026, la cámara se inclinaba hacia el jefe, CAM_FINAL { k: 0.35, x: 100,
  // y: 70 }, para que se vieran los dos. Desde entonces, a petición de Sergio, «en la fase 2 y 3 la cámara deberá enfocar
  // únicamente al personaje, no al personaje y Shenlong a la vez»: va centrada en el personaje, como antes del minuto 30)
  // La cinemática de su llegada al minuto 30 (ver summonFinal y updateCine), en segundos desde que empieza: la cámara
  // va hasta donde aparece (pan) y se queda (hold); se abre la brecha y aparece (spawn, la duración de su animación: sus
  // 28 fotogramas a 10 por segundo; hasta la noche del 05-12-2026, 4,4 s); ruge (roar, su alarido) y se le ve un rato (stay); la
  // cámara vuelve al personaje (back) y empieza la lucha. dist:
  // a cuántos px del juego del personaje aparece (al norte; dentro de la arena); bars: alto de las franjas negras (parte
  // de la pantalla); grace: segundos de invulnerabilidad del personaje al acabar; wake: los que el jefe se queda quieto
  // antes de lanzarse a por él
  const CINE = { pan: 2.2, hold: 0.6, spawn: 2.8, stay: 2.6, back: 1.5, dist: 165, bars: 0.12, grace: 2, wake: 0.8 };
  // ---------- Enemigos: los personajes de la Colección (menos el que se juega) ----------
  // Todo lo que se puede retocar de ellos. Por rareza (Común → Único): hp vida base, dmg daño de su puñetazo, xp
  // experiencia que sueltan, weight peso al elegir cuál sale, bias cuánto gana de peso por minuto (las rarezas altas salen
  // más con el tiempo) y from minuto desde el que pueden salir.
  const FOE = {
    scale: 0.85,              // tamaño respecto al jugador
    // borde rojo alrededor de cada enemigo y de los jefes, para que resalten (desde el 21-11-2026): color, grosor (px
    // del juego; en la pantalla, al menos 1 px) y opacidad. El de los enemigos se prepara con sus fotogramas (ver
    // foeOutline y SS.Anim.prepare); el de los jefes, al dibujar cada fotograma por primera vez
    outline: { c: '#ff2436', w: 1, a: 0.95 },
    roster: 8, swap: 2, rotate: 75, // tipos a la vez (con su hoja descargada y preparada); cada `rotate` s cambian `swap`
    // (17-12-2026, a petición de Sergio: «que sean más variados» los enemigos del principio; elección de Claude: hasta
    // el minuto rotIni[1], el relevo es cada rotIni[0] s en vez de cada `rotate`, y así al minuto 4 han salido ~16
    // personajes distintos en vez de ~12. Y al elegir los del grupo, un personaje del mismo anime que otro que ya está
    // vale vario.anime veces menos por cada uno, y uno del mismo tipo (el primero), vario.tipo: ver addFoe y foeElige)
    rotIni: [40, 4], vario: { anime: 0.35, tipo: 0.5 },
    // Equilibrado el 21-11-2026 (ver README, «Equilibrio de la partida»): empieza fácil y se endurece poco a poco; el
    // personaje, con sus pasivas sin límite, crece más deprisa que los enemigos, y hacia el minuto 25 es casi imparable.
    // (Su daño, mucho más alto desde el 10-12-2026: ver dmg y dmgCurve)
    // enemigos por segundo: rate[0] + rate[1] × minuto + rate[2] × minuto² (0,25 al empezar, 1,35 al minuto 5, 2,65 al
    // 10, 5,85 al 20, 7,75 al 25; hasta el 15-12-2026, 0,35 + 0,3 × minuto: 0,35, 1,85, 3,35, 6,35 y 7,85: menos al
    // principio, para que el personaje recién conseguido, con una sola técnica, pueda con ellos, y casi igual al final)
    rate: [0.25, 0.2, 0.004],
    // y al principio, además, rateIni[0] enemigos por segundo más, que se van quitando poco a poco hasta el minuto
    // rateIni[1] (16-12-2026, a petición de Sergio, con el vídeo de otro juego de referencia: «salen muy pocos enemigos
    // al principio; debes tener que estar todo el rato en movimiento, porque si no es muy aburrido que te quedes quieto y
    // los enemigos se vayan muriendo»). En total: 0,85 al empezar (antes, 0,25: uno cada 4 s, y casi nunca había más de
    // uno en pantalla), 1,1 al minuto 2, 1,6 al 5 y, desde el minuto 8, lo mismo que antes. Quieto, te rodean
    // (Esa misma tarde, Sergio: «quiero que salgan más enemigos al principio de la partida, nada más empezar»: de 0,6 a
    // 0,9, 1,15 por segundo al empezar, 1,3 al minuto 2, 1,7 al 5; y caben capIni[0] más a la vez, que también se van
    // quitando hasta el minuto capIni[1]; y la emboscada del principio, ini. Con 1,15 en vez de 0,9 y 8 más en vez de 6,
    // en partidas simuladas el personaje recién conseguido duraba un minuto menos)
    // (Esa noche, con los enemigos ya más fuertes y los personajes con menos vida, Sergio: «haz que aparezcan menos
    // enemigos al principio»: de 0,9 a 0,35, 0,6 por segundo al empezar, 0,85 al minuto 2, 1,4 al 5; sin los de capIni
    // y con una emboscada de 5. En partidas simuladas, a los 15-30 s hay 4-5 vivos y 2-3 en pantalla (antes, 13-14 y
    // 9) y el personaje recién conseguido dura 7 min de mediana (antes, 4))
    // (17-12-2026, Sergio: «haz que salgan un poco menos de personajes al principio de una partida»: de 0,35 a 0,2:
    // 0,45 por segundo al empezar, 0,7 al minuto 2, 1,3 al 5; y una emboscada de 4)
    rateIni: [0.2, 8],
    cap: [14, 6, 160],        // como mucho a la vez: cap[0] + cap[1] × minuto, hasta cap[2] (74 al minuto 10; hasta el 15-12-2026, 20 + 6 × minuto)
    capIni: [0, 8],           // y al principio, capIni[0] más, que se van quitando hasta el minuto capIni[1] (de la tarde a la noche del 16-12-2026, 6: 20 al empezar, 30 al minuto 2; ahora, ninguno)
    // La emboscada del principio (16-12-2026, ver rateIni): nada más empezar, en cuanto hay enemigos preparados (desde
    // el segundo t), n enemigos rodeando al personaje justo fuera de la pantalla (de out[0] a out[1] px más allá de su
    // borde, repartidos por todos los lados), que entran enseguida a por él (emboscada). Antes, el primero salía hacia el
    // segundo 4 y no se veía ninguno hasta el 8. (n: 5 desde la noche del 16-12-2026, ver rateIni; antes, 10; 4 desde
    // el 17-12-2026. Cada uno, si hay bastantes preparados, de un personaje distinto: foeElige)
    ini: { t: 0.4, n: 4, out: [8, 40] }, // (n: 4 desde el 17-12-2026, ver rateIni)
    xpCurve: 0.1,             // experiencia que sueltan: × (1 + xpCurve × minuto) (×2 al minuto 10, ×3,5 al 25)
    // vida: × (1 + hpCurve[0] × minuto + hpCurve[1] × minuto²) (×2,2 al minuto 5, ×3,9 al 10, ×8,6 al 20, ×11,6 al 25,
    // ×15,1 al 30) · daño: × (1 + dmgCurve[0] × minuto + dmgCurve[1] × minuto²) (×1,2 al minuto 5, ×1,5 al 10, ×2,2 al
    // 20, ×2,6 al 25, ×3 al 30; desde la noche del 16-12-2026, ver golpeMin). Un Común: 12 de vida y 10 de daño al
    // empezar, 47 y 15 al minuto 10, 103 y 22 al 20, 140 y 26 al 25, y 30 de daño al 30 (vida desde la tarde del
    // 15-12-2026, ver abajo; antes del 10-12, un 10 % más de vida cada minuto)
    // (Más daño desde el 10-12-2026, a petición: «ahora mismo es muy fácil aguantar». Antes, dmg 4, 5, 7, 9 y 12 y
    // dmgCurve 0,12 en línea: ×2,2 al minuto 10 y ×4 al 25. Aquel día se subió a dmg 6, 8, 10, 13 y 18 con dmgCurve
    // [0,12, 0,025] (×4,7 al minuto 10, ×13,4 al 20, ×19,6 al 25), y se pasó de largo: en partidas simuladas, desde el
    // minuto 15 ni el personaje entrenado al máximo aguantaba, y nadie llegaba al 30.)
    // (Equilibrado el 15-12-2026, a petición de Sergio: «haz muchas pruebas… para ajustar los daños y la vida de los
    // enemigos durante la partida, que esté todo balanceado»; ver README, «Equilibrio del 15-12-2026». Un golpe de un
    // Común hace ahora 5 al empezar, 13 al minuto 10, 25 al 20 y 33 al 25: ×1,5 a ×2 de lo de antes del 10-12, y un
    // tercio de lo del 10-12 al final. Simulado con un bot: el entrenado al máximo llega al minuto 30 y el de nivel medio,
    // la mitad de las veces.)
    // (Esa tarde, Sergio: «míralo todo, equilibra el juego entero». El personaje recién conseguido caía hacia el minuto 5:
    // ahora los enemigos empiezan con menos vida y menos daño y acaban igual. Hasta entonces, hp 18, 26, 36, 50 y 68 con
    // hpCurve [0,1, 0,006] (un Común, 18 de vida al empezar, 47 al minuto 10, 97 al 20, 131 al 25) y dmg 5, 6,5, 8,5, 11
    // y 15 con dmgCurve [0,12, 0,004] (5, 13, 25 y 33); y antes del 15-12, hpCurve [0,1, 0,012]: ×3,2 al minuto 10, ×7,8
    // al 20, ×10,5 al 25 y ×14,8 al 30.)
    hpCurve: [0.2, 0.009], dmgCurve: [0.042, 0.0008],
    // (vida ×2 desde el 18-12-2026, ver toma: hasta entonces, hp 12, 17, 24, 33 y 45. Un Común, 24 de vida al empezar,
    // 94 al minuto 10, 206 al 20 y 362 al 30. Sigue así)
    hp: [24, 34, 48, 66, 90], dmg: [10, 11, 12, 13, 14], xp: [1, 2, 3, 5, 8],
    // Defensa desde el principio (18-12-2026, Sergio: «los enemigos deben tener más vida y más defensa desde el principio
    // de la partida, auméntalo un ×2 en todos los modos»): con el doble de defensa, a los enemigos normales (también los
    // élites y los de las hordas; no a los jefes) les llega `toma` del daño que les haces, desde el minuto 0 y en todas
    // las dificultades, el Desafío semanal y las grietas (e.def; ver spawnFoe y hitEnemy). La de los tramos de 5 minutos
    // (tramo.def) va encima: del 5 al 10, les llega un 48 %; del 10 al 15, un 46 %… y desde el 30, un 38 %. Con la vida
    // ×2 (hp), hacía falta el cuádruple de daño para tumbar a cada uno. (La dificultad, dif.hp, multiplica encima)
    // Esa noche, Sergio: «quita lo de que solo les llegue la mitad del daño que hago, lo demás déjalo como lo hemos
    // puesto»: toma 1 (les llega todo; la vida ×2 se queda, y la defensa de los tramos de 5 minutos, también)
    toma: 1,
    // Golpe mínimo: ningún golpe de un enemigo o de un jefe hace menos de golpeMin, antes de todo lo demás (ver
    // hurtPlayer): la dificultad (×1,5 en Difícil, ×2 en Pesadilla), la tabla de tipos (eficaz ×1,5: 15; poco eficaz
    // ×0,75: 7,5; resistencia extrema ×0,25: 2,5; con dos tipos, la media), el clima del Desafío semanal, tu armadura y lo
    // que te quite daño. El puñetazo de un enemigo es al menos golpeMin (spawnFoe); un élite, ×1,6 (16), y el salto y el
    // rayo de los enemigos con papel, ×1,4 y ×1,3 (14 y 13); lo que pegaba menos (el proyectil del Tirador, los ataques
    // flojos o continuos de los jefes), golpeMin.
    // (La tarde del 16-12-2026, Sergio: «que hagan al menos 30 de normal y luego que se ajuste conforme a la tabla de
    // tipos»: golpeMin 30. Esa noche, con el vídeo de una partida entera de otro juego de referencia («fíjate en esta
    // partida… para ajustar los números de daño igual que en este juego»), eligió «Igual que el otro juego»: allí, con 164
    // de vida, los enemigos normales quitan 8-13 por golpe al principio y 13-17 al final (un 6-9 % de la vida), los jefes
    // 30-36 y el jefe final 105-110; y los golpes del jugador, 6-20 al principio y 24-36 después, como aquí. Con 30, cada
    // golpe quitaba el triple: el personaje recién conseguido caía hacia el minuto 3. Ahora, golpeMin 10, dmg 10 a 14 y
    // dmgCurve [0,042, 0,0008]: un Común, 10 al empezar, 15 al minuto 10, 22 al 20 y 30 al 30; un Único (desde el minuto
    // 8), 19 a 42. Hasta la tarde del 16-12, dmg 4, 5,5, 7, 9 y 12,5 con dmgCurve [0,16, 0,005]: un Común, 4 al empezar,
    // 13 al minuto 10, 25 al 20 y 33 al 25.)
    golpeMin: 10,
    // Tramos de 5 minutos (18-12-2026, Sergio: «que conforme pasen los minutos 5, 10, 15, 20, 25, 30 vaya aumentando
    // gradualmente la defensa de los enemigos y el daño»): al llegar a cada uno (el minuto 5, el 10… hasta el 30), los
    // enemigos que salen desde entonces paran def más del daño que les haces (e.def, como los jefes de la búsqueda de las
    // bolas) y pegan dmg más: del 5 al 10, un 4 % menos de daño recibido y un 8 % más de daño; del 10 al 15, un 8 % y un
    // 16 %… y del 25 al 30, un 20 % y un 40 % (con el 30, 24 % y 48 %). Encima de lo de cada minuto (hpCurve y dmgCurve).
    // Solo los enemigos normales (también los élites y los de las hordas), no los jefes. Los números, elección de Claude
    tramo: { cada: 5, hasta: 30, def: 0.04, dmg: 0.08 },
    weight: [10, 7, 4, 2, 1], bias: [0, 0.05, 0.12, 0.2, 0.3], from: [0, 0, 1.5, 4, 8],
    // velocidad (× la de su ficha): 53 desde el 11-12-2026, un 20 % más rápidos, a petición de Sergio (44 hasta entonces;
    // 40 hasta el 21-11-2026); el jugador va a 64. Casi todos corren (`run`: desde el 70 % de la del jugador, ver spawnFoe)
    spd: 53,
    reach: 24,                // distancia a la que se paran a golpear (px del juego)
    below: 0.6,               // los que llegan por debajo se paran a reach / below (40 px): si no, tapan al jugador
    r: 10,                    // radio de su cuerpo: se apartan entre sí hasta 2 × r (rodean al jugador en vez de amontonarse)
    // Cuando chocan con un muro (las mesetas, los elementos del mapa, el Muro de Tierra), lo rodean pegados a él (ver
    // updateEnemies y wallSide): empiezan tras `delay` s contra él, van a lo largo del muro con `hug` de su paso hacia él
    // (para no despegarse y doblar sus esquinas), y lo dejan cuando ya tienen vía libre hacia su objetivo (`mira` px, o
    // hasta él, sin muros: viaLibre) o tras `suelta` s sin tocarlo. Su cara solo cambia si su paso de lado es más de
    // `cara` de su velocidad, y la que miran al pegar, si estás a más de caraX px a un lado (15-12-2026, Sergio: «los
    // personajes se chocan con las paredes … como que van hacia todos los lados muy rápido»: cambiaban de lado cada
    // fotograma, ver updateEnemies)
    rodeo: { delay: 0.12, hug: 0.3, mira: 32, suelta: 0.4, cara: 0.3, caraX: 4 },
    elite: [0.005, 0.0008],   // probabilidad de élite: [0] + [1] × minuto (×7 de vida, ×1,6 de daño, sombra dorada)
    ranged: 2,                // desde esta rareza (Épico) tienen además una técnica a distancia: el perfil de enemigo
                              // de js/attacks.js (el Tirador; ver SS.foeSkillOf)
    // barra de vida encima de la cabeza (solo cuando ya han recibido daño; ver drawFoeBars), en px del juego: ancho (el
    // de los élite), alto, separación sobre la cabeza y opacidad. tipo: lado del cuadradito del color de cada uno de sus
    // tipos, a la izquierda de la barra (tabla de tipos, 03-12-2026; 0, sin ellos)
    bar: { w: 14, wElite: 20, h: 1.5, gap: 3, alpha: 0.85, tipo: 3 },
  };
  const FOE_ANIMS = ['idle', 'walk', 'run', 'punch', 'dead']; // las que usan (se preparan solo esas)
  // ---------- Enemigos con papel (11-12-2026) ----------
  // A petición de Sergio: «que algunos enemigos puedan poner escudos a otros enemigos y otros puedan curar, diferenciados
  // con un símbolo encima; que algunos se te lancen, y para que sepas que se te va a lanzar saldrá un círculo en la zona
  // en la que va a caer; y que lancen unos rayos, que primero se indicará la trayectoria y luego lo lanzará; los colores
  // de los ataques, los de su tipo». Cada enemigo que sale puede llevar uno de estos papeles (e.rol; ver rolFor), con
  // probabilidad p[0] + p[1] × minuto (como mucho pMax) desde el minuto `from`, y como mucho max[0] + max[1] × minuto
  // vivos a la vez de cada uno (hasta max[2]). Los que llevan uno no lanzan el Tirador (cada uno se reconoce por lo
  // suyo). Lo que hacen (rolAI):
  //   escudo: cada cd s, a hasta n compañeros a menos de `range` px (antes los élite y los que están más cerca de ti) les
  //     pone un escudo de k × su vida máxima durante dur s, que se lleva los golpes antes que su vida (hitEnemy). No se lo
  //     pone a sí mismo ni a los jefes. Se ve una burbuja celeste alrededor (drawShield) y una rayita celeste sobre su
  //     barra de vida. Se queda atrás, a entre keep[0] y keep[1] px de ti
  //   cura: cada cd s, si algún compañero a menos de `range` px está herido, suelta una onda verde que les devuelve
  //     k × su vida máxima a todos ellos (a sí mismo, no; a los jefes, tampoco). También se queda atrás
  //   salto: si estás a entre range[0] y range[1] px y en pantalla, cada cd s se agacha (crouch s) y salta hacia donde
  //     estabas: el círculo del color de su tipo (r px) sale en el suelo en cuanto se agacha y se va llenando hasta que
  //     cae (fly s de vuelo, h px de alto). Al caer, si sigues dentro, dmg × su daño
  //   rayo: guarda las distancias como el Tirador; cada cd s, a menos de `range` px, marca la trayectoria (una franja
  //     del color de su tipo, de w px de ancho y hasta len px, que paran los edificios) durante warn s y luego dispara
  //     el rayo por ella (life s): si estás en ella, dmg × su daño. La dirección no cambia: se esquiva apartándose
  //   invoca (18-12-2026): cada cd s, si caben más enemigos (foeCap), marca en el suelo, a entre ring[0] y ring[1] px
  //     de él, n[0] + n[1] × minuto círculos (como mucho n[2]) del color de su tipo, de r px, que se llenan en warn s; al
  //     llenarse sale de cada uno un enemigo (sin papel; su experiencia, × xp). Si cae antes, no sale ninguno. Se queda
  //     atrás, a entre keep[0] y keep[1] px de ti
  //   explota (18-12-2026): corre spd veces más deprisa; a menos de `range` px de ti se para y se enciende: un círculo
  //     del color de su tipo, de r px, sale en el suelo a su alrededor y se llena en fuse s mientras parpadea; al
  //     llenarse, explota (dmg × su daño si sigues dentro, y su estela un rato: QUEDA) y desaparece, sin contar como
  //     derrota ni soltar nada. Si le tumbas antes, no explota; si le aturden o le atrapan, se apaga y lo vuelve a probar
  // (Hasta el 18-12-2026 todos llevaban su símbolo encima de la cabeza: un escudo celeste, una cruz verde, una flecha
  // naranja y un rayo amarillo, ROL_ICON y drawRoles. Ese día, Sergio: «quita la señal que sale arriba de la cabeza de
  // los enemigos que indica los ataques que van a hacer». Ahora se les reconoce por lo que hacen y por sus avisos en el
  // suelo. Y ese día, a petición, con su lista de otro juego: «enemigos con personalidad: hay Pokémon que curan, ponen
  // escudos, invocan ayuda, explotan o disparan rayos avisando en el suelo»: invoca y explota)
  // Sus ataques son de su tipo principal (tabla de tipos, hurtPlayer) y del color de ese tipo (SS.TIPOS[…].dot).
  // Los números, elegidos por Claude
  const FOE_ROL = {
    escudo: { from: 1.5, p: [0.035, 0.002], pMax: 0.06, max: [2, 0.2, 6], cd: [5, 7], range: 120, n: 3, k: 0.5, dur: 8, keep: [70, 125] },
    cura: { from: 2, p: [0.035, 0.002], pMax: 0.06, max: [2, 0.2, 6], cd: [4, 6], range: 100, k: 0.3, keep: [70, 125] },
    salto: { from: 0.75, p: [0.045, 0.003], pMax: 0.09, max: [3, 0.3, 10], cd: [4.5, 6.5], range: [45, 165], r: 24, crouch: 0.4, fly: 0.55, h: 30, dmg: 1.4 },
    rayo: { from: 1, p: [0.04, 0.003], pMax: 0.08, max: [2, 0.25, 8], cd: [4.5, 6.5], range: 200, keep: [85, 150], len: 260, w: 9, warn: 0.9, life: 0.4, dmg: 1.3 },
    invoca: { from: 2.5, p: [0.03, 0.002], pMax: 0.05, max: [1, 0.15, 4], cd: [8, 11], n: [2, 0.1, 4], ring: [22, 42], r: 11, warn: 0.9, xp: 0.5, keep: [90, 150] },
    explota: { from: 1.25, p: [0.04, 0.003], pMax: 0.08, max: [2, 0.25, 8], cd: [1, 1.6], range: 40, r: 38, fuse: 1, dmg: 2, spd: 1.2 },
  };
  SS.FOE_ROL = FOE_ROL;
  // La burbuja del escudo (drawShield): una elipse celeste translúcida con el borde claro, que late un poco y parpadea
  // antes de acabarse (sus últimos `blink` s); al ponerse, crece desde pop × su tamaño en `in` s. rx, ry: px del juego
  // (a FOE.scale). Al romperse, unos trozos y un anillo (shieldBreak)
  // num: el color del número de daño de un golpe que se lleva entero el escudo
  const SHIELD = { c: '#7fd8ff', rim: '#e6f8ff', rx: 13, ry: 21, blink: 1.5, in: 0.22, pop: 0.4, num: '#8fe4ff' };
  // el color de los ataques de un enemigo: el de su tipo principal (el más claro, dot, para que se vea el Oscuro)
  const tipoCol = (e) => { const T = e && e.tipos && SS.TIPOS[e.tipos[0]]; return T ? T.dot : '#ff5a4a'; };
  // un color #rrggbb más claro (k: cuánto se acerca al blanco, de 0 a 1)
  const lightHex = (h, k) => { const [r, g, b] = hexRgb(h); const f = (v) => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); return '#' + f(r) + f(g) + f(b); };
  // El velo de color de un enemigo que arde (las quemaduras del Ataque frontal, e.burnT: Calidus Brachium), parpadeando:
  // su silueta de ese color, con esa opacidad, encima de su dibujo (SS.Anim.draw, o.tint; 05-12-2026). (Los del
  // Barrido horizontal, congelado y aturdido, se quitaron la noche del 05-12-2026 con sus efectos, a petición)
  const FOE_BURN = { c: '#ff6a1a', a: 0.35 };
  // (y el verde de un enemigo recién curado por uno de cura: FOE_ROL.cura)
  const FOE_HEAL = { c: '#5eff7a', a: 0.4 };
  // Números de daño según la tabla de tipos (js/data/tipos.js): a un enemigo, eficaz (más grande y naranja), crítico
  // (amarillo y grande; manda sobre los demás), normal (blanco) o poco eficaz (morado oscuro grisáceo); al jugador, eficaz
  // (más grande y rojo vivo) o poco eficaz (rosa apagado). (11-12-2026, a petición: el poco eficaz era gris, #9aa4b8, y
  // los golpes normales de algunos objetos especiales salían de su color: Zeus y Potclean amarillos, Enma rojo,
  // Amaterasu y Rika morados, Godspeed azul; ahora todos blancos, para que cada color diga solo una cosa)
  const TIPO_NUM = { eff: '#ff9a2a', crit: '#ffd84a', normal: '#ffffff', weak: '#7a6a8c', hurtEff: '#ff2236', hurtWeak: '#d89aa4' };
  // elige uno de la lista con probabilidad proporcional a w(x)
  function pickW(list, w) {
    let tot = 0; const ws = list.map((x) => { const v = Math.max(0, w(x)); tot += v; return v; });
    let r = Math.random() * tot; for (let i = 0; i < list.length; i++) if ((r -= ws[i]) <= 0) return list[i];
    return list[list.length - 1];
  }
  // Dirección (0 abajo, 1 izquierda, 2 derecha, 3 arriba) a partir de un vector; en diagonal manda lo horizontal
  const dirOf = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) * 0.9 ? (dx > 0 ? 2 : 1) : dy > 0 ? 0 : 3);
  // Una de las 8 direcciones de las hojas (ver dirAnims en js/sprites/anim.js): 0 arriba, 1 arriba-derecha, 2 derecha,
  // 3 abajo-derecha, 4 abajo, 5 abajo-izquierda, 6 izquierda, 7 arriba-izquierda
  const look8 = (dx, dy) => (Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8;
  const byY = (a, b) => a.y - b.y; // (orden por profundidad del dibujo)
  // Los objetos de la lista por profundidad (los que tapan a los personajes que están detrás, también cuando el personaje
  // se vuelve a dibujar encima de sus técnicas: ver encima): los elementos del mapa (0), los cofres (5), lo de la búsqueda
  // de las bolas de dragón (10: sus cofres, el artilugio, las columnas y braseros del altar y la brecha del guardián), el
  // portal de las grietas (11) y los pilares de refugio de los jefes de las grietas (un efecto, 9). ENCIMA: la zona de
  // alrededor del personaje (px del juego a cada lado, por encima de sus pies y por debajo) que se vuelve a dibujar
  // (16-12-2026)
  const esObjeto = (it) => it.k === 0 || it.k === 5 || it.k === 10 || it.k === 11 || (it.k === 9 && it.o.type === 'gjPilar');
  const ENCIMA = { ancho: 72, arriba: 140, abajo: 28 };

  // -------- utilidades de sprites (objetos del mapa) --------
  // silueta de un color (destello al recibir un golpe, contorno del cofre raro), guardada en el propio lienzo
  function silOf(cv, color) {
    const k = '_s' + color;
    if (!cv[k]) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); x.drawImage(cv, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); cv[k] = c; }
    return cv[k];
  }
  const SHADOW = (() => { const P = new PX.PBuf(20, 7); P.ellipse(10, 3.5, 9.5, 3.2, '#000000'); return P.canvas(); })();

  class Game {
    constructor(cfg) {
      this.cfg = cfg;
      this.save = cfg.save;
      // (hasta el 29-11-2026 cada partida era de un territorio, que ponía su dificultad, su música y sus jefes por
      // minuto: se quitaron; están en _retirado/territorios/. Toda partida es igual, con la dificultad del primero, ×1)
      this.cv = cfg.canvas;
      this.ctx = this.cv.getContext('2d', { alpha: false }); // opaco (el suelo lo cubre entero): el navegador lo compone más deprisa
      // terreno: toda partida empieza en el primero de SS.TERRAINS y cambia cada 5 minutos (setTerrain). Con el mundo que
      // ya dejó preparado el menú, si lo hay (Game.prepareNext, al final), con su semilla
      // Desafío semanal (cfg.reto, 10-12-2026; ver js/data/desafio.js): toda la partida en el mapa de la semana (reto.mapa,
      // no cambia cada 5 minutos: ver updateTime), con su semilla (el mismo mapa para todos), su clima y su regla. El
      // mundo preparado por el menú, que es el del primer terreno, se queda para la siguiente partida normal
      const R = cfg.reto || null;
      this.reto = R; this.clima = R ? SS.CLIMAS[R.clima] || null : null; this.regla = R ? SS.REGLAS[R.regla] || {} : {};
      this.retoMeta = false; // (si ya ha llegado a la meta del desafío: ver retoTick)
      // Dificultad (cfg.dif, 10-12-2026; ver js/data/dificultad.js): multiplica la vida de los enemigos y de los jefes
      // (spawnFoe, spawnBoss), el daño que te hacen (hurtPlayer) y los ShuriKoins (endRun), sobre lo que ya tienen. El
      // Desafío semanal, siempre en Normal
      this.difId = R || !SS.DIFICULTADES || !SS.DIFICULTADES[cfg.dif] ? 'normal' : cfg.dif;
      this.dif = SS.difOf ? SS.difOf(this.difId) : { hp: 1, dmg: 1, premio: 1 };
      // Aura de maestro (Maestría, 10-12-2026; ver js/data/maestria.js y drawMaeAura): si el personaje la tiene (en el
      // Desafío semanal, no: va prestado)
      this.maeAura = !R && !!(SS.Save && SS.Save.maeHas && SS.Save.maeHas(cfg.charId, 'aura'));
      // (con ?mapa=<id> en la dirección, una partida de prueba de ese mapa: empieza en él y no cambia; ver SS.MAPA_PRUEBA en
      // js/data/levels.js. No en el Desafío semanal)
      this.mapaPrueba = !R && !!SS.MAPA_PRUEBA;
      const T0 = R ? SS.TERRAINS[R.mapa] || SS.TERRAINS[0] : this.mapaPrueba ? SS.MAPA_PRUEBA : SS.TERRAINS[0];
      const pre = !R && nextRun && nextRun.biome === T0.biome ? nextRun : null; if (!R) nextRun = null;
      this.seed = R ? R.seed : pre ? pre.seed : (Math.random() * 1e9) | 0;
      this.world = this.mainWorld = pre ? pre.world : new SS.World(T0.biome, this.seed, worldOpts(T0));
      if (T0 && T0.tipo) { this.world.arenaTipo = T0.tipo; this.arenaPre(T0.tipo); } // (la partida de prueba de una arena de las grietas, con sus adornos; sus dibujos son perezosos)
      this.terrainDef = T0;
      // (el personaje prestado del desafío, sin sus técnicas de pergamino: ver SS.learnedOf en js/save.js)
      SS.prestado = R ? cfg.charId : null;
      this.enemies = []; this.eproj = []; this.proj = []; this.fx = []; this.picks = []; this.tele = []; this.nums = [];
      this.chests = []; this.vaults = []; this.chestScan = 0; this.openChests = []; // (openChests: los que se están abriendo tras romperlos, normales y malditos: solo se dibujan)
      this.breakables = []; this.propScan = 0; // elementos pequeños del mapa cerca del personaje (ver PROP_BREAK)
      this.grid = new Map();
      this.time = 0; this.realTime = 0; this.paused = false; this.over = false; this.queue = 0;
      this.cam = { x: 0, y: 0, shake: 0 };
      this.keys = {}; this.joy = { x: 0, y: 0, on: false };
      // el joystick de apuntar (Apuntar con el dedo, 17-12-2026; lo mueve js/ui.js): null o { x, y }, la dirección
      // (de largo 1) hacia la que se arrastra
      this.touchAim = null;
      // reloj (this.time, segundos sobrevividos): aparición de enemigos, grietas, avisos cada 5 minutos (mark) y el
      // jefe final
      // (riftT: lo que falta para la siguiente grieta; la cuenta empieza a los 2 s de respiro del principio, ver updateTime)
      this.spawnAcc = 0; this.mark = 0; this.riftT = RIFT_PRIMERA - 2; this.riftEspera = false;
      this.waveMark = 0; this.mapBossMin = 0; // hordas (WAVES) y jefes del mapa (MAP_BOSS: el último minuto mirado) ya salidos
      this.mapBossVa = null; // (el jefe del mapa que toca y aún no ha salido: 'fijo', el de cada 3 minutos, o 'mas', uno de más)
      this.iniHecho = false; // (la emboscada del principio, FOE.ini, ya salió)
      this.mapBossN = 0; // (los jefes del mapa que han salido: cada uno, más fuerte, MAP_BOSS.vida y .dano)
      this.horda = null; this.hordaSig = null; // la horda que está llegando y la siguiente, ya elegida (WAVES, hordaPlan)
      this.hordaTipos = []; // (los tipos de la última, para que la siguiente sea de otros)
      // el primer jefe del mapa ya elegido, para que su hoja se vaya descargando (28-11-2026: antes se pedían al empezar
      // las de todos los jefes; con 20, unos 70 MB)
      this.nextMapBoss = this.pickMapBoss();
      this.finalBoss = null; this.finalWarn = false;
      this.cine = null; this.bars = 0; // la cinemática del jefe final (updateCine) y sus franjas negras (0 a 1)
      if (cfg.ui.cine) cfg.ui.cine(false); // (el HUD, visible: por si la anterior se abandonó en plena cinemática)
      // Partida de prueba de la batalla final (05-12-2026): solo en el servidor de pruebas (serve.ps1 -PruebaJefeFinal, el
      // del puerto 8131, que pone window.SS_PRUEBA en la página; el juego normal no lo tiene). Empieza ya en el minuto 30,
      // con la cinemática del jefe final, y sin los enemigos normales, para probar la batalla contra él
      this.prueba = !!(window.SS_PRUEBA && window.SS_PRUEBA.jefeFinal);
      // La búsqueda de las bolas de dragón (13-12-2026; js/bolas.js): bq, desde que acaba la cinemática de Shenron
      // (bqStart), y reunion, la de las siete al conseguirlas todas. Con ?bolas en la dirección, una partida de prueba de
      // la búsqueda (SS.PRUEBA_BOLAS, en js/data/bolas.js): como la de la batalla final, empieza ya en el minuto 30, con su
      // cinemática, pero con los enemigos de siempre (a la fuerza de los del minuto SS.BUSQUEDA.prueba.min: ver escMin) y
      // la búsqueda más deprisa. No en el Desafío semanal
      this.bq = null; this.reunion = null; this.deseo = null; this.sh = []; // (sh: los ataques de Shenron en marcha, js/shenron.js)
      this.pruebaBolas = !R && !this.prueba && !!SS.PRUEBA_BOLAS && !!SS.BUSQUEDA;
      this.pruebaShenlong = this.pruebaBolas && !!SS.PRUEBA_SHENLONG; // (?shenlong: directamente su etapa 3, ver summonFinal)
      this.pruebaSiete = this.pruebaBolas && !this.pruebaShenlong && !!SS.PRUEBA_SIETE; // (?siete: ya con seis bolas, ver summonFinal)
      if (this.prueba || this.pruebaBolas) {
        this.time = FINAL_T; this.finalWarn = true; this.mark = Math.floor(FINAL_T / 300);
        this.waveMark = Math.floor(FINAL_T / WAVES.every); this.mapBossMin = Math.floor(FINAL_T / 60);
        SS.Anim.need(FINAL_SET);
      }
      this.boss = null; this.portal = null; this.inRift = null; this.riftsThisRun = 0;
      this.dyingBoss = null; this.riftBossesSeen = []; // el jefe que acaba de caer (su derrota) y los de las grietas de esta partida
      // Los jefes de más (13-12-2026, la etapa 2 de la búsqueda de las bolas de dragón, js/bolas.js: varios a la vez, cada
      // uno con lo suyo): además de this.boss, los de jefesX (vivos) y muertosX (cayendo: su derrota). Están en todo lo
      // que mira a this.boss: se mueven y atacan (updateBoss), se les apunta y se les golpea (query, nearest,
      // visibleEnemies) y se dibujan
      this.jefesX = []; this.muertosX = [];
      this.stats = { kills: 0, elites: 0, bossKills: [], riftsEntered: 0, riftWins: [], ryo: 0, ramen: 0, keys: { normal: 0, rara: 0, legendaria: 0, unica: 0 }, dmgBy: {}, maxLvl: 1, cleared: false, frags: 0, mejoras: {},
        // (para las misiones y los logros, 17-12-2026; ver misResumen): técnicas lanzadas (y las mágicas), enemigos
        // derrotados con técnicas físicas, mágicas o con las reliquias, segundos con menos del 10 % de vida, jefes
        // derrotados sin bajar de la mitad de la vida, más reliquias a la vez, si ha llevado alguna, cuándo bajó por
        // primera vez de la mitad de la vida y cuándo comió el primer ramen (null: aún no) y los mapas por los que ha pasado
        casts: 0, castsMag: 0, killsFis: 0, killsMag: 0, killsEsp: 0, lowT: 0, jefeSano: 0, maxRel: 0, conRel: false, tRel: 0, killsRel: 0, tMedia: null, tRamen: null, mapas: {} };
      this.stats.mapas[this.terrainDef.biome] = 1;
      // Pruebas de Dominio (11-12-2026; ver js/data/dominio.js): lo que cuenta para la prueba del personaje en esta
      // partida (no en el Desafío semanal, que va con un personaje prestado, ni en la partida de prueba del jefe final).
      // k, d, c y b: enemigos derrotados, daño, críticos y daño a jefes, por «técnica|tipo» del golpe (domKey) · cura: la
      // vida que de verdad ha recuperado · low: su vida más baja (fracción) hasta el minuto 30 · caido: si ha llegado a 0
      // (aunque volviera con su pasiva o le echara una grieta) · jefes: los que ha derrotado, { id, s (segundos que duró
      // la pelea), low (su vida más baja mientras), tp (el tipo del golpe final) }
      this.dom = this.reto || this.prueba || this.pruebaBolas ? null : { k: {}, d: {}, c: {}, b: {}, cura: 0, low: 1, caido: false, jefes: [] };
      this.flashT = 0;
      this.fade = null; // cambio de terreno en curso (ver setTerrain y render)
      this.initPlayer();
      // calidad gráfica (SS.QUALITY): la elegida o, en Auto, la del dispositivo, que puede bajar si va lenta (ver frame)
      const sq = this.save.settings.quality;
      this.qAuto = !SS.QUALITY[sq]; this.qKey = this.qAuto ? SS.qualityAuto() : sq; this.Q = SS.QUALITY[this.qKey];
      this.slowT = 0; this.fpsT = 0; this.fpsN = 0; this.nextAt = 0;
      this.resize();
      // la cámara empieza ya sobre el personaje (04-12-2026: empezaba en 0, 0 y llegaba hasta él en el primer fotograma, que
      // tardaba tanto que no se veía; con la partida empezando al instante, se vería deslizarse desde arriba a la izquierda)
      this.cam.x = this.P.x - this.vw / 2; this.cam.y = this.P.y - 16 - this.vh / 2;
      this.initFoes(); // los enemigos (necesita la resolución de resize)
      this._onKey = (e) => this.onKey(e);
      window.addEventListener('keydown', this._onKey); window.addEventListener('keyup', this._onKey);
      this._onResize = () => this.resize();
      window.addEventListener('resize', this._onResize);
      // ratón, para «Apuntar con el ratón» (Ajustes → Accesibilidad; solo con ratón, no con el dedo): ver mouseAim
      this.mouse = null;
      this._onMouse = (e) => { if (e.pointerType && e.pointerType !== 'mouse') return; this.mouse = { x: e.clientX, y: e.clientY }; };
      window.addEventListener('pointermove', this._onMouse);
      this.last = performance.now();
      this.running = true;
      requestAnimationFrame((t) => this.frame(t));
      // (la partida de prueba, sin la música ni el aviso del primer terreno: empieza directamente la cinemática)
      if (!this.prueba && !this.pruebaBolas) { SS.Audio && SS.Audio.music('partida'); this.terrainIntro(0); } // aviso con el nombre del primer terreno
      // el objeto con el que empieza (Objeto inicial, 10-12-2026): su nombre y un anillo de su color, como al ganarlo. Con
      // el Segundo y el Tercer objeto (P.extras), los de todos: sus nombres juntos y un anillo de cada color, uno detrás
      // de otro
      const ini = this.spIds();
      if (ini.length) {
        ini.forEach((k, i) => this.addFx({ type: 'ring', x: this.P.x, y: this.P.y - 14, r0: 6 + i * 5, r1: 46 + i * 14, c: SS.SPECIALS[k].color, life: 0.6 + i * 0.15 }));
        this.banner(ini.map((k) => SS.SPECIALS[k].name).join(' · '), SS.SPECIALS[ini[0]].color, 2 + 0.5 * (ini.length - 1));
      }
    }
    destroy() {
      this.running = false;
      if (this.reto && SS.prestado === this.cfg.charId) SS.prestado = null;
      if (SS.Perf) SS.Perf.gameFps(null); // (el contador de FPS vuelve a contar los del menú)
      window.removeEventListener('keydown', this._onKey); window.removeEventListener('keyup', this._onKey); window.removeEventListener('resize', this._onResize);
      window.removeEventListener('pointermove', this._onMouse);
    }
    resize() {
      const W = window.innerWidth, H = window.innerHeight;
      // (la escala, la resolución y lo que se ve: viewFor, que usa también Game.prepareNext)
      const zo = this.camZoom(), v = viewFor(W, H, this.Q, zo), es = v.es;
      this.scale = v.scale;
      this.zoomNow = zo;
      let rs = v.rs;
      this.vw = v.vw; this.vh = v.vh;
      // como mucho unos 5 millones de píxeles (en calidad media, 2,5; en baja, 1,2: this.Q.px): en pantallas enormes baja
      // la resolución interna y el navegador amplía el lienzo con suavizado
      let fit = true;
      while (rs > Math.ceil(es * zo) && this.vw * this.vh * (rs / zo) ** 2 > this.Q.px) { rs--; fit = false; }
      rs /= zo;
      this.rs = rs;
      this.cv.width = Math.round(this.vw * rs); this.cv.height = Math.round(this.vh * rs);
      this.cv.style.width = this.vw * es + 'px'; this.cv.style.height = this.vh * es + 'px';
      this.cv.style.imageRendering = fit ? 'pixelated' : 'auto';
      this.ctx.imageSmoothingEnabled = false;
      // si cambia la resolución, los enemigos se vuelven a preparar a la nueva; mientras, se dibujan con lo preparado a la
      // anterior (algo menos nítidos, pero sin tirones: ver foeRs)
      if (this.foes && this.rs !== this.foeRs) {
        this.foeRs = this.rs;
        for (const f of this.foes.values()) { f.job = SS.Anim.prepare(f.id, FOE_ANIMS, this.rs * FOE.scale, this.foeOutline(this.rs)); f.jobRs = this.rs; }
      }
    }
    // cuánto se aleja la cámara: CAM_FAR (la de siempre) por el zoom de la habilidad especial que lleva (sin ella, 1)
    camZoom() { const sp = this.spWith('zoom'); return CAM_FAR * ((sp && sp.zoom) || 1); }
    // Teclas: las de cada acción, las de Ajustes → Controles (SS.Input.keysOf; las de siempre: WASD o flechas,
    // Espacio/Mayús dash, Esc/P pausa). (Hasta el 30-11-2026, fijas aquí.)
    onKey(e) {
      const down = e.type === 'keydown', k = (e.key || '').toLowerCase(), s = this.save.settings, I = SS.Input;
      this.keys[k] = down;
      if (!down || e.repeat) return;
      if (k === ' ') e.preventDefault(); // (el espacio no desliza la página)
      if (I.has(s, 'dash', k)) this.dash(); // dash de la habilidad especial (el Super Saiyan); sin ella, nada
      if (I.has(s, 'pause', k) && !this.over) this.cfg.ui.togglePause(this);
      // las teclas 1 a 9 y 0 (encima de las letras o en el teclado numérico): usar lo que está en ese sitio de la barra de
      // abajo, un Nexo o una técnica (11-12-2026, a petición: «un sistema para que puedas elegir la habilidad que tú
      // quieras pulsando los números 1, 2, 3, 4, 5, 6…»; nexoPick_). No si esa tecla es de otra acción (Ajustes → Controles)
      // ni si ya la ha usado una ventana (defaultPrevented: elegir una carta al subir de nivel con su número, que al
      // cerrarse quita la pausa antes de que la pulsación llegue aquí; 14-12-2026, a petición: «cuando seleccionas uno de
      // los objetos que salen al subir de nivel con los números del teclado, también se te selecciona la habilidad»)
      const m = /^(?:Digit|Numpad)([0-9])$/.exec(e.code || '');
      if (m && !e.defaultPrevented && !this.paused && !this.over && !I.ACTIONS.some(([a]) => I.has(s, a, k))) {
        const r = this.nexoPick_((+m[1] + 9) % 10);
        if (this.cfg.ui.nexoResult) this.cfg.ui.nexoResult(this, r);
      }
    }
    // Apuntar con el ratón (Ajustes → Accesibilidad, 30-11-2026): dónde apunta el ratón, en coordenadas del mundo, o null
    // (desactivado, o el ratón aún no se ha movido sobre la partida). Con él, el Proyectil recto y el Ataque distante en
    // línea salen hacia el ratón en vez de hacia el enemigo más cercano (js/attacks.js). Siguen lanzándose solo con algún
    // enemigo a su alcance
    // Apuntar con el dedo (17-12-2026, a petición: «crea el sistema para que se pueda apuntar en el móvil»): mientras se
    // arrastra el joystick de apuntar (touchAim, desde js/ui.js), el punto a TOUCH_AIM_R px en esa dirección, a la altura
    // de donde salen sus técnicas (12 px sobre sus pies); manda sobre el ratón
    mouseAim() {
      const TA = this.touchAim;
      if (TA) { const P = this.P; return { x: P.x + TA.x * TOUCH_AIM_R, y: P.y - 12 + TA.y * TOUCH_AIM_R }; }
      if (!this.save.settings.mouseAim || !this.mouse) return null;
      const r = this.cv.getBoundingClientRect(); if (!r.width || !r.height) return null;
      return { x: this.cam.x + ((this.mouse.x - r.left) * this.vw) / r.width, y: this.cam.y + ((this.mouse.y - r.top) * this.vh) / r.height };
    }
    // ¿está pulsada alguna tecla de la acción a?
    held(a) { for (const k of SS.Input.keysOf(this.save.settings, a)) if (k && this.keys[k]) return true; return false; }
    // Mando (SS.Input.poll), una vez por fotograma: con una ventana abierta (subir de nivel, pausa…), la maneja la
    // interfaz (UI.padModal: elegir con la cruceta, A acepta, B vuelve); si no, Start pausa y A, LB o RB, el dash. El
    // movimiento (joystick izquierdo o cruceta) lo lee updatePlayer de this.pad
    padTick() {
      const ps = this.pad = SS.Input ? SS.Input.poll() : null;
      if (!ps) return;
      if (this.cfg.ui.padModal && this.cfg.ui.padModal(this, ps)) return;
      if (this.over) return;
      if (ps.pressed.has('start')) { this.cfg.ui.togglePause(this); return; }
      if (this.paused) return;
      if (ps.pressed.has('a') || ps.pressed.has('lb') || ps.pressed.has('rb')) this.dash();
    }

    // ================= JUGADOR =================
    initPlayer() {
      // (cs: lo suyo de la cuenta: rango, entrenamiento, voluntad, sellos… En el Desafío semanal, el personaje va prestado y
      // sin mejoras: nada de eso, como recién conseguido. Lo lee también recalc: this.cs)
      const sv = this.save, ch = SS.CHARS[this.cfg.charId], cs = this.reto ? {} : sv.chars[this.cfg.charId] || {};
      this.cs = cs;
      const set = SS.Anim ? SS.Anim.get(this.cfg.charId) : null; // animaciones de su hoja (js/sprites/anim.js)
      this.P = {
        x: 0, y: 30, r: 6, face: 1, dir: 0, anim: 'idle', at: 0, actT: 0, actAnim: 'cast', inv: 1.5, dashT: 0, dvx: 0, dvy: 0, dashCd: 0, sDashT: 0, ghosts: [], ghostT: 0,
        hurtT: 0, endT: 0, aimT: 0, aimFace: 1, look: 3, aimLook: 3,
        act: null, // el gesto de lanzar una técnica en curso (castGesture)
        // la secuencia del Ataque de teletransporte encadenado en curso (js/attacks.js): { fx, hide, left }; mientras
        // está, es invulnerable y no se controla (ver updatePlayer). warpFree: hasta cuándo no puede empezar otra
        warp: null, warpFree: 0,
        lvl: 1, xp: 0, xpNext: this.xpNeed(1), set, ch, charId: this.cfg.charId, rank: cs.rank || 0,
        // su voluntad (09-12-2026, js/data/voluntades.js): la elegida con un Sello de Voluntad o la innata. Mueve sus
        // estadísticas permanentes (recalc) y no cambia en toda la partida
        will: SS.willOf ? SS.willOf(this.cfg.charId, cs) : null,
        tipos: (ch && ch.tipos) || [], // sus tipos (tabla de tipos): cuánto daño le hace cada golpe, en hurtPlayer
        // (special: la habilidad especial del hueco principal; extras: las de los huecos del Segundo y el Tercer objeto;
        // slots: cuántos huecos tiene, ver abajo)
        attacks: [], passives: {}, special: null, extras: [], slots: 1, hp: 1, hitT: 0, rerolls: 1, regenAcc: 0,
        // Nexo Dimensional (11-12-2026, js/data/nexo.js): owned, todas las técnicas conseguidas en la partida (attacks, las
        // activas: las mismas, en el orden de sus huecos); nexos, sus Nexos, en el orden en que los empezó ({ t: sus
        // técnicas, que no se cambian; cap: sus huecos, 2 a 4 }; 11-12-2026, a petición: «que se puedan crear más Nexos»);
        // nxA, cuál de ellos está activo, o −1 si usa una técnica de fuera (la suelta: nunca juntos; nexoSwitch, nexoSwap);
        // nxB, a cuál va lo que se elige ahora (nexoChoose); nx, las técnicas del activo, y nexo, sus huecos (1 sin Nexo
        // activo; los dos, de nexoSync); frags, los Fragmentos de Nexo ganados; nxPend, si ha ganado uno y aún no ha elegido
        // qué técnicas entran (mientras, sus huecos nuevos no los llena ninguna técnica nueva: los elige él); suelta, la
        // técnica de fuera de los Nexos que usa (o usará, si vuelve a ellas) cuando no usa un Nexo (attacks = nx o la
        // suelta: nexoSync); swapT, desde cuándo (this.time) puede volver a cambiar (nexoSwap, nexoSwitch)
        owned: [], nexo: 1, frags: 0, nxPend: false, nexos: [], nxA: 0, nxB: 0, nx: [], suelta: null, swapT: 0,
        // las habilidades que tiene selladas con el Fūinjutsu del Entrenamiento (09-12-2026): no salen en las cartas
        sealed: SS.sealedOf ? SS.sealedOf(cs, this.cfg.charId) : [],
        // (su habilidad pasiva, 09-12-2026: cuándo recibió daño por última vez, nunca al empezar, y si ya ha usado la de
        // volver a la vida)
        lastHurt: -Infinity, revived: false,
        // (la recarga de sus habilidades especiales, 10-12-2026: lo que le falta al bloqueo de la Arena Protectora de
        // Gaara, a la Semilla del Ermitaño… para estar listos, cada una con la suya, por su efecto: cds.block, cds.seed…,
        // ver SS.spCdKey; hasta que se pudieron llevar varias, una sola, specCd. Y la cúpula de arena que lo cubre al
        // bloquear, { t }: blockHit; la semilla que se come, { t }: seedTick)
        cds: {}, sand: null, seedFx: null,
      };
      this.pasInit();
      // (solo si es de su tipo: SS.jutsuFits, desde el 05-12-2026)
      // (todas a las adquiridas, P.owned: con el Nexo Dimensional, solo la primera empieza activa; ver abajo)
      for (const id of this.cfg.loadout) if (SS.jutsuReady(id) && (!SS.jutsuFits || SS.jutsuFits(ch, id))) this.P.owned.push({ id, lvl: 1, t: rand(0.2, 0.8), st: {} });
      // (hasta el 16-12-2026, el Entrenamiento compraba los niveles base de sus habilidades pasivas y empezaba la partida
      // con ellas ya a ese nivel; desde entonces, cada mejora suma lo suyo, pequeño, en recalc, y empieza sin pasivas)
      const tr = cs.training || {};
      // sin ninguna: la gratis de su ficha (Save.freeStart, que es de su tipo) o, si tampoco, START_JUTSU
      if (!this.P.owned.length) {
        const j0 = SS.Save && SS.Save.freeStart && this.cfg.charId ? SS.Save.freeStart(this.cfg.charId) : START_JUTSU;
        const j = SS.jutsuReady(j0) ? j0 : START_JUTSU;
        if (SS.jutsuReady(j)) this.P.owned.push({ id: j, lvl: 1, t: rand(0.2, 0.8), st: {} });
      }
      // Mil Técnicas (Entrenamiento, 09-12-2026): empieza con otra más, al azar entre las que le pueden salir en las cartas
      // (las de su `pool`, algo más a menudo, como en choices) que no tenga ya ni estén selladas. (Con el Segundo
      // movimiento inicial, desde el 10-12-2026, la elegida ya viene en cfg.loadout, detrás de la primera: entonces no)
      if ((tr.repertorio || 0) > 0 && this.P.owned.length < 2) {
        const have = new Set(this.P.owned.map((a) => a.id)), mine = ch.pool || [];
        const opts = (SS.charPool ? SS.charPool(this.cfg.charId) : []).filter((j) => !have.has(j) && !this.P.sealed.includes(j));
        let tot = 0; for (const j of opts) tot += mine.includes(j) ? 2 : 1;
        let x = Math.random() * tot;
        const j = opts.find((k) => (x -= mine.includes(k) ? 2 : 1) <= 0) || opts[opts.length - 1];
        if (j) this.P.owned.push({ id: j, lvl: 1, t: rand(0.2, 0.8), st: {} });
      }
      // Nexo Dimensional (11-12-2026): empieza sin Nexo todavía, con una sola técnica activa, la primera (la de su
      // Movimiento inicial o la de su ficha), en el hueco suelto (P.suelta); la del Segundo movimiento inicial o la de Mil
      // Técnicas, en reserva (t: null, nunca ha estado activa: al entrar, su recarga entera; ver nexoIn), para cambiarla
      // por la suelta o elegirla al ganar la primera grieta. En la partida de prueba del jefe final, que empieza en el
      // minuto 30 sin pasar por las grietas, con un Nexo entero (y la quinta, si la tiene, suelta). En la de la búsqueda de
      // las bolas (?bolas), también, con su build entera: tres ataques y el Impulso, al máximo (bqPruebaBuild, js/bolas.js)
      const P0 = this.P, build = this.pruebaBolas && this.bqPruebaBuild ? this.bqPruebaBuild() : null;
      P0.nexos = build && build.length ? [{ t: build, cap: SS.MAX_SLOTS }] : this.prueba ? [{ t: P0.owned.slice(0, SS.MAX_SLOTS), cap: SS.MAX_SLOTS }] : [];
      P0.nxA = P0.nexos.length ? 0 : -1; P0.nxB = 0;
      P0.suelta = P0.owned.find((a) => !this.nexoIn_(a)) || null;
      this.nexoSync();
      for (const a of P0.owned) if (!P0.attacks.includes(a)) a.t = null;
      if (SS.preloadAttackArt) SS.preloadAttackArt(); // los diseños de las técnicas, listos antes de lanzarlas (js/attacks.js)
      if (SS.warmJutsuArt) for (const a of this.P.owned) SS.warmJutsuArt(a.id); // (y los de las de inicio, ya descodificados)
      // Objeto inicial (Entrenamiento, 10-12-2026): el objeto de la Tienda que ha gastado al empezar (cfg.special, de
      // Save.useStartObj): empieza con esa habilidad especial ya puesta, como si se la hubiera ganado a un jefe de grieta
      // (y el siguiente jefe le ofrece cambiarla, como siempre: grantSpecial)
      if (this.cfg.special && SS.SPECIALS && SS.SPECIALS[this.cfg.special]) this.P.special = this.cfg.special;
      // Segundo y Tercer objeto (Entrenamiento, 10-12-2026, a petición): un hueco más cada uno para las habilidades
      // especiales. Empiezan vacíos: se llenan con las que gane durante la partida (grantSpecial; P.extras). Desde el
      // 12-12-2026 (a petición), con el tope de la dificultad (dif.objetos: 1 en Normal, 2 en Difícil, 3 en Pesadilla;
      // el Desafío semanal, en Normal, con 1)
      this.P.slots = Math.max(1, Math.min(1 + (SS.extraObjs ? SS.extraObjs(tr) : 0), this.dif.objetos || 3));
      this.recalc(true);
      this.P.hp = this.P.hpMax;
      this.P.rerolls = 1 + (this.S.reroll || 0);
    }
    // experiencia para pasar del nivel l al siguiente (XP_CURVE: a + b × l + c × l²; del 21-11 al 14-12-2026, más llana,
    // 10 + 10 × l + 0,08 × l²; desde el 14-12-2026, barata al principio y cada vez más cara: en partidas simuladas con
    // Naruto entrenado, nivel ~7 al minuto 1, ~21 al 5, ~42 al 10, ~83 al 20; antes, 2, 12, 30 y 95)
    // Desde el 17-12-2026, además, ×XP_DECENA por cada decena de niveles (l / 10, redondeado hacia abajo)
    xpNeed(l) {
      return Math.round((XP_CURVE[0] + XP_CURVE[1] * l + XP_CURVE[2] * l * l) * Math.pow(XP_DECENA, Math.floor(l / 10)));
    }
    // Recalcula todas las estadísticas (personaje + rango + su entrenamiento + equipo + pasivas + habilidad especial). El
    // entrenamiento es el de este personaje (el de su ficha en la cuenta: cada uno tiene el suyo)
    recalc(first) {
      const P = this.P, ch = P.ch, b = ch.stats, add = {};
      const put = (s, m = 1) => { for (const k in s) add[k] = (add[k] || 0) + s[k] * m; };
      const tr = (this.cs && this.cs.training) || {};
      for (const t of SS.TRAINING) { const l = tr[t.id] || 0; if (l && t.s) put(t.s, l); } // (su Entrenamiento: SS.TRAINING, js/data/progression.js)
      for (const pid in P.passives) { const pp = SS.PASSIVES[pid], l = P.passives[pid]; put(pp.s, l); if (pp.top && l >= pp.max) put(pp.top); }
      for (const k of this.spIds()) put(SS.SPECIALS[k].s); // sus habilidades especiales (con el Segundo y el Tercer objeto, varias)
      // sus técnicas pasivas (11-12-2026: Impulso, Robustez, Concentración y Frenesí; js/data/jutsus.js): las que lleve
      // activas en el Nexo y, fuera de él, mientras les queden cargas (tecTick): lo de su nivel, tenga las cargas que tenga
      // (las cargas solo hacen que dure). Todo se suma con lo demás de la misma estadística
      for (const a of P.owned) { const T = SS.TEC_PASIVAS && SS.isTecPasiva(a.id) && SS.TEC_PASIVAS[a.id]; if (T && this.tecOn(a)) put(T.s, a.lvl); }
      // sus estadísticas permanentes: las de su ficha con el rango (+7 % de vida, Ataque y Ataque Mágico cada uno) y su
      // voluntad (09-12-2026: sube una y baja otra; SS.willBase, js/data/voluntades.js). Todo lo demás va encima
      const rk = 1 + P.rank * SS.RANK_BONUS;
      const W = SS.willBase ? SS.willBase(P.charId, P.rank, P.will) : { hp: b.hp * rk, spd: b.spd || 1, atk: (b.atk || 1) * rk, matk: (b.matk || 1) * rk, dmg: ((b.atk || 1) + (b.matk || 1)) / 2 * rk, armor: b.armor || 0, regen: b.regen || 0, crit: b.crit || 0.05 };
      const S = {};
      // (hp: vida en puntos, la Vitalidad del Entrenamiento desde el 16-12-2026, +3 por nivel: se suma a la de su ficha
      // antes de los porcentajes, como si la tuviera de serie)
      S.hpMax = Math.round((W.hp + (add.hp || 0)) * (1 + (add.hpPct || 0)));
      // Ataque y Ataque Mágico (11-12-2026, js/data/categorias.js): el daño de las técnicas Físicas (atk) y el de las Mágicas
      // (matk). Lo que daba más daño (la Potencia, las habilidades especiales, el Entrenamiento: add.dmg) sube los dos; el
      // Frenesí, solo el Ataque (add.atk), y la Concentración, solo el Ataque Mágico (add.matk). Todo se suma, no se
      // multiplica. dmg: el Daño de antes (la media de los dos de su ficha, con lo que sube los dos), para lo que hace daño
      // sin ser una técnica (Rika, Nero, Zeus…; sin Frenesí ni Concentración, que solo valen para su categoría)
      S.atk = W.atk * (1 + (add.dmg || 0) + (add.atk || 0));
      S.matk = W.matk * (1 + (add.dmg || 0) + (add.matk || 0));
      S.dmg = W.dmg * (1 + (add.dmg || 0));
      S.spd = BASE_SPD * W.spd * Math.max(0.4, 1 + (add.spd || 0));
      S.armor = W.armor + (add.armor || 0);
      // red: −% de daño en cada golpe de la Armadura de la partida (17-12-2026: −6 % por nivel, hasta −72 %), con la
      // armadura de su ficha (hurtPlayer)
      S.red = Math.min(0.8, add.red || 0);
      // velocidad de casteo (cast: Manto del Kyubi…; Manos ágiles de la partida hasta el 17-12-2026): divide la recarga
      // de las técnicas. cdr: lo que se le quita a esa recarga, aparte
      // (−10 % de los Seis Ojos, 10-12-2026: la recarga × 0,9, sea cual sea la velocidad de casteo)
      // (Manos ágiles de la partida, desde el 17-12-2026: −8 % de recarga por nivel, add.recarga, hasta −80 %; multiplica
      // también, aparte de los demás. Hasta entonces, +20 % de velocidad de casteo, add.cast)
      S.cast = (1 + (add.cast || 0)) / (1 - Math.min(0.5, add.cdr || 0)) / (1 - Math.min(0.8, add.recarga || 0));
      S.area = (b.area || 1) * (1 + (add.area || 0));
      S.crit = W.crit + (add.crit || 0);
      S.regen = W.regen + (add.regen || 0);
      S.magnet = add.magnetAll ? Infinity : BASE_MAG * (b.magnet || 1) * (1 + (add.magnet || 0)); // Imán al máximo: todo, a cualquier distancia
      S.xp = 1 + (add.xp || 0);
      S.reroll = add.reroll || 0;
      // (09-12-2026, del Entrenamiento: SS.TRAINING) critDmg: lo que suma al ×1,5 de los críticos (Destello Negro) ·
      // dodge: probabilidad de esquivar un golpe (Ultra Instinto) · fortuna: +% de ShuriKoins al acabar (Codicia de Nami)
      S.critDmg = add.critDmg || 0;
      S.projSpd = 1 + (add.projSpd || 0); // velocidad de los proyectiles de las técnicas (Sylph, 10-12-2026; ver addProj)
      S.pierce = add.pierce || 0; // enemigos de más que atraviesan los proyectiles que se paran al dar (Unión Diabólica; addProj)
      S.dodge = Math.min(0.5, add.dodge || 0);
      S.fortuna = add.fortuna || 0;
      S.llaves = add.llaves || 0; // (Cerrajero, 16-12-2026: las llaves de la Tienda caen más a menudo; rollKey)
      // dmgIn: menos daño recibido en cada golpe, después de la armadura (la Arena Protectora de Gaara; 10-12-2026; y la
      // técnica pasiva Robustez, 11-12-2026); vuln, más (el Dedo de Sukuna: entonces dmgIn queda en negativo)
      S.dmgIn = Math.min(0.6, (add.dmgIn || 0) - (add.vuln || 0));
      // (hasta el 02-12-2026 había más, que nada daba ya: vida fija, recarga, daño crítico, suerte, proyectiles extra,
      // duración, esquiva, espinas, robo de vida, revivir y la reducción de daño de las evoluciones y las mejoras temporales)
      // Su habilidad pasiva (09-12-2026, js/data/pasivas.js), lo que es fijo: multiplica lo de arriba (+20 % de vida =
      // ×1,2) y suma puntos de crítico y de esquiva (la de solo unos tipos de golpe, en hurtPlayer). regen: un tanto por
      // uno de la vida máxima por segundo. gold y luck: ShuriKoins de más (endRun) y suerte (más objetos y llaves)
      if (this.pas) {
        const ps = (k) => this.pasSum(k);
        S.hpMax = Math.round(S.hpMax * (1 + ps('hp')));
        S.spd *= 1 + ps('spd');
        S.xp *= 1 + ps('xp');
        S.magnet *= 1 + ps('magnet');
        S.crit += ps('crit');
        S.dodge = Math.min(0.5, S.dodge + this.pasSum('dodge', (f) => !f.from));
        S.regen += S.hpMax * ps('regen');
        S.gold = ps('gold'); S.luck = ps('luck');
      }
      // Prestigio, Voluntad legendaria (16-12-2026, js/data/prestigio.js): +0,4 % por cada prestigio de este personaje
      // (hasta 50; los de los demás no cuentan), en las seis estadísticas: vida máxima, velocidad, daño (Ataque y Ataque
      // Mágico), armadura y vida por segundo, multiplicando; y el crítico, +0,4 puntos (como Puntos Vitales). No en el
      // Desafío semanal (el personaje va prestado y sin mejoras)
      const pc = !this.reto && SS.prestBonus && this.save && this.save.chars ? this.save.chars[this.cfg.charId] : null;
      const pb = pc && pc.prest ? SS.prestBonus(pc.prest.n) : 0;
      if (pb) {
        S.hpMax = Math.round(S.hpMax * (1 + pb)); S.spd *= 1 + pb;
        S.atk *= 1 + pb; S.matk *= 1 + pb; S.dmg *= 1 + pb;
        S.armor *= 1 + pb; S.regen *= 1 + pb; S.crit += pb;
      }
      // (la regla Cañón de cristal del Desafío semanal: más daño y menos vida)
      if (this.regla.hp) S.hpMax = Math.max(1, Math.round(S.hpMax * this.regla.hp));
      if (this.regla.dmg) { S.dmg *= this.regla.dmg; S.atk *= this.regla.dmg; S.matk *= this.regla.dmg; }
      S.crit = Math.min(1, S.crit); // (el crítico nunca pasa del 100 %: regla de las voluntades)
      // (los debilitamientos de la etapa 3 de la búsqueda de las bolas de dragón, js/bolas.js: menos velocidad, más daño
      // recibido, menos daño y menos regeneración; spdBase, la velocidad sin ellos, para Shenron)
      S.spdBase = S.spd;
      const DB = this.bqDebilK ? this.bqDebilK() : null;
      if (DB) { S.spd *= DB.spd; S.dmgIn -= DB.dmgIn; S.dmg *= DB.dmg; S.atk *= DB.dmg; S.matk *= DB.dmg; S.regen *= DB.cura; }
      S.spdK = S.spd / BASE_SPD; // (la velocidad en tanto por uno, como en la ficha: la pausa, 11-12-2026)
      const old = this.S;
      this.S = S;
      P.hpMax = S.hpMax;
      if (!first && old && S.hpMax > old.hpMax) P.hp += S.hpMax - old.hpMax;
      P.hp = Math.min(P.hp, P.hpMax);
    }

    // ================= HABILIDAD PASIVA DEL PERSONAJE =================
    // (09-12-2026, a petición; los datos y el formato de cada efecto, en js/data/pasivas.js.) Una por personaje, siempre
    // activa, sin niveles ni efectos visuales. this.pas: sus efectos por lo que mejoran ({ dmg: [efectos], cast: […] });
    // null si no tiene. Lo fijo va en recalc; lo demás, en el momento: al golpear (pasDmg, pasCritDmg), al lanzar una
    // técnica (pasCast, desde js/attacks.js), al recibir daño (hurtPlayer), al curarse (heal), al caer (pasRevive)…
    pasInit() {
      const pv = SS.pasivaOf ? SS.pasivaOf(this.cfg.charId) : null, M = {};
      for (const f of (pv && pv.fx) || []) (M[f.k] || (M[f.k] = [])).push(f);
      this.pas = pv ? M : null; this.pasName = pv ? pv.name : '';
    }
    // lo que suman sus efectos k que cumplen ok(f) (sin ok, todos)
    pasSum(k, ok) { const L = this.pas && this.pas[k]; if (!L) return 0; let s = 0; for (const f of L) if (!ok || ok(f)) s += f.v; return s; }
    // ¿se cumple lo que pide el efecto f de la vida del personaje (hp) y del tiempo sin recibir daño (calm: al menos esos
    // segundos; hurt: como mucho esos segundos desde el último daño)?
    pasHp(f) {
      if (!f.hp && !f.calm && !f.hurt) return true;
      const P = this.P, k = P.hp / P.hpMax, since = this.time - P.lastHurt;
      if (f.hp === 'low' ? !(k < 1 / 3) : f.hp === 'half' ? !(k < 0.5) : f.hp === 'over50' ? !(k > 0.5) : f.hp === 'over80' ? !(k > 0.8) : false) return false;
      return (!f.calm || since >= f.calm) && (!f.hurt || since <= f.hurt);
    }
    // ¿se cumple lo que pide el efecto f del enemigo e (vs, vsTipo)? Antes de restarle el golpe. El jefe final, con su vida
    // infinita, nunca está «con la vida completa», «con más del 75 %» ni «con menos del 30 %»
    pasVs(f, e) {
      if (f.vsTipo && !(e.tipos || []).some((t) => f.vsTipo.includes(t))) return false;
      if (!f.vs) return true;
      const fin = isFinite(e.hpMax) && e.hpMax > 0, k = fin ? e.hp / e.hpMax : 1, P = this.P;
      switch (f.vs) {
        case 'big': return !!(e.elite || e.boss);
        case 'boss': return !!e.boss;
        case 'normal': return !e.elite && !e.boss;
        case 'near': return Math.hypot(e.x - P.x, e.y - P.y) - (e.r || 0) < SS.PAS_NEAR;
        case 'far': return Math.hypot(e.x - P.x, e.y - P.y) - (e.r || 0) > SS.PAS_FAR;
        case 'over75': return fin && k > 0.75;
        case 'under50': return fin && k < 0.5;
        case 'full': return fin && e.hp >= e.hpMax;
        case 'under30': return fin && k < 0.3;
        case 'under25': return fin && k < 0.25;
        case 'held': return e.held > this.time;
        case 'slowed': return e.held > this.time || this.world.slowAt(e.x, e.y) < 1; // (el agua los frena)
        case 'dot': return e.burnT > this.time || e.dotT > this.time; // (quemaduras, o un golpe de daño continuo hace poco: hitEnemy)
      }
      return false;
    }
    // lo que cuenta un efecto «por cada…» (per): los tipos de ataque distintos que lleva (perfiles de js/attacks.js; se
    // recuentan al conseguir otra técnica: en partida solo se añaden) o los escalones de dificultad superados (wave: uno
    // cada WAVE_T s)
    pasPer(per) {
      if (per === 'wave') return Math.max(0, this.wave() - 1);
      const P = this.P;
      // (las activas: con el Nexo Dimensional cambian sin que cambie cuántas son, así que la clave son sus ids)
      const key = P.attacks.map((a) => a.id).join();
      if (P._profKey !== key) { const s = new Set(); for (const a of P.attacks) { const J = SS.JUTSU[a.id]; if (J && J.prof) s.add(J.prof); } P._profKey = key; P._profN = s.size; }
      return P._profN;
    }
    // Cuánto multiplica la pasiva un golpe a e (tp: el tipo del golpe; tm: su multiplicador de la tabla de tipos; o: el de
    // hitEnemy, con src, la técnica, y dot, si es daño continuo)
    pasDmg(e, tp, tm, o) {
      const L = this.pas && this.pas.dmg; if (!L) return 1;
      let s = 0;
      for (const f of L) {
        if ((f.tipo && !f.tipo.includes(tp)) || (f.dot && !o.dot) || (f.weak && !(tm < 1))) continue;
        if (f.prof) { const J = SS.JUTSU && SS.JUTSU[o.src]; if (!J || !f.prof.includes(J.prof)) continue; }
        if (!this.pasHp(f) || !this.pasVs(f, e)) continue;
        s += f.per ? Math.min(f.max || Infinity, f.v * this.pasPer(f.per)) : f.v;
      }
      return 1 + s;
    }
    // lo que suma la pasiva al ×1,5 de un crítico de tipo tp
    pasCritDmg(tp) { return this.pasSum('critDmg', (f) => (!f.tipo || f.tipo.includes(tp)) && this.pasHp(f)); }
    // Al lanzar la técnica J (js/attacks.js → SS.Weapons, con sus estadísticas s ya calculadas): la velocidad de
    // lanzamiento, el área, el alcance, la duración y la fuerza de atracción de la pasiva, si le tocan (por su tipo, su
    // tipo de ataque, si inmoviliza o hace daño continuo, o la vida del personaje ahora). El daño va aparte, al golpear
    pasCast(s, J) {
      const M = this.pas; if (!M || !J) return s;
      const pr = J.prof, ctl = pr === 'zona' || (pr === 'trampa' && !!(J.art && J.art.trap && J.art.trap.hold)), dot = pr === 'trampa' || pr === 'zona' || s.burn > 0;
      const ok = (f) => (!f.tipo || f.tipo.includes(J.tipo)) && (!f.prof || f.prof.includes(pr)) && (!f.ctl || ctl) && (!f.dot || dot) && this.pasHp(f);
      let k;
      if (M.cast && (k = this.pasSum('cast', ok))) s.cd = Math.max(0.05, s.cd / (1 + k));
      if (M.area && (k = this.pasSum('area', ok))) { if (s.r) s.r *= 1 + k; if (s.w) s.w *= 1 + k; s.areaK = 1 + k; }
      if (M.range && (k = this.pasSum('range', ok))) for (const n of PAS_RANGE[pr] || []) if (s[n]) s[n] *= 1 + k;
      if (M.dur && (k = this.pasSum('dur', ok))) { if (s.dur) s.dur *= 1 + k; if (s.burn) s.burn *= 1 + k; }
      if (M.pull && s.pull && (k = this.pasSum('pull', ok))) s.pull *= 1 + k;
      return s;
    }
    // Inmortalidad y Milagro de Nanika (revive): al recibir daño letal vuelve con v × su vida máxima, una vez por partida
    // (no ante el mordisco o el contacto del jefe final: ver hurtPlayer). Salta el nombre de la pasiva, en verde
    pasRevive() {
      const P = this.P, v = this.pasSum('revive'); if (!v || P.revived) return false;
      P.revived = true; P.hp = Math.max(1, Math.round(P.hpMax * v)); P.inv = Math.max(P.inv, 1);
      this.num(P.x, P.y - 52, this.pasName, '#7aff8a', true);
      return true;
    }
    // (El Kawarimi, un dash con un instante de invulnerabilidad con Espacio/Shift o su botón, se quitó el 20-11-2026: el
    // dash ya no es de todos. P.dashT, P.dvx y P.dvy sirven para el empujón de la onda de los jefes, que lo desplaza, y
    // para el dash de la habilidad especial que lo trae, el Super Saiyan: dash(), abajo.)
    // Dash de la habilidad especial que lo tiene (SS.SPECIALS[id].dash: recarga cd s, recorre dist px en time s): sale
    // disparado hacia donde se mueve (quieto, hacia donde mira), sin recibir daño mientras dura, dejando una estela de
    // fantasmas (DASH_GHOST); los edificios y objetos le paran. Con Espacio / Mayús o el botón «Dash» (#btn-dash)
    dash() {
      const P = this.P, sp = this.spWith('dash'), D = sp && sp.dash;
      if (!D || this.paused || this.over || P.hp <= 0 || P.dashCd > 0 || P.dashT > 0 || P.warp || P.sinDash) return; // (ni en mitad de un teletransporte encadenado; sinDash: el Juicio Final, js/juicio.js)
      let dx = this.moveX || 0, dy = this.moveY || 0;
      const L = Math.hypot(dx, dy);
      if (L > 0.1) { dx /= L; dy /= L; }
      else if (P.look !== undefined) { const a = (P.look * Math.PI) / 4; dx = Math.sin(a); dy = -Math.cos(a); } // (look: 0 arriba, en el sentido del reloj)
      else { dx = P.face; dy = 0; }
      const v = D.dist / D.time;
      P.dashT = D.time; P.sDashT = D.time; P.dvx = dx * v; P.dvy = dy * v; P.dashCd = D.cd; P.ghostT = 0;
      P.inv = Math.max(P.inv, D.time + 0.05);
      if (Math.abs(dx) > 0.1) P.face = dx > 0 ? 1 : -1;
      this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 4, r1: 26, c: sp.color, life: 0.3 });
      SS.Audio && SS.Audio.sfx('dash');
    }
    // Nero (habilidad especial Ayuda de Nero, pet; NERO): this.nero = { x, y (su sombra en el suelo), alt (altura), t,
    // tg (contra quién se lanza), dx, dy (hacia dónde), left (lo que le queda de pasada), cd, face, hits }. Sin la
    // habilidad, no está. Acompaña al personaje a su espalda; cada every s, si hay un enemigo (o cofre) a menos de range
    // px del personaje, se lanza contra él, lo atraviesa (y a todos los que pilla por el camino) y vuelve
    updateNero(dt) {
      const P = this.P, sp = this.spWith('pet');
      if (!sp || sp.pet !== 'nero' || P.hp <= 0) { if (!sp || sp.pet !== 'nero') this.nero = null; return; }
      const C = NERO, fx = P.x - P.face * C.follow[0], fy = P.y + C.follow[1];
      let N = this.nero;
      if (!N || Math.hypot(N.x - P.x, N.y - P.y) > 420) N = this.nero = { x: fx, y: fy, alt: C.alt, t: 0, tg: null, dx: 0, dy: 0, left: 0, cd: 0.5, face: P.face, hits: new Map() };
      N.t += dt; N.cd -= dt;
      if (N.tg && (N.tg.dead || N.tg.hp <= 0)) N.tg = null;
      if (!N.tg && N.left <= 0 && N.cd <= 0) {
        const e = this.nearest(P.x, P.y, C.range);
        if (e) { N.tg = e; N.cd = C.every; }
      }
      if (N.tg || N.left > 0) {
        // lanzándose: hacia el objetivo (sigue su posición) y, al alcanzarlo, over px más en esa dirección
        if (N.tg) {
          const dx = N.tg.x - N.x, dy = N.tg.y - 4 - N.y, d = Math.hypot(dx, dy);
          if (d > 0.01) { N.dx = dx / d; N.dy = dy / d; }
          if (d < C.speed * dt + 2) { N.tg = null; N.left = C.over; }
        }
        const step = C.speed * dt;
        N.x += N.dx * step; N.y += N.dy * step; if (!N.tg) N.left -= step;
        if (Math.abs(N.dx) > 0.2) N.face = N.dx > 0 ? 1 : -1;
        N.alt += (C.dive - N.alt) * Math.min(1, dt * 10);
        // daña a los que atraviesa (desde el 17-12-2026, solo los que se ven desde el personaje: no a través de un muro)
        for (const e of this.enemiesIn(N.x, N.y, C.r)) {
          if ((N.hits.get(e) || 0) > this.time || !this.vista(P.x, P.y, e.x, e.y)) continue;
          N.hits.set(e, this.time + C.hitCd);
          this.hitEnemy(e, C.dmg * this.S.dmg, { src: 'nero' });
        }
        if (N.hits.size > 60) for (const [e, t] of N.hits) if (t < this.time) N.hits.delete(e);
      } else {
        // a la espalda del personaje, siguiéndole con suavidad
        const k = Math.min(1, dt * 7);
        N.x += (fx - N.x) * k; N.y += (fy - N.y) * k;
        N.alt += (C.alt - N.alt) * Math.min(1, dt * 6);
        N.face = P.face;
      }
    }
    // Clones del Kage Bunshin (habilidad especial con clones; KAGE): this.clones = [{ x, y, side (-1 izquierda, 1
    // derecha), id (su técnica: una de P.attacks), t (lo que falta para lanzarla) }]. Sin la habilidad, no están (al
    // ponérsela o quitársela, una nube de humo donde aparecen o desaparecen). Cada uno lanza una sola técnica de la
    // build, elegida al azar al aparecer: si puede, distinta de la del otro; si la build aún no tiene bastantes y les
    // toca la misma (o ninguna), el que la comparte elige otra en cuanto haya una que no lleve nadie. La lanza desde su
    // sitio, a su nivel, con clones.dmg × el daño y clones.cast × la velocidad de casteo del personaje
    // (SS.Weapons.castFrom); su daño se apunta a «Kage Bunshin» (bunshin) en los resultados
    updateClones(dt) {
      const P = this.P, sp = this.spWith('clones'), C = sp && sp.clones;
      const puff = (c) => this.addFx({ type: 'smoke', x: c.x, y: c.y - 14, life: 0.45, size: 1.1 });
      if (!C) { if (this.clones) { for (const c of this.clones) puff(c); this.clones = null; } return; }
      if (!this.clones) {
        this.clones = [];
        for (let i = 0; i < C.n; i++) { const side = i % 2 ? 1 : -1, c = { side, x: P.x + side * KAGE.dx * (1 + Math.floor(i / 2)), y: P.y + KAGE.dy, id: null, t: rand(0.4, 0.9) }; this.clones.push(c); puff(c); }
        SS.Audio && SS.Audio.sfx('dash');
      }
      const ids = P.attacks.map((a) => a.id).filter((id) => SS.JUTSU[id] && SS.JUTSU[id].prof); // (las técnicas pasivas no se lanzan)
      this.clones.forEach((c, i) => {
        // su técnica: al azar entre las que no lleva otro clon (si no queda ninguna, cualquiera)
        const others = this.clones.filter((o) => o !== c).map((o) => o.id), free = ids.filter((id) => !others.includes(id));
        if (ids.length && (!c.id || !ids.includes(c.id) || (others.includes(c.id) && free.length && i > 0))) { const pool = free.length ? free : ids; c.id = pool[Math.floor(Math.random() * pool.length)]; }
        // a la espalda del personaje, a su lado
        const tx = P.x + c.side * KAGE.dx * (1 + Math.floor(i / 2)), ty = P.y + KAGE.dy, k = 1 - Math.exp(-dt * KAGE.follow);
        if (Math.hypot(tx - c.x, ty - c.y) > 200) { c.x = tx; c.y = ty; } else { c.x += (tx - c.x) * k; c.y += (ty - c.y) * k; }
        if (P.hp <= 0 || this.over || !SS.Weapons || !SS.Weapons.castFrom) return;
        const a = c.id && P.attacks.find((x) => x.id === c.id); if (!a) return;
        c.t -= dt; if (c.t > 0) return;
        c.t = SS.Weapons.castFrom(this, a, c, C.dmg, C.cast, 'bunshin');
      });
    }
    // el borde de chakra de los clones (KAGE.outline), en px de lienzo: como el de los enemigos (foeOutline)
    kageOutline(rs) {
      const O = KAGE.outline, k = '_kol' + rs;
      return this[k] || (this[k] = { c: O.c, w: Math.max(1, Math.round(rs * O.w)), a: O.a });
    }
    // Nero: su sombra en el suelo y, encima (a su altura, subiendo y bajando), su vuelo; mira hacia donde va (el dibujo
    // mira de frente con la cola a la derecha: hacia la derecha se refleja, para que la cola quede detrás)
    drawNero(ctx, N, cx, cy) {
      const C = NERO, im = C.img; if (!(im.complete && im.naturalWidth)) return;
      const x = N.x - cx, y = N.y - cy, a = N.alt + Math.sin(N.t * 4) * C.bob, S = C.size;
      ctx.save();
      ctx.globalAlpha = 0.22; ctx.fillStyle = '#000000'; ctx.beginPath(); ctx.ellipse(x, y, 6, 2, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
      const f = Math.floor(N.t * C.fps) % C.n, c = FX.pixCell(C, f, (this.rs * S) / C.cell);
      ctx.translate(x, y - a); if (N.face > 0) ctx.scale(-1, 1);
      ctx.drawImage(c, -S / 2, -S / 2, S, S);
      ctx.restore();
    }
    // ---- Hacia dónde mira el personaje ----
    // Al lanzar una técnica a distancia, hacia donde la lanza, y lo mantiene AIM_HOLD s (o lo que dure, como el rayo del
    // Ataque distante en línea) aunque se mueva hacia el otro lado (aim). El resto del tiempo, hacia donde se mueve.
    // Mientras está bloqueado, moverse no le hace girarse.
    // P.face: izquierda o derecha (las animaciones, dibujadas de lado) · P.look: una de las 8 direcciones (look8), con la
    // que se dibuja si su animación está en 8 direcciones (dirAnims)
    facingLocked() { const P = this.P; return !!P.act || P.aimT > 0; }
    // Una técnica a distancia lanzada hacia (x, y) (px del mundo): se gira hacia allí durante `hold` s. Si está haciendo
    // el gesto de lanzar otra (castGesture), se gira al acabarlo, si aún dura
    aim(x, y, hold = AIM_HOLD) {
      const P = this.P, dx = x - P.x, dy = y - P.y; if (Math.hypot(dx, dy) < 2) return;
      P.aimFace = Math.abs(dx) >= 2 ? (dx > 0 ? 1 : -1) : P.face; P.aimLook = look8(dx, dy); P.aimT = Math.max(P.aimT || 0, hold);
      if (!P.act) { P.face = P.aimFace; P.look = P.aimLook; }
    }
    // Gesto al lanzar una técnica (las que lo piden: `gesture` en su perfil de js/attacks.js), hacia donde la lanza (aim
    // ya le ha girado): un puñetazo al aire (su animación punch, sin golpe ni efectos). Se puede seguir moviendo. No
    // interrumpe otro gesto ni un empujón. P.act = { a: la animación, t: su tiempo }
    castGesture() {
      const P = this.P, a = P.set && P.set.anims && P.set.anims.punch;
      if (!a || P.act || P.dashT > 0 || P.hp <= 0) return;
      P.act = { a, t: Math.max(0, (a.hit || 0) / a.fps - CAST_LEAD) };
    }
    // Evento de la animación del personaje, colocado en el mundo respecto a sus pies: temblor de cámara (shake) y, si lo
    // pide, un anillo que se expande (ring: color; ringR radio, ringW grosor). En una animación en 8 direcciones
    // (dirAnims), lo que en la hoja de lado va «delante» (x) va en la dirección en la que mira
    spawnEv(ev, a) {
      const P = this.P, p = a ? SS.Anim.evPos(P.set, a, ev) : { x: ev.x || 0, y: ev.y || 0 };
      let x = P.x + P.face * p.x, y = P.y + p.y;
      if (a && a.dirs) {
        const ang = ((P.look * 45 - 90) * Math.PI) / 180;
        x = P.x + p.x * Math.cos(ang); y = P.y + p.y + p.x * Math.sin(ang);
      }
      if (ev.ring) this.addFx({ type: 'ring', x, y, r0: 4, r1: ev.ringR || 50, c: ev.ring, w: ev.ringW || 2, life: ev.life || 0.4 });
      if (ev.shake) this.cam.shake = Math.max(this.cam.shake, ev.shake);
    }
    // (El definitivo, con su carga de chakra, y los ataques básicos cuerpo a cuerpo se quitaron el 02-12-2026)

    // ================= BUCLE =================
    frame(ts) {
      if (!this.running) return;
      // Límite de FPS (Ajustes → Gráficos: fpsCap; 0, sin límite): con la pantalla a más hercios, se salta los fotogramas
      // que llegan antes de tiempo (con medio ms de margen; si se queda muy atrás, no intenta recuperarlos)
      const cap = +this.save.settings.fpsCap || 0;
      if (cap > 0) {
        const step = 1000 / cap;
        if (ts < this.nextAt - 0.5) { requestAnimationFrame((t) => this.frame(t)); return; }
        this.nextAt = Math.max(this.nextAt + step, ts + step * 0.5);
      }
      const dt = Math.min(0.25, Math.max(0, (ts - this.last) / 1000));
      this.last = ts;
      this.padTick(); // (el mando, también con la partida en pausa: maneja sus ventanas)
      // FPS de verdad (los fotogramas que se pintan): para el contador (SS.Perf) y, en calidad Auto, para bajar un
      // escalón si va a menos de 40 durante 4 s seguidos (no con la partida en pausa)
      this.fpsN++; this.fpsT += dt;
      if (this.fpsT >= 0.5) {
        const fps = this.fpsN / this.fpsT; this.fpsN = 0; this.fpsT = 0;
        if (SS.Perf) SS.Perf.gameFps(fps);
        if (this.qAuto && !this.paused && !this.over && fps < 40 && (!cap || cap > 45)) {
          if ((this.slowT += 0.5) >= 4) { this.slowT = 0; const i = QORDER.indexOf(this.qKey); if (i < QORDER.length - 1) { this.qKey = QORDER[i + 1]; this.Q = SS.QUALITY[this.qKey]; this.resize(); } }
        } else this.slowT = 0;
      }
      this.realTime += dt;
      // Subpasos fijos: el tiempo de juego sigue al real aunque el navegador baje los FPS
      let acc = dt;
      while (acc > 0.0001) {
        const st = Math.min(0.034, acc);
        acc -= st;
        if (!this.paused && !this.over) this.update(st * (this.slowmo ? 0.35 : 1));
        else if (this.over) { this.updateEnd(st); this.updateFx(st); }
      }
      this.render();
      this.cfg.ui.hud(this, dt);
      requestAnimationFrame((t) => this.frame(t));
    }
    update(dt) {
      // durante la cinemática del jefe final, el resto de la partida se queda quieto (ver updateCine)
      if (this.cine) { this.updateCine(dt); return; }
      // (y durante la reunión de las siete bolas de dragón, igual: ver bqReunion en js/bolas.js)
      if (this.reunion) { this.bqReunion(dt); return; }
      if (this.bars > 0) this.bars = Math.max(0, this.bars - dt * 1.6); // (sus franjas negras se van al acabar)
      this.time += dt;
      this.misTick();
      if (this.fade && (this.fade.t += dt) >= this.fade.dur) this.fade = null;
      this.warmNext();
      if (this.slowmo) { this.slowmo -= dt / 0.35; if (this.slowmo <= 0) this.slowmo = 0; }
      this.updateTime(dt);
      if (this.bq) this.bqTick(dt); // (la búsqueda de las bolas de dragón: js/bolas.js)
      this.updateFoes(dt);
      this.updatePlayer(dt);
      this.tecTick(dt);
      this.buildGrid();
      this.updateNero(dt);
      this.updateClones(dt);
      this.updateEnemies(dt);
      if (this.boss) this.updateBoss(dt);
      if (this.dyingBoss) { const d = this.dyingBoss; d.deadT += dt; d.flash = Math.max(0, d.flash - dt); if (d.deadT > d.deadDur) { this.dyingBoss = null; this.freeBoss(d); } }
      if (this.jefesX.length) for (const e of this.jefesX.slice()) if (!e.dead) this.updateBoss(dt, e);
      for (let i = this.muertosX.length - 1; i >= 0; i--) { const d = this.muertosX[i]; d.deadT += dt; d.flash = Math.max(0, d.flash - dt); if (d.deadT > d.deadDur) { this.muertosX.splice(i, 1); this.freeBoss(d); } }
      // (lo que queda en marcha de los ataques de los jefes, aunque ya no haya jefe que lo mueva: js/jefes-grieta.js; y los
      // efectos de pixelfx que faltan por hornear, poco a poco: js/pfx.js)
      if (this.gjFx && this.gjFx.length && this.gjPaso !== this.time) { this.gjPaso = this.time; this.gjTick(dt); }
      if (SS.PFX) SS.PFX.paso(this.pfxMs || 3);
      if (this.finalBoss && !this.inRift) this.updateFinal(dt);
      if (SS.Weapons) SS.Weapons.update(this, dt); // técnicas del jugador (perfiles de ataque: js/attacks.js)
      this.updateProj(dt);
      this.updateEProj(dt);
      this.updateTele(dt);
      this.updateZonas(dt);
      this.updatePicks(dt);
      this.updateChests(dt);
      this.updateBreakables(dt);
      this.updatePortal(dt);
      this.updateFx(dt);
      // los golpes fuertes (explosiones, golpes de jefe: temblor de 7 o más) también hacen vibrar el mando, una vez cada uno
      if (this.pad && SS.Input) { if (this.cam.shake >= 7 && !this.rumbled) { this.rumbled = true; SS.Input.vibrate(this.save.settings, 0.8, 0.6, 220); } else if (this.cam.shake < 3) this.rumbled = false; }
      this.cam.shake = Math.max(0, this.cam.shake - dt * 20);
      this.flashT = Math.max(0, this.flashT - dt);
      if (this.queue > 0 && !this.paused && this.P.hp > 0) { this.queue--; this.levelUp(); }
    }
    updatePlayer(dt) {
      const P = this.P, S = this.S, pd = this.pad;
      let mx = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0), my = (this.held('down') ? 1 : 0) - (this.held('up') ? 1 : 0);
      if (pd && (pd.mx || pd.my)) { mx = pd.mx; my = pd.my; } // mando: joystick izquierdo (con su inclinación) o cruceta
      if (this.joy.on) { mx = this.joy.x; my = this.joy.y; }
      const L = Math.hypot(mx, my);
      if (L > 1) { mx /= L; my /= L; }
      this.moveX = mx; this.moveY = my;
      P.inv = Math.max(0, P.inv - dt); P.actT = Math.max(0, P.actT - dt); P.hitT = Math.max(0, P.hitT - dt);
      // dash de la habilidad especial: su recarga y, mientras dura, su estela de fantasmas (ver dash)
      P.dashCd = Math.max(0, P.dashCd - dt);
      // la recarga de las habilidades especiales (el bloqueo de la Arena Protectora de Gaara, la Semilla del Ermitaño…,
      // cada una la suya: P.cds), la cúpula de arena mientras dura (ver blockHit) y la Semilla del Ermitaño (seedTick)
      for (const k in P.cds) if (P.cds[k] > 0) P.cds[k] = Math.max(0, P.cds[k] - dt);
      // (misiones y logros: el tiempo con menos del 10 % de vida y las reliquias que lleva)
      if (P.hp > 0 && P.hp < P.hpMax * 0.1) this.stats.lowT += dt;
      { const nr = this.spIds().length; if (nr) { this.stats.conRel = true; this.stats.tRel += dt; if (nr > this.stats.maxRel) this.stats.maxRel = nr; } }
      if (P.sand && (P.sand.t += dt) >= SAND.T) P.sand = null;
      this.seedTick(dt); this.potTick(dt); this.chainTick(); this.rikaTick(); this.sylphTick(dt); this.zeusTick(dt);
      for (const g of P.ghosts) g.t += dt;
      if (P.ghosts.length && P.ghosts[0].t > DASH_GHOST.life) P.ghosts = P.ghosts.filter((g) => g.t <= DASH_GHOST.life);
      if (P.sDashT > 0) { P.sDashT -= dt; P.ghostT -= dt; if (P.ghostT <= 0) { P.ghostT = DASH_GHOST.every; P.ghosts.push({ x: P.x, y: P.y, t: 0 }); if (P.ghosts.length > DASH_GHOST.max) P.ghosts.shift(); } }
      // movimiento por subpasos: los edificios y objetos del mapa bloquean incluso durante un empujón (dashT: la onda de
      // un jefe le desplaza; mientras, no se controla)
      // los charcos (ZONES): la electricidad acelera y la lava quema (el agua frena: slowAt)
      const zone = (P.zone = this.world.zoneAt(P.x, P.y));
      // en mitad de un teletransporte encadenado (P.warp, js/attacks.js) no se controla: lo mueve la técnica, de salto en
      // salto, y nada le empuja. Su seguro (left): si la secuencia se perdiera, se acaba igual
      if (P.warp) { P.dashT = 0; P.warp.hide = Math.max(0, P.warp.hide - dt); if ((P.warp.left -= dt) <= 0) P.warp = null; }
      else if (P.dashT > 0) { P.dashT -= dt; this.world.move(P, P.dvx * dt, P.dvy * dt); }
      else { const sp = S.spd * this.world.slowAt(P.x, P.y) * (zone === 'elec' ? ZONES.spd : 1) * (P.pesoK || 1); this.world.move(P, mx * sp * dt, my * sp * dt); } // (pesoK: la Presión del Dragón, js/juicio.js)
      if (zone === 'lava' && P.hp > 0) { if (!(P.burnT > 0)) P.burnTick = 0; P.burnT = ZONES.burn.dur * (1 - Math.min(0.9, this.pasSum('debuffIn'))); } // (menos con Sello Mágico, la pasiva de Nero)
      if (P.burnT > 0) { P.burnT -= dt; P.burnTick -= dt; if (P.burnTick <= 0) { P.burnTick += ZONES.burn.every; this.burnPlayer(); } }
      if (zone === 'heal' && P.hp > 0) { P.healTick = (P.healTick || 0) - dt; if (P.healTick <= 0) { P.healTick = ZONES.heal.every; this.heal(ZONES.heal.v); } }
      else P.healTick = 0;
      this.pushFromChests(P);
      // hacia dónde mira (ver facingLocked): tras lanzar una técnica, hacia donde la lanzó; si no, hacia donde se mueve
      P.aimT = Math.max(0, (P.aimT || 0) - dt);
      if (!P.act) {
        if (P.aimT > 0) { P.face = P.aimFace; P.look = P.aimLook; }
        else if (L > 0.1) { if (Math.abs(mx) > 0.1) P.face = mx > 0 ? 1 : -1; P.look = look8(mx, my); }
      }
      if (L > 0.1) P.dir = dirOf(mx, my);
      const moving = !P.warp && (L > 0.1 || P.dashT > 0);
      // el gesto de lanzar una técnica (castGesture), mientras dura su animación
      if (P.act) { P.act.t += dt; if (P.act.t >= P.act.a.dur) P.act = null; }
      // animación: gesto de lanzar > dash (el del Super Saiyan: correr) > daño > caminar / correr > reposo (las que el
      // personaje no tenga se saltan). Camina si avanza despacio: joystick poco inclinado o terreno que frena (agua,
      // barro...).
      P.hurtT = Math.max(0, (P.hurtT || 0) - dt);
      const A = (n) => !!(P.set && P.set.anims[n]);
      const slow = P.dashT <= 0 && Math.min(1, L) * this.world.slowAt(P.x, P.y) < 0.7 && A('walk');
      const anim = P.act ? 'punch' : P.sDashT > 0 ? 'run' : P.hurtT > 0 && A('hurt') ? 'hurt' : moving ? (slow ? 'walk' : 'run') : 'idle';
      const t0 = anim === P.anim ? P.at : -1e-4;
      if (anim !== P.anim) { P.anim = anim; P.at = 0; } else P.at += dt;
      if (P.act) P.at = P.act.t;
      // eventos ligados a los fotogramas (el temblor de la derrota…); el gesto de lanzar una técnica, sin los de su animación
      if (A(anim) && !P.act) { const a = P.set.anims[anim]; for (const ev of SS.Anim.fired(a, t0, P.at)) this.spawnEv(ev, a); }
      // regeneración
      P.regenAcc += S.regen * dt;
      if (P.regenAcc >= 1) { const h = Math.floor(P.regenAcc); P.regenAcc -= h; this.heal(h, false); }
      // cámara: sigue al personaje con suavidad, igual a cualquier ritmo de fotogramas (exponencial); también en las fases
      // 2 y 3, centrada en él (sin inclinarse hacia Shenlong desde el 18-12-2026)
      const tx = P.x - this.vw / 2, ty = P.y - 16 - this.vh / 2, kc = 1 - Math.exp(-dt * 9);
      this.cam.x += (tx - this.cam.x) * kc;
      this.cam.y += (ty - this.cam.y) * kc;
    }
    // (item: un consumible, el ramen. La habilidad pasiva del personaje puede curar más: heal, todo; healItem, el ramen)
    heal(n, show = true, item) {
      const P = this.P; if (P.hp <= 0) return;
      if (this.reto && this.reto.regla === 'sinCura') return; // (la regla Sin curación del Desafío semanal: nada cura)
      if (this.pas) n *= 1 + this.pasSum('heal', (f) => this.pasHp(f)) + (item ? this.pasSum('healItem') : 0);
      const DB = this.bq && this.bq.debil && this.bqDebilK(); if (DB) n *= DB.cura; // (la Herida de la etapa 3 de la búsqueda)
      const before = P.hp; P.hp = Math.min(P.hpMax, P.hp + n);
      if (this.dom && P.hp > before) this.dom.cura += P.hp - before; // (Pruebas de Dominio: solo lo que de verdad recupera)
      if (show && P.hp - before >= 1) this.num(P.x, P.y - 42, '+' + Math.round(P.hp - before), '#7aff8a');
    }
    // La lava quema (ZONES.burn): un trozo de su vida máxima, sin armadura ni invulnerabilidad, con su número en naranja
    // (salvo en mitad de un teletransporte encadenado: es invulnerable a todo mientras dura)
    burnPlayer() {
      const P = this.P; if (P.hp <= 0 || this.over || P.warp) return;
      if (this.inRift && this.inRift.state === 'won') return;
      const d = Math.max(ZONES.burn.min, P.hpMax * ZONES.burn.pct);
      P.hp -= d; P.hitT = 0.12; P.lastHurt = this.time;
      this.stats.dmgTaken = (this.stats.dmgTaken || 0) + d;
      this.misHerido();
      this.domLow();
      this.num(P.x + rand(-4, 4), P.y - 38, Math.round(d), '#ff8a2a');
      if (P.hp <= 0) { if (this.pas && this.pasRevive()) return; if (this.inRift) this.riftLost(); else { P.hp = 0; this.endRun(); } }
    }
    // Fuego sobre el personaje mientras se quema (la lava) y chispas a sus pies sobre la electricidad: píxeles sueltos del
    // tamaño de los del suelo (0,5 px del juego)
    drawPlayerZone(ctx, cx, cy) {
      const P = this.P; if (P.hp <= 0 || this.over) return;
      const t = this.realTime, h2 = SS.PX.hash2, u = 0.5, snap = (v) => Math.round(v / u) * u;
      if (P.burnT > 0) for (let i = 0; i < 7; i++) {
        const ph = (t * 1.8 + i * 0.29) % 1, x = P.x - 9 + h2(i, Math.floor(t * 1.8 + i * 0.29), 5) * 18, y = P.y - 4 - ph * 34;
        ctx.fillStyle = ph < 0.3 ? '#fff0a0' : ph < 0.65 ? '#ffb43a' : '#e0401a';
        const s = ph < 0.65 ? 1.5 : 1; ctx.fillRect(snap(x - cx), snap(y - cy), s, s);
      }
      if (P.zone === 'elec') for (let i = 0; i < 3; i++) {
        const k = Math.floor(t * 14) + i * 7, x = P.x - 10 + h2(k, i, 9) * 20, y = P.y - 2 - h2(i, k, 9) * 10;
        ctx.fillStyle = i ? '#5ad8ff' : '#fff27a'; ctx.fillRect(snap(x - cx), snap(y - cy), u, 1.5); ctx.fillRect(snap(x - cx) + u, snap(y - cy) + 1.5, u, 1);
      }
    }
    // Luz del personaje en los mapas oscuros (09-12-2026, a petición: el Palacio Negro y la Grieta Dimensional, dark en
    // js/terrain.js): ilumina su alrededor con una luz cálida (LIGHT.r px de radio, con un leve parpadeo) y lo de más
    // lejos queda en penumbra. Aparece y se va poco a poco al entrar o salir de esos mapas (this.lightK)
    drawPlayerLight(ctx, cx, cy, vw, vh) {
      // (con la regla Noche cerrada del Desafío semanal, en todos los mapas y más oscuro)
      const noche = !!this.reto && this.reto.regla === 'noche', L = noche ? NIGHT : LIGHT, P = this.P, on = (!!this.world.b.dark || noche) && !this.over;
      const now = this.realTime || 0, dt = clamp(now - (this.lightT === undefined ? now : this.lightT), 0, 0.1); this.lightT = now;
      this.lightK = clamp((this.lightK || 0) + ((on ? 1 : -1) * dt) / L.fade, 0, 1);
      const k = this.lightK; if (k <= 0) return;
      const t = this.realTime || 0, fl = 1 + Math.sin(t * 7.3) * 0.015 + Math.sin(t * 3.1) * 0.02;
      const x = P.x - cx, y = P.y - 18 - cy, R = L.r * fl, far = Math.hypot(vw, vh);
      // penumbra: transparente cerca del personaje y oscura lejos
      let g = ctx.createRadialGradient(x, y, R * 0.35, x, y, R * 1.6);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(4,2,10,' + L.dark * k + ')');
      ctx.fillStyle = g; ctx.fillRect(x - far, y - far, far * 2, far * 2);
      // la luz: un círculo cálido que aclara (screen)
      const op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'screen';
      g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, 'rgba(255,226,170,' + L.glow * k + ')'); g.addColorStop(0.5, 'rgba(255,200,140,' + L.glow * 0.45 * k + ')'); g.addColorStop(1, 'rgba(255,190,120,0)');
      ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
      ctx.globalCompositeOperation = op;
    }
    // Resplandor de las baldosas de curación (09-12-2026, a petición): un halo verde que late sobre cada una y unas
    // chispas que suben de ella (las baldosas, js/terrain.js: terrain.heals)
    drawHealGlow(ctx, cx, cy, vw, vh, a = 1) {
      const T = this.world.b.terrain; if (!T.heals) return;
      const hs = T.heals(this.world, cx - 40, cy - 40, cx + vw + 40, cy + vh + 40); if (!hs.length) return;
      const t = this.realTime || 0, h2 = SS.PX.hash2, op = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      for (const z of hs) {
        const x = (z.x0 + z.x1) / 2 - cx, y = (z.y0 + z.y1) / 2 - cy, s = z.x1 - z.x0, k = 0.5 + 0.5 * Math.sin(t * 3 + z.x0 * 0.1);
        const R = s * (0.85 + 0.2 * k), g = ctx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, 'rgba(140,255,120,' + (0.3 + 0.25 * k) * a + ')'); g.addColorStop(0.45, 'rgba(90,240,90,' + 0.25 * a + ')'); g.addColorStop(1, 'rgba(60,220,80,0)');
        ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
        for (let i = 0; i < 4; i++) {
          const ph = (t * 0.7 + i * 0.25) % 1, n = Math.floor(t * 0.7 + i * 0.25), px = x - s / 2 + 3 + h2(i, n, z.x0) * (s - 6), py = y + s / 4 - ph * (s * 0.9);
          ctx.fillStyle = 'rgba(200,255,170,' + (1 - ph) * 0.9 * a + ')'; ctx.fillRect(Math.round(px), Math.round(py), 1, 1.5);
        }
      }
      ctx.globalCompositeOperation = op;
    }
    // src: quién golpea, para la tabla de tipos: un enemigo o un jefe (su tipo principal, el primero de `tipos`; o, en un
    // ataque de su segundo tipo, ese, src.tipoGolpe: js/jefes-grieta.js) o el tipo del golpe (un proyectil, que lo lleva en
    // q.tipo); sin tipo, ×1 · lethal: golpe mortal (el jefe final; los ataques especiales de las transiciones de los jefes
    // de las grietas): sin armadura ni tipos; solo lo evita ser invulnerable (los instantes tras recibir un golpe o al
    // empezar)
    hurtPlayer(dmg, src, lethal) {
      const P = this.P, S = this.S;
      if (P.inv > 0 || P.warp || P.hp <= 0 || this.over) return; // (P.warp: en mitad de un teletransporte encadenado, invulnerable)
      if (this.inRift && this.inRift.state === 'won') return; // (grieta ganada: lo que quede del jefe ya no hace daño)
      // Ultra Instinto (Entrenamiento, 09-12-2026): a veces lo esquiva. No hace daño, salta «¡Esquiva!» y queda el mismo
      // instante de invulnerable que tras un golpe (así el que sigue tocándole no vuelve a probar en cada fotograma). Los
      // golpes mortales (el jefe final) no se esquivan
      // El daño puro (el de Shenlong en su Juicio Final, desde el 18-12-2026; jzPuro en js/juicio.js): sin tabla de tipos,
      // sin esquiva, sin el golpe mínimo, sin armadura ni nada que reduzca el daño, y sin la Arena Protectora, el Gato del
      // Destino ni volver a la vida. Solo cuentan la dificultad y la Fragilidad de sus debilitamientos
      const puro = !!(src && src.final && this.jzPuro && this.jzPuro());
      // tabla de tipos: el tipo del golpe contra los del personaje (con dos, la media; js/data/tipos.js)
      const tp = puro ? null : typeof src === 'string' ? src : src && src.tipoGolpe ? src.tipoGolpe : src && src.tipos ? src.tipos[0] : null, tm = lethal || !tp ? 1 : SS.tipoMulVs(tp, P.tipos);
      // (y la esquiva de su habilidad pasiva: la de cualquier golpe ya va en S.dodge; la de solo unos tipos, aquí)
      const dodge = puro ? 0 : Math.min(0.5, S.dodge + (this.pas && this.pas.dodge && tp ? this.pasSum('dodge', (f) => !!f.from && f.from.includes(tp)) : 0));
      if (!lethal && dodge > 0 && Math.random() < dodge) {
        P.inv = 0.45;
        this.num(P.x, P.y - 38, '¡Esquiva!', '#9fe8ff', true);
        this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 6, r1: 22, c: '#cfefff', life: 0.25 });
        return;
      }
      // (el golpe mínimo, FOE.golpeMin: 10, antes de la dificultad, los tipos y la armadura)
      if (!lethal && !puro && dmg > 0) dmg = Math.max(FOE.golpeMin || 0, dmg);
      if (!lethal && this.dif.dmg !== 1) dmg *= this.dif.dmg; // (la dificultad: ×1,5 en Difícil y ×2 en Pesadilla)
      // (contra Shenron, src.final, tu armadura cuenta menos: SS.BUSQUEDA.armadura; 13-12-2026, a petición: «que sus
      // ataques te puedan matar»)
      // (con la Armadura de la partida, S.red, desde el 17-12-2026: lo que deja pasar la una por lo que deja pasar la otra)
      const red = puro ? 0 : (1 - (1 - S.armor / (S.armor + 15)) * (1 - (S.red || 0))) * (src && src.final && SS.BUSQUEDA ? SS.BUSQUEDA.armadura : 1);
      let d = lethal ? P.hp : Math.max(1, dmg * tm * (this.clima && !puro ? SS.climaMul(this.clima, tp) : 1) * (1 - red)); // (y el clima del Desafío semanal)
      if (!lethal && puro) { const DB = this.bqDebilK ? this.bqDebilK() : null; if (DB) d *= 1 + DB.dmgIn; } // (puro: solo la Fragilidad)
      else if (!lethal && S.dmgIn) d = Math.max(1, d * (1 - S.dmgIn)); // (−10 % de la Arena Protectora de Gaara; +8 % del Dedo de Sukuna)
      // menos daño por su habilidad pasiva (dmgIn: según el tipo del golpe, su vida, si viene de cerca o si es eficaz
      // contra él; hasta un 60 % entre todo)
      if (!lethal && !puro && this.pas && this.pas.dmgIn) {
        const near = !!src && typeof src === 'object' && src.x !== undefined && Math.hypot(src.x - P.x, src.y - P.y) - (src.r || 0) < SS.PAS_NEAR;
        const k = Math.min(0.6, this.pasSum('dmgIn', (f) => (!f.from || f.from.includes(tp)) && (!f.near || near) && (!f.eff || tm > 1) && this.pasHp(f)));
        d = Math.max(1, d * (1 - k));
      }
      // Arena Protectora de Gaara (habilidad especial con block): con su bloqueo listo, el ataque que le dejaría sin vida
      // no hace nada (blockHit). También el mordisco y el contacto del jefe final (lethal), y antes que volver a la vida
      // con su pasiva (10-12-2026, a petición: solo ante un ataque mortal; unos minutos antes, cualquier golpe)
      const spB = this.spWith('block'), spR = this.spWith('rouge');
      if (d >= P.hp && spB && !puro && !(P.cds.block > 0)) { this.blockHit(spB.block, src); return; }
      // Rouge, el Gato del Destino: con el gato listo, el golpe importante (el que le quitaría sp.rouge.big de su vida
      // máxima o más, o le mataría; también el del jefe final) no le llega (rougeHit)
      if (spR && !puro && !(P.cds.rouge > 0) && (d >= P.hp || d >= P.hpMax * spR.rouge.big)) { this.rougeHit(spR.rouge, src); return; }
      if (this.pot) { this.pot.fill = 0; this.pot.debt = 0; } // (Potclean: le han pegado, la deuda vuelve a 0)
      P.hp -= d; P.inv = 0.45; P.hitT = 0.18; P.hurtT = P.set && P.set.anims.hurt ? P.set.anims.hurt.dur : 0.25; P.lastHurt = this.time;
      this.stats.dmgTaken = (this.stats.dmgTaken || 0) + d;
      this.misHerido();
      this.domLow();
      this.num(P.x, P.y - 38, Math.round(d), tm > 1 ? TIPO_NUM.hurtEff : tm < 1 ? TIPO_NUM.hurtWeak : '#ff5a5a', tm > 1);
      this.cam.shake = Math.max(this.cam.shake, lethal ? 8 : 3);
      // vibración del mando al recibir daño (más fuerte cuanto más daño, sobre su vida máxima; Ajustes → Controles)
      if (this.pad && SS.Input) SS.Input.vibrate(this.save.settings, Math.min(1, 0.35 + (d / P.hpMax) * 3), 0.3, lethal ? 400 : 140);
      SS.Audio && SS.Audio.sfx('hurt');
      if (P.hp <= 0) {
        if (!lethal && !puro && this.pas && this.pasRevive()) return; // (Inmortalidad, Milagro de Nanika: una vez por partida; no ante el daño puro)
        if (this.inRift) this.riftLost(); // en una grieta, solo te expulsa
        else { P.hp = 0; this.endRun(); }
      }
    }

    // Bloqueo de la Arena Protectora de Gaara (B: SS.SPECIALS[id].block): sube la cúpula de arena (P.sand, ver SAND y
    // drawSand), invulnerable mientras dura, salta «¡Bloqueo!» y se recarga en B.cd s. El que le ha golpeado (src: un
    // enemigo o un jefe; los proyectiles no lo traen) sale empujado un poco hacia atrás, si está cerca (B.near)
    blockHit(B, src) {
      const P = this.P;
      P.cds.block = B.cd; P.sand = { t: 0 }; P.inv = Math.max(P.inv, SAND.T);
      this.num(P.x, P.y - 38, '¡Bloqueo!', '#f0c878', true);
      this.cam.shake = Math.max(this.cam.shake, 2);
      SS.Audio && SS.Audio.sfx('sand');
      if (src && typeof src === 'object' && src.x !== undefined && !src.final && !src.dead && Math.hypot(src.x - P.x, src.y - P.y) < B.near) this.pushFoe(src, B.push, B.pushT);
    }
    // Rouge, el Gato del Destino (R: SS.SPECIALS[id].rouge; ver hurtPlayer): anula el golpe, salta «¡Destino!», queda
    // invulnerable R.inv s y el gato cruza por delante de él hacia quien le iba a golpear (src; sin él, hacia donde mira;
    // fx 'rouge', ROUGE). Vuelve a estar listo en R.cd s (con su cortina en el HUD)
    rougeHit(R, src) {
      const P = this.P, O = ROUGE;
      P.cds.rouge = R.cd; P.inv = Math.max(P.inv, R.inv);
      const face = src && typeof src === 'object' && src.x !== undefined && Math.abs(src.x - P.x) > 2 ? (src.x > P.x ? 1 : -1) : P.face || 1;
      this.num(P.x, P.y - 38, '¡Destino!', '#ff7a9a', true);
      this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 6, r1: 28, c: '#ff4f7a', life: 0.35 });
      this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 3, r1: 16, c: '#ffffff', life: 0.2 });
      this.addFx({ type: 'rouge', x: P.x - face * O.from, y: P.y + O.dy, face, life: O.appear + O.run + O.fade, ysort: true, update: (G, f) => { const u = f.t / f.life; f.x = G.P.x + face * (-O.from + (O.from + O.to) * u); f.y = G.P.y + O.dy; } });
      this.cam.shake = Math.max(this.cam.shake, 2);
      SS.Audio && SS.Audio.sfx('swoosh');
    }
    // Rouge (fx 'rouge'; ROUGE): su carrera, girada hacia donde va, apareciendo y desvaneciéndose, con su halo rojo detrás
    drawRouge(ctx, f, x, y) {
      const O = ROUGE, im = O.img; if (!(im.complete && im.naturalWidth)) return;
      const a = f.t < O.appear ? f.t / O.appear : f.t > f.life - O.fade ? Math.max(0, (f.life - f.t) / O.fade) : 1;
      const fr = Math.floor(f.t * O.fps) % O.n, k = (O.base - O.top) / O.h, S = O.cell / k, cv = FX.pixCell(O, fr, this.rs / k);
      ctx.save();
      const G = O.h * 1.3; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * O.glow;
      ctx.drawImage(halo('rouge', '255,170,190', '255,60,110', '150,10,50'), x - G * 0.7, y - G * 0.8, G * 1.4, G);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.imageSmoothingEnabled = true;
      ctx.translate(x, y); if (f.face < 0) ctx.scale(-1, 1);
      ctx.drawImage(cv, -S / 2, 1 - O.base / k, S, S);
      ctx.restore();
    }
    // Semilla del Ermitaño (D: SS.SPECIALS[id].seed): con la vida por debajo de D.below de la máxima y la semilla lista,
    // se la come: recupera D.heal de su vida máxima (su número verde, como el ramen) y vuelve a estar lista en D.cd s
    // (P.cds.seed). Al comerla, la semilla sube un momento sobre su cabeza (P.seedFx, drawSeed) con un anillo verde
    seedTick(dt) {
      const P = this.P, sp = this.spWith('seed'), D = sp && sp.seed;
      if (P.seedFx && (P.seedFx.t += dt) >= SEED_FX.life) P.seedFx = null;
      if (!D || P.hp <= 0 || this.over || P.cds.seed > 0 || P.hp >= P.hpMax * D.below) return;
      P.cds.seed = D.cd; P.seedFx = { t: 0 };
      this.heal(P.hpMax * D.heal);
      this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 6, r1: 34, c: sp.color, life: 0.45 });
      SS.Audio && SS.Audio.sfx('ramen');
    }
    // Empujón de un enemigo o de un jefe (e.push: lo mueven updateEnemies y updateBoss con pushStep): dist px alejándose
    // del personaje en time s, deprisa al principio y frenando; con un anillo de arena donde estaba
    pushFoe(e, dist, time, c) {
      const P = this.P, dx = e.x - P.x, dy = e.y - P.y, d = Math.hypot(dx, dy) || 1, v = (2 * dist) / time;
      e.push = { vx: (dx / d) * v, vy: (dy / d) * v, t: time, T: time };
      this.addFx({ type: 'ring', x: e.x, y: e.y - 10, r0: 4, r1: 22, c: c || '#e8c48a', life: 0.3 });
    }
    // lo que el empujón (e.push) mueve al enemigo en este fotograma ([x, y], px), y se va acabando
    pushStep(e, dt) {
      const p = e.push, u = Math.max(0, p.t / p.T);
      if ((p.t -= dt) <= 0) e.push = null;
      return [p.vx * u * dt, p.vy * u * dt];
    }

    // ================= TIEMPO =================
    // Escalón de dificultad: 1 al empezar y uno más cada WAVE_T segundos (16 al minuto 30). Sustituye a las antiguas
    // rondas en la vida y el daño de los enemigos, su ritmo de aparición y sus habilidades, y en el botín.
    wave() { return 1 + Math.floor(this.time / WAVE_T); }
    // El minuto con el que crecen la vida y el daño de los enemigos y de los jefes (y los que pueden salir): el del reloj;
    // en la partida de prueba de la búsqueda de las bolas de dragón, como mucho SS.BUSQUEDA.prueba.min (si no, en el
    // 30:00, un personaje recién empezado no podría con nada)
    escMin() { const m = this.time / 60; return this.pruebaBolas ? Math.min(m, SS.BUSQUEDA.prueba.min) : m; }
    updateTime(dt) {
      // Desafío semanal: la meta, también dentro de una grieta (17-12-2026, revisión de errores: la comprobación iba al
      // final, después de la vuelta de las grietas, y si el minuto 10 pasaba dentro de una, no contaba hasta salir; si
      // caías o abandonabas ahí, «no has llegado a la meta», sin premio y con el intento de la semana gastado)
      if (this.reto && !this.retoMeta && this.time >= SS.DESAFIO.meta) this.retoTick();
      if (this.inRift) { this.updateRiftArena(dt); return; }
      const t = this.time;
      // nada más empezar, la emboscada (FOE.ini) y ya salen enemigos (16-12-2026; hasta entonces, nada hasta el segundo 2)
      if (!this.prueba && t < FINAL_T) {
        if (!this.iniHecho && t >= FOE.ini.t) this.emboscada();
        if (t < 2) this.spawnTick(dt);
      }
      if (t < 2) return; // un respiro al empezar (las grietas y lo demás)
      // (la partida de prueba del jefe final, sin enemigos normales; y desde el 09-12-2026, a petición, en la batalla final
      // tampoco: desde el minuto 30 solo está Shenron)
      // (con la búsqueda de las bolas de dragón, del 13-12-2026 a mediodía a esa tarde, los enemigos volvían tras la
      // cinemática; desde entonces, a petición, «durante la segunda fase no deben aparecer enemigos normales»: solo
      // Shenron y los jefes de la búsqueda, js/bolas.js; y en su etapa 3, solo Shenron)
      if (!this.prueba && t < FINAL_T) this.spawnTick(dt);
      // grietas dimensionales: la primera al 3:45 del reloj de la partida (RIFT_PRIMERA) y después una cada 2:30
      // (RIFT_GAPS; la cuenta se para dentro de una grieta), hasta el minuto 30
      // (si hay un jefe del mapa, la grieta espera a que caiga: riftEspera; ver RIFT_TRAS_JEFE)
      if (t < FINAL_T) {
        const jefe = this.jefeMapa();
        if (this.riftEspera && !jefe) { this.riftEspera = false; this.riftT = RIFT_TRAS_JEFE; }
        this.riftT -= dt;
        if (this.riftT <= 0) {
          if (jefe) { this.riftEspera = true; this.riftT = 0; }
          else { this.riftT = riftGap(); if (!this.portal && this.rifts().length) this.openRift(); }
        }
      }
      // hordas cada 2 minutos y jefes del mapa cada 3, hasta el minuto 30 (si una marca pasó dentro de una grieta, sale
      // al volver). La horda se elige WAVES.prep s antes (hordaPlan: sus personajes se van preparando) y llega en su
      // minuto (startWave); después, hordaTick la va trayendo
      // (y en la búsqueda de las bolas de dragón, tampoco: ni hordas ni jefes del mapa; sus jefes, los de js/bolas.js)
      if (t < FINAL_T) {
        const wv = Math.floor(t / WAVES.every);
        if (!this.hordaSig && (wv + 1) * WAVES.every - t <= WAVES.prep && (wv + 1) * WAVES.every < FINAL_T) this.hordaPlan(wv + 1);
        if (wv > this.waveMark && this.foeTypes().length) { this.waveMark = wv; this.startWave(wv); } // (si los enemigos aún se preparan, en cuanto estén)
      }
      if (this.horda) this.hordaTick(dt);
      if (t < FINAL_T) {
        // El de cada 3 minutos y, en los minutos de entre medias, a lo mejor uno de más (MAP_BOSS.extra). El que toca
        // (mapBossVa: 'fijo' o 'mas') sale en cuanto puede: sin otro jefe del mapa vivo o llegando, sin el portal de una
        // grieta abierto (espera a que se cierre o a que vuelvas de ella: ver RIFT_TRAS_JEFE) y si a la siguiente grieta
        // le faltan más de extra.antes s (si no, primero ella). El de cada 3 minutos espera lo que haga falta; el de más,
        // solo hasta que acabe su minuto. (Hasta el 17-12-2026, solo el de cada 3 minutos, y si aún quedaba otro vivo, ese
        // no salía)
        const mm = Math.floor(t / 60), X = MAP_BOSS.extra;
        if (mm > this.mapBossMin) {
          this.mapBossMin = mm;
          if ((mm * 60) % MAP_BOSS.every === 0) this.mapBossVa = 'fijo';
          else if (this.mapBossVa !== 'fijo') this.mapBossVa = X && mm >= X.desde && mm <= X.hasta && Math.random() < X.prob ? 'mas' : null;
        }
        if (this.mapBossVa && !this.portal && !this.riftEspera && this.riftT > (X ? X.antes : 0) && !this.jefeMapa()) { this.mapBossVa = null; this.callMapBoss(); }
      }
      // cada 5 minutos: cambia el terreno (con su aviso)
      // (en el Desafío semanal, no: toda la partida en el mapa de la semana; ni en la partida de prueba de un mapa)
      const mk = Math.floor(t / 300);
      if (mk > this.mark && t < FINAL_T && !this.reto && !this.mapaPrueba) {
        this.mark = mk;
        // (si es el mismo terreno, no cambia: desde el 09-12-2026 solo hay uno, sin mapa)
        const n = Math.min(mk, SS.TERRAINS.length - 1);
        if (SS.TERRAINS[n] !== this.terrainDef) { this.setTerrain(n); SS.Audio && SS.Audio.sfx('round'); }
      }
      // el jefe final: aviso un minuto antes (su hoja empieza a descargarse) y llegada al minuto 30
      if (!this.finalWarn && t >= FINAL_T - 60) { this.finalWarn = true; SS.Anim.need(FINAL_SET); this.banner('Algo se acerca…', '#ff8a8a', 2.6); SS.Audio && SS.Audio.sfx('warn'); }
      if (!this.finalBoss && t >= FINAL_T) this.summonFinal();
    }
    // Desafío semanal: ha aguantado SS.DESAFIO.meta segundos. El premio va ya a la cuenta (Save.desafioPremio, una vez por
    // semana: si se cierra el juego después, no se pierde), con su aviso y sus llaves a la derecha (UI.keyFlash)
    retoTick() {
      this.retoMeta = true;
      const got = SS.Save && SS.Save.desafioPremio ? SS.Save.desafioPremio(this.reto.semana) : false;
      this.stats.retoPremio = got;
      this.banner('¡Desafío superado!', '#ffc531', 2.6, true);
      SS.Audio && SS.Audio.sfx(got ? 'epic' : 'round');
      if (got && this.cfg.ui.keyFlash) for (const k in SS.DESAFIO.premio) this.cfg.ui.keyFlash(k, SS.DESAFIO.premio[k]);
      this.addFx({ type: 'ring', x: this.P.x, y: this.P.y - 14, r0: 6, r1: 60, c: '#ffc531', life: 0.7 });
    }
    // La emboscada del principio (FOE.ini): n enemigos de los preparados (si aún no hay, en cuanto los haya), repartidos
    // alrededor del personaje justo fuera de la pantalla (a la distancia de su borde en cada dirección, y un poco más), que
    // entran enseguida. Donde hay un obstáculo, por fuera de la pantalla como los demás (spawnPoint)
    emboscada() {
      const ids = this.foeTypes(); if (!ids.length || (ids.length < Math.min(4, FOE.roster) && this.time < 3)) return; // (mejor de varios personajes: hasta el segundo 3, espera a 4; hasta el 17-12-2026, a 3 hasta el 2)
      this.iniHecho = true;
      const P = this.P, I = FOE.ini, N = Math.round(I.n * (this.regla.spawn || 1)), a0 = Math.random() * TAU;
      for (let i = 0; i < N; i++) {
        const a = a0 + ((i + rand(-0.3, 0.3)) / N) * TAU, c = Math.cos(a), s = Math.sin(a);
        const D = Math.min(this.vw / 2 / Math.max(0.01, Math.abs(c)), this.vh / 2 / Math.max(0.01, Math.abs(s))) + rand(I.out[0], I.out[1]);
        let x = P.x + c * D, y = P.y + s * D;
        if (this.world.blocked(x, y, 7)) [x, y] = this.spawnPoint();
        this.spawnFoe(this.foeElige(ids), x, y);
      }
    }
    // ================= HORDAS (WAVES; 16-12-2026) =================
    // Elige la horda k (la del minuto 2k) WAVES.prep s antes de que llegue: sus tipos (uno, o dos con probabilidad
    // WAVES.dos; la grande, siempre dos; si se puede, distintos de los de la anterior) y, de cada tipo, hasta WAVES.chars
    // personajes que lo tienen como primero o como segundo, de los que pueden salir en ese minuto (FOE.from; los de rareza
    // baja, más a menudo, como en addFoe). Los que no están ya en el grupo de enemigos entran en él marcados como de la
    // horda (f.horda): se preparan como los demás, pero no salen como enemigos normales (foeTypes) ni cuentan para el
    // relevo; al acabar la horda se retiran (hordaFin). Un tipo solo vale si tiene al menos 2 personajes así
    hordaPlan(k) {
      if (!this.foes || !this.foePool) return null;
      const big = k % WAVES.big === 0, min = (k * WAVES.every) / 60;
      const T = SS.TIPO_ORDER || Object.keys(SS.TIPOS || {}), rar = (id) => SS.CHARS[id].rarity || 0;
      const de = (t, todos) => this.foePool.filter((id) => (SS.CHARS[id].tipos || []).includes(t) && (todos || FOE.from[rar(id)] <= min) && !((this.foeSkip || {})[id] > this.time));
      let ok = T.filter((t) => de(t).length >= 2), todos = false;
      if (!ok.length) { ok = T.filter((t) => de(t, true).length); todos = true; } // (con muy pocos personajes: los que haya)
      if (!ok.length) return null;
      const nT = Math.min(ok.length, big || Math.random() < WAVES.dos ? 2 : 1), tipos = [];
      const nuevos = ok.filter((t) => !this.hordaTipos.includes(t)), bolsa = nuevos.length >= nT ? nuevos : ok;
      while (tipos.length < nT) { const t = bolsa[Math.floor(Math.random() * bolsa.length)]; if (!tipos.includes(t)) tipos.push(t); }
      const ids = [], w = (id) => FOE.weight[rar(id)] * (1 + min * FOE.bias[rar(id)]);
      for (const t of tipos) {
        const L = de(t, todos).filter((id) => !ids.includes(id));
        for (let i = 0; i < WAVES.chars && L.length; i++) { const id = pickW(L, w); ids.push(id); L.splice(L.indexOf(id), 1); }
      }
      for (const id of ids) {
        const f = this.foes.get(id);
        if (f && f.retired) { f.retired = false; f.horda = true; } // (uno del grupo que se estaba retirando: vuelve, para la horda)
        if (f) continue; // (ya está en el grupo: sirve tal cual)
        this.foes.set(id, { id, job: SS.Anim.prepare(id, FOE_ANIMS, this.rs * FOE.scale, this.foeOutline(this.rs)), jobRs: this.rs, drawRs: 0, retired: false, horda: true });
      }
      return (this.hordaSig = { k, big, tipos, ids });
    }
    // Llega la horda k (WAVES): la elegida antes (hordaPlan) o, si no hubo tiempo (p. ej. dentro de una grieta), una
    // ahora. Por dónde viene (form): «frente», un lado al azar; «pinza», dos opuestos; la grande, «cerco», por todos.
    // Su aviso, con su tipo o sus dos tipos (del color del primero). Los enemigos los va trayendo hordaTick
    startWave(k) {
      if (this.horda) this.hordaFin(); // (la anterior, si aún no había acabado de llegar)
      const H = this.hordaSig && this.hordaSig.k === k ? this.hordaSig : this.hordaPlan(k);
      this.hordaSig = null;
      if (!H) return;
      const min = this.escMin(), form = H.big ? 'cerco' : k % WAVES.big === 1 ? 'frente' : 'pinza';
      const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]], s0 = Math.floor(Math.random() * 4); // izquierda, derecha, arriba, abajo
      const dirs = form === 'cerco' ? SIDES : form === 'pinza' ? [SIDES[s0 & 2], SIDES[(s0 & 2) + 1]] : [SIDES[s0]];
      const N = Math.round((WAVES.n[0] + WAVES.n[1] * min) * (H.big ? WAVES.bigK : 1) * (this.regla.spawn || 1));
      this.horda = Object.assign({}, H, { form, dirs, N, left: N, acc: WAVES.grupo[1], t: 0 });
      this.hordaTipos = H.tipos.slice();
      const nom = H.tipos.map((t) => (SS.TIPOS[t] || {}).name || t), col = (SS.TIPOS[H.tipos[0]] || {}).dot || '#ff6a4a';
      const txt = H.big ? '¡Gran horda de tipo {} y {}!' : nom.length > 1 ? '¡Horda de tipo {} y {}!' : '¡Horda de tipo {}!';
      this.banner(txt.replace('{}', nom[0]).replace('{}', nom[1] || nom[0]), col, 2.6, true);
      SS.Audio && SS.Audio.sfx('warn');
    }
    // La horda que está llegando: cada segundo salen N / WAVES.dur enemigos de media, en grupos de WAVES.grupo, de sus
    // personajes ya preparados (si aún no hay ninguno, espera; a los 8 s, si sigue sin haber, salen de los del grupo
    // normal que tengan alguno de sus tipos y, si tampoco, de cualquiera). No salen más si ya hay WAVES.vivos de la horda
    // o WAVES.tope enemigos en total: esperan a que caigan algunos. Acaba al salir todos (o a las 3 duraciones)
    hordaTick(dt) {
      const H = this.horda; H.t += dt;
      if (H.left <= 0 || H.t > WAVES.dur * 3) { this.hordaFin(); return; }
      let ids = H.ids.filter((id) => { const f = this.foes.get(id); return f && f.drawRs; });
      if (!ids.length && H.t > 8) { const nor = this.foeTypes(); ids = nor.filter((id) => (SS.CHARS[id].tipos || []).some((t) => H.tipos.includes(t))); if (!ids.length) ids = nor; }
      if (!ids.length) return;
      H.acc += (H.N / WAVES.dur) * dt;
      let mios = 0, todos = 0; for (const e of this.enemies) if (!e.dead) { todos++; if (e.horda === H.k) mios++; } // (los de esta horda)
      let guard = 0;
      while (H.left > 0 && guard++ < 4) {
        const g = Math.min(H.left, Math.round(rand(WAVES.grupo[0], WAVES.grupo[1])));
        if (H.acc < g && H.left > g) break;
        if (mios >= WAVES.vivos || todos >= WAVES.tope) { H.acc = Math.min(H.acc, WAVES.grupo[1]); break; }
        const p = this.hordaPunto(H); if (!p) break;
        const id = ids[Math.floor(Math.random() * ids.length)];
        for (let i = 0; i < g; i++) {
          let x = p[0] + rand(-16, 16), y = p[1] + rand(-16, 16);
          if (this.world.blocked(x, y, 7)) { x = p[0]; y = p[1]; }
          const e = this.spawnFoe(i && Math.random() < 0.35 ? ids[Math.floor(Math.random() * ids.length)] : id, x, y);
          if (e) { e.horda = H.k; mios++; todos++; } // (e.horda: de qué horda es)
        }
        H.acc -= g; H.left -= g;
      }
    }
    // Dónde sale el siguiente grupo de la horda H: lejos, de WAVES.out[0] a out[1] px más allá del borde de la pantalla,
    // por uno de sus lados (H.dirs), en cualquier punto a lo largo de ese borde (un poco más allá de sus esquinas). Si
    // ahí hay un obstáculo, prueba en otro punto; si no hay ninguno libre, más lejos por cualquier lado (spawnPoint)
    hordaPunto(H) {
      const P = this.P;
      for (let i = 0; i < 6; i++) {
        const [dx, dy] = H.dirs[Math.floor(Math.random() * H.dirs.length)];
        const along = (dx ? this.vh : this.vw) * 0.6, o = (dx ? this.vw : this.vh) / 2 + rand(WAVES.out[0], WAVES.out[1]), u = rand(-along, along);
        const x = P.x + dx * o + (dx ? 0 : u), y = P.y + dy * o + (dy ? 0 : u);
        if (!this.world.blocked(x, y, 7) && !(this.world.outside && this.world.outside(x, y, 10))) return [x, y];
      }
      return this.spawnPoint(Math.hypot(this.vw, this.vh) / 2 + WAVES.out[0]);
    }
    // Acaba la horda: sus personajes que solo estaban por ella se retiran (dejan de salir; sus fotogramas se sueltan
    // cuando ya no queda ninguno vivo, en updateFoes)
    hordaFin() {
      this.horda = null;
      if (this.foes) for (const f of this.foes.values()) if (f.horda && !(this.hordaSig && this.hordaSig.ids.includes(f.id))) f.retired = true;
    }
    // Jefe del mapa (MAP_BOSS): uno al azar de los que tienen hoja, con su aviso; aparece 1,6 s después cerca del personaje.
    // Se elige con antelación (nextMapBoss: al empezar y al salir el anterior) para que su hoja ya esté descargada
    // ¿Hay un jefe en el mapa, vivo o llegando (su aviso, tele spawnBoss)? Mientras lo hay, no se abre ninguna grieta
    jefeMapa() { return !!((this.boss && !this.boss.dead) || this.tele.some((q) => q.type === 'spawnBoss')); }
    callMapBoss() {
      const id = SS.BOSSES[this.nextMapBoss] ? this.nextMapBoss : this.pickMapBoss();
      if (!id) return;
      this.nextMapBoss = this.pickMapBoss(id);
      this.banner('¡JEFE! ' + SS.BOSSES[id].name, '#ff5a5a', 2.4);
      this.cfg.ui.bossIntro(SS.BOSSES[id]);
      this.tele.push({ type: 'spawnBoss', t: 1.6, id });
      if (this.gjPre) this.gjPre(id); // (sus ataques se van preparando: js/jefes-grieta.js)
      SS.Audio && SS.Audio.sfx('boss');
    }
    // El siguiente jefe del mapa: uno al azar de los que tienen hoja (si hay más de uno, otro que no sea not), y su hoja
    // empieza a descargarse
    pickMapBoss(not) {
      const all = Object.keys(SS.BOSSES).filter((b) => SS.BOSSES[b].rift && SS.Anim.has('boss:' + b));
      const ids = all.length > 1 ? all.filter((b) => b !== not) : all;
      if (!ids.length) return null;
      const id = ids[Math.floor(Math.random() * ids.length)];
      SS.Anim.need('boss:' + id);
      return id;
    }
    // Suelta los fotogramas reducidos de un jefe que ya no se ve (SS.Anim.release; 28-11-2026: con 20 jefes, cada uno
    // que salía dejaba guardados los suyos toda la partida). Si vuelve a salir, se rehacen. No si sigue otro con su hoja
    freeBoss(e) {
      if (!e || !e.id) return;
      const busy = [this.boss, this.saved && this.saved.boss, this.dyingBoss].concat(this.jefesX, this.muertosX).some((b) => b && b !== e && b.id === e.id);
      if (!busy) SS.Anim.release('boss:' + e.id);
    }
    // Cambia de terreno (n: índice de SS.TERRAINS o 'final', el del jefe final). El nuevo se genera alrededor del
    // personaje: su zona de aparición queda centrada en él. Enemigos y botín siguen donde estaban; los enemigos que caen
    // dentro de un obstáculo nuevo se apartan. Los cofres que quedaban sin romper eran del terreno anterior: se van con él
    // y el nuevo trae los suyos (ver MAP_CHEST). Cada terreno usa otra
    // semilla: aunque compartan diseño, el terreno generado es distinto. El cambio se ve fluido: el terreno anterior se
    // desvanece difuminándose mientras aparece el nuevo (fade, ver render), y sale el aviso con su nombre.
    setTerrain(n) {
      const P = this.P, T = n === 'final' ? SS.FINAL_TERRAIN : SS.TERRAINS[n], old = this.world;
      this.terrainDef = T; this.stats.mapas[T.biome] = 1; // (los mapas por los que pasa: logro «Explorador»)
      // (la Arena Final, desde el 13-12-2026 mucho más grande: en ella se buscan las bolas de dragón, SS.BUSQUEDA.arena)
      const bound = n === 'final' && SS.BUSQUEDA ? SS.BUSQUEDA.arena : undefined;
      this.world = this.mainWorld = new SS.World(T.biome, this.seed + (n === 'final' ? 97 : n) * 7919, { origin: { x: Math.round(P.x), y: Math.round(P.y) }, bound });
      for (const e of this.enemies) if (!e.dead) this.world.collide(e);
      if (this.boss) this.world.collide(this.boss);
      for (const e of this.jefesX) this.world.collide(e);
      this.chests = []; this.vaults = []; this.chestScan = 0; this.breakables = []; this.propScan = 0;
      this.fade = { world: old, t: 0, dur: FADE_T };
      this.terrainIntro(n);
      return T;
    }
    // Aviso con el nombre del terreno al llegar a él (n: índice de SS.TERRAINS o 'final'); debajo, cuál es y en qué minuto
    terrainIntro(n) {
      const T = n === 'final' ? SS.FINAL_TERRAIN : SS.TERRAINS[n]; if (!T || !T.name || !this.cfg.ui.terrainPop) return; // (sin nombre, sin aviso)
      const sub = n === 'final' ? 'Minuto 30 · Batalla final' : (n ? n * 5 + ' minutos · ' : '') + 'Terreno ' + (n + 1) + ' de ' + SS.TERRAINS.length;
      // (en el Desafío semanal, al empezar: su mapa y, debajo, el clima y la regla de la semana)
      if (this.reto && n !== 'final') { this.cfg.ui.terrainPop(this.terrainDef.name, 'Desafío semanal · ' + (this.clima ? this.clima.name + ' · ' : '') + (this.regla.name || ''), this.terrainDef.color || '#ffd84a'); return; }
      // (en la partida de prueba de un mapa: su nombre y «Mapa de prueba»)
      if (this.mapaPrueba && n !== 'final') { this.cfg.ui.terrainPop(this.terrainDef.name, 'Mapa de prueba', this.terrainDef.color || '#ffd84a'); return; }
      this.cfg.ui.terrainPop(T.name, sub, T.color || '#ffd84a');
    }
    // Deja preparados (decodificados) los dibujos de los objetos del próximo terreno, uno por paso: en los 30 s antes del
    // cambio y, mientras hay una grieta abierta, los del Coliseo Final (el de las grietas). Así, al aparecer, no hay que
    // prepararlos todos de golpe (un tirón)
    // (el resto del tiempo, los del terreno actual que aún no hayan salido en pantalla)
    warmNext() {
      if (!SS.World.warmSprites || this.inRift) return;
      const next = Math.floor(this.time / 300) + 1;
      // (en el Desafío semanal no cambia: el siguiente es el mismo, hasta la Arena Final)
      const T = this.portal ? SS.RIFT_TERRAIN : next * 300 - this.time > 30 ? this.terrainDef : next >= SS.TERRAINS.length ? SS.FINAL_TERRAIN : this.reto || this.mapaPrueba ? this.terrainDef : SS.TERRAINS[next];
      if (!T || !T.biome) return;
      SS.World.warmSprites(T.biome, 1);
    }
    // Imagen de la pantalla tal como está (para difuminarla al entrar o salir de una grieta)
    snapshot() { const c = document.createElement('canvas'); c.width = this.cv.width; c.height = this.cv.height; c.getContext('2d').drawImage(this.cv, 0, 0); return c; }
    // ================= ENEMIGOS: LOS PERSONAJES DE LA COLECCIÓN =================
    // Salen todos los personajes que tienen hoja menos el que se juega, pero no todos a la vez: hay un grupo de FOE.roster
    // tipos con su hoja descargada y preparada (SS.Anim.prepare: sus fotogramas reducidos a la resolución de la pantalla,
    // poco a poco, sin tirones). Cada FOE.rotate segundos entran FOE.swap tipos nuevos y, en cuanto están listos, se
    // retiran los más antiguos (dejan de salir; sus fotogramas se sueltan cuando no queda ninguno vivo). Qué tipos entran
    // depende de su rareza y del minuto (FOE.weight, FOE.bias, FOE.from): al principio, sobre todo Comunes y Raros.
    // Si no hay ningún otro personaje con hoja, el enemigo es el propio personaje que se juega.
    initFoes() {
      const all = (SS.CHAR_ORDER || Object.keys(SS.CHARS)).filter((id) => SS.Anim && SS.Anim.has(id)), others = all.filter((id) => id !== this.cfg.charId);
      this.foePool = others.length ? others : all;
      this.foes = new Map(); this.foeRs = this.rs; this.foeT = this.foeRot(); this.foeGc = 1; this.foeRec = [];
      this.foeSkip = {}; this.foeRefill = 1; this.foeLost = 0; // los que no se pudieron descargar: hasta cuándo no se eligen y cuántos faltan
      for (let i = 0; i < FOE.roster; i++) this.addFoe();
    }
    // Añade al grupo un tipo nuevo (por rareza y minuto, entre los que no están ya) y empieza a prepararlo. Si el grupo
    // está vacío y ninguno puede salir aún por su rareza (FOE.from: p. ej. solo hay Únicos), sale igualmente uno
    // de ellos: siempre hay enemigos desde el principio
    addFoe() {
      const min = this.escMin(), ok = (id) => !this.foes.has(id) && !((this.foeSkip || {})[id] > this.time);
      let list = this.foePool.filter((id) => ok(id) && FOE.from[SS.CHARS[id].rarity || 0] <= min);
      if (!list.length && !this.foes.size) list = this.foePool.filter(ok);
      if (!list.length) return null;
      // (variados, desde el 17-12-2026: menos probable si ya hay en el grupo otros de su anime o de su tipo; FOE.vario)
      const V = FOE.vario || { anime: 1, tipo: 1 }, an = {}, ti = {};
      for (const f of this.foes.values()) if (!f.retired && !f.horda) { const c = SS.CHARS[f.id], t = (c.tipos || [])[0]; an[c.anime] = (an[c.anime] || 0) + 1; if (t) ti[t] = (ti[t] || 0) + 1; }
      const id = pickW(list, (k) => {
        const c = SS.CHARS[k], r = c.rarity || 0, t = (c.tipos || [])[0];
        return FOE.weight[r] * (1 + min * FOE.bias[r]) * V.anime ** (an[c.anime] || 0) * V.tipo ** ((t && ti[t]) || 0);
      });
      // jobRs: resolución a la que se está preparando; drawRs: a la que ya está preparado (0: aún a ninguna)
      const f = { id, job: SS.Anim.prepare(id, FOE_ANIMS, this.rs * FOE.scale, this.foeOutline(this.rs)), jobRs: this.rs, drawRs: 0, retired: false };
      this.foes.set(id, f);
      return f;
    }
    // El borde rojo de los enemigos (FOE.outline) a la resolución rs: su grosor en px de la pantalla (o.outline de
    // SS.Anim.draw), uno por resolución
    foeOutline(rs) {
      const O = FOE.outline, k = '_ol' + rs;
      return this[k] || (this[k] = { c: O.c, w: Math.max(1, Math.round(rs * O.w)), a: O.a });
    }
    // Cada cuántos segundos hay relevo: al principio, más a menudo (FOE.rotIni)
    foeRot() { const R = FOE.rotIni; return R && this.time / 60 < R[1] ? R[0] : FOE.rotate; }
    // De qué personaje sale el siguiente enemigo (o grupo), entre los preparados (ids): al azar, pero no de uno de los
    // que han salido en las últimas veces (la mitad de los que hay), para que se vayan turnando y se vean todos (desde el
    // 17-12-2026, a petición de Sergio: «que sean más variados»; antes, al azar sin más, y al principio, con pocos
    // preparados, a veces casi todos eran el mismo)
    foeElige(ids) {
      const rec = this.foeRec || (this.foeRec = []), k = Math.floor(ids.length / 2), ult = k ? rec.slice(-k) : [];
      let lista = ids.filter((id) => !ult.includes(id)); if (!lista.length) lista = ids;
      const id = lista[Math.floor(Math.random() * lista.length)];
      rec.push(id); if (rec.length > 24) rec.splice(0, rec.length - 24);
      return id;
    }
    // Tipos que pueden salir ahora (preparados y no retirados; los de una horda, solo con ella: hordaTick)
    foeTypes() { const out = []; if (this.foes) for (const f of this.foes.values()) if (!f.retired && !f.horda && f.drawRs) out.push(f.id); return out; }
    // Resolución con la que dibujar a un enemigo de ese tipo: a la que tiene preparados sus fotogramas
    foeRsOf(id) { const f = this.foes && this.foes.get(id); return (f && f.drawRs) || this.rs; }
    updateFoes(dt) {
      if (!this.foes || this.inRift) return;
      // se preparan de uno en uno (2,5 ms por fotograma de la partida): solo una hoja descodificándose a la vez. Si la de
      // uno no se pudo descargar, sale del grupo y no se vuelve a elegir en 6 s (mientras, js/sprites/anim.js la vuelve a
      // pedir); antes se quitaba para toda la partida, y un corte del servidor podía dejarla sin enemigos
      for (const f of this.foes.values()) {
        const s = f.job.state;
        if (s === 'failed') { this.foes.delete(f.id); this.foeSkip[f.id] = this.time + 6; this.foeLost = (this.foeLost || 0) + 1; break; }
        if (s === 'loaded' || s === 'decoding' || s === 'warming') { f.job.step(2.5); break; }
      }
      // los que se perdieron así se reponen, uno por segundo (solo esos: el relevo sigue a su ritmo)
      if (this.foeLost > 0 && (this.foeRefill -= dt) <= 0) { this.foeRefill = 1; if (this.addFoe()) this.foeLost--; }
      // relevo: entran tipos nuevos y, cuando hay más preparados de la cuenta, se retiran los más antiguos
      this.foeT -= dt;
      if (this.foeT <= 0) { this.foeT = this.foeRot(); for (let i = 0; i < FOE.swap; i++) this.addFoe(); }
      const live = [];
      for (const f of this.foes.values()) {
        if (f.job.state === 'ready') f.drawRs = f.jobRs;
        if (!f.retired && !f.horda && f.drawRs) live.push(f); // (los de una horda no cuentan: hordaFin los retira)
      }
      for (let i = 0; i < live.length - FOE.roster; i++) live[i].retired = true;
      // y se sueltan sus fotogramas cuando ya no queda ninguno de ellos (una vez por segundo)
      if ((this.foeGc -= dt) <= 0) {
        this.foeGc = 1;
        const alive = new Set(); for (const e of this.enemies) if (e.foe) alive.add(e.type);
        for (const f of [...this.foes.values()]) if (f.retired && !alive.has(f.id)) { SS.Anim.release(f.id); this.foes.delete(f.id); }
      }
    }
    // Aparición: FOE.rate enemigos por segundo (sube con los minutos), hasta FOE.cap vivos a la vez; en grupos del mismo
    // personaje (de 1 a 3 a partir del minuto 3, hasta 5 a partir del 8), por fuera de la pantalla
    spawnTick(dt) {
      const ids = this.foeTypes(); if (!ids.length) return; // aún preparándose
      const min = this.escMin(); // (hasta el 30-11-2026, con el modo fácil de los ajustes, × 0,75: se quitó)
      const hor = this.horda ? WAVES.normal : 1; // (mientras llega una horda, menos de los normales: WAVES)
      // (la regla Horda del Desafío semanal: más enemigos, y caben más a la vez)
      const horda = this.regla.spawn || 1;
      this.spawnAcc += this.foeRate(min) * (this.boss ? 0.4 : 1) * hor * horda * dt;
      const cap = this.foeCap(min); // (con la regla Horda, horda veces más)
      let alive = 0; for (const e of this.enemies) if (!e.dead) alive++;
      let guard = 0;
      while (this.spawnAcc >= 1 && guard++ < 6) {
        const cnt = 1 + (min > 3 && Math.random() < 0.35 ? 1 + (Math.random() < 0.5 ? 1 : 0) : 0) + (min > 8 && Math.random() < 0.3 ? 2 : 0);
        this.spawnAcc -= cnt; // (puede quedar en negativo: el ritmo medio se mantiene)
        if (alive >= cap) continue;
        const id = this.foeElige(ids), [x, y] = this.spawnPoint();
        for (let i = 0; i < cnt && alive < cap; i++, alive++) this.spawnFoe(id, x + rand(-14, 14), y + rand(-14, 14));
      }
    }
    // escala de vida y de daño de los enemigos (y de los jefes) en el minuto min (FOE.hpCurve y FOE.dmgCurve; las dos, en curva)
    // La categoría con la que hace daño la técnica J (Física: el Ataque; Mágica: el Ataque Mágico; js/data/categorias.js).
    // Desde el 15-12-2026 (equilibrio del juego entero; ver README), la técnica con la que empieza cada personaje según su
    // ficha (start) usa siempre el más alto de los dos: 34 personajes empezaban con una técnica de su estadística floja
    // (Zarzas y Cadena de Juicio, físicas, en personajes de Ataque Mágico como Yamato, Hashirama, Grey o Geto) y hacían un
    // 35-45 % menos de daño al empezar. Las demás técnicas, las que elige el jugador, siguen con la suya
    catDe(J) {
      if (!J || !J.cat || !this.S) return J && J.cat;
      if (!this._ini) this._ini = new Set((SS.CHARS[this.cfg.charId] || {}).start || []);
      if (!this._ini.has(J.id)) return J.cat;
      const S = this.S;
      if (J.cat === 'fisica' && S.matk > S.atk) return 'magica';
      if (J.cat === 'magica' && S.atk > S.matk) return 'fisica';
      return J.cat;
    }
    foeHpMul(min) { return 1 + FOE.hpCurve[0] * min + FOE.hpCurve[1] * min * min; }
    // enemigos normales por segundo en el minuto min (FOE.rate, y al principio, además, FOE.rateIni)
    foeRate(min) { const I = FOE.rateIni || [0, 1]; return FOE.rate[0] + FOE.rate[1] * min + (FOE.rate[2] || 0) * min * min + I[0] * Math.max(0, 1 - min / I[1]); }
    foeDmgMul(min) { return 1 + FOE.dmgCurve[0] * min + FOE.dmgCurve[1] * min * min; }
    // los tramos de 5 minutos que ya han pasado en el minuto min (FOE.tramo: 0 antes del 5, 1 del 5 al 10… 6 desde el 30)
    foeTramo(min) { const T = FOE.tramo; return Math.min(Math.floor(T.hasta / T.cada), Math.floor(Math.max(0, min) / T.cada + 1e-6)); }
    // y la de daño de los jefes del mapa y de las grietas (BOSS_DMG_CURVE; desde el 15-12-2026, ver BOSS_CURVE)
    bossDmgMul(min) { return 1 + BOSS_DMG_CURVE[0] * min + BOSS_DMG_CURVE[1] * min * min; }
    // Un personaje enemigo. Vida y daño según su rareza y por la escala del minuto (foeHpMul y foeDmgMul); velocidad
    // según la de su ficha
    // (o.sinRol: sin papel; los que saca uno de invoca)
    spawnFoe(id, x, y, o) {
      const c = SS.CHARS[id], r = c.rarity || 0, min = this.escMin(), set = SS.Anim.get(id);
      if (!set) return null;
      // su técnica a distancia, solo si tiene diseño (si no, de momento solo golpea cuerpo a cuerpo)
      // (las reglas Élites y Enemigos veloces del Desafío semanal: más élites y más rápidos)
      // (con un papel, escudo, cura, salto o rayo, no lanza el Tirador: ver FOE_ROL y rolFor)
      const elite = Math.random() < (FOE.elite[0] + FOE.elite[1] * min) * (this.regla.elite || 1), rol = o && o.sinRol ? null : this.rolFor(min), sk0 = !rol && r >= FOE.ranged && SS.foeSkillOf ? SS.foeSkillOf(id) : null, skill = sk0 && SS.foeSkillReady(sk0) ? sk0 : null;
      const hp = FOE.hp[r] * this.foeHpMul(min) * (elite ? 7 : 1), tr = this.foeTramo(min);
      const spd = FOE.spd * ((c.stats && c.stats.spd) || 1) * rand(0.9, 1.1) * (elite ? 0.9 : 1) * (this.regla.foeSpd || 1) * ((rol && FOE_ROL[rol].spd) || 1), dead = set.anims.dead; // (los de explota, más deprisa)
      const e = {
        type: id, foe: true, skill, x, y, r: FOE.r, hp, hpMax: hp, spd,
        tipos: c.tipos || [], // sus tipos (tabla de tipos): lo eficaz que es cada técnica contra él y el tipo de sus golpes
        dmg: Math.max(FOE.golpeMin || 0, FOE.dmg[r] * this.foeDmgMul(min)) * (elite ? 1.6 : 1) * (1 + FOE.tramo.dmg * tr), xp: FOE.xp[r] * (1 + FOE.xpCurve * min) * (elite ? 12 : 1),
        face: 1, an: 'idle', mv: spd < BASE_SPD * 0.7 && set.anims.walk ? 'walk' : 'run', at: Math.random(), act: null,
        flash: 0, elite, cd: rand(0.3, 0.8), rcd: rand(3, 7),
        set, dead: false, deadT: 0, deadDur: Math.min(1.4, dead ? dead.dur : 0.5) + 0.35,
        hitCd: new Map(), wallT: 0, side: 0, rodea: false, libreT: 0, wnx: 0, wny: 0, // (rodeando un muro: ver updateEnemies)
        rol, rcd2: rol ? rand(1.5, 3) : 0, // (su papel y cuándo puede usarlo por primera vez: ver rolAI)
      };
      // (su defensa: la de siempre, FOE.toma, y encima la de su tramo de 5 minutos, FOE.tramo)
      const toma = (FOE.toma === undefined ? 1 : FOE.toma) * (1 - FOE.tramo.def * tr);
      if (toma < 1) e.def = 1 - toma;
      if (this.dif.hp !== 1) e.hp = e.hpMax = e.hp * this.dif.hp; // (la dificultad: más vida)
      this.enemies.push(e);
      return e;
    }
    // IA de los personajes enemigos: van a por el jugador y le golpean cuerpo a cuerpo (su animación punch: el daño llega
    // en su fotograma de golpe, si sigue a su alcance, así que se puede esquivar). Los de rareza FOE.ranged o más tienen
    // además su técnica a distancia (e.skill: un perfil de enemigo de js/attacks.js), que lanzan cada cd s de su perfil
    // cuando puede (can). El tirador, además, guarda las distancias (keep). Devuelve 0 si avanza hacia el jugador, 1 si
    // se queda quieto, 2 si empieza a lanzar su técnica y -1 si se aleja.
    foeAI(e, dt, d, dx, dy) {
      const P = this.P, A = e.set.anims, dn = dy < 0 ? Math.hypot(dx, dy * FOE.below) : d; // (dy < 0: está por debajo)
      const sk = e.skill && SS.ATTACKS && SS.ATTACKS[e.skill], R = e.rol ? FOE_ROL[e.rol] : null;
      e.cd -= dt; e.rcd -= dt;
      // (su papel, FOE_ROL: el rayo que está marcando sigue, quieto, hasta dispararse, salvo que le aturdan; ver beamTick)
      // (y el de explota que se ha encendido, igual, hasta explotar: fuseTick)
      if (R) { e.rcd2 -= dt; if (e.beam && this.beamTick(e, dt)) return 1; if (e.fuse && this.fuseTick(e, dt)) return 1; }
      // (aturdido o congelado, el Thunderbolt y Soul Parade del Barrido horizontal, se quitó la noche del 05-12-2026 con
      // los efectos de los barridos, a petición). Desde el 10-12-2026 aturde la explosión de Potclean (potBoom): quieto,
      // sin golpear ni lanzar nada, y lo que estaba haciendo se corta
      // (y las Cadenas de Kurapika, chainTick: e.bindT, igual)
      if (e.stunT > this.time || e.bindT > this.time) { e.act = null; if (e.an !== 'idle') { e.an = 'idle'; e.at = 0; } return 1; }
      if (e.act) {
        const c = e.act; c.t += dt;
        if (!c.hit && c.t >= c.ht) { c.hit = true; if (c.onHit) c.onHit(); else if (c.name === 'punch' && dn < FOE.reach + P.r + 6) { if (e.nuc) this.bqNucGolpe(e); else this.hurtPlayer(e.dmg, e); } }
        if (c.t >= c.a.dur) e.act = null;
        return 1;
      }
      const near = dn < FOE.reach;
      // (te mira, pegado a ti; justo encima o debajo, sigue mirando a donde miraba: si no, cambiaba de cara cada fotograma)
      if (near && Math.abs(dx) > FOE.rodeo.caraX) e.face = dx > 0 ? 1 : -1;
      if (near && e.cd <= 0) {
        e.cd = rand(1.3, 1.9);
        if (A.punch) { e.act = { name: 'punch', a: A.punch, t: 0, ht: (A.punch.hit || 0) / A.punch.fps, hit: false }; e.at = 0; }
        else if (e.nuc) this.bqNucGolpe(e); else this.hurtPlayer(e.dmg, e);
        return 1;
      }
      // su papel (escudo, cura, salto, rayo, invoca o explota), cuando puede: ver rolAI
      if (R && e.rcd2 <= 0 && this.rolAI(e, R, d)) return 2;
      if (sk && e.rcd <= 0 && sk.can(this, e, d) && this.onScreen(e, 6)) {
        sk.cast(this, e);
        e.rcd = rand(sk.base.cd[0], sk.base.cd[1]) * this.skillPace() * (e.elite ? 0.7 : 1);
        return 2;
      }
      let mv = near ? 1 : 0;
      // (los que guardan las distancias: el Tirador y los de escudo, cura, rayo e invoca)
      const keep = (sk && sk.keep) || (R && R.keep);
      if (!near && keep) mv = d < keep[0] ? -1 : d < keep[1] ? 1 : 0;
      const an = mv === 1 || e.held > this.time ? 'idle' : e.mv; // (inmovilizado por una trampa: quieto, ver updateEnemies)
      if (an !== e.an) { e.an = an; e.at = 0; }
      if (mv === 1 && Math.abs(dx) > FOE.rodeo.caraX) e.face = dx > 0 ? 1 : -1;
      return mv;
    }
    spawnPoint(minD) {
      const P = this.P, D = minD || Math.hypot(this.vw, this.vh) / 2 + 18;
      for (let i = 0; i < 8; i++) {
        let a = Math.random() * TAU;
        if (this.moveX || this.moveY) { if (Math.random() < 0.45) a = Math.atan2(this.moveY, this.moveX) + rand(-0.9, 0.9); }
        const x = P.x + Math.cos(a) * D, y = P.y + Math.sin(a) * D;
        if (!this.world.blocked(x, y, 7)) return [x, y];
      }
      return [P.x + rand(-1, 1) * D, P.y - D];
    }
    // ================= ENEMIGOS CON PAPEL (11-12-2026; ver FOE_ROL) =================
    // El papel del enemigo que sale ahora (minuto min): cada uno, desde su minuto, con su probabilidad, si no hay ya su
    // máximo vivos a la vez. Ninguno: null
    rolFor(min) {
      let n = null;
      for (const id in FOE_ROL) {
        const R = FOE_ROL[id]; if (min < R.from) continue;
        if (Math.random() >= Math.min(R.pMax, R.p[0] + R.p[1] * min)) continue;
        if (!n) { n = {}; for (const e of this.enemies) if (e.rol && !e.dead) n[e.rol] = (n[e.rol] || 0) + 1; }
        if ((n[id] || 0) < Math.min(R.max[2], Math.floor(R.max[0] + R.max[1] * min))) return id;
      }
      return null;
    }
    // Usa su papel si puede (a distancia d de ti): true si empieza (se queda quieto ese instante). Si no puede, lo vuelve a
    // probar en un rato
    rolAI(e, R, d) {
      if (e.held > this.time || !this.onScreen(e, 6)) { e.rcd2 = 0.3; return false; }
      let ok = false;
      if (e.rol === 'salto') ok = d > R.range[0] && d < R.range[1] && this.vista(e.x, e.y, this.P.x, this.P.y) && this.leapStart(e, R); // (no salta por encima de un muro)
      else if (e.rol === 'rayo') ok = d < R.range && this.beamStart(e, R);
      else if (e.rol === 'escudo' || e.rol === 'cura') ok = this.supportCast(e, R);
      else if (e.rol === 'invoca') ok = this.invocaStart(e, R);
      else if (e.rol === 'explota') ok = d < R.range && this.vista(e.x, e.y, this.P.x, this.P.y) && this.fuseStart(e, R);
      e.rcd2 = ok ? rand(R.cd[0], R.cd[1]) * (e.elite ? 0.75 : 1) : 0.4;
      return ok;
    }
    // cuántos enemigos normales caben a la vez en el minuto min (FOE.cap y FOE.capIni; la regla Horda del Desafío, más)
    foeCap(min) {
      const CI = FOE.capIni || [0, 1];
      return Math.min(FOE.cap[2], FOE.cap[0] + FOE.cap[1] * min + CI[0] * Math.max(0, 1 - min / CI[1])) * (this.regla.spawn || 1);
    }
    // --- Invoca: marca unos círculos en el suelo, a su alrededor, y de cada uno sale un enemigo al llenarse ---
    invocaStart(e, R) {
      const ids = this.foeTypes(); if (!ids.length) return false;
      const min = this.escMin();
      let alive = 0; for (const o of this.enemies) if (!o.dead) alive++;
      const n = Math.min(Math.floor(this.foeCap(min)) - alive, Math.floor(R.n[0] + R.n[1] * min), R.n[2]);
      if (n < 1) return false;
      const col = tipoCol(e), pts = [], a0 = Math.random() * TAU;
      for (let i = 0; i < n * 3 && pts.length < n; i++) {
        const a = a0 + (i * TAU) / n + rand(-0.35, 0.35), d = rand(R.ring[0], R.ring[1]), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d * 0.8;
        if (!this.world.blocked(x, y, 8) && this.vista(e.x, e.y, x, y)) pts.push([x, y]);
      }
      if (!pts.length) return false;
      for (const [x, y] of pts) { const id = this.foeElige(ids); this.tele.push({ type: 'circle', x, y, r: R.r, t: R.warn, tMax: R.warn, col, host: e, onEnd: () => this.invocaSale(e, id, x, y, R, col) }); }
      // (su gesto: el de lanzar, con un anillo de su color)
      const pa = e.set.anims.punch, ring = () => { if (!e.dead) this.addFx({ type: 'ring', x: e.x, y: e.y - 14, r0: 4, r1: 16, c: col, w: 2, life: 0.35 }); };
      e.face = this.P.x >= e.x ? 1 : -1;
      if (pa) { e.act = { name: 'punch', a: pa, t: 0, ht: (pa.hit || 0) / pa.fps, hit: false, onHit: ring }; e.at = 0; } else ring();
      return true;
    }
    invocaSale(e, id, x, y, R, col) {
      if (e.dead) return;
      const o = this.spawnFoe(id, x, y, { sinRol: true }); if (!o) return;
      o.xp *= R.xp; o.invocado = true;
      this.addFx({ type: 'smoke', x, y: y - 10, life: 0.45, size: 1 });
      this.addFx({ type: 'ring', x, y, r0: 3, r1: R.r + 6, c: col, w: 2, life: 0.3 });
    }
    // --- Explota: se para, se enciende (su círculo en el suelo se llena mientras parpadea) y explota ---
    fuseStart(e, R) {
      const tl = { type: 'circle', x: e.x, y: e.y, r: R.r, t: R.fuse, tMax: R.fuse, col: tipoCol(e), host: e };
      this.tele.push(tl);
      e.fuse = { t: 0, R, tele: tl };
      e.act = null; if (e.an !== 'idle') { e.an = 'idle'; e.at = 0; }
      return true;
    }
    // mientras se enciende: true. Si le aturden o le atrapan, se apaga (y lo vuelve a probar en cuanto puede)
    fuseTick(e, dt) {
      const F = e.fuse, R = F.R;
      if (e.stunT > this.time || e.bindT > this.time || e.held > this.time) { this.fuseEnd(e); return false; }
      F.t += dt;
      F.tele.x = e.x; F.tele.y = e.y; // (si le empujan, su círculo va con él)
      const k = Math.min(1, F.t / R.fuse);
      if (Math.floor(F.t * (5 + 15 * k)) % 2 === 0) e.flash = Math.max(e.flash, 0.04); // (parpadea, cada vez más deprisa)
      if (F.t < R.fuse) return true;
      this.fuseEnd(e);
      this.foeBoom(e, R);
      return true;
    }
    fuseEnd(e) { if (e.fuse) this.teleDrop(e.fuse.tele); e.fuse = null; }
    // la explosión de uno de explota: le hace daño de su tipo si sigues dentro (y queda un rato: QUEDA, con una copia de
    // él, que ya no está) y desaparece sin contar como derrota
    foeBoom(e, R) {
      const col = tipoCol(e), src = { x: e.x, y: e.y, r: e.r, tipos: e.tipos, foe: true, type: e.type };
      this.explodeAt(e.x, e.y, R.r, e.dmg * R.dmg, true, src, 0.4);
      this.addFx({ type: 'ring', x: e.x, y: e.y, r0: 6, r1: R.r + 8, c: col, w: 3, life: 0.35 });
      this.addFx({ type: 'ring', x: e.x, y: e.y - 10, r0: 3, r1: R.r * 0.7, c: '#ffd24a', w: 3, life: 0.25 }); // (el fogonazo, naranja y amarillo)
      this.addFx({ type: 'smoke', x: e.x, y: e.y - 10, life: 0.4, size: 1.3, tint: '#ff9a3a' });
      this.addFx({ type: 'smoke', x: e.x, y: e.y - 16, life: 0.6, size: 1.7 });
      this.choque(e.x, e.y - 8, col);
      if (this.onScreen(e)) this.cam.shake = Math.max(this.cam.shake, 4);
      e.dead = true; e.hp = 0; e.deadT = e.deadDur; // (se va sin animación de derrota: ya no está)
    }
    // quita un aviso del suelo (si sigue)
    teleDrop(t) { const i = this.tele.indexOf(t); if (i >= 0) this.tele.splice(i, 1); }
    // --- Salto: se agacha y salta hacia donde estabas; el círculo, del color de su tipo, desde que se agacha ---
    leapStart(e, R) {
      const P = this.P, x1 = P.x, y1 = P.y;
      if (this.world.blocked(x1, y1, 8)) return false;
      const T = R.crouch + R.fly, tl = { type: 'circle', x: x1, y: y1, r: R.r, t: T, tMax: T, col: tipoCol(e), host: e };
      this.tele.push(tl);
      e.leap = { t: 0, x0: e.x, y0: e.y, x1, y1, R, tele: tl };
      e.face = x1 >= e.x ? 1 : -1; e.act = null; e.an = 'idle'; e.at = 0;
      return true;
    }
    leapTick(e, dt) {
      const L = e.leap, R = L.R; L.t += dt;
      if (L.t < R.crouch) {
        // agachado: si le aturden o le atrapan antes de saltar, no salta
        if (e.stunT > this.time || e.bindT > this.time || e.held > this.time) this.leapEnd(e);
        else e.hop = -0.8 * Math.min(1, L.t / R.crouch); // (se encoge un poco)
        return;
      }
      const u = Math.min(1, (L.t - R.crouch) / R.fly);
      if (e.an !== e.mv) { e.an = e.mv; e.at = 0; }
      e.x = L.x0 + (L.x1 - L.x0) * u; e.y = L.y0 + (L.y1 - L.y0) * u; e.hop = R.h * Math.sin(Math.PI * u);
      if (u < 1) return;
      // cae: si sigues dentro del círculo, te da (de su tipo)
      const P = this.P, col = L.tele.col;
      this.leapEnd(e);
      if (Math.hypot(P.x - e.x, P.y - e.y) < R.r + 4) this.hurtPlayer(e.dmg * R.dmg, e);
      this.quedaDano(e.x, e.y, R.r, e.dmg * R.dmg, 0.4, e); // (mientras se ve su golpe en el suelo, sigue dando: QUEDA)
      this.addFx({ type: 'ring', x: e.x, y: e.y, r0: 6, r1: R.r + 6, c: col, w: 2, life: 0.32 });
      this.addFx({ type: 'smoke', x: e.x, y: e.y - 4, life: 0.4, size: 0.8 });
      if (this.onScreen(e)) this.cam.shake = Math.max(this.cam.shake, 2.5);
      e.cd = rand(0.4, 0.8); e.an = 'idle'; e.at = 0;
    }
    leapEnd(e) { if (e.leap) this.teleDrop(e.leap.tele); e.leap = null; e.hop = 0; }
    // --- Rayo: marca la trayectoria (del color de su tipo) y luego dispara por ella ---
    beamStart(e, R) {
      const P = this.P, a = Math.atan2(P.y - e.y, P.x - e.x), ca = Math.cos(a), sa = Math.sin(a), H = 13;
      const L = Math.max(30, R.len * this.world.rayClip(e.x, e.y, e.x + ca * R.len, e.y + sa * R.len)), col = tipoCol(e), T = e.tipos && SS.TIPOS[e.tipos[0]];
      const x0 = e.x + ca * 6, y0 = e.y + sa * 6 - H, x2 = e.x + ca * L, y2 = e.y + sa * L - H;
      const tl = { type: 'line', x: x0, y: y0, x2, y2, w: R.w, t: R.warn, tMax: R.warn, col, host: e };
      this.tele.push(tl);
      e.beam = { t: 0, x0, y0, x2, y2, R, col, body: T ? T.color : col, tele: tl, anim: false, muro: L < R.len - 1, abajo: sa > 0 };
      e.face = ca >= 0 ? 1 : -1; e.act = null; if (e.an !== 'idle') { e.an = 'idle'; e.at = 0; }
      return true;
    }
    // mientras marca: true. Su puñetazo al aire empieza para que el puño se estire justo al disparar
    beamTick(e, dt) {
      const B = e.beam, R = B.R;
      if (e.stunT > this.time || e.bindT > this.time) { this.beamEnd(e); return false; }
      B.t += dt;
      const pa = e.set.anims.punch, ht = pa ? (pa.hit || 0) / pa.fps : 0;
      if (pa && !B.anim && B.t >= R.warn - ht) { B.anim = true; e.act = { name: 'punch', a: pa, t: 0, ht: 0, hit: true }; }
      if (e.act) e.act.t += dt;
      if (B.t < R.warn) return true;
      // dispara: si estás en su trayectoria, te da (de su tipo)
      const P = this.P;
      this.beamEnd(e);
      this.addFx({ type: 'rayo', x: B.x0, y: B.y0, x2: B.x2, y2: B.y2, w: R.w, c: B.body, glow: B.col, core: lightHex(B.col, 0.6), life: R.life });
      this.addFx({ type: 'ring', x: B.x0, y: B.y0, r0: 2, r1: 9, c: B.col, w: 2, life: 0.22 });
      this.addFx({ type: 'ring', x: B.x2, y: B.y2, r0: 3, r1: 12, c: B.col, w: 2, life: 0.28 });
      if (B.muro) this.choque(B.x2, B.y2 + (B.abajo ? 13 : 0), B.col); // (lo corta un muro: choca con él)
      if (segDist(P.x, P.y - 10, B.x0, B.y0, B.x2, B.y2) < R.w / 2 + 4) this.hurtPlayer(e.dmg * R.dmg, e);
      SS.Audio && SS.Audio.sfx('throw');
      return true;
    }
    beamEnd(e) { if (e.beam) this.teleDrop(e.beam.tele); e.beam = null; }
    // --- Escudo y cura: a sus compañeros cercanos (ni a sí mismo ni a los jefes), con su gesto de lanzar ---
    supportCast(e, R) {
      const T = this.time, shield = e.rol === 'escudo', r2 = R.range * R.range, list = [];
      this.query(e.x, e.y, R.range, (o) => {
        if (o === e || !o.foe || o.boss || o.dead || !(o.hp > 0) || (o.x - e.x) ** 2 + (o.y - e.y) ** 2 > r2) return;
        if (shield ? o.shield > 0 && o.shieldT > T && o.shield > o.shieldMax * 0.5 : o.hp >= o.hpMax * 0.9) return;
        list.push(o);
      });
      if (!list.length) return false;
      let pick = list;
      if (shield) { const P = this.P, sc = (o) => (o.elite ? -1e6 : 0) + Math.hypot(o.x - P.x, o.y - P.y); pick = list.sort((a, b) => sc(a) - sc(b)).slice(0, R.n); }
      const go = () => { if (!e.dead) shield ? this.shieldGive(e, pick, R) : this.healGive(e, pick, R); };
      const pa = e.set.anims.punch;
      e.face = this.P.x >= e.x ? 1 : -1;
      if (pa) { e.act = { name: 'punch', a: pa, t: 0, ht: (pa.hit || 0) / pa.fps, hit: false, onHit: go }; e.at = 0; } else go();
      return true;
    }
    shieldGive(e, list, R) {
      const T = this.time;
      this.addFx({ type: 'ring', x: e.x, y: e.y - 14, r0: 4, r1: 14, c: SHIELD.c, w: 2, life: 0.3 });
      for (const o of list) {
        if (o.dead || !(o.hp > 0)) continue;
        o.shield = o.shieldMax = o.hpMax * R.k; o.shieldT = T + R.dur; o.shieldIn = T;
        this.addFx({ type: 'enlace', x: e.x, y: e.y - 14, host: o, c: SHIELD.c, life: 0.35 });
      }
    }
    healGive(e, list, R) {
      const T = this.time;
      this.addFx({ type: 'ring', x: e.x, y: e.y - 6, r0: 6, r1: R.range, c: '#5eff7a', w: 2, life: 0.45 });
      for (const o of list) {
        if (o.dead || !(o.hp > 0)) continue;
        o.hp = Math.min(o.hpMax, o.hp + o.hpMax * R.k); o.healT = T;
        this.addFx({ type: 'cura', x: o.x, y: o.y, host: o, life: 0.8 });
      }
    }
    // el escudo de un enemigo se rompe: trozos celestes y un anillo
    shieldBreak(e) {
      e.shield = 0; e.shieldT = 0;
      const top = e.set ? this.auraH(e.set) * 0.5 : 18;
      this.addFx({ type: 'ring', x: e.x, y: e.y - top, r0: 8, r1: 20, c: SHIELD.rim, w: 1, life: 0.25 });
      this.addFx({ type: 'escudoRoto', x: e.x, y: e.y - top, life: 0.4, a0: Math.random() * TAU });
    }
    // (Los esbirros clásicos de SS.ENEMIES, con su IA propia, se quitaron el 02-12-2026: los enemigos son los personajes)
    // ================= ENEMIGOS =================
    buildGrid() {
      const g = this.grid; g.clear();
      for (const e of this.enemies) {
        if (e.dead) continue;
        const k = (Math.floor(e.x / CELL) + 4096) * 8192 + (Math.floor(e.y / CELL) + 4096);
        let a = g.get(k); if (!a) g.set(k, (a = [])); a.push(e);
      }
      // (el jefe no: es más grande que una celda; ver query)
      // los cofres y los elementos pequeños del mapa están en la rejilla para que los jutsus los golpeen (pero nunca se apuntan)
      for (const list of [this.chests, this.breakables]) for (const e of list) { const k = (Math.floor(e.x / CELL) + 4096) * 8192 + (Math.floor(e.y / CELL) + 4096); let a = g.get(k); if (!a) g.set(k, (a = [])); a.push(e); }
    }
    query(x, y, r, fn) {
      const c0 = Math.floor((x - r - 24) / CELL), c1 = Math.floor((x + r + 24) / CELL), r0 = Math.floor((y - r - 24) / CELL), r1 = Math.floor((y + r + 24) / CELL);
      for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) { const a = this.grid.get((cx + 4096) * 8192 + (cy + 4096)); if (a) for (const e of a) if (!e.dead && fn(e) === false) return; }
      // el jefe, aparte: su cuerpo sube hasta e.body (más su radio) por encima de los pies, más de lo que cubre una celda.
      // Y el jefe final, igual (finalTarget)
      for (const b of [this.boss, this.finalTarget()]) {
        if (b && !b.dead) { const m = r + 24 + b.r * 1.6; if (Math.abs(b.x - x) < m && y > b.y - b.body - m && y < b.y + m && fn(b) === false) return; }
      }
      // (y los de más: jefesX)
      for (const b of this.jefesX) if (!b.dead) { const m = r + 24 + b.r * 1.6; if (Math.abs(b.x - x) < m && y > b.y - b.body - m && y < b.y + m && fn(b) === false) return; }
    }
    // El jefe final como objetivo de las técnicas (desde la noche del 05-12-2026): en cuanto acaba su cinemática. No cae
    // nunca (vida infinita); lo que se le hace se suma en stats.finalDmg (hitEnemy) y se ve en su barra y en el resultado
    finalTarget() { const e = this.finalBoss; return e && !e.intro && !e.oculto && !this.cine && !this.inRift && !this.over ? e : null; } // (oculto: saltando delante de ti, js/juicio.js)
    enemiesIn(x, y, r) { const out = []; this.query(x, y, r, (e) => { const rr = r + e.r; if ((e.x - x) ** 2 + (e.y - y - (e.boss ? 0 : 0)) ** 2 < rr * rr) out.push(e); }); return out; }
    // (desde el 12-12-2026, solo los que se ven desde (x, y), sin un muro en medio: ver vista. Si el más cercano está
    // detrás de uno, el más cercano de los que se ven, de los 12 más cercanos; si no se ve ninguno, null)
    nearest(x, y, maxD = 9999, skip) {
      let best = null, bd = maxD * maxD, list = null;
      // un cofre muy cercano solo se apunta si no hay ningún enemigo bastante más cerca
      const consider = (e) => { if (e.dead || e.prop || (skip && skip.has(e))) return; let d = (e.x - x) ** 2 + (e.y - y) ** 2; if (e.chest) { if (d > 80 * 80) return; d *= 5; } if (list) { if (d < maxD * maxD) list.push([d, e]); return; } if (d < bd) { bd = d; best = e; } };
      const scan = () => { if (maxD < 220) this.query(x, y, maxD, consider); else { for (const e of this.enemies) consider(e); if (this.boss) consider(this.boss); for (const b of this.jefesX) consider(b); const fb = this.finalTarget(); if (fb) consider(fb); for (const c of this.chests) consider(c); } };
      scan();
      if (!best || this.vista(x, y, best.x, best.y)) return best;
      list = []; scan(); list.sort((u, v) => u[0] - v[0]);
      for (let i = 0; i < list.length && i < 12; i++) if (this.vista(x, y, list[i][1].x, list[i][1].y)) return list[i][1];
      return null;
    }
    // ¿Se ve (x2, y2) desde (x1, y1), en el suelo, sin un muro (las mesetas: solidAt) en medio? (12-12-2026, Sergio: «haz
    // que todos los ataques, ya sean del propio jugador o de los enemigos, choquen contra los muros»: lo que está detrás
    // de un muro no recibe los golpes de área ni se apunta.) Cada 4 px, sin mirar los 4 px de cada punta (los pies de
    // quien está pegado a un muro)
    vista(x1, y1, x2, y2) {
      const W = this.world, L = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(L / 4);
      for (let i = 1; i < n; i++) { const t = i / n; if (W.solidAt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return false; }
      return true;
    }
    // (17-12-2026, Sergio: «todos los ataques, absolutamente todos, deben chocar contra las paredes») Hasta dónde llega
    // (fracción del camino, de 0 a 1; 1: no choca) lo que sale de (x1, y1) hacia (x2, y2), en el suelo, sin pasar un muro
    // (solidAt). Como rayClip, pero lo que sale de quien vuela por encima de un muro (Shenlong sobre una meseta) no
    // choca con ese: sale de él y choca con el siguiente
    libre(x1, y1, x2, y2) {
      const W = this.world, n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
      let fuera = !W.solidAt(x1, y1);
      for (let i = 1; i <= n; i++) {
        const t = i / n, m = W.solidAt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
        if (!fuera) { if (!m) fuera = true; continue; }
        if (m) return (i - 1) / n;
      }
      return 1;
    }
    // El punto hasta donde llega desde (x1, y1) hacia (x2, y2) sin pasar un muro (libre): (x2, y2) mismo si llega; si no,
    // m px antes del muro (muro: true)
    hasta(x1, y1, x2, y2, m = 8) {
      const k = this.libre(x1, y1, x2, y2);
      if (k >= 1) return { x: x2, y: y2, muro: false };
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, d = Math.max(0, k * L - m);
      return { x: x1 + ((x2 - x1) * d) / L, y: y1 + ((y2 - y1) * d) / L, muro: true };
    }
    // El contorno de lo que se ve desde (x, y) hasta R px, en n direcciones (con libre; donde no hay muro, algo más allá
    // de R, para no cortar los bordes gruesos): para recortar el dibujo de lo que se extiende desde ahí (ondas, anillos,
    // alientos, círculos en el suelo) en los muros, con conVista. null si no hay ningún muro a su alcance
    poliVista(x, y, R, n = 180) {
      const V = new Float32Array(n * 2); let corta = false;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, c = Math.cos(a), s = Math.sin(a), k = this.libre(x, y, x + c * R, y + s * R);
        const d = k >= 1 ? R * 1.35 + 30 : k * R + 2; if (k < 1) corta = true;
        V[2 * i] = x + c * d; V[2 * i + 1] = y + s * d;
      }
      return corta ? V : null;
    }
    // dibuja fn recortado a V (poliVista; dy: a la altura a la que se dibuja). Sin V, tal cual
    conVista(ctx, V, cx, cy, fn, dy = 0) {
      if (!V) { fn(); return; }
      ctx.save(); ctx.beginPath(); ctx.moveTo(V[0] - cx, V[1] - cy + dy);
      for (let i = 2; i < V.length; i += 2) ctx.lineTo(V[i] - cx, V[i + 1] - cy + dy);
      ctx.closePath(); ctx.clip(); fn(); ctx.restore();
    }
    // Un ataque que choca con un muro en (x, y) (a la altura a la que va; c: su color): su choque, un destello pequeño con
    // chispas (fx 'choque', drawFx). Solo los que se ven, y no más de CHOQUE_MAX a la vez
    choque(x, y, c) {
      if (x < this.cam.x - 30 || y < this.cam.y - 30 || x > this.cam.x + this.vw + 30 || y > this.cam.y + this.vh + 30) return;
      const t = this.realTime; this.choques = (this.choques || []).filter((u) => u > t);
      if (this.choques.length >= CHOQUE_MAX) return;
      this.choques.push(t + CHOQUE_LIFE);
      this.addFx({ type: 'choque', x, y, c: c || '#ffffff', life: CHOQUE_LIFE, a0: Math.random() * TAU });
    }
    visibleEnemies() {
      const x0 = this.cam.x - 10, y0 = this.cam.y - 10, x1 = this.cam.x + this.vw + 10, y1 = this.cam.y + this.vh + 20;
      const out = this.enemies.filter((e) => !e.dead && e.x > x0 && e.x < x1 && e.y > y0 && e.y < y1);
      if (this.boss && !this.boss.dead) out.push(this.boss);
      for (const b of this.jefesX) if (!b.dead && b.x > x0 - b.r && b.x < x1 + b.r && b.y > y0 && b.y < y1 + b.top) out.push(b);
      const fb = this.finalTarget(); if (fb && fb.x > x0 && fb.x < x1 && fb.y > y0 && fb.y < y1 + fb.top) out.push(fb);
      return out;
    }
    updateEnemies(dt) {
      const P = this.P, far = Math.hypot(this.vw, this.vh) * 0.75 + 60;
      // los muros de las técnicas del jugador (efectos con `solid`: el Muro de Tierra, js/attacks.js) también los paran
      const solids = this._solids || (this._solids = []); solids.length = 0;
      for (const f of this.fx) if (f.solid) solids.push(f);
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        if (e.dead) { e.deadT += dt; if (e.deadT > e.deadDur) this.enemies.splice(i, 1); continue; }
        e.at += dt;
        e.flash = Math.max(0, e.flash - dt);
        let dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
        // (los que atacan el núcleo de la grieta dimensional de la búsqueda de las bolas de dragón, e.nuc: van a por él,
        // hasta su borde, y no a por ti; ver js/bolas.js)
        const N = e.nuc;
        if (N) {
          if (N.gone || N.roto || N.hecho) e.nuc = null;
          else { dx = N.x - e.x; dy = N.y - e.y; const dn = Math.hypot(dx, dy) || 1, k = Math.max(1, dn - N.r) / dn; dx *= k; dy *= k; d = Math.max(1, dn - N.r); }
        }
        // (saltando hacia ti, un enemigo de salto: lo lleva leapTick, por el aire, sin chocar ni apartarse)
        if (e.leap) { this.leapTick(e, dt); continue; }
        // (muy lejos, vuelve a salir por fuera de la pantalla; los de una horda, que salen más lejos, a más distancia aún)
        if (d > (e.horda ? far + WAVES.out[1] + 60 : far) && !e.boss) { const [nx, ny] = this.spawnPoint(); e.x = nx; e.y = ny; e.horda = false; continue; }
        const sp = e.spd * this.world.slowAt(e.x, e.y);
        // Si choca con un muro, lo rodea hacia el lado más prometedor (e.side, ver wallSide), pegado a él: a lo largo del
        // muro (su tangente, según hacia dónde le aparta: e.wnx, e.wny) y un poco hacia él, hasta que tiene vía libre hacia
        // su objetivo (viaLibre: así no vuelve de frente al rincón del que salía). (Hasta el 15-12-2026 giraba su paso
        // 1,25 rad hacia ese lado mientras wallT pasara de 0,12: al girar se despegaba del muro, wallT bajaba de 0,12,
        // volvía de frente, chocaba otra vez… y cambiaba de lado y de cara cada fotograma o dos, temblando contra la pared)
        let ux = dx / d, uy = dy / d;
        const RD = FOE.rodeo;
        if (e.rodea && e.side) {
          if (this.viaLibre(e, ux, uy, Math.min(d, RD.mira), solids)) { e.rodea = false; e.side = 0; e.wallT = 0; }
          else {
            const nx = e.wnx, ny = e.wny, tx = e.side > 0 ? ny : -ny, ty = e.side > 0 ? -nx : nx, gx = tx - nx * RD.hug, gy = ty - ny * RD.hug, gl = Math.hypot(gx, gy) || 1;
            ux = gx / gl; uy = gy / gl;
          }
        }
        let vx = ux * sp, vy = uy * sp;
        const st = this.foeAI(e, dt, d, dx, dy);
        if (st === -1) { vx = -vx * 0.8; vy = -vy * 0.8; } else if (st) { vx = 0; vy = 0; }
        // inmovilizado por una trampa (las de `hold` en su diseño, como la Costura de Sombras y la Atadura del Árbol, que
        // lo renuevan cada fotograma: e.held; js/attacks.js): no anda ni le apartan los demás. Sigue golpeando y lanzando
        // su técnica si puede (foeAI)
        const held = e.held > this.time || e.bindT > this.time; // (o atrapado por las Cadenas de Kurapika, chainTick)
        if (held) { vx = 0; vy = 0; }
        // (empujado, el Kiai del Barrido horizontal, se quitó la noche del 05-12-2026 con los efectos de los barridos)
        let mvx = vx * dt, mvy = vy * dt;
        // empujado por la arena de la Arena Protectora de Gaara (pushFoe; no si está inmovilizado)
        if (e.push) { const [px, py] = this.pushStep(e, dt); if (!held) { mvx += px; mvy += py; } }
        // su paso ahora (px/s): los Meteoritos apuntan a donde estará y el Ataque frontal busca al que se acerca (js/attacks.js)
        e.vx = vx; e.vy = vy;
        if (Math.abs(vx) > Math.max(1, sp * RD.cara)) e.face = vx > 0 ? 1 : -1; // (yendo casi en vertical, mira a donde miraba)
        // separación (los cofres empujan con más fuerza: son sólidos)
        let sx = 0, sy = 0;
        this.query(e.x, e.y, 10, (o) => { if (o === e || o.prop) return; const ox = e.x - o.x, oy = e.y - o.y, od = ox * ox + oy * oy, rr = e.r + o.r; if (od < rr * rr && od > 0.01) { const q = Math.sqrt(od), f = o.chest ? 2 : 1; sx += (ox / q) * (rr - q) * f; sy += (oy / q) * (rr - q) * f; } });
        if (!held) { mvx += sx * 0.5; mvy += sy * 0.5; }
        const tx = e.x + mvx, ty = e.y + mvy;
        let stuck = this.world.move(e, mvx, mvy);
        if (solids.length && !e.boss && this.pushFromSolids(e, solids)) stuck = true; // (rodea el muro como un edificio)
        if (stuck) {
          e.wallT += dt; e.libreT = 0;
          const nx = e.x - tx, ny = e.y - ty, nl = Math.hypot(nx, ny);
          // hacia dónde le aparta el muro (su normal): la de ahora, si le ha apartado de verdad (al doblar una esquina va girando)
          if (nl > 0.05) { e.wnx = nx / nl; e.wny = ny / nl; }
          if (!e.side && nl > 0.05) { e.side = this.wallSide(e, nx, ny, dx, dy); e.wx = e.x; e.wy = e.y; }
          if (e.side && e.wallT > RD.delay) e.rodea = true;
          // atascado en una esquina (en 1,5 s casi no ha avanzado a lo largo del muro): prueba por el otro lado. Si avanza,
          // sigue por el mismo (12-12-2026: con los muros largos de Konoha, cambiar de lado cada 1,6 s los dejaba yendo y
          // viniendo sin llegar nunca al final del muro)
          if (e.wallT > 1.6) {
            if (Math.hypot(e.x - (e.wx ?? e.x), e.y - (e.wy ?? e.y)) < 24) e.side = -e.side || 1;
            e.wx = e.x; e.wy = e.y; e.wallT = 0.13;
          }
        } else {
          // (despegado del muro: lo deja tras RD.suelta s sin tocarlo)
          e.wallT = Math.max(0, e.wallT - dt * 0.6); e.libreT = (e.libreT || 0) + dt;
          if (e.wallT <= 0 || e.libreT > RD.suelta) { e.side = 0; e.rodea = false; e.wallT = 0; }
        }
        if (this.vaults.length) this.pushFromVaults(e); // (los cofres normales ya apartan en la separación de arriba)
      }
    }
    // ¿Tiene el enemigo e vía libre L px en la dirección (ux, uy)? Sin muros (las mesetas y los elementos del mapa:
    // world.blocked, con 1 px de holgura) ni muros de técnicas (list: los de pushFromSolids) cada 8 px del camino
    viaLibre(e, ux, uy, L, list) {
      const W = this.world, r = Math.max(2, (e.r || 6) - 1), n = Math.max(1, Math.ceil(L / 8));
      for (let k = 1; k <= n; k++) {
        const x = e.x + ux * L * k / n, y = e.y + uy * L * k / n;
        if (W.blocked(x, y, r)) return false;
        if (list) for (const f of list) { const S = f.solid, px = Math.max(f.x - S.hw, Math.min(x, f.x + S.hw)); if ((x - px) ** 2 + (y - f.y) ** 2 < (S.r + r) ** 2) return false; }
      }
      return true;
    }
    // Por qué lado rodea un enemigo el muro con el que acaba de chocar (1 o -1: por qué tangente del muro va; ver arriba):
    // (nx, ny), hacia dónde le apartó el muro; (dx, dy), hacia su objetivo. Mira a lo largo del muro, a los dos lados, cuánto
    // falta para que se acabe (las mesetas: solidAt) y va por el más corto; si no lo sabe, por el que más le acerca
    wallSide(e, nx, ny, dx, dy) {
      const W = this.world, l = Math.hypot(nx, ny) || 1, ux = nx / l, uy = ny / l;
      let gx = -uy, gy = ux;
      if (gx * dx + gy * dy < 0) { gx = -gx; gy = -gy; }
      const px = e.x - ux * ((e.r || 6) + 6), py = e.y - uy * ((e.r || 6) + 6);
      if (W.solidAt(px, py)) {
        const end = (sx, sy) => { for (let k = 1; k <= 40; k++) if (!W.solidAt(px + sx * k * 16, py + sy * k * 16)) return k; return 99; };
        const a = end(gx, gy), b = end(-gx, -gy);
        if (b < a) { gx = -gx; gy = -gy; }
      }
      // (1: la tangente (ny, −nx) de su normal; −1: la contraria. Hasta el 15-12-2026 era hacia dónde giraba su paso hacia
      // su objetivo, dx · gy − dy · gx, que es lo mismo mientras su objetivo quede detrás del muro)
      return gx * uy - gy * ux > 0 ? 1 : -1;
    }
    onScreen(e, m = 0) { return e.x > this.cam.x + m && e.x < this.cam.x + this.vw - m && e.y > this.cam.y + 18 && e.y < this.cam.y + this.vh + 4; }
    // ritmo de las habilidades: más lentas al principio, más frecuentes a medida que pasa el tiempo
    skillPace() { return 1.35 - Math.min(0.45, this.wave() * 0.03); }
    // Proyectil de un enemigo o de un jefe (extra: lo que lleva además; h = altura del proyectil sobre el suelo, para
    // chocar con la base de los edificios)
    enemyShot(x, y, a, sp, dmg, extra) {
      const q = Object.assign({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 4, dmg, life: 4, a, h: 13 }, extra || {});
      // (17-12-2026: el que sale alto baja a 13 en lo que hay hasta tu pecho, de 60 a 400 px: ver updateEProj)
      if (q.h > 13 && q.hk === undefined) q.hk = (q.h - 13) / clamp(Math.hypot(this.P.x - x, this.P.y - 10 - y), 60, 400);
      this.eproj.push(q);
    }
    // ================= PRUEBAS DE DOMINIO (11-12-2026; ver js/data/dominio.js) =================
    // Su vida tras un golpe: la más baja de la partida (hasta el minuto 30, cuando llega el jefe final) y la más baja en la
    // pelea contra el jefe que haya ahora
    // (misiones y logros, 17-12-2026: por debajo de la mitad de la vida, la primera vez, y los jefes que hay ya no cuentan
    // como derrotados «sin bajar de la mitad de tu vida»)
    misHerido() {
      const P = this.P; if (P.hp >= P.hpMax * 0.5) return;
      if (this.stats.tMedia === null) this.stats.tMedia = this.time;
      if (this.boss && !this.boss.dead) this.boss.herido = true;
      for (const b of this.jefesX) if (!b.dead) b.herido = true;
    }
    domLow() {
      const D = this.dom, P = this.P; if (!D) return;
      const f = Math.max(0, P.hp / P.hpMax);
      if (this.time < FINAL_T) { if (f < D.low) D.low = f; if (P.hp <= 0) D.caido = true; }
      const b = this.boss; if (b && !b.dead && f < b.low) b.low = f;
    }
    // Un golpe a un enemigo o a un jefe (después de restarle la vida): src, la técnica (o lo que golpea: ver hitEnemy), tp,
    // su tipo, dealt, el daño que de verdad le ha quitado, crit, si fue crítico. Se apunta por «técnica|tipo» y, si cae, su
    // derrota (los jefes, aparte, con lo que duró la pelea y la vida más baja del personaje en ella)
    domHit(e, src, tp, dealt, crit) {
      const D = this.dom, key = src + '|' + (tp || '');
      D.d[key] = (D.d[key] || 0) + dealt;
      if (crit) D.c[key] = (D.c[key] || 0) + 1;
      if (e.boss) D.b[key] = (D.b[key] || 0) + dealt;
      if (e.hp > 0) return;
      if (e.boss) D.jefes.push({ id: e.id, s: Math.round((this.time - (e.t0 || 0)) * 10) / 10, low: e.low === undefined ? 1 : e.low, tp: tp || '' });
      else D.k[key] = (D.k[key] || 0) + 1;
    }
    // Lo de la partida para el resultado (js/save.js → SS.domRun): lo de arriba y, además, la vida recibida (rec), las
    // grietas ganadas, si llegó al minuto 30 (win), lo que aguantó (s), sus técnicas (tec) y las que tenía al máximo (max)
    domEnd(win) {
      const D = this.dom, P = this.P; if (!D) return null;
      const ML = SS.JUTSU_MAX_LVL || 5, atk = P.owned.filter((a) => !SS.isTecPasiva || !SS.isTecPasiva(a.id)); // (sin las técnicas pasivas: no son ataques; las adquiridas, también las de la reserva del Nexo)
      return { k: D.k, d: D.d, c: D.c, b: D.b, cura: Math.round(D.cura), rec: Math.round(this.stats.dmgTaken || 0), low: D.low, caido: D.caido, jefes: D.jefes,
        grietas: this.stats.riftWins.length, win: !!win, s: Math.floor(this.time), tec: atk.map((a) => a.id), max: atk.filter((a) => a.lvl >= ML).map((a) => a.id) };
    }
    // ================= DAÑO =================
    // o: noCrit, noNum (sin número de daño), color (el del número), src (a qué se apunta el daño en los resultados),
    // tipo (el del golpe, para la tabla de tipos; sin él, el de la técnica src, si lo es)
    hitEnemy(e, dmg, o = {}) {
      if (!e || e.dead || e.hp <= 0) return 0;
      if (e.chest) return this.hitChest(e);
      if (e.prop) return this.breakProp(e);
      if (e.gj && this.gjInmune(e)) return 0; // (un jefe de grieta cambiando de fase: no le hace nada)
      const S = this.S;
      // tabla de tipos (js/data/tipos.js): el tipo del golpe contra los del enemigo o el jefe (con dos, la media); lo que
      // no tiene tipo (el Sello explosivo, Nero), ×1
      const J = o.tipo === undefined && o.src && SS.JUTSU ? SS.JUTSU[o.src] : null, tp = o.tipo || (J && J.tipo);
      const tm = tp && e.tipos && e.tipos.length ? SS.tipoMulVs(tp, e.tipos) : 1;
      dmg *= tm;
      if (this.clima) dmg *= SS.climaMul(this.clima, tp); // (el clima del Desafío semanal: sus tipos pegan más, y los demás, menos)
      // la habilidad pasiva del personaje (pasDmg; no en el Sello explosivo, que ya mata o quita un trozo fijo)
      if (this.pas && o.src !== 'bomba') dmg *= this.pasDmg(e, tp, tm, o);
      // sus habilidades especiales (todas juntas: spMix): el Scouter Saiyan, más daño contra élites y jefes
      const sp = this.spMix();
      if (sp && sp.scouter && (e.elite || e.boss)) dmg *= 1 + sp.scouter;
      // las Cadenas de Kurapika, más contra los jefes; y Potclean (APR), más al enemigo marcado (al que se ha pegado)
      if (sp && sp.chains && e.boss) dmg *= 1 + sp.chains.boss;
      // Rika: más daño con las técnicas cuerpo a cuerpo (las de los perfiles de rika.prof)
      if (sp && sp.rika && o.src && SS.JUTSU && SS.JUTSU[o.src] && sp.rika.prof.includes(SS.JUTSU[o.src].prof)) dmg *= 1 + sp.rika.melee;
      // Zeus: más daño eléctrico (los golpes de tipo eléctrico, también su rayo)
      if (sp && sp.zeus && tp === 'electrico') dmg *= 1 + sp.zeus.elec;
      const pot = sp && sp.potclean && this.pot && this.pot.e === e ? sp.potclean : null;
      if (pot) dmg *= 1 + pot.mark;
      if (o.dot) e.dotT = this.time + 0.75; // (con daño continuo encima: las Trampas y el Círculo a distancia lo renuevan cada 0,5 s)
      let crit = false;
      if (!o.noCrit && Math.random() < S.crit) { dmg *= 1.5 + (S.critDmg || 0) + (this.pas && this.pas.critDmg ? this.pasCritDmg(tp) : 0); crit = true; } // (el crítico: ×1,5; más con el Destello Negro y la pasiva)
      // (la defensa: la parte del daño que paran, e.def. La de los jefes de la etapa 2 de la búsqueda de las bolas de
      // dragón, SS.BUSQUEDA.jefes, y desde el 18-12-2026 la de los enemigos normales, por su tramo de 5 minutos,
      // FOE.tramo, y la de siempre, FOE.toma, que ahora es 1: ninguna). El Sello explosivo gigante, que tumba a todos
      // los enemigos normales de la pantalla, se la salta (o.mata): con ella ya no los tumbaba (ni la tabla de tipos, el
      // clima o un escudo: siempre lo justo para tumbarlo)
      if (e.def) dmg *= 1 - e.def;
      if (o.mata) dmg = Math.max(dmg, e.hp + (e.shield > 0 ? e.shield : 0) + 1);
      dmg = Math.max(1, dmg);
      // el escudo que le ha puesto un enemigo de escudo (FOE_ROL.escudo) se lleva el golpe antes que su vida; si se acaba,
      // se rompe. (Lo que se lleva el escudo cuenta como daño hecho, en los resultados y en las Pruebas de Dominio)
      let sh = 0;
      if (e.shield > 0) { if (e.shieldT > this.time) { sh = Math.min(e.shield, dmg); e.shield -= sh; if (e.shield < 0.5) this.shieldBreak(e); } else e.shield = 0; }
      if (e.gj) dmg = this.gjTope(e, dmg, sh); // (y no se salta el final de su tramo de vida)
      const dealt = Math.min(dmg - sh, e.hp) + sh;
      e.hp -= dmg - sh; e.flash = 0.08;
      // Mangekyō Sharingan: un crítico (no de un daño continuo) a veces prende Amaterasu en el que sigue en pie. Godspeed
      // de Killua: un golpe (tampoco de daño continuo, ni otra descarga) a veces le electrocuta. Gear 5: a veces le hace
      // rebotar. Enma: le suma un stack de sangrado
      if (sp && !o.dot && e.hp > 0) {
        if (crit && sp.amaterasu && Math.random() < sp.amaterasu.chance) this.amaterasuOn(e, dmg, sp.amaterasu);
        if (sp.shock && !o.shock && Math.random() < sp.shock.chance) this.shockHit(e, dmg, sp.shock);
        if (sp.gear5 && !e.boss && !e.final && !e.push && Math.random() < sp.gear5.chance) this.gear5Bounce(e, sp.gear5);
        if (sp.bleed) this.bleedOn(e, dmg, sp.bleed);
      }
      // (cada golpe al marcado sube la deuda de Nen de Potclean; no los de daño continuo ni su propia explosión)
      if (pot && !o.dot && !o.pot) this.potHit(e, dealt, pot);
      if (e.final) this.stats.finalDmg = (this.stats.finalDmg || 0) + dmg; // (el jefe final: lo que se le hace, ver finalTarget)
      if (e.final && this.bq && this.bq.fase === 3) this.stats.juicioDmg = (this.stats.juicioDmg || 0) + dmg; // (y en su Juicio Final, para el Ranking)
      // (los empujones, kb y pull, y el aturdimiento, la ralentización y las quemaduras de los enemigos se quitaron el
      // 02-12-2026: ya no los daba nada. Desde el 05-12-2026, las quemaduras las da el Ataque frontal, por su cuenta, al
      // golpear (burnOn; ver js/attacks.js). El empujón, el aturdimiento y la congelación que dio el Barrido horizontal
      // unas horas esa noche se quitaron, a petición)
      // su número (TIPO_NUM): amarillo y grande si es crítico; si no, por la tabla de tipos, naranja y grande si es eficaz,
      // morado oscuro grisáceo si es poco eficaz y blanco si es normal (también los de los objetos especiales; o.color ya
      // no se usa aquí). El que se queda entero en el escudo de un enemigo, azul claro (SHIELD.num)
      if (!o.noNum && this.save.settings.dmgNums !== false) this.num(e.x + rand(-4, 4), e.y - (e.boss ? e.top : 36) - rand(0, 6), Math.round(dmg), crit ? TIPO_NUM.crit : sh >= dmg ? SHIELD.num : tm > 1 ? TIPO_NUM.eff : tm < 1 ? TIPO_NUM.weak : TIPO_NUM.normal, crit || tm > 1);
      const src = o.src || 'otros';
      this.stats.dmgBy[src] = (this.stats.dmgBy[src] || 0) + dealt;
      if (this.dom && !e.final) this.domHit(e, src, tp, dealt, crit);
      // (misiones: con qué cae; las técnicas, físicas o mágicas, y lo demás, las reliquias: el clon, Nero, Rika…)
      if (e.hp <= 0 && !e.boss && !e.dead && src !== 'otros') { const JJ = SS.JUTSU && SS.JUTSU[src]; if (!JJ) this.stats.killsEsp++; else if (this.catDe(JJ) === 'magica') this.stats.killsMag++; else this.stats.killsFis++; }
      if (e.hp <= 0) { if (e.boss) this.killBoss(e); else this.killEnemy(e); }
      return dmg;
    }
    // Llamas negras de Amaterasu (Mangekyō Sharingan; A: SS.SPECIALS[id].amaterasu) en el enemigo e tras un crítico de
    // hit de daño: arde A.dur s y cada A.tick s recibe A.k × hit por segundo (sin crítico ni tabla de tipos; en los
    // resultados, «Amaterasu»). Si ya ardía, se renueva (no se suma). Mientras, e.amaT (hasta cuándo: su silueta
    // oscurecida, ver drawEnemy) y sus llamas (drawAmaterasu). Los jefes también arden
    amaterasuOn(e, hit, A) {
      if (e.chest || e.prop || e.dead) return;
      e.amaT = Math.max(e.amaT || 0, this.time + A.dur);
      const o = e.amat, dps = hit * A.k;
      if (o && o.host === e && o.t < o.life) { o.life = o.t + A.dur; o.dps = Math.max(o.dps, dps); return; }
      const sc = e.boss ? Math.min(2.6, Math.max(1.2, (e.top || 76) / 40)) : 1;
      e.amat = this.addFx({ type: 'amat', host: e, x: e.x, y: e.y, life: A.dur, dps, tick: A.tick, next: A.tick, scale: sc, ysort: true, zy: 0.5, update: (G, f) => G.amatTick(f) });
    }
    // Descarga del Godspeed de Killua (K: SS.SPECIALS[id].shock) en el enemigo e tras un golpe de hit de daño: un rayo
    // que cae sobre él (fx zap) y le hace K.k × hit, de tipo K.tipo (Eléctrico), sin crítico; en los resultados,
    // «Godspeed»
    shockHit(e, hit, K) {
      if (e.chest || e.prop || e.dead) return;
      const y = e.y - (e.boss ? e.body : 18), L = GODSPEED.zap.len * (e.boss ? 1.6 : 1), pts = [];
      for (let i = 0; i <= 5; i++) pts.push([(i && i < 5 ? rand(-4, 4) : 0) + (i === 0 ? rand(-6, 6) : 0), -L + (L * i) / 5]);
      this.addFx({ type: 'zap', x: e.x, y, pts, life: GODSPEED.zap.life });
      this.hitEnemy(e, hit * K.k, { src: 'godspeed', tipo: K.tipo, noCrit: true, shock: true, color: '#9fd8ff' });
    }
    // Gear 5 (K: SS.SPECIALS[id].gear5): el golpe hace rebotar al enemigo (no a los jefes): sale empujado K.dist px en
    // K.time s, alejándose del jugador, dando dos botes (e.bounce: cuándo empezó; ver GEAR5 y drawEnemy)
    gear5Bounce(e, K) {
      if (e.chest || e.prop || e.dead) return;
      this.pushFoe(e, K.dist, K.time, '#ffffff'); e.bounce = this.time;
    }
    // Sangrado de Enma (B: SS.SPECIALS[id].bleed): cada golpe (no los de daño continuo) suma un stack de sangrado al
    // enemigo, hasta B.max, y lo renueva B.dur s; si pasan B.dur s sin golpearle, se le acaba. Mientras sangra, cada
    // B.tick s le hace stacks × B.k × el último golpe que le dio por segundo, sin tipo ni crítico; en los resultados,
    // «Enma». Se ve: gotas de sangre que le caen (fx 'sangre', una por stack)
    bleedOn(e, hit, B) {
      if (e.chest || e.prop || e.dead || e.hp <= 0) return;
      const f = e.bleed && e.bleed.host === e && e.bleed.t < e.bleed.life ? e.bleed : null;
      if (f) { f.n = Math.min(B.max, f.n + 1); f.hit = hit; f.life = f.t + B.dur; return; }
      e.bleed = this.addFx({ type: 'sangre', host: e, x: e.x, y: e.y, life: B.dur, n: 1, hit, k: B.k, tick: B.tick, next: B.tick, ysort: true, zy: 0.5, update: (G, f) => G.bleedTick(f) });
    }
    bleedTick(f) {
      const e = f.host; if (!e) return;
      if (e.dead || e.hp <= 0) { f.host = null; f.life = Math.min(f.life, f.t + 0.2); return; }
      f.x = e.x; f.y = e.y;
      while (f.t >= f.next - 1e-6 && f.next <= f.life + 1e-6) {
        f.next += f.tick;
        this.hitEnemy(e, f.n * f.k * f.hit * f.tick, { src: 'enma', dot: true, noCrit: true, tipo: null, color: '#ff5a64' });
        if (e.dead || e.hp <= 0) break;
      }
    }
    // gotas de sangre (fx 'sangre'): una por stack, cayendo de su cuerpo al suelo una y otra vez, con una manchita al llegar
    drawBleed(ctx, f, x, y) {
      const e = f.host, n = BLEED.base + f.n, h = PX.hash2, t = f.t, H = e && e.boss ? e.body || 36 : 24, w = e && e.boss ? 16 : 7;
      const a = !e ? Math.max(0, (f.life - f.t) / 0.2) : f.life - f.t < 0.3 ? (f.life - f.t) / 0.3 : 1;
      ctx.save(); ctx.globalAlpha = a;
      for (let i = 0; i < n; i++) {
        const T = BLEED.fall * (0.8 + 0.4 * h(i, 1, 93)), u = ((t + h(i, 2, 93) * T) % T) / T, px = x + (h(i, 3, 93) * 2 - 1) * w, y0 = y - H * (0.5 + 0.4 * h(i, 4, 93));
        const py = y0 + (y - 1 - y0) * u * u;
        ctx.fillStyle = '#5a0010'; ctx.fillRect(px - 0.9, py - 2.6, 1.8, 3.8); ctx.fillRect(px - 0.45, py - 3.3, 0.9, 0.8);
        ctx.fillStyle = '#d0001e'; ctx.fillRect(px - 0.55, py - 2.2, 1.1, 3);
        ctx.fillStyle = '#ff6a72'; ctx.fillRect(px - 0.35, py - 1.8, 0.5, 0.8);
        if (u > 0.85) { ctx.fillStyle = 'rgba(150,0,20,0.75)'; ctx.fillRect(px - 2, y - 1.2, 4, 1.2); }
      }
      ctx.restore();
    }
    // Potclean (APR) (habilidad especial, Compañero; K: SS.SPECIALS[id].potclean). Se pega al enemigo más fuerte de los
    // que están a menos de K.range px (un jefe antes que un élite, y un élite antes que uno normal; entre iguales, el de
    // más vida máxima) y le marca: le haces K.mark más de daño. Mientras no te peguen, la deuda de Nen (pot.fill, de 0 a
    // 1: la barrita) se llena sola, en K.fill s, y cada golpe que le das al marcado la adelanta 1/K.hits (y suma su daño
    // a pot.debt). Llena, explota sobre el marcado (potBoom); sin ninguno, se queda llena esperando a que aparezca uno.
    // Si te pegan, la deuda vuelve a 0 (hurtPlayer). Cuando el marcado muere o se queda lejos, busca otro (la deuda
    // sigue donde estaba); si aparece uno más fuerte (de una clase más alta), se cambia a él. Sin ninguno, vuelve a flotar
    // junto al jugador. (Hasta el 11-12-2026 solo la subían los golpes al marcado, 12 para llenarla, y se perdía al
    // cambiar de marcado; Sergio pidió que se llenara sola mientras no te peguen)
    // this.pot: { e: el marcado, fill, debt, x, y: dónde se dibuja (va volando hacia su sitio), look: cuándo vuelve a
    // buscar, happy, boom: el tiempo de sus fotogramas de contento y de explosión, t }
    potTick(dt) {
      const P = this.P, sp = this.spWith('potclean'), K = sp && sp.potclean;
      if (!K) { this.pot = null; return; }
      const pt = this.pot || (this.pot = { e: null, fill: 0, debt: 0, x: P.x, y: P.y - 40, look: 0, happy: 0, boom: 0, t: 0 });
      pt.t += dt; pt.happy = Math.max(0, pt.happy - dt); pt.boom = Math.max(0, pt.boom - dt);
      if (pt.boom <= 0 && P.hp > 0) pt.fill = Math.min(1, pt.fill + dt / K.fill);
      const cls = (e) => (e.boss ? 2 : e.elite ? 1 : 0), ok = (e) => e && !e.dead && e.hp > 0 && !e.chest && !e.prop && (!e.final || this.finalTarget() === e);
      let e = pt.e;
      if (e && (!ok(e) || Math.hypot(e.x - P.x, e.y - P.y) > K.range * 1.5)) e = null;
      if ((pt.look -= dt) <= 0 || !e) {
        pt.look = 0.4;
        let best = null, bs = -1;
        for (const o of this.visibleEnemies()) {
          if (!ok(o) || Math.hypot(o.x - P.x, o.y - P.y) > K.range) continue;
          const sc = cls(o) * 1e12 + Math.min(1e11, o.hpMax);
          if (sc > bs) { bs = sc; best = o; }
        }
        if (best && (!e || cls(best) > cls(e))) e = best;
      }
      pt.e = e;
      // su sitio: a un lado de la cabeza del marcado (del lado del jugador) o, sin ninguno, junto al jugador
      let tx, ty;
      if (e) { const s = P.x < e.x ? -1 : 1, h = this.potTop(e); tx = e.x + s * ((e.boss ? e.r * 0.8 : 9) + POT.side); ty = e.y - h * 0.8; }
      else { tx = P.x - (P.face || 1) * 16; ty = P.y - (P.set ? this.auraH(P.set) : 40) * 0.85; }
      const k = 1 - Math.exp(-POT.fly * dt); pt.x += (tx - pt.x) * k; pt.y += (ty - pt.y) * k;
      // la deuda llena: explota en cuanto llega junto al marcado
      if (pt.fill >= 1 && e && pt.boom <= 0 && P.hp > 0 && Math.hypot(tx - pt.x, ty - pt.y) < POT.reach) this.potBoom(e, K);
    }
    // la altura de la cabeza de un enemigo (lo alto de su dibujo) o de un jefe (su boca: su dibujo llega mucho más arriba,
    // con las colas o el cuerpo), en px del juego
    potTop(e) { return e.boss ? (e.mouth || e.body || 40) + 8 : e.set ? this.auraH(e.set) : 36; }
    // un golpe al marcado (no de daño continuo, ni de su explosión): adelanta la deuda 1/K.hits (explota en potTick)
    potHit(e, dealt, K) {
      const pt = this.pot; if (!pt || pt.boom > 0) return;
      pt.fill = Math.min(1, pt.fill + 1 / K.hits); pt.debt += dealt; pt.happy = POT.happy;
    }
    // Cobro de la deuda: explota sobre el marcado, que recibe K.dmg × la potencia del personaje (S.dmg, como Rika) más
    // K.k × el daño de los golpes que le diste durante la racha (pot.debt), sin crítico, igual que los que estén a menos
    // de K.r px de él; y todos quedan aturdidos (e.stunT: quietos, sin atacar) K.stun s (los jefes, K.stunBoss s; el jefe
    // final, no). En los resultados, «Potclean»
    potBoom(e, K) {
      const pt = this.pot, dmg = Math.max(1, K.dmg * this.S.dmg + pt.debt * K.k);
      pt.fill = 0; pt.debt = 0; pt.boom = POT.boom;
      const y = e.y - (e.boss ? e.body : 16);
      this.addFx({ type: 'ring', x: e.x, y, r0: 6, r1: K.r, c: '#ffe066', life: 0.4 });
      this.addFx({ type: 'ring', x: e.x, y, r0: 4, r1: K.r * 0.7, c: '#5ff0ff', life: 0.3 });
      this.cam.shake = Math.max(this.cam.shake, 3);
      SS.Audio && SS.Audio.sfx('boom');
      const hit = [e];
      for (const o of this.visibleEnemies()) if (o !== e && !o.dead && !o.chest && !o.prop && !o.final && Math.hypot(o.x - e.x, o.y - e.y) < K.r + (o.r || 0) && this.vista(e.x, e.y, o.x, o.y)) hit.push(o);
      for (const o of hit) {
        if (!o.final) o.stunT = Math.max(o.stunT || 0, this.time + (o.boss ? K.stunBoss : K.stun));
        this.hitEnemy(o, dmg, { src: 'potclean', noCrit: true, pot: true, color: '#ffe066' });
      }
    }
    // Cadenas de Kurapika (C: SS.SPECIALS[id].chains): con la cadena lista (P.cds.chains), atrapa al enemigo más peligroso a
    // menos de C.range px: un élite antes que uno normal; entre iguales, el que más daño hace y, si no, el más cercano. Los
    // jefes no se dejan (no son «vulnerables»). Queda inmovilizado C.dur s (e.bindT: ni anda, ni le apartan, ni ataca;
    // ver foeAI y updateEnemies), envuelto en cadenas (fx 'cadenas'), y la cadena vuelve a estar lista en C.cd s. Sin
    // ninguno cerca, espera lista
    chainTick() {
      const P = this.P, sp = this.spWith('chains'), C = sp && sp.chains;
      if (!C || P.cds.chains > 0 || P.hp <= 0 || this.over) return;
      let best = null, bs = -Infinity;
      for (const e of this.visibleEnemies()) {
        if (e.dead || e.hp <= 0 || e.chest || e.prop || e.boss || e.bindT > this.time) continue;
        const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > C.range || !this.vista(P.x, P.y, e.x, e.y)) continue; // (no a través de un muro)
        const sc = (e.elite ? 1e12 : 0) + Math.min(1e9, e.dmg || 0) * 1000 - d;
        if (sc > bs) { bs = sc; best = e; }
      }
      if (!best) return;
      P.cds.chains = C.cd; best.bindT = this.time + C.dur;
      this.addFx({ type: 'cadenas', host: best, x: best.x, y: best.y, life: C.dur + CHAINS.fade, hold: C.dur, ysort: true, zy: 0.5, update: (G, f) => { const h = f.host; if (!h) return; if (h.dead || h.hp <= 0) { f.host = null; f.life = Math.min(f.life, f.t + CHAINS.fade); return; } f.x = h.x; f.y = h.y; } });
      SS.Audio && SS.Audio.sfx('swoosh');
    }
    // Rika (K: SS.SPECIALS[id].rika): lista (P.cds.rika), se manifiesta contra el grupo más grande de enemigos a menos de
    // K.range px: el enemigo con más enemigos a menos de K.r px de él (con un jefe, cuenta por tres). Aparece entre el
    // jugador y ellos, se lanza a por ellos y, al llegar, golpea a todos los que estén a menos de K.r px: K.dmg × la
    // potencia del personaje (S.dmg), sin tipo; en los resultados, «Rika». Luego desaparece, y vuelve a estar lista en
    // K.cd s (con su cortina en el HUD). Sin enemigos cerca, espera lista
    rikaTick() {
      const P = this.P, sp = this.spWith('rika'), K = sp && sp.rika;
      if (!K || P.cds.rika > 0 || P.hp <= 0 || this.over) return;
      const vis = this.visibleEnemies().filter((e) => !e.dead && e.hp > 0 && !e.chest && !e.prop && Math.hypot(e.x - P.x, e.y - P.y) < K.range);
      let best = null, bs = 0;
      // (17-12-2026: va a por uno que se ve desde el personaje, sin un muro en medio; los de alrededor que golpea, igual)
      for (const e of vis) {
        if (!this.vista(P.x, P.y, e.x, e.y)) continue;
        let n = 0; for (const o of vis) if (Math.hypot(o.x - e.x, o.y - e.y) < K.r) n += o.boss ? 3 : 1;
        if (n > bs) { bs = n; best = e; }
      }
      if (!best) return;
      P.cds.rika = K.cd;
      const ix = best.x, iy = best.y, dx = ix - P.x, dy = iy - P.y, d = Math.hypot(dx, dy) || 1, back = Math.min(RIKA.from, d);
      const x0 = ix - (dx / d) * back, y0 = iy - (dy / d) * back, R = RIKA;
      this.addFx({ type: 'rika', x: x0, y: y0, x0, y0, x1: ix, y1: iy, face: dx >= 0 ? 1 : -1, K, hit: false, life: R.appear + R.run + R.after + R.fade, ysort: true, zy: 16, update: (G, f) => G.rikaStep(f) });
      this.addFx({ type: 'ring', x: x0, y: y0 - 16, r0: 4, r1: 26, c: '#b06cff', life: 0.3 });
      SS.Audio && SS.Audio.sfx('swoosh');
    }
    rikaStep(f) {
      const R = RIKA, u = Math.min(1, Math.max(0, (f.t - R.appear) / R.run)), e = u * u * (3 - 2 * u);
      f.x = f.x0 + (f.x1 - f.x0) * e; f.y = f.y0 + (f.y1 - f.y0) * e;
      if (f.hit || f.t < R.appear + R.run) return;
      f.hit = true;
      const K = f.K, dmg = K.dmg * this.S.dmg;
      this.addFx({ type: 'ring', x: f.x1, y: f.y1 - 14, r0: 8, r1: K.r, c: '#c58cff', life: 0.35 });
      this.addFx({ type: 'ring', x: f.x1, y: f.y1 - 14, r0: 4, r1: K.r * 0.6, c: '#ffffff', life: 0.2 });
      this.cam.shake = Math.max(this.cam.shake, 2);
      SS.Audio && SS.Audio.sfx('burst');
      for (const o of this.visibleEnemies()) if (!o.dead && o.hp > 0 && !o.chest && !o.prop && Math.hypot(o.x - f.x1, o.y - f.y1) < K.r + (o.r || 0) && this.vista(f.x1, f.y1, o.x, o.y)) this.hitEnemy(o, dmg, { src: 'rika', tipo: null, color: '#d7b0ff' });
    }
    // Rika (fx 'rika'; RIKA): su carrera, girada hacia donde va, apareciendo y desvaneciéndose, con su halo morado detrás
    drawRika(ctx, f, x, y) {
      const R = RIKA, im = R.img; if (!(im.complete && im.naturalWidth)) return;
      const a = f.t < R.appear ? f.t / R.appear : f.t > f.life - R.fade ? Math.max(0, (f.life - f.t) / R.fade) : 1;
      const fr = Math.floor(f.t * R.fps) % R.n, k = (R.base - R.top) / R.h, S = R.cell / k, cv = FX.pixCell(R, fr, this.rs / k);
      ctx.save(); ctx.globalAlpha *= a;
      const G = R.h * 1.1; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * R.glow;
      ctx.drawImage(halo('rika', '220,170,255', '170,80,255', '90,20,160'), x - G * 0.7, y - G * 0.85, G * 1.4, G);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a * 0.95; ctx.imageSmoothingEnabled = true;
      ctx.translate(x, y); if (f.face < 0) ctx.scale(-1, 1);
      ctx.drawImage(cv, -S / 2, 2 - R.base / k, S, S);
      ctx.restore();
    }
    // Sylph (Bell) (K: SS.SPECIALS[id].sylph): el hada vuela junto al jugador (this.sylph: { x, y, face, t }) y, lista
    // (P.cds.sylph), lanza K.n cuchillas de viento, una a cada uno de los K.n enemigos más cercanos a menos de K.reach px (si
    // hay menos, las que sobran van abiertas en abanico hacia el más cercano). Cada una vuela recta a K.spd px/s (con la
    // velocidad de proyectiles, ver addProj), atraviesa a K.pierce enemigos y les hace K.dmg × la potencia del personaje,
    // de tipo Viento; en los resultados, «Sylph». Vuelve a estar lista en K.cd s (con su cortina en el HUD)
    sylphTick(dt) {
      const P = this.P, sp = this.spWith('sylph'), K = sp && sp.sylph;
      if (!K) { this.sylph = null; return; }
      const H = P.set ? this.auraH(P.set) : 40, face = P.face || 1;
      // (a su espalda; con Zeus también, 10-12-2026, delante, para no taparse: Zeus va a la espalda)
      const sd = this.spWith('zeus') ? -SYLPH.side : SYLPH.side;
      const sy = this.sylph || (this.sylph = { x: P.x - face * sd, y: P.y - H * SYLPH.up, face, t: 0 });
      sy.t += dt;
      const tx = P.x - face * sd, ty = P.y - H * SYLPH.up, k = 1 - Math.exp(-SYLPH.follow * dt);
      sy.x += (tx - sy.x) * k; sy.y += (ty - sy.y) * k;
      if (Math.abs(tx - sy.x) > 2) sy.face = tx > sy.x ? 1 : -1; else sy.face = face;
      if (P.cds.sylph > 0 || P.hp <= 0 || this.over) return;
      const bx = sy.x, by = sy.y + Math.sin(sy.t * 3) * SYLPH.bob;
      const foes = this.visibleEnemies().filter((e) => !e.dead && e.hp > 0 && !e.chest && !e.prop && Math.hypot(e.x - bx, e.y - by) < K.reach)
        .sort((a, b) => Math.hypot(a.x - bx, a.y - by) - Math.hypot(b.x - bx, b.y - by)).slice(0, K.n);
      if (!foes.length) return;
      P.cds.sylph = K.cd;
      const J = SS.JUTSU && SS.JUTSU.cuchillasdeviento, dmg = K.dmg * this.S.dmg, yb = (e) => e.y - (e.boss ? e.body : 13);
      const a0 = Math.atan2(yb(foes[0]) - by, foes[0].x - bx);
      for (let i = 0; i < K.n; i++) {
        const T = foes[i], a = T ? Math.atan2(yb(T) - by, T.x - bx) : a0 + (i % 2 ? 1 : -1) * 0.3 * Math.ceil(i / 2);
        this.addProj({ prof: 'recto', part: 'proj', src: 'sylph', tipo: 'viento', art: J && J.art, color: '#8fe05a', x: bx, y: by, a, vx: Math.cos(a) * K.spd, vy: Math.sin(a) * K.spd,
          r: K.r, dmg, life: K.reach / K.spd, h: 12, pierce: K.pierce, onHit: (G, p, e) => { G.hitEnemy(e, p.dmg, { src: p.src, tipo: p.tipo }); G.addFx({ type: 'ring', x: e.x, y: yb(e), r0: 2, r1: 10, c: '#b6f59a', life: 0.18 }); } });
      }
      sy.face = foes[0].x >= bx ? 1 : -1;
      this.addFx({ type: 'ring', x: bx, y: by, r0: 3, r1: 14, c: '#b6f59a', life: 0.22 });
      SS.Audio && SS.Audio.sfx('swoosh');
    }
    // Zeus (K: SS.SPECIALS[id].zeus; this.zeus, la nube): sigue al jugador y, lista (P.cds.zeus), lanza un rayo al enemigo
    // más cercano a menos de K.reach px de ella, que rebota al más cercano a ese (a menos de K.jump px) que no haya
    // recibido, hasta K.n enemigos: a cada uno, K.dmg × la potencia del personaje (S.dmg), eléctrico (con la tabla de
    // tipos y el +K.elec de daño eléctrico de Zeus; en los resultados, «Zeus»). Al primero, con K.stun de probabilidad,
    // le aturde K.stunT s (K.stunBoss los jefes; el jefe final, no). Vuelve a estar lista en K.cd s (con su cortina en el
    // HUD). Sin enemigos cerca, espera lista
    zeusTick(dt) {
      const P = this.P, sp = this.spWith('zeus'), K = sp && sp.zeus;
      if (!K) { this.zeus = null; return; }
      const H = P.set ? this.auraH(P.set) : 40, face = P.face || 1, Z = ZEUS;
      const z = this.zeus || (this.zeus = { x: P.x - face * Z.side, y: P.y - H * Z.up, face, t: 0, fire: -1 });
      z.t += dt; if (z.fire >= 0) { z.fire += dt; if (z.fire >= Z.fire.length / Z.fireFps) z.fire = -1; }
      const tx = P.x - face * Z.side, ty = P.y - H * Z.up, k = 1 - Math.exp(-Z.follow * dt);
      z.x += (tx - z.x) * k; z.y += (ty - z.y) * k;
      if (z.fire < 0) { if (Math.abs(tx - z.x) > 2) z.face = tx > z.x ? 1 : -1; else z.face = face; }
      if (P.cds.zeus > 0 || P.hp <= 0 || this.over) return;
      const bx = z.x, by = z.y + Math.sin(z.t * 2.5) * Z.bob + 4, yb = (e) => e.y - (e.boss ? e.body : 16);
      const ok = (e) => !e.dead && e.hp > 0 && !e.chest && !e.prop;
      const vis = this.visibleEnemies().filter(ok), chain = [];
      let from = { x: bx, y: by + 13 }, range = K.reach;
      while (chain.length < K.n) {
        let best = null, bd = range;
        // (sin un muro en medio: desde el personaje, el primero, y desde el anterior, los demás)
        const gx = chain.length ? from.x : P.x, gy = chain.length ? from.y : P.y;
        for (const e of vis) { if (chain.includes(e)) continue; const d = Math.hypot(e.x - from.x, e.y - from.y); if (d < bd && this.vista(gx, gy, e.x, e.y)) { bd = d; best = e; } }
        if (!best) break;
        chain.push(best); from = best; range = K.jump;
      }
      if (!chain.length) return;
      P.cds.zeus = K.cd; z.fire = 0; z.face = chain[0].x >= bx ? 1 : -1;
      const pts = [[bx + z.face * 6, by]].concat(chain.map((e) => [e.x, yb(e)]));
      this.addFx({ type: 'zeus', pts, seed: Math.random() * 1000, life: Z.bolt.life });
      const dmg = K.dmg * this.S.dmg;
      chain.forEach((e, i) => {
        this.addFx({ type: 'ring', x: e.x, y: yb(e), r0: 3, r1: 14, c: '#ffe36a', life: 0.22 });
        if (i === 0 && !e.final && Math.random() < K.stun) e.stunT = Math.max(e.stunT || 0, this.time + (e.boss ? K.stunBoss : K.stunT));
        this.hitEnemy(e, dmg, { src: 'zeus', tipo: 'electrico', color: '#ffe36a' });
      });
      this.cam.shake = Math.max(this.cam.shake, 1.5);
      SS.Audio && SS.Audio.sfx('burst');
    }
    // Zeus (this.zeus; ZEUS): la nube, girada hacia donde va, meciéndose; al lanzar el rayo, con sus chispas
    drawZeus(ctx, cx, cy) {
      const z = this.zeus, P = this.P, Z = ZEUS, im = Z.img;
      if (!z || (this.over && P.hp <= 0) || !(im.complete && im.naturalWidth)) return;
      const fr = z.fire >= 0 ? Z.fire[Math.min(Z.fire.length - 1, Math.floor(z.fire * Z.fireFps))] : Z.idle[Math.floor(z.t * Z.fps) % Z.idle.length];
      const k = (Z.base - Z.top) / Z.h, S = Z.cell / k, cv = FX.pixCell(Z, fr, this.rs / k);
      const x = z.x - cx, y = z.y - cy + Math.sin(z.t * 2.5) * Z.bob;
      ctx.save();
      if (z.fire >= 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(halo('zeus', '255,250,210', '255,220,80', '200,150,0'), x - 18, y - 16, 36, 32); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
      ctx.translate(x, y); if (z.face < 0) ctx.scale(-1, 1);
      ctx.drawImage(cv, -S / 2, Z.h / 2 - Z.base / k, S, S);
      ctx.restore();
    }
    // el rayo de Zeus (fx 'zeus'): de la nube al primer enemigo y de uno a otro (f.pts), en tramos quebrados que cambian de
    // forma ZEUS.bolt.jag veces por segundo; amarillo con el centro casi blanco, y un destello en cada enemigo
    drawZeusBolt(ctx, f, cx, cy, k) {
      const h = PX.hash2, fi = Math.floor(f.t * ZEUS.bolt.jag), pts = f.pts;
      ctx.save(); ctx.globalAlpha = 1 - k * k; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const path = [];
      for (let i = 0; i + 1 < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), m = Math.max(3, Math.round(L / 12)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
        for (let j = i ? 1 : 0; j <= m; j++) {
          const u = j / m, off = j && j < m ? (h(fi + f.seed, i * 31 + j, 71) * 2 - 1) * Math.min(7, L * 0.12) : 0;
          path.push([x0 + (x1 - x0) * u + nx * off - cx, y0 + (y1 - y0) * u + ny * off - cy]);
        }
      }
      for (const [lw, c] of [[4.6, 'rgba(255,190,20,0.45)'], [2.2, 'rgba(255,226,80,0.9)'], [0.9, 'rgba(255,255,240,1)']]) {
        ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(path[0][0], path[0][1]);
        for (const p of path.slice(1)) ctx.lineTo(p[0], p[1]);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'lighter';
      for (const [x, y] of pts.slice(1)) ctx.drawImage(halo('zeus', '255,250,210', '255,220,80', '200,150,0'), x - cx - 11, y - cy - 11, 22, 22);
      ctx.restore();
    }
    // Sylph (this.sylph; SYLPH): su vuelo, girada hacia donde va, meciéndose, con un pequeño brillo verde detrás
    drawSylph(ctx, cx, cy) {
      const sy = this.sylph, P = this.P, im = SYLPH.img;
      if (!sy || (this.over && P.hp <= 0) || !(im.complete && im.naturalWidth)) return;
      const fr = Math.floor(sy.t * SYLPH.fps) % SYLPH.n, k = (SYLPH.base - SYLPH.top) / SYLPH.h, S = SYLPH.cell / k, cv = FX.pixCell(SYLPH, fr, this.rs / k);
      const x = sy.x - cx, y = sy.y - cy + Math.sin(sy.t * 3) * SYLPH.bob;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
      ctx.drawImage(halo('sylph', '230,255,200', '150,230,100', '60,160,40'), x - 13, y - 13, 26, 26);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
      ctx.translate(x, y); if (sy.face < 0) ctx.scale(-1, 1);
      ctx.drawImage(cv, -S / 2, SYLPH.h / 2 - SYLPH.base / k, S, S);
      ctx.restore();
    }
    // dibujo de las cadenas (fx 'cadenas'; CHAINS) alrededor de su enemigo, con su base en sus pies
    drawChains(ctx, f, x, y) {
      const im = CHAINS.img; if (!(im.complete && im.naturalWidth)) return;
      const h = f.host, H = (h && h.set ? this.auraH(h.set) : f.H || 36) * CHAINS.h; f.H = H / CHAINS.h;
      const fr = Math.min(CHAINS.n - 1, Math.floor(f.t * CHAINS.fps)), k = (CHAINS.base - CHAINS.top) / H, S = CHAINS.cell / k;
      const a = f.t > f.hold ? Math.max(0, 1 - (f.t - f.hold) / CHAINS.fade) : !h ? Math.max(0, (f.life - f.t) / CHAINS.fade) : 1;
      const cv = FX.pixCell(CHAINS, fr, this.rs / k);
      ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(cv, x - S / 2, y + CHAINS.drop - CHAINS.base / k, S, S);
      ctx.restore();
    }
    amatTick(f) {
      const e = f.host; if (!e) return;
      if (e.dead || e.hp <= 0) { f.host = null; f.life = Math.min(f.life, f.t + 0.2); return; } // (se apaga)
      f.x = e.x; f.y = e.y;
      while (f.t >= f.next - 1e-6 && f.next <= f.life + 1e-6) {
        f.next += f.tick;
        this.hitEnemy(e, f.dps * f.tick, { src: 'amaterasu', dot: true, noCrit: true, tipo: null, color: '#c07cff' });
        if (e.dead || e.hp <= 0) break;
      }
    }
    killEnemy(e) {
      if (e.dead) return;
      e.dead = true; e.deadT = 0;
      this.stats.kills++;
      if (this.spIds().length) this.stats.killsRel++; // (misiones: con una reliquia puesta)
      if (e.bq) this.bqFoe(e); // (uno de un evento de la búsqueda de las bolas de dragón: js/bolas.js)
      this.dropXp(e.x, e.y, e.xp);
      const luck = 1 + (this.S.luck || 0), r = Math.random() / luck; // (la suerte de la pasiva: todo un poco más a menudo)
      if (e.elite) {
        this.stats.elites++;
        this.rollKey('elite', e.x + 6, e.y); // (a veces, una llave: SS.KEY_DROPS)
        // (el Pergamino secreto, una subida de nivel más, la mitad de las veces, se quitó del juego el 21-11-2026, y los
        // tickets de invocación, el 01-12-2026)
        if (Math.random() < 0.35 * luck) this.drop('ramen', e.x, e.y + 6);
        this.drop('ryo', e.x, e.y - 4, Math.round(rand(10, 25)));
      } else {
        if (r < 0.013) this.drop('ramen', e.x, e.y);
        else if (r < 0.07) this.drop('ryo', e.x, e.y, Math.round(rand(1, 3)));
        else if (r < 0.07 + 0.0012) this.drop('magnet', e.x, e.y);
        else if (r < 0.07 + 0.0022) this.drop('bomb', e.x, e.y);
      }
    }
    // (src: quién la provoca, para la tabla de tipos de hurtPlayer)
    // (dura: lo que se ve su explosión; mientras, sigue haciendo daño: quedaDano. Sin decirlo, 0,5 s)
    explodeAt(x, y, r, dmg, hurtsPlayer, src, dura) {
      this.cam.shake = Math.max(this.cam.shake, 3);
      if (hurtsPlayer && Math.hypot(this.P.x - x, this.P.y - y) < r + 4 && this.vista(x, y, this.P.x, this.P.y)) this.hurtPlayer(dmg, src);
      if (hurtsPlayer) this.quedaDano(x, y, r, dmg, dura === undefined ? 0.5 : dura, src);
      SS.Audio && SS.Audio.sfx('boom');
    }
    // Lo que queda de un golpe (QUEDA): en (x, y), de radio r, durante dura s, dmg × QUEDA.dmg cada QUEDA.cada s si estás
    // dentro y sin un muro en medio (o, con o.tapa 'cob', sin nada que te cubra en la grieta: gjTapado). src: quien lo
    // lanza (su tipo de golpe, el de entonces); se acaba si cae (src.dead) o si o.vivo() deja de serlo (un jefe de la
    // grieta que ya no pelea). Va en this.zonas (updateZonas); fuera en los cambios de etapa y al entrar o salir de una
    // grieta. Lo que se ve es lo del propio ataque: esto no dibuja nada
    quedaDano(x, y, r, dmg, dura, src, o) {
      if (!(dura > QUEDA.min) || !(dmg > 0)) return;
      o = o || {};
      (this.zonas || (this.zonas = [])).push({ x, y, r, dmg: dmg * QUEDA.dmg, dura, t: 0, cd: QUEDA.cada, src, tipo: src && typeof src === 'object' ? src.tipoGolpe || null : null, tapa: o.tapa || null, vivo: o.vivo || null });
    }
    updateZonas(dt) {
      const L = this.zonas; if (!L || !L.length) return;
      const P = this.P;
      for (let i = L.length - 1; i >= 0; i--) {
        const z = L[i]; z.t += dt;
        if (z.t >= z.dura || (z.src && typeof z.src === 'object' && z.src.dead) || (z.vivo && !z.vivo())) { L.splice(i, 1); continue; }
        if ((z.cd -= dt) > 0) continue;
        const dentro = Math.hypot(P.x - z.x, P.y - z.y) < z.r + 4 && (z.tapa === 'cob' ? !(this.gjTapado && this.gjTapado(z.x, z.y, P.x, P.y)) : this.vista(z.x, z.y, P.x, P.y));
        if (!dentro) { z.cd = 0; continue; }
        z.cd = QUEDA.cada;
        const s = z.src && typeof z.src === 'object' ? z.src : null, t0 = s ? s.tipoGolpe : null;
        if (s && z.tipo) s.tipoGolpe = z.tipo;
        this.hurtPlayer(z.dmg, z.src);
        if (s && z.tipo) s.tipoGolpe = t0;
        if (this.zonas !== L) return;
      }
    }

    // ================= JEFES =================
    // Con su hoja de animación ('boss:<id>', ver SS.BOSSES): mira al jugador en 8 direcciones (look), camina hacia él
    // (walk) o se queda quieto (idle), hace su ataque (punch) antes de cada patrón y cae con su derrota (dead).
    // (extra: uno de los jefes de más, jefesX, que no ocupa this.boss ni su barra: los de la búsqueda de las bolas)
    spawnBoss(id, x, y, riftBoss, extra) {
      // vida con la escala de los jefes (BOSS_CURVE) y daño con la suya (bossDmgMul; desde el 15-12-2026: hasta entonces,
      // la de los enemigos, foeDmgMul; los de la búsqueda de las bolas, extra, siguen con las de entonces): los de las grietas,
      // RIFT_BOSS_HP de su vida (× RIFT_BOSS_VIDA) y RIFT_BOSS_DMG de su daño, según el número de grieta (nGr: la que es en
      // la partida, contada esta); los del mapa, MAP_BOSS.hp, y × MAP_BOSS.vida y .dano según el que es (mapBossN). Los de
      // la búsqueda de las bolas (extra), sin nada de esto: tienen lo suyo (js/bolas.js)
      const B = SS.BOSSES[id], min = this.escMin();
      // (los del mapa: el que es, contados los de más de MAP_BOSS.extra, pero como mucho el de su tramo de 3 minutos: los de
      // más son tan fuertes como el último de los de cada 3 minutos)
      if (!riftBoss && !extra) this.mapBossN = (this.mapBossN || 0) + 1;
      const nMapa = Math.min(this.mapBossN || 1, Math.floor(this.time / MAP_BOSS.every));
      const n = Math.max(1, riftBoss ? this.stats.riftsEntered : nMapa), deN = (L) => (extra ? 1 : L[Math.min(L.length, n) - 1]);
      const vidaX = riftBoss ? RIFT_BOSS_HP * deN(RIFT_BOSS_VIDA) : MAP_BOSS.hp * deN(MAP_BOSS.vida), danoX = deN(riftBoss ? RIFT_BOSS_DMG : MAP_BOSS.dano);
      // (los de la búsqueda, con la escala de los jefes de antes del 15-12-2026: SS.BUSQUEDA.jefes.escala)
      const X = extra && SS.BUSQUEDA ? SS.BUSQUEDA.jefes.escala : null, cv = X ? X.vida : BOSS_CURVE;
      const hp = B.hp * vidaX * Math.max(0.1, cv[0] * min + cv[1] * min * min);
      const Z = BOSS_SIZE, e = {
        boss: true, id, B, x, y, r: (B.r || 18) * Z, body: (B.body || 28) * Z, top: (B.top || 76) * Z, mouth: (B.mouth || 28) * Z,
        hp, hpMax: hp, spd: B.spd, dmg: B.dmg * danoX * (X ? X.base * this.bqDmgMul(min) : BOSS_DMG * this.bossDmgMul(min)), face: -1, look: 4, an: 'idle', at: 0, act: null, flash: 0,
        set: SS.Anim.get('boss:' + id), pt: 2.2, phase: 1, pat: null, patT: 0, dead: false, deadT: 0, deadDur: 0, hitCd: new Map(), rift: riftBoss,
        tipos: B.tipos || [], // sus tipos (tabla de tipos; SS.BOSS_TIPOS): sus golpes y patrones son del principal
        col: B.color || (this.inRift ? this.inRift.def.color : '#ffb04a'), // su color: aura y proyectiles
      };
      if (this.dif.hp !== 1) e.hp = e.hpMax = e.hp * this.dif.hp; // (la dificultad: más vida)
      e.t0 = this.time; e.low = this.P.hp / this.P.hpMax; // (Pruebas de Dominio: cuándo empezó la pelea y su vida más baja en ella)
      e.herido = this.P.hp < this.P.hpMax * 0.5; // (misiones: derrotarlo «sin bajar de la mitad de tu vida»; ver misHerido)
      if (riftBoss && this.gjInit) this.gjInit(e); // (los de las grietas: tres fases y sus ataques, js/jefes-grieta.js)
      // (los del mapa, desde el 15-12-2026, con los mismos ataques que en las grietas, todos desde el principio y sin sus
      // fases: su ritmo, el de siempre, BOSS_PACE, más deprisa al enfurecerse. Los de la búsqueda de las bolas, en js/bolas.js)
      else if (!extra && this.gjInit) this.gjInit(e, { mapa: true, ritmo: (b) => BOSS_PACE[b.phase === 2 ? 1 : 0] });
      this.addFx({ type: 'smoke', x, y: y - 20, life: 0.7, size: 2 });
      if (extra) { e.extra = true; this.jefesX.push(e); if (this.onScreen(e, 20)) this.cam.shake = Math.max(this.cam.shake, 3); return e; }
      this.boss = e;
      this.cam.shake = 6;
      this.cfg.ui.bossBar(e);
      return e;
    }
    killBoss(e) {
      if (!e.dead && !e.herido) this.stats.jefeSano++; // (misiones: sin bajar de la mitad de la vida en toda la pelea)
      e.dead = true; e.deadT = 0; e.hp = 0; e.act = null; e.pat = null; e.dashT = 0;
      // su derrota (y luego se desvanece): sigue dibujándose aparte, ya sin vida ni golpes
      const da = e.set && e.set.anims.dead;
      const ix = e === this.boss ? -1 : this.jefesX.indexOf(e); // (uno de los de más: jefesX)
      if (ix >= 0) {
        this.jefesX.splice(ix, 1);
        if (da) { e.deadDur = da.dur + 0.9; this.muertosX.push(e); } else this.freeBoss(e);
        if (this.bq && this.bqCae) this.bqCae(e); // (la búsqueda de las bolas: su barra pasa a otro)
      } else {
        if (da) { e.deadDur = da.dur + 0.9; this.dyingBoss = e; }
        this.boss = null;
        this.cfg.ui.bossBar(this.finalBoss); // si ya ha llegado el jefe final, la barra pasa a ser la suya
      }
      this.slowmo = 1;
      this.cam.shake = 10;
      this.addFx({ type: 'smoke', x: e.x, y: e.y - 20, life: 0.8, size: 2.4 });
      SS.Audio && SS.Audio.sfx('bossDown');
      const n = this.wave(), min = this.escMin();
      // experiencia: la de las grietas, algo más (crece con el minuto, como su vida)
      this.dropXp(e.x, e.y, (e.rift ? 60 + min * 14 : 30 + min * 9), 10);
      // (hasta el 01-12-2026 también soltaban tickets de invocación en corro: 5 los de las grietas y 2 los del mapa; desde
      // entonces, a veces una llave de la Tienda: SS.KEY_DROPS)
      this.rollKey(e.rift ? 'riftBoss' : 'mapBoss', e.x, e.y + 10);
      this.drop('ramen', e.x - 12, e.y);
      this.drop('ryo', e.x + 12, e.y, Math.round(60 + n * 12));
      if (e.rift) { this.riftWon(e); return; }
      this.stats.bossKills.push(e.id);
      this.banner(e.B.name + ' derrotado', '#ffd84a', 2);
      if (e.guard) this.bqJefe(e); // (un guardián dimensional de la búsqueda de las bolas de dragón: suelta su bola)
      // (hasta el 12-12-2026 los jefes del mapa no daban habilidad especial: solo los de las grietas, en riftWon. Desde
      // entonces, a veces la sueltan: SPECIAL_DROP)
      this.rollSpecial('mapBoss', e.x, e.y - 6);
    }
    // Las habilidades especiales que lleva (desde el 10-12-2026, con el Segundo y el Tercer objeto del Entrenamiento,
    // hasta tres): la del hueco principal (P.special: la del Objeto inicial o la que gana a los jefes de las grietas) y
    // las que le tocaron al azar al empezar (P.extras), en ese orden. Cada efecto (dash, pet, clones, block, seed…) lo
    // trae una sola: spWith(k) da la que lo tiene (o null) y spMix(), todas juntas en un objeto, para hitEnemy, que mira
    // varios a la vez. Se rehacen solas cuando cambian (_spSig)
    spIds() {
      const P = this.P; if (!P) return [];
      const sig = (P.special || '') + '|' + (P.extras ? P.extras.join() : '');
      if (this._spSig !== sig) {
        this._spSig = sig;
        this._spIds = [P.special].concat(P.extras || []).filter((k, i, a) => k && SS.SPECIALS && SS.SPECIALS[k] && a.indexOf(k) === i);
        this._spMix = this._spIds.length ? Object.assign({}, ...this._spIds.map((k) => SS.SPECIALS[k])) : null;
      }
      return this._spIds;
    }
    spWith(k) { for (const id of this.spIds()) if (SS.SPECIALS[id][k]) return SS.SPECIALS[id]; return null; }
    spMix() { this.spIds(); return this._spMix; }
    // al ponerse otra habilidad especial (id): sus estadísticas y, si cambia, la cámara (su zoom)
    // (y su recarga, la del bloqueo de la Arena Protectora de Gaara…, lista desde el primer momento)
    specialChanged(id) {
      const k = id && SS.spCdKey ? SS.spCdKey(SS.SPECIALS[id]) : null; if (k) this.P.cds[k] = 0;
      this.recalc(); if (this.camZoom() !== this.zoomNow) this.resize();
    }
    // Habilidad especial de un jefe derrotado (SS.SPECIALS): una al azar, todas con la misma probabilidad, menos las que
    // ya lleva (las que le salieron antes y dejó pueden volver a salir; hasta el 21-11-2026 cada una salía una sola vez
    // por partida). Con un hueco libre (el principal, P.special, o uno del Segundo y el Tercer objeto, P.slots), se la
    // queda ahí; con todos llenos, decide si cambia una de las suyas por la nueva (UI.specialGain; con varias, cualquiera
    // de ellas). done: al acabar. want: la que se ha recogido del suelo (SPECIAL_DROP), si aún no la lleva (si ya la
    // lleva, otra al azar)
    grantSpecial(done, want) {
      // (la regla Sin objetos del Desafío semanal: en su lugar, una bolsa de ShuriKoins, que viene sola hacia él)
      if (this.reto && this.reto.regla === 'sinObjetos') {
        const P = this.P, v = Math.round(150 + this.wave() * 25);
        this.picks.push({ type: 'ryo', icon: 'ryo', v, x: P.x, y: P.y - 10, t: 0, pop: 0.35, vx: rand(-20, 20), vy: -70, mag: true });
        this.banner('Sin reliquias: +' + v + ' ShuriKoins', '#ffd84a', 1.8);
        if (done) done();
        return;
      }
      const P = this.P, held = this.spIds().slice(), pool = Object.keys(SS.SPECIALS || {}).filter((k) => !held.includes(k));
      if (!pool.length || !this.cfg.ui.specialGain) { if (done) done(); return; }
      const id = want && pool.includes(want) ? want : pool[Math.floor(Math.random() * pool.length)];
      const free = held.length < (P.slots || 1), cur = free ? [] : held; // (las que puede cambiar por ella: ninguna si va a un hueco libre)
      if (free) { if (!P.special) P.special = id; else P.extras.push(id); this.specialChanged(id); }
      // i: cuál de las suyas (cur[i]) deja por la nueva; -1, ninguna
      this.cfg.ui.specialGain(this, id, cur, (i) => {
        const out = i >= 0 ? cur[i] : null;
        if (out) { if (out === P.special) P.special = id; else { const j = P.extras.indexOf(out); if (j >= 0) P.extras[j] = id; } this.specialChanged(id); }
        if (this.spIds().includes(id)) { this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 6, r1: 46, c: SS.SPECIALS[id].color, life: 0.5 }); this.banner(SS.SPECIALS[id].name, SS.SPECIALS[id].color, 1.6); }
        if (done) done();
      });
    }
    // (e: el jefe; si no se dice, this.boss. Los de más, jefesX, también pasan por aquí)
    updateBoss(dt, e = this.boss) {
      const P = this.P;
      e.at += dt; e.flash = Math.max(0, e.flash - dt);
      if (e.gj && this.gjBoss(e, dt)) return; // (los de las grietas: sus fases y transiciones, js/jefes-grieta.js)
      if (e.push) { const [px, py] = this.pushStep(e, dt); this.world.move(e, px, py); } // (la Arena Protectora de Gaara)
      if (e.nuc && this.bqNucJefe(e, dt)) return; // (va a por el artilugio de la búsqueda de las bolas de dragón: js/bolas.js)
      // aturdido por la explosión de Potclean (potBoom): quieto, sin atacar (lo que estaba haciendo se corta)
      if (e.stunT > this.time) { e.act = null; e.dashT = 0; e.pat = null; if (e.an !== 'idle') { e.an = 'idle'; e.wt = 0; } this.world.collide(e); return; }
      if (e.phase === 1 && (!e.gj || e.gj.mapa) && e.hp < e.hpMax * 0.5) { e.phase = 2; this.banner(e.B.name + ' se enfurece', '#ff5a5a', 1.4); this.addFx({ type: 'ring', x: e.x, y: e.y - e.body, r0: 10, r1: 90, c: '#ff3a3a', life: 0.5 }); }
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
      e.face = dx > 0 ? 1 : -1;
      let an = 'idle';
      if (e.act) {
        // su ataque: mira al jugador y lanza el patrón en el fotograma de golpe (sin hoja, al momento)
        const c = e.act; c.t += dt; e.look = look8(dx, dy);
        if (e.pat) e.patT -= dt; // (la espera de su patrón, p. ej. antes de embestir, ya cuenta)
        if (!c.fired && c.t >= c.ht) { c.fired = true; this.bossPattern(e); }
        if (c.t >= c.dur) e.act = null;
      } else if (e.dashT > 0) {
        e.dashT -= dt; this.world.move(e, e.dvx * dt, e.dvy * dt); an = 'dash';
        if (Math.abs(e.dvx) + Math.abs(e.dvy) > 1) e.look = look8(e.dvx, e.dvy);
      } else if (!e.pat) {
        const sp = e.spd * (e.phase === 2 ? 1.2 : 1);
        // (se para a 16 px de tocarle: con su cuerpo, r, más grande desde el 28-11-2026; antes, siempre a 40. Los de la
        // búsqueda de las bolas que pelean de lejos, a e.lejos)
        if (d > (e.lejos || e.r + 16)) { e.x += (dx / d) * sp * dt; e.y += (dy / d) * sp * dt; an = 'walk'; }
        e.look = look8(dx, dy);
        e.pt -= dt;
        if (e.pt <= 0) {
          e.pt = BOSS_PACE[e.phase === 2 ? 1 : 0] * rand(0.85, 1.15);
          const a = e.set && e.set.anims.punch;
          if (a) e.act = { t: 0, ht: (a.hit || 0) / a.fps, dur: a.dur, fired: false }; else this.bossPattern(e);
        }
      } else {
        e.patT -= dt;
        if (e.pat === 'spiral') { e.spT = (e.spT || 0) - dt; if (e.spT <= 0) { e.spT = 0.09; e.spA = (e.spA || 0) + 0.42; for (let k = 0; k < (e.phase === 2 ? 3 : 2); k++) this.enemyShot(e.x, e.y - e.mouth, e.spA + (k * TAU) / (e.phase === 2 ? 3 : 2), 95, e.dmg * 0.7, { h: e.mouth, tipo: e.tipos[0] }); } }
        if (e.patT <= 0) e.pat = null;
        e.look = look8(dx, dy);
      }
      // animación de caminar o quieto (wt: su tiempo; la embestida es caminar acelerado)
      if (an !== e.an) { e.an = an; e.wt = 0; } else e.wt = (e.wt || 0) + dt;
      this.world.collide(e);
      if (d < e.r + P.r + 4) this.hurtPlayer(e.dmg, e);
    }
    bossPattern(e) {
      if (e.gj) { this.gjAtaque(e); return; } // (los de las grietas: sus ataques, js/jefes-grieta.js)
      const P = this.P, B = e.B, list = B.pats, pat = list[Math.floor(Math.random() * list.length)];
      // (todo lo suyo, de su tipo principal: tabla de tipos)
      const a = Math.atan2(P.y - e.y, P.x - e.x), ph2 = e.phase === 2, dm = e.dmg, tp = e.tipos[0];
      const shot = (ang, sp = 115, mul = 0.8) => this.enemyShot(e.x, e.y - e.mouth, ang, sp, dm * mul, { h: e.mouth, tipo: tp });
      switch (pat) {
        case 'fan': { const n = ph2 ? 7 : 5; for (let i = 0; i < n; i++) shot(a + (i - (n - 1) / 2) * 0.17); break; }
        case 'ring': { const n = ph2 ? 20 : 14; for (let i = 0; i < n; i++) shot((i * TAU) / n + Math.random() * 0.2, 90); break; }
        case 'spiral': e.pat = 'spiral'; e.patT = 1.8; break;
        case 'snakes': for (let i = 0; i < (ph2 ? 6 : 4); i++) this.enemyShot(e.x, e.y - 18, a + (i - 1.5) * 0.4, 80, dm * 0.8, { home: 1.6, life: 5, h: 18, tipo: tp }); break;
        case 'dash': {
          const L = Math.max(30, 180 * this.world.rayClip(e.x, e.y, e.x + Math.cos(a) * 180, e.y + Math.sin(a) * 180)), x2 = e.x + Math.cos(a) * L, y2 = e.y + Math.sin(a) * L;
          e.pat = 'dashWait'; e.patT = 0.8;
          this.tele.push({ type: 'line', x: e.x, y: e.y - 6, x2, y2: y2 - 6, w: 16, t: 0.75, tMax: 0.75, onEnd: () => { e.dashT = 0.5; e.dvx = Math.cos(a) * L / 0.5; e.dvy = Math.sin(a) * L / 0.5; } });
          break;
        }
        case 'slam': { const n = ph2 ? 4 : 3; for (let i = 0; i < n; i++) { const x = P.x + (i ? rand(-40, 40) : 0), y = P.y + (i ? rand(-40, 40) : 0); this.tele.push({ type: 'circle', x, y, r: 30, t: 0.9 + i * 0.12, tMax: 0.9 + i * 0.12, onEnd: () => { this.explodeAt(x, y, 30, dm * 1.1, true, e); } }); } break; }
        case 'meteor': { const n = ph2 ? 12 : 8; for (let i = 0; i < n; i++) { const x = P.x + rand(-110, 110), y = P.y + rand(-80, 80); this.tele.push({ type: 'circle', x, y, r: 24, t: 0.8 + i * 0.12, tMax: 0.8 + i * 0.12, meteor: true, onEnd: () => { this.explodeAt(x, y, 24, dm, true, e); } }); } break; }
        case 'push': this.tele.push({ type: 'circle', x: e.x, y: e.y, r: 95, t: 0.9, tMax: 0.9, onEnd: () => { this.addFx({ type: 'ring', x: e.x, y: e.y - 10, r0: 10, r1: 110, c: '#f2f0ff', life: 0.4 }); const dd = Math.hypot(P.x - e.x, P.y - e.y); if (dd < 95 && this.vista(e.x, e.y, P.x, P.y)) { this.hurtPlayer(dm * 1.2, e); const kb = 420 * (1 - Math.min(0.9, this.pasSum('kbIn'))); P.dvx = ((P.x - e.x) / dd) * kb; P.dvy = ((P.y - e.y) / dd) * kb; P.dashT = 0.2; } this.cam.shake = 8; } }); break;
        case 'beam': { const L = Math.max(30, 260 * this.world.rayClip(e.x, e.y, e.x + Math.cos(a) * 260, e.y + Math.sin(a) * 260)), x2 = e.x + Math.cos(a) * L, y2 = e.y + Math.sin(a) * L; e.pat = 'beamWait'; e.patT = 1.1; this.tele.push({ type: 'line', x: e.x, y: e.y - 20, x2, y2: y2 - 20, w: 18, t: 0.9, tMax: 0.9, onEnd: () => { if (L < 259) this.choque(x2, y2 - (Math.sin(a) > 0 ? 0 : 20), SS.TIPOS && SS.TIPOS[tp] ? SS.TIPOS[tp].color : '#ff8a5a'); if (segDist(P.x, P.y - 10, e.x, e.y - 20, x2, y2 - 20) < 14) this.hurtPlayer(dm * 1.4, e); this.cam.shake = 6; } }); break; }
        case 'teleport': { const tx = P.x + rand(-70, 70), ty = P.y + rand(-60, 60); this.addFx({ type: 'smoke', x: e.x, y: e.y - 20, life: 0.5, size: 1.4 }); e.x = tx; e.y = ty; this.addFx({ type: 'smoke', x: tx, y: ty - 20, life: 0.5, size: 1.4 }); this.tele.push({ type: 'timer', ataque: true, t: 0.35, tMax: 0.35, onEnd: () => { if (!e.dead) { const a2 = Math.atan2(P.y - e.y, P.x - e.x); for (let i = 0; i < 5; i++) shot(a2 + (i - 2) * 0.2); } } }); break; }
      }
    }

    // ================= JEFE FINAL =================
    // Shenron (FINAL_BOSS) llega al minuto 30 y no se le puede derrotar: no está en la rejilla de enemigos (los golpes no
    // lo tocan) y atraviesa los edificios. Te ataca de lejos y cada vez más cerca, más deprisa y más fuerte (FINAL_FIGHT,
    // updateFinal); su contacto es mortal: solo se le puede esquivar para ganar tiempo para el récord (hasta el
    // 20-11-2026, el Kawarimi también lo atravesaba). Su llegada es una cinemática (05-12-2026, ver updateCine): la
    // partida se para, la cámara va hasta donde aparece, baja del cielo despacio, ruge, la cámara vuelve al personaje, sale
    // su nombre en grande y empieza la lucha, con su música (la de la batalla final, 'final' en js/audio.js).
    summonFinal() {
      // desde el minuto 30 ya no hay grietas: si quedaba un portal abierto sin entrar, se cierra (con su animación)
      if (this.portal && this.portal.closing === undefined) this.portal.closing = 0;
      // el jefe final tiene su propio terreno, el Santuario Celestial (hasta el 05-12-2026, el Coliseo Final): una
      // plataforma cerrada alrededor del personaje. Lo que quede fuera se queda en su borde (enemigos), desaparece
      // (cofres) o vuela hacia el personaje (botín)
      this.setTerrain('final');
      const W = this.world;
      for (const p of this.picks) if (W.outside(p.x, p.y, 10)) p.mag = true;
      // en la batalla final solo está él (09-12-2026, a petición): los enemigos que quedaban, el jefe del mapa y el que
      // iba a salir se desvanecen en humo (sin botín), y sus proyectiles desaparecen
      for (const f of this.enemies) if (!f.dead && this.onScreen(f, -40)) this.addFx({ type: 'smoke', x: f.x, y: f.y - 14, life: 0.5, size: 1 });
      this.enemies = []; this.eproj = []; if (this.horda) this.hordaFin();
      this.tele = this.tele.filter((q) => q.type !== 'spawnBoss');
      if (this.boss) { this.addFx({ type: 'smoke', x: this.boss.x, y: this.boss.y - 30, life: 0.6, size: 1.6 }); this.freeBoss(this.boss); this.boss = null; this.cfg.ui.bossBar(null); }
      // aparece al norte del personaje, a CINE.dist (dentro de la arena), mirando hacia la cámara (abajo); hasta que se
      // abre la brecha no se ve (alpha)
      const P = this.P, D = Math.min(CINE.dist, W.bound ? W.bound - 60 : CINE.dist);
      // (desde la noche del 05-12-2026 se le puede golpear, como a un jefe: boss, su cuerpo body y su cabeza top para las
      // técnicas y los números; con vida infinita, no cae nunca: lo que se le hace se suma en stats.finalDmg, ver
      // finalTarget)
      const e = { final: true, boss: true, B: FINAL_BOSS, x: P.x, y: P.y - D, r: FINAL_BOSS.r, body: FINAL_BOSS.body, top: FINAL_BOSS.top, hp: Infinity, hpMax: Infinity, flash: 0, face: 1, look: 4, t: 0, ringT: 1.2, an: 'spawn', at: 0, alpha: 0, intro: true };
      this.finalBoss = e; this.stats.finalDmg = 0;
      SS.Anim.need(FINAL_SET);
      if (this.shPre) this.shPre(); // (el aspecto de sus ataques se va horneando durante su cinemática: js/shenron.js)
      // su hoja, preparada poco a poco durante la cinemática (sus fotogramas mirando a la cámara, reducidos a la
      // resolución de la pantalla y descodificada fuera del hilo principal: sin tirones al aparecer)
      this.finalJob = SS.Anim.prepare(FINAL_SET, ['spawn', 'roar', 'idle', 'walk', 'punch'], this.rs * this.finalScale({ k: FINAL_BOSS.sheet.k }));
      // la cinemática: la cámara sale de donde está; el HUD se aparta, la música se apaga y retumba el suelo
      this.cine = { t: 0, from: { x: this.cam.x, y: this.cam.y }, wait: 0, pulse: 0, red: 0 };
      this.P.act = null;
      if (this.cfg.ui.cine) this.cfg.ui.cine(true);
      if (SS.Audio) { if (SS.Audio.stopMusic) SS.Audio.stopMusic(1.6); SS.Audio.sfx('rumble'); }
      this.cam.shake = 3;
      // (la partida de prueba de Shenlong, ?shenlong: sin la búsqueda de las bolas, directamente su etapa 3 en la arena
      // redonda, js/bolas.js → bqFase3; desde el 18-12-2026, sin su cinemática: ya luchando, con el destello y «Fase 3 ·
      // ¡Juicio Final!». Sergio: «haz que en la prueba esté directamente en la fase 3»)
      if (this.pruebaShenlong && this.bqStart) { const J = this.finalJob; this.cine = null; this.bqStart(); this.bqFase3(false); if (this.cine) { this.cine.prueba = true; this.endCine(); this.finalJob = J; } return; }
      // (la de las siete bolas, ?siete: sin su cinemática ni el cambio de etapa, Shenlong ya rondando, con seis bolas y la
      // séptima a punto de caer; js/bolas.js → bqPruebaSiete)
      if (this.pruebaSiete && this.bqStart) {
        this.cine = null; e.intro = false; e.alpha = 1; e.an = 'idle'; e.at = 0; e.t = 0; e.wake = CINE.wake;
        if (this.cfg.ui.cine) this.cfg.ui.cine(false);
        this.cfg.ui.bossBar(e);
        if (SS.Audio) SS.Audio.music('final');
        this.bqStart(); this.bqPruebaSiete();
        return;
      }
      // empieza la etapa 2 (la búsqueda de las bolas de dragón): fuera los ataques que quedaban, destello y su nombre
      this.cambioFase(2);
    }
    // Lo de los ataques de los enemigos y de los jefes que seguía en marcha, fuera (17-12-2026, Sergio: «soluciona que
    // cuando se cambia de fase aparezcan por ahí los ataques»: se quedaban quietos en la pantalla durante las cinemáticas
    // y luego seguían, y los avisos del suelo aún golpeaban): sus proyectiles, los avisos del suelo y lo que iban a lanzar
    // (los temporizadores de ataque, q.ataque; los demás temporizadores son de la partida y se quedan), lo de los ataques
    // de los jefes de js/jefes-grieta.js (también lo que solo se ve, que no es de ningún jefe: gjFin) y lo de Shenlong (sh,
    // js/shenron.js). Y lo que se quedaba quieto en el aire: los proyectiles de tus técnicas y los números de daño
    limpiaAtaques() {
      this.eproj = []; this.sh = []; this.proj = []; this.nums = []; this.zonas = [];
      this.tele = this.tele.filter((q) => q.type === 'timer' && !q.ataque);
      for (const e of this.enemies) e.fuse = null; // (los de explota que se estaban encendiendo se apagan: su aviso ya no está)
      if (this.gjFin) this.gjFin();
      if (this.bqLimpia) this.bqLimpia(); // (los meteoritos de la búsqueda de las bolas de dragón: js/bolas.js)
    }
    // Y lo que quedaba en el suelo y en el mapa (18-12-2026, Sergio: «siguen apareciendo los ataques, orbes, grietas y
    // demás objetos al pasar de fase 1 a fase 2 y también al pasar de fase 2 a fase 3, soluciónalo»): los orbes de
    // experiencia y lo demás que había por recoger (las llaves y las ShuriKoins se apuntan, sin más; lo demás, fuera), el
    // portal de la grieta (sin su animación de cierre), los cofres de la fase anterior (los del mapa nuevo vuelven a
    // salir) y lo que se veía de tus técnicas y de los golpes (fx: anillos, rayos, marcas…; las cinemáticas ponen los
    // suyos después)
    limpiaSuelo() {
      for (const p of this.picks) {
        if (p.type === 'key' && p.k) this.stats.keys[p.k] = (this.stats.keys[p.k] || 0) + 1;
        else if (p.type === 'ryo') this.stats.ryo += p.v;
      }
      this.picks = []; this.portal = null;
      this.chests = []; this.vaults = []; this.openChests = []; this.breakables = []; this.chestScan = 0; this.propScan = 0;
      this.fx = [];
    }
    // Un cambio de etapa (17-12-2026, Sergio: «cuando se cambia de fase 1 a la 2 o de fase 2 a la 3 haya un destello
    // blanco y salga …»): al llegar Shenlong en el minuto 30 (n = 2, summonFinal) y al empezar la etapa 3 de la búsqueda de
    // las bolas de dragón (n = 3, bqFase3 en js/bolas.js). Fuera los ataques (limpiaAtaques), toda la pantalla (también el
    // HUD) se pone blanca y se va apagando (UI.destello; con «Menos sacudidas y destellos», un velo blanco suave) y sale el
    // nombre de la etapa en grande (SS.BUSQUEDA.etapas, UI.fasePop)
    cambioFase(n) {
      this.limpiaAtaques();
      this.limpiaSuelo();
      if (this.cfg.ui.destello) this.cfg.ui.destello(!!this.save.settings.lowFx);
      const E = SS.BUSQUEDA && SS.BUSQUEDA.etapas && SS.BUSQUEDA.etapas[n];
      if (E && this.cfg.ui.fasePop) this.cfg.ui.fasePop(E.fase, E.name, E.color);
    }
    // Escala de dibujo del jefe final: su tamaño (FINAL_BOSS.size), ajustado como el de los jefes (bossScale) para que
    // cada píxel de su hoja ocupe un número entero de píxeles de pantalla si con eso no cambia más de un 10 %
    finalScale(set) { return FINAL_BOSS.size * SS.Anim.crisp({ k: set.k / FINAL_BOSS.size }, this.rs); }
    // La cinemática de su llegada (CINE): mientras dura, solo avanzan ella, la cámara, el cambio de terreno, los efectos
    // que solo se ven (anillos, humo: los que no tienen update) y el reposo del personaje; el reloj se queda en el 30:00.
    // Si su hoja aún no ha llegado cuando se va a abrir la brecha, la espera (como mucho 8 s; sin ella, se ve su aura)
    updateCine(dt) {
      const C = this.cine, e = this.finalBoss, P = this.P, FX0 = SS.Audio;
      const T1 = CINE.pan, T2 = T1 + CINE.hold, T3 = T2 + CINE.spawn, T4 = T3 + CINE.stay, T5 = T4 + CINE.back;
      if (this.finalJob && this.finalJob.state !== 'ready' && this.finalJob.state !== 'failed') this.finalJob.step(4);
      let ct = dt;
      if (C.t < T2 && C.t + dt >= T2 && !SS.Anim.get(FINAL_SET) && C.wait < 8) { C.wait += dt; ct = Math.max(0, T2 - 1e-4 - C.t); }
      const t0 = C.t, t = (C.t += ct), at = (x) => t0 < x && t >= x;
      this.bars = Math.min(1, this.bars + dt * 1.6);
      if (this.fade && (this.fade.t += dt) >= this.fade.dur) this.fade = null;
      for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; if (f.update) continue; f.t += dt; if (f.t >= f.life) this.fx.splice(i, 1); }
      this.cam.shake = Math.max(0, this.cam.shake - dt * 14);
      this.flashT = Math.max(0, this.flashT - dt);
      // el personaje, quieto mirando hacia él
      if (P.anim !== 'idle') { P.anim = 'idle'; P.at = 0; } else P.at += dt;
      P.look = look8(e.x - P.x, e.y - P.y); if (Math.abs(e.x - P.x) > 2) P.face = e.x > P.x ? 1 : -1;
      // cámara: del personaje a la brecha (suave), quieta mientras aparece y aúlla, y de vuelta al personaje
      const pc = { x: P.x - this.vw / 2, y: P.y - 16 - this.vh / 2 }, bc = { x: e.x - this.vw / 2, y: e.y - 78 - this.vh / 2 };
      let A = bc, B = bc, k = 1;
      if (t < T1) { A = C.from; k = ease(clamp(t / T1, 0, 1)); } else if (t >= T4) { B = pc; k = ease(clamp((t - T4) / CINE.back, 0, 1)); }
      this.cam.x = A.x + (B.x - A.x) * k; this.cam.y = A.y + (B.y - A.y) * k;
      // la brecha se anuncia: un zumbido que sube y chispas donde va a abrirse
      if (at(T1 - 0.5)) { FX0 && FX0.sfx('breach'); this.addFx({ type: 'ring', x: e.x, y: e.y - 70, r0: 2, r1: 30, c: '#ff3a7a', w: 2, life: 0.6 }); }
      // se abre (su animación de aparición, despacio): fogonazo, temblor y anillos
      if (at(T2)) {
        e.an = 'spawn'; e.at = 0; this.flashT = 0.3; this.cam.shake = 8; C.pulse = 0.6;
        this.addFx({ type: 'ring', x: e.x, y: e.y - 70, r0: 6, r1: 150, c: '#ff2a6a', w: 3, life: 0.9 });
        FX0 && FX0.sfx('boom');
      }
      if (t >= T2 && t < T3) {
        // (aparece en 0,25 s, tapado por el fogonazo, para que se vea enroscado antes de subir; hasta la noche del
        // 05-12-2026, en 0,5 s)
        e.at = t - T2; e.alpha = Math.min(1, (t - T2) / 0.25);
        // latidos de la brecha mientras sale: un temblor y un anillo cada poco
        if ((C.pulse -= dt) <= 0) { C.pulse = 0.55; this.cam.shake = Math.max(this.cam.shake, 3.5); this.addFx({ type: 'ring', x: e.x, y: e.y - 60, r0: 10, r1: 90, c: '#c81a6a', w: 2, life: 0.7 }); }
      }
      // el rugido (con las fauces abiertas; su alarido de dragón, roar en js/audio.js); gran temblor, la pantalla se tiñe de rojo y tres
      // ondas (sin humo: su mancha oscura lo tapaba)
      if (at(T3)) {
        e.an = 'roar'; e.at = 0; e.alpha = 1; this.flashT = 0.35; this.cam.shake = 14;
        for (let i = 0; i < 3; i++) this.addFx({ type: 'ring', x: e.x, y: e.y - 70, r0: 12 + i * 22, r1: 240 + i * 70, c: i ? '#8a0a3a' : '#ff2a5a', w: 4 - i, life: 1 + i * 0.35 });
        FX0 && FX0.sfx('roar'); // (su alarido de dragón, js/audio.js)
        if (this.pad && SS.Input) SS.Input.vibrate(this.save.settings, 1, 1, 900);
      }
      if (t >= T3) { e.at += dt; const h = (t - T3) / 2.6; C.red = h < 1 ? Math.sin(Math.min(1, h * 4) * Math.PI / 2) * (1 - h) : 0; if (h < 1) this.cam.shake = Math.max(this.cam.shake, 7 * (1 - h)); }
      if (t >= T5) this.endCine();
    }
    // Fin de la cinemática: sale su nombre en grande, vuelve el HUD con su barra, suena la música de la batalla final y
    // empieza la persecución (con CINE.grace s de invulnerabilidad para el personaje). El premio por llegar al minuto 30,
    // una llave única de la Tienda, se ve ahora (se guarda al terminar la partida, en endRun)
    endCine() {
      const e = this.finalBoss, P = this.P, f3 = this.cine && this.cine.f3, prueba = this.cine && this.cine.prueba;
      this.cine = null; this.finalJob = null;
      e.intro = false; e.alpha = 1; e.an = 'idle'; e.at = 0; e.t = 0; e.wake = CINE.wake;
      if (this.cfg.ui.cine) this.cfg.ui.cine(false);
      // (la de la etapa 3 de la búsqueda de las bolas de dragón: vuelve a llegar, ahora a por todas; js/bolas.js)
      if (f3) {
        // (en la prueba, ?shenlong, sin su nombre en grande: ya sale «Fase 3 · ¡Juicio Final!»)
        if (this.cfg.ui.finalIntro && !prueba) this.cfg.ui.finalIntro(FINAL_BOSS, 'Ahora va a por todas: aguanta todo lo que puedas');
        this.cfg.ui.bossBar(e);
        P.inv = Math.max(P.inv, CINE.grace);
        if (SS.Audio) SS.Audio.music('final');
        this.bqFase3Lucha();
        return;
      }
      const bq = !!this.bqStart; // (la búsqueda de las bolas de dragón: js/bolas.js)
      if (this.cfg.ui.finalIntro) this.cfg.ui.finalIntro(FINAL_BOSS, bq ? 'Te rondará mientras buscas las bolas de dragón' : null); else this.banner('¡' + FINAL_BOSS.name + ' ha despertado!', '#ff3a4a', 3, true);
      this.cfg.ui.bossBar(e);
      P.inv = Math.max(P.inv, CINE.grace);
      this.stats.keys.unica++;
      if (this.cfg.ui.keyFlash) this.cfg.ui.keyFlash('unica');
      if (SS.Audio) { SS.Audio.music('final'); SS.Audio.sfx('keyGet'); }
      if (bq) { this.waveMark = Math.floor(this.time / WAVES.every); this.mapBossMin = Math.floor(this.time / 60); this.mapBossVa = null; this.bqStart(); }
    }
    // La lucha contra Shenron (FINAL_FIGHT): se queda a su distancia, rodeándote (cambia de sentido cada pocos segundos), y
    // te ataca de lejos (finalPattern), antes de cada ataque con su gesto (punch: se encoge y abre las fauces) casi quieto.
    // Con el tiempo se acerca, va más deprisa, ataca más a menudo y más fuerte, y con ataques nuevos, hasta alcanzarte. Si
    // te tiene cerca, muerde una y otra vez; su contacto es mortal. Vuela: no choca con nada, pero no se aleja de la
    // plataforma del Santuario Celestial (world.fly)
    updateFinal(dt) {
      const e = this.finalBoss, P = this.P, F = FINAL_FIGHT;
      // (su hoja, aún preparándose: en la prueba ?shenlong, que empieza sin cinemática, y en la de las siete, ?siete)
      if (this.finalJob && this.finalJob.state !== 'ready' && this.finalJob.state !== 'failed') this.finalJob.step(4);
      e.flash = Math.max(0, e.flash - dt); // (el destello de cada golpe que recibe)
      if (this.sh && this.sh.length) this.shTick(dt); // (sus ataques de js/shenron.js que están en marcha)
      // (al acabar la cinemática se queda quieto CINE.wake s, mientras sale su nombre, antes de empezar)
      if (e.wake > 0) { e.wake -= dt; e.at += dt; return; }
      if (P.hp <= 0) return;
      e.t += dt;
      // Mientras dura la búsqueda de las bolas de dragón (etapa 2, 13-12-2026; a petición, «te ronda y ataca suave»): se
      // queda a R.dist px, rodeándote, a R.spd × tu velocidad (y se aparta si te acercas), y te ataca de lejos cada R.pace
      // s con R.pats, con la fuerza (f) de su lucha que sube hasta R.fMax en R.fDur minutos; no muerde ni le hace nada
      // tocarle (solo ataca de lejos). Al terminarla (etapa 3, F3), su lucha de siempre desde el principio (e.t = 0), pero
      // con todos sus ataques y su fuerza al máximo (F3.f); lo que crece con el tiempo (m3, en F3.ramp s) es su velocidad,
      // su ritmo y su daño. (Su velocidad, la de tu personaje sin los debilitamientos de la etapa 3: S.spdBase)
      const Q = this.bq, BQ = SS.BUSQUEDA, R = Q && Q.fase === 2 && BQ ? BQ.ronda : null, F3 = Q && Q.fase === 3 && BQ ? BQ.fase3 : null, qm = R ? (this.time - Q.t0) / 60 : 0;
      const f = R ? R.fMax * Math.min(1, qm / R.fDur) : F3 ? F3.f : Math.min(1, e.t / F.ramp), lerp = (r) => r[0] + (r[1] - r[0]) * f;
      const m3 = F3 ? Math.min(1, e.t / F3.ramp) : 0, L3 = (r) => r[0] + (r[1] - r[0]) * m3;
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      // (en su Juicio Final, desde el 18-12-2026, cada vez más deprisa: fase3.juicio.vel, jzVel en js/juicio.js)
      const sp = (this.S.spdBase || this.S.spd) * (R ? R.spd : F3 ? (this.jzVel ? this.jzVel(e.t) : L3(F3.spd)) : F.spd[0] + ((F.spd[1] - F.spd[0]) * e.t) / F.ramp), D = R ? R.dist : lerp(F.dist);
      const dk = Math.hypot(dx, dy * F.distY[dy > 0 ? 0 : 1]); // (su distancia «de pantalla»: ver distY; dy > 0, está encima)
      if (e.orb === undefined) { e.orb = Math.random() < 0.5 ? 1 : -1; e.orbT = rand(3, 6); e.cd = 1.2; e.last = null; }
      // (su Juicio Final, js/juicio.js: lo de cada paso; mientras salta delante de ti, ya no está aquí)
      if (F3 && this.jzTick && this.jzTick(dt, e, d)) return;
      let moving = false;
      if (e.dash) { // la embestida: en línea recta, muy deprisa
        const st = Math.min(e.dash.left, e.dash.sp * dt); e.x += e.dash.ux * st; e.y += e.dash.uy * st; e.dash.left -= st; moving = true;
        if (e.dash.left <= 0) { e.dash = null; e.cd = Math.max(e.cd, 0.5); if (this.shFinEmbestida) this.shFinEmbestida(e); }
      } else if (!e.hold && !(e.quieto > 0)) { // (quieto: un momento, tras tocarte en el Juicio Final)
        // se acerca si está más lejos que su distancia y se aparta si estás mucho más cerca (al principio); y te rodea
        let mx = 0, my = 0;
        if (dk > D + 12 || D < 40) { mx = ux; my = uy; } else if (dk < D - 40) { const b = R ? 1 : 0.6; mx = -ux * b; my = -uy * b; }
        if (D > 40) { const w = dk < D + 60 ? 0.6 : 0.25; mx += -uy * e.orb * w; my += ux * e.orb * w; }
        if ((e.orbT -= dt) <= 0) { e.orbT = rand(3, 6); e.orb = -e.orb; }
        const L = Math.hypot(mx, my), k = e.act ? 0.25 : this.shTorbK ? this.shTorbK(e) : 1; // (mientras hace su gesto, casi quieto; con su torbellino, más despacio: js/shenron.js)
        if (L > 0.05) { const st = sp * k * dt * Math.min(1, L); e.x += (mx / L) * st; e.y += (my / L) * st; moving = true; }
      }
      const V = this.world.fly;
      if (V) { e.x = clamp(e.x, V[0], V[2]); e.y = clamp(e.y, V[1], V[3]); }
      if (Math.abs(dx) > 2) e.face = dx > 0 ? 1 : -1;
      e.look = e.dash ? look8(e.dash.ux, e.dash.uy) : d > 4 ? look8(dx, dy) : e.look;
      // sus ataques: el gesto y, en su fotograma de golpe, el ataque; luego, una pausa (o, a veces, otro enseguida)
      if (e.act) {
        const c = e.act; c.t += dt;
        if (!c.fired && c.t >= c.ht) { c.fired = true; this.finalPattern(e, c.pat, f); }
        if (c.t >= c.dur) e.act = null;
      } else if (!R && !e.dash && !e.hold && d < FINAL_BOSS.reach) {
        // te tiene al alcance: te muerde (mortal si sigues a su alcance en el fotograma del golpe)
        const a = e.set && e.set.anims.punch;
        e.act = { t: 0, pat: 'mordisco', ht: a ? (a.hit || 0) / a.fps : 0.3, dur: a ? a.dur : 0.6, fired: false };
      } else if (!e.dash && !e.hold && (e.cd -= dt) <= 0) {
        // (en la etapa 3, también los del Juicio Final, F.f3, cada uno desde su segundo de la lucha; en la prueba, todos)
        const f3 = F3 && F.f3 ? Object.keys(F.f3).filter((p) => this.pruebaShenlong || e.t >= F.f3[p]) : [];
        const all = R ? R.pats.filter((p) => p !== 'aliento' || qm >= R.aliento) : F3 ? Object.keys(F.from).concat(f3) : Object.keys(F.from).filter((p) => e.t >= F.from[p]), pool = all.length > 1 ? all.filter((p) => p !== e.last) : all;
        // (en la partida de prueba de Shenlong, todos en orden al azar, sin repetir hasta que han salido todos)
        if (this.pruebaShenlong && F3 && (!e.bolsa || !e.bolsa.length)) { e.bolsa = all.slice().sort(() => Math.random() - 0.5); if (e.bolsa[0] === e.last) e.bolsa.push(e.bolsa.shift()); }
        const pat = (e.last = this.pruebaShenlong && F3 ? e.bolsa.shift() : pool[Math.floor(Math.random() * pool.length)]), a = e.set && e.set.anims.punch;
        e.act = { t: 0, pat, ht: a ? (a.hit || 0) / a.fps : 0, dur: a ? a.dur : 0.01, fired: false };
        e.cd = R ? R.pace * (this.jefesX.length ? R.conJefe || 1 : 1) * rand(0.85, 1.15) : (F3 || e.t >= F.combo[0]) && Math.random() < F.combo[1] ? 0.35 : (F3 ? L3(F3.pace) : lerp(F.pace)) * rand(0.85, 1.15);
      }
      // la espiral de orbes (dura un rato)
      const s = e.spiral;
      if (s) { if ((s.k -= dt) <= 0) { s.k = 0.1; s.a += 0.42; for (let i = 0; i < s.n; i++) this.finalShot(e, s.a + (i * TAU) / s.n, s.sp, s.dmg, 'espiral'); } if ((s.t -= dt) <= 0) e.spiral = null; }
      // su animación: el gesto o el mordisco de cerca, moverse (más deprisa cuanto más corre) o quieto
      const an = e.act || (!R && d < FINAL_BOSS.reach) ? 'punch' : moving ? 'walk' : 'idle';
      if (an !== e.an) { e.an = an; e.at = 0; } else e.at += dt * (an === 'walk' ? clamp(sp / this.S.spd, 0.7, 2) : 1);
      // su pulso (solo visual)
      e.ringT -= dt;
      if (e.ringT <= 0) { e.ringT = 1.6; this.addFx({ type: 'ring', x: e.x, y: e.y - 70, r0: 8, r1: 80, c: FINAL_BOSS.pulse, w: 2, life: 0.7 }); }
      // (en la búsqueda, solo ataca de lejos: tocarle no hace nada. En su Juicio Final, un trozo de tu vida y, desde su
      // minuto ko, mortal: jzToque)
      if (d < e.r + P.r && !R) { if (F3 && this.jzToque) this.jzToque(e); else this.hurtPlayer(0, null, true); }
    }
    // Un orbe de Shenlong: sale de su boca (FINAL_BOSS.mouth), dorado
    // (src: él, para hurtPlayer: contra él tu armadura cuenta menos, SS.BUSQUEDA.armadura). ve: el ataque del que sale, con
    // su aspecto (sus estrellas, sus gemas de jade, sus cristales: js/shenron.js)
    // (vuela: sale de encima de un muro sin chocar con él, si Shenlong vuela sobre una meseta; con el siguiente, sí: ver
    // updateEProj)
    finalShot(e, a, sp, dmg, ve) { this.enemyShot(e.x, e.y - FINAL_BOSS.mouth, a, sp, dmg, { h: FINAL_BOSS.mouth, col: FINAL_BOSS.orb, r: 5, life: 5, src: e, ve, draw: ve && this.shDisparo ? this.shDisparo : undefined, vuela: true }); }
    // Sus ataques (f: lo avanzada que va la lucha, de 0 a 1; ver FINAL_FIGHT). Todos se pueden esquivar: los orbes van
    // apuntados a donde estás (no te siguen) y lo demás avisa en el suelo (warn)
    //  - orbes: un abanico de 3 orbes (5 desde f = 0,4 y 7 desde 0,8), cada vez más rápidos;
    //  - lluvia: explosiones que caen a tu alrededor (de 3 a 8; la primera, donde estás), una detrás de otra;
    //  - aliento: un rayo en línea recta hacia ti (desde f = 0,55, tres en abanico); se queda quieto mientras lo lanza;
    //  - anillo: orbes en todas las direcciones (de 12 a 24; desde f = 0,6, un segundo anillo entre los huecos del primero);
    //  - embestida: se lanza hacia ti en línea recta (avisa en el suelo): al principio se queda corto (a ~70 px de donde
    //    estabas) y al final te pasa de largo; tocarle es mortal;
    //  - espiral: orbes girando a su alrededor durante 1,4-2,2 s (2 brazos; 3 desde f = 0,7).
    finalPattern(e, pat, f) {
      const P = this.P, F = FINAL_FIGHT, col = FINAL_BOSS.orb, H = FINAL_BOSS.mouth;
      // su daño: × tu vida máxima. En la búsqueda de las bolas de dragón, el de su ronda (SS.BUSQUEDA.ronda.dmg, que crece
      // en fDur minutos) y, en su etapa 3, el de fase3.dmg (en fase3.ramp s); si no, el de su lucha (FINAL_FIGHT.dmg)
      const Q = this.bq, BQ = SS.BUSQUEDA, R = Q && Q.fase === 2 && BQ ? BQ.ronda : null, F3 = Q && Q.fase === 3 && BQ ? BQ.fase3 : null;
      const dr = R ? R.dmg : F3 ? F3.dmg : F.dmg, df = R ? Math.min(1, (this.time - Q.t0) / 60 / R.fDur) : F3 ? Math.min(1, e.t / F3.ramp) : f;
      const dm = P.hpMax * (dr[0] + (dr[1] - dr[0]) * df), w = F.warn[0] + (F.warn[1] - F.warn[0]) * f;
      const aim = Math.atan2(P.y - 10 - (e.y - H), P.x - e.x), sx = e.x, sy = e.y, ga = Math.atan2(P.y - sy, P.x - sx);
      switch (pat) {
        case 'mordisco': if (this.shMordisco) this.shMordisco(e); if (Math.hypot(P.x - e.x, P.y - e.y) < FINAL_BOSS.reach) { if (F3 && this.jzToque) this.jzToque(e); else this.hurtPlayer(0, null, true); this.cam.shake = Math.max(this.cam.shake, 10); } break;
        case 'orbes': { const n = 3 + 2 * Math.min(2, Math.floor(f * 2.5)), sp = 100 + 70 * f; for (let i = 0; i < n; i++) this.finalShot(e, aim + (i - (n - 1) / 2) * 0.2, sp, dm * 0.8, 'orbes'); if (this.shConjuro) this.shConjuro(e, 0.7); break; }
        case 'lluvia': {
          const n = 3 + Math.round(5 * f), r = 26 + 6 * f;
          for (let i = 0; i < n; i++) {
            // (17-12-2026: solo donde él ve, sin un muro en medio; detrás de uno, delante del muro: ver hasta)
            const a = Math.random() * TAU, dd = i ? rand(40, 130) : 0, c = this.hasta(sx, sy, P.x + Math.cos(a) * dd, P.y + Math.sin(a) * dd * 0.8), x = c.x, y = c.y, tt = w + i * 0.08;
            // (con su aspecto, una estrella que cae del cielo y estalla en un destello dorado: js/shenron.js)
            const ve = this.shEstrellaCae && this.shEstrellaCae(x, y, r, tt);
            this.tele.push({ type: 'circle', x, y, r, t: tt, tMax: tt, col: FINAL_BOSS.aviso, onEnd: () => { this.explodeAt(x, y, r, dm, true, e); if (!ve) this.addFx({ type: 'ring', x, y: y - 4, r0: 4, r1: r + 12, c: col, w: 3, life: 0.35 }); } });
          }
          break;
        }
        case 'aliento': {
          const n = f >= 0.55 ? 3 : 1, L = 340, bw = 18 + 8 * f;
          e.hold = true;
          for (let i = 0; i < n; i++) {
            // (17-12-2026: lo corta un muro, con su choque; ver libre)
            const a = ga + (i - (n - 1) / 2) * 0.32, k = this.libre(sx, sy, sx + Math.cos(a) * L, sy + Math.sin(a) * L), x2 = sx + Math.cos(a) * L * k, y2 = sy + Math.sin(a) * L * k;
            // (con su aspecto, la carga en su boca y un relámpago encadenado: js/shenron.js)
            const ve = this.shAliento && this.shAliento(e, sx, sy, x2, y2, bw, w, i);
            this.tele.push({ type: 'line', x: sx, y: sy, x2, y2, w: bw, t: w, tMax: w, col: FINAL_BOSS.aviso, onEnd: () => {
              e.hold = false;
              if (k < 1) this.choque(x2, y2 - 16, col);
              if (segDist(P.x, P.y, sx, sy, x2, y2) < bw / 2 + 4) this.hurtPlayer(dm * 1.3, e);
              if (!ve) this.addFx({ type: 'rayo', x: sx, y: sy - 16, x2, y2: y2 - 16, w: bw, c: col, life: 0.32 });
              this.cam.shake = Math.max(this.cam.shake, 5);
              if (!i && SS.Audio) SS.Audio.sfx('boom');
            } });
          }
          break;
        }
        case 'anillo': {
          const n = 12 + Math.round(12 * f), sp = 75 + 45 * f, o = Math.random() * TAU;
          for (let i = 0; i < n; i++) this.finalShot(e, o + (i * TAU) / n, sp, dm * 0.7, 'anillo');
          if (this.shConjuro) this.shConjuro(e, 1.3);
          if (f >= 0.6) this.tele.push({ type: 'timer', ataque: true, t: 0.35, tMax: 0.35, onEnd: () => { for (let i = 0; i < n; i++) this.finalShot(e, o + ((i + 0.5) * TAU) / n, sp, dm * 0.7, 'anillo'); } });
          break;
        }
        case 'embestida': {
          const d = Math.hypot(P.x - sx, P.y - sy), L = clamp(d - 70 + 110 * f, 40, 460), x2 = sx + Math.cos(ga) * L, y2 = sy + Math.sin(ga) * L;
          e.hold = true;
          this.tele.push({ type: 'line', x: sx, y: sy, x2, y2, w: 2 * e.r + 6, t: w, tMax: w, col: FINAL_BOSS.aviso, onEnd: () => { e.hold = false; e.dash = { ux: Math.cos(ga), uy: Math.sin(ga), left: L, sp: 520 }; if (this.shEmbiste) this.shEmbiste(e); } });
          break;
        }
        case 'espiral': e.spiral = { t: 1.4 + 0.8 * f, k: 0, a: aim, n: f >= 0.7 ? 3 : 2, sp: 85 + 30 * f, dmg: dm * 0.6 }; if (this.shSol) this.shSol(e, e.spiral.t + 0.2); break;
        // (y los cinco de js/shenron.js: la Onda del Dragón, el Rayo Celestial, Siete Esferas, el Relámpago Divino y el
        // Torbellino del Dragón)
        default: if (this.shPat) this.shPat(e, pat, f, dm, w);
      }
    }
    // Dibujo: su hoja (FINAL_SET) en la dirección en la que mira, con su sombra y un aura que late detrás (sus colores,
    // FINAL_BOSS.aura). En la cinemática, su aparición (sin el borde rojo de los enemigos) y su rugido; luego, con él.
    // Sin hoja (si no se pudo descargar), una esfera oscura con su aura. x, y: sus pies
    drawFinal(ctx, e, cx, cy) {
      const set = e.set || (e.set = SS.Anim.get(FINAL_SET)), rs = this.rs, t = this.realTime, AU = FINAL_BOSS.aura;
      const x = Math.round((e.x - cx) * rs) / rs, y = Math.round((e.y - cy) * rs) / rs, a = e.alpha === undefined ? 1 : e.alpha;
      ctx.save();
      ctx.globalAlpha = 0.4 * a; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y, 36, 9, 0, 0, TAU); ctx.fill();
      const R = 100, by = y - 76, pa = (0.3 + Math.sin(t * 4) * 0.08) * (e.intro ? Math.max(a, 0.5) : a), g = ctx.createRadialGradient(x, by, 6, x, by, R);
      g.addColorStop(0, hexA(AU[0], pa)); g.addColorStop(0.5, hexA(AU[1], pa * 0.55)); g.addColorStop(1, hexA(AU[1], 0));
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - R, by - R, R * 2, R * 2);
      if (!set) { ctx.globalAlpha = a; ctx.fillStyle = '#2a0820'; ctx.beginPath(); ctx.arc(x, by, 26, 0, TAU); ctx.fill(); ctx.restore(); return; }
      ctx.restore();
      SS.Anim.draw(ctx, set, SS.Anim.frame(set, e.an || 'walk', e.at || 0, e.look === undefined ? 4 : e.look), x, y, 1, { rs, scale: this.finalScale(set), alpha: a, outline: e.intro ? null : this.foeOutline(rs) }); // (sin el destello blanco al recibir un golpe: 09-12-2026, a petición)
    }
    // Franjas negras de cine (arriba y abajo) y el velo rojo del aullido, encima de todo (render, en px del juego)
    drawCine(ctx) {
      const vw = this.vw, vh = this.vh;
      if (this.cine && this.cine.red > 0.01) { ctx.fillStyle = 'rgba(150,0,40,' + (this.cine.red * 0.32).toFixed(3) + ')'; ctx.fillRect(0, 0, vw, vh); }
      if (this.bars > 0) { const h = Math.round(vh * CINE.bars * ease(this.bars)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, vw, h); ctx.fillRect(0, vh - h, vw, h); }
    }

    // ================= GRIETAS DIMENSIONALES =================
    // Solo se abren grietas si hay algún jefe que pueda salir en ellas (SS.riftBosses)
    rifts() { return SS.riftBosses().length ? SS.RIFTS : []; }
    // El jefe de una grieta: uno al azar de los que aún no han salido en esta partida (cuando ya han salido todos, uno
    // cualquiera que no sea el de la grieta anterior)
    pickRiftBoss() {
      const all = SS.riftBosses(), fresh = all.filter((id) => !this.riftBossesSeen.includes(id)), last = this.riftBossesSeen[this.riftBossesSeen.length - 1];
      const list = fresh.length ? fresh : all.length > 1 ? all.filter((id) => id !== last) : all;
      return list[Math.floor(Math.random() * list.length)];
    }
    openRift() {
      const list = this.rifts(); if (!list.length) return;
      const P = this.P, def = list[Math.floor(Math.random() * list.length)], boss = this.pickRiftBoss();
      let x = 0, y = 0;
      for (let i = 0; i < 10; i++) { const a = Math.random() * TAU, dd = rand(110, 170); x = P.x + Math.cos(a) * dd; y = P.y + Math.sin(a) * dd; if (!this.world.blocked(x, y, 14)) break; }
      // (la arena: la del tipo del jefe, con dos, una de las dos al azar; sus dibujos y sus adornos se preparan ya)
      const arena = SS.riftArena ? SS.riftArena(boss) : null;
      this.portal = { x, y, t: 30, def, boss, at: 0, arena };
      if (arena) this.arenaPre(arena);
      SS.Anim.need('boss:' + boss); // su hoja se descarga mientras el portal está abierto
      if (this.gjPre) this.gjPre(boss); // (y sus ataques se van preparando: js/jefes-grieta.js)
      this.riftsThisRun++;
      this.banner('¡' + def.name + '!', def.color, 2.2); // (las grietas ya no tienen nombre propio: «¡Grieta Dimensional!»)
      SS.Audio && SS.Audio.sfx('rift');
    }
    // El portal se abre con su animación (FX.RIFT.open) y, al acabarse su tiempo, se cierra (closing: segundos desde que
    // empezó a cerrarse) y desaparece. Solo se puede entrar mientras está abierto del todo.
    updatePortal(dt) {
      const p = this.portal; if (!p) return;
      p.at += dt;
      if (p.closing !== undefined) { p.closing += dt; if (p.closing >= FX.RIFT.close) this.portal = null; return; }
      p.t -= dt;
      if (p.t <= 0) { p.t = 0; p.closing = 0; return; }
      if (p.at >= FX.RIFT.open && Math.hypot(this.P.x - p.x, this.P.y - (p.y)) < 16) this.enterRift(p.def, p.boss, p.arena);
    }
    // Que se descarguen los dibujos de la arena de tipo t (son perezosos: js/terrain.js) y se hornee su adorno
    arenaPre(t) {
      const A = SS.RIFT_ARENAS && SS.RIFT_ARENAS[t]; if (!A) return;
      if (SS.Terrain && SS.Terrain.load) SS.Terrain.load([A.biome]);
      const F = SS.PFX && SS.JEFES_FX && SS.JEFES_FX.aspectos[A.fx];
      if (F) SS.PFX.pre(F, t);
    }
    // Los adornos de la arena de la grieta (ARENA_FX): su efecto, encima de la penumbra (dan luz), si ya está horneado
    drawArenaFx(ctx, cx, cy, vw, vh) {
      const W = this.world, t = W.arenaTipo, A = t && SS.RIFT_ARENAS && SS.RIFT_ARENAS[t];
      const F = A && SS.PFX && SS.JEFES_FX && SS.JEFES_FX.aspectos[A.fx]; if (!F || !W.bound) return;
      const c = SS.PFX.pre(F, t); if (!SS.PFX.listo(c)) return;
      const o = W.origin, R = W.bound + ARENA_FX.fuera, now = this.realTime || 0;
      ARENA_FX.sitios.forEach(([kx, ky], i) => {
        const x = o.x + kx * R - cx, y = o.y + ky * R - cy;
        if (x < -90 || x > vw + 90 || y < -40 || y > vh + 110) return;
        SS.PFX.draw(ctx, c, now + i * ARENA_FX.desfase, x, y, { esc: F.esc || 1, flip: i % 2 === 1, rs: this.rs });
      });
    }
    enterRift(def, boss, arena) {
      const P = this.P;
      // (el jefe del mapa que siguiera vivo se guarda y vuelve al salir, con su barra)
      this.saved = { world: this.world, enemies: this.enemies, picks: this.picks, eproj: this.eproj, tele: this.tele, chests: this.chests, vaults: this.vaults, boss: this.boss && !this.boss.dead ? this.boss : null, px: P.x, py: P.y, portal: null };
      this.boss = null; this.cfg.ui.bossBar(null);
      this.portal = null;
      // (los enemigos con papel que estaban saltando o marcando un rayo lo dejan: sus avisos no vuelven; ver FOE_ROL)
      for (const e of this.enemies) { if (e.leap) { e.leap = null; e.hop = 0; } e.beam = null; e.fuse = null; }
      // la arena de la grieta: el Coliseo Final (SS.RIFT_TERRAIN; hasta el 05-12-2026, también el del jefe final),
      // cerrada en un cuadrado
      // (17-12-2026, Sergio: «cambia la configuración de la grieta para que aparezcan aleatoriamente los árboles, piedras
      // y demás objetos»: cada grieta, con otra semilla (antes, this.seed + 77 en todas: la misma arena en toda la
      // partida), reparte sus objetos al azar por toda la arena: arena, ver arenaPlan en js/terrain.js)
      // (18-12-2026, Sergio: «Jefes y grietas con 11 arenas legendarias, una por tipo»: la arena del tipo del jefe, elegida
      // al abrirse el portal, arena; si no, una de las suyas al azar; sin tipo, la de siempre. SS.RIFT_ARENAS)
      if (!SS.BOSSES[boss]) boss = this.pickRiftBoss();
      if (arena === undefined) { arena = SS.riftArena ? SS.riftArena(boss) : null; if (arena) this.arenaPre(arena); }
      const TA = (arena && SS.RIFT_ARENAS[arena]) || SS.RIFT_TERRAIN;
      this.world = new SS.World(TA.biome, this.seed + 77 + 7919 * this.stats.riftsEntered, { origin: { x: 0, y: 0 }, bound: RIFT_R, arena: true });
      this.world.arenaTipo = TA.tipo || null;
      // (17-12-2026, Sergio: «cuando estás en la grieta los árboles y la piedra también tienen que parar tus ataques al
      // igual que hacen los pilares»: sus árboles y rocas paran todos los ataques, como los muros; js/jefes-grieta.js)
      if (this.gjTapan) this.world.tapan = this.gjTapan(this.world);
      this.enemies = []; this.picks = []; this.eproj = []; this.tele = []; this.zonas = []; this.chests = []; this.vaults = []; this.openChests = []; this.breakables = [];
      P.x = 0; P.y = 110; P.inv = 2; P.warp = null; // (un teletransporte encadenado a medias se acaba aquí)
      this.cam.x = P.x - this.vw / 2; this.cam.y = P.y - this.vh / 2;
      this.inRift = { def, boss, t: 0, state: 'intro' };
      this.riftBossesSeen.push(boss);
      this.stats.riftsEntered++;
      this.fade = { snap: this.snapshot(), t: 0, dur: RIFT_FADE_T }; // la pantalla de antes se difumina
      this.cfg.ui.riftIntro(def, SS.BOSSES[boss], TA.tipo ? TA : null); // el nombre del jefe, en grande (y encima, el de su arena)
      SS.Audio && SS.Audio.music(Array.isArray(def.biome) ? def.biome[Math.floor(Math.random() * def.biome.length)] : def.biome); // (una de sus músicas, al azar)
      SS.Audio && SS.Audio.sfx('boss');
    }
    updateRiftArena(dt) {
      const R = this.inRift;
      R.t += dt;
      // el jefe sale cuando su nombre empieza a irse (y su hoja ya ha cargado: se pidió al abrirse el portal; si falló, get
      // la vuelve a pedir). Si a los RIFT_BOSS_WAIT s aún no ha llegado, sale igualmente, dibujado provisional (una esfera
      // de su color, ver drawBoss), y se dibuja con su hoja en cuanto llegue: la grieta nunca se queda sin jefe
      if (R.state === 'intro' && R.t > 2.6 && (SS.Anim.get('boss:' + R.boss) || R.t > RIFT_BOSS_WAIT)) { R.state = 'fight'; this.spawnBoss(R.boss, 0, -40, true); }
    }
    riftWon(e) {
      const R = this.inRift;
      if (this.gjFin) this.gjFin(); // (lo de su combate, fuera: js/jefes-grieta.js)
      R.state = 'won';
      this.stats.riftWins.push(R.boss);
      for (const p of this.picks) p.mag = true;
      // su Fragmento de Nexo (Nexo Dimensional, 11-12-2026), siempre, mientras le quede alguno por ganar: con su animación
      // y, a los NEXO_FRAG_T s, la ventana para elegir qué técnicas se unen al Nexo (nexoChoose); después, la habilidad
      // especial
      const frag = this.nexoFrag();
      // 1,3 s después, su habilidad especial; al elegirla, de vuelta a la partida, sin más (desde el 21-11-2026; antes
      // salía un portal de vuelta en el centro de la arena que había que cruzar. Hasta el 21-11-2026 también se elegía
      // una reliquia: ver _retirado/reliquias-dimensionales/)
      const wait = frag ? NEXO_FRAG_T : 1.3, special = () => this.grantSpecial(() => { if (this.inRift === R) this.leaveRift(); });
      this.tele.push({ type: 'timer', t: wait, tMax: wait, onEnd: () => {
        if (this.over) return;
        if (frag) this.nexoChoose(() => { if (!this.over) special(); }); else special();
      } });
    }
    // Has caído en la grieta: te expulsa con RIFT_LOST_HP de la vida y la partida sigue. El jefe se queda allí: sin
    // habilidad especial
    riftLost() {
      const P = this.P;
      P.hp = Math.max(1, P.hpMax * RIFT_LOST_HP); P.hurtT = 0; P.act = null;
      this.leaveRift(true);
    }
    // lost: expulsado (riftLost). Lo que quedaba por recoger en la arena (el botín del jefe) se recoge al salir
    leaveRift(lost) {
      const s = this.saved, P = this.P;
      if (this.gjFin) this.gjFin();
      for (const p of this.picks.splice(0)) this.collect(p);
      this.world = s.world; this.enemies = s.enemies; this.picks = s.picks; this.eproj = []; this.tele = []; this.zonas = []; this.chests = s.chests || []; this.vaults = s.vaults || []; this.openChests = []; this.breakables = []; this.propScan = 0;
      for (const e of this.enemies) e.act = null;
      this.fade = { snap: this.snapshot(), t: 0, dur: RIFT_FADE_T }; // la arena se difumina
      P.x = s.px; P.y = s.py; P.inv = 2; P.warp = null;
      this.cam.x = P.x - this.vw / 2; this.cam.y = P.y - 16 - this.vh / 2;
      for (const b of [this.dyingBoss, this.boss]) this.freeBoss(b); // (el de la grieta, que se queda en ella)
      this.portal = null; this.inRift = null; this.dyingBoss = null;
      this.boss = s.boss || null; this.cfg.ui.bossBar(this.boss || this.finalBoss || null); // (el jefe del mapa que se dejó vivo)
      this.saved = null;
      if (lost) { this.banner('¡Expulsado de la grieta!', '#ff5a5a', 1.8); this.cam.shake = Math.max(this.cam.shake, 6); }
      else this.banner('Has vuelto de la grieta', '#ffffff', 1.4);
      SS.Audio && SS.Audio.music('partida');
    }

    // Las cargas de las técnicas pasivas (11-12-2026, a petición; ver js/data/jutsus.js → SS.TEC_CARGAS). Activa en el
    // Nexo (equipada): una carga al entrar y otra cada C.sube s, hasta su tope (SS.tecCap: x5, o x8 desde su nivel 4),
    // cada una con sus flechitas (tecUp). Fuera (en la reserva): pierde una cada C.baja s; con la última, deja de dar lo
    // suyo. a.stk: sus cargas; a.stT: lo que lleva hacia la siguiente (al entrar o salir del Nexo, desde 0); a.stOn: si
    // estaba en el Nexo. (Desde el Nexo de no cambiar técnicas, PR #56, una técnica que entra en él ya no sale: en la
    // reserva solo pierden cargas las que se quedan fuera al formarlo con el primer Fragmento de Nexo)
    tecOn(a) { return this.P.attacks.includes(a) || a.stk > 0; }
    tecTick(dt) {
      const P = this.P, C = SS.TEC_CARGAS;
      if (this.over || P.hp <= 0 || !C) return;
      let change = false;
      for (const a of P.owned) {
        if (!SS.isTecPasiva(a.id)) continue;
        const on = P.attacks.includes(a);
        if (a.stOn !== on) { a.stOn = on; a.stT = 0; }
        if (on) {
          if (!(a.stk > 0)) { a.stk = 1; a.stT = 0; this.tecUp(a); continue; }
          if (a.stk >= SS.tecCap(a.lvl)) { a.stT = 0; continue; }
          a.stT += dt;
          if (a.stT >= C.sube) { a.stT -= C.sube; a.stk++; this.tecUp(a); }
        } else if (a.stk > 0) {
          a.stT += dt;
          if (a.stT >= C.baja) { a.stT -= C.baja; a.stk--; if (!a.stk) { a.stT = 0; change = true; } }
        }
      }
      if (change) this.recalc();
    }
    // Flechitas de mejora (11-12-2026, a petición) al ganar una carga una técnica pasiva: tres flechas de su color que
    // suben alrededor del personaje (TEC_UP; las dibuja drawTecUps, delante de él)
    tecUp(a) {
      // (si otra gana una carga a la vez, sus flechitas salen un poco después: no se tapan)
      const J = SS.JUTSU[a.id], L = this.tpUps || (this.tpUps = []), t = Math.max(this.realTime, (this.tpUpAt || -1) + TEC_UP.next);
      if (t - this.realTime > TEC_UP.next * 3 + 0.01) return; // (muchas a la vez: no se acumulan para luego)
      this.tpUpAt = t;
      for (let i = 0; i < TEC_UP.n; i++) L.push({ c: J.color, t0: t + i * TEC_UP.gap, dx: (i - (TEC_UP.n - 1) / 2) * TEC_UP.dx + rand(-2, 2) });
      if (L.length > 36) L.splice(0, L.length - 36);
    }
    // ================= NEXO DIMENSIONAL =================
    // (11-12-2026, a petición; ver js/data/nexo.js) Las técnicas activas son las de un Nexo (P.nx, de 2 a 4 desde el
    // primer Fragmento de Nexo; no se cambian) o, si no usa ninguno, una de fuera (P.suelta; 11-12-2026, a petición: «no es
    // imperativo usar el Nexo: también se puede cambiar y seguir usando otras habilidades aunque no estén dentro del Nexo,
    // pero no se podrán usar juntas habilidades que estén dentro del Nexo y fuera de este»; hasta entonces, la suelta iba
    // además de las del Nexo). Con varios Nexos (11-12-2026, a petición: «cuando ya acabes uno te podrás seguir creando
    // otro con otras cuatro habilidades, y también podrás ir cambiando de Nexos»), solo uno está activo a la vez (P.nxA:
    // nexoSwitch; −1, ninguno: la suelta, nexoSwap). P.attacks, lo que se lanza (nexoSync, cada vez que cambia algo de esto)
    nexoSync() {
      const P = this.P, A = P.nexos[P.nxA] || null;
      P.nx = A ? A.t : []; P.nexo = A ? A.cap : 1;
      P.attacks = A ? P.nx.slice() : P.suelta ? [P.suelta] : [];
    }
    // Cambia lo que está activo (fn: cambia P.nxA, P.suelta o las técnicas de un Nexo): lo que deja de estar activo deshace
    // lo suyo del campo (nexoOff) y lo que entra se pone (nexoIn: su recarga)
    nexoApply(fn) {
      const P = this.P, before = P.attacks.slice();
      fn(); this.nexoSync();
      for (const b of before) if (!P.attacks.includes(b)) this.nexoOff(b);
      for (const a of P.attacks) if (!before.includes(a)) this.nexoIn(a);
    }
    // Lo que hay en la barra de abajo, en su orden: sus Nexos ({ nexo: i }) y detrás las técnicas de fuera ({ tech }, en el
    // orden en que las consiguió). Las teclas 1, 2, 3… eligen por este orden (onKey → nexoPick_; js/ui.js lo dibuja igual)
    nexoItems() { return this.P.nexos.map((X, i) => ({ nexo: i })).concat(this.nexoFree().map((a) => ({ tech: a }))); }
    // Usar lo que está en el sitio i de la barra (las teclas 1 a 9 y 0: onKey). Devuelve lo mismo que nexoSwap
    nexoPick_(i) {
      const it = this.nexoItems()[i]; if (!it) return { ok: false };
      return it.tech ? this.nexoSwap(it.tech.id) : this.nexoSwitch(it.nexo);
    }
    // si la técnica a está en alguno de sus Nexos (activo o no)
    nexoIn_(a) { return this.P.nexos.some((X) => X.t.includes(a)); }
    // los huecos del Nexo activo (0 sin Nexo activo; si no, su nivel: 2 a 4)
    nexoCap() { const P = this.P; return P.nexos[P.nxA] ? P.nexo : 0; }
    // si una técnica nueva se pondrá activa (un hueco libre del Nexo activo o, sin Nexo activo, si aún no usa ninguna de
    // fuera), sin elección pendiente
    nexoRoom() { const P = this.P; return !P.nxPend && (P.nexos[P.nxA] ? P.nx.length < this.nexoCap() : !P.suelta); }
    // Las técnicas adquiridas que no están en ningún Nexo ni se usan ahora, en el orden en que las consiguió
    nexoReserve() { const P = this.P; return P.owned.filter((a) => !P.attacks.includes(a) && !this.nexoIn_(a)); }
    // las que aún pueden entrar en un Nexo: la suelta y las de la reserva
    nexoFree() { return this.P.owned.filter((a) => !this.nexoIn_(a)); }
    // A qué Nexo va el siguiente Fragmento de Nexo: { k, need } (k, su sitio en P.nexos; need, cuántas técnicas hacen
    // falta fuera de los Nexos para él: 2 si lo empieza, 1 si lo amplía), o null si ya no hay más. Amplía el último hasta
    // SS.MAX_SLOTS (4) y, ya completo, empieza otro, hasta SS.NEXO.maxNexos por partida
    nexoNext() {
      const P = this.P, N = SS.NEXO; if (!N || this.prueba) return null;
      const L = P.nexos[P.nexos.length - 1];
      if (L && L.cap < SS.MAX_SLOTS) return { k: P.nexos.length - 1, need: 1 };
      return P.nexos.length < (N.maxNexos || 1) ? { k: P.nexos.length, need: 2 } : null;
    }
    // si sus Nexos aún pueden crecer o empezar otro (le quedan Fragmentos de Nexo por ganar)
    nexoOpen() { return !!this.nexoNext(); }
    // La técnica a se pone activa: su recarga, la que le faltaba (en la reserva no corre) o, si nunca ha estado activa
    // (t null), entera: recién puesta, no ataca hasta que se recargue
    nexoIn(a) {
      if (a.t === null || a.t === undefined) a.t = SS.Weapons && SS.Weapons.cdOf ? SS.Weapons.cdOf(this, a) : 1;
      if (SS.warmJutsuArt) SS.warmJutsuArt(a.id);
    }
    // La técnica b deja de estar activa (la suelta, al cambiarla; las de un Nexo, al cambiar de Nexo; nexoApply): lo que había dejado
    // en el campo y dura (invocaciones, trampas, armas orbitales, torretas y minas, círculos a distancia) se deshace
    // enseguida, con su animación de irse (NEXO_OFF s), y sus proyectiles teledirigidos se acaban donde estén. Lo que dura
    // un instante (un rayo, un barrido, un meteorito que ya cae) termina como siempre. (Lo de los clones del Kage Bunshin
    // no: va con su nombre, «bunshin»)
    nexoOff(b) {
      for (const f of this.fx) {
        if (f.src !== b.id || !NEXO_LONG[f.part] || f.life - f.t <= NEXO_OFF) continue;
        f.life = f.t + NEXO_OFF;
        if (f.dur !== undefined) f.dur = Math.min(f.dur, f.t); // (el círculo a distancia suelta ya a los que tenía)
      }
      for (const p of this.proj) if (p.src === b.id && p.steer) p.life = Math.min(p.life, p.t);
    }
    // Si la suelta se ha quedado vacía (su técnica ha entrado en un Nexo), la de fuera de más nivel (a igual nivel, la que
    // consiguió antes; elegido por Claude: se cambia cuando quiera). Solo elige: se pone activa al llamar a nexoApply
    nexoFillSuelta() {
      const P = this.P; if (P.suelta || P.nxPend) return;
      let best = null; for (const a of this.nexoFree()) if (!best || a.lvl > best.lvl) best = a;
      if (best) P.suelta = best;
    }
    // Fragmento de Nexo (al derrotar al jefe de una grieta: riftWon): un hueco más en el último Nexo (el primero lo forma,
    // con 2) hasta 4, y, con ese ya completo, el siguiente empieza otro Nexo, con 2 (nexoNext), con su animación
    // (UI.nexoFrag). Qué técnicas entran se elige después, en nexoChoose. Solo si tiene fuera de los Nexos las técnicas que
    // hacen falta (si no, esa grieta da solo su habilidad especial). Devuelve si lo ha ganado
    nexoFrag() {
      const P = this.P, N = SS.NEXO, nx = this.nexoNext();
      if (!nx || this.nexoFree().length < nx.need) return false;
      if (nx.k >= P.nexos.length) P.nexos.push({ t: [], cap: 2 }); // (el primero se pone activo al formarse: nexoJoin)
      else P.nexos[nx.k].cap++;
      P.nxB = nx.k; P.frags++; P.nxPend = true; this.stats.frags = P.frags;
      this.nexoSync();
      for (let i = 0; i < 3; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 6 + i * 10, r1: 70 + i * 26, c: N.color, w: 3, life: 0.6 + i * 0.18 });
      SS.Audio && SS.Audio.sfx('nexoFrag');
      if (this.cfg.ui.nexoFrag) this.cfg.ui.nexoFrag(this, P.nexos[nx.k].cap, nx.k);
      return true;
    }
    // Qué técnicas se unen al Nexo P.nxB (11-12-2026, a petición: «al ganar la primera grieta te dará a elegir qué dos
    // habilidades quieres juntar, y ya en la siguiente solo puedes elegir una más hasta que haya 4»; las técnicas pasivas
    // también): al empezarlo, las 2 que lo forman; luego, 1 más. Entre todas las que no están ya en un Nexo: la suelta y
    // las de la reserva. Las que entran ya no salen: no se pueden cambiar. Si no tiene más de las que caben, entran todas
    // sin preguntar. UI.nexoPick: la ventana; done: al acabar; hueco: no es por un fragmento, sino por un hueco del Nexo
    // activo que se ha quedado libre (nexoRefill)
    nexoChoose(done, _first, hueco) {
      const P = this.P, B = P.nexos[P.nxB];
      const pool = this.nexoFree(), n = B ? Math.max(0, B.cap - B.t.length) : 0;
      const end = (ids) => { this.nexoJoin(ids); if (done) done(); };
      if (!n || !pool.length) { end([]); return; }
      if (pool.length <= n || !this.cfg.ui.nexoPick) { end(pool.slice(0, n).map((a) => a.id)); return; }
      this.cfg.ui.nexoPick(this, pool.map((a) => a.id), n, !B.t.length, end, !!hueco, P.nxB);
    }
    // Si se queda un hueco libre en el Nexo activo (una técnica que se va de él), elige qué técnica lo ocupa, con la misma
    // ventana (si no tiene ninguna fuera de los Nexos, lo llena la próxima técnica nueva: applyChoice)
    nexoRefill() {
      const P = this.P;
      if (this.over || P.hp <= 0 || P.nx.length >= this.nexoCap()) return;
      if (!this.nexoFree().length || P.nxA < 0) { this.recalc(); return; }
      P.nxB = P.nxA; this.nexoChoose(null, false, true);
    }
    // Usar una técnica de fuera de los Nexos (11-12-2026, a petición: «haz que se pueda cambiar entre las habilidades que
    // tienes en reserva»; y luego, «no es imperativo usar el Nexo… pero no se podrán usar juntas habilidades que estén
    // dentro del Nexo y fuera de este»): pasa a ser la suelta y la única activa, tocándola en la barra de abajo (js/ui.js →
    // nexoTap) o con su tecla (onKey); lo que se usaba (la suelta de antes o el Nexo activo) deja de estarlo (lo suyo que
    // dura en el campo se deshace: nexoOff; su recarga se queda como estaba). SS.NEXO.swapCd s entre cambio y cambio
    // (también de Nexo: nexoSwitch). Las de los Nexos no se cambian. nexoCanSwap: si ahora se puede (no mientras elige por
    // un fragmento); nexoWait: lo que falta para poder volver a cambiar. Devuelve { ok } o, si aún no puede, { ok: false, wait }
    nexoCanSwap() { const P = this.P; return !!SS.NEXO && !P.nxPend && !this.over && P.hp > 0; }
    nexoWait() { return Math.max(0, (this.P.swapT || 0) - this.time); }
    nexoSwap(inId) {
      const P = this.P;
      if (!this.nexoCanSwap()) return { ok: false };
      const a = this.nexoReserve().find((x) => x.id === inId); if (!a) return { ok: false };
      const w = this.nexoWait(); if (w > 0) return { ok: false, wait: w };
      this.nexoApply(() => { P.suelta = a; P.nxA = -1; });
      this.nexoSwapped(34);
      return { ok: true };
    }
    // Cambiar de Nexo (11-12-2026, a petición: «podrás ir cambiando de Nexos»): el Nexo i pasa a ser el activo, con todas
    // sus técnicas, tocándolo en la barra de abajo (js/ui.js → nexoTap) o con su tecla (onKey), y lo que se usaba (el
    // Nexo de antes o la técnica de fuera) deja de estar activo (lo suyo que dura en el campo se deshace: nexoOff; sus
    // recargas se quedan como estaban, y las que entran siguen las suyas). La misma espera que con las de fuera
    // (SS.NEXO.swapCd). Devuelve lo mismo que nexoSwap
    nexoSwitch(i) {
      const P = this.P;
      if (!this.nexoCanSwap() || i === P.nxA || !P.nexos[i] || !P.nexos[i].t.length) return { ok: false };
      const w = this.nexoWait(); if (w > 0) return { ok: false, wait: w };
      this.nexoApply(() => { P.nxA = i; });
      this.nexoSwapped(56);
      return { ok: true };
    }
    // (tras cambiar la suelta o de Nexo: la espera hasta el siguiente cambio, las técnicas pasivas, lo suyo desde ya o ya
    // no, y un anillo morado de r1 px)
    nexoSwapped(r1) {
      const P = this.P, N = SS.NEXO;
      P.swapT = this.time + (N.swapCd || 3);
      this.recalc();
      this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 4, r1, c: N.color, life: 0.35 });
      SS.Audio && SS.Audio.sfx('nexo');
    }
    // Las técnicas ids entran en el Nexo P.nxB, detrás de las que ya están (si una es la suelta, la sustituye la de fuera
    // de más nivel: nexoFillSuelta). El primer Nexo, al formarse, pasa a ser el activo; los siguientes, no (se cambia a
    // ellos tocándolos). Si no usa ningún Nexo y ya no le queda ninguna técnica de fuera, pasa a usar este
    nexoJoin(ids) {
      const P = this.P, N = SS.NEXO, B = P.nexos[P.nxB];
      const add = ids.map((id) => P.owned.find((a) => a.id === id)).filter(Boolean);
      P.nxPend = false;
      this.nexoApply(() => {
        if (!B) return;
        const first = P.nexos.length === 1 && !B.t.length;
        for (const a of add) {
          if (B.t.length >= B.cap || this.nexoIn_(a)) continue;
          if (P.suelta === a) P.suelta = null;
          B.t.push(a);
        }
        this.nexoFillSuelta();
        if ((first || (P.nxA < 0 && !P.suelta)) && B.t.length) P.nxA = P.nxB;
      });
      this.recalc(); // (las técnicas pasivas: lo suyo, desde ya o ya no)
      for (let i = 0; i < 2; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 4 + i * 8, r1: 40 + i * 20, c: N.color, life: 0.4 + i * 0.15 });
      if (add.length) SS.Audio && SS.Audio.sfx('nexo');
      if (this.cfg.ui.nexoJoined) this.cfg.ui.nexoJoined(this, add.map((a) => a.id));
    }

    // ================= BOTÍN =================
    dropXp(x, y, v, spread = 0) {
      const tiers = [[100, 'xp4'], [25, 'xp3'], [5, 'xp2'], [1, 'xp1']];
      let left = Math.max(1, Math.round(v)), guard = 0;
      while (left > 0 && guard++ < 30) { for (const [tv, ic] of tiers) if (left >= tv) { this.picks.push({ type: 'xp', icon: ic, v: tv, x: x + rand(-4 - spread, 4 + spread), y: y + rand(-4 - spread, 4 + spread), vy: 0, t: 0, ph: rand(0, XP_ORB.n) }); left -= tv; break; } }
      if (this.picks.length > 450) this.mergeXp();
    }
    mergeXp() {
      let tot = 0; const keep = [];
      for (const p of this.picks) { if (p.type === 'xp' && !p.mag && Math.hypot(p.x - this.P.x, p.y - this.P.y) > 160) tot += p.v; else keep.push(p); }
      this.picks = keep;
      if (tot > 0) { const a = Math.random() * TAU; this.picks.push({ type: 'xp', icon: 'xp4', v: tot, x: this.P.x + Math.cos(a) * 140, y: this.P.y + Math.sin(a) * 100, t: 0, ph: rand(0, XP_ORB.n) }); }
    }
    drop(type, x, y, v) {
      // (el Pergamino secreto, secret, y la Píldora de soldado, pill, se quitaron del juego el 21-11-2026, y los tickets
      // de invocación, ticket y ticket10, el 01-12-2026)
      const icons = { ramen: 'ramen', ryo: 'ryo', magnet: 'p_byakugan', bomb: 'i_bomb' };
      this.picks.push({ type, icon: icons[type], v: v || 1, x, y, t: 0, pop: 0.35, vx: rand(-30, 30), vy: -60 });
    }
    // una llave de la Tienda en el suelo (k: normal, rara, legendaria o unica); salta como los demás objetos
    dropKey(k, x, y) {
      if (!SS.KEY || !SS.KEY[k]) return;
      this.picks.push({ type: 'key', k, icon: 'k_' + k, v: 1, x, y, t: 0, pop: 0.45, vx: rand(-24, 24), vy: -80 });
    }
    // tirada de llave de una fuente de SS.KEY_DROPS (jefes, cofres, élites): suelta la que toque, o nada
    // (y con el Cerrajero del Entrenamiento, 16-12-2026, cada nivel un 10 % más a menudo: S.llaves)
    // (SS.KEY_SIEMPRE: la que suelta siempre, antes de su tirada: la rara de los jefes de las grietas, 16-12-2026)
    rollKey(src, x, y) { const S0 = SS.KEY_SIEMPRE && SS.KEY_SIEMPRE[src]; if (S0) this.dropKey(S0, x - 10, y); const L = (1 + ((this.S && this.S.luck) || 0)) * (1 + ((this.S && this.S.llaves) || 0)), k = SS.keyDrop ? SS.keyDrop(src, () => Math.random() / L) : null; if (k) this.dropKey(k, x, y); } // (con suerte, más a menudo)
    // tirada de habilidad especial de un cofre, un cofre maldito o un jefe del mapa (SPECIAL_DROP[src]): si toca, cae una
    // al azar de las que no lleva ni están ya en el suelo, y salta como los demás objetos
    rollSpecial(src, x, y) {
      if (!(Math.random() < SPECIAL_DROP[src])) return;
      if (this.reto && this.reto.regla === 'sinObjetos') return; // (Desafío semanal sin objetos)
      const held = this.spIds(), lying = this.picks.filter((p) => p.type === 'special').map((p) => p.id);
      const pool = Object.keys(SS.SPECIALS || {}).filter((k) => !held.includes(k) && !lying.includes(k));
      if (!pool.length) return;
      const id = pool[Math.floor(Math.random() * pool.length)];
      this.picks.push({ type: 'special', id, icon: 's_' + id, v: 1, x, y, t: 0, pop: 0.5, vx: rand(-20, 20), vy: -95 });
      this.addFx({ type: 'ring', x, y: y - 8, r0: 4, r1: 34, c: SS.SPECIALS[id].color, life: 0.5 });
      this.stats.specDrops = (this.stats.specDrops || 0) + 1;
    }
    // Junta los orbes de experiencia de cada casilla de XP_MERGE.cell px en el primero de ellos, con lo que valían todos
    // (y el icono de su valor, el de mientras carga la imagen)
    clusterXp() {
      const C = XP_MERGE.cell, cells = new Map(), keep = [];
      for (const p of this.picks) {
        if (p.type !== 'xp' || p.mag || p.pop > 0) { keep.push(p); continue; }
        const k = (Math.floor(p.x / C) + 32768) * 65536 + (Math.floor(p.y / C) + 32768), q = cells.get(k);
        if (!q) { cells.set(k, p); keep.push(p); continue; }
        q.v += p.v; q.icon = q.v >= 100 ? 'xp4' : q.v >= 25 ? 'xp3' : q.v >= 5 ? 'xp2' : 'xp1';
      }
      this.picks = keep;
    }
    updatePicks(dt) {
      const P = this.P, mag = this.S.magnet;
      if ((this.xpMergeT = (this.xpMergeT || 0) - dt) <= 0) {
        this.xpMergeT = XP_MERGE.every;
        let n = 0; for (const p of this.picks) if (p.type === 'xp') n++;
        if (n > XP_MERGE.max) this.clusterXp();
      }
      for (let i = this.picks.length - 1; i >= 0; i--) {
        const p = this.picks[i];
        if (!p) continue; // recoger algo (p. ej. una bomba) puede reorganizar la lista
        p.t += dt;
        if (p.pop > 0) { p.pop -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; continue; }
        const dx = P.x - p.x, dy = P.y - 8 - p.y, d = Math.hypot(dx, dy);
        // (una habilidad especial, solo sin ninguna ventana abierta: su ventana para la partida; si se recogen dos a la
        // vez, la segunda espera en el suelo a que se cierre la de la primera)
        if (p.type === 'special' && (this.paused || this.over || P.hp <= 0)) continue;
        const big = p.type === 'key' ? 1.6 : p.type === 'special' || p.type === 'bola' ? SPECIAL_DROP.reach : p.type === 'xp' ? 1 : 1.2; // (las llaves y las habilidades especiales, desde más lejos)
        if (!p.mag && d < mag * big) p.mag = true;
        if (p.mag) { p.sp = Math.min(420, (p.sp || 40) + 600 * dt); p.x += (dx / d) * p.sp * dt; p.y += (dy / d) * p.sp * dt; }
        if (d < 9) { this.picks.splice(i, 1); this.collect(p); }
      }
    }
    collect(p) {
      const P = this.P;
      switch (p.type) {
        case 'xp': this.gainXp(p.v * XP_ORBE); SS.Audio && SS.Audio.sfx('xp'); break; // (×3 desde el 17-12-2026: XP_ORBE)
        case 'ramen': this.heal(P.hpMax * 0.25, true, true); this.stats.ramen++; if (this.stats.tRamen === null) this.stats.tRamen = this.time; this.num(P.x, P.y - 52, '¡RAMEN!', '#ffb05a'); SS.Audio && SS.Audio.sfx('ramen'); break;
        case 'ryo': this.stats.ryo += p.v; SS.Audio && SS.Audio.sfx('coin'); break;
        // llave de la Tienda: se apunta en la partida (se guarda al terminar, endRun) y sale «+1 Llave …» a la derecha
        case 'key': {
          this.stats.keys[p.k] = (this.stats.keys[p.k] || 0) + 1;
          if (this.cfg.ui.keyFlash) this.cfg.ui.keyFlash(p.k);
          this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 4, r1: 36, c: (SS.KEY[p.k] || {}).color || '#ffd84a', life: 0.45 });
          SS.Audio && SS.Audio.sfx('keyGet');
          break;
        }
        // habilidad especial del suelo (SPECIAL_DROP): como la de una grieta, a un hueco libre o la ventana para cambiarla
        case 'special': this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 4, r1: 40, c: (SS.SPECIALS[p.id] || {}).color || '#ffd84a', life: 0.45 }); this.grantSpecial(null, p.id); break;
        // una bola de dragón (la búsqueda: js/bolas.js)
        case 'bola': this.bqGot(p.n); break;
        case 'magnet': for (const q of this.picks) if (q.type === 'xp' || q.type === 'ryo') q.mag = true; this.banner('¡Imán: todo viene hacia ti!', '#ff6a5a', 1.2); break;
        case 'bomb': { const vis = this.visibleEnemies(); this.flashT = 0.3; for (const e of vis) if (!e.boss) this.hitEnemy(e, e.hp + 1, { noCrit: true, noNum: true, src: 'bomba', mata: true }); else if (!e.final) this.hitEnemy(e, e.hpMax * 0.05, { src: 'bomba' }); /* (al jefe final no: su vida es infinita) */ this.cam.shake = 10; this.banner('¡Sello explosivo gigante!', '#ff8a2a', 1.2); SS.Audio && SS.Audio.sfx('boom'); break; }
      }
    }

    // ================= COFRES =================
    // Se generan con el mapa (MAP_CHEST): hay que recorrerlo para encontrarlos; los jutsus los rompen y sueltan objetos
    // al azar. Cada MAP_CHEST.scan s se miran las casillas cercanas: entran los cofres que quedan a menos de near px y
    // salen los que quedan a más de far px (o son de otro terreno). Los rotos se apuntan en su terreno
    // (world.chestsOpen) y ya no vuelven.
    updateChests(dt) {
      if (this.inRift) return;
      const P = this.P;
      for (const c of this.chests) { c.t += dt; c.flash = Math.max(0, c.flash - dt); c.shake = Math.max(0, c.shake - dt); }
      // los malditos: se abren quedándose a su lado VAULT.hold s (cerca: dentro de su elipse ampliada en reach px y el
      // radio del personaje); al alejarse, el progreso baja drain veces más deprisa. Un chasquido por cada segundo
      const V = VAULT;
      for (let i = this.vaults.length - 1; i >= 0; i--) {
        const v = this.vaults[i]; v.t += dt;
        const ex = (P.x - v.x) / (V.rx + P.r + V.reach), ey = (P.y - (v.y - 4)) / (V.ry + P.r + V.reach), near = ex * ex + ey * ey < 1 && P.hp > 0;
        const was = v.prog; v.prog = near ? v.prog + dt : Math.max(0, v.prog - dt * V.drain);
        if (near && Math.floor(v.prog) > Math.floor(was)) SS.Audio && SS.Audio.sfx('chestHit');
        if (v.prog >= V.hold) this.openVault(v);
      }
      // los rotos: se aplastan, saltan y se desvanecen en una nube de humo (sale a mitad del salto, para que ya lo tape
      // cuando se desvanece)
      const left = (c) => { const C = c.vault ? V : CHEST; return c.openT < C.squash + C.hop + C.fade; };
      for (const c of this.openChests) {
        const C = c.vault ? V : CHEST;
        c.openT += dt; c.flash = Math.max(0, (c.flash || 0) - dt);
        if (!c.poof && c.openT >= C.squash + C.hop / 2) { c.poof = true; this.addFx({ type: 'smoke', x: c.x, y: c.y - C.smoke[0] - C.lift, life: 0.5, size: C.smoke[1] }); }
      }
      if (this.openChests.length) this.openChests = this.openChests.filter(left);
      // en la arena de la batalla final no hay cofres ni baúles (09-12-2026, a petición)
      // (desde el 13-12-2026, con la búsqueda de las bolas de dragón, en cuanto empieza vuelven: bq)
      // (y en su etapa 3, otra vez no: solo está Shenron)
      if (this.finalBoss && !this.inRift && (!this.bq || this.bq.fase === 3)) { this.chests.length = 0; this.vaults.length = 0; return; }
      if ((this.chestScan -= dt) > 0) return;
      const M = MAP_CHEST, W = this.world;
      this.chestScan = M.scan;
      const close = (c) => c.world === W && Math.hypot(c.x - P.x, c.y - P.y) < M.far;
      this.chests = this.chests.filter(close); this.vaults = this.vaults.filter(close);
      // las casillas a menos de near px: los normales (cuadrícula de M.grid) y los malditos (la suya, de V.grid; claves «v…»)
      const scan = (G, add) => {
        const i0 = Math.floor((P.x - M.near) / G), i1 = Math.floor((P.x + M.near) / G), j0 = Math.floor((P.y - M.near) / G), j1 = Math.floor((P.y + M.near) / G);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) add(i, j);
      };
      scan(M.grid, (i, j) => {
        const k = i + ':' + j;
        if ((W.chestsOpen && W.chestsOpen.has(k)) || this.chests.some((c) => c.key === k)) return;
        const s = this.mapChest(W, i, j);
        // se rompen todos de un golpe (antes, 3, 5 y 8 según su tipo)
        if (s && Math.hypot(s.x - P.x, s.y - P.y) < M.near) this.chests.push({ chest: true, key: k, world: W, tier: s.tier, x: s.x, y: s.y, r: 10, hp: 1, hpMax: 1, t: 0, inv: 0, flash: 0, shake: 0, hitCd: new Map(), dead: false });
      });
      scan(V.grid, (i, j) => {
        const k = 'v' + i + ':' + j;
        if ((W.chestsOpen && W.chestsOpen.has(k)) || this.vaults.some((c) => c.key === k)) return;
        const s = this.mapVault(W, i, j);
        if (s && Math.hypot(s.x - P.x, s.y - P.y) < M.near) this.vaults.push({ vault: true, key: k, world: W, tier: s.tier, x: s.x, y: s.y, t: 0, prog: 0 });
      });
    }
    // El cofre maldito de la casilla (i, j) de su cuadrícula (VAULT.grid) en el terreno W, como mapChest (con otras
    // semillas), y además a más de VAULT.gap px de cualquier cofre normal. Se calcula una vez (W.vaultCells).
    mapVault(W, i, j) {
      const cells = W.vaultCells || (W.vaultCells = new Map()), k = i + ':' + j;
      if (cells.has(k)) return cells.get(k);
      const V = VAULT, G = MAP_CHEST.grid, h = PX.hash2, sd = W.seed, span = V.grid - 2 * V.edge;
      // ¿hay un cofre normal a menos de gap px?
      const crowded = (x, y) => {
        for (let bj = Math.floor((y - V.gap) / G); bj <= Math.floor((y + V.gap) / G); bj++) for (let bi = Math.floor((x - V.gap) / G); bi <= Math.floor((x + V.gap) / G); bi++) {
          const b = this.mapChest(W, bi, bj); if (b && Math.hypot(b.x - x, b.y - y) < V.gap) return true;
        }
        return false;
      };
      let out = null;
      if (h(i, j, sd + 601) < V.chance) {
        for (let n = 0; n < 6 && !out; n++) {
          const x = i * V.grid + V.edge + h(i, j, sd + 611 + n * 2) * span, y = j * V.grid + V.edge + h(i, j, sd + 612 + n * 2) * span;
          if (Math.hypot(x - W.origin.x, y - W.origin.y) < V.clear) continue;
          if (W.groundAt(x, y) === 'void' || W.zoneAt(x, y) || W.blocked(x, y, 20) || W.blocked(x - 14, y, 10) || W.blocked(x + 14, y, 10) || W.outside(x, y, 40)) continue;
          if (crowded(x, y)) continue;
          const r = h(i, j, sd + 603);
          out = { x: Math.round(x), y: Math.round(y), tier: r < 0.07 ? 2 : r < 0.34 ? 1 : 0 };
        }
      }
      cells.set(k, out);
      return out;
    }
    // Se abre el cofre maldito (el «baúl» de Sergio): deja de ser un obstáculo, se rompe como el normal (openChests) y
    // suelta lo de un cofre normal de su tipo (hasta el 01-12-2026, también un ticket y a veces un lote de 10) y, desde
    // el 16-12-2026, siempre sube un nivel (nivelRegalo)
    openVault(v) {
      const i = this.vaults.indexOf(v); if (i >= 0) this.vaults.splice(i, 1);
      this.nivelRegalo(); // (16-12-2026: siempre un nivel, ver nivelRegalo)
      if (v.world) (v.world.chestsOpen || (v.world.chestsOpen = new Set())).add(v.key); // abierto: ya no vuelve
      v.openT = 0; v.prog = 0; this.openChests.push(v);
      this.addFx({ type: 'ring', x: v.x, y: v.y - 14, r0: 6, r1: 54, c: '#ff3048', life: 0.5 });
      this.cam.shake = Math.max(this.cam.shake, 5);
      this.stats.chests = (this.stats.chests || 0) + 1; this.stats.vaults = (this.stats.vaults || 0) + 1;
      this.chestLoot(v);
      const x = v.x, y = v.y - 6, spot = () => [x + rand(-10, 10), y + rand(-5, 5)];
      this.rollKey('vault', ...spot()); // (y a veces una llave de la Tienda: SS.KEY_DROPS)
      this.rollSpecial('vault', ...spot()); // (y a veces, una habilidad especial: SPECIAL_DROP)
      // (sin sonido al soltar los objetos desde el 28-11-2026; antes, `chestOpen`. Sus chasquidos al abrirlo siguen)
    }
    // El cofre de la casilla (i, j) del terreno W: { x, y, tier } o null si no tiene. Sale de la semilla del terreno; si el
    // sitio elegido pisa un obstáculo, agua, el vacío o la zona donde empieza el terreno, prueba otros (hasta 6). Se
    // calcula una vez por casilla (W.chestCells).
    mapChest(W, i, j) {
      const cells = W.chestCells || (W.chestCells = new Map()), k = i + ':' + j;
      if (cells.has(k)) return cells.get(k);
      const M = MAP_CHEST, h = PX.hash2, sd = W.seed, span = M.grid - 2 * M.edge;
      let out = null;
      if (h(i, j, sd + 501) < M.chance) {
        for (let n = 0; n < 6 && !out; n++) {
          const x = i * M.grid + M.edge + h(i, j, sd + 511 + n * 2) * span, y = j * M.grid + M.edge + h(i, j, sd + 512 + n * 2) * span;
          if (Math.hypot(x - W.origin.x, y - W.origin.y) < M.clear) continue;
          // (ni fuera de una arena cerrada: la partida de prueba de la Grieta o de la Arena Final, ver SS.MAPA_PRUEBA)
          if (W.groundAt(x, y) === 'void' || W.zoneAt(x, y) || W.blocked(x, y, 14) || W.outside(x, y, 30)) continue;
          const r = h(i, j, sd + 503);
          out = { x: Math.round(x), y: Math.round(y), tier: r < 0.07 ? 2 : r < 0.34 ? 1 : 0 };
        }
      }
      cells.set(k, out);
      return out;
    }
    // Cada golpe de un jutsu quita un punto (con un breve respiro entre golpes); como todos tienen 1, el primero lo rompe
    hitChest(c) {
      if (c.dead || this.time < c.inv) return 0;
      c.inv = this.time + 0.14; c.hp--; c.flash = 0.1; c.shake = 0.25;
      // (sin sonido desde el 28-11-2026: las habilidades no suenan al dar a nada; antes, `chestHit`)
      if (c.hp <= 0) this.breakChest(c);
      return 1;
    }
    // Al romperlo deja de ser un objetivo y un obstáculo, se abre la tapa (openChests) y suelta su botín
    breakChest(c) {
      c.dead = true;
      const i = this.chests.indexOf(c); if (i >= 0) this.chests.splice(i, 1);
      if (c.world && c.key) (c.world.chestsOpen || (c.world.chestsOpen = new Set())).add(c.key); // roto: ya no vuelve
      c.openT = 0; c.shake = 0; this.openChests.push(c);
      // un anillo de luz que sale del cofre (dorado y más grande en el raro)
      this.addFx({ type: 'ring', x: c.x, y: c.y - 10, r0: 4, r1: c.tier === 2 ? 40 : c.tier ? 30 : 22, c: c.tier === 2 ? '#ffd84a' : '#ff9a3a', life: 0.4 });
      this.stats.chests = (this.stats.chests || 0) + 1;
      this.chestLoot(c);
      this.rollKey('chest', c.x, c.y - 4); // (a veces, una llave de la Tienda: SS.KEY_DROPS)
      this.rollSpecial('chest', c.x, c.y - 6); // (y a veces, una habilidad especial: SPECIAL_DROP)
      // (sin sonido al soltar los objetos desde el 28-11-2026; antes, `chestOpen`. El golpe al cofre, chestHit, sigue)
    }
    chestLoot(c) {
      const n = this.wave(), x = c.x, y = c.y - 4;
      this.drop('ryo', x, y, Math.round([rand(6, 12), rand(16, 28), rand(40, 70)][c.tier] * (1 + n * 0.05)));
      this.dropXp(x, y, [5, 14, 36][c.tier] * (1 + n * 0.18), 8);
      // objetos al azar (1, 2 o 3 según el cofre, y a veces uno más), con estos pesos. (La Píldora de soldado y el
      // Pergamino secreto, que también salían, se quitaron del juego el 21-11-2026, y los tickets, el 01-12-2026)
      const table = [['ramen', 26], ['magnet', 9], ['bomb', 8]];
      const extra = [1, 2, 3][c.tier] + (Math.random() < 0.25 ? 1 : 0);
      for (let i = 0; i < extra; i++) { let tot = 0; for (const [, w] of table) tot += w; let v = Math.random() * tot, pick = table[0][0]; for (const [k, w] of table) if ((v -= w) <= 0) { pick = k; break; } this.drop(pick, x + rand(-6, 6), y + rand(-4, 4)); }
    }
    // ================= ELEMENTOS PEQUEÑOS Y MEDIANOS DEL MAPA (rompibles) =================
    // Cada PROP_BREAK.scan s se apuntan los que hay a menos de near px (los rompibles: def.brk, en js/terrain.js) como
    // objetivos de las técnicas: en la rejilla (buildGrid), con su punto en sus pies (x, y) y un radio según su ancho
    updateBreakables(dt) {
      if ((this.propScan -= dt) > 0) return;
      this.propScan = PROP_BREAK.scan;
      const P = this.P, W = this.world, N = PROP_BREAK.near, keep = new Map();
      for (const b of this.breakables) if (!b.dead && b.world === W) keep.set(b.p, b);
      const out = [];
      for (const p of W.propsIn(P.x - N, P.y - N, P.x + N, P.y + N, [])) {
        if (!(p.def.brk || (p.def.golpes && !W.tapan)) || p.ring || Math.abs(p.x - P.x) > N || Math.abs(p.y - P.y) > N) continue; // (y las rocas grandes, fuera de la grieta: ROCA)
        // (la hierba de campo, más ancha: su zona de golpe, hr px de radio)
        out.push(keep.get(p) || { prop: true, p, world: W, x: p.x, y: p.y, r: p.def.hr || Math.max(7, p.def.gw * 0.4), hp: 1, hpMax: 1, t: 0, inv: 0, flash: 0, hitCd: new Map(), dead: false });
      }
      this.breakables = out;
    }
    // Un golpe de una técnica lo rompe: desaparece del mapa (world.breakProp) entre humo y pedacitos y, a veces, suelta un
    // objeto (PROP_BREAK)
    breakProp(b) {
      if (b.dead) return 0;
      // (las rocas aguantan def.golpes golpes: con los primeros, tiemblan y sueltan polvo; p.dado, los que lleva. ROCA)
      const q = b.p, n = q.def.golpes || 1;
      if (n > 1) {
        if (q.golpeT !== undefined && this.time - q.golpeT < ROCA.cd) return 0;
        q.golpeT = this.time;
        if ((q.dado = (q.dado || 0) + 1) < n) {
          q.tiembla = performance.now();
          const h = q.def.gh || 20;
          this.addFx({ type: 'smoke', x: b.x, y: q.y - h / 2 - 2, life: 0.3, size: Math.max(0.45, Math.min(0.8, h / 40)) });
          this.choque(b.x, q.y - h / 2, '#cfc6b8');
          return 1;
        }
      }
      b.dead = true;
      b.world.breakProp(b.p);
      const hh = b.p.def.gh || 20, y = b.p.y - hh / 2;
      this.addFx({ type: 'smoke', x: b.x, y: y - 4, life: 0.45, size: Math.max(0.6, Math.min(1.2, hh / 28)) });
      this.addFx({ type: 'ring', x: b.x, y, r0: 3, r1: 14 + hh * 0.3, w: 2, c: b.p.def.anillo || '#f2e8d8', life: 0.3 });
      this.stats.props = (this.stats.props || 0) + 1;
      // (lo que suelta: el suyo, si trae (la hierba de campo de Konoha: solo ramen, de vez en cuando), o PROP_BREAK)
      const D = b.p.def.drop || PROP_BREAK;
      if (Math.random() < D.chance) {
        let tot = 0; for (const [, w] of D.drops) tot += w;
        let v = Math.random() * tot, pick = D.drops[0][0];
        for (const [k, w] of D.drops) if ((v -= w) <= 0) { pick = k; break; }
        this.drop(pick, b.x, b.p.y - 6);
      }
      return 1;
    }
    // El golpe de una técnica tuya que se ha parado en un muro (en solidAt de js/world.js, world.tope: con qué elemento
    // del mapa ha chocado): si es una roca grande, le cuenta (breakProp, ROCA). set: lo que esa técnica ya ha golpeado
    // (su hit), para que no cuente dos veces
    golpeTope(p, set) {
      const W = this.world;
      if (!p || !p.def || !p.def.golpes || W.tapan || W.broken.has(p.key)) return 0;
      if (set) { if (set.has(p)) return 0; set.add(p); }
      return this.breakProp(this.breakables.find((b) => b.p === p) || { prop: true, p, world: W, x: p.x, y: p.y, dead: false });
    }
    pushFromChests(e) {
      for (const c of this.chests) {
        const dx = e.x - c.x, dy = e.y - (c.y - 2), rr = (e.r || 5) + c.r, d2 = dx * dx + dy * dy;
        if (d2 < rr * rr && d2 > 0.0001) { const d = Math.sqrt(d2); e.x = c.x + (dx / d) * rr; e.y = c.y - 2 + (dy / d) * rr; }
      }
      this.pushFromVaults(e);
    }
    // los malditos son sólidos: una elipse de VAULT.rx × VAULT.ry px (más el radio de quien choca) sobre su suelo
    pushFromVaults(e) {
      const V = VAULT, r = e.r || 5;
      for (const v of this.vaults) {
        const dx = e.x - v.x, dy = e.y - (v.y - 4), ax = V.rx + r, ay = V.ry + r, q = Math.sqrt((dx / ax) ** 2 + (dy / ay) ** 2);
        if (q < 1 && q > 0.0001) { e.x = v.x + dx / q; e.y = v.y - 4 + dy / q; }
      }
    }
    // Los muros de las técnicas del jugador (05-12-2026; el Muro de Tierra de las Torretas / Minas, js/attacks.js): cada
    // uno, un segmento horizontal en su suelo (f.solid: hw, medio ancho, y r, grosor) del que se aparta al enemigo e
    // (más su radio). Devuelve si le ha tocado alguno (entonces rodea el muro como un edificio: wallT y side)
    pushFromSolids(e, list) {
      let hit = false;
      for (const f of list) {
        const S = f.solid, rr = S.r + (e.r || 5), px = Math.max(f.x - S.hw, Math.min(e.x, f.x + S.hw)), dx = e.x - px, dy = e.y - f.y, d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        hit = true;
        if (d2 > 0.0001) { const d = Math.sqrt(d2); e.x = px + (dx / d) * rr; e.y = f.y + (dy / d) * rr; }
        else e.y = f.y + (this.P.y >= f.y ? -rr : rr); // (justo en la línea: al lado contrario al personaje)
      }
      return hit;
    }
    // Cofre (CHEST, o VAULT el maldito): quieto; roto (openT), se aplasta, salta estirándose y se desvanece. Destello
    // blanco al recibir un golpe y, el raro, contorno dorado parpadeante. El maldito, mientras se abre (prog), tiembla
    // cada vez más y se le enciende un contorno rojo
    drawChest(ctx, c, cx, cy) {
      const C = c.vault ? VAULT : CHEST; if (!(C.img.complete && C.img.naturalWidth)) return;
      const u = c.vault && c.openT === undefined ? Math.min(1, (c.prog || 0) / VAULT.hold) : 0;
      const cv = FX.pixCell(C, 0, this.rs / C.k), s = C.cell / C.k, sh = c.shake > 0 ? Math.sin(c.t * 70) * 1.5 : u > 0 ? Math.sin(c.t * 55) * (0.3 + 1.1 * u) : 0;
      const op = c.openT; let sx = 1, sy = 1, lift = 0, a = 1;
      if (op !== undefined) {
        if (op < C.squash) { const u = op / C.squash; sx = 1 + 0.16 * u; sy = 1 - 0.16 * u; }
        else { const u = Math.min(1, (op - C.squash) / C.hop); sx = 1.16 - 0.24 * u; sy = 0.84 + 0.3 * u; lift = Math.sin((u * Math.PI) / 2) * C.lift; }
        a = Math.max(0, 1 - Math.max(0, op - C.squash - C.hop) / C.fade);
      }
      // se escala desde el suelo que pisa (ax, ay)
      const w = s * sx, h = s * sy, dx = c.x + sh - (C.ax / C.k) * sx - cx, dy = c.y - lift - (C.ay / C.k) * sy - cy;
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha *= a;
      if (c.tier === 2 && !c.vault && op === undefined) { const g = silOf(cv, Math.sin(this.realTime * 4) > 0 ? '#ffd84a' : '#ffb02a'); for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(g, dx + ox, dy + oy, w, h); }
      if (u > 0) { const g = silOf(cv, '#ff3048'), a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (0.3 + 0.7 * u) * (0.8 + 0.2 * Math.sin(this.realTime * 12)); for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(g, dx + ox, dy + oy, w, h); ctx.globalAlpha = a0; }
      ctx.drawImage(cv, dx, dy, w, h);
      if (c.flash > 0) { ctx.globalAlpha *= 0.85; ctx.drawImage(silOf(cv, '#ffffff'), dx, dy, w, h); }
      ctx.restore();
    }
    // Un nivel entero de regalo (16-12-2026, Sergio: «cuando se abra un baúl se debe subir siempre de nivel»): sube uno,
    // sin tocar la experiencia que ya llevaba hacia el siguiente (cabe: cada nivel cuesta más que el anterior), con su
    // elección de mejora (queue) y «+1 nivel» sobre el personaje
    nivelRegalo() {
      const P = this.P; if (!P) return;
      P.lvl++; P.xpNext = this.xpNeed(P.lvl); this.queue++; this.stats.maxLvl = Math.max(this.stats.maxLvl || 0, P.lvl);
      this.num(P.x, P.y - 52, '+1 nivel', '#7ff0ff', true);
    }
    gainXp(v) {
      const P = this.P;
      P.xp += v * this.S.xp * (this.time < XP_INI.t ? XP_INI.k : 1); // (los primeros 5 minutos, un 20 % menos: XP_INI)
      while (P.xp >= P.xpNext) { P.xp -= P.xpNext; P.lvl++; P.xpNext = this.xpNeed(P.lvl); this.queue++; this.stats.maxLvl = P.lvl; }
    }
    levelUp() {
      const ch = this.choices();
      // (las técnicas nuevas que se ofrecen: sus imágenes se descodifican mientras se elige, ver SS.warmJutsuArt)
      if (SS.warmJutsuArt) for (const c of ch) if (c.kind === 'new') SS.warmJutsuArt(c.id);
      this.paused = true;
      SS.Audio && SS.Audio.sfx('levelup');
      this.addFx({ type: 'ring', x: this.P.x, y: this.P.y - 12, r0: 4, r1: 50, c: '#7ff0ff', life: 0.5 });
      // (con más subidas de nivel en cola, la siguiente enseguida, en la misma ventana, sin cerrarla: 17-12-2026, Sergio:
      // «a veces al subir rápido de nivel hay un destello en la pantalla». Entre una y otra se cerraba, se veía la
      // partida sin oscurecer un par de fotogramas y la ventana volvía a aparecer desde transparente)
      this.cfg.ui.levelUp(this, ch, (c) => {
        this.applyChoice(c);
        if (this.queue > 0 && this.P.hp > 0 && !this.over) { this.queue--; this.levelUp(); return; }
        this.paused = false;
      });
    }
    choices() {
      // (owned: las adquiridas, activas o en la reserva del Nexo Dimensional)
      const P = this.P, owned = new Set(P.owned.map((a) => a.id)), on = new Set(P.attacks.map((a) => a.id)), opts = [];
      // las técnicas de su tipo (desde el 05-12-2026, a petición: SS.jutsuFits, js/data/tipos.js; antes, todas para todos
      // los personajes); las de su `pool` salen algo más a menudo. Solo las que tienen diseño: SS.jutsuReady, ver js/attacks.js
      // (sin las selladas con el Fūinjutsu del Entrenamiento: P.sealed, desde el 09-12-2026)
      const fits = (id) => SS.jutsuReady(id) && (!SS.jutsuFits || SS.jutsuFits(P.ch, id)) && !P.sealed.includes(id);
      const own = (P.ch.pool || []).filter(fits);
      const pool = own.concat((SS.GENERIC_JUTSU || []).filter((id) => fits(id) && !own.includes(id)));
      const ML = SS.JUTSU_MAX_LVL || 5;
      // Nexo Dimensional (11-12-2026): se mejoran también las de la reserva (algo menos a menudo que las activas: la suelta
      // se cambia por ellas cuando quiera, y se eligen al ganar una grieta) y no hay límite de técnicas adquiridas: con
      // SS.MAX_SLOTS + 1 (5: el Nexo entero y la suelta) o más, las nuevas salen la mitad de a menudo (NEXO_NEW_W), para
      // que no tapen las mejoras de las que ya lleva. (Hasta entonces, con 4 técnicas, ya no salían nuevas.) Con varios
      // Nexos (11-12-2026), por cada Nexo ya completo, SS.MAX_SLOTS más antes de bajar (las del siguiente Nexo), hasta
      // SS.NEXO.maxNexos. (Desde el 17-12-2026, eso solo con las técnicas pasivas: los ataques nuevos, como mucho
      // SS.NEXO.activas fuera de los Nexos completos; ver abajo)
      // (las técnicas pasivas, hasta su nivel máximo, SS.TEC_PASIVA_MAX)
      for (const a of P.owned) if (a.lvl < (SS.isTecPasiva(a.id) ? SS.TEC_PASIVA_MAX : ML)) opts.push({ kind: 'up', id: a.id, w: on.has(a.id) ? 3 : 1.5 });
      const nFull = P.nexos.filter((X) => X.cap >= SS.MAX_SLOTS).length, nMax = (SS.NEXO && SS.NEXO.maxNexos) || 1;
      const nw = P.owned.length < SS.MAX_SLOTS * Math.min(nMax, nFull + 1) + 1 ? 1 : NEXO_NEW_W;
      // (y un tope de técnicas por partida, SS.NEXO.maxTec: 11-12-2026, a petición: «añade un tope de ataques que se pueden
      // conseguir: el límite en 12». Cuentan todas, las pasivas también. Con él, ya no salen técnicas nuevas)
      const roomTec = P.owned.length < ((SS.NEXO && SS.NEXO.maxTec) || Infinity);
      // Habilidades activas por Nexo (17-12-2026, a petición de Sergio: «el número máximo de habilidades activas que te
      // podrá salir será de 4 hasta que logres unirlas con un nexo, que te podrán salir más para otro nexo; así propicias
      // que se puedan subir más fácil las habilidades que ya has elegido»): los ataques (las técnicas que no son pasivas:
      // esas tienen su tope, SS.TEC_PASIVAS_LLEVAR) que no están en un Nexo ya completo (con sus SS.MAX_SLOTS técnicas)
      // son como mucho SS.NEXO.activas (4), la del principio de la partida incluida: con 4, ya no salen ataques nuevos, y
      // solo sus mejoras. Al completar un Nexo, los suyos dejan de contar y pueden salir otros 4 para el siguiente.
      // (Hasta ese día, sin tope: con 5 o más técnicas adquiridas, salían la mitad de a menudo, NEXO_NEW_W.)
      // Desde el 18-12-2026 (Sergio: «al empezar el primer nexo ya juntar 2 habilidades se puedan empezar a escoger otras
      // habilidades… EL JUGADOR SOLO PODRÁ TENER 4 HABILIDADES ELEGIBLES EN LA PARTE INFERIOR DE LA PANTALLA; CUANDO SE
      // CREE UN NEXO ESTE CONTARÁ COMO UNA HABILIDAD… SI EL NEXO TIENE TRES HABILIDADES JUNTAS PODRÁN HABER OTRAS TRES
      // HABILIDADES FUERA; SIEMPRE TENDRÁN QUE SUMAR CUATRO COMO MÁXIMO»), lo que cuenta es lo que hay en la barra de
      // abajo (nexoItems): cada Nexo, empezado o completo, uno, y cada técnica de fuera, una (las pasivas también: están
      // en la barra). Con SS.NEXO.activas (4), ya no salen técnicas nuevas, solo mejoras. Hasta ese día, los ataques
      // fuera de los Nexos completos, y las pasivas aparte.
      const roomAct = this.nexoItems().length < ((SS.NEXO && SS.NEXO.activas) || Infinity);
      if (roomTec && roomAct) for (const id of pool) if (!owned.has(id)) opts.push({ kind: 'new', id, w: own.includes(id) ? 2.6 : 1.3 });
      // las técnicas pasivas (11-12-2026: Impulso, Robustez, Concentración y Frenesí; js/data/jutsus.js), a cualquier
      // personaje, sea cual sea su tipo: ocupan un hueco, como un ataque
      // (como mucho SS.TEC_PASIVAS_LLEVAR por partida, 2; 17-12-2026, a petición, como los potenciadores de otro juego)
      const tpN = P.owned.filter((a) => SS.isTecPasiva(a.id)).length;
      if (roomTec && roomAct && tpN < (SS.TEC_PASIVAS_LLEVAR || Infinity)) for (const id in SS.TEC_PASIVAS || {}) if (!owned.has(id) && !P.sealed.includes(id)) opts.push({ kind: 'new', id, w: TEC_PASIVA_W * nw });
      const np = Object.keys(P.passives).length;
      for (const pid in P.passives) if (P.passives[pid] < SS.PASSIVES[pid].max) opts.push({ kind: 'pup', id: pid, w: 2.2 }); // hasta su nivel máximo (su tope: ver SS.PASSIVES; Vitalidad y Regeneración, sin límite)
      if (np < (SS.MAX_PASSIVES || SS.MAX_SLOTS)) for (const pid in SS.PASSIVES) if (!P.passives[pid]) opts.push({ kind: 'pnew', id: pid, w: 1.4 });
      // la Bolsa de ShuriKoins (BOLSA) y, desde el 17-12-2026, el ramen (RAMEN_CARTA), siempre entre las que pueden salir
      opts.push({ kind: 'bolsa', w: BOLSA.w }, { kind: 'ramen', w: RAMEN_CARTA.w });
      // LEVEL_CHOICES opciones (4 desde el 20-11-2026; antes, 3), al azar según su peso
      const out = [];
      while (out.length < LEVEL_CHOICES && opts.length) {
        let tot = 0; for (const o of opts) tot += o.w;
        let x = Math.random() * tot, idx = 0;
        for (let i = 0; i < opts.length; i++) { if ((x -= opts[i].w) <= 0) { idx = i; break; } }
        out.push(opts.splice(idx, 1)[0]);
      }
      // (sin ninguna mejora que dar quedan la bolsa y el ramen, que siempre están: hasta el 17-12-2026, el ramen solo salía
      // entonces)
      return out;
    }
    // (Mejoras de la partida, 14-12-2026, a petición: «en las estadísticas finales aparezcan así todas las mejoras que
    // hayas cogido al subir de nivel y que cuando le des pausa a la partida también aparezca»: cada carta elegida se
    // apunta en stats.mejoras, con cuántas veces; una técnica o una pasiva, nueva o mejorada, en la misma: j:<id> y p:<id>;
    // el ramen y la bolsa, aparte. En el orden en que se cogieron. Las enseñan la pausa y los resultados: UI.mejorasHtml)
    // Lo conseguido en la partida al subir de nivel, para la pausa y los resultados («Habilidades pasivas»): las cartas
    // elegidas (stats.mejoras), con cuántas veces. En orden (a petición, «ponlo ordenado»): técnicas, pasivas y, al
    // final, el ramen y la bolsa; en cada grupo, de más a menos (y si no, por nombre). [{ k: su clave (SS.mejoraInfo), n }].
    // (Unas horas del 14-12-2026, con lo comprado en el Entrenamiento también; esa noche, a petición, «que no salga nada
    // que se tenga de antes de la partida, solo lo que consigas en la misma»)
    mejorasPartida() {
      const M = this.stats.mejoras || {}, out = [];
      const nm = (k) => (SS.mejoraInfo(k) || { name: k }).name;
      const grupo = (L) => { L.filter((x) => x.n > 0 && SS.mejoraInfo(x.k)).sort((a, b) => b.n - a.n || nm(a.k).localeCompare(nm(b.k), 'es')).forEach((x) => out.push(x)); };
      for (const t of ['j:', 'p:']) grupo(Object.keys(M).filter((k) => k.startsWith(t)).map((k) => ({ k, n: M[k] })));
      for (const k of ['ramen', 'bolsa']) if (M[k]) out.push({ k, n: M[k] });
      return out;
    }
    static mejoraKey(c) { return c.kind === 'new' || c.kind === 'up' ? 'j:' + c.id : c.kind === 'pnew' || c.kind === 'pup' ? 'p:' + c.id : c.kind; }
    applyChoice(c) {
      const P = this.P;
      if (!c) return;
      const mk = Game.mejoraKey(c), M = this.stats.mejoras || (this.stats.mejoras = {}); M[mk] = (M[mk] || 0) + 1;
      // (una técnica nueva, con el Nexo Dimensional: activa si le queda un hueco libre en el Nexo activo o, sin Nexo
      // activo, si aún no usa ninguna de fuera (si usa un Nexo, pasa a ser la de fuera que usará, pero apagada), y si no, a la reserva, sin haber estado activa nunca: t null, ver nexoIn. Si acaba de ganar un Fragmento de
      // Nexo y aún no ha elegido, P.nxPend, a la reserva: así también se puede elegir)
      // (una técnica pasiva: sin cargas hasta que esté activa; ver tecTick)
      if (c.kind === 'new') {
        const a = { id: c.id, lvl: 1, t: 0.3, st: {} }; if (SS.isTecPasiva(c.id)) { a.stk = 0; a.stT = 0; }
        P.owned.push(a);
        if (P.nxPend) a.t = null; else if (P.nexos[P.nxA] && P.nx.length < this.nexoCap()) P.nx.push(a); else if (!P.suelta) { P.suelta = a; if (P.nexos[P.nxA]) a.t = null; } else a.t = null;
        this.nexoSync();
        if (SS.warmJutsuArt) SS.warmJutsuArt(c.id);
      }
      else if (c.kind === 'up') { const a = P.owned.find((x) => x.id === c.id); a.lvl++; if (P.attacks.includes(a) && SS.Weapons && SS.Weapons.levelUp) SS.Weapons.levelUp(this, a); } // (las Armas orbitales activas sacan ya las nuevas)
      else if (c.kind === 'pnew') P.passives[c.id] = 1;
      else if (c.kind === 'pup') P.passives[c.id]++;
      else if (c.kind === 'ramen') this.heal(P.hpMax * RAMEN_CARTA.v, true, true);
      else if (c.kind === 'bolsa') {
        this.stats.ryo += BOLSA.v; this.stats.bolsas = (this.stats.bolsas || 0) + 1;
        this.num(P.x, P.y - 52, '+' + BOLSA.v + ' ShuriKoins', '#ffd84a', true);
      }
      this.recalc();
    }

    // ================= PROYECTILES =================
    // (con la velocidad de proyectiles, S.projSpd: más rápido y lo mismo de lejos, su vida y su recorrido a la misma escala;
    // el Proyectil teledirigido la lleva en p.spd, ver homing en js/attacks.js)
    addProj(p) {
      const k = this.S.projSpd || 1;
      if (k !== 1) { p.vx *= k; p.vy *= k; if (p.spd) p.spd *= k; if (p.life) p.life /= k; }
      // (los que se paran al dar a alguien, los que llevan pierce, atraviesan a S.pierce más; los demás ya atraviesan a todos)
      if (this.S.pierce && p.pierce !== undefined) p.pierce += this.S.pierce;
      p.hit = p.hit || new Set(); p.t = 0; this.proj.push(p); return p;
    }
    addFx(f) { f.t = 0; this.fx.push(f); return f; }
    // (los textos con letras, como «¡RAMEN!», en el idioma elegido: js/i18n.js)
    num(x, y, s, c, big) { if (this.nums.length > 90) this.nums.shift(); s = String(s); if (window.__ && typeof s === 'string') s = window.__(s); this.nums.push({ x, y, s, c, t: 0, big }); }
    updateProj(dt) {
      const W = this.world;
      for (let i = this.proj.length - 1; i >= 0; i--) {
        const p = this.proj[i];
        p.t += dt;
        if (p.steer) p.steer(this, p, dt); // (los que cambian de rumbo en vuelo: el Proyectil teledirigido, js/attacks.js)
        const x0 = p.x, y0 = p.y;
        p.x += p.vx * dt; p.y += p.vy * dt;
        let done = p.t >= p.life;
        // Las mesetas frenan los jutsus (desde la noche del 02-12-2026; antes, los elementos grandes, que ahora atraviesan:
        // ver solidAt en js/world.js; sin sonido al chocar desde el 28-11-2026; antes, `clank`). Desde el 17-12-2026, en
        // todo lo que recorre en el fotograma, cada 4 px (muro): uno rápido, o con pocos fotogramas, ya no se salta la
        // esquina fina de un muro; se queda donde choca
        if (!done) { const h = p.h === undefined ? 12 : p.h, k = muro(W, x0, y0 + h, p.x, p.y + h); if (k < 1) { done = true; this.golpeTope(W.tope, p.hit); p.x = x0 + (p.x - x0) * k; p.y = y0 + (p.y - y0) * k; this.choque(p.x, p.y + (p.vy > 0 ? h : 0), p.color); } } // (con su choque; si baja, choca con el borde de arriba del muro: en el suelo)
        if (!done) {
          this.query(p.x, p.y, p.r, (e) => {
            if (p.hit.has(e)) return;
            const rr = p.r + e.r * (e.boss ? 1.6 : 1), ey = e.y - (e.boss ? e.body : 13);
            if ((e.x - p.x) ** 2 + (ey - p.y) ** 2 > rr * rr) return;
            p.hit.add(e);
            if (p.onHit) p.onHit(this, p, e); else this.hitEnemy(e, p.dmg, { src: p.src, tipo: p.tipo });
            // (los que se detienen al dar a alguien, los que llevan pierce; con propsFree, los elementos pequeños que se
            // rompen no cuentan: el Proyectil recto los rompe y sigue hasta un enemigo)
            if (p.pierce !== undefined && !(e.prop && (p.propsFree || e.p.def.blanda))) { p.pierce--; if (p.pierce < 0) { done = true; return false; } }
          });
        }
        if (done) { if (p.onEnd) p.onEnd(this, p); this.proj.splice(i, 1); }
      }
    }
    // Proyectiles de los enemigos. q.t: segundos en vuelo (para sus fotogramas) · q.onEnd(G, q): al acabar (dar al
    // jugador, chocar o agotar su recorrido), p. ej. para dejar cómo se deshace
    updateEProj(dt) {
      const P = this.P;
      const end = (i, q) => { this.eproj.splice(i, 1); if (q.onEnd) q.onEnd(this, q); };
      for (let i = this.eproj.length - 1; i >= 0; i--) {
        const q = this.eproj[i];
        q.life -= dt; q.t = (q.t || 0) + dt;
        if (q.home) { const a = Math.atan2(P.y - 10 - q.y, P.x - q.x), cur = Math.atan2(q.vy, q.vx), sp = Math.hypot(q.vx, q.vy); let da = a - cur; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const na = cur + clamp(da, -q.home * dt, q.home * dt); q.vx = Math.cos(na) * sp; q.vy = Math.sin(na) * sp; }
        const x0 = q.x, y0 = q.y, h0 = q.h || 13;
        q.x += q.vx * dt; q.y += q.vy * dt;
        if (q.life <= 0) { end(i, q); continue; }
        // (17-12-2026) lo que sale alto (de la boca de un jefe: q.h > 13) baja a la altura de los demás (13) mientras llega
        // hasta donde estabas (q.hk, ver enemyShot): por debajo de él, su sitio en el suelo va en línea recta de los pies de
        // quien lo lanza a los tuyos. Antes iba siempre a su altura y, por debajo, pasaba muy por debajo de ti (q.h − 10
        // px): no chocaba con lo pequeño que hubiera en medio (una roca, un tronco o un pilar de la grieta)
        if (q.h > 13 && q.hk) q.h = Math.max(13, q.h - q.hk * Math.hypot(q.x - x0, q.y - y0));
        const h1 = q.h || 13;
        // también chocan con edificios, objetos y cofres: sirven de cobertura (los muros, en todo lo que recorre en el
        // fotograma, como los del jugador: ver muro)
        // (q.vuela: el de quien vuela, mientras sigue sobre el muro del que sale, no choca con él)
        if (q.vuela && !this.world.solidAt(q.x, q.y + h1)) q.vuela = false;
        const kq = q.vuela ? 1 : muro(this.world, x0, y0 + h0, q.x, q.y + h1);
        if (kq < 1) { q.x = x0 + (q.x - x0) * kq; q.y = y0 + (q.y - y0) * kq; }
        const gy = q.y + (q.h || 13);
        if (kq < 1) { this.choque(q.x, q.vy > 0 ? gy : q.y, q.color || (q.tipo && SS.TIPOS && SS.TIPOS[q.tipo] ? SS.TIPOS[q.tipo].color : null) || '#ff8a5a'); end(i, q); continue; }
        if (this.chests.some((c) => Math.abs(c.x - q.x) < 12 && Math.abs(c.y - 4 - gy) < 8) || this.vaults.some((v) => Math.abs(v.x - q.x) < 20 && Math.abs(v.y - 5 - gy) < 10)) { end(i, q); continue; }
        // (q.tipo: el de quien lo lanzó. Si el golpe le saca de una grieta, la lista de proyectiles ya es otra, vacía: se
        // para aquí; antes seguía recorriendo la vieja con los índices de la nueva y la partida se quedaba colgada)
        if (Math.hypot(P.x - q.x, P.y - 10 - q.y) < q.r + 5) { const L = this.eproj; this.hurtPlayer(q.dmg, q.src || q.tipo); if (this.eproj !== L) return; end(i, q); }
      }
    }
    // (Las zonas de daño de las técnicas, addZone, y las invocaciones se quitaron el 02-12-2026: no las usaba nada. Las
    // Invocaciones de ahora, desde el 04-12-2026, son efectos de su técnica que se mueven solos: ver js/attacks.js)
    updateTele(dt) {
      for (let i = this.tele.length - 1; i >= 0; i--) {
        const t = this.tele[i];
        // (el de un enemigo con papel que ha caído, se quita: ya no saltará ni disparará; ver FOE_ROL)
        if (t.host && t.host.dead) { this.tele.splice(i, 1); continue; }
        t.t -= dt;
        if (t.t <= 0) {
          this.tele.splice(i, 1);
          if (t.type === 'spawnBoss') { const P = this.P; let x = P.x, y = P.y - 120; if (this.world.blocked(x, y, 12)) { x = P.x + 100; y = P.y; } this.spawnBoss(t.id, x, y); }
          else if (t.onEnd) t.onEnd();
        }
      }
    }
    updateFx(dt) {
      // (hitFxN: cuántos impactos de técnicas hay ahora; js/attacks.js no saca más de HIT_FX_MAX a la vez)
      let nh = 0;
      for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; f.t += dt; if (f.update) f.update(this, f, dt); if (f.t >= f.life) this.fx.splice(i, 1); else if (f.hitFx) nh++; }
      this.hitFxN = nh;
      for (let i = this.nums.length - 1; i >= 0; i--) { const n = this.nums[i]; n.t += dt; n.y -= dt * 22 * (1 - n.t); if (n.t > 0.8) this.nums.splice(i, 1); }
    }
    banner(text, color, dur, big) { this.cfg.ui.banner(text, color, dur, big); }

    // ================= MISIONES Y LOGROS (17-12-2026; ver js/data/misiones.js) =================
    // El resumen de la partida para las misiones y los logros (lo que lleva; al terminar, el de toda la partida: va en el
    // resultado, res.mis, y Save.applyRun lo apunta). sk: los ShuriKoins que lleva, más o menos (al terminar, los de
    // verdad: res.ryo)
    misResumen() {
      const P = this.P, s = this.stats, id = this.cfg.charId, ch = SS.CHARS[id] || {}, t = this.time, ML = SS.JUTSU_MAX_LVL || 5;
      const M = s.mejoras || {}; let mej = 0; for (const k in M) mej += M[k];
      const cs = this.save && this.save.chars && this.save.chars[id];
      return {
        char: id, anime: ch.anime || null, tipos: (SS.CHAR_TIPOS && SS.CHAR_TIPOS[id]) || [], rar: ch.rarity || 0,
        t, jugada: t >= 60, fin: !this.abandono, win: t >= FINAL_T,
        kills: s.kills, elites: s.elites, jefes: s.bossKills.length + s.riftWins.length, grietas: s.riftWins.length, grietasIn: s.riftsEntered, vistos: this.mapBossN || 0,
        lvl: P.lvl, mej, mejDist: Object.keys(M).length, ramen: s.ramen, cofres: s.chests || 0,
        casts: s.casts, castsMag: s.castsMag, killsFis: s.killsFis, killsMag: s.killsMag, killsEsp: s.killsEsp,
        sk: Math.round(s.ryo + Math.floor(t / 60) * 25 + s.kills * 0.35),
        tMedia: s.tMedia === null ? t : s.tMedia, tRamen: s.tRamen === null ? t : s.tRamen, jefeSano: s.jefeSano,
        maxTec: P.owned.filter((a) => a.lvl >= ML && !(SS.isTecPasiva && SS.isTecPasiva(a.id))).length,
        rel: s.maxRel, sinRel: !s.conRel, tRel: Math.floor(s.tRel), killsRel: s.killsRel, lowT: s.lowT, dif: this.difId, dmgBy: s.dmgBy, mapas: Object.keys(s.mapas),
        // (sin ninguna mejora del Entrenamiento: el personaje prestado del Desafío semanal tampoco las lleva)
        sinEntreno: !!this.reto || !cs || !Object.values(cs.training || {}).some((v) => v > 0),
      };
    }
    // Cada segundo: las misiones que esta partida acaba de terminar, con su aviso (una vez cada una). No en las de prueba
    misTick() {
      if (this.prueba || this.pruebaBolas || this.over || !SS.Save || !SS.Save.misVivo) return;
      if (this.time < (this._misT || 0)) return;
      this._misT = this.time + 1;
      const ya = this._misYa || (this._misYa = new Set());
      for (const o of SS.Save.misVivo(this.misResumen())) {
        if (ya.has(o.id)) continue;
        ya.add(o.id);
        if (this.cfg.ui.misionHecha) this.cfg.ui.misionHecha(o);
      }
    }

    // ================= FIN DE PARTIDA =================
    // La partida solo termina al caer (o al abandonarla). win: aguantó hasta que llegó el jefe final (minuto 30)
    endRun() {
      if (this.over) return;
      // (y si la partida acaba justo al llegar a la meta del desafío, antes de que la vea updateTime, también cuenta)
      if (this.reto && !this.retoMeta && this.time >= SS.DESAFIO.meta) this.retoTick();
      this.over = true;
      const win = this.time >= FINAL_T;
      this.stats.cleared = win;
      const P = this.P;
      P.anim = P.hp <= 0 ? 'dead' : 'idle'; P.at = 0; P.endT = 0; P.act = null; // derrota: ver updateEnd
      this.overAt = this.realTime;
      const timeRyo = Math.floor(this.time / 60) * 25; // 25 ShuriKoins por minuto aguantado
      const clearRyo = win ? 1200 : 0;
      const killRyo = Math.round(this.stats.kills * 0.35);
      // Codicia de Nami (Entrenamiento, 09-12-2026): un tanto por ciento más de todo, aparte en el resumen (ryoParts.fortuna)
      const base = Math.round(this.stats.ryo + timeRyo + clearRyo + killRyo);
      const fortuna = Math.round(base * (this.S.fortuna || 0));
      // y la habilidad pasiva que da más (Suerte del Campeón, de Mr. Satán: +20 %), también aparte (ryoParts.pasiva)
      const pasiva = Math.round(base * (this.S.gold || 0));
      // y la dificultad (10-12-2026): +50 % en Difícil y el doble en Pesadilla, también aparte (ryoParts.dificultad)
      const dificultad = Math.round(base * ((this.dif.premio || 1) - 1));
      // y el Deseo de Shenlong (18-12-2026; js/bolas.js → bqDeseo): «ShuriKoins ×2», todo lo de la partida otra vez,
      // aparte (ryoParts.deseo); «Llaves ×2», el doble de cada llave
      const DW = SS.BUSQUEDA && SS.BUSQUEDA.deseo, xD = (DW && DW.x) || 2;
      const deseo = this.deseo === 'sk' ? (base + fortuna + pasiva + dificultad) * (xD - 1) : 0;
      const total = base + fortuna + pasiva + dificultad + deseo;
      // llaves de la Tienda: las recogidas en la partida y, si llegó al minuto 30, la única que da siempre (desde el
      // 01-12-2026; antes, 2 tickets). Las dos están ya en stats.keys (collect, summonFinal)
      const keys = Object.assign({}, this.stats.keys);
      if (this.deseo === 'llaves') for (const k in keys) keys[k] = (keys[k] || 0) * xD;
      const result = {
        win, charId: this.cfg.charId, kills: this.stats.kills, time: this.time, lvl: P.lvl,
        ryo: total, ryoParts: { botin: Math.round(this.stats.ryo), tiempo: timeRyo, victoria: clearRyo, bajas: killRyo, fortuna, pasiva, pasivaName: pasiva ? this.pasName : '', dificultad, deseo },
        deseo: this.deseo || null, // (el Deseo de Shenlong elegido: 'reliquia', 'llaves' o 'sk'; js/bolas.js)
        dif: this.difId, // (la dificultad de la partida: para los Récords y los puntos de maestría, js/save.js)
        prueba: !!(this.prueba || this.pruebaBolas), // (las de prueba no desbloquean dificultades: js/save.js → applyRun)
        mejoras: this.mejorasPartida(), // (lo conseguido al subir de nivel, para los resultados: «Habilidades pasivas»)
        keys, stats: this.stats, attacks: P.owned.map((a) => ({ id: a.id, lvl: a.lvl, on: P.attacks.includes(a) })), nexo: P.nexo, passives: Object.assign({}, P.passives), special: P.special,
        dom: this.domEnd(win), // (Pruebas de Dominio: lo de esta partida, para js/data/dominio.js; null si no cuenta)
        // (Desafío semanal: su semana, si llegó a la meta y si con eso ganó el premio, que ya está en la cuenta)
        desafio: this.reto ? { semana: this.reto.semana, meta: this.retoMeta, premio: !!this.stats.retoPremio } : null,
        // (la búsqueda de las bolas de dragón: las conseguidas y las perdidas, en máscaras, y la etapa; null si no llegó)
        bolas: this.bqResult ? this.bqResult() : null,
        juicio: this.jzResult ? this.jzResult() : null, // (lo que aguantó en el Juicio Final y lo que le hizo a Shenlong: js/juicio.js)
        // (las misiones y los logros, 17-12-2026: el resumen de la partida y si se ha abandonado)
        mis: this.misResumen(), abandono: !!this.abandono,
      };
      SS.Audio && SS.Audio.sfx('lose');
      // la música de la batalla final suena hasta que termina: se apaga poco a poco
      if (this.finalBoss && SS.Audio && SS.Audio.stopMusic) SS.Audio.stopMusic(2.5);
      setTimeout(() => this.cfg.onEnd(result), 1800);
    }

    // Tras el final: avanza la derrota y lanza sus eventos (el temblor al caer al suelo)
    updateEnd(dt) {
      const P = this.P; if (!P.set) return;
      const a = P.hp <= 0 ? P.set.anims.dead : null, t0 = P.endT > 0 ? P.endT : -1e-4;
      P.endT += dt; P.hitT = Math.max(0, P.hitT - dt); P.inv = Math.max(0, P.inv - dt); // se apaga el destello del último golpe
      this.cam.shake = Math.max(0, this.cam.shake - dt * 20); // el temblor (golpe final, caída) se apaga como en partida
      if (!a) return;
      for (const ev of SS.Anim.fired(a, t0, P.endT)) this.spawnEv(ev, a);
    }

    // (El clima de pantalla de los terrenos, lluvia y relámpagos, arena, brasas, burbujas, polen, niebla, tintes y la luna
    // del Tsukuyomi, y los reflejos del agua se quitaron el 02-12-2026: ningún terreno los usaba)

    // ================= RENDER =================
    // Lo que el personaje vuelve a dibujar encima de sus técnicas (dibuja(c): sobre el lienzo c), sin la parte que le tapan
    // los objetos que tiene delante (16-12-2026, Sergio: «los personajes no deben de verse a través de los objetos, por
    // ejemplo si hay una grieta y el personaje está detrás se verá la grieta, no el personaje, o lo mismo pasa con los
    // árboles; hazlo con todos los objetos»). Por orden de altura ya se tapaba, pero con sus técnicas cerca (casi siempre)
    // se volvía a dibujar entero encima de todo y se le veía a través de los árboles. Si ninguno le tapa, como antes; si
    // no, se dibuja aparte (en la zona de alrededor del personaje, ENCIMA px del juego), se le quita lo que tapan esos
    // objetos (dibujados en otro lienzo, como máscara) y se pone encima. list: la lista por profundidad del fotograma;
    // (tx, ty): el desplazamiento en píxeles del lienzo del dibujo del mundo (el temblor y la parte de la cámara que no es
    // entera)
    encima(ctx, list, cx, cy, tx, ty, dibuja) {
      const P = this.P, E = ENCIMA, x0 = P.x - E.ancho, x1 = P.x + E.ancho, y0 = P.y - E.arriba, y1 = P.y + E.abajo;
      const tapan = this._tapan || (this._tapan = []); tapan.length = 0;
      for (const it of list) {
        if (it.y <= P.y || !esObjeto(it)) continue;
        const b = this.cajaObjeto(it);
        if (b && b[0] < x1 && b[2] > x0 && b[1] < y1 && b[3] > y0) tapan.push(it);
      }
      if (!tapan.length) { dibuja(ctx); return; }
      const rs = this.rs, X = Math.floor((x0 - cx) * rs + tx), Y = Math.floor((y0 - cy) * rs + ty);
      const w = Math.ceil((x1 - x0) * rs) + 2, h = Math.ceil((y1 - y0) * rs) + 2;
      const capa = (k) => {
        const c = this['_enc' + k] || (this['_enc' + k] = document.createElement('canvas'));
        if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        const g = c.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
        g.setTransform(rs, 0, 0, rs, tx - X, ty - Y); g.imageSmoothingEnabled = ctx.imageSmoothingEnabled;
        return g;
      };
      const yo = capa('P'), mask = capa('M');
      dibuja(yo);
      for (const it of tapan) this.dibujaObjeto(mask, it, cx, cy);
      yo.setTransform(1, 0, 0, 1, 0, 0); yo.globalAlpha = 1; yo.globalCompositeOperation = 'destination-out'; yo.drawImage(mask.canvas, 0, 0);
      yo.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(yo.canvas, X, Y); ctx.restore();
    }
    // Lo que ocupa (más o menos, por encima) un objeto de la lista por profundidad, en px del mundo: [x0, y0, x1, y1]
    cajaObjeto(it) {
      const o = it.o;
      if (it.k === 0) { const s = this.world.sprite(o), k = s.k || 1; if (!s.width) return null; const x = o.x - s.ax * k, y = o.y - s.ay * k; return [x, y, x + s.width * k, y + s.height * k]; }
      if (it.k === 5) return [o.x - 30, o.y - 52, o.x + 30, o.y + 6];
      if (it.k === 11) return [o.x - 50, o.y - 110, o.x + 50, o.y + 12];
      if (it.k === 9) return [o.x - (o.r || 16) - 8, o.y - 140, o.x + (o.r || 16) + 8, o.y + 10];
      const X = o.altar ? o.altar.x : o.x; return [X - 160, o.y - 260, X + 160, o.y + 12]; // (k 10: lo de la búsqueda de las bolas; una parte del altar, todo su ancho)
    }
    // Un objeto de la lista por profundidad, otra vez (sin que avance nada de lo suyo)
    dibujaObjeto(ctx, it, cx, cy) {
      const o = it.o;
      if (it.k === 0) this.world.drawProp(ctx, o, cx, cy);
      else if (it.k === 5) this.drawChest(ctx, o, cx, cy);
      else if (it.k === 9) this.drawFx(ctx, o, cx, cy);
      else if (it.k === 11) this.drawPortal(ctx, o, cx, cy);
      else if (it.k === 10) { const ab = o.abierto; this.bqDrawObj(ctx, o, cx, cy); if (ab !== undefined) o.abierto = ab; } // (el cofre que se abre avanza al dibujarse)
    }
    // El desgarro del portal de una grieta (su sombra va con el suelo; la imagen de pixel art, mientras carga la suya)
    drawPortal(ctx, p, cx, cy) {
      if (!FX.drawRift(ctx, p.x - cx, p.y + 6 - cy, p.at, p.closing, this.rs, 'cuerpo')) { const s = FX.rift(p.def.color, Math.floor(p.at * 10)); ctx.drawImage(s, Math.round(p.x - s.width / 2 - cx), Math.round(p.y - s.height + 6 - cy)); }
    }
    render() {
      const ctx = this.ctx, vw = this.vw, vh = this.vh, rs = this.rs;
      // (Del 05-12-2026 por la tarde a esa noche, la cámara no salía de la imagen del Santuario Celestial, world.view: fuera
      // no había nada. Desde que está dibujado por código, su cielo no se acaba y la cámara va libre)
      // temblor: el mundo entero se desplaza unos píxeles de pantalla (como mucho 1 px del juego)
      const lowFx = !!this.save.settings.lowFx; // (Menos sacudidas y destellos: sin temblor ni fogonazos)
      // (con la partida en pausa, quieto: el temblor no se apaga mientras no avanza la partida, y la pantalla se quedaba
      // temblando todo el rato si se pausaba justo tras un golpe fuerte. 18-12-2026, Sergio: «a veces cuando le das pausa
      // al juego en medio de una partida la pantalla se queda temblando». Al volver, sigue y se apaga como siempre)
      const sh = lowFx || (this.paused && !this.over) ? 0 : this.cam.shake * SHAKE, jit = () => (sh ? clamp(Math.round(rand(-sh, sh) * rs), -rs, rs) : 0), jx = jit(), jy = jit();
      // cámara: la parte entera (cx, cy, px del juego) la usa todo el dibujo y el resto se aplica moviendo el lienzo en
      // píxeles reales (ox, oy). Así el mundo se desplaza tan suave como el personaje, sin saltos de un píxel del juego
      // ni el temblor del personaje respecto al suelo (se veía doble, como desenfocado, al moverse)
      const cx = Math.floor(this.cam.x), cy = Math.floor(this.cam.y), ox = Math.round((this.cam.x - cx) * rs), oy = Math.round((this.cam.y - cy) * rs);
      this.cx = cx; this.cy = cy;
      ctx.globalAlpha = 1;
      // suelo con 1 px del juego de margen: al temblar no asoma el borde del lienzo. Si hay que pintar sectores nuevos, se
      // pintan pocos por fotograma (budget, en ms) para que no haya tirones; el primer fotograma, todos
      ctx.setTransform(rs, 0, 0, rs, jx - rs - ox, jy - rs - oy);
      this.world.drawGround(ctx, cx - 1, cy - 1, vw + 2, vh + 2, { budget: this.drawn ? 4 : Infinity });
      this.drawn = true;
      // cambio de terreno en curso: el anterior encima, desvaneciéndose y difuminándose; los objetos del nuevo aparecen
      const F = this.fade, fk = F ? ease(clamp(F.t / F.dur, 0, 1)) : 1, na = F && F.world ? fk : 1;
      if (F && F.world) this.drawFadeWorld(F.world, fk, jx - ox, jy - oy, cx, cy);
      ctx.setTransform(rs, 0, 0, rs, jx - ox, jy - oy); // se dibuja en px del juego
      // (lo que se mueve en el suelo: los charcos de la Aldea de Konoha, ver anim en js/terrain.js)
      if (this.world.b.terrain && this.world.b.terrain.anim) this.world.b.terrain.anim(this.world, ctx, cx, cy, vw, vh, this.realTime || 0, na);
      const props = this.world.propsIn(cx, cy, cx + vw, cy + vh, []);
      // decorado plano y sombras de edificios/objetos
      ctx.globalAlpha = na;
      for (const p of props) if (p.def.flat) this.world.drawProp(ctx, p, cx, cy);
      this.world.drawShadows(ctx, props, cx, cy, na);
      if (this.gjFx) this.gjSuelo(ctx, cx, cy); // (lo del suelo del combate de los jefes de las grietas: js/jefes-grieta.js)
      this.drawHealGlow(ctx, cx, cy, vw, vh, na);
      // avisos en el suelo de los ataques del jefe
      for (const t of this.tele) this.drawTele(ctx, t, cx, cy);
      if (this.sh && this.sh.length) this.shDrawSuelo(ctx, cx, cy); // (las ondas y los torbellinos de Shenron: js/shenron.js)
      if (this.jz) this.jzDrawSuelo(ctx, cx, cy); // (su sello dorado y las Escamas Doradas del Juicio Final: js/juicio.js)
      // portal: aquí solo su sombra en el suelo; el desgarro va por profundidad con los personajes (drawPortal: tapa al que
      // está detrás de él)
      if (this.portal) { const p = this.portal; FX.drawRift(ctx, p.x - cx, p.y + 6 - cy, p.at, p.closing, rs, 'sombra'); }
      if (this.bq) this.bqDrawSuelo(ctx, cx, cy); // (lo del suelo de la búsqueda de las bolas de dragón: js/bolas.js)
      // botín (solo el que se ve: drawPicks)
      this.drawPicks(ctx, cx, cy);
      // sombras del jugador y de los cofres
      ctx.globalAlpha = 0.28;
      const P = this.P;
      if (P.set && !(this.over && P.hp <= 0)) ctx.drawImage(SHADOW, Math.round(P.x - 12 - cx), Math.round(P.y - 4 - cy), 24, 8);
      if (this.clones && P.set && !this.over) { ctx.globalAlpha = 0.28 * KAGE.alpha; for (const c of this.clones) ctx.drawImage(SHADOW, Math.round(c.x - 12 - cx), Math.round(c.y - 4 - cy), 24, 8); ctx.globalAlpha = 0.28; }
      for (const c of this.chests) ctx.drawImage(SHADOW, Math.round(c.x - 14 - cx), Math.round(c.y - 4 - cy), 28, 8);
      for (const c of this.vaults) ctx.drawImage(SHADOW, Math.round(c.x - 22 - cx), Math.round(c.y - 6 - cy), 44, 12);
      for (const c of this.openChests) { const C = c.vault ? VAULT : CHEST, W = c.vault ? 44 : 28, H = c.vault ? 12 : 8; ctx.globalAlpha = 0.28 * Math.max(0, 1 - Math.max(0, c.openT - C.squash - C.hop) / C.fade); ctx.drawImage(SHADOW, Math.round(c.x - W / 2 - cx), Math.round(c.y - H / 2 - cy), W, H); }
      ctx.globalAlpha = 1;
      // orden por profundidad. (La lista y sus elementos se reutilizan de un fotograma a otro, sin crear cientos de objetos
      // en cada uno: con muchos enemigos, el recolector de memoria daba tirones; 28-11-2026)
      const pool = this._dlPool || (this._dlPool = []), list = this._dl || (this._dl = []); list.length = 0;
      const add = (y, k, o) => { const it = pool[list.length] || (pool[list.length] = { y: 0, k: 0, o: null }); it.y = y; it.k = k; it.o = o; list.push(it); };
      const inView = (c) => c.x > cx - 40 && c.x < cx + vw + 40 && c.y > cy - 10 && c.y < cy + vh + 50;
      for (const p of props) if (!p.def.flat) add(p.y, 0, p);
      for (const c of this.chests) if (inView(c)) add(c.y, 5, c);
      for (const c of this.vaults) if (inView(c)) add(c.y, 5, c);
      for (const c of this.openChests) if (inView(c)) add(c.y, 5, c);
      for (const e of this.enemies) if (e.x > cx - 30 && e.x < cx + vw + 30 && e.y > cy - 10 && e.y < cy + vh + 50) add(e.y, 1, e);
      if (this.boss) add(this.boss.y, 1, this.boss);
      if (this.dyingBoss) add(this.dyingBoss.y, 1, this.dyingBoss);
      for (const b of this.jefesX.concat(this.muertosX)) if (b.x > cx - 40 - b.r * 2 && b.x < cx + vw + 40 + b.r * 2 && b.y > cy - 10 && b.y < cy + vh + b.top + 20) add(b.y, 1, b);
      if (this.finalBoss && !this.inRift) add(this.finalBoss.y, 6, this.finalBoss);
      if (this.portal && inView(this.portal)) add(this.portal.y + 6, 11, this.portal); // (la grieta, por su base)
      if (this.bq) this.bqDepth(add, inView); // (los cofres, el artilugio y las columnas y los braseros del altar de la búsqueda)
      add(P.y, 2, P);
      if (this.nero) add(this.nero.y, 7, this.nero); // Nero (Ayuda de Nero), por la altura de su sombra
      if (this.clones && !this.over) for (const c of this.clones) add(c.y, 8, c); // clones del Kage Bunshin
      // efectos que andan por el mapa: las Invocaciones y las Trampas sobre enemigo (js/attacks.js); zy: un poco delante
      // (+) o detrás (−) de lo que está a su misma altura (las trampas, delante o detrás del enemigo al que se pegan)
      for (const f of this.fx) if (f.ysort && inView(f)) add(f.y + (f.zy || 0), 9, f);
      list.sort(byY);
      // efectos apoyados en el suelo (círculos y marcas de las técnicas): debajo de los personajes
      // (los que van por su altura, ysort, se dibujan entre los personajes; si uno queda delante del personaje y pegado
      // a él, ysCover: el personaje se vuelve a dibujar encima, como con sus técnicas, ver abajo)
      const under = (f) => f.under && !f.ysort;
      let ysCover = false;
      for (const f of this.fx) if (under(f)) this.drawFx(ctx, f, cx, cy);
      this.drawFoeShadows(ctx, list, cx, cy); // (las manchas del suelo de los enemigos, todas juntas)
      for (const it of list) {
        if (it.k === 0) { ctx.globalAlpha = na; this.world.drawProp(ctx, it.o, cx, cy); ctx.globalAlpha = 1; }
        else if (it.k === 1) this.drawEnemy(ctx, it.o, cx, cy);
        else if (it.k === 2) { this.drawTecAura(ctx, cx, cy, false); this.drawMaeAura(ctx, cx, cy, false); this.drawAura(ctx, cx, cy, false); this.drawSand(ctx, cx, cy, false); this.drawPlayer(ctx, cx, cy); this.drawAura(ctx, cx, cy, true); this.drawSand(ctx, cx, cy, true); this.drawTecAura(ctx, cx, cy, true); this.drawEyes(ctx, cx, cy); this.drawSeed(ctx, cx, cy); this.drawPlayerZone(ctx, cx, cy); this.drawMaeAura(ctx, cx, cy, true); }
        else if (it.k === 5) this.drawChest(ctx, it.o, cx, cy);
        else if (it.k === 6) this.drawFinal(ctx, it.o, cx, cy);
        else if (it.k === 7) this.drawNero(ctx, it.o, cx, cy);
        else if (it.k === 8) this.drawPlayer(ctx, cx, cy, it.o);
        else if (it.k === 9) { this.drawFx(ctx, it.o, cx, cy); if (!esObjeto(it) && it.o.y >= P.y && Math.abs(it.o.x - P.x) < 40 && it.o.y < P.y + 45) ysCover = true; }
        else if (it.k === 10) this.bqDrawObj(ctx, it.o, cx, cy);
        else if (it.k === 11) this.drawPortal(ctx, it.o, cx, cy);
      }
      if (this.save.settings.hpBars !== false) this.drawFoeBars(ctx, list, cx, cy); // (encima de los personajes y del decorado: no las tapa nada; Ajustes → Gráficos: Mostrar barras de vida)
      this.drawVaultBars(ctx, cx, cy); // (y la de apertura de los cofres malditos)
      this.drawScouter(ctx, list, cx, cy); // (y las marcas del Scouter Saiyan en élites y jefes)
      this.drawStuns(ctx, list, cx, cy); this.drawPotclean(ctx, cx, cy); this.drawSylph(ctx, cx, cy); this.drawZeus(ctx, cx, cy); // (los aturdidos, Potclean, Sylph y Zeus)
      // proyectiles del jugador (cada uno lo dibuja su perfil de ataque, js/attacks.js) y los efectos de sus técnicas; y
      // encima, otra vez el personaje si alguno de ellos le pilla cerca: sus propias técnicas no le tapan nunca
      // (28-11-2026, a petición; además salen fuera de su cuerpo, ver launchDist en js/attacks.js). Después, los
      // proyectiles de los enemigos y el resto de efectos (humo, anillos, técnicas de los enemigos)
      const mine = (f) => { const A = f.type === 'atk' && SS.ATTACKS && SS.ATTACKS[f.prof]; return !!(A && A.who === 'jugador'); };
      let cover = ysCover;
      // (y si le tapa uno de los jefes de más, jefesX, que ya se dibuja medio transparente: ver drawBoss)
      if (!cover) for (const b of this.jefesX) if (b.vela < 0.9) { cover = true; break; }
      const near = (x, y) => Math.abs(x - P.x) < 80 && y > P.y - 110 && y < P.y + 120;
      for (const p of this.proj) { const A = p.prof && SS.ATTACKS && SS.ATTACKS[p.prof]; if (A) { A.draw(this, ctx, p, cx, cy); if (!cover && near(p.x, p.y)) cover = true; } }
      for (const f of this.fx) if (!f.under && !f.ysort && mine(f)) { this.drawFx(ctx, f, cx, cy); if (!cover && (f.part === 'beam' || near(f.x, f.y))) cover = true; }
      // (pero los objetos que tiene delante le siguen tapando: lo que se vuelve a dibujar de él, sin lo que queda detrás de
      // ellos; ver encima)
      if (cover && !this.over) this.encima(ctx, list, cx, cy, jx - ox, jy - oy, (c) => { this.drawPlayer(c, cx, cy, null, true); this.drawAura(c, cx, cy, true); this.drawSand(c, cx, cy, true); this.drawTecAura(c, cx, cy, true); this.drawEyes(c, cx, cy); });
      if (this.eproj.length) this.drawEProjPaths(ctx, cx, cy); // (debajo de los proyectiles: su trayectoria, ver abajo)
      if (this.eproj.length) this.drawEProjAura(ctx, cx, cy); // (su aura roja, debajo de cada uno: FOE_AURA)
      for (const q of this.eproj) this.drawEProj(ctx, q, cx, cy);
      for (const f of this.fx) if (!f.under && !f.ysort && !mine(f)) this.drawFx(ctx, f, cx, cy);
      if (this.bq) this.bqDrawAire(ctx, cx, cy); // (meteoritos, rayos de luz, la bola que sube al recogerla)
      if (this.sh && this.sh.length) this.shDrawAire(ctx, cx, cy); // (los rayos, las esferas y los relámpagos de Shenron)
      if (this.jz) this.jzDrawAire(ctx, cx, cy); // (la Presión del Dragón sobre el personaje: js/juicio.js)
      if (this.reunion) this.bqDrawReunion(ctx, cx, cy); // (las siete bolas, juntándose)
      this.world.drawClouds(ctx, cx, cy, vw, vh, this.realTime);
      this.drawPlayerLight(ctx, cx, cy, vw, vh);
      if (this.world.arenaTipo) this.drawArenaFx(ctx, cx, cy, vw, vh); // (los adornos de las arenas de las grietas por tipo)
      if (this.gjFx) this.gjAire(ctx, cx, cy); // (y lo de encima, también de la penumbra: js/jefes-grieta.js)
      // capas de pantalla completa (la viñeta): no tiemblan
      ctx.setTransform(rs, 0, 0, rs, 0, 0);
      if (this.Q.fx) { const vg = this.vignette(); if (vg.width && vg.height) ctx.drawImage(vg, 0, 0); } // (en calidad baja, sin viñeta)
      // números y flechas: siguen al mundo (tiemblan con él)
      ctx.setTransform(rs, 0, 0, rs, jx - ox, jy - oy);
      // (números de daño y textos, con la letra del reloj: FX.number, js/sprites/fx.js)
      for (const n of this.nums) FX.number(ctx, n.x - cx, n.y - cy, n.s, n.c, n.big ? 2 : 1);
      // grieta: flecha junto al jugador con la distancia y marcador en el borde con el tiempo restante
      if (this.portal && this.portal.closing === undefined) {
        this.drawRiftGuide(ctx, cx, cy);
        if (!this.inRift) this.drawArrow(ctx, this.portal.x, this.portal.y - 20, this.portal.def.color, cx, cy, Math.ceil(this.portal.t) + 's', false, true);
      }
      // las llaves del suelo que aún no vienen hacia ti, con una flecha de su color (como los tickets hasta el 01-12-2026)
      for (const p of this.picks) if (p.type === 'key' && !p.mag) this.drawArrow(ctx, p.x, p.y, (SS.KEY[p.k] || {}).color || '#ffd84a', cx, cy, null, true);
      // (y las habilidades especiales, con la del color de cada una: SPECIAL_DROP)
      for (const p of this.picks) if (p.type === 'special' && !p.mag) this.drawArrow(ctx, p.x, p.y, (SS.SPECIALS[p.id] || {}).color || '#ffd84a', cx, cy, null, true);
      if (this.finalBoss && !this.inRift && !this.cine && P.hp > 0) this.drawArrow(ctx, this.finalBoss.x, this.finalBoss.y - 60, '#ff3a4a', cx, cy, '!'); // por dónde viene
      if (this.bq && !this.reunion) this.bqDrawGuia(ctx, cx, cy); // (las flechas de la búsqueda de las bolas de dragón)
      // viñeta de vida baja / destello
      ctx.setTransform(rs, 0, 0, rs, 0, 0);
      if (P.hp > 0 && P.hp < P.hpMax * 0.3) { const a = 0.18 + Math.sin(this.realTime * 6) * 0.08; ctx.fillStyle = 'rgba(200,0,20,' + a + ')'; ctx.fillRect(0, 0, vw, 3); ctx.fillRect(0, vh - 3, vw, 3); ctx.fillRect(0, 0, 3, vh); ctx.fillRect(vw - 3, 0, 3, vh); }
      if (this.flashT > 0 && !lowFx) { ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.7, this.flashT * 2) + ')'; ctx.fillRect(0, 0, vw, vh); }
      // al entrar o salir de una grieta: la pantalla de antes, desvaneciéndose y difuminándose
      if (F && F.snap) this.drawFadeImage(F.snap, fk);
      // la cinemática del jefe final: sus franjas negras y el velo rojo del aullido (encima de todo)
      if (this.cine || this.bars > 0) { ctx.setTransform(rs, 0, 0, rs, 0, 0); this.drawCine(ctx); }
    }
    // Cambio de terreno: el terreno anterior (suelo y objetos, sin personajes) en un lienzo aparte, encima del nuevo. A
    // media resolución (se va a ver difuminado, y así cuesta la cuarta parte), sin pintar sectores nuevos de él
    drawFadeWorld(W, k, jx, jy, cx, cy) {
      const h = this.rs / 2, vw = this.vw, vh = this.vh, oc = this.fadeCv || (this.fadeCv = document.createElement('canvas'));
      const ow = Math.ceil(this.cv.width / 2), oh = Math.ceil(this.cv.height / 2);
      if (oc.width !== ow || oc.height !== oh) { oc.width = ow; oc.height = oh; }
      const o = oc.getContext('2d');
      o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, ow, oh); o.imageSmoothingEnabled = false;
      o.setTransform(h, 0, 0, h, (jx - this.rs) / 2, (jy - this.rs) / 2); W.drawGround(o, cx - 1, cy - 1, vw + 2, vh + 2, { budget: 0, prefetch: false });
      // sus objetos, con los dibujos que ya tenía a la resolución completa (reducidos a la mitad al pintarlos)
      o.setTransform(h, 0, 0, h, jx / 2, jy / 2); o.imageSmoothingEnabled = true; o.imageSmoothingQuality = 'low';
      const props = W.propsIn(cx, cy, cx + vw, cy + vh, []);
      for (const p of props) if (p.def.flat) W.drawProp(o, p, cx, cy);
      W.drawShadows(o, props, cx, cy);
      for (const p of props.filter((q) => !q.def.flat).sort((a, b) => a.y - b.y)) W.drawProp(o, p, cx, cy);
      this.drawFadeImage(oc, k);
    }
    // Una imagen que cubre la pantalla, más transparente y más difuminada cuanto más avanza el cambio (k de 0 a 1). El
    // desenfoque se hace a media resolución (cuesta la cuarta parte) y luego se amplía
    drawFadeImage(img, k) {
      const ctx = this.ctx, bw = Math.ceil(this.cv.width / 2), bh = Math.ceil(this.cv.height / 2);
      const bc = this.blurCv || (this.blurCv = document.createElement('canvas'));
      if (bc.width !== bw || bc.height !== bh) { bc.width = bw; bc.height = bh; }
      const b = bc.getContext('2d');
      b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, bw, bh);
      b.filter = k > 0.01 ? 'blur(' + (k * 2 * this.rs).toFixed(1) + 'px)' : 'none';
      b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'low'; b.drawImage(img, 0, 0, bw, bh);
      b.filter = 'none';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1 - k; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
      ctx.drawImage(bc, 0, 0, this.cv.width, this.cv.height);
      ctx.restore();
    }
    // Jugador: fotograma de su hoja (SS.Anim) a resolución completa; destello blanco al recibir un golpe,
    // parpadeo mientras es invulnerable y desvanecimiento al caer.
    // clone: un clon del Kage Bunshin (updateClones): el mismo fotograma en su sitio, translúcido y con su borde azul
    // (KAGE), sin destello, parpadeo ni estela
    // again: otra vez, encima de sus técnicas (ver render): sin la estela del dash, que ya se ha dibujado
    drawPlayer(ctx, cx, cy, clone, again) {
      const P = this.P; if (!P.set) return;
      const end = this.over, dead = end && P.hp <= 0, hasDead = !!P.set.anims.dead;
      const fade = dead && !hasDead ? Math.max(0, 1 - P.endT * 1.2) : 1;
      if (!clone && !end && P.inv > 0 && P.hp > 0 && P.dashT <= 0 && P.hurtT <= 0 && Math.floor(this.realTime * 20) % 2 === 0 && P.inv < 1.2) return;
      const { f, sc, face } = this.pFrame();
      if (clone) { SS.Anim.draw(ctx, P.set, f, clone.x - cx, clone.y - cy, face, { rs: this.rs, scale: sc, alpha: KAGE.alpha, outline: this.kageOutline(this.rs) }); return; }
      // estela del dash (Super Saiyan): fantasmas blancos del personaje donde ha pasado, que se apagan (ver dash)
      // (también las imágenes residuales del Ataque de teletransporte encadenado, js/attacks.js)
      if (!again) for (const g of P.ghosts) SS.Anim.draw(ctx, P.set, f, g.x - cx, g.y - cy, face, { rs: this.rs, scale: sc, flash: true, alpha: fade * 0.45 * (1 - g.t / DASH_GHOST.life) });
      if (!end && P.warp && P.warp.hide > 0) return; // (teletransporte encadenado: en cada salto, un instante sin verse)
      SS.Anim.draw(ctx, P.set, f, P.x - cx, P.y - cy, face, { rs: this.rs, scale: sc, flash: P.hitT > 0.1, alpha: fade });
    }
    // El fotograma del jugador que toca ahora (f), su escala (sc) y hacia dónde mira (face): el que dibuja drawPlayer
    // (y el que siguen las auras de Pixel Glass, pgFlame)
    pFrame() {
      const P = this.P, end = this.over, dead = end && P.hp <= 0;
      const name0 = dead ? 'dead' : P.anim, name = P.set.anims[name0] ? name0 : 'idle'; // (sin esa animación, en reposo)
      // animación en 8 direcciones (dirAnims): la de la dirección en la que mira, con su propio dibujo (sin reflejar)
      const A8 = !!(P.set.anims[name] && P.set.anims[name].dirs);
      return { f: SS.Anim.frame(P.set, name, end ? P.endT : P.at, A8 ? P.look : undefined), sc: this.pxScale(P.set), face: A8 ? 1 : P.face };
    }
    // Aura de la habilidad especial que lleva (SS.SPECIALS[id].aura). 'kyubi' (Manto del Kyubi): un manto de chakra rojo
    // translúcido que envuelve al personaje y se mueve como una llama (su borde ondula y arriba se estira en lenguas que
    // bailan), con burbujas que suben borboteando por dentro y revientan al llegar arriba (KYUBI_AURA). Se dibuja en dos
    // capas: detrás del personaje (front false: un halo rojo que suma luz, el manto relleno y su borde claro) y delante
    // (front true: un velo rojo muy suave, para que se le vea dentro del manto, y las burbujas). 'ssj' (Super Saiyan):
    // drawSsjAura. H: la altura del personaje (la de su fotograma en reposo), a la que se ajusta el aura
    // Aura de maestro (Maestría, 10-12-2026: la recompensa de los 100.000 puntos de un personaje; ver this.maeAura). Detrás
    // de él (front false): un resplandor dorado que le envuelve de los pies a la cabeza y respira, un óvalo de luz a sus
    // pies y una onda que sale de él cada 1,6 s. Y chispas doradas que suben a su alrededor, unas por detrás y otras por
    // delante (las del lado de la cámara), con los píxeles del tamaño de los del suelo (0,5 px del juego), como el fuego
    // de la lava (drawPlayerZone); las más rápidas, en vertical, como llamitas
    drawMaeAura(ctx, cx, cy, front) {
      const P = this.P; if (!this.maeAura || !P.set || P.hp <= 0 || this.over) return;
      const t = this.realTime, x = P.x - cx, y = P.y - cy, H = this.auraH(P.set), h2 = SS.PX.hash2, u = 0.5, snap = (v) => Math.round(v / u) * u;
      const op = ctx.globalAlpha, br = 0.8 + 0.2 * Math.sin(t * 2.4);
      if (!front) {
        // (el resplandor del cuerpo: un óvalo alto, más claro en el centro)
        // (sumando luz, lighter: brilla sobre cualquier suelo)
        const yb = y - H * 0.42, rb = H * 0.72;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, yb); ctx.scale(0.72, 1);
        const gb = ctx.createRadialGradient(0, 0, 0, 0, 0, rb);
        gb.addColorStop(0, 'rgba(255,214,90,' + 0.42 * br + ')'); gb.addColorStop(0.55, 'rgba(255,170,30,' + 0.2 * br + ')'); gb.addColorStop(1, 'rgba(255,150,20,0)');
        ctx.fillStyle = gb; ctx.beginPath(); ctx.arc(0, 0, rb, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // (el óvalo de los pies y la onda, que crece y se apaga)
        const rx = 16;
        ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.36);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx * 1.5);
        g.addColorStop(0, 'rgba(255,240,170,' + 0.85 * br + ')'); g.addColorStop(0.5, 'rgba(255,200,60,' + 0.45 * br + ')'); g.addColorStop(1, 'rgba(255,170,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx * 1.5, 0, Math.PI * 2); ctx.fill();
        const ph = (t / 1.6) % 1;
        ctx.globalAlpha = op * (1 - ph) * 0.9; ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, rx * (0.55 + ph * 1.05), 0, Math.PI * 2); ctx.stroke();
        ctx.restore(); ctx.globalAlpha = op;
      }
      // chispas: 14, cada una a su ritmo, subiendo desde los pies hasta algo más arriba de su cabeza
      for (let i = 0; i < 14; i++) {
        const sp = 0.5 + h2(i, 3, 7) * 0.5, ph = (t * sp + i * 0.37) % 1, n = Math.floor(t * sp + i * 0.37);
        const a = h2(i, n, 11) * Math.PI * 2, inFront = Math.sin(a) > 0;
        if (inFront !== !!front) continue;
        const px = x + Math.cos(a) * (7 + h2(n, i, 13) * 8), py = y + Math.sin(a) * 3 - ph * (H + 12);
        ctx.globalAlpha = op * (ph < 0.12 ? ph / 0.12 : 1 - (ph - 0.12) / 0.88);
        ctx.fillStyle = ph < 0.3 ? '#fff2a0' : ph < 0.65 ? '#ffcf3a' : '#f59a10';
        if (sp > 0.85) ctx.fillRect(snap(px), snap(py), 1, 3); // (llamita)
        else { const s = ph < 0.5 ? 2 : 1.5; ctx.fillRect(snap(px), snap(py), s, s); }
      }
      ctx.globalAlpha = op;
    }
    // Auras de las técnicas pasivas que dan lo suyo (TEC_AURA; 11-12-2026, a petición: las activas en el Nexo y, fuera de
    // él, las que aún tienen cargas: tecOn): cada una, de su color y más fuerte con sus cargas. Detrás del personaje (front false) y delante (front
    // true): de lo que gira a su alrededor, lo del lado de la cámara (la mitad de abajo de cada elipse) va delante
    drawTecAura(ctx, cx, cy, front) {
      const P = this.P;
      if (!P.set || P.hp <= 0 || this.over || (P.warp && P.warp.hide > 0) || !SS.isTecPasiva) return;
      let any = !!(this.tpUps && this.tpUps.length);
      for (const a of P.owned) if (SS.isTecPasiva(a.id) && this.tecOn(a)) { any = true; break; }
      if (!any) return;
      const H = this.auraH(P.set), x = P.x - cx, y = P.y - cy, t = this.realTime, MX = (SS.TEC_CARGAS && SS.TEC_CARGAS.max4) || 8;
      // (hacia dónde va y cuánto: lo que se ha movido desde el último dibujo, suavizado; para las estelas del Impulso)
      if (!front) {
        const v = this.tpV || (this.tpV = { x: P.x, y: P.y, t, vx: 0, vy: 0 }), dt = t - v.t;
        if (dt > 0) {
          const kk = dt < 0.25 ? 1 - Math.exp(-dt * 12) : 1;
          v.vx += ((P.x - v.x) / dt - v.vx) * kk; v.vy += ((P.y - v.y) / dt - v.vy) * kk;
          v.x = P.x; v.y = P.y; v.t = t;
        }
      }
      ctx.save();
      for (const a of P.owned) {
        if (!SS.isTecPasiva(a.id) || !this.tecOn(a)) continue;
        // (sus cargas, de 1 a 8, en los 5 pasos del dibujo: L de 1 a 5; k, de 0,2 a 1. Fuera del Nexo, con la última
        // carga, parpadea: se está acabando)
        const L = Math.max(1, Math.min(5, Math.ceil(((a.stk || 1) * 5) / MX))), k = L / 5;
        if (!P.attacks.includes(a) && a.stk <= 1 && (t * 6) % 1 < 0.4) continue;
        if (a.id === 'impulso') this.tpImpulso(ctx, x, y, H, L, k, t, front);
        else if (a.id === 'robustez') this.tpRobustez(ctx, x, y, H, L, k, t, front);
        else if (a.id === 'concentracion') this.tpConcentracion(ctx, x, y, H, L, k, t, front);
        else if (a.id === 'frenesi') this.tpFrenesi(ctx, x, y, H, L, k, t, front);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
      if (front) this.drawTecUps(ctx, x, y, H, t);
      ctx.restore();
    }
    // Las flechitas de mejora (TEC_UP; tecUp): cada una, una «^» de su color con el borde oscuro y el centro claro, que
    // sube por delante del personaje, crece un poco al salir y se apaga al final
    drawTecUps(ctx, x, y, H, t) {
      const L = this.tpUps; if (!L || !L.length) return;
      const A = TEC_UP;
      for (let i = L.length - 1; i >= 0; i--) if (t - L[i].t0 > A.life) L.splice(i, 1);
      ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
      for (const u of L) {
        const q = (t - u.t0) / A.life; if (q < 0) continue;
        const e = 1 - (1 - q) * (1 - q), ax = x + u.dx, ay = y - H * (A.y0 + (A.y1 - A.y0) * e), w = A.s * (q < 0.15 ? 0.6 + q / 0.15 * 0.4 : 1);
        const path = () => { ctx.beginPath(); ctx.moveTo(ax - w, ay + w * 0.8); ctx.lineTo(ax, ay - w * 0.2); ctx.lineTo(ax + w, ay + w * 0.8); };
        ctx.globalAlpha = q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3;
        path(); ctx.lineWidth = 3.6; ctx.strokeStyle = 'rgba(10,10,14,0.75)'; ctx.stroke();
        path(); ctx.lineWidth = 2.2; ctx.strokeStyle = u.c; ctx.stroke();
        path(); ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // Impulso: ráfagas de viento que giran alrededor de sus piernas (cada una, un arco verde con el centro casi blanco,
    // que se apaga hacia la cola; se ve también sobre la hierba) y, al moverse, estelas detrás de él
    tpImpulso(ctx, x, y, H, L, k, t, front) {
      const A = TEC_AURA.impulso, h = PX.hash2, n = 1 + L, rx = H * A.r * (0.9 + 0.1 * k), ry = rx * A.flat, spin = A.spin + A.spinL * L, al = 0.45 + 0.5 * k, SEG = 9;
      ctx.lineCap = 'butt';
      // (los trozos j de todas las ráfagas, juntos en un solo trazo: tienen la misma opacidad y el mismo grosor; trazo a
      // trazo, con nivel 5 eran más de cien por fotograma)
      const arcs = [];
      for (let i = 0; i < n; i++) {
        const u = i / Math.max(1, n - 1);
        arcs.push({ hy: y - H * (A.y0 + (A.y1 - A.y0) * u), rr: 0.92 + 0.12 * Math.sin(t * 3 + i * 1.9), head: t * spin * (0.9 + 0.2 * h(i, 1, 91)) + i * 2.4 });
      }
      for (let j = 0; j < SEG; j++) {
        const f = 1 - j / SEG;
        ctx.beginPath();
        let any = false;
        for (const r of arcs) {
          const a0 = r.head - (A.span * (j + 1)) / SEG, a1 = r.head - (A.span * j) / SEG;
          if (Math.sin((a0 + a1) / 2) > 0 !== !!front) continue;
          ctx.moveTo(x + Math.cos(a0) * rx * r.rr, r.hy + Math.sin(a0) * ry * r.rr); ctx.lineTo(x + Math.cos(a1) * rx * r.rr, r.hy + Math.sin(a1) * ry * r.rr); any = true;
        }
        if (!any) continue;
        ctx.globalAlpha = al * f;
        ctx.lineWidth = (1.3 + 0.25 * L) * (0.35 + 0.65 * f); ctx.strokeStyle = '#139a35'; ctx.stroke();
        ctx.lineWidth = (0.5 + 0.1 * L) * (0.35 + 0.65 * f); ctx.strokeStyle = '#e6ffdf'; ctx.stroke();
      }
      // estelas (detrás): solo al moverse, más cuanto más deprisa (m: su velocidad entre la del personaje)
      if (front) return;
      const v = this.tpV, sp = Math.hypot(v.vx, v.vy), m = Math.min(1.3, sp / Math.max(1, this.S.spd));
      if (m < 0.25) return;
      const ux = v.vx / sp, uy = v.vy / sp, len = A.trail[0] + A.trail[1] * L;
      for (let i = 0; i < 1 + L; i++) {
        const T = 0.32 + 0.12 * h(i, 3, 92), o = h(i, 4, 92), ph = (t / T + o) % 1, cyc = Math.floor(t / T + o);
        const by = y - H * (0.12 + 0.74 * h(i, cyc, 93)), bx = x + (h(i, cyc, 94) - 0.5) * H * 0.4 * Math.abs(uy);
        const d0 = 3 + ph * 12, x0 = bx - ux * d0, y0 = by - uy * d0 * 0.7, l = len * (1 - ph * 0.4);
        ctx.globalAlpha = Math.min(1, m) * (0.3 + 0.6 * k) * (1 - ph);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - ux * l, y0 - uy * l * 0.7);
        ctx.lineWidth = 1.5; ctx.strokeStyle = '#139a35'; ctx.stroke();
        ctx.lineWidth = 0.6; ctx.strokeStyle = '#e6ffdf'; ctx.stroke();
      }
    }
    // Robustez: un escudo azul a su alrededor. Detrás, un brillo azul que suma luz; delante, la burbuja (transparente en
    // el centro y azul hacia el borde), su borde (desde el nivel 4, doble), un reflejo que la recorre de arriba abajo y
    // hexágonos que se encienden y se apagan cerca del borde (en la cara, no). Al recibir un golpe, todo destella
    tpRobustez(ctx, x, y, H, L, k, t, front) {
      const A = TEC_AURA.robustez, h = PX.hash2, sz = 0.9 + 0.1 * k, mx = x, my = y - H * A.cy, rx = H * A.rx * sz, ry = H * A.ry * sz;
      const hit = Math.max(0, 1 - (this.time - (this.P.lastHurt === undefined ? -1e9 : this.P.lastHurt)) / A.flash);
      if (!front) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, (0.05 + 0.11 * k) * (0.85 + 0.15 * Math.sin(t * 3)) + hit * 0.4);
        ctx.drawImage(halo('tp-robustez', '170,215,255', '58,141,255', '20,70,220'), mx - rx * 1.25, my - ry * 1.2, rx * 2.5, ry * 2.4);
        return;
      }
      ctx.globalAlpha = Math.min(1, 0.15 + 0.75 * k + hit * 0.5);
      ctx.drawImage(rimImg('tp-robustez', '40,120,255', '170,220,255'), mx - rx, my - ry, rx * 2, ry * 2);
      ctx.globalAlpha = 1;
      const ring = (r, a, w) => { ctx.beginPath(); ctx.ellipse(mx, my, rx * r, ry * r, 0, 0, TAU); ctx.lineWidth = w; ctx.strokeStyle = 'rgba(150,205,255,' + Math.min(1, a).toFixed(2) + ')'; ctx.stroke(); };
      if (L >= 4) ring(0.92, (0.15 + 0.25 * (L - 3) / 2) + hit * 0.3, 0.45);
      ring(1, 0.2 + 0.65 * k + hit * 0.5, 0.4 + 0.18 * L + hit * 0.7);
      ctx.save(); ctx.clip();
      // el reflejo: una franja clara que baja
      const ph = (t / A.sweep) % 1, by = my - ry * 1.25 + ph * ry * 2.5, g = ctx.createLinearGradient(0, by - 5, 0, by + 5);
      g.addColorStop(0, 'rgba(190,230,255,0)'); g.addColorStop(0.5, 'rgba(210,238,255,' + (0.06 + 0.2 * k + hit * 0.3).toFixed(2) + ')'); g.addColorStop(1, 'rgba(190,230,255,0)');
      ctx.fillStyle = g; ctx.fillRect(mx - rx, by - 5, rx * 2, 10);
      // los hexágonos: 2 por nivel, cada uno en una celda de la rejilla (radio s) cerca del borde, que cambia cada vez
      const s = A.hex, cols = Math.floor(rx / (1.5 * s)), rows = Math.floor(ry / (1.732 * s));
      ctx.lineWidth = 0.5; ctx.strokeStyle = '#d4ecff'; ctx.fillStyle = 'rgba(70,150,255,0.32)';
      for (let i = 0; i < 2 * L; i++) {
        const T = 1.2 + 0.5 * h(i, 5, 97), o = h(i, 6, 97), cyc = Math.floor(t / T + o), q = (t / T + o) % 1;
        const c = Math.round((h(i, cyc, 98) * 2 - 1) * cols), r = Math.round((h(i, cyc, 99) * 2 - 1) * rows);
        const hx = mx + c * 1.5 * s, hy = my + r * 1.732 * s + (c & 1 ? 0.866 * s : 0), d = ((hx - mx) / rx) ** 2 + ((hy - my) / ry) ** 2;
        if (d < 0.3 || d > 0.92) continue;
        ctx.globalAlpha = Math.sin(q * Math.PI) * Math.min(1, 0.45 + 0.5 * k + hit);
        ctx.beginPath();
        for (let j = 0; j < 6; j++) { const a = (j * TAU) / 6; ctx[j ? 'lineTo' : 'moveTo'](hx + Math.cos(a) * s * 0.9, hy + Math.sin(a) * s * 0.9); }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    // Concentración: a sus pies, un círculo mágico morado que gira despacio (dos anillos, una estrella de seis puntas y
    // marcas entre los anillos, que giran al revés; más con el nivel), sobre una mancha de luz morada; y tantos orbes
    // morados como nivel girando a la altura del pecho, cada uno con su brillo y una pequeña estela. (El morado, pintado
    // encima y no sumando luz: sumando, sobre la hierba se volvía blanco)
    tpConcentracion(ctx, x, y, H, L, k, t, front) {
      const A = TEC_AURA.concentracion, u = 0.5, snap = (v) => Math.round(v / u) * u;
      const tint = () => halo('tp-concentracion', '200,140,255', '150,60,245', '110,30,220');
      if (!front) {
        const R = H * (A.r + A.rL * L), pu = 0.82 + 0.18 * Math.sin(t * 2.2);
        ctx.save(); ctx.translate(x, y); ctx.scale(1, A.flat);
        ctx.globalAlpha = (0.22 + 0.3 * k) * pu;
        ctx.drawImage(tint(), -R * 1.15, -R * 1.15, R * 2.3, R * 2.3);
        const al = Math.min(1, (0.4 + 0.55 * k) * pu);
        const lines = (w, c) => {
          ctx.strokeStyle = c; ctx.lineWidth = w * 1.4;
          ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
          ctx.lineWidth = w; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, TAU); ctx.stroke();
          ctx.save(); ctx.rotate(t * 0.7); ctx.beginPath();
          for (const off of [0, Math.PI / 3]) for (let i = 0; i <= 3; i++) { const a = off + (i * TAU) / 3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8); }
          ctx.stroke(); ctx.restore();
        };
        ctx.globalAlpha = al * 0.6; lines(1.6, '#3d0b78');
        ctx.globalAlpha = al; lines(0.75, '#c27dff');
        ctx.rotate(-t * 0.45); ctx.fillStyle = '#e7c8ff';
        const nr = 6 + 2 * L;
        for (let i = 0; i < nr; i++) { ctx.save(); ctx.rotate((i * TAU) / nr); ctx.fillRect(R * 0.84, -1, R * 0.12, i % 2 ? 1 : 2); ctx.restore(); }
        ctx.restore();
      }
      const n = L, rx = H * A.rx, ry = H * A.ry, oy = y - H * A.cy;
      for (let i = 0; i < n; i++) {
        const a = t * A.spin + (i * TAU) / n;
        if (Math.sin(a) > 0 !== !!front) continue;
        const dep = 0.82 + 0.18 * Math.sin(a), bob = Math.sin(t * 3 + i * 1.3) * 1.2, at = (b) => [x + Math.cos(b) * rx, oy + Math.sin(b) * ry + bob];
        // la estela: tres puntos detrás, cada vez más pequeños y apagados
        ctx.fillStyle = '#9a3dff';
        for (let j = 3; j >= 1; j--) { const [px, py] = at(a - j * 0.17); ctx.globalAlpha = (0.55 + 0.35 * k) * (1 - j / 4); const s = (1.8 - j * 0.3) * dep; ctx.fillRect(snap(px - s / 2), snap(py - s / 2), s, s); }
        const [ox, oyy] = at(a), R = (3.8 + 0.3 * L) * dep;
        ctx.globalAlpha = 0.6 + 0.3 * k; ctx.drawImage(tint(), ox - R, oyy - R, R * 2, R * 2);
        ctx.globalAlpha = 1;
        const c = (2 + 0.12 * L) * dep;
        ctx.fillStyle = '#7a22e0'; ctx.fillRect(snap(ox - c / 2 - 0.5), snap(oyy - c / 2 - 0.5), c + 1, c + 1);
        ctx.fillStyle = '#f8eeff'; ctx.fillRect(snap(ox - c / 2), snap(oyy - c / 2), c, c);
      }
    }
    // Frenesí: detrás, un brillo rojo que late como un corazón (dos latidos seguidos; más deprisa con el nivel) y, en cada
    // latido, una onda roja que sale de sus pies; alrededor, rayas de energía roja que suben de los pies a la cabeza (las
    // del lado de la cámara, delante). (El rojo, pintado encima y no sumando luz: sumando, sobre la hierba salía amarillo)
    tpFrenesi(ctx, x, y, H, L, k, t, front) {
      const A = TEC_AURA.frenesi, h = PX.hash2, u = 0.5, snap = (v) => Math.round(v / u) * u, my = y - H * 0.45;
      if (!front) {
        const T = A.beat - A.beatL * L, ph = (t % T) / T, bump = (c) => Math.exp(-((ph - c) ** 2) / 0.0025);
        const p = Math.max(bump(0.03), 0.7 * bump(0.19)), R = H * (0.56 + 0.04 * L) * (1 + 0.08 * p);
        ctx.globalAlpha = Math.min(1, (0.07 + 0.15 * k) * (0.6 + 0.8 * p));
        ctx.drawImage(halo('tp-frenesi', '255,70,60', '225,24,36', '170,0,20'), x - R * 0.66, my - R * 0.92, R * 1.32, R * 1.84);
        const w = Math.min(1, ph / 0.45);
        if (w < 1) {
          ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.36);
          const r = 6 + w * (12 + 2 * L), a = (1 - w) * (0.35 + 0.55 * k);
          ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#7a0010'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.globalAlpha = a; ctx.strokeStyle = '#ff4a50'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }
      const n = 3 + 2 * L, len = 6 + 1.6 * L;
      for (let i = 0; i < n; i++) {
        const T = A.rise[0] + h(i, 1, 71) * (A.rise[1] - A.rise[0]), o = h(i, 2, 71), cyc = Math.floor(t / T + o), ph = (t / T + o) % 1;
        const a = h(i, cyc, 72) * TAU;
        if (Math.sin(a) > 0 !== !!front) continue;
        const rr = H * 0.27 * (0.75 + 0.5 * h(i, cyc, 73)), sx = x + Math.cos(a) * rr, sy = y + Math.sin(a) * 3 - ph * H * (0.85 + 0.35 * h(i, cyc, 74));
        // (cada raya, en tres trozos que se afinan y se apagan hacia abajo, con la punta de arriba clara; afinándose y no
        // solo apagándose: muy transparente, el rojo sobre la hierba se volvía marrón)
        const al = Math.min(1, 0.5 + 0.5 * k) * Math.sin(ph * Math.PI), y0 = snap(sy - len), q = len / 3;
        for (let j = 0; j < 3; j++) {
          const w = 2 - j * 0.5;
          ctx.globalAlpha = al * (1 - j * 0.18);
          ctx.fillStyle = '#ff2a36'; ctx.fillRect(snap(sx - w / 2), y0 + j * q, w, q);
          ctx.fillStyle = j ? '#ff8a7a' : '#ffe0d4'; ctx.fillRect(snap(sx - w / 4), y0 + j * q, w / 2, q);
        }
      }
    }
    // la altura del personaje (px del juego), la de su fotograma en reposo: a ella se ajustan las auras y la cúpula de arena
    auraH(set) {
      if (set._auraH === undefined) { const f = SS.Anim.frame(set, 'idle', 0); set._auraH = f && f.ay ? (f.ay * this.pxScale(set)) / set.k : 46; }
      return set._auraH;
    }
    // Cúpula de arena de la Arena Protectora de Gaara mientras bloquea (P.sand; SAND): el fotograma que toca según lo que
    // dura cada uno, con su suelo bajo los pies del personaje. Detrás (front false), entera; delante, más transparente
    drawSand(ctx, cx, cy, front) {
      const P = this.P, sd = P.sand, im = SAND.img;
      if (!sd || !P.set || (this.over && P.hp <= 0) || !(im.complete && im.naturalWidth)) return;
      let f = 0, t = sd.t; while (f < SAND.n - 1 && t >= SAND.dur[f]) { t -= SAND.dur[f]; f++; }
      const k = (SAND.base - SAND.top) / (this.auraH(P.set) * SAND.h), S = SAND.cell / k, cv = FX.pixCell(SAND, f, this.rs / k);
      ctx.save(); ctx.globalAlpha *= front ? SAND.front : 1; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(cv, P.x - cx - SAND.cx / k, P.y - cy + SAND.drop - SAND.base / k, S, S);
      ctx.restore();
    }
    // La Semilla del Ermitaño al comérsela (P.seedFx; SEED_FX): sube sobre su cabeza, creciendo al aparecer y
    // desvaneciéndose al final
    drawSeed(ctx, cx, cy) {
      const P = this.P, f = P.seedFx, im = SEED_FX.img;
      if (!f || !P.set || !(im.complete && im.naturalWidth)) return;
      const u = f.t / SEED_FX.life, s = SEED_FX.size * (u < 0.15 ? 0.6 + (0.4 * u) / 0.15 : 1), a = u > 0.7 ? (1 - u) / 0.3 : 1;
      // (con ojos encima de la cabeza, el Modo Sabio o el Mangekyō, sale por encima de ellos, sin taparlos: 17-12-2026)
      const E = this.eyesStack(), off = E.rows.length ? Math.max(6, E.top + EYES_POS.sep + SEED_FX.size / 2) : 6;
      const y = P.y - cy - this.auraH(P.set) - off - SEED_FX.rise * Math.sin((Math.min(1, u * 1.4) * Math.PI) / 2);
      ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(im, P.x - cx - s / 2, y - s / 2, s, s);
      ctx.restore();
    }
    // Las marcas del Scouter Saiyan (SCOUTER): una mira verde en el centro del cuerpo de cada élite y cada jefe de la
    // lista (los que se ven), girando y latiendo, con un borde oscuro para que se vea sobre cualquier color
    drawScouter(ctx, list, cx, cy) {
      const sp = this.spWith('scouter');
      if (!sp) return;
      const C = SCOUTER, t = this.realTime;
      ctx.save(); ctx.lineCap = 'round';
      for (const it of list) {
        const e = it.o; if ((it.k !== 1 && it.k !== 6) || e.dead || !(e.elite || e.boss) || (e.final && e.alpha !== undefined && e.alpha < 0.5)) continue;
        const r = C.r * (e.boss ? C.big : 1) * (1 + 0.08 * Math.sin(t * 5)), x = e.x - cx, y = e.y - cy - (e.boss ? e.body : 16), a0 = t * C.spin;
        for (const [lw, c] of [[1.3, C.dark], [0.55, C.c]]) {
          ctx.lineWidth = lw * (e.boss ? 1.4 : 1); ctx.strokeStyle = c;
          ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
          ctx.beginPath();
          for (let i = 0; i < 4; i++) { const a = a0 + (i * TAU) / 4, ca = Math.cos(a), sa = Math.sin(a); ctx.moveTo(x + ca * r * 0.55, y + sa * r * 0.55); ctx.lineTo(x + ca * r * 1.55, y + sa * r * 1.55); }
          ctx.stroke();
        }
        ctx.fillStyle = C.c; ctx.fillRect(x - 0.4, y - 0.4, 0.8, 0.8);
      }
      ctx.restore();
    }
    // Potclean (this.pot; POT): el fotograma que toca (quieto, contento, cargando según la deuda o explotando), flotando
    // donde lo ha dejado potTick, y debajo la barrita de la deuda (pot.fill; también junto al jugador, sin marcado)
    drawPotclean(ctx, cx, cy) {
      const pt = this.pot, P = this.P, sp = this.spWith('potclean'), K = sp && sp.potclean, im = POT.img;
      if (!pt || !K || (this.over && P.hp <= 0) || !(im.complete && im.naturalWidth)) return;
      const u = pt.fill;
      let f;
      if (pt.boom > 0) f = 4 + Math.min(2, Math.floor((1 - pt.boom / POT.boom) * 3));
      else if (pt.happy > 0) f = 1;
      else if (u >= POT.load) f = 3;
      else if (u >= 0.5) f = 2;
      else f = Math.floor(pt.t * POT.idle) % 2 ? 7 : 0;
      const k = (POT.base - POT.top) / POT.h, S = POT.cell / k, cv = FX.pixCell(POT, f, this.rs / k);
      const x = pt.x - cx, y = pt.y - cy + Math.sin(pt.t * 3) * POT.bob;
      ctx.save(); ctx.imageSmoothingEnabled = true;
      ctx.drawImage(cv, x - S / 2, y + POT.h / 2 - POT.base / k, S, S);
      if (pt.boom <= 0) {
        const B = POT.bar, bx = x - B.w / 2, by = y + POT.h / 2 + 1.5;
        ctx.fillStyle = 'rgba(10,12,20,0.75)'; ctx.fillRect(bx - 0.5, by - 0.5, B.w + 1, B.h + 1);
        ctx.fillStyle = u >= POT.load ? '#ffe066' : '#f2c230'; ctx.fillRect(bx, by, B.w * Math.min(1, u), B.h);
      }
      ctx.restore();
    }
    // Estrellas que giran sobre la cabeza de los aturdidos (e.stunT; los aturde la explosión de Potclean)
    drawStuns(ctx, list, cx, cy) {
      const T = this.time, t = this.realTime, St = POT.stars;
      ctx.save();
      for (const it of list) {
        const e = it.o; if ((it.k !== 1 && it.k !== 6) || e.dead || !(e.stunT > T)) continue;
        const R = St.r * (e.boss ? 1.6 : 1), x = e.x - cx, y = e.y - cy - this.potTop(e) - 3;
        for (let i = 0; i < St.n; i++) {
          const a = t * St.spin * TAU + (i * TAU) / St.n, sx = x + Math.cos(a) * R, sy = y + Math.sin(a) * R * 0.35, s = Math.sin(a) > 0 ? 1.6 : 1.2;
          ctx.fillStyle = 'rgba(40,30,0,0.6)'; ctx.fillRect(sx - s / 2 - 0.4, sy - s / 2 - 0.4, s + 0.8, s + 0.8);
          ctx.fillStyle = '#ffe24a'; ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
          ctx.fillRect(sx - s, sy - 0.25, s * 2, 0.5); ctx.fillRect(sx - 0.25, sy - s, 0.5, s * 2);
        }
      }
      ctx.restore();
    }
    // Los ojos de su habilidad especial encima de la cabeza (EYES), flotando
    // (con el Segundo y el Tercer objeto, 10-12-2026, puede llevar las dos que los tienen, el Modo Sabio y el Mangekyō:
    // unos encima de otros)
    drawEyes(ctx, cx, cy) {
      const P = this.P;
      if (!P.set || (this.over && P.hp <= 0) || (P.warp && P.warp.hide > 0)) return;
      const S = this.eyesStack();
      if (!S.rows.length) return;
      const base = P.y - cy - this.auraH(P.set) + Math.sin(this.realTime * 3) * EYES_POS.bob, x = P.x - cx;
      ctx.save(); ctx.imageSmoothingEnabled = true;
      for (const r of S.rows) {
        const E = r.E, w = E.w, h = r.h, y = base - r.y, step = E.n > 1 ? w + (E.gap || 0) : 0;
        for (let i = 0; i < E.n; i++) ctx.drawImage(E.img, x - w / 2 + (i - (E.n - 1) / 2) * step, y - h / 2, w, h);
      }
      ctx.restore();
    }
    // Las filas de ojos que lleva (EYES), de abajo arriba: de cada una, su dibujo (E), su alto (h) y su centro (y), en px
    // del juego sobre lo alto de su cabeza (auraH), sin el vaivén; la primera, con su borde de abajo a EYES_POS.gap, y
    // cada una, sep px por encima del borde de arriba de la anterior. top: el borde de arriba de la última (0 sin ojos)
    eyesStack() {
      const rows = [];
      let top = 0;
      for (const id of this.spIds()) {
        const E = EYES[SS.SPECIALS[id].eyes];
        if (!E || !(E.img.complete && E.img.naturalWidth)) continue;
        const h = (E.w * E.img.naturalHeight) / E.img.naturalWidth, y = (rows.length ? top + EYES_POS.sep : EYES_POS.gap) + h / 2;
        rows.push({ E, h, y }); top = y + h / 2;
      }
      return { rows, top };
    }
    // las auras de las que la tienen (con el Segundo y el Tercer objeto, 10-12-2026, puede llevar varias: todas, en el
    // orden de sus huecos)
    drawAura(ctx, cx, cy, front) {
      const P = this.P;
      if (!P.set || (this.over && P.hp <= 0)) return;
      for (const id of this.spIds()) if (SS.SPECIALS[id].aura) this.drawAuraOf(ctx, cx, cy, front, SS.SPECIALS[id]);
    }
    drawAuraOf(ctx, cx, cy, front, sp) {
      const P = this.P, set = P.set;
      if (sp.aura === 'ssj') return this.drawSsjAura(ctx, cx, cy, front, this.auraH(set));
      if (sp.aura === 'godspeed') return this.drawGodspeed(ctx, cx, cy, front, this.auraH(set));
      if (sp.aura === 'diabolica') return this.drawDiabolica(ctx, cx, cy, front, this.auraH(set));
      if (sp.aura === 'gear5') return this.drawGear5(ctx, cx, cy, front, this.auraH(set));
      if (sp.aura !== 'kyubi') return;
      if (SS.PG) return this.pgFlame(ctx, cx, cy, front, this.auraH(set), 'kyubi'); // (Pixel Glass)
      const A = KYUBI_AURA, t = this.realTime;
      const H = this.auraH(set), mx = P.x - cx, my = P.y - cy - H * A.cy, rx = H * A.rx, ry = H * A.ry;
      const path = () => auraPath(ctx, A, mx, my, rx, ry, t);
      ctx.save();
      if (!front) {
        const pu = 0.5 + 0.5 * Math.sin(t * 4), R = ry * 1.5;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A.glow * (0.75 + 0.25 * pu);
        ctx.drawImage(halo('kyubi', '255,50,40', '230,16,16', '150,0,0'), mx - R * (rx / ry) * 1.15, my - R, R * 2 * (rx / ry) * 1.15, R * 2);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        const g = ctx.createRadialGradient(mx, my + ry * 0.1, 0, mx, my, ry * 1.15);
        g.addColorStop(0, 'rgba(235,30,24,0.12)'); g.addColorStop(0.65, 'rgba(220,18,18,0.26)'); g.addColorStop(1, 'rgba(170,0,12,0.45)');
        path(); ctx.fillStyle = g; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(255,110,96,' + (0.55 + 0.2 * pu).toFixed(2) + ')'; ctx.stroke();
      } else {
        path(); ctx.fillStyle = 'rgba(230,20,20,0.1)'; ctx.fill();
        // burbujas: cada una sube desde abajo hasta arriba del manto (por dentro, meciéndose), crece un poco y revienta
        const h = PX.hash2;
        for (let i = 0; i < A.bubbles; i++) {
          const T = A.rise[0] + h(i, 1, 77) * (A.rise[1] - A.rise[0]), u = ((t + h(i, 2, 77) * T) % T) / T;
          const by = my + ry * 0.8 - u * ry * 1.55, dy = (by - my) / ry, w = Math.sqrt(Math.max(0, 1 - dy * dy));
          const bx = mx + (h(i, 3, 77) * 2 - 1) * rx * 0.7 * w + Math.sin(t * 3 + i * 1.7) * 1.2;
          const pop = u > 0.88 ? (u - 0.88) / 0.12 : 0, a = Math.min(1, u / 0.15) * (1 - pop), br = (0.7 + h(i, 4, 77) * 1.4) * (1 + u * 0.35 + pop * 0.8);
          if (a <= 0.02) continue;
          ctx.globalAlpha = a;
          ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU);
          ctx.fillStyle = 'rgba(255,70,60,0.35)'; ctx.fill();
          ctx.lineWidth = 0.45; ctx.strokeStyle = 'rgba(255,200,190,0.85)'; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(bx - br * 0.45, by - br * 0.5, Math.max(0.5, br * 0.3), Math.max(0.5, br * 0.3));
        }
      }
      ctx.restore();
    }
    // Aura del Godspeed de Killua (GODSPEED): detrás, un halo azul que suma luz y late; delante, unos rayos pequeños que
    // saltan alrededor de su cuerpo (cada uno, un arco quebrado sobre la elipse de su cuerpo, azul con el centro blanco)
    // y cambian de sitio fps veces por segundo, con alguna chispa suelta
    drawGodspeed(ctx, cx, cy, front, H) {
      const A = GODSPEED, P = this.P, t = this.realTime, fi = Math.floor(t * A.fps), h = PX.hash2;
      const mx = P.x - cx, my = P.y - cy - H * A.cy, rx = H * A.rx, ry = H * A.ry;
      ctx.save();
      if (!front) {
        const R = ry * 1.4; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A.glow * (0.75 + 0.25 * Math.sin(t * 9));
        ctx.drawImage(halo('godspeed', '200,235,255', '80,160,255', '30,80,255'), mx - R * 0.8, my - R, R * 1.6, R * 2);
        ctx.restore(); return;
      }
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (let i = 0; i < A.n; i++) {
        const a0 = h(fi, i, 61) * TAU, span = 0.6 + h(fi, i + 9, 61) * 0.7, pts = [];
        for (let j = 0; j <= 5; j++) {
          const a = a0 + (span * j) / 5, jit = 1 + (h(fi * 7 + j, i, 62) - 0.5) * 0.35;
          pts.push([mx + Math.sin(a) * rx * jit, my - Math.cos(a) * ry * jit]);
        }
        for (const [lw, c] of [[2.2, 'rgba(70,150,255,0.5)'], [0.7, 'rgba(235,248,255,0.95)']]) {
          ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(220,240,255,0.9)';
      for (let i = 0; i < 3; i++) { if (h(fi, i + 20, 63) < 0.5) continue; const a = h(fi, i + 30, 63) * TAU; ctx.fillRect(mx + Math.sin(a) * rx * 1.25 - 0.4, my - Math.cos(a) * ry * 1.15 - 0.4, 0.8, 0.8); }
      ctx.restore();
    }
    // Aura del Gear 5 (GEAR5): detrás, un halo blanco que suma luz y late y la llama blanca, suave, con el borde blanco;
    // delante, la llama muy suave y nubecillas blancas que suben por su borde, crecen y se deshacen
    drawGear5(ctx, cx, cy, front, H) {
      if (SS.PG) return this.pgFlame(ctx, cx, cy, front, H, 'gear5'); // (Pixel Glass)
      const A = GEAR5, P = this.P, t = this.realTime, h = PX.hash2;
      const mx = P.x - cx, my = P.y - cy - H * A.cy, rx = H * A.rx, ry = H * A.ry;
      ctx.save();
      if (!front) {
        const pu = 0.5 + 0.5 * Math.sin(t * 4), R = ry * 1.5;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A.glow * (0.75 + 0.25 * pu);
        ctx.drawImage(halo('gear5', '255,255,255', '236,232,255', '170,160,230'), mx - R * (rx / ry) * 1.15, my - R, R * 2 * (rx / ry) * 1.15, R * 2);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        const g = ctx.createRadialGradient(mx, my + ry * 0.1, 0, mx, my, ry * 1.15);
        g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.7, 'rgba(250,248,255,0.3)'); g.addColorStop(1, 'rgba(240,236,255,0.55)');
        auraPath(ctx, A, mx, my, rx, ry, t); ctx.fillStyle = g; ctx.fill();
        ctx.lineJoin = 'round'; ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(215,205,255,0.4)'; ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 + 0.25 * pu).toFixed(2) + ')'; ctx.stroke();
      } else {
        auraPath(ctx, A, mx, my, rx, ry, t); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
        // nubecillas: suben por el borde del aura, crecen y se deshacen
        for (let i = 0; i < A.puffs; i++) {
          const T = A.rise[0] + h(i, 1, 87) * (A.rise[1] - A.rise[0]), u = ((t + h(i, 2, 87) * T) % T) / T;
          const side = h(i, 3, 87) < 0.5 ? -1 : 1, y = my + ry * 0.75 - u * ry * 1.9, dy = Math.max(-1, Math.min(1, (y - my) / ry));
          const x = mx + side * rx * (0.75 + 0.25 * h(i, 4, 87)) * Math.sqrt(Math.max(0.05, 1 - dy * dy)) + Math.sin(t * 3 + i) * 1;
          const r = (1.2 + h(i, 5, 87) * 1.6) * (0.7 + u * 0.8);
          ctx.globalAlpha = Math.min(1, u / 0.15) * (1 - u) * 0.9;
          ctx.fillStyle = 'rgb(255,255,255)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgb(214,206,246)'; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.55, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }
    // Aura de la Unión Diabólica (DIABOLICA): detrás, un halo rojo que suma luz y late y la llama oscura con el borde
    // rojo; delante, la llama muy suave, jirones negros que suben y se deshacen por arriba y chispas rojas
    drawDiabolica(ctx, cx, cy, front, H) {
      if (SS.PG) return this.pgFlame(ctx, cx, cy, front, H, 'diabolica'); // (Pixel Glass)
      const A = DIABOLICA, P = this.P, t = this.realTime, h = PX.hash2;
      const mx = P.x - cx, my = P.y - cy - H * A.cy, rx = H * A.rx, ry = H * A.ry;
      ctx.save();
      if (!front) {
        const pu = 0.5 + 0.5 * Math.sin(t * 5), R = ry * 1.45;
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A.glow * (0.7 + 0.3 * pu);
        ctx.drawImage(halo('diabolica', '255,70,60', '200,10,24', '110,0,12'), mx - R * (rx / ry) * 1.15, my - R, R * 2 * (rx / ry) * 1.15, R * 2);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        const g = ctx.createRadialGradient(mx, my + ry * 0.1, 0, mx, my, ry * 1.15);
        g.addColorStop(0, 'rgba(24,2,12,0.4)'); g.addColorStop(0.6, 'rgba(14,0,8,0.65)'); g.addColorStop(0.92, 'rgba(8,0,4,0.88)'); g.addColorStop(1, 'rgba(70,0,14,0.9)');
        auraPath(ctx, A, mx, my, rx, ry, t); ctx.fillStyle = g; ctx.fill();
        ctx.lineJoin = 'round'; ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(190,0,24,' + (0.35 + 0.2 * pu).toFixed(2) + ')'; ctx.stroke();
        ctx.lineWidth = 0.9; ctx.strokeStyle = 'rgba(255,48,52,' + (0.7 + 0.3 * pu).toFixed(2) + ')'; ctx.stroke();
      } else {
        auraPath(ctx, A, mx, my, rx, ry, t); ctx.fillStyle = 'rgba(14,0,8,0.12)'; ctx.fill();
        // jirones negros: suben desde dentro y salen por arriba, deshaciéndose
        ctx.fillStyle = 'rgb(12,0,6)';
        for (let i = 0; i < A.wisps; i++) {
          const T = A.rise[0] + h(i, 1, 83) * (A.rise[1] - A.rise[0]), u = ((t + h(i, 2, 83) * T) % T) / T;
          const x = mx + (h(i, 3, 83) * 2 - 1) * rx * 0.75 + Math.sin(t * 4 + i) * 1.2, y = my + ry * 0.4 - u * ry * 1.9, w = (1.2 + h(i, 4, 83) * 1.4) * (1 - u * 0.6);
          ctx.globalAlpha = Math.min(1, u / 0.2) * (1 - u) * 0.85; ctx.fillRect(x - w / 2, y - w, w, w * 2);
        }
        // chispas rojas: rayitas que suben por dentro
        ctx.strokeStyle = 'rgb(255,52,52)'; ctx.lineWidth = 0.7;
        for (let i = 0; i < A.sparks; i++) {
          const T = 0.5 + h(i, 5, 83) * 0.5, u = ((t + h(i, 6, 83) * T) % T) / T, len = 2 + h(i, 7, 83) * 4;
          const x = mx + (h(i, 8, 83) * 2 - 1) * rx * 0.85, y = my + ry * 0.7 - u * ry * 1.7;
          ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - len); ctx.stroke();
        }
      }
      ctx.restore();
    }
    // Pixel Glass (PGA): el Manto del Kyubi, el Gear 5 y la Unión Diabólica, de píxeles de cristal y pegadas a la silueta
    // del personaje (13-12-2026, Sergio: «Haz que el aura de estas habilidades vaya más pegada a la silueta del personaje
    // y acorde a la misma. Ahora se ve como un ovalo sobre puesto por encima»). En cada fotograma, su dibujo de ahora, a
    // la resolución de sus píxeles (pgU), es la máscara: el aura son las celdas a menos de sil[0] × su altura de él (el
    // borde ondula) y, encima, lenguas de llama de hasta sil[1] × su altura (una cada sil[2] × su altura; sil[3]: lo
    // deprisa que bailan, a PGA.fps pasos por segundo); bajo los pies se cierra, redondeada. Detrás (front
    // false): el halo tramado que suma luz y late a su alrededor, y el aura: el relleno a escalones tramados (más
    // transparente pegado a él, más denso hacia fuera y en las lenguas), un contorno de un píxel por fuera, el canto de
    // luz (fuerte arriba a la izquierda, con un reflejo abajo a la derecha) y un canto suave por dentro. Delante (front
    // true): su velo y lo que sube por ella (burbujas, nubecillas, jirones, chispas), siguiendo su forma
    pgFlame(ctx, cx, cy, front, H, kind) {
      const C = PGA[kind], A = kind === 'kyubi' ? KYUBI_AURA : kind === 'gear5' ? GEAR5 : DIABOLICA, P = this.P, h = PX.hash2;
      const pf = this.pFrame(), fr = pf.f; if (!fr) return;
      const rs = this.rs, kk = P.set.k / pf.sc, u = this.pgU(P.set), tr = this.realTime, t = Math.floor(tr * PGA.fps) / PGA.fps;
      const snap = (v) => Math.round(v * rs) / rs, px = P.x - cx, py = P.y - cy, [k0, k1, sf, sv] = C.sil;
      const pv = kind === 'diabolica' ? 5 : 4, pu = 0.5 + 0.5 * Math.sin(tr * pv), pq = 0.5 + 0.5 * Math.sin(t * pv);
      // (en celdas) R0: lo que se separa de él; FL: lo más alto de las lenguas; HR: hasta dónde llega el halo
      const R0 = Math.max(1.5, (k0 * H) / u), FL = (k1 * H) / u, HR = Math.max(2, R0 * 1.3);
      const mL = Math.ceil(R0 + HR) + 2, mT = Math.ceil(R0 + FL * 1.25 + HR) + 2, mB = Math.ceil(R0) + 2;
      // la caja: lo que ocupa su fotograma (pgBox; desde su esquina, donde la pone SS.Anim.draw, así las celdas caen en
      // sus píxeles) y el margen para el aura
      const ax = pf.face < 0 ? fr.w - fr.ax : fr.ax, bb = pgBox(P.set, fr), bx = pf.face < 0 ? fr.w - bb[2] : bb[0];
      const x0 = snap(px - ax / kk) + bx / kk - mL * u, y0 = snap(py - fr.ay / kk) + bb[1] / kk - mT * u;
      const w = Math.ceil((bb[2] - bb[0]) / kk / u) + 2 * mL, hh = Math.ceil((bb[3] - bb[1]) / kk / u) + mT + mB, n = w * hh, feet0 = Math.round((py - y0) / u);
      // lo de detrás (el halo, ch, y el aura, cb) y el velo de delante (cv) solo cambian con su forma: con su fotograma,
      // hacia dónde mira y el paso de las lenguas (PGA.fps por segundo); se guardan y, entre medias, solo se copian
      const rl = pgBuf(kind + 'rl', hh, Int16Array), rr = pgBuf(kind + 'rr', hh, Int16Array);
      const key = (fr._pgid || (fr._pgid = ++pgIds)) + ':' + pf.face + ':' + t + ':' + H + ':' + rs + ':' + u;
      const ch = pgCanvas('h' + kind, w, hh), cb = pgCanvas('o' + kind, w, hh), cv = pgCanvas('v' + kind, w, hh);
      if (C.key !== key) {
        // (vistas de n elementos justos: fuera de ellas se lee undefined, así que mirar al vecino no necesita comprobar
        // los bordes; el aura queda siempre a más de dos celdas de ellos)
        const a = pgBuf(kind + 'a', n, Uint8Array).subarray(0, n), D = pgBuf(kind + 'd', n, Float32Array), RU = pgBuf(kind + 'ru', n, Float32Array);
        C.key = key;
        // la máscara: su dibujo (pgBox), a la resolución de las celdas (sk px de la hoja por celda), y lo lejos que queda
        // cada celda de él
        const bw = bb[2] - bb[0], bh = bb[3] - bb[1], bm = fr._pgm, sk = u * kk, mir = pf.face < 0;
        a.fill(0);
        for (let y = 0; y < hh; y++) {
          const sy = Math.floor((y - mT + 0.5) * sk); if (sy < 0 || sy >= bh) continue;
          for (let x = 0; x < w; x++) { const sx = Math.floor((x - mL + 0.5) * sk); if (sx >= 0 && sx < bw) a[y * w + x] = bm[sy * bw + (mir ? bw - 1 - sx : sx)]; }
        }
        pgDist(a, w, hh, D);
        // el aura (1) y las lenguas (2; RU: lo alto que va cada celda en la suya, de 0 a 1), columna a columna de abajo
        // arriba; su borde ondula (sin(y·0,55 − t·6 + x·0,25), con sus senos y cosenos por filas y columnas); bajo los
        // pies, cada vez más pegada (redondeada)
        // (las lenguas: triángulos de base 1,5 × SP celdas, uno cada SP, que se mecen de lado y crecen y menguan, cada
        // uno a su ritmo; el largo de cada columna, el del más alto que pasa por ella)
        const SP = Math.max(3, (sf * H) / u), hw = SP * 0.75, LN = pgBuf(kind + 'ln', w, Float32Array);
        const SX = pgBuf('sx', w, Float32Array), CX = pgBuf('cx', w, Float32Array), SY = pgBuf('sy', hh, Float32Array), CY = pgBuf('cy', hh, Float32Array);
        for (let x = 0; x < w; x++) { LN[x] = 0; SX[x] = 0.7 * Math.sin(x * 0.25); CX[x] = 0.7 * Math.cos(x * 0.25); }
        for (let y = 0; y < hh; y++) { SY[y] = Math.sin(y * 0.55 - t * 6); CY[y] = Math.cos(y * 0.55 - t * 6); }
        for (let k = Math.floor(-mL / SP) - 1; k <= Math.ceil((w - mL) / SP) + 1; k++) {
          const ck = mL + k * SP + SP * 0.3 * Math.sin(t * sv * 0.45 + k * 1.7), Lk = FL * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * sv + k * 2.1))) * (0.7 + 0.3 * h(k, 1, 97));
          for (let x = Math.max(0, Math.floor(ck - hw)); x <= Math.min(w - 1, Math.ceil(ck + hw)); x++) LN[x] = Math.max(LN[x], Lk * Math.max(0, 1 - Math.abs(x + 0.5 - ck) / hw));
        }
        for (let x = 0; x < w; x++) {
          const L = LN[x], sx = SX[x], cx2 = CX[x];
          let run = -1;
          for (let y = hh - 1; y >= 0; y--) {
            const i = y * w + x, R = R0 + SY[y] * cx2 + CY[y] * sx - (y > feet0 ? (y - feet0) * 1.3 : 0);
            if (D[i] <= R) { a[i] = 1; run = 0; continue; }
            if (run >= 0) run++;
            if (run > 0 && run <= L) { a[i] = 2; RU[i] = run / L; } else a[i] = 0;
          }
        }
        for (let y = 0; y < hh; y++) { rl[y] = -1; for (let x = 0; x < w; x++) if (a[y * w + x]) { if (rl[y] < 0) rl[y] = x; rr[y] = x; } }
        let yT = 0; while (yT < hh && rl[yT] < 0) yT++;
        let yB = yT; while (yB < hh - 1 && !a.subarray(yB * w, yB * w + w).includes(1)) yB++; // (arriba de su cabeza)
        C.yT = yT; C.yB = yB; C.feet = feet0;
        // el halo: suma luz dentro del aura y alrededor, tramado (a niveles de 0,12)
        const DA = pgBuf(kind + 'da', n, Float32Array), hc = C.hc || (C.hc = C.halo.map((v) => v.split(',').map(Number)));
        pgDist(a, w, hh, DA);
        const him = pgImg(ch), hd = him.data;
        for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
          const i = y * w + x, dd = DA[i]; if (dd > HR) continue;
          const lv = Math.floor((a[i] ? 0.5 : 0.55 * (1 - dd / (HR + 1))) / 0.12 + pgBay(x, y)) * 0.12; if (lv <= 0) continue;
          const col = a[i] ? hc[0] : dd <= HR / 2 ? hc[1] : hc[2], o = i * 4;
          hd[o] = col[0]; hd[o + 1] = col[1]; hd[o + 2] = col[2]; hd[o + 3] = Math.min(255, lv * 255);
        }
        ch.x.putImageData(him, 0, 0);
        // el aura (cb) y su velo (cv)
        const img = pgImg(cb), d = img.data, vim = pgImg(cv), vd = vim.data, F = C.fill, [LX, LY] = PGA.L, W2 = 2 * w;
        // (hacia dónde mira el borde: la suma de las direcciones a las celdas vacías de alrededor, contra la luz)
        const nrm = (i) => { let nx = 0, ny = 0; for (let b = -2; b <= 2; b++) for (let q = -2; q <= 2; q++) if (!a[i + b * w + q]) { nx += q; ny += b; } const l = Math.hypot(nx, ny) || 1; return (nx / l) * LX + (ny / l) * LY; };
        const out = C.out, veil = C.veil;
        for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) {
          const i = y * w + x, ai = a[i];
          if (!ai) {
            // (el contorno: un píxel por fuera)
            if (a[i - 1] || a[i + 1] || a[i - w] || a[i + w]) pgCell(d, w, hh, x, y, out[0], out[1], out[2], out[3]);
            continue;
          }
          { const o = i * 4; vd[o] = veil[0]; vd[o + 1] = veil[1]; vd[o + 2] = veil[2]; vd[o + 3] = veil[3] * 255; }
          // el relleno: los colores del degradado de antes (de dentro afuera), a escalones (q) tramados
          const r = ai === 1 ? Math.min(1, D[i] / (R0 + 0.5)) * 0.85 : 0.85 + 0.15 * RU[i];
          let k = 1; while (k < F.length - 1 && F[k][0] < r) k++;
          const s0 = F[k - 1], s1 = F[k], f = clamp((r - s0[0]) / (s1[0] - s0[0] || 1), 0, 1);
          pgCell(d, w, hh, x, y, s0[1] + (s1[1] - s0[1]) * f, s0[2] + (s1[2] - s0[2]) * f, s0[3] + (s1[3] - s0[3]) * f, Math.floor((s0[4] + (s1[4] - s0[4]) * f) / PGA.q + pgBay(x, y)) * PGA.q);
          const e1 = !a[i - 1] || !a[i + 1] || !a[i - w] || !a[i + w];
          if (!e1 && a[i - 2] && a[i + 2] && a[i - W2] && a[i + W2] && a[i - w - 1] && a[i + w + 1]) continue;
          const dl = nrm(i), lt = dl > 0 ? Math.pow(dl, 1.5) : 0;
          if (e1) {
            const c = C.rim, l2 = C.lit;
            pgCell(d, w, hh, x, y, c[0] + (l2[0] - c[0]) * lt, c[1] + (l2[1] - c[1]) * lt, c[2] + (l2[2] - c[2]) * lt, c[3] * (0.8 + 0.2 * pq) + 0.3 * lt + 0.12 * Math.max(0, -dl));
          } else pgCell(d, w, hh, x, y, C.lens[0], C.lens[1], C.lens[2], C.lens[3] * (0.35 + 0.65 * Math.max(0, -dl)) + 0.08 * lt);
        }
        cb.x.putImageData(img, 0, 0); cv.x.putImageData(vim, 0, 0);
      }
      const yT = C.yT, yB = C.yB, feet = C.feet; if (yT >= hh) return;
      ctx.save(); ctx.imageSmoothingEnabled = false;
      if (!front) {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = A.glow * (kind === 'diabolica' ? 0.7 + 0.3 * pu : 0.75 + 0.25 * pu);
        ctx.drawImage(ch.c, x0, y0, w * u, hh * u);
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.drawImage(cb.c, x0, y0, w * u, hh * u);
      } else {
        ctx.drawImage(cv.c, x0, y0, w * u, hh * u);
        // lo que sube, en su propio lienzo (cp), celda a celda (put)
        const cp = pgCanvas('p' + kind, w, hh), pim = pgImg(cp), pd = pim.data, put = (x, y, r, g, b, al) => pgCell(pd, w, hh, x, y, r, g, b, al);
        // lo que sube, por su forma: ext(y), lo que ocupa el aura en esa fila (por encima de ella, lo de su fila de arriba)
        const ext = (y) => { let j = clamp(Math.round(y), yT, hh - 1); while (j < hh - 1 && rl[j] < 0) j++; return [rl[j], rr[j]]; };
        const span = Math.max(4, feet - yB), us = 1 / u; // (us: celdas por px del juego)
        if (kind === 'kyubi') {
          // burbujas: suben por dentro, crecen un poco y revientan (círculos de píxeles con el borde claro y un brillo)
          for (let i = 0; i < A.bubbles; i++) {
            const T = A.rise[0] + h(i, 1, 77) * (A.rise[1] - A.rise[0]), q = ((tr + h(i, 2, 77) * T) % T) / T;
            const by = feet - 1 - q * span, [l, r] = ext(by), bx = (l + r) / 2 + (h(i, 3, 77) * 2 - 1) * ((r - l) / 2) * 0.7 + Math.sin(tr * 3 + i * 1.7) * 1.2 * us;
            const pop = q > 0.88 ? (q - 0.88) / 0.12 : 0, al = Math.min(1, q / 0.15) * (1 - pop), br = (0.7 + h(i, 4, 77) * 1.4) * (1 + q * 0.35 + pop * 0.8);
            if (al > 0.02) pgDot(put, bx, by, br * us, [255, 70, 60, 0.35], [255, 200, 190, 0.85], [255, 255, 255, 0.85], al);
          }
        } else if (kind === 'gear5') {
          // nubecillas: suben por su borde, crecen y se deshacen (blancas, con su sombra lila abajo a la derecha)
          for (let i = 0; i < A.puffs; i++) {
            const T = A.rise[0] + h(i, 1, 87) * (A.rise[1] - A.rise[0]), q = ((tr + h(i, 2, 87) * T) % T) / T;
            const side = h(i, 3, 87) < 0.5 ? -1 : 1, yy = feet - 2 - q * span * 1.15, [l, r] = ext(yy);
            const xx = (side < 0 ? l + 0.5 : r + 0.5) + side * h(i, 4, 87) * 1.5 + Math.sin(tr * 3 + i) * us;
            const rr2 = (1.2 + h(i, 5, 87) * 1.6) * (0.7 + q * 0.8) * us, al = Math.min(1, q / 0.15) * (1 - q) * 0.9;
            if (al <= 0.02) continue;
            pgDot(put, xx, yy, rr2, [255, 255, 255, 1], null, null, al);
            pgDot(put, xx + rr2 * 0.3, yy + rr2 * 0.35, rr2 * 0.55, [214, 206, 246, 1], null, null, al);
          }
        } else {
          // jirones negros que suben por dentro y salen por arriba, deshaciéndose: lenguas de píxeles que se estrechan
          // hacia arriba y se deshacen tramadas (cada celda está o no, según su opacidad y la trama; la de arriba, algo
          // roja)
          for (let i = 0; i < A.wisps; i++) {
            const T = A.rise[0] + h(i, 1, 83) * (A.rise[1] - A.rise[0]), q = ((tr + h(i, 2, 83) * T) % T) / T;
            const by = Math.floor(feet - span * (0.3 + q * 1.05)), [l, r] = ext(by), ww = (1.2 + h(i, 4, 83) * 1.4) * (1 - q * 0.6);
            const bx = (l + r) / 2 + (h(i, 3, 83) * 2 - 1) * ((r - l) / 2) * 0.75 + Math.sin(tr * 4 + i) * 1.2 * us;
            const al = Math.min(1, q / 0.2) * (1 - q), wc = Math.max(1, Math.round(ww * us)), hc = Math.max(2, Math.round(ww * 2 * us));
            for (let j = 0; j < hc; j++) {
              const f = j / (hc - 1), rw = Math.max(1, Math.round(wc * (1 - f * 0.65))), sx = Math.round(bx - rw / 2 + Math.sin(tr * 5 + i + f * 2) * 0.6);
              for (let xx = sx; xx < sx + rw; xx++) if (al * (1 - f * 0.45) > pgBay(xx, by - j)) put(xx, by - j, j === hc - 1 ? 70 : 12, 0, j === hc - 1 ? 16 : 6, 0.88);
            }
          }
          // chispas rojas: columnas de píxeles que suben por dentro, con la punta clara
          for (let i = 0; i < A.sparks; i++) {
            const T = 0.5 + h(i, 5, 83) * 0.5, q = ((tr + h(i, 6, 83) * T) % T) / T, len = Math.max(2, Math.round((2 + h(i, 7, 83) * 4) * us));
            const by = Math.floor(feet - 2 - q * span * 0.95), [l, r] = ext(by), bx = Math.floor((l + r) / 2 + (h(i, 8, 83) * 2 - 1) * ((r - l) / 2) * 0.85), al = Math.sin(q * Math.PI) * 0.9;
            for (let j = 0; j < len; j++) put(bx, by - j, 255, j === len - 1 ? 170 : 52, j === len - 1 ? 150 : 52, al);
          }
        }
        cp.x.putImageData(pim, 0, 0);
        ctx.drawImage(cp.c, x0, y0, w * u, hh * u);
      }
      ctx.restore();
    }
    // Tamaño de las celdas de Pixel Glass sobre el personaje (px del juego): el de los píxeles de su dibujo (al menos uno
    // de la pantalla)
    pgU(set) { return Math.max(1 / this.rs, this.pxScale(set) / set.k); }
    // Aura del Super Saiyan (SSJ_AURA): el dibujo del aura alrededor del personaje, con la base bajo sus pies y h veces su
    // altura (H), que parpadea al estilo Dragon Ball: fps veces por segundo cambia al azar de tamaño, de opacidad y de
    // lado (reflejada). Detrás: el aura y un brillo que suma luz. Delante: una copia muy suave (las llamas que le pasan
    // por delante), destellos que suben por dentro y, a veces, un rayo que salta junto a él
    drawSsjAura(ctx, cx, cy, front, H) {
      const A = SSJ_AURA, im = A.img; if (!(im.complete && im.naturalWidth)) return;
      const P = this.P, t = this.realTime, fi = Math.floor(t * A.fps), h = PX.hash2;
      const AH = H * A.h, k = (A.bottom - A.top) / AH, S = A.cell / k, pu = this.pgU(P.set);
      const cv = SS.PG ? pgSsjCell(A, Math.round(S / pu)) : FX.pixCell(A, 0, this.rs / k); // (Pixel Glass: de celdas de pu px)
      const sx = 1 + A.jit[0] * (h(fi, 1, 91) * 2 - 1), sy = 1 + A.jit[1] * (h(fi, 2, 91) * 2 - 1), flip = h(fi, 3, 91) < 0.5;
      const px = P.x - cx, feet = P.y - cy + A.drop;
      // el dibujo con su base en los pies, centrado en el personaje (m: tamaño extra)
      const sprite = (alpha, m = 1) => {
        const w = S * sx * m, hh = S * sy * m;
        ctx.save(); ctx.globalAlpha *= alpha; ctx.imageSmoothingEnabled = !SS.PG;
        if (SS.PG) ctx.translate(Math.round(px * this.rs) / this.rs, Math.round(feet * this.rs) / this.rs); else ctx.translate(px, feet);
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(cv, -(A.cx / A.cell) * w, -(A.bottom / A.cell) * hh, w, hh);
        ctx.restore();
      };
      if (!front) {
        sprite(A.alpha[0] + (A.alpha[1] - A.alpha[0]) * h(fi, 4, 91));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; sprite(A.glow, 1.06); ctx.restore();
        return;
      }
      sprite(A.front);
      if (SS.PG) return this.pgSsjFront(ctx, px, feet, AH, fi);
      ctx.save();
      // destellos: rayas de luz que suben por dentro del aura, cada una a su ritmo
      ctx.lineWidth = 0.6;
      for (let i = 0; i < A.streaks; i++) {
        const T = 0.45 + h(i, 5, 91) * 0.45, u = ((t + h(i, 6, 91) * T) % T) / T, len = 5 + h(i, 7, 91) * 7;
        const x = px + (h(i, 8, 91) * 2 - 1) * AH * 0.24, y = feet - u * AH * 0.85;
        ctx.strokeStyle = 'rgba(255,248,200,' + (0.75 * Math.sin(u * Math.PI)).toFixed(2) + ')';
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - len); ctx.stroke();
      }
      // a veces, un rayo: una línea quebrada blanca con un borde dorado junto a un costado
      if (h(fi, 9, 91) < A.bolt) {
        const side = h(fi, 10, 91) < 0.5 ? -1 : 1, y0 = feet - AH * (0.25 + h(fi, 11, 91) * 0.5), pts = [];
        for (let i = 0; i < 6; i++) pts.push([px + side * (AH * 0.2 + h(fi, 20 + i, 91) * AH * 0.12), y0 - i * AH * 0.06 + (h(fi, 30 + i, 91) - 0.5) * 3]);
        for (const [lw, c] of [[1.6, 'rgba(255,210,60,0.55)'], [0.6, 'rgba(255,255,235,0.95)']]) {
          ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    // (Pixel Glass) lo de delante del Super Saiyan, de píxeles enteros (como en pgFlame): los destellos, columnas de
    // píxeles que suben con la cabeza más clara, y el rayo, una línea de píxeles blancos con píxeles dorados a los lados
    pgSsjFront(ctx, px, feet, AH, fi) {
      const A = SSJ_AURA, t = this.realTime, h = PX.hash2, u = this.pgU(this.P.set), sn = (v) => Math.floor(v / u) * u;
      ctx.save();
      for (let i = 0; i < A.streaks; i++) {
        const T = 0.45 + h(i, 5, 91) * 0.45, q = ((t + h(i, 6, 91) * T) % T) / T, len = 5 + h(i, 7, 91) * 7, a = 0.75 * Math.sin(q * Math.PI);
        const x = sn(px + (h(i, 8, 91) * 2 - 1) * AH * 0.24), y = sn(feet - q * AH * 0.85 - len), n = Math.max(2, Math.round(len / u));
        ctx.fillStyle = 'rgba(255,236,150,' + (a * 0.8).toFixed(2) + ')'; ctx.fillRect(x, y + u, u, (n - 1) * u);
        ctx.fillStyle = 'rgba(255,252,225,' + a.toFixed(2) + ')'; ctx.fillRect(x, y, u, u);
      }
      if (h(fi, 9, 91) < A.bolt) {
        const side = h(fi, 10, 91) < 0.5 ? -1 : 1, y0 = feet - AH * (0.25 + h(fi, 11, 91) * 0.5), pts = [];
        for (let i = 0; i < 6; i++) pts.push([px + side * (AH * 0.2 + h(fi, 20 + i, 91) * AH * 0.12), y0 - i * AH * 0.06 + (h(fi, 30 + i, 91) - 0.5) * 3]);
        const cells = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / u));
          for (let j = 0; j <= n; j++) cells.push([sn(ax + ((bx - ax) * j) / n), sn(ay + ((by - ay) * j) / n)]);
        }
        ctx.fillStyle = 'rgba(255,200,50,0.55)'; for (const [x, y] of cells) { ctx.fillRect(x - u, y, u, u); ctx.fillRect(x + u, y, u, u); }
        ctx.fillStyle = 'rgba(255,255,235,0.95)'; for (const [x, y] of cells) ctx.fillRect(x, y, u, u);
      }
      ctx.restore();
    }
    // Pixel art: escala para que cada píxel de la hoja ocupe un número entero de píxeles de pantalla (nítido), si con eso
    // no se ve más de un 10 % mayor o menor; si no, a su tamaño (ver crisp en js/sprites/anim.js).
    // Con todos igualados de tamaño (SS.CHAR_SIZE, 03-12-2026), a su tamaño exacto: ese ajuste de hasta un 10 % tocaba a
    // unos sí y a otros no (depende del k de cada uno), y unos salían más grandes y más nítidos que otros
    pxScale(set) { return SS.CHAR_SIZE > 0 ? 1 : SS.Anim.crisp(set, this.rs); }
    // Enemigos: los personajes (con su hoja, a FOE.scale del tamaño del jugador). Como son los mismos que se pueden jugar,
    // llevan debajo una mancha roja (dorada los élite) para distinguirlos. Al morir hacen su animación y se desvanecen.
    // Jefes: drawBoss.
    drawEnemy(ctx, e, cx, cy) {
      if (e.boss) return this.drawBoss(ctx, e, cx, cy);
      if (!e.foe || !e.set) return;
      const set = e.set, K = FOE.scale, x = Math.round((e.x - cx) * this.rs) / this.rs;
      // (rebotando, por el Gear 5: dos botes, el segundo más bajo; su mancha se queda en el suelo)
      // (y saltando hacia ti, un enemigo de salto: e.hop, ver leapTick; si cae en pleno salto, se queda en el suelo)
      const bu = e.bounce !== undefined ? (this.time - e.bounce) / GEAR5.hopT : 1, hop = (bu < 1 ? GEAR5.hop * Math.abs(Math.sin(bu * Math.PI * 2)) * (bu < 0.5 ? 1 : 0.45) : 0) + (e.dead ? 0 : e.hop || 0);
      const y = Math.round((e.y - hop - cy) * this.rs) / this.rs;
      const rs = this.foeRsOf(e.type); // (la de sus fotogramas preparados: tras cambiar el tamaño de la ventana, la anterior un rato)
      const fade = e.dead ? clamp((e.deadDur - e.deadT) / 0.35, 0, 1) : 1;
      const name = e.dead ? 'dead' : e.act ? e.act.name : e.an, t = e.dead ? e.deadT : e.act ? e.act.t : e.at;
      // (su mancha roja o dorada en el suelo, aparte y antes que todos: drawFoeShadows)
      // exact: copiado píxel a píxel, sin suavizar (si ya está preparado a la resolución de ahora; ver SS.Anim.draw)
      // tint: ardiendo, un parpadeo naranja (las quemaduras del Ataque frontal)
      // (y Amaterasu, del Mangekyō Sharingan: oscurecido, parpadeando)
      // (y sangrando, por Enma: un parpadeo rojo)
      const bleeding = e.bleed && e.bleed.host === e && e.bleed.t < e.bleed.life;
      // (y recién curado por un enemigo de cura: un parpadeo verde, FOE_HEAL)
      const tint = e.dead ? null : e.amaT > this.time && Math.floor(this.time * 8) % 2 ? AMAT.tint : e.burnT > this.time && Math.floor(this.time * 8) % 2 ? FOE_BURN : bleeding && Math.floor(this.time * 6) % 2 ? BLEED.tint : this.time - e.healT < 0.5 && Math.floor(this.time * 10) % 2 ? FOE_HEAL : null;
      SS.Anim.draw(ctx, set, SS.Anim.frame(set, name, t), x, y, e.face, { rs, scale: K, flash: e.flash > 0.02, alpha: fade, outline: this.foeOutline(rs), exact: rs === this.rs, tint });
      if (!e.dead && e.shield > 0 && e.shieldT > this.time) this.drawShield(ctx, e, x, y); // (su escudo, encima)
    }
    // La burbuja del escudo de un enemigo (SHIELD; se lo pone un enemigo de escudo, FOE_ROL.escudo), alrededor de su
    // cuerpo (x, y: sus pies en la pantalla, en px del juego): una imagen ya hecha a la resolución de ahora y a su alto
    // (shieldImg), que crece al ponerse, late un poco y parpadea antes de acabarse
    drawShield(ctx, e, x, y) {
      const T = this.time, left = e.shieldT - T, H = e.set ? this.auraH(e.set) : 40;
      if (left < SHIELD.blink && Math.floor(T * 10) % 2) return;
      const im = this.shieldImg(H), u = clamp((T - (e.shieldIn || 0)) / SHIELD.in, 0, 1), sc = (SHIELD.pop + (1 - SHIELD.pop) * ease(u)) * (1 + 0.03 * Math.sin(T * 6 + e.x));
      const w = im.gw * sc, h = im.gh * sc;
      ctx.save(); ctx.globalAlpha = 0.55 + 0.35 * (e.shield / (e.shieldMax || 1));
      ctx.drawImage(im, x - w / 2, y - H * 0.5 - h / 2, w, h);
      ctx.restore();
    }
    shieldImg(H) {
      const rs = this.rs, hh = Math.round(H), k = rs * 1000 + hh, C = this._shImg || (this._shImg = {}); // (k: a esta resolución y a este alto)
      if (C[k]) return C[k];
      const rx = SHIELD.rx, ry = Math.max(14, hh * 0.56), W = Math.ceil((rx * 2 + 4) * rs), Hc = Math.ceil((ry * 2 + 4) * rs), c = document.createElement('canvas');
      c.width = W; c.height = Hc;
      const x = c.getContext('2d'), [r, g, b] = hexRgb(SHIELD.c);
      x.scale(rs, rs);
      const cx = W / rs / 2, cy = Hc / rs / 2;
      x.save(); x.translate(cx, cy); x.scale(1, ry / rx);
      const gr = x.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
      gr.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.04)'); gr.addColorStop(0.75, 'rgba(' + r + ',' + g + ',' + b + ',0.16)'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0.42)');
      x.fillStyle = gr; x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.fill();
      x.restore();
      x.lineWidth = Math.max(1 / rs, 0.7); x.strokeStyle = SHIELD.rim; x.globalAlpha = 0.9;
      x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.stroke();
      // un brillo arriba a la izquierda
      x.globalAlpha = 0.85; x.lineWidth = Math.max(1 / rs, 1.1); x.strokeStyle = '#ffffff';
      x.beginPath(); x.ellipse(cx, cy, rx * 0.72, ry * 0.8, 0, Math.PI * 1.1, Math.PI * 1.45); x.stroke();
      c.gw = W / rs; c.gh = Hc / rs;
      return (C[k] = c);
    }
    // Las manchas del suelo de los enemigos (roja; dorada, los élite), todas de una vez antes que los personajes y el
    // decorado: una imagen ya hecha por color (foeShadow), no una elipse que trazar en cada uno (28-11-2026, para que no
    // baje la fluidez con muchos; antes, cada una con su enemigo)
    drawFoeShadows(ctx, list, cx, cy) {
      const rs = this.rs; ctx.globalAlpha = 1;
      for (const it of list) {
        const e = it.o; if (it.k !== 1 || !e.foe || !e.set) continue;
        const fade = e.dead ? clamp((e.deadDur - e.deadT) / 0.35, 0, 1) : 1; if (fade <= 0) continue;
        const s = this.foeShadow(e.elite), x = Math.round((e.x - cx) * rs) / rs, y = Math.round((e.y - cy) * rs) / rs;
        if (fade < 1) ctx.globalAlpha = fade;
        ctx.drawImage(s, x - s.hx, y - s.hy, s.width / rs, s.height / rs);
        if (fade < 1) ctx.globalAlpha = 1;
      }
    }
    // la mancha de un enemigo (elipse de 21 × 7,2 px del juego, con su opacidad: 0,4; la de los élite, 0,55) a la
    // resolución de ahora; hx / hy: su centro en px del juego
    foeShadow(elite) {
      const rs = this.rs, k = (elite ? 'e' : 'n') + rs, C = this._shadows || (this._shadows = {});
      if (C[k]) return C[k];
      const w = 2 * Math.ceil(10.5 * rs + 1), h = 2 * Math.ceil(3.6 * rs + 1), c = document.createElement('canvas'); c.width = w; c.height = h; // (pares: su centro cae en un píxel entero)
      const x = c.getContext('2d'); x.globalAlpha = elite ? 0.55 : 0.4; x.fillStyle = elite ? '#ffc83a' : '#c8102a'; x.beginPath(); x.ellipse(w / 2, h / 2, 10.5 * rs, 3.6 * rs, 0, 0, TAU); x.fill();
      c.hx = w / 2 / rs; c.hy = h / 2 / rs;
      return (C[k] = c);
    }
    // Barras de vida de los enemigos: finas y discretas, encima de la cabeza (a la altura de su fotograma en reposo, para
    // que no salten con la animación) y solo cuando ya han recibido daño: los que están enteros no llevan. Roja; la de
    // los élite, dorada y algo más larga. Los jefes tienen la suya arriba de la pantalla (UI.bossBar)
    // Barra de apertura de cada cofre maldito (mientras tiene progreso): pixel art, 32×3 px del juego con un contorno de
    // un píxel (el morado oscuro del logo), sobre la tapa; se llena de rojo (con un brillo arriba y una sombra abajo) en
    // VAULT.hold s
    drawVaultBars(ctx, cx, cy) {
      const V = VAULT, W = 32, H = 3, top = (V.ay - 15) / V.k + 7; // (15: donde empieza el dibujo en su celda)
      for (const v of this.vaults) {
        if (!(v.prog > 0)) continue;
        const u = Math.min(1, v.prog / V.hold), x = Math.round(v.x - W / 2 - cx), y = Math.round(v.y - top - H - cy), f = Math.round(W * u);
        ctx.fillStyle = '#1c0634'; ctx.fillRect(x - 1, y - 1, W + 2, H + 2);
        ctx.fillStyle = '#3a0c1c'; ctx.fillRect(x, y, W, H);
        if (f > 0) { ctx.fillStyle = '#ff3048'; ctx.fillRect(x, y, f, H); ctx.fillStyle = '#ff9aa6'; ctx.fillRect(x, y, f, 1); ctx.fillStyle = '#a8122a'; ctx.fillRect(x, y + H - 1, f, 1); }
      }
    }
    drawFoeBars(ctx, list, cx, cy) {
      const rs = this.rs, px = 1 / rs, snap = (v) => Math.round(v * rs) / rs;
      const h = Math.max(2, Math.round(rs * FOE.bar.h)) / rs, bars = [];
      for (const it of list) {
        const e = it.o;
        // (también los que tienen escudo, aunque estén enteros: encima de su barra, una rayita celeste con lo que le queda
        // al escudo; ver FOE_ROL.escudo)
        const sh = e.shield > 0 && e.shieldT > this.time ? e.shield / (e.shieldMax || 1) : 0;
        if (it.k !== 1 || !e.foe || e.boss || e.dead || !(e.hp > 0 && (e.hp < e.hpMax || sh)) || !e.set) continue;
        const set = e.set;
        if (set._barTop === undefined) { const f = SS.Anim.frame(set, 'idle', 0); set._barTop = f && f.ay ? (f.ay / set.k) * FOE.scale : 44; }
        const w = e.elite ? FOE.bar.wElite : FOE.bar.w;
        bars.push({ x: snap(e.x - cx - w / 2), y: snap(e.y - (e.hop || 0) - cy - set._barTop - FOE.bar.gap) - h, w, k: e.hp / e.hpMax, elite: e.elite, tp: e.tipos, sh });
      }
      if (!bars.length) return;
      // sus tipos (tabla de tipos): un cuadradito de su color por tipo a la izquierda de la barra, el principal primero,
      // centrados con ella y en píxeles enteros de la pantalla (FOE.bar.tipo: su lado; 0, sin ellos)
      const ts = FOE.bar.tipo ? Math.max(2, Math.round(rs * FOE.bar.tipo)) / rs : 0, pips = [], pbg = [];
      if (ts) for (const b of bars) {
        const n = b.tp ? b.tp.length : 0; if (!n) continue;
        const y = snap(b.y + h / 2 - ts / 2), W = n * ts + (n - 1) * px; let x = b.x - 2 * px - W;
        pbg.push({ x: x - px, y: y - px, w: W + 2 * px }); // (su fondo, uno para todos)
        for (const t of b.tp) { if (SS.TIPOS[t]) pips.push({ x, y, c: SS.TIPOS[t].dot }); x += ts + px; }
      }
      ctx.save();
      ctx.globalAlpha = FOE.bar.alpha;
      ctx.fillStyle = 'rgba(12,6,20,0.7)'; // fondo, con un píxel de pantalla de margen
      for (const b of bars) ctx.fillRect(b.x - px, b.y - px, b.w + 2 * px, h + 2 * px);
      for (const g of pbg) ctx.fillRect(g.x, g.y, g.w, ts + 2 * px);
      for (const elite of [false, true]) {
        ctx.fillStyle = elite ? '#ffc83a' : '#e8343c';
        for (const b of bars) if (b.elite === elite) ctx.fillRect(b.x, b.y, Math.max(px, snap(b.w * b.k)), h);
      }
      for (const p of pips) { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, ts, ts); }
      // los escudos: su rayita, justo encima de la barra
      ctx.globalAlpha = 1;
      for (const b of bars) if (b.sh) { const y = b.y - 2 * px - h; ctx.fillStyle = 'rgba(8,24,40,0.8)'; ctx.fillRect(b.x - px, y - px, b.w + 2 * px, h + 2 * px); ctx.fillStyle = SHIELD.c; ctx.fillRect(b.x, y, Math.max(px, snap(b.w * b.sh)), h); }
      ctx.restore();
    }
    // Jefe, con su hoja de animación ('boss:<id>', pixel art en 8 direcciones): en la dirección en la que mira (look),
    // con su sombra. Caminando, su ciclo de pasos (al embestir, el mismo más deprisa); su ataque antes de cada patrón; al
    // caer, su derrota y luego se desvanece. Al enfurecerse (fase 2), un aura roja que late detrás. Sin hoja (no debería
    // pasar: solo salen en las grietas los que la tienen), una esfera de su color.
    drawBoss(ctx, e, cx, cy) {
      const x = Math.round((e.x - cx) * this.rs) / this.rs, y = Math.round((e.y - cy) * this.rs) / this.rs;
      const set = e.set || (e.set = SS.Anim.get('boss:' + e.id)), col = e.col || '#ffb04a';
      let fade = e.dead ? clamp((e.deadDur - e.deadT) / 0.9, 0, 1) : 1;
      // (los de más, jefesX, delante del personaje y tapándolo: medio transparentes, para que se le vea entre todos)
      if (e.extra) { const P = this.P, tapa = !e.dead && P && e.y > P.y && e.y - e.top < P.y && Math.abs(e.x - P.x) < e.r * 2.6; e.vela = (e.vela === undefined ? 1 : e.vela) + ((tapa ? 0.45 : 1) - (e.vela === undefined ? 1 : e.vela)) * 0.25; fade *= e.vela; }
      ctx.save();
      ctx.globalAlpha = 0.35 * fade; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y, e.r * 1.4, e.r * 0.42, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
      if (e.phase === 2 && !e.dead) {
        const R = e.top * 0.9, by = y - e.body, g = ctx.createRadialGradient(x, by, 4, x, by, R), pa = 0.5 + Math.sin(this.realTime * 6) * 0.12;
        g.addColorStop(0, hexA('#ff3a2a', pa)); g.addColorStop(0.55, hexA('#ff3a2a', pa * 0.6)); g.addColorStop(1, hexA('#ff3a2a', 0));
        ctx.fillStyle = g; ctx.fillRect(x - R, by - R, R * 2, R * 2);
      }
      ctx.restore();
      if (!set) {
        ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = e.flash > 0.02 ? '#ffffff' : col;
        ctx.beginPath(); ctx.arc(x, y - e.body, e.r, 0, TAU); ctx.fill(); ctx.restore();
        return;
      }
      const name = e.dead ? 'dead' : e.act ? 'punch' : e.an === 'dash' ? 'walk' : e.an;
      const t = e.dead ? e.deadT : e.act ? e.act.t : (e.wt || 0) * (e.an === 'dash' ? 2.5 : 1);
      // (con el mismo borde rojo que los enemigos: FOE.outline; BOSS_SIZE veces su hoja, ver bossScale)
      SS.Anim.draw(ctx, set, SS.Anim.frame(set, name, t, e.look), x, y, 1, { rs: this.rs, scale: this.bossScale(set, e.esc), flash: e.flash > 0.02, alpha: fade, outline: this.foeOutline(this.rs) });
      if (e.extra && !e.dead && this.bqBarra) this.bqBarra(ctx, e, x, y); // (los de más: su vida encima, js/bolas.js)
    }
    // Escala de dibujo de un jefe: BOSS_SIZE, ajustada como pxScale para que cada píxel de su hoja ocupe un número entero
    // de píxeles de pantalla (nítido) si con eso no cambia más de un 10 %
    // (k: su tamaño, × BOSS_SIZE: los de la búsqueda de las bolas, algo más pequeños, e.esc)
    bossScale(set, k = 1) { const Z = BOSS_SIZE * k; return Z * SS.Anim.crisp({ k: set.k / Z }, this.rs); }
    // Trayectoria de los proyectiles enemigos (09-12-2026, a petición: que se vean y se esquiven mejor): una línea fina
    // discontinua, del color del proyectil y muy tenue, que sale de delante de él en la dirección en la que vuela y se
    // desvanece en lo que recorrerá en ~0,7 s (nunca más allá de donde se deshará). Las rayas avanzan con él
    drawEProjPaths(ctx, cx, cy) {
      const vw = this.vw, vh = this.vh;
      ctx.save(); ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.setLineDash([5, 5]);
      for (const q of this.eproj) {
        const sp = Math.hypot(q.vx, q.vy); if (sp < 20 || q.sinRuta) continue; // (sinRuta: los muchos a la vez, como la espiral de un jefe)
        const L = Math.min(sp * 0.7, sp * Math.max(0, q.life), 170); if (L < 12) continue;
        const ux = q.vx / sp, uy = q.vy / sp, s0 = (q.r || 4) + 5, x0 = q.x - cx + ux * s0, y0 = q.y - cy + uy * s0, x1 = x0 + ux * L, y1 = y0 + uy * L;
        if (Math.max(x0, x1) < -10 || Math.min(x0, x1) > vw + 10 || Math.max(y0, y1) < -10 || Math.min(y0, y1) > vh + 10) continue;
        let col = q.col || q.color || (this.boss && this.boss.col); if (typeof col !== 'string') col = '#ff6a5a'; const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.strokeStyle = g; ctx.globalAlpha = 0.3; ctx.lineDashOffset = -((q.t || 0) * sp) % 10;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      ctx.restore();
    }
    // El aura roja de los proyectiles de los enemigos y de los jefes (FOE_AURA): todos de una vez, antes que ellos. La del
    // Tirador, estirada hacia donde vuela y por detrás de la punta (su dibujo va hacia atrás desde ahí); la de los demás,
    // redonda. Cada una late a su ritmo. Solo las que se ven
    drawEProjAura(ctx, cx, cy) {
      const im = foeAuraImg(), A = FOE_AURA, t = this.realTime, vw = this.vw, vh = this.vh;
      for (const q of this.eproj) {
        const x = q.x - cx, y = q.y - cy; if (x < -30 || y < -30 || x > vw + 30 || y > vh + 30) continue;
        const al = A.a + A.pulse * Math.sin(t * A.puls * TAU + (q.x + q.y) * 0.05);
        if (q.prof === 'tirador') {
          const T = A.tirador;
          ctx.save(); ctx.globalAlpha = al; ctx.translate(x, y); ctx.rotate(Math.atan2(q.vy, q.vx));
          ctx.drawImage(im, -T.back - T.rx, -T.ry, T.rx * 2, T.ry * 2);
          ctx.restore();
        } else { const R = (q.r || 4) + A.orb; ctx.globalAlpha = al; ctx.drawImage(im, x - R, y - R, R * 2, R * 2); }
      }
      ctx.globalAlpha = 1;
    }
    // Proyectil de un enemigo: el de una técnica lo dibuja su perfil (js/attacks.js); el del jefe, una esfera de energía
    // de su color, con estela
    drawEProj(ctx, q, cx, cy) {
      // (los que traen su dibujo: los de los jefes de las grietas y los de Shenlong; los de Shenlong, si aún no tienen su
      // aspecto, devuelven false: se dibujan como los demás)
      if (q.draw && q.draw(this, ctx, q, cx, cy) !== false) return;
      const A = q.prof && SS.ATTACKS && SS.ATTACKS[q.prof]; if (A) { A.draw(this, ctx, q, cx, cy); return; }
      const col = q.col || (this.boss && this.boss.col) || '#ff8a4a', x = q.x - cx, y = q.y - cy, sp = Math.hypot(q.vx, q.vy) || 1; // (q.col: los orbes de Shenron)
      ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x - (q.vx / sp) * 4, y - (q.vy / sp) * 4, 3.2, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(x, y, 6, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - 0.8, y - 0.8, 1.6, 0, TAU); ctx.fill();
    }
    // Avisos en el suelo: borde rojo parpadeante + relleno que se va llenando hasta que golpea. Los de los enemigos con
    // papel (el círculo del salto y la trayectoria del rayo; FOE_ROL), del color de su tipo (t.col)
    drawTele(ctx, t, cx, cy) {
      if (!t.tMax || !['circle', 'line'].includes(t.type)) return;
      if (t.col && !t.edge) t.edge = [lightHex(t.col, 0.25), lightHex(t.col, 0.85)];
      const k = 1 - t.t / t.tMax, blink = Math.floor(this.realTime * 12) % 2, fill = t.col || '#ff2a2a', edge = t.edge ? t.edge[blink] : blink ? '#ff4a4a' : '#ffe0e0';
      // (los de color, más marcados: con un contorno oscuro por fuera y el borde de 2 px, para que se vean sobre cualquier
      // suelo también los de los tipos de colores apagados, como Normal o Tierra)
      const C = !!t.col, dk = '#120818';
      if (t.type === 'circle') {
        const r = Math.round(t.r), X = Math.round(t.x - cx), Y = Math.round(t.y - cy), ri = Math.max(1, Math.round(r * k));
        ctx.globalAlpha = (C ? 0.24 : 0.18) + k * (C ? 0.2 : 0.16); ctx.drawImage(FX.circ(r, fill), X - r - 1, Y - r - 1);
        ctx.globalAlpha = C ? 0.5 : 0.38; ctx.drawImage(FX.circ(ri, fill), X - ri - 1, Y - ri - 1);
        if (C) { ctx.globalAlpha = 0.6; ctx.drawImage(FX.ring(r + 1, 1, dk), X - r - 2, Y - r - 2); }
        ctx.globalAlpha = 1; ctx.drawImage(FX.ring(r, C ? 2 : 1, edge), X - r - 1, Y - r - 1);
      } else if (t.type === 'line') {
        ctx.save(); ctx.translate(Math.round(t.x - cx), Math.round(t.y - cy)); ctx.rotate(Math.atan2(t.y2 - t.y, t.x2 - t.x));
        const L = Math.hypot(t.x2 - t.x, t.y2 - t.y), e = C ? 1.5 : 1;
        ctx.fillStyle = fill; ctx.globalAlpha = (C ? 0.26 : 0.2) + k * (C ? 0.2 : 0.16); ctx.fillRect(0, -t.w / 2, L, t.w);
        ctx.globalAlpha = C ? 0.5 : 0.38; ctx.fillRect(0, -t.w / 2, L * k, t.w);
        if (C) { ctx.globalAlpha = 0.55; ctx.fillStyle = dk; ctx.fillRect(0, -t.w / 2 - 1, L + 1, 1); ctx.fillRect(0, t.w / 2, L + 1, 1); ctx.fillRect(L, -t.w / 2 - 1, 1, t.w + 2); }
        ctx.globalAlpha = 1; ctx.fillStyle = edge; ctx.fillRect(0, -t.w / 2, L, e); ctx.fillRect(0, t.w / 2 - e, L, e); ctx.fillRect(L - e, -t.w / 2, e, t.w);
        ctx.restore();
      }
    }
    // El botín del suelo: solo el que se ve (con 24 px de margen), y los halos que suman luz (orbes de experiencia y
    // ShuriKoins) todos juntos antes que los dibujos: un solo cambio de modo de fusión, no dos por objeto (28-11-2026,
    // para que no baje la fluidez; antes se dibujaba todo, también lo de fuera de la pantalla, cada halo con su objeto)
    drawPicks(ctx, cx, cy) {
      const vw = this.vw, vh = this.vh, vis = this._pv || (this._pv = []); vis.length = 0;
      for (const p of this.picks) if (p.x > cx - 24 && p.x < cx + vw + 24 && p.y > cy - 24 && p.y < cy + vh + 24) vis.push(p);
      if (!vis.length) return;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const p of vis) this.drawPickHalo(ctx, p, cx, cy);
      ctx.restore();
      for (const p of vis) this.drawPick(ctx, p, cx, cy);
      vis.length = 0;
    }
    // halo que late (sumando luz; el modo ya lo pone drawPicks), cada objeto a su ritmo: azul celeste el de los orbes de
    // experiencia y dorado el de los ShuriKoins (resalta sobre cualquier suelo)
    drawPickHalo(ctx, p, cx, cy) {
      if (p.type === 'xp') {
        const O = XP_ORB; if (!(O.img.complete && O.img.naturalWidth)) return;
        const D = O.d.find(([v]) => p.v >= v)[1], X = p.x - cx, Y = p.y - cy;
        const pu = 0.5 + 0.5 * Math.sin(p.t * 3.5 + (p.ph || 0)), R = D * (1.1 + 0.3 * pu);
        ctx.globalAlpha = 0.4 + 0.3 * pu; ctx.drawImage(orbHalo(), X - R, Y - R, R * 2, R * 2);
      } else if (p.type === 'ryo' && COIN.img.complete && COIN.img.naturalWidth) {
        const bob = Math.round(Math.sin(p.t * 5 + p.x) * 1.5), W = p.v >= 20 ? COIN.big : COIN.d, X = p.x - cx, Y = p.y - cy - 4 + bob;
        const pu = 0.5 + 0.5 * Math.sin(p.t * 4 + p.x * 0.1), R = W * (0.95 + 0.25 * pu);
        ctx.globalAlpha = 0.3 + 0.3 * pu; ctx.drawImage(coinHalo(), X - R, Y - R, R * 2, R * 2);
      } else if (p.type === 'key') {
        const bob = Math.round(Math.sin(p.t * 5 + p.x) * 1.5), X = p.x - cx, Y = p.y - cy - 6 + bob;
        const pu = 0.5 + 0.5 * Math.sin(p.t * 4), R = KEY_ART[p.k] ? KEY_ART[p.k].d * (1.15 + 0.3 * pu) : 22;
        ctx.globalAlpha = 0.45 + 0.35 * pu; ctx.drawImage(keyHalo(p.k), X - R, Y - R, R * 2, R * 2);
      } else if (p.type === 'special') {
        const bob = Math.round(Math.sin(p.t * 4 + p.x) * 2), X = p.x - cx, Y = p.y - cy - 8 + bob;
        const pu = 0.5 + 0.5 * Math.sin(p.t * 4), R = SPECIAL_DROP.d * (0.95 + 0.3 * pu);
        ctx.globalAlpha = 0.5 + 0.35 * pu; ctx.drawImage(specHalo(p.id), X - R, Y - R, R * 2, R * 2);
      } else if (p.type === 'bola') this.bqPickHalo(ctx, p, cx, cy);
    }
    drawPick(ctx, p, cx, cy) {
      if (p.type === 'bola') { this.bqPick(ctx, p, cx, cy); return; } // (una bola de dragón: js/bolas.js)
      const ic = SS.Icons.get(p.icon), bob = Math.round(Math.sin(p.t * 5 + p.x) * 1.5);
      const x = Math.round(p.x - cx), y = Math.round(p.y - cy);
      if (p.type === 'xp') {
        const O = XP_ORB, im = O.img;
        if (im.complete && im.naturalWidth) {
          // el orbe girando (sin redondear la posición: se mueve suave cuando vuela hacia el personaje; su halo, en
          // drawPickHalo)
          const D = O.d.find(([v]) => p.v >= v)[1], W = D / O.orb, f = Math.floor(p.t * O.fps + (p.ph || 0)) % O.n, sm = ctx.imageSmoothingEnabled;
          const X = p.x - cx, Y = p.y - cy;
          const c = FX.pixCell(O, f, (this.rs * W) / O.cell);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(c, X - W / 2, Y - W / 2, W, W);
          ctx.imageSmoothingEnabled = sm;
          // destello: una estrella blanca arriba a la derecha de la esfera, cada XP_ORB.glint s (cada uno a su ritmo)
          const g = (p.t + (p.ph || 0) * 0.37) % O.glint;
          if (g < 0.3) glint(ctx, Math.round(X + D * 0.35), Math.round(Y - D * 0.35), Math.sin((g / 0.3) * Math.PI), D >= 10 ? 2.5 : 1.5);
          return;
        }
        const s = p.v >= 25 ? 0.75 : 0.5; ctx.drawImage(ic, x - 8 * s, y - 8 * s + bob, 16 * s, 16 * s); return;
      }
      if (p.type === 'ryo' && COIN.img.complete && COIN.img.naturalWidth) {
        const W = p.v >= 20 ? COIN.big : COIN.d, X = p.x - cx, Y = p.y - cy - 4 + bob;
        // el shuriken, nítido a su tamaño (su halo dorado, en drawPickHalo)
        const c = FX.pixCell(COIN, 0, (this.rs * W) / COIN.cell), sm = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = true; ctx.drawImage(c, X - W / 2, Y - W / 2, W, W); ctx.imageSmoothingEnabled = sm;
        // destello: una estrella blanca arriba a la derecha que crece y se apaga (cada moneda, a su ritmo)
        const g = (p.t + (Math.abs(p.x) % 7) * 0.23) % COIN.glint;
        if (g < 0.3) glint(ctx, Math.round(X + W * 0.3), Math.round(Y - W * 0.3), Math.sin((g / 0.3) * Math.PI), 2.5);
        return;
      }
      // llave: su icono, nítido a su tamaño (su halo, en drawPickHalo), con un destello de vez en cuando
      if (p.type === 'key') {
        const K = KEY_ART[p.k], X = p.x - cx, Y = p.y - cy - 6 + bob;
        if (K && K.img.complete && K.img.naturalWidth) {
          const W = K.d, c = FX.pixCell(K, 0, (this.rs * W) / K.cell), sm = ctx.imageSmoothingEnabled;
          ctx.imageSmoothingEnabled = true; ctx.drawImage(c, X - W / 2, Y - W / 2, W, W); ctx.imageSmoothingEnabled = sm;
        } else ctx.drawImage(ic, x - 8, y - 14 + bob);
        const g = (p.t + (Math.abs(p.x) % 5) * 0.31) % 1.6;
        if (g < 0.3) glint(ctx, Math.round(X + 6), Math.round(Y - 6), Math.sin((g / 0.3) * Math.PI), 2.5);
        return;
      }
      // habilidad especial (SPECIAL_DROP): su icono, nítido a su tamaño (su halo, en drawPickHalo), con su sombra en el
      // suelo y un destello de vez en cuando
      if (p.type === 'special') {
        const W = SPECIAL_DROP.d, b2 = Math.round(Math.sin(p.t * 4 + p.x) * 2), X = p.x - cx, Y = p.y - cy - 8 + b2;
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(p.x - cx, p.y - cy + 2, W * 0.36 - b2 * 0.5, W * 0.13, 0, 0, TAU); ctx.fill();
        const c = SS.Icons.get(p.icon, Math.max(16, Math.round(W * this.rs))), sm = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = true; ctx.drawImage(c, X - W / 2, Y - W / 2, W, W); ctx.imageSmoothingEnabled = sm;
        const g = (p.t + (Math.abs(p.x) % 5) * 0.31) % 1.4;
        if (g < 0.3) glint(ctx, Math.round(X + W * 0.32), Math.round(Y - W * 0.32), Math.sin((g / 0.3) * Math.PI), 3);
        return;
      }
      // ramen, Imán y sello: su dibujo, nítido a su tamaño (ver ITEM_ART)
      const A = ITEM_ART[p.type];
      if (A && A.img.complete && A.img.naturalWidth) {
        const W = A.d, X = p.x - cx, Y = p.y - cy - 4 + bob, c = FX.pixCell(A, 0, (this.rs * W) / A.cell), sm = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = true; ctx.drawImage(c, X - W / 2, Y - W / 2, W, W); ctx.imageSmoothingEnabled = sm;
        return;
      }
      ctx.drawImage(ic, x - 8, y - 12 + bob);
      if (p.type === 'ramen') { ctx.fillStyle = 'rgba(255,255,255,0.7)'; const st = Math.floor(p.t * 3) % 3; ctx.fillRect(x - 2 + st, y - 15 + bob, 1, 2); ctx.fillRect(x + 2 - st, y - 16 + bob, 1, 2); }
    }
    // Flecha junto al jugador que apunta a la grieta, con la distancia en metros (1 casilla = 1 m). La flecha ilustrada
    // (FX.drawGuide) late creciendo y encogiendo sola; mientras carga, la de pixel art del color de la grieta, que se mece
    drawRiftGuide(ctx, cx, cy) {
      const p = this.portal, P = this.P; if (!p || P.hp <= 0) return;
      const dx = p.x - P.x, dy = p.y - P.y, d = Math.hypot(dx, dy);
      if (d < 30) return;
      const a = Math.atan2(dy, dx), col = p.def.color, art = FX.GUIDE.img.complete && FX.GUIDE.img.naturalWidth > 0;
      const R = art ? 32 : 22 + Math.sin(this.realTime * 6) * 2, ax = P.x + Math.cos(a) * R - cx, ay = P.y - 14 + Math.sin(a) * R * 0.85 - cy;
      if (!FX.drawGuide(ctx, ax, ay, a, this.realTime, this.rs)) { const s = FX.arrow(col, a); ctx.drawImage(s, Math.round(ax - s.width / 2), Math.round(ay - s.height / 2)); }
      const LR = art ? R + 20 : R + 15, lx = P.x + Math.cos(a) * LR - cx, ly = P.y - 14 + Math.sin(a) * (LR - 2) * 0.85 - cy;
      FX.number(ctx, lx, ly - 3, Math.max(1, Math.round(d / 16)) + 'm', col);
    }
    vignette() {
      if (this._vig && this._vig.width === this.vw && this._vig.height === this.vh) return this._vig;
      const c = document.createElement('canvas'); c.width = this.vw; c.height = this.vh;
      const x = c.getContext('2d'), g = x.createRadialGradient(this.vw / 2, this.vh / 2, Math.min(this.vw, this.vh) * 0.42, this.vw / 2, this.vh / 2, Math.hypot(this.vw, this.vh) * 0.58);
      g.addColorStop(0, 'rgba(12,6,26,0)'); g.addColorStop(1, 'rgba(12,6,26,0.3)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
      return (this._vig = c);
    }
    // Las llamas negras de Amaterasu (AMAT) a los pies del enemigo que arde: tres lenguas que suben y ondulan, negras con
    // el borde rojo oscuro y el centro morado (más grandes en los jefes); se encienden y se apagan deprisa
    drawAmaterasu(ctx, o, x, y) {
      const k = o.scale || 1, a = Math.max(0, Math.min(1, (o.life - o.t) / 0.25, o.t / 0.1));
      const tongue = (fx, fy, w, h, sway) => { ctx.beginPath(); ctx.moveTo(fx - w, fy); ctx.quadraticCurveTo(fx - w + sway, fy - h * 0.55, fx + sway * 1.6, fy - h); ctx.quadraticCurveTo(fx + w + sway, fy - h * 0.55, fx + w, fy); ctx.arc(fx, fy, w, 0, Math.PI); ctx.fill(); };
      ctx.save(); ctx.globalAlpha *= a;
      for (let i = 0; i < 3; i++) {
        const ph = o.t * 9 + i * 2.3, h = (11 + Math.sin(ph) * 3) * k, w = 3.8 * k, sw = Math.sin(ph * 0.7) * 1.2 * k, fx = x + (i - 1) * 5 * k, fy = y - 2 + Math.abs(i - 1) * 2 * k;
        ctx.fillStyle = AMAT.edge; tongue(fx, fy, w + 0.7 * k, h + 1.5 * k, sw);
        ctx.fillStyle = AMAT.fill; tongue(fx, fy, w, h, sw);
        ctx.fillStyle = AMAT.core; tongue(fx, fy, w * 0.45, h * 0.5, sw * 0.5);
      }
      ctx.restore();
    }
    // la franja roja a los lados de un rayo de un enemigo o de Shenron, ya girado en su dirección (w: su ancho; L: su
    // largo; a: su opacidad): un borde rojo fuerte de FOE_AURA.rim px más que el rayo y, por fuera, otro flojo de
    // FOE_AURA.beam veces su ancho. Late un poco
    drawBeamAura(ctx, L, w, a) {
      const A = FOE_AURA, W = w * A.beam, R = w + A.rim, al = (A.a + A.pulse * Math.sin(this.realTime * A.puls * TAU)) * a;
      ctx.fillStyle = '#e8141e';
      ctx.globalAlpha = al * 0.4; ctx.fillRect(-2, -W / 2, L + 4, W);
      ctx.globalAlpha = Math.min(1, al * 1.25); ctx.fillRect(-1, -R / 2, L + 2, R);
    }
    drawFx(ctx, f, cx, cy) {
      if (f.draw) { f.draw(this, ctx, f, cx, cy); return; } // (los que traen su dibujo: los Pilares de refugio de las grietas)
      const k = f.t / f.life;
      switch (f.type) {
        case 'smoke': { const fr = FX.smoke(f.tint || '#f2f0ea', f.size || 1); const s = fr[Math.min(fr.length - 1, Math.floor(k * fr.length))]; ctx.drawImage(s, Math.round(f.x - s.width / 2 - cx), Math.round(f.y - s.height / 2 - cy)); break; }
        case 'amat': this.drawAmaterasu(ctx, f, f.x - cx, f.y - cy); break;
        case 'cadenas': this.drawChains(ctx, f, f.x - cx, f.y - cy); break;
        case 'rika': this.drawRika(ctx, f, f.x - cx, f.y - cy); break;
        case 'rouge': this.drawRouge(ctx, f, f.x - cx, f.y - cy); break;
        // la descarga del Godspeed de Killua: un rayo quebrado azul con el centro blanco que cae sobre el enemigo y se apaga
        case 'zeus': this.drawZeusBolt(ctx, f, cx, cy, k); break;
        case 'sangre': this.drawBleed(ctx, f, f.x - cx, f.y - cy); break;
        case 'zap': {
          const x = f.x - cx, y = f.y - cy;
          ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineJoin = 'round';
          for (const [lw, c] of [[2.2, 'rgba(70,150,255,0.6)'], [0.8, 'rgba(240,250,255,0.95)']]) {
            ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x + f.pts[0][0], y + f.pts[0][1]);
            for (const p of f.pts.slice(1)) ctx.lineTo(x + p[0], y + p[1]);
            ctx.stroke();
          }
          ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(halo('godspeed', '200,235,255', '80,160,255', '30,80,255'), x - 9, y - 9, 18, 18);
          ctx.restore(); break;
        }
        // el choque de un ataque con un muro (choque): en pixel art, un destello blanco que se apaga enseguida, un aro de su
        // color que crece y 6 chispas cuadradas (de su color y blancas) que salen despedidas y se apagan
        case 'choque': {
          const x = Math.round(f.x - cx), y = Math.round(f.y - cy), e = 1 - (1 - k) * (1 - k);
          ctx.save();
          if (k < 0.35) { ctx.globalAlpha = 1 - k / 0.35; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.fillRect(x - 5, y - 1, 10, 2); ctx.fillRect(x - 1, y - 5, 2, 10); }
          const r = Math.round(3 + 8 * e); ctx.globalAlpha = 0.9 * (1 - k); ctx.drawImage(FX.ring(r, 2, f.c), x - r - 1, y - r - 1);
          for (let i = 0; i < 6; i++) {
            const a = f.a0 + (i * TAU) / 6, d = 4 + 13 * e * (i & 1 ? 0.75 : 1), sz = k < 0.5 ? 2 : 1;
            ctx.globalAlpha = 1 - k; ctx.fillStyle = i & 1 ? '#ffffff' : f.c;
            ctx.fillRect(Math.round(x + Math.cos(a) * d) - 1, Math.round(y + Math.sin(a) * d * 0.8) - 1, sz, sz);
          }
          ctx.restore(); break;
        }
        case 'ring': { const r = Math.round(f.r0 + (f.r1 - f.r0) * k); ctx.globalAlpha = 1 - k; ctx.drawImage(FX.ring(r, f.w || 2, f.c), Math.round(f.x - r - 1 - cx), Math.round(f.y - r - 1 - cy)); ctx.globalAlpha = 1; break; }
        // un rayo de luz que se apaga y se estrecha (el aliento de Shenron): de (x, y) a (x2, y2), de w px, de color c con
        // el centro casi blanco
        // (el de los enemigos de rayo, FOE_ROL.rayo: del color de su tipo, con el centro de ese color más claro, `core`, y un
        // halo más ancho de su color claro, `glow`, que tiembla un poco)
        case 'rayo': {
          const L = Math.hypot(f.x2 - f.x, f.y2 - f.y);
          ctx.save(); ctx.translate(Math.round(f.x - cx), Math.round(f.y - cy)); ctx.rotate(Math.atan2(f.y2 - f.y, f.x2 - f.x));
          if (f.glow) {
            // (el de un enemigo: entero el primer 40 % de su vida y luego se estrecha y se apaga; con un contorno oscuro
            // para que se vea sobre cualquier suelo)
            const a = k < 0.4 ? 1 : (1 - k) / 0.6, w = f.w * (k < 0.4 ? 1 : 1 - ((k - 0.4) / 0.6) * 0.7), g = w * (2.2 + 0.3 * Math.sin(f.t * 60));
            // (su halo de alrededor, rojo desde el 11-12-2026: el aura de los ataques de los enemigos, FOE_AURA; antes, del
            // color claro de su tipo, f.glow)
            this.drawBeamAura(ctx, L, Math.max(w, g / 2.2), a);
            ctx.globalAlpha = 0.5 * a; ctx.fillStyle = '#120818'; ctx.fillRect(0, -w / 2 - 1, L, w + 2);
            ctx.globalAlpha = 0.95 * a; ctx.fillStyle = f.c; ctx.fillRect(0, -w / 2, L, w);
            ctx.globalAlpha = a; ctx.fillStyle = f.core; ctx.fillRect(0, -w * 0.22, L, w * 0.44);
            ctx.restore(); break;
          }
          const w = f.w * (1 - k * 0.6);
          this.drawBeamAura(ctx, L, w, 1 - k);
          ctx.globalAlpha = 0.5 * (1 - k); ctx.fillStyle = f.c; ctx.fillRect(0, -w / 2, L, w);
          ctx.globalAlpha = 0.95 * (1 - k); ctx.fillStyle = f.core || '#fffbe0'; ctx.fillRect(0, -w / 6, L, w / 3);
          ctx.restore(); break;
        }
        // el escudo que pone un enemigo de escudo (FOE_ROL.escudo): un hilo de luz celeste de él a su compañero, que se apaga
        case 'enlace': {
          const o = f.host; if (!o || o.dead) break;
          const x0 = f.x - cx, y0 = f.y - cy, x1 = o.x - cx, y1 = o.y - cy - 16;
          ctx.save(); ctx.lineCap = 'round';
          for (const [lw, a, c] of [[2.4, 0.35, f.c], [0.9, 0.95, '#ffffff']]) { ctx.globalAlpha = a * (1 - k); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
          ctx.restore(); break;
        }
        // la cura de un enemigo de cura (FOE_ROL.cura) en un compañero: cruces verdes que suben de su cuerpo y se apagan
        case 'cura': {
          const o = f.host; if (o && !o.dead) { f.x = o.x; f.y = o.y; }
          const x = f.x - cx, y = f.y - cy, h = PX.hash2;
          ctx.save();
          for (let i = 0; i < 4; i++) {
            const d = h(i, 1, 57) * 0.35, u = clamp((k - d) / (1 - d), 0, 1); if (u <= 0) continue;
            const px = Math.round(x + (h(i, 2, 57) * 2 - 1) * 8), py = Math.round(y - 10 - h(i, 3, 57) * 14 - u * 14), s = i % 2 ? 1 : 1.5;
            ctx.globalAlpha = 1 - u * u;
            ctx.fillStyle = '#0e3a14'; ctx.fillRect(px - s - 0.5, py - s / 3 - 0.5, 2 * s + 1, (2 * s) / 3 + 1); ctx.fillRect(px - s / 3 - 0.5, py - s - 0.5, (2 * s) / 3 + 1, 2 * s + 1);
            ctx.fillStyle = '#6dff8a'; ctx.fillRect(px - s, py - s / 3, 2 * s, (2 * s) / 3); ctx.fillRect(px - s / 3, py - s, (2 * s) / 3, 2 * s);
          }
          ctx.restore(); break;
        }
        // un escudo que se rompe: trozos celestes que salen despedidos y se apagan
        case 'escudoRoto': {
          const x = f.x - cx, y = f.y - cy;
          ctx.save(); ctx.globalAlpha = 1 - k;
          for (let i = 0; i < 8; i++) {
            const a = f.a0 + (i * TAU) / 8, r = 9 + k * 14, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 1.3 + k * k * 6;
            ctx.fillStyle = i % 2 ? SHIELD.c : SHIELD.rim; ctx.fillRect(px - 1, py - 1, 2, 2);
          }
          ctx.restore(); break;
        }
        // partes de las técnicas (rayos, círculos, meteoritos, impactos…): las dibuja su perfil (js/attacks.js)
        case 'atk': { const A = SS.ATTACKS && SS.ATTACKS[f.prof]; if (A) A.draw(this, ctx, f, cx, cy); break; }
      }
    }
    // Flecha en el borde de la pantalla hacia algo que queda fuera de la vista (la grieta, las llaves, Shenron), con su
    // etiqueta detrás: el dibujo del usuario (FX.drawEdge, desde el 07-12-2026), blanco en la grieta (white) y teñido de
    // su color en las demás; mientras carga, un triángulo de su color
    drawArrow(ctx, x, y, color, cx, cy, label, small, white) {
      const sx = x - cx, sy = y - cy, m = 10;
      if (sx > m && sx < this.vw - m && sy > m && sy < this.vh - m) return;
      const mx = this.vw / 2, my = this.vh / 2, a = Math.atan2(sy - my, sx - mx);
      const ex = clamp(sx, m, this.vw - m), ey = clamp(sy, m + 8, this.vh - m);
      const drawn = FX.drawEdge(ctx, Math.round(ex), Math.round(ey), a, this.rs, white ? null : color, small);
      if (!drawn) {
        ctx.save(); ctx.translate(Math.round(ex), Math.round(ey)); ctx.rotate(a);
        ctx.fillStyle = '#1a1424'; ctx.beginPath(); ctx.moveTo(small ? 5 : 8, 0); ctx.lineTo(small ? -4 : -6, small ? -4 : -6); ctx.lineTo(small ? -4 : -6, small ? 4 : 6); ctx.fill();
        ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(small ? 4 : 6, 0); ctx.lineTo(small ? -3 : -5, small ? -3 : -4); ctx.lineTo(small ? -3 : -5, small ? 3 : 4); ctx.fill();
        ctx.restore();
      }
      const back = drawn ? 16 : 12;
      if (label) { FX.number(ctx, ex - Math.cos(a) * back, ey - Math.sin(a) * back - 3, label, color); }
    }
  }
  function segDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1;
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / L, 0, 1);
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }
  SS.segDist = segDist;
  SS.FINAL_T = FINAL_T; SS.FINAL_BOSS = FINAL_BOSS;
  SS.BOLSA = BOLSA; SS.RAMEN_CARTA = RAMEN_CARTA;
  // Una carta de las conseguidas en la partida (Game.mejorasPartida), por su clave: { icon, name }. j:<id> una técnica,
  // p:<id> una pasiva, ramen y bolsa (y t:<id>, una mejora del Entrenamiento que no es pasiva; ya no se usa). null si ya
  // no existe
  // Y de qué apartado es (14-12-2026, Sergio: «los ataques no deben salir en el apartado de habilidades pasivas sino en
  // el de activas»): 'act' las técnicas de ataque; 'pas' todo lo demás (las pasivas, las técnicas pasivas, el ramen y la
  // bolsa)
  SS.mejoraAct = (k) => { const [t, id] = k.split(':'); return t === 'j' && !!SS.JUTSU[id] && !SS.JUTSU[id].pasiva; };
  SS.mejoraInfo = (k) => {
    const [t, id] = k.split(':'), J = t === 'j' && SS.JUTSU[id], Pa = t === 'p' && SS.PASSIVES[id], T = t === 't' && SS.TRAINING.find((x) => x.id === id);
    return J ? { icon: 'j_' + id, name: J.name } : Pa ? { icon: 'p_' + id, name: Pa.name } : T ? { icon: T.icon, name: T.name } : k === 'ramen' ? { icon: 'ramen', name: 'Ramen Ichiraku' } : k === 'bolsa' ? { icon: 'i_bolsa', name: 'Bolsa de ShuriKoins' } : null;
  }; // (la carta de la Bolsa de ShuriKoins, en js/ui.js)
  // (lo que usa la búsqueda de las bolas de dragón, js/bolas.js)
  SS.GAME_KIT = { CHEST, VAULT, MAP_BOSS, FINAL_FIGHT, FINAL_BOSS, halo, glint, silOf, rimImg, hexA, look8, rand, clamp, ease, TAU };
  // ---------- El mundo de la próxima partida, preparado de antemano (04-12-2026) ----------
  // Toda partida empieza en el primer terreno (SS.TERRAINS[0]), con el personaje en (0, 30) (initPlayer) y una semilla al
  // azar. En sus dos primeros fotogramas se generaban los sectores de alrededor y se pintaba el suelo de todos los que se
  // ven, de golpe: de 40 a 170 ms según el equipo, justo al pulsar Jugar. Ahora la semilla de la siguiente partida se
  // elige antes y, mientras se está en el menú, se van dejando hechos esos sectores en ratos libres (prepNext, en
  // js/ui.js), uno cada vez (de 0,2 a 9 ms); la partida empieza con ese mundo. Lo que falte (si aún no estaba todo o ha
  // cambiado el tamaño de la ventana) se pinta al empezar, como antes.
  // prepareNext(ms): sigue preparando durante unos ms (al menos un sector); devuelve true cuando está todo hecho
  let nextRun = null;
  Game.prepareNext = (ms) => {
    const T0 = SS.MAPA_PRUEBA || SS.TERRAINS[0]; // (o el de la partida de prueba de un mapa)
    if (!nextRun || nextRun.biome !== T0.biome) {
      if (SS.Terrain && SS.Terrain.ready && !SS.Terrain.ready(T0.biome)) return false; // (sus imágenes, aún descargándose)
      const seed = (Math.random() * 1e9) | 0, world = new SS.World(T0.biome, seed, worldOpts(T0));
      // lo que se verá al empezar: la vista de resize (sin la Ayuda de Nero, que se gana en la partida) centrada en el
      // personaje (ver la cámara en el constructor)
      const st = (SS.Save && SS.Save.data && SS.Save.data.settings) || {}, Q = SS.QUALITY[SS.QUALITY[st.quality] ? st.quality : SS.qualityAuto()];
      const v = viewFor(window.innerWidth, window.innerHeight, Q, CAM_FAR), CP = SS.World.CP;
      const cx = Math.floor(0 - v.vw / 2), cy = Math.floor(30 - 16 - v.vh / 2), jobs = [];
      // en este orden: se generan los sectores que mira el dibujo de los objetos (propsIn, con sus márgenes) y los que
      // necesitan los primeros enemigos para no chocar (aparecen a D del personaje: spawnPoint; ensure mira 130 px a los
      // lados, 16 por encima y 50 por debajo), se pinta el suelo de los que se ven (drawGround, con 1 px de margen) y se
      // dejan hechos los dibujos y las sombras de los objetos que se ven (warmProps)
      const D = Math.hypot(v.vw, v.vh) / 2 + 18, span = (a, b) => [Math.floor(a / CP), Math.floor(b / CP)];
      const [pc0, pc1] = span(cx - 130, cx + v.vw + 130), [pr0, pr1] = span(cy - 40, cy + v.vh + 170);
      const [sc0, sc1] = span(0 - D - 130, 0 + D + 130), [sr0, sr1] = span(30 - D - 16, 30 + D + 50);
      for (let r = Math.min(pr0, sr0); r <= Math.max(pr1, sr1); r++) for (let c = Math.min(pc0, sc0); c <= Math.max(pc1, sc1); c++) jobs.push(() => world.chunk(c, r));
      for (let r = Math.floor((cy - 1) / CP); r <= Math.floor((cy + v.vh + 1) / CP); r++) for (let c = Math.floor((cx - 1) / CP); c <= Math.floor((cx + v.vw + 1) / CP); c++) jobs.push(() => world.groundCv(c, r));
      for (let r = pr0; r <= pr1; r++) for (let c = pc0; c <= pc1; c++) jobs.push(() => world.warmProps(c, r));
      // y el resto de dibujos de su terreno, uno cada vez (los que aún no han salido): si no, la partida los prepara en
      // sus primeros segundos, uno por fotograma (warmNext), y los fotogramas pasaban de 4 a 13-21 ms (04-12-2026)
      const sprites = () => { if (SS.World.warmSprites(T0.biome, 1) > 0) jobs.push(sprites); };
      jobs.push(sprites);
      nextRun = { biome: T0.biome, seed, world, jobs };
    }
    const t0 = performance.now();
    while (nextRun.jobs.length) { nextRun.jobs.shift()(); if (performance.now() - t0 >= ms) break; }
    return !nextRun.jobs.length;
  };
  SS.Game = Game;
})();
