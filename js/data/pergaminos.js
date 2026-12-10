/* Anime Survivor — Pergaminos de Técnicas (10-12-2026, a petición; inspirados en las MT de Pokémon).
   Un personaje solo usa las técnicas de su tipo (SS.jutsuFitsTipo, js/data/tipos.js). Un pergamino enseña para siempre
   una técnica de otro tipo a uno de sus personajes compatibles, sin tocar sus tipos, estadísticas, pasiva ni resistencias:
   la técnica sigue siendo como es (su tipo, sus efectividades, sus estadísticas, su diseño y sus 5 niveles). Así cada
   personaje puede usar sus técnicas del anime aunque no sean de su tipo.
   - Se compran en la Tienda (pestaña «Técnicas») con ShuriKoins y se guardan en la cuenta (d.pergaminos: { id: cuántos }).
   - Se usan fuera de las partidas (en la Tienda o en la ficha del personaje de la Colección): se elige uno de sus
     personajes compatibles que aún no la sepa, se gasta uno y la técnica queda aprendida en su ficha
     (d.chars[id].tecnicas: [id de la técnica], Save.usePerg en js/save.js).
   - Una técnica aprendida cuenta como una de su tipo (SS.jutsuFits): le sale en las cartas al subir de nivel, puede
     empezar con ella (Movimiento Inicial), sellarla (Fūinjutsu) y sale en «Habilidades disponibles».
   - Los compatibles que ya la usan por su tipo no lo necesitan (SS.pergChars): no se les puede enseñar.
   Para añadir un pergamino: una línea en SS.PERGAMINOS (abajo) con su id, la técnica (id de SS.JUTSU, js/attacks.js), su
   rareza y sus personajes compatibles (id de SS.CHARS). El nombre es el de la técnica, el tipo el suyo, el dibujo el del
   tipo (assets/tienda/pergaminos/<tipo>.png) y el precio el de la rareza; cada uno se puede cambiar en su línea (name,
   icon, precio). Una rareza nueva: su entrada en SS.PERG_RAREZAS. */
(function () {
  'use strict';
  const SS = window.SS;

  // ---------- Rarezas ----------
  // La rareza dice lo exclusiva que es la técnica, no lo fuerte que es (no cambia el ataque). r: la rareza de los
  // personajes cuyo color usa (SS.RARITY: el marco de la tarjeta y sus letras). precio: en ShuriKoins (los del usuario)
  SS.PERG_RAREZAS = [
    { id: 'comun', name: 'Común', r: 0, precio: 600, desc: 'Técnicas básicas o compartidas' },
    { id: 'raro', name: 'Raro', r: 1, precio: 1200, desc: 'Técnicas especializadas de combate' },
    { id: 'epico', name: 'Épico', r: 2, precio: 2400, desc: 'Técnicas avanzadas y personales' },
    { id: 'legendario', name: 'Legendario', r: 3, precio: 3600, desc: 'Técnicas extraordinarias o definitivas' },
  ];
  SS.PERG_RAREZA = {}; for (const R of SS.PERG_RAREZAS) SS.PERG_RAREZA[R.id] = R;

  // ---------- Pergaminos ----------
  // id, jutsu (la técnica que enseña), rareza y chars (sus personajes compatibles). Opcionales: name, icon, precio.
  // Los 15 de la lista del usuario (10-12-2026), con sus compatibles. Cambios de Claude:
  //  - Destello Negro: en el juego es Oscuro (desde el 05-12-2026, a petición), no Físico como en la lista. Gojo (Oscuro)
  //    ya lo usa por su tipo (no lo necesita) y Yuji (Físico), que es quien lo hace en el anime, no: se añade a él.
  //  - Lazos del Destino: también Vanessa (Fantasmal), como proponía la lista si está inspirado en su Hilo Rojo del Destino.
  SS.PERGAMINOS = [
    // Naruto
    { id: 'PT-001', jutsu: 'flechadesusanoo', rareza: 'legendario', chars: ['sasuke'] },
    { id: 'PT-002', jutsu: 'amaterasu', rareza: 'epico', chars: ['itachi'] },
    { id: 'PT-003', jutsu: 'katon', rareza: 'comun', chars: ['itachi'] },
    { id: 'PT-004', jutsu: 'hiraishin', rareza: 'legendario', chars: ['minato'] },
    { id: 'PT-005', jutsu: 'murodetierra', rareza: 'comun', chars: ['yamato', 'jiraiya', 'pain'] },
    // One Piece
    { id: 'PT-006', jutsu: 'shishisonson', rareza: 'raro', chars: ['zoro'] },
    // Dragon Ball
    { id: 'PT-007', jutsu: 'kamehameha', rareza: 'raro', chars: ['yamcha'] },
    { id: 'PT-008', jutsu: 'kiai', rareza: 'raro', chars: ['tenshinhan', 'goku', 'piccolo', 'vegetto'] },
    // Jujutsu Kaisen
    { id: 'PT-009', jutsu: 'destellonegro', rareza: 'epico', chars: ['yuji', 'nobara', 'gojo', 'yuta', 'nanami', 'mahito'] },
    // Hunter x Hunter (y Black Clover)
    { id: 'PT-010', jutsu: 'lazosdeldestino', rareza: 'epico', chars: ['hisoka', 'vanessa'] },
    // los adicionales
    { id: 'PT-011', jutsu: 'bijudama', rareza: 'legendario', chars: ['minato'] },
    { id: 'PT-012', jutsu: 'rafagadeki', rareza: 'comun', chars: ['yamcha', 'raditz', 'zarbon', 'dodoria', 'ginyu', 'recoome'] },
    { id: 'PT-013', jutsu: 'ondaexplosiva', rareza: 'raro', chars: ['raditz', 'zarbon', 'recoome', 'ginyu'] },
    { id: 'PT-014', jutsu: 'vaciopurpura', rareza: 'legendario', chars: ['yuta'] },
    { id: 'PT-015', jutsu: 'rayodeira', rareza: 'epico', chars: ['sasuke'] },
  ];
  SS.PERG = {}; for (const p of SS.PERGAMINOS) SS.PERG[p.id] = p;

  // ---------- Lo que sale de cada uno ----------
  // (las técnicas, SS.JUTSU, se registran después, en js/attacks.js: todo esto se mira al usarlo)
  const J = (p) => (SS.JUTSU && SS.JUTSU[p.jutsu]) || null;
  SS.pergName = (p) => p.name || (J(p) ? J(p).name : p.jutsu);
  // su tipo: siempre el de la técnica
  SS.pergTipo = (p) => (J(p) && J(p).tipo) || (SS.ATTACK_TIPOS && SS.ATTACK_TIPOS[p.jutsu]) || null;
  SS.pergRareza = (p) => SS.PERG_RAREZA[p.rareza] || SS.PERG_RAREZAS[0];
  SS.pergPrecio = (p) => p.precio || SS.pergRareza(p).precio;
  SS.pergImg = (p) => p.icon || 'assets/tienda/pergaminos/' + (SS.pergTipo(p) || 'fisico') + '.png';
  // los que se venden: los de una técnica que sale en partida (SS.jutsuReady), en su orden
  SS.pergList = () => SS.PERGAMINOS.filter((p) => SS.jutsuReady && SS.jutsuReady(p.jutsu));
  // sus compatibles que lo necesitan: los que existen y no la usan ya por su tipo
  SS.pergChars = (p) => (p.chars || []).filter((id, i, a) => SS.CHARS[id] && a.indexOf(id) === i && !SS.jutsuFitsTipo(SS.CHARS[id], p.jutsu));
  // los pergaminos que le sirven a un personaje (los que le enseñan algo)
  SS.charPergs = (id) => SS.pergList().filter((p) => SS.pergChars(p).includes(id));
})();
