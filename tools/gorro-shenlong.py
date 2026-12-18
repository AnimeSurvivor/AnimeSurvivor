"""Anime Survivor — el gorro navideño de Shenlong (18-12-2026, Sergio: «añádele un gorrito navideño a Shenlong de este
estilo; quiero que se vea bien con todas las animaciones que hace, así que anímalo todo bien»; su dibujo de referencia,
tres gorros de Papá Noel en pixel art: tools/gorro-shenlong/referencia.png).

Pone el gorro en cada fotograma de la hoja de Shenlong (todas sus animaciones y sus 8 direcciones) y la vuelve a empaquetar:
  python3 tools/gorro-shenlong.py            → assets/bosses/shenron-gorro.png y su entrada en js/data/bosssheets.js
  python3 tools/gorro-shenlong.py --vista    → además, /tmp/gorro-shenlong.png: todos los fotogramas con el gorro

Cómo:
  - Los gorros: los tres de la referencia, recortados y reducidos a su tamaño en la hoja (con sus colores: rojo, blanco y
    lila, y su borde oscuro). De lado, el que cae hacia atrás (la borla a la espalda de Shenlong); de espaldas, el de
    frente (la borla le cae por la nuca); de frente, uno de lado, para que la borla no le tape la cara.
  - Dónde va la cabeza en cada fotograma: en su reposo (idle-1) se marca a mano, en cada dirección, el centro de la
    frente, donde nacen los cuernos (CABEZA); en los demás fotogramas de esa dirección se buscan sus cuernos (la forma
    de los del reposo, desplazada y girada, donde más encaja, cerca de donde estaban en el fotograma de antes: los
    cuernos no cambian cuando abre las fauces) y el gorro va ahí, girado igual. Así sigue a la cabeza en el paseo, en
    el ataque, en el rugido y en la aparición. Si no se encuentra (un fotograma casi vacío, como los de la aparición
    cuando se va por el cielo), sin gorro. Los cuernos que asomarían por el gorro se borran.
  - El icono de Shenlong (assets/bosses/shenron-icono.png: Ranking y Novedades) es su reposo de frente: también con el
    gorro (el de antes se guarda la primera vez en assets/bosses/src/shenron/icono-sin-gorro.png).
  - La hoja sin gorro (la de tools/pack-characters.ps1) se guarda la primera vez en assets/bosses/src/shenron/
    (sin-gorro.png y sin-gorro.json, sus recortes): no se publica (las carpetas src no van al juego). Si se vuelve a
    generar la hoja de Shenlong con tools/pack-characters.ps1, se vuelve a pasar esto: toma esa como la nueva sin gorro.
  - La hoja con gorro tiene otro nombre (shenron-gorro.png) para que nadie mezcle la imagen vieja, guardada en la caché del
    navegador, con los recortes nuevos.
"""
import json, math, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEETS = os.path.join(ROOT, 'js', 'data', 'bosssheets.js')
SRC_DIR = os.path.join(ROOT, 'assets', 'bosses', 'src', 'shenron')
SRC_PNG, SRC_JSON = os.path.join(SRC_DIR, 'sin-gorro.png'), os.path.join(SRC_DIR, 'sin-gorro.json')
ICONO, ICONO_SRC = os.path.join(ROOT, 'assets', 'bosses', 'shenron-icono.png'), os.path.join(SRC_DIR, 'icono-sin-gorro.png')
OUT_REL = 'assets/bosses/shenron-gorro.png'
REF = os.path.join(ROOT, 'tools', 'gorro-shenlong', 'referencia.png')

# Los gorros de la referencia (sus columnas en referencia.png): 0, de lado con la borla a la derecha; 1, de lado con la
# borla a la izquierda; 2, de frente
GORROS_X = [(40, 172), (200, 350), (386, 516)]
# Sus colores (los de la referencia): el borde, tres rojos, el blanco y dos lilas
PAL = [(14, 6, 22), (96, 0, 32), (168, 12, 40), (232, 32, 48), (240, 232, 240), (216, 192, 224), (160, 128, 192)]
BORDE = 0
# La cabeza en el reposo (idle-1) de cada dirección (0 arriba, 1 arriba-derecha … 7 arriba-izquierda), en px de su
# fotograma: (x, y) el centro de la frente, donde nacen los cuernos; w el ancho del gorro; g cuál de los tres; giro: lo que
# se inclina el gorro (grados; + a la derecha)
CABEZA = {
    0: dict(x=44, y=25, w=40, g=2, giro=0),
    1: dict(x=63, y=24, w=40, g=1, giro=-6),
    2: dict(x=90, y=27, w=40, g=1, giro=-8),
    3: dict(x=70, y=23, w=40, g=1, giro=-6),
    4: dict(x=60, y=25, w=42, g=0, giro=4),
    5: dict(x=40, y=24, w=40, g=0, giro=6),
    6: dict(x=34, y=27, w=40, g=0, giro=8),
    7: dict(x=34, y=22, w=40, g=0, giro=6),
}
# La cabeza se encuentra por sus cuernos (lo único que no cambia cuando abre las fauces o se lanza): la forma de los
# cuernos del reposo de esa dirección (los px de color cuerno por encima de la frente, a CU_X px a los lados), girada,
# donde más px caen sobre cuernos del fotograma. CU_COL: sus colores (no el amarillo claro, que es también el de la tripa)
CU_COL = [(208, 165, 95), (152, 111, 67), (186, 140, 83), (108, 78, 57)]
CU_X, CU_Y = 20, 3
BUSCA = 40          # a cuántos px de donde estaría se busca (de un fotograma al siguiente)
GIROS = range(-24, 25, 4)  # cuánto puede girar la cabeza (grados; cuanto más lejos del giro del fotograma de antes, peor)
LEJOS = 0.004       # lo que resta cada px de distancia (para quedarse con el sitio más cercano si dos encajan igual)
BIEN = 0.48         # por debajo de esta parte de los cuernos encajada, no se encuentra: sin gorro
# Las animaciones, en orden, para seguir la cabeza de un fotograma al siguiente (desde su reposo, idle-1). La aparición
# (solo de frente): desde el principio hacia delante y, desde el final (posada, como en reposo), hacia atrás
# (la aparición, solo de frente, sube y baja del cielo: su cabeza se busca en todo el fotograma, con la del reposo)
SECUENCIAS = [['walk-%d' % i for i in range(1, 9)], ['punch-%d' % i for i in range(2, 10)]]
SUELTOS = ['spawn-%d' % i for i in range(2, 30)]
# Los cuernos que asoman por encima del gorro se borran (sus colores; y el borde oscuro que se queda suelto)
CUERNO = {(208, 165, 95), (152, 111, 67), (186, 140, 83), (108, 78, 57), (236, 199, 114)}
MARGEN = 40
SUELTO = 40   # px como mucho de un trozo suelto junto al gorro que se borra


def lee_entrada():
    s = open(SHEETS, encoding='utf-8').read()
    m = re.search(r"\n  shenron: \{(.*?)\n  \] \},", s, re.S)
    if not m: sys.exit('No encuentro a shenron en js/data/bosssheets.js')
    txt = m.group(0)
    names = json.loads(re.search(r"names: (\[.*?\])", txt).group(1).replace("'", '"'))
    rows = json.loads(re.search(r"rows: (\[.*\])\s*\}", txt, re.S).group(1))
    src = re.search(r"src: '([^']+)'", txt).group(1)
    pad = int(re.search(r"pad: (\d+)", txt).group(1))
    return s, m, dict(src=src, pad=pad, names=names, rows=rows, gorro='gorro: true' in txt)


def gorros():
    ref = Image.open(REF).convert('RGB')
    a = np.asarray(ref).astype(np.int32)
    bg = a[2, 2]
    out = []
    for x0, x1 in GORROS_X:
        c = a[:, x0:x1]
        m = (np.abs(c - bg).sum(axis=2) > 45)
        ys, xs = np.nonzero(m)
        c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        m = m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        rgba = np.dstack([c, m * 255]).astype(np.uint8)
        out.append(Image.fromarray(rgba, 'RGBA'))
    return out


def a_paleta(img):
    """Reduce el gorro (ya a su tamaño) a los colores de la referencia, con su borde oscuro de 1 px"""
    a = np.asarray(img).astype(np.float64)
    al = a[:, :, 3] / 255.0
    rgb = np.where(al[:, :, None] > 0, a[:, :, :3] / np.maximum(al[:, :, None], 1e-6), 0)
    op = al >= 0.45
    P = np.array(PAL, dtype=np.float64)
    d = ((rgb[:, :, None, :] - P[None, None, :, :]) ** 2).sum(axis=3)
    idx = d.argmin(axis=2)
    h, w = op.shape
    # (el borde: lo transparente junto a algo del gorro que no sea borde)
    pad = np.pad(op & (idx != BORDE), 1)
    junto = pad[:-2, 1:-1] | pad[2:, 1:-1] | pad[1:-1, :-2] | pad[1:-1, 2:]
    idx = np.where(~op & junto, BORDE, idx)
    op = op | junto
    out = np.zeros((h, w, 4), np.uint8)
    out[:, :, :3] = P[idx].astype(np.uint8)
    out[:, :, 3] = np.where(op, 255, 0)
    return Image.fromarray(out, 'RGBA')


def gorro_listo(G, cab):
    """El gorro de la cabeza cab: a su ancho (con un px de borde alrededor) y su ancla (el centro del ribete blanco)"""
    g = G[cab['g']]
    w = cab['w']
    h = max(1, round(g.height * w / g.width))
    pre = Image.new('RGBA', (w + 2, h + 2))
    pre.alpha_composite(g.resize((w, h), Image.BOX), (1, 1))
    img = a_paleta(pre)
    a = np.asarray(img)
    blanco = np.all(np.abs(a[:, :, :3].astype(int) - np.array(PAL[4])) < 4, axis=2) | np.all(np.abs(a[:, :, :3].astype(int) - np.array(PAL[5])) < 4, axis=2)
    blanco &= a[:, :, 3] > 0
    ys, xs = np.nonzero(blanco)
    # (de los de abajo: el ribete, no la borla)
    lim = np.percentile(ys, 30)
    sel = ys >= lim
    return img, (float(xs[sel].mean()), float(ys[sel].mean()))


def gira(img, anc, ang):
    """Gira el gorro ang grados (+: a la derecha) alrededor de su ancla, sin suavizar; devuelve la imagen y su ancla"""
    if not ang: return img, anc
    w, h = img.size
    big = img.rotate(-ang, resample=Image.NEAREST, expand=True)
    t = math.radians(ang)
    cx, cy = w / 2, h / 2
    dx, dy = anc[0] - cx, anc[1] - cy
    rx, ry = dx * math.cos(t) - dy * math.sin(t), dx * math.sin(t) + dy * math.cos(t)
    return big, (big.width / 2 + rx, big.height / 2 + ry)


def cuernos(fr):
    """Los px de color cuerno del fotograma (y uno más alrededor, para que encaje aunque se mueva un px)"""
    a = np.asarray(fr)
    m = np.zeros(a.shape[:2], bool)
    for c in CU_COL: m |= np.all(a[:, :, :3] == c, axis=2) & (a[:, :, 3] > 0)
    p = np.pad(m, 1)
    return m | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]


def forma(fr, cab):
    """La forma de los cuernos del reposo: sus px respecto a la frente"""
    a = np.asarray(fr)
    m = np.zeros(a.shape[:2], bool)
    for c in CU_COL: m |= np.all(a[:, :, :3] == c, axis=2) & (a[:, :, 3] > 0)
    ys, xs = np.nonzero(m)
    sel = (ys <= cab['y'] + CU_Y) & (np.abs(xs - cab['x']) <= CU_X)
    return np.stack([xs[sel] - cab['x'], ys[sel] - cab['y']], 1).astype(float)


def girada(P, ang):
    t = math.radians(ang); c, s = math.cos(t), math.sin(t)
    return np.unique(np.round(np.stack([P[:, 0] * c - P[:, 1] * s, P[:, 0] * s + P[:, 1] * c], 1)).astype(int), axis=0)


def busca(fr, P, angs, cerca, R=BUSCA, kl=LEJOS, a0=0):
    """El sitio (x, y de la frente) y el giro donde más px de la forma P caen sobre cuernos de fr, a R px de `cerca`"""
    m = cuernos(fr).astype(np.float32)
    H, W = m.shape
    o = R + 50
    M = np.pad(m, o)
    cx, cy = int(round(min(max(cerca[0], 0), W))), int(round(min(max(cerca[1], 0), H)))
    yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
    lejos = kl * np.hypot(xx, yy)
    mejor = (-1.0, None, None, 0)
    for ang in angs:
        Q = girada(P, ang)
        S = np.zeros((2 * R + 1, 2 * R + 1), np.float32)
        for ox, oy in Q:
            y0, x0 = o + cy - R + oy, o + cx - R + ox
            S += M[y0:y0 + 2 * R + 1, x0:x0 + 2 * R + 1]
        S = S / len(Q) - lejos - 0.002 * abs(ang - a0)
        i = np.unravel_index(np.argmax(S), S.shape)
        if S[i] > mejor[0]: mejor = (float(S[i]), cx - R + int(i[1]), cy - R + int(i[0]), ang)
    return mejor


def sin_cuernos(lien, gimg, gx, gy):
    """Borra de lien (el fotograma) los cuernos que asomarían por el gorro (pegado en gx, gy): los píxeles de color de
    cuerno por encima y a los lados del gorro que están junto a él o unidos a esos, y el borde oscuro que se queda suelto"""
    a = np.array(lien)
    H, W = a.shape[:2]
    g = np.asarray(gimg)[:, :, 3] > 0
    hm = np.zeros((H, W), bool)
    hm[gy:gy + g.shape[0], gx:gx + g.shape[1]] = g[:max(0, min(g.shape[0], H - gy)), :max(0, min(g.shape[1], W - gx))]
    # la zona: encima del gorro (hasta 10 px) y a sus lados (hasta 6 px), por encima de su ala
    ys, xs = np.nonzero(hm)
    if not len(ys): return
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    zona = np.zeros((H, W), bool)
    zona[max(0, y0 - 10):max(0, y1 - 3), max(0, x0 - 6):x1 + 7] = True
    cuerno = np.zeros((H, W), bool)
    for (r, gg, b) in CUERNO:
        cuerno |= (a[:, :, 0] == r) & (a[:, :, 1] == gg) & (a[:, :, 2] == b) & (a[:, :, 3] > 0)
    cand = cuerno & zona & ~hm
    # los que están a 3 px o menos del gorro, y los unidos a ellos
    cerca = hm.copy()
    for _ in range(3):
        p = np.pad(cerca, 1)
        cerca = cerca | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:] | p[:-2, :-2] | p[:-2, 2:] | p[2:, :-2] | p[2:, 2:]
    borra = np.zeros((H, W), bool)
    pila = list(zip(*np.nonzero(cand & cerca)))
    while pila:
        y, x = pila.pop()
        if borra[y, x]: continue
        borra[y, x] = True
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                yy, xx = y + dy, x + dx
                if 0 <= yy < H and 0 <= xx < W and cand[yy, xx] and not borra[yy, xx]: pila.append((yy, xx))
    a[borra, 3] = 0
    # y los trocitos que se quedan sueltos junto al gorro (puntas de cuerno y su borde, que el gorro separa del resto): lo
    # que, sin el gorro, no está unido al cuerpo, está en la zona y es pequeño
    op = (a[:, :, 3] > 0) & ~hm
    visto = np.zeros((H, W), bool)
    for y, x in zip(*np.nonzero(op & zona)):
        if visto[y, x]: continue
        trozo, pila, dentro = [], [(y, x)], True
        visto[y, x] = True
        while pila:
            cy, cx = pila.pop(); trozo.append((cy, cx))
            if not zona[cy, cx]: dentro = False
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    yy, xx = cy + dy, cx + dx
                    if 0 <= yy < H and 0 <= xx < W and op[yy, xx] and not visto[yy, xx]:
                        visto[yy, xx] = True; pila.append((yy, xx))
        if dentro and len(trozo) <= SUELTO:
            for cy, cx in trozo: a[cy, cx, 3] = 0
    lien.paste(Image.fromarray(a, 'RGBA'))


def main():
    vista = '--vista' in sys.argv
    s, m, E = lee_entrada()
    if not E['gorro']:
        # la hoja de ahora es la de tools/pack-characters.ps1, sin gorro: se guarda como la fuente
        os.makedirs(SRC_DIR, exist_ok=True)
        Image.open(os.path.join(ROOT, E['src'])).save(SRC_PNG, optimize=True)
        json.dump(dict(pad=E['pad'], names=E['names'], rows=E['rows']), open(SRC_JSON, 'w'), separators=(',', ':'))
        viejo = os.path.join(ROOT, E['src'])
    else:
        viejo = None
    F = json.load(open(SRC_JSON))
    hoja = Image.open(SRC_PNG).convert('RGBA')
    names, rows, pad = F['names'], F['rows'], F['pad']
    G = gorros()
    listos = {d: gorro_listo(G, CABEZA[d]) for d in CABEZA}

    def recorte(f):
        x, y, w, h = f[:4]
        return hoja.crop((x, y, x + w, y + h))

    base = rows[names.index('idle-1')]
    # dónde está la frente en cada fotograma (r, d) → (x, y, giro): el reposo, marcado a mano (CABEZA); los demás,
    # siguiendo la cabeza de un fotograma al siguiente
    sitio, log = {}, []
    nota = {}
    for d, cab in CABEZA.items():
        r0 = names.index('idle-1')
        P = forma(recorte(base[d]), cab)
        sitio[(r0, d)] = (cab['x'], cab['y'], 0)
        for seq in SECUENCIAS:
            prev = (r0, d)
            for n in seq:
                if n not in names: continue
                r = names.index(n); f = rows[r][d]
                if f[2] < 8 or f[3] < 8: continue
                px, py, pa = sitio[prev]
                pf = rows[prev[0]][d]
                cerca = (px - pf[4] + f[4], py - pf[5] + f[5])
                e, hx, hy, ang = busca(recorte(f), P, GIROS, cerca, a0=pa)
                if hx is None or e < BIEN:
                    log.append((n, d, None, round(e, 2))); continue
                sitio[(r, d)] = (hx, hy, ang); nota[(r, d)] = e
                log.append((n, d, (round(e, 2), hx, hy, ang)))
                prev = (r, d)
        # la aparición: en todo el fotograma
        for n in SUELTOS:
            if n not in names: continue
            r = names.index(n); f = rows[r][d]
            if f[2] < 20 or f[3] < 20: continue
            e, hx, hy, ang = busca(recorte(f), P, GIROS, (f[2] / 2, f[3] / 2), R=max(f[2], f[3]) // 2 + 8, kl=0)
            if hx is None or e < BIEN: log.append((n, d, None, round(e, 2))); continue
            sitio[(r, d)] = (hx, hy, ang); nota[(r, d)] = e; log.append((n, d, (round(e, 2), hx, hy, ang)))
    # una dirección que repite el dibujo de otra (el ataque hacia arriba es el de arriba-derecha): el gorro de la que mejor
    # encaja sus cuernos, en las dos
    alias = {}
    for r, row in enumerate(rows):
        for d, f in enumerate(row):
            if f[2] < 8: continue
            for d2 in range(d):
                f2 = row[d2]
                if f2[2:4] != f[2:4] or not np.array_equal(np.asarray(recorte(f)), np.asarray(recorte(f2))): continue
                bueno, copia = (d, d2) if nota.get((r, d), -1) >= nota.get((r, d2), -1) else (d2, d)
                if (r, bueno) in sitio:
                    sitio[(r, copia)] = sitio[(r, bueno)]; alias[(r, copia)] = bueno
                break

    nuevos = []
    for r, row in enumerate(rows):
        nrow = []
        for d, f in enumerate(row):
            x, y, w, h, ax, ay = f[:6]
            rx, ry = (f[6], f[7]) if len(f) > 6 else (w, ay / 2)
            fr = recorte(f)
            if (r, d) not in sitio:
                nrow.append((fr, ax, ay, rx, ry)); continue
            hx, hy, ang = sitio[(r, d)]
            dv = alias.get((r, d), d)
            cab = CABEZA[dv]
            gimg, ganc = listos[dv]
            gimg, ganc = gira(gimg, ganc, ang + cab['giro'])
            lien = Image.new('RGBA', (w + 2 * MARGEN, h + 2 * MARGEN))
            lien.alpha_composite(fr, (MARGEN, MARGEN))
            gx, gy = int(round(MARGEN + hx - ganc[0])), int(round(MARGEN + hy - ganc[1]))
            sin_cuernos(lien, gimg, gx, gy)
            lien.alpha_composite(gimg, (gx, gy))
            # el recorte nuevo: el de antes más el gorro
            x0, y0 = min(MARGEN, gx), min(MARGEN, gy)
            x1, y1 = max(MARGEN + w, gx + gimg.width), max(MARGEN + h, gy + gimg.height)
            nf = lien.crop((x0, y0, x1, y1))
            nrow.append((nf, ax + MARGEN - x0, ay + MARGEN - y0, rx + MARGEN - x0, ry + MARGEN - y0))
        nuevos.append(nrow)

    # empaquetar: una fila de la hoja por fotograma (sus 8 direcciones, de izquierda a derecha), con pad px entre medias
    W = max(sum(fr.width + pad for fr, *_ in row) for row in nuevos)
    H = sum(max(fr.height for fr, *_ in row) + pad for row in nuevos)
    out = Image.new('RGBA', (W, H))
    nrows, y = [], 0
    for row in nuevos:
        x, hh, nr = 0, 0, []
        for fr, ax, ay, rx, ry in row:
            out.alpha_composite(fr, (x, y))
            nr.append([x, y, fr.width, fr.height, ax, ay, rx, ry])
            x += fr.width + pad; hh = max(hh, fr.height)
        nrows.append(nr); y += hh + pad
    out.save(os.path.join(ROOT, OUT_REL), optimize=True)

    # la entrada de js/data/bosssheets.js
    lines = ',\n'.join('    [' + ', '.join('[' + ', '.join(str(v) for v in f) + ']' for f in r) + ']' for r in nrows)
    ent = ("\n  shenron: { src: '" + OUT_REL + "', pad: " + str(pad) + ", gorro: true, names: [" + ', '.join("'" + n + "'" for n in names) + "], rows: [\n" + lines + "\n  ] },")
    s = s[:m.start()] + ent + s[m.end():]
    open(SHEETS, 'w', encoding='utf-8').write(s)
    if viejo and os.path.abspath(viejo) != os.path.abspath(os.path.join(ROOT, OUT_REL)) and os.path.exists(viejo):
        os.remove(viejo)  # (la de antes, sin gorro, ya está en src)
    sin = [l for l in log if l[2] is None]
    print('hoja:', out.size, '· fotogramas con gorro:', len(sitio), '· sin encontrar la cabeza:', [(l[0], l[1]) for l in sin])
    icono(recorte(base[4]), listos)
    if vista:
        vista_png(nuevos, names, '/tmp/gorro-shenlong.png')
    json.dump(log, open('/tmp/gorro-shenlong.json', 'w'))


def icono(fr4, listos):
    """El icono (128×128) es el reposo de frente: sus cuernos, buscados en él, y el gorro de frente encima"""
    if not os.path.exists(ICONO_SRC):
        os.makedirs(SRC_DIR, exist_ok=True)
        Image.open(ICONO).save(ICONO_SRC, optimize=True)
    ic = Image.open(ICONO_SRC).convert('RGBA')
    cab = CABEZA[4]
    e, hx, hy, ang = busca(ic, forma(fr4, cab), range(-8, 9, 4), (ic.width / 2, ic.height / 2), R=ic.width // 2 + 8, kl=0)
    if e < BIEN: print('icono: no se encuentra la cabeza'); return
    gimg, ganc = gira(*listos[4], ang + cab['giro'])
    gx, gy = int(round(hx - ganc[0])), int(round(hy - ganc[1]))
    # (si el gorro se saliera por arriba, el dibujo baja)
    dy = max(0, -gy)
    lien = Image.new('RGBA', ic.size)
    lien.alpha_composite(ic, (0, dy))
    sin_cuernos(lien, gimg, gx, gy + dy)
    lien.alpha_composite(gimg, (gx, gy + dy))
    lien.save(ICONO, optimize=True)
    print('icono:', (hx, hy, ang), 'bajado', dy)


def vista_png(nuevos, names, path):
    C = 190
    filas = [r for r in range(len(nuevos)) if any(fr.width > 8 for fr, *_ in nuevos[r])]
    out = Image.new('RGBA', (8 * C, len(filas) * C), (40, 40, 46, 255))
    for i, r in enumerate(filas):
        for d, (fr, ax, ay, rx, ry) in enumerate(nuevos[r]):
            if fr.width <= 8: continue
            out.alpha_composite(fr, (max(0, d * C + C // 2 - ax), max(0, i * C + C - 12 - ay)))
    out.save(path)


if __name__ == '__main__':
    main()
