/* Anime Survivor — Ataque y Ataque Mágico: la categoría de cada técnica (11-12-2026, a petición: el sistema que propuso
   el usuario, «Nuevo sistema de Ataque y Ataque Mágico», con sus categorías tal cual).
   El Daño de antes de cada personaje se partió en dos estadísticas: Ataque (atk) y Ataque Mágico (matk), en sus
   `stats` de js/data/characters.js. Cada técnica tiene una CATEGORÍA, que decide cuál de las dos usa su daño:
     fisica  → solo el Ataque · magica → solo el Ataque Mágico · pasiva → no hace daño (las técnicas pasivas: Impulso,
     Robustez, Concentración y Frenesí, en js/data/jutsus.js)
   La categoría no tiene nada que ver con el tipo de la tabla de tipos: un ataque de Fuego puede ser físico (Diable Jambe)
   o mágico (Amaterasu). La tabla de tipos, las efectividades, los críticos y la armadura no cambian.
   Daño de una técnica = su daño × el Ataque (física) o el Ataque Mágico (mágica) del personaje × su efectividad, y luego,
   como siempre, los críticos, la pasiva del personaje, las habilidades especiales… (js/attacks.js → stats; js/game.js →
   hitEnemy). Lo que no es una técnica y hace daño por su cuenta (Rika, Nero, Zeus… de las habilidades especiales) usa
   la media de los dos (S.dmg), que es el Daño de antes.
   Reparto (la tabla de especializaciones del usuario): cada personaje tiene su Daño de antes × estos dos porcentajes.
   Como los dos suman 200 %, la media de su Ataque y su Ataque Mágico es su Daño de antes. Ninguno se queda a cero.
   Para añadir una técnica: su id y su categoría en ATTACK_CATS (sin ella, usa la media de los dos, como si fuera
   híbrida). Un personaje nuevo: atk y matk en sus stats (o su Daño × un reparto de REPARTOS). */
(function () {
  'use strict';
  const SS = window.SS;

  // ---------- Las tres categorías ----------
  // name: en las etiquetas (subida de nivel, ficha flotante de las técnicas, pergaminos, pausa) · stat: la estadística
  // que usa (S.atk o S.matk; la pasiva, ninguna) · color: el de su etiqueta · desc: al pasar el ratón por la etiqueta
  SS.CATS = {
    fisica: { name: 'Física', stat: 'atk', color: '#ff7a52', desc: 'Usa el Ataque del personaje' },
    magica: { name: 'Mágica', stat: 'matk', color: '#b48cff', desc: 'Usa el Ataque Mágico del personaje' },
    pasiva: { name: 'Pasiva', stat: null, color: '#5cc8f0', desc: 'No hace daño: mejora al personaje mientras la llevas' },
  };
  for (const id in SS.CATS) SS.CATS[id].id = id;

  // ---------- Las especializaciones (tabla del usuario): [Ataque, Ataque Mágico], sobre el Daño de antes ----------
  SS.REPARTOS = {
    fisicoPuro: { name: 'Físico puro', r: [1.3, 0.7] },
    especialistaFisico: { name: 'Especialista físico', r: [1.2, 0.8] },
    predominioFisico: { name: 'Predominio físico', r: [1.1, 0.9] },
    ligeroFisico: { name: 'Ligero predominio físico', r: [1.05, 0.95] },
    hibrido: { name: 'Híbrido', r: [1, 1] },
    ligeroMagico: { name: 'Ligero predominio mágico', r: [0.95, 1.05] },
    predominioMagico: { name: 'Predominio mágico', r: [0.9, 1.1] },
    especialistaMagico: { name: 'Especialista mágico', r: [0.8, 1.2] },
    magicoPuro: { name: 'Mágico puro', r: [0.7, 1.3] },
  };
  // su especialización por cómo reparte (atk, matk): la del reparto más parecido (la ficha de la Colección)
  SS.repartoOf = (atk, matk) => {
    const k = atk / Math.max(1e-9, atk + matk);
    let best = null, bd = Infinity;
    for (const id in SS.REPARTOS) { const R = SS.REPARTOS[id], d = Math.abs(R.r[0] / (R.r[0] + R.r[1]) - k); if (d < bd) { bd = d; best = R; } }
    return best;
  };

  // ---------- Categoría de cada técnica (id de js/attacks.js) ----------
  // La lista del usuario de los 110 ataques, por tipo. Kunai Gigante y Oni Giri no estaban en ella: Física (un kunai
  // lanzado y un tajo de espada), elegido por Claude. (En la lista, el Destello Negro va con los Normales; en el juego es
  // Oscuro desde el 05-12-2026: solo se le pone su categoría, su tipo no cambia.)
  const F = 'fisica', M = 'magica';
  SS.ATTACK_CATS = {
    // Fuego
    alientodesalamander: M, amaterasu: M, arcillaexplosiva: F, borobreath: M, calidusbrachium: F, diablejambe: F,
    flechadefuego: M, hiken: F, katon: M, supernova: M,
    // Eléctrico (Guantes del Dios del Trueno de la lista: los Puños Relámpago)
    barreraandroide: M, botasderayo: F, canonderelampago: M, chidori: F, elthor: M, punosrelampago: F, kanmuru: F,
    kirin: M, tiburonrelampago: M, thunderbolt: M,
    // Agua (Calma Helada: Lluvia de Hielo, la Lluvia de Hielo; Death Swarm, bancodeagua; Rugido del Dragón del Mar, el
    // Dragón del Mar)
    lluviadehielo: M, bancodeagua: M, iceage: M, iceblockpartisan: F, icefall: F, karategyojin: F, tiburondeagua: M,
    ondacortantedeagua: F, pheasantbeak: M, dragondelmar: M,
    // Tierra (Death Meteor, rocaspsiquicas; Meteoritos, el Meteorito devastador)
    ataudearena: M, rocaspsiquicas: F, desertspada: M, jupiter: M, meteoritodevastador: F, mokometeoro: F,
    murodetierra: M, punoderoca: F, sables: F, tsunamidearena: M,
    // Oscuro
    bijudama: M, blackhole: M, blackhurricane: F, cortedimensional: F, costuradesombras: M, flechadesusanoo: F,
    jardindesombras: M, rayodeira: M, tajoantimagia: F, vaciopurpura: M,
    // Fantasmal (Manipulación de Espíritus Malditos, criaturasdesombra)
    cadenadejuicio: F, cartasdepoker: F, discursomaldito: M, fantasmaskamikaze: M, invocacionderika: F,
    criaturasdesombra: M, maximouzumaki: M, multiplicidaddealmas: F, resonancia: M, soulparade: F,
    // Natural (Jardín de Zarzas, las Zarzas)
    bosquedearboles: M, brotesmalditos: M, dragondemadera: F, enjambredeinsectos: M, zarzas: F, magiccannonflower: M,
    manosdeserpientes: F, milfleur: F, popgreen: F, raicesmalditas: F,
    // Luz (Técnica de Proporción, la Proporción; Yasakani no Magatama, la Magatama)
    dobleametralladora: F, espadadeki: F, espadasdeluz: F, kamehameha: M, makankosappo: M, ondaexplosiva: M,
    rafagadeki: M, refracciondeespejos: M, proporcion: F, magatama: M,
    // Normal (y el Destello Negro, Oscuro en el juego; Impacto de Flor de Cerezo, la Flor de Cerezo; Guanyin
    // Bodhisattva: Palma Radial, la Palma Radial). Kunai Gigante, de Claude
    bungeegum: M, desmantelar: M, destellonegro: F, gomugomunogatling: F, palmaradial: F, hiraishin: F, flordecerezo: F,
    punodeldragon: F, room: M, shishisonson: F, kunaigigante: F,
    // Viento (Rasengan de Viento, el Rasengan). Oni Giri, de Claude
    cuchillasdeviento: F, danzadedecapitacion: M, grantornado: M, kiai: F, poundho: F, rasengan: F, rasenshuriken: M,
    spiritofzephyr: F, spiritstorm: M, tatsumaki: F, onigiri: F,
    // Psíquico (Ilusión Demoníaca: Atadura del Árbol, ataduradelarbol)
    agujasdemanipulacion: F, atadurapsiquica: M, ataduradelarbol: M, lazosdeldestino: M, memorybomb: M,
    meromeromellow: M, spiritualmessage: M, telequinesis: F, transferenciamental: M, tsukuyomi: M,
  };
  // la categoría de una técnica (id de SS.JUTSU; null si no tiene)
  SS.jutsuCat = (j) => { const J = SS.JUTSU && SS.JUTSU[j]; return (J && J.cat) || SS.ATTACK_CATS[j] || null; };
  // Lo que multiplica el daño de una técnica de la categoría cat con las estadísticas S del personaje (las de la partida,
  // js/game.js → recalc): su Ataque o su Ataque Mágico; sin categoría, la media de los dos (S.dmg). Sin estadísticas
  // (la ficha flotante de una técnica, que enseña sus números sin personaje), 1
  SS.catMul = (S, cat) => {
    if (!S) return 1;
    const C = SS.CATS[cat], v = C && C.stat ? S[C.stat] : S.dmg;
    return v === undefined ? 1 : v;
  };
})();
