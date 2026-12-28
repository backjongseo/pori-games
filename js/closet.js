// 포리 옷장: 게임에서 모은 간식 네 가지로 옷을 사고, 간식을 먹여 친해집니다.
//    slot: 부위 / need: [간식, 개수] / love: 필요한 친밀도 / perk: 입었을 때의 능력
const SNACKS = { potato: '감자', sweet: '고구마', chicken: '닭안심', egg: '찐계란' }, SNACK_IDS = Object.keys(SNACKS);
const Closet = (() => {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('fori-' + k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem('fori-' + k, JSON.stringify(v)); } catch {} };
  const slots = [['hat', '모자'], ['face', '안경'], ['neck', '목걸이'], ['back', '등'], ['step', '발자국'], ['car', '자동차']].map(([id, name]) => ({ id, name }));
  const P = 'potato', S = 'sweet', C = 'chicken', E = 'egg';
  const items = [
    ['hat', 'straw', '밀짚모자', P, 8, 0, 'snack', 10], ['hat', 'sprout', '새싹 머리핀', S, 8, 0, 'score', 2], ['hat', 'party', '고깔모자', E, 14, 0, 'score', 3], ['hat', 'bunny', '토끼 머리띠', S, 20, 0, 'snack', 15], ['hat', 'chef', '요리사 모자', C, 24, 0, 'snack', 25], ['hat', 'ribbon', '분홍 리본', E, 28, 0, 'score', 4], ['hat', 'helmet', '안전모', P, 36, 0, 'shield', 1], ['hat', 'santa', '산타 모자', C, 44, 2, 'snack', 35], ['hat', 'gat', '양반 갓', S, 56, 3, 'score', 7], ['hat', 'crown', '황금 왕관', E, 90, 5, 'score', 12],
    ['face', 'round', '동그란 안경', E, 10, 0, 'score', 2], ['face', 'shades', '선글라스', C, 18, 0, 'score', 3], ['face', 'heart', '하트 안경', S, 30, 0, 'snack', 20], ['face', 'must', '멋쟁이 콧수염', P, 40, 2, 'score', 5], ['face', 'star', '별 안경', E, 60, 4, 'score', 8],
    ['neck', 'scarf', '목도리', S, 10, 0, 'snack', 10], ['neck', 'bow', '나비넥타이', C, 16, 0, 'score', 3], ['neck', 'bell', '금방울', P, 26, 0, 'snack', 20], ['neck', 'lei', '꽃목걸이', E, 38, 2, 'score', 5], ['neck', 'medal', '금메달', C, 64, 4, 'score', 9],
    ['back', 'cape', '빨간 망토', P, 0, 0, '', 0], ['back', 'capeb', '파란 망토', S, 14, 0, 'score', 2], ['back', 'bag', '소풍 가방', P, 26, 0, 'snack', 30], ['back', 'wings', '천사 날개', E, 46, 2, 'shield', 1], ['back', 'jet', '로켓 배낭', C, 60, 3, 'score', 8], ['back', 'capeg', '황금 망토', S, 86, 5, 'shield', 2],
    ['step', 'petal', '꽃잎', S, 12, 0, 'score', 1], ['step', 'snow', '눈송이', E, 20, 0, 'score', 2], ['step', 'fire', '불꽃', C, 34, 0, 'score', 3], ['step', 'gold', '금가루', P, 50, 3, 'snack', 20], ['step', 'rain', '무지개', S, 70, 4, 'score', 6],
    ['car', 'blue', '파란 자동차', P, 12, 0, 'score', 1], ['car', 'pink', '분홍 자동차', S, 18, 0, 'score', 2], ['car', 'mint', '민트 자동차', E, 26, 0, 'score', 2], ['car', 'black', '검정 자동차', C, 44, 2, 'score', 4], ['car', 'gold', '황금 자동차', P, 80, 5, 'score', 8],
  ].map(([slot, k, name, kind, n, love, perk, v]) => ({ id: slot + '-' + k, k, slot, name, kind, n, love, perk, v }));
  const byId = Object.fromEntries(items.map(i => [i.id, i]));
  // 예전 버전에서 모은 간식과 옷을 옮겨 옵니다.
  let bag = get('bag', null), own = get('own', null), on = get('outfit', null), love = +get('love', 0) || 0;
  if (!bag || !own || !on) {
    const old = +get('snacks', 0) || 0, was = { straw: 60, shades: 150, scarf: 280, ribbon: 450, party: 650, gat: 900, crown: 1300 }, n = Math.floor(old / 4); bag = { potato: n + 5, sweet: n + 5, chicken: n + 5, egg: n + 5 };
    own = ['back-cape', ...items.filter(i => was[i.k] && old >= was[i.k]).map(i => i.id)]; on = {}; const w = items.find(i => i.k === get('worn', 'cape') && own.includes(i.id)); if (w) on[w.slot] = w.id;
  }
  if (!get('newlook', 0)) { set('newlook', 1); if (on.back === 'back-cape') { delete on.back; set('outfit', on); } } // 새 모습은 가슴줄이 보이도록 처음에는 망토를 벗겨 둡니다. 망토는 옷장에 그대로 있습니다.
  const save = () => { set('bag', bag); set('own', own); set('outfit', on); set('love', love); };
  const LV = [0, 10, 25, 45, 70, 100, 140, 190, 250, 320], lv = () => LV.filter(x => love >= x).length;
  let tryOn = null;
  const perkOf = i => i.perk === 'score' ? `점수 +${i.v}%` : i.perk === 'snack' ? `간식 +${i.v}%` : i.perk === 'shield' ? `실수 ${i.v}번 막기` : '기본 옷';
  return {
    slots, items, byId, perkOf, LV, bag, get level() { return lv(); }, get love() { return love; }, get total() { return SNACK_IDS.reduce((a, k) => a + bag[k], 0); },
    has: id => own.includes(id), isOn: id => Object.values(on).includes(id), get trying() { return tryOn; },
    // 지금 입은 모습 (미리 입어 보는 옷 포함). { hat: 'straw', ... }
    get wear() { const o = {}; for (const s in on) if (byId[on[s]]) o[s] = byId[on[s]].k; if (tryOn) o[tryOn.slot] = tryOn.k; return o; },
    get perks() { const p = { score: lv() - 1, snack: 0, shield: 0 }; for (const s in on) { const i = byId[on[s]]; if (i && i.perk) p[i.perk] += i.v; } return p; },
    tap(id) { const i = byId[id]; tryOn = null; if (own.includes(id)) { if (on[i.slot] === id) delete on[i.slot]; else on[i.slot] = id; save(); } else tryOn = i; return i; }, untry() { tryOn = null; },
    can: i => bag[i.kind] >= i.n && lv() >= i.love, buy() { const i = tryOn; if (!i || !this.can(i)) return false; bag[i.kind] -= i.n; own.push(i.id); on[i.slot] = i.id; tryOn = null; save(); return true; },
    strip() { tryOn = null; for (const k in on) delete on[k]; save(); }, shuffle() { tryOn = null; for (const s of slots) { const l = own.filter(id => byId[id] && byId[id].slot === s.id); if (l.length && Math.random() < .85) on[s.id] = l[Math.floor(Math.random() * l.length)]; else delete on[s.id]; } save(); },
    add(got) { for (const k in got) bag[k] += got[k]; save(); }, next() { return items.filter(i => !own.includes(i.id) && lv() >= i.love).sort((a, b) => (a.n - bag[a.kind]) - (b.n - bag[b.kind]))[0]; },
    // 오늘 먹고 싶은 간식은 날마다 바뀌고, 주면 세 배로 친해집니다.
    get wish() { const d = new Date(); return SNACK_IDS[(d.getDate() + d.getMonth() * 3) % 4]; },
    feed(k) { if (bag[k] < 1) return null; const a = lv(); bag[k]--; love += k === this.wish ? 3 : 1; save(); return { up: lv() > a, wish: k === this.wish }; },
    trail: { petal: ['#ff8ac8', '#ffc6e2', '#ffffff'], snow: ['#ffffff', '#bfeaff'], fire: ['#ff5a2e', '#ffb02e', '#ffe03d'], gold: ['#ffd21f', '#fff3a6'], rain: ['#ff4b5e', '#ff9f3d', '#ffe03d', '#5fdc6a', '#29b6ff', '#b98aff'] },
    paint: { blue: ['#1f8bff', '#ffffff'], pink: ['#ff7fb8', '#ffffff'], mint: ['#1fcfa8', '#fff3a6'], black: ['#2a3145', '#ffffff'], gold: ['#ffc21f', '#fff3c4'] },
    dress(w, H, b) { // H = 머리, b = 몸
      const h = w.hat, f = w.face, n = w.neck, k = w.back;
      if (h === 'straw') H.cyl(.68, .7, .05, '#e8c36a', 0, .36, 0, -.08, 0, 0, 24).cyl(.33, .37, .26, '#efcf80', 0, .5, 0, -.08, 0, 0, 20).cyl(.375, .38, .08, '#d8452f', 0, .42, .01, -.08, 0, 0, 20);
      if (h === 'sprout') H.cyl(.03, .04, .3, '#4fb83c', 0, .52, 0, 0, 0, 0, 8).ball(.17, '#6fd04f', -.16, .7, 0, 1.2, .35, .7, 0, 0, -.5).ball(.17, '#8be05e', .16, .7, 0, 1.2, .35, .7, 0, 0, .5);
      if (h === 'ribbon') H.ball(.15, '#ff7fb0', -.15, .46, .05, 1.3, .9, .6, 0, 0, .3).ball(.15, '#ff7fb0', .15, .46, .05, 1.3, .9, .6, 0, 0, -.3).ball(.08, '#ff4f8f', 0, .45, .1);
      if (h === 'party') H.cone(.26, .62, '#4f8df0', 0, .66, 0).tor(.2, .035, '#ffcf33', 0, .5, 0, 1.57).tor(.12, .03, '#ff6a8a', 0, .7, 0, 1.57).ball(.1, '#ffcf33', 0, .99, 0);
      if (h === 'bunny') { H.tor(.36, .035, '#ffffff', 0, .1, 0, 0, 0, 0); for (const s of [-1, 1]) H.ball(.13, '#ffffff', s * .16, .78, 0, .8, 2.5, .6, 0, 0, s * -.15).ball(.08, '#ffb0cc', s * .16, .78, .06, .8, 2.6, .5, 0, 0, s * -.15); }
      if (h === 'chef') { H.cyl(.3, .28, .26, '#ffffff', 0, .5, 0, 0, 0, 0, 20); for (let i = 0; i < 6; i++) H.ball(.19, '#ffffff', Math.sin(i * 1.047) * .19, .74, Math.cos(i * 1.047) * .19); H.ball(.24, '#ffffff', 0, .84, 0).cyl(.305, .295, .06, '#dfe8f2', 0, .4, 0, 0, 0, 0, 20); }
      if (h === 'helmet') H.ball(.4, '#ffc21f', 0, .24, -.02, 1, .85, 1.05).cyl(.44, .45, .05, '#ffb000', 0, .24, .04, .06, 0, 0, 24).box(.12, .1, .74, .04, '#fff3a6', 0, .56, -.02).box(.22, .12, .04, .02, '#3fae3c', 0, .4, .37, -.35);
      if (h === 'santa') H.tor(.31, .09, '#ffffff', 0, .33, 0, 1.57).cone(.3, .62, '#f0372e', .04, .64, -.02, -.1, 0, -.25, 18).ball(.12, '#ffffff', .22, .94, -.04);
      if (h === 'gat') H.cyl(.68, .7, .035, '#1c1c20', 0, .38, 0, 0, 0, 0, 26).cyl(.24, .29, .42, '#26262b', 0, .59, 0, 0, 0, 0, 20).cyl(.295, .3, .05, '#7c4a9c', 0, .42, 0, 0, 0, 0, 20).ball(.05, '#ffb347', -.36, .1, .22).ball(.05, '#ffb347', .36, .1, .22);
      if (h === 'crown') { H.cyl(.29, .26, .18, '#ffc928', 0, .46, 0, 0, 0, 0, 20); for (let i = 0; i < 6; i++) { const a = i * 1.047; H.cone(.09, .22, '#ffc928', Math.sin(a) * .24, .64, Math.cos(a) * .24, 0, 0, 0, 6).ball(.045, ['#ff4a5e', '#4fc3f7'][i % 2], Math.sin(a) * .285, .47, Math.cos(a) * .285); } }
      if (f === 'round') H.tor(.13, .025, '#6b3d17', -.18, .09, .4).tor(.13, .025, '#6b3d17', .18, .09, .4).box(.12, .03, .03, .01, '#6b3d17', 0, .11, .42);
      if (f === 'shades') H.box(.28, .19, .08, .05, '#15171c', -.18, .09, .4).box(.28, .19, .08, .05, '#15171c', .18, .09, .4).box(.16, .04, .05, .015, '#15171c', 0, .13, .43).box(.08, .03, .02, .01, '#8fd3ff', -.22, .13, .445).box(.08, .03, .02, .01, '#8fd3ff', .14, .13, .445);
      if (f === 'heart') { for (const s of [-1, 1]) H.ball(.095, '#ff3d6e', s * .18 - .065, .14, .41, 1, 1, .4).ball(.095, '#ff3d6e', s * .18 + .065, .14, .41, 1, 1, .4).cone(.145, .2, '#ff3d6e', s * .18, .02, .41, Math.PI, 0, 0, 14); H.box(.12, .03, .03, .01, '#ff3d6e', 0, .13, .42); }
      if (f === 'star') { for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) H.cone(.07, .15, '#ffd21f', s * .19 + Math.sin(i * 1.2566) * .1, .1 + Math.cos(i * 1.2566) * .1, .41, 0, 0, -i * 1.2566, 4); H.ball(.1, '#17224d', s * .19, .1, .42, 1, 1, .4); } H.box(.12, .03, .03, .01, '#ffd21f', 0, .11, .42); }
      if (f === 'must') H.ball(.1, '#2b1a12', -.13, -.09, .56, 1.7, .65, .6, 0, 0, .3).ball(.1, '#2b1a12', .13, -.09, .56, 1.7, .65, .6, 0, 0, -.3).cone(.05, .16, '#2b1a12', -.31, -.09, .53, 0, 0, 1.1, 8).cone(.05, .16, '#2b1a12', .31, -.09, .53, 0, 0, -1.1, 8);
      if (n === 'scarf') b.tor(.3, .11, '#e8413c', 0, .9, .5, 1, 0, 0).tor(.31, .04, '#ffffff', 0, .95, .5, 1, 0, 0).box(.16, .5, .1, .05, '#e8413c', .2, .62, .72, -.1, 0, .2).box(.17, .08, .11, .03, '#ffffff', .24, .46, .74, -.1, 0, .2);
      if (n === 'bow') b.cone(.15, .26, '#2b7bff', -.15, .82, .8, 0, 0, -1.57, 10).cone(.15, .26, '#2b7bff', .15, .82, .8, 0, 0, 1.57, 10).ball(.07, '#ffd21f', 0, .82, .84);
      if (n === 'bell') b.tor(.29, .05, '#e02d1f', 0, .92, .5, 1, 0, 0).ball(.13, '#ffc928', 0, .74, .8).box(.18, .025, .05, .01, '#a86f00', 0, .7, .91).ball(.03, '#a86f00', 0, .66, .91);
      if (n === 'lei') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; b.ball(.09, ['#ff5a7a', '#ffd21f', '#ffffff', '#b98aff'][i % 4], Math.sin(a) * .32, .9 - Math.cos(a) * .24, .52 + Math.cos(a) * .22); }
      if (n === 'medal') b.box(.07, .4, .03, .01, '#2b7bff', -.1, .82, .76, -.2, 0, .3).box(.07, .4, .03, .01, '#ff4030', .1, .82, .76, -.2, 0, -.3).cyl(.16, .16, .05, '#ffc928', 0, .58, .84, 1.4, 0, 0, 20).ball(.07, '#fff3a6', 0, .58, .88, 1, 1, .4);
      if (k === 'bag') b.box(.46, .42, .3, .1, '#ff8f3d', 0, 1.28, -.25).box(.32, .2, .08, .04, '#ffd21f', 0, 1.24, -.43).box(.06, .3, .5, .02, '#a85a1f', -.2, 1.06, 0).box(.06, .3, .5, .02, '#a85a1f', .2, 1.06, 0).ball(.05, '#ffffff', 0, 1.36, -.42);
      if (k === 'wings') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.ball(.17 - i * .02, i % 2 ? '#e8f4ff' : '#ffffff', s * (.28 + i * .16), 1.3 + i * .1, -.2 - i * .05, 1.5, .7, .4, 0, 0, s * (.5 + i * .12));
      if (k === 'jet') { for (const s of [-1, 1]) b.cyl(.13, .13, .6, '#e6ecf5', s * .16, 1.28, -.22, 1.2, 0, 0, 14).cone(.13, .2, '#ff4030', s * .16, 1.42, .14, 1.2, 0, 0, 14).cone(.1, .3, '#ffb02e', s * .16, 1.12, -.62, -1.94, 0, 0, 10); b.box(.2, .1, .4, .03, '#2b7bff', 0, 1.26, -.22, -.35); }
    },
  };
})();
