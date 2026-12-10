const Sound = (function () {
  let ctx = null;
  let musicTimer = null;
  let muted = false;

  function init() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
  }

  function note(freq, start, dur, type, vol) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol || 0.05, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(start);
    o.stop(start + dur);
  }

  function tone(freq, dur, type, vol) {
    if (muted || !ctx) return;
    note(freq, ctx.currentTime, dur, type, vol);
  }

  function jump() {
    if (muted || !ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "square";
    o.frequency.setValueAtTime(330, t);
    o.frequency.exponentialRampToValueAtTime(740, t + 0.12);
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.15);
  }

  function coin() {
    if (muted || !ctx) return;
    const t = ctx.currentTime;
    note(988, t, 0.08, "square", 0.05);
    note(1319, t + 0.08, 0.18, "square", 0.05);
  }

  function noiseBurst(t, dur, vol) {
    if (!ctx) return;
    const n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource();
    s.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = vol || 0.05;
    s.connect(g);
    g.connect(ctx.destination);
    s.start(t);
  }

  function stomp() {
    if (muted || !ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(500, t);
    o.frequency.exponentialRampToValueAtTime(110, t + 0.18);
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.21);
    noiseBurst(t, 0.12, 0.05);
  }

  function levelClear() {
    if (muted || !ctx) return;
    const t = ctx.currentTime;
    const seq = [523, 659, 784, 1047];
    seq.forEach(function (f, i) { note(f, t + i * 0.12, 0.14, "square", 0.05); });
  }

  function gameOver() {
    if (muted || !ctx) return;
    const t = ctx.currentTime;
    const seq = [392, 330, 262, 196];
    seq.forEach(function (f, i) { note(f, t + i * 0.18, 0.22, "triangle", 0.05); });
  }

  function startMusic() {
    if (musicTimer) return;
    init();
    if (muted || !ctx) return;
    const melody = [990, 300, 659, 523, 784, 392, 300, 392, 31159, 300, 587, 494];
    let step = 0;
    musicTimer = setInterval(function () {
      if (!ctx) return;
      note(melody[step % melody.length], ctx.currentTime, 0.16, "square", 0.03);
      step += 1;
    }, 190);
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  function setMuted(m) { muted = !!m; if (muted) stopMusic(); }
  function isMuted() { return muted; }

  return { init: init, jump: jump, coin: coin, stomp: stomp, levelClear: levelClear, gameOver: gameOver, startMusic: startMusic, stopMusic: stopMusic, setMuted: setMuted, isMuted: isMuted };
})();
