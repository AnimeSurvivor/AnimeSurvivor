# Anime Survivor - empaqueta personajes de PixelLab sin Windows (14-12-2026, al añadir los 60 personajes nuevos).
#
# Versión en Python de lo que hacen con un personaje las herramientas de PowerShell (que necesitan Windows):
#   - la hoja de animación: C) Pack-PixelLab de tools/pack-characters.ps1 → assets/characters/<id>.png y su entrada en
#     js/data/charsheets.js (SS.CHAR_SHEETS), con el mismo formato, las mismas anclas y el mismo orden;
#   - el retrato: tools/pack-retratos.ps1 → assets/portraits/<id>.png (288 x 288, mismo encuadre que todos) y la lista
#     de js/data/portraits.js;
#   - la foto de los menús: b) de tools/pack-photos.ps1 (sus 8 imágenes quietas, a 5 por segundo) → assets/fotos/<id>.png
#     y su entrada en js/data/photos.js.
# La exportación de PixelLab va tal cual en assets/characters/src/<id>/ (metadata.json y su carpeta). Probado con
# Naruto: su hoja sale píxel a píxel igual que la de la herramienta de PowerShell, con las mismas anclas.
#
# Uso:  python3 tools/pack-pixellab.py kakashi neji ...      (solo esos; los demás se quedan como estaban)
#       python3 tools/pack-pixellab.py --jefe lucifero ...    (jefes de las grietas, 14-12-2026: ver más abajo)
#
# Jefes de las grietas (--jefe): como C) de pack-characters.ps1 con los jefes: la exportación en
# assets/bosses/src/<id>/, su hoja en assets/bosses/<id>.png y su entrada en js/data/bosssheets.js (SS.BOSS_SHEETS),
# sin retrato ni foto. No se quita ningún fotograma salvo los de SKIP (el ataque de los jefes empieza en punch-1: ver
# plSheet en js/data/levels.js). Probado con los 20 de antes (menos Shenron, cuya aparición usa $PL_FADETOP, que esta
# herramienta no tiene): sus hojas salen píxel a píxel iguales que las de la herramienta de PowerShell.
#
# Nombres de las animaciones (PixelLab las llama como el principio de su prompt o como se las renombró): como en
# pack-characters.ps1 ($PL_KEYS), y NAMES para las que no encajan. SKIP: fotogramas que no se guardan (el 1.º del ataque
# y del golpe recibido es el reposo). DIRFIX: direcciones cambiadas, igual que $PL_DIRFIX.
import json, math, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAD = 2
PL_DIRS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
PL_OPP = {'east': 'west', 'west': 'east', 'north-east': 'north-west', 'north-west': 'north-east', 'south-east': 'south-west', 'south-west': 'south-east'}
FREE = ['run', 'walk']
PL_KEYS = [
    ('dead', r'^(defeat\w*|death|dying|dies?|dead|faint\w*|ko|der+ota\w*|muert\w*|muere|collaps\w*)$'),
    ('hurt', r'^(recoil\w*|hurt\w*|hits?|impact\w*|damage\w*|flinch\w*|recibid\w*|herid\w*|dano)$'),
    ('punch', r'^(at+ac?k\w*|ataque\w*|atac\w*|punch\w*|strike\w*|striking|golpe|golpes|cast|casting|lowers)$'),
    ('run', r'^(run|runs|running|sprint\w*|corr\w*)$'),
    ('walk', r'^(walk\w*|camin\w*|anda\w*)$'),
    ('idle', r'^(idle\w*|breath\w*|standing|reposo|quieto)$'),
]
# '<id>/<carpeta>' = nombre del juego (como $PL_NAMES). Los 60 nuevos (14-12-2026): ataques «Lower_the_body…» y golpes
# recibidos «Snap_the_upper_body…», sin ninguna palabra de PL_KEYS; el de Higuruma, «golpe_recibdo» (sin la i: si no,
# «golpe» lo haría un ataque)
NAMES = {
    # (los de $PL_NAMES de pack-characters.ps1, para poder rehacer con esta herramienta a los de antes)
    'kid/Lower_the_body_by_bending_the_knees_and_leaning_th': 'punch',
    'katakuri/Lower_the_body_and_bend_the_knees_while_leaning_th': 'punch',
    'yuki/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'mahito/Snap_the_upper_body_slightly_backward_in_a_sharp_r': 'hurt',
    'charmy/Lower_the_body_by_bending_the_knees_and_leaning_th': 'punch',
    'gordon/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'pouf/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'luffy/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'robin/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'naruto/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'trunks/Snap_the_upper_body_backward_and_flare_the_arms_ou': 'hurt',
    'meruem/derrota-eefc2a54': 'hurt',
    # los nuevos
    'jack/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'uvogin/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'androide18/Lower_the_body_bend_the_knees_and_lean_the_torso_f': 'punch',
    'kashimo/Lower_the_body_by_bending_the_knees_and_lean_the_t': 'punch',
    'kakashi/Lower_the_body_by_bending_the_knees_and_leaning_th': 'punch',
    'hagoromo/Lower_the_body_and_bend_the_knees_leaning_the_tors': 'punch',
    'knuckle/Lower_body_rapidly_by_bending_knees_and_leaning_th': 'punch',
    'vetto/Snap_the_upper_body_slightly_backward_into_a_flinc': 'hurt',
    'higuruma/golpe_recibdo': 'hurt',
}
# (los jefes: los de $PL_SKIP de pack-characters.ps1)
SKIP = {
    'devorador': ['dead-5', 'dead-6', 'dead-7', 'dead-8', 'dead-9'],
}
# '<dirección>' o '<animación>/<dirección>' = carpeta de la exportación ('~' delante: reflejada; '-': vacía)
DIRFIX = {
    # los jefes de las grietas de $PL_DIRFIX de pack-characters.ps1 (sus porqués, allí)
    'kurama': {'east': 'west', 'west': 'east', 'north-east': 'north-west', 'north-west': 'north-east'},
    'birdy': {'punch/north': 'north-east', 'dead/east': 'north-east', 'dead/west': 'north-west'},
    'chomei': {'punch/north': 'north-east', 'dead/east': 'south-east', 'dead/west': 'south-west'},
    'gyuki': {'dead/north-east': 'north', 'dead/north-west': 'north', 'dead/east': 'south-east', 'dead/west': 'south-west'},
    'isobu': {'dead/east': 'south-east', 'dead/west': 'south-west'},
    'jubi': {'dead/north-east': 'north', 'dead/north-west': 'north'},
    'kokuo': {'dead/north-east': 'north', 'dead/north-west': 'north'},
    'laboon': {'dead/north-east': 'north', 'dead/north-west': 'north', 'punch/north-east': 'east', 'punch/north-west': 'west'},
    'matatabi': {'punch/north': 'north-east', 'dead/north-east': 'north', 'dead/north-west': 'north'},
    'megalo': {'dead/north': 'south', 'dead/north-east': 'south', 'dead/east': 'south', 'dead/south-east': 'south',
               'dead/south-west': 'south', 'dead/west': 'south', 'dead/north-west': 'south'},
    'momoo': {'north-east': 'north-west', 'north-west': 'north-east', 'south-east': 'south-west', 'south-west': 'south-east', 'west': '~east',
              'idle/south-east': '~south-east', 'idle/south-west': 'south-east', 'dead/north-east': 'north', 'dead/north-west': 'north'},
    'pulpoglobo': {'dead/south': 'south-east'},
    'saiken': {'walk/south-east': 'east', 'walk/south-west': 'west'},
    'senorcosta': {'dead/south': 'south-east', 'dead/north-east': 'north', 'dead/north-west': 'north', 'punch/north': 'north-east'},
    'shukaku': {'punch/north': 'north-east', 'dead/north-east': 'north', 'dead/north-west': 'north', 'dead/east': 'south-east', 'dead/west': 'south-west'},
    'songoku': {'punch/north': 'north-west', 'dead/north-east': 'north', 'dead/north-west': 'north', 'dead/east': 'south-east', 'dead/west': 'south-west'},
    'wadatsumi': {'idle/north': 'north-east', 'idle/north-east': 'east', 'idle/east': 'south-east', 'idle/south-east': 'south',
                  'idle/south': 'south-west', 'idle/south-west': 'west', 'idle/west': 'north-west', 'idle/north-west': 'north',
                  'walk/north': 'north-east', 'walk/north-east': '~north', 'walk/north-west': 'north',
                  'punch/north': 'north', 'punch/north-east': '~north', 'punch/north-west': 'north',
                  'dead/north': 'north-east', 'dead/north-east': '~north', 'dead/north-west': 'north', 'dead/east': 'south-east', 'dead/west': 'south-west'},
    'zunesha': {'south-east': 'south-west', 'south-west': 'south-east', 'punch/north': 'north-east', 'dead/east': 'south-west', 'dead/west': 'south-east'},
    # Jefes de Black Clover (14-12-2026; revisados fotograma a fotograma). Naamah y Zagred: su derrota en las diagonales
    # de arriba se gira de lado a media caída y enseña la cara: sale de la de arriba, que cae de espaldas sin girarse
    # Demonios Gemelos: medio de fuego y medio de hielo. Al andar, atacar y caer, PixelLab hizo sus tres direcciones de la
    # izquierda reflejando las de la derecha (de lado, hielo en las dos); sus imágenes quietas, no (de lado a la
    # izquierda, fuego): al pararse cambiaba de alas. Quietos a la izquierda, también las de la derecha reflejadas
    'gemelos': {'idle/south-west': '~south-east', 'idle/west': '~east', 'idle/north-west': '~north-east'},
    'naamah': {'dead/north-east': 'north', 'dead/north-west': 'north'},
    'zagred': {'dead/north-east': 'north', 'dead/north-west': 'north'},
    # Personajes (16-12-2026). Gakuganji: PixelLab le hizo el este y el oeste al revés en todo (quieto, al correr, al
    # atacar, al recibir y al caer): en su carpeta east mira a la izquierda y en west, a la derecha. Corriendo hacia la
    # derecha miraba hacia la izquierda (lo vio el usuario). Las diagonales están bien
    'gakuganji': {'east': 'west', 'west': 'east'},
}
# Fotogramas con algo que sobra, que se borra al leerlos ('<id>' = {'<animación>/<carpeta de la exportación>': ...}):
# en las filas y0..y1 de su lienzo, los píxeles claros (los tres colores por encima de `claro`) toman el color del
# primero que no lo es por encima de esas filas, en su columna (o se quedan transparentes, si ese lo es).
# Adramelech (14-12-2026): en su derrota hacia arriba, del 5.º fotograma al 9.º, PixelLab le escribió encima de la capa
# una línea de letras blancas sin sentido (filas 140-142 de su lienzo de 208)
BORRAR = {
    'adramelech': {'dead/north': {'y': [139, 143], 'claro': 150}},
}


def read_rgba(path):
    return np.array(Image.open(path).convert('RGBA'))


# caja de los píxeles no transparentes: [x0, y0, x1, y1, centro x (media), cuántos] (sin ninguno, x1 = -1)
def opaque_box(px):
    h, w = px.shape[:2]
    ys, xs = np.nonzero(px[:, :, 3] > 0)
    if not len(xs):
        return [w, h, -1, -1, 0, 0]
    return [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()), round(int(xs.sum()) / len(xs)), len(xs)]


# rectángulo (x0, y0, cw x ch); lo que cae fuera, transparente
def crop_rect(px, x0, y0, cw, ch):
    h, w = px.shape[:2]
    o = np.zeros((ch, cw, 4), np.uint8)
    xa, xb, ya, yb = max(0, x0), min(w, x0 + cw), max(0, y0), min(h, y0 + ch)
    if xb > xa and yb > ya:
        o[ya - y0:yb - y0, xa - x0:xb - x0] = px[ya:yb, xa:xb]
    return o


# punta del fotograma: el punto opaco (alfa >= 128) más a la derecha (y: media de las 8 columnas más a la derecha)
def reach(d):
    h, w = d.shape[:2]
    op = d[:, :, 3] >= 128
    cols = np.nonzero(op.any(axis=0))[0]
    if not len(cols):
        return [w // 2, h // 2]
    rx = int(cols.max())
    ys, xs = np.nonzero(op[:, max(0, rx - 8):rx + 1])
    return [rx, round(int(ys.sum()) / len(ys))]


def median(v):
    s = sorted(v)
    return s[(len(s) - 1) // 2] if len(s) % 2 else (s[len(s) // 2 - 1] + s[len(s) // 2]) / 2


def pl_source(pid, a, d):
    fix = DIRFIX.get(pid) or {}
    spec = fix.get(a['name'] + '/' + d) or fix.get(d)
    if spec == '-':
        return {'paths': [], 'mirror': False, 'label': '-', 'empty': True, 'folder': None}
    if not spec:
        if d in a['dirs']:
            spec = d
        else:
            v = sorted(k for k in a['dirs'] if k.startswith(d + '-') and k not in PL_DIRS)
            if v:
                spec = v[0]; print(f'  aviso {pid}: {a["src"]} no trae {d}; se usa {v[0]}')
            elif d in PL_OPP and PL_OPP[d] in a['dirs']:
                spec = '~' + PL_OPP[d]; print(f'  aviso {pid}: {a["src"]} no trae {d}; se usa {PL_OPP[d]} reflejada')
            else:
                raise SystemExit(f'{pid}: la animación {a["src"]} no trae {d}')
    folder = spec.lstrip('~')
    if folder not in a['dirs']:
        raise SystemExit(f'{pid}: {a["src"]}: no existe la carpeta {folder}')
    return {'paths': list(a['dirs'][folder]), 'mirror': spec.startswith('~'), 'label': spec, 'empty': False, 'folder': folder}


def borrar(px, b):
    # ver BORRAR
    y0, y1 = b['y']
    h = px.shape[0]
    luz = (px[:, :, :3] > b['claro']).all(axis=2) & (px[:, :, 3] > 0)
    for x in np.nonzero(luz[y0:y1 + 1].any(axis=0))[0]:
        ys = [y for y in range(y0, min(y1, h - 1) + 1) if luz[y, x]]
        yb = y0 - 1
        while yb >= 0 and luz[yb, x]:
            yb -= 1
        for y in ys:
            px[y, x] = px[yb, x] if yb >= 0 else 0
    return px


def pack_sheet(pid, d, jefe=False):
    meta = json.load(open(os.path.join(d, 'metadata.json'), encoding='utf-8'))
    st = meta['states'][0]
    skip = SKIP.get(pid, [] if jefe else ['punch-1', 'hurt-1'])
    bor = BORRAR.get(pid) or {}
    lst = []
    for name, dirs in st['frames'].get('animations', {}).items():
        key = pid + '/' + name
        nm = NAMES.get(key)
        if nm is None:
            words = [w for w in re.split('[^a-z]+', name.lower()) if w]
            for k, rx in PL_KEYS:
                if any(re.match(rx, w) for w in words):
                    nm = k; break
        if not nm:
            print(f'  aviso {pid}: animación sin nombre conocido, se omite: {name}'); continue
        if nm == '-':
            continue
        if any(x['name'] == nm for x in lst):
            print(f'  aviso {pid}: otra animación para {nm}, se omite: {name}'); continue
        lst.append({'name': nm, 'src': name, 'dirs': {k: (v if isinstance(v, list) else [v]) for k, v in dirs.items()}})
    if not any(x['name'] == 'idle' for x in lst) and st['frames'].get('rotations'):
        lst.append({'name': 'idle', 'src': 'rotations', 'dirs': {k: [v] for k, v in st['frames']['rotations'].items()}})
    lst = [x for x in lst if x['name'] == 'idle'] + [x for x in lst if x['name'] != 'idle']
    if not lst or lst[0]['name'] != 'idle':
        raise SystemExit(f'{pid}: la exportación no trae reposo')
    for a in lst:
        srcs = [pl_source(pid, a, dd) for dd in PL_DIRS]
        n = min(len(s['paths']) for s in srcs if not s['empty'])
        a['n'] = n; a['fr'] = []
        for s in srcs:
            fs = []
            for i in range(n):
                px = np.zeros((1, 1, 4), np.uint8) if s['empty'] else read_rgba(os.path.join(d, s['paths'][i]))
                if not s['empty'] and bor.get(a['name'] + '/' + s['folder']):
                    px = borrar(px.copy(), bor[a['name'] + '/' + s['folder']])
                if s['mirror']:
                    px = px[:, ::-1].copy()
                h, w = px.shape[:2]
                q = opaque_box(px)
                fs.append({'px': px, 'w': w, 'h': h, 'q': q, 'cx': q[4] - w / 2, 'bot': q[3] - h / 2})
            a['fr'].append(fs)
    idle = lst[0]
    bots = sorted(idle['fr'][k][0]['bot'] for k in range(8))
    G = int(round((bots[0] + bots[-1]) / 2))
    rows_all, names = [], []
    for a in lst:
        free = a['name'] in FREE
        dx, dy = [0] * 8, [0] * 8
        if free:
            for k in range(8):
                dx[k] = median([f['cx'] for f in a['fr'][k]]) - idle['fr'][k][0]['cx']
                dy[k] = median([f['bot'] for f in a['fr'][k]]) - idle['fr'][k][0]['bot']
        for i in range(a['n']):
            if f'{a["name"]}-{i + 1}' in skip:
                continue
            row = []
            for k in range(8):
                f = a['fr'][k][i]; q = f['q']
                if q[2] < 0:
                    row.append({'data': np.zeros((1, 1, 4), np.uint8), 'w': 1, 'h': 1, 'ax': 0, 'ay': 0}); continue
                sx, sy = q[0] - PAD, q[1] - PAD
                fw, fh = q[2] - q[0] + 1 + 2 * PAD, q[3] - q[1] + 1 + 2 * PAD
                row.append({'data': crop_rect(f['px'], sx, sy, fw, fh), 'w': fw, 'h': fh,
                            'ax': int(round(f['w'] / 2 + dx[k] - sx)), 'ay': int(round(f['h'] / 2 + G + dy[k] + 1 - sy))})
            rows_all.append(row); names.append(f"'{a['name']}-{i + 1}'")
        print(f'    {a["name"]:<6} <- {a["src"]}: {a["n"]} fotogramas x 8 direcciones')
    strip_w, row_h = 0, []
    for r in rows_all:
        strip_w = max(strip_w, sum(fr['w'] + 2 for fr in r)); row_h.append(max(fr['h'] for fr in r))
    strip_h = sum(row_h) + 2 * len(rows_all)
    strip = np.zeros((strip_h, strip_w, 4), np.uint8)
    meta_rows, oy = [], 0
    for ri, r in enumerate(rows_all):
        ox, rm = 0, []
        for fr in r:
            strip[oy:oy + fr['h'], ox:ox + fr['w']] = fr['data']
            re_ = reach(fr['data'])
            rm.append(f"[{ox}, {oy}, {fr['w']}, {fr['h']}, {fr['ax']}, {fr['ay']}, {re_[0]}, {re_[1]}]")
            ox += fr['w'] + 2
        meta_rows.append('[' + ', '.join(rm) + ']'); oy += row_h[ri] + 2
    out = 'bosses' if jefe else 'characters'
    Image.fromarray(strip, 'RGBA').save(os.path.join(ROOT, 'assets', out, pid + '.png'), optimize=True)
    print(f'  {pid:<10} {len(lst)} animaciones, {len(rows_all)} filas de 8 direcciones -> {strip_w}x{strip_h} (suelo {G})')
    return f"  {pid}: {{ src: 'assets/{out}/{pid}.png', pad: {PAD}, names: [{', '.join(names)}], rows: [\n    " + ',\n    '.join(meta_rows) + '\n  ] },'


def find_rotations(d):
    for base, dirs, files in os.walk(d):
        if os.path.basename(base) == 'rotations':
            return base
    return None


def pack_portrait(pid, d):
    # tools/pack-retratos.ps1: la figura (alfa > 40) a FIG px de alto, pies a FOOT px, centrada; ampliada sin suavizar al
    # múltiplo entero siguiente y reducida con suavizado
    PS, FIG, FOOT, MAXW = 288, 248, 284, 280
    src = Image.open(os.path.join(find_rotations(d), 'south.png')).convert('RGBA')
    W, H = src.size
    a = src.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    L, T, R1, B1 = a.getbbox(); R, B = R1 - 1, B1 - 1
    fw, fh = R - L + 1, B - T + 1
    s = min(FIG / fh, MAXW / fw)
    n = int(math.ceil(s))
    cx, cy = max(0, L - 1), max(0, T - 1)
    cw, ch = min(W, R + 2) - cx, min(H, B + 2) - cy
    big = src.crop((cx, cy, cx + cw, cy + ch)).resize((cw * n, ch * n), Image.NEAREST)
    dw, dh = cw * s, ch * s
    dx = PS / 2 - ((L + R + 1) / 2 - cx) * s
    dy = FOOT - ((B + 1) - cy) * s
    small = big.resize((int(round(dw)), int(round(dh))), Image.BICUBIC)
    out = Image.new('RGBA', (PS, PS), (0, 0, 0, 0))
    out.alpha_composite(small, (int(round(dx)), int(round(dy)))) if round(dx) >= 0 and round(dy) >= 0 else out.paste(small, (int(round(dx)), int(round(dy))))
    out.save(os.path.join(ROOT, 'assets', 'portraits', pid + '.png'), optimize=True)


ROT_ORDER = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west']


def photo_frame(pid, rot, r):
    # su imagen quieta en la dirección r, con los cambios de DIRFIX ('idle/<dirección>' o '<dirección>'; 16-12-2026, por
    # Gakuganji: si no, su foto, que gira, se daba la vuelta al pasar por el este y el oeste)
    fix = DIRFIX.get(pid) or {}
    spec = fix.get('idle/' + r) or fix.get(r) or r
    if spec == '-':
        return None
    im = Image.open(os.path.join(rot, spec.lstrip('~') + '.png')).convert('RGBA')
    return im.transpose(Image.FLIP_LEFT_RIGHT) if spec.startswith('~') else im


def pack_photo(pid, d):
    rot = find_rotations(d)
    frames = [photo_frame(pid, rot, r) for r in ROT_ORDER]
    W, H = frames[0].size
    strip = Image.new('RGBA', (W * len(frames), H), (0, 0, 0, 0))
    boxes = []
    for i, f in enumerate(frames):
        strip.paste(f, (i * W, 0))
        bb = f.getchannel('A').getbbox()
        boxes.append([bb[0], bb[1], bb[2] - 1, bb[3] - 1])
    # box: como en pack-photos.ps1, la caja del último fotograma (en PowerShell $l y $L son la misma variable: la caja
    # de todos se rehace en cada fotograma). Así se encuadran igual que los demás (drawPhoto en js/ui.js)
    L, T, R, B = boxes[-1]
    strip.save(os.path.join(ROOT, 'assets', 'fotos', pid + '.png'), optimize=True)
    f0 = boxes[0]
    return f'    {pid}: {{ n: {len(frames)}, cell: {W}, fps: 5, box: [{L}, {T}, {R}, {B}], front: [{f0[0]}, {f0[1]}, {f0[2]}, {f0[3]}] }},'


def merge_entries(path, head, entries, indent, sort=True):
    # reemplaza o añade las entradas «<indent><id>: {...}» de un objeto que empieza en head (en orden de id)
    txt = open(path, encoding='utf-8', newline='').read()
    crlf = '\r\n' in txt
    t = txt.replace('\r\n', '\n')
    i0 = t.index(head) + len(head)
    i1 = t.index('\n' + indent[:-2] + '};', i0) if indent != '  ' else t.rindex('\n};')
    body = t[i0:i1]
    ms = list(re.finditer(r'(?m)^' + indent + r'([A-Za-z0-9_]+): \{', body))
    cur = {}
    for k, m in enumerate(ms):
        e = ms[k + 1].start() if k + 1 < len(ms) else len(body)
        cur[m.group(1)] = body[m.start():e].rstrip('\n')
    cur.update(entries)
    keys = sorted(cur) if sort else list(cur)
    nb = '\n'.join(cur[k] for k in keys)
    t = t[:i0] + nb + t[i1:]
    if crlf:
        t = t.replace('\n', '\r\n')
    open(path, 'w', encoding='utf-8', newline='').write(t)


def main_jefes(ids):
    sheets = {}
    for pid in ids:
        d = os.path.join(ROOT, 'assets', 'bosses', 'src', pid)
        if not os.path.exists(os.path.join(d, 'metadata.json')):
            raise SystemExit(f'{pid}: falta {d}/metadata.json')
        print(pid)
        sheets[pid] = pack_sheet(pid, d, jefe=True)
    merge_entries(os.path.join(ROOT, 'js', 'data', 'bosssheets.js'), 'SS.BOSS_SHEETS = {\n', sheets, '  ')
    print(f'Hecho: {len(ids)} jefes')


def main(ids):
    sheets, photos = {}, {}
    for pid in ids:
        d = os.path.join(ROOT, 'assets', 'characters', 'src', pid)
        if not os.path.exists(os.path.join(d, 'metadata.json')):
            raise SystemExit(f'{pid}: falta {d}/metadata.json')
        print(pid)
        sheets[pid] = pack_sheet(pid, d)
        pack_portrait(pid, d)
        photos[pid] = pack_photo(pid, d)
    merge_entries(os.path.join(ROOT, 'js', 'data', 'charsheets.js'), 'SS.CHAR_SHEETS = {\n', sheets, '  ')
    merge_entries(os.path.join(ROOT, 'js', 'data', 'photos.js'), 'window.SS.PHOTOS = {\n', photos, '    ')
    pj = os.path.join(ROOT, 'js', 'data', 'portraits.js')
    t = open(pj, encoding='utf-8').read()
    m = re.search(r'SS\.PORTRAIT_IDS = \[([^\]]*)\];', t)
    have = re.findall(r"'(\w+)'", m.group(1))
    allids = sorted(set(have) | set(ids))
    t = t[:m.start()] + 'SS.PORTRAIT_IDS = [' + ', '.join(f"'{x}'" for x in allids) + '];' + t[m.end():]
    open(pj, 'w', encoding='utf-8').write(t)
    print(f'Hecho: {len(ids)} personajes')


if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1:] == ['--jefe']:
        raise SystemExit('Uso: python3 tools/pack-pixellab.py [--jefe] <id> [<id>...]')
    if sys.argv[1] == '--jefe':
        main_jefes(sys.argv[2:])
    else:
        main(sys.argv[1:])
