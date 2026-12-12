// Interface HTML : HUD d'exploration, mini-carte, menus, interface de combat.
(function (G) {
  const UI = (G.UI = {});
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const on = (id, ev, fn) => $(id).addEventListener(ev, (e) => { G.audioInit(); fn(e); });

  // ---------- vignettes (portraits) générées depuis les atlas ----------
  const thumbs = {};
  G.thumb = function (name, fallbackColor) {
    if (thumbs[name]) return thumbs[name];
    const d = G.spr(name);
    const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#2a2236'); g.addColorStop(1, '#0d0a12'); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
    if (d) {
      const f = d.frames[0], img = G.A.imgs[d.img];
      if (name.startsWith('portrait') || name.startsWith('icon')) {
        const s = Math.min(f[2], f[3]); x.drawImage(img, f[0] + (f[2] - s) / 2, f[1] + (f[3] - s) / 2, s, s, 0, 0, 96, 96);
      } else {
        // tête/buste : carré en haut du sprite, centré sur l'ancre
        const bodyH = d.ay, s = Math.max(24, bodyH * 0.62);
        let sx = d.ax - s / 2; const flip = d.facing === 'right';
        const sy = Math.max(0, d.ay - bodyH);
        x.save(); if (flip) { x.translate(96, 0); x.scale(-1, 1); }
        x.drawImage(img, f[0] + Math.max(0, sx), f[1] + sy, s, s, 0, 0, 96, 96); x.restore();
      }
    } else { x.fillStyle = fallbackColor || '#666'; x.beginPath(); x.arc(48, 52, 26, 0, 7); x.fill(); }
    return (thumbs[name] = 'url(' + c.toDataURL() + ')');
  };
  const heroPortrait = (id) => G.thumb(G.spr(G.HEROES[id].portrait) ? G.HEROES[id].portrait : G.HEROES[id].anims.idle, G.HEROES[id].color);
  const foePortrait = (def) => G.thumb(def.portrait && G.spr(def.portrait) ? def.portrait : def.anims.idle, '#7a2bd1');

  // ---------- init ----------
  UI.init = function () {
    on('t-new', 'click', () => { if (G.hasSave() && !UI._confirmNew) { UI._confirmNew = true; $('t-new').textContent = 'Confirmer : effacer la sauvegarde ?'; return; } $('title').hidden = true; G.newGame(); });
    on('t-cont', 'click', () => { $('title').hidden = true; G.continueGame(); });
    // actions exploration
    const tap = (id, fn) => $(id).addEventListener('pointerdown', (e) => { e.preventDefault(); G.audioInit(); if (G.mode === 'explore' && !UI.modalOpen()) fn(); });
    tap('a-int', () => G.interact());
    tap('a-dash', () => G.Explore.tryDash(null));
    tap('a-bag', () => UI.openBag());
    tap('a-map', () => UI.openMap());
    tap('a-quick', () => G.usePotionQuick());
    tap('bubble', () => G.interact());
    tap('mmc', () => UI.openMap());
    on('bmenu', 'click', () => UI.openMenu());
    joystick();
    // combat
    on('c-auto', 'click', () => { G.Combat.setAuto(!G.Combat.auto); UI.combatRefresh(); });
    on('c-spd', 'click', () => { G.Combat.speed = G.Combat.speed === 2 ? 1 : 2; G.state.speed2x = G.Combat.speed === 2; UI.combatRefresh(); });
    on('c-pause', 'click', () => UI.openMenu(true));
    on('c-atk', 'click', () => act('attack'));
    on('c-def', 'click', () => act('defend'));
    on('c-ult', 'click', () => { const u = cur(); if (u && u.ult >= 100) act(G.HEROES[u.key].ult); });
    on('c-obj', 'click', () => toggleItems());
    $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal' && UI._dismissable) UI.closeModal(); });
  };
  UI.loading = (k) => { $('ld').style.width = Math.round(k * 100) + '%'; };
  UI.title = function () {
    $('loading').hidden = true; $('title').hidden = false; $('hud').hidden = true;
    $('t-cont').hidden = !G.hasSave(); UI._confirmNew = false; $('t-new').textContent = 'Nouvelle partie';
  };
  UI.showHud = (b) => { $('hud').hidden = !b; $('vig').hidden = false; };

  // ---------- joystick (base qui se recentre sous le doigt) ----------
  function joystick() {
    const zone = $('joyzone'), base = $('joy'), knob = $('knob');
    let id = null, cx = 0, cy = 0; const R = 46;
    const home = () => { base.style.left = ''; base.style.top = ''; base.style.bottom = ''; };
    const start = (e) => {
      if (id !== null || G.mode !== 'explore') return;
      e.preventDefault(); G.audioInit(); id = e.pointerId;
      const rect = base.getBoundingClientRect();
      if (e.currentTarget === zone) {
        base.style.left = (e.clientX - rect.width / 2) + 'px'; base.style.top = (e.clientY - rect.height / 2) + 'px'; base.style.bottom = 'auto';
        cx = e.clientX; cy = e.clientY;
      } else { cx = rect.left + rect.width / 2; cy = rect.top + rect.height / 2; }
      try { e.currentTarget.setPointerCapture(id); } catch (_) { }
      move(e);
    };
    const move = (e) => {
      if (e.pointerId !== id) return;
      let dx = e.clientX - cx, dy = e.clientY - cy; const l = Math.hypot(dx, dy);
      if (l > R) { dx = (dx / l) * R; dy = (dy / l) * R; }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      G.joy.x = dx / R; G.joy.y = dy / R;
    };
    const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; G.joy.x = G.joy.y = 0; home(); };
    for (const el of [zone, base]) { el.addEventListener('pointerdown', start); el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); }
  }

  // ---------- HUD ----------
  UI.quest = function () {
    const m = G.map; if (!m) return;
    const st = G.state, info = m.info;
    $('q-t').textContent = 'ÉTAGE ' + info.n + (info.boss ? ' · GARDIEN' : ' · OBJECTIF');
    let o;
    if (info.boss) o = m.portal ? 'Franchir le portail runique' : 'Vaincre ' + G.ENEMIES[info.boss].name;
    else o = st.key ? 'Rejoindre le portail runique' : 'Trouver la clé des ombres';
    $('q-o').textContent = o;
    $('quest').classList.toggle('done', !!(st.key || m.portal && info.boss));
  };
  let lastHud = '', teamBuilt = false;
  UI.tick = function () {
    if (G.mode === 'explore' || G.mode === 'transition') hud();
    if (G.mode === 'explore' && G.map) drawMini($('mmc'), 8.5, true);
  };
  function buildTeam() {
    $('team').innerHTML = G.PARTY_ORDER.map((id, i) => '<div class="tm' + (i === 0 ? ' lead' : '') + '" id="tm-' + id + '"><div class="por" style="background-image:' + heroPortrait(id) + '"></div><div><div class="nm"><span>' + G.HEROES[id].name + '</span><small id="tml-' + id + '"></small></div><div class="bar hp"><i id="tmh-' + id + '"></i><b id="tmt-' + id + '"></b></div><div class="bar mp"><i id="tmm-' + id + '"></i></div></div></div>').join('');
    teamBuilt = true;
    // le bandeau de quête se place sous le panneau d'équipe
    requestAnimationFrame(() => { const r = $('team').getBoundingClientRect(); document.documentElement.style.setProperty('--qt', (r.height + 14) + 'px'); });
  }
  function hud() {
    const st = G.state; if (!st) return;
    if (!teamBuilt) buildTeam();
    const key = G.PARTY_ORDER.map((id) => { const h = st.heroes[id]; return h.lvl + ',' + h.hp + ',' + h.mp; }).join('|') + '|' + Math.round(st.stamina) + '|' + st.gold + '|' + st.shards + '|' + st.items.potion;
    if (key !== lastHud) {
      lastHud = key;
      for (const id of G.PARTY_ORDER) {
        const h = st.heroes[id], mx = G.heroMax(id), hp = Math.max(0, h.hp);
        $('tml-' + id).textContent = 'Nv ' + h.lvl;
        $('tmh-' + id).style.width = (100 * hp / mx.hp) + '%';
        $('tmt-' + id).textContent = G.fmt(hp) + ' / ' + G.fmt(mx.hp);
        $('tmm-' + id).style.width = (100 * h.mp / mx.mp) + '%';
        $('tm-' + id).classList.toggle('ko', hp <= 1);
      }
      $('h-gold').textContent = G.fmt(st.gold); $('h-sh').textContent = st.shards;
      $('st-ring').style.strokeDashoffset = (207.3 * (1 - st.stamina / 100)).toFixed(1);
      $('a-dash').classList.toggle('low', st.stamina < 30);
      $('a-pot').textContent = st.items.potion; $('a-pot').classList.toggle('zero', !st.items.potion);
    }
    // action contextuelle + bulle
    const t0 = G.mode === 'explore' ? G.Explore.target : null, t = t0 && t0.interact ? t0 : null, b = $('bubble');
    $('a-int').classList.toggle('hot', !!t); $('a-int').classList.toggle('idle', !t);
    if (t && G.view) {
      const label = t.interact.type === 'portal' ? (st.key || G.map.info.boss ? 'Franchir le portail' : 'Portail scellé') : t.interact.label || 'Examiner';
      $('bub-t').textContent = label;
      $('a-int-l').textContent = label.split(' ')[0];
      const s = G.iso(t.x, t.y), v = G.view;
      const x = (s.x - v.cx) * v.zoom + v.w / 2, y = (s.y - 64 - v.cy) * v.zoom + v.h / 2;
      b.style.left = G.clamp(x, 120, v.w - 120) + 'px'; b.style.top = G.clamp(y, 230, v.h - 260) + 'px'; b.hidden = false;
    } else { b.hidden = true; $('a-int-l').textContent = 'Interagir'; }
  }

  // ---------- mini-carte ----------
  function drawMini(c, cells, around) {
    const m = G.map, p = G.Explore.p, x = c.getContext('2d'), W = c.width, H = c.height;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    x.fillStyle = '#0d121a'; x.fillRect(0, 0, W, H);
    const cs = W / (cells * 2);
    const ox = around ? p.x : m.w / 2, oy = around ? p.y : m.h / 2;
    const T = (wx, wy) => { const rx = (wx - ox) * cs, ry = (wy - oy) * cs; const a = Math.PI / 4; return [W / 2 + (rx * Math.cos(a) - ry * Math.sin(a)), H / 2 + (rx * Math.sin(a) + ry * Math.cos(a)) * 0.5]; };
    x.save(); x.translate(W / 2, H / 2); x.scale(1, 0.5); x.rotate(Math.PI / 4); x.translate(-ox * cs, -oy * cs);
    for (let yy = 0; yy < m.h; yy++) for (let xx = 0; xx < m.w; xx++) {
      const i = yy * m.w + xx; if (!m.seen[i]) continue;
      const t = m.t[i];
      if (t === G.T_FLOOR) { x.fillStyle = m.block[i] ? '#3a3f4c' : '#56606f'; x.fillRect(xx * cs, yy * cs, cs + 0.5, cs + 0.5); }
      else if (t === G.T_WALL) { x.fillStyle = '#20252f'; x.fillRect(xx * cs, yy * cs, cs + 0.5, cs + 0.5); }
    }
    x.restore();
    const dot = (wx, wy, col, r) => { const [sx, sy] = T(wx, wy); x.fillStyle = col; x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); };
    const seen = (wx, wy) => m.seen[Math.floor(wy) * m.w + Math.floor(wx)];
    for (const e of m.enemies) if (seen(e.x, e.y)) dot(e.x, e.y, e.boss ? '#ff3030' : '#e04040', e.boss ? W / 30 : W / 55);
    if (m.portal && seen(m.portal.x, m.portal.y)) dot(m.portal.x, m.portal.y, '#b46bff', W / 34);
    if (m.altar && m.altar.interact && seen(m.altar.x, m.altar.y)) {
      const [sx, sy] = T(m.altar.x, m.altar.y); x.fillStyle = '#ffcf4a'; x.strokeStyle = '#3a2808'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(sx, sy - W / 16); x.arc(sx, sy - W / 11, W / 30, Math.PI * 0.85, Math.PI * 2.15); x.closePath(); x.fill(); x.stroke();
    }
    for (const pr of m.props) if (pr.interact && pr.interact.type === 'chest' && seen(pr.x, pr.y)) dot(pr.x, pr.y, '#ffd77a', W / 70);
    // joueur
    const [px, py] = T(p.x, p.y); const a = p.face === 'right' ? -0.45 : Math.PI + 0.45;
    x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2); x.fillStyle = '#7fe3ff'; x.strokeStyle = '#0a2030'; x.lineWidth = 2;
    const s = W / 22; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.7, s * 0.8); x.lineTo(0, s * 0.35); x.lineTo(-s * 0.7, s * 0.8); x.closePath(); x.fill(); x.stroke(); x.restore();
  }

  // ---------- messages ----------
  let toastT = null;
  UI.toast = function (msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); };
  let banT = null;
  UI.banner = function (txt) { $('ban-t').textContent = txt; const b = $('banner'); b.classList.add('on'); clearTimeout(banT); banT = setTimeout(() => b.classList.remove('on'), 2000); };
  UI.fade = function (inOut, cb) { $('fade').classList.toggle('on', inOut); if (cb) setTimeout(cb, 480); };
  UI.encounterFx = function (cb) {
    const e = $('enc'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go');
    setTimeout(() => { cb(); setTimeout(() => { e.classList.remove('go'); }, 60); }, 760);
  };

  // ---------- modales ----------
  UI.modalOpen = () => !$('modal').hidden;
  UI.closeModal = function () { $('modal').hidden = true; if (UI._onClose) { const f = UI._onClose; UI._onClose = null; f(); } };
  function modal(html, dismissable, onClose) {
    $('mbox').innerHTML = html; $('modal').hidden = false; UI._dismissable = dismissable; UI._onClose = onClose || null;
  }
  UI.escape = function () { if (UI.modalOpen() && UI._dismissable) UI.closeModal(); else if (G.mode === 'explore') UI.openMenu(); else if (G.mode === 'combat') UI.openMenu(true); };
  UI.dialog = function (title, text) {
    modal('<h2>' + esc(title) + '</h2><p>' + esc(text) + '</p><div class="btns"><button class="btn" id="m-ok">Continuer</button></div>', true);
    $('m-ok').onclick = () => UI.closeModal();
  };
  UI.openMenu = function (inCombat) {
    if (inCombat) G.Combat.paused = true;
    modal('<h2>Pause</h2><div class="keys"><b>Exploration</b> : joystick ou ZQSD/WASD/flèches · <b>Espace</b> esquive · <b>E</b> interagir · <b>I</b> sac · <b>M</b> carte · <b>Q</b> potion.<br><b>Combat</b> : touchez un ennemi pour le cibler · <b>1</b> attaque · <b>2-3</b> compétences · <b>4</b> ultime · <b>5</b> défense · <b>Tab</b> cible suivante.</div>' +
      '<div class="btns"><button class="btn" id="m-res">Reprendre</button><button class="btn sec" id="m-snd">Son : ' + (G.sound.on ? 'activé' : 'coupé') + '</button><button class="btn sec" id="m-ttl">Écran titre</button></div>', true, () => { if (inCombat) G.Combat.paused = false; });
    $('m-res').onclick = () => UI.closeModal();
    $('m-snd').onclick = () => { G.setSound(!G.sound.on); G.state.sound = G.sound.on; G.save(); $('m-snd').textContent = 'Son : ' + (G.sound.on ? 'activé' : 'coupé'); };
    $('m-ttl').onclick = () => { G.save(); UI._onClose = null; $('modal').hidden = true; G.toTitle(); };
  };
  UI.openMap = function () {
    modal('<h2>' + esc(G.map.info.title) + '</h2><canvas id="bigmap" width="640" height="640"></canvas><div class="btns"><button class="btn" id="m-ok">Fermer</button></div>', true);
    drawMini($('bigmap'), Math.max(G.map.w, G.map.h) * 0.62, false);
    $('m-ok').onclick = () => UI.closeModal();
  };

  // Sac : objets, équipe, boutique
  let bagTab = 'items';
  UI.openBag = function (tab) {
    if (tab) bagTab = tab;
    const st = G.state;
    let body = '';
    if (bagTab === 'items') {
      body = Object.entries(G.ITEMS).map(([id, it]) => {
        const usable = id !== 'bombe' && st.items[id] > 0;
        return '<button class="it" data-use="' + id + '"' + (usable ? '' : ' disabled') + '><span>' + esc(it.name) + '<small>' + esc(it.desc) + '</small></span><b>×' + (st.items[id] || 0) + '</b></button>';
      }).join('');
    } else if (bagTab === 'team') {
      body = G.PARTY_ORDER.map((id) => {
        const h = G.HEROES[id], s = st.heroes[id], x = G.statAt(h.base, s.lvl), mx = G.heroMax(id);
        return '<div class="stat"><div class="por" style="background-image:' + heroPortrait(id) + '"></div><div><div style="display:flex;justify-content:space-between;font-weight:800;font-size:18px"><span>' + esc(h.name) + ' <small style="color:var(--dim);font-weight:600">' + esc(h.role) + '</small></span><span>NV ' + s.lvl + '</span></div>' +
          '<div class="bar hp" style="margin-top:4px"><i style="width:' + (100 * Math.max(0, s.hp) / mx.hp) + '%"></i><b>' + G.fmt(Math.max(0, s.hp)) + '/' + G.fmt(mx.hp) + '</b></div>' +
          '<div class="bar mp" style="margin-top:3px"><i style="width:' + (100 * s.mp / mx.mp) + '%"></i><b>' + s.mp + '/' + mx.mp + '</b></div>' +
          '<div class="g"><span>ATQ <b>' + x.atk * 10 + '</b></span><span>MAG <b>' + x.mag * 10 + '</b></span><span>DÉF <b>' + x.def + '</b></span><span>VIT <b>' + x.spd + '</b></span></div>' +
          '<div class="bar ult" style="height:5px;margin-top:4px" title="Expérience"><i style="width:' + (100 * s.xp / G.xpFor(s.lvl)) + '%"></i></div></div></div>';
      }).join('');
    } else {
      const shop = [['potion', 20, 'gold'], ['ether', 35, 'gold'], ['bombe', 45, 'gold'], ['phenix', 3, 'shards']];
      body = '<p style="font-size:15px;color:var(--dim)">Un marchand spectral murmure ses prix depuis l’ombre.</p>' + shop.map(([id, price, cur]) => {
        const ok = cur === 'gold' ? st.gold >= price : st.shards >= price;
        return '<button class="it" data-buy="' + id + '"' + (ok ? '' : ' disabled') + '><span>' + esc(G.ITEMS[id].name) + ' <small>possédé : ' + (st.items[id] || 0) + '</small></span><b>' + price + ' ' + (cur === 'gold' ? 'or' : 'éclats') + '</b></button>';
      }).join('');
    }
    modal('<h2>Sac</h2><div class="tabs"><button data-tab="items" class="' + (bagTab === 'items' ? 'on' : '') + '">Objets</button><button data-tab="team" class="' + (bagTab === 'team' ? 'on' : '') + '">Équipe</button><button data-tab="shop" class="' + (bagTab === 'shop' ? 'on' : '') + '">Marchand</button></div>' +
      '<div style="display:grid;gap:6px">' + body + '</div><div style="margin-top:10px;display:flex;gap:10px"><span class="coin">' + G.fmt(st.gold) + '</span><span class="coin sh">' + st.shards + '</span></div><div class="btns"><button class="btn" id="m-ok">Fermer</button></div>', true);
    $('m-ok').onclick = () => UI.closeModal();
    $('mbox').querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { G.sfx('click'); UI.openBag(b.dataset.tab); }));
    $('mbox').querySelectorAll('[data-use]').forEach((b) => (b.onclick = () => { useOutside(b.dataset.use); UI.openBag(); }));
    $('mbox').querySelectorAll('[data-buy]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.buy, price = { potion: 20, ether: 35, bombe: 45, phenix: 3 }[id];
      if (id === 'phenix') { if (st.shards < price) return; st.shards -= price; } else { if (st.gold < price) return; st.gold -= price; }
      st.items[id] = (st.items[id] || 0) + 1; G.sfx('coin'); G.save(); UI.openBag();
    }));
  };
  function useOutside(id) {
    const st = G.state;
    if (!st.items[id]) return;
    if (id === 'potion') { G.usePotionQuick(); return; }
    if (id === 'ether') { st.items.ether--; for (const h of G.PARTY_ORDER) st.heroes[h].mp = Math.min(G.heroMax(h).mp, st.heroes[h].mp + 40); G.sfx('heal'); }
    if (id === 'phenix') {
      const t = G.PARTY_ORDER.find((h) => st.heroes[h].hp <= 1);
      if (!t) { UI.toast('Personne à relever'); return; }
      st.items.phenix--; st.heroes[t].hp = Math.round(G.heroMax(t).hp * 0.5); G.sfx('heal');
    }
    G.save();
  }

  // ---------- combat ----------
  const cur = () => (G.Combat.pending ? G.Combat.pending.u : null);
  function act(skill) {
    const u = cur(); if (!u || G.Combat.auto) return;
    const S = G.SKILLS[skill]; if (!S) return;
    if (S.mp && u.mp < S.mp) { G.sfx('deny'); return; }
    G.sfx('click'); $('itemsPop').hidden = true;
    G.Combat.choose({ S, id: skill, target: G.Combat.target });
  }
  function toggleItems() {
    const p = $('itemsPop');
    if (!p.hidden) { p.hidden = true; return; }
    if (!cur() || G.Combat.auto) return;
    const st = G.state, anyDead = G.Combat.heroes().some((h) => h.dead);
    p.innerHTML = Object.entries(G.ITEMS).map(([id, it]) => {
      const ok = st.items[id] > 0 && (id !== 'phenix' || anyDead);
      return '<button class="it" data-it="' + id + '"' + (ok ? '' : ' disabled') + '><span>' + esc(it.name) + '<small>' + esc(it.desc) + '</small></span><b>×' + (st.items[id] || 0) + '</b></button>';
    }).join('');
    p.style.bottom = (window.innerHeight - $('cmds').getBoundingClientRect().top + 8) + 'px';
    p.hidden = false;
    p.querySelectorAll('[data-it]').forEach((b) => (b.onclick = () => { p.hidden = true; G.sfx('click'); G.Combat.choose({ item: b.dataset.it }); }));
  }
  UI.combatKey = function (code) {
    if (UI.modalOpen()) return;
    const u = cur();
    if (code === 'Tab') { const f = G.Combat.foes(); if (f.length) { const i = f.indexOf(G.Combat.target); G.Combat.setTarget(f[(i + 1) % f.length]); } return; }
    if (!u) return;
    const H = G.HEROES[u.key];
    if (code === 'Digit1') act('attack');
    if (code === 'Digit2') act(H.skills[0]);
    if (code === 'Digit3') act(H.skills[1]);
    if (code === 'Digit4' && u.ult >= 100) act(H.ult);
    if (code === 'Digit5') act('defend');
    if (code === 'Digit6') toggleItems();
  };

  UI.combatOpen = function () {
    $('hud').hidden = true; $('combat').hidden = false; $('itemsPop').hidden = true;
    const ia = $('ic-atk');
    if (G.spr('icon_attack')) { ia.style.backgroundImage = G.thumb('icon_attack'); ia.innerHTML = ''; }
    else ia.innerHTML = '<svg viewBox="0 0 32 32" style="width:100%;height:100%"><path d="M26 3l3 3-15 15-3-3zM10 19l3 3-4 4-1 3-3-3 3-1z" fill="#c69bff"/></svg>';
    $('party').innerHTML = G.PARTY_ORDER.map((id) => '<div class="pc panel" id="pc-' + id + '"><div class="por" style="background-image:' + heroPortrait(id) + '"></div><div class="nm">' + G.HEROES[id].name.toUpperCase() + '<small id="pcl-' + id + '"></small></div><div class="bars"><div class="bar hpg"><i id="pch-' + id + '"></i><b id="pcht-' + id + '"></b></div><div class="bar mp"><i id="pcm-' + id + '"></i></div><div class="bar ult"><i id="pcu-' + id + '"></i></div></div></div>').join('');
    UI.combatRefresh();
  };
  UI.combatClose = function () { $('combat').hidden = true; $('hud').hidden = !(G.mode !== 'title' && G.state); if (UI.modalOpen()) { UI._onClose = null; $('modal').hidden = true; } };
  UI.combatViewport = function () {
    const o = $('order').getBoundingClientRect(), b = $('cbot').getBoundingClientRect();
    if (!o.height) return { top: 0, bottom: window.innerHeight };
    // paysage bas : les panneaux sont sur les côtés, la scène occupe toute la hauteur
    if (window.innerWidth > window.innerHeight && window.innerHeight < 560) return { top: o.bottom, bottom: window.innerHeight - 10 };
    return { top: o.bottom, bottom: b.top + 30 };
  };
  let capT = null;
  UI.caption = function (txt, hero) {
    const c = $('caption');
    c.innerHTML = esc(txt).replace(/\[(.+?)\]/, '<em>[$1]</em>');
    c.style.top = ($('prompt').getBoundingClientRect().top - 44) + 'px';
    c.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => c.classList.remove('on'), 1500);
  };

  UI.combatRefresh = function () {
    const C = G.Combat; if (!C.active) return;
    $('c-auto').classList.toggle('on', !!C.auto); $('c-spd').classList.toggle('on', C.speed === 2);
    // haut : boss ou groupe
    const foes = C.units.filter((u) => u.side === 'foe');
    const boss = foes.find((f) => f.boss);
    const lv = Math.round(3 + C.info.n * 3.6);
    if (boss) {
      const pct = Math.ceil((100 * boss.hp) / boss.maxhp);
      $('ci-t').textContent = 'BOSS · ' + boss.name + ' · Nv ' + (lv + 3);
      $('ci-hp').style.width = pct + '%'; $('ci-pct').textContent = pct + ' %';
    } else {
      const tot = foes.reduce((a, f) => a + f.maxhp, 0), hp = foes.reduce((a, f) => a + f.hp, 0);
      const names = {}; foes.forEach((f) => (names[f.name] = (names[f.name] || 0) + 1));
      $('ci-t').textContent = Object.entries(names).map(([n, k]) => (k > 1 ? k + '× ' : '') + n).join(' · ') + ' · Nv ' + lv;
      $('ci-hp').style.width = (100 * hp / tot) + '%'; $('ci-pct').textContent = '';
    }
    // ordre des tours
    const q = [C.current].concat(C.preview(5)).filter(Boolean).slice(0, 6);
    const curU = q[0];
    $('ord').innerHTML = q.map((u, i) => '<div class="tk ' + (u.side === 'foe' ? 'foe' : '') + (i === 0 ? ' cur' : '') + '" title="' + esc(u.name) + '" style="background-image:' + (u.side === 'hero' ? heroPortrait(u.key) : foePortrait(u.def)) + '"></div>' + (i === 0 ? '<span class="sep">›</span>' : '')).join('') +
      (curU ? '<div class="lbl">Tour de ' + esc(curU.side === 'hero' ? curU.name : curU.name) + '<small>bleu : alliés · rouge : ennemis</small></div>' : '');
    // équipe
    for (const u of C.heroes()) {
      $('pch-' + u.key).style.width = (100 * u.hp / u.maxhp) + '%'; $('pcht-' + u.key).textContent = G.fmt(u.hp) + ' / ' + G.fmt(u.maxhp);
      $('pcm-' + u.key).style.width = (100 * u.mp / u.maxmp) + '%'; $('pcl-' + u.key).textContent = u.dead ? 'K.O.' : u.mp + ' PM';
      $('pcu-' + u.key).style.width = Math.min(100, u.ult || 0) + '%';
      $('pc-' + u.key).classList.toggle('cur', C.current === u); $('pc-' + u.key).classList.toggle('ko', u.dead);
    }
    // bandeau d'état
    const pend = cur(), pr = $('prompt');
    const tgt = C.target && !C.target.dead ? C.target : C.foes()[0];
    if (C.over) pr.innerHTML = '<span><b>Combat terminé</b></span>';
    else if (pend && !C.auto) pr.innerHTML = '<span>À toi : <b>' + esc(pend.name) + '</b></span><span class="tg">Cible : ' + esc(tgt ? tgt.name : '—') + ' <small>(touchez un ennemi)</small></span>';
    else if (C.auto) pr.innerHTML = '<span><b>Combat automatique</b></span><span class="tg"><small>touchez AUTO pour reprendre la main</small></span>';
    else if (C.current) pr.innerHTML = '<span>' + (C.current.side === 'foe' ? 'Tour ennemi : ' : 'Tour de ') + '<b>' + esc(C.current.name) + '</b>…</span>';
    pr.classList.toggle('foe', !!(C.current && C.current.side === 'foe' && !pend));
    // commandes
    const u = pend ? pend : (C.current && C.current.side === 'hero' ? C.current : C.heroes().find((h) => !h.dead));
    const can = !!pend && !C.auto;
    const H = G.HEROES[u.key];
    $('skl').innerHTML = H.skills.map((id) => {
      const S = G.SKILLS[id], ic = S.icon && G.spr(S.icon) ? 'background-image:' + G.thumb(S.icon) : '';
      const glyph = ic ? '' : { fracas: '✦', egide: '⛨', runes: '✷', sceau: '✚' }[id] || '✦';
      const enough = u.mp >= S.mp;
      return '<button class="cb" data-sk="' + id + '"' + (can && enough ? '' : ' disabled') + '><span class="ic" style="' + ic + ';color:' + H.color + ';border:1px solid #56637a">' + glyph + '</span>' + esc(S.name) + '<small><span class="cost' + (enough ? '' : ' no') + '">' + S.mp + ' PM</span> · ' + esc(S.tag || '') + '</small></button>';
    }).join('');
    $('skl').querySelectorAll('[data-sk]').forEach((b) => (b.onclick = () => act(b.dataset.sk)));
    $('c-atk').disabled = !can; $('c-def').disabled = !can; $('c-obj').disabled = !can;
    const nItems = Object.values(G.state.items).reduce((a, b) => a + b, 0);
    $('obj-n').textContent = '(' + nItems + ')';
    const ult = Math.floor(u.ult || 0), U = G.SKILLS[H.ult];
    $('c-ult').disabled = !(can && ult >= 100);
    $('c-ult').classList.toggle('ready', ult >= 100);
    $('ult-p').textContent = ult >= 100 ? 'PRÊT' : ult + ' %';
    $('ult-n').textContent = ult >= 100 ? U.name : 'Ultime';
    $('ult-s').textContent = ult >= 100 ? U.desc.replace('Ultime : ', '') : 'se charge en combattant';
    $('ult-f').style.height = Math.min(100, ult) + '%';
  };
  // rafraîchit les barres pendant les animations
  setInterval(() => { if (G.Combat.active && G.mode === 'combat') UI.combatRefresh(); }, 250);

  UI.victory = function (r) {
    modal('<h2>Victoire</h2><div class="rew"><span>Expérience : <b>+' + G.fmt(r.xp) + '</b></span><span>Or : <b>+' + G.fmt(r.gold) + '</b></span>' +
      (r.drops.length ? '<span>Butin : <b>' + r.drops.map((d) => esc(G.ITEMS[d].name)).join(', ') + '</b></span>' : '') +
      (r.boss ? "<span>Éclats d'âme : <b>+3</b></span>" : '') +
      r.levelUps.map((l) => '<span class="lv">▲ ' + esc(l) + '</span>').join('') + '</div>' +
      (r.boss ? '<p>Le gardien s’effondre. Un portail runique s’ouvre au fond de l’arène.</p>' : '') +
      '<div class="btns"><button class="btn" id="m-ok">Continuer</button></div>', false);
    $('m-ok').onclick = () => { UI._onClose = null; $('modal').hidden = true; G.returnToExplore(); };
  };
  UI.defeat = function () {
    modal("<h2>L'équipe est tombée</h2><p>Les ombres du Tartare se referment sur vous. Vous pouvez reprendre l'étage depuis son entrée (vous perdez 15 % de votre or).</p><div class='btns'><button class='btn' id='m-retry'>Réessayer l'étage</button><button class='btn sec' id='m-ttl'>Écran titre</button></div>", false);
    $('m-retry').onclick = () => { $('modal').hidden = true; G.retryFloor(); };
    $('m-ttl').onclick = () => { $('modal').hidden = true; G.retryFloor(); G.toTitle(); };
  };
})(window.G);
