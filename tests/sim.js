// Headless smoke test: plays bot-only and rule-variant matches on the built engine.
// Usage: npm test   (runs the build first)
const E = require('../dist/engine.js');
let failed = 0;
function run(label, opts, bots, ticks, setup) {
  const t0 = Date.now();
  const g = new E.Game(opts);
  g.addPlayer('Human', [125, 92, 255], true);
  for (let k = 0; k < bots; k++) g.addPlayer('Bot ' + k, [0, 0, 0], false, opts.diff || 'hard');
  if (setup) setup(g); else { g.spawnBots(); g.randomHumanSpawn(); }
  g.begin();
  const ev = {};
  let maxStep = 0;
  for (let t = 0; t < ticks; t++) {
    const s = Date.now();
    g.step();
    maxStep = Math.max(maxStep, Date.now() - s);
    for (const e of g.events) ev[e.t] = (ev[e.t] || 0) + 1;
    g.events.length = 0;
  }
  const alive = g.players.filter(p => p && p.alive).length;
  const ok = alive >= 1 && Number.isFinite(g.players[1].troops) && maxStep < 200;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label.padEnd(14)} ${g.W}x${g.H} ${Date.now() - t0}ms max-step ${maxStep}ms alive ${alive}`,
    Object.entries(ev).map(([k, v]) => k + ':' + v).join(' '));
}
run('continent', { seed: 5, type: 'continent', size: 'normal' }, 12, 4000);
run('archipelago', { seed: 6, type: 'archipelago', size: 'normal' }, 10, 3000);
run('crystal', { seed: 7, type: 'pangea', size: 'normal', cfg: { crystal: true } }, 12, 3000);
run('teams', { seed: 8, type: 'trio', size: 'normal', cfg: { teams: 3 } }, 11, 3000, g => { g.assignTeams(3); g.spawnBots(); g.randomHumanSpawn(); });
run('goal+time', { seed: 9, type: 'lakes', size: 'compact', cfg: { goal: 0.25, timeLimit: 2000 } }, 8, 2200);
run('real borders', { seed: 10, type: 'europe', size: 'normal', cfg: { realStart: true } }, 20, 2000, g => {
  g.realBorders(); const s = g.map.spawns[3]; g.takeCountry(s[1] * g.W + s[0]);
});
run('world huge', { seed: 11, type: 'world', size: 'huge' }, 30, 1000);
run('rules', { seed: 12, type: 'continent', size: 'normal', cfg: { goldMul: 3, startGold: 5000, instant: true, infTroops: true, noAlly: true } }, 12, 2000);
if (failed) { console.log(failed + ' failed'); process.exit(1); }
console.log('all passed');
