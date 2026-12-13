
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
function makeLobby(i) {
  const [pk, md0] = i === 0 ? PRESETS[0] : pick(PRESETS);
  const md = Object.assign({}, md0);
  const type = md.realStart || Math.random() < 0.65 ? pick(E.REAL_TYPES) : pick(E.GEN_TYPES);
  const teams = pk === 'teams' ? pick([2, 3, 4]) : 0;
  const size = pick(['normal', 'normal', 'large', 'large', 'huge', 'compact']);
  const bots = { compact: 7, normal: 12, large: 18, huge: 26 }[size] + Math.floor(Math.random() * 4) - 1;
  return { id: Math.random(), preset: pk, mods: Object.assign({}, md), teams, type, size, bots, diff: pick(['easy', 'normal', 'normal', 'hard']), seed: (Math.random() * 2 ** 31) >>> 0, ends: Date.now() + (40 + Math.random() * 200) * 1000 };
}
let lobbies = [];
function lobbyTags(l) {
  return `<i>${S.sizes[l.size]}</i><i>${l.bots} ${S.bots}</i><i>${S.diffs[l.diff]}</i>` + (l.teams ? `<i class="k">${l.teams} ${S.teamW2}</i>` : '') + Object.keys(l.mods).map(k => `<i class="k">${S.mods[k]}</i>`).join('');
}
function renderLobby(k) {
  const l = lobbies[k], el = $('lob' + k);
  el.innerHTML = `<canvas class="th"></canvas><div class="lch"><div><b>${mapName(l.type)}</b><span>${S.presets[l.preset]}</span></div><em id="lt${k}"></em></div><div class="tags">${lobbyTags(l)}</div><button class="go" data-lob="${k}">${S.enter}</button>`;
  drawThumb(el.querySelector('canvas'), thumbMap(l.type, l.seed), theme);
}
function initLobbies() {
  lobbies = [0, 1, 2, 3].map(makeLobby);
  $('lobs').innerHTML = lobbies.map((_, k) => `<div class="lc" id="lob${k}"></div>`).join('');
  $('ldots').innerHTML = lobbies.map(() => '<i></i>').join('');
  lobbies.forEach((_, k) => renderLobby(k));
  tickLobbies();
}
function tickLobbies() {
  if (phase !== 'menu') return;
  const now = Date.now();
  lobbies.forEach((l, k) => {
    if (l.ends <= now) { lobbies[k] = makeLobby(k); renderLobby(k); }
    const el = $('lt' + k); if (el) el.textContent = mmss((lobbies[k].ends - now) / 1000);
  });
}
$('lobs').addEventListener('click', e => {
  const b = e.target.closest('[data-lob]'); if (!b) return;
  const l = lobbies[+b.dataset.lob];
  startGame({ type: l.type, size: l.size, bots: l.bots, diff: l.diff, mods: l.mods, seed: l.seed, teams: l.teams || 0 });
});

// ---------- create lobby ----------
const cfgC = { type: 'europe', size: 'normal', bots: 12, diff: 'normal', mods: {} };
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
  show('hugeWarn', cfgC.size === 'huge');
}
$('create').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.map) cfgC.type = t.dataset.map;
  else if (t.dataset.mod) { const k = t.dataset.mod; if (cfgC.mods[k]) delete cfgC.mods[k]; else cfgC.mods[k] = true; }
  else if (t.parentNode.id === 'cSize') { cfgC.size = t.dataset.v; cfgC.bots = { compact: 7, normal: 12, large: 18, huge: 26 }[cfgC.size]; }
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
    let n = Math.max(1, Math.min(30, c.bots | 0));
    if (cfg.realStart && g.map.spawns) n = Math.min(n, g.map.spawns.length);
    const names = botNames(g.map, n);
    for (let k = 0; k < n; k++) g.addPlayer(names[k], botColor(k), false, c.diff);
    if (cfg.teams) {
      g.assignTeams(cfg.teams);
      const cnt = {};
      for (const p of g.players) if (p && !p.human) { cnt[p.team] = (cnt[p.team] || 0) + 1; p.color = teamColor(p.team, cnt[p.team]); }
    }
    flagOf = g.players.map(p => p ? (p.human ? FLAGS[prof().flag || 0] : randFlag()) : null);
    if (cfg.realStart) g.realBorders(); else g.spawnBots();
    hideGameUi();
    phase = 'spawn'; endShown = false; paused = false; lastInc = {}; hints = {}; speed = mods.fast ? 2 : 1; lastGame = c;
    buildGrid();
    attach(g, true); fit();
    $('lbm').textContent = [mapName(c.type), S.sizes[c.size]].concat(Object.keys(mods).map(k => S.mods[k])).join(' · ');
    show('menu', false); show('load', false);
    if (mods.randomSpawn && !cfg.realStart) { g.randomHumanSpawn(); startPlay(); return; }
    spawnLeft = cfg.realStart ? 25000 : 15000; $('bGo').disabled = true;
    $('spawn').querySelector('b').textContent = cfg.realStart ? S.pickCountry : (S.ui ? S.ui.pick : 'Выберите стартовую точку');
    $('spawn').querySelector('[data-i="pickSub"]').textContent = cfg.realStart ? S.pickCountrySub : (S.ui ? S.ui.pickSub : 'Нажмите на свободную землю');
    show('spawn', true);
  }, 30);
}
let lastGame = null;

function startPlay() {
  if (phase !== 'spawn') return;
  if (!game.players[game.human].spawned) game.randomHumanSpawn();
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
$('bAgain').addEventListener('click', () => { if (lastGame) startGame(Object.assign({}, lastGame, { seed: (Math.random() * 2 ** 31) >>> 0 })); });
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

let lastHud = 0, lastT = performance.now(), lastLob = 0;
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
  } else if (phase === 'spawn') {
    spawnLeft -= dt;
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

