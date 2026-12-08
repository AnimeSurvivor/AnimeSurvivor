// Acciones que mide traza.mjs (04-12-2026). Cada una: { name, act (JS que hace la acción: H.act(() => …) marca el
// momento y devuelve cuánto tarda su código), wait (ms que se mira después), pre / post (JS antes y después, sin medir) }
// setup: entra con una cuenta de prueba (solo en el perfil aparte de Edge) y le da ShuriKoins y llaves para comprar
export const setup = `(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  window.H = {
    nav: (t) => [...document.querySelectorAll('#mainnav .navi')].find((b) => b.textContent.includes(t)).click(),
    back: () => { const b = document.querySelector('#scr-back'); if (b && !document.querySelector('#screen').classList.contains('hidden')) b.click(); },
    act: (f) => { performance.mark('ACT_START'); const t = performance.now(); f(); return Math.round(performance.now() - t); },
  };
  if (document.querySelector('#lg-name') && document.querySelector('#menu').classList.contains('hidden')) {
    const n = document.querySelector('#lg-name'); n.value = 'Perfilado'; n.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#lg-go').click(); await sleep(1500);
  }
  SS.Save.data.ryo += 1e6; SS.Save.data.keys = Object.assign(SS.Save.data.keys || {}, { normal: 5 });
  return { menu: !document.querySelector('#menu').classList.contains('hidden'), w: innerWidth, h: innerHeight };
})()`;
const q = (s) => JSON.stringify(s);
const click = (sel) => `H.act(() => document.querySelector(${q(sel)}).click())`;
export const actions = [
  // la primera vez que se abre cada pantalla (lo que cuesta de más la primera vez)
  ...['Colecci', 'Tienda', 'Entrenamiento', 'Misiones', 'Récords', 'Ajustes'].map((s) => ({ name: 'primera-' + s, act: `H.act(() => H.nav('${s}'))`, post: 'H.back()', wait: 900 })),
  // menú
  { name: 'novedades-abrir', act: click('#tb-news'), post: `document.querySelector('#tb-news').click()`, wait: 900 },
  { name: 'fondo-pausar', act: click('#tb-bg'), post: `document.querySelector('#tb-bg').click()`, wait: 900 },
  // Colección
  { name: 'col-abrir', act: `H.act(() => H.nav('Colecci'))`, wait: 1200 },
  { name: 'col-elegir-tarjeta', act: `H.act(() => document.querySelectorAll('.cx-list .ccard')[6].click())`, wait: 1200 },
  { name: 'col-pestana-anime', act: click('.col-tabs .atab[data-anime="onepiece"]'), wait: 1200 },
  { name: 'col-pestana-todos', act: click('.col-tabs .atab[data-anime="all"]'), wait: 1200 },
  { name: 'col-filtro-rareza', act: click('[data-rar="2"]'), post: `document.querySelector('[data-rar="2"]').click()`, wait: 1200 },
  { name: 'col-tabla-tipos', act: click('#ch-tipos'), post: `document.querySelector('#tp-ok').click()`, wait: 1000 },
  { name: 'col-cerrar', act: `H.act(() => H.back())`, wait: 900 },
  // Tienda
  { name: 'tienda-abrir', act: `H.act(() => H.nav('Tienda'))`, wait: 1200 },
  { name: 'tienda-contenido', act: click('.shop [data-info]'), post: `document.querySelector('#si-close').click()`, wait: 1200 },
  { name: 'tienda-pestana', act: click('.shop .atab[data-anime="naruto"]'), post: `document.querySelector('.shop .atab[data-anime="all"]').click()`, wait: 1200 },
  { name: 'tienda-abrir-caja', act: click('.shop .bx-open:not(.off)'), wait: 4000 },
  { name: 'tienda-tras-caja', act: `H.act(() => { const b = document.querySelector('#case-anim button'); b && b.click(); })`, wait: 1500 },
  { name: 'tienda-cerrar', act: `H.act(() => { document.querySelector('#case-anim') && document.querySelector('#case-anim').classList.add('hidden'); H.back(); })`, wait: 900 },
  // Entrenamiento
  { name: 'entr-abrir', act: `H.act(() => H.nav('Entrenamiento'))`, wait: 1200 },
  // (desde el 05-12-2026, en pestañas: se abre en Habilidades; las mejoras están en Pasivas)
  { name: 'entr-ver-tecnica', act: click('.hb-list .ccard.tk:not(.sel)'), wait: 1200 },
  { name: 'entr-pestana-pasivas', act: click('#tr-tabs [data-tab="pas"]'), wait: 1200 },
  { name: 'entr-comprar-mejora', act: click('[data-t]'), post: `document.querySelector('#tr-tabs [data-tab="hab"]').click()`, wait: 1200 },
  { name: 'entr-cerrar', act: `H.act(() => H.back())`, wait: 900 },
  // Ajustes
  { name: 'ajustes-abrir', act: `H.act(() => H.nav('Ajustes'))`, wait: 900 },
  { name: 'ajustes-pestana', act: `H.act(() => document.querySelectorAll('#screen .tabs .btn, #screen [data-tab]')[1].click())`, post: 'H.back()', wait: 900 },
  // Partida (antes, un rato en el menú: ahí se prepara el mundo de la partida, ver Game.prepareNext)
  { name: 'menu-reposo', act: `H.act(() => {})`, wait: 3000 },
  { name: 'jugar', act: `H.act(() => H.nav('Jugar'))`, wait: 3000 },
  { name: 'partida-reposo', act: `H.act(() => {})`, wait: 1500 },
  { name: 'partida-subir-nivel', act: `H.act(() => SS.UI.game().gainXp(1e3))`, wait: 1200 },
  { name: 'partida-elegir-mejora', act: click('#modal .lvc'), wait: 1200 },
  { name: 'partida-pausa', act: `H.act(() => SS.UI.togglePause(SS.UI.game()))`, wait: 1000 },
  { name: 'partida-reanudar', act: `H.act(() => SS.UI.togglePause(SS.UI.game()))`, wait: 1000 },
  { name: 'partida-salir', act: `H.act(() => SS.UI.exitGame())`, wait: 1500 },
];
