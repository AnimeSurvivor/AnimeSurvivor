/* Anime Survivor — progresión: entrenamiento, rangos, logros y rangos de misión (las cajas de la Tienda: js/data/shop.js) */
(function () {
  'use strict';
  const SS = window.SS;

  // Mejoras del Entrenamiento (desde el 20-11-2026):
  //   - los NIVELES BASE de las habilidades pasivas de la partida (SS.PASSIVES, js/data/jutsus.js): cada nivel comprado
  //     es un nivel con el que esa pasiva ya empieza cada partida (passive: su id; js/game.js → initPlayer la pone en
  //     P.passives, sale en el HUD y al subir de nivel se sigue mejorando desde ahí). Su nombre, su icono y lo que da cada
  //     nivel son los de la pasiva. Hasta TRAIN_MAX niveles base cada una (5 desde el 23-11-2026; del 21 al 23, 2; antes,
  //     10; ver abajo), salvo la Bolsa imantada (IMAN_MAX, 2).
  //     `base`: el precio del
  //     primer nivel, el de la mejora del Entrenamiento a la que sustituye por lo que da cada nivel (Fuerza Ninja, 350 por
  //     un 5 % → Potencia, 700 por un 10 %…); cada nivel siguiente, un 45 % más (trainCost);
  //   - y dos que no son pasivas de la partida: Puntos Vitales (crítico, hasta 5 niveles; del 21 al 23-11-2026, 2; antes,
  //     10) y Estrategia Nara (rebarajados, hasta 5). Desde el 23-11-2026 salen con las demás en «Habilidades pasivas»
  //     (antes, aparte, en «Otras mejoras»). Desde el 09-12-2026 (a petición, con ideas de las mejoras de otro juego),
  //     cinco más que tampoco lo son: Destello Negro (daño de los críticos), Ultra Instinto (esquiva), Codicia de Nami
  //     (ShuriKoins), Mil Técnicas (empezar con 2 habilidades) y Fūinjutsu (sellar habilidades para que no salgan).
  // Las de antes que no eran ninguna pasiva (Fortuna, Voluntad Inquebrantable) se quitaron; las que sí, pasan a su
  // pasiva en js/save.js (migrate), sin perder lo comprado.
  // (Unas horas, los topes fueron los que daban al máximo lo mismo que la mejora de antes: Potencia 5, Agilidad 3…)
  // Equilibrado (21-11-2026): con las pasivas sin límite en partida, los niveles base de todas a la vez se suman mucho
  // (en partidas simuladas, con 3 niveles de cada una, un personaje quieto ya no moría nunca; con 2, aún muere hasta el
  // minuto ~14 y hay que moverse). Ahora, hasta 2 niveles base cada una (y Puntos Vitales, hasta 2: +4 % de crítico);
  // los niveles de más que ya se habían comprado se devuelven en ShuriKoins (js/save.js → migrate). Los precios no cambian.
  // Desde el 23-11-2026, otra vez hasta 5 niveles base cada una (y Puntos Vitales, hasta 5: +10 % de crítico), menos la
  // Bolsa imantada, que sigue en 2. Cada nivel sigue costando un 45 % más que el anterior (Potencia: 700, 1.020, 1.470,
  // 2.130 y 3.090).
  // Desde el 16-12-2026 (a petición, con dos capturas de las mejoras del otro juego: «pongas los valores parecidos, que
  // no sea con porcentajes»), estas ocho ya NO son los niveles base de las pasivas de la partida: cada nivel suma lo
  // suyo (s), pequeño, como allí (Vitalidad +3 de vida, Fuerza +1,5 % de daño, Rapidez +1,5 % de velocidad, Reflejos
  // −1 % de recarga, Coraza +0,75 % de defensa, Síntesis +0,1 de vida por segundo, Imán +12 % de recogida, Sabiduría +2 %
  // de experiencia), y la partida empieza sin ninguna pasiva (las de las cartas, con lo de siempre: SS.PASSIVES). La
  // vida, en puntos (s.hp, que va antes de los porcentajes: js/game.js → recalc), no en %. Mismos ids, nombres, iconos,
  // niveles y precios: lo ya comprado se queda. (Hasta entonces, cada nivel era un nivel de la pasiva: +10 % de vida, +10 %
  // de potencia, +20 % de velocidad de casteo…)
  const TRAIN_MAX = 5, IMAN_MAX = 2;
  const PASSIVE_TRAINING = [
    ['potencia', TRAIN_MAX, 700, { dmg: 0.015 }, '+1,5% de daño por nivel'],
    ['velocidad', TRAIN_MAX, 800, { spd: 0.015 }, '+1,5% de velocidad por nivel'],
    ['iman', IMAN_MAX, 750, { magnet: 0.12 }, '+12% de radio de recogida por nivel'],
    ['regeneracion', TRAIN_MAX, 880, { regen: 0.1 }, '+0,1 de vida por segundo por nivel'],
    ['vitalidad', TRAIN_MAX, 500, { hp: 3 }, '+3 de vida por nivel'],
    ['aprendizaje', TRAIN_MAX, 700, { xp: 0.02 }, '+2% de experiencia por nivel'],
    // (la Coraza de allí, +0,75 % de defensa: aquí, un 0,75 % menos de daño en cada golpe, después de la armadura: dmgIn)
    ['armadura', TRAIN_MAX, 800, { dmgIn: 0.0075 }, '−0,75% de daño recibido por nivel'],
    // (los Reflejos de allí, −1 % de recarga: cdr, como el de los Seis Ojos)
    ['casteo', TRAIN_MAX, 1650, { cdr: 0.01 }, '−1% de recarga por nivel'],
  ];
  SS.TRAINING = PASSIVE_TRAINING.filter(([id]) => SS.PASSIVES[id]).map(([id, max, base, s, desc]) => {
    const p = SS.PASSIVES[id];
    return { id, name: p.name, desc, max, base, s, icon: 'p_' + id };
  }).concat([
    // (Puntos Vitales y Destello Negro, desde el 16-12-2026, como el Golpe Crítico y el Crítico Potente de las capturas:
    // +1 % de crítico y +5 % de daño de los críticos por nivel; antes, +2 % y +10 %)
    { id: 'crit', name: 'Puntos Vitales', desc: '+1% crítico', max: TRAIN_MAX, base: 450, s: { crit: 0.01 }, icon: 'i_vital' }, // (su icono, el Rinnegan del usuario desde el 07-12-2026; antes, un Sharingan pixelado)
    // Destello Negro (09-12-2026, a petición, idea del «Crítico Potente» de otro juego; el Kokusen de Jujutsu Kaisen):
    // los críticos hacen más daño. Sin él, ×1,5; +5 % por nivel (hasta el 16-12-2026, +10 %), hasta ×1,75 (js/game.js → hitEnemy)
    { id: 'critdmg', name: 'Destello Negro', desc: '+5% de daño de los críticos', max: TRAIN_MAX, base: 650, s: { critDmg: 0.05 }, icon: 'i_destello' },
    // Ultra Instinto (09-12-2026, idea de los «Reflejos»): esquivas golpes. +2 % por nivel, hasta un 10 %: el golpe no
    // hace daño y salta «¡Esquiva!» (js/game.js → hurtPlayer). Los golpes mortales del jefe final no se esquivan
    { id: 'esquiva', name: 'Ultra Instinto', desc: '+2% de esquivar un golpe', max: TRAIN_MAX, base: 900, s: { dodge: 0.02 }, icon: 'i_instinto' },
    // Codicia de Nami (09-12-2026, idea de la «Fortuna»): +8 % de ShuriKoins al acabar la partida por nivel, hasta un
    // 40 % (js/game.js → endRun; en el resumen, aparte). (La Fortuna de antes del 20-11-2026 era otra cosa, la suerte)
    { id: 'fortuna', name: 'Codicia de Nami', desc: '+8% de ShuriKoins por partida', max: TRAIN_MAX, base: 600, s: { fortuna: 0.08 }, icon: 'i_fortuna' },
    // Cerrajero (16-12-2026, a petición: «una nueva pasiva llamada Cerrajero de 5 niveles de +X % de obtención de
    // llaves», justo después de Codicia de Nami): las llaves de la Tienda caen más a menudo en la partida, un 10 % más
    // por nivel, hasta un 50 % (de cada fuente de SS.KEY_DROPS: jefes, cofres, cofres malditos y élites; js/game.js → rollKey).
    // No toca la llave única de llegar al minuto 30, que es fija. El 10 % y el precio son de Claude. Su icono, dos llaves
    // cruzadas (la legendaria y la rara de la Tienda), provisional
    { id: 'llaves', name: 'Cerrajero', desc: '+10% de obtención de llaves', max: TRAIN_MAX, base: 1000, s: { llaves: 0.1 }, icon: 'i_cerrajero' },
    { id: 'reroll', name: 'Estrategia Nara', desc: '+1 rebarajado por partida', max: 5, base: 1500, s: { reroll: 1 }, icon: 'i_dice' },
    // Mil Técnicas (09-12-2026, idea del «Repertorio»; Kakashi, el ninja que copia mil técnicas): empieza la partida con
    // 2 habilidades, la inicial y otra de las suyas al azar que no esté sellada (js/game.js → initPlayer)
    { id: 'repertorio', name: 'Mil Técnicas', desc: 'Empiezas la partida con 2 habilidades', max: 1, base: 3000, icon: 'i_miltecnicas' },
    // Movimiento Inicial (08-12-2026, a petición): una sola mejora (un nivel) que deja elegir con qué habilidad empieza la
    // partida entre todas las que puede usar el personaje (sin ella, la básica de su ficha: Save.startTechs, js/save.js).
    // Va aparte, arriba de la pestaña Pasivas (pick), con el icono de las habilidades. Sustituye a comprar cada técnica
    // inicial por START_COST
    { id: 'inicial', name: 'Movimiento Inicial', desc: 'Elige con qué habilidad empiezas la partida', max: 1, base: 2000, pick: true, icon: 'i_habilidades' },
    // Segundo movimiento inicial (10-12-2026, a petición, con la del otro juego): con Mil Técnicas (need), elige cuál es
    // la segunda habilidad con la que empieza en vez de que salga al azar. Va aparte, debajo del Movimiento Inicial
    // (pick2), como él: los iconos de sus habilidades (menos la primera y las selladas). Se guarda en su ficha
    // (d.chars[id].second; Save.secondTech) y la partida la recibe con la primera (cfg.loadout)
    { id: 'segundo', name: 'Segundo movimiento inicial', desc: 'Eliges el segundo ataque con el que empiezas (necesita Mil Técnicas)', max: 1, base: 2500, pick2: true, need: 'repertorio', icon: 'i_segundo' },
    // Fūinjutsu (09-12-2026, idea del «Veto»): cada nivel sella una habilidad del personaje, que ya no sale en las
    // cartas al subir de nivel (js/game.js → choices). Va aparte (seal), con los iconos de
    // sus habilidades para elegir cuáles: se guardan en su ficha (d.chars[id].veto, js/save.js → Save.sealed). Desde el
    // 16-12-2026 (a petición), entre el Segundo movimiento inicial y el Objeto inicial
    { id: 'veto', name: 'Fūinjutsu', desc: 'Sella 1 habilidad por nivel: no te sale en las cartas', max: TRAIN_MAX, base: 800, seal: true, icon: 'i_fuin' },
    // Objeto inicial (10-12-2026, a petición): empieza la partida con uno de los objetos comprados en la Tienda (las
    // habilidades especiales de los jefes de las grietas: SS.OBJ_* en js/data/shop.js) ya puesto, como si se lo hubiera
    // ganado a un jefe. Cada partida que empieza con él gasta uno (Save.useStartObj, al empezarla). Va aparte (obj), con
    // los objetos que tienes para elegir cuál (d.chars[id].objeto)
    // (desde el 16-12-2026, los objetos se llaman reliquias, a petición: «los objetos ahora pasarán a llamarse reliquias…
    // En el menú de entrenamiento cambia por tanto, el nombre de Objeto Inicial por Reliquia Inicial, y así con todos».
    // Los ids, objeto, objeto2 y objeto3, siguen igual: son los de las partidas guardadas)
    { id: 'objeto', name: 'Reliquia inicial', desc: 'Empiezas con la reliquia que elijas (se gasta una)', max: 1, base: 2000, obj: true, icon: 'i_objeto' },
    // Segundo y Tercer objeto (10-12-2026, a petición): un hueco más cada uno para llevar objetos (habilidades
    // especiales) en la partida. No se elige ningún objeto ni se empieza con él: solo se desbloquea el hueco, y se llena
    // con lo que le toque durante la partida (los de los jefes de las grietas: js/game.js → grantSpecial, P.slots). Van
    // aparte (extra), debajo del Objeto inicial, con el mismo icono, la mochila. El tercero necesita el segundo (need).
    // Precios de Claude (una partida entera da unos 4.000-5.000 ShuriKoins). (Unos minutos, en el primer borrador, cada
    // uno daba al empezar un objeto al azar: Sergio lo cambió por los huecos). Desde el 12-12-2026, con el tope de la
    // dificultad (js/data/dificultad.js → objetos): en Normal no sirven, el Segundo vale en Difícil y en Pesadilla, y el
    // Tercero solo en Pesadilla. (Desde el 16-12-2026, lo que hacen, más corto, para que quepa en dos líneas de su
    // tarjeta, del tamaño de las demás: «Solo hace que puedas llevar un segundo o tercer objeto más en partida»)
    { id: 'objeto2', name: 'Segunda reliquia', desc: '+1 reliquia en partida (Difícil y Pesadilla)', max: 1, base: 3000, extra: true, icon: 'i_objeto' },
    { id: 'objeto3', name: 'Tercera reliquia', desc: '+1 reliquia en partida (solo en Pesadilla)', max: 1, base: 5000, extra: true, need: 'objeto2', icon: 'i_objeto' },
  ]);
  // las que van aparte, cada una en su apartado, y no en la rejilla de las mejoras (js/ui.js → trRender)
  SS.trainApart = (t) => !!(t.pick || t.pick2 || t.seal || t.obj || t.extra);
  // cuántos huecos de objeto más tiene en la partida (los del Segundo y el Tercer objeto) con el entrenamiento tr (su ficha)
  SS.extraObjs = (tr) => SS.TRAINING.filter((t) => t.extra && tr && tr[t.id] > 0).length;
  SS.trainCost = (t, lvl) => Math.round(t.base * Math.pow(1.45, lvl) / 10) * 10;
  // Las habilidades que le pueden salir a un personaje en las cartas de la partida (las de su `pool` y las demás de su
  // tipo: las mismas que ofrece js/game.js → choices). Son las que se pueden sellar con el Fūinjutsu
  SS.charPool = (id) => {
    const ch = SS.CHARS[id]; if (!ch) return [];
    const fits = (j) => SS.jutsuReady(j) && (!SS.jutsuFits || SS.jutsuFits(ch, j));
    return (ch.pool || []).filter(fits).concat((SS.GENERIC_JUTSU || []).filter(fits)).filter((j, i, a) => a.indexOf(j) === i);
  };
  // las selladas de la ficha c del personaje id (la de la cuenta, d.chars[id]): las de c.veto que le pueden salir, hasta
  // tantas como niveles de Fūinjutsu tenga
  SS.sealedOf = (c, id) => {
    const n = (c && c.training && c.training.veto) || 0; if (!n || !Array.isArray(c.veto)) return [];
    const pool = SS.charPool(id);
    return c.veto.filter((j) => pool.includes(j)).slice(0, n);
  };
  // El Entrenamiento es de cada personaje (desde el 18-11-2026): sus mejoras (TRAINING) y su técnica inicial se guardan
  // en su ficha (js/save.js) y solo cuentan en sus partidas. Técnica inicial: la habilidad activa con la que empieza la
  // partida. Gratis, la de su ficha (`start` en js/data/characters.js: Naruto, el Rasen Shuriken) o, si no tiene,
  // START_JUTSU. Desde el 08-12-2026, con el Movimiento Inicial (arriba) se elige cualquiera de las suyas; hasta entonces
  // cada una se compraba por START_COST ShuriKoins (que se sigue usando para devolver las de técnicas retiradas).
  SS.START_JUTSU = 'bijudama';
  SS.START_COST = 1000;

  SS.RANKS = ['Estudiante', 'Genin', 'Chūnin', 'Jōnin', 'ANBU', 'Kage'];
  SS.rankCost = (rarity, rank) => Math.round((800 + rarity * 700) * Math.pow(2, rank) / 10) * 10;
  SS.RANK_BONUS = 0.07; // +7% vida, Ataque y Ataque Mágico por rango (hasta el 11-12-2026, vida y daño)

  // Premios: ShuriKoins (ryo) y llaves de la Tienda (llaves: { llave: cuántas }, ver SS.KEYS en js/data/shop.js). Hasta
  // el 01-12-2026 daban tickets de invocación (tk) en vez de llaves; los ya reclamados siguen reclamados.
  SS.ACHIEVEMENTS = [
    { id: 'k1', name: 'Genin en prácticas', desc: 'Derrota a 500 enemigos', stat: 'kills', n: 500, ryo: 1000, llaves: { normal: 1 } },
    { id: 'k2', name: 'Ninja de élite', desc: 'Derrota a 5.000 enemigos', stat: 'kills', n: 5000, ryo: 5000, llaves: { rara: 1 } },
    { id: 'k3', name: 'Ejército de un solo hombre', desc: 'Derrota a 25.000 enemigos', stat: 'kills', n: 25000, ryo: 15000, llaves: { legendaria: 1 } },
    { id: 'b1', name: 'Cazador de renegados', desc: 'Derrota a 3 jefes', stat: 'bossKills', n: 3, ryo: 1500, llaves: { normal: 2 } },
    { id: 'b2', name: 'Libro Bingo', desc: 'Derrota a 25 jefes', stat: 'bossKills', n: 25, ryo: 8000, llaves: { rara: 2 } },
    // aguantar 30 minutos (hasta que llega el jefe final): stat cleared, las partidas en que se ha hecho. (Hasta el
    // 29-11-2026 eran uno por territorio y cleared, el último completado: ver _retirado/territorios/. Se quedan sus
    // ids y sus premios, así los ya reclamados siguen reclamados)
    { id: 'l1', name: 'Hasta el final', desc: 'Aguanta 30 minutos en una partida', stat: 'cleared', n: 1, ryo: 3000, llaves: { rara: 1 } },
    { id: 'l2', name: 'Superviviente', desc: 'Aguanta 30 minutos en 2 partidas', stat: 'cleared', n: 2, ryo: 5000, llaves: { rara: 2 } },
    { id: 'l3', name: 'Voluntad de fuego', desc: 'Aguanta 30 minutos en 3 partidas', stat: 'cleared', n: 3, ryo: 8000, llaves: { legendaria: 1 } },
    { id: 'l4', name: 'Inquebrantable', desc: 'Aguanta 30 minutos en 5 partidas', stat: 'cleared', n: 5, ryo: 12000, llaves: { legendaria: 1 } },
    { id: 'l5', name: 'Leyenda viviente', desc: 'Aguanta 30 minutos en 10 partidas', stat: 'cleared', n: 10, ryo: 18000, llaves: { legendaria: 2 } },
    { id: 'l6', name: 'Inmortal', desc: 'Aguanta 30 minutos en 20 partidas', stat: 'cleared', n: 20, ryo: 30000, llaves: { unica: 1 } },
    { id: 'r1', name: 'Viajero dimensional', desc: 'Entra en una grieta dimensional', stat: 'riftsEntered', n: 1, ryo: 800, llaves: { normal: 1 } },
    { id: 'r2', name: 'Señor de las dimensiones', desc: 'Derrota a 10 jefes dimensionales', stat: 'riftWins', n: 10, ryo: 8000, llaves: { rara: 2 } },
    // (pulls: las cajas abiertas; hasta el 01-12-2026, las invocaciones, que se llamaban «¡Kuchiyose!» y «Contrato con los sapos»)
    { id: 'g1', name: 'Primeras cajas', desc: 'Abre 10 cajas', stat: 'pulls', n: 10, ryo: 1500, llaves: { normal: 2 } },
    { id: 'g2', name: 'Cazatesoros', desc: 'Abre 100 cajas', stat: 'pulls', n: 100, ryo: 10000, llaves: { legendaria: 1 } },
    { id: 'c1', name: 'Equipo 7', desc: 'Reúne 4 ninjas en tu colección', stat: 'chars', n: 4, ryo: 2000, llaves: { normal: 2 } },
    { id: 'c2', name: 'Los Once de Konoha', desc: 'Reúne 10 ninjas en tu colección', stat: 'chars', n: 10, ryo: 10000, llaves: { rara: 2 } },
    { id: 'c3', name: 'Colección completa', desc: SS.CHAR_ORDER.length > 1 ? 'Reúne a los ' + SS.CHAR_ORDER.length + ' personajes' : 'Reúne a todos los personajes', stat: 'chars', n: Math.max(1, SS.CHAR_ORDER.length), ryo: 25000, llaves: { unica: 1 } },
    { id: 'v1', name: 'Nivel Kage', desc: 'Alcanza el nivel 30 en una partida', stat: 'bestLevel', n: 30, ryo: 3000, llaves: { rara: 1 } },
  ];

  // Rangos de misión (estilo mesa de misiones del Hokage); llaves: las de su premio (hasta el 01-12-2026, tickets: tk)
  SS.MISSION_RANKS = [
    { id: 'D', color: '#9adf8a', ryo: 400, llaves: {} },
    { id: 'C', color: '#6ab8ff', ryo: 800, llaves: { normal: 1 } },
    { id: 'B', color: '#c08aff', ryo: 1500, llaves: { normal: 2 } },
    { id: 'A', color: '#ffc531', ryo: 3000, llaves: { rara: 1 } },
    { id: 'S', color: '#ff5a5a', ryo: 6000, llaves: { legendaria: 1 } },
  ];
  // (La Invocación, SS.GACHA, SS.gachaPool y SS.gachaOdds, se quitó el 01-12-2026: ahora los personajes salen de las
  // cajas de la Tienda, js/data/shop.js. Su código está en _retirado/invocacion/)
})();
