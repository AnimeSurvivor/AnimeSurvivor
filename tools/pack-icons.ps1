# Anime Survivor — iconos de la interfaz a partir de ilustraciones grandes
#
# Lee cada imagen de assets/ui/src/<grupo>/ (webp o png, fondo transparente, una figura) y escribe
# assets/ui/<grupo>/<nombre>.png: la figura recortada, centrada en un cuadrado de $SIZE px y reducida con un
# promedio por área (sin perder los bordes ni oscurecerlos). El alfa que deja la compresión se limpia: casi
# transparente → transparente, casi opaco → opaco.
# Igual con los iconos de las habilidades pasivas: la imagen de assets/passives/<id>/src/ → assets/passives/<id>/icono.png
# (su `icon` en js/data/jutsus.js), y con la flecha del borde de la pantalla que señala la grieta:
# assets/fx/src/flecha-borde.png → assets/fx/flecha-borde.png (EDGE en js/sprites/fx.js).
# $HALO: los dibujos que traen alrededor un brillo o una sombra semitransparente (los del 07-12-2026, en pixel art con
# un resplandor): se quedan solo con lo opaco (alfa ≥ $HALO_CUT), todo opaco, sin el resplandor.
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-icons.ps1
#   powershell -ExecutionPolicy Bypass -File tools\pack-icons.ps1 -Only i_lock,i_gear   (solo esos)
param([int]$SIZE = 128, [int]$PAD = 4, [string[]]$Only)
# (con -File, «-Only a,b» llega como un solo texto)
if ($Only) { $Only = @($Only | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ }) }
$HALO_CUT = 224
$HALO = @('i_lock', 'i_gear', 'i_dice', 'i_vital', 'i_ninja', 'i_mission', 'i_access', 'i_info', 'i_sound', 'i_pad', 'i_screen', 'i_scroll', 'i_bolt', 'i_album', 'i_segundo', 'i_objeto', 'i_objsellos', 'i_tecnicas', 'i_dominio', 'i_nexo', 'flecha-borde')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
using System;
public static class IconPack {
  // px: Bgra32 (sin premultiplicar). Devuelve un cuadrado S×S con la figura centrada y pad px de margen.
  // cut > 0: sin resplandor (alfa < cut → transparente; lo demás, opaco)
  public static byte[] Fit(byte[] px, int w, int h, int S, int pad, int cut) {
    // limpia el alfa de la compresión
    if (cut > 0) { for (int i = 3; i < px.Length; i += 4) px[i] = (byte)(px[i] < cut ? 0 : 255); }
    else for (int i = 3; i < px.Length; i += 4) { if (px[i] < 16) px[i] = 0; else if (px[i] >= 240) px[i] = 255; }
    int x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) throw new Exception("imagen vacía");
    int bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    double s = (double)(S - 2 * pad) / Math.Max(bw, bh);       // px de salida por px de origen
    double ox = (S - bw * s) / 2.0, oy = (S - bh * s) / 2.0;   // esquina de la figura en la salida
    var o = new byte[S * S * 4];
    for (int dy = 0; dy < S; dy++) for (int dx = 0; dx < S; dx++) {
      double sx0 = x0 + (dx - ox) / s, sx1 = x0 + (dx + 1 - ox) / s, sy0 = y0 + (dy - oy) / s, sy1 = y0 + (dy + 1 - oy) / s;
      double area = (sx1 - sx0) * (sy1 - sy0), ab = 0, ag = 0, ar = 0, aa = 0;
      int ix0 = Math.Max(x0, (int)Math.Floor(sx0)), ix1 = Math.Min(x1, (int)Math.Ceiling(sx1) - 1);
      int iy0 = Math.Max(y0, (int)Math.Floor(sy0)), iy1 = Math.Min(y1, (int)Math.Ceiling(sy1) - 1);
      for (int y = iy0; y <= iy1; y++) {
        double fy = Math.Min(y + 1, sy1) - Math.Max(y, sy0); if (fy <= 0) continue;
        for (int x = ix0; x <= ix1; x++) {
          double fx = Math.Min(x + 1, sx1) - Math.Max(x, sx0); if (fx <= 0) continue;
          int i = (y * w + x) * 4; double a = px[i + 3] / 255.0 * fx * fy;   // promedio premultiplicado
          ab += px[i] * a; ag += px[i + 1] * a; ar += px[i + 2] * a; aa += a;
        }
      }
      int j = (dy * S + dx) * 4;
      if (aa <= 0) continue;
      double al = aa / area;
      o[j] = (byte)Math.Round(ab / aa); o[j + 1] = (byte)Math.Round(ag / aa); o[j + 2] = (byte)Math.Round(ar / aa);
      o[j + 3] = (byte)Math.Max(0, Math.Min(255, Math.Round(al * 255)));
    }
    return o;
  }
}
'@

$root = Split-Path $PSScriptRoot -Parent
# la imagen $file → un icono de $SIZE px en $dst; devuelve su tamaño de origen
function Pack($file, $dst) {
  $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]::new($file), [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
  $src = [System.Windows.Media.Imaging.FormatConvertedBitmap]::new($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
  $w = $src.PixelWidth; $h = $src.PixelHeight
  $px = [byte[]]::new($w * $h * 4); $src.CopyPixels($px, $w * 4, 0)
  $cut = if ($HALO -contains [System.IO.Path]::GetFileNameWithoutExtension($file)) { $HALO_CUT } else { 0 }
  $o = [IconPack]::Fit($px, $w, $h, $SIZE, $PAD, $cut)
  $bmp = [System.Windows.Media.Imaging.BitmapSource]::Create($SIZE, $SIZE, 96, 96, [System.Windows.Media.PixelFormats]::Bgra32, $null, $o, $SIZE * 4)
  $enc = [System.Windows.Media.Imaging.PngBitmapEncoder]::new(); $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bmp))
  $fs = [System.IO.File]::Create($dst); try { $enc.Save($fs) } finally { $fs.Close() }
  return "${w}x${h}"
}
$isImg = { $_.Extension -match '^\.(webp|png)$' -and $_.Name -notlike '_*' -and (-not $Only -or $Only -contains $_.BaseName) }

$srcRoot = Join-Path $root 'assets\ui\src'
foreach ($grp in Get-ChildItem $srcRoot -Directory) {
  $out = Join-Path $root ('assets\ui\' + $grp.Name)
  New-Item -ItemType Directory -Force $out | Out-Null
  foreach ($f in Get-ChildItem $grp.FullName -File | Where-Object $isImg) {
    $sz = Pack $f.FullName (Join-Path $out ($f.BaseName + '.png'))
    '{0}/{1}: {2} -> {3}' -f $grp.Name, $f.Name, $sz, ('assets/ui/' + $grp.Name + '/' + $f.BaseName + '.png')
  }
}

# habilidades pasivas: la (primera) imagen de assets/passives/<id>/src/ → assets/passives/<id>/icono.png
$pasRoot = Join-Path $root 'assets\passives'
if (Test-Path $pasRoot) {
  foreach ($dir in Get-ChildItem $pasRoot -Directory) {
    $s = Join-Path $dir.FullName 'src'; if (-not (Test-Path $s)) { continue }
    if ($Only -and $Only -notcontains $dir.Name) { continue }
    $f = Get-ChildItem $s -File | Where-Object { $_.Extension -match '^\.(webp|png)$' -and $_.Name -notlike '_*' } | Select-Object -First 1; if (-not $f) { continue }
    $sz = Pack $f.FullName (Join-Path $dir.FullName 'icono.png')
    'passives/{0}/src/{1}: {2} -> assets/passives/{0}/icono.png' -f $dir.Name, $f.Name, $sz
  }
}

# la flecha del borde de la pantalla que señala la grieta (07-12-2026, diseño del usuario)
$f = Join-Path $root 'assets\fx\src\flecha-borde.png'
if ((Test-Path $f) -and (-not $Only -or $Only -contains 'flecha-borde')) {
  $sz = Pack $f (Join-Path $root 'assets\fx\flecha-borde.png')
  'fx/src/flecha-borde.png: {0} -> assets/fx/flecha-borde.png' -f $sz
}
