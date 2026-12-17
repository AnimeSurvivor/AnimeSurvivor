"""La marca de Anime Survivor (17-12-2026, Sergio: «vamos a añadir estos: Icono. Isotipo. Logotipo.»): las tres piezas
salen de su imagen, assets/ui/src/marca/marca.png (2172 x 724, fondo transparente), donde van una al lado de la otra:
a la izquierda el icono (el cuadrado redondeado con marco naranja), en medio el isotipo (el dibujo sin el cuadrado: el
sol con el torii, la montaña, el aro y las nubes) y a la derecha el logotipo («ANIME SURVIVOR» con el sol encima).

Cada pieza es una mancha suelta de la imagen (sus píxeles con algo de opacidad, unidos): se toma entera, con su borde
suave, y lo demás fuera (también unas motas casi transparentes sueltas por la imagen). Lo de dentro, que en el original
tiene una opacidad de 250-254, pasa a opaco del todo (si no, se transparenta un pelo lo de detrás).

Salen:
  assets/ui/marca/logotipo.png   el logotipo a su tamaño (pantalla de carga, 404)
  assets/ui/marca/isotipo.png    el isotipo a su tamaño (pantalla de la cuenta)
  assets/ui/marca/icono-192.png, icono-512.png   el icono en un cuadrado transparente (manifest.webmanifest: Android;
                                 y el de 192, la imagen de su novedad)
  assets/ui/marca/icono-maskable-512.png   el icono más pequeño sobre su fondo oscuro, para los Android que recortan los
                                 iconos con su forma (círculo, gota...): dentro del círculo seguro del 80 %
  favicon.ico                    el icono de la pestaña: 16, 32 y 48 px
  apple-touch-icon.png           el de la pantalla de inicio del iPhone, 180 px y opaco (el iPhone le pone sus esquinas
                                 redondas y pinta de negro lo transparente: el fondo es el oscuro del propio icono)

El icono no es cuadrado (un 10 % más alto que ancho): se centra en el cuadrado sin estirarlo.
Las imágenes del juego nunca van en src/ (ver despliegue): esta herramienta las saca de allí.

    pip install numpy pillow scipy pyoxipng
    python3 tools/pack-marca.py
"""
import io
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..'))
SRC = os.path.join(RAIZ, 'assets', 'ui', 'src', 'marca', 'marca.png')
OUT = os.path.join(RAIZ, 'assets', 'ui', 'marca')
MARGEN = 4  # px de aire alrededor de cada pieza a su tamaño
FONDO = (26, 14, 14)  # el oscuro del interior del icono (fondo del de iPhone y del «maskable»)

try:
    import oxipng
except ImportError:  # (sin él, los png salen igual, solo algo más grandes)
    oxipng = None


def guarda(im, ruta):
    buf = io.BytesIO()
    im.save(buf, 'PNG', optimize=True)
    data = buf.getvalue()
    if oxipng:
        data = oxipng.optimize_from_memory(data, level=4, strip=oxipng.StripChunks.safe())
    with open(ruta, 'wb') as f:
        f.write(data)
    print(os.path.relpath(ruta, RAIZ), im.size, len(data) // 1024, 'KB')


def piezas():
    a = np.array(Image.open(SRC).convert('RGBA'))
    lab, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
    tam = ndimage.sum(np.ones(lab.shape), lab, range(1, n + 1))
    objs = ndimage.find_objects(lab)
    grandes = sorted((i + 1 for i in range(n) if tam[i] > 2000), key=lambda i: objs[i - 1][1].start)
    assert len(grandes) == 3, 'se esperaban 3 piezas (icono, isotipo, logotipo), hay %d' % len(grandes)
    res = {}
    for nombre, i in zip(['icono', 'isotipo', 'logotipo'], grandes):
        m = lab == i
        p = a.copy()
        p[~m] = 0
        p[..., 3] = np.where(p[..., 3] >= 240, 255, p[..., 3])
        ys, xs = np.where(m)
        res[nombre] = Image.fromarray(p[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return res


def con_margen(im, m=MARGEN):
    c = Image.new('RGBA', (im.width + 2 * m, im.height + 2 * m), (0, 0, 0, 0))
    c.paste(im, (m, m))
    return c


def reduce(im, w, h):
    # (con la opacidad premultiplicada: si no, el borde oscurece o aclara al mezclarse con lo transparente)
    return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')


def nitido(im):
    n = im.convert('RGBa').filter(ImageFilter.UnsharpMask(radius=0.5, percent=80, threshold=0)).convert('RGBA')
    n.putalpha(im.getchannel('A'))
    return n


def cuadrado(icono, lado, alto, fondo=None):
    """El icono de `alto` px de alto (sin estirar), centrado en un cuadrado de `lado`; transparente o sobre `fondo`."""
    w = max(1, round(icono.width * alto / icono.height))
    ic = reduce(icono, w, alto)
    c = Image.new('RGBA', (lado, lado), fondo + (255,) if fondo else (0, 0, 0, 0))
    c.alpha_composite(ic, ((lado - w) // 2, (lado - alto) // 2))
    return c if not fondo else c.convert('RGB')


def main():
    os.makedirs(OUT, exist_ok=True)
    P = piezas()
    guarda(con_margen(P['logotipo']), os.path.join(OUT, 'logotipo.png'))
    guarda(con_margen(P['isotipo']), os.path.join(OUT, 'isotipo.png'))
    ic = P['icono']
    for lado in (192, 512):
        guarda(cuadrado(ic, lado, lado), os.path.join(OUT, 'icono-%d.png' % lado))
    # (el círculo seguro mide el 80 % del lado; el icono, con sus esquinas redondas, cabe en él con un 62 % de alto)
    guarda(cuadrado(ic, 512, round(512 * 0.62), FONDO), os.path.join(OUT, 'icono-maskable-512.png'))
    # iPhone: lleno de alto, con 6 px arriba y abajo (sus esquinas redondas, más grandes que las del icono, no le
    # muerden el marco)
    guarda(cuadrado(ic, 180, 168, FONDO), os.path.join(RAIZ, 'apple-touch-icon.png'))
    # favicon: 16, 32 y 48, todo el alto; los dos pequeños, con un pelo de nitidez (a 16 px el reducido sale borroso)
    tamanos = [16, 32, 48]
    ims = [nitido(cuadrado(ic, t, t)) if t <= 32 else cuadrado(ic, t, t) for t in tamanos]
    ims[-1].save(os.path.join(RAIZ, 'favicon.ico'), format='ICO', sizes=[(t, t) for t in tamanos], append_images=ims[:-1])
    print('favicon.ico', tamanos, os.path.getsize(os.path.join(RAIZ, 'favicon.ico')) // 1024, 'KB')


if __name__ == '__main__':
    main()
