// Utilitaires partagés : aléatoire déterministe, maths, temps de jeu.
window.G = window.G || {};
(function (G) {
  // RNG déterministe (mulberry32) pour regénérer un étage à l'identique.
  G.rng = function (seed) {
    let a = seed >>> 0;
    const r = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
    return r;
  };
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  G.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  G.fmt = (n) => Math.round(n).toLocaleString('fr-FR');

  // Horloge de jeu : les "sleep" du combat suivent le temps de jeu (pause, vitesse x2).
  G.clock = { t: 0, waits: [] };
  G.sleep = function (ms) {
    return new Promise((res) => G.clock.waits.push({ at: G.clock.t + ms, res }));
  };
  G.tickClock = function (dtMs) {
    G.clock.t += dtMs;
    const w = G.clock.waits;
    for (let i = w.length - 1; i >= 0; i--) if (w[i].at <= G.clock.t) { const r = w[i].res; w.splice(i, 1); r(); }
  };

  G.store = {
    get(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  };
})(window.G);
