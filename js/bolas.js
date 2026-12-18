/* Anime Survivor — la búsqueda de las siete bolas de dragón en la partida (13-12-2026; qué es y sus números, en
   js/data/bolas.js, SS.BUSQUEDA). Añade a la partida (SS.Game, js/game.js) lo suyo:
   - bqStart: al acabar la cinemática de Shenron (endCine), empieza la etapa 2 (this.bq.fase 2).
   - bqTick: cada paso de la partida, lleva los jefes (bqJefesTick: sin enemigos normales; jefes que van llegando, uno
     cada 6-8 s por fuera de la pantalla, y se quedan, varios a la vez (en this.jefesX de js/game.js), cada uno con sus
     ataques (los de js/jefes-grieta.js) y su ritmo; con la vida ×8 (SS.BUSQUEDA.jefes.vida), defensa y un daño que crece de forma exponencial,
     bqJefeEscala), abre la siguiente oportunidad
     cuando le toca (la primera a los SS.BUSQUEDA.primera s y las demás SS.BUSQUEDA.hueco s después de la anterior, de una en una: guardián y evento, uno y uno, y «Protege el
     artilugio» para la última bola; bqNuevaOp) y lleva la que está en marcha. Cada una, al abrirse, se queda con una
     bola al azar de las que siguen escondidas (est: 'juego') y dura B.tiempo s (45) hasta recoger su bola: si se
     supera, la bola cae al suelo (pick 'bola': collect → bqGot); si se acaba el tiempo (o se rompe el artilugio), lo
     suyo desaparece y la bola vuelve a esconderse (est: 'pend'; saldrá en otra).
   - Los guardianes: el jefe más cercano guarda la bola (e.guard): hay que derrotarlo a tiempo (killBoss → bqJefe). El
     artilugio: el jefe más cercano a él va a por él (e.nuc: updateBoss → bqNucJefe) y le golpea (bqNucGolpe); pegarle
     lo aparta. La barra de arriba es la de uno de ellos (this.jefeFoco: el guardián o el más cercano); los demás
     llevan la suya encima (bqBarra).
   - Con las siete: la reunión (this.reunion: la partida se para, las bolas giran y se juntan, Shenron ruge) y luego la
     etapa 3 (bqFase3): el personaje vuelve al centro de la arena, que se encoge a un círculo (world.round), Shenron
     llega otra vez con su cinemática (this.cine.f3, ver updateCine y endCine en js/game.js) y, sin más enemigos ni
     jefes, te persigue al máximo y te debilita cada poco (bqDebil).
   - El dibujo: lo del suelo (bqDrawSuelo: cráteres, el altar, runas), lo que tiene altura y va por profundidad con los
     personajes (bqDepth y bqDrawObj: los cofres, el artilugio, las columnas y los braseros del altar con su fuego), lo
     que va por el aire (bqDrawAire: los meteoritos que caen, la bola del guardián, la bola que sube al recogerla) y las
     flechas del borde (bqDrawGuia). Las bolas del suelo, con el resto del botín (bqPick, bqPickHalo).
   - Lo que enseña el HUD (bqHud: lo que está en marcha, debajo del reloj, con su tiempo; en la etapa 3, lo que te ha
     debilitado) y lo que se guarda al terminar (bqResult). */
(function () {
  'use strict';
  const SS = window.SS, FX = SS.FX, K = SS.GAME_KIT, B = SS.BUSQUEDA;
  if (!SS.Game || !K || !B) return;
  const { rand, clamp, ease, TAU, halo, glint, look8 } = K;
  const G = SS.Game.prototype;
  const IMG = {};
  for (let n = 1; n <= 7; n++) { IMG[n] = new Image(); IMG[n].src = SS.bolaImg(n); }
  // el artilugio que hay que proteger (el núcleo, tools/pack-bolas.py): su base, a NUC_Y de su alto
  const NUC = new Image(); NUC.src = 'assets/pickups/bolas/nucleo.png';
  const NUC_Y = 0.93, nucOk = () => NUC.complete && NUC.naturalWidth > 0;
  // el altar de invocación (tools/pack-bolas.py; sus medidas, en SS.BUSQUEDA.eventos.altar.img)
  const ALT = new Image(); ALT.src = 'assets/pickups/bolas/altar.png';
  const altOk = () => ALT.complete && ALT.naturalWidth > 0;
  const bit = (n) => 1 << (n - 1);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // halos (sumando luz): el naranja de las bolas y el morado de lo dimensional
  const bolaHalo = () => halo('bola', '255,240,190', '255,170,40', '255,110,0');
  const dimHalo = () => halo('bq-dim', '235,200,255', '170,90,255', '110,40,220');
  // hacia dónde queda algo (frases enteras, para que se traduzcan): 0 este, en el sentido de las agujas del reloj
  const DIRS = ['Hacia el este', 'Hacia el sureste', 'Hacia el sur', 'Hacia el suroeste', 'Hacia el oeste', 'Hacia el noroeste', 'Hacia el norte', 'Hacia el noreste'];
  const dirTxt = (dx, dy) => DIRS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  // el nombre de cada tipo de oportunidad (los eventos, el suyo)
  const opName = (op) => (op.k === 'jefe' ? 'Guardián dimensional' : op.tipo === 'cofre' ? 'Cofre del dragón' : B.eventos[op.tipo].name);
  // una bola dibujada en (x, y) (su centro, px del juego), de d px, con su imagen (suavizada: es más grande que su pixel art)
  function drawBola(ctx, n, x, y, d, a) {
    const im = IMG[n]; if (!(im && im.complete && im.naturalWidth)) return;
    const sm = ctx.imageSmoothingEnabled, a0 = ctx.globalAlpha;
    ctx.imageSmoothingEnabled = true; if (a !== undefined) ctx.globalAlpha = a0 * a;
    // (la imagen trae la bola en 66 de sus 72 px)
    const D = d * 72 / 66; ctx.drawImage(im, x - D / 2, y - D / 2, D, D);
    ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = a0;
  }
  // un arco de progreso (k de 0 a 1) alrededor de (x, y): su pista oscura y lo hecho, de su color
  function arco(ctx, x, y, r, k, col, ry) {
    ctx.save(); ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10,8,16,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, r, ry || r, 0, 0, TAU); ctx.stroke();
    if (k > 0) { ctx.strokeStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r, ry || r, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1)); ctx.stroke(); }
    ctx.restore();
  }
  // un círculo de runas en el suelo, girando (x, y: su centro; r, ry: sus radios; col: su color)
  function runas(ctx, x, y, r, ry, t, col, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); ctx.stroke();
    ctx.globalAlpha = a * 0.7; ctx.beginPath(); ctx.ellipse(x, y, r * 0.78, ry * 0.78, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = col;
    for (let i = 0; i < 8; i++) { const u = t * 0.8 + (i * TAU) / 8, px = x + Math.cos(u) * r * 0.89, py = y + Math.sin(u) * ry * 0.89; ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 3 + i)); ctx.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); }
    ctx.restore();
  }

  // ================= LA BÚSQUEDA =================
  // ¿la búsqueda está en marcha o ya terminó (etapas 2 y 3)? (para lo que vuelve a salir tras el minuto 30: enemigos,
  // oleadas, cofres)
  G.bqOn = function () { return !!this.bq; };
  // la etapa en la que está la partida: 1 (hasta el minuto 30 y su cinemática), 2 (la búsqueda) o 3 (supervivencia infinita)
  G.bqFase = function () { return this.bq ? this.bq.fase : 1; };
  // La build de la partida de prueba (?bolas; 13-12-2026, a petición: «solo para la prueba dame una build completa de 3
  // ataques y la pasiva de velocidad»; SS.BUSQUEDA.prueba.build): tres técnicas de ataque de su personaje (las que ya
  // tiene al empezar y, si le faltan, las primeras de las que le pueden salir en las cartas: su `pool` y las de su tipo,
  // SS.charPool, sin las selladas) y la técnica pasiva Impulso, todas al nivel máximo, y el Impulso con todas sus cargas.
  // Las devuelve, para que formen su Nexo entero desde el principio (js/game.js, al crear el personaje). Solo en la
  // partida de prueba
  G.bqPruebaBuild = function () {
    const P = this.P, C = B.prueba && B.prueba.build; if (!C) return null;
    const ok = (id) => SS.jutsuReady(id) && !SS.isTecPasiva(id) && !P.sealed.includes(id) && (!SS.jutsuFits || SS.jutsuFits(P.ch, id));
    const ids = [];
    for (const a of P.owned) if (ok(a.id) && !ids.includes(a.id)) ids.push(a.id);
    for (const id of SS.charPool ? SS.charPool(this.cfg.charId) : []) if (ok(id) && !ids.includes(id)) ids.push(id);
    const top = SS.JUTSU_MAX_LVL || 5;
    const t = ids.slice(0, C.ataques || 3).map((id) => P.owned.find((a) => a.id === id) || { id, lvl: 1, t: rand(0.2, 0.8), st: {} });
    for (const a of t) { a.lvl = top; if (a.t == null) a.t = rand(0.2, 0.8); }
    if (C.pasiva && SS.TEC_PASIVAS && SS.TEC_PASIVAS[C.pasiva]) {
      const lv = SS.TEC_PASIVA_MAX || 5;
      t.push(P.owned.find((a) => a.id === C.pasiva) || { id: C.pasiva, lvl: lv, t: 0, st: {} });
      Object.assign(t[t.length - 1], { lvl: lv, stk: SS.tecCap(lv), stT: 0, stOn: true });
    }
    // (las demás que tuviera al empezar, detrás, fuera del Nexo)
    P.owned = t.concat(P.owned.filter((a) => !t.includes(a)));
    return t.slice(0, SS.MAX_SLOTS);
  };
  // Lo que dura el nombre de Shenlong en grande al acabar cada una de sus cinemáticas (UI.finalIntro: finalPop, 5 s, en
  // css/style.css): lo que esperan los avisos que salen después, para no salir encima de él (el de la etapa 2, «Reúne las
  // siete bolas de dragón», y el de la 3, «¡Supervivencia infinita!»)
  const TRAS_NOMBRE = 5;
  G.bqStart = function () {
    if (this.bq) return;
    const k = this.pruebaBolas && !this.pruebaShenlong ? B.prueba.k : 1, t0 = this.time;
    // est[n]: cómo va la bola de n estrellas: 'pend' (aún escondida), 'juego' (su oportunidad está en marcha o ya ha caído
    // al suelo) u 'ok' (conseguida). ok: las conseguidas, en una máscara (bit n − 1); lost: las perdidas (desde el
    // 13-12-2026 por la tarde ya no se pierde ninguna: se queda en 0). ops: las oportunidades que han salido (la
    // siguiente, a las nextAt s; sig: qué toca, 'jefe' o 'evento'; bolsa: los eventos que quedan por salir en esta
    // vuelta). Los jefes: jefeNext, cuándo sale el siguiente; jefeVa, el que está llegando (su brecha); angs, por dónde
    // salieron los últimos; llegan, las flechas de los que acaban de salir; min0, el minuto de la partida en el que
    // empezó (el daño de sus jefes parte del de ese minuto)
    this.bq = {
      fase: 2, t0, k, ops: [], nextAt: t0 + B.primera * k, sig: Math.random() < 0.5 ? 'jefe' : 'evento', bolsa: [],
      est: [null, 'pend', 'pend', 'pend', 'pend', 'pend', 'pend', 'pend'], ok: 0, lost: 0, act: null, jefe: null, suelo: null, hueco: 0,
      jefeNext: t0 + B.jefes.primero, jefeVa: null, jefeT: 0, angs: [], llegan: [], focoT: 0, min0: this.escMin(),
      objs: [], aire: [], fin: false, t3: 0, debil: null,
    };
    this.stats.bolas = 0;
    // (y el aviso, al irse el nombre de Shenron: TRAS_NOMBRE; hasta el 18-12-2026, a los 4,6 s, aún encima de él)
    if (!this.pruebaShenlong && !this.pruebaSiete) this.tele.push({ type: 'timer', t: TRAS_NOMBRE, tMax: 0, onEnd: () => { if (this.cfg.ui.terrainPop) this.cfg.ui.terrainPop('Reúne las siete bolas de dragón', 'Una cada 35 s · 45 s para conseguir cada una', B.color); } });
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // La partida de prueba de las siete (?siete; 18-12-2026, Sergio: «dame una prueba de justo cuando consigues las siete
  // bolas del dragón»; SS.PRUEBA_SIETE): al empezar la etapa 2 (summonFinal en js/game.js, sin la cinemática), seis bolas
  // al azar ya conseguidas y la séptima, la que queda, se juega como la última de verdad (la de «Protege el artilugio»):
  // en cuanto Shenlong está listo (su hoja preparada, como en su cinemática: sin tirones en la reunión), cae del cielo
  // con su rayo de luz cerca del personaje (bqWin, con sus 45 s para recogerla; si no, vuelve a esconderse y sale el
  // artilugio). Al recogerla, la reunión, el Deseo de Shenlong y la etapa 3, como siempre
  const SIETE = { espera: 1.5, max: 6, dist: [110, 150] };
  G.bqPruebaSiete = function () {
    const Q = this.bq; if (!Q) return;
    const n = 1 + Math.floor(Math.random() * 7);
    for (let i = 1; i <= 7; i++) if (i !== n) { Q.est[i] = 'ok'; Q.ok |= bit(i); }
    this.stats.bolas = SS.bolasN(Q.ok);
    Q.est[n] = 'juego'; Q.regalo = true;
    Q.siete = { n, at: this.time + SIETE.espera };
    Q.nextAt = Q.siete.at; // (para el HUD: «La última bola, en 0:02»)
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  G.bqSieteTick = function () {
    const Q = this.bq, S = Q.siete, J = this.finalJob;
    if (J && J.state !== 'ready' && J.state !== 'failed') J.step(4);
    if (S.cae || this.time < S.at) return;
    if (J && J.state !== 'ready' && J.state !== 'failed' && this.time < S.at + SIETE.max) return;
    S.cae = true; this.finalJob = null;
    const op = { k: 'evento', tipo: B.ultimo, i: Q.ops.length, at: this.time, n: S.n, t0: this.time, fin: this.time + B.tiempo };
    Q.ops.push(op); Q.nextAt = 0;
    const [x, y] = this.bqSpot(SIETE.dist[0], SIETE.dist[1]);
    this.bqWin(op, x, y);
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // la bola que se juega una oportunidad que se abre: una al azar de las que aún están escondidas
  G.bqTake = function () {
    const Q = this.bq, free = [1, 2, 3, 4, 5, 6, 7].filter((n) => Q.est[n] === 'pend');
    if (!free.length) return 0;
    const n = free[Math.floor(Math.random() * free.length)];
    Q.est[n] = 'juego';
    return n;
  };
  // la siguiente oportunidad: con una sola bola por conseguir, `ultimo`; si no, guardián y evento, uno y uno (los
  // eventos, de la bolsa: cuando se vacía, se rellena en orden al azar)
  G.bqNuevaOp = function () {
    const Q = this.bq, pend = Q.est.filter((s) => s === 'pend').length;
    let op;
    if (pend <= 1) op = { k: 'evento', tipo: B.ultimo };
    else if (Q.sig === 'jefe') { op = { k: 'jefe' }; Q.sig = 'evento'; }
    else {
      if (!Q.bolsa.length) Q.bolsa = shuffle(B.otros.slice());
      op = { k: 'evento', tipo: Q.bolsa.shift() }; Q.sig = 'jefe';
    }
    op.i = Q.ops.length; op.at = this.time; Q.ops.push(op);
    return op;
  };
  // lo que le queda a la oportunidad op (s), hasta que desaparece (con su bola, si aún está en el suelo)
  G.bqLeft = function (op) { return op.fin - this.time; };
  G.bqTick = function (dt) {
    const Q = this.bq; if (!Q) return;
    // (lo que se va: las brechas de los jefes al acabar su vida y los cráteres que se enfrían)
    const RC = FX.RIFT ? FX.RIFT.close : 0.4;
    for (const o of Q.objs) {
      o.t += dt;
      if (o.tipo === 'portal' && o.t >= o.life) o.gone = true;
      if (o.cierra && (o.closing = (o.closing || 0) + dt) >= RC) o.gone = true;
      if (o.frio && (o.ft = (o.ft || 0) + dt) >= 3) o.gone = true;
      // (el artilugio, roto o ya hecho, se desvanece; el golpe que recibe lo hace brillar y temblar un momento)
      if (o.tipo === 'nucleo') { o.flash = Math.max(0, (o.flash || 0) - dt); if ((o.roto || o.hecho) && (o.ft = (o.ft || 0) + dt) >= (o.roto ? 0.9 : 1.6)) o.gone = true; }
      // (el altar, ya cargado, se queda un poco y se desvanece)
      if (o.tipo === 'altar' && o.hecho && (o.ft = (o.ft || 0) + dt) >= 4) o.gone = true;
    }
    for (let i = Q.aire.length - 1; i >= 0; i--) { const a = Q.aire[i]; a.t += dt; if (a.t >= a.life) Q.aire.splice(i, 1); }
    Q.objs = Q.objs.filter((o) => !o.gone);
    // (las columnas y los braseros del altar no se atraviesan: sus pies, círculos sólidos del mundo)
    const W = this.world; W.circles.length = 0;
    for (const o of Q.objs) if (o.solidos) for (const c of o.solidos) W.circles.push(c);
    if (this.P.hp <= 0) return;
    if (Q.fase === 3) { this.bqDebilTick(); return; }
    if (Q.fase !== 2 || Q.fin) return;
    if (Q.siete) this.bqSieteTick(); // (la partida de prueba de las siete, ?siete)
    // los jefes, uno detrás de otro
    this.bqJefesTick(dt);
    // abrir la siguiente oportunidad cuando le toca, de una en una: la primera a los B.primera s; las demás, B.hueco s
    // después de que acabe la anterior (Q.hueco: al recoger su bola o al perderla)
    if (this.time >= Q.nextAt && !Q.act && !Q.jefe && !Q.suelo && this.time >= Q.hueco && !(Q.siete && !Q.siete.cae)) {
      const op = this.bqNuevaOp();
      Q.nextAt = 0; // (desde el 14-12-2026, solo cuenta el hueco tras la anterior: antes, además, una cada 3 minutos)
      if (op.k === 'jefe') this.bqGuard(op); else this.bqOpen(op);
    }
    if (Q.jefe) this.bqGuardTick(Q.jefe, dt);
    if (Q.act) this.bqEvTick(Q.act, dt);
    // la bola que espera en el suelo: si se acaba su tiempo, desaparece y vuelve a esconderse
    const S = Q.suelo;
    if (S) {
      this.bqAviso(S);
      if (this.time >= S.fin) {
        const p = this.picks.find((x) => x.type === 'bola' && x.op === S);
        if (p) { p.dead = true; this.picks = this.picks.filter((x) => x !== p); this.addFx({ type: 'smoke', x: p.x, y: p.y - 8, life: 0.6, size: 1.1, tint: '#ffd27a' }); }
        this.bqFail(S, '¡Se acabó el tiempo!');
      }
    }
    // ¿las siete?
    if (!Q.fin && Q.est.every((s) => s === null || s === 'ok')) this.bqEnd();
  };
  // el aviso de que se acaba el tiempo de la oportunidad op (una vez, a B.aviso s del final)
  G.bqAviso = function (op) {
    if (op.avisado || this.bqLeft(op) > B.aviso) return;
    op.avisado = true;
    this.banner('¡Quedan ' + B.aviso + ' s! · ' + (op.est === 'win' ? '¡Recoge la bola de dragón!' : opName(op)), '#ff8a6a', 1.8);
    SS.Audio && SS.Audio.sfx('warn');
  };
  // la oportunidad op sale bien: su bola cae en (x, y), saltando, con un rayo de luz; hay que recogerla antes de que se
  // acabe su tiempo (Q.suelo)
  // (en pantallas estrechas el aviso grande taparía el cartel de la bola, a la derecha)
  const grande = () => (window.innerWidth || 0) >= 1100;
  G.bqWin = function (op, x, y) {
    const Q = this.bq; op.est = 'win'; op.tk = Math.round(this.time - op.t0);
    if (Q.act === op) Q.act = null;
    if (Q.jefe === op) Q.jefe = null;
    Q.suelo = op;
    this.picks.push({ type: 'bola', n: op.n, op, v: 1, x, y, t: 0, pop: 0.6, vx: rand(-18, 18), vy: -120 });
    for (const o of Q.objs) if (o.op === op && o.tipo === 'crater') o.frio = true; // (los cráteres de la lluvia se enfrían)
    this.addFx({ type: 'ring', x, y: y - 8, r0: 4, r1: 46, c: B.color, w: 3, life: 0.6 });
    Q.aire.push({ tipo: 'rayo', x, y, t: 0, life: 1.6 });
    this.banner('¡' + SS.bolaName(op.n) + '!', B.color, 2, grande());
    SS.Audio && SS.Audio.sfx('reveal');
    this.bqSuelta(op);
  };
  // la oportunidad op sale mal (se acaba su tiempo, se rompe el artilugio): lo suyo desaparece y su bola vuelve a
  // esconderse (pendiente: saldrá en otra oportunidad. Sergio, 13-12-2026 por la tarde: «la desaparición de una
  // oportunidad no debe bloquear permanentemente la obtención de esa bola»)
  G.bqFail = function (op, why) {
    const Q = this.bq; op.est = 'fail';
    if (Q.act === op) Q.act = null;
    if (Q.jefe === op) Q.jefe = null;
    if (Q.suelo === op) Q.suelo = null;
    Q.hueco = this.time + B.hueco * Q.k;
    if (op.n && Q.est[op.n] === 'juego') Q.est[op.n] = 'pend';
    for (const o of Q.objs) if (o.op === op && o.tipo !== 'crater' && !o.cierra && !o.roto) { o.gone = true; this.addFx({ type: 'smoke', x: o.x, y: o.y - 12, life: 0.6, size: 1.4 }); }
    for (const o of Q.objs) if (o.op === op && o.tipo === 'crater') o.frio = true;
    this.banner(why || '¡Se acabó el tiempo!', '#ff6a6a', 2.4, grande());
    if (op.n && this.cfg.ui.bolaPop) this.cfg.ui.bolaPop(op.n, false, this);
    SS.Audio && SS.Audio.sfx('lose');
    this.bqSuelta(op);
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // el jefe que tenía que ver con la oportunidad op (su guardián, el que atacaba el artilugio) vuelve a luchar como
  // siempre
  G.bqSuelta = function (op) {
    for (const e of this.jefesX) {
      if (e.guard === op) { e.guard = null; e.col = e.col0 || e.col; if (this.bq) this.bq.focoT = 0; }
      if (e.nuc && e.nuc.op === op) { e.nuc = null; e.act = null; }
    }
  };
  // los jefes de la etapa 2 se van (en humo) y lo suyo que estaba en marcha se acaba
  G.bqQuitaJefes = function () {
    for (const b of this.jefesX.concat(this.muertosX)) { if (!b.dead) this.addFx({ type: 'smoke', x: b.x, y: b.y - 30, life: 0.6, size: 1.8 }); b.dead = true; }
    const L = this.jefesX.concat(this.muertosX); this.jefesX = []; this.muertosX = [];
    for (const b of L) this.freeBoss(b);
    this.jefeFoco = null;
    if (this.bq) this.bq.llegan = [];
    if (this.gjFx) this.gjFx = this.gjFx.filter((f) => !f.e || !f.e.bqF2);
  };
  // al cambiar de etapa (limpiaAtaques en js/game.js): los meteoritos que estaban cayendo (su golpe, un aviso del suelo,
  // ya no está) tampoco siguen, ni las brechas de los jefes que iban a llegar
  G.bqLimpia = function () {
    const Q = this.bq; if (!Q) return;
    Q.aire = Q.aire.filter((a) => a.tipo !== 'meteoro'); Q.objs = Q.objs.filter((o) => o.tipo !== 'portal'); Q.jefeVa = null;
  };
  // (los enemigos de los eventos: desde el 13-12-2026 por la tarde ya no hay; por si queda alguno)
  G.bqFoe = function (e) { e.bq = null; };
  // recoge la bola de n estrellas: su animación (sube sobre el personaje), el aviso, el marcador y su sonido
  G.bqGot = function (n) {
    const Q = this.bq, P = this.P; if (!Q || Q.est[n] === 'ok') return;
    Q.est[n] = 'ok'; Q.ok |= bit(n); this.stats.bolas = SS.bolasN(Q.ok);
    if (Q.suelo && Q.suelo.n === n) { Q.suelo.est = 'ok'; Q.suelo = null; Q.hueco = this.time + B.hueco * Q.k; }
    Q.aire.push({ tipo: 'sube', n, t: 0, life: 1.5 });
    for (let i = 0; i < 3; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 4 + i * 6, r1: 40 + i * 18, c: i ? '#ffe08a' : B.color, w: 3 - i, life: 0.5 + i * 0.15 });
    this.flashT = Math.max(this.flashT, 0.12);
    if (this.cfg.ui.bolaPop) this.cfg.ui.bolaPop(n, true, this);
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this, n);
    SS.Audio && SS.Audio.sfx('bola');
  };
  // Las siete: la reunión. (Hasta el 13-12-2026 por la tarde también se acababa con huecos, si se fallaban: el aviso y la
  // etapa 3; ya no, porque una bola fallada vuelve a esconderse)
  G.bqEnd = function () {
    const Q = this.bq; Q.fin = true;
    if (Q.ok === 127) {
      // las siete: la reunión. Antes, se despeja la escena: los enemigos de alrededor salen despedidos (sin daño), lo de
      // los ataques que seguía en marcha desaparece (limpiaAtaques en js/game.js: hasta el 17-12-2026 se quedaba quieto lo
      // que solo se veía de los de los jefes, durante la reunión y la cinemática de la etapa 3), y Shenron se coloca
      // encima del personaje, de frente
      const P = this.P, e = this.finalBoss, R = B.reunion;
      this.reunion = { t: 0, roar: false };
      // (los jefes que estaban luchando se van en humo, y el que iba a salir ya no sale)
      Q.jefeVa = null;
      this.bqQuitaJefes();
      if (this.cfg.ui.bossBar) this.cfg.ui.bossBar(e);
      P.act = null; this.limpiaAtaques();
      for (const f of this.enemies) {
        if (f.dead) continue;
        const dx = f.x - P.x, dy = f.y - P.y, d = Math.hypot(dx, dy) || 1;
        if (d < R.despeja) { const k = R.despeja / d; f.x = P.x + dx * k; f.y = P.y + dy * k; this.world.collide(f); }
      }
      this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 10, r1: R.despeja, c: '#ffe08a', w: 3, life: 0.6 });
      if (e) {
        this.addFx({ type: 'smoke', x: e.x, y: e.y - 60, life: 0.6, size: 2.4 });
        e.x = P.x; e.y = P.y - R.shenron; e.act = null; e.dash = null; e.hold = false; e.spiral = null; e.an = 'idle'; e.at = 0; e.look = 4;
        this.addFx({ type: 'smoke', x: e.x, y: e.y - 60, life: 0.7, size: 2.6 });
      }
      return;
    }
    const c = SS.bolasN(Q.ok);
    if (this.cfg.ui.terrainPop) this.cfg.ui.terrainPop('La búsqueda ha terminado', (c === 1 ? 'Has reunido 1 bola de 7' : 'Has reunido ' + c + ' bolas de 7') + ' · Ahora, a sobrevivir', '#ff8a6a');
    // (un momento para leerlo y, luego, al centro: ver bqFase3)
    Q.espera = true;
    this.tele.push({ type: 'timer', t: 2.6, tMax: 0, onEnd: () => { if (this.P.hp > 0 && !this.over) this.bqFase3(false); } });
  };
  // Etapa 3 (a petición: «volveremos a aparecer en el centro con la aparición de Shenlong y esta vez el mapa será más
  // pequeño y circular; ahí tendremos que aguantar todo lo posible»; «ya no aparecerán enemigos normales, solo estará
  // Shenlong, pero atacándote al máximo … y conforme pase el tiempo te irá aplicando nerfeos»). Es un cambio de etapa
  // (cambioFase en js/game.js, desde el 17-12-2026; hasta entonces, la pantalla de antes se difuminaba): destello blanco,
  // «Fase 3: ¡Juicio Final!» en grande y, fuera, los enemigos y todo lo de los ataques; el personaje vuelve al
  // centro de la Arena Final, que ahora es un círculo de fase3.radio px (otro mundo con el mismo suelo: world.round), y
  // Shenron llega otra vez con su cinemática (this.cine.f3; al acabar, endCine → bqFase3Lucha). all: con las siete bolas
  G.bqFase3 = function (all) {
    const Q = this.bq, P = this.P, F3 = B.fase3, old = this.world, e = this.finalBoss;
    Q.fase = 3; Q.t3 = this.time; Q.espera = false; Q.all = !!all;
    if (this.shPre) this.shPre(); // (el aspecto de sus ataques, horneándose ya: js/shenron.js)
    Q.debil = { n: 0, lento: 0, fragil: 0, debil: 0, herida: 0, next: Infinity };
    for (const f of this.enemies) if (!f.dead) f.dead = true;
    this.enemies = []; if (this.horda) this.hordaFin();
    if (this.boss) { this.freeBoss(this.boss); this.boss = null; }
    this.bqQuitaJefes();
    this.cambioFase(3); // (también lo que quedaba en el suelo: los cofres, los orbes y lo demás, limpiaSuelo en js/game.js)
    // el mundo: el mismo suelo (su semilla y su centro), encogido a un círculo
    const o = old.origin;
    this.world = this.mainWorld = new SS.World(old.id, old.seed, { origin: { x: o.x, y: o.y }, bound: F3.radio, round: true });
    // el personaje, en el centro (un poco al sur: Shenron aparece al norte)
    P.x = o.x; P.y = o.y + 60; P.dvx = 0; P.dvy = 0; P.dashT = 0; P.act = null;
    this.cam.x = P.x - this.vw / 2; this.cam.y = P.y - 16 - this.vh / 2;
    if (this.clones) for (const c of this.clones) { c.x = P.x; c.y = P.y; }
    if (this.nero) { this.nero.x = P.x; this.nero.y = P.y; }
    if (this.cfg.ui.bossBar) this.cfg.ui.bossBar(null);
    // Shenron, al norte, invisible hasta que se abre su brecha: su cinemática otra vez (ver updateCine)
    if (e) {
      e.x = P.x; e.y = P.y - 165; e.act = null; e.dash = null; e.hold = false; e.spiral = null; e.intro = true; e.alpha = 0; e.an = 'spawn'; e.at = 0; e.look = 4;
      this.cine = { t: 0, from: { x: this.cam.x, y: this.cam.y }, wait: 0, pulse: 0, red: 0, f3: true };
      if (this.cfg.ui.cine) this.cfg.ui.cine(true);
      if (SS.Audio) { if (SS.Audio.stopMusic) SS.Audio.stopMusic(1.2); SS.Audio.sfx('rumble'); }
      this.cam.shake = 3;
    } else this.bqFase3Lucha();
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // Al acabar la cinemática de la etapa 3 (endCine): empieza la lucha (Shenron desde el principio de su batalla, e.t = 0,
  // pero con todo al máximo: ver updateFinal) y la cuenta de los debilitamientos. El aviso «¡Supervivencia infinita!», al
  // irse su nombre en grande (TRAS_NOMBRE; hasta el 18-12-2026 salía a los 0,3 s, encima de él. Sergio: «si, solucionalo»)
  G.bqFase3Lucha = function () {
    const Q = this.bq, e = this.finalBoss;
    if (e) { e.t = 0; e.cd = 1.5; e.act = null; e.hold = false; e.dash = null; }
    Q.debil.next = this.time + B.fase3.debil.cada * Q.k;
    if (e && this.jzStart) this.jzStart(); // (su Juicio Final: js/juicio.js)
    this.tele.push({ type: 'timer', t: e ? TRAS_NOMBRE : 0.3, tMax: 0, onEnd: () => { if (this.P.hp <= 0 || this.over) return; this.banner('¡Supervivencia infinita!', '#ff3a4a', 2.6, true); SS.Audio && SS.Audio.sfx('warn'); } });
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // Los debilitamientos de la etapa 3 (fase3.debil): cada `cada` s, uno más, en su orden. Se aplican en recalc (js/game.js:
  // velocidad, daño recibido, daño) y en heal (curación); con su aviso y su marca en el HUD (bqHud)
  // (cada uno con cuántas veces, así, entero, para que se traduzca: «Lentitud {}»)
  const DEBIL = { lento: (n) => 'Lentitud ' + n, fragil: (n) => 'Fragilidad ' + n, debil: (n) => 'Debilidad ' + n, herida: (n) => 'Herida ' + n };
  G.bqDebilTick = function () {
    const Q = this.bq, D = Q.debil; if (!D || this.cine || this.time < D.next) return;
    const DB = B.fase3.debil, id = DB.orden[D.n % DB.orden.length];
    D.n++; D[id]++; D.next = this.time + DB.cada * Q.k; D.ult = id; D.t = this.time;
    this.recalc();
    const P = this.P;
    for (let i = 0; i < 2; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 30 - i * 10, r1: 4, c: i ? '#b46aff' : '#ff3a5a', w: 3 - i, life: 0.5 + i * 0.15 });
    this.banner('¡Shenlong te debilita! · ' + DEBIL[id](D[id]), '#ff5a7a', 2.2, grande());
    SS.Audio && SS.Audio.sfx('lose');
  };
  // lo que te queda de cada cosa con los debilitamientos (1: nada; ver recalc y heal en js/game.js)
  G.bqDebilK = function () {
    const D = this.bq && this.bq.debil, DB = B.fase3.debil;
    if (!D || !D.n) return null;
    return { spd: Math.max(DB.minVel, 1 - DB.lento * D.lento), dmgIn: DB.fragil * D.fragil, dmg: Math.max(DB.minDano, 1 - DB.debil * D.debil), cura: Math.max(0, 1 - DB.herida * D.herida) };
  };

  // ---------- la reunión de las siete (this.reunion; la partida se para, como en una cinemática) ----------
  // 0-0,6 s: las siete salen del personaje y se abren en corro · 0,6-3 s: giran, cada vez más deprisa, subiendo ·
  // 3-3,6 s: se juntan sobre él en un destello (Shenron ruge, ver su animación roar) · hasta el final: el brillo se apaga,
  // sale el aviso. Luego, la etapa 3
  G.bqReunion = function (dt) {
    const R = this.reunion, P = this.P, e = this.finalBoss, D = B.reunion.dur, t = (R.t += dt);
    // (las franjas negras de cine y la cámara, sobre el personaje y Shenron)
    this.bars = Math.min(1, this.bars + dt * 1.6);
    const kc = 1 - Math.exp(-dt * 4);
    this.cam.x += (P.x - this.vw / 2 - this.cam.x) * kc; this.cam.y += (P.y - B.reunion.cam - this.vh / 2 - this.cam.y) * kc;
    for (let i = this.fx.length - 1; i >= 0; i--) { const f = this.fx[i]; if (f.update) continue; f.t += dt; if (f.t >= f.life) this.fx.splice(i, 1); }
    this.cam.shake = Math.max(0, this.cam.shake - dt * 14); this.flashT = Math.max(0, this.flashT - dt);
    if (P.anim !== 'idle') { P.anim = 'idle'; P.at = 0; } else P.at += dt;
    if (e) e.at += dt;
    const A = this.bq.aire; for (let i = A.length - 1; i >= 0; i--) if ((A[i].t += dt) >= A[i].life) A.splice(i, 1);
    if (!R.roar && t >= 3) {
      R.roar = true; this.flashT = 0.5; this.cam.shake = 12;
      for (let i = 0; i < 4; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 62, r0: 6 + i * 14, r1: 120 + i * 60, c: i % 2 ? '#ffe08a' : B.color, w: 4 - i * 0.7, life: 0.9 + i * 0.3 });
      if (e) { e.an = 'roar'; e.at = 0; this.addFx({ type: 'ring', x: e.x, y: e.y - 70, r0: 12, r1: 260, c: '#5fd07a', w: 3, life: 1.3 }); }
      if (SS.Audio) { SS.Audio.sfx('reunion'); SS.Audio.sfx('roar'); }
      if (this.pad && SS.Input) SS.Input.vibrate(this.save.settings, 1, 1, 700);
    }
    if (!R.pop && t >= 3.4) { R.pop = true; if (this.cfg.ui.reunionPop) this.cfg.ui.reunionPop(); }
    // (y luego el Deseo de Shenlong: «Deseo de Shenlong» en grande y, B.deseo.espera s después, la ventana para elegirlo,
    // con la partida parada; al elegir, la etapa 3. Ver bqDeseo)
    const W = B.deseo;
    if (t >= D && !R.deseo) {
      R.deseo = 1;
      if (e) { e.an = 'idle'; e.at = 0; }
      if (W && this.cfg.ui.deseo && this.cfg.ui.fasePop) this.cfg.ui.fasePop(W.fase, W.name, W.color);
      else R.deseo = 2;
    }
    if (R.deseo === 1 && t >= D + W.espera) R.deseo = 2;
    if (R.deseo === 2) {
      R.deseo = 3;
      this.bqDeseo(() => {
        this.reunion = null;
        P.inv = Math.max(P.inv, 2);
        this.bqFase3(true);
      });
    }
  };

  // ---------- el Deseo de Shenlong (18-12-2026, Sergio: «SI CONSIGUES LAS SIETE BOLAS DE DRAGÓN… SALDRÁ LA ANIMACIÓN DE
  // QUE LAS HAS CONSEGUIDO Y ANTES DE PASAR A LA FASE 3 SALDRÁ UN TEXTO INDICANDO "DESEO DE SHENLONG"… ESTO SE APLICA A
  // TODOS LOS MODOS… HABRÁ VARIOS TIPOS DE DESEO: UNO EL DE ELEGIR RELIQUIAS, OTRO EL CONSEGUIR X2 EN LLAVES CONSEGUIDAS O
  // X2 EN SHURIKOINS CONSEGUIDOS (HABRÍA POR LO TANTO UNA ELECCIÓN DE TRES EN EL DESEO DE SHENLONG)») ----------
  // La ventana (UI.deseo) con los deseos de B.deseo.ops; el elegido, this.deseo, para el resto de la partida:
  // - 'reliquia' («SE TE DESBLOQUEA EL PODER ELEGIR UNA RELIQUIA MÁS EN ESA PARTIDA A TU ELECCIÓN… DE TODAS LAS QUE HAY
  //   EXCEPTO LAS QUE YA TENGAS»; «EN NORMAL SE PUEDE UNA… EN DIFÍCIL TENDRÁS DOS Y SI CONSIGUES LAS BOLAS 3»): un hueco de
  //   reliquia más (P.slots + 1, también por encima del tope de su dificultad) y, en él, la que elija (UI.deseoReliquia)
  //   de todas (SS.SPECIALS) menos las que ya lleva;
  // - 'llaves' y 'sk': el doble de las llaves o de los ShuriKoins ganados en la partida, al acabarla (endRun en
  //   js/game.js; en los resultados, «Deseo de Shenlong»).
  // Sin reliquias que elegir (todas puestas, o la regla Sin reliquias del Desafío semanal), solo los otros dos. done: al
  // acabar (la etapa 3)
  G.bqDeseoOps = function () {
    const W = B.deseo, P = this.P, held = this.spIds ? this.spIds() : [];
    const sinRel = (this.reto && this.reto.regla === 'sinObjetos') || !Object.keys(SS.SPECIALS || {}).some((k) => !held.includes(k));
    return W.ops.filter((o) => o.id !== 'reliquia' || !sinRel).map((o) => Object.assign({}, o, { n: (P.slots || 1) + 1 }));
  };
  G.bqDeseo = function (done) {
    const ui = this.cfg.ui, ops = B.deseo ? this.bqDeseoOps() : [];
    if (!ui.deseo || !ops.length) { done(); return; }
    ui.deseo(this, ops, (id) => {
      const P = this.P, W = B.deseo, o = W.ops.find((x) => x.id === id);
      this.deseo = id;
      if (SS.Audio) SS.Audio.sfx('epic');
      for (let i = 0; i < 3; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 8 + i * 10, r1: 70 + i * 40, c: i % 2 ? W.color : '#5fd07a', w: 3 - i * 0.6, life: 0.6 + i * 0.2 });
      if (id === 'reliquia' && ui.deseoReliquia) {
        const held = this.spIds(), pool = Object.keys(SS.SPECIALS).filter((k) => !held.includes(k));
        P.slots = (P.slots || 1) + 1;
        ui.deseoReliquia(this, pool, (k) => {
          if (k && SS.SPECIALS[k]) {
            if (!P.special) P.special = k; else P.extras.push(k);
            this.specialChanged(k);
            this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 6, r1: 46, c: SS.SPECIALS[k].color, life: 0.5 });
          }
          done();
        });
        return;
      }
      if (o) this.banner(o.name, W.color, 2.2);
      done();
    });
  };
  // su dibujo (en px del juego, con la cámara): las siete bolas alrededor del personaje
  G.bqDrawReunion = function (ctx, cx, cy) {
    const R = this.reunion; if (!R) return;
    const P = this.P, t = R.t, r0 = B.reunion.r, X = P.x - cx, Y = P.y - cy - 18;
    if (t >= 3.6) {
      // el destello que queda donde se juntaron, apagándose
      const k = clamp((t - 3.6) / (B.reunion.dur - 3.6), 0, 1), R2 = 40 + 50 * k;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * 0.9; ctx.drawImage(bolaHalo(), X - R2, Y - 44 - R2, R2 * 2, R2 * 2); ctx.restore();
      return;
    }
    const open = ease(clamp(t / 0.6, 0, 1)), join = ease(clamp((t - 3) / 0.6, 0, 1));
    const spin = t < 0.6 ? 0 : (t - 0.6) * (1.2 + (t - 0.6) * 0.9), rise = 30 * clamp((t - 0.6) / 2.4, 0, 1) + 14 * join;
    const r = r0 * open * (1 - join), ry = r * 0.55;
    // el brillo de en medio, cada vez más fuerte
    const glow = 0.25 + 0.75 * clamp((t - 0.6) / 2.4, 0, 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glow * 0.7; const H = 30 + 30 * glow; ctx.drawImage(bolaHalo(), X - H, Y - rise - H, H * 2, H * 2); ctx.restore();
    const list = [];
    for (let n = 1; n <= 7; n++) { const a = spin + ((n - 1) * TAU) / 7 - Math.PI / 2; list.push({ n, x: X + Math.cos(a) * r, y: Y - rise + Math.sin(a) * ry, z: Math.sin(a) }); }
    list.sort((a, b) => a.z - b.z);
    for (const b of list) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55; ctx.drawImage(bolaHalo(), b.x - 13, b.y - 13, 26, 26); ctx.restore();
      drawBola(ctx, b.n, b.x, b.y, 13 + 2 * b.z * open);
    }
  };

  // ---------- los jefes de la etapa 2 (SS.BUSQUEDA.jefes) ----------
  // Van llegando (13-12-2026 por la noche, a petición, con un vídeo de referencia): uno cada B.jefes.cada s, por fuera
  // de la pantalla, y se quedan; varios a la vez (this.jefesX, en js/game.js), hasta bqMaxJefes. Cada paso: se rehacen
  // su defensa y su daño (bqJefeEscala, cada `rehacer` s), se apartan un poco entre ellos, se elige el de la barra
  // (bqFoco) y, si toca y cabe otro, sale el siguiente
  G.bqJefesTick = function (dt) {
    const Q = this.bq, J = B.jefes, L = this.jefesX;
    if ((Q.jefeT -= dt) <= 0) { Q.jefeT = J.rehacer; for (const e of L) if (!e.dead) this.bqJefeEscala(e); }
    // (no se amontonan del todo: si dos se pisan, se apartan un poco)
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = (a.r + b.r) * J.separa;
      if (d < m) { const k = Math.min(1, (m - d) / m) * 40 * dt, ux = dx / d, uy = dy / d; a.x -= ux * k; a.y -= uy * k; b.x += ux * k; b.y += uy * k; }
    }
    for (let i = Q.llegan.length - 1; i >= 0; i--) if ((Q.llegan[i].t += dt) >= 3) Q.llegan.splice(i, 1);
    if ((Q.focoT -= dt) <= 0) { Q.focoT = 0.5; this.bqFoco(); }
    if (Q.jefeVa || this.time < Q.jefeNext) return;
    if (L.length >= this.bqMaxJefes()) return;
    this.bqJefeSale();
  };
  // cuántos jefes puede haber a la vez ahora mismo (crece con las bolas y con el tiempo de búsqueda)
  G.bqMaxJefes = function () {
    const Q = this.bq, M = B.jefes.max, m = Math.max(0, (this.time - Q.t0) / 60 / Q.k);
    return Math.min(M.tope, M.base + M.bola * SS.bolasN(Q.ok) + Math.floor(m / M.cadaMin));
  };
  // ha caído uno (killBoss): el siguiente no sale antes de `pausa` s; la barra pasa a otro
  G.bqCae = function (e) {
    const Q = this.bq; if (!Q) return;
    Q.jefeNext = Math.max(Q.jefeNext, this.time + B.jefes.pausa);
    if (this.jefeFoco === e) { this.jefeFoco = null; Q.focoT = 0; }
  };
  // el jefe de la barra de arriba: el guardián, si lo hay; si no, el más cercano (sin cambiar por poco: el de ahora,
  // mientras no haya otro un 25 % más cerca)
  G.bqFoco = function () {
    const P = this.P, L = this.jefesX.filter((e) => !e.dead); let f = L.find((e) => e.guard) || null;
    if (!f && L.length) {
      const d = (e) => Math.hypot(e.x - P.x, e.y - P.y);
      f = L.reduce((a, b) => (d(b) < d(a) ? b : a));
      const cur = this.jefeFoco; if (cur && !cur.dead && L.includes(cur) && d(cur) < d(f) * 1.25) f = cur;
    }
    if (f === this.jefeFoco) return;
    this.jefeFoco = f;
    if (this.cfg.ui.bossBar) this.cfg.ui.bossBar(f || (this.finalBoss && !this.finalBoss.intro ? this.finalBoss : null));
  };
  // el siguiente: uno al azar de los del mapa (los que tienen hoja), mejor si no está ya luchando ni es `not` (el que
  // está llegando); su hoja empieza a descargarse ya (para el que viene después)
  G.bqPickJefe = function (not) {
    const all = Object.keys(SS.BOSSES).filter((b) => SS.BOSSES[b].rift && SS.Anim.has('boss:' + b));
    const vivos = new Set(this.jefesX.map((e) => e.id)), libres = all.filter((b) => !vivos.has(b) && b !== not);
    const ids = libres.length ? libres : all; if (!ids.length) return null;
    const id = ids[Math.floor(Math.random() * ids.length)];
    SS.Anim.need('boss:' + id);
    return id;
  };
  // por dónde sale: por fuera de la pantalla (a B.jefes.fuera px de su borde), en la dirección más alejada de por donde
  // salieron los últimos (de 12 al azar, las que quedan dentro de la arena y libres)
  G.bqJefeSitio = function () {
    // (alrededor del centro de lo que se ve, que no siempre es el personaje)
    const Q = this.bq, W = this.world, R = Math.hypot(this.vw, this.vh) / 2 + B.jefes.fuera, P = { x: this.cam.x + this.vw / 2, y: this.cam.y + this.vh / 2 };
    const angDist = (a, b) => { let d = Math.abs(a - b) % TAU; return d > Math.PI ? TAU - d : d; };
    let best = null, bv = -1;
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * TAU;
      for (const k of [1, 0.75, 0.5]) {
        const x = P.x + Math.cos(a) * R * k, y = P.y + Math.sin(a) * R * k;
        if (W.outside(x, y, 50) || W.blocked(x, y, 16)) continue;
        const v = Q.angs.length ? Math.min(...Q.angs.map((b) => angDist(a, b))) : Math.random();
        if (v * k > bv) { bv = v * k; best = { x, y, a }; }
        break;
      }
    }
    if (!best) { const [x, y] = this.bqSpot(200, 320); best = { x, y, a: Math.atan2(y - this.P.y, x - this.P.x) }; }
    Q.angs.push(best.a); if (Q.angs.length > 3) Q.angs.shift();
    return best;
  };
  // Sale un jefe: por una brecha en (x, y) (si no se dice, bqJefeSitio) y, a los 1,6 s, él, con su vida ×B.jefes.vida;
  // cb(e), lo que tenga que hacer al salir (un guardián, el que guarda un cofre). Si ya viene uno, cb se apunta a ese.
  // Su aviso: «¡X se une al combate!» sobre el personaje, del color de su tipo, y una flecha en el borde de la
  // pantalla hacia donde llega
  G.bqJefeSale = function (x, y, cb) {
    const Q = this.bq;
    if (Q.jefeVa) { if (cb) Q.jefeVa.cbs.push(cb); return; }
    // (el que se eligió antes, con su hoja ya pedida; si entretanto ha salido otro igual, otro)
    const id = SS.BOSSES[Q.jefeSig] && !this.jefesX.some((e) => e.id === Q.jefeSig) ? Q.jefeSig : this.bqPickJefe();
    if (!id) return;
    Q.jefeSig = this.bqPickJefe(id);
    if (x === undefined) ({ x, y } = this.bqJefeSitio());
    const V = (Q.jefeVa = { id, x, y, cbs: cb ? [cb] : [] });
    Q.jefeNext = this.time + rand(B.jefes.cada[0], B.jefes.cada[1]);
    Q.objs.push({ tipo: 'portal', x, y, t: 0, life: 3.2 });
    SS.Audio && SS.Audio.sfx('boss');
    this.tele.push({ type: 'timer', t: 1.6, tMax: 0, onEnd: () => {
      if (Q.jefeVa !== V) return;
      Q.jefeVa = null;
      if (Q.fase !== 2 || Q.fin || this.P.hp <= 0) return;
      const e = this.spawnBoss(V.id, V.x, V.y, false, true);
      // (su vida normal en este minuto, ×vida; su daño, el normal del minuto en que empezó la búsqueda, y desde ahí, el
      // de bqJefeEscala)
      e.bqF2 = true; e.hp = e.hpMax = e.hpMax * B.jefes.vida;
      // (algo más pequeños que los del mapa: con tantos a la vez, que se vea lo que pasa)
      const z = B.jefes.tam; e.esc = z; e.r *= z; e.body *= z; e.top *= z; e.mouth *= z;
      e.dmg0 = (e.dmg / this.bqDmgMul(this.escMin())) * this.bqDmgMul(Q.min0);
      // sus ataques (los de js/jefes-grieta.js: los suyos y los de sus patrones del mapa) y su ritmo, suyo para siempre
      const J = B.jefes, mas = (e.B.pats || []).map((k) => J.deSusPatrones[k]).filter(Boolean), r0 = rand(J.ritmo[0], J.ritmo[1]);
      if (this.gjInit) this.gjInit(e, { mas, ritmo: () => r0 * Math.max(J.ritmoMin, 1 - J.ritmoBola * SS.bolasN(this.bq ? this.bq.ok : 0)) });
      e.col0 = e.col; // (su color: el de su tipo, gjInit)
      e.pt = rand(0.6, r0); // (el primero, sin esperar mucho y no todos a la vez)
      e.lejos = Math.random() < J.lejos ? rand(J.lejosD[0], J.lejosD[1]) : e.r + J.cerca;
      this.bqJefeEscala(e);
      const col = e.col || '#ff5a5a', P = this.P;
      this.num(P.x, P.y - 64, '¡' + e.B.name + ' se une al combate!', col, true);
      Q.llegan.push({ e, col, t: 0 });
      for (const f of V.cbs) f(e);
      Q.focoT = 0;
    } });
  };
  // La defensa (e.def: la parte del daño que para; ver hitEnemy en js/game.js) y el daño de un jefe de la etapa 2, según
  // los minutos de búsqueda (en la partida de prueba, como si fueran de verdad: ÷ k) y las bolas conseguidas
  // La escala de daño de un jefe de la etapa 2 en el minuto min (la de los enemigos hasta el 15-12-2026: ver
  // SS.BUSQUEDA.jefes.escala)
  G.bqDmgMul = function (min) {
    const c = B.jefes.escala.dano;
    return 1 + c[0] * min + c[1] * min * min;
  };
  G.bqJefeEscala = function (e) {
    const Q = this.bq, J = B.jefes, m = Math.max(0, (this.time - Q.t0) / 60 / Q.k), b = SS.bolasN(Q.ok);
    e.def = Math.min(J.defensa.max, J.defensa.base + J.defensa.min * m + J.defensa.bola * b);
    e.dmgK = Math.min(J.dano.max, J.dano.base * Math.pow(J.dano.min, m) * Math.pow(J.dano.bola, b));
    e.dmg = e.dmg0 * e.dmgK;
  };
  // su vida, encima de cada uno (en px de pantalla de la cámara: x, y, sus pies), de su color; la del guardián, morada
  G.bqBarra = function (ctx, e, x, y) {
    if (e === this.jefeFoco) return;
    const w = Math.round(Math.max(28, e.r * 2)), h = 3, X = Math.round(x - w / 2), Y = Math.round(y - e.top - 10), k = clamp(e.hp / e.hpMax, 0, 1);
    ctx.save();
    ctx.fillStyle = 'rgba(10,8,16,0.75)'; ctx.fillRect(X - 1, Y - 1, w + 2, h + 2);
    ctx.fillStyle = e.guard ? B.guardian.color : e.col || '#ff5a5a'; ctx.fillRect(X, Y, Math.max(1, Math.round(w * k)), h);
    ctx.restore();
  };

  // ---------- los guardianes dimensionales ----------
  // Uno de los jefes que están luchando (el más cercano; si no hay ninguno, el siguiente) guarda la bola: hay que
  // derrotarlo antes de que se acabe el tiempo
  G.bqGuard = function (op) {
    const Q = this.bq;
    op.est = 'on'; op.n = this.bqTake(); Q.jefe = op; op.t0 = this.time; op.fin = this.time + B.tiempo;
    const toma = (e) => {
      if (op.est !== 'on' || !e || e.dead) return;
      op.e = e; e.guard = op; e.col0 = e.col0 || e.col; e.col = B.guardian.color;
      // (con menos vida: B.guardian.vida, una vez por jefe)
      if (!e.guardVida && B.guardian.vida) { e.guardVida = true; e.hp *= B.guardian.vida; e.hpMax *= B.guardian.vida; }
      this.addFx({ type: 'ring', x: e.x, y: e.y - e.body, r0: 10, r1: 90, c: B.guardian.color, w: 3, life: 0.7 });
      if (this.cfg.ui.riftIntro) this.cfg.ui.riftIntro({ name: 'Guardián dimensional', color: B.guardian.color }, e.B);
      this.jefeFoco = e; if (this.cfg.ui.bossBar) this.cfg.ui.bossBar(e); // (la barra de arriba, ya la suya: bqFoco)
    };
    const e = this.bqCercano(this.P.x, this.P.y, (f) => !f.nuc);
    if (e) { toma(e); SS.Audio && SS.Audio.sfx('warn'); } else this.bqJefeSale(undefined, undefined, toma);
    this.banner('¡Guardián dimensional! · Derrótalo en ' + B.tiempo + ' s', B.guardian.color, 2.8);
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // el jefe de la etapa 2 más cercano a (x, y) de los que están luchando (y cumplen ok, si se dice), o null
  G.bqCercano = function (x, y, ok) {
    let best = null, bd = Infinity;
    for (const e of this.jefesX) { if (e.dead || !e.bqF2 || (ok && !ok(e))) continue; const d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } }
    return best;
  };
  G.bqGuardTick = function (op) {
    this.bqAviso(op);
    if (this.time >= op.fin) this.bqFail(op, '¡Se acabó el tiempo!');
  };
  // un guardián derrotado (killBoss): su bola cae donde estaba
  G.bqJefe = function (e) { const op = e.guard; if (op && op.est === 'on') this.bqWin(op, e.x, e.y - 6); };

  // ---------- los cofres y los eventos ----------
  // un sitio libre a entre d0 y d1 px del personaje (dentro de la arena y sin obstáculos)
  G.bqSpot = function (d0, d1, m = 80) {
    const P = this.P, W = this.world;
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * TAU, d = rand(d0, d1), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d * 0.8;
      if (!W.outside(x, y, m) && !W.blocked(x, y, 24) && W.groundAt(x, y) !== 'void') return [Math.round(x), Math.round(y)];
    }
    // (si no, hacia el centro de la arena)
    const o = W.origin || { x: 0, y: 0 }, dx = o.x - P.x, dy = o.y - P.y, L = Math.hypot(dx, dy) || 1, d = Math.min(L, (d0 + d1) / 2);
    return [Math.round(P.x + (dx / L) * d), Math.round(P.y + (dy / L) * d)];
  };
  G.bqOpen = function (op) {
    const Q = this.bq, P = this.P;
    op.est = 'on'; op.n = this.bqTake(); Q.act = op; op.t0 = this.time; op.fin = this.time + B.tiempo;
    const E = op.tipo === 'cofre' ? B.cofre : B.eventos[op.tipo];
    const nm = SS.bolaName(op.n), pop = (t, s) => { if (this.cfg.ui.terrainPop) this.cfg.ui.terrainPop(t, s, B.color); };
    switch (op.tipo) {
      case 'cofre': {
        const [x, y] = this.bqSpot(E.dist[0], E.dist[1]);
        Q.objs.push({ tipo: 'cofre', x, y, t: 0, op, prog: 0, alto: true });
        op.x = x; op.y = y;
        pop('Cofre del dragón', nm + ' · ' + dirTxt(x - P.x, y - P.y));
        this.banner('¡Un cofre del dragón por el mapa!', B.color, 2.2);
        break;
      }
      case 'cofreDim': {
        const [x, y] = this.bqSpot(E.dist[0], E.dist[1]);
        Q.objs.push({ tipo: 'cofreDim', x, y, t: 0, op, prog: 0, sello: true, alto: true });
        op.x = x; op.y = y;
        pop('Cofre dimensional', nm + ' · Rompe su sello');
        this.banner('¡Cofre dimensional!', B.guardian.color, 2.2);
        break;
      }
      case 'meteoritos': {
        op.cae = 0; op.next = 0; op.bueno = 2 + Math.floor(Math.random() * (E.n - 2)); op.t1 = this.time;
        pop('Lluvia de meteoritos', op.n === 1 ? 'Uno de ellos guarda la bola de 1 estrella' : 'Uno de ellos guarda la bola de ' + op.n + ' estrellas');
        this.banner('¡Lluvia de meteoritos!', '#ff7a2a', 2.2, true);
        break;
      }
      case 'artilugio': {
        // el artilugio: el jefe que está luchando va a por él (si no hay ninguno, sale uno ya, a su lado: ver bqEvTick)
        const [x, y] = this.bqSpot(E.dist[0], E.dist[1]);
        Q.objs.push({ tipo: 'nucleo', x, y, t: 0, op, vida: E.vida, r: E.r, alto: true });
        op.x = x; op.y = y;
        pop('Protege el artilugio', nm + ' · Que aguante ' + E.hold + ' s');
        this.banner('¡Protege el artilugio!', '#ff8a3a', 2.2, true);
        SS.Audio && SS.Audio.sfx('warn');
        break;
      }
      case 'altar': {
        // el altar: su dibujo (ALT) en su sitio, con sus partes altas (columnas y braseros) por profundidad (bqDepth)
        const [x, y] = this.bqSpot(E.dist[0], E.dist[1], 130);
        const o = { tipo: 'altar', x, y, t: 0, op, partes: [] };
        const I = E.img;
        for (const pt of E.partes) o.partes.push({ altar: o, pt, y: y + (pt.y - I.centro[1]) * I.k });
        o.solidos = E.solidos.map(([sx, sy, r]) => ({ x: x + (sx - I.centro[0]) * I.k, y: y + (sy - I.centro[1]) * I.k, r: r * I.k }));
        Q.objs.push(o);
        op.x = x; op.y = y; op.prog = 0;
        pop('Altar de invocación', nm + ' · Quédate ' + E.hold + ' s encima');
        this.banner('¡Altar de invocación!', B.color, 2.2);
        break;
      }
    }
    SS.Audio && SS.Audio.sfx('round');
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  G.bqEvTick = function (op, dt) {
    const Q = this.bq, P = this.P, E = op.tipo === 'cofre' ? B.cofre : B.eventos[op.tipo];
    const o = Q.objs.find((x) => x.op === op && !x.gone && x.tipo !== 'crater');
    const d = o ? Math.hypot(P.x - o.x, P.y - o.y) : Infinity;
    switch (op.tipo) {
      case 'cofre': {
        o.prog = d < E.reach ? o.prog + dt : Math.max(0, o.prog - dt * 2);
        if (o.prog >= E.abrir) { this.bqAbre(o); return; }
        break;
      }
      case 'cofreDim': {
        // al llegar, un jefe viene a guardarlo (el más cercano al cofre de los que están luchando, a su lado; si no hay
        // ninguno, sale uno ahí)
        if (!op.guardas && d < E.cerca) {
          op.guardas = true;
          const e = this.bqCercano(o.x, o.y, (f) => !f.nuc), gx = o.x + (P.x < o.x ? 70 : -70), gy = o.y - 30;
          if (e) {
            this.addFx({ type: 'smoke', x: e.x, y: e.y - 30, life: 0.6, size: 1.8 });
            e.x = gx; e.y = gy; e.act = null; e.dashT = 0; e.pat = null; this.world.collide(e);
            this.addFx({ type: 'smoke', x: e.x, y: e.y - 30, life: 0.6, size: 1.8 });
            this.banner('¡' + e.B.name + ' protege el cofre!', B.guardian.color, 1.8);
            SS.Audio && SS.Audio.sfx('warn');
          } else this.bqJefeSale(gx, gy);
        }
        // el sello se rompe quedándose a su lado E.sello s; entonces se abre
        o.prog = d < E.reach ? o.prog + dt : Math.max(0, o.prog - dt * 2);
        if (o.prog >= E.sello) {
          o.sello = false;
          this.addFx({ type: 'ring', x: o.x, y: o.y - 14, r0: 8, r1: 64, c: B.guardian.color, w: 3, life: 0.6 });
          this.addFx({ type: 'escudoRoto', x: o.x, y: o.y - 16, a0: Math.random(), life: 0.5 });
          SS.Audio && SS.Audio.sfx('unlock');
          this.bqAbre(o);
          return;
        }
        break;
      }
      case 'meteoritos': {
        // uno cada `cada` s, alrededor de donde estás
        if (op.cae < E.n && this.time >= op.t1 + op.next) {
          const i = op.cae++; op.next += E.cada;
          const [x, y] = this.bqSpot(i ? E.dist[0] : E.dist[0] * 0.6, E.dist[1]);
          Q.aire.push({ tipo: 'meteoro', x, y, t: 0, life: E.warn, a: rand(-0.5, -0.2) });
          this.tele.push({ type: 'circle', x, y, r: E.r, t: E.warn, tMax: E.warn, col: '#ff7a1a', onEnd: () => {
            this.explodeAt(x, y, E.r, P.hpMax * E.dmg, true, 'fuego');
            this.addFx({ type: 'ring', x, y: y - 4, r0: 4, r1: E.r + 16, c: '#ff8a2a', w: 3, life: 0.4 });
            this.addFx({ type: 'smoke', x, y: y - 10, life: 0.7, size: 1.6, tint: '#5a4a44' });
            this.cam.shake = Math.max(this.cam.shake, 5);
            if (op.est === 'on') Q.objs.push({ tipo: 'crater', x, y, t: 0, op, bola: i === op.bueno, buscado: false });
          } });
        }
        for (const c of Q.objs) {
          if (c.op !== op || c.tipo !== 'crater' || c.buscado) continue;
          if (Math.hypot(P.x - c.x, P.y - c.y) < E.reach) {
            c.buscado = true;
            if (c.bola) { this.bqWin(op, c.x, c.y - 4); return; }
            this.addFx({ type: 'smoke', x: c.x, y: c.y - 6, life: 0.5, size: 0.9, tint: '#8a7a70' });
            this.dropXp(c.x, c.y, E.xp * (1 + this.escMin() * 0.18), 6);
            this.num(c.x, c.y - 20, 'Vacío', '#c8bcb4');
          }
        }
        break;
      }
      case 'artilugio': {
        // o: el artilugio. Van a por él los E.jefes jefes más cercanos a él (bqNucJefe); los demás, a por ti. Si no hay
        // ninguno, sale uno ya, a su lado
        if (o && !o.roto && !o.hecho) {
          let van = this.jefesX.filter((f) => !f.dead && f.nuc === o).length;
          while (van < (E.jefes || 1)) {
            const e = this.bqCercano(o.x, o.y, (f) => !f.nuc && !f.guard); if (!e) break;
            e.nuc = o; e.nucHp = e.hp; e.act = null; e.pat = null; e.dashT = 0; van++;
          }
          if (!van && !this.jefesX.some((f) => !f.dead) && !Q.jefeVa) { const a = Math.random() * TAU; this.bqJefeSale(o.x + Math.cos(a) * 170, o.y + Math.sin(a) * 120); }
        }
        // aguanta: suelta la bola
        if (o && this.time - op.t0 >= E.hold) {
          o.hecho = true; o.ft = 0;
          for (let i = 0; i < 2; i++) this.addFx({ type: 'ring', x: o.x, y: o.y - 30, r0: 8 + i * 10, r1: 60 + i * 30, c: i ? '#ffe08a' : '#ff9a2a', w: 3 - i, life: 0.6 + i * 0.2 });
          this.bqWin(op, o.x, o.y - 8);
          return;
        }
        break;
      }
      case 'altar': {
        // subido a él, se carga; fuera, se descarga (más despacio)
        const inside = this.bqEnAltar(o, P.x, P.y) && P.hp > 0;
        op.prog = inside ? op.prog + dt : Math.max(0, op.prog - dt * E.baja);
        if (op.prog >= E.hold) {
          o.hecho = true;
          this.addFx({ type: 'ring', x: o.x, y: o.y - 20, r0: 6, r1: 70, c: B.color, w: 3, life: 0.7 });
          this.bqWin(op, o.x, o.y - 2);
          return;
        }
        break;
      }
    }
    this.bqAviso(op);
    if (this.time >= op.fin) this.bqFail(op, '¡Se acabó el tiempo!');
  };
  // un cofre (del dragón o dimensional) que se abre: salta, suelta la bola y se desvanece en humo
  G.bqAbre = function (o) {
    o.abierto = 0;
    this.addFx({ type: 'ring', x: o.x, y: o.y - 14, r0: 6, r1: 54, c: o.tipo === 'cofre' ? B.color : B.guardian.color, life: 0.5 });
    this.cam.shake = Math.max(this.cam.shake, 5);
    SS.Audio && SS.Audio.sfx('chestHit');
    this.bqWin(o.op, o.x, o.y - 8);
    this.tele.push({ type: 'timer', t: 0.35, tMax: 0, onEnd: () => { o.gone = true; this.addFx({ type: 'smoke', x: o.x, y: o.y - 14, life: 0.5, size: 1.3 }); } });
  };
  // El jefe que va a por el artilugio (desde updateBoss, con e.nuc): va hasta él y lo golpea (solo a golpes, cada
  // cadaGolpe s, sin sus ataques a distancia). Cada vez que le quitas `empuje` de su vida, sale despedido hacia atrás y se
  // queda aturdido un momento. Tocarle sigue doliendo. Devuelve false si ya no tiene nada que atacar (vuelve a lo suyo)
  G.bqNucJefe = function (e, dt) {
    const o = e.nuc, E = B.eventos.artilugio, P = this.P;
    if (!o || o.gone || o.roto || o.hecho || !o.op || o.op.est !== 'on') { e.nuc = null; e.act = null; return false; }
    if (e.nucHp === undefined || e.hp > e.nucHp) e.nucHp = e.hp;
    if (e.nucHp - e.hp >= E.empuje * e.hpMax) {
      e.nucHp = e.hp;
      const ax = e.x - o.x, ay = e.y - o.y, ad = Math.hypot(ax, ay) || 1;
      e.kb = { vx: (ax / ad) * E.retro / 0.3, vy: (ay / ad) * E.retro / 0.3, t: 0.3 };
      e.nucStun = this.time + E.aturde; e.act = null;
      this.addFx({ type: 'ring', x: e.x, y: e.y - e.body, r0: 8, r1: 48, c: '#ffd27a', w: 2, life: 0.35 });
    }
    if (e.kb) { const k = e.kb; this.world.move(e, k.vx * dt, k.vy * dt); if ((k.t -= dt) <= 0) e.kb = null; }
    const dx = o.x - e.x, dy = o.y - e.y, d = Math.hypot(dx, dy) || 1, near = d < o.r + e.r + 10;
    let an = 'idle';
    if (e.nucStun > this.time || e.stunT > this.time) e.act = null;
    else if (e.act) {
      const c = e.act; c.t += dt;
      if (!c.fired && c.t >= c.ht) { c.fired = true; if (near) this.bqNucGolpe(e); }
      if (c.t >= c.dur) e.act = null;
    } else if (!near) { const sp = e.spd * 1.1; e.x += (dx / d) * sp * dt; e.y += (dy / d) * sp * dt; an = 'walk'; }
    else if ((e.nucCd = (e.nucCd || 0) - dt) <= 0) {
      e.nucCd = E.cadaGolpe;
      const a = e.set && e.set.anims.punch;
      if (a) e.act = { t: 0, ht: (a.hit || 0) / a.fps, dur: a.dur, fired: false }; else this.bqNucGolpe(e);
    }
    e.look = look8(dx, dy); e.face = dx > 0 ? 1 : -1;
    if (an !== e.an) { e.an = an; e.wt = 0; } else e.wt = (e.wt || 0) + dt;
    this.world.collide(e);
    if (Math.hypot(P.x - e.x, P.y - e.y) < e.r + P.r + 4) this.hurtPlayer(e.dmg, e);
    return true;
  };
  // el jefe golpea el artilugio: pierde vida, brilla y tiembla, saltan chispas y, si se rompe, la bola vuelve a esconderse
  G.bqNucGolpe = function (e) {
    const o = e.nuc, op = o && o.op, E = B.eventos.artilugio;
    if (!o || o.roto || o.hecho || o.gone || !op || op.est !== 'on') return;
    o.vida = Math.max(0, o.vida - E.golpe); o.flash = 0.14;
    const a = Math.atan2(e.y - o.y, e.x - o.x), hx = o.x + Math.cos(a) * 14, hy = o.y - 16 + Math.sin(a) * 6;
    this.addFx({ type: 'ring', x: hx, y: hy, r0: 2, r1: 18, c: '#ffb04a', w: 2, life: 0.3 });
    this.cam.shake = Math.max(this.cam.shake, 3);
    if (this.time - (o.snd || 0) > 0.35) { o.snd = this.time; SS.Audio && SS.Audio.sfx('chestHit'); }
    if (o.vida > 0) return;
    o.roto = true; o.ft = 0;
    for (let i = 0; i < 2; i++) this.addFx({ type: 'ring', x: o.x, y: o.y - 24, r0: 6 + i * 8, r1: 56 + i * 26, c: i ? '#ff5a2a' : '#ffb04a', w: 3 - i, life: 0.5 + i * 0.2 });
    for (let i = 0; i < 3; i++) this.addFx({ type: 'smoke', x: o.x + (i - 1) * 16, y: o.y - 14 - (i % 2) * 16, life: 0.6, size: 0.9, tint: '#a8949c' });
    this.cam.shake = Math.max(this.cam.shake, 8);
    SS.Audio && SS.Audio.sfx('boom');
    this.bqFail(op, '¡El artilugio se ha roto!');
  };
  // la señal de lo que hay que encontrar (el cofre del dragón o el meteorito bueno): 0 (nada que buscar), 1 débil,
  // 2 media o 3 fuerte, según lo cerca que esté
  G.bqSenal = function () {
    const Q = this.bq, op = Q && Q.act; if (!op || op.est !== 'on') return 0;
    let o = null;
    if (op.tipo === 'cofre') o = Q.objs.find((x) => x.op === op && x.tipo === 'cofre');
    else if (op.tipo === 'meteoritos') o = Q.objs.find((x) => x.op === op && x.tipo === 'crater' && x.bola && !x.buscado);
    if (!o) return 0;
    const d = Math.hypot(this.P.x - o.x, this.P.y - o.y), S = B.cofre.senal;
    return d < S[0] ? 3 : d < S[1] ? 2 : 1;
  };
  // lo que dice el HUD debajo del reloj: una línea por cada cosa en marcha ({ t, c, s: la señal, k: lo que llena su
  // barra, de 0 a 1 (el tiempo que le queda; en el altar, lo que lleva cargado), bc: el color de la barra, u: urgente,
  // en rojo y latiendo }); en la etapa 3, la supervivencia infinita y lo que te ha debilitado Shenron
  G.bqHud = function () {
    const Q = this.bq; if (!Q) return [];
    if (Q.fase === 3) {
      // (en una sola línea: debajo va el nombre de Shenron, en su barra; con debilitamientos, cuándo viene el siguiente
      // y los que lleva)
      // (y, debajo, la de su Juicio Final: lo que le llega de tu daño y cuándo te rompe una reliquia; js/juicio.js)
      const D = Q.debil, nx = D && D.next < Infinity ? mmss(D.next - this.time) : '', jz = this.jzHud ? this.jzHud() : null, J = jz ? [{ t: jz, c: '#ffd27a' }] : [];
      if (D && D.n) return [{ t: (nx ? ['Otro debilitamiento en ' + nx] : []).concat(Object.keys(DEBIL).filter((k) => D[k] > 0).map((k) => DEBIL[k](D[k]))).join(' · '), c: '#ff8a8a' }].concat(J);
      return [{ t: '¡Supervivencia infinita!' + (nx ? ' · Shenlong te debilitará en ' + nx : ''), c: '#ff8a8a' }].concat(J);
    }
    if (Q.fin) return [{ t: SS.bolasN(Q.ok) === 7 ? '¡Las siete bolas de dragón!' : 'La búsqueda ha terminado', c: B.color }];
    const out = [], SEN = ['', 'Señal débil', 'Señal media', 'Señal fuerte'], T = B.tiempo;
    const J = Q.jefe;
    if (J && J.est === 'on') {
      // (cuánta vida le queda: Sergio, «que salga cómo les va bajando»)
      const e = J.e, l = this.bqLeft(J), v = e && !e.dead ? Math.max(1, Math.ceil((e.hp / e.hpMax) * 100)) + ' %' : '';
      out.push({ t: 'Guardián dimensional' + (v ? ' · ' + v : '') + ' · ' + mmss(l), c: B.guardian.color, k: l / T, u: l <= B.urge });
    }
    const op = Q.act;
    if (op && op.est === 'on') {
      const E = op.tipo === 'cofre' ? B.cofre : B.eventos[op.tipo], l = this.bqLeft(op), s = this.bqSenal();
      const o = Q.objs.find((x) => x.op === op && !x.gone && x.tipo !== 'crater');
      let mid = '', k = l / T, bc = null;
      if (op.tipo === 'cofreDim') mid = op.guardas || (o && o.prog > 0) ? ['Rompe el sello', Math.floor(((o ? o.prog : 0) / E.sello) * 100) + ' %'].join(' · ') : 'Ve hasta el cofre';
      else if (op.tipo === 'artilugio') mid = o ? 'Vida ' + Math.ceil((o.vida / E.vida) * 100) + ' %' : '';
      else if (op.tipo === 'altar') { mid = Math.floor(op.prog) + ' / ' + E.hold + ' s'; k = op.prog / E.hold; bc = '#ffe08a'; }
      else if (op.tipo === 'cofre') mid = (o ? dirTxt(o.x - this.P.x, o.y - this.P.y) : '') + (s ? ' · ' + SEN[s] : '');
      else if (s) mid = SEN[s];
      out.push({ t: opName(op) + (mid ? ' · ' + mid : '') + ' · ' + mmss(l), c: op.tipo === 'artilugio' ? '#ff9a5a' : op.tipo === 'cofreDim' ? '#d3a2ff' : B.color, s, k, bc, u: l <= B.urge });
    }
    const S = Q.suelo;
    if (S) { const l = this.bqLeft(S); out.push({ t: '¡Recoge la bola de dragón! · ' + mmss(l), c: '#ffd27a', k: l / T, u: l <= B.urge }); }
    if (!out.length) {
      const t = mmss(Math.max(Q.nextAt, Q.hueco) - this.time), pend = Q.est.filter((x) => x === 'pend').length;
      out.push({ t: pend <= 1 ? 'La última bola, en ' + t : 'Siguiente bola en ' + t, c: '#ffd27a' });
    }
    return out;
  };
  // lo que se guarda de la búsqueda al terminar la partida (null si no llegó a empezar)
  // (regalo: las de la partida de prueba de las siete, ?siete, que no cuentan para el Ranking: ver applyRun en js/save.js)
  G.bqResult = function () { const Q = this.bq; return Q ? Object.assign({ ok: Q.ok, lost: Q.lost, fase: Q.fase }, Q.regalo ? { regalo: true } : null) : null; };

  // ================= DIBUJO =================
  // lo del suelo (debajo del botín y de los personajes)
  G.bqDrawSuelo = function (ctx, cx, cy) {
    const Q = this.bq; if (!Q) return;
    const rt = this.realTime || 0, vw = this.vw, vh = this.vh, inV = (x, y, m) => x > cx - m && x < cx + vw + m && y > cy - m && y < cy + vh + m;
    // (en la etapa 3, el borde de la arena redonda: trazos rojos que giran despacio)
    const W = this.world;
    if (Q.fase === 3 && W.round) {
      ctx.save(); ctx.strokeStyle = '#ff4a6a'; ctx.lineWidth = 2; ctx.globalAlpha = 0.45 + 0.2 * Math.sin(rt * 2); ctx.setLineDash([14, 10]); ctx.lineDashOffset = -rt * 18;
      ctx.beginPath(); ctx.arc(W.origin.x - cx, W.origin.y - cy, W.bound - 6, 0, TAU); ctx.stroke(); ctx.restore();
    }
    // bajo el guardián, sus runas moradas
    const J = Q.jefe && Q.jefe.e;
    if (J && !J.dead && inV(J.x, J.y, 80)) runas(ctx, J.x - cx, J.y - cy, (J.r || 20) + 18, ((J.r || 20) + 18) * 0.45, rt, B.guardian.color, 0.85);
    for (const o of Q.objs) {
      if (!inV(o.x, o.y, o.tipo === 'cofre' ? 420 : 140)) continue;
      const X = o.x - cx, Y = o.y - cy;
      if (o.tipo === 'crater') {
        const E = B.eventos.meteoritos, f = o.frio ? Math.max(0, 1 - (o.ft || 0) / 3) : 1; if (f <= 0) continue;
        const hot = Math.max(0, 1 - o.t / 6);
        ctx.save(); ctx.globalAlpha = 0.75 * f;
        ctx.fillStyle = '#2a1c18'; ctx.beginPath(); ctx.ellipse(X, Y, 17, 8, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = '#4a3530'; ctx.beginPath(); ctx.ellipse(X, Y - 1, 12, 5, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = o.buscado ? '#6a5a54' : 'rgba(255,' + Math.round(120 + 80 * hot) + ',40,' + (0.5 + 0.4 * hot).toFixed(2) + ')'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(X, Y, 17, 8, 0, 0, TAU); ctx.stroke();
        ctx.restore();
        // el bueno, de cerca: un brillo dorado que late y chispas que suben
        if (o.bola && !o.buscado && !o.frio && Math.hypot(this.P.x - o.x, this.P.y - o.y) < E.brillo) {
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.3 * Math.sin(rt * 5); ctx.drawImage(bolaHalo(), X - 22, Y - 12, 44, 24); ctx.restore();
          for (let i = 0; i < 4; i++) { const u = (rt * 0.9 + i * 0.25) % 1; glint(ctx, Math.round(X + Math.sin(i * 2.1 + rt) * 10), Math.round(Y - 4 - u * 22), Math.sin(u * Math.PI), 2); }
        }
      } else if (o.tipo === 'altar') {
        // el altar entero (lo alto se vuelve a dibujar por profundidad: bqDrawObj) y, en su plataforma, el remolino que
        // se enciende y el círculo de lo que lleva cargado; mientras estás arriba, brilla más
        const E = B.eventos.altar, I = E.img, op = o.op, k = clamp((op.prog || 0) / E.hold, 0, 1), on = !o.hecho && this.bqEnAltar(o, this.P.x, this.P.y);
        altarDibujo(ctx, o, cx, cy);
        const rx = E.zona[0] * I.k, ry = E.zona[1] * I.k, fd = o.ft ? Math.max(0, 1 - o.ft / 0.8) : 1;
        ctx.save(); ctx.globalAlpha = fd;
        ctx.globalAlpha = fd * (0.1 + 0.25 * k + (on ? 0.12 : 0) + 0.06 * Math.sin(rt * 3)); ctx.fillStyle = B.color; ctx.beginPath(); ctx.ellipse(X, Y, rx * 0.62, ry * 0.62, 0, 0, TAU); ctx.fill();
        ctx.restore();
        runas(ctx, X, Y, rx * 0.66, ry * 0.66, rt * (on ? 2.2 : 0.8), on ? '#ffe08a' : B.color, (0.5 + 0.5 * k) * fd);
        if (!o.hecho) arco(ctx, X, Y, rx * 0.95, k, '#ffe08a', ry * 0.95);
      } else if (o.tipo === 'cofreDim') {
        runas(ctx, X, Y + 2, 34, 15, rt, B.guardian.color, o.sello ? 0.9 : 0.5);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(X, Y, 22, 6, 0, 0, TAU); ctx.fill();
        // (lo que lleva roto del sello, en un arco alrededor: ver eventos.cofreDim.sello)
        if (o.sello) arco(ctx, X, Y + 2, 40, (o.prog || 0) / B.eventos.cofreDim.sello, '#e2c8ff', 17);
      } else if (o.tipo === 'nucleo') {
        // su sombra y un círculo naranja que se va llenando con lo que lleva aguantado
        const E = B.eventos.artilugio, op = o.op, fd = o.roto || o.hecho ? Math.max(0, 1 - (o.ft || 0) / (o.roto ? 0.9 : 1.6)) : 1;
        ctx.save(); ctx.globalAlpha = fd;
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(X, Y + 1, 30, 8, 0, 0, TAU); ctx.fill();
        if (!o.roto && !o.hecho) {
          const k = clamp((this.time - op.t0) / E.hold, 0, 1);
          ctx.globalAlpha = 0.14 + 0.06 * Math.sin(rt * 4); ctx.fillStyle = '#ff9a2a'; ctx.beginPath(); ctx.ellipse(X, Y, 44, 18, 0, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1; arco(ctx, X, Y, 46, k, '#ffd27a', 20);
        }
        ctx.restore();
      } else if (o.tipo === 'cofre') {
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(X, Y, 17, 5, 0, 0, TAU); ctx.fill();
        // (y su columna de luz, que se ve desde lejos: sube por encima de la pantalla)
        // (con su color, sin sumar luz: sobre el mármol de la Arena Final se quedaba en blanco)
        if (o.abierto === undefined) {
          const pa = 0.3 + 0.1 * Math.sin(rt * 2.5), g = ctx.createLinearGradient(0, Y - 420, 0, Y - 8);
          g.addColorStop(0, 'rgba(255,162,26,0)'); g.addColorStop(0.5, 'rgba(255,162,26,' + (pa * 0.8).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,190,60,' + pa.toFixed(3) + ')');
          ctx.fillStyle = g; ctx.fillRect(Math.round(X - 6), Math.round(Y - 420), 12, 412);
          ctx.fillStyle = 'rgba(255,246,200,' + (pa * 0.9).toFixed(3) + ')'; ctx.fillRect(Math.round(X - 1.5), Math.round(Y - 300), 3, 292);
        }
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(rt * 3); ctx.drawImage(bolaHalo(), X - 30, Y - 16, 60, 30); ctx.restore();
      } else if (o.tipo === 'portal') {
        // la brecha por la que llega o se va un guardián (el portal de las grietas, FX.drawRift): se abre y se cierra. Aquí,
        // su sombra; el desgarro, por profundidad con los personajes (bqDepth y bqDrawObj: tapa al que está detrás)
        if (o.gone) continue;
        FX.drawRift(ctx, X, Y + 6, o.t, portalCierre(o), this.rs, 'sombra');
      }
    }
  };
  // (cuánto lleva cerrándose la brecha de un guardián, o undefined si aún no se cierra)
  const portalCierre = (o) => { const RC = FX.RIFT ? FX.RIFT.close : 0.4; return o.t > o.life - RC ? o.t - (o.life - RC) : undefined; };
  // lo que tiene altura (con los personajes, por profundidad): los cofres y el altar
  G.bqDrawObj = function (ctx, o, cx, cy) {
    if (o.altar) { this.bqDrawParte(ctx, o, cx, cy); return; }
    if (o.tipo === 'portal') { // (la brecha de un guardián: el desgarro; su sombra, en bqDrawSuelo)
      const X = o.x - cx, Y = o.y - cy;
      if (!FX.drawRift(ctx, X, Y + 6, o.t, portalCierre(o), this.rs, 'cuerpo')) { const s = FX.rift(B.guardian.color, Math.floor(o.t * 10)); ctx.drawImage(s, Math.round(X - s.width / 2), Math.round(Y - s.height + 6)); }
      return;
    }
    const rt = this.realTime || 0, X = o.x - cx, Y = o.y - cy, C = o.tipo === 'cofreDim' ? K.VAULT : K.CHEST;
    if (o.tipo === 'cofre' || o.tipo === 'cofreDim') {
      if (!(C.img.complete && C.img.naturalWidth)) return;
      const big = o.tipo === 'cofre' ? 1.2 : 1, cv = FX.pixCell(C, 0, (this.rs * big) / C.k), s = (C.cell / C.k) * big;
      const op = o.abierto !== undefined ? (o.abierto += 1 / 60) : -1, u = o.prog > 0 ? Math.min(1, o.prog / (o.tipo === 'cofre' ? B.cofre.abrir : B.eventos.cofreDim.sello)) : 0;
      const sh = u > 0 ? Math.sin(o.t * 55) * (0.3 + 1.1 * u) : 0, lift = op >= 0 ? Math.sin(Math.min(1, op / 0.3) * Math.PI) * 6 : 0;
      const dx = X + sh - (C.ax / C.k) * big, dy = Y - lift - (C.ay / C.k) * big;
      ctx.save(); ctx.imageSmoothingEnabled = true;
      // su halo (sumando luz) y un contorno de su color que late
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.2 * Math.sin(rt * 4);
      ctx.drawImage(o.tipo === 'cofre' ? bolaHalo() : dimHalo(), X - s * 0.9, Y - s * 0.95, s * 1.8, s * 1.5);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(rt * 6);
      const g = K.silOf(cv, o.tipo === 'cofre' ? '#ffb02a' : '#c88aff'); for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(g, dx + ox, dy + oy, s, s);
      ctx.globalAlpha = 1; ctx.drawImage(cv, dx, dy, s, s);
      // (el dimensional, teñido de morado: no se confunde con los baúles del mapa)
      if (o.tipo === 'cofreDim') { ctx.globalAlpha = 0.38 + 0.08 * Math.sin(rt * 3); ctx.drawImage(K.silOf(cv, '#8a3cff'), dx, dy, s, s); }
      ctx.restore();
      // el del dragón, con una bolita encima que sube y baja; el dimensional, con su sello (una cúpula morada) mientras
      // quedan guardas
      if (o.tipo === 'cofre' && op < 0) {
        const by = Y - s * 0.78 - 8 + Math.sin(rt * 3) * 2;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.25 * Math.sin(rt * 4); ctx.drawImage(bolaHalo(), X - 15, by - 15, 30, 30); ctx.restore();
        drawBola(ctx, o.op.n || 1, X, by, 12);
        // (y tres destellos que giran alrededor)
        for (let i = 0; i < 3; i++) { const u = rt * 1.6 + (i * TAU) / 3; glint(ctx, Math.round(X + Math.cos(u) * s * 0.62), Math.round(Y - s * 0.32 + Math.sin(u) * s * 0.22), 0.5 + 0.5 * Math.sin(rt * 5 + i * 2), 2); }
      }
      if (o.tipo === 'cofreDim' && o.sello) {
        ctx.save(); ctx.globalAlpha = 0.85 + 0.15 * Math.sin(rt * 3); ctx.drawImage(K.rimImg('bq-sello', '180,110,255', '235,210,255'), X - 32, Y - 48, 64, 58); ctx.restore();
        for (let i = 0; i < 2; i++) { const g = (rt * 0.7 + i * 0.5) % 1; if (g < 0.3) glint(ctx, Math.round(X - 18 + i * 30), Math.round(Y - 38 + i * 12), Math.sin((g / 0.3) * Math.PI), 2); }
      }
      if (u > 0 && op < 0) arco(ctx, X, Y - s * 0.4, 18, u, o.tipo === 'cofre' ? '#ffe08a' : '#e2c8ff');
    } else if (o.tipo === 'nucleo') {
      // el artilugio: su imagen (tools/pack-bolas.py) con su resplandor naranja que late; al recibir un golpe, un
      // destello blanco y un temblor; roto, se oscurece y se hunde; hecho, se desvanece en luz. Encima, su barra de vida
      if (!nucOk()) return;
      const E = B.eventos.artilugio, op = o.op, w = NUC.naturalWidth * E.escala, h = NUC.naturalHeight * E.escala;
      const fd = o.roto || o.hecho ? Math.max(0, 1 - (o.ft || 0) / (o.roto ? 0.9 : 1.6)) : 1, fl = (o.flash || 0) / 0.14;
      const sx = fl > 0 ? Math.sin(rt * 90) * 1.6 * fl : 0, sink = o.roto ? (o.ft || 0) * 10 : 0;
      const dx = X - w / 2 + sx, dy = Y - h * NUC_Y + sink;
      ctx.save(); ctx.imageSmoothingEnabled = true;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fd * (o.hecho ? 0.9 : 0.5 + 0.14 * Math.sin(rt * 6));
      ctx.drawImage(bolaHalo(), X - w * 0.6, Y - h * 0.82, w * 1.2, h * 0.9);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fd;
      ctx.drawImage(NUC, dx, dy, w, h);
      if (fl > 0) { ctx.globalAlpha = 0.32 * fl * fd; ctx.drawImage(K.silOf(NUC, '#ffffff'), dx, dy, w, h); }
      if (o.roto) { ctx.globalAlpha = 0.55 * fd; ctx.drawImage(K.silOf(NUC, '#1a1418'), dx, dy, w, h); }
      if (o.hecho) { ctx.globalAlpha = 0.7 * Math.min(1, (o.ft || 0) * 2) * fd; ctx.drawImage(K.silOf(NUC, '#ffe8a8'), dx, dy, w, h); }
      ctx.restore();
      // (chispas que suben del cristal mientras aguanta)
      if (!o.roto && !o.hecho) for (let i = 0; i < 3; i++) { const u = (rt * 0.8 + i / 3) % 1; glint(ctx, Math.round(X + Math.sin(i * 2.3 + rt * 1.3) * 12), Math.round(Y - h * 0.45 - u * 30), Math.sin(u * Math.PI), 2); }
      if (!o.roto && !o.hecho) {
        const bw = 44, bx = Math.round(X - bw / 2), by = Math.round(dy - 8), k = o.vida / E.vida;
        ctx.fillStyle = '#120818'; ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
        ctx.fillStyle = '#3a2a30'; ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = k > 0.5 ? '#ffb02a' : k > 0.25 ? '#ff7a2a' : '#ff3a3a'; ctx.fillRect(bx, by, Math.round(bw * k), 4);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by, Math.round(bw * k), 1);
      }
    }
  };
  // ---------- el altar de invocación (su imagen: ALT; sus medidas: SS.BUSQUEDA.eventos.altar.img y partes) ----------
  // de px de la imagen original a px del juego, con el altar en (o.x, o.y)
  const altX = (o, sx) => o.x + (sx - B.eventos.altar.img.centro[0]) * B.eventos.altar.img.k;
  const altY = (o, sy) => o.y + (sy - B.eventos.altar.img.centro[1]) * B.eventos.altar.img.k;
  // lo que se desvanece al acabar (ya cargado, a los 3,2 s; ver bqTick)
  const altFd = (o) => (o.hecho && o.ft > 3.2 ? Math.max(0, 1 - (o.ft - 3.2) / 0.8) : 1);
  // el altar entero (en el suelo) o, con cajas, solo lo que hay en ellas (una parte alta, encima de lo de detrás)
  function altarDibujo(ctx, o, cx, cy, cajas) {
    if (!altOk()) return;
    const I = B.eventos.altar.img, s = I.k * I.paso, x = altX(o, I.origen[0]) - cx, y = altY(o, I.origen[1]) - cy;
    ctx.save(); ctx.globalAlpha = altFd(o);
    if (cajas) { ctx.beginPath(); for (const c of cajas) ctx.rect(altX(o, c[0]) - cx, altY(o, c[1]) - cy, (c[2] - c[0]) * I.k, (c[3] - c[1]) * I.k); ctx.clip(); }
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(ALT, x, y, ALT.naturalWidth * s, ALT.naturalHeight * s);
    ctx.restore();
  }
  // un fuego de brasero, dibujado cada fotograma (a petición: «dale animación a los cuatro fuegos»): capas en forma de
  // gota (rojo, naranja, amarillo y el centro casi blanco) que se mecen y laten cada una a su ritmo, dos lenguas a los
  // lados y chispas que suben; se pinta en un lienzo pequeño, a 1 px por px del juego, y se amplía sin suavizar (pixel
  // art, como la imagen). x, y: su base (px del juego, en pantalla); s: su tamaño; ph: su fase; k: su fuerza (0 a 1:
  // crece mientras se carga el altar)
  const FW = 26, FH = 40, FCV = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (FCV) { FCV.width = FW; FCV.height = FH; }
  function gota(g, x, y, w, h, sw) {
    g.beginPath(); g.moveTo(x - w / 2, y);
    g.bezierCurveTo(x - w / 2, y - h * 0.5, x + sw - w * 0.18, y - h * 0.72, x + sw, y - h);
    g.bezierCurveTo(x + sw + w * 0.18, y - h * 0.72, x + w / 2, y - h * 0.5, x + w / 2, y);
    g.ellipse(x, y, w / 2, w * 0.3, 0, 0, Math.PI); g.fill();
  }
  function fuego(ctx, x, y, s, t, ph, k, a) {
    if (!FCV) return;
    const g = FCV.getContext('2d'), bx = FW / 2, by = FH - 5;
    g.clearRect(0, 0, FW, FH);
    const fl = 1 + 0.14 * Math.sin(t * 11 + ph) + 0.07 * Math.sin(t * 23 + ph * 1.7), h = (16 + 8 * k) * fl, w = 11 + 3 * k, sw = Math.sin(t * 6.5 + ph) * 1.8 + Math.sin(t * 13 + ph * 2) * 0.8;
    // (las lenguas de los lados, más bajas y con su propio ritmo)
    g.fillStyle = '#c83a12';
    for (const sg of [-1, 1]) gota(g, bx + sg * w * 0.28, by, w * 0.42, h * (0.48 + 0.12 * Math.sin(t * 9 + ph + sg)), sw * 0.6 + sg * 1.2);
    for (const [c, kh, kw] of [['#b8300e', 1, 1], ['#f05a1a', 0.86, 0.8], ['#ff9a22', 0.66, 0.62], ['#ffd84a', 0.44, 0.42], ['#fff6c8', 0.22, 0.2]]) { g.fillStyle = c; gota(g, bx, by, w * kw, h * kh, sw * kh); }
    const sm = ctx.imageSmoothingEnabled;
    ctx.save(); ctx.globalAlpha = a;
    // su luz sobre la piedra (sumando luz, poca) y el fuego
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (0.32 + 0.12 * k + 0.06 * Math.sin(t * 9 + ph));
    const R = (15 + 6 * k) * s; ctx.drawImage(halo('bq-fuego', '255,230,150', '255,120,30', '200,40,0'), x - R, y - R * 1.15, R * 2, R * 2);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(FCV, x - bx * s, y - by * s, FW * s, FH * s);
    // chispas que suben
    for (let i = 0; i < 3; i++) {
      const u = (t * (0.7 + 0.15 * i) + i / 3 + ph * 0.1) % 1, px = Math.round(x + Math.sin(t * 3 + i * 2.1 + ph) * 4 * s), py = Math.round(y - (h * 0.7 + u * 16) * s);
      ctx.globalAlpha = a * (1 - u); ctx.fillStyle = u < 0.5 ? '#ffe08a' : '#ff8a2a'; ctx.fillRect(px, py, 1, 1);
    }
    ctx.restore(); ctx.imageSmoothingEnabled = sm;
  }
  // ¿(x, y) está en la plataforma del altar (su elipse, zona)?
  G.bqEnAltar = function (o, x, y) { const E = B.eventos.altar, rx = E.zona[0] * E.img.k, ry = E.zona[1] * E.img.k, dx = (x - o.x) / rx, dy = (y - o.y) / ry; return dx * dx + dy * dy <= 1; };
  // lo que va por profundidad con los personajes (desde render, en js/game.js): los cofres, el artilugio y la brecha de un guardián, y del altar,
  // cada parte alta (sus columnas y braseros, cada una por su base)
  G.bqDepth = function (add, inView) {
    const cx = this.cam.x, cy = this.cam.y, vw = this.vw, vh = this.vh;
    for (const o of this.bq.objs) {
      if (o.gone) continue;
      if (o.partes) { if (Math.abs(o.x - cx - vw / 2) < vw / 2 + 120 && o.y > cy - 120 && o.y < cy + vh + 160) for (const p of o.partes) add(p.y, 10, p); }
      else if (o.alto && inView(o)) add(o.y, 10, o);
      else if (o.tipo === 'portal' && inView(o)) add(o.y + 6, 10, o); // (la brecha de un guardián, por su base)
    }
  };
  // una parte alta del altar: lo suyo de la imagen y, si es un brasero, su fuego
  G.bqDrawParte = function (ctx, p, cx, cy) {
    const o = p.altar, pt = p.pt, rt = this.realTime || 0;
    altarDibujo(ctx, o, cx, cy, pt.cajas);
    if (pt.fuego) {
      const E = B.eventos.altar, k = o.hecho ? 1 : clamp((o.op.prog || 0) / E.hold, 0, 1), f = pt.fuego;
      fuego(ctx, altX(o, f[0]) - cx, altY(o, f[1]) - cy, f[2], rt, f[0] * 0.013, k, altFd(o));
    }
  };
  // la bola que se juega, flotando sobre la plataforma del altar (cada vez más nítida) y un haz de luz mientras se carga
  // (encima de todo lo del altar: va con lo del aire, bqDrawAire)
  function altarBola(ctx, o, cx, cy, rt) {
    if (o.hecho || o.gone) return;
    const E = B.eventos.altar, k = clamp((o.op.prog || 0) / E.hold, 0, 1), X = o.x - cx, by = o.y - cy - 34 + Math.sin(rt * 2.4) * 2;
    if (k > 0) { const g = ctx.createLinearGradient(0, by - 120, 0, o.y - cy); g.addColorStop(0, 'rgba(255,210,122,0)'); g.addColorStop(1, 'rgba(255,210,122,' + (0.45 * k).toFixed(3) + ')'); ctx.fillStyle = g; ctx.fillRect(Math.round(X - 3), Math.round(by - 120), 6, Math.round(o.y - cy - by + 120)); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.6 * k; ctx.drawImage(bolaHalo(), X - 16, by - 16, 32, 32); ctx.restore();
    drawBola(ctx, o.op.n || 1, X, by, 11, 0.3 + 0.7 * k);
  }
  // lo que va por el aire: los meteoritos que caen, el rayo de luz donde cae una bola y la bola que sube al recogerla
  G.bqDrawAire = function (ctx, cx, cy) {
    const Q = this.bq; if (!Q) return;
    const P = this.P;
    for (const o of Q.objs) if (o.tipo === 'altar') altarBola(ctx, o, cx, cy, this.realTime || 0);
    // la bola que guarda el guardián, flotando sobre su cabeza, con su halo
    const J = Q.jefe && Q.jefe.est === 'on' && Q.jefe.e;
    if (J && !J.dead) {
      const rt = this.realTime || 0, X = J.x - cx, by = J.y - cy - J.top - 16 + Math.sin(rt * 2.6) * 2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; ctx.drawImage(dimHalo(), X - 20, by - 20, 40, 40); ctx.drawImage(bolaHalo(), X - 14, by - 14, 28, 28); ctx.restore();
      drawBola(ctx, Q.jefe.n || 1, X, by, 13);
    }
    for (const a of Q.aire) {
      if (a.t >= a.life) continue;
      const k = a.t / a.life;
      if (a.tipo === 'meteoro') {
        // de arriba a la derecha hasta su sitio: una bola de fuego con su estela
        const h = 220 * (1 - k), x = a.x - cx - a.a * h * 1.2, y = a.y - cy - h;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 5; i >= 0; i--) { const q = i * 0.035, hh = 220 * (1 - Math.max(0, k - q)), tx = a.x - cx - a.a * hh * 1.2, ty = a.y - cy - hh; ctx.globalAlpha = 0.18 * (1 - i / 6); ctx.drawImage(halo('bq-fuego', '255,230,150', '255,120,30', '200,40,0'), tx - 9 + i, ty - 9 + i, 18 - i * 2, 18 - i * 2); }
        ctx.globalAlpha = 0.95; ctx.drawImage(halo('bq-fuego', '255,230,150', '255,120,30', '200,40,0'), x - 12, y - 12, 24, 24);
        ctx.restore();
        ctx.fillStyle = '#3a2420'; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffd27a'; ctx.fillRect(Math.round(x - 1), Math.round(y - 2), 2, 2);
      } else if (a.tipo === 'rayo') {
        const w = 10 * (1 - k * 0.6);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - k);
        ctx.fillStyle = '#ffd27a'; ctx.fillRect(Math.round(a.x - cx - w / 2), Math.round(a.y - cy - 200), Math.round(w), 196);
        ctx.globalAlpha = 0.8 * (1 - k); ctx.fillStyle = '#fff6d8'; ctx.fillRect(Math.round(a.x - cx - w / 6), Math.round(a.y - cy - 200), Math.max(1, Math.round(w / 3)), 196);
        ctx.restore();
      } else if (a.tipo === 'sube') {
        // la bola recogida sube sobre el personaje, crece un poco y se desvanece
        const u = ease(Math.min(1, k * 1.6)), x = P.x - cx, y = P.y - cy - 34 - 26 * u, d = 12 + 6 * u, al = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7 * al; ctx.drawImage(bolaHalo(), x - d * 1.6, y - d * 1.6, d * 3.2, d * 3.2); ctx.restore();
        drawBola(ctx, a.n, x, y, d, al);
        if (k < 0.6) glint(ctx, Math.round(x + d * 0.3), Math.round(y - d * 0.3), Math.sin((k / 0.6) * Math.PI), 3);
      }
    }
  };
  // flechas en el borde de la pantalla hacia lo que hay que alcanzar (el cofre del dragón, solo de cerca: ver)
  G.bqDrawGuia = function (ctx, cx, cy) {
    const Q = this.bq; if (!Q || this.P.hp <= 0) return;
    const op = Q.act;
    // (los jefes que acaban de llegar, mientras no se ven: una flecha pequeña de su color, parpadeando, unos segundos)
    if (Math.floor((this.realTime || 0) * 5) % 2) for (const l of Q.llegan) if (!l.e.dead) this.drawArrow(ctx, l.e.x, l.e.y - l.e.body, l.col, cx, cy, '!', true);
    // (y el guardián, si no se ve, con su tiempo)
    if (Q.jefe && Q.jefe.est === 'on' && Q.jefe.e && !Q.jefe.e.dead) this.drawArrow(ctx, Q.jefe.e.x, Q.jefe.e.y - Q.jefe.e.body, B.guardian.color, cx, cy, Math.max(0, Math.ceil(this.bqLeft(Q.jefe))) + 's');
    for (const p of this.picks) if (p.type === 'bola' && !p.mag) this.drawArrow(ctx, p.x, p.y, B.color, cx, cy, p.op ? Math.max(0, Math.ceil(this.bqLeft(p.op))) + 's' : null, true);
    if (!op || op.est !== 'on') return;
    const left = Math.ceil(this.bqLeft(op)) + 's';
    for (const o of Q.objs) {
      if (o.op !== op || o.gone || o.tipo === 'crater' || o.roto || o.hecho) continue;
      if (o.tipo === 'cofre' && Math.hypot(this.P.x - o.x, this.P.y - o.y) > B.cofre.ver) continue;
      this.drawArrow(ctx, o.x, o.y - 16, o.tipo === 'nucleo' ? '#ff8a3a' : o.tipo === 'cofreDim' ? B.guardian.color : B.color, cx, cy, left, false);
    }
  };
  // una bola en el suelo (pick 'bola'): su halo (drawPicks ya suma luz) y su dibujo, que sube y baja, con su sombra
  // (con poco tiempo, B.urge s, parpadea)
  const parpadea = (G2, p) => p.op && G2.bqLeft(p.op) <= B.urge && Math.floor((G2.realTime || 0) * 7) % 2 === 0;
  G.bqPickHalo = function (ctx, p, cx, cy) {
    if (parpadea(this, p)) return;
    const bob = Math.round(Math.sin(p.t * 4 + p.x) * 2), X = p.x - cx, Y = p.y - cy - 8 + bob, pu = 0.5 + 0.5 * Math.sin(p.t * 4), R = 18 * (0.95 + 0.3 * pu);
    ctx.globalAlpha = 0.55 + 0.35 * pu; ctx.drawImage(bolaHalo(), X - R, Y - R, R * 2, R * 2);
  };
  G.bqPick = function (ctx, p, cx, cy) {
    if (parpadea(this, p)) return;
    const W = 14, b2 = Math.round(Math.sin(p.t * 4 + p.x) * 2), X = p.x - cx, Y = p.y - cy - 8 + b2;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(p.x - cx, p.y - cy + 2, W * 0.4 - b2 * 0.5, W * 0.14, 0, 0, TAU); ctx.fill();
    drawBola(ctx, p.n, X, Y, W);
    const g = (p.t + (Math.abs(p.x) % 5) * 0.31) % 1.3;
    if (g < 0.3) glint(ctx, Math.round(X + W * 0.3), Math.round(Y - W * 0.3), Math.sin((g / 0.3) * Math.PI), 3);
  };
})();
