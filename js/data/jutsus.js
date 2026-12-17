/* Anime Survivor — habilidades del jugador en partida: activas (técnicas, jutsus) y pasivas.
   HABILIDADES ACTIVAS (técnicas): se lanzan solas cada pocos segundos y hacen daño. Sus tipos son los perfiles de
   ataque del jugador de js/attacks.js (Proyectil recto, Ataque distante en línea, Ataque en círculo bajo el jugador,
   Estallido de proyectiles y Meteoritos), y cada tipo tiene sus ataques con nombre (Rasen Shuriken, Kamehameha…).
   js/attacks.js las registra aquí, en SS.JUTSU (las anteriores están en _retirado/).
   HABILIDADES PASIVAS (perfiles de mejora, SS.PASSIVES, abajo): suben una estadística del personaje.

   Formato de una técnica (SS.JUTSU[id]):
     name, b (comportamiento), fx (efecto visual), el (elemento),
     L: parámetros por nivel 1..5 (acumulativos), t: texto de cada nivel */
(function () {
  'use strict';
  const SS = window.SS;

  SS.JUTSU = {};
  // Expandir niveles acumulativos
  for (const id in SS.JUTSU) {
    const j = SS.JUTSU[id];
    j.id = id;
    let acc = {};
    j.P = j.L.map((d) => (acc = Object.assign({}, acc, d)));
  }

  // ---------- Habilidades pasivas (perfiles de mejora de la subida de nivel en partida) ----------
  // PERFIL DE MEJORA = una habilidad pasiva que se elige al subir de nivel, con su mecánica: qué estadística del personaje sube,
  // cuánto por nivel, sus textos y su diseño. Se ofrecen a todos los personajes, se llevan todas a la vez
  // (SS.MAX_PASSIVES) y cada una sube hasta su nivel máximo (`max`); lo de cada nivel se suma (nivel 3 = 3 veces `s`).
  // Cada una tiene su TOPE: su nivel máximo (`max`); al llegar, su mejora deja de salir. Desde el 17-12-2026 (a petición:
  // la tabla de pasivas de otro juego, «añade esto y cambia algunas de las pasivas… aplícalo todo a como es mi juego»),
  // los suyos, adaptados: Vitalidad (+20 de vida y se cura) y Regeneración (+0,9 de vida por segundo), SIN LÍMITE
  // (max: Infinity: siempre pueden salir); Potencia (+10 % de daño), hasta 40; Armadura (−6 % de daño recibido), hasta
  // 12 (−72 %); Manos ágiles (−8 % de recarga), hasta 10 (−80 %); Agilidad (+7 % de velocidad) y Sabelotodo (+12 % de
  // experiencia), hasta 8, y la Bolsa imantada (+30 % de radio), hasta 6, que al máximo sigue recogiéndolo todo. Las de
  // tope bajo se llenan pronto y dejan de salir; a la larga salen sobre todo la Potencia, las dos sin límite y el
  // ramen, que desde ese día también es una carta de siempre (RAMEN_CARTA, js/game.js; la Baya Zidra de allí).
  // (Del 21-11 al 17-12-2026: Manos ágiles +20 % de velocidad de casteo hasta 50; Potencia, Vitalidad +10 % y
  // Regeneración +0,5 hasta 50; Armadura +2 de armadura hasta 30; Agilidad +5 % y Sabelotodo +10 % hasta 20, y la
  // Bolsa imantada hasta 10)
  //   name: su nombre en partida (carta de subida de nivel, HUD y pausa) · tag: qué mecánica es (sale en la carta,
  //     «Pasiva · Coraza»; si se llama igual que su mecánica, como Potencia, solo «Pasiva») ·
  //   max: cuántas veces sale (su nivel máximo; Infinity, sin límite) ·
  //   s: lo que suma cada nivel a las estadísticas del personaje (js/game.js → recalc):
  //     dmg: +% potencia (todo el daño que hace) · spd: +% velocidad de movimiento · magnet: +% radio de recogida
  //     (experiencia y objetos) · regen: vida por segundo · hp: vida máxima en puntos (como la de su ficha) ·
  //     xp: +% experiencia · red: −% daño recibido en cada golpe, con la armadura de su ficha (js/game.js → hurtPlayer) ·
  //     recarga: −% tiempo de recarga de las técnicas (la recarga × (1 − recarga), hasta −80 %)
  //   top / topT: lo que da además el nivel máximo, y su texto (el Imán: magnetAll, lo recoge todo)
  //   fmt(v): cómo se escribe lo que da (para su texto de cada nivel, `text(nivel)`, que se escribe solo) ·
  //   desc: qué hace, en una frase ·
  //   icon: su icono con diseño (assets/passives/<id>/icono.png, 128 px); sin él, el provisional p_<id> de
  //     js/sprites/icons.js · parts: qué diseños admite.
  // Peticiones: «Añade este diseño a la pasiva: Bolsa imantada» (o por su mecánica: «…a la pasiva de Imán») → su icono
  // (assets/passives/<id>/).
  // (El icono de una pasiva antigua, p_byakugan, sigue en icons.js: lo usa el objeto imán del botín mientras carga el
  // suyo; los demás se quitaron el 02-12-2026, y p_sharingan, el de Puntos Vitales, el 07-12-2026: ahora es i_vital.)
  const pct = (v) => '+' + Math.round(v * 100) + '%';
  const num = (v) => '+' + String(+v.toFixed(2)).replace('.', ',');
  const neg = (v) => '−' + Math.round(v * 100) + '%';
  const ICON_PART = { icon: 'el icono (carta de subida de nivel, HUD y pausa): cuadrado, 128 px' };
  const ICON = (id) => 'assets/passives/' + id + '/icono.png'; // su icono con diseño (original en src/, tools/pack-icons.ps1)
  SS.PASSIVES = {
    // Potencia (el «Poder» de allí): todo el daño del personaje (sus técnicas). +10 % por nivel, hasta el 40 (+400 %:
    // cinco veces el daño). Diseño: un puño con dos dedos vendados
    potencia: { name: 'Potencia', tag: 'Potencia', icon: ICON('potencia'), max: 40, s: { dmg: 0.1 }, fmt: (v) => pct(v.dmg) + ' de potencia',
      desc: 'Todos tus ataques hacen más daño.' },
    // Agilidad (el «Sprint»): velocidad de movimiento, +7 % por nivel, hasta el 8 (+56 %). Diseño: una zapatilla naranja
    // con alas y un rayo
    velocidad: { name: 'Agilidad', tag: 'Velocidad', icon: ICON('velocidad'), max: 8, s: { spd: 0.07 }, fmt: (v) => pct(v.spd) + ' de velocidad de movimiento',
      desc: 'Te mueves más rápido.' },
    // Bolsa imantada (el «Imán»): radio desde el que la experiencia y los objetos del suelo (ramen, ShuriKoins…) vuelan
    // hacia el personaje: +30 % por nivel, hasta el 6; y el 6 (el máximo), además, todo lo del suelo, a cualquier
    // distancia (js/game.js → recalc: magnetAll; del 20-11 al 17-12-2026 el máximo era el 10, y antes, el 8). Diseño: un
    // imán de herradura rojo que atrae destellos
    iman: { name: 'Bolsa imantada', tag: 'Imán', icon: ICON('iman'), max: 6, s: { magnet: 0.3 }, fmt: (v) => pct(v.magnet) + ' de radio de recogida',
      top: { magnetAll: 1 }, topT: 'Recoges todo lo que hay en el suelo, a cualquier distancia.',
      desc: 'Atraes la experiencia y los objetos desde más lejos.' },
    // Regeneración (la «Síntesis»): cura sola, poco a poco. +0,9 de vida por segundo por nivel, sin límite. Diseño: un
    // orbe verde con una cruz, un anillo y destellos
    regeneracion: { name: 'Regeneración', tag: 'Síntesis', icon: ICON('regeneracion'), max: Infinity, s: { regen: 0.9 }, fmt: (v) => num(v.regen) + ' de vida por segundo',
      desc: 'Recuperas vida poco a poco.' },
    // Vitalidad (el «Vigor»): +20 de vida máxima por nivel (y se cura lo que sube), sin límite. En puntos, como la vida
    // de su ficha (80 a 135), no en %: se suma antes de los porcentajes (js/game.js → recalc). Diseño: un corazón rojo
    // brillante
    vitalidad: { name: 'Vitalidad', tag: 'Vitalidad', icon: ICON('vitalidad'), max: Infinity, s: { hp: 20 }, fmt: (v) => num(v.hp) + ' de vida máxima',
      desc: 'Aguantas más: tu vida máxima sube y te curas lo que sube.' },
    // Sabelotodo (el «Aprendizaje»): más experiencia (se sube de nivel antes). +12 % por nivel, hasta el 8 (+96 %: casi
    // el doble). Diseño: un cerebro rosa
    aprendizaje: { name: 'Sabelotodo', tag: 'Aprendizaje', icon: ICON('aprendizaje'), max: 8, s: { xp: 0.12 }, fmt: (v) => pct(v.xp) + ' de experiencia',
      desc: 'Ganas más experiencia y subes de nivel antes.' },
    // Armadura (la «Armadura» de allí; mecánica, Coraza): −6 % de daño en cada golpe recibido por nivel, hasta el 12
    // (−72 %). Se multiplica con la armadura de su ficha (js/game.js → hurtPlayer; contra Shenlong cuenta menos, como
    // ella). Diseño: una armadura plateada con ribetes dorados
    armadura: { name: 'Armadura', tag: 'Coraza', icon: ICON('armadura'), max: 12, s: { red: 0.06 }, fmt: (v) => neg(v.red) + ' de daño recibido',
      desc: 'Recibes menos daño de cada golpe.' },
    // Manos ágiles (los «Reflejos»): −8 % de recarga de todas las técnicas por nivel, hasta el 10 (−80 %: se lanzan 5
    // veces más a menudo). Va aparte de la velocidad de casteo (cast) y de la recarga del Entrenamiento y de los Seis Ojos
    // (cdr): multiplica (js/game.js → recalc). Diseño: un reloj de arena dorado
    casteo: { name: 'Manos ágiles', tag: 'Recarga', icon: ICON('casteo'), max: 10, s: { recarga: 0.08 }, fmt: (v) => neg(v.recarga) + ' de recarga',
      desc: 'Lanzas tus técnicas y tus ataques más a menudo.' },
  };
  for (const id in SS.PASSIVES) {
    const p = SS.PASSIVES[id];
    p.id = id; p.parts = ICON_PART;
    // lo que da con l niveles (p.at: l veces s) y lo que suma cada nivel (p.gain: s). (La curva opcional, curve, con la
    // que cada nivel rendía algo menos, y p.mul, se quitaron el 02-12-2026: ninguna la usaba)
    p.at = (l) => { const o = {}; for (const k in p.s) o[k] = p.s[k] * l; return o; };
    p.gain = () => { const o = {}; for (const k in p.s) o[k] = p.s[k]; return o; };
    // texto de cada nivel: el 1, qué hace; los demás, lo que suma y el total; el máximo, lo que da además (topT)
    // (en plantillas, para sacar «{} ({} en total).» a traducir: tools/i18n-extract.js)
    p.text = (l) => (p.topT && l >= p.max ? p.topT : l <= 1 ? `${p.fmt(p.at(1))}. ${p.desc}` : `${p.fmt(p.gain(l))} (${p.fmt(p.at(l)).split(' ')[0]} en total).`);
  }
  // (su `icon` con diseño lo registra js/sprites/icons.js, que se carga después)

  // ---------- Técnicas pasivas (11-12-2026, a petición: «Nueva mecánica: Técnicas Pasivas», con sus números tal cual) ----------
  // Salen al subir de nivel entre las técnicas, a cualquier personaje (no tienen tipo: categoría Pasiva, ver
  // js/data/categorias.js), y OCUPAN UN HUECO DE LA BUILD como un ataque (SS.MAX_SLOTS, en G.P.attacks), pero no lanzan
  // nada: sin recarga, sin daño y sin dibujo. Suben una estadística del personaje (js/game.js → recalc): lo de su nivel
  // (5 niveles, al subir de nivel; nivel 3 = 3 veces `s`), y con lo demás de esa estadística se suma, no se multiplica
  // (Frenesí con la Potencia: +13 % y +10 %, +23 %). Al nivel máximo dejan de salir.
  // Cargas (11-12-2026, a petición: «que salga una animación con flechitas de mejora y que cada 2 segundos suba un x1…
  // hasta x5, y cuando llegue al nivel 4 de habilidad hasta x8, y que cuando no tengas equipada la habilidad pasiva se
  // vaya quitando cada 3 segundos»; antes, «eso solo sirve porque cuanto más te lo pongas más tiempo te dura, pero no
  // potencia más que lo que hace la pasiva de por sí»): mientras está activa en el Nexo (equipada) gana sola una carga
  // al entrar y otra cada CARGAS.sube s, hasta CARGAS.max (x5) o, desde su nivel CARGAS.nivel (4), CARGAS.max4 (x8). Las
  // cargas no dan más: hacen que dure. Fuera del Nexo (en la reserva) pierde una cada CARGAS.baja s y sigue dando lo suyo
  // mientras le quede alguna (a.stk: sus cargas; a.stT: lo que lleva hacia la siguiente; G.tecTick, js/game.js). (Del
  // 11-12-2026 un rato: las cargas se ganaban al elegirla al subir de nivel y duraban 1 min cada una)
  // Se pierden al acabar la partida, como todo lo de la partida. (No son las habilidades pasivas de arriba, SS.PASSIVES,
  // que van aparte, sin ocupar hueco: estas son técnicas)
  //   name, tag: qué mejora (en la carta, «Técnica pasiva · Movilidad») · color: el de su carta · s: lo que suma
  //   (spd: +% velocidad de movimiento · dmgIn: −% daño recibido, después de la armadura y de la tabla de tipos, con la
  //   Arena de Gaara · matk: +% Ataque Mágico · atk: +% Ataque) · fmt(v): cómo se escribe · desc: qué hace ·
  //   icon: su icono con diseño (j_<id>; 12-12-2026, diseños del usuario: el puño rojo con flechas de Frenesí, el escudo
  //   azul de Robustez, el libro morado con su flecha de Concentración y la zapatilla alada de Impulso), a 128 px en
  //   assets/attacks/<id>/icono.png, como el de las demás técnicas (original en assets/attacks/<id>/src/; misma
  //   reducción que tools/pack-icons.ps1). El pixel art de Claude (j_<id> en js/sprites/icons.js) solo se ve en un
  //   lienzo mientras carga
  const TICON = (id) => 'assets/attacks/' + id + '/icono.png';
  const sgn = (v, neg) => (neg ? '−' : '+') + Math.round(v * 100) + '%';
  // Potenciadores (17-12-2026, a petición, de la misma tabla de otro juego que las pasivas: «Boosts… puedes llevar como
  // máximo 2, y Danza Espada y Danza Dragón comparten contador»): las técnicas pasivas son los potenciadores del juego.
  // Lo de cada nivel, el de allí: Frenesí (+13 % de Ataque; antes +7 %), Concentración (+13 % de Ataque Mágico; antes
  // +7 %), Impulso (+10 % de velocidad; antes +5 %) y Robustez (−7 % de daño recibido; antes −4 %); y dos nuevas:
  // Meditación (+1,6 de vida por segundo) y Furia (+11 % de Ataque, la que se carga más deprisa: una carga cada `sube`
  // s, 0,7, en vez de SS.TEC_CARGAS.sube). Como mucho SS.TEC_PASIVAS_LLEVAR (2) por partida: con dos, ya no salen
  // más; y Frenesí y Furia, del mismo `grupo` (las dos suben el Ataque: el contador compartido de allí), nunca juntas:
  // con una, la otra ya no sale (js/game.js → choices). Las ideas de Meditación y Furia y sus dibujos, de Claude
  //   (sube: cada cuántos segundos gana una carga, si no es la de todas · grupo: las del mismo, una sola)
  SS.TEC_PASIVAS = {
    impulso: { name: 'Impulso', tag: 'Movilidad', color: '#3ecf5a', icon: TICON('impulso'), s: { spd: 0.1 }, fmt: (v) => sgn(v.spd) + ' de velocidad de movimiento',
      desc: 'Aumenta la velocidad de movimiento del personaje, permitiéndole desplazarse y esquivar enemigos con mayor facilidad.' },
    robustez: { name: 'Robustez', tag: 'Resistencia', color: '#3a8dff', icon: TICON('robustez'), s: { dmgIn: 0.07 }, fmt: (v) => sgn(v.dmgIn, true) + ' de daño recibido',
      desc: 'Fortalece la resistencia del personaje, reduciendo porcentualmente el daño recibido por cualquier ataque enemigo.' },
    concentracion: { name: 'Concentración', tag: 'Potencia mágica', color: '#a24dff', icon: TICON('concentracion'), s: { matk: 0.13 }, fmt: (v) => sgn(v.matk) + ' de Ataque Mágico',
      desc: 'Permite al personaje concentrar su energía interior, aumentando la potencia de todas sus técnicas de categoría Mágica.' },
    frenesi: { name: 'Frenesí', tag: 'Potencia física', color: '#e8323a', icon: TICON('frenesi'), s: { atk: 0.13 }, fmt: (v) => sgn(v.atk) + ' de Ataque', grupo: 'atk',
      desc: 'Desata la fuerza corporal y el instinto de combate del personaje, aumentando la potencia de todas sus técnicas de categoría Física.' },
    // Meditación (17-12-2026; el «Aqua Ring» de allí): cura sola mientras la lleva. Su icono, provisional, de Claude
    // (una gota turquesa con una cruz y un aro; tools/iconos-tecnicas-pasivas.py), hasta que tenga diseño
    meditacion: { name: 'Meditación', tag: 'Curación', color: '#22c8c0', icon: TICON('meditacion'), s: { regen: 1.6 }, fmt: (v) => num(v.regen) + ' de vida por segundo',
      desc: 'El personaje medita en pleno combate: un aro de chakra curativo le rodea y le devuelve vida sin parar.' },
    // Furia (17-12-2026; la «Danza Dragón»): algo menos de Ataque que Frenesí, pero se carga casi tres veces más deprisa.
    // Su icono, provisional, de Claude (una llama naranja con dos flechas; tools/iconos-tecnicas-pasivas.py), hasta que
    // tenga diseño
    furia: { name: 'Furia', tag: 'Potencia física', color: '#ff8a1e', icon: TICON('furia'), s: { atk: 0.11 }, fmt: (v) => sgn(v.atk) + ' de Ataque', grupo: 'atk', sube: 0.7,
      desc: 'Una rabia que se enciende enseguida: aumenta la potencia de todas sus técnicas de categoría Física y se carga mucho más deprisa, pero no se puede llevar junto a Frenesí.' },
  };
  SS.TEC_PASIVAS_LLEVAR = 2;
  SS.TEC_PASIVA_MAX = 5;
  SS.TEC_CARGAS = { sube: 2, baja: 3, max: 5, max4: 8, nivel: 4 };
  // (las cargas que puede llegar a tener con el nivel l)
  SS.tecCap = (l) => (l >= SS.TEC_CARGAS.nivel ? SS.TEC_CARGAS.max4 : SS.TEC_CARGAS.max);
  for (const id in SS.TEC_PASIVAS) {
    const T = SS.TEC_PASIVAS[id], at = (l) => { const o = {}; for (const k in T.s) o[k] = T.s[k] * l; return o; };
    T.id = id; T.at = at;
    // el texto de cada nivel (t[l − 1]: lo que da al llegar al nivel l): el 1, qué hace; los demás, lo que suma y el total
    // (las mismas frases que las habilidades pasivas, para traducirlas igual); en el que sube sus cargas, también eso
    const t = [];
    for (let l = 1; l <= SS.TEC_PASIVA_MAX; l++) t.push((l <= 1 ? `${T.fmt(at(1))}. ${T.desc}` : `${T.fmt(at(1))} (${T.fmt(at(l)).split(' ')[0]} en total).`) + (l === SS.TEC_CARGAS.nivel ? ` Acumula hasta x${SS.TEC_CARGAS.max4}.` : ''));
    // también es una técnica (SS.JUTSU: la build, la subida de nivel, el HUD y la pausa), sin perfil de ataque (prof) ni
    // tipo: js/attacks.js no la lanza (SS.Weapons solo lanza las que tienen perfil)
    SS.JUTSU[id] = { id, name: T.name, el: T.tag, t, L: [], art: {}, color: T.color, desc: T.desc, tipo: null, cat: 'pasiva', pasiva: T };
  }
  SS.isTecPasiva = (id) => Object.prototype.hasOwnProperty.call(SS.TEC_PASIVAS, id);
  // habilidades activas (técnicas) a la vez: la «build» de la partida, hasta 4 ataques distintos de cualquier tipo
  // (desde el 28-11-2026; del 20-11-2026 hasta entonces, 5, y antes, 6). Con las 4, al subir de nivel ya solo se ofrece
  // mejorarlas (y las pasivas); se ven abajo en el centro de la pantalla (#hud-build, js/ui.js)
  SS.MAX_SLOTS = 4;
  // nivel máximo de cada técnica (sus 5 niveles, `t` y `levels` de su perfil en js/attacks.js): al llegar, deja de
  // ofrecerse y en la build lleva un trazo blanco alrededor
  SS.JUTSU_MAX_LVL = 5;
  SS.MAX_PASSIVES = Object.keys(SS.PASSIVES).length; // habilidades pasivas a la vez: caben todas (8)
})();
