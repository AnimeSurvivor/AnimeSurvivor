"""Anime Survivor — prepara el mapa nuevo de la Aldea de Konoha (12-12-2026).

Lee los originales del usuario (assets/terrain/src/KONOHA/, por categorías: 1 Árboles, 2 Elementos naturales, 3 Rocas,
4 Terreno y 5 Vegetación) y deja en assets/terrain/konoha/ lo que usa js/terrain.js, todo en la rejilla de 32 x 32 px
del juego (1 px de la imagen = 1 px del juego; el personaje mide unos 56 px de alto):
  - hierba.png, tierra.png: los suelos, de 256 x 256 (un sector), que se repiten sin juntas, de las capturas Hierba lisa
    y Tierra con matojos (sin sus matojos y piedrecitas, que van al atlas: ver suelos; la tierra, en color arena de
    playa: ver arena).
  - elementos.png: un atlas con todos los elementos (árboles, setas, troncos, rocas, manchas, arbustos, hierbas, y los
    matojos y piedrecitas de la tierra) y la textura de la cara de los muros (de las Paredes: ver muro_textures), cada
    uno en una casilla de 32 x 32 o de varias (64 x 64, 96 x 96, 64 x 32...), con el dibujo reducido, centrado abajo y con el borde nítido. Las hojas con varios dibujos (setas, troncos, paredes, manchas, arbustos) se
    recortan por piezas (las manchas sueltas de un dibujo se juntan con su pieza).
  - liquidos/electricidad.png: los charcos de electricidad (el agua con otros colores: ver electricidad).
  - Y en js/terrain.js (KONOHA_ATLAS, entre las marcas <atlas-konoha>) dónde está cada uno en el atlas, sus baldosas,
    sus pies y su caja de colisión (las paredes en forma de L, T o cruz, en varias partes: ver parts_of).
Uso: python3 tools/pack-konoha.py (con Pillow y numpy). Para ver los recortes: python3 tools/pack-konoha.py --ver <carpeta>
"""
import json
import os
import sys

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets', 'terrain', 'src', 'KONOHA')
OUT = os.path.join(ROOT, 'assets', 'terrain', 'konoha')
T = 32  # la baldosa

# Suelos (desde el 12-12-2026; ver suelos): sus originales. (Hasta entonces eran Hierba principal, Hierba oscura y Tierra,
# de 96 x 96, con las plantas de la hierba sueltas: siguen en la carpeta, sin usar)
SUELOS = {'hierba': '4 Terreno/Hierba lisa.png', 'tierra': '4 Terreno/Tierra con matojos.png'}
SUELO_N = 256  # lado de las texturas (px; el de un sector del mapa: así no se repiten dentro de él)

# Elementos sueltos: id -> (original, casillas de ancho, casillas de alto)
# (los cuatro árboles de antes, Árbol con copa irregular, grande, mediano y pequeño, siguen en la carpeta, sin usar:
# desde el 12-12-2026 por la tarde, todos son el Árbol pixel art del usuario; ver arbol)
SUELTOS = {
    'roca-grande': ('3 Rocas/Roca grande.png', 2, 2),
    'roca-mediana': ('3 Rocas/Roca mediana.png', 1, 1),
    'hierba-alta': ('5 Vegetación/Hierba alta.png', 1, 1),
    # (la pequeña, a 3/4 de su casilla: en el original es bastante más pequeña que la alta)
    'hierba-pequena': ('5 Vegetación/Hierba pequeño.png', 1, 1, 0.75),
}

# Pixel art del usuario (12-12-2026: «quita todos los elementos menos los árboles y vamos a añadir estas rocas y este
# tipo de hierba, que se vean como en el conjunto» de una captura de otro juego: campos de hierba alta en la rejilla,
# alrededor de los árboles): sus imágenes son pixel art ampliado (unos 26 y 33 px de la imagen por píxel); se reducen a
# sus píxeles (pixel_nativo) y se amplían x PIXEL_K (así sus píxeles son de 2 px del juego y caben en la rejilla como en
# la captura; la segunda hierba, la de ahora, no: ver hierba_campo). id -> original
PIXEL_K = 2
PIXEL = {
    'roca-musgo': '3 Rocas/Roca con musgo.png',  # (en 2 x 2 casillas)
    # (12-12-2026 por la tarde, Sergio: «cambia todos los árboles por estos»: su árbol en pixel art, en 3 x 4 casillas;
    # ver arbol)
    'arbol': '1 Árboles/Árbol pixel art.png',
    # (12-12-2026 por la tarde: «añade estos árboles más pequeños por alrededor»: ver pino)
    'pino': '1 Árboles/Pino pixel art.png',
    # (desde el 12-12-2026 por la tarde, la segunda que mandó: «cambia el diseño de la hierba por este»; esta, a 1 px
    # del juego por píxel: ver hierba_campo)
    'hierba-campo': '5 Vegetación/Hierba de campo 2.png',
}
# La rejilla de los píxeles de las que pixel_nativo no saca bien sola (la Hierba de campo 2: sus briznas en diagonal
# confunden las filas): id -> (ancho y alto de un píxel, en px de la imagen; dónde empieza la primera columna y la
# primera fila). Medida buscando la rejilla con los bloques más lisos (de color más igual por dentro)
PIXEL_REJILLA = {'hierba-campo': (17.8, 18.0, 4.8, 14.0), 'pino': (33.5, 33.5, 1.0, 6.0)}

# Hojas con varios dibujos: id -> (original, px del juego por px del original (la misma para todas las piezas de la
# hoja, para que salgan a la misma escala), separación máxima (px del original) para juntar manchas sueltas a su pieza)
HOJAS = {
    'seta': ('2 Elementos naturales/Colección de setas pixel art.png', 32 / 440, 24),
    'tronco': ('2 Elementos naturales/Troncos caídos.png', 64 / 805, 24),
    'pared': ('4 Terreno/Paredes.png', 64 / 216, 12),
    'mancha': ('4 Terreno/Pequeñas manchas.png', 1 / 8, 24),
    'arbusto': ('5 Vegetación/Arbustos.png', 32 / 460, 24),
}


def load(path):
    return Image.open(os.path.join(SRC, path)).convert('RGBA')


def mask_of(im, th=128):
    return np.array(im.getchannel('A')) >= th


def components(mask, gap):
    """Piezas de una hoja: grupos de píxeles opacos, juntando los que están a menos de gap px. Devuelve cajas
    (x0, y0, x1, y1), en orden de lectura (por filas, de izquierda a derecha)."""
    f = 4
    h, w = mask.shape
    small = mask[: h - h % f, : w - w % f].reshape(h // f, f, w // f, f).any(axis=(1, 3))
    # dilatación de gap / 2 px (en la rejilla reducida)
    r = max(1, int(round(gap / 2 / f)))
    d = small.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            d |= np.roll(np.roll(small, dy, 0), dx, 1)
    H, W = d.shape
    lab = np.zeros((H, W), np.int32)
    n = 0
    boxes = []
    for y in range(H):
        for x in range(W):
            if d[y, x] and not lab[y, x]:
                n += 1
                st = [(y, x)]
                lab[y, x] = n
                x0, y0, x1, y1 = x, y, x, y
                while st:
                    cy, cx = st.pop()
                    x0, y0, x1, y1 = min(x0, cx), min(y0, cy), max(x1, cx), max(y1, cy)
                    for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                        if 0 <= ny < H and 0 <= nx < W and d[ny, nx] and not lab[ny, nx]:
                            lab[ny, nx] = n
                            st.append((ny, nx))
                boxes.append((x0, y0, x1, y1))
    out = []
    for (x0, y0, x1, y1) in boxes:
        X0, Y0, X1, Y1 = x0 * f, y0 * f, (x1 + 1) * f, (y1 + 1) * f
        sub = mask[Y0:Y1, X0:X1]
        if sub.sum() < 400:  # motas
            continue
        ys, xs = np.nonzero(sub)
        out.append((X0 + xs.min(), Y0 + ys.min(), X0 + xs.max() + 1, Y0 + ys.max() + 1))
    # orden de lectura: por filas (las que se solapan en vertical son la misma fila)
    out.sort(key=lambda b: (b[1] + b[3]) / 2)
    rows = []
    for b in out:
        if rows and b[1] < rows[-1][-1][3] - (rows[-1][-1][3] - rows[-1][-1][1]) * 0.4:
            rows[-1].append(b)
        else:
            rows.append([b])
    return [b for row in rows for b in sorted(row, key=lambda b: b[0])]


def shrink(im, w, h):
    """Reduce un dibujo (RGBA) a w x h con el borde nítido: el color, promediado solo con los píxeles opacos (para que
    el borde no se oscurezca con el fondo), y la transparencia, todo o nada."""
    a = np.array(im.getchannel('A')).astype(np.float32) / 255
    rgb = np.array(im.convert('RGB')).astype(np.float32)
    pre = Image.fromarray(np.dstack([rgb * a[..., None], a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    # (premultiplicado: se reduce el color ya multiplicado por su opacidad y luego se divide)
    pr = np.array(pre.resize((w, h), Image.BOX)).astype(np.float32)
    al = pr[..., 3] / 255
    col = np.where(al[..., None] > 0.01, pr[..., :3] / np.maximum(al[..., None], 0.01), 0)
    alpha = np.where(al >= 0.5, 255, 0)
    return Image.fromarray(np.dstack([col.clip(0, 255), alpha]).astype(np.uint8), 'RGBA')


def fit(im, tw, th, k=1.0):
    """El dibujo (ya recortado) reducido para que quepa en tw x th casillas (por k), centrado abajo en su lienzo."""
    W, H = tw * T, th * T
    s = min(W / im.width, H / im.height) * k
    w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
    out = Image.new('RGBA', (W, H))
    out.paste(shrink(im, w, h), ((W - w) // 2, H - h))
    return out


def crop_alpha(im):
    m = mask_of(im)
    ys, xs = np.nonzero(m)
    return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))


def sheet_pieces(key):
    path, s, gap = HOJAS[key]
    im = load(path)
    m = mask_of(im)
    out = []
    for (x0, y0, x1, y1) in components(m, gap):
        pc = im.crop((x0, y0, x1, y1))
        # solo los píxeles de esa pieza (no los de una vecina que asome en la caja)
        w, h = max(1, round(pc.width * s)), max(1, round(pc.height * s))
        tw, th = -(-w // T), -(-h // T)
        W, H = tw * T, th * T
        can = Image.new('RGBA', (W, H))
        can.paste(shrink(pc, w, h), ((W - w) // 2, H - h))
        out.append(can)
    return out


def clean(sp, min_px=8):
    """Quita las motas sueltas (grupos de menos de min_px píxeles opacos) de un dibujo ya reducido."""
    a = np.array(sp)
    m = a[..., 3] > 0
    H, W = m.shape
    seen = np.zeros_like(m)
    for y in range(H):
        for x in range(W):
            if m[y, x] and not seen[y, x]:
                st, grp = [(y, x)], []
                seen[y, x] = True
                while st:
                    cy, cx = st.pop()
                    grp.append((cy, cx))
                    for ny in (cy - 1, cy, cy + 1):
                        for nx in (cx - 1, cx, cx + 1):
                            if 0 <= ny < H and 0 <= nx < W and m[ny, nx] and not seen[ny, nx]:
                                seen[ny, nx] = True
                                st.append((ny, nx))
                if len(grp) < min_px:
                    for cy, cx in grp:
                        a[cy, cx, 3] = 0
    return Image.fromarray(a, 'RGBA')


def opaque(sp):
    return np.array(sp)[..., 3] > 0


def brown(sp):
    a = np.array(sp).astype(int)
    return (a[..., 3] > 0) & (a[..., 0] > a[..., 1] + 12) & (a[..., 0] > a[..., 2] + 12)


# Caja de colisión del tronco de los árboles (ancho en px del juego; alto: de 6 px por encima de los pies a 2 por debajo)
TRONCO = {'arbol': 14, 'arbol-2': 14, 'pino': 10, 'pino-2': 10}


def parts_of(k, sp):
    """Las partes en que se dibuja un elemento, cada una con su punto de apoyo (sus pies: por él se ordena con los
    personajes) y su caja de colisión (respecto a los pies; None, se atraviesa). Casi todos, una parte; las paredes, una
    por cada tramo de columnas con el mismo borde de abajo (las de forma de L, T o cruz, varias: así un personaje que
    está delante de un brazo y detrás de otro se ve bien)."""
    m = opaque(sp)
    H, W = m.shape
    ys, xs = np.nonzero(m)
    bottom = int(ys.max())
    if k.startswith('pared'):
        col_bot = [int(np.nonzero(m[:, x])[0].max()) if m[:, x].any() else -1 for x in range(W)]
        col_top = [int(np.nonzero(m[:, x])[0].min()) if m[:, x].any() else -1 for x in range(W)]
        groups = []
        for x in range(W):
            if col_bot[x] < 0:
                continue
            if groups and groups[-1][1] == x and abs(col_bot[x] - col_bot[x - 1]) <= 6:
                groups[-1][1] = x + 1
                groups[-1][2] = max(groups[-1][2], col_bot[x])
            else:
                groups.append([x, x + 1, col_bot[x]])
        # (los tramos muy estrechos, del contorno de una esquina, se juntan con el vecino de borde de abajo más parecido)
        while len(groups) > 1:
            i = next((i for i, g in enumerate(groups) if g[1] - g[0] < 10), None)
            if i is None:
                break
            g = groups[i]
            nb = [j for j in (i - 1, i + 1) if 0 <= j < len(groups)]
            j = min(nb, key=lambda j: abs(groups[j][2] - g[2]))
            o = groups[j]
            o[0], o[1] = min(o[0], g[0]), max(o[1], g[1])
            groups.pop(i)
        merged = groups
        ar = np.array(sp).astype(int)
        green = (ar[..., 1] > ar[..., 0] + 12) & (ar[..., 1] > ar[..., 2])
        out = []
        for x0, x1, _ in merged:
            gb = max(col_bot[x] for x in range(x0, x1))
            gt = min(col_top[x] for x in range(x0, x1) if col_top[x] >= 0)
            # alto de la pared de tierra (lo marrón por debajo de la hierba), la mediana de sus columnas
            cl = []
            for x in range(x0, x1):
                y = col_bot[x]
                n = 0
                while y >= 0 and m[y, x] and (not green[y, x] or n < 3):
                    y -= 1
                    n += 1
                cl.append(n)
            cliff = int(np.median(cl))
            ay = gb
            out.append({'x0': x0, 'x1': x1, 'ay': ay, 'box': [x0 + 2 - (x0 + x1) // 2, gt + cliff - ay, x1 - 2 - (x0 + x1) // 2, 0], 'ax': (x1 - x0) // 2})
        return out
    if k in TRONCO:
        b = brown(sp)
        rows = b[int(H * 0.72): int(H * 0.92)]
        cx = int(round(np.nonzero(rows.any(axis=0))[0].mean())) if rows.any() else W // 2
        w = TRONCO[k]
        return [{'x0': 0, 'x1': W, 'ay': bottom - 1, 'ax': cx, 'box': [-(w // 2), -6, w // 2, 2]}]
    if k.startswith(('roca', 'tronco')):
        # la base: lo opaco de la mitad de abajo, un poco por dentro
        low = m[bottom - int((bottom - ys.min()) * 0.5): bottom + 1]
        cols = np.nonzero(low.any(axis=0))[0]
        x0, x1 = int(cols.min()) + 3, int(cols.max()) - 3
        cx = W // 2
        top = bottom - int((bottom - ys.min()) * 0.45)
        return [{'x0': 0, 'x1': W, 'ay': bottom - 1, 'ax': cx, 'box': [x0 - cx, top - bottom, x1 - cx, 1]}]
    return [{'x0': 0, 'x1': W, 'ay': bottom - 1, 'ax': W // 2, 'box': None}]


# Muros (los bloques de hierba con su pared de tierra, en formaciones que hace js/terrain.js): de la pared larga de
# Paredes (a la escala de HOJAS), su cara (filas 24-63: el borde de hierba que cuelga, la pared de piedra y su contorno de
# abajo), sin los extremos redondeados, a MURO_K (queda de 32 px: una baldosa) y repetida en espejo de lado para que case
# al ponerla en mosaico. (La cima de los muros es la Hierba principal teñida: ver js/terrain.js; un recorte de la de las
# Paredes, repetido, hacía rayas)
MURO_K = 0.8


def muro_textures(sp):
    m = opaque(sp)
    xs = np.nonzero(m.any(axis=0))[0]
    x0, x1 = int(xs.min()) + 10, int(xs.max()) - 10
    cara = sp.crop((x0, 24, x1, 64))
    k = MURO_K
    cara = cara.resize((round(cara.width * k), 32), Image.BOX)
    def mirror_x(im):
        o = Image.new('RGBA', (im.width * 2, im.height))
        o.paste(im, (0, 0))
        o.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (im.width, 0))
        return o
    return {'muro-cara': mirror_x(cara)}


# Charcos de electricidad: el agua (assets/terrain/liquidos/agua.png) con otros colores, por lo claro de cada píxel
# (por su puesto entre todos: lo más oscuro, violeta; las crestas, azul eléctrico, celeste y, las más claras, amarillo)
ELEC = [(0.0, (46, 26, 112)), (0.45, (70, 40, 160)), (0.7, (96, 64, 214)), (0.84, (70, 160, 255)), (0.93, (140, 232, 255)), (0.975, (255, 240, 120)), (1.0, (255, 255, 230))]


# Los suelos (12-12-2026, el usuario: «cambia la superficie del juego para que sea como esta [Hierba lisa] y que contraste
# con esta otra [Tierra con matojos]; prioriza la simpleza y la calidad», como el suelo nevado de otro juego): sus dos
# imágenes son capturas de pixel art ampliado (unos 2,5 px de la captura por píxel). Se reducen a sus píxeles (nativo) y
# de cada una se hace una textura de SUELO_N x SUELO_N que se repite sin juntas (quilt). A la tierra se le quitan antes
# los matojos y las piedrecitas (rellenar), que se guardan aparte como dibujos (matojo-N y piedra-N, en el atlas):
# js/terrain.js pone unos pocos sueltos sobre la tierra.
def dil(m, k=1):
    o = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o


def nativo(path):
    """Los píxeles de una captura de pixel art ampliado: los bordes de sus bloques (donde cambia el color en muchas
    filas o columnas) y, de cada bloque, su color (la mediana). Sin la fila y la columna de cada lado (bloques a medias)."""
    a = np.array(Image.open(os.path.join(SRC, path)).convert('RGB')).astype(int)
    h, w, _ = a.shape

    def bordes(cnt, n):
        b = sorted({0, n} | {i + 1 for i in range(len(cnt)) if cnt[i] > cnt.max() * 0.25})
        return list(zip(b[:-1], b[1:]))
    bx = bordes((np.abs(np.diff(a, axis=1)).sum(2) > 12).sum(0), w)
    by = bordes((np.abs(np.diff(a, axis=0)).sum(2) > 12).sum(1), h)
    out = np.array([[np.median(a[y0:y1, x0:x1].reshape(-1, 3), axis=0) for x0, x1 in bx] for y0, y1 in by])
    return out[1:-1, 1:-1].astype(np.uint8)


def plano(X, r=8, k=0.8):
    """Sin (casi: k) las manchas de luz grandes de la muestra (unas columnas más oscuras), que al repetirse se notarían."""
    X = X.astype(float)
    L = X.mean(2)
    c = np.pad(np.pad(L, r, mode='reflect').cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    n = 2 * r + 1
    B = (c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n]) / n / n
    return np.clip(X * ((L.mean() / B) ** k)[..., None] + 0.5, 0, 255).astype(np.uint8)


def corte(e):
    """El camino de arriba abajo por una franja de errores e (filas x columnas) que menos suma (cada paso, a una columna
    de distancia como mucho): por él se cose un trozo con lo que ya había."""
    L, O = e.shape
    c = e.copy()
    back = np.zeros((L, O), int)
    for r in range(1, L):
        for k in range(O):
            lo = max(0, k - 1)
            m = int(np.argmin(c[r - 1, lo:k + 2])) + lo
            back[r, k] = m
            c[r, k] += c[r - 1, m]
    p = np.zeros(L, int)
    p[-1] = int(np.argmin(c[-1]))
    for r in range(L - 1, 0, -1):
        p[r - 1] = back[r, p[r]]
    return p


def quilt(muestras, N, B, O, seed, tol=0.05):
    """Image quilting (Efros y Freeman) en un toro: una textura de N x N que se repite sin juntas. Trozos de B x B de las
    muestras, cada uno a B - O del anterior, el que mejor casa (de los que casan casi igual de bien, uno al azar) con lo
    ya puesto en su solape de O px (también con la primera columna y la primera fila, al dar la vuelta), y cosido por el
    camino de menos diferencia (corte)."""
    rng = np.random.default_rng(seed)
    st = B - O
    assert N % st == 0, (N, st)
    n = N // st
    cands = np.array([X[y:y + B, x:x + B] for X in muestras for y in range(X.shape[0] - B + 1) for x in range(X.shape[1] - B + 1)], float)
    out = np.zeros((N, N, 3))
    fill = np.zeros((N, N), bool)
    for j in range(n):
        for i in range(n):
            ys, xs = (j * st + np.arange(B)) % N, (i * st + np.arange(B)) % N
            Tg, M = out[np.ix_(ys, xs)], fill[np.ix_(ys, xs)]
            if M.any():
                d = (((cands - Tg) ** 2).sum(-1) * M).sum((1, 2))
                P = cands[rng.choice(np.flatnonzero(d <= d.min() * (1 + tol) + 1e-6))]
            else:
                P = cands[rng.integers(len(cands))]
            E = ((P - Tg) ** 2).sum(-1)
            keep = np.zeros((B, B), bool)
            if M[:, :O].all():
                for r, c in enumerate(corte(E[:, :O])):
                    keep[r, :c] = True
            if M[:, B - O:].all():
                for r, c in enumerate(corte(E[:, B - O:])):
                    keep[r, B - O + c + 1:] = True
            if M[:O].all():
                for r, c in enumerate(corte(E[:O].T)):
                    keep[:c, r] = True
            if M[B - O:].all():
                for r, c in enumerate(corte(E[B - O:].T)):
                    keep[B - O + c + 1:, r] = True
            keep &= M
            out[np.ix_(ys, xs)] = np.where(keep[..., None], Tg, P)
            fill[np.ix_(ys, xs)] = True
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def rellenar(img, mask, k=3, seed=2, tol=0.1):
    """Rellena lo marcado con textura de la propia imagen (Efros y Leung): de fuera hacia dentro, cada píxel, el centro
    de la ventana limpia de (2k+1)² que mejor casa con lo que ya se conoce alrededor."""
    rng = np.random.default_rng(seed)
    A = img.astype(float).copy()
    M = mask.copy()
    h, w, _ = A.shape
    W = 2 * k + 1
    pos = [(y, x) for y in range(k, h - k) for x in range(k, w - k) if not mask[y - k:y + k + 1, x - k:x + k + 1].any()]
    win = np.array([A[y - k:y + k + 1, x - k:x + k + 1] for y, x in pos])
    cen = np.array([A[y, x] for y, x in pos])
    Ap = np.pad(A, ((k, k), (k, k), (0, 0)), mode='reflect')
    Kp = np.pad(~M, ((k, k), (k, k)), mode='constant')
    while M.any():
        ys, xs = np.nonzero(M)
        cnt = np.array([Kp[y:y + W, x:x + W].sum() for y, x in zip(ys, xs)])
        for o in np.argsort(-cnt)[:max(1, len(ys) // 8)]:
            y, x = ys[o], xs[o]
            K = Kp[y:y + W, x:x + W].astype(float)
            d = (((win - Ap[y:y + W, x:x + W]) ** 2).sum(-1) * K).sum((1, 2)) / max(K.sum(), 1)
            v = cen[rng.choice(np.flatnonzero(d <= d.min() * (1 + tol) + 1e-6))]
            A[y, x] = v
            Ap[y + k, x + k] = v
            Kp[y + k, x + k] = True
            M[y, x] = False
    return np.clip(A + 0.5, 0, 255).astype(np.uint8)


def pixel_nativo(path, rejilla=None):
    """Los píxeles de un pixel art ampliado a un tamaño no entero (y no del todo regular): el periodo y la fase de su
    rejilla (de los sitios donde cambia el color, por columnas y por filas; o la dada, ver PIXEL_REJILLA) y, de cada
    bloque, la mediana de su centro."""
    a = np.array(load(path)).astype(int)
    if rejilla:
        px, py, x0, y0 = rejilla
        nx, ny = int((a.shape[1] - x0) // px), int((a.shape[0] - y0) // py)
        out = np.zeros((ny, nx, 4), np.uint8)
        for j in range(ny):
            for i in range(nx):
                blk = a[int(round(y0 + (j + 0.25) * py)):int(round(y0 + (j + 0.75) * py)), int(round(x0 + (i + 0.25) * px)):int(round(x0 + (i + 0.75) * px))]
                out[j, i] = np.median(blk.reshape(-1, 4), axis=0)
        return out

    def rejilla(cnt):
        pos = np.flatnonzero(cnt > cnt.max() * 0.2)
        w = cnt[pos]
        best = None
        for p in np.arange(8, 48, 0.02):
            z = (w * np.exp(2j * np.pi * (pos % p) / p)).sum() / w.sum()
            if best is None or abs(z) > best[0] + 1e-9:
                best = (abs(z), p, (np.angle(z) % (2 * np.pi)) / (2 * np.pi) * p)
        return best[1], best[2]
    px, fx = rejilla((np.abs(np.diff(a[..., :3], axis=1)).sum(2) > 30).sum(0))
    py, fy = rejilla((np.abs(np.diff(a[..., :3], axis=0)).sum(2) > 30).sum(1))
    p = (px + py) / 2
    x0, y0 = (fx + 1) % p, (fy + 1) % p
    nx, ny = int((a.shape[1] - x0) // p), int((a.shape[0] - y0) // p)
    out = np.zeros((ny, nx, 4), np.uint8)
    for j in range(ny):
        for i in range(nx):
            blk = a[int(round(y0 + (j + 0.25) * p)):int(round(y0 + (j + 0.75) * p)), int(round(x0 + (i + 0.25) * p)):int(round(x0 + (i + 0.75) * p))]
            out[j, i] = np.median(blk.reshape(-1, 4), axis=0)
    return out


def recorta(a, m):
    ys, xs = np.nonzero(m)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def roca_musgo():
    a = pixel_nativo(PIXEL['roca-musgo'])
    a, m = recorta(a, a[..., 3] >= 128)
    a = a.copy()
    a[..., 3] = np.where(m, 255, 0)
    im = Image.fromarray(a, 'RGBA')
    im = im.resize((im.width * PIXEL_K, im.height * PIXEL_K), Image.NEAREST)
    out = Image.new('RGBA', (2 * T, 2 * T))
    out.paste(im, ((2 * T - im.width) // 2, 2 * T - im.height))
    return out


# El árbol del usuario (12-12-2026 por la tarde, «cambia todos los árboles por estos»): sus píxeles (unos 33 px de la
# imagen por píxel: 32 x 38), sin el halo de la imagen (los bloques de menos de 100 de opacidad, a medias en el borde:
# fuera; los demás, opacos), a x ARBOL_K (píxeles de 3 px del juego: a x 2, como la Roca con musgo, quedaba casi de su
# tamaño y poco más alto que los personajes; así es de unas 3 baldosas, como los árboles grandes de antes), abajo y en
# medio de 3 x 4 casillas. En el mapa va tal cual (arbol) y en espejo (arbol-2)
ARBOL_K = 3


def arbol():
    a = pixel_nativo(PIXEL['arbol'])
    a, m = recorta(a, a[..., 3] >= 100)
    a = a.copy()
    a[..., 3] = np.where(m, 255, 0)
    im = Image.fromarray(a, 'RGBA')
    im = im.resize((im.width * ARBOL_K, im.height * ARBOL_K), Image.NEAREST)
    out = Image.new('RGBA', (3 * T, 4 * T))
    out.paste(im, ((3 * T - im.width) // 2, 4 * T - im.height))
    return out


# El pino del usuario (12-12-2026 por la tarde, «añade estos árboles más pequeños por alrededor»): sus píxeles (unos
# 33,5 px de la imagen por píxel, en su rejilla de PIXEL_REJILLA: 23 x 42), sin el halo (como arbol), a x PIXEL_K (más
# pequeño que el árbol grande, a x ARBOL_K: unas 1,5 x 2,6 baldosas), abajo y en medio de 2 x 3 casillas. En el mapa,
# alrededor de los árboles grandes (js/terrain.js, KONOHA.pino), tal cual (pino) y en espejo (pino-2)
def pino():
    a = pixel_nativo(PIXEL['pino'], PIXEL_REJILLA['pino'])
    a, m = recorta(a, a[..., 3] >= 100)
    a = a.copy()
    a[..., 3] = np.where(m, 255, 0)
    im = Image.fromarray(a, 'RGBA')
    im = im.resize((im.width * PIXEL_K, im.height * PIXEL_K), Image.NEAREST)
    out = Image.new('RGBA', (2 * T, 3 * T))
    out.paste(im, ((2 * T - im.width) // 2, 3 * T - im.height))
    return out


# La hierba de campo (la segunda del usuario): su mata, tal cual (en su imagen va sobre negro con un halo: solo lo
# verde y su contorno oscuro, que ya trae), a 1 px del juego por píxel, como los árboles y el suelo (sus píxeles son más
# finos que los de la primera: ampliada x PIXEL_K salía de más de dos baldosas de ancho y el campo quedaba a rayas):
# unos 37 x 17 px. Dos por dibujo, una justo por detrás (encima: su alto más arriba; js/terrain.js mece cada una por su
# lado, KONOHA.def swayP) y corrida CAMPO_PASO px a la derecha, volteada: con una por baldosa (js/terrain.js), el campo
# queda lleno de matas en dos filas por baldosa. hierba-campo-2: el mismo, volteado, para que no se repita igual
CAMPO_PASO = 16


def hierba_campo():
    a = pixel_nativo(PIXEL['hierba-campo'], PIXEL_REJILLA['hierba-campo']).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # (lo verde, o lo oscuro: su contorno; lo gris o lo transparente es del halo o del fondo)
    m = (a[..., 3] > 200) & ((g - np.maximum(r, b) > 8) | (a[..., :3].max(2) < 70))
    c, m = recorta(a, m)
    c = c.astype(np.uint8).copy()
    c[..., 3] = np.where(m, 255, 0)
    una = Image.fromarray(c, 'RGBA')
    im = Image.new('RGBA', (una.width + CAMPO_PASO, 2 * una.height))
    im.alpha_composite(una.transpose(Image.FLIP_LEFT_RIGHT), (CAMPO_PASO, 0))
    im.alpha_composite(una, (0, una.height))
    print('hierba de campo: mata de', una.size, '(swayP en js/terrain.js: su alto)')
    return im


# 12-12-2026 (Sergio: «cambia el color tierra y ponlo de color arena de playa, es decir beige»): la tierra se queda con
# sus vetas y su grano pero en beige: su luz (de la más oscura a la más clara) va de ARENA[0] a ARENA[-1], con menos
# contraste que la tierra roja para que se vea lisa, como la arena
ARENA = [(0.0, (203, 176, 124)), (0.5, (226, 204, 154)), (1.0, (241, 225, 184))]


def arena(t):
    L = t[..., :3].astype(float).mean(2)
    lo, hi = np.percentile(L, 2), np.percentile(L, 98)
    r = ((L - lo) / (hi - lo)).clip(0, 1)
    out = np.zeros(t.shape[:2] + (3,))
    for (a, ca), (b, cb) in zip(ARENA[:-1], ARENA[1:]):
        m = (r >= a) & (r <= b)
        k = ((r - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - k) + np.array(cb) * k
    return out.round().clip(0, 255).astype(np.uint8)


def suelos():
    """Las texturas de hierba y tierra y los dibujos de los matojos y piedrecitas de la tierra."""
    import colorsys
    g = plano(nativo(SUELOS['hierba']))
    # (la hierba, también girada 180°: más trozos donde elegir, con las briznas igual de inclinadas)
    hierba = quilt([g, g[::-1, ::-1]], SUELO_N, 24, 8, seed=3)
    t = nativo(SUELOS['tierra'])
    h, w, _ = t.shape
    hsv = np.array([[colorsys.rgb_to_hsv(*(p / 255)) for p in row] for row in t.astype(float)])
    # lo que no es tierra: lo verde (los matojos) y lo poco saturado (las piedrecitas)
    m = (hsv[..., 0] * 360 > 40) | (hsv[..., 1] < 0.6)
    limpia = rellenar(t, dil(m))
    # (la tierra, también volteada en horizontal: la luz le viene de arriba, así sigue igual)
    tierra = arena(quilt([limpia, limpia[:, ::-1]], SUELO_N, 26, 10, seed=5))
    # los matojos y piedrecitas: cada grupo de lo marcado (sin los cortados por el borde), con su sombra (lo oscuro de
    # alrededor), centrado en 32 x 32
    lab = -np.ones((h, w), int)
    grupos = []
    for y0, x0 in zip(*np.nonzero(m)):
        if lab[y0, x0] >= 0:
            continue
        st, pts = [(y0, x0)], []
        lab[y0, x0] = len(grupos)
        while st:
            y, x = st.pop()
            pts.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = y + dy, x + dx
                    if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and lab[yy, xx] < 0:
                        lab[yy, xx] = len(grupos)
                        st.append((yy, xx))
        grupos.append(pts)
    L = t.astype(float).mean(2)
    oscuro = L < np.percentile(L[~m], 12)
    sprites, nm, npd = {}, 0, 0
    for q, pts in enumerate(grupos):
        ys, xs = np.array(pts).T
        if len(pts) < 3 or ys.min() == 0 or xs.min() == 0 or ys.max() == h - 1 or xs.max() == w - 1:
            continue
        mk = lab == q
        mk = mk | (dil(mk) & oscuro & ~m)
        ys, xs = np.nonzero(mk)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        rgba = np.concatenate([t[y0:y1, x0:x1], (mk[y0:y1, x0:x1] * 255)[..., None]], -1).astype(np.uint8)
        r_, g_, _ = t[mk].astype(float).mean(0)
        if mk.sum() < 8:  # (las piedrecitas de menos de 8 px casi no se ven)
            continue
        if g_ > 0.7 * r_:  # (verde oliva: un matojo o un trozo; las piedrecitas son de un marrón rosado)
            nm += 1
            k = 'matojo-%d' % nm
        else:
            npd += 1
            k = 'piedra-%d' % npd
        cv = Image.new('RGBA', (T, T))
        cv.paste(Image.fromarray(rgba, 'RGBA'), ((T - (x1 - x0)) // 2, (T - (y1 - y0)) // 2))
        sprites[k] = cv
    print('suelos: hierba y tierra de', SUELO_N, 'px;', nm, 'matojos y', npd, 'piedrecitas')
    return {'hierba': Image.fromarray(hierba), 'tierra': Image.fromarray(tierra)}, sprites


def electricidad():
    w = np.array(Image.open(os.path.join(ROOT, 'assets', 'terrain', 'liquidos', 'agua.png')).convert('RGB')).astype(float)
    L = 0.3 * w[..., 0] + 0.59 * w[..., 1] + 0.11 * w[..., 2]
    r = L.ravel().argsort().argsort().reshape(L.shape) / (L.size - 1)
    out = np.zeros_like(w)
    for (a, ca), (b, cb) in zip(ELEC[:-1], ELEC[1:]):
        m = (r >= a) & (r <= b)
        k = ((r - a) / (b - a))[m][:, None]
        out[m] = np.array(ca) * (1 - k) + np.array(cb) * k
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def main():
    ver = sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == '--ver' else None
    sprites = {}
    texs, sueltos = suelos()
    sprites.update(sueltos)
    sprites['roca-musgo'] = roca_musgo()
    sprites['arbol'] = arbol()
    sprites['arbol-2'] = sprites['arbol'].transpose(Image.FLIP_LEFT_RIGHT)
    sprites['pino'] = pino()
    sprites['pino-2'] = sprites['pino'].transpose(Image.FLIP_LEFT_RIGHT)
    sprites['hierba-campo'] = hierba_campo()
    sprites['hierba-campo-2'] = sprites['hierba-campo'].transpose(Image.FLIP_LEFT_RIGHT)
    for k, v in SUELTOS.items():
        path, tw, th = v[:3]
        kk = v[3] if len(v) > 3 else 1.0
        sprites[k] = clean(fit(crop_alpha(load(path)), tw, th, kk))
    for key in HOJAS:
        pcs = [clean(sp) for sp in sheet_pieces(key)]
        if key == 'pared':
            # (las paredes no van sueltas: de la larga, la tercera, salen las texturas de los muros)
            sprites.update(muro_textures(pcs[2]))
            continue
        for i, sp in enumerate(pcs):
            sprites['%s-%d' % (key, i + 1)] = sp
    parts = {k: parts_of(k, sp) for k, sp in sprites.items()}
    if ver:
        from PIL import ImageDraw
        os.makedirs(ver, exist_ok=True)
        for k, sp in sprites.items():
            big = Image.new('RGBA', sp.size, (255, 0, 255, 255))
            big.alpha_composite(sp)
            big = big.resize((sp.width * 4, sp.height * 4), Image.NEAREST)
            d = ImageDraw.Draw(big)
            for p in parts[k]:
                fx, fy = p['x0'] + p['ax'], p['ay']
                d.rectangle([p['x0'] * 4, 0, p['x1'] * 4 - 1, big.height - 1], outline=(255, 255, 0))
                if p['box']:
                    b = p['box']
                    d.rectangle([(fx + b[0]) * 4, (fy + b[1]) * 4, (fx + b[2]) * 4, (fy + b[3]) * 4], outline=(0, 255, 255), width=2)
                d.ellipse([fx * 4 - 5, fy * 4 - 5, fx * 4 + 5, fy * 4 + 5], fill=(255, 0, 0))
            big.save(os.path.join(ver, k + '.png'))
            print(k, sp.size, [(p['x0'], p['x1'], p['ay'], p['box']) for p in parts[k]])
        return
    os.makedirs(OUT, exist_ok=True)
    for k, im in texs.items():
        im.save(os.path.join(OUT, k + '.png'), optimize=True)
        print(im.size, k)
    el = electricidad()
    el.save(os.path.join(ROOT, 'assets', 'terrain', 'liquidos', 'electricidad.png'), optimize=True)
    print(el.size, 'liquidos/electricidad')
    # el atlas: en filas, de los más altos a los más bajos, con 2 px de separación
    order = sorted(sprites, key=lambda k: (-sprites[k].height, -sprites[k].width, k))
    AW = 512
    x = y = rowh = 0
    pos = {}
    for k in order:
        sp = sprites[k]
        if x + sp.width > AW:
            x, y, rowh = 0, y + rowh + 2, 0
        pos[k] = (x, y)
        x += sp.width + 2
        rowh = max(rowh, sp.height)
    atlas = Image.new('RGBA', (AW, y + rowh))
    for k, (px, py) in pos.items():
        atlas.paste(sprites[k], (px, py))
    atlas.save(os.path.join(OUT, 'elementos.png'), optimize=True)
    # por dibujo: t, sus casillas [ancho, alto]; p, sus partes: r, su recorte del atlas [x, y, ancho, alto]; o, dónde
    # empieza dentro del dibujo (px desde su izquierda); a, sus pies dentro de la parte [x, y]; b, su caja de colisión
    # respecto a los pies [x0, y0, x1, y1] (0: ninguna)
    data = {}
    for k in sorted(sprites):
        sp = sprites[k]
        px, py = pos[k]
        data[k] = {'t': [sp.width // T, sp.height // T], 'p': [
            {'r': [px + p['x0'], py, p['x1'] - p['x0'], sp.height], 'o': p['x0'], 'a': [p['ax'], p['ay']], 'b': p['box'] or 0}
            for p in parts[k]]}
    # (en js/terrain.js, entre las marcas <atlas-konoha>: así no hace falta pedir otro archivo)
    js = json.dumps(data, separators=(',', ':'))
    tp = os.path.join(ROOT, 'js', 'terrain.js')
    with open(tp, encoding='utf-8') as f:
        src = f.read()
    a, b = src.index('// <atlas-konoha>\n'), src.index('  // </atlas-konoha>')
    src = src[:a] + '// <atlas-konoha>\n  const KONOHA_ATLAS = ' + js + ';\n' + src[b:]
    with open(tp, 'w', encoding='utf-8') as f:
        f.write(src)
    print(atlas.size, 'elementos.png', len(data), 'dibujos (datos en js/terrain.js, KONOHA_ATLAS)')


if __name__ == '__main__':
    main()
