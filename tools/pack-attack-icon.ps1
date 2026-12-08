# Icono de un ataque (128 px, para el HUD, la subida de nivel y Novedades) a partir de un fotograma de su hoja
# (cuadrícula de celdas iguales, como las de tools/pack-attack.ps1), con el mismo recorte y reducción que los iconos de
# la interfaz (la clase IconPack de tools/pack-icons.ps1: recorta lo opaco, lo centra con un margen y lo reduce).
#
# -Sheet: la hoja · -Cols, -Rows: su cuadrícula · -Frame: el fotograma (1, 2…, en orden de lectura) · -Out: el icono
#
#   powershell -ExecutionPolicy Bypass -File tools\pack-attack-icon.ps1 -Sheet assets\attacks\katon\proj.png -Cols 5 -Rows 2 -Frame 7 -Out assets\attacks\katon\icono.png
param([Parameter(Mandatory = $true)][string]$Sheet, [int]$Cols = 5, [int]$Rows = 2, [Parameter(Mandatory = $true)][int]$Frame, [Parameter(Mandatory = $true)][string]$Out, [int]$SIZE = 128, [int]$PAD = 4)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
$code = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'pack-icons.ps1'), [Text.Encoding]::UTF8)
$m = [regex]::Match($code, "(?s)@'\r?\n(.*?)\r?\n'@")
Add-Type -TypeDefinition $m.Groups[1].Value
$dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create([Uri]::new((Resolve-Path $Sheet).Path), [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
$src = [System.Windows.Media.Imaging.FormatConvertedBitmap]::new($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
$W = $src.PixelWidth; $H = $src.PixelHeight; $cw = [int]($W / $Cols); $ch = [int]($H / $Rows)
$c = ($Frame - 1) % $Cols; $r = [math]::Floor(($Frame - 1) / $Cols)
$px = [byte[]]::new($cw * $ch * 4)
$src.CopyPixels([System.Windows.Int32Rect]::new($c * $cw, $r * $ch, $cw, $ch), $px, $cw * 4, 0)
$o = [IconPack]::Fit($px, $cw, $ch, $SIZE, $PAD)
$bmp = [System.Windows.Media.Imaging.BitmapSource]::Create($SIZE, $SIZE, 96, 96, [System.Windows.Media.PixelFormats]::Bgra32, $null, $o, $SIZE * 4)
$enc = [System.Windows.Media.Imaging.PngBitmapEncoder]::new(); $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bmp))
$full = if ([IO.Path]::IsPathRooted($Out)) { $Out } else { Join-Path (Get-Location) $Out }
$fs = [IO.File]::Create($full); try { $enc.Save($fs) } finally { $fs.Close() }
"fotograma $Frame ($cw x $ch) -> $Out"
