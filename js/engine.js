// 미니어처 세트를 그리는 엔진: 장난감 조각을 합쳐 하나의 모형으로 만들고,
// 접사 사진처럼 위아래를 흐리게 처리합니다(틸트 시프트).
const T3 = THREE;
const lin = c => new T3.Color(c).convertSRGBToLinear();
// 장난감처럼 또렷하고 산뜻한 색으로 맞춥니다.
const hsl = {}, vivid = c => { const k = new T3.Color(c); k.getHSL(hsl); return k.setHSL(hsl.h, Math.min(1, hsl.s * (hsl.s > .12 ? 1.22 : 1)), Math.min(1, hsl.l * 1.03 + .015)).convertSRGBToLinear(); };
const indexed = g => { const n = g.attributes.position.count, i = new Uint16Array(n); for (let k = 0; k < n; k++) i[k] = k; g.setIndex(new T3.BufferAttribute(i, 1)); return g; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const makeRng = seed => () => {
  seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const Made = []; // 이번 화면에서 만든 모형. 화면이 바뀌면 지웁니다.
const geoCache = {};
const geo = (k, f) => geoCache[k] || (geoCache[k] = f());
function roundBox(w, h, d, r) {
  return geo(`b${w},${h},${d},${r}`, () => {
    r = Math.min(r, w / 2, h / 2, d / 2) * .999;
    const sg = r > .045 ? 5 : 3; // 작은 모서리는 조각 수를 줄여 느린 휴대폰을 돕습니다.
    const g = new T3.BoxGeometry(1, 1, 1, sg, sg, sg), p = g.attributes.position, n = g.attributes.normal;
    const step = (i, H) => (sg === 5 ? [-H, -H + r * .5, -H + r, H - r, H - r * .5, H] : [-H, -H + r, H - r, H])[Math.round((i + .5) * sg)];
    const a = new T3.Vector3(), b = new T3.Vector3();
    for (let i = 0; i < p.count; i++) {
      a.set(step(p.getX(i), w / 2), step(p.getY(i), h / 2), step(p.getZ(i), d / 2));
      b.set(clamp(a.x, -w / 2 + r, w / 2 - r), clamp(a.y, -h / 2 + r, h / 2 - r), clamp(a.z, -d / 2 + r, d / 2 - r));
      a.sub(b).normalize(); n.setXYZ(i, a.x, a.y, a.z); a.multiplyScalar(r).add(b); p.setXYZ(i, a.x, a.y, a.z);
    }
    return g;
  });
}
const toyMat = new T3.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0 });
const glowMat = new T3.MeshBasicMaterial({ vertexColors: true }); // 창문, 가로등, 간판 불빛

class Toy {
  constructor() { this.parts = []; }
  add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const m = new T3.Matrix4().compose(new T3.Vector3(x, y, z),
      new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz)), new T3.Vector3(sx, sy, sz));
    this.parts.push([g, vivid(color), m]); return this;
  }
  box(w, h, d, r, c, x, y, z, rx, ry, rz) { return this.add(roundBox(w, h, d, r), c, x, y, z, rx, ry, rz); }
  ball(r, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    return this.add(geo(r > .3 ? 'sL' : 'sS', () => indexed(new T3.IcosahedronGeometry(1, r > .3 ? 3 : 2))), c, x, y, z, rx, ry, rz, r * sx, r * sy, r * sz);
  }
  cyl(r1, r2, h, c, x, y, z, rx, ry, rz, n = 12) { return this.add(geo(`c${r1},${r2},${h},${n}`, () => new T3.CylinderGeometry(r1, r2, h, n)), c, x, y, z, rx, ry, rz); }
  cone(r, h, c, x, y, z, rx, ry, rz, n = 7) { return this.cyl(.001, r, h, c, x, y, z, rx, ry, rz, n); }
  tor(r, t, c, x, y, z, rx, ry, rz, arc = Math.PI * 2) { return this.add(geo(`t${r},${t},${arc}`, () => new T3.TorusGeometry(r, t, 8, 26, arc)), c, x, y, z, rx, ry, rz); }
  mesh(mat = toyMat) {
    let nv = 0, ni = 0;
    for (const [g] of this.parts) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
    let v = 0, k = 0; const a = new T3.Vector3(), nm = new T3.Matrix3();
    for (const [g, c, m] of this.parts) {
      const p = g.attributes.position, n = g.attributes.normal; nm.getNormalMatrix(m);
      for (let i = 0; i < g.index.count; i++) I[k++] = g.index.getX(i) + v;
      for (let i = 0; i < p.count; i++, v++) {
        a.fromBufferAttribute(p, i).applyMatrix4(m).toArray(P, v * 3);
        a.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray(N, v * 3);
        C[v * 3] = c.r; C[v * 3 + 1] = c.g; C[v * 3 + 2] = c.b;
      }
    }
    const G = new T3.BufferGeometry();
    G.setAttribute('position', new T3.BufferAttribute(P, 3)); G.setAttribute('normal', new T3.BufferAttribute(N, 3));
    G.setAttribute('color', new T3.BufferAttribute(C, 3)); G.setIndex(new T3.BufferAttribute(I, 1)); Made.push(G);
    const M = new T3.Mesh(G, mat); M.castShadow = M.receiveShadow = true; return M;
  }
}
const group = (...c) => { const g = new T3.Group(); c.forEach(x => g.add(x)); return g; };

// 글자·아이콘 팻말
function icon(c, name, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = c.lineCap = 'round';
  if (name === 'pee') {
    c.fillStyle = '#ffc928'; c.strokeStyle = '#a86a00'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(0, -44); c.bezierCurveTo(14, -18, 32, -2, 32, 16); c.arc(0, 14, 32, 0, Math.PI); c.bezierCurveTo(-32, -2, -14, -18, 0, -44); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(0, 14, 19, 1.9, 2.9); c.stroke();
  } else if (name === 'bark') {
    c.fillStyle = '#ff7a2e'; c.strokeStyle = '#17224d'; c.lineWidth = 6; c.beginPath(); c.moveTo(-42, -14); c.lineTo(-18, -14); c.lineTo(8, -36); c.lineTo(8, 36); c.lineTo(-18, 14); c.lineTo(-42, 14); c.closePath(); c.fill(); c.stroke();
    c.lineWidth = 8; for (const r of [18, 34]) { c.beginPath(); c.arc(10, 0, r, -.8, .8); c.stroke(); }
  } else {
    c.fillStyle = '#9a5b2c'; c.strokeStyle = '#5b3112'; c.lineWidth = 6;
    c.beginPath(); c.ellipse(0, 28, 40, 16, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 7, 29, 14, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-17, -10); c.bezierCurveTo(-16, -26, 6, -24, 2, -44); c.bezierCurveTo(22, -34, 24, -12, 14, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-11, 7, 5, 0, 7); c.arc(11, 7, 5, 0, 7); c.fill();
  }
  c.restore();
}
function label(draw, w, h, sw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new T3.CanvasTexture(cv); t.encoding = T3.sRGBEncoding;
  const s = new T3.Sprite(new T3.SpriteMaterial({ map: t, depthTest: true, fog: false })); s.scale.set(sw, sw * h / w, 1); return s;
}
const textSign = (txt, bg = '#ff4b3e', fg = '#ffffff', sw = 1.6) => label((c, w, h) => {
  c.fillStyle = bg; c.beginPath(); rr(c, 4, 4, w - 8, h - 8, 8); c.fill(); c.strokeStyle = fg; c.lineWidth = 6; c.stroke();
  c.fillStyle = fg; c.font = `60px 'Black Han Sans', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4, w - 36);
}, 300, 110, sw);
function rr(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

const Stage = (() => {
  let ren, rt, quad, qs, qc, w = 1, h = 1, slow = 0, seen = 0, tier = 0; try { tier = +sessionStorage.getItem('fori-tier') || ((navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4 && /Android/.test(navigator.userAgent) ? 1 : 0); } catch {}
  const S = { camera: new T3.PerspectiveCamera(45, 1, .1, 260), scene: null, focus: .5, blur: 1, stop: 0, ok: true };
  const skyMat = new T3.ShaderMaterial({
    side: T3.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T3.Color() }, b: { value: new T3.Color() }, sc: { value: new T3.Color('#ffb070') }, sd: { value: new T3.Vector3(.3, .16, -1).normalize() } },
    vertexShader: 'varying float y;varying vec3 p;void main(){p=normalize(position);y=p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 a,b,sc,sd;varying float y;varying vec3 p;void main(){float d=max(dot(normalize(p),sd),0.);vec3 c=mix(b,a,smoothstep(-.03,.6,y));c+=sc*(pow(d,40.)*.12+smoothstep(.9972,.9978,d)*.6);gl_FragColor=vec4(c,1.);}',
  });
  S.init = canvas => {
    try { ren = new T3.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { S.ok = false; return; }
    ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFSoftShadowMap; ren.outputEncoding = T3.sRGBEncoding;
    qs = new T3.Scene(); qc = new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    quad = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { t: { value: null }, px: { value: new T3.Vector2() }, f: { value: .5 }, r: { value: 1 }, tm: { value: 0 }, sh: { value: new T3.Color('#2a3a5a') }, hi: { value: new T3.Color('#ffdca8') }, st: { value: 1.1 } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D t;uniform vec2 px;uniform float f,r,tm,st;uniform vec3 sh,hi;varying vec2 v;
      void main(){float k=smoothstep(.17,.52,abs(v.y-f))*r;vec3 c=texture2D(t,v).rgb;
        if(k>.02){float n=1.;for(int i=1;i<20;i++){float a=float(i)*2.39996;float q=sqrt(float(i)/19.)*k;c+=texture2D(t,v+vec2(cos(a),sin(a))*q*px).rgb;n+=1.;}c/=n;}
        vec3 g=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.39996;float q=sqrt((float(i)+.5)/12.)*3.4;g+=max(texture2D(t,v+vec2(cos(a),sin(a))*q*px).rgb-.68,0.);}c+=g*.05;
        float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,st);c=mix(c,c*c*(3.-2.*c),.18);gl_FragColor=vec4(c,1.);}`,
    }));
    quad.frustumCulled = false; qs.add(quad); S.ren = ren; S.fresh();
  };
  S.fresh = () => {
    if (S.scene) S.scene.traverse(o => {
      if (o.geometry && o.geometry.userData.own) o.geometry.dispose();
      if (o.isSprite) { o.material.map && o.material.map.dispose(); o.material.dispose(); }
    });
    Made.splice(0).forEach(g => g.dispose());
    const s = S.scene = new T3.Scene();
    S.sky = new T3.Mesh(new T3.SphereGeometry(200, 24, 16), skyMat); S.sky.geometry.userData.own = true; S.sky.frustumCulled = false; S.sky.renderOrder = -1;
    S.hemi = new T3.HemisphereLight(0xffffff, 0xffffff, .62);
    S.sun = new T3.DirectionalLight(0xffffff, .72); S.sun.castShadow = tier < 2;
    const c = S.sun.shadow.camera; c.left = c.bottom = -11; c.right = c.top = 11; c.near = 1; c.far = 60;
    S.sun.shadow.mapSize.set(1024, 1024); S.sun.shadow.bias = -.0012; S.sun.shadow.normalBias = .07; S.sun.shadow.radius = 3;
    s.add(S.sky, S.hemi, S.sun, S.sun.target); s.fog = new T3.Fog(0xffffff, 40, 120);
    S.setSky('#5cc3ea', '#d9f3f7'); S.light('#fff1d6', '#a9c98f', .72, .62); S.aim(0, 0, 0); S.focus = .5; S.blur = 1;
    S.camera.fov = 45; S.camera.up.set(0, 1, 0);
    bits = new T3.InstancedMesh(roundBox(.16, .16, .16, .04), new T3.MeshStandardMaterial({ roughness: .5 }), 160); bits.frustumCulled = false; bits.count = 0; s.add(bits); flying = []; shakeK = 0; S.stop = 0; ridges = []; S.sunAt(.3, .16, -1); S.mood('day'); return s;
  };
  // 색종이 조각 터뜨리기와 화면 흔들기
  let bits, flying = [], shakeK = 0; const bm = new T3.Object3D(), bc = new T3.Color();
  S.burst = (x, y, z, n = 14, cols = ['#ffcf33', '#ff6a5c', '#4fc3f7', '#7ddb6a', '#ffffff'], pow = 5) => {
    for (let i = 0; i < n && flying.length < 160; i++) { const a = Math.random() * 6.28, p = pow * (.4 + Math.random() * .6); flying.push({ x, y, z, vx: Math.cos(a) * p * .6, vy: p * .9 + 1, vz: Math.sin(a) * p * .6, r: Math.random() * 6, c: cols[i % cols.length], t: .9 + Math.random() * .4 }); }
  };
  S.shake = k => { shakeK = Math.max(shakeK, k); };
  S.fx = dt => {
    flying = flying.filter(b => (b.t -= dt) > 0); bits.count = flying.length; shakeK = Math.max(0, shakeK - dt * 1.6);
    flying.forEach((b, i) => { b.vy -= 13 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; bm.position.set(b.x, b.y, b.z); bm.rotation.set(b.r + b.t * 9, b.t * 7, 0); bm.scale.setScalar(Math.min(1, b.t * 3)); bm.updateMatrix(); bits.setMatrixAt(i, bm.matrix); bits.setColorAt(i, bc.copy(lin(b.c))); });
    bits.instanceMatrix.needsUpdate = true; if (bits.instanceColor) bits.instanceColor.needsUpdate = true;
  };
  S.setSky = (top, bot) => { skyMat.uniforms.a.value.set(top); skyMat.uniforms.b.value.set(bot); S.scene.fog.color.copy(lin(bot)); };
  // 하루의 분위기. 두 시간대를 섞어 하늘, 빛, 산 능선, 창문 불빛을 한 번에 바꿉니다.
  const MOOD = {
    dawn: { a: '#4fb4ff', b: '#ffe6d2', d: '#63c07f', s: '#fff0cf', g: '#c9e2c0', w: '#3fc4e8', si: .7, hi: .6, lit: .8, sh: '#ffffff' },
    day: { a: '#1e90ff', b: '#c4f0ff', d: '#3fae62', s: '#fffbe6', g: '#c4e6b4', w: '#1fb2ea', si: .74, hi: .58, lit: .8, sh: '#ffffff' },
    dusk: { a: '#ff7d7a', b: '#ffe3a0', d: '#b0579f', s: '#fff0c0', g: '#ffd0b0', w: '#8f86f5', si: .7, hi: .6, lit: 1.05, sh: '#ffffff' },
    night: { a: '#2b2ba8', b: '#8a63ea', d: '#4038a4', s: '#dfe2ff', g: '#a99cf0', w: '#3f56da', si: .56, hi: .62, lit: 1.2, sh: '#ffffff' },
    rain: { a: '#5d9fd0', b: '#cbe7f0', d: '#4f9a86', s: '#f2f8ff', g: '#b8d6cc', w: '#3fa0cc', si: .5, hi: .66, lit: 1, sh: '#ffffff' },
  };
  const ca = new T3.Color(), cb = new T3.Color(), cc = new T3.Color(), mx = (x, y, k) => ca.set(x).lerp(cb.set(y), k);
  let ridges = [];
  S.mood = (m, n = m, k = 0) => {
    const A = MOOD[m], B = MOOD[n]; S.setSky(mx(A.a, B.a, k), cc.copy(mx(A.b, B.b, k))); const bot = cc.clone(), dark = mx(A.d, B.d, k).clone();
    S.sun.color.copy(mx(A.s, B.s, k)).convertSRGBToLinear(); S.hemi.color.set('#e6eefc').convertSRGBToLinear(); S.hemi.groundColor.copy(mx(A.g, B.g, k)).convertSRGBToLinear(); S.sun.intensity = lerp(A.si, B.si, k) * 1.12; S.hemi.intensity = lerp(A.hi, B.hi, k);
    skyMat.uniforms.sc.value.copy(mx(A.s, B.s, k)); glowMat.color.setScalar(lerp(A.lit, B.lit, k)); quad && quad.material.uniforms.sh.value.copy(mx(A.sh, B.sh, k));
    for (const r of ridges) r.material.color.copy(bot).lerp(dark, .3 + r.userData.k * .7).convertSRGBToLinear(); return mx(A.w, B.w, k).clone().convertSRGBToLinear();
  };
  // 겹겹이 멀어지는 산 능선. peak는 봉의산처럼 솟은 봉우리 [위치, 높이, 폭]
  S.ridge = ({ z = -70, y = -4, h = 7, k = .5, seed = 1, w = 200, peak }) => {
    const n = 70, P = [], I = []; for (let i = 0; i <= n; i++) { const X = (i / n - .5) * w; let H = h * (.55 + .22 * Math.sin(X * .06 + seed) + .16 * Math.sin(X * .15 + seed * 2.3) + .07 * Math.sin(X * .41 + seed * 5)); if (peak) H += peak[1] * Math.exp(-(((X - peak[0]) / peak[2]) ** 2)); P.push(X, y - 30, 0, X, y + H, 0); if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const G = new T3.BufferGeometry(); G.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); G.setIndex(I); Made.push(G); const m = new T3.Mesh(G, new T3.MeshBasicMaterial({ fog: false })); m.position.z = z; m.userData.k = k; m.frustumCulled = false; S.scene.add(m); ridges.push(m); return m;
  };
  S.sunAt = (x, y, z) => skyMat.uniforms.sd.value.set(x, y, z).normalize();
  S.light = (sun, ground, i, h) => { S.sun.color.copy(lin(sun)); S.hemi.color.copy(lin('#eef6ff')); S.hemi.groundColor.copy(lin(ground)); S.sun.intensity = i; S.hemi.intensity = h; };
  S.aim = (x, y, z, dx = -9, dy = 10, dz = 8) => { S.sun.position.set(x + dx, y + dy, z + dz); S.sun.target.position.set(x, y, z); };
  S.size = (W, H) => {
    w = Math.max(W, 2); h = Math.max(H, 2); if (!ren) return;
    const d = Math.min(devicePixelRatio || 1, [2, 1.4, 1, .75][tier], Math.sqrt([2.6e6, 1.5e6, 9e5, 5e5][tier] / (w * h)));
    ren.setPixelRatio(d); ren.setSize(w, h, false); if (rt) rt.dispose();
    const o = { minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, format: T3.RGBAFormat, encoding: T3.sRGBEncoding };
    const Ty = ren.capabilities.isWebGL2 ? T3.WebGLMultisampleRenderTarget : T3.WebGLRenderTarget;
    rt = new Ty(Math.round(w * d), Math.round(h * d), o);
    quad.material.uniforms.t.value = rt.texture; quad.material.uniforms.px.value.set(9 / w, 9 / h);
  };
  S.render = () => {
    if (!ren) return;
    const c = S.camera; c.aspect = w / h; c.updateProjectionMatrix(); S.sky.position.copy(c.position);
    const jx = Math.sin(performance.now() * .07) * shakeK * .22, jy = Math.cos(performance.now() * .09) * shakeK * .16; c.position.x += jx; c.position.y += jy;
    if (tier < 2) {
      quad.material.uniforms.f.value = S.focus; quad.material.uniforms.tm.value = performance.now() * .001 % 7; quad.material.uniforms.r.value = S.blur;
      ren.setRenderTarget(rt); ren.render(S.scene, c); ren.setRenderTarget(null); ren.render(qs, qc);
    } else ren.render(S.scene, c);
    c.position.x -= jx; c.position.y -= jy;
  };
  // 느린 휴대폰에서는 화질을 단계적으로 낮춰 부드럽게 유지합니다.
  S.info = () => ({ tier, ...ren.info.render });
  S.watch = ms => {
    if (ms > 250) return; seen++; if (ms > 27) slow++;
    if (seen >= 45) { if (slow > 24 && tier < 3) { tier++; try { sessionStorage.setItem('fori-tier', tier); } catch {} S.sun.castShadow = tier < 2; S.size(w, h); } seen = slow = 0; }
  };
  return S;
})();
