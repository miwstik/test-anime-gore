# Asher : images du jeu

- `planches/` : tes planches d'origine, telles que générées dans Gemini. `idle_corrige.webp` est le repos avec la cotte de mailles ajoutée par `tools/mail.py` (c'est lui que le jeu utilise).
- `decoupes/hd/` : chaque image découpée en pleine résolution, fond transparent, sans cadre ni texte. Utile comme référence dans Gemini.
- `decoupes/jeu/` : les mêmes images à la taille utilisée dans le jeu (environ 250 px de haut).
- `decoupes/portrait.png` : le portrait du HUD.

Les images d'une même animation sont alignées : les pieds restent au même endroit d'une image à l'autre.
Tout est régénéré par `tools/build.py` (lancé depuis `tools/`) à chaque nouvelle planche.
