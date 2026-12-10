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
  // Cuántos vende la Tienda cada día (de Claude; se cambia aquí)
  SS.PERG_DIARIOS = 6;

  // ---------- Pergaminos ----------
  // id, jutsu (la técnica que enseña) y chars (sus personajes compatibles). Opcionales: name, icon, precio.
  // Los 15 de la lista del usuario (10-12-2026), con sus compatibles. Cambios de Claude:
  //  - Destello Negro: en el juego es Oscuro (desde el 05-12-2026, a petición), no Físico como en la lista. Gojo (Oscuro)
  //    ya lo usa por su tipo (no lo necesita) y Yuji (Físico), que es quien lo hace en el anime, no: se añade a él.
  //  - Lazos del Destino: también Vanessa (Fantasmal), como proponía la lista si está inspirado en su Hilo Rojo del Destino.
  SS.PERGAMINOS = [
    // Naruto
    { id: 'PT-001', jutsu: 'flechadesusanoo', chars: ['sasuke'] },
    { id: 'PT-002', jutsu: 'amaterasu', chars: ['itachi'] },
    { id: 'PT-003', jutsu: 'katon', chars: ['itachi'] },
    { id: 'PT-004', jutsu: 'hiraishin', chars: ['minato'] },
    { id: 'PT-005', jutsu: 'murodetierra', chars: ['yamato', 'jiraiya', 'pain'] },
    // One Piece
    { id: 'PT-006', jutsu: 'shishisonson', chars: ['zoro'] },
    // Dragon Ball
    { id: 'PT-007', jutsu: 'kamehameha', chars: ['yamcha'] },
    { id: 'PT-008', jutsu: 'kiai', chars: ['tenshinhan', 'goku', 'piccolo', 'vegetto'] },
    // Jujutsu Kaisen
    { id: 'PT-009', jutsu: 'destellonegro', chars: ['yuji', 'nobara', 'gojo', 'yuta', 'nanami', 'mahito'] },
    // Hunter x Hunter (y Black Clover)
    { id: 'PT-010', jutsu: 'lazosdeldestino', chars: ['hisoka', 'vanessa'] },
    // los adicionales
    { id: 'PT-011', jutsu: 'bijudama', chars: ['minato'] },
    { id: 'PT-012', jutsu: 'rafagadeki', chars: ['yamcha', 'raditz', 'zarbon', 'dodoria', 'ginyu', 'recoome'] },
    { id: 'PT-013', jutsu: 'ondaexplosiva', chars: ['raditz', 'zarbon', 'recoome', 'ginyu'] },
    { id: 'PT-014', jutsu: 'vaciopurpura', chars: ['yuta'] },
    { id: 'PT-015', jutsu: 'rayodeira', chars: ['sasuke'] },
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
