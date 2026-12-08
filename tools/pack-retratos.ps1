# Anime Survivor - retratos de los personajes (assets/portraits/<id>.png, 288 x 288), todos con el mismo encuadre
# (03-12-2026, al igualar el tamaño y la calidad de todos los personajes)
#
# Cada retrato es su imagen quieta de frente (rotations/south.png de su exportación de PixelLab, en
# assets/characters/src/<id>/): el personaje (lo que tiene alfa > 40) se escala para que mida FIG px de alto, con los pies
# a FOOT px del borde de arriba y centrado de lado. Así todos salen del mismo tamaño en la Colección, las listas, la cara
# del HUD (drawFace, que la recorta de aquí) y donde se use el retrato. Como en la partida: ampliado sin suavizar al
# múltiplo entero siguiente y reducido con suavizado a su tamaño (píxeles cuadrados y nítidos, solo los bordes
# suavizados). Antes (tools/pack-characters.ps1): el primer fotograma del reposo de frente ampliado sin suavizar al mayor
# múltiplo entero que cupiera en 280 px, x2 o x3 según el personaje (unos llenaban el 64 % del retrato y otros el 93 %).
#
# Uso:  powershell -ExecutionPolicy Bypass -File tools\pack-retratos.ps1             (todos los de SS.CHAR_ORDER)
#       ... -Only naruto,sakura                                                       (solo esos)
# (tools/pack-characters.ps1 lo llama al empaquetar un personaje)
param([string[]]$Only)
$Only = @($Only | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$pdir = Join-Path $root 'assets\portraits'
$PS = 288; $FIG = 248; $FOOT = 284; $MAXW = 280

$chars = [IO.File]::ReadAllText((Join-Path $root 'js\data\characters.js'))
$m = [regex]::Match($chars, 'SS\.CHAR_ORDER\s*=\s*\[([^\]]*)\]')
$ids = @([regex]::Matches($m.Groups[1].Value, "'(\w+)'") | ForEach-Object { $_.Groups[1].Value })
# (con -Only, esos aunque aún no tengan ficha: pack-characters.ps1 lo llama al empaquetar uno nuevo)
if ($Only.Count) { $ids = $Only }

$done = 0
foreach ($id in $ids) {
  $rot = Get-ChildItem (Join-Path $root "assets\characters\src\$id") -Recurse -Directory -Filter rotations -ErrorAction SilentlyContinue | Select-Object -First 1
  $p = if ($rot) { Join-Path $rot.FullName 'south.png' } else { $null }
  if (-not $p -or -not (Test-Path $p)) { Write-Warning "${id}: sin rotations/south.png: no se rehace su retrato"; continue }
  $src0 = [System.Drawing.Bitmap]::FromFile($p); $src = New-Object System.Drawing.Bitmap $src0; $src0.Dispose()
  $W = $src.Width; $H = $src.Height
  $bd = $src.LockBits((New-Object System.Drawing.Rectangle 0, 0, $W, $H), 'ReadOnly', 'Format32bppArgb')
  $px = New-Object byte[] ($bd.Stride * $H); [Runtime.InteropServices.Marshal]::Copy($bd.Scan0, $px, 0, $px.Length); $st = $bd.Stride; $src.UnlockBits($bd)
  $L = $W; $T = $H; $R = -1; $B = -1
  for ($y = 0; $y -lt $H; $y++) { for ($x = 0; $x -lt $W; $x++) { if ($px[$y * $st + $x * 4 + 3] -gt 40) { if ($x -lt $L) { $L = $x }; if ($x -gt $R) { $R = $x }; if ($y -lt $T) { $T = $y }; if ($y -gt $B) { $B = $y } } } }
  if ($B -lt 0) { Write-Warning "${id}: imagen vacía"; $src.Dispose(); continue }
  $fw = $R - $L + 1; $fh = $B - $T + 1
  $s = [Math]::Min($FIG / $fh, $MAXW / $fw); $n = [int][Math]::Ceiling($s)
  # ampliado sin suavizar n veces (solo la figura y un píxel de margen)
  $cx = [Math]::Max(0, $L - 1); $cy = [Math]::Max(0, $T - 1); $cw = [Math]::Min($W, $R + 2) - $cx; $ch = [Math]::Min($H, $B + 2) - $cy
  $big = New-Object System.Drawing.Bitmap ($cw * $n), ($ch * $n), ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($big); $g.InterpolationMode = 'NearestNeighbor'; $g.PixelOffsetMode = 'Half'
  $g.DrawImage($src, (New-Object System.Drawing.Rectangle 0, 0, ($cw * $n), ($ch * $n)), $cx, $cy, $cw, $ch, [System.Drawing.GraphicsUnit]::Pixel); $g.Dispose()
  # y reducido con suavizado a s, con los pies en FOOT y centrado de lado
  $out = New-Object System.Drawing.Bitmap $PS, $PS, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($out); $g.Clear([System.Drawing.Color]::Transparent)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
  $dw = $cw * $s; $dh = $ch * $s
  $dx = $PS / 2 - (($L + $R + 1) / 2 - $cx) * $s; $dy = $FOOT - (($B + 1) - $cy) * $s
  $ia = New-Object System.Drawing.Imaging.ImageAttributes; $ia.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
  $g.DrawImage($big, (New-Object System.Drawing.Rectangle ([int][Math]::Round($dx)), ([int][Math]::Round($dy)), ([int][Math]::Round($dw)), ([int][Math]::Round($dh))), 0, 0, $big.Width, $big.Height, [System.Drawing.GraphicsUnit]::Pixel, $ia)
  $g.Dispose(); $big.Dispose(); $src.Dispose()
  New-Item -ItemType Directory -Force $pdir | Out-Null
  $out.Save((Join-Path $pdir "$id.png"), [System.Drawing.Imaging.ImageFormat]::Png); $out.Dispose()
  $done++
}
"Retratos: $done rehechos en assets/portraits (figura de $FIG px de alto, pies a $FOOT px, en $PS x $PS)"
