# Arte de una habilidad especial (assets/specials/<carpeta>/), desde los PNG con fondo transparente que llegan de la IA
# (10-12-2026, con la Arena Protectora de Gaara). Necesita Python 3 y Pillow (pip install pillow).
#
# Las dos cosas que hace limpian antes el fondo: esas imágenes traen el fondo «quitado» pero no del todo (píxeles casi
# transparentes, con alfa 1-23, rojos y amarillos alrededor del dibujo, que se ven al ampliarlo o al teñirlo) y el
# dibujo casi opaco (alfa ~250). Por debajo de 24, transparente; desde 200, opaco; en medio (el borde), como venía.
#
#  icono: el icono de la habilidad (icono.png, 128 px): el dibujo recortado a lo que ocupa, centrado en un cuadrado
#         con un poco de aire y reducido con suavizado.
#     python tools/pack-especial.py icono assets/specials/arena-gaara/src/icono.png assets/specials/arena-gaara/icono.png
#
#  recorte: el dibujo recortado a lo que ocupa y reducido a --size px de ancho, sin cuadrarlo (lo que se dibuja encima
#         del personaje: los ojos del Modo Sabio y del Mangekyō Sharingan).
#     python tools/pack-especial.py recorte assets/specials/modo-sabio/src/modo-sabio.png assets/specials/modo-sabio/ojos.png --size 240
#
#  tira:  una hoja de fotogramas en cuadrícula (cols × rows, de izquierda a derecha y de arriba abajo) pasada a una tira
#         de celdas cuadradas de --cell px, una al lado de la otra (como las de tools/pack-strip.ps1, para FX.pixCell en
#         js/sprites/fx.js). Cada fotograma se queda donde estaba a lo ancho en su casilla, pero apoyado en la misma fila
#         de abajo que los demás (en la hoja, cada fila de fotogramas acaba a una altura distinta: así no salta al pasar
#         de una a otra). Dice la fila del suelo y lo más alto que llega el dibujo, para anclarlo en el juego.
#     python tools/pack-especial.py tira assets/specials/arena-gaara/src/barrera.png assets/specials/arena-gaara/barrera.png --cols 5 --rows 2 --cell 200
#         --sin-amarillo: para buscar dónde se apoya cada fotograma no cuenta los píxeles amarillos (rayos y chispas que
#         salen por debajo del dibujo en algunos fotogramas: así no lo suben en esos; la nube de Zeus, 10-12-2026)
import argparse, math
from PIL import Image
import numpy as np

CUT, SOLID = 24, 200


def clean(im):
    a = np.array(im.convert('RGBA'))
    al = a[..., 3]
    al[al < CUT] = 0
    al[al >= SOLID] = 255
    a[al == 0] = 0
    return Image.fromarray(a, 'RGBA')


def shrink(im, w, h):
    # reducir con el alfa premultiplicado (si no, el color de los píxeles transparentes ensucia el borde)
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')


def icono(src, out, size, margin):
    im = clean(Image.open(src))
    x0, y0, x1, y1 = im.getbbox()
    w, h = x1 - x0, y1 - y0
    side = math.ceil(max(w, h) * (1 + 2 * margin))
    sq = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    sq.paste(im.crop((x0, y0, x1, y1)), ((side - w) // 2, (side - h) // 2))
    shrink(sq, size, size).save(out, optimize=True)
    print(f'{out}: {size} x {size} (el dibujo, {w} x {h} px del original)')


def recorte(src, out, size):
    im = clean(Image.open(src))
    im = im.crop(im.getbbox())
    h = max(1, round(im.height * size / im.width))
    shrink(im, size, h).save(out, optimize=True)
    print(f'{out}: {size} x {h}')


def tira(src, out, cols, rows, cell, pad, no_yellow=False):
    im = clean(Image.open(src))
    W, H = im.size
    cw, ch = W / cols, H / rows
    px = np.array(im).astype(int)
    al = px[..., 3]
    # dónde se apoya: lo más bajo del dibujo (sin los amarillos, con --sin-amarillo)
    body = al > 0
    if no_yellow:
        r, g, b = px[..., 0], px[..., 1], px[..., 2]
        body &= ~((r - b > 50) & (g - b > 40))  # (amarillos, también los oscuros del borde)
    side = math.ceil(max(cw, ch)) + 2 * pad
    base = side - pad  # la fila del suelo en la celda grande
    frames, top = [], side
    for r in range(rows):
        for c in range(cols):
            gx0, gy0 = round(c * cw), round(r * ch)
            gx1, gy1 = round((c + 1) * cw), round((r + 1) * ch)
            ys, xs = np.nonzero(al[gy0:gy1, gx0:gx1])
            if not len(ys):
                continue
            yb, _ = np.nonzero(body[gy0:gy1, gx0:gx1])
            bottom = yb.max() if len(yb) else ys.max()
            big = Image.new('RGBA', (side, side), (0, 0, 0, 0))
            dx = (side - (gx1 - gx0)) // 2
            dy = base - 1 - bottom
            big.paste(im.crop((gx0, gy0, gx1, gy1)), (dx, dy))
            top = min(top, ys.min() + dy)
            frames.append(shrink(big, cell, cell))
    strip = Image.new('RGBA', (cell * len(frames), cell), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        strip.paste(f, (i * cell, 0))
    strip.save(out, optimize=True)
    k = cell / side
    print(f'{out}: {len(frames)} fotogramas de {cell} x {cell}; suelo en la fila {base * k:.1f}, '
          f'lo más alto en la {top * k:.1f} (alto del dibujo: {(base - top) * k:.1f} px de la celda)')


ap = argparse.ArgumentParser()
ap.add_argument('modo', choices=['icono', 'recorte', 'tira'])
ap.add_argument('src')
ap.add_argument('out')
ap.add_argument('--size', type=int, default=128)
ap.add_argument('--margin', type=float, default=0.02)
ap.add_argument('--cols', type=int, default=5)
ap.add_argument('--rows', type=int, default=2)
ap.add_argument('--cell', type=int, default=200)
ap.add_argument('--pad', type=int, default=4)
ap.add_argument('--sin-amarillo', dest='no_yellow', action='store_true')
a = ap.parse_args()
if a.modo == 'icono':
    icono(a.src, a.out, a.size, a.margin)
elif a.modo == 'recorte':
    recorte(a.src, a.out, a.size)
else:
    tira(a.src, a.out, a.cols, a.rows, a.cell, a.pad, a.no_yellow)
