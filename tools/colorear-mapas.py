"""Anime Survivor — los demás mapas con el diseño de Konoha (12-12-2026).

Sergio: «vamos a aplicar el diseño de Konoha a todos los demás mapas: quita todos los objetos de los mapas anteriores
y aplica los de Konoha, pero utilizando los colores de los mapas que vas a quitar».

Cada mapa (Planeta Namek, Shibuya Town, Palacio Negro y Continente Oscuro; y Marineford, ver abajo) es el de Konoha (su
suelo, sus árboles, pinos, rocas con musgo, campos de hierba, muros y charcos; ver sceneKonoha en js/terrain.js) con
otros colores: los de ese mapa antes de este cambio. El cambio de color que llevaba del Konoha de antes a cada mapa de
antes (que eran los mismos dibujos en otros colores) es el que se aplica a los dibujos del Konoha nuevo (tono, saturación
y brillo, en HSV; el tono, al del mapa de antes tal cual). Por partes:
  - suelo: la textura del suelo de antes de cada mapa frente a la del Konoha de antes;
  - árboles y pinos: lo verde de su árbol de antes (píxel a píxel con el del Konoha de antes), y su tronco (lo que no
    es verde) aparte;
  - hierba de campo, musgo de las rocas y la hierba que cuelga de los muros: su hierba de antes; el Palacio Negro no
    tenía hierba: lo de sus árboles.
  - la piedra de los muros y de las rocas: del tono del suelo del mapa, con su saturación cambiada como la del suelo y
    su brillo como el de los troncos (en la ciudad, gris; en Namek, verdosa; en el Palacio, morada).
  Esos cambios se midieron con los dibujos de antes el 12-12-2026 y quedan aquí, en CAMBIOS: esa noche Sergio pidió
  borrar los mapas de antes («borra las versiones anteriores de los mapas, deja estas nuevas»), y sus dibujos (y los del
  Konoha de antes) ya no están en el repositorio (sí en su historial de git, antes de ese commit).
  Marineford (12-12-2026 por la noche, Sergio: «quiero cambiar Wano Kuni por Marineford», con dos imágenes de
  Marineford) no tenía mapa de antes: todos sus colores son FIJOS, sacados de esas imágenes (la explanada de piedra
  clara gris azulada, las murallas blancas, los árboles verde oscuro de la isla).
  La Grieta Dimensional (12-12-2026 por la noche, Sergio: «vamos a cambiar también los mapas de la grieta y también del
  final igual que los otros mapas»): no tenía árboles ni hierba de los que sacar un cambio; sus colores también son
  FIJOS: primero, sacados de su suelo de antes (morado oscuro con grietas de luz violeta); luego, a petición suya («la
  grieta hazla de otro color»), rojo carmesí (Claude: distinto del morado y de los demás mapas). (La Arena Final tuvo
  un rato el diseño de Konoha, en mármol crema y dorado; Sergio pidió dejarla como estaba antes.)
Deja en assets/terrain/<mapa>/: hierba.png (el suelo, 256 x 256, como el de Konoha) y elementos.png (el atlas de
Konoha, con las mismas casillas: KONOHA_ATLAS), y en js/terrain.js, entre las marcas <paletas-mapas>, los colores que
el juego pinta él mismo (PALETAS: el fondo mientras carga, el tinte y el borde de luz de la cima de los muros y su
contorno).
Uso: python3 tools/colorear-mapas.py [mapas...] (con Pillow y numpy), después de tools/pack-konoha.py si cambia algo de
Konoha. Sin mapas, los de MAPAS (y PALETAS queda solo con ellos); con mapas, solo esos (y se añaden a PALETAS). Un mapa
nuevo: sus colores en FIJOS (como Marineford) y su nombre en MAPAS.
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
# (y las 11 arenas legendarias de las grietas, una por tipo: grieta-<tipo>, ver ARENAS)
ARENAS = ['grieta-fuego', 'grieta-electrico', 'grieta-agua', 'grieta-tierra', 'grieta-oscuro', 'grieta-fantasmal',
          'grieta-natural', 'grieta-luz', 'grieta-fisico', 'grieta-viento', 'grieta-psiquico']
MAPAS = ['marineford', 'namek', 'shibuya', 'palacio', 'continente', 'grieta'] + ARENAS
# Partes con un color fijo (no sacado de su dibujo de antes): mapa -> parte (suelo, hojas, hierba; arbol: solo los
# árboles grandes; tronco: los de los árboles y pinos; piedra: la de cada dibujo) -> (tono, saturación, brillo) de
# destino para el color medio de esa parte (de lo verde; del tronco y de la piedra, lo que no es verde) en el dibujo de
# Konoha (con un cuarto valor, cuánto se juntan sus tonos: ver cambio); piedra 'igual': sin cambiar; contorno: el
# color del contorno de los muros (RGB); tinte y borde: los de la cima de los muros (RGB; si no, los de Konoha con el
# cambio del suelo); tonos: los colores por los que se multiplica el suelo en sus manchas (ver KONOHA.tierra.tonos en
# js/terrain.js; si no, los de Konoha, algo azulados).
#   Marineford: todo (ver arriba).
#   Palacio Negro: con su cambio, todo salía casi negro (su suelo de antes era muy oscuro, pero con manchas moradas
#   claras, y sus árboles, de un morado más claro que el suelo): el suelo, algo más claro, y los árboles, los pinos y
#   la hierba, de un morado más claro que el suelo, como sus árboles de antes, para que se vean.
#   Grieta Dimensional: rojo carmesí, como un cielo de otra dimensión (antes, morada): suelo rojo oscuro; árboles,
#   pinos y hierba de un escarlata más claro; troncos, piedra y muros, rojo muy oscuro (hojas, hierba y piedra, con sus
#   tonos más juntos: si no, parte de la piedra salía verdosa); la cima de los muros, roja (con el cambio del suelo
#   salía rosa).
FIJOS = {
    'marineford': {'suelo': (0.58, 0.12, 0.72), 'hojas': (0.40, 0.55, 0.47), 'hierba': (0.38, 0.62, 0.25), 'piedra': (0.59, 0.09, 0.66), 'contorno': (22, 30, 44)},
    'palacio': {'suelo': (0.749, 0.36, 0.19), 'hojas': (0.79, 0.36, 0.44), 'hierba': (0.77, 0.30, 0.34)},
    'grieta': {'suelo': (0.985, 0.74, 0.36), 'hojas': (0.015, 0.78, 0.82, 0.3), 'hierba': (0.02, 0.76, 0.80, 0.3), 'tronco': (0.98, 0.35, 0.22),
               'piedra': (0.99, 0.30, 0.32, 0.3), 'contorno': (26, 4, 8), 'tinte': (206, 62, 58), 'borde': (244, 150, 136)},
    # Las 11 arenas legendarias de las grietas (18-12-2026, Sergio: «Jefes y grietas con 11 arenas legendarias, una por
    # tipo. Quiero que haya una arena con cada tipo de color»): el diseño de Konoha con los colores de cada tipo (los de
    # SS.TIPOS, js/data/tipos.js) y su ambiente (Claude): Fuego, una caldera de ceniza con árboles en llamas; Eléctrico,
    # pizarra de tormenta con hojas amarillas; Agua, un glaciar; Tierra, un cañón de arenisca; Oscuro, el vacío;
    # Fantasmal, un cementerio lila; Natural, una selva; Luz, un templo de mármol y oro; Normal, piedra gris; Viento,
    # unas cumbres turquesa; Psíquico, un sueño magenta
    'grieta-fuego': {'suelo': (0.03, 0.55, 0.30), 'hojas': (0.06, 0.88, 0.88, 0.3), 'hierba': (0.04, 0.82, 0.78, 0.3), 'tronco': (0.02, 0.40, 0.18),
                     'piedra': (0.02, 0.28, 0.28, 0.3), 'contorno': (20, 6, 4), 'tinte': (230, 110, 50), 'borde': (255, 190, 120)},
    'grieta-electrico': {'suelo': (0.64, 0.35, 0.30), 'hojas': (0.14, 0.85, 0.90, 0.3), 'hierba': (0.15, 0.75, 0.85, 0.3), 'tronco': (0.62, 0.25, 0.25),
                         'piedra': (0.63, 0.22, 0.42, 0.3), 'contorno': (8, 10, 22), 'tinte': (234, 200, 60), 'borde': (255, 240, 150)},
    'grieta-agua': {'suelo': (0.55, 0.32, 0.78), 'hojas': (0.52, 0.42, 0.92, 0.3), 'hierba': (0.53, 0.48, 0.88, 0.3), 'tronco': (0.60, 0.45, 0.40),
                    'piedra': (0.56, 0.22, 0.74, 0.3), 'contorno': (10, 30, 50), 'tinte': (150, 220, 245), 'borde': (225, 248, 255)},
    'grieta-tierra': {'suelo': (0.08, 0.50, 0.66), 'hojas': (0.11, 0.62, 0.60, 0.3), 'hierba': (0.12, 0.56, 0.74, 0.3), 'tronco': (0.06, 0.50, 0.35),
                      'piedra': (0.05, 0.45, 0.55, 0.3), 'contorno': (40, 20, 8), 'tinte': (220, 160, 90), 'borde': (250, 215, 160)},
    'grieta-oscuro': {'suelo': (0.72, 0.50, 0.17), 'hojas': (0.76, 0.65, 0.48, 0.3), 'hierba': (0.75, 0.60, 0.42, 0.3), 'tronco': (0.75, 0.40, 0.14),
                      'piedra': (0.73, 0.35, 0.24, 0.3), 'contorno': (6, 2, 12), 'tinte': (110, 60, 170), 'borde': (170, 130, 230)},
    'grieta-fantasmal': {'suelo': (0.78, 0.25, 0.32), 'hojas': (0.77, 0.38, 0.80, 0.3), 'hierba': (0.78, 0.42, 0.70, 0.3), 'tronco': (0.78, 0.15, 0.30),
                         'piedra': (0.75, 0.10, 0.46, 0.3), 'contorno': (14, 8, 20), 'tinte': (180, 130, 230), 'borde': (225, 200, 255)},
    'grieta-natural': {'suelo': (0.36, 0.70, 0.30), 'hojas': (0.37, 0.80, 0.62, 0.3), 'hierba': (0.30, 0.78, 0.70, 0.3), 'tronco': (0.07, 0.55, 0.33),
                       'piedra': (0.32, 0.28, 0.42, 0.3), 'contorno': (6, 20, 8), 'tinte': (110, 210, 100), 'borde': (200, 250, 170)},
    'grieta-luz': {'suelo': (0.12, 0.25, 0.88), 'hojas': (0.13, 0.78, 0.98, 0.3), 'hierba': (0.14, 0.58, 0.95, 0.3), 'tronco': (0.10, 0.32, 0.78),
                   'piedra': (0.11, 0.10, 0.92, 0.3), 'contorno': (60, 45, 20), 'tinte': (255, 230, 140), 'borde': (255, 250, 220)},
    'grieta-fisico': {'suelo': (0.60, 0.08, 0.55), 'hojas': (0.30, 0.16, 0.46, 0.3), 'hierba': (0.25, 0.16, 0.56, 0.3), 'tronco': (0.07, 0.20, 0.35),
                      'piedra': (0.60, 0.06, 0.60, 0.3), 'contorno': (20, 22, 26), 'tinte': (190, 195, 205), 'borde': (235, 238, 242)},
    'grieta-viento': {'suelo': (0.45, 0.45, 0.52), 'hojas': (0.47, 0.66, 0.66, 0.3), 'hierba': (0.44, 0.50, 0.80, 0.3), 'tronco': (0.08, 0.30, 0.40),
                      'piedra': (0.52, 0.15, 0.60, 0.3), 'contorno': (6, 24, 22), 'tinte': (110, 220, 200), 'borde': (200, 250, 240)},
    'grieta-psiquico': {'suelo': (0.90, 0.55, 0.30), 'hojas': (0.92, 0.65, 0.85, 0.3), 'hierba': (0.90, 0.55, 0.80, 0.3), 'tronco': (0.88, 0.40, 0.25),
                        'piedra': (0.86, 0.25, 0.45, 0.3), 'contorno': (24, 4, 18), 'tinte': (230, 110, 180), 'borde': (255, 190, 230)},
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
    c = (dh, a[1] / max(de[1], 1e-3), a[2] / max(de[2], 1e-3))
    # (con un cuarto valor, k, los tonos se juntan alrededor del de destino: k 0.5, la mitad de separados)
    return c + (a[3], a[0]) if len(a) > 3 else c


def aplica(rgb, c):
    """Aplica un cambio a colores RGB de 0 a 255 (array ..., 3)."""
    hsv = rgb_hsv(np.asarray(rgb, float) / 255)
    hsv[..., 0] = (hsv[..., 0] + c[0]) % 1
    if len(c) > 3:
        hsv[..., 0] = (c[4] + (((hsv[..., 0] - c[4] + 0.5) % 1) - 0.5) * c[3]) % 1
    hsv[..., 1] = np.clip(hsv[..., 1] * c[1], 0, 1)
    hsv[..., 2] = np.clip(hsv[..., 2] * c[2], 0, 1)
    return np.round(hsv_rgb(hsv) * 255)


def verde(rgb):
    """Lo verde (o amarillo verdoso) de un dibujo: hojas, hierba y musgo; lo demás (troncos, piedra) va aparte."""
    hsv = rgb_hsv(np.asarray(rgb, float) / 255)
    return (hsv[..., 0] > 0.13) & (hsv[..., 0] < 0.55) & (hsv[..., 1] > 0.2)


def img(path):
    return np.asarray(Image.open(os.path.join(TER, path)).convert('RGBA')).astype(float)


# Los cambios de color de cada mapa por partes (suelo, hojas de árboles y pinos, troncos y hierba): (giro del tono,
# x saturación, x brillo), ver cambio. Medidos el 12-12-2026 con los dibujos de los mapas de antes y del Konoha de antes
# (ver arriba), ya borrados
CAMBIOS = {
    'namek': {'suelo': (0.2122918057595442, 1.108644245927483, 0.9025641025641026), 'hojas': (0.1627932756001922, 0.9975732931068407, 0.9808743169398906),
              'tronco': (0.007069751915163236, 1.0217794253938832, 0.863157894736842), 'hierba': (0.12824684661748786, 0.8198433824043518, 1.1165644171779143)},
    'shibuya': {'suelo': (0.37312306798272643, 0.09822370364119659, 0.6974358974358975), 'hojas': (0.37371703394711775, 0.10386906203089441, 0.6612021857923497),
                'tronco': (0.0017892743520830923, 0.883921568627451, 0.8586956521739131), 'hierba': (0.2942802737984316, 0.07235023041474654, 0.6993865030674847)},
    'palacio': {'suelo': (-0.49645022480326184, 0.4205202312138729, 0.2102564102564103), 'hojas': (0.48950723618559244, 0.4041450777202072, 0.3715846994535519),
                'tronco': (-0.004749489668633977, 0.9255555555555555, 0.8369565217391304), 'hierba': (0.4519531641656729, 0.4041450777202072, 0.3715846994535519)},
    'continente': {'suelo': (0.1565805537437449, 0.9372789233025624, 0.36923076923076925), 'hojas': (0.11116680307214666, 0.8036530331875272, 0.5355191256830601),
                   'tronco': (-0.0002235848156714182, 0.8969898675527682, 0.888888888888889), 'hierba': (0.010092238722029467, 0.7978347326557667, 0.5398773006134969)},
}


def cambios(mapa):
    """Los cambios de color de un mapa por partes (ver CAMBIOS; sin ellos, como Marineford: nada cambia, salvo lo que
    diga FIJOS)."""
    return dict(CAMBIOS.get(mapa) or {k: (0.0, 1.0, 1.0) for k in ('suelo', 'hojas', 'tronco', 'hierba')})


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
    C = cambios(mapa)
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
                if parte == 'hojas':
                    t = cambio(medias(rgb[o]), fijos['tronco']) if 'tronco' in fijos else C['tronco']
                else:
                    t = piedra(rgb[o])
                nuevo[o] = aplica(rgb[o], t)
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
        'tinte': rgba(fijos.get('tinte') or aplica([MURO['tinte'][0]], cima)[0], MURO['tinte'][1]),
        'borde': rgba(fijos.get('borde') or aplica([MURO['borde'][0]], cima)[0], MURO['borde'][1]),
        'contorno': hexa(fijos['contorno'] if 'contorno' in fijos else aplica([MURO['contorno']], C['tronco'] if mapa != 'palacio' else C['suelo'])[0]),
    }
    if 'tonos' in fijos:
        pal['tonos'] = list(fijos['tonos'])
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
    """Una hoja con cada mapa: su suelo y sus dibujos encima."""
    filas = [('konoha', base, hierba)] + hojas
    W, H = 760, 300
    out = Image.new('RGB', (W, H * len(filas)), (30, 30, 30))
    for n, (m, at, suelo) in enumerate(filas):
        y0 = n * H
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
