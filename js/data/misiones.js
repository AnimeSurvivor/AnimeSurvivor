/* Anime Survivor — Misiones y Logros (17-12-2026, a petición: «vamos a usar esto para el sistema de misiones y logros»,
   con el diseño de Sergio, «ANIMESURVIVOR — SISTEMA DE MISIONES» y «SISTEMA DE LOGROS», adaptado a lo que hay en el juego)

   Tres apartados en Misiones (js/ui.js → SCREENS.missions):
   - Diarias: 5 cada día, una de cada rango (D, C, B, A y S) y cada una de una categoría distinta (de las 8: MIS_CATS),
     elegidas al azar de la biblioteca (MIS_DIARIAS) sin repetir las del día anterior. Ya no se aceptan: avanzan todas a la
     vez, solas, durante las partidas (y en la Tienda, las de cajas y compras). Al cobrarlas suman a la racha (MIS_RACHAS).
   - Semanales: 10 cada semana (lunes a domingo, como el Desafío semanal): 1 C, 2 B, 4 A y 3 S (MIS_SEMANALES), más una
     especial que cambia cada semana con un premio exclusivo (MIS_ESPECIALES). Hitos de la semana: 5 cobradas, las 10 y
     las 10 más la especial (MIS_SEM_HITOS).
   - Logros: permanentes (LOGROS), 13 categorías (LOGRO_CATS), con rangos D a S; los secretos no dicen qué piden hasta
     conseguirlos. Completar una categoría entera da su título del Perfil (el de Secretos, un marco, y el de Prestigio, un
     fondo: js/data/perfil.js).

   Cómo avanza cada misión: med(R, k) mide lo que una partida aporta (R: su resumen, Save.misResumen en js/save.js, de lo
   que apunta js/game.js) y modo dice cómo se suma: 'sum' (se acumula entre partidas), 'max' (lo mejor de una sola
   partida) o 'set' (cosas distintas: personajes, animes…). ev: misiones de la Tienda ('cajas' o 'compras'), que avanzan
   al abrir cajas o comprar. k: lo que pide la misión (un personaje, un anime, un tipo, una técnica…), de key(cx, rnd);
   sin poder elegirlo (null), esa misión no sale. Las metas de tiempo van en segundos (u: 'min', se ven en minutos).

   «Jugar una partida» es aguantar al menos 1 minuto; «completarla» o «terminarla», acabarla sin abandonar (caer cuenta).
   Las partidas de prueba (enlaces ?jefefinal, ?bolas…) no cuentan.

   Adaptaciones al juego (lo que el diseño pedía y aquí no hay): sin vidas, «sin perder una vida» es «sin bajar de la
   mitad de tu vida» y «sin revivir», «sin comer ramen»; las habilidades son las técnicas (se lanzan solas) y las
   habilidades especiales, las reliquias; los «enemigos especiales», los élite; los objetos comprados en partida, los
   cofres; la «habilidad definitiva», una técnica al nivel máximo (Nv 5); los niveles, multiplicados (con la experiencia
   de ahora se sube muy deprisa; desde el 17-12-2026, algo menos: subir cuesta más cada 10 niveles, ver XP_DECENA en
   game.js); las cajas épica y legendaria, llaves (no hay caja épica: la llave legendaria). */
(function () {
  'use strict';
  const SS = window.SS;
  const N = (n) => Math.round(n).toLocaleString('es-ES');
  const MIN = 60;
  const nomC = (k) => (SS.CHARS[k] ? SS.CHARS[k].short : k);
  const nomA = (k) => { const A = (SS.ANIMES || []).find((x) => x.id === k); return A ? A.name : k; };
  const nomT = (k) => (SS.TIPOS && SS.TIPOS[k] ? SS.TIPOS[k].name : k);
  const nomJ = (k) => (SS.JUTSU && SS.JUTSU[k] ? SS.JUTSU[k].name : k);
  const pick = (a, rnd) => (a && a.length ? a[Math.floor(rnd() * a.length)] : null);
  // «Con quién» (17-12-2026, Sergio: «solo le saldrá la misión de jugar con un personaje en concreto a quienes tengan a
  // ese personaje; si no, la misión será otra, o jugar con un personaje de un tipo en concreto o de una categoría en
  // concreto»): las misiones de un personaje piden uno de los que tienes ('c:id'), un personaje de un tipo que tiene
  // alguno de los tuyos ('t:tipo') o uno de una rareza que tiene alguno de los tuyos ('r:rareza'). (Las guardadas antes,
  // sin prefijo: el id del personaje)
  const RAR_TXT = ['un personaje común', 'un personaje raro', 'un personaje épico', 'un personaje legendario', 'un personaje único'];
  const quien = (k) => { const s = String(k), i = s.indexOf(':'); return i < 0 ? ['c', s] : [s.slice(0, i), s.slice(i + 1)]; };
  const quienTxt = (k) => { const [t, v] = quien(k); return t === 't' ? 'un personaje de tipo ' + nomT(v) : t === 'r' ? RAR_TXT[+v] || RAR_TXT[0] : nomC(v); };
  const quienOk = (R, k) => { const [t, v] = quien(k); return t === 't' ? R.tipos.includes(v) : t === 'r' ? R.rar === +v : R.char === v; };

  // ---------- Rangos y premios ----------
  // dia: el premio de una misión diaria (ryo: ShuriKoins; llaves: { llave: cuántas }); sem: el de una semanal; logro: el de
  // un logro. (Los de las diarias, los de la tabla de Sergio; sus llaves, las que ya daban; las semanales, sus
  // ShuriKoins y las mismas llaves; los logros, sus ShuriKoins y, desde A, una llave)
  SS.MIS_RANGOS = [
    { id: 'D', name: 'Muy fácil', color: '#9adf8a', dia: { ryo: 400, llaves: {} }, sem: { ryo: 1000, llaves: {} }, logro: { ryo: 300, llaves: {} } },
    { id: 'C', name: 'Fácil', color: '#6ab8ff', dia: { ryo: 800, llaves: { normal: 1 } }, sem: { ryo: 1500, llaves: { normal: 1 } }, logro: { ryo: 600, llaves: {} } },
    { id: 'B', name: 'Media', color: '#c08aff', dia: { ryo: 1500, llaves: { normal: 2 } }, sem: { ryo: 2500, llaves: { normal: 2 } }, logro: { ryo: 1200, llaves: {} } },
    { id: 'A', name: 'Difícil', color: '#ffc531', dia: { ryo: 3000, llaves: { rara: 1 } }, sem: { ryo: 4000, llaves: { rara: 1 } }, logro: { ryo: 2500, llaves: { rara: 1 } } },
    { id: 'S', name: 'Muy difícil', color: '#ff5a5a', dia: { ryo: 5000, llaves: { legendaria: 1 } }, sem: { ryo: 6000, llaves: { legendaria: 1 } }, logro: { ryo: 5000, llaves: { legendaria: 1 } } },
  ];
  SS.MIS_RANGO = {}; for (const R of SS.MIS_RANGOS) SS.MIS_RANGO[R.id] = R;

  // ---------- Categorías de las misiones diarias ----------
  SS.MIS_CATS = [
    { id: 'sup', name: 'Supervivencia', color: '#5adf8a' },
    { id: 'eli', name: 'Eliminación', color: '#ff6a5a' },
    { id: 'per', name: 'Personajes', color: '#6ab8ff' },
    { id: 'hab', name: 'Habilidades', color: '#c08aff' },
    { id: 'jef', name: 'Jefes', color: '#ff9a3a' },
    { id: 'tie', name: 'Tienda y economía', color: '#ffd84a' },
    { id: 'pro', name: 'Progreso', color: '#4ad8d0' },
    { id: 'esp', name: 'Especiales', color: '#ff7ad0' },
  ];
  SS.MIS_CAT = {}; for (const C of SS.MIS_CATS) SS.MIS_CAT[C.id] = C;

  // ---------- Lo que se puede pedir (key) ----------
  // cx: lo que se sabe de la cuenta (Save.misCtx): owned (personajes), animes y tipos de esos personajes, habitual (el
  // más jugado), comunes (los suyos comunes o raros), jutsus (técnicas que puede usar alguno de ellos)
  const K = {
    char: (cx, r) => pick(cx.owned, r),
    // (un personaje tuyo, 40 %; uno de un tipo de los tuyos, 30 %; uno de una rareza de las tuyas, 30 %)
    quien: (cx, r) => {
      const ops = [['c', cx.owned, 0.4], ['t', cx.tipos, 0.3], ['r', cx.rarezas || [], 0.3]].filter((o) => o[1].length);
      if (!ops.length) return null;
      let x = r() * ops.reduce((a, o) => a + o[2], 0), o = ops[0];
      for (const q of ops) { if ((x -= q[2]) <= 0) { o = q; break; } }
      return o[0] + ':' + pick(o[1], r);
    },
    // (las de reliquias: si tiene alguna o empieza con una)
    rel: (cx) => (cx.rel ? 'x' : null),
    anime: (cx, r) => pick(cx.animes, r),
    tipo: (cx, r) => pick(cx.tipos, r),
    jutsu: (cx, r) => pick(cx.jutsus, r),
    habitual: (cx) => (cx.owned.length > 1 && cx.habitual ? cx.habitual : null),
    tres: (cx) => (cx.owned.length >= 3 ? 'x' : null),
    dosAnimes: (cx) => (cx.animes.length >= 2 ? 'x' : null),
    comun: (cx) => (cx.comunes.length ? 'x' : null),
  };
  const jug = (R) => (R.jugada ? 1 : 0);

  // ---------- Misiones diarias (8 categorías × D a S) ----------
  // id, cat, r (rango), goal (meta), modo, med(R, k), txt(k, goal), key (de K), ev, u
  SS.MIS_DIARIAS = [
    // A. Supervivencia
    { id: 'sup-d1', cat: 'sup', r: 'D', goal: 3 * MIN, u: 'min', modo: 'max', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en una partida' },
    { id: 'sup-d2', cat: 'sup', r: 'D', goal: 5 * MIN, u: 'min', modo: 'max', med: (R) => R.tMedia, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos sin bajar de la mitad de tu vida' },
    { id: 'sup-c1', cat: 'sup', r: 'C', goal: 6 * MIN, u: 'min', modo: 'max', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con ' + quienTxt(k) },
    { id: 'sup-c2', cat: 'sup', r: 'C', goal: 8 * MIN, u: 'min', modo: 'max', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en una partida' },
    { id: 'sup-b1', cat: 'sup', r: 'B', goal: 10 * MIN, u: 'min', modo: 'max', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con ' + quienTxt(k) },
    { id: 'sup-b2', cat: 'sup', r: 'B', goal: 12 * MIN, u: 'min', modo: 'max', med: (R) => R.tRamen, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos sin comer ramen' },
    { id: 'sup-a1', cat: 'sup', r: 'A', goal: 15 * MIN, u: 'min', modo: 'max', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con ' + quienTxt(k) },
    { id: 'sup-a2', cat: 'sup', r: 'A', goal: 20 * MIN, u: 'min', modo: 'max', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en una partida' },
    { id: 'sup-s1', cat: 'sup', r: 'S', goal: 30 * MIN, u: 'min', modo: 'max', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en una partida' },
    // B. Eliminación
    { id: 'eli-d1', cat: 'eli', r: 'D', goal: 100, modo: 'sum', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos' },
    { id: 'eli-d2', cat: 'eli', r: 'D', goal: 200, modo: 'sum', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos' },
    { id: 'eli-c1', cat: 'eli', r: 'C', goal: 400, modo: 'sum', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos' },
    { id: 'eli-c2', cat: 'eli', r: 'C', goal: 5, modo: 'sum', med: (R) => R.elites, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos élite' },
    { id: 'eli-b1', cat: 'eli', r: 'B', goal: 750, modo: 'max', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos en una partida' },
    { id: 'eli-b2', cat: 'eli', r: 'B', goal: 10, modo: 'sum', med: (R) => R.elites, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos élite' },
    { id: 'eli-a1', cat: 'eli', r: 'A', goal: 1500, modo: 'sum', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos' },
    { id: 'eli-a2', cat: 'eli', r: 'A', goal: 3, modo: 'sum', med: (R) => R.jefes, txt: (k, g) => 'Derrota a ' + g + ' jefes' },
    { id: 'eli-s1', cat: 'eli', r: 'S', goal: 3000, modo: 'max', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos en una partida' },
    // C. Personajes (los personajes, los animes y los tipos, de los que tiene)
    { id: 'per-d1', cat: 'per', r: 'D', goal: 1, modo: 'sum', key: K.anime, med: (R, k) => (R.anime === k ? jug(R) : 0), txt: (k) => 'Juega una partida con un personaje de ' + nomA(k) },
    { id: 'per-d2', cat: 'per', r: 'D', goal: 1, modo: 'sum', key: K.quien, med: (R, k) => (quienOk(R, k) ? jug(R) : 0), txt: (k) => 'Juega una partida con ' + quienTxt(k) },
    { id: 'per-c1', cat: 'per', r: 'C', goal: 6 * MIN, u: 'min', modo: 'max', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con ' + quienTxt(k) },
    { id: 'per-c2', cat: 'per', r: 'C', goal: 300, modo: 'sum', key: K.anime, med: (R, k) => (R.anime === k ? R.kills : 0), txt: (k, g) => 'Elimina ' + N(g) + ' enemigos con personajes de ' + nomA(k) },
    { id: 'per-b1', cat: 'per', r: 'B', goal: 10 * MIN, u: 'min', modo: 'max', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con ' + quienTxt(k) },
    { id: 'per-b2', cat: 'per', r: 'B', goal: 1, modo: 'sum', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.jefes : 0), txt: (k) => 'Derrota a un jefe con ' + quienTxt(k) },
    { id: 'per-a1', cat: 'per', r: 'A', goal: 15 * MIN, u: 'min', modo: 'max', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con ' + quienTxt(k) },
    { id: 'per-a2', cat: 'per', r: 'A', goal: 1000, modo: 'sum', key: K.anime, med: (R, k) => (R.anime === k ? R.kills : 0), txt: (k, g) => 'Elimina ' + N(g) + ' enemigos con personajes de ' + nomA(k) },
    { id: 'per-s1', cat: 'per', r: 'S', goal: 30 * MIN, u: 'min', modo: 'max', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con ' + quienTxt(k) },
    // D. Habilidades (las técnicas; las reliquias, «habilidades especiales»)
    { id: 'hab-d1', cat: 'hab', r: 'D', goal: 100, modo: 'sum', med: (R) => R.casts, txt: (k, g) => 'Lanza ' + N(g) + ' técnicas' },
    { id: 'hab-d2', cat: 'hab', r: 'D', goal: 50, modo: 'sum', med: (R) => R.castsMag, txt: (k, g) => 'Lanza ' + N(g) + ' técnicas mágicas' },
    { id: 'hab-c1', cat: 'hab', r: 'C', goal: 400, modo: 'sum', med: (R) => R.casts, txt: (k, g) => 'Lanza ' + N(g) + ' técnicas' },
    { id: 'hab-c2', cat: 'hab', r: 'C', goal: 200, modo: 'sum', med: (R) => R.killsFis, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos con técnicas físicas' },
    { id: 'hab-b1', cat: 'hab', r: 'B', goal: 800, modo: 'max', med: (R) => R.casts, txt: (k, g) => 'Lanza ' + N(g) + ' técnicas en una partida' },
    { id: 'hab-b2', cat: 'hab', r: 'B', goal: 300, modo: 'sum', med: (R) => R.killsMag, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos con técnicas mágicas' },
    { id: 'hab-a1', cat: 'hab', r: 'A', goal: 50000, modo: 'sum', key: K.jutsu, med: (R, k) => (R.dmgBy && R.dmgBy[k]) || 0, txt: (k, g) => 'Inflige ' + N(g) + ' de daño con ' + nomJ(k) },
    { id: 'hab-a2', cat: 'hab', r: 'A', goal: 3, modo: 'max', med: (R) => R.maxTec, txt: (k, g) => 'Lleva ' + g + ' técnicas al nivel máximo en una partida' },
    // (las reliquias, 17-12-2026, Sergio: «misiones de tener que jugar con objetos, pero que no sea uno en específico, el
    // que sea»: con cualquier reliquia puesta, la del principio o una del mapa)
    { id: 'hab-d3', cat: 'hab', r: 'D', goal: 1, modo: 'sum', key: K.rel, med: (R) => (R.rel ? jug(R) : 0), txt: () => 'Juega una partida con una reliquia' },
    { id: 'hab-c3', cat: 'hab', r: 'C', goal: 300, modo: 'sum', key: K.rel, med: (R) => R.killsRel || 0, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos con una reliquia puesta' },
    { id: 'hab-b3', cat: 'hab', r: 'B', goal: 800, modo: 'sum', key: K.rel, med: (R) => R.killsRel || 0, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos con una reliquia puesta' },
    { id: 'hab-s1', cat: 'hab', r: 'S', goal: 5, modo: 'max', med: (R) => R.maxTec, txt: (k, g) => 'Lleva ' + g + ' técnicas al nivel máximo en una partida' },
    // E. Jefes
    { id: 'jef-d1', cat: 'jef', r: 'D', goal: 1, modo: 'sum', med: (R) => R.vistos, txt: () => 'Encuentra un jefe durante una partida' },
    { id: 'jef-c1', cat: 'jef', r: 'C', goal: 1, modo: 'sum', med: (R) => R.jefes, txt: () => 'Derrota a un jefe' },
    { id: 'jef-c2', cat: 'jef', r: 'C', goal: 1, modo: 'sum', med: (R) => R.grietasIn, txt: () => 'Entra en una grieta dimensional' },
    { id: 'jef-b1', cat: 'jef', r: 'B', goal: 2, modo: 'max', med: (R) => R.jefes, txt: (k, g) => 'Derrota a ' + g + ' jefes en una partida' },
    { id: 'jef-b2', cat: 'jef', r: 'B', goal: 1, modo: 'sum', med: (R) => R.jefeSano, txt: () => 'Derrota a un jefe sin bajar de la mitad de tu vida' },
    { id: 'jef-a1', cat: 'jef', r: 'A', goal: 3, modo: 'max', med: (R) => R.jefes, txt: (k, g) => 'Derrota a ' + g + ' jefes en una misma partida' },
    { id: 'jef-a2', cat: 'jef', r: 'A', goal: 1, modo: 'sum', key: K.quien, med: (R, k) => (quienOk(R, k) ? R.jefes : 0), txt: (k) => 'Derrota a un jefe con ' + quienTxt(k) },
    { id: 'jef-s1', cat: 'jef', r: 'S', goal: 5, modo: 'max', med: (R) => R.jefes, txt: (k, g) => 'Derrota a ' + g + ' jefes en una misma partida' },
    // F. Tienda y economía (las compras: en la Tienda o el Entrenamiento; los objetos de la partida, los cofres)
    { id: 'tie-d1', cat: 'tie', r: 'D', goal: 1, ev: 'cajas', txt: () => 'Abre 1 caja en la Tienda' },
    { id: 'tie-d2', cat: 'tie', r: 'D', goal: 1, ev: 'compras', txt: () => 'Compra algo en la Tienda o el Entrenamiento' },
    { id: 'tie-c1', cat: 'tie', r: 'C', goal: 3, ev: 'cajas', txt: (k, g) => 'Abre ' + g + ' cajas en la Tienda' },
    { id: 'tie-c2', cat: 'tie', r: 'C', goal: 3, modo: 'max', med: (R) => R.cofres, txt: (k, g) => 'Abre ' + g + ' cofres durante una partida' },
    { id: 'tie-b1', cat: 'tie', r: 'B', goal: 2000, modo: 'sum', med: (R) => R.sk, txt: (k, g) => 'Consigue ' + N(g) + ' ShuriKoins en partidas' },
    { id: 'tie-b2', cat: 'tie', r: 'B', goal: 5, ev: 'cajas', txt: (k, g) => 'Abre ' + g + ' cajas en la Tienda' },
    { id: 'tie-a1', cat: 'tie', r: 'A', goal: 5000, modo: 'sum', med: (R) => R.sk, txt: (k, g) => 'Consigue ' + N(g) + ' ShuriKoins en partidas' },
    { id: 'tie-a2', cat: 'tie', r: 'A', goal: 5, modo: 'max', med: (R) => R.cofres, txt: (k, g) => 'Abre ' + g + ' cofres durante una partida' },
    { id: 'tie-s1', cat: 'tie', r: 'S', goal: 10000, modo: 'sum', med: (R) => R.sk, txt: (k, g) => 'Consigue ' + N(g) + ' ShuriKoins en partidas' },
    // G. Progreso (los niveles, más altos que en el diseño: con la experiencia de ahora se sube muy deprisa; las mejoras,
    // las cartas elegidas al subir de nivel). Desde el 17-12-2026, con subir de nivel más caro cada 10 niveles
    // (XP_DECENA en game.js), B 35, A 60 y S 85 (antes, 40, 75 y 120): más o menos al mismo minuto de la partida
    { id: 'pro-d1', cat: 'pro', r: 'D', goal: 10, modo: 'max', med: (R) => R.lvl, txt: (k, g) => 'Alcanza el nivel ' + g + ' en una partida' },
    { id: 'pro-d2', cat: 'pro', r: 'D', goal: 10, modo: 'sum', med: (R) => R.mej, txt: (k, g) => 'Consigue ' + g + ' mejoras al subir de nivel' },
    { id: 'pro-c1', cat: 'pro', r: 'C', goal: 20, modo: 'max', med: (R) => R.lvl, txt: (k, g) => 'Alcanza el nivel ' + g + ' en una partida' },
    { id: 'pro-c2', cat: 'pro', r: 'C', goal: 30, modo: 'sum', med: (R) => R.mej, txt: (k, g) => 'Consigue ' + g + ' mejoras al subir de nivel' },
    { id: 'pro-b1', cat: 'pro', r: 'B', goal: 35, modo: 'max', med: (R) => R.lvl, txt: (k, g) => 'Alcanza el nivel ' + g + ' en una partida' },
    { id: 'pro-b2', cat: 'pro', r: 'B', goal: 50, modo: 'max', med: (R) => R.mej, txt: (k, g) => 'Consigue ' + g + ' mejoras en una partida' },
    { id: 'pro-a1', cat: 'pro', r: 'A', goal: 60, modo: 'max', med: (R) => R.lvl, txt: (k, g) => 'Alcanza el nivel ' + g + ' en una partida' },
    { id: 'pro-a2', cat: 'pro', r: 'A', goal: 12, modo: 'max', med: (R) => R.mejDist, txt: (k, g) => 'Consigue ' + g + ' mejoras diferentes en una partida' },
    { id: 'pro-s1', cat: 'pro', r: 'S', goal: 85, modo: 'max', med: (R) => R.lvl, txt: (k, g) => 'Alcanza el nivel ' + g + ' en una partida' },
    // H. Especiales
    { id: 'esp-d1', cat: 'esp', r: 'D', goal: 1, modo: 'sum', key: K.habitual, med: (R, k) => (R.char !== k ? jug(R) : 0), txt: (k) => 'Juega una partida con un personaje que no sea ' + nomC(k) },
    { id: 'esp-c1', cat: 'esp', r: 'C', goal: 1, modo: 'sum', key: K.tipo, med: (R, k) => (R.tipos.includes(k) ? jug(R) : 0), txt: (k) => 'Juega una partida con un personaje de tipo ' + nomT(k) },
    { id: 'esp-c2', cat: 'esp', r: 'C', goal: 3, modo: 'set', key: K.tres, med: (R) => (R.jugada ? R.char : null), txt: (k, g) => 'Juega con ' + g + ' personajes diferentes' },
    { id: 'esp-b1', cat: 'esp', r: 'B', goal: 8 * MIN, u: 'min', modo: 'max', key: K.tipo, med: (R, k) => (R.tipos.includes(k) ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con un personaje de tipo ' + nomT(k) },
    { id: 'esp-b2', cat: 'esp', r: 'B', goal: 6, modo: 'max', med: (R) => R.mejDist, txt: (k, g) => 'Consigue ' + g + ' mejoras diferentes en una partida' },
    { id: 'esp-a1', cat: 'esp', r: 'A', goal: 15 * MIN, u: 'min', modo: 'max', med: (R) => (R.sinRel ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos sin reliquias' },
    { id: 'esp-a2', cat: 'esp', r: 'A', goal: 2, modo: 'set', key: K.dosAnimes, med: (R) => (R.jugada ? R.anime : null), txt: (k, g) => 'Juega ' + g + ' partidas con personajes de animes diferentes' },
    { id: 'esp-c3', cat: 'esp', r: 'C', goal: 6 * MIN, u: 'min', modo: 'max', key: K.rel, med: (R) => R.tRel || 0, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con una reliquia' },
    { id: 'esp-b3', cat: 'esp', r: 'B', goal: 10 * MIN, u: 'min', modo: 'max', key: K.rel, med: (R) => R.tRel || 0, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con una reliquia' },
    { id: 'esp-a3', cat: 'esp', r: 'A', goal: 1, modo: 'sum', key: K.rel, med: (R) => (R.rel ? R.jefes : 0), txt: () => 'Derrota a un jefe con una reliquia puesta' },
    { id: 'esp-s1', cat: 'esp', r: 'S', goal: 30 * MIN, u: 'min', modo: 'max', key: K.comun, med: (R) => (R.rar <= 1 ? R.t : 0), txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos con un personaje común o raro' },
  ];

  // ---------- Misiones semanales ----------
  // Cada semana: 1 C, 2 B, 4 A y 3 S de aquí, sin repetir las de la semana anterior si se puede
  SS.MIS_SEM_REPARTO = ['C', 'B', 'B', 'A', 'A', 'A', 'A', 'S', 'S', 'S'];
  SS.MIS_SEMANALES = [
    { id: 'sem-c1', r: 'C', goal: 2000, modo: 'sum', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos durante la semana' },
    { id: 'sem-c2', r: 'C', goal: 5, modo: 'sum', med: jug, txt: (k, g) => 'Juega ' + g + ' partidas' },
    { id: 'sem-c3', r: 'C', goal: 3, modo: 'sum', med: (R) => R.grietasIn, txt: (k, g) => 'Entra en ' + g + ' grietas dimensionales' },
    { id: 'sem-b1', r: 'B', goal: 30 * MIN, u: 'min', modo: 'sum', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en total' },
    { id: 'sem-b2', r: 'B', goal: 5, modo: 'sum', med: (R) => R.jefes, txt: (k, g) => 'Derrota a ' + g + ' jefes' },
    { id: 'sem-b3', r: 'B', goal: 10, modo: 'sum', med: (R) => R.cofres, txt: (k, g) => 'Abre ' + g + ' cofres en partidas' },
    { id: 'sem-b4', r: 'B', goal: 25, modo: 'sum', med: (R) => R.elites, txt: (k, g) => 'Elimina ' + g + ' enemigos élite' },
    { id: 'sem-b5', r: 'B', goal: 5, modo: 'sum', key: K.rel, med: (R) => (R.rel ? jug(R) : 0), txt: (k, g) => 'Juega ' + g + ' partidas con una reliquia' },
    { id: 'sem-a7', r: 'A', goal: 30 * MIN, u: 'min', modo: 'sum', key: K.rel, med: (R) => R.tRel || 0, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en total con una reliquia' },
    { id: 'sem-a1', r: 'A', goal: 5, modo: 'set', key: (cx) => (cx.owned.length >= 5 ? 'x' : null), med: (R) => (R.jugada ? R.char : null), txt: (k, g) => 'Juega con ' + g + ' personajes diferentes' },
    { id: 'sem-a2', r: 'A', goal: 10, modo: 'sum', med: (R) => (R.fin ? 1 : 0), txt: (k, g) => 'Completa ' + g + ' partidas' },
    { id: 'sem-a3', r: 'A', goal: 5000, modo: 'sum', med: (R) => R.casts, txt: (k, g) => 'Lanza ' + N(g) + ' técnicas' },
    { id: 'sem-a4', r: 'A', goal: 10, ev: 'cajas', txt: (k, g) => 'Abre ' + g + ' cajas en la Tienda' },
    { id: 'sem-a5', r: 'A', goal: 15000, modo: 'sum', med: (R) => R.sk, txt: (k, g) => 'Consigue ' + N(g) + ' ShuriKoins en partidas' },
    { id: 'sem-a6', r: 'A', goal: 3, modo: 'sum', med: (R) => R.grietas, txt: (k, g) => 'Vence a ' + g + ' jefes de grieta' },
    { id: 'sem-s1', r: 'S', goal: 10000, modo: 'sum', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos durante la semana' },
    { id: 'sem-s2', r: 'S', goal: 60 * MIN, u: 'min', modo: 'sum', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en total' },
    { id: 'sem-s3', r: 'S', goal: 3, modo: 'set', key: (cx) => (cx.animes.length >= 3 ? 'x' : null), med: (R) => (R.fin ? R.anime : null), txt: (k, g) => 'Completa partidas con personajes de ' + g + ' animes diferentes' },
    { id: 'sem-s4', r: 'S', goal: 15, modo: 'sum', med: (R) => R.jefes, txt: (k, g) => 'Derrota a ' + g + ' jefes' },
    { id: 'sem-s5', r: 'S', goal: 25 * MIN, u: 'min', modo: 'max', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en una partida' },
  ];

  // La misión especial de la semana (una cada semana, por turnos: la semana n, la n % 6), con su premio exclusivo.
  // premio: ryo, llaves, perg (pergaminos de técnicas al azar, de los que puede usar), rel (reliquias al azar). (La «caja
  // épica», que no hay, es una llave legendaria; la «caja legendaria», dos; el «objeto exclusivo», una reliquia)
  SS.MIS_ESPECIALES = [
    { id: 'espS-1', goal: 15, modo: 'sum', med: (R) => (R.fin ? 1 : 0), txt: (k, g) => 'Completa ' + g + ' partidas', premio: { llaves: { legendaria: 1 } } },
    { id: 'espS-2', goal: 10, modo: 'sum', med: (R) => R.jefes, txt: (k, g) => 'Derrota a ' + g + ' jefes', premio: { perg: 1 } },
    { id: 'espS-3', goal: 15000, modo: 'sum', med: (R) => R.kills, txt: (k, g) => 'Elimina ' + N(g) + ' enemigos', premio: { ryo: 10000 } },
    { id: 'espS-4', goal: 120 * MIN, u: 'min', modo: 'sum', med: (R) => R.t, txt: (k, g) => 'Sobrevive ' + g / MIN + ' minutos en total', premio: { llaves: { legendaria: 2 } } },
    { id: 'espS-5', goal: (cx) => Math.max(1, Math.min(10, cx.owned.length)), modo: 'set', med: (R) => (R.jugada ? R.char : null), txt: (k, g) => 'Juega con ' + g + ' personajes diferentes', premio: { rel: 1 } },
    { id: 'espS-6', goal: (cx) => Math.max(1, Math.min(5, cx.animes.length)), modo: 'set', med: (R) => (R.fin ? R.anime : null), txt: (k, g) => 'Completa partidas con personajes de ' + g + ' animes diferentes', premio: { llaves: { legendaria: 2 } } },
  ];

  // Hitos de la semana: n misiones semanales cobradas (11: las 10 y la especial)
  SS.MIS_SEM_HITOS = [
    { n: 5, name: 'Mitad de la semana', premio: { ryo: 3000, llaves: { rara: 1 } } },
    { n: 10, name: 'Semana completa', premio: { llaves: { legendaria: 2 } } },
    { n: 11, name: 'Semana perfecta', premio: { llaves: { unica: 1 } } },
  ];
  // Rachas: misiones diarias cobradas, de 0 a 30; con las 30, vuelve a empezar
  SS.MIS_RACHAS = [
    { n: 3, name: '3 misiones', premio: { ryo: 500 } },
    { n: 10, name: '10 misiones', premio: { ryo: 1500 } },
    { n: 20, name: '20 misiones', premio: { llaves: { rara: 1 } } },
    { n: 30, name: '30 misiones', premio: { llaves: { legendaria: 1 } } },
  ];

  // índice de todas las plantillas por id
  SS.MIS_TPL = {};
  for (const T of SS.MIS_DIARIAS.concat(SS.MIS_SEMANALES, SS.MIS_ESPECIALES)) SS.MIS_TPL[T.id] = T;
  // el texto de una misión guardada (o: { tpl, k, goal })
  SS.misTexto = (o) => { const T = SS.MIS_TPL[o.tpl]; return T ? T.txt(o.k, o.goal) : ''; };
  // la semana: su clave (la del Desafío semanal: el lunes) y su número (para la especial)
  SS.misSemana = () => (SS.desafioKey ? SS.desafioKey() : '');
  SS.misSemanaN = (key) => { const p = String(key).split('-').map(Number); if (p.length < 3) return 0; return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - Date.UTC(2026, 0, 5)) / (7 * 864e5)); };
  SS.misEspecial = (key) => SS.MIS_ESPECIALES[((SS.misSemanaN(key) % SS.MIS_ESPECIALES.length) + SS.MIS_ESPECIALES.length) % SS.MIS_ESPECIALES.length];

  // ---------- Logros ----------
  // cat, r (rango), name, desc, v(c) (lo que lleva; c: Save.logroCtx), n (la meta), u ('min': en segundos, se ve en
  // minutos), sec (secreto: no se ve qué pide hasta conseguirlo). Los premios, los de su rango (MIS_RANGOS → logro).
  // Las categorías: titulo, el título del Perfil al completarlas todas (Secretos: marco; Prestigio: fondo)
  SS.LOGRO_CATS = [
    { id: 'sup', name: 'Supervivencia', titulo: 'Superviviente' },
    { id: 'eli', name: 'Eliminaciones', titulo: 'Exterminador' },
    { id: 'jef', name: 'Jefes', titulo: 'Cazador de jefes' },
    { id: 'per', name: 'Personajes', titulo: 'Maestro del anime' },
    { id: 'hab', name: 'Habilidades', titulo: 'Maestro de técnicas' },
    { id: 'eco', name: 'Economía y tienda', titulo: 'Millonario' },
    { id: 'pro', name: 'Progreso', titulo: 'Poder absoluto' },
    { id: 'par', name: 'Partidas', titulo: 'Veterano' },
    { id: 'tip', name: 'Tipos', titulo: 'Dominador elemental' },
    { id: 'des', name: 'Desafíos especiales', titulo: 'Leyenda' },
    { id: 'sec', name: 'Secretos', marco: 'eclipse' },
    { id: 'pre', name: 'Prestigio', fondo: 'aurora-boreal' },
    { id: 'col', name: 'Colección', titulo: 'Coleccionista supremo' },
  ];
  SS.LOGRO_CAT = {}; for (const C of SS.LOGRO_CATS) SS.LOGRO_CAT[C.id] = C;
  const L = (cat, r, id, name, desc, n, v, extra) => Object.assign({ id, cat, r, name, desc, n, v }, extra || {});
  const time = (c) => c.bestTime, kills = (c) => c.kills, jefes = (c) => c.jefes, jugados = (c) => c.jugados, casts = (c) => c.casts;
  const lvl = (c) => c.bestLevel, fin = (c) => c.fin, chars = (c) => c.chars, prest = (c) => c.prest;
  const TOTAL = () => Math.max(1, SS.CHAR_ORDER.length), NTIPOS = () => (SS.TIPO_ORDER || []).length || 11, NMAPAS = () => (SS.TERRAINS || []).length || 6;
  SS.LOGROS = [
    // A. Supervivencia (la partida más larga)
    L('sup', 'D', 'sup1', 'Primeros pasos', 'Sobrevive 3 minutos en una partida', 3 * MIN, time, { u: 'min' }),
    L('sup', 'D', 'sup2', 'Superviviente', 'Sobrevive 5 minutos en una partida', 5 * MIN, time, { u: 'min' }),
    L('sup', 'C', 'sup3', 'Resistente', 'Sobrevive 8 minutos en una partida', 8 * MIN, time, { u: 'min' }),
    L('sup', 'C', 'sup4', 'Sin rendirse', 'Sobrevive 10 minutos en una partida', 10 * MIN, time, { u: 'min' }),
    L('sup', 'B', 'sup5', 'Guerrero incansable', 'Sobrevive 15 minutos en una partida', 15 * MIN, time, { u: 'min' }),
    L('sup', 'B', 'sup6', 'Contra todo pronóstico', 'Sobrevive 20 minutos en una partida', 20 * MIN, time, { u: 'min' }),
    L('sup', 'A', 'sup7', 'Leyenda viviente', 'Sobrevive 25 minutos en una partida', 25 * MIN, time, { u: 'min' }),
    L('sup', 'A', 'sup8', 'Imparable', 'Sobrevive 30 minutos en una partida', 30 * MIN, time, { u: 'min' }),
    // (40 y 60 minutos en el diseño: a partir del minuto 30 llega la búsqueda de las bolas de dragón y, hacia el 40,
    // Shenlong con sus debilitamientos, que acaban contigo; 35 y 40)
    L('sup', 'S', 'sup9', 'Dios de la supervivencia', 'Sobrevive 35 minutos en una partida', 35 * MIN, time, { u: 'min' }),
    L('sup', 'S', 'sup10', 'Superviviente definitivo', 'Sobrevive 40 minutos en una partida', 40 * MIN, time, { u: 'min' }),
    // B. Eliminaciones
    L('eli', 'D', 'eli1', 'Primera sangre', 'Elimina 100 enemigos', 100, kills),
    L('eli', 'D', 'eli2', 'Cazador', 'Elimina 500 enemigos', 500, kills),
    L('eli', 'C', 'eli3', 'Exterminador', 'Elimina 1.000 enemigos', 1000, kills),
    L('eli', 'C', 'eli4', 'Máquina de combate', 'Elimina 2.500 enemigos', 2500, kills),
    L('eli', 'B', 'eli5', 'Asesino de masas', 'Elimina 5.000 enemigos', 5000, kills),
    L('eli', 'B', 'eli6', 'Destrucción total', 'Elimina 10.000 enemigos', 10000, kills),
    L('eli', 'A', 'eli7', 'Pesadilla enemiga', 'Elimina 25.000 enemigos', 25000, kills),
    L('eli', 'A', 'eli8', 'Catástrofe', 'Elimina 50.000 enemigos', 50000, kills),
    L('eli', 'S', 'eli9', 'Leyenda de la destrucción', 'Elimina 100.000 enemigos', 100000, kills),
    L('eli', 'S', 'eli10', 'Exterminio absoluto', 'Elimina 250.000 enemigos', 250000, kills),
    // C. Jefes (los del mapa y los de las grietas)
    L('jef', 'D', 'jef1', 'Primer desafío', 'Derrota a tu primer jefe', 1, jefes),
    L('jef', 'C', 'jef2', 'Cazador de jefes', 'Derrota a 5 jefes', 5, jefes),
    L('jef', 'C', 'jef3', 'Sin miedo', 'Derrota a 10 jefes', 10, jefes),
    L('jef', 'B', 'jef4', 'Asesino de titanes', 'Derrota a 25 jefes', 25, jefes),
    L('jef', 'B', 'jef5', 'Dominador', 'Derrota a 50 jefes', 50, jefes),
    L('jef', 'A', 'jef6', 'Pesadilla de los jefes', 'Derrota a 100 jefes', 100, jefes),
    L('jef', 'A', 'jef7', 'Cazador legendario', 'Derrota a 200 jefes', 200, jefes),
    L('jef', 'S', 'jef8', 'Azote de los jefes', 'Derrota a 500 jefes', 500, jefes),
    L('jef', 'S', 'jef9', 'El último desafío', 'Derrota a 1.000 jefes', 1000, jefes),
    // D. Personajes (con los que has jugado)
    L('per', 'D', 'per1', 'Mi primer guerrero', 'Juega tu primera partida', 1, (c) => c.runs),
    L('per', 'D', 'per2', 'Nuevos horizontes', 'Juega con 3 personajes diferentes', 3, jugados),
    L('per', 'C', 'per3', 'Coleccionista de guerreros', 'Juega con 5 personajes diferentes', 5, jugados),
    L('per', 'C', 'per4', 'Explorador del anime', 'Juega con personajes de 3 animes diferentes', 3, (c) => c.animes),
    L('per', 'B', 'per5', 'Multiverso', 'Juega con 10 personajes diferentes', 10, jugados),
    L('per', 'B', 'per6', 'Sin preferencias', 'Juega con 15 personajes diferentes', 15, jugados),
    L('per', 'A', 'per7', 'Conoce a todos', 'Juega con 25 personajes diferentes', 25, jugados),
    L('per', 'A', 'per8', 'Maestro del multiverso', 'Juega con 40 personajes diferentes', 40, jugados),
    L('per', 'S', 'per9', 'Enciclopedia del anime', 'Juega con 75 personajes diferentes', 75, jugados),
    L('per', 'S', 'per10', 'El elegido del multiverso', 'Juega con todos los personajes', 0, jugados, { nFn: TOTAL }),
    // E. Habilidades (técnicas lanzadas)
    L('hab', 'D', 'hab1', 'Primer poder', 'Lanza 50 técnicas', 50, casts),
    L('hab', 'D', 'hab2', 'Despertar', 'Lanza 250 técnicas', 250, casts),
    L('hab', 'C', 'hab3', 'Poder desatado', 'Lanza 1.250 técnicas', 1250, casts),
    L('hab', 'C', 'hab4', 'Dominio de técnicas', 'Lanza 2.500 técnicas', 2500, casts),
    L('hab', 'B', 'hab5', 'Maestro de combate', 'Lanza 5.000 técnicas', 5000, casts),
    L('hab', 'B', 'hab6', 'Energía infinita', 'Lanza 12.500 técnicas', 12500, casts),
    L('hab', 'A', 'hab7', 'Dominador de poderes', 'Lanza 25.000 técnicas', 25000, casts),
    L('hab', 'A', 'hab8', 'Poder absoluto', 'Lanza 50.000 técnicas', 50000, casts),
    L('hab', 'S', 'hab9', 'Maestro supremo', 'Lanza 125.000 técnicas', 125000, casts),
    // F. Economía y tienda (ShuriKoins conseguidos desde siempre: partidas y premios; compras: en la Tienda y el
    // Entrenamiento)
    L('eco', 'D', 'eco1', 'Primer ahorro', 'Consigue 1.000 ShuriKoins', 1000, (c) => c.sk),
    L('eco', 'D', 'eco2', 'Comprador', 'Haz tu primera compra', 1, (c) => c.compras),
    L('eco', 'C', 'eco3', 'Pequeña fortuna', 'Consigue 5.000 ShuriKoins en total', 5000, (c) => c.sk),
    L('eco', 'C', 'eco4', 'Coleccionista de cajas', 'Abre 10 cajas', 10, (c) => c.cajas),
    L('eco', 'B', 'eco5', 'Rico del multiverso', 'Consigue 25.000 ShuriKoins en total', 25000, (c) => c.sk),
    L('eco', 'B', 'eco6', 'Comprador habitual', 'Haz 50 compras', 50, (c) => c.compras),
    L('eco', 'A', 'eco7', 'Millonario', 'Consigue 100.000 ShuriKoins en total', 100000, (c) => c.sk),
    L('eco', 'A', 'eco8', 'Rey de la tienda', 'Abre 100 cajas', 100, (c) => c.cajas),
    L('eco', 'S', 'eco9', 'Fortuna legendaria', 'Consigue 500.000 ShuriKoins en total', 500000, (c) => c.sk),
    L('eco', 'S', 'eco10', 'El gran inversor', 'Haz 500 compras', 500, (c) => c.compras),
    // G. Progreso (niveles más altos que en el diseño: ver arriba). Desde el 17-12-2026, con subir de nivel más caro
    // cada 10 niveles (XP_DECENA), 35, 50, 65, 85 y 100 (antes, 40, 60, 80, 120 y 160) y el secreto, 120 (antes,
    // 250): cada uno llega más o menos al mismo minuto de la partida que antes; el 120, hacia el minuto 30 o después
    L('pro', 'D', 'pro1', 'Primer nivel', 'Alcanza el nivel 10 en una partida', 10, lvl),
    L('pro', 'D', 'pro2', 'Mejorando', 'Alcanza el nivel 20 en una partida', 20, lvl),
    L('pro', 'C', 'pro3', 'En crecimiento', 'Alcanza el nivel 35 en una partida', 35, lvl),
    L('pro', 'C', 'pro4', 'Cada vez más fuerte', 'Alcanza el nivel 50 en una partida', 50, lvl),
    L('pro', 'B', 'pro5', 'Poder creciente', 'Alcanza el nivel 65 en una partida', 65, lvl),
    L('pro', 'B', 'pro6', 'Evolución', 'Consigue 8 mejoras diferentes en una partida', 8, (c) => c.mejDist),
    L('pro', 'A', 'pro7', 'Potencial ilimitado', 'Alcanza el nivel 85 en una partida', 85, lvl),
    L('pro', 'A', 'pro8', 'Construcción perfecta', 'Consigue 12 mejoras diferentes en una partida', 12, (c) => c.mejDist),
    L('pro', 'S', 'pro9', 'Poder máximo', 'Alcanza el nivel 100 en una partida', 100, lvl),
    // H. Partidas (completadas: sin abandonar)
    L('par', 'D', 'par1', 'Comienza la aventura', 'Completa 1 partida', 1, fin),
    L('par', 'D', 'par2', 'Habitual', 'Completa 5 partidas', 5, fin),
    L('par', 'C', 'par3', 'Aventurero', 'Completa 10 partidas', 10, fin),
    L('par', 'C', 'par4', 'Veterano', 'Completa 25 partidas', 25, fin),
    L('par', 'B', 'par5', 'Experimentado', 'Completa 50 partidas', 50, fin),
    L('par', 'B', 'par6', 'Guerrero sin descanso', 'Completa 100 partidas', 100, fin),
    L('par', 'A', 'par7', 'Leyenda del campo de batalla', 'Completa 250 partidas', 250, fin),
    L('par', 'A', 'par8', 'Maestro de supervivencia', 'Completa 500 partidas', 500, fin),
    L('par', 'S', 'par9', 'Historia del multiverso', 'Completa 1.000 partidas', 1000, fin),
    // I. Tipos (de los personajes con los que has jugado)
    L('tip', 'D', 'tip1', 'Afinidad elemental', 'Juega con un personaje de cualquier tipo', 1, (c) => c.tipos),
    L('tip', 'C', 'tip2', 'Especialista', 'Juega con personajes de 5 tipos diferentes', 5, (c) => c.tipos),
    L('tip', 'B', 'tip3', 'Dominio elemental', 'Juega con personajes de 10 tipos diferentes', 10, (c) => c.tipos),
    L('tip', 'A', 'tip4', 'Maestro de los tipos', 'Juega con personajes de todos los tipos', 0, (c) => c.tipos, { nFn: NTIPOS }),
    L('tip', 'S', 'tip5', 'Dominio absoluto', 'Sobrevive 10 minutos con personajes de todos los tipos', 0, (c) => c.tipos10, { nFn: NTIPOS }),
    // J. Desafíos especiales
    L('des', 'C', 'des1', 'Sin descanso', 'Completa 3 partidas seguidas sin abandonar', 3, (c) => c.rachaMax),
    L('des', 'C', 'des2', 'Explorador', 'Visita todos los mapas', 0, (c) => c.mapas, { nFn: NMAPAS }),
    L('des', 'B', 'des3', 'Sin límites', 'Sobrevive 15 minutos sin reliquias', 15 * MIN, (c) => c.mx.sinRel, { u: 'min' }),
    L('des', 'B', 'des4', 'Versatilidad', 'Completa partidas con 5 personajes diferentes', 5, (c) => c.finChars),
    L('des', 'A', 'des5', 'Contra el destino', 'Sobrevive 30 minutos con un personaje común', 30 * MIN, (c) => c.mx.comun, { u: 'min' }),
    L('des', 'A', 'des6', 'Perfección', 'Sobrevive 15 minutos sin bajar de la mitad de tu vida', 15 * MIN, (c) => c.mx.sano, { u: 'min' }),
    L('des', 'S', 'des7', 'Desafío imposible', 'Sobrevive 30 minutos en Pesadilla', 30 * MIN, (c) => c.mx.pesadilla, { u: 'min' }),
    L('des', 'S', 'des8', 'El superviviente definitivo', 'Consigue todos los logros de supervivencia', 0, (c) => c.hechosCat('sup'), { nFn: () => SS.LOGROS.filter((a) => a.cat === 'sup').length }),
    // Secretos (no se ve qué piden hasta conseguirlos)
    L('sec', 'A', 'sec1', '¿Qué acaba de pasar?', 'Lleva 3 reliquias a la vez en una partida', 3, (c) => c.mx.rel, { sec: 1 }),
    L('sec', 'B', 'sec2', 'El elegido', 'Consigue un personaje legendario o único en una caja', 1, (c) => c.legBox, { sec: 1 }),
    L('sec', 'C', 'sec3', 'La suerte está de tu lado', 'Abre 10 cajas de una vez', 1, (c) => c.x10, { sec: 1 }),
    L('sec', 'B', 'sec4', 'Un verdadero guerrero', 'Aguanta 30 segundos con menos del 10 % de vida en una partida', 30, (c) => c.mx.low, { sec: 1 }),
    L('sec', 'B', 'sec5', 'El poder de la amistad', 'Completa 3 partidas seguidas con personajes de 3 animes diferentes', 1, (c) => c.amistad, { sec: 1 }),
    L('sec', 'B', 'sec6', 'No necesito ayuda', 'Sobrevive 15 minutos con un personaje sin mejoras de Entrenamiento', 15 * MIN, (c) => c.mx.sinEntreno, { sec: 1, u: 'min' }),
    L('sec', 'A', 'sec7', 'Más allá del límite', 'Alcanza el nivel 120 en una partida', 120, lvl, { sec: 1 }),
    L('sec', 'A', 'sec8', 'Coleccionista supremo', 'Consigue todos los personajes de un anime', 1, (c) => c.animeEntero, { sec: 1 }),
    L('sec', 'S', 'sec9', 'El destino del multiverso', 'Consigue todos los demás logros', 0, (c) => c.hechosMenos('sec9'), { sec: 1, nFn: () => SS.LOGROS.length - 1 }),
    L('sec', 'B', 'sec10', '¿Otra partida?', 'Completa 10 partidas en un mismo día', 10, (c) => c.maxDia, { sec: 1 }),
    // Prestigio (de todos tus personajes, sumados)
    L('pre', 'C', 'pre1', 'Renacimiento', 'Consigue tu primer prestigio', 1, prest),
    L('pre', 'B', 'pre2', 'Nuevo comienzo', 'Consigue 3 prestigios', 3, prest),
    L('pre', 'A', 'pre3', 'Guerrero renacido', 'Consigue 5 prestigios', 5, prest),
    L('pre', 'A', 'pre4', 'Poder renovado', 'Consigue 10 prestigios', 10, prest),
    L('pre', 'S', 'pre5', 'Maestro del renacimiento', 'Consigue 25 prestigios', 25, prest),
    L('pre', 'S', 'pre6', 'Leyenda eterna', 'Consigue 50 prestigios', 50, prest),
    // Colección
    L('col', 'D', 'col1', 'Primer recluta', 'Consigue 5 personajes', 5, chars),
    L('col', 'C', 'col2', 'Equipo formado', 'Consigue 10 personajes', 10, chars),
    L('col', 'C', 'col3', 'Colección creciente', 'Consigue 25 personajes', 25, chars),
    L('col', 'B', 'col4', 'Gran colección', 'Consigue 50 personajes', 50, chars),
    L('col', 'B', 'col5', 'Multiverso reunido', 'Consigue 75 personajes', 75, chars),
    L('col', 'A', 'col6', 'Coleccionista experto', 'Consigue 100 personajes', 100, chars),
    L('col', 'A', 'col7', 'Colección legendaria', 'Consigue 150 personajes', 150, chars),
    L('col', 'S', 'col8', 'Todo el multiverso', 'Consigue todos los personajes', 0, chars, { nFn: TOTAL }),
  ];
  // la meta de un logro (los de «todos», según lo que hay ahora en el juego)
  SS.logroMeta = (a) => (a.nFn ? a.nFn() : a.n);
  SS.LOGRO = {}; for (const a of SS.LOGROS) SS.LOGRO[a.id] = a;
  // Los logros de antes de este sistema que ya se cobraron y equivalen a uno de ahora: se dan por cobrados (no se cobra
  // dos veces lo mismo). Los demás de antes no tienen equivalente: lo cobrado, cobrado está
  SS.LOGROS_ANTES = { k1: 'eli2', k2: 'eli5', k3: 'eli7', b1: 'jef1', b2: 'jef4', l1: 'sup8', g1: 'eco4', g2: 'eco8', c2: 'col2', c3: 'col8' };
  // (SS.ACHIEVEMENTS: el nombre de antes, por si algo lo sigue usando)
  SS.ACHIEVEMENTS = SS.LOGROS;

  // Lo que lleva la cuenta d para los logros (c: lo que leen sus v), con done(a) (conseguido), val(a) (lo que lleva, sin
  // pasar de la meta), hechosCat(cat) y catHecha(cat) (todos los de una categoría conseguidos: su título, marco o fondo)
  SS.logroCtx = (d) => {
    const st = (d && d.stats) || {}, size = (o) => Object.keys(o || {}).length;
    const jugIds = Object.keys(st.jug || {}).filter((id) => SS.CHARS[id]);
    const owned = Object.keys((d && d.chars) || {}).filter((id) => SS.CHARS[id] && d.chars[id].owned);
    const biomas = new Set((SS.TERRAINS || []).map((T) => T.biome));
    const c = {
      bestTime: st.bestTime || 0, kills: st.kills || 0, jefes: (st.bossKills || 0) + (st.riftWins || 0), runs: st.runs || 0,
      jugados: jugIds.length, animes: new Set(jugIds.map((id) => SS.CHARS[id].anime)).size,
      tipos: new Set(jugIds.flatMap((id) => (SS.CHAR_TIPOS && SS.CHAR_TIPOS[id]) || [])).size, tipos10: size(st.tipos10),
      casts: st.casts || 0, sk: st.skTotal || 0, compras: st.compras || 0, cajas: st.pulls || 0, bestLevel: st.bestLevel || 0,
      mejDist: st.mejDist || 0, fin: st.fin || 0, rachaMax: st.rachaMax || 0, mapas: Object.keys(st.mapas || {}).filter((b) => biomas.has(b)).length,
      finChars: size(st.finCh), mx: st.mx || {}, legBox: st.legBox || 0, x10: st.x10 || 0, amistad: st.amistad || 0, maxDia: st.maxDia || 0,
      chars: owned.length,
      prest: Object.values((d && d.chars) || {}).reduce((n, ch) => n + ((ch && ch.prest && ch.prest.n) || 0), 0),
      // (todos los de un anime: los que salen en su Colección)
      animeEntero: (SS.ANIMES || []).some((A) => { const L = SS.CHAR_ORDER.filter((id) => SS.CHARS[id].anime === A.id); return L.length > 0 && L.every((id) => owned.includes(id)); }) ? 1 : 0,
    };
    const memo = {};
    c.val = (a) => { if (memo[a.id] === undefined) { memo[a.id] = -1; memo[a.id] = Math.floor(a.v(c) || 0); } return Math.max(0, memo[a.id]); };
    c.done = (a) => c.val(a) >= SS.logroMeta(a);
    c.hechosCat = (cat) => SS.LOGROS.filter((a) => a.cat === cat && c.done(a)).length;
    c.hechosMenos = (id) => SS.LOGROS.filter((a) => a.id !== id && c.done(a)).length;
    c.catHecha = (cat) => SS.LOGROS.every((a) => a.cat !== cat || c.done(a));
    return c;
  };
})();
