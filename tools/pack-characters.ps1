# Anime Survivor - prepara las hojas de animacion de los personajes
#
# (A) Ilustraciones en alta resolucion (una imagen por animacion, fx.webp con efectos, vistas <animacion>-dirs y hojas
#    unicas): se quito el 02-12-2026, porque escribia hd, fx y vistas, que el juego ya no lee. Una carpeta de
#    assets/characters/src sin metadata.json se omite con un aviso. Copia en _retirado/limpieza-2026-12-02/tools/.)
#
# B) Pixel art (formato antiguo): cada hoja de assets/characters/src se llama como el id del personaje (naruto.webp, naruto.png...): fotogramas
# mirando a la derecha sobre un fondo liso colocados en filas, con o sin titulo encima. Para cada hoja:
#   1. Quita el fondo. Si es de un color muy saturado (magenta, verde...) recorta por color y limpia el halo de ese
#      color en los bordes; si es oscuro o claro, quita tambien las sombras del suelo.
#   2. Reduce los colores a una paleta ($PALETTE) para quitar el ruido de compresion: colores planos y bordes nitidos.
#   3. Separa las filas (las bandas muy bajas, como el titulo, se ignoran; las filas que casi se tocan se separan
#      por la altura de cada figura) y los fotogramas. Los efectos sueltos (estelas, polvo, esferas) van con la figura
#      mas cercana.
#   4. Ancla de cada fotograma: los pies (suelo comun de la fila, asi los saltos quedan en el aire) y, en horizontal,
#      el centro de su celda si la hoja es una cuadricula de celdas iguales (o el centro de la cabeza si no lo es).
#   5. Guarda los fotogramas a su resolucion original en assets/characters/<id>.png (una fila por fila de la hoja)
#      y el retrato de la Coleccion (primer fotograma, ampliado sin suavizar) en assets/portraits/<id>.png.
#
# C) Exportacion de PixelLab (pixel art animado en las 8 direcciones, desde Naruto): carpeta assets/characters/src/<id>/
#    con la exportacion tal cual (metadata.json y la carpeta que trae: rotations/ y animations/<animacion>/<direccion>/
#    frame_000.png...). Fondo ya transparente: no se quita nada ni se reducen colores. Cada animacion se reconoce por su
#    nombre (el principio de su prompt o el que se le haya puesto, p. ej. ATACK o golpe_recibido; ver $PL_KEYS y
#    $PL_NAMES). Salida: una fila por fotograma
#    ('<animacion>-1', '<animacion>-2'...; menos los de $PL_SKIP, que no usa ninguna animacion de su ficha) con las 8
#    direcciones en columnas, en el orden del juego (arriba,
#    arriba-derecha, derecha... ; ver dirAnims en js/sprites/anim.js), el reposo primero. Ver Pack-PixelLab.
#    Jefes de las grietas (desde Kurama): igual, en assets/bosses/src/<id>/. Salida: assets/bosses/<id>.png y
#    js/data/bosssheets.js (SS.BOSS_SHEETS), sin retrato. Su ficha va en SS.BOSSES (js/data/levels.js).
# Despues escribe js/data/charsheets.js (recortes y anclas), js/data/bosssheets.js y js/data/portraits.js.
# Que fotogramas forman cada animacion se indica en la ficha del personaje (js/data/characters.js, campo sheet).
#
# Uso:  powershell -ExecutionPolicy Bypass -File tools\pack-characters.ps1
#       ... -Only hashirama,hinata   (solo esos personajes o jefes; los demás se quedan como estaban en
#       js/data/charsheets.js y js/data/bosssheets.js)
param([string[]]$Only)
# con -File, "a,b" llega como un solo texto: se separa por comas
$Only = @($Only | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
public static class CharSheet {
  static double Lum(int r, int g, int b) { return 0.299 * r + 0.587 * g + 0.114 * b; }

  // Alfa de cada pixel (0..1) y color sin mezclar con el fondo. px: BGRA de w x h (se modifica el color de los bordes)
  public static float[] Alpha(byte[] px, int w, int h) {
    long sr = 0, sg = 0, sb = 0, n = 0;
    foreach (var c in new[] { new[] { 0, 0 }, new[] { w - 6, 0 }, new[] { 0, h - 6 }, new[] { w - 6, h - 6 } })
      for (int y = c[1]; y < c[1] + 6; y++) for (int x = c[0]; x < c[0] + 6; x++) { int i = (y * w + x) * 4; sb += px[i]; sg += px[i + 1]; sr += px[i + 2]; n++; }
    int R = (int)(sr / n), G = (int)(sg / n), B = (int)(sb / n);
    if (Math.Max(R, Math.Max(G, B)) - Math.Min(R, Math.Min(G, B)) > 100) return Chroma(px, w, h, R, G, B);
    double lb = Lum(R, G, B);
    int N = w * h;
    Func<int, double> dist = (k) => { int i = k * 4, dr = px[i + 2] - R, dg = px[i + 1] - G, db = px[i] - B; return Math.Sqrt(dr * dr + dg * dg + db * db); };
    Func<int, double> lum = (k) => { int i = k * 4; return Lum(px[i + 2], px[i + 1], px[i]); };
    // alfa "color a transparencia" respecto al fondo
    Func<int, double> c2a = (k) => {
      int i = k * 4; double a = 0; int[] cc = { px[i + 2], px[i + 1], px[i] }, bb = { R, G, B };
      for (int j = 0; j < 3; j++) { double v = cc[j] > bb[j] ? (cc[j] - bb[j]) / (255.0 - bb[j]) : (bb[j] - cc[j]) / Math.Max(1.0, bb[j]); if (v > a) a = v; }
      return Math.Min(1, a);
    };
    // píxeles "con color" (no oscuros como el fondo) y su vecindad de 3 px: ahí el contorno oscuro es del personaje
    var bright = new bool[N];
    for (int k = 0; k < N; k++) bright[k] = lum(k) > lb + 25 || dist(k) > 60;
    var near = new bool[N]; int Rr = 3;
    var tmp = new bool[N];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { bool v = false; for (int d = -Rr; d <= Rr && !v; d++) { int xx = x + d; if (xx >= 0 && xx < w && bright[y * w + xx]) v = true; } tmp[y * w + x] = v; }
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { bool v = false; for (int d = -Rr; d <= Rr && !v; d++) { int yy = y + d; if (yy >= 0 && yy < h && tmp[yy * w + x]) v = true; } near[y * w + x] = v; }
    // 1) fondo exterior: conectado con el borde y casi del color del fondo
    // 2) sombras del suelo: oscuras como el fondo y lejos de cualquier píxel con color
    var ext = new bool[N]; var q = new Queue<int>();
    Func<int, bool> canBg = (k) => dist(k) <= 12 || (lum(k) <= lb + 4 && dist(k) <= 45 && !near[k]);
    Action<int> push = (k) => { if (!ext[k] && canBg(k)) { ext[k] = true; q.Enqueue(k); } };
    for (int x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (q.Count > 0) { int k = q.Dequeue(), x = k % w, y = k / w; if (x > 0) push(k - 1); if (x < w - 1) push(k + 1); if (y > 0) push(k - w); if (y < h - 1) push(k + w); }
    // 3) borde suave: solo la fila de píxeles pegada al fondo, si es más clara que él y poco opaca (antialiasing).
    //    No se propaga hacia dentro: las zonas oscuras del personaje (telas azul marino) siguen opacas.
    var soft = new bool[N];
    for (int k = 0; k < N; k++) {
      if (ext[k] || lum(k) <= lb + 2 || c2a(k) >= 0.65) continue;
      int x = k % w, y = k / w;
      if ((x > 0 && ext[k - 1]) || (x < w - 1 && ext[k + 1]) || (y > 0 && ext[k - w]) || (y < h - 1 && ext[k + w])) soft[k] = true;
    }
    var alpha = new float[N];
    for (int k = 0; k < N; k++) {
      if (ext[k]) { alpha[k] = 0; continue; }
      if (!soft[k]) { alpha[k] = 1; continue; }
      double a = c2a(k); alpha[k] = (float)a; if (a < 0.03) { alpha[k] = 0; continue; }
      int i = k * 4; int[] bb = { B, G, R };
      for (int j = 0; j < 3; j++) px[i + j] = (byte)Math.Max(0, Math.Min(255, Math.Round((px[i + j] - bb[j]) / a + bb[j])));
    }
    return alpha;
  }

  // Fondo de un color muy saturado (magenta, verde…): recorte por color. Los canales altos del fondo (p. ej. R y B en el
  // magenta) frente a los bajos (G) dicen cuánto fondo hay en cada píxel; el resto se desmezcla (adiós halo magenta).
  static float[] Chroma(byte[] px, int w, int h, int R, int G, int B) {
    int[] bg = { B, G, R }; // orden BGRA
    var hi = new List<int>(); var lo = new List<int>();
    for (int j = 0; j < 3; j++) if (bg[j] >= 128) hi.Add(j); else lo.Add(j);
    Func<int[], int> key = (c) => { int mn = 255, mx = 0; foreach (int j in hi) mn = Math.Min(mn, c[j]); foreach (int j in lo) mx = Math.Max(mx, c[j]); return mn - mx; };
    double mBg = key(bg), m0 = mBg * 0.25;
    var alpha = new float[w * h];
    for (int k = 0; k < w * h; k++) {
      int i = k * 4; int[] c = { px[i], px[i + 1], px[i + 2] };
      double a = 1 - Math.Max(0, Math.Min(1, (key(c) - m0) / (mBg - m0)));
      if (a < 0.2) { alpha[k] = 0; continue; }
      if (a > 0.85) a = 1;
      alpha[k] = (float)a;
      if (a < 1) for (int j = 0; j < 3; j++) px[i + j] = (byte)Math.Max(0, Math.Min(255, Math.Round((c[j] - (1 - a) * bg[j]) / a)));
    }
    // limpieza del tono del fondo en el borde (a 2 px de lo transparente): se quita la parte "magenta" del color
    // (contornos morados, estelas rosadas). Dentro del personaje no se toca (la boca, por ejemplo, es rosa de verdad).
    var edge = new bool[w * h];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      if (alpha[y * w + x] >= 0.5f) continue;
      for (int dy = -2; dy <= 2; dy++) for (int dx = -2; dx <= 2; dx++) { int xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) edge[yy * w + xx] = true; }
    }
    for (int k = 0; k < w * h; k++) {
      if (!edge[k] || alpha[k] <= 0) continue;
      int i = k * 4; int[] c = { px[i], px[i + 1], px[i + 2] }; int m = key(c); if (m <= 0) continue;
      foreach (int j in hi) px[i + j] = (byte)Math.Max(0, c[j] - m);
    }
    return alpha;
  }

  // Reduce los colores de los píxeles visibles a una paleta de n colores (k-medias): quita el ruido de compresión y
  // los degradados borrosos de los bordes, así el pixel art vuelve a tener colores planos y bordes nítidos.
  public static void Quantize(byte[] px, float[] a, int w, int h, int n) {
    var pts = new List<int>(); for (int k = 0; k < w * h; k++) if (a[k] >= 0.5f) pts.Add(k);
    if (pts.Count == 0) return;
    var rnd = new Random(7); var sample = new List<int>(); int step = Math.Max(1, pts.Count / 60000);
    for (int i = 0; i < pts.Count; i += step) sample.Add(pts[i]);
    // inicio k-medias++
    var cen = new List<double[]>(); int f0 = sample[rnd.Next(sample.Count)]; cen.Add(new double[] { px[f0 * 4], px[f0 * 4 + 1], px[f0 * 4 + 2] });
    var d2 = new double[sample.Count];
    while (cen.Count < n) {
      double tot = 0;
      for (int s = 0; s < sample.Count; s++) { int i = sample[s] * 4; double best = double.MaxValue; foreach (var c in cen) { double db = px[i] - c[0], dg = px[i + 1] - c[1], dr = px[i + 2] - c[2], d = db * db + dg * dg + dr * dr; if (d < best) best = d; } d2[s] = best; tot += best; }
      if (tot <= 0) break;
      double r = rnd.NextDouble() * tot; int pick = 0; for (int s = 0; s < sample.Count; s++) { r -= d2[s]; if (r <= 0) { pick = s; break; } }
      int pi = sample[pick] * 4; cen.Add(new double[] { px[pi], px[pi + 1], px[pi + 2] });
    }
    Func<int, int> nearest = (i) => { int bi = 0; double best = double.MaxValue; for (int c = 0; c < cen.Count; c++) { double db = px[i] - cen[c][0], dg = px[i + 1] - cen[c][1], dr = px[i + 2] - cen[c][2], d = db * db + dg * dg + dr * dr; if (d < best) { best = d; bi = c; } } return bi; };
    for (int it = 0; it < 12; it++) {
      var acc = new double[cen.Count * 4];
      foreach (int k in sample) { int i = k * 4, c = nearest(i); acc[c * 4] += px[i]; acc[c * 4 + 1] += px[i + 1]; acc[c * 4 + 2] += px[i + 2]; acc[c * 4 + 3]++; }
      for (int c = 0; c < cen.Count; c++) if (acc[c * 4 + 3] > 0) { cen[c][0] = acc[c * 4] / acc[c * 4 + 3]; cen[c][1] = acc[c * 4 + 1] / acc[c * 4 + 3]; cen[c][2] = acc[c * 4 + 2] / acc[c * 4 + 3]; }
    }
    for (int k = 0; k < w * h; k++) {
      if (a[k] <= 0) continue;
      int i = k * 4, c = nearest(i);
      px[i] = (byte)Math.Round(cen[c][0]); px[i + 1] = (byte)Math.Round(cen[c][1]); px[i + 2] = (byte)Math.Round(cen[c][2]);
    }
  }

  // Bandas horizontales (filas de la hoja): [y0, y1] con algún píxel opaco, separadas por >= gap filas vacías
  public static int[] Bands(float[] a, int w, int h, int gap) {
    var rows = new int[h];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (a[y * w + x] > 0.15f) rows[y]++;
    var outp = new List<int>(); int start = -1, last = -1;
    for (int y = 0; y < h; y++) {
      if (rows[y] > 0) { if (start < 0) start = y; else if (y - last > gap) { outp.Add(start); outp.Add(last); start = y; } last = y; }
    }
    if (start >= 0) { outp.Add(start); outp.Add(last); }
    return outp.ToArray();
  }

  // Fotogramas de una banda (filas y0..y1). Cada mancha grande (≥ 35 % de la mayor) es el cuerpo de un fotograma;
  // las manchas pequeñas (estelas, polvo, esferas, chispas) van con el cuerpo más cercano. Así los fotogramas pueden
  // tocarse o solaparse sin mezclarse. lab: fotograma (1..n) de cada píxel de la banda, 0 = ninguno.
  // info: por fotograma [x0, y0, x1, y1 (caja), pie del cuerpo, centro x de la cabeza (25 % superior del cuerpo)]
  public static int[] Frames(float[] a, int w, int h, int y0, int y1, out int[] info) {
    int bh = y1 - y0 + 1; var comp = new int[w * bh]; var comps = new List<List<int>>();
    for (int s = 0; s < w * bh; s++) {
      if (comp[s] != 0 || a[(s / w + y0) * w + s % w] <= 0.15f) continue;
      var list = new List<int>(); var st = new Stack<int>(); st.Push(s); comp[s] = comps.Count + 1;
      while (st.Count > 0) {
        int k = st.Pop(); list.Add(k); int x = k % w, y = k / w;
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
          int nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= bh) continue;
          int kk = ny * w + nx; if (comp[kk] == 0 && a[(ny + y0) * w + nx] > 0.15f) { comp[kk] = comps.Count + 1; st.Push(kk); }
        }
      }
      comps.Add(list);
    }
    // cajas de cada mancha
    int nc = comps.Count, big = 0; var box = new int[nc][];
    for (int c = 0; c < nc; c++) {
      int bx0 = w, by0 = bh, bx1 = -1, by1 = -1; foreach (int k in comps[c]) { int x = k % w, y = k / w; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      box[c] = new[] { bx0, by0, bx1, by1 }; big = Math.Max(big, comps[c].Count);
    }
    var bodies = new List<int>(); for (int c = 0; c < nc; c++) if (comps[c].Count >= big * 0.35) bodies.Add(c);
    // si dos filas de la hoja casi se tocan, la banda contiene varias: se separan por la altura de cada cuerpo
    var hs = new List<int>(); foreach (int c in bodies) hs.Add(box[c][3] - box[c][1]); hs.Sort(); double mh = hs.Count > 0 ? hs[hs.Count / 2] : 1;
    var rowOf = new Dictionary<int, int>();
    var byY = new List<int>(bodies); byY.Sort((p, q) => (box[p][1] + box[p][3]).CompareTo(box[q][1] + box[q][3]));
    int row = 0; double lastCy = double.NaN;
    foreach (int c in byY) { double cy = (box[c][1] + box[c][3]) / 2.0; if (!double.IsNaN(lastCy) && cy - lastCy > mh * 0.5) row++; rowOf[c] = row; lastCy = cy; }
    bodies.Sort((p, q) => rowOf[p] != rowOf[q] ? rowOf[p].CompareTo(rowOf[q]) : box[p][0].CompareTo(box[q][0]));
    var owner = new int[nc];
    for (int c = 0; c < nc; c++) {
      int bi = bodies.IndexOf(c); if (bi >= 0) { owner[c] = bi; continue; }
      double bd = double.MaxValue; int bb = 0;
      for (int i = 0; i < bodies.Count; i++) {
        int[] p = box[c], q = box[bodies[i]];
        double gx = Math.Max(0, Math.Max(q[0] - p[2], p[0] - q[2])), gy = Math.Max(0, Math.Max(q[1] - p[3], p[1] - q[3])), d = Math.Sqrt(gx * gx + gy * gy);
        if (d < bd || (d == bd && q[0] > box[bodies[bb]][0])) { bd = d; bb = i; }
      }
      owner[c] = bb;
    }
    var lab = new int[w * bh];
    for (int k = 0; k < w * bh; k++) if (comp[k] > 0) lab[k] = owner[comp[k] - 1] + 1;
    info = new int[bodies.Count * 7];
    for (int i = 0; i < bodies.Count; i++) {
      int fx0 = w, fy0 = bh, fx1 = -1, fy1 = -1;
      for (int c = 0; c < nc; c++) if (owner[c] == i) { fx0 = Math.Min(fx0, box[c][0]); fy0 = Math.Min(fy0, box[c][1]); fx1 = Math.Max(fx1, box[c][2]); fy1 = Math.Max(fy1, box[c][3]); }
      var body = comps[bodies[i]]; int ct = box[bodies[i]][1], cb = box[bodies[i]][3], lim = ct + (int)Math.Round((cb - ct) * 0.25);
      double sx = 0, sn = 0; foreach (int k in body) if (k / w <= lim) { sx += k % w; sn++; }
      info[i * 7] = fx0; info[i * 7 + 1] = fy0 + y0; info[i * 7 + 2] = fx1; info[i * 7 + 3] = fy1 + y0; info[i * 7 + 4] = cb + y0; info[i * 7 + 5] = (int)Math.Round(sx / sn); info[i * 7 + 6] = rowOf[bodies[i]];
    }
    return lab;
  }

  // (Las ayudas de las ilustraciones en alta resolución, AlphaHD, GridBands, CountBodies, FramesGrid, SplitBlob, Extract,
  // Resize, RawAlpha y SplitRows, se quitaron el 02-12-2026 con su modo; ver la cabecera)
  // Punta del fotograma (lo más adelantado: el pie de una patada, el puño...): [x, y] del punto opaco más a la derecha
  // (y = media de los píxeles opacos de las 8 columnas más a la derecha)
  public static int[] Reach(byte[] d, int w, int h) {
    int rx = -1;
    for (int x = w - 1; x >= 0 && rx < 0; x--) for (int y = 0; y < h; y++) if (d[(y * w + x) * 4 + 3] >= 128) { rx = x; break; }
    if (rx < 0) return new[] { w / 2, h / 2 };
    double sy = 0, n = 0;
    for (int x = Math.Max(0, rx - 8); x <= rx; x++) for (int y = 0; y < h; y++) if (d[(y * w + x) * 4 + 3] >= 128) { sy += y; n++; }
    return new[] { rx, (int)Math.Round(sy / n) };
  }
  // Copia una imagen BGRA dentro de otra en (ox, oy)
  public static void Blit(byte[] dst, int dw, byte[] src, int sw, int sh, int ox, int oy) {
    for (int y = 0; y < sh; y++) Buffer.BlockCopy(src, y * sw * 4, dst, ((oy + y) * dw + ox) * 4, sw * 4);
  }
  // Las filas y0..y1 de una imagen BGRA
  public static byte[] Crop(byte[] px, int w, int y0, int y1) {
    var o = new byte[w * (y1 - y0 + 1) * 4]; Buffer.BlockCopy(px, y0 * w * 4, o, 0, o.Length); return o;
  }
  // Caja de los píxeles no transparentes de una imagen BGRA: [x0, y0, x1, y1, centro x (media de esos píxeles), cuántos]
  // (sin ninguno, x1 = -1)
  public static int[] OpaqueBox(byte[] px, int w, int h) {
    int x0 = w, y0 = h, x1 = -1, y1 = -1; long sx = 0, n = 0;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; sx += x; n++; }
    return new[] { x0, y0, x1, y1, n > 0 ? (int)Math.Round((double)sx / n) : 0, (int)n };
  }
  // Rectángulo (x0, y0, cw x ch) de una imagen BGRA; lo que cae fuera, transparente
  public static byte[] CropRect(byte[] px, int w, int h, int x0, int y0, int cw, int ch) {
    var o = new byte[cw * ch * 4];
    for (int y = 0; y < ch; y++) { int yy = y0 + y; if (yy < 0 || yy >= h) continue; for (int x = 0; x < cw; x++) { int xx = x0 + x; if (xx < 0 || xx >= w) continue; Buffer.BlockCopy(px, (yy * w + xx) * 4, o, (y * cw + x) * 4, 4); } }
    return o;
  }
  // Reflejada en horizontal (de izquierda a derecha)
  public static byte[] FlipH(byte[] px, int w, int h) {
    var o = new byte[px.Length];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) Buffer.BlockCopy(px, (y * w + x) * 4, o, (y * w + (w - 1 - x)) * 4, 4);
    return o;
  }
  // Las n filas de arriba, cada vez más transparentes hacia el borde (lo que sale por arriba del lienzo se desvanece en
  // vez de quedar cortado en seco; ver $PL_FADETOP). Cambia px
  public static void FadeTop(byte[] px, int w, int h, int n) {
    for (int y = 0; y < Math.Min(n, h); y++) { double f = (y + 0.5) / n; for (int x = 0; x < w; x++) { int i = (y * w + x) * 4 + 3; px[i] = (byte)Math.Round(px[i] * f); } }
  }
  // Ampliada z veces sin suavizar (pixel art)
  public static byte[] ScaleNearest(byte[] s, int w, int h, int z) {
    int nw = w * z; var o = new byte[nw * h * z * 4];
    for (int y = 0; y < h * z; y++) for (int x = 0; x < nw; x++) Buffer.BlockCopy(s, ((y / z) * w + x / z) * 4, o, (y * nw + x) * 4, 4);
    return o;
  }
}
'@

function Read-Bgra([string]$path) {
  $fs = [IO.File]::OpenRead($path)
  try {
    $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create($fs, [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
    $bmp = New-Object System.Windows.Media.Imaging.FormatConvertedBitmap($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
  } finally { $fs.Close() }
  $w = $bmp.PixelWidth; $h = $bmp.PixelHeight
  $px = New-Object byte[] ($w * $h * 4)
  $bmp.CopyPixels($px, $w * 4, 0)
  return , @($px, $w, $h)
}
function Save-Png([byte[]]$data, [int]$w, [int]$h, [string]$path) {
  $img = [System.Windows.Media.Imaging.BitmapSource]::Create($w, $h, 96, 96, [System.Windows.Media.PixelFormats]::Bgra32, $null, $data, $w * 4)
  $enc = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
  $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($img))
  $os = [IO.File]::Create($path); try { $enc.Save($os) } finally { $os.Close() }
}

$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'assets\characters\src'
$dst = Join-Path $root 'assets\characters'
$pdir = Join-Path $root 'assets\portraits'
$out = Join-Path $root 'js\data\charsheets.js'
# jefes de las grietas (exportaciones de PixelLab): sus hojas aparte, en SS.BOSS_SHEETS
$bsrc = Join-Path $root 'assets\bosses\src'
$bdst = Join-Path $root 'assets\bosses'
$bout = Join-Path $root 'js\data\bosssheets.js'
$PAD = 2; $MIN_BAND = 45
$PALETTE = 48   # colores de la paleta para limpiar el pixel art (0 = sin reducir)
New-Item -ItemType Directory -Force $src, $pdir, $bsrc | Out-Null
$lines = @(); $ids = @(); $blines = @(); $bids = @()

# (El modo de ilustraciones en alta resolución, Pack-HD: una imagen por animación, fx.webp con efectos, vistas <animación>-dirs
# y hojas únicas con $SHEET_ROWS/$SHEET_NAMES, se quitó el 02-12-2026: escribía hd, fx y vistas, que el juego ya no lee.
# Copia en _retirado/limpieza-2026-12-02/tools/pack-characters.ps1.)
# Correr y caminar: PixelLab no las coloca como las demás animaciones (ver Pack-PixelLab)
$FREE = @('run', 'walk')
# Retrato de los personajes con hoja en 8 direcciones: la columna de abajo (de frente) de su primera fila
$PORTRAIT_COL = 4

# ---------- C) Exportación de PixelLab ----------
# Direcciones de la exportación en el orden del juego (0 arriba, 1 arriba-derecha, 2 derecha... 7 arriba-izquierda)
$PL_DIRS = @('north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west')
# Qué animación del juego es cada carpeta de animations/ (PixelLab la llama como el principio de su prompt, p. ej.
# Collapse_the_knees_and_sink_the_torso_low_to_the_g, o como se la haya renombrado: ATACK, derrota, golpe_recibido): la
# primera de esta lista con alguna palabra del nombre que encaje, en inglés o en español (en este orden: una derrota
# puede hablar de un golpe, un golpe recibido no habla de derrota y un ataque no habla de ninguno). $PL_NAMES manda:
# '<id>/<carpeta>' = nombre ('-' = no se usa). Una carpeta que no encaja con ninguna (levitar o celebrar, que el juego ya
# no usa desde el 02-12-2026) se omite con un aviso.
# punch: su ataque (ATACK). En el juego es su gesto al lanzar técnicas y su golpe como enemigo.
# (lowers: el ataque de Sakura, Minato, Itachi y Madara se llama lowers_their_body_bends_their_knees_leans_their_to;
# collapse: la derrota de Madara, Collapse_the_knees_and_sink_the_torso_low_to_the_g)
$PL_KEYS = [ordered]@{
  dead ='^(defeat\w*|death|dying|dies?|dead|faint\w*|ko|der+ota\w*|muert\w*|muere|collaps\w*)$'
  hurt = '^(recoil\w*|hurt\w*|hits?|impact\w*|damage\w*|flinch\w*|recibid\w*|herid\w*|dano)$'
  punch = '^(at+ac?k\w*|ataque\w*|atac\w*|punch\w*|strike\w*|striking|golpe|golpes|cast|casting|lowers)$'
  run = '^(run|runs|running|sprint\w*|corr\w*)$'
  walk = '^(walk\w*|camin\w*|anda\w*)$'
  idle ='^(idle\w*|breath\w*|standing|reposo|quieto)$'
}
# Kid y Katakuri (28-11-2026): su ataque se llama como el principio de su prompt (Lower_the_body_…: «lower», no «lowers»)
# (el segundo ataque de Zoro, «ataque», que no se usaba, se quitó de su exportación el 02-12-2026)
# Nuevos de Jujutsu Kaisen (03-12-2026): el ataque de Yuki, igual («Lower_the_body_bend…»), y el golpe recibido de
# Mahito, como el principio de su prompt («Snap_the_upper_body_slightly_backward…», sin ninguna palabra de $PL_KEYS)
$PL_NAMES = @{
  'kid/Lower_the_body_by_bending_the_knees_and_leaning_th' = 'punch'
  'katakuri/Lower_the_body_and_bend_the_knees_while_leaning_th' = 'punch'
  'yuki/Lower_the_body_bend_the_knees_and_lean_the_torso_f' = 'punch'
  'mahito/Snap_the_upper_body_slightly_backward_in_a_sharp_r' = 'hurt'
  # Black Clover (03-12-2026): el ataque de Charmy y el de Gordon, también «Lower_the_body…»
  'charmy/Lower_the_body_by_bending_the_knees_and_leaning_th' = 'punch'
  'gordon/Lower_the_body_bend_the_knees_and_lean_the_torso_f' = 'punch'
  # Hunter x Hunter (03-12-2026): el de Pouf (el de Youpi, también, hasta su diseño nuevo del 04-12-2026: ahora «ataque»)
  'pouf/Lower_the_body_bend_the_knees_and_lean_the_torso_f' = 'punch'
  # Diseños arreglados (04-12-2026): el ataque de Luffy, Robin y Naruto («Lower_the_body…»), el golpe recibido de Trunks
  # («Snap_the_upper_body_backward_and_flare…», sin ninguna palabra de $PL_KEYS) y el de Meruem, que PixelLab dejó como
  # una segunda derrota («derrota-eefc2a54»: es un golpe recibido, con chispas en el 2.º fotograma, y se recompone)
  'luffy/Lower_the_body_bend_the_knees_and_lean_the_torso_f' = 'punch'
  'robin/Lower_the_body_bend_the_knees_and_lean_the_torso_f' = 'punch'
  'naruto/Lower_the_body_bend_the_knees_and_lean_the_torso_f' = 'punch'
  'trunks/Snap_the_upper_body_backward_and_flare_the_arms_ou' = 'hurt'
  'meruem/derrota-eefc2a54' = 'hurt'
  # Calamidad Inmortal, el jefe final (05-12-2026, hasta que llegó Shenron ese mismo día; su exportación está ahora en
  # _retirado/jefe-final-calamidad/assets/bosses/src/calamidad): su aparición, la brecha dimensional
  # que abre al llegar («Trigger_a_massive_cosmic_dimensional_breach…»), es su animación spawn (la de la cinemática)
  'calamidad/Trigger_a_massive_cosmic_dimensional_breach_as_rea' = 'spawn'
  # Shenron, el jefe final desde el 05-12-2026 (en assets/bosses/src/shenron): su aparición (sube volando, desaparece y
  # baja del cielo enroscándose; solo de frente) y su ataque (se encoge y lanza un mordisco con las fauces abiertas)
  'shenron/Spawn_Animation' = 'spawn'
  'shenron/Wind_up_the_body_by_compressing_inward_sharply_the' = 'punch' }
# Fotogramas que no se guardan en la hoja ('<id>' = filas '<animación>-<n>', numeradas como en la exportación): los que
# no usa ninguna animación de su ficha (dirAnims en js/data/characters.js; los jefes, en SS.BOSSES de js/data/levels.js).
# Las demás filas conservan su nombre (punch-2 sigue siendo punch-2). Si una ficha empieza a usar uno, se quita de aquí
# y se vuelve a pasar la herramienta con -Only <id>. (Quitados el 02-12-2026: el 1.º del ataque y del golpe recibido es
# el reposo; los últimos del ataque, los que se giran hacia delante en alguna dirección; los demás, ver cada ficha.)
$PL_SKIP = @{
  brook = @('punch-1', 'punch-9', 'hurt-1'); buggy = @('hurt-1', 'punch-1', 'punch-9'); chaoz = @('punch-1', 'hurt-1')
  choji = @('hurt-1', 'punch-1', 'punch-9'); chopper = @('punch-1', 'hurt-1'); crocodile = @('punch-1', 'punch-9', 'hurt-1')
  franky = @('hurt-1', 'hurt-5', 'hurt-6', 'punch-1'); geto = @('punch-1', 'hurt-1'); gohan = @('hurt-1', 'punch-1', 'punch-8', 'punch-9')
  gojo = @('hurt-1', 'punch-1'); goku = @('hurt-1', 'punch-1'); hancock = @('punch-1', 'punch-9', 'hurt-1')
  hashirama = @('hurt-1', 'punch-1'); hinata = @('hurt-1', 'punch-1', 'punch-9'); hiruzen = @('hurt-1', 'punch-1', 'punch-9')
  ino = @('hurt-1', 'punch-1', 'punch-9'); itachi = @('hurt-1', 'punch-1'); jimbei = @('hurt-1', 'punch-1', 'punch-9')
  jiraiya = @('hurt-1', 'punch-1', 'punch-9'); katakuri = @('hurt-1', 'punch-1', 'punch-9'); kiba = @('hurt-1', 'punch-1', 'punch-9')
  kid = @('punch-1', 'punch-9', 'hurt-1'); krillin = @('punch-1', 'punch-9', 'hurt-1'); law = @('hurt-1', 'punch-1', 'punch-9')
  luffy = @('punch-1', 'hurt-1'); madara = @('punch-1', 'punch-6', 'punch-7', 'hurt-1'); megumi = @('punch-1', 'punch-9', 'hurt-1')
  mihawk = @('hurt-1', 'punch-1', 'punch-9'); minato = @('punch-1', 'punch-9', 'hurt-1'); nami = @('hurt-1', 'punch-1', 'punch-9')
  nanami = @('punch-1', 'hurt-1'); naruto = @('hurt-1', 'punch-1'); nobara = @('punch-1', 'punch-9', 'hurt-1')
  orochimaru = @('hurt-1', 'punch-1'); pain = @('punch-1', 'hurt-1'); panda = @('hurt-1', 'punch-1', 'punch-9')
  piccolo = @('hurt-1', 'punch-1'); robin = @('hurt-1', 'punch-1'); roger = @('hurt-1', 'punch-1', 'punch-9')
  roshi = @('punch-1', 'hurt-1'); sabo = @('hurt-1', 'punch-1', 'punch-9'); sai = @('hurt-1', 'punch-1')
  sakura = @('hurt-1', 'punch-1'); sanji = @('hurt-1', 'punch-1'); sasuke = @('hurt-1', 'punch-1')
  shanks = @('punch-1', 'punch-9', 'hurt-1'); shikamaru = @('punch-1', 'punch-9', 'hurt-1'); shino = @('punch-1', 'punch-8', 'punch-9', 'hurt-1')
  sukuna = @('hurt-1', 'hurt-7', 'punch-1'); tenshinhan = @('punch-1', 'punch-9', 'dead-9', 'hurt-1'); toji = @('punch-1', 'hurt-1')
  trunks = @('hurt-1', 'punch-1'); tsunade = @('punch-1', 'hurt-1'); usopp = @('punch-1', 'hurt-1', 'hurt-6', 'hurt-7', 'hurt-8', 'hurt-9')
  vegeta = @('punch-1', 'hurt-1'); yamato = @('punch-1', 'punch-9', 'hurt-1'); yamcha = @('hurt-1', 'punch-1', 'punch-7', 'punch-8', 'punch-9')
  yuji = @('hurt-1', 'punch-1'); yuta = @('punch-1', 'hurt-1'); zoro = @('punch-1')
  # nuevos de Dragon Ball (03-12-2026)
  dodoria = @('punch-1', 'punch-9', 'hurt-1'); ginyu = @('punch-1', 'punch-9', 'hurt-1'); gotenks = @('punch-1', 'punch-9', 'hurt-1')
  nappa = @('punch-1', 'punch-9', 'hurt-1'); raditz = @('punch-1', 'punch-9', 'hurt-1'); recoome = @('punch-1', 'punch-9', 'hurt-1')
  satan = @('punch-1', 'punch-9', 'hurt-1'); vegetto = @('punch-1', 'punch-9', 'hurt-1'); videl = @('punch-1', 'punch-9', 'hurt-1')
  zarbon = @('punch-1', 'punch-9', 'hurt-1')
  # nuevos de Jujutsu Kaisen (03-12-2026; Maki, Hanami, Jogo, Hakari y Mahito usan el 9.º del ataque: vuelven poco a
  # poco al reposo)
  choso = @('punch-1', 'punch-9', 'hurt-1'); dagon = @('punch-1', 'punch-9', 'hurt-1'); maki = @('punch-1', 'hurt-1')
  hanami = @('punch-1', 'hurt-1'); jogo = @('punch-1', 'hurt-1'); hakari = @('punch-1', 'hurt-1'); mahito = @('punch-1', 'hurt-1')
  # Black Clover (03-12-2026; casi todos usan el 9.º del ataque: vuelven poco a poco al reposo)
  asta = @('punch-1', 'hurt-1'); charmy = @('punch-1', 'hurt-1'); finral = @('punch-1', 'hurt-1'); fuegoleon = @('punch-1', 'hurt-1')
  gauche = @('punch-1', 'hurt-1'); gordon = @('punch-1', 'hurt-1'); grey = @('punch-1', 'hurt-1'); henry = @('punch-1', 'hurt-1')
  julius = @('punch-1', 'hurt-1'); luck = @('punch-1', 'hurt-1'); magna = @('punch-1', 'hurt-1'); mereoleona = @('punch-1', 'hurt-1')
  nacht = @('punch-1', 'hurt-1'); nero = @('punch-1', 'hurt-1'); noelle = @('punch-1', 'hurt-1'); zora = @('punch-1', 'hurt-1')
  vanessa = @('punch-1', 'punch-9', 'hurt-1'); william = @('punch-1', 'hurt-1'); yami = @('punch-1', 'punch-9', 'hurt-1')
  yuno = @('punch-1', 'punch-9', 'hurt-1')
  # Hunter x Hunter (03-12-2026; Feitan, sin el 9.º del golpe recibido: de lado le salen unos arañazos blancos)
  alluka = @('punch-1', 'hurt-1'); biscuit = @('punch-1', 'hurt-1'); chrollo = @('punch-1', 'hurt-1'); hisoka = @('punch-1', 'hurt-1')
  illumi = @('punch-1', 'hurt-1'); kite = @('punch-1', 'hurt-1'); kurapika = @('punch-1', 'hurt-1'); meruem = @('punch-1', 'hurt-1')
  netero = @('punch-1', 'hurt-1'); phinks = @('punch-1', 'hurt-1'); pitou = @('punch-1', 'hurt-1'); pouf = @('punch-1', 'hurt-1')
  silva = @('punch-1', 'hurt-1'); zeno = @('punch-1', 'hurt-1')
  # Calamidad Inmortal (el jefe final, 05-12-2026): el 1.º de su aparición es el reposo
  calamidad = @('spawn-1')
  # Shenron (el jefe final desde el 05-12-2026): el 1.º de su aparición y el de su ataque son el reposo. (De su aparición
  # se usan los otros 28, entera, desde la noche del 05-12-2026, a petición: hasta entonces, solo la bajada, del 9.º al
  # 17.º, a ~2 por segundo, y se veía a saltos)
  shenron = @('punch-1', 'spawn-1')
  # Youpi (diseño del 04-12-2026): sin el 9.º de la derrota (de lado pasa de golpe de agachado a tendido)
  youpi = @('punch-1', 'hurt-1', 'dead-9')
  # (Diseños arreglados del 04-12-2026: Chaoz, Sai, Naruto y William vuelven a usar el 9.º del ataque, y Chaoz el 7.º y
  # Naruto el 8.º: en sus diseños nuevos vuelven poco a poco al reposo)
  feitan = @('punch-1', 'hurt-1', 'hurt-9'); ging = @('punch-1', 'punch-9', 'hurt-1'); gon = @('punch-1', 'punch-9', 'hurt-1')
  killua = @('punch-1', 'punch-9', 'hurt-1'); leorio = @('punch-1', 'punch-9', 'hurt-1')
  todo = @('punch-1', 'punch-9', 'hurt-1'); toge = @('punch-1', 'punch-9', 'hurt-1'); yuki = @('punch-1', 'punch-9', 'hurt-1')
  # jefes: el Devorador de Islas, sin el final de su derrota (cierra la boca; solo usa del 1.º al 4.º)
  devorador = @('dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9')
}
# Exportaciones con direcciones cambiadas o que faltan: para cada dirección del juego, la carpeta de la exportación que
# la trae ('<dirección>' = en todas las animaciones; '<animación>/<dirección>' = solo en esa, con su nombre del juego:
# 'run/west'); '~<carpeta>' = esa carpeta reflejada en horizontal; '-' = vacía (fotogramas de 1 px transparentes, para
# una animación que solo se ve en una dirección, como la aparición de Shenron). En Kurama, la que PixelLab llama east mira a la
# izquierda y la west a la derecha (y north-east y north-west, igual); south-east y south-west sí están bien.
# Si falta una dirección y no se indica aquí: una variante suya si la hay (PixelLab a veces deja dos, east-61416e15 y
# east-dd1a1817: la primera) o, si no, la opuesta reflejada (west ↔ east, north-west ↔ north-east…), con un aviso.
# Animaciones en las que lo que sale por arriba del lienzo de PixelLab se desvanece (las n filas de arriba de cada
# fotograma, cada vez más transparentes) en vez de quedar cortado en seco: '<id>' = @{ <animación> = n }. Shenron sube
# volando y vuelve a bajar del cielo en su aparición, y su cuerpo atraviesa el borde de arriba (20: por encima de sus
# cuernos en los fotogramas en los que se le ve entero, de la fila 20 de su lienzo de 164 hacia abajo)
$PL_FADETOP = @{ shenron = @{ spawn = 20 } }
$PL_DIRFIX = @{
  kurama = @{ 'east' = 'west'; 'west' = 'east'; 'north-east' = 'north-west'; 'north-west' = 'north-east' }
  # Shenron (el jefe final, 05-12-2026): su ataque no trae la dirección de arriba (se usa la de arriba-derecha) y su
  # aparición viene solo de frente (la única que usa la cinemática): las demás direcciones, vacías ('-', sin copiarla 7
  # veces en la hoja)
  shenron = @{ 'punch/north' = 'north-east'; 'spawn/north' = '-'; 'spawn/north-east' = '-'; 'spawn/east' = '-'
    'spawn/south-east' = '-'; 'spawn/south-west' = '-'; 'spawn/west' = '-'; 'spawn/north-west' = '-' }
  # --- Nuevos jefes de las grietas (28-11-2026; revisados fotograma a fotograma). El fallo más repetido: en la derrota
  # de lado (y a veces en las diagonales de arriba) el jefe se gira hacia la cámara a media caída; sale de la diagonal de
  # abajo de su lado (o de arriba) que cae sin girarse. Y el ataque hacia arriba que a media animación se gira de lado ---
  # Birdy: su ataque hacia arriba se convierte en otro bicho (un dragón rosa de perfil) del 4.º fotograma en adelante; su
  # derrota de lado se gira hacia la cámara (sus diagonales de arriba no)
  birdy = @{ 'punch/north' = 'north-east'; 'dead/east' = 'north-east'; 'dead/west' = 'north-west' }
  # Chōmei: su ataque hacia arriba acaba mirando arriba-derecha; derrota de lado, girándose hacia la cámara
  chomei = @{ 'punch/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Gyūki: derrota en las diagonales de arriba (da media vuelta hacia la cámara) y de lado
  gyuki = @{ 'dead/north-east' = 'north'; 'dead/north-west' = 'north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  isobu = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Jūbi, Kokuō: derrota en las diagonales de arriba (da media vuelta hacia la cámara)
  jubi = @{ 'dead/north-east' = 'north'; 'dead/north-west' = 'north' }
  kokuo = @{ 'dead/north-east' = 'north'; 'dead/north-west' = 'north' }
  # Laboon: además, su ataque en las diagonales de arriba se pone de lado (sale del de su lado)
  laboon = @{ 'dead/north-east' = 'north'; 'dead/north-west' = 'north'; 'punch/north-east' = 'east'; 'punch/north-west' = 'west' }
  # Matatabi: su ataque hacia arriba se da la vuelta y enseña otra cara (de ojos cian)
  matatabi = @{ 'punch/north' = 'north-east'; 'dead/north-east' = 'north'; 'dead/north-west' = 'north' }
  # Megalo: su derrota solo cae de verdad hacia abajo (se hunde y se aplasta); en las otras 7 direcciones repite su
  # balanceo de quieto, sin caer: todas salen de la de abajo
  megalo = @{ 'dead/north' = 'south'; 'dead/north-east' = 'south'; 'dead/east' = 'south'; 'dead/south-east' = 'south'
    'dead/south-west' = 'south'; 'dead/west' = 'south'; 'dead/north-west' = 'south' }
  # Momoo: sus diagonales vienen cambiadas: north-east mira arriba-izquierda y north-west arriba-derecha; south-east mira
  # abajo-izquierda y south-west abajo-derecha (salvo su imagen quieta, que es la misma que la de south-east: la de
  # abajo-derecha, reflejada). Su west no es de perfil (es de tres cuartos de frente, casi como abajo-izquierda): su east
  # reflejada. Derrota en las diagonales de arriba, como la de Gyūki
  momoo = @{ 'north-east' = 'north-west'; 'north-west' = 'north-east'; 'south-east' = 'south-west'; 'south-west' = 'south-east'; 'west' = '~east'
    'idle/south-east' = '~south-east'; 'idle/south-west' = 'south-east'; 'dead/north-east' = 'north'; 'dead/north-west' = 'north' }
  # Pulpo Globo: en su derrota hacia abajo, el barco que lleva se convierte en unas piernas con pantalones y zapatillas
  pulpoglobo = @{ 'dead/south' = 'south-east' }
  # Saiken: al caminar en las diagonales de abajo, a media zancada se pone de frente (sale de la de su lado)
  saiken = @{ 'walk/south-east' = 'east'; 'walk/south-west' = 'west' }
  # Señor de la Costa: su derrota hacia abajo se zambulle y vuelve a salir entero; en las diagonales de arriba se gira
  # hacia la cámara; su ataque hacia arriba se retuerce y golpea hacia la derecha
  senorcosta = @{ 'dead/south' = 'south-east'; 'dead/north-east' = 'north'; 'dead/north-west' = 'north'; 'punch/north' = 'north-east' }
  # Shukaku: su ataque hacia arriba se pone de lado y golpea hacia la izquierda; derrota como la de Gyūki
  shukaku = @{ 'punch/north' = 'north-east'; 'dead/north-east' = 'north'; 'dead/north-west' = 'north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Son Gokū: su ataque hacia arriba se pone de lado mirando a la izquierda (su arriba-izquierda ya golpea hacia ahí)
  songoku = @{ 'punch/north' = 'north-west'; 'dead/north-east' = 'north'; 'dead/north-west' = 'north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Wadatsumi: las imágenes quietas vienen corridas una dirección (la que PixelLab llama north es la de arriba-izquierda,
  # su north-east la de arriba, su east la de arriba-derecha…). Al caminar y al atacar, su north es arriba-izquierda, su
  # north-east (al caminar) es arriba y su north-west repite la de la izquierda; no trae arriba-derecha (su north
  # reflejada). Su ataque hacia arriba no trae ninguna buena (la north-east se gira de lado): sale de arriba-izquierda.
  # Su derrota hacia arriba y en las diagonales de arriba no trae ninguna sin girarse hacia la cámara: la que empieza
  # en la dirección buena (se va girando mientras cae); de lado, las diagonales de abajo
  wadatsumi = @{ 'idle/north' = 'north-east'; 'idle/north-east' = 'east'; 'idle/east' = 'south-east'; 'idle/south-east' = 'south'
    'idle/south' = 'south-west'; 'idle/south-west' = 'west'; 'idle/west' = 'north-west'; 'idle/north-west' = 'north'
    'walk/north' = 'north-east'; 'walk/north-east' = '~north'; 'walk/north-west' = 'north'
    'punch/north' = 'north'; 'punch/north-east' = '~north'; 'punch/north-west' = 'north'
    'dead/north' = 'north-east'; 'dead/north-east' = '~north'; 'dead/north-west' = 'north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Zunesha: south-east y south-west vienen cambiadas en todas sus animaciones (como el este y el oeste de Kurama); su
  # ataque hacia arriba acaba mirando arriba-derecha; su derrota de lado se gira hacia la cámara
  zunesha = @{ 'south-east' = 'south-west'; 'south-west' = 'south-east'; 'punch/north' = 'north-east'; 'dead/east' = 'south-west'; 'dead/west' = 'south-east' }
  # Sakura: su ataque trae dos east y ningún east a secas: la dd1a1817 va a juego con su west (la otra lleva en la mano
  # de atrás un kunai que no sale en ninguna otra dirección). Su correr no trae west: east reflejada (lo hace solo)
  sakura = @{ 'punch/east' = 'east-dd1a1817' }
  # Ataques que se giran hacia la cámara en alguna dirección: esa dirección sale de otra que está bien
  # Pain: arriba-derecha y arriba-izquierda se giran de frente desde el 4.º fotograma: su ataque de lado
  pain = @{ 'punch/north-east' = 'east'; 'punch/north-west' = 'west' }
  # Hashirama: hacia arriba, el pelo se deforma (5.º-7.º) y arriba-izquierda acaba de frente: arriba-derecha (reflejada)
  hashirama = @{ 'punch/north' = 'north-east'; 'punch/north-west' = '~north-east' }
  # Itachi: su ataque arriba-derecha se gira de perfil (7.º-8.º): arriba-izquierda reflejada. Su derrota a la izquierda
  # y abajo-izquierda se da la vuelta al caer: la de la derecha y abajo-derecha, reflejadas
  itachi = @{ 'punch/north-east' = '~north-west'; 'dead/west' = '~east'; 'dead/south-west' = '~south-east' }
  # Madara: su ataque hacia arriba muestra una cara en la espalda (5.º-9.º): el de arriba-derecha (sin el 6.º y el 7.º,
  # que en las dos diagonales de arriba se giran; ver su ficha)
  madara = @{ 'punch/north' = 'north-east' }
  # Sasuke: su derrota abajo-izquierda se da la vuelta al caer: la de abajo-derecha reflejada
  sasuke = @{ 'dead/south-west' = '~south-east' }
  # --- Nuevos de la Colección de Naruto (28-11-2026; revisados fotograma a fotograma) ---
  # Choji: al correr abajo-derecha y abajo-izquierda pasa a mitad del paso de perfil (1.º-3.º) a tres cuartos de frente
  # (4.º-8.º, con el emblema del pecho): el de lado. Su ataque hacia arriba se gira de perfil enseñando la cara: el de
  # arriba-derecha (de espaldas casi todo el rato)
  choji = @{ 'run/south-east' = 'east'; 'run/south-west' = 'west'; 'punch/north' = 'north-east' }
  # Hinata: su ataque hacia abajo se gira de perfil y suelta un destello amarillo suelto (5.º): el de abajo-derecha. Su
  # derrota hacia arriba pierde el pelo al arrodillarse (7.º-9.º): la de arriba-derecha
  hinata = @{ 'punch/south' = 'south-east'; 'dead/north' = 'north-east' }
  # Hiruzen: su ataque hacia arriba pasa de golpe de espaldas a una estocada de perfil (4.º → 5.º): el de arriba-derecha,
  # que gira poco a poco. Su derrota hacia arriba se queda sin cabeza al arrodillarse y de lado pasa de golpe de agachado
  # a tendido (5.º → 6.º): la de arriba-derecha y las diagonales de abajo
  hiruzen = @{ 'punch/north' = 'north-east'; 'dead/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Ino: su derrota en las diagonales de arriba se da la vuelta y cae enseñando la cara: la de arriba (reflejada a la
  # izquierda)
  ino = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Kiba: en reposo arriba-derecha y arriba-izquierda le flota una mancha de piel suelta junto al cuerpo (4.º-7.º): el
  # reposo de espaldas. Su ataque hacia arriba se gira de perfil enseñando la cara (el de arriba-derecha) y hacia abajo
  # el pelo se le deforma en dos bolas (5.º-6.º; el de abajo-derecha). Su derrota en las diagonales de arriba se gira de
  # golpe hacia la cámara (la de arriba) y de lado pasa de golpe de agachado a tendido (las diagonales de abajo)
  kiba = @{ 'idle/north-east' = 'north'; 'idle/north-west' = '~north'; 'punch/north' = 'north-east'; 'punch/south' = 'south-east'
    'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Orochimaru: su derrota hacia arriba se queda sin cabeza al arrodillarse (4.º-9.º): la de arriba-derecha
  orochimaru = @{ 'dead/north' = 'north-east' }
  # Sai y Shikamaru: su derrota de lado pasa de golpe de agachado a tendido (4.º → 5.º): las diagonales de abajo
  # Sai (diseño del 04-12-2026): su derrota de lado se gira de golpe hacia la cámara en el 7.º (las diagonales de abajo)
  # y su ataque hacia arriba se gira de perfil y ya no vuelve (el de arriba-derecha)
  sai = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west'; 'punch/north' = 'north-east' }
  shikamaru = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Shino: su ataque hacia arriba se gira a la derecha y luego a la izquierda (3.º-7.º): el de arriba-derecha, que solo
  # gira una vez. (Su diseño trae la capucha puesta de espaldas y de frente y quitada de lado y en las diagonales de
  # abajo, con el abrigo más tostado en estas: viene así de sus rotaciones de PixelLab)
  shino = @{ 'punch/north' = 'north-east' }
  # --- Colección de One Piece ---
  # Zoro: su ataque arriba-derecha y arriba-izquierda se gira de perfil y lanza el brazo hacia atrás: el de lado
  zoro = @{ 'punch/north-east' = 'east'; 'punch/north-west' = 'west' }
  # Usopp: su ataque en las diagonales de arriba saca un tirachinas y un palo que no salen en ninguna otra dirección (y
  # cambian de mano): el de lado. Su derrota hacia arriba se gira de perfil y cae enseñando la cara: la de arriba-derecha
  usopp = @{ 'punch/north-east' = 'east'; 'punch/north-west' = 'west'; 'dead/north' = 'north-east' }
  # Sanji: su ataque arriba-derecha se gira de perfil con un remolino que no se va: arriba-izquierda reflejada; a la
  # izquierda apenas se agacha (a la derecha se lanza a fondo): la derecha reflejada. Su derrota abajo-izquierda lleva
  # una mancha blanca en la espalda y arriba-izquierda cae hacia el otro lado: las de la derecha, reflejadas
  sanji = @{ 'punch/north-east' = '~north-west'; 'punch/west' = '~east'; 'dead/south-west' = '~south-east'; 'dead/north-west' = '~north-east' }
  # Robin (diseño del 04-12-2026): su derrota hacia arriba y en las diagonales de arriba se da la vuelta hacia la cámara
  # (de golpe en el 3.º o el 4.º): la de lado, que cae de espaldas. Hacia abajo pasa de golpe de agachada a tendida
  # (5.º → 6.º): la de abajo-derecha. (Su diseño anterior: la derrota hacia arriba, la de arriba-derecha, y al correr
  # arriba-izquierda, arriba-derecha reflejada)
  robin = @{ 'dead/north' = 'east'; 'dead/north-east' = 'east'; 'dead/north-west' = 'west'; 'dead/south' = 'south-east' }
  # Nami: su derrota hacia arriba cae de lado y hacia abajo pasa de golpe de agachada a tendida: las diagonales
  nami = @{ 'dead/north' = 'north-east'; 'dead/south' = 'south-east' }
  # Luffy (diseño del 04-12-2026): su derrota hacia arriba y en las diagonales de arriba se da la vuelta hacia la cámara
  # (en el 4.º o el 5.º): la de lado, que cae de espaldas. (Su diseño anterior: solo hacia arriba, la de arriba-derecha)
  luffy = @{ 'dead/north' = 'east'; 'dead/north-east' = 'east'; 'dead/north-west' = 'west' }
  # Jimbei: al correr arriba-izquierda lleva motas sueltas alrededor: arriba-derecha reflejada
  jimbei = @{ 'run/north-west' = '~north-east' }
  # Franky: su derrota hacia arriba se queda de pie y aparece tendido de golpe, con la nuca sobre un cuerpo de frente:
  # la de arriba-derecha
  franky = @{ 'dead/north' = 'north-east' }
  # Brook: su ataque de lado le pone cara de persona en vez de calavera: el de las diagonales de abajo. Al correr
  # arriba-izquierda se gira de perfil enseñando la cara: arriba-derecha reflejada
  brook = @{ 'punch/east' = 'south-east'; 'punch/west' = 'south-west'; 'run/north-west' = '~north-east' }
  # Chopper (diseño del 04-12-2026): su derrota de lado se gira hacia la cámara y acaba sentado de cara: la de las
  # diagonales de abajo. (Su diseño anterior: el golpe recibido de lado, el de las diagonales de abajo)
  chopper = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # --- Nuevos de la Colección de One Piece (28-11-2026; revisados fotograma a fotograma) ---
  # Hancock: su derrota hacia arriba se da la vuelta y acaba sentada de frente: la de arriba-derecha
  hancock = @{ 'dead/north' = 'north-east' }
  # Derrotas en las diagonales de arriba que se giran de golpe hacia la cámara (Crocodile y Sabo; Kid, además, sin el
  # brazo de metal y con otra ropa; Roger, con otra cara, sin bigote): la de arriba (reflejada a la izquierda)
  crocodile = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  kid = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  roger = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  sabo = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Mihawk: al correr de lado se gira de frente en el 7.º y el 8.º (sin la espada a la espalda): el de las diagonales de
  # abajo. Su derrota en las diagonales de abajo pasa de golpe de pie a tendido (y el sombrero cambia de color): la de lado
  mihawk = @{ 'run/east' = 'south-east'; 'run/west' = 'south-west'; 'dead/south-east' = 'east'; 'dead/south-west' = 'west' }
  # Katakuri: su derrota no trae abajo-izquierda: abajo-derecha reflejada (lo haría solo; así queda dicho)
  katakuri = @{ 'dead/south-west' = '~south-east' }
  # Shanks: su ataque hacia arriba se queda sin ropa (5.º-8.º) y su derrota hacia arriba lleva manchas azules en los
  # hombros: los de arriba-derecha
  shanks = @{ 'punch/north' = 'north-east'; 'dead/north' = 'north-east' }
  # Law: su derrota hacia abajo pierde el gorro y le cambia la cara al caer (5.º): la de abajo-derecha
  law = @{ 'dead/south' = 'south-east' }
  # --- Colección de Dragon Ball --- (en todas, las direcciones de la izquierda son las de la derecha reflejadas)
  # Chaoz (diseño del 04-12-2026): al correr en las diagonales de arriba le sale una melena blanca por detrás (él es
  # calvo): la carrera de lado. Su derrota en las diagonales de arriba se da la vuelta de golpe y cae boca arriba de
  # cara (4.º → 5.º): la de arriba. (Su diseño anterior: al correr y en la derrota hacia abajo, las de abajo-derecha)
  chaoz = @{ 'run/north-east' = 'east'; 'run/north-west' = 'west'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Krilin: su derrota en las diagonales de arriba acaba flotando con la cabeza alzada: la de arriba (reflejada a la
  # izquierda)
  krillin = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Roshi: su derrota arriba-izquierda (dibujada aparte) cae de espaldas sobre el caparazón: arriba-derecha reflejada
  roshi = @{ 'dead/north-west' = '~north-east' }
  # Piccolo: su derrota hacia arriba acaba sentado y hacia abajo pasa de golpe de agachado a tendido: las diagonales
  piccolo = @{ 'dead/north' = 'north-east'; 'dead/south' = 'south-east' }
  # Gohan: su derrota hacia arriba pasa de sentado a tendido de lado de golpe: la de arriba-derecha
  gohan = @{ 'dead/north' = 'north-east' }
  # Trunks (diseño del 04-12-2026): su ataque hacia arriba se gira de perfil a la izquierda y ya no vuelve: el de
  # arriba-derecha. Su derrota de lado se gira y acaba tendido de cara a la cámara: las diagonales de abajo. (Su diseño
  # anterior: el reposo arriba-izquierda y el correr abajo-izquierda, los de la derecha reflejados; el golpe recibido
  # east-a8a47b69, y la derrota hacia arriba, la de arriba-derecha)
  trunks = @{ 'punch/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Goku: su ataque en las diagonales de arriba se lanza hacia la cámara y enseña la cara con otros ojos: el de arriba.
  # Su derrota hacia arriba se gira de golpe y hacia abajo pasa de golpe de pie a tendido: las diagonales
  goku = @{ 'punch/north-east' = 'north'; 'punch/north-west' = 'north'; 'dead/north' = 'north-east'; 'dead/south' = 'south-east' }
  # --- Nuevos de la Colección de Dragon Ball (03-12-2026; revisados fotograma a fotograma). Aquí la izquierda no siempre
  # es la derecha reflejada (Ginyu, Dodoria y Nappa traen su oeste dibujado aparte) ---
  # Ginyu: al correr en las diagonales de arriba la cabeza se le deforma en una melena morada (él es calvo): la carrera de
  # lado. Su derrota hacia arriba se da la vuelta enseñando la cara, y de lado se gira hacia la cámara: la de
  # arriba-derecha y las diagonales de abajo
  ginyu = @{ 'run/north-east' = 'east'; 'run/north-west' = 'west'; 'dead/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Dodoria: su ataque hacia arriba se da la vuelta hacia la cámara (2.º-9.º): el de arriba-derecha. Su derrota en las
  # diagonales de arriba pasa de golpe de pie a tendido (5.º → 6.º): la de arriba
  dodoria = @{ 'punch/north' = 'north-east'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Gotenks: su ataque hacia abajo se pone de perfil (3.º-8.º): el de abajo-derecha. Su derrota en las diagonales de
  # arriba se gira hacia la cámara: la de arriba
  gotenks = @{ 'punch/south' = 'south-east'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Mr. Satan: su derrota hacia arriba pierde el afro al caer (5.º-9.º) y en las diagonales de arriba se da la vuelta y
  # acaba sentado de cara: la de lado (cae de espaldas)
  satan = @{ 'dead/north' = 'east'; 'dead/north-east' = 'east'; 'dead/north-west' = 'west' }
  # Nappa: su derrota en las diagonales de arriba se gira hacia la cámara al caer: la de arriba
  nappa = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Raditz: su ataque hacia abajo se pone de perfil (4.º-6.º): el de abajo-derecha. Su derrota hacia arriba pierde la
  # melena al arrodillarse (3.º-9.º) y en las diagonales de arriba se gira de cara: la de lado
  raditz = @{ 'punch/south' = 'south-east'; 'dead/north' = 'east'; 'dead/north-east' = 'east'; 'dead/north-west' = 'west' }
  # Vegetto: su ataque hacia arriba se pone de perfil y ya no vuelve (4.º-9.º): el de arriba-derecha; hacia abajo,
  # también de perfil (6.º-8.º): el de abajo-derecha. Su derrota en las diagonales de arriba se gira de cara: la de arriba
  vegetto = @{ 'punch/north' = 'north-east'; 'punch/south' = 'south-east'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Videl: su derrota hacia arriba se da la vuelta y acaba sentada de cara (5.º-9.º): la de arriba-derecha
  videl = @{ 'dead/north' = 'north-east' }
  # Zarbon: su ataque hacia arriba le pone la cara y las manos amarillas (3.º-8.º): el de arriba-derecha. Su derrota de
  # lado se gira y acaba sentado de cara: las diagonales de abajo
  zarbon = @{ 'punch/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # --- Colección de Jujutsu Kaisen --- (también con la izquierda reflejada de la derecha)
  # Derrotas hacia arriba que se giran enseñando la cara (o sin la venda de Gojo, o sin las marcas de Sukuna), que pasan
  # de golpe a tendido o en las que el pelo cambia (Nobara): la de arriba-derecha. Hacia abajo, las que pasan de golpe
  # de estar de pie o de rodillas a tendido: la de abajo-derecha
  nobara = @{ 'dead/north' = 'north-east'; 'hurt/north' = 'north-east' }   # su golpe recibido hacia arriba: el pelo en púas
  megumi = @{ 'dead/north' = 'north-east' }
  nanami = @{ 'dead/south' = 'south-east' }
  # Geto: su derrota trae dos north: la 777d5246 (la eda95def acaba con una cara dibujada en la nuca). Su ataque en las
  # diagonales de arriba gira 90° en dos fotogramas: el de arriba
  geto = @{ 'dead/north' = 'north-777d5246'; 'punch/north-east' = 'north'; 'punch/north-west' = 'north' }
  # Yuta: en su ataque en las diagonales de arriba la funda de la katana se dobla como una goma: el de arriba
  yuta = @{ 'punch/north-east' = 'north'; 'punch/north-west' = 'north'; 'dead/south' = 'south-east' }
  yuji = @{ 'dead/north' = 'north-east'; 'dead/south' = 'south-east' }
  # Sukuna: su ataque en las diagonales de arriba se gira y enseña una cara sin sus marcas (parece Yuji) y acaba de
  # espaldas dando una patada: el de lado
  sukuna = @{ 'punch/north-east' = 'east'; 'punch/north-west' = 'west'; 'dead/north' = 'north-east' }
  gojo = @{ 'dead/north' = 'north-east'; 'dead/south' = 'south-east' }
  # --- Nuevos de la Colección de Jujutsu Kaisen (03-12-2026; revisados fotograma a fotograma) ---
  # Todo: su derrota de lado acaba tendido de cara a la cámara (5.º) y en las diagonales de arriba pasa de golpe de
  # hecho una bola a tendido de lado, con las manos deformadas (7.º): las diagonales de abajo y la de arriba
  todo = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Choso: su derrota en las diagonales de arriba se da la vuelta y acaba de cara (5.º), y de lado acaba de cara a la
  # cámara (7.º): la de arriba y las diagonales de abajo
  choso = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Dagon: su ataque hacia arriba le cambia la cabeza por la de un diablillo rojo con cuernos (3.º-8.º): el de
  # arriba-derecha. Su derrota hacia arriba lo convierte en un diablo con cuernos, en las diagonales de arriba se gira y le
  # cambia la cara (una trompa en vez de tentáculos) y de lado acaba de golpe tendido de cara (5.º): ninguna hacia arriba
  # sirve, así que todas salen de las de abajo (de frente y las diagonales). (Su capa, vista de espaldas, es de color
  # malva y no azul marino como en las demás direcciones: viene así de sus rotaciones)
  dagon = @{ 'punch/north' = 'north-east'; 'dead/north' = 'south'; 'dead/north-east' = 'south-east'; 'dead/north-west' = 'south-west'
    'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Maki: al correr de lado se cambia de ropa a media zancada (6.º-8.º: chaqueta con botones y pantalones en vez de
  # falda y medias): las diagonales de abajo. Su derrota en las diagonales de arriba se da la vuelta y acaba de cara: la
  # de arriba
  maki = @{ 'run/east' = 'south-east'; 'run/west' = 'south-west'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Toge: al correr de lado el cuello alto le baja y le sube cada paso (3.º-7.º): las diagonales de abajo. Su golpe
  # recibido trae dos south-east: la e3266119, la que va a juego con su south-west (la otra lleva motas rojas)
  toge = @{ 'run/east' = 'south-east'; 'run/west' = 'south-west'; 'hurt/south-east' = 'south-east-e3266119' }
  # Yuki: su derrota en las diagonales de arriba se da la vuelta y acaba de cara: la de arriba
  yuki = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Hanami: su ataque hacia arriba se gira de cara y ya no vuelve (7.º-9.º): el de arriba-derecha. Al correr en las
  # diagonales de arriba el brazo blanco se le vuelve una manga oscura y le sale una bufanda de pelo: la carrera de
  # espaldas. Su derrota en las diagonales de arriba se da la vuelta y acaba sentada de cara (la de arriba, sin reflejar:
  # la banda queda del mismo lado), y de lado gira la cara hacia la cámara al caer (las diagonales de abajo)
  hanami = @{ 'punch/north' = 'north-east'; 'run/north-east' = 'north'; 'run/north-west' = 'north'; 'dead/north-east' = 'north'
    'dead/north-west' = 'north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Jogo: su derrota de lado pasa de golpe de agachado a hecho un ovillo en el suelo (5.º → 6.º): las diagonales de abajo
  jogo = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Hakari: su derrota de lado pasa de golpe de agachado a tendido boca arriba (4.º → 5.º): las diagonales de arriba,
  # que se encogen poco a poco (las de abajo también caen de golpe, 6.º → 7.º, pero no hay otra mejor)
  hakari = @{ 'dead/east' = 'north-east'; 'dead/west' = 'north-west' }
  # Mahito: al correr hacia arriba se le queda el pelo corto: la de arriba-derecha. Su ataque hacia arriba se retuerce de
  # lado y ya no vuelve, con el pelo más corto: el de arriba-derecha. Su derrota en las diagonales de arriba acaba de
  # cara (la de arriba) y de lado se gira de frente hecho un ovillo (las diagonales de abajo)
  mahito = @{ 'run/north' = 'north-east'; 'punch/north' = 'north-east'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north'
    'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # --- Colección de Black Clover (03-12-2026; revisados fotograma a fotograma) ---
  # Asta: ningún arreglo (su derrota pasa de rodillas a tendido en un fotograma, igual en todas las direcciones)
  # Charmy: su derrota de lado y en las diagonales de arriba se gira hacia la cámara (las diagonales de abajo y la de
  # arriba); su golpe recibido de frente pierde el moño y le cambia la cara (2.º-6.º) y su ataque hacia abajo se va de
  # lado y no vuelve: los de abajo-derecha
  charmy = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west'; 'dead/north-east' = 'north'; 'dead/north-west' = 'north'
    'hurt/south' = 'south-east'; 'punch/south' = 'south-east' }
  # Finral: su derrota hacia arriba acaba tendido de lado enseñando la cara (8.º-9.º): la de arriba-derecha
  finral = @{ 'dead/north' = 'north-east' }
  # Fuegoleon: su ataque hacia arriba le vuelve la chaqueta azul celeste y se queda de perfil: el de arriba-derecha. Su
  # derrota en las diagonales de arriba se gira de cara con otra cara (más joven): la de arriba
  fuegoleon = @{ 'punch/north' = 'north-east'; 'dead/north-east' = 'north'; 'dead/north-west' = 'north' }
  # Gauche: su derrota en las diagonales de arriba pasa de golpe de agachado a tendido de cara (7.º) y hacia abajo se
  # queda de golpe en un montón (9.º): la de arriba y la de abajo-derecha
  gauche = @{ 'dead/north-east' = 'north'; 'dead/north-west' = 'north'; 'dead/south' = 'south-east' }
  # William (diseño del 04-12-2026): su ataque hacia arriba le pone las mangas y las piernas verde menta (4.º-8.º): el de
  # arriba-derecha. Su derrota en las diagonales de arriba le cambia la ropa (pantalones rojos o verde oliva y camisa
  # azul) y se vuelve a levantar: la de arriba, que cae bajo la capa. (Su diseño anterior: el ataque y la derrota en las
  # diagonales de arriba, los de arriba)
  william = @{ 'punch/north' = 'north-east'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north' }
  # Yuno: su ataque hacia arriba le cambia los colores (pantalón azul celeste, guantes amarillos sin manos) y su derrota
  # hacia arriba pasa de golpe de sentado a tendido enseñando la cara: los de arriba-derecha
  yuno = @{ 'punch/north' = 'north-east'; 'dead/north' = 'north-east' }
  # (Vanessa, Yami y Zora: ningún arreglo)
  # Magna: su derrota en las diagonales de arriba le pone una franja verde en la ropa al quedar tendido (la de arriba) y
  # hacia abajo pasa de golpe de un salto a tendido (la de abajo-derecha)
  magna = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/south' = 'south-east' }
  # Mereoleona: su ataque hacia abajo se pone de perfil (el de abajo-derecha); su derrota de lado acaba de cara a la
  # cámara (las diagonales de abajo)
  mereoleona = @{ 'punch/south' = 'south-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Nacht: su ataque en las diagonales de arriba le cambia la ropa (camisa verde menta y pantalón pardo): el de lado; hacia
  # abajo se pone de perfil: el de abajo-derecha. Al correr hacia arriba lleva las piernas pardas y los antebrazos al
  # aire: la de arriba-derecha. Su derrota de lado acaba boca arriba de cara (las diagonales de abajo) y hacia arriba se le
  # deforma la cabeza (5.º-6.º): la de arriba-derecha (la menos mala: acaba sentado con un muslo caqui)
  nacht = @{ 'punch/north-east' = 'east'; 'punch/north-west' = 'west'; 'punch/south' = 'south-east'; 'run/north' = 'north-east'
    'dead/east' = 'south-east'; 'dead/west' = 'south-west'; 'dead/north' = 'north-east' }
  # Nero: su derrota hacia arriba se da la vuelta y acaba sentada de cara (la de arriba-derecha), y de lado se gira de
  # cara al encogerse (las diagonales de abajo)
  nero = @{ 'dead/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Noelle: su ataque en las diagonales de arriba se pone de perfil, salta y ya no vuelve: el de arriba. Su derrota en
  # las diagonales de abajo pasa de golpe de rodillas a tendida (7.º → 8.º): la de abajo
  noelle = @{ 'punch/north-east' = 'north'; 'punch/north-west' = '~north'; 'dead/south-east' = 'south'; 'dead/south-west' = '~south' }
  # Gordon: su derrota hacia arriba se da la vuelta y le cambia la cara y la piel (parece otro): la de arriba-derecha
  gordon = @{ 'dead/north' = 'north-east' }
  # Henry: hacia arriba, al correr la mano se le vuelve una bola parda, al atacar se queda sin chaqueta y de perfil, y al
  # caer se da la vuelta y se sienta de cara: los de arriba-derecha. Su derrota de lado se gira de cara (las diagonales de
  # abajo, las menos malas) y en las diagonales de abajo pasa de golpe de agachado a tendido (la de abajo)
  henry = @{ 'run/north' = 'north-east'; 'punch/north' = 'north-east'; 'dead/north' = 'north-east'; 'dead/east' = 'south-east'
    'dead/west' = 'south-west'; 'dead/south-east' = 'south'; 'dead/south-west' = 'south' }
  # Julius: su ataque hacia arriba le deforma el cuerpo (la capa se le vuelve unas alas y las piernas se abren en X): el de
  # arriba-derecha. (Su ataque, golpe recibido, derrota y carrera solo traen 5 direcciones: las del oeste salen de las del
  # este reflejadas, y van a juego con su reposo del oeste)
  julius = @{ 'punch/north' = 'north-east' }
  # Luck: su ataque en las diagonales de arriba se da la vuelta hasta enseñar la cara (5.º-7.º): el de arriba (reflejado
  # hacia la derecha). Su derrota hacia abajo pasa de golpe de rodillas de cara a tendido de perfil: la de abajo-derecha
  luck = @{ 'punch/north-east' = '~north'; 'punch/north-west' = 'north'; 'dead/south' = 'south-east' }
  # (Grey: ningún arreglo)
  # --- Colección de Hunter x Hunter (03-12-2026; revisados fotograma a fotograma) ---
  # Phinks, Zeno: su derrota en las diagonales de arriba y de lado se gira hacia la cámara: la de arriba y las diagonales
  # de abajo
  phinks = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  zeno = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Pouf: igual, y su ataque hacia arriba se gira de espaldas a la izquierda y ya no vuelve: el de arriba-derecha
  pouf = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west'
    'punch/north' = 'north-east' }
  # Silva (diseño del 04-12-2026): su derrota hacia arriba se queda con el pelo corto y de punta (5.º-6.º): la de
  # arriba-derecha. (Su diseño anterior: además, la derrota de lado, las diagonales de abajo)
  silva = @{ 'dead/north' = 'north-east' }
  # (Youpi: ningún arreglo de direcciones; con su diseño del 04-12-2026, sin el 9.º de la derrota: ver $PL_SKIP)
  # Biscuit, Feitan: su derrota en las diagonales de arriba y de lado se gira hacia la cámara: la de arriba y las
  # diagonales de abajo
  # Alluka (diseño del 04-12-2026): su ataque hacia arriba se gira de perfil y ya no vuelve: el de arriba-derecha. Su
  # derrota de lado se gira y acaba sentada de cara: las diagonales de abajo. (Su diseño anterior: además, la derrota en
  # las diagonales de arriba, la de arriba)
  alluka = @{ 'punch/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  biscuit = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  feitan = @{ 'dead/north-east' = 'north'; 'dead/north-west' = '~north'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Chrollo: su derrota hacia arriba salta de golpe a tendido de lado, de cara y sin la cruz de la espalda: la de
  # arriba-derecha
  chrollo = @{ 'dead/north' = 'north-east' }
  # Ging: al correr de lado se cambia de ropa (pantalón azul marino, correas en el pecho y un fardo a la espalda): las
  # diagonales de abajo (las menos malas: corre en diagonal al ir de lado)
  ging = @{ 'run/east' = 'south-east'; 'run/west' = 'south-west' }
  # Kite: su ataque hacia arriba le pone una chaqueta negra con botones y se queda de perfil (el de arriba-derecha); su
  # golpe recibido de frente le cambia la cara (el de abajo-derecha). Su derrota en las diagonales de arriba se gira
  # hacia la cámara (la de arriba), de lado acaba sentado de cara y en las diagonales de abajo cae de golpe boca arriba:
  # estas cuatro, la de abajo (se dobla poco a poco)
  kite = @{ 'punch/north' = 'north-east'; 'hurt/south' = 'south-east'; 'dead/north-east' = 'north'; 'dead/north-west' = '~north'
    'dead/east' = 'south'; 'dead/west' = 'south'; 'dead/south-east' = 'south'; 'dead/south-west' = 'south' }
  # Kurapika: su golpe recibido de lado gira el cuerpo hacia la cámara con la cabeza de espaldas (las diagonales de
  # abajo); su derrota en las diagonales de abajo y hacia abajo pasa de golpe de rodillas a tendido: la de lado
  kurapika = @{ 'hurt/east' = 'south-east'; 'hurt/west' = 'south-west'; 'dead/south-east' = 'east'; 'dead/south-west' = 'west'
    'dead/south' = 'east' }
  # Leorio: su derrota hacia arriba se da la vuelta y cae de cara, sin las gafas (la de arriba-derecha); al correr hacia
  # abajo lleva otro peinado (la de abajo-derecha)
  leorio = @{ 'dead/north' = 'north-east'; 'run/south' = 'south-east' }
  # Meruem (diseño del 04-12-2026): su derrota de lado se gira hacia la cámara y acaba sentado de cara con las piernas
  # abiertas (4.º → 5.º): las diagonales de abajo. (Su diseño anterior: la derrota en las diagonales de arriba, la de arriba)
  meruem = @{ 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Pitou: su ataque hacia arriba se queda de perfil enseñando la cara y su derrota hacia arriba acaba de lado con los ojos
  # verdes y sin cola: los de arriba-derecha
  pitou = @{ 'punch/north' = 'north-east'; 'dead/north' = 'north-east' }
  # Hisoka: su ataque en las diagonales de arriba se queda de perfil y acaba de cara (el de arriba). Su derrota hacia
  # arriba salta de golpe a tendido de cara con otra cara, y en las diagonales de arriba cae de perfil enseñando la cara:
  # ninguna de espaldas sirve, así que salen de la de lado (cae de bruces)
  hisoka = @{ 'punch/north-east' = 'north'; 'punch/north-west' = 'north'; 'dead/north' = 'east'; 'dead/north-east' = 'east'
    'dead/north-west' = 'west' }
  # Illumi (diseño del 04-12-2026): su derrota hacia arriba se da la vuelta de golpe hacia la cámara (2.º → 3.º): la de
  # arriba-derecha, que se encoge y cae de espaldas rodando. De lado se gira y acaba sentado de cara: las diagonales de
  # abajo. (Su diseño anterior: al correr hacia abajo, la de abajo-derecha, y la derrota hacia arriba y en las diagonales
  # de arriba, la de lado)
  illumi = @{ 'dead/north' = 'north-east'; 'dead/east' = 'south-east'; 'dead/west' = 'south-west' }
  # Netero: su derrota en las diagonales de arriba se da la vuelta y cae boca arriba de cara (la de arriba), y de lado se
  # agacha de frente de golpe: la de abajo-izquierda (cae de espaldas; reflejada hacia la derecha)
  netero = @{ 'dead/north-east' = 'north'; 'dead/north-west' = 'north'; 'dead/east' = '~south-west'; 'dead/west' = 'south-west' }
  # Killua: su derrota hacia arriba se gira de perfil y acaba enseñando la cara: la de arriba-derecha
  killua = @{ 'dead/north' = 'north-east' }
  # (Gon: ningún arreglo; su golpe recibido solo trae 5 direcciones: las del oeste, las del este reflejadas)
}
$PL_OPP = @{ 'east' = 'west'; 'west' = 'east'; 'north-east' = 'north-west'; 'north-west' = 'north-east'; 'south-east' = 'south-west'; 'south-west' = 'south-east' }
# De dónde sale la dirección $d de la animación $a ($a.dirs: carpeta → archivos): { paths, mirror, label }
function PL-Source([string]$id, $a, [string]$d) {
  $fix = $PL_DIRFIX[$id]; $spec = $null
  if ($fix) { if ($fix.ContainsKey("$($a.name)/$d")) { $spec = $fix["$($a.name)/$d"] } elseif ($fix.ContainsKey($d)) { $spec = $fix[$d] } }
  if ($spec -eq '-') { return @{ paths = @(); mirror = $false; label = '-'; empty = $true } }   # (vacía: ver $PL_DIRFIX)
  if (-not $spec) {
    if ($a.dirs.ContainsKey($d)) { $spec = $d }
    else {
      $v = @($a.dirs.Keys | Where-Object { $_ -like "$d-*" -and $PL_DIRS -notcontains $_ } | Sort-Object)   # (north-east no es una variante de north)
      if ($v.Count) { $spec = $v[0]; Write-Warning "${id}: $($a.src) no trae '$d'; se usa '$($v[0])'$(if ($v.Count -gt 1) { " (hay $($v.Count): se elige en `$PL_DIRFIX)" })" }
      elseif ($PL_OPP.ContainsKey($d) -and $a.dirs.ContainsKey($PL_OPP[$d])) { $spec = '~' + $PL_OPP[$d]; Write-Warning "${id}: $($a.src) no trae '$d'; se usa '$($PL_OPP[$d])' reflejada" }
      else { throw "${id}: la animación $($a.src) no trae '$d'" }
    }
  }
  $folder = $spec.TrimStart('~')
  if (-not $a.dirs.ContainsKey($folder)) { throw "${id}: $($a.src): no existe la carpeta '$folder'" }
  return @{ paths = @($a.dirs[$folder]); mirror = $spec.StartsWith('~'); label = $spec }
}
# Pixel art de PixelLab: cada fotograma viene en su propio lienzo (128x128, o algo mayor en las animaciones: 132, 136…,
# crecido por igual hacia los lados) con el personaje en el mismo sitio en todos: el centro del lienzo es su posición en
# el suelo, también al girarse. Así se anclan (ancla x: el centro del lienzo; suelo: $G px por debajo del centro, el punto
# medio entre el pie más alto y el más bajo del primer fotograma del reposo en las 8 direcciones; de frente o de espaldas
# los pies quedan un poco más arriba que de lado, como en el dibujo), y se conservan los desplazamientos del dibujo (al
# recibir un golpe se echa hacia atrás, al caer queda tendido delante). Salvo correr y caminar ($FREE):
# PixelLab no las coloca como las demás (en Naruto, correr hacia arriba va 12 px a la derecha y hacia abajo, 12 px más
# alto), así que en cada dirección se llevan al sitio del reposo: la mediana del centro de sus fotogramas al centro del
# primer fotograma del reposo, y la mediana de sus pies, a sus pies. Sin reescalar (todas vienen a la misma escala).
# Retrato: el primer fotograma del reposo de frente, ampliado sin suavizar (salvo los jefes: -portrait $false).
# Sin animación de reposo (Kurama), el reposo es la imagen quieta de cada dirección (rotations/): un fotograma.
# outDir, rel: dónde se guarda la tira y cómo la pide el juego (los jefes, en assets/bosses).
function Pack-PixelLab([string]$id, [string]$dir, [string]$outDir = $dst, [string]$rel = 'assets/characters', [bool]$portrait = $true) {
  $meta = [IO.File]::ReadAllText((Join-Path $dir 'metadata.json')) | ConvertFrom-Json
  $st = $meta.states[0]
  $fix = $PL_DIRFIX[$id]
  if ($fix) { Write-Host ("    direcciones cambiadas: " + (($fix.Keys | Sort-Object | ForEach-Object { "$_ <- $($fix[$_])" }) -join ', ')) }
  # fotogramas que no se guardan ($PL_SKIP; el primero del reposo, siempre: da la altura y el retrato)
  $skip = @($PL_SKIP[$id] | Where-Object { $_ })
  if ($skip -contains 'idle-1') { throw "${id}: idle-1 no se puede quitar (`$PL_SKIP)" }
  $tbl = { param($o) $h = @{}; foreach ($q in $o.PSObject.Properties) { $h[$q.Name] = @($q.Value) }; $h }
  # animaciones de la exportación con su nombre del juego, el reposo primero
  $list = @()
  foreach ($p in $st.frames.animations.PSObject.Properties) {
    $key = "$id/$($p.Name)"; $nm = $null
    if ($PL_NAMES.ContainsKey($key)) { $nm = $PL_NAMES[$key] }
    else {
      $words = @(($p.Name.ToLower() -split '[^a-z]+') | Where-Object { $_ })
      foreach ($k in $PL_KEYS.Keys) { if (@($words | Where-Object { $_ -match $PL_KEYS[$k] }).Count) { $nm = $k; break } }
    }
    if (-not $nm) { Write-Warning "${id}: animación sin nombre conocido, se omite: $($p.Name) (indícalo en `$PL_NAMES)"; continue }
    if ($nm -eq '-') { continue }
    if (@($list | Where-Object { $_.name -eq $nm }).Count) { Write-Warning "${id}: otra animación para '$nm', se omite: $($p.Name)"; continue }
    $list += @{ name = $nm; src = $p.Name; dirs = (& $tbl $p.Value) }
  }
  # sin animación de reposo: las imágenes quietas de cada dirección (rotations), un fotograma
  if (-not @($list | Where-Object { $_.name -eq 'idle' }).Count -and $st.frames.rotations) {
    $list += @{ name = 'idle'; src = 'rotations'; dirs = (& $tbl $st.frames.rotations) }
  }
  $list = @($list | Where-Object { $_.name -eq 'idle' }) + @($list | Where-Object { $_.name -ne 'idle' })
  if (-not $list.Count -or $list[0].name -ne 'idle') { throw "${id}: la exportación de PixelLab no trae reposo (Idle ni rotations)" }
  # fotogramas: imagen, lienzo y caja de lo dibujado (coordenadas respecto al centro del lienzo: cx, top, bot)
  foreach ($a in $list) {
    $fadeTop = if ($PL_FADETOP[$id]) { $PL_FADETOP[$id][$a.name] } else { $null }
    $srcs = @(foreach ($d in $PL_DIRS) { PL-Source $id $a $d })
    $n = ($srcs | Where-Object { -not $_.empty } | ForEach-Object { $_.paths.Count } | Measure-Object -Minimum).Minimum
    if ($n -lt 1) { throw "${id}: la animación $($a.src) no trae las 8 direcciones" }
    $a.n = $n; $a.fr = @(); $a.note = @($srcs | Where-Object { $_.label -notin $PL_DIRS } | ForEach-Object { $_.label })
    foreach ($s in $srcs) {
      $fs = @(); $paths = $s.paths
      for ($i = 0; $i -lt $n; $i++) {
        # (una dirección vacía, '-' en $PL_DIRFIX: un lienzo de 1 px transparente, que se guarda como fotograma vacío)
        $im = if ($s.empty) { @((New-Object byte[] 4), 1, 1) } else { Read-Bgra (Join-Path $dir $paths[$i]) }
        if ($fadeTop -and -not $s.empty) { [CharSheet]::FadeTop($im[0], $im[1], $im[2], $fadeTop) }   # (ver $PL_FADETOP)
        if ($s.mirror) { $im = @([CharSheet]::FlipH($im[0], $im[1], $im[2]), $im[1], $im[2]) }
        $q = [CharSheet]::OpaqueBox($im[0], $im[1], $im[2])
        $fs += @{ px = $im[0]; w = $im[1]; h = $im[2]; q = $q; cx = $q[4] - $im[1] / 2; bot = $q[3] - $im[2] / 2 }
      }
      $a.fr += , $fs
    }
  }
  $idle = $list[0]
  $bots = @(for ($d = 0; $d -lt 8; $d++) { $idle.fr[$d][0].bot }) | Sort-Object
  $G = [int][Math]::Round(($bots[0] + $bots[$bots.Count - 1]) / 2)
  Write-Host ("    suelo: {0} px bajo el centro del lienzo (pies del reposo: {1})" -f $G, ($bots -join ' '))
  $med = { param($v) $s = @($v | Sort-Object); if ($s.Count % 2) { $s[($s.Count - 1) / 2] } else { ($s[$s.Count / 2 - 1] + $s[$s.Count / 2]) / 2 } }
  # filas de salida: una por fotograma, con las 8 direcciones
  $rowsAll = @(); $names = @()
  foreach ($a in $list) {
    $isFree = $FREE -contains $a.name; $offs = @()
    # desplazamiento de cada dirección (correr, caminar): dónde cae su personaje respecto al del reposo
    $dx = @(0) * 8; $dy = @(0) * 8
    if ($isFree) {
      for ($d = 0; $d -lt 8; $d++) {
        $dx[$d] = (& $med @($a.fr[$d] | ForEach-Object { $_.cx })) - $idle.fr[$d][0].cx
        $dy[$d] = (& $med @($a.fr[$d] | ForEach-Object { $_.bot })) - $idle.fr[$d][0].bot
        $offs += ('{0} {1:+0;-0;0},{2:+0;-0;0}' -f $PL_DIRS[$d], $dx[$d], $dy[$d])
      }
    }
    for ($i = 0; $i -lt $a.n; $i++) {
      if ($skip -contains "$($a.name)-$($i + 1)") { continue }   # no se guarda (ver $PL_SKIP)
      $row = @()
      for ($d = 0; $d -lt 8; $d++) {
        $f = $a.fr[$d][$i]; $q = $f.q
        if ($q[2] -lt 0) { $row += @{ data = (New-Object byte[] 4); w = 1; h = 1; ax = 0; ay = 0 }; continue }   # vacío
        $sx = $q[0] - $PAD; $sy = $q[1] - $PAD; $fw = $q[2] - $q[0] + 1 + 2 * $PAD; $fh = $q[3] - $q[1] + 1 + 2 * $PAD
        $row += @{ data = [CharSheet]::CropRect($f.px, $f.w, $f.h, $sx, $sy, $fw, $fh); w = $fw; h = $fh
          ax = [int][Math]::Round($f.w / 2 + $dx[$d] - $sx); ay = [int][Math]::Round($f.h / 2 + $G + $dy[$d] + 1 - $sy) }
      }
      $rowsAll += , $row; $names += "'$($a.name)-$($i + 1)'"
    }
    $sk = @($skip | Where-Object { $_ -like "$($a.name)-*" })
    Write-Host ("    {0,-9} <- {1}: {2} fotogramas x 8 direcciones (lienzos {3}){4}{5}{6}" -f $a.name, $a.src, $a.n, ((@($a.fr | ForEach-Object { $_ } | ForEach-Object { "$($_.w)" }) | Sort-Object -Unique) -join '/'), $(if ($isFree) { "; recolocada: " + ($offs -join ', ') } else { '' }), $(if ($a.note.Count) { "; con " + ($a.note -join ', ') } else { '' }), $(if ($sk.Count) { "; no se guardan: " + ($sk -join ', ') } else { '' }))
  }
  # tira: una fila por fotograma (8 columnas)
  $stripW = 0; $rowH = @()
  foreach ($r in $rowsAll) { $rw = 0; $rh = 0; foreach ($fr in $r) { $rw += $fr.w + 2; $rh = [Math]::Max($rh, $fr.h) }; $stripW = [Math]::Max($stripW, $rw); $rowH += $rh }
  $stripH = ($rowH | Measure-Object -Sum).Sum + 2 * $rowsAll.Count
  $strip = New-Object byte[] ($stripW * $stripH * 4)
  $metaRows = @(); $oy = 0
  for ($r = 0; $r -lt $rowsAll.Count; $r++) {
    $ox = 0; $rm = @()
    foreach ($fr in $rowsAll[$r]) {
      [CharSheet]::Blit($strip, $stripW, $fr.data, $fr.w, $fr.h, $ox, $oy)
      $re = [CharSheet]::Reach($fr.data, $fr.w, $fr.h)
      $rm += ('[{0}, {1}, {2}, {3}, {4}, {5}, {6}, {7}]' -f $ox, $oy, $fr.w, $fr.h, $fr.ax, $fr.ay, $re[0], $re[1])
      $ox += $fr.w + 2
    }
    $metaRows += ('[' + ($rm -join ', ') + ']'); $oy += $rowH[$r] + 2
  }
  New-Item -ItemType Directory -Force $outDir | Out-Null
  Save-Png $strip $stripW $stripH (Join-Path $outDir "$id.png")
  # (el retrato lo hace tools/pack-retratos.ps1 al final, con el mismo encuadre para todos, desde el 03-12-2026. Antes,
  # aquí: el primer fotograma del reposo de frente ampliado sin suavizar al mayor múltiplo que cabía en 280 px, x2 o x3
  # según el personaje, y unos salían mucho más grandes que otros)
  Write-Host ("  {0,-10} PixelLab: {1} animaciones, {2} filas de 8 direcciones -> {3}x{4}" -f $id, $list.Count, $rowsAll.Count, $stripW, $stripH)
  return "  ${id}: { src: '$rel/$id.png', pad: $PAD, names: [$($names -join ', ')], rows: [`n    " + ($metaRows -join ",`n    ") + "`n  ] },"
}

foreach ($d in (Get-ChildItem -Path $src -Directory | Sort-Object Name)) {
  if ($Only -and $Only -notcontains $d.Name) { continue }
  if ($d.Name -notmatch '^[A-Za-z0-9_]+$') { Write-Warning "Nombre no valido, se omite: $($d.Name)"; continue }
  # (una exportación de PixelLab, si trae su metadata.json)
  if (-not (Test-Path (Join-Path $d.FullName 'metadata.json'))) { Write-Warning "Carpeta sin metadata.json (solo exportaciones de PixelLab), se omite: $($d.Name)"; continue }
  $lines += (Pack-PixelLab $d.Name $d.FullName)
  $ids += $d.Name
  # cada personaje deja en memoria varias imágenes enormes (hojas, alfas, tira final): se liberan antes del siguiente.
  # Con muchos personajes y poca RAM, sin esto la herramienta se quedaba sin memoria al final (OutOfMemoryException)
  [GC]::Collect(); [GC]::WaitForPendingFinalizers(); [GC]::Collect()
}
foreach ($f in (Get-ChildItem -Path $src -File | Where-Object { $_.Extension -match '^\.(png|webp|jpe?g)$' } | Sort-Object Name)) {
  $id = [IO.Path]::GetFileNameWithoutExtension($f.Name)
  if ($Only -and $Only -notcontains $id) { continue }
  if ($id -notmatch '^[A-Za-z0-9_]+$') { Write-Warning "Nombre no valido, se omite: $($f.Name)"; continue }
  $im = Read-Bgra $f.FullName; $px = $im[0]; $w = $im[1]; $h = $im[2]
  $alpha = [CharSheet]::Alpha($px, $w, $h)
  if ($PALETTE -gt 0) { [CharSheet]::Quantize($px, $alpha, $w, $h, $PALETTE) }
  $bands = [CharSheet]::Bands($alpha, $w, $h, 6)
  $rows = @()
  for ($b = 0; $b -lt $bands.Length; $b += 2) {
    $y0 = $bands[$b]; $y1 = $bands[$b + 1]
    if ($y1 - $y0 + 1 -lt $MIN_BAND) { continue }   # titulo u otros textos
    $info = $null
    $lab = [CharSheet]::Frames($alpha, $w, $h, $y0, $y1, [ref]$info)
    $nr = 0; for ($i = 0; $i -lt $info.Length; $i += 7) { $nr = [Math]::Max($nr, $info[$i + 6] + 1) }
    for ($ri = 0; $ri -lt $nr; $ri++) {
      $fr = @()
      for ($i = 0; $i -lt $info.Length; $i += 7) { if ($info[$i + 6] -eq $ri) { $fr += , @($info[$i], $info[$i + 1], $info[$i + 2], $info[$i + 3], $info[$i + 4], $info[$i + 5], ($i / 7 + 1)) } }
      $feet = @($fr | ForEach-Object { $_[4] } | Sort-Object); $ground = $feet[[int][Math]::Floor($feet.Count / 2)]
      $rows += , @{ frames = $fr; ground = $ground; lab = $lab; y0 = $y0 }
    }
  }
  # Hoja en cuadrícula de celdas iguales (ancho de la hoja / fotogramas de la fila más larga): si cada fotograma cae en
  # su propia celda, el ancla horizontal es el centro de la celda, así se conservan los avances del dibujo (embestidas, caídas).
  $cols = ($rows | ForEach-Object { $_.frames.Count } | Measure-Object -Maximum).Maximum; $cellW = $w / $cols; $grid = $true
  foreach ($r in $rows) { $prev = -1; foreach ($q in $r.frames) { $c = [Math]::Floor($q[5] / $cellW); if ($c -le $prev) { $grid = $false }; $prev = $c } }
  if ($grid) { foreach ($r in $rows) { foreach ($q in $r.frames) { $q[5] = [int][Math]::Round(([Math]::Floor($q[5] / $cellW) + 0.5) * $cellW) } } }
  $anchorTxt = if ($grid) { "celdas de $([Math]::Round($cellW)) px" } else { 'centro de la cabeza' }
  # tira de salida: cada fila de la hoja en una fila, fotogramas de izquierda a derecha con su caja + margen
  $rowH = @(); $stripW = 0
  foreach ($r in $rows) { $rw = 0; $rh = 0; foreach ($q in $r.frames) { $rw += ($q[2] - $q[0] + 1) + $PAD * 2 + 2; $rh = [Math]::Max($rh, $q[3] - $q[1] + 1 + $PAD * 2) }; $stripW = [Math]::Max($stripW, $rw); $rowH += $rh }
  $stripH = ($rowH | Measure-Object -Sum).Sum + 2 * $rows.Count
  $strip = New-Object byte[] ($stripW * $stripH * 4)
  $meta = @(); $oy = 0
  for ($r = 0; $r -lt $rows.Count; $r++) {
    $ox = 0; $rm = @()
    $lab = $rows[$r].lab; $by0 = $rows[$r].y0
    foreach ($q in $rows[$r].frames) {
      $fw = $q[2] - $q[0] + 1 + $PAD * 2; $fh = $q[3] - $q[1] + 1 + $PAD * 2; $sx = $q[0] - $PAD; $sy = $q[1] - $PAD
      for ($y = 0; $y -lt $fh; $y++) {
        $yy = $sy + $y; if ($yy -lt $by0 -or $yy -ge $h) { continue }
        for ($x = 0; $x -lt $fw; $x++) {
          $xx = $sx + $x; if ($xx -lt 0 -or $xx -ge $w) { continue }
          $li = ($yy - $by0) * $w + $xx; if ($li -ge $lab.Length -or $lab[$li] -ne $q[6]) { continue }   # solo los píxeles de este fotograma
          $a = $alpha[$yy * $w + $xx]; if ($a -le 0) { continue }
          $si = ($yy * $w + $xx) * 4; $di = (($oy + $y) * $stripW + $ox + $x) * 4
          $strip[$di] = $px[$si]; $strip[$di + 1] = $px[$si + 1]; $strip[$di + 2] = $px[$si + 2]; $strip[$di + 3] = [byte][Math]::Round($a * 255)
        }
      }
      # [x, y, ancho, alto, ancla x (cabeza), ancla y (suelo de la fila)]
      $rm += ('[{0}, {1}, {2}, {3}, {4}, {5}]' -f $ox, $oy, $fw, $fh, ($q[5] - $sx), ($rows[$r].ground + 1 - $sy))
      $ox += $fw + 2
    }
    $meta += ('[' + ($rm -join ', ') + ']'); $oy += $rowH[$r] + 2
  }
  Save-Png $strip $stripW $stripH (Join-Path $dst "$id.png")
  # retrato: primer fotograma ampliado x2 sin suavizar, apoyado abajo y centrado en 288x288
  $q = $rows[0].frames[0]; $fw = $q[2] - $q[0] + 1; $fh = $q[3] - $q[1] + 1; $PS = 288; $Z = [Math]::Max(1, [Math]::Floor(280 / [Math]::Max($fw, $fh)))
  $pp = New-Object byte[] ($PS * $PS * 4); $px0 = [int](($PS - $fw * $Z) / 2); $py0 = $PS - 4 - $fh * $Z
  for ($y = 0; $y -lt $fh * $Z; $y++) { for ($x = 0; $x -lt $fw * $Z; $x++) {
    $xx = $q[0] + [Math]::Floor($x / $Z); $yy = $q[1] + [Math]::Floor($y / $Z)
    if ($rows[0].lab[($yy - $rows[0].y0) * $w + $xx] -ne $q[6]) { continue }
    $a = $alpha[$yy * $w + $xx]; if ($a -le 0) { continue }
    $si = ($yy * $w + $xx) * 4; $di = (($py0 + $y) * $PS + $px0 + $x) * 4
    $pp[$di] = $px[$si]; $pp[$di + 1] = $px[$si + 1]; $pp[$di + 2] = $px[$si + 2]; $pp[$di + 3] = [byte][Math]::Round($a * 255)
  } }
  Save-Png $pp $PS $PS (Join-Path $pdir "$id.png")
  $lines += "  ${id}: { src: 'assets/characters/$id.png', rows: [`n    " + ($meta -join ",`n    ") + "`n  ] },"
  $ids += $id
  Write-Host ("  {0,-10} {1} filas: {2} fotogramas -> {3}x{4} (ancla: {5})" -f $id, $rows.Count, (($rows | ForEach-Object { $_.frames.Count }) -join ' + '), $stripW, $stripH, $anchorTxt)
}
# jefes de las grietas: exportaciones de PixelLab en assets/bosses/src/<id>/ (sin retrato)
foreach ($d in (Get-ChildItem -Path $bsrc -Directory | Sort-Object Name)) {
  if ($Only -and $Only -notcontains $d.Name) { continue }
  if ($d.Name -notmatch '^[A-Za-z0-9_]+$') { Write-Warning "Nombre no valido, se omite: $($d.Name)"; continue }
  if (-not (Test-Path (Join-Path $d.FullName 'metadata.json'))) { Write-Warning "Jefe sin metadata.json (solo exportaciones de PixelLab), se omite: $($d.Name)"; continue }
  $blines += (Pack-PixelLab $d.Name $d.FullName $bdst 'assets/bosses' $false); $bids += $d.Name
  [GC]::Collect(); [GC]::WaitForPendingFinalizers(); [GC]::Collect()
}
# con -Only: los demás se quedan como estaban en su archivo (en el mismo orden que una pasada completa). Devuelve las
# entradas (id -> texto) ordenadas por id
function Merge-Sheets([string]$file, [string]$var, [string[]]$ids, [string[]]$lines) {
  $entries = [ordered]@{}
  if ($Only -and (Test-Path $file)) {
    $old = [IO.File]::ReadAllText($file); $head0 = "$var = {`n"; $i0 = $old.IndexOf($head0)
    if ($i0 -ge 0) {
      $i0 += $head0.Length; $i1 = $old.LastIndexOf("`n};")
      $body = $old.Substring($i0, [Math]::Max(0, $i1 - $i0)); $ms = [regex]::Matches($body, '(?m)^  ([A-Za-z0-9_]+): \{')
      for ($k = 0; $k -lt $ms.Count; $k++) { $e = if ($k + 1 -lt $ms.Count) { $ms[$k + 1].Index } else { $body.Length }; $entries[$ms[$k].Groups[1].Value] = $body.Substring($ms[$k].Index, $e - $ms[$k].Index).TrimEnd("`n") }
    }
  }
  for ($k = 0; $k -lt $ids.Count; $k++) { $entries[$ids[$k]] = $lines[$k] }
  if ($Only) { Write-Host ("{0}: actualizados {1}; se conservan {2} más" -f $var, $(if ($ids.Count) { $ids -join ', ' } else { 'ninguno' }), ($entries.Count - $ids.Count)) }
  $sorted = [ordered]@{}; foreach ($k in @($entries.Keys | Sort-Object)) { $sorted[$k] = $entries[$k] }
  return $sorted
}
$packedIds = @($ids)
$E = Merge-Sheets $out 'SS.CHAR_SHEETS' $ids $lines
$ids = @($E.Keys); $lines = @($ids | ForEach-Object { $E[$_] })
# los retratos de los que se acaban de empaquetar, todos con el mismo encuadre (ver tools/pack-retratos.ps1)
if ($packedIds.Count) { & (Join-Path $PSScriptRoot 'pack-retratos.ps1') -Only ($packedIds -join ',') }
$js = "/* Anime Survivor - hojas de animacion de los personajes (assets/characters/<id>.png). Generado por tools/pack-characters.ps1: no editar a mano.`n   rows[fila][fotograma] = [x, y, ancho, alto, ancla x, ancla y (suelo), punta x, punta y] en pixeles de la imagen. */`nwindow.SS = window.SS || {};`nSS.CHAR_SHEETS = {`n$($lines -join "`n")`n};`n"
[IO.File]::WriteAllText($out, $js, (New-Object System.Text.UTF8Encoding $false))
$BE = Merge-Sheets $bout 'SS.BOSS_SHEETS' $bids $blines
$bl = @($BE.Keys | ForEach-Object { $BE[$_] })
$bjs = "/* Anime Survivor - hojas de animacion de los jefes de las grietas (assets/bosses/<id>.png; su ficha, en SS.BOSSES de js/data/levels.js). Generado por tools/pack-characters.ps1: no editar a mano.`n   Mismo formato que js/data/charsheets.js. */`nwindow.SS = window.SS || {};`nSS.BOSS_SHEETS = {`n$($bl -join "`n")`n};`n"
[IO.File]::WriteAllText($bout, $bjs, (New-Object System.Text.UTF8Encoding $false))
# lista de retratos: los de las hojas y los de assets/portraits/src
$pids = @($ids) + @(Get-ChildItem -Path (Join-Path $pdir 'src') -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -match '^\.(webp|png|jpe?g)$' } | ForEach-Object { [IO.Path]::GetFileNameWithoutExtension($_.Name) }) | Sort-Object -Unique
$pjs = "/* Anime Survivor - retratos de la Coleccion (assets/portraits/<id>.png). Generado por tools/pack-portraits.ps1 y tools/pack-characters.ps1: no editar a mano. */`nwindow.SS = window.SS || {};`nSS.PORTRAIT_IDS = [$((@($pids) | ForEach-Object { "'$_'" }) -join ', ')];`n"
[IO.File]::WriteAllText((Join-Path $root 'js\data\portraits.js'), $pjs, (New-Object System.Text.UTF8Encoding $false))
Write-Host "Escrito $out ($($ids.Count) personajes) y $bout ($($BE.Count) jefes)"
