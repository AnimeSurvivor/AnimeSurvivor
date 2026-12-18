/* Anime Survivor — combate de los jefes de las grietas dimensionales (13-12-2026, a petición de Sergio: un sistema de
   combate especial para los jefes de las grietas, distinto del de Shenron, el jefe final, que no cambia). Sus números y
   lo que usa cada jefe, en js/data/jefes-grieta.js (SS.JEFES_GRIETA). Solo en las grietas (los jefes con e.rift): los
   que salen en el mapa siguen con sus patrones de siempre (bossPattern en js/game.js).
   - Tres fases: la vida, en tres tramos (y la barra partida en tres: UI.bossBar). Al vaciar un tramo, la transición
     (gjTransicion): deja de recibir daño (e.inv, ver hitEnemy), se teletransporta al centro de la arena, carga 2 s su
     ataque especial (se ve: la energía que junta, la zona en peligro y las sombras donde esconderse) y lo lanza; al
     acabar, sigue en la fase siguiente y vuelve a recibir daño. Un golpe no se salta un tramo: lo que sobra no cuenta
     (gjTope), y al llegar al final del tramo es inmune hasta la transición (gjInmune).
   - Ataques especiales de transición (explosion, barrido, meteoritos): cubren casi toda la arena y se esquivan
     escondiéndose detrás de algo. La cobertura es real: al empezar la transición se hace el mapa de lo que se ve desde
     el jefe (gjMapa: por cada medio grado alrededor de él, a qué distancia lo tapa algo: un árbol, un pino, una roca
     grande, un tronco, un muro o un Pilar de refugio). Ese mapa decide el daño (gjSeguro) y se dibuja: la zona en
     peligro, del color del jefe; las sombras de los obstáculos, oscurecidas y con un borde claro discontinuo. Las
     explosiones de los meteoritos se tapan también entre ellas y tú (gjTapado). Si no hay refugio a tu alcance, o un
     cuarto de la arena no tiene nada que tape, la grieta levanta Pilares de refugio (gjRefugios), que se hunden al
     acabar el ataque. Desde el 16-12-2026 (Sergio), al acabar el especial, el jefe junta energía otra vez y estalla
     (gjEstallido, D.estallido): una onda que barre la arena y mata a quien no esté a cubierto.
   - Ataques normales (proyectil, impacto, rayo, onda, descargas, pinchos, remolino, anillos): cada uno con su aviso,
     su duración, su alcance, su daño y su recarga (js/data/jefes-grieta.js). Uno cada vez: mientras lo lanza, el jefe
     se queda quieto (e.pat), y el siguiente espera a que el anterior acabe del todo (gjBoss); solo los remolinos siguen
     solos un rato. Enlace de prueba: ?grieta, ?grieta=<jefe> o ?grieta=<jefe>,<jefe>,... (?grieta=blackclover: los siete
     diablos de Black Clover, uno en cada grieta), al final del archivo.
   - Muros (17-12-2026, Sergio): todos los ataques, los suyos y los tuyos, chocan con los muros (ver LOS MUROS, abajo)
     y, en la grieta, también con sus árboles y rocas (world.tapan, gjTapan) y con los Pilares de refugio en pie
     (world.pilares): lo mismo que tapa de los especiales para cualquier ataque.
   - Colores: todo lo del jefe sale del color de su tipo principal (SS.tipoPaleta, js/data/tipos.js): el tono del tipo,
     uno claro y uno casi blanco para el núcleo, y dos oscuros para los bordes. Los avisos del suelo son los de siempre
     (drawTele, con el color del tipo, su borde claro parpadeante y su contorno oscuro), para que se vean sobre cualquier
     suelo.
   - Aspecto (15-12-2026, Sergio: «cambiar los ataques de los bosses con los efectos nuevos y la skill, distintos entre los
     bosses y del color de su tipo»): cada ataque de cada jefe se dibuja con un efecto de pixelfx (su aspecto: fx de su
     ficha, en js/data/jefes-grieta.js, de los de SS.JEFES_FX en js/data/jefes-fx.js), recoloreado con la rampa de su tipo
     principal y horneado de antemano (js/pfx.js). Cada jefe lleva los suyos: sus proyectiles, lo que sale del suelo, lo
     que cae del cielo, sus rayos, sus remolinos... Y cinco ataques nuevos: aliento (un cono desde su boca), sismo (una
     fila de lo que sale del suelo, desde él hasta más allá de ti), charco (zonas que hacen daño mientras se está dentro),
     zarpazo (de cerca, delante de él) y orbe (una esfera grande y lenta que estalla donde estabas). Lo que no tiene
     aspecto se dibuja como antes, con código. Desde ese día también los jefes del mapa usan estos ataques (sin fases ni
     especiales: gjInit con o.mapa, desde spawnBoss en js/game.js).
   Lo que está en marcha va en this.gjFx (gjTick lo mueve desde updateBoss; gjSuelo lo dibuja bajo los personajes y
   gjAire encima de todo, también de la penumbra de la grieta); los proyectiles, en this.eproj (con q.gj y su dibujo);
   los pilares, en this.fx (por orden de altura, con los personajes). Todo se quita al ganar o salir de la grieta
   (gjFin). */
(function () {
  'use strict';
  const SS = window.SS, D = SS.JEFES_GRIETA;
  if (!SS.Game || !D) return;
  const G = SS.Game.prototype, TAU = Math.PI * 2;
  // el mapa de cobertura: NB direcciones alrededor del jefe (medio grado cada una)
  const NB = 720;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (k) => k * k * (3 - 2 * k);
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const hexA = (h, a) => { const c = rgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + clamp(a, 0, 1).toFixed(3) + ')'; };
  const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, u = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1); return Math.hypot(px - ax - dx * u, py - ay - dy * u); };
  const angDist = (a, b) => { let d = (a - b) % TAU; if (d < 0) d += TAU; return Math.min(d, TAU - d); };
  const look8 = (dx, dy) => (Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) + 8) % 8;
  const binOf = (a) => ((Math.round((a / TAU) * NB) % NB) + NB) % NB;
  // el aviso al empezar cada ataque especial
  // (desde el 16-12-2026 matan de un golpe: «¡Escóndete o caerás!»)
  const AVISO = {
    explosion: '¡Explosión dimensional! ¡Escóndete o caerás!',
    barrido: '¡Barrido dimensional! ¡Escóndete o caerás!',
    meteoritos: '¡Lluvia de meteoritos! ¡Escóndete o caerás!',
    // (16-12-2026: el estallido final de cada transición, gjEstallido)
    estallido: '¡Va a estallar! ¡Detrás de un bloque o caerás!',
  };

  // ================= FICHA Y FASES =================
  // Lo que usa el jefe id (D.jefes; sin ficha, D.porDefecto): sus ataques y especiales, con sus números (los de cada
  // ataque, con sus ajustes encima)
  // (mas: otros ataques que se le suman al final de su lista, sin repetir: los de la búsqueda de las bolas de dragón)
  function ficha(id, mas) {
    const J = D.jefes[id] || D.porDefecto, aj = J.ajustes || {}, at = {}, es = {};
    const lista = mas ? J.ataques.concat(mas.filter((k, i) => !J.ataques.includes(k) && mas.indexOf(k) === i)) : J.ataques;
    for (const k of lista) if (D.ataques[k]) at[k] = Object.assign({}, D.ataques[k], aj[k]);
    for (const k of J.especiales) if (D.especiales[k]) es[k] = Object.assign({}, D.especiales[k], aj[k]);
    return { ataques: lista.filter((k) => at[k]), especiales: J.especiales.filter((k) => es[k]), at, es, fx: J.fx || {}, segundo: J.segundo || [], fx2: J.fx2 || {} };
  }
  // (16-12-2026) Los aspectos de sus ataques de su segundo tipo (J.segundo: los de fx2 o, si no, los de fx), con los que
  // van con cada uno (lo que deja su proyectil, lo que salpica su onda, el estallido de su orbe)
  const CON = { proyectil: ['fin'], onda: ['borde'], orbe: ['orboom', 'impacto'] };
  function fxDos(J) {
    const o = {}, fx = J.fx || {}, f2 = J.fx2 || {};
    for (const k of J.segundo || []) for (const s of [k].concat(CON[k] || [])) { const v = f2[s] || fx[s]; if (v) o[s] = v; }
    return o;
  }
  // su segundo tipo (el segundo de sus tipos, si tiene y es otro), o null
  const tipo2 = (tipos) => (tipos && tipos[1] && tipos[1] !== tipos[0] ? tipos[1] : null);
  // Los aspectos de los ataques de un jefe (vis[ataque]: { A: el aspecto, c: su clip con la rampa de su tipo, tipo }), que
  // se empiezan a hornear ya (js/pfx.js)
  function aspectos(fx, tipo) {
    const L = SS.JEFES_FX && SS.JEFES_FX.aspectos, vis = {};
    if (!L || !SS.PFX) return vis;
    for (const k in fx) { const A = L[fx[k]]; if (!A) continue; const c = SS.PFX.pre(A, tipo); if (c) vis[k] = { A, c, tipo }; }
    return vis;
  }
  // (los ataques de la búsqueda de las bolas que no tienen el suyo usan el de otro con su misma forma)
  const COMO = { zona: 'impacto', estela: 'impacto', abanico: 'rayo', linea: 'rayo' };
  // el aspecto del ataque k del jefe e, si ya está horneado entero; si no (aún se está horneando, o se vació para dejar
  // memoria y vuelve a hornearse), null: ese ataque se dibuja como antes
  const ver = (e, k) => {
    const V = e && e.gj && e.gj.vis, v = V ? V[k] || (COMO[k] && V[COMO[k]]) || null : null;
    if (!v || SS.PFX.listo(v.c)) return v;
    SS.PFX.pre(v.A, v.tipo);
    return null;
  };
  // al salir el jefe de una grieta (spawnBoss): su ficha, su paleta (la de su tipo principal) y la fase 1. Su color de
  // siempre (e.col: su aura y sus proyectiles) pasa a ser el de su tipo
  // o (13-12-2026, los jefes de la etapa 2 de la búsqueda de las bolas de dragón, varios a la vez: js/bolas.js): sin fases
  // (ni transiciones ni especiales), con todos sus ataques desde el principio, más los de o.mas, y su propio ritmo
  // (o.ritmo(): los segundos hasta el siguiente). Lo que hay en marcha (gjFx) es de todos: no se vacía al salir otro
  G.gjInit = function (e, o) {
    const pal = SS.tipoPaleta ? SS.tipoPaleta(e.tipos && e.tipos[0]) : null; if (!pal) return;
    const f = ficha(e.id, o && o.mas), t1 = e.tipos && e.tipos[0], t2 = tipo2(e.tipos), dos = t2 && f.segundo.length ? new Set(f.segundo) : null;
    // (con su segundo tipo: dos, los ataques que son de ese tipo; pal2 y vis2, su paleta y sus aspectos, con ese tipo. Los
    // de su tipo principal no hornean los aspectos de esos ataques)
    const fx1 = {}; for (const k in f.fx) if (!dos || !dos.has(k)) fx1[k] = f.fx[k];
    e.gj = { f, pal, fase: 1, umbral: o ? 0 : (e.hpMax * (D.fases - 1)) / D.fases, cd: {}, tr: null, ultimo: null, inmT: 0, spd0: e.spd, vis: aspectos(fx1, t1), tipo: t1 };
    if (dos) Object.assign(e.gj, { dos, t2, pal2: SS.tipoPaleta(t2), vis2: aspectos(fxDos(f), t2) });
    if (o) { e.gj.usa = 99; e.gj.extra = 0; e.gj.ritmo = o.ritmo; e.gj.mapa = !!o.mapa; }
    e.col = pal.color;
    if (o && this.gjFx) return;
    this.gjFx = []; this.gjMapa = null; this.gjCob = null; this.gjPil = [];
  };
  // En cuanto se sabe qué jefe viene (el portal de su grieta, el aviso del jefe del mapa), sus aspectos se van horneando
  G.gjPre = function (id) {
    const B = SS.BOSSES[id], J = D.jefes[id] || D.porDefecto; if (!B || !J.fx) return;
    const t2 = tipo2(B.tipos), dos = t2 && J.segundo ? J.segundo : [], fx1 = {};
    for (const k in J.fx) if (!dos.includes(k)) fx1[k] = J.fx[k];
    aspectos(fx1, B.tipos && B.tipos[0]);
    if (dos.length) aspectos(fxDos(J), t2); // (y los de su segundo tipo)
  };
  // ¿Sigue en pie este jefe y su combate? (el de la grieta, this.boss; o uno de los de más, jefesX). Si no, lo suyo que
  // estaba en marcha se acaba
  G.gjActivo = function (e) { return !e.dead && (this.boss === e || (!!this.jefesX && this.jefesX.indexOf(e) >= 0)); };
  // ¿No le hace nada este golpe? Mientras cambia de fase (e.inv) o si ya está al final de su tramo (la transición
  // empieza en su siguiente paso). Sale «Inmune» sobre él, como mucho cada 0,4 s
  G.gjInmune = function (e) {
    const J = e.gj; if (!J) return false;
    if (!e.inv && !(J.umbral > 0 && e.hp <= J.umbral + 1e-6)) return false;
    if (this.time > J.inmT) { J.inmT = this.time + 0.4; this.num(e.x + rand(-6, 6), e.y - e.top - 4, 'Inmune', J.pal.nucleo); }
    return true;
  };
  // el daño que de verdad le quita un golpe de dmg (sh: lo que se lleva su escudo): nunca más allá del final de su tramo
  G.gjTope = function (e, dmg, sh) {
    const u = e.gj.umbral;
    return u > 0 ? Math.min(dmg, Math.max(0, e.hp - u) + (sh || 0)) : dmg;
  };
  // Cada paso del jefe (desde updateBoss, antes que nada): mueve lo suyo y, si ha vaciado su tramo, la transición. true:
  // está en ella (o ya no es el jefe: le ha sacado de la grieta), y updateBoss no sigue
  G.gjBoss = function (e, dt) {
    const J = e.gj;
    // (lo que está en marcha se mueve una vez por paso, aunque haya varios jefes: el primero que pasa por aquí)
    if (this.gjPaso !== this.time) { this.gjPaso = this.time; this.gjTick(dt); }
    if (!this.gjActivo(e)) return true;
    if (!J.tr) {
      if (J.fase < D.fases && J.umbral > 0 && e.hp <= J.umbral + 1e-6) this.gjTransicion(e);
      else {
        // (su siguiente ataque espera a que acabe del todo el anterior suyo: nunca dos suyos a la vez. Los de otros
        // jefes no cuentan: cada uno va a lo suyo. Tampoco los remolinos, que se quedan persiguiéndote un rato, ni los
        // proyectiles ya lanzados)
        if (e.pt < 0.2 && this.gjFx.some((f) => f.e === e && !f.esp && !f.rem && !f.deco && !f.queda)) e.pt = 0.2;
        return false;
      }
    }
    this.gjTrans(e, dt);
    return true;
  };
  // lo que está en marcha (this.gjFx: cada uno con upd, que devuelve false al acabar) y los pilares, que no se atraviesan
  G.gjTick = function (dt) {
    const L = this.gjFx;
    if (L && L.length) for (let i = L.length - 1; i >= 0; i--) {
      const f = L[i]; if (!f) continue;
      f.t += dt;
      // (lo de un ataque de su segundo tipo, f.tipo, golpea con ese tipo: e.tipoGolpe, ver hurtPlayer en js/game.js)
      const e = f.tipo && f.e; if (e) e.tipoGolpe = f.tipo;
      const sigue = f.upd(this, f, dt);
      if (e) e.tipoGolpe = null;
      if (sigue === false) f.fin = true;
      if (this.gjFx !== L) return; // (un golpe le ha sacado de la grieta: todo esto ya no está)
      if (f.fin) L.splice(i, 1);
    }
    const P = this.P;
    if (this.gjPil && this.gjPil.length) for (const p of this.gjPil) {
      if (p.baja !== undefined) continue;
      const dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy) || 0.01, m = p.r + (P.r || 7);
      if (d < m) { P.x = p.x + (dx / d) * m; P.y = p.y + (dy / d) * m; }
    }
  };

  // ================= TRANSICIÓN =================
  // Ha vaciado un tramo: deja de recibir daño, se corta lo que estaba haciendo y aparece en el centro de la arena; la
  // grieta mira qué tapa (y levanta pilares si hace falta) y sale el aviso del ataque que viene
  G.gjTransicion = function (e) {
    const J = e.gj, W = this.world, o = W.origin || { x: 0, y: 0 };
    const esp = J.f.especiales[J.fase - 1] || J.f.especiales[0] || 'explosion';
    J.tr = { etapa: 'ida', t: 0, esp, E: J.f.es[esp] || D.especiales[esp], par: [], pt: 0, fx: null };
    e.inv = true; e.hp = Math.max(e.hp, Math.min(e.hpMax, J.umbral));
    e.act = null; e.pat = null; e.patT = 0; e.dashT = 0; e.push = null; e.stunT = 0; e.flash = 0; e.an = 'idle'; e.wt = 0;
    this.gjCancela(e);
    // se desvanece donde estaba y aparece en el centro
    this.addFx({ type: 'smoke', x: e.x, y: e.y - 20, life: 0.6, size: 1.8 });
    e.x = o.x; e.y = o.y;
    this.addFx({ type: 'smoke', x: e.x, y: e.y - 20, life: 0.6, size: 1.8 });
    this.addFx({ type: 'ring', x: e.x, y: e.y - e.body, r0: 8, r1: 70, c: J.pal.claro, life: 0.45 });
    this.gjRefugios(e);
    this.banner(AVISO[esp] || AVISO.explosion, J.pal.claro, 2.6);
    this.cfg.ui.bossBar(e);
    this.cam.shake = Math.max(this.cam.shake, 5);
    SS.Audio && SS.Audio.sfx('rift');
  };
  // lo de sus ataques normales que seguía en marcha se acaba (sus proyectiles, con un destello)
  G.gjCancela = function (e) {
    const pal = e.gj.pal;
    this.eproj = this.eproj.filter((q) => { if (q.gj) this.addFx({ type: 'ring', x: q.x, y: q.y, r0: 2, r1: 10, c: pal.claro, life: 0.25 }); return !q.gj; });
    this.gjFx = (this.gjFx || []).filter((f) => f.esp);
  };
  // la transición, paso a paso: ida (aparece en el centro) → carga (2 s juntando energía; la zona en peligro y las
  // sombras se van viendo) → ataque (hasta que acaba el especial) → pausa → fase siguiente
  G.gjTrans = function (e, dt) {
    const J = e.gj, R = J.tr, T = D.trans, P = this.P;
    R.t += dt;
    e.look = look8(P.x - e.x, P.y - e.y); e.face = P.x > e.x ? 1 : -1;
    if (e.act) { e.act.t += dt; if (e.act.t >= e.act.dur) e.act = null; } // (su animación de ataque, al lanzar el especial)
    // la energía que junta: chispas que van hacia él desde alrededor
    for (let i = R.par.length - 1; i >= 0; i--) { const p = R.par[i]; p.d -= p.v * dt; if (p.d < 6) R.par.splice(i, 1); }
    if (R.etapa === 'ida') {
      if (R.t >= T.ida) { R.etapa = 'carga'; R.t = 0; this.gjPrevia(e); SS.Audio && SS.Audio.sfx('warn'); }
    } else if (R.etapa === 'carga') {
      R.pt -= dt;
      while (R.pt <= 0) { R.pt += 0.025; R.par.push({ a: rand(0, TAU), d: rand(50, 110), v: rand(70, 140), c: Math.random() < 0.5 }); }
      if (R.t >= T.carga) { R.etapa = 'ataque'; R.t = 0; R.par.length = 0; this.gjEspecial(e); }
    } else if (R.etapa === 'ataque') {
      if (!R.fx || R.fx.fin) {
        // (16-12-2026: y después, el estallido final; sin él, la pausa)
        if (D.estallido) { R.etapa = 'estalla'; R.t = 0; R.boom = null; this.banner(AVISO.estallido, J.pal.claro, D.estallido.aviso + 0.6); SS.Audio && SS.Audio.sfx('warn'); }
        else { R.etapa = 'pausa'; R.t = 0; }
      }
    } else if (R.etapa === 'estalla') {
      // junta energía (más deprisa que en la carga) y, a los aviso s, estalla; cuando la onda ha barrido la arena, la pausa
      if (!R.boom) {
        R.pt -= dt;
        while (R.pt <= 0) { R.pt += 0.015; R.par.push({ a: rand(0, TAU), d: rand(60, 130), v: rand(110, 200), c: Math.random() < 0.5 }); }
        if (R.t >= D.estallido.aviso) { R.par.length = 0; R.boom = this.gjEstallido(e, D.estallido); }
      } else if (R.boom.fin) { R.etapa = 'pausa'; R.t = 0; }
    } else if (R.t >= T.pausa) this.gjSigueFase(e);
  };
  // al empezar la carga: hacia dónde saldrán los rayos del barrido (entre ti y el primero, medio hueco) y las marcas de
  // la primera oleada de meteoritos, que caen justo al acabar la carga
  G.gjPrevia = function (e) {
    const R = e.gj.tr;
    if (R.esp === 'barrido') { R.a0 = Math.atan2(this.P.y - e.y, this.P.x - e.x) + Math.PI / R.E.rayos; R.dir = Math.random() < 0.5 ? 1 : -1; }
    if (R.esp === 'meteoritos') R.fx = this.gjMeteoritos(e, R.E, -(D.trans.carga - R.E.aviso));
  };
  G.gjEspecial = function (e) {
    const R = e.gj.tr;
    if (R.esp === 'explosion') R.fx = this.gjExplosion(e, R.E);
    else if (R.esp === 'barrido') R.fx = this.gjBarrido(e, R.E, R.a0, R.dir);
    const a = e.set && e.set.anims && e.set.anims.punch;
    e.act = { t: 0, ht: 1e9, dur: a ? a.dur : 0.6, fired: true };
    this.cam.shake = Math.max(this.cam.shake, 8);
    SS.Audio && SS.Audio.sfx(R.esp === 'meteoritos' ? 'rumble' : 'boom');
  };
  // acabada la transición: la fase siguiente (algo más rápido y con más ataques), vuelve a recibir daño y los pilares
  // se hunden
  G.gjSigueFase = function (e) {
    const J = e.gj;
    J.fase = Math.min(D.fases, J.fase + 1); J.umbral = (e.hpMax * (D.fases - J.fase)) / D.fases; J.tr = null;
    e.inv = false; e.act = null; e.pat = null; e.patT = 0; e.spd = J.spd0 * (D.vel[J.fase - 1] || 1); e.pt = 0.9;
    this.gjQuitaRefugios(); this.gjMapa = null; this.gjCob = null;
    this.gjFx = this.gjFx.filter((f) => !f.esp);
    this.banner(J.fase >= 3 ? '¡Fase 3!' : '¡Fase 2!', J.pal.claro, 1.4);
    this.addFx({ type: 'ring', x: e.x, y: e.y - e.body, r0: 10, r1: 110, c: J.pal.claro, life: 0.5 });
    this.cfg.ui.bossBar(e);
  };
  // al ganar o salir de la grieta: nada de esto sigue (los pilares, fuera ya)
  G.gjFin = function () {
    this.gjFx = []; this.gjMapa = null; this.gjCob = null;
    for (const p of this.gjPil || []) p.life = p.t;
    this.gjPil = []; this.world.pilares = [];
  };

  // ================= COBERTURA =================
  // El mapa de lo que se ve desde (cx, cy) en la arena (o: su centro; b: la mitad de su lado): por cada dirección, edge,
  // a qué distancia está el borde de la arena, y depth, a qué distancia lo tapa algo (o el borde). cajas: [x0, y0, x1, y1]
  // de lo que tapa (los elementos y las casillas de los muros); circ: {x, y, r} (los pilares). vx, vy: el contorno de la
  // zona que ve (la zona en peligro), para dibujarla; sombra[i]: si en esa dirección algo tapa antes del borde
  function mapaDe(cx, cy, o, b, cajas, circ) {
    const depth = new Float32Array(NB), edge = new Float32Array(NB), cs = new Float32Array(NB), sn = new Float32Array(NB);
    for (let i = 0; i < NB; i++) {
      const a = (i / NB) * TAU, c = Math.cos(a), s = Math.sin(a); cs[i] = c; sn[i] = s;
      const tx = c > 1e-9 ? (o.x + b - cx) / c : c < -1e-9 ? (o.x - b - cx) / c : Infinity;
      const ty = s > 1e-9 ? (o.y + b - cy) / s : s < -1e-9 ? (o.y - b - cy) / s : Infinity;
      edge[i] = depth[i] = Math.max(0, Math.min(tx, ty));
    }
    const each = (am, sp, fn) => { const i0 = Math.floor(((am - sp) / TAU) * NB), i1 = Math.ceil(((am + sp) / TAU) * NB); for (let k = i0; k <= i1; k++) fn(((k % NB) + NB) % NB); };
    for (const q of cajas) {
      const [x0, y0, x1, y1] = q;
      if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) continue;
      const am = Math.atan2((y0 + y1) / 2 - cy, (x0 + x1) / 2 - cx);
      let sp = 0; for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) sp = Math.max(sp, angDist(Math.atan2(y - cy, x - cx), am));
      each(am, sp, (i) => {
        // (por dónde entra el rayo de esa dirección en la caja: método de las franjas)
        const dx = cs[i], dy = sn[i]; let t0 = 0, t1 = Infinity;
        if (Math.abs(dx) < 1e-9) { if (cx < x0 || cx > x1) return; } else { let a = (x0 - cx) / dx, c = (x1 - cx) / dx; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); }
        if (Math.abs(dy) < 1e-9) { if (cy < y0 || cy > y1) return; } else { let a = (y0 - cy) / dy, c = (y1 - cy) / dy; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); }
        if (t1 >= t0 && t0 > 0 && t0 < depth[i]) depth[i] = t0;
      });
    }
    for (const c of circ) {
      const dx = c.x - cx, dy = c.y - cy, d = Math.hypot(dx, dy); if (d <= c.r) continue;
      each(Math.atan2(dy, dx), Math.asin(c.r / d), (i) => {
        const pr = dx * cs[i] + dy * sn[i], pp = d * d - pr * pr; if (pr <= 0 || pp > c.r * c.r) return;
        const t = pr - Math.sqrt(c.r * c.r - pp); if (t > 0 && t < depth[i]) depth[i] = t;
      });
    }
    const vx = new Float32Array(NB), vy = new Float32Array(NB), sombra = new Uint8Array(NB);
    let rmax = 0;
    for (let i = 0; i < NB; i++) { const d = Math.min(depth[i], edge[i]); vx[i] = cx + cs[i] * d; vy[i] = cy + sn[i] * d; sombra[i] = depth[i] < edge[i] - 1 ? 1 : 0; rmax = Math.max(rmax, edge[i]); }
    return { x: cx, y: cy, depth, edge, vx, vy, sombra, rmax };
  }
  const seguroEn = (M, x, y) => Math.hypot(x - M.x, y - M.y) > M.depth[binOf(Math.atan2(y - M.y, x - M.x))] + 1.5;
  // ¿Está (x, y) a salvo de lo que sale del jefe en esta transición (en la sombra de algo)?
  G.gjSeguro = function (x, y) { const M = this.gjMapa; return !!M && seguroEn(M, x, y); };
  // ¿Tapa algo el camino de (x1, y1) a (x2, y2)? Los muros (vista) y, en la transición, los elementos y los pilares
  G.gjTapado = function (x1, y1, x2, y2) {
    if (!this.vista(x1, y1, x2, y2)) return true;
    const C = this.gjCob; if (!C) return false;
    const dx = x2 - x1, dy = y2 - y1;
    for (const [a, b, c, d] of C.cajas) {
      let t0 = 0, t1 = 1;
      if (Math.abs(dx) < 1e-9) { if (x1 < a || x1 > c) continue; } else { let p = (a - x1) / dx, q = (c - x1) / dx; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); }
      if (Math.abs(dy) < 1e-9) { if (y1 < b || y1 > d) continue; } else { let p = (b - y1) / dy, q = (d - y1) / dy; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); }
      if (t1 >= t0) return true;
    }
    for (const c of C.circ) if (segDist(c.x, c.y, x1, y1, x2, y2) < c.r) return true;
    return false;
  };
  // Al empezar la transición (el jefe ya en el centro): lo que tapa en la arena, los pilares que hacen falta y el mapa
  // Lo que tapa de la arena (los elementos grandes que no se rompen: los árboles y las rocas): sus cajas, las estrechas
  // (los troncos) con al menos R.ancho de ancho. cosas (si se da): donde está cada uno
  function tapanDe(W, cosas) {
    const o = W.origin || { x: 0, y: 0 }, b = W.bound || 328, R = D.refugio, cajas = [];
    for (const p of W.propsIn(o.x - b, o.y - b, o.x + b, o.y + b, [])) {
      if (!p.boxes || p.def.flat || p.def.brk || Math.abs(p.x - o.x) >= b || Math.abs(p.y - o.y) >= b) continue;
      for (const q of p.boxes) {
        let [x0, y0, x1, y1] = q;
        if (x1 - x0 < R.ancho) { const m = (x0 + x1) / 2; x0 = m - R.ancho / 2; x1 = m + R.ancho / 2; }
        cajas.push([x0, y0, x1, y1]);
      }
      if (cosas) cosas.push({ x: p.x, y: p.y });
    }
    return cajas;
  }
  // (17-12-2026, Sergio: «cuando estás en la grieta los árboles y la piedra también tienen que parar tus ataques al igual
  // que hacen los pilares»): al entrar en la grieta, lo que tapa de su arena (las mismas cajas que tapan de los especiales)
  // para todos los ataques, como un muro: world.tapan (Game.enterRift; ver solidAt en js/world.js)
  G.gjTapan = function (W) { return tapanDe(W); };
  G.gjRefugios = function (e) {
    const W = this.world, o = W.origin || { x: 0, y: 0 }, b = W.bound || 328, R = D.refugio, P = this.P, cx = e.x, cy = e.y;
    const dentro = (x, y, m) => Math.abs(x - o.x) < b - m && Math.abs(y - o.y) < b - m;
    // 1) lo que ya hay: los elementos grandes que no se rompen (su caja; las pequeñas, al menos R.ancho) y los muros
    const cosas = [], cajas = tapanDe(W, cosas);
    const TC = (SS.WorldConst && SS.WorldConst.TC) || 4;
    for (let j = Math.floor((o.y - b) / TC); j < Math.ceil((o.y + b) / TC); j++) for (let i = Math.floor((o.x - b) / TC); i < Math.ceil((o.x + b) / TC); i++) {
      if (!W.highCell(i, j)) continue;
      cajas.push([i * TC, j * TC, (i + 1) * TC, (j + 1) * TC]); cosas.push({ x: i * TC + TC / 2, y: j * TC + TC / 2 });
    }
    const M0 = mapaDe(cx, cy, o, b, cajas, []), pil = [];
    const libre = (x, y) => dentro(x, y, R.borde) && !W.blocked(x, y, R.r + 4) && Math.hypot(x - cx, y - cy) >= R.dist[0] - 10 && Math.hypot(x - P.x, y - P.y) > R.r + (P.r || 7) + 14 && pil.every((q) => Math.hypot(q.x - x, q.y - y) >= R.sep);
    // 2) ¿tiene algún refugio a su alcance (lo que haría de camino en la transición, R.alcanza de ello)? Si no, uno cerca:
    //    donde la sombra que deja quede a unos R.cerca[0] px de él (tiene que moverse, pero llega)
    const reach = clamp(this.S.spd * (D.trans.ida + D.trans.carga) * R.alcanza, 50, 150);
    let cerca = false;
    for (let d = 0; d <= reach && !cerca; d += 10) for (let k = 0; k < (d ? 16 : 1); k++) {
      const a = (k / 16) * TAU, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
      if (dentro(x, y, 8) && !W.blocked(x, y, 5) && seguroEn(M0, x, y)) { cerca = true; break; }
    }
    if (!cerca) {
      let best = null, bs = Infinity;
      for (let k = 0; k < 24; k++) for (const d of [R.cerca[0], (R.cerca[0] + R.cerca[1]) / 2, R.cerca[1]]) {
        const a = (k / 24) * TAU, x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
        if (!libre(x, y)) continue;
        const dc = Math.hypot(x - cx, y - cy), sx = x + ((x - cx) / dc) * (R.r + 14), sy = y + ((y - cy) / dc) * (R.r + 14);
        if (!dentro(sx, sy, 10) || W.blocked(sx, sy, 6)) continue;
        const s = Math.abs(Math.hypot(sx - P.x, sy - P.y) - R.cerca[0]) + rand(0, 10);
        if (s < bs) { bs = s; best = { x, y }; }
      }
      if (best) pil.push(best);
    }
    // 3) cada cuarto de la arena (visto desde el jefe: derecha, abajo, izquierda, arriba), con algo que tape
    for (let q = 0; q < 4 && pil.length < R.max; q++) {
      const am = (q / 4) * TAU;
      const hay = cosas.concat(pil).some((c) => Math.hypot(c.x - cx, c.y - cy) > 60 && angDist(Math.atan2(c.y - cy, c.x - cx), am) <= Math.PI / 4);
      if (hay) continue;
      for (let k = 0; k < 40; k++) { const a = am + rand(-0.6, 0.6), d = rand(R.dist[0], R.dist[1]), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; if (libre(x, y)) { pil.push({ x, y }); break; } }
    }
    // 4) los pilares (con su altura: se dibujan por orden con los personajes, ver dibujaPilar) y el mapa con ellos
    this.gjPil = pil.map((p) => {
      this.addFx({ type: 'smoke', x: p.x, y: p.y - 6, life: 0.5, size: 1.1 });
      return this.addFx({ type: 'gjPilar', x: Math.round(p.x), y: Math.round(p.y), r: R.r, life: 1e9, ysort: true, draw: dibujaPilar });
    });
    // (17-12-2026, Sergio: «los bloques que aparecen para protegerte también deben parar tus propios ataques»: en pie,
    // paran todos los ataques, los tuyos también, como un muro: world.pilares, ver solidAt en js/world.js)
    W.pilares = this.gjPil.slice();
    this.gjCob = { cajas, circ: this.gjPil.map((p) => ({ x: p.x, y: p.y, r: p.r })) };
    this.gjMapa = mapaDe(cx, cy, o, b, cajas, this.gjCob.circ);
    if (pil.length) SS.Audio && SS.Audio.sfx('rumble');
  };
  // al acabar la transición, los pilares se hunden (R.baja s) y se quitan solos (sus efectos acaban)
  G.gjQuitaRefugios = function () {
    for (const p of this.gjPil || []) { if (p.baja !== undefined) continue; p.baja = p.t; p.life = p.t + D.refugio.baja; this.addFx({ type: 'smoke', x: p.x, y: p.y - 10, life: 0.6, size: 1.2 }); }
    this.gjPil = []; this.world.pilares = []; // (al hundirse ya no paran nada)
  };

  // ================= ATAQUES ESPECIALES =================
  // El golpe de un ataque especial (E) al jugador: con E.mata (desde el 16-12-2026), mortal (como el mordisco de
  // Shenlong; en la grieta, caer es salir expulsado); si no, E.dmg × el daño del jefe. true si le ha llegado (no era
  // invulnerable): lo que le ha dado ya no vuelve a probar
  G.gjEspGolpe = function (e, E) {
    const P = this.P; if (P.inv > 0 || P.warp || P.hp <= 0) return false;
    if (E.mata) this.hurtPlayer(0, e, true); else this.hurtPlayer(e.dmg * E.dmg, e);
    return true;
  };
  // A. Explosión dimensional: frentes concéntricos que salen del jefe y cubren la arena; solo pasan por la zona que ve
  // (se dibujan recortados por ella). Le da al jugador el primero, al pasar por donde está, si no está a cubierto. Al
  // pasar por un pilar, un chispazo
  G.gjExplosion = function (e, E) {
    const M = this.gjMapa, pal = e.gj.pal, ox = e.x, oy = e.y, lim = M.rmax + E.grosor;
    const tocan = (this.gjPil || []).map((p) => ({ x: p.x, y: p.y, d: Math.hypot(p.x - ox, p.y - oy) - p.r }));
    const f = {
      e, pal, esp: true, t: 0, rp: 0, golpe: false,
      upd(G, f) {
        const P = G.P, d = Math.hypot(P.x - ox, P.y - oy), r = E.vel * f.t;
        // (el frente que pasa por donde está: el primero o, si matan, cualquiera de ellos)
        const pasa = (i) => { const a = r - E.vel * i * E.cada, b = f.rp - E.vel * i * E.cada; return a > 0 && d >= b - E.grosor / 2 - 4 && d <= a + E.grosor / 2 + 4; };
        let en = pasa(0); if (E.mata) for (let i = 1; i < E.ondas && !en; i++) en = pasa(i);
        if (!f.golpe && en && !G.gjSeguro(P.x, P.y)) { f.golpe = G.gjEspGolpe(e, E); if (!G.gjActivo(e)) return false; }
        for (const q of tocan) if (!q.ok && r >= q.d) { q.ok = true; G.choque(q.x, q.y - 10, pal.claro); }
        f.rp = r;
        return E.vel * (f.t - (E.ondas - 1) * E.cada) < lim;
      },
      suelo(G, ctx, f, cx, cy) {
        G.gjClip(ctx, cx, cy, () => {
          for (let i = E.ondas - 1; i >= 0; i--) { const r = E.vel * (f.t - i * E.cada); if (r > 0 && r < lim) anillo(ctx, ox - cx, oy - cy, r, E.grosor * (i ? 0.55 : 1), pal, i ? 0.55 : 1, 0, TAU); }
        });
      },
    };
    this.gjFx.push(f);
    this.addFx({ type: 'ring', x: ox, y: oy - e.body, r0: 10, r1: 60, c: pal.nucleo, life: 0.35 });
    // (con aspecto: lo suyo, en grande, a sus pies, con su golpe justo al salir la primera onda)
    const v = ver(e, 'explosion'); if (v) this.gjVe(v, ox, oy + 2, { t0: golpeDe(v), esc: 1.7 });
    return f;
  };
  // Estallido final (16-12-2026, a petición de Sergio; D.estallido): después del especial de cada transición, una sola
  // onda, rápida y gruesa, que sale del jefe y barre la arena. Solo pasa por lo que ve (recortada por la zona en
  // peligro, como la explosión): a cubierto, nada; si no, con mata, caes. Al salir, un destello de la zona en peligro
  // entera y la pantalla tiembla
  G.gjEstallido = function (e, E) {
    const M = this.gjMapa, pal = e.gj.pal, ox = e.x, oy = e.y, lim = (M ? M.rmax : 500) + E.grosor;
    const W = this.world, o = W.origin || { x: 0, y: 0 }, b = W.bound || 328, FL = 0.4;
    const tocan = (this.gjPil || []).map((p) => ({ x: p.x, y: p.y, d: Math.hypot(p.x - ox, p.y - oy) - p.r }));
    const f = {
      e, pal, esp: true, t: 0, rp: 0, golpe: false,
      upd(G, f) {
        const P = G.P, d = Math.hypot(P.x - ox, P.y - oy), r = E.vel * f.t;
        if (!f.golpe && r < lim && d >= f.rp - E.grosor / 2 - 4 && d <= r + E.grosor / 2 + 4 && !G.gjSeguro(P.x, P.y)) { f.golpe = G.gjEspGolpe(e, E); if (!G.gjActivo(e)) return false; }
        for (const q of tocan) if (!q.ok && r >= q.d) { q.ok = true; G.choque(q.x, q.y - 10, pal.claro); }
        f.rp = r;
        return r < lim || f.t < FL;
      },
      suelo(G, ctx, f, cx, cy) {
        const r = E.vel * f.t, fl = clamp(1 - f.t / FL, 0, 1);
        G.gjClip(ctx, cx, cy, () => {
          // (el destello: toda la zona en peligro, muy clara, que se apaga enseguida)
          if (fl > 0) { ctx.fillStyle = hexA(pal.nucleo, 0.55 * fl * fl); ctx.fillRect(o.x - b - cx, o.y - b - cy, 2 * b, 2 * b); }
          // (lo ya barrido, aún brillando detrás de la onda)
          if (r < lim) {
            const g = ctx.createRadialGradient(ox - cx, oy - cy, Math.max(0, r - 140), ox - cx, oy - cy, r);
            g.addColorStop(0, hexA(pal.vivo, 0)); g.addColorStop(1, hexA(pal.vivo, 0.4));
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox - cx, oy - cy, r, 0, TAU); ctx.fill();
            anillo(ctx, ox - cx, oy - cy, r, E.grosor, pal, 1, 0, TAU);
          }
        });
      },
    };
    this.gjFx.push(f);
    this.addFx({ type: 'ring', x: ox, y: oy - e.body, r0: 12, r1: 90, c: pal.nucleo, life: 0.4 });
    const v = ver(e, 'explosion'); if (v) this.gjVe(v, ox, oy + 2, { t0: golpeDe(v), esc: 2.2 });
    const a = e.set && e.set.anims && e.set.anims.punch;
    e.act = { t: 0, ht: 1e9, dur: a ? a.dur : 0.6, fired: true };
    this.cam.shake = Math.max(this.cam.shake, 14);
    SS.Audio && SS.Audio.sfx('boom');
    return f;
  };
  // B. Barrido dimensional: rayos repartidos alrededor del jefe que giran; cada uno llega hasta lo primero que tapa en su
  // dirección (con chispas ahí). Cada rayo le da una vez como mucho
  G.gjBarrido = function (e, E, a0, dir) {
    const M = this.gjMapa, pal = e.gj.pal, ox = e.x, oy = e.y, v = ver(e, 'barrido');
    const ang = (t, i) => a0 + (i * TAU) / E.rayos + dir * E.giro * ease(clamp(t / E.dura, 0, 1));
    const largo = (t, a) => { const b = binOf(a); return Math.min(M.depth[b], M.edge[b]) * clamp(t / E.crece, 0, 1); };
    const f = {
      e, pal, esp: true, t: 0, golpes: [], chT: 0,
      upd(G, f, dt) {
        const P = G.P, seg = G.gjSeguro(P.x, P.y);
        f.chT -= dt; const ch = f.chT <= 0; if (ch) f.chT = 0.09;
        if (f.t < E.dura) for (let i = 0; i < E.rayos; i++) {
          const a = ang(f.t, i), L = largo(f.t, a), x2 = ox + Math.cos(a) * L, y2 = oy + Math.sin(a) * L;
          if (!f.golpes[i] && !seg && segDist(P.x, P.y, ox, oy, x2, y2) < E.ancho / 2 + 4) { f.golpes[i] = G.gjEspGolpe(e, E); if (!G.gjActivo(e)) return false; }
          const b = binOf(a); if (ch && M.sombra[b] && L >= M.depth[b] - 1) G.choque(x2, y2, pal.claro);
        }
        return f.t < E.dura + 0.3;
      },
      suelo(G, ctx, f, cx, cy) {
        if (v) return;
        const al = f.t > E.dura ? 1 - (f.t - E.dura) / 0.3 : 1;
        for (let i = 0; i < E.rayos; i++) { const a = ang(Math.min(f.t, E.dura), i), L = largo(f.t, a); haz(ctx, ox - cx, oy - cy, ox + Math.cos(a) * L - cx, oy + Math.sin(a) * L - cy, E.ancho, pal, al, G.realTime); }
      },
      // (con aspecto: sus rayos, el suyo, a la altura del pecho)
      aire: v ? (G, ctx, f, cx, cy) => {
        const al = f.t > E.dura ? clamp(1 - (f.t - E.dura) / 0.3, 0, 1) : 1;
        for (let i = 0; i < E.rayos; i++) { const a = ang(Math.min(f.t, E.dura), i), L = largo(f.t, a); rayoVe(G, ctx, v, f.t, ox - cx, oy - 8 - cy, ox + Math.cos(a) * L - cx, oy + Math.sin(a) * L - 8 - cy, al); }
      } : null,
    };
    this.gjFx.push(f);
    return f;
  };
  // C. Lluvia de meteoritos: oleadas de marcas por toda la arena (y algunas donde estás); en cada una cae un meteorito
  // y explota. Los que irían a la sombra de algo chocan con él (caen delante: desde el jefe, lo que hay detrás queda a
  // salvo), y la explosión no pasa a través de lo que tapa (gjTapado). t0: su reloj al crearse (empieza en la carga)
  G.gjMeteoritos = function (e, E, t0) {
    const pal = e.gj.pal, W = this.world, o = W.origin || { x: 0, y: 0 }, b = W.bound || 328, ox = e.x, oy = e.y, v = ver(e, 'meteoritos');
    const f = {
      e, pal, esp: true, t: t0, met: [], ola: 0,
      upd(G, f) {
        const M = G.gjMapa;
        while (M && f.ola < E.oleadas && f.t >= f.ola * E.cada) {
          const P = G.P, at = f.ola * E.cada + E.aviso;
          const add = (x, y) => {
            const a = Math.atan2(y - oy, x - ox), bn = binOf(a); let d = Math.hypot(x - ox, y - oy), tope = false;
            if (d < 40) return;
            if (d > M.depth[bn] + 1) { d = Math.max(30, M.depth[bn] - 8); tope = true; }
            x = ox + Math.cos(a) * d; y = oy + Math.sin(a) * d;
            if (f.met.some((m) => m.at === at && Math.hypot(m.x - x, m.y - y) < E.r * 0.9)) return;
            f.met.push({ x, y, at, tope, ux: Math.cos(a), av: { type: 'circle', x, y, r: E.r, col: pal.vivo } });
          };
          for (let i = 0; i < E.apuntados; i++) add(P.x + rand(-30, 30) * (i ? 1 : 0.3), P.y + rand(-30, 30) * (i ? 1 : 0.3));
          for (let i = 0; i < E.n; i++) add(o.x + rand(-b + 16, b - 16), o.y + rand(-b + 16, b - 16));
          f.ola++;
        }
        let quedan = f.ola < E.oleadas;
        for (const m of f.met) {
          if (m.hecho) continue;
          // (con aspecto: lo suyo cae en la marca, desde el lado del jefe, con su golpe justo al estallar)
          sale(G, v, m, f.t, m.at, { flip: m.ux < 0 });
          if (f.t >= m.at) { m.hecho = true; G.gjBoom(e, m.x, m.y, E.r, E.dmg, 'cob', !!v, E.mata ? E : null, m.ve); if (!G.gjActivo(e)) return false; if (m.tope) G.choque(m.x, m.y - 6, pal.claro); }
          else quedan = true;
        }
        return quedan;
      },
      suelo(G, ctx, f, cx, cy) { for (const m of f.met) if (!m.hecho && f.t >= m.at - E.aviso) { m.av.t = m.at - f.t; m.av.tMax = E.aviso; G.drawTele(ctx, m.av, cx, cy); } },
      // (cayendo en sus últimos E.cae s: desde arriba y desde el lado del jefe)
      aire: v ? null : (G, ctx, f, cx, cy) => { for (const m of f.met) if (!m.hecho && f.t >= m.at - E.cae) { const k = clamp(1 - (m.at - f.t) / E.cae, 0, 1); meteoro(ctx, m.x - m.ux * 70 * (1 - k) - cx, m.y - 150 * (1 - k) - cy, m.ux * 70, 150, 6, pal); } },
    };
    this.gjFx.push(f);
    return f;
  };

  // ================= ATAQUES NORMALES =================
  // Uno de los suyos (desde bossPattern, en el fotograma de golpe de su animación de ataque): al azar entre los de su
  // fase que no están recargándose (y no el mismo de la última vez, si hay otro); mientras dura, quieto (e.pat)
  G.gjAtaque = function (e) {
    const J = e.gj; if (!J || J.tr || e.inv) return;
    const at = J.f.at, rem = this.gjFx.filter((f) => f.rem).length;
    // (el zarpazo, solo si estás cerca; los charcos, como mucho los suyos de una vez)
    const P = this.P, dP = Math.hypot(P.x - e.x, P.y - e.y), charcos = this.gjFx.filter((f) => f.charco && f.e === e).length;
    const lista = J.f.ataques.slice(0, J.usa || D.usa[J.fase - 1] || 99).filter((k) => !(k === 'remolino' && rem >= at.remolino.max) && !(k === 'zarpazo' && dP > e.r + at.zarpazo.cerca) && !(k === 'charco' && charcos));
    if (!lista.length) return;
    let ok = lista.filter((k) => (J.cd[k] || 0) <= this.time && k !== J.ultimo);
    if (!ok.length) ok = lista.filter((k) => (J.cd[k] || 0) <= this.time);
    if (!ok.length) { const m = Math.min(...lista.map((k) => J.cd[k] || 0)); ok = lista.filter((k) => (J.cd[k] || 0) === m); }
    const id = ok[Math.floor(Math.random() * ok.length)], A = at[id], x = J.extra !== undefined ? J.extra : D.extra[J.fase - 1] || 0;
    // (16-12-2026, un ataque de su segundo tipo, J.dos: mientras se prepara, su paleta, sus aspectos y su tipo son los de
    // ese tipo, y lo que deja en marcha golpea con él: f.tipo, ver gjTick)
    const dos = !!(J.dos && J.dos.has(id)), p0 = J.pal, v0 = J.vis, t0 = J.tipo;
    if (dos) { J.pal = J.pal2; J.vis = J.vis2; J.tipo = J.t2; }
    let r = null;
    try { r = crea(this, e, id, A, x, rem); } finally { J.pal = p0; J.vis = v0; J.tipo = t0; }
    const fs = r && r.f ? [].concat(r.f).filter(Boolean) : [];
    if (!fs.length) { J.cd[id] = this.time + 1; e.pt = 0.3; return; } // (no ha podido: p. ej. la estela, con un muro delante)
    for (const f of fs) { if (dos) f.tipo = J.t2; this.gjFx.push(f); }
    J.cd[id] = this.time + A.cd; J.ultimo = id;
    e.pat = 'gj'; e.patT = r.ocupa;
    e.pt = (J.ritmo ? J.ritmo(e) : D.ritmo[J.fase - 1] || 2) * rand(0.85, 1.15);
    SS.Audio && SS.Audio.sfx('cast');
  };
  // El ataque id (con sus números A y los extra x de su fase): { f: lo que se pone en marcha (uno o varios), ocupa: lo que
  // se queda quieto lanzándolo }, o null si no ha podido. rem: los remolinos que ya hay
  function crea(G, e, id, A, x, rem) {
    let f = null, ocupa = 0.4;
    // (A.fn: otro con la forma de uno de estos, p. ej. la zona, un impacto grande)
    switch (A.fn || id) {
      case 'proyectil': f = proyectil(e, A, A.n + x); ocupa = A.aviso + (A.n + x) * A.cada; break;
      case 'impacto': f = impacto(G, e, A, A.n + x); ocupa = 0.45; break;
      case 'rayo': f = rayo(G, e, A); ocupa = A.aviso + A.dura; break;
      case 'onda': f = onda(G, e, A); ocupa = A.aviso + A.dura * 0.4; break;
      case 'descargas': f = descargas(G, e, A, A.n + x); ocupa = 0.5; break;
      case 'pinchos': f = pinchos(G, e, A, A.n + 2 * x); ocupa = 0.4; break;
      // (desde el 16-12-2026, varios de cada vez: los de A.n y los extra de su fase, sin pasar de A.max entre todos)
      case 'remolino': { const n = Math.max(1, Math.min(A.n + x, A.max - rem)); f = []; for (let i = 0; i < n; i++) f.push(remolino(G, e, A, i, n)); ocupa = A.aviso; break; }
      case 'anillos': f = anillos(G, e, A, A.n + x); ocupa = A.aviso + (A.n + x - 1) * A.cada; break;
      // (13-12-2026, para los jefes de la búsqueda de las bolas de dragón: abanico de rayos, línea que cruza y estela)
      case 'abanico': f = abanico(G, e, A); ocupa = A.aviso + A.dura; break;
      case 'linea': f = linea(G, e, A); ocupa = 0.5; break;
      case 'estela': f = estela(G, e, A); ocupa = 0.4; break;
      // (15-12-2026, con los efectos de pixelfx: aliento, sismo, charco, zarpazo y orbe)
      case 'aliento': f = aliento(G, e, A); ocupa = A.aviso + A.dura; break;
      case 'sismo': f = sismo(G, e, A); ocupa = A.aviso + 0.2; break;
      case 'charco': f = charco(G, e, A, A.n + x); ocupa = 0.5; break;
      case 'zarpazo': f = zarpazo(G, e, A); ocupa = A.aviso + 0.35; break;
      case 'orbe': f = orbe(G, e, A); ocupa = A.aviso + 0.2; break;
      // (16-12-2026, de los vídeos de Sergio: embestida, sombras, espiral, cadenas, muralla y medialuna)
      case 'embestida': { const n = A.n + Math.ceil(x / 2); f = embestida(G, e, A, n); ocupa = A.aviso + A.dura + (n - 1) * (A.espera + A.aviso * 0.7 + A.dura) + 0.15; break; }
      case 'sombras': f = sombras(G, e, A, A.n + x); ocupa = 0.5; break;
      case 'espiral': f = espiral(G, e, A, A.brazos + x); ocupa = A.aviso + A.dura; break;
      case 'cadenas': f = cadenas(G, e, A, A.n + x); ocupa = 0.5; break;
      case 'muralla': f = muralla(G, e, A, A.n + Math.ceil(x / 2)); ocupa = 0.5; break;
      case 'medialuna': f = medialuna(G, e, A, A.n + x); ocupa = A.aviso + 0.2; break;
    }
    return f ? { f, ocupa } : null;
  }
  // una explosión en (x, y) de radio r: le da si está dentro y nada la tapa (tapa: 'cob', los muros, los elementos y los
  // pilares, gjTapado; true, solo los muros, como las de siempre; false, nada); k × el daño del jefe
  // (sin: sin su dibujo de siempre, porque ya se ve el del aspecto del ataque; esp: el de un ataque especial que mata,
  // gjEspGolpe)
  // (ve: su aspecto, el adorno de pixelfx que estalla ahí; mientras se ve (o, sin él, los 0,45 s de dibujaBoom), lo que
  // queda sigue haciendo daño: queda. No en los especiales de fase, esp, que ya son mortales)
  G.gjBoom = function (e, x, y, r, k, tapa, sin, esp, ve) {
    if (!this.gjActivo(e)) return;
    const P = this.P, pal = e.gj.pal;
    if (!sin) this.gjFx.push({ e, pal, t: 0, x, y, r, upd: (G, f) => f.t < 0.45, aire: dibujaBoom, rnd: Math.random() * TAU, deco: true });
    this.cam.shake = Math.max(this.cam.shake, 4);
    SS.Audio && SS.Audio.sfx('boom');
    if (Math.hypot(P.x - x, P.y - y) < r + 4 && (!tapa || (tapa === 'cob' ? !this.gjTapado(x, y, P.x, P.y) : this.vista(x, y, P.x, P.y)))) { if (esp) this.gjEspGolpe(e, esp); else this.hurtPlayer(e.dmg * k, e); }
    if (!esp) queda(this, e, x, y, r, k, sin ? resto(ve, 0) : 0.45, tapa === 'cob' ? 'cob' : null);
  };
  // Lo que queda de un golpe (18-12-2026, Sergio: «los ataques de los enemigos que dejan unas estelas o unas explosiones
  // tienen que seguir haciendo daño»): mientras se ve (dura s), sigue dándote si estás dentro (quedaDano, js/game.js),
  // con el tipo de golpe de entonces, hasta que el jefe deja de pelear
  function queda(G, e, x, y, r, k, dura, tapa) { if (G.quedaDano) G.quedaDano(x, y, r, e.dmg * k, dura, e, { tapa, vivo: () => G.gjActivo(e) }); }
  // lo que le queda por verse a un adorno (ve, de gjVe) o, sin él, def s
  const resto = (ve, def) => (ve ? Math.max(0, veFin(ve) - ve.t) : def);
  // ================= LOS MUROS =================
  // (17-12-2026, Sergio: «en medio de la partida todos los ataques, absolutamente todos, deben chocar contra las paredes»)
  // Nada de un jefe pasa un muro (las mesetas; en la grieta, también los Pilares de refugio en pie: solidAt en
  // js/world.js). Lo que cae del cielo o sale del suelo solo sale donde el jefe ve (desde sus pies, sin un muro en medio:
  // vista); apuntado a ti detrás de un muro, se queda delante del muro. Lo que avanza (remolinos, sombras, cadenas,
  // murallas) choca con el muro y se deshace ahí, con su choque. Lo que se extiende (líneas, ondas, anillos, alientos) se
  // corta en el muro, también su dibujo. Y lo que estalla o se queda en el suelo no te da a través de un muro.
  // (las cuentas, en js/game.js: hasta, poliVista y conVista)
  const hasta = (G, x0, y0, x, y, m) => G.hasta(x0, y0, x, y, m);
  // ¿Puede salir algo del jefe e en (x, y)? Lo ve (sin un muro en medio) y no es muro
  const sitio = (G, e, x, y) => !G.world.solidAt(x, y) && G.vista(e.x, e.y, x, y);
  const vistaDe = (G, x, y, R, n) => G.poliVista(x, y, R, n);
  const conVista = (ctx, V, cx, cy, fn, dy) => SS.Game.prototype.conVista(ctx, V, cx, cy, fn, dy);

  // ================= ASPECTOS (pixelfx) =================
  // Un efecto que solo se ve (un adorno: no hace daño ni hace esperar al siguiente ataque): el aspecto v (ver) en (x, y),
  // desde su instante o.t0 (s) hasta que acaba (los que se repiten, o.dura s). o: ang, flip, esc (× la suya), suelo (bajo
  // los personajes; si no, encima de todo), alpha, entra (lo que tarda en aparecer, s)
  G.gjVe = function (v, x, y, o) {
    if (!v || !this.gjFx) return null;
    o = o || {};
    const f = { deco: true, t: o.t0 || 0, v, x, y, o, upd: veUpd };
    if (o.suelo) f.suelo = veDibuja; else f.aire = veDibuja;
    this.gjFx.push(f);
    return f;
  };
  const veFin = (f) => (f.v.c.loop ? f.o.dura || 1 : f.v.c.dur);
  function veUpd(G, f) { return f.t < veFin(f); }
  function veDibuja(G, ctx, f, cx, cy) {
    const c = f.v.c, fin = veFin(f), fu = (SS.JEFES_FX && SS.JEFES_FX.funde) || 0.35;
    // (se desvanece al final si se corta antes de que acabe el efecto, o si se repite)
    let al = f.o.alpha === undefined ? 1 : f.o.alpha;
    if ((c.loop || c.dur < (c.meta.duration || 0) - 0.01) && f.t > fin - fu) al *= clamp((fin - f.t) / fu, 0, 1);
    if (f.o.entra && f.t < f.o.entra) al *= clamp(f.t / f.o.entra, 0, 1);
    conVista(ctx, f.o.V, cx, cy, () => pinta(G, ctx, f.v, f.t, f.x - cx, f.y - cy, { ang: f.o.ang, flip: f.o.flip, esc: (f.v.A.esc || 1) * (f.o.esc || 1), alpha: al }), f.o.dy);
  }
  // dibuja el aspecto v en su instante t en (x, y) de la pantalla (lo que se mueve: proyectiles, remolinos, rayos)
  function pinta(G, ctx, v, t, x, y, o) { return SS.PFX.draw(ctx, v.c, t, x, y, Object.assign({ esc: v.A.esc || 1, ancla: v.A.ancla, rs: G.rs }, o)); }
  // hacia el ángulo a: los que se giran, girados; los demás, volteados si va hacia la izquierda
  const hacia = (v, a) => (v.A.gira ? { ang: a } : { flip: Math.cos(a) < 0 });
  // lo que sale en un instante (at, en el reloj del ataque) empieza su golpe antes; si no da tiempo, ya empezado
  const golpeDe = (v) => (v && v.A.golpe) || 0;
  function sale(G, v, p, t, at, o) { if (v && !p.ve && t >= at - golpeDe(v)) p.ve = G.gjVe(v, p.x, p.y, Object.assign({ t0: t - (at - golpeDe(v)) }, o)); }
  // un rayo con su aspecto, de (x1, y1) a (x2, y2) (en pantalla): su punta, donde acaba (largo); al: su opacidad
  function rayoVe(G, ctx, v, t, x1, y1, x2, y2, al) {
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return;
    pinta(G, ctx, v, t, x1, y1, { ang: a, largo: L, tramo: v.A.tramo, alpha: al });
  }
  // la marca del suelo de un aviso (la de siempre, drawTele, del color de su tipo), con su objeto para guardarla
  const marca = (type, x, y, r, col, o) => Object.assign({ type, x, y, r, col }, o || {});
  // un sector en el suelo (el aviso del aliento y del zarpazo): del color del tipo, que se llena según k (de 0 a 1)
  function sector(ctx, x, y, r0, r1, a, abre, k, pal, t) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r1, a - abre / 2, a + abre / 2); ctx.arc(x, y, r0, a + abre / 2, a - abre / 2, true); ctx.closePath();
    ctx.fillStyle = hexA(pal.vivo, 0.18 + 0.16 * k); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = Math.floor((t || 0) * 12) % 2 ? pal.claro : pal.nucleo; ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = '#120818'; ctx.beginPath(); ctx.arc(x, y, r1 + 1.5, a - abre / 2, a + abre / 2); ctx.stroke();
    if (k > 0) { ctx.beginPath(); ctx.arc(x, y, r0 + (r1 - r0) * k, a - abre / 2, a + abre / 2); ctx.arc(x, y, r0, a + abre / 2, a - abre / 2, true); ctx.closePath(); ctx.fillStyle = hexA(pal.vivo, 0.28); ctx.fill(); }
    ctx.restore();
  }

  // 1. Proyectil dimensional (con aspecto: su efecto, girado hacia donde va, y al deshacerse, el de fin)
  function proyectil(e, A, n) {
    const pal = e.gj.pal, tp = e.gj.tipo || (e.tipos && e.tipos[0]), v = ver(e, 'proyectil'), fin = ver(e, 'fin'); // (tp: el tipo de este ataque)
    return {
      e, pal, t: 0, k: 0,
      upd(G, f) {
        if (!G.gjActivo(e)) return false;
        while (f.k < n && f.t >= A.aviso + f.k * A.cada) {
          // (el primero, justo hacia ti; los demás, abiertos un poco al azar)
          const P = G.P, sx = e.x, sy = e.y - e.mouth, a = Math.atan2(P.y - 10 - sy, P.x - sx) + (f.k ? rand(-A.abre, A.abre) : 0);
          G.enemyShot(sx, sy, a, A.vel, e.dmg * A.dmg, { h: e.mouth, tipo: tp, col: pal.color, r: A.r, life: A.alcance / A.vel, gj: true, pal, vis: v, draw: v ? dibujaProy : dibujaEsfera, onEnd: fin ? (G2, q) => G2.gjVe(fin, q.x, q.y, hacia(fin, Math.atan2(q.vy, q.vx))) : null });
          f.k++;
        }
        return f.k < n;
      },
      // (la esfera que se carga en su boca antes del primero)
      aire(G, ctx, f, cx, cy) { const k = ease(clamp(f.t / A.aviso, 0, 1)); esfera(ctx, e.x - cx, e.y - e.mouth - cy, (2 + A.r * 0.9 * k) * (0.9 + 0.1 * Math.sin(f.t * 30)), pal, 0.95); },
    };
  }
  function dibujaProy(G, ctx, q, cx, cy) { pinta(G, ctx, q.vis, q.t || 0, q.x - cx, q.y - cy, hacia(q.vis, Math.atan2(q.vy, q.vx))); }
  // 2. Golpe de impacto (con aspecto: lo que sale del suelo o cae, con su golpe justo al estallar). Solo donde el jefe
  //    ve (17-12-2026): detrás de un muro, delante de él; su círculo, recortado por los muros (no estalla a través)
  function impacto(G, e, A, n) {
    const P = G.P, pal = e.gj.pal, pts = [], v = ver(e, A.fn === 'impacto' && ver(e, 'zona') ? 'zona' : 'impacto'), c = hasta(G, e.x, e.y, P.x, P.y);
    for (let i = 0; i < n; i++) {
      let x = c.x, y = c.y, ok = !i;
      if (i) for (let k = 0; k < 10 && !ok; k++) { const a = rand(0, TAU), d = rand(A.r * 0.9, A.alcance + A.r); x = c.x + Math.cos(a) * d; y = c.y + Math.sin(a) * d; ok = sitio(G, e, x, y) && pts.every((p) => Math.hypot(p.x - x, p.y - y) > A.r); }
      if (!ok) continue;
      pts.push({ x, y, at: A.aviso + i * A.cada, av: marca('circle', x, y, A.r, pal.vivo), V: vistaDe(G, x, y, A.r + 6, 120) });
    }
    // (la zona, grande: su aspecto, más grande)
    const esc = v ? clamp(A.r / 36, 1, 2.2) : 1;
    return {
      e, pal, t: 0,
      upd(G, f) { let q = false; for (const p of pts) { sale(G, v, p, f.t, p.at, { esc }); if (p.hecho) continue; if (f.t >= p.at) { p.hecho = true; G.gjBoom(e, p.x, p.y, A.r, A.dmg, true, !!v, null, p.ve); if (!G.gjActivo(e)) return false; } else q = true; } return q; },
      suelo(G, ctx, f, cx, cy) { for (const p of pts) if (!p.hecho) { p.av.t = p.at - f.t; p.av.tMax = p.at; conVista(ctx, p.V, cx, cy, () => G.drawTele(ctx, p.av, cx, cy)); } },
    };
  }
  // 3. Rayo horizontal (hacia ti; lo corta un muro, con su choque). Con aspecto, su rayo (a la altura del pecho)
  function rayo(G, e, A) {
    const P = G.P, pal = e.gj.pal, a = Math.atan2(P.y - e.y, P.x - e.x), ox = e.x, oy = e.y, v = ver(e, 'rayo');
    const L = Math.max(30, A.alcance * G.world.rayClip(ox, oy, ox + Math.cos(a) * A.alcance, oy + Math.sin(a) * A.alcance)), x2 = ox + Math.cos(a) * L, y2 = oy + Math.sin(a) * L;
    const av = marca('line', ox, oy, 0, pal.vivo, { x2, y2, w: A.ancho });
    return {
      e, pal, t: 0, golpe: false, sale: false,
      upd(G, f) {
        if (f.t >= A.aviso) {
          if (!f.sale) { f.sale = true; G.cam.shake = Math.max(G.cam.shake, 5); if (L < A.alcance - 2) G.choque(x2, y2, pal.claro); }
          const P = G.P;
          if (!f.golpe && G.gjActivo(e) && f.t < A.aviso + A.dura && segDist(P.x, P.y - 6, ox, oy, x2, y2) < A.ancho / 2 + 4) { f.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return f.t < A.aviso + A.dura + 0.15;
      },
      suelo(G, ctx, f, cx, cy) {
        if (f.t < A.aviso) { av.t = A.aviso - f.t; av.tMax = A.aviso; G.drawTele(ctx, av, cx, cy); return; }
        if (v) return;
        const k = (f.t - A.aviso) / A.dura, al = k > 1 ? 1 - (f.t - A.aviso - A.dura) / 0.15 : 1, w = A.ancho * (k < 0.15 ? 0.5 + k * 3.3 : 1);
        haz(ctx, ox - cx, oy - cy, x2 - cx, y2 - cy, w, pal, al, G.realTime);
      },
      aire: v ? (G, ctx, f, cx, cy) => {
        if (f.t < A.aviso) return;
        const T = f.t - A.aviso, al = T > A.dura ? clamp(1 - (T - A.dura) / 0.15, 0, 1) : 1;
        rayoVe(G, ctx, v, T, ox - cx, oy - 8 - cy, x2 - cx, y2 - 8 - cy, al);
      } : null,
    };
  }
  // 4. Onda expansiva (sale de donde estaba el jefe al lanzarla; la paran los muros). Con aspecto, el suyo a sus pies al
  //    soltarla; y con borde, lo de ese aspecto salpicando por donde pasa la onda
  function onda(G, e, A) {
    const pal = e.gj.pal, ox = e.x, oy = e.y, r0 = e.r, av = marca('circle', ox, oy, A.alcance, pal.vivo), v = ver(e, 'onda'), bo = ver(e, 'borde'), c = { x: ox, y: oy };
    const V = vistaDe(G, ox, oy, A.alcance + A.grosor); // (17-12-2026: el anillo se corta en los muros)
    return {
      e, pal, t: 0, r: r0, rp: r0, golpe: false, sale: false, bT: 0, rb: 0,
      upd(G, f, dt) {
        sale(G, v, c, f.t, A.aviso, { esc: 1.3 });
        if (f.t < A.aviso) return true;
        if (!f.sale) { f.sale = true; G.cam.shake = Math.max(G.cam.shake, 6); }
        const k = clamp((f.t - A.aviso) / A.dura, 0, 1), r = r0 + (A.alcance - r0) * (1 - (1 - k) * (1 - k)), P = G.P, d = Math.hypot(P.x - ox, P.y - oy);
        if (!f.golpe && G.gjActivo(e) && d >= f.rp - A.grosor / 2 - 4 && d <= r + A.grosor / 2 + 4 && G.vista(ox, oy, P.x, P.y)) { f.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        // (el borde: cada 56 px que avanza, una vuelta de lo suyo, cada 52 px, donde no lo tapa un muro)
        if (bo && r - f.rb >= 56 && k < 0.95) {
          f.rb = r; const m = Math.max(6, Math.round((TAU * r) / 52)), a0 = rand(0, TAU);
          for (let i = 0; i < m; i++) { const a = a0 + (i * TAU) / m, x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r; if (G.vista(ox, oy, x, y)) G.gjVe(bo, x, y, Object.assign({ suelo: false }, hacia(bo, a))); }
        }
        f.rp = f.r = r;
        return k < 1;
      },
      suelo(G, ctx, f, cx, cy) {
        if (f.t < A.aviso) { av.t = A.aviso - f.t; av.tMax = A.aviso; conVista(ctx, V, cx, cy, () => G.drawTele(ctx, av, cx, cy)); return; }
        const k = clamp((f.t - A.aviso) / A.dura, 0, 1);
        conVista(ctx, V, cx, cy, () => anillo(ctx, ox - cx, oy - cy, f.r, A.grosor * (1 - 0.4 * k), pal, (1 - 0.6 * k) * (bo ? 0.75 : 1), 0, TAU));
      },
    };
  }
  // 5. Descargas eléctricas (rayos del cielo; desde el 17-12-2026, solo donde el jefe ve: detrás de un muro, delante de
  //    él, y no te dan a través de uno). Con aspecto, lo suyo cae en cada marca
  function descargas(G, e, A, n) {
    const P = G.P, pal = e.gj.pal, pts = [], v = ver(e, 'descargas'), c = hasta(G, e.x, e.y, P.x, P.y);
    for (let i = 0; i < n; i++) {
      let x = c.x, y = c.y, ok = !i;
      if (i) for (let k = 0; k < 12 && !ok; k++) { const a = rand(0, TAU), d = rand(A.r * 1.2, A.alcance); x = c.x + Math.cos(a) * d; y = c.y + Math.sin(a) * d; ok = sitio(G, e, x, y) && pts.every((p) => Math.hypot(p.x - x, p.y - y) > A.r * 1.3); }
      if (!ok) continue;
      pts.push({ x, y, at: A.aviso + i * A.cada, av: marca('circle', x, y, A.r, pal.vivo) });
    }
    return {
      e, pal, t: 0,
      upd(G, f) {
        let q = false;
        for (const p of pts) {
          sale(G, v, p, f.t, p.at, { flip: Math.random() < 0.5 });
          if (p.hecho) { if (f.t < p.at + 0.3) q = true; continue; }
          if (f.t < p.at) { q = true; continue; }
          p.hecho = true; p.zz = zigzag(p.x, p.y); q = true;
          G.cam.shake = Math.max(G.cam.shake, 3);
          const P = G.P; if (G.gjActivo(e) && Math.hypot(P.x - p.x, P.y - p.y) < A.r + 4 && G.vista(p.x, p.y, P.x, P.y)) { G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
          queda(G, e, p.x, p.y, A.r, A.dmg, resto(p.ve, 0.3)); // (y mientras se ve su descarga, sigue dando)
        }
        return q;
      },
      suelo(G, ctx, f, cx, cy) { for (const p of pts) if (!p.hecho) { p.av.t = p.at - f.t; p.av.tMax = p.at; G.drawTele(ctx, p.av, cx, cy); } },
      aire: v ? null : (G, ctx, f, cx, cy) => {
        for (const p of pts) if (p.hecho && f.t < p.at + 0.3) {
          const k = (f.t - p.at) / 0.3; if (Math.floor(f.t * 30) % 3 === 0) p.zz = zigzag(p.x, p.y); // (parpadea y cambia de forma)
          rayoQuebrado(ctx, p.zz, cx, cy, pal, 1 - k);
          ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = pal.claro; ctx.beginPath(); ctx.ellipse(p.x - cx, p.y - cy, A.r * (0.6 + k * 0.6), A.r * (0.3 + k * 0.3), 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        }
      },
    };
  }
  // 6. Pinchos dimensionales (donde estás y alrededor, uno tras otro; desde el 17-12-2026, solo donde el jefe ve). Con
  //    aspecto, lo suyo sale en cada uno
  function pinchos(G, e, A, n) {
    const P = G.P, pal = e.gj.pal, pts = [], v = ver(e, 'pinchos'), c = hasta(G, e.x, e.y, P.x, P.y);
    for (let i = 0; i < n; i++) {
      let x = c.x, y = c.y, ok = !i;
      if (i) for (let k = 0; k < 10 && !ok; k++) { const a = i * 2.4 + rand(-0.4, 0.4), d = Math.min(A.alcance, A.r * 1.5 * Math.sqrt(i) + rand(0, 8)); x = c.x + Math.cos(a) * d; y = c.y + Math.sin(a) * d; ok = sitio(G, e, x, y) && pts.every((p) => Math.hypot(p.x - x, p.y - y) > A.r * 1.2); }
      if (!ok) continue;
      pts.push({ x, y, at: A.aviso + i * A.cada, av: marca('circle', x, y, A.r, pal.vivo), s: Math.random() < 0.5 ? 1 : -1 });
    }
    const fin = A.aviso + (n - 1) * A.cada + A.dura;
    return {
      e, pal, t: 0, golpe: false,
      upd(G, f) {
        const P = G.P;
        for (const p of pts) {
          sale(G, v, p, f.t, p.at, { flip: p.s < 0 });
          // (mientras se ve cada pincho, sigue dando: queda)
          if (!p.q && f.t >= p.at) { p.q = true; queda(G, e, p.x, p.y, A.r, A.dmg, resto(p.ve, A.dura) - (f.t - p.at)); }
        }
        if (!f.golpe && G.gjActivo(e)) for (const p of pts) if (f.t >= p.at && f.t < p.at + A.dura * 0.75 && Math.hypot(P.x - p.x, P.y - p.y) < A.r + 3 && G.vista(p.x, p.y, P.x, P.y)) { f.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; break; }
        return f.t < fin;
      },
      suelo(G, ctx, f, cx, cy) {
        for (const p of pts) {
          if (f.t < p.at) { p.av.t = p.at - f.t; p.av.tMax = A.aviso; if (f.t >= p.at - A.aviso) G.drawTele(ctx, p.av, cx, cy); continue; }
          if (v) continue;
          const T = f.t - p.at, k = T < 0.08 ? ease(T / 0.08) : T > A.dura - 0.15 ? clamp((A.dura - T) / 0.15, 0, 1) : 1;
          if (k > 0) pincho(ctx, p.x - cx, p.y - cy, A.r, k, p.s, pal);
        }
      },
    };
  }
  // 7. Remolino dimensional (se forma junto al jefe y te sigue; rodea lo que no puede atravesar, salvo los muros: desde el
  //    17-12-2026, contra un muro choca y se deshace, y no te da a través de uno). Con aspecto, lo suyo
  //    (un tornado, un remolino de agua...) sobre un círculo del color de su tipo, lo que hace daño. Desde el 16-12-2026,
  //    varios de cada vez (n): el i-ésimo, abierto a un lado de la dirección hacia ti (en total, 1,6 rad) y algo después
  function remolino(G, e, A, i = 0, n = 1) {
    const P = G.P, pal = e.gj.pal, a = Math.atan2(P.y - e.y, P.x - e.x) + (n > 1 ? (i / (n - 1) - 0.5) * 1.6 : 0), v = ver(e, 'remolino');
    const w = { x: e.x + Math.cos(a) * (e.r + A.r), y: e.y + Math.sin(a) * (e.r + A.r), r: Math.max(6, A.r * 0.45) };
    G.world.collide(w);
    const s = (f) => { const T = f.t - A.aviso; if (f.muroT !== undefined) return clamp(1 - (f.t - f.muroT) / 0.35, 0, 1); return T < 0 ? ease(clamp(f.t / A.aviso, 0, 1)) : T > A.dura ? clamp(1 - (T - A.dura) / 0.35, 0, 1) : 1; };
    return {
      e, pal, t: -i * 0.12, w, a, cdT: 0, rem: true,
      upd(G, f, dt) {
        if (!G.gjActivo(e)) return false; // (si cae el jefe, se deshace)
        if (f.muroT !== undefined) return f.t < f.muroT + 0.35; // (ha chocado con un muro: se deshace ahí)
        const T = f.t - A.aviso;
        if (T > 0 && T < A.dura) {
          const P = G.P; let da = Math.atan2(P.y - f.w.y, P.x - f.w.x) - f.a;
          while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
          f.a += clamp(da, -A.giro * dt, A.giro * dt);
          const c = Math.cos(f.a), sn = Math.sin(f.a), W = G.world, x0 = f.w.x, y0 = f.w.y;
          W.move(f.w, c * A.vel * dt, sn * A.vel * dt);
          // (17-12-2026: un muro delante, o lo que ha recorrido cruza uno: choca y se deshace, con su choque)
          const fx = f.w.x + c * (f.w.r + 3), fy = f.w.y + sn * (f.w.r + 3);
          if (W.solidAt(fx, fy) || W.rayClip(x0, y0, f.w.x, f.w.y) < 1) { f.muroT = f.t; G.choque(fx, fy - 10, pal.claro); return true; }
          f.cdT -= dt;
          if (f.cdT <= 0 && Math.hypot(P.x - f.w.x, P.y - f.w.y) < A.r + 4 && G.vista(f.w.x, f.w.y, P.x, P.y)) { f.cdT = 0.8; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return T < A.dura + 0.35;
      },
      suelo(G, ctx, f, cx, cy) {
        const k = s(f); if (k <= 0) return;
        if (!v) { torbellino(ctx, f.w.x - cx, f.w.y - cy, A.r * k, f.t * 7, pal, f.t < A.aviso ? 0.6 + 0.4 * k : 1); return; }
        circuloSuelo(ctx, f.w.x - cx, f.w.y - cy, A.r * (0.6 + 0.4 * k), pal, k, G.realTime);
      },
      // (su aspecto, a la medida de su círculo: los de SS.JEFES_FX, para uno de radio 26)
      aire: v ? (G, ctx, f, cx, cy) => { const k = s(f); if (k > 0) pinta(G, ctx, v, f.t, f.w.x - cx, f.w.y - cy, { alpha: k, flip: Math.cos(f.a) < 0, esc: (v.A.esc || 1) * (A.r / 26) }); } : null,
    };
  }
  // un círculo en el suelo del color del tipo, con el borde discontinuo que gira (lo que hace daño de un remolino o de un
  // charco con aspecto)
  function circuloSuelo(ctx, x, y, r, pal, k, t) {
    ctx.save();
    ctx.globalAlpha = 0.22 * k; ctx.fillStyle = pal.vivo; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.75 * k; ctx.lineWidth = 1.5; ctx.strokeStyle = pal.claro; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -(t || 0) * 14; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 0.5 * k; ctx.lineWidth = 1; ctx.strokeStyle = '#120818'; ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  // 8. Anillos de energía (con su hueco por donde pasar, cerca de donde estás, a un lado y al otro; o arcos hacia ti)
  function anillos(G, e, A, n) {
    const pal = e.gj.pal, gs = [];
    for (let i = 0; i < n; i++) gs.push({ at: A.aviso + i * A.cada, s: i % 2 ? 1 : -1 });
    return {
      e, pal, t: 0, gs, // (gs: cada anillo, con su hueco; las pruebas los leen)
      upd(G, f) {
        const P = G.P; let q = false;
        for (const g of gs) {
          if (f.t < g.at) { q = true; continue; }
          if (!g.on) { g.on = true; g.x = e.x; g.y = e.y; g.r0 = e.r * 0.8; g.rp = g.r0; g.dir = Math.atan2(P.y - e.y, P.x - e.x); g.gap = g.dir + g.s * rand(A.lado[0], A.lado[1]); g.V = vistaDe(G, g.x, g.y, A.alcance + A.grosor); }
          const r = g.r0 + A.vel * (f.t - g.at); g.r = r;
          if (r > A.alcance) continue;
          q = true;
          if (!g.golpe && G.gjActivo(e)) {
            const d = Math.hypot(P.x - g.x, P.y - g.y), an = Math.atan2(P.y - g.y, P.x - g.x);
            const en = A.arco > 0 ? angDist(an, g.dir) <= A.arco / 2 : !(A.hueco > 0 && angDist(an, g.gap) <= A.hueco / 2);
            if (en && d >= g.rp - A.grosor / 2 - 4 && d <= r + A.grosor / 2 + 4 && G.vista(g.x, g.y, P.x, P.y)) { g.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
          }
          g.rp = r;
        }
        return q;
      },
      suelo(G, ctx, f, cx, cy) {
        if (f.t < A.aviso) { const k = f.t / A.aviso; ctx.globalAlpha = 0.4 + 0.5 * k; ctx.strokeStyle = pal.claro; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x - cx, e.y - cy, e.r * (1.6 - 0.6 * k), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
        for (const g of gs) {
          if (!g.on || g.r > A.alcance) continue;
          const al = 1 - 0.5 * (g.r / A.alcance), X = g.x - cx, Y = g.y - cy;
          conVista(ctx, g.V, cx, cy, () => {
            if (A.arco > 0) anillo(ctx, X, Y, g.r, A.grosor, pal, al, g.dir - A.arco / 2, g.dir + A.arco / 2);
            else if (A.hueco > 0) anillo(ctx, X, Y, g.r, A.grosor, pal, al, g.gap + A.hueco / 2, g.gap - A.hueco / 2 + TAU);
            else anillo(ctx, X, Y, g.r, A.grosor, pal, al, 0, TAU);
          });
        }
      },
    };
  }

  // 9. Abanico de rayos (13-12-2026, búsqueda de las bolas): n rayos que salen de él, repartidos en abre rad alrededor de
  //    la dirección hacia ti; cada uno avisa con su línea y lo corta un muro, como el rayo. Un golpe como mucho
  function abanico(G, e, A) {
    const P = G.P, pal = e.gj.pal, ox = e.x, oy = e.y, a0 = Math.atan2(P.y - oy, P.x - ox), n = Math.max(1, A.n), rs = [], v = ver(e, 'abanico');
    for (let i = 0; i < n; i++) {
      const a = a0 + (n > 1 ? (i / (n - 1) - 0.5) * A.abre : 0) + rand(-0.04, 0.04);
      const L = Math.max(30, A.alcance * G.world.rayClip(ox, oy, ox + Math.cos(a) * A.alcance, oy + Math.sin(a) * A.alcance));
      const x2 = ox + Math.cos(a) * L, y2 = oy + Math.sin(a) * L;
      rs.push({ x2, y2, L, av: marca('line', ox, oy, 0, pal.vivo, { x2, y2, w: A.ancho }) });
    }
    return {
      e, pal, t: 0, golpe: false, sale: false,
      upd(G, f) {
        if (f.t >= A.aviso) {
          if (!f.sale) { f.sale = true; G.cam.shake = Math.max(G.cam.shake, 4); for (const r of rs) if (r.L < A.alcance - 2) G.choque(r.x2, r.y2, pal.claro); }
          const P = G.P;
          if (!f.golpe && G.gjActivo(e) && f.t < A.aviso + A.dura) for (const r of rs) if (segDist(P.x, P.y - 6, ox, oy, r.x2, r.y2) < A.ancho / 2 + 4) { f.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; break; }
        }
        return f.t < A.aviso + A.dura + 0.15;
      },
      suelo(G, ctx, f, cx, cy) {
        if (f.t < A.aviso) { for (const r of rs) { r.av.t = A.aviso - f.t; r.av.tMax = A.aviso; G.drawTele(ctx, r.av, cx, cy); } return; }
        if (v) return;
        const k = (f.t - A.aviso) / A.dura, al = k > 1 ? 1 - (f.t - A.aviso - A.dura) / 0.15 : 1, w = A.ancho * (k < 0.15 ? 0.5 + k * 3.3 : 1);
        for (const r of rs) haz(ctx, ox - cx, oy - cy, r.x2 - cx, r.y2 - cy, w, pal, al, G.realTime);
      },
      aire: v ? (G, ctx, f, cx, cy) => {
        if (f.t < A.aviso) return;
        const T = f.t - A.aviso, al = T > A.dura ? clamp(1 - (T - A.dura) / 0.15, 0, 1) : 1;
        for (const r of rs) rayoVe(G, ctx, v, T, ox - cx, oy - 8 - cy, r.x2 - cx, r.y2 - 8 - cy, al);
      } : null,
    };
  }
  // 10. Línea que cruza (13-12-2026): n rayos largos (largo px) que atraviesan el escenario por donde estás, en
  //     horizontal, en vertical o en diagonal (cada uno distinto del anterior; los siguientes, a menos de abre px de ti),
  //     uno cada `cada` s. Todos avisan con su línea desde el principio. Bajan del cielo, pero desde el 17-12-2026 solo
  //     por donde el jefe ve (detrás de un muro, delante de él) y cada uno se corta en los muros, con su choque
  const DIRS = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4];
  function linea(G, e, A) {
    const P = G.P, W = G.world, pal = e.gj.pal, ls = [], h = A.largo / 2, v = ver(e, 'linea'), c = hasta(G, e.x, e.y, P.x, P.y);
    let prev = -1;
    for (let i = 0; i < A.n; i++) {
      let j = Math.floor(Math.random() * DIRS.length); if (j === prev) j = (j + 1 + Math.floor(Math.random() * (DIRS.length - 1))) % DIRS.length; prev = j;
      const ux = Math.cos(DIRS[j]), uy = Math.sin(DIRS[j]);
      let px = c.x, py = c.y;
      if (i) { const x = c.x + rand(-A.abre, A.abre), y = c.y + rand(-A.abre, A.abre); if (sitio(G, e, x, y)) { px = x; py = y; } }
      const k1 = W.rayClip(px, py, px - ux * h, py - uy * h), k2 = W.rayClip(px, py, px + ux * h, py + uy * h);
      const x1 = px - ux * h * k1, y1 = py - uy * h * k1, x2 = px + ux * h * k2, y2 = py + uy * h * k2;
      ls.push({ x1, y1, x2, y2, m1: k1 < 1, m2: k2 < 1, at: A.aviso + i * A.cada, av: marca('line', x1, y1, 0, pal.vivo, { x2, y2, w: A.ancho }) });
    }
    const fin = A.aviso + (A.n - 1) * A.cada + A.dura + 0.15;
    return {
      e, pal, t: 0,
      upd(G, f) {
        const P = G.P;
        for (const l of ls) {
          if (f.t < l.at || f.t >= l.at + A.dura) continue;
          if (!l.sale) { l.sale = true; G.cam.shake = Math.max(G.cam.shake, 4); if (l.m1) G.choque(l.x1, l.y1 - 8, pal.claro); if (l.m2) G.choque(l.x2, l.y2 - 8, pal.claro); }
          if (!l.golpe && G.gjActivo(e) && segDist(P.x, P.y - 6, l.x1, l.y1, l.x2, l.y2) < A.ancho / 2 + 4) { l.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return f.t < fin;
      },
      suelo(G, ctx, f, cx, cy) {
        for (const l of ls) {
          if (f.t < l.at) { l.av.t = l.at - f.t; l.av.tMax = l.at; G.drawTele(ctx, l.av, cx, cy); continue; }
          if (v) continue;
          const T = f.t - l.at; if (T > A.dura + 0.15) continue;
          const al = T > A.dura ? 1 - (T - A.dura) / 0.15 : 1, k = T / A.dura, w = A.ancho * (k < 0.15 ? 0.5 + k * 3.3 : 1);
          haz(ctx, l.x1 - cx, l.y1 - cy, l.x2 - cx, l.y2 - cy, w, pal, al, G.realTime);
        }
      },
      aire: v ? (G, ctx, f, cx, cy) => {
        for (const l of ls) {
          const T = f.t - l.at; if (T < 0 || T > A.dura + 0.15) continue;
          rayoVe(G, ctx, v, T, l.x1 - cx, l.y1 - 8 - cy, l.x2 - cx, l.y2 - 8 - cy, T > A.dura ? clamp(1 - (T - A.dura) / 0.15, 0, 1) : 1);
        }
      } : null,
    };
  }
  // 11. Estela de impactos (13-12-2026): n círculos en fila desde él hacia donde estás (y más allá, cada paso px), que
  //     avisan uno detrás de otro y estallan en orden (cada s entre uno y el siguiente). La para un muro (desde el
  //     17-12-2026, también uno fino entre dos círculos: hasta donde el jefe ve)
  function estela(G, e, A) {
    const P = G.P, pal = e.gj.pal, W = G.world, a = Math.atan2(P.y - e.y, P.x - e.x), pts = [], v = ver(e, 'estela');
    for (let i = 0; i < A.n; i++) {
      const d = e.r + A.paso * (i + 0.6), x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d;
      if (!sitio(G, e, x, y) || W.outside(x, y, 2)) break;
      pts.push({ x, y, at: A.aviso + i * A.cada, av: marca('circle', x, y, A.r, pal.vivo) });
    }
    if (!pts.length) return null;
    return {
      e, pal, t: 0,
      upd(G, f) { let q = false; for (const p of pts) { sale(G, v, p, f.t, p.at); if (p.hecho) continue; if (f.t >= p.at) { p.hecho = true; G.gjBoom(e, p.x, p.y, A.r, A.dmg, true, !!v, null, p.ve); if (!G.gjActivo(e)) return false; } else q = true; } return q; },
      suelo(G, ctx, f, cx, cy) { for (const p of pts) if (!p.hecho && f.t >= p.at - A.aviso) { p.av.t = p.at - f.t; p.av.tMax = A.aviso; G.drawTele(ctx, p.av, cx, cy); } },
    };
  }

  // ---------- Ataques nuevos (15-12-2026), hechos para los efectos de pixelfx ----------
  // 12. Aliento: marca en el suelo un cono hacia ti (de alcance px y abre rad) y, al acabar el aviso, sopla en esa
  //     dirección (sin seguirte) durante dura s: te da cada `cada` s mientras estés dentro (lo paran los muros). Su aspecto
  //     (fuego, vaho, un chorro) sale de delante de él, a la escala que llega justo a su alcance (largo: lo que mide el
  //     suyo a escala 1)
  function aliento(G, e, A) {
    const P = G.P, pal = e.gj.pal, a = Math.atan2(P.y - e.y, P.x - e.x), v = ver(e, 'aliento');
    const r0 = e.r * 0.7, ox = e.x + Math.cos(a) * r0, oy = e.y + Math.sin(a) * r0, R = A.alcance;
    const V = vistaDe(G, ox, oy, R + 8); // (17-12-2026: se corta en los muros, también su dibujo)
    return {
      e, pal, t: 0, cdT: 0, sale: false,
      upd(G, f, dt) {
        if (!G.gjActivo(e)) return false;
        const T = f.t - A.aviso;
        if (T >= 0 && T < A.dura) {
          if (!f.sale) { f.sale = true; G.cam.shake = Math.max(G.cam.shake, 3); SS.Audio && SS.Audio.sfx('burst'); }
          f.cdT -= dt;
          const P = G.P, d = Math.hypot(P.x - ox, P.y - oy);
          if (f.cdT <= 0 && d <= R + 4 && angDist(Math.atan2(P.y - oy, P.x - ox), a) <= A.abre / 2 + 6 / Math.max(d, 20) && G.vista(ox, oy, P.x, P.y)) { f.cdT = A.cada; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return T < A.dura + 0.3;
      },
      suelo(G, ctx, f, cx, cy) {
        const T = f.t - A.aviso, k = T < 0 ? clamp(f.t / A.aviso, 0, 1) : 1, al = T > A.dura ? clamp(1 - (T - A.dura) / 0.3, 0, 1) : 1;
        conVista(ctx, V, cx, cy, () => {
          if (T < 0 || !v) sector(ctx, ox - cx, oy - cy, 0, R, a, A.abre, k, pal, G.realTime);
          else { ctx.save(); ctx.globalAlpha = 0.5 * al; sector(ctx, ox - cx, oy - cy, 0, R, a, A.abre, 0, pal, 0); ctx.restore(); }
        });
      },
      aire(G, ctx, f, cx, cy) {
        const T = f.t - A.aviso; if (T < 0 || !v) return;
        const al = T > A.dura ? clamp(1 - (T - A.dura) / 0.3, 0, 1) : clamp(T / 0.08, 0, 1);
        conVista(ctx, V, cx, cy, () => pinta(G, ctx, v, T, ox - cx, oy - 12 - cy, { ang: a, esc: R / (v.A.largo || 130), alpha: al }), -12);
      },
    };
  }
  // 13. Sismo: marca una franja desde él hasta más allá de ti (de ancho px, hasta alcance o un muro) y, al acabar el
  //     aviso, lo suyo (pinchos, picos de hielo, espinas, grietas...) sale del suelo a lo largo de ella, cada paso px,
  //     desde él hacia fuera a vel px/s. Te da (una vez) si estás donde sale mientras sale
  function sismo(G, e, A) {
    const P = G.P, pal = e.gj.pal, a = Math.atan2(P.y - e.y, P.x - e.x), v = ver(e, 'sismo'), W = G.world;
    const ux = Math.cos(a), uy = Math.sin(a), x0 = e.x + ux * e.r * 0.8, y0 = e.y + uy * e.r * 0.8;
    const L = Math.max(40, A.alcance * W.rayClip(x0, y0, x0 + ux * A.alcance, y0 + uy * A.alcance)), pts = [];
    for (let d = A.paso * 0.5; d <= L; d += A.paso) pts.push({ x: x0 + ux * d + rand(-3, 3), y: y0 + uy * d + rand(-3, 3), at: A.aviso + d / A.vel, s: Math.random() < 0.5 });
    const av = marca('line', x0, y0, 0, pal.vivo, { x2: x0 + ux * L, y2: y0 + uy * L, w: A.ancho }), fin = A.aviso + L / A.vel + 0.25;
    return {
      e, pal, t: 0, golpe: false, sale: false,
      upd(G, f) {
        const P = G.P;
        for (const p of pts) {
          sale(G, v, p, f.t, p.at, { flip: p.s });
          if (p.hecho || f.t < p.at) continue;
          p.hecho = true;
          queda(G, e, p.x, p.y, A.ancho / 2 + 2, A.dmg, resto(p.ve, 0.45)); // (mientras se ve lo que sale, sigue dando)
          if (!f.sale) { f.sale = true; G.cam.shake = Math.max(G.cam.shake, 4); SS.Audio && SS.Audio.sfx('rumble'); }
          if (!f.golpe && G.gjActivo(e) && Math.hypot(P.x - p.x, (P.y - p.y) * 1.2) < A.ancho / 2 + 6) { f.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return f.t < fin;
      },
      suelo(G, ctx, f, cx, cy) {
        if (f.t < A.aviso) { av.t = A.aviso - f.t; av.tMax = A.aviso; G.drawTele(ctx, av, cx, cy); }
        if (!v) for (const p of pts) if (p.hecho && f.t < p.at + 0.45) pincho(ctx, p.x - cx, p.y - cy, A.ancho * 0.5, clamp(1 - (f.t - p.at - 0.3) / 0.15, 0, 1), p.s ? 1 : -1, pal);
      },
    };
  }
  // 14. Charco: n zonas en el suelo (la primera donde estás, las demás a menos de alcance), que avisan como un impacto y
  //     se quedan dura s: mientras estés dentro, te dan cada `cada` s. Su aspecto (un charco, llamas, runas) se repite
  //     encima; lo que hace daño, el círculo de su color. Como mucho una tanda a la vez (gjAtaque)
  //     (desde el 17-12-2026, solo donde el jefe ve: detrás de un muro, delante de él; no te dan a través de uno y se
  //     ven recortados por los muros)
  function charco(G, e, A, n) {
    const P = G.P, pal = e.gj.pal, v = ver(e, 'charco'), pts = [], c = hasta(G, e.x, e.y, P.x, P.y);
    for (let i = 0; i < n; i++) {
      let x = c.x, y = c.y, ok = !i;
      if (i) for (let k = 0; k < 12 && !ok; k++) { const a = rand(0, TAU), d = rand(A.r * 1.6, A.alcance + A.r); x = c.x + Math.cos(a) * d; y = c.y + Math.sin(a) * d; ok = sitio(G, e, x, y) && pts.every((p) => Math.hypot(p.x - x, p.y - y) > A.r * 1.8); }
      if (!ok || G.world.blocked(x, y, 4)) continue;
      pts.push({ x, y, av: marca('circle', x, y, A.r, pal.vivo), f: Math.random() < 0.5, V: vistaDe(G, x, y, A.r + 6, 120) });
    }
    if (!pts.length) return null;
    const fin = A.aviso + A.dura;
    return {
      e, pal, t: 0, cdT: 0, charco: true, queda: true,
      upd(G, f, dt) {
        if (!G.gjActivo(e)) return false;
        f.cdT -= dt;
        if (f.t >= A.aviso && f.t < fin && f.cdT <= 0) {
          const P = G.P;
          if (pts.some((p) => Math.hypot(P.x - p.x, P.y - p.y) < A.r + 2 && G.vista(p.x, p.y, P.x, P.y))) { f.cdT = A.cada; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return f.t < fin + 0.4;
      },
      suelo(G, ctx, f, cx, cy) {
        const T = f.t - A.aviso, k = T < 0 ? 0 : T > A.dura ? clamp(1 - (T - A.dura) / 0.4, 0, 1) : clamp(T / 0.2, 0, 1);
        for (const p of pts) conVista(ctx, p.V, cx, cy, () => {
          if (T < 0) { p.av.t = -T; p.av.tMax = A.aviso; G.drawTele(ctx, p.av, cx, cy); return; }
          circuloSuelo(ctx, p.x - cx, p.y - cy, A.r, pal, k, G.realTime);
          if (v) pinta(G, ctx, v, T, p.x - cx, p.y - cy, { alpha: k, flip: p.f, esc: (v.A.esc || 1) * (A.r / 26) });
          else { ctx.save(); ctx.globalAlpha = 0.35 * k; torbellino(ctx, p.x - cx, p.y - cy, A.r * 0.8, f.t * 3, pal, 1); ctx.restore(); }
        });
      },
    };
  }
  // 15. Zarpazo: solo si estás cerca (a menos de cerca px de su cuerpo). Marca delante de él un sector hacia ti (de su
  //     cuerpo a alcance px más allá, abre rad) y, al acabar el aviso, golpea ahí: te da si sigues dentro. Su aspecto
  //     (garras, un tajo, un latigazo...) sale delante de él, volteado hacia tu lado
  function zarpazo(G, e, A) {
    const P = G.P, pal = e.gj.pal, a = Math.atan2(P.y - e.y, P.x - e.x), v = ver(e, 'zarpazo'), R = e.r + A.alcance;
    const fx = e.x + Math.cos(a) * e.r * 0.6, fy = e.y + Math.sin(a) * e.r * 0.6;
    // (su aspecto, girado hacia ti y volteado si vas a la izquierda, para que no quede boca abajo; centrado en el sector,
    // o desde su cuerpo los que salen de él, como el látigo)
    const izq = Math.cos(a) < 0, dC = v && v.A.desde ? e.r * 0.5 : (e.r * 0.5 + R) / 2, c = { x: e.x + Math.cos(a) * dC, y: e.y + Math.sin(a) * dC };
    const V = vistaDe(G, e.x, e.y, R + 8, 120); // (17-12-2026: no a través de un muro, ni su sector)
    return {
      e, pal, t: 0, golpe: false,
      upd(G, f) {
        if (!G.gjActivo(e)) return false;
        sale(G, v, c, f.t, A.aviso, { flip: izq, ang: izq ? a - Math.PI : a });
        if (!f.golpe && f.t >= A.aviso) {
          f.golpe = true; G.cam.shake = Math.max(G.cam.shake, 5); SS.Audio && SS.Audio.sfx('swoosh');
          const P = G.P, d = Math.hypot(P.x - e.x, P.y - e.y);
          if (d <= R + 4 && angDist(Math.atan2(P.y - e.y, P.x - e.x), a) <= A.abre / 2 && G.vista(e.x, e.y, P.x, P.y)) { G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
          if (!v) G.addFx({ type: 'ring', x: fx, y: fy - 10, r0: 6, r1: A.alcance * 0.8, c: pal.claro, life: 0.25 });
        }
        return f.t < A.aviso + 0.3;
      },
      suelo(G, ctx, f, cx, cy) { if (f.t < A.aviso) conVista(ctx, V, cx, cy, () => sector(ctx, e.x - cx, e.y - cy, e.r * 0.5, R, a, A.abre, f.t / A.aviso, pal, G.realTime)); },
    };
  }
  // 16. Orbe: una esfera grande y lenta que sale de él hacia donde estabas al lanzarla (vel px/s; si choca con algo, se
  //     para ahí) y estalla al llegar (radio r), con su círculo en el suelo desde el principio. Su aspecto flota sobre su
  //     sombra; al estallar, el de fin de orbe (orboom) o el de su impacto
  function orbe(G, e, A) {
    const P = G.P, pal = e.gj.pal, a = Math.atan2(P.y - e.y, P.x - e.x), v = ver(e, 'orbe'), bv = ver(e, 'orboom') || ver(e, 'impacto'), W = G.world;
    const x0 = e.x + Math.cos(a) * (e.r + 8), y0 = e.y + Math.sin(a) * (e.r + 8);
    let tx = P.x, ty = P.y; const k = W.rayClip(x0, y0, tx, ty); if (k < 1) { tx = x0 + (tx - x0) * k * 0.95; ty = y0 + (ty - y0) * k * 0.95; }
    const L = Math.hypot(tx - x0, ty - y0), T = Math.max(0.6, L / A.vel), av = marca('circle', tx, ty, A.r, pal.vivo), c = { x: tx, y: ty };
    return {
      e, pal, t: 0, x: x0, y: y0, boom: false,
      upd(G, f) {
        const u = clamp((f.t - A.aviso) / T, 0, 1), m = ease(u);
        f.x = x0 + (tx - x0) * m; f.y = y0 + (ty - y0) * m;
        if (bv) sale(G, bv, c, f.t, A.aviso + T, { esc: A.r / 40 });
        if (!f.boom && u >= 1) {
          f.boom = true; G.cam.shake = Math.max(G.cam.shake, 8);
          G.gjBoom(e, tx, ty, A.r, A.dmg, true, !!bv, null, c.ve); if (!G.gjActivo(e)) return false;
        }
        return f.t < A.aviso + T + 0.05;
      },
      suelo(G, ctx, f, cx, cy) {
        if (f.boom) return;
        av.t = A.aviso + T - f.t; av.tMax = A.aviso + T; G.drawTele(ctx, av, cx, cy);
        ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(f.x - cx, f.y - cy, 14, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
      },
      aire(G, ctx, f, cx, cy) {
        if (f.boom) return;
        const g = ease(clamp(f.t / A.aviso, 0, 1)), y = f.y - 26 - 6 * Math.sin(f.t * 3);
        if (v) pinta(G, ctx, v, f.t, f.x - cx, y - cy, { alpha: g, esc: (v.A.esc || 1) * (0.5 + 0.5 * g), flip: Math.cos(a) < 0 });
        else esfera(ctx, f.x - cx, y - cy, 4 + 10 * g, pal, 1);
      },
    };
  }

  // ---------- Ataques nuevos (16-12-2026), a partir de los vídeos de Sergio ----------
  // Un fantasma del jefe e en (x, y) de la pantalla: su hoja (andando hacia look, en su instante t), teñida del color
  // del tipo (pal) y medio transparente (al), con su sombra de color en el suelo. Sin hoja, una esfera
  function fantasma(G, ctx, e, x, y, look, t, al, pal) {
    if (al <= 0) return;
    ctx.save(); ctx.globalAlpha = al * 0.4; ctx.fillStyle = pal.vivo; ctx.beginPath(); ctx.ellipse(x, y, e.r * 1.25, e.r * 0.42, 0, 0, TAU); ctx.fill(); ctx.restore();
    const set = e.set;
    if (!set || !SS.Anim) { esfera(ctx, x, y - e.body, e.r * 0.8, pal, al * 0.8); return; }
    SS.Anim.draw(ctx, set, SS.Anim.frame(set, 'walk', t, look), x, y, 1, { rs: G.rs, scale: G.bossScale(set, e.esc), alpha: al, tint: { c: pal.vivo, a: 0.65 } });
  }
  // 17. Embestida: un carril desde él por donde estás (del ancho de su cuerpo; lo corta un muro) y, al acabar el aviso,
  //     lo cruza (con e.dashT: lo mueve updateBoss, en js/game.js, como sus embestidas de siempre) dejando una estela de
  //     fantasmas suyos; te da una vez por embestida si te alcanza. n seguidas: antes de cada una, otra vez su carril
  function embestida(G, e, A, n) {
    const pal = e.gj.pal, W = G.world;
    const f = { e, pal, t: 0, T: 0, k: 0, fase: 'aviso', golpe: false, rastro: [], rT: 0, c: null };
    const apunta = () => {
      const P = G.P, a = Math.atan2(P.y - e.y, P.x - e.x), ux = Math.cos(a), uy = Math.sin(a);
      const L = Math.max(40, A.alcance * W.rayClip(e.x, e.y, e.x + ux * A.alcance, e.y + uy * A.alcance) - e.r * 0.6);
      f.c = { ux, uy, L, av: marca('line', e.x, e.y, 0, pal.vivo, { x2: e.x + ux * (L + e.r), y2: e.y + uy * (L + e.r), w: e.r * 2 }) };
    };
    apunta();
    f.upd = (G, f, dt) => {
      if (!G.gjActivo(e)) { if (f.fase === 'carga') e.dashT = 0; return false; }
      f.T += dt;
      const c = f.c;
      if (f.fase === 'aviso') {
        e.look = look8(c.ux, c.uy); e.face = c.ux > 0 ? 1 : -1;
        if (f.T >= (f.k ? A.espera + A.aviso * 0.7 : A.aviso)) {
          f.fase = 'carga'; f.T = 0; f.golpe = false;
          e.act = null; e.dashT = A.dura; e.dvx = (c.ux * c.L) / A.dura; e.dvy = (c.uy * c.L) / A.dura;
          G.cam.shake = Math.max(G.cam.shake, 4); SS.Audio && SS.Audio.sfx('swoosh');
        }
      } else if (f.fase === 'carga') {
        f.rT -= dt; if (f.rT <= 0) { f.rT = 0.04; f.rastro.push({ x: e.x, y: e.y, t: f.t, look: e.look }); }
        const P = G.P;
        if (!f.golpe && Math.hypot(P.x - e.x, P.y - e.y) < e.r + (P.r || 7) + 6) { f.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        if (e.dashT <= 0 || f.T >= A.dura + 0.1) {
          e.dashT = 0; G.cam.shake = Math.max(G.cam.shake, 5);
          G.addFx({ type: 'ring', x: e.x, y: e.y - 4, r0: 6, r1: e.r * 2.2, c: pal.claro, life: 0.3 });
          G.addFx({ type: 'smoke', x: e.x, y: e.y - 6, life: 0.45, size: 1.2 });
          f.k++;
          if (f.k < n && G.gjActivo(e)) { f.fase = 'aviso'; f.T = 0; apunta(); } else { f.fase = 'fin'; f.T = 0; }
        }
      }
      while (f.rastro.length && f.t - f.rastro[0].t > 0.32) f.rastro.shift();
      return f.fase !== 'fin' || f.rastro.length > 0;
    };
    f.suelo = (G, ctx, f, cx, cy) => {
      if (f.fase === 'aviso') {
        const tm = f.k ? A.espera + A.aviso * 0.7 : A.aviso, av = f.c.av;
        av.x = e.x; av.y = e.y; av.x2 = e.x + f.c.ux * (f.c.L + e.r); av.y2 = e.y + f.c.uy * (f.c.L + e.r);
        av.t = Math.max(0, tm - f.T); av.tMax = tm; G.drawTele(ctx, av, cx, cy);
      }
      // (la estela: sus fantasmas, de más viejo a más nuevo)
      for (const r of f.rastro) { const k = 1 - (f.t - r.t) / 0.32; fantasma(G, ctx, e, r.x - cx, r.y - cy, r.look, r.t * 3, 0.45 * k, pal); }
    };
    return f;
  }
  // 18. Sombras: n fantasmas suyos salen a tu alrededor, uno cada `cada` s (repartidos, a dist px de ti, empezando por
  //     un lado al azar); cada uno, al salir, marca su línea por donde estás entonces y, al acabar su aviso, la cruza a
  //     vel px/s hasta largo px (con su estela). Lo que golpea, ancho px. Atraviesan todo (son sombras) salvo los muros:
  //     desde el 17-12-2026 salen solo donde el jefe las ve y tú también (si no hay sitio, esa no sale) y, si su línea
  //     llega a un muro, chocan con él y se deshacen ahí
  function sombras(G, e, A, n) {
    const pal = e.gj.pal, a0 = rand(0, TAU), ss = [];
    for (let i = 0; i < n; i++) ss.push({ at: i * A.cada, a: a0 + (i * TAU) / n + rand(-0.25, 0.25), rastro: [], rT: 0 });
    const fin = (n - 1) * A.cada + A.aviso + A.largo / A.vel + 0.35;
    return {
      e, pal, t: 0, ss,
      upd(G, f, dt) {
        if (!G.gjActivo(e)) return false;
        const P = G.P;
        for (const s of ss) {
          if (f.t < s.at) continue;
          if (!s.on) {
            // (sale: a dist de ti, y su línea, por donde estás ahora; desde el 17-12-2026, donde la ven el jefe y tú: si
            // no, en la primera dirección de 12 que valga; sin ninguna, no sale)
            s.on = true; s.no = true;
            for (let k = 0; k < 12 && s.no; k++) {
              const a = s.a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (TAU / 12), x = P.x + Math.cos(a) * A.dist, y = P.y + Math.sin(a) * A.dist;
              if (sitio(G, e, x, y) && G.vista(x, y, P.x, P.y)) { s.no = false; s.x0 = x; s.y0 = y; }
            }
            if (s.no) continue;
            const b = Math.atan2(P.y - s.y0, P.x - s.x0); s.ux = Math.cos(b); s.uy = Math.sin(b); s.x = s.x0; s.y = s.y0; s.look = look8(s.ux, s.uy);
            // (hasta dónde llega: largo, o el muro que corta su línea)
            const k = G.world.rayClip(s.x0, s.y0, s.x0 + s.ux * A.largo, s.y0 + s.uy * A.largo); s.L = Math.max(12, A.largo * k - 6); s.muro = k < 1;
            s.av = marca('line', s.x0, s.y0, 0, pal.vivo, { x2: s.x0 + s.ux * s.L, y2: s.y0 + s.uy * s.L, w: A.ancho });
            G.addFx({ type: 'smoke', x: s.x0, y: s.y0 - 14, life: 0.45, size: 1.3 });
          }
          if (s.no) continue;
          const T = f.t - s.at - A.aviso;
          if (T < 0) continue;
          if (!s.va) { s.va = true; SS.Audio && SS.Audio.sfx('swoosh'); }
          const d = Math.min(s.L, A.vel * T); s.x = s.x0 + s.ux * d; s.y = s.y0 + s.uy * d;
          if (d >= s.L && s.muro && !s.choca) { s.choca = true; G.choque(s.x + s.ux * 6, s.y + s.uy * 6 - 14, pal.claro); }
          s.rT -= dt; if (d < s.L && s.rT <= 0) { s.rT = 0.035; s.rastro.push({ x: s.x, y: s.y, t: f.t }); }
          if (!s.golpe && d < s.L && Math.hypot(P.x - s.x, P.y - s.y) < A.ancho / 2 + (P.r || 7)) { s.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        for (const s of ss) while (s.rastro.length && f.t - s.rastro[0].t > 0.28) s.rastro.shift();
        return f.t < fin;
      },
      suelo(G, ctx, f, cx, cy) {
        for (const s of ss) if (s.on && !s.no && f.t < s.at + A.aviso) { s.av.t = s.at + A.aviso - f.t; s.av.tMax = A.aviso; G.drawTele(ctx, s.av, cx, cy); }
      },
      aire(G, ctx, f, cx, cy) {
        for (const s of ss) {
          if (!s.on || s.no) continue;
          for (const r of s.rastro) fantasma(G, ctx, e, r.x - cx, r.y - cy, s.look, r.t * 3, 0.35 * (1 - (f.t - r.t) / 0.28), pal);
          // (contra un muro, se deshace enseguida)
          const T = f.t - s.at, fin = A.aviso + s.L / A.vel - (s.muro ? 0.2 : 0);
          const al = T < 0.25 ? T / 0.25 : T > fin ? clamp(1 - (T - fin) / 0.3, 0, 1) : 1;
          fantasma(G, ctx, e, s.x - cx, s.y - cy, s.look, f.t * (T > A.aviso ? 3 : 0.6), 0.72 * al, pal);
        }
      },
    };
  }
  // 19. Espiral: sus esferas se juntan girando a su alrededor (aviso) y salen en espiral: brazos brazos, una esfera por
  //     brazo cada `cada` s durante dura s, girando giro rad/s hacia un lado al azar. Empieza con un hueco hacia ti y un
  //     brazo justo detrás que te barre a media ráfaga: si te quedas quieto te da. Son proyectiles (this.eproj): los
  //     para un muro. Sin su línea de trayectoria, que con tantos no se vería nada
  function espiral(G, e, A, n) {
    const pal = e.gj.pal, tp = e.gj.tipo || (e.tipos && e.tipos[0]), dir = Math.random() < 0.5 ? 1 : -1;
    const a0 = Math.atan2(G.P.y - e.y, G.P.x - e.x) - (dir * Math.PI) / (2 * n);
    const ang = (t) => a0 + dir * A.giro * t;
    return {
      e, pal, t: 0, k: 0,
      upd(G, f) {
        if (!G.gjActivo(e)) return false;
        const T = f.t - A.aviso;
        while (T >= 0 && f.k * A.cada <= Math.min(T, A.dura)) {
          const b = ang(f.k * A.cada), sx = e.x, sy = e.y - e.mouth;
          for (let i = 0; i < n; i++) G.enemyShot(sx, sy, b + (i * TAU) / n, A.vel, e.dmg * A.dmg, { h: e.mouth, tipo: tp, col: pal.color, r: A.r, life: A.alcance / A.vel, gj: true, pal, draw: dibujaEsfera, sinRuta: true });
          if (f.k === 0) { G.cam.shake = Math.max(G.cam.shake, 3); SS.Audio && SS.Audio.sfx('burst'); }
          f.k++;
        }
        return T < A.dura;
      },
      // (las que se juntan: n esferas que giran a su alrededor, cada vez más cerca y más grandes; al soltarlas, giran con
      // la espiral)
      aire(G, ctx, f, cx, cy) {
        const T = f.t - A.aviso; if (T > A.dura) return;
        const k = ease(clamp(f.t / A.aviso, 0, 1)), R = e.r * (1.9 - 0.7 * k), b = T < 0 ? a0 + dir * f.t * 5 : ang(T), al = T < 0 ? 0.4 + 0.6 * k : clamp(1 - T / A.dura, 0.3, 1);
        for (let i = 0; i < n; i++) { const a = b + (i * TAU) / n; esfera(ctx, e.x + Math.cos(a) * R - cx, e.y - e.mouth + Math.sin(a) * R * 0.55 - cy, 1.5 + A.r * 0.8 * k, pal, al); }
      },
    };
  }
  // 20. Cadenas: n carriles paralelos en diagonal (a carril px uno del siguiente; uno, por donde estás), y por cada uno
  //     pasa una cadena de m esferas, a vel px/s, una cada `cada` s en desorden. Cada carril se marca en el suelo aviso s
  //     antes de que salga la suya y hasta que ha pasado. La cadena entra desde lejos (largo/2 px antes de ti) y sale
  //     igual de lejos por el otro lado. Te da una vez cada cadena. Desde el 17-12-2026, sus carriles van por donde el
  //     jefe ve (detrás de un muro, delante de él) y se cortan en los muros: la cadena entra por el lado libre y, si al
  //     otro lado hay un muro, choca con él esfera a esfera
  const DIAG = [Math.PI / 4, (3 * Math.PI) / 4, -Math.PI / 4, (-3 * Math.PI) / 4];
  function cadenas(G, e, A, n) {
    const P = G.P, W = G.world, pal = e.gj.pal, th = DIAG[Math.floor(Math.random() * DIAG.length)], ux0 = Math.cos(th), uy0 = Math.sin(th), nx = -uy0, ny = ux0;
    const H = A.largo / 2, cola = (A.m - 1) * A.sep, k0 = Math.floor(Math.random() * n), orden = [], p0 = hasta(G, e.x, e.y, P.x, P.y);
    for (let j = 0; j < n; j++) orden.splice(Math.floor(Math.random() * (orden.length + 1)), 0, j);
    const cs = [];
    for (let j = 0; j < n; j++) {
      const o = (j - k0) * A.carril, x = p0.x + nx * o, y = p0.y + ny * o, at = A.aviso + orden.indexOf(j) * A.cada;
      if (j !== k0 && !sitio(G, e, x, y)) continue; // (un carril que el jefe no ve: no sale)
      // (de dónde a dónde: a, el principio; b, el final, cortados por los muros; si solo un lado tiene muro, entra por el
      // otro: u, hacia dónde va)
      let ka = W.rayClip(x, y, x - ux0 * H, y - uy0 * H), kb = W.rayClip(x, y, x + ux0 * H, y + uy0 * H), ux = ux0, uy = uy0;
      if (ka < 1 && kb >= 1) { [ka, kb] = [kb, ka]; ux = -ux0; uy = -uy0; }
      const a = -H * ka, b = Math.max(a + 10, H * kb - (kb < 1 ? 4 : 0));
      cs.push({ x, y, at, ux, uy, a, b, mb: kb < 1, av: marca('line', x + ux * a, y + uy * a, 0, pal.vivo, { x2: x + ux * b, y2: y + uy * b, w: A.r * 2 + 8 }) });
    }
    const fin = Math.max(0, ...cs.map((c) => c.at + (c.b - c.a + cola) / A.vel));
    const cabeza = (c, t) => c.a + A.vel * (t - c.at);
    return {
      e, pal, t: 0, cs,
      upd(G, f) {
        if (!G.gjActivo(e)) return false;
        const P = G.P;
        for (const c of cs) {
          const s = cabeza(c, f.t); if (s < c.a || s - cola > c.b) continue;
          const ux = c.ux, uy = c.uy;
          // (contra un muro: cada esfera que llega choca con él)
          if (c.mb) while (s - (c.nch || 0) * A.sep >= c.b && (c.nch || 0) < A.m) { c.nch = (c.nch || 0) + 1; G.choque(c.x + ux * c.b, c.y + uy * c.b - 8, pal.claro); }
          if (c.golpe) continue;
          const a = clamp(s, c.a, c.b), b = clamp(s - cola, c.a, c.b);
          if (segDist(P.x, P.y - 6, c.x + ux * a, c.y + uy * a - 8, c.x + ux * b, c.y + uy * b - 8) < A.r + 5) { c.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return f.t < fin;
      },
      suelo(G, ctx, f, cx, cy) {
        for (const c of cs) {
          if (f.t < c.at - A.aviso || cabeza(c, f.t) - cola > c.b) continue;
          c.av.t = Math.max(0, c.at - f.t); c.av.tMax = A.aviso;
          if (f.t > c.at) { ctx.save(); ctx.globalAlpha = 0.6; G.drawTele(ctx, c.av, cx, cy); ctx.restore(); } else G.drawTele(ctx, c.av, cx, cy);
        }
      },
      aire(G, ctx, f, cx, cy) {
        for (const c of cs) {
          const s0 = cabeza(c, f.t), b = c.mb ? c.b : c.b + 10, ux = c.ux, uy = c.uy; if (s0 < c.a - 10 || s0 - cola > b) continue;
          for (let i = A.m - 1; i >= 0; i--) {
            const s = s0 - i * A.sep; if (s < c.a - 10 || s > b) continue;
            const w = Math.sin(f.t * 10 - i * 0.7) * 2.2, x = c.x + ux * s + nx * w - cx, y = c.y + uy * s + ny * w - 8 - cy;
            const al = Math.min(1, (s - c.a + 10) / 40, (b - s) / (c.mb ? 10 : 40));
            esfera(ctx, x, y, A.r * (1 - (i / A.m) * 0.35), pal, al);
          }
        }
      },
    };
  }
  // 21. Muralla: muros de energía (largo × grosor) que aparecen a dist px de ti y te cruzan a vel px/s (hasta dist px
  //     más allá): el primero, del lado del jefe; los siguientes, cada `cada` s, de lado (en cruz) y del otro. Avisan con
  //     su línea de salida y el camino que barrerán. Te da una vez cada uno. Desde el 17-12-2026, solo salen donde el jefe
  //     ve (detrás de un muro, delante de él; si no, del otro lado, y si tampoco, ese no sale), se cortan a los lados en
  //     los muros y, si llegan a uno de frente, chocan con él y se deshacen ahí
  function muralla(G, e, A, n) {
    const P = G.P, W = G.world, pal = e.gj.pal, th0 = Math.atan2(P.y - e.y, P.x - e.x), ms = [], p0 = hasta(G, e.x, e.y, P.x, P.y);
    for (let i = 0; i < n; i++) {
      const th = th0 + i * (Math.PI / 2) * (i % 2 ? (Math.random() < 0.5 ? 1 : -1) : 1);
      for (const sg of [1, -1]) {
        const ux = Math.cos(th) * sg, uy = Math.sin(th) * sg, nx = -uy, ny = ux;
        const sx = p0.x - ux * A.dist, sy = p0.y - uy * A.dist, h = A.largo / 2;
        if (!sitio(G, e, sx, sy)) continue;
        // (D: hasta dónde llega de frente, 2 × dist o el muro; muro: si choca con uno)
        const k = W.rayClip(sx, sy, sx + ux * 2 * A.dist, sy + uy * 2 * A.dist), D = Math.max(8, 2 * A.dist * k - (k < 1 ? 4 : 0));
        ms.push({ ux, uy, nx, ny, sx, sy, h, D, muro: k < 1, at: A.aviso + i * A.cada, av: marca('line', sx - nx * h, sy - ny * h, 0, pal.vivo, { x2: sx + nx * h, y2: sy + ny * h, w: A.grosor }) });
        break;
      }
    }
    if (!ms.length) return null;
    const viajeDe = (m) => m.D / A.vel, fin = Math.max(...ms.map((m) => m.at + viajeDe(m))) + 0.25;
    const centro = (m, t) => { const d = clamp(A.vel * (t - m.at), 0, m.D); return [m.sx + m.ux * d, m.sy + m.uy * d, d]; };
    // (lo que mide a cada lado del centro (x, y), hasta los muros: [izquierda, derecha])
    const lados = (m, x, y) => [m.h * W.rayClip(x, y, x - m.nx * m.h, y - m.ny * m.h), m.h * W.rayClip(x, y, x + m.nx * m.h, y + m.ny * m.h)];
    return {
      e, pal, t: 0, ms,
      upd(G, f) {
        if (!G.gjActivo(e)) return false;
        const P = G.P;
        for (const m of ms) {
          const viaje = viajeDe(m);
          if (f.t < m.at || m.choca) continue;
          if (f.t > m.at + viaje) { if (m.muro) { m.choca = true; const [x, y] = centro(m, f.t), [l, r] = lados(m, x, y); for (const q of [-l * 0.6, 0, r * 0.6]) G.choque(x + m.ux * 4 + m.nx * q, y + m.uy * 4 + m.ny * q - 8, pal.claro); } continue; }
          if (!m.sale) { m.sale = true; G.cam.shake = Math.max(G.cam.shake, 3); SS.Audio && SS.Audio.sfx('burst'); }
          const [x, y] = centro(m, f.t), [l, r] = (m.lr = lados(m, x, y));
          if (m.golpe) continue;
          if (segDist(P.x, P.y - 4, x - m.nx * l, y - m.ny * l, x + m.nx * r, y + m.ny * r) < A.grosor / 2 + 5) { m.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return f.t < fin;
      },
      suelo(G, ctx, f, cx, cy) {
        for (const m of ms) {
          if (f.t < m.at) {
            // (el camino que barrerá, tenue, y su línea de salida, que se llena)
            if (f.t < m.at - A.aviso - 0.05) continue;
            const ex = m.sx + m.ux * m.D, ey = m.sy + m.uy * m.D;
            ctx.save(); ctx.globalAlpha = 0.13; ctx.fillStyle = pal.vivo; ctx.beginPath();
            ctx.moveTo(m.sx - m.nx * m.h - cx, m.sy - m.ny * m.h - cy); ctx.lineTo(m.sx + m.nx * m.h - cx, m.sy + m.ny * m.h - cy);
            ctx.lineTo(ex + m.nx * m.h - cx, ey + m.ny * m.h - cy); ctx.lineTo(ex - m.nx * m.h - cx, ey - m.ny * m.h - cy); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 0.5; ctx.strokeStyle = pal.claro; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.lineDashOffset = -(G.realTime || 0) * 30; ctx.stroke(); ctx.restore();
            m.av.t = m.at - f.t; m.av.tMax = A.aviso; G.drawTele(ctx, m.av, cx, cy);
            continue;
          }
          // (lo que deja detrás al pasar: un rastro que se apaga)
          const viaje = viajeDe(m), [x, y, d] = centro(m, f.t), T = f.t - m.at, al = T > viaje ? clamp(1 - (T - viaje) / 0.25, 0, 1) : 1, L = Math.min(d, 46), [hl, hr] = m.lr || [m.h, m.h];
          if (L < 2 || al <= 0) continue;
          const g = ctx.createLinearGradient(x - cx, y - cy, x - m.ux * L - cx, y - m.uy * L - cy);
          g.addColorStop(0, hexA(pal.vivo, 0.35 * al)); g.addColorStop(1, hexA(pal.vivo, 0));
          ctx.fillStyle = g; ctx.beginPath();
          ctx.moveTo(x - m.nx * hl - cx, y - m.ny * hl - cy); ctx.lineTo(x + m.nx * hr - cx, y + m.ny * hr - cy);
          ctx.lineTo(x - m.ux * L + m.nx * hr - cx, y - m.uy * L + m.ny * hr - cy); ctx.lineTo(x - m.ux * L - m.nx * hl - cx, y - m.uy * L - m.ny * hl - cy); ctx.closePath(); ctx.fill();
        }
      },
      aire(G, ctx, f, cx, cy) {
        for (const m of ms) {
          const viaje = viajeDe(m), T = f.t - m.at; if (T < 0 || T > viaje + (m.muro ? 0.12 : 0.25)) continue;
          // (contra un muro, se deshace enseguida; a los lados, se corta en los muros)
          const [x, y] = centro(m, f.t), al = T > viaje ? clamp(1 - (T - viaje) / (m.muro ? 0.12 : 0.25), 0, 1) : clamp(T / 0.08, 0, 1), [l, r] = m.lr || [m.h, m.h];
          barra(ctx, x - m.nx * l - cx, y - m.ny * l - 8 - cy, x + m.nx * r - cx, y + m.ny * r - 8 - cy, A.grosor, pal, al, G.realTime || 0, m.ux, m.uy);
        }
      },
    };
  }
  // 22. Medialunas: n medias lunas que salen de él abiertas (abre rad, alrededor de la dirección hacia ti) y se curvan
  //     hacia donde estabas al lanzarlas (girando hasta curva rad/s; al pasar por allí, siguen rectas) durante dura s. Las
  //     para un muro. Te da una vez cada una
  function medialuna(G, e, A, n) {
    const P = G.P, pal = e.gj.pal, a = Math.atan2(P.y - e.y, P.x - e.x), tx = P.x, ty = P.y, W = G.world, ms = [];
    for (let i = 0; i < n; i++) {
      const h = a + (n > 1 ? (i / (n - 1) - 0.5) * A.abre : 0);
      ms.push({ x: e.x + Math.cos(h) * e.r * 0.7, y: e.y + Math.sin(h) * e.r * 0.7, h, gira: 0, rastro: [] });
    }
    return {
      e, pal, t: 0, ms,
      upd(G, f, dt) {
        if (!G.gjActivo(e)) return false;
        const T = f.t - A.aviso; if (T < 0) return true;
        if (!f.sale) { f.sale = true; SS.Audio && SS.Audio.sfx('swoosh'); }
        const P = G.P; let q = false;
        for (const m of ms) {
          if (m.fin) continue;
          if (!m.paso) {
            let da = Math.atan2(ty - m.y, tx - m.x) - m.h; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
            m.gira = clamp(da, -A.curva * dt, A.curva * dt); m.h += m.gira;
            if (Math.hypot(tx - m.x, ty - m.y) < 18) m.paso = true;
          } else m.gira = 0;
          m.x += Math.cos(m.h) * A.vel * dt; m.y += Math.sin(m.h) * A.vel * dt;
          m.rastro.push({ x: m.x, y: m.y, t: f.t }); while (m.rastro.length > 6) m.rastro.shift();
          if (W.solidAt(m.x, m.y) || T > A.dura) { m.fin = true; G.choque(m.x, m.y - 10, pal.claro); continue; }
          q = true;
          if (!m.golpe && Math.hypot(P.x - m.x, P.y - m.y) < A.r * 0.8 + (P.r || 7)) { m.golpe = true; G.hurtPlayer(e.dmg * A.dmg, e); if (!G.gjActivo(e)) return false; }
        }
        return q;
      },
      aire(G, ctx, f, cx, cy) {
        const T = f.t - A.aviso;
        // (antes de salir: el brillo que se carga delante de él)
        if (T < 0) { const k = ease(clamp(f.t / A.aviso, 0, 1)); luna(ctx, e.x + Math.cos(a) * e.r * 0.7 - cx, e.y + Math.sin(a) * e.r * 0.7 - 12 - cy, a, A.r * (0.4 + 0.6 * k), pal, 0.5 + 0.5 * k); return; }
        for (const m of ms) {
          if (m.fin) continue;
          for (let i = 0; i < m.rastro.length - 1; i++) { const r = m.rastro[i]; luna(ctx, r.x - cx, r.y - 10 - cy, m.h, A.r * 0.9, pal, 0.12 + 0.05 * i); }
          luna(ctx, m.x - cx, m.y - 10 - cy, m.h, A.r, pal, 1);
        }
      },
    };
  }

  // ================= DIBUJO =================
  // un muro de energía de (x1, y1) a (x2, y2), de grosor w, que avanza hacia (ux, uy): su halo, el cuerpo con los dos
  // extremos redondos, el brillo, el núcleo, los bordes oscuros y la cresta que salpica por delante
  function barra(ctx, x1, y1, x2, y2, w, pal, al, t, ux, uy) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1 || al <= 0) return;
    ctx.save(); ctx.globalAlpha = al; ctx.lineCap = 'round';
    const raya = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    ctx.globalAlpha = al * 0.35; raya(pal.color, w + 8);
    ctx.globalAlpha = al; raya(pal.borde, w + 2); raya(pal.color, w); raya(pal.claro, w * 0.5); raya(pal.nucleo, Math.max(1, w * 0.18));
    // (la cresta: chispas que saltan por delante, a lo largo del muro)
    const m = Math.max(4, Math.round(L / 14));
    for (let i = 0; i <= m; i++) {
      const k = i / m, ph = t * 9 + i * 1.7, d = w * 0.55 + 3 + 3 * Math.sin(ph);
      const x = x1 + (x2 - x1) * k + ux * d, y = y1 + (y2 - y1) * k + uy * d;
      ctx.fillStyle = i % 2 ? pal.claro : pal.nucleo; ctx.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2);
    }
    ctx.restore();
  }
  // una media luna en (x, y) que vuela hacia h (su lado curvo, delante), de tamaño r
  function luna(ctx, x, y, h, r, pal, al) {
    if (r <= 1 || al <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.globalAlpha = al;
    const forma = (k) => { ctx.beginPath(); ctx.arc(0, 0, r * k, -1.25, 1.25); ctx.arc(-r * 0.42 * k, 0, r * 0.86 * k, 1.05, -1.05, true); ctx.closePath(); };
    ctx.globalAlpha = al * 0.35; ctx.fillStyle = pal.color; forma(1.25); ctx.fill();
    ctx.globalAlpha = al; ctx.fillStyle = pal.borde; forma(1.08); ctx.fill();
    ctx.fillStyle = pal.color; forma(1); ctx.fill();
    ctx.fillStyle = pal.claro; ctx.beginPath(); ctx.arc(0, 0, r * 0.94, -0.95, 0.95); ctx.arc(-r * 0.12, 0, r * 0.86, 0.8, -0.8, true); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = pal.nucleo; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, r * 0.95, -0.6, 0.6); ctx.stroke();
    ctx.restore();
  }
  // un anillo (o un arco, de a0 a a1) de energía: halo, cuerpo, brillo y núcleo, con los bordes oscuros
  function anillo(ctx, x, y, r, w, pal, al, a0, a1) {
    if (r <= 1 || al <= 0) return;
    ctx.save(); ctx.lineCap = 'butt';
    const arc = (rr) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, rr), a0, a1); ctx.stroke(); };
    ctx.globalAlpha = al * 0.35; ctx.strokeStyle = pal.color; ctx.lineWidth = w + 6; arc(r);
    ctx.globalAlpha = al; ctx.lineWidth = w; arc(r);
    ctx.strokeStyle = pal.claro; ctx.lineWidth = Math.max(1, w * 0.45); arc(r);
    ctx.strokeStyle = pal.nucleo; ctx.lineWidth = Math.max(1, w * 0.16); arc(r);
    ctx.strokeStyle = pal.borde; ctx.lineWidth = 1.2; arc(r - w / 2); arc(r + w / 2);
    ctx.restore();
  }
  // un rayo recto de (x1, y1) a (x2, y2), de ancho w: halo, cuerpo, brillo, núcleo y bordes oscuros, que tiembla un poco
  function haz(ctx, x1, y1, x2, y2, w, pal, al, t) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1 || al <= 0) return;
    w *= 1 + 0.08 * Math.sin(t * 40);
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); ctx.globalAlpha = al;
    ctx.fillStyle = hexA(pal.color, 0.35); ctx.fillRect(0, -w / 2 - 3, L, w + 6);
    ctx.fillStyle = pal.color; ctx.fillRect(0, -w / 2, L, w);
    ctx.fillStyle = pal.claro; ctx.fillRect(0, -w * 0.28, L, w * 0.56);
    ctx.fillStyle = pal.nucleo; ctx.fillRect(0, -w * 0.11, L, w * 0.22);
    ctx.fillStyle = pal.borde; ctx.fillRect(0, -w / 2 - 1, L, 1.5); ctx.fillRect(0, w / 2 - 0.5, L, 1.5);
    // (la punta, redonda y brillante)
    ctx.fillStyle = pal.claro; ctx.beginPath(); ctx.arc(L, 0, w * 0.55, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.nucleo; ctx.beginPath(); ctx.arc(L, 0, w * 0.25, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // una esfera de energía de radio r: borde oscuro, cuerpo, brillo y núcleo
  function esfera(ctx, x, y, r, pal, al) {
    if (r <= 0.5) return;
    ctx.globalAlpha = al * 0.35; ctx.fillStyle = pal.color; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, TAU); ctx.fill();
    ctx.globalAlpha = al; ctx.fillStyle = pal.borde; ctx.beginPath(); ctx.arc(x, y, r + 1.2, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.claro; ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.fill();
    ctx.fillStyle = pal.nucleo; ctx.beginPath(); ctx.arc(x - r * 0.2, y - r * 0.2, r * 0.32, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // los proyectiles dimensionales (en this.eproj, con su estela)
  function dibujaEsfera(G, ctx, q, cx, cy) {
    const pal = q.pal, x = q.x - cx, y = q.y - cy, sp = Math.hypot(q.vx, q.vy) || 1, ux = q.vx / sp, uy = q.vy / sp, r = q.r || 5;
    ctx.fillStyle = pal.color;
    for (let i = 3; i >= 1; i--) { ctx.globalAlpha = 0.3 - i * 0.06; ctx.beginPath(); ctx.arc(x - ux * i * r * 0.95, y - uy * i * r * 0.95, r * (1 - i * 0.18), 0, TAU); ctx.fill(); }
    esfera(ctx, x, y, r, pal, 1);
  }
  // un meteorito cayendo en (x, y), que viene de (x - vx, y - vy): su estela y la roca encendida
  function meteoro(ctx, x, y, vx, vy, r, pal) {
    const L = Math.hypot(vx, vy) || 1, ux = vx / L, uy = vy / L;
    ctx.save(); ctx.lineCap = 'round';
    ctx.globalAlpha = 0.35; ctx.strokeStyle = pal.color; ctx.lineWidth = r * 2.2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * 34, y - uy * 34); ctx.stroke();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = pal.claro; ctx.lineWidth = r; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ux * 20, y - uy * 20); ctx.stroke();
    ctx.restore();
    esfera(ctx, x, y, r, pal, 1);
    ctx.fillStyle = pal.borde; ctx.fillRect(Math.round(x + r * 0.1), Math.round(y + r * 0.1), 2, 2); ctx.fillRect(Math.round(x - r * 0.5), Math.round(y + r * 0.3), 1.5, 1.5);
  }
  // la explosión de un golpe de impacto o de un meteorito (gjBoom): destello, anillo que se abre y esquirlas
  function dibujaBoom(G, ctx, f, cx, cy) {
    const k = clamp(f.t / 0.45, 0, 1), x = f.x - cx, y = f.y - cy, pal = f.pal, r = f.r;
    ctx.save();
    ctx.globalAlpha = (1 - k) * 0.5; ctx.fillStyle = pal.color; ctx.beginPath(); ctx.arc(x, y, r * (0.6 + 0.5 * k), 0, TAU); ctx.fill();
    if (k < 0.45) { ctx.globalAlpha = 1 - k / 0.45; ctx.fillStyle = pal.nucleo; ctx.beginPath(); ctx.arc(x, y, r * (0.35 + 0.4 * k), 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = pal.claro; ctx.lineWidth = 3 * (1 - k) + 1; ctx.beginPath(); ctx.arc(x, y, r * (0.4 + 0.75 * ease(k)), 0, TAU); ctx.stroke();
    ctx.strokeStyle = pal.borde; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, r * (0.4 + 0.75 * ease(k)) + 2, 0, TAU); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = f.rnd + (i * TAU) / 8, d = r * (0.3 + 0.9 * k); ctx.fillStyle = i % 2 ? pal.oscuro : pal.claro; ctx.fillRect(Math.round(x + Math.cos(a) * d - 1.5), Math.round(y + Math.sin(a) * d * 0.7 - 1.5 - 8 * k), 3, 3); }
    ctx.restore();
  }
  // un rayo del cielo quebrado (sus puntos, de arriba al suelo)
  function zigzag(x, y) { const pts = [], H = 190, n = 8, x0 = x + rand(-24, 24); for (let i = 0; i <= n; i++) { const k = i / n; pts.push([x0 + (x - x0) * k + (i && i < n ? rand(-9, 9) : 0), y - H * (1 - k)]); } return pts; }
  function rayoQuebrado(ctx, pts, cx, cy, pal, al) {
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [w, c, a] of [[7, pal.color, 0.45], [3, pal.claro, 0.95], [1.3, pal.nucleo, 1]]) {
      ctx.globalAlpha = al * a; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0][0] - cx, pts[0][1] - cy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] - cx, pts[i][1] - cy);
      ctx.stroke();
    }
    ctx.restore();
  }
  // un grupo de pinchos que sale del suelo (k: lo que han salido, de 0 a 1; s: hacia qué lado se inclina)
  function pincho(ctx, x, y, r, k, s, pal) {
    ctx.save();
    ctx.globalAlpha = 0.45 * k; ctx.fillStyle = pal.borde; ctx.beginPath(); ctx.ellipse(x, y, r * 0.95, r * 0.42, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    for (const [dx, h, w] of [[-r * 0.55 * s, 1.05, 0.34], [r * 0.5 * s, 0.85, 0.3], [0, 1.6, 0.42]]) {
      const H = r * h * k * 1.4, W = r * w, bx = x + dx, by = y + (dx ? 2 : 3);
      ctx.fillStyle = pal.borde; ctx.beginPath(); ctx.moveTo(bx - W - 1, by + 1); ctx.lineTo(bx + s * 1.5, by - H - 2); ctx.lineTo(bx + W + 1, by + 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.oscuro; ctx.beginPath(); ctx.moveTo(bx - W, by); ctx.lineTo(bx + s * 1.5, by - H); ctx.lineTo(bx, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.color; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + s * 1.5, by - H); ctx.lineTo(bx + W, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = pal.nucleo; ctx.fillRect(Math.round(bx + s * 1.5 - 0.5), Math.round(by - H), 1.5, Math.max(1, H * 0.25));
    }
    ctx.restore();
  }
  // un remolino de radio R que gira (rot): su base oscura, tres arcos que giran, su ojo y chispas alrededor
  function torbellino(ctx, x, y, R, rot, pal, al) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = al;
    ctx.fillStyle = hexA(pal.borde, 0.35); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const rr = R * (0.4 + i * 0.25), a = rot * (1.4 - i * 0.25) + i * 2.1;
      ctx.strokeStyle = pal.borde; ctx.lineWidth = 4.2 - i * 0.6; ctx.beginPath(); ctx.arc(0, 0, rr, a, a + 2.3); ctx.stroke();
      ctx.strokeStyle = i === 1 ? pal.claro : pal.color; ctx.lineWidth = 2.6 - i * 0.5; ctx.beginPath(); ctx.arc(0, 0, rr, a, a + 2.3); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, rr, a + Math.PI, a + Math.PI + 1.6); ctx.stroke();
    }
    ctx.fillStyle = pal.nucleo; ctx.beginPath(); ctx.arc(0, 0, Math.max(1.5, R * 0.16), 0, TAU); ctx.fill();
    for (let i = 0; i < 6; i++) { const a = -rot * 1.5 + (i * TAU) / 6; ctx.fillStyle = i % 2 ? pal.claro : pal.color; ctx.fillRect(Math.round(Math.cos(a) * R * 0.92 - 1), Math.round(Math.sin(a) * R * 0.92 - 1), 2, 2); }
    ctx.restore();
  }
  // Pilar de refugio (un efecto de this.fx, por orden de altura con los personajes): un monolito de piedra gris azulada,
  // neutro (para que no se confunda con nada del jefe), con una runa clara que late. Sale del suelo y, al acabar, se hunde
  function dibujaPilar(G, ctx, f, cx, cy) {
    const R = D.refugio, up = f.baja !== undefined ? 1 - clamp((f.t - f.baja) / R.baja, 0, 1) : ease(clamp(f.t / R.sube, 0, 1));
    if (up <= 0) return;
    const x = Math.round(f.x - cx), y = Math.round(f.y - cy), r = f.r, h = Math.round(R.alto * up), top = y - h;
    ctx.save();
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x + 2, y + 1, r + 4, (r + 4) * 0.4, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#14121e'; ctx.fillRect(x - r - 1, top - 4, 2 * r + 2, h + 6);
    ctx.fillStyle = '#8b8eab'; ctx.fillRect(x - r, top, r, h + 1);
    ctx.fillStyle = '#5b5d79'; ctx.fillRect(x, top, r, h + 1);
    ctx.fillStyle = '#4a4c66'; ctx.fillRect(x - r, y - 3, 2 * r, 3);
    ctx.fillStyle = '#b7bad6'; ctx.beginPath(); ctx.moveTo(x - r, top); ctx.lineTo(x, top - 4); ctx.lineTo(x + r, top); ctx.lineTo(x, top + 3); ctx.closePath(); ctx.fill();
    if (h > 14) {
      const a = 0.55 + 0.3 * Math.sin((G.realTime || 0) * 4 + f.x);
      ctx.fillStyle = 'rgba(190,240,255,' + a.toFixed(3) + ')';
      ctx.fillRect(x - Math.round(r * 0.55), top + 6, 2, h - 14); ctx.fillRect(x - Math.round(r * 0.55) - 2, top + 9, 6, 2); ctx.fillRect(x - Math.round(r * 0.55) - 2, top + Math.round(h / 2), 6, 2);
    }
    if (f.baja === undefined && f.t < R.sube) { ctx.globalAlpha = 1 - f.t / R.sube; ctx.fillStyle = '#d8d2c0'; for (let i = 0; i < 6; i++) ctx.fillRect(x - r - 3 + i * ((2 * r + 6) / 5), y - 2 - ((i * 7) % 4), 2, 2); }
    ctx.restore();
  }
  // el contorno de la zona que ve el jefe (la zona en peligro)
  function poly(ctx, M, cx, cy) { ctx.moveTo(M.vx[0] - cx, M.vy[0] - cy); for (let i = 1; i < NB; i++) ctx.lineTo(M.vx[i] - cx, M.vy[i] - cy); ctx.closePath(); }
  // dibuja fn recortado a la zona que ve el jefe (lo de detrás de lo que tapa no se ve)
  G.gjClip = function (ctx, cx, cy, fn) {
    const M = this.gjMapa; if (!M) { fn(); return; }
    ctx.save(); ctx.beginPath(); poly(ctx, M, cx, cy); ctx.clip(); fn(); ctx.restore();
  };
  // Bajo los personajes (después de las sombras del suelo, ver render en js/game.js): el aura del jefe en las fases 2 y 3,
  // la zona en peligro y las sombras durante la transición, y lo del suelo de cada ataque
  G.gjSuelo = function (ctx, cx, cy) {
    const e = this.boss, J = e && !e.dead && e.gj;
    if (J && J.fase > 1 && !J.tr) {
      const R = e.top * 0.85, x = e.x - cx, y = e.y - e.body - cy, a = (J.fase > 2 ? 0.5 : 0.36) + Math.sin(this.realTime * 6) * 0.1, g = ctx.createRadialGradient(x, y, 4, x, y, R);
      g.addColorStop(0, hexA(J.pal.vivo, a)); g.addColorStop(0.55, hexA(J.pal.vivo, a * 0.55)); g.addColorStop(1, hexA(J.pal.vivo, 0));
      ctx.fillStyle = g; ctx.fillRect(x - R, y - R, R * 2, R * 2);
    }
    if (J && J.tr && this.gjMapa) this.gjZona(ctx, cx, cy, e);
    for (const f of this.gjFx) if (f.suelo) f.suelo(this, ctx, f, cx, cy);
  };
  // La zona en peligro (lo que ve el jefe: del color de su tipo, con ondas que salen de él) y las sombras (a salvo:
  // oscurecidas, con su borde claro discontinuo). Aparece al empezar la carga y se va en la pausa. Durante la carga del
  // barrido, por dónde saldrán los rayos y hacia dónde girarán
  G.gjZona = function (ctx, cx, cy, e) {
    const M = this.gjMapa, J = e.gj, R = J.tr, pal = J.pal, W = this.world, o = W.origin || { x: 0, y: 0 }, b = W.bound || 328, t = this.realTime || 0;
    const k = R.etapa === 'ida' ? 0 : R.etapa === 'carga' ? clamp(R.t / 0.35, 0, 1) : R.etapa === 'ataque' || R.etapa === 'estalla' ? 1 : clamp(1 - R.t / D.trans.pausa, 0, 1);
    if (k <= 0) return;
    ctx.save();
    ctx.beginPath(); poly(ctx, M, cx, cy);
    ctx.fillStyle = hexA(pal.vivo, (0.16 + 0.06 * Math.sin(t * 7)) * k); ctx.fill();
    ctx.clip();
    ctx.lineWidth = 2; ctx.strokeStyle = hexA(pal.claro, 0.3 * k);
    for (let r = (t * 90) % 46; r < M.rmax; r += 46) { ctx.beginPath(); ctx.arc(M.x - cx, M.y - cy, r, 0, TAU); ctx.stroke(); }
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.rect(o.x - b - cx, o.y - b - cy, 2 * b, 2 * b); poly(ctx, M, cx, cy);
    ctx.fillStyle = 'rgba(0,0,0,' + (0.32 * k).toFixed(3) + ')'; ctx.fill('evenodd');
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * k).toFixed(3) + ')'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.lineDashOffset = -t * 12;
    ctx.beginPath();
    for (let i = 0; i < NB; i++) { const j = (i + 1) % NB; if (M.sombra[i] || M.sombra[j]) { ctx.moveTo(M.vx[i] - cx, M.vy[i] - cy); ctx.lineTo(M.vx[j] - cx, M.vy[j] - cy); } }
    ctx.stroke();
    ctx.restore();
    if (R.esp === 'barrido' && R.etapa === 'carga' && R.a0 !== undefined) {
      ctx.save(); ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.strokeStyle = hexA(pal.claro, 0.75 * k * (0.6 + 0.4 * Math.sin(t * 10)));
      for (let i = 0; i < R.E.rayos; i++) {
        const a = R.a0 + (i * TAU) / R.E.rayos, bn = binOf(a), L = Math.min(M.depth[bn], M.edge[bn]), x = M.x - cx, y = M.y - cy;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); ctx.stroke();
        // (la flecha del giro, a mitad del rayo)
        const rr = Math.min(L, 120) * 0.8, a2 = a + R.dir * 0.32;
        ctx.beginPath(); ctx.arc(x, y, rr, Math.min(a, a2), Math.max(a, a2)); ctx.stroke();
        const hx = x + Math.cos(a2) * rr, hy = y + Math.sin(a2) * rr, ta = a2 + (R.dir * Math.PI) / 2;
        ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(hx - Math.cos(ta - 0.5) * 7, hy - Math.sin(ta - 0.5) * 7); ctx.lineTo(hx, hy); ctx.lineTo(hx - Math.cos(ta + 0.5) * 7, hy - Math.sin(ta + 0.5) * 7); ctx.stroke(); ctx.setLineDash([6, 5]);
      }
      ctx.restore();
    }
  };
  // Encima de todo (también de la penumbra de la grieta): lo del aire de cada ataque, el escudo del jefe mientras es
  // invulnerable, la energía que junta en la carga y, si estás a cubierto durante la transición, un escudo sobre ti
  G.gjAire = function (ctx, cx, cy) {
    for (const f of this.gjFx) if (f.aire) f.aire(this, ctx, f, cx, cy);
    const e = this.boss, J = e && !e.dead && e.gj; if (!J) return;
    const pal = J.pal, t = this.realTime || 0, x = e.x - cx, y = e.y - e.body - cy;
    if (e.inv) {
      const rx = e.r * 1.9, ry = e.top * 0.62;
      ctx.save();
      ctx.fillStyle = hexA(pal.vivo, 0.12); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = hexA(pal.claro, 0.6 + 0.2 * Math.sin(t * 8)); ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = hexA(pal.nucleo, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, t * 2.5, t * 2.5 + 0.9); ctx.stroke();
      ctx.restore();
    }
    const R = J.tr; if (!R) return;
    if (R.etapa === 'carga' || (R.etapa === 'estalla' && !R.boom)) {
      // (en el estallido, más grande y latiendo cada vez más deprisa)
      const st = R.etapa === 'estalla', k = st ? clamp(R.t / D.estallido.aviso, 0, 1) : clamp(R.t / D.trans.carga, 0, 1), sy = e.y - e.top - 14 - cy;
      for (const p of R.par) { const px = x + Math.cos(p.a) * p.d, py = sy + Math.sin(p.a) * p.d * 0.7; ctx.fillStyle = p.c ? pal.claro : pal.vivo; ctx.fillRect(Math.round(px - 1), Math.round(py - 1), 2, 2); }
      esfera(ctx, x, sy, st ? (6 + 16 * ease(k)) * (1 + 0.12 * Math.sin(R.t * (10 + 30 * k))) : 3 + 11 * ease(k), pal, 1);
      ctx.save(); ctx.strokeStyle = hexA(pal.claro, 0.7); ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) { const a = t * 4 + (i * TAU) / 3, rr = 8 + 12 * ease(k); ctx.beginPath(); ctx.arc(x, sy, rr, a, a + 1.2); ctx.stroke(); }
      ctx.restore();
    }
    // (a cubierto: un escudo blanco con una marca verde sobre la cabeza del personaje)
    const P = this.P;
    if ((R.etapa === 'carga' || R.etapa === 'ataque' || R.etapa === 'estalla') && P.hp > 0 && this.gjSeguro(P.x, P.y)) {
      const X = Math.round(P.x - cx), Y = Math.round(P.y - 52 - cy + Math.sin(t * 5) * 1.5);
      ctx.save();
      ctx.fillStyle = '#14121e'; ctx.beginPath(); ctx.moveTo(X - 7, Y - 8); ctx.lineTo(X + 7, Y - 8); ctx.lineTo(X + 7, Y); ctx.lineTo(X, Y + 8); ctx.lineTo(X - 7, Y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.moveTo(X - 5.5, Y - 6.5); ctx.lineTo(X + 5.5, Y - 6.5); ctx.lineTo(X + 5.5, Y - 0.5); ctx.lineTo(X, Y + 6); ctx.lineTo(X - 5.5, Y - 0.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2fbf5a'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X - 3, Y - 1.5); ctx.lineTo(X - 0.5, Y + 1); ctx.lineTo(X + 3.5, Y - 4); ctx.stroke();
      ctx.restore();
    }
  };

  // ================= PRUEBA =================
  // Partida de prueba (13-12-2026): con ?grieta (o #grieta) en la dirección, a los 1,5 s de empezar se entra en una
  // grieta; con ?grieta=<jefe> (su id de SS.BOSSES, p. ej. ?grieta=kurama), con ese jefe. Al salir, la siguiente grieta
  // se abre a los pocos segundos (el portal, junto al personaje). Por lo demás, una partida normal.
  // Desde el 14-12-2026 también una lista, ?grieta=<jefe>,<jefe>,...: cada grieta, con el siguiente de la lista (en ese
  // orden; cuando han salido todos, vuelve a empezar), y nombres para listas enteras (LISTAS): ?grieta=blackclover, los
  // siete diablos de Black Clover (Sergio: «dame una prueba en la que estén los siete personajes nuevos»)
  const LISTAS = { blackclover: ['adramelech', 'gemelos', 'lilith', 'lucifero', 'megicula', 'naamah', 'zagred'] };
  const PRUEBA = (() => { // los ids pedidos ([] con ?grieta solo: jefes al azar), o null: sin prueba
    try {
      const m = /[?#&]grieta(?:=([a-z,]+))?/i.exec(decodeURIComponent((location.search || '') + (location.hash || '')));
      return m ? (m[1] || '').toLowerCase().split(',').flatMap((id) => LISTAS[id] || [id]) : null;
    } catch (err) { return null; }
  })();
  if (PRUEBA) {
    const lista = () => PRUEBA.filter((id) => SS.BOSSES[id] && SS.BOSSES[id].rift);
    // Con dos o más, el jefe de cada grieta es el primero de la lista que aún no ha salido (si se cerró un portal sin
    // entrar, sale en el siguiente) y, cuando ya han salido todos, el que va después del último
    const pick = G.pickRiftBoss;
    G.pickRiftBoss = function () {
      const L = lista(); if (L.length < 2) return pick.call(this);
      const nuevo = L.find((id) => !this.riftBossesSeen.includes(id)); if (nuevo) return nuevo;
      return L[(L.indexOf(this.riftBossesSeen[this.riftBossesSeen.length - 1]) + 1) % L.length];
    };
    const up = G.updateTime;
    G.updateTime = function (dt) {
      if (!this.inRift && !this.over && !this.reto && this.time > 1.5) {
        if (!this.gjPrueba) {
          this.gjPrueba = true;
          const id = lista()[0] || this.pickRiftBoss();
          if (id) { SS.Anim.need('boss:' + id); this.enterRift(SS.RIFTS[0], id); return; }
        } else if (!this.portal && this.riftT > 4) this.riftT = 4;
      }
      return up.call(this, dt);
    };
  }
})();
