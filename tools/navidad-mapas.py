"""Anime Survivor — los mapas nevados del evento de Navidad (19-12-2026).

Sergio: «Quiero añadir un aspecto navideño a la interfaz del juego y a los mapas. Pero solo por un tiempo concreto»
(del 1 de diciembre al 6 de enero: ver js/eventos.js). Los mapas de siempre no se tocan: esto deja aparte, en
assets/eventos/navidad/terrain/<mapa>/, una copia nevada de los dibujos de cada mapa de la partida, que el juego usa
solo durante el evento (js/eventos/navidad.js y sceneKonoha en js/terrain.js):
  - hierba.png: el suelo, nieve con el mismo relieve que su hierba (y del tono del mapa: blanca en Konoha, gris en la
    ciudad, nieve de noche en el Palacio Negro…; ver NIEVE) y algún destello;
  - elementos.png: el atlas del mapa (las mismas casillas, KONOHA_ATLAS) con nieve encima: lo más claro de las copas de
    los árboles y los pinos (lo de arriba de cada grupo de hojas), de las rocas y de la hierba que cuelga de los muros, y
    escarcha en las puntas de la hierba de campo; lo demás, del color del mapa algo más frío. Debajo, tres dibujos nuevos
    (ATLAS_NUEVOS, en píxeles de 2 x 2 como los pinos): el pino de Navidad (el pino nevado con bolas, luces y una
    estrella), el muñeco de nieve y una pila de regalos (los dibuja este archivo, píxel a píxel).
Y en js/eventos/navidad.js, entre las marcas <navidad-mapas>, los colores que el juego pinta él mismo: el fondo
mientras carga, la cima de los muros, los tonos de las manchas del suelo y el agua helada de los charcos.
Uso: python3 tools/navidad-mapas.py [--ver hoja.png] (con Pillow y numpy). Si cambian los dibujos de un mapa
(tools/colorear-mapas.py), volver a pasarlo.
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TER = os.path.join(ROOT, 'assets', 'terrain')
OUT = os.path.join(ROOT, 'assets', 'eventos', 'navidad', 'terrain')
JS_TER = os.path.join(ROOT, 'js', 'terrain.js')
JS_EV = os.path.join(ROOT, 'js', 'eventos', 'navidad.js')
MAPAS = ['konoha', 'marineford', 'namek', 'shibuya', 'palacio', 'continente']
# El color de la nieve del suelo de cada mapa (RGB, el del medio; Claude; no del todo blanca, para que se vean la nieve
# que cae, la de encima de los árboles y los textos blancos de la partida): blanca azulada en Konoha; más gris azulado en
# la explanada de Marineford; con un toque verde agua en Namek; nieve sucia gris en la ciudad (Shibuya); nieve de
# noche, azul lavanda oscuro, en el Palacio Negro (sigue siendo un mapa oscuro); gris ceniza en el Continente Oscuro.
# luz: cuánto más clara es la de encima de los árboles y las rocas (x el color del suelo, con tope en 255)
NIEVE = {
    'konoha': {'suelo': (210, 221, 236), 'luz': 1.12},
    'marineford': {'suelo': (201, 211, 226), 'luz': 1.15},
    'namek': {'suelo': (199, 222, 220), 'luz': 1.14},
    'shibuya': {'suelo': (186, 192, 205), 'luz': 1.22},
    'palacio': {'suelo': (102, 100, 140), 'luz': 1.8},
    'continente': {'suelo': (140, 151, 158), 'luz': 1.45},
}
# el agua de los charcos, helada (los mismos 5 colores que KONOHA.charco.col: reborde, orilla, medio, hondo, rayitas)
HIELO = ['#eef9ff', '#a9d6f0', '#84bfe3', '#669fd0', '#e0f4ff']
# los tres dibujos nuevos, debajo del atlas (x, y, ancho, alto en px del atlas; a: sus pies; b: su caja de colisión
# respecto a los pies; t: sus baldosas, las mismas que las del dibujo al que sustituyen: el pino de Navidad, a un pino;
# el muñeco y los regalos, a una Roca con musgo, ver js/eventos/navidad.js)
Y0 = 332
ATLAS_NUEVOS = {
    'nv-pino': {'t': [2, 3], 'p': [{'r': [0, Y0, 64, 96], 'o': 0, 'a': [32, 94], 'b': [-5, -6, 5, 2]}]},
    'nv-muneco': {'t': [2, 2], 'p': [{'r': [66, Y0, 64, 64], 'o': 0, 'a': [32, 62], 'b': [-14, -10, 14, 1]}]},
    'nv-regalos': {'t': [2, 2], 'p': [{'r': [132, Y0, 64, 64], 'o': 0, 'a': [32, 62], 'b': [-20, -10, 20, 1]}]},
}


def hsv(rgb):
    a = np.asarray(rgb, float) / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    d = mx - mn
    dd = np.where(d > 0, d, 1)
    rc, gc, bc = (mx - r) / dd, (mx - g) / dd, (mx - b) / dd
    h = np.where(r == mx, bc - gc, np.where(g == mx, 2.0 + rc - bc, 4.0 + gc - rc))
    h = np.where(d > 0, (h / 6.0) % 1.0, 0)
    s = np.where(mx > 0, d / np.where(mx > 0, mx, 1), 0)
    return np.stack([h, s, mx], -1)


def luma(rgb):
    rgb = np.asarray(rgb, float)
    return 0.3 * rgb[..., 0] + 0.59 * rgb[..., 1] + 0.11 * rgb[..., 2]


def frio(rgb, sat=0.78, val=0.92, azul=10):
    """Un color algo más frío: menos saturado, algo más oscuro y un poco hacia el azul."""
    rgb = np.asarray(rgb, float)
    g = luma(rgb)[..., None]
    out = (g + (rgb - g) * sat) * val
    out[..., 2] += azul
    out[..., 0] -= azul * 0.4
    return np.clip(out, 0, 255)


def suelo_nevado(mapa, hierba):
    """La nieve del suelo: el relieve de su hierba (cuánto más clara o más oscura es cada píxel que la media) sobre el
    color de la nieve del mapa, y algún destello blanco en lo más claro."""
    L = luma(hierba)
    z = (L - L.mean()) / max(L.std(), 1e-3)
    base = np.array(NIEVE[mapa]['suelo'], float)
    k = 0.03 if base.mean() > 150 else 0.05
    out = base[None, None, :] * (1 + np.clip(z, -3, 3)[..., None] * k)
    # destellos: algunos de los píxeles más claros (pocos: que no se confundan con la nieve que cae)
    rnd = np.random.default_rng(7).random(L.shape)
    spark = (z > 2.1) & (rnd < 0.2)
    out[spark] = np.minimum(255, base * (1.12 if base.mean() > 150 else 1.4) + 8)
    return np.clip(np.round(out), 0, 255)


def atlas_konoha():
    src = open(JS_TER, encoding='utf-8').read()
    return json.loads(re.search(r'const KONOHA_ATLAS = (\{.*?\});\n', src).group(1))


def nevado(mapa, at, ref, A):
    """El atlas de un mapa con nieve. Qué es cada píxel se mira en el de Konoha (ref: los mismos dibujos, con sus
    colores de siempre): lo verde (hojas, hierba, musgo), el contorno y lo demás (troncos, piedra)."""
    out = at.copy()
    al = ref[..., 3] > 0
    H = hsv(ref[..., :3])
    L = luma(ref[..., :3])
    contorno = H[..., 2] < 0.2
    verde = (H[..., 0] > 0.13) & (H[..., 0] < 0.55) & (H[..., 1] > 0.2) & ~contorno & al
    otro = al & ~verde & ~contorno
    nb = np.array(NIEVE[mapa]['suelo'], float)
    luz = NIEVE[mapa]['luz']
    n0 = np.minimum(255, nb * luz + (14 if nb.mean() > 150 else 6))  # la nieve de encima, al sol
    n1 = np.minimum(255, nb * (luz * 0.94))  # la de un poco más abajo
    n2 = np.minimum(255, nb * (luz * 0.82))  # su sombra
    rgb = out[..., :3]
    zona = np.zeros(al.shape, bool)
    for k, P in A.items():
        for p in P['p']:
            x, y, w, h = p['r']
            zona[y:y + h, x:x + w] = True
    muro = np.zeros(al.shape, bool)
    x, y, w, h = A['muro-cara']['p'][0]['r']
    muro[y:y + h, x:x + w] = True
    campo = np.zeros(al.shape, bool)
    for k in ('hierba-campo', 'hierba-campo-2', 'hierba-alta', 'hierba-pequena'):
        x, y, w, h = A[k]['p'][0]['r']
        campo[y:y + h, x:x + w] = True
    # la hierba que cuelga de lo alto de los muros: toda nevada (lo más oscuro, su sombra)
    hm = verde & muro
    rgb[hm & (L >= 70)] = n1
    rgb[hm & (L < 70)] = n2
    # las hojas (y el musgo): lo más claro de cada grupo, nieve; lo demás, más frío
    hoja = verde & zona & ~campo & ~muro
    rgb[hoja & (L >= 150)] = n0
    rgb[hoja & (L >= 118) & (L < 150)] = n1
    resto = hoja & (L < 118)
    rgb[resto] = frio(rgb[resto])
    # la hierba de campo: escarcha en las puntas (lo más claro), el resto más pálido y frío
    hc = verde & campo
    rgb[hc & (L >= 135)] = n1
    rgb[hc & (L >= 100) & (L < 135)] = n2
    rc = hc & (L < 100)
    rgb[rc] = frio(rgb[rc], 0.7, 0.95)
    # la piedra (lo gris de las rocas y de los muros): sus caras de arriba, las más claras, nevadas
    piedra = otro & zona & (H[..., 1] < 0.25)
    rgb[piedra & (L >= 140)] = n0
    rgb[piedra & (L >= 125) & (L < 140)] = n2
    # los troncos y lo demás, algo más fríos
    tr = otro & zona & ~(piedra & (L >= 125))
    rgb[tr] = frio(rgb[tr], 0.85, 0.95, 4)
    out[..., :3] = rgb
    return out


# ---- Los dibujos nuevos, en píxeles del dibujo (cada uno, 2 x 2 px del atlas, como los pinos) ----
C = {
    'k': (27, 31, 48), 'W': (255, 255, 255), 'w': (236, 243, 251), 's': (199, 213, 233), 'd': (150, 170, 199),
    'h': (40, 40, 52), 'H': (74, 76, 96), 'r': (216, 52, 63), 'R': (143, 29, 44), 'o': (242, 140, 40), 'O': (196, 96, 27),
    'b': (107, 68, 35), 'B': (74, 46, 23), 'g': (63, 143, 58), 'G': (34, 92, 40), 'y': (255, 214, 74), 'Y': (214, 150, 28),
    'u': (66, 118, 214), 'U': (38, 70, 150), 'v': (77, 170, 82), 'V': (40, 110, 52), 'p': (236, 236, 244), 'P': (176, 182, 204),
}


def lienzo(w, h):
    return np.zeros((h, w, 4), float)


def pon(cv, x, y, c):
    if 0 <= x < cv.shape[1] and 0 <= y < cv.shape[0]:
        cv[y, x, :3] = C[c] if isinstance(c, str) else c
        cv[y, x, 3] = 255


def dibujo(cv, x0, y0, filas):
    for j, f in enumerate(filas):
        for i, ch in enumerate(f):
            if ch != '.':
                pon(cv, x0 + i, y0 + j, ch)


def contorno(cv, color='k'):
    """Un contorno de 1 píxel por fuera de lo pintado (también en diagonal, para que no quede abierto)."""
    a = cv[..., 3] > 0
    h, w = a.shape
    borde = np.zeros_like(a)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            if dx == 0 and dy == 0:
                continue
            s = np.zeros_like(a)
            s[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = a[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]
            borde |= s
    borde &= ~a
    cv[borde, :3] = C[color]
    cv[borde, 3] = 255


def bola(cv, cx, cy, r):
    """Una bola de nieve sombreada (luz de arriba a la izquierda); devuelve sus píxeles."""
    h, w = cv.shape[:2]
    ys, xs = np.mgrid[0:h, 0:w]
    dx, dy = (xs + 0.5 - cx) / r, (ys + 0.5 - cy) / r
    m = dx * dx + dy * dy <= 1.0
    i = -0.55 * dx - 0.75 * dy + 0.25 * np.sqrt(np.clip(1 - dx * dx - dy * dy, 0, 1))
    for cond, c in ((i > 0.62, 'W'), ((i > 0.05) & (i <= 0.62), 'w'), ((i > -0.45) & (i <= 0.05), 's'), (i <= -0.45, 'd')):
        sel = m & cond
        cv[sel, :3] = C[c]
        cv[sel, 3] = 255
    return m


def muneco():
    """El muñeco de nieve: tres bolas, sombrero de copa con cinta roja y acebo, ojos y boca de carbón, nariz de
    zanahoria, bufanda roja y brazos de rama (24 x 31 píxeles del dibujo)."""
    cv = lienzo(32, 32)
    base = bola(cv, 16, 25.5, 7.6)
    cuerpo = bola(cv, 16, 17, 5.8)
    cabeza = bola(cv, 16, 9.5, 4.6)
    # (la junta entre bolas: la sombra de la de abajo justo debajo de la de arriba)
    for arriba, abajo in ((cuerpo, base), (cabeza, cuerpo)):
        h, w = arriba.shape
        for x in range(w):
            ys = np.nonzero(arriba[:, x])[0]
            if len(ys) and ys[-1] + 1 < h and abajo[ys[-1] + 1, x]:
                pon(cv, x, ys[-1] + 1, 'd')
    # sombrero de copa (ala y copa), con su cinta roja y una hoja de acebo
    dibujo(cv, 10, 0, [
        '..hhhhhhhH..',
        '..hhhhhhhH..',
        '..hhhhhhhH..',
        '..rrrrrrRR..',
        'hhhhhhhhhhHh',
    ])
    pon(cv, 13, 3, 'g'), pon(cv, 14, 3, 'G'), pon(cv, 12, 3, 'R')
    # cara: ojos, nariz de zanahoria hacia la derecha y boca de carbón
    for x, y in ((14, 7), (18, 7)):
        pon(cv, x, y, 'k')
    pon(cv, 16, 9, 'o'), pon(cv, 17, 9, 'o'), pon(cv, 18, 9, 'O'), pon(cv, 19, 10, 'O')
    for x, y in ((13, 11), (14, 12), (16, 12), (18, 12)):
        pon(cv, x, y, 'k')
    # bufanda roja con la punta colgando
    for x in range(11, 22):
        pon(cv, x, 14, 'r' if x < 20 else 'R')
    for x in range(12, 21):
        pon(cv, x, 15, 'R' if x in (12, 20) else 'r')
    for y, xs in ((16, (12, 13)), (17, (12, 13)), (18, (12,)), (19, (12, 13))):
        for x in xs:
            pon(cv, x, y, 'r' if x == 12 else 'R')
    # botones de carbón
    for y in (18, 21, 25):
        pon(cv, 16, y, 'k')
    # brazos de rama
    for x, y in ((9, 16), (8, 15), (7, 14), (6, 13), (5, 12), (6, 11), (4, 13)):
        pon(cv, x, y, 'b')
    for x, y in ((23, 16), (24, 15), (25, 14), (26, 13), (27, 12), (26, 11), (28, 13)):
        pon(cv, x, y, 'b')
    contorno(cv)
    return cv


def caja(cv, x0, y0, w, h, top, cara, lazo, lazo2, sombra):
    """Una caja de regalo en tres cuartos: tapa (top filas, más clara) y cara, con la cinta en cruz."""
    cx = x0 + w // 2
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            tapa = y < y0 + top
            c = sombra if (not tapa and x >= x0 + w - 2) else (cara if not tapa else cara)
            col = np.array(C[c], float)
            if tapa:
                col = np.minimum(255, col * 1.22 + 12)
            if x in (cx - 1, cx) or (tapa and y == y0 + top // 2):
                col = np.array(C[lazo if x != cx else lazo2], float)
                if tapa:
                    col = np.minimum(255, col * 1.1 + 10)
            pon(cv, x, y, tuple(col))
    # el lazo de encima: dos lazadas
    for dx, dy, c in ((-3, -1, lazo), (-2, -2, lazo), (-1, -1, lazo2), (0, -1, lazo2), (1, -2, lazo), (2, -1, lazo),
                      (-2, -1, lazo2), (1, -1, lazo2)):
        pon(cv, cx + dx, y0 + dy, c)


def regalos():
    """Una pila de tres regalos: el grande rojo con cinta dorada detrás, uno verde con cinta roja delante a la
    izquierda y uno pequeño azul con cinta plateada a la derecha (30 x 22 píxeles del dibujo)."""
    cv = lienzo(32, 32)
    caja(cv, 9, 13, 14, 12, 3, 'r', 'y', 'Y', 'R')
    caja(cv, 3, 21, 12, 10, 3, 'v', 'r', 'R', 'V')
    caja(cv, 18, 23, 11, 8, 3, 'u', 'p', 'P', 'U')
    contorno(cv)
    return cv


def pino_navidad(pino):
    """El pino nevado de cada mapa con bolas de colores, unas lucecitas y una estrella dorada en la punta (pino: su
    recorte del atlas, 64 x 96 px; en píxeles de 2 x 2 que empiezan en la columna 1)."""
    cv = pino.copy()
    a = cv[..., 3] > 0

    def px(x, y, c):  # un píxel del dibujo (2 x 2 del atlas) en la columna x, fila y del dibujo
        X, Y = 1 + 2 * x, 2 * y
        cv[Y:Y + 2, X:X + 2, :3] = C[c] if isinstance(c, str) else c
        cv[Y:Y + 2, X:X + 2, 3] = 255

    def dentro(x, y):
        X, Y = 1 + 2 * x, 2 * y
        return 0 <= Y < 96 and 0 <= X < 63 and a[Y, X] and a[min(95, Y + 2), X] and a[Y, max(0, X - 2)] and a[Y, min(63, X + 2)]
    # bolas (2 x 2 píxeles del dibujo, con su brillo) y luces (1 píxel), en sitios fijos repartidos por la copa
    bolas = [(14, 13, 'r'), (18, 17, 'y'), (11, 20, 'u'), (16, 24, 'r'), (20, 27, 'u'), (10, 28, 'y'), (14, 32, 'r'), (19, 35, 'y'), (9, 36, 'u')]
    for x, y, c in bolas:
        if dentro(x, y) and dentro(x + 1, y + 1):
            osc = {'r': 'R', 'y': 'Y', 'u': 'U'}[c]
            px(x, y, 'W'), px(x + 1, y, c), px(x, y + 1, c), px(x + 1, y + 1, osc)
    luces = [(12, 11, 'y'), (17, 14, 'r'), (13, 17, 'u'), (19, 21, 'y'), (12, 24, 'r'), (17, 29, 'y'), (21, 31, 'r'), (12, 33, 'y'), (16, 37, 'u'), (22, 37, 'y')]
    for x, y, c in luces:
        if dentro(x, y):
            px(x, y, c)
    # la estrella, en la punta (la fila de arriba del pino)
    ys = np.nonzero(a.any(1))[0]
    top = ys[0] // 2
    cols = np.nonzero(a[ys[0]])[0]
    sx = (int(cols.mean()) - 1) // 2
    estrella = ['..Y..', '.yyy.', 'yyWyy', '.yyy.', '.y.y.']
    for j, f in enumerate(estrella):
        for i, ch in enumerate(f):
            if ch != '.':
                px(sx - 2 + i, top - 3 + j, ch)
    return cv


def grande(cv):
    """De píxeles del dibujo a píxeles del atlas (2 x 2)."""
    return np.repeat(np.repeat(cv, 2, 0), 2, 1)


def guarda(a, path):
    Image.fromarray(np.clip(np.round(a), 0, 255).astype(np.uint8), 'RGBA' if a.shape[2] == 4 else 'RGB').save(path, optimize=True)


def hexa(c):
    return '#%02x%02x%02x' % tuple(int(round(v)) for v in c)


def main():
    A = atlas_konoha()
    ref = np.asarray(Image.open(os.path.join(TER, 'konoha', 'elementos.png')).convert('RGBA')).astype(float)
    mun, reg = grande(muneco()), grande(regalos())
    pals, hojas = {}, []
    for m in MAPAS:
        at = np.asarray(Image.open(os.path.join(TER, m, 'elementos.png')).convert('RGBA')).astype(float)
        hierba = np.asarray(Image.open(os.path.join(TER, m, 'hierba.png')).convert('RGB')).astype(float)
        nv = nevado(m, at, ref, A)
        # el atlas, más alto: debajo, los dibujos nuevos
        H = Y0 + 96
        big = np.zeros((H, nv.shape[1], 4), float)
        big[:nv.shape[0]] = nv
        x, y, w, h = A['pino']['p'][0]['r']
        r = ATLAS_NUEVOS['nv-pino']['p'][0]['r']
        big[r[1]:r[1] + r[3], r[0]:r[0] + r[2]] = pino_navidad(nv[y:y + h, x:x + w])
        r = ATLAS_NUEVOS['nv-muneco']['p'][0]['r']
        big[r[1]:r[1] + r[3], r[0]:r[0] + r[2]] = mun
        r = ATLAS_NUEVOS['nv-regalos']['p'][0]['r']
        big[r[1]:r[1] + r[3], r[0]:r[0] + r[2]] = reg
        suelo = suelo_nevado(m, hierba)
        os.makedirs(os.path.join(OUT, m), exist_ok=True)
        guarda(big, os.path.join(OUT, m, 'elementos.png'))
        guarda(suelo, os.path.join(OUT, m, 'hierba.png'))
        nb = np.array(NIEVE[m]['suelo'], float)
        claro = nb.mean() > 150
        pals[m] = {
            'bg': hexa(nb),
            # la cima de los muros: su nieve (el suelo) más clara, con el borde de luz blanco
            'tinte': 'rgba(255,255,255,0.3)' if claro else 'rgba(190,196,240,0.3)',
            'borde': 'rgba(255,255,255,0.75)' if claro else 'rgba(210,214,255,0.6)',
            # las manchas del suelo: sombras azuladas de la nieve
            'tonos': ['#dfe7f3', '#c6d3e8'] if claro else ['#d2d4ec', '#b4b8dc'],
        }
        hojas.append((m, big, suelo))
        print(m, pals[m])
    # en js/eventos/navidad.js: los colores y los dibujos nuevos
    src = open(JS_EV, encoding='utf-8').read()
    a, b = src.index('// <navidad-mapas>\n'), src.index('  // </navidad-mapas>')
    datos = {'paletas': pals, 'hielo': HIELO, 'atlas': ATLAS_NUEVOS}
    src = src[:a] + '// <navidad-mapas>\n  const MAPAS = ' + json.dumps(datos, ensure_ascii=False, separators=(',', ':')) + ';\n' + src[b:]
    open(JS_EV, 'w', encoding='utf-8').write(src)
    if '--ver' in sys.argv:
        ver(sys.argv[sys.argv.index('--ver') + 1], A, hojas)


def ver(path, A, hojas):
    """Una hoja con cada mapa nevado: su suelo y sus dibujos encima (al doble)."""
    W, H = 640, 170
    out = Image.new('RGB', (W, H * len(hojas)), (30, 30, 30))
    for n, (m, at, suelo) in enumerate(hojas):
        y0 = n * H
        s = Image.fromarray(np.clip(suelo, 0, 255).astype(np.uint8)).convert('RGB')
        for x in range(0, W, 256):
            out.paste(s, (x, y0))
        atl = Image.fromarray(np.clip(at, 0, 255).astype(np.uint8), 'RGBA')
        x = 6
        keys = dict(A, **ATLAS_NUEVOS)
        for k in ['arbol', 'pino', 'nv-pino', 'roca-musgo', 'nv-muneco', 'nv-regalos', 'hierba-campo', 'muro-cara']:
            r = keys[k]['p'][0]['r']
            piece = atl.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
            out.paste(piece, (x, y0 + H - 8 - r[3]), piece)
            x += r[2] + 4
    out = out.resize((out.width * 2, out.height * 2), Image.NEAREST)
    out.save(path)


if __name__ == '__main__':
    main()
