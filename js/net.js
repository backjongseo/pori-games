// 멀티: 방 번호 4자리로 모이고, 각자 자기 상태(이름, 점수)를 알리면 모두가 함께 봅니다.
//  - claude.ai에서 열면: claude.ai의 실시간 방(로그인한 사람끼리)
//  - 다른 웹 주소에 올리면: 휴대폰끼리 바로 연결(가입·로그인 없음, PeerJS)
const Net = (() => {
  let tr = null, mine = {}, cb = () => {}, sent = 0, timer = 0;
  const PRE = 'fori-mini-';
  const clean = s => {
    if (!s || typeof s !== 'object') return null;
    const n = (v, m = 1e6) => Number.isFinite(+v) ? clamp(Math.round(+v), 0, m) : 0;
    return { n: String(s.n || '손님').slice(0, 8), s: n(s.s), st: ['lobby', 'play', 'done'].includes(s.st) ? s.st : 'lobby', host: !!s.host, g: String(s.g || ''), r: n(s.r), seed: n(s.seed, 2 ** 31), pr: n(s.pr), j: n(s.j, 1e14) };
  };
  const deliver = list => cb(list.map(p => ({ id: p.id, me: p.me, ...clean(p.s) })).filter(p => p.n));

  async function claudeRoom(code) {
    if (!window.claude || !claude.use) return null;
    const lobby = await Promise.race([claude.use('room'), new Promise(r => setTimeout(() => r(null), 9000))]);
    if (!lobby) return null;
    const room = await lobby.join('g' + code);
    const off = room.onPeers(ch => deliver(ch.peers.filter(p => p.kind === 'viewer' && p.presence.n).map(p => ({ id: p.peer, me: p.sameTab, s: p.presence }))), () => fail());
    return { set: s => room.presence(s).catch(() => {}), leave: () => { off(); room.leave().catch(() => {}); }, list: () => room.peers().filter(p => p.presence.n) };
  }
  let fail = () => {};
  const options = () => (window.PEER_OPTIONS || {});
  function openPeer(id) {
    return new Promise((res, rej) => {
      const p = id ? new Peer(id, options()) : new Peer(options()), t = setTimeout(() => { p.destroy(); rej(new Error('timeout')); }, 12000);
      p.on('open', () => { clearTimeout(t); res(p); }); p.on('error', e => { clearTimeout(t); if (!p.open) p.destroy(); rej(e); });
    });
  }
  async function hostPeer(code) {
    const p = await openPeer(PRE + code), all = new Map(), conns = new Map(), heard = new Map();
    const out = () => { const l = [...all].map(([id, s]) => ({ id, s })); deliver(l.map(x => ({ ...x, me: x.id === p.id }))); for (const c of conns.values()) if (c.open) c.send({ all: l }); };
    p.on('connection', c => {
      if (conns.size >= 11) { c.on('open', () => c.close()); return; }
      conns.set(c.peer, c); c.on('data', d => { if (d && d.s) { heard.set(c.peer, Date.now()); all.set(c.peer, { ...clean(d.s), host: false }); out(); } });
      const bye = () => { conns.delete(c.peer); all.delete(c.peer); out(); }; c.on('close', bye); c.on('error', bye);
    });
    // 3초마다 서로 살아 있는지 확인합니다.
    const beat = setInterval(() => { for (const id of [...all.keys()]) if (id !== p.id && Date.now() - (heard.get(id) || 0) > 12000) all.delete(id); out(); }, 3000);
    p.on('disconnected', () => { if (!p.destroyed) p.reconnect(); });
    return { set: s => { all.set(p.id, s); out(); }, leave: () => { clearInterval(beat); p.destroy(); } };
  }
  async function joinPeer(code) {
    const p = await openPeer(), c = p.connect(PRE + code, { reliable: true });
    await new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('none')), 10000); c.on('open', () => { clearTimeout(t); res(); }); p.on('error', e => { clearTimeout(t); rej(e); }); }).catch(e => { p.destroy(); throw e; });
    let over = false, heard = Date.now(), ran = heard, last = null;
    const end = () => { if (!over) { over = true; clearInterval(beat); p.destroy(); fail(); } };
    const beat = setInterval(() => { const now = Date.now(); if (now - ran > 7000) heard = now; ran = now; if (now - heard > 12000) end(); else if (last && c.open) c.send({ s: last }); }, 3000);
    c.on('data', d => { heard = Date.now(); if (d && Array.isArray(d.all)) deliver(d.all.slice(0, 16).map(x => ({ id: String(x.id), s: x.s, me: x.id === p.id }))); });
    c.on('close', end);
    return { set: s => { last = s; if (c.open) c.send({ s }); }, leave: () => { over = true; clearInterval(beat); p.destroy(); } };
  }
  const inClaude = () => !!(window.claude && window.claude.use);
  return {
    async open(code, state, onPeers, onFail) {
      this.leave(); cb = onPeers; fail = onFail; mine = { ...state };
      if (inClaude()) tr = await claudeRoom(code); else if (window.Peer) tr = await (state.host ? hostPeer(code) : joinPeer(code));
      if (!tr) throw new Error('offline'); tr.set(mine);
    },
    set(p, now) {
      Object.assign(mine, p); if (!tr) return; clearTimeout(timer);
      const go = () => { sent = Date.now(); tr && tr.set({ ...mine }); }, w = 350 - (Date.now() - sent); now || w <= 0 ? go() : timer = setTimeout(go, w);
    },
    leave() { clearTimeout(timer); const t = tr; tr = null; cb = () => {}; fail = () => {}; if (t) t.leave(); },
    get on() { return !!tr; }, get mine() { return mine; }, inClaude,
  };
})();
