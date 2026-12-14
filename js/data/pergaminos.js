/* Anime Survivor — Pergaminos de Técnicas (10-12-2026, a petición; inspirados en las MT de Pokémon).
   Un personaje solo usa las técnicas de su tipo (SS.jutsuFitsTipo, js/data/tipos.js). Un pergamino enseña para siempre
   una técnica de otro tipo a uno de sus personajes compatibles, sin tocar sus tipos, estadísticas, pasiva ni resistencias:
   la técnica sigue siendo como es (su tipo, sus efectividades, sus estadísticas, su diseño y sus 5 niveles). Así cada
   personaje puede usar sus técnicas del anime aunque no sean de su tipo.
   - Se compran en la Tienda (pestaña «Técnicas») con ShuriKoins y se guardan en la cuenta (d.pergaminos: { id: cuántos }).
     Todos cuestan lo mismo (SS.PERG_PRECIO) y la Tienda no los vende todos a la vez: cada día ofrece unos pocos
     (SS.PERG_DIARIOS), que cambian a medianoche (SS.pergHoy).
   - Se usan fuera de las partidas (en la Tienda o en la ficha del personaje de la Colección): se elige uno de sus
     personajes compatibles que aún no la sepa, se gasta uno y la técnica queda aprendida en su ficha
     (d.chars[id].tecnicas: [id de la técnica], Save.usePerg en js/save.js).
   - Una técnica aprendida cuenta como una de su tipo (SS.jutsuFits): le sale en las cartas al subir de nivel, puede
     empezar con ella (Movimiento Inicial), sellarla (Fūinjutsu) y sale en «Habilidades disponibles».
   - Los compatibles que ya la usan por su tipo no lo necesitan (SS.pergChars): no se les puede enseñar.
   Para añadir un pergamino: una línea en SS.PERGAMINOS (abajo) con su id, la técnica (id de SS.JUTSU, js/attacks.js) y
   sus personajes compatibles (id de SS.CHARS). El nombre es el de la técnica, el tipo el suyo, el dibujo el del tipo
   (assets/tienda/pergaminos/<tipo>.png) y el precio SS.PERG_PRECIO; cada uno se puede cambiar en su línea (name, icon,
   precio). Entra solo en la rotación de la Tienda. */
(function () {
  'use strict';
  const SS = window.SS;

  // Precio de cada pergamino, en ShuriKoins: el mismo para todos (desde la tarde del 10-12-2026, a petición; hasta
  // entonces, según su rareza: Común 600, Raro 1.200, Épico 2.400 y Legendario 3.600. Las rarezas se quitaron)
  SS.PERG_PRECIO = 3600;
  // Cuántos vende la Tienda cada día (8 desde la noche del 10-12-2026, a petición, con los 70 pergaminos; antes 6)
  SS.PERG_DIARIOS = 8;

  // ---------- Pergaminos ----------
  // id, jutsu (la técnica que enseña) y chars (sus personajes compatibles). Opcionales: name, icon, precio.
  // Los 15 de la lista del usuario (10-12-2026), con sus compatibles. Cambios de Claude:
  //  - Destello Negro: en el juego es Oscuro (desde el 05-12-2026, a petición), no Normal como en la lista. Gojo (Oscuro)
  //    ya lo usa por su tipo (no lo necesita) y Yuji (Normal), que es quien lo hace en el anime, no: se añade a él.
  //  - Lazos del Destino: también Vanessa (Fantasmal), como proponía la lista si está inspirado en su Hilo Rojo del Destino.
  // Ampliados con la segunda lista del usuario (10-12-2026, noche), con los compatibles que pedía. Sin Feitan en Amaterasu:
  // es de Fuego y ya la usa. Gon sí en Destello Negro: la lista lo quitaba porque ya la tendría, pero en el juego es
  // Oscuro y Gon, Normal, no la usa por su tipo.
  // Los 60 personajes nuevos (14-12-2026): sus compatibles, de la tabla del usuario, al final de cada lista. La tabla
  // decía si cada uno es Afín, Adaptada u Original; el juego no distingue (un pergamino enseña la técnica igual a todos).
  // Death Swarm = el Banco de Agua (PT-026), Manipulación de Espíritus Malditos = Criaturas de Sombra (PT-043), Hiraishin:
  // Asalto Relámpago = Hiraishin (PT-004), Meteoritos = Meteorito devastador (PT-032), Jardín de Zarzas = Zarzas (PT-047),
  // Yasakani no Magatama = Magatama (PT-054), Técnica de Proporción = Proporción (PT-053). Los que ya la usan por su tipo
  // no lo necesitan (SS.pergChars los quita).
  SS.PERGAMINOS = [
    // Naruto
    { id: 'PT-001', jutsu: 'flechadesusanoo', chars: ['sasuke', 'kurapika', 'yuno', 'usopp'] },
    { id: 'PT-002', jutsu: 'amaterasu', chars: ['itachi', 'asta', 'yami', 'megumi'] },
    { id: 'PT-003', jutsu: 'katon', chars: ['itachi', 'goku', 'nappa', 'meruem'] },
    { id: 'PT-004', jutsu: 'hiraishin', chars: ['minato', 'finral', 'gojo', 'killua', 'julius', 'kakashi'] },
    { id: 'PT-005', jutsu: 'murodetierra', chars: ['yamato', 'jiraiya', 'pain', 'hashirama', 'gojo', 'franky'] },
    // One Piece
    { id: 'PT-006', jutsu: 'shishisonson', chars: ['zoro', 'mihawk', 'yami', 'asta', 'yuno'] },
    // Dragon Ball
    { id: 'PT-007', jutsu: 'kamehameha', chars: ['yamcha', 'gon', 'netero', 'meruem', 'silva', 'leopold', 'androide16', 'bardock', 'freezer', 'majinbuu', 'razor', 'uvogin', 'gakuganji'] },
    { id: 'PT-008', jutsu: 'kiai', chars: ['tenshinhan', 'goku', 'piccolo', 'vegetto', 'sakura', 'tsunade', 'nappa', 'netero', 'sukuna', 'rocklee'] },
    // Jujutsu Kaisen
    { id: 'PT-009', jutsu: 'destellonegro', chars: ['yuji', 'nobara', 'gojo', 'yuta', 'nanami', 'mahito', 'gon', 'luck', 'mereoleona', 'kurapika'] },
    // Hunter x Hunter (y Black Clover)
    { id: 'PT-010', jutsu: 'lazosdeldestino', chars: ['hisoka', 'vanessa', 'kurapika', 'shikamaru'] },
    // los adicionales
    { id: 'PT-011', jutsu: 'bijudama', chars: ['minato', 'goku', 'gohan', 'piccolo', 'zeno'] },
    { id: 'PT-012', jutsu: 'rafagadeki', chars: ['yamcha', 'raditz', 'zarbon', 'dodoria', 'ginyu', 'recoome', 'gon', 'meruem', 'silva', 'netero'] },
    { id: 'PT-013', jutsu: 'ondaexplosiva', chars: ['raditz', 'zarbon', 'recoome', 'ginyu', 'sakura', 'tsunade', 'sukuna', 'yuki', 'youpi'] },
    { id: 'PT-014', jutsu: 'vaciopurpura', chars: ['yuta', 'finral', 'julius', 'law'] },
    { id: 'PT-015', jutsu: 'rayodeira', chars: ['sasuke', 'gon', 'gohan', 'feitan', 'luck'] },
    // Los 55 de la ampliación del usuario (10-12-2026, noche): 5 por tipo, técnicas que se parecen a sus poderes, armas,
    // personalidad o forma de pelear aunque no las usen en su anime. Nombres de la lista → técnica del juego, de Claude:
    // Guantes del Dios del Trueno = Puños Relámpago, Rugido del Dragón del Mar = Dragón del Mar, Meteoritos = Meteorito
    // devastador, Jardín de Zarzas = Zarzas, Rasengan de Viento = Rasengan, Técnica de Proporción = Proporción, Yasakani no
    // Magatama = Magatama, Guanyin Bodhisattva = Palma Radial. El 5.º de Luz es Makankōsappō (el Kamehameha ya tenía
    // pergamino, el PT-007: sus compatibles nuevos van en él). Sin Neji, Konohamaru ni Broly, que aún no están.
    // Fuego
    { id: 'PT-016', jutsu: 'alientodesalamander', chars: ['zeno', 'piccolo'] },
    { id: 'PT-017', jutsu: 'arcillaexplosiva', chars: ['usopp', 'franky', 'zora', 'rill', 'mechamaru', 'mai', 'konan', 'diamante', 'rosinante', 'trebol'] },
    { id: 'PT-018', jutsu: 'borobreath', chars: ['zeno', 'meruem', 'nappa', 'cell', 'freezer', 'kashimo'] },
    { id: 'PT-019', jutsu: 'hiken', chars: ['luffy', 'gon', 'yuji', 'goku', 'vetto', 'majinbuu', 'superbuu', 'knuckle', 'razor', 'uvogin', 'kashimo', 'uraume', 'gakuganji', 'aokiji', 'pica'] },
    { id: 'PT-020', jutsu: 'supernova', chars: ['meruem', 'silva', 'vegeta', 'raditz', 'freezer', 'razor', 'kuma'] },
    // Eléctrico
    { id: 'PT-021', jutsu: 'barreraandroide', chars: ['franky', 'gojo', 'kurapika', 'androide16'] },
    { id: 'PT-022', jutsu: 'botasderayo', chars: ['sanji', 'minato', 'toji', 'maki', 'pitou', 'bardock', 'knuckle', 'meimei', 'naobito', 'guy', 'neji', 'rocklee'] },
    { id: 'PT-023', jutsu: 'canonderelampago', chars: ['franky', 'piccolo', 'zeno', 'leopold', 'cell', 'uraume', 'tenten', 'aokiji', 'pica', 'akainu'] },
    { id: 'PT-024', jutsu: 'punosrelampago', chars: ['gon', 'yuji', 'todo', 'sakura', 'tsunade'] },
    { id: 'PT-025', jutsu: 'kanmuru', chars: ['minato', 'toji', 'maki', 'pitou'] },
    // Agua
    { id: 'PT-026', jutsu: 'bancodeagua', chars: ['megumi', 'geto', 'shino', 'nacht', 'pouf', 'morel'] },
    { id: 'PT-027', jutsu: 'karategyojin', chars: ['hinata', 'sanji', 'tenshinhan', 'netero', 'vetto'] },
    { id: 'PT-028', jutsu: 'ondacortantedeagua', chars: ['zoro', 'mihawk', 'yami', 'hiruzen', 'nozel', 'kakashi'] },
    { id: 'PT-029', jutsu: 'dragondelmar', chars: ['zeno', 'yamato', 'hashirama'] },
    { id: 'PT-030', jutsu: 'iceage', chars: ['gojo', 'julius', 'mimosa', 'nozel', 'rill', 'androide17', 'androide18', 'cell', 'dabura', 'shin', 'higuruma', 'mechamaru', 'hagoromo', 'kaguya', 'obito', 'rin', 'kizaru', 'kuma', 'perona', 'akainu'] },
    // Tierra
    { id: 'PT-031', jutsu: 'ataudearena', chars: ['shikamaru', 'pain', 'kurapika', 'gojo'] },
    { id: 'PT-032', jutsu: 'meteoritodevastador', chars: ['madara', 'pain', 'yuki', 'gojo', 'vegeta', 'meruem', 'androide16', 'mechamaru', 'kuma'] },
    { id: 'PT-033', jutsu: 'mokometeoro', chars: ['megumi', 'yuki', 'madara'] },
    { id: 'PT-034', jutsu: 'punoderoca', chars: ['sakura', 'tsunade', 'gon', 'yuji', 'luffy', 'chopper', 'phinks', 'vetto', 'knuckle', 'shoot', 'guy', 'neji'] },
    { id: 'PT-035', jutsu: 'sables', chars: ['zoro', 'mihawk', 'sukuna', 'yami', 'licht', 'nobunaga', 'miwa', 'diamante'] },
    // Oscuro
    { id: 'PT-036', jutsu: 'blackhole', chars: ['finral', 'law', 'julius', 'ginyu', 'dorothy', 'langris', 'androide17', 'androide18', 'shin', 'knov', 'shizuku', 'kashimo', 'higuruma', 'hagoromo', 'kizaru', 'akainu'] },
    { id: 'PT-037', jutsu: 'blackhurricane', chars: ['zoro', 'mihawk', 'yuno', 'morel', 'shoot', 'pica'] },
    { id: 'PT-038', jutsu: 'cortedimensional', chars: ['zoro', 'mihawk', 'law', 'sukuna', 'finral', 'toji', 'jack', 'langris', 'nozel', 'knov', 'nobunaga', 'miwa', 'meimei', 'naobito', 'kakashi', 'diamante'] },
    { id: 'PT-039', jutsu: 'costuradesombras', chars: ['kurapika', 'hisoka', 'vanessa', 'yamato', 'choso', 'machi', 'shalnark', 'kamo', 'konan'] },
    { id: 'PT-040', jutsu: 'tajoantimagia', chars: ['toji', 'maki', 'zoro', 'mihawk', 'jack', 'uvogin'] },
    // Fantasmal
    { id: 'PT-041', jutsu: 'cadenadejuicio', chars: ['shikamaru', 'yamato', 'choso', 'charlotte', 'machi', 'shoot', 'higuruma', 'rin', 'doflamingo', 'trebol'] },
    { id: 'PT-042', jutsu: 'fantasmaskamikaze', chars: ['naruto', 'sai', 'pouf', 'usopp', 'meimei', 'konan'] },
    { id: 'PT-043', jutsu: 'criaturasdesombra', chars: ['sai', 'shino', 'chrollo', 'charmy', 'shalnark'] },
    { id: 'PT-044', jutsu: 'resonancia', chars: ['illumi', 'usopp', 'choso'] },
    { id: 'PT-045', jutsu: 'soulparade', chars: ['zoro', 'mihawk', 'yami', 'asta', 'mimosa', 'shin', 'machi', 'hagoromo'] },
    // Natural
    { id: 'PT-046', jutsu: 'enjambredeinsectos', chars: ['geto', 'megumi', 'sai', 'nacht', 'shalnark', 'shizuku', 'perona'] },
    { id: 'PT-047', jutsu: 'zarzas', chars: ['kurapika', 'shikamaru', 'vanessa', 'uraume', 'doflamingo'] },
    { id: 'PT-048', jutsu: 'magiccannonflower', chars: ['franky', 'yuno', 'piccolo', 'dorothy'] },
    { id: 'PT-049', jutsu: 'milfleur', chars: ['naruto', 'luffy', 'netero', 'mahito', 'superbuu', 'kaguya', 'aokiji'] },
    { id: 'PT-050', jutsu: 'popgreen', chars: ['nami', 'franky', 'zora', 'mai', 'tenten', 'rosinante'] },
    // Luz
    { id: 'PT-051', jutsu: 'dobleametralladora', chars: ['luffy', 'kid', 'usopp', 'gon', 'mereoleona', 'mai', 'naobito', 'tenten'] },
    { id: 'PT-052', jutsu: 'espadadeki', chars: ['zoro', 'mihawk', 'yami', 'asta', 'sukuna', 'toji', 'maki', 'nobunaga', 'miwa'] },
    { id: 'PT-053', jutsu: 'proporcion', chars: ['zoro', 'mihawk', 'kurapika', 'maki', 'toji', 'killua', 'neji'] },
    { id: 'PT-054', jutsu: 'magatama', chars: ['killua', 'nami', 'luck', 'yuta', 'langris', 'kamo', 'kaguya', 'obito', 'doflamingo'] },
    { id: 'PT-055', jutsu: 'makankosappo', chars: ['silva', 'meruem', 'raditz', 'ginyu'] },
    // Normal
    { id: 'PT-056', jutsu: 'desmantelar', chars: ['zoro', 'mihawk', 'yami', 'asta', 'yuno', 'licht'] },
    { id: 'PT-057', jutsu: 'gomugomunogatling', chars: ['naruto', 'mereoleona', 'luck', 'mahito', 'chopper', 'superbuu'] },
    { id: 'PT-058', jutsu: 'palmaradial', chars: ['hashirama', 'robin'] },
    { id: 'PT-059', jutsu: 'punodeldragon', chars: ['zeno', 'silva', 'vegeta', 'piccolo', 'razor'] },
    { id: 'PT-060', jutsu: 'room', chars: ['finral', 'gojo', 'julius', 'charlotte', 'knov', 'hagoromo', 'kaguya', 'obito', 'kizaru', 'kuma'] },
    // Viento
    { id: 'PT-061', jutsu: 'cuchillasdeviento', chars: ['sukuna', 'yami', 'asta', 'trunks', 'jack', 'rill', 'tenten'] },
    { id: 'PT-062', jutsu: 'grantornado', chars: ['sanji', 'luffy', 'jiraiya', 'gotenks', 'dorothy', 'leopold', 'gakuganji'] },
    { id: 'PT-063', jutsu: 'rasengan', chars: ['minato', 'jiraiya'] },
    { id: 'PT-064', jutsu: 'spiritofzephyr', chars: ['asta', 'yami', 'trunks', 'maki', 'licht'] },
    { id: 'PT-065', jutsu: 'tatsumaki', chars: ['luffy', 'sanji', 'kiba', 'yami', 'asta', 'bardock', 'guy', 'rocklee'] },
    // Psíquico
    { id: 'PT-066', jutsu: 'agujasdemanipulacion', chars: ['nobara', 'choso', 'usopp'] },
    { id: 'PT-067', jutsu: 'atadurapsiquica', chars: ['shikamaru', 'kurapika', 'vanessa', 'julius', 'charlotte', 'dabura', 'morel', 'kamo', 'rin', 'rosinante', 'trebol'] },
    { id: 'PT-068', jutsu: 'ataduradelarbol', chars: ['chrollo', 'shikamaru', 'sai', 'madara', 'sasuke'] },
    { id: 'PT-069', jutsu: 'telequinesis', chars: ['kid', 'yuki', 'julius', 'alluka', 'leorio', 'mimosa', 'androide17', 'androide18', 'majinbuu', 'shizuku', 'perona'] },
    { id: 'PT-070', jutsu: 'tsukuyomi', chars: ['sasuke', 'madara', 'dabura'] },
  ];
  SS.PERG = {}; for (const p of SS.PERGAMINOS) SS.PERG[p.id] = p;

  // ---------- Lo que sale de cada uno ----------
  // (las técnicas, SS.JUTSU, se registran después, en js/attacks.js: todo esto se mira al usarlo)
  const J = (p) => (SS.JUTSU && SS.JUTSU[p.jutsu]) || null;
  SS.pergName = (p) => p.name || (J(p) ? J(p).name : p.jutsu);
  // su tipo: siempre el de la técnica
  SS.pergTipo = (p) => (J(p) && J(p).tipo) || (SS.ATTACK_TIPOS && SS.ATTACK_TIPOS[p.jutsu]) || null;
  SS.pergPrecio = (p) => p.precio || SS.PERG_PRECIO;
  SS.pergImg = (p) => p.icon || 'assets/tienda/pergaminos/' + (SS.pergTipo(p) || 'fisico') + '.png';
  // los que existen: los de una técnica que sale en partida (SS.jutsuReady), en su orden
  SS.pergList = () => SS.PERGAMINOS.filter((p) => SS.jutsuReady && SS.jutsuReady(p.jutsu));
  // sus compatibles que lo necesitan: los que existen y no la usan ya por su tipo
  SS.pergChars = (p) => (p.chars || []).filter((id, i, a) => SS.CHARS[id] && a.indexOf(id) === i && !SS.jutsuFitsTipo(SS.CHARS[id], p.jutsu));
  // los pergaminos que le sirven a un personaje (los que le enseñan algo)
  SS.charPergs = (id) => SS.pergList().filter((p) => SS.pergChars(p).includes(id));

  // ---------- La Tienda de cada día (desde la tarde del 10-12-2026, a petición: «un sistema de 24 horas») ----------
  // Cada día (del reloj del dispositivo, como las misiones diarias) vende PERG_DIARIOS pergaminos, elegidos al azar con
  // la fecha como semilla: todo el día son los mismos (aunque se recargue el juego) y a medianoche cambian. Los que ya
  // tienes no se pierden: se pueden usar aunque ese día no se vendan.
  // pergDayKey(): la fecha de hoy ('2026-12-10') · pergHoy(): los de hoy (en el orden de SS.PERGAMINOS) · pergNext():
  // cuándo cambian (la próxima medianoche, en ms) · pergOnSale(id): si se vende hoy
  SS.pergDayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let hoyKey = null, hoyIds = [];
  SS.pergHoy = () => {
    const k = SS.pergDayKey();
    if (k !== hoyKey) {
      const all = SS.pergList(), rnd = SS.PX && SS.PX.rng ? SS.PX.rng(SS.PX.strHash('pergaminos:' + k)) : Math.random;
      const l = all.slice();
      for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
      const pick = new Set(l.slice(0, Math.max(0, SS.PERG_DIARIOS)).map((p) => p.id));
      hoyKey = k; hoyIds = all.filter((p) => pick.has(p.id)).map((p) => p.id);
    }
    return hoyIds.map((id) => SS.PERG[id]);
  };
  SS.pergNext = () => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime(); };
  SS.pergOnSale = (id) => SS.pergHoy().some((p) => p.id === id);
})();
