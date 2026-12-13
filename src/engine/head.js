/* Рубеж — game engine (no DOM). Works in browser and Node. */
(function (root) {
'use strict';

const TPS = 10;
const MAXP = 160;
const WATER = 0, SAND = 1, PLAIN = 2, FOREST = 3, HILL = 4, MOUNT = 5;
const COST = [99, 1.0, 1.0, 1.35, 1.75, 2.6];

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function noiseFn(rand) {
  const p = new Uint8Array(512), g = new Float32Array(256), perm = [];
  for (let i = 0; i < 256; i++) { perm.push(i); g[i] = rand(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const L = (x, y) => g[p[(p[x & 255] + y) & 255]];
  const n = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = L(ix, iy), b = L(ix + 1, iy), c = L(ix, iy + 1), d = L(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x, y, o) => {
    let s = 0, amp = 0.5, f = 1, nm = 0;
    for (let i = 0; i < (o || 5); i++) { s += amp * n(x * f, y * f); nm += amp; amp *= 0.5; f *= 2.02; }
    return s / nm;
  };
}

function quantile(arr, q) {
  const s = Float32Array.from(arr).sort();
  return s[Math.min(s.length - 1, Math.max(0, Math.floor(s.length * q)))];
}
