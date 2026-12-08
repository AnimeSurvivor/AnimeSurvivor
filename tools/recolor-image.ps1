param([string]$Src, [string]$Out, [double]$H0 = 175, [double]$H1 = 290, [double]$T0 = 40, [double]$T1 = 50, [double]$Sat = 1)
# Recolorea una imagen (cualquier formato que lea WIC, también WebP): los tonos entre H0 y H1 (por defecto, azules y
# lavandas) pasan a la franja T0-T1 (por defecto, dorados), conservando la luminosidad; su saturación se multiplica por
# -Sat (1: la misma; 0: grises, sin color, p. ej. para dejar en blanco y gris lo que era azul). Escribe PNG.
Add-Type -AssemblyName PresentationCore, WindowsBase
Add-Type -TypeDefinition @'
using System;
public static class HueRemap {
  public static void Run(byte[] px, double h0, double h1, double t0, double t1, double sat) {
    for (int i = 0; i < px.Length; i += 4) {
      if (px[i + 3] == 0) continue;
      double b = px[i] / 255.0, g = px[i + 1] / 255.0, r = px[i + 2] / 255.0;
      double mx = Math.Max(r, Math.Max(g, b)), mn = Math.Min(r, Math.Min(g, b)), l = (mx + mn) / 2, d = mx - mn;
      if (d < 1e-6) continue;
      double s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn), h;
      if (mx == r) h = ((g - b) / d + (g < b ? 6 : 0)); else if (mx == g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h *= 60;
      if (h < h0 || h > h1) continue;
      double nh = t0 + (h - h0) / (h1 - h0) * (t1 - t0);
      s = Math.Max(0, Math.Min(1, s * sat));
      double q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      px[i + 2] = To(p, q, nh / 360 + 1.0 / 3); px[i + 1] = To(p, q, nh / 360); px[i] = To(p, q, nh / 360 - 1.0 / 3);
    }
  }
  static byte To(double p, double q, double t) {
    if (t < 0) t += 1; if (t > 1) t -= 1;
    double v = t < 1.0 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2.0 / 3 ? p + (q - p) * (2.0 / 3 - t) * 6 : p;
    return (byte)Math.Max(0, Math.Min(255, Math.Round(v * 255)));
  }
}
'@
$fs = [IO.File]::OpenRead((Resolve-Path $Src).Path)
$dec = [Windows.Media.Imaging.BitmapDecoder]::Create($fs, 'PreservePixelFormat', 'OnLoad')
$bmp = New-Object Windows.Media.Imaging.FormatConvertedBitmap($dec.Frames[0], [Windows.Media.PixelFormats]::Bgra32, $null, 0)
$w = $bmp.PixelWidth; $h = $bmp.PixelHeight; $stride = $w * 4
$px = New-Object byte[] ($stride * $h)
$bmp.CopyPixels($px, $stride, 0)
$fs.Close()
[HueRemap]::Run($px, $H0, $H1, $T0, $T1, $Sat)
$outBmp = [Windows.Media.Imaging.BitmapSource]::Create($w, $h, 96, 96, [Windows.Media.PixelFormats]::Bgra32, $null, $px, $stride)
$enc = New-Object Windows.Media.Imaging.PngBitmapEncoder
$enc.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($outBmp))
$os = [IO.File]::Create($Out); $enc.Save($os); $os.Close()
"$Out : ${w}x${h}, $((Get-Item $Out).Length) bytes"
