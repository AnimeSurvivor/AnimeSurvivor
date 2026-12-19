/* Anime Survivor — interfaz: menú, pantallas, HUD, modales y arranque */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX, Save = SS.Save;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  // Pone el HTML (o el texto, o un atributo) de un elemento solo si cambia: rehacerlo igual obliga al navegador a volver
  // a medir y pintar (y a las imágenes de dentro, a decodificarse otra vez). El menú y la barra superior se redibujan a
  // menudo (cada pantalla que se abre, cada compra…) y casi nunca cambian
  const setHTML = (el, html) => { if (el && el._html !== html) { el.innerHTML = html; el._html = html; } };
  const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const setAttr = (el, a, v) => { if (el && el.getAttribute(a) !== v) el.setAttribute(a, v); };
  // el nombre de una cuenta, listo para ir dentro de HTML (15-12-2026, revisión de seguridad): lo escribe el jugador o
  // llega en un código de transferencia, así que nunca va tal cual a innerHTML (un código preparado podía meter código
  // en la página). Save.login y Save.importCode ya lo limpian; esto cubre los que se guardaron antes
  const escN = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (n) => Math.round(n).toLocaleString('es-ES');
  // tiempo de partida (segundos) como mm:ss
  const clock = (s) => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const pct = (n) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  const ic = (k, cls = '') => SS.Icons.img(k, 3, cls);
  const RN = (r) => SS.RARITY[r];
  const D = () => Save.data;
  const UI = (SS.UI = {});
  let game = null, curScreen = null, stack = [];

  function toast(msg, ms = 2200) { const t = $('#toast'); t.innerHTML = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), ms); }
  UI.toast = toast;
  function click() { SS.Audio && SS.Audio.sfx('click'); }

  // ---------- Tabla de tipos (js/data/tipos.js; 03-12-2026) ----------
  // tipoHtml: la etiqueta de un tipo, su nombre sobre su color (letras oscuras en los claros: Eléctrico, Agua y Luz); cls
  // 'xs', la estrecha. tiposHtml: las de una lista. tipoDotHtml: un cuadradito de su color (las tarjetas de técnicas del
  // Entrenamiento, como los de la partida junto a la barra de vida de los enemigos)
  // (al pasar el ratón, lo que representa: «Llamas, calor y explosiones»)
  // Desde la noche del 08-12-2026, con el icono del tipo delante del nombre (los del usuario, en pixel art:
  // assets/ui/tipos/<id>.png, de assets/ui/src/tipos/ con tools/pack-icons.ps1): en todas las etiquetas de tipo (ficha de
  // la Colección, Entrenamiento, subida de nivel, pausa, barra del jefe y tabla de tipos)
  // (alt: su texto alternativo; vacío junto a su nombre, que ya lo dice; con el icono solo, el nombre)
  const tipoIcon = (t, alt = '') => `<img class="tp-ic" src="assets/ui/tipos/${t}.png" alt="${alt}" draggable="false">`;
  const tipoHtml = (t, cls = '') => { const T = SS.TIPOS && SS.TIPOS[t]; return T ? `<span class="tpill${cls ? ' ' + cls : ''}" style="--tc:${T.color};--ti:${T.ink}" title="${T.desc}">${tipoIcon(t)}<span class="tp-nm">${T.name}</span></span>` : ''; };
  const tiposHtml = (l, cls) => (l || []).map((t) => tipoHtml(t, cls)).join('');
  // los tipos de una técnica (SS.JUTSU): el suyo o, si alguna tuviera varios, todos (J.tipos; hasta la tarde del
  // 04-12-2026, las Invocaciones, con un tipo en cada criatura)
  const jTipos = (J) => (J && (J.tipos || (J.tipo ? [J.tipo] : []))) || [];
  const tipoDotHtml = (t) => (SS.TIPOS && SS.TIPOS[t] ? `<i class="tp-dot" style="--tc:${SS.TIPOS[t].dot}"></i>` : '');
  // ---------- Categoría de una técnica (11-12-2026, a petición: Física, Mágica o Pasiva; js/data/categorias.js) ----------
  // Su etiqueta, junto a la de su tipo: un icono pequeño (una espada, un destello mágico o un escudo; de línea, como los
  // del menú, no emojis) y su nombre, en su color. En la subida de nivel, la ficha flotante de las técnicas, los
  // pergaminos y la pausa. (al pasar el ratón, qué estadística usa)
  const CAT_SVG = {
    fisica: '<path d="M12.5 2.5 6 9M13.5 2.5l-.5 2.5-6.5 6.5-1.5-1.5 6.5-6.5 2-1M4 9.5l2.5 2.5M3 13l2-2"/>',
    magica: '<path d="M8 1.8 9.4 6.6 14.2 8 9.4 9.4 8 14.2 6.6 9.4 1.8 8 6.6 6.6Z"/><circle cx="13" cy="3" r=".9"/>',
    pasiva: '<path d="M8 1.8 13 3.6v4.1c0 3-2.1 5.3-5 6.5-2.9-1.2-5-3.5-5-6.5V3.6Z"/><path d="M8 5v5.5M5.6 7.6h4.8"/>',
  };
  const catIcon = (c) => `<svg class="cp-ic" viewBox="0 0 16 16" aria-hidden="true">${CAT_SVG[c] || ''}</svg>`;
  const catHtml = (c, cls = '') => { const C = SS.CATS && SS.CATS[c]; return C ? `<span class="cpill c-${c}${cls ? ' ' + cls : ''}" style="--cc:${C.color}" title="${C.desc}">${catIcon(c)}<span class="cp-nm">${C.name}</span></span>` : ''; };
  const jCat = (J) => (J && J.cat) || null;
  const tipoX = (v) => '×' + v.toLocaleString('es-ES', { maximumFractionDigits: 3 });
  // lo que le hace cada tipo de ataque a quien tiene los tipos defs (con dos, la media): de cuáles recibe más daño (del
  // que más al que menos) y de cuáles menos (del que menos al que más), cada uno con su multiplicador
  function tipoDefHtml(defs) {
    if (!defs || !defs.length || !SS.TIPOS) return '';
    const m = (a) => SS.tipoMulVs(a, defs);
    const more = SS.TIPO_ORDER.filter((a) => m(a) > 1).sort((a, b) => m(b) - m(a)), less = SS.TIPO_ORDER.filter((a) => m(a) < 1).sort((a, b) => m(a) - m(b));
    const row = (lbl, l, cls) => `<div class="tp-row"><small>${lbl}</small><span class="tp-l">${l.length ? l.map((a) => `<span class="nw">${tipoHtml(a, 'xs')}<b class="tp-x ${cls}">${tipoX(m(a))}</b></span>`).join('') : '<span class="muted">Ninguno</span>'}</span></div>`;
    return row('Recibe más daño de', more, 'bad') + row('Recibe menos daño de', less, 'good');
  }
  // La tabla entera, como un cuadro de doble entrada (desde el 03-12-2026, con la tabla de tipos de Pokémon como
  // referencia de cómo se ordena, no de cómo se ve; antes, unas horas, una tarjeta por tipo): en cada fila, el tipo del
  // ataque; en cada columna, el del que recibe el golpe (sus nombres, en vertical); en cada casilla, su multiplicador
  // (1,5 eficaz, 0,75 poco eficaz, 0,25 resistencia extrema; «·», neutro), con su leyenda debajo y cómo funciona.
  // own: los tipos del personaje (en la pausa y en el Entrenamiento): arriba, de qué tipos recibe más y menos daño, y sus
  // columnas, resaltadas (lo que le hace cada tipo de ataque)
  // (Más aire y más estructura desde la noche del 03-12-2026, a petición: estaba demasiado comprimido y cargaba la vista.
  // El cuadro va en su propio marco, con casillas más grandes, líneas finas entre ellas, filas alternas y una línea más
  // marcada bajo las columnas y junto a las filas; cada multiplicador, un recuadro suave de su color, no un bloque macizo,
  // y el neutro, un puntito. Debajo del cuadro, una barra con el detalle de la casilla señalada (con su fila y su columna
  // resaltadas); luego la leyenda y «Cómo funciona», en puntos.)
  const TIPO_CELL = { 1.5: 'eff', 0.75: 'weak', 0.25: 'ext' };
  const TIPO_CELL_NAME = { eff: 'Eficaz', weak: 'Poco eficaz', ext: 'Resistencia extrema', neu: 'Neutro' };
  const TIPO_READ0 = '<span class="tp-r0">Señala o toca una casilla para ver el detalle.</span>';
  const tipoNum = (v) => v.toLocaleString('es-ES');
  function tiposTableHtml(own) {
    own = own || [];
    const O = SS.TIPO_ORDER, mine = (d) => (own.includes(d) ? ' own' : '');
    const cell = (a, d, c) => {
      const v = SS.tipoMul(a, d), k = TIPO_CELL[v] || 'neu';
      return `<td class="${k}${mine(d)}" data-a="${a}" data-d="${d}" data-c="${c}">${k === 'neu' ? '<i class="tp-dot0"></i>' : `<span class="tp-b ${k}">${tipoNum(v)}</span>`}</td>`;
    };
    // (la esquina: una casilla vacía sobre «Tipo del ataque», .tp-c0s, y «Eficacia» sobre la columna de los tipos de
    // ataque, centrado con sus etiquetas; desde la noche del 08-12-2026: antes era una sola casilla sobre las dos)
    const head = `<thead><tr><th class="tp-c0s" rowspan="2"></th><th class="tp-c0" rowspan="2"><span>Eficacia</span></th><th class="tp-top" colspan="${O.length}"><span>Tipo del que recibe el golpe</span></th></tr>`
      // (las columnas, solo con el icono de su tipo, sin el nombre, desde la noche del 08-12-2026, a petición: el nombre,
      // al pasar el ratón y en la barra del detalle de la casilla; hasta entonces, su etiqueta en vertical)
      + `<tr>${O.map((d, c) => `<th class="tp-ch${mine(d)}" data-c="${c}" title="${SS.TIPOS[d].name}: ${SS.TIPOS[d].desc}">${tipoIcon(d, SS.TIPOS[d].name)}</th>`).join('')}</tr></thead>`;
    const rows = O.map((a, i) => `<tr>${i ? '' : `<th class="tp-side" rowspan="${O.length}"><span>Tipo del ataque</span></th>`}<th class="tp-rh">${tipoHtml(a, 'xs')}</th>${O.map((d, c) => cell(a, d, c)).join('')}</tr>`).join('');
    const badge = (k) => (k === 'neu' ? '<span class="tp-b neu"><i class="tp-dot0"></i></span>' : `<span class="tp-b ${k}">${tipoNum(+Object.keys(TIPO_CELL).find((v) => TIPO_CELL[v] === k))}</span>`);
    const legend = `<div class="tp-leg">${['eff', 'weak', 'ext', 'neu'].map((k) => `<span class="tp-li">${badge(k)}${TIPO_CELL_NAME[k]}</span>`).join('')}${own.length ? '<span class="tp-li"><i class="tp-sw"></i>Tus tipos</span>' : ''}</div>`;
    const how = ['Cada técnica tiene un tipo, y cada personaje y cada jefe, uno o dos.', 'Contra dos tipos, el daño es la media de los dos multiplicadores.',
      'Los golpes de los enemigos y de los jefes son de su tipo principal (el primero): los tipos de tu personaje deciden cuánto daño te hacen.',
      'En la partida, los números de daño blancos son golpes normales; los naranjas, eficaces; los amarillos, críticos, y los morados, poco eficaces. Los cuadraditos de color junto a la barra de vida de un enemigo son sus tipos.'];
    return (own.length ? `<div class="tp-own"><div class="tp-h"><small>Tus tipos</small>${tiposHtml(own)}</div>${tipoDefHtml(own)}</div>` : '')
      + `<div class="tp-tabla"><div class="tp-mx-wrap"><table class="tp-mx">${head}<tbody>${rows}</tbody></table></div><div class="tp-read">${TIPO_READ0}</div></div>`
      + legend + `<div class="tp-howbox"><h4 class="tp-sub">Cómo funciona</h4><ul class="tp-how">${how.map((t) => `<li>${t}</li>`).join('')}</ul></div>`;
  }
  // La casilla señalada (con el ratón) o tocada: su fila y su columna, resaltadas, y debajo, en .tp-read, «[tipo] contra
  // [tipo] = ×1,5 Eficaz». Al salir del cuadro con el ratón, se apaga (al tocar, se queda hasta tocar otra). Va para
  // todas las tablas a la vez (ficha, pausa y Entrenamiento), escuchando en el documento
  function tipoCellOff(tb) {
    if (!tb || !tb._on) return; tb._on = null;
    tb.querySelectorAll('.hl, .hlc, .on').forEach((x) => x.classList.remove('hl', 'hlc', 'on'));
    const r = tb.closest('.tp-tabla') && tb.closest('.tp-tabla').querySelector('.tp-read'); if (r) r.innerHTML = TIPO_READ0;
  }
  function tipoCellOn(td) {
    const tb = td.closest('.tp-mx'), box = tb && tb.closest('.tp-tabla'); if (!box || tb._on === td) return;
    tipoCellOff(tb); tb._on = td;
    td.classList.add('on'); td.parentElement.classList.add('hl');
    tb.querySelectorAll(`[data-c="${td.dataset.c}"]`).forEach((x) => x.classList.add('hlc'));
    const v = SS.tipoMul(td.dataset.a, td.dataset.d), k = TIPO_CELL[v] || 'neu', r = box.querySelector('.tp-read');
    if (r) r.innerHTML = `${tipoHtml(td.dataset.a)}<span class="tp-vs">contra</span>${tipoHtml(td.dataset.d)}<span class="tp-vs">=</span><span class="tp-b ${k}">×${tipoNum(v)}</span><span class="tp-rn ${k}">${TIPO_CELL_NAME[k]}</span>`;
  }
  document.addEventListener('pointerover', (e) => { const td = e.target.closest && e.target.closest('.tp-mx td'); if (td) tipoCellOn(td); });
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'touch') return;
    const tb = e.target.closest && e.target.closest('.tp-mx'); if (tb && !(e.relatedTarget && tb.contains(e.relatedTarget))) tipoCellOff(tb);
  });
  // la tabla en una ventana (desde la ficha de un personaje)
  function tiposDialog() {
    click();
    const m = dialog(`<div class="panel mbox tp-box"><h2>Tabla de tipos</h2><div class="tp-scroll">${tiposTableHtml()}</div><div class="row tp-foot"><button class="btn" id="tp-ok">Cerrar</button></div></div>`);
    $('#tp-ok', m).onclick = () => { click(); closeDialog(); };
  }

  // ---------- Imagen de un personaje ----------
  // Retrato (ilustración de assets/portraits, ver tools/pack-portraits.ps1 y tools/pack-characters.ps1) o, si no tiene
  // (los 60 lo tienen), un icono neutro: noArt (hasta el 02-12-2026, el emblema de su clan, quitado con los clanes).
  const hasPortrait = (id) => !!(SS.PORTRAIT_IDS && SS.PORTRAIT_IDS.includes(id));
  const portrait = (id, cls = '') => `<img class="portrait ${cls}" src="assets/portraits/${id}.png" alt="${SS.CHARS[id].short}" draggable="false">`;
  const noArt = (cls = '') => `<span class="emblem ${cls}">${ic('i_user')}</span>`;
  const art = (id, cls = '') => (hasPortrait(id) ? portrait(id, cls) : noArt(cls));
  // ---------- Fotos y caras quietas, en el móvil: de fondo, no en un lienzo (18-12-2026) ----------
  // A petición («en la colección cuando bajas va lagueado y tardan en cargar los personajes y parpadea un poco»). Cada
  // <canvas> dibujado es, para el navegador, una capa aparte que la tarjeta gráfica compone en cada fotograma; y en el
  // móvil, cada tarjeta de la Colección con su foto sumaba tres: la del lienzo, la de su recorte de Pixel Glass (la
  // máscara de su clip-path, de unos 200 x 230 px) y la de su botón, que va encima (de 150 x 140 a 500 x 235 px). Con
  // unas 40 tarjetas a la vista o cerca, cerca de 100 capas: al bajar, el móvil no daba abasto (tirones) y las que no le
  // daba tiempo a pintar salían vacías un momento. Lo mismo, con menos, las caras de las listas (Perfil, Entrenamiento,
  // Ranking, pergaminos…).
  // Ahora, en los móviles y tabletas (TACTIL), las quietas se dibujan igual pero en un lienzo aparte, de la CPU, y se
  // ponen de fondo del <canvas> de su sitio (que se queda sin contexto, vacío y transparente: no es capa). Así se pintan
  // con su tarjeta, en su misma capa, como cualquier imagen. Se guardan por personaje y tamaño (fondoUrls), así que al
  // volver a pintar la rejilla (otro filtro, otra pestaña…) salen al momento. En el ordenador, como antes.
  const TACTIL = window.matchMedia('(hover: none) and (pointer: coarse)');
  const FONDO_MAX = 600; // (imágenes guardadas como mucho; al pasar, se sueltan las más antiguas)
  const fondoUrls = new Map(); // clave → { url, wait: lienzos que la esperan }
  let fondoAux = null;
  function pintaFondo(c, key, W, H, draw) {
    c._bgk = key;
    // (solo la imagen: el color de fondo que tenga por su CSS, el del retrato de la partida, se queda)
    const put = (u) => { if (c._bgk === key && c._bgu !== u) { c._bgu = u; Object.assign(c.style, { backgroundImage: `url("${u}")`, backgroundSize: '100% 100%', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }); } };
    const e = fondoUrls.get(key);
    if (e) { fondoUrls.delete(key); fondoUrls.set(key, e); if (e.url) put(e.url); else e.wait.push(put); return; } // (y la más reciente)
    const aux = fondoAux || (fondoAux = document.createElement('canvas'));
    aux.width = W; aux.height = H; // (y vacío)
    const g = aux.getContext('2d', { willReadFrequently: true });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    draw(g, W, H);
    const rec = { url: null, wait: [put] }; fondoUrls.set(key, rec);
    // (toBlob copia ya lo dibujado y lo pasa a PNG fuera del hilo principal: el lienzo aparte se puede volver a usar)
    aux.toBlob((b) => {
      if (!b) { if (fondoUrls.get(key) === rec) fondoUrls.delete(key); return; }
      rec.url = URL.createObjectURL(b); for (const f of rec.wait) f(rec.url); rec.wait = [];
    });
    while (fondoUrls.size > FONDO_MAX) { const [k, v] = fondoUrls.entries().next().value; fondoUrls.delete(k); if (v.url) URL.revokeObjectURL(v.url); }
  }
  // ---------- Su cara (el retrato del HUD de la partida, desde el 20-11-2026; antes, el personaje entero) ----------
  // Un cuadrado con su cara, recortado de su retrato (el personaje entero de pie, 288 × 288) en cuanto se descarga:
  // lo que ocupa el dibujo (alfa > 40) va de y0 a y1 (alto H); la cabeza mide unos H × FACE_K y empieza justo encima de
  // y0; de lado, centrada en lo que hay entre el 6 y el 34 % de su alto (el pelo y la cara, sin los brazos).
  // Desde el 16-12-2026 (a petición de Sergio: en las fotos del Perfil, que son redondas, de algunos solo se veía la
  // parte de arriba de la cabeza) el cuadrado ya no empieza en lo alto del pelo: va centrado en la cara, a FACE_CY del
  // alto de la cabeza, y mide FACE_D de ella, para que en un círculo quepan los ojos, la boca y la barbilla. Los 180,
  // revisados uno a uno: FACE_FIX, los que no siguen esa proporción (gorro o sombrero enorme, pelo muy alto, personaje
  // muy grande…): [dx, dy, escala], en partes del lado del cuadrado (dy 0,1: un 10 % más abajo; escala 0,8: un 20 % más
  // cerca). Hasta entonces (FACE_FIX solo de brook, chopper y franky) el cuadrado empezaba en lo alto del pelo.
  const FACE_K = 0.42, FACE_CY = 0.66, FACE_D = 1.08;
  const FACE_FIX = {
    akainu: [0, 0.13, 1], androide17: [0, 0.04, 1], androide18: [0, 0.03, 1], asta: [0, 0.04, 1],
    bardock: [0, 0.08, 0.95], brook: [0, 0.08, 0.9], buggy: [0, 0.06, 1], cell: [0, 0.08, 1], chaoz: [0, 0.1, 1],
    charlotte: [0, 0.1, 1], choji: [0, 0.06, 1], chopper: [0, 0.38, 1], diamante: [0, 0.2, 0.9], dorothy: [0, 0.15, 1],
    finral: [0, 0.04, 1], franky: [0, 0.12, 1], gauche: [0, 0.05, 1], gohan: [0, 0.04, 1], gojo: [0, 0.04, 1],
    goku: [0, 0.06, 1], gon: [0, 0.06, 1], gordon: [0, 0.04, 1], gotenks: [0, 0.06, 1], grey: [0, 0.04, 1],
    guy: [0, 0.03, 1], henry: [0, 0.12, 1], hiruzen: [0, 0.03, 1], hisoka: [0, 0.04, 1], ino: [0, 0.05, 1],
    jimbei: [0, 0.04, 1], jiraiya: [0, 0.04, 1], kakashi: [0, 0.04, 1], kashimo: [0, 0.03, 1], katakuri: [0, -0.08, 1],
    kiba: [0, 0.04, 1], killua: [0, 0.05, 1], kite: [0, 0.15, 1], kuma: [0, -0.25, 0.72], kurapika: [0, 0.04, 1],
    langris: [0, 0.03, 1], law: [0, 0.04, 1], leopold: [0, 0.06, 1], leorio: [0, 0.04, 1], luck: [0, 0.04, 1],
    luffy: [0, 0.03, 1], machi: [0, 0.04, 1], madara: [0, 0.06, 1], magna: [0, 0.06, 1], megumi: [0, 0.06, 1],
    mereoleona: [0, 0.04, 1], meruem: [0, 0.03, 1], mihawk: [0, 0.14, 1], minato: [0, 0.04, 1], naruto: [0, 0.03, 1],
    nozel: [0, 0.03, 1], pain: [0, 0.03, 1], perona: [0, 0.04, 1], pica: [0, -0.18, 0.8], raditz: [0, 0.06, 1],
    recoome: [0, -0.03, 1], rill: [0, 0.04, 1], sabo: [0, 0.14, 1], sasuke: [0, 0.04, 1], shikamaru: [0, 0.03, 1],
    shin: [0, 0.06, 1], shoot: [-0.08, 0.05, 1], trebol: [0, -0.12, 1], vanessa: [0, 0.16, 1], vegeta: [0, 0.06, 1],
    vegetto: [0, 0.06, 1], yamcha: [0, 0.04, 1], youpi: [0, -0.15, 0.8]
  };
  const faceRects = {};
  // Ventanas que están creciendo al abrirse (winPopIn, ver «Animación al abrir las ventanas»). Lo que se mide dentro de
  // una mientras crece, getBoundingClientRect lo da con su escala de ese momento (al 90 %, al 95 %…): trueRect da lo que
  // mide de verdad, para que los lienzos de los personajes no se queden pequeños y borrosos ni la Colección mal colocada
  const winPops = new Set();
  // escala de la ventana que está creciendo en la que está el (1 si no está en ninguna)
  function winK(el) {
    if (!winPops.size) return 1;
    for (const w of winPops) if (w.contains(el)) { const m = /matrix\(\s*([-\d.e]+)/.exec(getComputedStyle(w).transform), k = m ? +m[1] : 1; return k > 0 ? k : 1; }
    return 1;
  }
  // ancho y alto de verdad (sin la escala de la ventana que crece)
  function trueRect(el) { const r = el.getBoundingClientRect(), k = winK(el); return k === 1 ? r : { width: r.width / k, height: r.height / k }; }
  function faceRect(id, im) {
    if (faceRects[id]) return faceRects[id];
    const W = im.naturalWidth, H0 = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H0;
    // (lienzo de CPU, willReadFrequently: leer los píxeles de uno de la tarjeta gráfica obliga a esperarla, unos 7 ms al
    // empezar cada partida)
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, W, H0).data;
    let y0 = H0, y1 = -1;
    for (let y = 0; y < H0; y++) for (let i = 0; i < W; i++) if (d[(y * W + i) * 4 + 3] > 40) { if (y < y0) y0 = y; y1 = y; break; }
    if (y1 < 0) return (faceRects[id] = [0, 0, W]);
    const H = y1 - y0 + 1; let sx = 0, sn = 0;
    for (let y = Math.round(y0 + H * 0.06); y < y0 + H * 0.34; y++) for (let i = 0; i < W; i++) { const a = d[(y * W + i) * 4 + 3]; if (a > 40) { sx += i * a; sn += a; } }
    const f = FACE_FIX[id] || [0, 0, 1], k = H * FACE_K, d0 = k * FACE_D, s = d0 * f[2];
    const cx = (sn ? sx / sn : W / 2) + f[0] * d0, cy = y0 - H * 0.02 + k * FACE_CY + f[1] * d0;
    return (faceRects[id] = [cx - s / 2, cy - s / 2, s]);
  }
  // dibuja la cara del personaje id en el lienzo cv (a su tamaño en pantalla); sin retrato, nada
  function drawFace(cv, id) {
    if (!hasPortrait(id)) return;
    const im = SS.img('assets/portraits/' + id + '.png');
    const go = () => {
      const r = trueRect(cv), dpr = Math.min(3, window.devicePixelRatio || 1), Wc = Math.max(1, Math.round((r.width || 50) * dpr)), Hc = Math.max(1, Math.round((r.height || 50) * dpr));
      const [fx, fy, s] = faceRect(id, im);
      const draw = (g) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.clearRect(0, 0, Wc, Hc); g.drawImage(im, fx, fy, s, s * (Hc / Wc), 0, 0, Wc, Hc); };
      // (en el móvil, de fondo: ver pintaFondo)
      cv.width = Wc; cv.height = Hc;
      if (TACTIL.matches && !cv._ctx2d) { pintaFondo(cv, 'cara|' + id + '|' + Wc + 'x' + Hc, Wc, Hc, draw); return; }
      cv._ctx2d = true; draw(cv.getContext('2d'));
    };
    if (SS.imgOk(im)) go(); else im.addEventListener('load', go, { once: true });
  }
  UI.drawFace = drawFace; // (para revisarlas todas de una vez)
  // Personaje animado con su hoja (SS.Anim), dibujado a la resolución de la pantalla; cycle = animaciones que va mostrando
  // (en ese orden o, con random, al azar sin repetir la misma dos veces seguidas; con random = 'idle', el reposo de base
  // durante IDLE_REST segundos y, entre reposo y reposo, una de las demás al azar). Si no tiene hoja, su retrato (art).
  // caption: rótulo con el nombre de la animación que se ve.
  const IDLE_REST = [8, 12]; // lo que dura el reposo entre dos animaciones con random = 'idle' (al azar entre los dos)
  const ANIM_NAMES = { idle: 'Reposo', walk: 'Caminar', run: 'Correr', punch: 'Ataque', hurt: 'Daño', dead: 'Derrota' };
  const showArt = (id, cls = '', cycle = 'idle', caption, random) => (SS.Anim && SS.Anim.has(id)
    ? `<canvas class="anim ${cls}" data-anim="${id}" data-cycle="${cycle}"${random ? ` data-random="${random === 'idle' ? 'idle' : 1}"` : ''}></canvas>${caption ? '<small class="anim-cap"></small>' : ''}`
    : art(id, cls));
  // Foto del personaje para las tarjetas de la Colección: su GIF de PixelLab, girando sobre sí mismo (SS.PHOTOS,
  // assets/fotos/<id>.png, ver tools/pack-photos.ps1; lo dibuja drawPhoto). No se usa en la partida (ni en el marco del
  // protagonista ni en el recuadro grande de la ficha, que muestran sus animaciones de la partida). Sin foto (aún), lo
  // de antes: `fallback`
  const hasPhoto = (id) => !!(SS.PHOTOS && SS.PHOTOS[id]);
  const photo = (id, cls = '', fallback = () => art(id, cls)) => (hasPhoto(id) ? `<canvas class="anim photo ${cls}" data-photo="${id}"></canvas>` : fallback());
  // todas las animaciones que tenga el personaje, en orden de juego (el puñetazo después de correr). Sale de su ficha,
  // así que vale aunque su hoja aún no se haya descargado
  const animCycle = (id) => {
    const sh = SS.Anim && SS.Anim.has(id) && SS.CHARS[id].sheet; if (!sh) return 'idle';
    const an = Object.assign({}, sh.anims, sh.dirAnims); // (también las de 8 direcciones)
    return ['idle', 'walk', 'run', 'punch', 'hurt', 'dead'].filter((n) => an[n]).join(',');
  };
  const animName = (n) => ANIM_NAMES[n] || n;
  // Encuadre del personaje en su recuadro: su alto llena ART_FILL del alto del lienzo. Pixel art, a máxima calidad: cada
  // píxel de su hoja ocupa un número entero de píxeles de la pantalla (nítido y sin suavizar), el mayor con el que quepa
  // en ART_MAX del alto; así llena entre ART_MIN y ART_MAX en el recuadro del protagonista (fitHero lo ajusta para eso a
  // un personaje de altura normal). Si así quedara en menos del 60 % (recuadros pequeños), como en partida (crisp)
  const ART_FILL = 0.9, ART_MIN = 0.84, ART_MAX = 0.95;
  // Con todos igualados (SS.CHAR_SIZE, 03-12-2026): lo que llena de alto su figura de pie, en los recuadros animados
  // (drawAnims) y en las fotos (drawPhoto), igual para todos; los pies, al 95 %
  const ART_SAME = 0.8;
  // Foto animada (ver photo): el personaje (su caja en la celda, P.box) con la misma regla que el pixel art de las hojas:
  // un número entero de píxeles de la pantalla por píxel de la foto, el mayor con el que quepa en ART_MAX del alto, con
  // los pies al 95 %; si así quedara en menos del 60 % (tarjetas pequeñas en pantallas de mucha densidad), reducido con
  // suavizado a ART_FILL. Cada lienzo empieza en un fotograma al azar y solo se redibuja cuando cambia el fotograma o
  // el tamaño. Los de clase `hov` (las tarjetas de la Colección) se quedan quietos en el primer fotograma (de frente) y
  // solo giran mientras el ratón está sobre su tarjeta, empezando por ese fotograma; al salir, vuelven a él
  // PHOTO_SPEED: lo rápido que giran, respecto al GIF (0,5: a la mitad, 400 ms por dirección y una vuelta en 3,2 s)
  const photoImg = {}, PHOTO_SPEED = 0.5;
  // un fotograma de la foto ampliado n veces sin suavizar (de ahí se reduce con suavizado a su tamaño). Solo los que se
  // ven (las tarjetas quietas, el primero; al girar, los demás) y solo si hace falta ampliar (n > 1): con n = 1 vale la tira
  const photoUps = {};
  function photoUp(id, im, n, f, cell) {
    if (n <= 1) return { cv: im, x: f * cell, s: cell };
    const key = id + ':' + n + ':' + f, o = photoUps[key];
    if (o && o.im === im) return o;
    const cv = document.createElement('canvas'); cv.width = cv.height = cell * n;
    const g = cv.getContext('2d', TACTIL.matches ? { willReadFrequently: true } : undefined); g.imageSmoothingEnabled = false; g.drawImage(im, f * cell, 0, cell, cell, 0, 0, cv.width, cv.height);
    return (photoUps[key] = { im, cv, x: 0, s: cell * n });
  }
  // Rapidez (18-11-2026): una foto quieta no cuesta nada. Su tamaño se mide una vez y solo se vuelve a medir cuando
  // puede haber cambiado (photoEpoch: al cambiar el tamaño de la ventana o la colocación de la Colección, fitCol), y la
  // tarjeta bajo el ratón (o enfocada con el teclado) se sabe por eventos (photoHov, photoFoc), no preguntando a cada
  // tarjeta en cada fotograma. Antes, las ~40 fotos de la Colección se medían y se miraban en cada fotograma (~2 ms)
  let photoEpoch = 0, photoHov = null, photoFoc = null;
  const PHOTO_SETUP = 6; // lienzos de fotos que se preparan como mucho en un fotograma (ver drawPhoto)
  const bumpPhotos = () => { photoEpoch++; };
  window.addEventListener('resize', bumpPhotos);
  const cardOf = (el) => (el && el.closest ? el.closest('.ccard, .rk-spot, .rk-mode') : null); // (y en el Ranking: sus podios y Solo / Grupo)
  // Rejilla de la Colección (04-12-2026): el navegador solo coloca y pinta las tarjetas que están a la vista o cerca
  // (content-visibility en .cx-list.cv, ver css/style.css; antes, las 120 al abrirla) y avisa cada vez que una empieza o
  // deja de saltarse (contentvisibilityautostatechange, también de todas al ponerlas). La foto de una tarjeta saltada no
  // se mide ni se prepara: no se ve, y medirla obligaría a colocarla; en cuanto se acerca a la vista, sí. (Solo donde el
  // navegador tiene ese aviso: CV; sin él, la rejilla entera, como antes)
  const CV = typeof window.ContentVisibilityAutoStateChangeEvent === 'function';
  document.addEventListener('contentvisibilityautostatechange', (e) => { e.target._cvSkip = e.skipped; }, true);
  // ¿su tarjeta está saltada? (hasta el primer aviso, se cuenta como saltada)
  const photoSkipped = (c) => {
    if (c._cvl === undefined) c._cvl = !!c.closest('.cx-list.cv');
    if (!c._cvl) return false;
    const card = c._card || (c._card = cardOf(c) || c.parentElement || c);
    return card._cvSkip !== false;
  };
  document.addEventListener('pointerover', (e) => { photoHov = cardOf(e.target); }, { passive: true });
  document.addEventListener('pointerout', (e) => { if (!cardOf(e.relatedTarget)) photoHov = null; }, { passive: true });
  document.addEventListener('focusin', (e) => { const c = cardOf(e.target); photoFoc = c && c.matches(':focus-visible') ? c : null; });
  document.addEventListener('focusout', () => { photoFoc = null; });
  function drawPhoto(c, now) {
    const id = c.dataset.photo, P = SS.PHOTOS[id]; if (!P) return;
    let f;
    // (las de las tarjetas, en el móvil, siempre quietas: allí no hay ratón que pase por encima, y tocar una no la gira)
    const quieta = c.classList.contains('hov') && TACTIL.matches;
    if (quieta) f = 0;
    else if (c.classList.contains('hov')) {
      const card = c._card || (c._card = cardOf(c) || c.parentElement || c), on = card === photoHov || card === photoFoc; // ratón o teclado
      if (!on) c._hovT = undefined; else if (c._hovT === undefined) c._hovT = now;
      f = on ? Math.floor(((now - c._hovT) / 1000) * P.fps * PHOTO_SPEED) % P.n : 0;
    } else {
      if (c._ph0 === undefined) c._ph0 = Math.floor(Math.random() * P.n);
      f = (Math.floor((now / 1000) * P.fps * PHOTO_SPEED) + c._ph0) % P.n;
    }
    if (c._pf === f && c._ep === photoEpoch) return; // quieta y a su tamaño: nada que hacer
    const im = (photoImg[id] = SS.img('assets/fotos/' + id + '.png')); // (si falla la descarga, se vuelve a pedir al rato)
    if (c._ep !== photoEpoch) {
      // (preparar un lienzo nuevo, como mucho PHOTO_SETUP por fotograma: los 54 de la ruleta de una caja, o las tarjetas
      // de la Colección, se reparten entre varios fotogramas en vez de dar un tirón en uno. Su tamaño, c._r, lo mide
      // drawAnims antes de tocar ningún lienzo; sin él, le toca en otro fotograma)
      const r = c._r; c._r = null; if (!r) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1), W0 = Math.round(r.width * dpr), H0 = Math.round(r.height * dpr);
      if (c.width !== W0 || c.height !== H0) { c.width = W0; c.height = H0; }
      c._ep = photoEpoch; c._pf = -1;
    }
    const W = c.width, H = c.height;
    if (!im.complete || !im.naturalWidth) return;
    // (04-12-2026) la primera vez, su imagen se descodifica fuera del hilo principal (img.decode) y se dibuja en cuanto
    // está, uno o dos fotogramas después: dibujarla sin más la descodificaba aquí, y al abrir la Colección por primera
    // vez, con 6 fotos por fotograma, daba fotogramas de 30 a 55 ms. (im._dec: 1 descodificándose, 2 lista)
    if (im._dec !== 2 && im.decode) { if (!im._dec) { im._dec = 1; im.decode().then(() => { im._dec = 2; }, () => { im._dec = 2; }); } return; }
    if (c._pf === f) return;
    c._pf = f;
    // (en el móvil, las quietas, de fondo: ver pintaFondo)
    if (quieta && TACTIL.matches && !c._ctx2d) { pintaFondo(c, 'foto|' + id + '|' + W + 'x' + H, W, H, (g) => pintaFoto(g, W, H, id, P, im, f)); return; }
    c._ctx2d = true;
    if (c._bgu) { c._bgu = c._bgk = null; c.style.backgroundImage = ''; }
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    pintaFoto(x, W, H, id, P, im, f);
  }
  // el fotograma f de la foto P del personaje id en el lienzo x (W x H, ya vacío)
  function pintaFoto(x, W, H, id, P, im, f) {
    const [L, T, R, B] = P.box, bw = R - L + 1, bh = B - T + 1;
    if (SS.CHAR_SIZE > 0 && P.front) {
      // Mismo tamaño y calidad para todos (03-12-2026): su figura de frente (front, el primer fotograma) llena ART_SAME
      // del alto, sea cual sea su altura en la foto (solo se reduce si la caja de todos sus fotogramas no cabe de ancho),
      // con los pies al 95 %; ampliada sin suavizar al múltiplo entero siguiente y reducida con suavizado (photoUp), como
      // los personajes en la partida
      const fh = P.front[3] - P.front[1] + 1, s = Math.min((H * ART_SAME) / fh, (W * 0.98) / bw), up = photoUp(id, im, Math.ceil(s), f, P.cell);
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      // centrado en su figura de frente (la que se ve con la tarjeta quieta); al girar, los demás fotogramas giran sobre
      // ese mismo sitio. (Centrarlo en la caja de todos sus fotogramas lo desplazaba hasta un 18 % de su ancho: Pitou,
      // Law, Kite… cuando un lado de perfil abultaba más que el otro)
      const dx = Math.round(W / 2 - ((P.front[0] + P.front[2] + 1) / 2) * s), dy = Math.round(H * 0.95 - (P.front[3] + 1) * s);
      x.drawImage(up.cv, up.x, 0, up.s, up.s, dx, dy, P.cell * s, P.cell * s);
      return;
    }
    let s = Math.min((H * ART_MAX) / bh, (W * 0.98) / bw);
    const n = Math.floor(s);
    if (n >= 1 && n * bh >= H * 0.6) { s = n; x.imageSmoothingEnabled = false; } else { s = Math.min((H * ART_FILL) / bh, (W * 0.96) / bw); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; }
    const foot = Math.min(0.975, Math.max(0.95, (s * bh) / H + 0.012));
    const dx = Math.round(W / 2 - (L + bw / 2) * s), dy = Math.round(H * foot - (B + 1) * s);
    x.drawImage(im, f * P.cell, 0, P.cell, P.cell, dx, dy, P.cell * s, P.cell * s);
  }
  // Hojas ya descodificadas para los personajes animados de la interfaz (04-12-2026). Dibujar un fotograma nuevo desde su
  // hoja (un <img> de ~700 × 3700 px) obliga al navegador a descodificarla entera en ese momento, en el hilo principal,
  // si no la tiene ya: de 25 a 55 ms de golpe (al volver al menú, al ver la ficha de otro personaje en la Colección…).
  // Ahora se descodifica fuera del hilo principal (createImageBitmap desde su archivo, como el fondo del menú: desde el
  // <img> también bloquearía) y se dibuja desde ahí; mientras tanto, los fotogramas ya reducidos (su caché) se siguen
  // viendo y, si toca uno que no lo está, se queda el último que se vio (o su retrato, si aún no había ninguno): son unas
  // centésimas. Se sueltan (close) las que llevan 4 s sin usarse y, como mucho, se guardan ANIM_BMP_MAX.
  const animBmp = new Map(), ANIM_BMP_MAX = 6; // id → { base (su set), set (el mismo con la hoja descodificada; null mientras), bmp, used }
  function animSrc(id, set, now) {
    let e = animBmp.get(id);
    if (e && e.base !== set) { if (e.bmp) e.bmp.close(); animBmp.delete(id); e = null; }
    if (!e) {
      e = { base: set, set: null, bmp: null, used: now };
      animBmp.set(id, e);
      // (sin poder descodificarla aparte, desde la hoja, como antes)
      const done = (b) => { if (animBmp.get(id) !== e) { if (b) b.close(); return; } if (b) { e.bmp = b; e.set = Object.assign({}, set, { img: b }); } else e.set = set; };
      const file = SS.Anim.blob && SS.Anim.blob(id), S = SS.CHAR_SHEETS && SS.CHAR_SHEETS[id];
      if (!window.createImageBitmap) done(null);
      else if (file) createImageBitmap(file).then(done, () => done(null));
      else if (window.fetch && S && location.protocol !== 'file:') fetch(S.src).then((r) => r.blob()).then((b) => createImageBitmap(b)).then(done, () => done(null));
      else done(null);
      if (animBmp.size > ANIM_BMP_MAX) {
        let old = null; for (const [k, v] of animBmp) if (k !== id && (!old || v.used < old[1].used)) old = [k, v];
        if (old) { if (old[1].bmp) old[1].bmp.close(); animBmp.delete(old[0]); }
      }
    }
    e.used = now;
    return e.set;
  }
  function animBmpGc(now) { for (const [id, e] of animBmp) if (now - e.used > 4000) { if (e.bmp) e.bmp.close(); animBmp.delete(id); } }
  // su retrato, de pie al fondo del recuadro (mientras carga su hoja)
  function drawStand(c, W, H) {
    const im = SS.portraitImg(c.dataset.anim), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    if (im && im.complete && im.naturalWidth) {
      const s = Math.min(W / im.naturalWidth, (H * 0.95) / im.naturalHeight); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(im, (W - im.naturalWidth * s) / 2, H * 0.98 - im.naturalHeight * s, im.naturalWidth * s, im.naturalHeight * s);
    }
  }
  // (sel: cuáles; mientras se abre una caja, que tapa toda la pantalla, solo los suyos: ver uiLoop)
  let warmX0 = null; // (lienzo de 1 px donde se dejan hechos los fotogramas reducidos)
  const warmX = () => { if (!warmX0) { const c = document.createElement('canvas'); c.width = c.height = 1; warmX0 = c.getContext('2d'); } return warmX0; };
  function drawAnims(now, sel = 'canvas.anim') {
    const t0 = performance.now(), list = document.querySelectorAll(sel);
    // 1) Medir, todo antes de cambiar el tamaño de ningún lienzo (04-12-2026): al cambiar uno, el navegador tiene que
    //    volver a colocar la página para medir el siguiente (con la Colección abierta, unos 3 ms por lienzo: al abrirla,
    //    las 6 fotos de cada fotograma costaban más de 20 ms); así, como mucho una vez por fotograma. De las fotos, solo
    //    las que hay que preparar (hasta PHOTO_SETUP; las que no se ven, sin tamaño o saltadas, no gastan turno: si no,
    //    se quedarían siempre con él)
    let setup = PHOTO_SETUP;
    for (const c of list) {
      if (!c.dataset.photo) { c._r = trueRect(c); continue; }
      if (setup <= 0 || c._ep === photoEpoch || !SS.PHOTOS[c.dataset.photo] || photoSkipped(c)) continue;
      const r = trueRect(c); if (r.width && r.height) { c._r = r; setup--; }
    }
    // 2) dibujar
    for (const c of list) {
      if (c.dataset.photo) { drawPhoto(c, now); continue; }
      const set = SS.Anim.get(c.dataset.anim); // si su hoja aún no ha cargado, empieza a descargarla
      const r = c._r; if (!r || !r.width || !r.height) continue;
      // a la resolución real de la pantalla (hasta 3 píxeles por px de CSS): un píxel del lienzo, uno de la pantalla
      const dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      const resized = c.width !== W || c.height !== H;
      if (resized) { c.width = W; c.height = H; c._drew = null; } // (al cambiar de tamaño, el lienzo se vacía)
      if (!set) { drawStand(c, W, H); c._drew = null; continue; } // mientras carga su hoja: su retrato
      if (c._t0 === undefined) c._t0 = now;
      // cada animación se ve un rato (las de una sola pasada, hasta el final y un poco más) y pasa a la siguiente: la
      // siguiente del ciclo o, con data-random, una al azar distinta de la que acaba (con data-random="idle", el reposo
      // un buen rato, IDLE_REST, y entre reposo y reposo una de las demás al azar)
      const cyc = c.dataset.cycle.split(','), lenOf = (n) => { const a = SS.Anim.anim(set, n); return a.once ? a.dur + 0.8 : 2.6; };
      let t, name;
      if (c.dataset.random) {
        const base = c.dataset.random === 'idle' && cyc.includes('idle');
        const pick = () => {
          if (base && c._rn !== 'idle') { c._rn = 'idle'; c._rlen = IDLE_REST[0] + Math.random() * (IDLE_REST[1] - IDLE_REST[0]); }
          else {
            // ni la de ahora ni la última que no fue el reposo de base (si no queda otra, la que se pueda)
            const ok = cyc.filter((n) => n !== c._rn && !(base && n === 'idle')), l = ok.filter((n) => n !== c._rlast);
            const o = l.length ? l : ok.length ? ok : cyc;
            c._rn = c._rlast = o[Math.floor(Math.random() * o.length)]; c._rlen = lenOf(c._rn);
          }
          c._rt0 = now;
        };
        if (!c._rn || !cyc.includes(c._rn)) pick();
        if ((now - c._rt0) / 1000 > c._rlen) pick();
        name = c._rn; t = (now - c._rt0) / 1000;
      } else {
        const lens = cyc.map(lenOf); let i = 0;
        t = ((now - c._t0) / 1000) % lens.reduce((s, v) => s + v, 0);
        while (i < lens.length - 1 && t > lens[i]) { t -= lens[i]; i++; }
        name = cyc[i];
      }
      // el mismo encuadre para todas las animaciones del ciclo (cabe el golpe más largo). Pixel art: a un
      // número entero de píxeles del lienzo por píxel de la hoja (ver ART_FILL); si no, se amplía como en partida (ver
      // crisp en js/sprites/anim.js)
      if (c._extKey !== c.dataset.cycle) { c._ext = SS.Anim.extent(set, cyc); c._extKey = c.dataset.cycle; }
      const E = c._ext;
      const tall = Math.max(set.h, E.T);
      let s = Math.min((H * ART_FILL) / tall, (W * 0.96) / (E.L + E.R));
      if (SS.CHAR_SIZE > 0) {
        // Mismo tamaño y calidad para todos (03-12-2026): la misma escala para cualquier personaje, la que hace que su
        // altura de pie (SS.CHAR_SIZE) llene ART_SAME del recuadro (solo se reduce si su reposo no cabe de ancho), y
        // siempre con el mismo dibujo: ampliado sin suavizar y reducido con suavizado (draw en js/sprites/anim.js). Antes,
        // un número entero de píxeles de la pantalla por píxel de su hoja: unos salían más grandes que otros
        const k0 = c.dataset.anim + '|' + c.dataset.cycle;
        if (c._ext0Key !== k0) {
          c._ext0 = SS.Anim.extent(set, ['idle']); c._ext0Key = k0;
          // el centro de su figura de pie respecto a sus pies (px del juego): la media del centro de cada fotograma del
          // reposo (cada uno, recortado a su dibujo)
          const fs = SS.Anim.anim(set, 'idle').f; c._mid0 = fs.reduce((a, f) => a + (f.w / 2 - f.ax) / set.k, 0) / fs.length;
        }
        s = Math.min((H * ART_SAME) / SS.CHAR_SIZE, (W * 0.96) / (c._ext0.L + c._ext0.R));
      } else {
        const n = Math.floor(Math.min((H * ART_MAX) / (tall * set.k), (W * 0.98) / ((E.L + E.R) * set.k)));
        if (n >= 1 && n * set.k * tall >= H * 0.6) s = n * set.k; else s *= Math.min(1, SS.Anim.crisp(set, s));
      }
      // centrado en su reposo (igualados, SS.CHAR_SIZE): centrar todas sus animaciones juntas lo desplazaba hacia el otro
      // lado cuando su ataque se lanza hacia uno (Shikamaru, Vegetto, Choso, Maki… hasta un 41 % de su ancho)
      const ox = SS.CHAR_SIZE > 0 ? W / s / 2 - c._mid0 : (W / s - (E.L + E.R)) / 2 + E.L;
      // los pies, al 95 % del alto (algo más abajo si llena casi todo, lo justo para que la cabeza no toque arriba)
      // (igualados, SS.CHAR_SIZE: los pies de todos a la misma altura, al 95 %)
      const foot = SS.CHAR_SIZE > 0 ? 0.95 : Math.min(0.975, Math.max(0.95, (s * tall) / H + 0.012));
      // desde su hoja ya descodificada (animSrc); mientras se descodifica, solo si ese fotograma ya está reducido en su
      // caché: si no, se queda el que se ve (o su retrato)
      const fr = SS.Anim.frame(set, name, t), src = animSrc(c.dataset.anim, set, now);
      if (!src && !SS.Anim.cached(set, fr, { rs: s })) { if (c._drew !== c.dataset.anim) drawStand(c, W, H); continue; }
      const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      x.setTransform(s, 0, 0, s, 0, 0);
      SS.Anim.draw(x, src || set, fr, ox, (H / s) * foot, 1, { rs: s });
      c._drew = c.dataset.anim;
      // y, si sobra tiempo en este fotograma, deja reducido otro fotograma de su ciclo que aún no lo esté (uno por
      // fotograma, de 0,3 a 3 ms): al pasar a otra animación, los suyos ya están hechos (si no, se hacían en ese momento)
      if (src && performance.now() - t0 < 6) {
        const wk = c.dataset.anim + '|' + c.dataset.cycle + '|' + s;
        if (c._wqKey !== wk) { c._wqKey = wk; c._wq = [].concat(...cyc.map((n) => SS.Anim.anim(set, n).f)); }
        while (c._wq.length) { const f2 = c._wq.pop(); if (!SS.Anim.cached(set, f2, { rs: s })) { SS.Anim.draw(warmX(), src, f2, 0, 0, 1, { rs: s }); break; } }
      }
      const cap = c.nextElementSibling;
      if (cap && cap.classList.contains('anim-cap')) { const txt = animName(name); if (cap.textContent !== txt) cap.textContent = txt; }
    }
  }
  UI.hasPortrait = hasPortrait;
  const pimg = {};
  // Imagen del retrato para dibujarla en un lienzo (se carga una vez, y otra si falló la descarga: SS.img; onload permite
  // redibujar al terminar)
  SS.portraitImg = (id, onload) => {
    if (!hasPortrait(id)) return null;
    const im = (pimg[id] = SS.img('assets/portraits/' + id + '.png'));
    if (onload && !(im.complete && im.naturalWidth)) im.addEventListener('load', onload, { once: true });
    return im;
  };

  // ---------- Barra superior ----------
  // ICONOS DE LÍNEA DEL ESTILO GLASS (08-12-2026): los de la barra superior, el dock del menú y los récords, dibujados con
  // trazos redondeados de 1,8 (24 × 24, del color del texto: .gi en css/glass.css), como los del vídeo de referencia.
  // (Hasta entonces, pixel art de 7 × 7 y 8 × 8; los iconos del juego, SS.Icons, siguen en pixel art)
  const GI_PATHS = {
    play: '<path d="M8.5 5.6v12.8a1 1 0 0 0 1.53.85l10.1-6.4a1 1 0 0 0 0-1.7L10.03 4.75A1 1 0 0 0 8.5 5.6z"/>',
    collection: '<rect x="3.5" y="7.5" width="12.5" height="13" rx="2.5"/><path d="M8 3.5h10a2.5 2.5 0 0 1 2.5 2.5v10"/>',
    train: '<rect x="5" y="6.5" width="3" height="11" rx="1.3"/><rect x="16" y="6.5" width="3" height="11" rx="1.3"/><path d="M2.5 10v4M21.5 10v4M8 12h8"/>',
    shop: '<path d="M5.2 8.5h13.6l-1.1 10.7a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5.2 8.5z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/>',
    missions: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9.5 3h5v3h-5z"/><path d="m9 13.2 2.1 2.1 4-4.3"/>',
    records: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0V4z"/><path d="M8 6.2H5.6A1.6 1.6 0 0 0 4 7.8 3.6 3.6 0 0 0 7.6 11.4H8M16 6.2h2.4A1.6 1.6 0 0 1 20 7.8a3.6 3.6 0 0 1-3.6 3.6H16"/><path d="M12 13.5V17M8.5 20.5h7M9.8 17h4.4"/>',
    settings: '<path d="M4 7h9.5M18.5 7H20M4 17h3.5M12.5 17H20"/><circle cx="16" cy="7" r="2.5"/><circle cx="10" cy="17" r="2.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    sound: '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.5a7.8 7.8 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
    pause: '<path d="M9 6.5v11M15 6.5v11"/>',
    resume: '<path d="M8.5 6.4v11.2a.9.9 0 0 0 1.37.77l8.9-5.6a.9.9 0 0 0 0-1.54l-8.9-5.6A.9.9 0 0 0 8.5 6.4z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    skull: '<path d="M12 3.5a7.3 7.3 0 0 0-4.6 13V19a1.5 1.5 0 0 0 1.5 1.5h6.2a1.5 1.5 0 0 0 1.5-1.5v-2.5A7.3 7.3 0 0 0 12 3.5z"/><circle cx="9.2" cy="11.5" r="1.5"/><circle cx="14.8" cy="11.5" r="1.5"/><path d="M10.6 20.5v-2.2M13.4 20.5v-2.2"/>',
    star: '<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.6-5.1 2.6 1-5.6-4-3.9 5.6-.8L12 3.8z"/>',
    trophy: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0V4z"/><path d="M8 6.2H5.6A1.6 1.6 0 0 0 4 7.8 3.6 3.6 0 0 0 7.6 11.4H8M16 6.2h2.4A1.6 1.6 0 0 1 20 7.8a3.6 3.6 0 0 1-3.6 3.6H16"/><path d="M12 13.5V17M8.5 20.5h7M9.8 17h4.4"/>',
    chevron: '<path d="m9.5 6 6 6-6 6"/>',
  };
  // (Pixel Glass, 13-12-2026: dibujados a píxel, de js/pixelglass.js, los que tiene; los demás, de línea)
  const gi = (k, cls = '') => SS.PG && SS.PG.hasGlyph(k) ? SS.PG.glyph(k, cls) : `<svg class="gi ${cls}" viewBox="0 0 24 24" aria-hidden="true">${GI_PATHS[k] || ''}</svg>`;
  UI.gi = gi;
  // iconos del botón del fondo animado: pausa (dos barras) y reanudar (hasta el 08-12-2026, en pixel art de 7 × 7)
  const BG_ICON_PAUSE = gi('pause');
  const BG_ICON_PLAY = gi('resume');
  // el nombre de varias llaves de un tipo («Llaves legendarias»: el premio del Desafío semanal, 10-12-2026)
  const KEY_PL = { normal: 'Llaves normales', rara: 'Llaves raras', legendaria: 'Llaves legendarias', unica: 'Llaves únicas' };
  // las llaves que tiene, para la barra superior: icono y cuántas de cada tipo que tenga (sin ninguna, la normal y un 0)
  const keysPill = (d) => {
    const own = SS.KEYS.filter((K) => Save.keyCount(K.id) > 0);
    return (own.length ? own : [SS.KEYS[0]]).map((K) => `<span class="kp">${ic('k_' + K.id)}${fmt(Save.keyCount(K.id))}</span>`).join('');
  };
  // La píldora del perfil, con 4 px de cristal a cada lado entre su marco y lo de dentro (14-12-2026, a petición: «la
  // información que aparece dentro de la píldora (foto de perfil y nombre de usuario) siempre mantendrá 4 px de
  // espaciado en izquierda y derecha»; luego, «desde la última letra del nombre, en vez de 4 px, será 8 px; el lado
  // izquierdo se mantiene en 4 px»; el relleno, en css/glass.css). A la izquierda empieza la foto, justo en su sitio;
  // a la derecha, la última letra del nombre no pinta hasta el final de su hueco (le sobra 1 o 2 px, según la letra):
  // eso se mide (dibujándola en un lienzo, a su tamaño en pantalla) y se le quita al nombre con un margen negativo, así
  // los 8 px se cuentan hasta lo que se ve. Si el nombre no cabe y sale cortado, la última es la de «…»
  const profInk = (() => {
    let cv = null, key = '';
    const gap = (ch, cs, k) => {
      if (!cv) cv = document.createElement('canvas');
      const fs = parseFloat(cs.fontSize) * k, font = `${cs.fontStyle} ${cs.fontWeight} ${fs.toFixed(2)}px ${cs.fontFamily}`;
      let g = cv.getContext('2d'); g.font = font;
      const adv = g.measureText(ch).width, w = Math.ceil(adv) + 8, h = Math.ceil(fs * 1.8);
      cv.width = w; cv.height = h; g = cv.getContext('2d'); g.font = font; g.textBaseline = 'middle'; g.fillStyle = '#000';
      g.fillText(ch, 4, h / 2);
      const px = g.getImageData(0, 0, w, h).data;
      for (let x = w - 1; x >= 0; x--) for (let y = 0; y < h; y++) if (px[(y * w + x) * 4 + 3] > 96) return Math.max(0, 4 + adv - (x + 1));
      return 0;
    };
    // (y la píldora, de un ancho que la deja a un número entero de píxeles de los lados de la tarjeta, que está centrada
    // encima: así su marco y lo de dentro caen en píxeles enteros, sin uno a medias que se coma parte de los 4 px. Lo
    // que sobra para eso, menos de 2 px, va entre la foto y el nombre)
    const snap = (pf, nm) => {
      nm.style.marginLeft = '';
      const card = $('#hero-card'); if (!card) return;
      const cw = card.getBoundingClientRect().width, w0 = pf.getBoundingClientRect().width;
      if (!(cw > w0 + 0.01)) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1), k = Math.floor(((cw - w0) / 2) * dpr + 1e-6) / dpr, extra = cw - 2 * k - w0;
      if (extra > 0.01) nm.style.marginLeft = extra.toFixed(3) + 'px';
    };
    return (pf) => {
      const nm = $('.hp-nm', pf); if (!nm) return;
      const full = nm.dataset.full || (nm.dataset.full = nm.textContent); if (!full) return;
      const cs = getComputedStyle(nm);
      nm.style.marginRight = ''; nm.style.marginLeft = '';
      // (si el nombre no cabe, más ancho que la tarjeta, se corta aquí con «…», letra a letra, hasta que quepa: con el
      // «…» del navegador, text-overflow, el hueco de la letra que ya no entraba se quedaba vacío a su derecha, hasta
      // 14 px en vez de 4)
      if (nm.textContent !== full) nm.textContent = full;
      const rg = document.createRange();
      const fits = () => { rg.selectNodeContents(nm); return rg.getBoundingClientRect().width <= nm.getBoundingClientRect().width + 0.25; };
      const cut = !fits();
      if (cut) { const ch = [...full]; for (let n = ch.length - 1; n > 0; n--) { nm.textContent = ch.slice(0, n).join('') + '\u2026'; if (fits()) break; } }
      const last = [...nm.textContent].pop();
      const k0 = key; key = [nm.textContent, cs.fontSize, cs.fontFamily, document.fonts ? document.fonts.status : ''].join('|');
      if (!(key === k0 && nm._ink != null)) {
        // (la escala del ajuste de tamaño de la letra, font-size-adjust, que el lienzo no tiene: lo que mide el nombre
        // en la página contra lo que mide en el lienzo a su tamaño de letra)
        rg.selectNodeContents(nm);
        const g = (cv || (cv = document.createElement('canvas'))).getContext('2d');
        g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const k = rg.getBoundingClientRect().width / Math.max(1, g.measureText(nm.textContent).width) || 1;
        nm._ink = Math.round(gap(last, cs, k) * 4) / 4;
      }
      nm.style.marginRight = -nm._ink + 'px';
      snap(pf, nm);
      // (y su banner, del Perfil, al ancho que le queda: 14-12-2026)
      if (D() && D().perfil) pfBanner(pf, pfCur(null, true).banner);
    };
  })();
  UI._profInk = () => { const pf = $('#hero-prof'); if (pf) profInk(pf); };
  function topbar() {
    const d = D();
    if (!d) { setHTML($('.screen-cur'), ''); return; }
    // (con setHTML / setText / setAttr: solo se toca lo que cambia)
    setHTML($('#tb-ryo'), ic('ryo') + fmt(d.ryo));
    // llaves de la Tienda (desde el 01-12-2026; antes, los tickets): las que tiene de cada tipo, solo las que tiene (sin
    // ninguna, la normal con un 0). Al tocarlo, abre la Tienda
    setHTML($('#tb-keys'), keysPill(d));
    // la píldora del perfil (14-12-2026, a petición: «la pildora cuenta ahora será la píldora del perfil», encima de la
    // tarjeta del personaje; hasta entonces, en la barra superior, #tb-profile, con un punto verde detrás del nombre):
    // a la izquierda, la foto de perfil, y a su lado, el nombre de la cuenta. La foto, la cara del personaje escogido, y
    // cambia con él (14-12-2026, a petición: «hasta que la sección de personalización del perfil esté preparada, haz que
    // la foto de perfil sea el personaje que tenemos escogido»); sin retrato, el icono de una persona. (Hasta entonces,
    // la cara del personaje cuya Foto de maestría se eligió como foto de la cuenta, d.foto, con un aro dorado: se sigue
    // guardando, para cuando llegue esa sección)
    // Desde el 14-12-2026, con el Perfil (SCREENS.perfil): la foto elegida en él (de siempre, la del personaje escogido;
    // la dorada, de una Foto de maestría, con su fondo dorado), con su marco (un aro por dentro del círculo: el Sencillo,
    // el aro claro de siempre) y, de fondo, su banner (pfBanner, en profInk: después de ajustar su ancho)
    const pf = $('#hero-prof');
    if (pf) {
      const F = pfFoto(), mk = pfCur(null, true).marco;
      // (el marco, desde el 18-12-2026, la imagen del de Sergio: a 1,5 veces la foto, como en el Perfil; con el de
      // siempre también. Hasta entonces, un aro dibujado por dentro del círculo, y nada con el Sencillo)
      setHTML(pf, `<span class="hp-av mk${F.id ? ' on' : ''}${F.gold ? ' gold' : ''}">${F.id ? `<canvas class="hp-face" data-face="${F.id}"></canvas>` : ic('i_user')}<img class="hp-mc" src="${SS.Perfil.marco(mk)}" alt=""></span><span class="hp-nm">${escN(d.name)}</span>`);
      const pfc = F.id && $('canvas.hp-face', pf); if (pfc && !pfc._drawn) { pfc._drawn = true; drawFace(pfc, F.id); }
      profInk(pf);
    }
    // la dificultad elegida (10-12-2026; ver toggleDif): su punto de color, su nombre y la flecha del desplegable
    const DF = SS.difOf(Save.dif());
    setHTML($('#tb-dif'), `<i class="dif-dot" style="--dc:${DF.color}"></i><span class="dif-nm">${DF.name}</span>${DF.mul !== 1 ? `<small class="dif-mul">${SS.difMulTxt(DF)}</small>` : ''}${gi('caret', 'caret')}`);
    setAttr($('#tb-dif'), 'data-dif', Save.dif());
    Dock.dif(Save.dif()); // (y el botón Jugar del dock, de su color: 14-12-2026)
    // y el aviso de Misiones del dock: lo que hay por cobrar, misiones y logros (17-12-2026: al cobrar, al abrir cajas o
    // al volver de una partida, ya al día con cualquier pantalla abierta; ver Dock.badge)
    Dock.badge('missions', Save.pendingMissions() + Save.pendingAch());
    // Desafío semanal (10-12-2026): con el punto mientras le quede el intento de esta semana
    const R = SS.desafioSemana && SS.desafioSemana(), rb = $('#tb-reto');
    if (rb) { rb.classList.toggle('hidden', !R); rb.classList.toggle('unread', !!R && !Save.desafio(R).jugado); }
    // (el altavoz con sus ondas o tachado: desde el 08-12-2026, iconos de línea; antes, «♪» y «✕»)
    const soundOn = !d.settings.muted && (d.settings.music > 0 || d.settings.sfx > 0);
    setHTML($('#tb-sound'), gi(soundOn ? 'sound' : 'mute')); $('#tb-sound').classList.toggle('on', !soundOn);
    // fondo animado: el botón muestra lo que hará al tocarlo (pausa ‖ o reanudar ▶); en pausa, con el borde dorado
    const paused = !!d.settings.bgPaused, tbBg = $('#tb-bg'), tit = paused ? 'Reanudar el fondo animado' : 'Pausar el fondo animado';
    setHTML(tbBg, paused ? BG_ICON_PLAY : BG_ICON_PAUSE);
    setAttr(tbBg, 'title', tit); setAttr(tbBg, 'aria-label', tit); setAttr(tbBg, 'aria-pressed', String(paused)); tbBg.classList.toggle('on', paused);
    setHTML($('.screen-cur'), '<div class="pill">' + ic('ryo') + fmt(d.ryo) + '</div><div class="pill keys">' + keysPill(d) + '</div>');
    $('#tb-news').classList.toggle('unread', !newsSeen());
  }
  UI.topbar = topbar;

  // ---------- Novedades ----------
  // ic: icono del juego (SS.Icons) o img: ilustración (ruta de un png)
  const NEWS = [
    { img: 'assets/ui/dock/perfil.png', t: 'Tarjetas de perfil', p: 'Toca el nombre de cualquier jugador para ver su tarjeta de perfil: el tuyo, encima de tu personaje en el menú; los del Ranking; y los de tus amigos del grupo. Lleva su foto con su marco, su título y su fondo, sus tres personajes favoritos de pie en sus pedestales, su mejor partida, sus horas jugadas y sus logros conseguidos. En el Perfil, en la pestaña Favorito, ahora eliges tres: el de en medio, en el pedestal más alto.' },
    { ic: 'i_skull', t: 'Enemigos con personalidad', p: 'Hay dos enemigos nuevos con papel: unos invocan ayuda, marcando en el suelo unos círculos de su color de los que salen más enemigos (si los tumbas antes, no sale ninguno), y otros corren hacia ti, se paran, parpadean con su círculo en el suelo y explotan. Se suman a los que curan, ponen escudos, saltan sobre ti y disparan rayos. Y ya no llevan ningún símbolo encima de la cabeza: se les reconoce por lo que hacen y por sus avisos en el suelo.' },
    { img: 'assets/attacks/frenesi/icono.png', t: 'Frenesí y Concentración, hasta +40 %', p: 'Las técnicas pasivas Frenesí y Concentración dan ahora +8 % por nivel: como mucho, al nivel 5, un 40 % más de daño con tus técnicas Físicas o Mágicas (antes, +13 % por nivel, hasta +65 %).' },
    { ic: 'i_skull', t: 'Enemigos más resistentes', p: 'Desde el principio de la partida y en todas las dificultades, los enemigos tienen el doble de vida. La defensa que ganan cada 5 minutos sigue igual. Los jefes no cambian. Y la pantalla ya no se queda temblando al pausar justo después de un golpe fuerte.' },
    { img: 'assets/eventos/navidad/shenron-icono-gorro.png', t: 'Shenlong, con gorro navideño', p: 'Por Navidad, Shenlong lleva un gorro de Papá Noel: en su aparición, cuando se mueve, cuando ataca y cuando ruge, en todas las direcciones.' },
    { img: 'assets/bosses/shenron-icono.png', t: 'Juicio Final: la nueva lucha contra Shenlong', p: 'Al reunir las siete bolas de dragón empieza el Juicio Final, y Shenlong ya no se queda lejos: te persigue cada vez más deprisa y su toque te quita casi media vida. Es invencible y cada minuto recibe menos daño, nada frena el daño que te hace (ni la armadura ni las pasivas de aguante) y de él no se huye: si te alejas, desaparece y cae delante de ti sobre un sello dorado. Además, rompe una de tus reliquias en los minutos 2, 4, 6 y 8 y estrena ataques: la Cruz de Jade, la Senda del Dragón, la Presión del Dragón, el Abanico Celestial y, desde el minuto 5, las Escamas Doradas, que giran por la arena. Si aguantas 10 minutos, ¡Legendario! Lo verás en los resultados y en el Ranking.' },
    { img: 'assets/ui/marca/icono-192.png', t: 'Nuevo icono y nuevo logotipo', p: 'Anime Survivor vuelve a cambiar de imagen. El icono es ahora una bola de dragón de dos estrellas sobre una nube dorada: lo verás en la pestaña del navegador, al añadir el juego a la pantalla de inicio del móvil y en la pantalla de la cuenta. Y el logotipo, «ANIME SURVIVOR» en pixel art, con «ANIME» en blanco y azul hielo y «SURVIVOR» en amarillo y naranja, sale al abrir el juego, mientras se prepara el mundo.' },
    { img: 'assets/bosses/shenron-icono.png', t: 'El Deseo de Shenlong', p: 'Si reúnes las siete bolas de dragón, después de su animación Shenlong te concede un deseo antes de la fase 3. Elige uno de tres: Una reliquia más, para llevar una reliquia más en esa partida y elegir la que quieras de todas, menos las que ya llevas (en Normal, 2; en Difícil, 3, y en Pesadilla, 4); Llaves ×2, el doble de las llaves que consigas en la partida, o ShuriKoins ×2, el doble de los ShuriKoins. Lo verás en los resultados.' },
    { ic: 'i_nexo', t: 'Como mucho 4 en la barra de abajo', p: 'Ahora cuenta lo que llevas en la barra de abajo: cada Nexo cuenta como una habilidad y cada técnica de fuera, otra, y siempre suman 4 como mucho. En cuanto formas tu primer Nexo con 2 técnicas, ya te pueden salir técnicas nuevas: con un Nexo de 3, puedes llevar otras 3 fuera. Y con la tecla R rebarajas las mejoras al subir de nivel.' },
    { ic: 'i_skull', t: 'Combates más duros', p: 'Los árboles, las rocas grandes, los troncos y demás objetos grandes de todos los mapas paran todos los ataques, los tuyos y los de los enemigos. Las estelas y las explosiones de los ataques enemigos siguen haciendo daño mientras se ven. Cada 5 minutos, hasta el 30, los enemigos tienen algo más de defensa y de daño. Las grietas se abren cada 3 minutos y 45 segundos, tus técnicas salen más pegadas a tu personaje, Robustez da algo menos de defensa y los guardianes dimensionales de la fase 2 tienen menos vida.' },
    { ic: 'i_album', t: 'Rarezas repartidas', p: 'Los personajes se reparten ahora por igual entre las rarezas: 40 Comunes, 40 Raros, 40 Épicos y 40 Legendarios, y solo 20 Únicos. Algunos bajan de rareza, con su vida y su daño a la medida de la nueva.' },
    { ic: 'i_gear', t: 'Más cómodo en el móvil', p: 'En el móvil, al abrir cualquier pantalla se quita la barra de abajo, para que se vea entera. Las ventanas, como Cambiar voluntad o los Pergaminos, se abren sin parpadear. Ya no salen avisos al reclamar misiones o al elegir algo. Y al pasar de fase desaparecen los orbes, los cofres, las grietas y los ataques que quedaban, y la cámara sigue solo a tu personaje.' },
    { img: 'assets/ui/dock/perfil.png', t: 'Nuevos banners, fondos y marcos para tu perfil', p: 'El Perfil estrena 60 diseños: 20 banners para la píldora con tu nombre, 20 fondos para la tarjeta del perfil y 20 marcos para tu foto, 10 fijos y 10 animados de cada. Elígelos en Perfil → Banner, Fondo y Marco. Los banners y la mayoría de fondos y marcos son para todos; los que se ganaban con algo se siguen ganando igual, ahora con un diseño nuevo: por ejemplo, el marco Oro, con el Marco de maestría, o el fondo Dunas de oro, con el Aura de maestro. Los diseños provisionales de antes ya no están: si tenías uno puesto, pasas al nuevo que se consigue igual o al de siempre.' },
    { ic: 'i_trophy', t: 'Récords pasa a llamarse Ranking', p: 'Récords pasa a llamarse Ranking y estrena diseño: arriba, Shenlong en su aro dorado, rodeado de las siete bolas de dragón, en un templo de mármol y oro entre las nubes. Debajo eliges Solo o Grupo y filtras por periodo, por cuenta o por personaje. Los tres primeros de cada lista suben al podio, con el personaje con el que jugaron, la foto y el marco de su Perfil y su marca; el primero, con corona. Desde el 4.º, la lista de siempre. Se abre igual: con el trofeo del menú de abajo o tocando tus récords, bajo la tarjeta del personaje.' },
    { ic: 'i_mission', t: 'Reclamar todos los logros a la vez', p: 'En Logros hay un botón «Reclamar todo» cuando tienes logros cumplidos sin reclamar: te dice cuántos son y cuánto ganas, y los cobra todos de una vez, de todas las categorías.' },
    { img: 'assets/ui/icono-anterior.png', t: 'Nuevo icono, isotipo y logotipo', p: 'Anime Survivor estrena imagen: un sol naranja con un torii delante de una montaña nevada, entre nubes y envuelto en estelas de fuego. El logotipo sale al abrir el juego, mientras se prepara el mundo; el isotipo, en la pantalla de la cuenta, y el icono, en la pestaña del navegador y al añadir el juego a la pantalla de inicio del móvil.' },
    { img: 'assets/passives/aprendizaje/icono.png', t: 'Subir de nivel cuesta más cada 10 niveles', p: 'Los primeros niveles se suben igual de rápido, pero cada 10 niveles subir pide más experiencia, y cada vez más: del nivel 10 al 19, un 15 % más que antes; del 20 al 29, un 32 % más; del 30 al 39, un 52 % más; y así sin fin, cada decena un 15 % más cara que la anterior (en el nivel 50, el doble; en el 100, cuatro veces). Al principio de la partida casi no se nota, pero a la larga se sube bastante más despacio: hacia el minuto 30 vas por el nivel 110, más o menos, en vez de por el 220. Por eso los logros y las misiones de alcanzar un nivel piden ahora niveles más bajos, a los que se llega más o menos al mismo minuto que antes: el logro secreto, por ejemplo, el nivel 120 en vez del 250.' },
    { ic: 'i_nexo', t: 'Como mucho 4 habilidades activas por Nexo', p: 'Al subir de nivel ya solo te pueden salir 4 habilidades activas distintas, contando la del principio: con 4, solo salen sus mejoras, y así subes antes las que ya has elegido. Cuando unes 4 técnicas en un Nexo completo, pueden salir otras 4 para el siguiente Nexo. Las técnicas pasivas, como Frenesí o Robustez, no cuentan: siguen siendo como mucho 2 por partida.' },
    { ic: 'i_mission', t: 'Misiones con tus personajes y con reliquias', p: 'Las misiones de jugar con un personaje concreto solo te piden personajes que tienes, y ahora se turnan con otras de jugar con un personaje de un tipo o de una rareza (común, raro, épico, legendario o único). Y hay misiones nuevas de jugar con una reliquia, la que quieras: la que eliges para empezar o una que encuentres en el mapa.' },
    { ic: 'i_skull', t: 'Más jefes por el mapa y una fase 2 algo más suave', p: 'Ahora salen más jefes por el mapa: además del de cada 3 minutos, en cada minuto de entre medias hay un 40 % de probabilidades de que llegue otro, si no queda ninguno vivo ni hay una grieta abierta. Son tan fuertes como el último de los de cada 3 minutos. Y en la fase 2, la búsqueda de las bolas de dragón, los jefes pegan un 20 % menos y esperan un poco más entre un ataque y el siguiente.' },
    { img: 'assets/passives/regeneracion/icono.png', t: 'Pasivas renovadas y ramen sin límite', p: 'Las habilidades pasivas que salen al subir de nivel cambian: Vitalidad da +20 de vida, y te cura lo que sube, y Regeneración +0,9 de vida por segundo, y las dos ya no tienen límite. Potencia sigue en +10 % de daño, hasta el nivel 40; Armadura quita un 6 % del daño de cada golpe, hasta el 12; Manos ágiles quita un 8 % de la recarga de tus técnicas, hasta el 10; Agilidad da +7 % de velocidad y Sabelotodo +12 % de experiencia, hasta el 8, y la Bolsa imantada +30 % de radio, hasta el 6, donde ya lo recoge todo. Las que se llenan pronto dejan de salir, y a la larga salen sobre todo Potencia, Vitalidad, Regeneración y el Ramen Ichiraku, que ahora es una carta más, sin límite, y cura el 45 % de tu vida. Las técnicas pasivas también suben: Frenesí y Concentración dan +13 %, Impulso +10 % de velocidad y Robustez −7 % de daño recibido, y puedes llevar como mucho 2 por partida.' },
    { ic: 'i_mission', t: 'Misiones y logros nuevos', p: 'Las misiones cambian por completo. Cada día salen 5 misiones diarias, una de cada rango (D, C, B, A y S) y de categorías distintas: supervivencia, eliminación, personajes, habilidades, jefes, tienda, progreso y especiales. Ya no hay que aceptarlas: avanzan solas mientras juegas, se pueden completar varias a la vez y, al cumplir una en plena partida, te lo avisa. Puedes cambiar una al día gratis. Cada semana hay 10 misiones semanales más difíciles y una misión especial con un premio exclusivo, y al cobrar 5, 10 y todas ganas premios extra. Las misiones diarias que cobras suman a tu racha: a las 3, 10, 20 y 30, más premios. Y los logros pasan a ser 113, en 13 categorías: supervivencia, eliminaciones, jefes, personajes, habilidades, economía, progreso, partidas, tipos, desafíos especiales, secretos (que no se ven hasta conseguirlos), prestigio y colección. Al completar una categoría entera ganas un título para tu Perfil; los secretos dan el marco Enigma y el prestigio, el fondo Renacimiento. Lo que ya llevabas jugado cuenta.' },
    { ic: 'i_skull', t: 'Grietas con árboles y rocas que te cubren', p: 'Cada grieta reparte ahora al azar por su arena árboles, pinos, rocas, troncos, arbustos, setas y matas de hierba, distintos en cada grieta. Los árboles, los pinos, las rocas y los troncos paran todos los ataques, como los muros y los pilares de refugio: los tuyos y los del jefe. Escóndete detrás de ellos, pero recuerda que a ti también te tapan.' },
    { ic: 'i_skull', t: 'Enemigos más variados y experiencia ×3', p: 'Al principio de la partida salen algo menos de enemigos, y más variados: los personajes enemigos mezclan animes y tipos distintos y se van turnando, para que no salga casi siempre el mismo; la emboscada del principio es de 4, cada uno de un personaje distinto, y durante los primeros 4 minutos llegan personajes nuevos cada 40 segundos en vez de cada 75. Y los orbes de experiencia valen ahora ×3 en vez de ×5.' },
    { ic: 'i_access', t: 'Apuntar a mano, en Accesibilidad', p: 'En Ajustes → Accesibilidad, y también en la pausa, sale ahora la forma de apuntar de tu aparato: en el móvil, apuntar con el dedo, y en el ordenador, apuntar con el ratón. Y al apuntar con el dedo ya no sale la flecha naranja alrededor de tu personaje: te guía el joystick de apuntar.' },
    { ic: 'i_gear', t: 'Mejor en el iPhone y sin destellos al subir de nivel', p: 'Con el móvil en horizontal y las barras del navegador a la vista, el inicio ya no queda apretado: la tarjeta de tu personaje es más grande, y su nombre, el de tu perfil y los del menú de abajo se leen enteros. En el iPhone, nada queda debajo de la isla ni de las esquinas de la pantalla. Para jugar sin las barras de Safari, añade el juego a la pantalla de inicio (botón Compartir → «Añadir a pantalla de inicio»). Y al subir varios niveles seguidos, la ventana ya no parpadea: cada mejora sale en la misma ventana, con el nivel que toca.' },
    { ic: 'i_skull', t: 'Todos los ataques chocan con los muros', p: 'Ahora todos los ataques, absolutamente todos, chocan con los muros: los tuyos, los de los enemigos, los de los jefes del mapa y de las grietas y los de Shenlong. Lo que cae del cielo o sale del suelo solo aparece donde el jefe te ve, las ondas, los alientos y los anillos se cortan en el muro y lo que avanza choca con él: esconderte detrás de un muro te protege. Y en las grietas, los pilares de refugio que salen en los cambios de fase también paran todos los ataques, los tuyos también.' },
    { img: 'assets/bosses/shenron-icono.png', t: 'Cambios de fase con nombre y destello', p: 'Al llegar al minuto 30 y al reunir las siete bolas de dragón, la pantalla se pone blanca con un destello y sale el nombre de la nueva fase en grande: «Fase 2: Búsqueda de las bolas de dragón» y «Fase 3: ¡Juicio Final!». Y ya no se quedan ataques a medias en la pantalla: al cambiar de fase desaparece todo lo que los jefes estaban lanzando, sus avisos del suelo y los números de daño. Con «Menos sacudidas y destellos» en los Ajustes, el destello es un velo blanco suave.' },
    { ic: 'i_gear', t: 'Partida más cómoda en el móvil: HUD pequeño y apuntar con el dedo', p: 'En el móvil, la barra de vida, la de experiencia, la foto de tu personaje y las monedas ocupan ahora mucho menos, y la barra de vida de los jefes sale arriba, debajo del reloj, sin tapar la partida. Y ya puedes apuntar: arrastra otro dedo por la parte derecha de la pantalla y tus técnicas dirigidas saldrán hacia allí (una flecha naranja junto a tu personaje te lo indica). Al soltarlo, vuelven a apuntar solas al enemigo más cercano. Puedes quitarlo en Ajustes → Controles.' },
    { img: 'assets/passives/aprendizaje/icono.png', t: 'Orbes de experiencia ×5', p: 'Cada orbe de experiencia vale ahora cinco veces más al recogerlo: si antes te daba 10, ahora te da 50. Caen los mismos orbes que antes, los de los enemigos, los jefes y los cofres, pero subirás de nivel muchísimo más rápido y te saldrán cartas de mejora mucho más a menudo.' },
    { ic: 'i_skull', t: 'Menos enemigos al principio y niveles mucho más rápidos', p: 'Las partidas empiezan con menos enemigos: una pequeña emboscada al principio y, durante los primeros minutos, llegan más despacio que antes, para que tengas tiempo de hacerte fuerte. Y subir de nivel cuesta menos de la mitad de experiencia: el nivel 5 llega en unos 20 segundos y el 10 hacia el minuto y medio, así que tendrás tus técnicas mejoradas mucho antes. Además, los jefes del mapa y las grietas ya no coinciden: si hay un jefe en el mapa, la grieta se abre en cuanto lo derrotes. Y cada cofre maldito (el baúl grande) que abras te sube un nivel. Las baldosas de curación del suelo dan ahora +5 de vida cada segundo, tengas la vida que tengas.' },
    { img: 'assets/passives/vitalidad/icono.png', t: 'Vida de los personajes y Entrenamiento reajustados', p: 'Cada personaje tiene ahora la vida según su rareza: los Comunes, entre 80 y 90; los Raros, entre 90 y 100; los Épicos, entre 100 y 115; los Legendarios, entre 115 y 120, y los Únicos, entre 120 y 135. Y cada nivel de las mejoras del Entrenamiento da ahora un poco: Vitalidad, +3 de vida; Potencia, +1,5 % de daño; Agilidad, +1,5 % de velocidad; Manos ágiles, −1 % de recarga; Armadura, −0,75 % de daño recibido; Regeneración, +0,1 de vida por segundo; Bolsa imantada, +12 % de radio de recogida; Sabelotodo, +2 % de experiencia; Puntos Vitales, +1 % de crítico, y Destello Negro, +5 % de daño de los críticos. Ya no empiezas la partida con esas pasivas: te salen al subir de nivel, como siempre. Lo que ya habías comprado se queda.' },
    { ic: 'pr_emb', t: '¡Llega el Prestigio: Voluntad legendaria!', p: 'Arriba del Entrenamiento está ahora el Prestigio de cada personaje, que puede conseguir hasta 50 veces. Cada prestigio le da a él +0,4 % de vida, velocidad, daño, armadura, regeneración y crítico, hasta un +20 %. Para conseguirlo, completa sus cuatro misiones: todas sus mejoras del Entrenamiento al máximo, derrotar jefes con él, derrotar enemigos con él y llegar a un minuto de una partida con otro personaje. Los jefes y los enemigos se van sumando entre partidas. Al prestigiar, sus mejoras del Entrenamiento vuelven a 0 y conservas todo lo demás. Cada 5 prestigios, sus misiones son más difíciles.' },
    { ic: 'i_skull', t: 'Golpes de los enemigos reajustados', p: 'Un golpe normal de un enemigo quita ahora unos 10 de vida al empezar la partida, unos 15 hacia el minuto 10 y unos 30 al final. Después cuenta la tabla de tipos: si su tipo es eficaz contra el tuyo, ×1,5; si es poco eficaz, menos. Los élites, los saltos y los rayos de los enemigos pegan algo más, los jefes bastante más, y tu armadura sigue quitando su parte. Ya no hay un mínimo de 30 por golpe.' },
    { ic: 'i_skull', t: 'Emboscada al empezar y jefes que estallan', p: 'La partida empieza con una emboscada: nada más empezar, un grupo de enemigos te rodea, y durante los primeros minutos siguen llegando más deprisa que antes. En las grietas, cuando el jefe acaba el ataque especial de cada cambio de fase, junta energía otra vez y estalla: una onda que barre toda la arena y te expulsa si no estás detrás de un pilar, un árbol o una roca. Y las técnicas de Barrido horizontal tardan 2 segundos más en recargarse.' },
    { ic: 'i_skull', t: 'Hordas por tipos y más acción desde el principio', p: 'Las hordas cambian: cada 2 minutos llega una horda de un tipo o de dos (las de los minutos 6, 12, 18 y 24, siempre de dos y por todos los lados), y todos sus enemigos son personajes que tienen ese tipo, como primero o como segundo. Traen muchos más enemigos que antes y ya no aparecen de golpe a tu lado: salen lejos y van llegando poco a poco. Ya no hay flechas: un aviso te dice de qué tipo es, para que aproveches tus técnicas eficaces. Y la partida empieza con muchos más enemigos desde el primer momento: si te quedas quieto, te rodean, así que tendrás que moverte.' },
    { ic: 'i_skull', t: 'Jefes: ataques nuevos y más tornados', p: 'Los jefes de las grietas estrenan seis ataques: la embestida, en la que se lanza contra ti por un carril que se ilumina antes; las sombras, copias suyas que aparecen a tu alrededor y cargan contra ti; la espiral, esferas que salen girando a su alrededor; las cadenas, filas de esferas que cruzan el campo en diagonal; la muralla, una barrera que barre el suelo hacia ti, y las medias lunas, que te persiguen un rato. Los jefes con dos tipos atacan también con el segundo, con su color y su daño, y los tornados salen más a menudo y de dos en dos. Además, los ataques especiales que hace el jefe desde el centro al cambiar de fase te matan de un golpe si no te escondes, y los jefes de las grietas sueltan siempre una llave rara.' },
    { ic: 'i_objeto', t: 'Los objetos ahora son reliquias', p: 'Los objetos de la Tienda se llaman ahora reliquias, y todos son de la misma clase: ya no hay Transformaciones ni Compañeros. La pestaña de la Tienda es Reliquias y sellos, y en el Entrenamiento, el Objeto inicial, el Segundo objeto y el Tercer objeto son ahora Reliquia inicial, Segunda reliquia y Tercera reliquia. Siguen funcionando igual y conservas todas las que tenías.' },
    { img: 'assets/ui/icons/i_cerrajero.png', t: 'Nueva mejora: Cerrajero', p: 'En el Entrenamiento llega Cerrajero, justo después de Codicia de Nami: tiene 5 niveles y cada uno hace que las llaves de la Tienda caigan un 10 % más a menudo en la partida, de los jefes, los cofres y los enemigos élite. Además, las mejoras están ahora en dos partes: arriba las pasivas, hasta Mil Técnicas, y debajo, desde Movimiento Inicial, las demás, en tarjetas como las otras. Toca la de Movimiento Inicial, Segundo movimiento inicial, Fūinjutsu o Reliquia inicial para desplegar lo que puedes elegir.' },
    { img: 'assets/bosses/shenron-icono.png', t: 'Shenlong: ataques rediseñados', p: 'El jefe final cambia de nombre: ahora es Shenlong. Y todos sus ataques estrenan efectos que solo usa él, en verde esmeralda y dorado: estrellas doradas, gemas de jade y cristales que salen de su boca, una lluvia de estrellas fugaces, un aliento de relámpagos, el Rayo Celestial, columnas de luz que caen del cielo, un torbellino con tornados de hojas de jade y oro, y su embestida contra el suelo. En Siete Esferas, las bolas de dragón salen de su pecho, giran a su alrededor, se unen en una estrella de siete puntas y salen disparadas hacia ti, girando y con su estela. Y los avisos del suelo de todos sus ataques son ahora verdes.' },
    { ic: 'i_skull', t: 'Ataques nuevos para todos los jefes', p: 'Los 27 jefes estrenan ataques, distintos en cada uno y del color de su tipo: llamaradas, garras, picos de hielo y estacas de arena que brotan del suelo, tentáculos, géiseres, tornados, agujeros negros, lluvias de rocas o de carámbanos... Y hay cinco ataques nuevos: el aliento, un cono que sale de su boca; el sismo, una fila de pinchos o grietas desde el jefe hasta más allá de ti; los charcos, zonas que te hacen daño mientras estés dentro; el zarpazo, un golpe delante de él si estás cerca, y el orbe, una esfera lenta que estalla donde estabas. Los jefes que salen en el mapa usan ahora estos mismos ataques, todos desde el principio y más deprisa cuando se enfurecen.' },
    { img: 'assets/bosses/lucifero-icono.png', t: '¡7 jefes nuevos de Black Clover!', p: 'Siete diablos de Black Clover llegan a las grietas dimensionales, a los jefes del mapa y a la búsqueda de las bolas de dragón, en pixel art animado en las 8 direcciones: Lucifero, el rey supremo del Inframundo; Adramelech, uno de los tres reyes del Inframundo; Megicula, la diablesa de las maldiciones; Zagred, el diablo que engañó a los elfos; Lilith, la diablesa del hielo; Naamah, la diablesa del fuego, y los Demonios Gemelos, la fusión de las dos. Como los demás jefes de las grietas, tienen sus tipos, luchan en tres fases con sus propios ataques y su ataque especial al cambiar de fase, y al derrotarlos ganas una habilidad especial.' },
    { img: 'assets/portraits/kakashi.png', t: '¡60 personajes nuevos!', p: 'Llegan diez personajes más de cada anime: Kakashi, Obito, Kaguya y Might Guy en Naruto; Doflamingo, Akainu, Kizaru y Kuma en One Piece; Freezer, Cell, Bardock y los androides en Dragon Ball; Kashimo, Higuruma y Uraume en Jujutsu Kaisen; Licht, Nozel y Charlotte en Black Clover; Uvogin, Morel y Machi en Hunter x Hunter, y muchos más. Ya son 180, treinta por colección, cada uno con sus tipos, su habilidad pasiva, su voluntad innata, su Prueba de Dominio y sus pergaminos. Búscalos en las cajas de la Tienda.' },
    { ic: 'i_objeto', t: 'Habilidades especiales: de las grietas', p: 'Las habilidades especiales salen ahora sobre todo de las grietas: al ganar una, siempre te llevas la de su jefe. Los jefes del mapa la sueltan solo un 5 % de las veces y los cofres malditos un 10 % (antes, un 30 %), y los cofres normales ya no sueltan ninguna.' },
    { ic: 'i_lock', t: 'Candado en Difícil y Pesadilla', p: 'Difícil y Pesadilla llevan ahora candado. Para desbloquear Difícil, llega al minuto 30 en una partida en Normal; para Pesadilla, llega al minuto 30 en una partida en Difícil. Si ya lo habías conseguido en una partida que sigue en Récords, ya la tienes abierta.' },
    { img: 'assets/pickups/bolas/bola-1.png', t: 'Bolas de dragón más seguidas', p: 'En la búsqueda de las bolas de dragón, la primera sale a los 35 segundos y cada una de las demás, 35 segundos después de conseguir o perder la anterior (antes, una cada 3 minutos). Y en el Altar de invocación basta con quedarse 10 segundos.' },
    { ic: 'i_scroll', t: 'Lo que consigues en la partida, a la vista', p: 'Las cartas que eliges al subir de nivel salen ahora, cada una en su recuadro con cuántas veces la has cogido, en «Habilidades pasivas»: en la pausa (pestaña Partida, bajo las estadísticas) y en los resultados al acabar la partida. Solo lo que consigues en la partida, sin lo que ya tenías de antes.' },
    { img: 'assets/ui/icons/i_bolsa.png', t: 'Nueva carta: la Bolsa de ShuriKoins', p: 'Al subir de nivel, una de las cartas puede ser ahora una Bolsa de ShuriKoins: si la eliges, +100 ShuriKoins para el botín de la partida. Y cuando ya no te queda nada por mejorar, siempre sale.' },
    { ic: 'i_bolt', t: 'Subes de nivel mucho antes', p: 'Los primeros niveles de la partida cuestan mucho menos experiencia: el primero pide 7 en vez de 20, el décimo 50 en vez de 118, y hasta el nivel 50 cada uno pide menos que antes. Desde ahí, cada nivel cuesta un poco más que antes, para que la subida se vaya haciendo más difícil.' },
    { img: 'assets/ui/icons/i_destello.png', t: 'Nuevos iconos del Entrenamiento', p: 'Destello Negro, Ultra Instinto, Codicia de Nami y Mil Técnicas estrenan dibujo en el Entrenamiento: un rayo negro, una llama blanca, una bolsa de ShuriKoins y dos pergaminos de técnicas.' },
    { ic: 'i_user', t: '¡Llega tu Perfil!', p: 'Toca el nuevo icono Perfil del menú de abajo, o la píldora con tu nombre, encima de la tarjeta del personaje, para abrir tu Perfil. (Ajustes sigue en la barra de arriba.) Elige tu foto (la cara de cualquiera de tus personajes, o su foto dorada de maestría), el marco de la foto, el banner de la píldora, tu título, el fondo del perfil y tu personaje favorito, y mira cuántas horas llevas jugadas. Muchos marcos, títulos y fondos se consiguen con logros y hazañas: reunir las 7 bolas de dragón, aguantar en Pesadilla, derrotar a los jefes de las grietas o subir la maestría de tus personajes.' },
    { img: 'assets/pickups/bolas/bola-1.png', t: 'La búsqueda de las bolas, ahora contra jefes', p: 'Durante la búsqueda de las bolas de dragón ya no salen enemigos normales: solo Shenlong y jefes, que llegan uno cada pocos segundos y se quedan, cada vez más a la vez, cada uno con sus ataques, con ocho veces más vida, más defensa y un daño que crece cada vez más deprisa. Cada oportunidad dura 45 segundos, hasta recoger su bola: al guardián hay que derrotarlo a tiempo, y en el altar hay que aguantar 15 segundos encima. Si se acaba el tiempo, la bola vuelve a esconderse y saldrá en otra oportunidad.' },
    { ic: 'i_skull', t: 'Los jefes de las grietas luchan en tres fases', p: 'Los jefes de las grietas dimensionales tienen ahora tres fases, con la barra de vida partida en tres. Al vaciar un tramo, el jefe vuelve al centro, se hace invulnerable 2 segundos mientras carga y lanza un ataque especial que cubre casi toda la arena: una explosión dimensional, un barrido de rayos o una lluvia de meteoritos. Solo el escenario te protege: escóndete detrás de una roca, un árbol o un muro, o de los pilares de piedra que salen del suelo. Cada jefe tiene sus propios ataques, todos del color de su tipo, y en cada fase ataca más a menudo.' },
    { img: 'assets/pickups/bolas/bola-4.png', t: 'Nueva etapa: la búsqueda de las bolas de dragón', p: 'Al llegar al minuto 30, Shenlong ya no acaba la partida: te ronda de lejos mientras buscas las siete bolas de dragón, y sus ataques pueden matarte, con cinco nuevos: la Onda del Dragón, el Rayo Celestial, Siete Esferas, el Relámpago Divino y el Torbellino del Dragón. Sale una oportunidad cada 3 minutos: guardianes dimensionales, el cofre del dragón escondido por el mapa, el altar de invocación, el cofre dimensional, la lluvia de meteoritos y, para la última bola, Protege el artilugio. Al reunirlas, vuelves al centro de un mapa pequeño y redondo: sin más enemigos, Shenlong va a por todas y te debilita cada poco. En los Récords, las bolas cuentan antes que el tiempo.' },
    { ic: 'i_objeto', t: 'Los objetos que llevas dependen de la dificultad', p: 'Cuántos objetos puedes llevar a la vez en la partida depende ahora de la dificultad: 1 en Normal, hasta 2 en Difícil y hasta 3 en Pesadilla. El segundo y el tercer hueco siguen saliendo de las mejoras Segundo objeto y Tercer objeto del Entrenamiento: en Difícil necesitas el Segundo objeto, y en Pesadilla, los dos.' },
    { ic: 'i_objeto', t: 'Habilidades especiales en cofres y jefes', p: 'Los cofres, los cofres malditos y los jefes que salen en el mapa tienen ahora un 30 % de probabilidad de soltar una habilidad especial. Cae al suelo con un halo de su color y, si queda fuera de la pantalla, una flecha en el borde te indica dónde está. Al recogerla, se queda en un hueco libre o puedes cambiarla por una de las tuyas. Los jefes de las grietas te siguen dando una siempre.' },
    { ic: 'i_nexo', t: 'Nexo o técnicas de fuera, y teclas 1, 2, 3…', p: 'Ya no es obligatorio usar el Nexo: usas un Nexo entero o una técnica de fuera de tus Nexos, pero nunca juntos. Elige qué usar tocándolo en la barra de abajo o con las teclas 1, 2, 3… (cada cosa lleva su número). Puedes conseguir hasta 12 técnicas por partida. Arriba a la izquierda ya solo salen las técnicas pasivas. La Ayuda de Nero aleja la cámara un 50 % (antes, un 75 %).' },
    { ic: 'i_nexo', t: 'Más de un Nexo Dimensional', p: 'Cuando completas un Nexo con 4 técnicas, los siguientes Fragmentos de Nexo empiezan otro, con otras técnicas: hasta 3 Nexos por partida. En la barra de abajo salen todas tus técnicas, y cada Nexo es un cuadro partido en 4. Solo un Nexo está activo a la vez: cambia de Nexo tocándolo, y todas sus técnicas entran juntas. La técnica suelta sigue aparte: tócala por cualquier otra de las tuyas.' },
    { ic: 'i_nexo', t: 'Nexo Dimensional: eliges qué técnicas se unen y llevas una suelta', p: 'Ahora empiezas cada partida con una sola técnica, suelta, sin Nexo todavía. Las técnicas que consigas al subir de nivel ya no tienen límite: las que no estén activas se quedan en la barra de abajo, apagadas, conservan su nivel y también puedes mejorarlas. La técnica suelta la cambias cuando quieras por cualquier otra tocándola en la barra. Cada jefe de grieta que derrotes te da un Fragmento de Nexo: con el primero eliges las 2 técnicas que forman tu Nexo, y con cada uno de los siguientes, 1 más, hasta 4 dentro del Nexo y la suelta: 5 técnicas activas a la vez. Las técnicas pasivas, como Frenesí o Robustez, también se pueden elegir. Las técnicas que entran en el Nexo ya no se pueden cambiar.' },
    { ic: 'i_skull', t: 'Enemigos que protegen, curan, saltan y lanzan rayos', p: 'Algunos enemigos tienen ahora un papel, con su símbolo encima de la cabeza. El del escudo celeste pone una burbuja a los compañeros que tiene cerca, que se lleva tus golpes antes que su vida. El de la cruz verde cura a los heridos que tiene alrededor. Ninguno de los dos se protege ni se cura a sí mismo: conviene acabar con ellos primero. El de la flecha naranja se lanza de un salto hacia ti: antes sale en el suelo un círculo donde va a caer; apártate antes de que se llene. El del rayo amarillo marca en el suelo la trayectoria de su rayo y, al poco, dispara por ella. Los saltos y los rayos son del tipo del enemigo y se ven de su color.' },
    { ic: 'j_frenesi', t: 'Técnicas pasivas: se ven y se cargan solas hasta x8', p: 'Impulso, Robustez, Concentración y Frenesí se ven ahora alrededor de tu personaje: viento verde, un escudo azul, un círculo mágico con orbes morados y un latido rojo. Mientras están en tu Nexo se cargan solas: una carga cada 2 segundos, con unas flechitas de mejora, hasta x5, o hasta x8 desde su nivel 4. Las verás arriba a la izquierda, junto a tus pasivas. Las cargas no dan más efecto, que depende de su nivel, pero hacen que te dure: si una técnica pasiva queda fuera del Nexo, pierde una carga cada 3 segundos y sigue funcionando hasta que se le acaban.' },
    { ic: 'v_voluntad', t: '¡Voluntades 2.0: ahora son 43!', p: 'Con el Ataque Mágico llegan 24 voluntades nuevas: ya hay seis que suben cada estadística, y el Ataque y el Ataque Mágico van por separado, como Disciplina Marcial (más Ataque) o Despertar Espiritual (más Ataque Mágico). Cada personaje tiene una voluntad innata nueva, pensada para su forma de combatir. La que despiertes con un Sello de Voluntad es su voluntad adquirida, y puedes cambiar entre la innata y la adquirida gratis cuando quieras desde su ficha.' },
    { ic: 'j_frenesi', t: '¡Llegan el Ataque, el Ataque Mágico y las técnicas pasivas!', p: 'El Daño de cada personaje se divide en dos estadísticas: el Ataque, para las técnicas físicas, y el Ataque Mágico, para las mágicas. Cada técnica tiene ahora su categoría, Física o Mágica, que verás junto a su tipo, y no depende de él: un ataque de Fuego puede ser físico, como Diable Jambe, o mágico, como Amaterasu. Sakura o Luffy tienen mucho Ataque; Gojo o Itachi, mucho Ataque Mágico, y Goku, los dos iguales: elige las técnicas que mejor encajen con tu personaje. Los rangos y todo lo que daba más daño suben los dos. Y al subir de nivel pueden salir cuatro técnicas pasivas para cualquier personaje, que ocupan un hueco de tu build y lo mejoran mientras las llevas, hasta el nivel 5: Impulso (más velocidad), Robustez (menos daño recibido), Concentración (más Ataque Mágico) y Frenesí (más Ataque).' },
    { ic: 'i_skull', t: 'Más oleadas y enemigos más rápidos', p: 'Ahora llega una oleada cada 2 minutos. Las de los minutos 6, 12, 18 y 24 siguen siendo las grandes, un anillo de enemigos a tu alrededor; las de en medio son hordas en fila que entran por un lado de la pantalla o por dos lados a la vez, y una flecha roja en el borde te avisa de por dónde vienen. Los enemigos se mueven un 20 % más rápido. Y las técnicas de Proyectil recto cambian: se detienen en el primer enemigo al que golpean, en el nivel 4 atraviesan a 1 enemigo y en el nivel 5, a 3.' },
    { ic: 'i_maestria', t: 'Tres dificultades y la Maestría', p: 'Elige la dificultad en la barra de arriba: Normal, Difícil (×1,5) o Pesadilla (×2). En Difícil, los enemigos y los jefes tienen un 50 % más de vida y hacen un 50 % más de daño, y ganas un 50 % más de ShuriKoins; en Pesadilla, el doble de todo. Y llega la Maestría, con su botón al lado: cada personaje sube la suya al jugar con él, un punto por cada 6 enemigos derrotados y 25 por cada minuto aguantado (también ×1,5 y ×2). A los 10.000 puntos gana la Foto de maestría (su cara como foto de tu cuenta), a los 25.000 el Título de maestro, a los 50.000 el Marco de maestría, dorado, y a los 100.000 el Aura de maestro, que le acompaña en la partida. Tus partidas de antes ya cuentan.' },
    { ic: 'i_reto', t: '¡Llega el Desafío semanal!', p: 'Cada semana, todos juegan la misma partida: el mismo personaje prestado, sin mejoras, el mismo mapa toda la partida y las mismas condiciones, un clima que potencia unos tipos y debilita los demás y una regla especial. Aguanta 10 minutos y ganas 10 llaves legendarias. Solo hay un intento por semana, y se gasta al empezar. Lo encontrarás con el calendario de la barra de arriba, y su ranking, en Récords.' },
    { ic: 'i_objeto', t: 'Segundo y Tercer objeto en el Entrenamiento', p: 'Dos mejoras nuevas, debajo del Objeto inicial: el Segundo objeto y el Tercer objeto. Cada una te da un hueco más para llevar objetos en la partida. Los que te tocan al derrotar a los jefes de las grietas van llenando los huecos libres y funcionan todos a la vez, cada uno con su recarga. Con todos llenos, cuando un jefe te ofrezca otro, eliges cuál de los tuyos cambias.' },
    { ic: 'i_objeto', t: 'Objetos en la Tienda y dos mejoras nuevas en el Entrenamiento', p: 'La Tienda tiene una sección nueva, Objetos: compra con ShuriKoins la habilidad especial que quieras de las que dan los jefes de las grietas. Se acumulan, y con la nueva mejora Objeto inicial del Entrenamiento eliges con cuál empieza la partida tu personaje, ya puesto desde el primer segundo; cada partida con él gasta uno. Y con Mil Técnicas ya puedes desbloquear el Segundo movimiento inicial: eliges tú la segunda habilidad con la que empiezas en vez de que salga al azar.' },
    { img: 'assets/specials/gear-5/icono.png', t: 'Dos habilidades especiales nuevas: Enma y Gear 5', p: 'Los jefes de las grietas estrenan dos más. Enma, una reliquia: un 12 % más de daño y tus golpes hacen sangrar; cada golpe seguido al mismo enemigo suma sangrado (hasta 5 veces) y le sigue quitando vida unos segundos. Gear 5, una transformación: te envuelve un aura blanca, tienes un 15 % más de área y de daño y, a veces, tus golpes hacen rebotar a los enemigos.' },
    { img: 'assets/specials/zeus/icono.png', t: 'Nueva habilidad especial: Zeus', p: 'Un nuevo compañero: Zeus, la pequeña nube. Flota a tu lado y, cada 8 segundos, lanza un rayo que rebota entre tres enemigos cercanos y a veces deja aturdido al primero. Y mientras lo llevas, tus golpes eléctricos hacen un 10 % más de daño.' },
    { img: 'assets/specials/union-diabolica/icono.png', t: 'Dos habilidades especiales nuevas: Unión Diabólica y Grimorio de Cuatro Hojas', p: 'Los jefes de las grietas estrenan dos más. La Unión Diabólica, una transformación: te envuelve un aura oscura con detalles rojos, haces un 15 % más de daño y los proyectiles que se paraban en el primer enemigo atraviesan a dos más. El Grimorio de Cuatro Hojas, una reliquia: un 10 % más de daño de tus técnicas y se recargan un 5 % más rápido.' },
    { img: 'assets/specials/rouge/icono.png', t: 'Nueva habilidad especial: Rouge, el Gato del Destino', p: 'Un nuevo compañero: Rouge, el gato rojo. Cuando un enemigo va a acertarte un golpe importante (uno que te quitaría al menos el 15 % de la vida, o te dejaría sin ella), aparece, cruza por delante de ti y el golpe no llega. Vuelve a estar listo a los 40 segundos. Y mientras lo llevas, tienes un 8 % de evasión.' },
    { img: 'assets/specials/sylph/icono.png', t: 'Nueva habilidad especial: Sylph (Bell)', p: 'Llega el tercer compañero: Sylph, una pequeña hada que vuela a tu lado. Cada 7 segundos lanza tres cuchillas de viento a los enemigos más cercanos, que atraviesan a varios a su paso. Y mientras la llevas, los proyectiles de tus técnicas van un 8 % más rápido.' },
    { img: 'assets/specials/seis-ojos/icono.png', t: 'Dos habilidades especiales nuevas: Seis Ojos y Dedo de Sukuna', p: 'Los jefes de las grietas estrenan dos reliquias más. Los Seis Ojos: tus técnicas se recargan un 10 % más rápido y tienes un 8 % más de probabilidad de crítico. Y el Dedo de Sukuna, la primera reliquia maldita: haces un 18 % más de daño, pero recibes un 8 % más.' },
    { img: 'assets/specials/rika/icono.png', t: 'Nueva habilidad especial: Rika', p: 'Llega el segundo compañero: Rika. Cada 8 segundos se manifiesta, se lanza contra el grupo de enemigos más grande que tengas cerca, golpea a todos los que pilla y vuelve a desaparecer. Mientras la llevas, tus técnicas cuerpo a cuerpo (el Ataque frontal, el Barrido horizontal y el Ataque de teletransporte) hacen un 10 % más de daño.' },
    { img: 'assets/specials/cadenas/icono.png', t: 'Nueva habilidad especial: Cadenas de Kurapika', p: 'Los jefes de las grietas estrenan otra reliquia: las Cadenas de Kurapika. Cada 6 segundos, una cadena envuelve al enemigo más peligroso que tengas cerca y lo deja inmovilizado 1 segundo, sin moverse ni atacar. Los jefes no se dejan atrapar, pero contra ellos haces un 12 % más de daño. Su icono, abajo junto a tus técnicas, te dice cuánto le falta a la próxima cadena.' },
    { img: 'assets/specials/potclean/icono.png', t: 'Nueva habilidad especial: Potclean (APR)', p: 'Los jefes de las grietas ya pueden darte el primer compañero: Potclean. Se pega al enemigo más fuerte que tengas cerca y le haces un 10 % más de daño. Cada golpe que le das sin que te peguen sube su deuda de Nen, y la barrita bajo Potclean se va llenando: cuando se llena, la deuda explota, hace daño al enemigo marcado y a los de su alrededor y los deja aturdidos un momento. Si te pegan, la deuda vuelve a cero.' },
    { img: 'assets/specials/semilla/icono.png', t: 'Tres habilidades especiales nuevas', p: 'Los jefes de las grietas estrenan tres más. La Semilla del Ermitaño, una reliquia: cuando tu vida baja del 35 %, te la comes sola y recuperas un 20 % de vida; tarda 75 segundos en volver. El Scouter Saiyan, otra reliquia: marca el punto débil de los élites y los jefes con una mira verde y les haces un 18 % más de daño. Y el Godspeed de Killua, una transformación: una pequeña aura eléctrica te rodea, te mueves un 20 % más rápido, atacas un 10 % más rápido y tus golpes a veces electrocutan al enemigo con un rayo.' },
    { img: 'assets/specials/mangekyo/icono.png', t: 'Nuevas habilidades especiales: Modo Sabio y Mangekyō Sharingan', p: 'Los jefes de las grietas estrenan dos habilidades especiales más. El Modo Sabio, una transformación: +15 % de área de ataque y +10 % de probabilidad de crítico, con los ojos del Modo Sabio sobre tu cabeza. Y el Mangekyō Sharingan, una reliquia: +15 % de daño crítico y, a veces, tus golpes críticos prenden en el enemigo las llamas negras de Amaterasu, que le queman durante 2 segundos. Mientras lo llevas, sus ojos te acompañan sobre la cabeza.' },
    { img: 'assets/specials/arena-gaara/icono.png', t: 'Nueva habilidad especial: Arena Protectora de Gaara', p: 'Los jefes de las grietas ya pueden darte la primera reliquia: la Arena Protectora de Gaara. Recibes un 10 % menos de daño y, una vez por minuto, un escudo de arena bloquea el ataque que te habría derrotado: la arena se levanta en una cúpula a tu alrededor y empuja un poco al que te ha atacado. Funciona incluso contra el jefe final. Su icono, abajo junto a tus técnicas, se oscurece mientras se recarga y te dice los segundos que le faltan.' },
    { img: 'assets/tienda/voluntad/voluntad-icono.png', t: '¡Llegan las Voluntades!', p: 'Cada personaje tiene ahora una voluntad innata, según su personalidad en el anime, que sube una de sus estadísticas y baja otra: Destrucción, por ejemplo, da +10 % de daño a cambio de −10 % de vida. Hay 18 voluntades y una neutral, Equilibrio, y todas valen para cualquier personaje. Para cambiarla, compra Sellos de Voluntad en la Tienda y úsalos en su ficha de la Colección: antes de confirmar verás cómo quedan sus estadísticas.' },
    { ic: 'i_gear', t: 'Iconos nuevos en los menús', p: 'Los menús estrenan iconos pixel art: las pestañas de Ajustes y de la pausa (Sonido, Gráficos, Controles, Accesibilidad, Acerca de y Partida), el candado de los personajes y las técnicas que aún no tienes, el álbum de «Todos» en la Colección y en la Tienda, el pergamino de las misiones, el luchador de Grupo en Récords, el ojo de Puntos Vitales y el dado de Estrategia Nara en el Entrenamiento, y el rayo del resumen de la partida. Y en la partida, las flechas del borde de la pantalla estrenan diseño: blanca hacia la grieta dimensional, del color de cada llave hacia las llaves del suelo y roja hacia Shenlong, cuando quedan fuera de la vista.' },
    { img: 'assets/attacks/onigiri/icono.png', t: 'El Oni Giri vuelve como remolino de viento', p: 'El Oni Giri vuelve con un diseño nuevo, ahora como Ataque en círculo a distancia de tipo Viento: un remolino de viento verde se abre en el suelo, atrae a los enemigos cercanos hacia su centro y les hace daño cada segundo. Y el Destello Negro pasa a ser de tipo Oscuro: si lo habías comprado para un personaje que no es de Oscuro, recuperas lo que costó.' },
    { img: 'assets/attacks/kirin/icono.png', t: 'Kirin vuelve con un diseño nuevo', p: 'El Kirin de los Meteoritos (Eléctrico) vuelve con un diseño nuevo: un anillo de rayos se abre a los pies de los enemigos de alrededor y de él sale un dragón de rayos que se lanza contra ellos. Y el Oni Giri se retira del juego: si lo habías comprado en el Entrenamiento, recuperas lo que costó.' },
    { img: 'assets/attacks/rasengan/icono.png', t: 'Siete proyectiles rectos nuevos', p: 'Llegan siete nuevos Proyectiles rectos, que vuelan rectos hacia el enemigo más cercano atravesando a todos los que tocan y, con las mejoras, salen de tres en tres y de cinco en cinco, abiertos en cono: las Agujas de Manipulación (Psíquico), una aguja de Nen con cabeza dorada; Ice Block Partisan (Agua), una lanza de hielo; Karate Gyojin (Agua), una onda de agua; Memory Bomb (Psíquico), una esfera rosa que se estira como un cometa; Mero Mero Mellow (Psíquico), una ráfaga de corazones que acaba en piedra; el Rasengan (Viento), la esfera de chakra que gira, y Spirit of Zephyr (Viento), una media luna de viento verde. Cada uno solo les sale a los personajes de su tipo.' },
    { img: 'assets/attacks/invocacionderika/icono.png', t: '¡Nueve meteoritos nuevos!', p: 'Llegan nueve nuevos ataques de tipo Meteoritos, que caen o brotan bajo los enemigos de alrededor: El Thor (Eléctrico), una lluvia de rayos; Icefall (Agua), un gran cristal de hielo; la Invocación de Rika (Fantasmal), su puño gigante; Mil Fleur (Natural), manos que brotan del suelo; la Multiplicidad de Almas (Fantasmal), almas que estallan; el Puño de Roca (Tierra), puños de roca que caen del cielo; las Raíces Malditas (Natural), raíces que atraviesan; Sables (Tierra), un tornado de arena, y la Telequinesis (Psíquico), una roca que cae envuelta en energía. Cada uno solo les sale a los personajes de su tipo.' },
    { img: 'assets/attacks/manosdeserpientes/icono.png', t: 'Cuatro estallidos de proyectiles nuevos', p: 'Llegan cuatro nuevos Estallidos de proyectiles, que lanzan sus proyectiles en todas las direcciones a la vez: el Bosque de Árboles (Natural), estacas de madera que brotan del suelo; el Gran Tornado (Viento), remolinos de viento; las Manos de Serpientes Ocultas (Natural), serpientes que se lanzan contra los enemigos, y el Pop Green (Natural), semillas que brotan en plantas carnívoras. Cada uno solo les sale a los personajes de su tipo.' },
    { img: 'assets/attacks/gomugomunogatling/icono.png', t: '¡Llega el Gomu Gomu no Gatling!', p: 'Un nuevo Ataque frontal con evolución radial, de tipo Normal: una ráfaga de puñetazos de goma que sale hacia el enemigo más cercano que se te acerca (tu personaje se gira hacia él sin dejar de moverse) y daña a todos los enemigos de su área de impacto. Al subir de nivel llega más lejos y pega más fuerte, y en su nivel máximo evoluciona: lanza 8 ráfagas a la vez, en todas las direcciones. Solo les sale a los personajes de tipo Normal.' },
    { img: 'assets/attacks/tsukuyomi/icono.png', t: 'Cuatro ataques en círculo nuevos', p: 'Llegan cuatro nuevos Ataques en círculo bajo el jugador, que estallan a tus pies cada pocos segundos: el Ice Age (Agua), una placa de hielo con púas entre vapor helado; el Spiritual Message (Psíquico), una espiral de energía como una galaxia; el Tatsumaki (Viento), un tornado de viento verde, y el Tsukuyomi (Psíquico), un círculo carmesí con la luna roja y cuervos negros. Cada uno solo les sale a los personajes de su tipo.' },
    { img: 'assets/attacks/room/icono.png', t: '¡Llegan los ataques en círculo a distancia!', p: 'Un nuevo tipo de habilidad activa: el Ataque en círculo a distancia. Abre un círculo lejos de ti, sobre el grupo de enemigos más numeroso, que arrastra a los que están cerca hacia su centro, los deja atrapados dentro y les hace daño cada segundo; al acabar, suelta a los que sigan vivos. Los jefes no se mueven, pero también reciben el daño. Al subir de nivel gana radio, velocidad de lanzamiento, fuerza de atracción, duración y potencia. Estrena seis, cada uno de su tipo: la Atadura Psíquica y los Lazos del Destino (Psíquico), el Ataúd de Arena (Tierra), la Danza de Decapitación Rápida (Viento), y Desmantelar y Room (Normal).' },
    { img: 'assets/attacks/hiken/icono.png', t: '¡Cinco ataques en línea nuevos!', p: 'Llegan cinco nuevos Ataques distantes en línea, cada uno de un tipo: la Desert Spada (Tierra), una espada de arena que gira como un taladro; el Dragón de Madera (Natural), que brota del suelo envuelto en enredaderas; el Hiken (Fuego), un gran puño de llamas; el Spirit Storm (Viento), un torbellino de hojas, y la Transferencia Mental (Psíquico), un rayo rosa de energía mental. Como todos los ataques en línea, al subir de nivel ganan velocidad de lanzamiento, distancia, grosor y potencia, y en su nivel máximo rebotan entre enemigos. Cada uno solo les sale a los personajes de su tipo.' },
    { img: 'assets/ui/menu/train.png', t: 'Cada personaje, con las técnicas de su tipo', p: 'Ahora cada personaje solo puede usar las técnicas de su tipo (o de sus dos tipos, si tiene dos): al subir de nivel en la partida solo te saldrán esas. Y el Entrenamiento se renueva con pestañas: en Habilidades verás todas las técnicas que puede usar tu personaje, con lo que hace cada una y lo que gana en cada nivel. Cómpralas para poder elegirlas como técnica inicial; la de serie de cada personaje, siempre de su tipo, es gratis. Si habías comprado técnicas que tu personaje ya no puede usar, te hemos devuelto sus ShuriKoins.' },
    { img: 'assets/bosses/shenron-icono.png', t: 'Golpea a Shenlong y un Santuario Celestial más nítido', p: 'Ahora tus técnicas también alcanzan a Shenlong en la batalla final: sigue sin poder ser derrotado, pero todo el daño que le hagas se va sumando debajo de su barra, y al terminar la partida verás cuánto daño le hiciste mientras sobrevivías. Además, Shenlong ya no aúlla: su llegada acaba con un alarido de dragón que hace temblar la pantalla. Y el Santuario Celestial está redibujado en pixel art nítido, como los demás terrenos: baldosas de mármol con vetas, su barandilla dorada, la rosa de los vientos, la fuente, el cristal, las columnas y los muros, y un cielo con bancos de nubes alrededor de la plataforma.' },
    { img: 'assets/bosses/shenron-icono.png', t: '¡Nuevo jefe final: Shenlong!', p: 'Al minuto 30 ya no llega Calamidad Inmortal: ahora baja del cielo Shenlong, el dragón sagrado, enroscándose sobre el Santuario Celestial, y ruge antes de empezar la lucha. Y la batalla final cambia: al principio se queda lejos, rodeándote, y te ataca a distancia con orbes de energía y explosiones que caen a tu alrededor (fíjate en los avisos rojos del suelo). Poco a poco se acerca, va más deprisa, ataca más a menudo y más fuerte, y estrena ataques nuevos: su aliento en línea recta, anillos y espirales de orbes y embestidas. Sigue sin poder ser derrotado y su contacto es mortal, pero si esquivas bien aguantarás unos minutos más.' },
    { ic: 'i_gear', t: 'Nuevo escenario para la batalla final: el Santuario Celestial', p: 'Al minuto 30, la batalla final ya no se libra en el Coliseo: ahora es en el Santuario Celestial, una plataforma de mármol blanco y oro que flota entre las nubes, con una gran rosa de los vientos en el centro, columnas cubiertas de enredaderas, una fuente, un cristal mágico y muros en ruinas que te cortan el paso. No puedes salir de su barandilla mientras el jefe final te persigue. Las grietas dimensionales siguen llevando al Coliseo Final.' },
    { img: 'assets/attacks/hiraishin/icono.png', t: '¡Llegan los teletransportes encadenados!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: el Ataque de teletransporte encadenado. Tu personaje desaparece y reaparece al instante junto a un enemigo cercano para golpearlo, dejando estelas e imágenes residuales a su paso. Al subir de nivel encadena hasta 5 teletransportes seguidos entre enemigos distintos. Mientras dura eres invulnerable y, al acabar, te quedas donde diste el último golpe: sirve para atacar, para atravesar grupos de enemigos y para escapar. Estrena tres: Botas de Rayo, Hiraishin Asalto Relámpago y Shishi Sonson.' },
    { img: 'assets/bosses/calamidad-icono.png', t: '¡Nuevo jefe final: Calamidad Inmortal!', p: 'Al minuto 30 ya no llega Kurayami: ahora despierta Calamidad Inmortal. Su llegada es una cinemática: la partida se detiene, la cámara viaja hasta el lugar donde se abre una brecha dimensional y de ella sale lentamente el jefe, que termina con un aullido aterrador. Después aparece su nombre en pantalla y empieza la lucha por sobrevivir todo lo que puedas, con una música épica que suena hasta el final. Sigue sin poder ser derrotado: te persigue cada vez más deprisa, atraviesa los edificios y su contacto es mortal.' },
    { img: 'assets/attacks/calidusbrachium/icono.png', t: '¡Llegan los ataques frontales!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: el Ataque frontal, un gran golpe que se lanza solo hacia el enemigo más cercano que se te acerca (tu personaje se gira hacia él sin dejar de moverse) y daña a todos los enemigos de su área de impacto. Estrena Calidus Brachium, el puño de fuego con forma de garra de león de Mereoleona, que además quema a los enemigos durante unos segundos. Al subir de nivel llega más lejos y pega más fuerte, y en su nivel máximo evoluciona: lanza 8 golpes a la vez, en todas las direcciones.' },
    { img: 'assets/attacks/thunderbolt/icono.png', t: '¡Llegan los barridos!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: el Barrido horizontal, una onda alargada que aparece delante de ti y avanza en línea recta hacia el enemigo más cercano, dañando a todos los que atraviesa. Estrena seis: la Onda Cortante de Agua, el Tsunami de Arena, el Corte Dimensional de Yami, el Thunderbolt de Killua, Soul Parade de Brook y el Kiai de Ten Shin Han. Al subir de nivel la onda es más ancha, llega más lejos, pega más fuerte y lanzas hasta 3 seguidas.' },
    { img: 'assets/attacks/magiccannonflower/icono.png', t: '¡Llegan las torretas y las minas!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: las Torretas estáticas y las Minas en el terreno, que se despliegan a tu alrededor y se quedan donde están aunque te muevas. Estrena dos: la Magic Cannon Flower, una gran flor que dispara sola rayos de energía vegetal a los enemigos cercanos, y el Muro de Tierra, grietas en el suelo de las que emerge un muro de piedra cuando se acerca un enemigo, que le hace daño al aparecer y bloquea el paso a los demás. Al subir de nivel despliegas 3 y luego 5 a la vez, que duran más, detectan desde más lejos y pegan más fuerte.' },
    { img: 'assets/attacks/punosrelampago/icono.png', t: '¡Llegan las armas orbitales!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: las Armas orbitales, que giran sin parar a tu alrededor durante unos segundos y golpean a todos los enemigos que tocan; te acompañan vayas hacia donde vayas. Estrena los Puños Relámpago, dos puños envueltos en rayos. Al subir de nivel tienes 4 y luego 6, repartidos a tu alrededor, que giran más deprisa, son más grandes y pegan más fuerte.' },
    { img: 'assets/attacks/amaterasu/icono.png', t: '¡Llegan las trampas malditas!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: la Trampa sobre enemigo, que se pega a un enemigo al azar y le hace daño cada segundo, vaya donde vaya; si muere antes de que se acabe, salta al enemigo más cercano con el tiempo que le quedaba. Estrena cinco: el Amaterasu, llamas negras de bordes violetas; la Costura de Sombras, tentáculos que inmovilizan a su presa; el Enjambre de Insectos, que persigue a su enemigo y no deja de picar; los Brotes Malditos, semillas que se disparan y germinan, y la Ilusión Demoníaca: Atadura del Árbol, un árbol ilusorio que atrapa e inmoviliza. Al subir de nivel afectas a 3 y luego a 5 enemigos a la vez, durante más tiempo y saltando más lejos.' },
    { img: 'assets/attacks/bancodeagua/icono.png', t: '¡Llegan las invocaciones!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: las Invocaciones, criaturas aliadas que van solas a por los enemigos cercanos y los atacan durante unos segundos; si matan a uno, buscan otro, y si no hay nadie cerca, se quedan a tu lado. Estrena dos: el Death Swarm, peces y tiburones que saltan de un charco, y la Manipulación de Espíritus Malditos, un cuervo, un gusano y un espectro que salen de la oscuridad. No reciben daño ni te estorban. Al subir de nivel invocas 2 y luego 3 a la vez, que duran más, atacan más deprisa y se mueven más rápido.' },
    { img: 'assets/attacks/tiburondeagua/icono.png', t: '¡Llegan los proyectiles teledirigidos!', p: 'Un nuevo tipo de habilidad activa para todos los personajes: el Proyectil teledirigido, que busca solo al enemigo más cercano y lo persigue, girando en el aire, hasta alcanzarlo; si muere antes, busca otro. Estrena tres: el Death Meteor, rocas que se arrancan del suelo envueltas en energía morada; el Misil de Tiburón de Agua, que salta entre olas y muerde en un chapoteo, y el Thunder Shark Tempo, que estalla en una descarga eléctrica. Al subir de nivel lanzas 3 y luego 5 a la vez, todos a por el mismo enemigo, más rápidos y desde más lejos.' },
    { ic: 'i_bolt', t: '¡Llega la tabla de tipos!', p: 'Cada técnica tiene ahora un tipo (Fuego, Eléctrico, Agua, Tierra, Oscuro, Fantasmal, Natural, Luz, Normal, Viento o Psíquico), y cada personaje y cada jefe, uno o dos. Contra un tipo débil, tu técnica hace ×1,5 de daño; contra uno que la resiste, ×0,75, y contra uno que la resiste muchísimo, solo ×0,25. Y al revés: los tipos de tu personaje deciden cuánto daño te hacen los enemigos. Mira los tipos de cada personaje en su ficha de la Colección y la tabla entera en la pausa de la partida.' },
    { ic: 'a_hxh', t: '¡Llega la Colección de Hunter x Hunter!', p: 'Se abre la Colección de Hunter x Hunter con veinte personajes en pixel art animado en las 8 direcciones: Leorio, Phinks y Kite (Comunes), Feitan, Pouf, Biscuit y Alluka (Raros), Illumi, Ging, Youpi, Silva y Zeno (Épicos), Killua, Kurapika, Hisoka, Chrollo y Pitou (Legendarios) y Gon, Meruem y Netero (Únicos). Salen en las cajas de Hunter x Hunter de la Tienda, y muchos traen su técnica favorita, que les sale más a menudo al subir de nivel: la Ráfaga de Ki de Gon, el Kanmuru de Killua, la Cadena de Juicio de Kurapika, el Bungee Gum de Hisoka, la Palma Radial de Netero, el Puño del Dragón de Zeno… Y también salen como enemigos.' },
    { ic: 'a_blackclover', t: '¡Llega la Colección de Black Clover!', p: 'Se abre la Colección de Black Clover con veinte personajes en pixel art animado en las 8 direcciones: Charmy, Finral, Gordon y Grey (Comunes), Magna, Luck, Gauche, Vanessa y Henry (Raros), Noelle, Zora, Nero y Fuegoleon (Épicos), Yuno, Mereoleona, Nacht y William (Legendarios) y Asta, Yami y Julius (Únicos). Salen en las cajas de Black Clover de la Tienda, y muchos traen su técnica favorita, que les sale más a menudo al subir de nivel: el Tajo Antimagia de Asta, el Black Hole de Yami, las Cuchillas de Viento de Yuno, el Dragón del Mar de Noelle, el Aliento de Salamander de Fuegoleon, el Jardín de Sombras de Nacht… Y también salen como enemigos.' },
    { ic: 'a_jjk', t: '¡Diez personajes más en la Colección de Jujutsu Kaisen!', p: 'La Colección de Jujutsu Kaisen llega a 20 personajes con diez nuevos en pixel art animado en las 8 direcciones: Toge Inumaki y Dagon (Comunes), Hanami, Jogo y Maki Zenin (Raros), Aoi Todo, Choso y Kinji Hakari (Épicos) y Mahito y Yuki Tsukumo (Legendarios). Salen en las cajas de Jujutsu Kaisen de la Tienda, y muchos traen su técnica favorita, que les sale más a menudo al subir de nivel: el Discurso Maldito de Toge, el Dragón del Mar de Dagon, las Zarzas de Hanami, el Meteorito devastador de Jogo, el Rayo de Ira de Choso y el Júpiter de Yuki. Y también salen como enemigos.' },
    { ic: 'a_dragonball', t: '¡Diez guerreros más en la Colección de Dragon Ball!', p: 'La Colección de Dragon Ball llega a 20 personajes con diez nuevos en pixel art animado en las 8 direcciones: Mr. Satán, Videl y Dodoria (Comunes), Raditz, Nappa, Zarbon y Recoome (Raros), el Capitán Ginyu y Gotenks (Épicos) y Vegetto (Único). Salen en las cajas de Dragon Ball de la Tienda, y algunos traen su técnica favorita, que les sale más a menudo al subir de nivel: la Onda Explosiva de Nappa, los Fantasmas Kamikaze de Gotenks y el Kamehameha de Vegetto. Y también salen como enemigos.' },
    { img: 'assets/ui/menu/shop.png', t: '¡Llega la Tienda de cajas!', p: 'La Invocación se despide: ahora los personajes salen de cajas. En la Tienda, cada anime tiene cuatro (común, rara, legendaria y única) y cada una se abre con su llave. Las llaves caen en las partidas (jefes, cofres y enemigos élite) y son el premio de las misiones y los logros; llegar al minuto 30 de una partida te da siempre una llave única. Al abrir una caja gira una ruleta de personajes hasta que uno se queda bajo la marca: ¡ese es el tuyo! Los tickets desaparecen del juego, y los que tenías se han convertido en llaves normales.' },
    { ic: 'i_access', t: 'Anime Survivor en 7 idiomas', p: 'Ya puedes jugar en español, inglés, francés, portugués, japonés, coreano y chino. Elige el tuyo en Ajustes → Accesibilidad: todo el juego cambia de idioma, también la partida.' },
    { ic: 'i_gear', t: 'Nuevos ajustes', p: 'Ajustes estrena pestañas: Sonido, Gráficos (calidad, límite de FPS, contador de FPS y ping, números de daño…), Controles (cambia tus teclas, juega con mando o ajusta el joystick del móvil), Accesibilidad (idioma y apuntar con el ratón) y Cuenta (comparte tu apodo con un QR, cierra sesión o borra tu cuenta).' },
    { img: 'assets/ui/menu/play.png', t: 'Pantalla principal con la letra del logo', p: 'El menú, la placa de tu personaje y tus récords de la pantalla principal estrenan letra al estilo del logo de Anime Survivor: gruesa y compacta, con el degradado dorado de «ANIME» o el lavanda de «SURVIVOR», contorno y sombra, toda en pixel art nítido. El resto del juego sigue con su letra de siempre.' },
    { ic: 'i_gear', t: 'Nueva letra pixel art en todo el juego', p: 'Toda la web cambia de letra: textos, títulos, botones, el HUD, la invocación y los textos de la partida usan ahora la misma letra pixel art, más legible y siempre nítida. Cada texto va a un tamaño en el que los píxeles de la letra encajan con los de tu pantalla, así no se ve borrosa, y el menú la ajusta también cuando la ventana es pequeña.' },
    { img: 'assets/ui/menu/records.png', t: 'Récords renovados: rankings de partidas', p: 'Récords es ahora un ranking con dos columnas: tus partidas con más enemigos derrotados y las que más has aguantado, con el personaje que llevabas, su nivel y tu mejor puesto al pie. Fíltralo por día, semana, mes o de siempre, por personaje, y mira solo las tuyas o las de todas las cuentas de este dispositivo. Además, se acabaron los territorios: todas las partidas son iguales, con la dificultad de la primera, y los logros de los territorios pasan a contar las partidas en que aguantas hasta el minuto 30 (los que ya tenías siguen conseguidos).' },
    { img: 'assets/attacks/kamehameha/icono.png', t: 'Tus técnicas ya no te tapan', p: 'Tus proyectiles y tus rayos salen ahora un poco apartados de tu personaje, justo fuera de su silueta, en vez de salir de su cuerpo. Los enemigos que tienes pegados siguen recibiendo el golpe al salir. Y si algo de tus técnicas cae a tu lado, como un meteorito o un impacto, tu personaje se ve por delante: tus propias técnicas no lo tapan nunca.' },
    { img: 'assets/attacks/mokometeoro/icono.png', t: 'Técnicas al máximo, con borde blanco', p: 'Cuando una técnica llega a su nivel máximo, además de su hueco de la build, su propio dibujo en la partida lleva un borde blanco: sus proyectiles, rayos, círculos, meteoritos e impactos. Así distingues de un vistazo lo que ya tienes al máximo.' },
    { img: 'assets/passives/casteo/icono.png', t: 'Partidas más fluidas', p: 'Las partidas van mucho más suaves cuando la pantalla se llena de enemigos y tus técnicas mejoradas lo inundan todo. Ahora cuesta menos dibujar a cada enemigo, a su sombra, la experiencia y los ShuriKoins del suelo y los números de daño. Si hay muchísimos orbes de experiencia, los que están juntos se unen en uno más grande que vale lo mismo que todos ellos. Y cuando cientos de impactos se amontonan, solo se ven los primeros 50 a la vez.' },
    { img: 'assets/attacks/rasenshuriken/icono.png', t: 'Build de 4 ataques', p: 'Ahora llevas como mucho 4 ataques distintos en la partida, no 5: elige bien. Cuando un ataque de tu build llega a su nivel máximo, el 5, su hueco se rodea de un trazo blanco para que lo veas de un vistazo. Además, tus ataques ya no hacen retroceder a los enemigos: se quedan donde están mientras les golpeas.' },
    { ic: 'i_trophy',t: 'Jefes más grandes y más duros', p: 'Los jefes de las grietas, que también salen en el mapa cada 3 minutos, ahora son la mitad más grandes: Kurama casi triplica a tu personaje. También son algo más difíciles: tienen más vida, golpean más fuerte y atacan más a menudo.' },
    { ic: 'i_trophy',t: '¡19 jefes nuevos en las grietas!', p: 'Kurama ya no está solo: las grietas dimensionales y los jefes del mapa estrenan 19 jefes más en pixel art animado en las 8 direcciones. De Naruto, el resto de bijū: Shukaku, Matatabi, Isobu, Son Gokū, Kokuō, Saiken, Chōmei, Gyūki y el Diez Colas. De One Piece, las grandes bestias del mar: Laboon, el Señor de la Costa, Momoo, Megalo, Wadatsumi, Zunesha, el Devorador de Islas, Birdy, Mottled y el Pulpo Globo. Cada uno pelea a su manera: Matatabi y Chōmei aparecen a tu lado de un salto, Son Gokū y Zunesha hacen llover rocas, Saiken y el Pulpo Globo lanzan disparos que te persiguen… En cada grieta te espera uno al azar, y en una misma partida no se repite ninguno hasta que hayan salido todos.' },
    { ic: 'a_onepiece', t: '¡Diez piratas más en la Colección de One Piece!', p: 'El banner de One Piece llega a 20 personajes con diez nuevos en pixel art animado en las 8 direcciones: Buggy (Épico), Crocodile, Kid, Law, Hancock, Mihawk, Sabo y Katakuri (Legendarios) y Roger y Shanks (Únicos). Cada uno trae su técnica favorita, que le sale más a menudo al subir de nivel: las Cartas de Póker de Buggy, el Tajo Antimagia de Mihawk, el Bungee Gum de Katakuri, el Destello Negro de Roger y Shanks… Y también salen como enemigos.' },
    { ic: 'a_naruto', t: '¡Diez ninjas más en la Colección de Naruto!', p: 'El banner de Naruto llega a 20 personajes con diez nuevos en pixel art animado en las 8 direcciones: Shikamaru, Chōji, Ino, Kiba, Shino, Hinata y Sai (Raros), Yamato (Épico) y Hiruzen y Orochimaru (Legendarios). Casi todos traen técnicas favoritas que les salen más a menudo al subir de nivel: el Jardín de Sombras de Shikamaru, la Palma Radial de Hinata, el Katon de Hiruzen, las Zarzas de Yamato… Y, como los demás, también salen como enemigos.' },
    { img: 'assets/attacks/meteoritodevastador/icono.png', t: 'Nuevo sonido de las técnicas', p: 'Todas tus técnicas suenan ahora igual al lanzarlas: un «pop» corto, suave y cremoso, discreto para que no moleste aunque suene a menudo. Y solo suenan al lanzarlas: sus impactos, sus choques contra edificios y cofres y el golpe del definitivo ya no hacen ruido, y los objetos caen sin sonido.' },
    { ic: 'k_normal',t: 'Invocación pulida', p: 'La animación de invocación usa ahora la misma letra que el resto del juego, el botón de invocar ×10 pasa a ser rojo oscuro y el banner de One Piece tiene el mismo fondo que los demás: cielo estrellado y círculo de invocación, en el rojo de los Sombrero de Paja.' },
    { img: 'assets/ui/menu/train.png', t: 'Entrenamiento renovado', p: 'Las habilidades pasivas del Entrenamiento se pueden mejorar ahora hasta 5 veces (la Bolsa imantada, hasta 2), y Puntos Vitales y Estrategia Nara pasan a estar con ellas. Además, la pantalla se ordena mejor: arriba las pasivas y debajo la técnica inicial.' },
    { ic: 's_kageBunshin', t: 'Nueva habilidad especial: Kage Bunshin', p: 'Los jefes de las grietas ya pueden darte el Kage Bunshin: dos clones de sombra te acompañan a tu espalda, uno a cada lado, y cada uno lanza por su cuenta una técnica al azar de tu build, con el 20 % de tu daño y el 75 % de tu velocidad de casteo.' },
    { ic: 'i_gear', t: 'Grietas sin riesgo de perder la partida', p: 'Si caes dentro de una grieta dimensional, la partida ya no se acaba: la grieta te expulsa al mapa con la mitad de la vida y sigues jugando (eso sí, sin la recompensa de su jefe). Y si lo derrotas, al elegir la habilidad especial vuelves a la partida al momento, sin tener que buscar el portal de vuelta.' },
    { ic: 'i_skull', t: 'Enemigos y jefes con borde rojo', p: 'Los enemigos y los jefes llevan ahora un borde rojo alrededor: resaltan mucho más sobre cualquier terreno y se distinguen al momento de tu personaje, incluso en medio de una oleada.' },
    { ic: 'a_jjk', t: 'Nuevo fondo de invocación: Jujutsu Kaisen', p: 'Las invocaciones de Jujutsu Kaisen ya tienen su propio escenario: un templo de noche bajo la luna llena, con arces rojos, farolillos de piedra y un remolino de energía maldita en el cielo.' },
    { ic: 'k_normal',t: 'Lote de 10 tickets, a juego', p: 'El lote de 10 tickets también estrena dibujo: el mismo sobre del ticket, en morado y con los bordes dorados. Lo verás en el botón «Invocar ×10» y en los lotes que suelta el cofre maldito.' },
    { ic: 'k_normal',t: 'Nuevo diseño del ticket de invocación', p: 'El ticket de invocación estrena dibujo: un sobre rosa con el símbolo de la Hoja. Lo verás en la barra de arriba, en la Invocación y en los tickets que caen en la partida.' },
    { ic: 'k_normal',t: 'Menos tickets por partida', p: 'Los tickets de invocación salen con más cuentagotas: una partida entera de 30 minutos da unos 80-100. Cada jefe de grieta suelta 5 tickets, cada jefe del mapa 2, y los élites y los enemigos normales los sueltan menos a menudo. El cofre maldito no cambia: siempre uno y a veces un lote de 10.' },
    { img: 'assets/specials/manto-kyubi/icono.png', t: 'Habilidad especial junto a tus técnicas', p: 'Tu habilidad especial ya no está arriba con las pasivas: ahora la ves abajo, a la izquierda de tus habilidades activas, con el brillo de su color.' },
    { img: 'assets/passives/casteo/icono.png', t: 'Cada pasiva, con su tope', p: 'Las habilidades pasivas suben hasta el nivel en el que llegan a lo máximo que tiene sentido, y ahí dejan de salir: Manos ágiles hasta el 50 (+20 % por nivel: el Rasen Shuriken llega a lanzarse cada 0,11 s), Potencia, Vitalidad y Regeneración hasta el 50, Armadura hasta el 30, Agilidad (+5 % por nivel) y Sabelotodo hasta el 20, y la Bolsa imantada hasta el 10, como siempre.' },
    { img: 'assets/passives/casteo/icono.png', t: 'Manos ágiles sin freno', p: 'La velocidad de casteo de Manos ágiles ya no rinde menos con cada nivel: cada uno suma siempre +10 %, sin tope. Cuanto más la subas, más se desbocan tus técnicas.' },
    { ic: 'i_skull', t: 'Adiós al Pergamino secreto y a la Píldora de soldado', p: 'El Pergamino secreto y la Píldora de soldado desaparecen del juego: ya no los suelta nada, tampoco los enemigos élite.' },
    { ic: 'k_normal',t: 'Grietas Dimensionales: 10 tickets por jefe', p: 'Las grietas ya no tienen nombres propios: todas son Grietas Dimensionales. Y cada jefe de grieta que derrotes suelta siempre un lote de 10 tickets de invocación, además de tu habilidad especial.' },
    { ic: 'i_gear', t: 'Cámara aún más alejada', p: 'La cámara de la partida se aleja un 20 % más: ves bastante más terreno a tu alrededor y los enemigos que se acercan aparecen antes en pantalla.' },
    { img: 'assets/ui/icons/i_skull.png', t: 'Terreno y derrotados en el HUD', p: 'Arriba en la partida, encima del reloj, ahora ves el nombre del terreno en el que estás y cuántos enemigos y jefes llevas derrotados.' },
    { img: 'assets/passives/potencia/icono.png', t: 'Gran equilibrado de la partida', p: 'La partida empieza más tranquila y se endurece poco a poco: cada vez más enemigos, más duros, y tendrás que moverte sin parar. A cambio, todas las habilidades pasivas suben sin límite (menos la Bolsa imantada, que llega hasta recogerlo todo) y hacia el minuto 25 serás casi imparable. Además: oleadas de enemigos cada 6 minutos, un jefe en el mapa cada 3 (no da habilidad especial: esas, solo los de las grietas), arenas más grandes en las grietas y en la batalla final, y el Entrenamiento llega a 2 niveles por pasiva (te devolvemos los ShuriKoins de los niveles de más).' },
    { ic: 'i_gear', t: 'Muchas más grietas', p: 'Las grietas dimensionales se abren ahora cada 1:30, 2:00 o 2:30 minutos, sin límite por partida, hasta el minuto 30. Más jefes que derrotar y más habilidades especiales que conseguir. Desde el minuto 30 ya no se abren más.' },
    { img: 'assets/specials/manto-kyubi/icono.png', t: 'Habilidades especiales al azar', p: 'Cada jefe que derrotas te da una habilidad especial al azar, todas con la misma probabilidad y sin ningún orden; pueden repetirse en la misma partida. Si ya llevas una, el jefe te ofrece otra distinta y se te pregunta si quieres cambiarla por la nueva.' },
    { ic: 'i_gear', t: 'Cámara un poco más alejada', p: 'La cámara de la partida se aleja un 10 %: ves un poco más de terreno a tu alrededor y los enemigos que se acercan llegan antes a la vista.' },
    { ic: 'i_gear', t: 'Sin hojas que caen', p: 'En el Bosque de Konoha, el Planeta Namek y el Continente Oscuro ya no caen hojas por la pantalla: la vista de la partida queda más limpia.' },
    { ic: 'i_gear', t: 'Cámara a la distancia normal', p: 'Los Ajustes ya no tienen zoom de cámara: se quitaron las opciones Lejos y Cerca, y la cámara va siempre a la distancia normal. Solo la Ayuda de Nero la aleja.' },
    { img: 'assets/specials/nero/icono.png', t: 'Nueva habilidad especial: Ayuda de Nero', p: 'Los jefes ya pueden darte una tercera habilidad especial: la Ayuda de Nero. Nero, el pájaro de Secre, te acompaña volando y se lanza contra los enemigos cercanos, dañando a todos los que pilla a su paso. Además, la cámara se aleja un 75 % y ves mucho más campo.' },
    { img: 'assets/specials/super-saiyan/icono.png', t: 'Nueva habilidad especial: Super Saiyan', p: 'Los jefes ya pueden darte una segunda habilidad especial: el Super Saiyan. +50 % de velocidad de movimiento y un dash que se recarga cada 10 s (Espacio o el botón «Dash» en el móvil), con un aura dorada que parpadea y lanza rayos al más puro estilo Dragon Ball.' },
    { img: 'assets/specials/manto-kyubi/icono.png', t: 'Adiós a las reliquias', p: 'Al ganar una grieta ya no se elige una reliquia dimensional: la recompensa del jefe es ahora su experiencia y una habilidad especial al azar.' },
    { img: 'assets/specials/manto-kyubi/icono.png', t: 'Habilidades especiales: Manto del Kyubi', p: 'Cada jefe que derrotes te da, además de su experiencia, una habilidad especial al azar. Solo puedes llevar una: los siguientes jefes te ofrecerán cambiarla por otra. La primera es el Manto del Kyubi: +50 % de potencia y +10 % de velocidad de casteo, y un manto de chakra rojo con burbujas te envuelve mientras lo llevas.' },
    { img: 'assets/pickups/cofre-icono.png', t: 'Menos cofres normales', p: 'Los cofres normales escondidos en el mapa son ahora un 25 % menos frecuentes: encontrar uno vale más. Los cofres malditos siguen igual.' },
    { img: 'assets/pickups/cofre-maldito-icono.png', t: 'Cofres malditos', p: 'Un nuevo cofre se esconde por el mapa, más raro y más grande que el normal: el cofre maldito, de madera roja con herrajes de hierro agrietados de luz roja. Las técnicas no lo abren: quédate a su lado 3 segundos mientras se llena su barra. Siempre trae un ticket de invocación, a veces un lote de 10 tickets, y además lo de un cofre normal.' },
    { img: 'assets/ui/logo-anterior.png', t: 'Logo en la pantalla de carga', p: 'La pantalla de «Preparando Mundo...» que sale al abrir el juego ahora muestra también el logotipo de Anime Survivor.' },
    { img: 'assets/pickups/cofre-icono.png', t: 'Cofres escondidos en el mapa', p: 'Los cofres estrenan diseño: madera roja con bordes y cerradura de oro. Y ya no aparecen junto a ti cada cierto tiempo: ahora forman parte del mapa, repartidos por todo el terreno. Explora para encontrarlos y rómpelos con cualquier técnica. Cada terreno nuevo trae los suyos.' },
    { img: 'assets/pickups/iman-icono.png', t: 'Ramen, Imán y Sello con nuevo diseño', p: 'El Ramen Ichiraku, el Sello explosivo gigante y el antiguo Byakugan estrenan diseño en pixel art: un cuenco de ramen con palillos, un sello con el kanji de «explosión» y un imán de herradura rojo. El Byakugan pasa a llamarse Imán y, al cogerlo, toda la experiencia y los ShuriKoins del suelo vuelan hacia ti.' },
    { img: 'assets/pickups/cofre-icono.png', t: 'Cofres con otro botín', p: 'Los cofres ya no sueltan la Píldora de soldado ni el Pergamino secreto. Siguen dando ShuriKoins, experiencia, Ramen Ichiraku, el Imán, el Sello explosivo gigante y, a veces, tickets de invocación.' },
    { img: 'assets/pickups/xp-icono.png', t: 'Orbes de experiencia celestes', p: 'Los orbes de experiencia que sueltan los enemigos ahora son de color azul celeste, con un halo que late y un destello de vez en cuando, para que resalten sobre cualquier terreno.' },
    { img: 'assets/ui/icons/shurikoin.png', t: 'ShuriKoins más brillantes', p: 'Los ShuriKoins que sueltan los enemigos en partida ahora son más pequeños y se ven mucho más nítidos, con un halo dorado que late y un destello de vez en cuando: imposible que se te escapen.' },
    { img: 'assets/portraits/naruto.png', t: 'Tu build de 5 ataques', p: 'En partida ahora llevas como mucho 5 ataques distintos, de los tipos que quieras: tu build. Se ve abajo en el centro de la pantalla, pequeña para no estorbar, con los huecos que te quedan libres. Tus pasivas siguen arriba a la izquierda, debajo de tu vida, y el retrato de arriba muestra ahora la cara de tu personaje.' },
    { ic: 'i_dice', t: 'Cuatro opciones al subir de nivel', p: 'Al subir de nivel en partida ahora eliges entre 4 mejoras en vez de 3. Con el teclado, pulsa del 1 al 4.' },
    { ic: 'i_gear', t: 'Adiós al Kawarimi', p: 'Ya no hay dash en la partida: el Kawarimi desaparece, con su botón y sus teclas (Espacio y Shift). Ahora todo es moverse y aguantar. Contra Kurayami, el jefe final del minuto 30, solo queda huir para arañar unos segundos más.' },
    { img: 'assets/passives/potencia/icono.png', t: 'Entrena tus habilidades pasivas', p: 'En el Entrenamiento ya puedes subir el nivel base de las 8 habilidades pasivas de la partida (Potencia, Agilidad, Bolsa imantada, Regeneración, Vitalidad, Sabelotodo, Armadura y Manos ágiles): tu personaje empezará cada partida con ellas ya a ese nivel, y al subir de nivel podrás seguir mejorándolas desde ahí. Hasta 10 niveles cada una (Agilidad y Bolsa imantada también llegan ahora a 10 en partida; la Bolsa imantada a 10 lo recoge todo); Puntos Vitales también llega a 10 y Estrategia Nara, a 5 rebarajados. Las mejoras que tenías pasan a su pasiva sin perder nada. Fortuna y Voluntad Inquebrantable desaparecen y te devolvemos los ShuriKoins que gastaste en ellas.' },
    { img: 'assets/ui/menu/train.png', t: 'Técnica inicial en un desplegable', p: 'En el Entrenamiento, la técnica con la que empieza cada partida se elige ahora en un desplegable: cerrado, solo ocupa una fila con la elegida, y al abrirlo verás todos los ataques en pequeñas tarjetas agrupadas por tipo, igual que eliges a tus personajes en la Colección. Pasa el ratón (o toca) una tarjeta para elegirla o comprarla.' },
    { img: 'assets/attacks/pheasantbeak/icono.png', t: 'Cuatro nuevos proyectiles', p: 'Nuevas habilidades activas para todos los personajes, del tipo Proyectil recto: el Aliento de Salamander, un chorro de fuego; la Doble Ametralladora, una bala dorada; la Flecha de Susanoo, una flecha morada entre llamas oscuras, y el Pheasant Beak, un ave de hielo azul.' },
    { img: 'assets/attacks/supernova/icono.png', t: 'Cuatro Meteoritos más', p: 'Nuevas habilidades activas del tipo Meteoritos: Júpiter, una roca gigante que cae sobre un portal morado; la Lluvia de Hielo, carámbanos sobre el suelo congelado; la Supernova, una bola de fuego que estalla, y el Moko Meteoro, un meteorito en llamas que levanta un tornado.' },
    { img: 'assets/attacks/palmaradial/icono.png', t: 'Seis estallidos nuevos', p: 'Nuevas habilidades activas del tipo Estallido: la Arcilla Explosiva, arañas de arcilla; el Discurso Maldito, esquirlas de un círculo de runas; los Fantasmas Kamikaze; la Magatama, gotas de luz dorada; la Palma Radial, golpes de palma, y la Refracción de Espejos, esquirlas de espejo. Todos salen en todas las direcciones a la vez.' },
    { img: 'assets/attacks/zarzas/icono.png', t: 'Cinco círculos nuevos', p: 'Nuevas habilidades activas del tipo Ataque en círculo: la Barrera Androide, el Black Hole, el Bungee Gum, el Jardín de Sombras y las Zarzas. Aparecen a tus pies y dañan y apartan a los enemigos que están dentro.' },
    { img: 'assets/attacks/canonderelampago/icono.png', t: 'Cinco rayos nuevos', p: 'Nuevas habilidades activas del tipo Ataque distante en línea: el Boro Breath, un torrente de fuego; el Cañón de Relámpago; el Makankōsappō, un rayo envuelto en una espiral; el Máximo Uzumaki, un torbellino morado, y el Rayo de Ira, un rayo carmesí.' },
    { img: 'assets/attacks/vaciopurpura/icono.png', t: 'Tres nuevos Meteoritos', p: 'Nuevas habilidades activas para todos los personajes, del tipo Meteoritos: las Espadas de Luz, un halo dorado del que caen tres espadas sobre un círculo mágico; la Resonancia, tres clavos envueltos en llamas azules que se clavan en el suelo y estallan, y el Vacío Púrpura, una esfera de energía púrpura que se forma en el cielo y revienta en un anillo de vacío. Al subir de nivel caen hasta 8 a la vez, con más área y más potencia.' },
    { img: 'assets/attacks/cartasdepoker/icono.png', t: '¡Llegan los estallidos!', p: 'Estrena tipo de habilidad activa para todos los personajes: el Estallido, que lanza a la vez una ráfaga de proyectiles en todas las direcciones. Llega con cuatro: las Cartas de Póker, un remolino de cartas moradas; las Cuchillas de Viento, cuchillas verdes en remolino; la Espada de Ki, hojas de energía azul, y el Pound Ho, tajos verdes en forma de media luna. Al subir de nivel lanzas 10 a la vez, más deprisa y con más potencia.' },
    { img: 'assets/attacks/ondaexplosiva/icono.png', t: '¡Llegan los ataques en círculo!', p: 'Estrena tipo de habilidad activa para todos los personajes: el Ataque en círculo, que estalla a tus pies cada pocos segundos y daña y aparta a todos los enemigos que tienes alrededor. Llega con cinco: el Black Hurricane, un torbellino rojo y negro; el Destello Negro, un estallido entre rayos negros; el Diable Jambe, un anillo de fuego; la Flor de Cerezo, una explosión de pétalos y rocas, y la Onda Explosiva, una cúpula dorada. Al subir de nivel abarcan más área y golpean más fuerte.' },
    { img: 'assets/attacks/punodeldragon/icono.png', t: '¡Cinco nuevos rayos!', p: 'Llegan cinco habilidades activas de Ataque distante en línea para todos los personajes: la Cadena de Juicio, una cadena dorada que sale de un sello y estalla en la punta; el Kanmuru, un rayo eléctrico azul; la Proporción, una mira que se cierra y dispara un haz dorado; el Dragón del Mar, un dragón de agua, y el Puño del Dragón, un dragón dorado de energía. Todos salen en línea recta hacia el enemigo más cercano y atraviesan a todos los que tocan. Al subir de nivel llegan más lejos, son más gruesos y acaban rebotando entre enemigos.' },
    { ic: 'i_gear', t: 'Nuevos elementos en los mapas', p: 'Todos los mapas estrenan sus elementos, dibujados en pixel art: los árboles, las rocas y los troncos del Bosque de Konoha, el cañón y el ancla de Marineford, las casas y las mesetas de Namek, el taxi, las máquinas y la parada de Shibuya, la puerta y los cristales del Palacio de las Sombras, las setas gigantes y los huesos del Continente Oscuro, y las estatuas, los braseros y el emblema del Coliseo Final. Están donde siempre, miden lo mismo y chocas con ellos igual que antes.' },
    { ic: 'i_gear', t: 'Terrenos en pixel art', p: 'El suelo de todos los terrenos estrena pixel art, píxel a píxel como los personajes: el césped con sus matas, la tierra con sus piedrecitas, las losas de Marineford, el turquesa de Namek, las calles de Shibuya con sus pasos de cebra y sus bordillos, las grietas de energía del Palacio de las Sombras, el musgo del Continente Oscuro y la arena del Coliseo Final con su anillo de piedra. Mismos colores y mismo mapa que antes, sin bordes difuminados, igual de fluido.' },
    { img: 'assets/ui/logo-anterior.png', t: 'Interfaz translúcida', p: 'Paneles, ventanas, menús, barras, tarjetas y botones son ahora translúcidos: detrás se ve el fondo animado del inicio o la partida, sin perder el pixel art ni la fluidez. Las esquinas, antes rectas, tienen un escalón de un píxel. Y en la Colección, el botón verde dice solo «En uso».' },
    { ic: 'k_normal',t: 'Invocación en pixel art', p: 'La animación de la Invocación estrena diseño en pixel art: el sobre que se agita, brilla y se rasga para soltar tres cartas, las placas de rareza (Común, Raro, Épico, Legendario y Único) y el altar con su pórtico y sus farolillos, donde una columna de chakra trae a tu nuevo personaje. Todo pasa igual que antes, ahora píxel a píxel.' },
    { img: 'assets/attacks/kunaigigante/icono.png', t: 'Entrenamiento de cada personaje', p: 'Cada personaje tiene ahora su propio Entrenamiento: las mejoras que compras solo cuentan para ese personaje y se guardan en su ficha. Además, elige con qué técnica empieza la partida: cada una cuesta 1.000 ShuriKoins la primera vez y después puedes cambiar entre las que tengas gratis. No pierdes nada: lo que ya tenías entrenado lo conservan todos los personajes que ya tenías.' },
    { img: 'assets/attacks/chidori/icono.png', t: '¡Cinco nuevas técnicas!', p: 'Llegan cinco habilidades activas de Proyectil recto para todos los personajes: el Chidori, un rayo eléctrico azul; la Flecha de Fuego, que deja una columna de fuego en cada enemigo que atraviesa; el Katon, una gran bola de fuego; la Ráfaga de Ki, una bola de energía amarilla, y el Tajo Antimagia, un tajo de energía negra y roja. Todas vuelan rectas hacia el enemigo más cercano y lo atraviesan. Al subir de nivel lanzas 3 y luego 5 a la vez, abiertas en abanico.' },
    { img: 'assets/pickups/cofre-icono.png', t: 'Cofres del tesoro', p: 'Los cofres que aparecen en el mapa estrenan diseño en pixel art: un cofre del tesoro de madera, con la tapa abombada, flejes y remaches dorados y una cerradura de oro. Rómpelo con cualquier técnica: da un salto, desaparece en una nube de humo y suelta su botín. El más raro sigue brillando con un contorno dorado.' },
    { img: 'assets/ui/logo-anterior.png', t: 'Toda la web en pixel art', p: 'El diseño de la Colección llega a todo el juego: el inicio, las pantallas, la Invocación, las misiones, los ajustes, las ventanas de la partida y el HUD estrenan esquinas rectas, colores lisos y bordes de píxel. Todo sigue en su sitio, y sin cristales desenfocados va más fluido.' },
    { ic: 'i_album', t: 'Colección en pixel art', p: 'La Colección estrena aspecto en pixel art (esquinas rectas, colores lisos y rombos dibujados píxel a píxel) y va mucho más fluida: todo sigue en su sitio, pero ya no hay animaciones que no sean las de los personajes. Pasa el ratón por una tarjeta para que el personaje gire y elígelo para ver todas sus animaciones en la ficha.' },
    { img: 'assets/attacks/meteoritodevastador/icono.png', t: 'Meteoritos desde más alto', p: 'Los meteoritos se ven venir: primero aparecen en lo alto del cielo y luego caen desde mucho más arriba, cada vez más deprisa, hasta estallar contra el suelo. Tardan un poco más en caer, así que fíjate en la marca del suelo para saber dónde van a golpear.' },
    { img: 'assets/attacks/meteoritodevastador/icono.png', t: '¡Meteorito devastador!', p: 'Nueva habilidad activa para todos los personajes: se abre una nube de fuego en el cielo y de ella caen meteoritos en llamas sobre los enemigos de alrededor, que estallan en una gran explosión de fuego y humo. Al subir de nivel caen hasta 8 a la vez, con más área y más potencia.' },
    { img: 'assets/attacks/rasenshuriken/icono.png', t: 'Todas las técnicas, para todos', p: 'Ya no hay técnicas exclusivas: cualquier personaje puede conseguir y mejorar al subir de nivel todas las habilidades activas, también el Rasen Shuriken, que hasta ahora solo usaba Naruto. Naruto sigue empezando cada partida con él.' },
    { img: 'assets/attacks/kunaigigante/icono.png', t: '¡Kunai Gigante!', p: 'Nueva habilidad activa para todos los personajes: el Kunai Gigante, un kunai enorme cargado de energía morada que gira al salir de tu mano y vuela recto hacia el enemigo más cercano, atravesando a todos los que encuentra. Al subir de nivel lanzas 3 y luego 5 a la vez, abiertos en abanico.' },
    { img: 'assets/passives/potencia/icono.png', t: 'Nuevos iconos de las habilidades pasivas', p: 'Las ocho habilidades pasivas estrenan icono en pixel art, en la subida de nivel, en el HUD y en la pausa: un puño vendado para Potencia, una zapatilla alada para Agilidad, un imán de herradura para la Bolsa imantada, un orbe verde para Regeneración, un corazón para Vitalidad, un cerebro para Sabelotodo, una armadura para Armadura y un reloj de arena para Manos ágiles.' },
    { img: 'assets/ui/icons/shurikoin.png', t: 'Nueva moneda: los ShuriKoins', p: 'La moneda del juego cambia de nombre y de aspecto: los Ryō pasan a ser ShuriKoins, unos shuriken de oro. Los ganas en cada partida, en las misiones y en los logros, y los gastas en el Entrenamiento y en ascender a tus personajes. No pierdes nada: los que tenías ahora son ShuriKoins.' },
    { ic: 'p_iman', t: 'Habilidades activas y pasivas', p: 'Al subir de nivel ya se ve de un vistazo qué eliges: las habilidades activas, las técnicas que lanzas (como el Rasen Shuriken o el Kamehameha), llevan «Activa» en naranja, y las pasivas, que mejoran a tu personaje, «Pasiva» en celeste. En la pausa salen en dos grupos. Y las pasivas estrenan nombre: Potencia, Agilidad, Bolsa imantada, Regeneración, Vitalidad, Sabelotodo, Armadura y Manos ágiles.' },
    { ic: 'i_album', t: 'Colección renovada', p: 'La Colección estrena diseño. Los personajes van delante, agrupados por rareza, con su ficha al lado, y el buscador y los filtros siempre a mano. Pasa el ratón por encima de un personaje y pulsa «Seleccionar» para llevarlo al combate. Si aún no lo tienes, «Invocar» te lleva a su banner.' },
    { img: 'assets/ui/logo-anterior.png', t: 'Nuevo logotipo', p: 'Anime Survivor estrena logotipo en pixel art: «ANIME» en llamas amarillas y naranjas y «SURVIVOR» en lavanda, envueltos en rayos magenta. Lo verás en la pantalla principal, encima de tu personaje.' },
    { img: 'assets/portraits/naruto.png', t: 'Nuevas fotos de los personajes', p: 'Las tarjetas de la Colección muestran ahora la foto de cada personaje: su figura en pixel art, que gira sobre sí misma al pasar el ratón por encima. Y en el recuadro de la pantalla principal y en el grande de la Colección, tu personaje va haciendo al azar sus animaciones de combate: correr, atacar, recibir un golpe… Luffy, Robin y Nami tendrán su foto muy pronto.' },
    { ic: 'a_jjk', t: '¡Llegan los hechiceros de Jujutsu Kaisen!', p: '¡Expansión de Dominio! Se abre el banner de Jujutsu Kaisen con diez personajes en pixel art animado en las 8 direcciones: Panda (Común), Nobara (Rara), Megumi y Nanami (Épicos), Toji, Geto y Yuta (Legendarios) y Yuji, Sukuna y Gojo (Únicos). También salen como enemigos: Panda y Nobara desde el principio, los Épicos desde el minuto 1:30, los Legendarios desde el 4 y los Únicos desde el 8.' },
    { img: 'assets/pickups/cofre-icono.png', t: 'Nuevos cofres', p: 'Los cofres que aparecen en el mapa tienen un diseño nuevo en pixel art: un cofre de escamas de dragón con vetas de lava, cuernos, garras y un ojo en la cerradura. Al romperlo se abre la tapa y suelta su botín. El más raro sigue brillando con un contorno dorado.' },
    { img: 'assets/pickups/xp-icono.png', t: 'Nuevos orbes de experiencia', p: 'Los orbes de experiencia que sueltan los enemigos y los cofres tienen un diseño nuevo en pixel art: una esfera amarilla en remolino, con su anillo y destellos, que gira y flota hasta que la recoges. Cuanta más experiencia vale, más grande es.' },
    { ic: 'i_gear', t: 'Las grietas cambian de aspecto', p: 'Las grietas dimensionales que se abren en el mapa tienen un diseño nuevo en pixel art: un desgarro morado que palpita entre rayos. Al aparecer se abre como un tajo en el aire y, si no entras a tiempo, vuelve a cerrarse hasta desaparecer. Además, la primera grieta de cada partida se abre siempre al minuto 1:30.' },
    { ic: 'a_dragonball', t: '¡Llegan los guerreros Z!', p: 'Se abre el banner de Dragon Ball con su nuevo diseño en pixel art animado en las 8 direcciones: Yamcha y Chaoz (Comunes), Krilin y Ten Shin Han (Raros), el Maestro Roshi (Épico), Piccolo, Gohan y Trunks (Legendarios) y Goku y Vegeta (Únicos). También salen como enemigos: Yamcha, Chaoz, Krilin y Ten desde el principio, Roshi desde el minuto 1:30, los Legendarios desde el 4 y Goku y Vegeta desde el 8.' },
    { ic: 'a_onepiece',t: '¡Vuelven los Sombrero de Paja!', p: 'Se abre el banner de One Piece con la tripulación al completo y su nuevo diseño en pixel art animado en las 8 direcciones: Usopp, Nami, Robin, Franky, Brook y Chopper (Épicos), Zoro, Sanji y Jimbei (Legendarios) y Luffy (Único). También salen como enemigos: los Épicos desde el minuto 1:30, los Legendarios desde el 4 y Luffy desde el 8.' },
    { ic: 'a_naruto',t: '¡Vuelven nueve ninjas de Naruto!', p: 'Con su nuevo diseño en pixel art animado en las 8 direcciones regresan al banner de Naruto Sakura (Común), Sasuke, Jiraiya y Tsunade (Legendarios) y Pain, Itachi, Minato, Hashirama y Madara (Únicos). Cada uno mira hacia donde corre, se pone en guardia hacia donde lanza sus técnicas y cae a su manera. También vuelven a salir como enemigos: Sakura desde el principio, los Legendarios desde el minuto 4 y los Únicos desde el 8.' },
    { ic: 'a_naruto', t: 'Los personajes vuelven a empezar', p: 'Rehacemos a todos los personajes con un estilo nuevo: pixel art animado en las 8 direcciones, que mira hacia donde corre y hacia donde lanza sus técnicas. El primero es Naruto, que ahora es el personaje con el que empieza toda cuenta; los demás se retiran de momento y volverán poco a poco con su nuevo diseño. Mientras tanto, los enemigos son clones de Naruto.' },
    { ic: 'i_trophy',t: '¡Kurama, primer jefe de las grietas!', p: 'Las grietas dimensionales estrenan jefes: en cada grieta te espera uno al azar, y al entrar aparece su nombre en grande. El primero es Kurama, el Zorro de Nueve Colas, el doble de grande que tú: camina hacia ti, se agazapa antes de cada ataque y lanza ráfagas de chakra en abanico y en círculo, embiste, hace caer zarpazos donde estás, ruge para apartarte y dispara la Bijūdama en línea. Derrótalo para ganar una reliquia. Vendrán muchos más.' },
    { img: 'assets/attacks/rasenshuriken/icono.png', t: '¡Rasen Shuriken!', p: 'Naruto estrena su técnica propia y la lleva desde el principio de cada partida: el Rasen Shuriken, un shuriken de viento que se forma en su mano y sale disparado en línea recta hacia el enemigo más cercano, girando y dejando su estela. Al subir de nivel lanza 3 y luego 5 a la vez, abiertos en abanico.' },
    { ic: 'i_bolt', t: 'Primeras técnicas', p: 'Al subir de nivel ya puedes conseguir y mejorar hasta el nivel 5 cinco técnicas que sirven para cualquier personaje: Proyectil recto (de 1 a 5 proyectiles en cono), Ataque en línea (un rayo que atraviesa y, al máximo, rebota entre enemigos), Círculo bajo el jugador, Estallido de proyectiles en todas las direcciones y Meteoritos (de 4 a 8). Los enemigos Épicos o superiores también estrenan técnicas: tiradores que guardan las distancias, ondas, rayos y meteoritos. De momento se ven con formas provisionales, a la espera de sus diseños.' },
    { img: 'assets/ui/icons/i_skull.png', t: '¡Llegan los enemigos!', p: 'Primera prueba del combate: los propios personajes de la Colección (todos menos el que llevas) aparecen sin parar e intentan acabar contigo. Cuanto más aguantes, más salen y más vida tienen, y la vida crece cada minuto. Todos te atacan cuerpo a cuerpo y los de rareza Épica o superior lanzan además su técnica a distancia: apártate del aviso rojo del suelo antes de que se llene. Los reconocerás por la mancha roja bajo sus pies (dorada si son élite).' },
    { img: 'assets/ui/icons/i_trophy.png', t: 'Nuevos iconos de récords', p: 'El recuadro «Tus récords» del menú estrena iconos pixel art: un trofeo, un reloj para tu mayor tiempo, una calavera para los enemigos derrotados y una estrella para tu mejor nivel. El trofeo también luce en los logros y la calavera, en el contador de enemigos de la partida.' },
    { ic: 'a_dragonball', t: '¡Abre el banner de Dragon Ball!', p: '¡Sal, Shenlong! Llegan los primeros once guerreros: Goku y Vegeta (Únicos: el Kamehameha y el Big Bang Attack), Piccolo, Gohan y Trunks del Futuro (Legendarios: el Makankōsappō, el Masenko y su tajo de espada), Gotenks y Muten Roshi (Épicos), Krilin y Ten Shin Han (Raros) y Yamcha y Chaoz (Comunes: el Sōkidan y una telequinesis que deja a los enemigos paralizados). Se invocan en su propio banner, con el fondo de Capsule Corp. y la casa de la Tortuga.' },
    { ic: 'a_naruto',t: '¡Diez ninjas más en el banner de Naruto!', p: 'Llegan Hashirama, Madara y Minato (Únicos: las raíces del Mokuton atrapan, el Susanoo estalla a su alrededor y el Hiraishin aparece lejos en un destello dorado), Kakashi, Orochimaru, Hiruzen y Tobirama (Legendarios: el Raikiri, las serpientes del Sen\'eijashu, la llamarada del Katon y la ola del Suiton), Neji (Épico: la cúpula del Kaiten) y Hinata y Sai (Raros: la onda de chakra del Hakke Kūshō y el pájaro de tinta). Minato es el más rápido de todos.' },
    { ic: 'k_normal',t: 'Nueva animación de invocación', p: 'Cada invocación abre ahora un sobre: se agita, se rasga y sus cartas se deshacen en chispas. Después estalla la placa de la rareza (Común en verde, Raro en azul, Épico en morado, Legendario en dorado y Único en rojo ennegrecido) y, por último, el personaje aparece en una columna de luz sobre un altar de invocación y lo celebra. Todo pasa delante del escenario de su colección: Konoha, el puerto del Thousand Sunny, Capsule Corp., el castillo del Trébol o la Torre Celestial. Toca la pantalla para pasar antes a la siguiente parte.' },
    { ic: 'a_naruto',t: '¡Nueve ninjas más en el banner de Naruto!', p: 'Llegan de golpe Itachi y Obito (Únicos: el Tsukuyomi paraliza y el Kamui absorbe a los enemigos), Jiraiya, Tsunade y Kisame (Legendarios: Ōdama Rasengan, un Ōkashō que parte el suelo y te cura, y el tiburón de agua), Rock Lee, Konan y Sasori (Épicos: la patada giratoria de las Puertas, la danza de papel y los hilos de chakra) y Zetsu (Raro: su Mokuton enreda a los enemigos). ¡La colección de Naruto ya tiene 20 personajes!' },
    { ic: 'a_naruto',t: '¡Llega Ino!', p: 'La kunoichi del clan Yamanaka completa el trío Ino-Shika-Chō en el banner de Naruto como Rara: ágil y certera, cada puñetazo suelta un remolino de pétalos y su Shintenshin no Jutsu hace estallar una flor de chakra que se mete en la mente de los enemigos y los deja quietos un momento.' },
    { ic: 'a_naruto',t: '¡Llega Hidan!', p: 'El inmortal de Akatsuki se une al banner de Naruto como su primer Épico: aguanta mucho y se recupera sin parar, y su Ritual de Jashin dibuja con sangre el símbolo de su dios bajo los enemigos y le devuelve vida cada vez que acierta.' },
    { ic: 'a_naruto',t: '¡Llega Deidara!', p: '¡El arte es una explosión! El artista de Akatsuki se une al banner de Naruto como Legendario: frágil pero letal, cada puñetazo suelta un petardo de arcilla y su ¡Katsu! lanza arcilla explosiva que revienta lejos de su puño en una gran nube de humo. ¡Hm!' },
    { ic: 'a_naruto',t: '¡Llega Chōji!', p: 'El ninja del clan Akimichi se une al banner de Naruto como Raro, junto a sus compañeros Shikamaru y Kiba: duro y algo lento, sus puñetazos pesan como rocas y su Chōdan Bakugeki hace estallar delante de su puño un remolino de mariposas de chakra azul que aparta a todo el que pilla.' },
    { ic: 'a_onepiece',t: '¡Llega Yamato!', p: 'La hija de Kaido se une al banner de One Piece como Legendaria: fuerte y rápida, cada puñetazo suelta una ráfaga helada y su Narikabura Arrow revienta el suelo en tajos de hielo y relámpagos rojos que apartan y aturden a los enemigos. Celebra a saltos.' },
    { ic: 'a_onepiece',t: '¡Llega Trafalgar Law!', p: 'El Cirujano de la Muerte se une al banner de One Piece como Legendario: certero y rápido, y su Room: Shambles despliega delante de él la cúpula azul de la Fruta Ope Ope, que arrastra a los enemigos al centro y los deja aturdidos.' },
    { ic: 'a_onepiece',t: '¡Llega Chopper!', p: 'El médico de los Sombrero de Paja se une al banner de One Piece: pequeño y frágil, pero se recupera rapidísimo, y su Kokutei Cross golpea con sus pezuñas en cruz y le cura algo de vida cada vez que acierta. Celebra dando saltos de alegría.' },
    { ic: 'a_onepiece',t: '¡Llega Akainu!', p: 'El almirante de flota de la Fruta Magu Magu se une al banner de One Piece como Legendario, el tercero de la Marina: duro y de golpes muy fuertes, cada puñetazo funde el suelo y su Dai Funka hace estallar delante de él una erupción de magma que lo arrasa todo.' },
    { ic: 'a_onepiece',t: '¡Llega Sabo!', p: 'El Jefe del Estado Mayor del Ejército Revolucionario se une al banner de One Piece como Legendario: une la Fruta Mera Mera de Ace a su Garra de Dragón, cada golpe estalla en llamas y su Ryūsōken revienta lejos en una explosión de fuego.' },
    { ic: 'a_onepiece',t: '¡Llega Aokiji!', p: 'El almirante de la Fruta Hie Hie se une al banner de One Piece como Legendario, el segundo de la Marina: cada puñetazo hace brotar cristales de hielo y su Ice Age levanta un campo de hielo delante de él que deja congelados a los enemigos unos segundos.' },
    { ic: 'a_onepiece',t: '¡Llega Kaido!', p: 'La criatura más fuerte del mundo se une al banner de One Piece como Único: el más duro de todos (200 de vida), lento pero casi indestructible; cada puñetazo hace temblar el suelo y su Raimei Hakke revienta la tierra en una erupción de relámpagos morados.' },
    { ic: 'a_onepiece',t: '¡Llega Gol D. Roger!', p: 'El Rey de los Piratas se une al banner de One Piece como Único: fuerte en todo, cada puñetazo descarga Haki y su Kamusari desata un tajo de relámpagos rojos que aplasta, aparta y deja aturdidos a los enemigos que tiene delante.' },
    { ic: 'a_onepiece',t: '¡Llega Eustass Kid!', p: 'El capitán de la Fruta Jiki Jiki se une al banner de One Piece como Legendario: pelea con su brazo de metal, cada puñetazo estalla en chispas rojas y chatarra, y su Punk Gibson revienta lejos en una explosión magnética que lanza por los aires a todo el que pilla.' },
    { ic: 'a_onepiece',t: '¡Llega Dracule Mihawk!', p: 'El mejor espadachín del mundo se une al banner de One Piece como Legendario: el más certero de todos, y sin desenvainar a Yoru lanza su Tajo, un arco que vuela lejos, revienta y levanta polvo del suelo.' },
    { ic: 'a_onepiece',t: '¡Llega Doflamingo!', p: '¡Fufufu! El rey de Dressrosa se une al banner de One Piece como Legendario: rápido y certero, cada puñetazo lanza un latigazo de hilos y su Torikago tiende delante de él una red de hilos rosas que corta y arrastra a los enemigos hacia el centro.' },
    { ic: 'a_onepiece',t: '¡Llega Crocodile!', p: 'El antiguo Shichibukai de la Fruta Suna Suna se une al banner de One Piece como Legendario: pelea con su garfio dorado, cada puñetazo levanta un remolino de arena y sus Sables hacen brotar delante de él un tornado de arena que arrasa y lanza lejos a los enemigos.' },
    { ic: 'a_onepiece',t: '¡Llega Katakuri!', p: 'El Comandante Dulce de Big Mom se une al banner de One Piece como Legendario: duro, con muchos críticos gracias a su Haki de observación, y su Kaku Mochi hace brotar del suelo un anillo de mochi que deja pegados a los enemigos unos segundos.' },
    { ic: 'a_onepiece',t: '¡Llega Buggy!', p: '¡El payaso pirata se une al banner de One Piece como Épico! Adora los tesoros y atrae el botín desde lejos, y su Bara Bara Hō separa el puño del brazo y lo lanza lejos, donde revienta en una explosión de confeti con su calavera de nariz roja. Al celebrar, lo festeja con confeti a sus pies.' },
    { ic: 'a_onepiece',t: '¡Llega Kizaru!', p: 'El almirante de la Fruta Pika Pika se une al banner de One Piece como Legendario, el primero de la Marina: rapidísimo y con muchos críticos, cada puñetazo destella en el suelo y su rayo de luz se abre en anillos y dispara un haz que golpea lejos y aparta a todo el que pilla.' },
    { ic: 'a_onepiece',t: '¡Llega Boa Hancock!', p: 'La Emperatriz Pirata de Amazon Lily se une al banner de One Piece como Legendaria: rápida y certera, cada puñetazo suelta un corazón rosa y su Mero Mero Mellow estalla en una nube de corazones que deja a los enemigos petrificados unos segundos.' },
    { ic: 'i_gear', t: 'Partidas más fluidas', p: 'El personaje ya no se ve borroso ni tiembla al moverse: la cámara y el escenario se mueven con precisión de píxel de tu pantalla. Además, el juego dibuja cada fotograma varias veces más deprisa y prepara con antelación el terreno que viene, así que se acabaron los tirones al explorar y al cambiar de terreno.' },
    { ic: 'i_gear', t: 'Grietas con jefe y cambios de terreno fluidos', p: 'Las grietas dimensionales vuelven a abrirse durante la partida: entra y lucha en el Coliseo Final contra el Campeón del Coliseo, un gladiador espectral que sí se puede derrotar, para ganar una reliquia. Además, cada cambio de terreno es ahora un fundido suave y difuminado, y al llegar a cada terreno aparece su nombre.' },
    { ic: 'i_gear', t: 'El Coliseo Final', p: 'Al minuto 30 ya no hay escapatoria: el combate se traslada al Coliseo Final, una arena cerrada rodeada de estatuas de guerreros, braseros encendidos y estandartes, de la que no puedes salir mientras Kurayami te persigue. Las grietas dimensionales también llevan ahora a este coliseo.' },
    { ic: 'i_gear', t: 'Sexto terreno: el Continente Oscuro', p: 'A los 25 minutos de partida, justo antes de que despierte Kurayami, llegas al Continente Oscuro: tierra roja y manchas de musgo, setas gigantes que gotean, palmeras, plantas carnívoras, la enorme rafflesia, huesos de criaturas colosales, nidadas de huevos, setas que brillan, troncos huecos, termiteros y rocas que te cortan el paso. Las plantas pequeñas del suelo se pueden pisar.' },
    { ic: 'i_gear', t: 'Quinto terreno: el Palacio de las Sombras', p: 'A los 20 minutos de partida el combate llega al Palacio de las Sombras: losas moradas agrietadas recorridas por grietas de energía que brillan, la gran puerta del palacio con su portal encendido, arcos y muros en ruinas, cristales morados, rocas con el trébol, pilares con estandartes, columnas caídas y cajas que te cortan el paso.' },
    { ic: 'i_gear', t: 'Cuarto terreno: Shibuya Town', p: 'A los 15 minutos de partida apareces en pleno cruce de Shibuya, de noche y en ruinas: calles de asfalto agrietado con sus pasos de cebra, manzanas de aceras con franjas amarillas y, cortándote el paso, taxis destrozados, barreras de hormigón, vallas, bolardos, conos, farolas caídas, máquinas expendedoras, paradas de autobús, paneles rotos y montones de escombros. Las grietas de energía morada del suelo se pueden pisar.' },
    { ic: 'i_gear', t: 'Tercer terreno: el Planeta Namek', p: 'A los 10 minutos de partida llegas al Planeta Namek: césped turquesa y claros de tierra naranja, árboles y arbustos azules, mesetas de roca, casas de cúpulas namekianas, postes con orbes verdes, rocas y cajas metálicas que te cortan el paso. Las manchas de tierra y de hierba del suelo se pueden pisar.' },
    { ic: 'i_gear', t: 'Segundo terreno: Marineford', p: 'A los 5 minutos de partida el combate se traslada a Marineford: un empedrado agrietado y lleno de cráteres, con cañones, cajas y barriles, postes con la bandera de la Marina, muros en ruinas con su emblema, anclas y pinchos de hielo que te cortan el paso. Las grietas de hielo del suelo, en cambio, se pueden pisar.' },
    { ic: 'i_gear', t: 'Primer terreno: el Bosque de Konoha', p: 'Toda partida empieza ahora en el Bosque de Konoha: sales en un claro y, a medida que exploras, el bosque se va creando a tu alrededor con nuevos claros, árboles, rocas, muros, cajas, troncos y postes de entrenamiento que os cortan el paso a ti y a tus enemigos. Cada 5 minutos el terreno cambia (seis por partida y uno más para Kurayami y las grietas); los demás irán llegando uno a uno.' },
    { img: 'assets/ui/menu/records.png', t: 'Partidas contrarreloj', p: 'Adiós a las rondas: ahora aguantas todo lo que puedas mientras el reloj de arriba cuenta tu tiempo. Jugar te lleva directo al combate. Al minuto 30 despierta Kurayami, un jefe al que nadie puede derrotar: solo esquivarlo con el Kawarimi para arañar unos segundos más. Bate tu récord de tiempo en cada territorio y míralo en Récords.' },
    { img: 'assets/ui/menu/settings.png', t: 'Interfaz renovada', p: 'Tu ninja ahora es el protagonista: mucho más grande y en el centro del inicio. Toda la interfaz se viste con los colores cálidos de los iconos y paneles de cristal, también en partida, y el menú es más compacto. Nuevos iconos de Ryō y tickets, también en el botín de la partida. Y la aldea del fondo cobra vida: hasta cinco personajes al azar pasean, corren, entrenan sus golpes y celebran. Las novedades viven en este desplegable y hay un botón para apoyar el proyecto.' },
    { img: 'assets/ui/menu/play.png', t: '¡Ahora somos Anime Survivor!', p: 'El juego estrena nombre, porque ya no es solo de ninjas, y nueva letra pixel art, fina y espaciada, mucho más fácil de leer en toda la web. Tus cuentas y tus códigos de transferencia siguen funcionando igual.' },
    { img: 'assets/ui/menu/collection.png', t: 'Menú principal renovado', p: 'Nuevos iconos ilustrados para Jugar, Colección, Entrenamiento, Invocación, Misiones, Récords y Ajustes. ¡Y esto es solo el principio del lavado de cara de la interfaz!' },
    { ic: 'i_gear', t: 'Imagen más limpia en partida', p: 'Adiós al desenfoque de movimiento: el Kawarimi y los tickets ya no dejan copias borrosas detrás. Y el temblor de pantalla es un 90 % más suave: los golpes fuertes y las caídas se notan sin marear.' },
    { ic: 'a_naruto',t: '¡Llega Gaara!', p: 'El jinchūriki de la Arena se une al banner de Naruto como Legendario: su armadura de arena aguanta casi todo y su Sabaku Kyū levanta una ola de arena que deja atrapados a los enemigos.' },
    { ic: 'a_naruto',t: '¡Llega Kiba!', p: 'El ninja del clan Inuzuka se une al banner de Naruto: rapidísimo y salvaje, golpea con zarpazos de viento y su Gatsūga embiste como un tornado con cabeza de lobo (Akamaru ladra cada vez que acierta).' },
    { ic: 'a_naruto',t: '¡Llega Naruto!', p: '¡Dattebayo! El protagonista vuelve al banner de Naruto como Único, con animaciones nuevas: aguanta lo que le echen, se recupera rapidísimo con el chakra del Kyūbi y remata con su Rasengan.' },
    { ic: 'a_naruto',t: '¡Llega Pain!', p: 'El líder de Akatsuki se une al banner de Naruto como su primer Único: cada golpe hace estallar el suelo y su Shinra Tensei repele de golpe a todos los enemigos que tiene alrededor.' },
    { ic: 'a_naruto',t: '¡Llega Sasuke!', p: 'El último del clan Uchiha se une al banner de Naruto como primer Legendario: golpes rápidos cargados de electricidad y un Chidori que atraviesa todo lo que tiene delante y lo deja entumecido.' },
    { ic: 'a_naruto',t: '¡Llega Shikamaru!', p: 'El estratega del clan Nara se une al banner de Naruto (el primer ninja que se consigue ahí, junto a Sakura): «qué fastidio...», pero su Kagemane no Jutsu atrapa en su sombra a los enemigos que tiene delante y los deja paralizados.' },
    { ic: 'a_onepiece',t: '¡Llega Portgas D. Ace!', p: 'Puño de Fuego, el hermano de Luffy, se une al banner de One Piece: rápido y temerario, cada puñetazo prende el suelo y su Hiken levanta un anillo de llamas delante de él.' },
    { ic: 'a_onepiece',t: '¡Llega Big Mom!', p: 'La Emperatriz Charlotte Linlin se une al banner de One Piece como quinto Único: la más dura de todos, con puñetazos que descargan relámpagos de Zeus y un Rayo de Zeus que revienta todo lo que tiene delante.' },
    { ic: 'a_onepiece',t: '¡Llega Brook!', p: '¡Yohohoho! El músico esqueleto de los Sombrero de Paja se une al banner de One Piece: el más rápido de todos, con golpes que dejan un tajo azul helado y su Canción de despedida, que corta más lejos.' },
    { ic: 'a_onepiece',t: '¡Llega Franky!', p: '¡SUPER! El carpintero cíborg de los Sombrero de Paja se une al banner de One Piece: brazos de acero que aguantan mucho y un Strong Right que dispara el puño y lo hace estallar lejos de su brazo.' },
    { ic: 'a_onepiece',t: '¡Llega Jimbei!', p: 'El timonel de los Sombrero de Paja se une al banner de One Piece: sólido como una roca, con puñetazos que salpican agua y un kárate gyojin cuya ola golpea más allá del puño y aparta a todo el que pilla.' },
    { ic: 'a_onepiece',t: '¡Llega Marshall D. Teach!', p: 'Barbanegra se une al banner de One Piece como cuarto Único: lento y durísimo, su Kurouzu abre un agujero negro que atrae a los enemigos hacia el centro, y su oscuridad arrastra el botín desde lejos.' },
    { ic: 'a_onepiece',t: '¡Llega Luffy!', p: 'El capitán de los Sombrero de Paja llega al banner de One Piece como Único: sus puñetazos de goma golpean más lejos de lo que llega su brazo (Gomu Gomu no Pistol y Rifle), aguanta mucho y se recupera rápido.' },
    { ic: 'a_onepiece',t: '¡Llega Nami!', p: 'La navegante de los Sombrero de Paja se une al banner de One Piece: ágil, con un golpe de tormenta de estela azul, y atrae el botín desde más lejos que nadie. Celebra a saltos entre estrellas y confeti.' },
    { ic: 'a_onepiece',t: '¡Llega Nico Robin!', p: 'La arqueóloga de los Sombrero de Paja se une al banner de One Piece: golpes precisos con muchos críticos, algo más de alcance y un golpe certero que estalla en el puño.' },
    { ic: 'a_onepiece',t: '¡Llega Sanji!', p: 'El cocinero de los Sombrero de Paja se une al banner de One Piece: rápido y elegante, encadena puñetazos y un golpe llameante con estela azul. Al celebrar se le ponen los ojos de corazón.' },
    { ic: 'a_onepiece',t: '¡Llega Shanks!', p: 'El Pelirrojo se une al banner de One Piece como segundo Único: puñetazos rápidos y su Haki del Rey, una onda roja y negra que golpea y aparta todo a su alrededor. Celebra con un estallido de destellos y confeti.' },
    { ic: 'a_onepiece',t: '¡Llega Shirohige!', p: 'El hombre más fuerte del mundo llega al banner de One Piece como primer personaje Único: cada puñetazo agrieta el suelo y su Terremoto sacude todo a su alrededor. Hasta su rugido hace temblar la pantalla.' },
    { ic: 'a_onepiece',t: '¡Llega Usopp!', p: 'El francotirador de los Sombrero de Paja se une al banner de One Piece: puñetazos con chispazo y un puño de pólvora que estalla, camina al ir despacio y cae con su propia animación al ser derrotado.' },
    { ic: 'a_onepiece',t: '¡Llega Zoro!', p: 'El primer pirata de la Colección de One Piece, ya en su banner de Invocación: puñetazos y un golpe cargado con tajo de viento, efectos animados fotograma a fotograma, camina al ir despacio y tiene su propia caída al ser derrotado.' },
    { ic: 'a_naruto',t: '¡Llega Sakura!', p: 'La primera kunoichi del nuevo comienzo, dibujada en alta resolución: puñetazos y patadas automáticos con sus chispas, estela e impactos, polvo al correr, celebración con estrellas y caída de espaldas al ser derrotada. Todas las cuentas la tienen desde el principio.' },
    { ic: 'i_album', t: 'Empezamos de cero', p: 'Los personajes, enemigos y jefes se están rehaciendo desde cero, con animaciones nuevas. Irán llegando poco a poco.' },
    { ic: 'i_gear', t: 'Escenarios renovados', p: 'Los 6 territorios tienen nuevos edificios, suelos y detalles. Los edificios son sólidos y hay cofres con botín repartidos por el mapa.' },
    { ic: 'k_normal',t: 'Invocación con tickets', p: 'Guarda tus tickets: cada anime tendrá su propio banner en la Invocación cuando lleguen sus personajes.' },
    { ic: 'i_album', t: 'Tu Colección', p: 'Personajes de Común a Único, separados por anime y con filtros por rareza, favoritos y nombre.' },
    { ic: 'i_mission', t: 'Mesa de misiones', p: 'Cada día Shizune te propone misiones de rango D a S basadas en tus territorios, ninjas y jutsus.' },
  ];
  // Desplegable de la barra superior con todas las novedades (la primera, marcada como nueva). El botón lleva un punto
  // mientras haya una novedad que este dispositivo no ha visto (clave con el prefijo antiguo, como el resto del guardado).
  const NEWS_SEEN = 'shinobiSurvivors.newsSeen';
  const newsSeen = () => { try { return localStorage.getItem(NEWS_SEEN) === NEWS[0].t; } catch (e) { return true; } };
  const newsIcon = (n) => (n.img ? `<img class="mic" src="${n.img}" alt="" draggable="false">` : ic(n.ic));
  // (en el móvil, 17-12-2026, revisión del móvil: los desplegables de la barra superior acaban encima del dock, sin meterse
  // por debajo de él; lo que no quepa se desliza dentro. r: el botón que lo abre)
  function dropSobreDock(dd, r) {
    const dk = $('#mainnav');
    if (!LIGERO.matches || !dk || !dk.getClientRects().length) return;
    const top = dk.getBoundingClientRect().top;
    if (top > r.bottom + 120) dd.style.maxHeight = Math.round(top - 6 - (r.bottom + 8)) + 'px';
  }
  function toggleNews(open) {
    const dd = $('#news-drop'), b = $('#tb-news'); if (!dd) return;
    if (open === undefined) open = dd.classList.contains('hidden');
    if (open) {
      toggleDif(false); // (el de la dificultad, cerrado)
      // (solo si cambia: con más de 160 novedades, rehacerla cada vez que se abre costaba lo suyo; la lista vuelve arriba,
      // al final)
      setHTML(dd, `<div class="nd-head">Novedades</div><div class="nd-list">${NEWS.map((n, i) => `<div class="nd-item">${newsIcon(n)}<div><div class="nd-t">${n.t}${i === 0 ? ' <span class="tag new">Nuevo</span>' : ''}</div><p>${n.p}</p></div></div>`).join('')}</div>`);
      // fijo bajo el botón, sin salirse de la pantalla
      const r = b.getBoundingClientRect(), w = Math.min(380, window.innerWidth - 20);
      dd.style.width = w + 'px'; dd.style.top = Math.round(r.bottom + 8) + 'px';
      dd.style.left = Math.round(Math.max(10, Math.min(window.innerWidth - w - 10, r.left + r.width / 2 - w / 2))) + 'px';
      dd.style.maxHeight = Math.round(Math.max(200, Math.min(520, window.innerHeight - r.bottom - 24))) + 'px';
      dropSobreDock(dd, r);
      try { localStorage.setItem(NEWS_SEEN, NEWS[0].t); } catch (e) { /* sin almacenamiento */ }
    }
    dd.classList.toggle('hidden', !open);
    if (open) { const ndl = $('.nd-list', dd); if (ndl && ndl.scrollTop) ndl.scrollTop = 0; }
    b.classList.toggle('on', open); b.setAttribute('aria-expanded', String(open)); b.classList.toggle('unread', !newsSeen());
  }

  // ---------- Dificultad (10-12-2026, a petición, con la captura de otro juego; datos en js/data/dificultad.js) ----------
  // Desplegable de la barra superior, como el de la captura: una fila por dificultad, con su punto de color, su nombre y
  // su multiplicador a la derecha; la elegida, con el borde dorado. Debajo, lo que hace la que tiene el ratón encima (o
  // la elegida). Al tocar una, se elige (para todas las partidas, hasta que se cambie) y se cierra.
  // Con candado (14-12-2026, a petición; ver abre en js/data/dificultad.js): Difícil y Pesadilla, hasta llegar al minuto
  // 30 en la anterior. Cerrada, sale apagada con el candado en vez de su multiplicador; su texto dice cómo se abre, y al
  // tocarla, solo el aviso
  // (en una plantilla, con el minuto y la dificultad en variables: así sale entera en tools/i18n-source.json y se traduce;
  // hasta el 17-12-2026, sumada, salía en tres trozos y se quedaba en español en todos los idiomas)
  const difLockTxt = (DF) => { const min = DF.abre.min, dn = SS.difOf(DF.abre.dif).name; return `Bloqueada: llega al minuto ${min} en una partida en ${dn} para desbloquearla.`; };
  function toggleDif(open) {
    const dd = $('#dif-drop'), b = $('#tb-dif'); if (!dd || !b) return;
    if (open === undefined) open = dd.classList.contains('hidden');
    if (open) {
      toggleNews(false);
      const cur = Save.dif();
      const desc = (id) => { const DF = SS.difOf(id), ok = Save.difOk(id); return `<b style="color:${SS.difTxt(DF)}">${DF.name}</b>${ok ? '' : `<span class="dif-lock">${ic('i_lock')}<span>${difLockTxt(DF)}</span></span>`}${DF.desc}`; };
      dd.innerHTML = `<div class="dd-head">Dificultad</div><div class="dif-list">${SS.DIF_ORDER.map((id) => { const DF = SS.difOf(id), ok = Save.difOk(id); return `<button class="dif-it${id === cur ? ' on' : ''}${ok ? '' : ' lock'}" type="button" role="option" aria-selected="${id === cur}" aria-disabled="${!ok}" data-dif="${id}"><i class="dif-dot" style="--dc:${DF.color}"></i><span>${DF.name}</span>${ok ? `<small>${SS.difMulTxt(DF)}</small>` : ic('i_lock', 'dif-lk')}</button>`; }).join('')}</div><p class="dif-desc">${desc(cur)}</p>`;
      const r = b.getBoundingClientRect(), w = Math.min(300, window.innerWidth - 20);
      dd.style.width = w + 'px'; dd.style.top = Math.round(r.bottom + 8) + 'px';
      dd.style.left = Math.round(Math.max(10, Math.min(window.innerWidth - w - 10, r.left))) + 'px';
      dd.style.maxHeight = Math.round(Math.max(160, window.innerHeight - r.bottom - 16)) + 'px'; // (en pantallas bajas, se desliza)
      dropSobreDock(dd, r);
      const ds = $('.dif-desc', dd);
      $$('.dif-it', dd).forEach((it) => {
        it.onpointerenter = () => setHTML(ds, desc(it.dataset.dif));
        it.onfocus = () => setHTML(ds, desc(it.dataset.dif));
        it.onclick = () => {
          if (!Save.difOk(it.dataset.dif)) { setHTML(ds, desc(it.dataset.dif)); SS.Audio && SS.Audio.sfx('warn'); toast(difLockTxt(SS.difOf(it.dataset.dif)), 2600); return; }
          click(); Save.setDif(it.dataset.dif); toggleDif(false); topbar();
          
        };
      });
      dd.onpointerleave = () => setHTML(ds, desc(Save.dif()));
    }
    dd.classList.toggle('hidden', !open);
    b.classList.toggle('on', open); b.setAttribute('aria-expanded', String(open));
  }

  // ---------- Donaciones ----------
  // Enlace de la página de donaciones. Vacío: el botón da las gracias y avisa de que llegarán pronto.
  const DONATE_URL = '';
  function donate() {
    click();
    if (DONATE_URL) window.open(DONATE_URL, '_blank', 'noopener');
    else toast('¡Gracias por querer apoyar Anime Survivor! Las donaciones llegarán muy pronto.', 3200);
  }

  // ---------- Menú principal ----------
  // Fondo animado de la caja del protagonista (01-12-2026; antes, un pulso del color de su rareza por dentro del borde),
  // solo aquí (la Colección no lo lleva), del color de su rareza (estilos en «Fondo animado del protagonista», en
  // css/style.css): un aura que respira detrás de él, un óvalo de luz a sus pies del que salen ondas y chispas de
  // píxeles que suben. Más chispas cuanto más rara: 6 en Común y 2 más por rareza (14 en Único). Las chispas salen
  // repartidas a lo ancho y cada una a su ritmo (posiciones fijas, sin azar: la caja se ve igual cada vez). (Ese mismo
  // día llevó también rayos que giraban detrás; al usuario no le gustaron y se quitaron)
  const heroFx = (r) => '<div class="hc-fx" aria-hidden="true"><i class="hc-aura"></i><i class="hc-floor"></i><i class="hc-ring"></i><i class="hc-ring r2"></i>'
    + Array.from({ length: 6 + r * 2 }, (_, i) => {
      const x = 10 + ((i * 0.618034) % 1) * 80, d = 3.4 + ((i * 7) % 5) * 0.45, dl = -((i * 1.37) % d), dx = ((i * 5) % 9) - 4;
      return `<i class="hc-sp${i % 3 ? '' : ' b'}" style="--x:${x.toFixed(1)}%;--d:${d.toFixed(2)}s;--dl:${dl.toFixed(2)}s;--dx:${dx * 3}px"></i>`;
    }).join('') + '</div>';
  // las clases de las recompensas de Maestría del personaje id que se ven en su marco (10-12-2026): mae-marco (el Marco
  // de maestría, dorado) y mae-aura (el Aura de maestro: el fondo animado del inicio, en dorado), con un espacio delante
  const maeCls = (id) => { const p = Save.maestria(id).pts; return (SS.maeHas(p, 'marco') ? ' mae-marco' : '') + (SS.maeHas(p, 'aura') ? ' mae-aura' : ''); };
  // EL GRUPO (18-12-2026, Sergio, con una imagen de referencia «solo como referencia organizativa y como idea, nunca
  // como referencia visual»: «Nuestro personaje elegido aparecerá en la baldosa izquierda y tendrá protagonismo. A la
  // derecha aparecerán 4 baldosas extra con un + para invitar amigos al grupo/lobby. Cuando se unan aparecerán con el
  // personaje que tengan seleccionado en ese momento para la partida… Las baldosas de amigos aparecerán apagadas, ya que
  // todavía no está implementada la función de jugar con amigos»). Y luego, con la misma imagen: «Quiero que
  // estéticamente se parezca más a la foto. Lo que quiero que se parezca: baldosas del suelo, personajes sin recuadro
  // encima de las baldosas, geometría de las baldosas. Lo que no: diseño de la imagen, personajes de la imagen. Quiero que
  // el resultado mantenga el estilo pixel glass». Así que las baldosas son del suelo: hexágonos de cristal en perspectiva
  // (js/pixelglass.js, hexFx; su cristal, heroGlass), con los personajes de pie encima, sin recuadro. El protagonista, en
  // la suya, grande (en su tarjeta, que ya no se ve: es su sitio); a su derecha, #lobby: tres baldosas en una fila (desde
  // el 19-12-2026, a petición: «Las baldosas de grupo ahora serán solo 3. Y estarán todas en línea»; eran cuatro en
  // panal, dos detrás y dos delante) (en escritorio, fuera de la columna, placeLobby; en el móvil en horizontal, entre la
  // tarjeta y los récords; css/glass.css, «EL GRUPO»).
  //  - Vacía (.off): apagada, de cristal oscuro y sin color, con un + de cristal encima; al tocarla, el aviso de que jugar
  //    con amigos llegará pronto. (Desde el 18-12-2026, a petición: «deja que al pasar el ratón por encima se iluminen las
  //    baldosas y que puedan pulsarse normalmente. Aunque al hacerlo diga que todavía no se puede»: se encienden al pasar
  //    el ratón y se pulsan como un botón más, todas, también las de los amigos que hay; css/pixelglass.css)
  //  - Con alguien (.on): su personaje, de pie en ella, con el aura, el charco, las ondas y las chispas del color de su
  //    rareza (como el protagonista) y, encima de su cabeza, su nombre y su rareza.
  // Quién hay en cada baldosa: lobbyMembers ([{ name, char }], null si está libre): 0, 1 y 2, de izquierda a derecha.
  // Hasta que se pueda jugar con amigos, nadie, salvo con el enlace de prueba ?grupo, que pone dos para ver cómo quedan
  // (no se guarda nada)
  const LOBBY_N = 3;
  const LOBBY_TIP = 'Invitar a un amigo (próximamente)';
  // (el haz de luz verde que sube de la baldosa al pasar el ratón por encima, 18-12-2026, a petición: .lb-haz; se dibuja
  // en js/pixelglass.js, hazFx, y se enciende en css/pixelglass.css. Solo donde hay ratón: en táctil no se pone)
  const HAZ = window.matchMedia && matchMedia('(hover: hover)').matches ? '<span class="lb-haz" aria-hidden="true"></span>' : '';
  // (con ?grupo=4, las cuatro llenas: 18-12-2026, a petición, «Dame una vista previa como si hubiera 4 personas unidas a
  // mi grupo»; ?grupo=1, =2 o =3, esas; ?grupo solo, las dos de siempre. Desde el 19-12-2026, con tres baldosas en una
  // fila, de izquierda a derecha: ?grupo=3, las tres llenas, y ?grupo=4 también; el cuarto de LOBBY_PRUEBA no sale)
  // (y, desde el 19-12-2026, para ver cómo queda la tarjeta del perfil de un amigo al tocar su nombre, unos datos
  // inventados, siempre los mismos: lobbyDemo. Solo en esta prueba: no hay amigos de verdad todavía)
  const LOBBY_PRUEBA = [
    { name: 'Shinobi_77', char: 'kakashi', demo: { favs: ['kakashi', 'itachi', 'minato'], marco: 'marea', fondo: 'islas-del-viento', banner: 'shuriken', titulo: 'superviviente-novato', h: 9.4, run: ['kakashi', 1694, 3120, 52, 'dificil', 15] } },
    { name: 'SaiyanZ', char: 'goku', demo: { favs: ['goku', 'vegeta', 'gohan'], marco: 'solar', fondo: 'dragon-celestial', banner: 'esfera-solar', titulo: 'elegido', h: 31.7, run: ['goku', 2240, 6011, 77, 'pesadilla', 127] } },
    { name: 'Gojo_Fan', char: 'gojo', demo: { favs: ['gojo', 'sukuna'], marco: 'glaciar', fondo: 'gruta-de-amatista', banner: 'galaxia', titulo: 'aspirante', h: 4.2, run: ['gojo', 1105, 1874, 38, 'normal'] } },
    { name: 'Mugiwara', char: 'luffy', demo: { favs: ['luffy', 'zoro', 'sanji'], marco: 'koi', fondo: 'reino-sumergido', banner: 'sombrero-de-paja', titulo: 'superviviente-novato', h: 15.9, run: ['luffy', 1930, 4402, 64, 'normal', 63] } },
  ];
  function lobbyDemo(m) {
    const D0 = m.demo || {}, favs = (D0.favs || [m.char]).filter((id) => SS.CHARS[id]), chars = {};
    for (const id of [m.char, ...favs]) if (SS.CHARS[id]) chars[id] = { owned: true };
    const R = D0.run, run = R && SS.CHARS[R[0]] ? Object.assign({ at: 0, char: R[0], time: R[1], kills: R[2], lvl: R[3], win: R[1] >= 1800, dif: R[4] }, R[5] !== undefined ? { bo: R[5], bl: 0 } : null) : null;
    // (los títulos de hazañas piden lo que dicen: el de SaiyanZ, sus 7 bolas, las de su partida)
    return { name: m.name, selected: m.char, chars, maestria: {}, stats: { playTime: Math.round((D0.h || 0) * 3600) }, runs: run ? [run] : [],
      perfil: { foto: m.char, marco: D0.marco, fondo: D0.fondo, banner: D0.banner, titulo: D0.titulo || null, favs: [favs[0] || null, favs[1] || null, favs[2] || null] } };
  }
  const LOBBY_ORDEN = { 1: [0], 2: [0, 1], 3: [0, 1, 2] };
  let lobbyMembers = (() => {
    const m = /[?#&]grupo\b(?:=(\d))?/i.exec((location.search || '') + (location.hash || ''));
    if (!m) return [];
    const n = Math.max(1, Math.min(LOBBY_N, +(m[1] || 2))), list = Array(LOBBY_N).fill(null);
    for (const i of LOBBY_ORDEN[n]) list[i] = LOBBY_PRUEBA[i];
    return list;
  })();
  // (la dificultad escogida, en #lobby[data-dif]: el haz de luz de las baldosas, de su color; al cambiarla, se vuelven a
  // pintar. Desde Dock: al construirlo y en setDif)
  function lobbyDif(id) {
    const lb = $('#lobby'); if (!lb || lb.dataset.dif === id) return;
    lb.dataset.dif = id;
    if (SS.PG && SS.PG.hazDraw) for (const f of $$('#lobby .lb-haz')) if (f._pgKey) SS.PG.hazDraw(f);
  }
  UI.lobby = (list) => { lobbyMembers = Array.isArray(list) ? list.slice(0, LOBBY_N) : []; renderLobby(); };
  function renderLobby() {
    const lb = $('#lobby'); if (!lb) return;
    const list = Array.from({ length: LOBBY_N }, (_, i) => { const m = lobbyMembers[i]; return m && SS.CHARS[m.char] ? m : null; });
    const key = JSON.stringify(list);
    if (lb.dataset.key === key) return;
    lb.dataset.key = key;
    // (de izquierda a derecha; ls: su sitio en la fila)
    lb.innerHTML = list.map((m, i) => {
      if (!m) return `<div class="lb-slot off ls${i}"><button class="lb-tile off" type="button" data-slot="${i}" title="${LOBBY_TIP}" aria-label="${LOBBY_TIP}"><span class="hx" aria-hidden="true"></span>${HAZ}</button></div>`;
      const ch = SS.CHARS[m.char];
      return `<div class="lb-slot on ls${i}"><button class="lb-tile on rar${ch.rarity}" type="button" data-slot="${i}" aria-label="${escN(m.name)}"><span class="hx" aria-hidden="true"></span>${heroFx(ch.rarity)}${HAZ}${showArt(m.char, 'lb-art', 'idle')}`
        + `<span class="lb-tag" data-quien="${escN(m.name)}" title="Ver su tarjeta de perfil"><span class="lb-nm">${escN(m.name)}</span><span class="rtext rar${ch.rarity}">${ch.short}</span></span></button></div>`;
    }).join('');
    if (SS.PG) {
      for (const f of $$('#lobby .hx')) if (SS.PG.hexFx) SS.PG.hexFx(f);
      for (const f of $$('#lobby .hc-fx')) if (SS.PG.heroFx) SS.PG.heroFx(f);
      if (HAZ) for (const f of $$('#lobby .lb-haz')) if (SS.PG.hazFx) SS.PG.hazFx(f);
    }
  }
  function renderMenu() {
    const d = D(), ch = SS.CHARS[d.selected];
    topbar();
    // protagonista: marco grande con su animación y una placa de cristal con su nombre y rareza (solo se rehace si
    // cambia: con una pantalla abierta el menú se redibuja a menudo, y así su animación no vuelve a empezar). (Sin
    // personaje, vacío: la placa «Sin personajes · Próximamente» se quitó el 02-12-2026)
    // (con sus recompensas de Maestría, 10-12-2026: el Título de maestro junto a la rareza, el Marco de maestría, dorado,
    // y el Aura de maestro, el fondo animado en dorado y con más chispas; ver maeCls)
    const hc = $('#hero-card'), mt = ch ? SS.maeTier(Save.maestria(d.selected).pts) : 0, hk = ch ? d.selected + '|' + mt : '-';
    if (hc.dataset.key !== hk) {
      hc.dataset.key = hk;
      const tit = mt >= 2 ? `<span class="mae-tit">${ic('m_titulo')}Maestro</span>` : '';
      hc.innerHTML = ch
        ? `<div class="frame rar${ch.rarity}${maeCls(d.selected)}"><span class="hx" aria-hidden="true"></span>${heroFx(mt >= 4 ? 5 : ch.rarity)}${showArt(d.selected, '', animCycle(d.selected), false, 'idle')}</div><div class="plate glass"><div class="nm" data-txt="${ch.short}">${ch.short}</div><div class="el"><span class="rtext rar${ch.rarity}">${RN(ch.rarity).name}</span>${tit}</div></div>`
        : '';
      // (Pixel Glass: el aura, el charco y las ondas, de píxeles, y su baldosa del suelo, .hx (18-12-2026); js/pixelglass.js)
      if (ch && SS.PG && SS.PG.heroFx) { SS.PG.heroFx(hc.querySelector('.hc-fx')); SS.PG.hexFx(hc.querySelector('.hx')); }
    }
    hc.onclick = () => goScreen('collection');
    renderLobby(); // (las baldosas del grupo, a su derecha: 18-12-2026)
    // récords de la cuenta, bajo el protagonista: las partidas jugadas, el mayor tiempo aguantado en una partida, el
    // nivel más alto alcanzado en una y los enemigos derrotados desde que empezó a jugar (los normales, los jefes y los
    // jefes de las grietas). Salen de d.stats, que suma cada partida al terminar (también al abandonarla). Al tocarlo,
    // abre Récords
    const st = d.stats, played = st.runs > 0 || d.runs.length > 0;
    const runs = Math.max(st.runs || 0, d.runs.length);
    const bestTime = st.bestTime || 0;
    const bestLvl = Math.max(st.bestLevel || 0, ...d.runs.map((r) => r.lvl || 0));
    const kills = (st.kills || 0) + (st.bossKills || 0) + (st.riftWins || 0);
    // (desde el 14-12-2026, a petición, «en una línea», con una imagen de referencia solo para cómo se ordena: sin
    // título, cuatro casillas en fila (Partidas, Mejor tiempo, Mejor nivel y Derrotados), cada una con su nombre arriba,
    // con su icono, y la cifra debajo. Del 08 al 13-12-2026 (estilo glass), el título «Tus récords» con una flecha y
    // tres casillas: el icono, la cifra y el nombre debajo; antes, una fila por récord con los iconos pixel art)
    // Sin iconos (14-12-2026, a petición: «lo quiero sin iconos»; hasta entonces, delante de cada nombre, en las
    // ventanas anchas)
    // [nombre, cifra, nombre corto (en casillas estrechas: .s-short), lo que dice al pasar el ratón]
    setHTML($('#hero-stats'), '<div class="st-grid">' + [
      ['Partidas', fmt(runs)],
      ['Mejor tiempo', played ? clock(bestTime) : '—', 'Tiempo'],
      ['Mejor nivel', played && bestLvl ? bestLvl : '—', 'Nivel'],
      ['Derrotados', fmt(kills), '', 'Enemigos derrotados'],
    ].map(([t, v, sh, tip]) => `<div class="st" title="${tip || t}"><span class="st-l"><span class="st-t">${sh ? `<span class="opt-l">${t}</span><span class="opt-s">${sh}</span>` : t}</span></span><b data-txt="${v}">${v}</b></div>`).join('') + '</div>');
    $('#hero-stats').onclick = () => { click(); goScreen('records'); };
    const col = Save.collection();
    const pm = Save.pendingMissions() + Save.pendingAch();
    const keysTotal = SS.KEYS.reduce((s, K) => s + Save.keyCount(K.id), 0);
    // el menú: el dock de iconos de abajo (estilo glass, 08-12-2026; ver Dock, aquí debajo). Hasta el 18-12-2026, Jugar
    // en el centro; desde entonces, fuera del dock, en su botón «Comenzar partida» (#play-go, abajo a la derecha). Cada
    // opción con su nombre y lo de siempre debajo (en la burbuja que sale al pasar el ratón) y, en Misiones, un aviso con
    // lo que hay por cobrar. (La Tienda llevaba otro con las llaves que tienes: se quitó la noche del 08-12-2026, a
    // petición; las llaves siguen en su burbuja y en la barra superior.) (Hasta el 08-12-2026, el menú de la izquierda, con
    // los iconos ilustrados de assets/ui/menu/<clave>.png: la hoja de entonces, en _retirado/pixel-art-antes-de-glass/)
    const items = [
      ['collection', 'Colección', `${col.chars} / ${col.total} personajes · ${col.pct}% completada`],
      ['train', 'Entrenamiento', 'Habilidades y mejoras de tu personaje'],
      ['shop', 'Tienda', keysTotal === 1 ? '¡1 llave disponible!' : keysTotal ? '¡' + keysTotal + ' llaves disponibles!' : 'Cajas de personajes y llaves'],
      ['missions', 'Misiones', 'Mesa de misiones y logros', pm],
      ['records', 'Ranking', 'Rankings de partidas'],
      // (el último, Perfil desde el 14-12-2026, a petición: «el último icono que aparece es el de ajustes. Este dejará de
      // aparecer y aparecerá en su lugar este nuevo icono. Este icono abrirá la página de perfil». Ajustes se abre desde
      // su píldora de la barra superior, #tb-set)
      ['perfil', 'Perfil', 'Foto, marco, título, fondo y favoritos'],
    ];
    // con una pantalla abierta (o a pantalla completa), su opción queda marcada (la de la primera, si se abrió otra desde
    // ella; al volver a tocarla, se cierra: goScreen); sin ninguna, ninguna
    Dock.set(items, dockKey());
    toggleNews(false);
    fitHero();
  }
  // la opción del dock que va marcada: la pantalla abierta (la primera, si desde ella se abrió otra); en el inicio, ninguna
  // (hasta el 18-12-2026, Jugar, que iba en el dock)
  const dockKey = () => (curScreen ? (stack.length ? stack[0][0] : curScreen) : null);

  // ---------- Dock (estilo glass, 08-12-2026) ----------
  // El menú principal, como el del vídeo de referencia: una barra de cristal (desenfoca lo de detrás) con los iconos de
  // cada opción (los ilustrados de Sergio desde el 13-12-2026: dkIc; antes, de línea) y un círculo que flota sobre ella, metido en una muesca curva que la barra le abre en su
  // borde de arriba, con el icono de su opción dentro y de su color (naranja en Jugar y verde azulado en las demás,
  // desde la noche del 08-12-2026: orbSet).
  //  - El círculo va al icono que SE PULSA (13-12-2026, a petición: «ya no hará su animación al pasar el ratón por
  //    encima. Sólo la hará al pulsar el icono»): al pulsar, círculo y muesca se deslizan hasta él; al pasar el ratón
  //    (o el foco del teclado) solo sale la burbuja con su nombre y el icono se ilumina. Está siempre en la opción
  //    marcada (la pantalla abierta o, en el inicio, Jugar). (Del 08-12 al 13-12-2026 seguía al ratón: al pasar por un
  //    icono iba a él y, al salir del dock, volvía a la marcada)
  //  - El movimiento es un muelle (tick, en cada fotograma mientras se mueve): el sitio va hacia el icono con algo de
  //    inercia y, si en medio del camino cambia de icono (otro que se pulsa enseguida), sigue desde donde está, sin
  //    saltos. El tamaño del círculo depende de lo rápido que va: al arrancar encoge y se hunde en la barra (la muesca,
  //    igual de honda), y al frenar vuelve a crecer con un pequeño rebote (su propio muelle, más blando), como una
  //    gota, como en el vídeo. Su icono se apaga mientras viaja y sale el del nuevo al llegar, creciendo; el icono de la
  //    barra que tiene el círculo encima baja y se va, y reaparece cuando el círculo se aleja.
  //  - La forma (borde redondeado, muesca con sus hombros) es un trazado de SVG que se calcula en cada fotograma
  //    (shape): la muesca es un círculo concéntrico con el del icono (así deja siempre el mismo hueco a su alrededor),
  //    unido al borde por dos curvas de radio fijo. La misma forma recorta la capa desenfocada (clip-path).
  //  - Sin opción marcada (una pantalla que no está en el dock), el círculo se hunde y la muesca se cierra.
  //  - Con ratón, cada icono se tiñe al pasar y sale encima una burbuja con su nombre y lo que hay; en pantallas
  //    táctiles, el nombre va siempre bajo cada icono.
  // (Hasta esa noche, el círculo solo se movía al tocar, con una animación de duración fija)
  // Desde el 18-12-2026, a petición («El dock ahora estará abajo a la izquierda de la pantalla. El botón de jugar
  // desaparecerá del dock. Con lo cual el dock se cierra en una burbuja perfecta. Las esquinas del dock son un poco menos
  // redondeadas»): el dock, abajo a la izquierda, sin Jugar y sin círculo ni muesca: una burbuja cerrada (target, siempre
  // null; lo de arriba, el círculo y su muelle, se queda por si vuelve, pero no sale). La opción abierta se marca con su
  // icono encendido (.on, en css/glass.css). Jugar pasa a su botón, abajo a la derecha (#play-go: playBuild, aquí
  // debajo), con el dibujo y el color de la dificultad y sus animaciones (playFx).
  // Las medidas (alto, círculo) las pone css/glass.css (--dock-h, --dock-orb); aquí se leen al cambiar de tamaño.
  const Dock = (() => {
    let el = null, pb = null, items = [], built = false;
    let G = null; // medidas: W, H, R (esquinas), r (radio del círculo), gap, s (curvas de los hombros), depth, iw (de icono a icono)
    let sel = null; // la opción marcada: el círculo va a ella
    // x: dónde está (el centro de la muesca) y v, a qué velocidad; k: el tamaño del círculo (0, nada; 1, entero) y kv;
    // d: lo honda que es la muesca (0, cerrada; 1, entera) y dv; op: lo que se ve el icono de dentro del círculo
    const st = { x: 0, v: 0, k: 0, kv: 0, d: 0, dv: 0, op: 0 };
    let raf = 0, last = 0, orbIcon = null, cx = {}; // cx: el centro de cada icono
    const WX = 13, ZX = 0.8; // muelle del sitio: rigidez (rad/s) y amortiguación (algo menos de 1: se pasa un pelo y vuelve)
    const WK = 17, ZK = 0.34; // muelle del tamaño: más blando, así al frenar rebota (crece algo más y vuelve)
    const WD = 14, ZD = 1; // muelle de la muesca, al salir o esconderse: sin rebote
    const target = () => null; // (el círculo ya no sale: ver arriba. Hasta el 18-12-2026, sel)
    // el dibujo de cada opción: los iconos ilustrados de Sergio (13-12-2026, a petición: «cambia iconos de la barra del
    // menú principal por esos nuevos iconos»; de tools/pack-dock.py, en assets/ui/dock/<clave>.png), en la barra y
    // dentro del círculo. Solo cambia el dibujo: la animación es la de siempre. (Hasta entonces, los iconos de línea de
    // SVG, gi(clave): siguen en GI_PATHS, que los usan otras partes)
    // El de Jugar, del color de la dificultad elegida (14-12-2026, a petición: «el botón de jugar cambiará de color
    // según la dificultad escogida al color de dicha dificultad»): play.png, el naranja de siempre, en Difícil;
    // play-normal.png, verde, y play-pesadilla.png, rojo ennegrecido (los tres, de tools/pack-dock.py). El círculo que
    // lo lleva, su brillo y la luz al pasar el ratón, del mismo color (#mainnav[data-dif], en css/glass.css)
    let dif = 'normal';
    const playSrc = (id) => `assets/ui/dock/play${id === 'dificil' ? '' : '-' + id}.png`;
    const dkIc = (k) => `<img class="dk-pic dk-pic-${k}" src="${k === 'play' ? playSrc(dif) : `assets/ui/dock/${k}.png`}" alt="" draggable="false" decoding="async">`;
    // la dificultad elegida (al arrancar y al cambiarla; topbar): el dibujo de Jugar, en la barra y en el círculo
    function setDif(id) {
      if (!(SS.DIFICULTADES && SS.DIFICULTADES[id])) id = 'normal';
      if (id === dif && (!el || el.dataset.dif === id)) return;
      dif = id;
      if (!el) return;
      el.dataset.dif = id;
      if (pb) pb.dataset.dif = id;
      lobbyDif(id);
      for (const im of document.querySelectorAll('#mainnav img.dk-pic-play')) im.src = playSrc(id);
      playArt();
      playFx.fit(); playFx.kick();
    }
    // Las brasas, chispas y rayos del botón Jugar (#play-go; 18-12-2026, a petición, con su nuevo diseño: «Dificultad
    // Difícil * Animación: Iluminación pulso/respiración, y salen partículas naranjas del botón […] Dificultad Pesadilla
    // * Animación: Iluminación pulso/respiración, botón tiembla, salen chispas, rayos y partículas de color rojo
    // ennegrecido […] Nota: En todas ellas también se resalta el botón al pasar el ratón por encima»). La luz y el pulso,
    // en css/glass.css; aquí, un lienzo de píxeles como los de Pixel Glass (P px de pantalla cada uno), detrás del botón y
    // más grande que él (canvas.pgo-fx; css/glass.css solo lo enseña en Difícil y Pesadilla):
    //  - Difícil: brasas naranjas que salen de su canto (de arriba, de las puntas y de los lados; las de abajo no se
    //    verían, detrás del botón) y suben meciéndose y se apagan, del amarillo al pardo;
    //  - Pesadilla: brasas de rojo ennegrecido, y algo de ceniza casi negra; cada poco, un rayo que salta del canto hacia
    //    fuera, o uno que lo recorre pegado a él, y suelta chispas, que caen; y el botón tiembla siempre un poco, y más con
    //    cada rayo (con translate en .pgo-in, que se suma a su pulso).
    // Al pasar el ratón por encima (o con el foco del teclado), el doble. A 30 imágenes por segundo, y solo mientras se ve
    // (no en la partida ni con la pestaña escondida) y sin «reducir movimiento». (Los rayos y las chispas vienen de los
    // del botón Jugar del dock, en Pesadilla, del 14-12-2026, que se fue del dock el 18-12-2026)
    const playFx = (() => {
      const P = 3, FPS = 30;
      // (los colores: las brasas, de la más viva a la que se apaga; C, los rayos y las chispas de Pesadilla, rojo vivo
      // al saltar, como los de su diseño rojo de «Comenzar partida», que se ennegrece al apagarse)
      const BRASA = { dificil: ['#fff2b0', '#ffd24a', '#ff9a1a', '#d65a00', '#7a2a00'], pesadilla: ['#ffb4a6', '#ff4a3a', '#d0182a', '#8a0c18', '#48070f'] };
      const CENIZA = ['#4a0910', '#2a0408', '#1d0306', '#0b0102'];
      const C = ['#ffd0c4', '#ff4a3a', '#e0182a', '#a80c1a', '#700812', '#48070f', '#1d0306', '#0b0102'];
      let raf = 0, last = 0, acc = 0, t = 0, S = null, vis = false, io = null, hov = false, fr = 0;
      const rnd = (a, b) => a + Math.random() * (b - a);
      const quieto = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
      const activo = () => pb && pb._fx && (dif === 'dificil' || dif === 'pesadilla') && vis && !document.hidden && !quieto();
      // el lienzo, a la medida del botón (W x H px; en píxeles del lienzo, w x h, desde x0, y0): mucho sitio por arriba,
      // por donde suben las brasas, algo a los lados y poco por abajo. Su canto: el del diseño, con las puntas cortadas
      // en diagonal (c, el 26 % del alto), en tramos con su normal hacia fuera y lo que pesa cada uno
      function fit() {
        const cv = pb && pb._fx, W = pb ? pb.offsetWidth : 0, H = pb ? pb.offsetHeight : 0;
        if (!cv || !W || !H) { S = null; return null; }
        const mx = Math.ceil((H * 0.9) / P), mt = Math.ceil((H * 1.4) / P), mb = Math.ceil((H * 0.45) / P);
        const w = W / P, h = H / P, nw = Math.ceil(w) + 2 * mx, nh = Math.ceil(h) + mt + mb;
        if (cv.width !== nw || cv.height !== nh) { cv.width = nw; cv.height = nh; }
        cv.style.width = nw * P + 'px'; cv.style.height = nh * P + 'px'; cv.style.left = -mx * P + 'px'; cv.style.top = -mt * P + 'px';
        const x0 = mx, y0 = mt, c = h * 0.26, d = Math.SQRT1_2;
        // [x1, y1, x2, y2, nx, ny, peso de las brasas, peso de los rayos]
        const seg = [
          [x0 + c, y0, x0 + w - c, y0, 0, -1, 3, 3],
          [x0, y0 + c, x0 + c, y0, -d, -d, 1.6, 1.4], [x0 + w - c, y0, x0 + w, y0 + c, d, -d, 1.6, 1.4],
          [x0, y0 + c, x0, y0 + h - c, -1, 0, 1, 1.2], [x0 + w, y0 + c, x0 + w, y0 + h - c, 1, 0, 1, 1.2],
          [x0, y0 + h - c, x0 + c, y0 + h, -d, d, 0, 0.5], [x0 + w, y0 + h - c, x0 + w - c, y0 + h, d, d, 0, 0.5],
          [x0 + c, y0 + h, x0 + w - c, y0 + h, 0, 1, 0, 0.4],
        ].map((s) => { const L = Math.hypot(s[2] - s[0], s[3] - s[1]); return { s, wb: L * s[6], wr: L * s[7] }; });
        S = { nw, nh, x0, y0, w, h, k: H / 82, seg, tb: seg.reduce((a, q) => a + q.wb, 0), tr: seg.reduce((a, q) => a + q.wr, 0),
          br: [], bolts: [], sp: [], nb: t + rnd(0.3, 0.8), nbr: 0, nsp: 0, sx: 0, sy: 0 };
        return S;
      }
      // un sitio del canto, al azar según lo que pesa cada tramo (para las brasas, b; para los rayos, r)
      function borde(q) {
        let r = Math.random() * (q === 'b' ? S.tb : S.tr);
        for (const g of S.seg) { r -= q === 'b' ? g.wb : g.wr; if (r <= 0) { const u = Math.random(), s = g.s; return { x: s[0] + (s[2] - s[0]) * u, y: s[1] + (s[3] - s[1]) * u, nx: s[4], ny: s[5], tx: s[2] - s[0], ty: s[3] - s[1] }; } }
        const s = S.seg[0].s; return { x: (s[0] + s[2]) / 2, y: s[1], nx: 0, ny: -1, tx: 1, ty: 0 };
      }
      // una brasa (las velocidades, en px de pantalla por segundo; aquí, en píxeles del lienzo)
      function brasa(cen) {
        if (S.br.length > 160) return;
        const b = borde('b'), out = rnd(3, 12), sube = cen ? rnd(10, 22) : rnd(18, 44);
        S.br.push({ x: b.x + b.nx * 0.6, y: b.y + b.ny * 0.6, vx: (b.nx * out + rnd(-5, 5)) / P, vy: (b.ny * out - sube) / P, t: 0,
          life: cen ? rnd(1.2, 2.2) : rnd(0.8, 1.8), ph: rnd(0, 6.3), fq: rnd(2, 4.5), am: rnd(2, 7) / P, big: !cen && Math.random() < 0.22, cen });
      }
      function chispa(x, y, a, v) {
        if (S.sp.length > 120) return;
        S.sp.push({ x, y, vx: (Math.cos(a) * v) / P, vy: (Math.sin(a) * v - rnd(4, 12)) / P, t: 0, life: rnd(0.25, 0.6), hot: Math.random() < 0.35 });
      }
      // los puntos de un rayo (en píxeles del lienzo), nuevos cada vez que tiembla: hacia fuera desde el canto, en zigzag,
      // o pegado a él, a lo largo
      function path(b) {
        const pts = [];
        if (b.kind === 'out') {
          const st = Math.max(3, Math.round(b.len / 2.2));
          let a = b.a;
          for (let i = 0; i <= st; i++) {
            if (i) a += rnd(-0.22, 0.22);
            const r = 0.6 + (b.len * i) / st, j = i && i < st ? rnd(-1.2, 1.2) : 0;
            pts.push([b.x + Math.cos(a) * r - Math.sin(a) * j, b.y + Math.sin(a) * r + Math.cos(a) * j]);
          }
        } else {
          const st = Math.max(4, Math.round(b.len / 2));
          for (let i = 0; i <= st; i++) { const s = (b.len * i) / st, o = 1 + (i && i < st ? rnd(-0.6, 1.4) : 0.2); pts.push([b.x + b.tx * s + b.nx * o, b.y + b.ty * s + b.ny * o]); }
        }
        const br = [];
        if (b.br && pts.length > 3) {
          const m = pts[Math.floor(pts.length / 2)], a = b.a + b.br, l = b.len * 0.45, st = Math.max(2, Math.round(l / 2.2));
          br.push(m); for (let i = 1; i <= st; i++) br.push([m[0] + Math.cos(a) * ((l * i) / st) + rnd(-0.8, 0.8), m[1] + Math.sin(a) * ((l * i) / st) + rnd(-0.8, 0.8)]);
        }
        b.pts = pts; b.brp = br;
      }
      function rayo() {
        const e = borde('r'), b = { t: 0, life: rnd(0.28, 0.45), j: 0, br: 0, x: e.x, y: e.y, nx: e.nx, ny: e.ny };
        if (Math.random() < 0.7) {
          b.kind = 'out'; b.a = Math.atan2(e.ny, e.nx) + rnd(-0.55, 0.55); b.len = S.h * rnd(0.6, 1.15);
          b.br = Math.random() < 0.55 ? rnd(0.45, 0.9) * (Math.random() < 0.5 ? -1 : 1) : 0;
        } else {
          const L = Math.hypot(e.tx, e.ty) || 1, sg = Math.random() < 0.5 ? -1 : 1;
          b.kind = 'arc'; b.tx = (e.tx / L) * sg; b.ty = (e.ty / L) * sg; b.a = Math.atan2(e.ny, e.nx); b.len = S.h * rnd(0.35, 0.8);
        }
        path(b); S.bolts.push(b);
        // (chispas, donde acaba)
        const f = b.pts[b.pts.length - 1], n = b.kind === 'out' ? 4 + Math.floor(Math.random() * 5) : 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) chispa(f[0], f[1], b.a + rnd(-1, 1), rnd(14, 34));
      }
      function step(dt) {
        const pes = dif === 'pesadilla', m = (hov ? 2 : 1) * Math.max(0.55, S.k);
        // las brasas: unas 30 por segundo en Difícil y 24 en Pesadilla (con un 30 % de ceniza), en el botón grande
        S.nbr -= dt;
        while (S.nbr <= 0) { S.nbr += (1 / ((pes ? 24 : 30) * m)) * rnd(0.5, 1.5); brasa(pes && Math.random() < 0.3); }
        for (const p of S.br) {
          p.t += dt; p.vy -= (6 / P) * dt; p.vx *= 1 - 0.9 * dt;
          p.x += (p.vx + Math.cos(p.t * p.fq + p.ph) * p.am) * dt; p.y += p.vy * dt;
        }
        S.br = S.br.filter((p) => p.t < p.life && p.y > -2 && p.x > -2 && p.x < S.nw + 2);
        if (pes) {
          // los rayos: el siguiente, cada 0,2 a 0,75 s (con el ratón encima, la mitad; a veces dos casi a la vez)
          if (t >= S.nb) { rayo(); S.nb = t + (Math.random() < 0.25 ? 0.08 : rnd(0.2, 0.75) / (hov ? 2 : 1)); }
          for (const b of S.bolts) { b.t += dt; b.j += dt; if (b.j > 0.066) { b.j = 0; path(b); } }
          S.bolts = S.bolts.filter((b) => b.t < b.life);
          // las chispas sueltas, del canto (unas 7 por segundo)
          S.nsp -= dt;
          while (S.nsp <= 0) { S.nsp += (1 / (7 * m)) * rnd(0.5, 1.5); const e = borde('r'); chispa(e.x, e.y, Math.atan2(e.ny, e.nx) + rnd(-0.6, 0.6), rnd(10, 26)); }
          // (frenan pronto y caen: 60 px/s² de pantalla)
          for (const p of S.sp) { p.t += dt; p.vy += (60 / P) * dt; p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; p.px = p.x; p.py = p.y; p.x += p.vx * dt; p.y += p.vy * dt; }
          S.sp = S.sp.filter((p) => p.t < p.life && p.x > 0 && p.y > 0 && p.x < S.nw && p.y < S.nh);
        }
      }
      // una línea de píxeles (Bresenham) en el conjunto
      function line(set, x0, y0, x1, y1) {
        const n = S.nw, nh = S.nh;
        x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
        const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let e = dx + dy;
        for (;;) {
          if (x0 >= 0 && y0 >= 0 && x0 < n && y0 < nh) set.add(y0 * n + x0);
          if (x0 === x1 && y0 === y1) break;
          const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
        }
      }
      function draw() {
        const g = pb._fx.getContext('2d'), n = S.nw, nh = S.nh, px = (set) => { for (const q of set) { const x = q % n; g.fillRect(x, (q - x) / n, 1, 1); } };
        g.clearRect(0, 0, n, nh);
        // las brasas: del color vivo al apagado según se gastan, y se desvanecen al final; las grandes, 2 x 2 al salir, y
        // las vivas con un poco de brillo alrededor. La ceniza, oscura
        const pal = BRASA[dif] || BRASA.dificil;
        for (const p of S.br) {
          const k = p.t / p.life, x = Math.round(p.x), y = Math.round(p.y);
          g.globalAlpha = k > 0.7 ? Math.max(0, (1 - k) / 0.3) : 1;
          if (p.cen) { g.fillStyle = CENIZA[Math.min(3, Math.floor(k * 4))]; g.fillRect(x, y, 1, 1); continue; }
          const ci = Math.min(4, Math.floor(k * 5));
          if (ci < 2) { const a = g.globalAlpha; g.globalAlpha = a * 0.35; g.fillStyle = pal[2]; g.fillRect(x - 1, y, p.big ? 4 : 3, p.big ? 2 : 1); g.fillRect(x, y - 1, p.big ? 2 : 1, p.big ? 4 : 3); g.globalAlpha = a; }
          g.fillStyle = pal[ci];
          if (p.big && k < 0.45) g.fillRect(x, y, 2, 2); else g.fillRect(x, y, 1, 1);
        }
        g.globalAlpha = 1;
        if (dif !== 'pesadilla') return;
        // el canto, chisporroteando: unos pocos píxeles sueltos, distintos en cada imagen
        g.globalAlpha = 0.55;
        for (let i = 0; i < 4; i++) { const e = borde('r'), o = rnd(0.3, 1.8); g.fillStyle = C[Math.random() < 0.3 ? 2 : 4]; g.fillRect(Math.round(e.x + e.nx * o), Math.round(e.y + e.ny * o), 1, 1); }
        g.globalAlpha = 1;
        // chispas: un punto con su estela (las que nacen calientes, una crucecita), del rojo vivo al casi negro
        for (const p of S.sp) {
          const k = p.t / p.life, x = Math.round(p.x), y = Math.round(p.y);
          const ci = k < 0.25 ? (p.hot ? 0 : 1) : k < 0.5 ? 2 : k < 0.72 ? 3 : k < 0.9 ? 4 : 5;
          if (p.px != null && (Math.round(p.px) !== x || Math.round(p.py) !== y)) { g.fillStyle = C[Math.min(7, ci + 2)]; g.fillRect(Math.round(p.px), Math.round(p.py), 1, 1); }
          if (p.hot && k < 0.3) { g.fillStyle = C[3]; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
          g.fillStyle = C[ci]; g.fillRect(x, y, 1, 1);
        }
        // rayos: al saltar, casi blancos por dentro y rojo vivo alrededor, con su brillo; luego rojos, y se van
        // ennegreciendo hasta apagarse. Parpadean: se apagan un momento a un tercio de su vida
        for (const b of S.bolts) {
          const k = b.t / b.life; if (k > 0.3 && k < 0.4) continue;
          const core = new Set(), edge = new Set(), halo = new Set();
          for (const ps of [b.pts, b.brp]) for (let i = 1; i < ps.length; i++) line(core, ps[i - 1][0], ps[i - 1][1], ps[i][0], ps[i][1]);
          const ring = (from, not, to) => { for (const q of from) { const x = q % n, y = (q - x) / n; for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ox, yy = y + oy, v = yy * n + xx; if (xx >= 0 && yy >= 0 && xx < n && yy < nh && !core.has(v) && !not.has(v)) to.add(v); } } };
          ring(core, core, edge); if (k < 0.75) ring(edge, edge, halo);
          const [hc, ha, ec, ea, cc, ca] = k < 0.2 ? [C[2], 0.55, C[1], 1, C[0], 1] : k < 0.45 ? [C[3], 0.45, C[2], 1, C[1], 1] : k < 0.75 ? [C[4], 0.35, C[4], 0.9, C[3], 1] : [C[5], 0, C[6], 0.6, C[5], 0.8];
          if (ha) { g.globalAlpha = ha; g.fillStyle = hc; px(halo); }
          g.globalAlpha = ea; g.fillStyle = ec; px(edge);
          g.globalAlpha = ca; g.fillStyle = cc; px(core);
          g.globalAlpha = 1;
        }
      }
      // el temblor de Pesadilla: siempre un poco (1 px, cambia 15 veces por segundo) y más mientras se ve un rayo (hasta
      // 3 px, los que saltan hacia fuera; menos los que lo rodean), en píxeles enteros; más pequeño en el botón pequeño
      function shake() {
        const tg = pb._in; let f = 0, v = '';
        if (dif === 'pesadilla' && S) {
          for (const b of S.bolts) { const k = b.t / b.life; if (k > 0.3 && k < 0.4) continue; f = Math.max(f, (b.kind === 'out' ? 1 : 0.6) * (1 - k)); }
          if (f > 0 || fr % 2 === 0) {
            const A = (0.9 + 2.2 * f) * Math.min(1, Math.max(0.6, S.k));
            S.sx = Math.round(rnd(-A, A)); S.sy = Math.round(rnd(-A, A));
          }
          v = S.sx || S.sy ? `${S.sx}px ${S.sy}px` : '';
        }
        if (tg._tr !== v) { tg._tr = v; tg.style.translate = v; }
      }
      function frame(now) {
        raf = 0;
        if (!activo()) { last = 0; calm(); return; }
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now; acc += dt;
        if (acc >= 1 / FPS) {
          const d = Math.min(acc, 0.1); acc = 0; t += d; fr++;
          if (S || fit()) { step(d); draw(); shake(); }
        }
        raf = requestAnimationFrame(frame);
      }
      // (al parar, o al dejar Difícil o Pesadilla: el lienzo vacío y el botón quieto)
      function calm() {
        if (!pb || !pb._in) return;
        if (S) { S.br = []; S.bolts = []; S.sp = []; pb._fx.getContext('2d').clearRect(0, 0, S.nw, S.nh); }
        if (pb._in._tr) { pb._in._tr = ''; pb._in.style.translate = ''; }
      }
      return {
        kick() { if (!raf && activo()) raf = requestAnimationFrame(frame); else if (!activo()) calm(); },
        fit() { if (pb && pb._fx) { S = null; if (activo()) fit(); } },
        // (se mira si se ve con un IntersectionObserver: con display: none, en la partida o en otras pantallas, no)
        watch() {
          if (!pb || io) return;
          if (!window.IntersectionObserver) { vis = true; return; }
          io = new IntersectionObserver((es) => { vis = es[es.length - 1].isIntersecting; playFx.kick(); });
          io.observe(pb);
        },
        hover(on) { hov = on; },
      };
    })();
    document.addEventListener('visibilitychange', () => playFx.kick());
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const shape = (x, k, dk) => {
      const { W, H, R, r, gap, s, depth } = G;
      const rn = (r + gap) * (0.52 + 0.48 * Math.max(0, Math.min(1.15, k))), dep = depth * clamp01(dk);
      const cy = dep - rn; // centro de la muesca (y del círculo); su fondo, a dep bajo el borde
      const R2 = Math.min(R, H / 2);
      let top = `M0 ${R2}A${R2} ${R2} 0 0 1 ${R2} 0`;
      if (dep > 0.6) {
        const d = Math.sqrt(Math.max(0, (rn + s) ** 2 - (s - cy) ** 2));
        const fl = x - d, fr = x + d;
        // (cerca de un extremo, la esquina de arriba se estrecha lo que haga falta para no pisar el hombro)
        const rl = Math.max(4, Math.min(R2, fl)), rr = Math.max(4, Math.min(R2, W - fr));
        top = `M0 ${R2}${rl < R2 ? `L0 ${rl}` : ''}A${rl} ${rl} 0 0 1 ${rl} 0`;
        const k1 = rn / (rn + s);
        const tl = [x + (fl - x) * k1, cy + (s - cy) * k1], tr = [x + (fr - x) * k1, cy + (s - cy) * k1];
        top += `L${fl.toFixed(2)} 0A${s} ${s} 0 0 1 ${tl[0].toFixed(2)} ${tl[1].toFixed(2)}`
          + `A${rn.toFixed(2)} ${rn.toFixed(2)} 0 0 0 ${tr[0].toFixed(2)} ${tr[1].toFixed(2)}`
          + `A${s} ${s} 0 0 1 ${fr.toFixed(2)} 0`
          + `L${(W - rr).toFixed(2)} 0A${rr} ${rr} 0 0 1 ${W} ${rr}${rr < R2 ? `L${W} ${R2}` : ''}`;
      } else top += `L${W - R2} 0A${R2} ${R2} 0 0 1 ${W} ${R2}`;
      // (geo: lo que necesita la barra en píxeles, pxBar: la muesca, sus hombros y las esquinas)
      // (en píxeles, la muesca sale a partir de 2 píxeles de hondo: menos, se vería como un mordisco suelto en el canto)
      const geo = { x, R2, s, cy, rn, notch: false };
      if (dep > 0.6 && !(SS.PG && dep < 2 * SS.PG.U)) {
        const d = Math.sqrt(Math.max(0, (rn + s) ** 2 - (s - cy) ** 2));
        Object.assign(geo, { notch: true, fl: x - d, fr: x + d, ty: cy + (s - cy) * (rn / (rn + s)) });
      }
      return { d: top + `L${W} ${H - R2}A${R2} ${R2} 0 0 1 ${W - R2} ${H}L${R2} ${H}A${R2} ${R2} 0 0 1 0 ${H - R2}Z`, cy, rn, geo };
    };
    // Pixel Glass (13-12-2026, a petición: «aplica este estilo Pixel Glass a toda la web»): la barra, en píxeles de
    // 3 px (js/pixelglass.js): la misma forma que shape, celda a celda (dentro si el centro de la celda lo está), con su
    // contorno, su canto de luz, su tramado de brillo y su sombra dura
    const pxBar = (p) => {
      const PG = SS.PG, U = PG.U, Wc = Math.floor(G.W / U), Hc = Math.floor(G.H / U), WW = Wc * U, HH = Hc * U;
      const { x, R2, s, cy, rn, notch, fl, fr, ty } = p.geo;
      const m = new Uint8Array(Wc * Hc), s2 = s * s, rn2 = rn * rn, R22 = R2 * R2;
      for (let j = 0; j < Hc; j++) {
        const Y = (j + 0.5) * U, dy = Math.max(R2 - Y, 0, Y - (HH - R2));
        for (let i = 0; i < Wc; i++) {
          const X = (i + 0.5) * U, dx = Math.max(R2 - X, 0, X - (WW - R2));
          let ins = dx * dx + dy * dy <= R22;
          if (ins && notch && X > fl && X < fr) {
            if (Y < ty) ins = (X - fl) ** 2 + (Y - s) ** 2 <= s2 || (X - fr) ** 2 + (Y - s) ** 2 <= s2;
            else ins = (X - x) ** 2 + (Y - cy) ** 2 >= rn2;
          }
          m[j * Wc + i] = ins ? 1 : 0;
        }
      }
      return PG.frame(m, Wc, Hc, { gloss: 7, streaks: true });
    };
    function paint() {
      if (!G) return;
      const p = shape(st.x, st.k, st.d);
      if (SS.PG) {
        const f = pxBar(p);
        el._fill.setAttribute('d', f.fill); el._rim.setAttribute('d', '');
        SS.PG.paint(el._px, f.paths);
        el._blur.style.clipPath = `path("${f.fill}")`;
      } else {
        el._fill.setAttribute('d', p.d); el._rim.setAttribute('d', p.d);
        el._blur.style.clipPath = `path("${p.d}")`;
      }
      const sc = Math.max(0, p.rn - G.gap) / G.r;
      el._orb.style.transform = `translate(${(st.x - G.r).toFixed(2)}px, ${(p.cy - G.r).toFixed(2)}px) scale(${sc.toFixed(4)})`;
      el._orb.style.opacity = clamp01((Math.min(st.k, st.d) - 0.12) / 0.3).toFixed(3);
      el._orbIc.style.opacity = clamp01(st.op).toFixed(3);
      el._orbIc.style.transform = `scale(${(0.55 + 0.45 * clamp01(st.op)).toFixed(3)})`;
      // los iconos de la barra: el que tiene el círculo encima baja, encoge y se va; reaparece al alejarse el círculo
      const pres = clamp01(Math.min(st.k, st.d));
      for (const b of el._its || []) {
        const dd = Math.abs((cx[b.dataset.k] ?? -1e4) - st.x);
        const vis = 1 - (1 - clamp01((dd - G.r * 0.45) / (G.r * 1.25))) * pres;
        const v = vis.toFixed(3);
        if (b._vis !== v) { b._vis = v; b._ic.style.opacity = v; b._ic.style.transform = vis > 0.999 ? '' : `translateY(${((1 - vis) * 14).toFixed(2)}px) scale(${(0.45 + 0.55 * vis).toFixed(3)})`; }
      }
    }
    function tick(now) {
      raf = 0;
      if (!G) { last = 0; return; }
      const dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 60; last = now;
      const tk = target(), tx = tk != null ? cx[tk] : undefined, has = tx != null;
      // el sitio, hacia el icono (si sale de donde estaba escondido, aparece ya en él, sin viajar)
      if (has) {
        if (st.k < 0.04 && st.d < 0.04) { st.x = tx; st.v = 0; }
        st.v += (WX * WX * (tx - st.x) - 2 * ZX * WX * st.v) * dt; st.x += st.v * dt;
      } else st.v = 0;
      // el tamaño, según lo rápido que va (encoge al correr y crece al frenar); la muesca, entera si hay círculo
      const kT = has ? 1 - 0.55 * Math.pow(Math.min(1, Math.abs(st.v) / 650), 0.8) : 0, dT = has ? 1 : 0;
      st.kv += (WK * WK * (kT - st.k) - 2 * ZK * WK * st.kv) * dt; st.k += st.kv * dt;
      st.dv += (WD * WD * (dT - st.d) - 2 * ZD * WD * st.dv) * dt; st.d += st.dv * dt;
      if (st.k < 0) { st.k = 0; st.kv = 0; }
      if (st.d < 0) { st.d = 0; st.dv = 0; }
      // el icono de dentro: se apaga mientras va de camino y, si cambia, se pone el nuevo ya apagado; al llegar, sale
      const want = has ? tk : orbIcon;
      const opT = orbIcon === want && has ? 1 - Math.min(1, Math.abs(tx - st.x) / (G.iw * 0.5)) : 0;
      st.op += (opT - st.op) * Math.min(1, dt * 14);
      if (orbIcon !== want && st.op < 0.05) orbSet(want);
      paint();
      const busy = Math.abs(st.v) > 1 || (has && Math.abs(tx - st.x) > 0.25) || Math.abs(st.k - kT) > 0.003 || Math.abs(st.kv) > 0.02
        || Math.abs(st.d - dT) > 0.003 || Math.abs(st.dv) > 0.02 || Math.abs(st.op - opT) > 0.01 || orbIcon !== want;
      if (busy) raf = requestAnimationFrame(tick);
      else { if (has) st.x = tx; st.v = st.kv = st.dv = 0; st.k = kT; st.d = dT; st.op = opT; last = 0; paint(); }
    }
    const kick = () => { if (!raf && G) raf = requestAnimationFrame(tick); };
    // el icono de dentro del círculo y su color: el de su opción (desde la noche del 08-12-2026, a petición: Jugar,
    // naranja, .k-play; las demás, verde azulado, .k-menu; en css/glass.css, que lo funde en .4 s). Cambian a la vez,
    // a medio camino, cuando el icono de antes ya se ha apagado
    function orbSet(k) {
      orbIcon = k; el._orbIc.innerHTML = k ? dkIc(k) : '';
      el._orb.classList.toggle('k-play', k === 'play'); el._orb.classList.toggle('k-menu', k !== 'play');
    }
    // en su sitio, sin animar (al aparecer el dock o cambiar de tamaño, si no se está moviendo)
    function place() {
      const tk = target(), tx = tk != null ? cx[tk] : undefined;
      if (tx == null) return;
      st.x = tx; st.v = st.kv = st.dv = 0; st.k = st.d = st.op = 1;
      if (orbIcon !== tk) orbSet(tk);
    }
    function measure() {
      if (!el || !el.offsetWidth) { G = null; return; }
      const cs = getComputedStyle(el), W = el.offsetWidth, H = el.offsetHeight;
      const r = (parseFloat(cs.getPropertyValue('--dock-orb')) || 48) / 2;
      cx = {}; for (const b of el._its || []) cx[b.dataset.k] = b.offsetLeft + b.offsetWidth / 2;
      const its = el._its || [], iw = its.length > 1 ? cx[its[1].dataset.k] - cx[its[0].dataset.k] : 60;
      G = { W, H, R: parseFloat(cs.getPropertyValue('--dock-r')) || H * 0.42, r, gap: Math.round(r * 0.2), s: Math.round(r * 0.5), depth: r * 1.2 + Math.round(r * 0.2), iw };
      el._svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      // (Pixel Glass: el círculo, de píxeles, con su canto y su contorno; su relleno, del color de su opción)
      if (SS.PG) {
        const U = SS.PG.U, n = Math.max(8, Math.round((2 * r) / U)), f = SS.PG.frame(SS.PG.circle(n), n, n, { gloss: 3 });
        el._orbSvg.setAttribute('viewBox', `0 0 ${n * U} ${n * U}`);
        el._orbFill.setAttribute('d', f.fill);
        SS.PG.paint(el._orbPx, f.paths);
      }
      if (!raf) place();
      for (const b of its) b._vis = null; // (los iconos, otra vez)
      paint();
      playFx.kick(); // (las animaciones del botón Jugar, otra vez en marcha al volver al menú)
    }
    // la opción marcada (la del círculo)
    function mark(k) {
      sel = k;
      for (const b of el._its || []) { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); }
      kick();
    }
    // burbuja con el nombre y lo que hay (con ratón o teclado): justo encima de la barra; encima del círculo (.orb) si
    // el icono es el que lo tiene. Jugar no la lleva (13-12-2026, Sergio: «el botón de jugar no necesita tener esta
    // burbuja»; ese día también, más pequeña y más cerca del dock, para no pisar «Tus récords»)
    function tip(b) {
      const t = el._tip;
      if (!b || b.dataset.k === 'play') { t.classList.remove('show'); return; }
      const it = items.find((i) => i[0] === b.dataset.k); if (!it) return;
      setHTML(t, `<b>${it[1]}</b><small>${it[2]}</small>`);
      let x = b.offsetLeft + b.offsetWidth / 2;
      const onOrb = b.dataset.k === sel, ox = sel != null ? cx[sel] : undefined;
      // (a la altura de la barra, si se cruzaría con el círculo de al lado, se aparta lo justo hacia su lado)
      if (!onOrb && ox != null && G) {
        const hw = t.offsetWidth / 2, gap = G.r + 6;
        if (x < ox && x + hw > ox - gap) x = ox - gap - hw;
        else if (x > ox && x - hw < ox + gap) x = ox + gap + hw;
      }
      t.style.setProperty('--tx', x + 'px');
      t.classList.toggle('orb', onOrb);
      t.classList.add('show');
    }
    function build() {
      el = $('#mainnav'); if (!el) return false;
      el.innerHTML = `<div class="dk-blur"></div><svg class="dk-shape" aria-hidden="true" preserveAspectRatio="none"><defs>`
        + `<linearGradient id="dk-g-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(52,48,50,.62)"/><stop offset="1" stop-color="rgba(92,82,76,.5)"/></linearGradient>`
        + `<linearGradient id="dk-g-rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,244,232,.62)"/><stop offset=".55" stop-color="rgba(255,244,232,.22)"/><stop offset="1" stop-color="rgba(255,244,232,.42)"/></linearGradient>`
        + `</defs><path class="dk-fill"/><path class="dk-rim"/><g class="dk-px"></g></svg>`
        + `<div class="dk-items"></div><div class="dk-orb k-play" aria-hidden="true">`
        + `<svg class="dk-orb-px" aria-hidden="true" preserveAspectRatio="none"><defs><linearGradient id="dk-g-orb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="o-hi"/><stop offset=".55" class="o-c"/><stop offset="1" class="o-lo"/></linearGradient></defs><path class="dk-orb-fill"/><g class="dk-orb-g"></g></svg>`
        + `<span class="dk-orb-ic"></span></div><div class="dk-tip" aria-hidden="true"></div>`; // (sin la rayita de abajo, en el centro: fuera el 16-12-2026, a petición)
      el._blur = el.querySelector('.dk-blur'); el._svg = el.querySelector('.dk-shape');
      el._fill = el.querySelector('.dk-fill'); el._rim = el.querySelector('.dk-rim');
      el._orb = el.querySelector('.dk-orb'); el._orbIc = el.querySelector('.dk-orb-ic'); el._tip = el.querySelector('.dk-tip');
      el._px = el.querySelector('.dk-px'); el._orbSvg = el.querySelector('.dk-orb-px'); el._orbFill = el.querySelector('.dk-orb-fill'); el._orbPx = el.querySelector('.dk-orb-g');
      el.dataset.dif = dif;
      lobbyDif(dif);
      // (los botones de Jugar de las otras dificultades, ya pedidos: al cambiarla, sale el nuevo sin esperar)
      if (SS.DIF_ORDER) for (const id of SS.DIF_ORDER) SS.img(playSrc(id));
      if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(el);
      window.addEventListener('resize', () => measure());
      // (la letra, al llegar, cambia lo que miden los nombres en táctil)
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measure());
      // al salir del dock, se va la burbuja (el círculo no se ha movido: solo va al pulsar)
      el.addEventListener('pointerleave', () => tip(null));
      // (el círculo, que sobresale por encima de la barra, también se toca: es la opción que tiene debajo)
      el._orb.addEventListener('click', () => { const k = target(); if (k && cx[k] != null) press(k); });
      playBuild();
      built = true;
      return true;
    }
    // El botón de jugar, abajo a la derecha (18-12-2026, a petición: «el botón de jugar aparecerá abajo a la derecha y
    // será un botón similar al de la imagen adjuntada […], el cual brillará y tendrá una pequeña animación de pulso. Al
    // pasar el ratón por encima se iluminará un poco más incluso»). Hasta las 7 de la mañana de ese día, «Comenzar
    // partida», con los tres diseños animados de Sergio (tools/pack-comenzar.py); desde entonces, a petición («Te voy a
    // pasar el nuevo diseño del botón de jugar. Una vez lo tengas crea las siguientes versiones»), «Jugar», su botón de
    // cristal de píxeles, del color de la dificultad elegida (.pgo-art: assets/ui/jugar/<dif>.webp y, en pantallas de
    // más densidad, <dif>@2x.webp; de tools/pack-jugar.py, sin su letra), y encima la letra (.pgo-t), con la de la web,
    // traducida. Su luz, su pulso y lo que hace al pasar el ratón, en css/glass.css («DOCK A LA IZQUIERDA Y COMENZAR
    // PARTIDA»); las brasas, chispas, rayos y el temblor de Difícil y Pesadilla, en su lienzo (.pgo-fx: playFx, arriba).
    // Se ve solo con el menú a la vista (en el escritorio, con una ventana abierta, queda detrás del velo)
    const artSrc = (id, s) => `assets/ui/jugar/${id}${s}.webp`;
    const artSet = (id) => `${artSrc(id, '')} 1x, ${artSrc(id, '@2x')} 2x`;
    function playArt() {
      const im = pb && pb._art;
      if (!im) return;
      const src = artSrc(dif, ''), set = artSet(dif);
      if (im.getAttribute('srcset') === set && im.getAttribute('src') === src) return;
      im.srcset = set; im.src = src;
    }
    // la letra, encajada en el cristal del botón y centrada (18-12-2026, a petición: «encaja la palabra jugar del botón
    // perfectamente dentro de él y centrada»; hasta entonces, el 62 % del alto del botón y centrada la línea, no las
    // letras: la g de «Jugar» y su sombra se salían por abajo). Se mide en un lienzo, con su letra, lo que se ve de la
    // palabra (de lo más alto de sus letras a lo más bajo, y de lado a lado) y se le da el tamaño con el que eso mide
    // PGO_ALTO del alto del botón (la mitad: en su diseño, «Jugar» medía el 52 %; así su sombra, abajo a la derecha,
    // no llega al canto), sin pasar de PGO_ANCHO de su ancho (los idiomas de palabras largas, más pequeña); y se mueve
    // para que su centro quede en el del botón (PGO_CY: el del cristal, a media altura, como en su diseño)
    const PGO_ALTO = 0.5, PGO_ANCHO = 0.6, PGO_CY = 0.5;
    let pgoCtx = null, pgoProbe = null;
    function playFit() {
      const t = pb && pb._t, w = t && t.firstChild;
      if (!w || !pb.clientWidth) return;
      const W = pb.clientWidth, H = pb.clientHeight, cs = getComputedStyle(w), txt = w.textContent, B = 100;
      const quita = () => { pb.style.removeProperty('--pgo-fs'); pb.style.removeProperty('--pgo-tx'); pb.style.removeProperty('--pgo-ty'); };
      if (!pgoCtx) pgoCtx = document.createElement('canvas').getContext('2d');
      const g = pgoCtx, fam = `${cs.fontStyle} ${cs.fontWeight} `;
      if ('letterSpacing' in g) g.letterSpacing = '0px';
      // (la letra de la web lleva font-size-adjust, que el lienzo no tiene: cuánto más grande se ve de verdad, midiendo
      // la palabra en la página, a B px y sin espacio entre letras, y en el lienzo)
      // (y dónde queda su línea base en el renglón, de una letra de alto: una marca de 0 x 0 sobre ella; con letras de
      // otra fuente, como el coreano, la de la página no es la que diría el lienzo)
      if (!pgoProbe) {
        pgoProbe = document.createElement('span'); pgoProbe.setAttribute('aria-hidden', 'true');
        pgoProbe.style.cssText = `position:fixed;left:-9999px;top:0;display:block;visibility:hidden;pointer-events:none;white-space:nowrap;letter-spacing:0;line-height:1;font-size:${B}px`;
        pgoProbe.innerHTML = '<span></span><i style="display:inline-block;width:0;height:0;vertical-align:baseline"></i>';
        document.body.appendChild(pgoProbe);
      }
      Object.assign(pgoProbe.style, { fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, fontStyle: cs.fontStyle, fontSizeAdjust: cs.fontSizeAdjust });
      pgoProbe.firstChild.textContent = txt;
      g.font = `${fam}${B}px ${cs.fontFamily}`;
      const pw = pgoProbe.firstChild.getBoundingClientRect().width, cw0 = g.measureText(txt).width;
      const pr = pgoProbe.getBoundingClientRect(), bl = pgoProbe.lastChild.getBoundingClientRect().top - pr.top;
      if (!(pw > 0 && cw0 > 0)) { quita(); return; }
      g.font = `${fam}${B * (pw / cw0)}px ${cs.fontFamily}`;
      const m = g.measureText(txt), up = m.actualBoundingBoxAscent, dn = m.actualBoundingBoxDescent, aL = m.actualBoundingBoxLeft, aR = m.actualBoundingBoxRight;
      if (!(up + dn > 0 && aL + aR > 0)) { quita(); return; }
      // (todo, por píxel de letra: el espacio entre letras, el de la web, en em; n letras)
      const n = [...txt].length, ls = cs.letterSpacing === 'normal' ? 0 : (parseFloat(cs.letterSpacing) || 0) / (parseFloat(cs.fontSize) || 1);
      const ih = (up + dn) / B, iw = (aL + aR) / B + (n - 1) * ls;
      const fs = Math.floor(Math.min((PGO_ALTO * H) / ih, (PGO_ANCHO * W) / iw) * 10) / 10, k = fs / B;
      // (la línea base, la de la marca, a su tamaño; el renglón, centrado en el botón, y la palabra, a lo ancho, también)
      const base = (pr.height > 0 ? bl / pr.height : 0.8) * fs;
      const inkCy = (H - fs) / 2 + base + ((dn - up) * k) / 2;
      const adv = m.width * k + n * ls * fs, inkCx = (W - adv) / 2 + ((aR - aL) * k + (n - 1) * ls * fs) / 2;
      pb.style.setProperty('--pgo-fs', fs + 'px');
      pb.style.setProperty('--pgo-tx', Math.round((W / 2 - inkCx) * 10) / 10 + 'px');
      pb.style.setProperty('--pgo-ty', Math.round((H * PGO_CY - inkCy) * 10) / 10 + 'px');
    }
    function playBuild() {
      pb = $('#play-go'); if (!pb) return;
      pb.innerHTML = '<span class="pgo-in"><span class="pgo-glow" aria-hidden="true"></span>'
        + '<canvas class="pgo-fx" aria-hidden="true"></canvas>'
        + '<img class="pgo-art" alt="" draggable="false" decoding="async">'
        + '<span class="pgo-luz" aria-hidden="true"></span>'
        + '<span class="pgo-t"><span>Jugar</span></span></span>';
      pb._in = pb.querySelector('.pgo-in'); pb._art = pb.querySelector('.pgo-art'); pb._t = pb.querySelector('.pgo-t'); pb._fx = pb.querySelector('.pgo-fx');
      pb.dataset.dif = dif;
      playArt();
      // (los de las otras dificultades, ya cargados: al cambiarla, el botón cambia de color enseguida)
      for (const d of SS.DIF_ORDER || []) if (d !== dif) { const im = new Image(); im.decoding = 'async'; im.srcset = artSet(d); im.src = artSrc(d, ''); }
      // (al pulsarlo, un destello, y la partida empieza enseguida; sin personaje, el aviso de siempre: playNow)
      pb.onclick = (e) => {
        if (e.detail) pb.blur();
        if (pb._go) return; // (dos clics seguidos: una partida)
        click(); tip(null);
        pb.classList.remove('go'); void pb.offsetWidth; pb.classList.add('go');
        pb._go = setTimeout(() => { pb._go = 0; playNow(); setTimeout(() => pb.classList.remove('go'), 200); }, 160);
      };
      // (con el ratón encima, o el foco del teclado, más brasas y más rayos)
      pb.onpointerenter = (e) => { if (e.pointerType === 'mouse') playFx.hover(true); };
      pb.onpointerleave = () => playFx.hover(false);
      pb.onfocus = () => { if (pb.matches(':focus-visible')) playFx.hover(true); };
      pb.onblur = () => playFx.hover(false);
      // (la letra se mide con el tamaño del botón, al llegar la de la web y cuando cambia el texto: otro idioma; y el
      // lienzo, a su medida)
      if (window.ResizeObserver) { const ro = new ResizeObserver(() => { playFit(); playFx.fit(); }); ro.observe(pb); ro.observe(pb._t.firstChild); }
      window.addEventListener('resize', () => playFit());
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => playFit());
      playFx.watch();
      // (y con «reducir movimiento», al cambiarlo, quieto o en marcha)
      if (window.matchMedia) { const mq = matchMedia('(prefers-reduced-motion: reduce)'); if (mq.addEventListener) mq.addEventListener('change', () => playFx.kick()); }
    }
    function set(list, k) {
      if (!built && !build()) return;
      const sig = list.map((i) => i[0]).join(',');
      const box = el.querySelector('.dk-items');
      items = list;
      if (box._sig !== sig) {
        box._sig = sig;
        box.innerHTML = list.map(([id, t]) => `<button class="dk-it" type="button" data-k="${id}" aria-label="${t}"><span class="dk-ic">${dkIc(id)}<b class="dk-badge"></b></span><span class="dk-lb">${t}</span></button>`).join('');
        el._its = [...box.querySelectorAll('.dk-it')];
        for (const b of el._its) {
          b._ic = b.querySelector('.dk-ic');
          // (con el ratón o el dedo, el botón no se queda con el foco: si no, al cerrar la pantalla con Esc, el navegador
          // lo tomaba por foco de teclado y lo marcaba. Con el teclado, Intro o espacio, sí se queda: e.detail es 0)
          b.onclick = (e) => { if (e.detail) b.blur(); press(b.dataset.k); };
          b.onpointerenter = (e) => { if (e.pointerType === 'mouse') tip(b); };
          b.onfocus = () => { if (b.matches(':focus-visible')) tip(b); };
          b.onblur = () => tip(null);
        }
        measure();
      }
      // avisos con un número (llaves, misiones por cobrar)
      for (const [id, , , n] of list) badge(id, n);
      const first = sel === null;
      mark(k);
      if (first && G) { place(); paint(); }
      // (la burbuja abierta, al día)
      if (el._tip.classList.contains('show')) { const h = box.querySelector('.dk-it:hover'); if (h) tip(h); }
    }
    // al tocar una opción: se abre su pantalla y el círculo va a ella; Jugar empieza la partida cuando el círculo ha
    // llegado (o enseguida, con una onda, si ya estaba en él)
    function press(k) {
      click(); tip(null);
      if (k === 'play') { // (ya no está en el dock: desde el 18-12-2026, «Comenzar partida», playBuild)
        const at = G && cx.play != null && Math.abs(cx.play - st.x) < 4 && st.k > 0.85;
        mark('play');
        el._orb.classList.remove('beat'); void el._orb.offsetWidth; el._orb.classList.add('beat');
        // (si no empieza, p. ej. sin personaje, y había una pantalla abierta, el círculo vuelve a ella)
        setTimeout(() => { playNow(); if (!game && curScreen) mark(dockKey()); }, at ? 170 : 400);
        return;
      }
      goScreen(k);
    }
    // el aviso con un número de la opción k (n; sin nada, con 0). (17-12-2026, a petición: «misiones y logros actualizar
    // el número cuando ya las has recogido». Hasta entonces solo lo ponía set, al rehacer el menú; con la pantalla a
    // pantalla completa, sin el panel al lado del protagonista (en el móvil, en ventanas pequeñas), el de Misiones se
    // quedaba con lo que había por cobrar al abrirla. Ahora también la barra superior, topbar, que va tras cada cambio)
    function badge(k, n) {
      const it = items.find((i) => i[0] === k); if (it) it[3] = n;
      const bd = el && el.querySelector(`.dk-it[data-k="${k}"] .dk-badge`); if (!bd) return;
      setText(bd, n ? String(n > 99 ? '99+' : n) : ''); bd.classList.toggle('show', !!n);
    }
    return { set, go: (k) => built && mark(k), measure, dif: setDif, badge };
  })();
  UI.Dock = Dock;
  // COLOCACIÓN DE LA PANTALLA DE INICIO (estilo glass, 08-12-2026). En escritorio: la barra superior arriba, a lo ancho;
  // a la izquierda, una columna (#side) con el protagonista (un marco de cristal cuadrado; 4:5, más alto que ancho, hasta
  // la noche del 08-12-2026) y sus
  // récords, centrada a lo alto entre la barra y el dock (que va abajo en el centro, fijo); y a su derecha, el fondo
  // animado o el panel de las pantallas. Aquí se ajusta (fitHeroNow) el alto del marco (--hero-h; su ancho, el de la
  // columna, es --hero-ar veces el alto, en css/glass.css) para que la columna entera quepa en su hueco: lo más alto posible, entre HERO_H_MIN y
  // HERO_H_MAX. (Hasta la tarde del 08-12-2026 la columna empezaba con el logotipo, que se quitaba si no cabía: .no-logo;
  // se quitó a petición: _retirado/logo-en-el-inicio/) Luego,
  // a máxima calidad: el marco encoge lo justo para que un personaje de altura normal (HERO_REF), dibujado a un número
  // entero de píxeles de la pantalla por píxel de su hoja, llene al menos ART_MIN de su alto (ver drawAnims).
  // En móvil no se toca nada (va todo en una columna que se desliza, con el dock fijo abajo).
  // (Hasta el 08-12-2026, el menú de la izquierda con la escala --k, el marco cuadrado y el logo encima de los tres
  // recuadros: _retirado/pixel-art-antes-de-glass/ui.js)
  // (y desde el 09-12-2026, con más de 500 px de alto: un móvil tumbado, ancho pero bajo, va como el móvil, con las
  // pantallas a pantalla completa; su menú, en css/glass.css, MÓVIL EN HORIZONTAL)
  const DESK = window.matchMedia('(min-width: 721px) and (min-height: 501px)');
  const HM_MQ = window.matchMedia('(orientation: landscape) and (max-height: 500px)'); // (el móvil en horizontal: fitHeroMovil)
  const HERO_H_MIN = 230, HERO_H_MAX = 560; // alto del marco del protagonista, mínimo y máximo
  // y, como mucho, esta parte del alto de la ventana (13-12-2026, a petición: «redimensiona la tarjeta del personaje»,
  // con unas guías, algo más pequeña: en una ventana de 972 px de alto, 515 en vez de 550; hasta entonces, todo lo alto
  // que cupiera)
  const HERO_VH = 0.53;
  // los px que quedan entre los récords y el botón Jugar del dock (14-12-2026, a petición: «baja la tarjeta de héroe y
  // la tarjeta de récords hasta que queden a 8 px de distancia del botón jugar» y, luego, «súbelas 20 px»: 28; y el
  // 18-12-2026, «mueve la tarjeta de héroe y la tarjeta de récords 2 px hacia abajo»: 26; ver placeSide)
  const REC_PLAY = 26;
  // lo menos que queda entre la barra superior y la píldora del perfil, encima de la tarjeta (14-12-2026; ver fitHeroNow)
  const PROF_GAP = 16, PROF_H_MIN = 160;
  const HERO_REF = 92; // px de la hoja que mide de alto un personaje de PixelLab de altura normal (56 px del juego × PL_K)
  // Letra del menú principal: desde el 08-12-2026 (estilo glass), el texto tal cual, en la letra de la web (Nunito); los
  // títulos ya no se dibujan al estilo del logo en pixel art (js/logotext.js, SS.LogoText, que se queda para otros usos):
  // LT vacío deja sin efecto menuText y fitName. (Del 30-11 al 08-12-2026, Galmuri11 negrita con degradado, contorno y
  // sombra, a 1, 2 o 3 px por píxel de la letra)
  const LT = null;
  let statScale = 2; // (sin uso desde el 08-12-2026: la escala del título de los récords dibujado al estilo del logo)
  let refitQ = false; // (volver a medir el menú una vez, aunque lleguen a la vez los dibujos de varios títulos)
  const refit = () => { if (refitQ) return; refitQ = true; requestAnimationFrame(() => { refitQ = false; fitHero(true); }); };
  function menuText() {
    if (!LT) return;
    for (const s of $$('#hero-stats .st-h .lg, #hero-stats .st-h .sh')) LT.put(s, s.dataset.txt || s.textContent, 'gold', statScale, refit);
    for (const b of $$('#hero-stats .st b')) LT.put(b, b.dataset.txt || b.textContent, 'lav', 1, refit);
  }
  // los récords, en su fila: si el nombre de algún récord no cabe en su casilla, el nombre corto («Tiempo» y «Nivel»:
  // .s-short); y si ni así, cortado con «…» (el nombre entero, al pasar el ratón). (Hasta el 14-12-2026 también tenía
  // título, «Tus récords», que pasaba a «Récords» si no cabía: .s-head; y, ese mismo día, iconos: sin ellos si no cabían,
  // .s-noic, y, si ni así, solo el icono y la cifra, .s-nolbl)
  function fitStats(stats) {
    // (lo que mide el texto, con decimales, contra lo que mide su hueco: con scrollWidth, que redondea, un nombre que se
    // pasaba menos de un píxel salía cortado con «…»)
    const rng = document.createRange();
    const one = (el) => { rng.selectNodeContents(el); return rng.getBoundingClientRect().width <= el.getBoundingClientRect().width + 0.25; };
    const rowsFit = () => [...stats.querySelectorAll('.st-t')].every(one);
    stats.classList.remove('s-head', 's-short', 's-noic', 's-nolbl');
    if (!rowsFit()) stats.classList.add('s-short');
  }
  function fitName(fr) {
    const nm = $('#hero-card .nm'); if (!nm || !LT) return;
    const text = nm.dataset.txt || nm.textContent, max = fr.getBoundingClientRect().width * 0.8;
    let sc = 3; while (sc > 1 && LT.width(text, sc) > max) sc--;
    LT.put(nm, text, 'lav', sc, refit);
  }
  // Rapidez (04-12-2026): colocar el menú cuesta unos 100 ms (unas 60 mediciones seguidas de la página entera), y
  // renderMenu lo pedía al abrir y al cerrar cada pantalla aunque no hubiera cambiado nada: un tirón cada vez. Ahora se
  // apunta de qué depende (fitKey: la ventana, la densidad de la pantalla, el protagonista y lo que pone en el menú, los
  // récords, la barra superior y el pie) y, si es lo mismo que la última vez, se deja como está (lo que mide queda
  // puesto en sus variables y clases). Lo que cambia sin que se note en eso pide colocarlo con force: la letra del logo
  // que llega tarde (refit) y los recuadros que cambian de tamaño (el observador de boot: la letra que acaba de cargar,
  // una traducción, un icono…). (La letra no va en fitKey: al terminar de cargar después del arranque, la primera
  // pantalla que se abría lo volvía a colocar entero sin hacer falta, 120 ms)
  let fitDone = '', fitSizes = '';
  const fitKey = () => {
    const hc = $('#hero-card'), nav = $('#mainnav'), st = $('#hero-stats'), bar = $('#topbar'), legal = $('#legal');
    return [window.innerWidth, window.innerHeight, window.devicePixelRatio, DESK.matches,
      hc ? hc.dataset.key : '', nav ? nav._html : '', st ? st._html : '', bar ? bar.textContent : '', legal ? legal.textContent : ''].join('\u0001');
  };
  // tamaño de los recuadros que vigila el observador de boot, tal como quedaron al colocar el menú la última vez
  // (y en el móvil en horizontal, la píldora del perfil y la placa del nombre: con su letra ya cargada miden otra cosa, y
  // la columna puede dejar de caber; ver fitHeroMovil)
  const fitSizesNow = () => ['#mainnav', '#hero-stats', '#topbar', ...(HM_MQ.matches ? ['#hero-prof', '#hero-card .plate'] : [])].map((q) => { const e = $(q), r = e ? e.getBoundingClientRect() : null; return r ? r.width + 'x' + r.height : '-'; }).join(',');
  UI._fitSizesChanged = () => fitSizesNow() !== fitSizes;
  // Rapidez (04-12-2026, 2): de fitKey, lo que cambia la colocación (la ventana, la densidad, escritorio o móvil y el
  // protagonista); el resto es lo que pone (las ShuriKoins y las llaves de la barra, el contador de la Colección y el aviso
  // de Misiones del menú, los récords). Si solo cambia eso (al comprar una mejora, abrir cajas, cobrar una misión…), no
  // hace falta colocarlo entero (de 50 a 60 ms, con unas 60 mediciones): se redibujan los títulos y los récords
  // (fitStats) y, solo si alguno de los recuadros ha cambiado de tamaño (lo que vigila el observador de boot: otra línea en el menú, en la barra…), se
  // coloca entero
  let fitGeo = '';
  const fitGeoKey = () => { const hc = $('#hero-card'); return [window.innerWidth, window.innerHeight, window.devicePixelRatio, DESK.matches, hc ? hc.dataset.key : ''].join('\u0001'); };
  // el pie (#legal), centrado debajo del dock y de su ancho (18-12-2026, a petición: «Pon ese mensaje del menú principal
  // centrado debajo del dock»; css/glass.css): si no cabe en una línea (las ventanas en las que el dock es más estrecho,
  // y los idiomas de frases largas), la letra más pequeña, de cuarto en cuarto de píxel, hasta 8 px; si ni así, en dos
  // líneas iguales (.lg-2, de 9 px). Al cambiar la ventana, el idioma o al llegar su letra (fitKey lleva el texto del pie)
  const LEGAL_MIN = 8;
  function fitLegal() {
    const lg = $('#legal'); if (!lg) return;
    lg.style.removeProperty('--legal-fs'); lg.classList.remove('lg-2');
    if (!DESK.matches || !lg.clientWidth) return;
    const room = lg.clientWidth, need = lg.scrollWidth;
    if (need <= room) return;
    const fs = Math.floor((parseFloat(getComputedStyle(lg).fontSize) * room) / need * 4) / 4;
    if (fs >= LEGAL_MIN) lg.style.setProperty('--legal-fs', fs + 'px');
    if (fs < LEGAL_MIN || lg.scrollWidth > lg.clientWidth) { lg.style.removeProperty('--legal-fs'); lg.classList.add('lg-2'); }
  }
  UI._fitLegal = fitLegal;
  function fitHero(force) {
    const menu = $('#menu');
    if (!menu || menu.classList.contains('hidden')) return;
    const key = fitKey();
    if (!force && key === fitDone) return;
    fitLegal();
    const geo = fitGeoKey();
    if (!force && fitDone && geo === fitGeo && DESK.matches && $('#hero-card .frame')) {
      fitDone = key;
      const stats = $('#hero-stats'); if (stats) fitStats(stats); else menuText();
      if (fitSizesNow() === fitSizes) return;
    }
    fitDone = key; fitGeo = geo; // (antes de colocarlo: si al colocarlo se vuelve a pedir, con lo mismo, no se repite)
    fitHeroNow();
    fitSizes = fitSizesNow();
  }
  // la columna (la tarjeta del personaje y los récords), sin cambiar de tamaño, tan abajo que entre lo de abajo de los
  // récords y lo más alto del botón Jugar del dock queden REC_PLAY px (14-12-2026, a petición). El círculo del dock, quieto, tiene su
  // borde de arriba a 0,8 veces su radio por encima de la barra (en Dock, shape: cy = 0,2·r) y, en Pixel Glass, su
  // contorno de píxeles un píxel del estilo (SS.PG.U) más arriba. Se cuenta desde ahí, y no desde dónde está el círculo
  // ahora, que se mueve al cambiar de opción. Con top: los récords y la tarjeta bajan juntos y nada más se mueve (hasta
  // entonces, top: -5px en css/glass.css)
  function placeSide(side, stats) {
    const nav = $('#mainnav');
    if (!nav || !nav.offsetHeight) return;
    const r = (parseFloat(getComputedStyle(nav).getPropertyValue('--dock-orb')) || 48) / 2;
    // (offsetTop: dónde está la barra, sin la animación con la que entra, dkIn, que la trae desde 26 px más abajo. Los
    // récords, en Pixel Glass, también llevan su contorno un píxel del estilo por fuera: los REC_PLAY px, de contorno a
    // contorno, que es lo que se ve; y en píxeles enteros de la pantalla)
    const u = SS.PG ? SS.PG.U : 0, playTop = nav.offsetTop - 0.8 * r - u;
    const tf = getComputedStyle(stats).transform; // (sin lo que sube al pasar el ratón)
    const bottom = stats.getBoundingClientRect().bottom - (tf && tf !== 'none' ? new DOMMatrixReadOnly(tf).m42 : 0);
    const top = (parseFloat(getComputedStyle(side).top) || 0) + (Math.round(playTop) - REC_PLAY - u - bottom);
    if (Math.abs((parseFloat(side.style.top) || 0) - top) > 0.05 || !side.style.top) side.style.top = top.toFixed(2) + 'px';
  }
  // el grupo en escritorio (18-12-2026; ver renderLobby). Con aire, a petición («Actualmente toda la información está
  // muy concentrada en el centro de la pantalla. Da más espacio entre elementos y baldosas. Puedes mover a nuestro
  // personaje principal hacia la izquierda lo que necesites»): la columna del protagonista (su baldosa, la píldora del
  // perfil y los récords), centrada en el LB_CX del ancho de la ventana (sin pasar del relleno de #menu, 24 px); el
  // grupo, centrado en el LB_GX, como poco a LB_GAP (en fracción del marco y en px) de la baldosa del protagonista (su
  // borde derecho: LB_PR del marco desde su centro) y sin salirse por la derecha; con las de delante abajo, a la altura
  // de la del protagonista (LB_BOT, en fracción del alto del marco). Cada baldosa, de --lb-w de ancho: LB_W del alto del
  // marco, o menos si a lo ancho no cabe. El grupo mide LB_WK x LB_HK baldosas (css/glass.css, «EL GRUPO»: el paso a lo
  // ancho, --lb-p, y el alto de cada sitio, con su personaje encima, --lb-s; desde el 19-12-2026, tres en una fila, con
  // su abajo donde iba el de la fila de delante del panal de cuatro: LB_HK, de 1,5 + 0,83 a 1,5). La columna se
  // desplaza con --lb-shift (en el transform de #side, desde el centro). Por debajo de LB_MIN, sin grupo. Va fuera de la
  // columna (posición absoluta): no cambia lo que mide (fitHeroNow)
  // (y ese mismo día, luego, a petición: «las baldosas de grupo tendrán todas la misma separación entre ellas y
  // aumentarán su tamaño un 10 %»: LB_W, de 0,46 a 0,506; y --lb-r, de 0,7 a 0,83, en LB_HK). Y luego: «Baja todas las
  // baldosas del grupo 30px hacia abajo»: LB_DY, en px, después de lo demás (solo en escritorio); y luego, «Baja todas
  // las baldosas del grupo 15 px hacia abajo»: de 30 a 45. Y luego, a petición: «Mueve al hero, la burbuja de perfil y la
  // tarjeta de récords y alinéalo en el centro del dock de la izquierda»: la columna, centrada con el dock (su centro, a
  // lo ancho; LB_CX solo si el dock no se ve)
  const LB_CX = 0.27, LB_GX = 0.68, LB_PR = 0.36, LB_GAP = [0.06, 32], LB_BOT = 0.965, LB_W = 0.506, LB_MIN = 48, LB_DY = 45;
  const LB_WK = 1 + 2 * 1.3, LB_HK = 1.5;
  function placeLobby(side) {
    const lb = $('#lobby'), card = $('#hero-card'), fr = card && card.querySelector('.frame');
    if (!lb || !side) return;
    const put = (p, v) => { if (side.style.getPropertyValue(p) !== v) side.style.setProperty(p, v); };
    if (!DESK.matches || !fr || !fr.offsetWidth) {
      for (const p of ['--lb-x', '--lb-y', '--lb-w', '--lb-shift']) side.style.removeProperty(p);
      lb.classList.remove('lb-none'); return;
    }
    // (sin lo que sube la tarjeta al pasar el ratón ni el desplazamiento de la columna: dónde quedaría centrada)
    const tf = getComputedStyle(card).transform, dy = tf && tf !== 'none' ? new DOMMatrixReadOnly(tf).m42 : 0;
    const vw = document.documentElement.clientWidth, sw = side.offsetWidth, shift = parseFloat(side.style.getPropertyValue('--lb-shift')) || 0;
    const hr = lb.parentElement.getBoundingClientRect(), r = fr.getBoundingClientRect(), W = r.width, H = r.height;
    const top = r.top - dy - hr.top;
    // la columna: su centro, y el de la baldosa, que va en medio de ella
    const nav = $('#mainnav'), dockC = nav && nav.offsetWidth ? nav.offsetLeft + nav.offsetWidth / 2 : vw * LB_CX;
    const cx = Math.max(dockC, 24 + sw / 2), pr = cx + W * LB_PR, gap = W * LB_GAP[0] + LB_GAP[1];
    const w = Math.floor(Math.min(H * LB_W, (vw - 24 - pr - gap) / LB_WK));
    put('--lb-shift', (cx - vw / 2).toFixed(2) + 'px');
    lb.classList.toggle('lb-none', w < LB_MIN);
    if (w < LB_MIN) { put('--lb-shift', '0px'); return; }
    const gw = w * LB_WK, left = Math.min(vw - 24 - gw, Math.max(pr + gap, vw * LB_GX - gw / 2));
    // (desde #hero, que lo contiene (position: relative) y se mueve con la columna: lo que se mueve esta, se descuenta)
    const hx = hr.left - (shift - (cx - vw / 2));
    put('--lb-w', w + 'px');
    put('--lb-x', (left - hx).toFixed(2) + 'px');
    put('--lb-y', (top + H * LB_BOT - w * LB_HK + LB_DY).toFixed(2) + 'px');
  }
  // Móvil en horizontal (18-12-2026, a petición, con una foto de su móvil: «el perfil no se ve porque queda detrás de los
  // shurikoins; reduce el tamaño del perfil y del personaje para que salga todo»). El marco del protagonista (--hero-h)
  // sale del alto de la ventana en el CSS (css/pixelglass.css, «MÓVIL EN HORIZONTAL: EL MENÚ PRINCIPAL CABE ENTERO»);
  // pero si con la letra, el zoom o la zona segura del móvil la columna (#side: la píldora, la tarjeta y los récords) no
  // cabe entre la barra superior y el dock (con HM_GAP px de aire), centrada como va, se salía por arriba y la píldora
  // quedaba detrás de la barra. Aquí, si no cabe, el marco encoge lo que sobre, hasta HM_MIN (el mínimo del CSS)
  const HM_GAP = 4, HM_MIN = 96;
  function fitHeroMovil(menu, side, bar, stats) {
    if (!HM_MQ.matches || !side || !bar || !side.offsetHeight || !$('#hero-card')) return;
    const cs = getComputedStyle(menu);
    // (lo que se ve de la columna: también lo que sale la píldora con sus márgenes negativos)
    const over = () => {
      const top = Math.min(side.getBoundingClientRect().top, ...[...side.querySelectorAll('#hero-prof')].map((e) => e.getBoundingClientRect().top));
      const bottom = side.getBoundingClientRect().bottom;
      const t = bar.getBoundingClientRect().bottom + HM_GAP - top, b = bottom - (window.innerHeight - (parseFloat(cs.paddingBottom) || 0) - HM_GAP);
      return Math.max(t, b, 0);
    };
    let h = $('#hero-card').getBoundingClientRect().width;
    // (y en los móviles estrechos, donde el grupo le quita sitio a los récords, que se quedaban en «P… Ti… N… D…»: el
    // marco, más pequeño hasta que midan HM_REC px de ancho o el marco llegue a HM_REC_H. Cada px del marco les da algo
    // más de 2 de ancho: el marco y el grupo, que mide la mitad del marco)
    const HM_REC = 210, HM_REC_H = 128;
    for (let i = 0; i < 3 && stats && h > HM_REC_H; i++) {
      const w = stats.getBoundingClientRect().width; if (w >= HM_REC - 0.5) break;
      h = Math.max(HM_REC_H, h - (HM_REC - w) / 2.2);
      menu.style.setProperty('--hero-h', h.toFixed(2) + 'px'); fitStats(stats); placeLobby(side);
    }
    for (let i = 0; i < 5; i++) {
      const o = over(); if (o <= 0.5 || h <= HM_MIN) break;
      // (centrada: lo que encoge la columna se reparte arriba y abajo; y la tarjeta, con su placa, no encoge siempre
      // tanto como el marco)
      h = Math.max(HM_MIN, h - 2 * o - 0.5);
      menu.style.setProperty('--hero-h', h.toFixed(2) + 'px');
      if (stats) fitStats(stats); placeLobby(side);
    }
  }
  function fitHeroNow() {
    const menu = $('#menu'), side = $('#side'), stats = $('#hero-stats'), fr = $('#hero-card .frame'), plate = $('#hero-card .plate'), bar = $('#topbar');
    if (!DESK.matches || !fr || !plate || !side) { menu.style.removeProperty('--hero-h'); if (side) { side.style.removeProperty('top'); placeLobby(side); } if (stats) fitStats(stats); fitHeroMovil(menu, side, bar, stats); fitCol(); return; }
    const setVar = (p, v, unit, eps) => { if (Math.abs((parseFloat(menu.style.getPropertyValue(p)) || 0) - v) <= eps) return false; menu.style.setProperty(p, v.toFixed(4) + unit); return true; };
    // 1) el hueco de la columna: de la barra superior (y el hueco entre filas) al relleno de abajo de #menu, que deja
    //    sitio al dock (--dock-space, en css/glass.css)
    const cs = getComputedStyle(menu);
    //    (menos el margen de debajo de la columna, --rec-lift en css/glass.css: así suben los récords y no el personaje)
    //    (y sin contar la píldora del perfil, encima de la tarjeta desde el 14-12-2026: va en el hueco que queda entre la
    //    tarjeta y la barra superior, así la tarjeta sigue a su tamaño y en su sitio; solo si no cabe, encoge: ver 2b)
    const prof = $('#hero-prof'), profSp = prof ? prof.offsetHeight + (parseFloat(getComputedStyle(prof).marginTop) || 0) + (parseFloat(getComputedStyle(prof).marginBottom) || 0) + (parseFloat(getComputedStyle($('#hero')).rowGap) || 0) : 0;
    const avail = window.innerHeight - (parseFloat(cs.paddingBottom) || 0) - (bar.getBoundingClientRect().bottom + (parseFloat(cs.rowGap) || 0))
      - (parseFloat(getComputedStyle(side).marginBottom) || 0) + profSp;
    // 2) el alto del marco: la columna crece casi en línea recta con él (el marco y los récords, que casi no cambian),
    //    así que se mide a los dos extremos y se despeja; luego se afina por si algún texto pasa a otra línea
    const colH = () => side.getBoundingClientRect().height;
    const put = (h) => setVar('--hero-h', h, 'px', 0.05);
    const solve = () => {
      fitStats(stats);
      put(HERO_H_MAX); const c1 = colH();
      put(HERO_H_MIN); const c0 = colH();
      const a = Math.max(0.5, (c1 - c0) / (HERO_H_MAX - HERO_H_MIN));
      // (y, desde el 18-12-2026, que a su derecha quepa el grupo, con sus baldosas a su tamaño: en las ventanas estrechas
      // y altas, la tarjeta, como mucho, lo que deja; ver placeLobby)
      const wcap = (document.documentElement.clientWidth - 48 - LB_GAP[1]) / (0.51 + LB_PR + LB_GAP[0] + LB_WK * LB_W);
      const top = Math.max(HERO_H_MIN, Math.min(HERO_H_MAX, window.innerHeight * HERO_VH, wcap));
      let h = Math.max(HERO_H_MIN, Math.min(top, HERO_H_MIN + (avail - c0) / a));
      put(h);
      for (let i = 0; i < 4; i++) { const over = colH() - avail; if (over <= 0.5 || h <= HERO_H_MIN) break; h = Math.max(HERO_H_MIN, h - over / a - 0.5); put(h); }
      return h;
    };
    let h = solve();
    // 2b) la píldora del perfil, con la columna ya abajo, junto al botón Jugar (placeSide): si pisaría la barra superior
    //     (le quedan menos de PROF_GAP px), la tarjeta encoge lo que falte (la columna sigue con los récords en su sitio,
    //     así que lo de arriba baja)
    //     (en ventanas muy bajas, por debajo de su mínimo, hasta PROF_H_MIN: si no, la píldora tapaba la barra)
    if (prof) {
      for (let i = 0; i < 4 && h > PROF_H_MIN; i++) {
        fitStats(stats); placeSide(side, stats);
        const over = bar.getBoundingClientRect().bottom + PROF_GAP - prof.getBoundingClientRect().top;
        if (over <= 0.5) break;
        h = Math.max(PROF_H_MIN, h - over - 0.5); put(h);
      }
    }
    // 3) a máxima calidad: el personaje de referencia (HERO_REF) se dibuja a n píxeles de la pantalla por píxel de su
    //    hoja, el mayor con el que quepa en ART_MAX del interior del marco (ver drawAnims); si así llena menos de ART_MIN,
    //    el marco encoge hasta que lo llene, si para eso no tiene que perder más de un 8 % (si no, se queda: el personaje,
    //    algo más pequeño dentro, con más aura alrededor). Su interior, un número entero de píxeles de la pantalla
    const dpr = Math.min(3, window.devicePixelRatio || 1), bw = parseFloat(getComputedStyle(fr).borderTopWidth) || 0;
    let H1 = (h - 2 * bw) * dpr;
    const n = Math.floor((H1 * ART_MAX) / HERO_REF), down = (n * HERO_REF) / ART_MIN;
    if (n >= 1 && H1 > down && down >= H1 * 0.92) H1 = down;
    put(Math.max(Math.min(HERO_H_MIN, h), Math.ceil(H1 - 0.001) / dpr + 2 * bw));
    fitStats(stats); // (con el ancho definitivo, los nombres de los récords, a lo que quepa)
    placeSide(side, stats); // (y la columna, abajo, junto al botón Jugar)
    placeLobby(side); // (y el grupo, a la derecha de la tarjeta, con el conjunto centrado: 18-12-2026)
    if (prof) profInk(prof); // (la píldora del perfil: si el nombre ahora cabe o no, su última letra)
    fitCol(); // (la Colección, si está abierta, a la ventana)
  }
  UI._fitHero = fitHero;

  // ---------- Animación al abrir las ventanas (04-12-2026, a petición: primero «una animación fluida y suave», que las
  // subía unos 20 px mientras aparecían; ese mismo día, «un pequeño pop up ultra fluido desde el centro de la ventana») ----------
  // Con la Web Animations API (el.animate), solo opacidad y transform, que el navegador mueve en su propio hilo sin
  // volver a colocar nada: va fluida aunque la ventana sea grande (la Colección) y aunque la página esté ocupada
  // montándola. Al cerrarse, se quitan sin animación, como antes.
  //  - Al abrirse, cada ventana crece desde su propio centro, del 90 % a su tamaño, mientras aparece (winPopIn): el
  //    panel de las pantallas (#screen: Colección, Entrenamiento, Tienda…; y a pantalla completa, en móvil y Cuenta), las
  //    de dialog() (la tabla de tipos, el contenido de una caja, el QR, borrar la cuenta…) y las de la partida, modal()
  //    (subir de nivel, habilidad especial, pausa y resultados), cuyo fondo oscuro solo aparece. Solo al abrirse: si se
  //    redibuja abierta (la de una caja, tras abrir cajas; la de subir de nivel, al rebarajar), no se repite.
  //  - Si el panel ya estaba abierto y se cambia de pantalla (desde el menú, con «Volver» o desde otra pantalla), el
  //    título nuevo aparece subiendo un poco y el contenido, solo apareciendo (winAnim).
  // Lo que mide su tamaño en pantalla dentro de una ventana que crece (los lienzos de los personajes, que se dibujan a
  // su resolución, y la Colección, fitCol) lo mide sin esa escala: trueRect y winK, junto a drawFace.
  // (No sigue prefers-reduced-motion, como el resto del juego: ver css/style.css)
  const WIN_EASE = 'cubic-bezier(.16, 1, .3, 1)'; // (arranca rápido y frena suave al final)
  // (las animaciones de cada ventana se guardan en ella, el._win, para cortarlas si se abre otra seguida: preguntárselas
  // al navegador, getAnimations, le obliga a calcular ya el estilo de toda la pantalla recién montada, de 13 a 29 ms)
  const winStop = (el) => { if (el._win) for (const a of el._win) a.cancel(); el._win = []; winPops.delete(el); };
  function winAnim(el, from, ms) {
    if (!el || !el.animate) return;
    winStop(el); // (al abrir otra seguida, empieza de nuevo)
    el._win.push(el.animate([from, { opacity: 1, transform: 'none' }], { duration: ms, easing: WIN_EASE }));
  }
  // El crecimiento, con un muelle: casi entero en el primer 40 % del tiempo y, al final, se pasa un pelo (un 4 % de lo
  // que crece: un 0,4 % de su tamaño) y vuelve, que es lo que lo hace «pop» sin rebotar. Con linear() de CSS, que sigue
  // la curva del muelle punto a punto; donde no lo hay, una curva que se le parece
  const WIN_FROM = 0.9, WIN_POP_MS = 460, WIN_FADE_MS = 170;
  const WIN_SPRING = (() => {
    const z = 0.72, w = 8.6, wd = w * Math.sqrt(1 - z * z), N = 40, p = []; // (amortiguación y rigidez del muelle)
    for (let i = 0; i < N; i++) { const t = i / N; p.push(+(1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))).toFixed(4)); }
    const lin = 'linear(' + p.concat(1).join(', ') + ')';
    return window.CSS && CSS.supports && CSS.supports('animation-timing-function', lin) ? lin : 'cubic-bezier(.2, 1.12, .4, 1)';
  })();
  function winPopIn(el) {
    if (!el || !el.animate) return;
    winStop(el); // (al abrir otra seguida, empieza de nuevo)
    const list = el._win;
    list.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: WIN_FADE_MS, easing: 'ease-out' }));
    const a = el.animate([{ transform: `scale(${WIN_FROM})` }, { transform: 'scale(1)' }], { duration: WIN_POP_MS, easing: WIN_SPRING });
    list.push(a);
    winPops.add(el);
    // (al acabar, o al cortarla otra que empieza, deja de contar como que crece si no le queda ninguna en marcha)
    const done = () => { if (el._win === list) winPops.delete(el); };
    a.finished.then(done, done);
  }
  // una ventana que se abre (box) sobre su fondo oscuro (bg, que aparece)
  function winPop(bg, box) {
    winAnim(bg, { opacity: 0, transform: 'none' }, 200);
    if (box && box.classList.contains('panel')) winPopIn(box);
  }

  // ---------- Pantallas ----------
  // En escritorio, con una cuenta abierta, las pantallas se abren como ventanas emergentes (desde el 18-12-2026, a
  // petición: «ahora las ventanas pasarán a abrirse en formato pop up en mitad de la pantalla sobreponiéndose al menú
  // principal y dejando el menú principal en segundo plano y oscurecido»): #screen.docked, en medio de la ventana
  // (css/glass.css, «VENTANAS EMERGENTES»), con el menú entero detrás, quieto y oscurecido por #scr-veil (tocarlo cierra
  // la ventana, como «Volver» hasta el inicio). Hasta entonces, un panel a la derecha de la columna del protagonista, que
  // se apartaba a la izquierda, con el menú, la barra superior y el dock en uso. En móvil, y en la de Cuenta (sin sesión),
  // ocupan toda la pantalla en lugar del menú, como antes.
  const SCREENS = {};
  const docked = () => !!(curScreen && curScreen !== 'login' && D() && DESK.matches);
  // A pantalla completa (móvil y ventanas pequeñas), con una pantalla abierta, sin el dock (body.scr-llena; en
  // css/pixelglass.css, «MÓVIL: SIN EL DOCK CON UNA PANTALLA ABIERTA»): 18-12-2026, Sergio, con una foto de Ajustes en su
  // móvil: «que cuando se abra cualquier pestaña se quite la barra de abajo en dispositivos que ocupe mucho». Se vuelve
  // con «Volver»
  function applyDock() {
    const dock = docked();
    document.body.classList.toggle('scr-llena', !!curScreen && curScreen !== 'login' && !dock);
    $('#screen').classList.toggle('docked', dock);
    $('#menu').classList.toggle('hidden', !!curScreen && !dock);
    $('#scr-veil').classList.toggle('hidden', !dock);
    if (dock) renderMenu(); // el menú al día (marca la opción abierta)
  }
  // Con la Colección abierta (18-11-2026), para que vaya fluida: el fondo animado del menú se queda quieto (bgHold, ver
  // uiLoop) y no hay más animaciones que las de los personajes (las fotos que giran al pasar el ratón y la ficha:
  // #screen.scr-col y body.col-open, en css/style.css). Su diseño en pixel art es ya el de toda la web (ver «PIXEL ART EN
  // TODA LA WEB» en css/style.css)
  let bgHold = false, caseHold = false;
  // En móviles y tabletas (y en ventanas de móvil), con una pantalla abierta a pantalla completa (no a un lado del
  // protagonista, docked; Cuenta, la de entrar, sí se anima): el fondo, que queda tapado (casi opaca: css/pixelglass.css,
  // MÓVIL), tampoco se mueve. Así la tarjeta gráfica del móvil no pinta en cada fotograma algo que no se ve (16-12-2026,
  // con los fallos del móvil de Sergio)
  const LIGERO = window.matchMedia('(hover: none) and (pointer: coarse), (max-width: 720px), (max-height: 500px)');
  const bgTapado = () => !!(curScreen && curScreen !== 'login' && LIGERO.matches && !docked());
  function colMode(on) {
    bgHold = on;
    $('#screen').classList.toggle('scr-col', on);
    document.body.classList.toggle('col-open', on);
  }
  function openScreen(name, arg, noPush) {
    if (!noPush && curScreen) stack.push([curScreen, UI._arg]);
    curScreen = name; UI._arg = arg;
    colMode(name === 'collection');
    // lo de la pantalla anterior se quita ya: si no, el navegador lo volvería a medir entero al colocar el menú y el
    // panel (applyDock → fitHero) y al subir el panel arriba, para tirarlo justo después (abrir la Colección costaba el
    // doble). Ninguna pantalla usa lo que había antes (la Colección apunta aparte por dónde iba: colPos)
    colSave();
    $('#scr-body').textContent = '';
    const was = !$('#screen').classList.contains('hidden'); // (ya abierto: se cambia de pantalla)
    $('#screen').classList.remove('hidden');
    // (en Cuenta, sin sesión, no hay dock: ver css/glass.css)
    $('#screen').classList.toggle('scr-login', name === 'login');
    // (el Ranking, con su cabecera de dibujo: ver SCREENS.records)
    $('#screen').classList.toggle('scr-rank', name === 'records');
    applyDock();
    // el dock marca la pantalla abierta (en el panel ya lo hace renderMenu; a pantalla completa, aquí)
    if (D() && name !== 'login') Dock.go(dockKey());
    $('#screen').scrollTop = 0;
    SCREENS[name](arg);
    topbar();
    // al abrirse, el panel entero crece desde su centro (winPopIn); si ya estaba abierto, el título y el contenido nuevos
    // aparecen (winAnim). En el móvil, a pantalla completa (bgTapado), sin animación: la pantalla sale ya entera, como
    // las ventanas (ver dialog). 18-12-2026, Sergio: «soluciona un problema que hay en el móvil al abrir rankings que hace
    // un parpadeo». El menú se quitaba de golpe y la pantalla empezaba transparente: un fotograma con solo el fondo y,
    // mientras crecía, la tarjeta gráfica del móvil tenía que pintarla entera con todas sus capas (en el Ranking, la
    // cabecera con Shenlong y las bolas, los podios con sus chispas…) y se quedaba sin memoria, como con las ventanas
    if (bgTapado()) { winStop($('#screen')); winStop($('#scr-title')); winStop($('#scr-body')); }
    else if (!was) winPopIn($('#screen'));
    else { winAnim($('#scr-title'), { opacity: 0, transform: 'translateY(8px)' }, 320); winAnim($('#scr-body'), { opacity: 0, transform: 'none' }, 280); }
  }
  // pantalla del panel que marca el menú: la abierta o, si desde ella se abrió otra, la primera
  const dockRoot = () => (docked() ? (stack.length ? stack[0][0] : curScreen) : null);
  // desde el menú principal (sus opciones, el protagonista, los récords o la cuenta): abre la pantalla en lugar de la
  // que haya abierta (y «Volver» cierra el panel) o, si es la que ya está abierta (la marcada), cierra el panel
  const goScreen = (name, arg) => {
    if (dockRoot() === name) { UI.home(); return; }
    stack = []; openScreen(name, arg, true);
  };
  function closeScreen() {
    click();
    const prev = stack.pop();
    if (prev) { curScreen = null; openScreen(prev[0], prev[1], true); return; }
    UI.home();
  }
  UI.home = () => { colSave(); colMode(false); stack = []; curScreen = null; $('#screen').classList.add('hidden'); $('#screen').classList.remove('docked'); document.body.classList.remove('scr-llena'); $('#scr-veil').classList.add('hidden'); $('#menu').classList.remove('hidden'); renderMenu(); };
  function setScreen(title, html, noBack) {
    $('#scr-title').textContent = title;
    $('#scr-back').style.visibility = noBack ? 'hidden' : 'visible';
    $('#scr-body').innerHTML = html;
  }
  const refresh = () => { SCREENS[curScreen](UI._arg); topbar(); if (docked()) renderMenu(); };

  // ===== Cuenta =====
  SCREENS.login = () => {
    const list = Save.profiles();
    // (encima, el icono del juego: desde el 18-12-2026, la bola de dragón sobre la nube; del 17 al 18-12, el isotipo del sol)
    setScreen('Cuenta ninja', `<div class="panel login">
      <img class="lg-iso" src="assets/ui/marca/icono.png" alt="" width="347" height="256" draggable="false">
      <h3>Bienvenido a la aldea</h3>
      <p class="muted">Crea tu cuenta ninja o entra con una existente. El progreso (colección de ninjas, ShuriKoins, llaves y misiones) se guarda en este dispositivo.</p>
      <input id="lg-name" type="text" maxlength="16" placeholder="Nombre ninja" autocomplete="off">
      <input id="lg-pin" type="password" maxlength="8" placeholder="PIN opcional (no uses el de tu banco ni el de tu móvil)" inputmode="numeric">
      <div class="row" style="justify-content:center;margin-top:8px"><button class="btn big" id="lg-go">Entrar</button></div>
      <p id="lg-msg" class="yellow"></p>
      ${list.length ? '<div class="muted">Cuentas en este dispositivo:</div><div class="plist">' + list.map((p) => `<button class="btn ghost small" data-n="${escN(p.name)}">${escN(p.name)}${p.pin ? ' 🔒' : ''}</button>`).join('') + '</div>' : ''}
      <hr style="border-color:rgba(240,190,255,.25)">
      <h3>¿Vienes de otro dispositivo?</h3>
      <p class="muted">Pega el código de transferencia que generaste en Ajustes → Cuenta.</p>
      <textarea id="lg-code" placeholder="SS1-…"></textarea>
      <button class="btn blue" id="lg-imp">Importar progreso</button>
    </div>`, true);
    $('#lg-go').onclick = () => { const r = Save.login($('#lg-name').value, $('#lg-pin').value); if (!r.ok) { $('#lg-msg').textContent = r.msg; return; } SS.Audio.unlock(); applyVolume(); SS.Perf && SS.Perf.apply(D().settings); UI.home(); toast('¡Hola, ' + escN(D().name) + '!'); };
    $('#lg-name').onkeydown = (e) => { if (e.key === 'Enter') $('#lg-go').click(); };
    $$('.plist button').forEach((b) => (b.onclick = () => { $('#lg-name').value = b.dataset.n; $('#lg-pin').focus(); }));
    $('#lg-imp').onclick = () => { const r = Save.importCode($('#lg-code').value); toast(r.msg); if (r.ok) UI.home(); };
  };

  // ===== Jugar: entra directamente en partida =====
  // Con el personaje elegido y la técnica inicial que tiene elegida en su Entrenamiento (Save.startTech: la gratis de su
  // ficha o una comprada; las demás se consiguen al subir de nivel). El mapa de territorios y la pantalla de jutsus
  // iniciales se retiraron: están en _retirado/antes-de-partida-por-tiempo/. (Antes empezaba con las primeras de su
  // `pool`; y hasta el 29-11-2026, en el último territorio desbloqueado: ver _retirado/territorios/.)
  function playNow() {
    const d = D(), id = d.selected, ch = SS.CHARS[id];
    if (!ch || !d.chars[id] || !d.chars[id].owned) { toast('Necesitas un personaje para jugar.'); return; }
    // (y, con el Segundo movimiento inicial, desde el 10-12-2026, la segunda elegida detrás: Save.secondTech)
    const pick = [Save.startTech(id)], second = Save.secondTech(id);
    if (second) pick.push(second);
    d.chars[id].loadout = pick.slice(0, 1); Save.persist();
    startGame(pick);
  }

  // ===== Colección =====
  // Rediseñada el 17-11-2026. Arriba, las secciones por anime y una barra con el buscador, los filtros, el orden y el
  // progreso. Debajo, lo principal: la rejilla de personajes (agrupada por rareza, con la cabecera de cada grupo fija al
  // deslizar) y, a su derecha, la ficha del que se está viendo. En el panel de escritorio, si hay sitio (fitCol), la
  // barra se queda arriba y la rejilla y la ficha se deslizan cada una por su lado; si no (o en móvil), todo seguido,
  // con la ficha encima de la rejilla. Clic en una tarjeta: su ficha, sin redibujar la rejilla. Al pasar el ratón por
  // una tarjeta aparece encima de ella el botón «Seleccionar» (la pone en uso para combatir); en las que faltan,
  // «Conseguir» (lleva a las cajas de su anime en la Tienda; hasta el 01-12-2026, «Invocar», a su banner), y en la que
  // está en uso, «En uso». En pantallas táctiles, en la tocada.
  // Desde el 18-11-2026, en pixel art y sin más animaciones que las de los personajes (colMode, #screen.scr-col)
  let colSel = null;
  // Sección (anime) y filtros de la Colección; se recuerdan mientras el juego está abierto
  // (tipo: el del desplegable «Tipo», un id de SS.TIPOS; vacío, todos)
  const colF = { anime: 'all', rar: new Set(), tipo: '', fav: false, own: 'all', sort: 'rarity', dir: 1, q: '' };
  const ALL_ANIME = { id: 'all', name: 'Todos', icon: 'i_album', color: '#ffd84a' };
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const isOwned = (id) => !!(D().chars[id] && D().chars[id].owned);
  const colActive = () => !!(colF.rar.size || colF.tipo || colF.fav || colF.own !== 'all' || colF.q.trim());
  const inAnime = (id) => colF.anime === 'all' || (!!SS.CHARS[id] && SS.CHARS[id].anime === colF.anime);
  // (el tipo: con dos, vale cualquiera de los dos, el principal o el secundario)
  function colIds() {
    const q = norm(colF.q.trim()), tipo = colF.tipo;
    return SS.CHAR_ORDER.filter((id) => {
      const c = SS.CHARS[id];
      return inAnime(id) && (!colF.rar.size || colF.rar.has(c.rarity)) && (!tipo || (c.tipos || []).includes(tipo)) && (!colF.fav || Save.isFav(id)) && (colF.own === 'all' || (colF.own === 'owned') === isOwned(id)) && (!q || norm(c.name).includes(q) || norm(c.short).includes(q));
    });
  }
  const animeOf = (id) => SS.ANIMES.find((a) => a.id === SS.CHARS[id].anime) || ALL_ANIME;
  const colArrow = (k) => (colF.sort !== k ? '' : k === 'name' ? (colF.dir > 0 ? ' A-Z' : ' Z-A') : colF.dir > 0 ? ' ↑' : ' ↓');
  // lupa en pixel art (9 × 9) del buscador
  const SVG_FIND = '<svg viewBox="0 0 9 9" width="18" height="18" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 0H5V1H6V2H7V5H6V6H5V7H2V6H1V5H0V2H1V1H2ZM2 1V2H1V5H2V6H5V5H6V2H5V1Z" fill="currentColor" fill-rule="evenodd"/><path d="M6 6H7V7H8V8H9V9H7V8H6V7H5V6H6Z" fill="currentColor"/></svg>';
  const setFav = (b, on) => { b.classList.toggle('on', on); b.textContent = on ? '★' : '☆'; b.title = on ? 'Quitar de favoritos' : 'Añadir a favoritos'; };
  // botón que aparece sobre la tarjeta al pasar el ratón: Seleccionar (ponerlo en uso), En uso o Conseguir (si falta: lleva a
  // las cajas de su anime en la Tienda; hasta el 01-12-2026, «Invocar», a su banner de la Invocación). «Seleccionar» lleva
  // también «Elegir», que es lo que se ve en las tarjetas estrechas (móvil), donde la palabra larga no cabe: ver .cc-act .sh
  // (y «Conseguir», «Obtener», desde el 03-12-2026: en las estrechas se salía de la foto y tocaba sus bordes)
  const colAct = (id, o, use) => (!o ? `<button class="cc-act get" data-get="${id}" aria-label="Conseguir"><span class="lg">Conseguir</span><span class="sh">Obtener</span></button>` : use ? '<span class="cc-act on">En uso</span>' : `<button class="cc-act" data-use="${id}" aria-label="Seleccionar"><span class="lg">Seleccionar</span><span class="sh">Elegir</span></button>`);
  // El ancho de un nombre de tarjeta con letra de 10 px (en su idioma), para que en el móvil en horizontal, donde las
  // tarjetas son estrechas, encoja hasta caber entero en vez de cortarse (17-12-2026, revisión de errores: «Hashir…»,
  // «Hagoro…», «Mereo…»): --nw en el nombre, ver «.colx.mob .cc-nm» en css/pixelglass.css. Se miden todos de una vez,
  // en la página (con su font-size-adjust, que un lienzo no aplica), la primera vez que hacen falta, y otra vez cuando
  // acaban de cargar las letras
  let nmMap = null;
  function nmW(s) {
    if (!nmMap) {
      nmMap = new Map();
      const names = [...new Set(SS.CHAR_ORDER.map((id) => SS.CHARS[id].short))];
      const tr = (n) => (SS.I18N && SS.I18N.tr ? SS.I18N.tr(n) : n);
      const box = document.createElement('div');
      box.setAttribute('translate', 'no'); box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;pointer-events:none;font-weight:700;font-size:10px;font-family:var(--galmuri11);white-space:nowrap';
      box.innerHTML = names.map((n) => `<span style="display:block;width:max-content">${esc(tr(n))}</span>`).join('');
      document.body.append(box);
      [...box.children].forEach((e, i) => nmMap.set(names[i], Math.ceil(e.getBoundingClientRect().width + 1)));
      box.remove();
    }
    return nmMap.get(s) || 60;
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { nmMap = null; });
  function colCard(id) {
    const d = D(), c = SS.CHARS[id], s = d.chars[id], o = !!(s && s.owned), fav = Save.isFav(id), use = d.selected === id;
    // (mae-marco: con el Marco de maestría, 10-12-2026, el borde dorado)
    return `<div class="ccard rar${c.rarity}${o ? '' : ' locked'}${id === colSel ? ' sel' : ''}${use ? ' inuse' : ''}${o && Save.maeHas(id, 'marco') ? ' mae-marco' : ''}" data-id="${id}" tabindex="0" aria-label="${c.name}">`
      + `<div class="cc-art">${photo(id, 'hov')}${colAct(id, o, use)}</div><div class="cc-nm"><span style="--nw:${nmW(c.short)}">${c.short}</span></div>`
      + (o && s.rank ? `<div class="rk-stars">${'★'.repeat(s.rank)}</div>` : '')
      + (use ? '<span class="cur">EN USO</span>' : '') + (o ? '' : `<img class="lock mic" src="${SS.Icons.url('i_lock', 2)}" alt="Bloqueado" draggable="false">`)
      + `<button class="fav ${fav ? 'on' : ''}" data-fav="${id}" title="${fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}">${fav ? '★' : '☆'}</button></div>`;
  }
  // Rejilla filtrada: agrupada por rareza (con lo conseguido de cada grupo) u ordenada por nombre
  function colListHtml() {
    const ids = colIds();
    if (!ids.length) return `<div class="col-none"><p class="muted">Ningún personaje coincide con los filtros.</p>${colActive() ? '<button class="btn small ghost" data-clear>Quitar filtros</button>' : ''}</div>`;
    if (colF.sort === 'name') { ids.sort((a, b) => SS.CHARS[a].short.localeCompare(SS.CHARS[b].short, 'es') * colF.dir); return `<div class="col-cards">${ids.map(colCard).join('')}</div>`; }
    const rs = colF.dir > 0 ? SS.RARITY : SS.RARITY.slice().reverse();
    return rs.map((R) => {
      const g = ids.filter((id) => SS.CHARS[id].rarity === R.id);
      return g.length ? `<section class="col-group"><div class="col-gh rar${R.id}"><span class="rtext">${R.name}</span><span class="muted">${g.filter(isOwned).length}/${g.length}</span></div><div class="col-cards">${g.map(colCard).join('')}</div></section>` : '';
    }).join('');
  }
  // ---- Habilidades disponibles (al final de la ficha; desde el 08-12-2026, a petición) ----
  // Arriba, «Empieza con:» y el nombre de su técnica inicial en amarillo (la elegida en el Entrenamiento, Save.startTech;
  // si aún no lo tiene, la de serie de su ficha, Save.freeStart: el `start` de js/data/characters.js). Debajo, en una
  // cuadrícula de iconos iguales, todas las técnicas que puede usar en la partida (SS.charJutsus: las de su tipo que
  // tienen diseño), la inicial la primera y con borde dorado; las demás, por clase (TECH_ORDER). Todo sale de los datos
  // de las técnicas (SS.JUTSU y su perfil, SS.ATTACKS): un personaje o una técnica nuevos salen solos.
  // Al pasar el ratón por un icono (o al enfocarlo, o al tocarlo en pantallas táctiles), su ficha flotante (skTip): icono,
  // nombre, tipo, qué hace, su mecánica (el perfil), sus estadísticas en el nivel 1 y lo que da cada uno de sus 5 niveles.
  function colSkillsHtml(id) {
    const list = SS.charJutsus ? SS.charJutsus(id) : []; if (!list.length) return '';
    const owned = isOwned(id), cur0 = owned ? Save.startTech(id) : Save.freeStart(id), cur = list.includes(cur0) ? cur0 : null;
    const order = list.slice().sort((a, b) => (b === cur) - (a === cur) || tkRank(a) - tkRank(b));
    // (las aprendidas con un Pergamino de Técnicas, desde el 10-12-2026, con un pergamino pequeño en la esquina)
    const ch = SS.CHARS[id], lrn = (j) => !SS.jutsuFitsTipo(ch, j);
    return `<section class="cd-skills"><div class="sk-h"><small>Habilidades disponibles</small><span class="muted">${list.length}</span></div>`
      + (cur ? `<div class="sk-start"><span>Empieza con:</span> <b class="yellow">${SS.JUTSU[cur].name}</b></div>` : '')
      + `<div class="sk-grid">${order.map((j) => `<button type="button" class="sk-ic${j === cur ? ' start' : ''}${lrn(j) ? ' learned' : ''}" data-sk="${j}" aria-label="${SS.JUTSU[j].name}">${ic('j_' + j)}${lrn(j) ? `<img class="sk-pg" src="assets/tienda/pergaminos/${SS.JUTSU[j].tipo}.png" alt="" draggable="false">` : ''}</button>`).join('')}</div></section>`;
  }
  // ---- Técnicas de pergamino (10-12-2026, a petición; js/data/pergaminos.js) ----
  // Debajo de «Habilidades disponibles», si algún pergamino le sirve (SS.charPergs): cuántas ha aprendido de cuántas y
  // cada una (su icono, con su ficha flotante, su nombre, su tipo y cómo está): las aprendidas, «Aprendida mediante
  // pergamino»; las demás, «Requiere pergamino» (y «Hoy en la Tienda» si se vende hoy) y el botón de usar uno (si es tuyo
  // y tienes alguno) o de ir a la Tienda
  function colPergHtml(id) {
    const ps = SS.charPergs ? SS.charPergs(id) : []; if (!ps.length) return '';
    const own = isOwned(id), got = ps.filter((p) => Save.pergState(p.id, id) === 'learned').length;
    return `<section class="cd-perg"><div class="sk-h"><img class="cp-emb" src="assets/tienda/pergaminos/oscuro.png" alt="" draggable="false"><small>Técnicas de pergamino</small><span class="muted">${got}/${ps.length}</span></div><div class="cp-list">${ps.map((p) => {
      const J = SS.JUTSU[p.jutsu], on = Save.pergState(p.id, id) === 'learned', n = Save.pergCount(p.id);
      const act = on ? '' : own && n ? `<button class="btn small green cp-btn" data-cpuse="${p.id}">${pergImgHtml(p, 'cp-pg')}<span>Usar</span><b>x${fmt(n)}</b></button>`
        : `<button class="btn small blue cp-btn" data-cpshop="${p.id}">${pergImgHtml(p, 'cp-pg')}<span>Tienda</span></button>`;
      return `<div class="cp-row${on ? ' on' : ''}"${pergStyle(p)}><button type="button" class="sk-ic" data-sk="${p.jutsu}" aria-label="${J.name}">${ic('j_' + p.jutsu)}</button>`
        + `<div class="cp-b"><b>${J.name}</b><span class="cp-tags">${tipoHtml(J.tipo, 'xs')}${catHtml(jCat(J), 'xs')}<span class="cp-st">${on ? '✓ Aprendida mediante pergamino' : 'Requiere pergamino'}</span>${!on && SS.pergOnSale(p.id) ? '<span class="pi-sale">Hoy en la Tienda</span>' : ''}</span></div>${act}</div>`;
    }).join('')}</div></section>`;
  }
  // Estadísticas de una técnica en su nivel 1 (las de su perfil con los números propios del ataque y la mejora del nivel
  // 1, SS.Weapons.stats; sin las del personaje): solo las que tiene su perfil
  const SK_STATS = [
    ['dmg', 'Daño', (v) => Math.round(v)],
    ['cd', 'Recarga', (v) => sec(v)],
    ['n', 'Cantidad', (v) => v, (b) => b.n != null],
    ['len', 'Alcance', (v) => Math.round(v)],
    ['range', 'Alcance', (v) => Math.round(v), (b) => b.range != null && b.len == null],
    ['r', 'Radio', (v) => Math.round(v)],
    ['w', 'Anchura', (v) => Math.round(v)],
    ['spd', 'Velocidad', (v) => Math.round(v)],
    ['seek', 'Detección', (v) => Math.round(v)],
    ['dur', 'Duración', (v) => sec(v)],
    ['rate', 'Ataca cada', (v) => sec(v)],
    ['jump', 'Propagación', (v) => Math.round(v)],
    ['pull', 'Atracción', (v) => Math.round(v)],
    ['bounce', 'Rebotes', (v) => v, (b, s) => s.bounce > 0],
  ];
  const sec = (v) => (+v.toFixed(2)).toLocaleString('es-ES') + ' s';
  function skStats(J) {
    const pr = SS.ATTACKS && SS.ATTACKS[J.prof]; if (!pr || !SS.Weapons || !SS.Weapons.stats) return [];
    const b = Object.assign({}, pr.base, J.base || {}), s = SS.Weapons.stats(pr, 1, {}, J.base);
    return SK_STATS.filter(([k, , , has]) => (has ? has(b, s) : b[k] != null) && s[k] != null).map(([k, l, f]) => [l, f(s[k])]);
  }
  function skTipHtml(j) {
    const J = SS.JUTSU[j]; if (!J) return '';
    const pr = (SS.ATTACKS && SS.ATTACKS[J.prof]) || {}, cat = pr.color || '#9a9aa6', st = skStats(J);
    return `<div class="hd-head"><div class="hd-ic" style="--cat:${cat}">${ic('j_' + j)}</div><div class="hd-nm"><h3>${J.name}</h3><div class="hd-tags">${tiposHtml(jTipos(J), 'xs')}${catHtml(jCat(J), 'xs')}</div></div></div>`
      + `<p class="hd-desc">${J.desc || ''}</p>`
      + `<div class="sk-sec"><small>Mecánica</small><span class="lvt k-act" style="--cat:${cat}"><b>Activa</b> · ${tkKind(J)}</span>${pr.desc && pr.desc !== J.desc ? `<p class="hd-desc">${pr.desc}</p>` : ''}</div>`
      + (st.length ? `<div class="sk-sec"><small>Estadísticas base (nivel 1)</small><div class="sk-st">${st.map(([l, v]) => `<div><small>${l}</small><b>${v}</b></div>`).join('')}</div></div>` : '')
      + `<div class="sk-sec"><small>Mejoras por nivel</small><ol class="hd-lv">${(J.t || []).map((t, i) => `<li><b>${i + 1}</b><span>${t}</span></li>`).join('')}</ol></div>`;
  }
  // La ficha flotante de un objeto (10-12-2026, a petición: «cuando se pase por encima de los objetos, que salga una
  // descripción de lo que hace»): su icono, su nombre, su clase y lo que hace. Sale en los objetos de la Tienda, en los
  // del Objeto inicial del Entrenamiento y en la habilidad especial de la pausa (data-obj, data-oinfo o data-tobj)
  function objTipHtml(o) {
    const X = SS.SPECIALS[o]; if (!X) return '';
    return `<div class="hd-head"><div class="hd-ic ot-ic" style="--cat:${X.color}">${ic('s_' + o)}</div><div class="hd-nm"><h3>${X.name}</h3><span class="ot-k" style="--oc:${X.color}">${SS.objKindTxt(o)}</span></div></div>`
      + `<p class="hd-desc">${pasDesc(X.desc)}</p>`;
  }
  const tipHtml = (el) => (el.dataset.sk ? skTipHtml(el.dataset.sk) : objTipHtml(el.dataset.obj || el.dataset.oinfo || el.dataset.tobj));
  const TIP_SEL = '.sk-ic, [data-oinfo], [data-tobj]'; // (lo que tiene ficha flotante: tocarlo no la cierra)
  // la ficha flotante: una sola, en <body>, junto al icono (encima o debajo, donde quepa, y sin salirse de la pantalla)
  let skTipEl = null, skAnchor = null;
  function skTipHide() { skAnchor = null; if (skTipEl) skTipEl.classList.remove('show'); }
  function skTipShow(el) {
    if (!skTipEl) { skTipEl = document.createElement('div'); skTipEl.id = 'sk-tip'; skTipEl.className = 'panel'; skTipEl.setAttribute('role', 'tooltip'); document.body.appendChild(skTipEl); }
    skAnchor = el;
    skTipEl.innerHTML = tipHtml(el);
    skTipEl.classList.add('show');
    const M = 8, r = el.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    skTipEl.style.maxHeight = (vh - 2 * M) + 'px';
    const tr = skTipEl.getBoundingClientRect(), w = tr.width, h = tr.height;
    // a un lado del icono (derecha o izquierda) si cabe; si no, encima o debajo
    let x, y;
    if (r.right + M + w <= vw - M || r.left - M - w >= M) {
      x = r.right + M + w <= vw - M ? r.right + M : r.left - M - w;
      y = r.top + r.height / 2 - h / 2;
    } else {
      x = r.left + r.width / 2 - w / 2;
      y = r.top - M - h >= M ? r.top - M - h : r.bottom + M;
    }
    x = Math.max(M, Math.min(x, vw - M - w)); y = Math.max(M, Math.min(y, vh - M - h));
    skTipEl.style.left = Math.round(x) + 'px'; skTipEl.style.top = Math.round(y) + 'px';
  }
  // onPick(j): si tocar un icono elige esa técnica (el Movimiento Inicial del Entrenamiento): con el ratón, al pulsarlo;
  // en pantallas táctiles, el primer toque enseña su ficha flotante y el segundo, sobre el mismo, la elige
  function bindColSkills(root, onPick) {
    skTipHide();
    for (const b of $$('.sk-ic', root)) {
      // con el ratón, al pasar por encima; con el teclado, al enfocarlo; al tocarlo (pantallas táctiles), se abre o se
      // cierra (los toques no cuentan como pasar por encima: si no, se abriría y se cerraría en el mismo toque)
      b.onpointerenter = (e) => { if (e.pointerType === 'mouse') skTipShow(b); };
      b.onpointerleave = (e) => { if (e.pointerType === 'mouse') skTipHide(); };
      b.onfocus = () => { if (b.matches(':focus-visible')) skTipShow(b); };
      b.onblur = skTipHide;
      b.onclick = (e) => {
        e.stopPropagation();
        const touch = !matchMedia('(hover: hover)').matches;
        if (onPick && (!touch || skAnchor === b)) { skTipHide(); onPick(b.dataset.sk || b.dataset.obj); return; }
        if (skAnchor === b && touch) skTipHide(); else skTipShow(b);
      };
    }
  }
  // la de un objeto que, al tocarlo, hace otra cosa (en la Tienda, abrir su ventana) o nada: con el ratón, al pasar por
  // encima, y con el teclado, al enfocarlo (tocarlo en pantallas táctiles la abre o la cierra si no hace otra cosa)
  function bindObjTip(el, tapToggle) {
    el.onpointerenter = (e) => { if (e.pointerType === 'mouse') skTipShow(el); };
    el.onpointerleave = (e) => { if (e.pointerType === 'mouse') skTipHide(); };
    el.onfocus = () => { if (el.matches(':focus-visible')) skTipShow(el); };
    el.onblur = skTipHide;
    if (tapToggle) el.onclick = () => { if (matchMedia('(hover: hover)').matches) return; if (skAnchor === el) skTipHide(); else skTipShow(el); };
  }
  addEventListener('scroll', () => { if (skAnchor) skTipHide(); }, true);
  addEventListener('resize', () => { if (skAnchor) skTipHide(); });
  document.addEventListener('pointerdown', (e) => { if (skAnchor && !e.target.closest(TIP_SEL)) skTipHide(); }, true);
  // ---- Su habilidad pasiva (09-12-2026, a petición; SS.PASIVAS, js/data/pasivas.js) ----
  // Bajo sus tipos, la tenga o no: «Habilidad pasiva», su nombre y lo que hace, en una caja de cristal. (Los « %» van con
  // espacio de no separación, para que el número no se quede en una línea y el % en otra)
  const pasDesc = (t) => String(t).replace(/ %/g, '\u00a0%');
  function colPasivaHtml(id) {
    const pv = SS.pasivaOf && SS.pasivaOf(id); if (!pv) return '';
    return `<div class="cd-pas"><small>Habilidad pasiva</small><b>${pv.name}</b><span class="cd-pas-d">${pasDesc(pv.desc)}</span></div>`;
  }
  // ---- Pruebas de Dominio (11-12-2026, a petición; js/data/dominio.js) ----
  // la unidad del contador de la parte k de la prueba P («586 / 750 enemigos»)
  const domUnit = (P, k) => SS.DOMINIO.unidad[P.k === 'all' ? P.parts[k].k : P.k] || '';
  // los contadores de un nivel T (de Save.dom: D) con su barra: uno por parte (dos en las de varios objetivos)
  const domCounts = (D, T) => T.meta.map((m, k) => {
    const h = Math.min(D.have[k] || 0, m);
    return `<div class="dom-bar"><i style="width:${((h / m) * 100).toFixed(1)}%"></i></div><div class="dom-c"><b>${fmt(h)} / ${fmt(m)}</b> <span class="dom-u">${domUnit(D.P, k)}</span></div>`;
  }).join('');
  // En la ficha: su prueba, con los tres niveles (lo que pide cada uno, para qué rango, su barra, cuánto lleva y si está
  // completado). Si aún no tiene al personaje, empieza a contar al conseguirlo
  function colDomHtml(id) {
    const D = Save.dom(id); if (!D) return '';
    const st = Save.charState(id);
    const tiers = D.tiers.map((T) => {
      const pre = !T.done && st.owned && st.rank >= T.N.rank; // (ya tenía ese rango de antes de las pruebas)
      return `<div class="dom-t${T.done ? ' done' : ''}" style="--dc:${T.N.color}">
        <div class="dom-tt"><div class="dom-th"><small class="dom-k">Dominio ${T.N.n}</small><span class="dom-st">${T.done ? '<i>✓</i><span>Completado</span>' : Math.floor(T.pct * 100) + '%'}</span></div><b>${T.N.name}</b><small>${pre ? 'Ya tenía el rango ' + SS.RANKS[T.N.rank] : 'Para ascender a ' + SS.RANKS[T.N.rank]}</small></div>
        <p class="dom-req">${SS.domTxt(D.P, T.meta.length > 1 ? T.meta : T.meta[0], fmt)}</p>
        ${domCounts(D, T)}</div>`;
    }).join('');
    return `<div class="cd-dom"><div class="dom-h">${ic('i_dominio')}<div class="dom-ht"><small>Pruebas de Dominio</small><b>${D.P.name}</b></div></div>
      ${tiers}
      <small class="dom-foot">${st.owned ? 'El progreso es suyo para siempre y cuenta desde ya, sin esperar al rango. No cuenta el Desafío semanal.' : 'Empieza a contar cuando lo consigas.'}</small></div>`;
  }
  // bajo el botón de Ascender apagado: qué nivel de su prueba le falta y cuánto lleva (T: de Save.rankBlock)
  function domLockHtml(id, T) {
    const D = Save.dom(id);
    return `<div class="dom-lock" style="--dc:${T.N.color}">${ic('i_lock')}<div><span>Para ascender a ${SS.RANKS[T.N.rank]}, completa el Dominio ${T.N.n} — ${T.N.name}:</span> <b>${SS.domTxt(D.P, T.meta.length > 1 ? T.meta : T.meta[0], fmt)}</b> <span class="dom-lock-c">${T.meta.map((m, k) => fmt(Math.min(D.have[k] || 0, m)) + ' / ' + fmt(m)).join(' · ')}</span></div></div>`;
  }
  // ---- Su voluntad (09-12-2026, a petición; SS.VOLUNTADES, js/data/voluntades.js) ----
  // Una estadística como se enseña en la ficha (las de SS.willBase: vida en puntos; velocidad, daño y crítico en %;
  // regeneración por segundo)
  // (atk y matk: el Ataque y el Ataque Mágico, desde el 11-12-2026, en %, como el Daño de antes)
  const WILL_FMT = { hp: (v) => fmt(v), spd: (v) => Math.round(v * 100) + '%', dmg: (v) => Math.round(v * 100) + '%', atk: (v) => Math.round(v * 100) + '%', matk: (v) => Math.round(v * 100) + '%', armor: (v) => String(Math.round(v)), regen: (v) => +v.toFixed(2) + '/s', crit: (v) => Math.round(v * 100) + '%' };
  // «▲ Daño +10 %» y «▼ Vida −10 %» de una voluntad (cada trozo en su elemento, para que se traduzca: js/i18n.js); short:
  // sin las cifras (las tarjetas de la ventana)
  function willModsHtml(V, short) {
    if (!V.up) return `<span class="w-eq">${short ? 'Neutral' : 'Sin cambios en sus estadísticas'}</span>`;
    // (en las tarjetas, short, el nombre corto si lo tiene: «At. Mágico»; 11-12-2026)
    const one = (k, s) => `<span class="${s > 0 ? 'w-up' : 'w-dn'}"><i>${s > 0 ? '▲' : '▼'}</i><span>${(short && SS.WILL_STATS[k].short) || SS.WILL_STATS[k].name}</span>${short ? '' : `<b>${SS.willAmount(k, s)}</b>`}</span>`;
    return one(V.up, 1) + one(V.down, -1);
  }
  // (Hasta la noche del 10-12-2026, cada voluntad llevaba su emoji delante del nombre, willEmo: en la ficha, en la ventana
  // para cambiarla, en el aviso al cambiarla y en la pausa. Se quitaron todos a petición; el `emoji` sigue en sus datos)
  // En la ficha, bajo el rango: su voluntad activa (la innata, si no es suyo), qué sube y qué baja y su frase. Si es suyo
  // (Voluntades 2.0, 11-12-2026), debajo, su innata y su adquirida, una al lado de la otra: la que no está activa se activa
  // gratis con un toque (Save.useWill); y el botón para despertar otra con un Sello de Voluntad («✦ Cambiar voluntad»,
  // con los sellos que tienes)
  function colWillHtml(id, owned) {
    const wid = Save.willOf(id), V = SS.VOL[wid], inn = SS.willInnate(id), adq = owned ? Save.willAdq(id) : null;
    const src = (k, w, name) => `<button class="cw-s${w === wid ? ' on' : ''}"${w ? ` data-ws="${w}"` : ' disabled'}${w && w !== wid ? ' title="Activar gratis"' : ''}><small>${k}</small><b>${name}</b></button>`;
    return `<div class="cd-will"><div class="cw-h"><img class="cw-emb" src="assets/tienda/voluntad/voluntad.png" alt="" draggable="false"><small>${owned ? 'Voluntad activa' : 'Voluntad innata'}</small></div>
      <div class="cw-name"><b>${V.name}</b>${owned ? `<em class="cw-tag${wid === inn ? '' : ' adq'}">${wid === inn ? 'Innata' : 'Adquirida'}</em>` : ''}</div>
      <div class="cw-mods">${willModsHtml(V)}</div>
      <span class="cw-d">${V.desc}</span>
      ${owned ? `<div class="cw-src">${src('Innata', inn, SS.VOL[inn].name)}${src('Adquirida', adq, adq ? SS.VOL[adq].name : 'Ninguna')}</div>
      <button class="btn cw-btn" id="ch-will"><i class="cw-star">✦</i><span>Cambiar voluntad</span><span class="cw-n">${ic('v_sello')}<b>×${fmt(Save.sellos())}</b></span></button>` : ''}</div>`;
  }
  // activa gratis su voluntad innata o su adquirida (wid) y rehace la pantalla
  function willUse(id, wid) {
    const r = Save.useWill(id, wid);
    if (!r.ok) { toast(r.msg); return false; }
    SS.Audio.sfx('levelup');
    refresh();
    return true;
  }
  // Ventana para cambiarla: a la izquierda, las 43 en grupos según la estadística que suben (▲ Vida, ▲ Velocidad…; la
  // activa, «Activa»; la innata, «Innata»; la adquirida, «Adquirida»; las que no se pueden elegir, apagadas, con el porqué
  // al pasar el ratón); a la derecha, cómo quedan sus estadísticas con la elegida (antes → después, o «Sin cambios»), la
  // activa y la nueva, su frase y el botón: la innata y la adquirida se activan gratis; otra gasta un sello y pasa a ser la
  // adquirida (sin sellos, lleva a la Tienda). Elegir otra solo rehace la derecha (la lista no se mueve)
  function willDialog(id) {
    const ch = SS.CHARS[id], cur = Save.willOf(id), inn = SS.willInnate(id), adq = Save.willAdq(id);
    const card = (X) => {
      const off = SS.willBlocked(id, X.id);
      const tags = (X.id === cur ? '<em class="wv-tag w-act">Activa</em>' : '') + (X.id === inn ? '<em class="wv-tag inn">Innata</em>' : '') + (X.id === adq ? '<em class="wv-tag adq">Adquirida</em>' : '');
      return `<button class="wv${X.id === cur ? ' cur on' : ''}${off ? ' off' : ''}" data-w="${X.id}"${off ? ` title="${off}"` : ''}>${tags ? `<span class="wv-tags">${tags}</span>` : ''}<b>${X.name}</b><span class="wv-m">${willModsHtml(X, true)}</span></button>`;
    };
    // (los grupos: uno por estadística, en su orden, y la neutra al final)
    const groups = SS.WILL_ORDER.map((k) => [`<i>▲</i><span>${SS.WILL_STATS[k].name}</span>`, SS.VOLUNTADES.filter((X) => X.up === k)])
      .concat([['<span>Neutral</span>', SS.VOLUNTADES.filter((X) => !X.up)]]).filter((g) => g[1].length);
    const m = dialog(`<div class="panel mbox will-box" data-id="${id}">
      <div class="wd-h"><img class="wd-emb" src="assets/tienda/voluntad/voluntad.png" alt="" draggable="false"><div class="wd-t"><small>Cambiar voluntad</small><h2>${ch.name}</h2><span class="muted">Despertar una voluntad nueva gasta un Sello de Voluntad y sustituye a la adquirida. Cambiar entre la innata y la adquirida es gratis.</span></div><div class="wd-have" title="Sellos de Voluntad">${ic('v_sello')}<b>×${fmt(Save.sellos())}</b></div></div>
      <div class="wd-body"><div class="wd-grid">${groups.map(([h, L]) => `<div class="wd-gh">${h}</div>${L.map(card).join('')}`).join('')}</div><div class="wd-prev"></div></div></div>`);
    const prev = $('.wd-prev', m);
    const show = (wid) => {
      $$('.wv', m).forEach((b) => b.classList.toggle('on', b.dataset.w === wid));
      prev.innerHTML = willPrevHtml(id, wid);
      prev.scrollTop = 0;
      $('#wd-close', prev).onclick = () => { click(); closeDialog(); };
      const go = $('#wd-go', prev); if (go) go.onclick = () => {
        const r = Save.setWill(id, wid);
        if (!r.ok) { toast(r.msg); return; }
        SS.Audio.sfx('levelup'); closeDialog();
        refresh();
      };
      const use = $('#wd-use', prev); if (use) use.onclick = () => { if (willUse(id, wid)) closeDialog(); };
      const shop = $('#wd-shop', prev); if (shop) shop.onclick = () => { click(); closeDialog(); openScreen('shop', 'sellos'); };
    };
    $$('.wv', m).forEach((b) => (b.onclick = () => { if (b.classList.contains('on')) return; click(); show(b.dataset.w); }));
    show(cur);
    const on = $('.wv.on', m); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  // La parte derecha de la ventana con la voluntad wid elegida
  function willPrevHtml(id, wid) {
    const st = Save.charState(id), cur = Save.willOf(id), C = SS.VOL[cur], V = SS.VOL[wid], n = Save.sellos();
    const inn = SS.willInnate(id), adq = Save.willAdq(id);
    const A = SS.willBase(id, st.rank, cur), B = SS.willBase(id, st.rank, wid), why = SS.willBlocked(id, wid);
    // (las siete de la ficha, SS.STATS: desde el 11-12-2026, el Ataque y el Ataque Mágico en vez del Daño)
    const stats = SS.STATS.map(({ id: k, name }) => {
      const a = WILL_FMT[k](A[k]), b = WILL_FMT[k](B[k]), same = a === b;
      return `<div class="${same ? '' : B[k] > A[k] ? 'w-up' : 'w-dn'}"><small>${name}</small><b>${b}</b><span>${same ? 'Sin cambios' : a + ' → ' + b}</span></div>`;
    }).join('');
    let btn, note = '', note2 = '';
    if (wid === cur) btn = '<button class="btn wd-go" disabled>Es su voluntad activa</button>';
    else if (wid === inn || wid === adq) {
      btn = '<button class="btn green wd-go" id="wd-use"><i class="cw-star">✦</i><span>Activar gratis</span></button>';
      note = wid === inn ? 'Es su voluntad innata: puedes volver a ella gratis cuando quieras.' : 'Es su voluntad adquirida: puedes volver a ella gratis cuando quieras.';
    } else if (why) { btn = '<button class="btn wd-go" disabled>No disponible</button>'; note = why; }
    else if (n < 1) { btn = `<button class="btn blue wd-go" id="wd-shop">${ic('v_sello')}<span>Conseguir Sellos en la Tienda</span></button>`; note = 'No tienes Sellos de Voluntad.'; }
    else {
      btn = `<button class="btn green wd-go" id="wd-go"><i class="cw-star">✦</i><span>Cambiar voluntad</span><span class="cw-n">${ic('v_sello')}<b>×${fmt(n)}</b></span></button>`;
      note = n === 1 ? 'Gastarás tu único Sello de Voluntad.' : `Gastarás 1 de tus ${fmt(n)} Sellos de Voluntad.`;
      if (adq) note2 = `Sustituirá a ${SS.VOL[adq].name} como su voluntad adquirida.`;
    }
    return `<div class="wd-stats">${stats}</div>
      <div class="wd-cmp"><div class="wd-was"><small>Voluntad activa</small><div class="wd-wn"><b>${C.name}</b></div></div><i class="wd-arrow">→</i><div class="wd-new"><small>Nueva voluntad</small><div class="wd-wn"><b>${V.name}</b></div><div class="cw-mods">${willModsHtml(V)}</div></div></div>
      <div class="wd-src"><span><small>Innata</small><b>${SS.VOL[inn].name}</b></span><span><small>Adquirida</small><b>${adq ? SS.VOL[adq].name : 'Ninguna'}</b></span></div>
      <p class="wd-d">${V.desc}</p>
      ${note ? `<p class="wd-note${why && wid !== cur && wid !== inn && wid !== adq ? ' bad' : ''}">${note}</p>` : ''}${note2 ? `<p class="wd-note">${note2}</p>` : ''}
      <div class="row wd-btns"><button class="btn ghost" id="wd-close">Cerrar</button>${btn}</div>`;
  }
  // Ficha del personaje que se está viendo
  function colDetailHtml(id) {
    const d = D(), ch = SS.CHARS[id], st = Save.charState(id), owned = st.owned, A = animeOf(id), use = d.selected === id, fav = Save.isFav(id);
    // sus estadísticas con el rango y su voluntad (09-12-2026: la que sube, en verde con ▲; la que baja, en rojo con ▼).
    // Desde el 11-12-2026, las siete (SS.STATS): el Ataque y el Ataque Mágico en vez del Daño (una voluntad de daño mueve
    // los dos) y, debajo, su especialización (SS.repartoOf: «Físico puro»…)
    const V = SS.VOL[Save.willOf(id)], W = SS.willBase(id, st.rank, V.id);
    const stats = SS.STATS.map((S) => [S.name, WILL_FMT[S.id](W[S.id]), V.up === S.will ? 'w-up' : V.down === S.will ? 'w-dn' : '', S.id]);
    const esp = SS.repartoOf ? SS.repartoOf(ch.stats.atk || 1, ch.stats.matk || 1) : null;
    // (hasta el 04-12-2026, al final, «Técnicas»: su técnica inicial y sus favoritas, con su tipo; quitado a petición. La
    // técnica inicial se ve y se cambia en el Entrenamiento. Desde el 08-12-2026, al final, «Habilidades disponibles»:
    // colSkillsHtml, abajo)
    // sus tipos (tabla de tipos), con el botón de la tabla al lado (desde el 04-12-2026, a petición, solo eso: sin «Recibe
    // más/menos daño de», que sigue en la tabla de la pausa y del Entrenamiento)
    const nt = (ch.tipos || []).length;
    const lock = owned && st.rank < 5 ? Save.rankBlock(id) : null; // (su Prueba de Dominio, si no le deja ascender: colDomHtml)
    const tipos = nt ? `<div class="cd-tipos"><div class="cd-tp"><small>${nt > 1 ? 'Tipos' : 'Tipo'}</small>${tiposHtml(ch.tipos)}<button class="btn small ghost" id="ch-tipos">Tabla de tipos</button></div></div>` : '';
    // (desde el 04-12-2026, a petición, sin «Cuerpo a cuerpo» / «A distancia» junto a la rareza y sin la descripción del
    // personaje; role y desc siguen en js/data/characters.js, pero ya no se enseñan)
    // (con el Marco de maestría, su marco dorado; con el Título de maestro, «Maestro» junto a su rareza; y, si ya ha jugado
    // con él, su maestría: colMaeHtml. 10-12-2026)
    return `<div class="cd-art frame rar${ch.rarity}${owned ? maeCls(id) : ''}">${showArt(id, 'big' + (owned ? '' : ' silhouette'), animCycle(id), true, true)}</div>
      <div class="cd-name"><h3>${ch.name}</h3><button class="fav big ${fav ? 'on' : ''}" id="ch-fav" title="${fav ? 'Quitar de favoritos' : 'Añadir a favoritos'}">${fav ? '★' : '☆'}</button></div>
      <div class="cd-tags"><span class="rtag rar${ch.rarity}">${RN(ch.rarity).name}</span><span class="cd-anime" data-ctx="serie">${ic(A.icon)}${A.name}</span>${owned && Save.maeHas(id, 'titulo') ? `<span class="mae-tit">${ic('m_titulo')}Maestro</span>` : ''}</div>
      ${tipos}
      ${owned ? colMaeHtml(id) : ''}
      ${colPasivaHtml(id)}
      ${owned ? `<div class="cd-act">${use ? '<span class="cd-inuse">En uso</span>' : '<button class="btn" id="ch-sel">Seleccionar</button>'}</div>
        <div class="cd-stats">${stats.map(([k, v, c, sid]) => `<div class="st-${sid}${c ? ' ' + c : ''}"${c ? ` title="${c === 'w-up' ? 'Sube por su voluntad' : 'Baja por su voluntad'}"` : ''}><small>${k}</small><b>${v}${c ? `<i>${c === 'w-up' ? '▲' : '▼'}</i>` : ''}</b></div>`).join('')}</div>
        ${esp ? `<div class="cd-esp"><small>Estilo de combate</small><b>${esp.name}</b></div>` : ''}
        <div class="cd-rank"><span>Rango <b>${SS.RANKS[st.rank]}</b></span><span class="cd-pips" title="Rango ${st.rank} de 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= st.rank ? 'on' : ''}"></i>`).join('')}</span>${st.rank < 5 ? (lock ? `<button class="btn small blue dom-off" id="ch-rank" disabled>${ic('i_lock')}<span>Ascender a ${SS.RANKS[st.rank + 1]}</span></button>` : `<button class="btn small blue" id="ch-rank">Ascender · ${fmt(SS.rankCost(ch.rarity, st.rank))} ShuriKoins</button>`) : '<span class="yellow">MÁX</span>'}</div>
        ${lock ? domLockHtml(id, lock) : ''}
        <div class="cd-note muted">Cada rango: +7% vida, ataque y ataque mágico</div>
        ${colWillHtml(id, true)}`
      // (sin él: de qué cajas sale y su probabilidad en cada una; hasta el 01-12-2026, la de la Invocación; y desde el
      // 09-12-2026, debajo, su voluntad innata)
      : `<div class="cd-get"><div>${ic('k_' + SS.BOXES.reduce((a, B) => (SS.boxOdds(ch.anime, B.id).per[ch.rarity] > SS.boxOdds(ch.anime, a.id).per[ch.rarity] ? B : a)).key)} Consíguelo en las cajas de <b data-ctx="serie">${A.name}</b> en la Tienda</div><div class="muted cd-odds">Probabilidad en cada caja: ${SS.BOXES.map((B) => `<span class="nw"><span class="rtext rar${B.rar}">${B.cat}</span> <b class="yellow">${pct(SS.boxOdds(ch.anime, B.id).per[ch.rarity])}%</b></span>`).join(' · ')}</div><button class="btn blue" id="ch-shop">Ir a la Tienda</button></div>${colWillHtml(id, false)}`}
      ${colDomHtml(id)}
      ${colSkillsHtml(id)}
      ${colPergHtml(id)}`;
  }
  SCREENS.collection = (selId) => {
    const d = D();
    const anime = SS.ANIMES.find((a) => a.id === colF.anime) || ALL_ANIME, col = Save.collection(colF.anime);
    const tabs = `<div class="col-tabs">${[ALL_ANIME].concat(SS.ANIMES).map((A) => { const p = Save.collection(A.id); return `<button class="atab ${colF.anime === A.id ? 'on' : ''}" data-anime="${A.id}" data-ctx="serie" style="--ac:${A.color}" title="${A.name}">${ic(A.icon)}<span class="at-t"><span class="an">${A.name}</span><small>${p.total ? p.chars + '/' + p.total : 'Próximamente'}</small></span></button>`; }).join('')}</div>`;
    // Sección sin personajes todavía (o ningún personaje en el juego)
    if (!col.total) {
      const txt = colF.anime === 'all' ? 'Todavía no hay personajes: los nuevos llegarán en una próxima actualización.' : 'Próximamente: los personajes de ' + anime.name + ' llegarán en una próxima actualización.';
      setScreen('Colección', `<div class="colx"><div class="cx-top">${tabs}</div><div class="panel box col-empty" data-ctx="serie">${SS.Icons.img(anime.icon, 4)}<h3>${anime.name}</h3><p class="muted">${txt}</p></div></div>`);
      bindColTop();
      return;
    }
    selId = selId || colSel || d.selected;
    if (!SS.CHARS[selId]) selId = SS.CHAR_ORDER.find(inAnime) || SS.CHAR_ORDER[0];
    colSel = selId; UI._arg = selId;
    // al volver a la misma sección (al redibujarla, p. ej. tras ascender, o al abrirla otra vez) cada columna sigue por
    // donde iba: colPos, que se apunta al salir de la Colección (colSave), así no hace falta conservar la pantalla anterior
    colSave();
    const keepL = colPos.sec === colF.anime ? colPos.top : null, keepD = colPos.id === selId ? colPos.dtop : 0;
    const chip = (attr, label, on, cls = '') => `<button class="chip ${cls} ${on ? 'on' : ''}" ${attr}>${label}</button>`;
    const bar = `<div class="cx-bar panel">
      <div class="cx-row">
        <label class="cx-search">${SVG_FIND}<input type="text" id="col-q" placeholder="Buscar personaje…" value="${esc(colF.q)}" autocomplete="off" spellcheck="false" aria-label="Buscar personaje"><button class="cx-x" type="button" title="Borrar la búsqueda" ${colF.q ? '' : 'hidden'}>✕</button></label>
        ${colTipoHtml()}
        <div class="cx-sort"><span class="lbl">Ordenar</span>${chip('data-sort="rarity"', 'Rareza<i>' + colArrow('rarity') + '</i>', colF.sort === 'rarity')}${chip('data-sort="name"', 'Nombre<i>' + colArrow('name') + '</i>', colF.sort === 'name')}</div>
        <div class="cx-prog" title="${col.chars} de ${col.total} personajes conseguidos"><div class="cx-pt"><b class="yellow">${col.chars}</b>/${col.total} <span class="muted">· ${col.pct}%</span></div><div class="col-bar"><div style="width:${col.pct}%"></div></div></div>
      </div>
      <div class="cx-row">
        <div class="cx-chips">${SS.RARITY.map((R) => chip(`data-rar="${R.id}"`, `<span class="cx-dot"></span>${R.name}`, colF.rar.has(R.id), 'rar' + R.id)).join('')}</div>
        <span class="cx-sep"></span>
        <div class="cx-chips">${chip('data-f="fav"', '★ Favoritos', colF.fav)}${chip('data-own="owned"', 'Conseguidos', colF.own === 'owned')}${chip('data-own="missing"', 'Faltan', colF.own === 'missing')}</div>
        <span class="sp"></span><span class="cx-count muted" id="col-count">${colCountText()}</span><button class="chip clear" data-clear ${colActive() ? '' : 'hidden'}>✕ Quitar filtros</button>
      </div>
    </div>`;
    // Rapidez: el navegador mide la pantalla una sola vez (antes, tres). Sale ya con la colocación de la última vez
    // (colFit: .fit o .stick y sus medidas, que casi nunca cambian), fitCol mide primero y solo la corrige si ha cambiado
    // la ventana, y lo que viene después (eventos, barra, deslizar) no cambia nada que haya que volver a medir
    setScreen('Colección', `<div class="colx${colFit.cls}" style="${colFit.style}"><div class="cx-top">${tabs}${bar}</div>
      <div class="cx-main"><div class="cx-list panel${CV ? ' cv' : ''}" data-sec="${colF.anime}"${colCardH ? ` style="--cc-h:${colCardH.toFixed(2)}px"` : ''}>${colListHtml()}</div><aside class="cx-detail panel" data-id="${selId}">${colDetailHtml(selId)}</aside></div></div>`);
    fitCol();
    bindColTop(); bindColList(); bindColDetail(selId); colSyncBar();
    // al entrar, la rejilla muestra centrada la tarjeta del que se ve (si se desliza por su cuenta)
    const l = $('.cx-list'), dt = $('.cx-detail');
    if (keepL !== null) l.scrollTop = keepL;
    else if ($('.colx').classList.contains('fit')) {
      // (sin quedar debajo de la cabecera de su rareza, que se queda arriba: en el móvil en horizontal, la rejilla es tan
      // baja que, centrada, la tarjeta quedaba medio tapada por ella)
      const c = $(`.ccard[data-id="${selId}"]`), gh = c && c.closest('.col-group') ? c.closest('.col-group').querySelector('.col-gh') : null;
      if (c) l.scrollTop = Math.max(0, c.offsetTop - Math.max((l.clientHeight - c.offsetHeight) / 2, gh ? gh.offsetHeight + 8 : 0));
    }
    dt.scrollTop = keepD;
    colSave();
    if (colRO) { colRO.disconnect(); colRO.observe($('#screen')); colRO.observe($('.cx-top')); }
  };
  // por dónde iba cada columna (sección y deslizamiento de la rejilla, personaje y deslizamiento de la ficha) y la
  // última colocación de la Colección (clases y medidas que pone fitCol)
  const colPos = { sec: null, top: 0, id: null, dtop: 0 }, colFit = { cls: '', style: '' };
  let colCardH = 0; // alto (de contenido) de una tarjeta de la rejilla, que mide fitCol (ver CV)
  // apunta por dónde va cada columna de la Colección, si está a la vista (con el panel cerrado no se puede medir)
  function colSave() {
    const l = $('.cx-list'), dt = $('.cx-detail');
    if (!l || $('#screen').classList.contains('hidden')) return;
    colPos.sec = l.dataset.sec; colPos.top = l.scrollTop;
    if (dt) { colPos.id = dt.dataset.id; colPos.dtop = dt.scrollTop; }
  }
  const colCountText = () => { const k = colIds().length, t = Save.collection(colF.anime).total; return k === t ? t + ' personajes' : k + ' / ' + t; }; // (antes «5 de 60»: sin palabras, no hay que traducirlo)
  // En el panel de escritorio, si es ancho (--cx-wide, que pone el CSS) y las dos columnas tienen al menos 260 px de
  // alto (una fila de tarjetas entera), la Colección mide justo lo que le queda al panel: la barra se queda arriba y la
  // rejilla y la ficha se deslizan cada una por su lado (.fit). Ancho pero más bajo (.stick): se desliza el panel entero
  // y la ficha se queda a la vista a la derecha, bajo la cabecera. Estrecho, todo seguido en una columna.
  // En el móvil en horizontal (17-12-2026, a petición: «pon al personaje que has elegido en un lado de la pantalla y en
  // el otro lado para elegir los personajes y filtrar»; hasta entonces, también en una columna, con la ficha encima),
  // .mob: dos columnas que caben entre la cabecera y el dock (.fit, con lo que queda de alto): a la izquierda, la ficha;
  // a la derecha, las pestañas y la barra, más pequeñas, y la rejilla (css/pixelglass.css, «MÓVIL EN HORIZONTAL: LA
  // COLECCIÓN»). En los muy bajos (el iPhone con las barras de Safari, unos 290 px), donde a la rejilla le quedaría
  // menos de una fila de tarjetas (MOB_LIST), como .stick en el escritorio: se desliza la pantalla entera (pestañas, barra
  // y rejilla) y la ficha se queda quieta a la izquierda, bajo la cabecera y encima del dock, con su propio deslizamiento
  const MOVIL_H = window.matchMedia('(orientation: landscape) and (max-height: 500px)'), MOB_LIST = 105;
  function fitCol() {
    const x = $('.colx'), scr = $('#screen'), top = $('.cx-top'); if (!x || !top || !$('.cx-main')) return;
    if (scr.classList.contains('hidden')) return; // con el panel cerrado no hay nada que colocar (y se borraría colFit)
    const mob = !scr.classList.contains('docked') && MOVIL_H.matches;
    const wide = mob || (scr.classList.contains('docked') && getComputedStyle(x).getPropertyValue('--cx-wide').trim() === '1');
    let h = 0, y = 0, fit = false;
    x.classList.toggle('mob', mob);
    if (wide) {
      // (con el panel creciendo al abrirse, la distancia que se mide sale con su escala: winK)
      y = (x.getBoundingClientRect().top - scr.getBoundingClientRect().top) / winK(scr) - scr.clientTop + scr.scrollTop;
      h = Math.floor(scr.clientHeight - y - (parseFloat(getComputedStyle(scr).paddingBottom) || 0)) - 1;
      // (en el ordenador, .stick pone arriba más bajo y más estrecho, junto a la ficha: el alto de arriba se mide como sin
      // él, para que la decisión sea la misma de siempre y no salte de una a otra al cambiar ese alto, 17-12-2026)
      const st0 = !mob && x.classList.contains('stick');
      if (st0) x.classList.remove('stick');
      const topH = top.offsetHeight;
      if (st0) x.classList.add('stick');
      fit = h - topH - (mob ? 8 : 12) >= (mob ? MOB_LIST : 260);
    }
    // (solo se escribe lo que cambia: escribir lo mismo obligaría a volver a medir)
    const sv = (p, v) => { if (v === null) { if (x.style.getPropertyValue(p)) x.style.removeProperty(p); } else if (x.style.getPropertyValue(p) !== v) x.style.setProperty(p, v); };
    x.classList.toggle('fit', fit);
    x.classList.toggle('stick', wide && !fit);
    sv('--cx-h', fit ? h + 'px' : null);
    // (.stick: la ficha se queda a st px de arriba y mide dh; en el móvil, donde empieza la Colección y lo que queda
    // hasta el dock)
    let st = 0, dh = 0;
    if (wide && !fit && mob) { st = Math.round(y); dh = Math.max(120, h); }
    else if (wide && !fit) { const head = $('#screen .screen-head'); st = (head ? head.offsetHeight : 0) + 12; dh = Math.max(200, scr.clientHeight - st - 12); }
    sv('--cx-st', st ? st + 'px' : null);
    sv('--cx-dh', st ? dh + 'px' : null);
    colFit.cls = (mob ? ' mob' : '') + (fit ? ' fit' : wide ? ' stick' : ''); colFit.style = x.getAttribute('style') || '';
    // alto de las tarjetas que el navegador se salta (ver CV): el de una de verdad (todas miden lo mismo), para que la
    // rejilla mida lo mismo que entera y no salte al deslizarla. Se guarda (colCardH) y la rejilla nueva sale ya con él
    const l = x.querySelector('.cx-list.cv'), cc = l && l.querySelector('.ccard');
    if (cc) {
      // (con align-self: start, lo que mide ella: si no, se estira al alto de su fila, que marcan las de al lado, saltadas,
      // con el alto de antes. Al pasar al móvil en horizontal, con tarjetas más pequeñas, se quedaba con el de antes)
      cc.style.contentVisibility = 'visible'; cc.style.alignSelf = 'start';
      const b = trueRect(cc), s = getComputedStyle(cc);
      cc.style.contentVisibility = ''; cc.style.alignSelf = '';
      const h = b.height - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) - parseFloat(s.borderTopWidth) - parseFloat(s.borderBottomWidth);
      if (h > 0 && Math.abs(h - colCardH) > 0.01) colCardH = h;
      if (colCardH && l.style.getPropertyValue('--cc-h') !== colCardH.toFixed(2) + 'px') l.style.setProperty('--cc-h', colCardH.toFixed(2) + 'px');
    }
    // las tarjetas pueden haber cambiado de tamaño: las fotos se vuelven a medir una vez. Solo si ha cambiado algo de lo
    // que depende (04-12-2026: el observador avisa siempre al empezar a vigilar, y cada vez que se abría la Colección se
    // volvían a preparar todas las fotos a la vista sin hacer falta, otra vez su trabajo y su subida a la tarjeta
    // gráfica). Las de una rejilla recién montada se preparan igual: son lienzos nuevos
    const sig = [x.className, x.getAttribute('style'), colCardH.toFixed(2), x.clientWidth].join('|');
    if (sig !== colSig) { colSig = sig; bumpPhotos(); }
  }
  let colSig = '';
  const colRO = window.ResizeObserver ? new ResizeObserver(() => fitCol()) : null;
  // Ver la ficha de un personaje (sin redibujar la rejilla); en una sola columna, la ficha sube a la vista
  function colInspect(id, scroll) {
    const dt = $('.cx-detail'); if (!dt || !SS.CHARS[id]) return;
    colSel = id; UI._arg = id;
    $$('.ccard.sel').forEach((c) => c.classList.remove('sel'));
    const c = $(`.ccard[data-id="${id}"]`); if (c) c.classList.add('sel');
    dt.dataset.id = id; dt.innerHTML = colDetailHtml(id); dt.scrollTop = 0; bindColDetail(id);
    // (sin animación de entrada: la ficha nueva sale ya en su sitio, y se va a ella de golpe, sin deslizar despacio)
    // (en el móvil en horizontal, no: la ficha está siempre a la vista, a la izquierda)
    if (scroll && !$('.colx').matches('.fit, .mob')) dt.scrollIntoView({ block: 'start' });
  }
  // Ponerlo en uso: su tarjeta y la del que estaba pasan a «En uso» / «Seleccionar», su ficha, y el protagonista
  function colEquip(id) {
    const d = D(); if (!isOwned(id) || d.selected === id) return;
    click(); d.selected = id; Save.persist();
    $$('.ccard').forEach((c) => { if (c.dataset.id === id || c.classList.contains('inuse')) colSyncCard(c); });
    colInspect(id);
    if (docked()) renderMenu();
  }
  function colSyncCard(c) {
    const id = c.dataset.id, use = D().selected === id, o = isOwned(id);
    c.classList.toggle('inuse', use);
    const cur = c.querySelector('.cur'); if (use && !cur) c.insertAdjacentHTML('beforeend', '<span class="cur">EN USO</span>'); else if (!use && cur) cur.remove();
    const a = c.querySelector('.cc-act'); if (a) { a.insertAdjacentHTML('afterend', colAct(id, o, use)); const n = a.nextElementSibling; a.remove(); bindAct(n); }
  }
  function colFavSync(id, on) {
    if (colF.fav) colUpdateList(true);
    else { const b = $(`.ccard[data-id="${id}"] .fav`); if (b) setFav(b, on); }
    const f = $('#ch-fav'); if (f && colSel === id) setFav(f, on);
  }
  function colUpdateList(keep) {
    const l = $('.cx-list'); if (!l) return;
    const y = l.scrollTop;
    l.innerHTML = colListHtml(); bindColList();
    l.scrollTop = keep ? y : 0;
    colSyncBar();
  }
  // estado de la barra (chips encendidos, flechas del orden, borrar, cuántos se ven) sin redibujarla (el buscador
  // no pierde lo que se está escribiendo)
  function colSyncBar() {
    $$('.cx-bar [data-rar]').forEach((b) => b.classList.toggle('on', colF.rar.has(+b.dataset.rar)));
    $$('.cx-bar [data-f="fav"]').forEach((b) => b.classList.toggle('on', colF.fav));
    $$('.cx-bar [data-own]').forEach((b) => b.classList.toggle('on', colF.own === b.dataset.own));
    $$('.cx-bar [data-sort]').forEach((b) => { b.classList.toggle('on', colF.sort === b.dataset.sort); const i = b.querySelector('i'); if (i && i.textContent !== colArrow(b.dataset.sort)) i.textContent = colArrow(b.dataset.sort); });
    // (como en fitCol, solo lo que cambia)
    const cb = $('.cx-bar [data-clear]'); if (cb && cb.hidden !== !colActive()) cb.hidden = !colActive();
    const qx = $('.cx-x'); if (qx && qx.hidden !== !colF.q) qx.hidden = !colF.q;
    const n = $('#col-count'); if (n && n.textContent !== colCountText()) n.textContent = colCountText();
    colTipoSync();
  }
  const colClear = () => { click(); colDdClose(); colF.rar.clear(); colF.tipo = ''; colF.fav = false; colF.own = 'all'; colF.q = ''; const q = $('#col-q'); if (q) q.value = ''; colUpdateList(); };
  function bindAct(b) {
    if (!b || b.tagName !== 'BUTTON') return;
    b.onclick = (e) => { e.stopPropagation(); if (b.dataset.use) colEquip(b.dataset.use); else if (b.dataset.get) { click(); openScreen('shop', SS.CHARS[b.dataset.get].anime); } };
  }
  function bindColList() {
    $$('.ccard').forEach((c) => {
      c.onclick = () => { if (colSel === c.dataset.id) return; click(); colInspect(c.dataset.id, true); };
      c.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); c.click(); } };
      bindAct(c.querySelector('.cc-act'));
    });
    $$('.ccard .fav').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); click(); colFavSync(b.dataset.fav, Save.toggleFav(b.dataset.fav)); }));
    $$('.cx-list [data-clear]').forEach((b) => (b.onclick = colClear));
  }
  function bindColTop() {
    const d = D();
    // pestañas que no caben: la rueda del ratón las desliza de lado, y la abierta se ve siempre
    const tabs = $('.cx-top .col-tabs');
    if (tabs) {
      tabs.onwheel = (e) => { if (tabs.scrollWidth > tabs.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); tabs.scrollLeft += e.deltaY; } };
      const on = tabs.querySelector('.atab.on');
      if (on && tabs.scrollWidth > tabs.clientWidth) { const x = on.getBoundingClientRect().left - tabs.getBoundingClientRect().left + tabs.scrollLeft; tabs.scrollLeft = Math.max(0, x + on.offsetWidth / 2 - tabs.clientWidth / 2); }
    }
    $$('.col-tabs [data-anime]').forEach((b) => (b.onclick = () => {
      if (colF.anime === b.dataset.anime) return;
      click(); colF.anime = b.dataset.anime;
      // al cambiar de sección se muestra un personaje de ese anime (el que está en uso si pertenece a él)
      if (!inAnime(colSel)) { const ids = SS.CHAR_ORDER.filter(inAnime); colSel = ids.includes(d.selected) ? d.selected : ids[0] || colSel; }
      SCREENS.collection(colSel);
    }));
    $$('.cx-bar [data-rar]').forEach((b) => (b.onclick = () => { click(); const r = +b.dataset.rar; if (colF.rar.has(r)) colF.rar.delete(r); else colF.rar.add(r); colUpdateList(); }));
    $$('.cx-bar [data-f="fav"]').forEach((b) => (b.onclick = () => { click(); colF.fav = !colF.fav; colUpdateList(); }));
    $$('.cx-bar [data-own]').forEach((b) => (b.onclick = () => { click(); colF.own = colF.own === b.dataset.own ? 'all' : b.dataset.own; colUpdateList(); }));
    $$('.cx-bar [data-sort]').forEach((b) => (b.onclick = () => { click(); if (colF.sort === b.dataset.sort) colF.dir = -colF.dir; else { colF.sort = b.dataset.sort; colF.dir = 1; } colUpdateList(); }));
    $$('.cx-bar [data-clear]').forEach((b) => (b.onclick = colClear));
    colBindTipo();
    const q = $('#col-q'); if (!q) return;
    q.oninput = () => { colF.q = q.value; colUpdateList(); };
    q.onkeydown = (e) => { if (e.key === 'Escape' && q.value) { e.stopPropagation(); q.value = ''; colF.q = ''; colUpdateList(); } };
    const qx = $('.cx-x'); if (qx) qx.onclick = (e) => { e.preventDefault(); click(); q.value = ''; colF.q = ''; colUpdateList(); q.focus(); };
  }
  // ---- Filtro por tipo (09-12-2026, a petición) ----
  // En la barra, junto al buscador, un desplegable («Tipo») para ver solo los personajes de un tipo de la tabla de tipos
  // (SS.TIPOS, js/data/tipos.js; los que tienen dos salen con cualquiera de los dos, sea su primer o su segundo tipo).
  // Cerrado, el tipo elegido (su etiqueta, como en la ficha) o «Todos los tipos», con un disco de los colores de los 11.
  // Abierto, «Todos los tipos» y los 11 en el orden de la tabla (hasta la noche del 09-12-2026, cada uno con cuántos
  // personajes saldrían; quitado a petición). Se abre al tocarlo; con el teclado, las flechas recorren la lista, Intro elige y Escape la cierra (como el selector de personaje del
  // Entrenamiento, trWhoHtml). «Quitar filtros» también lo quita
  let tipoAllBg = '';
  const tipoAllIc = () => {
    if (!tipoAllBg) { const L = SS.TIPO_ORDER, k = 100 / L.length; tipoAllBg = 'conic-gradient(' + L.map((t, i) => SS.TIPOS[t].color + ' ' + (i * k).toFixed(2) + '% ' + ((i + 1) * k).toFixed(2) + '%').join(', ') + ')'; }
    return `<i class="cx-dd-all" style="background:${tipoAllBg}" aria-hidden="true"></i>`;
  };
  const colTipoCur = () => (colF.tipo && SS.TIPOS[colF.tipo] ? tipoHtml(colF.tipo) : `${tipoAllIc()}<span class="cx-dd-nm">Todos los tipos</span>`);
  const colTipoTc = () => (colF.tipo && SS.TIPOS[colF.tipo] ? SS.TIPOS[colF.tipo].color : '');
  function colTipoHtml() {
    if (!SS.TIPOS) return '';
    const tc = colTipoTc();
    return `<div class="cx-tipo"><span class="lbl">Tipo</span><div class="cx-dd" id="cx-dd">`
      + `<button type="button" class="cx-dd-btn${tc ? ' on' : ''}" id="cx-dd-btn" data-tipo="${colF.tipo}" aria-haspopup="listbox" aria-expanded="false" aria-label="Filtrar por tipo" title="Filtrar por tipo"${tc ? ` style="--tc:${tc}"` : ''}><span class="cx-dd-cur">${colTipoCur()}</span>${gi('chevron', 'cx-dd-chev')}</button>`
      + `<div class="cx-dd-list" id="cx-dd-list" role="listbox" aria-label="Filtrar por tipo" hidden></div></div></div>`;
  }
  // las opciones (se montan al abrirlo)
  function colTipoItems() {
    return [''].concat(SS.TIPO_ORDER).map((t) => {
      const on = colF.tipo === t;
      return `<button type="button" class="cx-dd-it${on ? ' on' : ''}" role="option" aria-selected="${on}" data-tipo="${t}">`
        + (t ? tipoHtml(t) : `${tipoAllIc()}<span class="cx-dd-nm">Todos los tipos</span>`) + '</button>';
    }).join('');
  }
  // el botón, con el tipo elegido (tras elegir otro o quitar los filtros)
  function colTipoSync() {
    const b = $('#cx-dd-btn'); if (!b || b.dataset.tipo === colF.tipo) return;
    const tc = colTipoTc();
    b.dataset.tipo = colF.tipo; b.classList.toggle('on', !!tc);
    if (tc) b.style.setProperty('--tc', tc); else b.style.removeProperty('--tc');
    $('.cx-dd-cur', b).innerHTML = colTipoCur();
  }
  let colDdOff = null; // (con la lista abierta: lo que la cierra al tocar fuera)
  function colDdClose(focus) {
    if (colDdOff) { document.removeEventListener('pointerdown', colDdOff, true); colDdOff = null; }
    const L = $('#cx-dd-list'), b = $('#cx-dd-btn'); if (!L || L.hidden) return;
    L.hidden = true; b.setAttribute('aria-expanded', 'false'); $('#cx-dd').classList.remove('open');
    const x = $('.colx'); if (x) x.classList.remove('dd-open');
    if (focus) b.focus();
  }
  function colDdOpen() {
    const L = $('#cx-dd-list'), b = $('#cx-dd-btn'); if (!L || !L.hidden) return;
    L.innerHTML = colTipoItems();
    for (const it of $$('.cx-dd-it', L)) it.onclick = () => {
      const t = it.dataset.tipo; colDdClose(true);
      if (t === colF.tipo) return;
      click(); colF.tipo = t; colUpdateList();
    };
    L.hidden = false; b.setAttribute('aria-expanded', 'true'); $('#cx-dd').classList.add('open');
    const x = $('.colx'); if (x) x.classList.add('dd-open'); // (por encima de la rejilla y de la ficha)
    // (que no se salga del panel ni se meta debajo del dock: en ventanas bajas, como un móvil tumbado, se recorre)
    const nav = $('#mainnav'), navTop = nav && nav.getClientRects().length ? nav.getBoundingClientRect().top : innerHeight;
    const scr = $('#screen'), scrBot = scr && !scr.classList.contains('hidden') ? scr.getBoundingClientRect().bottom : innerHeight;
    L.style.maxHeight = ''; const room = Math.min(innerHeight, navTop, scrBot) - L.getBoundingClientRect().top - 12;
    if (room < L.offsetHeight) L.style.maxHeight = Math.max(140, room) + 'px';
    const on = $('.cx-dd-it.on', L) || $('.cx-dd-it', L);
    if (on) { on.scrollIntoView({ block: 'nearest' }); on.focus({ preventScroll: true }); }
    winAnim(L, { opacity: 0, transform: 'translateY(-6px)' }, 180);
    colDdOff = (e) => { if (!e.target.closest || !e.target.closest('#cx-dd')) colDdClose(); };
    document.addEventListener('pointerdown', colDdOff, true);
  }
  function colBindTipo() {
    const b = $('#cx-dd-btn'), L = $('#cx-dd-list'); if (!b) return;
    if (colDdOff) { document.removeEventListener('pointerdown', colDdOff, true); colDdOff = null; } // (la de una barra anterior)
    b.onclick = () => { click(); if (L.hidden) colDdOpen(); else colDdClose(); };
    b.onkeydown = (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); colDdOpen(); } };
    L.onkeydown = (e) => {
      const its = $$('.cx-dd-it', L), i = its.indexOf(document.activeElement);
      const go = (k) => { const t = its[Math.max(0, Math.min(its.length - 1, k))]; if (t) t.focus(); };
      if (e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(its.length - 1); }
      else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } colDdClose(e.key === 'Escape'); }
    };
  }
  function bindColDetail(id) {
    const ch = SS.CHARS[id], st = Save.charState(id);
    const sb = $('#ch-sel'); if (sb) sb.onclick = () => colEquip(id);
    const gb = $('#ch-shop'); if (gb) gb.onclick = () => { click(); openScreen('shop', ch.anime); };
    // (desde el 11-12-2026, a Jōnin, ANBU y Kage solo con su Prueba de Dominio: Save.rankUp; el botón ya sale apagado)
    const rb = $('#ch-rank'); if (rb) rb.onclick = () => { const r = Save.rankUp(id); if (!r.ok) { if (r.msg) toast(r.msg); return; } SS.Audio.sfx('levelup'); refresh(); };
    const fb = $('#ch-fav'); if (fb) fb.onclick = () => { click(); const on = Save.toggleFav(id); colFavSync(id, on); };
    const tb = $('#ch-tipos'); if (tb) tb.onclick = tiposDialog;
    const mb = $('#ch-mae'); if (mb) mb.onclick = () => { click(); openScreen('maestria', { q: ch.short }); }; // (su maestría, 10-12-2026)
    const cm = $('.cd-mae .mae-ics'); if (cm) { const re = () => { cm.innerHTML = maeIcons(id, Save.maestria(id).pts); maeFotoBind(cm, re); }; maeFotoBind(cm, re); }
    const wb = $('#ch-will'); if (wb) wb.onclick = () => { click(); willDialog(id); };
    for (const b of $$('.cw-s[data-ws]')) b.onclick = () => { if (b.classList.contains('on')) return; click(); willUse(id, b.dataset.ws); };
    for (const b of $$('[data-cpuse]')) b.onclick = () => { click(); pergUse(b.dataset.cpuse, id); };
    for (const b of $$('[data-cpshop]')) b.onclick = () => { click(); openScreen('shop', 'tecnicas:' + b.dataset.cpshop); };
    bindColSkills(document);
  }

  // ===== Entrenamiento (de cada personaje) =====
  // Es el del personaje elegido (el de la caja de la pantalla de inicio, que se ve a su lado): todo lo que se compra se
  // guarda en su ficha (d.chars[id]) y solo cuenta en sus partidas (desde el 18-11-2026; antes era de toda la cuenta).
  // Va en pestañas (trTab, las de Ajustes: .set-tabs .atab), y se recuerda la abierta mientras el juego está abierto:
  // - Pasivas (la primera): debajo de las mejoras (arriba hasta el 09-12-2026), en su propio apartado, el Movimiento Inicial (desde el 08-12-2026, a petición: una
  //   mejora de un solo nivel, la `pick` de SS.TRAINING, con el icono de las habilidades). Sin ella, el personaje empieza
  //   siempre con su habilidad básica (el `start` de su ficha, Save.freeStart); con ella, se elige con cuál empieza entre
  //   todas las que puede usar (SS.charJutsus), sin comprarlas una a una: tocar un icono la elige (en pantallas táctiles,
  //   el primer toque enseña su ficha flotante y el segundo la elige). Debajo, las mejoras (SS.TRAINING, con su precio
  //   creciente, SS.trainCost): los niveles base de las pasivas de la partida y las dos que no lo son (crítico y
  //   rebarajados).
  // - Tabla de tipos: la tabla entera, con los tipos del personaje (tiposTableHtml).
  // (Del 05 al 08-12-2026 había otra pestaña, la primera, «Habilidades»: las técnicas de su tipo como tarjetas, con su
  // ficha al lado, y cada una se compraba por SS.START_COST ShuriKoins para poder elegirla de inicio. Se quitó a petición:
  // ahora se eligen todas con el Movimiento Inicial, que se compra en cada personaje. El 09-12-2026 se quitó a todos los que lo
  // tenían, devolviendo lo pagado: js/save.js)
  const TECH_ORDER = ['recto', 'linea', 'circulo', 'estallido', 'meteoritos', 'teledirigido', 'invocacion', 'trampa', 'orbital', 'desplegable', 'barrido', 'frontal', 'teletransporte', 'zona'];
  const TR_TABS = [['pas', 'Pasivas'], ['tipos', 'Tabla de tipos']];
  let trTab = 'pas'; // la pestaña abierta (se recuerda al volver)
  // su clase (su perfil o, si se llama igual que él, como una técnica genérica, su etiqueta: «Invocación»…)
  const tkKind = (J) => { const n = ((SS.ATTACKS && SS.ATTACKS[J.prof]) || {}).name || J.el; return n === J.name ? J.el : n; };
  const tkRank = (j) => { const i = TECH_ORDER.indexOf(SS.JUTSU[j].prof); return i < 0 ? 99 : i; };
  // una mejora de la pestaña Pasivas
  // (las que necesitan otra antes, `need`, como el Segundo movimiento inicial con Mil Técnicas: hasta tenerla, en vez del
  // precio, «Necesita …» con un candado)
  const trNeed = (id, t) => (t.need && Save.trainLevel(id, t.need) <= 0 ? SS.TRAINING.find((x) => x.id === t.need) : null);
  // (dsp: la de un apartado desplegable, con su flecha: ver trDsp; 'flat', la de uno sin nada que elegir, el Segundo y
  // el Tercer objeto: igual, pero sin flecha)
  function upCard(id, t, dsp) {
    const l = Save.trainLevel(id, t.id), max = l >= t.max, cost = SS.trainCost(t, l), need = !max && trNeed(id, t);
    const act = max ? '<span class="yellow">MÁX</span>' : need ? `<span class="tr-need">${ic('i_lock')}<span>Necesita ${need.name}</span></span>` : `<button class="btn small" data-t="${t.id}">${fmt(cost)} ${ic('ryo')}</button>`;
    const pips = `<div class="pips">${Array.from({ length: t.max }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div>`;
    if (!dsp) return `<div class="panel tcard">${ic(t.icon)}<div style="flex:1"><b>${t.name}</b><div class="muted t12">${t.desc}</div>${pips}</div>${act}</div>`;
    // (las desplegables, del tamaño de las demás: la flecha, debajo del precio, para no quitarle ancho al texto; lo que
    // hace, en dos líneas como mucho (entero, al desplegarla); y, mientras necesita otra, «Necesita …» en su lugar, que
    // en el sitio del precio no cabría junto a su nombre)
    const sub = need ? `<div class="t12 tr-need-l">${ic('i_lock')}<span>Necesita ${need.name}</span></div>` : `<div class="muted t12 tc-desc">${t.desc}</div>`;
    // (sin flecha: mientras necesita otra, lo que hace, al pasar el ratón por encima)
    if (dsp === 'flat') return `<div class="panel tcard tr-flat"${need ? ` title="${t.desc}"` : ''}>${ic(t.icon)}<div style="flex:1"><b>${t.name}</b>${sub}${pips}</div>${need ? '' : act}</div>`;
    const chev = `<button type="button" class="tr-dsp-btn" aria-expanded="${trOpen === t.id}" aria-controls="tr-dsp-${t.id}" aria-label="${t.name}">${gi('chevron', 'tr-dsp-chev')}</button>`;
    return `<div class="panel tcard tr-dsp-card">${ic(t.icon)}<div style="flex:1"><b>${t.name}</b>${sub}${pips}</div><div class="tr-dsp-act${need ? ' solo' : ''}">${need ? '' : act}${chev}</div></div>`;
  }
  // ---- Los apartados desplegables (16-12-2026, a petición: «Las burbujas de Movimiento Inicial, Segundo movimiento
  // Inicial, Objeto Inicial, Segundo Objeto, Tercer Objeto y Fuinjutsu, serán burbujas desplegables y tendrán el mismo
  // tamaño que el resto de burbujas del menú»; poco después: «Segundo y tercer objeto no son desplegables», así que esos
  // dos son tarjetas sin más) ----
  // Van en su cuadrícula (.tr-apart), con las mismas columnas que la de las pasivas y separada de ella (la segunda parte
  // de las mejoras), así que cada tarjeta mide lo mismo que las demás. Cada apartado es su tarjeta (con una flecha bajo
  // el precio) y lo que antes iba debajo de ella a todo el ancho (sus habilidades o sus objetos), que ahora se despliega
  // al tocar la tarjeta:
  // ocupa toda la fila de debajo de la suya (el apartado es «display: contents» y la cuadrícula, «dense», que sube las
  // tarjetas de detrás para llenar su fila) y una flechita de píxel apunta a su tarjeta. Solo uno abierto a la vez;
  // tocar la abierta lo cierra. Se recuerda cuál mientras el juego está abierto (como la pestaña), y al comprar uno de
  // los que tienen algo que elegir se abre solo
  let trOpen = null; // (el id de su mejora en SS.TRAINING)
  function trDsp(id, t, cls, inner) {
    const on = trOpen === t.id, need = Save.trainLevel(id, t.id) < t.max && trNeed(id, t);
    // (arriba, lo que hace: siempre, si la tarjeta no lo enseña (los que aún necesitan otra, que en su lugar dicen cuál),
    // y si no, solo cuando en sus dos líneas no cabe entero (en las pantallas estrechas: .cut, lo pone trDspNotch))
    return `<section class="tr-start tr-dsp ${cls}${on ? ' open' : ''}" data-dsp="${t.id}">${upCard(id, t, true)}`
      + `<div class="tr-drop" id="tr-dsp-${t.id}"${on ? '' : ' hidden'}><div class="panel tr-pick"><p class="tr-dsp-desc${need ? '' : ' tr-dsp-cut'}">${t.desc}</p>${inner}</div></div></section>`;
  }
  // abre o cierra cada uno según trOpen, y pone la flechita bajo el centro de su tarjeta
  function trDspApply() {
    for (const s of $$('.tr-dsp')) {
      const on = s.dataset.dsp === trOpen, d = $('.tr-drop', s), b = $('.tr-dsp-btn', s);
      s.classList.toggle('open', on); if (d) d.hidden = !on; if (b) b.setAttribute('aria-expanded', on);
    }
    trDspNotch();
  }
  function trDspNotch() {
    const s = trOpen && $(`.tr-dsp[data-dsp="${trOpen}"]`); if (!s) return;
    const c = $('.tr-dsp-card', s), d = $('.tr-drop', s); if (!c || !d || d.hidden) return;
    const rc = c.getBoundingClientRect(), rd = d.getBoundingClientRect(), cd = $('.tc-desc', c);
    d.style.setProperty('--nx', Math.round(rc.left - rd.left + rc.width / 2) + 'px');
    d.classList.toggle('cut', !!cd && cd.scrollHeight > cd.clientHeight + 1);
  }
  function trDspToggle(k) {
    trOpen = trOpen === k ? null : k;
    trDspApply(); trDspReveal();
  }
  // el que se acaba de abrir: aparece deslizándose un poco y, si se sale por abajo, la pantalla baja lo justo para verlo
  // entero (sin que su tarjeta se vaya por arriba, bajo la cabecera)
  function trDspReveal() {
    const d = trOpen && $(`#tr-dsp-${trOpen}`), sc = $('#screen'), card = d && $(`.tr-dsp[data-dsp="${trOpen}"] .tr-dsp-card`);
    if (!d || !card || d.hidden) return;
    const rs = sc.getBoundingClientRect(), rd = d.getBoundingClientRect(), rc = card.getBoundingClientRect();
    const head = $('.screen-head', sc), nav = $('#mainnav'), navTop = nav && nav.getClientRects().length ? nav.getBoundingClientRect().top : innerHeight;
    const top = Math.max(rs.top, head ? head.getBoundingClientRect().bottom : 0) + 8, bottom = Math.min(rs.bottom, navTop, innerHeight) - 12;
    const dy = Math.min(rd.bottom - bottom, rc.top - top);
    if (dy > 0) sc.scrollBy({ top: dy, behavior: 'smooth' });
    winAnim(d, { opacity: 0, transform: 'translateY(-6px)' }, 200);
  }
  // (la cuadrícula se queda al rehacer un apartado: tocar una tarjeta, fuera de su botón de comprar, la abre o la cierra;
  // y si cambia de ancho, la flechita vuelve a su sitio)
  let trDspRO = null;
  function trBindDsp(grid) {
    if (!grid) return;
    grid.onclick = (e) => {
      const card = e.target.closest('.tr-dsp-card'); if (!card || e.target.closest('[data-t]')) return;
      click(); trDspToggle(card.closest('.tr-dsp').dataset.dsp);
    };
    if (trDspRO) trDspRO.disconnect();
    if (window.ResizeObserver) { trDspRO = new ResizeObserver(() => trDspNotch()); trDspRO.observe(grid); }
  }
  // el apartado del Movimiento Inicial: su tarjeta (como las demás mejoras) y debajo «Empieza con:» y los iconos de sus
  // habilidades (la inicial, con borde dorado; bloqueados, apagados, hasta comprarlo). Siempre en el mismo orden (el de
  // su tipo de técnica): hasta el 16-12-2026 la elegida pasaba la primera, y Sergio pidió que «simplemente se seleccione
  // y aparezca como seleccionado. No que se mueva» (lo mismo en el Segundo movimiento inicial y en el Objeto inicial)
  const trPick = () => SS.TRAINING.find((t) => t.pick);
  function trStartHtml(id) {
    const t = trPick(); if (!t) return '';
    const ch = SS.CHARS[id], on = Save.trainLevel(id, t.id) > 0, list = SS.charJutsus(id), cur = Save.startTech(id);
    const order = list.slice().sort((a, b) => tkRank(a) - tkRank(b));
    const note = on ? 'Toca una habilidad para que ' + ch.short + ' empiece la partida con ella.' : 'Desbloquéalo para poder elegir entre sus ' + list.length + ' habilidades. Mientras, empieza con su habilidad básica.';
    return trDsp(id, t, 'tr-ini' + (on ? '' : ' locked'),
      (cur && SS.JUTSU[cur] ? `<div class="sk-start"><span>Empieza con:</span> <b class="yellow">${SS.JUTSU[cur].name}</b></div>` : '')
      + `<div class="sk-grid">${order.map((j) => `<button type="button" class="sk-ic${j === cur ? ' start' : ''}" data-sk="${j}" aria-label="${SS.JUTSU[j].name}">${ic('j_' + j)}</button>`).join('')}</div>`
      + `<p class="muted t12">${note}</p>`);
  }
  function trBindStart(id) {
    const box = $('.tr-ini'); if (!box) return;
    trBindUp(id, box, () => trRenderStart(id));
    if (Save.trainLevel(id, trPick().id) <= 0) { bindColSkills(box); return; }
    bindColSkills(box, (j) => {
      const st = Save.charState(id), ch = SS.CHARS[id];
      if (Save.startTech(id) === j) return;
      click(); st.loadout = [j]; Save.persist();
      trRenderStart(id); trRenderSecond(id); // (la segunda no puede ser la primera)
    });
  }
  function trRenderStart(id) {
    const box = $('.tr-ini'); if (!box) return;
    const tmp = document.createElement('div'); tmp.innerHTML = trStartHtml(id);
    box.replaceWith(tmp.firstElementChild); trBindStart(id); trDspNotch();
  }
  // El apartado del Fūinjutsu (09-12-2026, a petición: idea del «Veto» de otro juego), debajo del Movimiento Inicial y
  // como él: su tarjeta y debajo los iconos de las habilidades que le pueden salir en las cartas (SS.charPool). Cada nivel
  // comprado deja sellar una: tocar un icono la sella (y otra vez, le quita el sello; en pantallas táctiles, el primer
  // toque enseña su ficha). Las selladas, tachadas en rojo, no salen al subir de nivel (js/game.js → choices). Se
  // guardan en su ficha (d.chars[id].veto; Save.sealed). Sin comprarlo, los iconos apagados
  const trSeal = () => SS.TRAINING.find((t) => t.seal);
  function trSealHtml(id) {
    const t = trSeal(); if (!t || !SS.charPool) return '';
    const ch = SS.CHARS[id], n = Save.trainLevel(id, t.id), list = SS.charPool(id), sealed = Save.sealed(id);
    const order = list.slice().sort((a, b) => tkRank(a) - tkRank(b));
    const note = !n ? 'Desbloquéalo para sellar habilidades de ' + ch.short + ': las selladas no te salen en las cartas al subir de nivel.'
      : sealed.length < n ? 'Toca una habilidad para sellarla: no te saldrá en las cartas al subir de nivel. Tócala otra vez para quitarle el sello.'
        : 'Ya has sellado todas las que puedes. Toca una sellada para quitarle el sello.';
    return trDsp(id, t, 'tr-seal' + (n ? '' : ' locked'),
      (n ? `<div class="sk-start"><span>Selladas:</span> <b class="yellow">${sealed.length} / ${n}</b></div>` : '')
      + `<div class="sk-grid">${order.map((j) => `<button type="button" class="sk-ic${sealed.includes(j) ? ' sealed' : ''}" data-sk="${j}" aria-label="${SS.JUTSU[j].name}" aria-pressed="${sealed.includes(j)}">${ic('j_' + j)}</button>`).join('')}</div>`
      + `<p class="muted t12">${note}</p>`);
  }
  function trBindSeal(id) {
    const box = $('.tr-seal'); if (!box) return;
    trBindUp(id, box, () => trRenderSeal(id));
    if (Save.trainLevel(id, trSeal().id) <= 0) { bindColSkills(box); return; }
    bindColSkills(box, (j) => {
      const st = Save.charState(id), n = Save.trainLevel(id, trSeal().id), cur = Save.sealed(id);
      if (cur.includes(j)) st.veto = cur.filter((x) => x !== j);
      else if (cur.length >= n) { toast('Ya has sellado ' + n + ': quita el sello a una para sellar otra.'); return; }
      else st.veto = cur.concat(j);
      click(); Save.persist();
      trRenderSeal(id); trRenderSecond(id); // (ni una sellada)
    });
  }
  function trRenderSeal(id) {
    const box = $('.tr-seal'); if (!box) return;
    const tmp = document.createElement('div'); tmp.innerHTML = trSealHtml(id);
    box.replaceWith(tmp.firstElementChild); trBindSeal(id); trDspNotch();
  }
  // El apartado del Segundo movimiento inicial (10-12-2026, a petición, con el del otro juego), debajo del Movimiento
  // Inicial y como él: su tarjeta (hasta tener Mil Técnicas, «Necesita Mil Técnicas») y los iconos de las habilidades que
  // puede elegir como segunda (Save.secondTechs: las suyas menos la primera y las selladas). Tocar una la elige; tocar
  // la elegida, o «Al azar», vuelve a que salga al azar (lo de Mil Técnicas). Se guarda en su ficha (d.chars[id].second)
  const trSecond = () => SS.TRAINING.find((t) => t.pick2);
  function trSecondHtml(id) {
    const t = trSecond(); if (!t) return '';
    const ch = SS.CHARS[id], on = Save.trainLevel(id, t.id) > 0, mil = Save.trainLevel(id, t.need) > 0, ok = on && mil;
    const list = Save.secondTechs(id), cur = ok ? Save.secondTech(id) : null;
    const order = list.slice().sort((a, b) => tkRank(a) - tkRank(b)); // (sin mover la elegida: ver trStartHtml)
    const note = !mil ? 'Primero necesitas Mil Técnicas, que le hace empezar con 2 habilidades: la segunda, al azar.'
      : !on ? 'Desbloquéalo para elegir cuál es la segunda habilidad de ' + ch.short + ' en vez de que salga al azar.'
        : cur ? 'Toca otra habilidad para cambiarla, o la elegida para que vuelva a salir al azar.' : 'Toca una habilidad para que ' + ch.short + ' empiece también con ella.';
    return trDsp(id, t, 'tr-second' + (ok ? '' : ' locked'),
      (ok ? `<div class="sk-start"><span>Segunda:</span> <b class="yellow">${cur ? SS.JUTSU[cur].name : 'Al azar'}</b>${cur ? ' <button type="button" class="btn ghost small tr-rand">Al azar</button>' : ''}</div>` : '')
      + `<div class="sk-grid">${order.map((j) => `<button type="button" class="sk-ic${j === cur ? ' start' : ''}" data-sk="${j}" aria-label="${SS.JUTSU[j].name}">${ic('j_' + j)}</button>`).join('')}</div>`
      + `<p class="muted t12">${note}</p>`);
  }
  function trBindSecond(id) {
    const box = $('.tr-second'); if (!box) return;
    trBindUp(id, box, () => trRenderSecond(id));
    const t = trSecond();
    if (Save.trainLevel(id, t.id) <= 0 || Save.trainLevel(id, t.need) <= 0) { bindColSkills(box); return; }
    const set = (j) => {
      const st = Save.charState(id), ch = SS.CHARS[id];
      click(); st.second = j || undefined; Save.persist();
      trRenderSecond(id);
    };
    bindColSkills(box, (j) => set(Save.secondTech(id) === j ? null : j));
    const r = $('.tr-rand', box); if (r) r.onclick = () => set(null);
  }
  function trRenderSecond(id) {
    const box = $('.tr-second'); if (!box) return;
    const tmp = document.createElement('div'); tmp.innerHTML = trSecondHtml(id);
    box.replaceWith(tmp.firstElementChild); trBindSecond(id); trDspNotch();
  }
  // El apartado del Objeto inicial (10-12-2026, a petición): su tarjeta y debajo los objetos que tienes (los de la
  // Tienda, con cuántos te quedan) para elegir con cuál empieza la partida; tocar el elegido, o «Ninguno», lo quita. Y el
  // botón para ir a comprarlos (la Tienda, con los objetos a la vista). Cada partida que empieza con él gasta uno
  // (Save.useStartObj). Se guarda en su ficha (d.chars[id].objeto)
  const trObj = () => SS.TRAINING.find((t) => t.obj);
  // (los que ya se ven: al elegir otro, el que ya no te queda sigue en su sitio, apagado, hasta volver a la pantalla;
  // si desapareciera, los de detrás se moverían. Lo vacía trRender)
  const trObjSeen = new Set();
  function trObjHtml(id) {
    const t = trObj(); if (!t || !SS.objList) return '';
    const ch = SS.CHARS[id], on = Save.trainLevel(id, t.id) > 0, cur = on ? Save.startObj(id) : null;
    const have = SS.objList().filter((o) => Save.objCount(o) > 0 || o === cur || trObjSeen.has(o));
    for (const o of have) trObjSeen.add(o);
    const n = cur ? Save.objCount(cur) : 0;
    const note = !on ? 'Desbloquéalo para que ' + ch.short + ' empiece la partida con una de tus reliquias de la Tienda ya puesta.'
      : !have.length ? 'Aún no tienes reliquias: cómpralas en la Tienda con ShuriKoins.'
        : cur && !n ? 'No te queda ninguna: cómprala en la Tienda o elige otra.'
          : 'Toca una reliquia para empezar la partida con ella. Cada partida gasta una.';
    return trDsp(id, t, 'tr-obj' + (on ? '' : ' locked'),
      (on ? `<div class="sk-start"><span>Empieza con:</span> <b class="yellow">${cur ? SS.SPECIALS[cur].name : 'Ninguna'}</b>${cur ? ` <span class="tr-obj-n${n ? '' : ' none'}">${n === 1 ? 'te queda 1' : 'te quedan ' + fmt(n)}</span> <button type="button" class="btn ghost small tr-none">Ninguna</button>` : ''}</div>` : '')
      + (have.length ? `<div class="sk-grid obj-grid">${have.map((o) => { const c = Save.objCount(o), X = SS.SPECIALS[o]; return `<button type="button" class="sk-ic obj-ic${o === cur ? ' start' : ''}${c ? '' : ' none'}" data-obj="${o}" style="--oc:${X.color}" aria-label="${X.name}" aria-pressed="${o === cur}">${ic('s_' + o)}<b class="obj-n">${fmt(c)}</b></button>`; }).join('')}</div>` : '')
      + `<p class="muted t12">${note}</p>`
      + `<button type="button" class="btn small ghost tr-toshop">${ic('i_objeto')}<span>Comprar reliquias en la Tienda</span></button>`);
  }
  function trBindObj(id) {
    const box = $('.tr-obj'); if (!box) return;
    trBindUp(id, box, () => trRenderObj(id));
    const go = $('.tr-toshop', box); if (go) go.onclick = () => { click(); openScreen('shop', 'objetos'); };
    if (Save.trainLevel(id, trObj().id) <= 0) { bindColSkills(box); return; }
    const set = (o) => {
      const ch = SS.CHARS[id];
      click(); Save.setStartObj(id, o);
      trRenderObj(id);
    };
    // (al pasar por encima, lo que hace; en pantallas táctiles, el primer toque lo enseña y el segundo lo elige)
    bindColSkills(box, (o) => set(Save.startObj(id) === o ? null : o));
    const no = $('.tr-none', box); if (no) no.onclick = () => set(null);
  }
  function trRenderObj(id) {
    const box = $('.tr-obj'); if (!box) return;
    const tmp = document.createElement('div'); tmp.innerHTML = trObjHtml(id);
    box.replaceWith(tmp.firstElementChild); trBindObj(id); trDspNotch();
  }
  // Segundo y Tercer objeto (10-12-2026, a petición): debajo del Objeto inicial, sus dos tarjetas (como las demás mejoras,
  // con la mochila). No se elige nada: solo se desbloquean, y son huecos para los objetos que le toquen durante la
  // partida (js/game.js → grantSpecial). El tercero necesita el segundo (`need`: hasta tenerlo, «Necesita …»). Desde el
  // 12-12-2026, la dificultad pone el tope (js/data/dificultad.js → objetos), y lo dice lo que hace cada uno
  function trObjXHtml(id) {
    const list = SS.TRAINING.filter((t) => t.extra); if (!list.length) return '';
    // (desde el 16-12-2026, dos tarjetas más de la segunda parte, sin desplegable: «Segundo y tercer objeto no son
    // desplegables. Solo hace que puedas llevar un segundo o tercer objeto más en partida»; las dos notas que iban
    // debajo, fuera; los dos, en .tr-objx, que no se ve)
    return `<div class="tr-objx">${list.map((t) => upCard(id, t, 'flat')).join('')}</div>`;
  }
  function trBindObjX(id) { const box = $('.tr-objx'); if (box) trBindUp(id, box, () => trRenderObjX(id)); }
  function trRenderObjX(id) {
    const box = $('.tr-objx'); if (!box) return;
    const tmp = document.createElement('div'); tmp.innerHTML = trObjXHtml(id);
    box.replaceWith(tmp.firstElementChild); trBindObjX(id); trDspNotch();
  }
  // ---- Selector de personaje (09-12-2026, a petición: como el de las mejoras de otro juego) ----
  // Arriba del todo, un desplegable con los personajes que tienes para elegir cuál mejorar: el elegido pasa a ser el
  // personaje en uso (d.selected), así que cambia también el de la izquierda (el protagonista del menú) y el de la
  // partida. Van de más a menos niveles de Entrenamiento comprados (Save.trainTotal; empatados, en el orden de la
  // Colección), cada uno con su cara, su nombre del color de su rareza y sus niveles. Se abre al tocarlo; con el teclado,
  // las flechas recorren la lista, Intro elige y Escape la cierra
  const trWhoList = () => SS.CHAR_ORDER.filter(isOwned).map((id, i) => [id, Save.trainTotal(id), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]);
  const nivTxt = (n) => (n === 1 ? '1 nivel' : n + ' niveles');
  const trFace = (id) => (hasPortrait(id) ? `<canvas class="face" data-face="${id}"></canvas>` : noArt('face'));
  function trWhoHtml(id) {
    const ch = SS.CHARS[id], list = trWhoList();
    return `<div class="tr-who"><span class="tr-who-l">Personaje</span><div class="tr-dd" id="tr-dd">`
      + `<button type="button" class="tr-dd-btn" id="tr-dd-btn" aria-haspopup="listbox" aria-expanded="false">${trFace(id)}`
      + `<span class="tr-dd-txt"><b class="rtext rar${ch.rarity}">${ch.short}</b><small>${nivTxt(Save.trainTotal(id))}</small></span>${gi('chevron', 'tr-dd-chev')}</button>`
      + `<div class="tr-dd-list" id="tr-dd-list" role="listbox" aria-label="Personaje" hidden>${list.map(([c, n]) => `<button type="button" class="tr-dd-it${c === id ? ' on' : ''}" role="option" aria-selected="${c === id}" data-id="${c}">${trFace(c)}<span class="tr-dd-nm rtext rar${SS.CHARS[c].rarity}">${SS.CHARS[c].short}</span><span class="tr-dd-lv">${nivTxt(n)}</span></button>`).join('')}</div>`
      + `</div><span class="muted t12 tr-who-note">Cada personaje tiene sus propias mejoras: solo cuentan cuando juegas con él.</span></div>`;
  }
  let trDdOff = null; // (con la lista abierta: lo que la cierra al tocar fuera)
  function trDdClose(focus) {
    const L = $('#tr-dd-list'), b = $('#tr-dd-btn');
    if (trDdOff) { document.removeEventListener('pointerdown', trDdOff, true); trDdOff = null; }
    if (!L || L.hidden) return;
    L.hidden = true; b.setAttribute('aria-expanded', 'false'); $('#tr-dd').classList.remove('open');
    if (focus) b.focus();
  }
  function trDdOpen() {
    const L = $('#tr-dd-list'), b = $('#tr-dd-btn'); if (!L || !L.hidden) return;
    L.hidden = false; b.setAttribute('aria-expanded', 'true'); $('#tr-dd').classList.add('open');
    // (que no se meta debajo del dock: en ventanas bajas, como un móvil tumbado, la lista llega hasta él y se recorre)
    const nav = $('#mainnav'), navTop = nav && nav.getClientRects().length ? nav.getBoundingClientRect().top : innerHeight;
    L.style.maxHeight = ''; const room = Math.min(innerHeight, navTop) - L.getBoundingClientRect().top - 28;
    if (room < L.offsetHeight) L.style.maxHeight = Math.max(120, room) + 'px';
    // (las caras, al abrirla la primera vez: hasta entonces la lista no mide nada)
    for (const cv of $$('canvas[data-face]:not([data-drawn])', L)) { cv.dataset.drawn = 1; drawFace(cv, cv.dataset.face); }
    const on = $('.tr-dd-it.on', L) || $('.tr-dd-it', L);
    if (on) { on.scrollIntoView({ block: 'nearest' }); on.focus({ preventScroll: true }); }
    winAnim(L, { opacity: 0, transform: 'translateY(-6px)' }, 180);
    trDdOff = (e) => { if (!e.target.closest('#tr-dd')) trDdClose(); };
    document.addEventListener('pointerdown', trDdOff, true);
  }
  // tras comprar un nivel: el selector de nuevo, con sus niveles al día (y la lista en su nuevo orden)
  function trWhoSync(id) {
    const w = $('.tr-who'); if (!w) return;
    trDdClose();
    const tmp = document.createElement('div'); tmp.innerHTML = trWhoHtml(id);
    w.replaceWith(tmp.firstElementChild); trBindWho(id);
  }
  function trBindWho(id) {
    const b = $('#tr-dd-btn'), L = $('#tr-dd-list'); if (!b) return;
    const cv = $('canvas[data-face]', b); if (cv) drawFace(cv, cv.dataset.face);
    b.onclick = () => { click(); if (L.hidden) trDdOpen(); else trDdClose(); };
    b.onkeydown = (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); trDdOpen(); } };
    L.onkeydown = (e) => {
      const its = $$('.tr-dd-it', L), i = its.indexOf(document.activeElement);
      const go = (k) => { const t = its[Math.max(0, Math.min(its.length - 1, k))]; if (t) t.focus(); };
      if (e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); }
      else if (e.key === 'End') { e.preventDefault(); go(its.length - 1); }
      else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } trDdClose(e.key === 'Escape'); }
    };
    for (const it of $$('.tr-dd-it', L)) it.onclick = () => {
      const c = it.dataset.id; trDdClose();
      if (c === id) return;
      click(); D().selected = c; Save.persist();
      refresh(); // (el Entrenamiento del nuevo, la barra de arriba y, en el panel, el protagonista de la izquierda)
      const nb = $('#tr-dd-btn'); if (nb) nb.focus({ preventScroll: true });
    };
  }
  // las pestañas: Pasivas y Tabla de tipos. Sus iconos, los del usuario: i_pasivas (el escudo) e i_tipos. (i_habilidades,
  // la estrella, el de la pestaña Habilidades hasta el 08-12-2026, es ahora el del Movimiento Inicial)
  const TR_ICON = { pas: 'i_pasivas', tipos: 'i_tipos' };
  function trTabsHtml() {
    return TR_TABS.map(([k, t]) => `<button class="atab ${k === trTab ? 'on' : ''}" data-tab="${k}">${ic(TR_ICON[k])}<span class="an">${t}</span></button>`).join('');
  }
  // ===== Prestigio, Voluntad legendaria (16-12-2026, a petición; las reglas, en js/data/prestigio.js) =====
  // El del personaje escogido en el Entrenamiento (cada uno tiene el suyo), arriba del todo, como en la captura de
  // referencia, en un recuadro de canto morado:
  // - a la izquierda, el emblema: la estrella tallada (morada con algún prestigio, con su número; apagada sin ninguno),
  //   con un halo morado que late y chispas de píxel que suben;
  // - en medio, «Prestigio» con lo que da, «Para el prestigio N (desde el anterior):» y las cuatro misiones, cada una en
  //   su hueco: su icono (los del juego: el escudo con la flecha de las Pasivas, la cara de Kurama de los jefes, la
  //   calavera de los enemigos y el reloj), su nombre, lo que pide con la cara y el nombre del personaje, su barra y su
  //   contador (la 1, con la barra de sus niveles de Entrenamiento; la 1, la 2 y la 3, con él; la 4, con otro);
  // - a la derecha, el siguiente prestigio (la estrella gris con «+» y su número; encendida cuando ya se puede), las
  //   misiones hechas, la bonificación permanente con su barra hasta los 50 y el botón: «Prestigio bloqueado» hasta
  //   completarlas y, entonces, «¡Prestigiar!», que pide confirmarlo (prestConfirm).
  // Con los 50, en medio, que ya están todos, sin misiones ni botón.
  const prFace = (id) => (id && hasPortrait(id) ? `<canvas class="face pr-face" data-face="${id}"></canvas>` : '');
  const prWho = (id) => (id && SS.CHARS[id] ? `<span class="pr-who">${prFace(id)}<b class="rtext rar${SS.CHARS[id].rarity}">${SS.CHARS[id].short}</b></span>` : '');
  function prMisHtml(x, i) {
    const D = SS.PREST_MIS[i];
    let txt;
    if (x.id === 'mejoras') txt = `<span>Todas las mejoras al máximo</span>${prWho(x.char)}<small class="pr-lv">${x.lv}/${x.max} niveles</small>`;
    else if (x.id === 'jefes') txt = `<span>Derrota jefes con</span>${prWho(x.char)}`;
    else if (x.id === 'kills') txt = `<span>Derrota enemigos con</span>${prWho(x.char)}`;
    else txt = `<span>Sobrevive hasta el minuto ${x.min} con</span>${prWho(x.char)}`;
    const k = x.id === 'mejoras' ? (x.max ? x.lv / x.max : 0) : x.have / x.meta;
    return `<div class="pr-m${x.done ? ' done' : ''}">${ic(D.icon, 'pr-mic')}<div class="pr-mt"><small class="pr-mn">Misión ${i + 1} · ${D.name}</small><div class="pr-mx">${txt}</div></div>`
      + `<div class="pr-bar"><i style="width:${(Math.min(1, k) * 100).toFixed(1)}%"></i></div><b class="pr-n">${fmt(x.have)} / ${fmt(x.meta)}</b></div>`;
  }
  function prestHtml(id) {
    const P = Save.prest(id); if (!P) return '';
    const ch = SS.CHARS[id], max = SS.PRESTIGIO.max, n = P.n, top = n >= max, M = Save.prestMis(id), hechas = M.filter((x) => x.done).length, listo = !top && hechas === 4;
    const sp = Array.from({ length: 7 }, (_, i) => `<i class="pr-sp" style="--i:${i}"></i>`).join('');
    const emb = `<div class="pr-emb${n ? ' on' : ''}"><span class="pr-halo"></span>${sp}${ic(n ? 'pr_emb' : 'pr_emb0', 'pr-star')}${n ? `<b class="pr-num">${n}</b>` : ''}</div>`;
    const mid = top
      ? `<div class="pr-head"><b class="pr-title">Prestigio</b><span class="pr-tag">Voluntad legendaria</span></div><p class="pr-done">¡${ch.short} tiene los ${max} prestigios! ${SS.prestPct(SS.prestBonus(n))} en todas sus estadísticas.</p>`
      : `<div class="pr-head"><b class="pr-title">Prestigio</b><span class="pr-tag">Voluntad legendaria</span><span class="pr-desc">Reinicia a 0 las mejoras de ${ch.short} y gana ${SS.prestPct(SS.PRESTIGIO.paso)} en todas sus estadísticas (hasta ${max} veces)</span></div>`
        + `<div class="pr-for">Para el prestigio ${n + 1} (desde el anterior):</div><div class="pr-list">${M.map(prMisHtml).join('')}</div>`;
    const side = '<div class="pr-side">'
      + (top ? `<div class="pr-next">${ic('pr_next_on', 'pr-nic')}<b class="pr-badge">${max}</b></div><div class="pr-cnt">Prestigio máximo</div>`
        : `<div class="pr-next">${ic(listo ? 'pr_next_on' : 'pr_next', 'pr-nic')}<b class="pr-badge">${n + 1}</b></div><div class="pr-cnt"><b>${hechas}</b> / 4 misiones</div>`)
      + `<div class="pr-bon"><small>Bonificación permanente</small><b>${SS.prestPct(SS.prestBonus(n))}</b><div class="pr-bar gold"><i style="width:${(n / max * 100).toFixed(1)}%"></i></div><small>${n} / ${max} prestigios</small></div>`
      + (top ? '' : `<button type="button" class="btn pr-go${listo ? ' on' : ''}" id="pr-go"${listo ? '' : ' aria-disabled="true"'}>${listo ? '¡Prestigiar!' : ic('i_lock') + '<span>Prestigio bloqueado</span>'}</button>${listo ? '' : '<small class="pr-hint">Completa las cuatro misiones.</small>'}`)
      + '</div>';
    // (dentro de .prest-c, que es lo que miden sus @container: se adapta al ancho de la pantalla del Entrenamiento, no al
    // de la ventana, que con la tarjeta del personaje al lado es mucho más ancha)
    return `<div class="prest-c" id="prest" data-id="${id}"><section class="panel prest${listo ? ' listo' : ''}${top ? ' top' : ''}">${emb}<div class="pr-mid">${mid}</div>${side}</section></div>`;
  }
  function prestBind() {
    const box = $('#prest'); if (!box) return;
    for (const cv of $$('canvas[data-face]', box)) drawFace(cv, cv.dataset.face);
    const go = $('#pr-go', box); if (go) go.onclick = () => { click(); prestConfirm(box.dataset.id); };
  }
  // (tras comprar una mejora: el recuadro de nuevo, con la misión 1 al día)
  function prestSync() {
    const box = $('#prest'); if (!box) return;
    const tmp = document.createElement('div'); tmp.innerHTML = prestHtml(box.dataset.id);
    if (tmp.firstElementChild) box.replaceWith(tmp.firstElementChild); prestBind();
  }
  // La ventana de confirmación: qué da, a quién se le reinicia el Entrenamiento (con lo que había invertido en él) y qué
  // se queda. Al aceptarlo, Save.prestigiar y la pantalla de nuevo, con el emblema estallando de luz
  function prestConfirm(id) {
    if (!Save.prestListo(id)) { toast('Completa las cuatro misiones.'); return; }
    const ch = SS.CHARS[id], n = Save.prest(id).n;
    const tr = Save.charState(id).training || {};
    const sk = SS.TRAINING.reduce((s, t) => { let x = 0; for (let l = 0; l < Math.min(t.max, tr[t.id] || 0); l++) x += SS.trainCost(t, l); return s + x; }, 0);
    const m = dialog(`<div class="panel mbox pr-confirm"><div class="pr-cf-emb">${ic('pr_next_on', 'pr-star')}<b class="pr-badge">${n + 1}</b></div><h2>¿Conseguir el prestigio ${n + 1}?</h2>`
      + `<p>Bonificación de todas las estadísticas de ${ch.short}:</p><div class="pr-cf-bon"><b>${SS.prestPct(SS.prestBonus(n))}</b><i>→</i><b class="pr-violet">${SS.prestPct(SS.prestBonus(n + 1))}</b></div>`
      + `<p class="pr-cf-warn">${prFace(id)}<span>Se reinician a 0 las mejoras del Entrenamiento de ${ch.short} (${fmt(sk)} ShuriKoins invertidos). No se puede deshacer.</span></p>`
      + '<p class="muted t12">Conservas tus personajes, ShuriKoins, reliquias, llaves, cosméticos y el Entrenamiento de los demás. Después saldrán cuatro misiones nuevas.</p>'
      + '<div class="row r-btns"><button class="btn ghost" id="pr-no">Cancelar</button><button class="btn pr-yes" id="pr-yes">Prestigiar</button></div></div>');
    for (const cv of $$('canvas[data-face]', m)) drawFace(cv, cv.dataset.face);
    $('#pr-no', m).onclick = () => { click(); closeDialog(); };
    $('#pr-yes', m).onclick = () => {
      const r = Save.prestigiar(id);
      closeDialog();
      if (!r.ok) { toast(r.msg); return; }
      SS.Audio.sfx('epic');
      refresh();
      const e = $('#prest .pr-emb'); if (e) { e.classList.add('pr-up'); setTimeout(() => e.classList.remove('pr-up'), 1400); }
    };
  }

  SCREENS.train = () => {
    const d = D(), id = d.selected, ch = SS.CHARS[id];
    if (!ch || !d.chars[id] || !d.chars[id].owned) { setScreen('Entrenamiento', '<p class="muted">Necesitas un personaje para entrenar.</p>'); return; }
    if (!TR_TABS.some(([k]) => k === trTab)) trTab = 'pas';
    trDdClose();
    setScreen('Entrenamiento', `${prestHtml(id)}${trWhoHtml(id)}<div class="set-tabs tr-tabs" id="tr-tabs">${trTabsHtml()}</div><div id="tr-body" class="tr-body"></div>`);
    prestBind();
    trBindWho(id);
    for (const b of $$('#tr-tabs .atab')) b.onclick = () => {
      if (trTab === b.dataset.tab) return;
      click(); trTab = b.dataset.tab;
      $$('#tr-tabs .atab').forEach((x) => x.classList.toggle('on', x === b));
      trRender(id);
      winAnim($('#tr-body'), { opacity: 0, transform: 'none' }, 200);
    };
    trRender(id);
  };
  // dibuja la pestaña abierta (solo su contenido: las pestañas no cambian)
  function trRender(id) {
    const body = $('#tr-body'); if (!body) return;
    const ch = SS.CHARS[id];
    skTipHide();
    if (trTab === 'tipos') { body.innerHTML = `<div class="panel tr-tipos">${tiposTableHtml(ch.tipos)}</div>`; return; }
    trObjSeen.clear();
    // primero las pasivas y debajo el Movimiento Inicial (09-12-2026, a petición; el 08-12-2026 iba arriba)
    // (y, desde el 10-12-2026, debajo del Movimiento Inicial, el Segundo movimiento inicial, el Objeto inicial y, debajo
    // de él, el Segundo y el Tercer objeto)
    // (desde el 16-12-2026, esos seis apartados, del tamaño de las demás, son la segunda parte de las mejoras: debajo de
    // las pasivas, que acaban en Mil Técnicas, y separada de ellas («añade un espaciado entre que termina la última
    // burbuja de "Mil técnicas" y empieza la siguiente burbuja de Movimiento inicial»), en su cuadrícula (.tr-apart), en
    // el orden que pidió Sergio: Movimiento Inicial, Segundo movimiento inicial, Fūinjutsu, Objeto inicial, Segundo
    // objeto y Tercer objeto)
    // (desde el 16-12-2026 las mejoras ya no son los niveles base de las pasivas de la partida: cada nivel suma lo suyo,
    // ver js/data/progression.js; hasta entonces: «Sube su nivel base: X empezará cada partida con ellas ya a ese nivel…»)
    body.innerHTML = `<p class="muted tr-intro">Cada nivel que compres mejora a ${ch.short} en todas sus partidas.</p>`
      + `<div class="grid train tr-pas">${SS.TRAINING.filter((t) => !SS.trainApart(t)).map((t) => upCard(id, t)).join('')}</div>`
      + `<div class="grid train tr-apart">${trStartHtml(id) + trSecondHtml(id) + trSealHtml(id) + trObjHtml(id) + trObjXHtml(id)}</div>`;
    trBindDsp($('.tr-apart', body));
    trBindStart(id);
    trBindSecond(id);
    trBindObj(id);
    trBindObjX(id);
    trBindSeal(id);
    // (las pasivas, cada una por su lado: las de la segunda parte ya tienen lo suyo, que rehace su apartado entero)
    for (const c of $$('.tr-pas > .tcard', body)) trBindUp(id, c);
    trDspNotch();
  }
  // comprar un nivel: solo se rehace su tarjeta, no la pantalla entera (04-12-2026: rehacerla, con el menú, costaba de 40
  // a 60 ms en cada compra), y la barra superior y el menú, con las ShuriKoins que quedan. after: lo que hay que rehacer
  // además (el Movimiento Inicial, su apartado entero)
  function trBindUp(id, root, after) {
    const st = Save.charState(id);
    $$('[data-t]', root).forEach((b) => (b.onclick = () => {
      const t = SS.TRAINING.find((x) => x.id === b.dataset.t), l = Save.trainLevel(id, t.id);
      if (!Save.spend(SS.trainCost(t, l))) return toast('No tienes suficientes ShuriKoins.');
      st.training[t.id] = l + 1; Save.persist(); SS.Audio.sfx('levelup');
      // (uno de los desplegables con algo que elegir: se abre, para elegirlo ya)
      const dsp = (t.pick || t.pick2 || t.obj || t.seal) && trOpen !== t.id;
      if (dsp) trOpen = t.id;
      trWhoSync(id); // (sus niveles, arriba, en el selector)
      prestSync(); // (y la misión 1 del Prestigio)
      if (after) after();
      else { const card = b.closest('.tcard'), tmp = document.createElement('div'); tmp.innerHTML = upCard(id, t); const nc = tmp.firstElementChild; card.replaceWith(nc); trBindUp(id, nc); }
      // (Mil Técnicas desbloquea el Segundo movimiento inicial, y el Objeto inicial, el Segundo objeto: sus apartados,
      // al día)
      if (SS.TRAINING.some((x) => x.need === t.id)) { trRenderSecond(id); trRenderObjX(id); }
      if (dsp) { trDspApply(); trDspReveal(); } else trDspNotch();
      topbar(); if (docked()) renderMenu();
    }));
  }

  // ===== Tienda (desde el 01-12-2026: sustituye a la Invocación, que está en _retirado/invocacion/) =====
  // Los personajes salen de cajas (ver js/data/shop.js). Arriba, «Tus llaves»: las cuatro y cuántas tienes (no se venden:
  // caen en las partidas y son el premio de misiones y logros; unas horas del 01-12-2026 se compraban aquí con
  // ShuriKoins y la única decía «Llega al minuto 30 de una partida»). Debajo, los filtros (anime, con las
  // pestañas de la Colección, y categoría, con sus chips) y las cajas, ordenadas por anime y, dentro de cada anime, por
  // categoría: común, rara, legendaria y única. Cada caja, una tarjeta con el marco y la luz del color de su categoría:
  // su dibujo (que flota), su nombre, una barra con la probabilidad de cada rareza (la de verdad en ese anime:
  // SS.boxOdds) con sus cifras debajo, la llave que la abre con cuántas tienes y dos botones: «Contenido» (ventana con los
  // personajes que pueden salir y su probabilidad; también al tocar la caja) y «Abrir» (gasta la llave y empieza la
  // apertura, js/tienda.js; con 10 llaves o más, desde el 02-12-2026, «x1», «x10» y, con 100, «x100»: abre tantas de
  // golpe). Sin la llave, «Sin llave», apagado (al tocarlo, avisa de cuál falta). Las cajas están
  // siempre: se abren mientras se tenga su llave. Los animes sin personajes todavía (Black Clover, Hunter x Hunter)
  // enseñan sus cajas en gris, «Próximamente».
  const shopF = { anime: 'all', cat: 'all' }; // filtros (se recuerdan mientras el juego está abierto)
  // Secciones (10-12-2026, a petición): la Tienda va en dos pestañas (las de Ajustes y el Entrenamiento: .set-tabs .atab).
  // «Cajas»: tus llaves y las cajas, con sus filtros. «Objetos y sellos»: los objetos y los Sellos de Voluntad. Se
  // recuerda la abierta mientras el juego está abierto; al llegar desde otro sitio se abre la que toca (SCREENS.shop).
  // Desde el 10-12-2026, una tercera, «Técnicas»: los Pergaminos de Técnicas (shopPergHtml). El icono de «Objetos y
  // sellos», desde la noche del 10-12-2026, el pergamino con lazo rojo del usuario (i_objsellos; antes, el de los objetos)
  // El de «Técnicas», desde el 11-12-2026, el pergamino con gema azul del usuario en un círculo azul (i_tecnicas; antes,
  // el pergamino del tipo Oscuro), también en la cabecera de sus Pergaminos de Técnicas (shopPergHtml)
  // (desde el 16-12-2026, «Reliquias y sellos»: los objetos se llaman reliquias)
  const SHOP_TABS = [['cajas', 'Cajas'], ['objetos', 'Reliquias y sellos'], ['tecnicas', 'Técnicas']];
  let shopTab = 'cajas';
  const shopTabIcon = (k) => (k === 'cajas' ? `<img class="mic" src="${SS.boxImg('naruto', 'legendaria', true)}" alt="" draggable="false">`
    : k === 'tecnicas' ? ic('i_tecnicas') : ic('i_objsellos'));
  const SHOP_ALL = { id: 'all', name: 'Todos', icon: 'i_album', color: '#ffd84a' };
  // «¡Nuevo ninja!», «¡Nuevo pirata!»… (frases enteras, para poder traducirlas: js/i18n.js)
  const NEW_TXT = { naruto: '¡Nuevo ninja!', onepiece: '¡Nuevo pirata!', dragonball: '¡Nuevo guerrero!', jjk: '¡Nuevo hechicero!' };
  UI.newTxt = (id) => NEW_TXT[SS.CHARS[id].anime] || '¡Nuevo personaje!';
  // botones para abrir la caja B de un anime: «Abrir» (una, con su llave) o, sin ella, «Sin llave», apagado. Desde el
  // 02-12-2026, con llaves para abrir varias de golpe (OPEN_N: 10 y 100), en su propia fila (.bx-multi), una opción
  // por cada cantidad que se pueda pagar: «x1», «x10» y «x100» (data-n: cuántas)
  const OPEN_N = [1, 10, 100];
  function shopOpenBtn(anime, B, cls = '') {
    const K = SS.KEY[B.key], n = Save.keyCount(K.id), data = `data-open="${anime}:${B.id}"`;
    if (!n) return `<button class="btn bx-open off ${cls}" ${data}><span>Sin llave</span></button>`;
    if (n < OPEN_N[1]) return `<button class="btn green bx-open ${cls}" ${data} data-n="1">${ic('k_' + K.id)}<span>Abrir</span></button>`;
    // (en las tarjetas, que son estrechas, solo «x10»; en la ventana de contenido, «Abrir x10», del tamaño de «Cerrar»:
    // hasta la noche del 02-12-2026, grandes como el «Abrir» suelto, y los tres juntos se veían enormes; en ventanas
    // estrechas, sin «Abrir», que la llave ya lo dice: ver .si-btns .ab)
    const dlg = cls.includes('big'), mc = cls.replace(/\bbig\b/, '').trim();
    // (.n1: su texto acaba en «1», ver .btn.n1 en css/style.css)
    return `<div class="bx-multi">${OPEN_N.filter((m) => n >= m).map((m) => `<button class="btn green bx-open ${mc}${m === 1 ? ' n1' : ''}" ${data} data-n="${m}" title="Abrir ${m}">${ic('k_' + K.id)}<span>${dlg ? '<span class="ab">Abrir </span>' : ''}x${m}</span></button>`).join('')}</div>`;
  }
  // probabilidades de una caja en un anime: la barra (un tramo por rareza) y las cifras
  function shopOddsHtml(o) {
    const on = o.tier.map((p, r) => [p, r]).filter(([p]) => p > 0);
    return `<div class="bx-bar">${on.map(([p, r]) => `<i class="rar${r}" style="flex:${p}"></i>`).join('')}</div>`
      + `<div class="bx-odds">${on.map(([p, r]) => `<span class="rtext rar${r}">${pct(p)}%</span>`).join('')}</div>`;
  }
  function shopBox(A, B, soon) {
    const K = SS.KEY[B.key], n = Save.keyCount(K.id);
    return `<div class="bx rar${B.rar}${soon ? ' soon' : ''}" data-box="${A.id}:${B.id}"${soon ? '' : ' tabindex="0"'}>`
      + `<div class="bx-art"><img src="${SS.boxImg(A.id, B.id, true)}" alt="${B.name}" draggable="false" loading="lazy"></div>`
      + `<div class="bx-name">${B.name}</div>`
      + (soon ? '<div class="bx-soon">Próximamente</div>' : shopOddsHtml(SS.boxOdds(A.id, B.id))
        + `<div class="bx-key${n ? '' : ' none'}" title="${K.name}">${ic('k_' + K.id)}<span>${K.name}</span><b>${fmt(n)}</b></div>`
        + `<div class="bx-btns"><button class="btn ghost small" data-info="${A.id}:${B.id}">Contenido</button>${shopOpenBtn(A.id, B)}</div>`)
      + '</div>';
  }
  // Sellos de Voluntad (09-12-2026, a petición; SS.SELLOS, js/data/voluntades.js): debajo de «Tus llaves», su apartado
  // con los que tienes y los dos que se venden (el suelto y el pack de tres, con lo que se ahorra), cada uno con su
  // dibujo, su frase y su precio en ShuriKoins (el botón, apagado si no te llega). Se usan en la ficha de la Colección
  function shopWillHtml() {
    const ryo = D().ryo;
    return `<section class="panel shop-will" id="shop-will"><div class="sk-h"><img class="sw-emb" src="assets/tienda/voluntad/voluntad.png" alt="" draggable="false"><h3>Sellos de Voluntad</h3><span class="muted">Despiertan una nueva voluntad en un personaje y cambian para siempre sus atributos de combate. Úsalos en su ficha de la Colección.</span><span class="sw-have">${ic('v_sello')}<span>Tienes</span><b>${fmt(Save.sellos())}</b></span></div>
      <div class="sw-list">${SS.SELLOS.map((it) => `<div class="sw-item${it.n > 1 ? ' pack' : ''}"><div class="sw-art"><img src="${it.img}" alt="" draggable="false" loading="lazy"></div>
        <div class="sw-b"><b class="sw-n">${it.name}</b><small class="sw-k">Consumible especial</small><span class="sw-d">${it.desc}</span>
          <div class="sw-buy-row"><button class="btn sw-buy${ryo < it.price ? ' off' : ''}" data-buy="${it.id}">${ic('ryo')}<b>${fmt(it.price)}</b><span>ShuriKoins</span></button>${it.save > 0 ? `<span class="sw-save">Ahorro de ${fmt(it.save)} ShuriKoins</span>` : ''}</div></div></div>`).join('')}</div></section>`;
  }
  // comprar: los sellos que tienes y los botones (apagados si ya no te llega) se ponen al día sin rehacer la Tienda
  function shopBindWill() {
    $$('.shop [data-buy]').forEach((b) => (b.onclick = () => {
      const it = SS.SELLOS.find((x) => x.id === b.dataset.buy);
      const got = Save.buySellos(it.id);
      if (!got) { toast('No tienes suficientes ShuriKoins.'); return; }
      SS.Audio.sfx('coin');
      // (los que tienes, en su apartado: el primer «Tienes» de la pestaña es el de las reliquias, que van antes; hasta el
      // 18-12-2026 se cambiaba ese, y el de los sellos no se movía hasta volver a abrir la Tienda)
      const h = $('.shop .shop-will .sw-have b'); if (h) h.textContent = fmt(Save.sellos());
      $$('.shop [data-buy]').forEach((x) => x.classList.toggle('off', D().ryo < SS.SELLOS.find((y) => y.id === x.dataset.buy).price));
      $$('.shop [data-obuy]').forEach((x) => x.classList.toggle('off', D().ryo < SS.objPrice(x.dataset.obuy)));
      topbar(); if (docked()) renderMenu();
    }));
  }
  // Objetos (10-12-2026, a petición; SS.OBJ_PRICE y los demás, en js/data/shop.js): debajo de los Sellos de Voluntad, su
  // apartado con los que tienes y todos los que se venden (las habilidades especiales de los jefes de las grietas), con
  // los filtros de su clase (Reliquias, Transformaciones, Compañeros). Cada uno, una tarjeta pequeña con su icono, su
  // nombre, su clase, cuántos tienes y su precio (el botón, apagado si no te llega); al tocarla, su ventana con lo que hace
  // y los botones de comprar 1 o 5 y de llevarlo. Se acumulan, y con el Objeto inicial del Entrenamiento el personaje
  // empieza la partida con el que elijas puesto: cada partida gasta uno. Desde el 16-12-2026, «Reliquias»: todas de la
  // misma clase, así que sin filtros (eran Reliquias, Transformaciones y Compañeros)
  function shopObjTile(o) {
    const X = SS.SPECIALS[o], n = Save.objCount(o), price = SS.objPrice(o), eq = Save.startObj(D().selected) === o;
    return `<div class="ob${n ? ' own' : ''}${eq ? ' eq' : ''}" data-oinfo="${o}" tabindex="0" style="--oc:${X.color}">`
      + `<div class="ob-art">${ic('s_' + o)}${n ? `<b class="ob-n">x${fmt(n)}</b>` : ''}</div>`
      + `<div class="ob-t"><b class="ob-name">${X.name}</b><small class="ob-k">${SS.objKindTxt(o)}</small>${eq ? '<span class="ob-eq">Equipada</span>' : ''}</div>`
      + `<button class="btn ob-buy${D().ryo < price ? ' off' : ''}" data-obuy="${o}">${ic('ryo')}<b>${fmt(price)}</b></button></div>`;
  }
  function shopObjHtml() {
    const list = SS.objList();
    return `<section class="panel shop-obj" id="shop-obj"><div class="sk-h">${ic('i_objeto')}<h3>Reliquias</h3><span class="muted">Empieza la partida con la reliquia que quieras ya puesta, como si se la hubieras ganado a un jefe de grieta. Se acumulan y cada partida con una gasta una. Elige cuál llevas en el Entrenamiento → Reliquia inicial.</span><span class="sw-have">${ic('i_objeto')}<span>Tienes</span><b>${fmt(Save.objCount())}</b></span></div>`
      + `<div class="ob-list">${list.map(shopObjTile).join('')}</div></section>`;
  }
  // compra n del objeto o: los que tienes, la tarjeta y los botones (apagados si ya no te llega) se ponen al día sin
  // rehacer la Tienda
  function shopBuyObj(o, n) {
    const got = Save.buyObj(o, n);
    if (!got) { toast('No tienes suficientes ShuriKoins.'); return false; }
    SS.Audio.sfx('coin');
    shopObjSync();
    return true;
  }
  function shopObjSync() {
    const box = $('.shop .shop-obj'); if (box) {
      const h = $('.sw-have b', box); if (h) h.textContent = fmt(Save.objCount());
      for (const t of $$('[data-oinfo]', box)) { const tmp = document.createElement('div'); tmp.innerHTML = shopObjTile(t.dataset.oinfo); t.replaceWith(tmp.firstElementChild); }
      shopBindObjTiles(box);
    }
    $$('.shop [data-buy]').forEach((x) => x.classList.toggle('off', D().ryo < SS.SELLOS.find((y) => y.id === x.dataset.buy).price));
    topbar(); if (docked()) renderMenu();
  }
  function shopBindObjTiles(box) {
    for (const b of $$('[data-obuy]', box)) b.onclick = (e) => { e.stopPropagation(); click(); shopBuyObj(b.dataset.obuy, 1); };
    if (skAnchor && !skAnchor.isConnected) skTipHide(); // (la tarjeta se ha rehecho al comprar)
    for (const c of $$('[data-oinfo]', box)) {
      bindObjTip(c); // (al pasar por encima, lo que hace)
      c.onclick = () => { click(); skTipHide(); shopObjInfo(c.dataset.oinfo); };
      c.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); c.click(); } };
    }
  }
  function shopBindObj() {
    const box = $('.shop .shop-obj'); if (!box) return;
    shopBindObjTiles(box);
  }
  // Ventana de un objeto: su icono, su nombre, su clase y lo que hace; cuántos tienes; comprar 1 o 5 (con su precio) y
  // «Llevar con …»: lo elige para el personaje en uso (si tiene el Objeto inicial; si no, lo dice)
  function shopObjInfo(o) {
    const X = SS.SPECIALS[o], price = SS.objPrice(o), id = D().selected, ch = SS.CHARS[id], n = Save.objCount(o);
    const has = ch && Save.trainLevel(id, 'objeto') > 0, eq = Save.startObj(id) === o;
    const m = dialog(`<div class="panel mbox ob-info" data-o="${o}" style="--oc:${X.color}">
      <div class="oi-h"><div class="oi-art">${ic('s_' + o)}</div><div class="oi-t"><small>${SS.objKindTxt(o)}</small><h2>${X.name}</h2><span>Tienes <b>${fmt(n)}</b></span></div></div>
      <p class="oi-d">${X.desc}</p>
      <p class="muted t12 oi-note">${!ch ? '' : eq ? ch.short + ' ya empieza la partida con ella. Cada partida gasta una.' : has ? 'Ponla y ' + ch.short + ' empezará la partida con ella. Cada partida gasta una.' : 'Para empezar la partida con ella, desbloquea la Reliquia inicial en el Entrenamiento de ' + ch.short + '.'}</p>
      <div class="row oi-btns"><button class="btn ghost" id="oi-close">Cerrar</button>`
      + [1, 5].map((k) => `<button class="btn ob-buy${D().ryo < price * k ? ' off' : ''}" data-obuy-n="${k}">${k > 1 ? '<span>x' + k + '</span>' : ''}${ic('ryo')}<b>${fmt(price * k)}</b></button>`).join('')
      + (ch && has && !eq ? `<button class="btn green" id="oi-eq">Llevar con ${ch.short}</button>` : '')
      + '</div></div>');
    $('#oi-close', m).onclick = () => { click(); closeDialog(); };
    for (const b of $$('[data-obuy-n]', m)) b.onclick = () => { click(); if (shopBuyObj(o, +b.dataset.obuyN)) shopObjInfo(o); };
    const q = $('#oi-eq', m); if (q) q.onclick = () => { click(); Save.setStartObj(id, o); shopObjSync(); shopObjInfo(o); };
  }
  // ---- Pergaminos de Técnicas (10-12-2026, a petición; datos en js/data/pergaminos.js, lógica en js/save.js) ----
  // La pestaña «Técnicas» de la Tienda: arriba, qué son y cuántos tienes; debajo, dos vistas (pergF.view): «Tienda»
  // (los que se venden hoy, SS.pergHoy, con la cuenta atrás hasta que cambian a medianoche) e «Inventario» (los que
  // tienes sin usar, con el botón de usarlos, se vendan hoy o no). Cada pergamino es una tarjeta (.pg) con su dibujo (el
  // del tipo de su técnica) en un marco de ese color, cuántos tienes, su nombre, su tipo, las caras de sus personajes
  // compatibles y su precio (en el Inventario, «Usar»). Al tocarla, su ventana (pergInfo): la técnica, los compatibles y
  // cómo está cada uno, comprar 1 o 5 (si se vende hoy) y usarlo. Usarlo (pergUse) es elegir a quién se la enseña y
  // confirmar. (Hasta la tarde del 10-12-2026 se vendían todos a la vez, con rarezas y un filtro de rareza: se quitaron a
  // petición. Hasta esa noche, una tercera vista, «Aprendidas», con las técnicas que ya habían aprendido tus personajes:
  // se quitó a petición; se siguen viendo en la ficha de cada uno, en la Colección)
  const pergF = { view: 'tienda' }; // (se recuerda mientras el juego está abierto)
  const PERG_VIEWS = [['tienda', 'Tienda'], ['inv', 'Inventario']];
  const pergImgHtml = (p, cls = 'pg-img') => `<img class="${cls}" src="${SS.pergImg(p)}" alt="" draggable="false">`;
  // (su color, el de su tipo: --tc, el brillo; --rc, el marco)
  const pergStyle = (p) => { const T = SS.TIPOS[SS.pergTipo(p)]; return T ? ` style="--tc:${T.color};--rc:${T.color}"` : ''; };
  // lo que falta para que cambien los de la Tienda (hh:mm:ss)
  const pergLeft = () => { const t = Math.max(0, Math.floor((SS.pergNext() - Date.now()) / 1000)); return [Math.floor(t / 3600), Math.floor(t / 60) % 60, t % 60].map((v) => String(v).padStart(2, '0')).join(':'); };
  // las caras de los personajes (lienzos: se dibujan ya puestos, pergFaces)
  const pergFace = (id) => (hasPortrait(id) ? `<canvas class="face" data-face="${id}" title="${SS.CHARS[id].short}"></canvas>` : noArt('face'));
  function pergFaces(root) { for (const cv of $$('canvas[data-face]:not([data-drawn])', root)) { cv.dataset.drawn = 1; drawFace(cv, cv.dataset.face); } }
  function pergTile(p, inv) {
    const n = Save.pergCount(p.id), who = SS.pergChars(p), price = SS.pergPrecio(p), can = Save.pergTargets(p.id).length;
    const whoTxt = who.length === 1 ? SS.CHARS[who[0]].short : who.length + ' personajes compatibles';
    const act = inv
      ? `<button class="btn green pg-use${can ? '' : ' off'}" data-puse="${p.id}">Usar</button>`
      : `<button class="btn ob-buy${D().ryo < price ? ' off' : ''}" data-pbuy="${p.id}">${ic('ryo')}<b>${fmt(price)}</b></button>`;
    return `<div class="pg${n ? ' own' : ''}" data-pinfo="${p.id}" tabindex="0"${pergStyle(p)}>`
      + `<div class="pg-art">${pergImgHtml(p)}${n ? `<b class="ob-n">x${fmt(n)}</b>` : ''}</div>`
      + `<div class="pg-t"><b class="pg-name">${SS.pergName(p)}</b><span class="pg-tags">${tipoHtml(SS.pergTipo(p), 'xs')}${catHtml(SS.jutsuCat(p.jutsu), 'xs')}</span></div>`
      + `<div class="pg-who"><span class="pg-faces">${who.slice(0, 4).map(pergFace).join('')}${who.length > 4 ? `<i>+${who.length - 4}</i>` : ''}</span><small>${whoTxt}</small></div>`
      + act + '</div>';
  }
  function shopPergHtml() {
    const hoy = SS.pergHoy(), inv = pergF.view === 'inv', n = Save.pergCount();
    const cnt = { tienda: hoy.length, inv: n };
    const list = inv ? SS.pergList().filter((p) => Save.pergCount(p.id) > 0) : hoy;
    const body = list.length ? `<div class="pg-list">${list.map((p) => pergTile(p, inv)).join('')}</div>`
      : `<div class="pg-none muted">${inv ? 'No tienes pergaminos. Cómpralos en la Tienda con ShuriKoins.' : 'Hoy no hay pergaminos a la venta.'}</div>`;
    return `<section class="panel shop-perg" id="shop-perg"><div class="sk-h">${ic('i_tecnicas', 'pg-emb')}<h3>Pergaminos de Técnicas</h3><span class="muted">Enseñan a un personaje compatible una técnica que no es de su tipo, para siempre. La técnica conserva su tipo, sus efectividades, sus estadísticas y sus niveles, y el personaje no cambia de tipo ni de resistencias. Cada pergamino se gasta al usarlo, siempre fuera de las partidas.</span><span class="sw-have"><img src="assets/tienda/pergaminos/oscuro.png" alt="" draggable="false"><span>Tienes</span><b>${fmt(n)}</b></span></div>`
      + `<div class="pg-bar"><div class="cx-chips pg-views">${PERG_VIEWS.map(([k, t]) => `<button class="chip ${pergF.view === k ? 'on' : ''}" data-pview="${k}">${t}<i class="pg-cnt">${fmt(cnt[k])}</i></button>`).join('')}</div>`
      // (en la Tienda, cuándo cambian: la cuenta atrás, que va sola, pergTimer)
      + (pergF.view === 'tienda' ? `<span class="pg-timer" title="Cada día, a medianoche, la Tienda vende otros pergaminos"><i aria-hidden="true">⏳</i><span>Nuevos pergaminos en</span><b data-ptimer="${SS.pergDayKey()}">${pergLeft()}</b></span>` : '')
      + `</div>${body}</section>`;
  }
  // la cuenta atrás de la Tienda: cada segundo mientras se ve; al llegar la medianoche, la Tienda se rehace con los nuevos
  let pergTick = null;
  function pergTimer() {
    if (pergTick) return;
    pergTick = setInterval(() => {
      const b = $('[data-ptimer]');
      if (!b) { clearInterval(pergTick); pergTick = null; return; }
      if (b.dataset.ptimer !== SS.pergDayKey()) { shopPergSync(); return; }
      b.textContent = pergLeft();
    }, 1000);
  }
  // la pestaña entera otra vez (al comprar, usar o cambiar de vista o de filtro), en su sitio
  function shopPergSync() {
    const box = $('.shop .shop-perg'); if (box) {
      const tmp = document.createElement('div'); tmp.innerHTML = shopPergHtml();
      if (skAnchor && box.contains(skAnchor)) skTipHide();
      box.replaceWith(tmp.firstElementChild); shopBindPerg();
    }
    topbar(); if (docked()) renderMenu();
  }
  function shopBindPerg() {
    const box = $('.shop .shop-perg'); if (!box) return;
    pergFaces(box);
    for (const b of $$('[data-pview]', box)) b.onclick = () => { if (pergF.view === b.dataset.pview) return; click(); pergF.view = b.dataset.pview; shopPergSync(); };
    for (const b of $$('[data-pbuy]', box)) b.onclick = (e) => { e.stopPropagation(); click(); pergBuy(b.dataset.pbuy, 1); };
    for (const b of $$('[data-puse]', box)) b.onclick = (e) => { e.stopPropagation(); click(); pergUse(b.dataset.puse); };
    for (const c of $$('[data-pinfo]', box)) {
      c.onclick = () => { click(); pergInfo(c.dataset.pinfo); };
      c.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); c.click(); } };
    }
    pergTimer();
  }
  // compra n del pergamino pid: los que tienes y los botones se ponen al día
  function pergBuy(pid, n) {
    if (!SS.pergOnSale(pid)) { toast('Este pergamino no está hoy en la Tienda.'); return false; }
    const p = SS.PERG[pid], got = Save.buyPerg(pid, n);
    if (!got) { toast('No tienes suficientes ShuriKoins.'); return false; }
    SS.Audio.sfx('coin');
    pergAfter();
    return true;
  }
  // tras comprar o usar uno: la Tienda o la ficha de la Colección (si están abiertas) y la barra superior
  function pergAfter() {
    if (curScreen === 'shop' && $('.shop .shop-perg')) shopPergSync();
    else if (curScreen === 'collection') refresh();
    else { topbar(); if (docked()) renderMenu(); }
  }
  // cómo está cada compatible con el pergamino (Save.pergState)
  const PERG_ST = { learned: '✓ Aprendida', tipo: 'Ya la usa por su tipo', notOwned: 'No lo tienes', ok: 'Puede aprenderla', nope: 'No compatible' };
  // Ventana de un pergamino: su dibujo, su nombre, su tipo, si se vende hoy y cuántos tienes; la técnica que enseña (su
  // icono, con su ficha flotante, su clase y lo que hace); sus personajes compatibles (cara, nombre y cómo está cada uno) y
  // los botones: comprar 1 o 5 (solo si se vende hoy; si no, cuándo cambia la Tienda) y «Usar pergamino» (si tienes alguno
  // y alguien puede aprenderla)
  function pergInfo(pid) {
    const p = SS.PERG[pid]; if (!p) return;
    const J = SS.JUTSU[p.jutsu], n = Save.pergCount(pid), price = SS.pergPrecio(p), can = Save.pergTargets(pid).length, sale = SS.pergOnSale(pid);
    const who = (p.chars || []).filter((id, i, a) => SS.CHARS[id] && a.indexOf(id) === i);
    const rows = who.map((id) => { const st = Save.pergState(pid, id); return `<div class="pi-c st-${st}">${pergFace(id)}<b class="rtext rar${SS.CHARS[id].rarity}">${SS.CHARS[id].short}</b><span class="pi-st">${PERG_ST[st]}</span></div>`; }).join('');
    const note = (!sale ? `<p class="pi-off"><span>Hoy no está a la venta. La Tienda cambia sus pergaminos cada 24 horas: los próximos llegan en</span> <b>${pergLeft()}</b></p>` : '')
      + (!n || can ? '' : '<p class="pi-warn">Ninguno de tus personajes compatibles puede aprenderla ahora.</p>');
    const m = dialog(`<div class="panel mbox pg-info" data-p="${pid}"${pergStyle(p)}>
      <div class="oi-h"><div class="pi-art">${pergImgHtml(p)}</div><div class="oi-t"><small>Pergamino de Técnica · Consumible</small><h2>${SS.pergName(p)}</h2><div class="pi-tags">${tipoHtml(SS.pergTipo(p), 'xs')}${catHtml(SS.jutsuCat(p.jutsu), 'xs')}${sale ? '<span class="pi-sale">A la venta hoy</span>' : ''}</div><span>Tienes <b>${fmt(n)}</b></span></div></div>
      <div class="pi-tech"><button type="button" class="sk-ic" data-sk="${p.jutsu}" aria-label="${J.name}">${ic('j_' + p.jutsu)}</button><div class="pi-tb"><b>${J.name}</b><small>${tkKind(J)}</small><span>${J.desc || ''}</span></div></div>
      <div class="pi-who"><small>Personajes compatibles</small><div class="pi-list">${rows}</div></div>
      <p class="muted t12 oi-note">La técnica conserva su tipo, sus efectividades, sus estadísticas y sus 5 niveles. El personaje no cambia de tipo, de estadísticas, de pasiva ni de resistencias.</p>${note}
      <div class="row oi-btns"><button class="btn ghost" id="pi-close">Cerrar</button>`
      + (sale ? [1, 5].map((k) => `<button class="btn ob-buy${D().ryo < price * k ? ' off' : ''}" data-pbuy-n="${k}">${k > 1 ? '<span>x' + k + '</span>' : ''}${ic('ryo')}<b>${fmt(price * k)}</b></button>`).join('') : '')
      + (n ? `<button class="btn green${can ? '' : ' off'}" id="pi-use">Usar pergamino</button>` : '')
      + '</div></div>');
    pergFaces(m); bindColSkills(m);
    $('#pi-close', m).onclick = () => { click(); closeDialog(); };
    for (const b of $$('[data-pbuy-n]', m)) b.onclick = () => { click(); if (pergBuy(pid, +b.dataset.pbuyN)) pergInfo(pid); };
    const u = $('#pi-use', m); if (u) u.onclick = () => { click(); if (!can) { toast('Ninguno de tus personajes compatibles puede aprenderla ahora.'); return; } pergUse(pid); };
  }
  // Usar un pergamino: sus personajes compatibles como tarjetas (cara, nombre y cómo está; los que no pueden, apagados).
  // Se elige uno (pre: el que ya viene elegido, desde su ficha) y se confirma: se gasta uno y lo aprende para siempre
  function pergUse(pid, pre) {
    const p = SS.PERG[pid]; if (!p) return;
    if (game) { toast('Los pergaminos solo se pueden usar fuera de las partidas.'); return; }
    const n = Save.pergCount(pid), name = SS.pergName(p);
    if (n < 1) { toast('No te queda ningún pergamino de esta técnica.'); return; }
    const who = SS.pergChars(p), ok = Save.pergTargets(pid);
    let sel = ok.includes(pre) ? pre : ok.length === 1 ? ok[0] : null;
    const m = dialog(`<div class="panel mbox pg-info pg-use" data-p="${pid}"${pergStyle(p)}>
      <div class="oi-h"><div class="pi-art">${pergImgHtml(p)}</div><div class="oi-t"><small>Usar pergamino</small><h2>${name}</h2><span>Elige quién aprenderá esta técnica. Tienes <b>${fmt(n)}</b>.</span></div></div>
      <div class="pu-grid">${who.map((id) => { const st = Save.pergState(pid, id), on = st === 'ok'; return `<button type="button" class="pu-c${on ? '' : ' off'}" data-id="${id}"${on ? '' : ' disabled'}>${pergFace(id)}<b class="rtext rar${SS.CHARS[id].rarity}">${SS.CHARS[id].short}</b><small>${PERG_ST[st]}</small></button>`; }).join('')}</div>
      <p class="pu-note"></p>
      <div class="row oi-btns"><button class="btn ghost" id="pu-close">Cancelar</button><button class="btn green" id="pu-go"></button></div></div>`);
    pergFaces(m);
    const go = $('#pu-go', m), note = $('.pu-note', m);
    const show = () => {
      $$('.pu-c', m).forEach((b) => b.classList.toggle('on', b.dataset.id === sel));
      if (sel) { const ch = SS.CHARS[sel]; go.disabled = false; go.innerHTML = `<span>Enseñar a ${ch.short}</span>`; note.innerHTML = `<span>${ch.short} aprenderá</span> <b>${name}</b> <span>para siempre. Se gastará 1 pergamino.</span>`; }
      else { go.disabled = true; go.innerHTML = '<span>Elige un personaje</span>'; note.textContent = 'Toca el personaje que quieres que aprenda la técnica.'; }
    };
    $$('.pu-c:not(.off)', m).forEach((b) => (b.onclick = () => { click(); sel = b.dataset.id; show(); }));
    $('#pu-close', m).onclick = () => { click(); closeDialog(); };
    go.onclick = () => {
      if (!sel) return;
      const r = Save.usePerg(pid, sel);
      if (!r.ok) { toast(r.msg); return; }
      const ch = SS.CHARS[sel];
      SS.Audio.sfx('levelup'); closeDialog();
      pergAfter();
    };
    show();
  }
  SCREENS.shop = (anime) => {
    // desde la ficha de un personaje que falta (o su botón «Conseguir»): las cajas de su anime; desde la ventana de
    // las voluntades sin sellos ('sellos'): la Tienda, con los Sellos de Voluntad a la vista; desde el Objeto inicial
    // del Entrenamiento ('objetos'), con los objetos
    // (y desde las llaves de la barra superior, 'cajas': las cajas). Desde la ficha de un personaje, 'tecnicas:<id>': los
    // Pergaminos de Técnicas, con la ventana de ese pergamino abierta
    const toWill = anime === 'sellos', toObj = anime === 'objetos';
    if (anime && SS.ANIMES.some((A) => A.id === anime)) { shopF.anime = anime; shopTab = 'cajas'; UI._arg = null; }
    if (anime === 'cajas') { shopTab = 'cajas'; UI._arg = null; }
    if (toWill || toObj) shopTab = 'objetos';
    const toPerg = typeof anime === 'string' && /^tecnicas(:|$)/.test(anime) ? anime.slice(9) : null;
    if (toPerg !== null) { shopTab = 'tecnicas'; UI._arg = null; if (toPerg) pergF.view = 'tienda'; }
    const tabsBar = `<div class="set-tabs shop-tabs" id="shop-tabs">${SHOP_TABS.map(([k, t]) => `<button class="atab ${k === shopTab ? 'on' : ''}" data-stab="${k}">${shopTabIcon(k)}<span class="an">${t}</span></button>`).join('')}</div>`;
    if (shopTab === 'tecnicas') {
      setScreen('Tienda', `${tabsBar}<div class="shop">${shopPergHtml()}</div>`);
      shopBindTabs();
      shopBindPerg();
      if (toPerg && SS.PERG[toPerg]) pergInfo(toPerg);
      return;
    }
    if (shopTab === 'objetos') {
      setScreen('Tienda', `${tabsBar}<div class="shop">${shopObjHtml()}${shopWillHtml()}</div>`);
      shopBindTabs();
      shopBindWill();
      shopBindObj();
      if (toWill) { UI._arg = null; const w = $('#shop-will'); if (w) w.scrollIntoView({ block: 'center' }); }
      if (toObj) UI._arg = null;
      return;
    }
    const tabs = [SHOP_ALL].concat(SS.ANIMES);
    const keys = `<section class="panel shop-keys"><div class="sk-h"><h3>Tus llaves</h3><span class="muted">Cada caja se abre con su llave, que se gasta al abrirla.</span></div><div class="sk-list">${SS.KEYS.map((K) => {
      const n = Save.keyCount(K.id), B = SS.BOXES.find((b) => b.key === K.id);
      return `<div class="sk rar${B.rar}${n ? '' : ' none'}"><img class="sk-img" src="assets/tienda/llaves/${K.id}.png" alt="" draggable="false">`
        + `<div class="sk-b"><b class="sk-n">${K.name}</b><span class="sk-c">Tienes <b>${fmt(n)}</b></span></div></div>`;
    }).join('')}</div></section>`;
    const bar = `<div class="shop-bar"><div class="col-tabs">${tabs.map((A) => {
      const ids = A.id === 'all' ? SS.CHAR_ORDER : SS.boxPool(A.id), n = ids.length;
      return `<button class="atab ${shopF.anime === A.id ? 'on' : ''}" data-anime="${A.id}" style="--ac:${A.color}">${ic(A.icon)}<span class="an">${A.name}</span><small>${n ? ids.filter(isOwned).length + '/' + n : 'Próximamente'}</small></button>`;
    }).join('')}</div><div class="cx-chips shop-cats">${[{ id: 'all', cat: 'Todas', rar: null }].concat(SS.BOXES).map((B) => `<button class="chip ${B.rar === null ? '' : 'rar' + B.rar} ${shopF.cat === B.id ? 'on' : ''}" data-cat="${B.id}">${B.cat}</button>`).join('')}</div></div>`;
    const boxes = SS.BOXES.filter((B) => shopF.cat === 'all' || shopF.cat === B.id);
    const secs = SS.ANIMES.filter((A) => shopF.anime === 'all' || shopF.anime === A.id).map((A) => {
      const ids = SS.boxPool(A.id), soon = !ids.length;
      return `<section class="shop-sec${soon ? ' soon' : ''}" style="--ac:${A.color}"><div class="shop-sh">${ic(A.icon)}<b>${A.name}</b><span class="muted">${soon ? 'Próximamente' : `Tienes ${ids.filter(isOwned).length} de ${ids.length}`}</span></div>`
        + `<div class="shop-boxes">${boxes.map((B) => shopBox(A, B, soon)).join('')}</div></section>`;
    }).join('');
    setScreen('Tienda', `${tabsBar}<div class="shop">${keys}${bar}${secs}</div>`);
    shopBindTabs();
    $$('[data-anime]').forEach((b) => (b.onclick = () => { if (shopF.anime === b.dataset.anime) return; click(); shopF.anime = b.dataset.anime; refresh(); }));
    $$('[data-cat]').forEach((b) => (b.onclick = () => { if (shopF.cat === b.dataset.cat) return; click(); shopF.cat = b.dataset.cat; refresh(); }));
    $$('.shop [data-open]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const [a, x] = b.dataset.open.split(':'); shopOpen(a, x, +b.dataset.n || 1); }));
    $$('.shop [data-info]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); const [a, x] = b.dataset.info.split(':'); click(); shopInfo(a, x); }));
    $$('.shop .bx:not(.soon)').forEach((c) => {
      c.onclick = () => { const [a, x] = c.dataset.box.split(':'); click(); shopInfo(a, x); };
      c.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); c.click(); } };
    });
  };
  // cambiar de pestaña: la Tienda entera, con la otra, desde arriba
  function shopBindTabs() {
    for (const b of $$('#shop-tabs .atab')) b.onclick = () => {
      if (shopTab === b.dataset.stab) return;
      click(); shopTab = b.dataset.stab; UI._arg = null;
      refresh();
      $('#screen').scrollTop = 0;
      winAnim($('#scr-body'), { opacity: 0, transform: 'none' }, 200);
    };
  }
  // tras abrir: la Tienda (si está abierta), la ventana de contenido (si lo está) y la barra superior
  function refreshShop() {
    if (curScreen === 'shop') refresh(); else { topbar(); if (docked()) renderMenu(); }
    const m = $('#dialog .shop-info'); if (m) shopInfo(m.dataset.anime, m.dataset.box);
  }
  // Abre n cajas boxId de un anime (1, 10 o 100; sin llaves bastantes, solo avisa de cuál le falta): gasta las llaves,
  // sortea los personajes (Save.openBoxes) y empieza la apertura (SS.Cajas.play: con una, su premio; con varias, la
  // ruleta frena en el mejor y luego salen todos). Al terminar, la Tienda se pone al día; las opciones de abrir más (en
  // el final de la apertura) vuelven a llamar aquí con la misma caja
  function shopOpen(anime, boxId, n = 1) {
    const B = SS.BOX[boxId], K = SS.KEY[B.key];
    if (Save.keyCount(K.id) < n) { toast('<span>' + (n > 1 ? 'Necesitas ' + fmt(n) : 'Necesitas una') + '</span> ' + ic('k_' + K.id) + '<b>' + K.name + '</b>'); return false; }
    const res = Save.openBoxes(anime, boxId, n);
    if (!res.length) { toast('Esta caja aún no tiene personajes.'); refreshShop(); return false; }
    closeDialog(); click();
    SS.Cajas.play(res, {
      // las opciones del final: abrir 1, 10 o 100 más, las que se puedan pagar con las llaves que quedan
      again: () => { const k = Save.keyCount(K.id); return k ? { n: k, k: K.id, opts: OPEN_N.filter((m) => k >= m) } : null; },
      run: (m) => shopOpen(anime, boxId, m || 1),
      // (la Tienda, que queda tapada, se pone al día al cerrar; hasta el 02-12-2026 también al empezar, y rehacerla
      // entera con la apertura ya puesta daba un tirón de más de 100 ms justo al abrir)
      done: () => refreshShop(),
    });
    return true;
  }
  // Ventana con el contenido de una caja: cada rareza que puede salir (su probabilidad y la de cada uno de sus
  // personajes) y sus personajes, con los que ya tienes marcados; lo que dan los repetidos y el botón de abrir
  function shopInfo(anime, boxId) {
    const A = SS.ANIMES.find((a) => a.id === anime), B = SS.BOX[boxId], K = SS.KEY[B.key], o = SS.boxOdds(anime, boxId);
    const tiers = SS.RARITY.slice().reverse().filter((R) => o.tier[R.id] > 0);
    const moved = B.odds.some((p, r) => p > 0 && !o.n[r]); // rarezas sin personajes en este anime (su parte pasa a otra)
    const m = dialog(`<div class="panel mbox shop-info rar${B.rar}" data-anime="${anime}" data-box="${boxId}">
      <div class="si-h"><img class="si-box" src="${SS.boxImg(anime, boxId, true)}" alt="" draggable="false"><div class="si-t"><small>${A.name}</small><h2>${B.name}</h2><div class="si-k"><span class="muted">Se abre con:</span>${ic('k_' + K.id)}<b>${K.name}</b><span class="muted">·</span><span>Tienes <b>${fmt(Save.keyCount(K.id))}</b></span></div></div></div>
      <div class="si-list">${tiers.map((R) => {
        const ids = o.ids.filter((id) => SS.CHARS[id].rarity === R.id);
        return `<div class="si-tier rar${R.id}"><div class="si-th"><span class="rtext">${R.name}</span><b>${pct(o.tier[R.id])}%</b><small>${ids.length > 1 ? pct(o.per[R.id]) + '% cada uno' : ''}</small></div>`
          + `<div class="si-chars">${ids.map((id) => `<div class="si-c${isOwned(id) ? ' own' : ''}" title="${SS.CHARS[id].name}">${photo(id, 'hov')}<span>${SS.CHARS[id].short}</span>${isOwned(id) ? '<i class="si-own">✓</i>' : ''}</div>`).join('')}</div></div>`;
      }).join('')}</div>
      <ul class="si-notes">${moved ? '<li>Este anime no tiene personajes de todas las rarezas: la probabilidad de las que faltan pasa a la más cercana que sí tiene.</li>' : ''}
        <li>Si te sale uno que ya tienes, se convierte en ShuriKoins: ${tiers.slice().reverse().map((R) => `<span class="nw"><span class="rtext rar${R.id}">${R.name}</span> ${fmt(SS.DUPE_RYO[R.id])}</span>`).join(' · ')}.</li></ul>
      <div class="row si-btns"><button class="btn ghost" id="si-close">Cerrar</button>${shopOpenBtn(anime, B, 'big')}</div></div>`);
    $('#si-close', m).onclick = () => { click(); closeDialog(); };
    $$('[data-open]', m).forEach((ob) => (ob.onclick = () => shopOpen(anime, boxId, +ob.dataset.n || 1)));
  }
  // (para js/tienda.js: los dibujos de los personajes, los mismos que en la Colección)
  UI.charPhoto = (id, cls) => photo(id, cls);
  UI.charArt = (id, cls, cycle) => showArt(id, cls, cycle);
  UI.holdBg = (on) => { caseHold = on; };

  // ===== Misiones y logros =====
  // (17-12-2026, el sistema nuevo de Sergio: ver js/data/misiones.js. Tres pestañas: Diarias, Semanales y Logros; las
  // misiones ya no se aceptan, avanzan todas solas. Hasta entonces, «Mesa de misiones», con Shizune y 3 que aceptar de 5,
  // y «Logros», una lista de 21)
  // premio en llaves de una misión o un logro ({ llave: cuántas }): « + 1 [icono de la llave]» por cada tipo
  const keysHtml = (l) => Object.keys(l || {}).filter((k) => l[k] > 0 && SS.KEY[k]).map((k) => ' + ' + l[k] + ' ' + ic('k_' + k)).join('');
  // un premio ({ ryo, llaves, perg, rel }): «400 [ShuriKoins] + 1 [llave]», «Pergamino de técnica», «Reliquia»
  const premioHtml = (pr) => {
    const L = [];
    if (pr.ryo) L.push(fmt(pr.ryo) + ' ' + ic('ryo'));
    for (const k of Object.keys(pr.llaves || {})) if (pr.llaves[k] > 0 && SS.KEY[k]) L.push(pr.llaves[k] + ' ' + ic('k_' + k));
    if (pr.perg) L.push(`<span class="mi-pr">${ic('i_tecnicas')}<span>${pr.perg > 1 ? pr.perg + ' pergaminos de técnica' : 'Pergamino de técnica'}</span></span>`);
    if (pr.rel) L.push(`<span class="mi-pr">${ic('i_objeto')}<span>${pr.rel > 1 ? pr.rel + ' reliquias' : 'Reliquia al azar'}</span></span>`);
    return L.join(' + ');
  };
  // cuánto falta (ms): «5 h 12 min», «3 días»…
  const faltaTxt = (ms) => {
    const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60), d = Math.floor(h / 24);
    return d >= 2 ? d + ' días' : d === 1 ? '1 día y ' + (h - 24) + ' h' : h ? h + ' h ' + (m % 60) + ' min' : m + ' min';
  };
  const finDia = () => { const t = new Date(); t.setHours(24, 0, 0, 0); return t.getTime() - Date.now(); };
  // lo que lleva una misión o un logro: «2 / 3 min», «150 / 400»
  const progTxt = (p, g, u) => (u === 'min' ? Math.floor(p / 60) + ' / ' + Math.round(g / 60) + ' min' : fmt(Math.min(p, g)) + ' / ' + fmt(g));
  const rkHtml = (r, cls = '') => { const R = SS.MIS_RANGO[r] || SS.MIS_RANGO.D; return `<div class="rk${cls}" style="background:${R.color}" title="${R.name}">${R.id}</div>`; };
  // una misión (o: la guardada; tipo: 'dia', 'sem' o 'esp'; premio)
  function misHtml(o, tipo, premio) {
    const T = SS.MIS_TPL[o.tpl] || {}, C = o.cat && SS.MIS_CAT[o.cat], lista = !o.cl && o.p >= o.goal;
    const Md = D().mis.dia, cambio = tipo === 'dia' && !o.cl && !lista ? `<button class="btn ghost small mi-cam" data-mcam="${o.id}" title="Cambiarla por otra del mismo rango">${Md.cambios ? '<span>Cambiar</span> · ' + fmt(300 * Md.cambios) + ' ' + ic('ryo') : 'Cambiar gratis'}</button>` : '';
    return `<div class="panel mission mi-it${lista ? ' lista' : ''}${o.cl ? ' hecha' : ''}${tipo === 'esp' ? ' mi-esp' : ''}">${rkHtml(o.r)}<div class="txt">
      ${C ? `<div class="mi-cat" style="--cc:${C.color}">${C.name}</div>` : tipo === 'esp' ? '<div class="mi-cat" style="--cc:#ffd84a">Misión especial de la semana</div>' : ''}
      <div class="mi-t">${SS.misTexto(o)}</div>
      <div class="pb"><div style="width:${Math.min(100, (o.p / o.goal) * 100)}%"></div></div>
      <div class="muted t12 mi-sub"><span>${progTxt(o.p, o.goal, T.u)}</span><span class="mi-prem"><span>Recompensa:</span> ${premioHtml(premio)}</span></div></div>
      <div class="mi-act">${o.cl ? '<span class="yellow">✓ Cobrada</span>' : lista ? `<button class="btn green" data-mcl="${tipo}" data-id="${o.id}">Reclamar</button>` : cambio || '<span class="muted">En curso</span>'}</div></div>`;
  }
  // los hitos (racha de las diarias o semana): una barra con sus marcas, cada una con su premio y, si toca, «Reclamar»
  function hitosHtml(tipo, n, top, L, cl) {
    return `<div class="mi-hitos"><div class="mh-bar"><i style="width:${Math.min(100, (n / top) * 100)}%"></i>${L.map((H) => `<b class="mh-mk${n >= H.n ? ' on' : ''}" style="left:${(H.n / top) * 100}%"></b>`).join('')}</div>
      <div class="mh-list">${L.map((H) => { const ok = n >= H.n, c = cl[H.n]; return `<div class="mh-it${ok ? ' on' : ''}${c ? ' hecha' : ''}"><span class="mh-n">${H.name || H.n}</span><span class="mh-pr">${premioHtml(H.premio)}</span>${c ? '<span class="yellow">✓</span>' : ok ? `<button class="btn green small" data-mcl="${tipo}" data-id="${H.n}">Reclamar</button>` : `<span class="muted t12">${Math.min(n, H.n)} / ${H.n}</span>`}</div>`; }).join('')}</div></div>`;
  }
  let misTab = 'dia', logCat = null;
  SCREENS.missions = () => {
    const d = D(); Save.misAlDia();
    const M = d.mis;
    let body;
    if (misTab === 'dia') {
      const pend = M.pend.map((x) => `<div class="panel mission mi-it lista">${rkHtml(x.r)}<div class="txt"><div class="mi-cat" style="--cc:#9aa3b2">De otro día</div><div class="mi-t">${x.txt}</div><div class="muted t12 mi-sub"><span>Terminada</span><span class="mi-prem"><span>Recompensa:</span> ${premioHtml(x.premio || {})}</span></div></div><div class="mi-act"><button class="btn green" data-mcl="pend" data-id="${x.id}">Reclamar</button></div></div>`).join('');
      const top = SS.MIS_RACHAS[SS.MIS_RACHAS.length - 1].n;
      body = `<div class="panel mi-head"><div class="mi-h1">${ic('i_mission')}<div><b>Misiones diarias</b><span class="muted t12">5 nuevas cada día, de todos los rangos. Avanzan solas mientras juegas. Cambian en ${faltaTxt(finDia())}</span></div></div>
        <div class="mi-h2"><span class="mi-ht">Racha de misiones <b>${Math.min(M.racha.n, top)} / ${top}</b></span>${hitosHtml('racha', M.racha.n, top, SS.MIS_RACHAS, M.racha.cl)}</div></div>
        <div class="col">${pend}${M.dia.list.map((o) => misHtml(o, 'dia', SS.MIS_RANGO[o.r].dia)).join('')}</div>`;
    } else if (misTab === 'sem') {
      const S = M.sem, n = Save.misSemHechas(), E = S.esp, ET = E && SS.MIS_TPL[E.tpl];
      body = `<div class="panel mi-head"><div class="mi-h1">${ic('i_reto')}<div><b>Misiones semanales</b><span class="muted t12">10 más difíciles y una especial. Cambian en ${faltaTxt((SS.desafioNext ? SS.desafioNext() : Date.now()) - Date.now())}</span></div></div>
        <div class="mi-h2"><span class="mi-ht">Progreso semanal <b>${Math.min(S.list.filter((o) => o.cl).length, 10)} / ${S.list.length}</b></span>${hitosHtml('hito', n, 11, SS.MIS_SEM_HITOS, S.hitos)}</div></div>
        <div class="col">${E ? misHtml(E, 'esp', ET ? ET.premio : {}) : ''}${S.list.map((o) => misHtml(o, 'sem', SS.MIS_RANGO[o.r].sem)).join('')}</div>`;
    } else body = logrosHtml(d);
    const nD = Save.misPendDia(), nS = Save.misPendSem(), nL = Save.pendingAch();
    const tab = (k, t, n) => `<button class="btn ghost ${misTab === k ? 'on' : ''}" data-mt="${k}">${t}${n ? ' <span class="badge">' + n + '</span>' : ''}</button>`;
    setScreen('Misiones', `<div class="tabs mi-tabs">${tab('dia', 'Diarias', nD)}${tab('sem', 'Semanales', nS)}${tab('logros', 'Logros', nL)}</div>${body}`);
    $$('[data-mt]').forEach((b) => (b.onclick = () => { click(); misTab = b.dataset.mt; refresh(); }));
    $$('[data-mcl]').forEach((b) => (b.onclick = () => { const g = Save.misCobrar(b.dataset.mcl, b.dataset.id); if (g) SS.Audio.sfx('keyGet'); refresh(); }));
    $$('[data-mcam]').forEach((b) => (b.onclick = () => { click(); const r = Save.misCambiar(b.dataset.mcam); if (!r.ok) toast(r.msg); refresh(); }));
    $$('[data-lcat]').forEach((b) => (b.onclick = () => { click(); logCat = b.dataset.lcat; refresh(); }));
    const bt = $('#lg-todo'); if (bt) bt.onclick = () => { const r = Save.logroCobrarTodo(); if (r) SS.Audio.sfx('keyGet'); refresh(); };
    $$('[data-lcl]').forEach((b) => (b.onclick = () => { const g = Save.logroCobrar(b.dataset.lcl); if (g) SS.Audio.sfx('keyGet'); refresh(); }));
  };
  // Logros: arriba, desbloqueados, disponibles y el % completado; las categorías (con lo que llevan de cada una y el
  // aviso de lo que hay por cobrar) y, de la elegida, su premio al completarla y sus logros (los secretos, sin decir
  // qué piden hasta conseguirlos)
  function logrosHtml(d) {
    const c = Save.logroCtx(), all = SS.LOGROS, hechos = all.filter((a) => c.done(a)).length;
    const cats = SS.LOGRO_CATS, porCobrar = (cat) => all.filter((a) => a.cat === cat && c.done(a) && !d.ach[a.id]).length;
    if (!logCat || !SS.LOGRO_CAT[logCat]) logCat = (cats.find((C) => porCobrar(C.id)) || cats[0]).id;
    const C = SS.LOGRO_CAT[logCat], L = all.filter((a) => a.cat === logCat);
    // (los conseguidos sin cobrar de todas las categorías y la suma de sus premios: el botón «Reclamar todo», 17-12-2026)
    const porC = all.filter((a) => c.done(a) && !d.ach[a.id]), pend = porC.length, todo = { ryo: 0, llaves: {} };
    for (const a of porC) { const P = SS.MIS_RANGO[a.r].logro; todo.ryo += P.ryo || 0; for (const k in P.llaves || {}) todo.llaves[k] = (todo.llaves[k] || 0) + P.llaves[k]; }
    const premioCat = C.titulo ? `Título «${C.titulo}»` : C.marco ? `Marco de perfil «${(SS.PF_MARCOS.find((m) => m.id === C.marco) || {}).name}»` : C.fondo ? `Fondo de perfil «${(SS.PF_FONDOS.find((f) => f.id === C.fondo) || {}).name}»` : '';
    const fila = (a) => {
      const done = c.done(a), cl = d.ach[a.id], meta = SS.logroMeta(a), v = Math.min(c.val(a), meta), oculto = a.sec && !done;
      return `<div class="panel mission lg-it${done ? ' lista' : ''}${cl ? ' hecha' : ''}${oculto ? ' oculto' : ''}">${rkHtml(a.r)}<div class="txt">
        <div class="mi-t"><b>${oculto ? '???' : a.name}</b></div><div class="muted t12">${oculto ? 'Logro secreto: descubre cómo conseguirlo' : a.desc}</div>
        ${oculto ? '' : `<div class="pb"><div style="width:${Math.min(100, (v / meta) * 100)}%"></div></div>`}
        <div class="muted t12 mi-sub"><span>${oculto ? '' : progTxt(v, meta, a.u)}</span><span class="mi-prem"><span>Recompensa:</span> ${premioHtml(SS.MIS_RANGO[a.r].logro)}</span></div></div>
        <div class="mi-act">${cl ? '<span class="yellow">✓</span>' : done ? `<button class="btn green" data-lcl="${a.id}">Reclamar</button>` : ''}</div></div>`;
    };
    return `<div class="panel lg-sum"><div><b>${hechos}</b><span>Desbloqueados</span></div><div><b>${all.length}</b><span>Disponibles</span></div><div><b>${Math.floor((hechos / all.length) * 100)}%</b><span>Completado</span></div></div>
      ${pend ? `<div class="panel lg-todo"><span><b>${pend}</b> <span>${pend === 1 ? 'logro por reclamar' : 'logros por reclamar'}</span></span><span class="mi-prem"><span>Recompensa:</span> ${premioHtml(todo)}</span><button class="btn green" id="lg-todo">Reclamar todo</button></div>` : ''}
      <div class="lg-cats">${cats.map((K) => { const n = all.filter((a) => a.cat === K.id).length, h = all.filter((a) => a.cat === K.id && c.done(a)).length, pc = porCobrar(K.id); return `<button class="btn ghost small lg-cat${K.id === logCat ? ' on' : ''}${h === n ? ' llena' : ''}" data-lcat="${K.id}"><span>${K.name}</span><small>${h}/${n}</small>${pc ? `<span class="badge">${pc}</span>` : ''}</button>`; }).join('')}</div>
      <div class="lg-prem muted t12${c.catHecha(logCat) ? ' ok' : ''}">${c.catHecha(logCat) ? '✓ Categoría completada: ' : 'Al completar la categoría: '}<b>${premioCat}</b> (en el Perfil)</div>
      <div class="col">${L.map(fila).join('')}</div>`;
  }
  // durante la partida, al terminar una misión (js/game.js → misTick): el aviso
  UI.misionHecha = (o) => { toast(`<span class="mi-toast">${ic('i_mission')}<span>¡Misión cumplida!</span> <b>${SS.misTexto(o)}</b></span>`, 3200); };

  // ===== Desafío semanal (10-12-2026, a petición, con la captura de otro juego; datos y reglas en js/data/desafio.js) =====
  // La ventana del desafío (desde el botón de la barra superior, #tb-reto, o el ranking de Récords): arriba, qué es; a la
  // izquierda, el personaje prestado en su marco, animado; a la derecha, su nombre, sus tipos y su rareza, el mapa, las
  // condiciones (clima y regla) con lo que hacen y cuándo cambia, y el premio; debajo, el aviso del intento único y los
  // botones «Jugar el desafío» (gasta el intento: startGame con el desafío) y «Ranking del desafío» (Récords).
  // Ya jugado: el botón, apagado, y cómo le fue.
  // cuánto falta para el siguiente: días, horas o minutos
  function retoLeft(R) {
    const ms = Math.max(0, R.fin - Date.now()), dd = Math.floor(ms / 864e5), hh = Math.floor(ms / 36e5), mm = Math.max(1, Math.ceil(ms / 6e4));
    return dd >= 2 ? 'Cambia en ' + dd + ' días' : dd === 1 ? 'Cambia en 1 día' : hh >= 1 ? 'Cambia en ' + hh + ' h' : 'Cambia en ' + mm + ' min';
  }
  // el premio, en palabras: «10 llaves legendarias» (cada forma entera, para poder traducirla: js/i18n.js)
  const PREMIO_TXT = {
    normal: (n) => (n === 1 ? '1 llave normal' : n + ' llaves normales'), rara: (n) => (n === 1 ? '1 llave rara' : n + ' llaves raras'),
    legendaria: (n) => (n === 1 ? '1 llave legendaria' : n + ' llaves legendarias'), unica: (n) => (n === 1 ? '1 llave única' : n + ' llaves únicas'),
  };
  const retoPremioTxt = () => Object.keys(SS.DESAFIO.premio).filter((k) => PREMIO_TXT[k]).map((k) => PREMIO_TXT[k](SS.DESAFIO.premio[k])).join(' y ');
  function retoDialog() {
    const R = SS.desafioSemana && SS.desafioSemana();
    if (!R) { toast('Esta semana no hay desafío.'); return; }
    const ch = SS.CHARS[R.char], T = SS.TERRAINS[R.mapa], C = SS.CLIMAS[R.clima], G = SS.REGLAS[R.regla], st = Save.desafio(R);
    const mins = Math.round(SS.DESAFIO.meta / 60), k0 = Object.keys(SS.DESAFIO.premio)[0];
    const res = st.res
      ? `<p class="rt-done${st.premio ? ' ok' : ''}"><span>${st.premio ? '¡Desafío superado! Ya tienes el premio de esta semana.' : 'Esta vez no has llegado a la meta.'}</span> <span>Aguantaste ${clock(st.res.time)} · Nivel ${st.res.lvl} · ${fmt(st.res.kills)} derrotados</span></p>`
      : st.jugado ? `<p class="rt-done${st.premio ? ' ok' : ''}">${st.premio ? '¡Desafío superado! Ya tienes el premio de esta semana.' : 'Ya has gastado el intento de esta semana.'}</p>` : '';
    const m = dialog(`<div class="panel mbox rt-box">
      <div class="rt-head"><h2>${ic('i_reto')}<span>Desafío semanal</span></h2><button class="btn ghost small" id="rt-close">Volver</button></div>
      <p class="rt-intro">Todos juegan esta semana la misma partida: el mismo personaje prestado (sin mejoras), el mismo mapa y las mismas condiciones.</p>
      <div class="rt-main">
        <div class="rt-art frame rar${ch.rarity}">${showArt(R.char, '', 'idle')}</div>
        <div class="rt-info">
          <h3>${ch.name}</h3>
          <div class="rt-tags">${tiposHtml(ch.tipos, 'xs')}<span class="rtext rar${ch.rarity}">${RN(ch.rarity).name}</span></div>
          <div class="rt-map"><small>Mapa</small><b style="color:${T.color}">${T.name}</b></div>
          <div class="rt-cond" style="--cc:${C.color}">${C.name} · ${G.name}</div>
          <p class="rt-d">${C.desc}</p>
          <div class="rt-tags rt-up">${tiposHtml(C.tipos, 'xs')}</div>
          <p class="rt-d">${G.desc}</p>
          <p class="rt-left">${gi('clock')}<span>${retoLeft(R)}</span></p>
          <p class="rt-goal">${ic('k_' + k0)}<span>Aguanta ${mins} minutos para ganar ${retoPremioTxt()} (una vez por semana).</span></p>
        </div>
      </div>
      <p class="rt-warn">Solo tienes 1 intento por semana: se gasta al empezar, aunque abandones la partida o cierres el juego.</p>
      ${res}
      <div class="row rt-btns"><button class="btn big gold${st.jugado ? ' off' : ''}" id="rt-go"${st.jugado ? ' disabled' : ''}>${st.jugado ? 'Ya has jugado esta semana' : 'Jugar el desafío'}</button><button class="btn big ghost" id="rt-rank">Ranking del desafío</button></div>
    </div>`);
    if (SS.Anim && SS.Anim.has(R.char)) SS.Anim.need(R.char); // (su hoja: para verle animado y para la partida)
    $('#rt-close', m).onclick = () => { click(); closeDialog(); };
    $('#rt-rank', m).onclick = () => { click(); closeDialog(); retoRanking(); };
    $('#rt-go', m).onclick = () => {
      if (Save.desafio(R).jugado) { toast('Ya has jugado el desafío de esta semana.'); return; }
      click(); closeDialog();
      // (con su técnica gratis, la de su ficha: sin Movimiento Inicial ni Segundo movimiento, que son mejoras)
      startGame([Save.freeStart(R.char)], R);
    };
  }
  UI.retoDialog = retoDialog;
  // su ranking: Récords con «Desafío semanal» (aunque Récords ya esté abierta: goScreen la cerraría)
  function retoRanking() { stack = []; openScreen('records', 'desafio', true); }

  // ===== Récords: rankings de partidas (29-11-2026) =====
  // Organizada como un ranking (la referencia que trajo el usuario: modo, periodo, de quién, filtro por personaje y dos
  // columnas, cada una con tu puesto al pie); el diseño es el de la Colección (pestañas .atab, .chip y su buscador).
  // (Antes: mejor tiempo por territorio, estadísticas y últimas partidas; en _retirado/territorios/territorios.js)
  //  - Modo: Solo, el único que hay; Grupo, apagado (Próximamente).
  //  - Periodo: Diario (desde las 0:00 de hoy), Semanal (desde el lunes), Mensual (desde el día 1) e Histórico;
  //    y Desafío semanal (10-12-2026; hasta entonces, apagado: Próximamente): las partidas del desafío de esta semana
  //    (SS.desafioSemana), con el desafío encima (rkRetoHtml). Las del desafío solo salen ahí, no en los demás.
  //  - De quién: Todos (las cuentas de este dispositivo: no hay servidor, ver Save.deviceRuns) o Solo yo (esta cuenta).
  //  - Filtro por personaje: por su nombre, sin tildes ni mayúsculas.
  //  - Columnas (RK_COLS): Enemigos derrotados y Tiempo aguantado en una partida, con sus RK_TOP mejores partidas (en
  //    empate, la de más de lo otro y luego la más antigua). Cada fila: puesto (trofeo de oro, plata y bronce los tres
  //    primeros), la cara del personaje en el color de su rareza, la cuenta y el personaje (desde el 19-12-2026, sin
  //    nada debajo del nombre: Sergio, «Quita esa información que aparece debajo del ID de jugador»; solo la
  //    ★ de legendario, al lado, y las bolas, debajo) y la cifra. Al pie, tu mejor puesto. (En el podio del Ranking, 18-12-2026, su nivel
  //    y lo otro, los enemigos derrotados o el tiempo, con su icono: subPodio)
  //  - Debajo, las estadísticas de la cuenta, las de siempre, en una franja.
  const RK_TOP = 50;
  const rkF = { period: 'all', who: 'all', q: '' }; // (se recuerdan mientras no se recargue la página)
  const RK_PERIODS = [['day', 'Diario'], ['week', 'Semanal'], ['month', 'Mensual'], ['all', 'Histórico'], ['desafio', 'Desafío semanal']];
  // sin partidas, por periodo: [nadie, tú, nadie con ese personaje, tú con ese personaje] (frases enteras, para poder
  // traducirlas: js/i18n.js)
  const RK_EMPTY = {
    day: ['No hay partidas hoy.', 'Aún no tienes partidas hoy.', 'No hay partidas hoy con ese personaje.', 'Aún no tienes partidas hoy con ese personaje.'],
    week: ['No hay partidas esta semana.', 'Aún no tienes partidas esta semana.', 'No hay partidas esta semana con ese personaje.', 'Aún no tienes partidas esta semana con ese personaje.'],
    month: ['No hay partidas este mes.', 'Aún no tienes partidas este mes.', 'No hay partidas este mes con ese personaje.', 'Aún no tienes partidas este mes con ese personaje.'],
    all: ['No hay partidas.', 'Aún no tienes partidas.', 'No hay partidas con ese personaje.', 'Aún no tienes partidas con ese personaje.'],
    desafio: ['Nadie ha jugado aún el desafío de esta semana.', 'Aún no has jugado el desafío de esta semana.', 'Nadie ha jugado el desafío de esta semana con ese personaje.', 'Aún no has jugado el desafío de esta semana con ese personaje.'],
  };
  const RK_COLS = [
    { k: 'kills', other: 'time', title: 'Enemigos derrotados', icon: 'i_skull', val: (r) => fmt(r.kills), of: 'de enemigos derrotados',
      subPodio: (r) => `Nv. ${r.lvl}<span class="rk-psi">${ic('i_clock')}${clock(r.time)}</span>` },
    // (desde el 13-12-2026, primero las que más bolas de dragón consiguieron y, entre las que tienen las mismas, las de
    // más tiempo: Sergio, «las bolas del dragón prevalecerán». Cada fila, con sus bolas si llegó a la búsqueda)
    // (y desde el 18-12-2026, con el mismo tiempo, la que más daño le hizo a Shenlong en el Juicio Final, jd; las que
    // llegaron a legendario en él, con su marca: la ★)
    { k: 'time', other: 'kills', bolas: true, juicio: true, title: 'Tiempo aguantado', icon: 'i_clock', val: (r) => clock(r.time), of: 'de tiempo aguantado',
      subPodio: (r) => `${r.jt >= RK_LEG() ? '<span class="yellow" title="¡Legendario!">★ </span>' : ''}Nv. ${r.lvl}<span class="rk-psi">${ic('i_skull')}${fmt(r.kills)}</span>` },
  ];
  const rkBolas = (r) => (SS.runBolas ? SS.runBolas(r) : 0);
  // el Juicio Final de una partida: su marca de legendario (llegó a SS.BUSQUEDA.fase3.juicio.legendario minutos en él) y,
  // en su descripción (tip), cuánto aguantó y el daño que le hizo a Shenlong
  const RK_LEG = () => ((SS.BUSQUEDA && SS.BUSQUEDA.fase3 && SS.BUSQUEDA.fase3.juicio && SS.BUSQUEDA.fase3.juicio.legendario) || 10) * 60;
  const rkJuicioTip = (r) => (r.jt > 0 ? ' · Juicio Final: ' + clock(r.jt) + ', ' + fmt(r.jd || 0) + ' de daño a Shenlong' + (r.jt >= RK_LEG() ? ' · ¡Legendario!' : '') : '');
  // desde cuándo cuenta el periodo p (hora local)
  function rkSince(p) {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    if (p === 'week') t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); // (el lunes)
    else if (p === 'month') t.setDate(1);
    else if (p !== 'day') return 0;
    return t.getTime();
  }
  // La foto del perfil de cada cuenta de este dispositivo, con su marco (18-12-2026, Ranking: en el podio, como en la
  // referencia): la tuya, la de tu Perfil (pfFoto, pfCur); las de las demás cuentas, la que tengan guardada (si ya no
  // vale, la de su personaje escogido; un marco que no existe, el Sencillo). Se lee una vez al abrir la pantalla
  let rkAccs = {};
  function rkAccounts() {
    const me = D(), out = {};
    const add = (d) => {
      if (!d || !d.name) return;
      // (19-12-2026: las de las demás cuentas, como la tuya y como en su tarjeta del perfil: lo que ya no valga, lo de siempre)
      out[String(d.name).toLowerCase()] = { foto: pfFoto(undefined, d), marco: pfCur(null, true, d).marco };
    };
    add(me); for (const d of Save.otherAccounts()) add(d);
    return out;
  }
  // la foto (con su marco) de la cuenta name
  function rkPh(name) {
    const A = rkAccs[String(name).toLowerCase()] || { foto: { id: null, gold: false }, marco: SS.PF_MARCO0 };
    return `<span class="rk-pph">${pfPhHtml(A.foto, 'rk-ph')}${pfMcHtml(A.marco)}</span>`;
  }
  // la insignia del puesto (oro, plata, bronce o piedra) con su número
  const rkIns = (pos) => `<span class="rk-ins${pos <= 3 ? ' p' + pos : ''}">${SS.Ranking ? SS.Ranking.insignia(pos) : ''}<b>${pos}</b></span>`;
  // Un puesto del podio: arriba, el personaje con el que jugó (su foto de pie, de frente; al pasar por encima, gira) y,
  // el primero, dentro de un aro dorado con su corona; debajo, la cuenta; y su pilar de mármol y oro: la insignia del
  // puesto, la foto del perfil de la cuenta con su marco, la cifra y lo demás (el personaje, su nivel y lo otro). Sin
  // partida para ese puesto, el pilar vacío
  function rkSpot(C, r, pos, me, multi) {
    const fig = (inner) => `<div class="rk-fig">${pos === 1 && SS.Ranking ? `<span class="rk-aro">${SS.Ranking.aro()}</span><span class="rk-cor">${SS.Ranking.corona()}</span>` : ''}${inner}<i class="rk-sp a"></i><i class="rk-sp b"></i></div>`;
    if (!r) return `<div class="rk-spot p${pos} vacio">${fig('')}<b class="rk-pnm">—</b><div class="rk-pil">${rkIns(pos)}<span class="rk-pval">—</span></div></div>`;
    const ch = SS.CHARS[r.char], mine = multi && r.player === me;
    const tip = `${r.player} · ${ch.name} · ${new Date(r.at).toLocaleDateString('es-ES')}${r.win ? ' · llegó al minuto 30' : ''}${rkJuicioTip(r)}`;
    return `<div class="rk-spot p${pos}${mine ? ' me' : ''}" title="${esc(tip)}">
      ${fig(photo(r.char, 'hov rk-pj', () => art(r.char, 'rk-pj')))}
      <button type="button" class="rk-pnm" data-quien="${esc(r.player)}" title="Ver su tarjeta de perfil">${esc(r.player)}</button>
      <div class="rk-pil">${rkIns(pos)}${rkPh(r.player)}<span class="rk-pval">${C.val(r)}</span>
        <b class="rk-pch">${ch.short}</b><small class="rk-psub">${C.subPodio(r)}</small>${C.bolas && r.bo !== undefined ? UI.bolasFila({ ok: r.bo, lost: r.bl || 0 }, 'xs') : ''}</div></div>`;
  }
  // las dos columnas con los filtros de ahora (runs: Save.deviceRuns(), leídas una vez al abrir la pantalla): su
  // título entre dos rayas de oro, el podio con los tres primeros (en el orden 2.º, 1.º, 3.º, el primero en medio y más
  // alto) y, debajo, la lista desde el 4.º
  function rkColsHtml(runs) {
    const me = D().name, since = rkSince(rkF.period), q = norm(rkF.q.trim());
    const E = RK_EMPTY[rkF.period] || RK_EMPTY.all;
    // (las del Desafío semanal, solo en el suyo y solo las de esta semana)
    const R = rkF.period === 'desafio' && SS.desafioSemana ? SS.desafioSemana() : null, reto = (r) => (R ? r.des === R.semana : !r.des);
    const pool = runs.filter((r) => r.at >= since && reto(r) && (rkF.who === 'all' || r.player === me) && (!q || norm(SS.CHARS[r.char].name).includes(q) || norm(SS.CHARS[r.char].short).includes(q)));
    const multi = new Set(pool.map((r) => r.player)).size > 1; // (resaltar las tuyas solo tiene sentido si hay de otros)
    return RK_COLS.map((C) => {
      const list = pool.filter((r) => r[C.k] > 0).sort((a, b) => (C.bolas ? rkBolas(b) - rkBolas(a) : 0) || b[C.k] - a[C.k] || (C.juicio ? (b.jd || 0) - (a.jd || 0) : 0) || b[C.other] - a[C.other] || a.at - b.at);
      const podio = [2, 1, 3].map((p) => rkSpot(C, list[p - 1], p, me, multi)).join('');
      const rows = list.slice(3, RK_TOP).map((r, i) => {
        const ch = SS.CHARS[r.char], pos = i + 4, mine = multi && r.player === me;
        const tip = `${r.player} · ${ch.name} · ${new Date(r.at).toLocaleDateString('es-ES')}${r.win ? ' · llegó al minuto 30' : ''}${rkJuicioTip(r)}`;
        return `<li class="rk-row${mine ? ' me' : ''}" title="${esc(tip)}">
          <span class="rk-pos">${rkIns(pos)}</span>
          <span class="rk-av rar${ch.rarity}">${hasPortrait(r.char) ? `<canvas class="rk-face" data-face="${r.char}"></canvas>` : noArt()}</span>
          <span class="rk-who"><span class="rk-l1"><button type="button" class="rk-nm" data-quien="${esc(r.player)}" title="Ver su tarjeta de perfil">${esc(r.player)}</button><span class="rk-ch">${ch.short}</span>${C.juicio && r.jt >= RK_LEG() ? '<span class="yellow" title="¡Legendario!">★</span>' : ''}</span>${C.bolas && r.bo !== undefined ? UI.bolasFila({ ok: r.bo, lost: r.bl || 0 }, 'xs') : ''}</span>
          <span class="rk-val">${C.val(r)}</span></li>`;
      }).join('');
      const at = list.findIndex((r) => r.player === me);
      const foot = at < 0 ? E[q ? 3 : 1]
        : at < RK_TOP ? `Tu mejor puesto: <b class="yellow">${at + 1}.º</b> de ${fmt(list.length)} · ${C.val(list[at])}`
        : `Aún no estás en el top ${RK_TOP} ${C.of}. Tu mejor puesto: ${at + 1}.º`;
      return `<section class="rk-col"><h3 class="rk-tt"><i></i><span>${ic(C.icon)}<span>${C.title}</span></span><i></i></h3>
        <div class="rk-podio${list.length ? '' : ' vacio'}">${podio}</div>
        ${rows ? `<ol class="rk-list">${rows}</ol>` : list.length ? '' : `<div class="rk-empty">${E[q ? 2 : 0]}</div>`}
        <div class="rk-foot">${foot}</div></section>`;
    }).join('');
  }
  // Solo y Grupo, en dos tarjetas grandes (como en la referencia): su icono y su nombre y, a la derecha, de pie, tu
  // personaje (en Grupo, cuatro: el tuyo y los tres con más maestría) y Shenlong. Grupo, apagada: Próximamente
  function rkModesHtml() {
    const d = D(), sel = SS.CHARS[d.selected] ? d.selected : null, M = d.maestria || {};
    const pts = (id) => (M[id] && M[id].pts) || 0;
    const own = Object.keys(d.chars || {}).filter((id) => SS.CHARS[id] && d.chars[id].owned && id !== sel && hasPhoto(id)).sort((a, b) => pts(b) - pts(a));
    const grupo = [sel && hasPhoto(sel) ? sel : null, ...own].filter(Boolean).slice(0, 4);
    const pj = (id, i) => `<canvas class="anim photo hov rk-mpj g${(i || 0) + 1}" data-photo="${id}"></canvas>`;
    // (Shenlong: en la Navidad, con su gorro; js/eventos/navidad.js)
    const shl = `<img class="rk-mshl" src="${(SS.Evento && SS.Evento.iconoShenlong) || 'assets/bosses/shenron-icono.png'}" alt="" width="128" height="128" draggable="false">`;
    return `<button class="rk-mode on" type="button" data-mode="solo" aria-pressed="true"><span class="rkm-t">${ic('i_user')}<span class="an">Solo</span></span><span class="rkm-art">${sel && hasPhoto(sel) ? pj(sel) : ''}${shl}</span></button>
      <button class="rk-mode" type="button" disabled title="Próximamente"><span class="rkm-t">${ic('i_ninja')}<span class="an">Grupo</span><small class="rkm-soon">Próximamente</small></span><span class="rkm-art">${grupo.map((id, i) => pj(id, i)).join('')}${shl}</span></button>`;
  }
  // La cabecera de dibujo (js/ranking.js): va dentro de la cabecera de la pantalla, detrás del título y de «Volver»; se
  // hace una vez y se queda (escondida en las demás pantallas: #screen.scr-rank, ver openScreen)
  function rkBanner() {
    const head = $('#screen .screen-head'); if (!head || !SS.Ranking) return;
    let b = $('#rk-ban');
    if (!b) {
      b = document.createElement('div'); b.id = 'rk-ban'; b.className = 'rk-ban'; b.setAttribute('aria-hidden', 'true');
      b.innerHTML = `<canvas class="rk-sky"></canvas><span class="rk-sps"></span><canvas class="rk-shl"></canvas>${[1, 2, 3, 4, 5, 6, 7].map((n) => `<img class="rk-bola" src="assets/pickups/bolas/bola-${n}.png" alt="" draggable="false">`).join('')}`;
      head.prepend(b);
    }
    requestAnimationFrame(() => SS.Ranking.banner(b));
  }
  // el fondo de cada podio: el cielo de la cabecera, a su tamaño (js/ranking.js), en píxeles de 3 px
  function rkCielo(root) {
    if (!SS.Ranking) return;
    for (const el of $$('.rk-podio', root)) {
      const w = el.offsetWidth, h = el.offsetHeight; if (w < 20 || h < 20) continue;
      const U = SS.PG ? SS.PG.U : 3;
      el.style.setProperty('--rk-cielo', `url("${SS.Ranking.cielo(w, h)}") 0 0 / ${Math.ceil(w / U) * U}px ${Math.ceil(h / U) * U}px no-repeat`);
    }
  }
  // ===== Maestría (10-12-2026, a petición, con la captura de otro juego; datos en js/data/maestria.js) =====
  // 11-12-2026, a petición («cambia el texto de arriba a tu criterio, pon las recompensas de otra forma y cambia cómo se
  // ve la lista»), con el diseño a criterio de Claude:
  // - Arriba, una cabecera: la medalla, «El camino del maestro», un texto corto y cómo se ganan los puntos, en
  //   etiquetas; a la derecha, los puntos de todos los personajes juntos y las recompensas conseguidas.
  // - Las recompensas, en un camino: una línea con las cuatro como hitos (sus puntos, su icono, su nombre y lo que da),
  //   rellena hasta donde ha llegado el personaje en uso, con los hitos que ya tiene encendidos.
  // - Debajo, el buscador con el orden al lado, en un desplegable (Maestría, Partidas, Tiempo, Derrotados, Llegadas al
  //   jefe final y Nombre), y una tarjeta por cada personaje con el que se ha jugado, en rejilla: su cara dentro de un
  //   anillo dorado que se llena hasta su siguiente recompensa, su puesto en el orden elegido, su nombre («En uso» si
  //   es el elegido), sus puntos, lo que le falta para la siguiente recompensa, los iconos de las cuatro (encendidos los
  //   conseguidos) y sus números: partidas, tiempo, derrotados y llegadas al jefe final (en dorado, el del orden).
  // La Foto de maestría conseguida se toca para ponerla (o quitarla) como foto de la cuenta. Al tocar la cara o el
  // nombre, su ficha en la Colección (y «Volver» vuelve aquí).
  // maeF: el orden y la búsqueda, que se recuerdan mientras el juego está abierto
  const maeF = { sort: 'pts', q: '' };
  const MAE_SORTS = [['pts', 'Maestría'], ['runs', 'Partidas'], ['time', 'Tiempo'], ['kills', 'Derrotados'], ['fin', `Llegadas a ${SS.FINAL_BOSS.name}`], ['name', 'Nombre']];
  // tiempo aguantado entre varias partidas: «2 h 05 min» o «48 min»
  const maeTime = (s) => { const m = Math.floor((s || 0) / 60); return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min' : m + ' min'; };
  // lo que lleva hasta su siguiente recompensa (contando desde 0), o lleno con las cuatro: la barra de la ficha y de
  // los resultados y el anillo de las tarjetas
  const maeNext = (p) => SS.MAE_TIERS.find((T) => p < T.pts) || null;
  const maeBar = (p) => { const N = maeNext(p); return N ? Math.min(100, (p / N.pts) * 100) : 100; };
  // «4.711 puntos · 11 partidas» (así, entero, para que se traduzca: «{} puntos · {}» y luego «{} partidas» o «1 partida»)
  const maePtsTxt = (m) => fmt(m.pts) + ' puntos · ' + (m.runs === 1 ? '1 partida' : fmt(m.runs) + ' partidas');
  // el buscador: sin mayúsculas ni tildes
  const maeNorm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  // los iconos de las cuatro recompensas de un personaje (la foto, si la tiene, es un botón)
  function maeIcons(id, p) {
    const foto = D().foto;
    return SS.MAE_TIERS.map((T) => {
      const on = p >= T.pts, cur = T.id === 'foto' && on && foto === id;
      const tip = T.name + ' · ' + fmt(T.pts) + ' puntos' + (on ? (T.id === 'foto' ? (cur ? ' · Es la foto de tu cuenta: toca para quitarla' : ' · Toca para ponerla como foto de tu cuenta') : ' · Conseguida') : '');
      return T.id === 'foto' && on
        ? `<button class="mae-ic on${cur ? ' cur' : ''}" type="button" data-foto="${id}" title="${tip}" aria-label="${tip}" aria-pressed="${cur}">${ic(T.icon)}</button>`
        : `<span class="mae-ic${on ? ' on' : ''}" title="${tip}">${ic(T.icon)}</span>`;
    }).join('');
  }
  // tocar una Foto de maestría conseguida: la pone como foto de la cuenta (o la quita, si ya lo era)
  function maeFotoBind(root, after) {
    $$('[data-foto]', root).forEach((b) => (b.onclick = () => {
      click(); const id = b.dataset.foto, on = D().foto === id;
      Save.setFoto(on ? null : id); topbar(); after();
    }));
  }
  // en la ficha de la Colección: su maestría en un recuadro (si ya ha jugado con él), con el botón a la pantalla
  function colMaeHtml(id) {
    const m = Save.maestria(id); if (!m.runs) return '';
    const N = maeNext(m.pts);
    return `<div class="cd-mae"><div class="cd-mae-h">${ic('i_maestria')}<b>Maestría</b><button class="btn small ghost" id="ch-mae">Ver</button></div>
      <div class="cd-mae-p">${maePtsTxt(m)}</div>
      <div class="mae-bar"><i style="width:${maeBar(m.pts).toFixed(1)}%"></i></div>
      <span class="mae-ics">${maeIcons(id, m.pts)}</span>
      <small class="cd-mae-n">${N ? 'Siguiente: ' + N.name + ' (' + fmt(N.pts) + ')' : '¡Todas las recompensas conseguidas!'}</small></div>`;
  }
  // los personajes con los que se ha jugado
  const maePlayed = () => { const M = D().maestria || {}; return Object.keys(M).filter((id) => SS.CHARS[id] && M[id].runs > 0); };
  // la cabecera: la medalla, el título, el texto, cómo se ganan los puntos y el resumen de la cuenta
  function maeHeroHtml() {
    const M = D().maestria || {}, ids = maePlayed();
    const tot = ids.reduce((s, id) => s + M[id].pts, 0), got = ids.reduce((s, id) => s + SS.maeTier(M[id].pts), 0);
    const dif = (k) => { const X = SS.difOf(k); return `<span class="mh-r"><i class="dif-dot" style="--dc:${X.color}"></i><b>${X.name}</b><span>${SS.difMulTxt(X)}</span></span>`; };
    return `<header class="mae-hero">${ic('i_maestria', 'mh-ic')}
      <div class="mh-t"><h3>El camino del maestro</h3>
        <p>Cada personaje tiene su propia maestría. Juega con él, derrota a todos los enemigos que puedas y aguanta hasta el final: cuanto más lejos llegue, más cerca estará de ser un maestro.</p>
        <div class="mh-rules"><span class="mh-r">${gi('skull')}${`${SS.MAESTRIA.kills} derrotados = 1 punto`}</span><span class="mh-r">${gi('clock')}${`1 minuto = ${SS.MAESTRIA.min} puntos`}</span>${dif('dificil')}${dif('pesadilla')}<span class="mh-r off">El desafío semanal no cuenta</span></div></div>
      <div class="mh-sum"><div><b>${fmt(tot)}</b><small>puntos en total</small></div><div><b>${fmt(got)}</b><small>${got === 1 ? 'Recompensa' : 'Recompensas'}</small></div></div></header>`;
  }
  // dónde va un número de puntos en el camino (en %): los hitos, en el centro de cuatro columnas iguales (12,5 %,
  // 37,5 %…), y entre uno y otro, en proporción; con las cuatro, hasta el final
  function maePathPos(p) {
    const T = SS.MAE_TIERS, n = T.length, col = 100 / n;
    let lo = 0, x0 = 0;
    for (let i = 0; i < n; i++) {
      const x1 = col * (i + 0.5);
      if (p < T[i].pts) return x0 + ((x1 - x0) * (p - lo)) / (T[i].pts - lo);
      lo = T[i].pts; x0 = x1;
    }
    return 100;
  }
  // el camino de las recompensas, con lo que lleva el personaje en uso
  function maePathHtml() {
    const sel = D().selected, id = SS.CHARS[sel] ? sel : null, p = id ? Save.maestria(id).pts || 0 : 0;
    const who = id ? `<span class="mp-who">${hasPortrait(id) ? `<canvas class="mp-face" data-face="${id}"></canvas>` : ''}<span>${`Camino de ${SS.CHARS[id].short}`}</span><b>${`${fmt(p)} puntos`}</b></span>` : '';
    return `<section class="mae-path"><div class="mp-h"><b>Recompensas</b>${who}</div>
      <div class="mp-track"><div class="mp-line"><i style="width:${maePathPos(p).toFixed(2)}%"></i></div>
        ${SS.MAE_TIERS.map((T) => `<div class="mp-node${p >= T.pts ? ' on' : ''}"><b class="mp-pts">${fmt(T.pts)}</b><span class="mp-ic">${ic(T.icon)}</span><span class="mp-nm">${T.name}</span><small>${T.desc}</small></div>`).join('')}
      </div></section>`;
  }
  // el desplegable del orden (como el del tipo en la Colección)
  const maeSortName = () => (MAE_SORTS.find((s) => s[0] === maeF.sort) || MAE_SORTS[0])[1];
  let maeDdOff = null; // (con la lista abierta: lo que la cierra al tocar fuera)
  function maeDdClose(focus) {
    if (maeDdOff) { document.removeEventListener('pointerdown', maeDdOff, true); maeDdOff = null; }
    const L = $('#mae-dd-list'), b = $('#mae-dd-btn'); if (!L || L.hidden) return;
    L.hidden = true; b.setAttribute('aria-expanded', 'false'); $('#mae-dd').classList.remove('open');
    if (focus) b.focus();
  }
  function maeDdOpen() {
    const L = $('#mae-dd-list'), b = $('#mae-dd-btn'); if (!L || !L.hidden) return;
    L.innerHTML = MAE_SORTS.map(([k, t]) => `<button type="button" class="cx-dd-it${maeF.sort === k ? ' on' : ''}" role="option" aria-selected="${maeF.sort === k}" data-ms="${k}"><span class="cx-dd-nm">${t}</span></button>`).join('');
    for (const it of $$('.cx-dd-it', L)) it.onclick = () => {
      const k = it.dataset.ms; maeDdClose(true);
      if (k === maeF.sort) return;
      click(); maeF.sort = k; $('.cx-dd-nm', b).innerHTML = maeSortName(); maeFill();
    };
    L.hidden = false; b.setAttribute('aria-expanded', 'true'); $('#mae-dd').classList.add('open');
    const on = $('.cx-dd-it.on', L); if (on) on.focus({ preventScroll: true });
    winAnim(L, { opacity: 0, transform: 'translateY(-6px)' }, 180);
    maeDdOff = (e) => { if (!e.target.closest || !e.target.closest('#mae-dd')) maeDdClose(); };
    document.addEventListener('pointerdown', maeDdOff, true);
  }
  function maeBindSort() {
    const b = $('#mae-dd-btn'), L = $('#mae-dd-list');
    if (maeDdOff) { document.removeEventListener('pointerdown', maeDdOff, true); maeDdOff = null; } // (la de una vez anterior)
    b.onclick = () => { click(); if (L.hidden) maeDdOpen(); else maeDdClose(); };
    b.onkeydown = (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); maeDdOpen(); } };
    L.onkeydown = (e) => {
      const its = $$('.cx-dd-it', L), i = its.indexOf(document.activeElement);
      const go = (k) => { const t = its[Math.max(0, Math.min(its.length - 1, k))]; if (t) t.focus(); };
      if (e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
      else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } maeDdClose(e.key === 'Escape'); }
    };
  }
  // (arg: { q }, para abrirla ya buscando a un personaje, desde su ficha)
  SCREENS.maestria = (arg) => {
    if (arg && arg.q !== undefined) maeF.q = arg.q;
    setScreen('Maestría', `<div class="mae-scr">
      ${maeHeroHtml()}
      ${maePathHtml()}
      <div class="mae-tools">
        <label class="cx-search mae-q">${SVG_FIND}<input type="text" id="mae-q" placeholder="Buscar personaje…" value="${esc(maeF.q)}" autocomplete="off" spellcheck="false" aria-label="Buscar personaje"><button class="cx-x" type="button" title="Borrar la búsqueda" ${maeF.q ? '' : 'hidden'}>✕</button></label>
        <div class="cx-dd mae-dd" id="mae-dd"><button type="button" class="cx-dd-btn" id="mae-dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Ordenar" title="Ordenar"><span class="cx-dd-cur"><small class="mae-dd-l">Ordenar:</small><span class="cx-dd-nm">${maeSortName()}</span></span>${gi('chevron', 'cx-dd-chev')}</button><div class="cx-dd-list" id="mae-dd-list" role="listbox" aria-label="Ordenar" hidden></div></div>
      </div>
      <div class="mae-grid" id="mae-list"></div>
    </div>`);
    $$('.mae-path canvas[data-face]').forEach((cv) => drawFace(cv, cv.dataset.face));
    maeFill(); maeBindSort();
    const inp = $('#mae-q'), x = $('.mae-q .cx-x');
    inp.oninput = () => { maeF.q = inp.value; x.hidden = !inp.value; maeFill(); };
    inp.onkeydown = (e) => { if (e.key === 'Escape' && inp.value) { e.stopPropagation(); x.onclick(e); } };
    x.onclick = (e) => { e.preventDefault(); inp.value = ''; inp.oninput(); inp.focus(); };
  };
  // una tarjeta: el anillo con la cara y el puesto, el nombre, los puntos, lo que falta, las recompensas y los números
  function maeCardHtml(id, pos, sel) {
    const c = SS.CHARS[id], m = D().maestria[id], N = maeNext(m.pts), k = maeF.sort, B = SS.FINAL_BOSS.name;
    const R = 29, L = 2 * Math.PI * R, fill = (L * maeBar(m.pts)) / 100;
    const st = (key, icon, val, lbl, tip) => `<span class="mc-st${k === key ? ' on' : ''}" title="${tip || lbl}">${gi(icon)}<b>${val}</b><small>${lbl}</small></span>`;
    return `<article class="mae-card${N ? '' : ' full'}">
      <button class="mc-av" type="button" data-go="${id}" title="Ver su ficha" aria-label="Ver la ficha de ${c.short}">
        <svg class="mc-ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${R}"/>${fill > 0.5 ? `<circle class="on" cx="32" cy="32" r="${R}" stroke-dasharray="${fill.toFixed(1)} ${L.toFixed(1)}"/>` : ''}</svg>
        <span class="rk-av rar${c.rarity}">${hasPortrait(id) ? `<canvas class="rk-face" data-face="${id}"></canvas>` : noArt()}</span>
        ${pos ? `<em class="mc-pos${pos <= 3 ? ' p' + pos : ''}">${pos}</em>` : ''}</button>
      <div class="mc-main">
        <div class="mc-nm"><b data-go="${id}">${c.short}</b>${id === sel ? '<small class="mc-use">En uso</small>' : ''}${SS.maeHas(m.pts, 'titulo') ? `<span class="mae-tit">${ic('m_titulo')}Maestro</span>` : ''}</div>
        <div class="mc-pts"><b>${fmt(m.pts)}</b><span>Puntos</span></div>
        <div class="mc-next">${N ? `Siguiente: ${N.name} · faltan ${fmt(N.pts - m.pts)}` : '¡Todas las recompensas conseguidas!'}</div>
      </div>
      <div class="mae-ics mc-ics">${maeIcons(id, m.pts)}</div>
      <div class="mc-stats">${st('runs', 'play', fmt(m.runs), 'Partidas')}${st('time', 'clock', maeTime(m.time), 'Tiempo')}${st('kills', 'skull', fmt(m.kills), 'Derrotados')}${st('fin', 'trophy', fmt(m.fin), 'Llegadas', `Llegadas a ${B}`)}</div>
    </article>`;
  }
  function maeFill() {
    const box = $('#mae-list'); if (!box) return;
    const d = D(), M = d.maestria || {}, q = maeNorm(maeF.q.trim()), k = maeF.sort;
    const nm = (id) => SS.CHARS[id].short, fits = (id) => !q || maeNorm(SS.CHARS[id].name + ' ' + nm(id)).includes(q);
    // (el puesto es el de todos, aunque se esté buscando)
    const all = maePlayed();
    all.sort((a, b) => (k === 'name' ? nm(a).localeCompare(nm(b), 'es') : (M[b][k] - M[a][k]) || (M[b].pts - M[a].pts) || nm(a).localeCompare(nm(b), 'es')));
    const ids = all.filter(fits);
    if (!ids.length) {
      box.innerHTML = `<div class="mae-none muted">${all.length ? 'No has jugado con ningún personaje que se llame así.' : 'Aún no has jugado con ningún personaje. ¡Juega una partida para empezar a subir su maestría!'}</div>`;
      return;
    }
    box.innerHTML = ids.map((id) => maeCardHtml(id, k === 'name' ? 0 : all.indexOf(id) + 1, d.selected)).join('');
    $$('canvas[data-face]', box).forEach((cv) => drawFace(cv, cv.dataset.face));
    $$('[data-go]', box).forEach((b) => (b.onclick = () => { click(); openScreen('collection', b.dataset.go); }));
    maeFotoBind(box, maeFill);
  }

  // ===== Perfil del jugador (14-12-2026, a petición: «vamos a crear la sección de perfil») =====
  // Se abre tocando la píldora del perfil, encima de la tarjeta del personaje. A la izquierda, la tarjeta del perfil, tal
  // como queda: el fondo, la foto con su marco, el nombre de la cuenta en su píldora (con el banner), el título, el
  // personaje favorito y las horas jugadas (las de todas las partidas, d.stats.playTime). A la derecha, en pestañas, lo
  // que se puede elegir: foto, marco, banner, título, fondo y favorito; lo bloqueado, apagado y con un candado, y al
  // tocarlo, cómo se consigue. Lo elegido se guarda al momento (Save.setPerfil) y se ve ya en la tarjeta y en la
  // píldora. Qué hay y cómo se consigue: js/data/perfil.js; los dibujos: js/perfil.js.
  let pfTab = 'foto';
  // (sin iconos: solo el nombre, a petición de Sergio, 14-12-2026)
  const PF_TABS = [['foto', 'Foto'], ['marco', 'Marco'], ['banner', 'Banner'], ['titulo', 'Título'], ['fondo', 'Fondo'], ['fav', 'Favorito']];
  const pfItem = (L, id) => L.find((x) => x.id === id);
  // (d: la cuenta; sin ella, la tuya. Desde el 19-12-2026, para la tarjeta del perfil, también las demás de este
  // dispositivo, tal como están guardadas)
  const pfOwned = (id, d = D()) => { const c = d && d.chars && d.chars[id]; return !!(c && c.owned && SS.CHARS[id]); };
  // la foto elegida, ya resuelta: { id (el personaje cuya cara se ve; null: el icono de una persona), gold (la dorada, de
  // su Foto de maestría) }. Una que ya no vale (un personaje que no tiene, una dorada sin su Foto de maestría), la de
  // siempre: la del personaje escogido
  function pfFoto(f, d = D()) {
    if (f === undefined) f = (d.perfil && d.perfil.foto) || 'auto';
    const auto = { id: d.selected && SS.CHARS[d.selected] && hasPortrait(d.selected) ? d.selected : null, gold: false };
    if (f === 'icono') return { id: null, gold: false };
    if (f === 'auto' || typeof f !== 'string') return auto;
    const gold = f.startsWith('mae:'), id = gold ? f.slice(4) : f, M = d.maestria && d.maestria[id];
    if (!pfOwned(id, d) || !hasPortrait(id) || (gold && !(M && SS.maeHas(M.pts || 0, 'foto')))) return auto;
    return { id, gold };
  }
  // lo demás elegido que se puede usar (lo que ya no, lo de siempre). x: SS.perfilCtx, solo si hace falta (lo que es
  // para todos no la necesita: así la píldora no la calcula cada vez). pill: solo lo de la píldora (marco y banner).
  // favs: los tres favoritos (19-12-2026; SS.pfFavs)
  function pfCur(x, pill, d = D()) {
    const p = (d.perfil && typeof d.perfil === 'object' && d.perfil) || {}, ctx = () => x || (x = SS.perfilCtx(d));
    const ok = (it) => !!it && (!it.ok || it.ok(ctx()));
    const m = pfItem(SS.PF_MARCOS, SS.pfId('marco', p.marco)), b = pfItem(SS.PF_BANNERS, p.banner), f = pfItem(SS.PF_FONDOS, SS.pfId('fondo', p.fondo));
    const t = p.titulo && !pill ? pfItem(SS.pfTitulos(ctx()), p.titulo) : null;
    return { marco: ok(m) ? m.id : SS.PF_MARCO0, banner: ok(b) ? b.id : 'cristal', fondo: ok(f) ? f.id : SS.PF_FONDO0, titulo: t && ok(t) ? t : null, favs: SS.pfFavs(d) };
  }
  // la foto dentro de su círculo (cls: el tamaño)
  const pfPhHtml = (f, cls = '') => `<span class="pf-ph ${cls}${f.gold ? ' gold' : ''}${f.id ? ' on' : ''}">${f.id ? `<canvas class="pf-face" data-face="${f.id}"></canvas>` : ic('i_user')}</span>`;
  // el marco id encima de la foto (desde el 18-12-2026, la imagen del de Sergio: a 1,5 veces la foto, --pf-ph; css/glass.css)
  // (18-12-2026: los animados, de 1,1 a 1,4 MB, tardaban en salir en el móvil; mientras se descargan, su primer
  // fotograma, pequeño, de fondo, que se quita en cuanto llega el animado: ver el aviso de 'load' de debajo)
  const pfMcHtml = (id) => { const mini = SS.Perfil.marcoMini && SS.Perfil.marcoMini(id); return `<img class="pf-mc${mini ? ' mc-mini' : ''}" src="${SS.Perfil.marco(id)}" alt=""${mini ? ` style="background: url('${mini}') center / 100% 100% no-repeat"` : ''}>`; };
  document.addEventListener('load', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('mc-mini')) { t.style.background = ''; t.classList.remove('mc-mini'); } }, true);
  // horas jugadas: «12 h 05 min» (siempre con las horas: «0 h 36 min»)
  const pfHoras = (s) => { const m = Math.floor((s || 0) / 60); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; };
  // el banner en una píldora (desde el 18-12-2026, los diseños de Sergio: una placa de 324 × 42 px con sus adornos en
  // los extremos y el centro liso), al alto de la píldora, con el nombre en medio (css/glass.css):
  //  - en la tarjeta del perfil y en la pestaña Banner, la placa entera: la píldora mide al menos lo que la placa a ese
  //    alto (--bn-w; o lo que quepa, si no cabe: el CSS);
  //  - en la píldora del perfil del menú (#hero-prof; 18-12-2026, Sergio: «que se redimensione según la longitud del
  //    nombre»), lo que mida el nombre, como sin banner: si es más corta que la placa (bn-fit), cada mitad de la píldora
  //    lleva su lado de la placa, sin estirar ni encoger, y lo del centro no se ve;
  //  - si el nombre es más largo que la placa, la píldora crece y la placa se estira solo por el centro: sus extremos
  //    (--bn-e), siempre a su medida (border-image).
  // Cristal: el de siempre
  function pfBanner(el, id) {
    if (el.offsetWidth < 6 || el.offsetHeight < 6) return; // (escondida: ya se pondrá al verse)
    const u = id && id !== 'cristal' && SS.Perfil ? SS.Perfil.banner(id) : null;
    el.classList.toggle('bn-on', !!u);
    if (!u) { el.classList.remove('bn-fit'); for (const k of ['--bn', '--bn-e', '--bn-w']) el.style.removeProperty(k); return; }
    const I = SS.PF_BANNER_IMG, k = el.offsetHeight / I.h;
    // (la ruta, entera: una relativa en una variable de CSS se busca desde la hoja que la usa, css/, y no se encuentra)
    el.style.setProperty('--bn', `url("${new URL(u, document.baseURI).href}")`);
    el.style.setProperty('--bn-e', (I.e * k).toFixed(2) + 'px');
    if (el.id === 'hero-prof') el.classList.toggle('bn-fit', el.getBoundingClientRect().width < I.w * k); // (sin --bn-w)
    else el.style.setProperty('--bn-w', (I.w * k).toFixed(2) + 'px');
  }
  // dibuja lo que haya en root: las caras (los marcos y los fondos, desde el 18-12-2026, son imágenes)
  function pfDraw(root) {
    $$('canvas[data-face]', root).forEach((cv) => { if (!cv._drawn) { cv._drawn = true; drawFace(cv, cv.dataset.face); } });
  }
  // ===== La tarjeta del perfil (19-12-2026) =====
  // Sergio: «Vamos a añadir tarjetas de perfil. Cuando pulsemos la burbuja de nombre de cualquier jugador, incluido el
  // nuestro, esta mostrará la tarjeta de perfil del jugador. La tarjeta de perfil es la que se personaliza en la ventana
  // perfil. Y en ella se mostrará: foto de perfil y marco, título, fondo, sus 3 personajes favoritos (rediseña la forma
  // en la que aparecen, ya que no me gusta que parezcan con una burbuja pixel glass detrás…), mejor partida, horas
  // jugadas, logros conseguidos». Así que la misma tarjeta sale a la izquierda del Perfil (donde se ve cómo queda lo que
  // eliges) y, en una ventana (pfTarjetaVer), al tocar el nombre de un jugador: la píldora del perfil del menú (la tuya),
  // los nombres del Ranking (las cuentas de este dispositivo: no hay servidor) y los de los amigos del grupo.
  // De arriba abajo, sobre su fondo: la foto con su marco, el nombre en su píldora (con su banner) y el título; los tres
  // favoritos, de pie en sus pedestales (el primero en medio, más alto; js/pixelglass.js, pedFx: Claude eligió pedestales
  // de piedra con su losa de cristal y un haz de luz del color de su rareza, sin nada detrás); y, abajo, en tres
  // recuadros, su mejor partida (la que iría más arriba en el Ranking, por tiempo aguantado: más bolas de dragón, más
  // tiempo; sin las del Desafío semanal, que se juegan con un personaje prestado), sus horas jugadas y sus logros
  // conseguidos (de todos los que hay).
  // los datos de la tarjeta de la cuenta d
  function pfDatos(d) {
    const x = SS.perfilCtx(d), cur = pfCur(x, false, d), st = d.stats || {};
    const runs = (Array.isArray(d.runs) ? d.runs : []).filter((r) => r && SS.CHARS[r.char] && !r.des);
    const mejor = runs.slice().sort((a, b) => rkBolas(b) - rkBolas(a) || (b.time || 0) - (a.time || 0) || (b.jd || 0) - (a.jd || 0) || (b.kills || 0) - (a.kills || 0) || (a.at || 0) - (b.at || 0))[0] || null;
    const L = SS.LOGROS || [];
    return { d, me: d === D(), name: d.name, foto: pfFoto(undefined, d), cur, mejor, horas: st.playTime || 0, logros: L.filter((a) => x.lg.done(a)).length, logrosDe: L.length };
  }
  // los tres favoritos, cada uno de pie en su pedestal: el primero en medio, más alto; el segundo a la izquierda y el
  // tercero a la derecha (sin favorito, el pedestal vacío; en el Perfil, con un + que lleva a elegirlo: o.editar)
  const PF_PED_ORDEN = [1, 0, 2];
  function pfPedsHtml(T, o = {}) {
    const ped = (i) => {
      const id = T.cur.favs[i], c = id && SS.CHARS[id], cls = `pf-ped n${i}${c ? '' : ' vacio'}`;
      const inner = `<span class="pf-ped-haz" aria-hidden="true"></span>${c ? `<span class="pf-ped-art">${showArt(id, '', 'idle')}</span>` : ''}<span class="pf-ped-pil" aria-hidden="true"></span>`;
      if (!c && o.editar) return `<button type="button" class="${cls} pf-ped-add" data-fav-slot="${i}" title="Elige un personaje favorito" aria-label="Elige un personaje favorito">${inner}<span class="pf-ped-mas">${gi('plus')}</span></button>`;
      return `<div class="${cls}"${c ? ` style="--rc:${(SS.RARITY[c.rarity] || SS.RARITY[0]).color}"` : ''}>${inner}</div>`;
    };
    return `<div class="pf-favs"><small class="pf-fav-l">${gi('star')}<span>Personajes favoritos</span></small><div class="pf-peds">${PF_PED_ORDEN.map(ped).join('')}</div></div>`;
  }
  // abajo: la mejor partida (la cara del personaje, el tiempo aguantado, su nombre, el nivel, los derrotados, la
  // dificultad y, si llegó a la búsqueda, sus bolas de dragón), las horas jugadas y los logros conseguidos
  function pfStatsHtml(T) {
    const r = T.mejor;
    let mj;
    if (r) {
      const ch = SS.CHARS[r.char], X = SS.difOf ? SS.difOf(r.dif || 'normal') : null;
      mj = `<span class="pf-mj-av" style="--rc:${(SS.RARITY[ch.rarity] || SS.RARITY[0]).color}">${hasPortrait(r.char) ? `<canvas class="pf-face" data-face="${r.char}"></canvas>` : noArt()}</span>
        <span class="pf-mj-i"><span class="pf-mj-l1"><b class="pf-mj-v">${clock(r.time || 0)}</b><span class="pf-mj-ch">${ch.short}</span></span>
        <small class="pf-mj-l2">${r.jt >= RK_LEG() ? '<span class="yellow" title="¡Legendario!">★</span>' : ''}<span>Nv. ${r.lvl || 1}</span><span class="pf-mj-k">${ic('i_skull')}${fmt(r.kills || 0)}</span>${X ? `<span class="pf-mj-d" style="--dc:${X.color}">${X.name}</span>` : ''}</small>
        ${r.bo !== undefined && r.bo !== null ? UI.bolasFila({ ok: r.bo & 127, lost: (r.bl || 0) & 127 }, 'xs') : ''}</span>`;
    } else mj = `<span class="pf-mj-no">${T.me ? 'Aún no has jugado ninguna partida.' : 'Aún no ha jugado ninguna partida.'}</span>`;
    const pct = T.logrosDe ? Math.round((T.logros / T.logrosDe) * 100) : 0;
    return `<div class="pf-stats">
      <div class="pf-st pf-st-mj"><small class="pf-st-l">${gi('trophy')}<span>Mejor partida</span></small><div class="pf-mj">${mj}</div></div>
      <div class="pf-st"><small class="pf-st-l">${gi('clock')}<span>Horas jugadas</span></small><b class="pf-st-v">${pfHoras(T.horas)}</b></div>
      <div class="pf-st"><small class="pf-st-l">${gi('missions')}<span>Logros</span></small><b class="pf-st-v">${fmt(T.logros)}<small>/${fmt(T.logrosDe)}</small></b><i class="pf-st-bar" title="${pct} %"><i style="width:${pct}%"></i></i></div>
    </div>`;
  }
  function pfTarjetaHtml(T, o = {}) {
    const cur = T.cur;
    return `<div class="pf-bgw"><img class="pf-bg" src="${SS.Perfil.fondo(cur.fondo)}" alt=""></div>
      <div class="pf-top">
        <div class="pf-av">${pfPhHtml(T.foto, 'big')}${pfMcHtml(cur.marco)}</div>
        <div class="pf-name"><span>${escN(T.name)}</span></div>
        ${cur.titulo ? `<div class="pf-tit${cur.titulo.g === 'maestro' ? ' mae' : ''}">${cur.titulo.name}</div>` : ''}
      </div>
      ${pfPedsHtml(T, o)}
      ${pfStatsHtml(T)}`;
  }
  // la tarjeta de T en box: sus caras, el banner de su píldora y sus pedestales
  function pfTarjetaPon(box, T, o) {
    box.innerHTML = pfTarjetaHtml(T, o);
    pfDraw(box);
    pfBanner($('.pf-name', box), T.cur.banner);
    if (SS.PG && SS.PG.pedFx) for (const el of $$('.pf-ped', box)) SS.PG.pedFx(el);
  }
  // la del Perfil, la tuya (un pedestal vacío: a elegir ese favorito)
  function pfCardFill() {
    const box = $('#pf-card'); if (!box) return;
    pfTarjetaPon(box, pfDatos(D()), { editar: true });
    $$('[data-fav-slot]', box).forEach((b) => (b.onclick = () => {
      click(); pfFavSlot = +b.dataset.favSlot; pfTab = 'fav';
      for (const x of $$('#pf-tabs .atab')) x.classList.toggle('on', x.dataset.tab === 'fav');
      pfFill(); $('#pf-body').scrollTop = 0;
    }));
  }
  // la tarjeta del perfil de la cuenta d, en una ventana: con «Cerrar» (y tocando fuera o con Esc) y, la tuya, con
  // «Editar perfil», que abre el Perfil
  function pfTarjetaVer(d) {
    if (!d || !d.name) return;
    const T = pfDatos(d);
    const m = dialog(`<div class="pf-pop">
      <section class="pf-card pf-tarjeta" aria-label="Tarjeta de perfil"></section>
      <div class="pf-pop-btns">${T.me ? '<button class="btn" type="button" id="pf-pop-ed">Editar perfil</button>' : ''}<button class="btn ghost" type="button" id="pf-pop-x">Cerrar</button></div>
    </div>`);
    pfTarjetaPon($('.pf-tarjeta', m), T, {});
    $('#pf-pop-x', m).onclick = () => { click(); closeDialog(); };
    const ed = $('#pf-pop-ed', m); if (ed) ed.onclick = () => { click(); closeDialog(); if (curScreen !== 'perfil') goScreen('perfil'); };
  }
  // la cuenta de nombre name: la tuya, otra de este dispositivo o un amigo del grupo (los de prueba, ?grupo: lobbyDemo)
  function pfCuenta(name) {
    const k = String(name || '').toLowerCase(), me = D();
    if (me && String(me.name).toLowerCase() === k) return me;
    const o = Save.otherAccounts().find((x) => String(x.name).toLowerCase() === k);
    if (o) return o;
    const m = lobbyMembers.find((x) => x && String(x.name).toLowerCase() === k);
    return m ? lobbyDemo(m) : null;
  }
  UI.tarjeta = (name) => { const d = pfCuenta(name); if (d) pfTarjetaVer(d); else toast('No se encuentra la tarjeta de ' + escN(name) + '.'); };
  // (cualquier nombre de jugador con data-quien: al tocarlo, su tarjeta)
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-quien]'); if (!b) return;
    e.preventDefault(); click(); if (e.detail) b.blur();
    UI.tarjeta(b.dataset.quien);
  });
  // una opción: k (lo que elige: foto, marco…), v (su valor), on (la elegida), lock (cómo se consigue, si está
  // bloqueada), prev (su dibujo) y su nombre
  const pfOpt = (k, v, on, lock, prev, name, cls = '') => `<button type="button" class="pf-opt ${cls}${on ? ' on' : ''}${lock ? ' lock' : ''}" data-k="${k}" data-v="${v}" title="${lock || name}" aria-pressed="${on}">${prev}<span class="pf-nm">${name}</span>${lock ? `<small class="pf-how">${ic('i_lock')}<span>${lock}</span></small>` : ''}</button>`;
  // (el título de un grupo y, si hace falta, cuántas tiene: «4/11», como en la Tienda)
  const pfOf = (n, of) => n + '/' + of;
  const pfHead = (t, n, of) => `<div class="pf-h"><b>${t}</b>${of !== undefined ? `<small>${pfOf(n, of)}</small>` : ''}</div>`;
  // la cara de un personaje en su círculo (sin id o sin retrato: el icono de una persona)
  const pfFace = (id, cls = '') => `<span class="pf-ph ${cls}${id ? ' on' : ''}">${id && hasPortrait(id) ? `<canvas class="pf-face" data-face="${id}"></canvas>` : ic('i_user')}</span>`;
  // ---- Filtros de personajes en Foto y Favorito (16-12-2026, a petición de Sergio: «añade para filtrar por personajes
  // como en el apartado de colección») ----
  // Encima de los personajes, una barra como la de la Colección: el buscador, la serie y el tipo (dos desplegables, como
  // el «Tipo» de la Colección, sin rótulo delante: las seis series no caben como pestañas a lo ancho del panel), los
  // favoritos (★) y las rarezas. Filtran las fotos de maestría y tus personajes; las básicas («Personaje escogido», «Sin foto» y «Ninguno») se
  // ven siempre. Los números («4/30») cuentan solo los que encajan. Se quedan al cambiar de pestaña y al volver a entrar,
  // hasta «Quitar filtros». Al bajar por la lista, la barra se queda arriba
  const pfF = { q: '', anime: '', tipo: '', rar: new Set(), fav: false };
  const pfFActive = () => !!(pfF.q.trim() || pfF.anime || pfF.tipo || pfF.rar.size || pfF.fav);
  function pfFits(id) {
    const c = SS.CHARS[id], q = norm(pfF.q.trim());
    return !!c && (!pfF.anime || c.anime === pfF.anime) && (!pfF.tipo || (c.tipos || []).includes(pfF.tipo)) && (!pfF.rar.size || pfF.rar.has(c.rarity))
      && (!pfF.fav || Save.isFav(id)) && (!q || norm(c.name).includes(q) || norm(c.short).includes(q));
  }
  // los dos desplegables: su título (al pasar el ratón), lo que pone sin elegir nada, las opciones, cómo se ve cada una y su color (el de la
  // serie o el del tipo elegido, como el «Tipo» de la Colección)
  const pfAnime = (v) => SS.ANIMES.find((a) => a.id === v);
  const PF_DD = {
    anime: { tit: 'Filtrar por serie', all: 'Todas las series', none: 'Series', allIc: () => ic(ALL_ANIME.icon, 'pf-ddic'), list: () => SS.ANIMES.map((a) => a.id),
      html: (v) => { const A = pfAnime(v); return A ? `${ic(A.icon, 'pf-ddic')}<span class="cx-dd-nm">${A.name}</span>` : ''; },
      color: (v) => { const A = pfAnime(v); return A ? A.color : ''; } },
    tipo: { tit: 'Filtrar por tipo', all: 'Todos los tipos', none: 'Tipos', allIc: () => tipoAllIc(), list: () => SS.TIPO_ORDER || [],
      html: (v) => tipoHtml(v), color: (v) => (SS.TIPOS && SS.TIPOS[v] ? SS.TIPOS[v].color : '') },
  };
  const pfDdAll = (k, t = PF_DD[k].all) => `${PF_DD[k].allIc()}<span class="cx-dd-nm">${t}</span>`;
  // (cerrado y sin elegir nada, más corto, «Series» y «Tipos»: así caben en una fila con el buscador y ★ Favoritos)
  const pfDdCur = (k) => (pfF[k] && PF_DD[k].html(pfF[k])) || pfDdAll(k, PF_DD[k].none);
  function pfDdHtml(k) {
    const Q = PF_DD[k], tc = Q.color(pfF[k]), t = Q.tit;
    return `<div class="cx-dd pf-dd" data-dd="${k}">`
      + `<button type="button" class="cx-dd-btn${tc ? ' on' : ''}" aria-haspopup="listbox" aria-expanded="false" aria-label="${t}" title="${t}"${tc ? ` style="--tc:${tc}"` : ''}><span class="cx-dd-cur">${pfDdCur(k)}</span>${gi('chevron', 'cx-dd-chev')}</button>`
      + `<div class="cx-dd-list" role="listbox" aria-label="${t}" hidden></div></div>`;
  }
  function pfBarHtml() {
    const chip = (attr, label, on, cls = '') => `<button type="button" class="chip ${cls} ${on ? 'on' : ''}" ${attr}>${label}</button>`;
    return `<div class="cx-bar pf-fbar" id="pf-fbar">
      <div class="cx-row">
        <label class="cx-search">${SVG_FIND}<input type="text" id="pf-q" placeholder="Buscar personaje…" value="${esc(pfF.q)}" autocomplete="off" spellcheck="false" aria-label="Buscar personaje"><button class="cx-x" type="button" title="Borrar la búsqueda" ${pfF.q ? '' : 'hidden'}>✕</button></label>
        ${pfDdHtml('anime')}${pfDdHtml('tipo')}${chip('data-f="fav"', '★ Favoritos', pfF.fav)}
      </div>
      <div class="cx-row">
        <div class="cx-chips">${SS.RARITY.map((R) => chip(`data-rar="${R.id}"`, `<span class="cx-dot"></span>${R.name}`, pfF.rar.has(R.id), 'rar' + R.id)).join('')}</div>
        <span class="sp"></span><button type="button" class="chip clear" data-clear ${pfFActive() ? '' : 'hidden'}>✕ Quitar filtros</button>
      </div>
    </div>`;
  }
  // la barra, tal como están los filtros (tras tocar uno), y la lista
  function pfFilt() {
    const bar = $('#pf-fbar'); if (!bar) return;
    $$('[data-rar]', bar).forEach((b) => b.classList.toggle('on', pfF.rar.has(+b.dataset.rar)));
    $$('[data-f="fav"]', bar).forEach((b) => b.classList.toggle('on', pfF.fav));
    for (const dd of $$('.cx-dd', bar)) {
      const k = dd.dataset.dd, b = $('.cx-dd-btn', dd), tc = PF_DD[k].color(pfF[k]);
      b.classList.toggle('on', !!tc);
      if (tc) b.style.setProperty('--tc', tc); else b.style.removeProperty('--tc');
      $('.cx-dd-cur', b).innerHTML = pfDdCur(k);
    }
    $('[data-clear]', bar).hidden = !pfFActive();
    $('.cx-x', bar).hidden = !pfF.q;
    pfList();
  }
  let pfDdOff = null; // (con una lista abierta: lo que la cierra al tocar fuera)
  function pfDdClose(focus) {
    if (pfDdOff) { document.removeEventListener('pointerdown', pfDdOff, true); pfDdOff = null; }
    const dd = $('#pf-fbar .cx-dd.open'); if (!dd) return;
    const L = $('.cx-dd-list', dd), b = $('.cx-dd-btn', dd);
    L.hidden = true; b.setAttribute('aria-expanded', 'false'); dd.classList.remove('open'); $('#pf-fbar').classList.remove('dd-open');
    if (focus) b.focus();
  }
  function pfDdOpen(dd) {
    pfDdClose();
    const k = dd.dataset.dd, Q = PF_DD[k], L = $('.cx-dd-list', dd), b = $('.cx-dd-btn', dd);
    L.innerHTML = [''].concat(Q.list()).map((v) => {
      const on = pfF[k] === v;
      return `<button type="button" class="cx-dd-it${on ? ' on' : ''}" role="option" aria-selected="${on}" data-v="${v}">${v ? Q.html(v) : pfDdAll(k)}</button>`;
    }).join('');
    for (const it of $$('.cx-dd-it', L)) it.onclick = () => {
      const v = it.dataset.v; pfDdClose(true);
      if (v === pfF[k]) return;
      click(); pfF[k] = v; pfFilt();
    };
    L.hidden = false; b.setAttribute('aria-expanded', 'true'); dd.classList.add('open'); $('#pf-fbar').classList.add('dd-open');
    // (que no se meta debajo del dock ni se salga de la ventana: como en la Colección, en ventanas bajas se recorre)
    const nav = $('#mainnav'), navTop = nav && nav.getClientRects().length ? nav.getBoundingClientRect().top : innerHeight;
    L.style.maxHeight = ''; const room = Math.min(innerHeight, navTop) - L.getBoundingClientRect().top - 12;
    if (room < L.offsetHeight) L.style.maxHeight = Math.max(140, room) + 'px';
    const on = $('.cx-dd-it.on', L) || $('.cx-dd-it', L);
    if (on) { if (on.offsetTop + on.offsetHeight > L.clientHeight) L.scrollTop = on.offsetTop - 6; on.focus({ preventScroll: true }); }
    winAnim(L, { opacity: 0, transform: 'translateY(-6px)' }, 180);
    pfDdOff = (e) => { if (!e.target.closest || !e.target.closest('#pf-fbar .cx-dd.open')) pfDdClose(); };
    document.addEventListener('pointerdown', pfDdOff, true);
  }
  function pfBarBind() {
    const bar = $('#pf-fbar'); if (!bar) return;
    // (se queda arriba justo debajo de la cabecera de la pantalla, que también se queda arriba)
    const hd = $('#screen .screen-head'); bar.style.setProperty('--pf-st', (hd ? Math.round(hd.getBoundingClientRect().height) : 0) + 'px');
    if (pfDdOff) { document.removeEventListener('pointerdown', pfDdOff, true); pfDdOff = null; } // (la de una barra anterior)
    for (const dd of $$('.cx-dd', bar)) {
      const b = $('.cx-dd-btn', dd), L = $('.cx-dd-list', dd);
      b.onclick = () => { click(); if (L.hidden) pfDdOpen(dd); else pfDdClose(); };
      b.onkeydown = (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pfDdOpen(dd); } };
      L.onkeydown = (e) => {
        const its = $$('.cx-dd-it', L), i = its.indexOf(document.activeElement);
        const go = (n) => { const t = its[Math.max(0, Math.min(its.length - 1, n))]; if (t) t.focus(); };
        if (e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
        else if (e.key === 'Home') { e.preventDefault(); go(0); }
        else if (e.key === 'End') { e.preventDefault(); go(its.length - 1); }
        else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); } pfDdClose(e.key === 'Escape'); }
      };
    }
    $$('[data-rar]', bar).forEach((b) => (b.onclick = () => { click(); const r = +b.dataset.rar; if (pfF.rar.has(r)) pfF.rar.delete(r); else pfF.rar.add(r); pfFilt(); }));
    $$('[data-f="fav"]', bar).forEach((b) => (b.onclick = () => { click(); pfF.fav = !pfF.fav; pfFilt(); }));
    $('[data-clear]', bar).onclick = () => { click(); pfDdClose(); pfF.q = ''; pfF.anime = ''; pfF.tipo = ''; pfF.rar.clear(); pfF.fav = false; $('#pf-q').value = ''; pfFilt(); };
    const q = $('#pf-q'), qx = $('.cx-x', bar);
    q.oninput = () => { pfF.q = q.value; pfFilt(); };
    q.onkeydown = (e) => { if (e.key === 'Escape' && q.value) { e.stopPropagation(); q.value = ''; pfF.q = ''; pfFilt(); } };
    qx.onclick = (e) => { e.preventDefault(); click(); q.value = ''; pfF.q = ''; pfFilt(); q.focus(); };
  }
  // al tocar una opción: se elige (y se guarda) o, si está bloqueada, cómo se consigue
  function pfBindOpts(root) {
    const box = $('#pf-body');
    $$('.pf-opt', root).forEach((b) => (b.onclick = () => {
      if (b.classList.contains('lock')) { click(); toast(ic('i_lock') + ' ' + ($('.pf-how span', b) || b).textContent, 2600); return; }
      if (b.dataset.k === 'fav') { click(); pfFavPick(b.dataset.v); return; }
      if (b.classList.contains('on')) return;
      click();
      const k = b.dataset.k, v = b.dataset.v;
      Save.setPerfil(k, k === 'titulo' || k === 'fav' ? v || null : v);
      for (const o of $$(`.pf-opt[data-k="${k}"]`, box)) { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', String(o === b)); }
      pfCardFill(); topbar();
    }));
  }
  // los personajes de la pestaña abierta (Foto o Favorito), con los filtros
  function pfList() {
    const box = $('#pf-list'); if (!box) return;
    const d = D(), p = d.perfil, x = SS.perfilCtx(d), cur = pfCur(x);
    // (los que encajan con los filtros, en el orden de la Colección, y de ellos, los que tiene; para la foto, con retrato)
    const all = (SS.CHAR_ORDER || Object.keys(SS.CHARS)).filter(pfFits), mine = all.filter((id) => pfOwned(id)), own = pfTab === 'foto' ? mine.filter(hasPortrait) : mine;
    const none = `<p class="pf-note">${ic('i_user')}<span>${pfFActive() ? 'Ningún personaje tuyo encaja con estos filtros.' : 'Aún no tienes ningún personaje.'}</span></p>`;
    let h = '';
    if (pfTab === 'foto') {
      const sel = d.selected && hasPortrait(d.selected) ? d.selected : null, golds = x.mae.foto.filter(hasPortrait), gold = golds.filter(pfFits);
      h += pfHead('Básicas') + `<div class="pf-grid g-face">`
        + pfOpt('foto', 'auto', p.foto === 'auto', '', pfFace(sel), 'Personaje escogido')
        + pfOpt('foto', 'icono', p.foto === 'icono', '', pfFace(null), 'Sin foto') + '</div>';
      h += pfHead('Fotos de maestría', gold.length, mine.length) + (gold.length
        ? `<div class="pf-grid g-face">${gold.map((id) => pfOpt('foto', 'mae:' + id, p.foto === 'mae:' + id, '', pfFace(id, 'gold'), SS.CHARS[id].short)).join('')}</div>`
        : golds.length ? `<p class="pf-note">${ic('m_foto')}<span>Ninguna foto dorada encaja con estos filtros.</span></p>`
          : `<p class="pf-note">${ic('m_foto')}<span>Sube la maestría de un personaje a 10.000 puntos para conseguir su foto dorada.</span></p>`);
      h += pfHead('Tus personajes', own.length, all.length) + (own.length ? `<div class="pf-grid g-face">${own.map((id) => pfOpt('foto', id, p.foto === id, '', pfFace(id), SS.CHARS[id].short)).join('')}</div>` : none);
    } else {
      // (los tres favoritos, 19-12-2026: arriba, sus tres huecos, como en la tarjeta; el encendido es donde va el siguiente
      // que toques; los que ya lo son, con su número)
      const favs = cur.favs, n = favs.filter(Boolean).length;
      if (!(pfFavSlot >= 0 && pfFavSlot < favs.length)) pfFavSlot = Math.max(0, favs.indexOf(null));
      const POS = ['En medio', 'Izquierda', 'Derecha'];
      const slot = (i) => {
        const id = favs[i], c = id && SS.CHARS[id];
        return `<div class="pf-fslot${i === pfFavSlot ? ' on' : ''}${c ? '' : ' vacio'}"><button type="button" class="pf-fslot-b" data-fslot="${i}" aria-pressed="${i === pfFavSlot}" title="${c ? 'Cambiar este favorito' : 'Poner aquí un favorito'}">${pfFace(id)}<b class="pf-fpos">${i + 1}</b><span class="pf-nm">${c ? c.short : POS[i]}</span><small>${c ? POS[i] : 'Vacío'}</small></button>`
          + `${c ? `<button type="button" class="pf-fslot-x" data-fquita="${i}" title="Quitar" aria-label="Quitar a ${c.short} de tus favoritos">✕</button>` : ''}</div>`;
      };
      h += pfHead('Tus favoritos', n, favs.length) + `<p class="pf-note pf-fnote">${gi('star')}<span>Toca un hueco y luego un personaje para ponerlo ahí. Toca un favorito para quitarlo.</span></p><div class="pf-fslots">${PF_PED_ORDEN.map(slot).join('')}</div>`;
      h += pfHead('Tus personajes', own.length, all.length) + (own.length ? `<div class="pf-grid g-face">${own.map((id) => { const at = favs.indexOf(id); return pfOpt('fav', id, at >= 0, '', pfFace(id) + (at >= 0 ? `<b class="pf-fpos">${at + 1}</b>` : ''), SS.CHARS[id].short); }).join('')}</div>` : none);
    }
    box.innerHTML = h;
    pfDraw(box); pfBindOpts(box);
    $$('[data-fslot]', box).forEach((b) => (b.onclick = () => { if (pfFavSlot === +b.dataset.fslot) return; click(); pfFavSlot = +b.dataset.fslot; pfList(); }));
    $$('[data-fquita]', box).forEach((b) => (b.onclick = () => { click(); const i = +b.dataset.fquita, f = SS.pfFavs(D()); f[i] = null; pfFavSlot = i; Save.setPerfil('favs', f); pfList(); pfCardFill(); }));
  }
  // tocar un personaje en la pestaña Favorito (19-12-2026): si ya es favorito, se quita (y su hueco queda encendido); si
  // no, va al hueco encendido (si estaba ocupado, en lugar del que había) y se enciende el siguiente vacío
  let pfFavSlot = -1;
  function pfFavPick(id) {
    if (!SS.CHARS[id]) return;
    const f = SS.pfFavs(D()), at = f.indexOf(id);
    if (at >= 0) { f[at] = null; pfFavSlot = at; }
    else {
      const i = pfFavSlot >= 0 && pfFavSlot < f.length ? pfFavSlot : Math.max(0, f.indexOf(null));
      f[i] = id;
      const nx = f.indexOf(null); pfFavSlot = nx >= 0 ? nx : i;
    }
    Save.setPerfil('favs', f);
    pfList(); pfCardFill();
  }
  // lo de la pestaña abierta
  function pfFill() {
    const box = $('#pf-body'); if (!box) return;
    pfDdClose();
    if (pfTab === 'foto' || pfTab === 'fav') {
      box.innerHTML = pfBarHtml() + '<div id="pf-list"></div>';
      pfBarBind(); pfList();
      return;
    }
    const d = D(), x = SS.perfilCtx(d), cur = pfCur(x), me = pfFoto();
    const lockOf = (it) => (it.ok && !it.ok(x) ? it.how : '');
    let h = '';
    if (pfTab === 'marco') {
      // (18-12-2026, con los diseños de Sergio: los fijos y, aparte, los animados)
      const L = SS.PF_MARCOS, n = L.filter((m) => !lockOf(m)).length;
      const mOpt = (m) => pfOpt('marco', m.id, cur.marco === m.id, lockOf(m), `<span class="pf-av sm">${pfPhHtml(me, 'sm')}${pfMcHtml(m.id)}</span>`, m.name);
      // (los de un evento de temporada, ev: el nombre del evento, en su grupo y los primeros; js/eventos/navidad.js)
      const ev = L.filter((m) => m.ev);
      if (ev.length) h += `<div class="pf-h"><b>${ev[0].ev}</b><small>Solo durante el evento</small></div><div class="pf-grid g-marco">${ev.map(mOpt).join('')}</div>`;
      h += pfHead('Marcos', n, L.length) + `<div class="pf-grid g-marco">${L.filter((m) => !m.anim && !m.ev).map(mOpt).join('')}</div>`;
      h += pfHead('Animados') + `<div class="pf-grid g-marco">${L.filter((m) => m.anim && !m.ev).map(mOpt).join('')}</div>`;
    } else if (pfTab === 'banner') {
      // (18-12-2026, con los diseños de Sergio: los fijos, con Cristal delante, y los animados, aparte)
      const bOpt = (b) => pfOpt('banner', b.id, cur.banner === b.id, lockOf(b), `<span class="pf-name sm" data-bn="${b.id}"><span>${escN(d.name)}</span></span>`, b.name);
      h += pfHead('Banners de la píldora') + `<div class="pf-grid g-banner">${SS.PF_BANNERS.filter((b) => !b.anim).map(bOpt).join('')}</div>`;
      h += pfHead('Animados') + `<div class="pf-grid g-banner">${SS.PF_BANNERS.filter((b) => b.anim).map(bOpt).join('')}</div>`;
    } else if (pfTab === 'titulo') {
      const T = SS.pfTitulos(x), n = T.filter((t) => !lockOf(t)).length;
      h += pfHead('Títulos', n, T.length) + `<div class="pf-grid g-tit">${pfOpt('titulo', '', !cur.titulo, '', '', 'Sin título', 'none')}</div>`;
      for (const g of Object.keys(SS.PF_TIT_GROUPS)) {
        const L = T.filter((t) => t.g === g);
        if (g === 'maestro' && !L.length) { h += pfHead(SS.PF_TIT_GROUPS[g]) + `<p class="pf-note">${ic('m_titulo')}<span>Sube la maestría de un personaje a 25.000 puntos para conseguir el título «Maestro de…» con su nombre.</span></p>`; continue; }
        if (!L.length) continue;
        h += pfHead(SS.PF_TIT_GROUPS[g]) + `<div class="pf-grid g-tit">${L.map((t) => pfOpt('titulo', t.id, cur.titulo && cur.titulo.id === t.id, lockOf(t), '', t.name, t.g === 'maestro' ? 'mae' : '')).join('')}</div>`;
      }
    } else if (pfTab === 'fondo') {
      // (18-12-2026, con los diseños de Sergio: los fijos y, aparte, los animados; en miniatura fija, para no cargar
      // los 20 enteros: el elegido se ve entero, y animado, en la tarjeta)
      const L = SS.PF_FONDOS, n = L.filter((f) => !lockOf(f)).length;
      const fOpt = (f) => pfOpt('fondo', f.id, cur.fondo === f.id, lockOf(f), `<span class="pf-fthumb"><img src="${SS.Perfil.fondo(f.id, true)}" alt="" loading="lazy"></span>`, f.name);
      h += pfHead('Fondos', n, L.length) + `<div class="pf-grid g-fondo">${L.filter((f) => !f.anim).map(fOpt).join('')}</div>`;
      h += pfHead('Animados') + `<div class="pf-grid g-fondo">${L.filter((f) => f.anim).map(fOpt).join('')}</div>`;
    }
    box.innerHTML = h;
    pfDraw(box);
    $$('.pf-name[data-bn]', box).forEach((el) => pfBanner(el, el.dataset.bn));
    pfBindOpts(box);
  }
  SCREENS.perfil = () => {
    pfFavSlot = -1;
    setScreen('Perfil', `<div class="pf-scr"><section class="pf-card" id="pf-card"></section>
      <section class="pf-edit"><div class="set-tabs pf-tabs" id="pf-tabs">${PF_TABS.map(([k, t]) => `<button class="atab ${k === pfTab ? 'on' : ''}" data-tab="${k}"><span class="an">${t}</span></button>`).join('')}</div>
      <div class="panel box pf-body" id="pf-body"></div></section></div>`);
    for (const b of $$('#pf-tabs .atab')) b.onclick = () => { if (pfTab === b.dataset.tab) return; click(); pfTab = b.dataset.tab; for (const x of $$('#pf-tabs .atab')) x.classList.toggle('on', x === b); pfFill(); $('#pf-body').scrollTop = 0; };
    pfCardFill(); pfFill();
  };

  // pone las columnas y dibuja la cara de cada fila (recortada de su retrato, como la del HUD: drawFace), las fotos de
  // perfil con su marco y el cielo de los podios
  function rkFill(runs) {
    const box = $('#rk-cols'); if (!box) return;
    box.innerHTML = rkColsHtml(runs);
    $$('canvas[data-face]', box).forEach((cv) => drawFace(cv, cv.dataset.face));
    rkCielo(box);
    // (con Desafío semanal, el de esta semana encima de las columnas, con su botón)
    const rt = $('#rk-reto');
    if (rt) {
      const R = rkF.period === 'desafio' && SS.desafioSemana ? SS.desafioSemana() : null;
      rt.innerHTML = R ? rkRetoHtml(R) : ''; rt.classList.toggle('hidden', !R);
      $$('canvas[data-face]', rt).forEach((cv) => drawFace(cv, cv.dataset.face));
      const b = $('#rk-reto-go', rt); if (b) b.onclick = () => { click(); retoDialog(); };
    }
  }
  // el desafío de esta semana, en una franja: la cara del personaje, quién es, el mapa, las condiciones y cuándo cambia
  function rkRetoHtml(R) {
    const ch = SS.CHARS[R.char], T = SS.TERRAINS[R.mapa], C = SS.CLIMAS[R.clima], G = SS.REGLAS[R.regla], st = Save.desafio(R);
    return `<span class="rk-av rar${ch.rarity}">${hasPortrait(R.char) ? `<canvas class="rk-face" data-face="${R.char}"></canvas>` : noArt()}</span>
      <div class="rkr-t"><b>${ic('i_reto')}<span>Desafío de esta semana</span></b><span><span class="rkr-ch">${ch.short}</span> · <span style="color:${T.color}">${T.name}</span> · <span class="rkr-cond">${C.name} · ${G.name}</span></span><small>${retoLeft(R)}</small></div>
      <button class="btn small${st.jugado ? ' ghost' : ' gold'}" id="rk-reto-go">${st.jugado ? 'Ver el desafío' : 'Jugar el desafío'}</button>`;
  }
  // (arg 'desafio': abre con el ranking del Desafío semanal, desde su ventana o los resultados de su partida)
  // 18-12-2026: «Récords» pasa a llamarse «Ranking», con el diseño de la referencia de Sergio (ver js/ranking.js): la
  // cabecera de dibujo con el título y «Volver» encima, Solo y Grupo en dos tarjetas, los filtros en una fila, las dos
  // columnas con su podio y su lista y, al final, las estadísticas de la cuenta
  SCREENS.records = (arg) => {
    if (arg === 'desafio') rkF.period = 'desafio';
    const s = D().stats, runs = Save.deviceRuns();
    rkAccs = rkAccounts();
    const chip = (attr, label, on) => `<button class="chip ${on ? 'on' : ''}" ${attr}>${label}</button>`;
    const stats = [
      ['Partidas', fmt(s.runs)], ['Mejor tiempo', s.bestTime ? clock(s.bestTime) : '—'], ['Hasta el minuto 30', fmt(s.cleared || 0)],
      ['Enemigos derrotados', fmt(s.kills)], ['Jefes derrotados', fmt(s.bossKills)], ['Grietas superadas', fmt(s.riftWins)],
      ['Ramen comidos', fmt(s.ramen)], ['Cajas abiertas', fmt(s.pulls)],
      ['Nivel máximo', s.bestLevel || '—'], ['Tiempo de juego', fmt(Math.round(s.playTime / 60)) + ' min'],
    ];
    setScreen('Ranking', `<div class="rkx rk2">
      <div class="rk-modes">${rkModesHtml()}</div>
      <div class="rk-bar">
        <div class="cx-chips rk-per">${RK_PERIODS.map(([k, t]) => chip(`data-per="${k}"`, (k === 'desafio' ? ic('i_reto') : '') + t, rkF.period === k)).join('')}</div>
        <div class="cx-chips rk-whos">${chip('data-who="all"', 'Todos', rkF.who === 'all')}${chip('data-who="me"', 'Solo yo', rkF.who === 'me')}</div>
        <label class="cx-search">${SVG_FIND}<input type="text" id="rk-q" placeholder="Filtrar por personaje…" value="${esc(rkF.q)}" autocomplete="off" spellcheck="false" aria-label="Filtrar por personaje"><button class="cx-x" type="button" title="Borrar el filtro" ${rkF.q ? '' : 'hidden'}>✕</button></label>
      </div>
      <div class="rk-reto panel hidden" id="rk-reto"></div>
      <div class="rk-cols" id="rk-cols"></div>
      <div class="panel box rk-stats"><h3>Estadísticas</h3><div class="rk-sl">${stats.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div></div>
    </div>`);
    rkBanner();
    rkFill(runs);
    // (el cielo de los podios, a su tamaño: también al cambiar el de la ventana)
    const cols = $('#rk-cols');
    if (cols && typeof ResizeObserver !== 'undefined') { let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => rkCielo(cols), 120); }).observe(cols); }
    const set = (sel, key) => $$(sel).forEach((b) => (b.onclick = () => {
      click(); rkF[key] = b.dataset[key === 'period' ? 'per' : 'who'];
      $$(sel).forEach((x) => x.classList.toggle('on', x === b));
      rkFill(runs);
    }));
    set('[data-per]', 'period'); set('[data-who]', 'who');
    const inp = $('#rk-q'), x = $('.rk-bar .cx-x');
    inp.oninput = () => { rkF.q = inp.value; x.hidden = !inp.value; rkFill(runs); };
    x.onclick = (e) => { e.preventDefault(); inp.value = ''; inp.oninput(); inp.focus(); };
  };

  // ===== Ajustes (desde el 30-11-2026, en pestañas) =====
  // Seis pestañas: Sonido, Gráficos, Controles, Accesibilidad, Cuenta y Acerca de. Cada una pinta sus filas en #set-body
  // (setRender) y engancha sus controles (setBind). Las filas: nombre y, debajo, qué hace; a la derecha, su control:
  // deslizador, botones de opciones (seg: el elegido, .on) o botones. Todo se guarda al cambiarlo (Save.persist). Los
  // ajustes, en d.settings (ver fresh en js/save.js). (Hasta entonces, dos recuadros: «Sonido y gráficos», con Música,
  // Efectos, Números de daño y Modo fácil, que se quitó, y la cuenta.)
  const SET_TABS = [['sound', 'Sonido', 'i_sound'], ['gfx', 'Gráficos', 'i_screen'], ['ctrl', 'Controles', 'i_pad'], ['access', 'Accesibilidad', 'i_access'], ['account', 'Cuenta', 'i_user'], ['about', 'Acerca de', 'i_info']];
  let setTab = 'sound';
  // En la pausa de la partida (desde el 30-11-2026), las de Sonido, Controles y Accesibilidad (esta, sin el idioma), detrás
  // de «Partida» (lo que llevas: habilidades activas, pasivas y especial). Las mismas filas (setRender, setBind), en #pz-body; la pausa abre
  // siempre en «Partida». (Hasta entonces, solo Música y Efectos, debajo de las habilidades.)
  // (y desde el 03-12-2026, «Tipos», detrás de «Partida»: la tabla de tipos, con los tipos del personaje arriba; su
  // icono, desde el 05-12-2026, el de la tabla de tipos, i_tipos, como en el Entrenamiento: antes, el rayo, i_bolt)
  const PZ_TABS = [['game', 'Partida', 'i_scroll'], ['tipos', 'Tipos', 'i_tipos'], ['sound', 'Sonido', 'i_sound'], ['ctrl', 'Controles', 'i_pad'], ['access', 'Accesibilidad', 'i_access']];
  let pzTab = 'game';
  const QNAME = { high: 'Alta', medium: 'Media', low: 'Baja' };
  // idiomas, cada uno con su nombre en su idioma (no se traducen)
  const LANGS = [['es', 'Español'], ['en', 'English'], ['fr', 'Français'], ['pt', 'Português'], ['ja', '日本語'], ['ko', '한국어'], ['zh', '中文']];
  // el volumen que suena: el de los ajustes o, con «Silenciar todo», nada (sin perder los de los ajustes)
  function applyVolume() { const s = D().settings; SS.Audio.setVolume(s.muted ? 0 : s.music, s.muted ? 0 : s.sfx); }
  UI.applyVolume = applyVolume;
  // (en un móvil o una tableta, a pantalla completa se fija además en horizontal: ver Girar)
  // (en el iPhone, Safari no deja poner una página a pantalla completa: no hay requestFullscreen. Lo que se puede es
  // añadirla a la pantalla de inicio, que la abre sin las barras de Safari (index.html: apple-mobile-web-app-capable);
  // ahí se explica cómo, y que el progreso de Safari se lleva con el código de transferencia: ese «app» guarda aparte.
  // 17-12-2026, con lo de «en el iPhone se sigue viendo mal»)
  const sinPantallaCompleta = () => !document.documentElement.requestFullscreen;
  const avisoIphone = () => toast(navigator.standalone ? 'Ya estás jugando a pantalla completa.' : 'En el iPhone, Safari no deja poner la pantalla completa. Para jugar sin sus barras: botón Compartir → «Añadir a pantalla de inicio» y ábrelo desde allí. Tu progreso no pasa solo: llévalo con el código de transferencia (Ajustes → Cuenta).', 9000);
  function setFullscreen(on) { if (on && sinPantallaCompleta()) { avisoIphone(); return; } try { if (on && !document.fullscreenElement) Promise.resolve(document.documentElement.requestFullscreen()).then(lockLandscape, () => {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* sin pantalla completa */ } }
  const setRow = (title, sub, ctrl, cls = '') => `<div class="set-row ${cls}"><div class="set-l"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div><div class="set-c">${ctrl}</div></div>`;
  const setSeg = (key, opts, cur) => `<div class="seg" data-key="${key}">${opts.map(([v, t]) => `<button class="chip ${String(cur) === String(v) ? 'on' : ''}" data-v="${v}">${t}</button>`).join('')}</div>`;
  const setYN = (key, cur) => setSeg(key, [[1, 'Sí'], [0, 'No']], cur ? 1 : 0);
  const setSlider = (id, v) => `<input type="range" min="0" max="1" step="0.05" value="${v}" id="${id}"><span class="set-v" id="${id}-v">${Math.round(v * 100)}%</span>`;
  const setRender = {
    sound: (s) => setRow('Música', 'Volumen de la música del menú y de la partida.', setSlider('s-mus', s.music))
      + setRow('Efectos', 'Golpes, técnicas, botín, avisos y botones.', setSlider('s-sfx', s.sfx))
      + setRow('Silenciar todo', s.muted ? 'Ahora no suena nada. Los volúmenes de arriba se guardan para cuando lo vuelvas a activar.' : 'Quita todo el sonido sin perder los volúmenes de arriba.', `<button class="btn ${s.muted ? '' : 'red'}" id="s-mute">${s.muted ? 'Activar el sonido' : 'Silenciar todo'}</button>`),
    gfx: (s) => setRow('Calidad', s.quality === 'auto' || !QNAME[s.quality] ? 'Auto: la que mejor va en tu dispositivo (ahora, ' + QNAME[SS.qualityAuto()] + '); en la partida baja sola si va lenta.' : 'Resolución y efectos de ambiente de la partida. Más baja, más fluida.', setSeg('quality', [['auto', 'Auto'], ['high', 'Alta'], ['medium', 'Media'], ['low', 'Baja']], QNAME[s.quality] ? s.quality : 'auto'))
      + setRow('Números de daño', 'El daño de cada golpe, sobre los enemigos.', setYN('dmgNums', s.dmgNums !== false))
      + setRow('Menos sacudidas y destellos', 'Sin temblor de la cámara ni fogonazos de luz en la pantalla.', setYN('lowFx', s.lowFx))
      + setRow('Mostrar barras de vida', 'Las de los enemigos heridos, sobre su cabeza.', setYN('hpBars', s.hpBars !== false))
      + setRow('Mostrar FPS', 'Fotogramas por segundo, en la esquina de arriba a la derecha.', setYN('showFps', s.showFps))
      + setRow('Mostrar ping', 'Lo que tarda en responder el servidor, en la esquina de arriba a la derecha.', setYN('showPing', s.showPing))
      + setRow('Limitar FPS', 'Fotogramas por segundo como mucho en la partida (gasta menos batería).', setSeg('fpsCap', [[0, 'Sin límite'], [240, '240'], [144, '144'], [120, '120'], [60, '60'], [30, '30']], +s.fpsCap || 0))
      + setRow('Pantalla completa', 'El juego ocupa toda la pantalla (Esc para salir).', setYN('fullscreen', !!document.fullscreenElement))
      // (del 08 al 18-12-2026, aquí se elegía el fondo del inicio, «Aurora» o «Mundo»: ahora solo hay uno, los mapas)
      // (08-12-2026, noche: el final de abrir varias cajas, todos uno a uno o agrupados; ver multiCards en js/tienda.js)
      + setRow('Agrupar repetidos en la invocación', s.groupDupes ? 'Al abrir varias cajas a la vez, cada personaje sale una sola vez, con las veces que ha tocado.' : 'Al abrir varias cajas a la vez, salen todos los personajes que han tocado, uno a uno, aunque se repitan.', setYN('groupDupes', s.groupDupes)),
    // Controles: teclas (dos por acción; se cambian tocándolas y pulsando la nueva), mando y joystick táctil
    ctrl: (s) => {
      const I = SS.Input, g = I.pad();
      const kb = (a, i) => { const k = I.keysOf(s, a)[i]; return `<button class="key ${k ? '' : 'empty'}" data-a="${a}" data-i="${i}" title="Cambiar">${escHtml(I.keyName(k))}</button>`; };
      return '<h3 class="set-h">Teclado</h3><p class="muted t12 set-p">Toca una tecla para cambiarla y pulsa la nueva (Retroceso la deja vacía). Si ya era de otra acción, pasa a esta. Las teclas 1 a 4 eligen mejora al subir de nivel, y la R rebaraja.</p>'
        + I.ACTIONS.map(([a, t]) => setRow(t, '', kb(a, 0) + kb(a, 1))).join('')
        + '<div class="set-big"><button class="btn small ghost" id="k-reset">Restablecer las teclas</button></div>'
        + '<h3 class="set-h">Mando</h3>'
        + setRow('Mando', g ? 'Conectado: ' + escHtml(g.id) : 'Conecta un mando (por cable o Bluetooth) y pulsa cualquier botón.', `<span class="set-tag ${g ? 'on' : ''}">${g ? 'Conectado' : 'Sin mando'}</span>`)
        + I.PAD_MAP.map(([a, b]) => setRow(a, '', `<span class="set-pad">${b}</span>`)).join('')
        + setRow('Vibración', 'Al recibir daño y con los golpes fuertes, si tu mando vibra.', setYN('padVib', s.padVib !== false) + '<button class="btn small ghost" id="pad-test">Probar</button>')
        + '<h3 class="set-h">Joystick (móviles y tablets)</h3>'
        + setRow('Tamaño', 'El joystick para moverte con el dedo.', setSeg('joySize', [['l', 'Grande'], ['m', 'Mediano'], ['s', 'Pequeño']], JOY_SIZE[s.joySize] ? s.joySize : 'm'))
        + setRow('Posición', s.joyMode === 'fixed' ? 'Siempre en el mismo sitio. Toca «Colocar» para elegirlo.' : 'Aparece donde pongas el dedo, en la parte izquierda de la pantalla.', setSeg('joyMode', [['float', 'Donde pulses'], ['fixed', 'Fijo']], s.joyMode === 'fixed' ? 'fixed' : 'float') + (s.joyMode === 'fixed' ? '<button class="btn small blue" id="joy-place">Colocar</button>' : ''));
    },
    // Accesibilidad: idioma (cambiarlo vuelve a cargar la página en el nuevo: ver js/i18n.js; por eso no sale en la pausa
    // de la partida, inGame: solo en Ajustes) y apuntar a mano, según el aparato (17-12-2026, Sergio: «distingue entre
    // versión de ordenador y de móvil en el apartado de accesibilidad: saldrá el apuntado a mano en móvil y el apuntado a
    // ratón en PC»): en el móvil o la tableta (se maneja con el dedo: pointer coarse), apuntar con el dedo (el joystick
    // de apuntar, ver aimZone; antes en Controles); en el ordenador, apuntar con el ratón (sin ratón, desactivado)
    access: (s, d, inGame) => {
      const mm = (q) => !!(window.matchMedia && window.matchMedia(q).matches);
      const movil = mm('(pointer: coarse)'), fine = mm('(pointer: fine)');
      return (inGame ? '' : setRow('Idioma', 'El idioma de todo el juego.', setSeg('lang', LANGS, SS.I18N ? SS.I18N.lang : 'es')))
        + (movil
          ? setRow('Apuntar con el dedo', 'Arrastra otro dedo en la parte de la pantalla contraria al joystick y tus técnicas dirigidas saldrán hacia allí. Al soltarlo, vuelven a apuntar solas al enemigo más cercano.', setYN('touchAim', s.touchAim !== false))
          : setRow('Apuntar con el ratón', fine ? 'Solo en ordenador. Tus técnicas dirigidas (el proyectil recto y el rayo en línea) salen hacia donde apunta el ratón.' : 'Solo en ordenador, con ratón.', fine ? setYN('mouseAim', s.mouseAim) : '<span class="set-tag">Sin ratón</span>'));
    },
    account: (s, d) => setRow('Apodo', 'Tu nombre en el juego.', `<b class="set-name">${escN(d.name)}</b>`)
      + setRow('Tipo de cuenta', 'Por ahora, tu cuenta se guarda solo en este dispositivo. Más adelante podrás vincularla a Google o a tu correo.', '<span class="set-tag">Local · este dispositivo</span>')
      + setRow('Compartir tu nombre', 'Para que tus amigos te encuentren: cópialo o enséñales tu código QR.', '<button class="btn small blue" id="s-copyname">Copiar</button><button class="btn small ghost" id="s-qr">Código QR</button>')
      + `<div class="set-big"><button class="btn big" id="s-out">Cerrar sesión</button><button class="btn big red" id="s-del">Borrar cuenta</button></div>`
      + `<div class="set-sub"><h3>Llevar tu progreso a otro dispositivo</h3><p class="muted t12">Tu progreso se guarda en este dispositivo. Para seguir jugando en otro (móvil, otro ordenador o navegador), genera un código de transferencia y pégalo allí al iniciar sesión.</p>
        <button class="btn blue" id="s-exp">Generar código de transferencia</button><textarea id="s-code" readonly placeholder="Tu código aparecerá aquí"></textarea><button class="btn ghost small" id="s-copy">Copiar</button>
        <h3>Importar progreso</h3><textarea id="s-imp" placeholder="Pega aquí un código SS1-…"></textarea><button class="btn ghost" id="s-impb">Importar</button></div>`,
    about: () => '<div class="set-soon">' + ic('i_info') + '<b>Próximamente</b><span class="muted">Aquí irá la información del juego.</span></div>',
  };
  // qué hace cada botón de opciones (seg) al elegirlo
  const setOn = {
    quality: (v, s) => { s.quality = v; },
    dmgNums: (v, s) => { s.dmgNums = !!+v; },
    lowFx: (v, s) => { s.lowFx = !!+v; },
    hpBars: (v, s) => { s.hpBars = !!+v; },
    showFps: (v, s) => { s.showFps = !!+v; SS.Perf && SS.Perf.apply(s); },
    showPing: (v, s) => { s.showPing = !!+v; SS.Perf && SS.Perf.apply(s); },
    fpsCap: (v, s) => { s.fpsCap = +v; },
    groupDupes: (v, s) => { s.groupDupes = !!+v; },
    fullscreen: (v) => setFullscreen(!!+v),
    padVib: (v, s) => { s.padVib = !!+v; },
    mouseAim: (v, s) => { s.mouseAim = !!+v; },
    lang: (v, s) => { if (SS.I18N && v !== SS.I18N.lang) { s.lang = v; Save.persist(); SS.I18N.setLang(v); } },
    joySize: (v, s) => { s.joySize = v; },
    touchAim: (v, s) => { s.touchAim = !!+v; },
    joyMode: (v, s) => { s.joyMode = v; if (v === 'fixed' && s.joyX == null) { s.joyX = 0.18; s.joyY = 0.72; } setTimeout(renderSetTab); }, // (cambia su explicación y el botón «Colocar»)
  };
  const escHtml = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  // Cambiar una tecla: el botón espera la siguiente que se pulse (en captura, antes que nada más; Retroceso o Supr la dejan
  // vacía; 1-4 no valen: eligen mejora). Tocar fuera lo cancela
  let keyWait = null;
  function waitKey(btn, s) {
    if (keyWait) keyWait.cancel();
    btn.classList.add('wait'); btn.textContent = 'Pulsa una tecla…';
    const I = SS.Input, a = btn.dataset.a, i = +btn.dataset.i;
    const done = () => { window.removeEventListener('keydown', onKey, true); document.removeEventListener('pointerdown', onDown, true); keyWait = null; };
    const onKey = (e) => {
      e.preventDefault(); e.stopImmediatePropagation();
      const k = I.keyOf(e); if (!k) return;
      if (I.RESERVED.includes(k)) { toast('Las teclas 1 a 4 son para elegir mejora'); return; }
      done(); I.bindKey(s, a, i, k === 'backspace' || k === 'delete' ? null : k); Save.persist(); click(); renderSetTab();
    };
    const onDown = (e) => { if (e.target !== btn) { done(); renderSetTab(); } };
    keyWait = { cancel: () => { done(); renderSetTab(); } };
    window.addEventListener('keydown', onKey, true);
    setTimeout(() => document.addEventListener('pointerdown', onDown, true));
  }
  // Colocar el joystick fijo: a pantalla completa, se arrastra a donde se quiera (con el dedo o el ratón) y «Listo»
  function placeJoy(s) {
    const d = joyDiam(), m = dialog(`<div id="joy-edit"><div class="je-joy" style="width:${d}px;height:${d}px"><i></i></div><div class="je-bar"><span>Arrastra el joystick a donde quieras</span><button class="btn ghost small" id="je-no">Cancelar</button><button class="btn small" id="je-ok">Listo</button></div></div>`);
    const J = $('.je-joy', m); let x = (s.joyX ?? 0.18) * window.innerWidth, y = (s.joyY ?? 0.72) * window.innerHeight, drag = null;
    const put = () => { x = Math.max(d / 2, Math.min(window.innerWidth - d / 2, x)); y = Math.max(d / 2, Math.min(window.innerHeight - d / 2, y)); J.style.left = x - d / 2 + 'px'; J.style.top = y - d / 2 + 'px'; };
    put();
    J.onpointerdown = (e) => { drag = { dx: e.clientX - x, dy: e.clientY - y }; J.setPointerCapture(e.pointerId); };
    J.onpointermove = (e) => { if (drag) { x = e.clientX - drag.dx; y = e.clientY - drag.dy; put(); } };
    J.onpointerup = () => { drag = null; };
    $('#je-no', m).onclick = () => { click(); closeDialog(); };
    $('#je-ok', m).onclick = () => { click(); s.joyX = +(x / window.innerWidth).toFixed(4); s.joyY = +(y / window.innerHeight).toFixed(4); Save.persist(); closeDialog(); gameSettingsApply(); toast('Joystick colocado'); };
  }
  const copyText = (v, done) => { const ok = () => toast(done || 'Copiado'); try { navigator.clipboard.writeText(v).then(ok, () => toast('No se pudo copiar')); } catch (e) { toast('No se pudo copiar'); } };
  function setBind(body, s, d) {
    for (const g of body.querySelectorAll('.seg')) g.onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b || b.disabled) return;
      click(); for (const x of g.querySelectorAll('.chip')) x.classList.toggle('on', x === b);
      const f = setOn[g.dataset.key]; if (f) f(b.dataset.v, s);
      Save.persist(); gameSettingsApply();
      if (g.dataset.key === 'quality' || g.dataset.key === 'groupDupes') renderSetTab(); // (su explicación cambia)
    };
    const vol = (id, k) => { const r = $('#' + id, body); if (!r) return; r.oninput = () => { s[k] = +r.value; $('#' + id + '-v', body).textContent = Math.round(s[k] * 100) + '%'; applyVolume(); Save.persist(); topbar(); }; };
    vol('s-mus', 'music'); vol('s-sfx', 'sfx');
    const mute = $('#s-mute', body); if (mute) mute.onclick = () => { click(); s.muted = !s.muted; applyVolume(); Save.persist(); topbar(); renderSetTab(); };
    const cn = $('#s-copyname', body); if (cn) cn.onclick = () => { click(); copyText(d.name, 'Nombre copiado: ' + escN(d.name)); };
    const qr = $('#s-qr', body); if (qr) qr.onclick = () => { click(); showNameQR(d.name); };
    const out = $('#s-out', body); if (out) out.onclick = () => { click(); Save.logout(); stack = []; openScreen('login', null, true); };
    const del = $('#s-del', body); if (del) del.onclick = () => { click(); confirmDelete(d.name); };
    const exp = $('#s-exp', body); if (exp) exp.onclick = () => { $('#s-code').value = Save.exportCode(); toast('Código generado. Guárdalo en un lugar seguro.'); };
    const cp = $('#s-copy', body); if (cp) cp.onclick = () => { const v = $('#s-code').value; if (v) copyText(v); };
    const imp = $('#s-impb', body); if (imp) imp.onclick = () => { const r = Save.importCode($('#s-imp').value); toast(r.msg); if (r.ok) UI.home(); };
    for (const k of body.querySelectorAll('.key')) k.onclick = () => { click(); waitKey(k, s); };
    const kr = $('#k-reset', body); if (kr) kr.onclick = () => { click(); SS.Input.resetKeys(s); Save.persist(); renderSetTab(); toast('Teclas restablecidas'); };
    const pt = $('#pad-test', body); if (pt) pt.onclick = () => { click(); if (!SS.Input.pad()) toast('No hay ningún mando conectado'); else if (!SS.Input.canVibrate()) toast('Este mando no vibra en el navegador'); else if (s.padVib === false) toast('La vibración está desactivada'); else SS.Input.vibrate(s, 0.8, 0.6, 400); };
    const jp = $('#joy-place', body); if (jp) jp.onclick = () => { click(); placeJoy(s); };
  }
  // al conectar o desconectar un mando, la pestaña Controles lo cuenta (en Ajustes o en la pausa)
  const padChange = () => { if ($('#pz-body') ? pzTab === 'ctrl' : curScreen === 'settings' && setTab === 'ctrl') renderSetTab(); };
  window.addEventListener('gamepadconnected', padChange);
  window.addEventListener('gamepaddisconnected', padChange);
  // pinta la pestaña elegida: en la pausa de la partida, si está abierta (#pz-body: Partida, Sonido, Controles o
  // Accesibilidad), y si no, en la pantalla de Ajustes (#set-body)
  function renderSetTab() {
    const pz = $('#pz-body'), body = pz || $('#set-body'); if (!body) return;
    const d = D(), s = d.settings, tab = pz ? pzTab : setTab;
    for (const b of $$((pz ? '#pz-tabs' : '#set-tabs') + ' .atab')) b.classList.toggle('on', b.dataset.tab === tab);
    if (pz) body.scrollTop = 0;
    // (las clases, de una en una: juntas en una cadena, el extractor de textos las tomaba por una frase)
    body.className = '';
    if (pz && tab === 'game') { body.classList.add('pz-body', 'pz-game'); body.innerHTML = pauseGameHtml(game); for (const c of $$('[data-tobj]', body)) bindObjTip(c, true); return; }
    if (pz && tab === 'tipos') { body.classList.add('pz-body', 'pz-tipos'); body.innerHTML = tiposTableHtml(game && game.P ? game.P.tipos : null); return; }
    if (pz) body.classList.add('pz-body'); else body.classList.add('panel', 'box');
    body.classList.add('set-body', 'set-' + tab);
    body.innerHTML = setRender[tab](s, d, !!pz);
    setBind(body, s, d);
    gameSettingsApply();
  }
  // lo de la partida en marcha que sale de los ajustes, al cambiarlos en la pausa: el joystick táctil (tamaño y sitio),
  // el puntero en cruz al apuntar con el ratón y la tecla que se ve en el botón del dash
  function gameSettingsApply() {
    if (!game || !D()) return;
    const s = D().settings, I = SS.Input;
    joyLayout();
    $('#game-wrap').classList.toggle('aim', !!s.mouseAim);
    if (I) $('#btn-dash small').textContent = I.keyName(I.keysOf(s, 'dash')[0] || I.keysOf(s, 'dash')[1]);
  }
  SCREENS.settings = () => {
    setScreen('Ajustes', `<div class="set-tabs" id="set-tabs">${SET_TABS.map(([k, t, i]) => `<button class="atab ${k === setTab ? 'on' : ''}" data-tab="${k}">${ic(i)}<span class="an">${t}</span></button>`).join('')}</div><div class="panel box set-body" id="set-body"></div>`
      // (el pie del inicio, debajo: en el móvil en horizontal no cabe en el inicio desde que no se desliza, 16-12-2026;
      // solo se ve ahí, css/glass.css .set-legal. Del pie mismo, para que salga en el idioma elegido)
      + `<p class="set-legal">${escN(($('#legal') || {}).textContent || '')}</p>`);
    for (const b of $$('#set-tabs .atab')) b.onclick = () => { if (setTab === b.dataset.tab) return; click(); setTab = b.dataset.tab; renderSetTab(); };
    renderSetTab();
  };
  // la pantalla completa también se quita con Esc: el Sí / No de Gráficos lo sigue
  document.addEventListener('fullscreenchange', () => { const g = $('#set-body .seg[data-key="fullscreen"]'); if (g) for (const x of g.querySelectorAll('.chip')) x.classList.toggle('on', x.dataset.v === (document.fullscreenElement ? '1' : '0')); });
  // ventanas del menú (las de la partida, modal(), van dentro de su capa, oculta fuera de ella): #dialog, encima de todo,
  // con el fondo oscurecido; se cierra con su botón o tocando fuera
  // (al abrirse, con su animación, winPop; si ya estaba abierta y se redibuja, sin ella)
  // En el móvil (LIGERO), sin animación y con lo de detrás oculto mientras está abierta (body.dlg-abierto, en
  // css/pixelglass.css, «MÓVIL: LAS VENTANAS SE ABREN QUIETAS»): 18-12-2026, Sergio: «al abrir voluntades en la colección
  // en móvil se abre y se cierra unas veces y al final se abre; también ocurre en la sección de pergaminos». La ventana
  // crecía (winPop) sobre la Colección entera (unas 110 capas de la tarjeta gráfica, 50 Mpx): mientras duraba, el móvil se
  // quedaba sin memoria para pintarla y la ventana parpadeaba hasta que acababa (como pasaba con las cajas, PR #121)
  function dialog(html) {
    let m = $('#dialog'); if (!m) { m = document.createElement('div'); m.id = 'dialog'; m.className = 'hidden'; document.body.append(m); m.addEventListener('pointerdown', (e) => { if (e.target === m) closeDialog(); }); }
    const was = !m.classList.contains('hidden');
    m.innerHTML = html; m.classList.remove('hidden');
    const ligero = LIGERO.matches;
    document.body.classList.toggle('dlg-abierto', ligero);
    if (!was && !ligero) winPop(m, m.firstElementChild);
    return m;
  }
  function closeDialog() { const m = $('#dialog'); if (m) { m.classList.add('hidden'); m.innerHTML = ''; } document.body.classList.remove('dlg-abierto'); }
  // Borrar la cuenta: hay que confirmarlo escribiendo su nombre (no se puede deshacer)
  function confirmDelete(name) {
    const m = dialog(`<div class="panel mbox set-confirm"><h2>Borrar cuenta</h2><p>Se borrará <b>${escN(name)}</b> de este dispositivo con todo su progreso: personajes, ShuriKoins, llaves, récords y misiones. <b>No se puede deshacer.</b></p><p class="muted t12">Para confirmarlo, escribe tu apodo:</p><input type="text" id="del-name" autocomplete="off" placeholder="${escN(name)}"><div class="row" style="justify-content:center"><button class="btn ghost" id="del-no">Cancelar</button><button class="btn red" id="del-yes" disabled>Borrar para siempre</button></div></div>`);
    const inp = $('#del-name', m), yes = $('#del-yes', m);
    inp.oninput = () => { yes.disabled = inp.value.trim().toLowerCase() !== name.toLowerCase(); };
    $('#del-no', m).onclick = () => { click(); closeDialog(); };
    yes.onclick = () => { if (yes.disabled) return; click(); closeDialog(); Save.deleteAccount(); stack = []; openScreen('login', null, true); toast('Cuenta borrada'); };
    inp.focus();
  }
  // Salir (la barra superior): cierra la sesión, con pregunta (17-12-2026). El progreso ya está en este dispositivo y se
  // vuelve a entrar desde la lista de cuentas de Cuenta ninja
  function exitAsk() {
    const name = Save.current() || '';
    const m = dialog(`<div class="panel mbox set-confirm exit-box"><h2>¿Cerrar sesión?</h2><p>Saldrás de la cuenta <b>${escN(name)}</b> y volverás a Cuenta ninja. Tu progreso queda guardado en este dispositivo: puedes volver a entrar cuando quieras.</p><div class="row r-btns"><button class="btn ghost" id="ex-no">Cancelar</button><button class="btn" id="ex-yes">Salir</button></div></div>`);
    $('#ex-no', m).onclick = () => { click(); closeDialog(); };
    $('#ex-yes', m).onclick = () => { click(); closeDialog(); Save.persist(); Save.logout(); stack = []; openScreen('login', null, true); };
  }
  // Código QR con el nombre (para compartirlo): se dibuja en pixel art, un módulo del QR = un número entero de píxeles.
  // El generador (qrcode-generator 1.4.4, de Kazuhiko Arase, MIT) se pide la primera vez que hace falta; desde el
  // 15-12-2026, de la propia web (js/lib/qrcode.js, el archivo del paquete npm tal cual) y no de jsDelivr
  let qrLib = null;
  function loadQR() {
    if (window.qrcode) return Promise.resolve(window.qrcode);
    if (qrLib) return qrLib;
    qrLib = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'js/lib/qrcode.js'; sc.onload = () => ok(window.qrcode); sc.onerror = () => { qrLib = null; ko(); }; document.head.append(sc); });
    return qrLib;
  }
  function showNameQR(name) {
    const m = dialog(`<div class="panel mbox set-qr"><h2>Tu código QR</h2><div class="qr-box" id="qr-box"><span class="muted">Generando…</span></div><p class="set-name">${escN(name)}</p><p class="muted t12">Que tus amigos lo escaneen con la cámara del móvil para ver tu nombre.</p><button class="btn" id="qr-ok">Cerrar</button></div>`);
    $('#qr-ok', m).onclick = () => { click(); closeDialog(); };
    loadQR().then((qrcode) => {
      const q = qrcode(0, 'M'); q.addData(unescape(encodeURIComponent(name)), 'Byte'); q.make();
      const n = q.getModuleCount(), quiet = 4, dpr = window.devicePixelRatio || 1, u = Math.max(2, Math.round((200 / (n + quiet * 2)) * dpr));
      const cv = document.createElement('canvas'); cv.width = cv.height = (n + quiet * 2) * u;
      const g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#1c0634';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + quiet) * u, (y + quiet) * u, u, u);
      cv.style.width = cv.style.height = cv.width / dpr + 'px'; cv.className = 'px';
      const box = $('#qr-box', m); if (box) { box.innerHTML = ''; box.append(cv); }
    }).catch(() => { const box = $('#qr-box', m); if (box) box.innerHTML = '<span class="muted">No se pudo generar el código (sin conexión).</span>'; });
  }

  // ================= PARTIDA =================
  // (reto: el Desafío semanal de esta semana, SS.desafioSemana, 10-12-2026: con su personaje prestado, reto.char, en vez
  // del elegido, y sin objeto; su intento se gasta aquí, justo antes de empezar, cuando ya está todo descargado)
  function startGame(loadout, reto) {
    const d = D(), cid = reto ? reto.char : d.selected;
    // su hoja de animación tiene que estar descargada (la partida la usa desde el primer fotograma): si aún no, se espera
    if (SS.Anim && SS.Anim.has(cid) && !SS.Anim.ready(cid)) {
      if (startGame.waiting) return;
      startGame.waiting = true; toast('Cargando a ' + SS.CHARS[cid].short + '…', 8000);
      SS.Anim.need(cid).then(() => { startGame.waiting = false; $('#toast').classList.remove('show'); startGame(loadout, reto); });
      return;
    }
    // y el terreno de todos los escenarios (la partida cambia de terreno y abre grietas): se descarga justo después del
    // arranque, así que casi siempre ya está; si no, se espera igual que con la hoja
    if (SS.Terrain && SS.Terrain.loaded && !SS.Terrain.loaded()) {
      if (startGame.waiting) return;
      startGame.waiting = true; toast('Preparando el mundo…', 8000);
      SS.Terrain.load().then(() => { startGame.waiting = false; $('#toast').classList.remove('show'); startGame(loadout, reto); });
      return;
    }
    if (reto && !Save.desafioEmpezar(reto)) { toast('Ya has jugado el desafío de esta semana.'); return; }
    $('#screen').classList.add('hidden'); $('#menu').classList.add('hidden'); $('#menu-bg').classList.add('hidden');
    avisosFuera(); // (antes de enseñar la partida: ver avisosFuera)
    $('#game-wrap').classList.remove('hidden');
    $('#modal').classList.add('hidden');
    slotSig = ''; tpSeen = {}; tpCd = []; tpSig = '';
    // (Nexo Dimensional: nada a medias de la partida anterior, y el dibujo grande del Fragmento de Nexo, ya descargado
    // para cuando se gane el primero: SS.img lo guarda)
    clearTimeout(nxNewT); nxNew = []; nxRes = null; nxTold = false; nxTold2 = false; nxHint(''); const np = $('#nexo-pop'); if (np) { np.classList.remove('show', 'gone'); np.innerHTML = ''; }
    if (SS.NEXO && SS.img) SS.img(SS.NEXO.fragmento.img);
    UI.bossBar(null); // por si la partida anterior terminó con un jefe en pantalla
    UI.bolas(null); // (y el marcador de las bolas de dragón, hasta que empiece su búsqueda)
    if (game) { game.destroy(); soltarPartida(cid); }
    // el objeto con el que empieza (Objeto inicial del Entrenamiento, 10-12-2026): si lleva uno elegido y le queda, se
    // gasta ya, al empezar (también al «Jugar otra vez»)
    // (en el Desafío semanal, no: el personaje va prestado y sin mejoras)
    const want = reto ? null : Save.startObj(cid), special = reto ? null : Save.useStartObj(cid);
    if (want && !special) toast('No te queda ninguna reliquia «' + SS.SPECIALS[want].name + '»: empiezas sin ella. Cómprala en la Tienda.', 3500);
    // (dif: la dificultad elegida en la barra superior, 10-12-2026; el Desafío semanal, siempre en Normal)
    game = new SS.Game({ canvas: $('#game'), save: d, charId: cid, loadout, special, reto: reto || null, dif: reto ? 'normal' : Save.dif(), ui: UI, onEnd: (res) => showResults(res, loadout) });
    // joystick táctil (tamaño y sitio de Ajustes → Controles) y, en el botón del dash, su tecla; apuntando con el ratón
    // (Ajustes → Accesibilidad), el puntero en cruz
    gameSettingsApply();
    // su cara (sin retrato, el icono neutro: noArt)
    $('#hud-portrait').innerHTML = hasPortrait(cid) ? '<canvas class="face"></canvas>' : noArt();
    if (hasPortrait(cid)) drawFace($('#hud-portrait canvas'), cid);
  }
  // Quita los avisos grandes de la partida anterior (18-12-2026, a petición: «al empezar una partida sale esto»: el nombre
  // del terreno, el de un jefe de grieta, «¡JEFE! …» y una llave salían a la vez, uno encima de otro, en el segundo 1).
  // Cada aviso se queda con su clase show al acabar su animación, ya invisible; al esconder la partida (#game-wrap,
  // display none) y volver a enseñarla, el navegador vuelve a empezar todas sus animaciones y salían otra vez los de la
  // partida anterior. Se quita show (y lo que dejan el del jefe final y el de las bolas) antes de enseñarla
  function avisosFuera() {
    clearTimeout(UI.finalIntro && UI.finalIntro.t);
    for (const s of ['#banner', '#terrain-pop', '#boss-pop', '#destello', '#fase-pop', '#key-flash', '#bola-pop']) {
      const el = $(s); if (el) el.classList.remove('show', 'big', 'final', 'suave');
    }
    const em = $('#boss-pop em'); if (em) em.remove();
  }
  function exitGame() {
    if (game) { game.destroy(); game = null; soltarPartida(); }
    avisosFuera();
    $('#game-wrap').classList.add('hidden'); $('#menu-bg').classList.remove('hidden');
    SS.Audio.music('menu');
    UI.home();
    prepNext(); // (el mundo de la siguiente)
  }
  // Al acabar una partida se sueltan los fotogramas reducidos de los personajes y jefes que han salido en ella (cientos
  // de lienzos por personaje; si vuelven a salir, se rehacen): hasta el 17-12-2026 se quedaban guardados y cada partida
  // sumaba los de sus enemigos (revisión de errores: unos 300-700 lienzos más por partida, y su memoria fuera de la de
  // JavaScript). Se quedan los del protagonista (keepId: el de la partida que empieza), los del elegido y los de los
  // amigos del grupo, que salen en el menú (hasta el 18-12-2026, también los que el fondo del menú tenía preparados: ya
  // no pasea nadie por él)
  function soltarPartida(keepId) {
    if (!SS.Anim || !SS.Anim.releaseAll) return;
    const keep = new Set(), d = D();
    if (d && d.selected) keep.add(d.selected);
    for (const m of lobbyMembers) if (m && m.char) keep.add(m.char);
    if (keepId) keep.add(keepId);
    SS.Anim.releaseAll(keep);
  }
  let slotSig = '', hudT = 0, specCd = [], tpSeen = {}, tpCd = [], tpSig = ''; // (specCd: los iconos de las habilidades especiales con recarga, ver abajo; tpSeen y tpCd: las técnicas pasivas de arriba a la izquierda)
  // ---------- Nexo Dimensional (11-12-2026; js/data/nexo.js): el Fragmento de Nexo y elegir qué técnicas entran ----------
  // nxNew: las técnicas que acaban de entrar en el Nexo, mientras se abren en la barra (UI.nexoJoined). nxRes: la barra
  // (lo que se apaga mientras no se puede volver a cambiar); nxTold, nxTold2: si ya se ha dicho en esta partida que se
  // puede tocar la reserva, o un Nexo para cambiar a él (ver nexoTap)
  let nxNew = [], nxNewT = 0, nxRes = null, nxTold = false, nxTold2 = false, nxHintT = 0;
  // el aviso de encima de la barra (#nx-hint): qué se puede hacer o por qué no se puede (warn); se va solo a los 2,4 s
  function nxHint(s, warn) {
    const h = $('#nx-hint'); if (!h) return;
    clearTimeout(nxHintT);
    if (s) h.textContent = s;
    h.classList.toggle('on', !!s); h.classList.toggle('warn', !!warn);
    if (s) nxHintT = setTimeout(() => h.classList.remove('on'), 2400);
  }
  // Tocar una técnica apagada en la barra (11-12-2026, a petición: «haz que se pueda cambiar entre las habilidades que
  // tienes en reserva»): pasa a ser la suelta, y la que había se apaga (G.nexoSwap). Tocar uno de los otros Nexos (.nx-q;
  // 11-12-2026, a petición: «podrás ir cambiando de Nexos»): pasa a ser el activo (G.nexoSwitch). Si aún no se
  // puede volver a cambiar (SS.NEXO.swapCd), lo dice con lo que falta. Las técnicas de un Nexo no se tocan: no se cambian
  function nexoTap(e) {
    const el = e.target && e.target.closest && e.target.closest('#hud-build .nx-tap'); if (!el || !game) return;
    e.preventDefault(); e.stopPropagation();
    const G = game; if (G.paused || G.over || !G.nexoSwap) return;
    UI.nexoResult(G, el.dataset.nxi !== undefined ? G.nexoSwitch(+el.dataset.nxi) : G.nexoSwap(el.dataset.nx));
  }
  // lo que ha pasado al tocar algo de la barra o pulsar su tecla (G.onKey; 11-12-2026): hecho, o cuánto falta para poder
  // volver a cambiar
  UI.nexoResult = (G, r) => { if (!r) return; if (r.ok) { nxHint(''); slotSig = ''; } else if (r.wait) nxHint(`Espera ${Math.ceil(r.wait)} s para volver a cambiar`, true); };
  // Fragmento de Nexo ganado (G.nexoFrag; n: los huecos del Nexo ahora): en el centro, el fragmento (el dibujo del
  // usuario) brillando con su nombre, el nivel del Nexo al que llega y lo que viene ahora (elegir las técnicas que entran:
  // G.nexoChoose, UI.nexoPick); al rato se va
  // (k: a cuál de sus Nexos va, P.nexos; con varios, su número, encima: «Nexo 2»)
  UI.nexoFrag = (G, n, k) => {
    const N = SS.NEXO, L = SS.nexoNivel(n), F = N.fragmento, P = G.P, p = $('#nexo-pop'); if (!p) return;
    // (lo que se elige: al empezar un Nexo, sus 2; luego, 1 más; entre la suelta y las de la reserva. Si no hay donde
    // elegir, entran solas)
    const B = P.nexos[k || 0] || { t: [] }, first = !B.t.length, need = Math.max(0, n - B.t.length), pool = G.nexoFree().length;
    const em = pool > need ? (first ? `Elige las ${need} técnicas que se unen` : 'Elige otra técnica para tu Nexo') : `${n} técnicas unidas en el Nexo`;
    p.style.setProperty('--nx', N.color);
    p.innerHTML = `<div class="np-glow"></div><div class="np-art"><img class="np-frag" src="${F.img}" alt="" draggable="false"></div><small>${F.name}</small>${k ? `<small class="np-num">Nexo ${k + 1}</small>` : ''}<b><span>${L.name}</span> — <span>${L.sub}</span></b><em>${em}</em>`;
    p.classList.remove('show', 'gone'); void p.offsetWidth; p.classList.add('show');
    setTimeout(() => { if (game === G) p.classList.add('gone'); }, 1500);
  };
  // Elegir qué técnicas se unen al Nexo (G.nexoChoose; 11-12-2026, a petición: «al ganar la primera grieta te dará a
  // elegir qué dos habilidades quieres juntar, y ya en la siguiente solo puedes elegir una más hasta que haya 4»). ids:
  // entre cuáles (con el primer fragmento, todas las suyas; luego, las de la reserva); n: cuántas; first: si forman el
  // Nexo. Arriba, el fragmento y el nivel del Nexo; con los siguientes, las que ya están dentro; debajo, una carta por
  // técnica, que se marca y desmarca al tocarla (con n ya marcadas, la primera que marcó se desmarca), y «Unir al Nexo»,
  // que se puede pulsar con n marcadas. Teclas: 1 a 9, marcar o desmarcar; Intro, unir. cb(ids): las elegidas. hueco:
  // no es por un Fragmento de Nexo, sino por un hueco que se ha quedado libre (G.nexoRefill). k: a cuál de sus Nexos
  // (P.nexos; con varios, 11-12-2026, su número: «Nexo 2», y si no es el activo, que lo puede usar tocándolo en la barra)
  UI.nexoPick = (G, ids, n, first, cb, hueco, k) => {
    G.paused = true;
    k = k || 0;
    const N = SS.NEXO, P = G.P, B = P.nexos[k] || { t: [], cap: P.nexo }, L = SS.nexoNivel(B.cap), F = N.fragmento, sel = [], many = P.nexos.length > 1;
    const card = (id, i) => {
      const J = SS.JUTSU[id], a = P.owned.find((x) => x.id === id), T = J.pasiva, on = P.attacks.includes(a);
      const where = on ? lvTag('k-nxon', 'La llevas ahora') : lvTag('k-res', 'Sin usar');
      // (las técnicas pasivas, con su nivel y lo que dan con él)
      if (T) return lvOpt(i, ic('j_' + id), J.name, lvTag('lv', 'Nv ' + a.lvl) + lvTag('k-tpas', '<b>Técnica pasiva</b>' + (J.el ? ' · ' + J.el : '')) + catHtml('pasiva') + where, T.fmt(T.at(a.lvl)), lvPips(SS.TEC_PASIVA_MAX || 5, a.lvl), 'tpas', J.color);
      return lvOpt(i, ic('j_' + id), J.name, lvTag('lv', 'Nv ' + a.lvl) + lvTag('k-act', '<b>Activa</b>' + (J.el ? ' · ' + J.el : '')) + tiposHtml(jTipos(J)) + catHtml(G.catDe ? G.catDe(J) : jCat(J)) + where, J.t[0], lvPips(5, a.lvl), J.prof);
    };
    const inN = B.t;
    const m = modal(`<div class="panel mbox lvbox nxp" style="--nx:${N.color}"><div class="nxp-h"><img class="nxp-frag" src="${F.img}" alt="" draggable="false"><div><small>${hueco ? 'Nexo Dimensional' : F.name}</small><h2>${many ? `<span class="nxp-num">Nexo ${k + 1}</span>` : ''}<span>${L.name}</span> — <span>${L.sub}</span></h2></div></div>
      <div class="muted">${hueco ? 'Tienes un hueco libre en tu Nexo: elige qué técnica lo ocupa.' : first && k ? `Empiezas un Nexo nuevo: elige sus ${n} técnicas.` : first ? `Elige las ${n} técnicas que se unen al Nexo.` : n > 1 ? `Elige ${n} técnicas más para tu Nexo.` : 'Elige 1 técnica más para tu Nexo.'} <b class="nxp-warn">Las que entran ya no se pueden cambiar.</b></div>
      ${many && k !== P.nxA ? `<div class="muted nxp-alt">Este Nexo no es el activo: úsalo cuando quieras tocándolo en la barra de abajo.</div>` : ''}
      ${inN.length ? `<div class="nxp-in"><small>Ya en este Nexo</small>${inN.map((a) => `<div class="jchip">${ic('j_' + a.id)}${SS.JUTSU[a.id].name + ' Nv ' + a.lvl}</div>`).join('')}</div>` : ''}
      <div class="lvcards lvup nxp-cards">${ids.map(card).join('')}</div>
      <div class="row nxp-foot"><span class="nxp-n"></span><button class="btn big" id="nxp-ok">Unir al Nexo</button></div></div>`);
    SS.Audio.sfx('epic');
    const cards = $$('.nxp-cards .lvc', m), ok = $('#nxp-ok', m), cnt = $('.nxp-n', m);
    const draw = () => {
      cards.forEach((c, i) => c.classList.toggle('on', sel.includes(ids[i])));
      ok.disabled = sel.length !== n; cnt.textContent = `${sel.length}/${n}`;
    };
    const tog = (i) => {
      const id = ids[i], j = sel.indexOf(id); if (!id) return;
      if (j >= 0) sel.splice(j, 1); else { if (sel.length >= n) sel.shift(); sel.push(id); }
      click(); draw();
    };
    const done = () => { if (sel.length !== n) return; document.removeEventListener('keydown', key); closeModal(); G.paused = false; click(); cb(sel.slice()); };
    // (las teclas que usa quedan usadas, preventDefault, para que no lleguen después a la partida: ver UI.levelUp)
    const key = (e) => { const k = +e.key; if (k >= 1 && k <= ids.length) { e.preventDefault(); tog(k - 1); } else if (e.key === 'Enter') { e.preventDefault(); done(); } };
    document.addEventListener('keydown', key);
    cards.forEach((c, i) => (c.onclick = () => tog(i)));
    ok.onclick = done;
    draw();
  };
  // Las técnicas ids acaban de entrar en el Nexo (G.nexoJoin): en la barra, se abren con un destello (.nx-unlock)
  UI.nexoJoined = (G, ids) => {
    clearTimeout(nxNewT); nxNew = ids.slice(); slotSig = '';
    nxNewT = setTimeout(() => { nxNew = []; slotSig = ''; }, 1000);
  };
  // Barras del HUD en cada fotograma: los elementos se buscan una sola vez y su ancho o alto solo se escribe cuando cambia
  // (en décimas de %): cada escritura obliga al navegador a recalcular la página (28-11-2026, para que no baje la fluidez)
  const hudEl = {}, hudQ = (s) => hudEl[s] || (hudEl[s] = $(s));
  const hudSet = (s, prop, pct) => { const el = hudQ(s), v = Math.round(pct * 10) / 10 + '%'; if (el && el['_' + prop] !== v) { el['_' + prop] = v; el.style[prop] = v; } };
  const hudTxt = (s, v) => { const el = hudQ(s); if (el && el._t !== v) { el._t = v; el.textContent = v; } }; // (el texto, igual: solo si cambia)
  UI.hud = (G, dt) => {
    const P = G.P;
    hudT -= dt;
    hudSet('#hud-xp .fill', 'width', Math.min(100, (P.xp / P.xpNext) * 100));
    hudSet('#hud-hp .fill', 'width', Math.max(0, (P.hp / P.hpMax) * 100));
    hudQ('#hud-hp').classList.toggle('low', P.hp < P.hpMax * 0.3);
    // botón del dash: solo con una habilidad especial que lo trae (el Super Saiyan); se llena mientras se recarga
    const spD = G.spWith('dash'), DS = spD && spD.dash, dsh = hudQ('#btn-dash');
    dsh.classList.toggle('hidden', !DS);
    if (DS) { hudSet('#btn-dash .charge', 'height', (1 - P.dashCd / DS.cd) * 100); dsh.classList.toggle('cd', P.dashCd > 0); }
    // la recarga de cada habilidad especial que la tiene (el bloqueo de la Arena Protectora de Gaara, la Semilla del
    // Ermitaño…: SS.spCdKey), sobre su icono (abajo, a la izquierda de las técnicas): una cortina oscura que se recoge a
    // medida que se recarga y los segundos que le faltan (10-12-2026; con el Segundo y el Tercer objeto, una en cada una)
    for (const c of specCd) {
      const left = P.cds[c.k] || 0, h = Math.round((left / c.cd) * 1000) / 10 + '%', n = left > 0 ? String(Math.ceil(left)) : '';
      if (c.h !== h) { c.h = h; c.m.style.setProperty('--p', h); }
      if (c.n !== n) { c.n = n; c.s.textContent = n; c.el.classList.toggle('cd', !!n); }
    }
    // las técnicas pasivas de arriba a la izquierda (11-12-2026): las de fuera del Nexo, lo que lleva hacia perder la
    // siguiente carga (--p, de 0 a 100 %); con la última, el icono parpadea (.low). Las del Nexo, sin cortina
    for (const c of tpCd) {
      const off = !P.attacks.includes(c.a), h = off ? Math.round((c.a.stT / SS.TEC_CARGAS.baja) * 200) / 2 + '%' : '0%', low = off && c.a.stk <= 1;
      if (c.h !== h) { c.h = h; c.m.style.setProperty('--p', h); }
      if (c.low !== low) { c.low = low; c.el.classList.toggle('low', low); }
    }
    // (mientras no se puede volver a cambiar la suelta o de Nexo, las otras técnicas y los otros Nexos, más apagados: .nx-cd)
    if (nxRes && G.nexoWait) { const cd = G.nexoWait() > 0; if (nxRes._cd !== cd) { nxRes._cd = cd; nxRes.classList.toggle('nx-cd', cd); } }
    // (con el jefe final, la barra es la suya, sin vida que quitar; salvo si sale otro jefe: los guardianes de la búsqueda
    // de las bolas de dragón, 13-12-2026, a petición: «que salga cómo les va bajando»)
    // (en la búsqueda de las bolas de dragón, con varios jefes a la vez, la barra es la de uno de ellos: G.jefeFoco)
    const bB = G.boss || G.jefeFoco;
    if (bB && !bB.final) hudSet('#bossbar .fill', 'width', Math.max(0, (bB.hp / bB.hpMax) * 100));
    if (hudT > 0) return;
    hudT = 0.12;
    // (el jefe final no cae nunca: debajo de su barra, siempre llena, el daño que le llevas hecho)
    if (G.finalBoss) hudTxt('#bossbar .bdmg', 'Daño causado: ' + fmt(G.stats.finalDmg || 0));
    hudTxt('#hud-xp span', 'Nv ' + P.lvl);
    hudTxt('#hud-hp span', Math.ceil(P.hp) + ' / ' + P.hpMax);
    // reloj: tiempo sobrevivido. Amarillo en el último minuto antes del jefe final y rojo (latiendo) cuando ya ha llegado.
    // Debajo, lo más urgente: la grieta abierta, la cuenta atrás del jefe final o el aviso de esquivarlo.
    const FT = SS.FINAL_T, t = G.time, tm = hudQ('#hud-timer'), FB = SS.FINAL_BOSS.name;
    hudTxt('#hud-timer b', clock(t));
    tm.classList.toggle('near', t >= FT - 60 && t < FT); tm.classList.toggle('final', t >= FT);
    // encima del reloj: el terreno en el que estás (con su color; dentro de una grieta, la grieta) y los enemigos y jefes
    // (del mapa y de las grietas) derrotados en la partida
    // (en una grieta, el nombre de su arena legendaria y el color de su tipo, si la tiene: SS.RIFT_ARENAS, 18-12-2026)
    const RA = G.inRift && G.world && G.world.arenaTipo && SS.RIFT_ARENAS ? SS.RIFT_ARENAS[G.world.arenaTipo] : null;
    const zone = G.inRift ? RA || G.inRift.def : G.terrainDef || {}, bosses = G.stats.bossKills.length + G.stats.riftWins.length;
    // (se monta solo al cambiar de terreno; después solo cambian los dos números: con muchos derrotados, rehacer sus
    // iconos varias veces por segundo también costaba; 28-11-2026)
    // (y, en Difícil y Pesadilla, su nombre en su color delante: 10-12-2026)
    const GD = G.dif && G.dif.mul !== 1 ? SS.difOf(G.difId) : null;
    const infoEl = hudQ('#hud-timer .info'), shell = (zone.color || '') + '|' + (zone.name || '') + '|' + (GD ? G.difId : '');
    if (infoEl.dataset.v !== shell) {
      infoEl.dataset.v = shell;
      infoEl.innerHTML = `${GD ? `<span class="hud-dif" style="color:${SS.difTxt(GD)}" title="Dificultad">${GD.name}</span>` : ''}<span class="ter" style="color:${zone.color || 'var(--cream)'}">${zone.name || ''}</span><span title="Enemigos derrotados">${ic('i_skull')}<span class="n-k"></span></span><span title="Jefes derrotados">${ic('i_kurama')}<span class="n-b"></span></span>`;
      infoEl._k = $('.n-k', infoEl); infoEl._b = $('.n-b', infoEl); infoEl._kv = infoEl._bv = null;
    }
    const kv = fmt(G.stats.kills); if (infoEl._kv !== kv) { infoEl._kv = kv; infoEl._k.textContent = kv; }
    if (infoEl._bv !== bosses) { infoEl._bv = bosses; infoEl._b.textContent = bosses; }
    let sub = '';
    if (G.portal && !G.inRift) sub = '<span style="color:' + G.portal.def.color + '">Grieta ' + Math.ceil(G.portal.t) + 's</span>';
    // (la búsqueda de las bolas de dragón: lo que está en marcha, una línea cada cosa, y en la etapa 3, la supervivencia
    // infinita; ver bqHud en js/bolas.js)
    // (la búsqueda de las bolas de dragón: una línea por cosa en marcha, con su barra, k: el tiempo que le queda o, en el
    // altar, lo que lleva cargado; u: urgente, en rojo y latiendo)
    else if (G.bq) sub = G.bqHud().map((l) => '<span class="bq-l' + (l.u ? ' urge' : '') + '" style="color:' + l.c + '">' + l.t + (l.s ? '<i class="bq-sen s' + l.s + '"><i></i><i></i><i></i></i>' : '') + (l.k !== undefined ? '<i class="bq-bar"><i style="width:' + Math.round(Math.max(0, Math.min(1, l.k)) * 100) + '%' + (l.bc ? ';background:' + l.bc : '') + '"></i></i>' : '') + '</span>').join('');
    else if (t >= FT) sub = '<span style="color:#ff8a8a">¡Esquiva a ' + FB + '!</span>';
    else if (t >= FT - 60) sub = FB + ' llega en ' + Math.ceil(FT - t) + 's';
    // (Desafío semanal: hasta dónde hay que aguantar y, al llegar, que está superado)
    else if (G.reto) sub = '<span style="color:#ffc531">' + (G.retoMeta ? '¡Desafío superado!' : 'Meta del desafío: ' + clock(SS.DESAFIO.meta)) + '</span>';
    const subEl = hudQ('#hud-timer small'); if (subEl._v !== sub) { subEl._v = sub; subEl.innerHTML = sub; }
    // (los enemigos derrotados, que iban aquí, están ahora encima del reloj)
    // botín: los ShuriKoins y las llaves de la Tienda ganadas en la partida (las que caen y la única del minuto 30), cada
    // tipo con cuántas. (Hasta el 01-12-2026, también los tickets.) Las llaves, .lk: hasta el 04-12-2026 eran .key, la
    // clase de las teclas de Ajustes → Controles, y tomaban su aspecto de botón (borde, fondo, 64 px de ancho): en el
    // recuadro, de alto fijo, se montaban unas encima de otras
    const gk = G.stats.keys || {};
    const loot = ic('ryo') + fmt(G.stats.ryo) + SS.KEYS.filter((K) => gk[K.id] > 0).map((K) => ' <span class="lk">' + ic('k_' + K.id) + gk[K.id] + '</span>').join(''), lootEl = hudQ('#hud-loot');
    if (lootEl._v !== loot) { lootEl._v = loot; lootEl.innerHTML = loot; } // (solo si ha cambiado)
    // (con el Nexo Dimensional, 11-12-2026: también las de la reserva, cuántas caben y las que acaban de entrar: nxNew,
    // ver UI.nexoJoined)
    const sps = G.spIds(), sig = P.owned.map((a) => a.id + a.lvl).join() + '|' + P.nexos.map((X) => X.cap + ':' + X.t.map((a) => a.id).join('.')).join('/') + '|' + P.nxA + '|' + (P.suelta ? P.suelta.id : '') + '|' + P.nexo + '|' + !!P.nxPend + '|' + nxNew.join() + '|' + Object.entries(P.passives).join() + '|' + sps.join() + '|' + P.slots;
    if (sig !== slotSig) {
      slotSig = sig;
      // abajo en el centro: la habilidad especial (si se lleva; a la izquierda, con el borde y el brillo de su color y un
      // poco apartada) y la build de ataques, sus SS.MAX_SLOTS huecos (4), los que aún están libres apenas marcados. Las
      // técnicas en su nivel máximo (el 5; desde el 28-11-2026), con un trazo blanco alrededor (.hs.max)
      // (con el Segundo y el Tercer objeto, 10-12-2026, hasta tres huecos de especiales, uno al lado de otro, los libres
      // apenas marcados, con la mochila apagada: --nsp, cuántos, para que en el móvil quepan todos; el último, apartado
      // de las técnicas: .last. Con un solo hueco, como siempre: solo si lo lleva)
      // Nexo Dimensional (11-12-2026, a petición: «cuando juntes dos, tres, cuatro habilidades, que se metan dentro de un
      // cuadro para que ocupen menos espacio y así sepas que están juntas»; «al principio de la partida no debe haber
      // ningún recuadro indicando el Nexo»; y luego «olvídate el término reserva, que salgan todas las habilidades, y las
      // que se junten que salgan en un cuadro dividido en parcelas de 1/4»): al empezar, solo las técnicas, como
      // siempre. Desde el primer Fragmento de Nexo, cada Nexo es un cuadro morado partido en 4 (.nx-q; una técnica en
      // cada cuarto, con su nivel; los huecos libres, apenas marcados, .fr, y los que aún no tiene, casi invisibles, .lk),
      // con su nivel encima («Nexo II»; con varios, su número). El activo, encendido (.on); los otros, apagados: se tocan
      // para cambiar a ese Nexo (nexoTap → G.nexoSwitch; 11-12-2026, a petición: «podrás ir cambiando de Nexos»). Las
      // técnicas de un Nexo no se cambian. Detrás, todas las demás técnicas que tiene, del mismo tamaño y en el orden en
      // que las consiguió (.nx-all): si no usa ningún Nexo, la que usa, encendida (.nx-su), y las otras, apagadas: se
      // tocan para usarlas (.nx-tap; nexoTap → G.nexoSwap). Un Nexo o una técnica de fuera, nunca juntos (11-12-2026, a
      // petición: «no se podrán usar juntas habilidades que estén dentro del Nexo y fuera de este»). Cada cosa, con su
      // tecla, 1 a 9 y 0, en una esquina (.nx-key; 11-12-2026, a petición: «elegir la habilidad que tú quieras pulsando
      // los números 1, 2, 3…»: G.onKey; en el orden de G.nexoItems; no en pantallas táctiles, ver css)
      const nsp = (P.slots || 1) > 1 ? P.slots : sps.length, others = G.nexoFree(), tap = G.nexoCanSwap && G.nexoCanSwap(), many = P.nexos.length > 1, nN = P.nexos.length;
      const key = (i) => (i < 10 ? `<span class="nx-key">${(i + 1) % 10}</span>` : '');
      const lvMax = (a) => a.lvl >= (SS.isTecPasiva && SS.isTecPasiva(a.id) ? SS.TEC_PASIVA_MAX : SS.JUTSU_MAX_LVL);
      const quad = (X, i) => {
        const on = i === P.nxA, L = SS.nexoNivel(X.cap), roman = L.name.split(' ').pop();
        return `<div class="nx-q${on ? ' on' : tap ? ' nx-tap' : ''}" data-nxi="${i}" style="--nx:${SS.NEXO.color}" title="${X.t.map((a) => SS.JUTSU[a.id].name).join(' · ')}">${key(i)}<div class="nx-tab">${many ? `<i class="nx-num">${i + 1}</i>` : ic('i_nexo')}<span>${on || !many ? L.name : roman}</span></div>`
          + X.t.map((a) => `<i class="${lvMax(a) ? 'max' : ''}${nxNew.includes(a.id) ? ' nx-unlock' : ''}">${SS.Icons.img('j_' + a.id, 2)}<b>${a.lvl}</b></i>`).join('')
          + Array.from({ length: Math.max(0, X.cap - X.t.length) }, () => '<i class="fr"></i>').join('') + Array.from({ length: Math.max(0, SS.MAX_SLOTS - X.cap) }, () => '<i class="lk"></i>').join('') + '</div>';
      };
      // (las técnicas pasivas, con su nivel, como las demás: sus cargas van arriba a la izquierda)
      const tech = (a, cls, i) => `<div class="hs nx-t ${cls}${lvMax(a) ? ' max' : ''}${nxNew.includes(a.id) ? ' nx-unlock' : ''}" data-nx="${a.id}" title="${SS.JUTSU[a.id].name}">${key(i)}${SS.Icons.img('j_' + a.id, 2)}<b>${a.lvl}</b></div>`;
      const bb = $('#hud-build'); bb.classList.toggle('has-spec', nsp > 0); bb.style.setProperty('--nsp', nsp);
      bb.innerHTML = Array.from({ length: nsp }, (_, i) => { const k = sps[i], X = k && SS.SPECIALS[k], last = i === nsp - 1 ? ' last' : ''; return X ? `<div class="hs spec${last}" data-sp="${k}" style="--sc:${X.color}" title="${X.name}">${SS.Icons.img('s_' + k, 2)}${SS.spCdKey(X) ? '<i class="cdm"></i><b class="cds"></b>' : ''}</div>` : `<div class="hs spec free${last}" title="Hueco libre">${SS.Icons.img('i_objeto', 2)}</div>`; }).join('')
        + P.nexos.map(quad).join('')
        + (others.length ? `<div class="nx-all">${others.map((a, j) => tech(a, P.attacks.includes(a) ? 'nx-su' : 'nx-off' + (tap ? ' nx-tap' : ''), nN + j)).join('')}</div>` : '');
      nxRes = bb; nxRes._cd = null; bb.classList.remove('nx-cd');
      // (la primera vez en la partida que tiene otra técnica que puede usar, lo dice; y la primera vez que tiene otro
      // Nexo, que puede cambiar a él)
      if (tap && many && !nxTold2) { nxTold2 = nxTold = true; nxHint('Toca otro Nexo en la barra para usarlo'); }
      else if (tap && others.length > 1 && !nxTold) { nxTold = true; nxHint('Toca una técnica para usarla'); }
      specCd = $$('.hs.spec[data-sp]', bb).map((el) => { const X = SS.SPECIALS[el.dataset.sp], k = SS.spCdKey(X); return k ? { k, cd: X[k].cd, el, m: $('.cdm', el), s: $('.cds', el) } : null; }).filter(Boolean);
    }
    // Arriba a la izquierda, debajo de la vida: las técnicas pasivas que dan lo suyo (hasta el 11-12-2026, delante, también
    // las habilidades pasivas de subir de nivel con su nivel; a petición, «quita las mejoras que salen aquí, deja solo las
    // que te otorgan las pasivas»: siguen en la pausa. Y hasta el 21-11-2026, la habilidad especial) (11-12-2026, a petición: «en la zona de arriba a la izquierda donde
    // salen todas las mejoras… debe subir el icono de la habilidad del x1 al x5», y luego «cada 2 segundos sube un x1…
    // hasta x5, y con el nivel 4 de habilidad hasta x8»): las del Nexo y, fuera de él, las que aún tienen cargas (G.tecOn;
    // estas, apagadas: .off). Su icono con el borde y el brillo de su color y sus cargas, x1 a x8 (con todas las que
    // puede tener, SS.tecCap, el borde blanco: .max). Al ganar una carga, el icono da un salto con flechitas de mejora
    // de su color (.up, .tpu; tpSeen: las cargas que tenía cada una). Fuera del Nexo, una cortina oscura que gira hasta
    // perder la siguiente (.tpm, ver tpCd arriba). Se monta solo si algo cambia (tpSig: aparte de la barra de abajo,
    // porque las cargas cambian cada 2 s)
    const tps = P.owned.filter((a) => SS.isTecPasiva && SS.isTecPasiva(a.id) && G.tecOn(a));
    const tsig = tps.map((a) => a.id + a.lvl + ':' + a.stk + (P.attacks.includes(a) ? '' : 'r')).join();
    if (tsig !== tpSig) {
      tpSig = tsig;
      const seen = {};
      $('#hud-slots').innerHTML = tps.map((a) => {
          const T = SS.TEC_PASIVAS[a.id], up = a.stk > (tpSeen[a.id] || 0), off = !P.attacks.includes(a); seen[a.id] = a.stk;
          return `<div class="hs pas tp${a.stk >= SS.tecCap(a.lvl) ? ' max' : ''}${up ? ' up' : ''}${off ? ' off' : ''}" data-tp="${a.id}" style="--tc:${T.color}" title="${T.name} · ${T.fmt(T.at(a.lvl))}">${SS.Icons.img('j_' + a.id, 2)}<i class="tpm"></i>${up ? '<i class="tpu"></i>' : ''}<b>x${a.stk}</b></div>`;
        }).join('');
      tpSeen = seen;
      tpCd = tps.map((a) => { const el = $('#hud-slots .hs.tp[data-tp="' + a.id + '"]'); return el ? { a, el, m: $('.tpm', el) } : null; }).filter(Boolean);
    }
  };
  UI.banner = (text, color, dur = 1.6, big) => { const b = $('#banner'); b.textContent = text; b.style.color = color || '#fff'; b.style.setProperty('--dur', dur + 's'); b.classList.remove('show', 'big'); void b.offsetWidth; b.classList.add('show'); if (big) b.classList.add('big'); };
  UI.bossIntro = () => {};
  // e.final: el jefe final, sin vida que quitarle: barra llena con otro color (.inv)
  UI.bossBar = (e) => {
    const bb = $('#bossbar'); if (!e) { bb.classList.add('hidden'); return; }
    bb.classList.remove('hidden'); bb.classList.toggle('inv', !!e.final);
    // (los jefes del mapa no dan habilidad especial: de su título, solo la primera parte, sin «derrótalo para ganar…»)
    // (junto al nombre, sus tipos: tabla de tipos; el jefe final no tiene)
    $('.bname', bb).innerHTML = e.B.name + (e.tipos && e.tipos.length ? '<span class="bb-tp">' + tiposHtml(e.tipos, 'xs') + '</span>' : '') + '<small>' + (e.rift || e.final ? e.B.title : String(e.B.title || '').split(' · ')[0]) + '</small>';
    if (e.final) { const f = $('.fill', bb); f.style.width = '100%'; f._width = '100%'; } // (_width: lo último escrito, ver hudSet)
    // Los jefes de las grietas (13-12-2026, js/jefes-grieta.js): la barra partida en tres tramos, uno por fase (.fases),
    // del color de su tipo, con la fase en la que va bajo el nombre; mientras cambia de fase, invulnerable (.escudo). Se
    // vuelve a llamar al empezar y al acabar cada transición
    const J = e.rift ? e.gj : null, bar = $('.bbar', bb); // (los de la búsqueda de las bolas también llevan gj, sin fases)
    bb.classList.toggle('fases', !!J); bb.classList.toggle('escudo', !!(J && e.inv));
    let segs = $('.bb-segs', bar);
    if (J && !segs) { segs = document.createElement('div'); segs.className = 'bb-segs'; bar.appendChild(segs); }
    if (segs) {
      segs.textContent = ''; const F = SS.JEFES_GRIETA.fases;
      if (J) for (let i = 1; i < F; i++) { const m = document.createElement('i'); m.style.left = ((i * 100) / F).toFixed(3) + '%'; segs.appendChild(m); }
    }
    if (J) {
      bb.style.setProperty('--bbc', J.pal.vivo); bb.style.setProperty('--bbl', J.pal.claro);
      const f = document.createElement('span'); f.className = 'bb-fase';
      f.textContent = e.inv ? 'Cambiando de fase' : `Fase ${J.fase} de ${SS.JEFES_GRIETA.fases}`;
      $('.bname', bb).insertBefore(f, $('.bname small', bb));
    }
  };
  // Aviso con el nombre del terreno al llegar a él (al empezar, cada 5 minutos, al minuto 30 y en las grietas)
  UI.terrainPop = (name, sub, color) => {
    const p = $('#terrain-pop'); if (!p) return;
    $('b', p).textContent = name; $('small', p).textContent = sub; p.style.setProperty('--tp', color || '#ffd84a');
    p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
  };
  // Al entrar en una grieta: el nombre de su jefe (B, de SS.BOSSES) en grande, con su color, y encima, la grieta. Sin
  // jefe, el aviso del terreno (el Coliseo Final, SS.RIFT_TERRAIN) con el nombre de la grieta
  // (A: la arena legendaria de su tipo, SS.RIFT_ARENAS, desde el 18-12-2026: encima, su nombre en vez de «Grieta Dimensional»)
  UI.riftIntro = (def, B, A) => {
    const p = $('#boss-pop');
    if (!p || !B) { if (SS.RIFT_TERRAIN.name) UI.terrainPop(A ? A.name : SS.RIFT_TERRAIN.name, def.name, A ? A.color : def.color); return; }
    $('small', p).textContent = A ? A.name : def.name; $('b', p).textContent = B.name; // (encima, «Grieta Dimensional» o el nombre de su arena)
    // (si aún seguía el del jefe final o el de las siete bolas, sin su línea de abajo ni su estilo: también lo usan los
    // guardianes dimensionales de la búsqueda de las bolas)
    clearTimeout(UI.finalIntro && UI.finalIntro.t); const em = $('em', p); if (em) em.remove();
    p.style.setProperty('--bp', B.color || def.color || '#ff7a1a');
    const tp = $('#terrain-pop'); if (tp) tp.classList.remove('show'); // (si aún se veía el del terreno, se va)
    p.classList.remove('show', 'final'); void p.offsetWidth; p.classList.add('show');
  };
  // La cinemática del jefe final (05-12-2026): mientras dura, el HUD (barras, reloj, técnicas, botones) se aparta
  // difuminándose; los avisos (terreno, nombre del jefe) siguen viéndose
  UI.cine = (on) => { const h = $('#hud'); if (h) h.classList.toggle('cine', !!on); };
  // Al acabar la cinemática, el nombre del jefe final en grande (B: SS.FINAL_BOSS), como el de los jefes de las grietas
  // pero en carmesí, más lento y con «Jefe final» encima y «Sobrevive todo lo que puedas» debajo
  // (sub: otra línea en lugar de esa; con la búsqueda de las bolas de dragón, desde el 13-12-2026, la de la búsqueda)
  UI.finalIntro = (B, sub) => {
    const p = $('#boss-pop'); if (!p || !B) return;
    $('small', p).textContent = 'Jefe final'; $('b', p).textContent = B.name;
    let em = $('em', p); if (!em) { em = document.createElement('em'); p.appendChild(em); }
    em.textContent = sub || 'Sobrevive todo lo que puedas';
    p.style.setProperty('--bp', '#ff2a5a');
    const tp = $('#terrain-pop'); if (tp) tp.classList.remove('show');
    p.classList.remove('show', 'final'); void p.offsetWidth; p.classList.add('show', 'final');
    // (al acabar su animación, el aviso vuelve a ser el de las grietas: sin esa línea ni el estilo del jefe final; se
    // quita también show, ya invisible: si no, al cambiar de animación volvía a salir con la de las grietas)
    clearTimeout(UI.finalIntro.t); UI.finalIntro.t = setTimeout(() => { p.classList.remove('show', 'final'); if (em.parentNode) em.remove(); }, 5200);
  };
  // ---- La búsqueda de las bolas de dragón (13-12-2026; js/bolas.js) ----
  // El marcador, arriba a la derecha debajo del botín, desde que empieza la búsqueda hasta el final de la partida: «Bolas
  // de dragón» y cuántas lleva (k/7) y las siete, de la de 1 estrella a la de 7: las conseguidas, iluminadas (.ok); la
  // que se está jugando ahora, apagada con un aro naranja que late (.juego); las que aún no se han intentado, oscuras; y
  // las perdidas, un hueco vacío (.perdida), para toda la partida. got: la que se acaba de conseguir (da un salto).
  // G null: se esconde
  UI.bolas = (G, got) => {
    const el = $('#hud-bolas'); if (!el) return;
    const Q = G && G.bq; el.classList.toggle('hidden', !Q); $('#hud') && $('#hud').classList.toggle('con-bolas', !!Q);
    if (!Q) { el.innerHTML = ''; return; }
    const k = SS.bolasN(Q.ok), lost = SS.bolasN(Q.lost);
    el.classList.toggle('todas', k === 7);
    el.innerHTML = `<div class="hb-t"><span>Bolas de dragón</span><b>${k}/7</b></div><div class="hb-r">`
      + [1, 2, 3, 4, 5, 6, 7].map((n) => { const st = Q.est[n]; return `<i class="hb-b ${st}${got === n ? ' got' : ''}" title="${SS.bolaName(n)}">${st === 'perdida' ? '' : `<img src="${SS.bolaImg(n)}" alt="" draggable="false">`}<em>${n}</em></i>`; }).join('')
      + `</div>${lost ? `<div class="hb-x">${lost === 1 ? '1 perdida' : lost + ' perdidas'}</div>` : ''}`;
  };
  // El aviso al conseguir una bola (ok) o al escaparse (se acabó su tiempo): la bola en grande, su nombre y cuántas lleva
  UI.bolaPop = (n, ok, G) => {
    const p = $('#bola-pop'); if (!p) return;
    const k = G && G.bq ? SS.bolasN(G.bq.ok) : 0;
    p.className = ok ? 'ok' : 'mal';
    // (desde el 13-12-2026 por la tarde, una bola fallada ya no se pierde: vuelve a esconderse)
    p.innerHTML = `<img src="${SS.bolaImg(n)}" alt="" draggable="false"><div><b>${ok ? '¡' + SS.bolaName(n) + '!' : SS.bolaName(n) + ' se escapa'}</b><small>${ok ? 'Bolas de dragón: ' + k + '/7' : 'Saldrá en otra oportunidad'}</small></div>`;
    void p.offsetWidth; p.classList.add('show');
  };
  // Al reunir las siete: el aviso grande, en dorado, como el del jefe final
  UI.reunionPop = () => {
    const p = $('#boss-pop'); if (!p) return;
    $('small', p).textContent = 'Las siete bolas de dragón'; $('b', p).textContent = '¡Búsqueda completada!';
    let em = $('em', p); if (!em) { em = document.createElement('em'); p.appendChild(em); }
    em.textContent = 'Shenlong despierta de verdad · Sobrevive todo lo que puedas';
    p.style.setProperty('--bp', '#ffb02a');
    const tp = $('#terrain-pop'); if (tp) tp.classList.remove('show');
    p.classList.remove('show', 'final'); void p.offsetWidth; p.classList.add('show', 'final');
    clearTimeout(UI.finalIntro.t); UI.finalIntro.t = setTimeout(() => { p.classList.remove('show', 'final'); if (em.parentNode) em.remove(); }, 5200);
  };
  // El destello blanco de un cambio de etapa (17-12-2026; cambioFase en js/game.js): toda la pantalla, también el HUD
  // (todo lo que va antes de #destello en la página; el nombre de la etapa, encima), blanca y apagándose. suave: con «Menos
  // sacudidas y destellos», un velo blanco que sube y baja despacio, sin fogonazo
  UI.destello = (suave) => {
    const d = $('#destello'); if (!d) return;
    d.classList.remove('show', 'suave'); void d.offsetWidth; d.classList.add('show'); if (suave) d.classList.add('suave');
  };
  // Al cambiar de etapa (17-12-2026; cambioFase en js/game.js), con el destello blanco: su nombre en grande, en el centro
  // (fase: la línea de encima, «Fase 2»; name: «Búsqueda de las bolas de dragón»; color: el de sus rayas y su brillo). Lo
  // que se estaba viendo en medio (el aviso de las siete bolas, el del terreno) se va
  UI.fasePop = (fase, name, color) => {
    const p = $('#fase-pop'); if (!p) return;
    $('small', p).textContent = fase; $('b', p).textContent = name; p.style.setProperty('--fp', color || '#ffa21a');
    const bp = $('#boss-pop');
    if (bp) { clearTimeout(UI.finalIntro.t); bp.classList.remove('show', 'final'); const em = $('em', bp); if (em) em.remove(); }
    const tp = $('#terrain-pop'); if (tp) tp.classList.remove('show');
    p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
  };
  // las bolas de una partida terminada (bq: result.bolas o la de un récord, { ok, lost }), en fila: las conseguidas
  // iluminadas y el resto, apagadas (las perdidas, más). Para los resultados y los Récords
  const bolasFila = (bq, cls) => bq ? `<span class="bolas-fila ${cls || ''}" title="Bolas de dragón: ${SS.bolasN(bq.ok)}/7">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<img class="${(bq.ok >> (n - 1)) & 1 ? 'ok' : (bq.lost >> (n - 1)) & 1 ? 'perdida' : ''}" src="${SS.bolaImg(n)}" alt="" draggable="false">`).join('')}</span>` : '';
  UI.bolasFila = bolasFila;
  // Llave ganada en partida (la única, al llegar al minuto 30): su dibujo y «+1 Llave única» a la derecha, como salía
  // cada ticket hasta el 01-12-2026. El HUD lleva desde entonces la llave junto a los ShuriKoins (#hud-loot .lk)
  // (n: cuántas; varias, las del premio del Desafío semanal, 10-12-2026: «+10 Llaves legendarias»)
  UI.keyFlash = (k, n = 1) => {
    const K = SS.KEY[k]; if (!K) return;
    const f = $('#key-flash'); f.style.setProperty('--kc', K.color);
    f.innerHTML = `<img src="assets/tienda/llaves/${k}.png" alt="" draggable="false"><span>+${n} <span>${n > 1 ? KEY_PL[k] : K.name}</span></span>`;
    f.classList.remove('show'); void f.offsetWidth; f.classList.add('show');
  };
  // (desde el 04-12-2026, a petición, todas las de la partida, subir de nivel, habilidad especial, pausa y resultados, se
  // abren con la misma animación que las del menú, winPop; solo al abrirse: al rebarajar, que redibuja la de subir de
  // nivel abierta, no se repite)
  // (17-12-2026, Sergio, en la revisión del móvil: destello al cerrarse una y abrirse otra justo después, como la habilidad
  // especial y luego subir de nivel, o el Nexo y la habilidad especial de una grieta. Se cerraba, la partida se veía un
  // instante sin oscurecer y el fondo volvía a aparecer desde transparente. Ahora closeModal vacía la ventana pero el
  // fondo oscuro se queda dos fotogramas más: si en ese tiempo se abre otra, el fondo sigue igual y solo el recuadro
  // nuevo aparece con su animación. modalOn: si hay una ventana de verdad, no solo ese fondo que espera)
  let modalHide = 0;
  const modalOn = () => { const m = $('#modal'); return !m.classList.contains('hidden') && !!m.firstElementChild; };
  function modal(html) {
    const m = $('#modal'), was = !m.classList.contains('hidden'), vacia = was && !m.firstElementChild;
    cancelAnimationFrame(modalHide); modalHide = 0;
    m.innerHTML = html; m.classList.remove('hidden');
    if (!was) winPop(m, m.firstElementChild);
    else if (vacia && m.firstElementChild && m.firstElementChild.classList.contains('panel')) winPopIn(m.firstElementChild);
    return m;
  }
  function closeModal() {
    skTipHide(); const m = $('#modal'); m.innerHTML = '';
    cancelAnimationFrame(modalHide);
    modalHide = requestAnimationFrame(() => { modalHide = requestAnimationFrame(() => { modalHide = 0; if (!m.firstElementChild) m.classList.add('hidden'); }); });
  }
  // Mando en las ventanas de la partida (subir de nivel, habilidad especial, pausa y resultados; 30-11-2026): la cruceta o
  // el joystick mueven el foco (.pad-focus) a la carta o el botón más cercano en esa dirección (en un deslizador de
  // volumen, izquierda y derecha lo mueven), A lo pulsa y B o Start, en la pausa, sigue jugando. Lo llama la partida en
  // cada fotograma (padTick en js/game.js); devuelve si había una ventana abierta (entonces el mando no hace nada más)
  let padFocus = null;
  const setPadFocus = (el) => { if (padFocus) padFocus.classList.remove('pad-focus'); padFocus = el; if (el) { el.classList.add('pad-focus'); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); } };
  UI.padModal = (G, ps) => {
    const m = $('#modal');
    if (!m || m.classList.contains('hidden') || !m.firstElementChild) { if (padFocus) setPadFocus(null); return false; }
    const items = [...m.querySelectorAll('.lvc, button:not([disabled]), input[type=range]')].filter((el) => el.getClientRects().length && (!el.classList.contains('lvc') || el.onclick)); // (las cartas, solo las que se eligen)
    if (!items.length) return true;
    // (al abrirse, la primera carta o, en la pausa, «Continuar»)
    if (!padFocus || !items.includes(padFocus)) setPadFocus(items.find((x) => x.classList.contains('lvc')) || items.find((x) => x.id === 'p-go') || items[0]);
    const range = padFocus.matches('input[type=range]');
    if (ps.nav && range && (ps.nav === 'left' || ps.nav === 'right')) {
      padFocus.value = Math.max(0, Math.min(1, +padFocus.value + (ps.nav === 'right' ? 0.05 : -0.05))); padFocus.dispatchEvent(new Event('input'));
    } else if (ps.nav) {
      const r = padFocus.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const D = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[ps.nav];
      let best = null, bd = Infinity;
      for (const el of items) {
        if (el === padFocus) continue;
        const q = el.getBoundingClientRect(), dx = q.left + q.width / 2 - cx, dy = q.top + q.height / 2 - cy;
        const along = dx * D[0] + dy * D[1]; if (along <= 4) continue;
        const d = along + Math.abs(dx * D[1] + dy * D[0]) * 2.5; // (lo que se desvía de la dirección cuenta más)
        if (d < bd) { bd = d; best = el; }
      }
      if (best) setPadFocus(best);
    }
    if (ps.pressed.has('a') && !range) { const el = padFocus; setPadFocus(null); el.click(); }
    else if ((ps.pressed.has('b') || ps.pressed.has('start')) && ($('#pause-box', m) || $('#quit-box', m))) UI.togglePause(G);
    return true;
  };
  // Una opción de la subida de nivel, en una fila (desde el 30-11-2026; antes, cartas en columnas): a la izquierda, su
  // icono en un recuadro; a la derecha, arriba, su nombre con sus etiquetas (NUEVA o el nivel al que sube, y si es activa
  // o pasiva y de qué tipo) y, al final de esa línea, su nivel en rayitas o barra; debajo, lo que hace. cat: su
  // categoría (desde el 02-12-2026 cada una de un color, para distinguirlas de un vistazo; ver .lvo.cat-* en
  // css/style.css): 'pas', las pasivas; las técnicas, el id de su perfil de ataque (recto, linea, circulo, estallido,
  // meteoritos, teledirigido, invocacion, trampa, orbital, desplegable, barrido, frontal, teletransporte, zona); el ramen y los
  // ShuriKoins, ninguna
  // (col: el color de su categoría, si no lo pone el CSS: las técnicas pasivas, cada una del suyo)
  const lvOpt = (i, icon, name, tags, desc, lv = '', cat = '', col = '') =>
    `<div class="panel lvc lvo${cat ? ' cat-' + cat : ''}" data-i="${i}"${col ? ` style="--cat:${col}"` : ''}><div class="lvo-ic">${icon}</div><div class="lvo-b"><div class="lvo-h"><span class="n">${name}</span>${tags}${lv}</div><p>${desc}</p></div></div>`;
  const lvTag = (cls, html) => `<span class="lvt${cls ? ' ' + cls : ''}">${html}</span>`;
  // NUEVA, o el nivel al que sube («Nv 4 → MÁX» si es el último). («Nueva», en mayúsculas por CSS: escrita «NUEVA» no se
  // traducía, el extractor la toma por una constante del código)
  const lvStep = (l, top) => l ? lvTag('lv', 'Nv ' + l + ' → ' + (top ? '<b class="yellow">MÁX</b>' : l + 1)) : lvTag('new', 'Nueva');
  const lvPips = (n, on) => `<div class="pips">${Array.from({ length: n }, (_, k) => `<i class="${k < on ? 'on' : ''}"></i>`).join('')}</div>`;
  function cardHtml(c, G, i) {
    // (el ramen, desde el 17-12-2026 una carta de siempre, sin límite: SS.RAMEN_CARTA)
    if (c.kind === 'ramen') return lvOpt(i, ic('ramen'), 'Ramen Ichiraku', lvTag('', 'Cura ' + Math.round(SS.RAMEN_CARTA.v * 100) + '%'), 'Recupera el ' + Math.round(SS.RAMEN_CARTA.v * 100) + '% de tu vida máxima. Un cuenco de ramen de cerdo. ¡Dattebayo!');
    // la Bolsa de ShuriKoins (SS.BOLSA, 14-12-2026: una carta más, con el dibujo del usuario; hasta entonces, la carta
    // `ryo`, +50, solo cuando ya no quedaba ninguna mejora)
    if (c.kind === 'bolsa') return lvOpt(i, ic('i_bolsa'), 'Bolsa de ShuriKoins', lvTag('', '+' + SS.BOLSA.v + ' ShuriKoins'), 'Una bolsa llena de ShuriKoins: se suman a los que ganas en la partida, para gastar en la aldea.');
    if (c.kind === 'pnew' || c.kind === 'pup') {
      const p = SS.PASSIVES[c.id], l = G.P.passives[c.id] || 0, mx = p.max || 5, top = l + 1 >= mx;
      // su nivel: rayitas si sube hasta 10 veces; barra con «13/40» si son más; sin límite (Vitalidad y Regeneración,
      // desde el 17-12-2026), solo el nivel y «Sin límite»
      const lv = !isFinite(mx) ? `<div class="lvbar inf"><b>Sin límite</b></div>` : mx <= 10 ? lvPips(mx, l + 1)
        : `<div class="lvbar"><span><i style="width:${((l + 1) / mx) * 100}%"></i></span><b>${l + 1}/${mx}</b></div>`;
      // habilidad pasiva: «Pasiva · <mecánica>» (solo «Pasiva» si se llama igual que su mecánica, como Potencia)
      const kind = lvTag('k-pas', '<b>Pasiva</b>' + (p.tag && p.tag !== p.name ? ' · ' + p.tag : ''));
      return lvOpt(i, ic('p_' + c.id), p.name, lvStep(l, top) + kind, p.text ? p.text(l + 1) : p.desc, lv, 'pas');
    }
    const J = SS.JUTSU[c.id], a = G.P.owned.find((x) => x.id === c.id), l = a ? a.lvl : 0;
    // (Nexo Dimensional, 11-12-2026: si la que mejora está en la reserva, o si la nueva irá a la reserva porque no le
    // queda ningún hueco libre, lo dice: «En reserva», «A la reserva»)
    // (con varios Nexos, 11-12-2026: las de un Nexo que no es el activo, «En otro Nexo»)
    const nx = !SS.NEXO ? '' : a ? (G.P.attacks.includes(a) ? '' : lvTag('k-res', G.nexoIn_(a) ? 'En otro Nexo' : 'Sin usar')) : !G.nexoRoom() ? lvTag('k-res', 'Quedará sin usar') : '';
    // técnica pasiva (11-12-2026: Impulso, Robustez…): «Técnica pasiva · <lo que mejora>» y su categoría, Pasiva (sin
    // tipo); ocupa un hueco de la build, como las técnicas. Su carta, de su color (--cat)
    if (J.pasiva) return lvOpt(i, ic('j_' + c.id), J.name, lvStep(l, l + 1 >= (SS.TEC_PASIVA_MAX || 5)) + lvTag('k-tpas', '<b>Técnica pasiva</b>' + (J.el ? ' · ' + J.el : '')) + catHtml('pasiva') + nx, J.t[l], lvPips(SS.TEC_PASIVA_MAX || 5, l + 1), 'tpas', J.color);
    // habilidad activa (técnica): «Activa · <tipo>» (el `tag` de su perfil de ataque: Proyectil, Línea…), la etiqueta de
    // su tipo de la tabla de tipos (Fuego, Viento…) y la de su categoría (Física o Mágica: 11-12-2026)
    const kind = lvTag('k-act', '<b>Activa</b>' + (J.el ? ' · ' + J.el : ''));
    return lvOpt(i, ic('j_' + c.id), J.name, lvStep(l) + kind + tiposHtml(jTipos(J)) + catHtml(G.catDe ? G.catDe(J) : jCat(J)) + nx, J.t[l], lvPips(5, l + 1), J.prof);
  }
  // (la siguiente subida de nivel seguida, con la ventana ya abierta: Game.levelUp la pone en la misma, sin cerrarla. Al
  // elegir, la ventana se cierra solo si cb no ha puesto otra cosa en ella; y la nueva no aparece desde transparente
  // (como al abrirse, winPop) sino con un pequeño latido del recuadro, para que se note que es otro nivel)
  UI.levelUp = (G, choices, cb) => {
    const seguida = !!$('#modal .lvbox');
    // (el título, el nivel de esta subida: con varias en cola, P.lvl ya es el último; G.queue, las que quedan detrás. Con
    // «Elige una mejora», en .lv-h: en un móvil tumbado, los dos en una línea; ver css/pixelglass.css, 17-12-2026)
    const render = (ch) => {
      const m = modal(`<div class="panel mbox lvbox"><div class="lv-h"><h2>¡Subes al nivel ${G.P.lvl - (G.queue || 0)}!</h2><div class="muted">Elige una mejora</div></div><div class="lvcards lvup">${ch.map((c, i) => cardHtml(c, G, i)).join('')}</div>${G.P.rerolls > 0 ? `<button class="btn ghost small" id="lv-rr" title="Tecla R">Rebarajar (${G.P.rerolls})</button>` : ''}</div>`);
      let hecho = false;
      const pick = (i) => {
        if (hecho) return; hecho = true; // (un doble toque no elige dos veces)
        document.removeEventListener('keydown', key); skTipHide();
        const box = m.firstElementChild; cb(ch[i]);
        if (m.firstElementChild === box) closeModal();
      };
      // (la tecla que elige una carta queda usada, preventDefault: si no, al cerrarse la ventana la misma pulsación llegaba
      // después a la partida, Game.onKey, y también cambiaba al Nexo o la técnica de ese número de la barra de abajo;
      // arreglado el 14-12-2026, a petición de Sergio)
      // (y la R rebaraja, como «Rebarajar»: 18-12-2026, Sergio: «añadir que con la r se puede rebarajar»)
      const key = (e) => {
        const n = +e.key; if (n >= 1 && n <= ch.length) { e.preventDefault(); pick(n - 1); return; }
        if ((e.key === 'r' || e.key === 'R') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { const b = $('#lv-rr', m); if (b) { e.preventDefault(); click(); b.onclick(); } }
      };
      document.addEventListener('keydown', key);
      $$('.lvc', m).forEach((c) => (c.onclick = () => { click(); pick(+c.dataset.i); }));
      const rr = $('#lv-rr', m); if (rr) rr.onclick = () => { if (hecho) return; hecho = true; G.P.rerolls--; document.removeEventListener('keydown', key); render(G.choices()); };
    };
    render(choices);
    const box = $('#modal .lvbox');
    if (seguida && box && box.animate) box.animate([{ transform: 'scale(.97)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
  };
  // (UI.relicChoice, la ventana para elegir una reliquia al ganar una grieta, se quitó el 21-11-2026 con las reliquias:
  // está en _retirado/reliquias-dimensionales/)
  // Habilidad especial de un jefe derrotado (Game.grantSpecial; SS.SPECIALS; desde el 12-12-2026, también la que se
  // recoge del suelo, de un cofre o un jefe del mapa: SPECIAL_DROP en js/game.js). cur: las que puedes cambiar por ella (las
  // que llevas). Sin ninguna (cur vacío), la que te llevas, ya puesta. Con una, la tuya y la nueva: cb(0) si la cambias,
  // cb(-1) si te quedas con la tuya. 1 / 2 o Intro también eligen (Intro: la de la izquierda del todo, quedarse o
  // continuar). Con varias (los huecos del Segundo y el Tercer objeto del Entrenamiento, 10-12-2026, llenos), la nueva arriba y las tuyas
  // debajo, cada una con su botón para cambiarla por la nueva (también al tocarla): cb(i), la que dejas (cur[i]); o
  // «Quedarme con las mías», cb(-1). Teclas: 1, quedarte; 2, 3, 4, cambiar la primera, la segunda o la tercera
  UI.specialGain = (G, id, cur, cb) => {
    G.paused = true;
    cur = Array.isArray(cur) ? cur : cur ? [cur] : [];
    // (con su clase: «Reliquia», la Arena Protectora de Gaara; 10-12-2026; desde el 16-12-2026, todas «Reliquia»)
    const card = (k, tag, i) => { const X = SS.SPECIALS[k]; return `<div class="panel lvc spc" style="border-color:${X.color}"${i !== undefined ? ` data-i="${i}"` : ''}><div class="h">${ic('s_' + k)}<div><div class="n" style="color:${X.color}">${X.name}</div><div class="k">${tag} · ${SS.objKindTxt(k)}</div></div></div><p>${X.desc}</p>${i !== undefined ? `<button class="btn small sp-out" data-i="${i}">Cambiarla</button>` : ''}</div>`; };
    const S = SS.SPECIALS[id], C = cur.length === 1 && SS.SPECIALS[cur[0]], slots = (G.P && G.P.slots) || 1, have = G.spIds ? G.spIds().length : 1;
    const m = modal(cur.length > 1
      ? `<div class="panel mbox sp-multi"><h2 style="color:${S.color}">Nueva habilidad especial</h2><div class="muted">Puedes llevar ${cur.length}. ¿Te quedas con las tuyas o cambias una por la nueva?</div><div class="sp-all"><div class="lvcards sp-new">${card(id, 'Nueva')}</div><div class="sp-mine-w"><div class="sp-mine-t">Las tuyas</div><div class="lvcards sp-mine">${cur.map((k, i) => card(k, 'La tuya', i)).join('')}</div></div></div><div class="row" style="justify-content:center"><button class="btn big" id="sp-keep">Quedarme con las mías</button></div></div>`
      : C
        ? `<div class="panel mbox sp-one"><h2 style="color:${S.color}">Nueva habilidad especial</h2><div class="muted">Solo puedes llevar una. ¿Te quedas con la tuya o la cambias?</div><div class="lvcards">${card(cur[0], 'La tuya')}${card(id, 'Nueva')}</div><div class="row" style="justify-content:center"><button class="btn" id="sp-keep">Quedarme con ${C.name}</button><button class="btn big" id="sp-swap">Cambiar por ${S.name}</button></div></div>`
        : `<div class="panel mbox sp-one"><h2 style="color:${S.color}">¡Habilidad especial!</h2><div class="muted">${slots > 1 ? `Su poder se queda contigo durante esta partida. Llevas ${have} de ${slots}: con todos los huecos llenos, cuando consigas otra podrás cambiar una por ella.` : 'Su poder se queda contigo durante esta partida. Solo puedes llevar una: cuando consigas otra, podrás cambiarla por ella.'}</div><div class="lvcards">${card(id, 'Habilidad especial')}</div><div class="row" style="justify-content:center"><button class="btn big" id="sp-ok">¡Genial!</button></div></div>`);
    SS.Audio.sfx('epic');
    const done = (i) => { document.removeEventListener('keydown', key); closeModal(); G.paused = false; click(); cb(i); };
    // (las teclas que usa quedan usadas, preventDefault, para que no lleguen después a la partida: ver UI.levelUp)
    const key = (e) => {
      const n = +e.key;
      if (cur.length && n === 1) { e.preventDefault(); done(-1); }
      else if (cur.length && n >= 2 && n <= cur.length + 1) { e.preventDefault(); done(n - 2); }
      else if (e.key === 'Enter') { e.preventDefault(); done(-1); }
    };
    document.addEventListener('keydown', key);
    if (cur.length > 1) { $('#sp-keep', m).onclick = () => done(-1); for (const c of $$('.sp-mine .lvc', m)) c.onclick = () => done(+c.dataset.i); }
    else if (C) { $('#sp-keep', m).onclick = () => done(-1); $('#sp-swap', m).onclick = () => done(0); }
    else $('#sp-ok', m).onclick = () => done(-1);
  };
  // El Deseo de Shenlong (18-12-2026, a petición; Game.bqDeseo en js/bolas.js): al reunir las siete bolas de dragón,
  // antes de la etapa 3, uno de los deseos de SS.BUSQUEDA.deseo.ops (ops: los que se pueden pedir). Con las cartas de la
  // subida de nivel (lvOpt), del color del deseo; un toque o las teclas 1, 2, 3 eligen: cb(id)
  UI.deseo = (G, ops, cb) => {
    G.paused = true;
    const W = SS.BUSQUEDA.deseo, fp = $('#fase-pop'); if (fp) fp.classList.toggle('show', false); // (su nombre en grande ya se ha visto)
    const m = modal(`<div class="panel mbox lvbox deseo-box" style="--dc:${W.color}"><div class="lv-h"><h2>${W.name}</h2><div class="muted">Shenlong te concede un deseo: elige uno</div></div><div class="lvcards lvup">${ops.map((o, i) => lvOpt(i, ic(o.ic), o.name, lvTag('k-deseo', 'Deseo'), o.txt, '', 'deseo', W.color)).join('')}</div></div>`);
    SS.Audio.sfx('epic');
    let hecho = false;
    const pick = (i) => { if (hecho || !ops[i]) return; hecho = true; document.removeEventListener('keydown', key); closeModal(); G.paused = false; click(); cb(ops[i].id); };
    // (las teclas que usa quedan usadas, preventDefault, para que no lleguen después a la partida: ver UI.levelUp)
    const key = (e) => { const n = +e.key; if (n >= 1 && n <= ops.length) { e.preventDefault(); pick(n - 1); } };
    document.addEventListener('keydown', key);
    $$('.lvc', m).forEach((c) => (c.onclick = () => pick(+c.dataset.i)));
  };
  // Y, con el deseo «Una reliquia más», cuál (ids: todas las que no lleva, SS.SPECIALS): sus iconos en una cuadrícula
  // (con su nombre; la elegida, con el borde de su color) y, debajo, lo que hace la elegida y «Llevármela». cb(id).
  // Intro: la elegida
  UI.deseoReliquia = (G, ids, cb) => {
    G.paused = true;
    const W = SS.BUSQUEDA.deseo;
    const m = modal(`<div class="panel mbox dr-box" style="--dc:${W.color}"><div class="lv-h"><h2>${W.name}</h2><div class="muted">Elige tu reliquia: la llevarás hasta el final de la partida</div></div><div class="dr-grid">${ids.map((k, i) => { const X = SS.SPECIALS[k]; return `<button class="dr-t" data-i="${i}" style="--rc:${X.color}">${ic('s_' + k)}<span>${X.name}</span></button>`; }).join('')}</div><div class="dr-info"></div><div class="row" style="justify-content:center"><button class="btn big" id="dr-ok">Llevármela</button></div></div>`);
    SS.Audio.sfx('epic');
    let sel = 0, hecho = false;
    const show = (i) => {
      sel = i; const k = ids[i], X = SS.SPECIALS[k];
      $$('.dr-t', m).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
      $('.dr-info', m).innerHTML = `${ic('s_' + k)}<div><div class="n" style="color:${X.color}">${X.name}</div><p>${X.desc}</p></div>`;
    };
    const done = () => { if (hecho) return; hecho = true; document.removeEventListener('keydown', key); closeModal(); G.paused = false; click(); cb(ids[sel]); };
    const key = (e) => { if (e.key === 'Enter') { e.preventDefault(); done(); } };
    document.addEventListener('keydown', key);
    $$('.dr-t', m).forEach((b) => (b.onclick = () => { click(); show(+b.dataset.i); }));
    $('#dr-ok', m).onclick = done;
    show(0);
  };
  UI.togglePause = (G) => {
    if (modalOn()) {
      // (desde la pregunta de Abandonar, Esc o el botón de pausa vuelven a la pausa: ver quitAsk)
      if (G.paused && $('#quit-box')) { click(); pauseOpen(G, true); return; }
      if (G.paused && $('#pause-box')) { closeModal(); G.paused = false; }
      return;
    }
    G.paused = true;
    pauseOpen(G);
  };
  // arriba, dónde y cuánto llevas; debajo, las pestañas (Partida, Sonido, Controles, Accesibilidad: ver PZ_TABS) y su
  // contenido (#pz-body, de alto fijo, se desplaza si no cabe: renderSetTab); abajo, Continuar y Abandonar
  // (keep: al volver de la pregunta de Abandonar, en la misma pestaña)
  function pauseOpen(G, keep) {
    const P = G.P;
    if (!keep) pzTab = 'game';
    const m = modal(`<div class="panel mbox" id="pause-box"><h2>Pausa</h2><div class="muted">${G.inRift ? ((G.world.arenaTipo && SS.RIFT_ARENAS && SS.RIFT_ARENAS[G.world.arenaTipo]) || G.inRift.def).name : G.terrainDef.name} · ${clock(G.time)} · Nivel ${P.lvl}</div>
      <div class="set-tabs pz-tabs" id="pz-tabs">${PZ_TABS.map(([k, t, i]) => `<button class="atab ${k === pzTab ? 'on' : ''}" data-tab="${k}">${ic(i)}<span class="an">${t}</span></button>`).join('')}</div>
      <div class="pz-body" id="pz-body"></div>
      <div class="row pz-foot"><button class="btn big" id="p-go">Continuar</button><button class="btn red" id="p-quit">Abandonar</button></div></div>`);
    for (const b of $$('#pz-tabs .atab', m)) b.onclick = () => { if (pzTab === b.dataset.tab) return; click(); pzTab = b.dataset.tab; renderSetTab(); };
    renderSetTab();
    $('#p-go', m).onclick = () => { closeModal(); G.paused = false; };
    $('#p-quit', m).onclick = () => { click(); quitAsk(G); };
  }
  // Abandonar, con pregunta (17-12-2026, revisión de errores: un clic sin querer acababa la partida): en la misma ventana,
  // «¿Abandonar la partida?» con Seguir jugando (vuelve a la pausa, como Esc) y Abandonar
  function quitAsk(G) {
    const m = modal(`<div class="panel mbox quit-box" id="quit-box"><h2>¿Abandonar la partida?</h2><p>La partida se acaba aquí. Te llevas los ShuriKoins y las llaves que has conseguido, pero no cuenta como partida completada para las misiones.</p>${G.reto ? '<p class="muted t12">Es tu único intento del Desafío semanal de esta semana.</p>' : ''}
      <div class="row r-btns"><button class="btn" id="q-no">Seguir jugando</button><button class="btn red" id="q-yes">Abandonar</button></div></div>`);
    $('#q-no', m).onclick = () => { click(); pauseOpen(G, true); };
    $('#q-yes', m).onclick = () => { closeModal(); G.paused = false; G.abandono = true; G.P.hp = 0; G.endRun(); }; // (abandono: no cuenta como completada para las misiones)
  }
  // Lo conseguido en la partida al subir de nivel (14-12-2026, a petición: «en las estadísticas finales aparezcan así todas
  // las mejoras que hayas cogido al subir de nivel y que cuando le des pausa a la partida también aparezca»; luego,
  // «ponlo ordenado y más pequeño y en recuadritos», como los del daño de cada técnica de los resultados; y esa noche,
  // con el título «Habilidades pasivas» y solo lo de la partida, sin lo de antes): L, la lista de G.mejorasPartida
  // (js/game.js, ya ordenada), cada una en su recuadro (.jchip.mj) con su icono, su nombre y cuántas veces, «×N». Igual
  // en la pausa y en los resultados
  // (act: solo las técnicas de ataque, «Habilidades activas»; false, todo lo demás, «Habilidades pasivas»: SS.mejoraAct.
  // 14-12-2026, Sergio: «los ataques no deben salir en el apartado de habilidades pasivas sino en el de activas»)
  function mejorasHtml(L, act) {
    return (L || []).filter((x) => SS.mejoraAct(x.k) === !!act).map((x) => { const I = SS.mejoraInfo(x.k); return I ? `<div class="jchip mj">${ic(I.icon)}<span>${I.name}</span><b class="mj-n">×${x.n}</b></div>` : ''; }).join('');
  }
  // la pestaña «Partida» de la pausa: tus habilidades activas, pasivas y la especial (y desde el 09-12-2026, al final, la
  // habilidad pasiva del personaje: SS.PASIVAS)
  function pauseGameHtml(G) {
    const P = G.P, pv = SS.pasivaOf && SS.pasivaOf(P.charId), wv = SS.VOL && SS.VOL[P.will]; // (y su voluntad, 09-12-2026)
    const sps = G.spIds(); // (sus habilidades especiales: con el Segundo y el Tercer objeto, 10-12-2026, hasta tres)
    // (con el tipo de cada técnica: tabla de tipos; la tabla entera, en su pestaña. Y su categoría, Física o Mágica,
    // desde el 11-12-2026; las técnicas pasivas, aparte, debajo, aunque ocupen un hueco de la build como ellas)
    // (Desde el 14-12-2026, todas las que tienes, P.owned: primero las que usas ahora y detrás, más apagadas (.off), las
    // que no (fuera del Nexo o en la reserva). Hasta entonces, solo las que usabas: las demás conseguidas al subir de
    // nivel salían en «Habilidades pasivas», y a petición, «los ataques no deben salir en el apartado de habilidades
    // pasivas sino en el de activas»)
    const usa = (a) => P.attacks.includes(a), orden = (L) => L.filter(usa).concat(L.filter((a) => !usa(a))), mias = P.owned || P.attacks;
    const act = orden(mias.filter((a) => !SS.JUTSU[a.id].pasiva)), tpas = orden(mias.filter((a) => SS.JUTSU[a.id].pasiva));
    // (y debajo de las estadísticas, lo conseguido en la partida al subir de nivel: mejorasHtml, 14-12-2026. Desde esa
    // noche, a petición, con el título «Habilidades pasivas», y el apartado de antes con ese nombre, que enseñaba el nivel
    // de cada pasiva con lo del Entrenamiento, quitado: «este apartado quítalo y el de mejoras de la partida cámbiale el
    // nombre por habilidades pasivas, y que no salga nada que se tenga de antes de la partida»)
    // (Las técnicas, desde el 14-12-2026, a petición, ya no van ahí: las de ataque están en «Habilidades activas», con su
    // nivel, y las pasivas, en «Técnicas pasivas». En ese, las pasivas, el ramen y la bolsa)
    const ML = G.mejorasPartida(), mej = mejorasHtml(ML.filter((x) => !x.k.startsWith('j:')));
    return `<div class="pz-sum">${pauseStatsHtml(G)}<div class="pz-kind k-pas">Habilidades pasivas</div><div class="jlist">${mej || `<span class="muted">${ML.length ? 'Ninguna' : 'Sube de nivel para elegir tu primera mejora'}</span>`}</div><div class="pz-kind k-act">Habilidades activas</div><div class="jlist">${act.map((a) => `<div class="jchip${usa(a) ? '' : ' off'}">${ic('j_' + a.id)}${SS.JUTSU[a.id].name + ' Nv ' + a.lvl}${tiposHtml(jTipos(SS.JUTSU[a.id]), 'xs')}${catHtml(jCat(SS.JUTSU[a.id]), 'xs')}</div>`).join('') || '<span class="muted">Ninguna</span>'}</div>
      ${tpas.length ? `<div class="pz-kind k-tpas">Técnicas pasivas</div><div class="jlist">${tpas.map((a) => { const J = SS.JUTSU[a.id], T = J.pasiva; return `<div class="jchip pz-tpas${usa(a) ? '' : ' off'}" style="--cat:${J.color}">${ic('j_' + a.id)}<span>${J.name + ' Nv ' + a.lvl}</span><small>${T.fmt(T.at(a.lvl))} · x${a.stk || 0}</small></div>`; }).join('')}</div>` : ''}
      <div class="pz-kind k-spec">${sps.length > 1 ? 'Habilidades especiales' : 'Habilidad especial'}</div><div class="jlist">${sps.map((k) => `<div class="jchip pz-spec" data-tobj="${k}" tabindex="0">${ic('s_' + k)}${SS.SPECIALS[k].name}</div>`).join('') || '<span class="muted">Gana una grieta para conseguir una (a veces también la sueltan los jefes del mapa y los cofres malditos)</span>'}</div>
      ${pv ? `<div class="pz-kind k-own">Pasiva del personaje</div><div class="jlist"><div class="jchip pz-pas"><b>${pv.name}</b><span>${pasDesc(pv.desc)}</span></div></div>` : ''}
      ${wv ? `<div class="pz-kind k-own">Voluntad</div><div class="jlist"><div class="jchip pz-pas pz-will"><div class="cw-name"><b>${wv.name}</b></div><div class="cw-mods">${willModsHtml(wv)}</div></div></div>` : ''}</div>`;
  }
  // (Hasta el 11-12-2026, aquí, el bloque «Nexo Dimensional» de la pausa, pauseNexoHtml: el nivel del Nexo que usa,
  // sus fragmentos, cada Nexo con sus técnicas y las que no usa. A petición, «quita este cuadro, no hace falta esa
  // información»: el Nexo ya se ve en la barra de abajo)
  // Las estadísticas del personaje ahora, en la partida (11-12-2026, a petición: «añade las nuevas estadísticas … a las
  // estadísticas visibles durante las partidas»): las siete de su ficha (SS.STATS) con todo lo que llevas encima
  // (entrenamiento, rango, voluntad, pasivas, técnicas pasivas, habilidades especiales…: G.S, js/game.js → recalc). La
  // velocidad, en % de la de serie (S.spdK); el daño recibido, si algo lo cambia (Robustez, la Armadura, la Arena de Gaara…)
  function pauseStatsHtml(G) {
    const S = G.S; if (!S) return '';
    const pc = (v) => Math.round(v * 100) + '%';
    const v = { hp: fmt(S.hpMax), spd: pc(S.spdK || 1), atk: pc(S.atk || 0), matk: pc(S.matk || 0), armor: String(Math.round(S.armor)), regen: +S.regen.toFixed(2) + '/s', crit: pc(S.crit) };
    const L = SS.STATS.map((X) => `<div class="st-${X.id}"><small>${X.name}</small><b>${v[X.id]}</b></div>`);
    // (con la Armadura de la partida, S.red, desde el 17-12-2026: lo que deja pasar, por lo de lo demás)
    const din = (1 - (S.dmgIn || 0)) * (1 - (S.red || 0));
    if (din !== 1) L.push(`<div class="st-in"><small>Daño recibido</small><b>${pc(din)}</b></div>`);
    return `<div class="pz-kind k-own">Estadísticas</div><div class="pz-stats">${L.join('')}</div>`;
  }
  // (res.desafio: era el Desafío semanal, 10-12-2026: lo suyo arriba, con el premio, y en vez de «Jugar de nuevo», su
  // ranking: solo hay un intento)
  // Sus botones (13-12-2026, Sergio): «Jugar de nuevo» (o el ranking del desafío) a la izquierda y destacado, del color
  // de acento (.btn); «Volver al menú» a la derecha, de cristal gris (.btn.blue, que con el estilo de cristal es gris)
  function showResults(res, loadout) {
    const rec = Save.applyRun(res); // { record, prev, best, mae }: récord de tiempo de la cuenta (y la maestría ganada)
    // (la dificultad y la maestría, 10-12-2026: en Difícil y Pesadilla, su nombre junto al personaje; y los puntos de
    // maestría que ha ganado el personaje, con su barra y, si ha llegado a una recompensa, cuál)
    const RF = SS.difOf(res.dif), difTag = RF.mul !== 1 ? ` · <span class="res-dif" style="color:${SS.difTxt(RF)}">${RF.name} ${SS.difMulTxt(RF)}</span>` : '';
    const MA = rec.mae, maeHtml = MA ? `<div class="res-mae${MA.nuevas.length ? ' new' : ''}">${ic('i_maestria')}<div class="rm-t"><span>Maestría de ${SS.CHARS[res.charId].short}: <b>+${fmt(MA.add)}</b> (${fmt(MA.pts)} puntos)</span><div class="mae-bar"><i style="width:${maeBar(MA.pts).toFixed(1)}%"></i></div>${MA.nuevas.map((T) => `<span class="rm-new">${ic(T.icon)}¡${T.name} conseguida!</span>`).join('')}</div></div>` : '';
    // (y su Prueba de Dominio, 11-12-2026: el siguiente nivel que le falta, con lo que lleva, o los que acaba de completar)
    const DM = rec.dom, domHtml = DM ? resDomHtml(res.charId, DM) : '';
    // (y las misiones del Prestigio que han avanzado, 16-12-2026: rec.prest, ver Save.prestRun)
    const PR = rec.prest, prHtml = PR ? resPrestHtml(PR) : '';
    // (y las misiones y los logros que ha terminado, 17-12-2026: rec.misNuevas, rec.logNuevos; se cobran en Misiones)
    const misResHtml = resMisHtml(rec.misNuevas || [], rec.logNuevos || []);
    // (y la dificultad que acaba de desbloquear, 14-12-2026: rec.difNueva, ver Save.applyRun)
    const DN = rec.difNueva && SS.difOf(rec.difNueva), difNHtml = DN ? `<div class="res-reto ok res-difok">${ic('i_lock')}<span>¡Has desbloqueado la dificultad ${DN.name}!</span></div>` : '';
    const RD = res.desafio, retoHtml = RD ? `<div class="res-reto${RD.meta ? ' ok' : ''}">${ic('i_reto')}<span>${RD.premio ? '¡Desafío semanal superado!' : RD.meta ? 'Desafío semanal superado (el premio de esta semana ya era tuyo)' : 'Desafío semanal: no has llegado a la meta (' + clock(SS.DESAFIO.meta) + ')'}</span>${RD.premio ? Object.keys(SS.DESAFIO.premio).map((k) => `<b class="pill res-key" title="${SS.KEY[k].name}">${ic('k_' + k)} +${SS.DESAFIO.premio[k]}</b>`).join('') : ''}</div>` : '';
    // (y el Deseo de Shenlong, 18-12-2026: res.deseo, ver Game.bqDeseo en js/bolas.js; los ShuriKoins y las llaves ya van
    // dobladas en res.ryo y res.keys)
    const DS = res.deseo && SS.BUSQUEDA && SS.BUSQUEDA.deseo, DO = DS && DS.ops.find((o) => o.id === res.deseo);
    const deseoHtml = DO ? `<div class="res-reto ok res-deseo">${ic(DO.ic)}<span><span>Deseo de Shenlong</span> · <span>${DO.name}</span></span></div>` : '';
    const best = Object.entries(res.stats.dmgBy).sort((a, b) => b[1] - a[1]).slice(0, 4);
    // (lo conseguido en la partida al subir de nivel, «Habilidades pasivas», bajo los números: mejorasHtml, 14-12-2026; esa
    // misma noche, a petición, las técnicas de ataque aparte, en «Habilidades activas»)
    const resPas = mejorasHtml(res.mejoras), resAct = mejorasHtml(res.mejoras, true);
    const nm = (k) => (SS.JUTSU[k] ? SS.JUTSU[k].name : k === 'bomba' ? 'Sello explosivo gigante' : k === 'nero' ? 'Ayuda de Nero' : k === 'bunshin' ? 'Kage Bunshin' : k === 'amaterasu' ? 'Amaterasu' : k === 'godspeed' ? 'Godspeed' : k === 'potclean' ? 'Potclean' : k === 'rika' ? 'Rika' : k === 'sylph' ? 'Sylph' : k === 'zeus' ? 'Zeus' : k === 'enma' ? 'Enma' : k);
    // (lo de en medio, en .res-scroll: en el móvil en horizontal se desliza dentro y los botones se ven siempre, 16-12-2026;
    // en el resto, una caja más sin estilo)
    const m = modal(`<div class="panel mbox res-box"><div class="res-scroll"><h2 style="color:${res.win ? '#ffd84a' : res.abandono ? '#ffc08a' : '#ff8a8a'}">${res.win ? '¡Has aguantado hasta el final!' : res.abandono ? 'Has abandonado la partida' : 'Has caído en combate'}</h2><div class="muted">${SS.CHARS[res.charId].short} · Has sobrevivido ${clock(res.time)}${difTag}</div>${retoHtml}${difNHtml}
      <div class="res-time ${rec.record ? 'rec' : ''}"><b>${clock(res.time)}</b><span>${rec.record ? '¡Nuevo récord de tiempo!' + (rec.prev ? ' Antes: ' + clock(rec.prev) : '') : 'Récord: ' + clock(rec.best)}</span></div>
      ${res.bolas ? resBolasHtml(res.bolas) : ''}
      ${res.stats.finalDmg !== undefined ? `<div class="res-fin"><b>${fmt(res.stats.finalDmg)}</b>de daño a ${SS.FINAL_BOSS.name} mientras sobrevivías</div>` : ''}
      ${res.juicio ? `<div class="res-fin${res.juicio.leg ? ' leg' : ''}"><b>${clock(res.juicio.t)}</b><span>en el Juicio Final</span>${res.juicio.leg ? '<span class="yellow"> · ¡Legendario!</span>' : ''}</div>` : ''}
      <div class="res-stats"><div><b>${fmt(res.kills)}</b>Enemigos</div><div><b>${res.lvl}</b>Nivel</div><div><b>${res.stats.bossKills.length}</b>Jefes</div><div><b>${res.stats.riftWins.length}</b>Grietas</div><div><b>${res.stats.ramen}</b>Ramen</div></div>
      ${resPas || resAct ? `<div class="res-mej">${resPas ? `<div class="pz-kind k-pas">Habilidades pasivas</div><div class="jlist">${resPas}</div>` : ''}${resAct ? `<div class="pz-kind k-act">Habilidades activas</div><div class="jlist">${resAct}</div>` : ''}</div>` : ''}
      <div class="row" style="justify-content:center;gap:24px"><div class="pill t24">${ic('ryo')} +${fmt(res.ryo)}</div>${Object.keys(res.keys || {}).filter((k) => res.keys[k] > 0 && SS.KEY[k]).map((k) => `<div class="pill t24 res-key" title="${SS.KEY[k].name}">${ic('k_' + k)} +${res.keys[k]}</div>`).join('')}</div>
      <div class="muted t12" style="margin-top:6px">Botín ${fmt(res.ryoParts.botin)} · Tiempo ${fmt(res.ryoParts.tiempo)} · Bajas ${fmt(res.ryoParts.bajas)}${res.ryoParts.victoria ? '<span> · Llegar al final ' + fmt(res.ryoParts.victoria) + '</span>' : ''}${res.ryoParts.fortuna ? '<span> · Codicia de Nami ' + fmt(res.ryoParts.fortuna) + '</span>' : ''}${res.ryoParts.pasiva ? '<span> · <span>' + res.ryoParts.pasivaName + '</span> ' + fmt(res.ryoParts.pasiva) + '</span>' : ''}${res.ryoParts.dificultad ? '<span> · <span>' + RF.name + '</span> ' + fmt(res.ryoParts.dificultad) + '</span>' : ''}${res.ryoParts.deseo ? '<span> · <span>Deseo de Shenlong</span> ' + fmt(res.ryoParts.deseo) + '</span>' : ''}</div>
      ${deseoHtml}
      ${maeHtml}${domHtml}${prHtml}${misResHtml}
      ${best.length ? `<div class="jlist" style="justify-content:center;margin-top:10px">${best.map(([k, v]) => `<div class="jchip">${SS.JUTSU[k] ? ic('j_' + k) : k === 'bunshin' ? ic('s_kageBunshin') : k === 'nero' ? ic('s_nero') : k === 'amaterasu' ? ic('s_mangekyo') : k === 'godspeed' ? ic('s_godspeed') : k === 'potclean' ? ic('s_potclean') : k === 'rika' ? ic('s_rika') : k === 'sylph' ? ic('s_sylph') : k === 'zeus' ? ic('s_zeus') : k === 'enma' ? ic('s_enma') : ic('i_bolt')}${nm(k)}: <b class="yellow">${fmt(v)}</b></div>`).join('')}</div>` : ''}
      <p class="muted t12">${res.win ? '¡Llegar al minuto 30 te da una llave única! Úsala para abrir una caja única en la Tienda.' : 'Abre cajas en la Tienda para ampliar tu Colección y usa los ShuriKoins en Entrenamiento.'}</p>
      </div><div class="row r-btns" style="margin-top:12px">${RD ? '<button class="btn big" id="r-rank">Ranking del desafío</button>' : '<button class="btn big" id="r-again">Jugar de nuevo</button>'}<button class="btn big blue" id="r-menu">Volver al menú</button></div></div>`);
    $('#r-menu', m).onclick = () => { closeModal(); exitGame(); };
    if (RD) $('#r-rank', m).onclick = () => { closeModal(); exitGame(); retoRanking(); };
    else $('#r-again', m).onclick = () => { closeModal(); startGame(loadout); };
    prepNext(); // (el mundo de la siguiente, mientras se miran los resultados: ver prepNext)
  }

  // Las misiones y los logros terminados en la partida (17-12-2026): una caja con cada uno (su rango y su texto) y el
  // aviso de que se cobran en Misiones. Como mucho 6 (y «y N más»)
  function resMisHtml(mis, logs) {
    const L = mis.map(({ o, sem }) => ({ r: o.r, t: SS.misTexto(o), k: o.tpl.startsWith('espS') ? 'Especial' : sem ? 'Semanal' : 'Diaria' }))
      .concat(logs.map((a) => ({ r: a.r, t: a.name, k: 'Logro' })));
    if (!L.length) return '';
    const R = (r) => (SS.MIS_RANGO[r] || SS.MIS_RANGO.D).color;
    return `<div class="res-mis">${ic('i_mission')}<div class="rmi-t"><span><b>${mis.length ? `<span>${mis.length === 1 ? '¡Misión cumplida!' : '¡' + mis.length + ' misiones cumplidas!'}</span>` : ''}${mis.length && logs.length ? ' · ' : ''}${logs.length ? `<span>${logs.length === 1 ? '¡Logro desbloqueado!' : '¡' + logs.length + ' logros desbloqueados!'}</span>` : ''}</b> <span>Reclama los premios en Misiones.</span></span>
      <div class="rmi-l">${L.slice(0, 6).map((x) => `<span class="rmi-it"><i style="background:${R(x.r)}">${x.r}</i><small>${x.k}</small><span>${x.t}</span></span>`).join('')}${L.length > 6 ? `<span class="muted t12">y ${L.length - 6} más</span>` : ''}</div></div></div>`;
  }

  // Las bolas de dragón en los resultados (bq: res.bolas, de js/game.js; 13-12-2026): las siete en fila (las conseguidas,
  // iluminadas) y cuántas; con las siete, «¡Las siete bolas de dragón!» en dorado
  function resBolasHtml(bq) {
    const k = SS.bolasN(bq.ok);
    return `<div class="res-bolas${k === 7 ? ' todas' : ''}">${UI.bolasFila(bq, 'big')}<span>${k === 7 ? '¡Has reunido las siete bolas de dragón!' : '<span>Bolas de dragón</span> <b>' + k + '/7</b>'}</span></div>`;
  }
  // Las misiones del Prestigio en los resultados (PR: de Save.applyRun, 16-12-2026): una caja por personaje (el de la
  // partida, con sus jefes y enemigos; y los que pedían llegar al minuto con él, su misión 4), con lo que llevan o
  // «¡… completada!»; y, con las cuatro hechas, que ya se puede conseguir en el Entrenamiento. Como mucho tres cajas
  function resPrestHtml(PR) {
    return PR.slice(0, 3).map((B) => {
      const nm = SS.CHARS[B.char].short;
      const L = B.cambios.map((c) => {
        const D = SS.PREST_MIS.find((x) => x.id === c.id);
        return c.nueva ? `<span class="rm-new">¡Misión ${D.name} completada!</span>` : `<span><span>${D.name}</span>: <b>${fmt(c.after)} / ${fmt(c.meta)}</b></span>`;
      });
      return `<div class="res-mae res-prest${B.listo ? ' new' : ''}">${ic('pr_emb')}<div class="rm-t"><span>Misiones del prestigio ${B.n} de ${nm}</span>${L.join('')}${B.listo ? `<span class="rm-new">¡Ya puedes conseguir el prestigio de ${nm} en el Entrenamiento!</span>` : ''}</div></div>`;
    }).join('');
  }
  // La Prueba de Dominio en los resultados (DM: de Save.applyRun): los niveles que acaba de completar (y a qué rango ya
  // puede ascender) o, si no, el siguiente que le falta con su barra
  function resDomHtml(id, DM) {
    const D = DM.after, T = D.tiers.find((x) => !x.done), ch = SS.CHARS[id];
    const nuevas = DM.nuevas.map((N) => `<span class="rm-new">¡Dominio ${N.N.n} completado! Ya puede ascender a ${SS.RANKS[N.N.rank]}</span>`).join('');
    return `<div class="res-mae res-dom${DM.nuevas.length ? ' new' : ''}">${ic('i_dominio')}<div class="rm-t"><span>Prueba de Dominio de ${ch.short}: <b>${D.P.name}</b></span>
      ${T ? `<div class="rd-t" style="--dc:${T.N.color}"><small class="rd-n">Dominio ${T.N.n} — ${T.N.name}</small>${domCounts(D, T)}</div>` : '<span class="rm-new">¡Prueba de Dominio superada!</span>'}${nuevas}</div></div>`;
  }

  // ---------- Controles táctiles ----------
  // Joystick (Ajustes → Controles, 30-11-2026): de tres tamaños (JOY_SIZE: su diámetro; antes, siempre 120 px) y, según
  // joyMode, aparece donde se pone el dedo (en el 60 % izquierdo de la pantalla, como siempre) o está fijo donde se colocó
  // (joyX, joyY: su centro, en fracción del ancho y del alto de la pantalla; se mueve tocando cerca de él). El mando
  // recorre hasta el 42 % de su diámetro (con 120 px, 50, como antes)
  const JOY_SIZE = { l: 150, m: 120, s: 90 };
  const touchDevice = () => !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  const joyDiam = () => JOY_SIZE[D() && D().settings.joySize] || 120;
  const joyCenter = () => { const s = D().settings; return { x: (s.joyX ?? 0.18) * window.innerWidth, y: (s.joyY ?? 0.72) * window.innerHeight }; };
  function joyLayout() {
    if (!D()) return;
    const s = D().settings, d = joyDiam(), joy = $('#joy'), knob = $('#joy-knob'), kd = Math.round(d * 0.42);
    joy.style.width = joy.style.height = d + 'px';
    knob.style.width = knob.style.height = kd + 'px'; knob.style.margin = `${-kd / 2}px 0 0 ${-kd / 2}px`; knob.style.transform = 'translate(0,0)';
    const fixed = s.joyMode === 'fixed';
    joy.classList.toggle('fixed', fixed);
    if (fixed) { const c = joyCenter(); joy.style.left = c.x - d / 2 + 'px'; joy.style.top = c.y - d / 2 + 'px'; joy.style.display = touchDevice() ? 'block' : 'none'; }
    else joy.style.display = 'none';
  }
  UI.joyLayout = joyLayout;
  window.addEventListener('resize', () => { if (game) joyLayout(); });
  // Apuntar con el dedo (17-12-2026, a petición: «crea el sistema para que se pueda apuntar en el móvil»): un segundo
  // joystick, el de apuntar (#aim, del tamaño del de moverse), que aparece donde se pone otro dedo en la parte de la
  // pantalla que no es la del joystick de moverse: con el que aparece donde se pulsa (que es el del 60 % izquierdo), el
  // 40 % derecho; con el fijo, la mitad contraria a la suya. Mientras se arrastra, las técnicas dirigidas salen hacia
  // allí (game.touchAim: la dirección; ver mouseAim en js/game.js; sin flecha junto al personaje desde el 17-12-2026, a
  // petición: «quita la flecha que sale alrededor del personaje cuando está apuntando»); al soltar, vuelven a apuntar
  // solas al enemigo más cercano. Se quita en Ajustes → Accesibilidad, en el móvil (touchAim)
  const aimOn = () => !!(D() && D().settings.touchAim !== false);
  const aimZone = (t) => {
    const W = window.innerWidth;
    if (!(D() && D().settings.joyMode === 'fixed')) return t.clientX >= W * 0.6;
    const c = joyCenter(); if (Math.hypot(t.clientX - c.x, t.clientY - c.y) <= joyDiam() * 0.9) return false;
    return c.x < W / 2 ? t.clientX >= W / 2 : t.clientX < W / 2;
  };
  // Móvil en horizontal (17-12-2026): la barra del jefe va justo debajo del reloj, que crece con el aviso que lleva debajo
  // (la grieta, la búsqueda de las bolas de dragón…). --bb-y, en #hud: hasta dónde llega el reloj, +3 px; lo usan la
  // barra del jefe y el marcador de las bolas (ver MÓVIL EN HORIZONTAL: EL HUD DE LA PARTIDA en css/pixelglass.css).
  // Se mide solo cuando el reloj cambia de tamaño (ResizeObserver), no en cada fotograma
  function hudFit() {
    const tm = $('#hud-timer'), hud = $('#hud'); if (!tm || !hud || !window.ResizeObserver) return;
    new ResizeObserver(() => { if (tm.offsetHeight) hud.style.setProperty('--bb-y', Math.round(tm.offsetTop + tm.offsetHeight + 3) + 'px'); }).observe(tm);
  }
  function setupTouch() {
    const wrap = $('#game-wrap'), joy = $('#joy'), knob = $('#joy-knob'), aim = $('#aim'), aknob = $('#aim-knob');
    let id = null, ox = 0, oy = 0, aid = null, ax = 0, ay = 0;
    const aimEnd = () => { aid = null; aim.style.display = 'none'; aknob.style.transform = 'translate(0,0)'; if (game) game.touchAim = null; };
    wrap.addEventListener('touchstart', (e) => {
      SS.Audio.unlock();
      const fixed = D() && D().settings.joyMode === 'fixed', d = joyDiam();
      for (const t of e.changedTouches) {
        if (t.target.closest('button,.lvc,.mbox,.nx-all,.nx-q')) continue; // (.nx-all: las técnicas de fuera de los Nexos, que se desplazan si no caben y se tocan para usarlas; .nx-q: los Nexos, que se tocan para cambiar a ellos)
        // (el de apuntar: en su parte de la pantalla, uno solo a la vez; se enseña donde se pone el dedo, con el mando
        // en el centro, y apunta en cuanto se arrastra: touchmove)
        if (aid === null && game && !game.over && aimOn() && aimZone(t)) {
          aid = t.identifier; ax = t.clientX; ay = t.clientY;
          const kd = Math.round(d * 0.42);
          aim.style.width = aim.style.height = d + 'px'; aim.style.left = ax - d / 2 + 'px'; aim.style.top = ay - d / 2 + 'px';
          aknob.style.width = aknob.style.height = kd + 'px'; aknob.style.margin = `${-kd / 2}px 0 0 ${-kd / 2}px`; aknob.style.transform = 'translate(0,0)';
          aim.style.display = 'block';
          continue;
        }
        if (id !== null) continue;
        if (fixed) {
          const c = joyCenter(); if (Math.hypot(t.clientX - c.x, t.clientY - c.y) > d * 0.9) continue;
          id = t.identifier; ox = c.x; oy = c.y;
        } else {
          if (t.clientX >= window.innerWidth * 0.6) continue;
          id = t.identifier; ox = t.clientX; oy = t.clientY;
          joy.style.display = 'block'; joy.style.left = ox - d / 2 + 'px'; joy.style.top = oy - d / 2 + 'px';
        }
        knob.style.transform = 'translate(0,0)';
        if (game) game.joy.on = true;
      }
    }, { passive: true });
    wrap.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) if (t.identifier === aid && game) {
        // (apunta a partir de 8 px de arrastre; más cerca del centro, sigue hacia donde iba: sin temblar al soltar)
        let dx = t.clientX - ax, dy = t.clientY - ay; const L = Math.hypot(dx, dy), max = joyDiam() * 0.42;
        if (L > max) { dx = (dx / L) * max; dy = (dy / L) * max; }
        aknob.style.transform = `translate(${dx}px,${dy}px)`;
        if (L >= 8) game.touchAim = { x: dx / Math.min(L, max), y: dy / Math.min(L, max) };
      }
      for (const t of e.changedTouches) if (t.identifier === id && game) {
        let dx = t.clientX - ox, dy = t.clientY - oy; const L = Math.hypot(dx, dy), max = joyDiam() * 0.42;
        if (L > max) { dx = (dx / L) * max; dy = (dy / L) * max; }
        knob.style.transform = `translate(${dx}px,${dy}px)`;
        game.joy.x = dx / max; game.joy.y = dy / max;
      }
    }, { passive: true });
    const end = (e) => { for (const t of e.changedTouches) if (t.identifier === aid) aimEnd(); for (const t of e.changedTouches) if (t.identifier === id) { id = null; knob.style.transform = 'translate(0,0)'; if (!(D() && D().settings.joyMode === 'fixed')) joy.style.display = 'none'; if (game) { game.joy.on = false; game.joy.x = game.joy.y = 0; } } };
    wrap.addEventListener('touchend', end); wrap.addEventListener('touchcancel', end);
    $('#btn-dash').onclick = () => game && game.dash();
    $('#hud-build').addEventListener('pointerdown', nexoTap); // (Nexo Dimensional: cambiar la suelta tocando otra técnica, o de Nexo tocando otro)
    $('#hud-pause').onclick = () => game && !game.over && UI.togglePause(game);
  }

  // ---------- Girar: en móviles y tabletas, siempre en horizontal (09-12-2026, a petición) ----------
  // En vertical, el aviso #girar (index.html) lo tapa todo; lo enseña css/glass.css con la misma consulta que VERTICAL
  // (pantalla táctil sin ratón, más alta que ancha). Aquí:
  //  - si se pone en vertical con una partida en marcha, se pausa (la ventana de pausa, como con el botón de pausa; al
  //    volver a girarlo, Continuar). Si ya hay una ventana abierta (subir de nivel, pausa, resultados), se deja: la
  //    partida ya está parada;
  //  - donde el navegador sabe fijar la orientación (Android: screen.orientation.lock, que solo vale a pantalla
  //    completa), el botón «Girar la pantalla» pone la pantalla completa y la fija en horizontal: así se puede jugar
  //    aunque esté bloqueada la rotación. En el iPhone y el iPad no hay manera (Safari no deja fijarla): solo el aviso.
  const VERTICAL = window.matchMedia('(orientation: portrait) and (hover: none) and (pointer: coarse)');
  const canLock = () => !!(document.documentElement.requestFullscreen && window.screen && screen.orientation && screen.orientation.lock);
  // fija la pantalla en horizontal (si se puede; solo a pantalla completa y en una pantalla táctil). Devuelve una
  // promesa que se cumple si la ha fijado
  function lockLandscape() {
    try { if (screen.orientation && screen.orientation.lock && touchDevice()) return Promise.resolve(screen.orientation.lock('landscape')).then(() => true, () => false); } catch (e) { /* sin fijar */ }
    return Promise.resolve(false);
  }
  UI.lockLandscape = lockLandscape;
  function setupGirar() {
    const full = $('#gr-full');
    if (full && canLock()) {
      full.hidden = false;
      // (si el navegador tiene la función pero no la deja usar, como Safari en el iPad: se sale de la pantalla completa
      // que se acaba de poner y el botón desaparece; queda el aviso)
      full.onclick = () => {
        const was = !!document.fullscreenElement;
        try {
          Promise.resolve(was ? null : document.documentElement.requestFullscreen({ navigationUI: 'hide' })).then(lockLandscape).then((ok) => {
            if (ok) return;
            full.hidden = true;
            if (!was && document.fullscreenElement) document.exitFullscreen().catch(() => {});
          }, () => { full.hidden = true; });
        } catch (e) { full.hidden = true; }
      };
    }
    const onTurn = () => { if (VERTICAL.matches && game && !game.over && !modalOn()) UI.togglePause(game); };
    VERTICAL.addEventListener ? VERTICAL.addEventListener('change', onTurn) : VERTICAL.addListener(onTurn);
  }

  // ---------- Fondo animado del menú: un terreno de la partida recorrido por la cámara, vacío ----------
  // Uno de los terrenos ilustrados del juego (los 6 de la partida y el Coliseo Final), elegido al azar; cada 5 minutos
  // (BG_SWAP) cambia a otro distinto, también al azar, con un fundido (BG_FADE): el anterior (suelo y objetos) se desvanece
  // encima del nuevo. En los 30 s antes del cambio se dejan preparados los dibujos y texturas del siguiente, como en la
  // partida, para que no haya tirones. Se dibuja a la resolución de la pantalla (rs px del lienzo por px del juego).
  // Desde el 18-12-2026 es el único fondo del inicio y va vacío, a petición («el fondo del menú principal ahora serán los
  // mapas en movimiento y vacíos. Sin personajes corriendo por el fondo. También este será el único fondo que habrá.
  // Elimina el fondo Aurora»): hasta entonces paseaban por él cinco personajes de la Colección (con su preparación, bgUpdate
  // y bgDrawActor) y se podía cambiar en Ajustes → Gráficos por «Aurora» (js/fondo.js: luces, un sello detrás del
  // protagonista y chispas), que era el de serie. Los dos, en la historia del repositorio.
  // (Antes era la aldea de Konoha en pixel art, el bioma «konoha» de js/world.js: quitada el 02-12-2026.)
  const BG_SWAP = 300, BG_FADE = 2;
  const bg = { world: null, terrain: null, next: null, old: null, fadeT: 0, swapLeft: BG_SWAP, drawn: false, t: 0 };
  // terrenos que pueden salir de fondo: los de la partida, el del jefe final y el de las grietas (los que tienen escenario)
  // (durante un evento de temporada que lo diga, solo los suyos: en la Navidad, los mapas nevados; js/eventos/navidad.js)
  const bgTerrains = () => [...(SS.TERRAINS || []), SS.FINAL_TERRAIN, SS.RIFT_TERRAIN].filter((T) => T && T.biome && SS.BIOMES && SS.BIOMES[T.biome] && !(SS.Evento && SS.Evento.fondoMenu && !SS.Evento.fondoMenu(T)));
  // uno al azar distinto del actual
  function bgPick(cur) { const all = bgTerrains(), l = all.filter((T) => T !== cur); return (l.length ? l : all)[Math.floor(Math.random() * (l.length || all.length))]; }
  // cada vez, un terreno generado con otra semilla; su zona de aparición (un claro) queda donde mira la cámara
  const bgWorld = (T) => new SS.World(T.biome, Math.floor(Math.random() * 1e9), { origin: { x: 0, y: 0 } });
  function initBg() { if (!bg.terrain) bg.terrain = bgPick(null); bg.world = bgWorld(bg.terrain); } // (boot ya lo eligió)
  // ¿ya están descargadas las imágenes de ese terreno? (ver SS.Terrain.load: se piden después del arranque)
  const terrReady = (T) => !T || !SS.Terrain || !SS.Terrain.ready || SS.Terrain.ready(T.biome);
  // para depurar desde la consola: UI._bg.swapLeft = 1 fuerza el cambio de terreno; UI._bgStep(dt) avanza el fondo dt s
  UI._bg = bg; UI._bgStep = (dt) => drawBg(dt);
  // cambio de terreno: el anterior se queda para el fundido
  function bgSwap() {
    // el terreno nuevo, solo con sus imágenes ya descargadas (si aún no, se espera unos segundos)
    const T = bg.next || bgPick(bg.terrain);
    if (!terrReady(T)) { bg.next = T; bg.swapLeft = 3; return; }
    bg.old = bg.world; bg.fadeT = 0;
    bg.terrain = T; bg.next = null;
    // (el que se dejó generado en los 30 s de antes, bgPrebuild; si no llegó a crearse, uno nuevo)
    bg.world = bg.nextWorld && bg.nextWorld._T === T ? bg.nextWorld : bgWorld(bg.terrain); bg.drawn = false;
    bg.nextWorld = null;
    bg.swapLeft = BG_SWAP;
  }
  // prepara (reducidos a esta resolución) los dibujos del siguiente terreno en los 30 s antes del cambio y, el resto del
  // tiempo, los del actual que aún no hayan salido, uno por fotograma
  function bgWarmTerrain(rs, vw, vh) {
    if (bg.swapLeft < 30 && !bg.next) bg.next = bgPick(bg.terrain);
    const T = bg.next || bg.terrain; if (!T || !terrReady(T)) return; // (sin sus imágenes, sus dibujos saldrían vacíos)
    if (SS.World.warmSprites) SS.World.warmSprites(T.biome, 1);
    // y, uno por fotograma, sus sectores: los del siguiente o, mientras no toca, los que le falten al de ahora
    if (bg.next) { if (!bg.nextWorld || bg.nextWorld._T !== T) { bg.nextWorld = bgWorld(T); bg.nextWorld._T = T; } else bgPrebuild(bg.nextWorld, vw, vh); }
    else if (bg.world) bgPrebuild(bg.world, vw, vh);
  }
  // Rapidez (04-12-2026): un terreno se genera por sectores (CP px del juego) y cada uno cuesta de 1 a 7 ms en generarse
  // (sus objetos, sus mesetas y charcos) y de 2 a 8 ms en pintarse (su suelo). Se hacía cuando la cámara llegaba a él y,
  // al cambiar de terreno, todos los de la vista en el mismo fotograma: un tirón de 40-60 ms cada 5 minutos y otros más
  // pequeños por el camino. Ahora se dejan hechos antes, uno por fotograma, todos los que puede llegar a mirar: la cámara
  // va y viene siempre dentro del mismo recuadro (ver drawBg), con el margen con el que se buscan sus objetos (propsIn,
  // en js/world.js); el suelo, solo el que se ve. (w._pb: lo que queda)
  function bgPrebuild(w, vw, vh) {
    const CP = SS.World.CP; if (!CP) return;
    const key = vw + 'x' + vh;
    if (w._pbKey !== key) {
      w._pbKey = key; w._pb = [];
      const sx0 = -120 - vw / 2, sx1 = 120 + vw / 2 + 1, sy0 = -80 - vh / 2, sy1 = 40 + vh / 2 + 1; // lo que se ve, de punta a punta
      const c = (v) => Math.floor(v / CP);
      for (let cy = c(sy0 - 40); cy <= c(sy1 + 170); cy++) for (let cx = c(sx0 - 130); cx <= c(sx1 + 130); cx++) {
        w._pb.push(() => !w.hasChunk(cx, cy) && !!w.chunk(cx, cy));
        if (cx >= c(sx0) && cx <= c(sx1) && cy >= c(sy0) && cy <= c(sy1)) w._pb.push(() => !w.hasGround(cx, cy) && !!w.groundCv(cx, cy));
      }
      w._pb.reverse();
    }
    // (lo que ya estaba hecho no gasta el turno)
    while (w._pb.length) if (w._pb.pop()()) break;
  }
  function drawBg(dt) {
    const cv = $('#menu-bg');
    if (cv.classList.contains('hidden')) return;
    const s = Math.max(2, Math.round(Math.min(window.innerWidth, window.innerHeight * 1.6) / 320));
    const vw = Math.ceil(window.innerWidth / s), vh = Math.ceil(window.innerHeight / s);
    // el lienzo mide 1 px del juego más que la vista por cada lado de abajo y de la derecha: deja sitio para el último
    // desplazamiento de menos de un píxel, que se hace con CSS (ver el final)
    const W = vw + 1, H = vh + 1;
    // px del lienzo por px del juego: entero (pixel art nítido), con tope de tamaño como en la partida
    const dpr = Math.min(2, window.devicePixelRatio || 1); let rs = Math.max(s, Math.round(s * dpr));
    while (rs > s && W * H * rs * rs > 5e6) rs--;
    if (cv.width !== W * rs || cv.height !== H * rs) { cv.width = W * rs; cv.height = H * rs; }
    const ctx = cv.getContext('2d'); ctx.setTransform(rs, 0, 0, rs, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1;
    bg.t += dt;
    bg.swapLeft -= dt;
    if (bg.swapLeft <= 0) bgSwap();
    bgWarmTerrain(rs, vw, vh);
    // Cámara a 60 fps sin ir más rápida: su recorrido es el mismo de siempre (depende solo del tiempo), pero antes se
    // redondeaba a píxeles del juego (4-5 px de pantalla), así que con lo despacio que va daba saltos unas pocas veces por
    // segundo. Ahora se dibuja redondeada a píxeles del lienzo (nítido) y el resto, menos de un píxel, lo desplaza la
    // tarjeta gráfica con CSS (transform, con will-change en #menu-bg): se mueve un poco en cada fotograma
    const camX = Math.sin(bg.t * 0.05) * 120 - vw / 2, camY = Math.cos(bg.t * 0.04) * 60 - vh / 2 - 20;
    const cx = Math.floor(camX * rs) / rs, cy = Math.floor(camY * rs) / rs;
    const subX = (camX - cx) * s, subY = (camY - cy) * s; // lo que falta, en px CSS (menos de un píxel del lienzo)
    bg.world.subRs = rs; if (bg.old) bg.old.subRs = rs; // el terreno, sus objetos y las nubes, a píxeles del lienzo
    // fundido entre terrenos: k va de 0 a 1 (suavizado); el anterior se pinta encima con opacidad 1 - k
    const old = bg.old, k0 = old ? Math.min(1, bg.fadeT / BG_FADE) : 1, k = k0 * k0 * (3 - 2 * k0);
    // suelo: si hay que pintar sectores nuevos, pocos por fotograma (4 ms) para que no haya tirones; el primero, todos.
    // (Sin pintar de antemano los de alrededor, prefetch: los que la cámara puede llegar a ver ya los deja hechos
    // bgPrebuild, uno por fotograma; los demás no se ven nunca y pintarlos costaba de 2 a 10 ms de vez en cuando)
    bg.world.drawGround(ctx, cx, cy, W, H, { budget: bg.drawn ? 4 : Infinity, prefetch: false }); bg.drawn = true;
    if (old) { ctx.globalAlpha = 1 - k; old.drawGround(ctx, cx, cy, W, H, { budget: 0, prefetch: false }); ctx.globalAlpha = 1; }
    const props = bg.world.propsIn(cx, cy, cx + W, cy + H, []), oldProps = old ? old.propsIn(cx, cy, cx + W, cy + H, []) : [];
    const list = [];
    for (const [w, ps, al] of [[bg.world, props, k], [old, oldProps, 1 - k]]) {
      if (!w || al <= 0) continue;
      ctx.globalAlpha = al;
      for (const p of ps) if (p.def.flat) w.drawProp(ctx, p, cx, cy);
      w.drawShadows(ctx, ps, cx, cy, al);
      for (const p of ps) if (!p.def.flat) list.push({ y: p.y, p, w, al });
    }
    ctx.globalAlpha = 1;
    list.sort((p, q) => p.y - q.y);
    for (const it of list) { ctx.globalAlpha = it.al; it.w.drawProp(ctx, it.p, cx, cy); ctx.globalAlpha = 1; }
    bg.world.drawClouds(ctx, cx, cy, W, H, bg.t);
    ctx.globalAlpha = 1;
    if (old) { bg.fadeT += dt; if (bg.fadeT >= BG_FADE) bg.old = null; }
    // velo morado oscuro (el contorno del logo) para que la interfaz destaque sobre el terreno
    // (con los mapas de cristal, 08-12-2026, el velo es negro azulado, el del resto de la interfaz glass)
    const vc = '8,10,14';
    const g = ctx.createLinearGradient(0, 0, 0, vh); g.addColorStop(0, `rgba(${vc},0.5)`); g.addColorStop(0.5, `rgba(${vc},0.12)`); g.addColorStop(1, `rgba(${vc},0.55)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
    cv.style.transform = 'translate3d(' + (-subX).toFixed(3) + 'px,' + (-subY).toFixed(3) + 'px,0)'; // el resto de la cámara (ver arriba)
  }
  // Fondo animado en pausa (botón de la barra superior, settings.bgPaused): se queda quieto en el último fotograma, sin
  // avanzar el tiempo (ni la cámara ni el cambio de terreno de cada 5 minutos). Solo se vuelve a pintar quieto (dt = 0,
  // con todo el suelo de golpe) al cambiar el tamaño de la ventana y, por si aún cargaban sus texturas, cada medio segundo: así no gasta casi nada. El protagonista del menú sigue animado.
  let lastT = performance.now(), bgDirty = true, bgStill = 0;
  window.addEventListener('resize', () => { bgDirty = true; });
  let glassSrc = null;
  function uiLoop(now) { uiFrame(now); requestAnimationFrame(uiLoop); }
  // para medir desde la consola: UI._frame(performance.now()) hace un fotograma del menú (con el panel del navegador
  // oculto no hay ninguno)
  UI._frame = (now) => uiFrame(now);
  function uiFrame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    animBmpGc(now); // (las hojas descodificadas que ya no se usan, también durante la partida)
    if (!game) {
      const d = D();
      // con la Colección abierta, el fondo no se mueve: se queda el último fotograma (solo se repinta al cambiar el tamaño
      // de la ventana)
      // (y mientras se abre una caja de la Tienda, que tapa toda la pantalla: caseHold, ver js/tienda.js)
      // (y en el móvil, con una pantalla abierta, que lo tapa entero: bgTapado, 16-12-2026)
      const hold = bgHold || caseHold || bgTapado();
      if (hold) { if (bgDirty) { bg.drawn = false; drawBg(0); bgDirty = false; } }
      else if (d && d.settings.bgPaused) {
        bgStill -= dt;
        if (bgDirty || bgStill <= 0) { bg.drawn = false; drawBg(0); bgDirty = false; bgStill = 0.5; }
      } else drawBg(dt);
      // (Pixel Glass, 18-12-2026: el cristal de la tarjeta del protagonista, de píxeles, con lo que tiene detrás: los
      // lienzo del fondo; js/pixelglass.js)
      if (SS.PG && SS.PG.heroGlass) {
        if (!glassSrc) glassSrc = [$('#menu-bg')];
        SS.PG.heroGlass(glassSrc, dt, hold || !!(d && d.settings.bgPaused));
      }
      // (mientras se abre una caja, solo los dibujos de la apertura: los de debajo, tapados, no se ven)
      if (SS.Anim) drawAnims(now, caseHold ? '#case-anim canvas.anim' : 'canvas.anim');
    }
  }

  // Rapidez (04-12-2026): lo que las pantallas del menú necesitan la primera vez que se abren se deja hecho al arrancar,
  // poco a poco y cuando el navegador está desocupado (requestIdleCallback; como mucho cada 1,5 s, aunque no lo esté):
  //  - los iconos pixelados (SS.Icons, los que no tienen ilustración): se dibujan y se guardan como imagen la primera vez
  //    que salen, de 8 a 10 ms cada uno; Ajustes, con varios nuevos, tardaba 90 ms en abrirse;
  //  - las ilustraciones de los iconos (mejoras, técnicas, llaves, emblemas…) y de las cajas de la Tienda: se descargaban
  //    y se descodificaban al abrir la pantalla, mientras se pintaba (62 en Entrenamiento, 38 en la Tienda), de una en una.
  function warmMenus() {
    const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 1500 }) : (f) => setTimeout(() => f({ timeRemaining: () => 0 }), 120);
    const keys = Object.keys(SS.Icons.list || {});
    const files = [...new Set([...(SS.Icons.arts ? SS.Icons.arts() : []),
      ...(SS.KEYS || []).map((K) => 'assets/tienda/llaves/' + K.id + '.png'),
      ...(SS.boxImg ? [].concat(...(SS.ANIMES || []).map((A) => (SS.BOXES || []).map((B) => SS.boxImg(A.id, B.id, true)))) : [])])];
    const iconStep = (dl) => {
      do { const k = keys.shift(); if (k) SS.Icons.url(k, 3); } while (keys.length && dl.timeRemaining() > 12);
      idle(keys.length ? iconStep : fileStep);
    };
    const fileStep = () => {
      const u = files.shift(); if (!u) return;
      const im = new Image(), next = () => idle(fileStep); im.decoding = 'async'; im.src = u;
      if (im.decode) im.decode().then(next, next); else { im.onload = im.onerror = next; }
    };
    idle(iconStep);
  }
  // El mundo de la próxima partida (04-12-2026): se va preparando en ratos libres mientras se está en el menú (desde que
  // arranca y otra vez al salir de cada partida), con lo que le quede al navegador del rato (como mucho 6 ms; al menos un
  // sector, de 0,2 a 9 ms). Ver Game.prepareNext en js/game.js. Durante la partida, nada; con la partida acabada (la
  // ventana de resultados, con su «Jugar de nuevo»), sí
  let prepQ = false;
  function prepNext() {
    if (prepQ || !SS.Game || !SS.Game.prepareNext) return;
    prepQ = true;
    const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 400 }) : (f) => setTimeout(() => f({ timeRemaining: () => 6 }), 50);
    const step = (dl) => {
      if (game && !game.over) { prepQ = false; return; }
      if (SS.Game.prepareNext(Math.max(0, Math.min(6, dl.timeRemaining())))) prepQ = false; else idle(step);
    };
    idle(step);
  }

  // ---------- Arranque ----------
  async function boot() {
    try { localStorage.removeItem('shinobiSurvivors.customSprites'); } catch (e) { /* sin almacenamiento */ }
    // (las hojas de animación de los personajes ya no se descargan aquí: cada una cuando hace falta, ver js/sprites/anim.js)
    // Terreno ilustrado (js/terrain.js): se elige ya el del fondo del menú y se esperan solo sus imágenes; las de los
    // demás escenarios se piden justo después, mientras se usa el menú (antes se esperaban todas, unos 13 MB)
    bg.terrain = bgPick(null);
    if (SS.Terrain) { if (bg.terrain) await SS.Terrain.load([bg.terrain.biome]); SS.Terrain.load(); }
    $('#scr-back').onclick = closeScreen;
    // Ajustes (14-12-2026, a petición: la primera píldora de la barra; antes se llegaba con la de la cuenta) y la píldora
    // del perfil, que abre el Perfil del jugador (desde el 14-12-2026; hasta entonces, un aviso: «llegará muy pronto»)
    $('#tb-set').onclick = (e) => { click(); if (e.detail) $('#tb-set').blur(); goScreen('settings'); };
    // (desde el 19-12-2026, tu tarjeta del perfil, con «Editar perfil»: Sergio, «Cuando pulsemos la burbuja de nombre de
    // cualquier jugador, incluido el nuestro, esta mostrará la tarjeta de perfil del jugador». El Perfil, también desde el
    // dock)
    $('#hero-prof').onclick = (e) => { click(); if (e.detail) $('#hero-prof').blur(); pfTarjetaVer(D()); };
    // (las baldosas del grupo: al tocarlas, que llegará pronto; 18-12-2026. Al principio solo las vacías; luego, a
    // petición, todas, como un botón más)
    $('#lobby').onclick = (e) => {
      // (el nombre de un amigo: su tarjeta del perfil, 19-12-2026; ver el aviso de data-quien)
      if (e.target.closest && e.target.closest('[data-quien]')) return;
      const t = e.target.closest && e.target.closest('.lb-tile'); if (!t) return;
      click(); if (e.detail) t.blur();
      toast('Jugar con amigos llegará muy pronto.');
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { UI._profInk(); UI._fitLegal(); }); // (con su letra ya cargada)
    $('#tb-keys').onclick = () => { click(); goScreen('shop', 'cajas'); }; // (las llaves: a las cajas)
    $('#tb-reto').onclick = () => { click(); retoDialog(); }; // (el Desafío semanal, 10-12-2026)
    // (la dificultad y la Maestría, 10-12-2026: su desplegable, que también sale de #menu para verse encima del panel, y
    // su pantalla)
    $('#tb-dif').onclick = () => { click(); toggleDif(); };
    document.body.appendChild($('#dif-drop'));
    document.addEventListener('pointerdown', (e) => { if (!(e.target.closest && e.target.closest('#tb-dif, #dif-drop'))) toggleDif(false); });
    window.addEventListener('resize', () => toggleDif(false));
    $('#tb-mae').onclick = () => { click(); goScreen('maestria'); };
    $('#tb-mae-ic').src = SS.Icons.url('i_maestria', 3);
    $('#tb-news').onclick = () => { click(); toggleNews(); };
    // el desplegable de Novedades sale de #menu (que queda debajo del panel de las pantallas) para verse por encima
    // de él; se cierra al tocar fuera, con Esc o al cambiar el tamaño de la ventana
    document.body.appendChild($('#news-drop'));
    document.addEventListener('pointerdown', (e) => { if (!(e.target.closest && e.target.closest('.tb-drop, #news-drop'))) toggleNews(false); });
    // Esc cierra lo que esté encima, una cosa cada vez (desde la noche del 08-12-2026, a petición, también las pantallas):
    // el desplegable de Novedades; si no, la ventana abierta (#dialog: la tabla de tipos, el contenido de una caja, el
    // QR, borrar la cuenta, colocar el joystick); y si no, la pantalla abierta, como «Volver» (closeScreen: a la anterior
    // si se abrió desde otra o, si no, al inicio). Nada en la partida (Esc es su pausa), en Cuenta sin sesión ni con la
    // apertura de una caja (#case-anim, js/tienda.js, que usa Esc antes y lo para). Lo que use Esc antes (cambiar una tecla
    // en Ajustes, vaciar la búsqueda de la Colección) lo detiene ahí. Dejar Esc pulsado no cierra varias cosas seguidas
    const shown = (q) => { const el = $(q); return !!el && !el.classList.contains('hidden'); };
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.repeat || e.defaultPrevented) return;
      if (shown('#news-drop')) { toggleNews(false); return; }
      if (shown('#dif-drop')) { toggleDif(false); return; }
      if (shown('#dialog')) { e.preventDefault(); click(); closeDialog(); return; }
      if (shown('#game-wrap') || shown('#case-anim') || !shown('#screen')) return;
      if (!curScreen || curScreen === 'login' || $('#scr-back').style.visibility === 'hidden') return;
      e.preventDefault(); closeScreen();
    });
    window.addEventListener('resize', () => toggleNews(false));
    // la columna del protagonista se vuelve a ajustar al alto del menú si este cambia (ventana, fuentes cargadas) o si
    // cambia el de los récords; en el siguiente fotograma, para no encadenar avisos del observador
    let fitQ = 0;
    const fitSoon = () => { if (!fitQ) fitQ = requestAnimationFrame(() => {
      fitQ = 0;
      // (se vuelve a colocar si ha cambiado algo de lo que depende o el tamaño de los recuadros: al esconderse y volver a
      // verse el menú, con todo igual, no hace falta)
      fitHero(UI._fitSizesChanged());
    }); };
    if (window.ResizeObserver) { const ro = new ResizeObserver(fitSoon); ro.observe($('#mainnav')); ro.observe($('#hero-stats')); ro.observe($('#topbar')); if ($('#hero-prof')) ro.observe($('#hero-prof')); }
    window.addEventListener('resize', fitSoon); // al crecer la ventana, la escala puede volver a subir
    // tocar el velo de detrás de una ventana emergente la cierra, hasta el inicio (18-12-2026; no donde «Volver» está
    // escondido)
    $('#scr-veil').onclick = () => { if (docked() && $('#scr-back').style.visibility !== 'hidden') { click(); UI.home(); } };
    // al pasar de escritorio a móvil (o al revés) con una pantalla abierta, cambia de ventana emergente a pantalla completa
    const onDesk = () => { if (curScreen) applyDock(); fitSoon(); };
    DESK.addEventListener ? DESK.addEventListener('change', onDesk) : DESK.addListener(onDesk);
    $('#tb-donate').innerHTML = gi('heart') + '<span class="tb-t">Donaciones</span>';
    $('#tb-donate').onclick = donate;
    // (desde el 30-11-2026, silencia o vuelve a activar el sonido como «Silenciar todo» de Ajustes → Sonido, sin tocar los
    // volúmenes; antes los ponía a 0 o a los de siempre)
    $('#tb-sound').onclick = () => { const s = D().settings; if (s.muted || (s.music === 0 && s.sfx === 0)) { s.muted = false; if (s.music === 0 && s.sfx === 0) { s.music = 0.45; s.sfx = 0.7; } } else s.muted = true; applyVolume(); Save.persist(); topbar(); if (curScreen === 'settings' && setTab === 'sound') renderSetTab(); };
    // guardar partida: de momento inactivo (el progreso ya se guarda solo en este dispositivo); solo avisa
    $('#tb-save').onclick = () => { click(); toast('El guardado de partida llegará muy pronto.', 2600); };
    $('#tb-bg').onclick = () => { click(); const s = D().settings; s.bgPaused = !s.bgPaused; bgDirty = true; Save.persist(); topbar(); };
    // (en un móvil o una tableta, a pantalla completa se fija además en horizontal: ver Girar)
    $('#tb-full').onclick = () => { if (sinPantallaCompleta()) { avisoIphone(); return; } try { if (document.fullscreenElement) document.exitFullscreen(); else Promise.resolve(document.documentElement.requestFullscreen()).then(lockLandscape, () => {}); } catch (e) { /* sin pantalla completa */ } };
    // (con pregunta desde el 17-12-2026, revisión de errores: un clic sin querer cerraba la sesión al momento)
    $('#tb-exit').onclick = () => { click(); exitAsk(); };
    document.addEventListener('pointerdown', () => { SS.Audio.unlock(); if (!game) SS.Audio.music('menu'); }, { once: true });
    setInterval(() => { if (!game && Save.data) Save.persist(); }, 15000);
    setupTouch(); hudFit();
    setupGirar();
    initBg();
    // el primer fotograma del fondo pinta de golpe todo el suelo a la vista (de 40 a 90 ms): se hace aún con la pantalla
    // de carga puesta, para que el menú no dé un tirón nada más salir
    drawBg(0);
    // y el sonido (04-12-2026): crear el AudioContext cuesta de 20 a 70 ms (abre el dispositivo de sonido) y se hacía en
    // el primer toque o clic, o al empezar la primera partida: un tirón justo al hacer algo. Se crea ya, aún con la
    // pantalla de carga; el navegador lo deja en pausa hasta el primer toque, que solo lo reanuda (SS.Audio.unlock)
    SS.Audio.init();
    $('#boot').remove();
    if (SS.FX && SS.FX.preload) SS.FX.preload(); // lo que solo usa la partida, ya con el menú a la vista
    const cur = Save.current();
    if (cur && Save.profiles().some((p) => p.name === cur)) {
      Save.load(cur);
      applyVolume();
      SS.Perf && SS.Perf.apply(D().settings); // (contador de FPS y ping, si están activados en Ajustes → Gráficos)
      UI.home();
    } else openScreen('login', null, true);
    requestAnimationFrame(uiLoop);
    warmMenus();
    prepNext();
  }
  UI.startGame = startGame;
  UI.exitGame = exitGame;
  UI.game = () => game;
  window.addEventListener('load', boot);
})();
