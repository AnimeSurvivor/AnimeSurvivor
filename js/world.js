/* Anime Survivor — mundo por sectores: el suelo y los objetos de los terrenos (los biomas que añade js/terrain.js), sus
   sombras, las nubes y las colisiones, también con el segundo nivel (las mesetas), y los charcos (agua, lava y
   electricidad: zoneAt, slowAt; sus brillos animados, drawZoneFx, se quitaron el mismo día, con el dibujo nuevo del
   suelo: en _retirado/terreno-procedural-antes-de-referencias/js/world.js). Los elementos pequeños y medianos se pueden
   romper (breakProp); los proyectiles chocan con las mesetas (solidAt). La aldea de
   Konoha en pixel art (bioma «konoha») y el suelo neutro «vacio» se quitaron el 02-12-2026 (en
   _retirado/limpieza-2026-12-02/js/world.js); los escenarios de pixel art de los demás territorios y de las grietas,
   antes, están en _retirado/terrenos/js/world.js. */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX;
  const { PBuf, hash2 } = PX;
  const T = 16, CT = 16, CP = T * CT, CELL = 32;
  // casillas del terreno (mesetas y charcos de cada sector, ver cells en js/terrain.js): de TC px, TN por lado de sector
  const TC = 4, TN = CP / TC;
  const WATER_SLOW = 0.55; // el agua frena (al personaje y a los enemigos) a este tanto de su velocidad
  const GCACHE = 30; // terreno ilustrado: sectores con el suelo ya pintado que se guardan (≈1 MB cada uno)
  const ckey = (i, j) => (i + 32768) * 65536 + (j + 32768);
  // la caja que para los ataques de un elemento del mapa (ver solidAt): la de los que tienen caja y no son planos ni se
  // rompen, con al menos TAPA_ANCHO px de ancho (los troncos, finos; como los de la grieta, D.refugio.ancho en
  // js/data/jefes-grieta.js); null en los demás
  const TAPA_ANCHO = 18;
  const tapaBox = (p, b) => {
    const d = p.def; if (!d || d.flat || d.brk) return null;
    if (b[2] - b[0] >= TAPA_ANCHO) return b;
    const m = (b[0] + b[2]) / 2; return [m - TAPA_ANCHO / 2, b[1], m + TAPA_ANCHO / 2, b[3]];
  };

  // Objetos del mapa: los elementos de cada terreno ilustrado («<escenario>_<id>»), que añade js/terrain.js. Por tipo: su
  // dibujo, sus cajas de colisión relativas a la base (para andar: los proyectiles no chocan con ellos, ver solidAt);
  // flat = bajo las entidades; sw = ancho de sombra; brk = rompible. (Los de pixel art de la aldea de Konoha se quitaron
  // el 02-12-2026)
  const PROPS = {};
  // (el estilo de mapas «Cristal», js/cristal.js, se quitó el 09-12-2026 con los mapas)
  const glassOn = () => false;
  // (un sector pintado antes de que llegara la imagen de su suelo, cv.temp: se vuelve a pintar; js/terrain.js)
  const styleOk = (cv) => !cv.temp;
  const sprCache = new Map();
  function propSprite(type) { let s = sprCache.get(type); if (!s) { s = PROPS[type].spr(); sprCache.set(type, s); } return s; }
  // la brisa de drawProp: franjas (hasta qué parte del alto, de arriba abajo, y cuánto de def.sway se corren) y su ritmo
  // (rad/s: una vuelta cada 2,8 s)
  const SWAY = [[0.4, 1], [0.7, 0.5], [1, 0]], SWAY_W = (2 * Math.PI) / 2.8;
  const shCache = new Map();
  function shadowFor(type) {
    const key = type;
    let s = shCache.get(key);
    if (s) return s;
    const def = PROPS[type], spr = propSprite(type);
    let w = def.sw || (def.box ? Math.max(...def.box.map((b) => b[2])) - Math.min(...def.box.map((b) => b[0])) + 8 : spr.width * 0.6);
    w = Math.max(8, Math.round(w)); const h = Math.max(3, Math.min(16, Math.round(w * 0.24)));
    // a la resolución del pixel art del suelo (PR px por px del juego); gw y gh: su tamaño en px del juego
    const P = new PBuf((w + 2) * PR, (h + 2) * PR); P.ellipse(((w + 2) * PR) / 2, ((h + 2) * PR) / 2, (w * PR) / 2, (h * PR) / 2, '#000000');
    s = P.canvas(); s.gw = w + 2; s.gh = h + 2; shCache.set(key, s); return s;
  }

  // ================= BIOMAS =================
  // Los terrenos ilustrados, cada uno con su nombre (SS.BIOMES[id], los que usan SS.TERRAINS y SS.FINAL_TERRAIN): los
  // añade js/terrain.js
  const BIOMES = {};
  // Pixel art del suelo de los terrenos (js/terrain.js): px del dibujo por px del juego (1 desde el 02-12-2026; antes, 2).
  // Las sombras y las nubes se hacen a esta resolución, con píxeles del mismo tamaño que los del suelo
  const PR = 1;

  // Nubes (sombras que cruzan el suelo), a la resolución del suelo (PR px por px del juego): se dibujan a 1 / PR
  const cloudCv = [];
  function cloudSprite(i) {
    if (cloudCv[i]) return cloudCv[i];
    const r = PX.rng(91 + i * 7), W = 150, H = 70, P = new PBuf(W * PR, H * PR);
    for (let k = 0; k < 7; k++) P.ellipse((30 + r() * 90) * PR, (22 + r() * 26) * PR, (16 + r() * 20) * PR, (10 + r() * 10) * PR, '#000000');
    return (cloudCv[i] = P.canvas());
  }

  // ================= MUNDO =================
  class World {
    // opts.origin: dónde se centra la zona de aparición de un terreno ilustrado (por defecto, donde empieza el
    // personaje); opts.bound: la mitad del lado de una arena cuadrada alrededor de ese origen (las grietas, con el origen
    // en (0, 0); hasta el 02-12-2026 era el radio de una arena redonda), en vez de la del bioma (el Coliseo Final trae la
    // suya)
    // (sin bioma, o con uno que no existe, salía el suelo neutro «vacio»: quitado el 02-12-2026)
    // Un bioma puede traer además (el Santuario Celestial, js/cielo.js, dibujado aparte de los demás): init(world), al
    // crear el mundo (el Santuario pone world.fly: por dónde vuela el jefe final); drawGround, en vez de pintar el suelo
    // por sectores (lo usaba el Santuario cuando era una ilustración); outside(world, x, y, m) y clamp(world, e, r), su
    // propio borde en vez del cuadrado de bound
    // opts.round (13-12-2026: la etapa 3 de la búsqueda de las bolas de dragón, js/bolas.js): la arena es un círculo de
    // radio bound, no un cuadrado. Y world.circles: círculos sólidos sueltos ({ x, y, r }) por los que no se pasa (las
    // columnas y los braseros del altar de invocación), además de los objetos del terreno
    constructor(biomeId, seed, opts = {}) {
      this.id = biomeId;
      this.b = BIOMES[biomeId];
      this.seed = seed;
      this.origin = opts.origin || { x: 0, y: 30 };
      this.bound = opts.bound !== undefined ? opts.bound : this.b.bound || 0;
      this.round = !!opts.round && !!this.bound;
      // opts.arena (17-12-2026): la arena de una grieta; sus árboles, rocas y demás, repartidos al azar por toda ella (ver
      // arenaPlan en js/terrain.js)
      this.arena = !!opts.arena && !!this.bound;
      this.circles = [];
      // (17-12-2026) los Pilares de refugio de la grieta que están en pie ({ x, y, r, baja }: js/jefes-grieta.js), que
      // paran los ataques como un muro: ver solidAt
      this.pilares = [];
      // (17-12-2026) en la grieta, las cajas de sus árboles y rocas ([x0, y0, x1, y1]: Game.enterRift, con gjTapan de
      // js/jefes-grieta.js), que también paran los ataques: ver solidAt. null en los demás mundos
      this.tapan = null;
      this.tope = null; // (el elemento del mapa con el que chocó lo último que dio sólido: ver solidAt)
      this.chunks = new Map();
      this.order = [];
      this.cells = new Map();
      this.seen = new Set();
      this.gcache = new Map(); // terreno ilustrado: suelo pintado de cada sector (ver groundCv)
      this.broken = new Set(); // los elementos rotos (sus claves, p.key): ya no vuelven aunque se rehaga su sector
      this.fly = null;
      if (this.b.init) this.b.init(this);
    }
    groundAt(x, y) {
      if (this.outside(x, y, -6)) return 'void';
      return this.b.terrain.groundAt(this, x, y);
    }
    // ¿Está (x, y) fuera de la parte por la que se anda de un mundo cerrado (la arena: el cuadrado de bound; o el borde
    // del bioma), encogida m px?
    outside(x, y, m = 0) {
      if (this.b.outside) return this.b.outside(this, x, y, m);
      if (this.round) return Math.hypot(x - this.origin.x, y - this.origin.y) > this.bound - m;
      return !!this.bound && Math.max(Math.abs(x - this.origin.x), Math.abs(y - this.origin.y)) > this.bound - m;
    }
    // casilla del terreno (de TC px; ver cells en js/terrain.js) de un punto: [sector, índice]
    tcell(x, y) {
      const cx = Math.floor(x / CP), cy = Math.floor(y / CP), c = this.chunk(cx, cy);
      return [c, Math.floor((y - cy * CP) / TC) * TN + Math.floor((x - cx * CP) / TC)];
    }
    // El charco de un punto: 'water', 'lava', 'elec' o null
    zoneAt(x, y) { const [c, k] = this.tcell(x, y); return c.zone ? SS.Terrain.ZONE_ID[c.zone[k]] : null; }
    // Lo que frena el suelo (multiplica la velocidad de quien pisa ahí): el agua, WATER_SLOW
    slowAt(x, y) { return this.zoneAt(x, y) === 'water' ? WATER_SLOW : 1; }
    // ¿Es meseta (segundo nivel) la casilla (i, j) del terreno?
    highCell(i, j) {
      const cx = Math.floor(i / TN), cy = Math.floor(j / TN), c = this.chunks.get(ckey(cx, cy)) || this.chunk(cx, cy);
      return c.solid ? c.solid[(j - cy * TN) * TN + (i - cx * TN)] : 0;
    }
    chunk(cx, cy) {
      const k = ckey(cx, cy);
      let c = this.chunks.get(k);
      if (c) return c;
      c = this.build(cx, cy);
      c.k = k;
      this.chunks.set(k, c);
      this.order.push(k);
      this.index(c);
      if (this.order.length > 90) { const old = this.order.shift(), oc = this.chunks.get(old); this.chunks.delete(old); if (oc) this.unindex(oc); }
      return c;
    }
    // Índice espacial de cajas sólidas (celdas de 32 px) para colisiones rápidas. (w: la caja que para los ataques de los
    // elementos grandes que no se rompen, la suya con al menos TAPA_ANCHO px de ancho; ver solidAt. Se apunta en las
    // celdas de las dos)
    index(c) {
      c.cellKeys = [];
      for (const p of c.props) if (p.boxes) for (const b of p.boxes) {
        const w = tapaBox(p, b), u = w || b;
        const i0 = Math.floor(Math.min(b[0], u[0]) / CELL), i1 = Math.floor(Math.max(b[2], u[2]) / CELL), j0 = Math.floor(b[1] / CELL), j1 = Math.floor(b[3] / CELL);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = ckey(i, j); let a = this.cells.get(k); if (!a) this.cells.set(k, (a = [])); a.push({ b, p, c: c.k, w }); c.cellKeys.push(k); }
      }
    }
    unindex(c) { for (const k of c.cellKeys) { const a = this.cells.get(k); if (!a) continue; const f = a.filter((it) => it.c !== c.k); if (f.length) this.cells.set(k, f); else this.cells.delete(k); } }
    // Garantiza que estén generados los sectores cuyas cajas pueden alcanzar este punto
    ensure(x, y) {
      const c0 = Math.floor((x - 130) / CP), c1 = Math.floor((x + 130) / CP), r0 = Math.floor((y - 16) / CP), r1 = Math.floor((y + 50) / CP);
      for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) if (!this.chunks.has(ckey(cx, cy))) this.chunk(cx, cy);
    }
    // el sector guarda sus objetos y, en casillas de TC px, sus mesetas y sus charcos (cells, en js/terrain.js); el suelo
    // se pinta aparte (groundCv)
    build(cx, cy) {
      const { solid, zone } = this.b.terrain.cells(this, cx, cy);
      return { props: this.buildProps(cx, cy), cx, cy, solid, zone };
    }
    // Objetos del sector (ver props en js/terrain.js), sin los rotos, con sus cajas de colisión en coordenadas del mundo
    buildProps(cx, cy) {
      const props = [];
      this.b.terrain.props(this, cx, cy, props);
      const out = [], ck = ckey(cx, cy);
      for (const p of props) {
        p.key = p.t + '@' + p.x + ',' + p.y; p.ck = ck;
        if (this.broken.has(p.key)) continue;
        const def = PROPS[p.t];
        p.def = def;
        p.boxes = def.box ? def.box.map((bb) => [p.x + bb[0], p.y + bb[1], p.x + bb[2], p.y + bb[3]]) : null;
        out.push(p);
      }
      return out;
    }
    // Rompe un elemento (los pequeños y medianos, que rompen las técnicas: js/game.js): deja de dibujarse y de chocar, y no vuelve
    breakProp(p) {
      if (this.broken.has(p.key)) return;
      this.broken.add(p.key);
      const c = this.chunks.get(p.ck);
      if (!c) return;
      const i = c.props.indexOf(p); if (i < 0) return;
      c.props.splice(i, 1);
      this.unindex(c); this.index(c);
    }
    // Suelo pintado de un sector (CP px del juego a la resolución de la imagen). Se guardan los últimos GCACHE: ocupan
    // mucho.
    groundCv(cx, cy) {
      const k = ckey(cx, cy), g = this.gcache;
      let cv = g.get(k);
      // (uno pintado con el otro estilo de mapas, cristal o pixel art: se vuelve a pintar; ver styleOk)
      if (cv && !styleOk(cv)) { g.delete(k); cv = null; }
      if (cv) { g.delete(k); g.set(k, cv); return cv; }
      cv = this.b.terrain.paint(this, cx, cy);
      g.set(k, cv);
      if (g.size > GCACHE) g.delete(g.keys().next().value);
      return cv;
    }
    // Posición en pantalla redondeada: a píxeles del juego o, si subRs está puesto (el fondo animado del menú, que mueve
    // la cámara con más precisión para que el movimiento sea fluido), a píxeles del lienzo (1/subRs de píxel del juego)
    px(v) { const r = this.subRs; return r ? Math.round(v * r) / r : Math.round(v); }
    // opt.budget: ms que puede gastar este fotograma en pintar sectores del terreno ilustrado que aún no lo estén (al menos
    // uno si hace falta; los demás se ven del color de fondo hasta el fotograma siguiente; por defecto, sin límite);
    // opt.prefetch: false para no dejar pintado ninguno de los de alrededor
    drawGround(ctx, camX, camY, vw, vh, opt = {}) {
      if (this.b.drawGround) return this.b.drawGround(this, ctx, camX, camY, vw, vh, opt); // (una ilustración: js/cielo.js)
      const c0 =Math.floor(camX / CP), c1 = Math.floor((camX + vw) / CP), r0 = Math.floor(camY / CP), r1 = Math.floor((camY + vh) / CP);
      ctx.fillStyle = this.b.bg; ctx.fillRect(0, 0, vw, vh);
      // cada sector se dibuja de borde a borde de píxeles reales del lienzo (su esquina y la siguiente, redondeadas a
      // píxeles del lienzo): con una escala no entera (la cámara alejada, ver resize en js/game.js) los bordes caían a
      // medio píxel y entre dos sectores se veía una raya del color de fondo. Con escala entera no cambia nada
      const T = ctx.getTransform ? ctx.getTransform() : null;
      const sx = (v) => (T && T.a ? (Math.round(T.a * v + T.e) - T.e) / T.a : v), sy = (v) => (T && T.d ? (Math.round(T.d * v + T.f) - T.f) / T.d : v);
      const tile = (cv, x, y, w, h) => { const x0 = sx(x), y0 = sy(y); ctx.drawImage(cv, x0, y0, sx(x + w) - x0, sy(y + h) - y0); };
      // pixel art del suelo (js/terrain.js, a 1 px del juego por píxel): se amplía sin suavizar, con píxeles nítidos (el
      // borde de una arena ya va pintado en él). Los sectores sin pintar se pintan dentro del presupuesto del
      // fotograma; los que no caben, el siguiente (mientras tanto, el color de fondo). Además, si sobra tiempo, se deja
      // pintado uno de los de alrededor que aún no lo esté, para que al llegar a él no haya un tirón
      const t0 = performance.now(), budget = opt.budget !== undefined ? opt.budget : Infinity;
      const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      let painted = 0;
      for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
        let cv = this.gcache.get(ckey(cx, cy));
        if (cv && !styleOk(cv)) cv = null; // (del otro estilo de mapas: se vuelve a pintar)
        if (!cv && budget > 0 && (painted === 0 || performance.now() - t0 < budget)) { cv = this.groundCv(cx, cy); painted++; }
        // (el suelo de cristal, js/cristal.js, va pintado al doble de resolución y se amplía con suavizado: cv.smooth)
        if (cv) { this.groundCv(cx, cy); ctx.imageSmoothingEnabled = !!cv.smooth; tile(cv, this.px(cx * CP - camX), this.px(cy * CP - camY), CP, CP); }
      }
      ctx.imageSmoothingEnabled = sm;
      // (uno de cada dos fotogramas, para no encadenar dos fotogramas pesados)
      if (opt.prefetch === false || (this.pfTick = !this.pfTick) || performance.now() - t0 > Math.min(budget, 3)) return;
      for (let cy = r0 - 1; cy <= r1 + 1; cy++) for (let cx = c0 - 1; cx <= c1 + 1; cx++) if (!this.gcache.has(ckey(cx, cy))) { this.groundCv(cx, cy); return; }
    }
    // a: opacidad extra (al aparecer un terreno nuevo, sus sombras aparecen con él). (noShadow: los que ya la llevan
    // pintada en el suelo, los del Santuario Celestial)
    drawShadows(ctx, props, cx, cy, a = 1) {
      const sm = ctx.imageSmoothingEnabled;
      ctx.globalAlpha = (glassOn() ? 0.5 : 0.22) * a; // (la de cristal, difuminada, más oscura en su centro)
      for (const p of props) { if (p.def.flat || p.def.noShadow) continue; const s = shadowFor(p.t); ctx.imageSmoothingEnabled = !!s.smooth; ctx.drawImage(s, this.px(p.x - s.gw / 2 + 3 - cx), this.px(p.y - s.gh / 2 - cy), s.gw, s.gh); }
      ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
    }
    drawClouds(ctx, camX, camY, vw, vh, t) {
      // (durante la Navidad, en los mapas nevados: la nieve que cae, js/eventos/navidad.js; en la partida y en el fondo del menú)
      if (this.b.nieve && SS.Evento && SS.Evento.nieve) SS.Evento.nieve(ctx, camX, camY, vw, vh, t);
      if (!this.b.clouds) return;
      const S = 420, ox = t * 7, oy = t * 2.5;
      const i0 = Math.floor((camX - ox - 160) / S), i1 = Math.floor((camX - ox + vw) / S), j0 = Math.floor((camY - oy - 80) / S), j1 = Math.floor((camY - oy + vh) / S);
      ctx.globalAlpha = 0.07;
      const sm = ctx.imageSmoothingEnabled; if (glassOn()) ctx.imageSmoothingEnabled = true; // (en cristal, difuminadas)
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const h = hash2(i, j, 41); if (h < 0.35) continue;
        const x = i * S + hash2(i, j, 42) * 200 + ox - camX, y = j * S + hash2(i, j, 43) * 200 + oy - camY, c = cloudSprite(Math.floor(h * 3));
        ctx.drawImage(c, this.px(x), this.px(y), c.width / PR, c.height / PR);
      }
      ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
    }
    propsIn(x0, y0, x1, y1, out) {
      const c0 = Math.floor((x0 - 130) / CP), c1 = Math.floor((x1 + 130) / CP), r0 = Math.floor((y0 - 40) / CP), r1 = Math.floor((y1 + 170) / CP);
      for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) for (const p of this.chunk(cx, cy).props) if (p.x > x0 - 130 && p.x < x1 + 130 && p.y > y0 - 30 && p.y < y1 + 170) out.push(p);
      return out;
    }
    sprite(p) { return propSprite(p.t); }
    // Dibuja un objeto con sus pies en (p.x, p.y): el pixel art de los terrenos (tools/pack-elementos.ps1), a su tamaño
    // (k px del juego por píxel, la rejilla del suelo) y sin suavizar, con los píxeles nítidos; su esquina, en la rejilla
    // (en el menú, en píxeles del lienzo). (Los recortes suavizados de tools/pack-terrain.ps1, que se reducían a la
    // resolución de la pantalla, this.rs, se quitaron el 02-12-2026)
    // Los que se mecen con la brisa (def.sway: la hierba de campo de Konoha, 12-12-2026: «que parezca que se mueve con la
    // brisa, pero muy poquito»): por franjas, la de arriba (hasta SWAY[0][0] de su alto; con swayP, de cada swayP px de
    // alto desde abajo: cada mata del dibujo) corrida hasta sway px, la del medio la mitad y el pie quieto; una onda lenta que cruza
    // el mapa (cada mata, con su fase según dónde está) y que a ratos sopla menos
    drawProp(ctx, p, cx, cy) {
      const s = propSprite(p.t);
      if (!s.width) return; // aún cargando
      const k = s.k, snap = this.subRs ? (v) => this.px(v) : (v) => Math.round(v / k) * k, sm = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = !!s.smooth; // (los de cristal, dibujados a más resolución, con suavizado)
      // (una roca a la que le acaban de dar un golpe sin romperse tiembla un momento: p.tiembla, en ms; js/game.js → breakProp)
      const tb = p.tiembla ? performance.now() - p.tiembla : 1e9, dx0 = tb < 240 ? Math.round(Math.sin(tb / 22) * 2 * (1 - tb / 240)) : 0;
      const x = snap(p.x - s.ax * k - cx) + dx0 * k, y = snap(p.y - s.ay * k - cy), A = p.def && p.def.sway;
      if (A) {
        const t = performance.now() / 1000, w = Math.sin(t * SWAY_W - p.x * 0.011 - p.y * 0.004) * (0.7 + 0.3 * Math.sin(t * 0.37 + p.x * 0.002));
        const H = s.height, P = p.def.swayP || H;
        // (de abajo arriba, una mata cada P px: de cada una, sus franjas)
        for (let e = H; e > 0; e -= P) {
          const top = e - P;
          let y0 = Math.max(0, top);
          for (const [f, a] of SWAY) {
            const y1 = Math.max(y0, Math.min(e, top + Math.round(P * f))), dx = Math.round(A * a * w);
            if (y1 > y0) ctx.drawImage(s, 0, y0, s.width, y1 - y0, x + dx * k, y + y0 * k, s.width * k, (y1 - y0) * k);
            y0 = y1;
          }
        }
      } else ctx.drawImage(s, x, y, s.width * k, s.height * k);
      ctx.imageSmoothingEnabled = sm;
    }
    // ¿Choca un proyectil en este punto del suelo (el que queda bajo él)? Desde la noche del 02-12-2026, solo con las
    // mesetas (su cara de arriba y su pared, sus casillas de TC px: highCell), que ya no atraviesan; los elementos del
    // mapa no los paran: los pequeños y medianos los rompen (js/game.js) y los grandes los atraviesan. (Antes era al
    // revés: los paraban los elementos que no eran pequeños y pasaban por encima de las mesetas)
    // Desde el 17-12-2026 (Sergio: «los bloques que aparecen para protegerte también deben parar tus propios ataques»),
    // también los Pilares de refugio de las grietas mientras están en pie (this.pilares: su base, un círculo de radio r)
    // y, desde esa misma noche (Sergio: «cuando estás en la grieta los árboles y la piedra también tienen que parar tus
    // ataques al igual que hacen los pilares»), en la grieta, sus árboles y rocas (this.tapan: sus cajas)
    // Y desde el 18-12-2026 (Sergio: «todos los objetos del mapa como árboles y demás deben parar los ataques»), en todos
    // los mapas, como en la grieta: los elementos grandes que no se rompen (árboles, pinos, rocas grandes, troncos…: los
    // que tienen caja y no son planos ni rompibles), con su caja para los ataques (w, de index: la estrecha de un tronco,
    // al menos TAPA_ANCHO px de ancho). Los pequeños y medianos (arbustos, setas, rocas medianas, hierba) siguen
    // rompiéndose con las técnicas, que se gastan en ellos
    // (tope: el elemento del mapa con el que ha chocado la última vez que dio true, o null: lo usa la partida para que
    // el golpe de una técnica cuente en las rocas grandes, que se rompen a golpes: Game.golpeTope)
    solidAt(x, y) {
      this.tope = null;
      if (this.highCell(Math.floor(x / TC), Math.floor(y / TC))) return true;
      const A = this.cells.get(ckey(Math.floor(x / CELL), Math.floor(y / CELL)));
      if (A) for (const it of A) { const w = it.w; if (w && x >= w[0] && x < w[2] && y >= w[1] && y < w[3]) { this.tope = it.p; return true; } }
      const L = this.pilares;
      if (L.length) for (const p of L) if (p.baja === undefined && (x - p.x) * (x - p.x) + (y - p.y) * (y - p.y) < p.r * p.r) return true;
      const T = this.tapan;
      if (T) for (const b of T) if (x >= b[0] && x < b[2] && y >= b[1] && y < b[3]) return true;
      return false;
    }
    // Fracción (0-1) del segmento que se puede recorrer antes de chocar con algo sólido
    rayClip(x1, y1, x2, y2) {
      const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
      for (let i = 1; i <= n; i++) { const t = i / n; if (this.solidAt(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t)) return (i - 1) / n; }
      return 1;
    }
    // Empuja una entidad circular fuera de los obstáculos
    collide(e) {
      const r = e.r || 5;
      this.ensure(e.x, e.y);
      let hit = false;
      const seen = this.seen; seen.clear();
      // empuja fuera de la caja b, si la toca
      const push = (b) => {
        const nx = Math.max(b[0], Math.min(e.x, b[2])), ny = Math.max(b[1], Math.min(e.y, b[3]));
        const dx = e.x - nx, dy = e.y - ny, d2 = dx * dx + dy * dy;
        if (d2 >= r * r) return;
        hit = true;
        if (d2 > 0.0001) { const d = Math.sqrt(d2); e.x = nx + (dx / d) * r; e.y = ny + (dy / d) * r; }
        else { const l = e.x - b[0], rr = b[2] - e.x, t = e.y - b[1], bt = b[3] - e.y, m = Math.min(l, rr, t, bt); if (m === l) e.x = b[0] - r; else if (m === rr) e.x = b[2] + r; else if (m === t) e.y = b[1] - r; else e.y = b[3] + r; }
      };
      const i0 = Math.floor((e.x - r) / CELL), i1 = Math.floor((e.x + r) / CELL), j0 = Math.floor((e.y - r) / CELL), j1 = Math.floor((e.y + r) / CELL);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const a = this.cells.get(ckey(i, j));
        if (!a) continue;
        for (const it of a) { if (seen.has(it.b)) continue; seen.add(it.b); push(it.b); }
      }
      // el segundo nivel: cada casilla de meseta es una caja de TC px (si el sector no tiene, no se mira)
      const c = this.chunks.get(ckey(Math.floor(e.x / CP), Math.floor(e.y / CP)));
      if (!c || c.solid || Math.floor((e.x - r - TC) / CP) !== c.cx || Math.floor((e.x + r + TC) / CP) !== c.cx || Math.floor((e.y - r - TC) / CP) !== c.cy || Math.floor((e.y + r + TC) / CP) !== c.cy) {
        const a0 = Math.floor((e.x - r) / TC), a1 = Math.floor((e.x + r) / TC), b0 = Math.floor((e.y - r) / TC), b1 = Math.floor((e.y + r) / TC), box = [0, 0, 0, 0];
        for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) if (this.highCell(i, j)) { box[0] = i * TC; box[1] = j * TC; box[2] = (i + 1) * TC; box[3] = (j + 1) * TC; push(box); }
      }
      // (los círculos sólidos sueltos: circles)
      for (const c of this.circles) {
        const dx = e.x - c.x, dy = e.y - c.y, rr = c.r + r, d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        hit = true;
        if (d2 > 0.0001) { const d = Math.sqrt(d2); e.x = c.x + (dx / d) * rr; e.y = c.y + (dy / d) * rr; } else e.x = c.x + rr;
      }
      if (this.b.clamp) { if (this.b.clamp(this, e, r)) hit = true; } // (el borde del bioma: js/cielo.js)
      else if (this.round) { // la arena redonda: hacia su centro
        const o = this.origin, dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy), lim = this.bound - r;
        if (d > lim) { e.x = o.x + (dx / d) * lim; e.y = o.y + (dy / d) * lim; hit = true; }
      }
      else if (this.bound) { // la arena cuadrada: cada eje por separado
        const o = this.origin, lim = this.bound - r;
        if (e.x - o.x > lim) { e.x = o.x + lim; hit = true; } else if (o.x - e.x > lim) { e.x = o.x - lim; hit = true; }
        if (e.y - o.y > lim) { e.y = o.y + lim; hit = true; } else if (o.y - e.y > lim) { e.y = o.y - lim; hit = true; }
      }
      return hit;
    }
    // Movimiento por subpasos (evita atravesar vallas finas a gran velocidad)
    move(e, dx, dy) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 4));
      let hit = false;
      for (let i = 0; i < n; i++) { e.x += dx / n; e.y += dy / n; if (this.collide(e)) hit = true; }
      return hit;
    }
    blocked(x, y, r = 6) { return this.collide({ x, y, r }); }
  }
  SS.World = World;
  // (lado de un sector, px del juego, y si ya está generado o pintado: el fondo del menú los deja preparados antes)
  World.CP = CP;
  World.prototype.hasChunk = function (cx, cy) { return this.chunks.has(ckey(cx, cy)); };
  World.prototype.hasGround = function (cx, cy) { return !!this.b.drawGround || this.gcache.has(ckey(cx, cy)); };
  // Deja decodificados los dibujos de un escenario (los PROPS «escenario_…»), como mucho n por llamada, y devuelve
  // cuántos quedan: los pinta una vez en un lienzo de 1 px (si no, el navegador lo hace la primera vez que salen, todos a
  // la vez al cambiar de terreno). La partida lo va llamando antes de cambiar de terreno (y de entrar en una grieta).
  let warmCv = null;
  function warmCtx() { if (!warmCv) { warmCv = document.createElement('canvas'); warmCv.width = warmCv.height = 1; } return warmCv.getContext('2d'); }
  World.warmSprites = function (prefix, n = 1) {
    let left = 0;
    for (const t in PROPS) {
      if (!t.startsWith(prefix + '_')) continue;
      const s = propSprite(t); if (!s.width || s._warm) continue;
      if (n > 0) { warmCtx().drawImage(s, 0, 0, 1, 1); s._warm = true; n--; } else left++;
    }
    return left;
  };
  // Lo mismo con los objetos de un sector (genera el sector si no lo estaba): su dibujo descodificado y su sombra hecha
  // (shadowFor). Si no, se hacían al dibujarlos por primera vez: al empezar la partida, unos 40 ms en sus primeros
  // fotogramas. Lo usa Game.prepareNext (js/game.js) con el mundo de la próxima partida (04-12-2026)
  World.prototype.warmProps = function (cx, cy) {
    for (const p of this.chunk(cx, cy).props) {
      const s = propSprite(p.t); if (!s.width) continue;
      if (!s._warm) { warmCtx().drawImage(s, 0, 0, 1, 1); s._warm = true; }
      if (!p.def.flat && !p.def.noShadow) shadowFor(p.t);
    }
  };
  SS.BIOMES = BIOMES;
  SS.PROPS = PROPS;
  SS.WorldConst = { T, CP, TC };
})();
