// Génération d'un étage : salles + couloirs, murs uniquement sur le pourtour du sol,
// décors posés selon des règles (contre les murs du fond, en colonnades, en grappes),
// sans jamais couper un passage.
(function (G) {
  const VOID = 0, FLOOR = 1, WALL = 2;
  G.T_VOID = VOID; G.T_FLOOR = FLOOR; G.T_WALL = WALL;

  function makeMap(w, h) {
    return {
      w, h, t: new Uint8Array(w * h), block: new Uint8Array(w * h), reserved: new Uint8Array(w * h),
      seen: new Uint8Array(w * h), wallVar: new Uint8Array(w * h), floorVar: new Uint8Array(w * h),
      rooms: [], props: [], wallDecor: [], enemies: [], lights: [],
    };
  }
  const idx = (m, x, y) => y * m.w + x;
  const inb = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h;
  G.tileAt = (m, x, y) => (inb(m, x, y) ? m.t[idx(m, x, y)] : VOID);
  G.isBlocked = (m, x, y) => !inb(m, x, y) || m.t[idx(m, x, y)] !== FLOOR || m.block[idx(m, x, y)] === 1;

  function carve(m, x, y) { if (x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1) m.t[idx(m, x, y)] = FLOOR; }
  function carveRoom(m, r) { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) carve(m, x, y); }
  // couloir en L, largeur 2
  function corridor(m, a, b, rnd) {
    let x = a.cx, y = a.cy; const tx = b.cx, ty = b.cy;
    const brush = (px, py) => { carve(m, px, py); carve(m, px + 1, py); carve(m, px, py + 1); carve(m, px + 1, py + 1); };
    const horizFirst = rnd() < 0.5;
    const stepX = () => { while (x !== tx) { brush(x, y); x += Math.sign(tx - x); } };
    const stepY = () => { while (y !== ty) { brush(x, y); y += Math.sign(ty - y); } };
    if (horizFirst) { stepX(); stepY(); } else { stepY(); stepX(); }
    brush(x, y);
  }
  function buildWalls(m) {
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (m.t[idx(m, x, y)] !== VOID) continue;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (G.tileAt(m, x + dx, y + dy) === FLOOR) { near = true; break; }
      if (near) m.t[idx(m, x, y)] = WALL;
    }
  }
  // Mur "du fond" (pleine hauteur) : il a du sol devant lui (+x ou +y).
  G.isBackWall = (m, x, y) => G.tileAt(m, x, y) === WALL && (G.tileAt(m, x + 1, y) === FLOOR || G.tileAt(m, x, y + 1) === FLOOR || G.tileAt(m, x + 1, y + 1) === FLOOR);

  function roomOf(m, x, y) { return m.rooms.find((r) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h); }

  // BFS sur le sol libre : vérifie que tout reste accessible.
  function connected(m, sx, sy) {
    const seen = new Uint8Array(m.w * m.h); const q = [idx(m, sx, sy)]; seen[q[0]] = 1; let count = 1;
    let total = 0;
    for (let i = 0; i < m.t.length; i++) if (m.t[i] === FLOOR && !m.block[i]) total++;
    while (q.length) {
      const c = q.pop(); const cx = c % m.w, cy = (c / m.w) | 0;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      for (const [dx, dy] of nb) {
        const nx = cx + dx, ny = cy + dy; if (!inb(m, nx, ny)) continue;
        const ni = idx(m, nx, ny);
        if (seen[ni] || m.t[ni] !== FLOOR || m.block[ni]) continue;
        seen[ni] = 1; count++; q.push(ni);
      }
    }
    return count === total;
  }

  // Pose d'un décor. tiles = cases bloquées supplémentaires.
  function place(m, name, x, y, opt) {
    opt = opt || {};
    const def = G.PROPS[name]; if (!def) return null;
    const blocks = def.block && !opt.noBlock;
    const cells = blocks ? (opt.cells || [[x, y]]) : [];
    for (const [cx, cy] of [[x, y], ...cells]) {
      if (G.tileAt(m, cx, cy) !== FLOOR) return null;
      const i = idx(m, cx, cy);
      if (m.block[i]) return null;
      if (blocks && m.reserved[i]) return null;
      if (!blocks && !def.flat && m.reserved[i] && !opt.force) return null;
    }
    if (blocks) {
      for (const [cx, cy] of cells) m.block[idx(m, cx, cy)] = 1;
      if (!connected(m, m.spawn.x, m.spawn.y)) { for (const [cx, cy] of cells) m.block[idx(m, cx, cy)] = 0; return null; }
    }
    const p = { name, x: x + 0.5 + (opt.ox || 0), y: y + 0.5 + (opt.oy || 0), tx: x, ty: y, flat: !!def.flat, cells, flip: !!opt.flip, interact: opt.interact || null, s: opt.s || 1 };
    if (def.light) m.lights.push({ x: p.x, y: p.y, color: def.light[0], r: def.light[1], h: 30, flick: !!def.flame, prop: p });
    m.props.push(p);
    return p;
  }
  function decal(m, name, x, y, rnd, opt) {
    return place(m, name, x, y, Object.assign({ ox: (rnd() - 0.5) * 0.5, oy: (rnd() - 0.5) * 0.5, force: true }, opt || {}));
  }

  // Cases d'une salle
  const cellsOf = (r) => { const a = []; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) a.push([x, y]); return a; };
  // Le long du mur du fond (nord = y min, ouest = x min) : visibles devant un mur pleine hauteur.
  function backEdge(m, r) {
    const a = [];
    for (let x = r.x + 1; x < r.x + r.w - 1; x++) if (G.tileAt(m, x, r.y - 1) === WALL) a.push([x, r.y, 'n']);
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) if (G.tileAt(m, r.x - 1, y) === WALL) a.push([r.x, y, 'w']);
    return a;
  }
  function frontEdge(m, r) {
    const a = [];
    for (let x = r.x + 1; x < r.x + r.w - 1; x++) if (G.tileAt(m, x, r.y + r.h) === WALL) a.push([x, r.y + r.h - 1]);
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) if (G.tileAt(m, r.x + r.w, y) === WALL) a.push([r.x + r.w - 1, y]);
    return a;
  }
  // Réserve les entrées de salle (cases de bord ouvertes sur un couloir) + 1 case vers l'intérieur.
  function reserveDoors(m, r) {
    const ring = [];
    for (let x = r.x; x < r.x + r.w; x++) { ring.push([x, r.y, 0, -1]); ring.push([x, r.y + r.h - 1, 0, 1]); }
    for (let y = r.y; y < r.y + r.h; y++) { ring.push([r.x, y, -1, 0]); ring.push([r.x + r.w - 1, y, 1, 0]); }
    for (const [x, y, dx, dy] of ring) {
      if (G.tileAt(m, x + dx, y + dy) === FLOOR) {
        for (let k = 0; k <= 2; k++) { const px = x - dx * k, py = y - dy * k; if (inb(m, px, py)) m.reserved[idx(m, px, py)] = 1; }
      }
    }
  }

  // ---------- thèmes de salles ----------
  function corners(r) { return [[r.x + 1, r.y + 1], [r.x + r.w - 2, r.y + 1], [r.x + 1, r.y + r.h - 2], [r.x + r.w - 2, r.y + r.h - 2]]; }
  function scatterDecals(m, r, rnd, names, n) {
    const cs = rnd.shuffle(cellsOf(r));
    for (let i = 0; i < n && i < cs.length; i++) decal(m, rnd.pick(names), cs[i][0], cs[i][1], rnd);
  }
  function colonnade(m, r, rnd, name) {
    if (r.w < 8 || r.h < 8) return;
    const xs = [r.x + 2, r.x + r.w - 3];
    for (let y = r.y + 2; y <= r.y + r.h - 3; y += 3) for (const x of xs) {
      const nm = rnd.chance(0.18) ? 'column_broken' : name;
      place(m, nm, x, y);
    }
  }
  function torches(m, r, rnd) {
    // torches murales sur les murs du fond, espacées régulièrement
    let k = rnd.int(0, 2);
    for (let x = r.x + 1; x < r.x + r.w - 1; x++) if (G.tileAt(m, x, r.y - 1) === WALL && (k++ % 4 === 0)) m.wallDecor.push({ x, y: r.y - 1, side: 'L', name: 'torch_wall' });
    k = rnd.int(0, 2);
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) if (G.tileAt(m, r.x - 1, y) === WALL && (k++ % 4 === 0)) m.wallDecor.push({ x: r.x - 1, y, side: 'R', name: 'torch_wall' });
  }
  function alongBack(m, r, rnd, names, n, opt) {
    const e = rnd.shuffle(backEdge(m, r)); let c = 0;
    for (const [x, y, side] of e) { if (c >= n) break; if (place(m, rnd.pick(names), x, y, Object.assign({}, opt, { flip: side === 'w' }))) c++; }
    return c;
  }
  function inCorners(m, r, rnd, names, p) {
    for (const [x, y] of corners(r)) if (rnd.chance(p)) place(m, rnd.pick(names), x, y);
  }

  // cases de la salle triées par distance au centre
  function nearCenter(r) { return cellsOf(r).filter(([x, y]) => x > r.x && y > r.y && x < r.x + r.w - 1 && y < r.y + r.h - 1).sort((a, b) => G.dist(a[0], a[1], r.cx, r.cy) - G.dist(b[0], b[1], r.cx, r.cy)); }
  // portail adossé à un mur du fond (nord ; sinon ouest, sprite retourné), flanqué de braseros
  function placePortal(m, r) {
    const tries = [];
    for (let x = r.x + 1; x < r.x + r.w - 1; x++) tries.push(['n', x]);
    for (let y = r.y + 1; y < r.y + r.h - 1; y++) tries.push(['w', y]);
    const mid = (t) => (t[0] === 'n' ? Math.abs(t[1] - (r.x + r.w / 2)) : 100 + Math.abs(t[1] - (r.y + r.h / 2)));
    tries.sort((a, b) => mid(a) - mid(b));
    for (const [side, k] of tries) {
      const cells = side === 'n' ? [[k - 1, r.y], [k, r.y], [k + 1, r.y]] : [[r.x, k - 1], [r.x, k], [r.x, k + 1]];
      const behind = cells.every(([x, y]) => G.tileAt(m, side === 'n' ? x : x - 1, side === 'n' ? y - 1 : y) === WALL);
      if (!behind) continue;
      const [cx, cy] = cells[1];
      const p = place(m, 'portal', cx, cy, { cells, flip: side === 'w', interact: { type: 'portal' } });
      if (!p) continue;
      m.portal = p;
      if (side === 'n') { place(m, 'brazier_purple', cx - 2, cy + 1); place(m, 'brazier_purple', cx + 2, cy + 1); }
      else { place(m, 'brazier_purple', cx + 1, cy - 2); place(m, 'brazier_purple', cx + 1, cy + 2); }
      return p;
    }
    return null;
  }

  const THEMES = {
    start(m, r, rnd) {
      place(m, 'ritual_circle', r.cx, r.cy, { ox: -0.5 + (r.w % 2) * 0.5, oy: -0.5 + (r.h % 2) * 0.5 });
      place(m, 'brazier_blue', r.x + 1, r.y + 1); place(m, 'brazier_blue', r.x + r.w - 2, r.y + 1);
      alongBack(m, r, rnd, ['stele_blue', 'stele_purple'], 2);
    },
    portal(m, r, rnd) {
      const p = placePortal(m, r);
      if (!p) return false;
      inCorners(m, r, rnd, ['stele_purple', 'stele_purple2', 'rune_pillar'], 0.7);
      scatterDecals(m, r, rnd, ['rubble', 'skulls', 'blood_3'], 3);
      return true;
    },
    key(m, r, rnd) {
      let a = null;
      for (const [x, y] of nearCenter(r)) { a = place(m, 'altar', x, y, { interact: { type: 'altar', label: "Fouiller l'autel ancien" } }); if (a) break; }
      if (!a) return false;
      m.altar = a; r.cx = a.tx; r.cy = a.ty;
      place(m, 'candelabra', r.cx - 2, r.cy - 1); place(m, 'candelabra', r.cx + 2, r.cy - 1);
      const c = place(m, 'minotaur_corpse', r.cx + 1, r.cy + 2, { force: true }) || place(m, 'minotaur_corpse', r.cx - 1, r.cy + 2, { force: true });
      if (c) { decal(m, 'blood_1', c.tx, c.ty, rnd); decal(m, 'blood_2', c.tx + 1, c.ty, rnd); }
      scatterDecals(m, r, rnd, ['blood_2', 'blood_3', 'blood_4', 'bones_pile', 'weapons_ground', 'skulls'], 6);
      alongBack(m, r, rnd, ['statue_titan', 'statue_angel'], 1);
      torches(m, r, rnd);
      return true;
    },
    crypt(m, r, rnd) {
      for (let y = r.y + 2; y < r.y + r.h - 2; y += 3) for (let x = r.x + 2; x < r.x + r.w - 2; x += 3) {
        const open = rnd.chance(0.3);
        place(m, open ? 'sarcophagus_open' : 'sarcophagus', x, y, { interact: open ? null : { type: 'sarco', label: 'Ouvrir le sarcophage' } });
      }
      alongBack(m, r, rnd, ['gravestone', 'stele_broken', 'candelabra'], 3);
      scatterDecals(m, r, rnd, ['skulls', 'bones_pile', 'rubble'], 4);
      torches(m, r, rnd);
    },
    shrine(m, r, rnd) {
      const e = backEdge(m, r).filter((c) => c[2] === 'n');
      const mid = e[Math.floor(e.length / 2)];
      if (mid) {
        place(m, rnd.pick(['statue_titan', 'statue_angel', 'statue_throne', 'statue_cerberus']), mid[0], mid[1]);
        place(m, 'brazier_blue', mid[0] - 1, mid[1] + 1); place(m, 'brazier_blue', mid[0] + 1, mid[1] + 1);
      }
      colonnade(m, r, rnd, 'column');
      inCorners(m, r, rnd, ['head_horned', 'head_helm', 'hand_sword', 'column_fallen'], 0.45);
      alongBack(m, r, rnd, ['stele_purple', 'stele_blue', 'obelisk'], 2);
      scatterDecals(m, r, rnd, ['rubble', 'rubble', 'blood_4'], 3);
    },
    ossuary(m, r, rnd) {
      scatterDecals(m, r, rnd, ['skeleton', 'bones_pile', 'skulls', 'blood_1', 'blood_2', 'blood_3', 'spikes'], 9);
      if (rnd.chance(0.6)) decal(m, 'beast_corpse', r.cx, r.cy, rnd);
      inCorners(m, r, rnd, ['cage', 'spike_fence', 'brazier_hanging'], 0.5);
      alongBack(m, r, rnd, ['cage', 'barrel_blood', 'blood_fountain'], 2, { interact: null });
      torches(m, r, rnd);
    },
    armory(m, r, rnd) {
      for (const [x, y] of corners(r)) {
        place(m, rnd.pick(['barrel', 'barrel', 'crate']), x, y, { interact: { type: 'break', label: 'Briser' } });
      }
      alongBack(m, r, rnd, ['barrel', 'crate', 'amphora', 'urn'], 4, { interact: { type: 'break', label: 'Briser' } });
      const fe = rnd.shuffle(frontEdge(m, r));
      for (let i = 0; i < 2 && i < fe.length; i++) place(m, rnd.pick(['urn', 'amphora']), fe[i][0], fe[i][1], { interact: { type: 'break', label: 'Briser' } });
      place(m, 'sword_stuck', r.cx, r.cy);
      scatterDecals(m, r, rnd, ['weapons_ground', 'crate_broken', 'urn_broken', 'rubble'], 4);
      torches(m, r, rnd);
    },
    treasure(m, r, rnd) {
      const n = alongBack(m, r, rnd, ['chest', 'chest_gold'], rnd.int(1, 2), { interact: { type: 'chest', label: 'Ouvrir le coffre' } });
      if (!n) place(m, 'chest', r.cx, r.cy, { interact: { type: 'chest', label: 'Ouvrir le coffre' } });
      inCorners(m, r, rnd, ['crystal_amber', 'crystal_purple', 'urn', 'amphora'], 0.7);
      scatterDecals(m, r, rnd, ['urn_coins', 'rubble', 'bones_pile'], 3);
      torches(m, r, rnd);
    },
    hall(m, r, rnd) {
      colonnade(m, r, rnd, 'column');
      const c = rnd.pick(['well_purple', 'blood_fountain', 'rune_pillar']);
      place(m, c, r.cx, r.cy, { interact: c === 'well_purple' ? { type: 'well', label: 'Boire au puits' } : c === 'blood_fountain' ? { type: 'fountain', label: 'Toucher la fontaine' } : null });
      alongBack(m, r, rnd, ['lectern', 'stele_purple', 'brazier_purple', 'pedestal'], 3, { interact: null });
      for (const p of m.props) if (p.name === 'lectern' && !p.interact) p.interact = { type: 'lectern', label: 'Lire le grimoire' };
      scatterDecals(m, r, rnd, ['rubble', 'blood_3', 'skulls'], 3);
      torches(m, r, rnd);
    },
    cave(m, r, rnd) {
      inCorners(m, r, rnd, ['stalagmite', 'rocks', 'crystal_blue', 'crystal_purple', 'crystal_rock'], 0.9);
      const fe = rnd.shuffle(frontEdge(m, r));
      for (let i = 0; i < 2 && i < fe.length; i++) place(m, rnd.pick(['rocks', 'rocks2']), fe[i][0], fe[i][1]);
      alongBack(m, r, rnd, ['stalagmite', 'rocks2', 'stump', 'crystal_amber'], 3);
      scatterDecals(m, r, rnd, ['mushrooms', 'mushrooms', 'thorns', 'rubble', 'bones_pile'], 6);
    },
    arena(m, r, rnd) {
      place(m, 'ritual_circle', r.cx, r.cy, { s: 1.25 });
      // anneau de colonnes
      const pts = [[r.x + 2, r.y + 2], [r.x + r.w - 3, r.y + 2], [r.x + 2, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3]];
      for (const [x, y] of pts) place(m, rnd.chance(0.25) ? 'column_broken' : 'column', x, y);
      place(m, 'brazier_purple', r.cx - 3, r.y + 1); place(m, 'brazier_purple', r.cx + 3, r.y + 1);
      place(m, 'brazier_purple', r.x + 1, r.cy - 3); place(m, 'brazier_purple', r.x + 1, r.cy + 3);
      scatterDecals(m, r, rnd, ['blood_1', 'blood_2', 'blood_3', 'bones_pile', 'skulls', 'skeleton', 'weapons_ground'], 10);
      torches(m, r, rnd);
    },
  };

  function spawnEnemies(m, r, rnd, info, n) {
    for (let i = 0; i < n; i++) {
      for (let t = 0; t < 20; t++) {
        const x = rnd.int(r.x + 1, r.x + r.w - 2), y = rnd.int(r.y + 1, r.y + r.h - 2);
        if (G.isBlocked(m, x, y)) continue;
        const lead = rnd.pick(info.pool);
        const size = rnd.chance(0.35) ? 1 : rnd.chance(0.6) ? 2 : 3;
        const group = [lead]; for (let k = 1; k < size; k++) group.push(rnd.chance(0.5) ? lead : rnd.pick(info.pool));
        m.enemies.push({ type: lead, group, x: x + 0.5, y: y + 0.5, hx: x + 0.5, hy: y + 0.5, room: r, t: rnd() * 10, wx: x + 0.5, wy: y + 0.5, state: 'idle', face: 'left' });
        break;
      }
    }
  }

  // ---------- étage normal ----------
  function genNormal(info, seed) {
    const rnd = G.rng(seed);
    const W = 46, H = 46, m = makeMap(W, H);
    const target = rnd.int(8, 10);
    for (let a = 0; a < 600 && m.rooms.length < target; a++) {
      const w = rnd.int(6, 11), h = rnd.int(6, 11);
      const x = rnd.int(2, W - w - 3), y = rnd.int(2, H - h - 3);
      if (m.rooms.some((o) => x < o.x + o.w + 3 && x + w + 3 > o.x && y < o.y + o.h + 3 && y + h + 3 > o.y)) continue;
      m.rooms.push({ x, y, w, h, cx: x + Math.floor(w / 2), cy: y + Math.floor(h / 2) });
    }
    for (const r of m.rooms) carveRoom(m, r);
    // arbre couvrant minimal (Prim) + quelques boucles
    const inTree = [0], edges = [];
    while (inTree.length < m.rooms.length) {
      let best = null;
      for (const i of inTree) for (let j = 0; j < m.rooms.length; j++) {
        if (inTree.includes(j)) continue;
        const d = G.dist(m.rooms[i].cx, m.rooms[i].cy, m.rooms[j].cx, m.rooms[j].cy);
        if (!best || d < best.d) best = { i, j, d };
      }
      inTree.push(best.j); edges.push([best.i, best.j]);
    }
    for (let k = 0; k < 2; k++) { const i = rnd.int(0, m.rooms.length - 1), j = rnd.int(0, m.rooms.length - 1); if (i !== j) edges.push([i, j]); }
    for (const [i, j] of edges) corridor(m, m.rooms[i], m.rooms[j], rnd);
    buildWalls(m);
    finish(m, info, rnd);
    return m;
  }

  // distances entre salles (BFS sur les cases) pour placer départ / clé / portail loin les uns des autres
  function bfsDist(m, sx, sy) {
    const d = new Int32Array(m.w * m.h).fill(-1); const q = [idx(m, sx, sy)]; d[q[0]] = 0; let h = 0;
    while (h < q.length) {
      const c = q[h++]; const cx = c % m.w, cy = (c / m.w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const ni = idx(m, cx + dx, cy + dy); if (d[ni] >= 0 || m.t[ni] !== FLOOR) continue; d[ni] = d[c] + 1; q.push(ni);
      }
    }
    return d;
  }

  function finish(m, info, rnd) {
    const R = m.rooms;
    // départ = salle la plus petite au hasard parmi les extrémités
    const start = R[rnd.int(0, R.length - 1)];
    const ds = bfsDist(m, start.cx, start.cy);
    const others = R.filter((r) => r !== start).sort((a, b) => ds[idx(m, b.cx, b.cy)] - ds[idx(m, a.cx, a.cy)]);
    m.spawn = { x: start.cx, y: start.cy };
    for (const r of R) reserveDoors(m, r);
    m.reserved[idx(m, start.cx, start.cy)] = 1;
    start.theme = 'start';
    THEMES.start(m, start, rnd);
    // portail : la salle la plus lointaine qui peut l'accueillir
    let portal = null;
    for (const r of others) if (THEMES.portal(m, r, rnd)) { portal = r; r.theme = 'portal'; break; }
    const dp = portal ? bfsDist(m, portal.cx, portal.cy) : ds;
    const rest = others.filter((r) => r !== portal).sort((a, b) => Math.min(ds[idx(m, b.cx, b.cy)], dp[idx(m, b.cx, b.cy)]) - Math.min(ds[idx(m, a.cx, a.cy)], dp[idx(m, a.cx, a.cy)]));
    for (const r of rest) if (THEMES.key(m, r, rnd)) { r.theme = 'key'; break; }
    const pool = rnd.shuffle(['treasure', 'crypt', 'shrine', 'ossuary', 'armory', 'hall', 'cave', 'treasure', 'hall', 'shrine']);
    let pi = 0;
    for (const r of R) if (!r.theme) { r.theme = pool[pi++ % pool.length]; THEMES[r.theme](m, r, rnd); }
    // couloirs : un peu de vie (gravats, sang)
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      if (m.t[idx(m, x, y)] !== FLOOR || roomOf(m, x, y)) continue;
      if (rnd.chance(0.035)) decal(m, rnd.pick(['rubble', 'blood_4', 'blood_3', 'skulls']), x, y, rnd);
      if (G.tileAt(m, x, y - 1) === WALL && G.isBackWall(m, x, y - 1) && rnd.chance(0.07)) m.wallDecor.push({ x, y: y - 1, side: 'L', name: 'torch_wall' });
    }
    // monstres
    for (const r of R) {
      if (r.theme === 'start') continue;
      const n = r.theme === 'portal' || r.theme === 'key' ? 1 : rnd.chance(0.75) ? (r.w * r.h > 70 ? 2 : 1) : 0;
      spawnEnemies(m, r, rnd, info, n);
    }
    decorateWalls(m, rnd);
  }

  // variantes visuelles des murs (fissures, bannières, runes) — uniquement sur murs du fond
  function decorateWalls(m, rnd) {
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
      const i = idx(m, x, y);
      if (m.t[i] === WALL) {
        let v = rnd.int(0, 3);
        if (G.isBackWall(m, x, y) && !m.wallDecor.some((d) => d.x === x && d.y === y)) {
          const roll = rnd();
          if (roll < 0.06) v = 4; else if (roll < 0.11) v = 5; // bannière / runes
        }
        m.wallVar[i] = v;
      } else if (m.t[i] === FLOOR) m.floorVar[i] = rnd.int(0, 7);
    }
    for (const d of m.wallDecor) if (d.name === 'torch_wall') {
      const lx = d.side === 'L' ? d.x + 0.5 : d.x + 1.05, ly = d.side === 'L' ? d.y + 1.05 : d.y + 0.5;
      m.lights.push({ x: lx, y: ly, color: '#ff9a3c', r: 3.4, h: 46, flick: true });
    }
  }

  // ---------- étage de boss ----------
  function genBoss(info, seed) {
    const rnd = G.rng(seed);
    const W = 40, H = 40, m = makeMap(W, H);
    const start = { x: 4, y: 24, w: 8, h: 8 }; start.cx = start.x + 4; start.cy = start.y + 4;
    const side = { x: 5, y: 8, w: 7, h: 7 }; side.cx = side.x + 3; side.cy = side.y + 3;
    const arena = { x: 19, y: 12, w: 15, h: 15 }; arena.cx = arena.x + 7; arena.cy = arena.y + 7;
    m.rooms.push(start, side, arena);
    for (const r of m.rooms) carveRoom(m, r);
    corridor(m, start, arena, rnd); corridor(m, start, side, rnd);
    buildWalls(m);
    m.spawn = { x: start.cx, y: start.cy };
    for (const r of m.rooms) reserveDoors(m, r);
    m.reserved[idx(m, start.cx, start.cy)] = 1;
    m.reserved[idx(m, arena.cx, arena.cy)] = 1; m.reserved[idx(m, arena.cx, arena.y + 2)] = 1;
    start.theme = 'start'; side.theme = 'treasure'; arena.theme = 'arena';
    THEMES.start(m, start, rnd); THEMES.treasure(m, side, rnd); THEMES.arena(m, arena, rnd);
    m.enemies.push({ type: info.boss, group: [info.boss], boss: true, x: arena.cx + 0.5, y: arena.cy - 2 + 0.5, hx: arena.cx + 0.5, hy: arena.cy - 2 + 0.5, room: arena, t: 0, state: 'idle', face: 'left' });
    m.arena = arena;
    decorateWalls(m, rnd);
    return m;
  }

  G.genFloor = function (n, seed) {
    const info = G.floorInfo(n);
    const m = info.boss ? genBoss(info, seed) : genNormal(info, seed);
    m.info = info; m.seed = seed;
    return m;
  };
  // portail qui apparaît après la victoire contre le boss (contre le mur du fond de l'arène)
  G.spawnBossPortal = function (m) {
    const r = m.arena; if (!r || m.portal) return m.portal;
    return placePortal(m, r);
  };
  G.placeProp = place;

  // Arène de combat : une salle fermée cohérente (murs du fond, colonnes et braseros contre les murs).
  G.genArena = function (seed, boss) {
    const rnd = G.rng(seed);
    const m = makeMap(18, 16);
    const r = { x: 3, y: 3, w: 12, h: 10 }; r.cx = r.x + 6; r.cy = r.y + 5;
    m.rooms.push(r); carveRoom(m, r); buildWalls(m);
    m.spawn = { x: r.cx, y: r.cy };
    place(m, 'ritual_circle', r.cx, r.cy, { s: 1.15, ox: -0.5, oy: -0.5 });
    // décor du fond uniquement (rangée nord et colonne ouest) pour ne pas masquer les combattants
    place(m, 'column', r.x, r.y); place(m, boss ? 'column_broken' : 'column', r.x + 4, r.y); place(m, 'column', r.x + 8, r.y);
    place(m, 'brazier_purple', r.x + 2, r.y); place(m, 'brazier_purple', r.x + 6, r.y); place(m, 'brazier_blue', r.x + 10, r.y);
    place(m, 'column', r.x, r.y + 4); place(m, 'brazier_blue', r.x, r.y + 2); place(m, 'column_broken', r.x, r.y + 7);
    for (let i = 0; i < 9; i++) decal(m, rnd.pick(['blood_2', 'blood_3', 'blood_4', 'bones_pile', 'skulls', 'rubble']), rnd.int(r.x + 1, r.x + r.w - 1), rnd.int(r.y + 1, r.y + r.h - 1), rnd);
    for (let x = r.x + 1; x < r.x + r.w; x += 3) m.wallDecor.push({ x, y: r.y - 1, side: 'L', name: 'torch_wall' });
    decorateWalls(m, rnd);
    for (let i = 0; i < m.wallVar.length; i++) if (m.t[i] === WALL && m.wallVar[i] < 4 && rnd.chance(0.25) && !m.wallDecor.some((d) => d.y * m.w + d.x === i)) m.wallVar[i] = 4;
    m.arena = r;
    return m;
  };
})(window.G);
