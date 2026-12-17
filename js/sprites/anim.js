/* Anime Survivor — animación de los personajes a partir de sus hojas.
   Los recortes y anclas de cada fotograma vienen de SS.CHAR_SHEETS (js/data/charsheets.js, generado por
   tools/pack-characters.ps1) y qué fotogramas forman cada animación, de la ficha del personaje. Los jefes de las
   grietas, igual, con el id 'boss:<id>': sus recortes en SS.BOSS_SHEETS (js/data/bosssheets.js) y su ficha en
   SS.BOSSES (js/data/levels.js); y el jefe final, con 'final:<id>' (su ficha, SS.FINAL_BOSS). Formato de la ficha:
     sheet: { k: px de la hoja por px del juego (o h: altura en px del juego del primer fotograma),
              anims: { nombre: { row: 'idle' (fila de la hoja por nombre o número) y pick: [índices] opcional,
                                 o f: [[fila, columna], …]; fps, once,
                                 hit: fotograma en que golpea (ataques),
                                 ev: [eventos sincronizados, ver evento más abajo] } },
              dirAnims: { nombre: { rows: ['idle-1', 'idle-2'], side: 2, fps, once, hit, ev } } (opcional) }
   Las 8 direcciones, siempre en este orden: 0 arriba, 1 arriba-derecha, 2 derecha, 3 abajo-derecha, 4 abajo,
   5 abajo-izquierda, 6 izquierda, 7 arriba-izquierda (cada una con su propio dibujo: las de la izquierda no se reflejan).
   - Animaciones en 8 direcciones (dirAnims; Luffy y Naruto, el de PixelLab): en su hoja cada COLUMNA es una dirección y cada FILA, un fotograma;
     rows: las filas que forman la animación, en orden (se pueden repetir). En partida, el jugador la dibuja en la
     dirección en la que mira (P.look); en el resto (menús, enemigos) se usa la columna `side` (por defecto 2, la de la
     derecha), reflejada hacia la izquierda como las demás. anims[nombre].dirs = [8 listas de fotogramas]; sus eventos
     (ev) y su punta son los de la columna `side`. Si una animación está en anims y en dirAnims, manda dirAnims.
   Las hojas son pixel art (exportadas de PixelLab): cuando cada píxel de la hoja ocupa un número entero de píxeles de
   pantalla se dibuja directamente sin suavizado; si la proporción no es entera, cada fotograma se amplía sin suavizar
   al múltiplo entero siguiente y se reduce con suavizado a su tamaño (píxeles cuadrados y nítidos, solo sus bordes
   suavizados), y se guarda ya hecho. crisp: la escala entera más cercana, si no lo cambia de tamaño más de un 10 %.
   (Las hojas en alta resolución, hd, las vistas de cada animación en 8 direcciones, views y sway, las vistas fijas,
   dirs, la caída al acabar una animación, fall, y los efectos de la hoja fx.webp ligados a los fotogramas, ev.fx, se
   quitaron el 02-12-2026: ninguna hoja los usaba)
   Evento (ligado a una animación):
     { f: fotograma (o t: segundos), x, y: posición en px del juego respecto a los pies (mirando a la derecha; at:
       'reach' = respecto a la punta de ese fotograma, el pie de una patada), shake: temblor de cámara en partida,
       ring: color de un anillo que se expande desde ese punto en partida (ringR: radio, ringW: grosor, life: segundos) } */
(function () {
  'use strict';
  const SS = window.SS;
  const imgs = {}, sets = {}, wait = {}, failed = {}, blobs = {};
  // De dónde sale una hoja: la ficha (ch, con su sheet) y los recortes (S). Un personaje, por su id; un jefe de las
  // grietas, por 'boss:<id>' (así un jefe puede llamarse como un personaje sin mezclarse con él); el jefe final, por
  // 'final:<id>' (05-12-2026; el jefe final: Shenron, antes Calamidad Inmortal): su ficha es SS.FINAL_BOSS (js/game.js) y sus recortes, los de
  // SS.BOSS_SHEETS[id] (no está en SS.BOSSES: si no, saldría también en las grietas y como jefe del mapa)
  const BOSS = 'boss:', FINAL = 'final:';
  function src(id) {
    if (String(id).startsWith(BOSS)) { const b = id.slice(BOSS.length); return { ch: SS.BOSSES && SS.BOSSES[b], S: SS.BOSS_SHEETS && SS.BOSS_SHEETS[b] }; }
    if (String(id).startsWith(FINAL)) { const b = id.slice(FINAL.length); return { ch: SS.FINAL_BOSS, S: SS.BOSS_SHEETS && SS.BOSS_SHEETS[b] }; }
    return { ch: SS.CHARS[id], S: SS.CHAR_SHEETS && SS.CHAR_SHEETS[id] };
  }

  // Las hojas se descargan cuando hacen falta, la primera vez que se piden (get o need), y se quedan guardadas. Antes se
  // descargaban todas al arrancar: con 71 personajes eran ~680 MB (cada hoja, ~3000×3800 px y ~9 MB) antes de poder jugar.
  // need(id): promesa con sus animaciones cuando ha cargado (null si no tiene hoja o no se pudo cargar).
  // Se descarga con fetch y la imagen se crea desde ese archivo (blob): así, quien necesite descodificarla fuera del hilo
  // principal (el fondo del menú, con createImageBitmap) usa el mismo archivo sin volver a descargarlo. El archivo se
  // guarda 30 s y se suelta. Sin fetch (abriendo index.html con doble clic), la imagen se carga directamente.
  // Si no se pudo descargar (el servidor parado un momento, la red…), pasados SS.IMG_RETRY ms (4 s) se vuelve a pedir la
  // próxima vez que haga falta (get o need), con ?r= para que no la sirva la caché: antes se daba por perdida para siempre
  // (y un jefe de las grietas sin hoja no salía nunca).
  const RETRY = SS.IMG_RETRY || 4000, tries = {};
  function need(id) {
    if (wait[id] && failed[id] && Date.now() - failed[id] > RETRY) { delete wait[id]; delete failed[id]; }
    if (wait[id]) return wait[id];
    const S = src(id).S;
    if (!S) return (wait[id] = Promise.resolve(null));
    tries[id] = (tries[id] || 0) + 1;
    const url0 = tries[id] > 1 ? S.src + (S.src.includes('?') ? '&' : '?') + 'r=' + Date.now() : S.src;
    return (wait[id] = new Promise((res) => {
      const fail = () => { failed[id] = Date.now(); console.warn('Hoja de animación no descargada (se reintentará):', S.src); res(null); };
      const viaImg = (src, url) => {
        const im = new Image();
        im.onload = () => { imgs[id] = im; if (url) URL.revokeObjectURL(url); res(get(id)); };
        im.onerror = () => { if (url) { URL.revokeObjectURL(url); delete blobs[id]; viaImg(url0); } else fail(); };
        im.src = src;
      };
      if (window.fetch && window.URL && URL.createObjectURL && location.protocol !== 'file:') {
        fetch(url0).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => {
          blobs[id] = b; setTimeout(() => { delete blobs[id]; }, 30000);
          const u = URL.createObjectURL(b); viaImg(u, u);
        }, () => viaImg(url0));
      } else viaImg(url0);
    }));
  }
  // el archivo de su hoja recién descargado (para createImageBitmap), si aún se guarda
  const blob = (id) => blobs[id] || null;
  // varias a la vez (sin ids, ninguna: ya no se cargan todas al arrancar)
  const load = (ids) => Promise.all((ids || []).map(need));
  // ¿ya está descargada? (get la devuelve)
  const ready = (id) => !!imgs[id];
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Animaciones de un personaje: { id, img, h (altura en px del juego), k (px de hoja por px del juego), anims }.
  // Si su hoja aún no ha cargado, devuelve null y empieza a descargarla.
  function get(id) {
    if (sets[id]) return sets[id];
    const { ch, S } = src(id);
    if (!ch || !ch.sheet || !S) return null;
    if (!imgs[id]) { if (!failed[id] || Date.now() - failed[id] > RETRY) need(id); return null; }
    const fr = (v) => ({ x: v[0], y: v[1], w: v[2], h: v[3], ax: v[4], ay: v[5], rx: v[6] === undefined ? v[2] : v[6], ry: v[7] === undefined ? v[5] / 2 : v[7] });
    const rows = S.rows.map((r) => r.map(fr));
    const rowOf = (r) => (typeof r === 'string' ? (S.names || []).indexOf(r) : r);
    const first = S.rows[0][0][5] - (S.pad || 2); // altura del primer fotograma (de pie) en px de la hoja
    const k = ch.sheet.k || first / ch.sheet.h;
    const anims = {};
    for (const n in ch.sheet.anims) {
      const a = ch.sheet.anims[n], fps = a.fps || 8;
      let f;
      if (a.row !== undefined) { const r = rows[rowOf(a.row)]; f = r ? (a.pick ? a.pick.map((i) => r[i]) : r.slice()) : []; }
      else f = (a.f || []).map(([r, c]) => rows[r] && rows[r][c]);
      f = f.filter(Boolean); if (!f.length) continue;
      anims[n] = Object.assign({}, a, { f, fps, once: !!a.once, dur: f.length / fps });
    }
    // animaciones en 8 direcciones: cada fotograma es una fila de la hoja y cada dirección, una columna
    for (const n in ch.sheet.dirAnims || {}) {
      const a = ch.sheet.dirAnims[n], fps = a.fps || 8, rs = (a.rows || []).map((r) => rows[rowOf(r)]);
      if (!rs.length || rs.some((r) => !r || r.length < 8)) continue;
      const dirs = []; for (let d = 0; d < 8; d++) dirs.push(rs.map((r) => r[d]));
      anims[n] = Object.assign({}, a, { f: dirs[a.side === undefined ? 2 : a.side], dirs, fps, once: !!a.once, dur: rs.length / fps });
    }
    if (!anims.idle) return null;
    // Mismo tamaño para todos los personajes (SS.CHAR_SIZE, desde el 03-12-2026): su k sale de lo que mide de pie (la
    // mediana de la altura de sus fotogramas de reposo, la columna `side`, como el fondo del menú) para que mida
    // CHAR_SIZE px del juego, sea cual sea el k de su ficha. Los jefes, no: van a su tamaño (BOSS_SIZE; el final, el suyo)
    let kk = k;
    if (SS.CHAR_SIZE > 0 && !String(id).startsWith(BOSS) && !String(id).startsWith(FINAL)) {
      const pad = S.pad || 2, hs = anims.idle.f.map((f) => f.ay - pad).sort((p, q) => p - q), mid = hs[Math.floor(hs.length / 2)];
      if (mid > 0) kk = mid / SS.CHAR_SIZE;
    }
    return (sets[id] = { id, img: imgs[id], k: kk, h: first / kk, anims });
  }
  // ¿tiene hoja de animación? (aunque aún no se haya descargado; no, si falló al cargar)
  const has = (id) => { const { ch, S } = src(id), sh = ch && ch.sheet; return !!(sh && ((sh.anims && sh.anims.idle) || (sh.dirAnims && sh.dirAnims.idle)) && S && (!failed[id] || Date.now() - failed[id] > RETRY)); };

  // Fotograma de la animación `name` en el instante t (si no existe, la de reposo); dir: dirección (0-7) si la animación
  // la tiene en 8 direcciones (si no, la de lado)
  function frame(set, name, t, dir) {
    const a = set.anims[name] || set.anims.idle, i = Math.max(0, Math.floor(t * a.fps)), fr = dir !== undefined && a.dirs ? a.dirs[dir] : a.f;
    return fr[a.once ? Math.min(fr.length - 1, i) : i % fr.length];
  }
  const anim = (set, name) => set.anims[name] || set.anims.idle;
  // (pose, el fotograma con el giro y la elevación de la caída, fall, se quitó con ella el 02-12-2026: ahora, frame)

  // Fotograma a r px de lienzo por px de la hoja: ampliado, primero sin suavizar al múltiplo entero siguiente (píxeles
  // cuadrados y nítidos) y luego reducido con suavizado a su tamaño (solo se suavizan los bordes de cada píxel); más
  // pequeño que la hoja, reducido por mitades (sin perder detalle)
  function scaled(set, f, r) {
    // (_lk / _lc: el último que se pidió, sin buscarlo en su caché; release lo suelta con ella)
    const key = Math.round(r * 2000);
    if (f._lk === key && f._lc) return f._lc;
    const m = f._hd || (f._hd = new Map());
    let c = m.get(key); if (c) { f._lk = key; f._lc = c; return c; }
    if (m.size > 5) m.clear();
    const tw = Math.max(1, Math.round(f.w * r)), th = Math.max(1, Math.round(f.h * r));
    let src = set.img, sx = f.x, sy = f.y, sw = f.w, sh = f.h;
    if (r > 1) {
      const n = Math.ceil(r), t = canvas(sw * n, sh * n), x = t.getContext('2d');
      x.imageSmoothingEnabled = false; x.drawImage(src, sx, sy, sw, sh, 0, 0, sw * n, sh * n);
      src = t; sx = 0; sy = 0; sw *= n; sh *= n;
    }
    while (sw >= tw * 2 && sh >= th * 2) {
      const hw = Math.ceil(sw / 2), hh = Math.ceil(sh / 2), t = canvas(hw, hh), x = t.getContext('2d');
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, sx, sy, sw, sh, 0, 0, hw, hh);
      src = t; sx = 0; sy = 0; sw = hw; sh = hh;
    }
    const cv = canvas(tw, th), x = cv.getContext('2d');
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, sx, sy, sw, sh, 0, 0, tw, th);
    c = { cv, ax: Math.round((f.ax * tw) / f.w), ay: Math.round((f.ay * th) / f.h) };
    m.set(key, c); f._lk = key; f._lc = c;
    return c;
  }
  // Silueta de un color (blanca: destello al recibir un golpe)
  function silOf(src, sx, sy, sw, sh, color = '#ffffff') {
    const c = canvas(sw, sh), x = c.getContext('2d'); x.drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, sw, sh);
    return c;
  }
  // Contorno de un color (el borde rojo de los enemigos): su silueta ensanchada w px (copias desplazadas dentro de un
  // círculo de radio w), en un lienzo w px más grande por cada lado. Se dibuja detrás del fotograma
  function olOf(src, sx, sy, sw, sh, color, w) {
    const s = silOf(src, sx, sy, sw, sh, color), c = canvas(sw + 2 * w, sh + 2 * w), x = c.getContext('2d');
    for (let dy = -w; dy <= w; dy++) for (let dx = -w; dx <= w; dx++) if (dx * dx + dy * dy <= w * w + w) x.drawImage(s, w + dx, w + dy);
    return c;
  }
  // El fotograma ya reducido (cv) con su contorno detrás (con su opacidad a) en un solo lienzo, w px más grande por cada
  // lado: así cada enemigo es una sola imagen al dibujarlo, no dos (28-11-2026, para que no baje la fluidez con muchos)
  function withOl(cv, color, w, a) {
    const ol = olOf(cv, 0, 0, cv.width, cv.height, color, w), x = ol.getContext('2d');
    if (a < 1) { x.globalCompositeOperation = 'destination-in'; x.fillStyle = 'rgba(0,0,0,' + a + ')'; x.fillRect(0, 0, ol.width, ol.height); x.globalCompositeOperation = 'source-over'; }
    x.drawImage(cv, w, w);
    return ol;
  }

  // Pixel art: escala del dibujo (cerca de 1) con la que cada píxel de la hoja ocupa un número entero de píxeles del lienzo
  // (rs: px del lienzo por px del juego), si no lo agranda ni lo encoge más de un 10 %; si no, 1 (a su tamaño: ver
  // scaled)
  function crisp(set, rs) {
    const r = rs / set.k, s = Math.max(1, Math.round(r)) / r;
    return Math.abs(s - 1) <= 0.1 ? s : 1;
  }

  // ¿Dibujar el fotograma f así (o.rs, o.scale, como en draw) puede hacerse sin la hoja? Sí si ya está reducido a ese
  // tamaño en su caché (scaled); a escala entera se dibuja siempre desde la hoja. (Para no dibujar desde una hoja que el
  // navegador tendría que descodificar en ese momento: ver animSrc en js/ui.js)
  function cached(set, f, o = {}) {
    const r = (o.rs || 1) / (set.k / (o.scale || 1));
    if (r >= 1 && Math.abs(r - Math.round(r)) < 0.02) return false;
    const key = Math.round(r * 2000);
    return (f._lk === key && !!f._lc) || !!(f._hd && f._hd.has(key));
  }

  // Dibuja el fotograma f con los pies en (x, y), en px del juego. face < 0: mirando a la izquierda (la hoja mira a la derecha).
  // o.rs: px de lienzo por px del juego, o.scale, o.alpha, o.flash, o.outline: { c: color,
  // w: grosor en px del lienzo, a: opacidad } (un contorno detrás del dibujo; se guarda con el fotograma reducido),
  // o.tint: { c: color, a: opacidad } (un velo de ese color encima, en su silueta: los enemigos que arden;
  // cada color, guardado con el fotograma)
  function draw(ctx, set, f, x, y, face, o = {}) {
    const k = set.k / (o.scale || 1), rs = o.rs || 1, snap = (v) => Math.round(v * rs) / rs, r = rs / k; // r = px de lienzo por px de la hoja
    // (la clave del contorno se guarda en el propio contorno: no se rehace en cada dibujo)
    const ol = o.outline, olKey = ol && (ol._k || (ol._k = ol.c + ol.w + '/' + (ol.a ?? 1)));
    ctx.save();
    if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha;
    // (a escala no entera: desde su copia ya ampliada y reducida, scaled)
    if (!(r >= 1 && Math.abs(r - Math.round(r)) < 0.02)) {
      const c = scaled(set, f, r);
      ctx.translate(snap(x), snap(y));
      if (face < 0) ctx.scale(-1, 1);
      // o.exact (la partida, 28-11-2026): el lienzo está a rs px por px del juego y (x, y) caen en píxeles enteros, así
      // que el fotograma reducido se copia píxel a píxel; sin suavizado, que cuesta más y ahí no cambia nada
      if (o.exact) ctx.imageSmoothingEnabled = false; else { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; }
      const dx = -c.ax / rs, dy = -c.ay / rs, w = c.cv.width / rs, h = c.cv.height / rs;
      // con contorno: el fotograma y su contorno, ya juntos en un lienzo (withOl), en una sola imagen
      if (ol) {
        if (c.olKey !== olKey) { c.olc = withOl(c.cv, ol.c, ol.w, ol.a ?? 1); c.olKey = olKey; }
        ctx.drawImage(c.olc, dx - ol.w / rs, dy - ol.w / rs, c.olc.width / rs, c.olc.height / rs);
      } else ctx.drawImage(c.cv, dx, dy, w, h);
      if (o.tint) { const m = c.tints || (c.tints = new Map()); let t = m.get(o.tint.c); if (!t) m.set(o.tint.c, (t = silOf(c.cv, 0, 0, c.cv.width, c.cv.height, o.tint.c))); const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * o.tint.a; ctx.drawImage(t, dx, dy, w, h); ctx.globalAlpha = a0; }
      if (o.flash) { ctx.globalAlpha *= 0.7; ctx.drawImage(c.sil || (c.sil = silOf(c.cv, 0, 0, c.cv.width, c.cv.height)), dx, dy, w, h); }
      ctx.restore();
      return;
    }
    // pixel art a escala entera: directamente desde la hoja, sin suavizar, con la esquina alineada con los píxeles del
    // lienzo (y con la rejilla de la hoja)
    const w = f.w / k, h = f.h / k;
    const ax = face < 0 ? f.w - f.ax : f.ax;
    const dx = snap(x - ax / k), dy = snap(y - f.ay / k);
    if (face < 0) { ctx.translate(dx + w, dy); ctx.scale(-1, 1); } else ctx.translate(dx, dy);
    ctx.imageSmoothingEnabled = false;
    if (ol) {
      // (en px de la hoja: el grosor más cercano, al menos 1)
      const t = Math.max(1, Math.round(ol.w / r)), key = olKey + ':' + t;
      if (f._olKey !== key) { f._ol = olOf(set.img, f.x, f.y, f.w, f.h, ol.c, t); f._olKey = key; }
      const a = ctx.globalAlpha; ctx.globalAlpha = a * (ol.a ?? 1);
      ctx.drawImage(f._ol, -t / k, -t / k, f._ol.width / k, f._ol.height / k);
      ctx.globalAlpha = a;
    }
    // desde su recorte a tamaño de la hoja (04-12-2026), que se guarda con sus reducidos (_hd, 'px'; mismos píxeles):
    // dibujar desde la hoja entera obliga al navegador a tenerla descodificada y, si la ha soltado, a descodificarla otra
    // vez en ese momento (de 10 a 50 ms: tirones de vez en cuando en el fondo del menú). Los que se preparan antes
    // (prepare, bgWarm) lo dejan hecho desde la hoja descodificada aparte
    const m = f._hd || (f._hd = new Map());
    let pc = m.get('px');
    if (!pc) { pc = canvas(f.w, f.h); pc.getContext('2d').drawImage(set.img, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h); m.set('px', pc); }
    ctx.drawImage(pc, 0, 0, f.w, f.h, 0, 0, w, h);
    if (o.tint) { const tm = f._tints || (f._tints = new Map()); let t = tm.get(o.tint.c); if (!t) tm.set(o.tint.c, (t = silOf(set.img, f.x, f.y, f.w, f.h, o.tint.c))); const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * o.tint.a; ctx.drawImage(t, 0, 0, w, h); ctx.globalAlpha = a0; }
    if (o.flash) { ctx.globalAlpha *= 0.75; ctx.drawImage(f._sil || (f._sil = silOf(set.img, f.x, f.y, f.w, f.h)), 0, 0, w, h); }
    ctx.restore();
  }

  // ---------- Eventos de las animaciones ----------
  // (los efectos de la hoja fx.webp ligados a ellos, ev.fx, y su dibujo, drawFx / fxState / drawEvents, se quitaron el
  // 02-12-2026: ninguna hoja los traía)
  const evTime = (a, ev) => (ev.t !== undefined ? ev.t : ev.f / a.fps);
  // Posición del evento respecto a los pies del personaje (px del juego, mirando a la derecha)
  function evPos(set, a, ev) {
    if (ev.at !== 'reach') return { x: ev.x || 0, y: ev.y || 0 };
    const f = a.f[Math.min(a.f.length - 1, ev.f || 0)];
    return { x: (f.rx - f.ax) / set.k + (ev.x || 0), y: (f.ry - f.ay) / set.k + (ev.y || 0) };
  }
  // Eventos cuyo instante cae en (t0, t1] (las animaciones en bucle los repiten en cada vuelta)
  function fired(a, t0, t1) {
    const out = []; if (!a.ev) return out;
    for (const ev of a.ev) {
      const et = evTime(a, ev);
      if (a.once ? et > t0 && et <= t1 : Math.floor((t1 - et) / a.dur) > Math.floor((t0 - et) / a.dur)) out.push(ev);
    }
    return out;
  }
  // Extensión de las animaciones (px del juego a izquierda y derecha de los pies, y altura), para encuadrarlas
  function extent(set, names) {
    let L = 0, R = 0, T = 0;
    for (const n of names) {
      const a = set.anims[n]; if (!a) continue;
      for (const f of a.f) { L = Math.max(L, f.ax / set.k); R = Math.max(R, (f.w - f.ax) / set.k); T = Math.max(T, f.ay / set.k); }
    }
    return { L, R, T };
  }

  // ---------- Preparar un personaje sin tirones (los enemigos de la partida) ----------
  // Dibujar por primera vez un fotograma desde la hoja entera obliga al navegador a descodificarla (~0,1 s cada vez,
  // porque con hojas tan grandes no la guarda descodificada): con muchos enemigos distintos, tirones constantes. prepare
  // descarga su hoja, la descodifica fuera del hilo principal (createImageBitmap desde el archivo descargado) y deja
  // hechos, poco a poco, sus fotogramas reducidos a la resolución rs (los de las animaciones names), que se
  // guardan en cada fotograma para cuando se dibujen de verdad con esa misma rs. Igual que el fondo del menú (js/ui.js).
  // job.state: 'loading' → 'loaded' → 'decoding' → 'warming' → 'ready' (o 'failed'); job.step(ms) avanza con ese
  // presupuesto de tiempo (la descodificación empieza en el primer step, así solo se descodifica una hoja a la vez si se
  // avanzan de una en una). outline (opcional): el contorno con el que se van a dibujar (o.outline de draw), que se deja
  // hecho también.
  let cropCv = null, cropX = null;
  function prepare(id, names, rs, outline) {
    const job = { id, state: 'loading', set: null, file: null, bmp: null, jobs: null, rs, outline };
    need(id).then((set) => { if (!set) { job.state = 'failed'; return; } job.set = set; job.file = blob(id); job.state = 'loaded'; });
    job.step = (ms) => {
      if (job.state === 'loaded') {
        job.state = 'decoding';
        const go = (bmp) => { job.bmp = bmp || null; job.file = null; job.state = 'warming'; };
        // (si el archivo ya no se guarda, que se suelta a los 30 s, se vuelve a pedir: descodificarlo desde la imagen, el
        // <img>, no va fuera del hilo principal, como se creía; lo bloqueaba unos 40 ms al empezar la partida, 04-12-2026.
        // Desde la imagen, solo si no se puede pedir)
        const off = (b) => createImageBitmap(b).then(go, () => go()), S = src(job.id).S;
        if (!window.createImageBitmap) go();
        else if (job.file) off(job.file);
        else if (window.fetch && S && location.protocol !== 'file:') fetch(S.src).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(off, () => createImageBitmap(job.set.img).then(go, () => go()));
        else createImageBitmap(job.set.img).then(go, () => go());
        return;
      }
      if (job.state !== 'warming') return;
      if (!job.jobs) job.jobs = warmJobs(job, names);
      const t0 = performance.now();
      while (job.jobs.length && performance.now() - t0 < ms) job.jobs.pop()();
      if (!job.jobs.length) { job.state = 'ready'; if (job.bmp) { job.bmp.close(); job.bmp = null; } }
    };
    return job;
  }
  // un fotograma recortado de la hoja descodificada en un lienzo de CPU (solo ese trozo pasa a la GPU al reducirlo); lo
  // reducido se guarda en el fotograma real (misma caché _hd)
  function crop(job, f) {
    const set = job.set; if (!job.bmp) return [set, f];
    if (!cropCv) { cropCv = document.createElement('canvas'); cropX = cropCv.getContext('2d', { willReadFrequently: true }); }
    if (cropCv.width < f.w || cropCv.height < f.h) { cropCv.width = Math.max(cropCv.width, f.w); cropCv.height = Math.max(cropCv.height, f.h); }
    cropX.clearRect(0, 0, f.w, f.h); cropX.drawImage(job.bmp, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    return [Object.assign({}, set, { img: cropCv }), Object.assign({}, f, { x: 0, y: 0, _hd: f._hd || (f._hd = new Map()) })];
  }
  function warmJobs(job, names) {
    const set = job.set, rs = job.rs, out = [], x = canvas(4, 4).getContext('2d');
    for (const n of names) {
      const a = set.anims[n]; if (!a) continue;
      for (const f of a.f) out.push(() => { const [s2, f2] = crop(job, f); draw(x, s2, f2, 0, 0, 1, { rs, outline: job.outline }); });
    }
    return out;
  }
  // Suelta los fotogramas reducidos de un personaje (cuando ya no se va a ver: un enemigo que deja de salir, un jefe que
  // ya ha caído). También los de sus 8 direcciones (dirs; 28-11-2026: antes solo los de la columna de lado, f)
  function release(id) {
    const set = sets[id]; if (!set) return;
    const free = (f) => { if (f && f._hd) { f._hd.clear(); f._lc = null; } };
    for (const n in set.anims) for (const list of [set.anims[n].f, ...(set.anims[n].dirs || [])]) for (const f of list || []) free(f);
  }

  // Suelta los de todos menos los de keep (un Set de ids): al acabar una partida (js/ui.js → soltarPartida), los de sus
  // enemigos y jefes, que hasta el 17-12-2026 se quedaban guardados y cada partida sumaba los suyos (revisión de errores:
  // tras unas pocas partidas, miles de lienzos)
  function releaseAll(keep) { for (const id in sets) if (!keep || !keep.has(id)) release(id); }

  SS.Anim = { load, need, ready, blob, get, has, frame, anim, crisp, cached, draw, evPos, fired, extent, prepare, release, releaseAll };
})();
