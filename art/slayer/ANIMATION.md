# Animations du Shadow Slayer : vérification et préparation

Données : `anims.json`. Aperçus : `python3 tools/slayer/anim_check.py` (GIF ×1 et ×3, bande, pelure
d'oignon, `_echelles.png`, `seq_combat_se.gif`, dans le scratchpad par défaut, ou `--out DIR`).
`hurt` est écartée (décision du développeur) : non traitée.

## Convention de `anims.json`

- Image i = case `cells[i]` (118×120, `cells/`) translatée de `offsets[i] = [dx, dy]` (px de case, avant échelle).
- `ax, ay` = ancre au sol dans ce repère translaté, avant échelle. `ay` = **dernière rangée de pixels des
  pieds** (comme les sprites existants, où `ay` vaut hauteur − 1). `ax` = milieu des pieds.
- `mirror: true` = miroir horizontal après translation, autour de la verticale x = ax (l'ancre ne bouge pas).
- `scale` = facteur autour de l'ancre, 1.0 = repos de la rangée 1. Le jeu calcule une seule échelle par
  héros (`size / sprH(idle)`) : il faut donc **appliquer `scale` à l'export de l'atlas** (rééchantillonnage
  LANCZOS des images d'attaque, d'ultime, de K.O. et de ruée), sinon le perso change de taille en combat.
- Les clés qui commencent par `_` ne sont pas des animations : `_doc`, et `_alternatives` (variantes de
  repli, même format, rendues `alt_*` par le script).

## Tableau

| animation | images (ordre) | fps | boucle | scale | ancre (ax, ay) | verdict |
|---|---|---|---|---|---|---|
| idle_se | s1_r1_g2 f1 f2 f3 f4 | 4 | oui | 1.00 | 61, 113 | **ok** |
| idle_sw | s1_r1_g1 f1 f2 | 3 | oui | 1.00 | 67, 113 | **ok** (léger frémissement) |
| idle_nw | s1_r1_g3 f1 f2 (f2 décalée +2 px) | 2 | oui | 1.00 | 59, 110 | **limite** (la lame change de longueur) |
| idle_ne | = idle_nw en miroir | 2 | oui | 1.00 | 59, 110 | **limite** (idem + épée en main gauche) |
| walk_sw | s1_r2_g1_f1, s1_r2_g1_f2, s1_r2_g1_f1, s1_r1_g1_f1 | 8 | oui | 1.00 | 64, 113 | **limite** (seulement 2 vraies images de marche SW) |
| walk_se | s1_r2_g2_f1, s1_r2_g1_f4, s1_r2_g2_f3, s1_r2_g1_f3 | 8 | oui | 1.00 | 61, 113 | **ok** (cycle recomposé, voir plus bas) |
| walk_nw | s1_r2_g3 f1 f2 f3 f4 | 8 | oui | 1.00 | 57, 112 | **ok** |
| walk_ne | = walk_nw en miroir | 8 | oui | 1.00 | 57, 112 | **ok** (épée en main gauche, peu visible) |
| attack_se | s1_r5_g2 f1 f2 f3 f4 | 8 | non | 1.10 | 61, 111 | **ok** |
| ult_se | s2_r5_g4 f2 f3 f4 | 6 | non | 1.10 | 61, 111 | **ok** |
| ko_se | s1_r6_g1_f3, s1_r6_g2 f2 f3 f4 | 8 | non (reste sur la dernière) | 1.06 | 54, 112 | **ok** (sans épée) |
| dash_se | s1_r5_g1 f2 f3 f4 | 12 | oui | 1.10 | 61, 108 | **limite** (pose quasi figée : bien pour une ruée de 0,2 s, pas pour une course) |

## Échelle

Mesures sur le personnage sans la lame (haut de la capuche → bas des pieds) :

| source | hauteur | rapport au repos r1 (101 px) |
|---|---|---|
| repos/marche r1-r2 (SW, SE) | 101-102 px | 1.00 |
| repos de dos NW (r1, r2) | 97 px | 0.96 |
| s1_r5_g1_f1 / s2_r5_g1_f1 (repos recopié, rangée 5) | 92 px | 0.91 |
| s1_r5_g4_f4 (repos SE recopié, rangée 5, même pose que s1_r1_g2_f1) | 91 px | 0.90 |
| s1_r6_g1_f1 / s1_r6_g2_f1 (repos recopié, rangée 6) | 95 px | 0.94 |

- La corrélation automatique à plusieurs échelles n'est pas fiable ici (dessins régénérés, poses un peu
  différentes : les résultats allaient de 0,84 à 1,05 selon le masque). J'ai donc tranché à l'œil, par
  superposition à plusieurs échelles. Le meilleur témoin est le **repos SE recopié en rangée 5**
  (s1_r5_g4_f4 et s2_r5_g4_f4, qui est aussi la dernière image de l'ultime) : à ×0,90 sa silhouette
  (largeur des épaules, jambes) recouvre celle de s1_r1_g2_f1. **Rangée 5 (attaque, ruée) et planche 2
  rangée 5 (ultime) : scale 1.10.** **Rangée 6 (K.O.) : scale 1.06.**
- Nuance : la capuche a presque la même largeur en px dans toutes les rangées (14-20 px). La tête des
  rangées 5-6 sera donc ≈ 5 % plus grosse après mise à l'échelle. Ça se voit à peine ; la taille globale
  compte davantage.
- NW contre SE/SW : la capuche a exactement la même largeur (15/17/19/20 px aux mêmes profondeurs) ; les
  4 px de hauteur en moins viennent de la posture de dos (épaules rentrées, pieds plus hauts dans la case),
  pas de l'échelle → **scale 1.0 pour toutes les directions**. Après calage au sol, la tête en NW est
  2-4 px plus basse qu'en SE : c'est normal.

## Alignement (méthode)

- Recalage entier par corrélation (luminance prémultipliée + alpha) sur le haut du corps (45 % supérieurs
  de la silhouette), recherche ±8 px, puis contrôle des pieds (segments de colonnes au ras du sol) et de
  la ligne de sol image par image.
- **Repos** : les images sont déjà calées au pixel près dans leurs cases. Seule exception : idle_nw f2,
  décalée de +2 px (tête et pieds recalés ensemble). Pour idle_se f4, la corrélation proposait +1 px, mais
  ce décalage faisait glisser les pieds ; je l'ai annulé, car la tête ne bouge que de 0,3 px (bruit).
- **Marche** : horizontalement, recalage sur la tête et le torse. Verticalement, le pied le plus bas est
  posé sur la ligne de sol commune. On obtient un balancement naturel : tête plus basse sur les poses
  jambes écartées (contact), plus haute sur les poses de passage. walk_nw : décalages vers le bas de
  3/3/0/2 px ; walk_sw : +3 sur f1 ; walk_se : +2 sur les poses écartées.
- **Attaque / ultime / ruée** : les cases d'une même rangée sont cadrées pareil sur la planche (repos SE
  recopié aux mêmes pieds), donc le déplacement dans la case fait partie de l'animation : décalages nuls.
  Je n'ai vu aucun saut aberrant. Le torse reste à ±3 px, seule la tête avance ou recule avec
  l'inclinaison. Sol de la rangée 5 : y = 111. Ancre x = 61 : sur s2_r5_g4_f4 (repos SE dans l'ultime),
  elle tombe au même point des pieds que l'ancre du repos SE (vérifié par superposition).
- **K.O.** : les poses au sol flottaient de 1 à 3 px au-dessus de la ligne de sol de la rangée 6 (112).
  Elles sont reposées avec des décalages vers le bas de 0/1/2/3 px (f3 encore un peu en l'air, en pleine
  chute). Ancre x = 54 : le corps allongé final est centré sur la position de l'unité, et le recul de la
  1re image reste modéré (≈ 10 px vers la gauche par rapport au repos).

## Notes par animation

- **idle_se (ok)** : les 4 images ne diffèrent que par le bruit de texture. À 4 fps (comme le repos
  d'Asher), ça donne un frémissement discret, sans saut. Sert aussi de repos de combat.
- **idle_sw (ok)** : 2 images ; entre elles, la lame bouge de 2 px et la pointe du pied gauche de 3 px
  (dessin). À 3 fps, c'est un frémissement acceptable. Un ping-pong ne change rien avec 2 images.
- **idle_nw / idle_ne (limite)** : la lame lumineuse est nettement plus courte en f2 (≈ 15 px, cachée
  par la jambe). À 2 fps, ça se lit comme une pulsation de la lueur ; plus vite, ça clignote. Repli :
  `_alternatives.slayer_idle_nw` = f1 seule (repos figé, propre). Le miroir NE met l'épée en main gauche
  (lame en bas à droite).
- **walk_sw (limite)** : il n'existe que 2 vraies images de marche SW (catalogue). Seules, elles donnent
  un va-et-vient saccadé (`_alternatives.slayer_walk_sw`, 5 fps). Retenu : cycle de 4 images
  f1 → f2 (grand pas) → f1 → **repos SW s1_r1_g1_f1** (pieds écartés, décalé de −4 px). Le haut du corps
  du repos coïncide avec celui de la marche (même écart de corrélation qu'entre deux images de marche), et
  il fournit la 2e pose écartée qui manquait. Les jambes ne s'alternent pas vraiment (c'est toujours la
  même jambe devant), mais à la taille du jeu on lit une marche. Ne pas utiliser le miroir de walk_se
  (épée en main gauche).
- **walk_se (ok, recomposé)** : dans le groupe retenu au départ (s1_r2_g2 f1-f4), les pieds ne bougent
  que de ≈ 2 px d'une image à l'autre : en déplacement, le perso glisserait. Les cases s1_r2_g1_f3/f4
  (SE, « marche ») ont exactement le même haut du corps (écart de corrélation 0,014-0,021, comme à
  l'intérieur du groupe) mais les jambes en grand pas. En les intercalant (serré → écarté → serré →
  écarté), on obtient un vrai mouvement de jambes. L'original reste en repli :
  `_alternatives.slayer_walk_se`.
- **walk_nw / walk_ne (ok)** : vrai cycle à 4 temps (jambes alternées), tête stable à ±0,3 px en x.
- **attack_se (ok)** : fente en l'air (pieds à 6 px du sol) → frappe au sol + étincelles → étincelles →
  fin du coup + poussière. Pas d'anticipation : on part du repos directement dans la fente (le jeu fait
  courir le héros jusqu'à la cible avant, ce qui masque le manque). À 8 fps, l'animation dure 500 ms ;
  combat.js applique le coup à 45 % de la durée (225 ms), donc sur l'image 2 (frappe au sol) : bon
  timing. La poussière de f4 déborde sous la ligne de sol : normal.
- **ult_se (ok)** : épée au-dessus de la tête → lame horizontale → garde basse, l'anneau rouge est
  présent sur les 3 images. La dernière image retombe sur le repos SE, à la bonne taille et au bon
  endroit (vérifié par superposition) : le raccord avec le repos est propre. 6 fps → 500 ms, coup à
  225 ms sur l'image 2. Les bords de l'anneau sont estompés par le détourage ; à gauche de f2, le bord
  est un peu plat mais à peine visible.
- **ko_se (ok)** : recul (s1_r6_g1_f3, design un peu simplifié, sans épée) → assis → presque allongé →
  au sol. Chute vers la gauche, bien progressive (tête 55 → 51 → 43 px dans la fenêtre). L'épée est
  absente partout (connu). À 8 fps, l'animation reste ensuite sur la dernière image.
- **dash_se (limite, facultatif)** : les 3 images sont presque identiques (seules les traînées et un
  rebond de 2 px sur f2 varient). Pour la ruée d'exploration (0,2 s), ça suffit à 12 fps. Comme course
  en boucle, le perso glisserait. Sol propre à la ruée (y = 108, pieds en appui) : ≈ 3 px plus haut que
  la rangée 5, sans conséquence pour un effet aussi bref.

## Problèmes restants

1. Repos NW/NE : la longueur de la lame change entre les 2 images (pulsation) ; sinon, image figée.
2. Marche SW : seulement 2 vraies images ; le cycle à 4 images réutilise le repos SW.
3. Marche SE recomposée à partir de deux groupes : à valider à l'œil dans le jeu (aperçus
   `slayer_walk_se_x1.gif` contre `alt_slayer_walk_se_x1.gif`).
4. Échelles 1.10 / 1.06 à appliquer à l'export de l'atlas. Les têtes des rangées 5-6 restent ≈ 5 % plus
   grosses.
5. NE n'existe qu'en miroir (épée en main gauche). K.O. sans épée. Ruée quasi figée.
6. Les GIF de animations jouées une fois (loop=false) bouclent quand même, avec une pause d'1 s sur la
   dernière image.
