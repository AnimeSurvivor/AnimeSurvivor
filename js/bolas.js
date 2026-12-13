/* Anime Survivor — la búsqueda de las siete bolas de dragón en la partida (13-12-2026; qué es y sus números, en
   js/data/bolas.js, SS.BUSQUEDA). Añade a la partida (SS.Game, js/game.js) lo suyo:
   - bqStart: al acabar la cinemática de Shenron (endCine), reparte las siete oportunidades: los tres guardianes y las
     cuatro de las ventanas de tiempo (cofres del dragón y eventos), y empieza la etapa 2 (this.bq.fase 2).
   - bqTick: cada paso de la partida, abre las oportunidades cuando les toca (nunca dos eventos a la vez; un guardián
     solo si no hay otro jefe) y lleva la que está en marcha. Cada una, al abrirse, se queda con una bola al azar de las
     que quedan (est: 'juego'); si se falla, esa bola se pierde (est: 'perdida'; un hueco en el marcador para toda la
     partida); si se supera, la bola cae al suelo y hay que recogerla (pick 'bola': collect → bqGot).
   - Cuando ya no queda ninguna bola por intentar: con las siete, la reunión (this.reunion: la partida se para, las bolas
     giran y se juntan, Shenron ruge) y, si no, un aviso; luego la etapa 3 (bqFase3): supervivencia infinita.
   - El dibujo: lo del suelo (bqDrawSuelo: cráteres, el círculo del altar, la grieta, runas), lo que tiene altura y va
     por profundidad con los personajes (bqDrawObj: los cofres, el altar), lo que va por el aire (bqDrawAire: los
     meteoritos que caen, la bola que sube al recogerla) y las flechas del borde (bqDrawGuia). Las bolas del suelo, con
     el resto del botín (bqPick, bqPickHalo).
   - Lo que enseña el HUD (bqHud: lo que está en marcha, debajo del reloj) y lo que se guarda al terminar (bqResult).
   Los enemigos de los eventos llevan e.bq (su oportunidad): al caer, bqFoe. Los guardianes son jefes del mapa con
   e.guard: al caer, bqJefe (desde killBoss). Los que atacan el núcleo de la grieta dimensional llevan además e.nuc (el
   núcleo): van a por él y no a por ti (updateEnemies) y su golpe le da a él (foeAI → bqNucGolpe). */
(function () {
  'use strict';
  const SS = window.SS, FX = SS.FX, K = SS.GAME_KIT, B = SS.BUSQUEDA;
  if (!SS.Game || !K || !B) return;
  const { rand, clamp, ease, TAU, halo, glint } = K;
  const G = SS.Game.prototype;
  const IMG = {};
  for (let n = 1; n <= 7; n++) { IMG[n] = new Image(); IMG[n].src = SS.bolaImg(n); }
  // el núcleo de la grieta dimensional (tools/pack-bolas.py): su base, a NUC_Y de su alto
  const NUC = new Image(); NUC.src = 'assets/pickups/bolas/nucleo.png';
  const NUC_Y = 0.93, nucOk = () => NUC.complete && NUC.naturalWidth > 0;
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
  G.bqStart = function () {
    if (this.bq) return;
    const k = this.pruebaBolas ? B.prueba.k : 1, t0 = this.time, at = (m) => t0 + m * 60 * k;
    const evs = shuffle(Object.keys(B.eventos)), kinds = shuffle(['hito', 'cofre', 'evento', 'extra']);
    const ops = B.jefes.map((m, i) => ({ k: 'jefe', i, at: at(m) }));
    B.ventanas.forEach((w, i) => {
      const kind = kinds[i], tipo = kind === 'cofre' || (kind === 'extra' && Math.random() < 0.5) ? 'cofre' : evs.shift();
      ops.push({ k: kind, tipo, at: at(rand(w[0], w[1])) });
    });
    ops.sort((a, b) => a.at - b.at);
    // est[n]: cómo va la bola de n estrellas: 'pend' (aún sin intentar), 'juego' (su oportunidad está en marcha o ya ha
    // caído al suelo), 'ok' (conseguida) o 'perdida'. ok y lost: lo mismo en máscaras (bit n − 1)
    this.bq = { fase: 2, t0, k, ops, est: [null, 'pend', 'pend', 'pend', 'pend', 'pend', 'pend', 'pend'], ok: 0, lost: 0, act: null, jefe: null, hueco: 0, objs: [], aire: [], fin: false, t3: 0 };
    this.stats.bolas = 0;
    // (y el aviso, al irse el nombre de Shenron)
    this.tele.push({ type: 'timer', t: 4.6, tMax: 0, onEnd: () => { if (this.cfg.ui.terrainPop) this.cfg.ui.terrainPop('Reúne las siete bolas de dragón', 'Guardianes, cofres y eventos: cada bola, una sola oportunidad', B.color); } });
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // la bola que se juega una oportunidad que se abre: una al azar de las que aún no se han intentado
  G.bqTake = function () {
    const Q = this.bq, free = [1, 2, 3, 4, 5, 6, 7].filter((n) => Q.est[n] === 'pend');
    if (!free.length) return 0;
    const n = free[Math.floor(Math.random() * free.length)];
    Q.est[n] = 'juego';
    return n;
  };
  G.bqTick = function (dt) {
    const Q = this.bq; if (!Q) return;
    // (lo que se va: las brechas de los guardianes al acabar su vida, la grieta al cerrarse y los cráteres que se enfrían)
    const RC = FX.RIFT ? FX.RIFT.close : 0.4;
    for (const o of Q.objs) {
      o.t += dt;
      if (o.tipo === 'portal' && o.t >= o.life) o.gone = true;
      if (o.cierra && (o.closing = (o.closing || 0) + dt) >= RC) o.gone = true;
      if (o.frio && (o.ft = (o.ft || 0) + dt) >= 3) o.gone = true;
      // (el núcleo, roto o ya hecho, se desvanece; el golpe que recibe lo hace brillar y temblar un momento)
      if (o.tipo === 'nucleo') { o.flash = Math.max(0, (o.flash || 0) - dt); if ((o.roto || o.hecho) && (o.ft = (o.ft || 0) + dt) >= (o.roto ? 0.9 : 1.6)) o.gone = true; }
    }
    for (let i = Q.aire.length - 1; i >= 0; i--) { const a = Q.aire[i]; a.t += dt; if (a.t >= a.life) Q.aire.splice(i, 1); }
    Q.objs = Q.objs.filter((o) => !o.gone);
    if (Q.fase !== 2 || this.P.hp <= 0) return;
    // abrir las que ya toca (los eventos y cofres, de uno en uno; los guardianes, sin otro jefe)
    for (const op of Q.ops) {
      if (op.est || this.time < op.at) continue;
      if (op.k === 'jefe') { if (!this.boss && !Q.jefe) this.bqGuard(op); }
      else if (!Q.act && this.time >= Q.hueco) this.bqOpen(op);
    }
    if (Q.jefe) this.bqGuardTick(Q.jefe, dt);
    if (Q.act) this.bqEvTick(Q.act, dt);
    // ¿ya no queda ninguna por intentar ni en el suelo?
    if (!Q.fin && Q.est.every((s) => s === null || s === 'ok' || s === 'perdida')) this.bqEnd();
  };
  // la oportunidad op sale bien: su bola cae en (x, y), saltando, con un rayo de luz; hay que recogerla
  // (en pantallas estrechas el aviso grande taparía el cartel de la bola, a la derecha)
  const grande = () => (window.innerWidth || 0) >= 1100;
  G.bqWin = function (op, x, y) {
    const Q = this.bq; op.est = 'win';
    if (Q.act === op) { Q.act = null; Q.hueco = this.time + B.hueco * Q.k; }
    if (Q.jefe === op) Q.jefe = null;
    this.picks.push({ type: 'bola', n: op.n, v: 1, x, y, t: 0, pop: 0.6, vx: rand(-18, 18), vy: -120 });
    for (const o of Q.objs) if (o.op === op && o.tipo === 'crater') o.frio = true; // (los cráteres de la lluvia se enfrían)
    this.addFx({ type: 'ring', x, y: y - 8, r0: 4, r1: 46, c: B.color, w: 3, life: 0.6 });
    Q.aire.push({ tipo: 'rayo', x, y, t: 0, life: 1.6 });
    this.banner('¡' + SS.bolaName(op.n) + '!', B.color, 2, grande());
    SS.Audio && SS.Audio.sfx('reveal');
    this.bqFoesFree(op);
  };
  // la oportunidad op sale mal: su bola se pierde para siempre
  G.bqFail = function (op, why) {
    const Q = this.bq; op.est = 'fail';
    if (Q.act === op) { Q.act = null; Q.hueco = this.time + B.hueco * Q.k; }
    if (Q.jefe === op) Q.jefe = null;
    if (op.n) { Q.est[op.n] = 'perdida'; Q.lost |= bit(op.n); }
    for (const o of Q.objs) if (o.op === op && o.tipo !== 'crater' && !o.cierra && !o.roto) { o.gone = true; this.addFx({ type: 'smoke', x: o.x, y: o.y - 12, life: 0.6, size: 1.4 }); }
    for (const o of Q.objs) if (o.op === op && o.tipo === 'crater') o.frio = true;
    this.banner(why || SS.bolaName(op.n) + ' perdida', '#ff6a6a', 2.4, grande());
    if (op.n && this.cfg.ui.bolaPop) this.cfg.ui.bolaPop(op.n, false, this);
    SS.Audio && SS.Audio.sfx('lose');
    this.bqFoesFree(op);
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // los enemigos de un evento que ya ha terminado siguen, como enemigos normales
  G.bqFoesFree = function (op) { for (const e of this.enemies) if (e.bq === op) { e.bq = null; e.nuc = null; } };
  // un enemigo de un evento cae
  G.bqFoe = function (e) { const op = e.bq; e.bq = null; if (op && op.est === 'on') { op.vivos = Math.max(0, (op.vivos || 0) - 1); op.muertos = (op.muertos || 0) + 1; } };
  // recoge la bola de n estrellas: su animación (sube sobre el personaje), el aviso, el marcador y su sonido
  G.bqGot = function (n) {
    const Q = this.bq, P = this.P; if (!Q || Q.est[n] === 'ok') return;
    Q.est[n] = 'ok'; Q.ok |= bit(n); this.stats.bolas = SS.bolasN(Q.ok);
    Q.aire.push({ tipo: 'sube', n, t: 0, life: 1.5 });
    for (let i = 0; i < 3; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 4 + i * 6, r1: 40 + i * 18, c: i ? '#ffe08a' : B.color, w: 3 - i, life: 0.5 + i * 0.15 });
    this.flashT = Math.max(this.flashT, 0.12);
    if (this.cfg.ui.bolaPop) this.cfg.ui.bolaPop(n, true, this);
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this, n);
    SS.Audio && SS.Audio.sfx('bola');
  };
  // Ya no queda ninguna por intentar: con las siete, la reunión; si no, el aviso y la etapa 3
  G.bqEnd = function () {
    const Q = this.bq; Q.fin = true;
    if (Q.ok === 127) {
      // las siete: la reunión. Antes, se despeja la escena: los enemigos de alrededor salen despedidos (sin daño), sus
      // proyectiles y los avisos del suelo desaparecen, y Shenron se coloca encima del personaje, de frente
      const P = this.P, e = this.finalBoss, R = B.reunion;
      this.reunion = { t: 0, roar: false };
      P.act = null; this.eproj = []; this.sh = [];
      this.tele = this.tele.filter((q) => q.type === 'timer' || q.type === 'spawnBoss');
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
    this.bqFase3(false);
  };
  // Etapa 3: supervivencia infinita. Shenron vuelve a perseguirte desde el principio de su batalla (e.t = 0, ver
  // updateFinal) y vuelven los jefes del mapa (desde ahora, no de golpe)
  G.bqFase3 = function (all) {
    const Q = this.bq; Q.fase = 3; Q.t3 = this.time;
    // (tras la reunión, Shenron está justo encima: se queda quieto un momento, como al acabar su cinemática, y el
    // personaje es invulnerable un poco más, para que le dé tiempo a apartarse)
    const e = this.finalBoss; if (e) { e.t = 0; e.cd = 2; e.act = null; e.hold = false; e.dash = null; e.wake = all ? 1.5 : 0; }
    if (all) this.P.inv = Math.max(this.P.inv, 2.5);
    this.mapBossMark = Math.floor(this.time / K.MAP_BOSS.every);
    this.tele.push({ type: 'timer', t: all ? 0.2 : 3.4, tMax: 0, onEnd: () => {
      this.banner('¡Supervivencia infinita!', '#ff3a4a', 2.6, true);
      if (SS.Audio) SS.Audio.sfx('warn');
    } });
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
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
    if (t >= D) {
      this.reunion = null;
      if (e) { e.an = 'idle'; e.at = 0; }
      P.inv = Math.max(P.inv, 2);
      this.bqFase3(true);
    }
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

  // ---------- los guardianes dimensionales ----------
  G.bqGuard = function (op) {
    const Q = this.bq;
    const id = SS.BOSSES[this.nextMapBoss] ? this.nextMapBoss : this.pickMapBoss();
    if (!id) { op.k = 'cofre'; op.tipo = 'cofre'; return; } // (sin ningún jefe con su hoja: un cofre del dragón en su lugar)
    this.nextMapBoss = this.pickMapBoss(id);
    op.est = 'on'; op.n = this.bqTake(); Q.jefe = op; op.id = id;
    const P = this.P, W = this.world;
    let x = P.x, y = P.y - 130;
    if (W.blocked(x, y, 12) || W.outside(x, y, 60)) { x = P.x + 120; y = P.y; if (W.outside(x, y, 60)) x = P.x - 120; }
    op.x = x; op.y = y;
    // la brecha por la que llega (el portal de las grietas, en su color) y, a los 1,6 s, él
    Q.objs.push({ tipo: 'portal', x, y, t: 0, op, life: 3.2 });
    if (this.cfg.ui.riftIntro) this.cfg.ui.riftIntro({ name: 'Guardián dimensional', color: B.guardian.color }, SS.BOSSES[id]);
    this.banner('¡Guardián dimensional! · ' + SS.bolaName(op.n), B.guardian.color, 2.6);
    SS.Audio && SS.Audio.sfx('boss');
    this.tele.push({ type: 'timer', t: 1.6, tMax: 0, onEnd: () => {
      if (op.est !== 'on') return;
      const e = this.spawnBoss(id, x, y, false);
      e.hp = e.hpMax = e.hpMax * B.guardian.hp; e.guard = op; e.col = B.guardian.color;
      op.e = e; op.t0 = this.time;
      if (this.cfg.ui.bossBar) this.cfg.ui.bossBar(e);
    } });
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // lo que le queda para irse
  G.bqGuardLeft = function (op) { return op.t0 === undefined ? null : op.t0 + B.guardian.limite * Math.max(0.5, this.bq.k) - this.time; };
  G.bqGuardTick = function (op) {
    const e = op.e; if (!e || e.dead) return;
    const left = this.bqGuardLeft(op);
    if (!op.avisado && left <= B.guardian.aviso) { op.avisado = true; this.banner('¡El guardián se va en ' + B.guardian.aviso + ' s!', '#ff8a6a', 2); SS.Audio && SS.Audio.sfx('warn'); }
    if (left <= 0) {
      // se vuelve a su dimensión: humo, una brecha que se cierra y su bola, perdida
      this.addFx({ type: 'smoke', x: e.x, y: e.y - 30, life: 0.8, size: 2.2 });
      this.bq.objs.push({ tipo: 'portal', x: e.x, y: e.y, t: 1.6, op, life: 2.4 });
      if (this.boss === e) this.boss = null;
      this.freeBoss(e);
      if (this.cfg.ui.bossBar) this.cfg.ui.bossBar(this.finalBoss);
      this.bqFail(op, '¡El guardián ha escapado!');
    }
  };
  // un guardián derrotado (killBoss): su bola cae donde estaba
  // (op.tk: lo que tardó en derrotarlo, s: para medir su dificultad)
  G.bqJefe = function (e) { const op = e.guard; if (op && op.est === 'on') { op.tk = Math.round(this.time - (op.t0 || this.time)); this.bqWin(op, e.x, e.y - 6); } };

  // ---------- los cofres y los eventos ----------
  // un sitio libre a entre d0 y d1 px del personaje (dentro de la arena y sin obstáculos)
  G.bqSpot = function (d0, d1) {
    const P = this.P, W = this.world;
    for (let i = 0; i < 40; i++) {
      const a = Math.random() * TAU, d = rand(d0, d1), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d * 0.8;
      if (!W.outside(x, y, 80) && !W.blocked(x, y, 24) && W.groundAt(x, y) !== 'void') return [Math.round(x), Math.round(y)];
    }
    // (si no, hacia el centro de la arena)
    const o = W.origin || { x: 0, y: 0 }, dx = o.x - P.x, dy = o.y - P.y, L = Math.hypot(dx, dy) || 1, d = Math.min(L, (d0 + d1) / 2);
    return [Math.round(P.x + (dx / L) * d), Math.round(P.y + (dy / L) * d)];
  };
  G.bqOpen = function (op) {
    const Q = this.bq, P = this.P;
    op.est = 'on'; op.n = this.bqTake(); Q.act = op; op.t0 = this.time; op.vivos = 0; op.muertos = 0;
    const E = op.tipo === 'cofre' ? B.cofre : B.eventos[op.tipo];
    op.dur = E.dur;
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
        pop('Cofre dimensional', nm + ' · Derrota a sus guardas');
        this.banner('¡Cofre dimensional!', B.guardian.color, 2.2);
        break;
      }
      case 'meteoritos': {
        op.cae = 0; op.next = 0; op.bueno = 2 + Math.floor(Math.random() * (E.n - 2)); op.t1 = this.time;
        pop('Lluvia de meteoritos', op.n === 1 ? 'Uno de ellos guarda la bola de 1 estrella' : 'Uno de ellos guarda la bola de ' + op.n + ' estrellas');
        this.banner('¡Lluvia de meteoritos!', '#ff7a2a', 2.2, true);
        break;
      }
      case 'grieta': {
        // (el núcleo, delante de la grieta: la grieta, un poco más al fondo, asoma por encima de él)
        const [x, y] = this.bqSpot(E.dist[0], E.dist[1]);
        Q.objs.push({ tipo: 'nucleo', x, y, t: 0, op, vida: E.vida, r: E.r, alto: true });
        Q.objs.push({ tipo: 'grieta', x, y: y - 30, t: 0, op });
        op.x = x; op.y = y; op.next = 0;
        pop('Grieta dimensional', nm + ' · Protege el núcleo');
        this.banner('¡Grieta dimensional!', '#ff4a6a', 2.2, true);
        SS.Audio && SS.Audio.sfx('rift');
        break;
      }
      case 'altar': {
        const [x, y] = this.bqSpot(E.dist[0], E.dist[1]);
        Q.objs.push({ tipo: 'altar', x, y, t: 0, op, alto: true });
        op.x = x; op.y = y; op.prog = 0; op.spT = 0;
        pop('Altar de invocación', nm + ' · Quédate en su círculo');
        this.banner('¡Altar de invocación!', B.color, 2.2);
        break;
      }
    }
    SS.Audio && SS.Audio.sfx('round');
    if (this.cfg.ui.bolas) this.cfg.ui.bolas(this);
  };
  // enemigos de un evento: cnt de los que hay ahora, en (x, y) ± sp px (en corro, si ring), con hp × su vida (y, si
  // hay prep, prep(e) con cada uno)
  G.bqFoes = function (op, cnt, x, y, sp, hp, ring, prep) {
    const ids = this.foeTypes(); if (!ids.length) return 0;
    const W = this.world; let made = 0;
    for (let i = 0; i < cnt; i++) {
      let px = x, py = y;
      for (let k = 0; k < 6; k++) {
        const a = ring ? (i / cnt) * TAU + rand(-0.2, 0.2) : Math.random() * TAU, d = ring ? rand(sp * 0.6, sp) : rand(0, sp);
        px = x + Math.cos(a) * d; py = y + Math.sin(a) * d * 0.8;
        if (!W.blocked(px, py, 7) && !W.outside(px, py, 20)) break;
      }
      const e = this.spawnFoe(ids[Math.floor(Math.random() * ids.length)], px, py);
      if (!e) continue;
      if (hp && hp !== 1) e.hp = e.hpMax = e.hpMax * hp;
      e.bq = op; e.dim = true; op.vivos++; made++;
      if (prep) prep(e);
      this.addFx({ type: 'smoke', x: px, y: py - 10, life: 0.45, size: 0.9, tint: '#e2c8ff' });
    }
    return made;
  };
  G.bqEvTick = function (op, dt) {
    const Q = this.bq, P = this.P, E = op.tipo === 'cofre' ? B.cofre : B.eventos[op.tipo];
    const o = Q.objs.find((x) => x.op === op && !x.gone && x.tipo !== 'crater');
    const d = o ? Math.hypot(P.x - o.x, P.y - o.y) : Infinity;
    const t0 = op.tipo === 'meteoritos' ? op.t1 : op.t0, left = t0 + op.dur - this.time;
    switch (op.tipo) {
      case 'cofre': {
        o.prog = d < E.reach ? o.prog + dt : Math.max(0, o.prog - dt * 2);
        if (o.prog >= E.abrir) { this.bqAbre(o); return; }
        break;
      }
      case 'cofreDim': {
        if (!op.guardas && d < E.cerca) {
          const n = Math.round(E.n[0] + E.n[1] * this.escMin()), m = this.bqFoes(op, n, o.x, o.y, 100, E.hp, true);
          if (m) { op.guardas = true; this.banner('¡Los guardas del cofre!', B.guardian.color, 1.8); SS.Audio && SS.Audio.sfx('warn'); }
        }
        if (o.sello && op.guardas && op.vivos <= 0) {
          o.sello = false;
          this.addFx({ type: 'ring', x: o.x, y: o.y - 14, r0: 8, r1: 64, c: B.guardian.color, w: 3, life: 0.6 });
          this.addFx({ type: 'escudoRoto', x: o.x, y: o.y - 16, a0: Math.random(), life: 0.5 });
          this.banner('¡Sello roto! Abre el cofre', B.guardian.color, 1.8);
          SS.Audio && SS.Audio.sfx('unlock');
        }
        o.prog = !o.sello && d < E.reach ? o.prog + dt : Math.max(0, o.prog - dt * 2);
        if (o.prog >= E.abrir) { this.bqAbre(o); return; }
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
      case 'grieta': {
        // o: el núcleo. Al llegar, empieza la defensa (y, si llegas tarde, el evento dura lo que haga falta para acabarla)
        if (!op.activa && d < E.cerca) {
          op.activa = true; op.t2 = this.time; op.next = this.time + 1;
          op.dur = Math.max(op.dur, this.time - op.t0 + E.hold + 3);
          this.banner('¡Protege el núcleo!', '#ff8a3a', 1.8); SS.Audio && SS.Audio.sfx('warn');
        }
        if (!op.activa) break;
        // cada E.cada s, una tanda que llega de fuera, por un lado (dentro de la arena), a por el núcleo
        if (this.time >= op.next) {
          op.next = this.time + E.cada;
          const W = this.world, n = Math.round(E.n[0] + E.n[1] * this.escMin());
          let sx = o.x, sy = o.y;
          for (let i = 0; i < 10; i++) {
            const a = Math.random() * TAU, R = rand(E.lejos[0], E.lejos[1]);
            sx = o.x + Math.cos(a) * R; sy = o.y + Math.sin(a) * R * 0.8;
            if (!W.outside(sx, sy, 40) && !W.blocked(sx, sy, 20)) break;
          }
          const m = this.bqFoes(op, n, sx, sy, 36, E.hp, false, (e) => { e.nuc = o; e.skill = null; e.rol = null; });
          if (!m) op.next = this.time + 0.5; // (si aún no hay enemigos preparados, lo vuelve a intentar enseguida)
        }
        // aguanta: la grieta se cierra y el núcleo suelta la bola
        if (this.time - op.t2 >= E.hold) {
          o.hecho = true; o.ft = 0;
          const gr = Q.objs.find((x) => x.op === op && x.tipo === 'grieta');
          if (gr) { gr.closing = 0; gr.cierra = true; }
          for (let i = 0; i < 2; i++) this.addFx({ type: 'ring', x: o.x, y: o.y - 30, r0: 8 + i * 10, r1: 60 + i * 30, c: i ? '#ffe08a' : '#ff9a2a', w: 3 - i, life: 0.6 + i * 0.2 });
          this.bqWin(op, o.x, o.y - 8);
          return;
        }
        break;
      }
      case 'altar': {
        const inside = d < E.r && P.hp > 0;
        op.prog = inside ? op.prog + dt : Math.max(0, op.prog - dt * E.baja);
        if (inside && (op.spT -= dt) <= 0) {
          op.spT = E.cada;
          const n = Math.round(E.n[0] + E.n[1] * this.escMin()), a = Math.random() * TAU, R = E.r + rand(70, 120);
          this.bqFoes(op, n, o.x + Math.cos(a) * R, o.y + Math.sin(a) * R * 0.8, 40, 1, false);
        }
        if (op.prog >= E.hold) {
          o.hecho = true;
          this.addFx({ type: 'ring', x: o.x, y: o.y - 20, r0: 6, r1: 70, c: B.color, w: 3, life: 0.7 });
          this.bqWin(op, o.x, o.y - 2);
          return;
        }
        break;
      }
    }
    if (left <= 30 && !op.avisado && !op.activa) { op.avisado = true; this.banner('¡Quedan 30 s! · ' + opName(op), '#ff8a6a', 1.8); }
    if (left <= 0) {
      if (op.tipo === 'grieta') { const gr = Q.objs.find((x) => x.op === op && x.tipo === 'grieta'); if (gr) { gr.closing = 0; gr.cierra = true; } }
      this.bqFail(op, '¡Se acabó el tiempo!');
    }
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
  // lo que le queda a la oportunidad op (s): en la grieta, mientras defiendes el núcleo, lo que falta para aguantar
  G.bqLeft = function (op) {
    if (op.tipo === 'grieta' && op.activa) return op.t2 + B.eventos.grieta.hold - this.time;
    return (op.tipo === 'meteoritos' ? op.t1 : op.t0) + op.dur - this.time;
  };
  // un enemigo golpea el núcleo de la grieta (foeAI, con e.nuc): pierde vida, brilla y tiembla, saltan chispas y, si se
  // rompe, la bola se pierde
  G.bqNucGolpe = function (e) {
    const o = e.nuc, op = o && o.op, E = B.eventos.grieta;
    if (!o || o.roto || o.hecho || o.gone || !op || op.est !== 'on') return;
    o.vida = Math.max(0, o.vida - E.golpe); o.flash = 0.14;
    const a = Math.atan2(e.y - o.y, e.x - o.x), hx = o.x + Math.cos(a) * 14, hy = o.y - 16 + Math.sin(a) * 6;
    this.addFx({ type: 'ring', x: hx, y: hy, r0: 2, r1: 14, c: '#ffb04a', w: 2, life: 0.25 });
    if (this.time - (o.snd || 0) > 0.35) { o.snd = this.time; SS.Audio && SS.Audio.sfx('chestHit'); }
    if (o.vida > 0) return;
    o.roto = true; o.ft = 0;
    for (let i = 0; i < 2; i++) this.addFx({ type: 'ring', x: o.x, y: o.y - 24, r0: 6 + i * 8, r1: 56 + i * 26, c: i ? '#ff5a2a' : '#ffb04a', w: 3 - i, life: 0.5 + i * 0.2 });
    for (let i = 0; i < 3; i++) this.addFx({ type: 'smoke', x: o.x + (i - 1) * 16, y: o.y - 14 - (i % 2) * 16, life: 0.6, size: 0.9, tint: '#a8949c' });
    this.cam.shake = Math.max(this.cam.shake, 8);
    SS.Audio && SS.Audio.sfx('boom');
    const gr = this.bq.objs.find((x) => x.op === op && x.tipo === 'grieta');
    if (gr) { gr.closing = 0; gr.cierra = true; }
    this.bqFail(op, '¡El núcleo se ha roto!');
  };
  // la señal de lo que hay que encontrar (el cofre del dragón o el meteorito bueno): 0 (nada que buscar), 1 débil,
  // 2 media o 3 fuerte, según lo cerca que esté
  G.bqSenal = function () {
    const Q = this.bq, op = Q && Q.act; if (!op || op.est !== 'on') return 0;
    let o = null;
    if (op.tipo === 'cofre') o = Q.objs.find((x) => x.op === op && x.tipo === 'cofre');
    else if (op.tipo === 'meteoritos') o = Q.objs.find((x) => x.op === op && x.tipo === 'crater' && x.bola && !x.buscado);
    if (!o) return 0;
    const d = Math.hypot(this.P.x - o.x, this.P.y - o.y);
    return d < 260 ? 3 : d < 700 ? 2 : 1;
  };
  // lo que dice el HUD debajo del reloj: una línea por cada cosa en marcha ({ t, c }); en la etapa 3, nada (lo pone el HUD)
  G.bqHud = function () {
    const Q = this.bq; if (!Q || Q.fase !== 2) return [];
    if (Q.fin) return [{ t: SS.bolasN(Q.ok) === 7 ? '¡Las siete bolas de dragón!' : 'La búsqueda ha terminado', c: B.color }];
    const out = [], SEN = ['', 'Señal débil', 'Señal media', 'Señal fuerte'];
    const J = Q.jefe;
    if (J) { const l = this.bqGuardLeft(J); out.push({ t: 'Guardián dimensional' + (l !== null ? ' · ' + mmss(l) : ''), c: B.guardian.color }); }
    const op = Q.act;
    if (op && op.est === 'on') {
      const E = op.tipo === 'cofre' ? B.cofre : B.eventos[op.tipo], left = this.bqLeft(op), s = this.bqSenal();
      let mid = '';
      if (op.tipo === 'cofreDim') mid = op.guardas ? (op.vivos > 0 ? (op.vivos === 1 ? 'Queda 1 guarda' : 'Quedan ' + op.vivos + ' guardas') : 'Sello roto') : 'Ve hasta el cofre';
      else if (op.tipo === 'grieta') { const o = Q.objs.find((x) => x.op === op && x.tipo === 'nucleo'); mid = op.activa && o ? 'Núcleo ' + Math.ceil((o.vida / E.vida) * 100) + ' %' : 'Ve hasta la grieta'; }
      else if (op.tipo === 'altar') mid = Math.floor((op.prog / E.hold) * 100) + ' %';
      else if (s) mid = SEN[s];
      out.push({ t: opName(op) + (mid ? ' · ' + mid : '') + ' · ' + mmss(left), c: op.tipo === 'grieta' ? '#ff6a7a' : op.tipo === 'cofreDim' ? '#d3a2ff' : B.color, s });
    }
    if (!out.length) {
      const lying = this.picks.some((p) => p.type === 'bola');
      out.push({ t: lying ? '¡Recoge la bola de dragón!' : 'Busca las bolas de dragón', c: '#ffd27a' });
    }
    return out;
  };
  // lo que se guarda de la búsqueda al terminar la partida (null si no llegó a empezar)
  G.bqResult = function () { const Q = this.bq; return Q ? { ok: Q.ok, lost: Q.lost, fase: Q.fase } : null; };

  // ================= DIBUJO =================
  // lo del suelo (debajo del botín y de los personajes)
  G.bqDrawSuelo = function (ctx, cx, cy) {
    const Q = this.bq; if (!Q) return;
    const rt = this.realTime || 0, vw = this.vw, vh = this.vh, inV = (x, y, m) => x > cx - m && x < cx + vw + m && y > cy - m && y < cy + vh + m;
    // bajo el guardián, sus runas moradas
    const J = Q.jefe && Q.jefe.e;
    if (J && !J.dead && inV(J.x, J.y, 80)) runas(ctx, J.x - cx, J.y - cy, (J.r || 20) + 18, ((J.r || 20) + 18) * 0.45, rt, B.guardian.color, 0.85);
    // bajo los enemigos de los eventos, un aro carmesí
    for (const e of this.enemies) if (e.dim && !e.dead && inV(e.x, e.y, 20)) { ctx.globalAlpha = 0.75; ctx.strokeStyle = '#ff3a6a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(e.x - cx, e.y - cy, 9, 4, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    for (const o of Q.objs) {
      if (!inV(o.x, o.y, 120)) continue;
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
        const E = B.eventos.altar, op = o.op, k = clamp((op.prog || 0) / E.hold, 0, 1), on = Math.hypot(this.P.x - o.x, this.P.y - o.y) < E.r;
        ctx.save();
        ctx.globalAlpha = 0.16 + 0.1 * Math.sin(rt * 3); ctx.fillStyle = B.color; ctx.beginPath(); ctx.ellipse(X, Y, E.r, E.r * 0.5, 0, 0, TAU); ctx.fill();
        ctx.restore();
        runas(ctx, X, Y, E.r, E.r * 0.5, rt * (on ? 2.2 : 0.8), on ? '#ffe08a' : B.color, 0.9);
        if (!o.hecho) arco(ctx, X, Y, E.r + 4, k, '#ffe08a', E.r * 0.5 + 2);
      } else if (o.tipo === 'cofreDim') {
        runas(ctx, X, Y + 2, 34, 15, rt, B.guardian.color, o.sello ? 0.9 : 0.5);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(X, Y, 22, 6, 0, 0, TAU); ctx.fill();
      } else if (o.tipo === 'nucleo') {
        // su sombra y, mientras lo defiendes, un círculo naranja que se va llenando con lo que lleva aguantado
        const E = B.eventos.grieta, op = o.op, fd = o.roto || o.hecho ? Math.max(0, 1 - (o.ft || 0) / (o.roto ? 0.9 : 1.6)) : 1;
        ctx.save(); ctx.globalAlpha = fd;
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(X, Y + 1, 30, 8, 0, 0, TAU); ctx.fill();
        if (op.activa && !o.roto && !o.hecho) {
          const k = clamp((this.time - op.t2) / E.hold, 0, 1);
          ctx.globalAlpha = 0.14 + 0.06 * Math.sin(rt * 4); ctx.fillStyle = '#ff9a2a'; ctx.beginPath(); ctx.ellipse(X, Y, 44, 18, 0, 0, TAU); ctx.fill();
          ctx.globalAlpha = 1; arco(ctx, X, Y, 46, k, '#ffd27a', 20);
        }
        ctx.restore();
      } else if (o.tipo === 'cofre') {
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(X, Y, 17, 5, 0, 0, TAU); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(rt * 3); ctx.drawImage(bolaHalo(), X - 30, Y - 16, 60, 30); ctx.restore();
      } else if (o.tipo === 'grieta' || o.tipo === 'portal') {
        // el portal de las grietas (FX.drawRift): se abre y, al acabar (o.closing), se cierra
        if (o.gone) continue;
        const RC = FX.RIFT ? FX.RIFT.close : 0.4, closing = o.tipo === 'portal' ? (o.t > o.life - RC ? o.t - (o.life - RC) : undefined) : o.cierra ? o.closing || 0 : undefined;
        if (!FX.drawRift(ctx, X, Y + 6, o.t, closing, this.rs)) { const s = FX.rift(o.tipo === 'portal' ? B.guardian.color : '#ff4a6a', Math.floor(o.t * 10)); ctx.drawImage(s, Math.round(X - s.width / 2), Math.round(Y - s.height + 6)); }
      }
    }
  };
  // lo que tiene altura (con los personajes, por profundidad): los cofres y el altar
  G.bqDrawObj = function (ctx, o, cx, cy) {
    const rt = this.realTime || 0, X = o.x - cx, Y = o.y - cy, C = o.tipo === 'cofreDim' ? K.VAULT : K.CHEST;
    if (o.tipo === 'cofre' || o.tipo === 'cofreDim') {
      if (!(C.img.complete && C.img.naturalWidth)) return;
      const big = o.tipo === 'cofre' ? 1.2 : 1, cv = FX.pixCell(C, 0, (this.rs * big) / C.k), s = (C.cell / C.k) * big;
      const op = o.abierto !== undefined ? (o.abierto += 1 / 60) : -1, u = o.prog > 0 ? Math.min(1, o.prog / (o.tipo === 'cofre' ? B.cofre.abrir : B.eventos.cofreDim.abrir)) : 0;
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
      // el núcleo: su imagen (tools/pack-bolas.py) con su resplandor naranja que late (más fuerte mientras lo defiendes);
      // al recibir un golpe, un destello blanco y un temblor; roto, se oscurece y se hunde; hecho, se desvanece en luz.
      // Encima, su barra de vida
      if (!nucOk()) return;
      const E = B.eventos.grieta, op = o.op, w = NUC.naturalWidth * E.escala, h = NUC.naturalHeight * E.escala;
      const fd = o.roto || o.hecho ? Math.max(0, 1 - (o.ft || 0) / (o.roto ? 0.9 : 1.6)) : 1, fl = (o.flash || 0) / 0.14;
      const sx = fl > 0 ? Math.sin(rt * 90) * 1.6 * fl : 0, sink = o.roto ? (o.ft || 0) * 10 : 0;
      const dx = X - w / 2 + sx, dy = Y - h * NUC_Y + sink;
      ctx.save(); ctx.imageSmoothingEnabled = true;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fd * (o.hecho ? 0.9 : (op.activa ? 0.5 : 0.32) + 0.14 * Math.sin(rt * (op.activa ? 6 : 3)));
      ctx.drawImage(bolaHalo(), X - w * 0.6, Y - h * 0.82, w * 1.2, h * 0.9);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fd;
      ctx.drawImage(NUC, dx, dy, w, h);
      if (fl > 0) { ctx.globalAlpha = 0.32 * fl * fd; ctx.drawImage(K.silOf(NUC, '#ffffff'), dx, dy, w, h); }
      if (o.roto) { ctx.globalAlpha = 0.55 * fd; ctx.drawImage(K.silOf(NUC, '#1a1418'), dx, dy, w, h); }
      if (o.hecho) { ctx.globalAlpha = 0.7 * Math.min(1, (o.ft || 0) * 2) * fd; ctx.drawImage(K.silOf(NUC, '#ffe8a8'), dx, dy, w, h); }
      ctx.restore();
      // (chispas que suben del cristal mientras aguanta)
      if (!o.roto && !o.hecho) for (let i = 0; i < 3; i++) { const u = (rt * 0.8 + i / 3) % 1; glint(ctx, Math.round(X + Math.sin(i * 2.3 + rt * 1.3) * 12), Math.round(Y - h * 0.45 - u * 30), Math.sin(u * Math.PI) * (op.activa ? 1 : 0.6), 2); }
      if (op.activa && !o.roto && !o.hecho) {
        const bw = 44, bx = Math.round(X - bw / 2), by = Math.round(dy - 8), k = o.vida / E.vida;
        ctx.fillStyle = '#120818'; ctx.fillRect(bx - 1, by - 1, bw + 2, 6);
        ctx.fillStyle = '#3a2a30'; ctx.fillRect(bx, by, bw, 4);
        ctx.fillStyle = k > 0.5 ? '#ffb02a' : k > 0.25 ? '#ff7a2a' : '#ff3a3a'; ctx.fillRect(bx, by, Math.round(bw * k), 4);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(bx, by, Math.round(bw * k), 1);
      }
    } else if (o.tipo === 'altar') {
      // el altar: un pedestal de piedra con la bola que se juega flotando encima, cada vez más nítida
      const E = B.eventos.altar, k = clamp((o.op.prog || 0) / E.hold, 0, 1);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(X, Y + 1, 14, 5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#5a5068'; ctx.fillRect(Math.round(X - 12), Math.round(Y - 6), 24, 6);
      ctx.fillStyle = '#7a7090'; ctx.fillRect(Math.round(X - 12), Math.round(Y - 7), 24, 2);
      ctx.fillStyle = '#6a6080'; ctx.fillRect(Math.round(X - 7), Math.round(Y - 20), 14, 14);
      ctx.fillStyle = '#8a80a4'; ctx.fillRect(Math.round(X - 7), Math.round(Y - 20), 14, 2);
      ctx.fillStyle = '#4a4058'; ctx.fillRect(Math.round(X - 9), Math.round(Y - 23), 18, 4);
      ctx.fillStyle = B.color; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(rt * 4); ctx.fillRect(Math.round(X - 2), Math.round(Y - 16), 4, 6);
      ctx.restore();
      if (!o.hecho) {
        const by = Y - 36 + Math.sin(rt * 2.4) * 2;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.6 * k; ctx.drawImage(bolaHalo(), X - 16, by - 16, 32, 32); ctx.restore();
        drawBola(ctx, o.op.n || 1, X, by, 11, 0.3 + 0.7 * k);
        // (y un haz de luz del altar al cielo mientras se carga)
        if (k > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 * k; ctx.fillStyle = '#ffd27a'; ctx.fillRect(Math.round(X - 3), Math.round(Y - 140), 6, 118); ctx.restore(); }
      }
    }
  };
  // lo que va por el aire: los meteoritos que caen, el rayo de luz donde cae una bola y la bola que sube al recogerla
  G.bqDrawAire = function (ctx, cx, cy) {
    const Q = this.bq; if (!Q) return;
    const P = this.P;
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
    for (const p of this.picks) if (p.type === 'bola' && !p.mag) this.drawArrow(ctx, p.x, p.y, B.color, cx, cy, null, true);
    if (!op || op.est !== 'on') return;
    const left = Math.ceil(this.bqLeft(op)) + 's';
    for (const o of Q.objs) {
      if (o.op !== op || o.gone || o.tipo === 'crater' || o.tipo === 'grieta' || o.roto || o.hecho) continue; // (la de la grieta, en su núcleo)
      if (o.tipo === 'cofre' && Math.hypot(this.P.x - o.x, this.P.y - o.y) > B.cofre.ver) continue;
      this.drawArrow(ctx, o.x, o.y - 16, o.tipo === 'nucleo' ? '#ff8a3a' : o.tipo === 'cofreDim' ? B.guardian.color : B.color, cx, cy, left, false);
    }
  };
  // una bola en el suelo (pick 'bola'): su halo (drawPicks ya suma luz) y su dibujo, que sube y baja, con su sombra
  G.bqPickHalo = function (ctx, p, cx, cy) {
    const bob = Math.round(Math.sin(p.t * 4 + p.x) * 2), X = p.x - cx, Y = p.y - cy - 8 + bob, pu = 0.5 + 0.5 * Math.sin(p.t * 4), R = 18 * (0.95 + 0.3 * pu);
    ctx.globalAlpha = 0.55 + 0.35 * pu; ctx.drawImage(bolaHalo(), X - R, Y - R, R * 2, R * 2);
  };
  G.bqPick = function (ctx, p, cx, cy) {
    const W = 14, b2 = Math.round(Math.sin(p.t * 4 + p.x) * 2), X = p.x - cx, Y = p.y - cy - 8 + b2;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(p.x - cx, p.y - cy + 2, W * 0.4 - b2 * 0.5, W * 0.14, 0, 0, TAU); ctx.fill();
    drawBola(ctx, p.n, X, Y, W);
    const g = (p.t + (Math.abs(p.x) % 5) * 0.31) % 1.3;
    if (g < 0.3) glint(ctx, Math.round(X + W * 0.3), Math.round(Y - W * 0.3), Math.sin((g / 0.3) * Math.PI), 3);
  };
})();
