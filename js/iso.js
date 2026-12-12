// Rendu isométrique : sol, murs texturés (pré-rendus), décors, acteurs triés en profondeur, éclairage.
(function (G) {
  const TW = G.TW, TH = G.TH, RS = 2; // RS = résolution des pré-rendus
  G.iso = (x, y) => ({ x: (x - y) * TW / 2, y: (x + y) * TH / 2 });
  G.unIso = (sx, sy) => ({ x: (sx / (TW / 2) + sy / (TH / 2)) / 2, y: (sy / (TH / 2) - sx / (TW / 2)) / 2 });

  function cv(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w * RS); c.height = Math.ceil(h * RS); const x = c.getContext('2d'); x.scale(RS, RS); return [c, x]; }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r * f))); g = Math.max(0, Math.min(255, Math.round(g * f))); b = Math.max(0, Math.min(255, Math.round(b * f)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function diamond(ctx, cx, cy, w, h) { ctx.beginPath(); ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy); ctx.lineTo(cx, cy + h / 2); ctx.lineTo(cx - w / 2, cy); ctx.closePath(); }

  // ---------- Sol ----------
  const FLOOR_BASE = '#7b6e5c';
  function makeFloor(seed) {
    const r = G.rng(seed * 977 + 13);
    const [c, x] = cv(TW, TH);
    // dalles : la tuile est découpée en 2x2 (parfois 1 grande dalle) dans l'espace iso
    const big = r.chance(0.25);
    const n = big ? 1 : 2;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const f = 0.82 + r() * 0.3;
      // coins de la dalle (i,j) en coordonnées tuile [0..1]
      const p = (u, v) => ({ x: (u - v) * TW / 2 + TW / 2, y: (u + v) * TH / 2 });
      const u0 = i / n, u1 = (i + 1) / n, v0 = j / n, v1 = (j + 1) / n;
      const a = p(u0, v0), b = p(u1, v0), cc = p(u1, v1), d = p(u0, v1);
      x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.lineTo(cc.x, cc.y); x.lineTo(d.x, d.y); x.closePath();
      x.fillStyle = shade(FLOOR_BASE, f); x.fill();
      // biseau : clair en haut, sombre en bas
      x.lineWidth = 1; x.strokeStyle = 'rgba(255,240,210,0.16)'; x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
      x.strokeStyle = 'rgba(20,14,10,0.55)'; x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(cc.x, cc.y); x.lineTo(d.x, d.y); x.stroke();
      // grain
      for (let k = 0; k < 14; k++) {
        const uu = G.lerp(u0, u1, r()), vv = G.lerp(v0, v1, r()); const q = p(uu, vv);
        x.fillStyle = r.chance(0.5) ? 'rgba(0,0,0,0.12)' : 'rgba(255,240,200,0.07)';
        x.fillRect(q.x, q.y, 1 + r() * 1.5, 0.8);
      }
    }
    // fissure
    if (r.chance(0.45)) {
      x.strokeStyle = 'rgba(15,10,8,0.6)'; x.lineWidth = 0.8; x.beginPath();
      let px = TW / 2 + (r() - 0.5) * 30, py = TH / 2 + (r() - 0.5) * 10; x.moveTo(px, py);
      for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 14; py += (r() - 0.5) * 6; x.lineTo(px, py); }
      x.stroke();
    }
    // mousse rare
    if (r.chance(0.18)) { x.fillStyle = 'rgba(70,90,50,0.35)'; for (let k = 0; k < 6; k++) { const q = { x: TW / 2 + (r() - 0.5) * 34, y: TH / 2 + (r() - 0.5) * 12 }; x.beginPath(); x.ellipse(q.x, q.y, 2 + r() * 3, 1 + r() * 1.5, 0, 0, 7); x.fill(); } }
    // joint de bordure (léger) pour lire la grille
    diamond(x, TW / 2, TH / 2, TW, TH); x.strokeStyle = 'rgba(10,6,4,0.5)'; x.lineWidth = 1; x.stroke();
    return c;
  }

  // ---------- Murs ----------
  const STONE = '#6a6052';
  function bricks(x, w, h, r, base) {
    const rowH = 9;
    for (let row = 0; row * rowH < h; row++) {
      let u = -(row % 2) * 7 - r() * 4;
      while (u < w) {
        const bw = 12 + r() * 9;
        const f = 0.78 + r() * 0.32;
        x.fillStyle = shade(base, f);
        x.fillRect(u + 0.6, -(row + 1) * rowH + 0.6, bw - 1.2, rowH - 1.2);
        x.fillStyle = 'rgba(255,235,200,0.10)'; x.fillRect(u + 0.6, -(row + 1) * rowH + 0.6, bw - 1.2, 1);
        x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(u + 0.6, -row * rowH - 1.6, bw - 1.2, 1);
        if (r.chance(0.08)) { x.fillStyle = 'rgba(60,80,45,0.4)'; x.fillRect(u + 1, -row * rowH - 3, bw * 0.6, 2); }
        u += bw;
      }
    }
    // fissures
    if (r.chance(0.5)) {
      x.strokeStyle = 'rgba(10,6,4,0.55)'; x.lineWidth = 0.8; x.beginPath();
      let px = r() * w, py = -h * (0.3 + r() * 0.6); x.moveTo(px, py);
      for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 8; py += 4 + r() * 5; x.lineTo(px, Math.min(0, py)); }
      x.stroke();
    }
  }
  function banner(x, w, h, r) {
    const bw = w * 0.5, bx = (w - bw) / 2, top = -h + 6, len = h * 0.62;
    x.fillStyle = '#2b1a14'; x.fillRect(bx - 2, top - 2, bw + 4, 3);
    x.fillStyle = '#5c1418';
    x.beginPath(); x.moveTo(bx, top); x.lineTo(bx + bw, top); x.lineTo(bx + bw, top + len);
    const teeth = 4; for (let i = teeth; i >= 0; i--) { x.lineTo(bx + (bw * i) / teeth, top + len - (i % 2 ? 7 : 0) - r() * 3); }
    x.closePath(); x.fill();
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(bx + bw * 0.62, top, bw * 0.38, len - 4);
    x.strokeStyle = '#a07a3a'; x.lineWidth = 1; x.strokeRect(bx + 2, top + 2, bw - 4, len - 12);
    // emblème
    x.fillStyle = '#b8913f'; x.beginPath(); x.arc(bx + bw / 2, top + len * 0.38, 3.2, 0, 7); x.fill();
    x.fillStyle = '#5c1418'; x.beginPath(); x.arc(bx + bw / 2, top + len * 0.38, 1.6, 0, 7); x.fill();
  }
  function runes(x, w, h, r) {
    x.save(); x.shadowColor = '#b06cff'; x.shadowBlur = 4; x.strokeStyle = 'rgba(200,150,255,0.85)'; x.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.25 + i * 0.25), cy = -h * 0.55;
      x.beginPath(); x.moveTo(cx, cy - 5); x.lineTo(cx, cy + 5);
      x.moveTo(cx - 3, cy - 2 + r() * 4); x.lineTo(cx + 3, cy - 3 + r() * 4); x.stroke();
    }
    x.restore();
  }
  function makeWall(H, seed, deco, decoSide) {
    const r = G.rng(seed * 131 + H);
    const [c, x] = cv(TW, TH + H);
    const W2 = TW / 2;
    // face gauche (vers +y) — plus éclairée
    x.save(); x.setTransform(RS, RS * 0.5, 0, RS, 0, RS * (H + TH / 2));
    x.beginPath(); x.rect(0, -H, W2, H); x.clip();
    x.fillStyle = shade(STONE, 0.85); x.fillRect(0, -H, W2, H);
    bricks(x, W2, H, r, '#625849');
    if (deco === 'banner' && decoSide === 'L') banner(x, W2, H, r);
    if (deco === 'runes' && decoSide === 'L') runes(x, W2, H, r);
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, -6, W2, 6); // pied plus sombre
    x.restore();
    // face droite (vers +x) — plus sombre
    x.save(); x.setTransform(RS, -RS * 0.5, 0, RS, RS * W2, RS * (H + TH));
    x.beginPath(); x.rect(0, -H, W2, H); x.clip();
    x.fillStyle = '#463e35'; x.fillRect(0, -H, W2, H);
    bricks(x, W2, H, r, '#4b4239');
    if (deco === 'banner' && decoSide === 'R') banner(x, W2, H, r);
    if (deco === 'runes' && decoSide === 'R') runes(x, W2, H, r);
    x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, -H, W2, H);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(0, -6, W2, 6);
    x.restore();
    // dessus
    diamond(x, W2, TH / 2, TW, TH); x.fillStyle = '#857a69'; x.fill();
    x.save(); diamond(x, W2, TH / 2, TW - 6, TH - 3); x.clip();
    x.fillStyle = '#6f6556'; x.fillRect(0, 0, TW, TH);
    for (let k = 0; k < 10; k++) { x.fillStyle = r.chance(0.5) ? 'rgba(0,0,0,0.15)' : 'rgba(255,240,210,0.08)'; x.fillRect(W2 + (r() - 0.5) * 40, TH / 2 + (r() - 0.5) * 14, 2, 1); }
    x.restore();
    // arêtes
    x.strokeStyle = 'rgba(15,10,8,0.7)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(0, TH / 2); x.lineTo(0, TH / 2 + H); x.lineTo(W2, TH + H); x.lineTo(TW, TH / 2 + H); x.lineTo(TW, TH / 2); x.stroke();
    x.beginPath(); x.moveTo(W2, TH); x.lineTo(W2, TH + H); x.strokeStyle = 'rgba(255,235,200,0.12)'; x.stroke();
    return c;
  }

  let FLOORS = [], WALLS = {}, FRONTS = [];
  G.prerender = function () {
    FLOORS = []; for (let i = 0; i < 8; i++) FLOORS.push(makeFloor(i + 1));
    WALLS = { plain: [], bannerL: makeWall(G.WALL_H, 40, 'banner', 'L'), bannerR: makeWall(G.WALL_H, 41, 'banner', 'R'), runesL: makeWall(G.WALL_H, 42, 'runes', 'L'), runesR: makeWall(G.WALL_H, 43, 'runes', 'R') };
    for (let i = 0; i < 4; i++) WALLS.plain.push(makeWall(G.WALL_H, i + 1));
    FRONTS = []; for (let i = 0; i < 3; i++) FRONTS.push(makeWall(G.FRONT_H, i + 7));
  };

  function wallImage(m, x, y) {
    const v = m.wallVar[y * m.w + x];
    if (!G.isBackWall(m, x, y)) return [FRONTS[v % 3], G.FRONT_H];
    if (v === 4 || v === 5) {
      const L = G.tileAt(m, x, y + 1) === G.T_FLOOR;
      const k = (v === 4 ? 'banner' : 'runes') + (L ? 'L' : 'R');
      return [WALLS[k], G.WALL_H];
    }
    return [WALLS.plain[v % 4], G.WALL_H];
  }

  // ---------- Décors ----------
  G.propScale = function (p) {
    const d = G.spr(p.name), def = G.PROPS[p.name] || { fp: 1 };
    if (!d) return 1;
    return (def.fp * TW / (d.fw || d.frames[0][2])) * (p.s || 1);
  };
  function drawProp(ctx, p, sx, sy, alpha) {
    const sc = G.propScale(p);
    let ok;
    if (p.flip) { ctx.save(); ctx.translate(sx, sy); ctx.scale(-1, 1); ok = G.drawSpr(ctx, p.name, 0, 0, 0, sc, null, alpha); ctx.restore(); }
    else ok = G.drawSpr(ctx, p.name, 0, sx, sy, sc, null, alpha);
    if (!ok) {
      // remplaçant : bloc de pierre
      if (!G.PROPS[p.name] || !G.PROPS[p.name].flat) { ctx.fillStyle = '#4a4038'; ctx.fillRect(sx - 12, sy - 30, 24, 30); }
    }
  }
  const FLAT_LAYER = (n) => (n === 'ritual_circle' ? 0 : n.startsWith('blood') || n === 'pit' || n === 'trapdoor' ? 1 : 2);

  // ---------- Monde ----------
  // view: { cx, cy (monde px), zoom, w, h (px css), dpr }  actors: [{x,y,draw(ctx,sx,sy,alpha)}]
  G.drawWorld = function (ctx, m, view, actors, focus, time) {
    const { zoom } = view;
    const hw = view.w / 2 / zoom, hh = view.h / 2 / zoom;
    const minSx = view.cx - hw - TW, maxSx = view.cx + hw + TW, minSy = view.cy - hh - TH, maxSy = view.cy + hh + G.WALL_H + TH * 2;
    // plage de tuiles potentiellement visibles
    const c1 = G.unIso(minSx, minSy), c2 = G.unIso(maxSx, minSy), c3 = G.unIso(minSx, maxSy), c4 = G.unIso(maxSx, maxSy);
    const x0 = Math.max(0, Math.floor(Math.min(c1.x, c2.x, c3.x, c4.x)) - 1), x1 = Math.min(m.w - 1, Math.ceil(Math.max(c1.x, c2.x, c3.x, c4.x)) + 1);
    const y0 = Math.max(0, Math.floor(Math.min(c1.y, c2.y, c3.y, c4.y)) - 1), y1 = Math.min(m.h - 1, Math.ceil(Math.max(c1.y, c2.y, c3.y, c4.y)) + 1);
    const vis = (sx, sy, pad) => sx > minSx - pad && sx < maxSx + pad && sy > minSy - pad && sy < maxSy + pad;

    // 1. sol
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (m.t[y * m.w + x] !== G.T_FLOOR) continue;
      const s = G.iso(x + 0.5, y + 0.5);
      if (!vis(s.x, s.y, 0)) continue;
      ctx.drawImage(FLOORS[m.floorVar[y * m.w + x]], s.x - TW / 2, s.y - TH / 2, TW, TH);
    }
    // ombre au pied des murs du fond (ambiance)
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (m.t[y * m.w + x] !== G.T_FLOOR) continue;
      const n = G.tileAt(m, x, y - 1) === G.T_WALL, w = G.tileAt(m, x - 1, y) === G.T_WALL;
      if (!n && !w) continue;
      const s = G.iso(x + 0.5, y + 0.5);
      ctx.beginPath();
      if (n) { ctx.moveTo(s.x - TW / 2, s.y); ctx.lineTo(s.x, s.y - TH / 2); ctx.lineTo(s.x + TW * 0.2, s.y - TH * 0.3); ctx.lineTo(s.x - TW * 0.3, s.y + TH * 0.2); }
      if (w) { ctx.moveTo(s.x, s.y - TH / 2); ctx.lineTo(s.x + TW / 2, s.y); ctx.lineTo(s.x + TW * 0.3, s.y + TH * 0.2); ctx.lineTo(s.x - TW * 0.2, s.y - TH * 0.3); }
      ctx.fill();
    }
    // 2. décors plats (sang, cercles, os…)
    const flats = m.props.filter((p) => p.flat).sort((a, b) => FLAT_LAYER(a.name) - FLAT_LAYER(b.name));
    for (const p of flats) { const s = G.iso(p.x, p.y); if (vis(s.x, s.y, 200)) drawProp(ctx, p, s.x, s.y, p.alpha); }
    if (m.decals) for (const d of m.decals) { const s = G.iso(d.x, d.y); if (vis(s.x, s.y, 200)) d.draw(ctx, s.x, s.y); }

    // 3. objets verticaux triés en profondeur
    const list = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.t[y * m.w + x] === G.T_WALL) list.push({ k: 0, d: x + y + 1, x, y });
    for (const p of m.props) if (!p.flat && p.tx >= x0 - 2 && p.tx <= x1 + 2 && p.ty >= y0 - 2 && p.ty <= y1 + 2) list.push({ k: 1, d: p.x + p.y + 0.01, p });
    for (const a of actors) list.push({ k: 2, d: a.x + a.y + 0.02, a });
    list.sort((a, b) => a.d - b.d);
    const fs = focus ? G.iso(focus.x, focus.y) : null, fd = focus ? focus.x + focus.y : 0;
    const decoByTile = {};
    for (const d of m.wallDecor) decoByTile[d.x + ',' + d.y] = d;

    for (const it of list) {
      if (it.k === 0) {
        const s = G.iso(it.x + 0.5, it.y + 0.5);
        if (!vis(s.x, s.y, 0)) continue;
        const [img, H] = wallImage(m, it.x, it.y);
        let alpha = 1;
        if (fs && H > 30 && it.d > fd && it.d - fd < 4 && Math.abs(s.x - fs.x) < TW * 1.1 && s.y - H - TH < fs.y && s.y + TH > fs.y - 90) alpha = 0.32;
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, s.x - TW / 2, s.y - TH / 2 - H, TW, TH + H);
        const deco = decoByTile[it.x + ',' + it.y];
        if (deco && H > 30) {
          const ox = deco.side === 'L' ? -TW / 4 : TW / 4, oy = TH / 4 - H * 0.52;
          const p = { name: deco.name, s: 1 };
          if (!G.drawSpr(ctx, deco.name, 0, s.x + ox, s.y + oy + 14, G.propScale(p), null, alpha)) {
            ctx.fillStyle = '#ffae4a'; ctx.beginPath(); ctx.arc(s.x + ox, s.y + oy, 3, 0, 7); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      } else if (it.k === 1) {
        const p = it.p, s = G.iso(p.x, p.y);
        if (!vis(s.x, s.y, 260)) continue;
        let alpha = p.alpha === undefined ? 1 : p.alpha;
        if (fs && it.d > fd && it.d - fd < 3.5 && Math.abs(s.x - fs.x) < TW * 1.2 && s.y > fs.y - 10 && s.y - 140 < fs.y) alpha *= 0.45;
        drawProp(ctx, p, s.x, s.y, alpha);
        if (p.glint) { // repère des objets interactifs
          const k = 0.5 + 0.5 * Math.sin(time * 4);
          ctx.fillStyle = 'rgba(255,214,120,' + (0.35 + 0.4 * k) + ')';
          ctx.beginPath(); ctx.arc(s.x, s.y - 34 - k * 4, 2.2, 0, 7); ctx.fill();
        }
      } else {
        const a = it.a, s = G.iso(a.x, a.y);
        if (!vis(s.x, s.y, 300)) continue;
        a.draw(ctx, s.x, s.y);
      }
    }
  };

  // ---------- Éclairage ----------
  const lc = document.createElement('canvas'); const lx = lc.getContext('2d');
  G.drawLighting = function (ctx, m, view, extraLights, ambient, time) {
    const LS = 0.5; // demi-résolution suffit (dégradés doux)
    const w = Math.ceil(view.w * LS), h = Math.ceil(view.h * LS);
    if (lc.width !== w || lc.height !== h) { lc.width = w; lc.height = h; }
    const z = view.zoom * LS;
    const toS = (x, y, hgt) => { const s = G.iso(x, y); return [(s.x - view.cx) * z + w / 2, (s.y - (hgt || 0) - view.cy) * z + h / 2]; };
    lx.globalCompositeOperation = 'source-over';
    lx.clearRect(0, 0, w, h);
    lx.fillStyle = ambient; lx.fillRect(0, 0, w, h);
    lx.globalCompositeOperation = 'destination-out';
    const all = m.lights.concat(extraLights || []);
    const glow = [];
    for (const L of all) {
      if (L.off) continue;
      const [sx, sy] = toS(L.x, L.y, L.h);
      const fl = L.flick ? 1 + 0.06 * Math.sin(time * 11 + L.x * 3) + 0.04 * Math.sin(time * 23 + L.y) : 1;
      const R = L.r * TW * 0.62 * z * fl;
      if (sx < -R || sy < -R || sx > w + R || sy > h + R) continue;
      const g = lx.createRadialGradient(sx, sy, 0, sx, sy, R);
      g.addColorStop(0, 'rgba(0,0,0,' + (L.i || 1) + ')'); g.addColorStop(0.55, 'rgba(0,0,0,' + 0.6 * (L.i || 1) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lx.fillStyle = g; lx.beginPath(); lx.arc(sx, sy, R, 0, 7); lx.fill();
      if (L.color) glow.push([sx, sy, R, L.color, L.gi || 0.22]);
    }
    // halo coloré additif
    lx.globalCompositeOperation = 'lighter';
    for (const [sx, sy, R, col, gi] of glow) {
      const g = lx.createRadialGradient(sx, sy, 0, sx, sy, R * 0.9);
      g.addColorStop(0, hexA(col, gi)); g.addColorStop(1, hexA(col, 0));
      lx.fillStyle = g; lx.beginPath(); lx.arc(sx, sy, R, 0, 7); lx.fill();
    }
    ctx.drawImage(lc, 0, 0, view.w, view.h);
  };
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  G.hexA = hexA;
})(window.G);
