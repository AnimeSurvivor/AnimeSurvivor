/* Anime Survivor — tabla de tipos (03-12-2026, la «V3» del usuario: 11 tipos universales, sin inmunidades y sin tipos
   exclusivos de ningún anime).
   Cada ataque del jugador tiene un tipo, y cada personaje (también como enemigo) y cada jefe, uno o dos. El daño de un
   ataque se multiplica según el tipo del ataque contra el del que lo recibe:
     eficaz ×1,5 · neutro ×1 · poco eficaz ×0,75 · resistencia extrema ×0,25
   Con dos tipos, la MEDIA de los dos multiplicadores (no su producto, para no hacer resistencias ni debilidades
   excesivas): Naruto (Viento / Oscuro) recibe de un ataque Eléctrico (1,5 + 1) / 2 = ×1,25.
   Va en los dos sentidos (js/game.js): las técnicas del jugador contra el tipo de cada enemigo y jefe (hitEnemy), y los
   golpes y proyectiles de los enemigos y los jefes, que son de su tipo principal (el primero), contra el tipo del
   personaje que se juega (hurtPlayer). Lo que no tiene tipo (el Sello explosivo, Nero, la lava, el jefe final) hace
   siempre ×1.
   Para añadir un ataque, un personaje o un jefe: su id y su tipo en ATTACK_TIPOS, CHAR_TIPOS o BOSS_TIPOS (abajo); sin
   tipo, es neutro. Para un tipo nuevo: su entrada en SS.TIPOS (la tabla se lee solo de ahí). */
(function () {
  'use strict';
  const SS = window.SS;

  // ---------- Los 11 tipos ----------
  // name, color (el oficial), desc (lo que representa) y su fila de la tabla:
  //   eff: contra qué tipos son eficaces sus ataques (×1,5) · weak: contra cuáles son poco eficaces (×0,75) ·
  //   ext: los tipos de ataque que resiste muchísimo (resistencia extrema: le hacen ×0,25)
  // («Débil contra», la última columna de la tabla del usuario, no se escribe: sale sola, SS.tipoWeakTo)
  SS.TIPOS = {
    fuego: { name: 'Fuego', color: '#DC4428', desc: 'Llamas, calor y explosiones', eff: ['natural'], weak: ['agua', 'tierra', 'viento'], ext: [] },
    electrico: { name: 'Eléctrico', color: '#EAB308', desc: 'Electricidad y relámpagos', eff: ['agua', 'viento'], weak: ['natural', 'electrico'], ext: [] },
    agua: { name: 'Agua', color: '#22B8E8', desc: 'Agua, hielo y nieve', eff: ['fuego', 'tierra', 'viento'], weak: ['electrico', 'natural', 'agua'], ext: [] },
    tierra: { name: 'Tierra', color: '#98612D', desc: 'Rocas, arena y minerales', eff: ['electrico', 'fuego', 'luz'], weak: ['agua', 'natural'], ext: ['electrico'] },
    oscuro: { name: 'Oscuro', color: '#522482', desc: 'Sombras, vacío y antimagia', eff: ['luz', 'psiquico'], weak: ['fantasmal', 'oscuro'], ext: ['psiquico'] },
    fantasmal: { name: 'Fantasmal', color: '#9747CF', desc: 'Espíritus, almas y maldiciones', eff: ['fisico', 'psiquico', 'oscuro'], weak: ['luz', 'fantasmal'], ext: ['fisico'] },
    natural: { name: 'Natural', color: '#329844', desc: 'Plantas y materia biológica', eff: ['agua', 'tierra'], weak: ['fuego', 'viento'], ext: [] },
    luz: { name: 'Luz', color: '#FBBF24', desc: 'Destellos y rayos luminosos', eff: ['oscuro', 'fantasmal'], weak: ['tierra', 'agua'], ext: [] },
    // Normal: se llamaba Físico hasta el 11-12-2026 (a petición, en todos los textos); el id sigue siendo 'fisico'
    fisico: { name: 'Normal', color: '#707985', desc: 'Fuerza, golpes y cortes', eff: ['agua', 'psiquico'], weak: ['tierra', 'fisico'], ext: [] },
    viento: { name: 'Viento', color: '#179B89', desc: 'Aire, ráfagas y tornados', eff: ['fuego', 'natural', 'electrico'], weak: ['agua', 'viento', 'psiquico'], ext: [] },
    psiquico: { name: 'Psíquico', color: '#CA408C', desc: 'Ilusiones y poderes mentales', eff: ['fisico', 'fantasmal'], weak: ['luz', 'psiquico'], ext: [] },
  };
  SS.TIPO_ORDER = Object.keys(SS.TIPOS);
  // los multiplicadores oficiales
  SS.TIPO_X = { eff: 1.5, weak: 0.75, ext: 0.25 };
  // ink: el color de las letras sobre el color del tipo (sus etiquetas): oscuras en los claros (Eléctrico, Agua, Luz).
  // dot: el de los cuadraditos de la partida, junto a la barra de vida de los enemigos (sobre su fondo oscuro): el suyo
  // o, si es muy oscuro (Oscuro), algo más claro, para que se vea
  const lum = (hex) => { const v = (i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.04 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * v(1) + 0.7152 * v(3) + 0.0722 * v(5); };
  const lighten = (hex, k) => '#' + [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16); return Math.round(c + (255 - c) * k).toString(16).padStart(2, '0'); }).join('');
  for (const id of SS.TIPO_ORDER) { const T = SS.TIPOS[id], L = lum(T.color); T.id = id; T.ink = L > 0.35 ? '#1c0a24' : '#ffffff'; T.dot = L < 0.08 ? lighten(T.color, 0.3) : T.color; }
  // Paleta de un tipo para dibujar sus efectos (13-12-2026, el combate de los jefes de las grietas: «todos los ataques de
  // un jefe deben adoptar automáticamente el color de su tipo»; js/jefes-grieta.js): todo sale de su color oficial, sin
  // escribir colores a mano. color: el del tipo; vivo: el mismo, o algo más claro si es muy oscuro (Oscuro), para lo que
  // tiene que verse sobre cualquier suelo (como T.dot); claro: más claro, para los brillos; nucleo: casi blanco, para el
  // centro de los rayos, las esferas y las explosiones; oscuro y borde: más oscuros, para los bordes y los contornos.
  // Sin tipo (o uno que no existe), la de Normal
  const darken = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('');
  const PALETAS = {};
  SS.tipoPaleta = (id) => {
    const T = SS.TIPOS[id] || SS.TIPOS.fisico;
    return PALETAS[T.id] || (PALETAS[T.id] = { tipo: T.id, color: T.color, vivo: T.dot, claro: lighten(T.dot, 0.45), nucleo: lighten(T.dot, 0.82), oscuro: darken(T.color, 0.4), borde: darken(T.color, 0.72) });
  };

  // ---------- Multiplicadores ----------
  // MUL[ataque][defensor], hecho una vez: la resistencia extrema del defensor manda; si no, lo eficaz o poco eficaz del
  // ataque; si no, ×1 (en la tabla nunca coinciden dos)
  const MUL = {};
  for (const a of SS.TIPO_ORDER) {
    MUL[a] = {};
    for (const d of SS.TIPO_ORDER) {
      const A = SS.TIPOS[a], D = SS.TIPOS[d];
      MUL[a][d] = D.ext.includes(a) ? SS.TIPO_X.ext : A.eff.includes(d) ? SS.TIPO_X.eff : A.weak.includes(d) ? SS.TIPO_X.weak : 1;
    }
  }
  // un ataque de tipo atk contra un tipo def
  SS.tipoMul = (atk, def) => (MUL[atk] && MUL[atk][def]) || 1;
  // contra uno o dos tipos (defs, lista): la media. Sin tipo en alguno de los dos lados, ×1
  SS.tipoMulVs = (atk, defs) => {
    if (!atk || !MUL[atk] || !defs || !defs.length) return 1;
    if (defs.length === 1) return MUL[atk][defs[0]] || 1;
    let s = 0; for (const d of defs) s += MUL[atk][d] || 1;
    return s / defs.length;
  };
  // los tipos de ataque que le hacen más daño a un tipo («Débil contra» de la tabla)
  SS.tipoWeakTo = (def) => SS.TIPO_ORDER.filter((a) => SS.tipoMul(a, def) > 1);

  // ---------- Tipo de cada ataque del jugador (id de js/attacks.js) ----------
  // Los de la lista del usuario. Kunai Gigante y Oni Giri (retirado el 05-12-2026) no estaban en ella: Normal (un kunai
  // y un tajo de espada), elegido por Claude. De la lista aún no está en el juego (cuando llegue, aquí su tipo): Bungee Gum: Campo Elástico
  // (Normal). (Botas de Rayo, Eléctrico, llegó el 05-12-2026, y esa noche, Ataúd de Arena, Tierra, y Desmantelar, Room y
  // Gomu Gomu no Gatling, Normal.)
  // Psíquico tuvo su primero el 04-12-2026, las Rocas Psíquicas (Proyectil teledirigido); el 05-12-2026 pasaron a llamarse
  // Death Meteor y, a petición, a ser de Tierra, así que el de Psíquico es la Atadura del Árbol (Trampa sobre enemigo).
  SS.ATTACK_TIPOS = {
    // Fuego
    borobreath: 'fuego', arcillaexplosiva: 'fuego', alientodesalamander: 'fuego', flechadefuego: 'fuego', katon: 'fuego',
    diablejambe: 'fuego', supernova: 'fuego',
    // Eléctrico (el Kirin de antes se retiró el 05-12-2026; el nuevo, abajo, con los Meteoritos)
    canonderelampago: 'electrico', chidori: 'electrico', kanmuru: 'electrico', barreraandroide: 'electrico',
    tiburonrelampago: 'electrico',
    // Agua
    lluviadehielo: 'agua', pheasantbeak: 'agua', dragondelmar: 'agua', tiburondeagua: 'agua',
    // Tierra (Meteoritos de la lista: el Meteorito devastador)
    jupiter: 'tierra', mokometeoro: 'tierra', meteoritodevastador: 'tierra',
    // y el Death Meteor (Proyectil teledirigido): Tierra desde el 05-12-2026, a petición. Hasta entonces, con el nombre de
    // Rocas Psíquicas, era Psíquico (rocas movidas con la mente, elegido por Claude el 04-12-2026)
    rocaspsiquicas: 'tierra',
    // Oscuro
    blackhole: 'oscuro', jardindesombras: 'oscuro', flechadesusanoo: 'oscuro', tajoantimagia: 'oscuro',
    blackhurricane: 'oscuro', rayodeira: 'oscuro', vaciopurpura: 'oscuro', bijudama: 'oscuro',
    // y el Destello Negro: Oscuro desde el 05-12-2026 por la noche, a petición (hasta entonces, Normal, de la lista del
    // usuario)
    destellonegro: 'oscuro',
    // Fantasmal
    maximouzumaki: 'fantasmal', discursomaldito: 'fantasmal', fantasmaskamikaze: 'fantasmal', resonancia: 'fantasmal',
    cadenadejuicio: 'fantasmal', cartasdepoker: 'fantasmal',
    // Natural
    zarzas: 'natural',
    // Luz
    refracciondeespejos: 'luz', magatama: 'luz', espadasdeluz: 'luz', makankosappo: 'luz', rafagadeki: 'luz',
    ondaexplosiva: 'luz', proporcion: 'luz', dobleametralladora: 'luz', espadadeki: 'luz', kamehameha: 'luz',
    // Normal
    palmaradial: 'fisico', flordecerezo: 'fisico', punodeldragon: 'fisico', bungeegum: 'fisico', kunaigigante: 'fisico',
    // (y el Oni Giri de antes, Normal, retirado el 05-12-2026; el nuevo, Viento, con los de Ataque en círculo a distancia)
    // Viento
    cuchillasdeviento: 'viento', poundho: 'viento', rasenshuriken: 'viento',
    // Trampa sobre enemigo aleatorio (04-12-2026, elegidos por Claude): Amaterasu, Fuego; Brotes Malditos y Enjambre de
    // Insectos, Natural; Costura de Sombras, Oscuro, y la Atadura del Árbol, Psíquico (su daño es mental; con el nombre
    // provisional de Árbol Espectral era Fantasmal)
    amaterasu: 'fuego', brotesmalditos: 'natural', enjambredeinsectos: 'natural', costuradesombras: 'oscuro', ataduradelarbol: 'psiquico',
    // Invocaciones (04-12-2026, elegidos por Claude): el Death Swarm (peces y tiburones), Agua, y la Manipulación de
    // Espíritus Malditos (criaturas de sombra), Fantasmal; nombres del 05-12-2026, antes Banco de Agua y Criaturas de Sombra. (Hasta
    // la tarde del mismo día eran una sola técnica, la genérica, con un tipo en cada diseño)
    bancodeagua: 'agua', criaturasdesombra: 'fantasmal',
    // Armas orbitales (05-12-2026, elegido por Claude): los Puños Relámpago, Eléctrico
    punosrelampago: 'electrico',
    // Torretas estáticas / Minas en el terreno (05-12-2026, elegidos por Claude): la Magic Cannon Flower, Natural (rayos de
    // energía vegetal), y el Muro de Tierra, Tierra
    magiccannonflower: 'natural', murodetierra: 'tierra',
    // Barrido horizontal (05-12-2026, por la noche; elegidos por Claude a partir de la descripción del usuario): la Onda
    // Cortante de Agua, Agua; el Tsunami de Arena, Tierra; el Corte Dimensional, Oscuro (la magia de oscuridad de Yami);
    // el Thunderbolt, Eléctrico («daño eléctrico»); Soul Parade, Fantasmal («daño fantasmal»), y el Kiai, Viento (una
    // onda de presión del aire)
    ondacortantedeagua: 'agua', tsunamidearena: 'tierra', cortedimensional: 'oscuro', thunderbolt: 'electrico', soulparade: 'fantasmal', kiai: 'viento',
    // Ataque frontal con evolución radial (05-12-2026, por la noche, con la mecánica nueva): Calidus Brachium, Fuego (sus
    // puños de fuego que queman)
    calidusbrachium: 'fuego',
    // Ataque de teletransporte encadenado (05-12-2026): Botas de Rayo, Eléctrico (de la lista del usuario); Hiraishin Asalto
    // Relámpago, Normal (a petición, el mismo día: Claude le había puesto Luz, por el destello amarillo), y Shishi Sonson,
    // Normal (un tajo de espada, como el Oni Giri, ya retirado; elegido por Claude)
    botasderayo: 'electrico', hiraishin: 'fisico', shishisonson: 'fisico',
    // Ataque distante en línea (05-12-2026, los tipos los dio el usuario): Desert Spada, Tierra; Dragón de Madera, Natural;
    // Hiken, Fuego; Spirit Storm, Viento, y Transferencia Mental, Psíquico (el segundo de Psíquico)
    desertspada: 'tierra', dragondemadera: 'natural', hiken: 'fuego', spiritstorm: 'viento', transferenciamental: 'psiquico',
    // Ataque en círculo a distancia (05-12-2026, por la noche; los tipos los dio el usuario): Atadura Psíquica y Lazos del
    // Destino, Psíquico; Ataúd de Arena, Tierra (de su lista: ya estaba pendiente); Danza de Decapitación Rápida, Viento;
    // Desmantelar y Room, Normal (también de su lista)
    atadurapsiquica: 'psiquico', ataudearena: 'tierra', danzadedecapitacion: 'viento', desmantelar: 'fisico', lazosdeldestino: 'psiquico', room: 'fisico',
    // Ataque en círculo bajo el jugador (05-12-2026, por la noche; los tipos los dio el usuario): Ice Age, Agua (lo pidió
    // «de tipo Hielo», que no es uno de los 11: el hielo es del Agua); Spiritual Message y Tsukuyomi, Psíquico; Tatsumaki, Viento
    iceage: 'agua', spiritualmessage: 'psiquico', tatsumaki: 'viento', tsukuyomi: 'psiquico',
    // Ataque frontal con evolución radial (05-12-2026, por la noche): Gomu Gomu no Gatling, Normal (de la lista del usuario)
    gomugomunogatling: 'fisico',
    // Estallido de proyectiles (05-12-2026, por la noche; los tipos los dio el usuario): Bosque de Árboles, Manos de
    // Serpientes Ocultas y Pop Green, Natural; Gran Tornado, Viento
    bosquedearboles: 'natural', grantornado: 'viento', manosdeserpientes: 'natural', popgreen: 'natural',
    // Meteoritos (05-12-2026, por la noche; los tipos los dio el usuario)
    elthor: 'electrico', icefall: 'agua', invocacionderika: 'fantasmal', milfleur: 'natural', multiplicidaddealmas: 'fantasmal',
    punoderoca: 'tierra', raicesmalditas: 'natural', sables: 'tierra', telequinesis: 'psiquico',
    // y Kirin, con su diseño nuevo (esa misma noche; Eléctrico, como el de antes, de la lista del usuario)
    kirin: 'electrico',
    // Proyectil recto (05-12-2026, por la noche; los tipos los dio el usuario)
    agujasdemanipulacion: 'psiquico', iceblockpartisan: 'agua', karategyojin: 'agua', memorybomb: 'psiquico',
    meromeromellow: 'psiquico', rasengan: 'viento', spiritofzephyr: 'viento',
    // y el Oni Giri, con su diseño nuevo de Ataque en círculo a distancia (esa misma noche; Viento, a petición)
    onigiri: 'viento',
  };

  // ---------- Tipos de cada personaje (id de js/data/characters.js): [principal, secundario] ----------
  // Los de la tabla del usuario, por anime. Como enemigo, sus golpes y su Tirador son de su tipo principal.
  SS.CHAR_TIPOS = {
    // Naruto
    naruto: ['viento', 'oscuro'], sasuke: ['electrico', 'fuego'], sakura: ['fisico'], sai: ['oscuro'], yamato: ['natural'],
    shikamaru: ['oscuro'], ino: ['psiquico'], choji: ['fisico'], hinata: ['fisico'], kiba: ['fisico'], shino: ['natural'],
    jiraiya: ['fuego'], tsunade: ['fisico'], orochimaru: ['natural', 'fantasmal'], minato: ['luz'], hashirama: ['natural'],
    hiruzen: ['fuego', 'tierra'], itachi: ['psiquico', 'oscuro'], pain: ['oscuro', 'psiquico'], madara: ['fuego', 'oscuro'],
    // One Piece
    luffy: ['fisico'], zoro: ['viento'], sanji: ['fuego'], nami: ['electrico', 'viento'], usopp: ['natural'],
    brook: ['agua', 'fantasmal'], jimbei: ['agua'], roger: ['fisico'], franky: ['luz'], shanks: ['fisico'], buggy: ['fisico'],
    katakuri: ['fisico', 'psiquico'], crocodile: ['tierra'], mihawk: ['viento'], hancock: ['psiquico', 'tierra'],
    sabo: ['fuego'], kid: ['electrico', 'tierra'], law: ['fisico', 'psiquico'], chopper: ['natural'], robin: ['natural'],
    // Dragon Ball
    goku: ['luz', 'fisico'], vegeta: ['luz', 'oscuro'], gohan: ['luz'], piccolo: ['luz'], trunks: ['fisico', 'luz'],
    krillin: ['luz'], tenshinhan: ['luz'], yamcha: ['fisico'], chaoz: ['psiquico'], roshi: ['luz', 'electrico'],
    gotenks: ['fantasmal', 'luz'], vegetto: ['luz'], satan: ['fisico'], videl: ['fisico'], raditz: ['oscuro'],
    nappa: ['luz'], zarbon: ['fisico'], dodoria: ['fisico'], ginyu: ['psiquico'], recoome: ['fisico'],
    // Jujutsu Kaisen
    yuji: ['fisico'], megumi: ['oscuro', 'fantasmal'], nobara: ['fantasmal'], gojo: ['oscuro', 'psiquico'],
    sukuna: ['fisico', 'fuego'], yuta: ['fantasmal'], geto: ['fantasmal'], toji: ['fisico'], panda: ['fisico'], nanami: ['luz'],
    todo: ['fisico'], maki: ['fisico'], mahito: ['fantasmal'], jogo: ['fuego', 'tierra'], hanami: ['natural'], dagon: ['agua'],
    choso: ['natural'], toge: ['fantasmal', 'psiquico'], hakari: ['fisico'], yuki: ['fisico', 'oscuro'],
    // Hunter x Hunter
    gon: ['fisico'], killua: ['electrico'], kurapika: ['fantasmal'], leorio: ['fisico'], hisoka: ['fisico', 'fantasmal'],
    chrollo: ['oscuro'], netero: ['fisico'], meruem: ['oscuro'], pitou: ['fantasmal'], pouf: ['psiquico', 'natural'],
    youpi: ['oscuro', 'natural'], illumi: ['psiquico'], silva: ['oscuro'], zeno: ['luz'], alluka: ['fantasmal'],
    biscuit: ['fisico'], kite: ['fisico'], ging: ['fisico'], feitan: ['fuego'], phinks: ['fisico'],
    // Black Clover
    nacht: ['oscuro', 'fantasmal'], gordon: ['fantasmal', 'natural'], charmy: ['natural'], gauche: ['luz'], grey: ['fantasmal'],
    zora: ['fantasmal'], henry: ['tierra'], nero: ['fantasmal'], fuegoleon: ['fuego'], mereoleona: ['fuego'], asta: ['oscuro'],
    yuno: ['viento', 'luz'], luck: ['electrico'], noelle: ['agua'], finral: ['psiquico'], vanessa: ['fantasmal'],
    yami: ['oscuro'], magna: ['fuego'], julius: ['fantasmal'], william: ['natural'],
    // ---------- Los 60 nuevos (14-12-2026): la tabla del usuario ----------
    // Naruto
    guy: ['fisico', 'fuego'], hagoromo: ['luz', 'psiquico'], kaguya: ['oscuro', 'psiquico'], kakashi: ['electrico', 'fisico'],
    konan: ['viento', 'natural'], neji: ['psiquico', 'viento'], obito: ['oscuro', 'fantasmal'], rin: ['natural', 'luz'],
    rocklee: ['fisico'], tenten: ['fisico'],
    // One Piece
    kizaru: ['luz', 'electrico'], diamante: ['viento'], doflamingo: ['oscuro', 'psiquico'], rosinante: ['fantasmal', 'viento'],
    kuma: ['viento', 'psiquico'], aokiji: ['agua', 'oscuro'], perona: ['fantasmal', 'oscuro'], pica: ['tierra', 'fisico'],
    akainu: ['fuego', 'tierra'], trebol: ['natural', 'oscuro'],
    // Dragon Ball
    androide16: ['fisico'], androide17: ['electrico', 'fisico'], androide18: ['electrico', 'fisico'], bardock: ['fisico', 'fuego'],
    cell: ['oscuro', 'natural'], dabura: ['oscuro', 'fuego'], freezer: ['oscuro', 'agua'], majinbuu: ['fantasmal', 'natural'],
    superbuu: ['oscuro', 'fantasmal'], shin: ['luz', 'psiquico'],
    // Jujutsu Kaisen
    kashimo: ['electrico', 'fisico'], higuruma: ['psiquico', 'luz'], miwa: ['fisico', 'viento'], mechamaru: ['electrico', 'psiquico'],
    mai: ['fisico'], meimei: ['fisico', 'natural'], naobito: ['viento', 'fisico'], kamo: ['natural', 'agua'],
    uraume: ['agua', 'oscuro'], gakuganji: ['electrico'],
    // Black Clover
    charlotte: ['natural'], dorothy: ['psiquico', 'fantasmal'], jack: ['fisico'], langris: ['psiquico'],
    leopold: ['fuego'], licht: ['luz'], mimosa: ['natural', 'luz'], nozel: ['agua'], // Nozel: Agua desde el 16-12-2026, a petición (antes, Tierra)
    rill: ['psiquico', 'natural'], vetto: ['fisico', 'oscuro'],
    // Hunter x Hunter
    knov: ['psiquico'], knuckle: ['fisico', 'psiquico'], machi: ['natural', 'psiquico'], morel: ['viento', 'natural'],
    nobunaga: ['fisico', 'viento'], razor: ['fisico'], shalnark: ['psiquico', 'electrico'], shizuku: ['fantasmal'],
    shoot: ['psiquico', 'viento'], uvogin: ['fisico', 'tierra'],
  };

  // ---------- Tipos de cada jefe de las grietas (y del mapa; id de SS.BOSSES, js/data/levels.js) ----------
  // No venían en la tabla del usuario: elegidos por Claude según cada bestia (se cambian aquí). Sus golpes, proyectiles
  // y patrones son de su tipo principal. El jefe final (Shenron) no tiene: no se le puede hacer daño, su contacto mata y sus ataques hacen el mismo daño a todos (ver FINAL_FIGHT en js/game.js).
  SS.BOSS_TIPOS = {
    // los bijū
    kurama: ['fuego', 'oscuro'],      // el chakra rojo del odio
    shukaku: ['tierra'],              // arena
    matatabi: ['fuego', 'fantasmal'], // fuego azul de espíritu
    isobu: ['agua'],                  // tortuga de coral
    songoku: ['fuego', 'tierra'],     // lava
    kokuo: ['agua', 'fuego'],         // vapor
    saiken: ['natural', 'agua'],      // babosa de ácido
    chomei: ['viento', 'natural'],    // escarabajo con alas
    gyuki: ['agua', 'fisico'],        // pulpo y toro
    jubi: ['oscuro', 'natural'],      // el Diez Colas, raíz del Árbol Divino
    // las bestias de One Piece
    laboon: ['agua'], senorcosta: ['agua', 'fisico'], momoo: ['agua'], megalo: ['agua'], wadatsumi: ['agua', 'fisico'],
    zunesha: ['tierra', 'natural'],   // el elefante que carga una isla
    devorador: ['agua', 'oscuro'], birdy: ['viento'], mottled: ['agua'], pulpoglobo: ['viento', 'agua'],
    // los diablos de Black Clover (14-12-2026)
    adramelech: ['oscuro', 'electrico'], // uno de los tres reyes del Inframundo (su ataque suelta rayos)
    gemelos: ['fuego', 'agua'],          // Lilith y Naamah fusionadas: fuego y hielo
    lilith: ['agua', 'oscuro'],          // magia de hielo
    lucifero: ['oscuro', 'fisico'],      // el rey del Inframundo: gravedad y fuerza bruta
    megicula: ['fantasmal', 'oscuro'],   // magia de maldición
    naamah: ['fuego', 'oscuro'],         // magia de fuego
    zagred: ['psiquico', 'oscuro'],      // magia de palabras: lo que dice se hace realidad
  };

  // ponerlos en cada ficha (personajes y jefes: `tipos`) y en cada técnica (SS.JUTSU[id].tipo, al registrarla
  // js/attacks.js, que lee ATTACK_TIPOS)
  for (const id in SS.CHAR_TIPOS) if (SS.CHARS && SS.CHARS[id]) SS.CHARS[id].tipos = SS.CHAR_TIPOS[id];
  for (const id in SS.BOSS_TIPOS) if (SS.BOSSES && SS.BOSSES[id]) SS.BOSSES[id].tipos = SS.BOSS_TIPOS[id];
  // los tipos de un personaje o de un jefe (lista; vacía si no tiene)
  SS.tiposOf = (o) => (o && o.tipos) || [];

  // ---------- Técnicas de cada personaje (desde el 05-12-2026, a petición del usuario) ----------
  // Un personaje solo usa las técnicas de su tipo (con dos tipos, las de cualquiera de los dos): son las únicas que se le
  // ofrecen al subir de nivel (choices en js/game.js), con las que puede empezar la partida y las que salen en la pestaña
  // Habilidades de su Entrenamiento (js/ui.js). Una técnica sin tipo no la usa nadie; un personaje sin tipos (ninguno
  // ahora), todas.
  // jutsuFitsTipo(ch, j): si el personaje ch (su ficha, SS.CHARS[id]) puede usar la técnica j (id de SS.JUTSU) por su tipo
  SS.jutsuFitsTipo = (ch, j) => {
    const J = SS.JUTSU && SS.JUTSU[j], ts = SS.tiposOf(ch);
    return !!J && (!ts.length || (!!J.tipo && ts.includes(J.tipo)));
  };
  // Desde el 10-12-2026 también las que ha aprendido con un Pergamino de Técnicas (js/data/pergaminos.js): las de su ficha
  // de la cuenta (d.chars[id].tecnicas, SS.learnedOf, que pone js/save.js). Cuentan como una de su tipo en todo: las cartas
  // al subir de nivel, el Movimiento Inicial, el Fūinjutsu y «Habilidades disponibles». La técnica no cambia (su tipo, sus
  // efectividades, sus estadísticas, su diseño y sus niveles son los suyos) y el personaje tampoco (sus tipos y resistencias)
  // jutsuFits(ch, j): si el personaje ch puede usar la técnica j (por su tipo o aprendida)
  const CHAR_ID = new Map(); for (const id in SS.CHARS || {}) CHAR_ID.set(SS.CHARS[id], id);
  SS.charIdOf = (ch) => CHAR_ID.get(ch) || null;
  SS.jutsuLearned = (ch, j) => {
    const id = CHAR_ID.get(ch), l = id && SS.learnedOf ? SS.learnedOf(id) : null;
    return !!(l && l.length && SS.JUTSU && SS.JUTSU[j] && l.includes(j));
  };
  SS.jutsuFits = (ch, j) => SS.jutsuFitsTipo(ch, j) || SS.jutsuLearned(ch, j);
  // charJutsus(id): las que puede usar el personaje id (las de su tipo y las aprendidas) y salen en partida
  // (SS.jutsuReady), en el orden de SS.GENERIC_JUTSU
  SS.charJutsus = (id) => { const ch = SS.CHARS[id]; return (SS.GENERIC_JUTSU || []).filter((j) => SS.jutsuReady(j) && SS.jutsuFits(ch, j)); };
})();
