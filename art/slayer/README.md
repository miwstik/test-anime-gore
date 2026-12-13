# Slayer (héros principal) : images du jeu

Chaîne de fabrication, dans l'ordre (scripts dans `tools/slayer/`, à lancer depuis ce dossier) :

1. `planches/` : les 3 planches d'origine (opaques). Grille et identifiants des cases : `GRILLE.md`.
2. `cut.py` → `cells/` : chaque case détourée (fond, liserés et ombre au sol retirés, lueurs en semi-transparence).
3. `catalogue.md` / `selection.json` : direction réelle, pose et défauts de chaque case ; animations cohérentes retenues.
4. `anims.json` (+ `ANIMATION.md`, aperçus : `anim_check.py`) : images, ordre, recalage, échelle, ancre et vitesse de chaque animation.
   Les clés qui commencent par `_` sont des notes ou des variantes de repli, ignorées par le build.
5. `build.py` → `assets/slayer_0.webp` + entrées `slayer_*` et `portrait_slayer` dans `assets/actors.json`.

Pour changer une animation : modifier `anims.json`, relancer `python3 build.py`.
Le jeu utilise les noms `slayer_<anim>_<dir>` (dir = se, sw, ne, nw), voir `js/data.js`.
