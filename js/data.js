// Données de jeu : héros, compétences, monstres, objets, étages, décors.
// Tout l'équilibrage se règle ici.
(function (G) {
  G.TW = 64; G.TH = 32;          // taille d'une tuile isométrique (unités monde)
  G.WALL_H = 76; G.FRONT_H = 12; // hauteur des murs du fond / des murets de devant

  // ---- Héros ----
  // size = hauteur visuelle à l'écran (unités monde) ; les sprites sont mis à l'échelle dessus.
  G.HEROES = {
    // Le Slayer (héros principal) : planches isométriques en 4 diagonales (se, sw, ne, nw ; ne = miroir de nw),
    // attaque, ultime et K.O. tournés vers la droite. Pas d'animation de dégâts (flash sur le repos).
    // Images choisies et réglées dans art/slayer/ (catalogue.md, anims.json), atlas : tools/slayer/build.py.
    slayer: {
      name: 'Slayer', role: 'Lame des ombres', color: '#d0263a', size: 66,
      base: { hp: 180, mp: 60, atk: 24, mag: 12, def: 8, spd: 13, crit: 0.16 },
      anims: { idle: 'slayer_idle_se', run: 'slayer_walk_se', attack: 'slayer_attack_se', ult: 'slayer_ult_se', down: 'slayer_ko_se' },
      dirAnims: { idle: 'slayer_idle', run: 'slayer_walk', dash: 'slayer_dash' },
      diag: true, // directions diagonales (voir explore.js)
      fps: { idle: 4, run: 8, attack: 8, ult: 6, down: 8 },
      skills: ['entaille', 'elan'], ult: 'lame', portrait: 'portrait_slayer',
    },
    // Asher : mis de côté (hors équipe). Pour le remettre : le placer en tête de G.PARTY_ORDER.
    // Asher : planches HD en 4 directions (repos qui respire + marche), attaque, ultime, dégâts et K.O. de profil.
    // Une animation de combat absente est simulée à partir du repos (voir combat.js).
    asher: {
      name: 'Asher', role: 'Lame écarlate', color: '#e2343f', size: 66,
      base: { hp: 180, mp: 60, atk: 24, mag: 12, def: 8, spd: 13, crit: 0.16 },
      anims: { idle: 'asher_idle_e', run: 'asher_walk_e', attack: 'asher_attack_e', ult: 'asher_ult_e', hurt: 'asher_hurt_e', down: 'asher_ko_e' },
      // dirAnims : préfixe des sprites directionnels (_s, _e, _n, _w) utilisés en exploration
      dirAnims: { idle: 'asher_idle', run: 'asher_walk' },
      fps: { idle: 4 }, // respiration en 4 images : plus lente que le repos par défaut du combat
      skills: ['entaille', 'elan'], ult: 'lame', portrait: 'portrait_asher',
    },
    elena: {
      name: 'Elena', role: 'Paladine', color: '#e3b45a', size: 62,
      base: { hp: 245, mp: 45, atk: 21, mag: 9, def: 14, spd: 9, crit: 0.08 },
      anims: { idle: 'elena_idle', run: 'elena_walk', attack: 'elena_attack', cast: 'elena_attack', ult: 'elena_attack', hurt: 'elena_idle', down: 'elena_idle' },
      skills: ['fracas', 'egide'], ult: 'jugement', portrait: 'portrait_elena',
    },
    soren: {
      name: 'Soren', role: 'Mage runique', color: '#4fe0e6', size: 62,
      base: { hp: 140, mp: 95, atk: 11, mag: 27, def: 6, spd: 11, crit: 0.10 },
      anims: { idle: 'soren_idle', run: 'soren_run', attack: 'soren_cast', cast: 'soren_cast', ult: 'soren_cast', hurt: 'soren_idle', down: 'soren_idle' },
      skills: ['runes', 'sceau'], ult: 'corbeau', portrait: 'portrait_soren',
    },
  };
  G.PARTY_ORDER = ['slayer', 'elena', 'soren'];
  G.statAt = (base, lvl) => ({
    hp: Math.round(base.hp * (1 + 0.13 * (lvl - 1))),
    mp: Math.round(base.mp * (1 + 0.08 * (lvl - 1))),
    atk: Math.round(base.atk * (1 + 0.11 * (lvl - 1))),
    mag: Math.round(base.mag * (1 + 0.11 * (lvl - 1))),
    def: Math.round(base.def * (1 + 0.09 * (lvl - 1))),
    spd: base.spd + Math.floor((lvl - 1) / 4),
    crit: base.crit,
  });
  G.xpFor = (lvl) => Math.round(28 * Math.pow(lvl, 1.55));

  // ---- Compétences ----
  // target: enemy | enemies | allies | ally_low | self
  // kind: phys | mag | heal | buff
  G.SKILLS = {
    attack:   { name: 'Attaque', kind: 'phys', target: 'enemy', mult: 1.0, mp: 0, anim: 'attack', fx: 'slash' },
    entaille: { name: 'Entaille Ombre', kind: 'phys', target: 'enemy', mult: 1.35, mp: 14, anim: 'attack', fx: 'shadow', status: { bleed: 3 }, chance: 0.9, icon: 'icon_entaille', desc: 'Frappe + saignement', tag: 'Saignement' },
    elan:     { name: 'Élan Spectral', kind: 'phys', target: 'random', hits: 3, mult: 0.62, mp: 24, anim: 'attack', fx: 'spectral', icon: 'icon_elan', desc: '3 coups rapides', tag: '3 coups' },
    lame:     { name: 'Lame Fantôme', kind: 'phys', target: 'enemies', mult: 2.1, mp: 0, anim: 'ult', fx: 'phantom', critBonus: 0.35, ult: true, desc: 'Ultime : tous les ennemis' },
    fracas:   { name: 'Fracas Sacré', kind: 'phys', target: 'enemy', mult: 1.55, mp: 12, anim: 'attack', fx: 'holy', status: { stun: 1 }, chance: 0.35, desc: 'Lourd, peut étourdir', tag: 'Étourdit' },
    egide:    { name: 'Égide', kind: 'buff', target: 'allies', mp: 18, anim: 'cast', fx: 'shield', status: { shield: 2 }, desc: 'Équipe : -40 % dégâts', tag: 'Protège tous' },
    jugement: { name: 'Jugement Solaire', kind: 'phys', target: 'enemies', mult: 1.6, mp: 0, anim: 'ult', fx: 'holy', healAll: 0.18, ult: true, desc: 'Ultime : dégâts + soin' },
    runes:    { name: 'Invocation Runique', kind: 'mag', target: 'enemies', mult: 1.05, mp: 20, anim: 'cast', fx: 'rune', desc: 'Magie sur tous', tag: 'Tous ennemis' },
    sceau:    { name: 'Sceau de Guérison', kind: 'heal', target: 'allies', mult: 0.24, mp: 26, anim: 'cast', fx: 'heal', cleanse: true, desc: 'Soin + purge', tag: 'Soigne tous' },
    corbeau:  { name: 'Corbeau des Ombres', kind: 'mag', target: 'random', hits: 5, mult: 0.75, mp: 0, anim: 'ult', fx: 'raven', revive: 0.35, ult: true, desc: 'Ultime : 5 piqués + réanimation' },
    defend:   { name: 'Défense', kind: 'buff', target: 'self', mp: 0, anim: 'idle', fx: 'guard', status: { guard: 1 } },
  };

  // ---- Monstres ----
  // facing de la planche résolu par le chargeur ; size = hauteur visuelle.
  G.ENEMIES = {
    hound: {
      name: 'Chien des Enfers', size: 46, portrait: 'portrait_hound',
      base: { hp: 72, atk: 16, mag: 6, def: 4, spd: 14, crit: 0.1 }, xp: 14, gold: [4, 9],
      anims: { idle: 'hound_idle', run: 'hound_run', attack: 'hound_attack', death: 'hound_death' },
      moves: [{ name: 'Morsure', kind: 'phys', target: 'enemy', mult: 1.0, status: { bleed: 2 }, chance: 0.35, w: 3 }, { name: 'Curée', kind: 'phys', target: 'enemy', mult: 1.3, w: 1 }],
      tint: '#7a3bd1',
    },
    hoplite: {
      name: 'Hoplite Déchu', size: 78,
      base: { hp: 115, atk: 18, mag: 4, def: 11, spd: 8, crit: 0.08 }, xp: 18, gold: [6, 12],
      anims: { idle: 'hoplite_idle', run: 'hoplite_walk', attack: 'hoplite_attack', death: 'hoplite_death' },
      moves: [{ name: 'Estoc', kind: 'phys', target: 'enemy', mult: 1.2, w: 3 }, { name: 'Phalange', kind: 'buff', target: 'self', status: { guard: 2 }, w: 1 }],
      tint: '#d4a43a',
    },
    gorgon: {
      name: 'Gorgone des Abysses', size: 76,
      base: { hp: 96, atk: 10, mag: 23, def: 6, spd: 10, crit: 0.1 }, xp: 26, gold: [10, 18],
      anims: { idle: 'gorgon_idle', run: 'gorgon_move', attack: 'gorgon_attack', death: 'gorgon_death' },
      moves: [{ name: 'Souffle de Pierre', kind: 'mag', target: 'enemy', mult: 1.15, status: { stun: 1 }, chance: 0.3, w: 2, fx: 'beam' }, { name: 'Regard', kind: 'mag', target: 'enemies', mult: 0.6, w: 1, fx: 'beam' }],
      tint: '#47c7d8',
    },
    minotaur: {
      name: "Minotaure de l'Ombre", size: 88,
      base: { hp: 210, atk: 28, mag: 4, def: 12, spd: 7, crit: 0.12 }, xp: 42, gold: [16, 28],
      anims: { idle: 'minotaur_idle', run: 'minotaur_run', attack: 'minotaur_attack', death: 'minotaur_death' },
      moves: [{ name: 'Fracas', kind: 'phys', target: 'enemies', mult: 0.75, w: 2 }, { name: 'Charge', kind: 'phys', target: 'enemy', mult: 1.55, status: { bleed: 2 }, chance: 0.5, w: 2 }],
      tint: '#9b54ff',
    },
    // ---- Boss ----
    cerberus: {
      name: "Cerbère de l'Enfer", size: 124, boss: true,
      base: { hp: 980, atk: 25, mag: 23, def: 10, spd: 12, crit: 0.12 }, xp: 260, gold: [120, 160],
      anims: { idle: 'cerberus_idle', run: 'cerberus_move', attack: 'cerberus_attack', special: 'cerberus_special', death: 'cerberus_death' },
      moves: [{ name: 'Triple Morsure', kind: 'phys', target: 'random', hits: 3, mult: 0.6, status: { bleed: 2 }, chance: 0.4, w: 3 }, { name: "Souffle d'Ombre", kind: 'mag', target: 'enemies', mult: 0.9, status: { poison: 3 }, chance: 0.6, w: 2, anim: 'special', fx: 'breath' }],
    },
    titan: {
      name: "Titan de l'Ombre", size: 146, boss: true,
      base: { hp: 1550, atk: 37, mag: 12, def: 18, spd: 7, crit: 0.1 }, xp: 420, gold: [200, 260],
      anims: { idle: 'titan_idle', run: 'titan_move', attack: 'titan_attack', special: 'titan_special', death: 'titan_death' },
      moves: [{ name: "Fracas de l'Épée", kind: 'phys', target: 'enemy', mult: 1.75, w: 3 }, { name: "Séisme d'Ombre", kind: 'phys', target: 'enemies', mult: 0.85, status: { stun: 1 }, chance: 0.3, w: 2, anim: 'special', fx: 'quake' }],
    },
    lich: {
      name: 'Souverain des Morts', size: 126, boss: true,
      base: { hp: 1400, atk: 20, mag: 34, def: 10, spd: 11, crit: 0.1 }, xp: 560, gold: [260, 320],
      anims: { idle: 'lich_idle', run: 'lich_move', attack: 'lich_attack', special: 'lich_special', death: 'lich_death' },
      moves: [{ name: "Entaille de l'Âme", kind: 'mag', target: 'enemy', mult: 1.3, drain: 0.5, w: 3 }, { name: 'Nécromancie', kind: 'mag', target: 'enemies', mult: 0.8, status: { poison: 3 }, chance: 0.5, w: 2, anim: 'special', fx: 'necro' }],
    },
    centaur: {
      name: "Général Centaure", size: 138, boss: true,
      base: { hp: 1850, atk: 36, mag: 10, def: 16, spd: 13, crit: 0.14 }, xp: 720, gold: [320, 400],
      anims: { idle: 'centaur_idle', run: 'centaur_move', attack: 'centaur_attack', death: 'centaur_death' },
      moves: [{ name: 'Balayage de Hallebarde', kind: 'phys', target: 'enemies', mult: 0.95, status: { bleed: 2 }, chance: 0.35, w: 2 }, { name: 'Charge du Général', kind: 'phys', target: 'enemy', mult: 1.7, w: 3 }],
    },
  };

  // ---- Objets ----
  G.ITEMS = {
    potion: { name: 'Potion', desc: 'Rend 45 % des PV à l’allié le plus blessé', price: 20 },
    ether:  { name: 'Éther', desc: 'Rend 40 PM à toute l’équipe', price: 35 },
    phenix: { name: 'Plume de Phénix', desc: 'Relève un allié à 50 % PV', price: 60 },
    bombe:  { name: 'Bombe Runique', desc: 'Inflige de lourds dégâts à tous les ennemis', price: 45 },
  };

  // ---- Étages ----
  // Tous les 3 étages : un boss. Ensuite le cycle reprend, plus dur.
  G.floorInfo = function (n) {
    const cycle = Math.floor((n - 1) / 12);
    const k = ((n - 1) % 12) + 1;
    const bosses = { 3: 'cerberus', 6: 'titan', 9: 'lich', 12: 'centaur' };
    const pools = [['hound', 'hoplite'], ['hound', 'hoplite', 'gorgon'], ['hound', 'hoplite', 'gorgon', 'minotaur'], ['hoplite', 'gorgon', 'minotaur']];
    return {
      n, boss: bosses[k] || null,
      pool: pools[Math.min(3, Math.floor((k - 1) / 3))],
      scale: 1 + 0.17 * (n - 1) + cycle * 0.5,
      title: 'Labyrinthe de Tartare - Étage ' + n,
    };
  };

  // ---- Décors ----
  // fp = largeur d'emprise au sol (en tuiles) : sert à mettre chaque décor à l'échelle de la grille.
  // block = bloque le passage. light = source lumineuse [couleur, rayon en tuiles].
  G.PROPS = {
    portal:          { fp: 1.7, block: true, light: ['#9d5cff', 5.5] },
    statue_titan:    { fp: 1.25, block: true },
    statue_angel:    { fp: 1.1, block: true },
    statue_throne:   { fp: 1.2, block: true },
    statue_cerberus: { fp: 1.4, block: true },
    head_horned:     { fp: 1.3, block: true },
    head_helm:       { fp: 1.1, block: true },
    hand_sword:      { fp: 1.1, block: true },
    column:          { fp: 0.85, block: true },
    column_broken:   { fp: 0.8, block: true },
    column_fallen:   { fp: 1.3, block: true },
    rune_pillar:     { fp: 0.75, block: true, light: ['#3fd6ff', 2.6] },
    pillar_ruin:     { fp: 0.9, block: true },
    altar:           { fp: 1.45, block: true },
    altar_bloody:    { fp: 1.45, block: true, light: ['#ffa84a', 2.6] },
    pedestal:        { fp: 0.6, block: true },
    sarcophagus:     { fp: 1.35, block: true },
    sarcophagus_open:{ fp: 1.35, block: true },
    obelisk:         { fp: 0.7, block: true },
    stele_purple:    { fp: 0.7, block: true, light: ['#b46bff', 2] },
    stele_blue:      { fp: 0.7, block: true, light: ['#4fd2ff', 2] },
    stele_purple2:   { fp: 0.7, block: true, light: ['#b46bff', 2] },
    gravestone:      { fp: 0.7, block: true },
    stele_broken:    { fp: 0.7, block: true },
    chest:           { fp: 0.8, block: true },
    chest_gold:      { fp: 0.8, block: true },
    chest_dark:      { fp: 0.8, block: true },
    chest_open:      { fp: 0.8, block: true },
    amphora:         { fp: 0.42, block: true },
    urn:             { fp: 0.42, block: true },
    urn_broken:      { fp: 0.5, block: false },
    urn_coins:       { fp: 0.7, block: false },
    barrel:          { fp: 0.55, block: true },
    barrel_blood:    { fp: 0.55, block: true },
    crate:           { fp: 0.75, block: true },
    crate_broken:    { fp: 0.75, block: false },
    lectern:         { fp: 0.65, block: true },
    bench_broken:    { fp: 1.0, block: true },
    well_purple:     { fp: 1.05, block: true, light: ['#c06bff', 3.2] },
    blood_fountain:  { fp: 1.05, block: true },
    cage:            { fp: 0.6, block: true },
    brazier_blue:    { fp: 0.6, block: true, light: ['#5aa8ff', 3.6], flame: '#7cc4ff' },
    brazier_purple:  { fp: 0.6, block: true, light: ['#b45cff', 3.6], flame: '#d08cff' },
    brazier_hanging: { fp: 0.6, block: true, light: ['#ff9a3c', 3.2], flame: '#ffb04a' },
    torch_wall:      { fp: 0.3, wall: true, light: ['#ff9a3c', 3.4], flame: '#ffb04a' },
    torch_unlit:     { fp: 0.3, wall: true },
    candelabra:      { fp: 0.5, block: true, light: ['#ffc46b', 2.6], flame: '#ffd27a' },
    crystal_purple:  { fp: 0.75, block: true, light: ['#b45cff', 2.4] },
    crystal_blue:    { fp: 0.75, block: true, light: ['#4fd2ff', 2.4] },
    crystal_amber:   { fp: 0.75, block: true, light: ['#ffb34a', 2.4] },
    spikes:          { fp: 0.95, flat: true },
    spike_fence:     { fp: 1.0, block: true },
    stalagmite:      { fp: 0.8, block: true },
    rocks:           { fp: 0.8, block: true },
    rocks2:          { fp: 0.8, block: true },
    crystal_rock:    { fp: 0.8, block: true },
    rubble:          { fp: 0.9, flat: true },
    thorns:          { fp: 0.85, flat: true },
    mushrooms:       { fp: 0.5, flat: true, light: ['#a86bff', 1.4] },
    stump:           { fp: 0.7, block: true },
    blood_1:         { fp: 0.9, flat: true },
    blood_2:         { fp: 0.8, flat: true },
    blood_3:         { fp: 0.7, flat: true },
    blood_4:         { fp: 0.6, flat: true },
    skeleton:        { fp: 1.0, flat: true },
    skulls:          { fp: 0.6, flat: true },
    bones_pile:      { fp: 0.9, flat: true },
    minotaur_corpse: { fp: 1.6, flat: true },
    beast_corpse:    { fp: 1.4, flat: true },
    weapons_ground:  { fp: 0.9, flat: true },
    sword_stuck:     { fp: 0.55, block: true },
    ritual_circle:   { fp: 3.2, flat: true },
    trapdoor:        { fp: 0.9, flat: true },
    pit:             { fp: 1.0, flat: true },
    pressure_plate:  { fp: 0.8, flat: true },
  };
})(window.G);
