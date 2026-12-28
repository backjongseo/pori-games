// 2. 포리의 산책길: 구간마다 놀이가 달라지는 산책 모험.
//    골목 → 시장 지붕 위 → 징검다리 → 풍선 비행 → 굴러오는 감자 → 간식 도둑 까치 → 더 빨라진 다음 바퀴
const STROLL = [
  { name: '골목길 산책', kind: 'alley', mood: 'day', v: 6, sec: 20 }, { name: '시장 지붕 위로', kind: 'market', mood: 'dawn', v: 6.6, sec: 22 }, { name: '징검다리 건너기', kind: 'water', mood: 'day', v: 5.5, sec: 22 },
  { name: '풍선 타고 두둥실', kind: 'air', mood: 'day', v: 6, sec: 17 }, { name: '감자가 굴러와요!', kind: 'hill', mood: 'dusk', v: 8.4, sec: 18 }, { name: '간식 도둑 까치', kind: 'farm', mood: 'dusk', v: 6.4, sec: 0 },
];
const GameWalk = {
  id: 'walk', name: '포리의 산책길', place: '구간마다 새로운 산책 모험', hand: true, goals: [6000, 18000, 36000],
  how: '참지 말고 쉬하며 달려요',
  steps: ['[점프]를 누르세요. 공중에서 한 번 더 누르면 빙글 돌며 또 뜁니다. 상자와 새는 밟을 수 있어요.', '쉬 게이지가 차면 점점 느려져요. 나무 앞에서 바로 위의 [쉬하기]를 누르면 쌩 하고 빨라집니다.', '간식을 많이 먹으면 응가 타임! 오른쪽 버튼을 [연달아] 누르면 슈퍼 포리로 변신해요.'],
  pads: [{ id: 'pee', label: '쉬하기', icon: 'pee', key: 'ArrowLeft' }, { id: 'jump', label: '점프', icon: 'up', key: 'ArrowRight', sun: 1 }],
  demo: {
    caps: { jump: '장애물이 오면 [점프]', dbl: '공중에서 한 번 더 누르면 [두 번 점프]', slow: '쉬 게이지가 차면 [점점 느려져요]', pee: '나무 앞에서 [쉬하기]!', fast: '시원해지면 다시 [쌩쌩 달려요]' },
    setup(g) { g.state.pee = .55; },
    bot(g, s, i, d) {
      if (s.mode === 'poo') { if (i % 6 === 0) d.tap(0); return; } if (s.mode !== 'run') return;
      if (s.fast > 0 && s.fast < 3.4) d.cap('fast'); if (s.x > 6) d.cap('slow'); if (d.seen('slow') && g.near()) d.tap(0, 'pee');
      const o = g.obs.filter(o => o.bad && !o.fly && o.x > s.x - .2).sort((a, b) => a.x - b.x)[0]; if (o && s.coy > 0 && s.y < .5 && o.x - s.x < (s.v + (o.run || 0)) * .3 + .5) d.tap(1, 'jump'); else if (d.seen('jump') && !d.seen('dbl') && s.y > 1.2 && s.vy < 2 && s.jumps === 1) d.tap(1, 'dbl');
    },
  },
  create(x) {
    const { scene, rng, hud } = x, cam = Stage.camera, CL = 2, TL = 8;
    const st = { x: 0, y: 0, vy: 0, v: 5, hearts: 3, belly: 0, score: 0, combo: 0, chain: 0, mode: 'run', w: 0, safe: 0, mag: 0, sup: 0, pee: 0, fast: 0, jumps: 0, t: 0, over: 0, poo: 0, stage: 0, lap: 0, ph: 0, eaten: 0, bub: 0, gap: 9, sq: 1, sv: 0, coy: 0, buf: 0 };
    Stage.focus = .5; Stage.blur = .28; Stage.sunAt(1, .5, -.8); cam.fov = 47; scene.fog.near = 34; scene.fog.far = 80; hud.hearts(3); hud.label('쉬 마려움'); const snackP = SNACK_IDS.map(k => Models.snack(k, 1.2)); let sn = 0;
    const ridges = [Stage.ridge({ z: -84, y: -6, h: 11, k: .4, seed: 5, peak: [6, 11, 12] }), Stage.ridge({ z: -66, y: -6, h: 7, k: .8, seed: 2 })], pick = a => a[Math.floor(rng() * a.length)];

    // ── 배경 조각 ──
    const R = makeRng(21), GC = { alley: '#79c95c', market: '#ffdca0', hill: '#98cf52', farm: '#83c654' };
    const tile = (z, v) => {
      const t = new Toy(), kids = [], put = (m, X, Zz, r = 0, k = 1, y = 0) => { m.position.set(X, y, Zz); m.rotation.y = r; m.scale.multiplyScalar(k); kids.push(m); }, tr = (c, k, s, X, Zz) => put(Models.tree(c, s, k), X, Zz);
      if (GC[z]) t.box(TL, .56, 16, .04, GC[z], 0, -.26, -9.6).box(TL, .56, 9, .04, GC[z], 0, -.26, 6.1).box(TL, .62, .22, .04, '#ffffff', 0, -.22, -1.6).box(TL, .62, .22, .04, '#ffffff', 0, -.22, 1.6);
      const flowers = (n, z0, d) => { for (let k = 0; k < n; k++) { const X = R() * TL - 4, Z = z0 + R() * d; t.cyl(.03, .03, .3, '#3f9e3c', X, .12, Z, 0, 0, 0, 5).ball(.12, ['#ff5a7a', '#ffffff', '#ffd21f', '#b98aff'][k % 4], X, .32, Z); } };
      if (z === 'alley') { put(Places.apt(5 + v, 4, v ? '#ffd9c2' : '#d6f0ff', v), -1.6, -8); t.box(TL, .9, .24, .04, '#ff8f5e', 0, .45, -3.4).box(TL, .14, .36, .04, '#ffffff', 0, .95, -3.4); tr('#4fb83c', 0, 1, 2.6, -5); for (let i = 0; i < 3; i++) t.box(.5, .35, .4, .04, '#c2643c', -2.6 + i * .7 + v * 3, .18, -2.7).ball(.26, ['#ff5a7a', '#ffd21f', '#4fb83c'][i], -2.6 + i * .7 + v * 3, .5, -2.7); flowers(9, 2.4, 3.4); }
      if (z === 'market') { put(Places.shops(v * 2), 0, -4.4); put(Places.apt(4, 5, '#fff1c4', v), 0, -9); if (v) put(Places.gate(), 0, -2.6, 0, .8); t.box(.8, .5, .7, .05, '#c98a4c', 1 - v * 3, .25, 3.2).ball(.36, '#ff5a4a', 1 - v * 3, .62, 3.2); }
      if (z === 'water') { for (let i = 0; i < 2; i++) { const X = i * 4 - 2.4, Z = -4.5 - (i + v) % 2 * 3; t.cyl(1.2, 1.4, .3, '#7fce5a', X, -1, Z, 0, 0, 0, 12).ball(.3, '#ff8ac8', X + .4, -.65, Z, 1, .7, 1); for (let k = 0; k < 4; k++) t.cone(.08, 1.2, '#3f9e3c', X - .5 + k * .25, -.3, Z, 0, 0, k * .1 - .15, 5); } t.cyl(.9, 1, .2, '#7fce5a', 1 - v * 2, -1.02, 4 + v, 0, 0, 0, 12); if (v) put(Places.duck(), -1, -10, 1.2, 1.2, -1.1); }
      if (z === 'air') { for (let i = 0; i < 2; i++) { const X = i * 4 - 2, Z = -7 - (i + v) % 2 * 4, Y = [-2, 3, 6, .5][i + v * 2]; for (let k = 0; k < 4; k++) t.ball(1.1 - Math.abs(k - 1.5) * .28, '#ffffff', X + k * .95 - 1.4, Y, Z, 1.1, .75, 1); } put(Places.apt(5, 4, v ? '#ffd9c2' : '#d6f0ff', v), 0, -14, .3, 1, -11); t.box(TL, .5, 30, .04, '#79c95c', 0, -11.3, -14); }
      if (z === 'hill') { put(Places.field(v ? 2 : 1), 0, -3); tr('#2f9e4f', 1, 1.6, v ? -2 : 2, -8.5); tr('#ff9ec4', 0, 1.3, v ? 2 : -2, -7); flowers(12, 2.2, 4); }
      if (z === 'farm') { put(Places.field(v ? 0 : 1), 0, -3); if (v) put(Places.hill(), 0, -11, 0, 1.05); else tr('#4fb83c', 0, 1.6, 0, -8); flowers(12, 2.2, 4); }
      return group(t.mesh(), ...kids);
    };
    const kinds = [...new Set(STROLL.map(s => s.kind))], protos = Object.fromEntries(kinds.map(k => [k, [tile(k, 0), tile(k, 1)]])), tiles = []; let tn = 0;
    const lay = () => { const X = tn * TL - 16, m = protos[segAt(X).D.kind][tn % 2].clone(); m.position.x = X; scene.add(m); tiles.push(m); tn++; };
    const river = new T3.Mesh(new T3.PlaneGeometry(220, 160), new T3.MeshStandardMaterial({ roughness: .3 })); Made.push(river.geometry); river.rotation.x = -Math.PI / 2; river.position.y = -1.1; river.receiveShadow = true; scene.add(river);
    const sights = [Places.huts(), Places.maiden(), Places.fishStatue(), Places.skywalk()].map(m => { m.visible = false; scene.add(m); return m; }), SG = [[.18, -11, 1.5], [.5, -13, 1.6], [.74, -10, 1.4], [.98, -14, 1.5]];
    const N = 34, slab = new T3.InstancedMesh(roundBox(CL - .03, .62, 3, .08), new T3.MeshStandardMaterial({ roughness: .7 }), N); slab.receiveShadow = true; slab.frustumCulled = false; scene.add(slab); const holes = new Set(), O3 = new T3.Object3D(), PAL = Object.fromEntries(Object.entries({ alley: ['#ffe7b8', '#ffd894'], market: ['#ffc27a', '#ffb05c'], water: ['#f2f4f6', '#d9e2ea'], air: ['#ffffff', '#ffffff'], hill: ['#e8a860', '#dd9a50'], farm: ['#f0b870', '#e6aa60'] }).map(([k, v]) => [k, v.map(lin)]));

    const pori = Models.fori(); scene.add(pori); pori.rotation.order = 'YXZ'; pori.rotation.y = Math.PI / 2;
    const hearts = [0, 1, 2].map(() => { const m = Models.heart(); m.visible = false; m.userData.t = 9; scene.add(m); return m; }); // 두 번 점프할 때 퐁퐁 나오는 하트
    const balloon = new Toy().ball(.62, '#ff4b5e', 0, 2.7, 0, 1, 1.15, 1).ball(.55, '#ffd21f', -.65, 2.4, .2, 1, 1.15, 1).ball(.55, '#29b6ff', .6, 2.35, .2, 1, 1.15, 1).cyl(.02, .02, 1.1, '#17224d', 0, 1.6, 0, 0, 0, 0, 5).cyl(.02, .02, 1.1, '#17224d', -.3, 1.5, .1, 0, 0, .5, 5).cyl(.02, .02, 1.1, '#17224d', .3, 1.5, .1, 0, 0, -.5, 5).mesh(); balloon.visible = false; scene.add(balloon);
    const potato = (() => { const t = new Toy().ball(1.9, '#d99a4e', 0, 0, 0, 1.12, .95, 1); for (let i = 0; i < 14; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + .5) / 14); t.ball(.2, '#a86f2e', Math.sin(b) * Math.cos(a) * 2, Math.cos(b) * 1.72, Math.sin(b) * Math.sin(a) * 1.82, 1, .6, 1); } t.ball(.34, '#ffffff', 1.75, .55, .55, .6, 1.1, 1).ball(.34, '#ffffff', 1.75, .55, -.55, .6, 1.1, 1).ball(.17, '#17224d', 1.98, .5, .52, .6, 1.1, 1).ball(.17, '#17224d', 1.98, .5, -.52, .6, 1.1, 1).box(.1, .14, .6, .04, '#6b3d17', 1.98, 1, .58, .35).box(.1, .14, .6, .04, '#6b3d17', 1.98, 1, -.58, -.35).box(.12, .3, .9, .06, '#6b2a17', 2, -.25, 0); return t.mesh(); })(); potato.visible = false; scene.add(potato);
    const bossM = (() => { const t = new Toy().ball(.95, '#1d2a5c', 0, 0, 0, 1.25, .95, .95).ball(.75, '#ffffff', -.15, -.3, 0, 1.1, .85, .95).ball(.66, '#1d2a5c', -.95, .55, 0).cone(.24, .75, '#ffb02e', -1.8, .5, 0, 0, 0, 1.57, 8).box(1.7, .12, .5, .05, '#29b6ff', 1.6, .15, 0, 0, 0, .15).ball(.24, '#ffffff', -1.35, .75, .32, .6, 1.1, 1).ball(.24, '#ffffff', -1.35, .75, -.32, .6, 1.1, 1).ball(.12, '#17224d', -1.5, .72, .32, .6, 1, 1).ball(.12, '#17224d', -1.5, .72, -.32, .6, 1, 1).box(.1, .12, .45, .04, '#17224d', -1.45, 1.02, .32, .4).box(.1, .12, .45, .04, '#17224d', -1.45, 1.02, -.32, -.4).ball(.5, '#c98a4c', .1, -1.15, 0, 1, 1.05, 1).cyl(.12, .2, .3, '#a86f2e', .1, -.65, 0); return t.mesh(); })(), wingsB = [-1, 1].map(s => { const m = new Toy().box(1, .12, 1.6, .06, '#24366e', 0, 0, s * .8).box(.8, .1, .7, .05, '#ffffff', 0, -.02, s * 1.5).mesh(); m.position.set(0, .2, s * .6); bossM.add(m); return m; }); bossM.visible = false; scene.add(bossM);

    // ── 길 위의 것들 [모형, 반폭, 높이] ──
    const eye = (t, X, y, z, r) => t.ball(r, '#ffffff', X, y, z, .6, 1.1, 1).ball(r * .5, '#17224d', X - r * .5, y - .02, z, .6, 1.1, 1);
    const P = {
      box: [new Toy().box(.95, .9, 1, .08, '#ffa64a', 0, .45, 0).box(1, .16, 1.04, .04, '#ffe0a0', 0, .5, 0).box(.16, .94, 1.04, .04, '#ffe0a0', 0, .45, 0).mesh(), .48, .9], cone: [new Toy().box(.7, .1, .7, .03, '#ff5a2e', 0, .05, 0).cone(.3, .85, '#ff5a2e', 0, .5, 0, 0, 0, 0, 12).cyl(.15, .21, .17, '#ffffff', 0, .46, 0).mesh(), .3, .75],
      wall: [new Toy().box(.6, .62, 1.9, .08, '#ff7a5e', 0, .32, 0).box(.6, .62, 1.9, .08, '#ffb02e', 0, .96, 0).box(.7, .16, 2, .05, '#ffffff', 0, 1.34, 0).mesh(), .34, 1.4], jar: [new Toy().ball(.44, '#b5562e', 0, .46, 0, 1, 1.05, 1).cyl(.28, .32, .1, '#8a3d1f', 0, .92, 0).cyl(.33, .33, .07, '#d97a4a', 0, 1, 0).mesh(), .36, .9],
      cat: [eye(eye(new Toy().ball(.36, '#ff9f3d', 0, .4, 0, 1.4, .95, .9).ball(.3, '#ff9f3d', -.46, .74, 0).cone(.1, .22, '#ff7a1f', -.46, 1.05, .15).cone(.1, .22, '#ff7a1f', -.46, 1.05, -.15).cyl(.06, .06, .7, '#ff7a1f', .55, .8, 0, 0, 0, -.4, 8), -.7, .8, .12, .1), -.7, .8, -.12, .1).mesh(), .45, .85],
      moto: [new Toy().cyl(.3, .3, .16, '#23283a', -.6, .3, 0, 1.57).cyl(.3, .3, .16, '#23283a', .6, .3, 0, 1.57).box(1.1, .26, .36, .08, '#ff3d32', 0, .55, 0).box(.6, .55, .55, .07, '#ffffff', .55, 1, 0).box(.3, .55, .36, .08, '#29b6ff', -.05, 1, 0).ball(.23, '#ffd21f', -.1, 1.48, 0).box(.08, .55, .1, .02, '#5c6478', -.55, .75, 0, 0, 0, .3).mesh(), .6, 1.4],
      crow: [eye(eye(new Toy().ball(.34, '#3a4a8f', 0, 0, 0, 1.4, .9, .9).ball(.25, '#3a4a8f', -.42, .22, 0).cone(.09, .3, '#ffb02e', -.78, .2, 0, 0, 0, 1.57).ball(.36, '#5a6cc0', .05, .1, .4, .7, .15, 1.3).ball(.36, '#5a6cc0', .05, .1, -.4, .7, .15, 1.3), -.6, .32, .12, .1), -.6, .32, -.12, .1).mesh(), .45, .4],
      storm: [(() => { const t = new Toy(); for (let i = 0; i < 5; i++) t.ball(.6 - Math.abs(i - 2) * .12, '#6b7596', i * .42 - .84, 0, 0, 1, .85, 1); return eye(eye(t.cone(.16, .8, '#ffe03d', 0, -.75, .1, Math.PI, 0, 0, 4), -.55, .1, .35, .13), -.2, .1, .5, .13).mesh(); })(), .85, .6],
      frog: [new Toy().ball(.42, '#4fcf4a', 0, .38, 0, 1.1, .85, 1).ball(.17, '#4fcf4a', -.2, .78, .2).ball(.17, '#4fcf4a', -.2, .78, -.2).ball(.1, '#ffffff', -.3, .82, .2).ball(.1, '#ffffff', -.3, .82, -.2).ball(.05, '#17224d', -.38, .83, .2).ball(.05, '#17224d', -.38, .83, -.2).mesh(), .42, .8],
      burr: [(() => { const t = new Toy().ball(.42, '#8a5a2c', 0, 0, 0); for (let i = 0; i < 16; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + .5) / 16); t.ball(.1, '#c98a3c', Math.sin(b) * Math.cos(a) * .5, Math.cos(b) * .5, Math.sin(b) * Math.sin(a) * .5); } return t.mesh(); })(), .42, .85],
      log: [new Toy().cyl(.45, .45, 2.6, '#a86f2e', 0, .45, 0, 1.571, 0, 0, 14).cyl(.3, .3, 2.64, '#ffd894', 0, .45, 0, 1.571, 0, 0, 14).mesh(), .42, .85],
      mat: [new Toy().cyl(.95, .95, .3, '#ff4b5e', 0, .2, 0, 0, 0, 0, 20).cyl(.78, .78, .36, '#ffffff', 0, .22, 0, 0, 0, 0, 20).cyl(.4, .4, .4, '#ff4b5e', 0, .22, 0, 0, 0, 0, 20).mesh(), .85, 0],
      star: [Models.star(1.4)], heart: [Models.heart()], magnet: [Models.magnet()], van: [Models.car('truck', '#ff3d32')],
      mark: [new Toy().cyl(.22, .3, 1.5, '#a8683a', 0, .75, -2.2).ball(.95, '#3fae3c', 0, 2.2, -2.2).ball(.55, '#6fd04f', .55, 1.9, -2).tor(1.05, .12, '#ffd21f', 0, .06, 0, 1.571).mesh()], flag: [new Toy().cyl(.05, .05, 1.4, '#ffffff', 0, .7, -1.2, 0, 0, 0, 8).box(.8, .5, .05, .02, '#ffd21f', .4, 1.12, -1.2).ball(.12, '#ff4b5e', .4, 1.12, -1.15).mesh()],
      gate: [(() => { const t = new Toy(); for (const Z of [-1.9, 1.9]) t.box(.3, 3.8, .3, .08, '#ffffff', 0, 1.9, Z).ball(.26, '#ffd21f', 0, 4, Z); for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) t.box(.2, .42, .5, .02, (i + j) % 2 ? '#17224d' : '#ffffff', 0, 3.2 + j * .42, i * .5 - 1.75); return t.mesh(); })()],
    };
    const BAD = { box: 1, cone: 0, wall: 1, jar: 1, cat: 1, moto: 1, crow: 1, storm: 0, frog: 1, burr: 0, log: 1 }, FOOD = ['bone', 'star', 'heart', 'magnet'], obs = [], plats = [];
    const put = (k, X, y = 0, o = {}) => { const sk = k === 'bone' ? sn++ % 4 : 0, m = (k === 'bone' ? snackP[sk] : P[k][0]).clone(); m.position.set(X, y, 0); scene.add(m); const e = { k, x: X, y, m, sk, bad: k in BAD, ...o }; obs.push(e); return e; };
    const arc = (X, h, w, n = 5, y = .6) => { for (let i = 0; i < n; i++) { const q = n > 1 ? i / (n - 1) * 2 - 1 : 0; put('bone', X + q * w, y + h * (1 - q * q)); } }, row = (X, n, y = .6) => { for (let i = 0; i < n; i++) put('bone', X + i * .9, y); };
    const platG = (w, kind) => { const t = new Toy(); if (kind === 'duck') { const m = Places.duck(); m.rotation.y = Math.PI / 2; m.scale.set(1.15, 1, 1.35); return group(m); } if (kind === 'stone') return t.cyl(w / 2, w / 2 + .15, 1.4, '#e3e8ea', 0, -.7, 0, 0, 0, 0, 16).cyl(w / 2 - .08, w / 2 - .08, .1, '#9be36a', 0, .02, 0, 0, 0, 0, 16).mesh(); for (let i = 0; i < w; i++) t.box(1, .22, 2.6, .06, i % 2 ? '#ffffff' : '#ff4b5e', i - w / 2 + .5, -.11, 0).ball(.18, i % 2 ? '#ffffff' : '#ff4b5e', i - w / 2 + .5, -.25, 1.3, 2.4, 1, .6); t.cyl(.07, .07, 2.6, '#8a5a2c', -w / 2 + .3, -1.4, -1.1, 0, 0, 0, 7).cyl(.07, .07, 2.6, '#8a5a2c', w / 2 - .3, -1.4, -1.1, 0, 0, 0, 7); return t.mesh(); };
    const plat = (X, w, y, kind = 'awn', o = {}) => { const m = platG(w, kind); m.position.set(X + w / 2, y, 0); scene.add(m); plats.push({ a: X, b: X + w, y, y0: y, m, kind, ph: X, ...o }); };

    // ── 구간 만들기 ──
    const segs = [], segAt = d => { let r = segs[0]; for (const s of segs) if (d >= s.a) r = s; return r; };
    const item = X => { const r = rng(); if (r < .3) put('magnet', X, 1.2); else if (r < .55) put('heart', X, 1.2); };
    const gens = [
      (a, L, hd) => { let p = a + (a ? 9 : 11), n = 0; row(a + 4, 5); while (p < a + L - 9) { const k = n < 6 ? n : Math.floor(rng() * 7); n++;
        if (k === 0) { put('box', p); arc(p, 1.7, 2); p += 6; } if (k === 1) { for (let i = 0; i < 3; i++) { put('box', p + i * 3.6); arc(p + 1.8 + i * 3.6, 1.2, 1, 3, 1.4); } p += 13; } if (k === 2) { put('mark', p + 2); row(p - 2, 3); p += 7; } if (k === 3) { put('cat', p + 5, 0, { run: 1.6 }); row(p, 5); p += 8; } if (k === 4) { put('moto', p + 14, 0, { run: 4.5 }); row(p, 4); p += 11; } if (k === 5) { put('mat', p); arc(p + 4, 3.4, 3.4, 8, 1.2); put('star', p + 4, 5); put('jar', p + 3); put('jar', p + 4.1); put('jar', p + 5.2); p += 11; } if (k === 6) { put('jar', p); put('box', p + 1); arc(p + .5, 2, 2.2); p += 7; }
        item(p - 1); p += hd ? 0 : 1; } },
      (a, L, hd) => { let p = a + 8, n = 0; while (p < a + L - 13) { const k = n < 4 ? n : Math.floor(rng() * 4); n++;
        if (k === 0) { put('mat', p); arc(p + 2, 1.4, 1.6, 4, 2); plat(p + 3, 8, 2.5); row(p + 3.6, 8, 3.1); put('star', p + 8, 4.6); for (let i = 0; i < 3; i++) put(i % 2 ? 'cone' : 'box', p + 4 + i * 3.2); p += 15; }
        if (k === 1) { put('mat', p); plat(p + 3, 5, 2.4); row(p + 3.6, 4, 3); plat(p + 10, 5, 3.7); row(p + 10.5, 5, 4.3); plat(p + 17, 6, 2.6); row(p + 17.5, 5, 3.2); put('crow', p + 20, 3.2, { run: .8 }); put('cat', p + 9, 0, { run: 1 }); put('jar', p + 13); put('wall', p + 18); p += 25; }
        if (k === 2) { put('van', p, 0, { end: p + 24 }); for (let i = 0; i < 24; i++) put(i % 8 === 7 ? 'star' : 'bone', p + 3 + i * .95, .6 + Math.max(0, Math.sin(i * .5)) * 1.8); p += 27; }
        if (k === 3) { put('moto', p + 16, 0, { run: 4.5 }); put('box', p + 2); put('mark', p + 6); p += 13; }
        item(p - 1); } },
      (a, L, hd) => { const A = Math.floor((a + 5) / CL), E = Math.floor((a + L - 5) / CL); for (let i = A; i < E; i++) holes.add(i); let p = A * CL, n = 0; const e = E * CL; while (p < e - 7) { const k = n < 5 ? n : Math.floor(rng() * 6), g = 1.1 + rng() * .4 + hd * .4; n++;
        if (k === 0) for (let i = 0; i < 4 && p < e - 4; i++) { p += g; plat(p, 4, .1, 'stone'); arc(p - g / 2, .7, .5, 2, 1.7); p += 4; }
        if (k === 1) for (let i = 0; i < 3 && p < e - 5; i++) { p += g; plat(p, 4.2, .9, 'duck', { bob: .35 }); row(p + 1, 3, 1.7); p += 4.2; }
        if (k === 2) { p += g; plat(p, 5, .1, 'stone'); put('frog', p + 3.4, 0, { hop: 1 }); p += 5; }
        if (k === 3) { p += g; plat(p, 2.4, .1, 'stone'); put('mat', p + 1.2, .1); arc(p + 5, 3.2, 3.2, 8, 1.4); p += 8.6; plat(p, 3.2, .1, 'stone'); p += 3.2; }
        if (k === 4) for (let i = 0; i < 3 && p < e - 4; i++) { p += g; plat(p, 3.8, .1 + (i % 2) * .5, 'stone', { sink: 1 }); arc(p + 1.8, .4, .5, 2, 1.2 + i % 2 * .5); p += 3.8; }
        if (k === 5) { p += g; plat(p, 4.2, .9, 'duck', { bob: .5 }); put('star', p + 2.1, 3.6); p += 4.2; }
      } while (p < e - 1.5) { p += 1.7; plat(p, 2.4, .1, 'stone'); p += 2.4; } },
      (a, L, hd) => { const A = Math.floor((a + 3) / CL), E = Math.floor((a + L) / CL); for (let i = A; i < E; i++) holes.add(i); let p = a + 9, n = 0, y = 3; while (p < a + L - 7) { const ny = 1.2 + rng() * 4; for (let i = 0; i < 6; i++) put('bone', p + i * 1.05, lerp(y, ny, i / 5) + Math.sin(i) * .3); y = ny; if (n % 2) put('crow', p + 9, y > 3 ? y - 2.2 : y + 2.2, { run: 1.6 + hd }); else if (n) put('storm', p + 5, y > 3 ? .9 : 5.7); if (n % 3 === 2) put('star', p + 3, y > 3 ? 1.6 : 5.4); p += 7.4; n++; } },
      (a, L, hd) => { let p = a + 13, n = 0; row(a + 5, 6); while (p < a + L - 20) { const k = n < 5 ? n : Math.floor(rng() * 5); n++;
        if (k === 0) { put('log', p, 0, { roll: 1 }); arc(p, 1.7, 2.4); p += 9; } if (k === 1) { put('wall', p); arc(p, 2.5, 2.6); p += 10; } if (k === 2) { put('box', p); put('box', p + 4.6); put('box', p + 9.2); arc(p + 2.3, 1, 1, 3, 1.8); arc(p + 6.9, 1, 1, 3, 1.8); p += 17; } if (k === 3) { put('mat', p); arc(p + 5, 3.4, 4.2, 9, 1.2); put('star', p + 5, 5.2); put('wall', p + 4); put('wall', p + 6); p += 13; } if (k === 4) { put('cone', p); put('cone', p + .8); put('cat', p + 9, 0, { run: 1 }); row(p + 3, 4); p += 12; }
        p += hd ? 0 : 1; } const q = Math.floor((a + L - 9) / CL); for (let i = 0; i < 4; i++) holes.add(q + i); put('mat', q * CL - 1.5); arc(q * CL + 4, 3, 4, 8, 1.6); },
      () => {},
    ];
    const extend = () => { const n = segs.length, D = STROLL[n % 6], lap = Math.floor(n / 6), a = n ? segs[n - 1].b : 0, v = D.v + lap * 1.1, L = n % 6 === 5 ? 1e6 : Math.ceil(v * D.sec / TL) * TL, g = { n, a, b: a + L, D, lap, v }; segs.push(g); if (n) put('gate', a); gens[n % 6](a, L, lap);
      if (['alley', 'market', 'hill'].includes(D.kind)) for (let p = a + 18, gap = v * 6; p < a + L - 10; p += gap) if (!obs.some(o => o.k === 'mark' && Math.abs(o.x - p) < gap * .6)) put('mark', p); };
    extend(); for (let i = 0; i < 9; i++) lay();

    const mess = new Toy().ball(.3, '#a8602c', 0, .2, 0, 1.4, .7, 1.4).ball(.22, '#b86c34', 0, .42, 0, 1.3, .75, 1.3).ball(.14, '#c97a3e', 0, .62, 0, 1, .9, 1).ball(.06, '#fff', -.12, .42, .25).ball(.06, '#fff', .12, .42, .25).ball(.03, '#17224d', -.12, .42, .3).ball(.03, '#17224d', .12, .42, .3).mesh(); mess.visible = false; scene.add(mess);
    let B = null; const last = {};
    const add = (n, t, c, y) => { st.score += Math.round(n); hud.score(st.score); if (t) hud.pop(t, st.x, y ?? st.y + 2.3, 0, c); };
    const hurt = msg => { if (st.safe > 0 || st.sup > 0 || st.over) return false; st.combo = st.chain = 0; hud.combo(0); st.safe = 1.8; Stage.stop = .1; Stage.shake(1); Sound.play('smash'); Sound.play('bad'); Sound.buzz(140);
      if (segAt(st.x).D.kind === 'hill' && st.gap > 4.4) { st.gap -= 2.4; st.v *= .7; hud.say('감자가 가까워요!', 'bad'); return true; }
      if (!x.shield()) st.hearts--; hud.hearts(st.hearts); st.v *= .45; if (st.hearts <= 0) { st.over = .01; st.vy = 9; hud.say('산책 끝!', 'bad'); } else hud.say(msg, 'bad'); return true; };
    const near = () => obs.find(o => o.k === 'mark' && !o.done && o.x - st.x > -1.8 && o.x - st.x < st.v * 1.1 + 1);
    const pee = m => { m.done = 1; st.want = null; put('flag', m.x, 0); const full = st.pee, n = 100 + Math.round(full * 10) * 40; add(n, `시원하다! +${n}`, 'top'); Sound.play('good'); Sound.play('splash'); for (let i = 0; i < 3; i++) Stage.burst(st.x - .4, .7, -.5 - i * .5, 9, ['#ffe15a', '#fff3a6'], 3); st.leg = .7; st.pee = 0; if (full > .15) { st.fast = 2.5 + full * 2; Sound.play('boost'); if (full > .5) hud.say('시원하다! 쌩쌩!', 'good'); } st.full = 0; };
    const jump = (v, snd = 'hop') => { st.vy = v; st.sq = 1.32; st.buf = 0; Sound.play(snd); };
    const twirl = () => { st.tw = 1; Stage.burst(st.x, st.y + .4, .2, 10, ['#ff8ac8', '#ffe03d', '#ffffff'], 3); hearts.forEach((m, i) => { m.userData.t = -i * .05; m.position.set(st.x + (i - 1) * .8, st.y + 1.5 + (i % 2) * .5, .5); }); };
    const stomp = (o, top) => { st.chain++; const n = 100 * Math.min(8, st.chain); add(n, st.chain > 1 ? `${st.chain}연속! +${n}` : `밟기 +${n}`, st.chain > 2 ? 'top' : ''); st.vy = 9.4; st.jumps = 1; st.sq = .6; Stage.stop = .045; Sound.play('stomp', st.chain); Sound.buzz(25); Stage.burst(o.x, top, 0, o.k === 'box' || o.k === 'jar' ? 14 : 8, o.k === 'box' ? ['#ffa64a', '#ffe0a0', '#ffffff'] : ['#ffffff', '#ffe03d'], 4.5); };
    const ground = () => { // 발밑의 높이. 없으면 null
      let g = null; const c = [-.25, .3].some(q => !holes.has(Math.floor((st.x + q) / CL))); if (c && segAt(st.x).D.kind !== 'air') g = 0; let on = null; for (const p of plats) if (st.x > p.a - .3 && st.x < p.b + .3 && st.y >= p.y - .35 && (g === null || p.y > g)) { g = p.y; on = p; } return [g, on]; };
    const enter = g => {
      st.stage = g.n; st.lap = g.lap; const k = g.D.kind; Sound.lift(k === 'farm' ? -2 : g.n % 6 + g.lap, 1 + g.lap * .07 + (k === 'hill' ? .14 : 0)); hud.say(g.n % 6 === 0 && g.lap ? `${g.lap + 1}바퀴째! 더 빠르게` : g.D.name, 'good'); hud.level(`${g.n + 1}단계`);
      if (g.n) { add(500 + g.n * 100, `통과 +${500 + g.n * 100}`, 'top'); Sound.play('level'); Stage.burst(st.x + 2, 3, 0, 50, undefined, 8); if (st.hearts < 3) { st.hearts++; hud.hearts(st.hearts); } if (g.n % 6 === 0) { add(3000, '한 바퀴 완주 +3000', 'top', 4.6); Sound.play('finish'); st.fw = 3; } }
      if (k === 'air') { st.vy = 7; Sound.play('boost'); hud.say('톡톡 눌러 날아요!', 'good'); } if (k === 'hill') { st.gap = 9; Sound.play('warn'); }
      if (k === 'farm') { B = { hp: 3, m: 'in', w: 1.8, x: 12, y: 6, t: 0, act: 0, time: 0 }; bossM.visible = true; }
    };
    const bossRun = (dt, g) => {
      B.t += dt; B.time += dt; B.w -= dt; let tx = 6, ty = 4.4 + Math.sin(B.t * 3) * .3, sp = 3;
      if (B.m === 'in' && B.w <= 0) { B.m = 'fly'; B.w = .5; hud.say('내려올 때 밟아요!', 'good'); }
      else if (B.m === 'fly' && B.w <= 0) { B.act++; if (B.act % 3 === 0) { B.m = 'warn'; B.w = .75; Sound.play('warn'); hud.say('지금 온다!', 'bad'); } else { put('burr', st.x + B.x, B.y - .6, { run: 1.6 + g.lap, fall: 1 }); if (B.act % 3 === 2) row(st.x + 13, 4); Sound.play('jump'); B.w = 1.25; } }
      else if (B.m === 'warn') { ty = 5 + Math.sin(B.t * 40) * .12; tx = 7; if (B.w <= 0) { B.m = 'dive'; B.w = 1.5; } }
      else if (B.m === 'dive') { ty = .95; tx = -5; sp = 0; B.x -= dt * 7.2; B.y += (ty - B.y) * Math.min(1, dt * 7); if (B.w <= 0 || B.x < -4.5) { B.m = 'fly'; B.w = .9; B.x = 9; B.y = 6; } }
      else if (B.m === 'hit' && B.w <= 0) { B.m = 'fly'; B.w = .6; }
      else if (B.m === 'dead') { sp = 0; B.x += dt * 9; B.y += (B.w * 9 - 5) * dt; bossM.rotation.z -= dt * 11; if (B.w <= 0) { bossM.visible = false; bossM.rotation.z = 0; B = null; g.b = Math.ceil((st.x + 44) / TL) * TL; for (let i = 0; i < 26; i++) put(i % 9 === 8 ? 'star' : 'bone', st.x + 5 + i * .95, .7 + Math.abs(Math.sin(i * .5)) * 2.2); return; } }
      if (B.time > 60 && B.m === 'fly') { B.m = 'dead'; B.w = 1.6; hud.say('까치가 도망갔어요'); }
      if (sp) { B.x += (tx - B.x) * Math.min(1, dt * sp); B.y += (ty - B.y) * Math.min(1, dt * sp); }
      if (B.m === 'dive') { const near = Math.abs(B.x) < 1.35; if (near && st.vy < 1 && st.y > B.y + .1 && st.y < B.y + 1.7) { B.hp--; stomp({ k: 'boss', x: st.x }, B.y + 1); Stage.stop = .14; Stage.shake(1); st.vy = 11; Stage.burst(st.x, B.y, 0, 30, ['#29b6ff', '#ffffff', '#ffe03d'], 7); if (B.hp <= 0) { B.m = 'dead'; B.w = 1.6; add(3000, '간식을 되찾았어요 +3000', 'top', 4.8); hud.say('이겼다!', 'good'); Sound.play('finish'); st.fw = 2.5; } else { B.m = 'hit'; B.w = .8; add(500, '명중! +500', 'top', 4); hud.say(B.hp === 1 ? '한 번만 더!' : '잘했어요!', 'good'); } } else if (near && B.m === 'dive' && Math.abs(st.y + .5 - B.y) < .9 && !B.got) { B.got = 1; hurt('콕! 뛰어서 밟아요'); } if (!near) B.got = 0; }
      bossM.position.set(st.x + B.x, B.y, 0); wingsB.forEach((w, i) => { w.rotation.x = (i ? -1 : 1) * Math.sin(B.t * 18) * .7; }); if (B.m !== 'dead') bossM.rotation.z = B.m === 'dive' ? .35 : 0; hud.meter(B.hp / 3);
    };
    enter(segs[0]); hud.time(0, true);
    return {
      state: st, obs, segs, plats, holes, CL, near, get boss() { return B; }, ground,
      press(id, down) {
        if (!down || st.over) return;
        if (st.mode === 'poo') { st.poo++; Sound.play('step', st.poo); Stage.burst(st.x - .3, .5, 0, 3, ['#b86c34', '#ffd21f'], 3); return; } if (st.mode !== 'run') return;
        if (id === 'jump') { st.buf = .14; return; }
        const m = near(); if (m) st.want = m; else if (st.pee > .3) hud.pop('나무 앞에서!', st.x, st.y + 2.2); st.leg = .3;
      },
      update(dt) {
        st.t += dt; for (const k of ['safe', 'mag', 'leg', 'fast', 'buf']) st[k] = Math.max(0, (st[k] || 0) - dt);
        const g = segAt(st.x), kd = g.D.kind, air = kd === 'air' && st.x > g.a + 1; if (g.n !== st.stage) enter(g); while (segs[segs.length - 1].b < st.x + 45) extend();
        if (st.over) { st.over += dt; if (st.over > 1.4) return x.finish(st.score, `${st.stage + 1}단계까지 가고 간식 ${st.eaten}개를 먹었어요`); }
        if (st.mode === 'run') {
          const wet = kd === 'water' || kd === 'air'; if (!wet && !st.over && !(st.sup > 0) && !(st.fast > 0)) st.pee = Math.min(1, st.pee + dt / 17); let slow = 1 - clamp((st.pee - .3) / .7, 0, 1) * .45; if (wet || kd === 'hill' && st.x > g.b - 34) slow = Math.max(slow, .92);
          if (st.pee >= 1 && !st.full && !wet) { st.full = 1; hud.say('쉬 마려워요! 나무를 찾아요', 'bad'); Sound.play('warn'); } if (st.want && (st.want.x - st.x < 1 || st.want.done)) st.want.done ? st.want = null : pee(st.want); if (st.pee > .8 && !wet && Math.random() < dt * 5) Stage.burst(st.x + .4, st.y + 1.4, .3, 1, ['#8fe8ff'], 2.5);
          const goal = st.over ? 0 : g.v * (st.sup > 0 ? 1.3 : st.fast > 0 ? 1.35 : slow); st.v += (goal - st.v) * Math.min(1, dt * 3); st.x += st.v * dt; st.ph += st.v * dt * 2.6; const [gy, on] = ground();
          if (st.over) { st.vy -= 24 * dt; st.y += st.vy * dt; }
          else if (air) { if (st.buf > 0) { st.vy = 5; st.buf = 0; st.sq = 1.2; Sound.play('hop'); } st.vy = Math.max(-5, st.vy - 11.5 * dt); st.y = clamp(st.y + st.vy * dt, .4, 6.8); if (st.y >= 6.8 || st.y <= .4) st.vy = 0; st.jumps = 1; }
          else if (st.bub > 0) { st.bub -= dt; st.y += (2.6 - st.y) * Math.min(1, dt * 6); st.vy = 0; st.jumps = 1; if (st.bub <= 0 && gy === null) st.bub = .04; }
          else {
            const floor = gy !== null && st.y <= gy + .02 && st.vy <= 0; if (floor) { if (st.vy < -5 || st.jumps) { if (st.vy < -5) { st.sq = .7; Stage.burst(st.x, gy + .1, .2, 4, ['#ffffff'], 2); } st.chain = 0; } st.y = gy; st.vy = 0; st.jumps = 0; st.coy = .15; if (on && on.sink) on.go = 1; } else st.coy = Math.max(0, st.coy - dt);
            if (st.buf > 0 && (st.coy > 0 || st.jumps < 2)) { const first = st.coy > 0; jump(first ? 9 : 8, first ? 'hop' : 'hop2'); st.coy = 0; st.jumps = first ? 1 : 2; first ? Stage.burst(st.x, st.y + .1, .2, 5, ['#ffffff', '#ffe0a0'], 2) : twirl(); }
            if (!floor || st.vy > 0) { const py = st.y; st.vy -= (st.vy < 0 ? 27 : 23) * dt; st.y += st.vy * dt; if (gy !== null && py >= gy - .3 && st.y < gy) st.y = gy; }
            if (st.y < -1.6) { Stage.burst(st.x, -.8, 0, 22, ['#ffffff', '#8fe8ff'], 6); Sound.play('splash'); st.safe = 0; st.sup = 0; if (st.saved !== st.stage) { st.saved = st.stage; st.combo = 0; hud.combo(0); st.safe = 1.8; hud.say('풍덩! 한 번 구해 줄게요', 'bad'); } else hurt('풍덩! 다시 출발'); if (!st.over) st.bub = 1; }
          }
          if (st.sup > 0 && (st.sup -= dt) <= 0) { st.safe = 1.5; hud.fever(false); st.belly = 0; } st.meter = (st.meter || 0) + st.v * dt; if (st.meter > 1) { st.meter -= 1; st.score += 5; hud.score(st.score); }
        } else {
          st.v = 0; st.w -= dt; st.y = Math.max(0, st.y - dt * 6);
          if (st.mode === 'poo') { mess.visible = true; mess.position.set(st.x - .75, 0, .55); mess.scale.setScalar(.4 + Math.min(st.poo, 24) * .07); hud.meter(st.w / 2.8); if (st.w <= 0) { st.mode = 'bag'; st.w = .7; hud.meter(null); const n = 200 + Math.min(st.poo, 30) * 40; add(n, `깨끗하게 치웠어요 +${n}`, 'top'); Sound.play('good'); Stage.burst(mess.position.x, .6, .5, 26); mess.visible = false; hud.pads(null); last.near = null; } }
          else if (st.w <= 0) { st.mode = 'run'; st.sup = 7; hud.say('슈퍼 포리!', 'good'); hud.fever(true); Sound.play('boost'); }
        }
        hud.time(st.pee, true); hud.boost(st.sup > 0 ? st.sup / 7 : st.belly, st.sup > 0, st.sup > 0 ? '슈퍼!' : '배부름'); if (B && !st.over && st.mode === 'run') bossRun(dt, g); else if (!B && st.mode === 'run') hud.meter(null); if (st.fw > 0) { st.fw -= dt; if (Math.random() < dt * 5) Stage.burst(st.x + 2 + Math.random() * 9, 5 + Math.random() * 3, -4 - Math.random() * 5, 26, undefined, 7); }
        // 굴러오는 감자
        potato.visible = kd === 'hill' || st.pf > 0; if (kd === 'hill' && !st.over) { st.gap = clamp(st.gap + dt * (st.fast > 0 ? .9 : st.pee > .6 ? -.35 : .22), Math.min(st.gap, 3.4), 6.4); if (st.gap > 6.4) st.gap = 6.4; const px = st.x - st.gap, inHole = holes.has(Math.floor(px / CL)); if (inHole && px > g.a + 40) { st.pf = (st.pf || 0) + dt; if (st.pf < dt * 1.5) { add(800, '감자 탈출 +800', 'top'); Sound.play('good'); Stage.shake(1); } } potato.position.set(px, 1.8 + Math.abs(Math.sin(st.t * 6)) * .25 - (st.pf ? st.pf * st.pf * 20 : 0), 0); potato.rotation.z -= st.v * dt / 1.9; if (Math.random() < dt * 9) Stage.burst(px - 1, .2, 0, 2, ['#e8a860'], 3); if (st.gap < 2.6) { st.gap = 6.4; } Stage.shake(.12); } else st.pf = 0;
        while (tiles[0].position.x < st.x - 16) { scene.remove(tiles.shift()); lay(); }
        for (let i = plats.length - 1; i >= 0; i--) { const p = plats[i]; if (p.bob) { p.y = p.y0 + Math.sin(st.t * 2 + p.ph) * p.bob; } if (p.go) { p.go += dt; if (p.go > 1.35) p.y -= dt * 2.5; } p.m.position.y = p.kind === 'duck' ? p.y - 1.0 : p.y + (p.go > 1.0 ? Math.sin(st.t * 60) * .03 : 0); if (p.b < st.x - 10) { scene.remove(p.m); plats.splice(i, 1); } }
        const big = st.sup > 0 ? 1.75 : .92;
        for (let i = obs.length - 1; i >= 0; i--) {
          const o = obs[i], m = o.m, gone = () => { scene.remove(m); obs.splice(i, 1); }; if (o.fly) { o.fly += dt; m.position.x += dt * 14; m.position.y += dt * (11 - o.fly * 24); m.rotation.z -= dt * 13; if (o.fly > 1.1) gone(); continue; } if (o.flat) { o.flat += dt; m.scale.y = Math.max(.1, 1 - o.flat * 10); if (o.flat > .25) gone(); continue; }
          if (o.x > st.x + 32) continue; if (o.run && o.x < st.x + 16 && st.mode === 'run') { o.x -= o.run * dt; m.position.x = o.x; m.position.y = o.y + (o.k === 'crow' ? Math.sin(st.t * 9) * .15 : Math.abs(Math.sin(st.t * 11)) * .1); }
          if (o.fall) { o.vy = (o.vy || 0) - 20 * dt; o.y += o.vy * dt; if (o.y < .42) { o.y = .42; o.vy = Math.abs(o.vy) > 3 ? -o.vy * .5 : 0; } m.position.y = o.y; m.rotation.z += dt * 6; } if (o.roll) m.rotation.z = Math.sin(st.t * 3) * .1; if (o.hop) { o.y = Math.abs(Math.sin(st.t * 3 + o.x)) * 1.1; m.position.y = o.y + .1; } if (o.k === 'storm') m.position.y = o.y + Math.sin(st.t * 3 + o.x) * .25;
          const dx = o.x - st.x;
          if (o.k === 'moto' && !o.warn && dx < 14) { o.warn = 1; Sound.play('warn'); hud.say('오토바이가 와요!', 'bad'); }
          if (o.k === 'mat' && !o.done && Math.abs(dx) < .95 && st.y < o.y + .7 && st.vy <= 0 && st.mode === 'run' && !(st.bub > 0)) { o.done = 1; jump(13.4); st.jumps = 1; Sound.play('boost'); add(50, '통통! +50'); m.scale.y = .5; setTimeout(() => { m.scale.y = 1; }, 120); }
          if (o.k === 'van') { if (o.x < o.end && dx < 7.5) { if (!o.warn) { o.warn = 1; hud.say('간식 트럭이다!', 'good'); Sound.play('level'); } o.x = Math.min(o.end, st.x + 7.5); } m.rotation.y = -Math.PI / 2; m.position.set(o.x, Math.abs(Math.sin(st.t * 14)) * .05, -2.9); }
          if (FOOD.includes(o.k)) {
            m.rotation.y = st.t * 3 + o.x; if ((st.mag > 0 || st.sup > 0) && Math.abs(dx) < 5 && st.mode === 'run') { o.x += (st.x - o.x) * dt * 10; o.y += (st.y + .7 - o.y) * dt * 10; } m.position.set(o.x, o.y, 0);
            if (Math.abs(dx) < .75 * (st.sup > 0 ? 1.6 : 1) && Math.abs(o.y - st.y - .65 * big / .92) < 1) {
              gone(); st.combo++; hud.combo(st.combo); if (o.k === 'bone') { st.eaten++; add(10 + Math.min(st.combo, 50)); if (st.eaten % 5 === 0) { x.snack(1, SNACK_IDS[o.sk]); hud.pop(SNACKS[SNACK_IDS[o.sk]] + '!', st.x, st.y + 1.9); } if (!(st.sup > 0)) st.belly = Math.min(1, st.belly + 1 / 32); Sound.play('step', st.combo); Stage.burst(o.x, o.y, .3, 3, ['#ffffff', '#ffe15a'], 2.4); }
              if (o.k === 'star') { add(200, '+200', 'top'); Sound.play('star'); Stage.burst(o.x, o.y, .3, 14); } if (o.k === 'magnet') { st.mag = 9; hud.say('간식 자석!', 'good'); Sound.play('level'); } if (o.k === 'heart') { if (st.hearts < 3) st.hearts++; else add(200, '+200'); hud.hearts(st.hearts); Sound.play('good'); } continue;
            }
          }
          if (o.bad && !st.over && st.mode === 'run' && !(st.bub > 0)) {
            const p = P[o.k], near = Math.abs(dx) < p[1] + .34, top = o.y + (o.k === 'crow' || o.k === 'storm' || o.k === 'burr' ? p[2] / 2 : p[2]), bot = o.k === 'crow' || o.k === 'storm' ? o.y - .5 : -1;
            if (near && st.sup > 0 && st.y < top + .6 && st.y + 1.5 > bot) { o.fly = .01; add(100, '+100'); Sound.play('smash'); Stage.burst(o.x, .8, .2, 14); Stage.shake(.5); }
            else if (near && BAD[o.k] && !air && st.vy < 0 && st.y > top - .62 && st.y < top + .35) { stomp(o, top); if (o.k === 'wall') { o.done = 1; o.bad = false; } else if (o.k === 'box' || o.k === 'jar') { gone(); if (rng() < .2) x.snack(1); } else o.flat = .01; continue; }
            else if (near && st.y < top - .15 && st.y + 1.05 > bot && !o.hit) { if (hurt({ cat: '야옹! 부딪혔어요', moto: '빵빵! 오토바이 조심', storm: '찌릿! 먹구름 조심', crow: '콕! 새 조심', burr: '따가워요!' }[o.k] || '콩! 조심해요')) { o.hit = 1; Stage.burst(st.x + .4, st.y + .6, 0, 12, ['#ffffff', '#ffe03d']); if (o.k !== 'storm' && o.k !== 'log') o.fly = .01; } }
          }
          if (dx < -11) gone();
        }
        if (st.belly >= 1 && st.mode === 'run' && !(st.sup > 0) && st.y === 0 && !st.over && (kd === 'alley' || kd === 'market') && st.x < g.b - 6 && st.x > g.a + 4) { st.mode = 'poo'; st.w = 2.8; st.poo = 0; st.belly = 0; hud.say('응가 타임! 마구 눌러요', 'good'); Sound.play('level'); hud.pads([{ label: '연달아 끙!', icon: 'poo', sun: 1, key: 'ArrowRight' }]); hud.hotPad(0, true); }
        // 길 칸
        const i0 = Math.floor(st.x / CL) - 7; for (let i = i0, a = 0; a < N; i++, a++) { const X = (i + .5) * CL, e = segAt(X); O3.scale.setScalar(holes.has(i) ? .0001 : 1); O3.position.set(X, -.31, 0); O3.updateMatrix(); slab.setMatrixAt(a, O3.matrix); slab.setColorAt(a, PAL[e.D.kind][i & 1]); } slab.instanceMatrix.needsUpdate = true; if (slab.instanceColor) slab.instanceColor.needsUpdate = true;
        // 연기
        const u = pori.userData, k = clamp(st.v / 4, 0, 1), stop = st.mode !== 'run';
        st.sv += ((1 - st.sq) * 260 - st.sv * 15) * dt; st.sq = clamp(st.sq + st.sv * dt, .5, 1.5); st.sc = lerp(st.sc || big, big, Math.min(1, dt * 8));
        pori.position.set(st.x, st.y, 0); u.walk(st.ph * 1.6, st.y > 0 ? .3 : k); pori.scale.set(st.sc / Math.sqrt(st.sq), st.sc * st.sq, st.sc / Math.sqrt(st.sq)); st.ry = lerp(st.ry ?? Math.PI / 2, stop ? .7 : Math.PI / 2, Math.min(1, dt * 8)); pori.rotation.set(st.y > 0 ? clamp(st.vy * -.05, -.45, .35) : 0, st.ry, 0); pori.visible = !(st.safe > 0 && !st.over && !(st.bub > 0) && Math.floor(st.t * 12) % 2);
        if (st.over) pori.rotation.z = st.over * 6; if (st.y > 0) u.L.forEach((l, i) => l.rotation.x = i < 2 ? -.9 : .9); u.L.forEach((l, i) => { l.rotation.z = i === 2 && st.leg ? -1.2 : 0; });
        // 귀는 떨어질 때 활짝 펴지고, 두 번째 점프에서는 네 발을 쭉 뻗고 빙글 돌며 꼬리가 프로펠러처럼 돕니다.
        st.fl = lerp(st.fl || 0, st.y > 0 ? clamp(.35 - st.vy * .09, -.35, 1) : Math.sin(st.ph * 3.2) * .18 * k, Math.min(1, dt * 14)); u.flap(st.fl); u.tail.rotation.x = u.tail.rotation.y = 0; u.head.rotation.set(0, 0, 0);
        st.tw = st.y > 0 || st.tw > .5 ? Math.max(0, (st.tw || 0) - dt / .56) : 0;
        if (st.tw > 0 && !st.over) { const q = 1 - st.tw, e = q * q * (3 - 2 * q), o = Math.sin(q * Math.PI), z = 1 + o * .2; pori.rotation.y += e * Math.PI * 2; pori.rotation.x = -.5 * o; pori.scale.multiplyScalar(z); u.L.forEach((l, i) => { l.rotation.x = (i < 2 ? -1 : 1) * (.5 + o * .7); l.rotation.z = (i % 2 ? 1 : -1) * o * .9; }); u.flap(.2 + o * .9); u.head.rotation.z = Math.sin(q * 12) * .22; u.tail.rotation.set(-.9 * o, 0, st.t * 34); }
        for (const m of hearts) { const t = m.userData.t += dt; m.visible = t > 0 && t < .75; if (m.visible) { m.position.y += dt * 2.2; m.position.x += dt * st.v * .72; m.rotation.y = Math.sin(t * 12) * .5; m.scale.setScalar(Math.sin(Math.min(1, t / .75) * Math.PI) * .55 + .05); } } if (st.mode === 'poo') { pori.rotation.x = -.35; pori.position.x += Math.sin(st.t * 45) * .04; }
        balloon.visible = air; balloon.position.copy(pori.position); if (!st.over && st.mode === 'run' && st.pee > .55 && kd !== 'air') { const q = (st.pee - .55) * 2.2; pori.rotation.y += Math.sin(st.t * 26) * .22 * q; u.L[2].rotation.z = Math.sin(st.t * 26) * .2 * q; } x.trail(st.x - .5, st.y + .2, -.3);
        const nr = !!near() && st.mode === 'run' && !st.want; if (last.near !== nr) { last.near = nr; if (st.mode === 'run') { hud.padText(0, nr ? '지금 쉬!' : '쉬하기', nr ? 'hot' : ''); hud.hotPad(0, nr); } } if (kd === 'farm' && B && !obs.some(o => o.k === 'mark' && o.x > st.x)) put('mark', st.x + 38);
        const nx = segs[g.n + 1], kk = nx && !B ? clamp((st.x - g.b + 14) / 14, 0, 1) : 0, md = q => q.lap % 2 && q.D.mood === 'day' ? 'night' : q.D.mood; river.material.color.copy(Stage.mood(md(g), nx ? md(nx) : md(g), kk)); ridges.forEach(r => { r.position.x = st.x + 80; });
        const ws = segs.filter(s => s.D.kind === 'water' && s.b > st.x - 24)[0]; river.position.x = st.x + 40; river.visible = !!ws && ws.a < st.x + 60 || kd === 'hill'; sights.forEach((m, i) => { m.visible = !!ws && ws.a < st.x + 40; if (ws) { m.position.set(ws.a + (ws.b - ws.a) * SG[i][0], -1.1, SG[i][1]); m.scale.setScalar(SG[i][2]); m.rotation.y = -.5; } });
        st.cy = lerp(st.cy || 0, Math.max(0, st.y), Math.min(1, dt * 5)); st.cb = lerp(st.cb || 0, kd === 'hill' ? 1 : 0, Math.min(1, dt * 1.6)); Stage.aim(st.x + 3, 0, 0, -3, 13, 9); cam.position.set(st.x - 8.8 - st.cb * 3, 6.2 + st.cy * .3 + st.cb * 1.6, 10.6 + st.cb * 2.6); cam.lookAt(st.x + 1.4 - st.cb * 1.5, 1.4 + st.cy * .42, -.2);
      },
    };
  },
};
