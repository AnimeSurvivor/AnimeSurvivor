/* Anime Survivor — Desafío semanal (10-12-2026, a petición, con la captura de otro juego: «Desafío semanal»).
   Cada semana, todos juegan la misma partida: el mismo personaje prestado (sin mejoras), el mismo mapa (toda la
   partida, sin cambiar cada 5 minutos, y con la misma semilla) y las mismas condiciones (un clima y una regla).
   - La semana va de lunes a domingo, con el reloj del dispositivo (como las misiones diarias y la Tienda de
     pergaminos): cambia el lunes a las 0:00. Lo de cada semana sale de su fecha como semilla (SS.desafioSemana), así que
     es igual para todos los que tengan el mismo juego, sin servidor.
   - Un solo intento por semana y cuenta: se gasta al empezar, aunque se abandone la partida o se cierre el juego
     (Save.desafioEmpezar, js/save.js).
   - Premio (SS.DESAFIO.premio): al aguantar SS.DESAFIO.meta segundos, en ese momento (se guarda ya), una vez por
     semana. La partida sigue hasta caer, como siempre, y da lo de siempre (ShuriKoins, llaves que caen, misiones).
   - Personaje prestado: el de la semana, aunque no se tenga, «sin mejoras»: sin su Entrenamiento (mejoras, Movimiento
     Inicial, Mil Técnicas, objetos), sin rango, sin la voluntad de un Sello (la innata, sí), sin Fūinjutsu y sin las
     técnicas de pergamino; empieza con su técnica gratis (Save.freeStart). Su pasiva, que es suya, sí la tiene.
   - Ranking: Récords → «Desafío semanal», con las partidas del desafío de esta semana de las cuentas de este dispositivo
     (las partidas del desafío no salen en los rankings normales).
   Lo hace js/game.js (cfg.reto: mapa, clima y regla), js/save.js (intento, premio y resultado) y js/ui.js (la ventana
   del desafío, el botón de la barra superior y el ranking). */
(function () {
  'use strict';
  const SS = window.SS;

  // meta: los segundos que hay que aguantar para el premio · premio: las llaves que da ({ llave: cuántas })
  // (10 minutos: elección de Claude, el usuario solo pidió el premio)
  SS.DESAFIO = { meta: 600, premio: { legendaria: 10 } };

  // Climas: toda la partida, los golpes de sus tipos (los tuyos y los de los enemigos) hacen CLIMA_MUL.up más de daño, y
  // los de los demás tipos, CLIMA_MUL.down menos. Lo que no tiene tipo (el Sello explosivo, Nero, la lava, el jefe
  // final), igual. Entre los cinco están los 11 tipos (SS.TIPOS)
  SS.CLIMA_MUL = { up: 1.3, down: 0.8 };
  // (desc: lo que se ve en la ventana del desafío, entero, para poder traducirlo)
  SS.CLIMAS = {
    arena: { name: 'Tormenta de arena', color: '#e0a860', tipos: ['tierra', 'fisico'], desc: 'Hay tormenta de arena toda la partida: los golpes de Tierra y Normal, los tuyos y los de los enemigos, hacen un 30 % más de daño, y los de los demás tipos, un 20 % menos.' },
    calor: { name: 'Ola de calor', color: '#ff7a3a', tipos: ['fuego', 'luz'], desc: 'Hay una ola de calor toda la partida: los golpes de Fuego y Luz, los tuyos y los de los enemigos, hacen un 30 % más de daño, y los de los demás tipos, un 20 % menos.' },
    tormenta: { name: 'Tormenta eléctrica', color: '#ffd84a', tipos: ['electrico', 'viento'], desc: 'Hay tormenta eléctrica toda la partida: los golpes Eléctricos y de Viento, los tuyos y los de los enemigos, hacen un 30 % más de daño, y los de los demás tipos, un 20 % menos.' },
    diluvio: { name: 'Diluvio', color: '#4ac0ff', tipos: ['agua', 'natural'], desc: 'Diluvia toda la partida: los golpes de Agua y Natural, los tuyos y los de los enemigos, hacen un 30 % más de daño, y los de los demás tipos, un 20 % menos.' },
    eclipse: { name: 'Eclipse', color: '#c08aff', tipos: ['oscuro', 'fantasmal', 'psiquico'], desc: 'Hay un eclipse toda la partida: los golpes Oscuros, Fantasmales y Psíquicos, los tuyos y los de los enemigos, hacen un 30 % más de daño, y los de los demás tipos, un 20 % menos.' },
  };
  // el multiplicador de un golpe de tipo tp con el clima C
  SS.climaMul = (C, tp) => (!C || !tp ? 1 : C.tipos.includes(tp) ? SS.CLIMA_MUL.up : SS.CLIMA_MUL.down);

  // Reglas: una por semana, además del clima. desc: lo que se ve en la ventana del desafío. (noDark: no sale si el mapa
  // de la semana ya es oscuro)
  SS.REGLAS = {
    sinObjetos: { name: 'Sin reliquias', // (hasta el 16-12-2026, «Sin objetos»: ahora se llaman reliquias)
      desc: 'Los jefes de las grietas no dan habilidades especiales: en su lugar, una bolsa de ShuriKoins.' },
    horda: { name: 'Horda', desc: 'Salen un 50 % más de enemigos.', spawn: 1.5 },
    noche: { name: 'Noche cerrada', desc: 'El mapa está a oscuras: solo ves bien lo que ilumina tu personaje.', noDark: true },
    sinCura: { name: 'Sin curación', desc: 'Nada te cura: ni el ramen, ni las baldosas de curación, ni la regeneración.' },
    veloces: { name: 'Enemigos veloces', desc: 'Los enemigos se mueven un 25 % más rápido.', foeSpd: 1.25 },
    cristal: { name: 'Cañón de cristal', desc: 'Haces un 50 % más de daño, pero tienes la mitad de vida.', dmg: 1.5, hp: 0.5 },
    elites: { name: 'Élites', desc: 'Salen el triple de enemigos élite.', elite: 3 },
  };

  // ---------- La semana ----------
  // el lunes (0:00, hora del dispositivo) de la semana de la fecha d · su clave ('2026-12-07') · cuándo cambia (el
  // lunes siguiente, en ms)
  const monday = (d = new Date()) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return t; };
  const keyOf = (t) => t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  SS.desafioKey = (d) => keyOf(monday(d));
  SS.desafioNext = () => { const t = monday(); t.setDate(t.getDate() + 7); return t.getTime(); };
  // los que pueden salir: los que tienen hoja de animación (se juegan con ella) y alguna técnica de su tipo que salga en
  // partida, en el orden de la Colección (sin mirar nada de la cuenta: tiene que salir lo mismo en todos los dispositivos)
  const sheetOk = (id) => { const sh = SS.CHARS[id] && SS.CHARS[id].sheet; return !!(sh && ((sh.anims && sh.anims.idle) || (sh.dirAnims && sh.dirAnims.idle)) && SS.CHAR_SHEETS && SS.CHAR_SHEETS[id]); };
  const charOk = (id) => sheetOk(id) && SS.jutsuReady && (SS.GENERIC_JUTSU || []).some((j) => SS.jutsuReady(j) && SS.jutsuFitsTipo(SS.CHARS[id], j));
  // un número de 32 bits de un texto, bien mezclado (strHash y una vuelta de rng)
  const mix = (str) => Math.floor(SS.PX.rng(SS.PX.strHash(str))() * 4294967296);
  // El personaje de la semana k: el que saca la puntuación más baja con la semana (mix de la semana y su id). Así, si se
  // añaden personajes al juego, el de esta semana solo cambia si el nuevo le gana (y no todos los de después, como pasaría
  // eligiéndolo por su sitio en la lista). Sin el de la semana anterior (not), para que no repita
  function charOf(k, list, not) {
    let best = null, bv = Infinity;
    for (const id of list) { if (id === not && list.length > 1) continue; const v = mix('desafio:' + k + ':' + id); if (v < bv) { bv = v; best = id; } }
    return best;
  }
  // el número de la semana del lunes t (0, la del 05-01-2026), con las fechas en UTC para que el cambio de hora no lo mueva
  const weekNo = (t) => Math.round((Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2026, 0, 5)) / (7 * 864e5));
  const pos = (n, len) => ((n % len) + len) % len;
  let cache = null;
  // El desafío de la semana de hoy: { semana (su clave), char, mapa (índice de SS.TERRAINS), clima, regla (ids), seed,
  // fin (cuándo cambia, ms) }. null si no hay ningún personaje que pueda salir.
  // El mapa, el clima y la regla van rotando semana a semana (de uno en uno, de dos en dos y de tres en tres): en 6
  // semanas salen todos los mapas, en 5 todos los climas y en 7 todas las reglas, y no se repite la misma combinación en
  // 210 semanas. (La regla Noche cerrada no sale en un mapa que ya es oscuro: entonces, la siguiente)
  SS.desafioSemana = () => {
    const mon = monday(), k = keyOf(mon);
    if (cache && cache.semana === k) return cache;
    const list = (SS.CHAR_ORDER || Object.keys(SS.CHARS)).filter(charOk);
    if (!list.length) return null;
    const prev = new Date(mon); prev.setDate(prev.getDate() - 7);
    const char = charOf(k, list, charOf(keyOf(prev), list));
    const n = weekNo(mon);
    const mapa = pos(n, SS.TERRAINS.length), T = SS.TERRAINS[mapa];
    const climas = Object.keys(SS.CLIMAS), clima = climas[pos(n * 2, climas.length)];
    const dark = !!(SS.Terrain && SS.Terrain.MAPS && SS.Terrain.MAPS[T.biome] && SS.Terrain.MAPS[T.biome].dark);
    const reglas = Object.keys(SS.REGLAS);
    let g = pos(n * 3, reglas.length);
    if (dark && SS.REGLAS[reglas[g]].noDark) g = pos(g + 1, reglas.length);
    const seed = mix('desafio:' + k + ':mapa') % 1e9;
    cache = { semana: k, char, mapa, clima, regla: reglas[g], seed, fin: SS.desafioNext() };
    return cache;
  };
})();
