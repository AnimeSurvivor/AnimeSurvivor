"""Los cofres del mapa, de las imágenes de Sergio (12-12-2026 por la tarde: «cambia los cofres por estos y los baúles
por estos, los baúles son más grandes»): el cofre normal, de madera y oro (assets/pickups/src/cofre-dorado.png), y el
maldito, el grande (los «baúles»), de madera con herrajes de hierro (assets/pickups/src/cofre-baul.png). Los de antes,
en assets/pickups/src/anterior/.

Sus imágenes son pixel art ampliado a mano alzada (sus píxeles no tienen todos el mismo tamaño): se muestrean en una
rejilla (REJILLA: periodo y fase en px de la imagen, medidos buscando los bloques más lisos), de cada bloque el color
más repetido de su centro (sin mezclar los de sus bordes); lo de menos de 128 de opacidad, fuera, y los píxeles sueltos
(con uno o ningún vecino), también, y los de un color suelto, del de sus vecinos. El del cofre, más fina que sus píxeles (cada uno, unos 3 bloques: sus píxeles son
muy desiguales y con una rejilla de su tamaño se deformaban); la del maldito, la de sus píxeles.

Salen assets/pickups/cofre.png y cofre-maldito.png (una celda cuadrada, el cofre abajo y en medio) y sus iconos de
128 x 128 (cofre-icono.png, cofre-maldito-icono.png). Escribe los números de CHEST y VAULT (js/game.js): cell, ax, ay.

    python3 tools/pack-cofres.py
"""
import os
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
PK = os.path.join(AQUI, '..', 'assets', 'pickups')
# id -> (original, (periodo, x0, y0) de su rejilla)
REJILLA = {
    'cofre': ('src/cofre-dorado.png', (16.0, 9.0, 14.0)),
    'cofre-maldito': ('src/cofre-baul.png', (28.5, 12.34, 15.9)),
}


def nativo(a, p, x0, y0):
    a = a.astype(int)
    nx, ny = int((a.shape[1] - x0) // p), int((a.shape[0] - y0) // p)
    out = np.zeros((ny, nx, 4), np.uint8)
    for j in range(ny):
        for i in range(nx):
            blk = a[int(round(y0 + (j + 0.2) * p)):int(round(y0 + (j + 0.8) * p)), int(round(x0 + (i + 0.2) * p)):int(round(x0 + (i + 0.8) * p))].reshape(-1, 4)
            _, idx, cnt = np.unique((blk // 8) * 8, axis=0, return_inverse=True, return_counts=True)
            out[j, i] = np.median(blk[idx.ravel() == cnt.argmax()], axis=0)
    return out


def limpia(a):
    m = a[..., 3] >= 128
    for _ in range(2):
        v = np.zeros(m.shape, int)
        v[1:] += m[:-1]; v[:-1] += m[1:]; v[:, 1:] += m[:, :-1]; v[:, :-1] += m[:, 1:]
        m = m & (v >= 2)
    ys, xs = np.nonzero(m)
    a, m = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    a[..., 3] = np.where(m, 255, 0)
    a[~m, :3] = 0
    # (un píxel de un color que tiene como mucho uno de sus 4 vecinos y 3 o 4 de ellos del contorno oscuro: ese; un pico
    # de un píxel metido en el contorno. Solo el contorno: la cerradura del maldito, oscura sobre gris, se quedaría sin brazos)
    b = np.pad(a.astype(int), ((1, 1), (1, 1), (0, 0)))
    h, w = m.shape
    for y in range(h):
        for x in range(w):
            if not m[y, x]:
                continue
            Y, X = y + 1, x + 1
            vs = [b[Y - 1, X], b[Y + 1, X], b[Y, X - 1], b[Y, X + 1]]
            if sum(abs(v - b[Y, X]).sum() < 24 for v in vs) >= 2:
                continue
            for v in vs:
                if v[3] and v[:3].max() < 70 and sum(abs(u - v).sum() < 24 for u in vs) >= 3:
                    a[y, x] = v
                    break
    return a


def main():
    for k, (src, (p, x0, y0)) in REJILLA.items():
        a = limpia(nativo(np.array(Image.open(os.path.join(PK, src)).convert('RGBA')), p, x0, y0))
        h, w = a.shape[:2]
        cell = max(w, h) + 2
        out = Image.new('RGBA', (cell, cell))
        ox, oy = (cell - w) // 2, cell - 1 - h
        out.paste(Image.fromarray(a, 'RGBA'), (ox, oy))
        out.save(os.path.join(PK, k + '.png'), optimize=True)
        # el icono: ampliado sin suavizar al múltiplo entero que cabe en 120 px y en medio de 128 x 128
        n = max(1, 120 // max(w, h))
        ic = Image.fromarray(a, 'RGBA').resize((w * n, h * n), Image.NEAREST)
        if max(ic.size) > 120:
            ic = Image.fromarray(a, 'RGBA').resize((round(w * 120 / max(w, h)), round(h * 120 / max(w, h))), Image.LANCZOS)
        icon = Image.new('RGBA', (128, 128))
        icon.paste(ic, ((128 - ic.width) // 2, (128 - ic.height) // 2))
        icon.save(os.path.join(PK, k + '-icono.png'), optimize=True)
        # ax, ay: el centro de su base (ay: unas filas por encima de su borde de abajo, donde pisa)
        print(k, 'cofre de', (w, h), 'px; cell', cell, 'ax', ox + w / 2, 'ay', oy + h - max(1, round(h * 0.06)))


if __name__ == '__main__':
    main()
