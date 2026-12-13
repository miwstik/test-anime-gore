// Combat au tour par tour (initiative type "CTB") : logique + mise en scène.
(function (G) {
  const C = (G.Combat = { active: false });
  const K = 10; // facteur d'affichage (PV/attaque) pour des chiffres plus "RPG"
  const FPS = { idle: 8, run: 12, attack: 14, cast: 12, ult: 11, special: 10, death: 9, hurt: 12, down: 10 };

  // ---------- construction des unités ----------
  function heroUnit(id) {
    const h = G.HEROES[id], s = G.state.heroes[id], st = G.statAt(h.base, s.lvl);
    return {
      id, side: 'hero', key: id, name: h.name, def: h, size: h.size, scale: h.size / G.sprH(h.anims.idle),
      maxhp: st.hp * K, hp: Math.min(s.hp, st.hp * K), maxmp: st.mp, mp: Math.min(s.mp, st.mp),
      atk: st.atk * K, mag: st.mag * K, defn: st.def, spd: st.spd, crit: st.crit,
      ult: s.ult || 0, ct: Math.random() * 30, status: {}, face: 'right', dead: s.hp <= 0, anim: null, alpha: 1,
    };
  }
  function foeUnit(type, i, scale) {
    const d = G.ENEMIES[type], b = d.base;
    return {
      id: type + i, side: 'foe', key: type, name: d.name, def: d, size: d.size, scale: d.size / G.sprH(d.anims.idle), boss: !!d.boss,
      maxhp: Math.round(b.hp * scale * K), hp: Math.round(b.hp * scale * K), mp: 0, maxmp: 0,
      atk: b.atk * (0.55 + 0.45 * scale) * K, mag: b.mag * (0.55 + 0.45 * scale) * K, defn: b.def * (0.7 + 0.3 * scale), spd: b.spd, crit: b.crit,
      ct: Math.random() * 40, status: {}, face: 'left', dead: false, anim: null, alpha: 1,
    };
  }

  // positions écran relatives au centre de l'arène → coordonnées tuiles
  function place(u, ox, oy) {
    const r = C.map.arena, c = G.iso(r.cx, r.cy), t = G.unIso(c.x + ox, c.y + oy);
    u.x = u.hx = t.x; u.y = u.hy = t.y;
  }
  const HERO_POS = { slayer: [-50, 34], asher: [-50, 34], elena: [-124, 56], soren: [-140, -8] };
  const FOE_POS = [[80, -34], [146, 14], [24, -82]];
  const BOSS_POS = [92, -50];

  C.start = function (enc, info) {
    C.active = true; C.over = false; C.speed = G.state.speed2x ? 2 : 1; C.auto = !!G.state.auto; C.paused = false;
    C.info = info; C.enc = enc;
    C.map = G.genArena(info.n * 31 + (enc.boss ? 7 : 3), !!enc.boss);
    C.units = [];
    for (const id of G.PARTY_ORDER) { const u = heroUnit(id); place(u, ...HERO_POS[id]); C.units.push(u); }
    enc.group.forEach((type, i) => {
      const u = foeUnit(type, i, info.scale);
      if (u.boss) place(u, ...BOSS_POS); else place(u, ...FOE_POS[i % 3]);
      C.units.push(u);
    });
    for (const u of C.units) { setAnim(u, u.dead ? 'down' : 'idle'); if (u.dead && u.side === 'hero') u.anim.t = 99; }
    C.fx = []; C.texts = []; C.parts = []; C.shake = 0; C.flash = 0; C.map.decals = []; C.time = 0;
    C.target = C.foes()[0]; C.pending = null; C.raven = null;
    G.UI.combatOpen();
    run();
  };

  C.heroes = () => C.units.filter((u) => u.side === 'hero');
  C.foes = () => C.units.filter((u) => u.side === 'foe' && !u.dead);
  const alive = (side) => C.units.filter((u) => u.side === side && !u.dead);

  // dir (facultatif) : direction d'une planche directionnelle (héros avec dirAnims, ex. 'w' pour revenir en marchant).
  function setAnim(u, kind, loop, dir) {
    const names = u.def.anims, da = u.def.dirAnims;
    let name = dir && da && da[kind] ? da[kind] + '_' + dir : names[kind];
    // Animation manquante : on garde la pose de repos ; pour une action, une fente procédurale la remplace (voir draw).
    const proc = (!name || !G.spr(name)) && (kind === 'attack' || kind === 'cast' || kind === 'ult');
    if (!name || !G.spr(name)) name = names.idle;
    u.anim = { kind, name, t: 0, fps: (u.def.fps && u.def.fps[kind]) || FPS[kind] || 10, proc, dir: name.endsWith('_' + dir) ? dir : null, loop: loop === undefined ? kind === 'idle' || kind === 'run' : loop };
  }
  const animDur = (u) => (G.nFrames(u.anim.name) / u.anim.fps) * 1000;

  // ---------- initiative ----------
  function advance(units, mutate) {
    const list = units.filter((u) => !u.dead);
    let best = null, bt = Infinity;
    for (const u of list) { const t = (100 - u.ct) / u.spd; if (t < bt) { bt = t; best = u; } }
    if (mutate) { for (const u of list) u.ct += u.spd * bt; best.ct -= 100; }
    return { best, bt };
  }
  C.preview = function (n) {
    const sim = C.units.map((u) => ({ ref: u, ct: u.ct, spd: u.spd, dead: u.dead }));
    const out = [];
    for (let i = 0; i < n; i++) {
      const list = sim.filter((u) => !u.dead); if (!list.length) break;
      let best = null, bt = Infinity;
      for (const u of list) { const t = (100 - u.ct) / u.spd; if (t < bt) { bt = t; best = u; } }
      for (const u of list) u.ct += u.spd * bt; best.ct -= 100; out.push(best.ref);
    }
    return out;
  };

  // ---------- boucle de combat ----------
  async function run() {
    await G.sleep(500);
    if (C.enc.boss) { G.sfx('roar'); C.shake = 10; C.caption(C.foes()[0].name + ' surgit des ténèbres !'); await G.sleep(1100); }
    while (!C.over) {
      const { best: u } = advance(C.units, true);
      C.current = u;
      G.UI.combatRefresh();
      // effets de début de tour
      if (u.status.guard) delete u.status.guard;
      for (const k of ['bleed', 'poison']) if (u.status[k]) {
        const v = Math.max(1, Math.round(u.maxhp * (k === 'bleed' ? 0.06 : 0.045)));
        damage(u, v, false, k === 'bleed' ? '#ff3b3b' : '#a5ff4a');
        if (k === 'bleed') bloodBurst(u, 6);
        u.status[k]--; if (!u.status[k]) delete u.status[k];
        await G.sleep(380);
      }
      if (checkEnd()) break;
      if (u.dead) continue;
      if (u.status.stun) {
        u.status.stun--; if (!u.status.stun) delete u.status.stun;
        floatText(u, u.side === 'hero' ? 'PÉTRIFIÉ' : 'ÉTOURDI', '#c7c2b8', 15); await G.sleep(650); continue;
      }
      if (u.status.shield) { u.status.shield--; if (!u.status.shield) delete u.status.shield; }
      let act;
      if (u.side === 'hero') act = C.auto ? aiHero(u) : await waitChoice(u);
      else act = aiFoe(u);
      if (C.over) break;
      await perform(u, act);
      G.UI.combatRefresh();
      if (checkEnd()) break;
      await G.sleep(220);
    }
  }

  function waitChoice(u) {
    if (!C.target || C.target.dead) C.target = C.foes()[0];
    return new Promise((res) => { C.pending = { u, res }; G.UI.combatRefresh(); });
  }
  C.choose = function (act) {
    if (!C.pending) return;
    const p = C.pending; C.pending = null; G.UI.combatRefresh(); p.res(act);
  };
  C.setAuto = function (v) {
    C.auto = v; G.state.auto = v;
    if (v && C.pending) C.choose(aiHero(C.pending.u));
  };
  C.setTarget = function (u) { if (u && !u.dead && u.side === 'foe') { C.target = u; G.sfx('click'); } };

  // ---------- IA ----------
  function aiHero(u) {
    const H = G.HEROES[u.key], party = C.heroes(), foes = C.foes();
    const lowest = party.filter((h) => !h.dead).sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0];
    const dead = party.filter((h) => h.dead);
    const tgt = foes.slice().sort((a, b) => a.hp - b.hp)[0];
    const S = (id) => ({ S: G.SKILLS[id], id, target: tgt });
    if (u.ult >= 100) return S(H.ult);
    if (u.key === 'soren' && lowest && lowest.hp / lowest.maxhp < 0.5 && u.mp >= G.SKILLS.sceau.mp) return S('sceau');
    if (dead.length && G.state.items.phenix > 0) return { item: 'phenix' };
    if (lowest && lowest.hp / lowest.maxhp < 0.28 && G.state.items.potion > 0) return { item: 'potion' };
    if (u.key === 'elena' && !party.some((h) => h.status.shield) && u.mp >= G.SKILLS.egide.mp && (C.enc.boss || foes.length > 1) && Math.random() < 0.45) return S('egide');
    const sk = H.skills.filter((id) => G.SKILLS[id].kind !== 'heal' && G.SKILLS[id].kind !== 'buff' && u.mp >= G.SKILLS[id].mp);
    if (sk.length && Math.random() < 0.55) return S(sk[Math.floor(Math.random() * sk.length)]);
    return S('attack');
  }
  function aiFoe(u) {
    const moves = u.def.moves, tot = moves.reduce((a, m) => a + m.w, 0);
    let r = Math.random() * tot, mv = moves[0];
    for (const m of moves) { r -= m.w; if (r <= 0) { mv = m; break; } }
    const heroes = alive('hero');
    let target = heroes[Math.floor(Math.random() * heroes.length)];
    const tank = heroes.find((h) => h.key === 'elena' && h.status.shield);
    if (tank && Math.random() < 0.5) target = tank;
    else if (Math.random() < 0.35) target = heroes.slice().sort((a, b) => a.hp - b.hp)[0];
    return { S: mv, target };
  }

  // ---------- exécution d'une action ----------
  async function perform(u, act) {
    if (act.item) return useItem(u, act.item);
    const S = act.S;
    if (u.side === 'hero') { if (S.mp) u.mp -= S.mp; if (S.ult) u.ult = 0; else u.ult = Math.min(100, u.ult + 14); }
    const isHero = u.side === 'hero';
    const opp = isHero ? 'foe' : 'hero', own = u.side;
    if (S.target !== 'self') C.caption((isHero ? u.name.toUpperCase() : u.name) + ' utilise [' + S.name + '] !', isHero);
    if (S.ult) { G.sfx('ult'); C.flash = 0.6; C.fx.push({ k: 'ultbg', t: 0, d: 1.2, color: u.def.color }); await G.sleep(450); }

    if (S.target === 'self') { // défense
      u.status.guard = 1; u.ct += 25; floatText(u, 'DÉFENSE', '#9fd8ff', 15); G.sfx('shield');
      C.fx.push({ k: 'guard', u, t: 0, d: 0.8 }); await G.sleep(500); return;
    }
    // cibles
    let targets;
    const pickOpp = () => { const a = alive(opp); return a[Math.floor(Math.random() * a.length)]; };
    if (S.target === 'enemy') { let t = act.target; if (!t || t.dead || t.side !== opp) t = pickOpp(); targets = [t]; }
    else if (S.target === 'enemies') targets = alive(opp);
    else if (S.target === 'allies') targets = C.units.filter((x) => x.side === own && !x.dead);
    else targets = [act.target && !act.target.dead && act.target.side === opp ? act.target : pickOpp()];
    if (!targets[0]) return;

    const melee = S.kind === 'phys';
    const animKind = S.anim || (S.kind === 'mag' || S.kind === 'heal' || S.kind === 'buff' ? 'cast' : 'attack');
    // approche
    if (melee) {
      let tx, ty;
      if (S.target === 'enemies') { const c = centroid(targets); tx = c.x; ty = c.y; }
      else { tx = targets[0].x; ty = targets[0].y; }
      const dx = u.x - tx, dy = u.y - ty, d = Math.hypot(dx, dy) || 1;
      const gap = u.boss ? 0.15 : (targets[0].boss && S.target !== 'enemies' ? 1.9 : 1.05);
      const k = u.boss ? 0.25 : Math.max(0, (d - gap) / d);
      setAnim(u, 'run');
      await tween(u, u.x - dx * k, u.y - dy * k, u.boss ? 260 : 300);
    }
    setAnim(u, animKind, false);
    if (animKind === 'cast') { G.sfx('magic'); C.fx.push({ k: 'circle', x: u.x, y: u.y, t: 0, d: 1, color: u.def.color || '#4fe0e6' }); }
    const dur = Math.max(450, animDur(u));
    await G.sleep(dur * (melee ? 0.45 : 0.55));

    const hits = S.hits || 1;
    for (let h = 0; h < hits; h++) {
      let tg = targets;
      if (S.target === 'random') { const t = pickOpp(); if (!t) break; tg = [t]; }
      if (S.fx === 'raven') await ravenDive(tg[0]);
      for (const t of tg) applySkill(u, t, S);
      if (S.fx === 'beam' || S.fx === 'breath' || S.fx === 'necro' || S.fx === 'quake') sceneFx(u, tg, S.fx);
      if (S.summon && C.foes().length < 3) summon(S.summon);
      if (hits > 1) await G.sleep(S.fx === 'raven' ? 60 : 170);
    }
    if (S.healAll) for (const t of alive(own)) heal(t, Math.round(t.maxhp * S.healAll));
    if (S.revive) for (const t of C.units.filter((x) => x.side === own && x.dead)) revive(t, S.revive);
    await G.sleep(dur * 0.45);
    // retour
    if (melee) { setAnim(u, 'run', undefined, u.def.diag ? 'sw' : 'w'); await tween(u, u.hx, u.hy, 260); }
    if (!u.dead) setAnim(u, 'idle');
  }

  function centroid(list) { let x = 0, y = 0; for (const t of list) { x += t.x; y += t.y; } return { x: x / list.length, y: y / list.length }; }
  function tween(u, x, y, ms) {
    u.tw = { fx: u.x, fy: u.y, tx: x, ty: y, t0: G.clock.t, d: ms };
    return G.sleep(ms);
  }

  function applySkill(u, t, S) {
    if (S.kind === 'heal') { heal(t, Math.round(t.maxhp * S.mult) + Math.round(u.mag * 0.4)); if (S.cleanse) { delete t.status.bleed; delete t.status.poison; delete t.status.stun; } return; }
    if (S.kind === 'buff') {
      Object.assign(t.status, S.status); C.fx.push({ k: 'shield', u: t, t: 0, d: 1.2 }); G.sfx('shield');
      floatText(t, 'ÉGIDE', '#ffd27a', 14); return;
    }
    const stat = S.kind === 'mag' ? u.mag : u.atk;
    let v = stat * (S.mult || 1) * (u.status.enrage ? 1.3 : 1) * 50 / (50 + t.defn * 2.2) * (0.9 + Math.random() * 0.2);
    const crit = Math.random() < u.crit + (S.critBonus || 0);
    if (crit) v *= 1.75;
    if (t.status.guard) v *= 0.5;
    if (t.status.shield) v *= 0.6;
    v = Math.max(1, Math.round(v));
    hitFx(u, t, S, crit);
    damage(t, v, crit);
    if (S.drain) heal(u, Math.round(v * S.drain));
    if (S.status && !t.dead && Math.random() < (S.chance === undefined ? 1 : S.chance)) {
      for (const [k, n] of Object.entries(S.status)) {
        t.status[k] = Math.max(t.status[k] || 0, n);
        const lbl = { bleed: 'SAIGNEMENT', poison: 'POISON', stun: t.side === 'hero' ? 'PÉTRIFIÉ' : 'ÉTOURDI' }[k];
        if (lbl) floatText(t, lbl, k === 'bleed' ? '#ff4545' : k === 'poison' ? '#a5ff4a' : '#d9d2c4', 14, 26);
      }
    }
  }

  function damage(t, v, crit, color) {
    t.hp = Math.max(0, t.hp - v);
    t.flash = 1;
    if (t.side === 'hero') t.ult = Math.min(100, (t.ult || 0) + (v / t.maxhp) * 70);
    if (crit) { floatText(t, 'CRITIQUE !', '#ffd34d', 20, 30); C.shake = Math.max(C.shake, 9); G.sfx('crit'); }
    floatText(t, '-' + G.fmt(v), color || (crit ? '#ffe38a' : t.side === 'hero' ? '#ff6b6b' : '#ffffff'), crit ? 30 : 22);
    if (!color) { G.sfx('hit'); C.shake = Math.max(C.shake, 4); }
    if (t.hp <= 0 && !t.dead) kill(t);
    else if (!color && t.def.anims.hurt && t.side === 'hero' && G.spr(t.def.anims.hurt) && t.def.anims.hurt !== t.def.anims.idle) { setAnim(t, 'hurt', false); setTimeoutAnim(t); }
    else t.knock = 1;
  }
  function setTimeoutAnim(t) { G.sleep(animDur(t)).then(() => { if (!t.dead && t.anim.kind === 'hurt') setAnim(t, 'idle'); }); }
  function heal(t, v) {
    if (t.dead) return;
    t.hp = Math.min(t.maxhp, t.hp + v); floatText(t, '+' + G.fmt(v), '#7dffa8', 20);
    for (let i = 0; i < 10; i++) C.parts.push({ x: t.x, y: t.y, z: 10 + Math.random() * 40, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, vz: 40 + Math.random() * 30, g: 0, life: 1, max: 1, c: '#a6ffcf', s: 2.5 });
    G.sfx('heal');
  }
  function revive(t, f) {
    t.dead = false; t.hp = Math.round(t.maxhp * f); t.alpha = 1; setAnim(t, 'idle'); floatText(t, 'RELEVÉ', '#ffe28a', 16); G.sfx('heal');
  }
  function kill(t) {
    t.dead = true; t.status = {};
    if (t.side === 'foe') {
      setAnim(t, 'death', false); bloodBurst(t, t.boss ? 60 : 26); G.sfx('splat');
      C.map.decals.push(bloodPool(t.x, t.y, t.boss ? 1.6 : 0.9));
      if (C.target === t) C.target = C.foes()[0];
    } else { setAnim(t, 'down', false); floatText(t, 'K.O.', '#ff5050', 18, 26); }
  }

  async function useItem(u, id) {
    const st = G.state;
    if (!st.items[id]) return;
    st.items[id]--;
    u.ult = Math.min(100, u.ult + 8);
    C.caption(u.name.toUpperCase() + ' utilise [' + G.ITEMS[id].name + '] !', true);
    setAnim(u, 'cast', false); await G.sleep(400);
    const party = C.heroes();
    if (id === 'potion') { const t = party.filter((h) => !h.dead).sort((a, b) => a.hp / a.maxhp - b.hp / b.maxhp)[0]; if (t) heal(t, Math.round(t.maxhp * 0.45)); }
    if (id === 'ether') for (const h of party) if (!h.dead) { h.mp = Math.min(h.maxmp, h.mp + 40); floatText(h, '+40 PM', '#7fc8ff', 16); }
    if (id === 'phenix') { const t = party.find((h) => h.dead); if (t) revive(t, 0.5); }
    if (id === 'bombe') {
      const v = Math.round(55 * C.info.scale * K);
      for (const f of C.foes()) { C.fx.push({ k: 'boom', x: f.x, y: f.y, t: 0, d: 0.7 }); damage(f, v, false); }
      C.shake = 12; G.sfx('break');
    }
    await G.sleep(500); if (!u.dead) setAnim(u, 'idle');
  }

  function summon(type) {
    const used = C.units.filter((x) => x.side === 'foe' && !x.dead).length;
    const u = foeUnit(type, 'S' + Math.random().toString(36).slice(2, 6), C.info.scale * 0.8);
    place(u, ...FOE_POS[(used + 1) % 3]); setAnim(u, 'idle'); C.units.push(u);
    C.fx.push({ k: 'circle', x: u.x, y: u.y, t: 0, d: 1, color: '#8a4bff' }); floatText(u, 'INVOCATION', '#c69bff', 14);
  }

  function checkEnd() {
    if (C.over) return true;
    // fureur des boss à mi-vie
    for (const f of C.foes()) if (f.boss && !f.status.enrage && f.hp < f.maxhp * 0.5) {
      f.status.enrage = 99; floatText(f, 'FUREUR !', '#ff4040', 24, 40); G.sfx('roar'); C.shake = 12;
      if (f.key === 'lich') f.def = Object.assign({}, f.def, { moves: f.def.moves.concat([{ name: 'Appel des Morts', kind: 'mag', target: 'enemies', mult: 0.5, summon: 'hound', w: 2, anim: 'special', fx: 'necro' }]) });
    }
    if (!C.foes().length) { C.over = true; victory(); return true; }
    if (!alive('hero').length) { C.over = true; defeat(); return true; }
    return false;
  }

  async function victory() {
    C.pending = null;
    await G.sleep(900);
    G.sfx('victory');
    const foes = C.units.filter((u) => u.side === 'foe');
    let xp = 0, gold = 0;
    for (const f of foes) { const d = f.def; xp += d.xp * Math.sqrt(C.info.scale); gold += G.rng(Date.now() + f.id.length)() * (d.gold[1] - d.gold[0]) + d.gold[0]; }
    xp = Math.round(xp); gold = Math.round(gold * C.info.scale);
    const drops = [];
    if (Math.random() < 0.35) drops.push('potion');
    if (Math.random() < 0.12) drops.push('ether');
    if (C.enc.boss) drops.push('phenix', 'ether', 'potion');
    const levelUps = G.endCombat(true, { xp, gold, drops, units: C.heroes() });
    G.UI.victory({ xp, gold, drops, levelUps, boss: C.enc.boss });
  }
  async function defeat() {
    C.pending = null; await G.sleep(1000); G.sfx('defeat'); G.UI.defeat();
  }

  // ---------- effets ----------
  C.caption = (txt, hero) => G.UI.caption(txt, hero);
  function floatText(u, txt, color, size, dy) {
    const stack = C.texts.filter((t) => t.u === u && t.t < 0.45).length; // évite les chiffres superposés
    C.texts.push({ u, x: u.x, y: u.y, z: (u.size || 90) * 0.9 + (dy || 0) + stack * 20, ox: (Math.random() - 0.5) * 20, txt, color, size, t: 0, d: 1.25 });
  }
  function bloodBurst(u, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 0.6 + Math.random() * 1.8;
      C.parts.push({ x: u.x, y: u.y, z: (u.size || 80) * (0.35 + Math.random() * 0.4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: 40 + Math.random() * 90, g: 260, life: 2, max: 2, c: Math.random() < 0.5 ? '#8f0d12' : '#c4161c', s: 2 + Math.random() * 2.5, blood: true });
    }
  }
  function bloodPool(x, y, s) {
    const seed = Math.random() * 1000;
    return { x, y, draw(ctx, sx, sy) {
      const name = ['blood_1', 'blood_2', 'blood_3'][Math.floor(seed) % 3];
      if (!G.drawSpr(ctx, name, 0, sx, sy, (s * G.TW) / ((G.spr(name) || {}).fw || 120), null, 0.95)) {
        ctx.fillStyle = 'rgba(120,8,12,0.75)'; ctx.beginPath(); ctx.ellipse(sx, sy, 24 * s, 10 * s, 0, 0, 7); ctx.fill();
      }
    } };
  }
  function hitFx(u, t, S, crit) {
    const colors = { slash: '#d9c7ff', shadow: '#c0182c', spectral: '#ff6b5a', phantom: '#e2394b', /* compétences du héros à la lame rouge */ holy: '#ffd36b', rune: '#4fe0e6', raven: '#8f6bff' };
    const col = u.side === 'foe' ? '#ff4040' : colors[S.fx] || '#ffffff';
    if (S.kind === 'mag') { C.fx.push({ k: 'rune', x: t.x, y: t.y, t: 0, d: 0.6, color: col }); G.sfx('magic'); }
    else { C.fx.push({ k: 'slash', x: t.x, y: t.y, z: (t.size || 80) * 0.5, t: 0, d: 0.32, color: col, big: S.ult || crit, flip: Math.random() < 0.5 }); G.sfx('slash'); }
    bloodBurst(t, crit ? 16 : 8);
  }
  function sceneFx(u, tg, kind) {
    if (kind === 'beam') for (const t of tg) C.fx.push({ k: 'beam', a: u, b: t, t: 0, d: 0.5, color: '#5ee8ff' });
    if (kind === 'breath') C.fx.push({ k: 'breath', a: u, t: 0, d: 0.9 });
    if (kind === 'quake') { C.shake = 16; for (const t of tg) C.fx.push({ k: 'boom', x: t.x, y: t.y, t: 0, d: 0.6, color: '#7b3dff' }); }
    if (kind === 'necro') for (const t of tg) C.fx.push({ k: 'circle', x: t.x, y: t.y, t: 0, d: 0.9, color: '#7a2dff' });
  }
  async function ravenDive(t) {
    C.raven = { x: t.x - 2.5, y: t.y + 0.5, z: 150, tx: t.x, ty: t.y, t: 0 };
    await G.sleep(220); C.raven = null;
  }

  // ---------- mise à jour + rendu ----------
  C.update = function (dt) {
    if (!C.active || C.paused) return;
    const d = dt * C.speed;
    C.time += d;
    G.tickClock(d * 1000);
    for (const u of C.units) {
      if (u.anim) u.anim.t += d;
      if (u.tw) {
        const k = G.clamp((G.clock.t - u.tw.t0) / u.tw.d, 0, 1), e = G.ease(k);
        u.x = G.lerp(u.tw.fx, u.tw.tx, e); u.y = G.lerp(u.tw.fy, u.tw.ty, e);
        if (k >= 1) u.tw = null;
      }
      if (u.flash) u.flash = Math.max(0, u.flash - d * 4);
      if (u.knock) u.knock = Math.max(0, u.knock - d * 4);
    }
    if (C.raven) C.raven.t += d;
    C.shake = Math.max(0, C.shake - d * 30); C.flash = Math.max(0, C.flash - d * 1.5);
    for (const f of C.fx) f.t += d;
    C.fx = C.fx.filter((f) => f.t < f.d);
    for (const t of C.texts) t.t += d;
    C.texts = C.texts.filter((t) => t.t < t.d);
    for (const p of C.parts) {
      p.x += p.vx * d; p.y += p.vy * d; p.vz -= (p.g || 0) * d; p.z += p.vz * d; p.life -= d;
      if (p.blood && p.z <= 0) { p.z = 0; p.vx = p.vy = p.vz = 0; p.g = 0; if (!p.landed) { p.landed = true; p.life = Math.min(p.life, 6); if (C.map.decals.length < 220) C.map.decals.push(dropStain(p)); p.life = 0; } }
    }
    C.parts = C.parts.filter((p) => p.life > 0);
  };
  function dropStain(p) { const s = p.s * 1.4; return { x: p.x, y: p.y, draw(ctx, sx, sy) { ctx.fillStyle = 'rgba(110,6,10,0.8)'; ctx.beginPath(); ctx.ellipse(sx, sy, s, s * 0.5, 0, 0, 7); ctx.fill(); } }; }

  function unitDrawable(u) {
    return {
      x: u.x, y: u.y,
      draw(ctx, sx, sy) {
        const kx = u.knock ? Math.sin(u.knock * 30) * 4 * u.knock : 0;
        if (!(u.dead && u.side === 'foe' && u.anim.t > 2.5)) G.shadow(ctx, sx, sy, u.boss ? 52 : u.side === 'hero' ? 12 : u.size * 0.24);
        let frame = Math.floor(u.anim.t * u.anim.fps);
        const n = G.nFrames(u.anim.name);
        frame = u.anim.loop ? frame % n : Math.min(n - 1, frame);
        if (!u.anim.loop && frame >= n - 1 && !u.dead && u.anim.kind !== 'death') { /* reste sur la dernière image jusqu'au retour à idle */ }
        const alpha = u.dead && u.side === 'hero' ? 0.85 : u.alpha; // héros K.O. avec vraie animation : bien visible au sol
        if (u.dead && u.side === 'hero' && u.def.anims.down === u.def.anims.idle) {
          // pas d'animation de chute : silhouette affaissée
          ctx.save(); ctx.translate(sx, sy); ctx.scale(1, 0.55); G.drawSpr(ctx, u.anim.name, 0, 0, 0, u.scale, u.face, 0.45); ctx.restore();
        } else {
          // fente procédurale (pas encore d'animation d'attaque) : recul, détente vers l'avant, retour
          let lx = 0, k = 1, sqx = 1, sqy = 1;
          if (u.anim.proc) {
            const p = Math.min(1, u.anim.t / 0.5), dirx = u.face === 'left' ? -1 : 1;
            const lunge = p < 0.2 ? -p / 0.2 * 0.35 : p < 0.4 ? -0.35 + (p - 0.2) / 0.2 * 1.35 : 1 - (p - 0.4) / 0.6; // pic au moment de l'impact
            lx = dirx * lunge * 10; k = lunge > 0 ? 1 + lunge * 0.07 : 1 + lunge * 0.12;
            sqx = k; sqy = 2 - k;
          }
          const face = u.anim.dir ? null : u.face; // planche directionnelle : déjà orientée
          ctx.save(); ctx.translate(sx + kx + lx, sy); ctx.scale(sqx, sqy);
          if (!G.drawSpr(ctx, u.anim.name, frame, 0, 0, u.scale, face, alpha)) G.drawFallback(ctx, 0, 0, u.size, u.side === 'hero' ? u.def.color : '#8a2b2b');
          if (u.flash > 0) G.drawSprFlash(ctx, u.anim.name, frame, 0, 0, u.scale, face, u.side === 'hero' ? '#ff3030' : '#ffffff', u.flash * 0.75);
          ctx.restore();
        }
        if (u.status.enrage && !u.dead) G.drawSprFlash(ctx, u.anim.name, frame, sx, sy, u.scale, u.face, '#ff2020', 0.18 + 0.08 * Math.sin(C.time * 8));
        // barre de vie des ennemis (hors boss : barre en haut de l'écran)
        if (u.side === 'foe' && !u.dead && !u.boss) {
          const w = 46, y = sy - u.size - 12;
          ctx.fillStyle = 'rgba(10,6,12,0.85)'; ctx.fillRect(sx - w / 2 - 1, y - 1, w + 2, 7);
          ctx.fillStyle = '#c0202a'; ctx.fillRect(sx - w / 2, y, w * (u.hp / u.maxhp), 5);
          ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(sx - w / 2, y, w * (u.hp / u.maxhp), 1.5);
          statusIcons(ctx, u, sx - w / 2, y - 12);
        }
        if (u.side === 'hero' && !u.dead) statusIcons(ctx, u, sx - 20, sy - u.size - 10);
        if (C.current === u && !C.over && !u.dead) {
          ctx.save(); ctx.fillStyle = u.side === 'hero' ? '#ffd76b' : '#ff5a5a';
          const y = sy - u.size - (u.side === 'foe' && !u.boss ? 26 : 16) + Math.sin(C.time * 6) * 3;
          ctx.beginPath(); ctx.moveTo(sx - 7, y - 8); ctx.lineTo(sx + 7, y - 8); ctx.lineTo(sx, y); ctx.fill(); ctx.restore();
        }
      },
    };
  }
  function statusIcons(ctx, u, x, y) {
    const map = { bleed: '#e02424', poison: '#7ee02a', stun: '#bdb6a8', shield: '#ffd36b', guard: '#7fc8ff', enrage: '#ff3b3b' };
    let i = 0;
    for (const k of Object.keys(u.status)) { if (!map[k]) continue; ctx.fillStyle = '#120a10'; ctx.fillRect(x + i * 11 - 1, y - 1, 10, 10); ctx.fillStyle = map[k]; ctx.fillRect(x + i * 11, y, 8, 8); i++; }
  }

  C.render = function (ctx, view) {
    const actors = C.units.map(unitDrawable);
    G.drawWorld(ctx, C.map, view, actors, null, C.time);
  };
  C.lights = function () {
    const L = [];
    for (const u of C.units) if (!u.dead && u.side === 'hero') L.push({ x: u.x, y: u.y, r: 3.2, h: 40, i: 0.8 });
    for (const f of C.fx) if (f.k === 'circle' || f.k === 'rune' || f.k === 'boom') L.push({ x: f.x, y: f.y, r: 2.6, h: 10, color: f.color || '#ff9a3c', gi: 0.35 * (1 - f.t / f.d) });
    return L;
  };
  // effets dessinés par-dessus l'éclairage (ils "brillent")
  C.renderFx = function (ctx) {
    const t = C.time;
    for (const p of C.parts) { const s = G.iso(p.x, p.y); ctx.globalAlpha = Math.min(1, p.life / p.max * 2); ctx.fillStyle = p.c; ctx.fillRect(s.x - p.s / 2, s.y - p.z - p.s / 2, p.s, p.s); }
    ctx.globalAlpha = 1;
    for (const f of C.fx) {
      const k = f.t / f.d;
      if (f.k === 'slash') {
        const s = G.iso(f.x, f.y); const R = f.big ? 56 : 34;
        ctx.save(); ctx.translate(s.x, s.y - f.z); if (f.flip) ctx.scale(-1, 1); ctx.rotate(-0.6);
        ctx.shadowColor = f.color; ctx.shadowBlur = 18; ctx.strokeStyle = f.color; ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 3; i++) { ctx.lineWidth = (f.big ? 9 : 5) - i * 2; ctx.beginPath(); ctx.arc(0, 0, R - i * 6, -1.9 + k * 0.6, 0.4 + k * 1.2); ctx.stroke(); }
        ctx.restore();
      } else if (f.k === 'rune' || f.k === 'circle') {
        const s = G.iso(f.x, f.y), R = (f.k === 'rune' ? 36 : 44) * (0.5 + k);
        ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.5); ctx.rotate(t * 2);
        ctx.strokeStyle = f.color; ctx.shadowColor = f.color; ctx.shadowBlur = 14; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke(); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, R * 0.72, 0, 7); ctx.stroke();
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx.fillStyle = f.color; ctx.fillRect(Math.cos(a) * R * 0.86 - 2, Math.sin(a) * R * 0.86 - 2, 4, 4); }
        ctx.restore();
        if (f.k === 'rune') { ctx.save(); ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = f.color; ctx.shadowColor = f.color; ctx.shadowBlur = 20; ctx.fillRect(s.x - 3, s.y - 120 * (1 - k * 0.3), 6, 120 * (1 - k * 0.3)); ctx.restore(); }
      } else if (f.k === 'shield' || f.k === 'guard') {
        const s = G.iso(f.u.x, f.u.y); ctx.save(); ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = f.k === 'shield' ? '#ffd36b' : '#7fc8ff'; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 16; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(s.x, s.y - 36, 26 + k * 6, 44 + k * 6, 0, 0, 7); ctx.stroke(); ctx.restore();
      } else if (f.k === 'beam') {
        const a = G.iso(f.a.x, f.a.y), b = G.iso(f.b.x, f.b.y); ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = f.color; ctx.shadowColor = f.color; ctx.shadowBlur = 20;
        ctx.lineWidth = 8 * (1 - k) + 2; ctx.beginPath(); ctx.moveTo(a.x, a.y - f.a.size * 0.8); ctx.lineTo(b.x, b.y - 50); ctx.stroke(); ctx.restore();
      } else if (f.k === 'breath') {
        const a = G.iso(f.a.x, f.a.y); ctx.save(); ctx.globalAlpha = 0.9 * (1 - k);
        for (let i = 0; i < 26; i++) { const r = (i / 26); const px = a.x - 40 - r * 320 * Math.min(1, k * 2), py = a.y - 80 + r * 160 * Math.min(1, k * 2) + Math.sin(i * 7 + t * 20) * 22 * r;
          const g = ctx.createRadialGradient(px, py, 0, px, py, 26 + r * 20); g.addColorStop(0, i % 3 ? 'rgba(190,80,255,0.7)' : 'rgba(255,70,90,0.7)'); g.addColorStop(1, 'rgba(120,20,200,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 26 + r * 20, 0, 7); ctx.fill(); }
        ctx.restore();
      } else if (f.k === 'boom') {
        const s = G.iso(f.x, f.y); ctx.save(); const R = 20 + k * 60; const g = ctx.createRadialGradient(s.x, s.y - 20, 0, s.x, s.y - 20, R);
        g.addColorStop(0, 'rgba(255,240,200,' + (1 - k) + ')'); g.addColorStop(0.4, G.hexA(f.color || '#ff8a3c', 0.8 * (1 - k))); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y - 20, R, 0, 7); ctx.fill(); ctx.restore();
      }
    }
    if (C.raven) {
      const r = C.raven, k = Math.min(1, r.t / 0.22), x = G.lerp(r.x, r.tx, k), y = G.lerp(r.y, r.ty, k), s = G.iso(x, y), z = r.z * (1 - k) + 40;
      const nm = G.spr('raven_dive') ? 'raven_dive' : 'raven_idle';
      G.drawSprFlash(ctx, nm, 1, s.x - 14, s.y - z + 6, 52 / G.sprH(nm), 'right', '#8f5bff', 0.5);
      G.drawSpr(ctx, nm, Math.floor(k * 3), s.x, s.y - z, 52 / G.sprH(nm), 'right');
    }
    // cible
    if (C.pending && C.target && !C.target.dead) {
      const u = C.target, s = G.iso(u.x, u.y), y = s.y - u.size * 0.5, R = u.boss ? 34 : 22;
      ctx.save(); ctx.translate(s.x, y); ctx.rotate(t * 1.5); ctx.strokeStyle = '#ff3b3b'; ctx.shadowColor = '#ff3b3b'; ctx.shadowBlur = 10; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(R - 7, 0); ctx.lineTo(R + 7, 0); ctx.stroke(); }
      ctx.restore();
    }
    // textes flottants
    ctx.save(); ctx.textAlign = 'center';
    for (const tx of C.texts) {
      const s = G.iso(tx.x, tx.y), k = tx.t / tx.d, rise = 30 * G.ease(Math.min(1, k * 1.6));
      const pop = k < 0.12 ? 1 + (0.12 - k) * 5 : 1;
      ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
      ctx.font = '800 ' + Math.round(tx.size * pop) + 'px "Barlow Condensed", Impact, sans-serif';
      ctx.lineWidth = 4; ctx.strokeStyle = '#140808'; ctx.lineJoin = 'round';
      const X = s.x + tx.ox, Y = s.y - tx.z - rise;
      ctx.strokeText(tx.txt, X, Y); ctx.fillStyle = tx.color; ctx.fillText(tx.txt, X, Y);
    }
    ctx.restore();
  };

  // sélection d'une cible au toucher
  C.pick = function (wx, wy) {
    let best = null, bd = 1e9;
    for (const u of C.foes()) { const s = G.iso(u.x, u.y); const dx = wx - s.x, dy = wy - (s.y - u.size * 0.5); const d = dx * dx + dy * dy; if (d < bd && Math.abs(dx) < (u.boss ? 110 : 50) && Math.abs(dy) < u.size * 0.7) { bd = d; best = u; } }
    if (best) C.setTarget(best);
  };
})(window.G);
