"""Anime Survivor — prepara el mapa nuevo de la Aldea de Konoha (12-12-2026).

Lee los originales del usuario (assets/terrain/src/KONOHA/, por categorías: 1 Árboles, 2 Elementos naturales, 3 Rocas,
4 Terreno y 5 Vegetación) y deja en assets/terrain/konoha/ lo que usa js/terrain.js, todo en la rejilla de 32 x 32 px
del juego (1 px de la imagen = 1 px del juego; el personaje mide unos 56 px de alto):
  - hierba.png, hierba-oscura.png, tierra.png: los suelos, de 96 x 96 (3 x 3 baldosas de 32): los originales son pixel
    art de 96 x 96 píxeles (13 px del original por píxel), y se reducen a sus píxeles. Se ponen en mosaico. A las dos
    hierbas se les quitan la mayoría de las plantas dibujadas (ver menos_plantas).
  - elementos.png: un atlas con todos los elementos (árboles, setas, troncos, rocas, manchas, arbustos y hierbas) y las
    textura de la cara de los muros (de las Paredes: ver muro_textures), cada uno en una casilla de 32 x 32 o de varias (64 x 64, 96 x 96, 64 x 32...), con el dibujo reducido,
    centrado abajo y con el borde nítido. Las hojas con varios dibujos (setas, troncos, paredes, manchas, arbustos) se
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

# Suelos: (original, lado en píxeles de su pixel art)
SUELOS = {
    'hierba': ('4 Terreno/Hierba principal.png', 96),
    'hierba-oscura': ('4 Terreno/Hierba oscura.png', 96),
    'tierra': ('4 Terreno/Tierra.png', 96),
}

# Elementos sueltos: id -> (original, casillas de ancho, casillas de alto)
SUELTOS = {
    'arbol-irregular': ('1 Árboles/Árbol con copa irregular.png', 3, 3),
    'arbol-grande': ('1 Árboles/Árbol grande.png', 3, 3),
    'arbol-mediano': ('1 Árboles/Árbol mediano.png', 2, 2),
    'arbol-pequeno': ('1 Árboles/Árbol pequeño.png', 1, 1),
    'roca-grande': ('3 Rocas/Roca grande.png', 2, 2),
    'roca-mediana': ('3 Rocas/Roca mediana.png', 1, 1),
    'hierba-alta': ('5 Vegetación/Hierba alta.png', 1, 1),
    # (la pequeña, a 3/4 de su casilla: en el original es bastante más pequeña que la alta)
    'hierba-pequena': ('5 Vegetación/Hierba pequeño.png', 1, 1, 0.75),
}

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
TRONCO = {'arbol-grande': 18, 'arbol-irregular': 14, 'arbol-mediano': 10, 'arbol-pequeno': 6}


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


# Las plantas dibujadas en la hierba (helechos, matas, flores y piedrecitas): el usuario pidió el 12-12-2026 «reducir en
# un 70 % su cantidad, que se vea más el terreno». Se buscan en la Hierba principal (lo muy claro, lo muy oscuro y lo poco
# verde, ensanchado 2 px y en grupos, con la vuelta del mosaico) y se quitan todas: cada hueco se rellena, a trozos de
# 6 x 6, con hierba limpia de otro sitio de la textura, el que mejor casa con lo que tiene alrededor. Las dos hierbas
# tienen el mismo dibujo (la oscura es la misma más oscura), así que se rellenan igual y siguen casando. Las de
# PLANTAS_SUELTAS (un punto de cada una, en px de la textura de 96) se guardan aparte, de las dos hierbas, como dibujos de
# 32 x 32 (planta-N y planta-N-osc, en el atlas): js/terrain.js las pone sueltas por el suelo, a manchas, menos que antes
# y sin que se vea la rejilla de la textura.
PLANTAS_SUELTAS = [(71, 85), (54, 44), (78, 29), (65, 66), (13, 36)]  # 4 helechos y un grupo de flores


def menos_plantas(tex):
    from collections import deque
    A = {k: np.array(im).astype(np.int32) for k, im in tex.items()}
    H = A['hierba']
    N = H.shape[0]
    Lm = 0.299 * H[..., 0] + 0.587 * H[..., 1] + 0.114 * H[..., 2]
    sat = (H.max(-1) - H.min(-1)) / np.maximum(H.max(-1), 1)

    def dil(m, k):
        o = m.copy()
        for dy in range(-k, k + 1):
            for dx in range(-k, k + 1):
                o |= np.roll(np.roll(m, dy, 0), dx, 1)
        return o
    def ero(m, k):
        return ~dil(~m, k)

    def grandes_trozos(m, mn):
        out = np.zeros_like(m)
        seen = np.zeros_like(m)
        for y0, x0 in zip(*np.nonzero(m)):
            if seen[y0, x0]:
                continue
            q, part = deque([(y0, x0)]), []
            seen[y0, x0] = True
            while q:
                a, b = q.popleft()
                part.append((a, b))
                for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1), (a + 1, b + 1), (a - 1, b - 1), (a + 1, b - 1), (a - 1, b + 1)):
                    if 0 <= c < m.shape[0] and 0 <= d < m.shape[1] and m[c, d] and not seen[c, d]:
                        seen[c, d] = True
                        q.append((c, d))
            if len(part) >= mn:
                for a, b in part:
                    out[a, b] = True
        return out
    seed = (Lm > 150) | (Lm < 62) | (sat < 0.58)
    m = dil(seed, 2)
    lab = -np.ones((N, N), int)
    n = 0
    for y in range(N):
        for x in range(N):
            if m[y, x] and lab[y, x] < 0:
                q = deque([(y, x)])
                lab[y, x] = n
                while q:
                    a, b = q.popleft()
                    for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        c %= N
                        d %= N
                        if m[c, d] and lab[c, d] < 0:
                            lab[c, d] = n
                            q.append((c, d))
                n += 1
    # las sueltas: sus píxeles (lo marcado, ensanchado 1 px, de su grupo), centradas en 32 x 32
    sueltas = {}
    for q, (x, y) in enumerate(PLANTAS_SUELTAS):
        c = lab[y, x]
        sh = (48 - y, 48 - x)
        # (lo marcado de su grupo, cerrado 2 px para tapar los huecos de los tonos medios de la planta, sin los trocitos
        # sueltos de menos de 10 px)
        mk = (lab == c) & ero(dil(seed & (lab == c), 2), 2)
        mk = np.roll(np.roll(mk, sh[0], 0), sh[1], 1)
        mk = grandes_trozos(mk, 10)
        ys, xs = np.nonzero(mk)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        for k, a in A.items():
            rgb = np.roll(np.roll(a, sh[0], 0), sh[1], 1)[y0:y1, x0:x1]
            rgba = np.concatenate([rgb, (mk[y0:y1, x0:x1] * 255)[..., None]], -1).astype(np.uint8)
            cv = Image.new('RGBA', (T, T))
            cv.paste(Image.fromarray(rgba, 'RGBA'), ((T - (x1 - x0)) // 2, (T - (y1 - y0)) // 2))
            sueltas['planta-%d%s' % (q + 1, '' if k == 'hierba' else '-osc')] = cv
    keep = np.zeros((N, N), bool)
    anym = lab >= 0
    todo = anym.copy()
    valid = ~dil(anym, 1)
    CH = 6
    while todo.any():
        best = None
        for cy in range(0, N, CH):
            for cx in range(0, N, CH):
                mm = np.zeros((N, N), bool)
                mm[cy:cy + CH, cx:cx + CH] = True
                mm &= todo
                if not mm.any():
                    continue
                ring = dil(mm, 2) & ~mm & ~todo
                sc = ring.sum() / (mm.sum() + 1)
                if best is None or sc > best[0]:
                    best = (sc, mm, ring)
        _, mm, ring = best
        py, px = np.nonzero(mm)
        ry, rx = np.nonzero(ring)
        off = None
        for dy in range(N):
            for dx in range(N):
                if (dy or dx) and valid[(py + dy) % N, (px + dx) % N].all():
                    e = np.abs(H[ry, rx] - H[(ry + dy) % N, (rx + dx) % N]).sum() if len(ry) else dy * N + dx
                    if off is None or e < off[0]:
                        off = (e, dy, dx)
        _, dy, dx = off
        for k in A:
            A[k][py, px] = A[k][(py + dy) % N, (px + dx) % N]
        todo[py, px] = False
    print('plantas: quitados', n, 'grupos;', len(sueltas) // 2, 'sueltas')
    return {k: Image.fromarray(a.astype(np.uint8)) for k, a in A.items()}, sueltas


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
    suelos = {k: Image.open(os.path.join(SRC, src)).convert('RGB').resize((n, n), Image.BOX) for k, (src, n) in SUELOS.items()}
    limpias, sueltas = menos_plantas({k: suelos[k] for k in ('hierba', 'hierba-oscura')})
    suelos.update(limpias)
    sprites.update(sueltas)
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
    for k, im in suelos.items():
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
