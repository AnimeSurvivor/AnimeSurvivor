"""Anime Survivor — los demás mapas con el diseño de Konoha (12-12-2026).

Sergio: «vamos a aplicar el diseño de Konoha a todos los demás mapas: quita todos los objetos de los mapas anteriores
y aplica los de Konoha, pero utilizando los colores de los mapas que vas a quitar».

Cada mapa (Planeta Namek, Shibuya Town, Palacio Negro y Continente Oscuro; y Marineford, ver abajo) es el de Konoha (su
suelo, sus árboles, pinos, rocas con musgo, campos de hierba, muros y charcos; ver sceneKonoha en js/terrain.js) con
otros colores: los de ese mapa antes de este cambio. Se sacan de sus dibujos de antes, que siguen en assets/terrain/ (suelo/,
elementos/; ver MAPAS_ANTERIORES en js/terrain.js), y de los del Konoha de antes (ahora en assets/terrain/src/anterior/,
ya no salen en el juego), que eran los mismos dibujos en verde:
el cambio de color que llevaba del Konoha de antes a cada mapa (tono, saturación y brillo, en HSV) es el que se aplica
aquí a los dibujos del Konoha nuevo. Por partes:
  - suelo: la textura del suelo de antes de cada mapa (suelo/<mapa>.png) frente a la del Konoha de antes;
  - árboles y pinos: lo verde de su árbol de antes (elementos/arbol-<mapa>.png, píxel a píxel con arbol-konoha.png), y
    su tronco (lo que no es verde) aparte;
  - hierba de campo, musgo de las rocas y la hierba que cuelga de los muros: su hierba de antes (hierba-<mapa>.png);
    el Palacio Negro no tenía hierba: lo de sus árboles.
  - la piedra de los muros y de las rocas: del tono del suelo del mapa, con su saturación cambiada como la del suelo y
    su brillo como el de los troncos (en la ciudad, gris; en Namek, verdosa; en el Palacio, morada).
  Marineford (12-12-2026 por la noche, Sergio: «quiero cambiar Wano Kuni por Marineford», con dos imágenes de
  Marineford) no tenía mapa de antes: todos sus colores son FIJOS, sacados de esas imágenes (la explanada de piedra
  clara gris azulada, las murallas blancas, los árboles verde oscuro de la isla).
  Wano Kuni (con el diseño de Konoha solo unas horas de ese día, antes de Marineford; ya no sale en el juego) sigue en
  FIJOS: python3 tools/colorear-mapas.py wano lo vuelve a hacer (en assets/terrain/wano/). No tenía árboles: los
  grandes, de color cerezo, el rosa de los pétalos de su suelo de antes; los pinos, del verde de su hierba, y su piedra,
  marrón, como la de Konoha.
Deja en assets/terrain/<mapa>/: hierba.png (el suelo, 256 x 256, como el de Konoha) y elementos.png (el atlas de
Konoha, con las mismas casillas: KONOHA_ATLAS), y en js/terrain.js, entre las marcas <paletas-mapas>, los colores que
el juego pinta él mismo (PALETAS: el fondo mientras carga, el tinte y el borde de luz de la cima de los muros y su
contorno).
Uso: python3 tools/colorear-mapas.py [mapas...] (con Pillow y numpy), después de tools/pack-konoha.py si cambia algo de
Konoha. Sin mapas, los de MAPAS (y PALETAS queda solo con ellos); con mapas, solo esos (y se añaden a PALETAS).
Para ver los colores de cada mapa juntos: python3 tools/colorear-mapas.py --ver <archivo.png>
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
TER = os.path.join(ROOT, 'assets', 'terrain')
JS = os.path.join(ROOT, 'js', 'terrain.js')
ANTES = 'src/anterior/'  # (los dibujos del Konoha de antes)
MAPAS = ['marineford', 'namek', 'shibuya', 'palacio', 'continente']
# Partes con un color fijo (no sacado de su dibujo de antes): mapa -> parte (suelo, hojas, hierba; arbol: solo los
# árboles grandes; piedra: la de cada dibujo) -> (tono, saturación, brillo) de destino para el color medio de esa parte
# (de lo verde; de la piedra, lo que no es verde) en el dibujo de Konoha; piedra 'igual': sin cambiar; contorno: el
# color del contorno de los muros (RGB).
#   Marineford: todo (ver arriba).
#   Wano Kuni: árboles de cerezo (ver arriba) y la piedra marrón.
#   Palacio Negro: con su cambio, todo salía casi negro (su suelo de antes era muy oscuro, pero con manchas moradas
#   claras, y sus árboles, de un morado más claro que el suelo): el suelo, algo más claro, y los árboles, los pinos y
#   la hierba, de un morado más claro que el suelo, como sus árboles de antes, para que se vean.
FIJOS = {
    'marineford': {'suelo': (0.58, 0.12, 0.72), 'hojas': (0.40, 0.55, 0.47), 'hierba': (0.38, 0.62, 0.25), 'piedra': (0.59, 0.09, 0.66), 'contorno': (22, 30, 44)},
    'wano': {'arbol': (0.955, 0.34, 0.86), 'piedra': 'igual'},
    'palacio': {'suelo': (0.749, 0.36, 0.19), 'hojas': (0.79, 0.36, 0.44), 'hierba': (0.77, 0.30, 0.34)},
}
# Lo que se pinta en el juego con colores de Konoha (ver KONOHA.muro en js/terrain.js): tinte y borde de luz de la cima
# de los muros (con su opacidad) y su contorno
MURO = {'tinte': ((214, 226, 96), 0.42), 'borde': ((250, 255, 190), 0.55), 'contorno': (18, 26, 12)}


# ---- HSV (de 0 a 1) ----
def rgb_hsv(a):
    a = np.asarray(a, float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(-1), a.min(-1)
    d = mx - mn
    m = d > 0
    dd = np.where(m, d, 1)
    rc, gc, bc = (mx - r) / dd, (mx - g) / dd, (mx - b) / dd
    h = np.where(r == mx, bc - gc, np.where(g == mx, 2.0 + rc - bc, 4.0 + gc - rc))
    h = np.where(m, (h / 6.0) % 1.0, 0)
    s = np.where(mx > 0, d / np.where(mx > 0, mx, 1), 0)
    return np.stack([h, s, mx], -1)


def hsv_rgb(x):
    h, s, v = x[..., 0], x[..., 1], x[..., 2]
    i = np.floor(h * 6).astype(int) % 6
    f = h * 6 - np.floor(h * 6)
    p, q, t = v * (1 - s), v * (1 - s * f), v * (1 - s * (1 - f))
    r = np.choose(i, [v, q, p, p, t, v])
    g = np.choose(i, [t, v, v, q, p, p])
    b = np.choose(i, [p, p, t, v, v, q])
    return np.stack([r, g, b], -1)


def tono_medio(hsv):
    """El tono medio (circular, pesado por la saturación)."""
    w = hsv[:, 1] + 1e-3
    a = np.arctan2((w * np.sin(2 * np.pi * hsv[:, 0])).sum(), (w * np.cos(2 * np.pi * hsv[:, 0])).sum())
    return (a / (2 * np.pi)) % 1


def medias(px):
    """(tono, saturación, brillo) medios de unos píxeles RGB(A) de 0 a 255."""
    hsv = rgb_hsv(px[:, :3] / 255)
    return tono_medio(hsv), float(np.median(hsv[:, 1])), float(np.median(hsv[:, 2]))


def cambio(de, a, nuevo=None):
    """El cambio que lleva de unos colores medios (de) a otros (a): (giro del tono, x saturación, x brillo). Con nuevo
    (los colores medios de la misma parte en el dibujo nuevo de Konoha), el tono va al de a (el del mapa de antes, tal
    cual), y la saturación y el brillo cambian lo mismo que de de a a (así los dibujos nuevos, menos saturados que los
    de antes, siguen siéndolo)."""
    dh = ((a[0] - (nuevo or de)[0] + 0.5) % 1) - 0.5
    return (dh, a[1] / max(de[1], 1e-3), a[2] / max(de[2], 1e-3))


def aplica(rgb, c):
    """Aplica un cambio a colores RGB de 0 a 255 (array ..., 3)."""
    hsv = rgb_hsv(np.asarray(rgb, float) / 255)
    hsv[..., 0] = (hsv[..., 0] + c[0]) % 1
    hsv[..., 1] = np.clip(hsv[..., 1] * c[1], 0, 1)
    hsv[..., 2] = np.clip(hsv[..., 2] * c[2], 0, 1)
    return np.round(hsv_rgb(hsv) * 255)


def verde(rgb):
    """Lo verde (o amarillo verdoso) de un dibujo: hojas, hierba y musgo; lo demás (troncos, piedra) va aparte."""
    hsv = rgb_hsv(np.asarray(rgb, float) / 255)
    return (hsv[..., 0] > 0.13) & (hsv[..., 0] < 0.55) & (hsv[..., 1] > 0.2)


def img(path):
    return np.asarray(Image.open(os.path.join(TER, path)).convert('RGBA')).astype(float)


def pares(a, b, sel):
    """Los píxeles de dos dibujos iguales de forma (el de Konoha de antes y su versión de otro mapa) que son opacos en
    los dos y cumplen sel (sobre el de Konoha)."""
    h, w = min(a.shape[0], b.shape[0]), min(a.shape[1], b.shape[1])
    a, b = a[:h, :w], b[:h, :w]
    m = (a[..., 3] > 200) & (b[..., 3] > 200) & sel(a[..., :3])
    return a[m], b[m]


def cambios(mapa, N):
    """Los cambios de color de un mapa por partes: suelo, hojas (de árboles y pinos), troncos, hierba. N: los colores
    medios de cada parte en los dibujos nuevos de Konoha (ver cambio)."""
    out = {}
    # (sin mapa de antes, como Marineford: nada cambia, salvo lo que diga FIJOS)
    if not os.path.exists(os.path.join(TER, 'suelo', mapa + '.png')):
        return {k: (0.0, 1.0, 1.0) for k in ('suelo', 'hojas', 'tronco', 'hierba')}
    suelo_k, suelo_m = img(ANTES + 'suelo/konoha.png'), img('suelo/' + mapa + '.png')
    out['suelo'] = cambio(medias(suelo_k.reshape(-1, 4)), medias(suelo_m.reshape(-1, 4)), N['suelo'])
    ak, am = img(ANTES + 'elementos/arbol-konoha.png'), None
    if os.path.exists(os.path.join(TER, 'elementos/arbol-' + mapa + '.png')):
        am = img('elementos/arbol-' + mapa + '.png')
        a, b = pares(ak, am, verde)
        out['hojas'] = cambio(medias(a), medias(b), N['hojas'])
        a, b = pares(ak, am, lambda x: ~verde(x))
        out['tronco'] = cambio(medias(a), medias(b))
    else:
        out['tronco'] = (0.0, 1.0, 1.0)
    if os.path.exists(os.path.join(TER, 'elementos/hierba-' + mapa + '.png')):
        a, b = pares(img(ANTES + 'elementos/hierba-konoha.png'), img('elementos/hierba-' + mapa + '.png'), verde)
        out['hierba'] = cambio(medias(a), medias(b), N['hierba'])
    # (sin hierba, la hierba como las hojas; sin árboles, las hojas como la hierba, con el giro de tono de cada una)
    if 'hierba' not in out:
        h = out['hojas']
        out['hierba'] = (((h[0] + N['hojas'][0] - N['hierba'][0]) + 0.5) % 1 - 0.5, h[1], h[2])
    if 'hojas' not in out:
        h = out['hierba']
        out['hojas'] = (((h[0] + N['hierba'][0] - N['hojas'][0]) + 0.5) % 1 - 0.5, h[1], h[2])
    return out


def atlas_konoha():
    src = open(JS, encoding='utf-8').read()
    return json.loads(re.search(r'const KONOHA_ATLAS = (\{.*?\});\n', src).group(1))


def nuevos(A, base, hierba):
    """Los colores medios de cada parte en los dibujos de Konoha: suelo, hojas (del árbol grande) y hierba (de campo)."""
    parte = lambda k: (lambda r: base[r[1]:r[1] + r[3], r[0]:r[0] + r[2]].reshape(-1, 4))(A[k]['p'][0]['r'])
    sel = lambda px: px[(px[:, 3] > 200) & verde(px[:, :3])]
    return {'suelo': medias(hierba.reshape(-1, 3)), 'hojas': medias(sel(parte('arbol'))), 'hierba': medias(sel(parte('hierba-campo')))}


def colorea(mapa, A, base, hierba):
    N = nuevos(A, base, hierba)
    C = cambios(mapa, N)
    fijos = FIJOS.get(mapa, {})
    for parte in ('suelo', 'hojas', 'hierba'):
        if parte in fijos:
            C[parte] = cambio(N[parte], fijos[parte])
    # la piedra (de cada dibujo, la suya: ver piedra): al tono del suelo, con la saturación del suelo y el brillo de los
    # troncos
    tono_suelo = (N['suelo'][0] + C['suelo'][0]) % 1
    def piedra(px):
        f = fijos.get('piedra')
        if f == 'igual':
            return (0.0, 1.0, 1.0)
        if f:
            return cambio(medias(px), f)
        return (((tono_suelo - medias(px)[0]) + 0.5) % 1 - 0.5, C['suelo'][1], C['tronco'][2])
    # el atlas: cada dibujo con lo verde de su parte (árboles y pinos: hojas; lo demás: hierba) y lo que no es verde,
    # con lo del tronco
    at = base.copy()
    for k, P in A.items():
        for p in P['p']:
            x, y, w, h = p['r']
            reg = at[y:y + h, x:x + w]
            rgb, al = reg[..., :3], reg[..., 3] > 0
            v = verde(rgb) & al
            parte = 'hojas' if re.match(r'^(arbol|pino)', k) else 'hierba'
            c = C[parte]
            if k.startswith('arbol') and 'arbol' in fijos:
                c = cambio(medias(base[y:y + h, x:x + w][v]), fijos['arbol'])
            nuevo = rgb.copy()
            nuevo[v] = aplica(rgb[v], c)
            o = al & ~v
            if o.any():
                nuevo[o] = aplica(rgb[o], C['tronco'] if parte == 'hojas' else piedra(rgb[o]))
            reg[..., :3] = nuevo
    suelo = hierba.copy()
    suelo[..., :3] = aplica(hierba[..., :3], C['suelo'])
    cima = (C['suelo'][0], C['suelo'][1], C['suelo'][2] ** 0.5)
    hexa = lambda c: '#%02x%02x%02x' % tuple(int(v) for v in c)
    rgba = lambda c, a: 'rgba(%d,%d,%d,%s)' % (*[int(v) for v in c], ('%.2f' % a).rstrip('0'))
    pal = {
        'bg': hexa(np.median(suelo[..., :3].reshape(-1, 3), 0)),
        # (la cima de los muros, más clara que el suelo, como en Konoha: con su brillo cambiado menos que el del suelo,
        # o en los mapas oscuros apenas se distinguía)
        'tinte': rgba(aplica([MURO['tinte'][0]], cima)[0], MURO['tinte'][1]),
        'borde': rgba(aplica([MURO['borde'][0]], cima)[0], MURO['borde'][1]),
        'contorno': hexa(fijos['contorno'] if 'contorno' in fijos else aplica([MURO['contorno']], C['tronco'] if mapa != 'palacio' else C['suelo'])[0]),
    }
    return at, suelo, pal, C


def guarda(a, path):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA' if a.shape[2] == 4 else 'RGB').save(path, optimize=True)


def main():
    A = atlas_konoha()
    base = img('konoha/elementos.png')
    hierba = img('konoha/hierba.png')
    hierba = hierba[..., :3]
    pedidos = [a for a in sys.argv[1:] if not a.startswith('--') and not a.endswith('.png')]
    pals, hojas = {}, []
    for m in pedidos or MAPAS:
        at, suelo, pal, C = colorea(m, A, base, hierba)
        print(m, {k: tuple(round(float(v), 3) for v in c) for k, c in C.items()}, pal)
        pals[m] = pal
        hojas.append((m, at, suelo))
        os.makedirs(os.path.join(TER, m), exist_ok=True)
        guarda(at, os.path.join(TER, m, 'elementos.png'))
        guarda(suelo, os.path.join(TER, m, 'hierba.png'))
    src = open(JS, encoding='utf-8').read()
    if pedidos:
        pals = dict(json.loads(re.search(r'const PALETAS = (\{.*?\});\n', src).group(1)), **pals)
    a, b = src.index('// <paletas-mapas>\n'), src.index('  // </paletas-mapas>')
    js = json.dumps(pals, ensure_ascii=False, separators=(',', ':'))
    src = src[:a] + '// <paletas-mapas>\n  const PALETAS = ' + js + ';\n' + src[b:]
    open(JS, 'w', encoding='utf-8').write(src)
    if '--ver' in sys.argv:
        ver(sys.argv[sys.argv.index('--ver') + 1], A, base, hierba, hojas)


def ver(path, A, base, hierba, hojas):
    """Una hoja con cada mapa: su suelo de antes, su suelo nuevo y sus dibujos nuevos encima."""
    filas = [('konoha', base, hierba)] + hojas
    W, H = 760, 300
    out = Image.new('RGB', (W, H * len(filas)), (30, 30, 30))
    for n, (m, at, suelo) in enumerate(filas):
        y0 = n * H
        f = os.path.join(TER, ANTES if m == 'konoha' else '', 'suelo', m + '.png')
        viejo = Image.open(f).convert('RGB').crop((0, 0, 200, H)) if os.path.exists(f) else None
        if viejo:
            out.paste(viejo, (0, y0))
        s = Image.fromarray(np.clip(suelo, 0, 255).astype(np.uint8)).convert('RGB')
        for x in range(200, W, 256):
            for y in range(0, H, 256):
                out.paste(s, (x, y0 + y))
        atl = Image.fromarray(np.clip(at, 0, 255).astype(np.uint8), 'RGBA')
        x = 210
        for k in ['arbol', 'pino', 'roca-musgo', 'hierba-campo', 'muro-cara']:
            r = A[k]['p'][0]['r']
            piece = atl.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
            out.paste(piece, (x, y0 + H - 20 - r[3]), piece)
            x += r[2] + 10
    out.save(path)


if __name__ == '__main__':
    main()
