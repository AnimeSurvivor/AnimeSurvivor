"""Anime Survivor — el marco de perfil de Navidad (19-12-2026, Sergio: «Añade también durante esta época un marco en el
perfil navideño»). Solo se puede elegir durante el evento de Navidad (js/eventos/navidad.js lo añade a SS.PF_MARCOS).

Una corona de Navidad como los marcos de Sergio (assets/ui/perfil/marcos/: 162 × 162 px, el hueco de la foto de Ø108 en
el centro, animados en WebP de 48 imágenes a 62 ms): ramas de abeto con nieve por arriba, acebo con sus bayas, una estrella
dorada arriba, un lazo rojo con un cascabel abajo y una tira de luces de colores que parpadean.
  python3 tools/navidad-marco.py          → assets/eventos/navidad/perfil/marco.webp (animado) y marco-mini.webp (fijo)
  python3 tools/navidad-marco.py --ver    → además, /tmp/navidad-marco.png: el marco ampliado, sobre una foto de prueba

Se dibuja a 4 veces su tamaño y se reduce (bordes suaves, como los de Sergio); luego, un contorno oscuro de 1 px.
"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'eventos', 'navidad', 'perfil')
N, K = 162, 4          # tamaño final y cuántas veces más grande se dibuja
C = N / 2              # centro
R_IN, R_OUT = 52, 74   # la corona, del borde del hueco de la foto (54) hacia fuera
FRAMES, MS = 48, 62
CONTORNO = (22, 14, 30, 255)

VERDES = ['#0c3324', '#14492f', '#1e6339', '#2b7d43', '#3f9a4b', '#68bb59']
NIEVE = ['#ffffff', '#eef4fd', '#cddcf0', '#a9bfdc']
ROJOS = ['#5a0a16', '#9c1a2a', '#d42f38', '#f05a4c', '#ff9a86']
OROS = ['#6b4a12', '#b07d22', '#e7b23c', '#ffd866', '#fff3b8']
LUCES = [('#ff4a4a', '#ffb0a0'), ('#ffcf3a', '#fff2a8'), ('#3fa8ff', '#b8e2ff'), ('#4fd36a', '#c4f5b8')]


def hexc(h, a=255):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)


def P(r, th):
    """punto de la corona (px finales) → px del lienzo grande"""
    return ((C + r * math.cos(th)) * K, (C + r * math.sin(th)) * K)


def lienzo():
    return Image.new('RGBA', (N * K, N * K), (0, 0, 0, 0))


def luz(th, r):
    """lo iluminada que está una parte de la corona (la luz viene de arriba a la izquierda): 0 a 1"""
    f = 0.5 + 0.5 * math.cos(th - math.radians(-130))
    g = 1 - abs((r - (R_IN + R_OUT) / 2) / ((R_OUT - R_IN) / 2))  # más luz en lo alto de la rama que en sus bordes
    return max(0.0, min(1.0, 0.55 * f + 0.45 * g))


def aguja(d, x, y, ang, largo, ancho, col):
    dx, dy = math.cos(ang) * largo / 2, math.sin(ang) * largo / 2
    d.line([(x - dx, y - dy), (x + dx, y + dy)], fill=col, width=max(1, int(ancho)))


def ramita(d, rnd, r0, th0, sentido, largo, extra):
    """una ramita de abeto: su tallo, a lo largo de la corona, y agujas a los dos lados, más cortas hacia la punta"""
    pasos = 12
    for i in range(pasos + 1):
        s = i / pasos
        th = th0 + sentido * s * largo / r0
        r = r0 + math.sin(s * math.pi) * 1.2 * (1 if (r0 > (R_IN + R_OUT) / 2) else -1)
        x, y = P(r, th)
        tang = th + sentido * math.pi / 2
        l = luz(th, r)
        for lado in (-1, 1):
            ang = tang + lado * math.radians(52 + rnd.uniform(-10, 10)) * -sentido
            la = (6.2 - 3.4 * s) * rnd.uniform(0.85, 1.1)
            k = int(round(1 + l * 3.4 + extra + (0.6 if lado * sentido < 0 else 0) + rnd.uniform(-0.6, 0.6)))
            k = min(len(VERDES) - 1, max(1, k))
            ax, ay = x + math.cos(ang) * la / 2 * K, y + math.sin(ang) * la / 2 * K
            aguja(d, ax, ay, ang, la * K, 1.15 * K, hexc(VERDES[k]))
    # el tallo
    pts = [P(r0, th0 + sentido * s / 10 * largo / r0) for s in range(11)]
    d.line(pts, fill=hexc('#2c3d22'), width=int(0.8 * K))


def corona(rnd):
    im = lienzo(); d = ImageDraw.Draw(im)
    # el fondo de la corona: un anillo verde muy oscuro de bordes irregulares (para que no se vea la foto entre las agujas)
    pts_o, pts_i = [], []
    for i in range(240):
        th = i / 240 * 2 * math.pi
        pts_o.append(P(R_OUT - 5 + 2.2 * math.sin(th * 14 + 1.3) + rnd.uniform(-1, 1), th))
        pts_i.append(P(R_IN + 4 + 1.5 * math.sin(th * 11) + rnd.uniform(-0.6, 0.6), th))
    d.polygon(pts_o, fill=hexc(VERDES[0]))
    d.polygon(pts_i, fill=(0, 0, 0, 0))
    # las ramitas, en tres vueltas (dentro, fuera y en medio, la de delante), todas en el mismo sentido
    for fila, (r0, n, extra) in enumerate(((R_IN + 5.5, 34, -0.4), (R_OUT - 6, 40, 0.0), ((R_IN + R_OUT) / 2, 38, 0.5))):
        for j in range(n):
            th0 = j / n * 2 * math.pi + rnd.uniform(-0.05, 0.05) + fila * 0.07
            ramita(d, rnd, r0 + rnd.uniform(-1.2, 1.2), th0, 1, rnd.uniform(13, 17), extra)
    # unas agujas sueltas, claras, por encima (brillos de las ramas de arriba a la izquierda)
    for _ in range(260):
        th = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(R_IN + 3, R_OUT - 3)
        l = luz(th, r)
        if l < 0.55: continue
        x, y = P(r, th)
        aguja(d, x, y, th + math.pi / 2 + rnd.uniform(-0.8, 0.8), rnd.uniform(3, 5) * K, 0.9 * K, hexc(VERDES[5 if l > 0.8 else 4]))
    return im


def nieve(rnd):
    """la nieve sobre lo alto de la corona: montoncitos blancos con su sombra azulada debajo"""
    im = lienzo(); d = ImageDraw.Draw(im)
    for paso in range(2):
        for _ in range(70 if paso == 0 else 55):
            th = rnd.gauss(-math.pi / 2, 0.62)
            if abs(th + math.pi / 2) > 1.35: continue
            alto = 1 - abs(th + math.pi / 2) / 1.35
            r = rnd.uniform(R_IN + 4, R_OUT - 1) + (1.5 if paso == 0 else 0)
            rx, ry = rnd.uniform(2.4, 4.6) * (0.6 + 0.6 * alto), rnd.uniform(1.4, 2.6) * (0.6 + 0.5 * alto)
            x, y = P(r, th)
            if paso == 0:
                d.ellipse([x - rx * K, y - ry * K + 0.9 * K, x + rx * K, y + ry * K + 0.9 * K], fill=hexc(NIEVE[3]))
            else:
                col = NIEVE[2] if rnd.random() < 0.25 else NIEVE[1] if rnd.random() < 0.5 else NIEVE[0]
                d.ellipse([x - rx * K, y - ry * K, x + rx * K, y + ry * K], fill=hexc(col))
    # unos copos sueltos por los lados
    for _ in range(26):
        th = rnd.uniform(0, 2 * math.pi)
        if 0.9 < th < 2.3: continue
        x, y = P(rnd.uniform(R_IN + 3, R_OUT - 2), th)
        s = rnd.uniform(0.7, 1.2) * K
        d.ellipse([x - s, y - s, x + s, y + s], fill=hexc(NIEVE[rnd.choice([0, 1])]))
    return im


def hoja_acebo(d, x, y, ang, L):
    """una hoja de acebo: picos a los lados, nervio claro en medio"""
    pts = []
    for i in range(9):
        t = i / 8
        w = math.sin(t * math.pi) * L * 0.34 * (1.18 if i % 2 else 0.78)
        pts.append((t * L, -w))
    pts += [(t * L, w * (1 if i % 2 else 1)) for i, (t, w) in reversed(list(enumerate([(i / 8, math.sin(i / 8 * math.pi) * L * 0.34 * (1.18 if i % 2 else 0.78)) for i in range(9)])))]
    ca, sa = math.cos(ang), math.sin(ang)
    rot = [(x + px * ca - py * sa, y + px * sa + py * ca) for px, py in pts]
    d.polygon(rot, fill=hexc('#1d6a3a'))
    # la mitad de arriba, más clara
    medio = [(x + px * ca - py * sa, y + px * sa + py * ca) for px, py in pts[:9]] + [(x + L * ca, y + L * sa), (x, y)]
    d.polygon(medio, fill=hexc('#2f8f4a'))
    d.line([(x, y), (x + L * 0.85 * ca, y + L * 0.85 * sa)], fill=hexc('#7ccf73'), width=int(0.9 * K))


def baya(d, x, y, r):
    d.ellipse([x - r, y - r, x + r, y + r], fill=hexc(ROJOS[1]))
    d.ellipse([x - r * 0.86, y - r * 0.92, x + r * 0.78, y + r * 0.7], fill=hexc(ROJOS[2]))
    d.ellipse([x - r * 0.55, y - r * 0.62, x - r * 0.05, y - r * 0.15], fill=hexc(ROJOS[4]))


def acebos(rnd):
    im = lienzo(); d = ImageDraw.Draw(im)
    for th in (math.radians(-152), math.radians(-28), math.radians(158), math.radians(22)):
        x, y = P((R_IN + R_OUT) / 2 + 1, th)
        base = th + math.pi / 2
        for k, da in enumerate((-0.55, 0.65, 2.6)):
            hoja_acebo(d, x, y, base + da + rnd.uniform(-0.1, 0.1), (14 if k < 2 else 11) * K)
        for bx, by in ((-2.0, -1.5), (2.1, -1.1), (0.1, 1.9)):
            baya(d, x + bx * K, y + by * K, 2.8 * K)
    return im


def estrella():
    """la estrella dorada de arriba, de cinco puntas, con sus caras claras y oscuras"""
    im = lienzo(); d = ImageDraw.Draw(im)
    cx, cy = C * K, 12.5 * K
    R1, R2 = 14 * K, 6 * K
    pts = [(cx + (R1 if i % 2 == 0 else R2) * math.cos(-math.pi / 2 + i * math.pi / 5), cy + (R1 if i % 2 == 0 else R2) * math.sin(-math.pi / 2 + i * math.pi / 5)) for i in range(10)]
    d.polygon(pts, fill=hexc(OROS[2]))
    for i in range(0, 10, 2):
        a, b, c = pts[i], pts[(i + 1) % 10], pts[(i - 1) % 10]
        d.polygon([(cx, cy), a, b], fill=hexc(OROS[1] if i in (2, 4, 6) else OROS[3]))
        d.polygon([(cx, cy), a, c], fill=hexc(OROS[2] if i in (4, 6, 8) else OROS[4] if i == 0 else OROS[3]))
    d.ellipse([cx - 1.4 * K, cy - 1.4 * K, cx + 1.4 * K, cy + 1.4 * K], fill=hexc(OROS[4]))
    return im


def lazo():
    """el lazo rojo de abajo con sus dos cintas y el cascabel dorado"""
    im = lienzo(); d = ImageDraw.Draw(im)
    cx, cy = C * K, (C + R_OUT - 10.5) * K
    u = K * 1.15
    # las cintas que cuelgan, con la punta cortada en V
    for s in (-1, 1):
        cinta = [(cx + s * 2 * u, cy + 2 * u), (cx + s * 8.5 * u, cy + 11.5 * u), (cx + s * 13.5 * u, cy + 13.5 * u), (cx + s * 11.5 * u, cy + 10 * u),
                 (cx + s * 15.5 * u, cy + 8.5 * u), (cx + s * 8 * u, cy + 1 * u)]
        d.polygon(cinta, fill=hexc(ROJOS[1]))
        d.polygon(cinta[:2] + [cinta[-1]], fill=hexc(ROJOS[2]))
    # las dos lazadas
    for s in (-1, 1):
        lz = [(cx, cy), (cx + s * 6 * u, cy - 9 * u), (cx + s * 14 * u, cy - 10 * u), (cx + s * 18 * u, cy - 5 * u), (cx + s * 17 * u, cy + 1 * u),
              (cx + s * 12 * u, cy + 4.5 * u), (cx + s * 5 * u, cy + 3 * u)]
        d.polygon(lz, fill=hexc(ROJOS[2]))
        d.polygon([(cx, cy), (cx + s * 6 * u, cy - 9 * u), (cx + s * 14 * u, cy - 10 * u), (cx + s * 16 * u, cy - 6.5 * u), (cx + s * 9 * u, cy - 4 * u)], fill=hexc(ROJOS[3]))
        d.polygon([(cx + s * 3 * u, cy + 0.5 * u), (cx + s * 12 * u, cy + 4.5 * u), (cx + s * 17 * u, cy + 1 * u), (cx + s * 11 * u, cy + 1.5 * u)], fill=hexc(ROJOS[1]))
        # el hueco de dentro de la lazada
        d.polygon([(cx + s * 5 * u, cy - 2 * u), (cx + s * 11 * u, cy - 5.5 * u), (cx + s * 13.5 * u, cy - 2.5 * u), (cx + s * 9 * u, cy + 0.5 * u)], fill=hexc(ROJOS[0]))
        d.line([(cx + s * 7 * u, cy - 7.4 * u), (cx + s * 13 * u, cy - 8.4 * u)], fill=hexc(ROJOS[4]), width=int(1.1 * u))
    # el nudo
    d.rounded_rectangle([cx - 3.6 * u, cy - 4 * u, cx + 3.6 * u, cy + 3.6 * u], radius=2 * u, fill=hexc(ROJOS[2]))
    d.rounded_rectangle([cx - 2.6 * u, cy - 3.2 * u, cx + 1.2 * u, cy + 0.5 * u], radius=1.5 * u, fill=hexc(ROJOS[3]))
    # el cascabel, colgando del nudo
    by = cy + 7.5 * u
    d.ellipse([cx - 5 * u, by - 5 * u, cx + 5 * u, by + 5 * u], fill=hexc(OROS[1]))
    d.ellipse([cx - 4.6 * u, by - 4.8 * u, cx + 3.8 * u, by + 3.6 * u], fill=hexc(OROS[2]))
    d.ellipse([cx - 3.2 * u, by - 3.8 * u, cx - 0.6 * u, by - 1.4 * u], fill=hexc(OROS[4]))
    d.line([(cx - 4.4 * u, by + 0.4 * u), (cx + 4.4 * u, by + 0.4 * u)], fill=hexc(OROS[0]), width=int(0.9 * u))
    d.ellipse([cx - 1.3 * u, by + 1.4 * u, cx + 1.3 * u, by + 3.6 * u], fill=hexc(OROS[0]))
    return im


# las luces: dónde va cada bombilla (ángulo, en grados) y de qué color; se saltan la estrella, el lazo y el acebo
BOMBILLAS = [-118, -96, -62, -8, 8, 38, 58, 122, 140, 172, 196, -175]


def cable():
    im = lienzo(); d = ImageDraw.Draw(im)
    pts = []
    for i in range(361):
        th = math.radians(i)
        pts.append(P(R_OUT - 7 + 3.2 * math.sin(th * 9), th))
    d.line(pts, fill=hexc('#1d3326'), width=int(1.1 * K))
    return im


def sitio_bombilla(g):
    th = math.radians(g)
    return P(R_OUT - 7 + 3.2 * math.sin(th * 9) + 1.5, th), th


def bombillas(t):
    """t: 0 a 1 (el momento del bucle). Cada bombilla, encendida a su ritmo: más clara, con su halo"""
    im = lienzo(); halo = lienzo()
    d, dh = ImageDraw.Draw(im), ImageDraw.Draw(halo)
    for i, g in enumerate(BOMBILLAS):
        (x, y), th = sitio_bombilla(g)
        col, cla = LUCES[i % len(LUCES)]
        ciclos = 2 if i % 3 else 1
        b = 0.5 + 0.5 * math.sin(2 * math.pi * (t * ciclos + i * 0.37))
        b = max(0.0, min(1.0, (b - 0.25) / 0.75))
        # el casquillo (hacia el cable) y la bombilla (hacia fuera)
        ca, sa = math.cos(th), math.sin(th)
        d.ellipse([x - 1.2 * K - ca * 1.3 * K, y - 1.2 * K - sa * 1.3 * K, x + 1.2 * K - ca * 1.3 * K, y + 1.2 * K - sa * 1.3 * K], fill=hexc('#3c4a44'))
        bx, by = x + ca * 1.2 * K, y + sa * 1.2 * K
        base = np.array(hexc(col)[:3], float)
        fill = tuple(int(v) for v in base * (0.55 + 0.45 * b)) + (255,)
        d.ellipse([bx - 2.6 * K, by - 2.6 * K, bx + 2.6 * K, by + 2.6 * K], fill=fill)
        if b > 0.3:
            d.ellipse([bx - 1.5 * K, by - 1.7 * K, bx - 0.2 * K, by - 0.4 * K], fill=hexc(cla))
        hr = (5 + 2.5 * b) * K
        dh.ellipse([bx - hr, by - hr, bx + hr, by + hr], fill=hexc(col, int(150 * b)))
    halo = halo.filter(ImageFilter.GaussianBlur(3.2 * K))
    return im, halo


def destellos(t, rnd_base=7):
    """brillos de cuatro puntas que se encienden y se apagan alrededor de la corona"""
    im = lienzo(); d = ImageDraw.Draw(im)
    rnd = random.Random(rnd_base)
    for i in range(7):
        th = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(R_OUT - 3, R_OUT + 6)
        fase = rnd.random()
        v = math.sin(math.pi * ((t + fase) % 1) * 2)
        if v <= 0: continue
        x, y = P(r, th)
        L = (1.5 + 3 * v) * K
        a = int(255 * v)
        d.polygon([(x, y - L), (x + 0.6 * K, y), (x, y + L), (x - 0.6 * K, y)], fill=(255, 255, 255, a))
        d.polygon([(x - L, y), (x, y + 0.6 * K), (x + L, y), (x, y - 0.6 * K)], fill=(255, 255, 255, a))
    return im


def reduce(im):
    return im.resize((N, N), Image.LANCZOS)


def contorno(im):
    a = np.array(im)[..., 3] > 110
    p = np.pad(a, 1)
    cerca = p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]
    borde = cerca & ~a
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    m = np.zeros((N, N, 4), np.uint8); m[borde] = CONTORNO
    out.alpha_composite(Image.fromarray(m))
    out.alpha_composite(im)
    return out


def main():
    rnd = random.Random(1225)
    base = lienzo()
    for capa in (corona(rnd), nieve(rnd), cable(), acebos(rnd)):
        base.alpha_composite(capa)
    fijo = lienzo(); fijo.alpha_composite(lazo()); fijo.alpha_composite(estrella())
    base_c = contorno(reduce(base))
    fijo_c = contorno(reduce(fijo))
    # (el hueco de la foto, limpio: nada entra a menos de R_IN - 1)
    yy, xx = np.mgrid[0:N, 0:N]
    hueco = np.hypot(xx + 0.5 - C, yy + 0.5 - C) < R_IN - 1.5
    imgs = []
    for f in range(FRAMES):
        t = f / FRAMES
        fr = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        bomb, halo = bombillas(t)
        fr.alpha_composite(base_c)
        fr.alpha_composite(contorno(reduce(bomb)))
        fr.alpha_composite(fijo_c)
        fr.alpha_composite(reduce(halo))
        fr.alpha_composite(reduce(destellos(t)))
        a = np.array(fr); a[hueco] = 0
        imgs.append(Image.fromarray(a))
    os.makedirs(OUT, exist_ok=True)
    imgs[0].save(os.path.join(OUT, 'marco.webp'), save_all=True, append_images=imgs[1:], duration=MS, loop=0, lossless=True, quality=100, method=6, minimize_size=True)
    imgs[0].save(os.path.join(OUT, 'marco-mini.webp'), lossless=True, quality=100, method=6)
    print('ok', os.path.getsize(os.path.join(OUT, 'marco.webp')), 'bytes')
    if '--ver' in sys.argv:
        foto = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        dd = ImageDraw.Draw(foto); dd.ellipse([C - 54, C - 54, C + 54, C + 54], fill=(120, 90, 160, 255))
        hoja = Image.new('RGBA', (N * 4 + 30, N + 10), (40, 40, 60, 255))
        for i, f in enumerate((0, 12, 24, 36)):
            x = Image.new('RGBA', (N, N)); x.alpha_composite(foto); x.alpha_composite(imgs[f]); hoja.alpha_composite(x, (5 + i * (N + 7), 5))
        hoja.resize((hoja.width * 2, hoja.height * 2), Image.NEAREST).save('/tmp/navidad-marco.png')


if __name__ == '__main__':
    main()
