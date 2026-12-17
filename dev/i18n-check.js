/* Anime Survivor — comprobar una traducción en el navegador (herramienta de desarrollo; no la carga el juego).
   Con el juego abierto en otro idioma (Ajustes → Accesibilidad), en la consola:
     await import('./dev/i18n-check.js').then((m) => m.crawl())
   abre el inicio, Novedades, cada pantalla (y cada pestaña de Ajustes) y una partida (pausa y subida de nivel), y
   devuelve los textos que siguen en español (los que están en tools/i18n-source.json, enteros o por sus plantillas),
   con dónde salen. */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let SRC = null, PATS = null;
async function load() {
  if (SRC) return;
  const list = await fetch('tools/i18n-source.json', { cache: 'no-store' }).then((r) => r.json());
  // (los que el diccionario deja igual a propósito, como los nombres, no cuentan)
  const js = await fetch('js/i18n/' + SS.I18N.lang + '.js', { cache: 'no-store' }).then((r) => r.text());
  const dict = JSON.parse(js.slice(js.indexOf('{'), js.lastIndexOf('}') + 1));
  SRC = new Set(list.filter((s) => !s.includes('{}') && dict[s] !== s));
  KEEP = new Set(Object.values(dict).map(norm));
  PATS = list.filter((s) => s.includes('{}') && dict[s] !== s && s.replace(/\{\}/g, '').replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ]/g, '').length >= 4)
    .map((s) => new RegExp('^' + s.split('{}').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)') + '$', 's'));
}
const norm = (s) => s.replace(/\s+/g, ' ').trim();
// (en japonés, coreano y chino, además, cualquier palabra en letras latinas que no sea un nombre de los que se dejan
// igual: así salen también los textos que no están en la lista, porque el extractor no los vio)
let KEEP = null;
const latinLeft = (t) => SS.I18N.cjk && /[a-záéíóúñ]{3,}/.test(t) && !KEEP.has(t);
// los textos en español que se ven ahora en la página
function spanish(where, out) {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue;
    if (!p.getClientRects().length) continue; // (oculto)
    const t = norm(n.data); if (!t || !/[A-Za-zÁÉÍÓÚáéíóúñ]{2}/.test(t)) continue;
    if (SRC.has(t) || PATS.some((re) => re.test(t)) || latinLeft(t)) out.set(t, (out.get(t) ? out.get(t) + ', ' : '') + where);
  }
  for (const el of document.querySelectorAll('[title],[placeholder],[aria-label]')) {
    if (!el.getClientRects().length) continue;
    for (const a of ['title', 'placeholder', 'aria-label']) { const v = el.getAttribute(a); if (v && (SRC.has(norm(v)) || latinLeft(norm(v)))) out.set(norm(v), (out.get(norm(v)) ? out.get(norm(v)) + ', ' : '') + where + ' [' + a + ']'); }
  }
}
export async function crawl() {
  await load();
  const out = new Map(), UI = SS.UI, $ = (s) => document.querySelector(s);
  UI.home(); await wait(600); spanish('inicio', out);
  const news = $('#tb-news'); if (news) { news.click(); await wait(300); spanish('novedades', out); news.click(); }
  const navs = [...document.querySelectorAll('#mainnav .dk-it')];
  for (let i = 1; i < navs.length; i++) {
    UI.home(); await wait(300);
    const b = document.querySelectorAll('#mainnav .dk-it')[i]; b.click(); await wait(700);
    const name = norm(b.textContent).slice(0, 20);
    spanish(name, out);
    // pestañas y filtros de la pantalla
    for (const t of document.querySelectorAll('#scr-body .set-tabs button, #scr-body .tabs button, #scr-body [data-tab]')) { t.click(); await wait(300); spanish(name + ' › ' + norm(t.textContent).slice(0, 14), out); }
  }
  // una partida: subida de nivel y pausa
  UI.home(); await wait(300);
  document.querySelectorAll('#mainnav .dk-it')[0].click(); await wait(2500);
  const G = UI.game && UI.game();
  if (G) {
    spanish('partida', out);
    G.levelUp(); await wait(600); spanish('subir de nivel', out);
    const card = document.querySelector('#modal .lvc'); if (card) card.click(); await wait(400);
    UI.togglePause(G); await wait(400); spanish('pausa', out);
    // (y sus pestañas de ajustes: Sonido, Controles y Accesibilidad)
    for (const t of ['sound', 'ctrl', 'access']) { const b = document.querySelector(`#pz-tabs .atab[data-tab="${t}"]`); if (b) { b.click(); await wait(250); spanish('pausa · ' + t, out); } }
    UI.togglePause(G); await wait(300);
    G.endRun(); await wait(2600); spanish('resultados', out);
    const back = document.querySelector('#modal button:not(#r-again)'); if (back) back.click(); await wait(500); // (a la aldea)
  }
  return [...out].map(([t, w]) => t + '   ← ' + w);
}
