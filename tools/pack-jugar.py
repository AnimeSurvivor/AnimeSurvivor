"""El botón «Jugar» del menú principal, del diseño de Sergio (18-12-2026: «Te voy a pasar el nuevo diseño del botón de
jugar. Una vez lo tengas crea las siguientes versiones. Dificultad normal […] Color: Verde / Dificultad Difícil […]
Color: Naranja / Dificultad Pesadilla […] Color: Rojo Ennegrecido»). El original, en assets/ui/src/jugar/boton-jugar.png
(2172 x 724, el botón de cristal verde, de 1997 x 484, con su letra «Jugar» de píxeles).

Lo que hace:
1. Recorta el botón (lo que no es transparente).
2. Le quita la letra (la pone el juego encima, con la de la web, traducida: .pgo-t en css/glass.css). La máscara: lo
   blanco y lo muy oscuro (la letra, su sombra y su halo) en la zona del texto, 24 px más. Debajo, el cristal se rehace
   con un modelo de lo que se ve: I(x, y) = B(y) + S(x + y), el degradado de arriba abajo y las franjas a 45° (con
   medianas alternas), más lo que sobra (I - B - S), interpolado a lo largo de esa diagonal desde lo que se ve a cada
   lado. Los destellos blancos de las esquinas no se usan ni se tocan.
3. El cristal tiene unos huecos algo transparentes (el rastro de destellos de la derecha, sobre todo): sobre fondo claro
   se ven claros, como en el diseño, pero sobre el menú, que es oscuro, salían como manchas oscuras. Se dejan pintados
   como sobre blanco, y opacos.
4. Las tres dificultades: Normal, el verde tal cual; Difícil, naranja, y Pesadilla, rojo ennegrecido (casi tan oscuro
   como el de su diseño rojo de «Comenzar partida»), con un mapa de degradado por la luz de cada píxel (RAMPAS), solo en
   lo que tiene color (lo blanco sigue blanco).
5. Lo guarda en assets/ui/jugar/ (lo que carga el juego; nunca de src/: ver despliegue): <dif>.webp (420 x 102, para
   pantallas normales) y <dif>@2x.webp (840 x 204, para las de más densidad).

    python3 tools/pack-jugar.py
"""
import os
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(AQUI, '..', 'assets', 'ui', 'src', 'jugar', 'boton-jugar.png')
OUT = os.path.join(AQUI, '..', 'assets', 'ui', 'jugar')
ANCHOS = [('', 420), ('@2x', 840)]
# (en el botón recortado, de 1997 x 484)
LETRA = (100, 412, 540, 1462)    # y0, y1, x0, x1: donde está la letra, con su sombra
CRISTAL = (78, 410, 140, 1857)   # el cristal que se usa para rehacerlo
ENGORDE = 24                     # px de más alrededor de la letra
PENDIENTE = 1.0                  # las franjas del cristal: al subir una fila, un px a la derecha
RAMPAS = {
    'dificil': [(0, '#140900'), (.15, '#3a1a00'), (.3, '#8a4200'), (.42, '#c46000'), (.55, '#e88200'), (.68, '#ffa41a'),
                (.82, '#ffcd6e'), (.93, '#ffeabb'), (1, '#fff8ea')],
    'pesadilla': [(0, '#050001'), (.15, '#120203'), (.3, '#2a0408'), (.42, '#40060c'), (.55, '#5c0a12'), (.68, '#82141c'),
                  (.82, '#bc403c'), (.93, '#f0a096'), (1, '#fff0ec')],
}


def engordar(m, r):
    o = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy <= r * r + 1:
                o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o


def recortar(a):
    ys, xs = np.nonzero(a[..., 3] > 8)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def sin_letra(c):
    H, W = c.shape[:2]
    f = c.astype(np.float32)
    fi = c.astype(int)
    zona = np.zeros((H, W), bool)
    zona[LETRA[0]:LETRA[1], LETRA[2]:LETRA[3]] = True
    blanco = (fi[..., :3].min(-1) > 200) & ((fi[..., :3].max(-1) - fi[..., :3].min(-1)) < 40)
    oscuro = fi[..., 1] < 95
    M = engordar((blanco | oscuro) & zona, ENGORDE)
    dentro = np.zeros((H, W), bool)
    dentro[CRISTAL[0]:CRISTAL[1], CRISTAL[2]:CRISTAL[3]] = True
    destellos = engordar(fi[..., :3].min(-1) > 215, 3) & ~zona
    ok = dentro & ~M & ~destellos
    # el modelo: B(y) + S(u), u = x + PENDIENTE·y
    yy, xx = np.mgrid[0:H, 0:W]
    U = np.round(xx + PENDIENTE * yy).astype(int)
    ys, us, I = yy[ok], U[ok], f[ok][:, :3]
    B = np.zeros((H, 3), np.float32)
    S = np.zeros((U.max() + 1, 3), np.float32)
    filas = np.unique(ys)
    orden = np.argsort(us, kind='stable')
    u_o = us[orden]
    cortes = np.flatnonzero(np.diff(u_o)) + 1
    for _ in range(5):
        r = I - S[us]
        for y in filas:
            B[y] = np.median(r[ys == y], 0)
        r = (I - B[ys])[orden]
        for su, sr in zip(np.split(u_o, cortes), np.split(r, cortes)):
            S[su[0]] = np.median(sr, 0)
    mod = B[:, None, :] + S[U]
    print('  cristal: error medio del modelo %.2f' % np.abs(f[ok][:, :3] - mod[ok]).mean())
    resto = np.zeros((H, W, 3), np.float32)
    resto[ok] = f[ok][:, :3] - mod[ok]
    my, mx = np.where(M & dentro)
    n = len(my)

    # lo que sobra, de los 4 primeros px que se ven a lo largo de la diagonal, hacia arriba (sgn 1) o hacia abajo
    def andar(sgn):
        d = np.full(n, -1.0)
        acc = np.zeros((n, 3), np.float32)
        cnt = np.zeros(n)
        for k in range(1, 400):
            y2 = my - sgn * k
            x2 = np.round(mx + sgn * PENDIENTE * k).astype(int)
            inb = (y2 >= 0) & (y2 < H) & (x2 >= 0) & (x2 < W)
            g = np.zeros(n, bool)
            g[inb] = ok[y2[inb], x2[inb]]
            t = g & (cnt < 4) & ((d < 0) | (k - d < 8))
            d[t & (d < 0)] = k
            acc[t] += resto[y2[t], x2[t]]
            cnt[t] += 1
            if (cnt >= 4).all():
                break
        return d, np.where(cnt[:, None] > 0, acc / np.maximum(cnt, 1)[:, None], 0), cnt > 0
    d1, r1, a1 = andar(1)
    d2, r2, a2 = andar(-1)
    ambos = a1 & a2
    w1 = np.where(ambos, d2 / (d1 + d2 + 1e-9), np.where(a1, 1.0, 0.0))[:, None]
    w2 = np.where(ambos, d1 / (d1 + d2 + 1e-9), np.where(a2, 1.0, 0.0))[:, None]
    out = f.copy()
    out[my, mx, :3] = mod[my, mx] + r1 * w1 + r2 * w2
    return np.clip(out, 0, 255).astype(np.uint8)


def opaco(c):
    # lo de dentro del botón (no su canto, que sí se funde con el fondo): como sobre blanco, y opaco
    f = c.astype(np.float32)
    a = f[..., 3:] / 255
    # (dentro: entre el primer y el último px de cada fila, que el botón no tiene entrantes, y a 6 px de su canto)
    H, W = c.shape[:2]
    lleno = np.zeros((H, W), bool)
    for y in range(H):
        xs = np.flatnonzero(c[y, :, 3] > 128)
        if len(xs):
            lleno[y, xs[0]:xs[-1] + 1] = True
    dentro = ~engordar(~lleno, 6)
    tope = float(np.percentile(c[..., 3][dentro], 50))
    claro = f[..., :3] * a + 255 * (1 - a)
    hueco = dentro & (c[..., 3] < tope - 3)
    f[hueco, :3] = claro[hueco]
    f[hueco, 3] = tope
    print('  huecos rellenos: %d px (alfa del cristal %d)' % (hueco.sum(), tope))
    return np.clip(f, 0, 255).round().astype(np.uint8)


def hexa(c):
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def recolor(a, rampa):
    f = a.astype(np.float32)
    rgb = f[..., :3] / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    luz = rgb @ np.array([.2126, .7152, .0722], np.float32)
    xs = np.array([p for p, _ in rampa], np.float32)
    cs = np.stack([hexa(c) for _, c in rampa])
    nuevo = np.stack([np.interp(luz, xs, cs[:, i]) for i in range(3)], -1)
    w = np.clip((sat - .03) / .07, 0, 1)[..., None]
    out = f.copy()
    out[..., :3] = f[..., :3] * (1 - w) + nuevo * w
    return np.clip(out, 0, 255).round().astype(np.uint8)


def guardar(a, nombre):
    im = Image.fromarray(a, 'RGBA')
    H, W = a.shape[:2]
    for suf, ancho in ANCHOS:
        alto = round(ancho * H / W)
        # (reducir con el alfa premultiplicado, para que el canto no se oscurezca ni se aclare)
        p = im.convert('RGBa').resize((ancho, alto), Image.LANCZOS).convert('RGBA')
        ruta = os.path.join(OUT, nombre + suf + '.webp')
        p.save(ruta, 'WEBP', quality=92, alpha_quality=100, method=6)
        print('  %s: %d x %d, %.1f KB' % (os.path.relpath(ruta, os.path.join(AQUI, '..')), ancho, alto, os.path.getsize(ruta) / 1024))


def main():
    os.makedirs(OUT, exist_ok=True)
    c = recortar(np.array(Image.open(SRC).convert('RGBA')))
    print('botón: %d x %d' % (c.shape[1], c.shape[0]))
    c = opaco(sin_letra(c))
    guardar(c, 'normal')
    for dif, rampa in RAMPAS.items():
        guardar(recolor(c, rampa), dif)


if __name__ == '__main__':
    main()
