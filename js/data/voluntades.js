/* Anime Survivor — Voluntades (09-12-2026, a petición: el sistema que propuso el usuario, con sus nombres, sus
   valores y sus reglas tal cual).
   La voluntad es la mentalidad, las convicciones y la forma de combatir de cada personaje: sube una de sus
   estadísticas y baja otra (WILL_STATS: cuánto). Cada personaje tiene una innata (WILL_INNATE, según su personalidad en
   el anime; las eligió Claude y el usuario puede cambiarlas) y se cambia por cualquier otra con un Sello de Voluntad
   (SELLOS: se compran en la Tienda; uno por cambio). Las 18 que mueven algo y Equilibrio, la neutra, valen para todos
   los personajes, sea cual sea su anime, su tipo o su rareza.
   Reglas (las del usuario):
   - una sola por personaje, sin acumularse; se queda hasta que se cambie otra vez (d.chars[id].will en js/save.js; sin
     ella, la innata). No se cambia en partida (solo en la ficha de la Colección).
   - no toca sus tipos, habilidades, pasiva ni rareza.
   - la vida y el daño (en %; el daño, desde el 11-12-2026, el Ataque y el Ataque Mágico a la vez) van sobre sus
     estadísticas permanentes, con el rango incluido (willBase); el resto de la
     partida (Entrenamiento, pasivas, habilidad pasiva del personaje) va encima, como siempre (js/game.js → recalc).
   - el crítico no pasa del 100 % y nada queda por debajo de 0; no se puede elegir una cuya penalización no haría nada
     por los límites (willBlocked: una que quite armadura a quien no tiene).
   - antes de cambiarla se ven las estadísticas que quedarán (la ventana de js/ui.js → willDialog).
   Dibujos (los del usuario, reducidos): assets/tienda/voluntad/voluntad.png (el emblema de las voluntades),
   sello.png (el Sello de Voluntad) y sellos-x3.png (el pack de tres), y sus iconos de 128 px (*-icono.png). */
(function () {
  'use strict';
  const SS = window.SS;

  // Lo que mueve una voluntad en cada estadística (la tabla del usuario): pct, un tanto por uno que multiplica (vida +10 %
  // = ×1,1); si no, puntos que se suman (velocidad +5 puntos: 105 % → 110 %; crítico +3 puntos: 12 % → 15 %; armadura
  // +1). zero: el aviso de willBlocked (frases enteras, para poder traducirlas: js/i18n.js)
  SS.WILL_STATS = {
    hp: { name: 'Vida', emoji: '❤️', v: 0.1, pct: true, zero: 'No disponible: su vida no puede bajar de 0.' },
    spd: { name: 'Velocidad', emoji: '💨', v: 0.05, zero: 'No disponible: su velocidad no puede bajar de 0.' },
    // (dmg: el Daño de antes; desde el 11-12-2026, a petición, el Ataque y el Ataque Mágico a la vez: «las antiguas
    // bonificaciones de daño general afectarán a ambas estadísticas». Ver js/data/categorias.js)
    // (short: su nombre corto, en las tarjetas pequeñas de la ventana para cambiarla)
    dmg: { name: 'Ataque y Ataque Mágico', short: 'Ataques', emoji: '⚔️', v: 0.1, pct: true, zero: 'No disponible: su ataque no puede bajar de 0.' },
    armor: { name: 'Armadura', emoji: '🛡️', v: 1, zero: 'No disponible: su armadura no puede bajar de 0.' },
    regen: { name: 'Regeneración', emoji: '💚', v: 0.2, pct: true, zero: 'No disponible: su regeneración no puede bajar de 0.' },
    crit: { name: 'Crítico', emoji: '🎯', v: 0.03, zero: 'No disponible: su crítico no puede bajar de 0.' },
  };
  SS.WILL_ORDER = ['hp', 'spd', 'dmg', 'armor', 'regen', 'crit']; // (las que mueve una voluntad)
  // Las siete estadísticas del personaje como se enseñan (la ficha de la Colección, la ventana de la voluntad y la pausa),
  // en su orden (el de la lista del usuario, 11-12-2026): el Ataque y el Ataque Mágico, en vez del Daño de antes. will:
  // la de la voluntad que las mueve (las dos, dmg)
  SS.STATS = [
    { id: 'hp', name: 'Vida', will: 'hp' }, { id: 'spd', name: 'Velocidad', will: 'spd' },
    { id: 'atk', name: 'Ataque', will: 'dmg' }, { id: 'matk', name: 'Ataque Mágico', will: 'dmg' },
    { id: 'armor', name: 'Armadura', will: 'armor' }, { id: 'regen', name: 'Regeneración', will: 'regen' },
    { id: 'crit', name: 'Crítico', will: 'crit' },
  ];
  // «+10 %», «−5 pts.», «+1»: lo que sube (s = 1) o baja (s = −1) una voluntad en la estadística k, en texto
  SS.willAmount = (k, s) => {
    const M = SS.WILL_STATS[k], sg = s > 0 ? '+' : '−';
    if (M.pct) return sg + Math.round(M.v * 100) + ' %';
    if (k === 'armor') return sg + M.v;
    return sg + Math.round(M.v * 100) + ' pts.';
  };

  // Las 19 (en el orden de la lista del usuario): up, la que sube; down, la que baja; desc, una frase para la ficha
  // (la de Destrucción es la del usuario; las demás, de Claude)
  SS.VOLUNTADES = [
    { id: 'coloso', name: 'Coloso', emoji: '🦁', up: 'hp', down: 'dmg', desc: 'Renuncia a parte de su fuerza a cambio de un cuerpo capaz de aguantarlo todo.' },
    { id: 'destruccion', name: 'Destrucción', emoji: '🔥', up: 'dmg', down: 'hp', desc: 'Sacrifica su resistencia para alcanzar un mayor poder destructivo.' },
    { id: 'dominacion', name: 'Dominación', emoji: '⚔️', up: 'dmg', down: 'crit', desc: 'Aplasta a sus enemigos con fuerza bruta en lugar de buscar sus puntos débiles.' },
    { id: 'ejecucion', name: 'Ejecución', emoji: '🎯', up: 'crit', down: 'dmg', desc: 'Golpea con menos fuerza, pero siempre donde más duele.' },
    { id: 'letalidad', name: 'Letalidad', emoji: '🩸', up: 'crit', down: 'armor', desc: 'Baja la guardia para buscar el golpe mortal.' },
    { id: 'inquebrantable', name: 'Inquebrantable', emoji: '🛡️', up: 'armor', down: 'crit', desc: 'Prefiere resistir golpe tras golpe a arriesgarse buscando el golpe perfecto.' },
    { id: 'bastion', name: 'Bastión', emoji: '🏯', up: 'armor', down: 'spd', desc: 'Se planta firme como una fortaleza, aunque le cueste moverse.' },
    { id: 'relampago', name: 'Relámpago', emoji: '⚡', up: 'spd', down: 'armor', desc: 'Se libra de todo peso para moverse más rápido que la vista.' },
    { id: 'libertad', name: 'Libertad', emoji: '🌪️', up: 'spd', down: 'regen', desc: 'Nada lo ata: corre sin descanso, aunque tarde más en recuperarse.' },
    { id: 'serenidad', name: 'Serenidad', emoji: '🌸', up: 'regen', down: 'spd', desc: 'Sin prisa y con calma, su cuerpo sana más rápido.' },
    { id: 'renacimiento', name: 'Renacimiento', emoji: '♾️', up: 'regen', down: 'hp', desc: 'Su cuerpo es más frágil, pero se regenera una y otra vez.' },
    { id: 'supervivencia', name: 'Supervivencia', emoji: '💪', up: 'hp', down: 'regen', desc: 'Aguanta lo que haga falta, aunque luego le cueste más recuperarse.' },
    { id: 'titan', name: 'Titán', emoji: '🐉', up: 'hp', down: 'armor', desc: 'Confía en su enorme vitalidad más que en cualquier armadura.' },
    { id: 'fortaleza', name: 'Fortaleza', emoji: '🗿', up: 'armor', down: 'hp', desc: 'Endurece su cuerpo como la piedra a costa de su vitalidad.' },
    { id: 'devastacion', name: 'Devastación', emoji: '👹', up: 'dmg', down: 'spd', desc: 'Cada golpe es lento y pesado, pero lo arrasa todo.' },
    { id: 'instinto', name: 'Instinto', emoji: '🦅', up: 'spd', down: 'dmg', desc: 'Se mueve por puro instinto: más ágil, aunque golpee con menos fuerza.' },
    { id: 'precision', name: 'Precisión', emoji: '👁️', up: 'crit', down: 'regen', desc: 'Concentra toda su energía en encontrar el punto débil del enemigo.' },
    { id: 'armonia', name: 'Armonía', emoji: '☯️', up: 'regen', down: 'crit', desc: 'En paz consigo mismo, cuerpo y espíritu sanan juntos.' },
    { id: 'equilibrio', name: 'Equilibrio', emoji: '⚖️', up: null, down: null, desc: 'Sin bonificaciones ni penalizaciones: el personaje tal y como es.' },
  ];
  SS.VOL = {}; for (const V of SS.VOLUNTADES) SS.VOL[V.id] = V;

  // Voluntad innata de cada personaje, según su personalidad en el anime (las de quien no tiene armadura no le quitan
  // armadura: ver willBlocked). Quien no está aquí, Equilibrio
  SS.WILL_INNATE = {
    // Naruto
    sakura: 'destruccion', shikamaru: 'ejecucion', choji: 'coloso', ino: 'serenidad', kiba: 'instinto', shino: 'fortaleza',
    hinata: 'armonia', sai: 'letalidad', yamato: 'bastion', naruto: 'inquebrantable', sasuke: 'relampago', jiraiya: 'libertad',
    tsunade: 'renacimiento', hiruzen: 'equilibrio', orochimaru: 'renacimiento', pain: 'dominacion', itachi: 'precision',
    minato: 'relampago', hashirama: 'titan', madara: 'devastacion',
    // One Piece
    zoro: 'inquebrantable', usopp: 'precision', sanji: 'relampago', robin: 'serenidad', nami: 'instinto', luffy: 'libertad',
    jimbei: 'coloso', franky: 'fortaleza', brook: 'renacimiento', chopper: 'armonia', buggy: 'supervivencia',
    crocodile: 'dominacion', kid: 'devastacion', law: 'ejecucion', hancock: 'letalidad', mihawk: 'precision',
    sabo: 'destruccion', katakuri: 'bastion', roger: 'dominacion', shanks: 'equilibrio',
    // Dragon Ball
    yamcha: 'instinto', chaoz: 'armonia', krillin: 'ejecucion', tenshinhan: 'precision', roshi: 'serenidad',
    piccolo: 'renacimiento', gohan: 'destruccion', trunks: 'relampago', goku: 'instinto', vegeta: 'dominacion',
    satan: 'supervivencia', videl: 'libertad', dodoria: 'coloso', raditz: 'dominacion', nappa: 'devastacion',
    zarbon: 'letalidad', recoome: 'titan', ginyu: 'renacimiento', gotenks: 'libertad', vegetto: 'equilibrio',
    // Jujutsu Kaisen
    panda: 'coloso', nobara: 'precision', megumi: 'instinto', nanami: 'ejecucion', toji: 'letalidad', geto: 'dominacion',
    yuta: 'renacimiento', yuji: 'inquebrantable', sukuna: 'devastacion', gojo: 'precision', toge: 'serenidad',
    dagon: 'titan', hanami: 'armonia', jogo: 'destruccion', maki: 'relampago', todo: 'devastacion', choso: 'bastion',
    hakari: 'renacimiento', mahito: 'letalidad', yuki: 'libertad',
    // Black Clover
    charmy: 'supervivencia', finral: 'libertad', gordon: 'fortaleza', grey: 'equilibrio', magna: 'destruccion',
    luck: 'relampago', gauche: 'precision', vanessa: 'serenidad', henry: 'bastion', noelle: 'inquebrantable',
    zora: 'ejecucion', nero: 'instinto', fuegoleon: 'coloso', yuno: 'libertad', mereoleona: 'destruccion',
    nacht: 'letalidad', william: 'armonia', asta: 'inquebrantable', yami: 'dominacion', julius: 'equilibrio',
    // Hunter x Hunter
    leorio: 'serenidad', phinks: 'devastacion', kite: 'renacimiento', feitan: 'letalidad', pouf: 'renacimiento',
    biscuit: 'fortaleza', alluka: 'armonia', illumi: 'ejecucion', ging: 'libertad', youpi: 'titan', silva: 'bastion',
    zeno: 'equilibrio', killua: 'relampago', kurapika: 'precision', hisoka: 'letalidad', chrollo: 'dominacion',
    pitou: 'instinto', gon: 'destruccion', meruem: 'dominacion', netero: 'armonia',
  };
  SS.willInnate = (id) => (SS.VOL[SS.WILL_INNATE[id]] ? SS.WILL_INNATE[id] : 'equilibrio');
  // la que tiene ahora (c: su ficha de la cuenta, d.chars[id]): la elegida con un sello o, si no, la innata
  SS.willOf = (id, c) => (c && SS.VOL[c.will] ? c.will : SS.willInnate(id));

  // Sus estadísticas permanentes (las de su ficha con el rango) con la voluntad wid: { hp, spd, atk, matk, dmg, armor,
  // regen, crit } (spd, atk, matk y crit en tanto por uno, como en js/data/characters.js). Las usan la ficha y la partida
  // (recalc). El rango sube la vida, el Ataque y el Ataque Mágico (+7 % cada uno); una voluntad de daño (dmg), el Ataque
  // y el Ataque Mágico a la vez. dmg: la media de los dos (el Daño de antes: lo usa lo que no es una técnica, como Rika)
  SS.willBase = (id, rank, wid) => {
    const b = SS.CHARS[id].stats, rk = 1 + (rank || 0) * (SS.RANK_BONUS || 0), V = SS.VOL[wid] || SS.VOL.equilibrio;
    const atk = b.atk != null ? b.atk : b.dmg || 1, matk = b.matk != null ? b.matk : b.dmg || 1; // (sin ellos, el Daño de antes)
    const o = { hp: b.hp * rk, spd: b.spd || 1, atk: atk * rk, matk: matk * rk, armor: b.armor || 0, regen: b.regen || 0, crit: b.crit || 0.05 };
    const put = (k, s) => {
      const M = SS.WILL_STATS[k];
      for (const x of k === 'dmg' ? ['atk', 'matk'] : [k]) o[x] = M.pct ? o[x] * (1 + s * M.v) : o[x] + s * M.v;
    };
    if (V.up) put(V.up, 1);
    if (V.down) put(V.down, -1);
    for (const k in o) o[k] = Math.max(0, Math.round(o[k] * 1e6) / 1e6); // (sin restos de coma flotante: 1,06 + 0,05)
    o.crit = Math.min(1, o.crit);
    o.dmg = (o.atk + o.matk) / 2;
    return o;
  };
  // Si no se puede elegir la voluntad wid en el personaje id, por qué (si se puede, ''): su penalización no haría nada
  // porque la estadística ya está en su límite (no puede bajar de 0; en %, si ya es 0)
  SS.willBlocked = (id, wid) => {
    const V = SS.VOL[wid]; if (!V || !V.down || !SS.CHARS[id]) return '';
    const M = SS.WILL_STATS[V.down], cur = SS.willBase(id, 0, 'equilibrio')[V.down];
    return (M.pct ? cur <= 0 : cur - M.v < -1e-9) ? M.zero : '';
  };

  // Lo que se vende en la Tienda (en ShuriKoins): el Sello de Voluntad suelto y el pack de tres (los precios del usuario,
  // orientativos: el ascenso de rango de un Único cuesta 3.600). Un solo sello universal: con él se elige la voluntad
  // que se quiera, sin azar. n: cuántos sellos da; save: lo que se ahorra frente a comprarlos sueltos
  SS.SELLOS = [
    { id: 'sello', name: 'Sello de Voluntad', n: 1, price: 1200, img: 'assets/tienda/voluntad/sello.png', icon: 'v_sello',
      desc: 'Permite seleccionar cualquier voluntad disponible para un personaje.' },
    { id: 'pack3', name: 'Pack de Sellos de Voluntad ×3', n: 3, price: 3000, img: 'assets/tienda/voluntad/sellos-x3.png', icon: 'v_pack',
      desc: 'Tres Sellos de Voluntad a mejor precio, para despertar la voluntad de varios personajes.' },
  ];
  for (const it of SS.SELLOS) { const one = SS.SELLOS[0]; it.save = it.n * one.price - it.price; }
})();
