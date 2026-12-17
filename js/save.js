/* Anime Survivor — cuentas, guardado, misiones diarias, logros y la Tienda (llaves y cajas: lógica) */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX;
  // las claves conservan el nombre antiguo del juego (Shinobi Survivors): cambiarlas dejaría sin cuentas a todo el mundo
  const PKEY = 'shinobiSurvivors.profiles', DKEY = 'shinobiSurvivors.data.', CKEY = 'shinobiSurvivors.current';
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* sin almacenamiento */ } },
  };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const pinHash = (name, pin) => (PX.strHash('ss:' + name.toLowerCase() + ':' + pin) >>> 0).toString(36);
  // Revisión de seguridad (15-12-2026). El nombre de una cuenta sale en la interfaz dentro de HTML: sin < > & " ` ni
  // caracteres de control, y como mucho 16 letras, también el que llega en un código de transferencia (antes, con un
  // código preparado se podía meter código en la página: bastaba con importarlo)
  const cleanName = (n) => String(n == null ? '' : n).replace(/[<>&"`\u0000-\u001f\u007f]/g, '').trim().slice(0, 16);
  // y en el resto de un código de transferencia, ningún texto ni clave lleva < > " ` (ninguno de los del juego los
  // tiene): si alguno los trae, el código está manipulado y no se importa. Salvo las teclas de Ajustes → Controles
  // (settings.keys, que sí pueden ser esas: se enseñan escapadas), de las que solo se mira que sean teclas
  const manipulado = (o, depth = 0) => {
    if (typeof o === 'string') return /[<>"`]/.test(o);
    if (!o || typeof o !== 'object') return false;
    if (depth > 12) return true;
    for (const k in o) if (/[<>"`]/.test(k) || manipulado(o[k], depth + 1)) return true;
    return false;
  };
  const teclasOk = (K) => K == null || (typeof K === 'object' && !Array.isArray(K) && Object.keys(K).every((a) => /^[a-z]{1,12}$/.test(a)
    && Array.isArray(K[a]) && K[a].length <= 2 && K[a].every((k) => k == null || (typeof k === 'string' && k.length <= 24))));

  function fresh(name) {
    return {
      // keys: las llaves de la Tienda que tiene ({ normal, rara, legendaria, unica }; ver SS.KEYS en js/data/shop.js).
      // Toda cuenta nueva empieza con 3 normales. (Hasta el 01-12-2026, tickets de invocación: 5; ver migrate)
      v: 1, name, created: Date.now(), ryo: 1500, keys: { normal: 3, rara: 0, legendaria: 0, unica: 0 },
      // sellos: los Sellos de Voluntad que tiene (09-12-2026; se compran en la Tienda y cada uno cambia una vez la
      // voluntad de un personaje: ver js/data/voluntades.js y Save.setWill)
      sellos: 0,
      // objetos: los objetos de la Tienda que tiene ({ id: cuántos }, 10-12-2026; las habilidades especiales que se
      // compran con ShuriKoins para empezar la partida con ellas: ver SS.OBJ_PRICE en js/data/shop.js y Save.buyObj)
      objetos: {},
      // pergaminos: los Pergaminos de Técnicas que tiene sin usar ({ id: cuántos }, 10-12-2026; se compran en la Tienda y
      // cada uno enseña para siempre su técnica a un personaje compatible: ver js/data/pergaminos.js y Save.usePerg)
      pergaminos: {},
      // desafio: el Desafío semanal (10-12-2026; ver js/data/desafio.js): el de la última semana que jugó,
      // { semana (la clave de su lunes), at (cuándo empezó), premio (si ya ha ganado el de esa semana), res (cómo le fue:
      // { time, kills, lvl }; sin res, empezó y no llegó a terminar) }. null si nunca lo ha jugado
      desafio: null,
      // dif: la dificultad elegida para las partidas (10-12-2026; 'normal', 'dificil' o 'pesadilla': ver
      // js/data/dificultad.js). Se cambia en el desplegable de la barra superior
      dif: 'normal',
      // difOk: las dificultades desbloqueadas (14-12-2026; { id: true }: Difícil y Pesadilla, con candado hasta llegar al
      // minuto 30 en la anterior, ver abre en js/data/dificultad.js)
      difOk: {},
      // (el Prestigio, Voluntad legendaria, 16-12-2026, es de cada personaje: d.chars[id].prest, ver Save.prest)
      // maestria: la maestría de cada personaje (10-12-2026; ver js/data/maestria.js): { id: { pts (sus puntos), runs (sus
      // partidas), time (los segundos aguantados entre todas), kills (los enemigos derrotados), fin (las veces que ha
      // llegado al jefe final) } }. Solo los que ya han jugado alguna partida. foto: el personaje cuya Foto de maestría
      // es la foto de la cuenta (null: el icono de siempre)
      maestria: {}, foto: null,
      // perfil: lo elegido en el Perfil del jugador (14-12-2026; ver js/data/perfil.js y SCREENS.perfil en js/ui.js):
      // foto ('auto': la cara del personaje escogido, y cambia con él; 'icono': el icono de una persona; el id de un
      // personaje: su cara; 'mae:' + id: su foto dorada, la de su Foto de maestría), marco, banner (de la píldora), titulo
      // (null: sin título), fondo y fav (el personaje favorito; null: ninguno)
      perfil: { foto: 'auto', marco: 'sencillo', banner: 'cristal', titulo: null, fondo: 'aurora', fav: null },
      // cada personaje: owned, rank, loadout (su técnica inicial elegida, [id]; con el Segundo movimiento inicial, la
      // segunda va en second, desde el 10-12-2026), veto (las habilidades que tiene selladas con el Fūinjutsu, desde el
      // 09-12-2026; ver Save.sealed), objeto (el objeto con el que empieza la partida, con el Objeto inicial, desde el
      // 10-12-2026; ver Save.startObj), training (sus mejoras del Entrenamiento,
      // { id: nivel }), techs (las técnicas iniciales que ha comprado; la gratis no va aquí), will (la voluntad que le
      // ha despertado con un Sello de Voluntad, desde el 09-12-2026: desde el 11-12-2026, su voluntad adquirida, activa
      // salvo con willInn, que ha vuelto a la innata: SS.willOf) y tecnicas (las
      // técnicas que ha aprendido con Pergaminos de Técnicas, desde el 10-12-2026; ver Save.usePerg) y dom (el progreso
      // de su Prueba de Dominio, desde el 11-12-2026: { s, n, set, p }; ver js/data/dominio.js y Save.dom): ver charState
      chars: SS.STARTER && SS.CHARS[SS.STARTER] ? { [SS.STARTER]: { owned: true, rank: 0, loadout: SS.CHARS[SS.STARTER].start.slice(), training: {}, techs: [] } } : {},
      selected: SS.STARTER && SS.CHARS[SS.STARTER] ? SS.STARTER : null,
      // stats.bestTime: récord de tiempo (segundos); stats.cleared: partidas en que aguantó hasta el minuto 30;
      // stats.pulls: cajas abiertas en la Tienda (hasta el 01-12-2026, invocaciones: se siguen contando)
      stats: { kills: 0, bossKills: 0, cleared: 0, riftsEntered: 0, riftWins: 0, pulls: 0, chars: SS.STARTER && SS.CHARS[SS.STARTER] ? 1 : 0, bestLevel: 0, bestTime: 0, runs: 0, playTime: 0, ramen: 0 },
      // runs: sus partidas, la más reciente primero (ver addRun), para los rankings de Récords
      ach: {}, daily: null, runs: [], favs: {},
      // Ajustes (los de la pantalla de Ajustes, desde el 30-11-2026 en pestañas: ver SCREENS.settings en js/ui.js):
      //  - Sonido: music, sfx (volúmenes, de 0 a 1) y muted (todo en silencio, sin perder los volúmenes).
      //  - Gráficos: quality ('auto', 'high', 'medium', 'low': ver SS.QUALITY en js/game.js), dmgNums (números de daño),
      //    lowFx (menos sacudidas y destellos), hpBars (barras de vida de los enemigos), showFps y showPing (contador en
      //    una esquina) y fpsCap (FPS máximos de la partida; 0, sin límite).
      //  - Controles: keys (las teclas cambiadas: { acción: [tecla, otra] }; las de siempre, SS.Input.DEFAULT_KEYS),
      //    padVib (vibración del mando), joySize ('l', 'm', 's') y joyMode ('float': aparece donde se pulsa; 'fixed': en
      //    un sitio, joyX y joyY, en fracción de la pantalla), y touchAim (apuntar con el dedo, con un segundo joystick
      //    en la otra parte de la pantalla; desde el 17-12-2026, activado).
      //  - Accesibilidad: lang (idioma: 'es', 'en', 'fr', 'pt', 'ja', 'ko', 'zh') y mouseAim (apuntar con el ratón).
      //  - bgPaused: fondo animado del menú en pausa (botón de la barra superior).
      //  - menuBg: el fondo del inicio (Ajustes → Gráficos, desde el 08-12-2026): 'aurora' (luces, sello y chispas, de
      //    js/fondo.js) o 'mundo' (el mapa pixel art con personajes paseando, el de antes).
      //  (worldStyle, el dibujo de los mapas, cristal o pixel art, se quitó el 09-12-2026 con los mapas)
      //  - groupDupes: al abrir varias cajas a la vez, el final agrupa los repetidos (cada personaje una vez, con las
      //    veces que ha salido) en vez de enseñarlos todos uno a uno (Ajustes → Gráficos, desde el 08-12-2026; ver
      //    multiCards en js/tienda.js).
      // (Hasta el 30-11-2026 también: easy, el modo fácil, que se quitó, y shake, que pasó a lowFx al revés.)
      settings: {
        music: 0.45, sfx: 0.7, muted: false,
        quality: 'auto', dmgNums: true, lowFx: false, hpBars: true, showFps: false, showPing: false, fpsCap: 0,
        keys: {}, padVib: true, joySize: 'm', joyMode: 'float', joyX: null, joyY: null, touchAim: true,
        lang: 'es', mouseAim: false,
        bgPaused: false, menuBg: 'aurora', groupDupes: false,
      },
    };
  }
  // Entrenamiento de antes del 20-11-2026: mejora → [la pasiva a la que pasa, lo que daba cada nivel suyo comparado con
  // uno de la pasiva] (Fuerza Ninja, un 5 %, es medio nivel de Potencia, un 10 %), y las que se quitaron → su precio
  // base de entonces (para devolverlo)
  const OLD_TRAIN = { hp: ['vitalidad', 0.6], dmg: ['potencia', 0.5], armor: ['armadura', 0.5], spd: ['velocidad', 0.375], regen: ['regeneracion', 0.4], magnet: ['iman', 1 / 3], cd: ['casteo', 0.3], xp: ['aprendizaje', 0.5] };
  const OLD_GONE = { luck: 400, revive: 12000 };
  // Partidas que se guardan para los rankings de Récords: todas hasta RUNS_MAX; pasado eso se olvidan las más antiguas,
  // salvo las RUNS_TOP mejores de siempre en enemigos derrotados y en tiempo aguantado
  const RUNS_MAX = 500, RUNS_TOP = 50;
  // una partida tal como se guarda: cuándo, con quién, cuánto aguantó (s), a cuántos derrotó, su nivel y si llegó al minuto 30
  // (des: la semana del Desafío semanal, si fue una partida del desafío, 10-12-2026: esas solo salen en su ranking)
  // (y dif: la dificultad, si no fue Normal, 10-12-2026)
  // (y bo, bl: las bolas de dragón conseguidas y perdidas, en máscaras, si llegó a su búsqueda tras el minuto 30,
  // 13-12-2026: en el ranking de tiempo cuentan antes que el tiempo, ver rkColsHtml en js/ui.js)
  const runOf = (h) => Object.assign({ at: h.at || 0, char: h.char, time: Math.floor(h.time || 0), kills: h.kills || 0, lvl: h.lvl || 1, win: !!h.win }, h.des ? { des: String(h.des) } : null, h.dif && h.dif !== 'normal' && SS.DIFICULTADES && SS.DIFICULTADES[h.dif] ? { dif: h.dif } : null,
    h.bo !== undefined && h.bo !== null ? { bo: (h.bo | 0) & 127, bl: (h.bl | 0) & 127 } : null);
  // (las bolas de dragón de una partida guardada: cuántas consiguió; 0 si no llegó a su búsqueda)
  const bolasDe = (r) => (r.bo && SS.bolasN ? SS.bolasN(r.bo) : 0);
  SS.runBolas = bolasDe;
  // Las dificultades desbloqueadas (14-12-2026; ver abre en js/data/dificultad.js): d.difOk { id: true }. De las partidas
  // guardadas, las que llegaron al minuto 30 (sin las del Desafío semanal); Normal siempre está abierta
  function difOkDe(runs) {
    const ok = {};
    if (SS.difAbreCon) for (const r of runs || []) if (r && !r.des) for (const k of SS.difAbreCon(r.dif || 'normal', Math.floor(r.time || 0))) ok[k] = true;
    return ok;
  }
  const difAbierta = (d, id) => !(SS.DIFICULTADES && SS.DIFICULTADES[id] && SS.DIFICULTADES[id].abre) || !!(d.difOk && d.difOk[id]);
  function pruneRuns(runs) {
    if (runs.length <= RUNS_MAX) return runs;
    const keep = new Set();
    for (const k of ['kills', 'time']) runs.slice().sort((a, b) => (k === 'time' ? bolasDe(b) - bolasDe(a) : 0) || b[k] - a[k]).slice(0, RUNS_TOP).forEach((r) => keep.add(r));
    let room = RUNS_MAX - keep.size;
    return runs.filter((r) => keep.has(r) || room-- > 0);
  }
  // la maestría de cada personaje sumando las partidas runs (las guardadas para Récords: las cuentas de antes del
  // 10-12-2026 empiezan con ella), sin las del Desafío semanal y en Normal (aún no había dificultades)
  function maeFromRuns(runs) {
    const out = {};
    for (const r of runs) {
      if (!r || r.des || !SS.CHARS[r.char]) continue;
      const m = out[r.char] || (out[r.char] = { pts: 0, runs: 0, time: 0, kills: 0, fin: 0 });
      const t = Math.max(0, Math.floor(+r.time || 0)), k = Math.max(0, Math.floor(+r.kills || 0));
      m.pts += SS.maePts(k, t); m.runs++; m.time += t; m.kills += k; if (r.win) m.fin++;
    }
    return out;
  }
  // las llaves de la mision o el logro (llaves: { llave: cuántas }) en la cuenta d
  function addKeys(d, llaves) { for (const k in llaves || {}) if (SS.KEY[k] && llaves[k] > 0) d.keys[k] = (d.keys[k] || 0) + llaves[k]; }
  // la cuenta que se está poniendo al día (migrate): las técnicas aprendidas con pergaminos (SS.learnedOf) se leen de ella
  // mientras tanto, y no de la que esté abierta
  let MIG = null;
  function migrate(d) {
    MIG = d;
    const f = fresh(d.name);
    // La Invocación se quitó el 01-12-2026 (ahora hay cajas en la Tienda): los tickets que quedaban pasan a ser llaves
    // normales, una por ticket (un ticket era una invocación y una llave normal es una caja: nadie pierde tiradas). Las
    // cuentas que ya existían no reciben las 3 llaves de las nuevas
    if (!d.keys || typeof d.keys !== 'object') { d.keys = { normal: Math.max(0, Math.floor(+d.tickets || 0)), rara: 0, legendaria: 0, unica: 0 }; }
    delete d.tickets; if (d.stats) delete d.stats.ticketsFound;
    for (const k of SS.KEYS) d.keys[k.id] = Math.max(0, Math.floor(+d.keys[k.id] || 0));
    // (Sellos de Voluntad, 09-12-2026: las cuentas de antes empiezan sin ninguno; una voluntad que ya no existe vuelve a
    // la innata)
    d.sellos = Math.max(0, Math.floor(+d.sellos || 0));
    for (const id in d.chars || {}) { const c = d.chars[id]; if (c && c.will !== undefined && !(SS.VOL && SS.VOL[c.will])) delete c.will; }
    // (Voluntades 2.0, 11-12-2026: la que despertó con un sello pasa a ser su voluntad adquirida, y sigue activa. Si es la
    // misma que su innata nueva, no hace falta guardarla; willInn, volver a la innata, solo con una adquirida)
    for (const id in d.chars || {}) {
      const c = d.chars[id]; if (!c || !SS.willInnate) continue;
      if (c.will !== undefined && c.will === SS.willInnate(id)) delete c.will;
      if (c.will === undefined || !c.willInn) delete c.willInn; else c.willInn = 1;
    }
    for (const k in d.keys) if (!SS.KEY[k]) delete d.keys[k];
    // (Objetos, 10-12-2026: las cuentas de antes empiezan sin ninguno. Si uno deja de existir, se devuelve lo que costó, y
    // el personaje que lo llevaba elegido se queda sin objeto)
    if (!d.objetos || typeof d.objetos !== 'object') d.objetos = {};
    for (const k in d.objetos) {
      const n = Math.max(0, Math.floor(+d.objetos[k] || 0));
      if (SS.SPECIALS && !SS.SPECIALS[k]) { d.ryo = (d.ryo || 0) + n * SS.objPrice(k); delete d.objetos[k]; } else if (!n) delete d.objetos[k]; else d.objetos[k] = n;
    }
    for (const id in d.chars || {}) { const c = d.chars[id]; if (c && c.objeto !== undefined && !(SS.SPECIALS && SS.SPECIALS[c.objeto])) delete c.objeto; }
    // (Pergaminos de Técnicas, 10-12-2026: las cuentas de antes empiezan sin ninguno. Los de un pergamino que deje de
    // existir se guardan igual, sin enseñarse, por si vuelve; las técnicas aprendidas son para siempre: si una deja de
    // salir en partida, no se usa, pero no se olvida)
    if (!d.pergaminos || typeof d.pergaminos !== 'object') d.pergaminos = {};
    for (const k in d.pergaminos) { const n = Math.max(0, Math.floor(+d.pergaminos[k] || 0)); if (n) d.pergaminos[k] = n; else delete d.pergaminos[k]; }
    for (const id in d.chars || {}) {
      const c = d.chars[id]; if (!c || c.tecnicas === undefined) continue;
      c.tecnicas = Array.isArray(c.tecnicas) ? c.tecnicas.filter((j, i, a) => typeof j === 'string' && a.indexOf(j) === i) : [];
      if (!c.tecnicas.length) delete c.tecnicas;
    }
    // (Desafío semanal, 10-12-2026: las cuentas de antes no lo han jugado nunca)
    if (!d.desafio || typeof d.desafio !== 'object' || typeof d.desafio.semana !== 'string') d.desafio = null;
    // (Dificultades y Maestría, 10-12-2026: las cuentas de antes juegan en Normal y empiezan con la maestría de las
    // partidas que siguen en Récords, en Normal, sin las del Desafío semanal: ver maeFromRuns)
    if (!SS.DIFICULTADES || !SS.DIFICULTADES[d.dif]) d.dif = 'normal';
    // (el candado de Difícil y Pesadilla, 14-12-2026: las cuentas de antes tienen desbloqueadas las que ya se ganaron en
    // las partidas que siguen en Récords, difOkDe; si la elegida sigue cerrada, la más difícil de las abiertas)
    if (!d.difOk || typeof d.difOk !== 'object') d.difOk = difOkDe(Array.isArray(d.runs) ? d.runs : Array.isArray(d.history) ? d.history : []);
    if (SS.DIF_ORDER && !difAbierta(d, d.dif)) d.dif = SS.DIF_ORDER.filter((k) => difAbierta(d, k)).pop() || 'normal';
    if (!d.maestria || typeof d.maestria !== 'object') d.maestria = maeFromRuns(Array.isArray(d.runs) ? d.runs : Array.isArray(d.history) ? d.history : []);
    for (const id in d.maestria) { const m = d.maestria[id]; if (!SS.CHARS[id] || !m || typeof m !== 'object') { delete d.maestria[id]; continue; } for (const k of ['pts', 'runs', 'time', 'kills', 'fin']) m[k] = Math.max(0, Math.floor(+m[k] || 0)); }
    if (d.foto !== null && !(d.foto && d.maestria[d.foto] && SS.maeHas(d.maestria[d.foto].pts, 'foto'))) d.foto = null;
    // (el Perfil, 14-12-2026: las cuentas de antes empiezan con lo de siempre, la foto del personaje escogido; lo que ya
    // no exista vuelve a lo de siempre)
    { const P0 = f.perfil, p = d.perfil && typeof d.perfil === 'object' ? d.perfil : (d.perfil = Object.assign({}, P0));
      for (const k in P0) if (p[k] === undefined) p[k] = P0[k];
      const has = (L, v) => !!(L && L.some((x) => x.id === v));
      if (!(p.foto === 'auto' || p.foto === 'icono' || (typeof p.foto === 'string' && SS.CHARS[p.foto.replace(/^mae:/, '')]))) p.foto = P0.foto;
      if (!has(SS.PF_MARCOS, p.marco)) p.marco = P0.marco;
      if (!has(SS.PF_BANNERS, p.banner)) p.banner = P0.banner;
      if (!has(SS.PF_FONDOS, p.fondo)) p.fondo = P0.fondo;
      if (p.titulo !== null && typeof p.titulo !== 'string') p.titulo = null;
      if (p.fav !== null && !SS.CHARS[p.fav]) p.fav = null; }
    // Hasta el 29-11-2026 solo se guardaban las 30 últimas partidas (d.history, para «Últimas partidas»): pasan a d.runs
    if (!Array.isArray(d.runs) && Array.isArray(d.history)) d.runs = d.history.map(runOf);
    delete d.history;
    for (const k in f) if (d[k] === undefined) d[k] = f[k];
    for (const k in f.stats) if (d.stats[k] === undefined) d.stats[k] = 0;
    // (30-11-2026: «sacudidas» pasa a «Menos sacudidas y destellos», al revés; el modo fácil se quita)
    if (d.settings.shake === false && d.settings.lowFx === undefined) d.settings.lowFx = true;
    delete d.settings.shake; delete d.settings.easy;
    for (const k in f.settings) if (d.settings[k] === undefined) d.settings[k] = f.settings[k];
    if (!d.settings.keys || typeof d.settings.keys !== 'object') d.settings.keys = {};
    delete d.settings.keys.ult; // (la tecla de la técnica definitiva, que se quitó el 02-12-2026)
    delete d.settings.zoom; // (el zoom de cámara de los ajustes se quitó el 21-11-2026: siempre a la distancia normal)
    // Partidas guardadas antiguas: se retiran equipo, cofres, trajes y variantes de color
    delete d.inventory; delete d.equipped; delete d.uidSeq; delete d.stats.fusions; delete d.stats.bestRarity; delete d.pity;
    if (d.stats.variants !== undefined) { delete d.stats.variants; delete d.ach.c3; }
    for (const id in d.favs) if (!SS.CHARS[id]) delete d.favs[id];
    for (const id in d.chars) { const c = d.chars[id]; delete c.skins; delete c.skin; delete c.variants; delete c.variant; if (!SS.CHARS[id]) delete d.chars[id]; }
    for (const k of ['f1', 'f2', 'f3', 'f4']) delete d.ach[k];
    // Las evoluciones de técnicas se quitaron el 02-12-2026: fuera su contador y sus logros (e1 y e2)
    delete d.stats.evos; delete d.ach.e1; delete d.ach.e2;
    // La partida ya no va por rondas sino por tiempo: fuera el récord de rondas, y las misiones de rondas pasan a minutos
    delete d.best;
    // Territorios (quitados el 29-11-2026, ver _retirado/territorios/): el récord de cada uno se queda en el récord de
    // tiempo de la cuenta, y cleared (el último completado) pasa a contar partidas que llegaron al minuto 30 (para
    // completar el territorio n hacía falta haberlo hecho n veces, así que nadie pierde logros)
    if (d.bestTime !== undefined || d.unlocked !== undefined) {
      d.stats.bestTime = Math.max(d.stats.bestTime || 0, ...Object.values(d.bestTime || {}).map((v) => +v || 0));
      d.stats.cleared = Math.max(d.stats.cleared || 0, d.runs.filter((r) => r.win).length);
      delete d.bestTime; delete d.unlocked;
    }
    // sus misiones: «Derrota a N enemigos en <territorio>» y «Aguanta 30 minutos en <territorio>», sin territorio
    if (d.daily) for (const o of d.daily.offers) {
      if (o.type === 'roundsChar') { o.type = 'timeChar'; if (SS.CHARS[o.key]) o.text = 'Sobrevive ' + o.goal + ' minutos con ' + SS.CHARS[o.key].short; }
      else if (o.type === 'killsIn') { o.type = 'kills'; o.key = null; o.text = 'Derrota a ' + o.goal + ' enemigos'; }
      else if (o.type === 'clear') { o.key = null; o.text = 'Aguanta 30 minutos en una partida'; }
      // (01-12-2026) las invocaciones pasan a ser cajas abiertas, y el premio en tickets, el de llaves de su rango
      else if (o.type === 'pulls') o.text = o.goal > 1 ? 'Abre ' + o.goal + ' cajas en la Tienda' : 'Abre 1 caja en la Tienda';
      if (!o.llaves) { const R = SS.MISSION_RANKS.find((x) => x.id === o.rank); o.llaves = Object.assign({}, R ? R.llaves : {}); }
      delete o.tk;
    }
    // Técnicas que cambiaron de id (04-12-2026, tarde): quien las había comprado en el Entrenamiento o las llevaba de
    // inicio tiene la nueva. Las Invocaciones se separan en dos técnicas, el Banco de Agua y las Criaturas de Sombra, y la
    // genérica, que era la única, se queda sin diseño (no sale en partida): en su lugar, el Banco de Agua. Las cinco
    // Trampas toman su nombre de la lista del usuario. (Desde el 05-12-2026, el Banco de Agua y las Criaturas de Sombra se
    // llaman Death Swarm y Manipulación de Espíritus Malditos; los id no cambian.)
    const RENAMED = { invocacion: 'bancodeagua', fuegomaldito: 'amaterasu', espinasdesombra: 'costuradesombras',
      plagadeinsectos: 'enjambredeinsectos', semillaparasita: 'brotesmalditos', arbolespectral: 'ataduradelarbol' };
    const renamed = (l) => (Array.isArray(l) ? l.map((j) => RENAMED[j] || j).filter((j, i, a) => a.indexOf(j) === i) : l);
    for (const id in d.chars) { const c = d.chars[id]; c.techs = renamed(c.techs); c.loadout = renamed(c.loadout); }
    // Personajes, enemigos y técnicas retirados: fuera de la selección, el historial y las misiones.
    // Si no tiene ninguno seleccionable, la selección queda vacía (null) hasta que consiga uno.
    for (const id in d.chars) if (d.chars[id].loadout) d.chars[id].loadout = d.chars[id].loadout.filter((j) => SS.JUTSU[j]);
    // toda cuenta tiene el personaje inicial
    if (SS.STARTER && SS.CHARS[SS.STARTER]) { const s = d.chars[SS.STARTER] || (d.chars[SS.STARTER] = { owned: true, rank: 0, loadout: [] }); s.owned = true; }
    // El Entrenamiento es de cada personaje (desde el 18-11-2026): sus mejoras (training) y sus técnicas iniciales
    // compradas (techs) van en su ficha. El de antes, de toda la cuenta (d.training), pasa entero a cada personaje que
    // ya se tenía, así nadie pierde nada (los que se consigan después empiezan sin entrenar)
    // Técnicas retiradas del juego: quien la había comprado en el Entrenamiento de un personaje recupera lo que costó
    // (SS.START_COST); si la llevaba de inicio, empieza con su técnica gratis. (Kirin y el Oni Giri estuvieron aquí unas
    // horas del 05-12-2026: se retiraron y volvieron esa noche con un diseño nuevo y el mismo id; quien entró mientras no
    // estaban recuperó lo que costaron, y quien no, los conserva. El Oni Giri nuevo es de Viento: si lo tenía comprado un
    // personaje que no es de Viento, se le devuelve por la regla de los tipos, abajo.)
    const RETIRED = [];
    for (const id in d.chars) {
      const c = d.chars[id]; if (!c.training) c.training = {}; c.techs = Array.isArray(c.techs) ? c.techs : [];
      d.ryo += c.techs.filter((j) => RETIRED.includes(j) && !SS.JUTSU[j]).length * (SS.START_COST || 0);
      c.techs = c.techs.filter((j) => SS.JUTSU[j]);
    }
    // Desde el 05-12-2026 cada personaje solo usa las técnicas de su tipo (SS.jutsuFits, js/data/tipos.js). Las que había
    // comprado en su Entrenamiento y ya no puede usar, o que ahora le salen gratis (su técnica de serie es ahora una de su
    // tipo: Save.freeStart), se le quitan y se devuelve lo que costaron (SS.START_COST cada una). Si llevaba de inicio una
    // que ya no es suya, empieza con la gratis (Save.startTech)
    if (SS.jutsuFits) for (const id in d.chars) {
      const c = d.chars[id], ch = SS.CHARS[id]; if (!ch || !c.techs.length) continue;
      const free = Save.freeStart(id), keep = c.techs.filter((j) => j !== free && SS.jutsuFits(ch, j));
      if (keep.length < c.techs.length) { d.ryo += (c.techs.length - keep.length) * (SS.START_COST || 0); c.techs = keep; }
    }
    // Desde el 08-12-2026 ya no se compran las técnicas iniciales una a una: el Movimiento Inicial del Entrenamiento deja
    // elegir cualquiera, y se compra en cada personaje. (El 08-12-2026, quien había comprado técnicas en un personaje lo
    // tuvo desbloqueado gratis en él.) El 09-12-2026, a petición, se quita a todos (d.inicialReset: una sola vez) y hay que
    // comprarlo de nuevo en cada personaje: se devuelve lo pagado, las técnicas compradas (SS.START_COST cada una) o, sin
    // ellas, el Movimiento Inicial (su precio). Empiezan con su habilidad básica (Save.startTech)
    if (!d.inicialReset) {
      const t = SS.TRAINING && SS.TRAINING.find((x) => x.id === 'inicial');
      for (const id in d.chars) {
        const c = d.chars[id];
        if (c.techs.length) d.ryo += c.techs.length * (SS.START_COST || 0);
        else if (c.training.inicial && t) d.ryo += SS.trainCost(t, 0);
        c.techs = []; delete c.training.inicial;
      }
      d.inicialReset = 1;
    }
    if (d.training) {
      for (const id in d.chars) { const c = d.chars[id]; if (c.owned) for (const t in d.training) c.training[t] = Math.max(c.training[t] || 0, d.training[t] || 0); }
      delete d.training;
    }
    // Desde el 20-11-2026 el Entrenamiento sube los niveles base de las habilidades pasivas (js/data/progression.js). Las
    // mejoras de antes que eran una pasiva pasan a la suya con lo mismo que daban (redondeando hacia arriba: nadie
    // pierde; Fuerza Ninja 10, +50 %, → Potencia 5), y las que no eran ninguna (Fortuna, Voluntad Inquebrantable) se
    // quitan y se devuelven sus ShuriKoins
    for (const id in d.chars) {
      const c = d.chars[id], tr = c.training || {};
      for (const k in OLD_TRAIN) {
        if (!tr[k]) continue;
        const [pid, ratio] = OLD_TRAIN[k], t = SS.TRAINING.find((x) => x.id === pid);
        if (t) tr[pid] = Math.max(tr[pid] || 0, Math.min(t.max, Math.ceil(tr[k] * ratio - 1e-9)));
        delete tr[k];
      }
      for (const k in OLD_GONE) {
        if (!tr[k]) continue;
        for (let l = 0; l < tr[k]; l++) d.ryo += Math.round((OLD_GONE[k] * Math.pow(1.45, l)) / 10) * 10; // lo que costó (el precio de entonces)
        delete tr[k];
      }
      // Desde el 21-11-2026 cada mejora del Entrenamiento llega a menos niveles (SS.TRAINING, max): los comprados por encima
      // se quitan y se devuelve lo que costaron (al precio de cada nivel)
      for (const t of SS.TRAINING) {
        if (!(tr[t.id] > t.max)) continue;
        for (let l = t.max; l < tr[t.id]; l++) d.ryo += SS.trainCost(t, l);
        tr[t.id] = t.max;
      }
    }
    if (!d.chars[d.selected] || !d.chars[d.selected].owned) d.selected = SS.CHAR_ORDER.find((id) => d.chars[id] && d.chars[id].owned) || null;
    // (el Prestigio, 16-12-2026: el de cada personaje, d.chars[id].prest, al día; el de toda la cuenta de las primeras
    // horas, d.prest, ya no existe y no se pasa a nadie: no se sabe de qué personaje era)
    delete d.prest;
    for (const id in d.chars) {
      const c = d.chars[id]; if (c.prest === undefined) continue;
      const P = c.prest; if (!P || typeof P !== 'object') { delete c.prest; continue; }
      P.n = Math.max(0, Math.min(SS.PRESTIGIO ? SS.PRESTIGIO.max : 50, Math.floor(+P.n || 0)));
      P.jefes = Math.max(0, Math.floor(+P.jefes || 0)); P.kills = Math.max(0, Math.floor(+P.kills || 0));
      if (P.min !== undefined && !(P.min && typeof P.min === 'object' && SS.CHARS[P.min.id])) delete P.min;
    }
    d.stats.chars = Object.values(d.chars).filter((c) => c.owned).length;
    d.runs = pruneRuns(d.runs.filter((r) => SS.CHARS[r.char]));
    // (las misiones de una técnica que aún no sale en partida, por no tener diseño, también se quitan)
    // (y la de encontrar tickets en combate, que ya no hay: 01-12-2026)
    // (y las de evolucionar una técnica, derrotar a enemigos de un tipo o a un jefe, que ya no cuentan: 02-12-2026)
    const gone = (o) => o.type === 'fusions' || o.type === 'tickets' ||(o.type === 'timeChar' && !SS.CHARS[o.key]) || (o.type === 'dmgJutsu' && !(SS.jutsuReady ? SS.jutsuReady(o.key) : SS.JUTSU[o.key]))
      || o.type === 'evo' || o.type === 'killsType' || o.type === 'boss'
      // (riftWin: «vence a <jefe> en <grieta>», de cuando cada grieta tenía su jefe; ahora sale uno al azar: riftBoss)
      || o.type === 'riftWin' || (o.type === 'riftBoss' && !SS.riftBosses().includes(o.key))
      // (y las de una técnica que ninguno de sus personajes puede usar: desde el 05-12-2026, solo las de su tipo)
      || (o.type === 'dmgJutsu' && SS.jutsuFits && !Object.keys(d.chars).some((id) => d.chars[id].owned && SS.CHARS[id] && SS.jutsuFits(SS.CHARS[id], o.key)));
    if (d.daily) { d.daily.offers = d.daily.offers.filter((o) => !gone(o)); d.daily.active = d.daily.active.filter((id) => d.daily.offers.some((o) => o.id === id)); }
    MIG = null;
    return d;
  }
  // las técnicas que el personaje id ha aprendido con Pergaminos de Técnicas (lista de id de SS.JUTSU; vacía si ninguna):
  // las lee SS.jutsuFits (js/data/tipos.js) para que cuenten como las de su tipo
  const NONE = [];
  // (en el Desafío semanal, el personaje prestado juega sin ellas: SS.prestado, lo pone la partida mientras dura)
  SS.learnedOf = (id) => { if (SS.prestado && SS.prestado === id) return NONE; const d = MIG || (SS.Save && SS.Save.data), c = d && d.chars && d.chars[id]; return (c && Array.isArray(c.tecnicas) && c.tecnicas) || NONE; };

  const Save = {
    data: null,
    profiles() { try { return JSON.parse(ls.get(PKEY) || '[]'); } catch (e) { return []; } },
    setProfiles(p) { ls.set(PKEY, JSON.stringify(p)); },
    current() { return ls.get(CKEY); },
    // Crea o inicia sesión con una cuenta local (nombre + PIN opcional)
    login(name, pin) {
      name = cleanName(name);
      if (!name) return { ok: false, msg: 'Escribe un nombre ninja.' };
      const list = this.profiles();
      let p = list.find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (p) {
        if (p.pin && p.pin !== pinHash(name, pin || '')) return { ok: false, msg: 'PIN incorrecto.' };
      } else {
        p = { name, pin: pin ? pinHash(name, pin) : null, created: Date.now() };
        list.push(p); this.setProfiles(list);
        ls.set(DKEY + p.name.toLowerCase(), JSON.stringify(fresh(p.name)));
      }
      ls.set(CKEY, p.name);
      this.load(p.name);
      return { ok: true, created: !p.pin && !pin ? true : undefined };
    },
    logout() { ls.del(CKEY); this.data = null; },
    // Borra la cuenta entera de este dispositivo (Ajustes → Cuenta, 30-11-2026): su progreso y su nombre de la lista de
    // cuentas, y cierra la sesión. No se puede deshacer (salvo con un código de transferencia que se hubiera guardado)
    deleteAccount() {
      const d = this.data; if (!d) return;
      const n = d.name.toLowerCase();
      ls.del(DKEY + n);
      this.setProfiles(this.profiles().filter((p) => p.name.toLowerCase() !== n));
      this.logout();
    },
    load(name) {
      let d = null;
      try { d = JSON.parse(ls.get(DKEY + name.toLowerCase()) || 'null'); } catch (e) { d = null; }
      const ryo0 = d && d.ryo;
      this.data = migrate(d || fresh(name));
      // si al ponerse al día se ha devuelto algo (técnicas que ya no puede usar o retiradas), se guarda ya: si no, se
      // volvería a devolver en cada carga hasta que algo guardase la cuenta
      if (d && this.data.ryo !== ryo0) this.persist();
      this.ensureDaily();
      return this.data;
    },
    persist() { if (this.data) { this.data.savedAt = Date.now(); ls.set(DKEY + this.data.name.toLowerCase(), JSON.stringify(this.data)); } },
    // ---- Código de transferencia (mover el progreso entre dispositivos) ----
    exportCode() {
      const json = JSON.stringify(this.data);
      const b64 = btoa(unescape(encodeURIComponent(json)));
      return 'SS1-' + (PX.strHash(json) >>> 0).toString(36) + '-' + b64;
    },
    importCode(code) {
      try {
        const m = /^SS1-([0-9a-z]+)-(.+)$/.exec(code.trim());
        if (!m) return { ok: false, msg: 'El código no tiene el formato correcto.' };
        const json = decodeURIComponent(escape(atob(m[2])));
        if ((PX.strHash(json) >>> 0).toString(36) !== m[1]) return { ok: false, msg: 'El código está dañado o incompleto.' };
        const raw = JSON.parse(json), name = raw && typeof raw === 'object' && cleanName(raw.name);
        const S = raw && raw.settings && typeof raw.settings === 'object' ? raw.settings : null;
        if (!name || !teclasOk(S && S.keys) || manipulado(Object.assign({}, raw, { name: '', settings: S && Object.assign({}, S, { keys: null }) })))
          return { ok: false, msg: 'El código está dañado o incompleto.' };
        raw.name = name;
        const d = migrate(raw);
        const list = this.profiles();
        if (!list.find((x) => x.name.toLowerCase() === d.name.toLowerCase())) { list.push({ name: d.name, pin: null, created: d.created || Date.now() }); this.setProfiles(list); }
        ls.set(DKEY + d.name.toLowerCase(), JSON.stringify(d));
        ls.set(CKEY, d.name);
        this.load(d.name);
        return { ok: true, msg: 'Progreso de «' + d.name + '» importado.' };
      } catch (e) { return { ok: false, msg: 'No se pudo leer el código.' }; }
    },

    // ---- Economía ----
    spend(ryo) { const d = this.data; if (d.ryo < ryo) return false; d.ryo -= ryo; this.persist(); return true; },
    charState(id) { const d = this.data; if (!d.chars[id]) d.chars[id] = { owned: false, rank: 0, loadout: SS.CHARS[id].start.slice(), training: {}, techs: [] }; return d.chars[id]; },
    // ---- Entrenamiento (de cada personaje; ver SS.START_JUTSU en js/data/progression.js) ----
    // nivel de la mejora tid en el personaje id
    trainLevel(id, tid) { const c = this.data.chars[id]; return (c && c.training && c.training[tid]) || 0; },
    // su técnica inicial gratis, siempre de su tipo (desde el 05-12-2026; SS.charJutsus, js/data/tipos.js): la de su
    // ficha (start) o, si no tiene, la primera de sus favoritas (pool) que sea de su tipo o, si tampoco, la primera de su
    // tipo principal (en el orden de SS.GENERIC_JUTSU) o de cualquiera de los suyos. Si no tuviera ninguna de su tipo que
    // salga en partida, SS.START_JUTSU. (Antes: la de su ficha o, si no, SS.START_JUTSU, la Bijudama)
    freeStart(id) {
      const ch = SS.CHARS[id], mine = SS.charJutsus ? SS.charJutsus(id) : [], t0 = ch && ch.tipos && ch.tipos[0];
      const pick = (l) => (l || []).find((j) => mine.includes(j));
      return (ch && (pick(ch.start) || pick(ch.pool))) || mine.find((j) => SS.JUTSU[j].tipo === t0) || mine[0] || SS.START_JUTSU;
    },
    // las técnicas iniciales que puede elegir: con el Movimiento Inicial del Entrenamiento (desde el 08-12-2026), todas las
    // suyas (SS.charJutsus); sin él, solo la gratis. (Antes: la gratis y las compradas una a una, c.techs)
    startTechs(id) {
      const ch = SS.CHARS[id], free = this.freeStart(id);
      const l = this.trainLevel(id, 'inicial') > 0 && SS.charJutsus ? [free].concat(SS.charJutsus(id)) : [free];
      return l.filter((j, i, a) => SS.jutsuReady(j) && (!SS.jutsuFits || SS.jutsuFits(ch, j)) && a.indexOf(j) === i);
    },
    // con la que empieza la partida: la elegida (loadout) o, si ya no la tiene o no sale en partida, la gratis
    startTech(id) { const own = this.startTechs(id), j = (this.charState(id).loadout || [])[0]; return own.includes(j) ? j : own[0]; },
    // los niveles de Entrenamiento que lleva comprados (todas sus mejoras sumadas): el «nivel» del personaje en el
    // selector de arriba del Entrenamiento (09-12-2026), que los ordena de más a menos
    trainTotal(id) { const c = this.data.chars[id], tr = (c && c.training) || {}; return SS.TRAINING.reduce((s, t) => s + Math.min(t.max, tr[t.id] || 0), 0); },
    // ---- Prestigio, Voluntad legendaria (16-12-2026; ver js/data/prestigio.js) ----
    // el de cada personaje (desde el 16-12-2026 22:18 UTC, a petición: la bonificación, solo para él): d.chars[id].prest =
    // { n (sus prestigios, 0 a 50), at (cuándo el último), jefes y kills (lo que lleva para el siguiente), min: { id (el
    // personaje de la misión 4), ok (si ya ha llegado al minuto) } }. La misión 1 (todas sus mejoras al máximo) no se
    // guarda: se mira en el momento. Lo pone la primera vez que hace falta (al verlo en el Entrenamiento o al jugar con
    // él), con el personaje de la misión 4 al azar entre los demás (SS.prestOtro), y se guarda ya, para que no cambie al
    // volver a cargar; si ese ya no está, o era él mismo (con un solo personaje) y ya tienes otro, otro. null si no lo
    // tienes
    prest(id) {
      const d = this.data, c = d.chars[id]; if (!c || !c.owned || !SS.CHARS[id]) return null;
      let cambia = false;
      if (!c.prest || typeof c.prest !== 'object') { c.prest = { n: 0, jefes: 0, kills: 0 }; cambia = true; }
      const P = c.prest;
      if (P.n < SS.PRESTIGIO.max) {
        const owned = this.prestOwned(), M = P.min, vale = M && typeof M === 'object' && SS.CHARS[M.id] && owned.includes(M.id);
        if (!vale || (M.id === id && !M.ok && owned.length > 1)) { P.min = { id: SS.prestOtro(owned, id), ok: false }; cambia = true; }
        P.jefes = P.jefes || 0; P.kills = P.kills || 0;
      }
      if (cambia) this.persist();
      return P;
    },
    // los personajes que tienes, en su orden
    prestOwned() { const d = this.data; return SS.CHAR_ORDER.filter((x) => d.chars[x] && d.chars[x].owned); },
    // Las cuatro misiones de su siguiente prestigio, para la pantalla: { id (de SS.PREST_MIS), char, have, meta, done }
    // (y, la 1, lv y max: sus niveles; la 4, min: el minuto). [] con los 50 o si no lo tienes
    prestMis(id) {
      const P = this.prest(id); if (!P || P.n >= SS.PRESTIGIO.max) return [];
      const T = SS.prestTramo(P.n + 1), lv = this.trainTotal(id), max = SS.trainMaxTotal();
      return [
        { id: 'mejoras', char: id, have: lv >= max ? 1 : 0, meta: 1, done: lv >= max, lv, max },
        { id: 'jefes', char: id, have: Math.min(T.jefes, P.jefes), meta: T.jefes, done: P.jefes >= T.jefes },
        { id: 'kills', char: id, have: Math.min(T.kills, P.kills), meta: T.kills, done: P.kills >= T.kills },
        { id: 'min', char: P.min.id, have: P.min.ok ? 1 : 0, meta: 1, done: P.min.ok, min: T.min },
      ];
    },
    // si ya puede prestigiar (las cuatro misiones hechas y menos de 50)
    prestListo(id) { const M = this.prestMis(id); return M.length === 4 && M.every((x) => x.done); },
    // Prestigiar (tras confirmarlo en la ventana): su Entrenamiento vuelve a 0 (lo elegido en él, como su Movimiento
    // Inicial o sus sellos, se queda guardado para cuando lo vuelva a comprar: solo cuenta con sus mejoras), un prestigio
    // más y las misiones del siguiente, con otro personaje en la 4. Todo lo demás se queda. Se guarda de una vez.
    // { ok, n (los prestigios que tiene ya), id } o { ok: false, msg }
    prestigiar(id) {
      const d = this.data, c = d.chars[id], P = this.prest(id), max = SS.PRESTIGIO.max;
      if (!P) return { ok: false, msg: 'Completa las cuatro misiones.' };
      if (P.n >= max) return { ok: false, msg: `${SS.CHARS[id].short} ya tiene los ${max} prestigios.` };
      if (!this.prestListo(id)) return { ok: false, msg: 'Completa las cuatro misiones.' };
      c.training = {};
      P.n += 1; P.at = Date.now();
      if (P.n >= max) { delete P.jefes; delete P.kills; delete P.min; }
      else { P.jefes = 0; P.kills = 0; P.min = { id: SS.prestOtro(this.prestOwned(), id, P.min.id), ok: false }; }
      this.persist();
      return { ok: true, n: P.n, id };
    },
    // Lo de una partida para las misiones (desde applyRun; no en el Desafío semanal ni en las de prueba): los jefes y los
    // enemigos derrotados, para el personaje con el que has jugado; y el minuto, para los que lo piden con él (su misión
    // 4). Solo lo que cambia, para los resultados, uno por personaje: [{ char, n (el prestigio que busca), cambios:
    // [{ id, before, after, meta, nueva (si se acaba de completar) }], listo }] o null si no ha cambiado nada
    prestRun(charId, jefes, kills, secs) {
      const d = this.data, max = SS.PRESTIGIO.max, out = [];
      const P = this.prest(charId);
      if (P && P.n < max) {
        const T = SS.prestTramo(P.n + 1), cambios = [];
        const suma = (k, add, meta) => {
          if (!(add > 0) || P[k] >= meta) return;
          const before = P[k]; P[k] = Math.min(meta, before + add);
          cambios.push({ id: k, before, after: P[k], meta, nueva: P[k] >= meta });
        };
        suma('jefes', jefes, T.jefes);
        suma('kills', kills, T.kills);
        // (con un solo personaje, la 4 también es con él)
        if (P.min.id === charId && !P.min.ok && secs >= T.min * 60) { P.min.ok = true; cambios.push({ id: 'min', before: 0, after: 1, meta: 1, nueva: true }); }
        if (cambios.length) out.push({ char: charId, n: P.n + 1, cambios, listo: this.prestListo(charId) });
      }
      for (const id of SS.CHAR_ORDER) {
        const c = d.chars[id], Q = c && c.owned && c.prest;
        if (id === charId || !Q || !(Q.n < max) || !Q.min || Q.min.id !== charId || Q.min.ok) continue;
        if (secs < SS.prestTramo(Q.n + 1).min * 60) continue;
        Q.min.ok = true;
        out.push({ char: id, n: Q.n + 1, cambios: [{ id: 'min', before: 0, after: 1, meta: 1, nueva: true }], listo: this.prestListo(id) });
      }
      return out.length ? out : null;
    },
    // las habilidades que tiene selladas con el Fūinjutsu (09-12-2026): las elegidas (d.chars[id].veto), hasta tantas
    // como niveles tenga, y solo de las que le pueden salir (SS.charPool). La partida las lee igual: SS.sealedOf
    sealed(id) { return SS.sealedOf(this.data.chars[id], id); },
    // ---- Segundo movimiento inicial (10-12-2026) ----
    // las que puede elegir como segunda: todas las suyas (las del Movimiento Inicial, SS.charJutsus) menos la primera
    // (Save.startTech) y las selladas con el Fūinjutsu
    secondTechs(id) {
      const ch = SS.CHARS[id], first = this.startTech(id), sealed = this.sealed(id);
      return (SS.charJutsus ? SS.charJutsus(id) : []).filter((j) => j !== first && !sealed.includes(j) && SS.jutsuReady(j) && (!SS.jutsuFits || SS.jutsuFits(ch, j)));
    },
    // la segunda con la que empieza: la elegida (d.chars[id].second) si tiene Mil Técnicas y el Segundo movimiento inicial
    // y aún la puede elegir; si no, null (con Mil Técnicas, la partida le da otra al azar: js/game.js → initPlayer)
    secondTech(id) {
      const c = this.data.chars[id]; if (!c || !c.second) return null;
      if (this.trainLevel(id, 'repertorio') <= 0 || this.trainLevel(id, 'segundo') <= 0) return null;
      return this.secondTechs(id).includes(c.second) ? c.second : null;
    },
    // ---- Objetos de la Tienda (10-12-2026; ver SS.OBJ_PRICE en js/data/shop.js) ----
    // cuántos tiene del objeto oid (o de todos, sin oid)
    objCount(oid) { const o = (this.data && this.data.objetos) || {}; return oid ? o[oid] || 0 : Object.values(o).reduce((s, n) => s + n, 0); },
    // compra n del objeto oid con ShuriKoins. Devuelve cuántos ha recibido (0 si no le llega)
    buyObj(oid, n = 1) {
      if (!SS.SPECIALS[oid] || !(n > 0) || !this.spend(SS.objPrice(oid) * n)) return 0;
      const o = this.data.objetos || (this.data.objetos = {});
      o[oid] = (o[oid] || 0) + n; this.persist();
      return n;
    },
    // el objeto que el personaje id lleva elegido para empezar la partida (con el Objeto inicial comprado; si no, null).
    // Puede que no le quede ninguno: entonces empieza sin él (useStartObj)
    startObj(id) {
      const c = this.data.chars[id]; if (!c || !c.objeto || !SS.SPECIALS[c.objeto]) return null;
      return this.trainLevel(id, 'objeto') > 0 ? c.objeto : null;
    },
    // le pone (o le quita, con null) el objeto con el que empieza
    setStartObj(id, oid) { const c = this.charState(id); if (oid && SS.SPECIALS[oid]) c.objeto = oid; else delete c.objeto; this.persist(); },
    // al empezar una partida (js/ui.js → startGame): si lleva un objeto elegido y le queda alguno, gasta uno y lo devuelve
    // (la partida empieza con él puesto); si no, null
    useStartObj(id) {
      const oid = this.startObj(id); if (!oid || this.objCount(oid) < 1) return null;
      const o = this.data.objetos; if (--o[oid] <= 0) delete o[oid];
      this.persist();
      return oid;
    },
    // ---- Pergaminos de Técnicas (10-12-2026; ver js/data/pergaminos.js) ----
    // cuántos tiene sin usar del pergamino pid (o de todos los que se venden, sin pid)
    pergCount(pid) {
      const o = (this.data && this.data.pergaminos) || {};
      return pid ? o[pid] || 0 : SS.pergList().reduce((s, p) => s + (o[p.id] || 0), 0);
    },
    // compra n del pergamino pid con ShuriKoins, si se vende hoy (SS.pergOnSale). Devuelve cuántos ha recibido (0 si no se
    // vende hoy o no le llega)
    buyPerg(pid, n = 1) {
      const p = SS.PERG[pid];
      if (!p || !(n > 0) || !SS.pergOnSale(pid) || !this.spend(SS.pergPrecio(p) * n)) return 0;
      const o = this.data.pergaminos || (this.data.pergaminos = {});
      o[pid] = (o[pid] || 0) + n; this.persist();
      return n;
    },
    // las técnicas que el personaje id ha aprendido con pergaminos (las que salen en partida)
    learned(id) { return SS.learnedOf(id).filter((j) => SS.jutsuReady(j)); },
    // cómo está el personaje id con el pergamino pid:
    //   'learned' ya la ha aprendido · 'tipo' ya la usa por su tipo · 'nope' no es compatible · 'notOwned' no es tuyo ·
    //   'ok' se la puede enseñar
    pergState(pid, id) {
      const p = SS.PERG[pid], ch = SS.CHARS[id];
      if (!p || !ch) return 'nope';
      if (SS.learnedOf(id).includes(p.jutsu)) return 'learned';
      if (SS.jutsuFitsTipo(ch, p.jutsu)) return 'tipo';
      if (!(p.chars || []).includes(id)) return 'nope';
      const c = this.data.chars[id];
      return c && c.owned ? 'ok' : 'notOwned';
    },
    // los personajes a los que ahora mismo se lo puede enseñar
    pergTargets(pid) { const p = SS.PERG[pid]; return p ? SS.pergChars(p).filter((id) => this.pergState(pid, id) === 'ok') : []; },
    // usa el pergamino pid con el personaje id: gasta uno y la técnica queda aprendida para siempre en su ficha. Solo
    // fuera de las partidas, con uno en la mochila y en un personaje tuyo, compatible y que aún no la use
    usePerg(pid, id) {
      const p = SS.PERG[pid], ch = SS.CHARS[id];
      if (!p || !ch) return { ok: false, msg: 'Ese pergamino no existe.' };
      if (SS.UI && SS.UI.game && SS.UI.game()) return { ok: false, msg: 'Los pergaminos solo se pueden usar fuera de las partidas.' };
      if (this.pergCount(pid) < 1) return { ok: false, msg: 'No te queda ningún pergamino de esta técnica.' };
      const st = this.pergState(pid, id);
      if (st === 'learned') return { ok: false, msg: ch.short + ' ya ha aprendido esta técnica.' };
      if (st === 'tipo') return { ok: false, msg: ch.short + ' ya usa esta técnica por su tipo.' };
      if (st === 'nope') return { ok: false, msg: ch.short + ' no puede aprender esta técnica.' };
      if (st === 'notOwned') return { ok: false, msg: 'Aún no tienes a ' + ch.short + '.' };
      const o = this.data.pergaminos; if (--o[pid] <= 0) delete o[pid];
      const c = this.charState(id); c.tecnicas = (Array.isArray(c.tecnicas) ? c.tecnicas : []).concat(p.jutsu);
      this.persist();
      return { ok: true };
    },
    ownChar(id) {
      const d = this.data, st = this.charState(id);
      if (st.owned) return false;
      st.owned = true; d.stats.chars = Object.values(d.chars).filter((c) => c.owned).length;
      return true;
    },
    // Progreso de la Colección: personajes reunidos (en total o de un anime)
    collection(anime) {
      const d = this.data, ids = SS.CHAR_ORDER.filter((id) => !anime || anime === 'all' || SS.CHARS[id].anime === anime), total = ids.length;
      const chars = ids.filter((id) => d.chars[id] && d.chars[id].owned).length;
      return { chars, total, pct: total ? Math.round((chars / total) * 100) : 0 };
    },
    isFav(id) { return !!this.data.favs[id]; },
    toggleFav(id) { const f = this.data.favs; if (f[id]) delete f[id]; else f[id] = 1; this.persist(); return !!f[id]; },

    // ---- Voluntades (09-12-2026; ver js/data/voluntades.js) ----
    // los Sellos de Voluntad que tiene
    sellos() { return (this.data && this.data.sellos) || 0; },
    // compra en la Tienda el objeto itemId de SS.SELLOS (el sello suelto o el pack de tres) con ShuriKoins. Devuelve
    // cuántos sellos ha recibido (0 si no le llega)
    buySellos(itemId) {
      const it = SS.SELLOS.find((x) => x.id === itemId); if (!it || !this.spend(it.price)) return 0;
      this.data.sellos = this.sellos() + it.n; this.persist();
      return it.n;
    },
    // la voluntad activa del personaje id (la adquirida, salvo que haya vuelto a la innata) y la adquirida (la última que
    // despertó con un sello; null si no tiene). Voluntades 2.0, 11-12-2026: ver js/data/voluntades.js
    willOf(id) { return SS.willOf(id, this.data.chars[id]); },
    willAdq(id) { return SS.willAdq(id, this.data.chars[id]); },
    // le despierta la voluntad wid gastando un Sello de Voluntad: pasa a ser su voluntad adquirida (sustituye a la de
    // antes) y la activa. Solo fuera de las partidas, a un personaje que se tiene, por una que no sea ni su innata ni su
    // adquirida (esas se activan gratis: useWill) y que se pueda elegir (SS.willBlocked). Devuelve { ok, msg }
    setWill(id, wid) {
      const c = this.data.chars[id], V = SS.VOL[wid];
      if (!c || !c.owned || !V) return { ok: false, msg: 'No puedes cambiar la voluntad de este personaje.' };
      if (SS.UI && SS.UI.game && SS.UI.game()) return { ok: false, msg: 'La voluntad solo se puede cambiar fuera de las partidas.' };
      if (wid === SS.willInnate(id)) return { ok: false, msg: 'Es su voluntad innata: la puedes activar gratis.' };
      if (wid === this.willAdq(id)) return { ok: false, msg: 'Ya es su voluntad adquirida: la puedes activar gratis.' };
      const why = SS.willBlocked(id, wid); if (why) return { ok: false, msg: why };
      if (this.sellos() < 1) return { ok: false, msg: 'Necesitas un Sello de Voluntad.' };
      this.data.sellos--;
      c.will = wid; delete c.willInn;
      this.persist();
      return { ok: true };
    },
    // activa gratis su voluntad innata o su adquirida (wid), fuera de las partidas. Devuelve { ok, msg }
    useWill(id, wid) {
      const c = this.data.chars[id], adq = this.willAdq(id);
      if (!c || !c.owned) return { ok: false, msg: 'No puedes cambiar la voluntad de este personaje.' };
      if (SS.UI && SS.UI.game && SS.UI.game()) return { ok: false, msg: 'La voluntad solo se puede cambiar fuera de las partidas.' };
      if (wid === this.willOf(id)) return { ok: false, msg: 'Ya es su voluntad activa.' };
      if (wid === SS.willInnate(id) && adq) c.willInn = 1;
      else if (wid === adq) delete c.willInn;
      else return { ok: false, msg: 'Solo puedes alternar gratis entre su voluntad innata y la adquirida.' };
      this.persist();
      return { ok: true };
    },

    // ---- Tienda: llaves y cajas (desde el 01-12-2026; ver js/data/shop.js) ----
    keyCount(k) { return (this.data.keys && this.data.keys[k]) || 0; },
    addKeys(llaves) { addKeys(this.data, llaves); this.persist(); },
    // (las llaves no se venden desde el mismo 01-12-2026: unas horas hubo buyKey, que las compraba con ShuriKoins)
    // abre la caja boxId de un anime gastando su llave: sale un personaje (SS.boxRoll); si ya lo tenía, ShuriKoins.
    // Devuelve { id, rarity, isNew, dupe, anime, box } o null (sin llave o sin personajes en ese anime)
    openBox(anime, boxId) { return this.openBoxes(anime, boxId, 1)[0] || null; },
    // abre n cajas iguales de golpe (las de «Abrir x10» y «x100», desde el 02-12-2026), una llave cada una (las que
    // haya, como mucho n), y se guarda una sola vez. Devuelve la lista de lo que ha salido, en orden (vacía si no hay
    // llave o personajes)
    openBoxes(anime, boxId, n) {
      const d = this.data, B = SS.BOX[boxId], out = []; if (!B) return out;
      n = Math.min(n, this.keyCount(B.key));
      for (let i = 0; i < n; i++) {
        const id = SS.boxRoll(anime, boxId); if (!id) break;
        d.keys[B.key]--;
        const rarity = SS.CHARS[id].rarity, isNew = this.ownChar(id), dupe = isNew ? 0 : SS.DUPE_RYO[rarity];
        d.ryo += dupe;
        d.stats.pulls++;
        out.push({ id, rarity, isNew, dupe, anime, box: boxId });
      }
      if (out.length) { this.missionEvent('pulls', null, out.length); this.persist(); }
      return out;
    },

    // ---- Misiones diarias: el «asistente de la Mesa de Misiones» ----
    ensureDaily() {
      const d = this.data, t = today(), old = d.daily;
      if (old && old.date === t) return;
      // las misiones terminadas y sin cobrar de otro día no se pierden: se quedan arriba de la Mesa, para cobrarlas
      // (pend; 17-12-2026, al revisar a petición si el número de las misiones se ponía al día bien: hasta entonces, al
      // cambiar el día desaparecían con su premio, aunque el aviso del menú las seguía contando)
      const pend = old ? (old.pend || []).concat(old.offers.filter((o) => old.active.includes(o.id) && !old.claimed[o.id] && (old.progress[o.id] || 0) >= o.goal)) : [];
      d.daily = { date: t, offers: this.genOffers(t, 0), active: [], progress: {}, claimed: {}, rerolls: 0, pend };
    },
    // las misiones aceptadas que aún no se han cobrado (en curso o terminadas): las que ocupan uno de los 3 huecos. Al
    // cobrar una, su hueco queda libre para aceptar otra (17-12-2026, a petición: «actualizar el número cuando ya las has
    // recogido»; hasta entonces las cobradas seguían contando: «Tienes 3/3 activas» y sin poder aceptar más ese día)
    missionsLive() { const dl = this.data.daily; return dl.active.filter((id) => !dl.claimed[id]).length; },
    rerollOffers() {
      const dl = this.data.daily, cost = dl.rerolls === 0 ? 0 : 300 * dl.rerolls;
      if (cost && !this.spend(cost)) return { ok: false, msg: 'Necesitas ' + cost + ' ShuriKoins.' };
      dl.rerolls++;
      const keep = dl.offers.filter((o) => dl.active.includes(o.id));
      const fresh2 = this.genOffers(dl.date, dl.rerolls).filter((o) => !keep.some((k) => k.text === o.text));
      dl.offers = keep.concat(fresh2).slice(0, Math.max(5, keep.length + 2));
      this.persist();
      return { ok: true };
    },
    genOffers(date, salt) {
      const d = this.data, r = PX.rng(PX.strHash(date + ':' + d.name + ':' + salt));
      const pick = (a) => a[Math.floor(r() * a.length)];
      const owned = SS.CHAR_ORDER.filter((id) => d.chars[id] && d.chars[id].owned);
      // (solo las que salen en partida y puede usar alguno de sus personajes: las de sus tipos, desde el 05-12-2026)
      const jutsus = (SS.GENERIC_JUTSU || []).filter((j) => SS.jutsuReady(j) && owned.some((id) => !SS.jutsuFits || SS.jutsuFits(SS.CHARS[id], j)));
      const rifts = SS.riftBosses(); // (los jefes que pueden salir en las grietas: sin ninguno, no se abren)
      // Cada plantilla solo se usa si existe lo que necesita (jefes, personajes, técnicas…). (Las de los territorios,
      // «en <territorio>», y la de sus jefes por minuto se quitaron con ellos el 29-11-2026)
      const T = [
        (k) => { const n = [150, 300, 500, 800, 1200][k]; return { type: 'kills', key: null, goal: n, text: 'Derrota a ' + n + ' enemigos' }; },
        owned.length && ((k) => { const c = pick(owned), n = [3, 6, 10, 15, 25][k]; return { type: 'timeChar', key: c, goal: n, text: 'Sobrevive ' + n + ' minutos con ' + SS.CHARS[c].short }; }),
        rifts.length && ((k) => { const n = [1, 1, 2, 3, 4][k]; return { type: 'riftEnter', key: null, goal: n, text: n > 1 ? 'Entra en ' + n + ' grietas dimensionales' : 'Entra en 1 grieta dimensional' }; }),
        rifts.length && ((k) => { const b = pick(rifts); return { type: 'riftBoss', key: b, goal: 1, text: 'Derrota a ' + SS.BOSSES[b].name + ' en una grieta dimensional', minK: 2 }; }),
        (k) => { const n = [3, 6, 10, 15, 22][k]; return { type: 'ramen', key: null, goal: n, text: 'Come ' + n + ' cuencos de ramen Ichiraku en combate' }; },
        (k) => { const n = [8, 12, 16, 22, 28][k]; return { type: 'lvl', key: null, goal: n, text: 'Alcanza el nivel ' + n + ' en una partida' }; },
        (k) => { const n = [1, 3, 5, 10, 20][k]; return { type: 'pulls', key: null, goal: n, text: n > 1 ? 'Abre ' + n + ' cajas en la Tienda' : 'Abre 1 caja en la Tienda' }; },
        jutsus.length && ((k) => { const j = pick(jutsus), n = [3000, 8000, 20000, 50000, 120000][k]; return { type: 'dmgJutsu', key: j, goal: n, text: 'Inflige ' + n.toLocaleString('es-ES') + ' de daño con ' + SS.JUTSU[j].name }; }),
        () => ({ type: 'clear', key: null, goal: 1, text: 'Aguanta 30 minutos en una partida', minK: 4 }),
      ].filter(Boolean);
      const out = [];
      for (let k = 0; k < 5; k++) {
        let o, guard = 0;
        do { o = pick(T)(k); guard++; } while (guard < 20 && ((o.minK && k < o.minK) || out.some((x) => x.text === o.text)));
        const R = SS.MISSION_RANKS[k];
        o.rank = R.id; o.ryo = R.ryo; o.llaves = Object.assign({}, R.llaves); o.id = date + ':' + salt + ':' + k;
        out.push(o);
      }
      return out;
    },
    acceptMission(id) { const dl = this.data.daily; if (this.missionsLive() >= 3 || dl.active.includes(id)) return false; dl.active.push(id); dl.progress[id] = 0; this.persist(); return true; },
    missionEvent(type, key, n) {
      const dl = this.data && this.data.daily; if (!dl) return;
      for (const o of dl.offers) {
        if (!dl.active.includes(o.id) || dl.claimed[o.id]) continue;
        if (o.type !== type) continue;
        if (o.key && key !== undefined && key !== null && o.key !== key) continue;
        if (o.key && (key === undefined || key === null)) continue;
        if (type === 'lvl') dl.progress[o.id] = Math.max(dl.progress[o.id] || 0, n);
        else dl.progress[o.id] = Math.min(o.goal, (dl.progress[o.id] || 0) + n);
      }
    },
    claimMission(id) {
      this.ensureDaily();
      const dl = this.data.daily;
      // (una de otro día, de pend: ya estaba terminada; al cobrarla, se va)
      const pi = (dl.pend || []).findIndex((x) => x.id === id);
      if (pi >= 0) { const o = dl.pend.splice(pi, 1)[0]; this.data.ryo += o.ryo; addKeys(this.data, o.llaves); this.persist(); return o; }
      const o = dl.offers.find((x) => x.id === id);
      if (!o || dl.claimed[id] || (dl.progress[id] || 0) < o.goal) return null;
      dl.claimed[id] = true; this.data.ryo += o.ryo; addKeys(this.data, o.llaves); this.persist();
      return o;
    },
    // ---- Logros ----
    achProgress(a) { const s = this.data.stats; return s[a.stat] || 0; },
    claimAch(id) { const a = SS.ACHIEVEMENTS.find((x) => x.id === id); if (!a || this.data.ach[id] || this.achProgress(a) < a.n) return null; this.data.ach[id] = 1; this.data.ryo += a.ryo; addKeys(this.data, a.llaves); this.persist(); return a; },
    pendingAch() { return SS.ACHIEVEMENTS.filter((a) => !this.data.ach[a.id] && this.achProgress(a) >= a.n).length; },
    // las misiones por cobrar: las de hoy terminadas y las de otros días (con el día al corriente: si no, tras la
    // medianoche contaba las de ayer)
    pendingMissions() { this.ensureDaily(); const dl = this.data.daily; return (dl.pend || []).length + dl.offers.filter((o) => dl.active.includes(o.id) && !dl.claimed[o.id] && (dl.progress[o.id] || 0) >= o.goal).length; },

    // ---- Desafío semanal (10-12-2026; ver js/data/desafio.js) ----
    // cómo está el desafío de esta semana (R: SS.desafioSemana()) en la cuenta: { jugado (ya ha gastado el intento),
    // premio (ya lo ha ganado), res (su resultado: { time, kills, lvl }, o null si no terminó) }
    desafio(R = SS.desafioSemana()) {
      const x = this.data && this.data.desafio, mine = !!(R && x && x.semana === R.semana);
      return { jugado: mine, premio: mine && !!x.premio, res: (mine && x.res) || null };
    },
    // gasta el intento de esta semana, al empezar la partida del desafío (y se guarda ya: aunque se cierre el juego,
    // queda gastado). false si ya lo había gastado
    desafioEmpezar(R) {
      if (!R || this.desafio(R).jugado) return false;
      this.data.desafio = { semana: R.semana, at: Date.now(), premio: false };
      this.persist();
      return true;
    },
    // el premio del desafío de la semana sem (al llegar a la meta, en la partida): las llaves, ya en la cuenta, y se
    // guarda. Solo una vez por semana: false si ya lo tenía (o es de otra semana)
    desafioPremio(sem) {
      const x = this.data && this.data.desafio;
      if (!x || x.semana !== sem || x.premio) return false;
      x.premio = true; addKeys(this.data, SS.DESAFIO.premio); this.persist();
      return true;
    },

    // ---- Resultado de una partida ----
    // Devuelve el récord de tiempo de la cuenta: { record (lo ha batido), prev (el anterior), best (el actual) }.
    // res.win: aguantó hasta el jefe final (minuto 30); res.keys: las llaves ganadas (la única, al llegar al minuto 30)
    applyRun(res) {
      const d = this.data, st = d.stats, s = res.stats, secs = Math.floor(res.time);
      d.ryo += res.ryo; addKeys(d, res.keys);
      st.kills += s.kills; st.bossKills += s.bossKills.length; st.riftsEntered += s.riftsEntered; st.riftWins += s.riftWins.length;
      st.runs++; st.playTime += res.time; st.ramen += s.ramen; st.bestLevel = Math.max(st.bestLevel, res.lvl);
      const prev = st.bestTime || 0, record = secs > prev;
      st.bestTime = Math.max(prev, secs);
      if (res.win) st.cleared = (st.cleared || 0) + 1;
      this.missionEvent('kills', null, s.kills);
      this.missionEvent('timeChar', res.charId, Math.floor(secs / 60));
      this.missionEvent('riftEnter', null, s.riftsEntered);
      for (const rw of s.riftWins) this.missionEvent('riftBoss', rw, 1); // (los jefes de las grietas vencidas)
      this.missionEvent('ramen', null, s.ramen);
      this.missionEvent('lvl', null, res.lvl);
      for (const j in s.dmgBy) this.missionEvent('dmgJutsu', j, Math.round(s.dmgBy[j]));
      if (res.win) this.missionEvent('clear', null, 1);
      // (la del Desafío semanal: su resultado, en d.desafio, si sigue siendo el de esa semana; y en las partidas, con su
      // semana, para su ranking)
      const des = res.desafio && res.desafio.semana;
      if (des && d.desafio && d.desafio.semana === des) d.desafio.res = { time: secs, kills: s.kills, lvl: res.lvl };
      d.runs.unshift(runOf({ at: Date.now(), char: res.charId, kills: s.kills, lvl: res.lvl, win: res.win, time: secs, des, dif: res.dif, bo: res.bolas ? res.bolas.ok : undefined, bl: res.bolas ? res.bolas.lost : undefined }));
      d.runs = pruneRuns(d.runs);
      // (el candado de las dificultades, 14-12-2026: llegar al minuto 30 en Normal abre Difícil, y en Difícil, Pesadilla;
      // no en el Desafío semanal ni en las partidas de prueba, res.prueba. difNueva: la que acaba de abrir, para los
      // resultados)
      let difNueva = null;
      if (!des && !res.prueba && SS.difAbreCon) for (const k of SS.difAbreCon(res.dif, secs)) if (!d.difOk[k]) { d.difOk[k] = true; difNueva = k; }
      // maestría del personaje (10-12-2026; ver js/data/maestria.js): sus puntos, con el premio de la dificultad, y lo
      // demás (sin el Desafío semanal: el personaje va prestado)
      // (las misiones del Prestigio, 16-12-2026: jefes del mapa y de las grietas y enemigos, para el suyo, y el minuto,
      // para los que lo piden con él; no en el Desafío semanal, con el personaje prestado, ni en las de prueba)
      const prest = !des && !res.prueba && SS.PRESTIGIO ? this.prestRun(res.charId, s.bossKills.length + s.riftWins.length, s.kills, secs) : null;
      let mae = null;
      if (!des && SS.CHARS[res.charId]) {
        const m = d.maestria[res.charId] || (d.maestria[res.charId] = { pts: 0, runs: 0, time: 0, kills: 0, fin: 0 });
        const before = m.pts, add = SS.maePts(s.kills, secs, SS.difOf(res.dif).premio);
        m.pts += add; m.runs++; m.time += secs; m.kills += s.kills; if (res.win) m.fin++;
        // (las recompensas que acaba de ganar, para avisar en los resultados)
        mae = { add, pts: m.pts, nuevas: SS.MAE_TIERS.filter((T) => before < T.pts && m.pts >= T.pts) };
      }
      // Prueba de Dominio del personaje (11-12-2026; ver js/data/dominio.js): lo de esta partida (res.dom, de js/game.js;
      // null en el Desafío semanal y en la partida de prueba), si es suyo. dom: lo que llevaba antes y ahora, y los niveles
      // que acaba de completar, para los resultados
      let dom = null;
      const PD = SS.PRUEBAS && SS.PRUEBAS[res.charId], cs = d.chars[res.charId];
      if (res.dom && !des && PD && cs && cs.owned) {
        const before = this.dom(res.charId);
        cs.dom = SS.domAdd(PD, cs.dom, res.dom);
        const after = this.dom(res.charId);
        dom = { P: PD, before: before.have, after, nuevas: after.tiers.filter((T, i) => T.done && !before.tiers[i].done) };
      }
      this.persist();
      return { record, prev, best: st.bestTime, mae, dom, difNueva, prest };
    },
    // ---- Dificultad y Maestría (10-12-2026; ver js/data/dificultad.js y js/data/maestria.js) ----
    // la dificultad elegida ('normal', 'dificil' o 'pesadilla') y elegir otra
    // (con el candado, 14-12-2026: solo una abierta, difOk)
    dif() { return (this.data && SS.DIFICULTADES[this.data.dif] && difAbierta(this.data, this.data.dif)) ? this.data.dif : 'normal'; },
    setDif(id) { if (!this.data || !SS.DIFICULTADES[id] || !difAbierta(this.data, id)) return false; this.data.dif = id; this.persist(); return true; },
    // si la dificultad id está desbloqueada (Normal, siempre)
    difOk(id) { return !!this.data && difAbierta(this.data, id); },
    // la maestría del personaje id: { pts, runs, time, kills, fin } (todo a 0 si no ha jugado con él)
    maestria(id) { const m = this.data && this.data.maestria && this.data.maestria[id]; return m ? m : { pts: 0, runs: 0, time: 0, kills: 0, fin: 0 }; },
    // si el personaje id tiene la recompensa de maestría t ('foto', 'titulo', 'marco' o 'aura')
    maeHas(id, t) { return SS.maeHas(this.maestria(id).pts, t); },
    // la foto de la cuenta: la Foto de maestría del personaje id, su foto dorada (null: la de siempre, la del personaje
    // escogido). false si no la tiene. (Desde el 14-12-2026, la del Perfil: perfil.foto)
    setFoto(id) {
      if (id !== null && !this.maeHas(id, 'foto')) return false;
      this.data.foto = id; this.data.perfil.foto = id ? 'mae:' + id : 'auto'; this.persist(); return true;
    },
    // ---- Perfil del jugador (14-12-2026; ver js/data/perfil.js) ----
    // lo elegido ({ foto, marco, banner, titulo, fondo, fav }) y elegir otra cosa (k: cuál de ellas)
    perfil() { return this.data.perfil; },
    setPerfil(k, v) {
      const p = this.data.perfil; if (!(k in p)) return false;
      p[k] = v; if (k === 'foto') this.data.foto = typeof v === 'string' && v.startsWith('mae:') ? v.slice(4) : null;
      this.persist(); return true;
    },
    // ---- Pruebas de Dominio (11-12-2026; ver js/data/dominio.js) ----
    // La prueba del personaje id y cómo va: { P (la prueba), have (lo que lleva: una lista, una por parte), tiers (sus
    // tres niveles: { i, N (de SS.DOMINIO.niveles), meta (lo que pide, una lista), done, pct (0 a 1) }) }. null si no tiene
    dom(id) {
      const P = SS.PRUEBAS && SS.PRUEBAS[id]; if (!P) return null;
      const c = this.data && this.data.chars[id], have = SS.domHave(P, c && c.dom);
      const tiers = SS.DOMINIO.niveles.map((N, i) => {
        const m = SS.domMeta(P, i), meta = Array.isArray(m) ? m : [m], fr = meta.map((x, k) => Math.min(1, (have[k] || 0) / x));
        return { i, N, meta, done: fr.every((f) => f >= 1), pct: fr.reduce((a, f) => a + f, 0) / fr.length };
      });
      return { P, have, tiers };
    },
    // lo que le impide subir al siguiente rango: el nivel de su prueba que lo pide y aún no ha completado (null si nada)
    rankBlock(id) {
      const st = this.charState(id), D = this.dom(id); if (!D) return null;
      const T = D.tiers.find((x) => x.N.rank === (st.rank || 0) + 1);
      return T && !T.done ? T : null;
    },
    // ascender al personaje id un rango (con sus ShuriKoins; desde el 11-12-2026, a Jōnin, ANBU y Kage solo con su
    // Prueba de Dominio: nada la salta). { ok, msg }
    rankUp(id) {
      const ch = SS.CHARS[id], st = this.charState(id);
      if (!ch || !st.owned || st.rank >= SS.RANKS.length - 1) return { ok: false, msg: '' };
      const B = this.rankBlock(id); if (B) return { ok: false, msg: 'Completa el Dominio ' + B.N.n + ' para ascender a ' + SS.RANKS[B.N.rank] + '.' };
      if (!this.spend(SS.rankCost(ch.rarity, st.rank))) return { ok: false, msg: 'No tienes suficientes ShuriKoins.' };
      st.rank++; this.persist();
      return { ok: true, msg: ch.short + ' asciende a ' + SS.RANKS[st.rank] };
    },
    // ---- Rankings de Récords ----
    // Las partidas de todas las cuentas de este dispositivo (cada una con player, el nombre de su cuenta). No hay
    // servidor: el ranking es de este dispositivo. Las de las demás cuentas se leen de su guardado tal cual (las que aún
    // guardaban d.history, de antes del 29-11-2026, también)
    deviceRuns() {
      const me = this.data, out = [];
      const add = (name, runs) => { for (const r of runs || []) if (SS.CHARS[r.char]) out.push(Object.assign(runOf(r), { player: name })); };
      if (me) add(me.name, me.runs);
      for (const p of this.profiles()) {
        if (me && p.name.toLowerCase() === me.name.toLowerCase()) continue;
        let d = null;
        try { d = JSON.parse(ls.get(DKEY + p.name.toLowerCase()) || 'null'); } catch (e) { d = null; }
        if (d) add(d.name || p.name, Array.isArray(d.runs) ? d.runs : d.history);
      }
      return out;
    },
  };
  SS.Save = Save;
})();
