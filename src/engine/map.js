
const GEN_TYPES = ['continent', 'archipelago', 'twin', 'sea', 'pangea', 'lakes', 'crescent', 'trio'];
const REAL_TYPES = ['world', 'europe', 'asia', 'africa', 'namerica', 'samerica', 'mideast', 'australia'];
const MAP_TYPES = REAL_TYPES.concat(GEN_TYPES);
const SIZES = { compact: 28000, normal: 50000, large: 110000, huge: 200000 };
const REAL = (typeof RUBEZH_REAL !== 'undefined') ? RUBEZH_REAL : {};
// player-made maps from the editor: CUSTOM['custom:<id>'] = { w, h, t: Uint8Array of terrain codes (0 = water) }
const CUSTOM = {};

function components(N, W, isIn) {
  const comp = new Int32Array(N).fill(-1), stack = new Int32Array(N), sizes = [];
  let cid = 0;
  for (let i = 0; i < N; i++) {
    if (!isIn(i) || comp[i] >= 0) continue;
    let sp = 0, size = 0; stack[sp++] = i; comp[i] = cid;
    while (sp) {
      const k = stack[--sp]; size++;
      const x = k % W;
      const nb = [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W];
      for (const j of nb) if (j >= 0 && j < N && isIn(j) && comp[j] < 0) { comp[j] = cid; stack[sp++] = j; }
    }
    sizes.push(size); cid++;
  }
  return { comp, sizes };
}

// map dimensions for a type and size preset
function mapDims(type, size) {
  const cells = SIZES[size] || SIZES.normal;
  const R = REAL[type] || (CUSTOM[type] && { W: CUSTOM[type].w, H: CUSTOM[type].h });
  if (R) { const f = Math.sqrt(cells / (R.W * R.H)); return [Math.max(40, Math.round(R.W * f)), Math.max(40, Math.round(R.H * f))]; }
  const H = Math.round(Math.sqrt(cells / 0.75)), W = Math.round(H * 0.75);
  return [W, H];
}

const maskCache = {};
function realBase(type) {
  if (maskCache[type]) return maskCache[type];
  const R = REAL[type], N = R.W * R.H, m = new Uint8Array(N);
  const bin = typeof atob === 'function' ? atob(R.rle) : Buffer.from(R.rle, 'base64').toString('binary');
  let p = 0, i = 0, cur = 0;
  while (p < bin.length && i < N) {
    let n = 0, sh = 0, b;
    do { b = bin.charCodeAt(p++); n |= (b & 127) << sh; sh += 7; } while (b & 128);
    if (cur) m.fill(1, i, Math.min(N, i + n));
    i += n; cur ^= 1;
  }
  return (maskCache[type] = m);
}
function realMask(type, W, H) {
  const R = REAL[type], base = realBase(type), out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const sy = Math.min(R.H - 1, Math.floor((y + 0.5) * R.H / H));
    for (let x = 0; x < W; x++) {
      const sx = Math.min(R.W - 1, Math.floor((x + 0.5) * R.W / W));
      out[y * W + x] = base[sy * R.W + sx];
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) out[y * W + x] = 0;
  return out;
}
// country index per cell (index into the spawn list, 255 = none)
function realCountries(type, W, H) {
  const R = REAL[type]; if (!R || !R.ci) return null;
  const base = new Uint8Array(R.cw * R.ch).fill(255);
  const bin = typeof atob === 'function' ? atob(R.ci) : Buffer.from(R.ci, 'base64').toString('binary');
  let p = 0, i = 0;
  while (p < bin.length && i < base.length) {
    const v = bin.charCodeAt(p++);
    let n = 0, sh = 0, b;
    do { b = bin.charCodeAt(p++); n |= (b & 127) << sh; sh += 7; } while (b & 128);
    base.fill(v, i, Math.min(base.length, i + n)); i += n;
  }
  const out = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const sy = Math.min(R.ch - 1, Math.floor((y + 0.5) * R.ch / H));
    for (let x = 0; x < W; x++) out[y * W + x] = base[sy * R.cw + Math.min(R.cw - 1, Math.floor((x + 0.5) * R.cw / W))];
  }
  return out;
}
// country spawn points scaled to the map, [x, y, nameRu, nameEn]
function realSpawns(type, W, H) {
  const R = REAL[type]; if (!R) return null;
  return R.c.map(([x, y, ru, en]) => [Math.round((x + 0.5) * W / R.W - 0.5), Math.round((y + 0.5) * H / R.H - 0.5), ru, en]);
}

function generateMap(W, H, seed, type) {
  const custom = CUSTOM[type] || null;
  type = custom || MAP_TYPES.includes(type) ? type : 'continent';
  const real = !!REAL[type];
  const rand = rng(seed), f1 = noiseFn(rand), f2 = noiseFn(rand), f3 = noiseFn(rand), f4 = noiseFn(rand);
  const N = W * H, h = new Float32Array(N), m = new Float32Array(N), terr = new Uint8Array(N);
  const asp = H / W, ox = rand() * 50, oy = rand() * 50;
  const cx = 0.5 + (rand() - 0.5) * 0.08, cy = 0.5 + (rand() - 0.5) * 0.08;
  const tilt = (rand() - 0.5) * 0.25, gapA = rand() * Math.PI * 2, rot = rand() * Math.PI * 2;
  const sc = real ? Math.max(W, H) / 192 : 1; // keep noise feature size similar on big real maps
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = x / W, ny = y / H * asp;
    const fx = real ? x / 192 : nx, fy = real ? y / 192 : ny;
    const wx = f2(fx * 2.4 + ox, fy * 2.4 + oy, 3) - 0.5, wy = f2(fx * 2.4 + oy + 9, fy * 2.4 + ox + 4, 3) - 0.5;
    const e = f1(fx * 3.1 + wx * 1.2 + ox, fy * 3.1 + wy * 1.2 + oy, 6);
    const dx = (x / W - cx) * 2, dy = (y / H - cy) * 2;
    const d2 = dx * dx + dy * dy;
    let v = e;
    if (real) v = e;
    else if (type === 'archipelago') {
      const e2 = f4(nx * 5.5 + oy, ny * 5.5 + ox, 4);
      const c1 = f2(nx * 3.2 + 17, ny * 3.2 + 5, 3) - 0.5, c2 = f3(nx * 2.6 + 3, ny * 2.6 + 29, 3) - 0.5;
      v = e * 0.35 + e2 - 0.28 * d2 - 0.3 * Math.exp(-((c1 / 0.035) ** 2)) - 0.3 * Math.exp(-((c2 / 0.035) ** 2));
    } else if (type === 'twin') {
      const sy = (y / H - 0.5 - tilt * (x / W - 0.5)) * 2;
      const a = dx * dx * 0.9 + ((sy + 0.5) * 1.9) ** 2, b = dx * dx * 0.9 + ((sy - 0.5) * 1.9) ** 2;
      v = e - 0.45 * Math.min(a, b) - 0.35 * Math.exp(-((sy / 0.07) ** 2));
    } else if (type === 'sea') {
      const r = Math.sqrt(d2);
      v = e - 2.2 * (r - 0.6) ** 2 - 0.25 * Math.exp(-((r / 0.38) ** 2));
    } else if (type === 'pangea') {
      v = e - 0.28 * d2 ** 1.5;
    } else if (type === 'lakes') {
      const l = f4(nx * 6 + oy, ny * 6 + ox, 3);
      v = e - 0.45 * d2 - 1.6 * Math.max(0, l - 0.6);
    } else if (type === 'crescent') {
      const r = Math.sqrt(d2), ang = Math.atan2(dy, dx);
      let da = Math.abs(((ang - gapA + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      v = e - 2.4 * (r - 0.58) ** 2 - 0.4 * Math.exp(-((da / 0.5) ** 2)) - 0.2 * Math.exp(-((r / 0.3) ** 2));
    } else if (type === 'trio') {
      let md = 9;
      for (let k = 0; k < 3; k++) {
        const a = rot + k * Math.PI * 2 / 3, px = Math.cos(a) * 0.52, py = Math.sin(a) * 0.52;
        md = Math.min(md, (dx - px) ** 2 + (dy - py) ** 2);
      }
      v = e - 1.4 * md;
    } else v = e - 0.5 * d2;
    const i = y * W + x;
    h[i] = v - (!real && Math.max(Math.abs(x / W - 0.5), Math.abs(y / H - 0.5)) > 0.465 ? 9 : 0);
    m[i] = f3(fx * 4 + oy, fy * 4 + ox, 4);
  }
  let land, paint = null;
  if (custom) {
    paint = new Uint8Array(N); land = new Uint8Array(N);
    for (let y = 0; y < H; y++) {
      const sy = Math.min(custom.h - 1, Math.floor((y + 0.5) * custom.h / H));
      for (let x = 0; x < W; x++) {
        const v = custom.t[sy * custom.w + Math.min(custom.w - 1, Math.floor((x + 0.5) * custom.w / W))];
        const i = y * W + x;
        if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) continue;
        paint[i] = v; land[i] = v > 0 ? 1 : 0;
      }
    }
  } else if (real) land = realMask(type, W, H);
  else {
    const frac = { continent: 0.5, archipelago: 0.38, twin: 0.46, sea: 0.45, pangea: 0.6, lakes: 0.5, crescent: 0.42, trio: 0.42 }[type];
    const thr = quantile(h, 1 - frac);
    land = new Uint8Array(N);
    for (let i = 0; i < N; i++) land[i] = h[i] > thr ? 1 : 0;
  }

  // drop small land pieces (continent keeps only its largest mass)
  const lc = components(N, W, i => land[i] === 1);
  let best = 0;
  for (let c = 1; c < lc.sizes.length; c++) if (lc.sizes[c] > lc.sizes[best]) best = c;
  const minIsland = real || custom ? 6 : { continent: 1e9, pangea: 1e9, lakes: 1e9, archipelago: 60 }[type] || 150;
  const lh = [], lm = [];
  for (let i = 0; i < N; i++) {
    if (land[i]) { const c = lc.comp[i]; if (c !== best && lc.sizes[c] < minIsland) land[i] = 0; }
    if (land[i]) { lh.push(h[i]); lm.push(m[i]); }
  }
  const qs = quantile(lh, 0.05), qh = quantile(lh, 0.84), qm = quantile(lh, 0.955), qf = quantile(lm, 0.6);
  // water depth (distance to land)
  const depth = new Uint8Array(N).fill(255), q = new Int32Array(N);
  let qh0 = 0, qt = 0;
  for (let i = 0; i < N; i++) if (land[i]) { depth[i] = 0; q[qt++] = i; }
  while (qh0 < qt) {
    const k = q[qh0++], x = k % W, d = depth[k];
    if (d >= 12) continue;
    const nb = [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k - W, k + W];
    for (const j of nb) if (j >= 0 && j < N && depth[j] === 255) { depth[j] = d + 1; q[qt++] = j; }
  }
  let landCount = 0;
  for (let i = 0; i < N; i++) {
    if (!land[i]) { terr[i] = WATER; continue; }
    landCount++;
    const v = h[i];
    // real maps: beaches along the actual coast
    const coast = (real || custom) && (land[i - 1] === 0 || land[i + 1] === 0 || land[i - W] === 0 || land[i + W] === 0);
    if (custom) { const pv = paint[i]; terr[i] = pv >= 3 ? pv : coast ? SAND : PLAIN; continue; }
    terr[i] = (v < qs || coast) ? SAND : v > qm ? MOUNT : v > qh ? HILL : m[i] > qf ? FOREST : PLAIN;
  }
  // navigable water = large water bodies; small lakes are not
  const wc = components(N, W, i => land[i] === 0);
  const ocean = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (!land[i] && wc.sizes[wc.comp[i]] >= 300) ocean[i] = 1;
  return { W, H, N, terr, depth, ocean, landCount, seed, type, spawns: realSpawns(type, W, H), ci: real ? realCountries(type, W, H) : null };
}

function hslRgb(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
