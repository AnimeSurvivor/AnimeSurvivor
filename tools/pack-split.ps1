# Anime Survivor — parte una fila de una hoja ya empaquetada (tools/pack-attack.ps1) en dos tiras de cols × 1, por una
# elipse en el suelo: lo que hay dentro de la elipse o por debajo de su centro (un círculo mágico, la marca del suelo)
# y lo de encima (lo que está en el aire y cae: unas espadas, un halo). Para los diseños de Meteoritos dibujados enteros
# en su sitio, con el círculo del suelo y lo que cae en el mismo fotograma: lo de arriba va a `sky`/`fall` (cae desde el
# cielo) y el círculo, a `mark` (se queda en el suelo); al caer, las dos mitades vuelven a formar el fotograma tal cual.
#   -Ellipse 'cx,cy,a,b': centro y semiejes de la elipse, de 0 a 1 en la celda (a, del ancho; b, del alto);
#   -Grow: px de margen alrededor de la elipse (el borde suave del círculo se queda con él).
# O, en vez de la elipse, -Rect 'x0,y0,x1,y1' (de 0 a 1 en la celda) y -Frames '3' (los fotogramas de la fila a los que
# se aplica; los demás van enteros a -Bottom): lo que hay dentro del rectángulo va a -Top y el resto a -Bottom. Para
# sacar una pieza suelta que cae (el meteorito del Moko Meteoro) del fotograma donde está con el suelo.
# Las dos tiras tienen las mismas celdas que la hoja, así que el mismo anclaje (ax, ay) vale para las dos.
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-split.ps1 -Src assets\attacks\espadasdeluz\meteor.png -Row 1 -Ellipse '0.5,0.795,0.347,0.095' -Top assets\attacks\espadasdeluz\sky.png -Bottom assets\attacks\espadasdeluz\mark.png
param(
  [Parameter(Mandatory = $true)][string]$Src, [Parameter(Mandatory = $true)][string]$Top, [Parameter(Mandatory = $true)][string]$Bottom,
  [string]$Ellipse = '', [string]$Rect = '', [string]$Frames = '', [int]$Cols = 5, [int]$Rows = 2, [int]$Row = 1, [double]$Grow = 2
)
if (-not $Ellipse -and -not $Rect) { throw 'Falta -Ellipse o -Rect' }
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$fs = [IO.File]::OpenRead((Resolve-Path -LiteralPath $Src).Path)
try { $dec = [Windows.Media.Imaging.BitmapDecoder]::Create($fs, 'PreservePixelFormat', 'OnLoad') } finally { $fs.Close() }
$cv = New-Object Windows.Media.Imaging.FormatConvertedBitmap $dec.Frames[0], ([Windows.Media.PixelFormats]::Bgra32), $null, 0
$W = $cv.PixelWidth; $H = $cv.PixelHeight; $cw = [int]($W / $Cols); $ch = [int]($H / $Rows)
if ($cw * $Cols -ne $W -or $ch * $Rows -ne $H) { throw "La hoja ($W x $H) no se divide en $Cols x $Rows celdas iguales" }
$px = New-Object byte[] ($W * $ch * 4); $cv.CopyPixels((New-Object Windows.Int32Rect 0, (($Row - 1) * $ch), $W, $ch), $px, $W * 4, 0)
$num = { param($s) $s.Split(',') | ForEach-Object { [double]::Parse($_.Trim(), [Globalization.CultureInfo]::InvariantCulture) } }
if ($Ellipse) { $e = & $num $Ellipse; $ex = $e[0] * $cw; $ey = $e[1] * $ch; $ea = $e[2] * $cw + $Grow; $eb = $e[3] * $ch + $Grow }
if ($Rect) { $q = & $num $Rect; $rx0 = $q[0] * $cw; $ry0 = $q[1] * $ch; $rx1 = $q[2] * $cw; $ry1 = $q[3] * $ch }
$only = if ($Frames) { [int[]]($Frames.Split(',') | ForEach-Object { [int]$_.Trim() }) } else { $null }
$up = New-Object byte[] $px.Length; $dn = New-Object byte[] $px.Length; $nu = 0; $nd = 0
for ($y = 0; $y -lt $ch; $y++) { for ($x = 0; $x -lt $W; $x++) {
  $i = ($y * $W + $x) * 4; if ($px[$i + 3] -eq 0) { continue }
  $fx = $x % $cw; $fr = [Math]::Floor($x / $cw) + 1
  if ($only -and $only -notcontains $fr) { $toTop = $false }
  elseif ($Rect) { $toTop = $fx -ge $rx0 -and $fx -lt $rx1 -and $y -ge $ry0 -and $y -lt $ry1 }
  else { $dx = ($fx - $ex) / $ea; $dy = ($y - $ey) / $eb; $toTop = -not ($y -ge $ey -or ($dx * $dx + $dy * $dy) -le 1) }
  if ($toTop) { [Array]::Copy($px, $i, $up, $i, 4); $nu++ } else { [Array]::Copy($px, $i, $dn, $i, 4); $nd++ }
} }
function Save-Strip($bytes, $out) {
  $b = [Windows.Media.Imaging.BitmapSource]::Create($W, $ch, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $bytes, $W * 4)
  $enc = New-Object Windows.Media.Imaging.PngBitmapEncoder; $enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($b))
  $dir = Split-Path -Parent $out; if ($dir) { New-Item -ItemType Directory -Force $dir | Out-Null }
  $full = if ([IO.Path]::IsPathRooted($out)) { $out } else { Join-Path (Get-Location) $out }
  $f = [IO.File]::Create($full); try { $enc.Save($f) } finally { $f.Close() }
}
Save-Strip $up $Top; Save-Strip $dn $Bottom
"{0}, fila {1} ({2} x 1 celdas de {3} x {4} px): encima (o en el rectángulo) -> {5} ({6} px), el resto -> {7} ({8} px)" -f $Src, $Row, $Cols, $cw, $ch, $Top, $nu, $Bottom, $nd
