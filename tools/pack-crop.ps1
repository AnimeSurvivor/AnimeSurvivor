# Anime Survivor — recorta una pieza suelta de una hoja de diseño (un proyectil de un Estallido, que viene dibujado entre
# los demás en el fotograma del estallido) y la deja sola en un PNG para el `art` de un ataque:
#   1. recorta el rectángulo -X -Y -W -H de la hoja (px de la hoja) y limpia el velo casi invisible (alfa < 12);
#   2. con -Rot, la gira esos grados (positivo: en el sentido de las agujas del reloj, en pantalla), para que mire a la
#      derecha, como piden los proyectiles que giran hacia donde van (rot);
#   3. la reduce -Scale (por defecto 0,5, como tools/pack-attack.ps1) y la recorta a lo que ocupa, con -Pad px de aire.
# Dice el tamaño y su punta (la columna maciza más a la derecha y su altura media: ax, ay de 0 a 1), que es el anclaje de
# un proyectil que golpea con la punta, y su centro.
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-crop.ps1 -Src assets\attacks\espadadeki\src\espadadeki.png -Out assets\attacks\espadadeki\proj.png -X 593 -Y 632 -W 119 -H 46
param(
  [Parameter(Mandatory = $true)][string]$Src, [Parameter(Mandatory = $true)][string]$Out,
  [Parameter(Mandatory = $true)][int]$X, [Parameter(Mandatory = $true)][int]$Y, [Parameter(Mandatory = $true)][int]$W, [Parameter(Mandatory = $true)][int]$H,
  [double]$Rot = 0, [double]$Scale = 0.5, [int]$Pad = 3
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase, System.Drawing
$fs = [IO.File]::OpenRead((Resolve-Path -LiteralPath $Src).Path)
try { $dec = [Windows.Media.Imaging.BitmapDecoder]::Create($fs, 'PreservePixelFormat', 'OnLoad') } finally { $fs.Close() }
$cv = New-Object Windows.Media.Imaging.FormatConvertedBitmap $dec.Frames[0], ([Windows.Media.PixelFormats]::Bgra32), $null, 0
$px = New-Object byte[] ($W * $H * 4); $cv.CopyPixels((New-Object Windows.Int32Rect $X, $Y, $W, $H), $px, $W * 4, 0)
for ($i = 3; $i -lt $px.Length; $i += 4) { if ($px[$i] -lt 12) { $px[$i] = 0; $px[$i - 1] = 0; $px[$i - 2] = 0; $px[$i - 3] = 0 } }
# a un Bitmap de GDI+ (ARGB sin premultiplicar, el mismo orden de bytes BGRA)
$bm = New-Object System.Drawing.Bitmap $W, $H, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$bd = $bm.LockBits((New-Object System.Drawing.Rectangle 0, 0, $W, $H), 'WriteOnly', $bm.PixelFormat)
[Runtime.InteropServices.Marshal]::Copy($px, 0, $bd.Scan0, $px.Length); $bm.UnlockBits($bd)
# girada y reducida en un lienzo que la contiene entera
$D = [int][Math]::Ceiling([Math]::Sqrt($W * $W + $H * $H) * $Scale) + 4
$dst = New-Object System.Drawing.Bitmap $D, $D, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($dst)
$g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.SmoothingMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
$g.TranslateTransform($D / 2, $D / 2); $g.RotateTransform($Rot); $g.ScaleTransform($Scale, $Scale)
$g.DrawImage($bm, -$W / 2, -$H / 2, $W, $H); $g.Dispose(); $bm.Dispose()
# lo que ocupa (alfa >= 8) y su punta (la columna con alfa >= 128 más a la derecha)
$bd = $dst.LockBits((New-Object System.Drawing.Rectangle 0, 0, $D, $D), 'ReadOnly', $dst.PixelFormat)
$q = New-Object byte[] ($D * $D * 4); [Runtime.InteropServices.Marshal]::Copy($bd.Scan0, $q, 0, $q.Length); $dst.UnlockBits($bd); $dst.Dispose()
$x0 = $D; $y0 = $D; $x1 = -1; $y1 = -1; $xr = -1
for ($yy = 0; $yy -lt $D; $yy++) { for ($xx = 0; $xx -lt $D; $xx++) { $a = $q[($yy * $D + $xx) * 4 + 3]
  if ($a -ge 8) { if ($xx -lt $x0) { $x0 = $xx }; if ($xx -gt $x1) { $x1 = $xx }; if ($yy -lt $y0) { $y0 = $yy }; if ($yy -gt $y1) { $y1 = $yy } }
  if ($a -ge 128 -and $xx -gt $xr) { $xr = $xx } } }
if ($x1 -lt 0) { throw "No hay nada en el recorte" }
$ys = 0; $yn = 0; for ($yy = 0; $yy -lt $D; $yy++) { for ($xx = [Math]::Max(0, $xr - 3); $xx -le $xr; $xx++) { if ($q[($yy * $D + $xx) * 4 + 3] -ge 128) { $ys += $yy; $yn++ } } }
$ow = $x1 - $x0 + 1 + 2 * $Pad; $oh = $y1 - $y0 + 1 + 2 * $Pad; $o = New-Object byte[] ($ow * $oh * 4)
for ($yy = $y0; $yy -le $y1; $yy++) { [Array]::Copy($q, ($yy * $D + $x0) * 4, $o, (($yy - $y0 + $Pad) * $ow + $Pad) * 4, ($x1 - $x0 + 1) * 4) }
$b = [Windows.Media.Imaging.BitmapSource]::Create($ow, $oh, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $o, $ow * 4)
$enc = New-Object Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($b))
$dir = Split-Path -Parent $Out; if ($dir) { New-Item -ItemType Directory -Force $dir | Out-Null }
$full = if ([IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location) $Out }
$f = [IO.File]::Create($full); try { $enc.Save($f) } finally { $f.Close() }
"{0}: {1} x {2} px; punta ax = {3:0.000}, ay = {4:0.000}" -f $Out, $ow, $oh, (($xr + 1 - $x0 + $Pad) / $ow), (($ys / [Math]::Max(1, $yn) + 0.5 - $y0 + $Pad) / $oh)
