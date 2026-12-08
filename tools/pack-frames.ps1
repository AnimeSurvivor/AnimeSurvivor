# Anime Survivor — hoja de fotogramas separados por huecos (no en una cuadrícula exacta) → cuadrícula de celdas iguales
#
# Algunas hojas traen sus fotogramas sueltos, separados por huecos vacíos, pero no en una cuadrícula regular: 4 en una
# fila y 5 en otra, a distancias distintas, o más anchos que su celda (un rayo largo que se mete en la de al lado). Con
# la cuadrícula justa (tools/pack-attack.ps1) se cortarían por la mitad. Esta herramienta:
#   1. limpia el velo casi invisible (alfa < 12; con -Clean, otro umbral, para hojas con más restos del fondo) y separa las filas por la fila más vacía cerca de cada línea;
#   2. en cada fila, separa los fotogramas por las columnas vacías (huecos de -MinGap px o más). Las motas sueltas (un
#      tramo estrecho) se juntan con el fotograma más cercano; si salen menos fotogramas de los que dice -Count (dos que
#      se tocan), parte el más ancho por su columna más vacía cerca del medio;
#   3. los alinea todos por el mismo punto, según -Align:
#        beam   → rayos (el origen a la izquierda): de lado, el borde izquierdo de lo macizo (alfa >= 128) en el mismo
#                 sitio (el origen del rayo no se mueve); de alto, centrado en su eje (el centro de lo macizo);
#        ground → efectos en el suelo: de lado, centrado en su caja; de alto, donde está en su fila (el suelo no sube ni
#                 baja; -RowShift '0,15' baja cada fila esos px de la hoja nueva);
#        center → centrado en su caja (lo macizo), de lado y de alto;
#        nose   → proyectiles que miran a la derecha: de lado, la punta (lo macizo más a la derecha) en el mismo sitio,
#                 que es donde golpea; de alto, centrados en su eje (el centro de lo macizo);
#        ring   → anillos y círculos en el suelo vistos en perspectiva (Ataque en círculo): centrados en el centro de la
#                 elipse, que es su fila más ancha (de lado, el medio de esa fila; de alto, esa fila), aunque encima
#                 haya llamas o humo y aunque el anillo crezca: así el centro, a los pies del personaje, no se mueve;
#   4. los reduce -Scale (promedio por área) y los copia, en orden, a una cuadrícula de -Cols columnas (por defecto, el
#      mayor número de fotogramas de una fila) con celdas iguales y -Pad px de aire.
# -Shift '3:-4:0,7:2:1' mueve a mano algún fotograma (n:dx:dy, en px de la hoja nueva) si se ve saltar.
# Escribe el tamaño de la celda, dónde estaba cada fotograma y dónde queda lo macizo en su celda (de 0 a 1), y, con
# beam, el origen (ax) para el `art`.
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-frames.ps1 -Src assets\attacks\rayodeira\src\rayodeira.png -Out assets\attacks\rayodeira\proj.png -Count '4,4' -Align beam
param(
  [Parameter(Mandatory = $true)][string]$Src, [Parameter(Mandatory = $true)][string]$Out,
  [Parameter(Mandatory = $true)][string]$Count, [ValidateSet('beam', 'ground', 'center', 'ring', 'nose')][string]$Align = 'beam',
  [int]$Cols = 0, [double]$Scale = 0.5, [int]$Pad = 12, [int]$MinGap = 4, [string]$RowShift = '', [string]$Shift = '', [int]$Clean = 12
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Text;
public static class FramePack {
  public static byte[] Run(byte[] px, int w, int h, int[] count, int mode, double s, int pad, int minGap, int cols, int[] rowShift, Dictionary<int, int[]> shift, int clean, out int cw, out int ch, out int W, out int H, out string info) {
    for (int i = 3; i < px.Length; i += 4) { if (px[i] < clean) { px[i] = 0; px[i - 1] = 0; px[i - 2] = 0; px[i - 3] = 0; } }
    Func<int, int, int> A = (x, y) => px[(y * w + x) * 4 + 3];
    int rows = count.Length;
    // 1. filas: la fila más vacía a ±25 % de cada línea
    var rc = new int[h]; for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (A(x, y) >= 40) rc[y]++;
    var by = new int[rows + 1]; by[0] = 0; by[rows] = h;
    for (int r = 1; r < rows; r++) { int nom = r * h / rows, rad = h / rows / 4, best = nom, bv = int.MaxValue; for (int y = nom - rad; y <= nom + rad; y++) if (rc[y] < bv) { bv = rc[y]; best = y; } by[r] = best; }
    // 2. fotogramas de cada fila: tramos de columnas con algo, separados por huecos de minGap o más
    var fx0 = new List<int>(); var fx1 = new List<int>(); var frow = new List<int>();
    var sb = new StringBuilder();
    for (int r = 0; r < rows; r++) {
      var cc = new int[w]; for (int y = by[r]; y < by[r + 1]; y++) for (int x = 0; x < w; x++) if (A(x, y) >= 40) cc[x]++;
      var runs = new List<int[]>(); int xx = 0;
      while (xx < w) {
        while (xx < w && cc[xx] == 0) xx++; if (xx >= w) break; int st = xx;
        while (xx < w) { if (cc[xx] > 0) { xx++; continue; } int g = xx; while (g < w && cc[g] == 0) g++; if (g - xx >= minGap || g >= w) break; xx = g; }
        runs.Add(new[] { st, xx });
      }
      // motas: tramos estrechos (menos del 25 % del ancho medio esperado) → con el vecino más cercano
      double avg = (double)w / count[r];
      for (bool again = true; again && runs.Count > 1; ) {
        again = false;
        for (int i = 0; i < runs.Count; i++) {
          if (runs[i][1] - runs[i][0] >= avg * 0.25) continue;
          int j = i == 0 ? 1 : i == runs.Count - 1 ? i - 1 : (runs[i][0] - runs[i - 1][1] <= runs[i + 1][0] - runs[i][1] ? i - 1 : i + 1);
          runs[j] = new[] { Math.Min(runs[i][0], runs[j][0]), Math.Max(runs[i][1], runs[j][1]) }; runs.RemoveAt(i); again = true; break;
        }
      }
      // muy pocos: parte el más ancho por su columna más vacía del medio; demasiados: junta los dos más cercanos
      while (runs.Count < count[r]) {
        int k = 0; for (int i = 1; i < runs.Count; i++) if (runs[i][1] - runs[i][0] > runs[k][1] - runs[k][0]) k = i;
        int a = runs[k][0], b = runs[k][1], lo = a + (b - a) / 4, hi = b - (b - a) / 4, cut = (a + b) / 2, cv = int.MaxValue;
        for (int x = lo; x < hi; x++) if (cc[x] < cv) { cv = cc[x]; cut = x; }
        runs[k] = new[] { a, cut }; runs.Insert(k + 1, new[] { cut, b });
      }
      while (runs.Count > count[r]) {
        int k = 0, kd = int.MaxValue; for (int i = 0; i + 1 < runs.Count; i++) { int d = runs[i + 1][0] - runs[i][1]; if (d < kd) { kd = d; k = i; } }
        runs[k] = new[] { runs[k][0], runs[k + 1][1] }; runs.RemoveAt(k + 1);
      }
      foreach (var rr in runs) { fx0.Add(rr[0]); fx1.Add(rr[1]); frow.Add(r); }
    }
    int n = fx0.Count; if (cols <= 0) { cols = 0; foreach (var c in count) cols = Math.Max(cols, c); }
    int orows = (n + cols - 1) / cols;
    // 3. de cada fotograma: su caja (lo que tenga algo) y lo macizo (alfa >= 128): borde izquierdo, centro y eje
    var bx0 = new int[n]; var bx1 = new int[n]; var bt = new int[n]; var bb = new int[n]; var sx0 = new int[n]; var sxr = new int[n]; var sxc = new double[n]; var syc = new double[n]; var axis = new double[n];
    for (int f = 0; f < n; f++) {
      int r = frow[f], x0 = w, x1 = -1, y0 = h, y1 = -1, m0 = w, m1 = -1, t0 = h, t1 = -1; double sy = 0, sa = 0;
      for (int y = by[r]; y < by[r + 1]; y++) for (int x = fx0[f]; x < fx1[f]; x++) {
        int a = A(x, y); if (a == 0) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (a >= 128) { if (x < m0) m0 = x; if (x > m1) m1 = x; if (y < t0) t0 = y; if (y > t1) t1 = y; sy += y * (double)a; sa += a; }
      }
      if (x1 < 0 || sa == 0) throw new Exception("fotograma " + (f + 1) + " vacío");
      bx0[f] = x0; bx1[f] = x1 + 1; bt[f] = y0; bb[f] = y1 + 1; sx0[f] = m0; sxr[f] = m1 + 1; sxc[f] = (m0 + m1 + 1) / 2.0; syc[f] = (t0 + t1 + 1) / 2.0; axis[f] = sy / sa + 0.5;
      if (mode == 3) {
        // ring: el ancho de lo macizo en cada fila (suavizado ±2 filas); el centro, la media de las filas casi tan anchas
        // como la más ancha (98 %), y de lado, el medio de esas filas
        int hh = by[r + 1] - by[r]; var wl = new int[hh]; var wr = new int[hh]; var wd = new double[hh];
        for (int y = 0; y < hh; y++) { wl[y] = -1; for (int x = fx0[f]; x < fx1[f]; x++) if (A(x, by[r] + y) >= 128) { if (wl[y] < 0) wl[y] = x; wr[y] = x + 1; } }
        for (int y = 0; y < hh; y++) { double s2 = 0; int c2 = 0; for (int k = -2; k <= 2; k++) { int yy = y + k; if (yy < 0 || yy >= hh || wl[yy] < 0) continue; s2 += wr[yy] - wl[yy]; c2++; } wd[y] = c2 > 0 ? s2 / 5 : 0; }
        double mx = 0; for (int y = 0; y < hh; y++) mx = Math.Max(mx, wd[y]);
        double ys2 = 0, xs2 = 0; int nn = 0; for (int y = 0; y < hh; y++) if (wd[y] >= mx * 0.98 && wl[y] >= 0) { ys2 += y; xs2 += (wl[y] + wr[y]) / 2.0; nn++; }
        syc[f] = by[r] + ys2 / nn + 0.5; sxc[f] = xs2 / nn;
      }
    }
    // el punto de alineado de cada fotograma (px de la hoja original) y lo que ocupa a cada lado
    var px0 = new double[n]; var py0 = new double[n];
    double L = 0, R = 0, U = 0, D = 0;
    for (int f = 0; f < n; f++) {
      int r = frow[f];
      px0[f] = mode == 0 ? sx0[f] : mode == 4 ? sxr[f] : sxc[f];
      py0[f] = mode == 0 || mode == 4 ? axis[f] : mode == 1 ? by[r] : syc[f];
      L = Math.Max(L, px0[f] - bx0[f]); R = Math.Max(R, bx1[f] - px0[f]); U = Math.Max(U, py0[f] - bt[f]); D = Math.Max(D, bb[f] - py0[f]);
    }
    if (mode == 1) { U = 0; D = 0; for (int r = 0; r < rows; r++) D = Math.Max(D, by[r + 1] - by[r]); }
    if (mode != 0 && mode != 4) { L = R = Math.Max(L, R); }
    if (mode == 0 || mode == 2 || mode == 4) { U = D = Math.Max(U, D); }
    if (mode == 3) { L = R = Math.Max(L, R); }
    cw = (int)Math.Ceiling((L + R) * s) + 2 * pad; ch = (int)Math.Ceiling((U + D) * s) + 2 * pad;
    int maxShift = 0; if (rowShift != null) foreach (var v in rowShift) maxShift = Math.Max(maxShift, v); ch += maxShift;
    W = cw * cols; H = ch * orows; var o = new byte[W * H * 4];
    double ox = pad + L * s, oy = pad + U * s; // dónde cae el punto de alineado en la celda nueva
    if (mode == 0) sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3} ({4} x {5}); origen del rayo en ax = {6:0.000}, eje en ay = 0,5", cw, ch, W, H, cols, orows, ox / cw);
    else if (mode == 1) sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3} ({4} x {5}); centradas de lado; una y de su fila (px de la original, desde arriba de la fila) cae en ({6} + y * {7}) / {1}", cw, ch, W, H, cols, orows, pad, s);
    else if (mode == 4) sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3} ({4} x {5}); punta en ax = {6:0.000}, eje en ay = 0,5", cw, ch, W, H, cols, orows, ox / cw);
    else if (mode == 3) sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3} ({4} x {5}); centro del anillo en ax = 0,5, ay = {6:0.000}", cw, ch, W, H, cols, orows, oy / ch);
    else sb.AppendFormat("celda {0} x {1} px, hoja {2} x {3} ({4} x {5}); centradas", cw, ch, W, H, cols, orows);
    for (int f = 0; f < n; f++) {
      int gc = f % cols, gr = f / cols, r = frow[f];
      int[] sh; shift.TryGetValue(f + 1, out sh);
      double dx0 = ox + (sh != null ? sh[0] : 0), dy0 = oy + (rowShift != null && r < rowShift.Length ? rowShift[r] : 0) + (sh != null ? sh[1] : 0);
      int mx0 = int.MaxValue, mx1 = -1, my0 = int.MaxValue, my1 = -1;
      for (int dy = 0; dy < ch; dy++) for (int dx = 0; dx < cw; dx++) {
        // el píxel (dx, dy) de la celda nueva cubre este rectángulo de la original
        double ax0 = px0[f] + (dx - dx0) / s, ax1 = ax0 + 1 / s, ay0 = py0[f] + (dy - dy0) / s, ay1 = ay0 + 1 / s;
        int ix0 = Math.Max(fx0[f], (int)Math.Floor(ax0)), ix1 = Math.Min(fx1[f] - 1, (int)Math.Ceiling(ax1) - 1);
        int iy0 = Math.Max(by[r], (int)Math.Floor(ay0)), iy1 = Math.Min(by[r + 1] - 1, (int)Math.Ceiling(ay1) - 1);
        if (ix0 > ix1 || iy0 > iy1) continue;
        double ab = 0, ag = 0, ar = 0, aa = 0, area = (ax1 - ax0) * (ay1 - ay0);
        for (int y = iy0; y <= iy1; y++) {
          double fy = Math.Min(y + 1, ay1) - Math.Max(y, ay0); if (fy <= 0) continue;
          for (int x = ix0; x <= ix1; x++) {
            double fxx = Math.Min(x + 1, ax1) - Math.Max(x, ax0); if (fxx <= 0) continue;
            int i = (y * w + x) * 4; double a = px[i + 3] / 255.0 * fxx * fy; if (a == 0) continue;
            ab += px[i] * a; ag += px[i + 1] * a; ar += px[i + 2] * a; aa += a;
          }
        }
        if (aa <= 0) continue; double al = aa / area; if (al * 255 < 4) continue;
        int j = ((gr * ch + dy) * W + gc * cw + dx) * 4;
        o[j] = (byte)Math.Round(ab / aa); o[j + 1] = (byte)Math.Round(ag / aa); o[j + 2] = (byte)Math.Round(ar / aa); o[j + 3] = (byte)Math.Min(255, Math.Round(al * 255));
        if (o[j + 3] >= 128) { if (dx < mx0) mx0 = dx; if (dx > mx1) mx1 = dx; if (dy < my0) my0 = dy; if (dy > my1) my1 = dy; }
      }
      sb.AppendFormat("\n  fotograma {0}: fila {1}, x {2}-{3} de la original; macizo en la celda x {4:0.000}-{5:0.000}, y {6:0.000}-{7:0.000}", f + 1, r + 1, fx0[f], fx1[f], (double)mx0 / cw, (mx1 + 1.0) / cw, (double)my0 / ch, (my1 + 1.0) / ch);
    }
    info = sb.ToString();
    return o;
  }
}
'@
$fs = [IO.File]::OpenRead((Resolve-Path -LiteralPath $Src).Path)
try { $dec = [Windows.Media.Imaging.BitmapDecoder]::Create($fs, 'PreservePixelFormat', 'OnLoad') } finally { $fs.Close() }
$cv = New-Object Windows.Media.Imaging.FormatConvertedBitmap $dec.Frames[0], ([Windows.Media.PixelFormats]::Bgra32), $null, 0
$w = $cv.PixelWidth; $h = $cv.PixelHeight; $px = New-Object byte[] ($w * $h * 4); $cv.CopyPixels($px, $w * 4, 0)
$cnt = [int[]]($Count.Split(',') | ForEach-Object { [int]$_.Trim() })
$rs = if ($RowShift) { [int[]]($RowShift.Split(',') | ForEach-Object { [int]$_.Trim() }) } else { $null }
$sh = New-Object 'System.Collections.Generic.Dictionary[int,int[]]'
if ($Shift) { foreach ($p in $Shift.Split(',')) { $q = $p.Split(':'); $sh[[int]$q[0]] = [int[]]@([int]$q[1], [int]$q[2]) } }
$mode = @{ beam = 0; ground = 1; center = 2; ring = 3; nose = 4 }[$Align]
# (ojo: en PowerShell $W y $w son la misma variable; el tamaño de la hoja nueva va en $sheetW y $sheetH)
$cw = 0; $ch = 0; $sheetW = 0; $sheetH = 0; $info = ''
$o = [FramePack]::Run($px, $w, $h, $cnt, $mode, $Scale, $Pad, $MinGap, $Cols, $rs, $sh, $Clean, [ref]$cw, [ref]$ch, [ref]$sheetW, [ref]$sheetH, [ref]$info)
$b = [Windows.Media.Imaging.BitmapSource]::Create($sheetW, $sheetH, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $o, $sheetW * 4)
$enc = New-Object Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($b))
$dir = Split-Path -Parent $Out; if ($dir) { New-Item -ItemType Directory -Force $dir | Out-Null }
$full = if ([IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location) $Out }
$f = [IO.File]::Create($full); try { $enc.Save($f) } finally { $f.Close() }
"$Src -> $Out`: $info"
