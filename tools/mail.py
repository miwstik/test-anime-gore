# Ajoute la cotte de mailles sous le manteau sur la planche de repos (absente de la planche Gemini).
# La texture est reprise de la marche de la même direction, alignée sur le torse, et posée
# seulement sur le tissu sombre du repos (les sangles, le contour et l'épée sont conservés).
# Produit art/asher/planches/idle_corrige.webp, utilisé par build.py. Lancer depuis tools/.
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from cut import load, clean, figure, SRC

P = 400
XS = (48, 536, 1032, 1528)          # cases de la planche (S, E, O, N pour le repos)
lum = lambda c: c[..., :3].mean(-1)


def window(x0):
    x0 += P
    return x0 - 320, 560, x0 + 423 + 320, 1435, (x0 - 33, x0 + 423 + 33)


def bbox(c):
    ys, xs = np.where(c[..., 3] > 128)
    return ys.min(), ys.max(), xs.min(), xs.max()


def red(c, it):  # zones de l'épée (runes et halo rouges)
    rgb = c[..., :3]
    m = (rgb.max(-1) - rgb.min(-1) > 90) & (rgb[..., 0] > 140)
    return ndi.binary_dilation(m, iterations=it)


def patch(I, walks):
    I = I.astype(float)
    y0, y1, x0, x1 = bbox(I); H = y1 - y0
    ta, tb = y0 + int(H * 0.22), y0 + int(H * 0.62)
    best = None
    for k, Wk in enumerate(walks):  # meilleur alignement du torse (corrélation des luminances)
        Wk = Wk.astype(float); wy0 = bbox(Wk)[0]
        for dy in range(-30, 31, 4):
            for dx in range(-40, 41, 4):
                sh = np.roll(np.roll(Wk, dy + (y0 - wy0), 0), dx, 1)
                m = (I[ta:tb, :, 3] > 200) & (sh[ta:tb, :, 3] > 200)
                if m.sum() < 1000: continue
                sc = np.corrcoef(lum(I[ta:tb])[m], lum(sh[ta:tb])[m])[0, 1]
                if best is None or sc > best[0]: best = (sc, k, dy + (y0 - wy0), dx)
    _, k, dy, dx = best
    Wk = np.roll(np.roll(walks[k].astype(float), dy, 0), dx, 1)
    rgb = Wk[..., :3]; L = lum(Wk); sat = rgb.max(-1) - rgb.min(-1)
    tex = np.sqrt(np.maximum(ndi.uniform_filter(L * L, 5) - ndi.uniform_filter(L, 5) ** 2, 0))
    mail = (sat < 40) & (L > 55) & (L < 185) & (tex > 14) & (Wk[..., 3] > 200) & ~red(Wk, 14)
    mail = ndi.binary_opening(ndi.binary_closing(mail, iterations=3), iterations=2)
    mail[:ta] = False; mail[y0 + int(H * 0.75):] = False
    lab, n = ndi.label(mail); sz = ndi.sum(mail, lab, range(1, n + 1))
    mail = np.isin(lab, 1 + np.where(sz > 800)[0])           # grandes zones seulement
    Il = lum(I)
    dark = (Il < 62) & (Il > 14) & (I[..., 3] > 200) & ~red(I, 10)
    Mf = ndi.gaussian_filter((mail & dark).astype(float), 0.8)[..., None]
    out = I.copy(); out[..., :3] = I[..., :3] * (1 - Mf) + rgb * Mf
    return out


if __name__ == '__main__':
    sheet = np.pad(clean(load('idle.webp')), ((0, 0), (P, P), (0, 0))).astype(float)
    for i, d in ((0, 's'), (1, 'e'), (2, 'w')):   # le dos (nord) ne montre pas la cotte
        a = np.pad(clean(load(f'walk_{d}.webp')), ((0, 0), (P, P), (0, 0)))
        walks = [figure(a, *window(x)[:4], own=window(x)[4]) for x in XS]
        wx0, wy0, wx1, wy1, own = window(XS[i])
        fig = figure(sheet.astype(np.int16), wx0, wy0, wx1, wy1, own=own)
        new = patch(fig, walks)
        # on ne réécrit que les pixels de la silhouette (alpha inchangé)
        m = fig[..., 3] > 0
        reg = sheet[wy0:wy1, wx0:wx1]; reg[m, :3] = new[m, :3]
    out = np.clip(sheet[:, P:-P], 0, 255).astype(np.uint8)
    Image.fromarray(out, 'RGBA').save(SRC + 'idle_corrige.webp', lossless=True, method=6)
    print('ok')
