// Sons synthétisés (WebAudio) : aucun fichier à charger.
(function (G) {
  let ac = null, master = null, amb = null;
  G.sound = { on: true };
  G.audioInit = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = G.sound.on ? 0.5 : 0; master.connect(ac.destination);
      startAmbience();
    } catch (e) { ac = null; }
  };
  G.setSound = function (on) { G.sound.on = on; if (master) master.gain.value = on ? 0.5 : 0; };

  function noiseBuf(dur) {
    const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function tone(type, f0, f1, dur, vol, delay) {
    const t = ac.currentTime + (delay || 0); const o = ac.createOscillator(); const g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.008, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, f, q, vol, type, f1, delay) {
    const t = ac.currentTime + (delay || 0); const s = ac.createBufferSource(); s.buffer = noiseBuf(dur + 0.05);
    const fl = ac.createBiquadFilter(); fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f, t); if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + dur); fl.Q.value = q;
    const g = ac.createGain(); env(g, t, 0.005, vol, dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
  }
  const SFX = {
    click() { tone('square', 660, 880, 0.05, 0.08); },
    step() { noise(0.05, 300, 1, 0.05, 'lowpass'); },
    slash() { noise(0.18, 3000, 1.2, 0.35, 'bandpass', 600); },
    hit() { noise(0.12, 900, 0.8, 0.4, 'lowpass', 200); tone('sine', 120, 50, 0.15, 0.4); },
    crit() { noise(0.2, 1800, 0.7, 0.45, 'bandpass', 300); tone('sawtooth', 220, 60, 0.25, 0.25); tone('sine', 90, 40, 0.3, 0.5); },
    splat() { noise(0.16, 500, 2, 0.3, 'bandpass', 150); },
    magic() { tone('sine', 300, 1200, 0.35, 0.18); tone('triangle', 450, 1800, 0.3, 0.1, 0.05); },
    heal() { [523, 659, 784, 1046].forEach((f, i) => tone('sine', f, 0, 0.25, 0.12, i * 0.07)); },
    shield() { tone('triangle', 200, 400, 0.3, 0.2); noise(0.3, 2000, 4, 0.08); },
    dash() { noise(0.18, 800, 0.8, 0.22, 'bandpass', 3000); },
    chest() { tone('triangle', 330, 0, 0.12, 0.2); [784, 988, 1175].forEach((f, i) => tone('sine', f, 0, 0.2, 0.12, 0.12 + i * 0.08)); },
    coin() { tone('square', 1200, 1800, 0.08, 0.07); tone('square', 1800, 2400, 0.08, 0.06, 0.06); },
    break() { noise(0.25, 1200, 0.6, 0.35, 'highpass'); tone('sine', 140, 60, 0.15, 0.2); },
    roar() { noise(0.7, 200, 1, 0.5, 'lowpass', 80); tone('sawtooth', 90, 45, 0.7, 0.3); },
    encounter() { tone('sawtooth', 110, 55, 0.5, 0.25); noise(0.5, 400, 1, 0.3, 'lowpass', 100); tone('square', 220, 0, 0.08, 0.1, 0.05); },
    victory() { [392, 523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, 0, 0.35, 0.14, i * 0.11)); },
    level() { [523, 784, 1046, 1568].forEach((f, i) => tone('square', f, 0, 0.18, 0.08, i * 0.08)); },
    defeat() { [392, 330, 262, 196].forEach((f, i) => tone('triangle', f, 0, 0.5, 0.15, i * 0.25)); },
    portal() { tone('sine', 200, 1600, 1.2, 0.2); noise(1.2, 600, 2, 0.15, 'bandpass', 3000); },
    ult() { tone('sawtooth', 80, 640, 0.6, 0.2); noise(0.6, 400, 1, 0.3, 'bandpass', 5000); },
    deny() { tone('square', 200, 150, 0.15, 0.1); },
  };
  G.sfx = function (name) { if (!ac || !G.sound.on) return; try { SFX[name] && SFX[name](); } catch (e) { } };

  // Nappe d'ambiance très discrète (drone grave modulé)
  function startAmbience() {
    amb = ac.createGain(); amb.gain.value = 0.06; amb.connect(master);
    [55, 82.4, 110.3].forEach((f, i) => {
      const o = ac.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = f;
      const lfo = ac.createOscillator(); lfo.frequency.value = 0.05 + i * 0.03; const lg = ac.createGain(); lg.gain.value = 0.4;
      const g = ac.createGain(); g.gain.value = 0.5; lfo.connect(lg); lg.connect(g.gain);
      o.connect(g); g.connect(amb); o.start(); lfo.start();
    });
  }
})(window.G);
