"""Los iconos del dock, el menú principal de abajo (Colección, Entrenamiento, Tienda, Jugar, Misiones, Récords y
Ajustes), de las imágenes de Sergio (13-12-2026: «cambia iconos de la barra del menú principal por esos nuevos
iconos»; antes, iconos de línea de SVG, GI_PATHS en js/ui.js). Los originales, de 1254 x 1254 con fondo transparente,
en assets/ui/src/dock/<clave>.png.

De cada uno: lo casi transparente (opacidad de menos de 16), fuera; se recorta a lo que se ve, se centra en un cuadrado
(con un pelo de margen) y se reduce a LADO x LADO, suave (el dock los enseña a unos 26-46 px). Salen en
assets/ui/dock/<clave>.png, que es lo que carga el juego (nunca de src/: ver despliegue).

    python3 tools/pack-dock.py
"""
import os
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
UI = os.path.join(AQUI, '..', 'assets', 'ui')
CLAVES = ['collection', 'train', 'shop', 'play', 'missions', 'records', 'settings']
LADO = 128
MARGEN = 0.02  # del lado, a cada lado


def icono(clave):
    im = Image.open(os.path.join(UI, 'src', 'dock', clave + '.png')).convert('RGBA')
    a = np.array(im)
    a[a[..., 3] < 16] = 0
    ys, xs = np.where(a[..., 3] > 0)
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = a.shape[:2]
    n = int(round(max(w, h) * (1 + 2 * MARGEN)))
    sq = np.zeros((n, n, 4), np.uint8)
    y0, x0 = (n - h) // 2, (n - w) // 2
    sq[y0:y0 + h, x0:x0 + w] = a
    # (se reduce con el color multiplicado por la opacidad, para que los bordes no se oscurezcan ni se aclaren)
    f = sq.astype(np.float32)
    f[..., :3] *= f[..., 3:4] / 255
    chans = [Image.fromarray(f[..., i]).resize((LADO, LADO), Image.LANCZOS) for i in range(4)]
    r = np.stack([np.array(c) for c in chans], -1)
    al = np.clip(r[..., 3], 0, 255)
    rgb = np.where(al[..., None] > 0, r[..., :3] * 255 / np.maximum(al[..., None], 1e-3), 0)
    out = np.dstack([np.clip(rgb, 0, 255), al]).round().astype(np.uint8)
    out[out[..., 3] < 3] = 0
    Image.fromarray(out, 'RGBA').save(os.path.join(UI, 'dock', clave + '.png'), optimize=True)


if __name__ == '__main__':
    os.makedirs(os.path.join(UI, 'dock'), exist_ok=True)
    for k in CLAVES:
        icono(k)
        print(k)
