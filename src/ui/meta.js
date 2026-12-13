
// ================= meta: rating, quests, season, achievements, scenarios, share, editor =================
const L2 = (ru, en) => LANG === 'ru' ? ru : en;
const today = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return today(d); };

const RANKS = [[0, 'Рекрут', 'Recruit'], [1050, 'Сержант', 'Sergeant'], [1150, 'Лейтенант', 'Lieutenant'], [1300, 'Капитан', 'Captain'], [1500, 'Полковник', 'Colonel'], [1750, 'Генерал', 'General'], [2000, 'Маршал', 'Marshal']];
const rankOf = r => { let k = 0; for (let i = 0; i < RANKS.length; i++) if (r >= RANKS[i][0]) k = i; return k; };
const rankName = r => { const k = RANKS[rankOf(r)]; return L2(k[1], k[2]); };

const QPOOL = [
  ['win', 1, 3, 'Выиграйте матч', 'Win a match'], ['peak', 30, 2, 'Захватите 30% карты в одном матче', 'Hold 30% of a map in one match'],
  ['built', 6, 2, 'Постройте 6 зданий', 'Construct 6 buildings'], ['upgrades', 3, 2, 'Улучшите постройки 3 раза', 'Upgrade buildings 3 times'],
  ['kills', 3, 2, 'Уничтожьте 3 страны', 'Destroy 3 countries'], ['icpt', 2, 2, 'Сбейте 2 ракеты или самолёта', 'Shoot down 2 missiles or planes'],
  ['nukes', 2, 1, 'Запустите 2 ракеты', 'Launch 2 missiles'], ['ults', 2, 1, 'Используйте ульту 2 раза', 'Use your ultimate twice'],
  ['vassals', 1, 2, 'Сделайте страну вассалом', 'Make a country your vassal'], ['real', 1, 1, 'Сыграйте на реальной карте', 'Play on a real-world map'],
  ['bombs', 2, 2, 'Проведите 2 авиаудара', 'Make 2 air strikes'], ['games', 3, 2, 'Сыграйте 3 матча', 'Play 3 matches'],
  ['capitals', 1, 2, 'Захватите вражескую столицу', 'Capture an enemy capital']
];
const PASS = [null, { tok: 1 }, { tok: 1 }, { flag: 12 }, { tok: 2 }, { theme: 'emerald' }, { tok: 2 }, { tok: 2 }, { skin: 'rainbow' }, { tok: 3 }, { flag: 13 },
  { tok: 3 }, { theme: 'night' }, { tok: 3 }, { tok: 3 }, { flag: 14 }, { skin: 'custom' }, { tok: 4 }, { tok: 4 }, { tok: 5 }, { flag: 15 }];
const XP_LVL = 150;
const ACH = [
  ['first', 'Первая победа', 'Выиграйте любой матч', 'First win', 'Win any match', st => st.wins >= 1],
  ['hard', 'Железная воля', 'Победа на сложной', 'Iron will', 'Win on hard', (st, m, r) => r === 'win' && m.diff === 'hard'],
  ['fast', 'Молния', 'Победа быстрее 5 минут', 'Lightning', 'Win in under 5 minutes', (st, m, r) => r === 'win' && m.time < 300],
  ['gen', 'Генерал', 'Уничтожьте 10 стран за всё время', 'General', 'Destroy 10 countries in total', st => (st.kills || 0) >= 10],
  ['nuke', 'Ядерный клуб', 'Запустите ракету', 'Nuclear club', 'Launch a missile', (st, m) => m.nukes > 0],
  ['sky', 'Чистое небо', 'Сбейте 10 ракет или самолётов за всё время', 'Clear skies', 'Shoot down 10 missiles or planes in total', st => (st.icpt || 0) >= 10],
  ['rich', 'Магнат', 'Накопите 100 тысяч золота в матче', 'Tycoon', 'Hold 100K gold in a match', (st, m) => m.maxGold >= 1e5],
  ['emp', 'Империя', 'Захватите 60% карты', 'Empire', 'Hold 60% of a map', (st, m) => m.peak >= 0.6],
  ['lord', 'Сюзерен', '3 вассала в одном матче', 'Overlord', '3 vassals in one match', (st, m) => m.vassals >= 3],
  ['world', 'Кругосветка', 'Сыграйте на всех 8 реальных картах', 'Globetrotter', 'Play all 8 real-world maps', st => Object.keys(st.played || {}).filter(k => E.REAL_TYPES.includes(k)).length >= 8],
  ['arch', 'Архитектор', 'Создайте карту в редакторе', 'Architect', 'Make a map in the editor', st => (st.maps || []).length > 0],
  ['team', 'Командный игрок', 'Победа в командном режиме', 'Team player', 'Win a team match', (st, m, r) => r === 'win' && m.teams > 0],
  ['cap', 'Взятие столицы', 'Захватите вражескую столицу', 'Capital gains', 'Capture an enemy capital', (st, m) => m.capitals > 0],
  ['ace', 'Ас', '5 успешных авиаударов за всё время', 'Ace', '5 successful air strikes in total', st => (st.bombs || 0) >= 5]
];

function questsToday(st) {
  if (st.quests && st.quests.day === today()) return st.quests;
  const pool = QPOOL.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  st.quests = { day: today(), list: pool.map(q => ({ id: q[0], p: 0, c: 0 })) };
  return st.quests;
}
const qDef = id => QPOOL.find(q => q[0] === id);
const passLvl = xp => Math.min(20, Math.floor(xp / XP_LVL) + 1);

function metaEnd(r) {
  const st = store.get(), m = MS || {};
  m.time = game.tick / E.TPS; m.peak = Math.max(m.peak || 0, game.share(game.human));
  const real = E.REAL_TYPES.includes(m.type) ? 1 : 0;
  st.kills = (st.kills || 0) + (m.kills || 0); st.icpt = (st.icpt || 0) + (m.icpt || 0); st.bombs = (st.bombs || 0) + (m.bombs || 0);
  st.played = st.played || {}; if (m.type) st.played[m.type] = 1;
  // rating
  const di = { easy: 0, normal: 1, hard: 2 }[m.diff] || 0, old = st.rating || 1000;
  const dr = r === 'win' ? 15 + 10 * di - (m.teams ? 5 : 0) : -(12 - 4 * di) + Math.round(m.peak * 20);
  st.rating = Math.max(0, old + dr);
  // season xp
  const xp = 20 + Math.round(m.peak * 100) + (m.kills || 0) * 8 + (m.built || 0) * 2 + (r === 'win' ? 60 : 0);
  st.season = st.season || { xp: 0, got: [] };
  const l0 = passLvl(st.season.xp); st.season.xp += xp; const l1 = passLvl(st.season.xp);
  // quests
  const q = questsToday(st), done = [];
  const val = { win: r === 'win' ? 1 : 0, peak: Math.round(m.peak * 100), real, games: 1 };
  for (const it of q.list) {
    const d = qDef(it.id); if (!d) continue;
    const before = it.p >= d[1];
    const v = it.id in val ? val[it.id] : (m[it.id] || 0);
    it.p = it.id === 'peak' ? Math.max(it.p, v) : it.p + v;
    if (!before && it.p >= d[1]) done.push(L2(d[3], d[4]));
  }
  // scenario
  let scenTok = 0;
  if (m.scen && r === 'win') { st.scen = st.scen || {}; if (!st.scen[m.scen]) { st.scen[m.scen] = 1; scenTok = 3; st.tokens = (st.tokens || 0) + 3; } }
  // achievements
  st.ach = st.ach || {};
  const fresh = [];
  for (const a of ACH) if (!st.ach[a[0]] && a[5](st, m, r)) { st.ach[a[0]] = 1; fresh.push(L2(a[1], a[3])); }
  store.set(st);
  const rows = [
    [L2('Рейтинг', 'Rating'), `${st.rating} (${dr >= 0 ? '+' : ''}${dr}) · ${rankName(st.rating)}`],
    [L2('Опыт сезона', 'Season XP'), `+${xp}` + (l1 > l0 ? ` · ${L2('уровень', 'level')} ${l1}!` : '')]
  ];
  if (scenTok) rows.push([L2('Сценарий пройден', 'Scenario cleared'), `+${scenTok} ${S.price}`]);
  for (const d of done) rows.push([L2('Задание', 'Quest'), d + ' ✓']);
  for (const a of fresh) rows.push([L2('Достижение', 'Achievement'), a]);
  $('eMeta').innerHTML = rows.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('');
  lastEnd = { r, m, rating: st.rating };
  renderRank(); renderTok(); questDot();
}
let lastEnd = null;

// ----- menu rank chip & quests dot -----
function flagCanvas(f, w, h) { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; drawFlag(c.getContext('2d'), f, 0, 0, w * 2, h * 2); return c; }
function renderRank() {
  const st = store.get(), r = st.rating || 1000, k = rankOf(r), nx = RANKS[k + 1];
  const html = `<span id="rkF"></span><div><b>${rankName(r)}</b><br><span>${nx ? `${L2('до звания', 'next rank')} «${L2(nx[1], nx[2])}»: ${nx[0] - r}` : L2('высшее звание', 'top rank')}</span></div><em>${r}</em>`;
  for (const id of ['bRank', 'pRank']) { const el = $(id); el.innerHTML = html.replace('id="rkF"', ''); el.firstElementChild.appendChild(flagCanvas(FLAGS[st.flag || 0], 30, 20)); }
}
function questDot() {
  const st = store.get(), q = questsToday(st);
  const ready = q.list.some(it => { const d = qDef(it.id); return d && !it.c && it.p >= d[1]; }) || (st.season && PASS.some((p, l) => p && l <= passLvl(st.season.xp) && !(st.season.got || []).includes(l)));
  store.set(st);
  show('qDot', !!ready);
}

// ----- daily login -----
const DAYS = [1, 1, 2, 2, 3, 3, 5];
let dailyGift = 0;
function checkDaily() {
  const st = store.get(), lg = st.login || {};
  if (lg.last === today()) return;
  const streak = lg.last === yesterday() ? (lg.streak || 0) % 7 + 1 : 1;
  dailyGift = DAYS[streak - 1];
  $('dTxt').textContent = L2(`День ${streak} подряд: +${dailyGift} жет.`, `Day ${streak} in a row: +${dailyGift} tokens`);
  $('dDays').innerHTML = DAYS.map((v, i) => `<div class="${i + 1 === streak ? 'on' : i + 1 < streak ? 'got' : ''}">${i + 1}<b>${v}</b></div>`).join('');
  st.login = { last: lg.last, streak: lg.streak || 0, pend: streak };
  store.set(st);
  show('daily', true);
}
$('dTake').addEventListener('click', () => {
  const st = store.get(), lg = st.login || {};
  st.tokens = (st.tokens || 0) + dailyGift; st.login = { last: today(), streak: lg.pend || 1 };
  store.set(st); show('daily', false); toast(`+${dailyGift} ${S.price}`, 'good'); buzz('medium'); renderTok();
});

// ----- quests & season screen -----
function renderQuests() {
  const st = store.get(), q = questsToday(st);
  store.set(st);
  $('ql').innerHTML = q.list.map((it, k) => {
    const d = qDef(it.id); if (!d) return '';
    const p = Math.min(it.p, d[1]), ok = it.p >= d[1];
    return `<div class="q"><b>${esc(L2(d[3], d[4]))}</b><div class="pb"><i style="width:${p / d[1] * 100}%"></i></div><small>${p} / ${d[1]} · +${d[2]} ${S.price}</small>${it.c ? `<button disabled>✓</button>` : `<button class="${ok ? 'y' : ''}" data-q="${k}" ${ok ? '' : 'disabled'}>${L2('Забрать', 'Claim')}</button>`}</div>`;
  }).join('');
  const sn = st.season || { xp: 0, got: [] }, lv = passLvl(sn.xp);
  $('xpL').textContent = lv; $('sLvl').textContent = `${L2('уровень', 'level')} ${lv}/20`;
  $('xpB').style.width = (lv >= 20 ? 100 : (sn.xp % XP_LVL) / XP_LVL * 100) + '%';
  $('xpT').textContent = lv >= 20 ? 'MAX' : `${sn.xp % XP_LVL} / ${XP_LVL}`;
  const d = new Date(); d.setHours(24, 0, 0, 0);
  $('qReset').textContent = `${L2('новые через', 'new in')} ${mmss((d - new Date()) / 1000 / 60)}`;
  $('pass').innerHTML = PASS.map((p, l) => {
    if (!p) return '';
    const got = (sn.got || []).includes(l), can = l <= lv && !got;
    const what = p.tok ? `+${p.tok} ${S.price}` : p.flag !== undefined ? L2('Флаг', 'Flag') : p.theme ? `${L2('Тема', 'Theme')}: ${S.th[p.theme]}` : `${L2('Скин', 'Skin')}: ${S.sk[p.skin]}`;
    return `<div class="pl${got ? ' got' : ''}"><small>${l}</small><b>${esc(what)}</b><button class="${can ? 'y' : ''}" data-pl="${l}" ${can ? '' : 'disabled'}>${got ? '✓' : can ? L2('Забрать', 'Claim') : '—'}</button></div>`;
  }).join('');
}
$('quests').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.hasAttribute('data-close')) { show('quests', false); questDot(); return; }
  const st = store.get();
  if (t.dataset.q !== undefined) {
    const it = questsToday(st).list[+t.dataset.q], d = qDef(it.id);
    if (it && !it.c && it.p >= d[1]) { it.c = 1; st.tokens = (st.tokens || 0) + d[2]; toast(`+${d[2]} ${S.price}`, 'good'); }
  } else if (t.dataset.pl) {
    const l = +t.dataset.pl, p = PASS[l];
    st.season = st.season || { xp: 0, got: [] }; st.season.got = st.season.got || [];
    if (l <= passLvl(st.season.xp) && !st.season.got.includes(l)) {
      st.season.got.push(l);
      st.owned = st.owned || [];
      if (p.tok) st.tokens = (st.tokens || 0) + p.tok;
      if (p.flag !== undefined) st.owned.push('fl:' + p.flag);
      if (p.theme) st.owned.push('th:' + p.theme);
      if (p.skin) st.owned.push('sk:' + p.skin);
      toast(L2('Награда получена', 'Reward claimed'), 'good');
    }
  }
  store.set(st); buzz(); renderQuests(); renderTok();
});
$('bQuests').addEventListener('click', () => { renderQuests(); show('quests', true); });

// ----- profile -----
function renderProfile() {
  const st = store.get();
  renderRank();
  const stats = [[st.games || 0, L2('Матчей', 'Matches')], [st.wins || 0, L2('Побед', 'Wins')], [st.kills || 0, L2('Уничтожено', 'Destroyed')], [st.best ? mmss(st.best) : '—', L2('Лучшее время', 'Best time')], [st.icpt || 0, L2('Сбито', 'Shot down')], [Object.keys(st.played || {}).length, L2('Карт сыграно', 'Maps played')]];
  $('pStats').innerHTML = stats.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
  const owned = st.owned || [];
  $('pFlags').innerHTML = FLAGS.map((f, i) => {
    const has = !f.price && !f.pass || owned.includes('fl:' + i), on = (st.flag || 0) === i;
    return `<button data-fl="${i}" class="${on ? 'on' : ''}"><canvas width="96" height="64"></canvas>${on ? `<em class="own">${S.equip}</em>` : has ? `<em class="own">${S.owned}</em>` : f.pass ? `<em>${L2('Сезон', 'Season')} ${f.pass}</em>` : `<em>${f.price} ${S.price}</em>`}</button>`;
  }).join('');
  document.querySelectorAll('#pFlags [data-fl]').forEach(b => drawFlag(b.querySelector('canvas').getContext('2d'), FLAGS[+b.dataset.fl], 0, 0, 96, 64));
  const ach = st.ach || {};
  $('achN').textContent = `${Object.keys(ach).length} / ${ACH.length}`;
  $('pAch').innerHTML = ACH.map(a => `<div class="${ach[a[0]] ? 'on' : ''}"><b>${esc(L2(a[1], a[3]))}</b><span>${esc(L2(a[2], a[4]))}</span></div>`).join('');
}
$('profile').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.hasAttribute('data-close')) { show('profile', false); renderRank(); return; }
  if (t.dataset.fl !== undefined) {
    const i = +t.dataset.fl, f = FLAGS[i], st = store.get(); st.owned = st.owned || [];
    const has = !f.price && !f.pass || st.owned.includes('fl:' + i);
    if (!has) {
      if (f.pass) { toast(L2(`Награда сезона, уровень ${f.pass}`, `Season reward, level ${f.pass}`)); return; }
      if ((st.tokens || 0) < f.price) { toast(`${S.need} ${f.price - (st.tokens || 0)}`); return; }
      st.tokens -= f.price; st.owned.push('fl:' + i); toast(`${S.bought} ${L2('флаг', 'flag')}`, 'good');
    }
    st.flag = i; store.set(st); buzz(); renderProfile(); renderTok();
  }
});
$('bProf').addEventListener('click', () => { renderProfile(); show('profile', true); });
$('bRank').addEventListener('click', () => { renderProfile(); show('profile', true); });

// ----- scenarios -----
const SCEN = [
  { id: 'blitz_eu', type: 'europe', size: 'normal', bots: 14, diff: 'normal', mods: {}, goal: 0.35, time: 480, t: ['Блицкриг в Европе', 'Захватите 35% Европы за 8 минут', 'Blitz in Europe', 'Take 35% of Europe in 8 minutes'] },
  { id: 'world_war', type: 'world', size: 'large', bots: 30, diff: 'normal', mods: { realStart: true }, t: ['Мировая война', 'Реальные границы: выберите страну и захватите 60% мира', 'World war', 'Real borders: pick a country and take 60% of the world'] },
  { id: 'asia', type: 'asia', size: 'normal', bots: 20, diff: 'hard', mods: { realStart: true }, goal: 0.3, time: 720, t: ['Великая Азия', 'Реальные границы, сложные боты: 30% Азии за 12 минут', 'Greater Asia', 'Real borders, hard bots: 30% of Asia in 12 minutes'] },
  { id: 'islands', type: 'archipelago', size: 'normal', bots: 10, diff: 'normal', mods: {}, goal: 0.4, time: 600, t: ['Островной король', '40% архипелага за 10 минут: без порта не обойтись', 'Island king', '40% of the archipelago in 10 minutes: you will need a port'] },
  { id: 'duel', type: 'continent', size: 'compact', bots: 1, diff: 'hard', mods: {}, t: ['Дуэль', 'Один на один со сложным ботом', 'Duel', 'One on one against a hard bot'] },
  { id: 'teams', type: 'pangea', size: 'large', bots: 11, diff: 'normal', mods: {}, teams: 3, t: ['Три империи', 'Командный режим: 3 команды по 4 страны', 'Three empires', 'Team mode: 3 teams of 4 countries'] },
  { id: 'crowns', type: 'africa', size: 'normal', bots: 14, diff: 'normal', mods: { crystal: true, realStart: true }, t: ['Хрустальные короны', 'Африка в реальных границах: взял столицу — получил всю страну', 'Crystal crowns', 'Africa with real borders: take a capital, get the whole country'] },
  { id: 'nuclear', type: 'namerica', size: 'normal', bots: 8, diff: 'hard', mods: { gold: true, instant: true }, t: ['Ядерная зима', 'Много золота и мгновенная стройка у всех: ракеты полетят быстро', 'Nuclear winter', 'Lots of gold and instant builds for all: missiles fly early'] },
  { id: 'fog', type: 'lakes', size: 'normal', bots: 12, diff: 'normal', mods: { fog: true }, t: ['В тумане', 'Туман войны: видно только окрестности ваших земель', 'In the fog', 'Fog of war: you only see around your land'] },
  { id: 'sand', type: 'mideast', size: 'normal', bots: 18, diff: 'hard', mods: { realStart: true, noAlly: true }, goal: 0.25, time: 600, t: ['Песчаная буря', 'Ближний Восток без союзов: 25% за 10 минут', 'Sandstorm', 'Middle East, no alliances: 25% in 10 minutes'] }
];
const scenSeed = id => { let h = 2166136261; for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
function renderScen() {
  const st = store.get(), done = st.scen || {};
  $('scl').innerHTML = SCEN.map(s => `<button class="sc" data-sc="${s.id}"><canvas class="th"></canvas><div><b>${esc(L2(s.t[0], s.t[2]))}</b><span>${esc(L2(s.t[1], s.t[3]))}</span><span>${mapName(s.type)} · ${S.sizes[s.size]} · ${s.bots} ${S.bots} · ${S.diffs[s.diff]}</span><em class="${done[s.id] ? 'ok' : ''}">${done[s.id] ? L2('Пройден ✓', 'Cleared ✓') : L2('Награда: +3 жет.', 'Reward: +3 tokens')}</em></div></button>`).join('');
  document.querySelectorAll('#scl [data-sc]').forEach(b => drawThumb(b.querySelector('canvas'), thumbMap(SCEN.find(s => s.id === b.dataset.sc).type, scenSeed(b.dataset.sc)), theme));
}
$('scen').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.hasAttribute('data-close')) { show('scen', false); return; }
  const s = SCEN.find(x => x.id === t.dataset.sc); if (!s) return;
  show('scen', false);
  startGame({ type: s.type, size: s.size, bots: s.bots, diff: s.diff, mods: Object.assign({}, s.mods), seed: scenSeed(s.id), teams: s.teams || 0, goal: s.goal || 0, time: s.time || 0, scen: s.id });
});
$('bScen').addEventListener('click', () => { renderScen(); show('scen', true); });

// ----- share card -----
const BOT_LINK = window.RUBEZH_BOT || '';
function shareText() {
  const h = game.players[game.human], e = lastEnd || {}, m = e.m || {};
  return L2(`${e.r === 'win' ? 'Победа' : 'Поражение'} в «Рубеже»! ${mapName(m.type)} · ${Math.round((m.peak || 0) * 100)}% карты · ${m.kills || 0} уничтожено · ${mmss(m.time || 0)}. Рейтинг ${e.rating || 1000}`,
    `${e.r === 'win' ? 'Victory' : 'Defeat'} in Rubezh! ${mapName(m.type)} · ${Math.round((m.peak || 0) * 100)}% of the map · ${m.kills || 0} destroyed · ${mmss(m.time || 0)}. Rating ${e.rating || 1000}`);
}
function shareCard() {
  const c = document.createElement('canvas'); c.width = 540; c.height = 760;
  const x = c.getContext('2d'), e = lastEnd || {}, m = e.m || {}, h = game.players[game.human];
  x.fillStyle = '#0e1a22'; x.fillRect(0, 0, 540, 760);
  const s = Math.min(500 / W, 420 / H), mw = W * s, mh = H * s, mx = (540 - mw) / 2, my = 130 + (420 - mh) / 2;
  x.fillStyle = theme.bg; x.fillRect(20, 130, 500, 420);
  x.imageSmoothingEnabled = false; x.drawImage(mc, mx, my, mw, mh);
  x.strokeStyle = 'rgba(255,255,255,.15)'; x.lineWidth = 2; x.strokeRect(20, 130, 500, 420);
  x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  x.fillStyle = e.r === 'win' ? '#3fd394' : '#ff6a4d'; x.font = '52px "Russo One", sans-serif';
  x.fillText(e.r === 'win' ? S.win : S.lose, 24, 76);
  x.fillStyle = '#c4d2db'; x.font = '20px Rubik, sans-serif'; x.fillText(`${mapName(m.type)} · ${S.sizes[(lastGame && lastGame.size) || 'normal']}`, 26, 110);
  drawFlag(x, FLAGS[prof().flag || 0], 436, 40, 78, 52);
  const stats = [[mmss(m.time || 0), S.ui ? S.ui.time : 'Время'], [Math.round((m.peak || 0) * 100) + '%', S.ui ? S.ui.peak : 'Макс. земли'], [m.kills || 0, S.ui ? S.ui.kills : 'Уничтожено']];
  stats.forEach(([v, l], k) => {
    const X = 20 + k * 170;
    x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(X, 570, 160, 84);
    x.fillStyle = '#fff'; x.font = '30px "Russo One", sans-serif'; x.fillText(String(v), X + 14, 612);
    x.fillStyle = '#93a7b4'; x.font = '16px Rubik, sans-serif'; x.fillText(l, X + 14, 640);
  });
  x.fillStyle = '#fff'; x.font = '24px "Russo One", sans-serif'; x.fillText(h.name, 24, 704);
  x.fillStyle = '#cfc2ff'; x.font = '18px Rubik, sans-serif'; x.fillText(`${rankName(e.rating || 1000)} · ${e.rating || 1000}`, 24, 732);
  x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = '30px "Russo One", sans-serif'; x.fillText('Рубеж', 512, 716);
  x.fillStyle = '#ff6a4d'; x.fillText('.', 522, 716);
  return c.toDataURL('image/png');
}
function openShare() {
  $('shImg').src = shareCard();
  const txt = shareText();
  $('shTg').href = `https://t.me/share/url?url=${encodeURIComponent(BOT_LINK || txt)}${BOT_LINK ? '&text=' + encodeURIComponent(txt) : ''}`;
  show('share', true);
}
$('bShare').addEventListener('click', openShare);
$('shTg').addEventListener('click', e => { const w = tg(); if (w && w.openTelegramLink) { e.preventDefault(); w.openTelegramLink($('shTg').href); } });
$('shCopy').addEventListener('click', () => { try { navigator.clipboard.writeText(shareText()).then(() => toast(L2('Текст скопирован', 'Text copied'), 'good'), () => toast(L2('Не удалось скопировать', 'Copy failed'))); } catch (e) { toast(L2('Не удалось скопировать', 'Copy failed')); } });
$('share').addEventListener('click', e => { const t = e.target.closest('[data-close]'); if (t || e.target.id === 'share') show('share', false); });

// ----- Telegram Stars (needs the bot to create invoices) -----
const STARS = [['noads', 'Без рекламы', 'No ads', 99], ['premium', 'Премиум-сезон', 'Premium season', 149], ['goldflag', 'Золотой флаг', 'Gold flag', 49]];
function renderStars() {
  $('gStars').innerHTML = STARS.map(([id, ru, en, p]) => `<button data-star="${id}">${esc(L2(ru, en))}<em>★ ${p}</em></button>`).join('');
}
$('gStars').addEventListener('click', e => {
  const b = e.target.closest('[data-star]'); if (!b) return;
  const w = tg(), inv = window.RUBEZH_INVOICES && window.RUBEZH_INVOICES[b.dataset.star];
  if (w && w.openInvoice && inv) w.openInvoice(inv, status => { if (status === 'paid') { const st = store.get(); st.owned = st.owned || []; st.owned.push('star:' + b.dataset.star); store.set(st); toast(L2('Оплачено, спасибо!', 'Paid, thank you!'), 'good'); } });
  else toast(L2('Оплата звёздами заработает, когда подключим бота', 'Stars payments start once the bot is connected'));
});

// ================= map editor =================
const ED = { w: 90, h: 120, t: null, tool: 2, brush: 3, id: null };
const EDC = { 0: [52, 95, 140], 2: [226, 219, 170], 3: [181, 203, 143], 4: [207, 191, 150], 5: [242, 240, 234] };
function edNew(w, h) { ED.w = w; ED.h = h; ED.t = new Uint8Array(w * h); ED.id = null; $('edName').value = ''; }
function edDraw() {
  const c = $('edc'), x = c.getContext('2d');
  if (c.width !== ED.w || c.height !== ED.h) { c.width = ED.w; c.height = ED.h; }
  const im = x.createImageData(ED.w, ED.h), d = new Uint32Array(im.data.buffer);
  for (let i = 0; i < ED.t.length; i++) { const k = EDC[ED.t[i]] || EDC[2]; d[i] = pack(k[0], k[1], k[2]); }
  x.putImageData(im, 0, 0);
}
let edRaf = 0;
const edQueue = () => { if (!edRaf) edRaf = requestAnimationFrame(() => { edRaf = 0; edDraw(); }); };
function edPaint(ev) {
  const c = $('edc'), r = c.getBoundingClientRect();
  const cx = Math.floor((ev.clientX - r.left) / r.width * ED.w), cy = Math.floor((ev.clientY - r.top) / r.height * ED.h), b = ED.brush;
  for (let dy = -b; dy <= b; dy++) for (let dx = -b; dx <= b; dx++) {
    if (dx * dx + dy * dy > b * b + 1) continue;
    const X = cx + dx, Y = cy + dy;
    if (X < 0 || Y < 0 || X >= ED.w || Y >= ED.h) continue;
    ED.t[Y * ED.w + X] = ED.tool;
  }
  edQueue();
}
let edDown = false;
$('edc').addEventListener('pointerdown', e => { edDown = true; try { $('edc').setPointerCapture(e.pointerId); } catch (_) {} edPaint(e); });
$('edc').addEventListener('pointermove', e => { if (edDown) edPaint(e); });
$('edc').addEventListener('pointerup', () => { edDown = false; });
$('edc').addEventListener('pointercancel', () => { edDown = false; });
const ETOOLS = [[2, 'Суша', 'Land'], [3, 'Лес', 'Forest'], [4, 'Холмы', 'Hills'], [5, 'Горы', 'Mountains'], [0, 'Вода', 'Water']];
function renderEdTools() {
  $('edTools').innerHTML = ETOOLS.map(([v, ru, en]) => `<button data-tool="${v}" class="${ED.tool === v ? 'on' : ''}"><i style="background:${rgb(EDC[v])}"></i>${L2(ru, en)}</button>`).join('') +
    [[1, 'S'], [3, 'M'], [6, 'L']].map(([v, l]) => `<button data-brush="${v}" class="${ED.brush === v ? 'on' : ''}">${l}</button>`).join('');
  $('edAct').innerHTML = `<button data-ea="rand">${L2('Случайная основа', 'Random base')}</button><button data-ea="clear">${L2('Очистить', 'Clear')}</button><button data-ea="rot">${ED.w < ED.h ? L2('Сделать горизонтальной', 'Make landscape') : L2('Сделать вертикальной', 'Make portrait')}</button><button data-ea="save">${L2('Сохранить', 'Save')}</button><button data-ea="play">${L2('Играть', 'Play')}</button>`;
}
// map storage: terrain codes run-length encoded
function edEncode(t) { const out = []; for (let i = 0; i < t.length;) { let j = i; while (j < t.length && t[j] === t[i] && j - i < 255) j++; out.push(t[i], j - i); i = j; } return btoa(String.fromCharCode.apply(null, out)); }
function edDecode(s, n) { const b = atob(s), t = new Uint8Array(n); let p = 0; for (let k = 0; k + 1 < b.length; k += 2) { const v = b.charCodeAt(k), r = b.charCodeAt(k + 1); t.fill(v, p, p + r); p += r; } return t; }
function customList() { return store.get().maps || []; }
function loadCustomMap(id) {
  if (E.CUSTOM[id]) return true;
  const m = customList().find(x => x.id === id); if (!m) return false;
  E.CUSTOM[id] = { w: m.w, h: m.h, t: edDecode(m.t, m.w * m.h) };
  return true;
}
function edSave() {
  let land = 0; for (const v of ED.t) if (v) land++;
  if (land < ED.t.length * 0.05) { toast(L2('Нарисуйте побольше суши', 'Paint more land first'), 'bad'); return null; }
  const st = store.get(); st.maps = st.maps || [];
  const name = ($('edName').value.trim() || L2('Моя карта', 'My map')).slice(0, 24);
  const id = ED.id || 'custom:' + Date.now().toString(36);
  const rec = { id, name, w: ED.w, h: ED.h, t: edEncode(ED.t) };
  const k = st.maps.findIndex(m => m.id === id);
  if (k >= 0) st.maps[k] = rec; else { if (st.maps.length >= 6) { toast(L2('Не больше 6 карт: удалите одну', 'Up to 6 maps: delete one first'), 'bad'); return null; } st.maps.push(rec); }
  try { store.set(st); } catch (e) { toast(L2('Не хватает места', 'Out of storage'), 'bad'); return null; }
  ED.id = id; delete E.CUSTOM[id]; loadCustomMap(id);
  st.ach = st.ach || {}; if (!st.ach.arch) { st.ach.arch = 1; store.set(st); toast(`${L2('Достижение', 'Achievement')}: ${L2('Архитектор', 'Architect')}`, 'good'); }
  for (const key in thumbCache) if (key.startsWith(id + ':')) delete thumbCache[key];
  toast(L2('Карта сохранена', 'Map saved'), 'good'); renderSlots();
  return id;
}
function renderSlots() {
  const list = customList();
  $('edSlots').innerHTML = list.length ? list.map(m => `<div class="slot"><canvas data-slot="${m.id}"></canvas><span>${esc(m.name)}</span><button data-sl="play" data-id="${m.id}">${L2('Играть', 'Play')}</button><button data-sl="edit" data-id="${m.id}">${L2('Изменить', 'Edit')}</button><button data-sl="del" data-id="${m.id}">✕</button></div>`).join('') : `<p class="note">${L2('Пока пусто. Нарисуйте сушу и нажмите «Сохранить».', 'Nothing yet. Paint some land and press Save.')}</p>`;
  document.querySelectorAll('#edSlots canvas').forEach(c => {
    const m = list.find(x => x.id === c.dataset.slot), t = edDecode(m.t, m.w * m.h);
    c.width = m.w; c.height = m.h; const x = c.getContext('2d'), im = x.createImageData(m.w, m.h), d = new Uint32Array(im.data.buffer);
    for (let i = 0; i < t.length; i++) { const k = EDC[t[i]] || EDC[2]; d[i] = pack(k[0], k[1], k[2]); }
    x.putImageData(im, 0, 0);
  });
}
$('editor').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.hasAttribute('data-close')) { show('editor', false); return; }
  if (t.dataset.tool !== undefined) { ED.tool = +t.dataset.tool; renderEdTools(); return; }
  if (t.dataset.brush) { ED.brush = +t.dataset.brush; renderEdTools(); return; }
  const a = t.dataset.ea;
  if (a === 'clear') { ED.t.fill(0); edDraw(); }
  else if (a === 'rand') { const m = E.generateMap(ED.w, ED.h, (Math.random() * 1e9) | 0, pick(['continent', 'archipelago', 'twin', 'crescent', 'trio'])); for (let i = 0; i < ED.t.length; i++) ED.t[i] = m.terr[i] === 1 ? 2 : m.terr[i]; edDraw(); }
  else if (a === 'rot') { const id = ED.id, nm = $('edName').value; edNew(ED.h, ED.w); ED.id = id; $('edName').value = nm; edDraw(); renderEdTools(); }
  else if (a === 'save') edSave();
  else if (a === 'play') { const id = edSave(); if (id) { show('editor', false); startGame({ type: id, size: 'normal', bots: 10, diff: 'normal', mods: {}, seed: (Math.random() * 1e9) | 0 }); } }
  const sl = t.dataset.sl, id = t.dataset.id;
  if (sl === 'play') { loadCustomMap(id); show('editor', false); startGame({ type: id, size: 'normal', bots: 10, diff: 'normal', mods: {}, seed: (Math.random() * 1e9) | 0 }); }
  else if (sl === 'edit') { const m = customList().find(x => x.id === id); ED.w = m.w; ED.h = m.h; ED.t = edDecode(m.t, m.w * m.h); ED.id = id; $('edName').value = m.name; edDraw(); renderEdTools(); $('editor').scrollTo(0, 0); }
  else if (sl === 'del') { const st = store.get(); st.maps = (st.maps || []).filter(m => m.id !== id); store.set(st); delete E.CUSTOM[id]; renderSlots(); }
});
$('bEdit').addEventListener('click', () => {
  if (!ED.t) { edNew(90, 120); const m = E.generateMap(90, 120, 7, 'continent'); for (let i = 0; i < ED.t.length; i++) ED.t[i] = m.terr[i] === 1 ? 2 : m.terr[i]; }
  $('edName').placeholder = L2('Название карты', 'Map name');
  renderEdTools(); edDraw(); renderSlots(); show('editor', true);
});
