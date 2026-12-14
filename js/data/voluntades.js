/* Anime Survivor — Voluntades (09-12-2026, a petición: el sistema que propuso el usuario, con sus nombres, sus
   valores y sus reglas tal cual).
   La voluntad es la mentalidad, las convicciones y la forma de combatir de cada personaje: sube una de sus
   estadísticas y baja otra (WILL_STATS: cuánto). Cada personaje tiene una innata (WILL_INNATE, según su personalidad y
   su forma de combatir en el anime: desde el 11-12-2026, las de la tabla del usuario) y puede despertar cualquier otra con
   un Sello de Voluntad (SELLOS: se compran en la Tienda; uno por cambio), que pasa a ser su voluntad adquirida; entre la
   innata y la adquirida se cambia gratis. Desde las Voluntades 2.0 (11-12-2026, a petición, con el Ataque Mágico) son 42
   que mueven algo, todas las combinaciones de las siete estadísticas, y Equilibrio, la neutra; valen para todos los
   personajes, sea cual sea su anime, su tipo o su rareza. (Hasta entonces, 18 y Equilibrio, con el Daño en vez del
   Ataque y el Ataque Mágico.)
   Reglas (las del usuario):
   - una sola activa por personaje, sin acumularse; se queda hasta que se cambie otra vez (d.chars[id].will, la
     adquirida, y d.chars[id].willInn, si ha vuelto a la innata, en js/save.js). No se cambia en partida (solo en la
     ficha de la Colección).
   - no toca sus tipos, habilidades, pasiva ni rareza.
   - la vida, el Ataque y el Ataque Mágico (en %) van sobre sus estadísticas permanentes, con el rango incluido
     (willBase); el resto de la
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
    // (el Ataque y el Ataque Mágico, cada uno por su lado, desde las Voluntades 2.0 del 11-12-2026: los mismos ±10 %
    // para no favorecer a ninguna categoría. Antes había una sola, dmg, el Daño. short: su nombre corto, el de las
    // tarjetas pequeñas de la ventana para cambiarla)
    atk: { name: 'Ataque', emoji: '⚔️', v: 0.1, pct: true, zero: 'No disponible: su ataque no puede bajar de 0.' },
    matk: { name: 'Ataque Mágico', short: 'At. Mágico', emoji: '🔮', v: 0.1, pct: true, zero: 'No disponible: su ataque mágico no puede bajar de 0.' },
    armor: { name: 'Armadura', emoji: '🛡️', v: 1, zero: 'No disponible: su armadura no puede bajar de 0.' },
    regen: { name: 'Regeneración', emoji: '💚', v: 0.2, pct: true, zero: 'No disponible: su regeneración no puede bajar de 0.' },
    crit: { name: 'Crítico', emoji: '🎯', v: 0.03, zero: 'No disponible: su crítico no puede bajar de 0.' },
  };
  // las que mueve una voluntad, en su orden (el de la tabla del usuario). Para añadir una estadística: su línea en
  // WILL_STATS, aquí, en SS.STATS y las voluntades que la muevan
  SS.WILL_ORDER = ['hp', 'spd', 'atk', 'matk', 'armor', 'regen', 'crit'];
  // Las siete estadísticas del personaje como se enseñan (la ficha de la Colección, la ventana de la voluntad y la pausa),
  // en su orden (el de la lista del usuario, 11-12-2026). will: la de la voluntad que la mueve
  SS.STATS = [
    { id: 'hp', name: 'Vida', will: 'hp' }, { id: 'spd', name: 'Velocidad', will: 'spd' },
    { id: 'atk', name: 'Ataque', will: 'atk' }, { id: 'matk', name: 'Ataque Mágico', will: 'matk' },
    { id: 'armor', name: 'Armadura', will: 'armor' }, { id: 'regen', name: 'Regeneración', will: 'regen' },
    { id: 'crit', name: 'Crítico', will: 'crit' },
  ];
  // «+10 %», «−5 pts.», «+1»: lo que sube (s = 1) o baja (s = −1) una voluntad en la estadística k, en texto
  SS.willAmount = (k, s) => {
    const M = SS.WILL_STATS[k], sg = s > 0 ? '+' : '−';
    if (M.pct) return sg + Math.round(M.v * 100) + ' %';
    if (k === 'armor') return sg + M.v;
    return sg + Math.round(M.v * 100) + ' pts.';
  };

  // Las 43 (Voluntades 2.0, 11-12-2026: las 42 de la tabla del usuario, seis que suben cada estadística, en su orden, y
  // Equilibrio, la neutra). up, la que sube; down, la que baja; desc, una frase para la ficha (la de Destrucción es la
  // del usuario; las demás, de Claude). Las 19 de antes conservan su id (las cuentas guardan el id): las que bajaban o
  // subían el Daño ahora mueven el Ataque, como en la tabla nueva. Para añadir una: una línea (un id que no cambie)
  SS.VOLUNTADES = [
    // ▲ Vida
    { id: 'coloso', name: 'Coloso', emoji: '🦁', up: 'hp', down: 'atk', desc: 'Renuncia a parte de su fuerza a cambio de un cuerpo capaz de aguantarlo todo.' },
    { id: 'titan', name: 'Titán', emoji: '🐉', up: 'hp', down: 'armor', desc: 'Confía en su enorme vitalidad más que en cualquier armadura.' },
    { id: 'supervivencia', name: 'Supervivencia', emoji: '💪', up: 'hp', down: 'regen', desc: 'Aguanta lo que haga falta, aunque luego le cueste más recuperarse.' },
    { id: 'guardian', name: 'Guardián', emoji: '🏰', up: 'hp', down: 'spd', desc: 'Protege su posición con un cuerpo robusto, aunque se mueva con más pesadez.' },
    { id: 'almaferrea', name: 'Alma Férrea', emoji: '💠', up: 'hp', down: 'matk', desc: 'Endurece su cuerpo como el hierro, aunque su energía espiritual se resienta.' },
    { id: 'tenacidad', name: 'Tenacidad', emoji: '🪨', up: 'hp', down: 'crit', desc: 'Aguanta hasta el final, aunque sus golpes busquen menos el punto débil.' },
    // ▲ Velocidad
    { id: 'relampago', name: 'Relámpago', emoji: '⚡', up: 'spd', down: 'armor', desc: 'Se libra de todo peso para moverse más rápido que la vista.' },
    { id: 'libertad', name: 'Libertad', emoji: '🌪️', up: 'spd', down: 'regen', desc: 'Nada lo ata: corre sin descanso, aunque tarde más en recuperarse.' },
    { id: 'instinto', name: 'Instinto', emoji: '🦅', up: 'spd', down: 'atk', desc: 'Se mueve por puro instinto: más ágil, aunque golpee con menos fuerza.' },
    { id: 'agilidad', name: 'Agilidad', emoji: '🐆', up: 'spd', down: 'hp', desc: 'Ligero y veloz, aunque su cuerpo sea más frágil.' },
    { id: 'evasion', name: 'Evasión', emoji: '🍃', up: 'spd', down: 'matk', desc: 'Se centra en esquivar y moverse, y deja de lado su energía mágica.' },
    { id: 'fluidez', name: 'Fluidez', emoji: '🌊', up: 'spd', down: 'crit', desc: 'Se mueve como el agua, sin pararse a apuntar cada golpe.' },
    // ▲ Ataque
    { id: 'destruccion', name: 'Destrucción', emoji: '🔥', up: 'atk', down: 'hp', desc: 'Sacrifica su resistencia para alcanzar un mayor poder destructivo.' },
    { id: 'dominacion', name: 'Dominación', emoji: '⚔️', up: 'atk', down: 'crit', desc: 'Aplasta a sus enemigos con fuerza bruta en lugar de buscar sus puntos débiles.' },
    { id: 'devastacion', name: 'Devastación', emoji: '👹', up: 'atk', down: 'spd', desc: 'Cada golpe es lento y pesado, pero lo arrasa todo.' },
    { id: 'disciplina', name: 'Disciplina Marcial', emoji: '🥋', up: 'atk', down: 'matk', desc: 'Entrena el cuerpo por encima de todo y confía solo en sus puños y sus armas.' },
    { id: 'furia', name: 'Furia', emoji: '😡', up: 'atk', down: 'armor', desc: 'La rabia lo empuja a golpear más fuerte y se olvida de protegerse.' },
    { id: 'ofensiva', name: 'Ofensiva', emoji: '🐺', up: 'atk', down: 'regen', desc: 'Ataca sin descanso, sin darse tiempo para recuperarse.' },
    // ▲ Ataque Mágico
    { id: 'cataclismo', name: 'Cataclismo', emoji: '🌋', up: 'matk', down: 'hp', desc: 'Libera un poder mágico devastador que consume su propio cuerpo.' },
    { id: 'despertar', name: 'Despertar Espiritual', emoji: '🌀', up: 'matk', down: 'atk', desc: 'Despierta su energía espiritual a costa de su fuerza física.' },
    { id: 'iluminacion', name: 'Iluminación', emoji: '✨', up: 'matk', down: 'crit', desc: 'Su magia se vuelve más poderosa, aunque menos precisa.' },
    { id: 'trance', name: 'Trance', emoji: '🧘', up: 'matk', down: 'spd', desc: 'Entra en un trance profundo que amplifica su poder, aunque se mueva más despacio.' },
    { id: 'arcana', name: 'Arcana', emoji: '📖', up: 'matk', down: 'armor', desc: 'Domina las artes arcanas y descuida su defensa.' },
    { id: 'sobrecarga', name: 'Sobrecarga', emoji: '💥', up: 'matk', down: 'regen', desc: 'Lleva su energía al límite, aunque luego le cueste recuperarse.' },
    // ▲ Armadura
    { id: 'inquebrantable', name: 'Inquebrantable', emoji: '🛡️', up: 'armor', down: 'crit', desc: 'Prefiere resistir golpe tras golpe a arriesgarse buscando el golpe perfecto.' },
    { id: 'bastion', name: 'Bastión', emoji: '🏯', up: 'armor', down: 'spd', desc: 'Se planta firme como una fortaleza, aunque le cueste moverse.' },
    { id: 'fortaleza', name: 'Fortaleza', emoji: '🗿', up: 'armor', down: 'hp', desc: 'Endurece su cuerpo como la piedra a costa de su vitalidad.' },
    { id: 'resguardo', name: 'Resguardo', emoji: '🔰', up: 'armor', down: 'atk', desc: 'Prefiere cubrirse antes que golpear con fuerza.' },
    { id: 'proteccion', name: 'Protección Espiritual', emoji: '🏵️', up: 'armor', down: 'matk', desc: 'Usa su energía espiritual como escudo en lugar de como arma.' },
    { id: 'muralla', name: 'Muralla', emoji: '🧱', up: 'armor', down: 'regen', desc: 'Se convierte en un muro infranqueable, aunque sus heridas tarden más en cerrarse.' },
    // ▲ Regeneración
    { id: 'serenidad', name: 'Serenidad', emoji: '🌸', up: 'regen', down: 'spd', desc: 'Sin prisa y con calma, su cuerpo sana más rápido.' },
    { id: 'renacimiento', name: 'Renacimiento', emoji: '♾️', up: 'regen', down: 'hp', desc: 'Su cuerpo es más frágil, pero se regenera una y otra vez.' },
    { id: 'armonia', name: 'Armonía', emoji: '☯️', up: 'regen', down: 'crit', desc: 'En paz consigo mismo, cuerpo y espíritu sanan juntos.' },
    { id: 'resiliencia', name: 'Resiliencia', emoji: '🌱', up: 'regen', down: 'atk', desc: 'Renuncia a parte de su fuerza para recuperarse de cualquier herida.' },
    { id: 'purificacion', name: 'Purificación', emoji: '🕊️', up: 'regen', down: 'matk', desc: 'Dedica su energía a sanar en lugar de a atacar.' },
    { id: 'vitalismo', name: 'Vitalismo', emoji: '🌳', up: 'regen', down: 'armor', desc: 'Confía en su capacidad para sanar más que en cualquier armadura.' },
    // ▲ Crítico
    { id: 'ejecucion', name: 'Ejecución', emoji: '🎯', up: 'crit', down: 'atk', desc: 'Golpea con menos fuerza, pero siempre donde más duele.' },
    { id: 'letalidad', name: 'Letalidad', emoji: '🩸', up: 'crit', down: 'armor', desc: 'Baja la guardia para buscar el golpe mortal.' },
    { id: 'precision', name: 'Precisión', emoji: '👁️', up: 'crit', down: 'regen', desc: 'Concentra toda su energía en encontrar el punto débil del enemigo.' },
    { id: 'acecho', name: 'Acecho', emoji: '🦊', up: 'crit', down: 'spd', desc: 'Espera paciente el momento exacto para atacar.' },
    { id: 'clarividencia', name: 'Clarividencia', emoji: '🔮', up: 'crit', down: 'matk', desc: 'Anticipa cada movimiento del enemigo para golpear donde más duele.' },
    { id: 'audacia', name: 'Audacia', emoji: '🃏', up: 'crit', down: 'hp', desc: 'Se arriesga sin miedo para asestar golpes decisivos.' },
    // neutra
    { id: 'equilibrio', name: 'Equilibrio', emoji: '⚖️', up: null, down: null, desc: 'Sin bonificaciones ni penalizaciones: el personaje tal y como es.' },
  ];
  SS.VOL = {}; for (const V of SS.VOLUNTADES) SS.VOL[V.id] = V;
  // la que sube la estadística up y baja la down (la tabla de combinaciones del usuario), o null
  SS.willFind = (up, down) => SS.VOLUNTADES.find((V) => V.up === up && V.down === down) || null;

  // Voluntad innata de cada personaje (Voluntades 2.0, 11-12-2026: la tabla del usuario, que tiene en cuenta si es más
  // físico o más mágico para no quitarle de lo que más usa; Secre Swallowtail es Nero). Quien no está aquí, Equilibrio
  SS.WILL_INNATE = {
    // Naruto
    naruto: 'renacimiento', sasuke: 'letalidad', sakura: 'disciplina', sai: 'trance', yamato: 'resguardo',
    shikamaru: 'despertar', ino: 'despertar', choji: 'guardian', hinata: 'clarividencia', kiba: 'evasion',
    shino: 'sobrecarga', jiraiya: 'equilibrio', tsunade: 'purificacion', orochimaru: 'renacimiento', minato: 'relampago',
    hashirama: 'despertar', hiruzen: 'iluminacion', itachi: 'ejecucion', pain: 'cataclismo', madara: 'arcana',
    // One Piece
    luffy: 'libertad', zoro: 'dominacion', sanji: 'evasion', nami: 'despertar', usopp: 'precision', brook: 'agilidad',
    jimbei: 'proteccion', roger: 'destruccion', franky: 'bastion', shanks: 'clarividencia', buggy: 'audacia',
    katakuri: 'acecho', crocodile: 'arcana', mihawk: 'disciplina', hancock: 'iluminacion', sabo: 'equilibrio',
    kid: 'cataclismo', law: 'despertar', chopper: 'armonia', robin: 'disciplina',
    // Dragon Ball
    goku: 'equilibrio', vegeta: 'sobrecarga', gohan: 'cataclismo', piccolo: 'vitalismo', trunks: 'dominacion',
    krillin: 'letalidad', tenshinhan: 'equilibrio', yamcha: 'evasion', chaoz: 'despertar', roshi: 'equilibrio',
    gotenks: 'audacia', vegetto: 'equilibrio', satan: 'almaferrea', videl: 'disciplina', raditz: 'furia',
    nappa: 'devastacion', zarbon: 'letalidad', dodoria: 'destruccion', ginyu: 'iluminacion', recoome: 'guardian',
    // Jujutsu Kaisen
    yuji: 'supervivencia', megumi: 'despertar', nobara: 'ejecucion', gojo: 'despertar', sukuna: 'cataclismo',
    yuta: 'sobrecarga', geto: 'trance', toji: 'disciplina', panda: 'almaferrea', nanami: 'clarividencia',
    todo: 'dominacion', maki: 'disciplina', mahito: 'renacimiento', jogo: 'cataclismo', hanami: 'bastion',
    dagon: 'iluminacion', choso: 'despertar', toge: 'cataclismo', hakari: 'audacia', yuki: 'devastacion',
    // Hunter x Hunter
    gon: 'destruccion', killua: 'relampago', kurapika: 'ejecucion', leorio: 'armonia', hisoka: 'letalidad',
    chrollo: 'despertar', netero: 'equilibrio', meruem: 'dominacion', pitou: 'evasion', pouf: 'iluminacion',
    youpi: 'furia', illumi: 'ejecucion', silva: 'precision', zeno: 'arcana', alluka: 'despertar',
    biscuit: 'disciplina', kite: 'equilibrio', ging: 'equilibrio', feitan: 'agilidad', phinks: 'devastacion',
    // Black Clover
    nacht: 'arcana', gordon: 'despertar', charmy: 'resiliencia', gauche: 'iluminacion', grey: 'despertar',
    zora: 'ejecucion', henry: 'guardian', nero: 'resguardo', fuegoleon: 'trance', mereoleona: 'destruccion',
    asta: 'disciplina', yuno: 'despertar', luck: 'relampago', noelle: 'despertar', finral: 'despertar',
    vanessa: 'audacia', yami: 'dominacion', magna: 'sobrecarga', julius: 'iluminacion', william: 'resiliencia',
    // ---------- Los 60 nuevos (14-12-2026): la tabla del usuario ----------
    // Naruto
    guy: 'destruccion', hagoromo: 'equilibrio', kaguya: 'devastacion', kakashi: 'precision', konan: 'serenidad',
    neji: 'ejecucion', obito: 'renacimiento', rin: 'armonia', rocklee: 'supervivencia', tenten: 'libertad',
    // One Piece
    kizaru: 'relampago', diamante: 'inquebrantable', doflamingo: 'devastacion', rosinante: 'armonia', kuma: 'renacimiento',
    aokiji: 'serenidad', perona: 'precision', pica: 'titan', akainu: 'destruccion', trebol: 'letalidad',
    // Dragon Ball
    androide16: 'inquebrantable', androide17: 'relampago', androide18: 'dominacion', bardock: 'supervivencia', cell: 'devastacion',
    dabura: 'letalidad', freezer: 'ejecucion', majinbuu: 'renacimiento', superbuu: 'destruccion', shin: 'armonia',
    // Jujutsu Kaisen
    kashimo: 'relampago', higuruma: 'equilibrio', miwa: 'inquebrantable', mechamaru: 'precision', mai: 'ejecucion',
    meimei: 'letalidad', naobito: 'relampago', kamo: 'bastion', uraume: 'serenidad', gakuganji: 'bastion',
    // Black Clover
    charlotte: 'inquebrantable', dorothy: 'armonia', jack: 'dominacion', langris: 'precision', leopold: 'destruccion',
    licht: 'serenidad', mimosa: 'serenidad', nozel: 'bastion', rill: 'libertad', vetto: 'titan',
    // Hunter x Hunter
    knov: 'precision', knuckle: 'supervivencia', machi: 'letalidad', morel: 'bastion', nobunaga: 'dominacion',
    razor: 'destruccion', shalnark: 'libertad', shizuku: 'armonia', shoot: 'inquebrantable', uvogin: 'titan',
  };
  SS.willInnate = (id) => (SS.VOL[SS.WILL_INNATE[id]] ? SS.WILL_INNATE[id] : 'equilibrio');
  // Voluntades 2.0 (11-12-2026): cada personaje tiene tres. La innata (SS.willInnate, no se pierde nunca), la adquirida
  // (la última despertada con un Sello de Voluntad: c.will en su ficha de la cuenta, d.chars[id]; puede no tener) y la
  // activa, la única que mueve sus estadísticas: la adquirida, salvo que haya vuelto a la innata (c.willInn). Pasar de
  // una a otra es gratis (Save.useWill); despertar otra adquirida gasta un sello (Save.setWill)
  SS.willAdq = (id, c) => (c && SS.VOL[c.will] && c.will !== SS.willInnate(id) ? c.will : null);
  // la activa
  SS.willOf = (id, c) => { const a = SS.willAdq(id, c); return a && !c.willInn ? a : SS.willInnate(id); };

  // Sus estadísticas permanentes (las de su ficha con el rango) con la voluntad wid: { hp, spd, atk, matk, dmg, armor,
  // regen, crit } (spd, atk, matk y crit en tanto por uno, como en js/data/characters.js). Las usan la ficha y la partida
  // (recalc: lo de la partida, como Frenesí o Concentración, va encima). El rango sube la vida, el Ataque y el Ataque
  // Mágico (+7 % cada uno); la voluntad, sobre eso, sin contar la de antes. dmg: la media de los dos (el Daño de antes: lo
  // usa lo que no es una técnica, como Rika)
  SS.willBase = (id, rank, wid) => {
    const b = SS.CHARS[id].stats, rk = 1 + (rank || 0) * (SS.RANK_BONUS || 0), V = SS.VOL[wid] || SS.VOL.equilibrio;
    const atk = b.atk != null ? b.atk : b.dmg || 1, matk = b.matk != null ? b.matk : b.dmg || 1; // (sin ellos, el Daño de antes)
    const o = { hp: b.hp * rk, spd: b.spd || 1, atk: atk * rk, matk: matk * rk, armor: b.armor || 0, regen: b.regen || 0, crit: b.crit || 0.05 };
    const put = (k, s) => { const M = SS.WILL_STATS[k]; if (M) o[k] = M.pct ? o[k] * (1 + s * M.v) : o[k] + s * M.v; };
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
