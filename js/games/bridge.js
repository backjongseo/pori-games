// 3. 건너건너 소양강다리: 포리의 자동차 액션. 단계마다 길과 규칙이 바뀝니다.
//    시내 질주 → 끊어진 다리 → 물 위 질주 → 대왕 물고기 → 거대 자동차 → 무지개 하늘길 → 더 빨라진 다음 바퀴
const DRIVE = [
  { name: '신나는 시내길', kind: 'city', mood: 'day', v: 16, sec: 23 }, { name: '끊어진 다리', kind: 'bridge', mood: 'day', v: 16.5, sec: 23 }, { name: '물 위를 달려라', kind: 'river', mood: 'dawn', v: 17, sec: 21 },
  { name: '대왕 물고기', kind: 'bridge', mood: 'dusk', v: 16, sec: 0 }, { name: '거대 자동차', kind: 'city', mood: 'night', v: 21, sec: 14 }, { name: '무지개 하늘길', kind: 'sky', mood: 'night', v: 17, sec: 23 },
];
const GameBridge = {
  id: 'bridge', name: '건너건너 소양강다리', place: '뛰고 밟고 피하는 여섯 단계', quad: true, goals: [6000, 18000, 36000],
  how: '뛰고 밟으며 달리세요',
  steps: ['맨 아래 [왼쪽, 오른쪽 버튼]으로 길을 바꿔요.', '오른쪽 [점프] 버튼으로 구멍을 건너고, 앞차 지붕을 [밟으면] 통통 튀며 점수가 쌓여요.', '동전을 모으면 [터보]가 차요. 누르면 쌩 달리며 앞차를 날려 버려요!', '단계마다 길이 바뀝니다. 대왕 물고기도 물리쳐 보세요!'],
  // 맨 아래 왼쪽·오른쪽은 이동, 그 위 왼쪽은 터보, 오른쪽은 점프
  pads: [{ id: -1, cls: 'pL', icon: 'left', key: 'ArrowLeft' }, { id: 1, cls: 'pR', icon: 'right', key: 'ArrowRight' }, { id: 'turbo', cls: 'pT', icon: 'bolt', label: '터보', key: 'ArrowDown' }, { id: 'jump', cls: 'pJ', icon: 'up', label: '점프', key: 'ArrowUp', sun: 1 }],
  demo: {
    caps: { side: '[왼쪽, 오른쪽 버튼]으로 길을 바꿔요', jump: '[점프 버튼]을 누르면 뛰어요!', turbo: '[터보 버튼]을 누르면 쌩 달려요!', stomp: '차 지붕을 [밟으면] 통통 튀어요!' },
    bot(g, s, i, d) {
      const HIT = { car: 1, bus: 1, truck: 1, barrel: 1, wall: 1, duck: 1, orb: 1 }; if (s.y > .3) { if (s.chain > 0) d.cap('stomp'); return; }
      const danger = l => { let r = 0; for (let q = 0; q < 6; q++) if (g.cellAt(Math.floor((s.d + 1 + q * 2.6) / g.CL), l) === 1) r += 8 - q; for (const o of g.obs) { const z = o.s - s.d; if (HIT[o.k] && !o.fly && !o.flat && o.l === l && z > -2.5 && z < 15) r += o.k === 'car' ? 2 : 6; if (o.k === 'gift' && o.l === l && z > 0 && z < 30) r -= 4; } return r; };
      if (i % 6 === 0 && s.d > 14) { let b = s.lane; for (const q of [s.lane - 1, s.lane + 1]) if (q >= 0 && q < 3 && danger(q) < danger(b)) b = q; if (!d.seen('side') && s.d > 20) b = s.lane === 1 ? 0 : 1; if (b !== s.lane) return d.tap(b < s.lane ? 0 : 1, 'side'); }
      if (s.big > 0 || s.on > 0) return; if (d.seen('stomp') && d.seen('side') && s.boost >= .3 && !d.seen('turbo')) return d.tap(2, 'turbo'); if (g.cellAt(Math.floor((s.d + s.v * .13 + 1) / g.CL), s.lane) === 1) return d.tap(3, 'jump');
      for (const o of g.obs) { const z = o.s - s.d; if (HIT[o.k] && !o.fly && !o.flat && o.l === s.lane && o.k !== 'wall' && z > 2 && z < (s.v - (o.v || 0)) * .45 + 1) return d.tap(3, 'jump'); }
    },
  },
  create(x) {
    const { scene, rng, hud } = x, cam = Stage.camera, LX = [-2.15, 0, 2.15], CL = 4, SEG = 36;
    const st = { d: 0, v: 12, lane: 1, x: 0, y: 0, vy: 0, hearts: 3, score: 0, stage: 0, lap: 0, total: 0, boost: 0, on: 0, mag: 0, big: 0, coins: 0, chain: 0, best: 0, stun: 0, safe: 0, bub: 0, over: 0, t: 0, sq: 1, sv: 0, buf: 0, coy: 0, tilt: 0, kos: 0 };
    if (!x.demo) st.on = 1.7; // 출발하자마자 로켓으로 튀어 나갑니다.
    Stage.focus = .5; Stage.blur = .28; Stage.sunAt(-.4, .5, -1); hud.hearts(3); st.boost = .5;
    const ridges = [Stage.ridge({ z: -150, y: -6, h: 16, k: .4, seed: 4, w: 320, peak: [-16, 17, 17] }), Stage.ridge({ z: -128, y: -6, h: 8, k: .75, seed: 8, w: 300 })];
    const pick = a => a[Math.floor(rng() * a.length)], other = l => pick([0, 1, 2].filter(q => q !== l));

    // ── 무대 ──
    const water = new T3.Mesh(new T3.PlaneGeometry(260, 260, 1, 1), new T3.MeshStandardMaterial({ roughness: .3 })); water.geometry.userData.own = true; water.rotation.x = -Math.PI / 2; water.position.set(0, -5, -80); water.receiveShadow = true; scene.add(water);
    const rip = new Toy(); for (let i = 0; i < 60; i++) rip.box(1.4 + (i * 7 % 5) * .5, .05, .2, .02, i % 3 ? '#d6f6ff' : '#ffffff', (i * 37 % 70) - 35, .06, -(i * 61 % 100)); const rp = [rip.mesh(), null]; rp[1] = rp[0].clone(); rp.forEach((r, i) => { r.position.z = -i * 100; r.castShadow = false; scene.add(r); });
    const put = (g, m, X, Z, r = 0, k = 1, y = 0) => { m.position.set(X, y, Z); m.rotation.y = r; m.scale.multiplyScalar(k); g.add(m); };
    const cityG = v => { const g = new T3.Group(), t = new Toy(); for (const s of [-1, 1]) t.box(30, .5, SEG + .1, .02, '#79c95c', s * 18.6, -.36, 0).box(1.7, .3, SEG, .03, '#ffe3b8', s * 4.5, -.12, 0); g.add(t.mesh()); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) put(g, Places.shops(i + v + (s > 0 ? 2 : 0)), s * 7.4, -13.5 + i * 9, -s * 1.57); for (let i = 0; i < 3; i++) put(g, Places.apt(5 + (i * 2 + v) % 4, 5, ['#ffd9c2', '#d6f0ff', '#fff1c4'][(i + v) % 3], i + v), s * 11.8, -12 + i * 12, -s * 1.57, 1.25); put(g, Models.tree(['#4fb83c', '#ff9ec4'][v], 1, 2), s * 5.1, 8); put(g, Models.tree('#4fb83c', 1, 0), s * 5.1, -10); } put(g, v ? Places.stars() : Places.gate(), 0, 0, 0, v ? 2.2 : 2.6); return g; };
    const railG = () => { const t = new Toy(); for (const s of [-1, 1]) { t.box(.9, .8, SEG + .05, .05, '#ffffff', s * 4.1, -.2, 0).box(.14, .14, SEG, .04, '#29b6ff', s * 4.45, .9, 0).cyl(.9, 1.1, 5, '#dfe7ee', s * 2.4, -3, -SEG / 2); for (let i = 0; i < 9; i++) t.box(.12, .8, .12, .03, '#ffffff', s * 4.45, .5, -16 + i * 4); } const g = new T3.Group(); g.add(t.mesh()); return g; };
    const lakeG = v => { const t = new Toy(), g = new T3.Group(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const X = s * (7 + (i * 5 + v * 3) % 7), Z = -14 + i * 12; t.cyl(1.7, 2, .5, '#79c95c', X, -.1, Z, 0, 0, 0, 12); for (let k = 0; k < 5; k++) t.cone(.1, 1.3 + k % 3 * .3, '#3f9e3c', X - .6 + k * .3, .7, Z + (k % 2) * .5, 0, 0, k * .1 - .2, 5).cyl(.09, .09, .4, '#8a5a2c', X - .6 + k * .3, 1.4, Z + (k % 2) * .5, 0, 0, 0, 7); } g.add(t.mesh()); for (const s of [-1, 1]) put(g, Places.duck(['#ffffff', '#ffd21f'][v]), s * (13 + v * 2), 4 * s, s, 1.4, -.3); return g; };
    const skyG = v => { const t = new Toy(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const X = s * (8 + (i * 5 + v * 4) % 9), Y = -3 + (i * 4 + v * 3) % 6, Z = -14 + i * 12; for (let k = 0; k < 4; k++) t.ball(1.5 - Math.abs(k - 1.5) * .35, ['#ffffff', '#ffd9f2', '#d9e4ff'][(i + v) % 3], X + k * 1.3 - 2, Y, Z, 1.1, .75, 1); } const g = new T3.Group(); g.add(t.mesh()); if (v) { const b = new Toy().ball(1.5, '#ffe89a', 0, 0, 0).tor(2.4, .22, '#ff9ad0', 0, 0, 0, 1.25, .3, 0); put(g, b.mesh(), -12, 5, 0, 1, 5); } return g; };
    const SC = { city: [cityG(0), cityG(1)], bridge: [railG(), railG()], river: [lakeG(0), lakeG(1)], sky: [skyG(0), skyG(1)] }, mods = [];
    for (let i = 0; i < 4; i++) { const k = {}; for (const n in SC) scene.add(k[n] = SC[n][i % 2].clone()); mods.push({ z: 6 - i * SEG, k }); }
    // 길은 한 칸씩 따로 놓아서 구멍을 내거나 무너뜨릴 수 있습니다.
    const slabM = new T3.MeshStandardMaterial({ roughness: .7 }), N = 30, slab = new T3.InstancedMesh(roundBox(2.13, .7, CL - .03, .09), slabM, N * 3), dash = new T3.InstancedMesh(roundBox(.16, .05, 1.8, .02), new T3.MeshBasicMaterial({ color: 0xffffff }), N * 2); slab.receiveShadow = true; slab.frustumCulled = dash.frustumCulled = false; scene.add(slab, dash);
    const holes = new Map(), falls = new Map(), O3 = new T3.Object3D(), Cc = new T3.Color(), RB = ['#ff5a5a', '#ff9f3d', '#ffe03d', '#5fdc6a', '#4fb4ff', '#b98aff'].map(lin), PAL = { city: [lin('#6a7488'), lin('#626c80')], bridge: [lin('#7d8aa6'), lin('#74819d')], warn: [lin('#ffb02e'), lin('#ff5a4a')] };
    const cellAt = (i, l) => (holes.get(i) || 0) >> (l * 2) & 3, setCell = (i, l, v) => holes.set(i, (holes.get(i) || 0) & ~(3 << l * 2) | v << l * 2);
    // 아치 다리
    const arch = new Toy(), led = new Toy(), AL = 210, AH = 24, AP = 34; for (let i = 0; i < AP; i++) { const p = q => [(.5 - q / AP) * AL, Math.sin(q / AP * Math.PI) * AH], [z1, y1] = p(i), [z2, y2] = p(i + 1), l = Math.hypot(z2 - z1, y2 - y1) + .15, r = Math.atan2(y2 - y1, z1 - z2); for (const s of [-1, 1]) { arch.box(.7, .9, l, .08, '#ffffff', s * 5.1, (y1 + y2) / 2, (z1 + z2) / 2, r); led.box(.12, .4, l * .8, .03, '#ffffff', s * 4.72, (y1 + y2) / 2, (z1 + z2) / 2, r); if (i) arch.cyl(.06, .06, y1, '#e8f4ff', s * 5.1, y1 / 2, z1, 0, 0, 0, 5); } if (i > 8 && i < 27 && i % 3 === 0) arch.box(10.2, .4, .4, .05, '#ffffff', 0, y1, z1); }
    const ledM = new T3.MeshBasicMaterial({ color: 0xffffff }), am = group(arch.mesh(), led.mesh(ledM)); am.children[1].castShadow = false; scene.add(am);
    const sights = [Places.fishStatue(), Places.maiden(), Places.huts(), Places.skywalk()].map(m => { scene.add(m); m.visible = false; return m; }), SG = [[-9.5, .2, 1.7, .5], [10, .4, 1.7, -.3], [-11, .66, 1.8, .4], [14, .82, 1.8, 0]];

    // ── 주인공 자동차 ──
    const PT = Closet.paint[Closet.wear.car] || ['#ff3d32', '#ffffff'], car = new T3.Group(), kb = new Toy().box(1.72, .42, 2.6, .18, PT[0], 0, .5, 0).box(1.05, .3, .9, .13, PT[0], 0, .66, -.95).box(1.2, .5, .22, .09, '#ffffff', 0, .85, .75).box(1.86, .1, .42, .04, '#ffd21f', 0, 1.12, 1.25).box(.1, .4, .2, .03, '#ffffff', -.55, .9, 1.25).box(.1, .4, .2, .03, '#ffffff', .55, .9, 1.25).box(.34, .02, 2.4, .01, PT[1], 0, .72, -.1).ball(.16, '#fff6b0', -.48, .6, -1.3, 1, 1, .6).ball(.16, '#fff6b0', .48, .6, -1.3, 1, 1, .6).box(.3, .16, .1, .04, '#ffb02e', -.5, .55, 1.32).box(.3, .16, .1, .04, '#ffb02e', .5, .55, 1.32); for (const X of [-.9, .9]) for (const Z of [-.85, .85]) kb.cyl(.36, .36, .34, '#23283a', X, .36, Z, 0, 0, 1.571, 16).cyl(.18, .18, .37, '#ffd21f', X, .36, Z, 0, 0, 1.571, 12);
    const pori = Models.fori(); pori.scale.setScalar(.72); pori.position.set(.42, .34, .2); pori.rotation.y = Math.PI;
    // 종서가 왼쪽 운전석에 앉고 포리가 옆에 탑니다.
    const driver = Models.person('jongseo'), du = driver.userData, wheel = new Toy().tor(.24, .045, '#17224d', 0, 0, 0).box(.4, .05, .05, .02, '#17224d', 0, 0, 0).mesh(); driver.scale.setScalar(.7); driver.position.set(-.42, .12, .28); driver.rotation.y = Math.PI; du.sit(); du.aL.rotation.set(-1.25, .3, 0); du.aR.rotation.set(-1.25, -.3, 0); wheel.position.set(-.42, 1.02, -.42); wheel.rotation.x = -.5; car.add(kb.mesh(), pori, driver, wheel); scene.add(car);
    const tube = new Toy().tor(1.35, .34, '#ffd21f', 0, .15, 0, 1.571).ball(.28, '#ffd21f', 0, .75, -1.55).cone(.12, .3, '#ff8a1f', 0, .72, -1.85, -1.57, 0, 0).mesh(); car.add(tube);
    const flames = [-.4, .4].map(X => { const m = new T3.Mesh(new T3.ConeGeometry(.24, 1.5, 10), new T3.MeshBasicMaterial({ color: 0xffa21f })); Made.push(m.geometry); m.rotation.x = Math.PI / 2; m.position.set(X, .6, 2); car.add(m); return m; });
    const bubble = new T3.Mesh(new T3.SphereGeometry(1.9, 20, 14), new T3.MeshStandardMaterial({ color: 0xbfeeff, transparent: true, opacity: .4, roughness: .1, depthWrite: false })); bubble.geometry.userData.own = true; scene.add(bubble);

    // ── 길 위의 것들 ──
    const EYE = (t, X, y, z, r = .2) => t.ball(r, '#ffffff', X, y, z, 1, 1.15, .6).ball(r * .5, '#17224d', X * .9, y - .02, z + r * .5, 1, 1.2, .5);
    const VC = ['#29b6ff', '#5fdc6a', '#ff9f3d', '#b98aff', '#ff8ab8', '#ffffff'], P = {
      coin: new Toy().cyl(.42, .42, .14, '#ffd21f', 0, 0, 0, 1.571, 0, 0, 20).cyl(.27, .27, .18, '#fff3a6', 0, 0, 0, 1.571, 0, 0, 16).mesh(),
      ramp: new Toy().box(2, .16, 3, .05, '#ff5a4a', 0, .55, 0, .36).box(1.9, .5, .3, .05, '#ffffff', 0, .5, -1.3).box(.5, .06, .7, .02, '#ffe03d', 0, .78, -.4, .36).box(1.3, .06, .3, .02, '#ffe03d', 0, .56, .25, .36).mesh(),
      gift: new Toy().box(1.15, 1.15, 1.15, .16, '#b14dff', 0, 0, 0).box(1.2, .26, 1.2, .06, '#ffe03d', 0, 0, 0).box(.26, 1.2, 1.2, .06, '#ffe03d', 0, 0, 0).ball(.22, '#ffe03d', -.22, .7, 0, 1.3, .8, .6, 0, 0, .5).ball(.22, '#ffe03d', .22, .7, 0, 1.3, .8, .6, 0, 0, -.5).mesh(),
      barrel: (t => t.mesh())(EYE(EYE(new Toy().cyl(.72, .72, 1.2, '#ff7a2e', 0, .6, 0, 0, 0, 0, 16).cyl(.75, .75, .2, '#ffffff', 0, .32, 0, 0, 0, 0, 16).cyl(.75, .75, .2, '#ffffff', 0, 1.02, 0, 0, 0, 0, 16), -.25, .7, .66), .25, .7, .66)),
      wall: (() => { const t = new Toy(); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) t.box(.66, .66, .66, .08, (a + b) % 2 ? '#ffb45e' : '#ff8f3d', a * .68 - .68, b * .68 + .33, 0); return t.mesh(); })(),
      duck: Places.duck(), wave: (() => { const t = new Toy(); for (let i = 0; i < 9; i++) t.ball(.75, i % 2 ? '#5fd6ff' : '#35bdf5', i - 4, .15, 0, .95, .95, .8).ball(.34, '#ffffff', i - 4, .85, .1, 1.3, .7, 1); return t.mesh(); })(),
      fly: (() => { const t = new Toy().ball(.6, '#ff8a3d', 0, 0, 0, .7, .85, 1.25).cone(.5, .7, '#ffd21f', 0, 0, -.95, 1.57, 0, 0, 5); return EYE(EYE(t, -.3, .15, .45, .15), .3, .15, .45, .15).mesh(); })(),
      orb: (() => { const t = new Toy().ball(.85, '#7a5cff', 0, .85, 0).ball(.3, '#c9baff', -.3, 1.3, .4); return EYE(EYE(t, -.28, .95, .72), .28, .95, .72).mesh(); })(),
      ammo: new Toy().cyl(.34, .34, 1, '#ffffff', 0, 0, 0, 0, 0, 0, 14).cone(.36, .55, '#ff3d32', 0, .77, 0, 0, 0, 0, 14).box(1.2, .4, .1, .03, '#ff3d32', 0, -.35, 0).box(.1, .4, 1.2, .03, '#ff3d32', 0, -.35, 0).ball(.17, '#29b6ff', 0, .15, .3).mesh(),
      ring: new Toy().tor(1.35, .17, '#ffd21f', 0, 0, 0).tor(1.35, .1, '#ffffff', 0, 0, .12).mesh(),
      mag: Models.magnet(), heart: Models.heart(), star: Models.star(2.2), rocket: null, car: VC.map(c => Models.car('car', c)), bus: ['#ff9f3d', '#29b6ff', '#5fdc6a'].map(c => Models.car('bus', c)), truck: [Models.car('truck', '#ff3d32')],
    }; P.rocket = P.ammo; P.mag.scale.setScalar(1.7); P.heart.scale.setScalar(1.6);
    const warnG = new T3.PlaneGeometry(2, 9), warnM = new T3.MeshBasicMaterial({ color: 0xff2a1f, transparent: true, opacity: .5, depthWrite: false }); Made.push(warnG);
    const HAZ = { car: 1, bus: 1, truck: 1, barrel: 1, wall: 1, duck: 1, wave: 1, orb: 1, fly: 1 }, HT = { car: 1.2, bus: 1.9, truck: 1.5, barrel: 1.2, wall: 2, duck: 1.4, wave: .95, orb: 1.6, fly: 1 }, obs = [];
    const add = (k, l, s, o = {}) => { const src = Array.isArray(P[k]) ? P[k][o.i ?? Math.floor(rng() * P[k].length)] : P[k], m = src.clone(); m.visible = false; scene.add(m); const e = { k, l, x: l == null ? 0 : LX[l], y: 0, s, v: 0, m, ...o }; obs.push(e); return e; };
    const coins = (l, s, n, gap = 1.7, arc = 0) => { for (let i = 0; i < n; i++) add('coin', l, s + i * gap, { y: .8 + (arc ? Math.sin((i + .5) / n * Math.PI) * arc : 0) }); };

    // ── 단계 만들기 ──
    const segs = [], segAt = d => { let r = segs[0]; for (const s of segs) if (d >= s.a) r = s; return r; };
    const gens = [
      (a, L, hard) => { // 시내: 밟고 뛰는 재미를 익힙니다.
        let s = a + 34, n = 0; coins(1, a + 14, 8); while (s < a + L - 18) {
          const k = n < 5 ? n : 1 + Math.floor(rng() * 6), l = Math.floor(rng() * 3), v = 5; n++;
          if (k === 0) { add('car', 1, s, { v }); coins(1, s - 1.5, 5, 1.6, 2.4); s += 17; }
          if (k === 1) { for (let i = 0; i < 4 + hard; i++) { add('car', l, s + i * 8.4, { v }); coins(l, s + 2 + i * 8.4, 3, 1.4, 2.2); } add('bus', other(l), s + 5, { v }); s += 38; }
          if (k === 2) { add('ramp', l, s); add('bus', l, s + 11, { v: 0 }); add('car', other(l), s + 8, { v }); coins(l, s + 2, 9, 1.8, 4.2); add('ring', l, s + 9, { y: 4.4 }); s += 30; }
          if (k === 3) { add('truck', l, s + 34, { v: -9, warn: 1 }); coins(other(l), s, 6); s += 26; }
          if (k === 4) { add('gift', l, s, { y: 1 }); add('car', other(l), s + 2, { v }); s += 18; }
          if (k === 5) { const f = l; for (const q of [0, 1, 2]) if (q !== f) add('bus', q, s, { v }); coins(f, s - 3, 5); s += 18; }
          if (k === 6) { add('car', l, s, { v, zig: 1 }); add('car', other(l), s + 9, { v }); s += 22; }
          s += Math.max(0, 5 - hard * 2);
        }
      },
      (a, L, hard) => { // 끊어진 다리: 구멍, 점프대, 무너지는 길
        const A = Math.ceil(a / CL), E = Math.floor((a + L) / CL) - 5; let i = A + 7, n = 0; coins(1, a + 12, 6); while (i < E) {
          const k = n < 6 ? n : Math.floor(rng() * 7), l = Math.floor(rng() * 3), s = i * CL; n++;
          if (k === 0) { setCell(i, l, 1); setCell(i + 1, l, 1); coins(other(l), s, 4); i += 4; }
          if (k === 1) { for (const q of [0, 1, 2]) if (q !== l) { setCell(i, q, 1); setCell(i + 1, q, 1); setCell(i + 2, q, 1); } coins(l, s - 1, 7); i += 6; }
          if (k === 2) { for (const q of [0, 1, 2]) setCell(i, q, 1); coins(1, s - 3, 7, 1.6, 2.4); i += 5; }
          if (k === 3) { for (const q of [0, 1, 2]) add('ramp', q, s - 1.8); for (let c = 0; c < 3; c++) for (const q of [0, 1, 2]) setCell(i + c, q, 1); add('ring', 1, s + 6, { y: 3.8 }); coins(0, s, 6, 2, 3.6); coins(2, s, 6, 2, 3.6); i += 7; }
          if (k === 4) { let q = l; add('gift', q, s - 5, { y: 1 }); for (let c = 0; c < 9; c++) { if (c % 3 === 0 && c) q = q === 1 ? pick([0, 2]) : 1; for (const e of [0, 1, 2]) setCell(i + c, e, e === q || (c % 3 === 2 && Math.abs(e - q) === 1) ? 2 : 1); coins(q, (i + c) * CL + 1, 2, 2); } i += 12; }
          if (k === 5) { for (let c = 0; c < 3; c++) add('barrel', l, s + c * 8.8); coins(l, s, 12, 1.7, 2); setCell(i + 2, other(l), 1); i += 8; }
          if (k === 6) { setCell(i, l, 1); setCell(i + 3, other(l), 1); add('barrel', other(l), s + 2); i += 6; }
          i += hard ? 0 : 1;
        }
      },
      (a, L, hard) => { // 물 위: 오리배 밟기, 파도 넘기, 튀어 오르는 물고기
        let s = a + 30, n = 0; coins(1, a + 16, 6); while (s < a + L - 26) {
          const k = n < 5 ? n : Math.floor(rng() * 6), l = Math.floor(rng() * 3); n++;
          if (k === 0) { add('wave', null, s, { v: -2 }); coins(1, s - 6, 6, 1.6, 2.4); s += 17; }
          if (k === 1) { for (let i = 0; i < 5; i++) { add('duck', l, s + i * 12, { v: 1 }); coins(l, s + 3 + i * 12, 4, 1.7, 2.2); } s += 62; }
          if (k === 2) { for (let i = 0; i < 4; i++) add('fly', i % 3, s + i * 7, { arc: 1, ph: i * .8 }); add('gift', other(l), s + 30, { y: 1 }); s += 38; }
          if (k === 3) { add('ramp', l, s); add('ring', l, s + 8, { y: 4.2 }); coins(l, s + 3, 8, 1.8, 4); add('wave', null, s + 24, { v: -2 }); s += 34; }
          if (k === 4) { for (const q of [0, 1, 2]) if (q !== l) add('duck', q, s, { v: 1 }); coins(l, s - 4, 6); s += 18; }
          if (k === 5) { add('wave', null, s, { v: -2 }); add('wave', null, s + 14, { v: -2 }); s += 28; }
          s += hard ? 0 : 3;
        }
      },
      () => {}, // 대왕 물고기는 아래에서 직접 움직입니다.
      (a, L) => { let s = a + 26, n = 0; while (s < a + L - 12) { for (const q of [0, 1, 2]) { const r = rng(); if (r < .55) add('wall', q, s + rng() * 2); else if (r < .75) add('car', q, s, { v: 2 }); else if (r < .88) add('bus', q, s, { v: 2 }); else coins(q, s, 3); } s += 8.5; if (++n % 5 === 0) coins(1, s - 4, 3); } },
      (a, L, hard) => { // 하늘길: 이리저리 이어지는 좁은 길
        const A = Math.ceil(a / CL), E = Math.floor((a + L) / CL) - 6; let i = A + 6, q = 1, n = 0; coins(1, a + 12, 6); while (i < E) {
          const k = n % 4, len = 4 - Math.min(1, hard); n++; const t = q === 1 ? pick([0, 2]) : 1;
          if (k === 3) { for (const e of [0, 1, 2]) add('ramp', e, i * CL + 1); for (let c = 1; c < 5; c++) for (const e of [0, 1, 2]) setCell(i + c, e, 1); add('ring', q, i * CL + 10, { y: 4.6 }); coins(q, i * CL + 3, 8, 1.9, 4.2); i += 6; continue; }
          for (let c = 0; c < len; c++) for (const e of [0, 1, 2]) if (e !== q && !(c >= len - 2 && e === t)) setCell(i + c, e, 1); else if (k === 2) setCell(i + c, e, 2);
          coins(q, i * CL, len, 3); if (k === 1) add(rng() < .3 ? 'gift' : 'barrel', q, (i + 1) * CL, rng() < .3 ? { y: .0 } : {}); i += len; q = t; if (n % 3 === 0) i += 1;
        }
      },
    ];
    const extend = () => { const n = segs.length, D = DRIVE[n % 6], lap = Math.floor(n / 6), a = n ? segs[n - 1].b : 0, v = D.v + lap * 3, L = n % 6 === 3 ? 1e6 : Math.ceil(v * D.sec * 1.2 / CL) * CL; const g = { n, a, b: a + L, D, lap, v }; segs.push(g); if (n) { const m = gatePro.clone(); m.scale.set(1.55, 1.75, 1.4); m.visible = false; scene.add(m); obs.push({ k: 'gate', x: 0, y: 0, s: a, v: 0, m, n }); } gens[n % 6](a, L, lap); };
    const gatePro = (() => { const t = new Toy(); for (const X of [-2.75, 2.75]) t.box(.5, 4.2, .5, .12, '#ffffff', X, 2.1, 0).ball(.4, '#ffd21f', X, 4.5, 0); for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) t.box(.55, .5, .3, .03, (i + j) % 2 ? '#17224d' : '#ffffff', i * .55 - 2.48, 3.6 + j * .5, 0); return t.mesh(); })();
    extend();

    // ── 대왕 물고기 ──
    const bossT = new Toy().ball(1.6, '#ff6a3d', 0, 1.9, 0, 1.05, 1.05, 1.35).ball(1.2, '#ffd9a0', 0, 1.35, .75, 1.05, .8, 1).cone(1.3, 1.7, '#ffb02e', 0, 2.1, -2.7, 1.57, 0, 0, 5).cone(.8, 1.4, '#ffb02e', 0, 3.7, -.2, -.4, 0, 0, 5).ball(.5, '#ffb02e', -1.75, 1.5, .1, 1.3, .3, .9, 0, 0, .5).ball(.5, '#ffb02e', 1.75, 1.5, .1, 1.3, .3, .9, 0, 0, -.5).tor(.42, .16, '#ff4b5e', 0, 1.35, 1.95).box(.7, .2, .16, .06, '#8a2a1a', -.65, 2.95, 1.45, -.3, 0, -.35).box(.7, .2, .16, .06, '#8a2a1a', .65, 2.95, 1.45, -.3, 0, .35).cone(.3, .55, '#ffd21f', -.4, 3.75, .5).cone(.3, .7, '#ffd21f', 0, 3.85, .55).cone(.3, .55, '#ffd21f', .4, 3.75, .5); for (let i = 0; i < 8; i++) bossT.ball(.3, '#ff8f5e', (i % 2 ? 1 : -1) * (1.45 - i * .03), 1.6 + i % 4 * .35, -.4 - Math.floor(i / 4) * .6, .5, 1, 1); EYE(EYE(bossT, -.62, 2.45, 1.5, .42), .62, 2.45, 1.5, .42);
    const boss = bossT.mesh(); boss.visible = false; scene.add(boss); let B = null, shot = null; const shotM = P.ammo.clone(); shotM.visible = false; shotM.rotation.x = -Math.PI / 2; scene.add(shotM);
    const warnL = [0, 1, 2].map(i => { const m = new T3.Mesh(warnG, warnM); m.rotation.x = -Math.PI / 2; m.position.set(LX[i], .06, -5); m.visible = false; scene.add(m); return m; });
    const wp = []; for (let i = 0; i < 120; i++) wp.push((i * 37 % 44) - 22, (i * 53 % 20) - 3, -(i * 71 % 60) + 6); const wg = new T3.BufferGeometry(); wg.setAttribute('position', new T3.Float32BufferAttribute(wp, 3)); Made.push(wg); const air = new T3.Points(wg, new T3.PointsMaterial({ color: 0xffffff, size: .24, transparent: true, opacity: 0 })); air.frustumCulled = false; scene.add(air);

    // 휙휙 지나가는 바람 줄기
    const SN = 34, streak = new T3.InstancedMesh(roundBox(.05, .05, 4.5, .02), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), SN), sd = []; for (let i = 0; i < SN; i++) sd.push({ x: (i % 2 ? 1 : -1) * (3.4 + (i * 37 % 50) / 9), y: .5 + (i * 53 % 60) / 11, z: -(i * 29 % 78) }); streak.frustumCulled = false; scene.add(streak);

    // ── 점수와 부딪힘 ──
    const gain = (n, t, X = st.x, y = 2.4, c) => { st.score += Math.round(n); hud.score(st.score); if (t) hud.pop(t, X, y, 0, c); };
    const power = n => { if (st.on > 0) return; const was = st.boost; st.boost = Math.min(1, was + n); if (was < 1 && st.boost >= 1) { hud.say('터보 가득! 누르세요', 'good'); Sound.play('star'); } };
    // 터보: 모은 만큼 달립니다. 가득이면 4초, 조금만 차 있어도 짧게 쓸 수 있습니다.
    const turbo = () => { if (st.on > 0 || st.bub > 0) return; if (st.boost < .3) { hud.say('동전을 더 모아요'); return; } st.on = st.full = 1 + st.boost * 3; st.boost = 0; hud.say('터보!', 'good'); Sound.play('boost'); Sound.buzz(150); };
    const hurt = msg => { if (st.safe > 0 || st.big > 0 || st.on > 0 || st.over) return false; if (!x.shield()) st.hearts--; hud.hearts(st.hearts); st.chain = 0; hud.combo(0); st.safe = 2.4; Stage.stop = .12; Stage.shake(1.2); Sound.play('smash'); Sound.play('bad'); Sound.buzz(160); if (st.hearts <= 0) { st.over = .01; st.vy = 9; hud.say('여기까지!', 'bad'); } else hud.say(msg, 'bad'); return true; };
    const kill = (o, vx) => { o.fly = .01; o.vx = vx ?? ((o.x - st.x || Math.random() - .5) * 4 + (Math.random() - .5) * 5); o.vy = 11; st.kos++; };
    const stomp = o => { st.chain++; st.best = Math.max(st.best, st.chain); const n = 100 * Math.min(st.chain, 10); gain(n, st.chain > 1 ? `${st.chain}연속! +${n}` : `밟기 +${n}`, st.x, st.y + 2, st.chain > 2 ? 'top' : ''); st.vy = 10.4; st.y = Math.max(st.y, HT[o.k] * .8); st.sq = .6; Stage.stop = .045; Sound.play('stomp', st.chain); Sound.buzz(25); Stage.burst(o.x, HT[o.k], o.m.position.z, 10, ['#ffffff', '#ffe03d'], 4); power(.12); hud.combo(st.chain); if (o.k === 'wave') return; o.flat = .01; };
    const item = () => { const k = pick(st.hearts < 3 ? ['heart', 'mag', 'big', 'rocket'] : ['mag', 'big', 'rocket']); Sound.play('level'); if (k === 'heart') { st.hearts++; hud.hearts(st.hearts); hud.say('하트 하나 더!', 'good'); } if (k === 'mag') { st.mag = 9; hud.say('동전 자석!', 'good'); } if (k === 'big') { st.big = 6; hud.say('커져라!', 'good'); } if (k === 'rocket') { st.boost = 0; power(1); } };
    const solid = () => { const g = segAt(st.d); if (g.D.kind === 'river' || st.big > 0 || st.on > 0) return true; const l = Math.abs(st.x) < 1.07 ? 1 : st.x < 0 ? 0 : 2; return [-.9, .9].some(q => { const s = st.d + q, i = Math.floor(s / CL); return segAt(s).D.kind === 'river' || cellAt(i, l) !== 1 && !((falls.get(i * 3 + l) || 0) > .34); }); };
    const jump = p => { st.vy = p; st.coy = 0; st.buf = 0; st.sq = 1.35; Sound.play('jump'); };

    const enter = g => {
      st.stage = g.n; st.lap = g.lap; Sound.lift(g.n % 6 === 3 ? -2 : (g.n % 6) + g.lap, 1.07 + g.lap * .08 + (g.n % 6 === 3 ? .06 : 0)); hud.say(g.n % 6 === 0 && g.lap ? `${g.lap + 1}바퀴째! 더 빠르게` : g.D.name, 'good'); hud.level(`${g.n + 1}단계`); hud.label('길'); st.big = 0;
      if (g.n) { gain(500 + g.n * 100, `통과 +${500 + g.n * 100}`, 0, 3.4, 'top'); Sound.play('level'); Stage.burst(0, 3, -2, 60, undefined, 9); if (g.n % 6 === 0) { gain(3000, '한 바퀴 완주 +3000', 0, 4.6, 'top'); Sound.play('finish'); st.fw = 3; } if (st.hearts < 3) { st.hearts++; hud.hearts(st.hearts); } }
      if (g.D.kind === 'river') jump(13); if (segs[g.n - 1] && segs[g.n - 1].D.kind === 'river') jump(15);
      if (g.n % 6 === 4) { st.big = g.D.sec + 1; Sound.play('boost'); }
      if (g.n % 6 === 3) { B = { hp: 3, x: 0, l: 1, y: 14, vy: 0, z: -19, t: 0, w: 2.2, act: 0, mode: 'in', time: 0 }; boss.visible = true; }
    };
    const bossRun = (dt, g) => {
      B.t += dt; B.time += dt; B.w -= dt; let tz = -18;
      if (B.mode === 'in') { B.y = Math.max(0, B.y - dt * 14); if (B.y === 0 && !B.in) { B.in = 1; Stage.shake(1.4); Sound.play('smash'); hud.say('로켓을 주워 쏘세요!', 'good'); } if (B.w <= 0) { B.mode = 'hop'; B.w = .9; } }
      else if (B.mode === 'hop') { B.y = Math.abs(Math.sin(B.t * 7)) * 1.1; if (B.w <= 0) { B.act++; const k = B.act % 4; if (k === 3) { B.mode = 'charge'; B.w = 1.1; B.tg = null; Sound.play('warn'); hud.say('점프!', 'now'); } else if (k === 2 || k === 0) { const l = Math.floor(rng() * 3); add('ammo', l, st.d + 46, { y: 1.1 }); if (rng() < .7) add('orb', other(l), st.d + 48, { v: 0 }); coins(l, st.d + 36, 4); B.w = 1.5; } else { B.mode = 'spit'; B.w = .5; B.free = Math.floor(rng() * 3); Sound.play('warn'); } B.l = Math.floor(rng() * 3); } }
      else if (B.mode === 'spit') { B.y = .2; if (B.w <= 0) { for (const l of [0, 1, 2]) if (l !== B.free) add('orb', l, st.d + 17, { v: g.v - 11, big: 1 }); Sound.play('splash'); B.mode = 'hop'; B.w = 1.6; } }
      else if (B.mode === 'charge') { B.y = Math.sin(clamp((1.1 - B.w) / 1.1, 0, 1) * Math.PI) * 6; if (B.w <= 0) { add('wave', null, st.d + 17, { v: g.v - 15 }); Stage.shake(1.1); Sound.play('smash'); Stage.burst(B.x, .5, -17, 20, ['#ffffff', '#ffb02e'], 5); B.mode = 'hop'; B.w = 1.7; } }
      else if (B.mode === 'hit') { B.y = Math.abs(Math.sin(B.w * 9)) * 1.5; if (B.w <= 0) { B.mode = 'hop'; B.w = .8; } }
      else if (B.mode === 'dead') { B.y += (12 - (1.8 - B.w) * 16) * dt; tz = -26; boss.rotation.z += dt * 9; boss.rotation.x -= dt * 5; if (B.w <= 0) { boss.visible = false; boss.rotation.set(0, 0, 0); B = null; g.b = Math.ceil((st.d + 125) / CL) * CL; for (let i = 0; i < 3; i++) coins(i, st.d + 14 + i * 3, 14, 2); return; } }
      if (B.time > 60 && B.mode === 'hop') { B.mode = 'dead'; B.w = 1.8; hud.say('대왕이 도망갔어요'); }
      B.x += (LX[B.l] - B.x) * Math.min(1, dt * 4); B.z += (tz - B.z) * Math.min(1, dt * 3); boss.position.set(B.x, B.y, B.z); const q = B.mode === 'hit' ? .75 : 1 + Math.sin(B.t * 14) * .04; boss.scale.set(1.25 / q, 1.25 * q, 1.25 / q); hud.meter(B.hp / 3);
    };
    const firework = () => Stage.burst(Math.random() * 14 - 7, 6 + Math.random() * 4, -10 - Math.random() * 8, 26, [['#ff5a5a', '#ffe03d'], ['#4fb4ff', '#ffffff'], ['#ff8ad0', '#b98aff']][Math.floor(Math.random() * 3)], 7);
    enter(segs[0]); st.sayT = 0; hud.combo(0);
    return {
      state: st, obs, LX, segs, cellAt, solid, get boss() { return B; }, CL,
      press(id, down) {
        if (!down || st.over) return;
        if (id === 'jump') { st.buf = .16; return; } if (id === 'turbo') return turbo();
        const l = clamp(st.lane + id, 0, 2); if (l !== st.lane) { st.lane = l; st.tilt = id; st.lt = st.t; Sound.play('tap'); }
      },
      update(real) {
        // 게임 전체를 빠르게 돌립니다. 단계가 오를수록 더 빨라집니다.
        const dt = real * Math.min(1.5, (x.demo ? 1.1 : 1.27) + st.stage * .025); st.t += dt; for (const k of ['stun', 'safe', 'mag', 'buf']) st[k] = Math.max(0, st[k] - dt);
        const g = segAt(st.d), D = g.D; if (g.n !== st.stage) enter(g); while (segs[segs.length - 1].b < st.d + 150) extend();
        const goal = st.over ? 0 : g.v * (st.on > 0 ? 1.6 : 1) * (st.safe > 1.6 ? .55 : 1); st.v += (goal - st.v) * Math.min(1, dt * 3); st.d += st.v * dt; st.m = (st.m || 0) + st.v * dt; if (st.m > 4) { st.m -= 4; st.score += 5; hud.score(st.score); }
        if (st.on > 0 && (st.on -= dt) <= 0) { st.on = 0; st.safe = 1.3; } if (st.big > 0 && (st.big -= dt) <= 0) { st.big = 0; st.safe = 1.5; } hud.fever(st.on > 0 || st.big > 0); hud.turbo(st.on > 0 ? st.on / (st.full || 1.7) : st.boost, st.on > 0);
        hud.time(B ? 1 : (st.d - g.a) / Math.max(1, g.b - g.a), true); if (!B) hud.meter(null);
        // 뛰기와 떨어지기
        st.x += (LX[st.lane] - st.x) * Math.min(1, dt * 13); const ok = solid(), py = st.y;
        if (st.over) { st.over += dt; st.vy -= 22 * dt; st.y += st.vy * dt; if (st.over > 1.5) return x.finish(st.score, `${st.stage + 1}단계까지 달리고, 최고 ${st.best}연속으로 밟았어요`); }
        else if (st.bub > 0) { st.bub -= dt; st.y += (2.7 - st.y) * Math.min(1, dt * 7); st.vy = 0; if (st.bub <= 0 && !ok) st.bub = .05; }
        else {
          st.coy = st.y <= .01 && ok ? .1 : Math.max(0, st.coy - dt); if (st.buf > 0 && st.coy > 0) jump(10.2);
          if (st.y > 0 || st.vy > 0 || !ok) { st.vy -= (st.vy < 0 ? 30 : 26) * dt; st.y += st.vy * dt; }
          if (st.y <= 0 && ok && py > -.7) { if (py > .05) { st.sq = .68; if (D.kind === 'river') { Stage.burst(st.x, .2, .5, 12, ['#ffffff', '#8fe8ff'], 4); Sound.play('splash'); } else Stage.burst(st.x, .1, 1, 5, ['#ffffff'], 2.5); if (st.chain) { st.chain = 0; hud.combo(0); } } st.y = 0; st.vy = 0; }
          if (st.y < -3.2) { st.safe = 0; Sound.play('splash'); if (st.saved !== st.stage) { st.saved = st.stage; st.chain = 0; hud.combo(0); st.safe = 2.4; hud.say('풍덩! 한 번 구해 줄게요', 'bad'); } else hurt('풍덩! 다시 출발'); if (!st.over) { st.bub = 1.3; st.vy = 0; } }
        }
        if (B && !st.over) bossRun(dt, g); if (st.fw > 0) { st.fw -= dt; if (Math.random() < dt * 5) firework(); }
        if (shot && B) { shot.t += dt * 2.2; const k = Math.min(1, shot.t); shotM.position.set(lerp(shot.x, B.x, k), lerp(1, B.y + 2, k) + Math.sin(k * 3.14) * 2, lerp(-1, B.z, k)); if (k >= 1) { shot = null; shotM.visible = false; if (B.mode !== 'dead') { B.hp--; Stage.stop = .14; Stage.shake(1.4); Sound.play('smash'); Sound.play('stomp', 6); Stage.burst(B.x, B.y + 2, B.z + 1.5, 40, ['#ffe03d', '#ff5a4a', '#ffffff'], 8); if (B.hp <= 0) { B.mode = 'dead'; B.w = 1.8; B.vy = 12; gain(3000, '대왕 격파 +3000', 0, 4, 'top'); hud.say('이겼다!', 'good'); Sound.play('finish'); st.fw = 2.5; } else { B.mode = 'hit'; B.w = 1; gain(500, '명중! +500', B.x, 4, 'top'); hud.say(B.hp === 1 ? '한 번만 더!' : '명중!', 'good'); } } } } else if (shot) { shot = null; shotM.visible = false; }

        const big = st.big > 0, wide = big ? 3 : 1.15, wl = [0, 0, 0];
        for (let i = obs.length - 1; i >= 0; i--) {
          const o = obs[i], m = o.m, gone = () => { scene.remove(m); obs.splice(i, 1); };
          if (o.fly) { o.fly += dt; m.position.x += o.vx * dt; m.position.y += (o.vy - o.fly * 26) * dt; m.position.z -= dt * 10; m.rotation.x += dt * 9; m.rotation.z += dt * 7; if (o.fly > 1.4) gone(); continue; }
          if (o.flat) { o.flat += dt; m.scale.y = Math.max(.12, 1 - o.flat * 9); o.s += st.v * .3 * dt; m.position.z = -(o.s - st.d); if (o.flat > .35) gone(); continue; }
          let z = -(o.s - st.d); if (z < -100) continue; m.visible = true; if (o.v) { o.s += o.v * dt; z = -(o.s - st.d); }
          if (o.k === 'gate') { m.position.set(0, 0, z); if (z > 14) gone(); continue; }
          if (o.zig && z > -26) { o.zt = (o.zt || 0) - dt; if (o.zt <= 0) { o.zt = 1.1; o.l = o.l === 1 ? (Math.floor(o.s) % 2 ? 0 : 2) : 1; } o.x += (LX[o.l] - o.x) * Math.min(1, dt * 4); m.rotation.y = (o.x - LX[o.l]) * .2; }
          if (o.warn && z > -75 && z < -10) { wl[o.l] = 1; if (o.warn === 1) { o.warn = 2; Sound.play('warn'); hud.say('큰 트럭이 와요!', 'bad'); } }
          if (o.arc) { o.ph += dt; o.y = Math.abs(Math.sin(o.ph * 2)) * 3.4 - .2; m.rotation.x = -Math.cos(o.ph * 2) * Math.sign(Math.sin(o.ph * 2)) * .9; }
          const H = HAZ[o.k]; if (!H && o.k !== 'ramp') { m.rotation.y = st.t * 3.5; if (o.k === 'coin' && (st.mag > 0 || st.on > 0 || big) && z > -14) { o.x += (st.x - o.x) * Math.min(1, dt * 9); o.y += (st.y + .8 - o.y) * Math.min(1, dt * 9); } }
          if (o.k === 'truck') m.rotation.y = Math.PI; if (o.k === 'ring') m.rotation.y = 0; if (o.k === 'orb') m.rotation.x = Math.sin(st.t * 8 + o.s) * .3; if (o.k === 'gift' || o.k === 'ammo') m.position.y = Math.sin(st.t * 5) * .2;
          m.position.set(o.x, o.y + (o.k === 'gift' || o.k === 'ammo' ? Math.sin(st.t * 5) * .2 : 0) + (o.k === 'duck' ? Math.sin(st.t * 4 + o.s) * .1 : 0), z);
          if (st.over) { if (z > 12) gone(); continue; }
          const dx = Math.abs(st.x - o.x), full = o.k === 'wave';
          if (o.k === 'ramp') { if (dx < 1.2 && z > -1.6 && z < 1.4 && st.y < .8 && st.bub <= 0) { jump(13.6); st.y = .6; Sound.play('boost'); o.s -= 6; } if (z > 14) gone(); continue; }
          if (!H) {
            const r = o.k === 'ring' ? 1.7 : 1.15, near = Math.abs(z) < 1.3 + st.v * dt && dx < r && Math.abs(o.y - st.y - .8) < (o.k === 'ring' ? 1.9 : 1.35) * (big ? 2 : 1);
            if (near) { const k = o.k; gone(); if (k === 'coin') { st.coins++; gain(20); Sound.play('coin'); Stage.burst(o.x, o.y, z, 3, ['#ffe03d', '#ffffff'], 2.5); power(.012); if (st.coins % 12 === 0) x.snack(1); } if (k === 'ring') { gain(300, '고리 통과 +300', st.x, st.y + 2.4, 'top'); Sound.play('good'); Stage.burst(st.x, st.y + 1, -1, 20); power(.25); } if (k === 'gift') { Stage.burst(o.x, 1.2, z, 18); item(); } if (k === 'ammo' && B) { shot = { t: 0, x: st.x }; shotM.visible = true; Sound.play('boost'); hud.pop('발사!', st.x, 3, 0, 'top'); } continue; }
          } else if (Math.abs(z) < (full ? 1 : o.k === 'bus' ? 2.8 : 2.1) + (big ? 1 : 0) && (full || dx < wide)) {
            if (big || st.on > 0) { if (full) { gone(); continue; } kill(o); st.sm = (st.t - (st.smt || -9) < 1.2 ? (st.sm || 0) : 0) + 1; st.smt = st.t; const n = 50 + Math.min(st.sm, 20) * 10; gain(n, `+${n}`, o.x, 2.4, st.sm > 6 ? 'top' : ''); hud.combo(st.sm); Sound.play('smash'); Stage.burst(o.x, 1.2, z, 12); Stage.shake(.45); if (st.sm % 4 === 0) Stage.stop = .04; continue; }
            if (st.bub <= 0 && !o.hit) {
              const top = HT[o.k], over = st.y > top * .5 && st.vy < 1;
              if (over && o.k !== 'wall' && o.k !== 'wave' && !(o.arc && st.y < o.y)) { stomp(o); continue; }
              if (o.arc ? Math.abs(st.y - o.y) < 1.3 : st.y < top * .55) { if (hurt({ wave: '철썩! 파도를 뛰어넘어요', orb: '펑! 물방울 조심', truck: '빵! 트럭 조심' }[o.k] || '쿵! 조심조심')) { o.hit = 1; Stage.burst(st.x, 1, -1.5, 16, ['#ffffff', '#ffe03d']); if (!full) kill(o, (o.x - st.x || 1) * 4); } }
            }
          }
          if (H && !full && !o.nm && !o.hit && z > .4 && z < 6 && dx > 1.2 && dx < 2.8 && st.y < 1 && st.t - (st.lt ?? -9) < .55 && !(st.on > 0) && !big) { o.nm = 1; gain(80, '아슬아슬! +80', st.x, 3, 'top'); Sound.play('good'); power(.07); }
          if (z > 13) gone();
        }
        warnL.forEach((m, l) => { m.visible = !!wl[l] && Math.floor(st.t * 8) % 2 === 0; });

        // 길 칸
        const i0 = Math.floor(st.d / CL) - 3; let a = 0, b = 0; for (let i = i0; i < i0 + N; i++) { const s = (i + .5) * CL, e = segAt(s), z = -(s - st.d), rv = e.D.kind === 'river'; for (let l = 0; l < 3; l++) {
          let c = cellAt(i, l), y = -.35, r = 0; const key = i * 3 + l; if (c === 2) { if (st.d > (i - (e.lap ? 1.6 : 1.1)) * CL && Math.abs(st.x - LX[l]) < 1.3 && !falls.has(key)) falls.set(key, 0); if (falls.has(key)) { const f = falls.get(key) + dt; falls.set(key, f); if (f > .34) { y -= (f - .34) ** 2 * 26; r = (f - .34) * 1.4; } else y += Math.sin(f * 90) * .05; } }
          if (c === 1 || rv) O3.scale.setScalar(.0001); else O3.scale.setScalar(1); O3.position.set(LX[l], y, z); O3.rotation.set(r, 0, r * .5); O3.updateMatrix(); slab.setMatrixAt(a, O3.matrix); slab.setColorAt(a, e.D.kind === 'sky' ? RB[(i + l * 2 + 60) % 6] : c === 2 ? PAL.warn[(i + l) & 1] : Cc.copy(PAL[e.D.kind === 'city' ? 'city' : 'bridge'][i & 1])); a++;
        } for (const X of [-1.075, 1.075]) { const l = X < 0 ? 0 : 1; O3.rotation.set(0, 0, 0); O3.scale.setScalar(rv || e.D.kind === 'sky' || cellAt(i, l) || cellAt(i, l + 1) ? .0001 : 1); O3.position.set(X, .01, z); O3.updateMatrix(); dash.setMatrixAt(b++, O3.matrix); } }
        slab.instanceMatrix.needsUpdate = dash.instanceMatrix.needsUpdate = true; if (slab.instanceColor) slab.instanceColor.needsUpdate = true; for (const k of holes.keys()) { if (k < i0 - 2) holes.delete(k); else break; } for (const k of falls.keys()) { if (k < i0 * 3 - 6) falls.delete(k); else break; }
        for (const q of mods) { q.z += st.v * dt; if (q.z > SEG) q.z -= SEG * 4; const kd = segAt(Math.max(0, st.d - q.z)).D.kind; for (const n in q.k) { q.k[n].visible = n === kd; q.k[n].position.z = q.z; } }
        for (const r of rp) { r.position.z += st.v * dt * (D.kind === 'river' ? 1 : .8); if (r.position.z > 100) r.position.z -= 200; r.position.y = water.position.y; }
        const wy = D.kind === 'river' ? -.12 : D.kind === 'sky' ? -30 : -5; water.position.y += (wy - water.position.y) * Math.min(1, dt * 5);
        const bg = D.kind === 'bridge' ? g : segAt(st.d + 100); am.visible = bg.D.kind === 'bridge'; if (am.visible) { const c = bg.a + 118 + Math.max(0, Math.round((st.d - bg.a - 125) / 236)) * 236; am.position.z = -(c - st.d); if (c + 105 > bg.b + 10) am.visible = false; }
        const rs = segs.filter(s => s.D.kind === 'river' && s.b > st.d - 20)[0]; sights.forEach((m, i) => { if (!rs) { m.visible = false; return; } const [X, k, sc, r] = SG[i], z = -(rs.a + (rs.b - rs.a) * k - st.d); m.visible = z > -100 && z < 16; m.position.set(X, water.position.y, z); m.scale.setScalar(sc); m.rotation.y = r; });

        // 시간대, 카메라, 통통 튀는 차
        const nx = segs[g.n + 1], k = nx && !B ? clamp((st.d - g.b + 40) / 40, 0, 1) : 0; water.material.color.copy(Stage.mood(D.mood, nx ? nx.D.mood : D.mood, k)); scene.fog.near = 55; scene.fog.far = 125; ridges.forEach(r => { r.visible = D.kind !== 'sky'; });
        ledM.color.copy(RB[Math.floor(st.t * 3) % 6]); air.material.opacity += ((D.kind === 'sky' ? .9 : 0) - air.material.opacity) * Math.min(1, dt * 2); if (D.kind === 'sky') { const q = wg.attributes.position; for (let i = 0; i < q.count; i++) { let z = q.getZ(i) + st.v * dt * .7; if (z > 8) z -= 60; q.setZ(i, z); } q.needsUpdate = true; }
        st.sv += ((1 - st.sq) * 260 - st.sv * 15) * dt; st.sq = clamp(st.sq + st.sv * dt, .5, 1.5); const sc = st.sc = lerp(st.sc || 1, big ? 2.5 : 1, Math.min(1, dt * 7)); st.tilt *= Math.max(0, 1 - dt * 6);
        car.position.set(st.x, st.y + (st.on > 0 && st.y < .3 ? .35 : 0) + (D.kind === 'river' ? Math.sin(st.t * 6) * .07 : Math.abs(Math.sin(st.t * 18)) * .03), 0); car.scale.set(sc / Math.sqrt(st.sq), sc * st.sq, sc / Math.sqrt(st.sq)); car.rotation.set(clamp(st.vy * .035, -.4, .4) + (st.over ? st.over * 5 : 0), (st.x - LX[st.lane]) * .3, -(st.x - LX[st.lane]) * .17 - st.tilt * .14); car.visible = !(st.safe > 0 && !st.over && st.bub <= 0 && Math.floor(st.t * 12) % 2);
        tube.visible = D.kind === 'river'; flames.forEach(f => { f.visible = st.on > 0; f.scale.set(1, .8 + Math.random() * .7, 1); }); bubble.visible = st.bub > 0; bubble.position.set(st.x, st.y + .8, 0); pori.userData.tail.rotation.z = Math.sin(st.t * 16) * .5; pori.userData.head.rotation.z = st.tilt * -.25; du.head.rotation.z = st.tilt * -.2; wheel.rotation.z = st.tilt * .8; const cheer = st.y > 1.2 || st.on > 0; du.aL.rotation.x = lerp(du.aL.rotation.x, cheer ? -2.9 + Math.sin(st.t * 18) * .25 : -1.25, Math.min(1, dt * 12)); x.trail(st.x, st.y + .3, 1.6); if (pori.userData.cape) pori.userData.cape.rotation.x = .9 + Math.sin(st.t * 20) * .12;
        const rush = clamp((st.v - 12) / 14, 0, 1) * (st.on > 0 ? 1.6 : 1); streak.material.opacity = Math.min(.75, rush * .5); for (let i = 0; i < SN; i++) { const q = sd[i]; q.z += st.v * dt * 1.9; if (q.z > 9) q.z -= 78; O3.position.set(q.x, q.y, q.z); O3.rotation.set(0, 0, 0); O3.scale.set(1, 1, .6 + rush * 1.2); O3.updateMatrix(); streak.setMatrixAt(i, O3.matrix); } streak.instanceMatrix.needsUpdate = true;
        const wantF = st.on > 0 ? 76 : 60 + Math.min(5, st.stage); cam.fov += (wantF - cam.fov) * Math.min(1, dt * 4); st.cy = lerp(st.cy || 0, Math.max(0, st.y), Math.min(1, dt * 6)); const up = big ? 2.4 : B ? .6 : 0; st.up = lerp(st.up || 0, up, Math.min(1, dt * 3)); Stage.aim(0, 0, -6, -6, 15, 5); cam.position.set(st.x * .35, 6 + st.up + st.cy * .35, 11 + st.up); cam.lookAt(st.x * .25, (cam.aspect < .8 ? -.1 : 1.1) + st.cy * .4, -8); // 세로 화면에서는 버튼에 가리지 않게 차를 조금 위로
      },
    };
  },
};
