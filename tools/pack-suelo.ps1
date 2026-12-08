# Texturas de los charcos (agua, lava y electricidad) sacadas de sus referencias (assets/terrain/src/suelo/agua.webp,
# lava.webp y electricidad.webp, del 02-12-2026), para pintarlas tal cual en el suelo de los mapas (js/terrain.js).
#
# Cada referencia es pixel art dibujado a gran tamaño (unos 8 px de la imagen por píxel en el agua y la electricidad y
# 6,5 en la lava), sin una cuadrícula exacta:
# 1. Se reduce a sus píxeles de verdad: cada celda (cell px de la imagen), un píxel, de la mediana de los colores de su
#    mitad central (en los bordes de la celda se mezclan los vecinos).
# 2. Se queda con sus k colores (k-medias, empezando por los más repetidos): así vuelve a ser pixel art limpio, sin los
#    tonos intermedios de la compresión. Se ordenan del más oscuro al más claro.
# Solo se reduce la parte que se repite (w × h píxeles desde la esquina: la electricidad es su imagen repetida 2 × 2,
# 768 × 512 px; el agua se repite cada 832 × 512 px); la lava no se repite exactamente, pero casi no se nota: se usa
# entera.
# La referencia del césped y sus desniveles (cesped.webp) no se procesa: su dibujo (matas, flores, la franja de hierba del
# borde, la pared de bloques de tierra y su sombra) se pinta por código con sus mismos colores (js/suelo.js).
#
# Escribe js/data/suelo.js. -Preview <carpeta>: cada textura repetida 2 × 2 y ampliada × 4.
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-suelo.ps1
param([string]$Preview)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$root = Split-Path $PSScriptRoot -Parent

# nombre = @{ src = imagen en assets/terrain/src/suelo/; cell = px de la imagen por píxel; w, h = píxeles de la textura; k = colores }
$TEX = [ordered]@{
  agua = @{ src = 'agua.webp'; cell = 8; w = 104; h = 64; k = 8 }
  lava = @{ src = 'lava.webp'; cell = 1254 / 193; w = 193; h = 193; k = 10 }
  elec = @{ src = 'electricidad.webp'; cell = 8; w = 96; h = 64; k = 9 }
}

Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
public static class PackSuelo {
  // mediana de cada celda (cw px de lado, desde la esquina), sin el cuarto de cada borde
  public static byte[] Down(byte[] px, int w, int h, double cw, int nx, int ny) {
    var o = new byte[nx * ny * 3]; var lr = new List<int>(); var lg = new List<int>(); var lb = new List<int>();
    for (int j = 0; j < ny; j++) for (int i = 0; i < nx; i++) {
      lr.Clear(); lg.Clear(); lb.Clear();
      int xa = (int)Math.Ceiling(i * cw + cw * 0.25), xb = (int)Math.Floor((i + 1) * cw - cw * 0.25), ya = (int)Math.Ceiling(j * cw + cw * 0.25), yb = (int)Math.Floor((j + 1) * cw - cw * 0.25);
      for (int y = ya; y <= yb; y++) for (int x = xa; x <= xb; x++) { int a = ((y % h) * w + (x % w)) * 3; lb.Add(px[a]); lg.Add(px[a + 1]); lr.Add(px[a + 2]); }
      lr.Sort(); lg.Sort(); lb.Sort(); int m = lr.Count / 2, c = (j * nx + i) * 3;
      o[c] = (byte)lb[m]; o[c + 1] = (byte)lg[m]; o[c + 2] = (byte)lr[m];
    }
    return o;
  }
  // k colores (k-medias; los de partida, los más repetidos que no se parezcan entre sí): devuelve los colores (0xrrggbb)
  // ordenados del más oscuro al más claro y, detrás, el color de cada píxel
  public static int[] Quant(byte[] px, int n, int k) {
    var cnt = new Dictionary<int, int>();
    for (int i = 0; i < n; i++) { int a = i * 3; int key = ((px[a + 2] >> 3) << 10) | ((px[a + 1] >> 3) << 5) | (px[a] >> 3); int c; cnt.TryGetValue(key, out c); cnt[key] = c + 1; }
    var keys = new List<KeyValuePair<int, int>>(cnt); keys.Sort((p, q) => q.Value.CompareTo(p.Value));
    var cr = new double[k]; var cg = new double[k]; var cb = new double[k]; int got = 0;
    foreach (var kv in keys) { if (got >= k) break; double r = ((kv.Key >> 10) & 31) * 8 + 4, g = ((kv.Key >> 5) & 31) * 8 + 4, b = (kv.Key & 31) * 8 + 4; bool far = true;
      for (int q = 0; q < got; q++) if (Math.Abs(cr[q] - r) + Math.Abs(cg[q] - g) + Math.Abs(cb[q] - b) < 24) { far = false; break; }
      if (far) { cr[got] = r; cg[got] = g; cb[got] = b; got++; } }
    k = got; var lab = new int[n];
    for (int it = 0; it < 12; it++) {
      var sr = new double[k]; var sg = new double[k]; var sb = new double[k]; var sn = new int[k];
      for (int i = 0; i < n; i++) { int a = i * 3; double best = 1e9; int bi = 0; for (int q = 0; q < k; q++) { double dr = px[a + 2] - cr[q], dg = px[a + 1] - cg[q], db = px[a] - cb[q], d = dr * dr + dg * dg + db * db; if (d < best) { best = d; bi = q; } } lab[i] = bi; sr[bi] += px[a + 2]; sg[bi] += px[a + 1]; sb[bi] += px[a]; sn[bi]++; }
      for (int q = 0; q < k; q++) if (sn[q] > 0) { cr[q] = sr[q] / sn[q]; cg[q] = sg[q] / sn[q]; cb[q] = sb[q] / sn[q]; }
    }
    var ord = new int[k]; for (int q = 0; q < k; q++) ord[q] = q;
    Array.Sort(ord, (p, q) => (cr[p] * 0.3 + cg[p] * 0.59 + cb[p] * 0.11).CompareTo(cr[q] * 0.3 + cg[q] * 0.59 + cb[q] * 0.11));
    var pos = new int[k]; for (int q = 0; q < k; q++) pos[ord[q]] = q;
    var res = new int[k + n];
    for (int q = 0; q < k; q++) { int o = ord[q]; res[q] = ((int)Math.Round(cr[o]) << 16) | ((int)Math.Round(cg[o]) << 8) | (int)Math.Round(cb[o]); }
    for (int i = 0; i < n; i++) res[k + i] = pos[lab[i]];
    return res;
  }
}
'@

$out = New-Object System.Text.StringBuilder
[void]$out.AppendLine('/* Anime Survivor - texturas de los charcos (agua, lava y electricidad), en pixel art. Generado por tools/pack-suelo.ps1')
[void]$out.AppendLine('   desde assets/terrain/src/suelo/: no editar a mano. Por textura: w, h (pixeles; cada uno, 1 px del juego), pal (sus')
[void]$out.AppendLine('   colores, del mas oscuro al mas claro) y d (una fila por linea: cada letra, a = 0, su color en pal). El agua y la')
[void]$out.AppendLine('   electricidad se repiten sin costuras; la lava, casi. */')
[void]$out.AppendLine('window.SS = window.SS || {};')
[void]$out.AppendLine('SS.SUELO_TEX = {')
foreach ($name in $TEX.Keys) {
  $t = $TEX[$name]
  $fs = [IO.File]::OpenRead((Join-Path $root "assets\terrain\src\suelo\$($t.src)"))
  $f = [System.Windows.Media.Imaging.BitmapDecoder]::Create($fs, 'PreservePixelFormat', 'OnLoad').Frames[0]; $fs.Close()
  $f = New-Object System.Windows.Media.Imaging.FormatConvertedBitmap($f, [System.Windows.Media.PixelFormats]::Bgr24, $null, 0)
  $w = $f.PixelWidth; $h = $f.PixelHeight; $px = New-Object byte[] ($w * $h * 3); $f.CopyPixels($px, $w * 3, 0)
  $d = [PackSuelo]::Down($px, $w, $h, [double]$t.cell, $t.w, $t.h)
  $n = $t.w * $t.h; $q = [PackSuelo]::Quant($d, $n, $t.k); $k = $q.Length - $n
  $pal = (0..($k - 1) | ForEach-Object { "'#{0:x6}'" -f $q[$_] }) -join ', '
  [void]$out.AppendLine("  ${name}: { w: $($t.w), h: $($t.h), pal: [$pal], d: [")
  for ($y = 0; $y -lt $t.h; $y++) {
    $row = New-Object char[] $t.w
    for ($x = 0; $x -lt $t.w; $x++) { $row[$x] = [char](97 + $q[$k + $y * $t.w + $x]) }
    [void]$out.AppendLine("    '" + (New-Object string (, $row)) + "',")
  }
  [void]$out.AppendLine("  ].join('') },")
  "$name : $($t.w) x $($t.h), $k colores"
  if ($Preview) {
    $Z = 4; $ow = $t.w * $Z * 2; $oh = $t.h * $Z * 2; $big = New-Object byte[] ($ow * $oh * 3)
    for ($y = 0; $y -lt $oh; $y++) { for ($x = 0; $x -lt $ow; $x++) { $c = $q[$q[$k + ([Math]::Floor($y / $Z) % $t.h) * $t.w + ([Math]::Floor($x / $Z) % $t.w)]]; $b = ($y * $ow + $x) * 3; $big[$b] = $c -band 255; $big[$b + 1] = ($c -shr 8) -band 255; $big[$b + 2] = ($c -shr 16) -band 255 } }
    $im = [System.Windows.Media.Imaging.BitmapSource]::Create($ow, $oh, 96, 96, [System.Windows.Media.PixelFormats]::Bgr24, $null, $big, $ow * 3)
    $enc = New-Object System.Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($im))
    $pf = [IO.File]::Create((Join-Path $Preview "suelo-$name.png")); $enc.Save($pf); $pf.Close()
  }
}
[void]$out.AppendLine('};')
[IO.File]::WriteAllText((Join-Path $root 'js\data\suelo.js'), $out.ToString(), (New-Object System.Text.UTF8Encoding $false))
'js/data/suelo.js escrito'
