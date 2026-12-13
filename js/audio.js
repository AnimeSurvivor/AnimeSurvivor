/* Anime Survivor — sonido sintetizado (WebAudio): efectos y música con escala japonesa */
(function () {
  'use strict';
  const SS = window.SS;
  // (trG: el volumen de la pista que suena, entre ella y musG: al cambiar de pista o pararla se apaga poco a poco)
  let ctx = null, master, sfxG, musG, noiseBuf, timer = null, curTrack = null, trG = null;
  const last = {};
  const vol = { music: 0.45, sfx: 0.7 };
  function init() {
    if (ctx) return;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    sfxG = ctx.createGain(); sfxG.gain.value = vol.sfx; sfxG.connect(master);
    musG = ctx.createGain(); musG.gain.value = vol.music * 0.5; musG.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(f, t0, dur, type = 'square', g = 0.2, f2, dest) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    a.gain.setValueAtTime(g, t0); a.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(a); a.connect(dest || sfxG); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, g = 0.3, freq = 1200, type = 'lowpass', dest) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    a.gain.setValueAtTime(g, t0); a.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    s.connect(f); f.connect(a); a.connect(dest || sfxG); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  // «Pop» cremoso (el sonido de lanzar técnicas, SFX.cast): una onda (type) que sube de f1 a f2 en `rise` s mientras se
  // apaga deprisa hasta dur; entra en 6 ms, sin golpe seco, y al final se corta del todo (5 ms hasta silencio y se para):
  // sin cola que se quede sonando como un eco. lp: paso bajo opcional (Hz) que le quita el brillo. Con onda senoidal es
  // el sonido más redondo y blando que hay: no tiene armónicos que pinchen
  function pop(t0, f1, f2, rise, dur, g, type = 'sine', lp = 0) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(f2, t0 + rise);
    a.gain.setValueAtTime(0.0008, t0); a.gain.linearRampToValueAtTime(g, t0 + 0.006); a.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    a.gain.linearRampToValueAtTime(0, t0 + dur + 0.005);
    let out = o;
    if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.5; o.connect(f); out = f; }
    out.connect(a); a.connect(sfxG); o.start(t0); o.stop(t0 + dur + 0.01);
  }
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // Nota con ataque (att s hasta g), sostenida hasta un poco más de la mitad y apagándose hasta dur; lp: paso bajo
  // opcional (Hz) y det: desafinada (cents), para engrosar dos voces juntas (la música de la batalla final)
  function note(f, t0, dur, type, g, dest, att = 0.01, lp = 0, det = 0) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); if (det) o.detune.setValueAtTime(det, t0);
    a.gain.setValueAtTime(0.0001, t0); a.gain.linearRampToValueAtTime(g, t0 + att); a.gain.setValueAtTime(g, t0 + Math.max(att, dur * 0.55)); a.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    let out = o;
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; fl.Q.value = 0.7; o.connect(fl); out = fl; }
    out.connect(a); a.connect(dest); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  // Ruido largo (en bucle) con su propia envolvente: env, [[segundos, volumen], …] desde t0; f: filtro (tipo, Hz, Q) y,
  // si fTo, su frecuencia va hasta ahí al final
  function noiseEnv(t0, env, type, freq, Q, dest, fTo) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(), end = env[env.length - 1][0];
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(freq, t0);
    if (fTo) f.frequency.exponentialRampToValueAtTime(fTo, t0 + end);
    a.gain.setValueAtTime(0.0001, t0); for (const [t, g] of env) a.gain.exponentialRampToValueAtTime(Math.max(0.0001, g), t0 + t);
    s.connect(f); f.connect(a); a.connect(dest || sfxG); s.start(t0); s.stop(t0 + end + 0.05);
  }
  // El alarido de Shenron al acabar de aparecer (la noche del 05-12-2026, a petición: un dragón intimidante y amenazante,
  // con mucho chillido; 2,8 s con su eco). Como una garganta enorme que acaba en un chillido de reptil:
  //  - empieza con un gruñido grave que crece (0,2 s) y estalla a los 0,42 s; se sostiene temblando hasta 1,35 s y cae
  //    hasta un estertor grave a los 2,45 (B, S y D, abajo);
  //  - la voz, lo que más se oye (lo que era el chillido): tres sierras graves (172, 232 y 310 Hz) y, debajo, su
  //    subarmónico (86 Hz, la voz que se quiebra: es lo que la hace sonar enorme), que suben al estallar, se tensan un
  //    poco más hacia la mitad y caen hasta la mitad al final, con un vibrato lento y un temblor irregular, por un
  //    formante estrecho a ~785 Hz (la boca abierta), otro a ~400 Hz y un paso bajo a 420 Hz (el pecho); limpia y,
  //    sobre todo, por la distorsión de la garganta (raspa);
  //  - debajo, las cuerdas: cinco dientes de sierra desafinados (una octava abajo, dos en el tono y dos una octava arriba)
  //    con un temblor áspero (ruido grave en su frecuencia: raspan), de 22 Hz a 41 al estallar, 47 en lo más alto y 15
  //    al final; y el estertor: ruido con pulsos rápidos (20 por segundo, más lentos al final);
  //  - todo distorsionado y por tres formantes que se abren al rugir y se cierran al acabar (la boca), más su cuerpo grave;
  //  - un retumbo, el golpe del estallido con un bombo que cae (75 a 30 Hz) y un eco muy flojo (una sola repetición).
  // (Esa misma noche, primero, un rugido de 3,8 s con un chillido más bajo y corto: el usuario pidió más chillido y
  // 2,8 s; luego aún más chillido y más bajo de volumen; luego, tres veces, «más grave»: cada vez, todas sus alturas
  // una cuarta más abajo (×0,75; en total ×0,42, unos 15 semitonos); luego menos eco; y por último «su tono mucho más
  // grave e intimidante y menos eco»: la voz una octava más abajo con su subarmónico y su pecho, vibrato más lento, más
  // raspado, la garganta un 20 % más abajo, el bombo y el eco casi quitado, con la misma sonoridad (medida, K-ponderada).
  // El chillido, al principio, en 820, 1100 y 1480 Hz por formantes a ~3 y ~1,5 kHz, y las cuerdas de 52 a 98, 112 y
  // 36 Hz; tras cada «más grave», en 615-825-1110, 460-620-830 y 345-465-620 Hz (formantes a ~2,3 y ~1,2 kHz, ~1,7 kHz
  // y ~900 Hz, y ~1,3 kHz y ~675 Hz) y de 39-74-84-27, 29-55-63-20 y 22-41-47-15 Hz. Las demás, en cada línea, abajo.
  // Antes de todo, el aullido de Calamidad Inmortal: cuatro sierras con vibrato regular y un rugido entrecortado, ~3,3 s)
  function roar(t) {
    const B = 0.42, S = 1.35, d = 2.45, out = ctx.createGain();
    // (volumen: 0,37 en lo más alto; hasta que el usuario lo pidió más bajo, 0,6, y luego 0,4: al hacerlo mucho más grave
    // se bajó un poco para que suene igual de fuerte que antes, en cascos y en altavoces pequeños, ±0,7 dB)
    out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(0.12, t + 0.2); out.gain.linearRampToValueAtTime(0.37, t + B);
    out.gain.setValueAtTime(0.37, t + S); out.gain.exponentialRampToValueAtTime(0.001, t + d);
    // el eco: lo que sale vuelve a sonar una vez, 0,16 s después, muy flojo y apagado (el usuario lo pidió menos dos
    // veces: al principio, realimentado, 0,28, con 0,38 de mezcla; luego 0,15 y 0,2)
    const dl = ctx.createDelay(1), dlp = ctx.createBiquadFilter(), wet = ctx.createGain();
    dl.delayTime.value = 0.16; dlp.type = 'lowpass'; dlp.frequency.value = 800; wet.gain.value = 0.07;
    out.connect(sfxG); out.connect(dl); dl.connect(dlp); dlp.connect(wet); wet.connect(sfxG);
    setTimeout(() => { for (const n of [out, dl, dlp, wet]) try { n.disconnect(); } catch (e) { /* ya */ } }, (d + 3) * 1000);
    // la aspereza: distorsión y, detrás, los formantes de la garganta (y su cuerpo grave)
    const ws = ctx.createWaveShaper(), cv = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) cv[i] = Math.tanh((i / 1023.5 - 1) * 3.6);
    ws.curve = cv; ws.oversample = '2x';
    const pre = ctx.createGain(); pre.gain.value = 0.45; pre.connect(ws);
    const fm = (f, Q, g) => {
      const b = ctx.createBiquadFilter(), a = ctx.createGain(); b.type = 'bandpass'; b.Q.value = Q; a.gain.value = g;
      b.frequency.setValueAtTime(f[0], t); b.frequency.linearRampToValueAtTime(f[1], t + B); b.frequency.linearRampToValueAtTime(f[2], t + S); b.frequency.exponentialRampToValueAtTime(f[3], t + d);
      ws.connect(b); b.connect(a); a.connect(out);
    };
    // (el gruñido, por debajo del chillido: hasta que el usuario pidió aún más chillido, 0,9, 0,5 y 0,35 de cuerpo)
    // (sus alturas, tres cuartas y un 20 % más abajo desde que el usuario lo pidió más grave cuatro veces: al principio,
    // 220-540-470-190, 700-1300-1080-500 y 1700-2900-2400-1200 Hz, el cuerpo hasta 650 Hz, el eco apagado a 1800 y el
    // temblor de ±14 Hz)
    fm([75, 185, 160, 65], 2.2, 0.55); fm([235, 440, 370, 170], 3, 0.32); fm([570, 975, 810, 405], 5, 0.3);
    const lp = ctx.createBiquadFilter(), body = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 230; body.gain.value = 0.2; ws.connect(lp); lp.connect(body); body.connect(out);
    // el temblor áspero de las cuerdas: ruido muy grave sumado a su frecuencia (también hace temblar el chillido)
    const jit = ctx.createBufferSource(), jf = ctx.createBiquadFilter(), jg = ctx.createGain();
    jit.buffer = noiseBuf; jit.loop = true; jf.type = 'lowpass'; jf.frequency.value = 38; jg.gain.value = 6; jit.connect(jf); jf.connect(jg);
    for (const [m, det] of [[1, -14], [1, 11], [2, -6], [2, 8], [0.5, 0]]) {
      const o = ctx.createOscillator(), jm = ctx.createGain(); o.type = 'sawtooth'; o.detune.value = det;
      o.frequency.setValueAtTime(22 * m, t); o.frequency.exponentialRampToValueAtTime(41 * m, t + B); o.frequency.linearRampToValueAtTime(47 * m, t + S - 0.15); o.frequency.exponentialRampToValueAtTime(15 * m, t + d);
      jm.gain.value = m; jg.connect(jm); jm.connect(o.frequency);
      o.connect(pre); o.start(t); o.stop(t + d + 0.05);
    }
    // el estertor: ruido a pulsos rápidos (al principio, de 380-700-260 Hz y a 45→26 pulsos por segundo)
    const ns = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(), am = ctx.createOscillator(), amg = ctx.createGain();
    ns.buffer = noiseBuf; ns.loop = true; nf.type = 'bandpass'; nf.frequency.setValueAtTime(160, t); nf.frequency.linearRampToValueAtTime(295, t + B); nf.frequency.exponentialRampToValueAtTime(110, t + d); nf.Q.value = 0.9; ng.gain.value = 0.3;
    am.type = 'sawtooth'; am.frequency.setValueAtTime(20, t); am.frequency.linearRampToValueAtTime(11, t + d); amg.gain.value = 0.26; am.connect(amg); amg.connect(ng.gain);
    ns.connect(nf); nf.connect(ng); ng.connect(pre);
    // la voz (lo que era el chillido): entra con el estallido, es lo que más se oye mientras se sostiene y se apaga antes
    // del final
    const s0 = 0.22, s1 = d - 0.1, sc = ctx.createGain(), sh = ctx.createBiquadFilter(), sbd = ctx.createBiquadFilter(), pch = ctx.createBiquadFilter(), shg = ctx.createGain(), sbg = ctx.createGain(), pcg = ctx.createGain(), grit = ctx.createGain();
    // (sus formantes, al principio, 2300-3100-2900-1700 y 1300-1600-900 Hz; antes de pedirla mucho más grave e
    // intimidante, 970-1305-1220-710 y 550-675-380, y sin el pecho)
    sh.type = 'bandpass'; sh.Q.value = 4; sh.frequency.setValueAtTime(580, t + s0); sh.frequency.linearRampToValueAtTime(785, t + B + 0.1); sh.frequency.linearRampToValueAtTime(730, t + S); sh.frequency.exponentialRampToValueAtTime(425, t + s1);
    sbd.type = 'bandpass'; sbd.Q.value = 2.5; sbd.frequency.setValueAtTime(330, t + s0); sbd.frequency.linearRampToValueAtTime(405, t + B); sbd.frequency.exponentialRampToValueAtTime(230, t + s1);
    pch.type = 'lowpass'; pch.Q.value = 0.8; pch.frequency.value = 420; // (el pecho: la fundamental y sus primeros armónicos)
    shg.gain.value = 1; sbg.gain.value = 0.6; pcg.gain.value = 0.5; sh.connect(shg); sbd.connect(sbg); pch.connect(pcg); shg.connect(sc); sbg.connect(sc); pcg.connect(sc);
    // (su volumen, más alto que el gruñido: hasta que el usuario pidió aún más chillido, 0,42, 0,36 y 0,3, y 0,6 por la garganta)
    sc.gain.setValueAtTime(0.0001, t); sc.gain.setValueAtTime(0.0001, t + s0); sc.gain.linearRampToValueAtTime(0.55, t + B + 0.08); sc.gain.linearRampToValueAtTime(0.48, t + S - 0.15); sc.gain.linearRampToValueAtTime(0.4, t + S); sc.gain.exponentialRampToValueAtTime(0.0005, t + s1);
    // (limpia y, sobre todo, por la garganta: más raspada desde que el usuario la pidió más intimidante; antes, 0,45)
    grit.gain.value = 0.65; sc.connect(out); sc.connect(grit); grit.connect(ws);
    // (el vibrato, lento como el de un animal enorme: antes de pedirla más intimidante, de 13 a 9 por segundo y su vaivén a 4,6)
    const vib = ctx.createOscillator(), vg = ctx.createGain(), wob = ctx.createOscillator(), wg = ctx.createGain();
    vib.frequency.setValueAtTime(8, t + s0); vib.frequency.linearRampToValueAtTime(5.5, t + s1); vg.gain.value = 7; vib.connect(vg);
    wob.frequency.value = 3.2; wg.gain.value = 4; wob.connect(wg); // (al principio, 34 y 18 Hz de vaivén; antes de esta vez, 15 y 8)
    // (antes de pedirla mucho más grave e intimidante, 345, 465 y 620 Hz, sin subarmónico, y caían hasta ×0,58)
    for (const [f, det] of [[172, -9], [232, 7], [310, -4], [86, 0]]) {
      const o = ctx.createOscillator(), jm = ctx.createGain(); o.type = 'sawtooth'; o.detune.value = det;
      o.frequency.setValueAtTime(f * 0.7, t + s0); o.frequency.exponentialRampToValueAtTime(f, t + B + 0.08); o.frequency.linearRampToValueAtTime(f * 1.06, t + S - 0.25); o.frequency.exponentialRampToValueAtTime(f * 0.5, t + s1);
      jm.gain.value = f / 22 * 0.5; jg.connect(jm); jm.connect(o.frequency); // (el temblor irregular de las cuerdas, a su escala)
      vg.connect(o.frequency); wg.connect(o.frequency); o.connect(sh); o.connect(sbd); o.connect(pch); o.start(t + s0); o.stop(t + s1 + 0.05);
    }
    for (const s of [jit, ns, am]) { s.start(t); s.stop(t + d + 0.05); }
    for (const s of [vib, wob]) { s.start(t + s0); s.stop(t + s1 + 0.05); }
    // el retumbo y el golpe del estallido (más bajos, con el resto: antes, 0,4 y 0,32; y más graves desde que el usuario
    // lo pidió: al principio, de 46 a 26 Hz y el golpe hasta 320 Hz; el retumbo, desde la segunda vez, ya no baja más:
    // acaba en 20 Hz, lo más grave que se oye); y el bombo del estallido, desde que el usuario lo pidió más intimidante
    tone(28, t + 0.2, 2.1, 'sine', 0.28, 20); noise(t + B - 0.05, 0.6, 0.22, 140); tone(75, t + B - 0.04, 0.6, 'sine', 0.3, 30, out);
  }
  const SFX = {
    throw: (t) => noise(t, 0.06, 0.12, 4000, 'highpass'),
    // al lanzar una técnica del jugador, la que sea (28-11-2026; SS.Weapons, js/attacks.js): un «pop» cremoso, agradable
    // corto y poco intrusivo (pop, arriba): dura 60 ms y se acaba ahí, sin cola ni eco. Dos capas que suben juntas una
    // sexta menor en 30 ms, de re a si bemol, con la misma envolvente (empiezan y acaban a la vez, así no se oyen por separado):
    //   · la principal, senoidal, de re5 a si♭5 (587 a 932 Hz);
    //   · un cuerpo cálido una octava por debajo (de re4 a si♭4), triangular y muy apagado (paso bajo a 800 Hz).
    // (Se subió dos veces el mismo 28-11-2026, una cuarta cada vez, para que sonara más agudo: primero iba de mi4 a do5,
    // con el cuerpo de mi3 a do4 y el paso bajo a 450 Hz; luego, de la4 a fa5, con el cuerpo de la3 a fa4 y a 600 Hz.)
    // Bajito, sin agudos que pinchen y sin golpe seco al entrar. No se repite más de una vez cada 0,2 s (ver sfx, abajo):
    // con varias técnicas que salen a la vez o casi, suena una sola, en vez de varias seguidas que sonarían a eco.
    // (Antes, el soplido `throw`, que siguen usando los enemigos. El mismo día se probaron y se
    // cambiaron unas burbujas de 8 bits que subían: una aguda de onda cuadrada, de do6 a do7; una triangular de do5 a do6,
    // con la de Meteoritos una octava más grave, `castLow`; y la misma, más bajita, de sol4 a re5. Luego este mismo pop
    // con una cola de 0,14 s y un brillo una octava por encima que se apagaba antes, que sonaba con eco.)
    cast: (t) => { pop(t, N(74), N(82), 0.03, 0.06, 0.035); pop(t, N(62), N(70), 0.03, 0.06, 0.014, 'triangle', 800); },
    xp: (t) => tone(1046 + Math.random() * 200, t, 0.05, 'sine', 0.05, 1568),
    coin: (t) => { tone(1318, t, 0.05, 'square', 0.05); tone(1760, t + 0.05, 0.08, 'square', 0.05); },
    // conseguir llaves (premio de misión o logro, la única del minuto 30): el arpegio que era el de coger un ticket
    keyGet: (t) => [72, 76, 79, 84, 88].forEach((n, i) => tone(N(n), t + i * 0.06, 0.18, 'triangle', 0.14)),
    // Tienda (01-12-2026). tick: cada personaje que pasa por la marca de la ruleta (un clic de madera corto y seco);
    // unlock: la llave gira en la cerradura (dos chasquidos metálicos y un brillo que sube); burst: la caja se abre
    tick: (t) => { pop(t, 1900, 1200, 0.02, 0.03, 0.05, 'square', 3200); },
    unlock: (t) => { noise(t, 0.05, 0.12, 2600, 'bandpass'); noise(t + 0.13, 0.05, 0.14, 1800, 'bandpass'); [79, 84, 91].forEach((n, i) => tone(N(n), t + 0.2 + i * 0.05, 0.22, 'triangle', 0.07)); },
    burst: (t) => { noise(t, 0.5, 0.22, 900); tone(140, t, 0.4, 'sine', 0.2, 60); [72, 79, 84, 88, 91].forEach((n, i) => tone(N(n), t + 0.05 + i * 0.045, 0.35, 'triangle', 0.08)); },
    ramen: (t) => { tone(N(67), t, 0.1, 'triangle', 0.12); tone(N(72), t + 0.1, 0.16, 'triangle', 0.12); noise(t, 0.2, 0.05, 800, 'bandpass'); },
    levelup: (t) => [60, 64, 67, 72, 76, 79].forEach((n, i) => tone(N(n), t + i * 0.05, 0.2, 'square', 0.07)),
    hurt: (t) => tone(220, t, 0.14, 'square', 0.12, 70),
    boom: (t) => { noise(t, 0.45, 0.4, 600); tone(90, t, 0.3, 'sine', 0.3, 40); },
    dash: (t) => noise(t, 0.18, 0.15, 900),
    // la cúpula de arena de la Arena Protectora de Gaara al bloquear un golpe: un siseo de arena que sube (el filtro de
    // paso banda va de 600 a 2.400 Hz) sobre un golpe sordo (10-12-2026)
    sand: (t) => { noiseEnv(t, [[0.05, 0.22], [0.3, 0.12], [0.55, 0.001]], 'bandpass', 600, 1.2, null, 2400); tone(120, t, 0.16, 'sine', 0.16, 55); },
    swoosh: (t) => noise(t, 0.16, 0.12, 2200, 'bandpass'),
    boss: (t) => { tone(55, t, 1.0, 'sawtooth', 0.18, 50); tone(N(45), t + 0.3, 0.6, 'square', 0.08); },
    bossDown: (t) => [72, 67, 64, 60, 55].forEach((n, i) => tone(N(n), t + i * 0.09, 0.3, 'square', 0.08)),
    round: (t) => { tone(N(76), t, 0.15, 'triangle', 0.12); tone(N(83), t + 0.12, 0.3, 'triangle', 0.12); },
    rift: (t) => { tone(200, t, 1.0, 'sine', 0.12, 1400); tone(203, t, 1.0, 'sine', 0.1, 1350); },
    lose: (t) => [64, 62, 60, 57].forEach((n, i) => tone(N(n), t + i * 0.22, 0.45, 'triangle', 0.12)),
    click: (t) => tone(1500, t, 0.03, 'square', 0.04),
    reveal: (t) => [72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * 0.04, 0.4, 'triangle', 0.13)),
    epic: (t) => [60, 67, 72, 76, 79, 84, 88].forEach((n, i) => tone(N(n), t + i * 0.07, 0.5, 'square', 0.08)),
    // Nexo Dimensional (11-12-2026): nexo, al poner activa una técnica de la reserva (un tintineo de cristal que sube,
    // corto); nexoFrag, al ganar un Fragmento de Nexo (un zumbido dimensional que sube, como el de la grieta, y encima un
    // arpegio de cristal)
    nexo: (t) => { tone(N(79), t, 0.12, 'triangle', 0.09); tone(N(86), t + 0.06, 0.2, 'triangle', 0.08); },
    nexoFrag: (t) => { tone(180, t, 0.9, 'sine', 0.1, 900); tone(183, t, 0.9, 'sine', 0.08, 880); [72, 79, 84, 88, 91, 96].forEach((n, i) => tone(N(n), t + 0.35 + i * 0.07, 0.45, 'triangle', 0.1)); },
    // Las bolas de dragón (13-12-2026): bola, al recoger una (un brillo de cristal que sube y un acorde mayor que suena
    // a premio, ~1 s; distinto de las llaves y del Nexo); reunion, al reunir las siete (un zumbido que sube y un arpegio
    // largo de campanas, ~2 s; luego ruge Shenron)
    bola: (t) => { tone(N(84), t, 0.5, 'sine', 0.1, N(96)); [67, 71, 74, 79, 83, 86].forEach((n, i) => tone(N(n), t + 0.08 + i * 0.06, 0.6 - i * 0.04, 'triangle', 0.1)); tone(N(91), t + 0.5, 0.6, 'sine', 0.07); },
    // (los ataques de Shenron, js/shenron.js: la Onda del Dragón, un golpe grave que se abre, y el Relámpago Divino, un trueno)
    onda: (t) => { tone(70, t, 0.7, 'sine', 0.3, 160); noise(t, 0.5, 0.16, 500); tone(N(55), t + 0.02, 0.5, 'triangle', 0.06, N(67)); },
    trueno: (t) => { noise(t, 0.09, 0.32, 5200, 'highpass'); noise(t + 0.03, 0.7, 0.22, 380); tone(55, t + 0.02, 0.5, 'sine', 0.22, 32); },
    reunion: (t) => { tone(110, t, 1.4, 'sine', 0.12, 880); [60, 64, 67, 72, 76, 79, 84, 88, 91].forEach((n, i) => tone(N(n), t + 0.3 + i * 0.12, 0.9, 'triangle', 0.09)); [72, 76, 79].forEach((n) => tone(N(n), t + 1.5, 1.2, 'square', 0.04)); },
    chestHit: (t) => { noise(t, 0.08, 0.16, 500, 'bandpass'); tone(180, t, 0.08, 'triangle', 0.08, 120); },
    warn: (t) => tone(520, t, 0.12, 'sine', 0.035, 760),
    clank: (t) => { tone(1600 + Math.random() * 400, t, 0.04, 'square', 0.025); noise(t, 0.04, 0.04, 3000, 'highpass'); },
    // La llegada del jefe final (05-12-2026, su cinemática): rumble, el suelo retumba (crece y se apaga en ~2,8 s, al
    // empezar); breach, la brecha dimensional a punto de abrirse (un zumbido y un soplo que suben, ~1,4 s); roar, su
    // alarido de dragón al acabar de aparecer (arriba; hasta la noche del 05-12-2026, howl, el aullido de Calamidad)
    rumble: (t) => { noiseEnv(t, [[0.8, 0.9], [2.8, 0.001]], 'lowpass', 110, 0.7); tone(42, t, 2.6, 'sine', 0.3, 30); },
    breach: (t) => { tone(92, t, 1.3, 'sine', 0.1, 1200); tone(90, t, 1.3, 'sawtooth', 0.04, 900); noiseEnv(t, [[1.1, 0.35], [1.4, 0.001]], 'bandpass', 300, 3, null, 4000); },
    roar,
  };
  // (Quitados el 02-12-2026, sin usar: win, buy, chestOpen, poof, drum, gates, ult y los de los golpes de los ataques
  // básicos de los personajes, rasengan, chidori, quake, genjutsu, heal, sand, kamui, shadow, dog, drill, fire y flash)
  // Música: escala miyako-bushi (In) con melodía tipo koto. partida: la de toda partida (era la de la Aldea Oculta de la
  // Hoja; las de los otros cinco territorios se quitaron con ellos el 29-11-2026, ver _retirado/territorios/)
  const TRACKS = {
    menu: { root: 50, bpm: 92, seed: 3 }, partida: { root: 55, bpm: 118, seed: 11 },
    kuramaCage: { root: 43, bpm: 96, seed: 71 }, myoboku: { root: 57, bpm: 120, seed: 83 }, tsukuyomi: { root: 44, bpm: 84, seed: 97 }, kamui: { root: 46, bpm: 90, seed: 101 },
  };
  const SCALE = [0, 1, 5, 7, 8, 12, 13, 17, 19, 20];
  // Apaga la pista g en d segundos y la desconecta (las notas que ya estaban programadas suenan dentro de ella)
  function fadeOut(g, d) {
    if (!g) return;
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + Math.max(0.02, d));
    setTimeout(() => { try { g.disconnect(); } catch (e) { /* ya desconectada */ } }, (d + 3) * 1000);
  }
  // Para la música (fundido de fade s): la cinemática del jefe final y el final de su batalla
  function stopMusic(fade = 1) {
    if (!ctx) return;
    if (timer) clearInterval(timer);
    timer = null; curTrack = null; fadeOut(trG, fade); trG = null;
  }
  // Música de la batalla final (05-12-2026, contra el jefe final; hoy, Shenron): épica y oscura, en re menor a 140 pulsos por
  // minuto, en frases de 8 compases (Rem · Si♭ · Solm · La · Rem · Si♭ · Do · La) que se repiten:
  //   · taikos (golpes graves que caen de tono) en el 1, el 4 y el 7 de cada compás, más suaves en el 5 y el 8, con
  //     redoble al final de la frase y un platillo al empezar cada una (menos la primera);
  //   · un bajo en corcheas (diente de sierra apagado) que salta a la octava en el 3 y el 7;
  //   · metales: el acorde de cada compás en dos voces desafinadas, con entrada lenta;
  //   · desde la 2.ª frase, cuerdas en arpegio de corcheas; en las pares (2.ª, 4.ª…), la melodía principal (metal y
  //     cuadrada), y en las impares desde la 3.ª, un coro agudo (senoidales) en su lugar
  const FIN = {
    bpm: 140, root: 50, // re3
    chords: [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2], [0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]],
    roots: [0, -4, -7, -5, 0, -4, -2, -5],
    // melodía: [corchea de la frase (0-63), semitonos sobre re4, duración en corcheas]
    mel: [[0, 12, 3], [3, 10, 1], [4, 12, 2], [6, 15, 2], [8, 12, 4], [12, 8, 2], [14, 10, 2], [16, 12, 3], [19, 8, 1], [20, 5, 4],
      [24, 7, 4], [28, 11, 2], [30, 14, 2], [32, 15, 3], [35, 14, 1], [36, 12, 2], [38, 19, 2], [40, 15, 4], [44, 12, 2], [46, 15, 2],
      [48, 17, 3], [51, 15, 1], [52, 14, 2], [54, 10, 2], [56, 11, 2], [58, 14, 2], [60, 7, 4]],
  };
  function taiko(t0, v, dest) {
    const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(110, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.35);
    a.gain.setValueAtTime(0.0001, t0); a.gain.linearRampToValueAtTime(0.32 * v, t0 + 0.004); a.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.6);
    o.connect(a); a.connect(dest); o.start(t0); o.stop(t0 + 0.62);
    noise(t0, 0.12, 0.1 * v, 260, 'lowpass', dest);
  }
  function finalTrack(out) {
    const step = 60 / FIN.bpm / 2, R = FIN.root, mel = {};
    for (const m of FIN.mel) mel[m[0]] = m;
    let i = 0, next = ctx.currentTime + 0.12;
    timer = setInterval(() => {
      if (!ctx || vol.music <= 0) { next = ctx ? ctx.currentTime + 0.1 : 0; return; }
      while (next < ctx.currentTime + 0.3) {
        const s = i % 64, bar = s >> 3, b = s & 7, ph = Math.floor(i / 64), ch = FIN.chords[bar];
        if (b === 0 || b === 3 || b === 6) taiko(next, b === 0 ? 1 : 0.75, out);
        else if (b === 4 || b === 7) taiko(next, 0.4, out);
        if (bar === 7 && b >= 4) taiko(next + step / 2, 0.35 + (b - 4) * 0.15, out); // (redoble)
        if (s === 0 && ph > 0) noise(next, 1.6, 0.06, 5000, 'highpass', out);
        note(N(R - 12 + FIN.roots[bar] + (b === 2 || b === 6 ? 12 : 0)), next, step * 0.9, 'sawtooth', 0.07, out, 0.005, 420);
        if (b === 0) for (const c of ch) for (const det of [-8, 8]) note(N(R + c), next, step * 8, 'sawtooth', 0.022, out, 0.18, 1100, det);
        if (ph >= 1) note(N(R + 12 + ch[[0, 1, 2, 1, 2, 1, 0, 1][b]]), next, step * 0.85, 'triangle', 0.035, out, 0.01, 2600);
        const m = ph % 2 === 1 && mel[s];
        if (m) { const f = N(62 + m[1]), d = step * m[2] * 0.95; note(f, next, d, 'sawtooth', 0.05, out, 0.03, 2400); note(f, next, d, 'square', 0.02, out, 0.03, 1800, 7); }
        if (ph >= 2 && ph % 2 === 0 && b === 0) for (const c of ch) note(N(R + 24 + c), next, step * 8, 'sine', 0.018, out, 0.3);
        next += step; i++;
      }
    }, 90);
  }
  function music(name) {
    init(); if (!ctx) return;
    if (curTrack === name) return;
    curTrack = name;
    if (timer) clearInterval(timer);
    // cada pista suena en su propio volumen (trG): la anterior se apaga en 0,4 s
    fadeOut(trG, 0.4); trG = ctx.createGain(); trG.connect(musG);
    const out = trG; // (lo que sigue toca en la pista nueva)
    if (name === 'final') { finalTrack(out); return; }
    const tr = TRACKS[name] || TRACKS.partida, r = SS.PX.rng(tr.seed), step = 60 / tr.bpm / 2;
    const mel = Array.from({ length: 32 }, (_, i) => (r() < (i % 4 === 0 ? 0.9 : 0.55) ? SCALE[Math.floor(r() * SCALE.length)] : null));
    const bass = [0, 0, 7, 5].map((x) => x - 12);
    let i = 0, next = ctx.currentTime + 0.1;
    timer = setInterval(() => {
      if (!ctx || vol.music <= 0) { next = ctx ? ctx.currentTime + 0.1 : 0; return; }
      while (next < ctx.currentTime + 0.25) {
        const m = mel[i % 32], bar = Math.floor(i / 8) % 4;
        if (m !== null) { const f = N(tr.root + 12 + m + (Math.floor(i / 64) % 2 && i % 32 > 16 ? 12 : 0)); tone(f, next, step * 1.8, 'triangle', 0.11, null, out); tone(f * 2, next, step * 0.6, 'sine', 0.025, null, out); }
        if (i % 8 === 0) tone(N(tr.root + bass[bar]), next, step * 7, 'sine', 0.16, null, out);
        if (i % 4 === 2) noise(next, 0.05, 0.05, 6000, 'highpass', out);
        if (i % 8 === 0) noise(next, 0.12, 0.12, 180, 'lowpass', out);
        next += step; i++;
      }
    }, 90);
  }
  SS.Audio = {
    init,
    unlock() { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    sfx(name) {
      // (en pausa, antes del primer toque: se crea al arrancar, ver boot en js/ui.js; lo que sonara se quedaría en cola y
      // saldría todo de golpe al reanudarse)
      if (!ctx || ctx.state !== 'running' || vol.sfx <= 0) return;
      const now = ctx.currentTime;
      if (last[name] && now - last[name] < (name === 'xp' ? 0.035 : name === 'throw' ? 0.06 : name === 'cast' ? 0.2 : 0.05)) return;
      last[name] = now;
      try { (SFX[name] || SFX.click)(now); } catch (e) { /* audio no disponible */ }
    },
    music,
    stopMusic,
    setVolume(m, s) { vol.music = m; vol.sfx = s; if (sfxG) sfxG.gain.value = s; if (musG) musG.gain.value = m * 0.5; },
  };
})();
