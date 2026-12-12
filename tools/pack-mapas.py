"""Anime Survivor — prepara las imágenes de los mapas (09-12-2026).

Lee los originales del usuario (assets/terrain/src/, la carpeta «NUEVOS MAPAS» que subió: TERRENOS/<mapa>/ y
ELEMENTOS/<tipo>/) y deja en assets/terrain/ lo que usa js/terrain.js, al tamaño del juego (1 px de la imagen = 1 px del
juego; el personaje mide unos 56 px de alto):
  - suelo/<mapa>.png: el suelo de cada mapa (la Grieta y la Arena), reducido a sus «píxeles» de pixel art (SUELO_K px del original por píxel) y
    repetido en espejo 2 x 2, para que al ponerlo en mosaico no se vean las costuras.
  - liquidos/agua.png y liquidos/lava.png: igual que los suelos (los charcos).
  - elementos/<id>.png: la roca y la baldosa de curación, recortados a su contenido y reducidos a su
    tamaño en el juego (ALTO), con el borde nítido (transparente o no, sin medias tintas).
Desde el 12-12-2026, solo lo que sigue en el juego: el suelo de la Grieta Dimensional y de la Arena Final, los líquidos,
la roca (de la Grieta) y la baldosa de curación. Los mapas de la partida tienen el diseño de Konoha (tools/pack-konoha.py
y tools/colorear-mapas.py); sus suelos, árboles y hierba de antes, y sus originales, se borraron a petición del usuario
(en el historial de git).
Uso: python3 tools/pack-mapas.py (con Pillow).
"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets', 'terrain', 'src')
OUT = os.path.join(ROOT, 'assets', 'terrain')
SUELO_K = 6  # px del original por píxel del pixel art (medido en las texturas: ~6)

SUELOS = {
    'grieta': 'TERRENOS/Grieta Dimensional/Terreno Pixelado de Grietas Dimensionales.png',
    'arena': 'TERRENOS/Arena final/Suelo de mármol dorado del coliseo.png',
}
LIQUIDOS = {
    'agua': 'ELEMENTOS/Water/Textura pixelada de agua azul brillante.png',
    'lava': 'ELEMENTOS/Lava/Textura pixelada de lava incandescente.png',
}
# elementos: (original, alto en px del juego)
ELEMENTOS = {
    'roca': ('ELEMENTOS/Rock/Roca pixelada en grises fríos.png', 24),
    'curacion': ('ELEMENTOS/Heal Floor/Baldosa de curación pixel art.png', 28),
}


def save(im, *path):
    p = os.path.join(OUT, *path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    im.save(p, optimize=True)
    print(im.size, os.path.relpath(p, ROOT))


def mirror(im):
    w, h = im.size
    out = Image.new(im.mode, (w * 2, h * 2))
    out.paste(im, (0, 0))
    out.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (w, 0))
    out.paste(im.transpose(Image.FLIP_TOP_BOTTOM), (0, h))
    out.paste(im.transpose(Image.ROTATE_180), (w, h))
    return out


def textura(src):
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    w, h = im.size
    im = im.resize((round(w / SUELO_K), round(h / SUELO_K)), Image.BOX)
    return mirror(im)


def elemento(src, alto):
    im = Image.open(os.path.join(SRC, src)).convert('RGBA')
    a = im.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
    im.putalpha(a)
    im = im.crop(a.getbbox())
    w, h = im.size
    im = im.resize((max(1, round(w * alto / h)), alto), Image.LANCZOS)
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v >= 128 else 0))
    return im


if __name__ == '__main__':
    for k, src in SUELOS.items():
        save(textura(src), 'suelo', k + '.png')
    for k, src in LIQUIDOS.items():
        save(textura(src), 'liquidos', k + '.png')
    for k, (src, alto) in ELEMENTOS.items():
        save(elemento(src, alto), 'elementos', k + '.png')
