"""La marca de Anime Survivor. Desde el 18-12-2026, la de las dos imágenes de Sergio («Te paso el nuevo icono, y el nuevo
título del juego. Aplícalos donde corresponda»), las dos con fondo transparente:
  assets/ui/src/marca/icono.png      (1536 x 1024) la bola de dragón de dos estrellas sobre la nube dorada
  assets/ui/src/marca/logotipo.png   (1983 x 793)  «ANIME SURVIVOR» en pixel art: ANIME en blanco y azul hielo,
                                                   SURVIVOR en amarillo y naranja
(Hasta entonces, la del 17-12-2026: un sol con un torii, en una sola imagen con el icono, el isotipo y el logotipo.)

De cada una se toma su dibujo, la mancha grande de píxeles con algo de opacidad, con su borde suave, y lo demás fuera
(unas motas casi transparentes sueltas por la imagen). Lo de dentro, que en el original tiene una opacidad de 250-254,
pasa a opaco del todo (si no, se transparenta un pelo lo de detrás).

El icono trae, en el color de lo transparente, un resplandor naranja alrededor (no se ve: tiene opacidad 0). En los
iconos que tienen que ser opacos (el del iPhone y el «maskable» de Android) se usa tal cual, con el oscuro de alrededor:
la bola y la nube brillan sobre el negro, como Sergio la ve en su visor.

Salen:
  assets/ui/marca/logotipo.png   el logotipo (pantalla de carga, 404)
  assets/ui/marca/icono.png      el icono a su tamaño, sin cuadrado, transparente (pantalla de la cuenta)
  assets/ui/marca/icono-grande.webp   igual, en grande (detrás del logotipo en la pantalla de carga); en WebP con
                                 pérdida (calidad 90): 54 KB en vez de 384 en PNG, porque sale lo primero al abrir
  assets/ui/marca/icono-192.png, icono-512.png   el icono en un cuadrado transparente (manifest.webmanifest: Android;
                                 y el de 192, la imagen de su novedad)
  assets/ui/marca/icono-maskable-512.png   el icono más pequeño sobre su fondo oscuro, para los Android que recortan los
                                 iconos con su forma (círculo, gota...): dentro del círculo seguro del 80 %
  favicon.ico                    el icono de la pestaña: 16, 32 y 48 px
  apple-touch-icon.png           el de la pantalla de inicio del iPhone, 180 px y opaco (el iPhone le pone sus esquinas
                                 redondas y pinta de negro lo transparente)
  assets/ui/icono-anterior.png   (solo si aún está el icono del sol: una miniatura suya, 96 px, para su novedad)

El icono es más ancho que alto (un 37 %): se centra en el cuadrado sin estirarlo, a todo lo ancho.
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
SRC = os.path.join(RAIZ, 'assets', 'ui', 'src', 'marca')
OUT = os.path.join(RAIZ, 'assets', 'ui', 'marca')
MARGEN = 4  # px de aire alrededor de cada pieza a su tamaño
LOGO_W = 1200  # ancho del logotipo: el doble de lo más que se ve (600 px en la pantalla de carga)
ICONO_H = 256  # alto del icono de la cuenta: el doble de lo más que se ve (128 px)
ICONO_GRANDE_W = 960  # ancho del de la pantalla de carga: el doble de lo más que se ve (480 px)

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


def pieza(nombre):
    """El dibujo de la imagen: la mancha más grande, recortada a su tamaño, opaca por dentro. Devuelve también la imagen
    entera tal cual (con el color de lo transparente) y dónde estaba el recorte."""
    a = np.array(Image.open(os.path.join(SRC, nombre)).convert('RGBA'))
    lab, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
    tam = ndimage.sum(np.ones(lab.shape), lab, range(1, n + 1))
    m = lab == int(np.argmax(tam)) + 1
    p = a.copy()
    p[~m, 3] = 0
    p[..., 3] = np.where(p[..., 3] >= 240, 255, p[..., 3])
    ys, xs = np.where(m)
    caja = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    return Image.fromarray(p).crop(caja), a, caja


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


def cuadrado(icono, lado, ancho):
    """El icono de `ancho` px de ancho (sin estirar), centrado en un cuadrado transparente de `lado`."""
    h = max(1, round(icono.height * ancho / icono.width))
    c = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    c.alpha_composite(reduce(icono, ancho, h), ((lado - ancho) // 2, (lado - h) // 2))
    return c


def con_brillo(entera, caja, lado, ancho):
    """El icono con su resplandor sobre el oscuro (la imagen entera sin la transparencia), en un cuadrado opaco de
    `lado` px donde el dibujo mide `ancho`. Lo que el cuadrado pide fuera de la imagen es negro; arriba y abajo, el
    resplandor llega un pelo al borde de la imagen: se funde a negro en sus últimos 80 px para que no se note el corte."""
    rgb = entera[..., :3].astype(np.float32)
    f = np.ones(rgb.shape[0], np.float32)
    r = np.linspace(0, 1, 80, dtype=np.float32)
    f[:80], f[-80:] = r, r[::-1]
    rgb *= f[:, None, None]
    bw = caja[2] - caja[0]
    s = round(bw * lado / ancho)  # el lado del cuadrado en píxeles de la imagen
    cx, cy = (caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2
    x0, y0 = round(cx - s / 2), round(cy - s / 2)
    c = np.zeros((s, s, 3), np.float32)
    H, W = rgb.shape[:2]
    sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(W, x0 + s), min(H, y0 + s)
    c[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0] = rgb[sy0:sy1, sx0:sx1]
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).resize((lado, lado), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    # el icono del sol de antes, para su novedad (una vez: después ya es el nuevo)
    anterior = os.path.join(RAIZ, 'assets', 'ui', 'icono-anterior.png')
    viejo = os.path.join(OUT, 'icono-192.png')
    if not os.path.exists(anterior) and os.path.exists(viejo):
        guarda(Image.open(viejo).convert('RGBa').resize((96, 96), Image.LANCZOS).convert('RGBA'), anterior)

    logo, _, _ = pieza('logotipo.png')
    h = round(logo.height * (LOGO_W - 2 * MARGEN) / logo.width)
    guarda(con_margen(reduce(logo, LOGO_W - 2 * MARGEN, h)), os.path.join(OUT, 'logotipo.png'))

    ic, entera, caja = pieza('icono.png')
    w = round(ic.width * (ICONO_H - 2 * MARGEN) / ic.height)
    guarda(con_margen(reduce(ic, w, ICONO_H - 2 * MARGEN)), os.path.join(OUT, 'icono.png'))
    h = round(ic.height * (ICONO_GRANDE_W - 2 * MARGEN) / ic.width)
    grande = con_margen(reduce(ic, ICONO_GRANDE_W - 2 * MARGEN, h))
    ruta = os.path.join(OUT, 'icono-grande.webp')
    grande.save(ruta, 'WEBP', quality=90, alpha_quality=100, method=6)
    print(os.path.relpath(ruta, RAIZ), grande.size, os.path.getsize(ruta) // 1024, 'KB')
    for lado in (192, 512):
        guarda(cuadrado(ic, lado, lado), os.path.join(OUT, 'icono-%d.png' % lado))
    # (el círculo seguro mide el 80 % del lado: el recuadro del icono, 1,37 veces más ancho que alto, cabe en él con un
    # 64 % de ancho)
    guarda(con_brillo(entera, caja, 512, round(512 * 0.64)), os.path.join(OUT, 'icono-maskable-512.png'))
    # iPhone: 156 de 180 px de ancho (sus esquinas redondas no muerden la nube, que es redonda en las suyas)
    guarda(con_brillo(entera, caja, 180, 156), os.path.join(RAIZ, 'apple-touch-icon.png'))
    # favicon: 16, 32 y 48, todo el ancho; los dos pequeños, con un pelo de nitidez (a 16 px el reducido sale borroso)
    tamanos = [16, 32, 48]
    ims = [nitido(cuadrado(ic, t, t)) if t <= 32 else cuadrado(ic, t, t) for t in tamanos]
    ims[-1].save(os.path.join(RAIZ, 'favicon.ico'), format='ICO', sizes=[(t, t) for t in tamanos], append_images=ims[:-1])
    print('favicon.ico', tamanos, os.path.getsize(os.path.join(RAIZ, 'favicon.ico')) // 1024, 'KB')


if __name__ == '__main__':
    main()
