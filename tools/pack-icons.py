# Anime Survivor — lo mismo que tools/pack-icons.ps1 (grupo de iconos de assets/ui/src/<grupo>/), pero en Python, para
# poder usarlo fuera de Windows (14-12-2026). Cada imagen (fondo transparente, una figura) → assets/ui/<grupo>/<nombre>.png:
# la figura recortada, centrada en un cuadrado de SIZE px (con PAD px de margen) y reducida con un promedio por área
# premultiplicado (sin oscurecer los bordes). El alfa de la compresión se limpia (< 16 → 0, ≥ 240 → 255); los de HALO
# (los mismos que en el .ps1) se quedan solo con lo opaco (alfa ≥ 224), sin su resplandor.
#   python3 tools/pack-icons.py                          (todos los grupos de assets/ui/src/)
#   python3 tools/pack-icons.py i_bolsa i_destello       (solo esos)
import os, sys
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE, PAD, HALO_CUT = 128, 4, 224
HALO = {'i_lock', 'i_gear', 'i_dice', 'i_vital', 'i_ninja', 'i_mission', 'i_access', 'i_info', 'i_sound', 'i_pad', 'i_screen', 'i_scroll', 'i_bolt', 'i_album', 'i_segundo', 'i_objeto', 'i_objsellos', 'i_tecnicas', 'i_dominio', 'i_nexo', 'flecha-borde'}

def fit(px, cut):
    px = px.astype(np.float64)
    a = px[..., 3]
    if cut: a[:] = np.where(a < cut, 0, 255)
    else: a[a < 16] = 0; a[a >= 240] = 255
    ys, xs = np.nonzero(a > 0)
    if not len(xs): raise SystemExit('imagen vacía')
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    bw, bh = x1 - x0 + 1, y1 - y0 + 1
    s = (SIZE - 2 * PAD) / max(bw, bh)
    ox, oy = (SIZE - bw * s) / 2, (SIZE - bh * s) / 2
    # pesos de cobertura de cada píxel de origen en cada píxel de salida, por ejes (el área es separable)
    def weights(n0, n, o):
        W = np.zeros((SIZE, n))
        for d in range(SIZE):
            s0, s1 = n0 + (d - o) / s, n0 + (d + 1 - o) / s
            for k in range(max(n0, int(np.floor(s0))), min(n0 + n - 1, int(np.ceil(s1)) - 1) + 1):
                f = min(k + 1, s1) - max(k, s0)
                if f > 0: W[d, k - n0] = f
        return W
    Wx, Wy = weights(x0, bw, ox), weights(y0, bh, oy)
    crop = px[y0:y1 + 1, x0:x1 + 1]
    al = crop[..., 3] / 255.0
    pre = crop[..., :3] * al[..., None]
    A = Wy @ al @ Wx.T
    C = np.stack([Wy @ pre[..., c] @ Wx.T for c in range(3)], -1)
    area = 1 / (s * s)
    out = np.zeros((SIZE, SIZE, 4))
    m = A > 0
    out[..., :3][m] = C[m] / A[m][:, None]
    out[..., 3] = np.clip(np.round(A / area * 255), 0, 255)
    return np.clip(np.round(out), 0, 255).astype(np.uint8), (px.shape[1], px.shape[0])

only = set(sys.argv[1:])
src_root = os.path.join(ROOT, 'assets', 'ui', 'src')
for grp in sorted(os.listdir(src_root)):
    gdir = os.path.join(src_root, grp)
    if not os.path.isdir(gdir): continue
    for f in sorted(os.listdir(gdir)):
        name, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.webp') or f.startswith('_') or (only and name not in only): continue
        im = np.array(Image.open(os.path.join(gdir, f)).convert('RGBA'))
        o, (w, h) = fit(im, HALO_CUT if name in HALO else 0)
        dst = os.path.join(ROOT, 'assets', 'ui', grp, name + '.png')
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        Image.fromarray(o, 'RGBA').save(dst, optimize=True)
        print(f'{grp}/{f}: {w}x{h} -> assets/ui/{grp}/{name}.png')
