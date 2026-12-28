// 소리: config.js에 파일이 있으면 그 파일을, 없거나 읽지 못하면 간단한 전자음을 냅니다.
const Sound = (() => {
  let ac = null, out = null, bus = null, veil = null, calm = false, room = 1, dec = null, on = true, node = null, file = null, want = '', noise;
  try { on = localStorage.getItem('fori-sound') !== 'off'; } catch {}
  const bufs = {};
  // 파일을 한 번만 읽어 둡니다. 이음매 없이 반복하고, 여러 번 겹쳐 낼 수 있습니다.
  const load = src => bufs[src] || (bufs[src] = fetch(src).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => (ac || dec).decodeAudioData(b, y, n))).then(b => (load.ok[src] = b)));
  load.ok = {};
  // 화면을 누르기 전에 미리 풀어 두어, 누르는 순간 음악이 늦지 않고 바로 시작되게 합니다.
  try { dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100); } catch {}
  const early = l => { if (dec || ac) for (const s of l) if (s) load(s).catch(() => { delete bufs[s]; }); };
  const tone = (f, at, d, type = 'sine', v = .18, to = f) => {
    const o = ac.createOscillator(), g = ac.createGain(); at = Math.max(at, ac.currentTime);
    o.type = type; o.frequency.setValueAtTime(f, at); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, at + d);
    g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + .008); g.gain.exponentialRampToValueAtTime(.0008, at + d); o.connect(g).connect(out); o.start(at); o.stop(at + d + .02);
  };
  const hiss = (at, d, v) => { const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); at = Math.max(at, ac.currentTime); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 6000; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0008, at + d); s.connect(f).connect(g).connect(out); s.start(at); s.stop(at + d); };
  const now = t => ac.currentTime + t, run = (l, gap, d, v = .17) => l.forEach((f, i) => tone(f, now(i * gap), d, 'triangle', v));
  const synth = {
    tap: () => tone(520, now(0), .07, 'triangle', .12), step: k => tone(330 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][k % 8] / 12), now(0), .12, 'triangle', .16),
    count: () => tone(440, now(0), .18, 'triangle', .22), go: () => run([660, 880], .12, .3, .22), jump: () => tone(300, now(0), .2, 'sine', .15, 640),
    star: () => run([988, 1319], .06, .14, .13), good: () => run([523, 659, 784], .08, .22), bad: () => tone(240, now(0), .32, 'sawtooth', .1, 110), level: () => run([523, 659, 784, 1047], .09, .28, .19),
    bite: () => run([784, 784], .12, .1), reel: () => tone(210, now(0), .05, 'square', .06), splash: () => { tone(700, now(0), .22, 'sine', .13, 180); hiss(now(0), .25, .12); },
    boost: () => tone(180, now(0), .7, 'sawtooth', .09, 900), stomp: k => { tone(260 * 2 ** (Math.min(k, 10) / 12), now(0), .16, 'square', .1, 620 * 2 ** (Math.min(k, 10) / 12)); hiss(now(0), .06, .12); }, coin: () => { tone(1175, now(0), .06, 'square', .05); tone(1568, now(.06), .16, 'square', .05); }, bark: () => { tone(420, now(0), .1, 'sawtooth', .14, 190); tone(460, now(.15), .12, 'sawtooth', .14, 200); },
    hop: () => tone(420, now(0), .16, 'sine', .16, 980), hop2: () => { tone(620, now(0), .14, 'sine', .16, 1500); run([1568, 2093], .07, .14, .08); }, warn: () => run([880, 880], .16, .1, .16), start: () => run([523, 659, 784, 1047, 1319], .07, .4, .16), turn: () => tone(500, now(0), .14, 'sine', .08, 900), zap: () => { tone(1200, now(0), .3, 'sawtooth', .1, 90); hiss(now(0), .3, .22); }, smash: () => { tone(150, now(0), .2, 'square', .13, 50); hiss(now(0), .18, .2); }, finish: () => run([523, 659, 784, 1047, 784, 1047], .12, .32),
  };
  const LOUD = { tap: .3, count: .5, jump: .32, coin: .3, star: .4, warn: .5, bark: .95, hop: .5, hop2: .5, start: .5, turn: .45 };
  // 파일이 없을 때 쓰는 간단한 음악. 숫자는 음 높이(반음), 점은 쉼표. 한 칸은 반 박자, 마디마다 여덟 칸.
  const T = (bpm, key, chords, mel, drum = 1) => ({ bpm, key, chords, drum, mel: mel.trim().split(/\s+/).map(x => x === '.' ? null : +x) });
  const M = [0, 4, 7], m = [0, 3, 7], D = [0, 4, 7, 10];
  const tunes = {
    home: T(132, 60, [[0, M], [5, M], [7, D], [0, M], [9, m], [5, M], [7, D], [0, M]], '12 . 16 12 . 19 . 16  17 . 21 17 . 24 . .  23 . 19 23 . 26 23 19  24 . 19 . 16 . 12 .  21 . 24 21 . 16 . 21  17 . 21 24 . 21 17 .  19 21 23 . 19 . 23 26  24 . 24 24 . . 24 .'),
    sky: T(150, 62, [[0, M], [9, m], [5, M], [7, D], [0, M], [4, m], [5, M], [7, D]], '. 19 . 16 19 . 24 .  21 . 24 . 28 . 24 21  . 21 . 17 21 . 24 .  26 . 23 . 19 . 23 26  . 28 . 24 28 . 31 .  28 . 23 . 19 . 23 28  29 . 24 21 . 24 29 .  26 28 26 23 . 19 . .'),
    walk: T(144, 65, [[0, M], [0, M], [5, M], [0, M], [2, m], [7, D], [0, M], [7, D]], '12 12 . 12 . 16 19 .  24 . 19 . 16 . 19 .  17 17 . 17 . 21 24 .  19 . 16 . 12 . . .  14 14 . 17 . 21 . 17  19 . 23 . 26 . 23 19  24 . . 19 . . 16 .  19 21 23 . 19 . . .'),
    bridge: T(164, 57, [[0, m], [0, m], [8, M], [10, M], [0, m], [5, m], [8, M], [7, D]], '12 . 12 15 . 12 19 .  24 . 22 19 . 15 . 19  20 . 20 24 . 20 27 .  26 . 22 26 . 29 . 26  27 . 24 . 19 . 24 27  29 . 27 24 . 20 . 24  27 26 24 . 20 . 24 .  23 . 26 . 29 . 31 .'),
    fish: T(108, 65, [[0, M], [9, m], [5, M], [7, D]], '. 16 . 19 . 24 . 19  21 . 16 . 12 . 16 .  . 17 . 21 . 24 . 21  23 . 19 . 14 . 19 .', .5),
  };
  const hz = n => 440 * 2 ** ((n - 69) / 12); let up = 0, fast = 1;
  function play(t, i, at) {
    const [r, c] = t.chords[Math.floor(i / 8) % t.chords.length], k = i % 8, e = 30 / t.bpm / fast, n = t.mel[i % t.mel.length], K = t.key + up, R = K + r, rep = Math.floor(i / t.mel.length) % 2;
    if (n != null) { tone(hz(K + n), at, e * 1.5, 'square', .045); tone(hz(K + n), at, e * 1.7, 'triangle', .1); if (rep) tone(hz(K + n + 12), at, e * .9, 'triangle', .035); }
    if (k % 2) for (const x of c) tone(hz(R + x + (R + x > 74 ? -12 : 0)), at, e * .7, 'triangle', .035);
    if (k % 2 === 0) tone(hz(R - 24 + (k === 4 ? 7 : k === 6 ? 12 : 0) - (r > 7 ? 12 : 0)), at, e * 1.3, 'triangle', .2);
    if (t.drum) { const d = t.drum; if (k === 0 || k === 4 || (rep && k === 3)) tone(150, at, .13, 'sine', .3 * d, 45); if (k === 2 || k === 6) { hiss(at, .1, .11 * d); tone(230, at, .07, 'triangle', .1 * d, 120); } hiss(at, .025, .035 * d); }
  }
  let tune = null, idx = 0, next = 0, timer = 0, held = false;
  const pump = () => { if (!ac || !tune || held || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .05; while (next < ac.currentTime + .25) { if (on) play(tune, idx, next); idx++; next += 30 / tune.bpm / fast; } };
  // 아이폰은 무음 스위치가 켜져 있으면 웹 소리를 막습니다. 게임 소리를 음악처럼 다루게 해서 무음 모드에서도 들리게 합니다.
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  let quiet = null;
  const quietWav = () => { const n = 4000, b = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
  function loud() {
    if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; return; } catch {} }
    if (!ios) return; if (!quiet) { quiet = new Audio(quietWav()); quiet.loop = true; quiet.setAttribute('playsinline', ''); }
    if (on && quiet.paused) quiet.play().catch(() => {});
  }
  function unlock() {
    if (document.hidden) return;
    try {
      loud();
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      // 휴대폰은 손가락을 뗄 때만 소리를 허락하고, 전화나 화면 꺼짐 뒤에는 다시 멈춰 있기도 합니다.
      if (ac.state !== 'running') { const p = ac.resume(); if (p) p.catch(() => {}); const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); }
    } catch {}
    if (ac && !unlock.done) { unlock.done = true; bus = ac.createGain(); bus.gain.value = on ? .5 : 0; veil = ac.createBiquadFilter(); veil.type = 'lowpass'; veil.Q.value = .3; veil.frequency.value = calm ? 750 : 20000; bus.connect(veil).connect(ac.destination); for (const k in CONFIG.sounds) if (CONFIG.sounds[k]) load(CONFIG.sounds[k]).catch(() => {}); }
    if (ac && want && !node && !tune && !file) start(want);
    if (file && file.paused && on && !held) file.play().catch(() => {});
  }
  const FADE = .7; let quietAt = 0; const rate = () => Math.min(1.16, fast * 2 ** (up * .2 / 12)), stopNode = () => { if (node) { const [s, g] = node; node = null; try { const c = ac.currentTime, v = g.gain.value; g.gain.cancelScheduledValues(c); g.gain.setValueAtTime(v, c); g.gain.linearRampToValueAtTime(0, c + FADE); s.stop(c + FADE + .05); quietAt = c + FADE; } catch {} } };
  const beep = n => { if (tunes[n] && want === n) { tune = tunes[n]; clearInterval(timer); timer = setInterval(pump, 80); } };
  function start(n) {
    const src = CONFIG.music[n]; if (!src) return beep(n); if (!ac) return;
    load(src).then(b => { if (want !== n || node) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; const lp = (CONFIG.loops || {})[n]; if (lp && b.duration > lp[1] - .1) { s.loopStart = lp[0]; s.loopEnd = lp[1]; } s.playbackRate.value = rate(); g.gain.value = 1;
      // 앞 음악이 거의 사라진 다음, 새 음악의 도입부부터 시작합니다.
      s.connect(g).connect(bus); s.start(Math.max(ac.currentTime + .03, quietAt - .15)); node = [s, g]; for (const k in CONFIG.music) if (k !== n && k !== 'home') { delete bufs[CONFIG.music[k]]; delete load.ok[CONFIG.music[k]]; } })
      .catch(() => { if (want !== n || file) return; file = new Audio(src); file.loop = true; file.volume = .5; file.onerror = () => { file = null; beep(n); }; if (on && !held) file.play().catch(() => {}); });
  }
  // 멈춤, 결과, 시범 영상에서는 음악을 끄지 않고 옆방에서 들리듯 작고 부드럽게 만듭니다.
  const level = (k = .18) => { if (!bus) return; const c = ac.currentTime; bus.gain.setTargetAtTime(on ? .5 * (calm || held ? .5 : 1) * room : 0, c, k); veil.frequency.setTargetAtTime(calm || held ? 750 : 20000, c, k); };
  addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { ac.suspend(); if (quiet) quiet.pause(); } else { if (bus) { bus.gain.cancelScheduledValues(0); bus.gain.setValueAtTime(0, ac.currentTime); level(.5); } const p = ac.resume(); if (p) p.catch(() => {}); } });
  for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, unlock, { capture: true, passive: true });
  return {
    play(n, k = 0) {
      if (!on || !ac) return; const b = load.ok[CONFIG.sounds[n]];
      if (b) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = LOUD[n] || .6; s.connect(g).connect(out); s.start(); return; }
      if (synth[n]) try { synth[n](k); } catch {}
    },
    // 단계가 오를수록 음을 높이고 빠르게 합니다.
    lift(n, k = 1) { up = n; fast = k; if (node) node[0].playbackRate.setTargetAtTime(rate(), ac.currentTime, .4); },
    preload(l) { early(l.map(k => CONFIG.music[k] || CONFIG.sounds[k])); },
    // 음악을 바꿉니다. v는 크기(1이 보통)입니다.
    music(n, v = 1) {
      room = v; calm = false; if (want === n) { held = false; level(); this.lift(0); return; } want = n; held = false; clearInterval(timer); if (file) file.pause(); file = null; tune = null; stopNode(); level(); idx = 0; next = 0; up = 0; fast = 1; start(n);
    },
    // 음악을 서서히 없앱니다. 출발 신호 뒤에 새 음악이 시작될 자리를 비워 둡니다.
    hush() { want = ''; clearInterval(timer); if (file) file.pause(); file = null; tune = null; stopNode(); },
    soft(v) { calm = v; level(.3); },
    hold(v) { held = v; level(); if (file) v ? file.pause() : on && file.play().catch(() => {}); },
    toggle() { on = !on; try { localStorage.setItem('fori-sound', on ? 'on' : 'off'); } catch {} level(.06); if (file) on ? file.play().catch(() => {}) : file.pause(); if (quiet) on ? quiet.play().catch(() => {}) : quiet.pause(); return on; },
    get on() { return on; }, get state() { return { ac: ac && ac.state, music: !!node, quiet: !!quiet && !quiet.paused }; },
    buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch {} },
  };
})();
