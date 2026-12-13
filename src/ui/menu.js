
// ---------- map thumbnails ----------
const thumbCache = {};
function thumbMap(type, seed) {
  const key = type + ':' + seed;
  if (thumbCache[key]) return thumbCache[key];
  let w = 60, h = 80;
  const R = E.REAL_TYPES.includes(type) || E.CUSTOM[type] ? E.mapDims(type, 'normal') : null;
  if (R) { const f = Math.sqrt(5200 / (R[0] * R[1])); w = Math.round(R[0] * f); h = Math.round(R[1] * f); }
  return (thumbCache[key] = E.generateMap(w, h, seed, type));
}
function drawThumb(canvas, map, th) {
  canvas.width = map.W; canvas.height = map.H;
  const x = canvas.getContext('2d'), im = x.createImageData(map.W, map.H), d = new Uint32Array(im.data.buffer);
  for (let i = 0; i < map.N; i++) { const c = baseColor(map, i, th || THEMES.classic); d[i] = pack(c[0], c[1], c[2]); }
  x.putImageData(im, 0, 0);
}

// ---------- lobbies ----------
const PRESETS = [
  ['classic', {}], ['gold', { gold: true }], ['blitz', { instant: true, fast: true }], ['solo', { noAlly: true }],
  ['horde', { infTroops: true }], ['rich', { infGold: true, instant: true }], ['peace', { noNukes: true }], ['chaos', { gold: true, instant: true, noAlly: true }],
  ['fogwar', { fog: true }], ['crowns', { crystal: true }], ['nations', { realStart: true }], ['nations', { realStart: true, gold: true }], ['teams', {}]
];
const pick = a => a[Math.floor(Math.random() * a.length)];

// ---------- person-like players ----------
const NICK = {
  a: ['Dark', 'Shadow', 'Iron', 'Red', 'Storm', 'Night', 'Ice', 'Fire', 'Lucky', 'Mad', 'Silent', 'Big', 'Lil', 'Toxic', 'Crazy', 'Ghost', 'King', 'Lord', 'Captain', 'Baron', 'Tsar', 'Mr', 'Super', 'Mega', 'Black', 'White', 'Gold', 'Steel', 'Wild', 'Sly'],
  b: ['Wolf', 'Hunter', 'Fox', 'Bear', 'Rider', 'Knight', 'Slayer', 'Boy', 'Master', 'Hawk', 'Viper', 'Tiger', 'Raven', 'Ninja', 'Sniper', 'Eagle', 'Dragon', 'Shark', 'Panda', 'Cat', 'Gamer', 'Pro', 'Warrior', 'Fury', 'Blade', 'Rex', 'Lynx', 'Bison'],
  n: ['Artem', 'Dima', 'Maks', 'Vlad', 'Sanya', 'Kirill', 'Nikita', 'Egor', 'Denis', 'Ilya', 'Lesha', 'Roma', 'Pasha', 'Tima', 'Danya', 'Misha', 'Sergey', 'Andrey', 'Alex', 'Ivan', 'Oleg', 'Gleb', 'Yarik', 'Stas', 'Kostya', 'Zhenya', 'Vova', 'Sasha', 'Liza', 'Katya', 'Nastya', 'Dasha', 'Tom', 'Max', 'Leo', 'Sam', 'Ben', 'Jack', 'Emma', 'Mia'],
  ru: ['Ваня', 'Тёмыч', 'Макс', 'Димон', 'Серёга', 'Кузя', 'Лёха', 'Никитос', 'Батя', 'Дед', 'Гроза', 'Царь', 'Император', 'Шустрый', 'Тихий', 'Барон', 'Генерал', 'Капитан', 'Медведь', 'Волк', 'Лис', 'Ворон', 'Тайфун', 'Шторм', 'Бизон', 'Казак', 'Викинг', 'Самурай', 'Колян', 'Толик'],
  tag: ['RUS', 'KZ', 'BY', 'UZ', 'GG', 'TOP', 'ACE', 'WOLF', '777', 'PRO', 'MSK', 'SPB', 'EKB', 'NSK', 'EU', 'ZZ', 'OG'],
  num: ['7', '13', '77', '99', '228', '1337', '2009', '2010', '2011', '007', '01', '23', '42', '111', '300', '555', '1', '2', '3', '5', '12', '17']
};
function makeNick(taken) {
  const r = Math.random;
  for (let t = 0; t < 20; t++) {
    const st = r();
    let s;
    if (st < 0.3) s = pick(NICK.a) + pick(NICK.b) + (r() < 0.35 ? pick(NICK.num) : '');
    else if (st < 0.58) s = pick(NICK.n) + (r() < 0.5 ? '_' : '') + (r() < 0.7 ? pick(NICK.num) : pick(['pro', 'top', 'x', 'K', 'M', 'S', 'ok', 'gg']));
    else if (st < 0.8) s = (LANG === 'ru' || r() < 0.25) ? pick(NICK.ru) + (r() < 0.4 ? pick(NICK.num) : '') : pick(NICK.n) + pick(NICK.num);
    else s = pick(NICK.b).toLowerCase() + pick(NICK.num);
    if (r() < 0.22) s = s.toLowerCase();
    if (r() < 0.07) s = 'xX' + s + 'Xx';
    if (r() < 0.16) s = `[${pick(NICK.tag)}] ` + s;
    s = s.slice(0, 16);
    if (!taken || !taken.has(s)) { if (taken) taken.add(s); return s; }
  }
  return 'Player' + Math.floor(r() * 9000 + 1000);
}
// skill 0..1, skewed towards newcomers; rating shown in the lobby follows skill
function fakePlayer(taken) {
  const skill = Math.min(1, Math.pow(Math.random(), 1.25));
  return { name: makeNick(taken), skill, rt: Math.round(880 + Math.pow(skill, 1.6) * 1250 + (Math.random() - 0.5) * 160), flag: Math.floor(Math.random() * FLAGS.length) };
}
function fakeRoster(n) { const t = new Set(), out = []; for (let k = 0; k < n; k++) out.push(fakePlayer(t)); return out; }
let tribeUsed = new Set();
function tribeName() {
  for (let t = 0; t < 12; t++) { const s = `${pick(S.tribeA)} ${pick(S.tribeB)}`; if (!tribeUsed.has(s)) { tribeUsed.add(s); return s; } }
  return `${pick(S.tribeA)} ${pick(S.tribeB)}`;
}
const tribeColor = () => E.hslRgb(Math.random() * 360, 0.16 + Math.random() * 0.14, 0.5 + Math.random() * 0.12);

function makeLobby(i) {
  const [pk, md0] = i === 0 ? PRESETS[0] : pick(PRESETS);
  const md = Object.assign({}, md0);
  const type = md.realStart || Math.random() < 0.65 ? pick(E.REAL_TYPES) : pick(E.GEN_TYPES);
  const teams = pk === 'teams' ? pick([2, 3, 4]) : 0;
  const size = pick(['normal', 'normal', 'large', 'large', 'huge', 'compact']);
  const j = () => Math.floor(Math.random() * 3) - 1;
  const slots = { compact: 6, normal: 10, large: 14, huge: 20 }[size] + j() * 2;
  let nations = { compact: 4, normal: 7, large: 10, huge: 14 }[size] + j();
  let tribes = { compact: 8, normal: 20, large: 40, huge: 70 }[size] + j() * 5;
  if (md.realStart) { nations += 8; tribes = Math.round(tribes / 3); }
  const now = Date.now(), ends = now + (40 + Math.random() * 200) * 1000;
  const roster = fakeRoster(Math.max(1, Math.round(slots * (0.15 + Math.random() * 0.45))));
  return { id: Math.random(), preset: pk, mods: Object.assign({}, md), teams, type, size, slots, nations, tribes, roster, next: now + 1500 + Math.random() * 5000,
    diff: pick(['easy', 'normal', 'normal', 'hard']), seed: (Math.random() * 2 ** 31) >>> 0, ends };
}
// players keep joining a public lobby (and now and then someone leaves)
function lobbyLife(l, now, pace) {
  if (now < l.next) return false;
  const left = l.slots - l.roster.length, tl = Math.max(1000, l.ends - now - 2500);
  if (left > 0 && Math.random() < 0.93) { const t = new Set(l.roster.map(r => r.name)); l.roster.push(fakePlayer(t)); }
  else if (l.roster.length > 2 && !l.room) { const i = l.roster.findIndex(r => !r.me); if (i >= 0) l.roster.splice(i, 1); }
  const rest = Math.max(1, l.slots - l.roster.length);
  l.next = now + Math.min(pace || 7000, tl / rest) * (0.4 + Math.random() * 0.9);
  if (l.roster.length >= l.slots) l.ends = Math.min(l.ends, now + 6000);
  return true;
}
let lobbies = [];
function lobbyTags(l) {
  return `<i>${S.sizes[l.size]}</i><i>${l.nations} ${S.nationsW}</i>` + (l.tribes ? `<i>${l.tribes} ${S.tribesW}</i>` : '') + `<i>${S.diffs[l.diff]}</i>` + (l.teams ? `<i class="k">${l.teams} ${S.teamW2}</i>` : '') + Object.keys(l.mods).map(k => `<i class="k">${S.mods[k]}</i>`).join('');
}
function renderLobby(k) {
  const l = lobbies[k], el = $('lob' + k);
  el.innerHTML = `<canvas class="th"></canvas><div class="lch"><div><b>${mapName(l.type)}</b><span>${S.presets[l.preset]}</span></div><em id="lt${k}"></em></div><div class="lpl">${svg('ally')}<b id="lp${k}"></b><div class="bar"><i id="lpb${k}"></i></div></div><div class="tags">${lobbyTags(l)}</div><button class="go" data-lob="${k}">${S.enter}</button>`;
  lobbyCount(k);
  drawThumb(el.querySelector('canvas'), thumbMap(l.type, l.seed), theme);
}
function initLobbies() {
  lobbies = [0, 1, 2, 3].map(makeLobby);
  $('lobs').innerHTML = lobbies.map((_, k) => `<div class="lc" id="lob${k}"></div>`).join('');
  $('ldots').innerHTML = lobbies.map(() => '<i></i>').join('');
  lobbies.forEach((_, k) => renderLobby(k));
  tickLobbies();
}
function lobbyCount(k) {
  const l = lobbies[k], a = $('lp' + k), b = $('lpb' + k);
  if (a) a.textContent = `${l.roster.length}/${l.slots}`;
  if (b) b.style.width = (l.roster.length / l.slots * 100).toFixed(0) + '%';
}
function tickLobbies() {
  if (phase !== 'menu') return;
  const now = Date.now();
  lobbies.forEach((l, k) => {
    if (l.room) return;
    if (l.ends <= now) { lobbies[k] = makeLobby(k); renderLobby(k); }
    else if (lobbyLife(l, now)) lobbyCount(k);
    const el = $('lt' + k); if (el) el.textContent = mmss((lobbies[k].ends - now) / 1000);
  });
}
$('lobs').addEventListener('click', e => {
  const b = e.target.closest('[data-lob]'); if (!b) return;
  openRoom(+b.dataset.lob);
});

// ---------- waiting room ----------
// A live player who joins takes the seat of the strongest person-like bot, so the room never looks emptier
// and newcomers do not meet the toughest opponent. The real server does the same (docs/multiplayer.md).
let room = null;
function openRoom(k) {
  const l = lobbies[k], now = Date.now();
  const nm = ($('nm').value.trim() || S.player).slice(0, 16);
  let si = -1;
  l.roster.forEach((r, i) => { if (!r.me && (si < 0 || r.skill > l.roster[si].skill)) si = i; });
  const me = { name: nm, me: true, rt: store.get().rating || 1000, flag: prof().flag || 0 };
  if (si >= 0 && l.roster.length >= Math.min(l.slots, 3)) l.roster.splice(si, 1, me); else l.roster.push(me);
  l.room = true;
  room = { k, l, ends: Math.min(l.ends, now + 9000 + Math.random() * 9000), shown: 0 };
  l.next = now + 700 + Math.random() * 1200;
  $('rmMap').textContent = mapName(l.type); $('rmPre').textContent = S.presets[l.preset];
  $('rmTags').innerHTML = lobbyTags(l);
  drawThumb($('rmTh'), thumbMap(l.type, l.seed), theme);
  $('rmAi').textContent = `${S.aiW}: ${l.nations} ${S.nationsW}` + (l.tribes ? ` · ${l.tribes} ${S.tribesW}` : '');
  $('rmList').innerHTML = '';
  show('room', true); buzz();
  renderRoom(true);
}
function renderRoom(all) {
  const l = room.l, list = $('rmList');
  if (all || list.children.length !== l.slots || room.shown !== l.roster.map(r => r.name).join('|')) {
    room.shown = l.roster.map(r => r.name).join('|');
    let h = '';
    for (let i = 0; i < l.slots; i++) {
      const r = l.roster[i];
      h += r ? `<div class="${r.me ? 'me' : ''}"><canvas data-f="${r.flag}"></canvas><span>${esc(r.name)}${r.me ? ` (${S.youW})` : ''}</span><small>${rankName(r.rt)}</small></div>` : '<div class="emp"><span>…</span></div>';
    }
    list.innerHTML = h;
    list.querySelectorAll('canvas[data-f]').forEach(cv => { cv.width = 42; cv.height = 28; drawFlag(cv.getContext('2d'), FLAGS[+cv.dataset.f] || FLAGS[0], 0, 0, 42, 28); });
  }
  const now = Date.now(), full = l.roster.length >= l.slots;
  $('rmCnt').textContent = `${S.playersL} ${l.roster.length}/${l.slots}`;
  $('rmTime').textContent = mmss((room.ends - now) / 1000);
  $('rmGo').textContent = full || room.ends - now < 5000 ? `${S.startsIn} ${Math.max(0, Math.ceil((room.ends - now) / 1000))}` : S.waitP;
}
function tickRoom() {
  if (!room) return;
  const l = room.l, now = Date.now();
  if (lobbyLife(l, now, 2200) && l.roster.length >= l.slots) room.ends = Math.min(room.ends, now + 4000);
  if (now >= room.ends) {
    const c = { type: l.type, size: l.size, nations: l.nations, tribes: l.tribes, diff: l.diff, mods: l.mods, seed: l.seed, teams: l.teams || 0, roster: l.roster.filter(r => !r.me) };
    lobbies[room.k] = makeLobby(room.k); renderLobby(room.k);
    room = null; show('room', false);
    startGame(c); return;
  }
  renderRoom(false);
}
function leaveRoom() {
  if (!room) return;
  const l = room.l, i = l.roster.findIndex(r => r.me);
  if (i >= 0) l.roster.splice(i, 1);
  l.room = false; room = null; show('room', false); lobbyCount(lobbies.indexOf(l));
}
$('rmLeave').addEventListener('click', leaveRoom);
$('rmBack').addEventListener('click', leaveRoom);

// ---------- create lobby ----------
const cfgC = { type: 'europe', size: 'normal', bots: 12, tribes: 15, diff: 'normal', mods: {} };
function openCreate() {
  const tile = t => `<button data-map="${t}" class="${t === cfgC.type ? 'on' : ''}"><canvas class="th"></canvas>${mapName(t)}</button>`;
  $('mgReal').innerHTML = E.REAL_TYPES.map(tile).join('');
  $('mgGen').innerHTML = E.GEN_TYPES.map(tile).join('');
  document.querySelectorAll('#create [data-map]').forEach(b => drawThumb(b.querySelector('canvas'), thumbMap(b.dataset.map, 77), theme));
  $('cMods').innerHTML = MODS.concat(['fog', 'crystal', 'realStart']).map(k => `<button data-mod="${k}" class="${cfgC.mods[k] ? 'on' : ''}">${S.mods[k]}</button>`).join('');
  const mine = customList();
  $('mgMine').innerHTML = mine.map(c => `<button data-map="${c.id}"><canvas class="th"></canvas>${esc(c.name)}</button>`).join('');
  show('myMapsH', mine.length > 0);
  mine.forEach(c => { loadCustomMap(c.id); const b = $('mgMine').querySelector(`[data-map="${c.id}"]`); drawThumb(b.querySelector('canvas'), thumbMap(c.id, 1), theme); });
  syncCreate();
  show('create', true);
}
function syncCreate() {
  document.querySelectorAll('#create [data-map]').forEach(b => b.classList.toggle('on', b.dataset.map === cfgC.type));
  document.querySelectorAll('#cSize button').forEach(b => b.classList.toggle('on', b.dataset.v === cfgC.size));
  document.querySelectorAll('#cDiff button').forEach(b => b.classList.toggle('on', b.dataset.v === cfgC.diff));
  document.querySelectorAll('#cMods button').forEach(b => {
    b.classList.toggle('on', !!cfgC.mods[b.dataset.mod]);
    if (b.dataset.mod === 'realStart') b.disabled = !E.REAL_TYPES.includes(cfgC.type);
  });
  document.querySelectorAll('#cTeams button').forEach(b => b.classList.toggle('on', +b.dataset.v === (cfgC.teams | 0)));
  $('cBots').value = cfgC.bots; $('cBotsV').textContent = cfgC.bots;
  if (cfgC.tribes === undefined) cfgC.tribes = 15;
  $('cTribes').value = cfgC.tribes; $('cTribesV').textContent = cfgC.tribes;
  show('hugeWarn', cfgC.size === 'huge');
}
$('create').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.map) cfgC.type = t.dataset.map;
  else if (t.dataset.mod) { const k = t.dataset.mod; if (cfgC.mods[k]) delete cfgC.mods[k]; else cfgC.mods[k] = true; }
  else if (t.parentNode.id === 'cSize') { cfgC.size = t.dataset.v; cfgC.bots = { compact: 7, normal: 12, large: 18, huge: 26 }[cfgC.size]; cfgC.tribes = { compact: 5, normal: 15, large: 30, huge: 50 }[cfgC.size]; }
  else if (t.parentNode.id === 'cDiff') cfgC.diff = t.dataset.v;
  else if (t.closest('#cTeams')) cfgC.teams = +t.closest('button').dataset.v;
  else if (t.hasAttribute('data-close')) { show('create', false); return; }
  else if (t.id === 'cStart') {
    show('create', false); store.patch({ lastCfg: cfgC });
    if (!E.REAL_TYPES.includes(cfgC.type)) delete cfgC.mods.realStart;
    startGame(Object.assign({ seed: (Math.random() * 2 ** 31) >>> 0 }, cfgC, { mods: Object.assign({}, cfgC.mods) })); return;
  }
  syncCreate();
});
$('cBots').addEventListener('input', e => { cfgC.bots = +e.target.value; $('cBotsV').textContent = cfgC.bots; });
$('cTribes').addEventListener('input', e => { cfgC.tribes = +e.target.value; $('cTribesV').textContent = cfgC.tribes; });

// ---------- shop ----------
function renderTok() { const t = prof().tokens; $('bTok').innerHTML = `${svg('gem')}${t}`; $('sTok').innerHTML = `${svg('gem')}${t}`; }
const previewMap = () => thumbMap('continent', 5);
function priceTag(owned, price, on) { return on ? `<em class="own">${S.equip}</em>` : owned || !price ? `<em class="own">${price ? S.owned : S.free}</em>` : `<em>${price} ${S.price}</em>`; }
function renderShop() {
  const p = prof();
  $('gThemes').innerHTML = Object.keys(THEMES).map(k => `<button data-th="${k}" class="${p.theme === k ? 'on' : ''}"><canvas></canvas>${S.th[k]}${priceTag(p.owned.includes('th:' + k), THEMES[k].price, p.theme === k)}</button>`).join('');
  document.querySelectorAll('#gThemes [data-th]').forEach(b => drawThumb(b.querySelector('canvas'), previewMap(), THEMES[b.dataset.th]));
  $('gSkins').innerHTML = Object.keys(SKINS).map(k => `<button data-sk="${k}" class="${p.skin === k ? 'on' : ''}"><canvas width="40" height="30"></canvas>${S.sk[k]}${priceTag(p.owned.includes('sk:' + k), SKINS[k], p.skin === k)}</button>`).join('');
  document.querySelectorAll('#gSkins [data-sk]').forEach(b => drawSkin(b.querySelector('canvas'), b.dataset.sk));
  $('gCols').innerHTML = COLORS.map((c, i) => `<button data-col="${i}" class="${p.color === i ? 'on' : ''}" style="background:${rgb(c)}" aria-label="${i}"></button>`).join('');
  show('upRow', p.skin === 'custom');
  document.querySelectorAll('#upMode button').forEach(b => b.classList.toggle('on', b.dataset.v === p.imgMode));
  renderTok(); renderStars();
}
function drawSkin(c, k) {
  const w = 40, h = 30, x = c.getContext('2d'), im = x.createImageData(w, h), d = new Uint32Array(im.data.buffer);
  const col = { r: myColor[0], g: myColor[1], b: myColor[2] }, oW = W, oSkin = skin, oMode = imgMode;
  W = w; skin = k;
  for (let i = 0; i < w * h; i++) { const s = skinRGB(i, col); d[i] = pack(clamp(s[0]), clamp(s[1]), clamp(s[2])); }
  W = oW; skin = oSkin; imgMode = oMode;
  x.putImageData(im, 0, 0);
}
function buyOrEquip(kind, key, price) {
  const p = prof(), id = kind + ':' + key;
  if (price && !p.owned.includes(id)) {
    if (p.tokens < price) { toast(`${S.need} ${price - p.tokens}`); return; }
    p.owned.push(id); p.tokens -= price;
    toast(`${S.bought} ${kind === 'th' ? S.th[key] : S.sk[key]}`, 'good');
  }
  store.patch(kind === 'th' ? { owned: p.owned, tokens: p.tokens, theme: key } : { owned: p.owned, tokens: p.tokens, skin: key });
  applyProfile();
  if (kind === 'sk' && key === 'custom' && !custom.tile) toast(S.needImg);
  renderShop();
}
$('shop').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.hasAttribute('data-close')) { show('shop', false); refreshMenuMap(); return; }
  if (t.dataset.th) buyOrEquip('th', t.dataset.th, THEMES[t.dataset.th].price);
  else if (t.dataset.sk) buyOrEquip('sk', t.dataset.sk, SKINS[t.dataset.sk]);
  else if (t.dataset.col !== undefined) { store.patch({ color: +t.dataset.col }); applyProfile(); renderShop(); }
  else if (t.parentNode.id === 'upMode') { store.patch({ imgMode: t.dataset.v }); applyProfile(); renderShop(); }
  else if (t.id === 'bAd') showAd();
});
$('upF').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    let n = 0;
    const done = () => { if (++n === 2) { toast(custom.tile ? S.imgOk : S.imgBad, custom.tile ? 'good' : 'bad'); renderShop(); } };
    loadImg(rd.result, 32, r => { if (r) { custom.tile = r; try { localStorage.setItem('rubezh.img32', r.url); } catch (_) {} } done(); });
    loadImg(rd.result, 128, r => { if (r) { custom.stretch = r; try { localStorage.setItem('rubezh.img128', r.url); } catch (_) {} } done(); });
  };
  rd.readAsDataURL(f);
  e.target.value = '';
});
$('bShop').addEventListener('click', () => { renderShop(); show('shop', true); });
$('bTok').addEventListener('click', () => { renderShop(); show('shop', true); });

// rewarded ad (demo stand-in for a real ad SDK)
let adTimer = 0;
function showAd() {
  const total = 5;
  let left = total;
  show('adm', true);
  const bar = $('adP'), btn = $('adX');
  btn.disabled = true; btn.textContent = `${S.adWait} ${left}`; bar.style.width = '0%';
  clearInterval(adTimer);
  adTimer = setInterval(() => {
    left--;
    bar.style.width = ((total - left) / total * 100) + '%';
    if (left > 0) btn.textContent = `${S.adWait} ${left}`;
    else { clearInterval(adTimer); btn.disabled = false; btn.textContent = S.adTake; }
  }, 1000);
}
$('adX').addEventListener('click', () => {
  show('adm', false);
  const p = prof(); store.patch({ tokens: p.tokens + 1 });
  toast(S.gotTok, 'good'); buzz('medium'); renderShop();
});

// ---------- flow ----------
function botColor(k) {
  let hue = (k * 137.508 + 20) % 360;
  if (Math.abs(hue - 255) < 26) hue = (hue + 52) % 360;
  return E.hslRgb(hue, k % 2 ? 0.5 : 0.62, k % 3 === 0 ? 0.64 : 0.55);
}
function shuffled(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function botNames(map, n) {
  const sp = map.spawns || [], gen = shuffled(S.names), out = [];
  for (let k = 0; k < n; k++) out.push(sp[k] ? sp[k][LANG === 'ru' ? 2 : 3] : gen[k % gen.length]);
  return out;
}

let demoSrc = null;
function startDemo() {
  const l = lobbies[0] || makeLobby(0);
  demoSrc = l;
  const g = new E.Game({ seed: l.seed, type: l.type, size: 'normal' });
  const names = botNames(g.map, 10);
  for (let k = 0; k < 10; k++) g.addPlayer(names[k], botColor(k), false, 'hard');
  flagOf = g.players.map(p => p ? randFlag() : null);
  g.spawnBots(); g.begin();
  phase = 'menu'; speed = 1; mods = {};
  attach(g);
}
function refreshMenuMap() { if (phase === 'menu' && game) { mc = null; attach(game); lobbies.forEach((_, k) => renderLobby(k)); } }

function hideGameUi() {
  setMode(null); closeSheets();
  ['end', 'hud', 'ctl', 'spawn', 'pause', 'lb', 'req', 'share'].forEach(id => show(id, false));
  $('atk').innerHTML = ''; atkHtml = '';
  $('fxbar').innerHTML = ''; $('fxbar').dataset.h = '';
}

function engineCfg(m, c) {
  return { goldMul: m.gold ? 3 : 1, startGold: m.gold ? 5000 : 300, instant: !!m.instant, infGold: !!m.infGold, infTroops: !!m.infTroops, noAlly: !!m.noAlly, noNukes: !!m.noNukes,
    crystal: !!m.crystal, realStart: !!m.realStart && E.REAL_TYPES.includes(c.type), teams: c.teams | 0, goal: c.goal || 0, timeLimit: c.time ? c.time * E.TPS : 0 };
}
const TEAMC = [null, null, [230, 57, 70], [20, 170, 160], [232, 190, 30]];
function teamColor(team, k) {
  const base = team === 1 ? myColor : TEAMC[team];
  const f = [1, 0.78, 1.18, 0.9, 1.08][k % 5];
  return base.map(v => Math.max(0, Math.min(255, Math.round(v * f))));
}

function startGame(c) {
  show('load', true);
  setTimeout(() => {
    mods = c.mods || {};
    const cfg = engineCfg(mods, c);
    if (c.type.startsWith('custom:')) loadCustomMap(c.type);
    const g = new E.Game({ seed: c.seed, type: c.type, size: c.size, cfg });
    const nm = ($('nm').value.trim() || S.player).slice(0, 16);
    store.patch({ name: nm });
    g.addPlayer(nm, myColor.slice(), true);
    const roster = (c.roster || []).slice(0, 40);
    let n = Math.max(roster.length ? 0 : 1, Math.min(40, (c.nations !== undefined ? c.nations : c.bots) | 0));
    if (cfg.realStart && g.map.spawns) n = Math.max(0, Math.min(n, g.map.spawns.length - roster.length));
    const names = botNames(g.map, n);
    for (let k = 0; k < n; k++) g.addPlayer(names[k], botColor(k), false, c.diff);
    pendingP = [];
    roster.forEach((r, i) => { const id = g.addPlayer(r.name, botColor(n + i + 3), false, c.diff, 'player', r.skill); pendingP.push({ id, at: 800 + Math.random() * 11000 }); });
    tribeUsed = new Set();
    const nt = Math.max(0, Math.min(E.MAXP - 1 - g.players.length, c.tribes | 0));
    for (let k = 0; k < nt; k++) g.addPlayer(tribeName(), tribeColor(), false, c.diff, 'tribe');
    if (cfg.teams) {
      g.assignTeams(cfg.teams);
      const cnt = {};
      for (const p of g.players) if (p && !p.human && p.team) { cnt[p.team] = (cnt[p.team] || 0) + 1; p.color = teamColor(p.team, cnt[p.team]); }
    }
    flagOf = g.players.map(p => p ? (p.human ? FLAGS[prof().flag || 0] : p.kind === 'tribe' ? null : p.kind === 'player' ? FLAGS[roster[p.id - 2 - n].flag] || randFlag() : randFlag()) : null);
    if (cfg.realStart) { g.realBorders(); pendingP = pendingP.filter(q => !g.players[q.id].spawned); }
    g.spawnBots();
    hideGameUi();
    phase = 'spawn'; endShown = false; paused = false; lastInc = {}; hints = {}; speed = mods.fast ? 2 : 1; lastGame = c;
    buildGrid();
    attach(g, true); fit();
    $('lbm').textContent = [mapName(c.type), S.sizes[c.size]].concat(Object.keys(mods).map(k => S.mods[k])).join(' · ');
    show('menu', false); show('load', false);
    if (mods.randomSpawn && !cfg.realStart) { g.randomHumanSpawn(); startPlay(); return; }
    spawnLeft = spawnTotal = cfg.realStart ? 25000 : 15000; $('bGo').disabled = true;
    $('spawn').querySelector('b').textContent = cfg.realStart ? S.pickCountry : (S.ui ? S.ui.pick : 'Выберите стартовую точку');
    $('spawn').querySelector('[data-i="pickSub"]').textContent = cfg.realStart ? S.pickCountrySub : (S.ui ? S.ui.pickSub : 'Нажмите на свободную землю');
    show('spawn', true);
  }, 30);
}
let lastGame = null, pendingP = [], spawnTotal = 15000;
// person-like players drop onto the map one by one during the spawn phase, some right next to you
function spawnPending(all) {
  if (!pendingP.length) return;
  const el = spawnTotal - spawnLeft, h = game.players[game.human];
  pendingP = pendingP.filter(q => {
    if (!all && q.at > el) return true;
    game.spawnOne(q.id, !all && h.spawned && Math.random() < 0.35 ? h.capCell : -1);
    return false;
  });
}

function startPlay() {
  if (phase !== 'spawn') return;
  if (!game.players[game.human].spawned) game.randomHumanSpawn();
  spawnPending(true);
  game.begin();
  phase = 'play'; acc = 0; sabBy = {};
  MS = { start: Date.now(), type: lastGame ? lastGame.type : '', diff: lastGame ? lastGame.diff : 'normal', teams: game.cfg.teams, scen: lastGame && lastGame.scen };
  show('spawn', false); show('hud', true); show('ctl', true);
  if (mods.fog) updateFog();
  toast(S.hint);
}

function toMenu() {
  hideGameUi();
  show('menu', true); menuStats(); renderTok(); renderRank(); questDot();
  phase = 'menu'; MS = null;
  startDemo();
}
function menuStats() {
  const st = store.get();
  $('st').textContent = `${S.wins}: ${st.wins || 0}` + (st.best ? ` · ${S.best} ${mmss(st.best)}` : '');
}

$('bCreate').addEventListener('click', openCreate);
$('bGo').addEventListener('click', startPlay);
$('bAgain').addEventListener('click', () => { if (lastGame) startGame(Object.assign({}, lastGame, { seed: (Math.random() * 2 ** 31) >>> 0 }, lastGame.roster ? { roster: fakeRoster(lastGame.roster.length) } : {})); });
$('bMenu').addEventListener('click', toMenu);
$('bCont').addEventListener('click', () => { show('end', false); paused = false; });
$('bLb').addEventListener('click', () => { $('lb').hidden = !$('lb').hidden; renderHud(); });
$('bPs').addEventListener('click', () => {
  if (phase !== 'play' || endShown) return;
  paused = !paused; show('pause', paused);
  $('psI').setAttribute('d', paused ? 'M8 5l11 7-11 7z' : 'M9 5v14M15 5v14');
});

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  CW = window.innerWidth; CH = window.innerHeight;
  cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR);
  cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
  if (game) { if (phase === 'menu') fit(); else clampCam(); }
}
window.addEventListener('resize', resize);

function initTG() {
  const w = tg(); if (!w) return;
  try {
    w.ready(); w.expand();
    if (w.disableVerticalSwipes) w.disableVerticalSwipes();
    if (w.setHeaderColor) w.setHeaderColor('#0e1a22');
    if (w.setBackgroundColor) w.setBackgroundColor('#0e1a22');
    const u = w.initDataUnsafe && w.initDataUnsafe.user;
    if (u) {
      if (u.language_code) setLang(u.language_code);
      if (!store.get().name && u.first_name) $('nm').value = u.first_name.slice(0, 16);
    }
    menuStats(); initLobbies();
  } catch (e) {}
}

let lastHud = 0, lastT = performance.now(), lastLob = 0, lastRoom = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(250, now - lastT); lastT = now;
  if (phase === 'menu') {
    acc += dt; let k = 0;
    while (acc >= 100 && k < 3) { game.step(); acc -= 100; k++; }
    if (k === 3) acc = 0;
    for (const ev of game.events) if (ev.t === 'boom') booms.push({ cell: ev.cell, r: ev.r, t: now });
    game.events.length = 0;
    if (game.tick > 3000 || game.players.filter(p => p && p.alive).length < 2) startDemo();
    if (now - lastLob > 1000) { lastLob = now; tickLobbies(); }
    if (room && now - lastRoom > 250) { lastRoom = now; tickRoom(); }
  } else if (phase === 'spawn') {
    spawnLeft -= dt;
    spawnPending(false);
    $('cd').textContent = Math.max(0, Math.ceil(spawnLeft / 1000)) + ' ' + S.s;
    if (spawnLeft <= 0) startPlay();
  } else if (phase === 'play' && !paused) {
    if (mods.fog && now - fogAt > 500) { fogAt = now; updateFog(); }
    acc += dt * speed; let k = 0;
    while (acc >= 100 && k < 8) { game.step(); acc -= 100; k++; }
    if (k === 8) acc = 0;
    handleEvents();
  }
  drain();
  draw(now);
  if (phase === 'play' && now - lastHud > 150) { lastHud = now; renderHud(); }
}

