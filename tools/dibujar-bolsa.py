# Bolsa de ShuriKoins (14-12-2026): pixel art de 44 × 44 dibujado por código, un saco de terciopelo morado atado con
# un cordón dorado y el shuriken de los ShuriKoins (assets/ui/icons/shurikoin.png, reducido) en la panza.
#   python3 tools/dibujar-bolsa.py   → assets/pickups/bolsa.png (el objeto del suelo, ITEM_ART en js/game.js) y
#                                       assets/pickups/bolsa-icono.png (128 px: el icono de Novedades, ART.bolsa)
import math, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = H = 44
CX = 22
coin = os.path.join(ROOT, 'assets/ui/icons/shurikoin.png'); out = os.path.join(ROOT, 'assets/pickups/bolsa.png')
# paleta (de luz a sombra): terciopelo morado, cuerda dorada, contorno
CL = [(196, 150, 240), (150, 98, 214), (112, 66, 176), (78, 42, 132), (52, 26, 92)]
GOLD = [(255, 240, 150), (255, 206, 64), (222, 152, 26), (156, 92, 12)]
OUT = (30, 14, 40, 255)

def body_hw(y):
    # media anchura del cuerpo a la altura y (cuello en y=16, más ancho en y=30, fondo en y=41)
    if y < 16 or y > 41: return -1
    if y <= 30:
        t = (y - 16) / 14
        return 5.5 + (15.5 - 5.5) * math.sin(t * math.pi / 2) ** 0.8
    t = (y - 30) / 11.5
    return 15.5 * math.sqrt(max(0, 1 - t * t))

def frill_hw(y):
    # el volante de arriba (y=6..15): se abre hacia arriba, con tres picos
    if y < 5 or y > 15: return -1
    t = (15 - y) / 10
    return 5.5 + 5 * math.sin(t * math.pi / 2)

mask = {}
for y in range(H):
    for x in range(W):
        dx = x + 0.5 - CX
        hw = body_hw(y)
        if hw > 0 and abs(dx) <= hw: mask[(x, y)] = 'b'
        fw = frill_hw(y)
        if fw > 0 and abs(dx) <= fw:
            # picos: recorta la parte de arriba entre los picos
            if y < 9:
                k = abs(dx) / max(fw, 1)
                peaks = [0.0, 0.85]
                dist = min(abs(k - p) for p in peaks)
                if y < 5 + dist * 9: continue
            mask[(x, y)] = 'f'
im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
px = im.load()
L = (-0.55, -0.6, 0.58)
ln = math.sqrt(sum(c * c for c in L)); L = tuple(c / ln for c in L)
for (x, y), part in mask.items():
    dx = (x + 0.5 - CX)
    if part == 'b':
        # elipsoide (centro en y=30) y, hacia el cuello, un cono que se estrecha
        hw = max(body_hw(y), 1)
        nx = dx / hw * 0.92
        ny = max(-0.75, min(0.95, (y + 0.5 - 29) / 12.5))
        nz = math.sqrt(max(0.05, 1 - nx * nx - ny * ny * 0.85))
        l = nx * L[0] + ny * L[1] + nz * L[2]
        if y <= 21: l = l * 0.75 + 0.05  # el cuello, recogido
    else:
        fw = max(frill_hw(y), 1)
        nx = dx / fw * 0.9
        l = 0.45 - 0.55 * nx + (0.15 if y < 10 else -0.15)
    # pliegues bajo el cuello: dos surcos que se abren hacia abajo
    if part == 'b' and 17 <= y <= 25:
        for x0 in (-3.5 - (y - 17) * 0.35, 3 + (y - 17) * 0.4):
            if abs(dx - x0) < 0.6: l -= 0.35
    thr = [0.78, 0.5, 0.2, -0.1]
    idx = next((i for i, t in enumerate(thr) if l > t), 4)
    px[x, y] = CL[idx] + (255,)
# brillo del terciopelo, arriba a la izquierda
for (x, y) in [(13, 24), (14, 24), (12, 25), (13, 25), (12, 26), (12, 27), (15, 23)]:
    if mask.get((x, y)) == 'b': px[x, y] = (226, 196, 255, 255)
# sombra dentro del volante (la boca de la bolsa) en la fila de arriba
for (x, y), part in mask.items():
    if part == 'f' and y in (5, 6, 7) and (x, y - 1) not in mask and abs(x + 0.5 - CX) < 4: px[x, y] = CL[4] + (255,)
# cuerda dorada en el cuello (y=14..16) y el nudo con dos cabos
for y in (14, 15, 16):
    hw = 6.5 if y == 15 else 6
    for x in range(W):
        dx = x + 0.5 - CX
        if abs(dx) <= hw:
            g = 0 if (y == 14 and dx < 2) else 1 if y == 14 or (y == 15 and dx < 0) else 2
            if y == 16: g = 3 if dx > 0 else 2
            px[x, y] = GOLD[g] + (255,); mask[(x, y)] = 'r'
for (x, y, g) in [(25, 17, 1), (26, 18, 1), (26, 19, 2), (27, 20, 2), (27, 21, 3), (24, 17, 2), (24, 18, 2), (24, 19, 3), (23, 20, 3)]:
    px[x, y] = GOLD[g] + (255,); mask[(x, y)] = 'r'
# el emblema: el shuriken dorado de los ShuriKoins, reducido
sh = Image.open(coin).convert('RGBA').resize((17, 17), Image.LANCZOS)
sp = sh.load()
ox, oy = CX - 8, 22
for j in range(17):
    for i in range(17):
        r, g, b, a = sp[i, j]
        if a > 110:
            px[ox + i, oy + j] = (r, g, b, 255)
# contorno de 1 px por fuera
filled = {(x, y) for y in range(H) for x in range(W) if px[x, y][3] > 0}
for y in range(H):
    for x in range(W):
        if (x, y) in filled: continue
        if any((x + a, y + b) in filled for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            px[x, y] = OUT
# contorno oscuro del emblema (para que se lea sobre el terciopelo)
for j in range(-1, 18):
    for i in range(-1, 18):
        x, y = ox + i, oy + j
        if 0 <= i < 17 and 0 <= j < 17 and sp[i, j][3] > 110: continue
        if any(0 <= i + a < 17 and 0 <= j + b < 17 and sp[i + a, j + b][3] > 110 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            if (x, y) in filled: px[x, y] = CL[4] + (255,)
im.save(out, optimize=True)
# el icono de 128 px: ×3 con los píxeles nítidos (132 px) y recortado 2 px por cada lado (ahí no hay dibujo)
im.resize((W * 3, H * 3), Image.NEAREST).crop((2, 2, 130, 130)).save(out.replace('.png', '-icono.png'), optimize=True)
