# Tira horizontal de fotogramas para los elementos animados de la partida (la grieta, el orbe de experiencia...): un
# PNG con los fotogramas uno al lado del otro, del mismo tamaño, tal cual (sin recortar, reescalar ni suavizar: el
# juego los ancla por el centro de cada celda y los dibuja nítidos, ver pixCell en js/sprites/fx.js).
#
# -Src: un GIF animado (cada fotograma ya compuesto) o una carpeta con los fotogramas (frame_000.png, frame_001.png...,
#       en orden de nombre; p. ej. una dirección de una animación de una exportación de PixelLab).
# -Out: el PNG que se escribe.
# -HueMap 'a,b,c,d' (opcional): cambia el color. Los tonos de a a b grados (rueda de color: 0 rojo, 60 amarillo, 120
#       verde, 180 cian, 240 azul) pasan a ir de c a d, en proporción (los de fuera, al extremo más cercano); la
#       luminosidad y la saturación de cada píxel se conservan, así que las luces, sombras y destellos siguen igual.
#       El orbe de experiencia, verde en el original (de 65, verde amarillento claro, a 175, verde azulado oscuro),
#       amarillo: '65,175,58,28' (lo claro, amarillo vivo; lo medio, dorado; lo oscuro, ámbar).
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-strip.ps1 -Src assets\fx\src\grieta.gif -Out assets\fx\grieta.png
#   powershell -ExecutionPolicy Bypass -File tools\pack-strip.ps1 -Src "assets\pickups\src\orbe\Idle\animations\Spin_continuously_on_a_central_axis_while_bobbing\south" -Out assets\pickups\xp.png -HueMap '65,175,58,28'
param([Parameter(Mandatory = $true)][string]$Src, [Parameter(Mandatory = $true)][string]$Out, [string]$HueMap = '')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
# color con el tono cambiado (ver -HueMap); se guarda por color (el pixel art tiene pocos)
$hm = if ($HueMap) { @($HueMap -split ',' | ForEach-Object { [double]$_.Trim() }) } else { $null }
if ($hm -and $hm.Count -ne 4) { throw "-HueMap: cuatro números, 'a,b,c,d'" }
$cache = @{}
function Recolor([System.Drawing.Color]$c) {
  if (-not $hm -or $c.A -eq 0) { return $c }
  $key = $c.ToArgb(); if ($cache.ContainsKey($key)) { return $cache[$key] }
  $h = $c.GetHue(); $s = $c.GetSaturation(); $l = $c.GetBrightness()
  $u = [Math]::Max(0, [Math]::Min(1, ($h - $hm[0]) / ($hm[1] - $hm[0])))
  $h2 = (($hm[2] + $u * ($hm[3] - $hm[2])) % 360 + 360) % 360
  # HSL -> RGB
  $q = if ($l -lt 0.5) { $l * (1 + $s) } else { $l + $s - $l * $s }; $p = 2 * $l - $q
  $ch = { param($t) $t = ($t % 1 + 1) % 1; if ($t -lt 1 / 6) { $p + ($q - $p) * 6 * $t } elseif ($t -lt 1 / 2) { $q } elseif ($t -lt 2 / 3) { $p + ($q - $p) * (2 / 3 - $t) * 6 } else { $p } }
  $k = $h2 / 360
  $rgb = @((& $ch ($k + 1 / 3)), (& $ch $k), (& $ch ($k - 1 / 3))) | ForEach-Object { [int][Math]::Max(0, [Math]::Min(255, [Math]::Round($_ * 255))) }
  $r = [System.Drawing.Color]::FromArgb($c.A, $rgb[0], $rgb[1], $rgb[2]); $cache[$key] = $r; return $r
}
$frames = @()
if ((Get-Item $Src).PSIsContainer) {
  foreach ($f in Get-ChildItem $Src -Filter *.png | Sort-Object Name) { $frames += , [System.Drawing.Bitmap]::new($f.FullName) }
} else {
  $img = [System.Drawing.Image]::FromFile((Resolve-Path $Src).Path)
  $fd = New-Object System.Drawing.Imaging.FrameDimension $img.FrameDimensionsList[0]
  for ($i = 0; $i -lt $img.GetFrameCount($fd); $i++) { $img.SelectActiveFrame($fd, $i) | Out-Null; $frames += , (New-Object System.Drawing.Bitmap $img) }
  $img.Dispose()
}
if (-not $frames.Count) { throw "No hay fotogramas en $Src" }
$W = $frames[0].Width; $H = $frames[0].Height
foreach ($f in $frames) { if ($f.Width -ne $W -or $f.Height -ne $H) { throw "Los fotogramas no son todos de ${W}x${H}" } }
$strip = New-Object System.Drawing.Bitmap ($W * $frames.Count), $H, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
# píxel a píxel (DrawImage podría suavizar o desplazar medio píxel)
for ($i = 0; $i -lt $frames.Count; $i++) {
  $f = $frames[$i]
  for ($y = 0; $y -lt $H; $y++) { for ($x = 0; $x -lt $W; $x++) { $strip.SetPixel($i * $W + $x, $y, (Recolor $f.GetPixel($x, $y))) } }
  $f.Dispose()
}
$dir = Split-Path -Parent $Out; if ($dir) { New-Item -ItemType Directory -Force $dir | Out-Null }
$full = if ([IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location) $Out }
$strip.Save($full, [System.Drawing.Imaging.ImageFormat]::Png)
"{0}: {1} fotogramas de {2}x{3} -> {4}x{5}{6}" -f $Out, $frames.Count, $W, $H, $strip.Width, $strip.Height, $(if ($hm) { "; tonos $($hm[0])-$($hm[1]) -> $($hm[2])-$($hm[3]) ($($cache.Count) colores)" } else { '' })
$strip.Dispose()
