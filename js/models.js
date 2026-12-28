// 미니어처 모형들. 모두 앞(+z)을 봅니다.
const PEOPLE = {
  seungho: { name: '승호', skin: '#e6b08a', top: '#24315c', pants: '#565b66', shoe: '#e9e4da' },
  myeongja: { name: '명자', skin: '#f2c7a6', top: '#6d6e74', pants: '#2c2d33', shoe: '#8c3f3a' },
  jongseo: { name: '종서', skin: '#efb893', top: '#26282d', pants: '#8a7a5c', shoe: '#d8562f' },
  jongin: { name: '종인', skin: '#f3c4a4', top: '#ffffff', pants: '#3f62a0', shoe: '#e9e4da' },
};
// 귀 한 짝의 모양: 넓은 밑동에서 조금 올라갔다가 끝이 앞으로 접혀 내려오는 납작한 삼각형
const earShape = () => {
  const path = new T3.CatmullRomCurve3([[0, -.1, -.03], [0, .02, -.02], [0, .1, .02], [0, .11, .1], [0, .03, .19], [0, -.09, .245], [0, -.19, .265]].map(p => new T3.Vector3(...p))), N = 24, M = 16, P = [], I = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, c = path.getPoint(t), d = path.getTangent(t), w = .165 * Math.sqrt(Math.max(0, 1 - t ** 5)) * (1 - t * t * .62) + .002, h = .042 * Math.sqrt(Math.max(0, 1 - t ** 6)) + .002;
    for (let j = 0; j < M; j++) { const a = j / M * Math.PI * 2, u = Math.sin(a) * h; P.push(Math.cos(a) * w, c.y - d.z * u, c.z + d.y * u); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; I.push(a, a + M, b, b, a + M, b + M); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};
const Models = {
  person(key) {
    // 머리를 작게, 다리를 길게 한 어른 비율. 표정은 밝게 웃는 얼굴입니다.
    const p = PEOPLE[key], g = new T3.Group(), tee = key === 'jongseo' || key === 'jongin', wide = key === 'jongseo' ? 1.14 : key === 'myeongja' ? .9 : key === 'jongin' ? 1.04 : 1, HIP = .86;
    const body = new Toy().box(.66 * wide, .8, .4, .13, p.top, 0, HIP + .42, 0).box(.6 * wide, .2, .38, .07, p.pants, 0, HIP - .02, 0).cyl(.11, .13, .16, p.skin, 0, HIP + .86, 0);
    if (key === 'jongin') body.tor(.13, .03, '#e3e8f0', 0, HIP + .82, 0, 1.571);
    if (key === 'seungho') body.box(.035, .78, .03, .01, '#c9d62e', .05, HIP + .44, .2, 0, 0, .16).box(.42, .14, .34, .05, '#2c3a63', 0, HIP + .82, -.02);
    if (key === 'myeongja') body.box(.2, .5, .03, .01, '#1d1d21', 0, HIP + .58, .195).box(.11, .56, .05, .02, '#7e7f86', -.14, HIP + .54, .2, 0, 0, -.2).box(.11, .56, .05, .02, '#7e7f86', .14, HIP + .54, .2, 0, 0, .2);
    const H = new Toy(); H.ball(.36, p.skin, 0, 0, 0, .92, 1.06, .95).ball(.07, p.skin, -.34, -.02, 0).ball(.07, p.skin, .34, -.02, 0).ball(.05, new T3.Color(p.skin).offsetHSL(0, 0, -.07), 0, -.05, .345, .9, 1.1, 1);
    H.ball(.044, '#1c1718', -.125, .03, .32, 1, 1.25, .8).ball(.044, '#1c1718', .125, .03, .32, 1, 1.25, .8).ball(.014, '#ffffff', -.112, .05, .355).ball(.014, '#ffffff', .138, .05, .355).tor(.085, .017, '#a8322c', 0, -.125, .318, .3, 0, Math.PI + .35, Math.PI - .7).ball(.05, '#ff9d8a', -.2, -.09, .265, 1.1, .7, .4, 0).ball(.05, '#ff9d8a', .2, -.09, .265, 1.1, .7, .4);
    H.box(.11, .024, .02, .008, '#2b2321', -.125, .1, .33).box(.11, .024, .02, .008, '#2b2321', .125, .1, .33);
    if (key === 'seungho') H.ball(.365, '#22201f', 0, .05, -.06, .96, .95, .95).ball(.385, '#1c2850', 0, .15, -.02, 1, .72, 1).box(.5, .045, .34, .02, '#17213f', 0, .16, .37, .16);
    else if (key === 'myeongja') { const hc = ['#3d2722', '#4a302a', '#35211d'], R = makeRng(5); H.ball(.4, hc[0], 0, .07, -.09, 1, 1, .92); for (let i = 0; i < 34; i++) { const a = R() * 6.28, y = -.34 + R() * .8, r = Math.sqrt(Math.max(0, .21 - (y - .05) ** 2)) + .02, X = Math.sin(a) * r, Z = Math.cos(a) * r - .06; if (Z > .12 && y < .22) continue; H.ball(.1 + R() * .05, hc[i % 3], X, y + .04, Z); } [-.2, -.05, .1, .22].forEach((X, i) => H.ball(.09, hc[i % 3], X, .29 - Math.abs(X) * .3, .25)); H.tor(.09, .013, '#22242a', -.125, .03, .355).tor(.09, .013, '#22242a', .125, .03, .355).box(.07, .016, .016, .005, '#22242a', 0, .045, .37); }
    else if (key === 'jongseo') H.ball(.37, '#241d1b', 0, .03, -.05, 1, .92, .93).cyl(.27, .37, .28, '#79805f', 0, .3, 0, 0, 0, 0, 14).cyl(.37, .56, .12, '#6b7253', 0, .15, 0, 0, 0, 0, 14).ball(.1, '#191a1f', -.13, .32, .31, 1, .75, .4, -.3).ball(.1, '#191a1f', .13, .32, .31, 1, .75, .4, -.3).ball(.07, '#4d3a32', 0, -.27, .27, 1.1, .8, .6).box(.17, .024, .02, .008, '#4d3a32', 0, -.13, .335);
    else { // 이마를 덮은 검은 곱슬 앞머리
      H.ball(.385, '#17161b', 0, .08, -.065, .97, .99, .93); const c = ['#17161b', '#24222a', '#1d1c22'];
      [[-.27, .16, .19, .1], [-.2, .24, .245, .11], [-.08, .28, .275, .11], [.05, .27, .28, .115], [.17, .25, .25, .11], [.26, .17, .19, .1], [-.14, .37, .1, .13], [.02, .4, .08, .14], [.17, .36, .08, .13], [-.3, .05, .09, .08], [.3, .05, .09, .08], [0, .36, -.14, .16]].forEach(([X, y, Z, r], i) => H.ball(r, c[i % 3], X, y, Z, 1.15, .85, 1, 0, 0, i % 2 ? .5 : -.4));
      H.ball(.03, '#e88f86', 0, -.2, .322, 1.5, .55, .6);
    }
    const head = H.mesh(); head.position.y = HIP + 1.24;
    const leg = () => new Toy().box(.22 * wide, .78, .24, .07, p.pants, 0, -.38, 0).box(.2, .12, .36, .05, p.shoe, 0, -.78, .06).mesh();
    const arm = () => { if (!tee) return new Toy().box(.18, .68, .2, .07, p.top, 0, -.28, 0).ball(.085, p.skin, 0, -.68, 0).mesh();
      return new Toy().box(.2, .32, .22, .07, p.top, 0, -.12, 0).box(.14, .5, .15, .06, p.skin, 0, -.46, 0).ball(.085, p.skin, 0, -.74, 0).mesh(); };
    const aL = arm(), aR = arm(), lL = leg(), lR = leg(), sh = .42 * wide; aL.position.set(-sh, HIP + .72, 0); aR.position.set(sh, HIP + .72, 0); aL.rotation.z = -.1; aR.rotation.z = .1; lL.position.set(-.16, HIP - .02, 0); lR.position.set(.16, HIP - .02, 0);
    g.add(body.mesh(), head, aL, aR, lL, lR); g.scale.setScalar({ jongseo: 1.03, jongin: 1.03, seungho: .97, myeongja: .87 }[key]);
    g.userData = { head, aL, aR, lL, lR, HIP, walk(t, k = 1) { const s = Math.sin(t) * .62 * k; lL.rotation.x = s; lR.rotation.x = -s; aL.rotation.x = -s * .8; aR.rotation.x = s * .8; g.position.y = (g.userData.y || 0) + Math.abs(Math.cos(t)) * .06 * k; }, sit() { lL.rotation.x = lR.rotation.x = -1.45; } };
    return g;
  },

  fori(wear = Closet.wear) {
    // 크림색 털, 넓은 볼, 활짝 웃는 입, 접힌 귀, 짙은 가슴줄
    const W = '#f6e8c8', L1 = '#fcf4e0', C = '#ecd3a0', E = '#e3bf8d', K = '#33353b', g = new T3.Group(), PI = Math.PI;
    const b = new Toy().ball(.33, W, 0, .78, .28, 1, 1.08, 1.05).ball(.33, W, 0, .79, -.12, .92, .95, 1.5).ball(.3, C, 0, .87, -.16, .8, .78, 1.6).ball(.31, W, 0, .77, -.5, .98, 1, 1).ball(.3, L1, 0, .66, -.05, .85, .7, 1.7).ball(.25, W, 0, 1.02, .42, 1, 1.15, .95);
    // 목과 가슴의 복슬복슬한 털
    for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 3.6; b.ball(.1, i % 2 ? L1 : '#f9efd8', Math.sin(a) * .255, .83 + (i % 2) * .025, .42 + Math.cos(a) * .2, .92, 1.75, .62, -.3 * Math.cos(a), a, Math.sin(a) * .3); }
    b.ball(.2, L1, 0, .8, .5, 1.05, 1.15, .72);
    b.tor(.285, .026, '#a5552f', 0, 1.01, .44, -1.3, 0, 0).ball(.036, '#d8a13a', .06, .895, .725); // 목줄
    b.add(geo('strap', () => new T3.TorusGeometry(.4, .036, 8, 32)), K, 0, .82, .255, -1.2, 0, 0, .86, 1, 1).box(.08, .28, .036, .012, K, 0, .54, .59, .5).tor(.328, .034, K, 0, .8, -.06, 0, 0, 0).box(.12, .06, .07, .02, '#8b8f99', 0, .665, .645, -.1); // 가슴줄
    const H = new Toy().ball(.34, W, 0, .04, -.01, 1.06, .96, .95).ball(.2, W, -.19, -.1, .06, 1, 1.05, .95).ball(.2, W, .19, -.1, .06, 1, 1.05, .95);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) H.ball(.09, i % 2 ? L1 : W, s * (.345 - i * .06), -.13 - i * .055, .02 + i * .025, .62, 1.35, .8, 0, 0, s * (.5 - i * .1));
    H.ball(.185, L1, 0, -.085, .27, 1.12, .78, .95).ball(.1, '#ddcfb2', 0, -.05, .375, 1.15, .85, .75).ball(.076, '#2b2220', 0, -.005, .44, 1.25, .92, .75).ball(.018, '#b9a9a2', -.025, .035, .488, 1.5, .8, .6);
    H.ball(.16, '#5a201c', 0, -.19, .27, 1.05, .72, .82).ball(.15, W, 0, -.285, .2, 1.05, .6, .95).ball(.085, '#f08c84', 0, -.245, .375, .95, 1.25, .42, -.25).box(.01, .14, .012, .004, '#cf6a66', 0, -.235, .413, -.25); // 활짝 벌린 입과 혀
    for (const s of [-1, 1]) H.tor(.13, .014, '#3a2420', s * .115, -.075, .335, .22, s * .5, s > 0 ? -PI / 2 - .55 : PI - .15, PI / 2 + .7); // 웃는 입꼬리
    for (const s of [-1, 1]) H.ball(.056, '#8a6a4a', s * .145, .075, .272, 1.08, 1.05, .7).ball(.049, '#1d1512', s * .145, .075, .285, 1, 1.08, .8).ball(.015, '#ffffff', s * .145 + .015, .096, .322).ball(.05, '#efdcb2', s * .125, .185, .272, 1.1, .5, .4, -.5, 0, s * -.25);
    const h0 = H.parts.length, b0 = b.parts.length; Closet.dress(wear, H, b); const fit = new T3.Matrix4().makeScale(.84, .84, .84); for (let i = h0; i < H.parts.length; i++) H.parts[i][2].premultiply(fit); const fb = new T3.Matrix4().makeScale(.84, .84, .84).setPosition(0, .27, .07); for (let i = b0; i < b.parts.length; i++) b.parts[i][2].premultiply(fb);
    const head = H.mesh(); head.position.set(0, 1.32, .62);
    // 귀는 한쪽에 하나씩, 따로 움직입니다. flap(k): 0이면 평소, 1이면 옆으로 활짝 펴집니다.
    const ears = [-1, 1].map(s => { const m = new Toy().add(geo('ear', earShape), E).mesh(); m.position.set(s * .23, .25, -.02); m.rotation.order = 'ZYX'; m.rotation.y = s * .62; head.add(m); return m; });
    const flap = k => ears.forEach((m, i) => { const s = i ? 1 : -1; m.rotation.z = s * (-.12 + k * .6); m.scale.setScalar(1 + Math.max(0, k) * .12); }); flap(0);
    const tail = new Toy().ball(.1, W, 0, .03, -.04).ball(.125, W, 0, .13, -.15).ball(.15, W, 0, .27, -.22).ball(.145, L1, 0, .41, -.19).ball(.11, L1, 0, .5, -.09).mesh(); tail.position.set(0, .9, -.74);
    const leg = () => new Toy().cyl(.115, .08, .56, W, 0, -.25, 0, 0, 0, 0, 10).ball(.1, L1, 0, -.52, .04, 1, .65, 1.3).mesh();
    const L = [[-.17, .34], [.17, .34], [-.17, -.52], [.17, -.52]].map(([X, Z]) => { const l = leg(); l.position.set(X, .56, Z); g.add(l); return l; }); g.add(b.mesh(), head, tail);
    let cp = null; const CP = { cape: ['#ff4030', '#ffd21f'], capeb: ['#2b7bff', '#ffffff'], capeg: ['#ffc928', '#ff7a1f'] }[wear.back]; if (CP) { cp = new Toy().box(.5, .04, .85, .02, CP[0], 0, 0, -.42).box(.52, .045, .1, .02, CP[1], 0, 0, -.82).mesh(); cp.position.set(0, 1.12, .26); cp.rotation.x = .2; g.add(cp); }
    g.userData = { head, tail, L, ears, flap, cape: cp, walk(t, k = 1) { L.forEach((l, i) => l.rotation.x = Math.sin(t + (i === 0 || i === 3 ? 0 : Math.PI)) * .65 * k); tail.rotation.z = Math.sin(t * 1.7) * .4; head.position.y = 1.32 + Math.sin(t * 2) * .025 * k; } };
    return g;
  },

  // 하늘처럼 밝은 배경에서도 또렷하게 보이도록 둘레에 갈색 테두리를 두릅니다.
  outline(g, w = .028, c = '#6b3f24') {
    const mat = new T3.MeshBasicMaterial({ color: lin(c), side: T3.BackSide, fog: false }); mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(3)};`); };
    const l = []; g.traverse(o => { if (o.isMesh) l.push(o); }); for (const m of l) { const e = new T3.Mesh(m.geometry, mat); e.userData.edge = true; m.add(e); } return g;
  },

  // 간식 네 가지: 감자, 고구마, 닭안심, 찐계란
  snack(kind, s = 1) {
    const t = new Toy();
    if (kind === 'potato') { t.ball(.25, '#e2b25e', 0, 0, 0, 1.2, .92, .9).ball(.2, '#ecc277', .08, .07, .06, 1, .8, .8); for (const [a, b, c] of [[-.16, .1, .19], [.12, -.08, .2], [.2, .12, .13], [-.05, -.14, .17]]) t.ball(.028, '#a87832', a, b, c); }
    if (kind === 'sweet') { t.ball(.2, '#a83a6e', -.05, 0, 0, 1.55, .85, .85, 0, 0, .5).cone(.12, .24, '#a83a6e', -.33, -.18, 0, 0, 0, 2.07, 10).ball(.165, '#ffc23d', .17, .1, 0, .55, 1, 1, 0, 0, .5).ball(.12, '#ffdb7a', .215, .125, 0, .4, 1, 1, 0, 0, .5); }
    if (kind === 'chicken') { t.ball(.24, '#f7d3ae', -.08, -.03, 0, 1.15, .85, .8, 0, 0, .35).ball(.17, '#f7d3ae', .15, .07, 0, 1.4, .75, .8, 0, 0, .35).ball(.09, '#fff0de', .2, .12, .09, 1.4, .5, .5, 0, 0, .35); for (let i = 0; i < 3; i++) t.box(.04, .24, .05, .015, '#b5713c', -.19 + i * .14, -.06 + i * .05, .175 - i * .015, 0, 0, -.35); }
    if (kind === 'egg') { t.ball(.23, '#ffffff', 0, 0, 0, .92, 1.2, .92).ball(.2, '#ffffff', 0, -.02, .1, .9, 1.1, .5).ball(.115, '#ffb21f', 0, -.03, .185, 1, 1, .45); }
    const m = t.mesh(); m.scale.setScalar(s); return m;
  },
  star(s = 1) { const t = new Toy(); for (let i = 0; i < 5; i++) t.cone(.13, .34, '#ffcf33', Math.sin(i * 1.2566) * .2, Math.cos(i * 1.2566) * .2, 0, 0, 0, -i * 1.2566, 4); const m = t.ball(.2, '#ffcf33', 0, 0, 0, 1, 1, .5).mesh(); m.scale.setScalar(s); return m; },
  heart() { return new Toy().ball(.22, '#ff4a5e', -.14, .1, 0, 1, 1, .7).ball(.22, '#ff4a5e', .14, .1, 0, 1, 1, .7).cone(.31, .46, '#ff4a5e', 0, -.16, 0, Math.PI, 0, 0).mesh(); },
  magnet() { return new Toy().tor(.26, .1, '#e8412f', 0, 0, 0, 0, 0, 0, Math.PI).box(.2, .22, .2, .03, '#e8412f', -.26, -.08, 0).box(.2, .22, .2, .03, '#e8412f', .26, -.08, 0).box(.2, .12, .2, .03, '#ffffff', -.26, -.24, 0).box(.2, .12, .2, .03, '#ffffff', .26, -.24, 0).mesh(); },
  tree(c = '#5f8a4c', s = 1, kind = 0) {
    const t = new Toy().cyl(.07, .12, 1, '#6d4c38', 0, .5, 0, 0, 0, 0, 7), c2 = new T3.Color(c).offsetHSL(.015, 0, .05), c3 = new T3.Color(c).offsetHSL(-.01, 0, -.05);
    if (kind === 1) for (let i = 0; i < 4; i++) t.cone(.78 - i * .15, .85, [c3, c, c, c2][i], 0, .95 + i * .5, 0, 0, i * .7, 0, 7);
    else if (kind === 2) for (let i = 0; i < 5; i++) t.ball(.42 - i * .035, [c3, c, c2][i % 3], Math.sin(i * 2) * .1, 1 + i * .42, Math.cos(i * 2) * .1, 1, 1.05, 1, 0, i, 0); // 길쭉한 가로수
    else t.ball(.6, c, 0, 1.45, 0, 1, .9, 1, .2, .4, 0).ball(.42, c2, .38, 1.35, .18, 1, .9, 1).ball(.42, c3, -.36, 1.3, .1).ball(.4, c2, .02, 1.9, -.06, 1, .85, 1);
    const m = t.mesh(); m.scale.setScalar(s); return m;
  },
  car(kind, color) {
    const t = new Toy();
    if (kind === 'truck') {
      t.box(1.5, .3, 3.3, .1, '#3c4048', 0, .42, 0).box(1.5, 1.05, 1, .18, color, 0, 1, -1.1).box(1.52, .36, .7, .08, '#bfe6f5', 0, 1.18, -1.25).box(1.55, .5, 2.05, .06, '#ece7da', 0, .8, .55);
      t.ball(.3, '#d2a35c', -.35, 1.15, .1).ball(.3, '#c59450', .3, 1.12, .5).ball(.32, '#d2a35c', -.2, 1.15, .95).ball(.27, '#b98645', .32, 1.15, -.05).ball(.27, '#c59450', .3, 1.12, 1.1);
    } else if (kind === 'bus') {
      t.box(1.6, 1.6, 3.7, .1, color, 0, 1.12, 0).box(1.63, .48, 3.3, .08, '#23303f', 0, 1.42, 0).box(1.35, .55, .1, .04, '#2c3b4c', 0, 1.4, 1.83).box(1.64, .1, 3.72, .04, '#ffffff', 0, .82, 0);
    } else {
      t.box(1.45, .46, 2.8, .12, color, 0, .56, 0).box(1.2, .5, 1.45, .16, color, 0, .98, .12).box(1.28, .32, 1.2, .1, '#27394b', 0, 1.06, .1).box(1.02, .34, 1.53, .1, '#a9dbee', 0, 1.05, .1);
    }
    const L = kind === 'car' ? 1.33 : kind === 'bus' ? 1.84 : 1.63;
    t.box(.28, .16, .08, .03, '#e52f2f', -.48, .66, L).box(.28, .16, .08, .03, '#e52f2f', .48, .66, L).box(.28, .16, .08, .03, '#fff3c0', -.48, .62, -L).box(.28, .16, .08, .03, '#fff3c0', .48, .62, -L).box(.44, .16, .06, .02, '#ffffff', 0, .5, L);
    for (const x of [-.68, .68]) for (const z of [-L * .6, L * .6]) t.cyl(.3, .3, .24, '#23252a', x, .3, z, 0, 0, Math.PI / 2).cyl(.15, .15, .27, '#d5d8dc', x, .3, z, 0, 0, Math.PI / 2);
    return t.mesh();
  },
  // 물고기. t는 FISH 표의 한 줄 [이름, …, 몸색, 배색, 무늬색, 키, 무늬]
  fish(f) {
    const t = new Toy(), [c1, c2, c3] = f.col, T = f.tall, l = f.long || 1;
    if (f.junk) return t.cyl(.22, .22, .8, '#9fc8cf', 0, 0, 0, 0, 0, 1.57, 10).cyl(.09, .2, .22, '#b8dbe0', .5, 0, 0, 0, 0, -1.57, 10).cyl(.1, .1, .1, '#c8503a', .64, 0, 0, 0, 0, 1.57, 10).box(.3, .01, .45, .004, '#d7c58c', 0, .22, 0).mesh();
    if (f.chest) return t.box(1, .5, .65, .05, '#7a4e30', 0, -.05, 0).cyl(.33, .33, 1, '#8a5a38', 0, .2, 0, 0, 0, 1.57, 12).box(1.04, .08, .69, .02, '#d9a93c', 0, .18, 0).box(.18, .22, .08, .02, '#e8bd4e', 0, .12, .35).mesh();
    if (f.eel) { for (let i = 0; i < 11; i++) t.ball(.17 - Math.max(0, i - 5) * .018, i % 2 ? c1 : c3, .85 - i * .19, Math.sin(i * .8) * .12, 0, 1.1, 1, .8); return t.ball(.03, '#101418', .95, .06, .11).ball(.03, '#101418', .95, .06, -.11).mesh(); }
    t.ball(.46, c1, 0, .02, 0, 1.75 * l, T, .5).ball(.42, c2, .04, -.09, 0, 1.68 * l, T * .84, .5).ball(.26, c1, .62 * l, .02, 0, 1.15, T * .85, .62);
    t.cone(.3, .56, c3, -.98 * l, .15, 0, 0, 0, -1.95, 4).cone(.3, .56, c3, -.98 * l, -.15, 0, 0, 0, -1.2, 4).cone(.3, .5, c3, -.05, .46 * T, 0, 0, 0, .7, 4).cone(.16, .32, c3, -.28, -.42 * T, 0, 0, 0, 2.5, 4);
    for (const z of [-1, 1]) {
      t.ball(.06, '#efe6c8', .74 * l, .08, z * .13).ball(.035, '#101418', .76 * l, .08, z * .17).cone(.12, .3, c3, .28, -.12, z * .24, z * .5, 0, 1.9, 4);
      if (f.pat === 'line') for (let i = 0; i < 6; i++) t.ball(.07, c3, -.5 + i * .19, .04, z * .215, 1.3, .7, .3);
      if (f.pat === 'spot') for (let i = 0; i < 12; i++) t.ball(.05 + (i % 3) * .018, c3, -.6 + (i * .37 % 1.15), -.1 + (i * .61 % .36), z * .2, 1, 1, .35);
      if (f.pat === 'bar') for (let i = 0; i < 5; i++) t.box(.05, .44 * T, .02, .008, c3, -.4 + i * .18, .05, z * .215);
      if (f.pat === 'whisker') t.cyl(.012, .02, .42, c3, .92 * l, -.12, z * .16, z * .7, 0, -1, 5);
    }
    return t.mesh();
  },
};
