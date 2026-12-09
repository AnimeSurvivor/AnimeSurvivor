/* Anime Survivor — motor de pixel art (rasterizado propio, sin antialiasing)
   (09-12-2026: antes js/pixel.js. Ese nombre lo bloquean los bloqueadores de anuncios que usan la lista de seguimiento de
   AdGuard, por la regla «/js/pixel.js|», pensada para los píxeles de seguimiento: sin este archivo no arranca nada, y en
   un iPhone con bloqueador el juego se quedaba en «Preparando Mundo...». No volver a llamarlo pixel.js) */
(function () {
  'use strict';
  const SS = (window.SS = window.SS || {});
  const PX = (SS.PX = {});

  const rgbCache = new Map();
  function rgb(hex) {
    let v = rgbCache.get(hex);
    if (v) return v;
    let h = hex.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    rgbCache.set(hex, v);
    return v;
  }
  const c255 = (v) => Math.max(0, Math.min(255, Math.round(v)));
  function hex(r, g, b) {
    return '#' + ((1 << 24) | (c255(r) << 16) | (c255(g) << 8) | c255(b)).toString(16).slice(1);
  }
  function mix(a, b, t) {
    const A = rgb(a), B = rgb(b);
    return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  // Oscurecer desplazando el tono hacia un morado frío (técnica clásica de pixel art)
  const dark = (c, t) => mix(c, '#1b1030', t);
  const light = (c, t) => mix(c, '#fff6dc', t);

  function toHsl(hexc) {
    const [r0, g0, b0] = rgb(hexc);
    const r = r0 / 255, g = g0 / 255, b = b0 / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function fromHsl(h, s, l) {
    h = ((h % 360) + 360) % 360;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    return hex((r + m) * 255, (g + m) * 255, (b + m) * 255);
  }

  class PBuf {
    constructor(w, h) {
      this.w = w;
      this.h = h;
      this.d = new Array(w * h).fill(null);
    }
    inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
    set(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
    }
    get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
    clear(x, y) { if (this.inb(x, y)) this.d[y * this.w + x] = null; }
    rect(x, y, w, h, c) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
    }
    ellipse(cx, cy, rx, ry, c) {
      const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
      const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) this.set(x, y, c);
        }
    }
    circle(cx, cy, r, c) { this.ellipse(cx, cy, r, r, c); }
    ring(cx, cy, r, t, c) {
      const R = r + 1;
      for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++)
        for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          if (d <= r && d > r - t) this.set(x, y, c);
        }
    }
    poly(pts, c) {
      let minY = Infinity, maxY = -Infinity;
      for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
      for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
        const yc = y + 0.5, xs = [];
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
          if (yi > yc !== yj > yc) xs.push(xi + ((yc - yi) / (yj - yi)) * (xj - xi));
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2)
          for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) this.set(x, y, c);
      }
    }
    line(x0, y0, x1, y1, c, t = 1) {
      const dx = x1 - x0, dy = y1 - y0;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
      for (let i = 0; i <= n; i++) {
        const x = x0 + (dx * i) / n, y = y0 + (dy * i) / n;
        if (t <= 1) this.set(x, y, c);
        else this.rect(Math.round(x - (t - 1) / 2), Math.round(y - (t - 1) / 2), t, t, c);
      }
    }
    // Pincho triangular (pelo, llamas, garras)
    spike(bx, by, tx, ty, w, c) {
      const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy) || 1;
      const nx = (-dy / L) * (w / 2), ny = (dx / L) * (w / 2);
      this.poly([[bx + nx, by + ny], [bx - nx, by - ny], [tx, ty]], c);
      this.line(bx, by, tx, ty, c, 1);
    }
    map(rows, ox, oy, pal) {
      for (let j = 0; j < rows.length; j++) {
        const r = rows[j];
        for (let i = 0; i < r.length; i++) {
          const c = pal[r[i]];
          if (c) this.set(ox + i, oy + j, c);
        }
      }
    }
    blit(src, ox, oy) {
      for (let y = 0; y < src.h; y++)
        for (let x = 0; x < src.w; x++) {
          const c = src.d[y * src.w + x];
          if (c) this.set(ox + x, oy + y, c);
        }
    }
    each(fn) {
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const c = this.d[y * this.w + x];
          if (c) fn(x, y, c);
        }
    }
    // Contorno "selout": píxel exterior = vecino oscurecido
    outline(amount = 0.72, fixed) {
      const src = this.d.slice(), w = this.w, h = this.h;
      const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? src[y * w + x] : null);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          if (src[y * w + x]) continue;
          const n = at(x, y + 1) || at(x + 1, y) || at(x - 1, y) || at(x, y - 1);
          if (n) this.d[y * w + x] = fixed || dark(n, amount);
        }
      return this;
    }
    // Sombreado automático de una capa (pelo, rocas…): borde superior claro, borde izquierdo/inferior oscuro
    autoShade(base, hi = 0.35, lo = 0.32) {
      const src = this.d.slice(), w = this.w, h = this.h;
      const at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? src[y * w + x] : null);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          if (!src[y * w + x]) continue;
          let c = base;
          if (!at(x, y - 1)) c = light(base, hi);
          else if (!at(x - 1, y) || !at(x, y + 1)) c = dark(base, lo);
          this.d[y * w + x] = c;
        }
      return this;
    }
    recolor(fn) { for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = fn(this.d[i]); return this; }
    flipX() {
      const o = new PBuf(this.w, this.h);
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) o.d[y * this.w + (this.w - 1 - x)] = this.d[y * this.w + x];
      return o;
    }
    // Rotación por vecino más cercano (para kunais en 16 ángulos, ninjas caídos…)
    rotated(ang, size) {
      const S = size || Math.ceil(Math.hypot(this.w, this.h)) + 2;
      const o = new PBuf(S, S);
      const cx = this.w / 2, cy = this.h / 2, ox = S / 2, oy = S / 2;
      const ca = Math.cos(-ang), sa = Math.sin(-ang);
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const dx = x + 0.5 - ox, dy = y + 0.5 - oy;
          const sx = Math.floor(dx * ca - dy * sa + cx), sy = Math.floor(dx * sa + dy * ca + cy);
          const c = this.get(sx, sy);
          if (c) o.d[y * S + x] = c;
        }
      return o;
    }
    canvas(scale = 1) {
      const cv = document.createElement('canvas');
      cv.width = this.w * scale;
      cv.height = this.h * scale;
      const ctx = cv.getContext('2d');
      const img = ctx.createImageData(this.w, this.h);
      for (let i = 0; i < this.d.length; i++) {
        const c = this.d[i];
        if (!c) continue;
        const [r, g, b] = rgb(c);
        img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
      }
      if (scale === 1) ctx.putImageData(img, 0, 0);
      else {
        const t = document.createElement('canvas');
        t.width = this.w; t.height = this.h;
        t.getContext('2d').putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(t, 0, 0, cv.width, cv.height);
      }
      return cv;
    }
  }

  const cache = new Map();
  function cached(key, fn) {
    let v = cache.get(key);
    if (v === undefined) { v = fn(); cache.set(key, v); }
    return v;
  }
  function scaleCanvas(src, s) {
    const cv = document.createElement('canvas');
    cv.width = src.width * s; cv.height = src.height * s;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0, cv.width, cv.height);
    return cv;
  }
  function flipCanvas(src) {
    const cv = document.createElement('canvas');
    cv.width = src.width; cv.height = src.height;
    const ctx = cv.getContext('2d');
    ctx.translate(src.width, 0); ctx.scale(-1, 1);
    ctx.drawImage(src, 0, 0);
    return cv;
  }
  // Para la interfaz HTML: data URL escalada (nítida)
  const urlCache = new Map();
  function dataURL(key, cvFn, scale = 4) {
    const k = key + '@' + scale;
    let u = urlCache.get(k);
    if (!u) { u = scaleCanvas(cvFn(), scale).toDataURL(); urlCache.set(k, u); }
    return u;
  }

  // Generador pseudoaleatorio con semilla (mundo, desafíos diarios…)
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash2(x, y, s = 0) {
    let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function strHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  // Ruido de valor suavizado (caminos, dunas, lagos)
  function vnoise(x, y, s = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  Object.assign(PX, { rgb, hex, mix, dark, light, toHsl, fromHsl, PBuf, cached, scaleCanvas, flipCanvas, dataURL, rng, hash2, strHash, vnoise });

  // ---------- Imágenes que se descargan sobre la marcha (para dibujarlas en un lienzo) ----------
  // SS.img(src): la imagen de src, pedida una sola vez y guardada. Si no se pudo descargar (el servidor local parado un
  // momento, la red…), pasados IMG_RETRY ms se vuelve a pedir la próxima vez que haga falta (con ?r= para que no la sirva
  // la caché), en vez de quedarse rota para siempre: así un diseño o un retrato que falló una vez acaba apareciendo.
  // SS.imgOk(im): si ya ha cargado bien (se puede dibujar).
  const IMG_RETRY = 4000, imgCache = new Map();
  SS.IMG_RETRY = IMG_RETRY;
  SS.img = (src) => {
    let im = imgCache.get(src);
    if (im && im._fail && Date.now() - im._fail > IMG_RETRY) im = null;
    if (!im) {
      const tries = ((imgCache.get(src) || {})._tries || 0) + 1;
      im = new Image(); im._tries = tries;
      im.addEventListener('error', () => { im._fail = Date.now(); }, { once: true });
      im.src = tries > 1 ? src + (src.includes('?') ? '&' : '?') + 'r=' + Date.now() : src;
      imgCache.set(src, im);
    }
    return im;
  };
  SS.imgOk = (im) => !!im && im.complete && im.naturalWidth > 0;
})();
