/* Anime Survivor — los aspectos de los ataques de los jefes, hechos con los efectos de pixelfx (15-12-2026, Sergio:
   «cambiar los ataques de los bosses del juego, excepto de Shenron; utiliza los efectos nuevos y la skill para crear sus
   ataques; si son diferentes entre los distintos bosses, mejor, y deben ser del color de su tipo»). Qué aspecto lleva
   cada ataque de cada jefe, en js/data/jefes-grieta.js (jefes[id].fx); cómo se dibujan, en js/pfx.js y
   js/jefes-grieta.js. Los efectos de aquí son los que se empaquetan en js/lib/pixelfx.js (tools/pack-pixelfx.mjs: al
   añadir uno nuevo, volver a pasarlo).

   Un aspecto: fx (el efecto de pixelfx, «categoría/nombre»), o (sus opciones: tamaño, alcance...), y en px del juego y
   segundos del efecto:
   - golpe: cuándo da (el momento fuerte: el rayo que cae, el pincho que sale). El efecto empieza golpe s antes del daño,
     para que el daño llegue justo entonces (si es mayor que el aviso del ataque, empieza con el aviso).
   - corte: hasta dónde se usa (casi todos traen humo o restos que tardan segundos en irse; los últimos `funde` s se
     desvanecen). Lo que se repite (proyectiles, remolinos, charcos, rayos) no se corta: dura lo que el ataque.
   - esc: a qué escala se dibuja (1: sus píxeles son los del juego); ancla: qué punto del efecto va en su sitio (si no,
     su origen: los pies, el punto del golpe, la boca); gira: se gira hacia donde va (los que miran a la derecha);
     tramo: [a, b, punta] de los rayos, lo que se estira para que lleguen hasta donde llegan (js/pfx.js).
     Los de los remolinos y los charcos, a la medida de un círculo de radio 26 (se escalan con el radio del ataque); los
     del zarpazo van en medio de su sector (desde: true, desde su cuerpo, como el látigo).
   - color: false, con sus colores de siempre (si no, con la rampa del tipo del jefe, SS.PFX.rampa); rampas: otras
     rampas de sus opciones que también toman el color del tipo (chispas, brillos); tonos: colores sueltos de sus opciones
     que toman uno de la rampa del tipo ({ opción: paso de 0 a 7 }: el polvo, la piedra).
   - luz: lo fuerte de su brillo (1, el suyo).
   - (los de Shenlong) tinte: su propio color, '#rrggbb', en vez del de un tipo; otras: otras rampas de sus opciones, cada
     una de otro color ({ opción: '#rrggbb' }); lienzo: [ancho, alto, origen x, origen y], otro lienzo para hornearlo (los
     que se hornean girados, con o.angle); caja: [x0, y0, x1, y1], solo lo de dentro (respecto a su origen). */
(function () {
  'use strict';
  const SS = window.SS;
  const R = ['glow', 'sparks', 'accent']; // (las rampas de luz de los efectos que las traen: también del color del tipo)
  // (los colores de Shenlong: los de SH.col en js/shenron.js; y las hojas de su torbellino, de cuatro en cuatro, de oscuro a
  // claro: jade, oro y jade otra vez)
  const V = {
    verde: '#22d06a', oro: '#ffcc33',
    hojas: ['#0e2423', '#177745', '#22d06a', '#91e6ad', '#5d4920', '#cea42d', '#ffcc33', '#fff8e1', '#124b33', '#1da859', '#57db8a', '#edf8e5'],
  };

  SS.JEFES_FX = {
    // fotogramas por segundo a los que se hornean (js/pfx.js)
    fps: 24,
    // lo que se desvanecen al final de su corte
    funde: 0.35,
    aspectos: {
      // ---------- Las arenas legendarias de las grietas (18-12-2026; SS.RIFT_ARENAS en js/data/levels.js) ----------
      // Lo que adorna cada una, fuera de su cuadrado, en sus esquinas y en medio de cada lado (Game.drawArenaFx), con
      // la rampa de su tipo (Claude): braseros en la de Fuego, esferas de plasma en la de Eléctrico, cristales de hielo
      // en la de Agua, remolinos de arena en la de Tierra, orbes del vacío en la de Oscuro, fuegos fatuos en la de
      // Fantasmal, mariposas en la de Natural, velas doradas en la de Luz, antorchas (con su fuego de siempre: tinte) en
      // la de Normal, tornados en la de Viento y orbes arcanos en la de Psíquico. fps: a menos fotogramas que los ataques
      // (se ven de lejos y así ocupan la mitad)
      'arena-fuego': { fx: 'fire/brazier', esc: 0.7, fps: 12 },
      'arena-electrico': { fx: 'lightning/plasma-ball', esc: 0.55, fps: 12 },
      'arena-agua': { fx: 'ice/ice-crystal', esc: 0.8, fps: 12 },
      'arena-tierra': { fx: 'water/whirlpool', esc: 0.55, fps: 12 },
      'arena-oscuro': { fx: 'shadow/void-orb', esc: 0.5, fps: 12 },
      'arena-fantasmal': { fx: 'fire/spirit-flame', esc: 0.55, fps: 12 },
      'arena-natural': { fx: 'critters/butterfly', esc: 0.7, fps: 12 },
      'arena-luz': { fx: 'fire/candle', esc: 0.8, fps: 12 },
      'arena-fisico': { fx: 'fire/torch', esc: 0.6, fps: 12, tinte: '#e8742a' },
      'arena-viento': { fx: 'nature/tornado', esc: 0.35, fps: 12 },
      'arena-psiquico': { fx: 'arcane/arcane-orb', esc: 0.45, fps: 12 },
      // ---------- Proyectiles (vuelan hacia la derecha y se giran hacia donde van; la punta en su sitio) ----------
      'bola-fuego': { fx: 'fire/fireball', o: { radius: 6 }, gira: true, esc: 1 },
      plasma: { fx: 'projectiles/plasma-shot', o: { size: 6 }, gira: true },
      'lanza-hielo': { fx: 'ice/ice-lance', o: { length: 34 }, gira: true },
      disco: { fx: 'projectiles/energy-disc', o: { size: 9 }, gira: true, rampas: R },
      laser: { fx: 'projectiles/laser-bolt', gira: true },
      // (los que flotan: de pie, mirando hacia donde van; su centro en su sitio)
      'orbe-agua': { fx: 'water/water-orb', o: { radius: 9 }, ancla: [0, -49], esc: 0.8 },
      'orbe-arcano': { fx: 'arcane/arcane-orb', ancla: [0, -49], esc: 0.7 },
      calavera: { fx: 'critters/flying-skull', ancla: [0, -55], esc: 0.8, rampas: ['bone'] },
      'llama-espiritu': { fx: 'fire/spirit-flame', ancla: [0, -22] },
      // ---------- Orbes grandes que estallan (ataque orbe) ----------
      'orbe-vacio': { fx: 'shadow/void-orb', ancla: [0, -62], esc: 0.85 },
      'agujero-negro': { fx: 'shadow/black-hole', ancla: [0, -77], esc: 0.7, tonos: { rock: [0, 1, 2, 3] } },
      'orbe-agua-grande': { fx: 'water/water-orb', o: { radius: 16 }, ancla: [0, -49], esc: 1.2 },
      // ---------- Lo que sale del suelo o cae en un sitio (impacto, descargas, pinchos, zona, estela, meteoritos) ----------
      explosion: { fx: 'explosions/small-explosion', golpe: 0.04, corte: 1.7, esc: 0.8, tonos: { stone: 2 } },
      'golpe-suelo': { fx: 'impacts/ground-slam', o: { reach: 70 }, golpe: 0.02, corte: 1.5, esc: 0.8, tonos: { stone: 2 } },
      castigo: { fx: 'holy/smite', golpe: 0.57, corte: 1.5, esc: 0.8, tonos: { stone: 2 } },
      'pico-tierra': { fx: 'nature/earth-spike', o: { height: 54 }, golpe: 0.37, corte: 1.5, esc: 0.75, rampas: R },
      geiser: { fx: 'water/geyser', o: { height: 90 }, golpe: 1.17, corte: 2.4, esc: 0.8 },
      'pilar-llamas': { fx: 'fire/flame-pillar', o: { height: 110 }, golpe: 0.57, corte: 1.9, esc: 0.75, tonos: { stone: 2 } },
      'estallido-oscuro': { fx: 'shadow/dark-explosion', golpe: 0.53, corte: 1.7, esc: 0.6 },
      'estallido-plasma': { fx: 'explosions/plasma-explosion', golpe: 0.03, corte: 1.2, esc: 0.6, rampas: R },
      implosion: { fx: 'explosions/implosion', golpe: 1.1, corte: 1.55, esc: 0.7, luz: 1.8 },
      'rayo-cielo': { fx: 'lightning/lightning-strike', golpe: 0.77, corte: 1.6, esc: 0.8, rampas: R },
      acido: { fx: 'nature/acid-splash', golpe: 0.3, corte: 1.9 },
      mana: { fx: 'arcane/mana-burst', golpe: 0.23, corte: 1.4, esc: 0.7 },
      'tierra-vuela': { fx: 'explosions/dirt-explosion', golpe: 0.08, corte: 1.8, esc: 0.6, rampas: ['fire'] },
      salpicon: { fx: 'water/splash', golpe: 0.17, corte: 1.6 },
      manos: { fx: 'shadow/grasping-hands', golpe: 0.4, corte: 2 },
      tentaculos: { fx: 'shadow/shadow-tendrils', golpe: 0.4, corte: 2 },
      esporas: { fx: 'nature/spore-burst', golpe: 0.9, corte: 2.3, rampas: ['cap', 'stem'] },
      'pilar-luz': { fx: 'holy/holy-pillar', golpe: 0.67, corte: 1.8, esc: 0.7 },
      'circulo-magico': { fx: 'arcane/magic-circle-cast', golpe: 1.53, corte: 2.4, esc: 0.6 },
      carambano: { fx: 'ice/icicle-fall', golpe: 0.97, corte: 1.7 },
      copo: { fx: 'ice/snowflake-burst', golpe: 0.17, corte: 0.9, esc: 0.6 },
      pulso: { fx: 'scifi/emp-blast', golpe: 0.43, corte: 1.7, esc: 0.8, tonos: { fringe: 6 } },
      meteoro: { fx: 'fire/meteor', golpe: 0.63, corte: 1.9, esc: 0.7, tonos: { stone: 2, rock: [0, 1, 2, 3] } },
      roca: { fx: 'fire/meteor', o: { seed: 4 }, golpe: 0.63, corte: 1.9, esc: 0.85, tonos: { stone: 2, rock: [1, 2, 3, 5] } },
      plumas: { fx: 'holy/feather-burst', golpe: 0.05, corte: 1.9, esc: 0.8, tonos: { glow: 7 } },
      trueno: { fx: 'lightning/thunderclap', golpe: 0.13, corte: 1.3, esc: 0.7, rampas: R },
      'picos-hielo': { fx: 'ice/ice-spikes', o: { reach: 46, height: 44 }, golpe: 0.37, corte: 1.7, ancla: [30, 0] },
      espinas: { fx: 'nature/thorns', golpe: 0.5, corte: 1.7, ancla: [40, 0], esc: 0.7, rampas: [...R, 'soil'] },
      sismo: { fx: 'nature/quake', o: { reach: 60 }, golpe: 0.5, corte: 1.8, esc: 0.7, rampas: R },
      'gran-explosion': { fx: 'explosions/big-explosion', golpe: 0.05, corte: 2.2, esc: 0.9, tonos: { stone: 2 } },
      'nova-hielo': { fx: 'ice/frost-nova', golpe: 0.43, corte: 1.9 },
      'anillo-fuego': { fx: 'fire/fire-ring', golpe: 0.33, corte: 1.9 },
      // (pequeños: los que salen en el borde de una onda y donde se deshace un proyectil)
      chispa: { fx: 'impacts/hit-spark', golpe: 0, corte: 0.45, rampas: R },
      'golpe-seco': { fx: 'impacts/blunt-hit', golpe: 0, corte: 0.5, esc: 0.6, tonos: { dust: 3, warm: 6, clod: 1 } },
      zap: { fx: 'lightning/zap-hit', golpe: 0.07, corte: 0.8, esc: 0.8, rampas: R },
      // ---------- Alientos y chorros (salen de la boca hacia la derecha; se giran hacia ti) ----------
      'aliento-fuego': { fx: 'fire/fire-breath', o: { spread: 0.24 }, gira: true, esc: 1.3, largo: 130 },
      vaho: { fx: 'ice/frost-breath', o: { spread: 0.22 }, gira: true, esc: 1.3, largo: 130 },
      lanzallamas: { fx: 'fire/flamethrower', o: { reach: 112 }, gira: true, esc: 1.3, largo: 135, rampas: ['pilot'] },
      chorro: { fx: 'water/water-jet', o: { length: 118 }, gira: true, esc: 1.3, largo: 150 },
      // ---------- Rayos (de su origen a la punta; tramo: lo que se estira) ----------
      'haz-arcano': { fx: 'arcane/arcane-beam', ancla: [0, -24], gira: true, tramo: [40, 160, 200] },
      'haz-agua': { fx: 'water/water-jet', o: { length: 118 }, gira: true, tramo: [30, 100, 150] },
      'haz-fuego': { fx: 'fire/flamethrower', o: { reach: 112 }, gira: true, tramo: [25, 95, 125], rampas: ['pilot'] },
      // ---------- Lo que se mueve por el suelo (remolinos) y lo que se queda (charcos) ----------
      tornado: { fx: 'nature/tornado', esc: 0.42, rampas: ['dust', 'leaves'] },
      'tornado-fuego': { fx: 'fire/fire-tornado', o: { height: 70 }, esc: 0.7 },
      ventisca: { fx: 'ice/blizzard-vortex', o: { height: 70 }, esc: 0.6 },
      'remolino-agua': { fx: 'water/whirlpool', esc: 0.5 },
      tormenta: { fx: 'lightning/storm-cloud', esc: 0.5, rampas: R, tonos: { cloud: [0, 0, 1, 1, 2, 3, 4], rain: [3, 4, 5, 6] } },
      'nube-toxica': { fx: 'nature/poison-cloud', o: { spread: 0.35 }, esc: 0.62 },
      calaveras: { fx: 'shadow/necro-skulls', esc: 0.65, rampas: ['bone'] },
      'charco-toxico': { fx: 'nature/toxic-puddle', o: { width: 24 }, esc: 0.95, rampas: ['sheen'] },
      'llamas-sombra': { fx: 'shadow/shadow-flames', esc: 1 },
      runas: { fx: 'arcane/rune-circle', esc: 0.52 },
      // ---------- Zarpazos y golpes de cerca (hacia la derecha: se voltean y se giran hacia ti) ----------
      garras: { fx: 'melee/claw-swipe', golpe: 0.1, corte: 0.8, esc: 2, ancla: [33, -18], rampas: R },
      'tajo-doble': { fx: 'melee/double-slash', golpe: 0.17, corte: 0.7, esc: 1.2, ancla: [37, -24], rampas: ['sparks'] },
      'tajo-giro': { fx: 'melee/spin-slash', golpe: 0.2, corte: 0.75, esc: 0.9, ancla: [4, -17], rampas: ['sparks'] },
      hachazo: { fx: 'melee/heavy-cleave', golpe: 0.37, corte: 1.4, esc: 1, ancla: [28, -14], tonos: { stone: 2 } },
      latigo: { fx: 'melee/whip-crack', golpe: 0.23, corte: 0.8, esc: 0.8, ancla: [0, -21], desde: true, rampas: R },

      // ---------- Shenlong (16-12-2026, Sergio: «rediseña también los de Shenron, pero estos deben ser EXCLUSIVOS suyos»).
      // Ninguno de estos efectos lo usa otro jefe (tools/pack-pixelfx.mjs lo comprueba). Con sus colores, no los de un
      // tipo (tinte: su verde esmeralda y su dorado, js/shenron.js; otras: otra rampa suya, de otro color). Dónde va cada
      // uno, en SS.JEFES_FX.shenlong (abajo); cómo se dibujan, en js/shenron.js
      // (proyectiles: su centro en su sitio)
      'shl-estrella': { fx: 'pickups/power-star', tinte: V.oro, esc: 0.45, ancla: [0, -24] },
      'shl-jade': { fx: 'pickups/gem-spin', tinte: V.verde, esc: 0.62, ancla: [0, -19] },
      'shl-cristal': { fx: 'pickups/crystal-shard', tinte: V.verde, esc: 0.5, ancla: [0, -27] },
      // (destellos: el de cada estrella que cae, el de cada esfera que da y el de sus conjuros)
      'shl-destello': { fx: 'pickups/collect-burst', tinte: V.oro, corte: 1.1, ancla: [0, -30] },
      'shl-sol': { fx: 'holy/sunburst', tinte: V.oro, o: { rays: 10 } },
      'shl-carga': { fx: 'arcane/spell-charge', tinte: V.verde, ancla: [12, -26] },
      'shl-aro': { fx: 'holy/heal-aoe', tinte: V.oro, corte: 1.8 },
      'shl-mordisco': { fx: 'impacts/crit-hit', tinte: V.oro, ancla: [3, -26] },
      'shl-aterriza': { fx: 'impacts/heavy-landing', tinte: V.oro, tonos: { stone: 2 }, corte: 1.1, esc: 1.3 },
      // (columnas de luz que caen del cielo: su fogonazo, a los golpe s)
      'shl-columna': { fx: 'spawn/respawn-beam', tinte: V.verde, o: { width: 22 }, golpe: 0.38, corte: 0.78 },
      // (tornados de hojas de jade y oro, alrededor de su torbellino)
      'shl-hojas': { fx: 'nature/leaf-storm', tinte: V.oro, o: { leaves: V.hojas } },
      // (rayos, hacia la derecha y estirados con tramo: el Rayo Celestial, un haz de luz horneado ya tumbado, sin lo que
      // trae en su base; y su aliento, un relámpago encadenado con chispas doradas)
      'shl-rayo': { fx: 'pickups/loot-beam', tinte: V.verde, o: { angle: Math.PI / 2 }, lienzo: [200, 110, 20, 55], caja: [9, -40, 190, 40], ancla: [9, 0], tramo: [24, 120, 147], esc: 1.4 },
      'shl-aliento': { fx: 'lightning/chain-lightning', tinte: V.verde, otras: { sparks: V.oro }, golpe: 0.22, corte: 1.05, ancla: [6, -22], tramo: [24, 165, 183], esc: 1.3 },
    },
    // Los ataques de Shenlong (js/shenron.js y finalPattern en js/game.js) y los aspectos que llevan
    shenlong: {
      orbes: 'shl-estrella', anillo: 'shl-jade', espiral: 'shl-cristal', espiralSol: 'shl-sol', lluvia: 'shl-estrella', lluviaCae: 'shl-destello',
      aliento: 'shl-aliento', rayo: 'shl-rayo', carga: 'shl-carga', onda: 'shl-aro', ondaBorde: 'shl-estrella', relampago: 'shl-columna',
      torbellino: 'shl-hojas', embestida: 'shl-aterriza', mordisco: 'shl-mordisco', esferas: 'shl-sol', esferaDa: 'shl-destello', conjuro: 'shl-destello',
    },
  };
  for (const id in SS.JEFES_FX.aspectos) SS.JEFES_FX.aspectos[id].id = id;
})();
