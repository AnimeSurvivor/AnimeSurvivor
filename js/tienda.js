/* Anime Survivor — Tienda: la apertura de una caja (desde el 01-12-2026; sustituye a la animación de la Invocación, el
   sobre y el altar de js/gacha.js, que está en _retirado/invocacion/). Sigue el vídeo de referencia que trajo el usuario
   (una ruleta de objetos que frena bajo una marca y el objeto en grande), con la estética de la web: morado, recuadros de
   pixel art y letra Galmuri. A pantalla completa, en #case-anim, en tres partes:
   1. La caja (INTRO_T): aparece grande en el centro con la luz de su color; su llave entra desde abajo, se mete en la
      cerradura y gira; la caja tiembla y estalla en un destello.
   2. La ruleta (REEL_T): una tira de TILES personajes de ese anime, sorteados con las probabilidades de la caja (el que ha
      tocado, ya colocado en WIN_AT), pasa a toda velocidad por debajo de la marca dorada del centro y frena poco a poco,
      con un clic cada vez que un personaje cruza la marca, hasta pararse en el que ha tocado (en un punto al azar de su
      recuadro, como en la referencia). Se ilumina del color de su rareza y los demás se apagan (LAND_T; en Legendario y
      Único, además, la pantalla tiembla).
   3. El premio: el personaje grande en el centro, en reposo sobre un círculo de luz (hasta el 02-12-2026 pedía la
      celebración, cheer, que ninguna hoja tenía), con rayos y destellos del color de su rareza. A la izquierda, su anime, su nombre, su rareza y si es nuevo o repetido (y los ShuriKoins que da); a la
      derecha, la caja, la probabilidad que tenía de salir él y su rareza y las llaves que quedan; debajo, «Abrir otra» (si
      queda otra llave de esa caja) y «Volver a la Tienda».
   Tocar la pantalla (o Espacio, Intro) salta a la parte siguiente: de la caja a la ruleta y de la ruleta a su final. Esc
   también salta y, en el premio, cierra. El sorteo ya está hecho antes de empezar (Save.openBoxes): saltar no cambia nada.
   Varias cajas a la vez (x10 y x100, desde el 02-12-2026): la misma apertura (el título dice cuántas), la ruleta frena en
   el mejor personaje que ha salido (el de más rareza; entre iguales, uno nuevo) y el final es otro: todos los que han
   salido en una cuadrícula (todos uno a uno, aunque se repitan, con los repetidos seguidos; o, con «Agrupar repetidos en la invocación» en Ajustes,
   cada personaje una vez con las veces que ha salido: ver multiCards), cuántos son nuevos y los ShuriKoins de los
   repetidos.
   Fluidez (02-12-2026): la tira de la ruleta la mueve el compositor del navegador (Web Animations, con la frenada como
   curva de Bézier: BEZ), así que va suave a la frecuencia de la pantalla aunque el hilo principal esté ocupado; el bucle
   solo cuenta los clics (con la misma curva) y cambia de parte. Antes se movía cada fotograma con una variable CSS (--x),
   que obligaba a recalcular el estilo de todos los personajes de la tira. Los dibujos de la ruleta se preparan mientras
   se abre la caja (la ruleta está, invisible, desde el principio), y nada se anima con filtros. */
(function () {
  'use strict';
  const SS = window.SS;
  const $ = (s, r = document) => r.querySelector(s);
  // duración de cada parte (s; la ruleta, 5,6 y la frenada, 1,05 hasta el 02-12-2026: se veían algo lentas)
  const INTRO_T = 1.65, REEL_T = 4.8, LAND_T = 0.9;
  const TILES = 54, WIN_AT = 46; // personajes de la tira y dónde va el que ha tocado
  const START_AT = 3; // la tira empieza con este personaje bajo la marca
  // momentos de la caja (s): llega la llave, gira, estalla (con el CSS de #case-anim.p-intro, que lleva estos tiempos)
  const KEY_IN = 0.42, KEY_TURN = 0.82, BURST = 1.38;
  const fmt = (n) => Math.round(n).toLocaleString('es-ES');
  const pct = (n) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  const ic = (k) => SS.Icons.img(k, 3);
  const sfx = (k) => SS.Audio && SS.Audio.sfx(k);
  // frenada de la ruleta: sale lanzada y frena cada vez más despacio (como una rueda que se para sola). Una curva de
  // Bézier (la del compositor, BEZ) muy parecida a la de antes, 1 − (1 − x)^4,2: sale a 4,2 veces la velocidad media y
  // llega parada. ease(x): lo recorrido (0-1) en la fracción x del tiempo, con la misma curva (para los clics)
  const BEZ = [0.2, 0.84, 0.4, 1];
  function ease(x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const [x1, y1, x2, y2] = BEZ, bx = (t) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (bx(t) < x) lo = t; else hi = t; }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  }
  let cur = null; // la apertura en curso
  // el mejor de lo que ha salido: el de más rareza y, entre iguales, uno nuevo (en el que frena la ruleta)
  const bestOf = (list) => list.reduce((b, r) => (r.rarity > b.rarity || (r.rarity === b.rarity && r.isNew && !b.isNew) ? r : b), list[0]);
  // Lo que ha salido al abrir varias, para el final: todos, uno a uno, aunque se repitan (desde la noche del 08-12-2026,
  // a petición), y cada personaje con sus repetidos seguidos, salieran cuando salieran en la tirada (el que es nuevo, el
  // primero de los suyos); los personajes, de más a menos rareza, los nuevos primero y luego los que más han salido (entre
  // iguales, en el orden en que salieron). Con «Agrupar repetidos en la invocación» (Ajustes → Gráficos:
  // settings.groupDupes), en el mismo orden, cada personaje una sola vez con las veces que ha salido (n). (Hasta entonces:
  // con hasta 10, uno a uno en el orden de la tirada; con más, siempre agrupados)
  function multiCards(list) {
    const S = SS.Save && SS.Save.data && SS.Save.data.settings, m = new Map();
    for (const r of list) {
      const one = { id: r.id, rarity: r.rarity, isNew: r.isNew, n: 1 }, c = m.get(r.id);
      if (c) { c.n++; c.isNew = c.isNew || r.isNew; c.all.push(one); } else m.set(r.id, { id: r.id, rarity: r.rarity, isNew: r.isNew, n: 1, all: [one] });
    }
    const chars = [...m.values()].sort((a, b) => b.rarity - a.rarity || b.isNew - a.isNew || b.n - a.n);
    if (S && S.groupDupes) return chars;
    return chars.flatMap((c) => c.all.sort((a, b) => b.isNew - a.isNew));
  }

  // Personajes de la tira: sorteados como la caja (SS.boxRoll), sin el mismo dos veces seguidas si se puede, con el que
  // ha tocado en WIN_AT
  function stripIds(res) {
    const out = [];
    for (let i = 0; i < TILES; i++) {
      if (i === WIN_AT) { out.push(res.id); continue; }
      let id = SS.boxRoll(res.anime, res.box);
      for (let k = 0; k < 4 && (id === out[i - 1] || (i === WIN_AT - 1 && id === res.id)); k++) id = SS.boxRoll(res.anime, res.box);
      out.push(id);
    }
    return out;
  }
  // destellos de cuatro puntas alrededor del personaje del premio (sitio y ritmo al azar)
  function sparks(n) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 28 + Math.random() * 22;
      s += `<i class="co-sp" style="left:${(50 + Math.cos(a) * d).toFixed(1)}%;top:${(48 + Math.sin(a) * d * 0.9).toFixed(1)}%;--d:${(Math.random() * 2).toFixed(2)}s;--s:${(0.6 + Math.random() * 0.8).toFixed(2)}"></i>`;
    }
    return s;
  }

  // list: lo que ha salido (Save.openBoxes: [{ id, rarity, isNew, dupe, anime, box }, …]; vale también uno suelto).
  // opts: again() → { n, k, opts } (quedan n llaves k; opts, cuántas se pueden abrir: 1, 10, 100) o null; run(m) →
  // abrir m más iguales; done() → al cerrar
  function play(list, opts = {}) {
    if (cur) cur.stop();
    const el = $('#case-anim'); if (!el) return;
    if (!Array.isArray(list)) list = [list];
    const res = bestOf(list), multi = list.length > 1;
    const A = SS.ANIMES.find((a) => a.id === res.anime) || { name: '', icon: 'i_album' }, B = SS.BOX[res.box], K = SS.KEY[B.key];
    const R = SS.RARITY[res.rarity], C = SS.CHARS[res.id], o = SS.boxOdds(res.anime, res.box), BR = SS.RARITY[B.rar];
    const ids = stripIds(res);
    if (SS.Anim && SS.Anim.need && !multi) SS.Anim.need(res.id); // su hoja, para el premio (se descarga mientras gira la ruleta)
    // las fotos de la ruleta (y del final), ya pedidas: así están cuando se dibujan, mientras se abre la caja
    for (const id of new Set(ids.concat(list.map((r) => r.id)))) if (SS.PHOTOS && SS.PHOTOS[id] && SS.img) SS.img('assets/fotos/' + id + '.png');
    const head = `<div class="co-head"><small>${A.name}</small><b>${B.name}${multi ? ' x' + fmt(list.length) : ''}</b></div>`;
    const reelHtml = `<div class="co-reel"><div class="co-window"><div class="co-spot"></div><div class="co-strip">${ids.map((id, i) => `<div class="co-tile rar${SS.CHARS[id].rarity}${i === WIN_AT ? ' w' : ''}"><div class="co-tart">${SS.UI.charPhoto(id, 'hov')}</div><span>${SS.CHARS[id].short}</span></div>`).join('')}</div></div><div class="co-mark"><i></i></div></div>`;
    let winHtml;
    if (!multi) {
      const tag = res.isNew ? `<span class="co-new">${SS.UI.newTxt(res.id)}</span>` : `<span class="co-dup">Repetido · <b>+${fmt(res.dupe)} ShuriKoins</b></span>`;
      winHtml = `<div class="co-win rar${res.rarity}">
        <div class="co-l"><div class="co-anime">${ic(A.icon)}<span>${A.name}</span></div><div class="co-name">${C.name}</div><div class="co-rar"><span class="co-pill">${R.name}</span></div><div class="co-tag">${tag}</div></div>
        <div class="co-c"><div class="co-disc"></div>${sparks(12)}<div class="co-char">${SS.UI.charArt(res.id, 'co-art', 'idle')}</div></div>
        <div class="co-r panel">
          <div class="co-row"><small>Caja</small><b>${B.name}</b></div>
          <div class="co-row"><small>Probabilidad del personaje</small><b>${pct(o.per[res.rarity])}%</b></div>
          <div class="co-row"><small>Probabilidad de su rareza</small><b class="rtext rar${res.rarity}">${pct(o.tier[res.rarity])}%</b></div>
          <div class="co-row co-keys"><small>Llaves que te quedan</small><b>${ic('k_' + K.id)}<span class="co-kn"></span></b></div>
        </div>
        <div class="co-btns"></div>
      </div>`;
    } else {
      // el final de varias: título, resumen (por rareza, nuevos y ShuriKoins de los repetidos), la cuadrícula y los botones
      const cards = multiCards(list), news = list.filter((r) => r.isNew).length, ryo = list.reduce((s, r) => s + r.dupe, 0);
      const byR = SS.RARITY.map((Rr) => [Rr, list.filter((r) => r.rarity === Rr.id).length]).filter(([, n]) => n).reverse();
      winHtml = `<div class="co-multi rar${res.rarity}">
        <div class="cm-head"><div class="co-anime">${ic(A.icon)}<span>${A.name}</span></div><div class="cm-title">${B.name} <span>x${fmt(list.length)}</span></div>
          <div class="cm-sum">${byR.map(([Rr, n]) => `<span class="co-pill rar${Rr.id}">${Rr.name} <b>x${fmt(n)}</b></span>`).join('')}</div>
          <div class="cm-sub"><span class="co-new">${news ? (news === 1 ? '1 personaje nuevo' : fmt(news) + ' personajes nuevos') : 'Ningún personaje nuevo'}</span>${ryo ? `<span class="co-dup">Repetidos · <b>+${fmt(ryo)} ShuriKoins</b></span>` : ''}<span class="cm-keys">Llaves que te quedan ${ic('k_' + K.id)}<b class="co-kn"></b></span></div></div>
        <div class="cm-grid${cards.length > 10 ? ' many' : ''}">${cards.map((c, i) => `<div class="cm-c rar${c.rarity}${c.isNew ? ' new' : ''}" style="--i:${Math.min(i, 24)}"><div class="cm-art">${SS.UI.charPhoto(c.id, 'hov')}</div><span class="cm-n">${SS.CHARS[c.id].short}</span>${c.n > 1 ? `<b class="cm-x">x${fmt(c.n)}</b>` : ''}${c.isNew ? '<i class="cm-new">Nuevo</i>' : ''}</div>`).join('')}</div>
        <div class="co-btns"></div>
      </div>`;
    }
    el.innerHTML = `<div class="co-veil"></div><div class="co-rays"></div>${head}
      <div class="co-intro"><div class="co-halo"></div><img class="co-box" src="${SS.boxImg(res.anime, res.box)}" alt="" draggable="false"><img class="co-key" src="assets/tienda/llaves/${K.id}.png" alt="" draggable="false"></div>
      ${reelHtml}${winHtml}
      <div class="co-flash"></div><div class="co-hint">Toca para saltar</div>`;
    el.style.setProperty('--bc', BR.text || BR.color); // luz de la caja (el color de su categoría)
    el.style.setProperty('--wc', R.text || R.color); // y la del premio (el de su rareza; con varias, la del mejor)
    el.className = 'p-intro' + (multi ? ' multi' : '');
    el.classList.remove('hidden');
    if (SS.UI.holdBg) SS.UI.holdBg(true); // el fondo animado del menú, quieto debajo
    // (y, en el móvil, sin pintar: lo de debajo, la Tienda entera con sus capas, gastaba memoria de la tarjeta gráfica
    // aunque no se viera; ver body.caja-abierta en css/pixelglass.css)
    document.body.classList.add('caja-abierta');
    const strip = $('.co-strip', el), win = $('.co-window', el), tiles = strip.children;
    let phase = 'intro', t = 0, last = performance.now(), running = true, raf = 0, fired = {}, reel = null, lastIdx = -1, anim = null;
    // medidas de la ruleta (en px de CSS): ancho de cada personaje con su hueco (step), dónde frena (end) y la ventana
    const measure = () => {
      const tw = tiles[0].offsetWidth, gap = parseFloat(getComputedStyle(strip).columnGap) || 0, step = tw + gap;
      const off = reel ? reel.off : (Math.random() - 0.5) * 0.76; // dónde se para dentro del recuadro (±38 %)
      reel = { tw, step, off, start: START_AT * step + tw / 2, end: WIN_AT * step + tw / 2 + off * tw, ww: win.clientWidth };
    };
    // la tira con x (px de la tira) bajo la marca, en píxeles enteros de la pantalla (nítida)
    const dpr = () => window.devicePixelRatio || 1;
    const tf = (x) => `translate3d(${Math.round((reel.ww / 2 - x) * dpr()) / dpr()}px,0,0)`;
    // el giro: una animación del compositor de start a end con la frenada (BEZ), desde el momento at (s)
    const spin = (at) => {
      if (anim) anim.cancel();
      anim = strip.animate([{ transform: tf(reel.start) }, { transform: tf(reel.end) }], { duration: REEL_T * 1000, easing: `cubic-bezier(${BEZ.join(',')})`, fill: 'forwards' });
      anim.currentTime = Math.min(REEL_T, at) * 1000;
    };
    const reelT = () => (anim && anim.currentTime !== null ? anim.currentTime / 1000 : REEL_T);
    const onResize = () => {
      if (phase === 'reel') { const at = reelT(); measure(); spin(at); }
      else if (phase === 'land' || phase === 'win') { measure(); strip.style.transform = tf(reel.end); }
    };
    const startReel = () => {
      phase = 'reel'; t = 0; el.classList.remove('p-intro'); el.classList.add('p-reel');
      measure(); spin(0); lastIdx = Math.floor(reel.start / reel.step);
    };
    const land = () => {
      phase = 'land'; t = 0;
      strip.style.transform = tf(reel.end); if (anim) { anim.cancel(); anim = null; } // (quieta, ya en su sitio)
      el.classList.add('p-land'); tiles[WIN_AT].classList.add('on');
      sfx(res.rarity >= 3 ? 'epic' : 'reveal');
      if (res.rarity >= 3) { sfx('boom'); el.classList.add('shake'); }
    };
    const reveal = () => {
      phase = 'win'; t = 0; el.classList.remove('p-reel', 'p-land', 'shake'); el.classList.add('p-win');
      if (res.rarity >= 3) el.classList.add('big');
      sfx('levelup');
      buttons();
    };
    // botones del final: abrir más (1, 10 o 100, las que se puedan pagar con las llaves que quedan, por si se abrió
    // alguna en medio) y volver
    const buttons = () => {
      const kn = $('.co-kn', el); if (kn) kn.textContent = fmt(SS.Save.keyCount(K.id));
      const a = opts.again ? opts.again() : null, ns = a && a.n ? a.opts || [1] : [];
      // (las llaves que quedan van aparte: en el botón, un número suelto confundía)
      // (.n1: su texto acaba en «1», ver .btn.n1 en css/style.css)
      const again = ns.map((m) => `<button class="btn green big${ns.length > 1 && m === 1 ? ' n1' : ''}" data-act="again" data-n="${m}">${ic('k_' + a.k)}<span>${ns.length === 1 ? 'Abrir otra' : 'Abrir x' + m}</span></button>`).join('');
      $('.co-btns', el).innerHTML = again + '<button class="btn ghost big" data-act="close">Volver a la Tienda</button>';
    };
    const skip = () => {
      if (phase === 'intro') { sfx('burst'); startReel(); }
      else if (phase === 'reel') { if (anim) anim.finish(); }
      else if (phase === 'land') reveal();
    };
    const stop = () => {
      running = false; cancelAnimationFrame(raf); cur = null; if (anim) anim.cancel();
      el.classList.add('hidden'); el.className = 'hidden'; el.innerHTML = ''; el.onclick = null;
      document.removeEventListener('keydown', onKey, true); window.removeEventListener('resize', onResize);
      if (SS.UI.holdBg) SS.UI.holdBg(false);
      document.body.classList.remove('caja-abierta');
    };
    const close = () => { stop(); if (opts.done) opts.done(); };
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (phase === 'win') { sfx('click'); close(); } else skip(); }
      else if ((e.key === ' ' || e.key === 'Enter') && phase !== 'win') { e.preventDefault(); skip(); }
    };
    el.onclick = (e) => {
      const b = e.target.closest && e.target.closest('[data-act]');
      if (b) {
        e.stopPropagation(); sfx('click');
        if (b.dataset.act === 'close') close();
        else if (b.dataset.act === 'again') { const run = opts.run, m = +b.dataset.n || 1; stop(); if (!run || !run(m)) { if (opts.done) opts.done(); } }
        return;
      }
      if (phase !== 'win') skip();
    };
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize);
    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now; t += dt;
      if (phase === 'intro') {
        const at = (k, s) => { if (t >= k && !fired[s]) { fired[s] = 1; sfx(s); } };
        at(0.05, 'swoosh'); at(KEY_IN, 'clank'); at(KEY_TURN, 'unlock'); at(BURST, 'burst');
        if (t >= INTRO_T) startReel();
      } else if (phase === 'reel') {
        // (dónde va la tira, con la curva del compositor, solo para los clics)
        const k = Math.min(1, reelT() / REEL_T), x = reel.start + (reel.end - reel.start) * ease(k);
        const idx = Math.floor((x + (reel.step - reel.tw) / 2) / reel.step); // el personaje bajo la marca
        if (idx !== lastIdx) { lastIdx = idx; sfx('tick'); }
        if (k >= 1) land();
      } else if (phase === 'land' && t >= LAND_T) reveal();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    cur = { stop };
  }

  SS.Cajas = { play };
})();
