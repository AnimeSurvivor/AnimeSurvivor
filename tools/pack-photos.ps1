# Fotos de los personajes para los recuadros de los menús (el protagonista de la pantalla principal y la Colección): GIFs
# animados de PixelLab de 128x128 (el personaje de frente, en reposo), uno por personaje. No se usan en la partida (allí
# va su hoja de animación, ver pack-characters.ps1).
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-photos.ps1 -From "C:\...\PERSONAJES\FOTOS MENÚ DE INICIO"
#   powershell -ExecutionPolicy Bypass -File tools\pack-photos.ps1          (rehace las tiras con lo que haya en src/)
#
# -From: carpeta con los GIF tal como llegan (BROOK.gif, UCHIHA SASUKE.gif, TEN SHIN HAN.gif…). Cada uno se copia a
#        assets/fotos/src/<id>.gif: el id es una palabra de su nombre que sea el id de un personaje (sasuke, roshi, yuta…)
#        o todas sus palabras juntas (TEN SHIN HAN → tenshinhan); los ids salen de SS.CHAR_ORDER en js/data/characters.js.
#        Si no se reconoce, avisa y no lo copia; si dos traen el mismo personaje y no son iguales, se queda el más nuevo.
# Luego, para cada assets/fotos/src/<id>.gif: su tira, assets/fotos/<id>.png (los fotogramas uno al lado del otro, tal
# cual, píxel a píxel), y su entrada en js/data/photos.js (SS.PHOTOS): fotogramas, celda, fotogramas por segundo (de los
# retardos del GIF) y la caja que ocupa el personaje en la celda contando todos los fotogramas [izq, arriba, der, abajo],
# para encuadrarlo (ver drawPhoto en js/ui.js).
param([string]$From = '')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'assets\fotos\src'
$dst = Join-Path $root 'assets\fotos'
$out = Join-Path $root 'js\data\photos.js'
New-Item -ItemType Directory -Force $src | Out-Null

# ids de los personajes (SS.CHAR_ORDER)
$chars = [IO.File]::ReadAllText((Join-Path $root 'js\data\characters.js'))
$m = [regex]::Match($chars, 'SS\.CHAR_ORDER\s*=\s*\[([^\]]*)\]')
$ids = @([regex]::Matches($m.Groups[1].Value, "'(\w+)'") | ForEach-Object { $_.Groups[1].Value })
if (-not $ids.Count) { throw 'No se encuentra SS.CHAR_ORDER en js/data/characters.js' }

# 1) importar
if ($From) {
  foreach ($f in Get-ChildItem $From -Filter *.gif | Sort-Object LastWriteTime) {
    $norm = $f.BaseName.ToLower().Normalize([Text.NormalizationForm]::FormD) -replace '\p{Mn}', ''
    $words = @($norm -split '[^a-z0-9]+' | Where-Object { $_ })
    $id = @($words | Where-Object { $ids -contains $_ })[0]
    if (-not $id -and $ids -contains ($words -join '')) { $id = $words -join '' }
    if (-not $id) { Write-Warning "No se sabe de qué personaje es $($f.Name): no se copia"; continue }
    $to = Join-Path $src "$id.gif"
    if ((Test-Path $to) -and (Get-FileHash $to).Hash -eq (Get-FileHash $f.FullName).Hash) { continue }
    Copy-Item $f.FullName $to -Force   # (por orden de fecha: si dos son del mismo personaje, se queda el más nuevo)
    "  $($f.Name) -> assets/fotos/src/$id.gif"
  }
}

# 2) tiras y datos. Cada foto: sus fotogramas (bitmaps de W x H) uno al lado del otro en assets/fotos/<id>.png, y su
# entrada: la caja de todos sus fotogramas (box) y la del primero, de frente (front: con ella se iguala su tamaño en los
# menús, ver drawPhoto en js/ui.js)
$byId = @{}
function Add-Photo([string]$id, $frames, [double]$fps, [string]$from) {
  $n = $frames.Count; $W = $frames[0].Width; $H = $frames[0].Height
  $strip = New-Object byte[] ($W * $n * $H * 4)
  $L = $W; $T = $H; $R = -1; $B = -1; $f0 = $null
  for ($i = 0; $i -lt $n; $i++) {
    $bm = $frames[$i]
    $bd = $bm.LockBits((New-Object System.Drawing.Rectangle 0, 0, $W, $H), 'ReadOnly', 'Format32bppArgb')
    $px = New-Object byte[] ($W * $H * 4); [Runtime.InteropServices.Marshal]::Copy($bd.Scan0, $px, 0, $px.Length); $bm.UnlockBits($bd)
    $l = $W; $t = $H; $r = -1; $b = -1
    for ($y = 0; $y -lt $H; $y++) {
      [Array]::Copy($px, $y * $W * 4, $strip, ($y * $W * $n + $i * $W) * 4, $W * 4)
      for ($x = 0; $x -lt $W; $x++) { if ($px[($y * $W + $x) * 4 + 3]) { if ($x -lt $l) { $l = $x }; if ($x -gt $r) { $r = $x }; if ($y -lt $t) { $t = $y }; if ($y -gt $b) { $b = $y } } }
    }
    if ($i -eq 0) { $f0 = @($l, $t, $r, $b) }
    $L = [Math]::Min($L, $l); $T = [Math]::Min($T, $t); $R = [Math]::Max($R, $r); $B = [Math]::Max($B, $b)
  }
  $sb = New-Object System.Drawing.Bitmap ($W * $n), $H, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $bd = $sb.LockBits((New-Object System.Drawing.Rectangle 0, 0, ($W * $n), $H), 'WriteOnly', 'Format32bppArgb')
  [Runtime.InteropServices.Marshal]::Copy($strip, 0, $bd.Scan0, $strip.Length); $sb.UnlockBits($bd)
  $sb.Save((Join-Path $dst "$id.png"), [System.Drawing.Imaging.ImageFormat]::Png); $sb.Dispose()
  $script:byId[$id] = ("    {0}: {{ n: {1}, cell: {2}, fps: {3}, box: [{4}, {5}, {6}, {7}], front: [{8}, {9}, {10}, {11}] }}," -f $id, $n, $W, ($fps.ToString([Globalization.CultureInfo]::InvariantCulture)), $L, $T, $R, $B, $f0[0], $f0[1], $f0[2], $f0[3])
  "  {0,-11} {1} fotogramas de {2}x{3}, {4} fps ({5}), personaje en x {6}-{7}, y {8}-{9}" -f $id, $n, $W, $H, $fps, $from, $L, $R, $T, $B
}
# a) los GIF de PixelLab (assets/fotos/src/<id>.gif)
foreach ($g in Get-ChildItem $src -Filter *.gif | Sort-Object BaseName) {
  $img = [System.Drawing.Image]::FromFile($g.FullName)
  $fd = New-Object System.Drawing.Imaging.FrameDimension $img.FrameDimensionsList[0]
  $n = $img.GetFrameCount($fd)
  $delays = try { $d = $img.GetPropertyItem(0x5100).Value; @(0..($n - 1) | ForEach-Object { [Math]::Max(20, [BitConverter]::ToInt32($d, $_ * 4) * 10) }) } catch { @(100) }
  $fps = [Math]::Round(1000 / (($delays | Measure-Object -Average).Average), 2)
  $frames = @(); for ($i = 0; $i -lt $n; $i++) { $img.SelectActiveFrame($fd, $i) | Out-Null; $frames += New-Object System.Drawing.Bitmap $img }
  $img.Dispose()
  Add-Photo $g.BaseName $frames $fps 'GIF'
  $frames | ForEach-Object { $_.Dispose() }
}
# b) los que no traen GIF (03-12-2026): sus 8 imágenes quietas de PixelLab (rotations/ de su exportación, en
#    assets/characters/src/<id>/), en el orden de los GIF (empieza de frente y gira hacia la derecha) y a su ritmo (5 por
#    segundo). Los GIF de PixelLab son justo esas 8 imágenes: así todos tienen foto, igual hecha
$ROT_ORDER = @('south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west')
foreach ($id in $ids) {
  if ($byId.ContainsKey($id)) { continue }
  $rot = Get-ChildItem (Join-Path $root "assets\characters\src\$id") -Recurse -Directory -Filter rotations -ErrorAction SilentlyContinue | Select-Object -First 1
  if (-not $rot) { continue }
  $paths = $ROT_ORDER | ForEach-Object { Join-Path $rot.FullName "$_.png" }
  if (@($paths | Where-Object { -not (Test-Path $_) }).Count) { Write-Warning "${id}: a sus rotations les falta alguna dirección: sin foto"; continue }
  $frames = @($paths | ForEach-Object { $b = [System.Drawing.Bitmap]::FromFile($_); $c = New-Object System.Drawing.Bitmap $b; $b.Dispose(); $c })
  Add-Photo $id $frames 5 'rotations'
  $frames | ForEach-Object { $_.Dispose() }
}
$lines = @($byId.Keys | Sort-Object | ForEach-Object { $byId[$_] })
$missing = @($ids | Where-Object { -not $byId.ContainsKey($_) })
$js = @"
/* Anime Survivor — fotos de los personajes para los recuadros de los menús (generado por tools/pack-photos.ps1: no
   editar a mano). Para cada personaje con foto (assets/fotos/<id>.png, tira de fotogramas de cell × cell, de su GIF de
   PixelLab o, si no lo trae, de sus 8 imágenes quietas): n fotogramas, fps, la caja que ocupa el personaje en la celda
   [izq, arriba, der, abajo] (en todos sus fotogramas) y la de su primer fotograma, de frente (front).
   Los que no tienen (hoy: $(if ($missing.Count) { $missing -join ', ' } else { 'ninguno' })) usan su hoja de animación o su retrato. */
(function () {
  'use strict';
  window.SS.PHOTOS = {
$($lines -join "`r`n")
  };
})();
"@
[IO.File]::WriteAllText($out, $js.Replace("`r`n", "`n").Replace("`n", "`r`n"), (New-Object Text.UTF8Encoding $false))
"Escrito js/data/photos.js ($($lines.Count) fotos$(if ($missing.Count) { '; sin foto: ' + ($missing -join ', ') }))"
