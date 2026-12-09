/* Anime Survivor — idiomas (Ajustes → Accesibilidad, 30-11-2026): español, inglés, francés, portugués, japonés,
   coreano y chino (simplificado).
   El juego está escrito en español; para los demás idiomas, js/i18n/<idioma>.js trae un diccionario { texto en
   español: traducción } (SS.I18N.add). La traducción se hace sobre lo que se ve:
   - en la página, un MutationObserver traduce cada texto que se pone o cambia (y los atributos placeholder, title,
     aria-label y alt), así no hace falta tocar las ~1.500 frases del código;
   - lo que se dibuja en lienzos (los títulos del menú, js/logotext.js; los textos de la partida, js/game.js) llama a
     SS.I18N.tr a mano.
   Cada texto se busca entero (sin los espacios de los lados) y, si no está, en las plantillas: entradas con {} donde va
   algo que cambia (un número, un nombre: «¡{} tickets disponibles!»); lo que va en el hueco también se traduce. En la
   traducción, {} van en orden y {0}, {1}… eligen cuál (para idiomas con otro orden). Lo que no está en el diccionario
   se queda en español.
   El idioma es del dispositivo (localStorage 'shinobiSurvivors.lang'; sin elegir, el del navegador si es uno de estos,
   y si no, español) y se guarda también en los ajustes de la cuenta. Cambiarlo vuelve a cargar la página.
   Las frases del código se sacan con tools/i18n-extract.js (tools/i18n-source.json). */
(function () {
  'use strict';
  const SS = window.SS || (window.SS = {});
  const LANGS = ['es', 'en', 'fr', 'pt', 'ja', 'ko', 'zh'];
  const KEY = 'shinobiSurvivors.lang';
  const lang = (() => {
    try { const v = localStorage.getItem(KEY); if (LANGS.includes(v)) return v; } catch (e) { /* sin almacenamiento */ }
    const n = String(navigator.language || 'es').slice(0, 2).toLowerCase();
    return LANGS.includes(n) ? n : 'es';
  })();
  const CJK = ['ja', 'ko', 'zh'].includes(lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang;
  if (CJK) document.documentElement.classList.add('cjk');

  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const dict = new Map(); // texto exacto → traducción
  let pats = []; // plantillas: { re, out, w (largo de lo fijo: las más largas, antes) }
  let sorted = true;
  function add(code, obj) {
    if (code !== lang) return;
    for (const k in obj) {
      const v = obj[k]; if (typeof v !== 'string' || !v) continue;
      const key = norm(k);
      if (key.includes('{}')) {
        const parts = key.split('{}');
        // (un hueco puede quedar vacío: «El Diez Colas{}» es también el nombre solo, sin « · derrótalo…»)
        pats.push({ re: new RegExp('^' + parts.map(escRe).join('(.*?)') + '$', 's'), out: v, w: parts.join('').length });
        sorted = false;
      } else dict.set(key, v);
    }
    memo.clear();
    // en cuanto llega el diccionario, se traduce lo que ya hay y se vigila lo que venga
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
  const fill = (out, args) => { let i = 0; return out.replace(/\{(\d*)\}/g, (m, d) => (d === '' ? (args[i++] ?? '') : (args[+d] ?? ''))); };
  const memo = new Map();
  const LETTER = /[A-Za-zÀ-ÿ¡¿]/;
  // la traducción de un texto (el mismo si no hay). ctx: su contexto, para textos iguales en español que se traducen
  // distinto: con ctx 'serie' se busca antes «serie|Naruto» (el anime, 火影忍者) que «Naruto» (el personaje, 鸣人). Lo
  // pone el atributo data-ctx de un elemento (o de uno que lo contiene) y vale también para lo que va en los huecos
  // (whole: solo el texto entero, en el diccionario o en una plantilla, sin partirlo por « · » ni por frases)
  function tr(s, ctx, whole) {
    if (lang === 'es' || !s || typeof s !== 'string' || !LETTER.test(s)) return s;
    const mk = (whole ? '\u0002' : '') + (ctx ? ctx + '\u0001' + s : s);
    const hit = memo.get(mk); if (hit !== undefined) return hit;
    if (!sorted) { pats.sort((a, b) => b.w - a.w); sorted = true; }
    const core = norm(s);
    let r = ctx ? dict.get(ctx + '|' + core) : undefined;
    if (r === undefined) r = dict.get(core);
    if (r === undefined) for (const p of pats) { const m = p.re.exec(core); if (m) { r = fill(p.out, m.slice(1).map((a) => tr(a, ctx))); break; } }
    // si no, lo unido con « · » (p. ej. «Activa · Área», «5 minutos · Terreno 2 de 6»), cada trozo por su lado
    if (r === undefined && !whole && core.includes('·')) {
      const parts = core.split(/(\s*·\s*)/);
      // (lo que va tras un «·» se busca antes con él, entero: «· gratis» está así en el diccionario)
      const piece = (p, i) => { if (i % 2) return p; if (i) { const q = '· ' + p, t = tr(q, ctx, true); if (t !== q) return t.replace(/^·\s*/, ''); } return tr(p, ctx); };
      if (parts.length > 1) { const j = parts.map(piece).join(''); if (j !== core) r = j; }
    }
    // y las frases seguidas («+2 de armadura. Recibes menos daño de cada golpe.»), cada una por su lado
    // (iOS, 09-12-2026: se corta tras cada «.», «!» o «?» seguido de espacio marcando el corte con un salto de línea, que
    // core no tiene: norm los quita. Antes, con «mirar atrás» en la expresión, /(?<=[.!?])…/, que Safari no entiende
    // hasta iOS 16.4: en un iPhone con iOS 16.3 o anterior, todo este archivo fallaba al leerse)
    if (r === undefined && !whole) {
      const parts = core.replace(/([.!?])\s+(?=\S)/g, '$1\n').split('\n');
      if (parts.length > 1) { const j = parts.map((p) => trEnd(p, ctx)).join(' '); if (j !== core) r = j; }
    }
    const out = r === undefined ? s : s.match(/^\s*/)[0] + r + s.match(/\s*$/)[0];
    if (memo.size > 30000) memo.clear();
    memo.set(mk, out);
    return out;
  }

  // una frase, o si no está, sin su punto final («+2 de armadura.» → «{} de armadura» + «.»)
  function trEnd(p, ctx) {
    const t = tr(p, ctx); if (t !== p) return t;
    const m = /^(.*[^.!?])([.!?]+)$/s.exec(p); if (!m) return p;
    const u = tr(m[1], ctx); return u !== m[1] ? u + m[2] : p;
  }
  // el contexto de un elemento (data-ctx en él o en uno que lo contiene)
  const ctxOf = (el) => { const c = el && el.closest ? el.closest('[data-ctx]') : null; return c ? c.getAttribute('data-ctx') : undefined; };

  // ---------- traducir la página ----------
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1 };
  const done = new WeakMap(); // nodo → lo que se le puso (para no volver a traducir lo ya traducido)
  // (un fallo con un texto lo deja en español, pero no para la traducción del resto)
  const safe = (f, v, c) => { try { return f(v, c); } catch (e) { console.warn('i18n:', e); return v; } };
  function trText(n) {
    const p = n.parentNode; if (!p || SKIP[p.nodeName]) return;
    const v = n.data; if (done.get(n) === v) return;
    if (p.closest && p.closest('[translate="no"]')) return; // (ya traducido, o un nombre que no se traduce)
    const t = safe(tr, v, ctxOf(p)); if (t !== v) { n.data = t; } done.set(n, t);
  }
  function trAttrs(el) { if (!el.getAttribute) return; let c; for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { if (c === undefined) c = ctxOf(el) || null; const t = safe(tr, v, c || undefined); if (t !== v) el.setAttribute(a, t); } } }
  function walk(root) {
    if (root.nodeType === 3) { trText(root); return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    trAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) trText(n); else trAttrs(n); }
  }
  let mo = null;
  function start() {
    if (lang === 'es' || mo) return;
    document.title = tr(document.title);
    walk(document.body);
    mo = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') trText(m.target);
        else if (m.type === 'childList') for (const a of m.addedNodes) walk(a);
        else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v) { const t = safe(tr, v, ctxOf(m.target)); if (t !== v) m.target.setAttribute(m.attributeName, t); } }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  // el diccionario del idioma (antes de que arranque el juego: un script añadido ahora retrasa el evento load)
  if (lang !== 'es') { const sc = document.createElement('script'); sc.src = 'js/i18n/' + lang + '.js'; document.head.appendChild(sc); }

  SS.I18N = {
    LANGS, lang, cjk: CJK, add, tr,
    // cambiar de idioma: se guarda en el dispositivo y se vuelve a cargar la página en el nuevo (solo desde Ajustes: en la
    // pausa de la partida no sale, que perdería la partida)
    setLang(code) { if (!LANGS.includes(code)) return; try { localStorage.setItem(KEY, code); } catch (e) { /* sin almacenamiento */ } location.reload(); },
  };
  window.__ = (s) => tr(s); // (atajo para lo que se dibuja en lienzos)
})();
