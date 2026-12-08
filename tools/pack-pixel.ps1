# Una imagen de pixel art «dibujada» a gran tamaño (de ChatGPT, con fondo blanco: el cofre del mapa...) pasada a sus
# píxeles de verdad, para dibujarla en la partida con los píxeles nítidos (pixCell en js/sprites/fx.js).
#
# 1. Quita el fondo: lo transparente y el blanco (o casi) que lo toca o toca el borde de la imagen, hasta el contorno
#    oscuro del dibujo (lo blanco de dentro, como los brillos, se queda).
# 2. La reduce a su cuadrícula: cada -Per px de la imagen, un píxel; de cada celda, el color que más se repite en su
#    mitad central (así no se mezclan los bordes ni el ruido de la compresión), y opaca si la mayoría no es fondo.
#    Estas imágenes no tienen una cuadrícula exacta (cada «píxel» mide algo distinto), así que -Per es la medida media
#    de un píxel (la misma en los dos ejes, para no deformarla); la fase de la cuadrícula se busca sola, donde caen más
#    bordes.
# 3. La recorta a lo que ocupa el dibujo y la centra en una celda cuadrada (con -Margin px de aire), como un fotograma
#    de una tira de tools/pack-strip.ps1.
#
# Lee PNG, JPG y WebP (con el lector de imágenes de Windows). Escribe -Out y dice el tamaño del dibujo y dónde queda
# en la celda (para anclarlo en el juego). -Preview: además, una vista ampliada ×6 junto a -Out (…-vista.png).
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-pixel.ps1 -Src assets\pickups\src\cofre.webp -Out assets\pickups\cofre.png -Per 8.8
param([Parameter(Mandatory = $true)][string]$Src, [Parameter(Mandatory = $true)][string]$Out, [Parameter(Mandatory = $true)][double]$Per, [int]$Margin = 2, [switch]$Preview)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
public static class PackPixel {
  static bool White(byte[] p, int i) { if (p[i*4+3] < 128) return true; int b = p[i*4], g = p[i*4+1], r = p[i*4+2]; int mn = Math.Min(r, Math.Min(g, b)), mx = Math.Max(r, Math.Max(g, b)); return mn > 215 && mx - mn < 45; }
  // fondo: lo transparente, y lo blanco unido al borde de la imagen
  public static bool[] Bg(byte[] p, int w, int h) {
    var bg = new bool[w * h]; var q = new Queue<int>();
    for (int i = 0; i < w * h; i++) if (p[i*4+3] < 128) { bg[i] = true; q.Enqueue(i); }
    Action<int> seed = (i) => { if (!bg[i] && White(p, i)) { bg[i] = true; q.Enqueue(i); } };
    for (int x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
    while (q.Count > 0) {
      int i = q.Dequeue(), x = i % w, y = i / w;
      if (x > 0) seed(i - 1); if (x < w - 1) seed(i + 1); if (y > 0) seed(i - w); if (y < h - 1) seed(i + w);
    }
    return bg;
  }
  static double L(byte[] p, int i) { return 0.299 * p[i*4+2] + 0.587 * p[i*4+1] + 0.114 * p[i*4]; }
  // fase de la cuadrícula en un eje: donde caen más bordes (cambios fuertes de luz) cada per px
  public static double Phase(byte[] p, int w, int h, bool rows, double per) {
    int n = rows ? h : w; var e = new double[n];
    for (int y = 1; y < h; y++) for (int x = 1; x < w; x++) { int i = y * w + x, j = rows ? i - w : i - 1; double d = Math.Abs(L(p, i) - L(p, j)); if (d > 18) e[rows ? y : x] += d; }
    double best = -1, bf = 0;
    for (double ph = 0; ph < per; ph += 0.1) { double s = 0; int c = 0; for (double t = ph; t < n - 1; t += per) { int k = (int)Math.Round(t); if (k > 0 && k < n) { s += e[k]; c++; } } if (c > 0 && s / c > best) { best = s / c; bf = ph; } }
    return bf;
  }
  public static byte[] Down(byte[] p, bool[] bg, int w, int h, double per, double fx, double fy, out int ow, out int oh) {
    ow = (int)Math.Floor((w - fx) / per); oh = (int)Math.Floor((h - fy) / per);
    var o = new byte[ow * oh * 4];
    for (int cy = 0; cy < oh; cy++) for (int cx = 0; cx < ow; cx++) {
      double x0 = fx + cx * per, y0 = fy + cy * per; int tot = 0, fg = 0;
      for (int y = (int)Math.Ceiling(y0); y <= (int)Math.Floor(y0 + per - 0.001); y++) for (int x = (int)Math.Ceiling(x0); x <= (int)Math.Floor(x0 + per - 0.001); x++) { if (x >= w || y >= h) continue; tot++; if (!bg[y * w + x]) fg++; }
      if (tot == 0 || fg * 2 <= tot) continue;
      var bins = new Dictionary<int, int[]>();
      for (int y = (int)Math.Ceiling(y0 + per * 0.25); y <= (int)Math.Floor(y0 + per * 0.75); y++) for (int x = (int)Math.Ceiling(x0 + per * 0.25); x <= (int)Math.Floor(x0 + per * 0.75); x++) {
        if (x >= w || y >= h) continue; int i = y * w + x; if (bg[i]) continue;
        int k = ((p[i*4+2] >> 3) << 10) | ((p[i*4+1] >> 3) << 5) | (p[i*4] >> 3);
        int[] a; if (!bins.TryGetValue(k, out a)) { a = new int[4]; bins[k] = a; }
        a[0]++; a[1] += p[i*4+2]; a[2] += p[i*4+1]; a[3] += p[i*4];
      }
      if (bins.Count == 0) continue;
      int[] m = null; foreach (var a in bins.Values) if (m == null || a[0] > m[0]) m = a;
      int oi = (cy * ow + cx) * 4; o[oi] = (byte)(m[3] / m[0]); o[oi+1] = (byte)(m[2] / m[0]); o[oi+2] = (byte)(m[1] / m[0]); o[oi+3] = 255;
    }
    return o;
  }
}
'@
function Save-Png($bytes, $ww, $hh, $path) {
  $b = [Windows.Media.Imaging.BitmapSource]::Create($ww, $hh, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $bytes, $ww * 4)
  $enc = New-Object Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($b))
  $f = [IO.File]::Create($path); try { $enc.Save($f) } finally { $f.Close() }
}
$full = (Resolve-Path -LiteralPath $Src).Path
$fs = [IO.File]::OpenRead($full); try { $dec = [Windows.Media.Imaging.BitmapDecoder]::Create($fs, 'PreservePixelFormat', 'OnLoad') } finally { $fs.Close() }
$bmp = New-Object Windows.Media.Imaging.FormatConvertedBitmap $dec.Frames[0], ([Windows.Media.PixelFormats]::Bgra32), $null, 0
$w = $bmp.PixelWidth; $h = $bmp.PixelHeight; $p = New-Object byte[] ($w * $h * 4); $bmp.CopyPixels($p, $w * 4, 0)
$bg = [PackPixel]::Bg($p, $w, $h)
$fx = [PackPixel]::Phase($p, $w, $h, $false, $Per); $fy = [PackPixel]::Phase($p, $w, $h, $true, $Per)
$ow = 0; $oh = 0; $o = [PackPixel]::Down($p, $bg, $w, $h, $Per, $fx, $fy, [ref]$ow, [ref]$oh)
# lo que ocupa el dibujo
$x0 = $ow; $y0 = $oh; $x1 = -1; $y1 = -1
for ($y = 0; $y -lt $oh; $y++) { for ($x = 0; $x -lt $ow; $x++) { if ($o[($y * $ow + $x) * 4 + 3]) { if ($x -lt $x0) { $x0 = $x }; if ($x -gt $x1) { $x1 = $x }; if ($y -lt $y0) { $y0 = $y }; if ($y -gt $y1) { $y1 = $y } } } }
if ($x1 -lt 0) { throw "No queda nada del dibujo: ¿el fondo no es blanco?" }
$bw = $x1 - $x0 + 1; $bh = $y1 - $y0 + 1; $cell = [Math]::Max($bw, $bh) + 2 * $Margin
$ox = [int][Math]::Floor(($cell - $bw) / 2); $oy = [int][Math]::Floor(($cell - $bh) / 2)
$c = New-Object byte[] ($cell * $cell * 4)
for ($y = 0; $y -lt $bh; $y++) { [Array]::Copy($o, (($y0 + $y) * $ow + $x0) * 4, $c, (($oy + $y) * $cell + $ox) * 4, $bw * 4) }
$dir = Split-Path -Parent $Out; if ($dir) { New-Item -ItemType Directory -Force $dir | Out-Null }
$outFull = if ([IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location) $Out }
Save-Png $c $cell $cell $outFull
if ($Preview) {
  $s = 6; $pv = New-Object byte[] ($cell * $s * $cell * $s * 4)
  for ($y = 0; $y -lt $cell * $s; $y++) { for ($x = 0; $x -lt $cell * $s; $x++) {
    $si = ([int][Math]::Floor($y / $s) * $cell + [int][Math]::Floor($x / $s)) * 4; $di = ($y * $cell * $s + $x) * 4
    if ($c[$si + 3]) { $pv[$di] = $c[$si]; $pv[$di + 1] = $c[$si + 1]; $pv[$di + 2] = $c[$si + 2] } else { $g = if ((([Math]::Floor($x / 12) + [Math]::Floor($y / 12)) % 2) -eq 0) { 200 } else { 160 }; $pv[$di] = $g; $pv[$di + 1] = $g; $pv[$di + 2] = $g }
    $pv[$di + 3] = 255 } }
  Save-Png $pv ($cell * $s) ($cell * $s) ($outFull -replace '\.png$', '-vista.png')
}
"{0}: {1}x{2} px de imagen, un píxel cada {3} px -> dibujo de {4}x{5}, en una celda de {6}x{6} (de x {7} a {8}, de y {9} a {10})" -f $Out, $w, $h, $Per, $bw, $bh, $cell, $ox, ($ox + $bw - 1), $oy, ($oy + $bh - 1)
