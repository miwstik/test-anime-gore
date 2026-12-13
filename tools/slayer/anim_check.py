#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Aperçus des animations du Shadow Slayer, à partir de art/slayer/anims.json + art/slayer/cells/.

Lancer :  python3 tools/slayer/anim_check.py [--out DIR] [--only slayer_walk_sw,slayer_idle_se]

Convention (voir art/slayer/ANIMATION.md) : image i = case cells[i] translatée de offsets[i]
(px de case) ; (ax, ay) = ancre au sol dans ce repère translaté ; mirror = miroir horizontal
autour de x = ax (après translation) ; scale = mise à l'échelle autour de l'ancre (1.0 = repos r1).
ay = dernière rangée de pixels des pieds (comme les sprites existants : ay ≈ hauteur - 1).

Sorties dans DIR (défaut : scratchpad) pour chaque animation NOM :
  NOM_x1.gif     taille du jeu (≈100 px de haut), fond #1e1828, croix sur l'ancre
  NOM_x3.gif     la même ×3 au plus proche voisin
  NOM_strip.png  images côte à côte ×3 (ligne de sol et ligne de tête de la 1re image en repère)
  NOM_onion.png  pelure d'oignon : toutes les images superposées à 50 % (×3)
Les variantes de repli de la clé « _alternatives » sont rendues sous le nom alt_NOM.
et : _echelles.png (1re image de chaque animation côte à côte, à l'échelle), seq_combat_se.gif
(repos SE → attaque → repos → ultime → repos → K.O.) pour juger les raccords de taille/position.
Les animations jouées une fois (loop=false) bouclent quand même dans le GIF, avec une pause
d'une seconde sur la dernière image.
"""
import argparse, json, os
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
CELLS = os.path.join(ROOT, 'art', 'slayer', 'cells')
ANIMS = os.path.join(ROOT, 'art', 'slayer', 'anims.json')
OUT = '/tmp/claude-0/s/169558272547/scratchpad/slayer/anim'

BG = (0x1e, 0x18, 0x28)
CW, CH = 168, 150        # fenêtre de sortie ×1 (px écran)
OX, OY = 84, 132         # position de l'ancre dans la fenêtre
PAD = 200                # demi-largeur du canevas de travail (px de case)

_cache = {}


def cell(cid):
    if cid not in _cache:
        _cache[cid] = Image.open(os.path.join(CELLS, cid + '.png')).convert('RGBA')
    return _cache[cid]


def premul(im):
    a = np.asarray(im).astype(np.float32) / 255.0
    a[..., :3] *= a[..., 3:4]
    return a


def frame(anim, i):
    """Image i de l'animation, RGBA prémultiplié float, fenêtre CW×CH, ancre en (OX, OY)."""
    cid = anim['cells'][i]
    dx, dy = anim['offsets'][i]
    ax, ay = anim['ax'], anim['ay']
    s = float(anim.get('scale', 1.0))
    # canevas de travail centré sur l'ancre : ancre en (PAD, PAD), en px de case
    can = Image.new('RGBA', (2 * PAD, 2 * PAD), (0, 0, 0, 0))
    can.paste(cell(cid), (PAD - ax + dx, PAD - ay + dy))
    if anim.get('mirror'):
        # miroir autour de la verticale x = ax : le canevas fait 2*PAD, l'axe est son milieu
        can = can.transpose(Image.FLIP_LEFT_RIGHT)
    a = premul(can)
    if abs(s - 1.0) > 1e-6:
        n = int(round(2 * PAD * s))
        chans = [np.asarray(Image.fromarray(a[..., k]).resize((n, n), Image.LANCZOS)) for k in range(4)]
        a = np.clip(np.stack(chans, -1), 0, 1)
        c = n / 2.0
    else:
        c = PAD
    c = int(round(c))
    out = a[c - OY:c - OY + CH, c - OX:c - OX + CW]
    return out


def compose(pm, bg=BG):
    bgc = np.array(bg, np.float32) / 255.0
    rgb = pm[..., :3] + bgc * (1 - pm[..., 3:4])
    return Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB')


def cross(d, x, y, k, col=(80, 255, 120)):
    r = 4 * k
    d.line([(x - r, y), (x + r, y)], fill=col, width=1)
    d.line([(x, y - r), (x, y + r)], fill=col, width=1)


def mark(im, k):
    d = ImageDraw.Draw(im)
    cross(d, OX * k + k // 2, OY * k + k // 2, k)
    return im


def to_p(im, k):
    """Image RVB sans repère -> palette 254 couleurs + index 254 réservé à la croix (vert pur)."""
    q = im.quantize(colors=254, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    pal = (q.getpalette() or [])[:254 * 3]
    pal += [0, 0, 0] * (254 - len(pal) // 3) + [80, 255, 120, 0, 0, 0]
    q.putpalette(pal)
    cross(ImageDraw.Draw(q), OX * k + k // 2, OY * k + k // 2, k, col=254)
    return q


def save_gif(path, frames, fps, loop, k):
    """frames : images RVB sans repère (la croix est ajoutée ici, couleur réservée)."""
    dur = [int(round(1000.0 / fps))] * len(frames)
    if not loop:
        dur[-1] = 1000
    pal = [to_p(f, k) for f in frames]
    pal[0].save(path, save_all=True, append_images=pal[1:], duration=dur, loop=0, disposal=1)


def render(name, anim, out):
    pms = [frame(anim, i) for i in range(len(anim['cells']))]
    x1 = [compose(p) for p in pms]
    x3 = [compose(p).resize((CW * 3, CH * 3), Image.NEAREST) for p in pms]
    fps, loop = anim.get('fps', 8), anim.get('loop', True)
    save_gif(os.path.join(out, name + '_x1.gif'), x1, fps, loop, 1)
    save_gif(os.path.join(out, name + '_x3.gif'), x3, fps, loop, 3)
    x3 = [mark(im.copy(), 3) for im in x3]
    # bande ×3 avec repères : sol (y = ancre) et haut de la 1re image
    a0 = pms[0][..., 3]
    ys = np.nonzero((a0 > 0.5).any(1))[0]
    top = int(ys.min()) if len(ys) else 0
    strip = Image.new('RGB', (CW * 3 * len(x3), CH * 3), BG)
    for i, im in enumerate(x3):
        strip.paste(im, (i * CW * 3, 0))
    d = ImageDraw.Draw(strip)
    for y, col in ((OY * 3 + 3, (80, 255, 120)), (top * 3, (255, 200, 60))):
        for x in range(0, strip.width, 6):
            d.line([(x, y), (x + 2, y)], fill=col)
    for i, cid in enumerate(anim['cells']):
        d.text((i * CW * 3 + 4, 4), '%d %s %s' % (i, cid, anim['offsets'][i]), fill=(220, 220, 220))
    strip.save(os.path.join(out, name + '_strip.png'))
    # pelure d'oignon : moyenne des images (chaque image à 1/n, plus image 0 à 50 %)
    acc = np.zeros_like(pms[0])
    for p in pms:
        acc += p * 0.5
    acc = np.clip(acc, 0, 1)
    on = mark(compose(acc).resize((CW * 3, CH * 3), Image.NEAREST), 3)
    on.save(os.path.join(out, name + '_onion.png'))
    return pms


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=OUT)
    ap.add_argument('--only', default='')
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    data = json.load(open(ANIMS))
    anims = {k: v for k, v in data.items() if not k.startswith('_')}
    # variantes de repli (clé _alternatives) : rendues avec le préfixe alt_
    for k, v in data.get('_alternatives', {}).items():
        anims['alt_' + k] = v
    only = [s for s in args.only.split(',') if s]
    first = {}
    for name, anim in anims.items():
        if only and name not in only:
            continue
        pms = render(name, anim, args.out)
        first[name] = pms
        print(name, len(pms), 'images')
    if only:
        return
    # échelles : 1re image (ou dernière pour le K.O.) de chaque animation, côte à côte, ×2
    names = [n for n in first if not n.startswith('alt_')]
    sheet = Image.new('RGB', (CW * 2 * len(names), CH * 2 + 14), BG)
    d = ImageDraw.Draw(sheet)
    for i, n in enumerate(names):
        p = first[n][0]
        sheet.paste(mark(compose(p).resize((CW * 2, CH * 2), Image.NEAREST), 2), (i * CW * 2, 14))
        d.text((i * CW * 2 + 3, 1), n.replace('slayer_', ''), fill=(220, 220, 220))
    ys = OY * 2 + 14 - int(round(101 * 2))
    for x in range(0, sheet.width, 6):
        d.line([(x, ys), (x + 2, ys)], fill=(255, 200, 60))
        d.line([(x, OY * 2 + 15), (x + 2, OY * 2 + 15)], fill=(80, 255, 120))
    sheet.save(os.path.join(args.out, '_echelles.png'))
    # séquence de combat SE : raccords repos ↔ actions
    seq = []
    def add(n, reps=1):
        if n not in first:
            return
        a = anims[n]
        dur = int(round(1000.0 / a.get('fps', 8)))
        for _ in range(reps):
            for p in first[n]:
                seq.append((compose(p).resize((CW * 3, CH * 3), Image.NEAREST), dur))
    add('slayer_idle_se', 2); add('slayer_attack_se'); add('slayer_idle_se', 2)
    add('slayer_ult_se'); add('slayer_idle_se', 2); add('slayer_walk_se', 2); add('slayer_ko_se')
    if seq:
        seq[-1] = (seq[-1][0], 1500)
        ims = [to_p(im, 3) for im, _ in seq]
        ims[0].save(os.path.join(args.out, 'seq_combat_se.gif'), save_all=True, append_images=ims[1:],
                    duration=[t for _, t in seq], loop=0, disposal=1)


if __name__ == '__main__':
    main()
