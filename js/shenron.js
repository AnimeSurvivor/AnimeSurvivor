/* Anime Survivor — cinco ataques más de Shenron, el jefe final (13-12-2026, a petición de Sergio: «añade estos ataques
   para Shenlong», con formas geométricas, círculos, líneas, ondas, partículas y efectos de colores, verde esmeralda y
   dorado, todo dibujado con código, sin imágenes). Se suman a los de su batalla (finalPattern en js/game.js): contra ti,
   en la ronda suave de la búsqueda de las bolas de dragón (etapa 2: SS.BUSQUEDA.ronda.pats, js/data/bolas.js) y en su
   lucha de la etapa 3 (y del Desafío semanal), desde el segundo SH.from de ella, cada vez más fuertes (f, de 0 a 1):
   - onda: la Onda del Dragón. Un círculo verde que se abre desde él, con huecos por donde esquivarlo (y, desde f = 0,5,
     otro detrás);
   - rayo: el Rayo Celestial. Avisa en el suelo y dispara un rayo verde en línea recta hacia ti que se alarga, atraviesa
     y desaparece (desde f = 0,6, un segundo, apuntado otra vez);
   - esferas: Siete Esferas. Las siete bolas de dragón (las imágenes de Sergio, assets/pickups/bolas/; a petición, 13-12-2026
     a mediodía: «que use las bolas del dragón que te adjunté») aparecen girando a su alrededor y salen disparadas hacia
     ti, una detrás de otra;
   - relampago: el Relámpago Divino. Rayos verdes que caen del cielo a tu alrededor (avisan en el suelo; el primero,
     donde estás) y dejan un círculo de energía;
   - torbellino: el Torbellino del Dragón. Un remolino verde que gira a su alrededor y se abre: dentro, te hace daño cada
     poco, y cerca te arrastra hacia él.
   Lo que está en marcha va en this.sh (shTick lo mueve, desde updateFinal, y lo dibujan shDrawSuelo, con los avisos del
   suelo, y shDrawAire, encima de los personajes). Daño: dm (el de sus ataques en ese momento × tu vida máxima: ver
   finalPattern) × dmg de cada uno; vienen de él (src: Shenron, para hurtPlayer: tu armadura cuenta menos). */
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
  //    y otra, rb el radio de cada una (para tocarte);
  //  - relampago: n cuántos, r el radio de cada impacto, dist a cuánto de ti caen (el primero, donde estás);
  //  - torbellino: r su radio, crece lo que tarda en abrirse, dura lo que gira, tick cada cuánto hace daño dentro y tira
  //    lo que te arrastra (px/s) hasta a 1,5 × r.
  const SH = {
    from: { onda: 0, esferas: 10, rayo: 25, relampago: 40, torbellino: 70 },
    col: { verde: '#22d06a', fuerte: '#0e9a4c', borde: '#06381f', claro: '#dcffe6', oro: '#ffcc33', rgb: '34,208,106' },
    onda: { v: [150, 230], max: 460, w: 14, huecos: 3, hueco: [0.21, 0.14], dmg: 0.8 },
    rayo: { len: 640, w: [20, 30], crece: 0.14, dura: 0.38, dmg: 1.2 },
    esferas: { n: 7, r: 44, giro: [1.3, 0.9], v: [165, 245], cada: [0.16, 0.1], rb: 7, dmg: 0.55 },
    relampago: { n: [4, 9], r: [30, 36], dist: [40, 150], dmg: 0.9 },
    torbellino: { r: [150, 215], crece: 0.7, dura: [2.2, 3.2], tick: 0.5, tira: [25, 50], aviso: 0.6, dmg: 0.45 },
  };
  Object.assign(K.FINAL_FIGHT.from, SH.from);
  const L = (r, f) => r[0] + (r[1] - r[0]) * f;
  const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, u = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1); return Math.hypot(px - ax - dx * u, py - ay - dy * u); };
  const angDist = (a, b) => { let d = (a - b) % TAU; if (d < 0) d += TAU; return Math.min(d, TAU - d); };
  const MOUTH = (K.FINAL_BOSS && K.FINAL_BOSS.mouth) || 90;
  // las siete bolas de dragón (Siete Esferas: la i-ésima, la de i + 1 estrellas)
  const BOLA = [];
  if (SS.bolaImg) for (let n = 1; n <= 7; n++) { BOLA[n] = new Image(); BOLA[n].src = SS.bolaImg(n); }

  // un ataque (desde finalPattern): pat, e (Shenron), f, dm (el daño) y w (lo que dura el aviso del suelo)
  G.shPat = function (e, pat, f, dm, w) {
    const P = this.P, C = SH.col, sh = this.sh || (this.sh = []);
    switch (pat) {
      case 'onda': {
        const O = SH.onda, n = f >= 0.5 ? 2 : 1;
        for (let i = 0; i < n; i++) {
          const g0 = Math.random() * TAU, huecos = [];
          for (let k = 0; k < O.huecos; k++) huecos.push(g0 + (k * TAU) / O.huecos);
          sh.push({ k: 'onda', x: e.x, y: e.y, r: 20, v: L(O.v, f), hw: L(O.hueco, f), huecos, dm: dm * O.dmg, t: -i * 0.55, hit: false });
        }
        this.addFx({ type: 'ring', x: e.x, y: e.y - 8, r0: 10, r1: 60, c: C.verde, w: 3, life: 0.4 });
        SS.Audio && SS.Audio.sfx('onda');
        break;
      }
      case 'rayo': {
        const O = SH.rayo, n = f >= 0.6 ? 2 : 1, bw = L(O.w, f);
        e.hold = true;
        const fire = (i) => {
          const sx = e.x, sy = e.y, a = Math.atan2(P.y - sy, P.x - sx), x2 = sx + Math.cos(a) * O.len, y2 = sy + Math.sin(a) * O.len;
          this.tele.push({ type: 'line', x: sx, y: sy, x2, y2, w: bw, t: w, tMax: w, col: C.verde, onEnd: () => {
            if (i === n - 1) e.hold = false;
            sh.push({ k: 'rayo', e, x: sx, y: sy, x2, y2, w: bw, dm: dm * O.dmg, t: 0, hit: false });
            this.cam.shake = Math.max(this.cam.shake, 5);
            SS.Audio && SS.Audio.sfx('boom');
          } });
        };
        fire(0);
        if (n > 1) this.tele.push({ type: 'timer', t: w + 0.5, tMax: 0, onEnd: () => fire(1) });
        break;
      }
      case 'esferas': {
        const O = SH.esferas, a0 = Math.random() * TAU, bs = [];
        for (let i = 0; i < O.n; i++) bs.push({ a: a0 + (i * TAU) / O.n, st: 0, x: e.x, y: e.y, z: 56, vx: 0, vy: 0, t: 0 });
        sh.push({ k: 'esferas', e, bs, t: 0, giro: L(O.giro, f), v: L(O.v, f), cada: L(O.cada, f), dm: dm * O.dmg, sale: 0 });
        break;
      }
      case 'relampago': {
        const O = SH.relampago, n = Math.round(L(O.n, f)), r = L(O.r, f);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * TAU, dd = i ? rand(O.dist[0], O.dist[1]) : 0, x = P.x + Math.cos(a) * dd, y = P.y + Math.sin(a) * dd * 0.8, tt = w + i * 0.12;
          this.tele.push({ type: 'circle', x, y, r, t: tt, tMax: tt, col: C.verde, onEnd: () => {
            if (P.hp > 0 && Math.hypot(P.x - x, P.y - y) < r + 4) this.hurtPlayer(dm * O.dmg, this.finalBoss);
            sh.push({ k: 'trueno', x, y, r, t: 0, seed: Math.random() * 1000 });
            this.addFx({ type: 'ring', x, y: y - 2, r0: 4, r1: r + 14, c: C.verde, w: 3, life: 0.4 });
            this.cam.shake = Math.max(this.cam.shake, 3);
            SS.Audio && SS.Audio.sfx('trueno');
          } });
        }
        break;
      }
      case 'torbellino': {
        const O = SH.torbellino;
        sh.push({ k: 'torb', e, x: e.x, y: e.y, R: L(O.r, f), dura: L(O.dura, f), tira: L(O.tira, f), dm: dm * O.dmg, t: 0, tk: 0, r: 0 });
        SS.Audio && SS.Audio.sfx('rumble');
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
      if (s.k === 'onda') {
        if (s.t < 0) continue;
        s.r += s.v * dt;
        const dp = Math.hypot(P.x - s.x, P.y - s.y);
        if (alive && !s.hit && Math.abs(dp - s.r) < SH.onda.w / 2 + (P.r || 8)) {
          const a = Math.atan2(P.y - s.y, P.x - s.x);
          if (!s.huecos.some((g) => angDist(a, g) < s.hw)) { s.hit = true; this.hurtPlayer(s.dm, this.finalBoss); }
        }
        fin = s.r >= SH.onda.max;
      } else if (s.k === 'rayo') {
        const O = SH.rayo;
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
            // girando a su alrededor (aparecen una detrás de otra)
            b.a += dt * 3.2;
            b.x = e.x + Math.cos(b.a) * O.r; b.y = e.y + Math.sin(b.a) * O.r * 0.55;
            if (s.t >= s.giro + j * s.cada) {
              b.st = 1; b.t = 0;
              const a = Math.atan2(P.y - b.y, P.x - b.x); b.vx = Math.cos(a) * s.v; b.vy = Math.sin(a) * s.v;
              if (!j) SS.Audio && SS.Audio.sfx('swoosh');
            }
          } else {
            b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z = 56 + (14 - 56) * Math.min(1, b.t / 0.35);
            if (alive && Math.hypot(P.x - b.x, P.y - b.y) < O.rb + (P.r || 8)) {
              b.st = 2; this.hurtPlayer(s.dm, this.finalBoss);
              this.addFx({ type: 'ring', x: b.x, y: b.y - b.z, r0: 2, r1: 16, c: SH.col.oro, w: 2, life: 0.25 });
            } else if (b.t > 3.2) b.st = 2;
          }
        }
        fin = !quedan;
      } else if (s.k === 'trueno') {
        fin = s.t >= 0.32;
      } else if (s.k === 'torb') {
        const O = SH.torbellino, e = s.e, on = s.t >= O.aviso, end = O.aviso + O.crece + s.dura;
        s.x = e.x; s.y = e.y;
        s.r = on ? s.R * clamp((s.t - O.aviso) / O.crece, 0.15, 1) * (s.t > end ? Math.max(0, 1 - (s.t - end) / 0.4) : 1) : 0;
        if (alive && on && s.t <= end) {
          const dx = s.x - P.x, dy = s.y - P.y, dp = Math.hypot(dx, dy) || 1;
          if (dp < s.r && (s.tk -= dt) <= 0) { s.tk = O.tick; this.hurtPlayer(s.dm, this.finalBoss); }
          if (dp < s.R * 1.5 && dp > 12) this.world.move(P, (dx / dp) * s.tira * dt, (dy / dp) * s.tira * dt);
        }
        fin = s.t >= end + 0.4;
      }
      if (fin) sh.splice(i, 1);
    }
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
  // una bola de dragón (la de i + 1 estrellas) con su halo verde que late; sin su imagen, una esfera dorada
  function esfera(ctx, x, y, rt, i, a) {
    const C = SH.col, p = 0.9 + 0.1 * Math.sin(rt * 9 + i), im = BOLA[i + 1];
    ctx.globalAlpha = 0.35 * a; ctx.fillStyle = C.verde; ctx.beginPath(); ctx.arc(x, y, 12 * p, 0, TAU); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = C.borde; ctx.beginPath(); ctx.arc(x, y, 8, 0, TAU); ctx.fill();
    if (im && im.complete && im.naturalWidth) {
      // (la imagen trae la bola en 66 de sus 72 px: 14 px de bola)
      const D = 14 * 72 / 66, sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(im, x - D / 2, y - D / 2, D, D); ctx.imageSmoothingEnabled = sm;
    } else {
      const g = ctx.createRadialGradient(x - 1.5, y - 1.5, 0, x, y, 6.5);
      g.addColorStop(0, '#fff6c0'); g.addColorStop(0.5, C.oro); g.addColorStop(1, '#c98a00');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 6.5, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = C.verde; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 9.5 * p, 0, TAU); ctx.stroke();
  }
  // lo del suelo: las ondas y los torbellinos (con los avisos del suelo, debajo de los personajes)
  G.shDrawSuelo = function (ctx, cx, cy) {
    const sh = this.sh; if (!sh || !sh.length || this.inRift) return;
    const rt = this.realTime || 0, C = SH.col;
    ctx.save();
    for (const s of sh) {
      if (s.k === 'onda' && s.t >= 0) {
        // la onda: su frente (cortado por los huecos) y dos ecos detrás, cada vez más tenues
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
        // (los bordes de los huecos, en dorado)
        for (const g of hs) for (const sg of [-1, 1]) {
          const a = g + sg * hw, px = X + Math.cos(a) * s.r, py = Y + Math.sin(a) * s.r;
          ctx.globalAlpha = fa; ctx.fillStyle = C.borde; ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fill();
          ctx.fillStyle = C.oro; ctx.beginPath(); ctx.arc(px, py, 2.8, 0, TAU); ctx.fill();
        }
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
        // (chispas doradas que giran por dentro)
        for (let i = 0; i < 12; i++) {
          const a = rot * 1.3 + i * 0.53, rr = r * (0.25 + ((i * 37) % 70) / 100), px = Math.round(X + Math.cos(a) * rr), py = Math.round(Y + Math.sin(a) * rr);
          ctx.globalAlpha = 0.9; ctx.fillStyle = C.borde; ctx.fillRect(px - 2, py - 2, 4, 4); ctx.fillStyle = C.oro; ctx.fillRect(px - 1, py - 1, 2, 2);
        }
      }
    }
    ctx.restore();
  };
  // lo de encima: los rayos, las esferas y los relámpagos
  G.shDrawAire = function (ctx, cx, cy) {
    const sh = this.sh; if (!sh || !sh.length || this.inRift) return;
    const rt = this.realTime || 0, C = SH.col;
    ctx.save();
    for (const s of sh) {
      if (s.k === 'rayo') {
        // sale de su boca hacia donde estabas: se alarga, se queda y se apaga (cada vez más fino)
        const O = SH.rayo, k = Math.min(1, s.t / O.crece), off = s.t > O.crece + O.dura ? Math.max(0, 1 - (s.t - O.crece - O.dura) / 0.22) : 1;
        const x0 = s.x - cx, y0 = s.y - MOUTH * 0.55 - cy, x1 = s.x - cx + (s.x2 - s.x) * k, y1 = s.y - 16 - cy + (s.y2 - s.y) * k, w = s.w * (0.35 + 0.65 * off) * (1 + 0.08 * Math.sin(rt * 40));
        lineaLuz(ctx, [[x0, y0], [x1, y1]], w, off);
        // (chispas doradas a lo largo)
        for (let i = 0; i < 10; i++) {
          const u = (i / 10 + rt * 2.5) % 1; if (u > k) continue;
          const px = Math.round(x0 + (x1 - x0) * u + Math.sin(i * 7 + rt * 30) * w * 0.3), py = Math.round(y0 + (y1 - y0) * u);
          ctx.globalAlpha = off; ctx.fillStyle = C.borde; ctx.fillRect(px - 2, py - 2, 4, 4); ctx.fillStyle = C.oro; ctx.fillRect(px - 1, py - 1, 2, 2);
        }
        // (y un destello en la punta)
        ctx.globalAlpha = off; ctx.fillStyle = C.claro; ctx.beginPath(); ctx.arc(x1, y1, w * 0.45, 0, TAU); ctx.fill();
      } else if (s.k === 'esferas') {
        const O = SH.esferas, e = s.e;
        // (mientras giran, el corro: un aro dorado tenue a su alrededor)
        if (s.bs.some((b) => b.st === 0)) { ctx.globalAlpha = 0.5; ctx.strokeStyle = C.oro; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(e.x - cx, e.y - 56 - cy, O.r, O.r * 0.55, 0, 0, TAU); ctx.stroke(); }
        s.bs.forEach((b, i) => {
          if (b.st === 2) return;
          // (al principio aparecen de una en una; al salir, con una estela verde)
          const ap = b.st === 0 ? clamp((s.t - i * 0.08) / 0.2, 0, 1) : 1; if (ap <= 0) return;
          const X = b.x - cx, Y = b.y - b.z - cy;
          if (b.st === 1) { const l = Math.hypot(b.vx, b.vy) || 1; ctx.lineCap = 'round'; ctx.globalAlpha = 0.5; ctx.strokeStyle = C.verde; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - (b.vx / l) * 22, Y - (b.vy / l) * 22); ctx.stroke(); }
          esfera(ctx, X, Y, rt, i, ap);
          const gk = (rt * 3 + i * 0.37) % 1;
          if (gk < 0.3) glint(ctx, Math.round(X + 4), Math.round(Y - 5), Math.sin((gk / 0.3) * Math.PI), 1);
        });
      } else if (s.k === 'trueno') {
        // un rayo quebrado del cielo hasta el suelo, con un par de ramas, y un círculo de energía donde cae
        const X = s.x - cx, Y = s.y - cy, a = 1 - s.t / 0.32, top = Y - 280;
        let sd = s.seed; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
        const pts = [[X + (rnd() - 0.5) * 40, top]];
        for (let i = 1; i <= 9; i++) pts.push([X + (i < 9 ? (rnd() - 0.5) * 34 : 0), top + ((Y - top) * i) / 9]);
        ctx.globalAlpha = 0.45 * a; ctx.fillStyle = C.verde; ctx.beginPath(); ctx.ellipse(X, Y, s.r, s.r * 0.6, 0, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.8 * a; ctx.fillStyle = C.claro; ctx.beginPath(); ctx.ellipse(X, Y, s.r * 0.45, s.r * 0.27, 0, 0, TAU); ctx.fill();
        lineaLuz(ctx, pts, 3.5, a);
        for (const k of [3, 6]) { const [bx, by] = pts[k], br = [[bx, by]]; for (let i = 1; i <= 3; i++) br.push([bx + (rnd() - 0.3) * 18 * i, by + i * 14]); lineaLuz(ctx, br, 1.6, a * 0.8); }
      }
    }
    ctx.restore();
  };
})();
