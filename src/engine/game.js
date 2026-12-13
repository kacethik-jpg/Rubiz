
const CITY = 1, FORT = 2, PORT = 3, SILO = 4, FACTORY = 5, SAM = 6, AIRPORT = 7, CAPITAL = 8;
const BCOST = [0, 800, 500, 600, 4000, 1000, 2500, 1500, 0];
const BUILD_T = [0, 60, 40, 60, 120, 60, 80, 80, 0];     // construction time, ticks
const INCOME = [0, 12, 0, 10, 0, 18, 0, 14, 15];          // passive gold per second once built
const Z9 = () => [0, 0, 0, 0, 0, 0, 0, 0, 0];
const CAP_R = 6, CAP_M = 1.5, RES_INC = 10;
const ULT_FIRST = 900, ULT_CD = 1800, ULT_T = { blitz: 300, shield: 200, sab: 300 };
const BOMB_COST = 1500, BOMB_STEP = 500, BOMB_CD = [0, 200, 140, 90];
const NUKES = { a: { r: 7, cost: 3000, step: 1000, kill: 1.5, lvl: 1 }, h: { r: 13, cost: 12000, step: 4000, kill: 2, lvl: 2 }, m: { r: 5, cost: 20000, step: 6000, kill: 1.5, lvl: 3, n: 6 } };
// per-level stats (index = level 1..3)
const LV = {
  inc: [null, [0, 12, 24, 40], [0, 0, 0, 0], [0, 10, 18, 28], [0, 0, 0, 0], [0, 18, 30, 45], [0, 0, 0, 0], [0, 14, 24, 36], [0, 15, 15, 15]],
  cap: [0, 0.18, 0.30, 0.45],
  fortR: [0, 8, 10, 12], fortM: [0, 1.8, 2.2, 2.8],
  samN: [0, 1, 2, 3], samCd: [0, 150, 120, 90], samR: [0, 22, 26, 30],
  siloCd: [0, 100, 70, 50],
  trainCd: [0, 70, 50, 35], links: [0, 4, 6, 8], railR: [0, 36, 44, 52], trainMul: [0, 1, 1.2, 1.5],
  ships: [0, 2, 3, 4], tradeMul: [0, 1, 1.3, 1.6], boatSpd: [0, 1.6, 1.6, 2.2],
  planeCd: [0, 90, 60, 40], planeMul: [0, 1, 1.2, 1.5]
};
const MAX_LVL = 3, UPG = [0, 2, 5];
const FORT_R = 8, SAM_R = 22, RAIL_R = 36, MAX_BOATS = 3, MAX_WS = 5, WS_COST = 1500;
const ALLY_T = 3000, TRAITOR_T = 1200;

const AI = {
  easy:   { ult: 0, vassal: 0, bomb: 0, expandAt: 0.42, expandPct: 0.28, warAt: 0.78, warPct: 0.25, courage: 0.55, humanBias: 1.5, maxAtk: 1, tMin: 18, tMax: 34, siloCells: 1e9, nuke: 0, boat: 0.04, nukeCd: 1e9, ws: 0, betray: 0, friendly: 0.25 },
  normal: { ult: 0.15, vassal: 0.15, bomb: 0.1, expandAt: 0.32, expandPct: 0.40, warAt: 0.62, warPct: 0.35, courage: 0.9,  humanBias: 1.0, maxAtk: 2, tMin: 10, tMax: 22, siloCells: 3500, nuke: 0.3, boat: 0.08, nukeCd: 500, ws: 2, betray: 0.15, friendly: 0.1 },
  tribe:  { ult: 0, vassal: 0, bomb: 0, expandAt: 0.5, expandPct: 0.2, warAt: 0.9, warPct: 0.2, courage: 0.35, humanBias: 1.4, maxAtk: 1, tMin: 25, tMax: 45, siloCells: 1e9, nuke: 0, boat: 0.02, nukeCd: 1e9, ws: 0, betray: 0, friendly: 0.2 },
  hard:   { ult: 0.4, vassal: 0.3, bomb: 0.25, expandAt: 0.26, expandPct: 0.50, warAt: 0.52, warPct: 0.45, courage: 1.3,  humanBias: 0.7, maxAtk: 3, tMin: 6,  tMax: 14, siloCells: 2000, nuke: 0.5, boat: 0.12, nukeCd: 380, ws: 3, betray: 0.35, friendly: 0 }
};

class Game {
  constructor(o) {
    this.seed = o.seed >>> 0;
    if (o.map) { this.W = o.map.W; this.H = o.map.H; }
    else if (o.W) { this.W = o.W; this.H = o.H; }
    else [this.W, this.H] = mapDims(o.type, o.size);
    this.N = this.W * this.H;
    this.map = o.map || generateMap(this.W, this.H, this.seed, o.type);
    this.cfg = Object.assign({ goldMul: 1, startGold: 300, instant: false, infGold: false, infTroops: false, noAlly: false, noNukes: false,
      crystal: false, teams: 0, realStart: false, goal: 0, timeLimit: 0 }, o.cfg || {});
    this.planes = []; this.bombers = []; this.res = [];
    this.land = this.map.landCount;
    const N = this.N, terr = this.map.terr;
    this.owner = new Int16Array(N);
    for (let i = 0; i < N; i++) this.owner[i] = terr[i] === WATER ? -1 : 0;
    this.mark = new Int32Array(N);
    this.dirty = []; this.dflag = new Uint8Array(N);
    this.players = [null];
    this.attacks = []; this.aid = 1;
    this.blds = []; this.bAt = new Int32Array(N);
    this.boats = []; this.missiles = []; this.ships = []; this.wships = []; this.trains = []; this.rails = []; this.railsDirty = false;
    this.paths = new Map();
    this.ally = new Map(); this.pending = [];
    this.vis = new Int32Array(N); this.prev = new Int32Array(N); this.bq = new Int32Array(N); this.stamp = 0;
    this.tick = 0; this.events = [];
    this.rand = rng(this.seed ^ 0x9e3779b9);
    this.border = new Int32Array(MAXP * MAXP);
    this.human = 0; this.result = null; this.started = false;
    // oil fields: owning one pays gold every second
    const rr = rng(this.seed ^ 0x51ed), want = Math.max(6, Math.min(40, Math.round(this.land / 1500)));
    for (let t = 0; t < want * 80 && this.res.length < want; t++) {
      const c = Math.floor(rr() * N);
      if (terr[c] === WATER || this.res.some(r => this.dist2(r, c) < 324)) continue;
      this.res.push(c);
    }
  }

  // kind: 'nation' (regular bot), 'tribe' (small weak bot) or 'player' (bot that plays like a person; skill 0..1)
  addPlayer(name, color, human, diff, kind, skill) {
    const id = this.players.length;
    kind = human ? 'human' : (kind || 'nation');
    if (skill === undefined) skill = this.rand();
    let ai = null;
    if (kind === 'player') ai = this.playerAI(skill);
    else if (!human) {
      const base = AI[kind === 'tribe' ? 'tribe' : (diff || 'normal')];
      const j = () => 0.85 + this.rand() * 0.3;
      ai = Object.assign({}, base, {
        expandAt: base.expandAt * j(), expandPct: base.expandPct * j(), warAt: base.warAt * j(), warPct: base.warPct * j(), courage: base.courage * j()
      });
    }
    this.players.push({
      kind, skill, afkUntil: 0, quit: false, sayCd: 0, saidHi: false, hiAt: 40 + Math.floor(this.rand() * 260), peakCells: 0,
      id, name, color, human: !!human, ai, alive: true, troops: 0, gold: 0, cells: 0, nb: 0, bc: Z9(), rc: Z9(), incB: 0, capB: 0,
      team: 0, vassalOf: 0, ultReady: ULT_FIRST, blitzUntil: 0, shieldUntil: 0, sabUntil: 0, bombs: 0, resN: 0, vasCd: 0, ults: 0, ci: -1, tookFrom: 0, capCell: -1,
      x0: this.W, y0: this.H, x1: 0, y1: 0, lx: 0, ly: 0, cd: 5 + Math.floor(this.rand() * 20),
      spawned: false, kills: 0, peak: 0, launches: { a: 0, h: 0, m: 0 }, nukeAt: 0, traitorUntil: 0, allyCd: 300 + Math.floor(this.rand() * 600)
    });
    if (human) this.human = id;
    return id;
  }

  // a person-like bot: newcomers are slow, reckless and sometimes idle; strong ones play tight
  playerAI(s) {
    const L = (a, b) => a + (b - a) * s, R = () => this.rand(), q = arr => arr[Math.floor(R() * arr.length)];
    return {
      ult: L(0.08, 0.4), vassal: L(0.05, 0.3), bomb: L(0.04, 0.25),
      expandAt: L(0.45, 0.25), expandPct: s < 0.35 ? q([0.5, 0.75, 1]) : q([0.25, 0.5, 0.5]),
      warAt: L(0.8, 0.5), warPct: s < 0.35 ? q([0.5, 1]) : q([0.25, 0.5]), courage: L(0.6, 1.4),
      humanBias: 0.75 + R() * 0.5, maxAtk: 1 + Math.round(s * 2), tMin: Math.round(L(22, 7)), tMax: Math.round(L(45, 16)),
      siloCells: L(5000, 2000), nuke: L(0.1, 0.5), boat: L(0.05, 0.12), nukeCd: L(900, 380), ws: Math.round(L(0, 3)),
      betray: R() * 0.4, friendly: L(0.3, 0.08) + R() * 0.1, afk: L(0.012, 0.002)
    };
  }
  // chat line from a person-like bot (the interface turns the kind into a phrase)
  say(p, kind) {
    if (!p || p.kind !== 'player' || !this.human || (!p.alive && kind !== 'gg') || this.tick < p.sayCd) return;
    p.sayCd = this.tick + 200;
    this.events.push({ t: 'say', id: p.id, kind });
  }

  markD(i) { if (!this.dflag[i]) { this.dflag[i] = 1; this.dirty.push(i); } }
  touch(i) { this.markD(i); this.markD(i - 1); this.markD(i + 1); this.markD(i - this.W); this.markD(i + this.W); }
  grow(p, i) { const x = i % this.W, y = (i / this.W) | 0; if (x < p.x0) p.x0 = x; if (x > p.x1) p.x1 = x; if (y < p.y0) p.y0 = y; if (y > p.y1) p.y1 = y; }
  coastal(i) { const oc = this.map.ocean, W = this.W; return this.owner[i] >= 0 && (oc[i - 1] || oc[i + 1] || oc[i - W] || oc[i + W]) === 1; }
  interior(i) { const o = this.owner, W = this.W, v = o[i]; return o[i - 1] === v && o[i + 1] === v && o[i - W] === v && o[i + W] === v; }
  adj(i, id) { const o = this.owner; return o[i - 1] === id || o[i + 1] === id || o[i - this.W] === id || o[i + this.W] === id; }
  dist2(a, b) { const W = this.W; return (a % W - b % W) ** 2 + (((a / W) | 0) - ((b / W) | 0)) ** 2; }

  claim(c, id, r) {
    const W = this.W, cx = c % W, cy = (c / W) | 0, p = this.players[id];
    let n = 0;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > r * r + 1) continue;
      const x = cx + dx, y = cy + dy;
      if (x < 1 || y < 1 || x >= W - 1 || y >= this.H - 1) continue;
      const j = y * W + x;
      if (this.owner[j] !== 0) continue;
      this.owner[j] = id; p.cells++; n++; this.grow(p, j); this.touch(j);
    }
    p.lx = cx; p.ly = cy; p.spawned = n > 0; p.capCell = c;
    return n;
  }

  nearest(c, r, test) {
    const W = this.W, cx = c % W, cy = (c / W) | 0;
    if (test(c)) return c;
    let best = -1, bd = 1e9;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = cx + dx, y = cy + dy, d = dx * dx + dy * dy;
      if (d >= bd || x < 1 || y < 1 || x >= W - 1 || y >= this.H - 1) continue;
      const j = y * W + x;
      if (test(j)) { bd = d; best = j; }
    }
    return best;
  }
  nearestLand(c, r) { return this.nearest(c, r, j => this.owner[j] >= 0); }

  spawnBots() {
    const spots = [], pts = this.map.spawns;
    let bi = 0;
    for (let id = 1; id < this.players.length; id++) {
      const p = this.players[id];
      if (p.human || p.kind === 'player' || p.spawned) continue;     // person-like bots arrive later, one by one
      const sp = p.kind === 'nation' && pts && pts[bi++];
      if (sp) {
        const c = this.nearest(sp[1] * this.W + sp[0], 10, j => this.owner[j] === 0);
        if (c >= 0 && this.claim(c, id, 3) >= 6) { spots.push([c % this.W, (c / this.W) | 0]); continue; }
        this.unclaim(id);
      }
      const r = p.kind === 'tribe' ? 2 : 3;
      let minD = Math.max(12, Math.sqrt(this.land / this.players.length) * 0.7), placed = false;
      for (let tries = 0; tries < 3000 && !placed; tries++) {
        if (tries % 300 === 299) minD *= 0.8;
        const c = Math.floor(this.rand() * this.N);
        if (this.owner[c] !== 0) continue;
        const x = c % this.W, y = (c / this.W) | 0;
        if (spots.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 < minD * minD)) continue;
        if (this.claim(c, id, r) >= (r === 2 ? 5 : 12)) { spots.push([x, y]); placed = true; }
        else this.unclaim(id);
      }
    }
  }

  // place one bot now; with near >= 0 it lands 20-45 cells away from that cell (players like to start next to someone)
  spawnOne(id, near) {
    const p = this.players[id];
    if (!p || p.spawned || p.human) return false;
    const W = this.W, r = p.kind === 'tribe' ? 2 : 3;
    const others = this.players.filter(o => o && o.spawned && o !== p).map(o => [o.lx, o.ly]);
    let minD = Math.max(12, Math.sqrt(this.land / this.players.length) * 0.6);
    for (let t = 0; t < 2500; t++) {
      if (t % 250 === 249) minD *= 0.8;
      let c;
      if (near >= 0 && t < 800) {
        const a = this.rand() * Math.PI * 2, d = 20 + this.rand() * 25;
        const x = Math.round(near % W + Math.cos(a) * d), y = Math.round(((near / W) | 0) + Math.sin(a) * d);
        if (x < 2 || y < 2 || x >= W - 2 || y >= this.H - 2) continue;
        c = y * W + x;
      } else c = Math.floor(this.rand() * this.N);
      if (this.owner[c] !== 0) continue;
      const x = c % W, y = (c / W) | 0;
      if (others.some(s => (s[0] - x) ** 2 + (s[1] - y) ** 2 < minD * minD)) continue;
      if (this.claim(c, id, r) >= (r === 2 ? 5 : 10)) return true;
      this.unclaim(id);
    }
    return false;
  }

  unclaim(id) {
    const p = this.players[id];
    for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) {
      const j = y * this.W + x;
      if (this.owner[j] === id) { this.owner[j] = 0; this.touch(j); }
    }
    p.cells = 0; p.spawned = false; p.x0 = this.W; p.y0 = this.H; p.x1 = 0; p.y1 = 0;
  }

  spawnHuman(c) {
    const h = this.players[this.human];
    const j = this.nearestLand(c, 6);
    if (j < 0) return 'water';
    if (this.owner[j] > 0 && this.owner[j] !== this.human) return 'taken';
    if (h.spawned) this.unclaim(this.human);
    const n = this.claim(j, this.human, 3);
    if (n < 8) { this.unclaim(this.human); return 'taken'; }
    return 'ok';
  }

  // real-borders start: every bot owns its real country
  realBorders() {
    const ci = this.map.ci, sp = this.map.spawns, P = this.players, o = this.owner, W = this.W;
    if (!ci || !sp) return false;
    const byIdx = new Int16Array(256);
    let k = 0;
    for (let id = 1; id < P.length; id++) { const p = P[id]; if (p.human || p.kind === 'tribe') continue; if (k < sp.length) { p.ci = k; byIdx[k] = id; } k++; }
    for (let i = 0; i < this.N; i++) {
      const v = ci[i];
      if (v === 255 || o[i] !== 0) continue;
      const id = byIdx[v];
      if (!id) continue;
      o[i] = id; P[id].cells++; this.grow(P[id], i); this.touch(i);
    }
    for (let id = 1; id < P.length; id++) {
      const p = P[id]; if (p.human || p.kind === 'tribe' || p.ci < 0 || !p.cells) continue;
      p.spawned = true;
      const s = sp[p.ci], c = this.nearest(s[1] * W + s[0], 15, j => o[j] === id);
      p.capCell = c; if (c >= 0) { p.lx = c % W; p.ly = (c / W) | 0; }
    }
    this.scan();
    return true;
  }
  // human takes over a country on the real-borders map: 'ok' | 'water' | 'nocountry'
  takeCountry(c) {
    const ci = this.map.ci, P = this.players, o = this.owner, h = P[this.human], W = this.W;
    if (!ci) return 'nocountry';
    const j = this.nearestLand(c, 4);
    if (j < 0) return 'water';
    const idx = ci[j];
    if (idx === 255) return 'nocountry';
    if (h.spawned) {
      const prev = h.tookFrom;
      for (let i = 0; i < this.N; i++) if (o[i] === this.human) { o[i] = prev || 0; this.touch(i); }
      if (prev) P[prev].spawned = true;
      h.cells = 0; h.spawned = false; h.tookFrom = 0;
    }
    let bot = 0;
    for (let id = 1; id < P.length; id++) if (!P[id].human && P[id].ci === idx) bot = id;
    for (let i = 0; i < this.N; i++) if (ci[i] === idx && (o[i] === 0 || o[i] === bot)) { o[i] = this.human; this.touch(i); this.grow(h, i); }
    if (bot) P[bot].spawned = false;
    h.tookFrom = bot; h.ci = idx; h.spawned = true;
    const s = this.map.spawns[idx];
    h.capCell = this.nearest(s[1] * W + s[0], 15, q => o[q] === this.human);
    this.scan();
    return 'ok';
  }

  assignTeams(n) {
    const P = this.players;
    let k = 0;
    for (let id = 1; id < P.length; id++) if (P[id].kind !== 'tribe') P[id].team = (k++ % n) + 1;   // tribes fight everyone
  }

  randomHumanSpawn() {
    for (let t = 0; t < 5000; t++) {
      const c = Math.floor(this.rand() * this.N);
      if (this.owner[c] !== 0) continue;
      if (this.spawnHuman(c) === 'ok') return true;
    }
    return false;
  }

  begin() {
    for (let i = 1; i < this.players.length; i++) {
      const p = this.players[i];
      p.troops = 1500; p.gold = this.cfg.startGold; p.ultReady = ULT_FIRST;
      if (!p.spawned) { p.alive = false; p.cells = 0; continue; }
      if (p.kind === 'tribe') { p.troops = 400; continue; }          // tribes: few troops, no capital
      let c = p.capCell;
      if (c < 0 || this.owner[c] !== p.id) c = this.nearest(p.ly * this.W + p.lx, 20, j => this.owner[j] === p.id);
      if (c >= 0) {
        const b = { id: this.blds.length + 1, type: CAPITAL, owner: p.id, cell: c, x: c % this.W, y: (c / this.W) | 0, alive: true, t: 0, cd: 0, last: 0,
          ready: 0, rdy: true, lvl: 1, upAt: 0, upT0: 0, spent: 0, ch: [] };
        this.blds.push(b); this.bAt[c] = b.id; p.bc[CAPITAL]++;
      }
    }
    this.started = true;
    this.scan();
    if (this.cfg.realStart) for (let i = 1; i < this.players.length; i++) { const p = this.players[i]; if (p.alive && p.kind !== 'tribe') p.troops = Math.max(1500, this.maxTroops(p) * 0.3); }
  }

  // ---------- economy ----------
  maxTroops(p) { return (2500 + p.cells * 40) * (1 + p.capB); }
  growth(p) {
    const r = p.troops / this.maxTroops(p);
    const f = r >= 1 ? 0 : 2.2 * (1 - r) * (0.3 + r);
    return (p.cells * 0.6 + 140 + 40 * p.rc[CITY]) * f;
  }
  income(p) {
    return (8 + p.cells * 0.04 + p.incB + p.resN * RES_INC) * this.cfg.goldMul;
  }
  upgradeCost(b) { return Math.round(BCOST[b.type] * UPG[b.lvl]); }
  // 'ok' | 'max' | 'busy' | 'gold' | 'none'
  upgrade(pid, bid) {
    const b = this.blds[bid - 1], p = this.players[pid];
    if (!b || !b.alive || b.owner !== pid || !p.alive) return 'none';
    if (b.lvl >= MAX_LVL || b.type === CAPITAL) return 'max';
    if (!b.rdy || b.upAt) return 'busy';
    const c = this.upgradeCost(b);
    if (p.gold < c) return 'gold';
    p.gold -= c; b.spent += c;
    if (this.cfg.instant) this.finishUpgrade(b);
    else { b.upT0 = this.tick; b.upAt = this.tick + Math.round(BUILD_T[b.type] * 0.8 * (b.lvl + 1)); }
    return 'ok';
  }
  finishUpgrade(b) {
    b.lvl++; b.upAt = 0; this.railsDirty = true;
    if (b.type === SAM) while (b.ch.length < LV.samN[b.lvl]) b.ch.push(0);
    if (b.owner === this.human) this.events.push({ t: 'upgraded', type: b.type, lvl: b.lvl, cell: b.cell });
  }
  // returns refunded gold, or -1
  demolish(pid, bid) {
    const b = this.blds[bid - 1];
    if (!b || !b.alive || b.owner !== pid || b.type === CAPITAL) return -1;
    const refund = Math.round(b.spent * 0.3);
    this.players[pid].gold += refund;
    this.destroyBuilding(b);
    return refund;
  }
  bestLvl(type, owner) { let l = 0; for (const b of this.blds) if (b.alive && b.rdy && b.type === type && b.owner === owner && b.lvl > l) l = b.lvl; return l; }
  ready(type, owner) { return this.blds.filter(b => b.alive && b.rdy && b.type === type && (owner === undefined || b.owner === owner) && this.players[b.owner].sabUntil <= this.tick); }
  on(b) { return b.alive && b.rdy && this.players[b.owner].sabUntil <= this.tick; }
  cost(p, type) { return BCOST[type] * (1 + p.bc[type]); }
  missileCost(p, kind) { const n = NUKES[kind || 'a']; return n.cost + n.step * p.launches[kind || 'a']; }
  wsCount(pid) { let n = 0; for (const w of this.wships) if (w.owner === pid) n++; return n; }
  wsCost(p) { return WS_COST * (1 + this.wsCount(p.id)); }

  buildingNear(i, r) {
    const x = i % this.W, y = (i / this.W) | 0;
    for (const b of this.blds) if (b.alive && (b.x - x) ** 2 + (b.y - y) ** 2 < r * r) return b;
    return null;
  }

  // 'ok' | 'gold' | 'own' | 'coast' | 'near' | 'none'
  build(pid, type, cell) {
    const p = this.players[pid];
    if (!p || !p.alive || !this.started) return 'none';
    const c = this.cost(p, type);
    let i = cell;
    if (type === PORT) i = this.nearest(cell, 5, j => this.owner[j] === pid && this.coastal(j));
    else if (this.owner[i] !== pid) i = this.nearest(cell, 2, j => this.owner[j] === pid);
    if (i < 0) return type === PORT ? 'coast' : 'own';
    if (this.owner[i] !== pid) return 'own';
    if (this.buildingNear(i, 5)) return 'near';
    if (p.gold < c) return 'gold';
    p.gold -= c;
    const inst = this.cfg.instant;
    const b = { id: this.blds.length + 1, type, owner: pid, cell: i, x: i % this.W, y: (i / this.W) | 0, alive: true, t: this.tick, cd: 0, last: this.tick,
      ready: this.tick + (inst ? 0 : BUILD_T[type]), rdy: inst, lvl: 1, upAt: 0, upT0: 0, spent: c, ch: type === SAM ? [0] : [] };
    if (inst) p.rc[type]++;
    this.blds.push(b); this.bAt[i] = b.id; p.bc[type]++;
    this.railsDirty = true;
    return 'ok';
  }

  destroyBuilding(b) {
    if (!b.alive) return;
    b.alive = false; this.bAt[b.cell] = 0;
    const p = this.players[b.owner]; if (p.bc[b.type] > 0) p.bc[b.type]--;
    if (b.rdy && p.rc[b.type] > 0) p.rc[b.type]--;
    this.railsDirty = true;
  }

  // ---------- alliances ----------
  akey(a, b) { return a < b ? a * 256 + b : b * 256 + a; }
  isAlly(a, b) {
    if (a === b || a <= 0 || b <= 0) return false;
    const A = this.players[a], Bp = this.players[b];
    if (A.team && A.team === Bp.team) return true;
    if (A.vassalOf === b || Bp.vassalOf === a || (A.vassalOf && A.vassalOf === Bp.vassalOf)) return true;
    const e = this.ally.get(this.akey(a, b)); return e !== undefined && e > this.tick;
  }
  // 'team' | 'lord' (b is a's lord) | 'vassal' (b is a's vassal) | 'ally' | ''
  relKind(a, b) {
    const A = this.players[a], Bp = this.players[b];
    if (A.team && A.team === Bp.team) return 'team';
    if (A.vassalOf === b) return 'lord';
    if (Bp.vassalOf === a) return 'vassal';
    return this.isAlly(a, b) ? 'ally' : '';
  }
  // 'ok' | 'no' | 'strong' | 'noborder' | 'already' | 'cooldown' | 'disabled' | 'none'
  requestVassal(from, to) {
    const F = this.players[from], T = this.players[to];
    if (!F || !T || !F.alive || !T.alive || T.human || from === to) return 'none';
    if (this.cfg.teams) return 'disabled';
    if (T.vassalOf) return 'already';
    if (!this.border[from * MAXP + to]) return 'noborder';
    if (T.vasCd > this.tick) return 'cooldown';
    const ratio = T.troops / (F.troops + 1);
    T.vasCd = this.tick + 300;
    if (ratio > 0.4) return 'strong';
    if (this.rand() > 0.35 + (0.4 - ratio) / 0.4 * 0.55) return 'no';
    T.vassalOf = from;
    for (const x of this.attacks) if (!x.done && ((x.att === from && x.tgt === to) || (x.att === to && x.tgt === from))) this.endAttack(x, true);
    this.ally.delete(this.akey(from, to));
    this.events.push({ t: 'vassal', lord: from, v: to });
    return 'ok';
  }
  allyLeft(a, b) { const e = this.ally.get(this.akey(a, b)); return e ? Math.max(0, e - this.tick) : 0; }
  alliesOf(id) { const r = []; for (let q = 1; q < this.players.length; q++) if (q !== id && this.players[q].alive && this.isAlly(id, q)) r.push(q); return r; }
  atWar(a, b) {
    for (const x of this.attacks) if (!x.done && ((x.att === a && x.tgt === b) || (x.att === b && x.tgt === a))) return true;
    for (const x of this.boats) if (!x.done && ((x.att === a && x.tgt === b) || (x.att === b && x.tgt === a))) return true;
    return false;
  }

  makeAlly(a, b) {
    this.ally.set(this.akey(a, b), this.tick + ALLY_T);
    this.pending = this.pending.filter(r => !((r.from === a && r.to === b) || (r.from === b && r.to === a)));
    for (const x of this.attacks) if (!x.done && ((x.att === a && x.tgt === b) || (x.att === b && x.tgt === a))) this.endAttack(x, true);
    this.events.push({ t: 'ally', a, b });
    if (a === this.human) this.say(this.players[b], 'allyOk'); else if (b === this.human) this.say(this.players[a], 'allyOk');
  }

  // 'ok' | 'sent' | 'no' | 'pending' | 'already' | 'none' | 'traitor'
  requestAlly(from, to) {
    const F = this.players[from], T = this.players[to];
    if (!F || !T || !F.alive || !T.alive || from === to) return 'none';
    if (this.cfg.noAlly || this.cfg.teams) return 'disabled';
    if (this.isAlly(from, to)) return 'already';
    if (T.human) {
      if (this.pending.some(r => r.to === to)) return 'pending';
      this.pending.push({ from, to, exp: this.tick + 200 });
      this.events.push({ t: 'allyReq', from });
      if (this.rand() < 0.5) this.say(F, 'allyAsk');
      return 'sent';
    }
    if (F.traitorUntil > this.tick) return 'traitor';
    if (this.botAccepts(T, F)) { this.makeAlly(from, to); return 'ok'; }
    return 'no';
  }

  respondAlly(from, accept) {
    const r = this.pending.find(x => x.from === from && x.to === this.human);
    if (!r) return false;
    this.pending = this.pending.filter(x => x !== r);
    if (accept && this.players[from].alive && this.players[this.human].alive) this.makeAlly(from, this.human);
    else if (!accept && this.rand() < 0.5) this.say(this.players[from], 'declined');
    return true;
  }

  breakAlly(by, other) {
    if (!this.isAlly(by, other) || this.relKind(by, other) !== 'ally') return false;
    this.ally.delete(this.akey(by, other));
    this.players[by].traitorUntil = this.tick + TRAITOR_T;
    this.events.push({ t: 'betray', by, other });
    if (other === this.human) this.say(this.players[by], 'betray');
    return true;
  }

  botAccepts(bot, req) {
    if (req.traitorUntil > this.tick || bot.vassalOf) return false;
    const n = this.alliesOf(bot.id).length;
    if (n >= 3) return false;
    if (req.cells / this.land > 0.38) return false;
    const s = req.troops / (bot.troops + 1);
    const war = this.atWar(bot.id, req.id);
    if (war && s < 1.4) return false;
    let common = false;
    for (const x of this.attacks) if (!x.done && x.tgt === bot.id && x.att !== req.id && !this.isAlly(x.att, req.id)) { common = true; break; }
    const score = 0.3 + 0.32 * Math.min(s, 2) + (common ? 0.3 : 0) - 0.15 * n - 0.14 * this.alliesOf(req.id).length + this.rand() * 0.25 + bot.ai.friendly - bot.ai.betray * 0.3;
    return score > 0.72;
  }

  // gift to an ally: kind 'troops' | 'gold'
  donate(from, to, kind, frac) {
    const F = this.players[from], T = this.players[to];
    if (!this.isAlly(from, to) || !F.alive || !T.alive) return 0;
    const v = F[kind] * frac;
    if (v < 1) return 0;
    F[kind] -= v; T[kind] += v;
    if (to === this.human || from === this.human) this.events.push({ t: 'gift', from, to, kind, v });
    return v;
  }

  // ---------- attacks ----------
  isAttacking(a, t) { for (const x of this.attacks) if (!x.done && x.att === a && x.tgt === t) return true; return false; }

  // returns 'ok' | 'merged' | 'clash' | 'noborder' | 'ally' | 'none'
  startAttack(att, tgt, troops) {
    const A = this.players[att];
    if (!A || !A.alive || tgt === att || tgt < 0) return 'none';
    if (tgt > 0 && !this.players[tgt].alive) return 'none';
    if (this.isAlly(att, tgt)) return 'ally';
    troops = Math.min(troops, A.troops);
    if (troops < 1) return 'none';
    const ex = this.attacks.find(a => !a.done && a.att === att && a.tgt === tgt);
    if (ex) { A.troops -= troops; ex.troops += troops; if (ex.q.length - ex.head < 1) this.frontier(ex); return 'merged'; }
    const a = { id: this.aid++, att, tgt, troops: 0, q: [], head: 0, done: false, t0: this.tick };
    this.frontier(a);
    if (a.q.length === 0) return 'noborder';
    A.troops -= troops;
    const opp = this.attacks.find(x => !x.done && x.att === tgt && x.tgt === att);
    if (opp) {
      const m = Math.min(opp.troops, troops);
      opp.troops -= m; troops -= m;
      if (opp.troops < 1) opp.done = true;
      if (troops < 1) return 'clash';
    }
    a.troops = troops;
    this.attacks.push(a);
    if (tgt > 0 && tgt === this.human) { this.events.push({ t: 'inc', from: att }); if (this.rand() < 0.25) this.say(A, 'taunt'); }
    if (tgt > 0 && att === this.human && this.rand() < 0.5) this.say(this.players[tgt], 'attacked');
    return 'ok';
  }

  frontier(a) {
    const A = this.players[a.att], W = this.W, o = this.owner, id = a.id, tgt = a.tgt;
    const x0 = Math.max(1, A.x0), x1 = Math.min(W - 2, A.x1), y0 = Math.max(1, A.y0), y1 = Math.min(this.H - 2, A.y1);
    const list = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      if (o[i] !== a.att) continue;
      const nb = [i - 1, i + 1, i - W, i + W];
      for (const j of nb) if (o[j] === tgt && this.mark[j] !== id) { this.mark[j] = id; list.push(j); }
    }
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); const t = list[i]; list[i] = list[j]; list[j] = t; }
    a.q = list; a.head = 0;
  }

  cancelAttack(id) {
    const a = this.attacks.find(x => x.id === id && !x.done);
    if (a) this.endAttack(a, true);
  }

  endAttack(a, refund) {
    a.done = true;
    const A = this.players[a.att];
    if (refund && A.alive) A.troops += a.troops;
    a.troops = 0;
  }

  captureCell(i, A, D, dens) {
    this.owner[i] = A.id; A.cells++; this.grow(A, i); this.touch(i);
    const bi = this.bAt[i];
    if (bi) {
      const b = this.blds[bi - 1];
      if (b.alive && b.owner !== A.id) {
        const from = b.owner;
        const F = this.players[from];
        F.bc[b.type]--; A.bc[b.type]++;
        if (b.rdy) { F.rc[b.type]--; A.rc[b.type]++; }
        b.owner = A.id; b.upAt = 0;
        this.railsDirty = true;
        if (b.type === CAPITAL && D && from === D.id) {
          this.events.push({ t: 'capital', to: A.id, from });
          if (this.cfg.crystal) { D.cells--; this.annex(D, A); return true; }
          const loot = F.gold * 0.5; F.gold -= loot; A.gold += loot; F.troops *= 0.6;
        } else if (A.id === this.human || from === this.human) this.events.push({ t: 'bcap', type: b.type, to: A.id, from });
      }
    }
    if (D) {
      D.cells--; D.troops = Math.max(0, D.troops - dens);
      if (D.cells <= 0) { this.eliminate(D, A); return true; }
    }
    return false;
  }

  // crystal capitals: the whole country goes to whoever took its capital
  annex(D, A) {
    const W = this.W, o = this.owner;
    for (let y = Math.max(1, D.y0); y <= Math.min(this.H - 2, D.y1); y++) for (let x = Math.max(1, D.x0); x <= Math.min(W - 2, D.x1); x++) {
      const i = y * W + x;
      if (o[i] === D.id) { o[i] = A.id; A.cells++; this.grow(A, i); this.touch(i); }
    }
    for (const b of this.blds) if (b.alive && b.owner === D.id) { A.bc[b.type]++; if (b.rdy) A.rc[b.type]++; b.owner = A.id; b.upAt = 0; }
    this.railsDirty = true;
    A.gold += D.gold; A.troops += D.troops * 0.5;
    this.eliminate(D, A);
  }

  stepAttack(a) {
    const A = this.players[a.att];
    if (!A.alive) { a.done = true; return; }
    const D = a.tgt > 0 ? this.players[a.tgt] : null;
    if (D && (!D.alive || this.isAlly(a.att, a.tgt))) { this.endAttack(a, true); return; }
    const live = a.q.length - a.head;
    if (live <= 0) { this.endAttack(a, true); return; }
    if (D && D.shieldUntil > this.tick) return;            // the shield holds the front; troops wait
    const blitz = A.blitzUntil > this.tick;
    const rate = (D ? 0.13 : 0.24) * (blitz ? 1.6 : 1);
    const n = Math.min(400, Math.max(1, Math.ceil(live * rate)));
    const dens = D ? D.troops / Math.max(1, D.cells) : 0;
    let per = D ? 4 + dens * 1.5 : 3;
    if (D && D.traitorUntil > this.tick) per *= 0.75;
    if (blitz) per *= 0.6;
    const forts = D && D.sabUntil <= this.tick ? this.blds.filter(b => b.alive && b.rdy && (b.type === FORT || b.type === CAPITAL) && b.owner === D.id) : null;
    const o = this.owner, terr = this.map.terr, W = this.W, tgt = a.tgt, id = a.id;
    let got = 0, guard = n * 4 + 8;
    while (got < n && a.head < a.q.length && guard-- > 0) {
      const i = a.q[a.head++];
      if (o[i] !== tgt) continue;
      if (!this.adj(i, a.att)) { this.mark[i] = 0; continue; }
      const tc = COST[terr[i]];
      let fm = 1;
      if (forts && forts.length) {
        const x = i % W, y = (i / W) | 0;
        for (const f of forts) {
          const r = f.type === CAPITAL ? CAP_R : LV.fortR[f.lvl], mm = f.type === CAPITAL ? CAP_M : LV.fortM[f.lvl];
          if ((f.x - x) ** 2 + (f.y - y) ** 2 <= r * r && mm > fm) fm = mm;
        }
      }
      if (this.rand() < 0.18 + (tc - 1) * 0.3 + (fm > 1 ? 0.2 : 0)) { a.q.push(i); continue; }
      const cost = tc * per * fm;
      if (a.troops < cost) { a.head--; this.endAttack(a, true); return; }
      a.troops -= cost;
      got++;
      if (this.captureCell(i, A, D, dens)) break;
      const j1 = i - 1, j2 = i + 1, j3 = i - W, j4 = i + W;
      if (o[j1] === tgt && this.mark[j1] !== id) { this.mark[j1] = id; a.q.push(j1); }
      if (o[j2] === tgt && this.mark[j2] !== id) { this.mark[j2] = id; a.q.push(j2); }
      if (o[j3] === tgt && this.mark[j3] !== id) { this.mark[j3] = id; a.q.push(j3); }
      if (o[j4] === tgt && this.mark[j4] !== id) { this.mark[j4] = id; a.q.push(j4); }
    }
    if (a.head > 4096 && a.head > a.q.length / 2) { a.q = a.q.slice(a.head); a.head = 0; }
    if (a.troops < 4) this.endAttack(a, true);
  }

  eliminate(D, by) {
    D.alive = false; D.troops = 0; D.cells = 0; D.bc = Z9(); D.rc = Z9();
    this.planes = this.planes.filter(pl => pl.owner !== D.id);
    this.bombers = this.bombers.filter(m => m.att !== D.id);
    for (let k = 1; k < this.players.length; k++) if (this.players[k].vassalOf === D.id) this.players[k].vassalOf = 0;
    D.vassalOf = 0;
    for (const a of this.attacks) if (a.att === D.id) a.done = true;
    for (const b of this.boats) if (b.att === D.id) b.done = true;
    this.wships = this.wships.filter(w => w.owner !== D.id);
    this.ships = this.ships.filter(s => s.owner !== D.id);
    this.trains = this.trains.filter(t => t.owner !== D.id);
    for (const k of [...this.ally.keys()]) if (Math.floor(k / 256) === D.id || k % 256 === D.id) this.ally.delete(k);
    this.pending = this.pending.filter(r => r.from !== D.id);
    if (by && by !== D) by.kills++;
    this.events.push({ t: 'elim', id: D.id, by: by ? by.id : 0 });
    if (this.rand() < 0.6) this.say(D, 'gg');
  }

  // ---------- water paths ----------
  bfsWater(sources, goal) {
    const W = this.W, H = this.H, N = this.N, oc = this.map.ocean, vis = this.vis, prev = this.prev, q = this.bq;
    const st = ++this.stamp;
    let qh = 0, qt = 0;
    for (const s of sources) if (s >= 0 && s < N && oc[s] && vis[s] !== st) { vis[s] = st; prev[s] = -1; q[qt++] = s; }
    while (qh < qt) {
      const k = q[qh++];
      if (goal(k)) { const path = []; for (let c = k; c >= 0; c = prev[c]) path.push(c); return path.reverse(); }
      const x = k % W, y = (k / W) | 0;
      if (x > 0) { const j = k - 1; if (oc[j] && vis[j] !== st) { vis[j] = st; prev[j] = k; q[qt++] = j; } }
      if (x < W - 1) { const j = k + 1; if (oc[j] && vis[j] !== st) { vis[j] = st; prev[j] = k; q[qt++] = j; } }
      if (y > 0) { const j = k - W; if (oc[j] && vis[j] !== st) { vis[j] = st; prev[j] = k; q[qt++] = j; } }
      if (y < H - 1) { const j = k + W; if (oc[j] && vis[j] !== st) { vis[j] = st; prev[j] = k; q[qt++] = j; } }
    }
    return null;
  }
  portWaters(c) { const W = this.W; return [c - 1, c + 1, c - W, c + W].filter(j => this.map.ocean[j]); }
  nextTo(k, c) { const W = this.W; return k - 1 === c || k + 1 === c || k - W === c || k + W === c; }

  // ---------- naval landings ----------
  // 'ok' | 'noport' | 'max' | 'nocoast' | 'nopath' | 'none'
  sendBoat(att, cell, troops) {
    const A = this.players[att];
    if (!A || !A.alive) return 'none';
    const ports = this.ready(PORT, att);
    if (!ports.length) return 'noport';
    if (this.boats.filter(b => !b.done && b.att === att).length >= MAX_BOATS) return 'max';
    const land = this.nearest(cell, 12, j => { const v = this.owner[j]; return v >= 0 && v !== att && !this.isAlly(att, v) && this.coastal(j); });
    if (land < 0) return 'nocoast';
    troops = Math.min(troops, A.troops);
    if (troops < 10) return 'none';
    const src = []; for (const p of ports) src.push(...this.portWaters(p.cell));
    const path = this.bfsWater(src, k => this.nextTo(k, land));
    if (!path) return 'nopath';
    path.push(land);
    A.troops -= troops;
    const tgt = this.owner[land];
    let pl = 1; for (const p of ports) if (p.lvl > pl) pl = p.lvl;
    this.boats.push({ id: this.aid++, att, tgt, troops, path, k: 0, land, done: false, spd: LV.boatSpd[pl] });
    if (tgt > 0 && tgt === this.human) this.events.push({ t: 'boatInc', from: att });
    return 'ok';
  }

  stepBoat(b) {
    const A = this.players[b.att];
    if (!A.alive) { b.done = true; return; }
    b.k += b.spd || 1.6;
    if (b.k < b.path.length - 1) return;
    b.done = true;
    const i = b.land, v = this.owner[i];
    if (v === b.att || v < 0 || this.isAlly(b.att, v)) { A.troops += b.troops; return; }
    const D = v > 0 ? this.players[v] : null;
    const dens = D ? D.troops / Math.max(1, D.cells) : 0;
    const cost = COST[this.map.terr[i]] * (D ? 4 + dens * 1.5 : 3) * 1.5;
    if (b.troops < cost || (D && D.shieldUntil > this.tick)) {
      if (D) D.troops = Math.max(0, D.troops - b.troops * 0.5);
      if (b.att === this.human) this.events.push({ t: 'repelled' });
      return;
    }
    b.troops -= cost;
    if (this.captureCell(i, A, D, dens)) { A.troops += b.troops; return; }
    const ex = this.attacks.find(a => !a.done && a.att === b.att && a.tgt === v);
    if (ex) {
      ex.troops += b.troops;
      for (const j of [i - 1, i + 1, i - this.W, i + this.W]) if (this.owner[j] === v && this.mark[j] !== ex.id) { this.mark[j] = ex.id; ex.q.push(j); }
      return;
    }
    const a = { id: this.aid++, att: b.att, tgt: v, troops: b.troops, q: [], head: 0, done: false, t0: this.tick };
    this.frontier(a);
    if (!a.q.length) { A.troops += b.troops; return; }
    this.attacks.push(a);
    if (v > 0 && v === this.human) this.events.push({ t: 'inc', from: b.att });
  }

  // ---------- trade ships ----------
  tradePath(a, b) {
    const key = a.id * 4096 + b.id;
    if (this.paths.has(key)) return this.paths.get(key);
    const p = this.bfsWater(this.portWaters(a.cell), k => this.nextTo(k, b.cell));
    this.paths.set(key, p);
    return p;
  }

  spawnTrade() {
    const ports = this.ready(PORT);
    for (const p of ports) {
      if (this.tick - p.last < 110 + (p.id % 7) * 10) continue;
      p.last = this.tick;
      let active = 0; for (const s of this.ships) if (s.from === p) active++;
      if (active >= LV.ships[p.lvl]) continue;
      const opts = [];
      for (const q of ports) {
        if (q.owner === p.owner || this.atWar(p.owner, q.owner)) continue;
        const w = this.isAlly(p.owner, q.owner) ? 3 : 1;
        for (let k = 0; k < w; k++) opts.push(q);
      }
      if (!opts.length) continue;
      const q = opts[Math.floor(this.rand() * opts.length)];
      const path = this.tradePath(p, q);
      if (!path || path.length < 8) continue;
      this.ships.push({ id: this.aid++, owner: p.owner, from: p, to: q, path, k: 0, cargo: (40 + path.length * 2.5) * LV.tradeMul[p.lvl], done: false });
    }
  }

  stepShip(s) {
    s.k += 1.2;
    if (s.k < s.path.length - 1) return;
    s.done = true;
    const P = this.players, to = s.to;
    if (!to.alive || !P[s.owner].alive || !P[to.owner].alive || to.owner === s.owner || this.atWar(s.owner, to.owner)) return;
    const bonus = (this.isAlly(s.owner, to.owner) ? 1.5 : 1) * this.cfg.goldMul;
    P[s.owner].gold += s.cargo * bonus;
    P[to.owner].gold += s.cargo * 0.5 * bonus;
    if (s.owner === this.human && s.from.alive) this.events.push({ t: 'pay', cell: s.from.cell, v: s.cargo * bonus });
    if (to.owner === this.human) this.events.push({ t: 'pay', cell: to.cell, v: s.cargo * 0.5 * bonus });
  }

  // ---------- warships ----------
  // 'ok' | 'noport' | 'gold' | 'max' | 'none'
  buildWarship(pid) {
    const p = this.players[pid];
    if (!p || !p.alive) return 'none';
    const ports = this.ready(PORT, pid);
    if (!ports.length) return 'noport';
    if (this.wsCount(pid) >= MAX_WS) return 'max';
    const c = this.wsCost(p);
    if (p.gold < c) return 'gold';
    const port = ports[Math.floor(this.rand() * ports.length)];
    const wat = this.portWaters(port.cell);
    if (!wat.length) return 'noport';
    p.gold -= c;
    this.wships.push({ id: this.aid++, owner: pid, cell: wat[0], hp: 100, path: null, k: 0, home: port, wait: 0 });
    return 'ok';
  }

  stepWarship(w) {
    const W = this.W, P = this.players;
    if (!w.home.alive || w.home.owner !== w.owner) {
      const hs = this.blds.filter(b => b.alive && b.type === PORT && b.owner === w.owner);
      if (hs.length) w.home = hs[0];
    }
    if (!w.path || w.k >= w.path.length - 1) {
      if (--w.wait > 0) return;
      const base = w.home.alive ? w.home.cell : w.cell, bx = base % W, by = (base / W) | 0;
      let tgt = -1;
      for (let t = 0; t < 30 && tgt < 0; t++) {
        const x = bx + Math.round((this.rand() - 0.5) * 52), y = by + Math.round((this.rand() - 0.5) * 52);
        if (x < 1 || y < 1 || x >= W - 1 || y >= this.H - 1) continue;
        const j = y * W + x;
        if (this.map.ocean[j]) tgt = j;
      }
      if (tgt >= 0) w.path = this.bfsWater([w.cell], k => k === tgt);
      w.k = 0; w.wait = 10 + Math.floor(this.rand() * 20);
      if (!w.path) return;
    } else {
      w.k = Math.min(w.path.length - 1, w.k + 0.8);
      w.cell = w.path[Math.floor(w.k)];
    }
    if (this.tick % 2) return;
    const R2 = 49;
    for (const e of this.wships) {
      if (e === w || e.owner === w.owner || this.isAlly(e.owner, w.owner) || e.hp <= 0) continue;
      if (this.dist2(e.cell, w.cell) <= R2) {
        e.hp -= 9;
        if (e.hp <= 0) { this.events.push({ t: 'sunk', kind: 'ws', cell: e.cell, owner: e.owner, by: w.owner }); }
        break;
      }
    }
    for (const b of this.boats) {
      if (b.done || b.att === w.owner || this.isAlly(b.att, w.owner)) continue;
      const c = b.path[Math.min(b.path.length - 2, Math.floor(b.k))];
      if (c >= 0 && this.dist2(c, w.cell) <= R2) { b.done = true; this.events.push({ t: 'sunk', kind: 'boat', cell: c, owner: b.att, by: w.owner, v: b.troops }); }
    }
    for (const s of this.ships) {
      if (s.done || s.owner === w.owner || this.isAlly(s.owner, w.owner)) continue;
      const c = s.path[Math.floor(s.k)];
      if (this.dist2(c, w.cell) <= R2) {
        s.done = true; P[w.owner].gold += s.cargo;
        if (w.owner === this.human || s.owner === this.human) this.events.push({ t: 'trcap', cell: c, owner: s.owner, by: w.owner, v: s.cargo });
      }
    }
    if (w.home.alive && this.dist2(w.home.cell, w.cell) < 64) w.hp = Math.min(100, w.hp + 1);
  }

  // ---------- factories, rails, trains ----------
  rebuildRails() {
    this.railsDirty = false;
    const rails = [], seen = new Set();
    for (const f of this.blds) {
      if (!f.alive || !f.rdy || f.type !== FACTORY) continue;
      const near = [], R2 = LV.railR[f.lvl] ** 2;
      for (const b of this.blds) {
        if (b === f || !b.alive || !b.rdy || b.owner !== f.owner || !(b.type === CITY || b.type === PORT || b.type === FACTORY || b.type === AIRPORT)) continue;
        const d = (b.x - f.x) ** 2 + (b.y - f.y) ** 2;
        if (d <= R2) near.push([d, b]);
      }
      near.sort((a, b) => a[0] - b[0]);
      f.links = [];
      for (const [d, b] of near.slice(0, LV.links[f.lvl])) {
        const key = Math.min(f.id, b.id) * 4096 + Math.max(f.id, b.id);
        const r = { a: f, b, len: Math.sqrt(d), owner: f.owner };
        f.links.push(r);
        if (!seen.has(key)) { seen.add(key); rails.push(r); }
      }
    }
    this.rails = rails;
    this.trains = this.trains.filter(t => t.a.alive && t.b.alive && t.a.owner === t.owner && t.b.owner === t.owner);
  }

  stepTrains() {
    for (const f of this.blds) {
      if (!f.alive || !f.rdy || f.type !== FACTORY || !f.links || !f.links.length || !this.on(f)) continue;
      if (this.tick - f.last < LV.trainCd[f.lvl]) continue;
      f.last = this.tick;
      const r = f.links[Math.floor(this.rand() * f.links.length)];
      const fwd = r.a === f;
      this.trains.push({ owner: f.owner, a: f, b: fwd ? r.b : r.a, t0: this.tick, t1: this.tick + Math.max(10, Math.ceil(r.len / 0.6)), len: r.len, mul: LV.trainMul[f.lvl] });
    }
    const P = this.players;
    for (const t of this.trains) {
      if (this.tick < t.t1) continue;
      t.done = true;
      if (t.a.alive && t.b.alive && t.a.owner === t.owner && t.b.owner === t.owner && P[t.owner].alive) {
        const g = (30 + t.len * 3) * (t.b.type === PORT ? 1.25 : 1) * (t.mul || 1) * this.cfg.goldMul;
        P[t.owner].gold += g;
        if (t.owner === this.human) this.events.push({ t: 'pay', cell: t.b.cell, v: g });
      }
    }
    this.trains = this.trains.filter(t => !t.done);
  }

  // ---------- airports: cargo planes ----------
  spawnPlanes() {
    const ports = this.ready(AIRPORT);
    if (ports.length < 2) return;
    for (const a of ports) {
      if (this.tick - a.last < LV.planeCd[a.lvl] + (a.id % 5) * 8) continue;
      a.last = this.tick;
      const opts = ports.filter(b => b !== a && !this.atWar(a.owner, b.owner));
      if (!opts.length) continue;
      const b = opts[Math.floor(this.rand() * opts.length)];
      const d = Math.sqrt(this.dist2(a.cell, b.cell));
      const own = b.owner === a.owner;
      this.planes.push({ owner: a.owner, from: a, to: b, t0: this.tick, t1: this.tick + Math.max(12, Math.ceil(d / 1.8)), cargo: (25 + d * 2) * (own ? 0.6 : 1) * LV.planeMul[a.lvl] });
    }
  }

  stepPlanes() {
    const P = this.players;
    for (const pl of this.planes) {
      if (this.tick < pl.t1) continue;
      pl.done = true;
      if (!pl.to.alive || !pl.to.rdy || !P[pl.owner].alive) continue;
      const mul = this.cfg.goldMul * (this.isAlly(pl.owner, pl.to.owner) ? 1.3 : 1);
      P[pl.owner].gold += pl.cargo * mul;
      if (pl.owner === this.human && pl.from.alive) this.events.push({ t: 'pay', cell: pl.from.cell, v: pl.cargo * mul });
      if (pl.to.owner !== pl.owner && P[pl.to.owner].alive) {
        P[pl.to.owner].gold += pl.cargo * 0.5 * mul;
        if (pl.to.owner === this.human) this.events.push({ t: 'pay', cell: pl.to.cell, v: pl.cargo * 0.5 * mul });
      }
    }
    this.planes = this.planes.filter(p => !p.done);
  }

  // ---------- missiles ----------
  // 'ok' | 'nosilo' | 'gold' | 'own' | 'ally' | 'none'
  launch(att, cell, kind) {
    kind = kind || 'a';
    const A = this.players[att];
    if (!A || !A.alive) return 'none';
    if (this.cfg.noNukes) return 'disabled';
    const silos = this.ready(SILO, att);
    if (!silos.length) return 'nosilo';
    const need = NUKES[kind].lvl;
    if (!silos.some(b => b.lvl >= need)) return 'lvl';
    const v = this.owner[cell];
    if (v === att) return 'own';
    if (v > 0 && this.isAlly(att, v)) return 'ally';
    const mc = this.missileCost(A, kind);
    if (A.gold < mc) return 'gold';
    let s = null, bd = 1e18;
    for (const b of silos) { if (b.lvl < need || b.cd > this.tick) continue; const d = this.dist2(b.cell, cell); if (d < bd) { bd = d; s = b; } }
    if (!s) return 'reload';
    A.gold -= mc; A.launches[kind]++; A.nukeAt = this.tick;
    s.cd = this.tick + LV.siloCd[s.lvl];
    const dur = Math.round(20 + Math.sqrt(bd) * 0.15);
    const m = { id: this.aid++, att, from: s.cell, to: cell, t0: this.tick, t1: this.tick + dur, done: false, kind, r: NUKES[kind].r, icpt: null };
    this.samIntercept(m, att, cell, dur);
    this.missiles.push(m);
    if (att !== this.human && this.human && this.zoneHas(cell, m.r, this.human)) this.events.push({ t: 'nukeInc', from: att, to: cell, kind });
    return 'ok';
  }

  // enemy air defence covering the target spends one ready charge per incoming missile or bomber
  samIntercept(m, att, cell, dur) {
    for (const b of this.blds) {
      if (b.type !== SAM || !this.on(b) || b.owner === att || this.isAlly(att, b.owner)) continue;
      const R = LV.samR[b.lvl];
      if (this.dist2(b.cell, cell) > R * R) continue;
      const k = b.ch.findIndex(t => t <= this.tick);
      if (k < 0) continue;
      b.ch[k] = this.tick + LV.samCd[b.lvl];
      m.icpt = b; m.ti = this.tick + Math.round(dur * 0.75);
      return true;
    }
    return false;
  }

  // ---------- bombers ----------
  bombCost(p) { return BOMB_COST + BOMB_STEP * p.bombs; }
  // 'ok' | 'noair' | 'notarget' | 'gold' | 'reload' | 'none'
  bomb(att, cell) {
    const A = this.players[att];
    if (!A || !A.alive) return 'none';
    const ports = this.ready(AIRPORT, att);
    if (!ports.length) return 'noair';
    let tb = null, bd = 81;
    for (const b of this.blds) {
      if (!b.alive || b.owner === att || b.type === CAPITAL || this.isAlly(att, b.owner)) continue;
      const d = this.dist2(b.cell, cell);
      if (d <= bd) { bd = d; tb = b; }
    }
    if (!tb) return 'notarget';
    const cost = this.bombCost(A);
    if (A.gold < cost) return 'gold';
    let ap = null, ad = 1e18;
    for (const a of ports) { if (a.bcd > this.tick) continue; const d = this.dist2(a.cell, tb.cell); if (d < ad) { ad = d; ap = a; } }
    if (!ap) return 'reload';
    A.gold -= cost; A.bombs++; ap.bcd = this.tick + BOMB_CD[ap.lvl];
    const dur = Math.max(15, Math.ceil(Math.sqrt(ad) / 2.2));
    const m = { att, from: ap.cell, to: tb.cell, tb, t0: this.tick, t1: this.tick + dur, icpt: null, done: false };
    this.samIntercept(m, att, tb.cell, dur);
    this.bombers.push(m);
    if (tb.owner === this.human) this.events.push({ t: 'bombInc', from: att });
    return 'ok';
  }
  stepBombers() {
    for (const m of this.bombers) {
      if (m.done) continue;
      if (m.icpt && this.tick >= m.ti) {
        if (m.icpt.alive) { m.done = true; this.events.push({ t: 'icpt', m, by: m.icpt.owner, bomber: true }); continue; }
        m.icpt = null;
      }
      if (this.tick < m.t1) continue;
      m.done = true;
      const b = m.tb;
      if (b.alive && b.owner !== m.att && !this.isAlly(m.att, b.owner)) {
        const owner = b.owner;
        this.destroyBuilding(b);
        this.events.push({ t: 'bombed', cell: b.cell, type: b.type, owner, att: m.att });
      }
    }
    this.bombers = this.bombers.filter(m => !m.done);
  }

  // ---------- ultimates ----------
  // 'ok' | 'cd' | 'target' | 'none'
  useUlt(pid, type, target) {
    const p = this.players[pid];
    if (!p || !p.alive) return 'none';
    if (this.tick < p.ultReady) return 'cd';
    const T = this.tick;
    if (type === 'mob') p.troops += this.maxTroops(p) * 0.5;
    else if (type === 'blitz') p.blitzUntil = T + ULT_T.blitz;
    else if (type === 'shield') p.shieldUntil = T + ULT_T.shield;
    else if (type === 'sab') {
      const q = this.players[target];
      if (!q || !q.alive || q === p || this.isAlly(pid, target)) return 'target';
      q.sabUntil = T + ULT_T.sab;
    } else return 'none';
    p.ultReady = T + ULT_CD; p.ults++;
    this.events.push({ t: 'ult', pid, type, target });
    return 'ok';
  }

  zoneHas(c, r, id) {
    const W = this.W, cx = c % W, cy = (c / W) | 0;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const x = cx + dx, y = cy + dy;
      if (x > 0 && y > 0 && x < W - 1 && y < this.H - 1 && this.owner[y * W + x] === id) return true;
    }
    return false;
  }

  impact(m) {
    m.done = true;
    const P = this.players, lost = new Map(), dens = new Map(), W = this.W;
    let hits = [m.to];
    if (m.kind === 'm') {
      // cluster warhead: spread over the target country around the aim point
      const v = this.owner[m.to], cx = m.to % W, cy = (m.to / W) | 0;
      for (let t = 0; t < 200 && hits.length < NUKES.m.n; t++) {
        const x = cx + Math.round((this.rand() - 0.5) * 50), y = cy + Math.round((this.rand() - 0.5) * 50);
        if (x < 1 || y < 1 || x >= W - 1 || y >= this.H - 1) continue;
        const j = y * W + x;
        if ((v > 0 ? this.owner[j] === v : this.owner[j] >= 0) && hits.every(h => this.dist2(h, j) > 64)) hits.push(j);
      }
    }
    for (const c of hits) this.blast(c, m.r, lost, dens);
    const A = P[m.att], kill = NUKES[m.kind].kill;
    for (const [v, n] of lost) {
      const D = P[v];
      D.cells -= n; D.troops = Math.max(0, D.troops - dens.get(v) * n * kill);
      if (D.cells <= 0 && D.alive) this.eliminate(D, A);
    }
    for (const c of hits) this.events.push({ t: 'boom', cell: c, att: m.att, r: m.r, hitHuman: lost.has(this.human) });
  }

  blast(c, r, lost, dens) {
    const W = this.W, cx = c % W, cy = (c / W) | 0, P = this.players;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (dx * dx + dy * dy > r * r) continue;
      const x = cx + dx, y = cy + dy;
      if (x < 1 || y < 1 || x >= W - 1 || y >= this.H - 1) continue;
      const i = y * W + x, v = this.owner[i];
      if (v <= 0) continue;
      if (!dens.has(v)) { const D = P[v]; dens.set(v, D.troops / Math.max(1, D.cells)); }
      lost.set(v, (lost.get(v) || 0) + 1);
      this.owner[i] = 0; this.touch(i);
    }
    for (const b of this.blds) if (b.alive && (b.x - cx) ** 2 + (b.y - cy) ** 2 <= r * r) this.destroyBuilding(b);
    for (const w of this.wships) if (this.dist2(w.cell, c) <= r * r) w.hp = 0;
  }

  // ---------- periodic scan ----------
  scan() {
    const W = this.W, H = this.H, o = this.owner, P = this.players, B = this.border;
    B.fill(0);
    const sx = new Float64Array(P.length), sy = new Float64Array(P.length), cnt = new Int32Array(P.length);
    for (let k = 1; k < P.length; k++) { const p = P[k]; p.nb = 0; p.x0 = W; p.y0 = H; p.x1 = 0; p.y1 = 0; }
    for (let y = 1; y < H - 1; y++) {
      let i = y * W + 1;
      for (let x = 1; x < W - 1; x++, i++) {
        const a = o[i];
        if (a < 0) continue;
        if (a > 0) {
          sx[a] += x; sy[a] += y; cnt[a]++;
          const p = P[a]; if (x < p.x0) p.x0 = x; if (x > p.x1) p.x1 = x; if (y < p.y0) p.y0 = y; if (y > p.y1) p.y1 = y;
        }
        const b1 = o[i + 1], b2 = o[i + W];
        if (b1 >= 0 && b1 !== a) this.pair(a, b1);
        if (b2 >= 0 && b2 !== a) this.pair(a, b2);
      }
    }
    for (let k = 1; k < P.length; k++) {
      const p = P[k];
      p.cells = cnt[k];
      if (p.alive && this.started && p.cells === 0) this.eliminate(p, null);
      if (!cnt[k]) continue;
      let mx = Math.round(sx[k] / cnt[k]), my = Math.round(sy[k] / cnt[k]);
      if (o[my * W + mx] !== k) {
        let found = false;
        for (let r = 1; r < 60 && !found; r++) {
          for (let d = -r; d <= r && !found; d++) {
            const pts = [[mx + d, my - r], [mx + d, my + r], [mx - r, my + d], [mx + r, my + d]];
            for (const [x, y] of pts) if (x > 0 && y > 0 && x < W && y < H && o[y * W + x] === k) { mx = x; my = y; found = true; break; }
          }
        }
      }
      p.lx = mx; p.ly = my;
      if (p.human) p.peak = Math.max(p.peak, p.cells / this.land);
    }
    // alliance expiry: bots renew if they still like each other
    for (const [k, e] of [...this.ally]) {
      if (e > this.tick) continue;
      const a = Math.floor(k / 256), b = k % 256, A = P[a], Bp = P[b];
      this.ally.delete(k);
      if (!A.alive || !Bp.alive) continue;
      let renew = false;
      if (!A.human && !Bp.human) renew = this.botAccepts(A, Bp) && this.botAccepts(Bp, A);
      else { const bot = A.human ? Bp : A, hum = A.human ? A : Bp; renew = this.botAccepts(bot, hum); }
      if (renew) this.ally.set(k, this.tick + ALLY_T);
      if (A.human || Bp.human) this.events.push({ t: renew ? 'allyRenew' : 'allyEnd', other: A.human ? b : a });
    }
    this.pending = this.pending.filter(r => r.exp > this.tick);
    for (let k = 1; k < P.length; k++) { P[k].rc = Z9(); P[k].incB = 0; P[k].capB = 0; P[k].resN = 0; }
    for (const b of this.blds) {
      if (!b.alive) continue;
      if (!b.rdy && b.ready <= this.tick) { b.rdy = true; this.railsDirty = true; if (b.owner === this.human) this.events.push({ t: 'built', type: b.type, cell: b.cell }); }
      if (b.upAt && b.upAt <= this.tick) this.finishUpgrade(b);
      if (!b.rdy) continue;
      const o = P[b.owner];
      o.rc[b.type]++;
      if (o.sabUntil > this.tick) continue;               // sabotaged: buildings give nothing
      o.incB += LV.inc[b.type][b.lvl];
      if (b.type === CITY) o.capB += LV.cap[b.lvl];
    }
    for (const c of this.res) { const v = o[c]; if (v > 0) P[v].resN++; }
    for (let k = 1; k < P.length; k++) {
      const p = P[k];
      if (!p.alive || !p.vassalOf) continue;
      const L = P[p.vassalOf];
      if (!L.alive) { p.vassalOf = 0; continue; }
      if (p.troops > L.troops * 1.2 && this.rand() < 0.01) { this.events.push({ t: 'rebel', id: k, lord: p.vassalOf }); p.vassalOf = 0; }
    }
    if (this.railsDirty) this.rebuildRails();
    if (this.started && !this.result && this.human) {
      const h = P[this.human], cfg = this.cfg, share = this.share(this.human);
      if (cfg.teams) {
        let foes = 0, mates = 0, tc = 0;
        for (let k = 1; k < P.length; k++) if (P[k].alive) { if (P[k].team === h.team) { mates++; tc += P[k].cells; } else foes++; }
        if (!mates) this.result = 'lose';
        else if (!foes || tc / this.land >= 0.6) this.result = 'win';
      } else {
        let others = 0, alive = 1;
        for (let k = 1; k < P.length; k++) if (k !== this.human && P[k].alive) { alive++; if (!this.isAlly(k, this.human)) others++; }
        if (!h.alive) this.result = 'lose';
        else if (cfg.goal ? share >= cfg.goal : share >= 0.6) this.result = 'win';
        else if (others === 0 && alive <= 3) this.result = 'win';
        else if (cfg.timeLimit && this.tick >= cfg.timeLimit) this.result = 'lose';
      }
      if (this.result) this.events.push({ t: 'end', r: this.result });
    }
  }

  // land share of a player together with its vassals
  share(id) {
    let c = this.players[id].cells;
    for (let k = 1; k < this.players.length; k++) if (this.players[k].alive && this.players[k].vassalOf === id) c += this.players[k].cells;
    return c / this.land;
  }

  pair(a, b) {
    if (a > 0 && b > 0) { this.border[a * MAXP + b]++; this.border[b * MAXP + a]++; }
    else if (a === 0 && b > 0) this.players[b].nb++;
    else if (b === 0 && a > 0) this.players[a].nb++;
  }

  // ---------- bots ----------
  randOwn(p, test, tries) {
    const w = p.x1 - p.x0 + 1, h = p.y1 - p.y0 + 1;
    if (w <= 0 || h <= 0) return -1;
    for (let t = 0; t < (tries || 150); t++) {
      const i = (p.y0 + Math.floor(this.rand() * h)) * this.W + p.x0 + Math.floor(this.rand() * w);
      if (this.owner[i] === p.id && test(i)) return i;
    }
    return -1;
  }

  landNeighbors(p) { let n = 0; for (let q = 1; q < this.players.length; q++) if (q !== p.id && this.players[q].alive && this.border[p.id * MAXP + q] && !this.isAlly(p.id, q)) n++; return n; }

  botEconomy(p) {
    if (p.kind === 'tribe') return;
    const ai = p.ai, bc = p.bc, free = i => !this.buildingNear(i, 6);
    const isolated = p.nb === 0 && this.landNeighbors(p) === 0;
    if (!bc[PORT] && (p.cells > 500 || isolated) && p.gold >= this.cost(p, PORT)) {
      const i = this.randOwn(p, i => this.coastal(i) && free(i), 400);
      if (i >= 0 && this.build(p.id, PORT, i) === 'ok') return;
    }
    if (bc[CITY] < 1 + Math.floor(p.cells / 650) && p.gold >= this.cost(p, CITY)) {
      const i = this.randOwn(p, i => this.interior(i) && free(i));
      if (i >= 0 && this.build(p.id, CITY, i) === 'ok') return;
    }
    if (bc[CITY] >= 1 && bc[FACTORY] < 1 + Math.floor(p.cells / 1500) && p.gold >= this.cost(p, FACTORY)) {
      const i = this.randOwn(p, i => this.interior(i) && free(i));
      if (i >= 0 && this.build(p.id, FACTORY, i) === 'ok') return;
    }
    let foe = 0, fs = 0;
    for (let q = 1; q < this.players.length; q++) {
      const o = this.players[q];
      if (q === p.id || !o.alive || !this.border[p.id * MAXP + q] || this.isAlly(p.id, q)) continue;
      const s = o.troops / (p.troops + 1);
      if (s > 1.15 && s > fs) { fs = s; foe = q; }
    }
    if (foe && bc[FORT] < 1 + Math.floor(bc[CITY] / 2) && p.gold >= this.cost(p, FORT)) {
      const i = this.randOwn(p, i => this.adj(i, foe) && free(i), 250);
      if (i >= 0 && this.build(p.id, FORT, i) === 'ok') return;
    }
    if (p.cells > 1500 && bc[SAM] < 1 + Math.floor(p.cells / 3000) && p.gold >= this.cost(p, SAM) &&
        this.blds.some(b => b.alive && b.type === SILO && b.owner !== p.id && !this.isAlly(b.owner, p.id))) {
      const i = this.randOwn(p, i => this.interior(i) && free(i));
      if (i >= 0 && this.build(p.id, SAM, i) === 'ok') return;
    }
    if (p.cells > 1500 && bc[AIRPORT] < 1 + Math.floor(p.cells / 4000) && p.gold >= this.cost(p, AIRPORT)) {
      const i = this.randOwn(p, i => this.interior(i) && free(i));
      if (i >= 0 && this.build(p.id, AIRPORT, i) === 'ok') return;
    }
    if (bc[PORT] && p.cells > 1200 && this.wsCount(p.id) < ai.ws && p.gold >= this.wsCost(p) + 500) { if (this.buildWarship(p.id) === 'ok') return; }
    if (this.rand() < 0.5) {
      const enemySilo = this.blds.some(b => b.alive && b.type === SILO && b.owner !== p.id && !this.isAlly(b.owner, p.id));
      let best = null, bs = 0;
      for (const b of this.blds) {
        if (!b.alive || b.owner !== p.id || !b.rdy || b.upAt || b.lvl >= MAX_LVL) continue;
        let s = { 1: 3, 5: 3, 7: 2.5, 3: 2, 2: foe ? 2.5 : 0.5, 6: enemySilo ? 4 : 0, 4: ai.nuke ? 1.5 : 0 }[b.type] || 0;
        s *= 0.7 + this.rand() * 0.6;
        if (s > bs) { bs = s; best = b; }
      }
      if (best && p.gold >= this.upgradeCost(best) * 2 && this.upgrade(p.id, best.id) === 'ok') return;
    }
    if (p.rc[AIRPORT] && this.rand() < ai.bomb && p.gold >= this.bombCost(p) + 2000) {
      let tb = null, ts = 0;
      for (const b of this.blds) {
        if (!b.alive || b.owner === p.id || b.type === CAPITAL || this.isAlly(p.id, b.owner) || !this.border[p.id * MAXP + b.owner]) continue;
        const s = ({ 6: 5, 4: 4, 5: 3, 1: 2, 7: 2 }[b.type] || 1) * (0.5 + this.rand());
        if (s > ts) { ts = s; tb = b; }
      }
      if (tb && this.bomb(p.id, tb.cell) === 'ok') return;
    }
    if (this.cfg.noNukes) return;
    if (!bc[SILO] && p.cells > ai.siloCells && p.gold >= this.cost(p, SILO)) {
      const i = this.randOwn(p, i => this.interior(i) && free(i));
      if (i >= 0 && this.build(p.id, SILO, i) === 'ok') return;
    }
    if (bc[SILO] && this.tick - p.nukeAt > ai.nukeCd && this.rand() < ai.nuke) {
      const sl = this.bestLvl(SILO, p.id), r = this.rand();
      const kind = sl >= 3 && p.gold >= this.missileCost(p, 'm') + 3000 && r < 0.35 ? 'm' : sl >= 2 && p.gold >= this.missileCost(p, 'h') + 2000 && r < 0.6 ? 'h' : 'a';
      if (p.gold < this.missileCost(p, kind)) return;
      let best = 0, bs = -1;
      for (let q = 1; q < this.players.length; q++) {
        const o = this.players[q];
        if (q === p.id || !o.alive || o.cells < 200 || this.isAlly(p.id, q)) continue;
        let s = o.cells * (this.border[p.id * MAXP + q] ? 2 : 1);
        if (o.human) s /= ai.humanBias;
        if (s > bs) { bs = s; best = q; }
      }
      if (best) {
        const o = this.players[best];
        const c = this.randOwn(o, i => this.interior(i), 60);
        this.launch(p.id, c >= 0 ? c : o.ly * this.W + o.lx, kind);
      }
    }
  }

  botDiplomacy(p) {
    if (p.kind === 'tribe' || p.quit || this.tick < p.allyCd) return;
    p.allyCd = this.tick + 500 + Math.floor(this.rand() * 700);
    // a vassal sends troops to its lord when the lord is under pressure
    if (p.vassalOf) {
      const L = this.players[p.vassalOf];
      let inc = 0; for (const a of this.attacks) if (!a.done && a.tgt === L.id) inc += a.troops;
      if (inc > L.troops * 0.4 && this.rand() < 0.6) { const v = p.troops * 0.12; p.troops -= v; L.troops += v; if (L.id === this.human) this.events.push({ t: 'gift', from: p.id, to: L.id, kind: 'troops', v }); }
      return;
    }
    if (!this.cfg.teams && this.rand() < p.ai.vassal) {
      for (let q = 1; q < this.players.length; q++) {
        const o = this.players[q];
        if (q === p.id || !o.alive || o.human || o.vassalOf || !this.border[p.id * MAXP + q] || o.troops > p.troops * 0.3) continue;
        if (this.requestVassal(p.id, q) === 'ok') return;
      }
    }
    if (this.cfg.noAlly || this.cfg.teams) return;
    const allies = this.alliesOf(p.id);
    // help an ally under pressure
    for (const q of allies) {
      const o = this.players[q];
      let inc = 0; for (const a of this.attacks) if (!a.done && a.tgt === q) inc += a.troops;
      if (inc > o.troops * 0.6 && p.troops / this.maxTroops(p) > 0.6 && this.rand() < 0.5) { this.donate(p.id, q, 'troops', 0.15); break; }
    }
    if (allies.length >= 2 || this.rand() > 0.35 + p.ai.friendly) return;
    let best = 0, bs = -1;
    for (let q = 1; q < this.players.length; q++) {
      const o = this.players[q];
      if (q === p.id || !o.alive || this.isAlly(p.id, q) || o.traitorUntil > this.tick || this.atWar(p.id, q)) continue;
      if (o.cells / this.land > 0.35) continue;
      let s = o.troops / (p.troops + 1) + (this.border[p.id * MAXP + q] ? 0.5 : 0) + this.rand() * 0.4 + (o.human && p.kind === 'player' ? 0.6 : 0);
      if (s > bs) { bs = s; best = q; }
    }
    if (best) this.requestAlly(p.id, best);
  }

  botBoat(p, pct) {
    if (!p.bc[PORT]) return false;
    for (let t = 0; t < 40; t++) {
      const c = Math.floor(this.rand() * this.N), v = this.owner[c];
      if (v < 0 || v === p.id || !this.coastal(c) || this.isAlly(p.id, v)) continue;
      if (v > 0 && this.players[v].troops > p.troops * pct * 1.2) continue;
      return this.sendBoat(p.id, c, p.troops * pct) === 'ok';
    }
    return false;
  }

  botThink(p) {
    if (--p.cd > 0) return;
    const ai = p.ai;
    p.cd = ai.tMin + Math.floor(this.rand() * (ai.tMax - ai.tMin));
    if (p.kind === 'player') {
      if (p.quit || p.afkUntil > this.tick) return;
      if (this.rand() < ai.afk) { p.afkUntil = this.tick + 150 + Math.floor(this.rand() * 450); return; }
      p.peakCells = Math.max(p.peakCells, p.cells);
      if (p.skill < 0.4 && p.peakCells > 400 && p.cells < p.peakCells * 0.35 && this.rand() < 0.05) {
        p.quit = true; this.say(p, 'quit'); this.events.push({ t: 'quit', id: p.id }); return;
      }
      if (!p.saidHi && this.tick > p.hiAt) { p.saidHi = true; if (this.rand() < 0.45) this.say(p, 'hi'); }
    }
    this.botEconomy(p);
    this.botDiplomacy(p);
    const max = this.maxTroops(p), r = p.troops / max;
    let out = 0, nAtk = null;
    for (const a of this.attacks) if (!a.done && a.att === p.id) { out++; if (a.tgt === 0) nAtk = a; }
    if (this.tick >= p.ultReady && this.rand() < ai.ult) {
      let inc = 0; for (const a of this.attacks) if (!a.done && a.tgt === p.id) inc += a.troops;
      if (inc > p.troops * 0.7) this.useUlt(p.id, 'shield');
      else if (out > 0 && r > 0.4) this.useUlt(p.id, 'blitz');
      else if (r < 0.35) this.useUlt(p.id, 'mob');
      else {
        let foe = 0, fb = 0;
        for (let q = 1; q < this.players.length; q++) { const o = this.players[q]; if (q !== p.id && o.alive && this.border[p.id * MAXP + q] && !this.isAlly(p.id, q) && o.incB > fb) { fb = o.incB; foe = q; } }
        if (foe) this.useUlt(p.id, 'sab', foe);
      }
    }
    if (p.nb > 0) {
      if (!nAtk && r > ai.expandAt) { this.startAttack(p.id, 0, p.troops * ai.expandPct); return; }
      if (nAtk && r > 0.8) { this.startAttack(p.id, 0, p.troops * 0.25); return; }
    }
    if (out >= ai.maxAtk + (nAtk ? 1 : 0)) return;
    const need = p.nb > 60 ? ai.warAt + 0.18 : ai.warAt;
    if (r < need) return;
    let best = 0, bs = 1e9, weakAlly = 0, was = 1e9;
    for (let q = 1; q < this.players.length; q++) {
      if (q === p.id) continue;
      const o = this.players[q];
      if (!o.alive || !this.border[p.id * MAXP + q]) continue;
      let s = (o.troops + o.cells * 3) / (p.troops + 1);
      if (this.isAlly(p.id, q)) { if (s < was) { was = s; weakAlly = q; } continue; }
      if (o.human) s *= ai.humanBias;
      if (this.isAttacking(q, p.id)) s *= 0.6;
      if (o.traitorUntil > this.tick) s *= 0.7;
      s *= (0.8 + this.rand() * 0.4) * (1 + 0.25 * o.bc[FORT]);
      if (s < bs) { bs = s; best = q; }
    }
    // a treacherous bot with nowhere else to grow may stab a weak ally in the back
    if (!best && weakAlly && p.nb === 0 && r > 0.9 && was < 0.5 && this.rand() < ai.betray * 0.3) {
      this.breakAlly(p.id, weakAlly); best = weakAlly; bs = 0;
    }
    if (this.rand() < ai.boat || (!best && p.nb === 0)) { if (this.botBoat(p, ai.warPct)) return; }
    if (!best) return;
    if (bs < ai.courage || r > 0.93) this.startAttack(p.id, best, p.troops * ai.warPct);
  }

  step() {
    if (!this.started) return;
    this.tick++;
    const P = this.players;
    const cfg = this.cfg;
    for (let k = 1; k < P.length; k++) {
      const p = P[k];
      if (!p.alive) continue;
      p.troops += this.growth(p) / TPS;
      p.gold += this.income(p) / TPS;
      if (cfg.infGold) p.gold = Math.max(p.gold, 1e9);
      if (cfg.infTroops) p.troops = Math.max(p.troops, this.maxTroops(p));
      if (p.vassalOf) { const L = P[p.vassalOf]; if (L && L.alive) { const tr = this.income(p) / TPS * 0.25; p.gold -= tr; L.gold += tr; } }
    }
    const list = this.attacks;
    for (let k = 0; k < list.length; k++) if (!list[k].done) this.stepAttack(list[k]);
    if (this.tick % 20 === 0 || list.some(a => a.done)) this.attacks = this.attacks.filter(a => !a.done);
    for (const b of this.boats) if (!b.done) this.stepBoat(b);
    for (const w of this.wships) this.stepWarship(w);
    this.wships = this.wships.filter(w => w.hp > 0);
    this.boats = this.boats.filter(b => !b.done);
    if (this.tick % 10 === 0) { this.spawnTrade(); this.spawnPlanes(); }
    this.stepPlanes();
    for (const s of this.ships) if (!s.done) this.stepShip(s);
    this.ships = this.ships.filter(s => !s.done);
    this.stepTrains();
    for (const m of this.missiles) {
      if (m.done) continue;
      if (m.icpt && this.tick >= m.ti) {
        m.done = true;
        if (m.icpt.alive) { this.events.push({ t: 'icpt', m, by: m.icpt.owner }); continue; }
        m.done = false; m.icpt = null;
      }
      if (this.tick >= m.t1) this.impact(m);
    }
    this.missiles = this.missiles.filter(m => !m.done);
    this.stepBombers();
    for (let k = 1; k < P.length; k++) { const p = P[k]; if (p.alive && !p.human) this.botThink(p); }
    if (this.tick % 5 === 0) this.scan();
  }
}

const api = { Game, generateMap, hslRgb, rng, TPS, MAXP, COST, TERRAIN: { WATER, SAND, PLAIN, FOREST, HILL, MOUNT }, AI, MAP_TYPES,
  B: { CITY, FORT, PORT, SILO, FACTORY, SAM, AIRPORT, CAPITAL }, CUSTOM, ULT_CD, ULT_FIRST, ULT_T, BOMB_CD, RES_INC, CAP_R, BCOST, BUILD_T, INCOME, LV, MAX_LVL, UPG, SIZES, GEN_TYPES, REAL_TYPES, mapDims, NUKES, FORT_R, SAM_R, RAIL_R, MAX_BOATS, MAX_WS, ALLY_T, TRAITOR_T };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
