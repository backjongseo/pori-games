// 4. 고구마섬 힐링낚시: 오래 누를수록 멀리 던집니다. 가까운 곳에는 잡기 쉬운 작은 물고기, 먼 곳에는 힘센 큰 물고기가 삽니다.
//    입질을 기다렸다가, 줄의 힘을 조절해 끌어올립니다.
//    새벽부터 밤까지 하루가 흐르고, 시간과 날씨에 따라 나오는 물고기가 달라집니다.
//    when: d 새벽, a 낮, e 노을, n 밤, r 비 / pow: 버티는 힘 / w: 나오는 비율
const FISH = {
  piram: { name: '피라미', cm: [8, 15], pow: .5, rate: 9, w: 9, when: 'dae', tall: .62, long: 1, col: ['#7f979b', '#dfe3da', '#5d757c'], pat: 'line' },
  gill: { name: '블루길', cm: [10, 22], pow: .7, rate: 8, w: 9, when: 'daer', tall: 1.35, long: .78, col: ['#4c6f7c', '#cf9550', '#2c4a58'], pat: 'bar' },
  carp: { name: '붕어', cm: [14, 36], pow: .9, rate: 8, w: 9, when: 'daenr', tall: 1.05, long: .92, col: ['#a5884f', '#e3d3a4', '#6f5a30'] },
  bass: { name: '배스', cm: [22, 54], pow: 1.35, rate: 9, w: 7, when: 'daer', tall: .84, long: 1.08, col: ['#62774a', '#d9dcbc', '#374826'], pat: 'line' },
  nuchi: { name: '누치', cm: [25, 55], pow: 1.2, rate: 9, w: 5, when: 'da', tall: .74, long: 1.12, col: ['#8f8f82', '#e0dccb', '#66665c'] },
  junchi: { name: '강준치', cm: [35, 78], pow: 1.45, rate: 9, w: 4, when: 'aer', tall: .6, long: 1.25, col: ['#94a5ad', '#eef0ea', '#6d808a'] },
  smelt: { name: '빙어', cm: [7, 13], pow: .3, rate: 26, w: 3, when: 'dn', tall: .5, long: 1, col: ['#c0d2d6', '#f1f5f3', '#98b1b8'] },
  catfish: { name: '메기', cm: [35, 85], pow: 1.75, rate: 11, w: 5, when: 'nr', tall: .74, long: 1.1, col: ['#4a4a40', '#b3ab8c', '#2c2d28'], pat: 'whisker' },
  ing: { name: '잉어', cm: [40, 88], pow: 1.8, rate: 11, w: 4, when: 'der', tall: 1, long: 1.06, col: ['#97703a', '#e0c585', '#5f431e'], pat: 'whisker' },
  mandarin: { name: '쏘가리', cm: [20, 52], pow: 1.6, rate: 22, w: 3, when: 'en', tall: .98, long: 1, col: ['#a98a43', '#e2d3a0', '#3a2c16'], pat: 'spot' },
  eel: { name: '뱀장어', cm: [45, 92], pow: 1.55, rate: 16, w: 3, when: 'nr', eel: 1, col: ['#4d5340', '#b9b18a', '#3b4031'] },
  moon: { name: '달빛 잉어', cm: [98, 130], pow: 2.3, rate: 30, w: 0, when: '', tall: 1, long: 1.06, col: ['#c9d3ea', '#ffffff', '#7f93c8'], pat: 'spot' },
  junk: { name: '떠내려온 페트병', cm: [0, 0], junk: 1, col: ['#000', '#000', '#000'] }, chest: { name: '오래된 보물상자', cm: [0, 0], chest: 1, col: ['#000', '#000', '#000'] },
};
// 던진 거리마다 사는 물고기와 난이도가 다릅니다. hi~lo: 앞뒤 범위, c·x: 가운데와 좌우 폭, bite: 챔질할 수 있는 시간, hard: 버티는 힘, net: 뜰채 칸 너비
const NEAR = [{ hi: 1.5, lo: -1.7, c: 1, x: 1.3, bite: 1.7, hard: .75, net: .4, say: '가까이 퐁당' }, { hi: -1.7, lo: -5.8, c: .3, x: 2.4, bite: 1.25, hard: 1, net: .3, say: '중간쯤 퐁당' }, { hi: -5.8, lo: -10.4, c: 0, x: 3.3, bite: .95, hard: 1.27, net: .24, say: '멀리 풍덩!' }];
Object.entries({ piram: 0, gill: 0, smelt: 0, carp: 1, bass: 1, nuchi: 1, junchi: 2, catfish: 2, ing: 2, mandarin: 2, eel: 2, moon: 2 }).forEach(([k, z]) => { FISH[k].zone = z; });
const SPECIES = Object.keys(FISH).filter(k => !FISH[k].junk && !FISH[k].chest);
// 장비와 도감은 이 휴대폰에 저장됩니다.
const Gear = (() => {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('fori-' + k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem('fori-' + k, JSON.stringify(v)); } catch {} };
  const list = [['rod', '낚싯대', '줄이 잘 안 끊어져요'], ['reel', '릴', '더 빨리 감아요'], ['bait', '미끼', '귀한 물고기가 와요']].map(([id, name, how]) => ({ id, name, how })), cost = [120, 260, 500, 900, 1500];
  return {
    list, max: 5, lv: id => clamp(+get('gear', {})[id] || 0, 0, 5), cost(id) { return cost[this.lv(id)]; }, get coins() { return +get('coins', 0) || 0; }, earn(n) { set('coins', this.coins + n); },
    buy(id) { const c = this.cost(id); if (!c || this.coins < c) return false; set('coins', this.coins - c); set('gear', { ...get('gear', {}), [id]: this.lv(id) + 1 }); return true; },
    book: () => get('book', {}), record(k, cm) { const b = get('book', {}), was = +b[k] || 0; if (cm > was) { b[k] = cm; set('book', b); } return !was ? 'new' : cm > was ? 'best' : ''; },
  };
})();
const GameFish = {
  id: 'fish', name: '고구마섬 힐링낚시', place: '던지고, 버티고, 뜰채로 쏙', pick: true, gear: true, goals: [3000, 7000, 13000],
  how: '오래 누를수록 멀리 던져요',
  steps: ['[꾹 누르고 있을수록] 찌가 멀리 날아가요. 손을 떼면 휙!', '[가까이]는 작지만 잡기 쉽고, [멀리]는 어렵지만 큰 물고기가 살아요.', '찌가 흔들릴 땐 참고, [쑥 들어가면] 화면을 누르세요.', '[누르고 있으면] 줄을 감고, 빨간불이 켜지면 [손을 떼세요].', '물고기가 옆으로 달아나면 화살표로 [반대로 당기고], 힘겨루기에서는 [마구 누르세요].'],
  pads: [{ id: 'act', label: '꾹 눌렀다 놓으면 던져요', key: ' ', wide: 1 }],
  demo: {
    caps: { cast: '[오래 누를수록] 멀리 날아가요', rel: '[손을 떼면] 휙! 던져요', wait: '찌가 살짝 흔들릴 땐 [참아요]', bite: '찌가 쑥 들어가면 [지금!]', hold: '[꾹 누르고] 있으면 줄이 감겨요', side: '옆으로 달아나면 [반대로 당겨요]', surge: '빨간불이 켜지면 [손을 떼요]', net: '초록 칸에 올 때 누르면 [뜰채로 쏙!]' },
    bot(g, s, i, d) {
      if (s.mode === 'aim') { if (i % 20 === 5 && !d.cap('cast', 0)) d.hold(0, true); } else if (s.mode === 'charge') { if (s.pw > .45 && !d.cap('rel', 0)) d.hold(0, false); } else if (s.mode === 'nibble') d.cap('wait'); else if (s.mode === 'bite') { if (s.w < 1.05) d.tap(0, 'bite'); }
      else if (s.mode === 'fight') { if (s.surge) { d.hold(0, false); d.cap('surge'); } else if (s.ten < .75) { if (!d.seen('hold')) d.cap('hold', 0); d.hold(0, true); } else d.hold(0, false); }
      else if (s.mode === 'side') { if (s.w < 1.9) d.tap(s.dir > 0 ? 0 : 1, 'side'); } else if (s.mode === 'tug' || s.mode === 'school') { if (i % 5 === 0) d.tap(0); } else if (s.mode === 'net') { if (Math.abs(g.netPos()) < .12) d.tap(0, 'net'); } else if (s.mode === 'leap') { if (s.w < .7) d.tap(0); }
    },
  },
  create(x) {
    const { scene, rng, hud } = x, cam = Stage.camera, DAY = 160, lv = id => Gear.lv(id);
    const st = { act: Math.floor(rng() * 3), nextSchool: x.demo ? 1e9 : 20 + rng() * 10, tg: 0, t: 0, mode: 'aim', w: 0, score: 0, n: 0, best: 0, bestName: '', streak: 0, down: false, ten: 0, pull: 0, coins: 0, slow: 1, rain: 0, moonDone: 0, lost: 0 };
    Stage.focus = .56; Stage.blur = .6; scene.fog.near = 26; scene.fog.far = 78; cam.fov = 47; Stage.sunAt(.16, .1, -1); hud.label('해 뜰 무렵');
    // 풍경: 능선, 건너편 불빛, 멀리 보이는 아치 다리
    Stage.ridge({ z: -100, h: 13, y: -1, k: .3, seed: 2, peak: [-34, 10, 16] }); Stage.ridge({ z: -82, h: 8, y: -1, k: .5, seed: 5, peak: [20, 9, 11] }); Stage.ridge({ z: -62, h: 4, y: -1, k: .74, seed: 8 });
    const water = new T3.Mesh(new T3.PlaneGeometry(220, 160, 44, 44), new T3.MeshStandardMaterial({ roughness: .38, metalness: .12, flatShading: false })); Made.push(water.geometry); water.rotation.x = -Math.PI / 2; water.position.set(0, -.04, -50); water.receiveShadow = true; scene.add(water); const wy = water.geometry.attributes.position, wb = Float32Array.from(wy.array);
    const town = new Toy(), lit = new Toy(); for (let i = 0; i < 26; i++) { const X = i * 3 - 40, h = 1.4 + (i * 7 % 5) * .8; town.box(2.2, h, 1.6, .03, ['#ffd9c2', '#d6f0ff', '#fff1c4'][i % 3], X, h / 2, -56); for (let k = 0; k < 4; k++) lit.box(.3, .22, .05, .01, '#ffd58a', X - .7 + (k * 5 % 3) * .7, .5 + (k * 3 % 4) * h / 4.4, -55.1); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, b = (i + 1) / 16 * Math.PI, p = [14 - Math.cos(a) * 11, Math.sin(a) * 5.4 + 1.3], q = [14 - Math.cos(b) * 11, Math.sin(b) * 5.4 + 1.3]; lit.box(Math.hypot(q[0] - p[0], q[1] - p[1]) + .1, .32, .3, .04, ['#8fd0ff', '#ffb0d0', '#ffe0a0'][i % 3], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, -50, 0, 0, Math.atan2(q[1] - p[1], q[0] - p[0])); if (i) town.cyl(.05, .05, p[1] - 1.2, '#c9cdd0', p[0], (p[1] + 1.2) / 2, -50, 0, 0, 0, 4); } town.box(26, .4, .8, .03, '#a9adb0', 14, 1.2, -50);
    const tm = town.mesh(); tm.castShadow = false; const lm = lit.mesh(glowMat); lm.castShadow = false; scene.add(tm, lm);
    // 섬 물가
    const land = new Toy().ball(5, '#6fc654', -5.6, -3.7, 7.5, 1.5, 1, 1).ball(4.4, '#7fd05c', 6.8, -3.4, 8, 1.4, 1, 1).ball(6, '#e0b878', 0, -5.6, 11, 1.8, 1, 1); land.box(3.7, .14, 3.6, .02, '#b9763f', 0, .34, 6.3); for (let i = 0; i < 9; i++) land.box(3.74, .05, .36, .01, ['#e6a060', '#d9934f', '#f0ae70'][i % 3], 0, .43, 4.7 + i * .4); for (const [X, Z] of [[-1.7, 4.7], [1.7, 4.7], [-1.7, 7.4], [1.7, 7.4]]) land.cyl(.1, .12, 1.8, '#5c4333', X, 0, Z, 0, 0, 0, 7);
    land.cyl(.25, .2, .42, '#4f6d7a', 1.35, .68, 5.1, 0, 0, 0, 10).box(.6, .3, .36, .03, '#8c3f35', -1.4, .6, 5.9).box(.62, .06, .38, .01, '#5e2a25', -1.4, .77, 5.9); for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1; land.cone(.05, 1 + rng() * 1, i % 3 ? '#5fbf46' : '#ffd84a', s * (2.3 + rng() * 2.6), .5, 3.4 + rng() * 2.3, 0, 0, rng() * .4 - .2, 4); }
    scene.add(land.mesh()); for (const [X, Z, s, k, c] of [[-4.4, 5.4, 1.5, 0, '#4fb83c'], [4.9, 5.2, 1.3, 0, '#ff9ec4'], [5.8, 7, 1.9, 1, '#2f9e4f']]) { const m = Models.tree(c, s, k); m.position.set(X, .2, Z); scene.add(m); }
    // 야구장의 조명탑
    const tower = new Toy().cyl(.07, .11, 7, '#7c858c', -4.9, 3.5, 2.2, 0, 0, 0, 6).box(1.5, .8, .12, .02, '#59636b', -4.9, 7, 2.2), bulbs = new Toy(); for (let i = 0; i < 8; i++) bulbs.ball(.13, '#fff3cf', -5.45 + (i % 4) * .37, 6.8 + Math.floor(i / 4) * .4, 2.3); scene.add(tower.mesh(), bulbs.mesh(glowMat));

    const me = Models.person(x.who), pori = Models.fori(), u = me.userData; me.position.set(-.62, .45, 5.5); me.rotation.y = Math.PI - .12; u.y = .45; pori.position.set(.82, .45, 5.6); pori.rotation.y = Math.PI + .25; pori.scale.setScalar(.72); scene.add(me, pori);
    const rod = new T3.Group(), rp = []; for (let i = 0; i < 6; i++) { const m = new Toy().cyl(.03 - i * .0035, .036 - i * .0035, .62, i ? '#2f2a2a' : '#8c3f35', 0, .3, 0, 0, 0, 0, 6).mesh(); (i ? rp[i - 1] : rod).add(m); if (i) m.position.y = .6; rp.push(m); } rod.position.set(.12, 1.32, .5); me.add(rod); const tipO = new T3.Object3D(); tipO.position.y = .6; rp[5].add(tipO);
    const bob = new Toy().ball(.12, '#c8402f', 0, .07, 0).ball(.115, '#f3ead8', 0, 0, 0, 1, .8, 1).cyl(.018, .018, .42, '#e8bd4e', 0, .32, 0, 0, 0, 0, 6).ball(.04, '#ff7a3a', 0, .54, 0).mesh(); bob.scale.setScalar(1.7); scene.add(bob);
    const line = new T3.Line(new T3.BufferGeometry().setAttribute('position', new T3.BufferAttribute(new Float32Array(42), 3)), new T3.LineBasicMaterial({ color: 0xf4ead2, transparent: true, opacity: .8 })); Made.push(line.geometry); line.frustumCulled = false; scene.add(line);
    const rings = [0, 1, 2].map(() => { const m = new T3.Mesh(new T3.RingGeometry(.9, 1, 26), new T3.MeshBasicMaterial({ color: 0xf6efdc, transparent: true, opacity: 0 })); Made.push(m.geometry); m.rotation.x = -Math.PI / 2; m.position.y = .04; m.userData.t = 9; scene.add(m); return m; }); let ri = 0;
    const ripple = (X, Z, s = 1) => { const r = rings[ri++ % 3]; r.position.set(X, .04, Z); r.userData.t = 0; r.userData.s = s; };
    // 물속 그림자
    const shg = new T3.BufferGeometry(), sv = [0, 0, 0], si = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.283; sv.push(Math.cos(a), 0, Math.sin(a) * .34); if (i < 14) si.push(0, i + 2, i + 1); } const k0 = sv.length / 3; sv.push(-.85, 0, 0, -1.5, 0, .36, -1.5, 0, -.36, -1.28, 0, 0); si.push(k0, k0 + 1, k0 + 3, k0, k0 + 3, k0 + 2); shg.setAttribute('position', new T3.Float32BufferAttribute(sv, 3)); shg.setIndex(si); Made.push(shg);
    const shade = new T3.MeshBasicMaterial({ color: 0x0b3f7a, transparent: true, opacity: .5, side: T3.DoubleSide, depthWrite: false }), gold = new T3.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .75, side: T3.DoubleSide, depthWrite: false });
    const models = {}; for (const k in FISH) { const m = Models.fish(FISH[k]); m.visible = false; scene.add(m); models[k] = m; }
    const jump = []; for (let i = 0; i < 9; i++) { const m = Models.fish({ ...FISH.smelt, col: ['#bfe9ff', '#ffffff', '#5fb4e8'] }); m.scale.setScalar(.62); m.visible = false; scene.add(m); jump.push({ m, t: 0, x: (i % 5 - 2) * 1.1, z: 1.6 - i * .5, s: i % 2 ? 1 : -1, got: 0 }); }
    const netM = new Toy().tor(.62, .06, '#ffb02e', 0, 0, 0, 1.571).cyl(.045, .045, 2.6, '#a85a1f', 0, .5, 1.7, 1.25, 0, 0, 8).ball(.56, '#ffffff', 0, -.12, 0, 1, .4, 1).mesh(); netM.visible = false; scene.add(netM);
    const otter = new Toy().ball(.42, '#8a5a34', 0, .05, -.1, 1, .8, 1.7).ball(.33, '#9c6a40', 0, .38, .55).ball(.19, '#f2d9b8', 0, .28, .8, 1.1, .8, .8).ball(.06, '#2b1a12', 0, .36, .95).ball(.045, '#17110e', -.13, .46, .82).ball(.045, '#17110e', .13, .46, .82).ball(.08, '#8a5a34', -.26, .6, .5).ball(.08, '#8a5a34', .26, .6, .5).cyl(.05, .13, .8, '#7a4c2a', 0, .05, -1.05, 1.5, 0, 0, 8).mesh(); otter.scale.setScalar(1.3); otter.visible = false; scene.add(otter);
    const phase = () => { const p = st.t / DAY; return p < .22 ? 'd' : p < .52 ? 'a' : p < .75 ? 'e' : 'n'; }, sw = []; const lucky = makeRng(Math.floor(rng() * 1e9));
    const pickFish = zone => { const now = phase(), l = SPECIES.filter(k => FISH[k].zone === zone && FISH[k].w).map(k => { const f = FISH[k]; let w = f.when.includes(now) || (st.rain > 0 && f.when.includes('r')) ? f.w : .02; if (f.rate > 9) w *= 1 + lv('bait') * .28; return [k, w]; }); let r = lucky() * l.reduce((a, b) => a + b[1], 0); for (const [k, w] of l) if ((r -= w) <= 0) return k; return l[0][0]; };
    const spawn = (k, at, zone = 1) => {
      k = k || pickFish(zone); const f = FISH[k], b = f.zone ?? zone, N = NEAR[b], q = lucky(), cm = Math.round(lerp(f.cm[0], f.cm[1], Math.min(1, q ** 1.4 + lv('bait') * .025))), s = { k, f, cm, a: rng() * 6.28, v: .3 + rng() * .35, b, x: at ? at[0] : N.c + (rng() - .5) * N.x * 1.8, z: at ? at[1] : lerp(N.hi, N.lo, .15 + rng() * .7), t: rng() * 9, in: 0 };
      if (f.junk) { s.m = models.junk.clone(); s.m.visible = true; s.m.scale.setScalar(.8); } else { s.m = new T3.Mesh(shg, f.chest ? gold : shade.clone()); s.size = f.chest ? .5 : .28 + cm / 88; s.m.scale.setScalar(s.size); } s.m.position.set(s.x, .03, s.z); scene.add(s.m); sw.push(s); return s;
    };
    for (let i = 0; i < 8; i++) spawn(null, null, i % 3); spawn('junk', null, 0);
    const drop = new T3.BufferGeometry(), dv = []; for (let i = 0; i < 220; i++) dv.push((rng() - .5) * 18, rng() * 11, 9 - rng() * 22); drop.setAttribute('position', new T3.Float32BufferAttribute(dv, 3)); Made.push(drop); const rainP = new T3.Points(drop, new T3.PointsMaterial({ color: 0xdfe9ea, size: .07, transparent: true, opacity: 0 })); rainP.frustumCulled = false; scene.add(rainP);
    const fly = new T3.BufferGeometry(), fv = []; for (let i = 0; i < 46; i++) fv.push((rng() - .5) * 9, .4 + rng() * 2.6, 5.5 - rng() * 6); fly.setAttribute('position', new T3.Float32BufferAttribute(fv, 3)); Made.push(fly); const flies = new T3.Points(fly, new T3.PointsMaterial({ color: 0xf4ff9a, size: .12, transparent: true, opacity: 0 })); flies.frustumCulled = false; scene.add(flies);
    const mist = [0, 1, 2, 3].map(i => { const s = label((c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,250,240,.75)'); g.addColorStop(1, 'rgba(255,250,240,0)'); c.setTransform(1, 0, 0, .28, 0, h * .36); c.fillStyle = g; c.fillRect(-w, -h * 2, w * 3, h * 6); }, 256, 256, 15); s.position.set(i * 6 - 9, .8, -5 - i * 4); s.material.depthWrite = false; scene.add(s); return s; });

    const rainAt = lucky() < .75 ? DAY * (.3 + lucky() * .28) : 1e9, tip = new T3.Vector3(), tgt = { x: 0, z: -1 }, from = new T3.Vector3(); let fish = null, last = '', camK = 0, prev = 'd', moonM = null, chestT = 26 + lucky() * 14;
    // 거리 구역: 줄에 매단 부표가 경계를 보여 줍니다.
    const floats = [NEAR[0].lo, NEAR[1].lo].map(z => { const t = new Toy(); for (let i = -9; i <= 9; i++) t.ball(.13, i % 2 ? '#ffffff' : '#ff7a3a', i * .62, 0, 0); t.box(11.6, .025, .025, .005, '#f4ead2', 0, 0, 0); const m = t.mesh(); m.castShadow = false; m.position.set(0, .05, z); scene.add(m); return m; });
    const mark = group(new Toy().tor(.62, .07, '#ff4b3e', 0, 0, 0, 1.571).tor(.28, .06, '#ffffff', 0, 0, 0, 1.571).mesh(new T3.MeshBasicMaterial({ vertexColors: true }))); mark.children[0].castShadow = false; mark.visible = false; scene.add(mark);
    const go = (m, w = 0) => { st.mode = m; st.w = w; }, pad = (t, c = '') => { if (last !== t + c) { last = t + c; hud.padText(0, t, c); } };
    const add = n => { st.score += n; hud.score(st.score); };
    const lose = (msg, sfx = 'bad') => { reset(); hud.tension(null); hud.say(msg, 'bad'); Sound.play(sfx); st.streak = 0; st.lost++; if (fish) { fish.m.visible = true; fish.flee = 2; fish.x = bob.position.x; fish.z = bob.position.z; if (fish.k === 'moon') st.moonDone = 0; } fish = null; go('aim'); };
    // ── 새로운 몸싸움: 옆으로 달아나기, 힘겨루기, 수달, 뜰채, 물고기 떼 ──
    const reset = () => { last = ''; hud.pads(null); hud.hotPad(0, false); hud.meter(null); hud.net(null); st.down = false; };
    const act = () => { // 물고기가 다음에 할 행동. 큰 물고기일수록 여러 가지를 합니다.
      const f = fish.f, l = x.demo ? ['surge', 'side'] : f.pow < .8 ? ['side', 'surge'] : f.pow < 1.3 ? ['surge', 'side', 'tug'] : ['side', 'otter', 'surge', 'tug']; const k = l[st.act++ % l.length]; hud.tension(null);
      if (k === 'side') { st.dir = rng() < .5 ? -1 : 1; go('side', 2.6); hud.pads([{ id: 'L', label: '왼쪽', icon: 'left', key: 'ArrowLeft' }, { id: 'R', label: '오른쪽', icon: 'right', key: 'ArrowRight' }]); hud.hotPad(st.dir > 0 ? 0 : 1, true); hud.say(st.dir > 0 ? '오른쪽으로 달아나요! 왼쪽으로!' : '왼쪽으로 달아나요! 오른쪽으로!', 'bad'); Sound.play('warn'); return true; }
      if (k === 'tug' || k === 'otter') { st.tk = k; st.tg = .4; go('tug', 4); pad(k === 'tug' ? '마구 누르세요!' : '물을 튀겨요!', 'hot'); hud.say(k === 'tug' ? '힘겨루기! 마구 눌러요' : '수달이 노려요! 마구 눌러요', 'bad'); Sound.play('warn'); return true; } return false; };
    const back = () => { reset(); go('fight'); st.surge = 0; st.phase = 1.5; };
    const netUp = () => { reset(); hud.tension(null); go('net', 4.5); st.nt = 0; pad('초록 칸에서 누르세요!', 'hot'); hud.say('뜰채로 떠요!', 'good'); Sound.play('level'); }, netPos = () => Math.sin(st.nt * 2.6 - 1.4);
    const landed = () => { if (st.pull >= 1) (fish.f.pow > .8 || st.n % 2 || x.demo) ? netUp() : reelIn(); };
    const endSchool = () => { reset(); const n = st.got; st.nextSchool = st.t + 34 + rng() * 12; hud.say(n > 11 ? `${n}마리! 대단해요` : `${n}마리 건졌어요`, 'good'); Sound.play('finish'); st.coins += n * 2; if (n > 3) x.snack(Math.floor(n / 4)); go('aim'); };
    const reelIn = big => { // 잡았다
      reset(); if (x.demo) st.done = 1;
      const f = fish.f, k = fish.k; st.streak++; st.n++; let pts, tag = ''; if (f.junk) { pts = 120; } else if (f.chest) { pts = 500; st.coins += 60; } else { pts = Math.round(fish.cm * f.rate * (1 + Math.min(st.streak - 1, 8) * .1)); if (big) pts = Math.round(pts * 1.5); tag = x.demo ? '' : Gear.record(k, fish.cm); x.snack(1); if (fish.cm > st.best) { st.best = fish.cm; st.bestName = f.name; } }
      add(pts); hud.tension(null); hud.combo(0); go('show', 2.6); st.showT = 0; scene.remove(fish.m); sw.splice(sw.indexOf(fish), 1); Sound.play('splash'); Sound.play(tag === 'new' || k === 'moon' ? 'finish' : 'good'); Stage.burst(bob.position.x, .3, bob.position.z, 26, ['#dfeef0', '#ffffff', '#9fc8cf'], 6);
      hud.card({ name: f.name, big: f.junk ? '강이 깨끗해졌어요' : f.chest ? '동전 60개 발견' : `${fish.cm}cm`, tag: tag === 'new' ? '처음 잡은 물고기' : tag === 'best' ? '내 최고 크기' : big ? '뜰채 성공! 점수 1.5배' : '', pts: `+${pts.toLocaleString()}` + (st.streak > 1 && !f.junk && !f.chest ? ` · ${st.streak}마리 연속` : '') });
    };
    const nearest = (X, Z, max = 99, zone) => { let b = null, d = max; for (const s of sw) { if (s.flee > 0 || (zone != null && s.b !== zone && !s.f.junk && !s.f.chest)) continue; const e = Math.hypot(s.x - X, s.z - Z); if (e < d) { d = e; b = s; } } return b; };
    const cast = () => { hud.cast(null); fish = null; go('back', .22); Sound.play('jump'); };
    hud.level('');
    return {
      state: st, sw, tgt, netPos, get hooked() { return fish; },
      press(id, down) {
        st.down = down; if (!down) { if (st.mode === 'charge') cast(); return; }
        if (st.mode === 'side') { if (id !== 'L' && id !== 'R') return; if ((id === 'L') === (st.dir > 0)) { st.pull += .16; st.ten = .2; add(80); hud.pop('버텼다! +80', st.fx, 1.8, st.fz, 'top'); hud.say('좋아요!', 'good'); Sound.play('good'); Stage.burst(st.fx, .3, st.fz, 18, ['#ffffff', '#ffe03d'], 5); back(); landed(); } else { Sound.play('tap'); Stage.shake(.4); hud.say('반대쪽이에요', 'bad'); } return; }
        if (st.mode === 'tug') { st.tg += .075; Sound.play('step', Math.floor(st.tg * 12)); Stage.shake(.18); Stage.burst(st.fx, .1, st.fz, 3, ['#ffffff', '#8fe8ff'], 4); if (st.tg >= 1) { const o = st.tk === 'otter'; st.pull += .2; st.ten = .2; add(o ? 200 : 150); hud.pop(o ? '+200' : '+150', st.fx, 1.8, st.fz, 'top'); hud.say(o ? '수달이 돌아갔어요!' : '이겼다!', 'good'); Sound.play('good'); Stage.burst(st.fx, .3, st.fz, 26, undefined, 6); back(); landed(); } return; }
        if (st.mode === 'net') { if (st.nt < .3) return; const ok = Math.abs(netPos()) < NEAR[st.zi].net; Sound.play(ok ? 'finish' : 'splash'); if (ok) hud.say('뜰채 성공!', 'good'); return reelIn(ok); }
        if (st.mode === 'school') { let b = null; for (const j of jump) if (!j.got && j.m.position.y > .15 && (!b || j.m.position.y > b.m.position.y)) b = j; if (b) { b.got = .01; st.got++; add(40 + st.got * 5); hud.pop('+' + (40 + st.got * 5), b.m.position.x, b.m.position.y + .5, b.m.position.z); Sound.play('coin'); } else Sound.play('tap'); return; }
        if (st.mode === 'aim' || (st.mode === 'wait' && !fish)) { go('charge'); st.pw = 0; tgt.x = .9; return; }
        if (st.mode === 'show' && st.showT > .7) { hud.card(null); go('aim'); return; }
        if (st.mode === 'nibble') return lose('아직이에요. 쑥 들어갈 때!', 'tap');
        if (st.mode === 'bite') {
          const perfect = st.w > st.bw - .53; hud.hotPad(0, false); if (fish.f.junk || fish.f.chest) return reelIn(); st.pull = perfect ? .24 : .08; st.ten = .25; st.surge = 0; st.phase = 1.4; st.leaps = fish.f.pow > 1.3 ? 1 + (fish.f.pow > 1.7 ? 1 : 0) : 0; st.fx = bob.position.x; st.fz = bob.position.z; st.z0 = bob.position.z; go('fight'); hud.say(perfect ? '완벽한 챔질!' : '걸렸다!', 'good'); Sound.play('boost'); Sound.buzz(90); Stage.shake(.4); fish.m.visible = false; return;
        }
        if (st.mode === 'leap') { st.pull += .17; st.slow = 1; hud.pop('공중 제압!', st.fx, 2.4, st.fz); Sound.play('smash'); Stage.burst(st.fx, 1.4, st.fz, 16, ['#ffffff', '#ffd27a']); hud.hotPad(0, false); models[fish.k].visible = false; st.leapt = 1; go('fight'); st.phase = 1.4; st.surge = 0; }
      },
      update(real) {
        const dt = real * st.slow; if (st.mode !== 'show') st.t += dt; const p = Math.min(1, st.t / DAY), now = phase(), busy = ['fight', 'leap', 'show', 'side', 'tug', 'net', 'school'].includes(st.mode); hud.time(1 - p); st.T = (st.T || 0) + dt; const T = st.T;
        if (st.t >= DAY && !busy) { if (!x.demo) Gear.earn(st.coins + Math.floor(st.score / 20)); return x.finish(st.score, st.best ? `${st.n}번 건져 올렸고, 가장 큰 물고기는 ${st.bestName} ${st.best}cm였어요` : '오늘은 풍경만 낚았네요', null, st.coins + Math.floor(st.score / 20)); }
        if (now !== prev) { prev = now; const [a, b] = { a: ['한낮', '해가 높이 떴어요'], e: ['해 질 무렵', '노을이 물들어요'], n: ['밤', '밤낚시 시간이에요'] }[now]; hud.label(a); hud.say(b); Sound.play('level'); }
        // 빛과 날씨
        if (st.t > rainAt && !st.rained) { st.rained = 1; st.rain = 24; hud.say('소나기! 입질이 많아져요', 'good'); spawn(null, null, 0); spawn(null, null, 2); } st.rain = Math.max(0, st.rain - dt); st.rk = (st.rk || 0) + ((st.rain > 0 ? 1 : 0) - (st.rk || 0)) * Math.min(1, dt); const seq = ['dawn', 'day', 'dusk', 'night'], q = clamp(p * 4 - .35, 0, 2.999), qi = Math.floor(q), qk = clamp((q - qi - .35) * 1.55, 0, 1), sky = qk > .5 ? seq[qi + 1] : seq[qi];
        water.material.color.copy(st.rk > .02 && sky !== 'night' ? Stage.mood(sky, 'rain', st.rk * .85) : Stage.mood(seq[qi], seq[qi + 1], qk)); Stage.sunAt(.42 - p * .62, p > .78 ? .34 : .07 + Math.sin(Math.min(1, p / .72) * 3.14) * .5, -1);
        rainP.material.opacity = st.rk * .8; if (st.rk > .02) { const a = drop.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * 15; if (y < 0) y += 11; a.setY(i, y); } a.needsUpdate = true; if (rng() < dt * 5) ripple((rng() - .5) * 6, 2 - rng() * 8, .3); }
        flies.material.opacity = clamp((p - .74) * 9, 0, 1) * (.65 + Math.sin(T * 3) * .3); flies.position.set(Math.sin(T * .5) * .4, Math.sin(T * .8) * .25, 0); mist.forEach((m, i) => { m.material.opacity = clamp(1 - p * 5, 0, 1) * .7 + st.rk * .2; m.position.x += dt * .25; if (m.position.x > 14) m.position.x = -14; });
        if ((st.wt = (st.wt || 0) + dt) > .05) { st.wt = 0; for (let i = 0; i < wy.count; i++) wy.array[i * 3 + 2] = Math.sin(wb[i * 3] * .7 + T * 1.1) * .05 + Math.sin(wb[i * 3 + 1] * .9 + T * .8 + wb[i * 3] * .3) * .05; wy.needsUpdate = true; }
        // 물고기 떼
        if ((st.sp = (st.sp || 0) + dt) > 2.2) { st.sp = 0; const few = [0, 1, 2].map(b => sw.filter(s => s.b === b && !s.f.junk && !s.f.chest).length), b = few.indexOf(Math.min(...few)); if (few[b] < (st.rain > 0 ? 4 : 3)) spawn(null, [(rng() < .5 ? -1 : 1) * (NEAR[b].x + 1.6), lerp(NEAR[b].hi, NEAR[b].lo, .2 + rng() * .6)], b); if (rng() < .05 && !sw.some(s => s.f.junk)) spawn('junk', [-5.4, 1 - rng() * 5], 0); }
        if (st.t > chestT) { chestT += 45 + lucky() * 20; spawn('chest'); hud.say('물속에서 무언가 반짝여요', 'good'); } if (now === 'n' && p > .8 && !st.moonDone && !sw.some(s => s.k === 'moon')) { st.moonDone = 1; spawn('moon', [0, -8]); hud.say('아주 커다란 그림자가 나타났어요!', 'good'); Sound.play('level'); }
        for (let i = sw.length - 1; i >= 0; i--) {
          const s = sw[i]; s.t += dt; s.in = Math.min(1, s.in + dt); if (s === fish && st.mode !== 'wait') { continue; }
          if (s.flee > 0) { s.flee -= dt; s.x += Math.cos(s.a) * dt * 4; s.z += Math.sin(s.a) * dt * 4; if (s.flee <= 0 && s.k !== 'moon') { scene.remove(s.m); sw.splice(i, 1); continue; } }
          else if (s === fish) { const dx = bob.position.x - s.x, dz = bob.position.z - s.z, d = Math.hypot(dx, dz), e = Math.atan2(dz, dx); s.a = e; if (d > .5 + (s.size || .4)) { const v = (1.1 + lv('bait') * .12) * dt; s.x += Math.cos(e) * v; s.z += Math.sin(e) * v; } else { go('nibble', s.f.junk || s.f.chest ? .25 : .7 + lucky() * 1.5); st.nib = 0; } }
          else if (s.f.junk) { s.x += dt * .12; s.m.rotation.set(T * .4, T * .3, .2); if (s.x > 6) { scene.remove(s.m); sw.splice(i, 1); continue; } } else { s.a += Math.sin(s.t * .7 + i) * dt * .6; const N = NEAR[s.b]; if (Math.abs(s.x - N.c) > N.x) s.a = lerp(s.a, s.x > N.c ? Math.PI : 0, dt * 1.6); if (s.z > N.hi - .5) s.a = lerp(s.a, -1.57, dt * 2); if (s.z < N.lo + .5) s.a = lerp(s.a, 1.57, dt * 2); s.x += Math.cos(s.a) * s.v * dt; s.z += Math.sin(s.a) * s.v * dt; }
          s.m.position.set(s.x, s.f.junk ? .05 : .05, s.z); if (!s.f.junk) { s.m.rotation.y = -s.a + Math.sin(s.t * 5) * .12; if (s.f.chest) s.m.material.opacity = .45 + Math.sin(T * 6) * .3; else s.m.material.opacity = .5 * s.in; }
        }
        // 낚시 과정
        let by = Math.sin(T * 2.3) * .03; const B = bob.position; let rb = .06, tx = 0;
        if (st.mode === 'aim') pad('꾹 눌렀다 놓으면 던져요');
        if (st.mode === 'charge') { // 누르는 동안 힘이 차오르고, 찌가 떨어질 자리가 멀어집니다. 좌우는 가까운 그림자 쪽으로 맞춰 줍니다.
          rb = -.45; pad('놓으면 던져요!', 'hot'); st.pw = Math.min(1, st.pw + dt / 1.6); tgt.z = lerp(NEAR[0].hi, NEAR[2].lo, st.pw); let s = null, e = 2.4; for (const q of sw) { if (q.flee > 0) continue; const d = Math.abs(q.z - tgt.z) + Math.abs(q.x) * .1; if (d < e) { e = d; s = q; } }
          const w = s ? clamp(s.x + Math.cos(s.a) * .5, -3.6, 3.6) : 0; tgt.x += (Math.max(w, st.pw < .4 ? .6 : -3.6) - tgt.x) * Math.min(1, dt * 5); hud.cast(st.pw); if ((st.ct = (st.ct || 0) + dt) > .16 && st.pw < 1) { st.ct = 0; Sound.play('step', Math.floor(st.pw * 7)); }
        } mark.visible = st.mode === 'charge' || st.mode === 'back' || st.mode === 'fly'; mark.position.set(tgt.x, .09, tgt.z); mark.scale.setScalar(1 + Math.sin(T * 9) * .12); floats.forEach((m, i) => { m.position.y = .05 + Math.sin(T * 1.7 + i) * .04; });
        if (st.mode === 'back') { rb = -.5; if ((st.w -= dt) <= 0) { go('fly', st.ft = .5 + st.pw * .5); from.copy(tip); Sound.play('hop'); } }
        if (st.mode === 'fly') { st.w -= dt; const k = 1 - clamp(st.w / st.ft, 0, 1); B.set(lerp(from.x, tgt.x, k), lerp(from.y, 0, k) + Math.sin(k * 3.14) * (1.6 + st.pw * 2), lerp(from.z, tgt.z, k)); rb = .5; if (st.w <= 0) { go('wait'); st.wait = 0; st.zi = NEAR.findIndex(n => tgt.z >= n.lo); if (st.zi < 0) st.zi = 2; hud.pop(NEAR[st.zi].say, B.x, .6, B.z, st.zi === 2 ? 'top' : ''); ripple(B.x, B.z, 1.5); Sound.play('splash'); Stage.burst(B.x, .1, B.z, 7, ['#dfeef0', '#ffffff'], 2.4); } }
        if (st.mode === 'wait') { pad(fish ? '물고기가 다가와요…' : '기다리기'); st.wait += dt; if (!fish && st.wait > .7) { fish = nearest(B.x, B.z, 1.6 + st.wait * 1.5 + st.rk * 2, st.zi); if (fish) Sound.play('tap'); } if (fish && !sw.includes(fish)) fish = null; }
        if (st.mode === 'nibble') { pad('아직 참으세요'); st.w -= dt; st.nib += dt; by -= Math.max(0, Math.sin(st.nib * 9)) * .13; if (Math.sin(st.nib * 9) > .95) ripple(B.x, B.z, .5); if (st.w <= 0) { go('bite', st.bw = fish.f.junk || fish.f.chest ? 3 : NEAR[st.zi].bite); hud.say('지금!', 'now'); pad('지금 누르세요!', 'hot'); hud.hotPad(0, true); Sound.play('bite'); Sound.buzz(180); ripple(B.x, B.z, 1.6); Stage.burst(B.x, .1, B.z, 10, ['#dfeef0', '#fff'], 3); } }
        if (st.mode === 'bite') { by = -.7; rb = .35; if ((st.w -= dt) <= 0) { hud.hotPad(0, false); lose('놓쳤어요. 또 올 거예요', 'tap'); } }
        if (st.mode === 'fight') {
          const f = fish.f, P = f.pow * (.85 + fish.cm / f.cm[1] * .25) * NEAR[st.zi].hard, s = st.surge; st.phase -= dt; if (st.phase <= 0) { if (s) { st.surge = 0; st.phase = 1.3 + rng() * 1.3; if (st.leaps > 0 && st.pull > .35 && rng() < .6) { st.leaps--; go('leap', 1.15); st.slow = .55; hud.say('뛰어올랐다! 톡 누르세요', 'good'); pad('지금 톡!', 'hot'); hud.hotPad(0, true); Sound.play('splash'); Stage.burst(st.fx, .2, st.fz, 26, ['#dfeef0', '#fff'], 6); } } else if (act()) return; else { st.surge = 1; st.phase = .7 + rng() * .5 + P * .25; Sound.play('smash'); Sound.buzz(120); Stage.burst(st.fx, .1, st.fz, 14, ['#dfeef0', '#ffffff'], 4); } }
          const guard = 1 - lv('rod') * .09; if (st.down) { st.ten += dt * (s ? .85 + P * .35 : .16 + P * .05) * guard; st.pull += dt * (s ? .02 : (.235 + lv('reel') * .024) / (.55 + P * .42)); if ((st.rt = (st.rt || 0) + dt) > .11) { st.rt = 0; Sound.play('reel'); } } else { st.ten -= dt * (s ? .55 : .8); st.pull -= dt * (s ? .035 * P : .012); }
          st.ten = clamp(st.ten, 0, 1.02); st.pull = clamp(st.pull, 0, 1); if (st.mode === 'fight') pad(s ? '손을 떼세요!' : '누르고 있기', s ? 'red' : 'sun'); hud.tension(st.ten, st.pull, s); st.fx += (Math.sin(T * (s ? 2.6 : 1.1) + fish.t) * (1.2 + P * .7) * (1 - st.pull * .6) - st.fx) * dt * 1.6; st.fz = lerp(st.z0, 3.2, st.pull); B.set(st.fx, 0, st.fz); by = -.25 + Math.sin(T * 24) * .05; rb = .35 + st.ten * .9; tx = clamp(st.fx * -.16, -.4, .4); if (rng() < dt * (s ? 9 : 3)) { ripple(st.fx, st.fz, s ? 1.3 : .7); Stage.burst(st.fx, .05, st.fz, s ? 5 : 2, ['#dfeef0', '#ffffff'], s ? 3.4 : 2); } if (s) Stage.shake(.16);
          if (st.ten >= 1) { Sound.play('smash'); Stage.shake(.9); if (x.shield()) { st.ten = .3; } else lose('줄이 끊어졌어요!'); } else landed();
        }
        if (st.mode === 'side') { st.w -= dt; st.fx = clamp(st.fx + st.dir * dt * 1.5, -3.4, 3.4); B.set(st.fx, 0, st.fz); by = -.25; rb = .9; tx = st.dir * -.4; Stage.shake(.12); if (rng() < dt * 16) { ripple(st.fx, st.fz, .8); Stage.burst(st.fx - st.dir * .3, .05, st.fz, 4, ['#ffffff', '#8fe8ff'], 4); } if (st.w <= 0) { st.pull = Math.max(0, st.pull - .1); st.ten = .55; hud.say('조금 끌려갔어요', 'bad'); back(); } }
        if (st.mode === 'tug') { st.w -= dt; st.tg = clamp(st.tg - dt * .13, 0, 1); hud.meter(st.tg); st.fx += Math.sin(T * 9) * dt * 1.2; B.set(st.fx, 0, st.fz - st.tg * -.5); by = -.25 + Math.sin(T * 30) * .07; rb = .8 + st.tg * .4; if (rng() < dt * 8) ripple(st.fx, st.fz, 1.1); if (st.tk === 'otter') { otter.visible = true; const q = .8 + st.tg * 1.3; otter.position.set(st.fx + q, .02 + Math.sin(T * 5) * .06, st.fz - .5); otter.rotation.y = -1.3; } if (st.w <= 0) { st.pull = Math.max(.05, st.pull - .1); hud.say(st.tk === 'otter' ? '수달이 한 입 먹었어요' : '아이고, 힘이 세네요', 'bad'); back(); } }
        if (st.mode === 'net') { st.nt += dt; st.w -= dt; hud.net(netPos()); st.fx += (1.15 - st.fx) * dt * 5; st.fz += (.9 - st.fz) * dt * 5; B.set(st.fx, 0, st.fz); by = -.1; rb = .5; const m = models[fish.k]; m.visible = true; m.scale.setScalar(.45 + fish.cm / 110); m.position.set(st.fx, .15 + Math.abs(Math.sin(T * 7)) * .35, st.fz); m.rotation.set(0, .2, Math.sin(T * 14) * .3); netM.position.set(st.fx + netPos() * 1.7, .3, st.fz + .35); if (rng() < dt * 7) Stage.burst(st.fx, .1, st.fz, 3, ['#ffffff', '#8fe8ff'], 3); if (st.w <= 0) reelIn(false); }
        netM.visible = st.mode === 'net'; if (st.mode !== 'tug') otter.visible = false;
        // 물고기 떼
        if (st.mode === 'aim' && st.t > st.nextSchool && st.t < DAY - 9) { go('school', 6); st.got = 0; hud.say('물고기 떼다! 마구 눌러요', 'good'); pad('마구 누르세요!', 'hot'); hud.hotPad(0, true); Sound.play('level'); jump.forEach((j, i) => { j.t = -i * .13; j.got = 0; }); }
        if (st.mode === 'school') { st.w -= dt; hud.meter(st.w / 6); } for (const j of jump) { if (st.mode !== 'school' && !j.got) { j.m.visible = false; continue; } const p = j.m.position; j.m.visible = true; if (j.got) { j.got += dt; const q = Math.min(1, j.got * 2.6); p.set(lerp(p.x, 1.35, q * .3), lerp(p.y, 1.1, q * .3) + (1 - q) * .1, lerp(p.z, 5.1, q * .3)); if (j.got > .5) { j.got = 0; j.t = -.1; j.m.visible = false; } } else { j.t += dt * 1.05; if (j.t > 1) { j.t = -rng() * .25; j.x = (rng() - .5) * 5; j.z = 2 - rng() * 5; Stage.burst(p.x, .05, p.z, 3, ['#ffffff', '#8fe8ff'], 3); } const q = Math.max(0, j.t); j.m.visible = j.t > 0; p.set(j.x + q * 1.1 * j.s, Math.sin(q * 3.14) * 2.1 - .2, j.z); j.m.rotation.z = (1.1 - q * 2.2) * j.s; j.m.rotation.y = j.s > 0 ? 0 : Math.PI; } } if (st.mode === 'school' && st.w <= 0) endSchool();
        if (st.mode === 'leap') { st.w -= dt; const k = 1 - clamp(st.w / 1.15, 0, 1), m = models[fish.k]; m.visible = true; m.scale.setScalar(.7 + fish.cm / 75); m.position.set(st.fx, Math.sin(k * 3.14) * 2 - .1, st.fz); m.rotation.set(0, .3, .9 - k * 1.8 + Math.sin(T * 26) * .1); rb = 1; B.set(st.fx, m.position.y, st.fz); by = m.position.y; if (st.w <= 0) { m.visible = false; st.slow = 1; hud.hotPad(0, false); go('fight'); st.phase = 1; st.surge = 1; Stage.burst(st.fx, .1, st.fz, 22, ['#dfeef0', '#fff'], 5); Sound.play('splash'); } }
        if (st.mode === 'show') { st.showT += dt; st.w -= dt; const m = models[fish.k], k = Math.min(1, st.showT * 2.2); m.visible = true; m.scale.setScalar(fish.f.junk || fish.f.chest ? .9 : .5 + fish.cm / 95); m.position.set(lerp(B.x, .1, k), lerp(0, 3.05, k) + Math.sin(k * 3.14) * 1, lerp(B.z, 5.2, k)); m.rotation.set(0, Math.sin(st.showT * 1.6) * .5, Math.sin(st.showT * 13) * .1 * Math.max(0, 1.6 - st.showT)); rb = -.1; pad('좋아요!'); if (st.w <= 0) { hud.card(null); go('aim'); } }
        if (st.mode !== 'show') for (const k in models) if (!((st.mode === 'leap' || st.mode === 'net') && fish && k === fish.k)) models[k].visible = false; if (st.mode !== 'show' && st.mode !== 'leap' && fish === null) st.slow = 1; if (st.mode === 'aim') fish = null;
        // 사람, 포리, 낚싯대, 줄
        const idle = st.mode === 'aim' || st.mode === 'charge' || st.mode === 'show' || st.mode === 'school', pull = ['fight', 'leap', 'side', 'tug', 'net'].includes(st.mode); st.rb = (st.rb || 0) + (rb - (st.rb || 0)) * Math.min(1, real * 9); st.rx = (st.rx || 0) + (tx - (st.rx || 0)) * Math.min(1, real * 6); rod.rotation.set(st.mode === 'back' ? -.35 : pull ? .3 : .85, 0, st.rx * 1.4); rp.forEach((m, i) => { if (i) m.rotation.x = st.rb * .2; });
        u.aL.rotation.set(-1.25 - (pull ? .25 : 0), .35, 0); u.aR.rotation.set(-1.25 - (pull ? .25 : 0), -.35, 0); me.rotation.x = pull ? .1 + st.ten * .07 : 0; me.rotation.y = Math.PI - .12 + (pull ? -st.fx * .1 : 0); u.head.rotation.y = pull ? 0 : Math.sin(T * .5) * .2; me.position.y = .45 + Math.sin(T * 1.6) * .008; u.lL.rotation.x = pull ? .25 : 0; u.lR.rotation.x = pull ? -.2 : 0;
        const pu = pori.userData, hot = st.mode === 'nibble' || st.mode === 'bite' || pull; pu.tail.rotation.z = Math.sin(T * (hot ? 20 : 5)) * (hot ? .7 : .25); pori.position.y = .45 + (st.mode === 'bite' || st.mode === 'show' ? Math.abs(Math.sin(T * 11)) * .22 : 0); pu.head.rotation.x = hot ? -.12 : Math.sin(T * .8) * .06; pu.head.rotation.y = fish ? clamp((.8 - B.x) * -.12, -.5, .5) : Math.sin(T * .4) * .5;
        bob.visible = !idle && !pull && st.mode !== 'back'; if (st.mode !== 'fly') B.y = by; bob.rotation.z = Math.sin(T * 1.7) * .14; tipO.getWorldPosition(tip); const a = line.geometry.attributes.position, ex = idle || st.mode === 'back' ? tip.x : B.x, ey = idle || st.mode === 'back' ? tip.y - .9 : B.y + (pull ? 0 : .3), ez = idle || st.mode === 'back' ? tip.z : B.z, sag = pull ? .05 : .8; for (let i = 0; i < 14; i++) { const k = i / 13; a.setXYZ(i, lerp(tip.x, ex, k), lerp(tip.y, ey, k) - Math.sin(k * 3.14) * sag, lerp(tip.z, ez, k)); } a.needsUpdate = true; line.material.color.set(pull && st.surge ? 0xff6a4a : 0xf4ead2);
        for (const r of rings) { r.userData.t += dt; const k = r.userData.t; r.scale.setScalar(Math.max(.01, (.2 + k * 1.3) * (r.userData.s || 1))); r.material.opacity = Math.max(0, .7 - k * .75); }
        camK += ((pull ? 1 : st.mode === 'show' ? 1.25 : 0) - camK) * Math.min(1, real * 2.6); Stage.aim(0, 0, 1, -9, 10, 5); cam.fov = 47 - camK * 5; cam.position.set((pull ? st.fx * .12 : 0) * camK, 6.3 - camK * .5, 14.4 - camK * 1.1); cam.lookAt((pull ? st.fx * .25 : 0) * camK, .65 + camK * .5, -1.4);
      },
    };
  },
};
