/* Anime Survivor — Shenlong, el jefe final: cinco ataques más y el aspecto de todos los suyos.
   - Los cinco (13-12-2026, a petición de Sergio: «añade estos ataques para Shenlong», con formas geométricas, círculos,
     líneas, ondas, partículas y efectos de colores, verde esmeralda y dorado). Se suman a los de su batalla
     (finalPattern en js/game.js): contra ti, en la ronda suave de la búsqueda de las bolas de dragón (etapa 2:
     SS.BUSQUEDA.ronda.pats, js/data/bolas.js) y en su lucha de la etapa 3 (y del Desafío semanal), desde el segundo
     SH.from de ella, cada vez más fuertes (f, de 0 a 1):
     - onda: la Onda del Dragón. Un círculo verde que se abre desde él, con huecos por donde esquivarlo (marcados con
       estrellas doradas; y, desde f = 0,5, otro detrás);
     - rayo: el Rayo Celestial. Carga la luz en la boca, avisa en el suelo y dispara un haz verde en línea recta hacia ti
       que se alarga, atraviesa y desaparece (desde f = 0,6, un segundo, apuntado otra vez);
     - esferas: Siete Esferas. Las siete bolas de dragón (las imágenes de Sergio, assets/pickups/bolas/; a petición,
       13-12-2026 a mediodía: «que use las bolas del dragón que te adjunté») salen de su pecho con un fogonazo dorado, se
       abren en corro a su alrededor (las de detrás, tapadas por él), se unen en una estrella de siete puntas y salen
       disparadas hacia ti, una detrás de otra, girando y con su estela; al darte, estallan en un destello dorado;
     - relampago: el Relámpago Divino. Columnas de luz verde que caen del cielo a tu alrededor (avisan en el suelo; la
       primera, donde estás) y dejan un círculo de energía;
     - torbellino: el Torbellino del Dragón. Un remolino verde que gira a su alrededor y se abre, con tornados de hojas
       de jade y oro que lo recorren: dentro, te hace daño cada poco, y cerca te arrastra hacia él.
   - Su aspecto (16-12-2026, Sergio: «rediseña también los de Shenron, pero estos deben de ser EXCLUSIVOS suyos; que el
     ataque en el que usa las bolas de dragón las siga usando, pero con una mejor animación»): sus ataques llevan efectos
     de pixelfx que no usa ningún otro jefe (SS.JEFES_FX.shenlong y sus aspectos «shl-…», en js/data/jefes-fx.js; los
     hornea js/pfx.js con su verde y su dorado), también los de finalPattern (sus estrellas, sus gemas de jade, sus
     cristales, la lluvia de estrellas, su aliento de relámpagos, su embestida y su mordisco). Mientras un aspecto no está
     horneado, ese ataque se ve como antes (dibujado con código).
   - Los muros (17-12-2026, Sergio: «todos los ataques, absolutamente todos, deben chocar contra las paredes»): sus
     ataques chocan con las mesetas como los de los demás jefes (libre, hasta y poliVista en js/game.js). Como vuela, lo
     que sale de él por encima de una meseta no choca con esa, sino con la siguiente. Su onda y su torbellino no te dan a
     través de un muro (y la onda se ve cortada en ellos); su rayo se corta en el muro, con su choque; las siete esferas
     chocan con el primer muro que encuentran; los relámpagos (y la lluvia de estrellas de finalPattern) solo caen donde
     él ve. Su embestida y su mordisco no cambian: es su cuerpo, que vuela.
   Lo que está en marcha va en this.sh (shTick lo mueve, desde updateFinal, y lo dibujan shDrawSuelo, con los avisos del
   suelo, y shDrawAire, encima de los personajes). Daño: dm (el de sus ataques en ese momento × tu vida máxima: ver
   finalPattern) × dmg de cada uno; vienen de él (src: Shenlong, para hurtPlayer: tu armadura cuenta menos). */
(function () {
  'use strict';
  const SS = window.SS, K = SS.GAME_KIT;
  if (!SS.Game || !K || !K.FINAL_FIGHT) return;
  const { rand, clamp, TAU, glint } = K;
  const G = SS.Game.prototype;
  // los números de cada ataque (de cada par, el valor con f = 0 y con f = 1)
  //  - onda: v velocidad (px/s), max hasta dónde llega (px), w su grosor, huecos cuántos y hueco su medio ancho (rad);
  //  - rayo: len su largo, w su ancho, crece lo que tarda en alargarse y dura lo que se queda (s);
  //  - esferas: n, r el radio de su corro, giro lo que giran antes de salir (s), v su velocidad, cada la pausa entre una
  //    y otra, rb el radio de cada una (para tocarte); sale lo que tardan en salir de su pecho y abrirse en corro (s,
  //    cada una ap s después de la anterior), estrella lo que dura su estrella de siete puntas antes de la primera y k
  //    su tamaño (× los 14 px de su imagen);
  //  - relampago: n cuántos, r el radio de cada impacto, dist a cuánto de ti caen (el primero, donde estás);
  //  - torbellino: r su radio, crece lo que tarda en abrirse, dura lo que gira, tick cada cuánto hace daño dentro y tira
  //    lo que te arrastra (px/s) hasta a hasta × r; tornados, cuántos tornados de hojas lo recorren; mueve, a qué parte
  //    de su velocidad se sigue moviendo mientras gira (el torbellino va con él). (18-12-2026, Sergio: «el ataque de
  //    torbellino de Shenlong haz que tenga menos rango, que ahora mismo es prácticamente imposible de esquivar»: antes,
  //    r [150, 215], tira [25, 50] hasta a 1,5 × r, y él a toda velocidad: en el Juicio Final, más rápido que tú, no se
  //    podía salir. Luego, «cuando Shenlong está usando el ataque se puede mover»: que se mueva, pero más despacio que tú)
  const SH = {
    from: { onda: 0, esferas: 10, rayo: 25, relampago: 40, torbellino: 70 },
    col: { verde: '#22d06a', fuerte: '#0e9a4c', borde: '#06381f', claro: '#dcffe6', oro: '#ffcc33', rgb: '34,208,106' },
    onda: { v: [150, 230], max: 460, w: 14, huecos: 3, hueco: [0.21, 0.14], dmg: 0.8 },
    rayo: { len: 640, w: [20, 30], crece: 0.14, dura: 0.38, dmg: 1.2 },
    esferas: { n: 7, r: 48, giro: [1.6, 1.25], v: [165, 245], cada: [0.16, 0.1], rb: 8, dmg: 0.55, sale: 0.4, ap: 0.08, estrella: 0.5, k: 1.35 },
    relampago: { n: [4, 9], r: [30, 36], dist: [40, 150], dmg: 0.9 },
    torbellino: { r: [95, 125], crece: 0.7, dura: [2.2, 3.2], tick: 0.5, tira: [10, 20], hasta: 1.25, mueve: 0.35, aviso: 0.6, dmg: 0.45, tornados: 5 },
    // Los cuatro del Juicio Final (18-12-2026; solo en su lucha de la etapa 3, desde el segundo f3 de ella; ver
    // js/juicio.js). Su daño, puro (sin tipos ni defensas):
    //  - cruz: la Cruz de Jade. Rayos en cruz desde él hasta el borde de la arena (n; desde el segundo ocho, ocho), uno
    //    de ellos hacia ti; w su ancho;
    //  - senda: la Senda del Dragón. Estalla por donde acabas de pasar (n puntos de tu camino, de hace edad s, a paso px
    //    uno de otro y lejos de donde estás; r el radio de cada uno, aviso lo que tardan): no vuelvas sobre tus pasos;
    //  - presion: la Presión del Dragón. Ruge y te aplasta: dura s a k × tu velocidad y sin dash;
    //  - abanico: el Abanico Celestial. n rayos finos (w) que barren un cuarto de la arena (arco rad), uno cada cada s,
    //    desde un lado de ti hasta el otro, tras su aviso.
    f3: { cruz: 0, senda: 60, presion: 90, abanico: 120 },
    cruz: { n: 4, ocho: 30, w: [20, 26], dmg: 1 },
    senda: { n: 9, r: 24, paso: 28, edad: [0.3, 2.4], lejos: 26, aviso: 0.8, dmg: 0.9 },
    presion: { dura: 4, k: 0.6 },
    abanico: { n: 16, arco: Math.PI / 2, cada: 0.06, w: 12, aviso: 0.9, dmg: 0.7 },
  };
  Object.assign(K.FINAL_FIGHT.from, SH.from);
  K.FINAL_FIGHT.f3 = SH.f3; // (los del Juicio Final: solo en la etapa 3, ver updateFinal en js/game.js)
  const L = (r, f) => r[0] + (r[1] - r[0]) * f;
  const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, u = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1); return Math.hypot(px - ax - dx * u, py - ay - dy * u); };
  const angDist = (a, b) => { let d = (a - b) % TAU; if (d < 0) d += TAU; return Math.min(d, TAU - d); };
  const MOUTH = (K.FINAL_BOSS && K.FINAL_BOSS.mouth) || 90, PECHO = (K.FINAL_BOSS && K.FINAL_BOSS.body) || 70;
  const easeOut = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  // las siete bolas de dragón (Siete Esferas: la i-ésima, la de i + 1 estrellas)
  const BOLA = [];
  if (SS.bolaImg) for (let n = 1; n <= 7; n++) { BOLA[n] = new Image(); BOLA[n].src = SS.bolaImg(n); }

  // ---------- Sus aspectos (pixelfx: SS.JEFES_FX.shenlong, js/data/jefes-fx.js; horneados por js/pfx.js) ----------
  const FXS = (SS.JEFES_FX && SS.JEFES_FX.shenlong) || {}, AS = (SS.JEFES_FX && SS.JEFES_FX.aspectos) || {};
  const asp = (k) => AS[FXS[k]] || {};
  const CL = {};
  // el clip del aspecto del papel k, si ya está horneado entero; si no (aún no, o se vació para dejar memoria), lo pide
  // y null: se dibuja como antes
  function ve(k) {
    const A = AS[FXS[k]]; if (!A || !SS.PFX) return null;
    const c = CL[k] || (CL[k] = SS.PFX.pre(A));
    if (SS.PFX.listo(c)) return c;
    SS.PFX.pre(A);
    return null;
  }
  // que se vayan horneando todos (al llegar: su cinemática del minuto 30 y la de la etapa 3; js/game.js y js/bolas.js)
  G.shPre = function () { for (const k in FXS) ve(k); };
  // dibuja el clip c (del papel k) en su instante t en (x, y) de la pantalla; o: esc (× la suya), ang, flip, alpha...
  function pinta(g, ctx, k, c, t, x, y, o) {
    const A = asp(k);
    return SS.PFX.draw(ctx, c, t, x, y, Object.assign({ ancla: A.ancla, rs: g.rs, tramo: A.tramo }, o, { esc: (A.esc || 1) * ((o && o.esc) || 1) }));
  }
  // Un efecto suelto (el papel k) en (x, y) del mundo, en this.sh. o: z (a esa altura), t0 (su instante al empezar; < 0,
  // empieza más tarde), dura (lo que dura, si se repite o se corta antes; si no, lo suyo), sigue (otro al que sigue, con
  // dx, dy), esc, ang, flip, alpha, entra (lo que tarda en aparecer), funde (lo que tarda en irse al final), capa
  // ('suelo': debajo de los personajes; si no, encima). Sin su aspecto horneado, nada (null)
  G.shVe = function (k, x, y, o) {
    const c = ve(k); if (!c) return null;
    o = o || {};
    const v = { k: 've', p: k, c, x, y, t: o.t0 || 0, dura: o.dura || (c.loop ? 1 : c.dur), o };
    (this.sh || (this.sh = [])).push(v);
    return v;
  };
  function dibujaVe(g, ctx, s, cx, cy) {
    if (s.t < 0) return;
    const o = s.o, fu = o.funde === undefined ? (s.c.loop || o.dura ? 0.3 : 0) : o.funde;
    let al = o.alpha === undefined ? 1 : o.alpha;
    if (fu > 0 && s.t > s.dura - fu) al *= clamp((s.dura - s.t) / fu, 0, 1);
    if (o.entra && s.t < o.entra) al *= s.t / o.entra;
    pinta(g, ctx, s.p, s.c, s.t, s.x - cx, s.y - (o.z || 0) - cy, { esc: o.esc, ang: o.ang, flip: o.flip, alpha: al });
  }
  // Sus disparos (finalShot en js/game.js: q.ve, el papel de su aspecto: sus estrellas, sus gemas de jade, sus
  // cristales). Sin el aspecto horneado, false: el orbe de siempre (drawEProj)
  G.shDisparo = function (g, ctx, q, cx, cy) {
    const c = ve(q.ve); if (!c) return false;
    const fr = q.fr || (q.fr = Math.random() * 3);
    pinta(g, ctx, q.ve, c, (q.t || 0) + fr, q.x - cx, q.y - cy, {});
    return true;
  };
  // Lo que acompaña a sus ataques de finalPattern (js/game.js), con su aspecto:
  //  - el fogonazo de su boca al lanzar las estrellas y las gemas (esc: su tamaño);
  G.shConjuro = function (e, esc) { this.shVe('conjuro', e.x, e.y, { z: MOUTH - 26, esc: esc || 0.7 }); };
  //  - el sol que gira en su pecho mientras dura la espiral (dura s);
  G.shSol = function (e, dura) { this.shVe('espiralSol', e.x, e.y, { z: PECHO, sigue: e, dura, esc: 0.9, entra: 0.2, funde: 0.4, alpha: 0.85 }); };
  //  - cada estrella de la lluvia: cae del cielo en sus últimos 0,4 s de aviso (tt: lo que falta) y estalla al llegar
  //    (true si se ve así; si no, el anillo de siempre);
  G.shEstrellaCae = function (x, y, r, tt) {
    if (!ve('lluvia') || !ve('lluviaCae')) return false;
    (this.sh || (this.sh = [])).push({ k: 'cae', x, y, r, t: 0, at: tt, dx: rand(-0.6, 0.6) });
    return true;
  };
  //  - su aliento: la carga verde en la boca mientras avisa (w s) y el relámpago encadenado hacia (x2, y2) (true si se
  //    ve así; si no, el rayo de siempre, addFx);
  G.shAliento = function (e, sx, sy, x2, y2, bw, w, i) {
    if (!ve('aliento')) return false;
    if (!i) this.shVe('carga', sx, sy, { z: MOUTH * 0.55, dura: w + 0.1, esc: 0.8, entra: 0.15, funde: 0.12 });
    (this.sh || (this.sh = [])).push({ k: 'aliento', x: sx, y: sy, x2, y2, w: bw, t: 0, at: w });
    return true;
  };
  //  - su embestida: un destello dorado al salir y, al pararse, el golpe contra el suelo (polvo y piedras doradas);
  G.shEmbiste = function (e) { this.shVe('conjuro', e.x, e.y, { z: 30, esc: 1.2 }); };
  G.shFinEmbestida = function (e) { this.shVe('embestida', e.x, e.y + 2, { capa: 'suelo' }); };
  //  - su mordisco: un estallido dorado entre sus fauces y tú.
  G.shMordisco = function (e) {
    const P = this.P, a = Math.atan2(P.y - e.y, P.x - e.x), d = Math.min(60, Math.hypot(P.x - e.x, P.y - e.y));
    this.shVe('mordisco', e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, { z: 10, flip: Math.cos(a) < 0, esc: 1.1 });
  };

  // un ataque (desde finalPattern): pat, e (Shenlong), f, dm (el daño) y w (lo que dura el aviso del suelo)
  G.shPat = function (e, pat, f, dm, w) {
    const P = this.P, C = SH.col, sh = this.sh || (this.sh = []);
    switch (pat) {
      case 'onda': {
        const O = SH.onda, n = f >= 0.5 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const g0 = Math.random() * TAU, huecos = [];
          for (let k = 0; k < O.huecos; k++) huecos.push(g0 + (k * TAU) / O.huecos);
          sh.push({ k: 'onda', x: e.x, y: e.y, r: 20, v: L(O.v, f), hw: L(O.hueco, f), huecos, dm: dm * O.dmg, t: -i * 0.55, hit: false, V: i ? sh[sh.length - 1].V : this.poliVista(e.x, e.y, O.max + 20) });
        }
        // (el aro dorado que se abre en el suelo bajo él; sin su aspecto, el anillo de siempre)
        if (!this.shVe('onda', e.x, e.y, { capa: 'suelo', esc: 1.3 })) this.addFx({ type: 'ring', x: e.x, y: e.y - 8, r0: 10, r1: 60, c: C.verde, w: 3, life: 0.4 });
        SS.Audio && SS.Audio.sfx('onda');
        break;
      }
      case 'rayo': {
        const O = SH.rayo, n = f >= 0.6 ? 2 : 1, bw = L(O.w, f);
        e.hold = true;
        const fire = (i) => {
          const sx = e.x, sy = e.y, a = Math.atan2(P.y - sy, P.x - sx), k = this.libre(sx, sy, sx + Math.cos(a) * O.len, sy + Math.sin(a) * O.len), x2 = sx + Math.cos(a) * O.len * k, y2 = sy + Math.sin(a) * O.len * k;
          // (la luz que carga en la boca mientras avisa)
          this.shVe('carga', sx, sy, { z: MOUTH * 0.55, dura: w + 0.1, esc: 0.9, entra: 0.15, funde: 0.12 });
          this.tele.push({ type: 'line', x: sx, y: sy, x2, y2, w: bw, t: w, tMax: w, col: C.verde, onEnd: () => {
            if (i === n - 1) e.hold = false;
            sh.push({ k: 'rayo', e, x: sx, y: sy, x2, y2, w: bw, dm: dm * O.dmg, t: 0, hit: false, muro: k < 1 });
            this.cam.shake = Math.max(this.cam.shake, 5);
            SS.Audio && SS.Audio.sfx('boom');
          } });
        };
        fire(0);
        if (n > 1) this.tele.push({ type: 'timer', ataque: true, t: w + 0.5, tMax: 0, onEnd: () => fire(1) });
        break;
      }
      case 'esferas': {
        const O = SH.esferas, a0 = Math.random() * TAU, bs = [];
        for (let i = 0; i < O.n; i++) bs.push({ a: a0 + (i * TAU) / O.n, st: 0, x: e.x, y: e.y, z: 56, vx: 0, vy: 0, t: 0, tr: [] });
        sh.push({ k: 'esferas', e, bs, t: 0, giro: L(O.giro, f), v: L(O.v, f), cada: L(O.cada, f), dm: dm * O.dmg, sale: 0 });
        // (el fogonazo dorado de su pecho, de donde salen)
        this.shVe('esferas', e.x, e.y, { z: PECHO, sigue: e, dura: 0.9, esc: 1.15, funde: 0.5 });
        SS.Audio && SS.Audio.sfx('reunion');
        break;
      }
      case 'relampago': {
        const O = SH.relampago, n = Math.round(L(O.n, f)), r = L(O.r, f), golpe = asp('relampago').golpe || 0;
        for (let i = 0; i < n; i++) {
          // (17-12-2026: solo donde él ve; detrás de un muro, delante del muro)
          const a = Math.random() * TAU, dd = i ? rand(O.dist[0], O.dist[1]) : 0, c = this.hasta(e.x, e.y, P.x + Math.cos(a) * dd, P.y + Math.sin(a) * dd * 0.8), x = c.x, y = c.y, tt = w + i * 0.12;
          // (la columna de luz que cae del cielo: su fogonazo, justo al golpear)
          const col = this.shVe('relampago', x, y, { t0: Math.min(0, golpe - tt), esc: r / 30 });
          this.tele.push({ type: 'circle', x, y, r, t: tt, tMax: tt, col: C.verde, onEnd: () => {
            if (P.hp > 0 && Math.hypot(P.x - x, P.y - y) < r + 4 && this.vista(x, y, P.x, P.y)) this.hurtPlayer(dm * O.dmg, this.finalBoss);
            // (y mientras se ve el trueno, sigue dando: quedaDano en js/game.js, 18-12-2026)
            if (this.quedaDano) this.quedaDano(x, y, r, dm * O.dmg, 0.32, this.finalBoss);
            sh.push({ k: 'trueno', x, y, r, t: 0, seed: Math.random() * 1000, col: !!col });
            this.addFx({ type: 'ring', x, y: y - 2, r0: 4, r1: r + 14, c: C.verde, w: 3, life: 0.4 });
            this.cam.shake = Math.max(this.cam.shake, 3);
            SS.Audio && SS.Audio.sfx('trueno');
          } });
        }
        break;
      }
      case 'torbellino': {
        const O = SH.torbellino;
        sh.push({ k: 'torb', e, x: e.x, y: e.y, R: L(O.r, f), dura: L(O.dura, f), tira: L(O.tira, f), dm: dm * O.dmg, t: 0, tk: 0, r: 0, a0: Math.random() * TAU });
        SS.Audio && SS.Audio.sfx('rumble');
        break;
      }
      // ---- los del Juicio Final (js/juicio.js) ----
      case 'cruz': {
        // rayos en cruz hasta el borde de la arena, uno hacia ti (con el aviso de cada uno en el suelo); se queda quieto
        const O = SH.cruz, n = e.t >= O.ocho ? 8 : O.n, a0 = Math.atan2(P.y - e.y, P.x - e.x), bw = L(O.w, f), sx = e.x, sy = e.y;
        e.hold = true;
        this.shVe('carga', sx, sy, { z: MOUTH * 0.55, dura: w + 0.1, esc: 1.1, entra: 0.15, funde: 0.12 });
        for (let i = 0; i < n; i++) {
          const a = a0 + (i * TAU) / n, Lb = this.jzBorde ? this.jzBorde(sx, sy, a) : SH.rayo.len;
          const k = this.libre(sx, sy, sx + Math.cos(a) * Lb, sy + Math.sin(a) * Lb), x2 = sx + Math.cos(a) * Lb * k, y2 = sy + Math.sin(a) * Lb * k;
          this.tele.push({ type: 'line', x: sx, y: sy, x2, y2, w: bw, t: w, tMax: w, col: C.verde, onEnd: () => {
            if (!i) { e.hold = false; this.cam.shake = Math.max(this.cam.shake, 6); SS.Audio && SS.Audio.sfx('boom'); }
            sh.push({ k: 'rayo', e, x: sx, y: sy, x2, y2, w: bw, dm: dm * O.dmg, t: 0, hit: false, muro: k < 1 });
          } });
        }
        break;
      }
      case 'senda': {
        // estalla por donde acabas de pasar (tu rastro, que guarda js/juicio.js); quieto, donde estás
        const O = SH.senda, pts = this.jzRastro ? this.jzRastro(O) : [];
        if (!pts.length) pts.push([P.x, P.y]);
        pts.forEach(([x, y], i) => {
          const tt = O.aviso + i * 0.05;
          this.tele.push({ type: 'circle', x, y, r: O.r, t: tt, tMax: tt, col: C.oro, onEnd: () => {
            this.explodeAt(x, y, O.r, dm * O.dmg, true, this.finalBoss, 0.3);
            if (!this.shVe('lluviaCae', x, y, { z: -6, esc: O.r / 30 })) this.addFx({ type: 'ring', x, y: y - 4, r0: 4, r1: O.r + 10, c: C.oro, w: 3, life: 0.35 });
          } });
        });
        this.shConjuro(e, 0.9);
        SS.Audio && SS.Audio.sfx('cast');
        break;
      }
      case 'presion': {
        // ruge y te aplasta: un rato más lento y sin dash (lo lleva js/juicio.js: jzPresion)
        if (this.jzPresion) this.jzPresion(SH.presion);
        this.shVe('conjuro', e.x, e.y, { z: MOUTH - 26, esc: 1.4 });
        for (let i = 0; i < 3; i++) this.addFx({ type: 'ring', x: P.x, y: P.y - 12, r0: 90 - i * 22, r1: 8, c: i % 2 ? C.oro : C.verde, w: 3 - i * 0.6, life: 0.45 + i * 0.12 });
        this.cam.shake = Math.max(this.cam.shake, 7);
        SS.Audio && SS.Audio.sfx('roar');
        break;
      }
      case 'abanico': {
        // n rayos finos que barren un cuarto de la arena, de un lado de ti al otro; se queda quieto mientras
        const O = SH.abanico, a0 = Math.atan2(P.y - e.y, P.x - e.x), s0 = Math.random() < 0.5 ? -1 : 1, sx = e.x, sy = e.y, av = Math.max(w, O.aviso);
        e.hold = true;
        this.shVe('carga', sx, sy, { z: MOUTH * 0.55, dura: av + O.n * O.cada, esc: 1, entra: 0.15, funde: 0.2 });
        for (let i = 0; i < O.n; i++) {
          const a = a0 + s0 * (i / (O.n - 1) - 0.5) * O.arco, Lb = this.jzBorde ? this.jzBorde(sx, sy, a) : SH.rayo.len;
          const k = this.libre(sx, sy, sx + Math.cos(a) * Lb, sy + Math.sin(a) * Lb), x2 = sx + Math.cos(a) * Lb * k, y2 = sy + Math.sin(a) * Lb * k, tt = av + i * O.cada;
          this.tele.push({ type: 'line', x: sx, y: sy, x2, y2, w: O.w, t: tt, tMax: tt, col: C.verde, onEnd: () => {
            if (i === O.n - 1) e.hold = false;
            sh.push({ k: 'rayo', e, x: sx, y: sy, x2, y2, w: O.w, dm: dm * O.dmg, t: 0, hit: false, muro: k < 1 });
            if (!(i % 4)) { this.cam.shake = Math.max(this.cam.shake, 3); SS.Audio && SS.Audio.sfx('swoosh'); }
          } });
        }
        break;
      }
    }
  };

  // lo que está en marcha: lo mueve y mira si te da (desde updateFinal)
  G.shTick = function (dt) {
    const sh = this.sh; if (!sh || !sh.length) return;
    const P = this.P, alive = P.hp > 0;
    for (let i = sh.length - 1; i >= 0; i--) {
      const s = sh[i]; s.t += dt;
      let fin = false;
      if (s.k === 've') {
        if (s.o.sigue) { s.x = s.o.sigue.x + (s.o.dx || 0); s.y = s.o.sigue.y + (s.o.dy || 0); }
        fin = s.t >= s.dura;
      } else if (s.k === 'onda') {
        if (s.t < 0) continue;
        s.r += s.v * dt;
        const dp = Math.hypot(P.x - s.x, P.y - s.y);
        if (alive && !s.hit && Math.abs(dp - s.r) < SH.onda.w / 2 + (P.r || 8)) {
          const a = Math.atan2(P.y - s.y, P.x - s.x);
          if (!s.huecos.some((g) => angDist(a, g) < s.hw) && this.libre(s.x, s.y, P.x, P.y) >= 1) { s.hit = true; this.hurtPlayer(s.dm, this.finalBoss); }
        }
        fin = s.r >= SH.onda.max;
      } else if (s.k === 'rayo') {
        const O = SH.rayo;
        // (al llegar al muro que lo corta, su choque)
        if (s.muro && !s.choca && s.t >= O.crece) { s.choca = true; this.choque(s.x2, s.y2 - 16, SH.col.verde); }
        if (alive && !s.hit && s.t <= O.crece + O.dura) {
          const k = Math.min(1, s.t / O.crece), x2 = s.x + (s.x2 - s.x) * k, y2 = s.y + (s.y2 - s.y) * k;
          if (segDist(P.x, P.y, s.x, s.y, x2, y2) < s.w / 2 + 4) { s.hit = true; this.hurtPlayer(s.dm, this.finalBoss); }
        }
        fin = s.t >= O.crece + O.dura + 0.22;
      } else if (s.k === 'esferas') {
        const e = s.e, O = SH.esferas;
        let quedan = 0;
        for (let j = 0; j < s.bs.length; j++) {
          const b = s.bs[j];
          if (b.st === 2) continue;
          quedan++;
          if (b.st === 0) {
            // girando a su alrededor (salen de su pecho una detrás de otra y se abren en corro)
            b.a += dt * 3.2;
            const k = easeOut((s.t - j * O.ap) / O.sale), r = O.r * k;
            b.x = e.x + Math.cos(b.a) * r; b.y = e.y + Math.sin(b.a) * r * 0.55; b.z = PECHO + (56 - PECHO) * k + Math.sin(s.t * 5 + j) * 2.5 * k;
            if (s.t >= s.giro + j * s.cada) {
              b.st = 1; b.t = 0; b.z0 = b.z;
              const a = Math.atan2(P.y - b.y, P.x - b.x); b.vx = Math.cos(a) * s.v; b.vy = Math.sin(a) * s.v;
              if (!j) SS.Audio && SS.Audio.sfx('swoosh');
            }
          } else {
            const bx = b.x, by = b.y;
            b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z = b.z0 + (14 - b.z0) * Math.min(1, b.t / 0.35);
            // (17-12-2026: choca con un muro; el que tiene debajo al salir, si sale de encima de una meseta, no cuenta)
            const W = this.world, era = b.fuera;
            if (!b.fuera && !W.solidAt(b.x, b.y)) b.fuera = true;
            if (era && (Math.abs(b.x - bx) + Math.abs(b.y - by) > 4 ? W.rayClip(bx, by, b.x, b.y) < 1 : W.solidAt(b.x, b.y))) {
              b.st = 2; this.choque(b.x, b.y - b.z, SH.col.oro);
              if (!this.shVe('esferaDa', b.x, b.y, { z: b.z - 30, esc: 0.5 })) this.addFx({ type: 'ring', x: b.x, y: b.y - b.z, r0: 2, r1: 12, c: SH.col.oro, w: 2, life: 0.2 });
              continue;
            }
            // (su estela: por dónde ha pasado)
            b.tr.unshift({ x: b.x, y: b.y - b.z }); if (b.tr.length > 12) b.tr.length = 12;
            if (alive && Math.hypot(P.x - b.x, P.y - b.y) < O.rb + (P.r || 8)) {
              b.st = 2; this.hurtPlayer(s.dm, this.finalBoss);
              if (!this.shVe('esferaDa', b.x, b.y, { z: b.z - 30, esc: 0.75 })) this.addFx({ type: 'ring', x: b.x, y: b.y - b.z, r0: 2, r1: 16, c: SH.col.oro, w: 2, life: 0.25 });
            } else if (b.t > 3.2) { b.st = 2; this.shVe('esferaDa', b.x, b.y, { z: b.z - 30, esc: 0.4 }); }
          }
        }
        fin = !quedan;
      } else if (s.k === 'trueno') {
        fin = s.t >= 0.32;
      } else if (s.k === 'cae') {
        // la estrella de la lluvia: al llegar, su destello
        if (!s.boom && s.t >= s.at) { s.boom = true; this.shVe('lluviaCae', s.x, s.y, { z: -6, esc: s.r / 30 }); }
        fin = s.boom;
      } else if (s.k === 'aliento') {
        const A = asp('aliento');
        fin = s.t >= s.at - (A.golpe || 0) + (A.corte || 1);
      } else if (s.k === 'torb') {
        const O = SH.torbellino, e = s.e, on = s.t >= O.aviso, end = O.aviso + O.crece + s.dura;
        s.x = e.x; s.y = e.y;
        s.r = on ? s.R * clamp((s.t - O.aviso) / O.crece, 0.15, 1) * (s.t > end ? Math.max(0, 1 - (s.t - end) / 0.4) : 1) : 0;
        if (alive && on && s.t <= end && this.libre(s.x, s.y, P.x, P.y) >= 1) { // (no a través de un muro)
          const dx = s.x - P.x, dy = s.y - P.y, dp = Math.hypot(dx, dy) || 1;
          if (dp < s.r && (s.tk -= dt) <= 0) { s.tk = O.tick; this.hurtPlayer(s.dm, this.finalBoss); }
          if (dp < s.R * O.hasta && dp > 12) this.world.move(P, (dx / dp) * s.tira * dt, (dy / dp) * s.tira * dt);
        }
        fin = s.t >= end + 0.4;
        if (s.t > end) s.suelta = true; // (deshaciéndose: él, ya a toda velocidad; ver shTorbK)
      }
      if (fin) sh.splice(i, 1);
    }
  };

  // a qué parte de su velocidad se mueve Shenlong (e): con su torbellino girando, SH.torbellino.mueve; si no, 1
  // (updateFinal en js/game.js)
  G.shTorbK = function (e) {
    const sh = this.sh; if (!sh) return 1;
    for (const s of sh) if (s.k === 'torb' && s.e === e && !s.suelta) return SH.torbellino.mueve;
    return 1;
  };

  // --- dibujo ---
  // (con su color tal cual, no sumando luz: sobre los suelos claros, como el mármol de la Arena Final, la luz sumada se
  // quedaba en blanco. Un borde verde oscuro lo separa de cualquier suelo)
  // un arco: su borde oscuro, el verde y un filo claro (sin borde, si suave)
  function arcoLuz(ctx, x, y, r, a0, a1, w, a, col, suave) {
    const C = SH.col;
    ctx.lineCap = 'round';
    if (!suave) { ctx.globalAlpha = a * 0.6; ctx.strokeStyle = C.borde; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke(); }
    ctx.globalAlpha = a * 0.9; ctx.strokeStyle = col || C.verde; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
    ctx.globalAlpha = a; ctx.strokeStyle = C.claro; ctx.lineWidth = Math.max(1, w * 0.3); ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
  }
  // una línea así (de a a b)
  function lineaLuz(ctx, pts, w, a) {
    const C = SH.col;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [ww, al, c] of [[w * 1.9, 0.2, C.verde], [w + 3, 0.6, C.borde], [w, 0.92, C.verde], [w * 0.4, 1, C.claro]]) {
      ctx.globalAlpha = al * a; ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    }
  }
  // una bola de dragón (la de i + 1 estrellas) con su halo que late (verde y, si brilla, dorado: br de 0 a 1), del
  // tamaño k (1: 14 px de bola) y girada rot; sin su imagen, una esfera dorada
  function esfera(ctx, x, y, rt, i, a, k, br, rot) {
    const C = SH.col, p = 0.9 + 0.1 * Math.sin(rt * 9 + i), im = BOLA[i + 1];
    k = k || 1; br = br || 0;
    ctx.globalAlpha = 0.35 * a; ctx.fillStyle = C.verde; ctx.beginPath(); ctx.arc(x, y, 12 * p * k, 0, TAU); ctx.fill();
    if (br > 0) { ctx.globalAlpha = 0.45 * a * br; ctx.fillStyle = C.oro; ctx.beginPath(); ctx.arc(x, y, (11 + 5 * br) * p * k, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = a; ctx.fillStyle = C.borde; ctx.beginPath(); ctx.arc(x, y, 8 * k, 0, TAU); ctx.fill();
    if (im && im.complete && im.naturalWidth) {
      // (la imagen trae la bola en 66 de sus 72 px: 14 px de bola)
      const D = 14 * k * 72 / 66, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
      if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, -D / 2, -D / 2, D, D); ctx.restore(); } else ctx.drawImage(im, x - D / 2, y - D / 2, D, D);
      ctx.imageSmoothingEnabled = sm;
    } else {
      const g = ctx.createRadialGradient(x - 1.5, y - 1.5, 0, x, y, 6.5 * k);
      g.addColorStop(0, '#fff6c0'); g.addColorStop(0.5, C.oro); g.addColorStop(1, '#c98a00');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 6.5 * k, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = a; ctx.strokeStyle = br > 0.5 ? C.oro : C.verde; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9.5 * p * k, 0, TAU); ctx.stroke();
    // (el destello blanco justo antes de salir)
    if (br > 0.8) { ctx.globalAlpha = a * (br - 0.8) * 4; ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(x, y, 7 * k, 0, TAU); ctx.fill(); }
  }
  // Siete Esferas, sus bolas: las que giran detrás de él (detras: true, con lo del suelo, que él las tapa) o las demás
  // (las de delante y las que vuelan)
  function dibujaEsferas(g, ctx, s, cx, cy, detras) {
    const O = SH.esferas, e = s.e, rt = g.realTime || 0, C = SH.col;
    s.bs.forEach((b, i) => {
      if (b.st === 2) return;
      const atras = b.st === 0 && Math.sin(b.a) < 0;
      if (atras !== detras) return;
      const ap = b.st === 0 ? clamp((s.t - i * O.ap) / 0.12, 0, 1) : 1; if (ap <= 0) return;
      const X = b.x - cx, Y = b.y - b.z - cy;
      // (las de detrás, más pequeñas y apagadas; antes de salir, cada una brilla en dorado)
      const k = SH.esferas.k * (b.st === 0 ? 1 + 0.12 * Math.sin(b.a) : 1.05), al = ap * (atras ? 0.8 : 1);
      const br = b.st === 0 ? clamp((s.t - (s.giro + i * s.cada - 0.35)) / 0.35, 0, 1) : Math.max(0, 1 - b.t * 3);
      if (b.st === 1) {
        // la estela: las bolas fantasma por donde ha pasado, cada vez más tenues, y una cola dorada
        const tr = b.tr;
        if (tr.length > 1) {
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          for (const [ww, c, aa] of [[13, C.verde, 0.22], [7, C.oro, 0.5], [2.5, '#fffbe8', 0.7]]) {
            ctx.globalAlpha = aa; ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(tr[0].x - cx, tr[0].y - cy);
            for (let q = 1; q < tr.length; q++) ctx.lineTo(tr[q].x - cx, tr[q].y - cy);
            ctx.stroke();
          }
          for (let q = tr.length - 1; q >= 3; q -= 3) esfera(ctx, tr[q].x - cx, tr[q].y - cy, rt, i, 0.3 * (1 - q / tr.length), k * 0.9, 0, 0);
          // (chispas doradas que suelta)
          for (let q = 0; q < 4; q++) {
            const u = ((rt * 3 + q * 0.27 + i * 0.13) % 1), P = tr[Math.min(tr.length - 1, Math.floor(u * tr.length))];
            const px = Math.round(P.x - cx + Math.sin(q * 5 + rt * 20) * 5), py = Math.round(P.y - cy + Math.cos(q * 7 + rt * 17) * 5 + u * 6);
            ctx.globalAlpha = 1 - u; ctx.fillStyle = C.borde; ctx.fillRect(px - 1, py - 1, 3, 3); ctx.fillStyle = C.oro; ctx.fillRect(px, py, 1, 1);
          }
        }
      }
      esfera(ctx, X, Y, rt, i, al, k, br, b.st === 1 ? b.t * 9 : 0);
      const gk = (rt * 3 + i * 0.37) % 1;
      if (gk < 0.3 && !atras) glint(ctx, Math.round(X + 4), Math.round(Y - 5), Math.sin((gk / 0.3) * Math.PI), 1);
    });
  }
  // Siete Esferas, su estrella: con las siete en corro, cada una unida a la tercera siguiente (una estrella de siete
  // puntas, dorada) que se enciende antes de que salga la primera; y el aro del corro
  function dibujaEstrella(g, ctx, s, cx, cy) {
    const O = SH.esferas, e = s.e, C = SH.col, rt = g.realTime || 0, bs = s.bs;
    const enCorro = bs.filter((b) => b.st === 0).length;
    if (!enCorro) return;
    const kAp = clamp((s.t - O.ap * (O.n - 1)) / O.sale, 0, 1);
    ctx.globalAlpha = 0.5 * kAp; ctx.strokeStyle = C.oro; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(e.x - cx, e.y - 56 - cy, O.r, O.r * 0.55, 0, 0, TAU); ctx.stroke();
    const k = clamp((s.t - (s.giro - O.estrella)) / (O.estrella * 0.6), 0, 1) * (enCorro / O.n);
    if (k <= 0) return;
    ctx.lineCap = 'round';
    for (const [ww, c, aa] of [[5, C.verde, 0.3], [2.5, C.oro, 0.85], [1, '#fffbe8', 0.9]]) {
      ctx.globalAlpha = aa * k * (0.85 + 0.15 * Math.sin(rt * 18)); ctx.strokeStyle = c; ctx.lineWidth = ww; ctx.beginPath();
      for (let i = 0; i < bs.length; i++) {
        const j = (i + 3) % bs.length, a = bs[i], b = bs[j]; if (a.st !== 0 || b.st !== 0 || s.t < Math.max(i, j) * O.ap + 0.15) continue;
        ctx.moveTo(a.x - cx, a.y - a.z - cy); ctx.lineTo(b.x - cx, b.y - b.z - cy);
      }
      ctx.stroke();
    }
  }
  // lo del suelo: las ondas, los torbellinos, sus efectos del suelo y las esferas que giran detrás de él (con los avisos
  // del suelo, debajo de los personajes)
  G.shDrawSuelo = function (ctx, cx, cy) {
    const sh = this.sh; if (!sh || !sh.length || this.inRift) return;
    const rt = this.realTime || 0, C = SH.col, borde = ve('ondaBorde');
    ctx.save();
    for (const s of sh) {
      if (s.k === 've') { if (s.o.capa === 'suelo') dibujaVe(this, ctx, s, cx, cy); continue; }
      if (s.k === 'esferas') { dibujaEsferas(this, ctx, s, cx, cy, true); continue; }
      if (s.k === 'onda' && s.t >= 0) {
        // la onda: su frente (cortado por los huecos) y dos ecos detrás, cada vez más tenues (y, desde el 17-12-2026,
        // cortada por los muros: s.V)
        if (s.V) { ctx.save(); ctx.beginPath(); ctx.moveTo(s.V[0] - cx, s.V[1] - cy); for (let i = 2; i < s.V.length; i += 2) ctx.lineTo(s.V[i] - cx, s.V[i + 1] - cy); ctx.closePath(); ctx.clip(); }
        const X = s.x - cx, Y = s.y - cy, fa = Math.max(0, 1 - s.r / SH.onda.max) * 0.6 + 0.4, hw = s.hw;
        const hs = s.huecos.map((g) => ((g % TAU) + TAU) % TAU).sort((a, b) => a - b);
        for (let e = 2; e >= 0; e--) {
          const r = s.r - e * 13; if (r <= 4) continue;
          const a = fa * (e ? 0.55 / e : 1), w = e ? 3 : SH.onda.w * 0.55;
          for (let k = 0; k < hs.length; k++) {
            const a0 = hs[k] + hw, a1 = (k + 1 < hs.length ? hs[k + 1] : hs[0] + TAU) - hw;
            if (a1 > a0) arcoLuz(ctx, X, Y, r, a0, a1, w, a, e ? C.fuerte : C.verde, e > 0);
          }
        }
        // (los bordes de los huecos: estrellas doradas que giran; sin su aspecto, puntos dorados)
        for (const g of hs) for (const sg of [-1, 1]) {
          const a = g + sg * hw, px = X + Math.cos(a) * s.r, py = Y + Math.sin(a) * s.r;
          if (borde) { pinta(this, ctx, 'ondaBorde', borde, rt + g, px, py, { esc: 0.8, alpha: fa }); ctx.globalAlpha = 1; continue; }
          ctx.globalAlpha = fa; ctx.fillStyle = C.borde; ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fill();
          ctx.fillStyle = C.oro; ctx.beginPath(); ctx.arc(px, py, 2.8, 0, TAU); ctx.fill();
        }
        ctx.globalAlpha = 1; if (s.V) ctx.restore();
      } else if (s.k === 'torb') {
        const O = SH.torbellino, X = s.x - cx, Y = s.y - cy;
        if (s.t < O.aviso) {
          // el aviso: un círculo de trazos que late donde va a llegar
          const k = s.t / O.aviso;
          ctx.globalAlpha = 0.15 + 0.15 * k; ctx.fillStyle = C.verde; ctx.beginPath(); ctx.arc(X, Y, s.R, 0, TAU); ctx.fill();
          ctx.globalAlpha = 0.6 + 0.3 * Math.sin(rt * 20); ctx.strokeStyle = C.borde; ctx.lineWidth = 2.5; ctx.setLineDash([8, 8]); ctx.lineDashOffset = -rt * 40;
          ctx.beginPath(); ctx.arc(X, Y, s.R, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
          continue;
        }
        if (s.r <= 1) continue;
        // el remolino: un disco verde tenue, brazos curvos que giran (arcos a varios radios, desfasados) y su borde
        const r = s.r, rot = rt * 5;
        const g = ctx.createRadialGradient(X, Y, r * 0.1, X, Y, r);
        g.addColorStop(0, 'rgba(' + C.rgb + ',0.08)'); g.addColorStop(0.75, 'rgba(' + C.rgb + ',0.2)'); g.addColorStop(1, 'rgba(' + C.rgb + ',0.32)');
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill();
        for (let arm = 0; arm < 4; arm++) {
          for (let j = 1; j <= 5; j++) {
            const rr = r * (j / 5.4), a0 = rot + (arm * TAU) / 4 + j * 0.42;
            arcoLuz(ctx, X, Y, rr, a0, a0 + 0.9 - j * 0.08, 2 + j * 0.4, 0.55 + 0.08 * j, arm % 2 ? C.fuerte : C.verde, true);
          }
        }
        arcoLuz(ctx, X, Y, r, 0, TAU, 3, 0.85);
        // (chispas doradas que giran por dentro; con los tornados de hojas, menos)
        const nt = ve('torbellino') ? 6 : 12;
        for (let i = 0; i < nt; i++) {
          const a = rot * 1.3 + i * 0.53 * (12 / nt), rr = r * (0.25 + ((i * 37) % 70) / 100), px = Math.round(X + Math.cos(a) * rr), py = Math.round(Y + Math.sin(a) * rr);
          ctx.globalAlpha = 0.9; ctx.fillStyle = C.borde; ctx.fillRect(px - 2, py - 2, 4, 4); ctx.fillStyle = C.oro; ctx.fillRect(px - 1, py - 1, 2, 2);
        }
      }
    }
    ctx.restore();
  };
  // lo de encima: los rayos, las esferas, los relámpagos, la lluvia de estrellas, el aliento, los tornados de hojas del
  // torbellino y sus demás efectos
  G.shDrawAire = function (ctx, cx, cy) {
    const sh = this.sh; if (!sh || !sh.length || this.inRift) return;
    const rt = this.realTime || 0, C = SH.col;
    ctx.save();
    for (const s of sh) {
      if (s.k === 've') { if (s.o.capa !== 'suelo') dibujaVe(this, ctx, s, cx, cy); continue; }
      if (s.k === 'rayo') {
        // sale de su boca hacia donde estabas: se alarga, se queda y se apaga (cada vez más fino)
        const O = SH.rayo, k = Math.min(1, s.t / O.crece), off = s.t > O.crece + O.dura ? Math.max(0, 1 - (s.t - O.crece - O.dura) / 0.22) : 1;
        const x0 = s.x - cx, y0 = s.y - MOUTH * 0.55 - cy, x1 = s.x - cx + (s.x2 - s.x) * k, y1 = s.y - 16 - cy + (s.y2 - s.y) * k;
        const c = ve('rayo');
        if (c) {
          // (su haz de luz, estirado hasta la punta, del grosor del rayo)
          const L2 = Math.hypot(x1 - x0, y1 - y0);
          if (L2 > 2) pinta(this, ctx, 'rayo', c, s.t, x0, y0, { ang: Math.atan2(y1 - y0, x1 - x0), largo: L2, esc: (s.w / 25) * (0.5 + 0.5 * off), alpha: off });
          continue;
        }
        const w = s.w * (0.35 + 0.65 * off) * (1 + 0.08 * Math.sin(rt * 40));
        lineaLuz(ctx, [[x0, y0], [x1, y1]], w, off);
        // (chispas doradas a lo largo)
        for (let i = 0; i < 10; i++) {
          const u = (i / 10 + rt * 2.5) % 1; if (u > k) continue;
          const px = Math.round(x0 + (x1 - x0) * u + Math.sin(i * 7 + rt * 30) * w * 0.3), py = Math.round(y0 + (y1 - y0) * u);
          ctx.globalAlpha = off; ctx.fillStyle = C.borde; ctx.fillRect(px - 2, py - 2, 4, 4); ctx.fillStyle = C.oro; ctx.fillRect(px - 1, py - 1, 2, 2);
        }
        // (y un destello en la punta)
        ctx.globalAlpha = off; ctx.fillStyle = C.claro; ctx.beginPath(); ctx.arc(x1, y1, w * 0.45, 0, TAU); ctx.fill();
      } else if (s.k === 'aliento') {
        // su relámpago encadenado, de su boca hacia donde estabas (empieza golpe s antes de dar)
        const c = ve('aliento'), A = asp('aliento'), tt = s.t - (s.at - (A.golpe || 0));
        if (!c || tt < 0) continue;
        const x0 = s.x - cx, y0 = s.y - MOUTH * 0.55 - cy, x1 = s.x2 - cx, y1 = s.y2 - 16 - cy, fu = 0.3, dur = A.corte || 1;
        pinta(this, ctx, 'aliento', c, tt, x0, y0, { ang: Math.atan2(y1 - y0, x1 - x0), largo: Math.hypot(x1 - x0, y1 - y0), esc: s.w / 20, alpha: tt > dur - fu ? clamp((dur - tt) / fu, 0, 1) : 1 });
      } else if (s.k === 'cae') {
        // la estrella de la lluvia, cayendo del cielo (en diagonal) en los últimos 0,4 s del aviso, con su estela
        const c = ve('lluvia'), u = 1 - (s.at - s.t) / 0.4;
        if (!c || u < 0 || s.boom) continue;
        const H = 230 * (1 - u), X = s.x - cx + s.dx * H, Y = s.y - cy - H - 6;
        ctx.lineCap = 'round';
        for (const [ww, col, aa] of [[7, C.oro, 0.25], [3, C.oro, 0.6], [1.2, '#fffbe8', 0.9]]) {
          ctx.globalAlpha = aa; ctx.strokeStyle = col; ctx.lineWidth = ww; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + s.dx * 60, Y - 60); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        pinta(this, ctx, 'lluvia', c, s.t, X, Y, { esc: 1.6 });
      } else if (s.k === 'esferas') {
        dibujaEstrella(this, ctx, s, cx, cy);
        dibujaEsferas(this, ctx, s, cx, cy, false);
      } else if (s.k === 'trueno') {
        // un rayo quebrado del cielo hasta el suelo, con un par de ramas, y un círculo de energía donde cae (con la
        // columna de luz, solo el círculo)
        const X = s.x - cx, Y = s.y - cy, a = 1 - s.t / 0.32, top = Y - 280;
        ctx.globalAlpha = 0.45 * a; ctx.fillStyle = C.verde; ctx.beginPath(); ctx.ellipse(X, Y, s.r, s.r * 0.6, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.8 * a; ctx.fillStyle = C.claro; ctx.beginPath(); ctx.ellipse(X, Y, s.r * 0.45, s.r * 0.27, 0, 0, TAU); ctx.fill();
        if (s.col) continue;
        let sd = s.seed; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
        const pts = [[X + (rnd() - 0.5) * 40, top]];
        for (let i = 1; i <= 9; i++) pts.push([X + (i < 9 ? (rnd() - 0.5) * 34 : 0), top + ((Y - top) * i) / 9]);
        lineaLuz(ctx, pts, 3.5, a);
        for (const k of [3, 6]) { const [bx, by] = pts[k], br = [[bx, by]]; for (let i = 1; i <= 3; i++) br.push([bx + (rnd() - 0.3) * 18 * i, by + i * 14]); lineaLuz(ctx, br, 1.6, a * 0.8); }
      } else if (s.k === 'torb') {
        // los tornados de hojas de jade y oro que recorren su borde, girando con él
        const c = ve('torbellino'), O = SH.torbellino;
        if (!c || s.r <= 1 || s.t < O.aviso) continue;
        const k = s.r / s.R, n = O.tornados, rot = s.a0 + s.t * 1.6;
        // (de atrás adelante: los de más arriba, antes)
        const L3 = [];
        for (let i = 0; i < n; i++) { const a = rot + (i * TAU) / n, rr = s.r * (i % 2 ? 0.45 : 0.72); L3.push({ x: s.x + Math.cos(a) * rr, y: s.y + Math.sin(a) * rr * 0.8, i }); }
        L3.sort((p, q) => p.y - q.y);
        for (const p of L3) pinta(this, ctx, 'torbellino', c, s.t + p.i * 0.37, p.x - cx, p.y - cy, { esc: 0.7 + 0.6 * k, alpha: Math.min(1, k * 1.5) });
      }
    }
    ctx.restore();
  };
})();
