/* Anime Survivor — efectos de pixel art de pixelfx en la partida (15-12-2026, Sergio: «cambiar los ataques de los
   bosses del juego, excepto de Shenron, con los efectos nuevos y la skill, distintos entre los bosses y del color de su
   tipo»). La biblioteca pixelfx (https://github.com/patch-gg/pixelfx, MIT) dibuja cada efecto con código, fotograma a
   fotograma, en dos capas (color y luz); aquí va empaquetada en js/lib/pixelfx.js (tools/pack-pixelfx.mjs, con los
   efectos que usa el juego, los de SS.JEFES_FX en js/data/jefes-fx.js): window.PIXELFX_FN (la librería, sin ejecutar) y
   window.PIXELFX_META (el tamaño, el origen, la duración y las opciones de cada efecto).
   - Recoloreado: cada efecto se dibuja con la rampa del tipo (SS.PFX.rampa): ocho tonos, de casi negro a casi blanco,
     con el color oficial del tipo en medio (el mismo de SS.TIPOS, como el resto de sus ataques).
   - Horneado: dibujar un efecto cuesta de 0,2 a 3 ms por fotograma (en un móvil lento, el cuádruple); con varios jefes
     y proyectiles a la vez, demasiado. Así que cada efecto, con su rampa y sus opciones (un «clip»), se dibuja una sola
     vez a SS.JEFES_FX.fps fotogramas por segundo, cada fotograma recortado a lo que tiene; en la partida solo se pinta
     esa imagen (drawImage), en su sitio, girada o volteada. Se hornea en un hilo aparte (un Web Worker hecho con el
     código de PIXELFX_FN), sin parar la partida, desde que se sabe qué jefe viene (pre); el hilo devuelve cada clip
     entero, en imágenes (ImageBitmap) o en píxeles. Sin hilos (o si falla), aquí mismo, poco a poco (paso, con un tope
     de milisegundos por fotograma del juego).
   - Un clip se usa cuando está entero (listo): mientras tanto, los ataques se ven como antes (dibujados con código).
   - Memoria: lo horneado se cuenta (bytes); pasado MEMORIA (menos en el móvil), se vacían los clips que hace más tiempo
     que no se usan (se vuelven a hornear si salen otra vez). */
(function () {
  'use strict';
  const SS = window.SS, FN = window.PIXELFX_FN, META = window.PIXELFX_META;
  if (!SS || typeof FN !== 'function' || !META) return;
  const movil = !!(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  const MEMORIA = (movil ? 70 : 160) * 1024 * 1024;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hx = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mezcla = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const ahora = () => (window.performance && performance.now ? performance.now() : Date.now());

  // ---------- Rampa de un tipo ----------
  // Ocho pasos de oscuro a claro, como las rampas de pixelfx (PAL): cuatro hacia un casi negro violáceo (las sombras), el
  // color del tipo y tres hacia un blanco cálido (los brillos; los tipos muy oscuros, como Oscuro, suben antes, para que
  // se vean)
  // (o la de un color suelto, '#rrggbb': los de Shenlong, su verde esmeralda y su dorado)
  const RAMPAS = {};
  function rampa(tipo) {
    if (RAMPAS[tipo]) return RAMPAS[tipo];
    const T = typeof tipo === 'string' && tipo[0] === '#' ? { color: tipo } : (SS.TIPOS && SS.TIPOS[tipo]) || (SS.TIPOS && SS.TIPOS.fisico) || { color: '#707985' };
    const c = rgb(T.color), sombra = [10, 6, 22], luz = [255, 252, 240];
    const L = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255, up = L < 0.25 ? [0.28, 0.56, 0.93] : [0.24, 0.5, 0.92];
    return (RAMPAS[tipo] = [mezcla(c, sombra, 0.85), mezcla(c, sombra, 0.66), mezcla(c, sombra, 0.44), mezcla(c, sombra, 0.2), c, mezcla(c, luz, up[0]), mezcla(c, luz, up[1]), mezcla(c, luz, up[2])].map(hx));
  }

  // ---------- El horno ----------
  // Hornea un clip (j: fx, o, W, H, OX, OY, n, fps, luz) con la librería X: devuelve una función que da el siguiente
  // fotograma, { x, y, w, h, px } (su caja en el lienzo del efecto y sus píxeles RGBA) o null si está vacío, y undefined
  // al acabar. Se usa tal cual en el hilo aparte (va su código en él: no puede usar nada de fuera)
  function horno(X, j) {
    const inst = X.createFx(X.fx[j.fx], Object.assign({}, j.o, { x: j.OX, y: j.OY })), fr = X.createFrame(j.W, j.H), W = j.W, H = j.H, d = new Uint8ClampedArray(W * H * 4);
    let k = 0;
    return function () {
      if (k >= j.n) return undefined;
      if (k > 0) inst.update(1 / j.fps);
      k++;
      X.clearFrame(fr); inst.draw(fr);
      X.composite(fr, d, null, j.luz);
      // (si se pide, solo lo de dentro de la caja j.caja, [x0, y0, x1, y1] en el lienzo)
      const C = j.caja;
      if (C) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < C[0] || x > C[2] || y < C[1] || y > C[3]) d[(y * W + x) * 4 + 3] = 0;
      // (lo que tiene: su caja, sin lo transparente)
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) {
        let i = y * W * 4 + 3;
        for (let x = 0; x < W; x++, i += 4) if (d[i] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
      }
      if (x1 < 0) return null;
      const w = x1 - x0 + 1, h = y1 - y0 + 1, px = new Uint8ClampedArray(w * h * 4);
      for (let y = 0; y < h; y++) px.set(d.subarray(((y0 + y) * W + x0) * 4, ((y0 + y) * W + x0 + w) * 4), y * w * 4);
      return { x: x0, y: y0, w, h, px };
    };
  }
  // el hilo aparte: recibe clips (key, j), los hornea enteros y los devuelve (en ImageBitmap si puede: así ya están
  // listos para pintar; si no, en píxeles)
  function hilo() {
    /* global PIXELFX_FN, horno */
    PIXELFX_FN();
    const X = self.PIXELFX, cola = [];
    let ocupado = false;
    const sigue = () => {
      if (ocupado || !cola.length) return;
      ocupado = true;
      const { key, j } = cola.shift(), sig = horno(X, j), fr = [], tr = [];
      const fin = (bm) => { self.postMessage({ key, fr, bm }, tr); ocupado = false; setTimeout(sigue, 0); };
      let f;
      while ((f = sig()) !== undefined) { if (f) tr.push(f.px.buffer); fr.push(f); }
      if (typeof createImageBitmap !== 'function' || typeof ImageData !== 'function') { fin(false); return; }
      Promise.all(fr.map((f) => (f ? createImageBitmap(new ImageData(f.px, f.w, f.h)) : null))).then((bms) => {
        tr.length = 0;
        for (let i = 0; i < fr.length; i++) if (fr[i]) { fr[i] = { x: fr[i].x, y: fr[i].y, w: fr[i].w, h: fr[i].h, im: bms[i] }; tr.push(bms[i]); }
        fin(true);
      }, () => fin(false));
    };
    self.onmessage = (ev) => { cola.push(ev.data); sigue(); };
  }
  let W = null; // el hilo (null: aún no; false: no hay o ha fallado: se hornea aquí)
  function trabajador() {
    if (W !== null) return W;
    W = false;
    try {
      if (typeof Worker === 'function' && typeof Blob === 'function' && window.URL && URL.createObjectURL) {
        const src = 'var PIXELFX_FN = ' + FN.toString() + ';\nvar horno = ' + horno.toString() + ';\n(' + hilo.toString() + ')();';
        const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
        w.onmessage = (ev) => recibe(ev.data);
        // (si falla, lo que tenía pendiente se hornea aquí)
        w.onerror = () => { if (W !== w) return; W = false; for (const c of clips.values()) if (c.fuera) { c.fuera = false; if (!cola.includes(c)) cola.push(c); } };
        W = w;
      }
    } catch (e) { W = false; }
    return W;
  }
  let X = null; // la librería aquí mismo (solo sin hilo)
  const libreria = () => X || (FN(), (X = self.PIXELFX));

  // ---------- Clips ----------
  // Un clip: un aspecto (A: su efecto, A.fx, sus opciones, A.o, y hasta cuándo, A.corte) con la rampa de un tipo. frames[k]:
  // el fotograma k (k / fps s), { im, x, y } (su imagen y dónde va su esquina respecto al origen del efecto) o null (vacío)
  const clips = new Map(), cola = [];
  let bytes = 0;
  const luma = (h) => { const c = rgb(h.length === 4 ? '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3] : h); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  // (A.tinte: un color propio, '#rrggbb', en vez del de su tipo; A.otras: otras rampas suyas, cada una de otro color, {
  // opción: '#rrggbb' }; A.lienzo: [ancho, alto, origen x, origen y], otro lienzo que el del efecto, para los que se
  // hornean girados (A.o.angle); A.caja: [x0, y0, x1, y1], solo lo de dentro, respecto a su origen)
  function clip(A, tipo) {
    if (!A || !A.fx) return null;
    if (A.tinte) tipo = A.tinte;
    const key = A.id + '|' + (A.color === false ? '-' : tipo || '');
    let c = clips.get(key);
    if (c) return c;
    const meta = META[A.fx]; if (!meta) return null;
    const fps = A.fps || (SS.JEFES_FX && SS.JEFES_FX.fps) || 24, loop = !!meta.loop; // (A.fps: los adornos de las arenas, a menos)
    const dur = loop ? meta.duration || 1 : Math.min(meta.duration || 1, A.corte || meta.duration || 1);
    const n = Math.max(1, loop ? Math.round(dur * fps) : Math.ceil(dur * fps));
    const o = Object.assign({}, A.o || {});
    if (A.color !== false && tipo) {
      const r = rampa(tipo), def = meta.options || {};
      o.palette = r;
      // (las otras rampas que se piden, en el mismo sentido que las suyas: hay alguna de claro a oscuro, como las chispas)
      const pon = (k, rr) => { const d = def[k]; if (Array.isArray(d) && d.length > 1 && typeof d[0] === 'string') o[k] = luma(d[0]) > luma(d[d.length - 1]) ? rr.slice().reverse() : rr; };
      for (const k of A.rampas || []) pon(k, r);
      for (const k in A.otras || {}) pon(k, rampa(A.otras[k]));
      // (y los tonos sueltos que se piden, de la misma rampa: el polvo, la piedra... o unos pasos de ella, las rocas)
      for (const k in A.tonos || {}) { const i = A.tonos[k]; o[k] = Array.isArray(i) ? i.map((j) => r[j]) : r[i]; }
    }
    if (o.seed === undefined) o.seed = A.semilla || 3;
    const LZ = A.lienzo, [w, h] = LZ ? LZ.slice(0, 2) : meta.size || [128, 128], [ox, oy] = LZ ? LZ.slice(2) : meta.origin || [w / 2, h / 2], m = A.margen === undefined ? 12 : A.margen;
    const j = { fx: A.fx, o, W: w + 2 * m, H: h + 2 * m, OX: ox + m, OY: oy + m, n, fps, luz: A.luz === undefined ? 1 : A.luz };
    if (A.caja) j.caja = [A.caja[0] + ox + m, A.caja[1] + oy + m, A.caja[2] + ox + m, A.caja[3] + oy + m];
    c = { key, A, meta, fps, loop, dur, n, j, frames: new Array(n), hecho: 0, bytes: 0, usado: 0, sig: null, fuera: false };
    clips.set(key, c);
    return c;
  }
  // lo que vuelve del hilo: el clip entero
  function recibe(m) {
    const c = clips.get(m.key);
    if (!c || !c.fuera) { for (const f of m.fr) if (f && f.im && f.im.close) f.im.close(); return; }
    c.fuera = false;
    for (let k = 0; k < c.n; k++) {
      const f = m.fr[k]; if (!f) { c.frames[k] = null; continue; }
      let im = f.im;
      if (!m.bm) { im = document.createElement('canvas'); im.width = f.w; im.height = f.h; im.getContext('2d').putImageData(new ImageData(f.px, f.w, f.h), 0, 0); }
      c.frames[k] = { im, x: f.x - c.j.OX, y: f.y - c.j.OY };
      c.bytes += f.w * f.h * 4; bytes += f.w * f.h * 4;
    }
    c.hecho = c.n; c.usado = ahora();
  }
  // aquí mismo: el siguiente fotograma del clip c
  function hornea(c) {
    if (c.hecho >= c.n) return;
    if (!c.sig) c.sig = horno(libreria(), c.j);
    const f = c.sig(), k = c.hecho;
    if (!f) c.frames[k] = null;
    else {
      const cv = document.createElement('canvas');
      cv.width = f.w; cv.height = f.h; cv.getContext('2d').putImageData(new ImageData(f.px, f.w, f.h), 0, 0);
      c.frames[k] = { im: cv, x: f.x - c.j.OX, y: f.y - c.j.OY };
      c.bytes += f.w * f.h * 4; bytes += f.w * f.h * 4;
    }
    c.hecho++;
    if (c.hecho >= c.n) c.sig = null;
  }
  // vacía los clips que hace más que no se usan hasta bajar de MEMORIA (nunca los usados en los últimos 3 s)
  function recorta() {
    if (bytes <= MEMORIA) return;
    const t = ahora(), L = [...clips.values()].filter((c) => c.bytes && c.hecho >= c.n && t - c.usado > 3000).sort((a, b) => a.usado - b.usado);
    for (const c of L) {
      if (bytes <= MEMORIA * 0.8) break;
      for (const f of c.frames) if (f && f.im && f.im.close) f.im.close();
      bytes -= c.bytes; c.bytes = 0; c.frames = new Array(c.n); c.hecho = 0; c.sig = null;
    }
  }
  // el fotograma del clip en el instante t (s desde que empezó); -1: ya ha acabado (los que no se repiten)
  function indice(c, t) {
    if (t < 0) return -1;
    let k = Math.floor(t * c.fps + 1e-6);
    if (c.loop) k %= c.n; else if (k >= c.n) return -1;
    return k;
  }

  SS.PFX = {
    rampa,
    clip,
    // Que se hornee (en el hilo, o aquí poco a poco con paso) el aspecto A con la rampa del tipo, si no lo está ya
    pre(A, tipo) {
      const c = clip(A, tipo);
      if (!c || c.hecho >= c.n || c.fuera || cola.includes(c)) return c;
      const w = c.hecho ? false : trabajador();
      if (w) { c.fuera = true; w.postMessage({ key: c.key, j: c.j }); } else cola.push(c);
      return c;
    },
    // ¿Está entero? (si no, se usa el dibujo de siempre)
    listo(c) { return !!c && c.hecho >= c.n; },
    // Lo de cada fotograma del juego: hornea aquí lo que hay en cola durante ms milisegundos como mucho (solo sin hilo)
    // y vacía lo que sobra
    paso(ms) {
      const t0 = ahora();
      while (cola.length && ahora() - t0 < ms) { const c = cola[0]; if (c.hecho >= c.n) { cola.shift(); continue; } hornea(c); }
      recorta();
    },
    // ¿Ha acabado ya (t s después de empezar)? (los que se repiten, nunca)
    fin(c, t) { return !c || (!c.loop && t >= c.dur); },
    // Dibuja el clip c en el instante t (s desde que empezó) con su origen en (x, y) (px del juego, ya en pantalla). o:
    // ang (giro, rad), flip (volteado: mira a la izquierda), esc (escala), escY (la vertical, si es otra), alpha, rs (la
    // resolución del lienzo: el dibujo cae en sus píxeles), ancla ([ax, ay]: el punto del efecto que va en (x, y); si no,
    // su origen), tramo ([a, b, punta] y largo: estira lo que hay entre x = a y x = b del efecto para que mida largo de
    // su origen a la punta; los rayos). Devuelve false si ya ha acabado (si no está horneado, no dibuja nada)
    draw(ctx, c, t, x, y, o) {
      if (!c) return false;
      const k = indice(c, t); if (k < 0) return false;
      c.usado = ahora();
      const f = c.frames[k]; if (!f) return true;
      o = o || {};
      const esc = o.esc || 1, ey = o.escY || esc, al = o.alpha === undefined ? 1 : o.alpha, A = o.ancla, im = f.im;
      if (al <= 0) return true;
      const rs = o.rs || 1, sx = Math.round(x * rs) / rs, sy = Math.round(y * rs) / rs;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(sx, sy);
      if (o.ang) ctx.rotate(o.ang);
      ctx.scale(o.flip ? -esc : esc, ey);
      if (A) ctx.translate(-A[0], -A[1]);
      if (al < 1) ctx.globalAlpha *= al;
      const T = o.tramo;
      if (T && o.largo) {
        // (un rayo: T = [a, b, punta], en x del efecto. Lo de antes de a y lo de después de b, tal cual; lo de en medio,
        // estirado o encogido para que de su origen a la punta mida largo. Si es tan corto que no basta, entero y encogido)
        const x0 = A ? A[0] : 0, nat = T[2] - x0, L = o.largo / esc, w = im.width, h = im.height;
        const ca = clamp(T[0] - f.x, 0, w), cb = clamp(T[1] - f.x, ca, w), extra = L - nat;
        if (cb - ca + extra < 4) { ctx.translate(x0, 0); ctx.scale(L / nat, 1); ctx.translate(-x0, 0); ctx.drawImage(im, f.x, f.y); }
        else {
          if (ca > 0) ctx.drawImage(im, 0, 0, ca, h, f.x, f.y, ca, h);
          if (cb > ca) ctx.drawImage(im, ca, 0, cb - ca, h, f.x + ca, f.y, cb - ca + extra, h);
          if (w > cb) ctx.drawImage(im, cb, 0, w - cb, h, f.x + cb + extra, f.y, w - cb, h);
        }
      } else ctx.drawImage(im, f.x, f.y);
      ctx.restore();
      return true;
    },
    // lo que hay horneado (pruebas): clips, fotogramas, megas, en cola (aquí y en el hilo) y si hay hilo
    estado() { let fr = 0, fu = 0; for (const c of clips.values()) { fr += c.hecho; if (c.fuera) fu++; } return { clips: clips.size, fotogramas: fr, mb: +(bytes / 1048576).toFixed(1), cola: cola.length + fu, hilo: !!W }; },
  };
})();
