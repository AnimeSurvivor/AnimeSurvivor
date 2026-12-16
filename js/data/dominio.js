/* Anime Survivor — Pruebas de Dominio (11-12-2026, a petición: «Desafíos exclusivos de ascenso»).
   Cada personaje tiene una prueba propia, inspirada en sus poderes y su forma de luchar en su anime, con tres niveles:
   Dominio I — Despertar, Dominio II — Evolución y Dominio III — Trascendencia. Son obligatorios para ascender de rango
   (Colección → su ficha → Ascender): el I para llegar a Jōnin, el II para ANBU y el III para Kage (Genin y Chūnin no
   piden nada). No se pueden saltar con ShuriKoins, objetos, pergaminos ni nada (Save.rankBlock, js/save.js). Los que ya
   tenían el rango de antes lo conservan.
   El progreso es de cada personaje, para siempre, y se suma partida a partida desde que lo tienes (no hace falta llegar
   al rango para empezar a contar, y no vuelve a 0 al completar un nivel): d.chars[id].dom (ver Save.domApply). Solo
   cuentan sus partidas normales: no el Desafío semanal (el personaje va prestado) ni la partida de prueba del jefe final.
   Lo que se cuenta en la partida está en js/game.js (this.dom, domHit, domLow, domEnd).
   Cada prueba (SS.PRUEBAS[id]): name, txt (el objetivo, con {} donde va la cantidad; uno: el mismo para una sola, si
   puede pedirse una) y k, el tipo de objetivo, con sus filtros:
     kills      enemigos derrotados (los jefes no cuentan aquí)         j: con estas técnicas · t: con ataques de estos tipos
     dmg        daño hecho (el que de verdad quita)                       j · t · jefe: solo a jefes
     crit       golpes críticos                                           t
     jefes      jefes derrotados (los del mapa y los de las grietas)      seg: en menos de tantos segundos cada uno · vida:
                sin bajar de esa fracción de vida en su pelea · t: con el golpe final de esos tipos
     jefesDist  jefes distintos derrotados
     partidas   partidas completadas (llegar al minuto 30)                vida: sin bajar de esa fracción de vida · sinCaer:
                sin llegar nunca a 0 (ni en las grietas ni volviendo con la pasiva) · max: { n, t }: al menos n técnicas
                (de esos tipos) al nivel máximo · solo: con técnicas de esos tipos y ninguna otra
     cura       vida recuperada (regeneración, ramen, curas: solo la que de verdad recupera)
     recibido   daño recibido
     grietas    grietas dimensionales completadas (su jefe derrotado)
     tecnicas   técnicas distintas llevadas al nivel máximo, en una o varias partidas         t
     tiempo     minutos aguantados, entre todas sus partidas
     all        varios objetivos a la vez (parts: una lista de los de arriba; txt con un {} por cada uno)
   Una técnica de la lista siempre es de los tipos del personaje (no hace falta comprar pergaminos). Si en su anime usa
   una que aquí no es de sus tipos (Yuji, el Destello Negro), vale también con los ataques de su tipo; y Sai, sin
   invocaciones de su tipo, con ataques Oscuros, como pedía la lista.
   Las cantidades de cada nivel (SS.DOMINIO.metas) son por tipo de objetivo; las de la lista eran orientativas y se
   subieron con partidas simuladas (en 30 minutos caen unos 8.000 enemigos y se hacen unos 3 millones de daño), para
   que el Dominio I sea más o menos una partida, el II unas tres y el III unas diez, como las partidas completadas.
   Las técnicas que se nombran (j) pesan menos que los tipos o que todo (t o nada), que se llenan mucho antes.
   Lo que cambió de la lista (elección de Claude): Ging, «Completa partidas en 3 escenarios diferentes», no podía ser
   (todas las partidas pasan por los mismos mapas, cada 5 minutos): ahora derrota a jefes distintos (20 en el juego).
   Los nombres de las técnicas, los del juego (Rasengan, no Rasengan de Viento; Puños Relámpago, no Guantes del Dios del
   Trueno…). La ficha (Colección) enseña la prueba con sus tres niveles: colDomHtml en js/ui.js. */
(function () {
  'use strict';
  const SS = window.SS;

  SS.DOMINIO = {
    // los tres niveles: número, nombre, el rango al que deja ascender (SS.RANKS: 3 Jōnin, 4 ANBU, 5 Kage) y su color
    niveles: [
      { n: 'I', name: 'Despertar', rank: 3, color: '#3ecf5a' },
      { n: 'II', name: 'Evolución', rank: 4, color: '#3a8dff' },
      { n: 'III', name: 'Trascendencia', rank: 5, color: '#b35cff' },
    ],
    // lo que pide cada nivel, por tipo de objetivo (ver SS.domMetaKey): las de las técnicas nombradas (…J) y las de
    // tipos o de todo. tiempo, en minutos
    metas: {
      killsJ: [1000, 4000, 15000], kills: [3000, 12000, 40000],
      dmgJ: [300000, 1500000, 5000000], dmg: [1000000, 5000000, 15000000], dmgJefe: [50000, 150000, 500000],
      crit: [2500, 10000, 35000], jefes: [10, 30, 100], jefesDist: [5, 12, 20], partidas: [1, 3, 10],
      cura: [2000, 6000, 20000], recibido: [2000, 6000, 20000], grietas: [3, 12, 40], tecnicas: [3, 6, 9], tiempo: [30, 90, 300],
    },
    // la unidad del contador de cada tipo de objetivo («586 / 750 enemigos»; en la página, en minúsculas)
    unidad: {
      kills: 'Enemigos', dmg: 'de daño', crit: 'Críticos', jefes: 'Jefes', jefesDist: 'jefes distintos', partidas: 'Partidas',
      cura: 'de vida', recibido: 'de daño recibido', grietas: 'Grietas', tecnicas: 'Técnicas', tiempo: 'Minutos',
    },
  };

  SS.PRUEBAS = {
    naruto: { name: 'Nunca me rindo', txt: 'Elimina {} enemigos con Rasengan o Rasen Shuriken.', k: 'kills', j: ['rasengan', 'rasenshuriken'] },
    sasuke: { name: 'Legado del Uchiha', txt: 'Elimina {} enemigos con Chidori o Kirin.', k: 'kills', j: ['chidori', 'kirin'] },
    sakura: { name: 'Fuerza descomunal', txt: 'Inflige {} de daño con Flor de Cerezo.', k: 'dmg', j: ['flordecerezo'] },
    sai: { name: 'Arte viviente', txt: 'Elimina {} enemigos con ataques Oscuros.', k: 'kills', t: ['oscuro'] },
    yamato: { name: 'Bosque protector', txt: 'Elimina {} enemigos con Dragón de Madera o Bosque de Árboles.', k: 'kills', j: ['dragondemadera', 'bosquedearboles'] },
    shikamaru: { name: 'Estratega de las sombras', txt: 'Elimina {} enemigos con Costura de Sombras.', k: 'kills', j: ['costuradesombras'] },
    ino: { name: 'Dominio de la mente', txt: 'Inflige {} de daño Psíquico.', k: 'dmg', t: ['psiquico'] },
    choji: { name: 'Poder de expansión', txt: 'Completa {} partidas con al menos 3 técnicas Normales al nivel máximo.', uno: 'Completa una partida con al menos 3 técnicas Normales al nivel máximo.', k: 'partidas', max: { n: 3, t: ['fisico'] } },
    hinata: { name: 'Puño gentil', txt: 'Realiza {} golpes críticos con ataques Normales.', k: 'crit', t: ['fisico'] },
    kiba: { name: 'Instinto salvaje', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    shino: { name: 'Colonia imparable', txt: 'Elimina {} enemigos con Enjambre de Insectos.', k: 'kills', j: ['enjambredeinsectos'] },
    jiraiya: { name: 'Entrenamiento del sabio', txt: 'Completa {} partidas con al menos 3 técnicas de Fuego al nivel máximo.', uno: 'Completa una partida con al menos 3 técnicas de Fuego al nivel máximo.', k: 'partidas', max: { n: 3, t: ['fuego'] } },
    tsunade: { name: 'Resistencia legendaria', txt: 'Recupera {} de vida.', k: 'cura' },
    orochimaru: { name: 'Búsqueda de la inmortalidad', txt: 'Completa {} partidas sin caer ni una vez.', uno: 'Completa una partida sin caer ni una vez.', k: 'partidas', sinCaer: true },
    minato: { name: 'Relámpago amarillo', txt: 'Derrota a {} jefes en menos de 30 segundos cada uno.', k: 'jefes', seg: 30 },
    hashirama: { name: 'Dios de los shinobi', txt: 'Inflige {} de daño Natural.', k: 'dmg', t: ['natural'] },
    hiruzen: { name: 'El profesor', txt: 'Lleva {} técnicas de Fuego o de Tierra distintas al nivel máximo.', k: 'tecnicas', t: ['fuego', 'tierra'] },
    itachi: { name: 'Maestro del genjutsu', txt: 'Elimina {} enemigos con Tsukuyomi.', k: 'kills', j: ['tsukuyomi'] },
    pain: { name: 'Dolor absoluto', txt: 'Inflige {} de daño con ataques Oscuros o Psíquicos.', k: 'dmg', t: ['oscuro', 'psiquico'] },
    madara: { name: 'Poder abrumador', txt: 'Derrota a {} jefes.', k: 'jefes' },
    luffy: { name: 'Camino del Rey Pirata', txt: 'Elimina {} enemigos con Gomu Gomu no Gatling.', k: 'kills', j: ['gomugomunogatling'] },
    zoro: { name: 'El mejor espadachín', txt: 'Inflige {} de daño con Pound Ho o Tatsumaki.', k: 'dmg', j: ['poundho', 'tatsumaki'] },
    sanji: { name: 'Pierna negra', txt: 'Elimina {} enemigos con Diable Jambe.', k: 'kills', j: ['diablejambe'] },
    nami: { name: 'Señora de las tormentas', txt: 'Inflige {} de daño Eléctrico.', k: 'dmg', t: ['electrico'] },
    usopp: { name: 'Valiente guerrero del mar', txt: 'Elimina {} enemigos con Pop Green.', k: 'kills', j: ['popgreen'] },
    brook: { name: 'Melodía del inframundo', txt: 'Elimina {} enemigos con Soul Parade.', k: 'kills', j: ['soulparade'] },
    jimbei: { name: 'Maestro del océano', txt: 'Inflige {} de daño con Karate Gyojin.', k: 'dmg', j: ['karategyojin'] },
    roger: { name: 'Voluntad del rey', txt: 'Completa {} partidas.', uno: 'Completa una partida.', k: 'partidas' },
    franky: { name: '¡SUPER!', txt: 'Elimina {} enemigos con ataques de Luz.', k: 'kills', t: ['luz'] },
    shanks: { name: 'Presencia imperial', txt: 'Derrota a {} jefes sin bajar del 50 % de vida durante el combate.', k: 'jefes', vida: 0.5 },
    buggy: { name: 'Suerte del payaso', txt: 'Realiza {} golpes críticos.', k: 'crit' },
    katakuri: { name: 'Visión del futuro', txt: 'Completa {} partidas sin bajar del 50 % de vida.', uno: 'Completa una partida sin bajar del 50 % de vida.', k: 'partidas', vida: 0.5 },
    crocodile: { name: 'Rey del desierto', txt: 'Elimina {} enemigos con Desert Spada o Sables.', k: 'kills', j: ['desertspada', 'sables'] },
    mihawk: { name: 'Filo supremo', txt: 'Realiza {} golpes críticos con ataques de Viento.', k: 'crit', t: ['viento'] },
    hancock: { name: 'Belleza irresistible', txt: 'Elimina {} enemigos con Mero Mero Mellow.', k: 'kills', j: ['meromeromellow'] },
    sabo: { name: 'Llamas de la revolución', txt: 'Elimina {} enemigos con Hiken.', k: 'kills', j: ['hiken'] },
    kid: { name: 'Atracción destructiva', txt: 'Inflige {} de daño con ataques Eléctricos o de Tierra.', k: 'dmg', t: ['electrico', 'tierra'] },
    law: { name: 'Cirujano de la muerte', txt: 'Elimina {} enemigos con Room.', k: 'kills', j: ['room'] },
    chopper: { name: 'Médico de los mares', txt: 'Recupera {} de vida.', k: 'cura' },
    robin: { name: 'Mil manos', txt: 'Elimina {} enemigos con Mil Fleur.', k: 'kills', j: ['milfleur'] },
    goku: { name: 'Supera tus límites', txt: 'Elimina {} enemigos con Kamehameha.', k: 'kills', j: ['kamehameha'] },
    vegeta: { name: 'Orgullo saiyajin', txt: 'Inflige {} de daño a jefes.', k: 'dmg', jefe: true },
    gohan: { name: 'Potencial oculto', txt: 'Completa {} partidas con al menos 4 técnicas al nivel máximo.', uno: 'Completa una partida con al menos 4 técnicas al nivel máximo.', k: 'partidas', max: { n: 4 } },
    piccolo: { name: 'Cañón demoníaco', txt: 'Elimina {} enemigos con Makankōsappō.', k: 'kills', j: ['makankosappo'] },
    trunks: { name: 'Esperanza del mañana', txt: 'Completa {} grietas dimensionales.', k: 'grietas' },
    krillin: { name: 'El humano más fuerte', txt: 'Completa {} partidas sin bajar del 25 % de vida.', uno: 'Completa una partida sin bajar del 25 % de vida.', k: 'partidas', vida: 0.25 },
    tenshinhan: { name: 'Disciplina absoluta', txt: 'Lleva {} técnicas de Luz distintas al nivel máximo.', k: 'tecnicas', t: ['luz'] },
    yamcha: { name: 'Colmillo del lobo', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    chaoz: { name: 'Poder mental', txt: 'Elimina {} enemigos con Telequinesis o Atadura Psíquica.', k: 'kills', j: ['telequinesis', 'atadurapsiquica'] },
    roshi: { name: 'Escuela de la tortuga', txt: 'Elimina {} enemigos con Kamehameha.', k: 'kills', j: ['kamehameha'] },
    gotenks: { name: 'Caos de la fusión', txt: 'Elimina {} enemigos con Fantasmas Kamikaze.', k: 'kills', j: ['fantasmaskamikaze'] },
    vegetto: { name: 'Guerrero perfecto', txt: 'Completa {} partidas con al menos 4 técnicas al nivel máximo.', uno: 'Completa una partida con al menos 4 técnicas al nivel máximo.', k: 'partidas', max: { n: 4 } },
    satan: { name: 'Campeón mundial', txt: 'Completa {} partidas sin bajar del 50 % de vida.', uno: 'Completa una partida sin bajar del 50 % de vida.', k: 'partidas', vida: 0.5 },
    videl: { name: 'Espíritu de lucha', txt: 'Derrota a {} jefes dándoles el golpe final con ataques Normales.', k: 'jefes', t: ['fisico'] },
    raditz: { name: 'Invasor saiyajin', txt: 'Inflige {} de daño Oscuro.', k: 'dmg', t: ['oscuro'] },
    nappa: { name: 'Fuerza devastadora', txt: 'Elimina {} enemigos con Onda Explosiva.', k: 'kills', j: ['ondaexplosiva'] },
    zarbon: { name: 'Poder bajo la belleza', txt: 'Completa {} partidas con al menos 3 técnicas Normales al nivel máximo.', uno: 'Completa una partida con al menos 3 técnicas Normales al nivel máximo.', k: 'partidas', max: { n: 3, t: ['fisico'] } },
    dodoria: { name: 'Brutalidad absoluta', txt: 'Inflige {} de daño Normal.', k: 'dmg', t: ['fisico'] },
    ginyu: { name: 'Comandante de élite', txt: 'Lleva {} técnicas Psíquicas distintas al nivel máximo.', k: 'tecnicas', t: ['psiquico'] },
    recoome: { name: 'Espectáculo destructivo', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    yuji: { name: 'Destello del alma', txt: 'Elimina {} enemigos con Destello Negro o ataques Normales.', k: 'kills', j: ['destellonegro'], t: ['fisico'] },
    megumi: { name: 'Dominio de las sombras', txt: 'Elimina {} enemigos con Jardín de Sombras.', k: 'kills', j: ['jardindesombras'] },
    nobara: { name: 'Resonancia mortal', txt: 'Elimina {} enemigos con Resonancia.', k: 'kills', j: ['resonancia'] },
    gojo: { name: 'El más fuerte', txt: 'Derrota a {} jefes sin bajar del 75 % de vida durante el combate.', k: 'jefes', vida: 0.75 },
    sukuna: { name: 'Rey de las maldiciones', txt: 'Inflige {} de daño con Desmantelar o Flecha de Fuego.', k: 'dmg', j: ['desmantelar', 'flechadefuego'] },
    yuta: { name: 'Vínculo eterno', txt: 'Elimina {} enemigos con Invocación de Rika.', k: 'kills', j: ['invocacionderika'] },
    geto: { name: 'Ejército maldito', txt: 'Elimina {} enemigos con Manipulación de Espíritus Malditos o Máximo Uzumaki.', k: 'kills', j: ['criaturasdesombra', 'maximouzumaki'] },
    toji: { name: 'Restricción celestial', txt: 'Completa {} partidas usando solo técnicas Normales.', uno: 'Completa una partida usando solo técnicas Normales.', k: 'partidas', solo: ['fisico'] },
    panda: { name: 'Núcleo indestructible', txt: 'Recibe {} de daño.', k: 'recibido' },
    nanami: { name: 'Proporción perfecta', txt: 'Elimina {} enemigos con Proporción.', k: 'kills', j: ['proporcion'] },
    todo: { name: 'Espíritu inquebrantable', txt: 'Realiza {} golpes críticos con ataques Normales.', k: 'crit', t: ['fisico'] },
    maki: { name: 'Romper las cadenas', txt: 'Derrota a {} jefes dándoles el golpe final con ataques Normales.', k: 'jefes', t: ['fisico'] },
    mahito: { name: 'Forma perfecta', txt: 'Elimina {} enemigos con Multiplicidad de Almas.', k: 'kills', j: ['multiplicidaddealmas'] },
    jogo: { name: 'Ira volcánica', txt: 'Inflige {} de daño con ataques de Fuego o de Tierra.', k: 'dmg', t: ['fuego', 'tierra'] },
    hanami: { name: 'Venganza de la naturaleza', txt: 'Elimina {} enemigos con Brotes Malditos o Raíces Malditas.', k: 'kills', j: ['brotesmalditos', 'raicesmalditas'] },
    dagon: { name: 'Océano de muerte', txt: 'Elimina {} enemigos con Death Swarm.', k: 'kills', j: ['bancodeagua'] },
    choso: { name: 'Vínculo de sangre', txt: 'Inflige {} de daño Natural.', k: 'dmg', t: ['natural'] },
    toge: { name: 'Palabras de destrucción', txt: 'Elimina {} enemigos con Discurso Maldito.', k: 'kills', j: ['discursomaldito'] },
    hakari: { name: 'Premio mayor', txt: 'Realiza {} golpes críticos.', k: 'crit' },
    yuki: { name: 'Masa infinita', txt: 'Inflige {} de daño con ataques Normales u Oscuros.', k: 'dmg', t: ['fisico', 'oscuro'] },
    gon: { name: 'Determinación infinita', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    killua: { name: 'Velocidad divina', txt: 'Elimina {} enemigos con Kanmuru o Thunderbolt.', k: 'kills', j: ['kanmuru', 'thunderbolt'] },
    kurapika: { name: 'Juramento escarlata', txt: 'Elimina {} enemigos con Cadena de Juicio.', k: 'kills', j: ['cadenadejuicio'] },
    leorio: { name: 'Vocación médica', txt: 'Recupera {} de vida.', k: 'cura' },
    hisoka: { name: 'El placer del combate', txt: 'Elimina {} enemigos con Bungee Gum o Cartas de Póker.', k: 'kills', j: ['bungeegum', 'cartasdepoker'] },
    chrollo: { name: 'Ladrón de habilidades', txt: 'Lleva {} técnicas Oscuras distintas al nivel máximo.', k: 'tecnicas', t: ['oscuro'] },
    netero: { name: 'Las cien manos', txt: 'Elimina {} enemigos con Palma Radial.', k: 'kills', j: ['palmaradial'] },
    meruem: { name: 'Rey de la evolución', txt: 'Completa {} partidas.', uno: 'Completa una partida.', k: 'partidas' },
    pitou: { name: 'Instinto de la guardia real', txt: 'Elimina {} enemigos con ataques Fantasmales.', k: 'kills', t: ['fantasmal'] },
    pouf: { name: 'Mensaje espiritual', txt: 'Elimina {} enemigos con Spiritual Message.', k: 'kills', j: ['spiritualmessage'] },
    youpi: { name: 'Ira descontrolada', txt: 'Inflige {} de daño con ataques Oscuros o Naturales.', k: 'dmg', t: ['oscuro', 'natural'] },
    illumi: { name: 'Marionetista perfecto', txt: 'Elimina {} enemigos con Agujas de Manipulación.', k: 'kills', j: ['agujasdemanipulacion'] },
    silva: { name: 'Asesino de élite', txt: 'Derrota a {} jefes en menos de 45 segundos cada uno.', k: 'jefes', seg: 45 },
    zeno: { name: 'Dragón ancestral', txt: 'Inflige {} de daño de Luz.', k: 'dmg', t: ['luz'] },
    alluka: { name: 'Poder de los deseos', txt: 'Completa {} grietas dimensionales.', k: 'grietas' },
    biscuit: { name: 'Fuerza oculta', txt: 'Inflige {} de daño Normal.', k: 'dmg', t: ['fisico'] },
    kite: { name: 'Ruleta del destino', txt: 'Lleva {} técnicas Normales distintas al nivel máximo.', k: 'tecnicas', t: ['fisico'] },
    ging: { name: 'Cazador legendario', txt: 'Derrota a {} jefes distintos.', k: 'jefesDist' },
    feitan: { name: 'Dolor convertido en poder', txt: 'Recibe {} de daño e inflige {} de daño de Fuego.', k: 'all', parts: [{ k: 'recibido' }, { k: 'dmg', t: ['fuego'] }] },
    phinks: { name: 'Fuerza acumulada', txt: 'Inflige {} de daño Normal a jefes.', k: 'dmg', t: ['fisico'], jefe: true },
    nacht: { name: 'Pacto demoníaco', txt: 'Elimina {} enemigos con ataques Oscuros o Fantasmales.', k: 'kills', t: ['oscuro', 'fantasmal'] },
    gordon: { name: 'Maldición heredada', txt: 'Inflige {} de daño Fantasmal.', k: 'dmg', t: ['fantasmal'] },
    charmy: { name: 'Hambre insaciable', txt: 'Recupera {} de vida.', k: 'cura' },
    gauche: { name: 'Reflejo infinito', txt: 'Elimina {} enemigos con Refracción de Espejos.', k: 'kills', j: ['refracciondeespejos'] },
    grey: { name: 'Transformación perfecta', txt: 'Lleva {} técnicas Fantasmales distintas al nivel máximo.', k: 'tecnicas', t: ['fantasmal'] },
    zora: { name: 'Estrategia rebelde', txt: 'Realiza {} golpes críticos con ataques Fantasmales.', k: 'crit', t: ['fantasmal'] },
    henry: { name: 'Fortaleza viviente', txt: 'Recibe {} de daño.', k: 'recibido' },
    nero: { name: 'Sello eterno', txt: 'Elimina {} enemigos con ataques Fantasmales.', k: 'kills', t: ['fantasmal'] },
    fuegoleon: { name: 'Espíritu de Salamander', txt: 'Elimina {} enemigos con Aliento de Salamander.', k: 'kills', j: ['alientodesalamander'] },
    mereoleona: { name: 'Leona invencible', txt: 'Elimina {} enemigos con Calidus Brachium.', k: 'kills', j: ['calidusbrachium'] },
    asta: { name: 'Superar los límites', txt: 'Elimina {} enemigos con Tajo Antimagia o Black Hurricane.', k: 'kills', j: ['tajoantimagia', 'blackhurricane'] },
    yuno: { name: 'Elegido del viento', txt: 'Elimina {} enemigos con Spirit Storm o Spirit of Zephyr.', k: 'kills', j: ['spiritstorm', 'spiritofzephyr'] },
    luck: { name: 'Maníaco del combate', txt: 'Elimina {} enemigos con Puños Relámpago o Botas de Rayo.', k: 'kills', j: ['punosrelampago', 'botasderayo'] },
    noelle: { name: 'Dragón de la realeza', txt: 'Elimina {} enemigos con Dragón del Mar.', k: 'kills', j: ['dragondelmar'] },
    finral: { name: 'Maestro del espacio', txt: 'Completa {} grietas dimensionales.', k: 'grietas' },
    vanessa: { name: 'Desafiar al destino', txt: 'Completa {} partidas sin bajar del 25 % de vida.', uno: 'Completa una partida sin bajar del 25 % de vida.', k: 'partidas', vida: 0.25 },
    yami: { name: 'Más allá de tus límites', txt: 'Inflige {} de daño con Corte Dimensional.', k: 'dmg', j: ['cortedimensional'] },
    magna: { name: 'Espíritu del rebelde', txt: 'Elimina {} enemigos con ataques de Fuego.', k: 'kills', t: ['fuego'] },
    julius: { name: 'Señor del tiempo', txt: 'Sobrevive {} minutos en total.', k: 'tiempo' },
    william: { name: 'Árbol del mundo', txt: 'Inflige {} de daño Natural.', k: 'dmg', t: ['natural'] },
    // ---------- Los 60 nuevos (14-12-2026): los desafíos de la tabla del usuario (las cantidades, las de los tres niveles de SS.DOMINIO.metas) ----------
    // Naruto
    guy: { name: 'Octava puerta', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    hagoromo: { name: 'Sabio de los seis caminos', txt: 'Inflige {} de daño con ataques de Luz o Psíquicos.', k: 'dmg', t: ['luz', 'psiquico'] },
    kaguya: { name: 'Diosa del chakra', txt: 'Completa {} grietas dimensionales y derrota a {} jefes.', k: 'all', parts: [{ k: 'grietas' }, { k: 'jefes' }] },
    kakashi: { name: 'Ninja copiador', txt: 'Lleva {} técnicas distintas al nivel máximo.', k: 'tecnicas' },
    konan: { name: 'Danza de los seiscientos mil millones', txt: 'Elimina {} enemigos con ataques de Viento o Naturales.', k: 'kills', t: ['viento', 'natural'] },
    neji: { name: 'Ocho trigramas', txt: 'Realiza {} golpes críticos con ataques Normales o Psíquicos.', k: 'crit', t: ['fisico', 'psiquico'] },
    obito: { name: 'Máscara de la destrucción', txt: 'Elimina {} enemigos con ataques Oscuros o Fantasmales.', k: 'kills', t: ['oscuro', 'fantasmal'] },
    rin: { name: 'Corazón de la hoja', txt: 'Recupera {} de vida.', k: 'cura' },
    rocklee: { name: 'Juventud ardiente', txt: 'Completa {} partidas con al menos 3 técnicas Normales al nivel máximo.', uno: 'Completa una partida con al menos 3 técnicas Normales al nivel máximo.', k: 'partidas', max: { n: 3, t: ['fisico'] } },
    tenten: { name: 'Arsenal de las mil armas', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    // One Piece
    kizaru: { name: 'Velocidad de la luz', txt: 'Elimina {} enemigos con ataques de Luz o Eléctricos.', k: 'kills', t: ['luz', 'electrico'] },
    diamante: { name: 'Acero indestructible', txt: 'Recibe {} de daño.', k: 'recibido' },
    doflamingo: { name: 'Hilos del destino', txt: 'Elimina {} enemigos con ataques Oscuros o Psíquicos.', k: 'kills', t: ['oscuro', 'psiquico'] },
    rosinante: { name: 'Silencio absoluto', txt: 'Completa {} partidas sin bajar del 25 % de vida.', uno: 'Completa una partida sin bajar del 25 % de vida.', k: 'partidas', vida: 0.25 },
    kuma: { name: 'El poder del rechazo', txt: 'Elimina {} enemigos con ataques de Viento o Psíquicos.', k: 'kills', t: ['viento', 'psiquico'] },
    aokiji: { name: 'Era glacial', txt: 'Elimina {} enemigos con ataques de Agua.', k: 'kills', t: ['agua'] },
    perona: { name: 'Reino de los negativos', txt: 'Elimina {} enemigos con ataques Fantasmales u Oscuros.', k: 'kills', t: ['fantasmal', 'oscuro'] },
    pica: { name: 'Coloso de piedra', txt: 'Inflige {} de daño con ataques de Tierra o Normales.', k: 'dmg', t: ['tierra', 'fisico'] },
    akainu: { name: 'Justicia absoluta', txt: 'Inflige {} de daño con ataques de Fuego.', k: 'dmg', t: ['fuego'] },
    trebol: { name: 'Pegamento de la destrucción', txt: 'Elimina {} enemigos con ataques Naturales u Oscuros.', k: 'kills', t: ['natural', 'oscuro'] },
    // Dragon Ball
    androide16: { name: 'Poder de la justicia', txt: 'Inflige {} de daño con ataques Normales.', k: 'dmg', t: ['fisico'] },
    androide17: { name: 'Energía infinita', txt: 'Inflige {} de daño Eléctrico.', k: 'dmg', t: ['electrico'] },
    androide18: { name: 'Belleza explosiva', txt: 'Elimina {} enemigos con ataques Eléctricos o Normales.', k: 'kills', t: ['electrico', 'fisico'] },
    bardock: { name: 'Orgullo del guerrero', txt: 'Derrota a {} jefes dándoles el golpe final con ataques Normales.', k: 'jefes', t: ['fisico'] },
    cell: { name: 'Perfección absoluta', txt: 'Completa {} partidas con al menos 4 técnicas al nivel máximo.', uno: 'Completa una partida con al menos 4 técnicas al nivel máximo.', k: 'partidas', max: { n: 4 } },
    dabura: { name: 'Rey del inframundo', txt: 'Elimina {} enemigos con ataques Oscuros o de Fuego.', k: 'kills', t: ['oscuro', 'fuego'] },
    freezer: { name: 'Emperador del universo', txt: 'Inflige {} de daño con ataques Oscuros.', k: 'dmg', t: ['oscuro'] },
    majinbuu: { name: 'Hambre insaciable', txt: 'Recupera {} de vida y elimina {} enemigos con ataques Fantasmales.', k: 'all', parts: [{ k: 'cura' }, { k: 'kills', t: ['fantasmal'] }] },
    superbuu: { name: 'Maldad imparable', txt: 'Elimina {} enemigos con ataques Oscuros o Fantasmales.', k: 'kills', t: ['oscuro', 'fantasmal'] },
    shin: { name: 'Poder del Kaiōshin', txt: 'Completa {} partidas sin bajar del 50 % de vida.', uno: 'Completa una partida sin bajar del 50 % de vida.', k: 'partidas', vida: 0.5 },
    // Jujutsu Kaisen
    kashimo: { name: 'Dios del rayo', txt: 'Elimina {} enemigos con ataques Eléctricos.', k: 'kills', t: ['electrico'] },
    higuruma: { name: 'Sentencia definitiva', txt: 'Derrota a {} jefes sin bajar del 50 % de vida durante el combate.', k: 'jefes', vida: 0.5 },
    miwa: { name: 'Espada de la determinación', txt: 'Realiza {} golpes críticos con ataques Normales.', k: 'crit', t: ['fisico'] },
    mechamaru: { name: 'Ejército mecánico', txt: 'Elimina {} enemigos con ataques Eléctricos o Psíquicos.', k: 'kills', t: ['electrico', 'psiquico'] },
    mai: { name: 'Bala certera', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    meimei: { name: 'Cuervo depredador', txt: 'Elimina {} enemigos con ataques Normales o Naturales.', k: 'kills', t: ['fisico', 'natural'] },
    naobito: { name: 'Velocidad extrema', txt: 'Derrota a {} jefes en menos de 45 segundos cada uno.', k: 'jefes', seg: 45 },
    kamo: { name: 'Sangre maldita', txt: 'Inflige {} de daño con ataques Naturales o de Agua.', k: 'dmg', t: ['natural', 'agua'] },
    uraume: { name: 'Congelación absoluta', txt: 'Elimina {} enemigos con ataques de Agua u Oscuros.', k: 'kills', t: ['agua', 'oscuro'] },
    gakuganji: { name: 'Melodía destructiva', txt: 'Inflige {} de daño Eléctrico.', k: 'dmg', t: ['electrico'] },
    // Black Clover
    charlotte: { name: 'Reina de las espinas', txt: 'Elimina {} enemigos con ataques Naturales.', k: 'kills', t: ['natural'] },
    dorothy: { name: 'Mundo de los sueños', txt: 'Elimina {} enemigos con ataques Psíquicos o Fantasmales.', k: 'kills', t: ['psiquico', 'fantasmal'] },
    jack: { name: 'Cortar hasta el infinito', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    langris: { name: 'Destrucción espacial', txt: 'Inflige {} de daño con ataques Psíquicos.', k: 'dmg', t: ['psiquico'] },
    leopold: { name: 'Llama del león', txt: 'Elimina {} enemigos con ataques de Fuego.', k: 'kills', t: ['fuego'] },
    licht: { name: 'Espada de la luz', txt: 'Inflige {} de daño con ataques de Luz.', k: 'dmg', t: ['luz'] },
    mimosa: { name: 'Bendición del trébol', txt: 'Recupera {} de vida.', k: 'cura' },
    nozel: { name: 'Plata imparable', txt: 'Elimina {} enemigos con ataques de Agua.', k: 'kills', t: ['agua'] }, // de Agua desde el 16-12-2026 (antes, Tierra)
    rill: { name: 'Arte de la creación', txt: 'Lleva {} técnicas distintas al nivel máximo.', k: 'tecnicas' },
    vetto: { name: 'Bestia de la desesperación', txt: 'Derrota a {} jefes dándoles el golpe final con ataques Normales u Oscuros.', k: 'jefes', t: ['fisico', 'oscuro'] },
    // Hunter x Hunter
    knov: { name: 'Laberinto dimensional', txt: 'Completa {} grietas dimensionales.', k: 'grietas' },
    knuckle: { name: 'Deuda de energía', txt: 'Inflige {} de daño con ataques Normales o Psíquicos.', k: 'dmg', t: ['fisico', 'psiquico'] },
    machi: { name: 'Hilos invisibles', txt: 'Elimina {} enemigos con ataques Naturales o Psíquicos.', k: 'kills', t: ['natural', 'psiquico'] },
    morel: { name: 'Maestro del humo', txt: 'Inflige {} de daño con ataques de Viento.', k: 'dmg', t: ['viento'] },
    nobunaga: { name: 'Espadachín de la compañía', txt: 'Realiza {} golpes críticos con ataques Normales.', k: 'crit', t: ['fisico'] },
    razor: { name: 'Fuerza de la emisión', txt: 'Elimina {} enemigos con ataques Normales.', k: 'kills', t: ['fisico'] },
    shalnark: { name: 'Control absoluto', txt: 'Elimina {} enemigos con ataques Psíquicos o Eléctricos.', k: 'kills', t: ['psiquico', 'electrico'] },
    shizuku: { name: 'Aspiradora mortal', txt: 'Elimina {} enemigos con ataques Fantasmales.', k: 'kills', t: ['fantasmal'] },
    shoot: { name: 'Jaula de las manos', txt: 'Derrota a {} jefes dándoles el golpe final con ataques Psíquicos.', k: 'jefes', t: ['psiquico'] },
    uvogin: { name: 'Fuerza de destrucción', txt: 'Inflige {} de daño Normal a jefes.', k: 'dmg', t: ['fisico'], jefe: true },
  };

  // ---------- Cuentas ----------
  // la clave de SS.DOMINIO.metas de un objetivo P
  SS.domMetaKey = (P) => P.k === 'kills' || P.k === 'dmg' ? (P.k === 'dmg' && P.jefe ? 'dmgJefe' : P.j && !P.t ? P.k + 'J' : P.k) : P.k;
  // lo que pide el nivel i (0, 1, 2) de la prueba P: un número (all: una lista, uno por parte)
  SS.domMeta = (P, i) => (P.k === 'all' ? P.parts.map((Q) => SS.DOMINIO.metas[SS.domMetaKey(Q)][i]) : SS.DOMINIO.metas[SS.domMetaKey(P)][i]);
  // su firma: si la prueba de un personaje cambia, su progreso guardado deja de valer (empieza de nuevo)
  SS.domSig = (P) => JSON.stringify(P, (k, v) => (k === 'name' || k === 'txt' || k === 'uno' ? undefined : v));
  // el texto del objetivo con la cantidad n (o las de una lista, en all), como se lee en la ficha (f: cómo se escriben
  // los números)
  SS.domTxt = (P, n, f = String) => {
    const l = Array.isArray(n) ? n : [n];
    if (P.uno && l[0] === 1) return P.uno;
    let i = 0; return P.txt.replace(/\{\}/g, () => f(l[i++] || 0));
  };
  // ¿el golpe de la técnica src y el tipo tp cuenta para P? (sin filtros, todo)
  const fits = (P, src, tp) => (!P.j && !P.t) || (!!P.j && P.j.includes(src)) || (!!P.t && P.t.includes(tp));
  const sum = (o, P) => { let s = 0; for (const key in o || {}) { const i = key.indexOf('|'); if (fits(P, key.slice(0, i), key.slice(i + 1))) s += o[key]; } return s; };
  const tipoOf = (j) => (SS.JUTSU && SS.JUTSU[j] ? SS.JUTSU[j].tipo : null);
  // Lo que suma una partida r (el resultado de domEnd, js/game.js) a la prueba P: { n } (lo que se suma) o, en las de
  // listas (técnicas y jefes distintos), { set } (los que ha conseguido en ella)
  SS.domRun = (P, r) => {
    switch (P.k) {
      case 'kills': return { n: sum(r.k, P) };
      case 'dmg': return { n: Math.round(sum(P.jefe ? r.b : r.d, P)) };
      case 'crit': return { n: sum(r.c, P) };
      case 'jefes': return { n: (r.jefes || []).filter((b) => (!P.seg || b.s < P.seg) && (!P.vida || b.low >= P.vida) && (!P.t || P.t.includes(b.tp))).length };
      case 'jefesDist': return { set: (r.jefes || []).map((b) => b.id) };
      case 'partidas': {
        let ok = !!r.win;
        if (P.vida && !(r.low >= P.vida)) ok = false;
        if (P.sinCaer && r.caido) ok = false;
        if (P.max && (r.max || []).filter((j) => !P.max.t || P.max.t.includes(tipoOf(j))).length < P.max.n) ok = false;
        if (P.solo && !(r.tec || []).every((j) => P.solo.includes(tipoOf(j)))) ok = false;
        return { n: ok ? 1 : 0 };
      }
      case 'cura': return { n: Math.round(r.cura || 0) };
      case 'recibido': return { n: Math.round(r.rec || 0) };
      case 'grietas': return { n: r.grietas || 0 };
      case 'tecnicas': return { set: (r.max || []).filter((j) => !P.t || P.t.includes(tipoOf(j))) };
      case 'tiempo': return { n: r.s || 0 }; // (en segundos; la meta, en minutos)
      case 'all': return { parts: P.parts.map((Q) => SS.domRun(Q, r)) };
    }
    return { n: 0 };
  };
  // Su progreso guardado g (d.chars[id].dom: { s (la firma), n, set, p }) en la prueba P → lo que lleva para cada parte
  // (una lista: una sola, salvo en all), comparable con SS.domMeta
  SS.domHave = (P, g) => {
    const one = (Q, x) => (Q.k === 'tecnicas' || Q.k === 'jefesDist' ? ((x && x.set) || []).length : Q.k === 'tiempo' ? Math.floor(((x && x.n) || 0) / 60) : (x && x.n) || 0);
    const ok = g && g.s === SS.domSig(P);
    return P.k === 'all' ? P.parts.map((Q, i) => one(Q, ok && g.p ? g.p[i] : null)) : [one(P, ok ? g : null)];
  };
  // suma la partida r al progreso g (lo crea o lo rehace si la prueba cambió). Devuelve el progreso
  SS.domAdd = (P, g, r) => {
    const sig = SS.domSig(P);
    if (!g || g.s !== sig) g = { s: sig };
    const add = (Q, x, R) => {
      if (R.set) { const s = new Set(x.set || []); for (const v of R.set) s.add(v); x.set = Array.from(s); } else x.n = (x.n || 0) + (R.n || 0);
      return x;
    };
    if (P.k === 'all') { const R = SS.domRun(P, r); g.p = P.parts.map((Q, i) => add(Q, (g.p && g.p[i]) || {}, R.parts[i])); } else add(P, g, SS.domRun(P, r));
    return g;
  };
})();
