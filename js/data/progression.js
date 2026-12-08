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
  //     (antes, aparte, en «Otras mejoras»).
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
  const TRAIN_MAX = 5, IMAN_MAX = 2;
  const PASSIVE_TRAINING = [['potencia', TRAIN_MAX, 700], ['velocidad', TRAIN_MAX, 800], ['iman', IMAN_MAX, 750], ['regeneracion', TRAIN_MAX, 880], ['vitalidad', TRAIN_MAX, 500], ['aprendizaje', TRAIN_MAX, 700], ['armadura', TRAIN_MAX, 800], ['casteo', TRAIN_MAX, 1650]];
  SS.TRAINING = PASSIVE_TRAINING.filter(([id]) => SS.PASSIVES[id]).map(([id, max, base]) => {
    const p = SS.PASSIVES[id];
    return { id, passive: id, name: p.name, desc: p.fmt(p.at ? p.at(1) : p.s) + ' por nivel', max: Math.min(max, p.max), base, icon: 'p_' + id };
  }).concat([
    { id: 'crit', name: 'Puntos Vitales', desc: '+2% crítico', max: TRAIN_MAX, base: 450, s: { crit: 0.02 }, icon: 'i_vital' }, // (su icono, el Rinnegan del usuario desde el 07-12-2026; antes, un Sharingan pixelado)
    { id: 'reroll', name: 'Estrategia Nara', desc: '+1 rebarajado por partida', max: 5, base: 1500, s: { reroll: 1 }, icon: 'i_dice' },
    // Movimiento Inicial (08-12-2026, a petición): una sola mejora (un nivel) que deja elegir con qué habilidad empieza la
    // partida entre todas las que puede usar el personaje (sin ella, la básica de su ficha: Save.startTechs, js/save.js).
    // Va aparte, arriba de la pestaña Pasivas (pick), con el icono de las habilidades. Sustituye a comprar cada técnica
    // inicial por START_COST
    { id: 'inicial', name: 'Movimiento Inicial', desc: 'Elige con qué habilidad empiezas la partida', max: 1, base: 2000, pick: true, icon: 'i_habilidades' },
  ]);
  SS.trainCost = (t, lvl) => Math.round(t.base * Math.pow(1.45, lvl) / 10) * 10;
  // El Entrenamiento es de cada personaje (desde el 18-11-2026): sus mejoras (TRAINING) y su técnica inicial se guardan
  // en su ficha (js/save.js) y solo cuentan en sus partidas. Técnica inicial: la habilidad activa con la que empieza la
  // partida. Gratis, la de su ficha (`start` en js/data/characters.js: Naruto, el Rasen Shuriken) o, si no tiene,
  // START_JUTSU. Desde el 08-12-2026, con el Movimiento Inicial (arriba) se elige cualquiera de las suyas; hasta entonces
  // cada una se compraba por START_COST ShuriKoins (que se sigue usando para devolver las de técnicas retiradas).
  SS.START_JUTSU = 'bijudama';
  SS.START_COST = 1000;

  SS.RANKS = ['Estudiante', 'Genin', 'Chūnin', 'Jōnin', 'ANBU', 'Kage'];
  SS.rankCost = (rarity, rank) => Math.round((800 + rarity * 700) * Math.pow(2, rank) / 10) * 10;
  SS.RANK_BONUS = 0.07; // +7% vida y daño por rango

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
