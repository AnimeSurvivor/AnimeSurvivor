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
  // Cada una tiene su TOPE (21-11-2026): su nivel máximo es aquel en el que llega a lo más que tiene sentido subirla, como
  // la Bolsa imantada, que llega hasta recogerlo todo. Manos ágiles, a 50 (+1000 %: el Rasen Shuriken se lanza cada
  // 0,11 s); Potencia, Vitalidad y Regeneración, a 50; Armadura, a 30 (−80 % de daño recibido); Agilidad, a 20 (el
  // doble de velocidad); Sabelotodo, a 20 (+200 % de experiencia). Al llegar, su mejora deja de salir. (Unas horas del
  // 21-11-2026 subieron sin límite.)
  //   name: su nombre en partida (carta de subida de nivel, HUD y pausa) · tag: qué mecánica es (sale en la carta,
  //     «Pasiva · Coraza»; si se llama igual que su mecánica, como Potencia, solo «Pasiva») ·
  //   max: cuántas veces sale (su nivel máximo) ·
  //   s: lo que suma cada nivel a las estadísticas del personaje (js/game.js → recalc):
  //     dmg: +% potencia (todo el daño que hace) · spd: +% velocidad de movimiento · magnet: +% radio de recogida
  //     (experiencia y objetos) · regen: vida por segundo · hpPct: +% vida máxima · xp: +% experiencia ·
  //     armor: armadura (cada golpe recibido se reduce armadura / (armadura + 15): con 10, un 40 %) ·
  //     cast: +% velocidad de casteo (la recarga de las técnicas se divide entre 1 + cast; nada más)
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
  const ICON_PART = { icon: 'el icono (carta de subida de nivel, HUD y pausa): cuadrado, 128 px' };
  const ICON = (id) => 'assets/passives/' + id + '/icono.png'; // su icono con diseño (original en src/, tools/pack-icons.ps1)
  SS.PASSIVES = {
    // Potencia: todo el daño del personaje (sus técnicas). +10 % por nivel, hasta el 50 (+500 %:
    // seis veces el daño). Diseño: un puño con dos dedos vendados
    potencia: { name: 'Potencia', tag: 'Potencia', icon: ICON('potencia'), max: 50, s: { dmg: 0.1 }, fmt: (v) => pct(v.dmg) + ' de potencia',
      desc: 'Todos tus ataques hacen más daño.' },
    // Velocidad de movimiento: +5 % por nivel, hasta el 20 (+100 %: el doble; más, y el personaje sería incontrolable).
    // Diseño: una zapatilla naranja con alas y un rayo
    velocidad: { name: 'Agilidad', tag: 'Velocidad', icon: ICON('velocidad'), max: 20, s: { spd: 0.05 }, fmt: (v) => pct(v.spd) + ' de velocidad de movimiento',
      desc: 'Te mueves más rápido.' },
    // Imán: radio desde el que la experiencia y los objetos del suelo (ramen, ShuriKoins…) vuelan hacia el personaje.
    // Sale hasta que lo recoge todo: del 1 al 9, +30 % de radio cada vez; el 10 (el máximo; antes del 20-11-2026, el 8),
    // todo lo del suelo, a cualquier distancia (js/game.js → recalc: magnetAll). Diseño: un imán de herradura rojo que
    // atrae destellos
    iman: { name: 'Bolsa imantada', tag: 'Imán', icon: ICON('iman'), max: 10, s: { magnet: 0.3 }, fmt: (v) => pct(v.magnet) + ' de radio de recogida',
      top: { magnetAll: 1 }, topT: 'Recoges todo lo que hay en el suelo, a cualquier distancia.',
      desc: 'Atraes la experiencia y los objetos desde más lejos.' },
    // Síntesis (regeneración de vida): cura sola, poco a poco. +0,5 de vida por segundo por nivel, hasta el 50 (+25 por
    // segundo). Diseño: un orbe verde con una cruz, un anillo y destellos
    regeneracion: { name: 'Regeneración', tag: 'Síntesis', icon: ICON('regeneracion'), max: 50, s: { regen: 0.5 }, fmt: (v) => num(v.regen) + ' de vida por segundo',
      desc: 'Recuperas vida poco a poco.' },
    // Vitalidad: más vida máxima (y se cura lo que sube). +10 % por nivel, hasta el 50 (+500 %: seis veces la vida).
    // Diseño: un corazón rojo brillante
    vitalidad: { name: 'Vitalidad', tag: 'Vitalidad', icon: ICON('vitalidad'), max: 50, s: { hpPct: 0.1 }, fmt: (v) => pct(v.hpPct) + ' de vida máxima',
      desc: 'Aguantas más: tu vida máxima sube.' },
    // Aprendizaje: más experiencia (se sube de nivel antes). +10 % por nivel, hasta el 20 (+200 %: el triple). Diseño:
    // un cerebro rosa
    aprendizaje: { name: 'Sabelotodo', tag: 'Aprendizaje', icon: ICON('aprendizaje'), max: 20, s: { xp: 0.1 }, fmt: (v) => pct(v.xp) + ' de experiencia',
      desc: 'Ganas más experiencia y subes de nivel antes.' },
    // Coraza (armadura): defensa (reduce el daño de cada golpe recibido: armadura / (armadura + 15); con 10, un 40 %).
    // +2 por nivel, hasta el 30 (+60: −80 % de daño recibido; más, y sería invulnerable). Diseño: una armadura plateada
    // con ribetes dorados
    armadura: { name: 'Armadura', tag: 'Coraza', icon: ICON('armadura'), max: 30, s: { armor: 2 }, fmt: (v) => num(v.armor) + ' de armadura',
      desc: 'Recibes menos daño de cada golpe.' },
    // Velocidad de cast: las técnicas se lanzan más a menudo (recarga ÷ (1 + casteo)). +20 % por
    // nivel, hasta el 50 (+1000 %: recargas 11 veces más cortas; el Rasen Shuriken, de 1,2 s a 0,11): su tope, el de
    // velocidad. (Del 21-11-2026 fue un rato sin límite, +10 % por nivel; y antes, cada nivel algo menos.) Diseño: un
    // reloj de arena dorado
    casteo: { name: 'Manos ágiles', tag: 'Velocidad de cast', icon: ICON('casteo'), max: 50, s: { cast: 0.2 }, fmt: (v) => pct(v.cast) + ' de velocidad de casteo',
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
  // (Frenesí con la Potencia: +7 % y +10 %, +17 %). Al nivel máximo dejan de salir.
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
  SS.TEC_PASIVAS = {
    impulso: { name: 'Impulso', tag: 'Movilidad', color: '#3ecf5a', icon: TICON('impulso'), s: { spd: 0.05 }, fmt: (v) => sgn(v.spd) + ' de velocidad de movimiento',
      desc: 'Aumenta la velocidad de movimiento del personaje, permitiéndole desplazarse y esquivar enemigos con mayor facilidad.' },
    robustez: { name: 'Robustez', tag: 'Resistencia', color: '#3a8dff', icon: TICON('robustez'), s: { dmgIn: 0.04 }, fmt: (v) => sgn(v.dmgIn, true) + ' de daño recibido',
      desc: 'Fortalece la resistencia del personaje, reduciendo porcentualmente el daño recibido por cualquier ataque enemigo.' },
    concentracion: { name: 'Concentración', tag: 'Potencia mágica', color: '#a24dff', icon: TICON('concentracion'), s: { matk: 0.07 }, fmt: (v) => sgn(v.matk) + ' de Ataque Mágico',
      desc: 'Permite al personaje concentrar su energía interior, aumentando la potencia de todas sus técnicas de categoría Mágica.' },
    frenesi: { name: 'Frenesí', tag: 'Potencia física', color: '#e8323a', icon: TICON('frenesi'), s: { atk: 0.07 }, fmt: (v) => sgn(v.atk) + ' de Ataque',
      desc: 'Desata la fuerza corporal y el instinto de combate del personaje, aumentando la potencia de todas sus técnicas de categoría Física.' },
  };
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
