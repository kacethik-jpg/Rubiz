// Second step after build_maps.js: adds Russian and short English country names
// and writes the result to data/real_maps.json.
const fs = require('fs');
const path = require('path');
const ru = require('./names_ru.js');
const EN_SHORT = { 'United States of America': 'USA', 'Dem. Rep. Congo': 'DR Congo', 'Central African Rep.': 'CAR', 'United Arab Emirates': 'UAE', 'Papua New Guinea': 'Papua NG' };
const maps = JSON.parse(fs.readFileSync(path.join(__dirname, 'maps.json'), 'utf8'));
const missing = new Set();
for (const k in maps) maps[k].c = maps[k].c.map(([x, y, n]) => { if (!ru[n]) missing.add(n); return [x, y, ru[n] || n, EN_SHORT[n] || n]; });
if (missing.size) console.log('No Russian name for:', [...missing].join(', '));
const out = path.join(__dirname, '..', '..', 'data', 'real_maps.json');
fs.writeFileSync(out, JSON.stringify(maps));
console.log('written', out, fs.statSync(out).size, 'bytes');
