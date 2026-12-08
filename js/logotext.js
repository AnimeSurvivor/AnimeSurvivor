/* Anime Survivor — letra del menú principal al estilo del logo (30-11-2026)
   Los títulos de los tres recuadros de la pantalla principal (opciones del menú, nombre del protagonista, título y cifras
   de sus récords) se dibujan como el logo («ANIME» / «SURVIVOR»): letras gruesas y estrechas, derechas, con degradado,
   bisel claro arriba, contorno morado oscuro y sombra. Todo en pixel art de verdad, sin un solo píxel borroso:
   - La forma de cada letra sale de Galmuri11 en negrita, la letra de la web (desde el 02-12-2026; antes, Jersey 10, que
     se quitó para que toda la web vaya solo con Galmuri11 y Galmuri9; desde esa noche, solo con Galmuri11): se escribe muy grande en un lienzo aparte y se lee
     el centro de cada uno de sus píxeles (así da igual cómo suavice el navegador el texto). Sus píxeles miden 1/12 de su
     tamaño.
   - Entre letra y letra, un píxel más que en la letra (SPACING): cada letra se escribe por separado, a un número
     entero de píxeles de la anterior.
   - Va derecha. (El 30-11-2026 se pudo inclinar en escalones de un píxel, SLANT, y lo estuvo un rato, como el logo;
     luego quedó derecha y la inclinación se quitó el 02-12-2026.)
   - Se pinta a u × u píxeles de la pantalla por píxel de la letra (u = escala × devicePixelRatio, redondeado), así que en
     cualquier pantalla cada píxel cae justo en los de la pantalla.
   El texto sigue en la página (oculto a la vista, para lectores de pantalla y para buscar) y, mientras la letra no ha
   llegado, se ve tal cual. Los subtítulos y demás textos pequeños de esos recuadros van en Galmuri11 en el HTML, a 12 px. */
(function () {
  'use strict';
  const SS = window.SS;
  const FONT = 'Galmuri11';
  const K = 8; // píxeles del lienzo de muestreo por cada píxel de la letra (de ancho)
  const SPACING = 1; // píxeles de la letra de más entre letra y letra
  // La letra: Galmuri11 negrita, de píxeles cuadrados de 1/12 de su tamaño (pxw, pxh); cap, acc, desc: filas de las
  // mayúsculas (11; los ideogramas y el hangul, también), de las tildes sobre ellas (3) y de lo que baja bajo la base (2)
  const LETTER = { css: (S) => `700 ${S}px ${FONT}`, check: `700 12px ${FONT}`, pxw: 1 / 12, pxh: 1 / 12, cap: 11, acc: 3, desc: 2 };
  const fontOf = () => LETTER;
  // el texto en el idioma elegido (js/i18n.js; en español, el mismo)
  const T = (s) => (SS.I18N ? SS.I18N.tr(s) : s);
  // estilos del logo: degradado de arriba abajo (de la fila de arriba de las mayúsculas a la base), bisel (hi: los píxeles
  // con hueco encima; lo: con hueco debajo), contorno y sombra
  const STYLES = {
    gold: { fill: ['#fff7b0', '#ffec5a', '#ffd21f', '#ffb300', '#ff8a1a', '#ff6a10'], hi: '#fffbe0', lo: '#d84a00', outline: '#1c0634', shadow: '#0b0114' }, // «ANIME»
    lav: { fill: ['#ffffff', '#f7ecff', '#eadaff', '#d9c0fb', '#c8a8ee', '#b58ce6'], hi: '#ffffff', lo: '#9566d8', outline: '#1c0634', shadow: '#0b0114' }, // «SURVIVOR»
  };
  // (el estilo «num», con las cifras compactas de 8 filas, SQUEEZE, que ya no usaba nada, se quitó el 02-12-2026)
  const glyphs = new Map(); // texto → su mapa de píxeles
  const canvases = new Map(); // texto|estilo|escala|u → lienzo ya pintado

  // el texto escrito con la letra, píxel a píxel: { w, h, base (fila de la base), cap (filas de las mayúsculas), px
  // (Uint8Array w × h) }
  function bitmap(text) {
    const F = fontOf(text);
    if (glyphs.has(text)) return glyphs.get(text);
    const CAP = F.cap, S = K / F.pxw, VY = S * F.pxh; // tamaño de la letra en el lienzo y alto de un píxel suyo
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const font = F.css(S);
    g.font = font;
    const m = g.measureText(text);
    // (como mínimo, todas las filas que se dibujan: tildes, mayúsculas y lo que baja; un «—» o un «.» no llegan tan alto)
    const asc = Math.max(CAP + F.acc + 1, Math.ceil(m.actualBoundingBoxAscent / VY) + 1), desc = Math.max(F.desc + 1, Math.ceil(Math.max(0, m.actualBoundingBoxDescent) / VY) + 1);
    // cada letra, a su avance (un número entero de píxeles) y SPACING píxeles más allá de la anterior
    const chars = [...text], adv = chars.map((ch) => Math.round(g.measureText(ch).width / K) + SPACING);
    const W = adv.reduce((s, a) => s + a, 0) + 3, H = asc + desc;
    c.width = W * K; c.height = Math.ceil(H * VY);
    g.font = font; g.fillStyle = '#000'; g.textBaseline = 'alphabetic';
    const baseY = asc * VY;
    let cx = 1;
    chars.forEach((ch, i) => { g.fillText(ch, cx * K, baseY); cx += adv[i]; });
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const px = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      const cy = Math.floor(baseY - (asc - y - 0.5) * VY);
      if (cy < 0 || cy >= c.height) continue;
      for (let x = 0; x < W; x++) px[y * W + x] = d[(cy * c.width + Math.floor((x + 0.5) * K)) * 4 + 3] > 127 ? 1 : 0;
    }
    const r = { w: W, h: H, base: asc, cap: CAP, F, px };
    glyphs.set(text, r);
    return r;
  }

  // el lienzo del texto con un estilo, a «scale» px CSS por píxel de la letra
  function render(text, style, scale) {
    const dpr = window.devicePixelRatio || 1, u = Math.max(1, Math.round(scale * dpr));
    const key = text + '|' + style + '|' + scale + '|' + u;
    if (canvases.has(key)) return canvases.get(key);
    const st = STYLES[style] || STYLES.lav, B = bitmap(text);
    let left = B.w, right = -1;
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (B.px[y * B.w + x]) { if (x < left) left = x; if (x > right) right = x; }
    const out = document.createElement('canvas');
    out.setAttribute('aria-hidden', 'true'); out.className = 'lt-cv';
    if (right < 0) { out.width = out.height = 1; canvases.set(key, out); return out; }
    // filas: siempre las mismas para todos los textos (de las tildes sobre las mayúsculas a lo que baja la «g»), así todos
    // los dibujos miden lo mismo de alto y su base cae a la misma altura
    const ACC = B.F.acc, DESC = B.F.desc;
    const top = B.base - B.cap - ACC, bot = B.base - 1 + DESC;
    const P = 2; // margen: contorno (1) y sombra (1)
    const OW = right - left + 1 + 2 * P, OH = bot - top + 1 + 2 * P;
    const L = new Uint8Array(OW * OH); // la letra
    for (let y = Math.max(0, top); y <= Math.min(B.h - 1, bot); y++) for (let x = left; x <= right; x++) if (B.px[y * B.w + x]) L[(y - top + P) * OW + (x - left + P)] = 1;
    const at = (x, y) => (x >= 0 && y >= 0 && x < OW && y < OH ? L[y * OW + x] : 0);
    const near = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (at(x + dx, y + dy)) return true; return false; };
    // degradado: de la fila de arriba de las mayúsculas (10 píxeles sobre la base) a la base
    const r0 = B.base - B.cap - top + P, r1 = B.base - 1 - top + P, F = st.fill;
    const fillAt = (y) => F[Math.min(F.length - 1, Math.max(0, Math.round(((y - r0) / Math.max(1, r1 - r0)) * (F.length - 1))))];
    const col = new Array(OW * OH).fill(null);
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
      if (at(x, y)) col[y * OW + x] = !at(x, y - 1) ? st.hi : !at(x, y + 1) ? st.lo : fillAt(y);
      else if (near(x, y)) col[y * OW + x] = st.outline;
      else if (near(x - 1, y - 1)) col[y * OW + x] = st.shadow; // sombra: el contorno, un píxel abajo y a la derecha
    }
    out.width = OW * u; out.height = OH * u;
    const q = out.getContext('2d');
    for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) { const c = col[y * OW + x]; if (c) { q.fillStyle = c; q.fillRect(x * u, y * u, u, u); } }
    out.style.width = (OW * u) / dpr + 'px'; out.style.height = (OH * u) / dpr + 'px';
    // en la página ocupa solo las mayúsculas con su contorno y su sombra: las tildes y lo que baja la «g» sobresalen
    // (como en un texto con line-height: 1), así el dibujo no hace más alta la línea
    // (solo arriba y abajo: a los lados manda el CSS, p. ej. margin: 0 auto para centrar el nombre del personaje en su
    // placa; hasta el 30-11-2026 aquí iba el margin entero, con 0 a los lados, y el nombre quedaba a la izquierda)
    out.style.marginTop = -((ACC + P - 1) * u) / dpr + 'px'; out.style.marginBottom = -((DESC + P - 2) * u) / dpr + 'px';
    canvases.set(key, out);
    return out;
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ready = (text) => document.fonts.check(fontOf(text).check, text);
  // pone en el elemento el texto con la letra del logo (en el idioma elegido): su texto queda (oculto a la vista cuando
  // está el dibujo) y, si la letra aún no ha llegado, se dibuja al llegar (y se avisa con «after», p. ej. para volver a
  // medir el menú)
  function put(el, text, style, scale, after) {
    if (!el) return;
    text = T(String(text));
    el.classList.add('lt');
    const same = el.dataset.lt === text + '|' + style + '|' + scale;
    if (!same) { el.dataset.lt = text + '|' + style + '|' + scale; el.innerHTML = `<span class="lt-txt" translate="no">${esc(text)}</span>`; /* (ya traducido: js/i18n.js no lo vuelve a tocar) */ el.classList.remove('lt-on'); }
    const draw = () => {
      if (!el.isConnected || el.dataset.lt !== text + '|' + style + '|' + scale) return;
      const cv = render(text, style, scale);
      const old = el.querySelector('.lt-cv');
      if (old !== cv) { if (old) old.remove(); el.append(cv); }
      el.classList.add('lt-on');
    };
    if (ready(text)) draw();
    else document.fonts.load(fontOf(text).check, text).then(() => { draw(); if (after) after(); }).catch(() => {});
  }
  // ancho (px CSS) con que se dibujaría, sin pintarlo (para elegir la escala que cabe)
  function width(text, scale) {
    text = T(String(text));
    if (!ready(text)) return 0;
    const B = bitmap(text); let left = B.w, right = -1;
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) if (B.px[y * B.w + x]) { if (x < left) left = x; if (x > right) right = x; }
    if (right < 0) return 0;
    return (right - left + 1 + 4) * scale;
  }
  SS.LogoText = { put, render, width, ready, FONT };
})();
