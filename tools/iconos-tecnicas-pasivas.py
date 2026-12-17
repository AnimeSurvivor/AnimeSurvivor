# Iconos provisionales de Meditación y Furia (17-12-2026, de Claude): 64 px de pixel art, ×2 → 128, al estilo de los de
# las técnicas pasivas. Uso: python3 tools/iconos-tecnicas-pasivas.py <carpeta> → <carpeta>/<id>.png (128, el icono.png de
# assets/attacks/<id>/) y <id>-64.png (el de src/)
import sys
from PIL import Image, ImageDraw, ImageFilter
N = 64
def new(): return Image.new('RGBA', (N, N), (0, 0, 0, 0))
def outline(im, col=(12, 10, 20, 255)):
    a = im.split()[3]; px = im.load(); out = im.copy(); po = out.load()
    for y in range(N):
        for x in range(N):
            if px[x, y][3] > 0: continue
            for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                xx, yy = x+dx, y+dy
                if 0 <= xx < N and 0 <= yy < N and px[xx, yy][3] > 200: po[x, y] = col; break
    return out
def glow(im, col, r=3, a=0.85):
    m = im.split()[3].filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(r))
    # (en escalones, para que parezca pixel art)
    step = lambda v: 0 if v < 40 else int(255 * a * (0.3 if v < 110 else 0.55 if v < 190 else 0.8))
    g = Image.new('RGBA', (N, N), col); g.putalpha(m.point(step))
    base = Image.new('RGBA', (N, N), (0, 0, 0, 0)); base.alpha_composite(g); base.alpha_composite(im); return base
def spark(d, x, y, c, s=2):
    d.point((x, y), fill=c)
    for i in range(1, s+1): d.point([(x+i, y), (x-i, y), (x, y+i), (x, y-i)], fill=c)
def ell(d, cx, cy, rx, ry, **k): d.ellipse([cx-rx, cy-ry, cx+rx, cy+ry], **k)

def meditacion():
    im = new(); d = ImageDraw.Draw(im)
    # el aro de atrás
    for w, c in ((5, (8, 80, 88, 255)), (3, (34, 200, 192, 255)), (1, (150, 255, 236, 255))):
        d.arc([4, 30, 60, 52], 180, 360, fill=c, width=w)
    # la gota de agua y chakra
    d.polygon([(32, 6), (44, 24), (47, 33), (45, 42), (39, 48), (32, 50), (25, 48), (19, 42), (17, 33), (20, 24)], fill=(10, 110, 120, 255))
    d.polygon([(32, 9), (42, 25), (44, 33), (42, 41), (37, 46), (32, 47), (27, 46), (22, 41), (20, 33), (22, 25)], fill=(34, 200, 192, 255))
    d.polygon([(32, 13), (39, 26), (41, 33), (38, 40), (32, 43), (26, 40), (23, 33), (25, 26)], fill=(90, 236, 220, 255))
    d.polygon([(26, 26), (29, 20), (30, 28), (27, 33)], fill=(220, 255, 250, 255))
    # la cruz de curación
    d.rectangle([29, 27, 35, 43], fill=(8, 80, 88, 255)); d.rectangle([24, 32, 40, 38], fill=(8, 80, 88, 255))
    d.rectangle([30, 28, 34, 42], fill=(240, 255, 250, 255)); d.rectangle([25, 33, 39, 37], fill=(240, 255, 250, 255))
    # el aro de delante
    for w, c in ((5, (8, 80, 88, 255)), (3, (34, 200, 192, 255)), (1, (150, 255, 236, 255))):
        d.arc([4, 30, 60, 52], 0, 180, fill=c, width=w)
    # gotas en el aro
    for (x, y) in ((8, 46), (55, 37), (30, 52)):
        ell(d, x, y, 3, 3, fill=(8, 80, 88, 255)); ell(d, x, y, 2, 2, fill=(127, 248, 234, 255)); d.point((x-1, y-1), fill=(255, 255, 255, 255))
    im = outline(im)
    im = glow(im, (40, 220, 200, 255), 2, 0.6)
    d = ImageDraw.Draw(im)
    for (x, y, s) in ((10, 12, 2), (53, 10, 2), (56, 24, 1), (7, 26, 1)): spark(d, x, y, (200, 255, 245, 255), s)
    return im

def furia():
    im = new(); d = ImageDraw.Draw(im)
    # la llama: capas de rojo oscuro, naranja, amarillo y blanco
    def flame(scale, col, dy=0):
        cx, cy = 28, 40 + dy
        pts = [(-14, 10), (-17, -2), (-12, -12), (-8, -6), (-6, -20), (0, -10), (4, -28), (9, -12), (13, -18), (16, -4), (14, 8), (6, 15), (-6, 15)]
        d.polygon([(cx + x * scale, cy + y * scale) for x, y in pts], fill=col)
    flame(1.15, (150, 30, 0, 255)); flame(1.0, (255, 110, 20, 255), 1); flame(0.72, (255, 180, 60, 255), 4); flame(0.42, (255, 240, 190, 255), 7)
    # dos flechas de subida (se carga deprisa), a la derecha
    for oy in (14, 26):
        for w, c in ((7, (120, 40, 0, 255)), (4, (255, 140, 30, 255)), (1, (255, 230, 160, 255))):
            d.line([(44, oy + 8), (52, oy), (60, oy + 8)], fill=c, width=w, joint='curve')
    im = outline(im)
    im = glow(im, (255, 100, 20, 255), 2, 0.6)
    d = ImageDraw.Draw(im)
    for (x, y, s) in ((8, 10, 2), (20, 6, 1), (56, 48, 2), (4, 30, 1)): spark(d, x, y, (255, 230, 170, 255), s)
    return im

out = sys.argv[1]
for name, fn in (('meditacion', meditacion), ('furia', furia)):
    im = fn(); im.save(f'{out}/{name}-64.png'); im.resize((128, 128), Image.NEAREST).save(f'{out}/{name}.png')
