"""Anime Survivor — prepara las imágenes de los mapas (09-12-2026).

Lee los originales del usuario (assets/terrain/src/, la carpeta «NUEVOS MAPAS» que subió: TERRENOS/<mapa>/ y
ELEMENTOS/<tipo>/) y deja en assets/terrain/ lo que usa js/terrain.js, al tamaño del juego (1 px de la imagen = 1 px del
juego; el personaje mide unos 56 px de alto):
  - suelo/<mapa>.png: el suelo de cada mapa, reducido a sus «píxeles» de pixel art (SUELO_K px del original por píxel) y
    repetido en espejo 2 x 2, para que al ponerlo en mosaico no se vean las costuras.
  - liquidos/agua.png y liquidos/lava.png: igual que los suelos (los charcos).
  - elementos/<id>.png: árboles, hierba, roca y la baldosa de curación, recortados a su contenido y reducidos a su
    tamaño en el juego (ALTO), con el borde nítido (transparente o no, sin medias tintas).
El Konoha de antes (su suelo, su árbol y su hierba) ya no sale en el juego (desde el 12-12-2026: Konoha y los demás
mapas de la partida tienen el diseño de Konoha nuevo); sus imágenes van a assets/terrain/src/anterior/, porque
tools/colorear-mapas.py las usa para sacar los colores de los demás mapas.
Uso: python3 tools/pack-mapas.py (con Pillow).
"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(ROOT, 'assets', 'terrain', 'src')
OUT = os.path.join(ROOT, 'assets', 'terrain')
SUELO_K = 6  # px del original por píxel del pixel art (medido en las texturas: ~6)

SUELOS = {
    'konoha': 'TERRENOS/Aldea de Konoha/Textura pixelada de hierba con flores blancas.png',
    'wano': 'TERRENOS/Wano Kuni/Campo de Hierba con Pétalos de Sakura.png',
    'namek': 'TERRENOS/Planeta Namek/Terreno pixelado turquesa de Namek.png',
    'shibuya': 'TERRENOS/Shibuya Town/Adoquines grises con flores y brotes.png',
    'palacio': 'TERRENOS/Palacio Negro/Textura de terreno púrpura sombrío.png',
    'continente': 'TERRENOS/Continente Oscuro/Pradera alienígena pixelada y ominosa.png',
    'grieta': 'TERRENOS/Grieta Dimensional/Terreno Pixelado de Grietas Dimensionales.png',
    'arena': 'TERRENOS/Arena final/Suelo de mármol dorado del coliseo.png',
}
LIQUIDOS = {
    'agua': 'ELEMENTOS/Water/Textura pixelada de agua azul brillante.png',
    'lava': 'ELEMENTOS/Lava/Textura pixelada de lava incandescente.png',
}
# elementos: (original, alto en px del juego)
ELEMENTOS = {
    'arbol-konoha': ('ELEMENTOS/Trees/Tree Aldea de Konoha.png', 92),
    'arbol-namek': ('ELEMENTOS/Trees/Tree Planeta Namek.png', 92),
    'arbol-shibuya': ('ELEMENTOS/Trees/Tree Shibuya Town.png', 92),
    'arbol-palacio': ('ELEMENTOS/Trees/Tree Palacio Oscuro.png', 92),
    'arbol-continente': ('ELEMENTOS/Trees/Tree Continente Oscuro.png', 92),
    'hierba-konoha': ('ELEMENTOS/Grass/Grass Aldea Konoha.png', 20),
    'hierba-wano': ('ELEMENTOS/Grass/Grass Wano Kuni.png', 20),
    'hierba-namek': ('ELEMENTOS/Grass/Grass Planeta Namek.png', 20),
    'hierba-shibuya': ('ELEMENTOS/Grass/Grass Shibuya Town.png', 20),
    'hierba-continente': ('ELEMENTOS/Grass/Grass Continente Oscuro.png', 20),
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
    # (lo del Konoha de antes, en src/anterior/: ver arriba)
    antes = lambda k: ('src', 'anterior') if 'konoha' in k else ()
    for k, src in SUELOS.items():
        save(textura(src), *antes(k), 'suelo', k + '.png')
    for k, src in LIQUIDOS.items():
        save(textura(src), 'liquidos', k + '.png')
    for k, (src, alto) in ELEMENTOS.items():
        save(elemento(src, alto), *antes(k), 'elementos', k + '.png')
