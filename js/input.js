/* Anime Survivor — controles (Ajustes → Controles, 30-11-2026): teclas configurables, mando y su vibración
   - Teclado: cada acción (ACTIONS) tiene dos teclas; las de siempre, DEFAULT_KEYS. Las que cambia el jugador se guardan en
     d.settings.keys ({ acción: [tecla, otra] }, con e.key en minúsculas, así se ven como en su teclado). Una tecla solo
     puede ser de una acción: al ponerla en otra, se quita de la primera (bindKey). 1-4 quedan para elegir mejora.
   - Mando (Gamepad API, mapeo estándar: el de Xbox; los de PlayStation y Switch se ven igual en el navegador): poll() lo
     lee en cada fotograma de la partida (moverse con el joystick izquierdo o la cruceta; botones recién pulsados) y
     vibrate() lo hace vibrar si tiene motor y está activada la vibración (d.settings.padVib).
   El joystick táctil está en js/ui.js (setupTouch). */
(function () {
  'use strict';
  const SS = window.SS;
  const ACTIONS = [['up', 'Moverse arriba'], ['down', 'Moverse abajo'], ['left', 'Moverse a la izquierda'], ['right', 'Moverse a la derecha'], ['dash', 'Dash (con el Super Saiyan)'], ['pause', 'Pausa']];
  const DEFAULT_KEYS = { up: ['w', 'arrowup'], down: ['s', 'arrowdown'], left: ['a', 'arrowleft'], right: ['d', 'arrowright'], dash: [' ', 'shift'], pause: ['escape', 'p'] };
  const RESERVED = ['1', '2', '3', '4']; // (elegir mejora al subir de nivel)
  const NAMES = { ' ': 'Espacio', arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→', escape: 'Esc', shift: 'Mayús', control: 'Ctrl', alt: 'Alt', altgraph: 'Alt Gr', meta: 'Win', enter: 'Intro', tab: 'Tab', backspace: 'Retroceso', capslock: 'Bloq Mayús', insert: 'Insert', delete: 'Supr', home: 'Inicio', end: 'Fin', pageup: 'Re Pág', pagedown: 'Av Pág', contextmenu: 'Menú' };
  const keyName = (k) => (!k ? '—' : NAMES[k] || (k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1)));
  const keysOf = (s, a) => (s && s.keys && Array.isArray(s.keys[a]) ? s.keys[a] : DEFAULT_KEYS[a]);
  const has = (s, a, k) => keysOf(s, a).includes(k);
  // pone la tecla k en la acción a (hueco i: 0 la principal, 1 la otra); si era de otra acción, se quita de allí
  function bindKey(s, a, i, k) {
    const keys = s.keys || (s.keys = {});
    for (const [b] of ACTIONS) {
      const arr = keysOf(s, b).slice(), j = arr.indexOf(k);
      if (k !== null && j >= 0 && !(b === a && j === i)) { arr[j] = null; keys[b] = arr; }
    }
    const arr = keysOf(s, a).slice(); arr[i] = k; keys[a] = arr;
  }
  const resetKeys = (s) => { s.keys = {}; };
  // la tecla pulsada, como se guarda (e.key en minúsculas; «Dead» y similares no valen)
  const keyOf = (e) => { const k = (e.key || '').toLowerCase(); return k && k !== 'dead' && k !== 'unidentified' && k !== 'process' ? k : null; };

  // ---------- Mando ----------
  const PAD = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, back: 8, start: 9, ls: 10, rs: 11, up: 12, down: 13, left: 14, right: 15 };
  // lo que hace cada botón (para la lista de Ajustes → Controles)
  const PAD_MAP = [['Moverse', 'Joystick izquierdo o cruceta'], ['Dash (con el Super Saiyan)', 'A, LB o RB'], ['Pausa', 'Start (o Menú)'], ['En las ventanas (subir de nivel, pausa…)', 'Cruceta o joystick para elegir, A para aceptar y B para volver']];
  const DEAD = 0.22; // zona muerta del joystick
  let prev = [], prevDir = '';
  function pad() { const list = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of list) if (g && g.connected) return g; return null; }
  // el mando en este fotograma: mx, my (de −1 a 1; la cruceta, a tope), los botones recién pulsados (pressed) y las
  // direcciones recién pulsadas (nav: 'up', 'down', 'left', 'right', con la cruceta o con el joystick), o null sin mando
  function poll() {
    const g = pad(); if (!g) { prev = []; prevDir = ''; return null; }
    const held = g.buttons.map((x) => !!(x && (x.pressed || x.value > 0.5)));
    const pressed = new Set(); for (const n in PAD) if (held[PAD[n]] && !prev[PAD[n]]) pressed.add(n);
    prev = held;
    let mx = g.axes[0] || 0, my = g.axes[1] || 0; const L = Math.hypot(mx, my);
    if (L < DEAD) { mx = 0; my = 0; } else { const k = Math.min(1, (L - DEAD) / (1 - DEAD)) / L; mx *= k; my *= k; }
    if (held[PAD.left]) mx = -1; if (held[PAD.right]) mx = 1; if (held[PAD.up]) my = -1; if (held[PAD.down]) my = 1;
    // dirección para moverse por las ventanas: la que más pesa, al pasar de la mitad (una vez por empujón)
    const dir = Math.hypot(mx, my) < 0.5 ? '' : Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
    const nav = dir && dir !== prevDir ? dir : ''; prevDir = dir;
    return { id: g.id, mx, my, held, pressed, nav };
  }
  // vibración (si el mando tiene motores y está activada): strong / weak de 0 a 1, ms
  function vibrate(s, strong = 0.6, weak = 0.4, ms = 120) {
    if (s && s.padVib === false) return;
    const g = pad(), v = g && g.vibrationActuator;
    try { if (v && v.playEffect) v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {}); } catch (e) { /* sin vibración */ }
  }
  const canVibrate = () => { const g = pad(); return !!(g && g.vibrationActuator); };

  SS.Input = { ACTIONS, DEFAULT_KEYS, RESERVED, PAD_MAP, keyName, keysOf, has, bindKey, resetKeys, keyOf, pad, poll, vibrate, canVibrate };
})();
