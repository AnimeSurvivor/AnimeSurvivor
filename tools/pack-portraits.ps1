# Anime Survivor - prepara los retratos (ilustraciones) de la Coleccion
#
# Cada imagen de assets/portraits/src se llama como el id del personaje (luffy.webp, naruto.png...).
# Admite WebP, PNG y JPG con fondo liso claro (ilustraciones tipo pegatina con contorno negro).
# Para cada una: quita el fondo (y las sombras grises bajo los pies), recorta al personaje, lo reduce
# a 288x288 (apoyado abajo y centrado) y lo guarda como assets/portraits/<id>.png.
# Despues escribe js/data/portraits.js con la lista.
#
# Uso:  powershell -ExecutionPolicy Bypass -File tools\pack-portraits.ps1

# Disenos con zonas grandes del mismo color que el fondo (piel muy palida, rayas blancas): no se buscan huecos cerrados
$NO_HOLES = @()

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
public static class Portrait {
  static double Dist(byte[] p, int i, int r, int g, int b) { int dr = p[i + 2] - r, dg = p[i + 1] - g, db = p[i] - b; return Math.Sqrt(dr * dr + dg * dg + db * db); }
  // Sombra gris bajo los pies: poco saturada y clara
  static bool Grey(byte[] p, int i) { int b = p[i], g = p[i + 1], r = p[i + 2], mx = Math.Max(r, Math.Max(g, b)), mn = Math.Min(r, Math.Min(g, b)); return mx - mn <= 24 && r + g + b >= 330; }

  // Alfa del personaje (0..1) de una imagen BGRA de w x h con fondo liso claro
  public static float[] Mask(byte[] px, int w, int h, bool noHoles) {
    // 1) color de fondo: media de las cuatro esquinas
    long sr = 0, sg = 0, sb = 0, n = 0;
    foreach (var c in new[] { new[] { 0, 0 }, new[] { w - 8, 0 }, new[] { 0, h - 8 }, new[] { w - 8, h - 8 } })
      for (int y = c[1]; y < c[1] + 8; y++) for (int x = c[0]; x < c[0] + 8; x++) { int i = (y * w + x) * 4; sb += px[i]; sg += px[i + 1]; sr += px[i + 2]; n++; }
    int R = (int)(sr / n), G = (int)(sg / n), B = (int)(sb / n);
    var clear = new bool[w * h];
    // 2) relleno desde los bordes: el fondo y las sombras grises conectadas con él son transparentes
    var q = new Queue<int>();
    Action<int> push = (k) => { if (!clear[k] && (Dist(px, k * 4, R, G, B) < 52 || Grey(px, k * 4))) { clear[k] = true; q.Enqueue(k); } };
    for (int x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (int y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (q.Count > 0) { int k = q.Dequeue(), x = k % w, y = k / w; if (x > 0) push(k - 1); if (x < w - 1) push(k + 1); if (y > 0) push(k - w); if (y < h - 1) push(k + w); }
    // 3) huecos cerrados del fondo (entre un brazo y el cuerpo): regiones grandes casi idénticas al fondo.
    //    Las zonas blancas o crema de la ropa, el pelo o la piel se apartan más de media (> 6) y se conservan.
    if (!noHoles) {
      var seen = new bool[w * h];
      for (int s = 0; s < w * h; s++) {
        if (clear[s] || seen[s] || Dist(px, s * 4, R, G, B) >= 14) continue;
        var comp = new List<int>(); var qq = new Queue<int>(); qq.Enqueue(s); seen[s] = true; double md = 0;
        while (qq.Count > 0) {
          int k = qq.Dequeue(), x = k % w, y = k / w; comp.Add(k); md += Dist(px, k * 4, R, G, B);
          foreach (int nb in new[] { x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, y > 0 ? k - w : -1, y < h - 1 ? k + w : -1 })
            if (nb >= 0 && !seen[nb] && !clear[nb] && Dist(px, nb * 4, R, G, B) < 14) { seen[nb] = true; qq.Enqueue(nb); }
        }
        if (comp.Count >= 700 && md / comp.Count < 6) foreach (int k in comp) clear[k] = true;
      }
    }
    // 4) borde suave: los pixeles claros pegados al fondo se vuelven semitransparentes
    var alpha = new float[w * h];
    for (int k = 0; k < w * h; k++) alpha[k] = clear[k] ? 0f : px[k * 4 + 3] / 255f;
    for (int y = 1; y < h - 1; y++) for (int x = 1; x < w - 1; x++) {
      int k = y * w + x; if (clear[k]) continue;
      if (clear[k - 1] || clear[k + 1] || clear[k - w] || clear[k + w]) { double d = Dist(px, k * 4, R, G, B); if (d < 110) alpha[k] *= (float)(d / 110); }
    }
    return alpha;
  }

  // Retrato: caja del personaje reducida a size x size (promedio de área, alfa premultiplicado)
  public static byte[] Fit(byte[] px, float[] alpha, int w, int h, int size, int margin) {
    int x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (alpha[y * w + x] > 0.1f) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
    int bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    double s2 = (double)(size - margin * 2) / Math.Max(bw, bh);
    double ox = (size - bw * s2) / 2, oy = size - margin - bh * s2;
    var acc = new double[size * size * 5];
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
      int dx = (int)((x - x0) * s2 + ox), dy = (int)((y - y0) * s2 + oy);
      if (dx < 0 || dy < 0 || dx >= size || dy >= size) continue;
      int k = y * w + x, o = (dy * size + dx) * 5; float a = alpha[k];
      acc[o] += px[k * 4] * a; acc[o + 1] += px[k * 4 + 1] * a; acc[o + 2] += px[k * 4 + 2] * a; acc[o + 3] += a; acc[o + 4] += 1;
    }
    var outp = new byte[size * size * 4];
    for (int k = 0; k < size * size; k++) {
      double cnt = acc[k * 5 + 4], a = acc[k * 5 + 3]; if (cnt == 0 || a <= 0) continue;
      double al = a / cnt; if (al < 0.04) continue;
      outp[k * 4] = (byte)Math.Min(255, acc[k * 5] / a); outp[k * 4 + 1] = (byte)Math.Min(255, acc[k * 5 + 1] / a); outp[k * 4 + 2] = (byte)Math.Min(255, acc[k * 5 + 2] / a); outp[k * 4 + 3] = (byte)Math.Round(Math.Min(1, al) * 255);
    }
    return outp;
  }
}
'@

function Save-Png([byte[]]$data, [int]$w, [int]$h, [string]$path) {
  $img = [System.Windows.Media.Imaging.BitmapSource]::Create($w, $h, 96, 96, [System.Windows.Media.PixelFormats]::Bgra32, $null, $data, $w * 4)
  $enc = New-Object System.Windows.Media.Imaging.PngBitmapEncoder
  $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($img))
  $os = [IO.File]::Create($path); try { $enc.Save($os) } finally { $os.Close() }
}

$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root 'assets\portraits\src'
$dst = Join-Path $root 'assets\portraits'
$out = Join-Path $root 'js\data\portraits.js'
$SIZE = 288; $MARGIN = 4
New-Item -ItemType Directory -Force $src | Out-Null
$ids = @()
$files = Get-ChildItem -Path $src -File | Where-Object { $_.Extension -match '^\.(webp|png|jpe?g)$' } | Sort-Object Name
foreach ($f in $files) {
  $id = [IO.Path]::GetFileNameWithoutExtension($f.Name)
  if ($id -notmatch '^[A-Za-z0-9_]+$') { Write-Warning "Nombre no valido, se omite: $($f.Name)"; continue }
  $fs = [IO.File]::OpenRead($f.FullName)
  try {
    $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create($fs, [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat, [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
    $bmp = New-Object System.Windows.Media.Imaging.FormatConvertedBitmap($dec.Frames[0], [System.Windows.Media.PixelFormats]::Bgra32, $null, 0)
  } finally { $fs.Close() }
  $w = $bmp.PixelWidth; $h = $bmp.PixelHeight
  $px = New-Object byte[] ($w * $h * 4)
  $bmp.CopyPixels($px, $w * 4, 0)
  $alpha = [Portrait]::Mask($px, $w, $h, ($NO_HOLES -contains $id))
  $path = Join-Path $dst "$id.png"
  Save-Png ([Portrait]::Fit($px, $alpha, $w, $h, $SIZE, $MARGIN)) $SIZE $SIZE $path
  $ids += $id
  Write-Host ("  {0,-10} {1}x{2} -> {3:N0} bytes" -f $id, $w, $h, (Get-Item $path).Length)
}
# los personajes con hoja de animacion tambien tienen retrato (lo genera tools/pack-characters.ps1)
$ids += @(Get-ChildItem -Path (Join-Path $root 'assets\characters\src') -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -match '^\.(png|webp|jpe?g)$' -and (Test-Path (Join-Path $dst ($_.BaseName + '.png'))) } | ForEach-Object { $_.BaseName })
$list = (@($ids | Sort-Object -Unique) | ForEach-Object { "'$_'" }) -join ', '
$js = "/* Anime Survivor - retratos de la Coleccion (assets/portraits/<id>.png). Generado por tools/pack-portraits.ps1 y tools/pack-characters.ps1: no editar a mano. */`nwindow.SS = window.SS || {};`nSS.PORTRAIT_IDS = [$list];`n"
[IO.File]::WriteAllText($out, $js, (New-Object System.Text.UTF8Encoding $false))
Write-Host "Escrito $out ($($ids.Count) retratos)"
