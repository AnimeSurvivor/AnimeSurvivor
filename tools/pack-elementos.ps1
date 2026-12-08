# Elementos (obstáculos y decoración plana) de los mapas: hojas de pixel art con fondo transparente, una por mapa
# (assets/terrain/src/<escenario>-elementos.png; sus originales, en Desktop\ANIME SURVIVOR\Terrenos\ELEMENTOS DE LOS
# MAPAS\), pasadas a sus píxeles de verdad para dibujarlas nítidas en la partida.
#
# Para cada objeto de $ELEMENTOS (id, tipo de obstáculo de KINDS en js/terrain.js y su caja en la hoja):
# 1. Lo recorta por su transparencia (alfa >= 128: el halo tenue de alrededor se queda fuera). Se queda con las piezas
#    que caben enteras en su caja (no con un trozo del vecino); con 'cut' al final, con todo lo de la caja (dos objetos
#    pegados, como las dos vallas, que se separan por donde se tocan).
# 2. Busca su cuadrícula: estas hojas son pixel art dibujado a gran tamaño (unos 10 o 12 px de la hoja por píxel), sin
#    una cuadrícula exacta. Se prueba cada tamaño y fase y gana el que más bordes pone en las líneas de la cuadrícula y
#    menos en el medio de las celdas; como en los objetos pequeños eso se equivoca, todos usan el tamaño mediano de los
#    grandes de su hoja, cada uno con su fase.
# 3. Lo reduce a ella: cada celda, un píxel, del color que más se repite en su mitad central, y opaco si lo es la mayoría
#    de la celda. Los tonos casi iguales (diferencias de la compresión) se unifican.
# 4. Su ancla (los pies): el centro de lo que hay en las filas de abajo (8 % de la altura) y la fila más baja; en los
#    planos (tipos con flat en KINDS: manchas, grietas, el emblema…), el centro.
# En la partida cada píxel mide n píxeles del suelo (n · 0,5 px del juego, en la rejilla del suelo: nítidos y casan con
# él). n es de cada objeto (el último número de su línea): el que le da el tamaño que tenía el objeto anterior del mismo
# sitio (las hojas copian la composición de las anteriores, que no estaban a escala entre sí), igual en los de una misma
# familia. La caja de colisión sale de su tipo (KINDS) y su tamaño, como antes.
#
# Escribe assets/terrain/<escenario>/elementos/<id>.png y js/data/elementos.js. -Scene: solo ese escenario (los demás
# se conservan en el archivo). -Preview <carpeta>: una hoja por escenario con todos a su tamaño en la partida, ampliados ×2.
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-elementos.ps1
param([string]$Scene, [string]$Preview)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase

# Escenario = @{ sheet = hoja en assets/terrain/src/; items = @( @(id, tipo, x0, y0, x1, y1, n [, 'cut']), … ) }: caja en
# px de la hoja (x1 e y1, sin incluir) y n, los píxeles del suelo de cada píxel del dibujo. Los mismos ids y tipos que
# tenían los objetos anteriores (_retirado/elementos-anteriores/). Opcional, px: el tamaño de píxel de la hoja, en vez
# del mediano de sus objetos grandes (para que no cambie al quitar alguno).
$ELEMENTOS = [ordered]@{
  # Bosque de Konoha: 18 objetos (la piedra pequeña va pegada a la segunda roca)
  bosque = @{ sheet = 'bosque-elementos.png'; items = @(
    @('arbol1', 'arbol', 32, 32, 377, 407, 5), @('arbol2', 'arbol', 400, 32, 734, 408, 5), @('arbol3', 'arbol', 760, 32, 1091, 409, 5),
    @('arbusto1', 'arbusto', 1090, 265, 1295, 408, 4), @('arbusto2', 'arbusto', 1317, 286, 1488, 408, 4), @('arbusto3', 'arbusto', 1511, 306, 1642, 408, 4),
    @('roca1', 'roca', 25, 462, 321, 647, 4), @('roca2', 'roca', 352, 505, 625, 647, 4),
    @('muro1', 'muro', 660, 506, 911, 647, 4), @('muro2', 'muro', 939, 530, 1094, 647, 4),
    @('cajas1', 'cajas', 1132, 473, 1331, 661, 4), @('caja1', 'cajas', 1354, 530, 1477, 652, 4), @('caja2', 'cajas', 1504, 502, 1640, 641, 4),
    @('poste1', 'poste', 98, 689, 204, 893, 3), @('poste2', 'poste', 252, 689, 357, 893, 3), @('poste3', 'poste', 400, 689, 506, 893, 3),
    @('tronco1', 'tronco', 636, 745, 977, 891, 3), @('tronco2', 'tronco', 1108, 747, 1448, 891, 3)
  ) }
  # Marineford: 12 objetos (su grieta de hielo, plana, y sus pinchos de hielo se quitaron el 02-12-2026: siguen en su
  # hoja; sus líneas eran @('escarcha1', 'escarcha', 43, 909, 481, 1063, 4) y @('hielo1', 'hielo', 484, 846, 1060,
  # 1072, 3), y sus dibujos, en _retirado/escarcha-marineford/ y _retirado/hielo-marineford/). px: el tamaño de píxel de
  # la hoja, fijado en el que salía con ellos (10,86, justo el de la grieta; sin ella, cambiaba y los demás cambiaban de
  # tamaño)
  marineford = @{ sheet = 'marineford-elementos.png'; px = 10.86; items = @(
    @('canon', 'canon', 55, 53, 421, 297, 3),
    @('cajas1', 'cajas', 505, 32, 884, 292, 3), @('cajas2', 'cajas', 989, 31, 1412, 305, 3),
    @('poste1', 'poste', 52, 353, 172, 601, 3), @('poste2', 'poste', 175, 353, 284, 601, 3), @('poste3', 'poste', 288, 353, 402, 601, 3),
    @('ruina1', 'ruina', 421, 353, 857, 611, 4), @('ruina2', 'ruina', 880, 319, 1411, 614, 4),
    @('muro1', 'muro', 35, 638, 487, 822, 3), @('muro2', 'muro', 534, 684, 899, 815, 3),
    @('roca1', 'roca', 962, 640, 1391, 823, 3),
    @('ancla', 'ancla', 1112, 822, 1358, 1080, 3)
  ) }
  # Planeta Namek: 22 objetos (sus 6 manchas planas del suelo, tierra, hierba y mixta, redondeadas, se quitaron el
  # 02-12-2026 con el mundo cuadrado: siguen en su hoja; sus líneas y sus dibujos, en _retirado/manchas-planas-namek/).
  # px: el tamaño de píxel de la hoja, fijado en el que salía con ellas (8,7; sin ellas, el mediano cambiaba a 8,54 y
  # todos los demás salían un poco más grandes)
  namek = @{ sheet = 'namek-elementos.png'; px = 8.7; items = @(
    @('arbol1', 'arbol', 17, 18, 271, 369, 4), @('arbol2', 'arbol', 265, 112, 446, 364, 4), @('arbol3', 'arbol', 451, 182, 574, 364, 4), @('arbol4', 'arbol', 1354, 137, 1516, 368, 4),
    @('arbusto1', 'arbusto', 1203, 267, 1372, 369, 4),
    @('cajas1', 'cajas', 607, 196, 801, 366, 3), @('cajas2', 'cajas', 70, 401, 311, 565, 3),
    @('casa', 'casa', 835, 129, 1170, 371, 5),
    @('poste1', 'poste', 403, 409, 470, 559, 3), @('poste2', 'poste', 482, 409, 549, 559, 3), @('poste3', 'poste', 560, 410, 626, 559, 3),
    @('poste4', 'poste', 721, 410, 788, 559, 3), @('poste5', 'poste', 800, 410, 866, 559, 3), @('poste6', 'poste', 878, 410, 945, 559, 3),
    @('roca1', 'roca', 996, 443, 1191, 563, 5),
    @('piedra1', 'piedra', 1219, 480, 1334, 552, 3), @('piedra2', 'piedra', 1345, 510, 1410, 549, 3), @('piedra3', 'piedra', 1424, 508, 1478, 546, 4),
    @('meseta1', 'meseta', 38, 593, 525, 834, 4), @('meseta2', 'meseta', 561, 646, 967, 823, 4), @('meseta3', 'meseta', 1006, 679, 1279, 823, 4), @('meseta4', 'meseta', 1323, 704, 1500, 816, 4)
  ) }
  # Shibuya Town: 25 objetos (las dos vallas y los dos conos, pegados en la hoja, se separan por donde se tocan)
  shibuya = @{ sheet = 'shibuya-elementos.png'; items = @(
    @('taxi', 'coche', 26, 47, 466, 317, 4),
    @('valla1', 'valla', 484, 152, 659, 277, 5, 'cut'), @('valla2', 'valla', 659, 152, 831, 277, 5, 'cut'),
    @('maquinas', 'maquinas', 856, 74, 1158, 307, 5), @('farola', 'farola', 1209, 18, 1510, 324, 6),
    @('bolardo1', 'bolardo', 93, 359, 178, 506, 4), @('bolardo2', 'bolardo', 191, 359, 274, 505, 4), @('bolardo3', 'bolardo', 286, 359, 372, 506, 4),
    @('bolardo4', 'bolardo', 1112, 358, 1204, 513, 4), @('bolardo5', 'bolardo', 1222, 358, 1311, 513, 4), @('bolardo6', 'bolardo', 1329, 358, 1422, 513, 4),
    @('guarda', 'guarda', 490, 354, 983, 520, 4), @('parada', 'parada', 556, 538, 968, 812, 5), @('cartel', 'cartel', 25, 537, 259, 818, 5),
    @('cono1', 'cono', 278, 626, 391, 776, 3, 'cut'), @('cono2', 'cono', 391, 626, 511, 776, 3, 'cut'),
    @('escombros', 'roca', 1032, 544, 1498, 802, 4),
    @('barrera1', 'barrera', 951, 860, 1142, 990, 5), @('barrera2', 'barrera', 1145, 860, 1325, 990, 5), @('barrera3', 'barrera', 1328, 860, 1510, 990, 5),
    @('cascotes1', 'piedra', 32, 892, 176, 985, 4), @('cascotes2', 'piedra', 191, 882, 385, 987, 4), @('cascotes3', 'piedra', 404, 877, 577, 985, 4),
    @('grieta1', 'grieta', 598, 893, 752, 988, 6), @('grieta2', 'grieta', 772, 866, 926, 1004, 6)
  ) }
  # Palacio de las Sombras: 24 objetos (el estandarte suelto de la hoja, sin uso, se borro de ella el 02-12-2026)
  palacio = @{ sheet = 'palacio-elementos.png'; items = @(
    @('puerta', 'puerta', 22, 13, 894, 361, 6), @('arcos', 'arco', 917, 44, 1279, 351, 6), @('arco', 'arco', 1303, 94, 1517, 351, 6),
    @('muro1', 'muro', 28, 389, 413, 556, 6), @('columna', 'ruina', 435, 389, 627, 562, 5),
    @('muro2', 'muro', 647, 424, 963, 551, 5), @('muro3', 'muro', 991, 433, 1214, 549, 5), @('escombros', 'roca', 1239, 416, 1517, 549, 5),
    @('cristal1', 'cristal', 29, 572, 260, 788, 7), @('cristal2', 'cristal', 285, 620, 444, 787, 7),
    @('cristal3', 'cristalito', 461, 668, 557, 782, 6), @('cristal4', 'cristalito', 571, 706, 640, 780, 6),
    @('roca1', 'roca', 665, 606, 886, 784, 5), @('roca2', 'roca', 897, 647, 1053, 782, 5),
    @('pilar1', 'poste', 1221, 583, 1307, 789, 5), @('pilar2', 'poste', 1323, 583, 1406, 789, 5), @('pilar3', 'poste', 1424, 583, 1506, 789, 5),
    @('caja1', 'cajas', 33, 870, 158, 994, 5), @('cajas2', 'cajas', 185, 829, 335, 998, 5), @('cajas3', 'cajas', 369, 827, 569, 1003, 5),
    @('columna1', 'tronco', 599, 834, 880, 998, 5), @('columna2', 'tronco', 901, 830, 1174, 992, 5),
    @('cascotes1', 'piedra', 1198, 870, 1370, 972, 4), @('cascotes2', 'piedra', 1390, 900, 1510, 963, 4)
  ) }
  # Continente Oscuro: 21 objetos (la hoja nueva no trae las flores rojas, las plantas grandes ni las 10 plantas pequeñas)
  continente = @{ sheet = 'continente-elementos.png'; items = @(
    @('hongo1', 'arbol', 30, 21, 423, 357, 7), @('hongo2', 'arbol', 456, 28, 828, 357, 7), @('palmera', 'arbol', 857, 37, 1210, 356, 6),
    @('tentaculos', 'arbusto', 1218, 46, 1469, 356, 5),
    @('craneo', 'hueso', 21, 381, 330, 563, 5), @('costillas', 'hueso', 350, 401, 625, 568, 5), @('espinazo', 'hueso', 655, 431, 930, 551, 4),
    @('huevos1', 'huevos', 955, 397, 1192, 563, 4), @('tronco', 'tronco', 1215, 399, 1522, 565, 4),
    @('colmillos', 'hueso', 15, 593, 266, 794, 4), @('vertebras', 'hueso', 281, 664, 537, 783, 4),
    @('roca1', 'roca', 557, 602, 828, 790, 5), @('termitero', 'roca', 845, 586, 1130, 799, 5), @('rafflesia', 'arbusto', 1151, 586, 1522, 847, 5),
    @('huevos2', 'huevos', 16, 835, 262, 1002, 4), @('seta1', 'seta', 290, 831, 455, 996, 3), @('seta2', 'seta', 486, 827, 664, 997, 3),
    @('roca2', 'roca', 693, 852, 918, 997, 4), @('piedras1', 'piedra', 939, 891, 1105, 991, 4), @('mata', 'arbusto', 1128, 880, 1311, 995, 3),
    @('piedras2', 'piedra', 1336, 891, 1510, 991, 3)
  ) }
  # Coliseo Final (la arena del jefe final y de las grietas): 33 objetos
  coliseo = @{ sheet = 'coliseo-elementos.png'; items = @(
    @('puerta', 'portico', 23, 24, 506, 380, 7),
    @('estatua1', 'estatua', 525, 26, 695, 377, 5), @('estatua2', 'estatua', 735, 26, 907, 377, 5),
    @('brasero1', 'brasero', 935, 102, 1073, 378, 4), @('brasero2', 'brasero', 1093, 107, 1229, 378, 4),
    @('estandarte1', 'estandarte', 1247, 31, 1380, 377, 4), @('estandarte2', 'estandarte', 1388, 31, 1514, 377, 4),
    @('cajas', 'cajas', 35, 399, 274, 606, 4), @('barril', 'cajas', 287, 461, 398, 597, 4),
    @('columnas', 'ruina', 415, 390, 721, 603, 5), @('columna', 'tronco', 740, 410, 1101, 606, 5), @('muro', 'muro', 1124, 413, 1514, 603, 4),
    @('emblema', 'emblema', 35, 612, 405, 911, 10),
    @('losas1', 'losas', 439, 629, 700, 770, 5), @('losas2', 'losas', 722, 629, 991, 766, 5), @('losas3', 'losas', 995, 635, 1265, 760, 5),
    @('losas4', 'losas', 1281, 665, 1421, 749, 5), @('losas5', 'losas', 1418, 688, 1493, 733, 5),
    @('losas6', 'losas', 431, 789, 684, 903, 5), @('losas7', 'losas', 710, 789, 902, 896, 5), @('losas8', 'losas', 932, 802, 1110, 887, 5),
    @('losas9', 'losas', 1132, 809, 1309, 896, 5), @('losas10', 'losas', 1347, 821, 1470, 889, 5),
    @('roca1', 'roca', 29, 914, 268, 1011, 5), @('roca2', 'roca', 332, 920, 530, 1011, 5),
    @('piedra1', 'piedra', 589, 943, 725, 1011, 4), @('piedra2', 'piedra', 779, 955, 867, 1006, 4), @('piedra3', 'piedra', 928, 955, 1054, 1005, 4), @('piedra4', 'piedra', 1111, 960, 1173, 1000, 4),
    @('guijarro1', 'guijarro', 1235, 968, 1288, 1000, 3), @('guijarro2', 'guijarro', 1331, 972, 1369, 999, 3), @('guijarro3', 'guijarro', 1406, 975, 1431, 997, 3), @('guijarro4', 'guijarro', 1461, 974, 1487, 995, 3)
  ) }
}

Add-Type -TypeDefinition @'
using System; using System.Collections.Generic;
public static class Elem {
  static double L(byte[] p, int i) { return 0.299 * p[i*4+2] + 0.587 * p[i*4+1] + 0.114 * p[i*4]; }
  // máscara de lo opaco del objeto en su caja: las piezas (8 vecinos) que caben enteras en ella o, con raw, todo
  public static bool[] Mask(byte[] p, int W, int H, int x0, int y0, int x1, int y1, bool raw) {
    int w = x1 - x0, h = y1 - y0; var m = new bool[w * h];
    Func<int, int, bool> op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && p[(y * W + x) * 4 + 3] >= 128;
    if (raw) { for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) m[y * w + x] = op(x0 + x, y0 + y); return m; }
    var seen = new bool[w * h]; var st = new Stack<int>(); var comp = new List<int>();
    for (int s = 0; s < w * h; s++) {
      if (seen[s] || !op(x0 + s % w, y0 + s / w)) continue;
      comp.Clear(); bool inside = true; seen[s] = true; st.Push(s);
      // se recorre la pieza entera, también lo que sale de la caja (para saber si cabe)
      var outside = new HashSet<long>();
      var stOut = new Stack<long>();
      while (st.Count > 0 || stOut.Count > 0) {
        int gx, gy;
        if (st.Count > 0) { int q = st.Pop(); comp.Add(q); gx = x0 + q % w; gy = y0 + q / w; }
        else { long g = stOut.Pop(); gx = (int)(g % W); gy = (int)(g / W); }
        for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
          int nx = gx + dx, ny = gy + dy; if (!op(nx, ny)) continue;
          int lx = nx - x0, ly = ny - y0;
          if (lx >= 0 && ly >= 0 && lx < w && ly < h) { int k = ly * w + lx; if (!seen[k]) { seen[k] = true; st.Push(k); } }
          else { inside = false; long g = (long)ny * W + nx; if (outside.Count < 200000 && outside.Add(g)) stOut.Push(g); }
        }
      }
      if (inside && comp.Count >= 20) foreach (int q in comp) m[q] = true;
    }
    return m;
  }
  // cuadrícula: [tamaño del píxel, fase x, fase y, puntuación] (fase: dónde empieza una celda, en px de la caja)
  public static double[] Grid(byte[] p, int W, int x0, int y0, bool[] m, int w, int h, double pmin, double pmax) {
    var ex = new double[w + 1]; var ey = new double[h + 1];
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
      int i = (y0 + y) * W + x0 + x;
      if (x > 0) { bool a = m[y * w + x], b = m[y * w + x - 1]; double d = a != b ? 120 : a ? Math.Abs(L(p, i) - L(p, i - 1)) : 0; if (d > 20) ex[x] += d; }
      if (y > 0) { bool a = m[y * w + x], b = m[(y - 1) * w + x]; double d = a != b ? 120 : a ? Math.Abs(L(p, i) - L(p, i - W)) : 0; if (d > 20) ey[y] += d; }
    }
    double best = double.MinValue; var r = new double[] { 10, 0, 0, 0 };
    for (double per = pmin; per <= pmax + 1e-9; per += 0.02) {
      double sc = 0, fx = 0, fy = 0;
      for (int ax = 0; ax < 2; ax++) {
        var e = ax == 0 ? ex : ey; double bs = double.MinValue, bf = 0;
        for (double ph = 0; ph < per; ph += 0.1) {
          double on = 0, off = 0; int c = 0;
          for (double t = ph; t < e.Length; t += per) { int k = (int)Math.Round(t), j = (int)Math.Round(t + per / 2); if (k < e.Length) on += e[k]; if (j < e.Length) off += e[j]; c++; }
          if (c == 0) continue; double s = (on - off) / c;
          if (s > bs) { bs = s; bf = ph; }
        }
        sc += bs; if (ax == 0) fx = bf; else fy = bf;
      }
      if (sc > best) { best = sc; r = new double[] { per, fx, fy, sc }; }
    }
    return r;
  }
  // fase para un tamaño dado (los objetos pequeños, con el tamaño mediano de su hoja)
  public static double[] Phase(byte[] p, int W, int x0, int y0, bool[] m, int w, int h, double per) { return Grid(p, W, x0, y0, m, w, h, per, per); }
  // reducción: cada celda de per px (desde la fase fx, fy), un píxel (BGRA); r = [ancho, alto, ancla x, ancla y, tonos].
  // Con per < 1/2 del píxel del dibujo, cada píxel del dibujo queda como un bloque de píxeles (la rejilla del suelo)
  public static byte[] Down(byte[] p, int W, int x0, int y0, bool[] m, int w, int h, double per, double fx, double fy, bool flat, out int[] r) {
    double ox = fx - Math.Ceiling(fx / per) * per, oy = fy - Math.Ceiling(fy / per) * per; // primera celda, que empieza antes del borde
    int cw = (int)Math.Ceiling((w - ox) / per), ch = (int)Math.Ceiling((h - oy) / per);
    var o = new byte[cw * ch * 4];
    for (int cy = 0; cy < ch; cy++) for (int cx = 0; cx < cw; cx++) {
      double sx = ox + cx * per, sy = oy + cy * per; int tot = 0, fg = 0;
      for (int y = (int)Math.Ceiling(sy); y < sy + per && y < h; y++) for (int x = (int)Math.Ceiling(sx); x < sx + per && x < w; x++) { if (x < 0 || y < 0) continue; tot++; if (m[y * w + x]) fg++; }
      if (tot == 0 || fg * 2 <= tot) continue;
      // el color que más se repite alrededor del centro de la celda: su mitad central o, en celdas pequeñas, 3 x 3 px
      // (así el borde suavizado de la hoja, con tonos intermedios, no deja una raya de otro color)
      var bins = new Dictionary<int, int[]>();
      double rad = Math.Max(1.5, per * 0.25), mx = sx + per / 2, my = sy + per / 2;
      for (int pass = 0; pass < 2 && bins.Count == 0; pass++) {
        double wx0 = pass == 0 ? mx - rad : sx, wx1 = pass == 0 ? mx + rad : sx + per, wy0 = pass == 0 ? my - rad : sy, wy1 = pass == 0 ? my + rad : sy + per;
        for (int y = (int)Math.Ceiling(wy0); y < wy1 && y < h; y++) for (int x = (int)Math.Ceiling(wx0); x < wx1 && x < w; x++) {
          if (x < 0 || y < 0 || !m[y * w + x]) continue; int i = ((y0 + y) * W + x0 + x) * 4;
          int k = ((p[i+2] >> 3) << 10) | ((p[i+1] >> 3) << 5) | (p[i] >> 3);
          int[] a; if (!bins.TryGetValue(k, out a)) { a = new int[4]; bins[k] = a; }
          a[0]++; a[1] += p[i+2]; a[2] += p[i+1]; a[3] += p[i];
        }
      }
      if (bins.Count == 0) continue;
      int[] mm = null; foreach (var a in bins.Values) if (mm == null || a[0] > mm[0]) mm = a;
      int oi = (cy * cw + cx) * 4; o[oi] = (byte)(mm[3] / mm[0]); o[oi+1] = (byte)(mm[2] / mm[0]); o[oi+2] = (byte)(mm[1] / mm[0]); o[oi+3] = 255;
    }
    // tonos casi iguales, uno solo (el más repetido de cada grupo)
    var cnt = new Dictionary<int, int>();
    for (int i = 0; i < cw * ch; i++) if (o[i*4+3] != 0) { int k = (o[i*4+2] << 16) | (o[i*4+1] << 8) | o[i*4]; int c; cnt.TryGetValue(k, out c); cnt[k] = c + 1; }
    var keys = new List<int>(cnt.Keys); keys.Sort((a, b) => cnt[b].CompareTo(cnt[a]));
    var reps = new List<int>(); var map = new Dictionary<int, int>();
    foreach (int k in keys) {
      int r1 = (k >> 16) & 255, g1 = (k >> 8) & 255, b1 = k & 255, best = -1;
      foreach (int q in reps) { int dr = r1 - ((q >> 16) & 255), dg = g1 - ((q >> 8) & 255), db = b1 - (q & 255); if (dr * dr + dg * dg + db * db < 13 * 13) { best = q; break; } }
      if (best < 0) { reps.Add(k); best = k; }
      map[k] = best;
    }
    for (int i = 0; i < cw * ch; i++) if (o[i*4+3] != 0) { int k = map[(o[i*4+2] << 16) | (o[i*4+1] << 8) | o[i*4]]; o[i*4+2] = (byte)(k >> 16); o[i*4+1] = (byte)(k >> 8); o[i*4] = (byte)k; }
    // recorte a lo que ocupa y ancla
    int bx0 = cw, by0 = ch, bx1 = -1, by1 = -1;
    for (int y = 0; y < ch; y++) for (int x = 0; x < cw; x++) if (o[(y * cw + x) * 4 + 3] != 0) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
    int tw = bx1 - bx0 + 1, th = by1 - by0 + 1; var t = new byte[tw * th * 4];
    for (int y = 0; y < th; y++) Array.Copy(o, ((by0 + y) * cw + bx0) * 4, t, y * tw * 4, tw * 4);
    int ax, ay;
    if (flat) { ax = tw / 2; ay = th / 2; }
    else {
      ay = th - 1; int band = Math.Max(1, (int)Math.Round(th * 0.08)); double sx = 0; int n = 0;
      for (int y = th - band; y < th; y++) for (int x = 0; x < tw; x++) if (t[(y * tw + x) * 4 + 3] != 0) { sx += x; n++; }
      ax = (int)Math.Round(sx / Math.Max(1, n));
    }
    r = new int[] { tw, th, ax, ay, reps.Count };
    return t;
  }
  // (vista previa) hoja con fondo de cuadros y un dibujo ampliado z veces
  public static byte[] Sheet(int W, int H) { var s = new byte[W * H * 4]; for (int i = 0; i < W * H; i++) { byte g = (byte)((((i % W) >> 3) + ((i / W) >> 3)) % 2 == 1 ? 120 : 96); s[i*4] = g; s[i*4+1] = g; s[i*4+2] = g; s[i*4+3] = 255; } return s; }
  public static void Blit(byte[] s, int W, int x, int y, byte[] p, int w, int h, int z) {
    for (int yy = 0; yy < h * z; yy++) for (int xx = 0; xx < w * z; xx++) { int si = ((yy / z) * w + xx / z) * 4; if (p[si + 3] == 0) continue; int di = ((y + yy) * W + x + xx) * 4; s[di] = p[si]; s[di+1] = p[si+1]; s[di+2] = p[si+2]; }
  }
}
'@
function Read-Png($path) {
  $fs = [IO.File]::OpenRead($path); try { $dec = [Windows.Media.Imaging.BitmapDecoder]::Create($fs, 'PreservePixelFormat', 'OnLoad') } finally { $fs.Close() }
  $bmp = New-Object Windows.Media.Imaging.FormatConvertedBitmap $dec.Frames[0], ([Windows.Media.PixelFormats]::Bgra32), $null, 0
  $w = $bmp.PixelWidth; $h = $bmp.PixelHeight; $p = New-Object byte[] ($w * $h * 4); $bmp.CopyPixels($p, $w * 4, 0)
  return @{ w = $w; h = $h; px = $p }
}
function Save-Png($bytes, $ww, $hh, $path) {
  $b = [Windows.Media.Imaging.BitmapSource]::Create($ww, $hh, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $bytes, $ww * 4)
  $enc = New-Object Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($b))
  $f = [IO.File]::Create($path); try { $enc.Save($f) } finally { $f.Close() }
}
$root = Split-Path -Parent $PSScriptRoot
$code = [IO.File]::ReadAllText((Join-Path $root 'js\terrain.js'))
$PLANOS = @([regex]::Matches($code, '(?m)^\s+(\w+): \{ flat: true') | ForEach-Object { $_.Groups[1].Value })
$inv = [Globalization.CultureInfo]::InvariantCulture
$res = [ordered]@{}
foreach ($sc in $ELEMENTOS.Keys) {
  if ($Scene -and $sc -ne $Scene) { continue }
  $E = $ELEMENTOS[$sc]; $img = Read-Png (Join-Path $root "assets\terrain\src\$($E.sheet)")
  # 1.ª pasada: máscara y cuadrícula de cada uno; tamaño mediano de la hoja (para los pequeños)
  $pre = @()
  foreach ($it in $E.items) {
    $raw = $it.Count -ge 8 -and $it[7] -eq 'cut'
    $w = $it[4] - $it[2]; $h = $it[5] - $it[3]
    $m = [Elem]::Mask($img.px, $img.w, $img.h, $it[2], $it[3], $it[4], $it[5], $raw)
    $g = [Elem]::Grid($img.px, $img.w, $it[2], $it[3], $m, $w, $h, 6.5, 13)
    $pre += , @($it, $m, $w, $h, $g)
  }
  $big = @($pre | Where-Object { $_[2] * $_[3] -ge 15000 } | ForEach-Object { $_[4][0] } | Sort-Object)
  $med = if ($big.Count) { $big[[int][Math]::Floor($big.Count / 2)] } else { 10 }
  if ($E.px) { $med = $E.px } # (px: el tamaño fijado para su hoja, ver $ELEMENTOS)
  $dir = Join-Path $root "assets\terrain\$sc\elementos"; New-Item -ItemType Directory -Force $dir | Out-Null
  $list = @()
  foreach ($q in $pre) {
    $it = $q[0]; $id = $it[0]; $kind = $it[1]; $m = $q[1]; $w = $q[2]; $h = $q[3]; $g = $q[4]
    # a la rejilla del suelo: cada píxel del dibujo (med px de la hoja, el tamaño mediano de los grandes; el de cada uno,
    # con pocos bordes, se equivoca), n píxeles del suelo: celdas de med / n px de la hoja
    $nota = '{0:0.00}' -f $g[0]; $cell = $med / $it[6]
    $r = $null
    $px = [Elem]::Down($img.px, $img.w, $it[2], $it[3], $m, $w, $h, $cell, 0, 0, ($kind -in $PLANOS), [ref]$r)
    Save-Png $px $r[0] $r[1] (Join-Path $dir "$id.png")
    "{0,-10} {1,-10} pixel {2,5:0.00} {3,-6} n {4} -> {5,3}x{6,-3} px del suelo ({7} tonos) = {8,5:0.#}x{9,-5:0.#} px del juego" -f "$sc/$id", $kind, $med, $nota, $it[6], $r[0], $r[1], $r[4], ($r[0] * 0.5), ($r[1] * 0.5)
    $list += , @($id, $kind, $r, $px, 2)
  }
  $res[$sc] = @{ list = $list }
}
# js/data/elementos.js (con -Scene se conservan los demás escenarios que ya estaban)
$file = Join-Path $root 'js\data\elementos.js'
$keep = [ordered]@{}
if ($Scene -and (Test-Path $file)) { foreach ($m in [regex]::Matches([IO.File]::ReadAllText($file), "(?ms)^  (\w+): \[.*?^  \],")) { if ($m.Groups[1].Value -ne $Scene) { $keep[$m.Groups[1].Value] = $m.Value } } }
$js = New-Object Text.StringBuilder
[void]$js.AppendLine('/* Anime Survivor - elementos (obstaculos y decoracion plana) de los mapas, en pixel art. Generado por')
[void]$js.AppendLine('   tools/pack-elementos.ps1 desde assets/terrain/src/<escenario>-elementos.png: no editar a mano.')
[void]$js.AppendLine('   Por escenario, sus objetos: { id, kind (tipo de obstaculo), src, w, h (en pixeles del dibujo), ax, ay (ancla: los pies;')
[void]$js.AppendLine('   en los planos, el centro), k: px del juego por pixel del dibujo (n pixeles del suelo de 0,5 px) }. */')
[void]$js.AppendLine('window.SS = window.SS || {};')
[void]$js.AppendLine('SS.TERRAIN_ELEMENTS = {')
foreach ($sc in $ELEMENTOS.Keys) {
  if ($res.Contains($sc)) {
    [void]$js.AppendLine("  ${sc}: [")
    foreach ($e in $res[$sc].list) { $r = $e[2]; [void]$js.AppendLine("    { id: '$($e[0])', kind: '$($e[1])', src: 'assets/terrain/$sc/elementos/$($e[0]).png', w: $($r[0]), h: $($r[1]), ax: $($r[2]), ay: $($r[3]), k: 0.5 },") }
    [void]$js.AppendLine('  ],')
  } elseif ($keep.Contains($sc)) { [void]$js.AppendLine($keep[$sc]) }
}
[void]$js.AppendLine('};')
[IO.File]::WriteAllText($file, $js.ToString(), (New-Object Text.UTF8Encoding $false))
"Escrito js/data/elementos.js"
if ($Preview) {
  New-Item -ItemType Directory -Force $Preview | Out-Null
  foreach ($sc in $res.Keys) {
    $pad = 6; $W = 1600; $x = $pad; $y = $pad; $rowH = 0; $place = @()
    foreach ($e in $res[$sc].list) { $r = $e[2]; $z = $e[4]; if ($x + $r[0] * $z + $pad -gt $W) { $x = $pad; $y += $rowH + $pad; $rowH = 0 }; $place += , @($x, $y, $e); $x += $r[0] * $z + $pad; $rowH = [Math]::Max($rowH, $r[1] * $z) }
    $H = $y + $rowH + $pad; $sheet = [Elem]::Sheet($W, $H)
    foreach ($pl in $place) { $r = $pl[2][2]; [Elem]::Blit($sheet, $W, $pl[0], $pl[1], $pl[2][3], $r[0], $r[1], $pl[2][4]) }
    Save-Png $sheet $W $H (Join-Path $Preview "$sc.png")
  }
}
