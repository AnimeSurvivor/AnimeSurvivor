"""Los iconos del dock, el menú principal de abajo (Colección, Entrenamiento, Tienda, Jugar, Misiones, Récords y
Perfil; hasta el 14-12-2026, Ajustes en vez de Perfil), de las imágenes de Sergio (13-12-2026: «cambia iconos de la barra del menú principal por esos nuevos
iconos»; antes, iconos de línea de SVG, GI_PATHS en js/ui.js). Los originales, de 1254 x 1254 con fondo transparente,
en assets/ui/src/dock/<clave>.png.

Y el botón de Jugar, del color de cada dificultad (14-12-2026, Sergio: «el botón de jugar cambiará de color según la
dificultad escogida al color de dicha dificultad»): play.png es el de Difícil (naranja, el original); play-normal.png,
verde, y play-pesadilla.png, rojo ennegrecido, salen del mismo original con un mapa de degradado (JUGAR_COLORES): cada
píxel de color (el botón, su canto dorado y su contorno oscuro) toma el color de la rampa según lo claro que es, así
conserva sus luces y sus sombras; el triángulo crema y los brillos blancos (poco saturados) se quedan como están.

De cada uno: lo casi transparente (opacidad de menos de 16), fuera; se recorta a lo que se ve, se centra en un cuadrado
(con un pelo de margen) y se reduce a LADO x LADO, suave (el dock los enseña a unos 26-46 px). Salen en
assets/ui/dock/<clave>.png, que es lo que carga el juego (nunca de src/: ver despliegue).

    python3 tools/pack-dock.py
"""
import os
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
UI = os.path.join(AQUI, '..', 'assets', 'ui')
# (el último, Perfil desde el 14-12-2026, a petición: «el último icono que aparece es el de ajustes. Este dejará de
# aparecer y aparecerá en su lugar este nuevo icono. Este icono abrirá la página de perfil». El de Ajustes, settings.png,
# ya no se genera: su original sigue en src/dock/; Ajustes se abre desde su píldora de la barra superior)
CLAVES = ['collection', 'train', 'shop', 'play', 'missions', 'records', 'perfil']
LADO = 128
MARGEN = 0.02  # del lado, a cada lado


# rampas del mapa de degradado: (claridad de 0 a 1, color), de lo oscuro (el contorno) a lo claro (el canto)
JUGAR_COLORES = {
    'normal': [(0, '#03160a'), (.12, '#073017'), (.45, '#178a3a'), (.62, '#2fbf55'), (.76, '#5edc72'), (.88, '#b2f38c'), (1, '#f0ffd8')],
    'pesadilla': [(0, '#0b0102'), (.12, '#1d0306'), (.45, '#48070f'), (.62, '#690c17'), (.76, '#8a1520'), (.88, '#b23835'), (1, '#ffb0a0')],
}


def _hex(c):
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def recolor(a, rampa):
    """El mapa de degradado de a (RGBA, uint8) con la rampa: devuelve otra copia."""
    f = a.astype(np.float32)
    rgb = f[..., :3] / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    lum = rgb @ np.array([.2126, .7152, .0722], np.float32)
    xs = np.array([p for p, _ in rampa], np.float32)
    cs = np.stack([_hex(c) for _, c in rampa])
    nuevo = np.stack([np.interp(lum, xs, cs[:, i]) for i in range(3)], -1)
    # (cuánto se tiñe: nada por debajo de .25 de saturación, del todo desde .45; sin saltos entre el triángulo y el botón)
    w = np.clip((sat - .25) / .2, 0, 1)[..., None]
    out = f.copy()
    out[..., :3] = f[..., :3] * (1 - w) + nuevo * w
    return np.clip(out, 0, 255).round().astype(np.uint8)


def icono(clave, a=None, salida=None):
    if a is None:
        a = np.array(Image.open(os.path.join(UI, 'src', 'dock', clave + '.png')).convert('RGBA'))
    a = a.copy()
    a[a[..., 3] < 16] = 0
    ys, xs = np.where(a[..., 3] > 0)
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = a.shape[:2]
    n = int(round(max(w, h) * (1 + 2 * MARGEN)))
    sq = np.zeros((n, n, 4), np.uint8)
    y0, x0 = (n - h) // 2, (n - w) // 2
    sq[y0:y0 + h, x0:x0 + w] = a
    # (se reduce con el color multiplicado por la opacidad, para que los bordes no se oscurezcan ni se aclaren)
    f = sq.astype(np.float32)
    f[..., :3] *= f[..., 3:4] / 255
    chans = [Image.fromarray(f[..., i]).resize((LADO, LADO), Image.LANCZOS) for i in range(4)]
    r = np.stack([np.array(c) for c in chans], -1)
    al = np.clip(r[..., 3], 0, 255)
    rgb = np.where(al[..., None] > 0, r[..., :3] * 255 / np.maximum(al[..., None], 1e-3), 0)
    out = np.dstack([np.clip(rgb, 0, 255), al]).round().astype(np.uint8)
    out[out[..., 3] < 3] = 0
    Image.fromarray(out, 'RGBA').save(os.path.join(UI, 'dock', (salida or clave) + '.png'), optimize=True)


if __name__ == '__main__':
    os.makedirs(os.path.join(UI, 'dock'), exist_ok=True)
    for k in CLAVES:
        icono(k)
        print(k)
    base = np.array(Image.open(os.path.join(UI, 'src', 'dock', 'play.png')).convert('RGBA'))
    for dif, rampa in JUGAR_COLORES.items():
        icono('play', recolor(base, rampa), 'play-' + dif)
        print('play-' + dif)
