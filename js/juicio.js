/* Anime Survivor — el Juicio Final: la lucha contra Shenlong de la etapa 3 de la búsqueda de las bolas de dragón (18-12-2026,
   Sergio, con la pelea de otro juego como referencia: «todo esto aplícalo para la pelea de la fase 3, tómalo como
   referencia que en mi juego sigue siendo Shenlong con sus ataques … inspírate en mi juego y en la pelea de mi Shenlong;
   si quieres puedes añadir alguno de los ataques que se explica aquí». Todo es de Shenlong: sus nombres y su aspecto).
   Sus números, en SS.BUSQUEDA.fase3.juicio (js/data/bolas.js); sus cuatro ataques nuevos (la Cruz de Jade, la Senda del
   Dragón, la Presión del Dragón y el Abanico Celestial), en js/shenron.js. Lo de aquí:
   - jzStart (al empezar la lucha, desde bqFase3Lucha en js/bolas.js): Shenlong toma un tipo al azar (la tabla de tipos,
     para tu daño: se ve junto a su nombre, en su barra) y empieza la cuenta.
   - jzTick (cada paso, desde updateFinal en js/game.js): lo que le llega de tu daño (e.def, cada vez menos: hitEnemy;
     golpearle no cura, como siempre), tu rastro (para la Senda), la Presión, las reliquias que te rompe (a los minutos
     rompe), las Escamas Doradas, el aviso de legendario y «no se huye»: si te alejas, o cada poco, desaparece y salta
     delante de ti tras su sello dorado (jzSalta; mientras, jzTick devuelve true y updateFinal no sigue). Si te alcanza
     así varias veces seguidas por alejarte, te sella la huida (jzSellaHuida).
   - jzToque: tocarle o su mordisco (en vez de ser mortales, como antes): un trozo de tu vida y te aparta; desde el minuto
     ko, mortal.
   - jzPuro: su daño es puro (hurtPlayer en js/game.js: sin tipos, esquiva, armadura, Arena Protectora, Gato del Destino
     ni volver a la vida).
   - jzHud (la línea del HUD, en bqHud), jzResult (para el resultado y el Ranking) y el dibujo: el sello y las escamas
     (jzDrawSuelo, jzDrawAire) y la Presión sobre el personaje. */
(function () {
  'use strict';
  const SS = window.SS, K = SS.GAME_KIT, B = SS.BUSQUEDA;
  if (!SS.Game || !K || !B || !B.fase3 || !B.fase3.juicio) return;
  const { rand, clamp, TAU } = K;
  const G = SS.Game.prototype, J = B.fase3.juicio, H = J.huida, E = J.escamas;
  // sus colores (los de Shenlong: el verde de jade y el oro)
  const C = { verde: '#22d06a', fuerte: '#0e9a4c', borde: '#06381f', claro: '#dcffe6', oro: '#ffcc33', oroC: '#fff0a8', oroO: '#a8741a' };
  const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const grande = () => (window.innerWidth || 0) >= 1100; // (el aviso en grande, como los de js/bolas.js)
  // la vida que quita un golpe que es «un trozo de tu vida» (el toque, las escamas): sin la dificultad, que hurtPlayer
  // multiplica (así, el 45 % es el 45 %; solo la Fragilidad lo sube)
  const trozo = (g, k) => g.P.hpMax * k / ((g.dif && g.dif.dmg) || 1);

  G.jzPuro = function () { return !!(this.jz && this.bq && this.bq.fase === 3); };

  // al empezar la lucha (endCine → bqFase3Lucha). En la partida de prueba con ?shenlong&juicio=N, ya en el minuto N
  G.jzStart = function () {
    const e = this.finalBoss; if (!e || !this.bq) return;
    const tipos = Object.keys(SS.TIPOS || {});
    e.tipos = tipos.length ? [tipos[Math.floor(Math.random() * tipos.length)]] : null;
    e.oculto = false; e.quieto = 0; e.alpha = 1;
    const t0 = this.pruebaShenlong && SS.PRUEBA_JUICIO ? SS.PRUEBA_JUICIO * 60 : 0;
    e.t = t0;
    e.def = 1 - Math.max(J.toma.min, J.toma.ini * Math.pow(J.toma.baja, t0 / 60));
    this.jz = { rastro: [], rT: 0, cada: H.cada, saltos: [], sello: null, presion: 0, presionK: 1, sellada: false, rotas: J.rompe.map((m) => m * 60 <= t0), carriles: [], legend: t0 >= J.legendario * 60 };
    this.stats.juicioDmg = 0;
    if (this.cfg.ui.bossBar) this.cfg.ui.bossBar(e);
  };

  // lo deprisa que te persigue en el segundo t de su lucha (× tu velocidad sin debilitar): vel, en línea recta
  G.jzVel = function (t) {
    const V = J.vel, m = t / 60;
    if (m <= V[0][0]) return V[0][1];
    for (let i = 1; i < V.length; i++) if (m <= V[i][0]) { const a = V[i - 1], b = V[i]; return a[1] + ((b[1] - a[1]) * (m - a[0])) / (b[0] - a[0]); }
    return V[V.length - 1][1];
  };

  // cada paso (updateFinal). d: a cuánto estás de él. true: está saltando delante de ti (updateFinal no sigue)
  G.jzTick = function (dt, e, d) {
    const Z = this.jz; if (!Z) return false;
    const P = this.P, m = e.t / 60;
    e.def = 1 - Math.max(J.toma.min, J.toma.ini * Math.pow(J.toma.baja, m));
    if (e.quieto > 0) e.quieto -= dt;
    // tu rastro: un punto cada 0,1 s, los de los últimos 3 s (la Senda del Dragón: jzRastro)
    if ((Z.rT -= dt) <= 0) { Z.rT = 0.1; Z.rastro.push({ x: P.x, y: P.y, t: this.time }); while (Z.rastro.length && this.time - Z.rastro[0].t > 3) Z.rastro.shift(); }
    // la Presión del Dragón (más lento) y, con ella o con la huida sellada, sin dash (su botón, vacío)
    if (Z.presion > 0) Z.presion -= dt;
    P.pesoK = Z.presion > 0 ? Z.presionK : 1;
    P.sinDash = Z.sellada || Z.presion > 0;
    const DS = P.sinDash && this.spWith('dash');
    if (DS) P.dashCd = Math.max(P.dashCd, Z.sellada ? DS.dash.cd : Z.presion);
    // las reliquias que te rompe, a sus minutos
    J.rompe.forEach((mm, i) => { if (!Z.rotas[i] && m >= mm) { Z.rotas[i] = true; this.jzRompe(); } });
    this.jzEscamas(dt, e, m);
    // legendario: aguantar J.legendario minutos; desde entonces (ko), su toque te deja KO
    if (!Z.legend && m >= J.legendario) {
      Z.legend = true;
      if (this.cfg.ui.fasePop) this.cfg.ui.fasePop('Juicio Final', '¡Legendario!', '#ffd84a');
      this.tele.push({ type: 'timer', t: 3, tMax: 0, onEnd: () => { if (this.P.hp > 0 && !this.over) this.banner('Ahora su toque te deja KO', '#ff5a7a', 2.6, grande()); } });
      SS.Audio && SS.Audio.sfx('epic');
    }
    // ¡no se huye!: su salto (desaparece, su sello dorado delante de ti y, al acabar, aparece ahí)
    const S0 = Z.sello;
    if (S0) {
      S0.t += dt;
      e.alpha = Math.max(0, 1 - S0.t / 0.15);
      if (S0.t < H.sello) return true;
      Z.sello = null; e.oculto = false; e.alpha = 1;
      e.x = S0.x; e.y = S0.y; e.cd = Math.max(e.cd || 0, 0.6); e.quieto = 0.3; e.look = 4;
      this.addFx({ type: 'smoke', x: e.x, y: e.y - 50, life: 0.6, size: 2.4 });
      if (!(this.shVe && this.shVe('embestida', e.x, e.y + 2, { capa: 'suelo' }))) this.addFx({ type: 'ring', x: e.x, y: e.y - 4, r0: 6, r1: H.r + 16, c: C.oro, w: 3, life: 0.4 });
      this.cam.shake = Math.max(this.cam.shake, 8);
      SS.Audio && SS.Audio.sfx('boom');
      if (Math.hypot(P.x - S0.x, P.y - S0.y) < H.r + (P.r || 6)) this.jzToque(e);
      if (S0.por) {
        Z.saltos.push(this.time); Z.saltos = Z.saltos.filter((t) => this.time - t <= H.ventana);
        if (Z.saltos.length >= H.veces) { Z.saltos = []; this.jzSellaHuida(); }
      }
      return false;
    }
    Z.cada -= dt;
    // (no mientras ataca, embiste, gira su espiral o su torbellino: el torbellino iría con él, ver shTorbK en js/shenron.js)
    const torb = this.shTorbK && this.shTorbK(e) < 1;
    if (P.hp > 0 && !e.act && !e.dash && !e.hold && !e.spiral && !torb && !(e.quieto > 0) && (d > H.lejos || Z.cada <= 0)) this.jzSalta(e, d > H.lejos);
    return !!Z.sello;
  };

  // Su salto (por: porque te has alejado): delante de ti, por donde vas (quieto, hacia el centro de la arena), dentro de
  // la arena. Se va con un fogonazo y su sello dorado avisa en el suelo
  G.jzSalta = function (e, por) {
    const Z = this.jz, P = this.P, W = this.world, o = W.origin || { x: P.x, y: P.y }, R = (W.bound || 400) - 30;
    let ux = this.moveX || 0, uy = this.moveY || 0, L = Math.hypot(ux, uy);
    if (L < 0.2) { ux = o.x - P.x; uy = o.y - P.y; L = Math.hypot(ux, uy); if (L < 1) { ux = 0; uy = -1; L = 1; } }
    let x = P.x + (ux / L) * H.delante, y = P.y + (uy / L) * H.delante;
    const dx = x - o.x, dy = y - o.y, dd = Math.hypot(dx, dy);
    if (W.round && dd > R) { x = o.x + (dx / dd) * R; y = o.y + (dy / dd) * R; }
    Z.sello = { x, y, t: 0, por };
    Z.cada = H.cada * rand(0.85, 1.15);
    e.oculto = true; e.act = null;
    this.addFx({ type: 'smoke', x: e.x, y: e.y - 60, life: 0.6, size: 2.4 });
    if (this.shVe) this.shVe('conjuro', e.x, e.y, { z: 60, esc: 1.2 });
    SS.Audio && SS.Audio.sfx('swoosh');
    if (por) this.num(P.x, P.y - 52, '¡No se huye!', C.oro, true);
  };

  // Tocarle (o su mordisco): toque de tu vida máxima (puro) y te aparta; tras él, un momento quieto. Desde su minuto ko,
  // mortal (como era siempre hasta el 18-12-2026)
  G.jzToque = function (e) {
    const P = this.P; if (P.inv > 0 || P.hp <= 0 || P.warp || this.over) return;
    if (e.t / 60 >= J.ko) { this.hurtPlayer(0, e, true); return; }
    const hp0 = P.hp;
    this.hurtPlayer(trozo(this, J.toque), e);
    if (!(P.hp < hp0) || P.hp <= 0) return;
    P.inv = Math.max(P.inv, 0.9);
    const dx = P.x - e.x, dy = P.y - e.y, L = Math.hypot(dx, dy) || 1, T = 0.2;
    P.dashT = T; P.dvx = (dx / L) * J.empuje / T; P.dvy = (dy / L) * J.empuje / T;
    e.quieto = J.quieto;
  };

  // te sella la huida (al alcanzarte varias veces seguidas por alejarte): sin dash el resto de la lucha; si no tienes dash
  // (o ya está sellado), una Lentitud más (como sus debilitamientos)
  G.jzSellaHuida = function () {
    const Z = this.jz, P = this.P, D = this.bq && this.bq.debil;
    for (let i = 0; i < 2; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 34 - i * 12, r1: 4, c: i ? C.verde : C.oro, w: 3 - i, life: 0.5 + i * 0.15 });
    if (this.spWith('dash') && !Z.sellada) { Z.sellada = true; this.banner('¡No se huye de Shenlong! · Sin dash', C.oro, 2.6, grande()); }
    else if (D) { D.lento++; this.recalc(); this.banner('¡No se huye de Shenlong! · Lentitud ' + D.lento, C.oro, 2.6, grande()); }
    SS.Audio && SS.Audio.sfx('lose');
  };

  // te rompe una de tus reliquias (al azar)
  G.jzRompe = function () {
    const P = this.P, ids = this.spIds(); if (!ids.length) return;
    const id = ids[Math.floor(Math.random() * ids.length)], Sp = SS.SPECIALS[id];
    if (P.special === id) P.special = P.extras && P.extras.length ? P.extras.shift() : null;
    else if (P.extras) { const j = P.extras.indexOf(id); if (j >= 0) P.extras.splice(j, 1); }
    this.specialChanged(null);
    this.addFx({ type: 'ring', x: P.x, y: P.y - 14, r0: 6, r1: 54, c: (Sp && Sp.color) || C.oro, w: 3, life: 0.5 });
    if (this.shVe) this.shVe('esferaDa', P.x, P.y, { z: 30, esc: 1 });
    this.banner('¡Shenlong rompe tu reliquia! · ' + (Sp ? Sp.name : ''), C.oro, 2.8, grande());
    this.cam.shake = Math.max(this.cam.shake, 5);
    SS.Audio && SS.Audio.sfx('lose');
  };

  // la Presión del Dragón (js/shenron.js): O.dura s a O.k × tu velocidad y sin dash
  G.jzPresion = function (O) {
    const Z = this.jz; if (!Z) return;
    Z.presion = O.dura; Z.presionK = O.k;
    this.num(this.P.x, this.P.y - 52, 'Presión del Dragón', C.oro, true);
  };

  // los puntos de tu rastro donde estalla la Senda del Dragón (O: SH.senda de js/shenron.js): los de hace edad s, del
  // más reciente al más viejo, a paso px uno de otro y lejos de donde estás ahora
  G.jzRastro = function (O) {
    const Z = this.jz, P = this.P, out = []; if (!Z) return out;
    for (let i = Z.rastro.length - 1; i >= 0 && out.length < O.n; i--) {
      const p = Z.rastro[i], age = this.time - p.t;
      if (age < O.edad[0] || age > O.edad[1]) continue;
      if (Math.hypot(p.x - P.x, p.y - P.y) < O.lejos + O.r) continue;
      if (out.some(([x, y]) => Math.hypot(x - p.x, y - p.y) < O.paso)) continue;
      out.push([p.x, p.y]);
    }
    return out;
  };

  // hasta dónde llega desde (sx, sy), en el ángulo a, el borde de la arena redonda (sus rayos de la Cruz y del Abanico)
  G.jzBorde = function (sx, sy, a) {
    const W = this.world, o = W.origin, R = W.bound;
    if (!W.round || !o || !R) return 640;
    const ux = Math.cos(a), uy = Math.sin(a), px = sx - o.x, py = sy - o.y, b = px * ux + py * uy, c = px * px + py * py - R * R, q = b * b - c;
    return q > 0 ? Math.max(60, -b + Math.sqrt(q)) : 640;
  };

  // ---------- las Escamas Doradas ----------
  // dónde está cada escama del carril L: [x, y] en el mundo
  function escamas(g, L) {
    const o = g.world.origin, c = L.c, out = [];
    for (let i = 0; i < c.grupos; i++) for (let j = 0; j < c.por; j++) {
      const a = L.a + (i * TAU) / c.grupos + (j - (c.por - 1) / 2) * c.sep;
      out.push([o.x + Math.cos(a) * L.R, o.y + Math.sin(a) * L.R]);
    }
    return out;
  }
  G.jzEscamas = function (dt, e, m) {
    const Z = this.jz, W = this.world, P = this.P; if (!W.round || !W.origin) return;
    E.carriles.forEach((c, i) => {
      if (Z.carriles[i] || m < c.min) return;
      Z.carriles[i] = { R: W.bound * c.r, a: Math.random() * TAU, t: 0, c };
      this.banner(i ? '¡Escamas Doradas! · Otro carril, al revés' : '¡Escamas Doradas!', C.oro, 2.4, grande());
      SS.Audio && SS.Audio.sfx('warn');
    });
    const o = W.origin, dp = Math.hypot(P.x - o.x, P.y - o.y) || 1, pr = P.r || 6;
    for (const L of Z.carriles) {
      if (!L) continue;
      L.t += dt; L.a += L.c.v * dt;
      if (L.t < E.entra || P.hp <= 0 || P.inv > 0 || P.warp || Math.abs(dp - L.R) > E.er + pr) continue;
      for (const [x, y] of escamas(this, L)) {
        if (Math.hypot(P.x - x, P.y - y) >= E.er + pr) continue;
        const hp0 = P.hp;
        this.hurtPlayer(trozo(this, E.golpe), e);
        this.addFx({ type: 'ring', x, y: y - 8, r0: 4, r1: 22, c: C.oro, w: 3, life: 0.3 });
        if (P.hp < hp0 && P.hp > 0) {
          // te saca del carril: hacia el lado en el que estabas
          const s = dp < L.R ? -1 : 1, T = 0.18;
          P.dashT = T; P.dvx = (((P.x - o.x) / dp) * s * E.empuje) / T; P.dvy = (((P.y - o.y) / dp) * s * E.empuje) / T;
        }
        break;
      }
    }
  };

  // ---------- el HUD, el resultado ----------
  // la línea de su Juicio Final, debajo de la de los debilitamientos (bqHud en js/bolas.js)
  G.jzHud = function () {
    const Z = this.jz, e = this.finalBoss; if (!Z || !e || !this.bq || this.bq.fase !== 3) return null;
    const out = ['Shenlong recibe ' + Math.max(1, Math.round((1 - (e.def || 0)) * 100)) + ' %'];
    const i = J.rompe.findIndex((mm, k) => !Z.rotas[k]);
    if (i >= 0 && this.spIds().length) out.push('Romperá una reliquia en ' + mmss(J.rompe[i] * 60 - e.t));
    if (Z.legend) out.push('¡Legendario!');
    return out.join(' · ');
  };
  // lo que se guarda: t, los segundos que aguantó en su Juicio Final; dmg, lo que le hizo en él; leg, si llegó a legendario
  G.jzResult = function () {
    const Z = this.jz, e = this.finalBoss; if (!Z || !e || !this.bq || this.bq.fase !== 3) return null;
    return { t: Math.floor(e.t), dmg: Math.round(this.stats.juicioDmg || 0), leg: !!Z.legend };
  };

  // ---------- dibujo ----------
  // una estrella de cuatro puntas (los bordes del sello)
  function estrella(ctx, x, y, r, a) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.38 : r, an = a + (i * Math.PI) / 4; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
    ctx.closePath(); ctx.fill();
  }
  // su sello dorado en el suelo (donde va a aparecer) y el carril de las escamas con sus sombras
  G.jzDrawSuelo = function (ctx, cx, cy) {
    const Z = this.jz; if (!Z || this.inRift) return;
    const rt = this.realTime || 0, W = this.world;
    ctx.save();
    const S0 = Z.sello;
    if (S0) {
      const k = clamp(S0.t / H.sello, 0, 1), X = S0.x - cx, Y = S0.y - cy, r = H.r;
      // relleno que se llena, dos aros que giran al revés y siete estrellas doradas (las siete bolas) por fuera; y un
      // aro que se cierra hasta él
      ctx.globalAlpha = 0.18 + 0.25 * k; ctx.fillStyle = C.oro; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.5 + 0.3 * k; ctx.fillStyle = C.oroC; ctx.beginPath(); ctx.arc(X, Y, r * k, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.7; ctx.strokeStyle = C.borde; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1; ctx.strokeStyle = C.oro; ctx.lineWidth = 2; ctx.setLineDash([10, 6]); ctx.lineDashOffset = -rt * 40;
      ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.stroke();
      ctx.strokeStyle = C.verde; ctx.lineDashOffset = rt * 50; ctx.beginPath(); ctx.arc(X, Y, r * 0.62, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.oro;
      for (let i = 0; i < 7; i++) { const a = rt * 1.6 + (i * TAU) / 7; estrella(ctx, X + Math.cos(a) * r, Y + Math.sin(a) * r, 5, rt * 4); }
      const rc = r + (1 - k) * 60;
      ctx.globalAlpha = 0.4 + 0.5 * k; ctx.strokeStyle = C.oroC; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, rc, 0, TAU); ctx.stroke();
    }
    if (W.round && W.origin) {
      const o = W.origin;
      for (const L of Z.carriles) {
        if (!L) continue;
        const ap = clamp(L.t / E.entra, 0, 1);
        // el carril: dos líneas finas doradas
        ctx.globalAlpha = 0.25 * ap; ctx.strokeStyle = C.oro; ctx.lineWidth = 1;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(o.x - cx, o.y - cy, L.R + s * (E.er + 2), 0, TAU); ctx.stroke(); }
        ctx.globalAlpha = 0.35 * ap; ctx.fillStyle = '#000';
        for (const [x, y] of escamas(this, L)) { ctx.beginPath(); ctx.ellipse(x - cx, y - cy + 2, E.er * 0.9, E.er * 0.35, 0, 0, TAU); ctx.fill(); }
      }
    }
    ctx.restore();
  };
  // las escamas (girando, un poco por encima del suelo) y la Presión del Dragón sobre el personaje
  G.jzDrawAire = function (ctx, cx, cy) {
    const Z = this.jz; if (!Z || this.inRift) return;
    const rt = this.realTime || 0, W = this.world, P = this.P;
    ctx.save();
    if (W.round && W.origin) {
      for (const L of Z.carriles) {
        if (!L) continue;
        const ap = clamp(L.t / E.entra, 0, 1), r = E.er, sg = L.c.v < 0 ? -1 : 1;
        escamas(this, L).forEach(([x, y], i) => {
          const X = Math.round(x - cx), Y = Math.round(y - cy - 7 - Math.sin(rt * 6 + i) * 1.5); if (X < -30 || Y < -30 || X > this.vw + 30 || Y > this.vh + 30) return;
          // una escama de dragón dorada que gira: su borde de jade oscuro, el oro, tres aspas claras y el centro verde
          ctx.globalAlpha = ap * (L.t < E.entra ? 0.6 : 1);
          ctx.fillStyle = C.borde; ctx.beginPath(); ctx.arc(X, Y, r + 1.5, 0, TAU); ctx.fill();
          ctx.fillStyle = C.oroO; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill();
          ctx.fillStyle = C.oro; ctx.beginPath(); ctx.arc(X - 1, Y - 1, r - 2, 0, TAU); ctx.fill();
          const a0 = sg * rt * 9 + i;
          ctx.fillStyle = C.oroC;
          for (let k = 0; k < 3; k++) {
            const a = a0 + (k * TAU) / 3;
            ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); ctx.lineTo(X + Math.cos(a + 0.55) * r * 0.75, Y + Math.sin(a + 0.55) * r * 0.75); ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = C.verde; ctx.beginPath(); ctx.arc(X, Y, 2.5, 0, TAU); ctx.fill();
          ctx.fillStyle = C.claro; ctx.fillRect(X - 1, Y - 1, 1, 1);
        });
      }
    }
    if (Z.presion > 0 && P.hp > 0) {
      // la Presión: un aro dorado que late a sus pies y flechas que bajan sobre su cabeza
      const X = P.x - cx, Y = P.y - cy, a = Math.min(1, Z.presion / 0.3);
      ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = C.oro; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(X, Y, 16 + Math.sin(rt * 10) * 2, 6, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = C.oro;
      for (let i = 0; i < 3; i++) {
        const u = (rt * 1.6 + i / 3) % 1, yy = Y - 62 + u * 26;
        ctx.globalAlpha = a * (1 - u) * 0.9;
        ctx.beginPath(); ctx.moveTo(X - 7, yy); ctx.lineTo(X, yy + 6); ctx.lineTo(X + 7, yy); ctx.lineTo(X + 7, yy + 3); ctx.lineTo(X, yy + 9); ctx.lineTo(X - 7, yy + 3); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  };
})();
