/* Anime Survivor — iconos pixel art (jutsus, pasivas, equipo, monedas, botín). (Los símbolos de clan, c_*, se quitaron
   el 02-12-2026 con los clanes) */
(function () {
  'use strict';
  const SS = window.SS, PX = SS.PX;
  const { PBuf, dark, light } = PX;
  const K = '#1a1424', STEEL = '#b9c2cf', STEELD = '#6a7280', GOLD = '#ffc531', SKIN = '#f3c49c';

  function I(fn, w = 16, h = 16) { return () => { const P = new PBuf(w, h); fn(P); P.outline(0.75); return P.canvas(); }; }
  // ---- formas reutilizables ----
  function kunai(P, x0, y0, x1, y1, blade = STEEL) {
    const dx = x1 - x0, dy = y1 - y0;
    P.ring(x0, y0, 1.8, 1, '#8a8f9a');
    P.line(x0 + dx * 0.15, y0 + dy * 0.15, x0 + dx * 0.42, y0 + dy * 0.42, '#2c4aa6', 2);
    P.spike(x0 + dx * 0.42, y0 + dy * 0.42, x1, y1, 4, blade);
    P.line(x0 + dx * 0.5, y0 + dy * 0.5, x1, y1, light(blade, 0.5), 1);
  }
  function star(P, cx, cy, r, ri, n, c, rot = 0) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, rr = i % 2 ? ri : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    P.poly(pts, c);
  }
  function shuriken(P, cx, cy, r, c = STEEL) { star(P, cx, cy, r, r * 0.38, 4, c, Math.PI / 4); P.circle(cx, cy, Math.max(1, r * 0.22), K); P.set(cx - r * 0.3, cy - r * 0.3, light(c, 0.6)); }
  function flame(P, cx, cy, s, c1, c2, c3) {
    P.ellipse(cx, cy + s * 0.25, s * 0.55, s * 0.45, c1);
    P.spike(cx, cy, cx - s * 0.1, cy - s * 0.9, s * 0.9, c1);
    P.spike(cx - s * 0.3, cy + s * 0.1, cx - s * 0.55, cy - s * 0.5, s * 0.4, c1);
    P.spike(cx + s * 0.3, cy + s * 0.1, cx + s * 0.5, cy - s * 0.4, s * 0.4, c1);
    P.ellipse(cx, cy + s * 0.3, s * 0.33, s * 0.3, c2);
    P.spike(cx, cy + s * 0.1, cx, cy - s * 0.4, s * 0.45, c2);
    if (c3) P.ellipse(cx, cy + s * 0.35, s * 0.15, s * 0.15, c3);
  }
  function eye(P, cx, cy, rx, ry, iris, pupil, sclera = '#f4f2ea') {
    P.ellipse(cx, cy, rx, ry, sclera); P.circle(cx, cy, ry * 0.95, iris); if (pupil) P.circle(cx, cy, ry * 0.35, pupil);
  }
  function scroll(P, x, y, w, h, paper, cap) {
    P.rect(x, y, w, h, paper); P.rect(x, y, w, 1, light(paper, 0.4)); P.rect(x - 1, y - 1, 2, h + 2, cap); P.rect(x + w - 1, y - 1, 2, h + 2, cap);
  }
  function xpScroll(c) { return I((P) => { P.rect(4, 4, 8, 8, '#f2e6c8'); P.rect(4, 4, 8, 1, '#fff6dc'); P.rect(2, 3, 2, 10, c); P.rect(12, 3, 2, 10, c); P.line(6, 7, 10, 7, dark(c, 0.3), 1); P.line(6, 9, 9, 9, dark(c, 0.3), 1); P.set(3, 2, light(c, 0.4)); P.set(13, 2, light(c, 0.4)); }, 16, 16); }

  // medalla con su cinta (las de la Maestría, 10-12-2026): la cinta en V de dos colores arriba y el disco de metal abajo,
  // con un aro más oscuro y una estrella clara en el centro
  function medal(P, m, md, ra, rb) {
    P.poly([[3, 0], [7, 0], [9.5, 7], [6, 7]], ra); P.poly([[9, 0], [13, 0], [10, 7], [6.5, 7]], rb);
    P.line(4, 0, 7, 6, light(ra, 0.35), 1);
    P.circle(8, 10.5, 5.2, md); P.circle(8, 10.5, 4.2, m);
    star(P, 8, 10.7, 3.2, 1.4, 5, light(m, 0.55), -Math.PI / 2);
    P.set(6, 8, light(m, 0.7));
  }
  const list = {
    // ---------- Jutsus ----------
    // botín (sello explosivo)
    i_bomb: I((P) => { P.rect(5, 2, 7, 12, '#f2e6c8'); P.line(8, 4, 8, 12, '#c8282e', 1); P.line(6, 6, 10, 6, '#c8282e', 1); P.line(6, 9, 10, 10, '#c8282e', 1); P.ellipse(8, 3, 3, 1.5, '#ff9a3a'); P.set(8, 1, '#ffe45a'); }),
    // ---------- Habilidades pasivas (perfiles de mejora; provisionales hasta que tengan diseño: ver js/data/jutsus.js) ----------
    // (Las 8 ya tienen icono con diseño, assets/passives/<id>/icono.png, que los sustituye en todo el juego: estos pixelados
    // solo se ven en un lienzo mientras carga y vuelven si una pasiva se queda sin `icon`.)
    // Potencia (potencia): estallido rojo con el centro dorado
    p_potencia: I((P) => { star(P, 8, 8, 7.5, 3.5, 8, '#e0301e', Math.PI / 8); star(P, 8, 8, 4.5, 2.2, 8, '#ff9a2a', Math.PI / 8); P.circle(8, 8, 1.8, '#fff2a0'); }),
    // Agilidad (velocidad): rayo celeste con estelas
    p_velocidad: I((P) => { P.poly([[10, 1], [4, 9], [8, 9], [6, 15], [13, 6], [9, 6], [12, 1]], '#3ab8f0'); P.line(10, 2, 6, 8, '#bff0ff', 1); P.line(1, 4, 4, 4, '#e8e8f0', 1); P.line(0, 8, 3, 8, '#e8e8f0', 1); P.line(1, 12, 4, 12, '#e8e8f0', 1); }),
    // Bolsa imantada (imán): imán de herradura con puntas de acero
    p_iman: I((P) => { P.ring(8, 7, 5.5, 3, '#d8282e'); for (let y = 7; y < 16; y++) for (let x = 0; x < 16; x++) P.clear(x, y); P.rect(2, 7, 3, 4, '#d8282e'); P.rect(11, 7, 3, 4, '#d8282e'); P.rect(2, 11, 3, 3, STEEL); P.rect(11, 11, 3, 3, STEEL); P.set(3, 4, '#ff7a7a'); }),
    // Regeneración (síntesis): corazón con una cruz verde
    p_regeneracion: I((P) => { P.circle(5, 6, 3.6, '#e0303a'); P.circle(11, 6, 3.6, '#e0303a'); P.poly([[1.6, 7], [14.4, 7], [8, 14.5]], '#e0303a'); P.rect(7, 4, 2, 7, '#7aff8a'); P.rect(5, 6, 6, 2, '#7aff8a'); P.set(4, 4, '#ff9aa0'); }),
    // Vitalidad (vitalidad): corazón granate con una flecha dorada hacia arriba
    p_vitalidad: I((P) => { P.circle(5, 6, 3.8, '#b81a34'); P.circle(11, 6, 3.8, '#b81a34'); P.poly([[1.3, 7], [14.7, 7], [8, 15]], '#b81a34'); P.circle(5, 6, 2.4, '#e0303a'); P.circle(11, 6, 2.4, '#e0303a'); P.poly([[8, 3], [11.6, 7.2], [9.2, 7.2], [9.2, 11.6], [6.8, 11.6], [6.8, 7.2], [4.4, 7.2]], '#ffd84a'); P.line(8, 4, 8, 11, '#fff2a0', 1); P.set(4, 4, '#ff9aa0'); }),
    // Sabelotodo (aprendizaje): pergamino azul con una flecha hacia arriba
    p_aprendizaje: I((P) => { scroll(P, 3, 3, 10, 10, '#f2e6c8', '#3a8dff'); P.poly([[8, 4], [11.5, 8], [9, 8], [9, 12], [7, 12], [7, 8], [4.5, 8]], '#2aa84a'); }),
    // Armadura (coraza): escudo de acero con remaches
    p_armadura: I((P) => { P.poly([[2, 2], [14, 2], [14, 8], [8, 15], [2, 8]], STEELD); P.poly([[4, 4], [12, 4], [12, 8], [8, 13], [4, 8]], STEEL); P.line(8, 4, 8, 12, '#e8eef6', 1); for (const [x, y] of [[3, 3], [13, 3]]) P.set(x, y, '#e8eef6'); }),
    // Manos ágiles (velocidad de casteo): reloj de arena con estelas de velocidad
    p_casteo: I((P) => { P.rect(5, 1, 10, 2, '#a8743a'); P.rect(5, 13, 10, 2, '#a8743a'); P.poly([[6, 3], [14, 3], [10, 8]], '#bff0ff'); P.poly([[10, 8], [6, 13], [14, 13]], '#bff0ff'); P.poly([[8, 5], [12, 5], [10, 7.5]], '#ffd84a'); P.poly([[10, 10], [7.5, 13], [12.5, 13]], '#ffd84a'); P.set(10, 9, '#ffd84a'); P.line(0, 5, 3, 5, '#e8e8f0', 1); P.line(1, 8, 4, 8, '#e8e8f0', 1); P.line(0, 11, 3, 11, '#e8e8f0', 1); }),
    // ---------- Pasivas antiguas (ya no se ofrecen; su icono lo usa el objeto imán mientras carga el suyo) ----------
    // (las demás, p_fortaleza, p_chakra, p_pies…, sin uso, se quitaron el 02-12-2026; p_sharingan, el ojo de Puntos
    // Vitales en el Entrenamiento, el 07-12-2026: desde entonces es i_vital, el Rinnegan del usuario)
    p_byakugan: I((P) => { eye(P, 8, 8, 7, 4.5, '#d8d0f0', null, '#ffffff'); P.set(3, 4, '#a99fd0'); P.set(2, 3, '#a99fd0'); P.set(13, 4, '#a99fd0'); P.set(14, 3, '#a99fd0'); }),
    // ---------- Monedas, botín y objetos de partida ----------
    // ShuriKoin (clave `ryo`): shuriken dorado de 4 aspas curvas con el agujero en el centro. Solo se ve en los lienzos
    // hasta que carga su ilustración (assets/ui/icons/shurikoin.png, ver ART abajo)
    ryo: I((P) => {
      const blade = [[-2.6, 0.4], [-1.6, -4], [2.4, -7.6], [1.1, -3.4], [2.6, 0.4]];
      for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); P.poly(blade.map(([x, y]) => [8 + x * c - y * s, 8 + x * s + y * c]), k % 2 ? '#e8a018' : GOLD); }
      P.circle(8, 8, 2.8, GOLD); P.circle(8, 8, 1.3, '#5a3408'); P.set(7, 3, '#fff2a0'); P.set(4, 7, '#fff2a0');
    }),
    // (el ticket de invocación ya no existe desde el 01-12-2026; su icono pixelado, que siguió un día para las entradas
    // antiguas de Novedades, se quitó el 02-12-2026; el ilustrado, en _retirado/invocacion/)
    ramen: I((P) => { P.ellipse(8, 7, 7, 2.5, '#f6d07a'); for (let x = 3; x < 14; x += 2) P.set(x, 7, '#e8b850'); P.circle(11, 6, 1.8, '#ffffff'); P.set(11, 6, '#ff7ab0'); P.rect(4, 5, 3, 2, '#c86a3a'); P.poly([[1, 8], [15, 8], [12, 14], [4, 14]], '#c8282e'); P.line(2, 9, 14, 9, '#1a1424', 1); P.line(4, 12, 12, 12, '#ffd84a', 1); P.line(12, 1, 6, 6, '#c9a46c', 1); P.line(14, 2, 8, 6, '#c9a46c', 1); }),
    // (i_pill, el icono de la Píldora de soldado, se quitó con ella el 21-11-2026)
    // pergaminos de experiencia: ya solo mientras carga el orbe de experiencia (XP_ORB en js/game.js)
    xp1: xpScroll('#3ecf5a'), xp2: xpScroll('#3a8dff'), xp3: xpScroll('#c8282e'), xp4: xpScroll('#ffc531'),
    i_dice: list_dice(),
    // ---------- Técnicas pasivas (11-12-2026; provisionales, de Claude) ----------
    // (Desde el 12-12-2026 las 4 tienen icono con diseño del usuario, assets/attacks/<id>/icono.png: su `icon` en
    // SS.TEC_PASIVAS, js/data/jutsus.js, que los sustituye en todo el juego; estos pixelados solo se ven en un lienzo
    // mientras carga.) Cada una de su color (los del usuario: verde, azul, morado y rojo). Impulso (velocidad): una flecha doble con
    // estelas sobre un disco verde
    j_impulso: I((P) => {
      P.circle(16, 16, 14.5, '#1f7a34'); P.circle(16, 16, 12.5, '#3ecf5a'); P.ellipse(13, 11, 7, 4, '#6fe486');
      P.poly([[9, 8], [17, 16], [9, 24], [13, 24], [21, 16], [13, 8]], '#f4fff2');
      P.poly([[16, 8], [24, 16], [16, 24], [20, 24], [28, 16], [20, 8]], '#d9ffd8');
      for (const [y, l] of [[11, 4], [16, 6], [21, 4]]) P.line(2, y, 2 + l, y, '#f4fff2', 1);
    }, 32, 32),
    // Robustez (menos daño recibido): un escudo azul con su borde claro y una estrella en el centro
    j_robustez: I((P) => {
      P.poly([[4, 5], [16, 1], [28, 5], [27, 17], [16, 30], [5, 17]], '#1f4fa8');
      P.poly([[7, 7], [16, 4], [25, 7], [24, 16], [16, 26], [8, 16]], '#3a8dff');
      P.poly([[7, 7], [16, 4], [16, 26], [8, 16]], '#5aa6ff');
      star(P, 16, 15, 6.5, 2.8, 4, '#e8f2ff', 0); P.circle(16, 15, 1.4, '#ffffff');
    }, 32, 32),
    // Concentración (Ataque Mágico): un orbe morado con un remolino de energía y destellos
    j_concentracion: I((P) => {
      P.circle(16, 16, 13.5, '#4a1a8a'); P.circle(16, 16, 11.5, '#8a3ae0'); P.circle(16, 16, 8, '#b06aff');
      P.ring(16, 16, 5, 1.4, '#e2c8ff'); P.line(16, 16, 21, 13, '#e2c8ff', 1); P.circle(16, 16, 2.2, '#ffffff');
      P.ellipse(12, 10, 3, 2, '#d8b8ff');
      for (const [x, y] of [[3, 4], [28, 6], [27, 27], [5, 26]]) { P.set(x, y, '#f0e0ff'); P.set(x + 1, y, '#b06aff'); P.set(x, y + 1, '#b06aff'); }
    }, 32, 32),
    // Frenesí (Ataque): tres zarpazos blancos sobre un estallido rojo
    j_frenesi: I((P) => {
      star(P, 16, 16, 15, 7, 8, '#a8141e', Math.PI / 8); star(P, 16, 16, 11.5, 5.5, 8, '#e8323a', 0); P.circle(16, 16, 5, '#ff7a5a');
      for (const d of [-6, 0, 6]) { P.line(9 + d, 25, 21 + d, 6, '#ffffff', 2); P.line(10 + d, 25, 21 + d, 8, '#ffd0c8', 1); }
    }, 32, 32),
    // Meditación (17-12-2026; vida por segundo): una gota turquesa con una cruz blanca dentro de un aro
    j_meditacion: I((P) => {
      P.ellipse(16, 24, 14, 5, '#0b5a5e'); P.ellipse(16, 24, 12.5, 3.8, '#22c8c0');
      P.poly([[16, 2], [24, 14], [25, 20], [21, 26], [16, 27], [11, 26], [7, 20], [8, 14]], '#0d6a70');
      P.poly([[16, 5], [22, 15], [23, 20], [20, 24], [16, 25], [12, 24], [9, 20], [10, 15]], '#5fe8da');
      P.rect(15, 13, 3, 9, '#ffffff'); P.rect(12, 16, 9, 3, '#ffffff'); P.set(12, 11, '#e0fffa');
    }, 32, 32),
    // Furia (17-12-2026; Ataque, se carga deprisa): una llama naranja con dos flechas de subida
    j_furia: I((P) => {
      flame(P, 13, 19, 12, '#ff6a14', '#ffb43c', '#fff0c0');
      for (const y of [7, 14]) { P.line(22, y + 4, 26, y, '#ff8a1e', 2); P.line(26, y, 30, y + 4, '#ff8a1e', 2); }
    }, 32, 32),
    // ---------- Mejoras nuevas del Entrenamiento (09-12-2026; provisionales, de Claude, hasta que tengan diseño) ----------
    // (Desde el 14-12-2026, las cuatro tienen el diseño del usuario: ver ART, abajo. Estas solo se ven en un lienzo hasta
    // que carga la ilustración)
    // Destello Negro (daño de los críticos): rayos negros sobre un estallido rojo, como el Kokusen
    i_destello: I((P) => {
      star(P, 16, 16, 15, 6, 8, '#d8203a', Math.PI / 8); star(P, 16, 16, 11, 4.5, 8, '#ff6a6a', 0); P.circle(16, 16, 5, '#ffd0d0');
      P.poly([[19, 1], [9, 15], [15, 15], [10, 31], [24, 12], [17, 12], [22, 1]], '#0c0610');
      P.line(20, 3, 12, 14, '#5a0a18', 1); P.line(17, 15, 13, 26, '#5a0a18', 1);
      for (const [x, y] of [[4, 8], [27, 22], [5, 25], [27, 6]]) { P.rect(x, y, 2, 2, '#0c0610'); P.set(x + 2, y - 1, '#0c0610'); }
    }, 32, 32),
    // Ultra Instinto (esquiva): un aura plateada y azul, con estelas de un movimiento rápido a un lado
    i_instinto: I((P) => {
      flame(P, 18, 17, 15, '#5a8ae8', '#b8d8ff', '#ffffff');
      for (const [y, l] of [[9, 7], [14, 9], [19, 6], [24, 8]]) P.line(1, y, 1 + l, y, '#dcecff', 1);
      for (const [x, y] of [[28, 6], [6, 4], [29, 26]]) P.set(x, y, '#ffffff');
    }, 32, 32),
    // Codicia de Nami (ShuriKoins): un saco de dinero con un shuriken dorado y monedas al lado
    i_fortuna: I((P) => {
      P.ellipse(14, 21, 10, 9, '#c98a3a'); P.ellipse(12, 19, 6, 5, '#e0a45a'); P.rect(10, 8, 8, 5, '#c98a3a'); P.poly([[8, 4], [20, 4], [17, 9], [11, 9]], '#c98a3a');
      P.rect(9, 11, 10, 2, '#6a3a14');
      star(P, 14, 21, 5.5, 2.2, 4, GOLD, Math.PI / 4); P.circle(14, 21, 1.2, '#6a3a14');
      for (const y of [28, 25, 22]) { P.ellipse(26, y, 4.5, 2, '#e8a018'); P.ellipse(26, y - 0.6, 4.5, 1.6, GOLD); }
      P.set(25, 20, '#fff2a0'); P.set(11, 6, '#f0c080');
    }, 32, 32),
    // Mil Técnicas (empezar con 2 habilidades): dos pergaminos de técnicas, uno sobre otro, y una estrella dorada
    i_miltecnicas: I((P) => {
      scroll(P, 4, 4, 18, 11, '#e8dcbc', '#c8282e'); P.line(7, 8, 19, 8, '#8a6a4a', 1); P.line(7, 11, 16, 11, '#8a6a4a', 1);
      scroll(P, 10, 16, 18, 11, '#f2e6c8', '#2c4aa6'); P.line(13, 20, 25, 20, '#4a4f5c', 1); P.line(13, 23, 22, 23, '#4a4f5c', 1);
      star(P, 25, 7, 5.5, 2.4, 5, GOLD, -Math.PI / 2); P.set(25, 5, '#fff2a0');
    }, 32, 32),
    // Fūinjutsu (sellar habilidades): un sello de papel (ofuda) con su espiral roja
    i_fuin: I((P) => {
      P.poly([[9, 2], [23, 2], [23, 30], [9, 30]], '#f2e6c8'); P.rect(9, 2, 14, 1, '#fffaf0');
      P.rect(10, 3, 1, 26, '#c8282e'); P.rect(21, 3, 1, 26, '#c8282e');
      P.ring(16, 12, 5, 1.2, '#c8282e'); P.ring(16, 12, 2.4, 1.2, '#c8282e'); P.line(16, 12, 21, 12, '#c8282e', 1);
      P.line(13, 20, 19, 20, '#1a1424', 1); P.line(16, 19, 16, 27, '#1a1424', 1); P.line(13, 24, 19, 24, '#1a1424', 1); P.line(14, 27, 18, 27, '#1a1424', 1);
    }, 32, 32),
    // Segundo movimiento inicial (10-12-2026; provisional, de Claude; desde esa noche, el diseño del usuario: ART): un remolino de técnica morado, como el del
    // Movimiento Inicial, con una placa dorada con un «2»
    i_segundo: I((P) => {
      P.circle(14, 14, 12.5, '#5a2a9a'); P.circle(14, 14, 10.5, '#7a3ac8');
      P.ring(14, 14, 7.5, 1.6, '#c8a0ff'); P.ring(14, 14, 4, 1.4, '#e8d8ff'); P.line(14, 14, 21, 12, '#e8d8ff', 1);
      star(P, 14, 14, 4, 1.8, 5, GOLD, -Math.PI / 2);
      P.circle(24, 24, 7.5, '#a8741c'); P.circle(24, 24, 6.3, GOLD); P.set(21, 20, '#fff2a0');
      P.map(['###.', '...#', '...#', '.##.', '#...', '#...', '####'], 22, 21, { '#': '#4a2c08' });
    }, 32, 32),
    // Objeto inicial (10-12-2026; provisional, de Claude; desde esa noche, el diseño del usuario: ART): una bolsa ninja de cuero con un orbe de chakra que brilla
    // asomando por arriba
    i_objeto: I((P) => {
      P.circle(16, 9, 6.5, '#ffb03a'); P.circle(16, 9, 4.6, '#ffe07a'); P.circle(15, 8, 1.6, '#fffbe0');
      P.ellipse(16, 22, 11.5, 8.5, '#8a5428'); P.ellipse(14, 20, 7, 5, '#a8693a');
      P.rect(7, 13, 18, 4, '#6a3c1a'); P.rect(7, 13, 18, 1, '#8a5428');
      P.rect(14, 12, 4, 6, GOLD); P.rect(15, 13, 2, 4, '#a8741c');
      for (const [x, y] of [[5, 4], [26, 3], [27, 11], [4, 12]]) { P.set(x, y, '#fff2a0'); P.set(x + 1, y, '#ffc531'); }
    }, 32, 32),
    // cuenta del jugador (barra superior, junto a su nombre): silueta blanca con contorno oscuro, copiada píxel a píxel
    // del dibujo que nos pasaron (cabeza octogonal y hombros escalonados). Ya trae su contorno: sin el automático (I)
    i_user: () => {
      const P = new PBuf(16, 16);
      P.map([
        '................',
        '......####......',
        '.....#oooo#.....',
        '....#oooooo#....',
        '....#oooooo#....',
        '....#oooooo#....',
        '....#oooooo#....',
        '....#oooooo#....',
        '.....#oooo#.....',
        '....########....',
        '...#oooooooo#...',
        '..#oooooooooo#..',
        '.#oooooooooooo#.',
        '.#oooooooooooo#.',
        '.##############.',
        '................',
      ], 0, 0, { '#': '#160b1e', o: '#fcfcfc' });
      return P.canvas();
    },
    i_skull: I((P) => { P.circle(8, 7, 6, '#ece8e0'); P.rect(5, 11, 6, 4, '#ece8e0'); P.circle(5.5, 7, 1.8, K); P.circle(10.5, 7, 1.8, K); P.set(8, 10, K); for (let x = 5; x <= 10; x += 2) P.set(x, 14, K); }),
    i_lock: I((P) => { P.ring(8, 6, 4, 1.5, '#9aa3b2'); P.rect(3, 7, 10, 8, GOLD); P.rect(7, 9, 2, 4, '#5a3a10'); }),
    i_star: I((P) => star(P, 8, 8.5, 7.5, 3.2, 5, GOLD, -Math.PI / 2)),
    i_clock: I((P) => { P.circle(8, 8, 7, '#ece8e0'); P.ring(8, 8, 7, 1, '#6a7280'); P.line(8, 8, 8, 3, K, 1); P.line(8, 8, 11, 9, K, 1); }),
    i_scroll: I((P) => { scroll(P, 3, 4, 10, 8, '#f2e6c8', '#2c4aa6'); P.line(5, 7, 11, 7, '#4a4f5c', 1); P.line(5, 9, 10, 9, '#4a4f5c', 1); }),
    i_trophy: I((P) => { P.poly([[3, 2], [13, 2], [12, 8], [8, 10], [4, 8]], GOLD); P.rect(7, 10, 2, 3, '#e0a020'); P.rect(5, 13, 6, 2, '#a07010'); P.ring(2.5, 5, 2, 1, GOLD); P.ring(13.5, 5, 2, 1, GOLD); }),
    i_gear: I((P) => { star(P, 8, 8, 7.5, 5.5, 8, '#9aa3b2'); P.circle(8, 8, 2.5, '#3a3f4c'); }),
    i_bolt: I((P) => P.poly([[9, 0], [3, 9], [7, 9], [5, 16], [13, 6], [9, 6], [11, 0]], '#ffd84a')),
    i_ninja: I((P) => { P.circle(8, 6, 5, SKIN); P.rect(3, 4, 10, 2, '#2c4aa6'); P.rect(6, 3, 4, 3, '#c7ccd6'); P.rect(4, 11, 8, 5, '#f07c1c'); star(P, 8, 2, 5, 2.5, 6, '#f7cf36', -Math.PI / 2); }),
    i_mission: I((P) => { scroll(P, 3, 3, 10, 10, '#f2e6c8', '#c8282e'); P.rect(6, 6, 4, 4, '#c8282e'); P.set(7, 7, '#ffffff'); P.set(8, 8, '#ffffff'); }),
    i_album: I((P) => { P.rect(2, 2, 12, 13, '#8a3a2a'); P.rect(2, 2, 12, 1, '#b85a3a'); P.rect(2, 2, 2, 13, '#5a2418'); for (const [x, y, c] of [[6, 4, '#f7cf36'], [10, 4, '#2c4aa6'], [6, 9, '#f59ac0'], [10, 9, '#d4d8de']]) { P.rect(x - 1, y, 4, 4, '#f2e6c8'); P.rect(x, y + 1, 2, 2, c); } }),
    // pestañas de Ajustes (30-11-2026): Sonido (altavoz con ondas), Gráficos (pantalla), Controles (mando), Accesibilidad
    // (globo: el idioma) y Acerca de («i»); Cuenta usa i_user
    i_sound: I((P) => { P.rect(2, 6, 3, 5, '#c7ccd6'); P.poly([[5, 6], [9, 2], [9, 14], [5, 10]], '#e6e8ee'); P.line(11, 6, 11, 10, '#ffd84a', 1); P.line(13, 4, 13, 12, '#ffd84a', 1); }),
    i_screen: I((P) => { P.rect(1, 2, 14, 10, '#3a3f4c'); P.rect(2, 3, 12, 8, '#3a8dff'); P.rect(3, 4, 5, 2, '#9ad0ff'); P.rect(7, 12, 2, 2, '#3a3f4c'); P.rect(4, 14, 8, 1, '#5a6070'); }),
    i_pad: I((P) => { P.ellipse(8, 9, 7.5, 4.5, '#9aa3b2'); P.rect(3, 8, 3, 1, '#2a2a3a'); P.rect(4, 7, 1, 3, '#2a2a3a'); P.set(11, 7, '#e0303a'); P.set(12, 9, '#3a8dff'); P.set(10, 9, '#3ecf5a'); P.set(11, 10, '#ffd84a'); }),
    // (Accesibilidad: hasta el 07-12-2026 era un globo, i_globe; desde entonces, el dibujo del usuario)
    i_access: I((P) => { P.circle(8, 8, 7, '#3a8dff'); P.ring(8, 8, 4, 1, '#9ad0ff'); P.line(8, 1, 8, 15, '#9ad0ff', 1); P.line(1, 8, 15, 8, '#9ad0ff', 1); }),
    i_info: I((P) => { P.circle(8, 8, 7, '#3a8dff'); P.rect(7, 7, 2, 5, '#ffffff'); P.rect(7, 4, 2, 2, '#ffffff'); }),
    // Maestría (10-12-2026; ver js/data/maestria.js): i_maestria, su botón de la barra superior (una medalla dorada con la
    // cinta morada y roja), y las cuatro recompensas: m_foto (una foto con un personaje sobre fondo de cielo), m_titulo
    // (una corona dorada con joyas), m_marco (la medalla de plata, con la cinta azul) y m_aura (la medalla de oro, con la
    // cinta roja, entre rayos de luz)
    i_maestria: I((P) => medal(P, '#ffc531', '#c88a10', '#8a5ae0', '#e0303a')),
    // Pruebas de Dominio (11-12-2026; ver js/data/dominio.js): un escudo dorado con las tres gemas de sus niveles (verde,
    // azul y morada: Despertar, Evolución y Trascendencia)
    i_dominio: I((P) => {
      P.poly([[1.5, 1], [14.5, 1], [14.5, 8], [8, 15.5], [1.5, 8]], '#c88a10');
      P.poly([[2.5, 2], [13.5, 2], [13.5, 7.6], [8, 14], [2.5, 7.6]], '#ffc531');
      P.poly([[3.5, 3], [12.5, 3], [12.5, 7.3], [8, 12.6], [3.5, 7.3]], '#3a1f5c');
      P.circle(5.8, 5.6, 1.7, '#3ecf5a'); P.circle(10.2, 5.6, 1.7, '#3a8dff'); P.circle(8, 9.4, 1.7, '#b35cff');
      P.set(5, 5, '#c8ffd0'); P.set(9, 5, '#cfe6ff'); P.set(7, 9, '#ecd0ff');
    }),
    m_foto: I((P) => {
      P.rect(1, 1, 14, 14, '#f4f0e6'); P.rect(2, 2, 12, 9, '#7cc8ff'); P.rect(2, 2, 12, 2, '#a8dcff');
      P.circle(11.5, 4.5, 1.6, '#ffd84a'); P.rect(2, 9, 12, 2, '#5ac85a');
      P.circle(7, 5.5, 1.8, '#f3c49c'); P.rect(6, 3.5, 2, 1, '#3a2a4a'); P.rect(5, 7, 4, 3, '#e0303a'); P.rect(5, 10, 4, 1, '#3a2a4a');
      P.rect(1, 12, 14, 3, '#f4f0e6'); P.line(4, 13, 11, 13, '#c8c0b0', 1);
    }),
    m_titulo: I((P) => {
      P.poly([[1.5, 13], [1.5, 4.5], [5, 8.5], [8, 2.5], [11, 8.5], [14.5, 4.5], [14.5, 13]], '#ffc531');
      P.rect(2, 11, 12, 3, '#d89a18'); P.line(3, 12, 13, 12, '#ffe27a', 1);
      P.circle(2, 4, 1.3, '#e0303a'); P.circle(8, 2, 1.3, '#3a8dff'); P.circle(14, 4, 1.3, '#e0303a');
      P.set(5, 12, '#e0303a'); P.set(8, 12, '#3ecf5a'); P.set(11, 12, '#e0303a'); P.line(8, 5, 8, 9, '#fff2a0', 1);
    }),
    m_marco: I((P) => medal(P, '#d8dee8', '#8a93a3', '#3a8dff', '#2a5ab8')),
    m_aura: I((P) => {
      star(P, 8, 10.5, 7.8, 5, 12, '#ffe27a', 0.13);
      medal(P, '#ffc531', '#c88a10', '#e0303a', '#a81a2a');
    }),
    // (Reliquias dimensionales: se quitaron el 21-11-2026, sus iconos en _retirado/reliquias-dimensionales/; r_kyubi, que
    // siguió para unas entradas de Novedades, el 02-12-2026. Los símbolos de clan, c_*, de Naruto, One Piece, Dragon Ball
    // y Jujutsu Kaisen, también el 02-12-2026, con los clanes)
    // ---------- Emblemas de las secciones de anime (32x32) ----------
    a_onepiece: I((P) => {
      P.circle(16, 16, 14, '#1a1a22');
      P.line(6, 27, 26, 9, '#f2f0ea', 2); P.line(6, 9, 26, 27, '#f2f0ea', 2);
      P.ellipse(16, 18, 6.5, 6, '#f2f0ea'); P.rect(13, 22, 6, 4, '#f2f0ea'); P.circle(13.5, 18.5, 1.7, '#1a1a22'); P.circle(18.5, 18.5, 1.7, '#1a1a22'); P.set(16, 21, '#1a1a22'); P.set(14, 25, '#1a1a22'); P.set(17, 25, '#1a1a22');
      P.ellipse(16, 13, 12, 2.4, '#e8c860'); P.ellipse(16, 10.5, 6.5, 4, '#e8c860'); P.rect(10, 11, 12, 2, '#c8282e'); P.set(12, 9, '#fff2a0'); P.set(13, 8, '#fff2a0');
    }, 32, 32),
    a_dragonball: I((P) => { P.circle(16, 16, 14, '#ff9a1a'); P.circle(14, 13, 10, '#ffb84a'); P.circle(11, 10, 3.5, '#fff2c0'); for (const [x, y] of [[16, 15], [11, 20], [21, 20], [20, 10]]) star(P, x, y, 3, 1.3, 5, '#d8281e', -Math.PI / 2); }, 32, 32),
    a_jjk: I((P) => { P.circle(16, 16, 14, '#1a1028'); P.ring(16, 16, 14, 1, '#8a5ae0'); flame(P, 16, 18, 15, '#5a2aa8', '#8a5ae0', '#d8c8ff'); P.ellipse(16, 18, 4, 2.4, '#1a1028'); P.circle(16, 18, 1.6, '#d81e3a'); P.line(8, 26, 24, 26, '#8a5ae0', 1); }, 32, 32),
    // ---------- Prestigio, Voluntad legendaria (16-12-2026; js/data/prestigio.js) ----------
    // la estrella del prestigio, de 24 × 24, tallada como una gema (cada punta, con su cara clara hacia la luz, arriba a la
    // izquierda, y la oscura hacia abajo): pr_emb, la de la izquierda, morada (pr_emb0, apagada, sin ningún prestigio);
    // pr_next, la del siguiente, a la derecha, gris con un «+» (pr_next_on: ya se puede conseguir, encendida)
    pr_emb: I((P) => gemStar(P, '#9c5cff', '#fff3c4'), 24, 24),
    pr_emb0: I((P) => gemStar(P, '#3b4270', '#8d93c8'), 24, 24),
    pr_next: I((P) => { gemStar(P, '#9298b8', '#eceef8', 0.86); plus(P, '#e9e7f5'); }, 24, 24),
    pr_next_on: I((P) => { gemStar(P, '#b57cff', '#fff3c4', 0.86); plus(P, '#ffe17a'); }, 24, 24),
  };
  // (la estrella tallada: diez triángulos del centro a las puntas, cada uno con la luz que le toca por hacia dónde mira, y
  // un brillo en el centro. k: su tamaño, de 0 a 1)
  function gemStar(P, base, glint, k = 1) {
    const cx = 12, cy = 12.8, R = 11.4 * k, r = 4.7 * k, rot = -Math.PI / 2, pts = [];
    for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5, rr = i % 2 ? r : R; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    for (let i = 0; i < 10; i++) {
      const A = pts[i], B = pts[(i + 1) % 10], mx = (A[0] + B[0]) / 2 - cx, my = (A[1] + B[1]) / 2 - cy, L = Math.hypot(mx, my) || 1;
      const lit = (-mx * 0.62 - my * 0.785) / L; // (hacia la luz, de −1 a 1)
      P.poly([[cx, cy], A, B], lit > 0.35 ? light(base, 0.42) : lit > -0.1 ? light(base, 0.12) : lit > -0.55 ? dark(base, 0.18) : dark(base, 0.38));
    }
    P.set(cx, cy, light(glint, 0.2)); P.set(cx - 1, cy, glint); P.set(cx, cy - 1, glint);
    P.set(pts[0][0] - 0.5, pts[0][1] + 2.5, light(base, 0.7));
  }
  function plus(P, c) { P.rect(19, 2, 2, 6, c); P.rect(17, 4, 6, 2, c); }
  function list_dice() { return I((P) => { P.rect(2, 2, 12, 12, '#f2f0ea'); for (const [x, y] of [[4, 4], [10, 10], [7, 7]]) P.rect(x, y, 2, 2, '#c8282e'); }); }

  // ---- Iconos ilustrados (assets/ui/icons y assets/ui/anime, ver tools/pack-icons.ps1) ----
  // Sustituyen al pixelado de la misma clave. En la interfaz (<img>) se usa la ilustración; en los lienzos (botín de la
  // partida), una copia reducida a su tamaño en cuanto carga (mientras, el pixelado).
  // a_*: emblema de cada anime (pestañas de la Colección, secciones de la Tienda, cabecera de la Colección...): la cinta
  // de Konoha, la bandera de los Sombrero de Paja, el kanji Kame con la bola de 4 estrellas, el Reino Prisión, el
  // grimorio del trébol y el logo de Hunter x Hunter. Los a_* pixelados de arriba solo se ven en un lienzo hasta que carga.
  // i_trophy, i_clock, i_skull, i_star: los del recuadro «Tus récords» del menú (el trofeo también sale en los logros y la
  // calavera, en el contador de enemigos de la partida)
  // i_kurama: la cara de Kurama, en el contador de jefes derrotados de la partida (02-12-2026; antes, el trofeo). Es su
  // cabeza recortada de su imagen quieta de frente (assets/bosses/src/kurama/Idle/rotations/south.png), con un contorno
  // oscuro de 1 px, a su tamaño (76 × 76)
  // i_tipos: la tabla de tipos (05-12-2026, diseño del usuario: un medallón dorado con los 11 tipos alrededor de un orbe
  // rosa; original en assets/ui/src/icons/i_tipos.webp), en la pestaña «Tabla de tipos» del Entrenamiento y en la
  // pestaña «Tipos» de la pausa
  // ryo: la moneda del juego, los ShuriKoins (un shuriken dorado; la clave sigue siendo `ryo`, la de las cuentas guardadas)
  // ramen: el cuenco del Ramen Ichiraku de la partida (pixel art, assets/pickups/ramen.png ampliado a 128 px; ver ITEM_ART
  // en js/game.js), el de la carta del cofre
  // k_<llave>: las llaves de la Tienda (assets/tienda/llaves/<llave>-icono.png, ver tools/pack-tienda.ps1). (Hasta el
  // 01-12-2026 también ticket y ticket10, los tickets de invocación: _retirado/invocacion/)
  // Los del 07-12-2026 (diseños del usuario, en pixel art, que sustituyen a los pixelados de Claude; originales en
  // assets/ui/src/icons/, sin su resplandor: $HALO en tools/pack-icons.ps1):
  //   i_lock, el candado dorado (personajes que no tienes en la Colección y técnicas sin comprar en el Entrenamiento);
  //   i_sound (altavoz), i_screen (pantalla con barras), i_pad (mando), i_access (una persona en un círculo azul: hasta
  //   ese día, el globo i_globe), i_info («i») y i_scroll (pergamino; la pestaña Partida de la pausa): las pestañas de
  //   Ajustes y de la pausa; i_album (álbum morado: la pestaña «Todos» de la Colección y de la Tienda); i_mission
  //   (pergamino con sello rojo: Shizune en Misiones); i_ninja (luchador en guardia: la pestaña Grupo de Récords);
  //   i_vital (el Rinnegan: Puntos Vitales) e i_dice (dado: Estrategia Nara), en el Entrenamiento; i_bolt (rayo: el
  //   resumen de la partida) e i_gear (engranaje), también en Novedades
  // i_habilidades (una estrella dorada en un remolino, en un círculo morado) e i_pasivas (un escudo dorado con un anillo
  // de luz y una flecha verde hacia arriba, en un círculo morado): las pestañas Habilidades y Pasivas del Entrenamiento
  // (08-12-2026, por la noche; diseños del usuario, originales en assets/ui/src/icons/. Esa misma noche cambió las
  // primeras, en un cuadrado, por estas redondas: las de antes, en _retirado/iconos-pestanas-entrenamiento-cuadrados/)
  // i_segundo (un «II» dorado en un remolino azul: Segundo movimiento inicial), i_objeto (una mochila de cuero en un
  // círculo dorado: Objeto inicial, y los objetos de la Tienda) e i_objsellos (un pergamino con lazo rojo en un círculo
  // morado: la pestaña «Objetos y sellos» de la Tienda): 10-12-2026, por la noche; diseños del usuario en pixel art con
  // un resplandor (originales en assets/ui/src/icons/; $HALO en tools/pack-icons.ps1). Sustituyen a los provisionales
  // de Claude (i_segundo, i_objeto, arriba), que solo se ven en un lienzo hasta que carga la ilustración
  // i_reto (un calendario con una casilla marcada, entre laureles dorados, con una cinta morada): el Desafío semanal
  // (su botón de la barra superior, su ventana, su periodo y su franja de Récords y los resultados de su partida).
  // 10-12-2026, por la noche; diseño del usuario (original en assets/ui/src/icons/i_reto.png). Hasta entonces, una
  // bandera de línea
  // i_tecnicas (un pergamino blanco con una gema azul y lazo dorado, entre destellos, en un círculo azul con marco dorado):
  // la pestaña «Técnicas» de la Tienda y la cabecera de sus Pergaminos de Técnicas. 11-12-2026; diseño del usuario
  // (original en assets/ui/src/icons/i_tecnicas.png; esa misma tarde sustituyó al primero que mandó, un pergamino con
  // sello de lacre en un círculo granate). Hasta entonces, el pergamino del tipo Oscuro (assets/tienda/pergaminos/oscuro.png)
  // i_dominio (un torii morado con un portal en remolino, estandartes, braseros y una luna roja, en un círculo dorado):
  // las Pruebas de Dominio (la ficha y los resultados). 11-12-2026; diseño del usuario (original en
  // assets/ui/src/icons/i_dominio.png). Sustituye al escudo provisional de Claude (i_dominio, arriba), que solo se ve en
  // un lienzo hasta que carga la ilustración
  // i_nexo (el Fragmento de Nexo: un cristal morado con un remolino en el centro y esquirlas alrededor): el Nexo Dimensional
  // (su cuadro en la barra de abajo de la partida, sus huecos aún cerrados, la pausa). 11-12-2026; diseño del usuario
  // (original en assets/ui/src/icons/i_nexo.png; con su resplandor, para la animación al ganarlo, assets/ui/nexo/fragmento.png)
  const ART ={ ryo: 'assets/ui/icons/shurikoin.png', heart: 'assets/ui/icons/heart.png', ramen: 'assets/pickups/ramen-icono.png' };
  for (const k of ['normal', 'rara', 'legendaria', 'unica']) ART['k_' + k] = 'assets/tienda/llaves/' + k + '-icono.png';
  // i_destello (un rayo negro con el borde rojo: Destello Negro), i_instinto (una llama blanca: Ultra Instinto),
  // i_miltecnicas (dos pergaminos con el kanji 千 entre remolinos dorados: Mil Técnicas) e i_bolsa (un saco marrón con
  // cordón rojo, lleno de shurikens dorados: la carta de la Bolsa de ShuriKoins al subir de nivel y, la misma, Codicia de
  // Nami, i_fortuna): 14-12-2026, diseños del usuario en pixel art (originales en assets/ui/src/icons/; tools/pack-icons.py,
  // la versión en Python de tools/pack-icons.ps1). Sustituyen a los provisionales de Claude de arriba
  for (const k of ['i_trophy', 'i_clock', 'i_skull', 'i_star', 'i_kurama', 'i_tipos', 'i_lock', 'i_sound', 'i_screen', 'i_pad', 'i_access', 'i_info', 'i_scroll', 'i_album', 'i_mission', 'i_ninja', 'i_vital', 'i_dice', 'i_bolt', 'i_gear', 'i_habilidades', 'i_pasivas', 'i_segundo', 'i_objeto', 'i_objsellos', 'i_reto', 'i_tecnicas', 'i_dominio', 'i_nexo', 'i_destello', 'i_instinto', 'i_miltecnicas', 'i_bolsa', 'i_cerrajero']) ART[k] = 'assets/ui/icons/' + k + '.png';
  ART.i_fortuna = ART.i_bolsa;
  // i_cerrajero (dos llaves cruzadas, la legendaria y la rara de la Tienda: Cerrajero, en el Entrenamiento): 16-12-2026,
  // provisional de Claude, hecho con los dibujos de las llaves del usuario (assets/ui/src/icons/i_cerrajero.png;
  // tools/pack-icons.py)
  for (const k of ['a_naruto', 'a_onepiece', 'a_dragonball', 'a_jjk', 'a_blackclover', 'a_hxh']) ART[k] = 'assets/ui/anime/' + k + '.png';
  // v_voluntad (el pergamino con el sello del ojo: el emblema de las voluntades), v_sello (el Sello de Voluntad, el
  // medallón morado) y v_pack (el pack de tres, el pergamino abierto): diseños del usuario (09-12-2026, ver
  // js/data/voluntades.js), en assets/tienda/voluntad/<nombre>-icono.png
  ART.v_voluntad = 'assets/tienda/voluntad/voluntad-icono.png'; ART.v_sello = 'assets/tienda/voluntad/sello-icono.png'; ART.v_pack = 'assets/tienda/voluntad/sellos-x3-icono.png';
  // sus imágenes, para los lienzos (SS.img, js/dibujo.js: si una no se pudo descargar, se vuelve a pedir al rato)
  const artIm = { get: (k) => (ART[k] ? SS.img(ART[k]) : null) };
  for (const k in ART) artIm.get(k);
  // reducción por mitades con suavizado de calidad (sin perder detalle) hasta s × s px
  function shrink(im, s) {
    let src = im, w = im.naturalWidth, h = im.naturalHeight;
    const step = (nw, nh) => { const c = document.createElement('canvas'); c.width = nw; c.height = nh; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, nw, nh); src = c; w = nw; h = nh; };
    while (w / 2 >= s && h / 2 >= s) step(Math.round(w / 2), Math.round(h / 2));
    if (w !== s || h !== s) step(s, s);
    return src;
  }

  const cache = {};
  // s: tamaño del lienzo de un icono ilustrado (16 por defecto, como los pixelados)
  function get(k, s = 16) {
    const im = artIm.get(k);
    if (SS.imgOk(im)) { const key = k + '@' + s; return cache[key] || (cache[key] = shrink(im, s)); }
    if (!cache[k]) cache[k] = (list[k] || list.i_scroll)();
    return cache[k];
  }
  // URL nítida para usar en <img>
  function url(k, scale = 3) { return ART[k] || PX.dataURL('ic:' + k, () => get(k), scale); }
  // los ilustrados llevan el mismo tamaño por defecto que el pixelado (16 × scale); el CSS de cada sitio manda
  function img(k, scale = 3, cls = '') {
    if (ART[k]) return `<img class="mic ${cls}" src="${ART[k]}" width="${16 * scale}" height="${16 * scale}" alt="" draggable="false">`;
    return `<img class="px ${cls}" src="${url(k, scale)}" alt="">`;
  }
  // Añade un icono ilustrado desde fuera (los de las técnicas con diseño propio: j_<id>, ver js/attacks.js)
  function addArt(k, src) {
    ART[k] = src; artIm.get(k);
    for (const c in cache) if (c === k || c.indexOf(k + '@') === 0) delete cache[c];
  }
  // arts(): las imágenes de todos los iconos ilustrados (el menú las descarga y descodifica de antemano: warmMenus en js/ui.js)
  SS.Icons = { list, get, url, img, addArt, arts: () => Object.values(ART) };
  SS.jutsuIcon = (id) => 'j_' + id;
  // iconos con diseño de los perfiles de mejora (p_<id>; ver js/data/jutsus.js)
  for (const id in SS.PASSIVES || {}) if (SS.PASSIVES[id].icon) addArt('p_' + id, SS.PASSIVES[id].icon);
  // los de las técnicas pasivas (j_<id>; ver SS.TEC_PASIVAS en js/data/jutsus.js; las demás técnicas los añaden en js/attacks.js)
  for (const id in SS.TEC_PASIVAS || {}) if (SS.TEC_PASIVAS[id].icon) addArt('j_' + id, SS.TEC_PASIVAS[id].icon);
  // y de las habilidades especiales (s_<id>; ver SS.SPECIALS en js/data/levels.js)
  for (const id in SS.SPECIALS || {}) if (SS.SPECIALS[id].icon) addArt('s_' + id, SS.SPECIALS[id].icon);
})();
