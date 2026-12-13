// Boucle principale, état de partie, entrées, transitions et sauvegarde.
(function (G) {
  const SAVE = 'tartarus-save-v1';
  const cvs = document.getElementById('game');
  const ctx = cvs.getContext('2d');
  let W = 0, H = 0, DPR = 1;
  G.mode = 'loading';

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cvs.width = Math.round(W * DPR); cvs.height = Math.round(H * DPR);
    cvs.style.width = W + 'px'; cvs.style.height = H + 'px';
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  }
  window.addEventListener('resize', resize); resize();

  // ---------- état ----------
  G.newState = function () {
    const heroes = {};
    for (const id of G.PARTY_ORDER) { const st = G.statAt(G.HEROES[id].base, 1); heroes[id] = { lvl: 1, xp: 0, hp: st.hp * 10, mp: st.mp, ult: 0 }; }
    return { floor: 1, seed: (Math.random() * 1e9) | 0, gold: 30, shards: 0, stamina: 100, key: false, heroes, items: { potion: 3, ether: 1, phenix: 1, bombe: 1 }, auto: false, speed2x: false, killed: [], used: [], sound: true };
  };
  G.heroMax = (id) => { const st = G.statAt(G.HEROES[id].base, G.state.heroes[id].lvl); return { hp: st.hp * 10, mp: st.mp }; };
  G.save = function () { G.store.set(SAVE, G.state); };
  G.hasSave = () => !!G.store.get(SAVE);

  // ---------- étage ----------
  G.loadFloor = function () {
    const st = G.state;
    const m = G.genFloor(st.floor, st.seed);
    m.decals = [];
    // ré-appliquer la progression sauvegardée
    st.killed.forEach((i) => { const e = m.enemies[i]; if (e) { e.dead = true; addCorpse(m, e); } });
    m.enemies.forEach((e, i) => (e.idx = i));
    m.props.forEach((p, i) => (p.idx = i));
    st.used.forEach((i) => { const p = m.props[i]; if (p) consumeProp(m, p, true); });
    m.enemies = m.enemies.filter((e) => !e.dead);
    if (m.info.boss && st.bossDown === st.floor) G.spawnBossPortal(m);
    if (m.portal) m.portal.glint = true;
    G.map = m;
    G.Explore.init(m);
    updatePortalLight();
    G.UI.quest();
  };
  function updatePortalLight() {
    const m = G.map; if (!m.portal) return;
    const L = m.lights.find((l) => l.prop === m.portal);
    const open = G.state.key || m.info.boss;
    if (L) { L.i = open ? 1 : 0.35; L.gi = open ? 0.35 : 0.08; L.r = open ? 6 : 3; }
  }
  function addCorpse(m, e) {
    const d = G.ENEMIES[e.type];
    const name = d.anims.death, sc = d.size / G.sprH(d.anims.idle), face = e.face, seed = (e.x * 7 + e.y * 13) | 0;
    const pool = ['blood_1', 'blood_2', 'blood_3'][seed % 3];
    m.decals.push({ x: e.x, y: e.y, draw(c, sx, sy) {
      const pd = G.spr(pool);
      if (pd) G.drawSpr(c, pool, 0, sx, sy + 2, (e.boss ? 2.2 : 1.1) * G.TW / (pd.fw || pd.frames[0][2]), null, 0.95);
      if (!G.drawSpr(c, name, G.nFrames(name) - 1, sx, sy, sc, face, 1)) { c.fillStyle = 'rgba(110,8,12,0.8)'; c.beginPath(); c.ellipse(sx, sy, 22, 9, 0, 0, 7); c.fill(); }
    } });
  }

  // ---------- interactions ----------
  function loot(scale) {
    const st = G.state, got = [];
    const gold = Math.round((18 + Math.random() * 30) * scale); st.gold += gold; got.push(gold + ' or');
    if (Math.random() < 0.6) { st.items.potion++; got.push('Potion'); }
    if (Math.random() < 0.3) { st.items.ether++; got.push('Éther'); }
    if (Math.random() < 0.12) { st.items.phenix++; got.push('Plume de Phénix'); }
    if (Math.random() < 0.2) { st.items.bombe++; got.push('Bombe Runique'); }
    if (Math.random() < 0.15) { st.shards++; got.push("Éclat d'âme"); }
    return got;
  }
  function consumeProp(m, p, silent) {
    const swap = { chest: 'chest_open', chest_gold: 'chest_open', chest_dark: 'chest_open', sarcophagus: 'sarcophagus_open', crate: 'crate_broken', urn: 'urn_broken', amphora: 'urn_broken', barrel: 'crate_broken' };
    if (p.interact && p.interact.type === 'break') {
      p.name = swap[p.name] || 'rubble';
      for (const [cx, cy] of p.cells) m.block[cy * m.w + cx] = 0;
      p.flat = !!(G.PROPS[p.name] && G.PROPS[p.name].flat) || p.name === 'crate_broken' || p.name === 'urn_broken';
    } else if (swap[p.name]) p.name = swap[p.name];
    if (p.interact && p.interact.type === 'altar') G.state.key = true;
    p.interact = null; p.glint = false;
    if (G.Explore.target === p) G.Explore.target = null;
  }

  G.interact = function () {
    if (G.mode !== 'explore') return;
    const p = G.Explore.target; if (!p || !p.interact) return;
    const st = G.state, m = G.map, it = p.interact, sc = m.info.scale;
    const use = () => { if (!st.used.includes(p.idx)) st.used.push(p.idx); consumeProp(m, p); G.save(); };
    switch (it.type) {
      case 'portal':
        if (!st.key && !m.info.boss) { G.sfx('deny'); G.UI.toast('Le portail est scellé : trouvez la clé des ombres.'); return; }
        G.sfx('portal'); G.nextFloor(); return;
      case 'altar':
        use(); G.sfx('chest'); updatePortalLight(); G.UI.quest();
        G.UI.dialog('Clé des ombres', "Sous les ossements, une clé d'obsidienne pulse d'une lueur violette. Le portail runique de cet étage peut désormais s'ouvrir.");
        return;
      case 'chest': { use(); G.sfx('chest'); G.UI.toast('Trouvé : ' + loot(sc).join(', ')); return; }
      case 'break': {
        use(); G.sfx('break');
        if (Math.random() < 0.45) { const g = Math.round((3 + Math.random() * 8) * sc); st.gold += g; G.sfx('coin'); G.UI.toast('+' + g + ' or'); }
        else if (Math.random() < 0.15) { st.items.potion++; G.UI.toast('Trouvé : Potion'); }
        return;
      }
      case 'sarco': {
        use(); G.sfx('break');
        const r = Math.random();
        if (r < 0.45) G.UI.toast('Trouvé : ' + loot(sc).join(', '));
        else if (r < 0.75) {
          G.UI.toast('Un mort se relève !');
          const e = { type: 'hoplite', group: ['hoplite', 'hoplite'], x: G.Explore.p.x, y: G.Explore.p.y, idx: -1 };
          setTimeout(() => G.startEncounter(e, true), 500);
        } else G.UI.toast('Poussière et ossements…');
        return;
      }
      case 'well': {
        use(); for (const id of G.PARTY_ORDER) st.heroes[id].mp = G.heroMax(id).mp; G.sfx('heal');
        G.UI.toast('Le puits murmure : PM de l’équipe restaurés'); return;
      }
      case 'fountain': {
        use(); for (const id of G.PARTY_ORDER) { const mx = G.heroMax(id).hp; st.heroes[id].hp = Math.min(mx, Math.max(st.heroes[id].hp, 1) + Math.round(mx * 0.5)); } G.sfx('heal');
        G.UI.toast('Le sang tiède referme vos plaies (+50 % PV)'); return;
      }
      case 'lectern': {
        const lore = [
          "« Trois têtes pour garder la porte, trois étages pour l'atteindre. Celui qui tue le chien du seuil entend le Titan s'éveiller. »",
          "« Les hoplites ne savent pas qu'ils sont morts. Ils montent encore la garde pour une cité tombée il y a mille ans. »",
          "« La Gorgone ne pétrifie que ceux qui hésitent. Frappe vite, ou deviens statue parmi les statues. »",
          "« Le Slayer porte une lame qui boit le sang. Chaque entaille ouvre une plaie qui ne se referme pas. »",
          "« Le Souverain des Morts appelle ses chiens quand il saigne. Ne lui laisse pas le temps de siffler. »",
        ];
        G.UI.dialog('Grimoire', lore[(m.seed + p.idx) % lore.length]); return;
      }
    }
  };

  G.nextFloor = function () {
    const st = G.state;
    G.mode = 'transition';
    G.UI.fade(true, () => {
      st.floor++; st.seed = (Math.random() * 1e9) | 0; st.key = false; st.killed = []; st.used = [];
      for (const id of G.PARTY_ORDER) { const mx = G.heroMax(id), h = st.heroes[id]; h.hp = Math.min(mx.hp, Math.max(1, h.hp) + Math.round(mx.hp * 0.25)); h.mp = Math.min(mx.mp, h.mp + Math.round(mx.mp * 0.3)); }
      G.loadFloor(); G.save();
      G.UI.banner(G.map.info.boss ? 'Étage ' + st.floor + ' — Antre du gardien' : 'Étage ' + st.floor);
      G.UI.fade(false); G.mode = 'explore';
    });
  };

  // ---------- combat ----------
  let currentEnemy = null;
  G.startEncounter = function (e, ambush) {
    if (G.mode !== 'explore') return;
    G.mode = 'transition'; currentEnemy = e;
    G.sfx('encounter');
    G.UI.encounterFx(() => { G.mode = 'combat'; G.Combat.start(e, G.map.info); });
  };
  G.endCombat = function (win, res) {
    const st = G.state, ups = [];
    for (const u of res.units) {
      const h = st.heroes[u.key];
      h.hp = u.dead ? 1 : u.hp; h.mp = u.mp; h.ult = u.ult;
      h.xp += u.dead ? Math.round(res.xp / 2) : res.xp;
      while (h.xp >= G.xpFor(h.lvl)) {
        h.xp -= G.xpFor(h.lvl); const before = G.heroMax(u.key); h.lvl++; const after = G.heroMax(u.key);
        h.hp = Math.min(after.hp, h.hp + (after.hp - before.hp) + Math.round(after.hp * 0.2)); h.mp = Math.min(after.mp, h.mp + (after.mp - before.mp) + 10);
        ups.push(G.HEROES[u.key].name + ' passe niveau ' + h.lvl);
      }
    }
    st.gold += res.gold;
    for (const d of res.drops) st.items[d] = (st.items[d] || 0) + 1;
    if (G.Combat.enc.boss) st.shards += 3;
    if (ups.length) setTimeout(() => G.sfx('level'), 600);
    return ups;
  };
  G.returnToExplore = function () {
    const m = G.map, e = currentEnemy, st = G.state;
    G.Combat.active = false;
    if (e && e.idx >= 0) {
      if (!st.killed.includes(e.idx)) st.killed.push(e.idx);
      m.enemies = m.enemies.filter((x) => x !== e); addCorpse(m, e);
      if (e.boss) { st.bossDown = st.floor; G.spawnBossPortal(m); if (m.portal) { m.portal.glint = true; m.props.forEach((p, i) => (p.idx = i)); } updatePortalLight(); }
    }
    G.Explore.cooldown = 1.5; G.Explore.trail.forEach((t) => { t.x = G.Explore.p.x; t.y = G.Explore.p.y; });
    G.UI.combatClose(); G.UI.quest(); G.save();
    G.mode = 'explore';
  };
  G.retryFloor = function () {
    const st = G.state;
    st.gold = Math.floor(st.gold * 0.85);
    for (const id of G.PARTY_ORDER) { const mx = G.heroMax(id); st.heroes[id].hp = mx.hp; st.heroes[id].mp = mx.mp; }
    G.Combat.active = false; G.UI.combatClose();
    G.loadFloor(); G.save(); G.mode = 'explore';
  };

  G.usePotionQuick = function () {
    const st = G.state;
    if (!st.items.potion) { G.sfx('deny'); G.UI.toast('Aucune potion'); return; }
    let best = null, br = 1;
    for (const id of G.PARTY_ORDER) { const r = st.heroes[id].hp / G.heroMax(id).hp; if (r < br) { br = r; best = id; } }
    if (!best) { G.UI.toast('Équipe en pleine forme'); return; }
    const mx = G.heroMax(best).hp; st.items.potion--; st.heroes[best].hp = Math.min(mx, Math.max(1, st.heroes[best].hp) + Math.round(mx * 0.45));
    G.sfx('heal'); G.UI.toast('Potion : ' + G.HEROES[best].name + ' soignée'); G.save();
  };

  // ---------- entrées ----------
  const keys = {};
  G.joy = { x: 0, y: 0 };
  window.addEventListener('keydown', (e) => {
    G.audioInit();
    keys[e.code] = true;
    if (G.mode === 'explore' && !G.UI.modalOpen()) {
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { G.Explore.tryDash(inputDir()); e.preventDefault(); }
      if (e.code === 'KeyE' || e.code === 'Enter') G.interact();
      if (e.code === 'KeyI') G.UI.openBag();
      if (e.code === 'KeyM') G.UI.openMap();
      if (e.code === 'KeyQ') G.usePotionQuick();
    }
    if (e.code === 'Escape') G.UI.escape();
    if (G.mode === 'combat') G.UI.combatKey(e.code);
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; G.joy.x = G.joy.y = 0; });

  function inputDir() {
    let sx = G.joy.x, sy = G.joy.y;
    if (keys.ArrowLeft || keys.KeyA) sx -= 1;
    if (keys.ArrowRight || keys.KeyD) sx += 1;
    if (keys.ArrowUp || keys.KeyW || keys.KeyZ) sy -= 1;
    if (keys.ArrowDown || keys.KeyS) sy += 1;
    const l = Math.hypot(sx, sy);
    if (l < 0.15) return null;
    // direction écran → direction monde (iso)
    const w = G.unIso(sx, sy); const wl = Math.hypot(w.x, w.y) || 1;
    // vitesse écran plus homogène : un peu plus vite à la verticale (l'iso écrase l'axe vertical)
    const mag = Math.min(1, l) * (1 + 0.45 * Math.abs(sy) / l);
    return { x: (w.x / wl) * mag, y: (w.y / wl) * mag };
  }

  cvs.addEventListener('pointerdown', (e) => {
    G.audioInit();
    if (G.mode === 'combat' && view) {
      const wx = (e.clientX - W / 2) / view.zoom + view.cx, wy = (e.clientY - H / 2) / view.zoom + view.cy;
      G.Combat.pick(wx, wy);
    }
  });

  // ---------- caméra / rendu ----------
  let view = null, camX = 0, camY = 0, camInit = false;
  function exploreView() {
    const p = G.Explore.p, s = G.iso(p.x, p.y);
    const tx = s.x, ty = s.y - 40;
    if (!camInit) { camX = tx; camY = ty; camInit = true; }
    camX += (tx - camX) * 0.12; camY += (ty - camY) * 0.12;
    const zoom = G.clamp(Math.min(W / 360, H / 600), 0.8, 1.8);
    return { cx: camX, cy: camY, zoom, w: W, h: H };
  }
  function combatView() {
    const r = G.Combat.map.arena, c = G.iso(r.cx, r.cy);
    const vp = G.UI.combatViewport(); // zone visible entre le haut et le panneau du bas
    const avail = Math.max(200, vp.bottom - vp.top);
    const zoom = G.clamp(Math.min(W / 440, avail / 330), 0.6, 1.9);
    const offY = ((vp.top + vp.bottom) / 2 - H / 2) / zoom;
    const sh = G.Combat.shake;
    return { cx: c.x - 10 + (Math.random() - 0.5) * sh, cy: c.y - 10 - offY + (Math.random() - 0.5) * sh, zoom, w: W, h: H };
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#060409'; ctx.fillRect(0, 0, cvs.width, cvs.height);
    let map = null, lights = [], ambient = 'rgba(5,3,10,0.74)';
    if ((G.mode === 'combat' || (G.mode === 'transition' && G.Combat.active)) && G.Combat.map) {
      view = combatView(); map = G.Combat.map; lights = G.Combat.lights(); ambient = 'rgba(6,3,12,0.5)';
    } else if (G.map && G.Explore.p) { view = exploreView(); map = G.map; lights = G.Explore.lights(); }
    else return;
    G.view = view;
    const z = view.zoom * DPR;
    const worldTf = () => ctx.setTransform(z, 0, 0, z, (W / 2) * DPR - view.cx * z, (H / 2) * DPR - view.cy * z);
    worldTf();
    if (map === G.map) G.Explore.render(ctx, view); else G.Combat.render(ctx, view);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    G.drawLighting(ctx, map, view, lights, ambient, performance.now() / 1000);
    if (map !== G.map) {
      worldTf(); G.Combat.renderFx(ctx);
      if (G.Combat.flash > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(200,150,255,' + G.Combat.flash * 0.5 + ')'; ctx.fillRect(0, 0, cvs.width, cvs.height); }
    }
  }

  let last = performance.now(), uiT = 0;
  function frame(now) {
    requestAnimationFrame(frame); // toujours replanifié : une erreur ponctuelle ne fige pas le jeu
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      if (G.mode === 'explore' && !G.UI.modalOpen()) G.Explore.update(dt, inputDir());
      else if (G.mode === 'title' && G.map) { G.Explore.time += dt; }
      if (G.Combat.active) G.Combat.update(dt);
      render();
      uiT -= dt; if (uiT <= 0) { uiT = 0.1; G.UI.tick(); }
    } catch (e) { console.error(e); }
  }

  // ---------- démarrage ----------
  G.newGame = function () {
    G.state = G.newState(); G.setSound(G.state.sound);
    camInit = false; G.loadFloor(); G.save(); G.mode = 'explore';
    G.UI.showHud(true); G.UI.banner('Étage 1');
  };
  G.continueGame = function () {
    const s = G.store.get(SAVE);
    const base = G.newState();
    G.state = Object.assign(base, s || {}); G.setSound(G.state.sound !== false);
    const hs = G.state.heroes; if (hs.kai) { if (!hs.asher) hs.asher = hs.kai; delete hs.kai; } // ancienne sauvegarde : Kai -> Asher
    const lead = G.PARTY_ORDER[0]; if (!hs[lead]) hs[lead] = Object.assign({}, hs.asher || G.newState().heroes[lead]); // le héros principal reprend la progression d'Asher (mis de côté)
    camInit = false; G.loadFloor(); G.mode = 'explore'; G.UI.showHud(true); G.UI.banner('Étage ' + G.state.floor);
  };
  G.toTitle = function () {
    G.Combat.active = false; G.UI.combatClose(); G.UI.showHud(false); G.mode = 'title'; G.UI.title();
  };

  (async function boot() {
    G.UI.init();
    await G.loadAssets((k) => G.UI.loading(k));
    G.prerender();
    // décor vivant derrière l'écran titre
    G.state = G.newState(); G.loadFloor(); camInit = false;
    G.mode = 'title'; G.UI.title();
    requestAnimationFrame(frame);
  })();
})(window.G);
