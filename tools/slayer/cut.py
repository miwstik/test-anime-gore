#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Détourage des planches opaques du Shadow Slayer.

Lancer depuis tools/slayer/ :   python3 cut.py [--sheets 1,2,3] [--only s1_r4_g1_f3] [--preview DIR]

Sorties :
  ../../art/slayer/cells/s{p}_r{r}_g{g}_f{f}.png   RGBA, toutes de taille W×H (fenêtre fixe centrée
                                                    sur le centre géométrique de la case)
  ../../art/slayer/cells/index.json                {id: {sheet, x0, y0, w, h}} origine de la fenêtre
                                                    dans la planche (+ infos de débordement)
  DIR (défaut : scratchpad)                        planches de contrôle ×3, fond sombre et magenta

Méthode (résumé) :
  1. Grille : centres sous-pixel des traits séparateurs clairs (profils médians), par planche,
     rangée et groupe.
  2. Fond : par case, modèle polynomial lisse (degré 2) ajusté de façon robuste sur les pixels de
     fond ; traits/liseré modélisés par leur profil médian (constant le long du trait).
     Ombre portée : facteur d'assombrissement k du fond (pixel ≈ k·fond, même teinte), carte lisse
     S(x,y) → fond effectif b = S·fond. L'ombre peinte disparaît donc avec le fond.
  3. Personnage « plein » : pixels nettement différents du fond effectif et qui ne sont pas des
     effets lumineux ; fermeture + remplissage des trous (l'armure grise entourée de son contour
     noir reste opaque) ; les grandes zones de fond enfermées (entre bras et corps) sont rouvertes.
  4. Alpha partiel hors du plein : alpha minimal compatible (dé-mélange vers une couleur valide)
     pour la lueur rouge, les arcs, étincelles et poussières ; rampe sur la distance au fond pour
     l'anticrénelage du contour. Couleur dé-mélangée : F = (obs − (1−α)·b)/α.
  5. Nettoyage : miettes isolées supprimées.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(ROOT, 'art', 'slayer', 'planches')
OUT = os.path.join(ROOT, 'art', 'slayer', 'cells')
PREVIEW = '/tmp/claude-0/s/169558272547/scratchpad/slayer/cut'

DEBUG = None
W, H = 118, 120          # taille fixe des sorties (pas des cases ≈ 115.5 × 117 px)

# positions approximatives (GRILLE.md) des traits : centres
ROWS_Y = [(167, 284), (329, 446), (491, 608), (653, 770), (815, 932), (977, 1094)]
GROUPS_X = [(38, 499), (523, 988), (1011, 1476), (1500, 1961)]

# ---------------------------------------------------------------- grille

def peak_center(p, guess, rad=4):
    """Centre sous-pixel du trait clair le plus proche de guess dans le profil p."""
    lo, hi = int(round(guess)) - rad, int(round(guess)) + rad + 1
    seg = p[lo:hi]
    i = lo + int(np.argmax(seg))
    base = np.median(p[max(0, i - 9):i + 10])
    xs = np.arange(i - 2, i + 3)
    w = np.clip(p[xs] - min(base, p[xs].min()), 0, None)
    if w.sum() <= 0:
        return float(i), 0.0
    return float((xs * w).sum() / w.sum()), float(p[i] - base)


def find_grid(L):
    """Retourne vx[r][g] = 5 centres x des traits verticaux, hy[r][g] = (haut, bas)."""
    vx, hy = {}, {}
    for r, (yt, yb) in enumerate(ROWS_Y):
        for g, (xl, xr) in enumerate(GROUPS_X):
            p = np.median(L[yt + 6:yb - 5, :], axis=0)
            guesses = np.linspace(xl, xr, 5)
            cs = [peak_center(p, gx) for gx in guesses]
            ph = np.median(L[:, xl + 4:xr - 3], axis=1)
            hs = [peak_center(ph, gy) for gy in (yt, yb)]
            vx[(r, g)] = cs
            hy[(r, g)] = hs
    # repli : trait peu contrasté (cases vides sombres) → médiane des autres rangées/groupes
    for (r, g), cs in vx.items():
        fixed = []
        for i, (c, s) in enumerate(cs):
            if s < 12:
                alt = [vx[(rr, g)][i][0] for rr in range(6) if vx[(rr, g)][i][1] >= 12]
                c = float(np.median(alt)) if alt else c
            fixed.append(c)
        vx[(r, g)] = fixed
    for (r, g), hs in hy.items():
        fixed = []
        for i, (c, s) in enumerate(hs):
            if s < 12:
                alt = [hy[(r, gg)][i][0] for gg in range(4) if hy[(r, gg)][i][1] >= 12]
                c = float(np.median(alt)) if alt else c
            fixed.append(c)
        hy[(r, g)] = fixed
    return vx, hy

# ---------------------------------------------------------------- fond

def fit_poly_bg(img, mask):
    """Ajuste un polynôme de degré 2 par canal sur les pixels mask (robuste, 3 passes)."""
    h, w, _ = img.shape
    yy, xx = np.mgrid[0:h, 0:w]
    xn, yn = (xx - w / 2) / w, (yy - h / 2) / h
    A_all = np.stack([np.ones_like(xn), xn, yn, xn * xn, yn * yn, xn * yn], -1).reshape(-1, 6)
    m = mask.reshape(-1).copy()
    pix = img.reshape(-1, 3)
    coef = None
    for _ in range(3):
        if m.sum() < 50:
            break
        coef, *_ = np.linalg.lstsq(A_all[m], pix[m], rcond=None)
        res = np.abs(pix - A_all @ coef).max(-1)
        m = m & (res < max(6.0, 2.5 * np.median(res[m])))
    if coef is None:
        med = np.median(pix[mask.reshape(-1)] if mask.any() else pix, axis=0)
        return np.broadcast_to(med, img.shape).astype(np.float32)
    return (A_all @ coef).reshape(h, w, 3).astype(np.float32)


def shadow_fit(obs, b):
    """Facteur k tel que obs ≈ k·b (même teinte) et résidu de cette approximation."""
    k = (obs * b).sum(-1) / np.maximum((b * b).sum(-1), 1.0)
    res = np.sqrt(((obs - k[..., None] * b) ** 2).sum(-1))
    return k, res

# ---------------------------------------------------------------- détourage d'une case

def cut_cell(sheet, wx0, wy0, own, inner):
    """sheet : float32 HxWx3. Fenêtre (wx0, wy0, W, H).
    own   = (xa, xb, ya, yb) bornes (coordonnées fenêtre) de la case : centres des traits.
    inner = (xa, xb, ya, yb) intérieur de la case (hors trait et liseré).
    Retourne (rgba uint8, infos)."""
    obs = sheet[wy0:wy0 + H, wx0:wx0 + W].astype(np.float32)
    xa, xb, ya, yb = inner
    ox0, ox1, oy0, oy1 = own

    # --- 1. fond intérieur : polynôme sur les pixels proches de la couleur dominante
    inn = obs[ya:yb, xa:xb]
    med = np.median(inn.reshape(-1, 3), axis=0)
    cand = np.abs(inn - med).max(-1) < 10
    bg_in = fit_poly_bg(inn, cand)
    # variations locales du fond (zones un peu plus claires autour de l'ombre…) : moyenne locale
    # normalisée des pixels proches du modèle polynomial, repli sur le polynôme loin de tout fond
    near = np.abs(inn - bg_in).max(-1) < 12
    near = ndi.binary_erosion(near, iterations=1)
    wN = ndi.gaussian_filter(near.astype(np.float32), 5.0)
    loc = np.stack([ndi.gaussian_filter(np.where(near, inn[..., c], 0).astype(np.float32), 5.0)
                    for c in range(3)], -1) / np.maximum(wN, 1e-4)[..., None]
    t = np.clip((wN - 0.05) / 0.25, 0, 1)[..., None]
    bg_in = t * loc + (1 - t) * bg_in
    B = np.empty_like(obs)
    # traits et liseré : profil médian le long du trait (colonne pour les verticaux, ligne pour
    # les horizontaux), estimé sur la seule case
    colmed = np.median(obs[ya:yb, :], axis=0)                    # (W,3)
    rowmed = np.median(obs[:, xa:xb], axis=1)                    # (H,3)
    B[:] = colmed[None, :, :]
    B[:ya] = rowmed[:ya, None, :]
    B[yb:] = rowmed[yb:, None, :]
    B[ya:yb, xa:xb] = bg_in

    # --- 2. ombre : carte lisse du facteur d'assombrissement
    k, kres = shadow_fit(obs, B)
    # l'ombre au sol n'existe que dans le bas de la silhouette : au-dessus, un pixel « fond
    # assombri » est un morceau du personnage (capuche gris-bleu sombre, ombrages de l'armure)
    strong = ((kres > 12) | (k < 0.35)) & (np.abs(obs - B).max(-1) > 25)
    sl, sn = ndi.label(strong, structure=np.ones((3, 3)))
    zone = np.zeros((H, W), bool)
    if sn:
        ss = ndi.sum(strong, sl, range(1, sn + 1))
        big = np.isin(sl, 1 + np.where(ss >= max(20, 0.05 * ss.max()))[0])
        rows = np.where(big.any(1))[0]
        if len(rows):
            ytop, ybot = rows.min(), rows.max()
            zone[int(ytop + 0.55 * (ybot - ytop)):, :] = True
        else:
            zone[:] = True
    else:
        zone[:] = True
    bglike = (kres < 7.0) & (k >= 0.94) & (k < 1.06)
    # ombre peinte ≈ 0.6–0.94 × fond avec la même teinte bleutée (la cape, gris neutre, a un résidu
    # plus fort)
    shadowlike = bglike | ((kres < 5.5) & (k > 0.58) & (k < 0.94) & zone)
    wgt = ndi.gaussian_filter(shadowlike.astype(np.float32), 2.0)
    num = ndi.gaussian_filter(np.where(shadowlike, k, 0).astype(np.float32), 2.0)
    S = (num + 0.02) / (wgt + 0.02)                              # → 1 loin de toute info
    # sur un pixel « ombre/fond » on prend la valeur exacte
    S = np.where(shadowlike, k, S)
    S = np.clip(S, 0.42, 1.06)
    b = B * S[..., None]

    d = obs - b
    dist = np.sqrt((d ** 2).sum(-1))

    # alpha minimal : plus petit alpha tel que F = (obs-(1-a)b)/a reste dans [0,255]
    up = np.where(d > 0, d / np.maximum(255.0 - b, 1.0), 0)
    dn = np.where(d < 0, -d / np.maximum(b, 1.0), 0)
    amin = np.maximum(up, dn).max(-1)

    # --- 3. effets lumineux (lueur rouge, arcs, étincelles, poussière claire)
    R, G, Bc = obs[..., 0], obs[..., 1], obs[..., 2]
    lum_b = b.mean(-1)
    red = (R - b[..., 0] > 16) & (R - Bc > -4) & (
        ((R - G > 7) & (obs.mean(-1) > lum_b + 4)) |
        # lueur sur fond, un peu assombrie (traînées) : le vert reste proche du fond, contrairement
        # à la doublure rouge sombre de la cape
        ((R - G > 12) & (G > 0.6 * b[..., 1])))
    kb, kbres = shadow_fit(obs, B)
    lum = obs.mean(-1)
    dusty = (kb > 1.08) & (kbres < 10) & (dist > 14)            # fond éclairci : poussière
    hot = (lum > 165) & (d.min(-1) > 30)                         # étincelles, cœur blanc
    warm = (R - Bc > 45) & (R - b[..., 0] > 40) & (G - b[..., 1] > 15)   # étincelles jaunes
    bright = dusty | hot | warm
    effect = red | bright

    # --- 4. silhouette pleine
    seed = (dist > 22) & ~effect & ~shadowlike
    # (pas d'ouverture : le contour noir fait souvent 1 px de large)
    lab, n = ndi.label(seed, structure=np.ones((3, 3)))
    if n:
        sizes = ndi.sum(seed, lab, range(1, n + 1))
        seed = np.isin(lab, 1 + np.where(sizes >= 12)[0])
    closed = ndi.binary_closing(seed, structure=np.ones((3, 3)), iterations=1, border_value=0)
    closed |= seed
    filled = ndi.binary_fill_holes(closed)
    # trous de fond réels : composantes « fond/ombre » enfermées, assez grandes
    holeish = filled & ~closed
    hl, hn = ndi.label(holeish)
    if hn:
        hidx = np.arange(1, hn + 1)
        hs = ndi.sum(holeish, hl, hidx)
        hbg = ndi.mean((bglike & ~effect).astype(np.float32), hl, hidx)
        hdark = ndi.mean((shadowlike & ~bglike).astype(np.float32), hl, hidx)
        # fond clair enfermé : dès 6 px. Une zone enfermée « fond assombri » ressemble trop à un pli
        # de cape ou à une semelle gris-bleu : on la garde (l'ombre au sol n'est jamais enfermée).
        # Lueur enfermée sur fond clair (arc + corps) : rouverte si grande.
        # Zone enfermée de pixels « ni fond ni effet » (gris neutre proche du fond = armure) : gardée.
        hlight = ndi.mean((bglike | effect).astype(np.float32), hl, hidx)
        # Grande zone enfermée presque entièrement « ombre » (teinte du fond assombri, bas de la
        # silhouette) : ombre au sol encerclée par la poussière ou les jambes → rouverte.
        groundish = (shadowlike | ((kres < 9.0) & (k > 0.58) & (k < 1.12))) & ~effect & zone
        hshadow = ndi.mean(groundish.astype(np.float32), hl, hidx)
        holes = np.isin(hl, hidx[((hbg > 0.6) & (hs >= 6)) |
                                 ((hs >= 30) & (hdark < 0.3) & (hlight > 0.6)) |
                                 ((hs >= 40) & (hshadow > 0.7))])
    else:
        holes = np.zeros_like(holeish)
    core = filled & ~holes
    # les effets dans la silhouette (lueur sur le corps) sont opaques : déjà dans filled

    # --- 5. alpha
    alpha = np.zeros((H, W), np.float32)
    alpha[core] = 1.0
    ring = ndi.binary_dilation(core, structure=np.ones((3, 3))) & ~core
    ramp = np.clip((dist - 5.0) / 22.0, 0, 1)
    a_ring = np.maximum(amin * (2.0 - amin), ramp)
    # contour noir anticrénelé sur le fond : pixel = fond assombri → alpha = 1−k, couleur ≈ noir
    # (sinon le pixel gris-bleu resterait opaque et ferait un liseré bleuté sur fond sombre)
    darkmix = (kres < 9.0) & (k < 0.97) & ~effect
    a_ring = np.where(darkmix | (shadowlike & ~effect), np.clip(1.0 - k, 0, 1) * (k < 0.97), a_ring)
    outside = ~core
    a_eff = amin * (2.0 - amin)          # renforce l'opacité (reste ≥ alpha minimal : F valide)
    a_out = np.where(effect, a_eff, 0.0)
    # débris sombres détachés (lambeaux, gouttes) déjà dans seed→core ; le reste : rampe faible
    a_out = np.maximum(a_out, np.where(~shadowlike & ~effect & (dist > 10), a_eff, 0))
    alpha[outside] = a_out[outside]
    # suroscillation de compression le long du contour : fond à peine éclairci → transparent
    ringing = (kres < 8.0) & (k >= 0.97) & (dist < 22) & ~red
    a_ring = np.where(ringing, 0.0, a_ring)
    alpha[ring & ringing] = 0
    alpha[ring] = np.maximum(alpha[ring], a_ring[ring])
    # bord intérieur du plein : pixels mélangés contour noir + fond (teinte du fond assombrie)
    edge = core & ~ndi.binary_erosion(core, structure=np.ones((3, 3)), border_value=1)
    emix = edge & (kres < 6.0) & (k > 0.3) & (k < 0.97) & ~effect
    alpha[emix] = np.clip(1.0 - k[emix], 0, 1) / 0.95 + 0.05
    # pixels de fond ajoutés au plein par la fermeture morphologique (creux d'un px du contour)
    alpha[edge & ~seed & ringing] = 0
    # plancher de bruit (compression webp)
    soft = alpha < 1.0
    alpha[soft] = np.clip((alpha[soft] - 0.05) / 0.95, 0, 1)

    # hors de la case (au-delà du centre des traits) : rien
    own_m = np.zeros((H, W), bool)
    own_m[oy0:oy1, ox0:ox1] = True
    alpha[~own_m] = 0

    # --- 6. nettoyage des miettes
    vis = alpha > 0.02
    lab, n = ndi.label(vis, structure=np.ones((3, 3)))
    if n:
        idx = np.arange(1, n + 1)
        asum = ndi.sum(alpha, lab, idx)
        amax = ndi.maximum(alpha, lab, idx)
        hascore = ndi.maximum(core.astype(np.uint8), lab, idx) > 0
        csize = ndi.sum(core, lab, idx)
        keep = (hascore & (csize >= 25)) | ((~hascore | (csize < 25)) & (asum >= 3.0) & (amax >= 0.3))
        alpha[~np.isin(lab, idx[keep])] = 0

    # --- 7. dé-mélange des couleurs
    a3 = np.maximum(alpha, 1e-3)[..., None]
    F = (obs - (1.0 - a3) * b) / a3
    F = np.where(alpha[..., None] >= 0.999, obs, F)
    F = np.clip(F, 0, 255)
    rgba = np.zeros((H, W, 4), np.uint8)
    rgba[..., :3] = np.round(F).astype(np.uint8)
    rgba[..., 3] = np.round(alpha * 255).astype(np.uint8)
    rgba[rgba[..., 3] == 0, :3] = 0

    # --- débordement : contenu touchant les traits de la case
    over = []
    band = 3
    A = alpha > 0.35
    if A[oy0:oy1, ox0:ox0 + band].sum() > 2: over.append('gauche')
    if A[oy0:oy1, ox1 - band:ox1].sum() > 2: over.append('droite')
    if A[oy0:oy0 + band, ox0:ox1].sum() > 2: over.append('haut')
    if A[oy1 - band:oy1, ox0:ox1].sum() > 2: over.append('bas')
    info = {'overflow': over, 'opaque_px': int((alpha > 0.5).sum()), 'alpha_sum': float(alpha.sum())}
    if DEBUG is not None:
        DEBUG.update(seed=seed, effect=effect, shadow=shadowlike, zone=zone, core=core, holes=holes,
                     dist=dist, k=k, kres=kres, closed=closed)
    return rgba, info

# ---------------------------------------------------------------- planches de contrôle

def preview(sheet_rgb, cells, path_base):
    h, w, _ = sheet_rgb.shape
    for name, col in (('sombre', (0x1e, 0x18, 0x28)), ('magenta', (255, 0, 255)), ('clair', (235, 235, 225))):
        canvas = np.zeros((h, w, 3), np.float32)
        canvas[:] = col
        for (x0, y0, rgba) in cells:
            a = rgba[..., 3:4].astype(np.float32) / 255
            reg = canvas[y0:y0 + H, x0:x0 + W]
            reg[:] = rgba[..., :3] * a + reg * (1 - a)
        im = Image.fromarray(np.round(canvas).astype(np.uint8))
        im = im.resize((w * 3, h * 3), Image.NEAREST)
        im.save(f'{path_base}_{name}.png')

# ---------------------------------------------------------------- main

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheets', default='1,2,3')
    ap.add_argument('--only', default='')
    ap.add_argument('--preview', default=PREVIEW)
    ap.add_argument('--no-preview', action='store_true')
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    idx_path = os.path.join(OUT, 'index.json')
    index = json.load(open(idx_path)) if os.path.exists(idx_path) else {}
    empties, flagged = [], []
    for s in [int(v) for v in args.sheets.split(',')]:
        sheet = np.asarray(Image.open(os.path.join(SRC, f'sheet{s}.webp')).convert('RGB')).astype(np.float32)
        L = sheet.mean(-1)
        vx, hy = find_grid(L)
        cells = []
        for r in range(6):
            for g in range(4):
                xs = vx[(r, g)]
                yt, yb = hy[(r, g)]
                for f in range(4):
                    cid = f's{s}_r{r + 1}_g{g + 1}_f{f + 1}'
                    if args.only and cid not in args.only.split(','):
                        continue
                    xl, xr = xs[f], xs[f + 1]
                    cx, cy = (xl + xr) / 2, (yt + yb) / 2
                    x0, y0 = int(round(cx - W / 2)), int(round(cy - H / 2))
                    own = (int(np.ceil(xl - x0)), int(np.floor(xr - x0)) + 1,
                           int(np.ceil(yt - y0)), int(np.floor(yb - y0)) + 1)
                    inner = (int(np.ceil(xl + 3 - x0)), int(np.floor(xr - 3 - x0)) + 1,
                             int(np.ceil(yt + 3 - y0)), int(np.floor(yb - 3 - y0)) + 1)
                    rgba, info = cut_cell(sheet, x0, y0, own, inner)
                    if info['opaque_px'] < 150:
                        empties.append(cid)
                        p = os.path.join(OUT, cid + '.png')
                        if os.path.exists(p): os.remove(p)
                        index.pop(cid, None)
                        continue
                    Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, cid + '.png'), optimize=True)
                    index[cid] = {'sheet': f'sheet{s}.webp', 'x0': x0, 'y0': y0, 'w': W, 'h': H,
                                  'cell': [round(xl, 2), round(yt, 2), round(xr, 2), round(yb, 2)]}
                    if info['overflow']:
                        index[cid]['overflow'] = info['overflow']
                        flagged.append((cid, info['overflow']))
                    cells.append((x0, y0, rgba))
        if not args.no_preview and not args.only:
            os.makedirs(args.preview, exist_ok=True)
            preview(sheet, cells, os.path.join(args.preview, f'sheet{s}'))
    index = dict(sorted(index.items()))
    with open(idx_path, 'w') as fh:
        json.dump({'_doc': ('Origine (x0,y0) dans la planche de chaque fenêtre w×h ; cell = centres des '
                            'traits séparateurs [gauche, haut, droite, bas] en coordonnées planche ; '
                            'overflow = côtés où le contenu touche le trait.'), **{k: v for k, v in index.items() if k != '_doc'}},
                  fh, indent=1, ensure_ascii=False)
    print('cases vides :', ' '.join(empties))
    print('débordements :')
    for cid, o in flagged:
        print('  ', cid, o)


if __name__ == '__main__':
    main()
