// Rasterises Natural Earth (world-atlas, public domain) land and countries into game grids.
const fs = require('fs');
const topo = require('topojson-client');
const landT = require('./node_modules/world-atlas/land-50m.json');
const ctryT = require('./node_modules/world-atlas/countries-50m.json');
const land = topo.feature(landT, landT.objects.land).features[0].geometry;
const ctry = topo.feature(ctryT, ctryT.objects.countries).features;

const REGIONS = {
  world:     { lon: [-180, 180], lat: [-57, 80], cells: 200000, eq: true },
  europe:    { lon: [-25, 45], lat: [34, 71], cells: 200000 },
  asia:      { lon: [25, 150], lat: [-10, 78], cells: 200000 },
  africa:    { lon: [-20, 55], lat: [-36, 38], cells: 200000 },
  namerica:  { lon: [-170, -50], lat: [7, 75], cells: 200000 },
  samerica:  { lon: [-92, -30], lat: [-57, 14], cells: 200000 },
  mideast:   { lon: [24, 64], lat: [10, 44], cells: 200000 },
  australia: { lon: [110, 180], lat: [-48, -8], cells: 200000 }
};

function rings(geom) {
  if (geom.type === 'Polygon') return geom.coordinates;
  if (geom.type === 'MultiPolygon') return geom.coordinates.flat();
  return [];
}

function raster(geom, R) {
  const { W, H } = R, out = new Uint8Array(W * H);
  const rs = rings(geom);
  // collect edges in grid space
  const edges = [];
  for (const ring of rs) {
    // unwrap longitudes so rings crossing the antimeridian stay continuous
    const u = [[ring[0][0], ring[0][1]]];
    for (let k = 1; k < ring.length; k++) {
      let lo = ring[k][0];
      const prev = u[k - 1][0];
      while (lo - prev > 180) lo -= 360;
      while (lo - prev < -180) lo += 360;
      u.push([lo, ring[k][1]]);
    }
    if (Math.abs(u[u.length - 1][0] - u[0][0]) > 1) continue; // wraps the whole globe (Antarctica)
    for (const shift of [0, -360, 360]) {
      for (let k = 0; k < u.length - 1; k++) {
        const [lo1, la1] = u[k], [lo2, la2] = u[k + 1];
        edges.push([R.fx(lo1 + shift), R.fy(la1), R.fx(lo2 + shift), R.fy(la2)]);
      }
    }
  }
  const xs = [];
  for (let y = 0; y < H; y++) {
    const yc = y + 0.5;
    xs.length = 0;
    for (const [x1, y1, x2, y2] of edges) {
      if ((y1 <= yc && y2 > yc) || (y2 <= yc && y1 > yc)) xs.push(x1 + (yc - y1) / (y2 - y1) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, Math.ceil(xs[k] - 0.5)), b = Math.min(W - 1, Math.floor(xs[k + 1] - 0.5));
      for (let x = a; x <= b; x++) out[y * W + x] ^= 1;
    }
  }
  return out;
}

function rle(mask) {
  // alternating run lengths starting with water, varint-encoded, base64
  const bytes = [];
  const put = n => { while (n >= 128) { bytes.push((n & 127) | 128); n >>>= 7; } bytes.push(n); };
  let cur = 0, run = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === cur) run++;
    else { put(run); cur = mask[i]; run = 1; }
  }
  put(run);
  return Buffer.from(bytes).toString('base64');
}

const out = {};
for (const [key, r] of Object.entries(REGIONS)) {
  const midLat = (r.lat[0] + r.lat[1]) / 2;
  const kx = r.eq ? 1 : Math.cos(midLat * Math.PI / 180);
  const aspect = (r.lon[1] - r.lon[0]) * kx / (r.lat[1] - r.lat[0]);
  const H = Math.round(Math.sqrt(r.cells / aspect)), W = Math.round(H * aspect);
  const R = { W, H, fx: lo => (lo - r.lon[0]) / (r.lon[1] - r.lon[0]) * W, fy: la => (r.lat[1] - la) / (r.lat[1] - r.lat[0]) * H };
  const mask = raster(land, R);
  // 2-cell water margin so the engine's edge rules hold
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) mask[y * W + x] = 0;
  let landN = 0; for (const v of mask) landN += v;
  // countries: cell counts and a representative land cell near the centroid
  const cs = [];
  for (const f of ctry) {
    const m = raster(f.geometry, R);
    let n = 0, sx = 0, sy = 0;
    for (let i = 0; i < m.length; i++) if (m[i] && mask[i]) { n++; sx += i % W; sy += (i / W) | 0; }
    if (n < r.cells * 0.0003) continue;
    const cx = sx / n, cy = sy / n;
    let best = -1, bd = 1e18;
    for (let i = 0; i < m.length; i++) if (m[i] && mask[i]) { const d = (i % W - cx) ** 2 + (((i / W) | 0) - cy) ** 2; if (d < bd) { bd = d; best = i; } }
    cs.push({ name: f.properties.name, n, x: best % W, y: (best / W) | 0 });
  }
  cs.sort((a, b) => b.n - a.n);
  // country index grid at half resolution (value-run encoded): index into the top-30 list, 255 = none
  const top = cs.slice(0, 30);
  const cw = Math.round(W / 2), ch = Math.round(H / 2);
  const R2 = { W: cw, H: ch, fx: lo => (lo - r.lon[0]) / (r.lon[1] - r.lon[0]) * cw, fy: la => (r.lat[1] - la) / (r.lat[1] - r.lat[0]) * ch };
  const idx = new Uint8Array(cw * ch).fill(255);
  top.forEach((c, k) => {
    const f = ctry.find(ff => ff.properties.name === c.name);
    const m = raster(f.geometry, R2);
    for (let i = 0; i < m.length; i++) if (m[i] && idx[i] === 255) idx[i] = k;
  });
  const bytes = [];
  const put = n => { while (n >= 128) { bytes.push((n & 127) | 128); n >>>= 7; } bytes.push(n); };
  for (let i = 0; i < idx.length;) { let j = i; while (j < idx.length && idx[j] === idx[i]) j++; bytes.push(idx[i]); put(j - i); i = j; }
  out[key] = { W, H, land: landN, rle: rle(mask), c: top.map(c => [c.x, c.y, c.name]), cw, ch, ci: Buffer.from(bytes).toString('base64') };
  console.log(key, out[key].ci.length+'b ci', W, H, (landN / (W * H) * 100).toFixed(0) + '%', out[key].rle.length + 'b', cs.length, cs.slice(0, 8).map(c => c.name).join(', '));
}
fs.writeFileSync('maps.json', JSON.stringify(out));
const names = new Set(); for (const k in out) for (const c of out[k].c) names.add(c[2]);
fs.writeFileSync('names.txt', [...names].sort().join('\n'));
console.log('total', fs.statSync('maps.json').size, 'names', names.size);
