/* Anime Survivor — efectos pixel art de la interfaz y del escenario: humo, anillos, portal de grieta, cofres, flecha guía y números.
   Los efectos de técnicas y enemigos (proyectiles, explosiones, esferas, rayos) se retiraron: se crearán de nuevo con los personajes. */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX;
  const { PBuf, dark, light } = PX;
  const C = new Map();
  const memo = (k, fn) => { let v = C.get(k); if (!v) { v = fn(); C.set(k, v); } return v; };
  const fin = (P, ol = true) => { if (ol) P.outline(0.7); return P.canvas(); };

  function circ(r, c, ol = false) {
    return memo('c' + r + c + ol, () => { const s = Math.ceil(r) * 2 + 3; const P = new PBuf(s, s); P.circle(s / 2, s / 2, r, c); return fin(P, ol); });
  }
  function ring(r, t, c) {
    return memo('r' + r + t + c, () => { const s = Math.ceil(r) * 2 + 3; const P = new PBuf(s, s); P.ring(s / 2, s / 2, r, t, c); return P.canvas(); });
  }
  // Humo (8 fotogramas): aparición de cofres, Invocación
  function smoke(tint = '#f2f0ea', size = 1) {
    return memo('smoke' + tint + size, () => {
      const out = [], N = 8, S = Math.round(36 * size);
      const rnd = PX.rng(7);
      const blobs = Array.from({ length: 9 }, () => ({ a: rnd() * 6.28, d: 0.3 + rnd() * 0.7, r: 0.6 + rnd() * 0.5 }));
      for (let i = 0; i < N; i++) {
        const P = new PBuf(S, S), t = i / (N - 1), grow = Math.min(1, t * 2.2), fade = t > 0.55 ? (t - 0.55) / 0.45 : 0;
        const base = (S / 2 - 3) * 0.5;
        for (const b of blobs) {
          const R = base * b.r * (0.5 + grow * 0.6) * (1 - fade * 0.55);
          if (R < 1) continue;
          const x = S / 2 + Math.cos(b.a) * b.d * base * grow * 1.2, y = S / 2 + Math.sin(b.a) * b.d * base * grow * 0.9 - t * 3;
          P.circle(x, y, R, dark(tint, 0.12));
          P.circle(x - R * 0.2, y - R * 0.25, R * 0.75, tint);
        }
        out.push(fin(P));
      }
      return out;
    });
  }
  const ANG = 16;
  // Grieta dimensional en pixel art de PixelLab (assets/fx/grieta.png: 8 fotogramas de 140x140 en una tira; original en
  // assets/fx/src/grieta.gif, 200 ms por fotograma): un desgarro morado con rayos que palpita, en bucle a FPS. No trae
  // apertura ni cierre: se abre como un desgarro (OPEN s: primero una raya vertical que crece y luego se ensancha) y se
  // cierra al revés (CLOSE s: se estrecha hasta una raya y se apaga). K: px de la imagen por px del juego (la escala de
  // los personajes de PixelLab: mide ~60 px del juego de alto, algo más que un personaje). Flota LIFT px sobre el suelo,
  // con su sombra: su parte de abajo está en la fila GY de la celda. La anterior (una ilustración que se abría y se
  // cerraba con sus propios fotogramas) está en _retirado/grieta-ilustrada/.
  const RIFT = { img: new Image(), n: 8, cell: 140, fps: 5, k: 92 / 56, gy: 121, lift: 4, open: 0.42, close: 0.4 };
  RIFT.img.src = 'assets/fx/grieta.png';
  const ready = (S) => S.img.complete && S.img.naturalWidth > 0;
  // Fotograma i de una tira de pixel art (S: { img, cell }: celdas cuadradas de cell px, una al lado de la otra; ver
  // tools/pack-strip.ps1) a r px de pantalla por px de la imagen: ampliado sin suavizar al múltiplo entero siguiente
  // (píxeles nítidos, como los personajes) y reducido con suavizado a su tamaño; si se reduce mucho (el orbe de
  // experiencia), por mitades, para no perder detalle
  function pixCell(S, i, r) {
    return memo('pix' + S.img.src + '#' + i + '@' + Math.round(r * 1000), () => {
      const c = S.cell, n = Math.max(1, Math.ceil(r)), w = Math.max(1, Math.round(c * r));
      let src = document.createElement('canvas'); src.width = src.height = c * n;
      const ux = src.getContext('2d'); ux.imageSmoothingEnabled = false; ux.drawImage(S.img, i * c, 0, c, c, 0, 0, c * n, c * n);
      const step = (s) => { const t = document.createElement('canvas'); t.width = t.height = s; const x = t.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, s, s); src = t; };
      while (src.width / 2 >= w) step(Math.round(src.width / 2));
      if (src.width !== w) step(w);
      return src;
    });
  }
  // fotograma i de una hoja ilustrada en cuadrícula (S: { img, cols, rows }), reducido por mitades con suavizado de calidad
  // hasta px de ancho (px de pantalla)
  function sheetCell(S, i, px) {
    return memo(S.img.src + '#' + i + '@' + px, () => {
      const im = S.img, cw = im.naturalWidth / S.cols, ch = im.naturalHeight / S.rows;
      let src = document.createElement('canvas'); src.width = Math.round(cw); src.height = Math.round(ch);
      src.getContext('2d').drawImage(im, (i % S.cols) * cw, Math.floor(i / S.cols) * ch, cw, ch, 0, 0, src.width, src.height);
      const step = (w) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.max(1, Math.round((w * src.height) / src.width)); const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); src = c; };
      while (src.width / 2 >= px) step(Math.round(src.width / 2));
      if (src.width !== px) step(px);
      return src;
    });
  }
  // Ancho (sx) y alto (sy) del desgarro, de 0 a 1: at = segundos desde que se abrió; closing = segundos desde que empezó a
  // cerrarse (o undefined). Al abrirse, una raya (6 % de ancho) que crece hasta su alto y luego se ensancha pasándose un
  // poco (rebote); al cerrarse, se estrecha hasta la raya y la raya se encoge
  const out3 = (u) => 1 - (1 - u) ** 3;
  const back = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
  const clamp01 = (u) => Math.max(0, Math.min(1, u));
  function riftShape(at, closing) {
    if (closing !== undefined) { const u = clamp01(closing / RIFT.close); return { sx: 0.06 + 0.94 * (1 - out3(clamp01(u / 0.55))), sy: 1 - out3(clamp01((u - 0.45) / 0.55)) }; }
    if (at >= RIFT.open) return { sx: 1, sy: 1 };
    const u = at / RIFT.open;
    return { sx: 0.06 + 0.94 * back(clamp01((u - 0.35) / 0.65)), sy: out3(clamp01(u / 0.4)) };
  }
  // Dibuja la grieta con su suelo en (x, y) (px del juego, el lienzo ya escalado a rs). Devuelve false si la imagen aún no ha
  // cargado (entonces se dibuja la de pixel art, rift()). parte (16-12-2026, Sergio: «los personajes no deben de verse a
  // través de los objetos… si hay una grieta y el personaje está detrás se verá la grieta, no el personaje»): 'sombra',
  // solo su sombra en el suelo (con el suelo, bajo los personajes); 'cuerpo', solo el desgarro (por profundidad, con los
  // personajes: tapa al que está detrás); sin ella, las dos
  function drawRift(ctx, x, y, at, closing, rs, parte) {
    if (!ready(RIFT)) return false;
    const { sx, sy } = riftShape(at, closing);
    if (sy <= 0.01) return true;
    if (parte !== 'cuerpo') {
      ctx.save();
      // sombra en el suelo (morada oscura), del ancho del desgarro
      ctx.globalAlpha *= 0.32 * Math.min(1, sx * 1.5) * sy; ctx.fillStyle = '#1c0830';
      ctx.beginPath(); ctx.ellipse(x, y, 17 * Math.max(sx, 0.3), 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (parte === 'sombra') return true;
    const S = RIFT.cell / RIFT.k, c = pixCell(RIFT, Math.floor(at * RIFT.fps) % RIFT.n, rs / RIFT.k);
    const cy = y - RIFT.lift - (RIFT.gy - RIFT.cell / 2) / RIFT.k; // centro del desgarro
    ctx.save();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.translate(x, cy); ctx.scale(sx, sy);
    ctx.drawImage(c, -S / 2, -S / 2, S, S);
    ctx.restore();
    return true;
  }
  // Flecha guía ilustrada hacia la grieta (assets/fx/flecha.webp, fondo transparente): 10 fotogramas en una cuadrícula de 5x2,
  // mirando a la derecha; crece (0-4) y vuelve a encogerse (5-9), así que se repite como un latido. Se saltan el primero y
  // el último (casi invisibles): con ellos la flecha parecía desaparecer en cada latido. En todas las celdas la flecha va
  // por el eje horizontal del centro: se gira alrededor del centro de la celda. SIZE: lado de la celda en px del juego (en
  // su fotograma más grande la flecha mide ~22 px de largo).
  const GUIDE = { img: new Image(), cols: 5, rows: 2, size: 24, fps: 12, loop: [1, 2, 3, 4, 5, 6, 7, 8] };
  // Flechas del borde de la pantalla hacia lo que queda fuera de la vista (drawArrow en js/game.js): la grieta (con los
  // segundos que le quedan), las llaves del suelo y Shenron. Desde el 07-12-2026, el diseño del usuario: una flecha
  // blanca de pixel art con contorno negro (assets/fx/flecha-borde.png, de assets/fx/src/flecha-borde.png con
  // tools/pack-icons.ps1: mirando a la derecha, centrada en su cuadrado). La de la grieta, blanca, tal cual; las demás,
  // teñidas de su color (el de la llave; Shenron, rojo), a petición del usuario: el blanco toma el color y el contorno
  // sigue negro (tinted).
  // SIZE: lado de su cuadrado en px del juego (la flecha mide unos 17 × 13); las de las llaves, más pequeñas (SMALL).
  // Hasta ese día, y mientras carga, un triángulo de su color.
  const EDGE = { img: new Image(), cols: 1, rows: 1, size: 18, small: 13 };
  // (se piden después del arranque, con preload: solo salen en partida y así no retrasan la primera carga de la página)
  const preload = () => { if (!GUIDE.img.src) GUIDE.img.src = 'assets/fx/flecha.webp'; if (!EDGE.img.src) EDGE.img.src = 'assets/fx/flecha-borde.png'; };
  // la flecha a px de pantalla, teñida de color (multiplicando: el blanco pasa a ser el color, el negro sigue negro; el
  // alfa, el suyo)
  function tinted(px, color) {
    const c = sheetCell(EDGE, 0, px);
    if (!color) return c;
    return memo('edge' + px + color, () => {
      const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
      const x = t.getContext('2d');
      x.drawImage(c, 0, 0);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, t.width, t.height);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0);
      return t;
    });
  }
  // Dibuja una flecha del borde con su centro en (x, y) (px del juego), girada ang radianes; color: su tinte (sin él,
  // blanca); small: la pequeña. false si aún no ha cargado
  function drawEdge(ctx, x, y, ang, rs, color, small) {
    if (!ready(EDGE)) return false;
    const w = small ? EDGE.small : EDGE.size, c = tinted(Math.round(w * rs), color);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, -w / 2, -w / 2, w, w);
    ctx.restore();
    return true;
  }
  // Dibuja la flecha con su centro en (x, y) (px del juego), girada ang radianes; t: segundos (para la animación). Devuelve
  // false si la imagen aún no ha cargado (entonces se dibuja la de pixel art, arrow()).
  function drawGuide(ctx, x, y, ang, t, rs) {
    if (!ready(GUIDE)) return false;
    const c = sheetCell(GUIDE, GUIDE.loop[Math.floor(t * GUIDE.fps) % GUIDE.loop.length], Math.round(GUIDE.size * rs));
    const w = GUIDE.size, h = (w * c.height) / c.width;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, -w / 2, -h / 2, w, h);
    ctx.restore();
    return true;
  }
  // Grieta dimensional en pixel art (la de antes): solo mientras carga la ilustrada
  function rift(color, frame) {
    return memo('rift' + color + (frame % 6), () => {
      const W = 34, H = 50, P = new PBuf(W, H);
      P.ellipse(17, 25, 13, 23, dark(color, 0.55));
      P.ellipse(17, 25, 10, 20, '#0a0612');
      for (let i = 0; i < 22; i++) { const a = frame * 0.5 + i * 0.6, r = 3 + (i % 7) * 1.2; P.set(17 + Math.cos(a) * r * 0.8, 25 + Math.sin(a * 1.3) * r * 2, light(color, 0.3)); }
      for (let i = 0; i < 8; i++) { const y = 3 + i * 6 + (frame % 3); P.spike(17 + (i % 2 ? 11 : -11), y, 17 + (i % 2 ? 16 : -16), y - 3, 3, color); }
      return fin(P);
    });
  }
  // Textos de la partida (números de daño, avisos que flotan, metros de la flecha de la grieta, etiquetas de las flechas):
  // centrados en x y con su parte de arriba en y (en el sistema de coordenadas que tenga ctx). Desde el 02-12-2026, con la
  // letra del reloj de la partida (#hud-timer b en css/style.css): Galmuri11 en negrita, con un contorno oscuro (--ink) de
  // 2 px a los cuatro lados (como el del reloj; 1 px por debajo de 16) y una sombra negra al 50 % de 1/9 de su tamaño por
  // debajo (el reloj: 36 px, 2 y 4 px). Su tamaño, en píxeles de la pantalla (NUM_SIZE, desde la noche del 02-12-2026,
  // como lo pidió el usuario): a la escala normal (3 px de la pantalla por píxel del juego), 16 px los normales y 24 los
  // grandes (scale > 1: los críticos); a otra escala, en proporción (× u / 3, con u la escala redondeada). Galmuri11 solo
  // cae justa en su rejilla a 12 px o a un múltiplo: a 16, alguno de sus trazos queda 1 px más ancho que otro (sigue siendo
  // nítida: ver abajo). (Antes: un múltiplo de 12, el más cercano a 10 px del juego, 36 a la escala normal, y luego a 8,
  // 24; se veían demasiado grandes.) Se escribe desde un píxel entero (centrada con un ancho impar caería entre dos y
  // saldría borrosa). Cada texto (con su
  // color y su tamaño) se hace una vez en su lienzo (numSprite) y luego solo se copia (con más de 300 distintos se empieza
  // de cero; mientras no ha cargado la letra, no se guardan): su letra se escribe aparte (NUM_T) y se queda a todo o nada
  // en cada píxel (el navegador reparte cada borde entre dos columnas medio transparentes y salía algo borrosa); con ella,
  // píxel a píxel, el texto, su contorno (donde la letra queda a o px a un lado o arriba o abajo) y su sombra.
  // (Antes: Galmuri9 a 10 × u con una sombra abajo a la derecha; y hasta la mañana del 02-12-2026, una letra propia de
  // cifras de 3 × 5 píxeles.)
  const NUM_SIZE = { normal: 16, big: 24 }, NUM = new Map(), NUM_INK = [0x1c, 0x06, 0x34], NUM_T = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function numSprite(str, color, px) {
    const key = str + '|' + color + '|' + px;
    let c = NUM.get(key);
    if (c) return c;
    const font = '700 ' + px + 'px Galmuri11, monospace', o = px >= 16 ? 2 : 1, sh = Math.max(1, Math.round(px / 9));
    NUM_T.font = font;
    const W = Math.ceil(NUM_T.measureText(str).width) + 2 * o, H = Math.ceil(px * 1.25) + o + sh, T = NUM_T.canvas;
    if (T.width < W) T.width = W; if (T.height < H) T.height = H;
    NUM_T.clearRect(0, 0, W, H); NUM_T.font = font; NUM_T.textAlign = 'left'; NUM_T.textBaseline = 'top';
    NUM_T.fillStyle = color; const hex = NUM_T.fillStyle; // (su color, como #rrggbb)
    NUM_T.fillStyle = '#fff'; NUM_T.fillText(str, o, o);
    const src = NUM_T.getImageData(0, 0, W, H).data, mk = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) mk[i] = src[i * 4 + 3] >= 128 ? 1 : 0;
    const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mk[y * W + x] === 1;
    const out = new ImageData(W, H), D = out.data, cr = parseInt(hex.slice(1, 3), 16), cg = parseInt(hex.slice(3, 5), 16), cb = parseInt(hex.slice(5, 7), 16);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      if (mk[y * W + x]) { D[i] = cr; D[i + 1] = cg; D[i + 2] = cb; D[i + 3] = 255; }
      else if (at(x + o, y) || at(x - o, y) || at(x, y + o) || at(x, y - o)) { D[i] = NUM_INK[0]; D[i + 1] = NUM_INK[1]; D[i + 2] = NUM_INK[2]; D[i + 3] = 255; }
      else if (at(x, y - sh)) D[i + 3] = 128;
    }
    c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(out, 0, 0);
    c.o = o;
    if (!document.fonts || document.fonts.check(font)) { if (NUM.size > 300) NUM.clear(); NUM.set(key, c); }
    return c;
  }
  function number(ctx, x, y, str, color, scale = 1) {
    str = String(str);
    const m = ctx.getTransform(), u = Math.max(1, Math.round(m.a)), px = Math.max(8, Math.round(((scale > 1 ? NUM_SIZE.big : NUM_SIZE.normal) * u) / 3));
    const sx = m.a * x + m.c * y + m.e, sy = m.b * x + m.d * y + m.f, c = numSprite(str, color, px);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(c, Math.round(sx - c.width / 2), Math.round(sy) - c.o);
    ctx.restore();
  }
  function line(ctx, x0, y0, x1, y1, c, t) {
    ctx.fillStyle = c;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor(t / 2);
    for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / n) - o, Math.round(y0 + ((y1 - y0) * i) / n) - o, t, t);
  }
  // Flecha guía (16 ángulos) para señalar la grieta
  function arrow(color, ang) {
    const idx = ((Math.round((ang / (Math.PI * 2)) * ANG) % ANG) + ANG) % ANG;
    return memo('arr' + color + idx, () => {
      const P = new PBuf(13, 11);
      P.poly([[1, 3], [6, 3], [6, 0.5], [12, 5.5], [6, 10.5], [6, 8], [1, 8]], color);
      P.poly([[1, 3], [6, 3], [6, 0.5], [12, 5.5], [11, 5.5], [6, 2], [6, 4], [1, 4]], light(color, 0.45));
      const R = P.rotated((idx / ANG) * Math.PI * 2, 17);
      R.outline(0, '#140c18');
      return R.canvas();
    });
  }
  // (los cofres de antes, dibujados por código, están en _retirado/cofres-pixel-codigo/; el de ahora, en CHEST de js/game.js)
  SS.FX = { circ, ring, smoke, rift, drawRift, RIFT, pixCell, drawGuide, GUIDE, drawEdge, EDGE, number, line, arrow, preload };
})();
