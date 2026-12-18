"""(Retirado el mismo 18-12-2026 por la mañana: el botón pasó a ser «Jugar», con el nuevo diseño de Sergio, de
tools/pack-jugar.py, y sus imágenes, assets/ui/comenzar/, se quitaron. Se queda por si vuelve; sus originales siguen en
assets/ui/src/comenzar/.)

El botón «Comenzar partida» del menú principal, de los diseños de Sergio (18-12-2026: «aquí tienes los diseños del
botón de comenzar partida. Dificultad normal - verde / Dificultad dificil - naranja / dificultad pesadilla - rojo
ennegrecido. Los diseños del botón tienen su tipografía propia. Puedes sustituir la que traen por la que estamos usando
nosotros en la web»). Los originales, en assets/ui/src/comenzar/ (verde, naranja y rojo-ennegrecido.webp): WebP
animados de 960 x 320, 60 fotogramas en 2 s, con el botón (796 x 156, de x 82 y 82) y sus efectos alrededor.

Lo que hace, con cada uno:
1. Les quita su letra («▶ Comenzar Partida»: el triángulo se queda; la letra la pone el juego, con la de la web, encima
   y traducida). La máscara de la letra sale del verde (crema o casi negra, en la zona del texto, y 4 px más); en el
   naranja está en el mismo sitio, y en el rojo todo el botón tiembla (cada fotograma, unos px), así que se busca su
   sitio en cada fotograma. Debajo, el cristal se rehace con un modelo de lo que se ve: I(x, y) = B(y) + S(x + y), el
   degradado de arriba abajo y las franjas a 45° (con medianas alternas), más lo que sobra (I - B - S), interpolado a lo
   largo de la diagonal desde lo que se ve a cada lado. Los destellos blancos no se usan ni se tocan.
2. El rojo, quieto: cada fotograma vuelve a su sitio. Ese temblor lo hace el juego con CSS (pgoTiembla, en
   css/glass.css), al botón entero y a su letra a la vez: TEMBLOR, abajo, son esos desplazamientos (en px del original).
3. Recorta todo a lo mismo (RECORTE: 880 x 308, con el botón en 42, 76) y lo guarda en assets/ui/comenzar/ (lo que
   carga el juego; nunca de src/: ver despliegue), por dificultad: <dif>.webp (a la mitad: 440 x 154, para pantallas
   normales) y <dif>@2x.webp (a 3/4: 660 x 231, para las de más densidad), WebP animados de 60 fotogramas en 2 s; y
   <dif>-quieto.webp, el primer fotograma (a la mitad), que se ve mientras llega el animado y con «reducir movimiento».

    python3 tools/pack-comenzar.py
"""
import os
import sys
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(AQUI, '..', 'assets', 'ui', 'src', 'comenzar')
OUT = os.path.join(AQUI, '..', 'assets', 'ui', 'comenzar')
DISENOS = [('normal', 'verde'), ('dificil', 'naranja'), ('pesadilla', 'rojo-ennegrecido')]
H, W, N = 320, 960, 60
LETRA = (124, 198, 205, 812)    # y0, y1, x0, x1: donde está la letra
CRISTAL = (118, 212, 200, 838)  # el cristal que se usa para rehacerlo
RECORTE = (40, 920, 6, 314)     # x0, x1, y0, y1
ESCALAS = [('', 0.5), ('@2x', 0.75)]
DURAS = [33, 33, 34] * 20       # 2 s justos


def cargar(nombre):
    im = Image.open(os.path.join(SRC, nombre + '.webp'))
    fr = []
    for i in range(im.n_frames):
        im.seek(i)
        fr.append(np.array(im.convert('RGBA')))
    a = np.stack(fr)
    assert a.shape == (N, H, W, 4), a.shape
    return a


def crema(f):
    f = f.astype(int)
    return (f[..., 0] > 200) & (f[..., 1] > 185) & (f[..., 2] > 140) & ((f[..., 0] - f[..., 2]) < 90)


def engordar(m, r):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r + 1:
                o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o


def mover(m, dx, dy):
    return np.roll(np.roll(m, dy, 0), dx, 1)


def mover0(f, dx, dy):  # (como mover, pero lo que entra por el borde, vacío)
    o = np.zeros_like(f)
    o[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = f[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]
    return o


def mascara(verde):
    y0, y1, x0, x1 = LETRA
    zona = np.zeros((H, W), bool)
    zona[y0:y1, x0:x1] = True
    cr = np.stack([crema(f) for f in verde]).mean(0) > 0.5
    os_ = np.stack([f[..., :3].max(-1) < 48 for f in verde]).mean(0) > 0.5
    m = engordar((cr | os_) & zona, 4)
    # el destello de abajo a la derecha, junto a la «a»: se deja tal cual
    dest = np.zeros((H, W), bool)
    dest[191:213, 755:768] = True
    dest[197:205, 747:775] = True
    return m & ~dest, cr & zona, dest


def temblor(a, cr0):
    y0, y1, x0, x1 = LETRA
    zona = np.zeros((H, W), bool)
    zona[y0:y1, x0:x1] = True
    offs = []
    for f in a:
        c = crema(f) & zona
        best = None
        for dy in range(-3, 4):
            for dx in range(-5, 6):
                s = mover(cr0, dx, dy)
                sc = (s & c).sum() / max(1, (s | c).sum())
                if best is None or sc > best[0]:
                    best = (sc, dx, dy)
        offs.append(best[1:])
    return offs


def rehacer(f, M, dest):
    f = f.astype(np.float32)
    out = f.copy()
    y0, y1, x0, x1 = CRISTAL
    dentro = np.zeros((H, W), bool)
    dentro[y0:y1, x0:x1] = True
    blanco = engordar(f[..., :3].min(-1) > 215, 2)
    ok = dentro & ~M & ~blanco & ~dest
    yy, xx = np.mgrid[0:H, 0:W]
    U = xx + yy
    ys, us = yy[ok], U[ok]
    I = f[ok][:, :3]
    B = np.zeros((H, 3), np.float32)
    S = np.zeros((W + H, 3), np.float32)
    filas = np.unique(ys)
    orden = np.argsort(us, kind='stable')
    u_o = us[orden]
    cortes = np.flatnonzero(np.diff(u_o)) + 1
    for _ in range(6):
        r = I - S[us]
        for y in filas:
            B[y] = np.median(r[ys == y], 0)
        r = (I - B[ys])[orden]
        for su, sr in zip(np.split(u_o, cortes), np.split(r, cortes)):
            S[su[0]] = np.median(sr, 0)
        S -= np.median(S[np.unique(us)], 0)
    modelo = B[:, None, :] + S[U]
    resto = np.zeros((H, W, 3), np.float32)
    resto[ok] = f[ok][:, :3] - modelo[ok]
    my, mx = np.where(M & dentro)
    n = len(my)

    def andar(sy, sx):  # por la diagonal, hasta lo que se ve: la media de los 3 primeros que se ven
        d = np.full(n, -1)
        acc = np.zeros((n, 3), np.float32)
        cnt = np.zeros(n)
        for k in range(1, 160):
            y2, x2 = my + sy * k, mx + sx * k
            inb = (y2 >= 0) & (y2 < H) & (x2 >= 0) & (x2 < W)
            g = np.zeros(n, bool)
            g[inb] = ok[y2[inb], x2[inb]]
            t = g & (cnt < 3) & ((d < 0) | (k - d < 6))
            d[t & (d < 0)] = k
            acc[t] += resto[y2[t], x2[t]]
            cnt[t] += 1
            if (cnt >= 3).all():
                break
        return d, np.where(cnt[:, None] > 0, acc / np.maximum(cnt, 1)[:, None], 0), cnt > 0

    d1, r1, a1 = andar(-1, 1)
    d2, r2, a2 = andar(1, -1)
    ambos = a1 & a2
    w1 = np.where(ambos, d2 / (d1 + d2 + 1e-9), np.where(a1, 1.0, 0.0))[:, None]
    w2 = np.where(ambos, d1 / (d1 + d2 + 1e-9), np.where(a2, 1.0, 0.0))[:, None]
    out[my, mx, :3] = modelo[my, mx] + r1 * w1 + r2 * w2
    return np.clip(out, 0, 255).astype(np.uint8)


def guardar(c, dif):
    x0, x1, y0, y1 = RECORTE
    c = c[:, y0:y1, x0:x1]
    for suf, k in ESCALAS:
        size = (round((x1 - x0) * k), round((y1 - y0) * k))
        fr = [Image.fromarray(f, 'RGBA').convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA') for f in c]
        dst = os.path.join(OUT, dif + suf + '.webp')
        fr[0].save(dst, save_all=True, append_images=fr[1:], duration=DURAS, loop=0, quality=80, method=6, alpha_quality=50)
        print(' ', os.path.relpath(dst), size, os.path.getsize(dst) // 1024, 'KB')
        if not suf:
            dst = os.path.join(OUT, dif + '-quieto.webp')
            fr[0].save(dst, quality=85, method=6, alpha_quality=70)
            print(' ', os.path.relpath(dst), size, os.path.getsize(dst) // 1024, 'KB')


def main():
    os.makedirs(OUT, exist_ok=True)
    solo = sys.argv[1:]
    verde = cargar('verde')
    M0, CR0, dest = mascara(verde)
    for dif, nombre in DISENOS:
        if solo and dif not in solo:
            continue
        a = verde if nombre == 'verde' else cargar(nombre)
        offs = temblor(a, CR0) if nombre == 'rojo-ennegrecido' else [(0, 0)] * N
        c = np.stack([rehacer(a[t], mover(M0, *offs[t]), mover(dest, *offs[t])) for t in range(N)])
        if any(o != (0, 0) for o in offs):
            c = np.stack([mover0(c[t], -int(offs[t][0]), -int(offs[t][1])) for t in range(N)])
            print('TEMBLOR', dif, [(int(x), int(y)) for x, y in offs])
        print(dif)
        guardar(c, dif)


if __name__ == '__main__':
    main()
