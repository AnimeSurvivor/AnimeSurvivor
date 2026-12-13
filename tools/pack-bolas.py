"""Las siete bolas de dragón, de las imágenes de Sergio (13-12-2026: la búsqueda de las bolas de dragón, ver
js/data/bolas.js): assets/pickups/src/bolas/bola-1.png … bola-7.png (pixel art ampliado, de ~1260 px; la de 3 estrellas,
sin transparencia, con el fondo negro).

Sus píxeles no tienen todos el mismo tamaño (unos 35 px de la imagen, algo distintos en cada eje), así que, como con
los cofres (tools/pack-cofres.py), se muestrean en una rejilla más fina que ellos: la bola recortada se parte en
LADO x LADO bloques (unos 3 por cada píxel de verdad) y de cada bloque se queda el color más repetido de su centro (sin
mezclar los de sus bordes). Lo de menos de 128 de opacidad, fuera; en la de fondo negro, el negro puro que toca el borde
de la imagen (no el contorno de la bola, que es marrón muy oscuro).

Salen assets/pickups/bolas/bola-1.png … bola-7.png: la bola en medio de una celda cuadrada de CELDA px, la misma para
las siete (la partida la dibuja con js/bolas.js; el HUD, los resultados y Récords, con <img>).

Y el núcleo que hay que proteger en la grieta dimensional (13-12-2026: «en vez de que salgan enemigos de la grieta pon un
objeto que haya que proteger»): assets/pickups/src/bolas/nucleo.png (pixel art de píxeles desiguales, de ~11 px, sobre
negro con un resplandor). El fondo: lo que se llega desde el borde de la imagen sin cruzar un cambio brusco de color (el
resplandor es un degradado liso; el contorno, la piedra y la hierba tienen bordes duros) y, luego, lo que sigue liso
pegado a eso. Se muestrea igual, en bloques de PASO_NUCLEO px (unos 2 por píxel de verdad), y sale
assets/pickups/bolas/nucleo.png (sin celda: la partida lo dibuja con su base abajo y en medio).

    python3 tools/pack-bolas.py
"""
import os
from collections import deque

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(AQUI, '..', 'assets', 'pickups', 'src', 'bolas')
OUT = os.path.join(AQUI, '..', 'assets', 'pickups', 'bolas')
LADO = 66   # bloques por lado de la bola (unos 3 por píxel de verdad: la bola tiene ~23)
CELDA = 72  # lado de la imagen que sale


def opacidad(a):
    """La máscara de lo que es bola: su canal alfa o, sin él (todo opaco), lo que no es el negro del fondo que toca el
    borde de la imagen."""
    if a[..., 3].min() < 255:
        return a[..., 3] >= 128
    negro = a[..., :3].sum(axis=2) < 30
    h, w = negro.shape
    fuera = np.zeros((h, w), bool)
    q = deque()
    for y in range(h):
        for x in (0, w - 1):
            if negro[y, x] and not fuera[y, x]:
                fuera[y, x] = True; q.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            if negro[y, x] and not fuera[y, x]:
                fuera[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= yy < h and 0 <= xx < w and negro[yy, xx] and not fuera[yy, xx]:
                fuera[yy, xx] = True; q.append((yy, xx))
    return ~fuera


def bola(path):
    a = np.array(Image.open(path).convert('RGBA')).astype(int)
    m = opacidad(a)
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    # (cuadrada, centrada en la bola)
    s = max(y1 - y0, x1 - x0)
    cy, cx = (y0 + y1) / 2, (x0 + x1) / 2
    p = s / LADO
    out = np.zeros((LADO, LADO, 4), np.uint8)
    for j in range(LADO):
        for i in range(LADO):
            ya, yb = int(round(cy - s / 2 + (j + 0.2) * p)), int(round(cy - s / 2 + (j + 0.8) * p))
            xa, xb = int(round(cx - s / 2 + (i + 0.2) * p)), int(round(cx - s / 2 + (i + 0.8) * p))
            ya, xa = max(0, ya), max(0, xa)
            if yb <= ya or xb <= xa:
                continue
            mk = m[ya:yb, xa:xb]
            if mk.mean() < 0.5:
                continue
            blk = a[ya:yb, xa:xb][mk][:, :3]
            _, idx, cnt = np.unique((blk // 8) * 8, axis=0, return_inverse=True, return_counts=True)
            out[j, i, :3] = np.median(blk[idx.ravel() == cnt.argmax()], axis=0)
            out[j, i, 3] = 255
    img = Image.new('RGBA', (CELDA, CELDA))
    img.paste(Image.fromarray(out, 'RGBA'), ((CELDA - LADO) // 2, (CELDA - LADO) // 2))
    return img


PASO_NUCLEO = 5.5


def borde(shape, dy, dx):
    b = np.zeros(shape, bool)
    if dy > 0: b[:dy] = True
    if dy < 0: b[dy:] = True
    if dx > 0: b[:, :dx] = True
    if dx < 0: b[:, dx:] = True
    return b


def fondo_liso(a, umbral=24, paso=3, radio=2):
    """El fondo de una imagen sin transparencia con un resplandor alrededor: lo que se llega desde el borde por píxeles
    sin cambios bruscos cerca (a radio px; cambio, la suma de las diferencias RGB con el de al lado o con el de paso px)."""
    c = a[..., :3].astype(int)
    h, w = c.shape[:2]
    gr = np.zeros((h, w), int)
    for k in (1, paso):
        gr = np.maximum(gr, np.abs(np.roll(c, -k, 0) - c).sum(2))
        gr = np.maximum(gr, np.abs(np.roll(c, -k, 1) - c).sum(2))
    g2 = gr.copy()
    for dy in range(-radio, radio + 1):
        for dx in range(-radio, radio + 1):
            g2 = np.maximum(g2, np.roll(gr, (dy, dx), (0, 1)))
    liso = g2 < umbral
    fuera = np.zeros((h, w), bool)
    q = deque()
    for y in range(h):
        for x in range(w):
            if (y in (0, h - 1) or x in (0, w - 1)) and liso[y, x]:
                fuera[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            if 0 <= yy < h and 0 <= xx < w and liso[yy, xx] and not fuera[yy, xx]:
                fuera[yy, xx] = True; q.append((yy, xx))
    # (el radio deja una franja del resplandor pegada a la figura: fuera lo que sigue liso desde el fondo)
    for _ in range(radio + 2):
        nuevo = np.zeros((h, w), bool)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            vf = np.roll(fuera, (dy, dx), (0, 1)) & ~borde((h, w), dy, dx)
            vc = np.roll(c, (dy, dx), (0, 1))
            nuevo |= vf & (np.abs(vc - c).sum(2) < umbral)
        fuera |= nuevo
    return fuera


def nucleo():
    a = np.array(Image.open(os.path.join(SRC, 'nucleo.png')).convert('RGBA')).astype(int)
    m = ~fondo_liso(a)
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    p = PASO_NUCLEO
    nx, ny = int(round((x1 - x0) / p)), int(round((y1 - y0) / p))
    out = np.zeros((ny, nx, 4), np.uint8)
    for j in range(ny):
        for i in range(nx):
            ya, yb = int(round(y0 + (j + 0.2) * p)), int(round(y0 + (j + 0.8) * p))
            xa, xb = int(round(x0 + (i + 0.2) * p)), int(round(x0 + (i + 0.8) * p))
            mk = m[ya:yb, xa:xb]
            if mk.size == 0 or mk.mean() < 0.5:
                continue
            blk = a[ya:yb, xa:xb][mk][:, :3]
            _, idx, cnt = np.unique((blk // 8) * 8, axis=0, return_inverse=True, return_counts=True)
            out[j, i, :3] = np.median(blk[idx.ravel() == cnt.argmax()], axis=0)
            out[j, i, 3] = 255
    # (fuera los bloques sueltos: con uno o ningún vecino)
    for _ in range(2):
        op = out[..., 3] > 0
        n = sum(np.roll(op, (dy, dx), (0, 1)) & ~borde(op.shape, dy, dx) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        out[op & (n <= 1)] = 0
    op = out[..., 3] > 0
    ys, xs = np.nonzero(op)
    out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(out, 'RGBA').save(os.path.join(OUT, 'nucleo.png'), optimize=True)
    print('nucleo', out.shape[1], 'x', out.shape[0], '->', os.path.join('assets', 'pickups', 'bolas', 'nucleo.png'))


# El altar de invocación (13-12-2026, a petición: «te adjunto una imagen de altar para que la pongas en el desafío del
# altar … intenta que sea un objeto físico, es decir que puedas subir y bajar por sus cuatro lados; también dale animación
# a los cuatro fuegos que tiene alrededor»): assets/pickups/src/bolas/altar.png (1536 x 1024, pixel art de ~9,6 px sobre
# negro con resplandores). El fondo, como el del núcleo (fondo_liso). Los cuatro fuegos de los braseros se quitan (la
# partida los dibuja animados, js/bolas.js): lo que tiene color de fuego por encima del borde de cada brasero sale del
# dibujo (si da al fondo, transparente; si tapa la piedra de detrás, se rellena con los colores de alrededor) y lo de
# dentro del cuenco se oscurece (las brasas). Se muestrea en bloques de PASO_ALTAR px (unos 2 por píxel de verdad).
# Sale assets/pickups/bolas/altar.png; ALTAR_ORIGEN (lo que imprime) va en SS.BUSQUEDA.eventos.altar.img (js/data/bolas.js)
PASO_ALTAR = 4.8
# los braseros, en px de la imagen original: (x0, x1, y0) la caja del fuego, borde: la altura del borde del cuenco (lo
# de encima, fuera), (hx0, hx1, hy1): el hueco del cuenco (lo de fuego de dentro, brasas)
BRASEROS = [
    (316, 468, 190, 321, 336, 446, 356),    # atrás, izquierda
    (1070, 1214, 190, 312, 1090, 1196, 352),  # atrás, derecha
    (346, 530, 470, 606, 376, 502, 650),    # delante, izquierda
    (1004, 1196, 470, 600, 1030, 1166, 648),  # delante, derecha
]


def es_fuego(c):
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    naranja = (r > 110) & (r > g * 1.25) & (b < r * 0.6)
    claro = (r > 200) & (g > 160) & (r - b > 60)
    return naranja | claro


def altar():
    a = np.array(Image.open(os.path.join(SRC, 'altar.png')).convert('RGBA')).astype(int)
    fondo = fondo_liso(a)
    h, w = fondo.shape
    yy, xx = np.mgrid[0:h, 0:w]
    fuego = es_fuego(a[..., :3]) & ~fondo
    tapa = np.zeros((h, w), bool)  # lo que hay que rellenar con la piedra de alrededor
    for x0, x1, y0, borde_y, hx0, hx1, hy1 in BRASEROS:
        caja = (xx >= x0) & (xx < x1) & (yy >= y0)
        encima = fuego & caja & (yy < borde_y)
        # (lo que da al fondo, fondo: se busca desde él por lo que es fuego de encima)
        q = deque((y, x) for y, x in zip(*np.nonzero(encima)) if any(0 <= y + dy < h and 0 <= x + dx < w and fondo[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))))
        for y, x in q: fondo[y, x] = True
        while q:
            y, x = q.popleft()
            for y2, x2 in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                if 0 <= y2 < h and 0 <= x2 < w and encima[y2, x2] and not fondo[y2, x2]:
                    fondo[y2, x2] = True; q.append((y2, x2))
        tapa |= encima & ~fondo
        # dentro del cuenco: brasas (rojo oscuro, más claro donde el fuego era más claro)
        dentro = fuego & (xx >= hx0) & (xx < hx1) & (yy >= borde_y) & (yy < hy1)
        lum = a[..., :3].sum(2) / 765.0
        k = np.clip(lum, 0, 1)[dentro]
        a[dentro, 0] = (70 + 70 * k).astype(int); a[dentro, 1] = (22 + 22 * k).astype(int); a[dentro, 2] = (14 + 10 * k).astype(int)
    # rellenar lo tapado: cada vuelta, lo que toca algo conocido toma la media de sus vecinos conocidos
    conocido = ~fondo & ~tapa
    c = a[..., :3].astype(float)
    for _ in range(80):
        pend = tapa & ~conocido
        if not pend.any(): break
        suma = np.zeros((h, w, 3)); n = np.zeros((h, w))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy == 0 and dx == 0: continue
                v = np.roll(conocido, (dy, dx), (0, 1)) & ~borde((h, w), dy, dx)
                suma += np.roll(c, (dy, dx), (0, 1)) * v[..., None]; n += v
        nuevo = pend & (n > 0)
        c[nuevo] = suma[nuevo] / n[nuevo][:, None]
        conocido |= nuevo
    a[..., :3] = c.astype(int)
    m = ~fondo
    ys, xs = np.nonzero(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    p = PASO_ALTAR
    nx, ny = int(round((x1 - x0) / p)), int(round((y1 - y0) / p))
    out = np.zeros((ny, nx, 4), np.uint8)
    for j in range(ny):
        for i in range(nx):
            ya, yb = int(round(y0 + (j + 0.2) * p)), int(round(y0 + (j + 0.8) * p))
            xa, xb = int(round(x0 + (i + 0.2) * p)), int(round(x0 + (i + 0.8) * p))
            mk = m[ya:yb, xa:xb]
            if mk.size == 0 or mk.mean() < 0.5:
                continue
            blk = a[ya:yb, xa:xb][mk][:, :3]
            _, idx, cnt = np.unique((blk // 8) * 8, axis=0, return_inverse=True, return_counts=True)
            out[j, i, :3] = np.median(blk[idx.ravel() == cnt.argmax()], axis=0)
            out[j, i, 3] = 255
    for _ in range(2):
        op = out[..., 3] > 0
        n = sum(np.roll(op, (dy, dx), (0, 1)) & ~borde(op.shape, dy, dx) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        out[op & (n <= 1)] = 0
    Image.fromarray(out, 'RGBA').save(os.path.join(OUT, 'altar.png'), optimize=True)
    print('altar', out.shape[1], 'x', out.shape[0], '-> assets/pickups/bolas/altar.png · ALTAR_ORIGEN', [int(x0), int(y0)], 'paso', p)


def main():
    os.makedirs(OUT, exist_ok=True)
    for n in range(1, 8):
        img = bola(os.path.join(SRC, 'bola-%d.png' % n))
        img.save(os.path.join(OUT, 'bola-%d.png' % n), optimize=True)
        print('bola', n, '->', os.path.join('assets', 'pickups', 'bolas', 'bola-%d.png' % n))
    nucleo()
    altar()


if __name__ == '__main__':
    main()
