# Asher : style Gemini (Nano Banana 3)

Ce fichier explique comment générer de nouvelles planches d'Asher dans Gemini. Elles doivent garder le même personnage, la même échelle et le même format que les planches déjà dans le jeu, pour s'intégrer sans retouche.

Les prompts sont en anglais, parce que Gemini les suit plus précisément ainsi.

---

## 1. Créer le style `@asher` (une seule fois)

Dans Gemini, crée un **style enregistré**. Avec Nano Banana 3, un style regroupe des images de référence, une palette et une description, et on l'appelle ensuite par `@nom`.

Le nom exact du menu peut varier selon la version de l'app. Cherche « Styles » ou « Enregistrer comme style ».

**Images de référence** (4 maximum pour un personnage) :

1. La planche **repos 4 directions**, la dernière version (cases S, E, O, N).
2. La planche **marche Est**.
3. La planche **marche Sud**.
4. La planche **marche Nord**.

**Palette** (relevée sur tes planches) :

| Rôle | Hex |
|---|---|
| Contour / encre | `#0c0408` |
| Tissu sombre, manteau | `#27141a` |
| Cuir des sangles | `#3e2626` |
| Cuir clair, fourreau | `#5a413e` |
| Écharpe, cheveux (sombre) | `#681423` |
| Écharpe, cheveux (clair) | `#aa2535` |
| Runes et halo de l'épée | `#e2394b` |
| Acier, épaulières | `#735e5c` |
| Reflets de l'acier | `#aa837e` |
| Peau | `#eab273` |

**Description du style** (à coller telle quelle) :

```
Asher, the protagonist of a dark-fantasy isometric dungeon RPG. HD 2D pixel art, crisp dark outlines (#0c0408), cel shading with 2-3 tones per material, no blur, no painterly gradients.
Young swordsman, slim build, realistic-anime proportions about 6 heads tall (NOT chibi), spiky dark crimson hair, red eyes, small scar on the cheek, long crimson scarf with torn ends, black padded coat with torn hem, crossed brown leather straps and belt pouches, chainmail under the coat, worn steel pauldrons with engravings, fingerless gloves, steel greaves, brown boots, empty scabbard on the left hip.
Weapon: a large dark steel sword held in his RIGHT hand, with glowing crimson runes along the blade and a soft red flame-like glow (#e2394b) around it.
Palette: #0c0408 #27141a #3e2626 #5a413e #681423 #aa2535 #e2394b #735e5c #aa837e #eab273.
Light from the top-left, no cast shadow on the ground.
```

---

## 2. Format obligatoire de chaque planche

Mon outil de découpe (`tools/build.py`) attend exactement le format des planches de marche :

- Image **carrée 2000 × 2000**, **fond transparent**.
- **4 cases côte à côte**, mêmes positions et mêmes cadres que les planches de marche (cadres, titre et numéros sont acceptés : je les efface).
- Asher dessiné **à la même taille que dans la marche** : même hauteur de la tête aux pieds, pieds sur la même ligne au bas de chaque case.
- L'épée et son halo restent **dans la case**, ou ne la dépassent que légèrement, sans toucher la case voisine.
- **Profil droit (Est)** pour tout ce qui sert en combat : les héros regardent vers la droite.
- Rien d'autre dans l'image : pas de sol, pas d'ombre portée, pas de décor, pas d'effet détaché loin du personnage.

Bloc à ajouter à la fin de chaque prompt :

```
Format: square 2000x2000 sprite sheet, transparent background, exactly 4 frames side by side in equal cells, same layout, frame brackets and scale as the reference walk sheets. Asher must be the exact same size as in the walk sheets (same head-to-toe height), feet on the same baseline in every cell. Keep the sword and its glow inside its own cell. Same character design, outfit, colors and sword in every frame; only the pose changes. No ground, no cast shadow, no background, no extra characters, no motion lines outside the cell.
```

---

## 3. Planches à générer, par ordre d'utilité

Chaque planche remplace la fente provisoire de l'animation correspondante.

### A. Attaque (attaque de base, Entaille Ombre, Élan Spectral)

```
@asher Combat attack animation, right profile (facing east), 4 frames:
F-01 anticipation: weight on the back foot, sword raised behind the right shoulder, scarf trailing;
F-02 swing: body twisting forward, sword sweeping down diagonally in front of him, runes flaring;
F-03 impact: lunge forward on the front foot, arm fully extended, blade low in front, strongest red glow;
F-04 recovery: returning to a guard stance, sword lowered at his side.
[+ format block]
```

### B. Ultime (Lame Fantôme)

```
@asher Ultimate attack animation, right profile (facing east), 4 frames:
F-01 sword held vertically in front of the face with both hands, crimson runes blazing, scarf lifted by an aura;
F-02 crouching low, sword drawn back horizontally, red flame-like aura around the body;
F-03 explosive forward slash, blade extended far ahead at shoulder height, aura streaming behind;
F-04 kneeling finish pose, sword planted at his side, glow fading.
[+ format block]
```

### C. Dégâts

```
@asher Hurt reaction animation, right profile (facing east), 4 frames:
F-01 hit: torso jerks backwards, head turned away, eyes shut;
F-02 stagger: one step back, sword arm swinging out;
F-03 bracing: knees bent, catching his balance;
F-04 back to guard stance, sword ready.
[+ format block]
```

### D. K.O.

```
@asher Knockout animation, right profile (facing east), 4 frames:
F-01 hit hard, back arched, sword slipping from the hand;
F-02 falling to one knee;
F-03 collapsing forward onto his hands;
F-04 lying on the ground face down, sword on the floor beside him.
For the last frame, keep his feet on the same baseline as the other frames.
[+ format block]
```

### E. Facultatif : respiration au repos

Ces planches donnent vie au repos, qui n'a aujourd'hui qu'une image par direction. Fais une planche par direction (S, E, O, N) :

```
@asher Idle breathing animation, [south/front | east/right profile | west/left profile | north/back] view, 4 frames: same standing pose as the reference idle sheet, chest rising and falling very slightly, scarf ends and hair moving gently, sword glow pulsing softly. The silhouette must stay almost identical from frame to frame (no stepping, no turning).
[+ format block]
```

---

## 4. Avant de m'envoyer une planche

- [ ] Même visage, même épée **dans la main droite**, même écharpe sur toutes les cases.
- [ ] Taille identique à la marche : place-la à côté d'une planche de marche pour comparer.
- [ ] Fond vraiment transparent. L'app peut l'afficher en blanc : ce n'est pas grave, je le vérifie de mon côté.
- [ ] L'épée ne déborde pas dans la case voisine.

Si une case est ratée, demande la correction sur cette case seulement, une modification à la fois. Par exemple : `Redo only frame F-03: ...`.

## 5. Intégration (côté code)

Les planches sources sont dans `art/asher/planches/` (une planche par animation : `idle`, `walk_s/e/w/n`, `attack_e`, `ult_e`…). Ensuite, depuis le dossier `tools/`, on lance `python3 build.py`. Le script refait `assets/asher_0.webp` et les entrées `asher_*` de `assets/actors.json`, toujours à l'échelle de la marche.

Pour une nouvelle animation de combat, il suffit d'ajouter sa planche dans `build.py`, puis son nom dans `anims` d'Asher (`js/data.js`) : `attack`, `ult`, `hurt` ou `down`. La fente provisoire disparaît alors d'elle-même.
