# Prepara las imagenes de la Tienda (desde el 01-12-2026) a partir de los dibujos originales del usuario, que estan en
# <Escritorio>\ANIME SURVIVOR\INVOCACION\ANIMACION CAJAS\ (con tildes: se buscan con comodines, asi el script no depende
# de la codificacion con que lo lea PowerShell):
#   Cajas\<anime>\Caja <categoria> <anime>.png   (24: 6 animes x comun, rara, legendaria y unica)
#   Llaves\Llave <...>.png                       (4: normal de esmeralda, magica azul de cristal = rara, legendaria de
#                                                 trebol dorado y unica de energia carmesi)
# Cada dibujo se recorta a lo que se ve (alfa > 8) y se reduce con suavizado de calidad:
#   assets/tienda/cajas/<anime>-<categoria>.png   lado mayor BoxMax px (la de la animacion de apertura)
#   assets/tienda/cajas/mini/<anime>-<cat>.png     lado mayor MiniMax px (la de las tarjetas de la Tienda)
#   assets/tienda/llaves/<llave>.png               lado mayor KeyMax px
#   assets/tienda/llaves/<llave>-icono.png         icono cuadrado de 128 px (para SS.Icons: k_<llave>)
#   assets/ui/menu/shop.png                        icono del menu principal (la caja legendaria de Naruto, 128 px)
# Uso:  powershell -NoProfile -ExecutionPolicy Bypass -File tools\pack-tienda.ps1
param(
  [string]$Src = '',
  [int]$BoxMax = 480,
  [int]$MiniMax = 240,
  [int]$KeyMax = 360
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
if (-not $Src) {
  $inv = Get-ChildItem -Directory (Join-Path $root '..') | Where-Object { $_.Name -like 'INVOCACI*' } | Select-Object -First 1
  if (-not $inv) { throw 'No encuentro la carpeta INVOCACION junto al proyecto' }
  $cj = Get-ChildItem -Directory $inv.FullName | Where-Object { $_.Name -like 'ANIMACI* CAJAS' } | Select-Object -First 1
  if (-not $cj) { throw 'No encuentro ANIMACION CAJAS' }
  $Src = $cj.FullName
}
$outBox = Join-Path $root 'assets\tienda\cajas'; $outMini = Join-Path $outBox 'mini'; $outKey = Join-Path $root 'assets\tienda\llaves'
New-Item -ItemType Directory -Force $outBox, $outMini, $outKey | Out-Null

# recuadro de lo que se ve (alfa > 8), leyendo los bytes de una vez
function Get-AlphaBox([System.Drawing.Bitmap]$bmp) {
  $r = New-Object System.Drawing.Rectangle 0, 0, $bmp.Width, $bmp.Height
  $d = $bmp.LockBits($r, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $n = $d.Stride * $bmp.Height; $buf = New-Object byte[] $n
  [System.Runtime.InteropServices.Marshal]::Copy($d.Scan0, $buf, 0, $n); $bmp.UnlockBits($d)
  $x0 = $bmp.Width; $y0 = $bmp.Height; $x1 = -1; $y1 = -1; $st = $d.Stride
  for ($y = 0; $y -lt $bmp.Height; $y++) {
    $row = $y * $st
    for ($x = 0; $x -lt $bmp.Width; $x++) {
      if ($buf[$row + $x * 4 + 3] -gt 8) { if ($x -lt $x0) { $x0 = $x }; if ($x -gt $x1) { $x1 = $x }; if ($y -lt $y0) { $y0 = $y }; $y1 = $y }
    }
  }
  if ($x1 -lt 0) { return New-Object System.Drawing.Rectangle 0, 0, $bmp.Width, $bmp.Height }
  return New-Object System.Drawing.Rectangle $x0, $y0, ($x1 - $x0 + 1), ($y1 - $y0 + 1)
}
# dibuja el recorte rc de src en un lienzo de cw x ch, centrado y escalado a s
function Save-Fit([System.Drawing.Bitmap]$src, [System.Drawing.Rectangle]$rc, [int]$cw, [int]$ch, [double]$s, [string]$out) {
  $bmp = New-Object System.Drawing.Bitmap $cw, $ch, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $w = $rc.Width * $s; $h = $rc.Height * $s
  $dst = New-Object System.Drawing.RectangleF ([single](($cw - $w) / 2)), ([single](($ch - $h) / 2)), ([single]$w), ([single]$h)
  $ia = New-Object System.Drawing.Imaging.ImageAttributes; $ia.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
  $g.DrawImage($src, [System.Drawing.Rectangle]::Round($dst), $rc.X, $rc.Y, $rc.Width, $rc.Height, [System.Drawing.GraphicsUnit]::Pixel, $ia)
  $g.Dispose(); $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}
function Pack([string]$file, [string]$out, [int]$max) {
  $src = New-Object System.Drawing.Bitmap $file
  $rc = Get-AlphaBox $src
  $s = [math]::Min(1.0, $max / [math]::Max($rc.Width, $rc.Height))
  $cw = [int][math]::Ceiling($rc.Width * $s); $ch = [int][math]::Ceiling($rc.Height * $s)
  Save-Fit $src $rc $cw $ch $s $out
  $src.Dispose()
  '{0,-34} {1,4}x{2,-4} {3,5} KB' -f (Split-Path $out -Leaf), $cw, $ch, [math]::Round((Get-Item $out).Length / 1KB)
}
function Icon([string]$file, [string]$out, [int]$size, [double]$fill) {
  $src = New-Object System.Drawing.Bitmap $file
  $rc = Get-AlphaBox $src
  $s = ($size * $fill) / [math]::Max($rc.Width, $rc.Height)
  Save-Fit $src $rc $size $size $s $out
  $src.Dispose()
  '{0,-34} {1,4}x{1,-4} {2,5} KB' -f (Split-Path $out -Leaf), $size, [math]::Round((Get-Item $out).Length / 1KB)
}

# ---- cajas ----
$ANIMES = [ordered]@{ 'Naruto' = 'naruto'; 'One Piece' = 'onepiece'; 'Dragon Ball' = 'dragonball'; 'Jujutsu Kaisen' = 'jjk'; 'Black Clover' = 'blackclover'; 'Hunter x Hunter' = 'hxh' }
$CATS = [ordered]@{ 'comun' = 'Caja com*n *'; 'rara' = 'Caja rara *'; 'legendaria' = 'Caja legendaria *'; 'unica' = 'Caja *nica *' }
foreach ($a in $ANIMES.Keys) {
  $dir = Join-Path $Src ('Cajas\' + $a)
  foreach ($c in $CATS.Keys) {
    $f = Get-ChildItem $dir -Filter *.png | Where-Object { $_.Name -like $CATS[$c] } | Select-Object -First 1
    if (-not $f) { Write-Warning "Falta la caja $c de $a"; continue }
    Pack $f.FullName (Join-Path $outBox ($ANIMES[$a] + '-' + $c + '.png')) $BoxMax
    Pack $f.FullName (Join-Path $outMini ($ANIMES[$a] + '-' + $c + '.png')) $MiniMax
  }
}
# ---- llaves ----
$KEYS = [ordered]@{ 'normal' = 'Llave normal*'; 'rara' = 'Llave m*gica azul*'; 'legendaria' = 'Llave legendaria*'; 'unica' = 'Llave *nica*' }
foreach ($k in $KEYS.Keys) {
  $f = Get-ChildItem (Join-Path $Src 'Llaves') -Filter *.png | Where-Object { $_.Name -like $KEYS[$k] } | Select-Object -First 1
  if (-not $f) { Write-Warning "Falta la llave $k"; continue }
  Pack $f.FullName (Join-Path $outKey ($k + '.png')) $KeyMax
  Icon $f.FullName (Join-Path $outKey ($k + '-icono.png')) 128 0.98
}
# ---- icono del menu: la caja legendaria de Naruto ----
$f = Get-ChildItem (Join-Path $Src 'Cajas\Naruto') -Filter *.png | Where-Object { $_.Name -like 'Caja legendaria *' } | Select-Object -First 1
if ($f) { Icon $f.FullName (Join-Path $root 'assets\ui\menu\shop.png') 128 0.94 }
