// Exploration : déplacement de l'équipe, monstres errants, interactions, rendu de l'étage.
(function (G) {
  const E = (G.Explore = {});
  const SPEED = 3.3, DASH_SPEED = 10, DASH_T = 0.2, DASH_COST = 30, R = 0.27;

  E.init = function (map) {
    E.map = map;
    const s = map.spawn;
    E.p = { x: s.x + 0.5, y: s.y + 0.5, face: 'right', dir: LEAD().diag ? 'se' : 'e', moving: false, t: 0, dash: 0, dvx: 0, dvy: 0, ghosts: [], stepT: 0 };
    E.trail = [];
    for (let i = 0; i < 60; i++) { const tx = E.p.x - 0.045 * i, ty = E.p.y + 0.045 * i; E.trail.push({ x: G.isBlocked(map, Math.floor(tx), Math.floor(ty)) ? E.p.x : tx, y: G.isBlocked(map, Math.floor(tx), Math.floor(ty)) ? E.p.y : ty, face: 'right', moving: false }); }
    E.follow = [{ id: 'elena', x: E.p.x - 0.8, y: E.p.y + 0.4, face: 'right', moving: false }, { id: 'soren', x: E.p.x - 0.4, y: E.p.y + 0.9, face: 'right', moving: false }];
    E.raven = { a: 0 };
    E.parts = [];
    E.target = null;
    E.time = 0;
    E.cooldown = 1.2; // pas de rencontre immédiatement après un combat / une arrivée
    for (const p of map.props) p.glint = !!p.interact;
    E.reveal();
  };

  E.reveal = function () {
    const m = E.map, px = Math.floor(E.p.x), py = Math.floor(E.p.y), rr = 7;
    for (let y = py - rr; y <= py + rr; y++) for (let x = px - rr; x <= px + rr; x++) {
      if (x < 0 || y < 0 || x >= m.w || y >= m.h) continue;
      if ((x - px) ** 2 + (y - py) ** 2 <= rr * rr) m.seen[y * m.w + x] = 1;
    }
  };

  function blockedAt(x, y) {
    const m = E.map;
    return G.isBlocked(m, Math.floor(x - R), Math.floor(y - R)) || G.isBlocked(m, Math.floor(x + R), Math.floor(y - R)) ||
      G.isBlocked(m, Math.floor(x - R), Math.floor(y + R)) || G.isBlocked(m, Math.floor(x + R), Math.floor(y + R));
  }
  function moveBody(o, dx, dy) {
    if (dx && !blockedAt(o.x + dx, o.y)) o.x += dx;
    if (dy && !blockedAt(o.x, o.y + dy)) o.y += dy;
  }
  const faceOf = (dx, dy, prev) => { const s = dx - dy; return Math.abs(s) < 0.001 ? prev : s > 0 ? 'right' : 'left'; };
  // Direction écran sur 4 (s, e, n, w) pour les sprites directionnels, avec hystérésis
  // pour ne pas clignoter entre profil et face sur les diagonales.
  const dirOf = (dx, dy, prev) => {
    const sx = dx - dy, sy = (dx + dy) * 0.5, ax = Math.abs(sx), ay = Math.abs(sy);
    if (ax < 0.001 && ay < 0.001) return prev;
    if (LEAD().diag) {
      // planches en diagonales (se, sw, ne, nw) : une composante presque nulle garde la moitié précédente
      const v = ay > ax * 0.2 ? (sy > 0 ? 's' : 'n') : prev[0] === 'n' ? 'n' : 's';
      const h = ax > ay * 0.2 ? (sx > 0 ? 'e' : 'w') : prev.endsWith('w') ? 'w' : 'e';
      return v + h;
    }
    const wasSide = prev === 'e' || prev === 'w';
    const side = wasSide ? ax > ay * 0.75 : ax > ay * 1.33;
    return side ? (sx > 0 ? 'e' : 'w') : (sy > 0 ? 's' : 'n');
  };
  const DIR_VEC = {
    e: { x: 0.707, y: -0.707 }, w: { x: -0.707, y: 0.707 }, s: { x: 0.707, y: 0.707 }, n: { x: -0.707, y: -0.707 },
    se: { x: 1, y: 0 }, sw: { x: 0, y: 1 }, ne: { x: 0, y: -1 }, nw: { x: -1, y: 0 },
  };
  const LEAD = () => G.HEROES[G.PARTY_ORDER[0]];

  E.tryDash = function (dir) {
    const p = E.p, st = G.state;
    if (p.dash > 0) return;
    if (st.stamina < DASH_COST) { G.sfx('deny'); G.UI.toast('Endurance insuffisante'); return; }
    let v = dir;
    if (!v || (Math.abs(v.x) < 0.01 && Math.abs(v.y) < 0.01)) v = DIR_VEC[p.dir] || DIR_VEC.e;
    st.stamina -= DASH_COST; p.dash = DASH_T; p.dvx = v.x; p.dvy = v.y; G.sfx('dash');
  };

  // dir = direction monde normalisée (ou null)
  E.update = function (dt, dir) {
    const p = E.p, st = G.state, m = E.map;
    E.time += dt; p.t += dt; E.cooldown = Math.max(0, E.cooldown - dt);
    st.stamina = Math.min(100, st.stamina + dt * 16);
    // déplacement
    if (p.dash > 0) {
      p.dash -= dt; const sp = DASH_SPEED * dt; moveBody(p, p.dvx * sp, p.dvy * sp);
      p.ghosts.push({ x: p.x, y: p.y, a: 0.5, face: p.face, dir: p.dir });
      for (let i = 0; i < 2; i++) E.parts.push({ x: p.x, y: p.y, z: 4, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, vz: 10, life: 0.5, max: 0.5, c: '#ff6a6a', s: 2 });
      p.moving = true;
    } else if (dir && (dir.x || dir.y)) {
      moveBody(p, dir.x * SPEED * dt, dir.y * SPEED * dt);
      p.face = faceOf(dir.x, dir.y, p.face); p.dir = dirOf(dir.x, dir.y, p.dir); p.moving = true;
      p.stepT -= dt; if (p.stepT <= 0) { p.stepT = 0.32; G.sfx('step'); }
    } else p.moving = false;
    for (const g of p.ghosts) g.a -= dt * 2.2;
    p.ghosts = p.ghosts.filter((g) => g.a > 0);

    // traîne pour les suiveurs
    const last = E.trail[0];
    if (G.dist(last.x, last.y, p.x, p.y) > 0.06) { E.trail.unshift({ x: p.x, y: p.y, face: p.face }); if (E.trail.length > 80) E.trail.pop(); }
    const offs = [11, 22];
    E.follow.forEach((f, i) => {
      const tp = E.trail[Math.min(E.trail.length - 1, offs[i])];
      const dx = tp.x - f.x, dy = tp.y - f.y, d = Math.hypot(dx, dy);
      f.moving = d > 0.05;
      if (f.moving) { const k = Math.min(1, dt * 9); f.x += dx * k; f.y += dy * k; f.face = faceOf(dx, dy, f.face); }
      f.t = (f.t || 0) + dt;
    });
    E.raven.a += dt;
    E.reveal();

    // monstres
    for (const e of m.enemies) updateEnemy(e, dt);

    // interaction la plus proche
    let best = null, bd = 1.45;
    for (const pr of m.props) {
      if (!pr.interact) continue;
      const cells = pr.cells && pr.cells.length ? pr.cells.map(([x, y]) => [x + 0.5, y + 0.5]) : [[pr.x, pr.y]];
      for (const [cx, cy] of cells) { const d = G.dist(cx, cy, p.x, p.y); if (d < bd) { bd = d; best = pr; } }
    }
    E.target = best;

    // particules : braises au-dessus des flammes
    for (const L of m.lights) {
      if (!L.flick || Math.random() > dt * 3) continue;
      if (Math.abs(L.x - p.x) + Math.abs(L.y - p.y) > 16) continue;
      E.parts.push({ x: L.x + (Math.random() - 0.5) * 0.2, y: L.y + (Math.random() - 0.5) * 0.2, z: L.h + 4, vx: 0, vy: 0, vz: 18 + Math.random() * 14, life: 1.4, max: 1.4, c: L.color, s: 1.6 });
    }
    for (const q of E.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.life -= dt; }
    E.parts = E.parts.filter((q) => q.life > 0);
  };

  function updateEnemy(e, dt) {
    const p = E.p, d = G.ENEMIES[e.type];
    e.t += dt;
    const dp = G.dist(e.x, e.y, p.x, p.y);
    if (e.boss) {
      e.face = faceOf(p.x - e.x, p.y - e.y, e.face);
      if (dp < 2.4 && E.cooldown <= 0) G.startEncounter(e);
      return;
    }
    if (e.state !== 'chase' && dp < 4.2 && E.cooldown <= 0) { e.state = 'chase'; e.alert = 0.8; }
    if (e.state === 'chase' && dp > 8) e.state = 'idle';
    let tx = e.wx, ty = e.wy, sp = 1.1;
    if (e.state === 'chase') { tx = p.x; ty = p.y; sp = e.type === 'hound' ? 3.0 : e.type === 'minotaur' ? 2.5 : 2.2; }
    else if (G.dist(e.x, e.y, e.wx, e.wy) < 0.2 || e.t > 4) {
      e.t = 0;
      const r = e.room;
      for (let k = 0; k < 6; k++) { const x = r.x + 1 + Math.random() * (r.w - 2), y = r.y + 1 + Math.random() * (r.h - 2); if (!G.isBlocked(E.map, Math.floor(x), Math.floor(y))) { e.wx = x; e.wy = y; break; } }
    }
    const dx = tx - e.x, dy = ty - e.y, dd = Math.hypot(dx, dy);
    e.moving = dd > 0.15 && !(e.state === 'idle' && e.t < 1.2);
    if (e.moving) { const s = Math.min(dd, sp * dt); moveBody(e, (dx / dd) * s, (dy / dd) * s); e.face = faceOf(dx, dy, e.face); }
    if (e.alert) e.alert = Math.max(0, e.alert - dt);
    if (dp < 0.75 && E.cooldown <= 0 && E.p.dash <= 0) G.startEncounter(e);
  }

  // ---------- rendu ----------
  function heroDrawable(id, o, isLead) {
    const h = G.HEROES[id];
    // sprites directionnels (héros avec dirAnims) : on choisit la planche selon la direction, sinon gauche/droite + miroir
    const da = h.dirAnims && o.dir ? h.dirAnims : null;
    const runOf = (d) => (da ? da.run + '_' + d : h.anims.run);
    let anim = da ? (o.moving ? da.run : da.idle) + '_' + o.dir : o.moving ? h.anims.run : h.anims.idle;
    if (isLead && da && da.dash && E.p.dash > 0 && G.spr(da.dash + '_' + o.dir)) anim = da.dash + '_' + o.dir; // ruée (si la direction existe)
    const sc = h.size / G.sprH(h.anims.idle);
    const face = da ? null : o.face; // une planche par direction : jamais de miroir
    return {
      x: o.x, y: o.y,
      draw(ctx, sx, sy) {
        G.shadow(ctx, sx, sy, 11);
        if (isLead) for (const g of E.p.ghosts) { const s = G.iso(g.x, g.y); G.drawSprFlash(ctx, runOf(g.dir), 2, s.x, s.y, sc, da ? null : g.face, '#ff3a48', g.a); }
        const t = isLead ? E.p.t : o.t || 0;
        if (!G.drawSpr(ctx, anim, G.frameAt(anim, t * (o.moving ? 1.25 : 1)), sx, sy, sc, face)) G.drawFallback(ctx, sx, sy, h.size, h.color);
      },
    };
  }
  function enemyDrawable(e) {
    const d = G.ENEMIES[e.type];
    const anim = e.moving ? d.anims.run : d.anims.idle;
    const sc = d.size / G.sprH(d.anims.idle);
    return {
      x: e.x, y: e.y,
      draw(ctx, sx, sy) {
        G.shadow(ctx, sx, sy, e.boss ? 46 : 16);
        if (!G.drawSpr(ctx, anim, G.frameAt(anim, e.t + (e.x * 3)), sx, sy, sc, e.face)) G.drawFallback(ctx, sx, sy, d.size, '#6b2bd1');
        if (e.state === 'chase' || e.boss) {
          // marqueur d'alerte
          const k = e.alert ? 1 + e.alert * 0.6 : 1;
          ctx.save(); ctx.font = '700 ' + Math.round(16 * k) + 'px "Barlow Condensed", sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = e.boss ? '#ff4a4a' : '#ffcf5a'; ctx.strokeStyle = '#120a10'; ctx.lineWidth = 3;
          const y = sy - d.size - 8; ctx.strokeText(e.boss ? '☠' : '!', sx, y); ctx.fillText(e.boss ? '☠' : '!', sx, y); ctx.restore();
        }
      },
    };
  }
  function ravenDrawable() {
    const p = E.p, a = E.raven.a;
    const x = p.x - 0.55 + Math.cos(a * 1.1) * 0.45, y = p.y - 0.2 + Math.sin(a * 1.1) * 0.45;
    const z = 70 + Math.sin(a * 3) * 5;
    return {
      x, y,
      draw(ctx, sx, sy) {
        const nm = 'raven_idle', n = G.nFrames(nm);
        const f = n > 1 ? 1 + (Math.floor(a * 10) % (n - 1)) : 0;
        const sc = 22 / G.sprH(nm);
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(sx, sy, 8, 3, 0, 0, 7); ctx.fill(); ctx.restore();
        G.drawSpr(ctx, nm, f, sx, sy - z, sc, Math.cos(a * 1.3) < 0 ? 'left' : 'right');
      },
    };
  }

  E.render = function (ctx, view) {
    const m = E.map, p = E.p;
    const actors = [heroDrawable(G.PARTY_ORDER[0], p, true), heroDrawable('elena', E.follow[0]), heroDrawable('soren', E.follow[1]), ravenDrawable()];
    for (const e of m.enemies) actors.push(enemyDrawable(e));
    // particules (dessinées comme un acteur très en avant)
    actors.push({
      x: 9999, y: 9999, draw() {
        for (const q of E.parts) {
          const s = G.iso(q.x, q.y); ctx.globalAlpha = Math.max(0, q.life / q.max);
          ctx.fillStyle = q.c; ctx.fillRect(s.x - q.s / 2, s.y - q.z - q.s / 2, q.s, q.s);
        }
        ctx.globalAlpha = 1;
      },
    });
    G.drawWorld(ctx, m, view, actors, p, E.time);
  };

  E.lights = function () {
    const p = E.p;
    const L = [{ x: p.x, y: p.y, r: 4.8, h: 40, i: 0.95, color: '#b48cff', gi: 0.07 }];
    if (p.dash > 0) L.push({ x: p.x, y: p.y, r: 2, h: 30, color: '#ff3a48', gi: 0.3 });
    return L;
  };
})(window.G);
