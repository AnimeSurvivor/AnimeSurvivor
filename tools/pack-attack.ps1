# Anime Survivor — diseño de un ataque en fotogramas sueltos → hoja de fotogramas alineados (ver «Perfiles de ataque»)
#
# Lee una imagen con fondo transparente y sus fotogramas en filas (por defecto 5 × 2, en orden de lectura; no hace falta
# que estén en una cuadrícula exacta: cada fila y cada columna se separan por el hueco vacío más cercano a su sitio) y
# escribe un png con los fotogramas en una cuadrícula de celdas iguales, todos alineados por el mismo punto para que no
# tiemble al animarse:
#   -Align nose   → la punta delantera (lo que está más a la derecha: proyectiles que miran a la derecha)
#   -Align center → el centro de la parte opaca (esferas, shuriken…)
#   -Align core   → el centro de la parte maciza, sin lo fino que la rodea (un orbe con estelas y destellos que giran
#                   alrededor: así el orbe no tiembla aunque la estela cambie de lado)
#   -Align grid   → sin alinear: la imagen es una cuadrícula regular (cols × rows celdas iguales) y cada fotograma se
#                   queda donde está en su celda (diseños que ya traen el movimiento dibujado, como un meteorito que cae
#                   dentro de su celda). Escribe, de cada fotograma, dónde está lo opaco (de 0 a 1 en la celda), para
#                   elegir el punto de anclaje. Con -Row n, solo esa fila (1, 2…): una tira de cols × 1. Con -Skip '6'
#                   (o '6,7'), esos fotogramas (numerados como los escribe: en orden de lectura de la original) no se
#                   guardan: una columna menos por cada uno (cada fila que se guarda debe quedarse sin los mismos). Así
#                   se hace el impacto de la Flecha de Fuego, sin su fotograma 6 (la flecha que revienta, sin usar):
#                   -Src assets\attacks\flechadefuego\src\flechadefuego.png -Out assets\attacks\flechadefuego\hit.png
#                   -Align grid -Row 2 -Skip 6
#   -Align beam   → rayos (Ataque distante en línea) dibujados en una cuadrícula regular, con su origen a la izquierda:
#                   de lado, cada fotograma se queda donde está en su celda (el origen del rayo no se mueve); de alto, se
#                   centra en su eje (el centro de lo opaco), porque el juego dibuja el rayo centrado en su línea. Corta
#                   en los huecos de verdad cerca de cada línea (lo que asoma de la celda de al lado no se cuela) y deja
#                   -Pad px de aire alrededor. Dice dónde cae en la celda nueva una x de la original, para el anclaje.
#   -Align cells  → efectos en el suelo dibujados en una cuadrícula regular (Ataque en círculo): los mismos cortes y el
#                   mismo aire que beam, pero de lado cada fotograma se centra en el centro de su caja (lo opaco: el
#                   anillo, la cúpula) y de alto se queda donde está en su celda (así el suelo no sube ni baja). Dice
#                   dónde cae en la celda nueva una y de la original. -RowShift '0,15': baja cada fila esos px de la hoja
#                   nueva, para las hojas que traen una fila más alta que otra (el anillo saltaría al cambiar de fila).
# Antes, limpia el velo casi invisible que deja la compresión (alfa < 12 → transparente). -Scale reduce la imagen
# (promedio por área). Al acabar escribe el tamaño de la celda y el punto de alineado (ax, ay: de 0 a 1 en la celda),
# que es lo que va en el `art` del perfil.
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-attack.ps1 -Src assets\attacks\tirador\src\fuego.webp -Out assets\attacks\tirador\fuego.png
param(
  [Parameter(Mandatory = $true)][string]$Src,
  [Parameter(Mandatory = $true)][string]$Out,
  [int]$Cols = 5, [int]$Rows = 2,
  [ValidateSet('nose', 'center', 'core', 'grid', 'beam', 'cells')][string]$Align = 'nose',
  [double]$Scale = 0.5, [int]$Pad = 4, [int]$Row = 0, [string]$RowShift = '', [string]$Skip = ''
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
using System;
using System.Text;
public static class AtkPack {
  // límites de n bandas a lo largo de len: cada corte, en medio del hueco vacío más ancho cerca de su sitio (así una
  // hoja o una chispa suelta se queda con su fotograma); si no hay hueco, en lo menos lleno más cercano a su sitio
  static int[] Bands(int[] cnt, int n, int len) {
    var b = new int[n + 1]; b[0] = 0; b[n] = len;
    for (int k = 1; k < n; k++) {
      int nom = k * len / n, rad = len / (2 * n), lo = Math.Max(1, nom - rad), hi = Math.Min(len - 2, nom + rad);
      int best = -1, bestLen = 0, bestD = int.MaxValue;
      for (int i = lo; i <= hi; i++) {
        if (cnt[i] != 0) continue;
        int j = i; while (j + 1 <= hi && cnt[j + 1] == 0) j++;
        int run = j - i + 1, mid = (i + j) / 2, dd = Math.Abs(mid - nom);
        if (run > bestLen || (run == bestLen && dd < bestD)) { best = mid; bestLen = run; bestD = dd; }
        i = j;
      }
      if (best < 0) { double bs = double.MaxValue; for (int i = lo; i <= hi; i++) { double s = cnt[i] * 1000.0 + Math.Abs(i - nom); if (s < bs) { bs = s; best = i; } } }
      b[k] = best;
    }
    return b;
  }
  // px: Bgra32 sin premultiplicar. Devuelve la hoja (Bgra32) y, en info, el tamaño de celda y el anclaje
  public static byte[] Pack(byte[] px, int w, int h, int cols, int rows, string align, double s, int pad, out int cw, out int ch, out string info) {
    bool nose = align == "nose", core = align == "core";
    for (int i = 3; i < px.Length; i += 4) { if (px[i] < 12) { px[i] = 0; px[i - 1] = 0; px[i - 2] = 0; px[i - 3] = 0; } else if (px[i] >= 245) px[i] = 255; }
    Func<int, int, int> A = (x, y) => px[(y * w + x) * 4 + 3];
    var rc = new int[h]; for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (A(x, y) >= 40) rc[y]++;
    int[] by = Bands(rc, rows, h);
    int n = cols * rows; var fx0 = new int[n]; var fx1 = new int[n]; var fy0 = new int[n]; var fy1 = new int[n];
    var rx0 = new int[n]; var rx1 = new int[n]; var ry0 = new int[n]; var ry1 = new int[n]; var axs = new double[n]; var ays = new double[n];
    for (int r = 0; r < rows; r++) {
      var cc = new int[w]; for (int y = by[r]; y < by[r + 1]; y++) for (int x = 0; x < w; x++) if (A(x, y) >= 40) cc[x]++;
      int[] bx = Bands(cc, cols, w);
      for (int c = 0; c < cols; c++) {
        int f = r * cols + c; rx0[f] = bx[c]; rx1[f] = bx[c + 1]; ry0[f] = by[r]; ry1[f] = by[r + 1];
        int x0 = w, y0 = h, x1 = -1, y1 = -1, xr = -1; double sx = 0, sy = 0, sa = 0;
        for (int y = ry0[f]; y < ry1[f]; y++) for (int x = rx0[f]; x < rx1[f]; x++) {
          int a = A(x, y); if (a == 0) continue;
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          if (a >= 128) { if (x > xr) xr = x; sx += x * a; sy += y * a; sa += a; }
        }
        if (x1 < 0 || sa == 0) throw new Exception("fotograma " + (f + 1) + " vacío");
        fx0[f] = x0; fx1[f] = x1; fy0[f] = y0; fy1[f] = y1;
        if (nose) {
          // la punta: la columna sólida más a la derecha; su altura, la media de lo sólido en las últimas columnas
          int win = Math.Max(4, (rx1[f] - rx0[f]) / 40); double my = 0, mn = 0;
          for (int y = ry0[f]; y < ry1[f]; y++) for (int x = Math.Max(rx0[f], xr - win); x <= xr; x++) if (A(x, y) >= 128) { my += y; mn++; }
          axs[f] = xr + 1; ays[f] = my / mn + 0.5;
        } else if (core) {
          // lo macizo: los píxeles con todo sólido a su alrededor (un cuadrado de radio R); lo fino desaparece
          int RW = rx1[f] - rx0[f], RH = ry1[f] - ry0[f], er = Math.Max(3, Math.Min(RW, RH) * 6 / 100);
          var ii = new int[(RW + 1) * (RH + 1)];
          for (int y = 0; y < RH; y++) for (int x = 0; x < RW; x++)
            ii[(y + 1) * (RW + 1) + x + 1] = (A(rx0[f] + x, ry0[f] + y) >= 128 ? 1 : 0) + ii[y * (RW + 1) + x + 1] + ii[(y + 1) * (RW + 1) + x] - ii[y * (RW + 1) + x];
          double cx = 0, cy = 0, cn = 0; int full = (2 * er + 1) * (2 * er + 1);
          for (int y = er; y < RH - er; y++) for (int x = er; x < RW - er; x++) {
            int sum = ii[(y + er + 1) * (RW + 1) + x + er + 1] - ii[(y - er) * (RW + 1) + x + er + 1] - ii[(y + er + 1) * (RW + 1) + x - er] + ii[(y - er) * (RW + 1) + x - er];
            if (sum == full) { cx += x; cy += y; cn++; }
          }
          if (cn > 0) { axs[f] = rx0[f] + cx / cn + 0.5; ays[f] = ry0[f] + cy / cn + 0.5; } else { axs[f] = sx / sa + 0.5; ays[f] = sy / sa + 0.5; }
        } else { axs[f] = sx / sa + 0.5; ays[f] = sy / sa + 0.5; }
      }
    }
    double L = 0, R = 0, U = 0, D = 0;
    for (int f = 0; f < n; f++) { L = Math.Max(L, axs[f] - fx0[f]); R = Math.Max(R, fx1[f] + 1 - axs[f]); U = Math.Max(U, ays[f] - fy0[f]); D = Math.Max(D, fy1[f] + 1 - ays[f]); }
    cw = (int)Math.Ceiling((L + R) * s) + 2 * pad; ch = (int)Math.Ceiling((U + D) * s) + 2 * pad;
    double ox = pad + L * s, oy = pad + U * s; // dónde cae el punto de alineado en la celda
    int W = cw * cols, H = ch * rows; var o = new byte[W * H * 4];
    for (int f = 0; f < n; f++) {
      int gc = f % cols, gr = f / cols;
      for (int dy = 0; dy < ch; dy++) for (int dx = 0; dx < cw; dx++) {
        double sx0 = axs[f] + (dx - ox) / s, sx1 = axs[f] + (dx + 1 - ox) / s, sy0 = ays[f] + (dy - oy) / s, sy1 = ays[f] + (dy + 1 - oy) / s;
        int ix0 = Math.Max(rx0[f], (int)Math.Floor(sx0)), ix1 = Math.Min(rx1[f] - 1, (int)Math.Ceiling(sx1) - 1);
        int iy0 = Math.Max(ry0[f], (int)Math.Floor(sy0)), iy1 = Math.Min(ry1[f] - 1, (int)Math.Ceiling(sy1) - 1);
        double ab = 0, ag = 0, ar = 0, aa = 0, area = (sx1 - sx0) * (sy1 - sy0);
        for (int y = iy0; y <= iy1; y++) {
          double fy = Math.Min(y + 1, sy1) - Math.Max(y, sy0); if (fy <= 0) continue;
          for (int x = ix0; x <= ix1; x++) {
            double fxx = Math.Min(x + 1, sx1) - Math.Max(x, sx0); if (fxx <= 0) continue;
            int i = (y * w + x) * 4; double a = px[i + 3] / 255.0 * fxx * fy; if (a == 0) continue;
            ab += px[i] * a; ag += px[i + 1] * a; ar += px[i + 2] * a; aa += a;
          }
        }
        if (aa <= 0) continue;
        int j = ((gr * ch + dy) * W + gc * cw + dx) * 4; double al = aa / area;
        if (al * 255 < 4) continue;
        o[j] = (byte)Math.Round(ab / aa); o[j + 1] = (byte)Math.Round(ag / aa); o[j + 2] = (byte)Math.Round(ar / aa); o[j + 3] = (byte)Math.Min(255, Math.Round(al * 255));
      }
    }
    var sb = new StringBuilder();
    sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3}; ax = {4:0.000}, ay = {5:0.000}", cw, ch, W, H, ox / cw, oy / ch);
    for (int f = 0; f < n; f++) sb.AppendFormat("\n  fotograma {0}: {1} x {2} px (origen)", f + 1, fx1[f] - fx0[f] + 1, fy1[f] - fy0[f] + 1);
    info = sb.ToString();
    return o;
  }
  // -Align grid: cuadrícula regular, cada fotograma donde está en su celda. row: 0 = todas las filas; 1, 2… = solo esa.
  // skip: fotogramas que no se guardan (1, 2…, en orden de lectura de la original); outCols: columnas de la hoja nueva
  public static byte[] Grid(byte[] px, int w, int h, int cols, int rows, int row, int[] skip, double s, out int cw, out int ch, out int outRows, out int outCols, out string info) {
    for (int i = 3; i < px.Length; i += 4) { if (px[i] < 12) { px[i] = 0; px[i - 1] = 0; px[i - 2] = 0; px[i - 3] = 0; } else if (px[i] >= 245) px[i] = 255; }
    double sw = (double)w / cols, sh = (double)h / rows;
    cw = (int)Math.Ceiling(sw * s); ch = (int)Math.Ceiling(sh * s);
    int r0 = row > 0 ? row - 1 : 0, r1 = row > 0 ? row - 1 : rows - 1; outRows = r1 - r0 + 1;
    outCols = -1;
    for (int r = r0; r <= r1; r++) {
      int k = 0; for (int c = 0; c < cols; c++) if (Array.IndexOf(skip, r * cols + c + 1) < 0) k++;
      if (outCols >= 0 && k != outCols) throw new Exception("-Skip: cada fila que se guarda debe quedarse sin los mismos fotogramas");
      outCols = k;
    }
    int W = cw * outCols, H = ch * outRows; var o = new byte[W * H * 4];
    var sb = new StringBuilder();
    sb.AppendFormat("celda {0} x {1} px (origen {2:0.0} x {3:0.0}), hoja {4} x {5}", cw, ch, sw, sh, W, H);
    for (int r = r0; r <= r1; r++) for (int c = 0, gc = 0; c < cols; c++) {
      if (Array.IndexOf(skip, r * cols + c + 1) >= 0) { sb.AppendFormat("\n  fotograma {0}: no se guarda (-Skip)", r * cols + c + 1); continue; }
      double cx0 = c * sw, cy0 = r * sh; int gr = r - r0;
      int lx = (int)Math.Floor(cx0), hx = Math.Min(w, (int)Math.Ceiling(cx0 + sw)), ly = (int)Math.Floor(cy0), hy = Math.Min(h, (int)Math.Ceiling(cy0 + sh));
      // dónde está lo opaco (alfa >= 128) en la celda: caja y centro, de 0 a 1
      int bx0 = int.MaxValue, by0 = int.MaxValue, bx1 = -1, by1 = -1; double mx = 0, mn = 0;
      for (int y = ly; y < hy; y++) for (int x = lx; x < hx; x++) if (px[(y * w + x) * 4 + 3] >= 128) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; mx += x; mn++; }
      if (bx1 >= 0) sb.AppendFormat("\n  fotograma {0}: x {1:0.000}-{2:0.000} (centro {3:0.000}), y {4:0.000}-{5:0.000}", r * cols + c + 1, (bx0 - cx0) / sw, (bx1 + 1 - cx0) / sw, (mx / mn + 0.5 - cx0) / sw, (by0 - cy0) / sh, (by1 + 1 - cy0) / sh);
      for (int dy = 0; dy < ch; dy++) for (int dx = 0; dx < cw; dx++) {
        double sx0 = cx0 + dx / s, sx1 = cx0 + (dx + 1) / s, sy0 = cy0 + dy / s, sy1 = cy0 + (dy + 1) / s;
        sx1 = Math.Min(sx1, cx0 + sw); sy1 = Math.Min(sy1, cy0 + sh); if (sx1 <= sx0 || sy1 <= sy0) continue;
        int ix0 = Math.Max(0, (int)Math.Floor(sx0)), ix1 = Math.Min(w - 1, (int)Math.Ceiling(sx1) - 1), iy0 = Math.Max(0, (int)Math.Floor(sy0)), iy1 = Math.Min(h - 1, (int)Math.Ceiling(sy1) - 1);
        double ab = 0, ag = 0, ar = 0, aa = 0, area = (sx1 - sx0) * (sy1 - sy0);
        for (int y = iy0; y <= iy1; y++) {
          double fy = Math.Min(y + 1, sy1) - Math.Max(y, sy0); if (fy <= 0) continue;
          for (int x = ix0; x <= ix1; x++) {
            double fxx = Math.Min(x + 1, sx1) - Math.Max(x, sx0); if (fxx <= 0) continue;
            int i = (y * w + x) * 4; double a = px[i + 3] / 255.0 * fxx * fy; if (a == 0) continue;
            ab += px[i] * a; ag += px[i + 1] * a; ar += px[i + 2] * a; aa += a;
          }
        }
        if (aa <= 0) continue;
        double al = aa / area; if (al * 255 < 4) continue;
        int j = ((gr * ch + dy) * W + gc * cw + dx) * 4;
        o[j] = (byte)Math.Round(ab / aa); o[j + 1] = (byte)Math.Round(ag / aa); o[j + 2] = (byte)Math.Round(ar / aa); o[j + 3] = (byte)Math.Min(255, Math.Round(al * 255));
      }
      gc++;
    }
    info = sb.ToString();
    return o;
  }
  // corte entre dos fotogramas cerca de su línea p (perfil cnt, a lo largo de un eje): si la línea cae en un hueco
  // vacío, la línea; si no, el borde del hueco vacío más cercano (a r como mucho), y lo que asoma entre ese borde y la
  // línea es del fotograma de al lado; si no hay hueco cerca (el dibujo llena la celda y sigue en la de al lado), la línea
  static int CutNear(int[] cnt, double p, int r) {
    int ip = (int)Math.Round(p); if (ip <= 0 || ip >= cnt.Length) return Math.Max(0, Math.Min(cnt.Length, ip));
    if (cnt[ip] == 0) return ip;
    for (int d = 1; d <= r; d++) {
      if (ip - d > 0 && cnt[ip - d] == 0) return ip - d + 1;
      if (ip + d < cnt.Length && cnt[ip + d] == 0) return ip + d;
    }
    return ip;
  }
  // -Align beam: rayos dibujados en una cuadrícula regular (el origen a la izquierda, hacia la derecha). Cada fotograma se
  // queda donde está de lado (el origen del rayo no se mueve) y, de alto, centrado en su eje (el centro de lo opaco), para
  // que el rayo no suba y baje de un fotograma a otro. Los cortes, en los huecos de verdad cerca de cada línea. pad: aire
  // alrededor de la celda (lo que asoma un poco de su celda no se pierde)
  public static byte[] Beam(byte[] px, int w, int h, int cols, int rows, double s, int pad, out int cw, out int ch, out string info) {
    return Cells(px, w, h, cols, rows, s, pad, true, null, out cw, out ch, out info);
  }
  // beam = true: lo de Beam (de lado, donde está; de alto, centrado en su eje). beam = false (-Align cells: efectos en el
  // suelo, como los del Ataque en círculo): de lado, centrado en el centro de su caja (lo opaco); de alto, donde está en
  // su celda, para que el suelo no se mueva
  // shift (solo cells): cuánto bajar cada fila, en px de la hoja nueva (filas que el dibujo trae más altas que las otras)
  public static byte[] Cells(byte[] px, int w, int h, int cols, int rows, double s, int pad, bool beam, int[] shift, out int cw, out int ch, out string info) {
    for (int i = 3; i < px.Length; i += 4) { if (px[i] < 12) { px[i] = 0; px[i - 1] = 0; px[i - 2] = 0; px[i - 3] = 0; } else if (px[i] >= 245) px[i] = 255; }
    Func<int, int, int> A = (x, y) => px[(y * w + x) * 4 + 3];
    double sw = (double)w / cols, sh = (double)h / rows;
    var rc = new int[h]; for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (A(x, y) >= 40) rc[y]++;
    var by = new int[rows + 1]; by[0] = 0; by[rows] = h; for (int r = 1; r < rows; r++) by[r] = CutNear(rc, r * sh, (int)(sh * 0.1));
    int n = cols * rows; var rx0 = new int[n]; var rx1 = new int[n]; var cy = new double[n]; var top = new double[n]; var bot = new double[n]; var bcx = new double[n];
    for (int r = 0; r < rows; r++) {
      var cc = new int[w]; for (int y = by[r]; y < by[r + 1]; y++) for (int x = 0; x < w; x++) if (A(x, y) >= 40) cc[x]++;
      var bx = new int[cols + 1]; bx[0] = 0; bx[cols] = w; for (int c = 1; c < cols; c++) bx[c] = CutNear(cc, c * sw, (int)(sw * 0.1));
      for (int c = 0; c < cols; c++) {
        int f = r * cols + c; rx0[f] = bx[c]; rx1[f] = bx[c + 1];
        double sy = 0, sa = 0; int y0 = h, y1 = -1, ox0 = w, ox1 = -1;
        for (int y = by[r]; y < by[r + 1]; y++) for (int x = rx0[f]; x < rx1[f]; x++) { int a = A(x, y); if (a == 0) continue; if (y < y0) y0 = y; if (y > y1) y1 = y; if (a >= 128) { sy += y * (double)a; sa += a; if (x < ox0) ox0 = x; if (x > ox1) ox1 = x; } }
        if (y1 < 0 || sa == 0) throw new Exception("fotograma " + (f + 1) + " vacío");
        cy[f] = sy / sa + 0.5; top[f] = y0; bot[f] = y1 + 1; bcx[f] = (ox0 + ox1 + 1) / 2.0;
      }
    }
    double half = 0; for (int f = 0; f < n; f++) half = Math.Max(half, Math.Max(cy[f] - top[f], bot[f] - cy[f]));
    cw = (int)Math.Ceiling(sw * s) + 2 * pad; ch = beam ? 2 * ((int)Math.Ceiling(half * s) + pad) : (int)Math.Ceiling(sh * s) + 2 * pad;
    int W = cw * cols, H = ch * rows; var o = new byte[W * H * 4];
    var sb = new StringBuilder();
    if (beam) sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3}; una x de la celda original (de 0 a 1) cae en {4:0.0000} + x * {5:0.0000} de la nueva", cw, ch, W, H, (double)pad / cw, sw * s / cw);
    else sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3}; centradas de lado; una y de la celda original (de 0 a 1) cae en {4:0.0000} + y * {5:0.0000} de la nueva", cw, ch, W, H, (double)pad / ch, sh * s / ch);
    for (int f = 0; f < n; f++) {
      int gc = f % cols, gr = f / cols, r = f / cols; // origen de la celda nueva, en px de la hoja
      double ox = beam ? gc * sw - pad / s : bcx[f] - (cw / 2.0) / s, oy = beam ? cy[f] - (ch / 2.0) / s : r * sh - (pad + (shift != null && r < shift.Length ? shift[r] : 0)) / s;
      int bx0 = int.MaxValue, bx1 = -1, bb0 = int.MaxValue, bb1 = -1;
      for (int dy = 0; dy < ch; dy++) for (int dx = 0; dx < cw; dx++) {
        double sx0 = ox + dx / s, sx1 = ox + (dx + 1) / s, sy0 = oy + dy / s, sy1 = oy + (dy + 1) / s;
        int ix0 = Math.Max(rx0[f], (int)Math.Floor(sx0)), ix1 = Math.Min(rx1[f] - 1, (int)Math.Ceiling(sx1) - 1);
        int iy0 = Math.Max(by[r], (int)Math.Floor(sy0)), iy1 = Math.Min(by[r + 1] - 1, (int)Math.Ceiling(sy1) - 1);
        double ab = 0, ag = 0, ar = 0, aa = 0, area = (sx1 - sx0) * (sy1 - sy0);
        for (int y = iy0; y <= iy1; y++) {
          double fy = Math.Min(y + 1, sy1) - Math.Max(y, sy0); if (fy <= 0) continue;
          for (int x = ix0; x <= ix1; x++) {
            double fxx = Math.Min(x + 1, sx1) - Math.Max(x, sx0); if (fxx <= 0) continue;
            int i = (y * w + x) * 4; double a = px[i + 3] / 255.0 * fxx * fy; if (a == 0) continue;
            ab += px[i] * a; ag += px[i + 1] * a; ar += px[i + 2] * a; aa += a;
          }
        }
        if (aa <= 0) continue;
        double al = aa / area; if (al * 255 < 4) continue;
        int j = ((gr * ch + dy) * W + gc * cw + dx) * 4;
        o[j] = (byte)Math.Round(ab / aa); o[j + 1] = (byte)Math.Round(ag / aa); o[j + 2] = (byte)Math.Round(ar / aa); o[j + 3] = (byte)Math.Min(255, Math.Round(al * 255));
        if (o[j + 3] >= 128) { if (dx < bx0) bx0 = dx; if (dx > bx1) bx1 = dx; if (dy < bb0) bb0 = dy; if (dy > bb1) bb1 = dy; }
      }
      sb.AppendFormat("\n  fotograma {0}: x {1:0.000}-{2:0.000}, y {3:0.000}-{4:0.000} ({5} a {6:0.0} px de la hoja; cortes x {7}-{8}, y {9}-{10})", f + 1, (double)bx0 / cw, (bx1 + 1.0) / cw, (double)bb0 / ch, (bb1 + 1.0) / ch, beam ? "eje" : "centro", beam ? cy[f] : bcx[f], rx0[f], rx1[f], by[r], by[r + 1]);
    }
    info = sb.ToString();
    return o;
  }
}
'@
$fs = [IO.File]::OpenRead((Resolve-Path $Src))
$dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create($fs, [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
$cv = New-Object System.Windows.Media.Imaging.FormatConvertedBitmap($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
$w = $cv.PixelWidth; $h = $cv.PixelHeight; $px = New-Object byte[] ($w * $h * 4); $cv.CopyPixels($px, $w * 4, 0); $fs.Close()
$cw = 0; $ch = 0; $info = ''; $outRows = $Rows; $outCols = $Cols
$sk = [int[]]@($Skip -split ',' | Where-Object { $_.Trim() } | ForEach-Object { [int]$_.Trim() })
if ($sk.Count -and $Align -ne 'grid') { throw '-Skip solo sirve con -Align grid' }
if ($Align -eq 'grid') { $o = [AtkPack]::Grid($px, $w, $h, $Cols, $Rows, $Row, $sk, $Scale, [ref]$cw, [ref]$ch, [ref]$outRows, [ref]$outCols, [ref]$info) }
elseif ($Align -eq 'beam') { $o = [AtkPack]::Beam($px, $w, $h, $Cols, $Rows, $Scale, $Pad, [ref]$cw, [ref]$ch, [ref]$info) }
elseif ($Align -eq 'cells') { $sh = if ($RowShift) { [int[]]($RowShift -split ',' | ForEach-Object { [int]$_.Trim() }) } else { $null }; $o = [AtkPack]::Cells($px, $w, $h, $Cols, $Rows, $Scale, $Pad, $false, $sh, [ref]$cw, [ref]$ch, [ref]$info) }
else { $o = [AtkPack]::Pack($px, $w, $h, $Cols, $Rows, $Align, $Scale, $Pad, [ref]$cw, [ref]$ch, [ref]$info) }
$bmp = [System.Windows.Media.Imaging.BitmapSource]::Create($cw * $outCols, $ch * $outRows, 96, 96, [System.Windows.Media.PixelFormats]::Bgra32, $null, $o, $cw * $outCols * 4)
$enc = New-Object System.Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bmp))
$dir = Split-Path -Parent $Out; if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
$os = [IO.File]::Create($Out); $enc.Save($os); $os.Close()
"{0} -> {1}: {2}" -f $Src, $Out, $info
