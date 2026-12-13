# Catalogue des cases — Shadow Slayer

Planches : `planches/sheet1.webp`, `sheet2.webp`, `sheet3.webp` — géométrie dans `GRILLE.md`.

## Conventions

- **Direction** = où le personnage regarde réellement à l'écran : S (de face), SW/SE (de face, tourné vers la gauche/droite), W/E (profil), NW/NE (de dos, tourné vers la gauche/droite), N (de dos). Les étiquettes SW/SE/NW/NE imprimées sur les planches sont souvent fausses.
- **Épée** : main du personnage (D = droite, G = gauche) et côté de l'écran où se trouve la lame. Référence : sur les vues de face le héros tient l'épée de la main droite (lame côté écran gauche) ; toute main gauche est une inversion.
- **Échelle** : rangées 1-2 ≈ 101 px du haut de la capuche aux pieds ; rangées 3-6 ≈ 89-96 px (≈ 5-10 % plus petit) — même pose comparée en r1…r6 (`s1_r*_g1_f1`). À compenser à l'intégration si l'on mélange repos/marche (r1-r2) et combat (r4-r6).
- **Doublons** : différence calculée par programme (écart absolu moyen RVB 0-255 sur les pixels du personnage, recalage ±3 px). **Aucune case n'est identique au pixel près** (0 paire, écart brut minimal 2,5) : les planches 2-3 ont été régénérées, donc les copies portent un bruit de ré-encodage. Seuils retenus : écart ≤ 13 = **copie** (même dessin) ; 13-28 au même endroit = **variante retouchée** (même base, effet/épée modifiés) ; au-delà = dessin différent. Pour comparaison, deux images successives du repos s1_r1_g2 ont un écart de 8-10 (le repos est quasi figé), et deux images réellement différentes ≥ 15-20.
- Référence des doublons : planche 1 quand elle existe ; sinon la première planche où le dessin apparaît.

## Planche 1

### s1 rangée 1 — titre imprimé : IDLE (COMBAT READY) — groupes étiquetés SW / SE / NW / NE

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s1_r1_g1_f1 | SW | repos garde basse, lame pointée vers le bas-gauche | main D (côté éloigné), écran G | corps décalé à droite dans la case (lame à gauche) ; échelle « grande » des rangées 1-2 (≈101 px) | — |
| s1_r1_g1_f2 | SW | repos, quasi identique à f1 | main D, écran G | idem f1 | — |
| s1_r1_g1_f3 | SE | repos garde basse, lame en travers vers le bas-droite (pose du groupe g2) | main D (côté proche), écran G | RUPTURE : le groupe « SW » bascule en SE ; quasi identique à s1_r1_g2_f1 | très proche de s1_r1_g1_f4 (écart 9.6, même planche — dessin quasi inchangé) |
| s1_r1_g1_f4 | SE | repos, quasi identique à f3 | main D, écran G | idem f3 | très proche de s1_r1_g1_f3 (écart 9.6, même planche — dessin quasi inchangé) |
| s1_r1_g2_f1 | SE | repos garde basse, lame en travers vers le bas-droite | main D (côté proche), écran G | cohérent ; les 4 images ne diffèrent que par du bruit de texture (repos quasi figé) | très proche de s1_r1_g2_f4 (écart 10.5, même planche — dessin quasi inchangé) |
| s1_r1_g2_f2 | SE | repos (≈ f1) | main D, écran G | cohérent | très proche de s1_r1_g2_f3 (écart 8.2, même planche — dessin quasi inchangé) |
| s1_r1_g2_f3 | SE | repos (≈ f2, écart minime) | main D, écran G | cohérent | très proche de s1_r1_g2_f2 (écart 8.2, même planche — dessin quasi inchangé) |
| s1_r1_g2_f4 | SE | repos (≈ f3) | main D, écran G | cohérent | très proche de s1_r1_g2_f3 (écart 9.9, même planche — dessin quasi inchangé) |
| s1_r1_g3_f1 | NW | repos de dos, tourné vers la gauche ; lame visible en bas à gauche devant le corps, pommeau qui dépasse à droite | main D (cachée par le corps) | cohérent avec la marche NW | très proche de s1_r1_g3_f2 (écart 10.4, même planche — dessin quasi inchangé) |
| s1_r1_g3_f2 | NW | repos de dos (≈ f1) | main D (cachée) | cohérent | très proche de s1_r1_g3_f1 (écart 10.4, même planche — dessin quasi inchangé) |
| s1_r1_g3_f3 | N | repos de dos pur, lame à droite pointée vers le bas | main D, écran D | direction différente (N) et épée déplacée par rapport à f1/f2 | — |
| s1_r1_g3_f4 | N (léger NW) | repos de dos, épaules de face, cape étalée à gauche, lame en bas à gauche | main D (cachée) | intermédiaire entre f1 et f3 ; silhouette de cape différente | — |
| s1_r1_g4_f1 | SE | repos garde basse lame en travers (comme g2) | main D, écran G | étiquette NE FAUSSE (vue de face) | — |
| s1_r1_g4_f2 | SE (proche E) | garde haute, lame levée vers le haut-droite | main D (+G), lame devant | étiquette NE fausse ; pose différente de f1 | — |
| s1_r1_g4_f3 | SE (proche E) | garde haute (≈ f2) | main D (+G) | étiquette NE fausse | — |
| s1_r1_g4_f4 | SE (proche E) | garde haute (≈ f3) | main D (+G) | étiquette NE fausse | — |

### s1 rangée 2 — titre imprimé : WALK / STALK

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s1_r2_g1_f1 | SW (presque S) | marche, début de pas | main D, écran G | corps décalé à droite | — |
| s1_r2_g1_f2 | SW | marche, grand pas | main D, écran G | cohérent avec f1 | — |
| s1_r2_g1_f3 | SE | marche, lame en travers (pose g2) | main D, écran G | RUPTURE de direction au milieu du groupe « SW » | — |
| s1_r2_g1_f4 | SE | marche (≈ f3) | main D, écran G | idem | — |
| s1_r2_g2_f1 | SE | marche, lame en travers vers le bas-droite | main D, écran G | cycle cohérent (jambes alternées) | — |
| s1_r2_g2_f2 | SE | marche | main D, écran G | cohérent | très proche de s1_r2_g2_f3 (écart 13.0, même planche — dessin quasi inchangé) |
| s1_r2_g2_f3 | SE | marche | main D, écran G | cohérent | très proche de s1_r2_g2_f2 (écart 13.0, même planche — dessin quasi inchangé) |
| s1_r2_g2_f4 | SE | marche | main D, écran G | cohérent | — |
| s1_r2_g3_f1 | NW | marche de dos vers la gauche ; lame en bas à gauche devant, pommeau à droite | main D (cachée) | cycle cohérent | — |
| s1_r2_g3_f2 | NW | marche de dos | main D (cachée) | cohérent | — |
| s1_r2_g3_f3 | NW | marche de dos | main D (cachée) | cohérent | — |
| s1_r2_g3_f4 | NW | marche de dos | main D (cachée) | cohérent | — |
| s1_r2_g4_f1 | S | marche/pose de face SANS épée | épée absente | étiquette NE FAUSSE ; épée disparue | — |
| s1_r2_g4_f2 | SE | marche lame en travers (comme g2) | main D, écran G | étiquette NE fausse ; proche de s1_r2_g2 (dessin différent) | — |
| s1_r2_g4_f3 | SE | marche | main D, écran G | étiquette NE fausse | — |
| s1_r2_g4_f4 | SE | marche | main D, écran G | étiquette NE fausse | — |

### s1 rangée 3 — titre imprimé : RUN / DASH

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s1_r3_g1_f1 | S | course/marche vers la caméra, lame basse à gauche | main D, écran G | vue de face, ne va pas avec f2-f4 ; échelle intermédiaire | — |
| s1_r3_g1_f2 | SE (proche E) | course vers la droite, lame traînante vers le bas-gauche | main D (bras arrière), écran G | échelle réduite (≈90 px) comme toutes les rangées 3-6 | — |
| s1_r3_g1_f3 | SE (proche E) | course | main D, écran G | cohérent avec f2 | — |
| s1_r3_g1_f4 | SE (proche E) | course | main D, écran G | cohérent | — |
| s1_r3_g2_f1 | SE (proche E) | course, lame traînante (comme s1_r3_g1 f2-f4) | main D, écran G | suite logique de s1_r3_g1_f4 | — |
| s1_r3_g2_f2 | SE (proche E) | course, lame portée devant vers le bas-droite | main D, lame devant | saut de position d'épée par rapport à f1 | — |
| s1_r3_g2_f3 | SE (proche E) | course, lame devant | main D | cohérent avec f2 | — |
| s1_r3_g2_f4 | SE (proche E) | course, lame devant | main D | cohérent avec f2 | — |
| s1_r3_g3_f1 | NW | course de dos vers la gauche, lame à droite vers le bas | main D, écran D | cycle cohérent ; échelle réduite | — |
| s1_r3_g3_f2 | NW | course de dos | main D, écran D | cohérent | — |
| s1_r3_g3_f3 | NW | course de dos | main D, écran D | cohérent | — |
| s1_r3_g3_f4 | NW | course de dos | main D, écran D | cohérent | — |
| s1_r3_g4_f1 | NE | course de dos vers la droite, poing avant à droite, lame en bas à gauche | main G probable (inversion) | seule image de course NE ; main de l'épée douteuse | — |
| s1_r3_g4_f2 | SE (proche E) | course, lame devant (≈ s1_r3_g2_f2) | main D | étiquette NE FAUSSE | — |
| s1_r3_g4_f3 | SE (proche E) | course, lame devant | main D | étiquette NE fausse | — |
| s1_r3_g4_f4 | SE (proche E) | course, lame devant | main D | étiquette NE fausse | — |

### s1 rangée 4 — titre imprimé : ATTACK (HEAVY SLASH)

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s1_r4_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | pointe de lame touche le bord gauche ; échelle réduite (≈92 px) | — |
| s1_r4_g1_f2 | S | armé : épée levée au-dessus de l'épaule (écran G), deux mains | main D + G | pointe de lame COUPÉE par le bord haut | — |
| s1_r4_g1_f3 | S | frappe : arc rouge de gauche à droite, mais épée encore levée à gauche | main D + G | traînée en avance sur la lame (incohérent) | — |
| s1_r4_g1_f4 | S | fin de frappe : bras tendu à gauche (flou), arc à droite | lame invisible | arc touche le bord droit ; la lame n'apparaît jamais à droite | — |
| s1_r4_g2_f1 | S | armé : épée levée haut à gauche | main D | étiquette SE FAUSSE (vue de face) | — |
| s1_r4_g2_f2 | S (léger SE) | coup horizontal bas vers la droite, arc à droite | deux mains, lame vers la droite | arc proche du bord droit | — |
| s1_r4_g2_f3 | S | coup bas vers la gauche, arc à gauche | lame vers le bas-gauche | inversion du sens du coup | — |
| s1_r4_g2_f4 | S | arc à droite, lame cachée | lame invisible | va-et-vient gauche/droite : progression incohérente | — |
| s1_r4_g3_f1 | NW/N | de dos, épée levée côté gauche | main G (inversion) | main de l'épée inversée | — |
| s1_r4_g3_f2 | N | de dos, grand arc à gauche, bras tendu à droite (flou) | lame invisible | arc et bras de côtés opposés | — |
| s1_r4_g3_f3 | N (léger NE) | de dos, épée levée à droite | main D, écran D | changement de main par rapport à f1 | — |
| s1_r4_g3_f4 | N (léger NE) | de dos, épée levée à droite | main D, écran D | cohérent avec f3 | — |
| s1_r4_g4_f1 | NE | de dos (emblème de cape visible), épée au-dessus de la tête, tenue à droite | deux mains, écran D | seule vraie vue NE du groupe | — |
| s1_r4_g4_f2 | E (dos en partie visible) | frappe par-dessus la tête, grand arc rouge | deux mains | œil visible : le perso est plus de profil que f1 | — |
| s1_r4_g4_f3 | E (dos en partie visible) | épée levée derrière la tête, petite traînée | deux mains | profil droit | — |
| s1_r4_g4_f4 | E (dos en partie visible) | armé : épée horizontale derrière la tête | deux mains | profil droit | — |

### s1 rangée 5 — titre imprimé : SPECIAL (SHADOW STRIKE)

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s1_r5_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | pose de repos recopiée en tête de rangée | — |
| s1_r5_g1_f2 | SE (proche E) | ruée vers la droite, lame traînante, traînées rouges | main D (bras arrière), écran G | échelle réduite ; traînées à gauche (dans la case) | — |
| s1_r5_g1_f3 | SE (proche E) | ruée (≈ f2) | main D, écran G | cohérent | — |
| s1_r5_g1_f4 | SE (proche E) | ruée (≈ f3) | main D, écran G | cohérent | — |
| s1_r5_g2_f1 | SE (proche E) | fente : lame horizontale pointée à droite, lignes de vitesse | main D, lame devant | cohérent | — |
| s1_r5_g2_f2 | SE (proche E) | frappe au sol, lame vers le bas-droite, étincelles | main D | cohérent | — |
| s1_r5_g2_f3 | SE (proche E) | frappe au sol, étincelles plus fortes | main D | étincelles proches du bord droit | — |
| s1_r5_g2_f4 | SE (proche E) | fin du coup, lame basse, onde de poussière | main D | cohérent | — |
| s1_r5_g3_f1 | NW | course de dos + poussière | épée non visible | épée absente | — |
| s1_r5_g3_f2 | NW | course de dos + poussière, lueur à la hanche | épée à peine visible | épée quasi absente | — |
| s1_r5_g3_f3 | NW | course de dos, lame à droite en bas | main D, écran D | épée réapparaît | — |
| s1_r5_g3_f4 | NW | course de dos, lame à droite en bas | main D, écran D | cohérent avec f3 | — |
| s1_r5_g4_f1 | NE | de dos, épée tendue vers la droite | main D, écran D | DEUX lames visibles (2e lueur en bas à gauche) ; lame touche le bord droit | — |
| s1_r5_g4_f2 | E/SE | garde horizontale, lame vers le haut-droite | deux mains | passe de dos à face entre f1 et f2 | — |
| s1_r5_g4_f3 | E/SE | garde horizontale (≈ f2) | deux mains | cohérent avec f2 | — |
| s1_r5_g4_f4 | SE | repos garde basse en travers (≈ repos SE) | main D, écran G | retour à la pose de repos SE | — |

### s1 rangée 6 — titre imprimé : DAMAGE & DEFEAT

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s1_r6_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | pose de repos recopiée | — |
| s1_r6_g1_f2 | SE | touché : recul vers la gauche, tête rejetée, marques d'impact en haut à droite | épée ABSENTE | design simplifié (capuche plus petite, pas d'écharpe) ; échelle ≈94 px | — |
| s1_r6_g1_f3 | SE | touché, recul plus marqué | épée ABSENTE | cohérent avec f2 | — |
| s1_r6_g1_f4 | — | case vide | — | — | — |
| s1_r6_g2_f1 | S (léger SW) | repos garde basse | main D, écran G | quasi identique à s1_r6_g1_f1 (redessiné) | — |
| s1_r6_g2_f2 | SE | chute en arrière (assis), tête vers la gauche | épée absente | suite logique de s1_r6_g1_f3 | — |
| s1_r6_g2_f3 | SE | presque allongé sur le dos | épée absente | cohérent | — |
| s1_r6_g2_f4 | SE | au sol sur le dos, tête à gauche — pose stable | épée absente | bonne image finale de K.O. | — |
| s1_r6_g3_f1 | au sol | allongé sur le dos, tête à DROITE, épée tendue vers la gauche | main D | orientation inversée par rapport à s1_r6_g2 ; épée réapparaît | — |
| s1_r6_g3_f2 | au sol | allongé, tête en bas à gauche (corps pivoté), sang | épée absente | rotation incohérente avec f1 | — |
| s1_r6_g3_f3 | au sol | allongé, épée plantée dans le corps, sang | épée plantée | contenu gore, orientation encore différente | — |
| s1_r6_g3_f4 | au sol | face contre terre, recouvert par la cape, sang | épée absente | autre orientation | — |
| s1_r6_g4_f1 | — | case vide | — | — | — |
| s1_r6_g4_f2 | — | case vide | — | — | — |
| s1_r6_g4_f3 | — | case vide | — | — | — |
| s1_r6_g4_f4 | — | case vide | — | — | — |

## Planche 2

### s2 rangée 1 — titre imprimé : g1-g2 « IDLE & READY », g3-g4 « WALK CYCLE »

Constat : contenu = copie de s1_r1 (le « WALK CYCLE » g3-g4 contient en fait le repos de dos et la garde haute SE).

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s2_r1_g1_f1 | SW | repos garde basse, lame pointée vers le bas-gauche | main D (côté éloigné), écran G | (comme la référence) corps décalé à droite dans la case (lame à gauche) ; échelle « grande » des rangées 1-2 (≈101 px) | **copie de s1_r1_g1_f1** (écart 6.5) |
| s2_r1_g1_f2 | SW | repos, quasi identique à f1 | main D, écran G | (comme la référence) idem f1 | **copie de s1_r1_g1_f2** (écart 6.7) |
| s2_r1_g1_f3 | SE | repos garde basse, lame en travers vers le bas-droite (pose du groupe g2) | main D (côté proche), écran G | (comme la référence) RUPTURE : le groupe « SW » bascule en SE ; quasi identique à s1_r1_g2_f1 | **copie de s1_r1_g1_f3** (écart 7.1) |
| s2_r1_g1_f4 | SE | repos, quasi identique à f3 | main D, écran G | (comme la référence) idem f3 | **copie de s1_r1_g1_f4** (écart 7.7) |
| s2_r1_g2_f1 | SE | repos garde basse, lame en travers vers le bas-droite | main D (côté proche), écran G | (comme la référence) cohérent ; les 4 images ne diffèrent que par du bruit de texture (repos quasi figé) | **copie de s1_r1_g2_f1** (écart 7.1) |
| s2_r1_g2_f2 | SE | repos (≈ f1) | main D, écran G | (comme la référence) cohérent | **copie de s1_r1_g2_f2** (écart 6.9) |
| s2_r1_g2_f3 | SE | repos (≈ f2, écart minime) | main D, écran G | (comme la référence) cohérent | **copie de s1_r1_g2_f3** (écart 6.8) |
| s2_r1_g2_f4 | SE | repos (≈ f3) | main D, écran G | (comme la référence) cohérent | **copie de s1_r1_g2_f4** (écart 6.8) |
| s2_r1_g3_f1 | NW | repos de dos, tourné vers la gauche ; lame visible en bas à gauche devant le corps, pommeau qui dépasse à droite | main D (cachée par le corps) | (comme la référence) cohérent avec la marche NW | **copie de s1_r1_g3_f1** (écart 5.9) |
| s2_r1_g3_f2 | NW | repos de dos (≈ f1) | main D (cachée) | (comme la référence) cohérent | **copie de s1_r1_g3_f2** (écart 5.9) |
| s2_r1_g3_f3 | N | repos de dos pur, lame à droite pointée vers le bas | main D, écran D | (comme la référence) direction différente (N) et épée déplacée par rapport à f1/f2 | **copie de s1_r1_g3_f3** (écart 5.9) |
| s2_r1_g3_f4 | N (léger NW) | repos de dos, épaules de face, cape étalée à gauche, lame en bas à gauche | main D (cachée) | (comme la référence) intermédiaire entre f1 et f3 ; silhouette de cape différente | **copie de s1_r1_g3_f4** (écart 6.1) |
| s2_r1_g4_f1 | SE | repos garde basse lame en travers (comme g2) | main D, écran G | (comme la référence) étiquette NE FAUSSE (vue de face) | **copie de s1_r1_g4_f1** (écart 6.9) |
| s2_r1_g4_f2 | SE (proche E) | garde haute, lame levée vers le haut-droite | main D (+G), lame devant | (comme la référence) étiquette NE fausse ; pose différente de f1 | **copie de s1_r1_g4_f2** (écart 6.9) |
| s2_r1_g4_f3 | SE (proche E) | garde haute (≈ f2) | main D (+G) | (comme la référence) étiquette NE fausse | **copie de s1_r1_g4_f3** (écart 6.4) |
| s2_r1_g4_f4 | SE (proche E) | garde haute (≈ f3) | main D (+G) | (comme la référence) étiquette NE fausse | **copie de s1_r1_g4_f4** (écart 6.3) |

### s2 rangée 2 — titre imprimé : g1-g2 « RUN & SPRINT », g3-g4 « RUN & SPRINT »

Constat : g1-g2 = copie de la MARCHE s1_r2 (pas une course) ; g3-g4 = copie de la course s1_r3_g3/g4.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s2_r2_g1_f1 | SW (presque S) | marche, début de pas | main D, écran G | (comme la référence) corps décalé à droite | **copie de s1_r2_g1_f1** (écart 7.2) |
| s2_r2_g1_f2 | SW | marche, grand pas | main D, écran G | (comme la référence) cohérent avec f1 | **copie de s1_r2_g1_f2** (écart 7.9) |
| s2_r2_g1_f3 | SE | marche, lame en travers (pose g2) | main D, écran G | (comme la référence) RUPTURE de direction au milieu du groupe « SW » | **copie de s1_r2_g1_f3** (écart 7.8) |
| s2_r2_g1_f4 | SE | marche (≈ f3) | main D, écran G | (comme la référence) idem | **copie de s1_r2_g1_f4** (écart 7.5) |
| s2_r2_g2_f1 | SE | marche, lame en travers vers le bas-droite | main D, écran G | (comme la référence) cycle cohérent (jambes alternées) | **copie de s1_r2_g2_f1** (écart 8.0) |
| s2_r2_g2_f2 | SE | marche | main D, écran G | (comme la référence) cohérent | **copie de s1_r2_g2_f2** (écart 7.9) |
| s2_r2_g2_f3 | SE | marche | main D, écran G | (comme la référence) cohérent | **copie de s1_r2_g2_f3** (écart 7.8) |
| s2_r2_g2_f4 | SE | marche | main D, écran G | (comme la référence) cohérent | **copie de s1_r2_g2_f4** (écart 8.2) |
| s2_r2_g3_f1 | NW | course de dos vers la gauche, lame à droite vers le bas | main D, écran D | (comme la référence) cycle cohérent ; échelle réduite | **copie de s1_r3_g3_f1** (écart 8.6) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s2_r2_g3_f2 | NW | course de dos | main D, écran D | (comme la référence) cohérent | **copie de s1_r3_g3_f2** (écart 10.0) ; **placée ailleurs** que sa référence |
| s2_r2_g3_f3 | NW | course de dos | main D, écran D | (comme la référence) cohérent | **copie de s1_r3_g3_f3** (écart 7.8) ; **placée ailleurs** que sa référence |
| s2_r2_g3_f4 | NW | course de dos vers la gauche, lame portée devant à gauche | main G (inversion) | dessin nouveau ; main de l'épée inversée par rapport à f1-f3 | nouveau dessin (plus proche : s1_r3_g3_f1, écart 27.3) |
| s2_r2_g4_f1 | NE | course de dos vers la droite, poing avant à droite, lame en bas à gauche | main G probable (inversion) | (comme la référence) seule image de course NE ; main de l'épée douteuse | **copie de s1_r3_g4_f1** (écart 8.4) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s2_r2_g4_f2 | SE (proche E) | course, lame devant (≈ s1_r3_g2_f2) | main D | (comme la référence) étiquette NE FAUSSE | **copie de s1_r3_g4_f2** (écart 11.8) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s2_r2_g4_f3 | SE (proche E) | course, lame devant | main D | (comme la référence) étiquette NE fausse | **copie de s1_r3_g4_f3** (écart 11.2) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s2_r2_g4_f4 | SE (proche E) | course, lame devant | main D | (comme la référence) étiquette NE fausse | **copie de s1_r3_g4_f4** (écart 12.0) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |

### s2 rangée 3 — titre imprimé : g1-g2 « DODGE ROLL / DASH », g3-g4 « LIGHT ATTACK COMBO »

Constat : g1 = roulade nouvelle ; g2 = copie s1_r3_g2 ; g3 = attaque de dos (variantes de s1_r4_g3) ; g4 = mélange de copies dos/face.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s2_r3_g1_f1 | S (léger SW) | repos garde basse (redessiné) | main D, écran G | nouveau dessin du repos (pas une copie au pixel) | nouveau dessin (plus proche : s1_r1_g1_f2, écart 22.5) |
| s2_r3_g1_f2 | SE | roulade avant vers la droite, tête en bas à droite, lignes de vitesse | épée absente | épée disparue pendant la roulade | nouveau dessin (plus proche : s1_r5_g3_f4, écart 28.9) |
| s2_r3_g1_f3 | SE | roulade, suite (corps renversé) | épée absente | cohérent avec f2 | nouveau dessin (plus proche : s1_r2_g3_f4, écart 32.0) |
| s2_r3_g1_f4 | SE (proche E) | sortie de roulade en course, lame traînante | main D, écran G | redessin proche de s1_r3_g1_f2 ; l'épée réapparaît | nouveau dessin (plus proche : s1_r3_g1_f3, écart 26.2) |
| s2_r3_g2_f1 | SE (proche E) | course, lame traînante (comme s1_r3_g1 f2-f4) | main D, écran G | (comme la référence) suite logique de s1_r3_g1_f4 | **copie de s1_r3_g2_f1** (écart 7.7) |
| s2_r3_g2_f2 | SE (proche E) | course, lame portée devant vers le bas-droite | main D, lame devant | (comme la référence) saut de position d'épée par rapport à f1 | **copie de s1_r3_g2_f2** (écart 7.6) |
| s2_r3_g2_f3 | SE (proche E) | course, lame devant | main D | (comme la référence) cohérent avec f2 | **copie de s1_r3_g2_f3** (écart 7.8) |
| s2_r3_g2_f4 | SE (proche E) | course, lame devant | main D | (comme la référence) cohérent avec f2 | **copie de s1_r3_g2_f4** (écart 7.5) |
| s2_r3_g3_f1 | NW | course de dos, épée levée à gauche | main G (inversion) | variante retouchée de s1_r3_g3_f1 : épée déplacée : levée côté gauche | variante de s1_r3_g3_f1 (écart 17.9) |
| s2_r3_g3_f2 | N | de dos, grand arc à gauche | lame invisible | variante retouchée de s1_r4_g3_f2 : arc retouché | variante de s1_r4_g3_f2 (écart 20.5) |
| s2_r3_g3_f3 | N (léger NE) | de dos, épée levée à droite | main D, écran D | (comme la référence) changement de main par rapport à f1 | **copie de s1_r4_g3_f3** (écart 7.7) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s2_r3_g3_f4 | N (léger NE) | de dos, épée levée à droite | main D, écran D | variante retouchée de s1_r4_g3_f4 : pose du bras retouchée | variante de s1_r4_g3_f4 (écart 21.3) |
| s2_r3_g4_f1 | NE | de dos (emblème de cape visible), épée au-dessus de la tête, tenue à droite | deux mains, écran D | (comme la référence) seule vraie vue NE du groupe | **copie de s1_r4_g4_f1** (écart 10.4) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s2_r3_g4_f2 | SE (proche E) | course, lame devant (≈ s1_r3_g2_f2) | main D | (comme la référence) étiquette NE FAUSSE | **copie de s1_r3_g4_f2** (écart 12.5) ; décalée de [1, 0] px |
| s2_r3_g4_f3 | SE (proche E) | course, lame devant | main D | (comme la référence) étiquette NE fausse | **copie de s1_r3_g4_f3** (écart 9.1) ; décalée de [1, 0] px |
| s2_r3_g4_f4 | E (dos en partie visible) | armé : épée horizontale derrière la tête | deux mains | (comme la référence) profil droit | **copie de s1_r4_g4_f4** (écart 9.8) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |

### s2 rangée 4 — titre imprimé : g1-g2 « HEAVY JUMP SLAM », g3-g4 « RANGED / SHADOW PROJECTILE »

Constat : g1 = s1_r4_g1 + nouvel impact ; g2 = saut + frappe au sol (nouveau, 1 copie) ; g3 = s1_r4_g3 avec onde ; g4 = s1_r4_g4 retouché.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s2_r4_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) pointe de lame touche le bord gauche ; échelle réduite (≈92 px) | **copie de s1_r4_g1_f1** (écart 6.8) |
| s2_r4_g1_f2 | S | armé : épée levée au-dessus de l'épaule (écran G), deux mains | main D + G | (comme la référence) pointe de lame COUPÉE par le bord haut | **copie de s1_r4_g1_f2** (écart 7.5) |
| s2_r4_g1_f3 | S | frappe : arc rouge de gauche à droite, mais épée encore levée à gauche | main D + G | (comme la référence) traînée en avance sur la lame (incohérent) | **copie de s1_r4_g1_f3** (écart 7.7) |
| s2_r4_g1_f4 | SE (depuis S) | impact : lame abattue en bas à droite, éclats au sol | deux mains | nouveau ; termine bien s1_r4_g1_f2-f3 mais le corps pivote de S vers SE | nouveau dessin (plus proche : s1_r2_g4_f3, écart 39.2) |
| s2_r4_g2_f1 | SE | saut, en l'air, ombre au sol détachée | épée ABSENTE | épée disparue | nouveau dessin (plus proche : s1_r3_g1_f4, écart 32.9) |
| s2_r4_g2_f2 | S (léger SE) | coup horizontal bas vers la droite, arc à droite | deux mains, lame vers la droite | (comme la référence) arc proche du bord droit | **copie de s1_r4_g2_f2** (écart 10.3) |
| s2_r4_g2_f3 | SE | retombée, épée plantée au sol, impact et fissures | deux mains | nouveau | nouveau dessin (plus proche : s1_r2_g4_f4, écart 37.8) |
| s2_r4_g2_f4 | SE | réception, épée au sol, impact | deux mains | nouveau ; f2 (copie au sol) s'intercale entre deux images aériennes | nouveau dessin (plus proche : s1_r2_g2_f3, écart 34.4) |
| s2_r4_g3_f1 | NW/N | de dos, épée levée côté gauche | main G (inversion) | (comme la référence) main de l'épée inversée | **copie de s1_r4_g3_f1** (écart 6.9) |
| s2_r4_g3_f2 | N/NW | de dos, onde rouge vers la gauche | lame invisible | variante retouchée de s1_r4_g3_f2 : arc remplacé par une onde horizontale (projectile) | variante de s1_r4_g3_f2 (écart 24.9) |
| s2_r4_g3_f3 | N/NW | de dos, onde rouge vers la gauche | lame invisible | variante retouchée de s1_r4_g3_f3 : épée remplacée par une onde horizontale | variante de s1_r4_g3_f3 (écart 18.5) |
| s2_r4_g3_f4 | N | de dos, onde qui part à gauche | lame invisible | variante retouchée de s1_r4_g3_f4 : épée effacée, petite onde à gauche | variante de s1_r4_g3_f4 (écart 13.1) |
| s2_r4_g4_f1 | NE | de dos (emblème de cape visible), épée au-dessus de la tête, tenue à droite | deux mains, écran D | (comme la référence) seule vraie vue NE du groupe | **copie de s1_r4_g4_f1** (écart 6.3) |
| s2_r4_g4_f2 | E (dos en partie visible) | frappe par-dessus la tête, grand arc rouge | deux mains | (comme la référence) œil visible : le perso est plus de profil que f1 | **copie de s1_r4_g4_f2** (écart 7.3) |
| s2_r4_g4_f3 | E (dos en partie visible) | fin de frappe par-dessus la tête, arc vers le bas-droite | deux mains | variante retouchée de s1_r4_g4_f3 : arc de fin de coup ajouté vers le bas-droite | variante de s1_r4_g4_f3 (écart 20.3) |
| s2_r4_g4_f4 | E (dos en partie visible) | armé : épée horizontale derrière la tête | deux mains | (comme la référence) profil droit | **copie de s1_r4_g4_f4** (écart 6.4) |

### s2 rangée 5 — titre imprimé : g1-g2 « BLOCK & PARRY », g3-g4 « SPECIAL ULTIMATE (WHIRLWIND) »

Constat : g1 = parade de face (nouveau) ; g2 = variantes de s1_r5_g2 ; g3-g4 = s1_r5_g3/g4 + anneau tourbillon.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s2_r5_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) pose de repos recopiée en tête de rangée | **copie de s1_r5_g1_f1** (écart 6.8) |
| s2_r5_g1_f2 | S | épée levée (armé / garde haute) | main D + G | variante retouchée de s1_r4_g1_f2 : redessin proche (décalé de 2 px) | variante de s1_r4_g1_f2 (écart 23.2) |
| s2_r5_g1_f3 | S | parade, étincelles en haut à gauche | main D + G, lame levée à gauche | nouveau | nouveau dessin (plus proche : s1_r4_g2_f1, écart 28.0) |
| s2_r5_g1_f4 | S (léger SE) | garde diagonale | deux mains | nouveau | nouveau dessin (plus proche : s1_r4_g2_f1, écart 29.4) |
| s2_r5_g2_f1 | SE (proche E) | fente : lame horizontale pointée à droite, lignes de vitesse | main D, lame devant | (comme la référence) cohérent | **copie de s1_r5_g2_f1** (écart 10.0) |
| s2_r5_g2_f2 | SE (proche E) | parade en course, étincelles | main D | variante retouchée de s1_r5_g2_f2 : étincelles de parade à la main, lame relevée | variante de s1_r5_g2_f2 (écart 21.8) |
| s2_r5_g2_f3 | SE (proche E) | course, lame devant | main D | variante retouchée de s1_r5_g2_f3 : étincelles au sol supprimées | variante de s1_r5_g2_f3 (écart 17.0) |
| s2_r5_g2_f4 | SE (proche E) | course, lame devant | main D | variante retouchée de s1_r5_g2_f4 : poussière supprimée | variante de s1_r5_g2_f4 (écart 13.6) |
| s2_r5_g3_f1 | NW | course de dos + tourbillon | lame dans l'anneau | variante retouchée de s1_r5_g3_f1 : anneau tourbillon rouge ajouté | variante de s1_r5_g3_f1 (écart 21.0) |
| s2_r5_g3_f2 | NW | course de dos + tourbillon | main D ? | variante retouchée de s1_r5_g3_f2 : anneau tourbillon ajouté, lame visible | variante de s1_r5_g3_f2 (écart 19.9) |
| s2_r5_g3_f3 | NW | course de dos + tourbillon | main D, écran D | variante retouchée de s1_r5_g3_f3 : anneau tourbillon ajouté | variante de s1_r5_g3_f3 (écart 19.4) |
| s2_r5_g3_f4 | NW | course de dos + tourbillon | main D, écran D | variante retouchée de s1_r5_g3_f4 : anneau tourbillon ajouté (touche le bord droit) | variante de s1_r5_g3_f4 (écart 27.3) |
| s2_r5_g4_f1 | NE | de dos + tourbillon | main D, écran D | variante retouchée de s1_r5_g4_f1 : anneau tourbillon ajouté (touche le bord gauche) | variante de s1_r5_g4_f1 (écart 19.5) |
| s2_r5_g4_f2 | E/SE | tourbillon : épée au-dessus de la tête + anneau rouge | deux mains | nouveau ; l'anneau frôle les bords | nouveau dessin (plus proche : s1_r5_g4_f2, écart 32.8) |
| s2_r5_g4_f3 | E/SE | garde horizontale + tourbillon | deux mains | variante retouchée de s1_r5_g4_f3 : anneau tourbillon ajouté (touche le bord droit) | variante de s1_r5_g4_f3 (écart 21.1) |
| s2_r5_g4_f4 | SE | garde basse + tourbillon | main D, écran G | variante retouchée de s1_r5_g4_f4 : anneau tourbillon ajouté (touche les bords G et D) | variante de s1_r5_g4_f4 (écart 20.4) |

### s2 rangée 6 — titre imprimé : g1-g3 « DAMAGE, KNOCKDOWN & DEATH »

Constat : copies de s1_r6 (la case vide f4 de g1 est remplie par une copie de s1_r6_g2_f4).

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s2_r6_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) pose de repos recopiée | **copie de s1_r6_g1_f1** (écart 6.5) |
| s2_r6_g1_f2 | SE | touché : recul vers la gauche, tête rejetée, marques d'impact en haut à droite | épée ABSENTE | (comme la référence) design simplifié (capuche plus petite, pas d'écharpe) ; échelle ≈94 px | **copie de s1_r6_g1_f2** (écart 6.7) |
| s2_r6_g1_f3 | SE | touché, recul plus marqué | épée ABSENTE | (comme la référence) cohérent avec f2 | **copie de s1_r6_g1_f3** (écart 6.4) |
| s2_r6_g1_f4 | SE | au sol sur le dos, tête à gauche — pose stable | épée absente | (comme la référence) bonne image finale de K.O. | **copie de s1_r6_g2_f4** (écart 9.4) ; décalée de [0, -1] px ; **placée ailleurs** que sa référence |
| s2_r6_g2_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) quasi identique à s1_r6_g1_f1 (redessiné) | **copie de s1_r6_g2_f1** (écart 7.2) |
| s2_r6_g2_f2 | SE | chute en arrière (assis), tête vers la gauche | épée absente | (comme la référence) suite logique de s1_r6_g1_f3 | **copie de s1_r6_g2_f2** (écart 6.8) |
| s2_r6_g2_f3 | SE | presque allongé sur le dos | épée absente | (comme la référence) cohérent | **copie de s1_r6_g2_f3** (écart 7.9) |
| s2_r6_g2_f4 | SE | au sol sur le dos, tête à gauche — pose stable | épée absente | (comme la référence) bonne image finale de K.O. | **copie de s1_r6_g2_f4** (écart 7.1) |
| s2_r6_g3_f1 | au sol | allongé sur le dos, tête à DROITE, épée tendue vers la gauche | main D | (comme la référence) orientation inversée par rapport à s1_r6_g2 ; épée réapparaît | **copie de s1_r6_g3_f1** (écart 6.8) |
| s2_r6_g3_f2 | au sol | allongé, tête en bas à gauche (corps pivoté), sang | épée absente | (comme la référence) rotation incohérente avec f1 | **copie de s1_r6_g3_f2** (écart 8.3) |
| s2_r6_g3_f3 | au sol | allongé, épée plantée dans le corps, sang | épée plantée | (comme la référence) contenu gore, orientation encore différente | **copie de s1_r6_g3_f3** (écart 6.3) |
| s2_r6_g3_f4 | au sol | face contre terre, recouvert par la cape, sang | épée absente | (comme la référence) autre orientation | **copie de s1_r6_g3_f4** (écart 5.4) |
| s2_r6_g4_f1 | — | case vide | — | — | — |
| s2_r6_g4_f2 | — | case vide | — | — | — |
| s2_r6_g4_f3 | — | case vide | — | — | — |
| s2_r6_g4_f4 | — | case vide | — | — | — |

## Planche 3

### s3 rangée 1 — titre imprimé : g1 « IDLE (COMBAT STAND) », g2 « IDLE (RELAXED / SHEATHED) », g3-g4 « WALK / PATROL »

Constat : g1, g3, g4 = copies de s1_r1 ; g2 = repos épée au fourreau (nouveau).

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s3_r1_g1_f1 | SW | repos garde basse, lame pointée vers le bas-gauche | main D (côté éloigné), écran G | (comme la référence) corps décalé à droite dans la case (lame à gauche) ; échelle « grande » des rangées 1-2 (≈101 px) | **copie de s1_r1_g1_f1** (écart 8.1, via s2_r1_g1_f1) |
| s3_r1_g1_f2 | SW | repos, quasi identique à f1 | main D, écran G | (comme la référence) idem f1 | **copie de s1_r1_g1_f2** (écart 8.6, via s2_r1_g1_f2) |
| s3_r1_g1_f3 | SE | repos garde basse, lame en travers vers le bas-droite (pose du groupe g2) | main D (côté proche), écran G | (comme la référence) RUPTURE : le groupe « SW » bascule en SE ; quasi identique à s1_r1_g2_f1 | **copie de s1_r1_g1_f3** (écart 8.5, via s2_r1_g1_f3) |
| s3_r1_g1_f4 | SE | repos, quasi identique à f3 | main D, écran G | (comme la référence) idem f3 | **copie de s1_r1_g1_f4** (écart 8.2, via s2_r1_g1_f4) |
| s3_r1_g2_f1 | S | repos détendu, épée au fourreau à la hanche | au fourreau | design différent : silhouette plus fine, cape presque invisible, tabard rouge | nouveau dessin (plus proche : s1_r2_g4_f3, écart 27.4) |
| s3_r1_g2_f2 | S | repos détendu (≈ f1) | au fourreau | idem f1 | nouveau dessin (plus proche : s1_r2_g4_f3, écart 27.2) |
| s3_r1_g2_f3 | N | repos de dos, épée portée dans le dos en diagonale | dans le dos | direction et port de l'épée différents des autres images du groupe | nouveau dessin (plus proche : s1_r2_g3_f3, écart 29.3) |
| s3_r1_g2_f4 | S | repos détendu (≈ f1) | au fourreau | idem f1 | nouveau dessin (plus proche : s1_r2_g3_f4, écart 29.3) |
| s3_r1_g3_f1 | NW | repos de dos, tourné vers la gauche ; lame visible en bas à gauche devant le corps, pommeau qui dépasse à droite | main D (cachée par le corps) | (comme la référence) cohérent avec la marche NW | **copie de s1_r1_g3_f1** (écart 7.8, via s2_r1_g3_f1) |
| s3_r1_g3_f2 | NW | repos de dos (≈ f1) | main D (cachée) | (comme la référence) cohérent | **copie de s1_r1_g3_f2** (écart 7.1, via s2_r1_g3_f2) |
| s3_r1_g3_f3 | N | repos de dos pur, lame à droite pointée vers le bas | main D, écran D | (comme la référence) direction différente (N) et épée déplacée par rapport à f1/f2 | **copie de s1_r1_g3_f3** (écart 7.1, via s2_r1_g3_f3) |
| s3_r1_g3_f4 | N (léger NW) | repos de dos, épaules de face, cape étalée à gauche, lame en bas à gauche | main D (cachée) | (comme la référence) intermédiaire entre f1 et f3 ; silhouette de cape différente | **copie de s1_r1_g3_f4** (écart 7.4, via s2_r1_g3_f4) |
| s3_r1_g4_f1 | SE | repos garde basse lame en travers (comme g2) | main D, écran G | (comme la référence) étiquette NE FAUSSE (vue de face) | **copie de s1_r1_g4_f1** (écart 9.2, via s2_r1_g4_f1) |
| s3_r1_g4_f2 | SE (proche E) | garde haute, lame levée vers le haut-droite | main D (+G), lame devant | (comme la référence) étiquette NE fausse ; pose différente de f1 | **copie de s1_r1_g4_f2** (écart 8.2, via s2_r1_g4_f2) |
| s3_r1_g4_f3 | SE (proche E) | garde haute (≈ f2) | main D (+G) | (comme la référence) étiquette NE fausse | **copie de s1_r1_g4_f3** (écart 8.5, via s2_r1_g4_f3) |
| s3_r1_g4_f4 | SE (proche E) | garde haute (≈ f3) | main D (+G) | (comme la référence) étiquette NE fausse | **copie de s1_r1_g4_f4** (écart 8.5, via s2_r1_g4_f4) |

### s3 rangée 2 — titre imprimé : g1-g2 « RUN / SPRINT », g3 « DASH & EVASIVE ROLL », g4 « JUMP & AIR SLASH »

Constat : g1 = copie de la MARCHE s1_r2_g1 ; g2 = copies décalées d'une case (s2_r2_g3 f2-f4 + s2_r2_g4_f1) ; g3 = roulade mélangée ; g4 = saut nouveau.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s3_r2_g1_f1 | SW (presque S) | marche, début de pas | main D, écran G | (comme la référence) corps décalé à droite | **copie de s1_r2_g1_f1** (écart 9.1, via s2_r2_g1_f1) |
| s3_r2_g1_f2 | SW | marche, grand pas | main D, écran G | (comme la référence) cohérent avec f1 | **copie de s1_r2_g1_f2** (écart 9.9, via s2_r2_g1_f2) |
| s3_r2_g1_f3 | SE | marche, lame en travers (pose g2) | main D, écran G | (comme la référence) RUPTURE de direction au milieu du groupe « SW » | **copie de s1_r2_g1_f3** (écart 10.1, via s2_r2_g1_f3) |
| s3_r2_g1_f4 | SE | marche (≈ f3) | main D, écran G | (comme la référence) idem | **copie de s1_r2_g1_f4** (écart 10.0, via s2_r2_g1_f4) |
| s3_r2_g2_f1 | NW | course de dos | main D, écran D | (comme la référence) cohérent | **copie de s1_r3_g3_f2** (écart 13.0, via s2_r2_g3_f2) ; décalée de [0, -1] px ; **placée ailleurs** que sa référence |
| s3_r2_g2_f2 | NW | course de dos | main D, écran D | (comme la référence) cohérent | **copie de s1_r3_g3_f3** (écart 11.2, via s2_r2_g3_f3) ; **placée ailleurs** que sa référence |
| s3_r2_g2_f3 | NW | course de dos vers la gauche, lame portée devant à gauche | main G (inversion) | (comme la référence) dessin nouveau ; main de l'épée inversée par rapport à f1-f3 | **copie de s2_r2_g3_f4** (écart 9.3) — dessin propre à la planche 2 ; **placée ailleurs** que sa référence |
| s3_r2_g2_f4 | NE | course de dos vers la droite, poing avant à droite, lame en bas à gauche | main G probable (inversion) | (comme la référence) seule image de course NE ; main de l'épée douteuse | **copie de s1_r3_g4_f1** (écart 12.9, via s2_r2_g4_f1) ; décalée de [1, 1] px ; **placée ailleurs** que sa référence |
| s3_r2_g3_f1 | SW | élan/course vers la gauche, de face, lignes de vitesse à droite | épée absente | va vers la GAUCHE alors que f2-f3 roulent vers la droite | nouveau dessin (plus proche : s1_r3_g3_f2, écart 29.4) |
| s3_r2_g3_f2 | SE | roulade avant vers la droite, tête en bas à droite, lignes de vitesse | épée absente | (comme la référence) épée disparue pendant la roulade | **copie de s2_r3_g1_f2** (écart 10.1) — dessin propre à la planche 2 ; **placée ailleurs** que sa référence |
| s3_r2_g3_f3 | SE | roulade, suite (corps renversé) | épée absente | (comme la référence) cohérent avec f2 | **copie de s2_r3_g1_f3** (écart 11.2) — dessin propre à la planche 2 ; **placée ailleurs** que sa référence |
| s3_r2_g3_f4 | S (renversé) | salto la tête en bas, en l'air | épée absente | nouveau, aucune continuité avec f3 | nouveau dessin (plus proche : s1_r5_g3_f4, écart 32.7) |
| s3_r2_g4_f1 | S/SE | saut, épée levée au-dessus de la tête | deux mains, écran D | nouveau ; lame proche du bord haut | nouveau dessin (plus proche : s1_r5_g4_f3, écart 31.0) |
| s3_r2_g4_f2 | S/SE | en l'air, arc de haut-gauche vers la droite | deux mains | nouveau | nouveau dessin (plus proche : s1_r4_g4_f2, écart 28.8) |
| s3_r2_g4_f3 | S/SE | en l'air, épée abaissée vers le bas-gauche | main D, écran G | le coup finit à gauche alors que l'arc de f2 part vers la droite | nouveau dessin (plus proche : s1_r3_g4_f1, écart 32.4) |
| s3_r2_g4_f4 | S | réception accroupie, main au sol | épée ABSENTE | épée disparue | nouveau dessin (plus proche : s1_r1_g3_f4, écart 31.6) |

### s3 rangée 3 — titre imprimé : g1-g2 « LIGHT ATTACK 1 (SLASH) », g3-g4 « LIGHT ATTACK 2 (COMBO) »

Constat : copies de s2_r3 (deux variantes avec arc ajouté).

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s3_r3_g1_f1 | S (léger SW) | repos garde basse (redessiné) | main D, écran G | (comme la référence) nouveau dessin du repos (pas une copie au pixel) | **copie de s2_r3_g1_f1** (écart 6.4) — dessin propre à la planche 2 |
| s3_r3_g1_f2 | SE | roulade avant vers la droite, tête en bas à droite, lignes de vitesse | épée absente | (comme la référence) épée disparue pendant la roulade | **copie de s2_r3_g1_f2** (écart 6.0) — dessin propre à la planche 2 |
| s3_r3_g1_f3 | SE | roulade, suite (corps renversé) | épée absente | (comme la référence) cohérent avec f2 | **copie de s2_r3_g1_f3** (écart 7.8) — dessin propre à la planche 2 |
| s3_r3_g1_f4 | SE (proche E) | sortie de roulade en course, lame traînante | main D, écran G | (comme la référence) redessin proche de s1_r3_g1_f2 ; l'épée réapparaît | **copie de s2_r3_g1_f4** (écart 6.8) — dessin propre à la planche 2 |
| s3_r3_g2_f1 | SE (proche E) | course, lame traînante (comme s1_r3_g1 f2-f4) | main D, écran G | (comme la référence) suite logique de s1_r3_g1_f4 | **copie de s1_r3_g2_f1** (écart 10.2, via s2_r3_g2_f1) |
| s3_r3_g2_f2 | SE (proche E) | course, lame portée devant vers le bas-droite | main D, lame devant | (comme la référence) saut de position d'épée par rapport à f1 | **copie de s1_r3_g2_f2** (écart 10.7, via s2_r3_g2_f2) |
| s3_r3_g2_f3 | SE (proche E) | course + arc | main D | variante retouchée de s1_r3_g2_f3 : arc horizontal ajouté | variante de s1_r3_g2_f3 (écart 21.8) |
| s3_r3_g2_f4 | SE (proche E) | course, lame devant | main D | (comme la référence) cohérent avec f2 | **copie de s1_r3_g2_f4** (écart 10.3, via s2_r3_g2_f4) |
| s3_r3_g3_f1 | NW | course de dos, épée levée à gauche | main G (inversion) | (comme la référence) variante retouchée de s1_r3_g3_f1 : épée déplacée : levée côté gauche | **copie de s2_r3_g3_f1** (écart 6.2) — elle-même variante de s1_r3_g3_f1 |
| s3_r3_g3_f2 | N | de dos, grand arc à gauche | lame invisible | (comme la référence) variante retouchée de s1_r4_g3_f2 : arc retouché | **copie de s2_r3_g3_f2** (écart 6.4) — elle-même variante de s1_r4_g3_f2 |
| s3_r3_g3_f3 | N (léger NE) | de dos, épée levée à droite | main D, écran D | (comme la référence) changement de main par rapport à f1 | **copie de s1_r4_g3_f3** (écart 9.8, via s2_r3_g3_f3) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s3_r3_g3_f4 | N (léger NE) | de dos, épée levée à droite | main D, écran D | (comme la référence) variante retouchée de s1_r4_g3_f4 : pose du bras retouchée | **copie de s2_r3_g3_f4** (écart 5.9) — elle-même variante de s1_r4_g3_f4 |
| s3_r3_g4_f1 | NE | de dos (emblème de cape visible), épée au-dessus de la tête, tenue à droite | deux mains, écran D | (comme la référence) seule vraie vue NE du groupe | **copie de s1_r4_g4_f1** (écart 12.1, via s2_r3_g4_f1) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |
| s3_r3_g4_f2 | SE (proche E) | course, lame devant (≈ s1_r3_g2_f2) | main D | (comme la référence) étiquette NE FAUSSE | **copie de s1_r3_g4_f2** (écart 13.0, via s2_r3_g4_f2) ; décalée de [1, 0] px |
| s3_r3_g4_f3 | SE (proche E) | course + arc | main D | variante retouchée de s1_r3_g4_f3 : arc ajouté | variante de s1_r3_g4_f3 (écart 22.3) |
| s3_r3_g4_f4 | E (dos en partie visible) | armé : épée horizontale derrière la tête | deux mains | (comme la référence) profil droit | **copie de s1_r4_g4_f4** (écart 11.5, via s2_r3_g4_f4) ; décalée de [1, 0] px ; **placée ailleurs** que sa référence |

### s3 rangée 4 — titre imprimé : g1-g2 « HEAVY SMASH (CHARGED ATTACK) », g3-g4 « RANGED / SHADOW WAVE »

Constat : copie intégrale de s2_r4.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s3_r4_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) pointe de lame touche le bord gauche ; échelle réduite (≈92 px) | **copie de s1_r4_g1_f1** (écart 9.0, via s2_r4_g1_f1) |
| s3_r4_g1_f2 | S | armé : épée levée au-dessus de l'épaule (écran G), deux mains | main D + G | (comme la référence) pointe de lame COUPÉE par le bord haut | **copie de s1_r4_g1_f2** (écart 10.1, via s2_r4_g1_f2) |
| s3_r4_g1_f3 | S | frappe : arc rouge de gauche à droite, mais épée encore levée à gauche | main D + G | (comme la référence) traînée en avance sur la lame (incohérent) | **copie de s1_r4_g1_f3** (écart 10.3, via s2_r4_g1_f3) |
| s3_r4_g1_f4 | SE (depuis S) | impact : lame abattue en bas à droite, éclats au sol | deux mains | (comme la référence) nouveau ; termine bien s1_r4_g1_f2-f3 mais le corps pivote de S vers SE | **copie de s2_r4_g1_f4** (écart 6.9) — dessin propre à la planche 2 |
| s3_r4_g2_f1 | SE | saut, en l'air, ombre au sol détachée | épée ABSENTE | (comme la référence) épée disparue | **copie de s2_r4_g2_f1** (écart 6.1) — dessin propre à la planche 2 |
| s3_r4_g2_f2 | S (léger SE) | coup horizontal bas vers la droite, arc à droite | deux mains, lame vers la droite | (comme la référence) arc proche du bord droit | **copie de s1_r4_g2_f2** (écart 12.5, via s2_r4_g2_f2) |
| s3_r4_g2_f3 | SE | retombée, épée plantée au sol, impact et fissures | deux mains | (comme la référence) nouveau | **copie de s2_r4_g2_f3** (écart 6.4) — dessin propre à la planche 2 |
| s3_r4_g2_f4 | SE | réception, épée au sol, impact | deux mains | (comme la référence) nouveau ; f2 (copie au sol) s'intercale entre deux images aériennes | **copie de s2_r4_g2_f4** (écart 7.6) — dessin propre à la planche 2 |
| s3_r4_g3_f1 | NW/N | de dos, épée levée côté gauche | main G (inversion) | (comme la référence) main de l'épée inversée | **copie de s1_r4_g3_f1** (écart 8.2, via s2_r4_g3_f1) |
| s3_r4_g3_f2 | N/NW | de dos, onde rouge vers la gauche | lame invisible | (comme la référence) variante retouchée de s1_r4_g3_f2 : arc remplacé par une onde horizontale (projectile) | **copie de s2_r4_g3_f2** (écart 5.7) — elle-même variante de s1_r4_g3_f2 |
| s3_r4_g3_f3 | N/NW | de dos, onde rouge vers la gauche | lame invisible | (comme la référence) variante retouchée de s1_r4_g3_f3 : épée remplacée par une onde horizontale | **copie de s2_r4_g3_f3** (écart 5.3) — elle-même variante de s1_r4_g3_f3 |
| s3_r4_g3_f4 | N | de dos, onde qui part à gauche | lame invisible | (comme la référence) variante retouchée de s1_r4_g3_f4 : épée effacée, petite onde à gauche | **copie de s2_r4_g3_f4** (écart 5.2) — elle-même variante de s1_r4_g3_f4 |
| s3_r4_g4_f1 | NE | de dos (emblème de cape visible), épée au-dessus de la tête, tenue à droite | deux mains, écran D | (comme la référence) seule vraie vue NE du groupe | **copie de s1_r4_g4_f1** (écart 8.5, via s2_r4_g4_f1) |
| s3_r4_g4_f2 | E (dos en partie visible) | frappe par-dessus la tête, grand arc rouge | deux mains | (comme la référence) œil visible : le perso est plus de profil que f1 | **copie de s1_r4_g4_f2** (écart 9.4, via s2_r4_g4_f2) |
| s3_r4_g4_f3 | E (dos en partie visible) | fin de frappe par-dessus la tête, arc vers le bas-droite | deux mains | (comme la référence) variante retouchée de s1_r4_g4_f3 : arc de fin de coup ajouté vers le bas-droite | **copie de s2_r4_g4_f3** (écart 5.1) — elle-même variante de s1_r4_g4_f3 |
| s3_r4_g4_f4 | E (dos en partie visible) | armé : épée horizontale derrière la tête | deux mains | (comme la référence) profil droit | **copie de s1_r4_g4_f4** (écart 8.5, via s2_r4_g4_f4) |

### s3 rangée 5 — titre imprimé : g1-g2 « BLOCK & PARRY », g3-g4 « SPECIAL ULTIMATE (WHIRLWIND SPIN) »

Constat : copie intégrale de s2_r5.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s3_r5_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) pose de repos recopiée en tête de rangée | **copie de s1_r5_g1_f1** (écart 9.5, via s2_r5_g1_f1) |
| s3_r5_g1_f2 | S | épée levée (armé / garde haute) | main D + G | (comme la référence) variante retouchée de s1_r4_g1_f2 : redessin proche (décalé de 2 px) | **copie de s2_r5_g1_f2** (écart 6.0) — elle-même variante de s1_r4_g1_f2 |
| s3_r5_g1_f3 | S | parade, étincelles en haut à gauche | main D + G, lame levée à gauche | (comme la référence) nouveau | **copie de s2_r5_g1_f3** (écart 6.6) — dessin propre à la planche 2 |
| s3_r5_g1_f4 | S (léger SE) | garde diagonale | deux mains | (comme la référence) nouveau | **copie de s2_r5_g1_f4** (écart 5.9) — dessin propre à la planche 2 |
| s3_r5_g2_f1 | SE (proche E) | fente : lame horizontale pointée à droite, lignes de vitesse | main D, lame devant | (comme la référence) cohérent | **copie de s1_r5_g2_f1** (écart 12.3, via s2_r5_g2_f1) |
| s3_r5_g2_f2 | SE (proche E) | parade en course, étincelles | main D | (comme la référence) variante retouchée de s1_r5_g2_f2 : étincelles de parade à la main, lame relevée | **copie de s2_r5_g2_f2** (écart 7.1) — elle-même variante de s1_r5_g2_f2 |
| s3_r5_g2_f3 | SE (proche E) | course, lame devant | main D | (comme la référence) variante retouchée de s1_r5_g2_f3 : étincelles au sol supprimées | **copie de s2_r5_g2_f3** (écart 6.3) — elle-même variante de s1_r5_g2_f3 |
| s3_r5_g2_f4 | SE (proche E) | course, lame devant | main D | (comme la référence) variante retouchée de s1_r5_g2_f4 : poussière supprimée | **copie de s2_r5_g2_f4** (écart 6.6) — elle-même variante de s1_r5_g2_f4 |
| s3_r5_g3_f1 | NW | course de dos + tourbillon | lame dans l'anneau | (comme la référence) variante retouchée de s1_r5_g3_f1 : anneau tourbillon rouge ajouté | **copie de s2_r5_g3_f1** (écart 6.3) — elle-même variante de s1_r5_g3_f1 |
| s3_r5_g3_f2 | NW | course de dos + tourbillon | main D ? | (comme la référence) variante retouchée de s1_r5_g3_f2 : anneau tourbillon ajouté, lame visible | **copie de s2_r5_g3_f2** (écart 6.2) — elle-même variante de s1_r5_g3_f2 |
| s3_r5_g3_f3 | NW | course de dos + tourbillon | main D, écran D | (comme la référence) variante retouchée de s1_r5_g3_f3 : anneau tourbillon ajouté | **copie de s2_r5_g3_f3** (écart 6.1) — elle-même variante de s1_r5_g3_f3 |
| s3_r5_g3_f4 | NW | course de dos + tourbillon | main D, écran D | (comme la référence) variante retouchée de s1_r5_g3_f4 : anneau tourbillon ajouté (touche le bord droit) | **copie de s2_r5_g3_f4** (écart 5.6) — elle-même variante de s1_r5_g3_f4 |
| s3_r5_g4_f1 | NE | de dos + tourbillon | main D, écran D | (comme la référence) variante retouchée de s1_r5_g4_f1 : anneau tourbillon ajouté (touche le bord gauche) | **copie de s2_r5_g4_f1** (écart 5.9) — elle-même variante de s1_r5_g4_f1 |
| s3_r5_g4_f2 | E/SE | tourbillon : épée au-dessus de la tête + anneau rouge | deux mains | (comme la référence) nouveau ; l'anneau frôle les bords | **copie de s2_r5_g4_f2** (écart 6.6) — dessin propre à la planche 2 |
| s3_r5_g4_f3 | E/SE | garde horizontale + tourbillon | deux mains | (comme la référence) variante retouchée de s1_r5_g4_f3 : anneau tourbillon ajouté (touche le bord droit) | **copie de s2_r5_g4_f3** (écart 6.2) — elle-même variante de s1_r5_g4_f3 |
| s3_r5_g4_f4 | SE | garde basse + tourbillon | main D, écran G | (comme la référence) variante retouchée de s1_r5_g4_f4 : anneau tourbillon ajouté (touche les bords G et D) | **copie de s2_r5_g4_f4** (écart 6.1) — elle-même variante de s1_r5_g4_f4 |

### s3 rangée 6 — titre imprimé : g1 « INTERACT / CLIMB / LOOT », g2 « TAKE DAMAGE (HIT REACTION) », g3 « DEATH & KNOCKOUT »

Constat : g1 = interaction (nouveau) ; g2 = copie de la CHUTE s1_r6_g2 (titrée « dégâts ») ; g3 = copie de s1_r6_g3.

| case | dir. réelle | action / pose | épée | remarques | doublon |
|---|---|---|---|---|---|
| s3_r6_g1_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) pose de repos recopiée | **copie de s1_r6_g1_f1** (écart 9.5, via s2_r6_g1_f1) |
| s3_r6_g1_f2 | SE | accroupi, main lumineuse vers le sol (ramasser) | épée absente | nouveau | nouveau dessin (plus proche : s1_r2_g3_f4, écart 33.7) |
| s3_r6_g1_f3 | N | de dos, grimpe, bras levé (main lumineuse) | épée absente | nouveau ; direction différente de f2 | nouveau dessin (plus proche : s1_r1_g3_f4, écart 25.7) |
| s3_r6_g1_f4 | N | de dos, grimpe | épée absente | nouveau | nouveau dessin (plus proche : s1_r1_g3_f4, écart 25.4) |
| s3_r6_g2_f1 | S (léger SW) | repos garde basse | main D, écran G | (comme la référence) quasi identique à s1_r6_g1_f1 (redessiné) | **copie de s1_r6_g2_f1** (écart 10.0, via s2_r6_g2_f1) |
| s3_r6_g2_f2 | SE | chute en arrière (assis), tête vers la gauche | épée absente | (comme la référence) suite logique de s1_r6_g1_f3 | **copie de s1_r6_g2_f2** (écart 9.4, via s2_r6_g2_f2) |
| s3_r6_g2_f3 | SE | presque allongé sur le dos | épée absente | (comme la référence) cohérent | **copie de s1_r6_g2_f3** (écart 10.4, via s2_r6_g2_f3) |
| s3_r6_g2_f4 | SE | au sol sur le dos, tête à gauche — pose stable | épée absente | (comme la référence) bonne image finale de K.O. | **copie de s1_r6_g2_f4** (écart 9.6, via s2_r6_g2_f4) |
| s3_r6_g3_f1 | au sol | allongé sur le dos, tête à DROITE, épée tendue vers la gauche | main D | (comme la référence) orientation inversée par rapport à s1_r6_g2 ; épée réapparaît | **copie de s1_r6_g3_f1** (écart 8.7, via s2_r6_g3_f1) |
| s3_r6_g3_f2 | au sol | allongé, tête en bas à gauche (corps pivoté), sang | épée absente | (comme la référence) rotation incohérente avec f1 | **copie de s1_r6_g3_f2** (écart 10.7, via s2_r6_g3_f2) |
| s3_r6_g3_f3 | au sol | allongé, épée plantée dans le corps, sang | épée plantée | (comme la référence) contenu gore, orientation encore différente | **copie de s1_r6_g3_f3** (écart 8.0, via s2_r6_g3_f3) |
| s3_r6_g3_f4 | au sol | face contre terre, recouvert par la cape, sang | épée absente | (comme la référence) autre orientation | **copie de s1_r6_g3_f4** (écart 7.0, via s2_r6_g3_f4) |
| s3_r6_g4_f1 | — | case vide | — | — | — |
| s3_r6_g4_f2 | — | case vide | — | — | — |
| s3_r6_g4_f3 | — | case vide | — | — | — |
| s3_r6_g4_f4 | — | case vide | — | — | — |

## Synthèse des incohérences principales

1. **Étiquettes de direction fausses** : sur la planche 1, aucun groupe « NE » ne contient de vue de dos vers la droite exploitable (r1_g4 et r2_g4 = vues de face SE, r3_g4/r5_g4 = 1 image NE puis SE) ; « SE » de r4 (s1_r4_g2) est une vue de face S.
2. **Directions mélangées dans un groupe** : s1_r1_g1 et s1_r2_g1 passent de SW (f1-f2) à SE (f3-f4) ; s1_r3_g1, s1_r4_g1, s1_r5_g1, s1_r6_g1/g2 commencent tous par la même pose de repos S/SW recopiée ; s1_r4_g4 et s1_r5_g4 passent du dos (NE) à la face (E/SE).
3. **Épée** : changements de main sur les vues de dos (s1_r4_g3 f1, s2_r2_g3_f4, s2_r3_g3_f1, probablement s1_r3_g4_f1) ; épée qui disparaît (s1_r2_g4_f1, s1_r5_g3 f1-f2, s2_r3_g1 f2-f3, s2_r4_g2_f1, s3_r2_g3, s3_r2_g4_f4, tous les dégâts/chute s1_r6_g1 f2-f3 et s1_r6_g2 f2-f4) ; deux lames visibles (s1_r5_g4_f1).
4. **Échelle** : rangées 1-2 ≈ 101 px, rangées 3-6 ≈ 89-96 px (même pose comparée) : le repos et la marche sont ≈ 5-10 % plus grands que toutes les animations de combat.
5. **Planches 2 et 3** : ≈ 70 % des 196 cases non vides sont des copies (régénérées, jamais identiques au pixel) de la planche 1 ou de la planche 2, ≈ 20 % des variantes retouchées (effet ajouté, épée déplacée) et seulement 26 cases sont des dessins nouveaux ; plusieurs sont **placées dans une autre rangée/case** que l'original (s2_r2_g3/g4 = s1_r3_g3/g4, s2_r3_g3/g4 = s1_r4_g3/g4 + s1_r3_g4, s3_r2_g2 = copie décalée d'une case, s2_r6_g1_f4 = s1_r6_g2_f4) ; les titres de rangées ne correspondent pas au contenu (« WALK CYCLE » = repos de dos ; « RUN & SPRINT » / « RUN / SPRINT » = marche ; « TAKE DAMAGE » = chute K.O.).
6. **Design** : constant dans l'ensemble (capuche noire, visière rouge, épaulières d'acier à pointes, cape noire doublée de rouge, sangles croisées, lame rouge lumineuse). Écarts : dégâts/chute (s1_r6_g1 f2-f3, s1_r6_g2 f2-f4) avec capuche plus petite et sans écharpe ; repos « au fourreau » s3_r1_g2 avec silhouette plus fine, cape quasi absente de face et tabard rouge.
7. **Cadrage** : lame coupée par le bord haut (s1_r4_g1_f2), pointe/arc touchant les bords (s1_r4_g1 f1/f4, s1_r5_g4_f1, s2_r4_g4_f3), anneau du tourbillon coupé par les bords gauche/droit (s2_r5_g3_f4, s2_r5_g4 f1/f3/f4 et leurs copies s3), pieds à ≈ 4 px du bord bas sur les rangées 1-2 (ombre presque au bord). Les personnages des repos SW (s1_r1_g1 f1-f2, s1_r2_g1 f1-f2) sont décalés d'≈ 10 px vers la droite (lame à gauche) par rapport aux repos SE.

## Sélection proposée (détail dans `selection.json`)

| animation | dir. | cases (ordre de lecture) | images |
|---|---|---|---|
| repos | SW | s1_r1_g1_f1, s1_r1_g1_f2 | 2 |
| repos | SE | s1_r1_g2_f1 → f4 | 4 (quasi figé) |
| repos | NW | s1_r1_g3_f1, s1_r1_g3_f2 | 2 |
| repos | NE | — miroir de repos NW | (miroir) |
| marche | SW | s1_r2_g1_f1, s1_r2_g1_f2 | 2 |
| marche | SE | s1_r2_g2_f1 → f4 | 4 |
| marche | NW | s1_r2_g3_f1 → f4 | 4 |
| marche | NE | — miroir de marche NW | (miroir) |
| attaque | SE | s1_r5_g2_f1 → f4 | 4 |
| ultime | SE | s2_r5_g4_f2, f3, f4 | 3 |
| dégâts | SE | s1_r6_g1_f2, s1_r6_g1_f3 | 2 |
| K.O. | SE | s1_r6_g1_f3, s1_r6_g2_f2, s1_r6_g2_f3, s1_r6_g2_f4 | 4 |
| ruée (dash) | SE | s1_r5_g1_f2, f3, f4 | 3 |

## Rejetées

| rangée / groupe | raison |
|---|---|
| s1_r1_g1 f3-f4 | SE au milieu d'un groupe SW ; doublon de fait de s1_r1_g2 (déjà retenu). |
| s1_r1_g3 f3-f4 | f3 = vue de dos N avec l'épée à droite, f4 = intermédiaire N/NW avec cape différente : sautent par rapport à f1-f2. (f3 pourrait servir d'image fixe « N ».) |
| s1_r1_g4 | étiquette NE mais vues de face SE ; f1 = garde basse, f2-f4 = garde haute (deux poses). Garde haute SE (f2-f4) utilisable comme repos alternatif, mais non retenue pour garder la même pose que la marche SE. |
| s1_r2_g1 f3-f4 | SE au milieu d'un groupe SW. |
| s1_r2_g4 | f1 = vue de face sans épée ; f2-f4 = doublons de la marche SE (s1_r2_g2). Aucune marche NE. |
| s1_r3_g1 f1 | vue de face S, ne va pas avec la course SE f2-f4. |
| s1_r3 (course) | course SE cohérente (s1_r3_g1 f2-f4 + s1_r3_g2_f1) et course NW (s1_r3_g3) valables, mais non demandées ; échelle réduite (≈ 90 px) incompatible avec la marche (≈ 101 px). Réserve possible pour une course/dash. |
| s1_r3_g2 f2-f4 | épée qui saute de « traînante » à « devant » entre f1 et f2. |
| s1_r3_g4 | f1 = seule image NE (main douteuse), f2-f4 = SE. |
| s1_r4_g1 | vue de face S (pas SE) ; la lame ne passe jamais à droite alors que l'arc y est (f3-f4) ; lame coupée par le bord haut (f2). La version s1_r4_g1 f1-f3 + s2_r4_g1_f4 forme une frappe de face cohérente (S → SE) : meilleure alternative si l'on accepte une attaque de face. |
| s1_r4_g2 | vue de face S ; le coup va et vient gauche/droite (f2 droite, f3 gauche, f4 droite). |
| s1_r4_g3, s2_r3_g3, s2_r4_g3 (+ copies s3) | vues de dos N/NW, inutiles en combat (héros tourné vers la droite) ; main de l'épée inversée en f1. |
| s1_r4_g4 (+ s2_r4_g4, s2_r3_g4, s3) | f1 de dos NE, f2-f4 profil E dos visible. **Alternative d'attaque crédible** : s1_r4_g4_f4 → s1_r4_g4_f3 → s1_r4_g4_f2 → s2_r4_g4_f3 (armé derrière la tête, frappe, fin de coup vers le bas-droite), mais direction E/NE (dos montré) qui jure avec le repos SE de face ; non retenue. |
| s1_r5_g1 f1, s1_r6_g1 f1, s1_r6_g2 f1 | pose de repos recopiée en tête de rangée (S/SW), échelle réduite. |
| s1_r5_g3, s2_r5_g3 (+ s3) | course de dos NW (épée absente en f1-f2 ; tourbillon coupé par le bord en f4) : pas d'usage en combat vers la droite. |
| s1_r5_g4 | f1 de dos NE avec deux lames ; f2-f4 de face : groupe mixte. (s1_r5_g4 f2-f4 sont la base sans effet de l'ultime retenu.) |
| s2_r5_g4_f1 (+ s3) | de dos NE, contrairement à f2-f4. |
| s1_r6_g3 (+ copies) | mort « gore » : orientation du corps qui change à chaque image (tête à droite, puis en bas à gauche…), épée qui réapparaît puis se plante dans le corps ; ne prolonge pas la chute s1_r6_g2 (tête à gauche). |
| s2_r2_g3_f4, s3_r2_g2_f3 | course NW avec l'épée passée en main gauche. |
| s2_r3_g1 (roulade) + s3_r3_g1 | f2-f3 roulade vers la droite sans épée, f1 repos S, f4 course : roulade de 2 images seulement, épée qui disparaît. Alternative au dash si l'on veut une roulade. |
| s2_r4_g1_f4 | bonne image d'impact, mais seulement en complément de la frappe de face s1_r4_g1 (voir plus haut). |
| s2_r4_g2 (+ s3_r4_g2) | saut sans épée (f1), puis une image au sol (f2, copie) entre deux images aériennes ; seules f3-f4 (impact) se suivent. |
| s2_r5_g1, s2_r5_g2 (+ s3) | parade/blocage (pas demandé) ; s2_r5_g1 de face S, s2_r5_g2 = course avec étincelles. |
| s3_r1_g2 | repos épée au fourreau : design différent (silhouette fine, cape quasi absente, tabard) et f3 de dos N au milieu. |
| s3_r2_g2 | copies décalées d'une case mélangeant course NW (f1-f2), NW main gauche (f3) et NE (f4). |
| s3_r2_g3 | élan vers la gauche (f1) puis roulade vers la droite (f2-f3) puis salto (f4) : directions contradictoires, épée absente. |
| s3_r2_g4 | saut : l'arc part vers la droite (f2) mais le coup finit à gauche (f3) ; épée absente à la réception (f4). |
| s3_r3_g2_f3, s3_r3_g4_f3 | variantes de course avec un arc ajouté ; groupes par ailleurs déjà rejetés/hors besoin. |
| s3_r6_g1 | interaction : f2 accroupi de face, f3-f4 escalade de dos (N), épée absente. |
| rangée 6 groupe 4 (×3), s1_r6_g1_f4 | cases vides. |
