"""Miniaturas fijas de los marcos animados del Perfil (18-12-2026).

Con los vídeos del móvil de Sergio: en la pestaña Marco del Perfil, los marcos animados (WebP de 162 x 162 px con 48
fotogramas, de 1,1 a 1,4 MB cada uno: 12 MB los diez) tardaban en salir y, mientras, se veía la casilla vacía. Ahora
cada uno tiene su primer fotograma aparte, pequeño (unos KB), que se ve de fondo mientras se descarga el animado
(js/ui.js, pfMcHtml): sale al momento y, en cuanto llega el animado, se mueve.

Lee  assets/ui/perfil/marcos/<id>.webp   (los animados)
Deja assets/ui/perfil/marcos/mini/<id>.webp   (su primer fotograma, WebP sin pérdida)

Uso: python3 tools/pack-perfil-mini.py
"""
import glob
import os

from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
MARCOS = os.path.join(RAIZ, 'assets', 'ui', 'perfil', 'marcos')


def main():
    sal = os.path.join(MARCOS, 'mini')
    os.makedirs(sal, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(MARCOS, '*.webp'))):
        im = Image.open(f)
        if getattr(im, 'n_frames', 1) < 2:
            continue
        im.seek(0)
        fr = im.convert('RGBA')
        dst = os.path.join(sal, os.path.basename(f))
        fr.save(dst, 'WEBP', lossless=True, method=6)
        print(os.path.relpath(dst, RAIZ), fr.size, os.path.getsize(dst), 'bytes')


if __name__ == '__main__':
    main()
