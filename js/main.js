// 화면 전환, 점수판, 혼자 하기와 같이 하기
{
const $ = id => document.getElementById(id), app = $('app');
const GAMES = [GameSky, GameWalk, GameBridge, GameFish], byId = Object.fromEntries(GAMES.map(g => [g.id, g]));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('fori-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('fori-' + k, JSON.stringify(v)); } catch {} } };
const SVG = {
  heart: f => `<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2.500 12 2.500 8.300 2.500 5.400 4.700 3.500 7.200 3.500c2 0 3.700 1.100 4.800 3 1.100-1.900 2.800-3 4.800-3 2.500 0 4.700 1.900 4.700 4.800C21.500 12 19 15.500 12 21z" fill="${f ? '#ff4b3e' : '#ffffff90'}" stroke="#17224d" stroke-width="2"/></svg>`,
  sound: on => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${on ? '<path d="M15.500 9a4.200 4.200 0 010 6M18.300 6.500a8 8 0 010 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`,
  x: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="3.200" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  arrow: r => `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path transform="rotate(${r} 12 12)" d="M12 3l8 9h-4.500v8h-7v-8H4z"/></svg>`,
  turn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4L3.500 8.500 8 13M4 8.500h10a5.500 5.500 0 010 11H8"/></svg>',
  star: f => `<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.100 6.700.9-4.900 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.400 9.500l6.700-.9z" fill="${f ? '#ffd21f' : '#ffffffb0'}" stroke="#17224d" stroke-width="1.600" stroke-linejoin="round"/></svg>`,
};
const icons = {}; for (const k of ['pee', 'poo']) { const c = document.createElement('canvas'); c.width = c.height = 96; icon(c.getContext('2d'), k, 48, 48, 88); icons[k] = c.toDataURL(); }
let who = store.get('who', 'seungho'); if (!PEOPLE[who]) who = 'seungho';
let run = null, cur = null, screen = 'home', tick = null, room = null, cdTimer = 0;

const show = id => { screen = id; document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); const s = $(id); s.scrollTop = 0; };
const el = (t, txt, cls) => { const e = document.createElement(t); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };

// ── 홈 화면: 언덕에서 내려다본 강과 다리 ──
function homeScene(solo) {
  run = null; const s = Stage.fresh(), cam = Stage.camera; Stage.focus = solo ? .7 : .62; Stage.blur = .7; cam.fov = 40; s.fog.near = 40; s.fog.far = 120; Stage.sunAt(-.5, .5, -1);
  Stage.ridge({ z: -110, h: 14, y: -5, k: .32, seed: 3, peak: [30, 9, 18] }); Stage.ridge({ z: -84, h: 8, y: -5, k: .55, seed: 6, peak: [16, 13, 11] }); Stage.ridge({ z: -62, h: 4, y: -5, k: .78, seed: 9 });
  const water = new T3.Mesh(new T3.PlaneGeometry(260, 90, 30, 14), new T3.MeshStandardMaterial({ roughness: .36, metalness: .15, flatShading: true })), wp = water.geometry.attributes.position; for (let i = 0; i < wp.count; i++) wp.setZ(i, Math.sin(i * 12.9) * .12); Made.push(water.geometry); water.rotation.x = -Math.PI / 2; water.position.set(0, -6, -40); s.add(water); water.material.color.copy(Stage.mood('day'));
  const t0 = new Toy(), g0 = new Toy(), AR = [[-12, 19], [12, 19]]; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI, b = (i + 1) / 20 * Math.PI, P = q => [3 - Math.cos(q) * 13, Math.sin(q) * 7.5 - 3.4], [x1, y1] = P(a), [x2, y2] = P(b); g0.box(Math.hypot(x2 - x1, y2 - y1) + .1, .42, .4, .05, ['#ff5a4a', '#ff7a5e'][i % 2], (x1 + x2) / 2, (y1 + y2) / 2, -27, 0, 0, Math.atan2(y2 - y1, x2 - x1)); if (i) t0.cyl(.05, .05, y1 + 3.4, '#d6cfc4', x1, (y1 - 3.4) / 2, -27, 0, 0, 0, 4); } t0.box(56, .5, 1.6, .04, '#b8b0a6', 3, -3.6, -27); for (let i = 0; i < 9; i++) t0.box(.7, 3, 1.2, .05, '#8f8a88', -20 + i * 5.7, -5, -27); s.add(t0.mesh(), g0.mesh());
  for (let i = 0; i < 11; i++) { const m = Places.apt(4 + (i * 3) % 4, 4, ['#fff1d2', '#ffd9c2', '#d6f0ff'][i % 3], i); m.position.set(i * 6 - 32, -6, -38 - (i % 3) * 3); s.add(m); } const md = Places.maiden(); md.position.set(-7.5, -5.4, -19); s.add(md);
  const G = new T3.Group(), hill = new Toy().ball(9, '#6cc644', 0, -8.9, 0, 1.25, 1, .9).ball(5, '#58b53c', -8, -5.4, -1, 1.2, 1, 1).ball(5, '#4faa3a', 8.4, -5.3, 0, 1.2, 1, 1), R = makeRng(8); for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = R() * 4.8, X = Math.cos(a) * r * 1.2, Z = Math.sin(a) * r; hill.cone(.05, .3 + R() * .3, i % 4 ? '#8fdd55' : '#ffe04a', X, .1 - r * r * .055, Z, 0, 0, R() * .5 - .25, 4); } G.add(hill.mesh()); s.add(G);
  [[-4.7, -.7, 1.7, 0], [4.9, -.5, 1.5, 2], [6.4, .8, 1.9, 1]].forEach(([x, z, k, t], i) => { const m = Models.tree(['#4fb83c', '#ff9ec4', '#2f9e4f'][i], k, t); m.position.set(x, -1.2, z); G.add(m); });
  const P = (solo ? [] : ['seungho', 'myeongja', 'jongseo']).map((k, i) => { const m = Models.person(k); m.position.set([-1.75, -.5, 2][i], [-.12, .03, -.18][i], [.3, -.3, .2][i]); m.rotation.y = [.5, .1, -.45][i]; G.add(m); return m; });
  const f = Models.fori(), fed = []; feed = !solo ? null : (k, got) => { const m = Models.snack(k, 1.5); G.add(m); fed.push({ m, t: 0, got }); }; if (solo && Closet.wear.car) { const p = Closet.paint[Closet.wear.car], c = new Toy().box(1.5, .42, 2.6, .18, p[0], 0, .5, 0).box(1.05, .3, .9, .13, p[0], 0, .66, -.95).box(1.2, .5, .22, .09, p[1], 0, .85, .75).box(1.7, .1, .42, .04, '#ffd21f', 0, 1.12, 1.25); for (const X of [-.8, .8]) for (const Z of [-.85, .85]) c.cyl(.36, .36, .34, '#23283a', X, .36, Z, 0, 0, 1.571, 16).cyl(.18, .18, .37, '#ffd21f', X, .36, Z, 0, 0, 1.571, 12); const m = c.mesh(); m.position.set(-2, -.2, -.6); m.rotation.y = 2.5; m.scale.setScalar(.9); G.add(m); } f.position.set(.62, 0, 1); f.rotation.y = .5; f.scale.setScalar(solo ? 1.32 : 1); if (solo) f.position.x = 1.05; G.add(f);
  // 제목 아래, 게임 목록 위의 빈자리에 모두가 들어오도록 카메라를 맞춥니다.
  let t = 0, free = null, look = 0; const room0 = () => { const a = app.getBoundingClientRect(), c = $('cards').getBoundingClientRect(), h = document.querySelector('#home h1').getBoundingClientRect(); if (c.height) free = [(h.bottom - a.top) / a.height, (c.top - a.top) / a.height]; };
  const frame = dx => {
    if (look-- <= 0) { look = 20; room0(); } if (!free) return false;
    const W = app.clientWidth, H = app.clientHeight, T = .364, top = free[0] - .012, h = Math.max(.14, free[1] - top - .01), D = Math.max(3.75 / (h * 2 * T), 6.1 / (W / H * 2 * T)), mid = top + h - Math.min(h, 3.75 / (2 * T * D)) / 2;
    cam.position.set(dx, 3.2, D + .4); cam.lookAt(0, 1.45 - (1 - 2 * mid) * T * D, 0); return true;
  };
  tick = dt => {
    t += dt; f.userData.tail.rotation.z = Math.sin(t * 6) * .4; f.userData.head.rotation.y = Math.sin(t * .6) * .4; P.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * .5 + i * 2) * .3; p.position.y = [-.12, .03, -.18][i] + Math.abs(Math.sin(t * 3.2 + i * 1.1)) * .16; p.userData.aL.rotation.z = -.1 - Math.abs(Math.sin(t * 3.2 + i * 1.1)) * (i === 1 ? 2.4 : .5); p.userData.aR.rotation.z = .1 + Math.abs(Math.sin(t * 3.2 + i * 1.1)) * (i === 1 ? 2.4 : .5); }); if (!solo) f.position.y = Math.abs(Math.sin(t * 4)) * .3; else { const tr = Closet.trail[Closet.wear.step]; if (tr && Math.random() < dt * 14) Stage.burst(f.position.x + Math.random() * 1.6 - .8, .3, 1.2, 1, [tr[Math.floor(Math.random() * tr.length)]], 2.6); f.userData.happy = Math.max(0, (f.userData.happy || 0) - dt); f.position.y = f.userData.happy ? Math.abs(Math.sin(f.userData.happy * 9)) * .5 : 0; for (let i = fed.length - 1; i >= 0; i--) { const q = fed[i]; q.t += dt * 1.7; const k = Math.min(1, q.t); q.m.position.set(lerp(-1.6, f.position.x + Math.sin(f.rotation.y) * 1.5, k), lerp(-.6, 1.9, k) + Math.sin(k * 3.14) * 1.4, lerp(3.4, 1 + Math.cos(f.rotation.y) * 1.5, k)); q.m.rotation.y = q.t * 6; if (k >= 1) { G.remove(q.m); fed.splice(i, 1); f.userData.happy = 1.05; Sound.play(q.got.up ? 'finish' : q.got.wish ? 'good' : 'coin'); Stage.burst(f.position.x, 2.4, 2, q.got.up ? 50 : q.got.wish ? 22 : 9, ['#ff5a7a', '#ff9ec4', '#ffffff', '#ffd21f']); } } } Stage.aim(0, 0, 0, -8, 9, 7);
    const q = Math.max(1, app.clientHeight / app.clientWidth / 1.9), dx = Math.sin(t * .22) * .7; solo ? (f.rotation.y = Math.sin(t * .6) * .8 + .2, cam.position.set(dx, 3, 15 * q), cam.lookAt(0, -2.1 * q, 0)) : app.clientWidth / app.clientHeight < .9 && frame(dx) || (cam.position.set(dx, 3.5, 13.6 * q), cam.lookAt(0, -.75 * q, 0));
  };
  Sound.music('home');
}

// ── 점수판 ──
let feverOn = false;
const hud = {
  score(n) { $('score').lastChild.textContent = Math.round(n).toLocaleString(); if (run) { run.score = n; if (run.multi) Net.set({ s: n }); } },
  time(k, up) { const b = $('bar'); b.lastChild.firstChild.style.width = clamp(k, 0, 1) * 100 + '%'; b.classList.toggle('low', !up && k < .15); },
  hearts(n) { $('hearts').innerHTML = [0, 1, 2].map(i => SVG.heart(i < n)).join(''); },
  level(t) { $('level').textContent = t; },
  say(t, c = '') { const s = $('say'); s.className = ''; void s.offsetWidth; s.textContent = t; s.className = 'on ' + c; },
  pop(t, x, y, z = 0, cls = '') { if ($('pops').childElementCount > 7) $('pops').firstChild.remove(); const v = new T3.Vector3(x, y, z).project(Stage.camera), b = el('b', t, cls || ''); b.style.left = clamp((v.x + 1) * 50, 14, 86) + '%'; b.style.top = (1 - v.y) * 50 + '%'; $('pops').append(b); setTimeout(() => b.remove(), 1100); },
  label(t) { $('barName').textContent = t; },
  combo(n) { const c = $('combo'); c.className = n >= 5 ? 'on' : ''; if (n >= 5) { c.firstChild.textContent = n; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; } },
  fever(on) { if (on !== feverOn) { feverOn = on; $('fever').className = on ? 'on' : ''; } },
  boost(k, on, t = '부스터') { $('boost').firstChild.textContent = t; $('boost').className = 'on' + (on ? ' go' : ''); $('boost').lastChild.firstChild.style.width = clamp(k, 0, 1) * 100 + '%'; },
  pads(l) { drawPads(l || cur.pads); }, hotPad(i, on) { const n = $('pads').children[i]; n && n.classList.toggle('hot', !!on); },
  padText(i, t, c = '') { const n = $('pads').children[i]; if (n) { n.firstChild.className = c; n.querySelector('b').textContent = t; } },
  tension(v, pull, surge) { const n = $('tension'); n.className = v == null ? '' : surge ? 'on surge' : 'on'; if (v != null) { n.firstElementChild.querySelector('i').style.left = clamp(v, 0, 1) * 100 + '%'; n.lastElementChild.querySelector('i').style.width = pull * 100 + '%'; } },
  card(c) { const n = $('card'); n.className = c ? 'on' : ''; if (c) { const [a, b, d, e] = n.children; a.textContent = c.tag; b.textContent = c.name; d.textContent = c.big; e.textContent = c.pts; } },
  meter(k) { $('meter').className = k == null ? '' : 'on'; if (k != null) $('meter').firstChild.style.width = k * 100 + '%'; },
  net(v) { $('net').className = v == null ? '' : 'on'; if (v != null) $('net').lastChild.style.left = 50 + v * 46 + '%'; },
  board(list) { const o = $('board'); o.replaceChildren(...list.map(p => { const li = el('li', p.name, p.me ? 'me' : ''); li.append(el('b', Math.round(p.score).toLocaleString())); return li; })); },
};

// ── 한 판 ──
function begin(id, { seed = Math.floor(Math.random() * 1e9), multi = false, demo = false } = {}) {
  Closet.untry(); endDemo();
  clearTimeout(cdTimer); cur = byId[id]; tick = null; run = null; $('ask').className = ''; $('pops').replaceChildren(); $('board').replaceChildren(); $('hearts').innerHTML = ''; $('say').className = '';
  hud.level(''); hud.meter(null); hud.tension(null); hud.net(null); hud.card(null); hud.combo(0); hud.fever(false); hud.label(''); $('boost').className = ''; hud.time(1, true); drawPads(cur.pads);
  const perks = multi || demo ? { score: 0, snack: 0, shield: 0 } : Closet.perks, trail = Closet.trail[Closet.wear.step]; let trailAt = 0;
  const r = { id, multi, demo, perks, shield: perks.shield, score: 0, bag: { potato: 0, sweet: 0, chicken: 0, egg: 0 }, on: false, paused: false, over: false }; r.pads = cur.pads; run = r; hud.score(0);
  const scene = Stage.fresh();
  r.game = cur.create({ scene, rng: makeRng(seed), hud, who, demo, snack: (n, k) => { for (let i = 0; i < n; i++) r.bag[k || SNACK_IDS[Math.floor(Math.random() * 4)]]++; },
    // 옷의 능력: 실수를 한 번 막아 줍니다.
    shield: () => { if (r.shield <= 0) return false; r.shield--; setTimeout(() => run === r && hud.say('옷이 막아 줬어요!', 'good'), 350); Sound.play('good'); return true; },
    trail: (X, Y, Z) => { const now = performance.now(); if (trail && now > trailAt && r.on && !r.paused) { trailAt = now + 70; Stage.burst(X, Y, Z, 1, [trail[Math.floor(Math.random() * trail.length)]], 1.6); } },
    finish: (s, line, rank, coins) => { if (demo) { r.over = true; return demoEnd(); } r.coins = coins; if (r.over) return; r.over = true; r.score = s; hud.score(s); Sound.play('finish'); cdTimer = setTimeout(() => done(r, line, rank), 900); } });
  r.game.update(.0001); Sound.music(id); show('play'); if (multi) drawRoom(); $('play').classList.toggle('demo', demo); if (demo) { $('count').className = ''; r.on = true; return startDemo(r); }
  let n = 3; const c = $('count'); const step = () => {
    if (run !== r) return; c.className = n >= 0 ? 'on' : ''; if (n < 0) return;
    c.replaceChildren(el('span', n || '시작!')); if (n) c.firstChild.append(el('small', cur.how)); else { c.firstChild.style.fontSize = '100px'; r.on = true; }
    Sound.play(n ? 'count' : 'go'); n--; cdTimer = setTimeout(step, n < 0 ? 600 : 900);
  }; step();
}
function done(r, line, rank) {
  if (run !== r) return; r.bonus = Math.round(r.score * r.perks.score / 100); r.score += r.bonus; const best = store.get('best4-' + r.id, 0), rec = r.score > best; if (rec) store.set('best4-' + r.id, r.score);
  $('oGame').textContent = byId[r.id].name; $('oScore').textContent = Math.round(r.score).toLocaleString() + '점'; $('oBest').textContent = rec ? (best ? '최고 기록을 깼어요!' : '첫 기록이에요!') : best ? `내 최고 기록 ${best.toLocaleString()}점` : ''; $('oLine').textContent = line + (r.bonus ? ` · 옷 보너스 +${r.bonus.toLocaleString()}점` : '');
  const medal = byId[r.id].medals.filter(m => r.score >= m).length; if (medal > store.get('medal-' + r.id, 0)) store.set('medal-' + r.id, medal);
  $('oStars').innerHTML = [0, 1, 2].map(i => SVG.star(i < medal)).join(''); $('oNext').textContent = medal < 3 ? `별 ${medal + 1}개까지 ${(byId[r.id].medals[medal] - r.score).toLocaleString()}점 남았어요` : '별 세 개를 모두 땄어요!';
  if (!r.saved) { r.saved = true; for (let i = 0; i < 4 + Math.floor(r.score / 900); i++) r.bag[SNACK_IDS[i % 4]]++; for (const k in r.bag) r.bag[k] = Math.round(r.bag[k] * (1 + r.perks.snack / 100)); Closet.add(r.bag); }
  const nx = Closet.next(); $('oSnack').innerHTML = `<div class="bag">${bagRow(r.bag, '+')}</div>` + (r.coins ? `낚시 동전 +${r.coins}<br>` : '') + (nx ? Closet.can(nx) ? `옷장에서 ‘${nx.name}’을(를) 살 수 있어요!` : `‘${nx.name}’까지 ${SNACKS[nx.kind]} ${nx.n - Closet.bag[nx.kind]}개` : '');
  $('oRank').replaceChildren(); $('oWait').textContent = ''; const q = s => $('result').querySelector(`[data-act=${s}]`);
  q('toLobby').hidden = !r.multi; q('home').hidden = r.multi; q('again').hidden = r.multi && !(room && room.host); show('result');
  if (r.multi) { Net.set({ s: r.score, st: 'done' }, true); drawRoom(); } else if (rank) ranks(rank);
}
function ranks(l) { l = [...l].sort((a, b) => b.score - a.score); $('oRank').replaceChildren(...l.map((p, i) => { const li = el('li', null, p.me ? 'me' : ''); li.append(el('b', i + 1), el('span', p.name + (p.me ? ' (나)' : '')), el('b', p.live ? '하는 중' : p.score.toLocaleString() + '점')); return li; })); }
function quit() { clearTimeout(cdTimer); $('count').className = ''; if (room) { Net.set({ st: 'lobby', s: 0 }, true); lobby(); } else home(); }
function home() { clearTimeout(cdTimer); homeScene(); cards(); show('home'); }
// ── 시범 영상: 실제 게임을 자동으로 보여 주면서 배울 순간마다 멈춰 설명합니다 ──
let demo = null;
const mark = s => s.replace(/\[(.+?)\]/g, '<b>$1</b>');
function startDemo(r) {
  r.pads = r.pads || cur.pads; const g = byId[r.id].demo, keys = Object.keys(g.caps); hud.hearts(3); Sound.lift(0);
  const hand = i => { const n = $('pads').children[i], h = $('hand'); if (!n) { h.className = ''; return; } const a = n.firstChild.getBoundingClientRect(), b = app.getBoundingClientRect(); h.style.left = a.left - b.left + a.width / 2 + 'px'; h.style.top = a.top - b.top + a.height / 2 + 'px'; h.className = 'on'; };
  const push = (i, down) => { const p = r.pads[i], n = $('pads').children[i]; if (p) r.game.press(p.id, down); n && n.classList.toggle('dn', down); };
  const cap = (k, i, then) => { if (seen.has(k) || !g.caps[k]) return false; seen.add(k); d.freeze = 2.3; d.then = then; $('dCap').innerHTML = `<small>${seen.size} / ${keys.length}</small>${mark(g.caps[k])}`; $('dCap').className = ''; void $('dCap').offsetWidth; $('dCap').className = 'on'; hand(i ?? -1); Sound.play('star'); return true; };
  const seen = new Set(), d = demo = { r, i: 0, t: 0, freeze: 0, up: 0, api: {
    seen: k => seen.has(k), cap: (k, i) => cap(k, i),
    tap(i, k) { if (!(k && cap(k, i, () => d.api.tap(i)))) { hand(i); push(i, true); d.up = .14; d.pad = i; } },
    hold(i, on) { if (d.held !== on) { d.held = on; on ? hand(i) : hand(-1); push(i, on); } },
  }, end: 0 };
  d.step = dt => { // 멈춰 있는 동안은 false
    if (d.freeze > 0) { d.freeze -= dt; if (d.freeze > 0) return false; const f = d.then; d.then = null; if (f) f(); }
    if (d.up > 0 && (d.up -= dt) <= 0) { push(d.pad, false); $('hand').className = ''; }
    d.t += dt; d.i++; if (r.game.state.hearts < 3) { r.game.state.hearts = 3; hud.hearts(3); } g.bot(r.game, r.game.state, d.i, d.api); if (d.freeze > 0) return false;
    if (seen.size === keys.length) d.end += dt; if (d.end > 3 || d.t > 45) { demoEnd(); return false; } return true;
  };
  if (g.setup) g.setup(r.game);
}
function endDemo() { demo = null; $('hand').className = $('dCap').className = $('dEnd').className = ''; $('play').classList.remove('demo'); }
function demoEnd() { if (!demo) return; const r = demo.r; r.paused = true; demo.done = true; $('hand').className = $('dCap').className = ''; $('dEnd').className = 'on'; store.set('seen5-' + r.id, 1); }
function watch(id) { begin(id, { seed: 7, demo: true }); }

let tab = 'hat', feed = null;
const pic = k => `<img src="${CONFIG.images[k] || 'img/' + k + '.png'}" alt="">`;
const bagRow = (b, sign = '') => SNACK_IDS.filter(k => !sign || b[k]).map(k => `<span>${pic(k)}${sign}${b[k]}</span>`).join('');
function drawCloset() {
  const T = Closet.trying, lv = Closet.level, a = Closet.LV[lv - 1], z = Closet.LV[lv] ?? Closet.love, pk = Closet.perks;
  $('cBag').innerHTML = bagRow(Closet.bag); $('cTabs').innerHTML = [{ id: 'feed', name: '간식 주기' }, ...Closet.slots].map(s => `<button data-tab="${s.id}" aria-pressed="${s.id === tab}">${s.name}</button>`).join('');
  const on = $('cTabs').querySelector('[aria-pressed=true]'); if (on) $('cTabs').scrollLeft = on.offsetLeft - 90;
  if (tab === 'feed') {
    $('cInfo').innerHTML = `<b>친밀도 ${lv}</b><span class="love"><i style="width:${z > a ? (Closet.love - a) / (z - a) * 100 : 100}%"></i></span><small>오늘은 ${SNACKS[Closet.wish]}${Closet.wish === 'chicken' ? '이' : Closet.wish === 'egg' ? '이' : '가'} 먹고 싶대요. 주면 세 배로 친해져요!</small>`;
    $('cList').className = 'feed'; $('cList').innerHTML = SNACK_IDS.map(k => `<button data-feed="${k}"${Closet.bag[k] ? '' : ' disabled'}${k === Closet.wish ? ' class="wish"' : ''}>${pic(k)}${SNACKS[k]}<small>${Closet.bag[k]}개</small></button>`).join('');
  } else {
    const on = [pk.score && `점수 +${pk.score}%`, pk.snack && `간식 +${pk.snack}%`, pk.shield && `실수 ${pk.shield}번 막기`].filter(Boolean).join(' · ');
    $('cInfo').innerHTML = T ? `<b>${T.name}</b><span>${Closet.perkOf(T)}</span>${Closet.can(T) ? `<button class="buy" data-buy="1">${pic(T.kind)}${SNACKS[T.kind]} ${T.n}개로 사기</button>` : `<small>${Closet.level < T.love ? `친밀도 ${T.love}이 되면 살 수 있어요. 간식을 먹여 친해져 보세요.` : `${SNACKS[T.kind]} ${T.n - Closet.bag[T.kind]}개만 더 모으면 살 수 있어요.`}</small>`}` : `<b>지금 능력</b><span>${on || '옷을 입으면 능력이 생겨요'}</span>`;
    $('cList').className = ''; $('cList').innerHTML = Closet.items.filter(i => i.slot === tab).map(i => { const has = Closet.has(i.id), w = Closet.isOn(i.id); return `<button data-wear="${i.id}" aria-pressed="${w}"${T === i ? ' class="try"' : has ? '' : ' class="shop"'}>${i.name}<em>${Closet.perkOf(i)}</em><small>${w ? '입는 중' : has ? '입기' : i.love > lv ? `친밀도 ${i.love}` : `${pic(i.kind)}${i.n}개`}</small></button>`; }).join('');
  }
}
function closet() { homeScene(true); drawCloset(); show('closet'); }
function ready(id) {
  const g = cur = byId[id]; $('rImg').src = CONFIG.images[id]; $('rName').textContent = g.name; $('rHow').textContent = g.how;
  $('rSteps').innerHTML = g.steps.map(s => `<li>${s.replace(/\[(.+?)\]/g, '<b>$1</b>')}</li>`).join('');
  $('rPick').hidden = !g.pick; people(); gear(g); const b = store.get('best4-' + id, 0); $('rBest').textContent = b ? `내 최고 기록 ${b.toLocaleString()}점` : ''; show('ready');
}
function gear(g) {
  $('book').hidden = !g.gear; $('gear').replaceChildren(); if (!g.gear) return;
  $('gear').innerHTML = `<p><span>낚시 장비</span><span>동전 ${Gear.coins.toLocaleString()}개</span></p><div>${Gear.list.map(e => { const l = Gear.lv(e.id), c = Gear.cost(e.id); return `<button data-gear="${e.id}"${c && c <= Gear.coins ? '' : ' disabled'}>${e.name} ${l + 1}단계<small>${e.how}</small><em>${c ? `동전 ${c}개` : '최고 단계'}</em></button>`; }).join('')}</div>`;
  const b = Gear.book(), n = SPECIES.filter(k => b[k]).length; $('book').firstElementChild.textContent = `물고기 도감 ${n} / ${SPECIES.length}`;
  $('book').lastElementChild.replaceChildren(...SPECIES.map(k => { const li = el('li', null, b[k] ? '' : 'un'); li.append(el('span', b[k] ? FISH[k].name : '아직 못 만난 물고기'), el('span', b[k] ? b[k] + 'cm' : '')); return li; }));
}
function people() { for (const id of ['rPeople', 'lPeople']) $(id).innerHTML = Object.entries(PEOPLE).map(([k, p]) => `<button data-who="${k}" aria-pressed="${k === who}"><img src="${CONFIG.images[k]}" alt=""><span>${p.name}</span></button>`).join(''); }

// ── 같이 하기 ──
const ANIMALS = ['호랑이', '토끼', '다람쥐', '수달', '두루미', '너구리', '고라니', '참새'];
let code = '', busy = false; $('nick').value = store.get('nick', '') || ANIMALS[Math.floor(Math.random() * 8)];
const nick = () => { const n = $('nick').value.trim().slice(0, 8) || '손님'; store.set('nick', n); return n; };
const link = c => (CONFIG.shareUrl || location.href.split('#')[0]) + '#room-' + c;
const setCode = c => { code = c; $('code').textContent = c.padEnd(4, '·'); };
function multi(msg = '') { homeScene(); setCode(''); $('mMsg').textContent = msg; show('multi'); }
async function enter(c, host) {
  if (busy) return; busy = true; $('mMsg').textContent = host ? '방을 만들고 있어요…' : '방을 찾고 있어요…';
  const r = { code: c, host, peers: [], round: 0, seen: host, t: Date.now() };
  try {
    room = r;
    await Net.open(c, { n: nick(), s: 0, st: 'lobby', host, g: '', r: 0, seed: 0, pr: 0, j: Date.now() }, l => peers(r, l), () => lost(r));
    if (!host) { for (let i = 0; i < 24 && !r.seen; i++) await new Promise(f => setTimeout(f, 300)); if (!r.seen) throw new Error('none'); }
    $('mMsg').textContent = ''; lobby();
  } catch (e) {
    Net.leave(); room = null; busy = false;
    if (host && e && e.type === 'unavailable-id') return enter(newCode(), true);
    $('mMsg').textContent = e && (e.message === 'none' || e.type === 'peer-unavailable') ? '그 번호의 방을 찾지 못했어요. 번호를 확인해 주세요.' : Net.inClaude() ? '지금은 연결할 수 없어요. claude.ai에 로그인해야 같이 할 수 있습니다.' : '인터넷 연결을 확인하고 다시 눌러 주세요.';
  }
  busy = false;
}
function lost(r) {
  if (room !== r) return; clearTimeout(r.gone); room = null; Net.leave();
  if (screen === 'play' && run && !run.over) { run.multi = false; $('board').replaceChildren(); hud.say('방이 닫혀서 혼자 이어서 해요'); }
  else multi('방이 닫혔어요. 다시 만들거나 들어와 주세요.');
}
const newCode = () => String(1000 + Math.floor(Math.random() * 9000));
function peers(r, l) {
  if (room !== r) return; r.peers = l; const h = l.filter(p => p.host).sort((a, b) => a.j - b.j)[0];
  if (h) { clearTimeout(r.gone); r.gone = 0; } else if (r.seen && !r.host && !r.gone) r.gone = setTimeout(() => lost(r), 8000);
  if (h) { r.seen = true; if (!r.host && h.r > 0 && h.r !== r.round && byId[h.g]) { const first = r.round === 0 && h.st === 'done'; r.round = h.r; if (!first) { Net.set({ s: 0, st: 'play', pr: h.r }, true); begin(h.g, { seed: h.seed, multi: true }); } } }
  drawRoom();
}
function launch(id) { const seed = Math.floor(Math.random() * 1e9); room.round++; Net.set({ g: id, r: room.round, pr: room.round, seed, s: 0, st: 'play' }, true); begin(id, { seed, multi: true }); }
function drawRoom() {
  if (!room) return; const l = room.peers;
  if (screen === 'lobby') { $('lCount').textContent = l.length + '명'; $('lList').replaceChildren(...l.map(p => el('li', p.n + (p.me ? ' (나)' : '') + (p.st === 'play' ? ' · 게임 중' : '')))); }
  const inRound = l.filter(p => p.pr === room.round && p.st !== 'lobby').map(p => ({ name: p.n, score: p.me && run ? run.score : p.s, me: p.me, live: p.st === 'play' && !(p.me && screen === 'result') }));
  if (screen === 'play' && run && run.multi) hud.board([...inRound].sort((a, b) => b.score - a.score).filter((p, i) => i < 3 || p.me).slice(0, 4));
  if (screen === 'result' && run && run.multi) { ranks(inRound); $('oWait').textContent = inRound.some(p => p.live) ? '아직 하고 있는 사람이 있어요.' : room.host ? '' : '방장이 다음 게임을 고르면 시작해요.'; }
}
function lobby() {
  homeScene(); $('lCode').textContent = room.code; $('lHost').hidden = !room.host; $('lWait').hidden = room.host; $('lInvite').hidden = !room.host; people();
  if (room.host) { const q = qrcode(0, 'M'); q.addData(link(room.code)); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
  $('lGames').innerHTML = GAMES.map(g => `<button data-go="${g.id}">${g.name}</button>`).join(''); show('lobby'); drawRoom();
}

// ── 누르기 ──
const acts = {
  closet, sound() { Sound.toggle(); paintSound(); }, home() { Closet.untry(); if (room) { Net.leave(); room = null; } home(); }, multi: () => multi(), start: () => store.get('seen5-' + cur.id, 0) ? begin(cur.id) : watch(cur.id), watch: () => watch(cur.id), skip() { const id = cur.id; store.set('seen5-' + id, 1); begin(id); }, full() { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }, async install() { if (askInstall) { askInstall.prompt(); await askInstall.userChoice.catch(() => {}); askInstall = null; $('install').hidden = true; } else $('install').textContent = '아래쪽 공유 버튼 → ‘홈 화면에 추가’를 누르세요'; }, shuffle() { Closet.shuffle(); closet(); Sound.play('good'); }, strip() { Closet.strip(); closet(); },
  host: () => enter(newCode(), true), leave() { Net.leave(); room = null; home(); },
  async copy(b) { let ok = true; try { await navigator.clipboard.writeText(link(room.code)); } catch { ok = false; } b.textContent = ok ? '복사했어요' : '복사하지 못했어요. 방 번호로 들어와 주세요'; setTimeout(() => b.textContent = '초대 주소 복사', 2500); },
  quit() { if (!run) return; run.paused = !run.multi; if (run.paused) Sound.hold(true); $('ask').className = 'on'; }, resume() { if (run) run.paused = false; Sound.hold(false); $('ask').className = ''; }, stop: quit,
  again() { room ? launch(run.id) : begin(run.id); }, toLobby() { Net.set({ st: 'lobby', s: 0 }, true); lobby(); },
};
const paintSound = () => document.querySelectorAll('[data-act=sound]').forEach(b => { b.innerHTML = SVG.sound(Sound.on); b.setAttribute('aria-pressed', Sound.on); });
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; Sound.play('tap'); const d = b.dataset;
  if (d.act) acts[d.act](b); else if (d.game) ready(d.game); else if (d.go) launch(d.go);
  else if (d.gear) { if (Gear.buy(d.gear)) Sound.play('good'); gear(cur); }
  else if (d.tab) { if (Closet.trying) { Closet.untry(); homeScene(true); } tab = d.tab; drawCloset(); $('cList').scrollTop = 0; }
  else if (d.wear) { const y = $('cList').scrollTop; Closet.tap(d.wear); homeScene(true); drawCloset(); $('cList').scrollTop = y; const c = $('cList').querySelector('.try'); c && c.scrollIntoView({ block: 'nearest' }); }
  else if (d.buy) { if (Closet.buy()) { Sound.play('level'); homeScene(true); drawCloset(); Stage.burst(0, 2, 1.5, 40); } }
  else if (d.feed) { const f = Closet.feed(d.feed); if (f) { feed && feed(d.feed, f); drawCloset(); } }
  else if (d.who) { who = d.who; store.set('who', who); people(); }
  else if (d.k) { if (d.k === 'del') setCode(code.slice(0, -1)); else if (d.k === 'ok') { code.length === 4 ? enter(code, false) : $('mMsg').textContent = '방 번호 네 자리를 눌러 주세요.'; } else if (code.length < 4) setCode(code + d.k); }
});
const press = (d, down, x, y) => { if (run && !run.demo && run.on && !run.paused && !run.over) run.game.press(d, down, x, y); };
const KEY = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ' ': '스페이스' }, ALT = { a: 'ArrowLeft', d: 'ArrowRight', w: 'ArrowUp', ㅁ: 'ArrowLeft', ㅇ: 'ArrowRight', ㅈ: 'ArrowUp' };
const padFor = k => { k = ALT[k.toLowerCase()] || k; const l = [...(run && run.pads || []), ...cur.pads]; return l.find(p => p.key === k) || (k === ' ' && l.find(p => p.sun)) || (k === ' ' && l[0]); };
const ROT = { up: 0, right: 90, down: 180, left: 270 };
function drawPads(l) {
  if (run) run.pads = l;
  $('pads').replaceChildren(...l.map(p => {
    const n = el('div'), s = el('span'); s.innerHTML = !p.icon ? '' : p.icon in ROT ? SVG.arrow(ROT[p.icon]) : p.icon === 'turn' ? SVG.turn : `<img src="${icons[p.icon]}" alt="">`; if (p.label) s.append(el('b', p.label)); if (p.sun) s.className = 'sunny'; if (p.color) { s.style.background = p.color; s.style.color = '#fff'; } if (p.key) s.append(el('kbd', p.sun && p.key !== ' ' ? KEY[p.key] + ' · 스페이스' : KEY[p.key])); n.append(s);
    n.addEventListener('pointerdown', e => { e.preventDefault(); try { n.setPointerCapture(e.pointerId); } catch {} n.classList.add('dn'); const r = $('view').getBoundingClientRect(); press(p.id, true, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); });
    for (const t of ['pointerup', 'pointercancel']) n.addEventListener(t, () => { n.classList.remove('dn'); press(p.id, false); });
    n.addEventListener('contextmenu', e => e.preventDefault()); return n;
  })); $('pads').className = 'n' + l.length;
}
addEventListener('keydown', e => { if (screen !== 'play' || $('ask').className || e.repeat || !cur) return; const p = padFor(e.key); if (p) { e.preventDefault(); if (e.target.blur) e.target.blur(); press(p.id, true); keyPad(p, true); } });
// 버튼 말고 자판으로도: 엔터는 노란 버튼, Esc는 뒤로
addEventListener('keydown', e => {
  if (e.repeat || e.isComposing || e.target.tagName === 'INPUT') return; const vis = q => [...document.querySelectorAll(q)].find(b => b.offsetParent && !b.disabled);
  if (e.key === 'Escape') { const b = $('ask').className ? vis('#ask [data-act=resume]') : screen === 'play' ? run && run.demo ? vis('#dEnd [data-act=home]') || vis('[data-act=skip]') : vis('[data-act=quit]') : screen === 'lobby' ? null : screen !== 'home' && vis('.screen.on [data-act=home]'); if (b) b.click(); }
  if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && screen !== 'home') { const b = screen === 'play' ? $('ask').className ? vis('#ask .sun') : vis('#dEnd .sun') : screen === 'multi' && code.length === 4 ? vis('[data-k=ok]') : vis('.screen.on .big.sun'); if (b) { e.preventDefault(); b.click(); } }
  if (screen === 'multi' && /^[0-9]$/.test(e.key) && code.length < 4) setCode(code + e.key); if (screen === 'multi' && e.key === 'Backspace') setCode(code.slice(0, -1));
});
const keyPad = (p, on) => { const i = (run.pads || []).indexOf(p), n = $('pads').children[i]; n && n.classList.toggle('dn', on); };
addEventListener('keyup', e => { if (screen === 'play' && cur) { const p = padFor(e.key); if (p) { press(p.id, false); if (run) keyPad(p, false); } } });
matchMedia('(orientation:landscape) and (max-height:480px) and (pointer:coarse)').addEventListener('change', e => { if (e.matches && run && run.on && !run.demo && !run.multi && !run.over && screen === 'play' && !$('ask').className) acts.quit(); });
addEventListener('visibilitychange', () => { if (document.hidden && run && run.on && !run.demo && !run.multi && !run.over && screen === 'play') acts.quit(); });

// ── 시작 ──
function cards() { $('cards').innerHTML = GAMES.map(g => { const m = store.get('medal-' + g.id, 0); return `<button data-game="${g.id}"><img src="${CONFIG.images[g.id]}" alt=""><i aria-label="별 ${m}개">${[0, 1, 2].map(i => SVG.star(i < m)).join('')}</i><span>${g.name}</span><small>${g.place || ''}</small></button>`; }).join(''); }
cards();
$('pad').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map(k => `<button data-k="${k}"${k === 'ok' ? ' class="ok"' : ''}>${k === 'del' ? '지움' : k === 'ok' ? '입장' : k}</button>`).join('');
document.querySelector('[data-act=quit]').innerHTML = SVG.x; paintSound();
// 전체 화면과 홈 화면에 추가 (claude.ai 안에서는 쓰지 않습니다)
const inApp = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone, own = !Net.inClaude() && !/claude/.test(location.hostname) && window === window.top;
let askInstall = null; const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, fsOk = own && !inApp && document.fullscreenEnabled;
$('full').hidden = !fsOk; $('install').hidden = !(own && ios && !inApp);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; $('install').hidden = !own || inApp; }); addEventListener('appinstalled', () => { $('install').hidden = true; });
if (own && isSecureContext && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
Stage.init($('view'));
if (!Stage.ok) $('nogl').style.display = 'flex';
else {
  const ro = new ResizeObserver(() => Stage.size(app.clientWidth, app.clientHeight)); ro.observe(app); Stage.size(app.clientWidth, app.clientHeight); homeScene();
  const m = /^#room-(\d{4})$/.exec(location.hash); if (m) { multi('이름을 확인하고 ‘입장’을 눌러 주세요.'); setCode(m[1]); }
  document.fonts && document.fonts.load("40px 'Black Han Sans'", '출발도착').catch(() => {});
  let last = performance.now();
  const step = dt => { if (Stage.stop > 0) { Stage.stop -= dt; dt *= .06; } Stage.fx(run && (run.paused || demo && demo.freeze > 0) ? 0 : dt); if (screen !== 'result' && run && run.game) { if (run.on && !run.paused && !run.over && (!run.demo || demo && demo.r === run && demo.step(dt))) run.game.update(dt); } else if (tick) tick(dt); };
  const loop = now => { requestAnimationFrame(loop); if (window.HOLD) return; const ms = now - last; last = now; step(Math.min(ms / 1000, .05)); if (screen !== 'ready' && screen !== 'result' || ms > 0 && Math.random() < .1) Stage.render(); if (screen === 'play') Stage.watch(ms); };
  requestAnimationFrame(loop);
  window.DEV = { step, get run() { return run; }, get demo() { return demo; }, begin, watch, closet, hud };
}
}
