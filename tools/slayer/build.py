# Assemble l'atlas du nouveau héros (assets/slayer_0.webp) à partir des cases détourées
# (art/slayer/cells/, voir cut.py) et du réglage des animations (art/slayer/anims.json, voir anim_check.py).
# Lancer depuis tools/slayer/ : python3 build.py
import json, os
import numpy as np
from PIL import Image

ART = '../../art/slayer/'
ASSETS = '../../assets/'
IMG_KEY = 'h1'  # clé d'image dans actors.json (h0 = Asher, mis de côté)

anims_cfg = {k: v for k, v in json.load(open(ART + 'anims.json')).items() if not k.startswith('_')}


def cell(cid):
    return Image.open(ART + 'cells/' + cid + '.png').convert('RGBA')


def frame(cid, off, scale, ax, ay, mirror, P=80):
    """Case translatée, mise à l'échelle autour de l'ancre, miroir éventuel.
    Renvoie (image RGBA, ancre x, ancre y) dans le repère de l'image renvoyée."""
    c = cell(cid)
    can = Image.new('RGBA', (c.width + 2 * P, c.height + 2 * P), (0, 0, 0, 0))
    can.paste(c, (P + off[0], P + off[1]))
    axp, ayp = ax + P, ay + P
    if mirror:
        can = can.transpose(Image.FLIP_LEFT_RIGHT); axp = can.width - axp
    if abs(scale - 1) > 1e-3:
        w, h = round(can.width * scale), round(can.height * scale)
        can = can.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')  # prémultiplié : pas de frange
        axp, ayp = axp * scale, ayp * scale
    return np.asarray(can), axp, ayp


sprites, crops = {}, {}
for name, a in anims_cfg.items():
    fr = [frame(c, o, a.get('scale', 1.0), a['ax'], a['ay'], a.get('mirror', False)) for c, o in zip(a['cells'], a['offsets'])]
    # même ancre pour toutes les images : on les recale sur l'ancre de la première
    ax0, ay0 = fr[0][1], fr[0][2]
    H = max(f[0].shape[0] for f in fr); W = max(f[0].shape[1] for f in fr)
    stack = []
    for img, axp, ayp in fr:
        dx, dy = round(ax0 - axp), round(ay0 - ayp)
        z = np.zeros((H + 40, W + 40, 4), np.uint8)
        z[20 + dy:20 + dy + img.shape[0], 20 + dx:20 + dx + img.shape[1]] = img
        stack.append(z)
    al = np.zeros(stack[0].shape[:2], bool)
    for s in stack: al |= s[..., 3] > 6
    ys, xs = np.where(al); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    crops[name] = [s[y0:y1, x0:x1] for s in stack]
    sprites[name] = {'img': IMG_KEY, 'fps': a.get('fps', 6), 'ax': int(round(ax0 + 20 - x0)), 'ay': int(round(ay0 + 20 - y0))}

# hauteur de référence du corps : silhouette du repos face droite (sert à la taille à l'écran)
ref = crops['slayer_idle_se'][0][..., 3] > 128
ys = np.where(ref.any(1))[0]
BODY_H = int(sprites['slayer_idle_se']['ay'] - ys.min())
for name in sprites:
    d = name.rsplit('_', 1)[-1]
    sprites[name]['bodyH'] = BODY_H
    sprites[name]['facing'] = 'right' if d.endswith('e') else 'left'

# portrait : tête du repos face droite, carré
src = crops['slayer_idle_se'][0]; m = src[..., 3] > 128; ys = np.where(m.any(1))[0]; top = ys.min()
hb = m[top:top + int(BODY_H * 0.18)]; hx = np.where(hb.any(0))[0]; cx = (hx.min() + hx.max()) / 2
S = int(BODY_H * 0.34); px0 = int(round(cx - S / 2)); py0 = max(0, top - 2)
por = np.zeros((S, S, 4), np.uint8); sub = src[py0:py0 + S, max(0, px0):px0 + S]; por[:sub.shape[0], :sub.shape[1]] = sub
crops['portrait_slayer'] = [por]
sprites['portrait_slayer'] = {'img': IMG_KEY, 'fps': 6, 'ax': S // 2, 'ay': S}

# atlas
pad, maxw = 2, 1024; x = y = rowh = 0; place = []
for name, cs in crops.items():
    fr = []
    for c in cs:
        h, w = c.shape[:2]
        if x + w > maxw: x = 0; y += rowh + pad; rowh = 0
        fr.append((x, y, w, h, c)); x += w + pad; rowh = max(rowh, h)
    place.append((name, fr))
atlas = np.zeros((y + rowh, maxw, 4), np.uint8)
for name, fr in place:
    for (x, y, w, h, c) in fr: atlas[y:y + h, x:x + w] = c
    sprites[name]['frames'] = [[x, y, w, h] for (x, y, w, h, _) in fr]
Image.fromarray(atlas, 'RGBA').save(ASSETS + 'slayer_0.webp', lossless=True, method=6)
j = json.load(open(ASSETS + 'actors.json'))
j['images'][IMG_KEY] = 'slayer_0.webp'
j['sprites'] = {k: v for k, v in j['sprites'].items() if not k.startswith('slayer_') and k != 'portrait_slayer'}
j['sprites'].update(sprites)
json.dump(j, open(ASSETS + 'actors.json', 'w'), separators=(',', ':'))
print('atlas', atlas.shape, os.path.getsize(ASSETS + 'slayer_0.webp') // 1024, 'Ko ; bodyH', BODY_H)
for k, v in sprites.items(): print(k, len(v['frames']), 'images', 'ancre', v['ax'], v['ay'])
