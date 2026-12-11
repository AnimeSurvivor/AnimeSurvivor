/* Anime Survivor — habilidad pasiva única de cada personaje (09-12-2026, a petición: la lista del usuario, con sus
   nombres, descripciones y números tal cual).
   Cada personaje tiene una, que funciona sola desde el principio de la partida: sin botón, sin efectos visuales, sin
   niveles y sin ocupar sitio entre las técnicas ni entre las pasivas de subir de nivel. Se ve en su ficha de la
   Colección (js/ui.js → colPasivaHtml) y en la pausa.
   (Esa misma noche, a petición, cambiaron cinco que no hacían nada en el juego: Zora, Nobara, Pain, Hisoka y Yuki. Las
   de antes: Maestro de Trampas, +25 % de daño de trampas y entidades estáticas, que Zora, Fantasmal, no tiene; Nobara,
   +25 % contra enemigos con daño continuo, que ninguna técnica Fantasmal hace; y el retroceso de Pain, Hisoka y Yuki,
   que ningún ataque tiene desde el 02-12-2026.)
   Formato: SS.PASIVAS[id del personaje] = { name, desc (corta, para la ficha), fx: [efectos] }. Cada efecto es
   { k: qué mejora, v: cuánto (0,25 = 25 %; en crit y dodge, puntos: 0,15 = +15 puntos), y filtros opcionales }.
   Los aplica js/game.js (pasInit, recalc, pasDmg, pasCast, hurtPlayer, heal…). Todos los % multiplican (+25 % de
   daño = ×1,25 sobre lo que haría sin ella); los de varias pasivas no se juntan nunca (una por personaje).
     k (qué):
       dmg: daño de sus golpes · critDmg: daño de los críticos (se suma al ×1,5, como el Destello Negro) ·
       crit: probabilidad de crítico (puntos) · cast: velocidad de lanzamiento (recarga ÷ (1 + v)) ·
       area: área (radios y anchuras) · range: alcance (ver RANGE en js/game.js: la distancia de cada tipo de ataque) ·
       dur: duración (la de los ataques que duran: Invocaciones, Trampas, Orbitales, Torretas / Minas, Círculo a
         distancia y las quemaduras) · pull: fuerza de atracción (Ataque en círculo a distancia) ·
       spd: velocidad de movimiento · hp: vida máxima · xp: experiencia · magnet: radio de recogida ·
       heal: curación recibida (todo: regeneración, ramen, baldosas) · healItem: curación de los consumibles (ramen) ·
       regen: regenera v × vida máxima por segundo · dodge: probabilidad de esquivar (puntos) ·
       dmgIn: menos daño recibido · kbIn: menos retroceso recibido (la onda de los jefes) · debuffIn: menos duración
       de lo malo que te pasa (las quemaduras de la lava) · revive: al recibir daño letal, vuelve con v × su vida, una
       vez por partida (no ante el mordisco o el contacto del jefe final, que matan siempre) · gold: más ShuriKoins de
       la partida (aparte en el resumen) · luck: suerte (más objetos y llaves de los enemigos, cofres y jefes)
     filtros (todos los que lleve se tienen que cumplir):
       tipo: [tipos del ataque] · prof: [tipos de ataque, perfiles de js/attacks.js] · dot: solo el daño continuo
         (Trampas, Círculo a distancia y quemaduras; en dur, solo esos ataques) · ctl: solo los ataques que inmovilizan
         (en dur: las Trampas que atrapan y el Círculo a distancia)
       hp (su vida): 'low' menos de 1/3 · 'half' menos del 50 % · 'over50' más del 50 % · 'over80' más del 80 %
       calm: s seguidos sin recibir daño · hurt: s desde el último daño recibido (hasta entonces)
       vs (el enemigo golpeado): 'big' élite o jefe · 'boss' jefe · 'normal' ni élite ni jefe · 'near' / 'far' cerca o
         lejos (PAS_NEAR / PAS_FAR px) · 'over75' más del 75 % de vida · 'full' vida completa · 'under50' / 'under30' /
         'under25' menos del 50 / 30 / 25 % · 'held' inmovilizado · 'slowed' ralentizado (el agua) o inmovilizado · 'dot' con daño
         continuo encima
       vsTipo: [tipos del enemigo] · weak: solo los golpes poco eficaces (tabla de tipos)
       (dmgIn y dodge) from: [tipos del golpe recibido] · near: de enemigos cercanos · eff: de golpes eficaces contra él
       per: 'prof' (por cada tipo de ataque distinto que lleve) o 'wave' (por cada escalón de dificultad superado,
         uno cada 2 min), hasta max */
(function () {
  'use strict';
  const SS = window.SS;

  // distancias (px del juego) de «enemigos cercanos» y «enemigos lejanos» (del personaje al borde del enemigo)
  SS.PAS_NEAR = 90;
  SS.PAS_FAR = 150;

  SS.PASIVAS = {
    // ---------- Naruto ----------
    naruto: { name: 'Voluntad de Fuego', desc: '+35 % de daño de Viento con menos de 1/3 de vida.', fx: [{ k: 'dmg', v: 0.35, tipo: ['viento'], hp: 'low' }] },
    sasuke: { name: 'Sharingan', desc: '+15 puntos porcentuales de probabilidad de crítico.', fx: [{ k: 'crit', v: 0.15 }] },
    sakura: { name: 'Control de Chakra', desc: '+20 % de daño mientras tenga más del 80 % de vida.', fx: [{ k: 'dmg', v: 0.2, hp: 'over80' }] },
    sai: { name: 'Tinta Viviente', desc: '+20 % de duración de los ataques.', fx: [{ k: 'dur', v: 0.2 }] },
    yamato: { name: 'Dominio de la Madera', desc: '+25 % de área en ataques de tipo Natural.', fx: [{ k: 'area', v: 0.25, tipo: ['natural'] }] },
    shikamaru: { name: 'Estratega', desc: '+20 % de daño contra enemigos ralentizados o inmovilizados.', fx: [{ k: 'dmg', v: 0.2, vs: 'slowed' }] },
    ino: { name: 'Conexión Mental', desc: '+25 % de daño de tipo Psíquico.', fx: [{ k: 'dmg', v: 0.25, tipo: ['psiquico'] }] },
    choji: { name: 'Expansión', desc: '+20 % de área de ataque.', fx: [{ k: 'area', v: 0.2 }] },
    hinata: { name: 'Byakugan', desc: '+20 % de daño crítico y +10 % de alcance.', fx: [{ k: 'critDmg', v: 0.2 }, { k: 'range', v: 0.1 }] },
    kiba: { name: 'Instinto Animal', desc: '+15 % de velocidad de movimiento.', fx: [{ k: 'spd', v: 0.15 }] },
    shino: { name: 'Colonia Parásita', desc: '+25 % de daño continuo.', fx: [{ k: 'dmg', v: 0.25, dot: true }] },
    jiraiya: { name: 'Sabiduría del Sapo', desc: '+15 % de experiencia obtenida.', fx: [{ k: 'xp', v: 0.15 }] },
    tsunade: { name: 'Regeneración Milenaria', desc: '+40 % de curación recibida.', fx: [{ k: 'heal', v: 0.4 }] },
    orochimaru: { name: 'Inmortalidad', desc: 'Recupera un 15 % de vida al recibir daño letal, una vez por partida.', fx: [{ k: 'revive', v: 0.15 }] },
    minato: { name: 'Destello Amarillo', desc: '+20 % de velocidad de movimiento.', fx: [{ k: 'spd', v: 0.2 }] },
    hashirama: { name: 'Vitalidad Senju', desc: '+20 % de vida máxima y +15 % de curación recibida.', fx: [{ k: 'hp', v: 0.2 }, { k: 'heal', v: 0.15 }] },
    hiruzen: { name: 'Profesor Shinobi', desc: '+5 % de daño por cada tipo de ataque diferente equipado, máximo 20 %.', fx: [{ k: 'dmg', v: 0.05, per: 'prof', max: 0.2 }] },
    itachi: { name: 'Mangekyō Sharingan', desc: '+25 % de daño contra enemigos con más del 75 % de vida.', fx: [{ k: 'dmg', v: 0.25, vs: 'over75' }] },
    pain: { name: 'Dominio Gravitatorio', desc: '+30 % de fuerza de atracción de los ataques.', fx: [{ k: 'pull', v: 0.3 }] },
    madara: { name: 'Poder Legendario', desc: '+25 % de daño contra élites y jefes.', fx: [{ k: 'dmg', v: 0.25, vs: 'big' }] },

    // ---------- One Piece ----------
    luffy: { name: 'Cuerpo de Goma', desc: '−20 % de daño recibido de tipo Normal.', fx: [{ k: 'dmgIn', v: 0.2, from: ['fisico'] }] },
    zoro: { name: 'Espíritu del Espadachín', desc: '+35 % de daño crítico.', fx: [{ k: 'critDmg', v: 0.35 }] },
    sanji: { name: 'Piernas Ardientes', desc: '+25 % de daño de Fuego.', fx: [{ k: 'dmg', v: 0.25, tipo: ['fuego'] }] },
    nami: { name: 'Navegante Experta', desc: '+20 % de alcance en ataques Eléctricos y de Viento.', fx: [{ k: 'range', v: 0.2, tipo: ['electrico', 'viento'] }] },
    usopp: { name: 'Francotirador', desc: '+25 % de daño contra enemigos lejanos.', fx: [{ k: 'dmg', v: 0.25, vs: 'far' }] },
    brook: { name: 'Alma Inmortal', desc: '−25 % de daño recibido de tipo Fantasmal.', fx: [{ k: 'dmgIn', v: 0.25, from: ['fantasmal'] }] },
    jimbei: { name: 'Dominio Marino', desc: '+35 % de daño de Agua con menos de 1/3 de vida.', fx: [{ k: 'dmg', v: 0.35, tipo: ['agua'], hp: 'low' }] },
    roger: { name: 'Rey de los Piratas', desc: '+20 % de daño contra jefes.', fx: [{ k: 'dmg', v: 0.2, vs: 'boss' }] },
    franky: { name: 'Cuerpo Cibernético', desc: '+25 % de vida máxima.', fx: [{ k: 'hp', v: 0.25 }] },
    shanks: { name: 'Presencia del Emperador', desc: '−10 % de daño recibido de enemigos cercanos.', fx: [{ k: 'dmgIn', v: 0.1, near: true }] },
    buggy: { name: 'Cuerpo Fragmentado', desc: '15 % de probabilidad de esquivar ataques Normales.', fx: [{ k: 'dodge', v: 0.15, from: ['fisico'] }] },
    katakuri: { name: 'Visión del Futuro', desc: '+10 puntos porcentuales de probabilidad de esquivar.', fx: [{ k: 'dodge', v: 0.1 }] },
    crocodile: { name: 'Deshidratación', desc: '+25 % de daño de Tierra.', fx: [{ k: 'dmg', v: 0.25, tipo: ['tierra'] }] },
    mihawk: { name: 'Filo Perfecto', desc: '+20 % de daño contra enemigos con la vida completa.', fx: [{ k: 'dmg', v: 0.2, vs: 'full' }] },
    hancock: { name: 'Belleza Hipnótica', desc: '+25 % de duración de los efectos de control.', fx: [{ k: 'dur', v: 0.25, ctl: true }] },
    sabo: { name: 'Llamas Revolucionarias', desc: '+35 % de daño de Fuego con menos de 1/3 de vida.', fx: [{ k: 'dmg', v: 0.35, tipo: ['fuego'], hp: 'low' }] },
    kid: { name: 'Magnetismo', desc: '+50 % de radio de recogida de objetos y experiencia.', fx: [{ k: 'magnet', v: 0.5 }] },
    law: { name: 'Cirujano de la Muerte', desc: '+25 % de daño contra enemigos con menos del 30 % de vida.', fx: [{ k: 'dmg', v: 0.25, vs: 'under30' }] },
    chopper: { name: 'Médico Experto', desc: '+35 % de curación recibida.', fx: [{ k: 'heal', v: 0.35 }] },
    robin: { name: 'Floración', desc: '+25 % de área en ataques de tipo Natural.', fx: [{ k: 'area', v: 0.25, tipo: ['natural'] }] },

    // ---------- Dragon Ball ----------
    goku: { name: 'Espíritu Saiyan', desc: '+35 % de daño de Luz con menos de 1/3 de vida.', fx: [{ k: 'dmg', v: 0.35, tipo: ['luz'], hp: 'low' }] },
    vegeta: { name: 'Orgullo Saiyan', desc: '+25 % de daño mientras tenga menos del 50 % de vida.', fx: [{ k: 'dmg', v: 0.25, hp: 'half' }] },
    gohan: { name: 'Poder Latente', desc: '+35 % de daño crítico con menos del 50 % de vida.', fx: [{ k: 'critDmg', v: 0.35, hp: 'half' }] },
    piccolo: { name: 'Regeneración Namekiana', desc: 'Regenera un 0,3 % de vida máxima por segundo.', fx: [{ k: 'regen', v: 0.003 }] },
    trunks: { name: 'Superviviente del Futuro', desc: '+20 % de daño contra élites y jefes.', fx: [{ k: 'dmg', v: 0.2, vs: 'big' }] },
    krillin: { name: 'Ingenio Marcial', desc: '+15 % de velocidad de lanzamiento.', fx: [{ k: 'cast', v: 0.15 }] },
    tenshinhan: { name: 'Tercer Ojo', desc: '+20 % de daño contra enemigos con más del 75 % de vida.', fx: [{ k: 'dmg', v: 0.2, vs: 'over75' }] },
    yamcha: { name: 'Instinto del Lobo', desc: '+20 % de daño contra enemigos cercanos.', fx: [{ k: 'dmg', v: 0.2, vs: 'near' }] },
    chaoz: { name: 'Poder Telequinético', desc: '+30 % de duración de los efectos de control.', fx: [{ k: 'dur', v: 0.3, ctl: true }] },
    roshi: { name: 'Maestro de Artes Marciales', desc: '+15 % de experiencia obtenida.', fx: [{ k: 'xp', v: 0.15 }] },
    gotenks: { name: 'Fusión Impredecible', desc: '+20 % de daño de Luz y Fantasmal.', fx: [{ k: 'dmg', v: 0.2, tipo: ['luz', 'fantasmal'] }] },
    vegetto: { name: 'Guerrero Definitivo', desc: '+15 % de daño general.', fx: [{ k: 'dmg', v: 0.15 }] },
    satan: { name: 'Suerte del Campeón', desc: '+20 % de oro obtenido.', fx: [{ k: 'gold', v: 0.2 }] },
    videl: { name: 'Espíritu de Lucha', desc: '+15 % de velocidad de movimiento y +5 % de daño.', fx: [{ k: 'spd', v: 0.15 }, { k: 'dmg', v: 0.05 }] },
    raditz: { name: 'Superioridad Saiyan', desc: '+25 % de daño contra enemigos normales.', fx: [{ k: 'dmg', v: 0.25, vs: 'normal' }] },
    nappa: { name: 'Fuerza Destructiva', desc: '+20 % de área de ataque.', fx: [{ k: 'area', v: 0.2 }] },
    zarbon: { name: 'Poder Oculto', desc: '−20 % de daño recibido con menos de 1/3 de vida.', fx: [{ k: 'dmgIn', v: 0.2, hp: 'low' }] },
    dodoria: { name: 'Resistencia Brutal', desc: '+20 % de vida máxima y −30 % de retroceso recibido.', fx: [{ k: 'hp', v: 0.2 }, { k: 'kbIn', v: 0.3 }] },
    ginyu: { name: 'Adaptabilidad', desc: '+20 % de daño en ataques poco efectivos.', fx: [{ k: 'dmg', v: 0.2, weak: true }] },
    recoome: { name: 'Cuerpo Indestructible', desc: '−15 % de daño recibido.', fx: [{ k: 'dmgIn', v: 0.15 }] },

    // ---------- Jujutsu Kaisen ----------
    yuji: { name: 'Afinidad con el Destello Negro', desc: '+30 % de daño crítico de tipo Normal.', fx: [{ k: 'critDmg', v: 0.3, tipo: ['fisico'] }] },
    megumi: { name: 'Diez Sombras', desc: '+25 % de duración de las invocaciones.', fx: [{ k: 'dur', v: 0.25, prof: ['invocacion'] }] },
    nobara: { name: 'Resonancia Maldita', desc: '+25 % de daño Fantasmal contra enemigos con menos del 50 % de vida.', fx: [{ k: 'dmg', v: 0.25, tipo: ['fantasmal'], vs: 'under50' }] },
    gojo: { name: 'Infinito', desc: '12 % de probabilidad de esquivar cualquier ataque.', fx: [{ k: 'dodge', v: 0.12 }] },
    sukuna: { name: 'Rey de las Maldiciones', desc: '+30 % de daño contra enemigos con menos del 30 % de vida.', fx: [{ k: 'dmg', v: 0.3, vs: 'under30' }] },
    yuta: { name: 'Vínculo Eterno', desc: '+25 % de daño de tipo Fantasmal.', fx: [{ k: 'dmg', v: 0.25, tipo: ['fantasmal'] }] },
    geto: { name: 'Dominio de Maldiciones', desc: '+25 % de daño de las invocaciones.', fx: [{ k: 'dmg', v: 0.25, prof: ['invocacion'] }] },
    toji: { name: 'Restricción Celestial', desc: '+25 % de daño Normal y +5 % de velocidad de movimiento.', fx: [{ k: 'dmg', v: 0.25, tipo: ['fisico'] }, { k: 'spd', v: 0.05 }] },
    panda: { name: 'Núcleos Malditos', desc: '+25 % de vida máxima.', fx: [{ k: 'hp', v: 0.25 }] },
    nanami: { name: 'Proporción 7:3', desc: '+35 % de daño crítico.', fx: [{ k: 'critDmg', v: 0.35 }] },
    todo: { name: 'Instinto de Combate', desc: '+20 % de daño contra enemigos cercanos.', fx: [{ k: 'dmg', v: 0.2, vs: 'near' }] },
    maki: { name: 'Potencial Celestial', desc: '+15 % de velocidad de lanzamiento de ataques Normales.', fx: [{ k: 'cast', v: 0.15, tipo: ['fisico'] }] },
    mahito: { name: 'Alma Moldeable', desc: '+25 % de curación recibida.', fx: [{ k: 'heal', v: 0.25 }] },
    jogo: { name: 'Calor Volcánico', desc: '+25 % de área en ataques de tipo Fuego.', fx: [{ k: 'area', v: 0.25, tipo: ['fuego'] }] },
    hanami: { name: 'Vitalidad Natural', desc: '−15 % de daño recibido con más del 50 % de vida.', fx: [{ k: 'dmgIn', v: 0.15, hp: 'over50' }] },
    dagon: { name: 'Dominio Oceánico', desc: '+25 % de área en ataques de tipo Agua.', fx: [{ k: 'area', v: 0.25, tipo: ['agua'] }] },
    choso: { name: 'Manipulación Sanguínea', desc: '+25 % de daño continuo.', fx: [{ k: 'dmg', v: 0.25, dot: true }] },
    toge: { name: 'Palabra Maldita', desc: '+35 % de duración de los efectos de control.', fx: [{ k: 'dur', v: 0.35, ctl: true }] },
    hakari: { name: 'Premio Mayor', desc: '+20 % de curación y +15 % de velocidad de lanzamiento con menos de 1/3 de vida.', fx: [{ k: 'heal', v: 0.2, hp: 'low' }, { k: 'cast', v: 0.15, hp: 'low' }] },
    yuki: { name: 'Masa Virtual', desc: '+25 % de daño en ataques de tipo Normal.', fx: [{ k: 'dmg', v: 0.25, tipo: ['fisico'] }] },

    // ---------- Hunter x Hunter ----------
    gon: { name: 'Determinación', desc: '+35 % de daño Normal con menos de 1/3 de vida.', fx: [{ k: 'dmg', v: 0.35, tipo: ['fisico'], hp: 'low' }] },
    killua: { name: 'Reflejos Eléctricos', desc: '+15 % de velocidad de movimiento y +10 % de daño Eléctrico.', fx: [{ k: 'spd', v: 0.15 }, { k: 'dmg', v: 0.1, tipo: ['electrico'] }] },
    kurapika: { name: 'Juramento Escarlata', desc: '+30 % de daño contra enemigos de tipo Oscuro.', fx: [{ k: 'dmg', v: 0.3, vsTipo: ['oscuro'] }] },
    leorio: { name: 'Vocación Médica', desc: '+30 % de curación recibida.', fx: [{ k: 'heal', v: 0.3 }] },
    hisoka: { name: 'Elasticidad del Nen', desc: '+25 % de duración de los ataques que atraen o atrapan enemigos.', fx: [{ k: 'dur', v: 0.25, ctl: true }] },
    chrollo: { name: 'Ladrón de Habilidades', desc: '+5 % de daño por cada tipo de ataque diferente equipado, máximo 20 %.', fx: [{ k: 'dmg', v: 0.05, per: 'prof', max: 0.2 }] },
    netero: { name: 'Perfección Marcial', desc: '+20 % de velocidad de lanzamiento.', fx: [{ k: 'cast', v: 0.2 }] },
    meruem: { name: 'Evolución Suprema', desc: '+1 % de daño por ronda superada, máximo 15 %.', fx: [{ k: 'dmg', v: 0.01, per: 'wave', max: 0.15 }] },
    pitou: { name: 'Instinto Felino', desc: '+10 puntos porcentuales de probabilidad de esquivar.', fx: [{ k: 'dodge', v: 0.1 }] },
    pouf: { name: 'Manipulación Emocional', desc: '+30 % de duración de los efectos de control.', fx: [{ k: 'dur', v: 0.3, ctl: true }] },
    youpi: { name: 'Ira Descontrolada', desc: '+35 % de área de ataque con menos de 1/3 de vida.', fx: [{ k: 'area', v: 0.35, hp: 'low' }] },
    illumi: { name: 'Control Absoluto', desc: '+25 % de daño contra enemigos inmovilizados.', fx: [{ k: 'dmg', v: 0.25, vs: 'held' }] },
    silva: { name: 'Instinto Asesino', desc: '+30 % de daño contra enemigos con menos del 25 % de vida.', fx: [{ k: 'dmg', v: 0.3, vs: 'under25' }] },
    zeno: { name: 'Experiencia Ancestral', desc: '+20 % de alcance de ataque.', fx: [{ k: 'range', v: 0.2 }] },
    alluka: { name: 'Milagro de Nanika', desc: 'Recupera un 25 % de vida al recibir daño letal, una vez por partida.', fx: [{ k: 'revive', v: 0.25 }] },
    biscuit: { name: 'Fuerza Escondida', desc: '+25 % de daño Normal.', fx: [{ k: 'dmg', v: 0.25, tipo: ['fisico'] }] },
    kite: { name: 'Ruleta de la Suerte', desc: '+15 % de suerte.', fx: [{ k: 'luck', v: 0.15 }] },
    ging: { name: 'Talento Natural', desc: '+15 % de experiencia obtenida.', fx: [{ k: 'xp', v: 0.15 }] },
    feitan: { name: 'Dolor Convertido en Poder', desc: '+40 % de daño de Fuego con menos de 1/3 de vida.', fx: [{ k: 'dmg', v: 0.4, tipo: ['fuego'], hp: 'low' }] },
    phinks: { name: 'Potencia Acumulada', desc: '+30 % de daño tras permanecer 3 s sin recibir daño.', fx: [{ k: 'dmg', v: 0.3, calm: 3 }] },

    // ---------- Black Clover ----------
    nacht: { name: 'Bendición Demoníaca', desc: '+20 % de daño de tipo Oscuro y Fantasmal.', fx: [{ k: 'dmg', v: 0.2, tipo: ['oscuro', 'fantasmal'] }] },
    gordon: { name: 'Sangre Venenosa', desc: '+30 % de duración del daño continuo.', fx: [{ k: 'dur', v: 0.3, dot: true }] },
    charmy: { name: 'Apetito Insaciable', desc: '+40 % de curación mediante consumibles.', fx: [{ k: 'healItem', v: 0.4 }] },
    gauche: { name: 'Reflexión Mágica', desc: '+20 % de alcance en ataques de tipo Luz.', fx: [{ k: 'range', v: 0.2, tipo: ['luz'] }] },
    grey: { name: 'Transmutación', desc: '−20 % de daño recibido de ataques superefectivos.', fx: [{ k: 'dmgIn', v: 0.2, eff: true }] },
    zora: { name: 'Contraataque Mágico', desc: '+30 % de daño durante 5 s después de recibir daño.', fx: [{ k: 'dmg', v: 0.3, hurt: 5 }] },
    henry: { name: 'Absorción de Maná', desc: 'Regenera un 0,25 % de vida máxima por segundo.', fx: [{ k: 'regen', v: 0.0025 }] },
    nero: { name: 'Sello Mágico', desc: '−30 % de duración de los efectos negativos recibidos.', fx: [{ k: 'debuffIn', v: 0.3 }] },
    fuegoleon: { name: 'Bendición de Salamander', desc: '+25 % de daño de tipo Fuego.', fx: [{ k: 'dmg', v: 0.25, tipo: ['fuego'] }] },
    mereoleona: { name: 'Instinto Salvaje', desc: '+30 % de daño contra enemigos cercanos.', fx: [{ k: 'dmg', v: 0.3, vs: 'near' }] },
    asta: { name: 'Antimagia', desc: '−20 % de daño recibido de tipo Oscuro y Fantasmal.', fx: [{ k: 'dmgIn', v: 0.2, from: ['oscuro', 'fantasmal'] }] },
    yuno: { name: 'Bendición de Sylph', desc: '+20 % de velocidad de lanzamiento de ataques de Viento.', fx: [{ k: 'cast', v: 0.2, tipo: ['viento'] }] },
    luck: { name: 'Frenesí de Combate', desc: '+25 % de velocidad de lanzamiento con menos de 1/3 de vida.', fx: [{ k: 'cast', v: 0.25, hp: 'low' }] },
    noelle: { name: 'Sangre Real', desc: '+20 % de daño de Agua y +10 % de vida máxima.', fx: [{ k: 'dmg', v: 0.2, tipo: ['agua'] }, { k: 'hp', v: 0.1 }] },
    finral: { name: 'Dominio Espacial', desc: '+25 % de alcance de ataque.', fx: [{ k: 'range', v: 0.25 }] },
    vanessa: { name: 'Hilos del Destino', desc: '+12 puntos porcentuales de probabilidad de esquivar.', fx: [{ k: 'dodge', v: 0.12 }] },
    yami: { name: 'Superación de Límites', desc: '+35 % de daño Oscuro con menos de 1/3 de vida.', fx: [{ k: 'dmg', v: 0.35, tipo: ['oscuro'], hp: 'low' }] },
    magna: { name: 'Espíritu Rebelde', desc: '+30 % de daño contra élites y jefes.', fx: [{ k: 'dmg', v: 0.3, vs: 'big' }] },
    julius: { name: 'Dominio Temporal', desc: '+15 % de velocidad de lanzamiento.', fx: [{ k: 'cast', v: 0.15 }] },
    william: { name: 'Bendición del Árbol Mundial', desc: '+20 % de duración y +10 % de área en ataques Naturales.', fx: [{ k: 'dur', v: 0.2, tipo: ['natural'] }, { k: 'area', v: 0.1, tipo: ['natural'] }] },
  };

  // la pasiva del personaje id (o null)
  SS.pasivaOf = (id) => (SS.PASIVAS && SS.PASIVAS[id]) || null;
})();
