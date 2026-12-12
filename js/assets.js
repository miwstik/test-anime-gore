// Chargement des atlas de sprites (assets/actors.json, assets/props.json) et dessin.
(function (G) {
  const A = (G.A = { sprites: {}, imgs: {}, ready: false });

  function loadImg(src) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('image ' + src));
      im.src = src;
    });
  }

  G.loadAssets = async function (onProgress) {
    const packs = ['assets/actors.json', 'assets/props.json'];
    const jobs = [];
    for (const p of packs) {
      try {
        const r = await fetch(p);
        if (!r.ok) throw new Error(p);
        const j = await r.json();
        for (const [k, file] of Object.entries(j.images)) jobs.push({ key: k, src: 'assets/' + file });
        Object.assign(A.sprites, j.sprites);
      } catch (e) { console.warn('Pack manquant', p, e); }
    }
    let done = 0;
    await Promise.all(jobs.map(async (job) => {
      try { A.imgs[job.key] = await loadImg(job.src); } catch (e) { console.warn(e); }
      done++; onProgress && onProgress(done / Math.max(1, jobs.length));
    }));
    A.ready = true;
  };

  G.spr = (name) => {
    const d = A.sprites[name];
    return d && A.imgs[d.img] ? d : null;
  };
  G.nFrames = (name) => { const d = G.spr(name); return d ? d.frames.length : 1; };
  G.frameAt = function (name, t, loop) {
    const d = G.spr(name); if (!d) return 0;
    const n = d.frames.length, f = Math.floor(t * (d.fps || 8));
    return loop === false ? Math.min(n - 1, f) : f % n;
  };
  // Hauteur "corps" utilisée pour mettre un acteur à la taille voulue.
  G.sprH = (name) => { const d = G.spr(name); return d ? (d.bodyH || d.ay || d.frames[0][3]) : 80; };

  // Dessine un sprite ancré sur (x,y) = point de contact au sol.
  // face : 'right' | 'left' — retourne le sprite si besoin.
  G.drawSpr = function (ctx, name, frame, x, y, scale, face, alpha) {
    const d = G.spr(name);
    if (!d) return false;
    const f = d.frames[Math.max(0, Math.min(d.frames.length - 1, frame | 0))];
    const flip = face && d.facing && face !== d.facing;
    ctx.save();
    if (alpha !== undefined && alpha < 1) ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(A.imgs[d.img], f[0], f[1], f[2], f[3], -d.ax * scale, -d.ay * scale, f[2] * scale, f[3] * scale);
    ctx.restore();
    return true;
  };

  // Version "flash" : redessine la silhouette teintée (dégâts, sélection).
  const tmp = document.createElement('canvas'); const tctx = tmp.getContext('2d');
  G.drawSprFlash = function (ctx, name, frame, x, y, scale, face, color, alpha) {
    const d = G.spr(name); if (!d) return;
    const f = d.frames[Math.max(0, Math.min(d.frames.length - 1, frame | 0))];
    tmp.width = f[2]; tmp.height = f[3];
    tctx.clearRect(0, 0, f[2], f[3]);
    tctx.globalCompositeOperation = 'source-over';
    tctx.drawImage(A.imgs[d.img], f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = color; tctx.fillRect(0, 0, f[2], f[3]);
    const flip = face && d.facing && face !== d.facing;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.drawImage(tmp, -d.ax * scale, -d.ay * scale, f[2] * scale, f[3] * scale);
    ctx.restore();
  };

  // Remplaçant si un sprite manque : silhouette simple.
  G.drawFallback = function (ctx, x, y, h, color) {
    ctx.save();
    ctx.fillStyle = color || '#888';
    ctx.beginPath(); ctx.ellipse(x, y - h * 0.45, h * 0.2, h * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  G.shadow = function (ctx, x, y, w) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
})(window.G);
