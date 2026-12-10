/* Anime Survivor — Tienda (desde el 01-12-2026): cajas de personajes y sus llaves.
   Sustituye a la Invocación (banners con tickets: _retirado/invocacion/). Cada anime tiene cuatro cajas, una por
   categoría (común, rara, legendaria y única), y cada caja se abre con su llave, que se gasta al abrirla. Lo que sale es
   siempre un personaje de ese anime: primero se sortea la rareza con las probabilidades de la caja y después, entre los
   de esa rareza, uno cualquiera (todos con la misma probabilidad). Si ya se tenía, se convierte en ShuriKoins
   (SS.DUPE_RYO). La lógica está en js/save.js (Save.openBox); la pantalla, en js/ui.js (SCREENS.shop), y la animación
   de apertura, en js/tienda.js. Dibujos: assets/tienda/ (ver tools/pack-tienda.ps1). */
(function () {
  'use strict';
  const SS = window.SS;

  // Llaves, de menos a más valiosa. color: el de su dibujo (el mismo que el de su caja). Icono: k_<id>
  // (assets/tienda/llaves/<id>-icono.png, ver js/sprites/icons.js). No se venden (desde el 01-12-2026, a petición del
  // usuario: unas horas se compraron con ShuriKoins, la normal a 800, la rara a 2.000 y la legendaria a 5.000). Se
  // consiguen en las partidas (KEY_DROPS, abajo; la única, además, siempre al llegar al minuto 30) y son el premio de las
  // misiones y los logros (js/data/progression.js)
  SS.KEYS = [
    { id: 'normal', name: 'Llave normal', color: '#3ecf5a' },
    { id: 'rara', name: 'Llave rara', color: '#3a8dff' },
    { id: 'legendaria', name: 'Llave legendaria', color: '#ffc531' },
    { id: 'unica', name: 'Llave única', color: '#e0383e' },
  ];
  SS.KEY = {}; for (const k of SS.KEYS) SS.KEY[k.id] = k;

  // Llaves que caen en la partida (01-12-2026): probabilidad (%) de que cada cosa suelte cada llave, en una sola tirada
  // (como mucho una llave cada vez): los jefes de las grietas y los del mapa al caer, los cofres malditos y los normales
  // al abrirse y los enemigos élite al caer (los normales, nunca). En una partida entera de 30 minutos (unos 11 jefes de
  // grieta, 9 del mapa, 3 cofres malditos, 20 cofres y 60 élites) salen de media ~6,5 normales, ~2 raras, ~0,45
  // legendarias y ~0,03 únicas (una cada ~33 partidas enteras), además de la única segura del minuto 30; en una de 10
  // minutos, ~2 normales, ~0,6 raras y ~0,13 legendarias. Se tiran con SS.keyDrop (js/game.js: killBoss, openVault,
  // breakChest y la muerte de un élite)
  SS.KEY_DROPS = {
    riftBoss: { normal: 25, rara: 8, legendaria: 2, unica: 0.15 },
    mapBoss: { normal: 15, rara: 4, legendaria: 1, unica: 0.05 },
    vault: { normal: 40, rara: 15, legendaria: 4, unica: 0.3 },
    chest: { normal: 3, rara: 0.8, legendaria: 0.1 },
    elite: { normal: 1, rara: 0.2 },
  };
  // la llave que suelta una fuente de KEY_DROPS (o null): se mira de la más valiosa a la menos
  SS.keyDrop = (src, rnd = Math.random) => {
    const T = SS.KEY_DROPS[src]; if (!T) return null;
    let x = rnd() * 100;
    for (let i = SS.KEYS.length - 1; i >= 0; i--) { const p = T[SS.KEYS[i].id] || 0; if (x < p) return SS.KEYS[i].id; x -= p; }
    return null;
  };

  // Cajas: una de cada categoría por anime (assets/tienda/cajas/<anime>-<id>.png; en las tarjetas, la reducida de
  // cajas/mini/). key: la llave que la abre. odds: probabilidad (%) de cada rareza, en el orden de SS.RARITY (Común,
  // Raro, Épico, Legendario, Único). rar: la rareza con la que se pinta (su color, el del marco y la luz). cat: el nombre
  // de su categoría, solo (filtros de la Tienda y probabilidades de la ficha de un personaje). (La común: 39, 30, 20, 10 y
  // 1 hasta que el usuario la cambió el mismo 01-12-2026)
  SS.BOXES = [
    { id: 'comun', name: 'Caja común', cat: 'Común', key: 'normal', rar: 0, odds: [39, 30, 25, 5, 1] },
    { id: 'rara', name: 'Caja rara', cat: 'Rara', key: 'rara', rar: 1, odds: [20, 39, 30, 10, 1] },
    { id: 'legendaria', name: 'Caja legendaria', cat: 'Legendaria', key: 'legendaria', rar: 3, odds: [10, 20, 30, 39, 1] },
    { id: 'unica', name: 'Caja única', cat: 'Única', key: 'unica', rar: 4, odds: [0, 0, 0, 0, 100] },
  ];
  SS.BOX = {}; for (const b of SS.BOXES) SS.BOX[b.id] = b;
  SS.boxImg = (anime, box, mini) => ['assets/tienda/cajas', mini ? 'mini' : '', anime + '-' + box + '.png'].filter(Boolean).join('/');

  // Objetos (10-12-2026, a petición): las habilidades especiales que dan los jefes de las grietas (SS.SPECIALS, en
  // js/data/levels.js) se compran en la Tienda con ShuriKoins, una a una. Se acumulan (d.objetos: { id: cuántos }) y,
  // con el Objeto inicial del Entrenamiento (js/data/progression.js), el personaje empieza la partida con el que tenga
  // elegido ya puesto, como si se lo hubiera ganado a un jefe; cada partida que empieza con él gasta uno
  // (Save.useStartObj). Las nuevas que se añadan a SS.SPECIALS salen solas, a OBJ_PRICE_DEF si no tienen precio aquí.
  // Precios (de Claude, por lo fuertes que son; una partida entera de 30 minutos da unos 4.000-5.000 ShuriKoins y una de
  // 10, unos 1.000): las de solo estadísticas o una ayuda pequeña, 1.000-1.200; las normales, 1.500; las que suben mucho
  // el daño o la velocidad, 1.800-2.500
  SS.OBJ_PRICE_DEF = 1500;
  SS.OBJ_PRICE = {
    mantoKyubi: 2500, superSaiyan: 2000, nero: 1500, kageBunshin: 1500, arenaGaara: 1500, modoSabio: 1500, mangekyo: 1500,
    semilla: 1200, scouter: 1000, godspeed: 1800, potclean: 1200, cadenas: 1200, rika: 1500, seisOjos: 1500,
    dedoSukuna: 1200, sylph: 1200, rouge: 1500, unionDiabolica: 1800, grimorio: 1200, zeus: 1500, enma: 1500, gear5: 1800,
  };
  SS.objPrice = (id) => SS.OBJ_PRICE[id] || SS.OBJ_PRICE_DEF;
  // Sus clases, para los filtros de la Tienda (la `kind` de cada una: «Reliquia maldita» va con las reliquias). Las
  // cuatro primeras no tienen: aquí, la suya (OBJ_KIND_DEF)
  SS.OBJ_KINDS = [
    { id: 'reliquia', name: 'Reliquias' },
    { id: 'transformacion', name: 'Transformaciones' },
    { id: 'companero', name: 'Compañeros' },
  ];
  const OBJ_KIND_DEF = { mantoKyubi: 'transformacion', superSaiyan: 'transformacion', nero: 'companero', kageBunshin: 'companero' };
  SS.objKind = (id) => {
    const k = String((SS.SPECIALS[id] && SS.SPECIALS[id].kind) || '').toLowerCase();
    return k.startsWith('reliquia') ? 'reliquia' : k.startsWith('transform') ? 'transformacion' : k.startsWith('compa') ? 'companero' : OBJ_KIND_DEF[id] || 'reliquia';
  };
  // su clase para enseñarla (la de la habilidad especial o, si no tiene, la del filtro en singular)
  const OBJ_KIND_TXT = { reliquia: 'Reliquia', transformacion: 'Transformación', companero: 'Compañero' };
  SS.objKindTxt = (id) => (SS.SPECIALS[id] && SS.SPECIALS[id].kind) || OBJ_KIND_TXT[SS.objKind(id)];
  // todos los que se venden (los de SS.SPECIALS, en su orden)
  SS.objList = () => Object.keys(SS.SPECIALS || {});

  // Personaje repetido: los ShuriKoins que da según su rareza (los mismos que en la Invocación)
  SS.DUPE_RYO = [300, 700, 1500, 4000, 10000];

  // Personajes que pueden salir en las cajas de un anime (todos los suyos)
  SS.boxPool = (anime) => SS.CHAR_ORDER.filter((id) => SS.CHARS[id].anime === anime);
  // Probabilidades de verdad de una caja de un anime. Si el anime no tiene personajes de alguna rareza (One Piece no
  // tiene Comunes ni Raros), lo de esa rareza pasa a la más cercana que sí tenga: la de debajo o, si no hay, la de encima.
  // Así una caja nunca da más Legendarios o Únicos de lo que dice salvo que no haya nada por debajo. Devuelve:
  //   tier[r]: % de que salga la rareza r · per[r]: % de cada personaje de esa rareza · n[r]: cuántos hay · ids
  SS.boxOdds = (anime, boxId) => {
    const B = SS.BOX[boxId], ids = SS.boxPool(anime);
    const n = SS.RARITY.map((R) => ids.filter((id) => SS.CHARS[id].rarity === R.id).length);
    const tier = n.map(() => 0);
    B.odds.forEach((p, r) => {
      if (!p) return;
      let t = -1;
      for (let d = 0; d < n.length && t < 0; d++) { if (r - d >= 0 && n[r - d]) t = r - d; else if (r + d < n.length && n[r + d]) t = r + d; }
      if (t >= 0) tier[t] += p;
    });
    const per = tier.map((p, r) => (n[r] ? p / n[r] : 0));
    return { tier, per, n, ids };
  };
  // Sorteo: la rareza con boxOdds y, dentro, un personaje al azar (rnd: un generador de 0 a 1, Math.random por defecto)
  SS.boxRoll = (anime, boxId, rnd = Math.random) => {
    const o = SS.boxOdds(anime, boxId); if (!o.ids.length) return null;
    let x = rnd() * o.tier.reduce((s, p) => s + p, 0), r = o.tier.findIndex((p) => p > 0);
    for (let i = 0; i < o.tier.length; i++) { if (!o.tier[i]) continue; x -= o.tier[i]; if (x <= 0) { r = i; break; } }
    const l = o.ids.filter((id) => SS.CHARS[id].rarity === r);
    return l[Math.floor(rnd() * l.length)] || l[0];
  };
})();
