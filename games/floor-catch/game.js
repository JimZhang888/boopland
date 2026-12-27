'use strict';
const levels = [
  { w: 4, h: 2, start: 0, x: 0, parcels: [2], walls: [], thin: [], switches: [], par: 2 },
  { w: 5, h: 2, start: 0, x: 4, parcels: [2, 6, 8], walls: [], thin: [], switches: [], par: 8 },
  { w: 4, h: 2, start: 6, x: 0, parcels: [7, 5], walls: [], switches: [], thin: [], par: 3 },
  { w: 4, h: 2, start: 3, x: 0, parcels: [4, 7], walls: [], switches: [], thin: [], par: 7 },
  { w: 4, h: 2, start: 7, x: 3, parcels: [5, 4], walls: [], switches: [], thin: [], par: 5 },
  { w: 4, h: 2, start: 1, x: 2, parcels: [7, 4], walls: [], switches: [], thin: [], par: 5 },
  { w: 4, h: 2, start: 3, x: 0, parcels: [7, 5], walls: [], switches: [], thin: [], par: 5 },
  { w: 4, h: 2, start: 3, x: 3, parcels: [0, 2], walls: [], switches: [], thin: [], par: 5 },
  { w: 4, h: 2, start: 4, x: 0, parcels: [5, 7], walls: [], switches: [], thin: [], par: 3 },
  { w: 4, h: 2, start: 3, x: 1, parcels: [0, 1], walls: [], switches: [], thin: [], par: 7 },
  { w: 4, h: 2, start: 6, x: 1, parcels: [0, 3], walls: [], switches: [], thin: [], par: 6 },
  { w: 4, h: 2, start: 7, x: 1, parcels: [4, 5], walls: [], switches: [], thin: [], par: 7 },
  { w: 5, h: 3, start: 13, x: 1, parcels: [1, 11, 14], walls: [], switches: [], thin: [2, 9, 1], par: 20 },
  { w: 5, h: 3, start: 8, x: 0, parcels: [1, 13, 3], walls: [], switches: [], thin: [6, 3, 4], par: 13 },
  { w: 5, h: 3, start: 12, x: 1, parcels: [10, 5, 1], walls: [], switches: [], thin: [14, 9, 2], par: 14 },
  { w: 5, h: 3, start: 6, x: 0, parcels: [3, 14, 8], walls: [], switches: [], thin: [13, 2, 10], par: 13 },
  { w: 5, h: 3, start: 8, x: 2, parcels: [1, 3, 4], walls: [], switches: [], thin: [6, 0, 3], par: 9 },
  { w: 5, h: 3, start: 6, x: 0, parcels: [0, 12, 10], walls: [], switches: [], thin: [8, 11, 5], par: 20 },
  { w: 5, h: 3, start: 14, x: 0, parcels: [3, 4, 6], walls: [], switches: [], thin: [4, 1, 9], par: 14 },
  { w: 5, h: 3, start: 6, x: 2, parcels: [0, 5, 12], walls: [], switches: [], thin: [5, 10, 12], par: 18 },
  { w: 5, h: 3, start: 11, x: 1, parcels: [5, 0, 4], walls: [], switches: [], thin: [9, 11, 13], par: 13 },
  { w: 5, h: 3, start: 14, x: 4, parcels: [0, 6, 3], walls: [], switches: [], thin: [9, 5, 14], par: 12 },
  { w: 5, h: 3, start: 14, x: 3, parcels: [10, 11, 3], walls: [], switches: [], thin: [11, 10, 12], par: 13 },
  { w: 5, h: 3, start: 11, x: 0, parcels: [1, 8, 9], walls: [], switches: [], thin: [13, 6, 10], par: 14 },
  {
    w: 5,
    h: 4,
    start: 15,
    x: 1,
    parcels: [18, 14, 13, 12],
    walls: [1],
    switches: [],
    thin: [5, 14, 6, 8, 9, 12, 17],
    par: 17,
  },
  {
    w: 5,
    h: 4,
    start: 2,
    x: 3,
    parcels: [6, 11, 12, 10],
    walls: [8],
    switches: [],
    thin: [6, 7, 12, 1, 11, 16, 17],
    par: 14,
  },
  {
    w: 5,
    h: 4,
    start: 3,
    x: 1,
    parcels: [0, 16, 6, 12],
    walls: [1],
    switches: [],
    thin: [5, 12, 15, 2, 14, 13, 18],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    x: 2,
    parcels: [14, 0, 11, 12],
    walls: [9],
    switches: [],
    thin: [3, 11, 12, 14, 17, 16, 5],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    x: 3,
    parcels: [3, 4, 10, 17],
    walls: [11],
    switches: [],
    thin: [0, 15, 17, 10, 16, 7, 1],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 14,
    x: 2,
    parcels: [12, 5, 0, 16],
    walls: [9],
    switches: [],
    thin: [5, 1, 11, 7, 0, 13, 19],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 8,
    x: 0,
    parcels: [9, 4, 2, 10],
    walls: [15],
    switches: [],
    thin: [13, 10, 7, 11, 17, 2, 1],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    x: 1,
    parcels: [11, 2, 10, 14],
    walls: [8],
    switches: [],
    thin: [19, 4, 14, 18, 3, 13, 7],
    par: 13,
  },
  {
    w: 5,
    h: 4,
    start: 3,
    x: 2,
    parcels: [18, 17, 10, 0],
    walls: [7],
    switches: [],
    thin: [10, 0, 19, 2, 3, 5, 6],
    par: 21,
  },
  {
    w: 5,
    h: 4,
    start: 12,
    x: 3,
    parcels: [10, 16, 1, 11],
    walls: [13],
    switches: [],
    thin: [14, 17, 11, 5, 16, 15, 10],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 2,
    x: 4,
    parcels: [6, 10, 15, 13],
    walls: [19],
    switches: [],
    thin: [9, 10, 6, 11, 0, 4, 1],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    x: 3,
    parcels: [4, 3, 11, 1],
    walls: [6],
    switches: [],
    thin: [4, 14, 7, 8, 16, 10, 3],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    x: 2,
    parcels: [13, 8, 17, 18, 4],
    walls: [15, 9],
    switches: [],
    thin: [6, 3, 10, 11, 1, 19, 4, 0, 18, 13],
    par: 22,
  },
  {
    w: 5,
    h: 4,
    start: 3,
    x: 4,
    parcels: [18, 13, 14, 16, 7],
    walls: [19, 6],
    switches: [],
    thin: [12, 4, 10, 11, 0, 8, 14, 13, 2, 9],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 12,
    x: 2,
    parcels: [11, 4, 9, 14, 17],
    walls: [7, 0],
    switches: [],
    thin: [19, 1, 9, 4, 15, 3, 5, 10, 8, 17],
    par: 22,
  },
  {
    w: 5,
    h: 4,
    start: 17,
    x: 1,
    parcels: [19, 10, 14, 12, 16],
    walls: [0, 1],
    switches: [],
    thin: [14, 18, 2, 15, 16, 8, 10, 3, 17, 5],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 2,
    x: 2,
    parcels: [5, 9, 13, 6, 14],
    walls: [16, 7],
    switches: [],
    thin: [4, 2, 17, 5, 3, 8, 15, 11, 1, 14],
    par: 17,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    x: 4,
    parcels: [2, 3, 18, 17, 9],
    walls: [0, 4],
    switches: [],
    thin: [9, 19, 10, 15, 18, 14, 7, 2, 5, 17],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 17,
    x: 2,
    parcels: [13, 16, 0, 7, 18],
    walls: [11, 4],
    switches: [],
    thin: [0, 19, 2, 12, 9, 18, 3, 1, 10, 8],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 13,
    x: 2,
    parcels: [14, 10, 17, 6, 2],
    walls: [7, 19],
    switches: [],
    thin: [8, 4, 2, 1, 14, 0, 17, 6, 18, 5],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    x: 2,
    parcels: [6, 8, 15, 16, 1],
    walls: [4, 14],
    switches: [],
    thin: [2, 18, 16, 15, 7, 9, 3, 12, 17, 13],
    par: 14,
  },
  {
    w: 5,
    h: 4,
    start: 3,
    x: 3,
    parcels: [18, 12, 0, 11, 1],
    walls: [9, 6],
    switches: [],
    thin: [16, 13, 4, 18, 8, 10, 19, 14, 3, 7],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 12,
    x: 0,
    parcels: [8, 4, 2, 5, 6],
    walls: [11, 1],
    switches: [],
    thin: [14, 19, 3, 18, 4, 5, 13, 12, 2, 7],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 9,
    x: 4,
    parcels: [13, 5, 6, 14, 12],
    walls: [17, 18],
    switches: [],
    thin: [12, 16, 9, 2, 8, 5, 4, 3, 1, 14],
    par: 15,
  },
];
const catalogId = 441;
const extraLevels = [
  { w: 5, h: 3, start: 2, x: 3, parcels: [8, 10, 9], walls: [], switches: [13], thin: [11, 5, 7], par: 14 },
  { w: 5, h: 3, start: 7, x: 1, parcels: [2, 4, 0], walls: [], switches: [3], thin: [14, 12, 8], par: 7 },
  { w: 5, h: 3, start: 10, x: 2, parcels: [13, 12, 8], walls: [], switches: [11], thin: [9, 10, 14], par: 10 },
  { w: 5, h: 3, start: 7, x: 3, parcels: [10, 11, 9], walls: [], switches: [14], thin: [5, 2, 12], par: 14 },
  { w: 5, h: 3, start: 0, x: 2, parcels: [10, 6, 9], walls: [], switches: [2], thin: [11, 13, 5], par: 14 },
  { w: 5, h: 3, start: 4, x: 1, parcels: [3, 8, 11], walls: [], switches: [9], thin: [12, 7, 2], par: 13 },
  { w: 5, h: 3, start: 9, x: 3, parcels: [10, 0, 5], walls: [], switches: [11], thin: [3, 13, 12], par: 16 },
  { w: 5, h: 3, start: 3, x: 3, parcels: [10, 5, 4], walls: [], switches: [7], thin: [0, 11, 12], par: 13 },
  { w: 5, h: 3, start: 5, x: 0, parcels: [9, 14, 7], walls: [], switches: [8], thin: [5, 0, 10], par: 10 },
  { w: 5, h: 3, start: 13, x: 1, parcels: [2, 10, 7], walls: [], switches: [11], thin: [4, 1, 12], par: 11 },
  { w: 5, h: 3, start: 12, x: 3, parcels: [8, 11, 4], walls: [], switches: [6], thin: [3, 4, 7], par: 10 },
  { w: 5, h: 3, start: 0, x: 1, parcels: [1, 6, 4], walls: [], switches: [2], thin: [6, 7, 10], par: 14 },
  {
    w: 5,
    h: 4,
    start: 12,
    x: 3,
    parcels: [11, 5, 16, 14],
    walls: [19],
    switches: [3],
    thin: [8, 10, 12, 0, 18, 1, 9],
    par: 22,
  },
  {
    w: 5,
    h: 4,
    start: 3,
    x: 2,
    parcels: [15, 0, 7, 16],
    walls: [4],
    switches: [14],
    thin: [8, 9, 16, 17, 0, 15, 19],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 5,
    x: 4,
    parcels: [17, 2, 3, 4],
    walls: [0],
    switches: [18],
    thin: [12, 13, 3, 8, 5, 14, 9],
    par: 12,
  },
  {
    w: 5,
    h: 4,
    start: 7,
    x: 0,
    parcels: [15, 1, 14, 18],
    walls: [11],
    switches: [13],
    thin: [16, 19, 18, 9, 10, 15, 2],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 8,
    x: 3,
    parcels: [4, 10, 13, 6],
    walls: [7],
    switches: [2],
    thin: [10, 14, 16, 0, 11, 15, 1],
    par: 17,
  },
  {
    w: 5,
    h: 4,
    start: 3,
    x: 1,
    parcels: [19, 9, 5, 1],
    walls: [16],
    switches: [8],
    thin: [0, 6, 4, 18, 15, 1, 17],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 8,
    x: 1,
    parcels: [14, 18, 7, 6],
    walls: [17],
    switches: [4],
    thin: [2, 8, 12, 19, 1, 3, 5],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 14,
    x: 4,
    parcels: [4, 8, 5, 12],
    walls: [19],
    switches: [13],
    thin: [1, 14, 16, 9, 3, 5, 11],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 14,
    x: 4,
    parcels: [1, 17, 7, 6],
    walls: [15],
    switches: [11],
    thin: [7, 17, 13, 0, 19, 18, 4],
    par: 15,
  },
  {
    w: 5,
    h: 4,
    start: 2,
    x: 0,
    parcels: [4, 11, 7, 0],
    walls: [17],
    switches: [14],
    thin: [12, 11, 16, 15, 3, 6, 1],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 14,
    x: 4,
    parcels: [6, 11, 8, 16],
    walls: [18],
    switches: [9],
    thin: [6, 3, 16, 17, 12, 8, 13],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    x: 3,
    parcels: [6, 15, 11, 7],
    walls: [3],
    switches: [18],
    thin: [14, 7, 11, 15, 10, 19, 1],
    par: 14,
  },
  {
    w: 5,
    h: 4,
    start: 9,
    x: 3,
    parcels: [19, 15, 13, 5, 6],
    walls: [2, 3],
    switches: [12, 4],
    thin: [13, 10, 11, 0, 1, 6, 16, 15, 5, 8],
    par: 22,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    x: 1,
    parcels: [17, 4, 5, 6, 7],
    walls: [0, 11],
    switches: [13, 9],
    thin: [4, 7, 16, 2, 6, 17, 14, 1, 3, 8],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 4,
    x: 2,
    parcels: [2, 3, 8, 17, 1],
    walls: [5, 10],
    switches: [16, 9],
    thin: [12, 17, 2, 8, 15, 13, 0, 11, 4, 3],
    par: 15,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    x: 3,
    parcels: [5, 6, 9, 7, 18],
    walls: [15, 19],
    switches: [3, 8],
    thin: [0, 13, 2, 18, 17, 10, 14, 9, 6, 4],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 3,
    x: 0,
    parcels: [1, 5, 13, 12, 7],
    walls: [8, 10],
    switches: [14, 17],
    thin: [6, 4, 19, 18, 5, 3, 2, 15, 7, 0],
    par: 20,
  },
  {
    w: 5,
    h: 4,
    start: 14,
    x: 0,
    parcels: [17, 13, 3, 16, 4],
    walls: [5, 8],
    switches: [9, 2],
    thin: [0, 4, 17, 7, 12, 16, 13, 11, 1, 18],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    x: 2,
    parcels: [14, 17, 8, 0, 1],
    walls: [13, 16],
    switches: [12, 11],
    thin: [2, 18, 10, 5, 19, 1, 15, 3, 4, 7],
    par: 20,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    x: 2,
    parcels: [15, 14, 3, 2, 6],
    walls: [13, 5],
    switches: [7, 0],
    thin: [19, 2, 9, 4, 10, 3, 6, 16, 14, 1],
    par: 27,
  },
  {
    w: 5,
    h: 4,
    start: 18,
    x: 0,
    parcels: [8, 17, 1, 3, 6],
    walls: [4, 10],
    switches: [13, 15],
    thin: [3, 5, 18, 6, 19, 17, 9, 14, 2, 12],
    par: 17,
  },
  {
    w: 5,
    h: 4,
    start: 7,
    x: 3,
    parcels: [12, 14, 13, 11, 1],
    walls: [6, 17],
    switches: [3, 9],
    thin: [0, 19, 15, 7, 16, 1, 2, 5, 4, 11],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 13,
    x: 2,
    parcels: [6, 17, 2, 4, 16],
    walls: [10, 12],
    switches: [14, 1],
    thin: [13, 16, 8, 3, 2, 9, 7, 17, 15, 19],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 17,
    x: 1,
    parcels: [9, 15, 10, 8, 7],
    walls: [5, 19],
    switches: [3, 6],
    thin: [4, 18, 8, 0, 17, 1, 13, 12, 14, 16],
    par: 18,
  },
];
const dirs = ['up', 'right', 'down', 'left'];
function step(l, p, d) {
  let x = (p % l.w) + [0, 1, 0, -1][d],
    y = Math.floor(p / l.w) + [-1, 0, 1, 0][d];
  return x < 0 || x >= l.w || y < 0 || y >= l.h ? -1 : y * l.w + x;
}
function solve(L, state, limit = 22000) {
  if (done(L, state)) return [];
  const keys = new Set([stamp(state)]),
    queue = [{ s: state, prev: -1 }];
  for (let i = 0; i < queue.length; i++) {
    if (i >= limit) return undefined;
    const valid = options(L, queue[i].s);
    for (const a in valid) {
      let next = valid[a],
        k = stamp(next);
      if (keys.has(k)) continue;
      if (done(L, next)) {
        const route = [a];
        for (let j = i; j > 0; j = queue[j].prev) route.push(queue[j].a);
        return route.reverse();
      }
      keys.add(k);
      queue.push({ s: next, prev: i, a });
    }
  }
  return null;
}

const boot = l => ({ p: l.start, x: l.x, v: 1, got: 0, broken: 0, lost: false });
const stamp = s => [s.p, s.x, s.v, s.got, s.broken, s.lost].join('/');
const done = (l, s) => !s.lost && s.got === (1 << l.parcels.length) - 1;
function options(l, s) {
  const a = {};
  if (s.lost) return a;
  dirs.forEach((k, i) => {
    const p = step(l, s.p, i);
    if (p < 0 || l.walls.includes(p) || s.broken & (1 << p)) return;
    const broken = l.thin.includes(s.p) ? s.broken | (1 << s.p) : s.broken;
    const v = l.switches.includes(p) ? -s.v : s.v;
    const x = (s.x + v + l.w) % l.w;
    const j = l.parcels.indexOf(p);
    let got = s.got,
      lost = false;
    // The cart advances before the parcel drops.
    if (j >= 0 && !(got & (1 << j))) {
      if (p % l.w === x) got |= 1 << j;
      else lost = true;
    }
    a[k] = { p, x, v, got, broken, lost };
  });
  return a;
}
const hasVariant = l => l.switches.length > 0;

const K = '#725239',
  I = '#fff8e0',
  M = '#4d735b',
  A = '#d96a43',
  Y = '#f0c269',
  B = '#88b8bf',
  P = '#efa797',
  W = '#fffaf0',
  N = 'none',
  Line = '#bc976e';
const group = (x, y, art, z = 1, r = 0, attr = '') =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})" ${attr}>${art}</g>`;
const pen = (f, k, w) => `fill="${f}" stroke="${k}" stroke-width="${w}"`;
const path = (d, f = N, k = K, w = 1.8, attr = '') => `<path d="${d}" ${pen(f, k, w)} ${attr}/>`;
const line = (d, k = K, w = 1.8, attr = '') => path(d, N, k, w, attr);
const dashed = (d, k = Line, w = 1.7) => line(d, k, w, 'stroke-dasharray="4 5"');
const rect = (x, y, a, b, f = I, r = 8, k = K, w = 1.7, attr = '') =>
  `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${r}" ${pen(f, k, w)} ${attr}/>`;
const ellipse = (x, y, a, b, f = I, k = K, w = 1.7) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${pen(f, k, w)}/>`;
const dot = (x, y, r, f = K, k = N, w = 1.6) => ellipse(x, y, r, r, f, k, w);
const label = (x, y, str, n = 19, k = K) =>
  `<text x="${x}" y="${y}" fill="${k}" text-anchor="middle" dominant-baseline="central" font-weight="600" font-family="Georgia,Segoe UI,Microsoft YaHei,sans-serif" font-size="${n}">${str}</text>`;
const loop = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const wash = name => 'url(#' + name + ')';
const hues = {
  bread: ['#fff4db', '#dfae72'],
  card: ['#fff8e9', '#f5e5c3'],
  cheddar: ['#ffe594', '#edaf52'],
  apple: ['#ed936d', '#c55032'],
  mint: ['#c4dbb1', '#85ab83'],
  sea: ['#b7d8d7', '#719daa'],
  mouse: ['#efe1c8', '#c39877'],
  pearl: ['#fffffa', '#f7e4c5'],
  ash: ['#edf2ed', '#9eafae'],
  snow: ['#fffefa', '#c4dbe0'],
  fur: ['#ffe099', '#e29846'],
  blush: ['#f6c4bb', '#df8c77'],
};
const defs = `<defs>${Object.entries(hues)
  .map(
    ([n, [a, b]]) =>
      `<linearGradient id="${n}" x1=".82" y1=".04" x2=".18" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
  )
  .join(
    '',
  )}<radialGradient id="shade"><stop stop-color="#744c2a" stop-opacity=".34"/><stop offset="1" stop-color="#835327" stop-opacity="0"/></radialGradient></defs>`;
const shadow = (x, y, r = 33, h = 6) => ellipse(x, y, r, h, wash('shade'), N);
const star = (x, y, z = 1, f = Y, k = '#a4682d') =>
  group(
    x,
    y,
    path('M0 -17L5 -6L17 -5L8 4L10 16L0 10L-11 16L-8 4L-17 -5L-5 -6Z', f, k, 1.5) + line('M-3 -5l3 -7', I, 2),
    z,
  );
const spark = (x, y, z = 1) =>
  group(x, y, path('M0 -12Q1 -2 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z', Y, '#bc7d34', 1.2), z);
const arrow = (x, y, r = 0, k = M, z = 1) => group(x, y, line('M-14 0H11M1 -10L12 0 1 10', k, 4.2), z, r);
const flag = (x, y, z = 1) =>
  group(
    x,
    y,
    line('M0 7V-47', '#89654c', 4) +
      line('M1 6V-46', '#e2c08f', 1.5) +
      path('M1 -43Q15 -48 24 -41T46 -41Q39 -31 45 -15Q29 -12 21 -18T1 -17Z', wash('apple')) +
      star(22, -31, 0.45, I, I) +
      dot(0, -49, 4, Y, K),
    z,
  );
const face = (x, y, z = 1) =>
  group(
    x,
    y,
    ellipse(-13, 5, 5, 3, P, N) +
      ellipse(13, 5, 5, 3, P, N) +
      [-1, 1]
        .map(a => ellipse(8.4 * a, -1, 2.4, 3.2, '#563b2c', N) + dot(8.4 * a + 0.8, -2, 0.85, '#fff'))
        .join('') +
      line('M-3 4Q0 8 3 4', '#67452e', 1.45),
    z,
  );
function mouse(x, y, z = 1, kind = 0, flip = false, full = false) {
  const fur = wash(['pearl', 'ash', 'mouse'][kind]),
    skin = kind === 1 ? '#678894' : '#a97846';
  let body =
    shadow(-3, 31, 38) +
    line('M-14 18Q-41 27 -38 8Q-38 1 -46 4', '#90613e', 4.5) +
    line('M-14 18Q-41 27 -38 8Q-38 1 -46 4', '#efac9f', 2.7);
  body +=
    ellipse(-6, 14, 18, 17, fur) +
    ellipse(-8, 27, 9, 5, fur) +
    ellipse(10, 26, 8, 5, fur) +
    path('M-15 1Q-29 -11 -34 -5L-29 4 -39 7Q-30 15 -16 9Z', wash('mint'));
  body +=
    ellipse(-12, -15, 16, 16, fur) +
    ellipse(-13, -15, 11, 11, wash('blush'), '#b2795a', 1.1) +
    ellipse(15, -16, 14, 14, fur) +
    ellipse(15, -17, 9, 9, wash('blush'), '#b2795a', 1.1);
  body += path('M-21 -3Q-15 -27 6 -20Q21 -20 25 -6Q30 1 36 3C34 17 9 19 -5 14Q-22 13 -21 -3Z', fur);
  body +=
    path('M-1 12Q12 18 25 11L30 6Q16 2 -1 12', I, N) +
    dot(15, -4, 3.1, '#513425') +
    dot(16, -5, 1, '#fff') +
    ellipse(33, 2, 4, 3, '#664633', N) +
    ellipse(7, 3, 6, 3.4, P, N) +
    line('M21 7l11 1M24 10l10 3M19 7q-1 4 -5 3', '#8b5f40', 1.1);
  body +=
    path('M-19 9Q-9 16 9 16L4 24Q-10 24 -19 16Z', kind === 1 ? wash('sea') : wash('mint'), skin, 1.4) +
    ellipse(11, 18, 7, 4, fur) +
    line('M-23 -23l2 -2M-27 -17l1 -3M-19 26l3 2M-12 17l5 2', '#a77751', 1.1);
  if (full) body += cheese(25, 20, 0.5);
  return group(x, y, flip ? ' <g transform="scale(-1 1)">' + body + '</g>' : body, z);
}
function cat(x, y, z = 1, full = false, flip = false) {
  const fur = wash('fur');
  let v =
    shadow(-1, 33, 42) +
    line('M-16 23C-49 25 -48 -17 -32 -13', '#946135', 13) +
    line('M-16 23C-49 25 -48 -17 -32 -13', '#f7bd68', 10.2) +
    line('M-44 -7l8 4M-43 8l9 -4M-35 20l5 -7', '#d4863d', 4);
  v +=
    ellipse(-4, 13, full ? 31 : 23, 20, fur) +
    ellipse(4, 19, full ? 20 : 15, 13, W, N) +
    ellipse(-13, 30, 9, 5, W) +
    ellipse(14, 30, 9, 5, W);
  v += path(
    'M-17 0Q-23 -11 -17 -23L-17 -38Q-11 -40 -2 -30Q5 -33 12 -30Q23 -40 27 -36L27 -21Q37 -3 26 5Q2 21 -17 0',
    fur,
  );
  v +=
    path('M-14 -33L-7 -27 -14 -25ZM16 -28L24 -33 23 -24Z', P, N) +
    path('M-16 -3Q-9 -7 -3 -9L4 -20Q11 -8 25 -8L30 -3Q23 10 8 10Q-13 9 -16 -3', W, N) +
    line('M0 -28l1 5m5 -6l-1 6m6 -5l-2 4M-16 -17l7 3m-8 3l6 2m18 6q-1 7 -5 4M7 -3q3 7 6 4', '#bd7139', 1.9);
  v +=
    face(7, -9, 1) +
    dot(6, -4, 2.5, '#825238') +
    line('M23 -4l12 -1m-11 4l10 2M-11 -5l-11 -2m10 5L-23 0', K, 1.25);
  v += path('M-17 5Q-6 13 18 9Q9 15 4 16L-13 13Z', wash('mint')) + dot(5, 16, 4, Y, K);
  if (full) v += fish(15, 5, 0.58, true);
  return group(x, y, flip ? '<g transform="scale(-1 1)">' + v + '</g>' : v, z);
}
function cheese(x, y, z = 1) {
  return group(
    x,
    y,
    shadow(0, 19, 28) +
      path('M-24 0L5 -19Q22 -12 24 0L24 16H-23Z', wash('cheddar')) +
      path('M-24 0L5 -19Q21 -16 24 -2Z', '#ffe8a2', '#be833b', 1.4) +
      ellipse(7, -10, 5, 2.5, '#e8ae51', N) +
      dot(-10, 7, 4.2, '#d88d3d') +
      dot(5, 11, 3, '#d88d3d') +
      dot(16, 4, 3.3, '#da9137') +
      line('M-17 2H9', '#fff2b8', 1.4),
    z,
  );
}
function fish(x, y, z = 1, bone = false) {
  return group(
    x,
    y,
    path('M-12 0L-27 -12 -24 0 -27 12Z', bone ? W : wash('sea')) +
      (bone
        ? line('M-18 0H11M-7 -7L-3 0 -7 7M0 -7L4 0 0 7', K, 2.4) + ellipse(15, 0, 8, 8, W)
        : path('M-17 0Q6 -29 26 0Q6 29 -17 0', wash('sea')) + line('M7 -10Q1 0 7 11M-4 -6l-4 5 6 6', I, 2)) +
      dot(14, -2, 2.6, '#473327'),
    z,
  );
}
function nest(x, y, z = 1) {
  return group(
    x,
    y,
    shadow(0, 16) +
      ellipse(0, 2, 31, 20, wash('bread')) +
      ellipse(0, -2, 27, 14, wash('blush'), '#a36d4c', 1.6) +
      dashed('M-21 -6Q-8 -16 12 -11T19 6Q-7 16 -21 3', I, 1.7) +
      line('M-20 17l-3 -8m14 11l-3 -8M2 21l-2 -8m13 7l-2 -8M22 15l-1 -8', '#b3784a', 1.75),
    z,
  );
}
function tile(x, y, size, green = false) {
  return group(
    x,
    y,
    rect(-37, -33, 74, 72, '#d4b98b', 9, '#b09066', 1.1) +
      rect(
        -37,
        -37,
        74,
        71,
        green ? '#d8e4c5' : wash('card'),
        9,
        green ? '#7d9962' : '#c7ad86',
        green ? 2.2 : 1.25,
      ) +
      line('M-31 -28Q-30 -32 -19 -32L25 -32', '#fffbee', 1.8) +
      line('M-20 29h14M17 27h12', '#cfaa77', 1.1),
    size / 80,
  );
}
function block(x, y, size) {
  return group(
    x,
    y,
    shadow(0, 30) +
      rect(-34, -27, 68, 61, '#a87b50', 8) +
      rect(-34, -33, 68, 58, wash('bread'), 8) +
      line('M-28 -25H26V17H-26ZM-12 -25v42m23 0v-42', '#b07b44', 1.6) +
      line('M-24 -16l12 4M6 -19l16 7M-29 2l25 9', '#cb9156', 1.3) +
      loop(4, i => dot(i % 2 ? 26 : -26, i < 2 ? -25 : 17, 2, '#885e3a')),
    size / 80,
  );
}
function stone(x, y, z = 1) {
  return group(
    x,
    y,
    path('M-28 22L-34 1 -18 -18 6 -29 31 -7 33 16 18 26Z', '#9c9e91') +
      path('M-34 1L-12 7L7 -4 6 -29 -18 -18Z', '#c7c7b7', '#858476', 1.4) +
      line('M-12 7L-7 21M7 -4L23 16M-23 -8l9 -5', '#74776a', 1.4),
    z,
  );
}
const movable = (id, x, y, art) => group(x, y, art, 1, 0, `data-key="${id}" data-x="${x}" data-y="${y}"`);
function button(a, x, y, w, h, art, visible = false) {
  const on = a && a in valid;
  const marked = a === cue && cue;
  const f = visible ? (on ? '#fff9e9' : '#e6ddc9') : 'transparent';
  let attrs = on ? `data-a="${a}" role="button" tabindex="0" aria-label="${t(a)}"` : '';
  return group(
    x,
    y,
    rect(-w / 2, -h / 2, w, h, f, Math.min(13, h * 0.27), visible ? Line : N, 1.7) +
      art +
      (marked ? rect(-w / 2, -h / 2, w, h, N, 13, N, 0, 'class="marked"') : '') +
      rect(-w / 2, -h / 2, w, h, 'transparent', 10, N),
    1,
    0,
    attrs,
  );
}
const cmd = (a, icon, lead = false, caption = null) => ({ a, icon, lead, caption });
const pad = () => dirs.map((d, i) => cmd(d, ['↑', '→', '↓', '←'][i]));
function grid(l, s, tileFn, overlay) {
  const unit = Math.min(400 / l.w, 353 / l.h),
    x0 = 210 - ((l.w - 1) * unit) / 2,
    y0 = 189 - ((l.h - 1) * unit) / 2;
  const point = p => [x0 + (p % l.w) * unit, y0 + Math.floor(p / l.w) * unit];
  let base = '',
    items = '',
    taps = '';
  for (let p = 0; p < l.w * l.h; p++) {
    const [x, y] = point(p);
    if (l.walls.includes(p)) {
      base += stone(x, y, unit / 80);
      continue;
    }
    const d = dirs.find((d, i) => step(l, s.p, i) === p);
    base += tile(x, y, unit, d && d in valid);
    items += group(x, y, tileFn(p), unit / 80);
    if (d && d in valid) {
      const i = dirs.indexOf(d);
      taps += button(
        d,
        x,
        y,
        unit - 1,
        unit - 1,
        group(0, 0, group(-26, 0, dot(0, 0, 10, M, I, 1.5) + arrow(0, 0, 0, W, 0.41)), unit / 80, (i - 1) * 90),
      );
    }
  }
  return base + items + overlay(point, unit / 80) + taps;
}

const badge = (x, y, text, fill = M, z = 1) =>
  group(x, y, dot(0, 0, 13, fill, I, 1.8) + label(0, -0.5, text, 17, W), z);
const dirMark = (x, y, d, fill = M, z = 1) =>
  group(x, y, dot(0, 0, 13, fill, I, 1.6) + arrow(0, 0, (d - 1) * 90, W, 0.55), z);
function boardFit(l, w = 398, h = 350, cy = 190, maxUnit = 128) {
  const u = Math.min(w / l.w, h / l.h, maxUnit);
  const pt = p => [210 + ((p % l.w) - (l.w - 1) / 2) * u, cy + (Math.floor(p / l.w) - (l.h - 1) / 2) * u];
  return { u, pt, z: u / 80, each: fn => loop(l.w * l.h, p => group(...pt(p), fn(p), u / 80)) };
}
const ring = (x, y, w, h, ink = M) =>
  rect(x - w / 2, y - h / 2, w, h, N, 12, ink, 2.8, 'stroke-dasharray="7 4"');
const glass = (x, y, r = 27) => dot(x, y, r, '#ffffd444', M, 2.4);
const fade = (art, opacity = 0.55) => group(0, 0, art, 1, 0, 'opacity="' + opacity + '"');
const rising = (x, y, art) => group(x, y, '<g class="twinkle">' + art + '</g>', 1, 0, 'pointer-events="none"');
const spray = (x, y, z = 1) =>
  rising(x, y, group(0, 0, spark(-20, -7) + spark(22, 12, 0.75) + spark(5, -18, 0.55), z));
const focusBox = (id, x, y, w, h, art, txt) =>
  group(
    x,
    y,
    art + rect(-w / 2, -h / 2, w, h, 'transparent', 10, N),
    1,
    0,
    `data-stack="${id}" role="button" tabindex="0" aria-label="${txt}"`,
  );
const ui = (id, icon, lead = false, caption = null) => ({ ...cmd(id, icon, lead, caption), special: true });
const direction = (dx, dy) =>
  Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
const afterTile = (p, fn, layout) => group(...layout.pt(p), fn, layout.z);
function editGrid(l, layout, allow = () => true) {
  return (
    workshopImage(l) +
    loop(l.w * l.h, p => (allow(p) ? editHit(p, ...layout.pt(p), layout.u - 3, layout.u - 3) : ''))
  );
}
function permute(l, a, b, fields) {
  if (a >= l.w * l.h || b >= l.w * l.h) return false;
  const swap = v => (v === a ? b : v === b ? a : v);
  for (const field of fields) {
    if (typeof l[field] === 'string') l[field] = [...l[field]].map((_, i) => l[field][swap(i)]).join('');
    else if (Array.isArray(l[field])) l[field] = l[field].map(swap);
    else l[field] = swap(l[field]);
  }
  return true;
}

const parcel = (x, y, z = 1) =>
  group(
    x,
    y,
    shadow(0, 21, 31) +
      path('M-26 -14L-13 -24 24 -21 25 14 14 22 -26 18Z', wash('bread')) +
      path('M-26 -14L-13 -24 24 -21 14 -11Z', '#f8d9a3') +
      path('M14 -11L24 -21 25 14 14 22Z', '#d2965a') +
      path('M-10 -13L1 -23 10 -22 -2 -12 -2 0 -7 -4 -10 -1Z', wash('apple'), '#b65535', 1.15) +
      rect(-20, 4, 21, 10, W, 1, Line, 1) +
      line('M-17 7h10m-10 4h6M19 -10L19 -6', K, 1.4) +
      star(8, 8, 0.31, A, A),
    z,
  );
function cart(x, y, z = 1, got = false) {
  let v =
    shadow(0, 25, 40) + [-19, 19].map(i => dot(i, 18, 9, '#766454', K) + dot(i, 18, 4, '#d9ddbd', K)).join('');
  v += path('M-30 -10Q-41 -32 -32 -35L-21 -35M29 -10L35 -24', N, K, 4.5);
  v +=
    rect(-35, -24, 70, 40, '#417975', 8) +
    rect(-35, -24, 70, 35, wash('sea'), 8) +
    line('M-27 -19h42M-28 6h7m39 0h10', I, 2.1) +
    face(0, -7, 1.06);
  if (got) v += parcel(0, -37, 0.69);
  return group(x, y, v, z);
}
const hole = (x, y, z = 1) =>
  group(
    x,
    y,
    ellipse(0, 0, 32, 23, '#e7b578') +
      ellipse(0, -2, 30, 20, '#473b37') +
      line('M-23 4Q-12 15 17 10', '#806252', 3) +
      dot(3, -2, 3.2, W) +
      dot(15, -3, 3.2, W) +
      dot(4, -1, 1.6, K) +
      dot(16, -2, 1.6, K),
    z,
  );
const panel = (x, y, z = 1, thin = false) =>
  group(
    x,
    y,
    rect(-39, -36, 78, 77, '#b48453', 5, Line) +
      rect(-39, -39, 78, 74, wash('bread'), 6, '#996742', 1.2) +
      line('M-36 -17H37M-37 11H36M-12 -35V-18M18 -16V11M-17 12V33M-24 28h-7M19 -26l11 1', '#bf844f', 1.2) +
      line('M-29 -31h10M-35 -12H29M10 16H34', '#ffedbc', 1.75) +
      loop(4, i => dot(i % 2 ? 32 : -32, i < 2 ? -31 : 27, 1.8, '#ad7044')) +
      (thin
        ? line('M-28 -38L-21 -25 -29 -16 -20 -6 -26 13 -13 17 -19 35M19 36L26 17 20 7 33 -10 28 -31', K, 2.25)
        : ''),
    z,
  );
const rail = (x, y, z = 1) =>
  group(x, y, rect(-40, -5, 80, 10, wash('mouse'), 2) + line('M-38 -2H38', I, 1.65) + dot(0, 1, 2, K), z);
const fit = l => boardFit(l, 388, 238, 154, 96);
function paint(l, s) {
  const { each, pt, u, z } = fit(l),
    cx = x => pt(x)[0],
    next = (s.x + s.v + l.w) % l.w;
  let v = each(p =>
    s.broken & (1 << p)
      ? path('M-32 -22L-12 -12 -24 0ZM27 18L7 26 28 32Z', '#edcc99', Line)
      : panel(0, 0, 1, l.thin.includes(p)),
  );
  v += group(
    210,
    17,
    loop(l.parcels.length, j => {
      const x = (j - (l.parcels.length - 1) / 2) * 37;
      return s.got & (1 << j) ? badge(x, 0, '✓', M, 0.95) : parcel(x, 0, 0.52);
    }),
  );
  v +=
    loop(l.w, i => rail(cx(i), 353, z)) +
    group(0, 0, dashed('M' + cx(next) + ' 273V344', '#bb9861', 2), 1, 0, 'data-original-jump');
  v += group(0, 0, ring(cx(next), 322, u * 0.8, 49, M), 1, 0, 'data-original-jump');
  v += group(0, 0, badge(cx(next), 290, s.v > 0 ? '→' : '←', M, 0.87), 1, 0, 'data-original-jump');
  v += each(p => {
    const j = l.parcels.indexOf(p);
    if (l.walls.includes(p)) return block(0, 0, 78);
    return (
      (l.switches.includes(p) ? badge(-20, -20, '↔', '#9a6172', 1.22) : '') +
      (j >= 0 && !(s.got & (1 << j)) && p !== s.p ? parcel(0, 0, 1.03) : '')
    );
  });
  v += movable('hole', ...pt(s.p), hole(0, 0, z)) + movable('cart', cx(s.x), 325, cart(0, 0, 0.98, !!s.got));
  v += each(p =>
    l.thin.includes(p) && !(s.broken & (1 << p))
      ? group(-26, 24, dot(0, 0, 10, '#ffedc6', '#b85633', 1.7) + line('M0 -7L-4 1 3 -1 0 7', '#a34528', 2.2))
      : '',
  );
  if (s.lost) v += parcel(cx(s.p % l.w), 333, 0.92) + badge(cx(s.p % l.w) + 22, 311, '×', A);
  for (let [k, q] of Object.entries(valid)) {
    const hot = q.lost ? A : q.got !== s.got ? M : '#856644',
      i = dirs.indexOf(k);
    v += button(
      k,
      ...pt(q.p),
      u - 1,
      u - 1,
      group(0, 0, group(-25, 0, dirMark(0, 0, 1, hot, 0.85)), z, (i - 1) * 90) +
        (q.lost ? badge(u * 0.29, -u * 0.31, '×', A, z * 0.8) : ''),
    );
  }
  return v;
}
function forecast(l, s, next, k) {
  const { pt, u } = fit(l),
    [x, y] = pt(next.p),
    a = pt(next.x)[0],
    ink = next.lost ? A : M;
  return (
    ring(a, 324, u * 0.88, 58, ink) +
    badge(a, 290, next.v > 0 ? '→' : '←', s.v === next.v ? ink : '#995a72', 0.9) +
    (s.v !== next.v ? dashed(`M${x} ${y} Q${a} 250 ${a} 283`, '#995a72', 2.4) : '') +
    (s.got !== next.got || next.lost
      ? dashed(`M${x} ${y}V326`, ink, 3.5) + badge(x, 311, next.lost ? '×' : '✓', ink, 1.1)
      : '')
  );
}
function motion(e, before, k, x, y) {
  if (e.dataset.key !== 'cart' || Math.abs(S.x - before.x) < 2) return;
  const side = S.v * 42;
  e.animate(
    [
      { translate: x + 'px 0' },
      { translate: x + side + 'px 0', opacity: 0, offset: 0.42 },
      { translate: -side + 'px 0', opacity: 0, offset: 0.45 },
      { translate: '0 0', opacity: 1 },
    ],
    { duration: 222, easing: 'ease-out' },
  );
  return true;
}
function flourish(l, b, s) {
  if (b.got === s.got && !s.lost)
    return b.broken !== s.broken
      ? rising(...fit(l).pt(b.p), line('M-20 -20l8 6M23 -16l-6 8M-18 13l-5 8M10 10l8 9', '#bd7546', 3))
      : '';
  const [x, y] = fit(l).pt(s.p);
  return (
    group(
      x,
      300,
      `<g class="parcel" style="--start:${y - 300}px">${parcel(0, 0)}</g>`,
      1,
      0,
      'pointer-events="none"',
    ) + (s.lost ? '' : spray(x, 306, 1.2))
  );
}
const lessons = () => [
  panel(0, 0, 0.9) + hole(0, 0, 0.86),
  cart(-5, 8, 0.9) + arrow(8, -30, 0, M, 0.82),
  panel(0, 0, 0.91, true) + parcel(0, 0, 0.81),
];
const controls = pad;
const message = (l, s) =>
  s.lost ? 'lost' : !Object.keys(valid).length ? 'stuck' : l.thin.length ? 'careful' : 'moveHole';
const isPair = () => true;
const applyEdit = (l, a, b) => permute(l, a, b, ['parcels', 'start', 'thin', 'walls', 'switches']);
const editorArt = l => editGrid(l, fit(l));

// Reconstruct only legal states. A stale suffix must not invalidate a good prefix.
function passiveArt(art) {
  // Review and workshop artwork is not an extra keyboard-accessible game board.
  return art.replace(/\s+(?:tabindex|data-stack|data-a|role|aria-label)="[^"]*"/g, '');
}
function readTape(l, draft = {}) {
  const moves = [],
    history = [],
    redo = [];
  let state = boot(l);
  if (Array.isArray(draft?.moves))
    for (const k of draft.moves) {
      if (done(l, state) || typeof k !== 'string') break;
      const next = options(l, state);
      if (!Object.hasOwn(next, k)) break;
      moves.push(k);
      history.push(state);
      state = next[k];
    }
  if (Array.isArray(draft?.redo) && moves.length === draft?.moves?.length) {
    let future = state;
    for (let i = draft.redo.length - 1; i >= 0; i--) {
      const k = draft.redo[i];
      if (done(l, future) || typeof k !== 'string') break;
      const next = options(l, future);
      if (!Object.hasOwn(next, k)) break;
      redo.push(k);
      future = next[k];
    }
  }
  return { moves, history, state, redo: redo.reverse(), used: !!draft?.used };
}
function wonTape(l, path) {
  if (!Array.isArray(path) || !path.length) return false;
  const trace = readTape(l, { moves: path });
  return trace.moves.length === path.length && done(l, trace.state);
}
function recordEntry(l, raw) {
  if (!raw || typeof raw !== 'object') return null;
  const row = { ...raw };
  for (const k of ['route', 'waterRoute', 'doubleRoute', 'profitRoute', 'blindRoute']) {
    if (k in row && !wonTape(l, row[k])) delete row[k];
  }
  if (!row.route) return null;
  row.stars = Number.isInteger(row.stars) && row.stars >= 1 && row.stars <= 3 ? row.stars : 1;
  row.best = row.route.length;
  return row;
}
function makeShelf(all, prev = {}, links = all.map((_, k) => k)) {
  const records = {},
    drafts = {},
    backups = {};
  for (let i = 0; i < all.length; i++) {
    const k = links[i],
      rec = recordEntry(all[i], prev.records?.[k]);
    if (rec) records[i] = rec;
    const draft = prev.drafts?.[k],
      backup = prev.backups?.[k];
    if (Array.isArray(draft?.moves)) drafts[i] = draft;
    if (Array.isArray(backup?.moves)) backups[i] = backup;
  }
  const i = links.indexOf(prev.index ?? 0);
  const state = i < 0 ? {} : prev;
  return {
    levels: all,
    records,
    drafts,
    backups,
    index: Math.max(0, i),
    moves: state.moves || [],
    redo: state.redo || [],
    used: !!state.used,
    tools: state.tools,
  };
}
const shelfSave = ({ records, drafts, backups, index, moves, redo, used, tools }) => ({
  records,
  drafts,
  backups,
  index,
  moves,
  redo,
  used,
  tools,
});
function captureRun() {
  return {
    moves: moves.slice(),
    redo: redoMoves.slice(),
    used,
    tools: typeof choiceState === 'function' ? choiceState() : null,
  };
}
function restartRun(draft = null) {
  if (!done(L, S) && (moves.length || redoMoves.length || used)) shelves[mode].backups[index] = captureRun();
  go(index, draft);
}
function canRestore() {
  return !historyStack.length && !done(L, S) && !!shelves[mode].backups[index];
}
function restoreRun() {
  if (!canRestore()) return;
  const old = shelves[mode].backups[index];
  delete shelves[mode].backups[index];
  go(index, old);
}
function restoreScores() {
  if (done(L, S) && !records[index])
    records[index] = {
      route: moves.slice(),
      best: moves.length,
      stars: stars(),
      ...(typeof award === 'function' ? award(null) : {}),
      ...(typeof makeRecord === 'function' ? makeRecord(null) : {}),
    };
}

let reviewField = 'route';
function recordPath() {
  return records[index]?.[reviewField] || records[index]?.route || [];
}
function openLog(field = 'route') {
  if (!records[index]?.[field]) return;
  reviewField = field;
  frame = 0;
  show('record');
}
function continueLog() {
  const path = recordPath();
  if (frame >= path.length) return;
  const steps = path.slice(0, frame);
  restartRun({ moves: steps, used: steps.length > 0 });
}
function replayChoices() {
  if (typeof routeTabs !== 'function') return '';
  const list = routeTabs().filter(([k]) => records[index]?.[k]);
  if (list.length < 2) return '';
  return (
    '<div class="routeTabs">' +
    list
      .map(([k, caption]) => `<button data-plan="${k}" aria-pressed="${reviewField === k}">${caption}</button>`)
      .join('') +
    '</div>'
  );
}

// The code stores only a known template plus bounded, replayable edits.
// Never load unverified board data or a solver result from a pasted string.
const tileCode = i => i.toString(36).toUpperCase();
function editHit(id, x, y, w, h, content = '') {
  const hot = id === chosen;
  return group(
    x,
    y,
    content +
      rect(-w / 2, -h / 2, w, h, hot ? '#ffc76744' : 'transparent', 8, hot ? A : '#a877441c', hot ? 3.6 : 1.2),
    1,
    0,
    `data-part="${id}" tabindex="0" role="button" aria-label="${t('piece')} ${id + 1}"`,
  );
}
function workshopImage(l) {
  const previous = valid,
    mark = cue;
  try {
    cue = null;
    valid = {};
    return '<g pointer-events="none">' + passiveArt(paint(l, boot(l))) + '</g>';
  } finally {
    valid = previous;
    cue = mark;
  }
}
function applyRecipe(code) {
  const re = new RegExp('^' + catalogId + '-([AC])([0-9A-Z]{2})-([0-9A-Z]{0,128})$');
  const match = re.exec(code);
  if (!match || match[3].length % 2) return null;
  const source = match[1] === 'A' ? extraLevels : levels;
  const l = source[parseInt(match[2], 36) - 1];
  if (!l) return null;
  const board = JSON.parse(JSON.stringify(l));
  for (let k = 0; k < match[3].length; k += 2) {
    const a = parseInt(match[3][k], 36),
      b = parseInt(match[3][k + 1], 36);
    if (!applyEdit(board, a, b)) return null;
  }
  return board;
}
function newRecipe() {
  if (mode === 2) return library[index].code;
  return catalogId + '-' + (mode ? 'A' : 'C') + tileCode(index + 1).padStart(2, '0') + '-';
}
let tab = 0,
  recipe = '',
  chosen = -1,
  verified = null,
  lastInput = '',
  studioNote = '';
function beginStudio() {
  recipe = newRecipe();
  chosen = -1;
  verified = null;
  lastInput = recipe;
  studioNote = '';
  show('studio');
}
function changeEdit(a) {
  if (isPair(a) && chosen < 0) {
    chosen = a;
    studioNote = '';
    verified = null;
    updateStudio();
    return;
  }
  const b = isPair(a) ? chosen : a;
  chosen = -1;
  if (recipe.length >= 136) {
    studioNote = 'limit';
    updateStudio();
    return;
  }
  const code = recipe + tileCode(b) + tileCode(a);
  const l = applyRecipe(code);
  if (l && JSON.stringify(l) !== JSON.stringify(applyRecipe(recipe))) {
    recipe = code;
    lastInput = code;
    verified = null;
    studioNote = '';
  } else studioNote = 'keep';
  updateStudio();
}
function testRecipe() {
  const raw = el('code').value.trim().toUpperCase();
  lastInput = raw;
  chosen = -1;
  const l = applyRecipe(raw);
  if (!l || (l.path && l.path.at(-1) !== l.cup)) {
    verified = null;
    studioNote = l?.path ? 'incomplete' : 'invalid';
    updateStudio();
    return;
  }
  recipe = raw;
  verified = null;
  const route = solve(l, boot(l), 70000);
  if (route?.length) {
    verified = { code: raw, par: route.length };
    studioNote = 'solved';
  } else studioNote = route === undefined ? 'limit' : 'noPath';
  updateStudio();
}
function playRecipe() {
  if (!verified || verified.code !== recipe) return;
  let v = library.findIndex(x => x.code === recipe);
  if (v === -1) {
    v = library.length;
    library.push(verified);
    shelves[2].levels.push({ ...applyRecipe(recipe), par: verified.par });
  }
  enter(2, v);
}
function updateStudio() {
  const l = applyRecipe(recipe);
  el('craft').innerHTML = editorArt(l);
  el('code').value = lastInput;
  el('verify').textContent = t('check');
  el('make').disabled = !verified;
  el('retract').disabled = recipe.endsWith('-');
  el('clearEdits').disabled = recipe.endsWith('-') && recipe === lastInput;
  el('copy').disabled = !verified;
  el('caption').textContent = studioNote
    ? t(studioNote) +
      (verified && studioNote === 'solved'
        ? ' · ' +
          verified.par +
          ' ' +
          t('moves') +
          (typeof editorResult === 'function' ? ' · ' + editorResult(l) : '')
        : '')
    : chosen < 0
      ? t('recipe')
      : t('second');
  el('caption').className = verified ? 'good' : studioNote ? 'warn' : '';
}
function mountStudio(detail) {
  detail.innerHTML = `<p id="caption" role="status"></p><svg id="craft" viewBox="0 0 420 380" aria-label="${t('studio')}" stroke-linecap="round" stroke-linejoin="round"></svg>
 <div class="codeRow"><button id="clearEdits" title="${t('clearEdits')}" aria-label="${t('clearEdits')}">↺</button><button id="retract" title="${t('undo')}" aria-label="${t('undo')}">↶</button><input id="code" aria-label="${t('code')}" maxlength="136" autocomplete="off" spellcheck="false"><button id="copy">${t('copy')}</button></div>
 <div class="tools"><button id="verify">${t('check')}</button><button id="make" class="primary">${t('play')}</button></div>
 <p class="muted">${t('share')}</p>`;
  el('code').oninput = () => {
    lastInput = el('code').value;
    verified = null;
    el('clearEdits').disabled = false;
    el('make').disabled = true;
    el('copy').disabled = true;
    el('caption').textContent = t('check');
  };
  el('code').onfocus = e => e.target.select();
  el('craft').onclick = e => {
    const id = e.target.closest('[data-part]')?.dataset.part;
    if (id !== undefined) changeEdit(Number(id));
  };
  el('craft').onkeydown = e => {
    if (e.target.dataset.part !== undefined && ['Enter', ' '].includes(e.key)) {
      e.preventDefault();
      const id = e.target.dataset.part;
      changeEdit(Number(id));
      el('craft')
        .querySelector('[data-part="' + id + '"]')
        ?.focus();
    }
  };
  el('clearEdits').onclick = () => {
    recipe = recipe.slice(0, 8);
    chosen = -1;
    verified = null;
    lastInput = recipe;
    studioNote = '';
    updateStudio();
  };
  el('retract').onclick = () => {
    if (!recipe.endsWith('-')) recipe = recipe.slice(0, -2);
    chosen = -1;
    verified = null;
    lastInput = recipe;
    studioNote = '';
    updateStudio();
  };
  el('copy').onclick = async () => {
    const field = el('code');
    field.focus();
    field.select();
    try {
      await navigator.clipboard.writeText(recipe);
      el('caption').textContent = t('copied');
    } catch {
      el('caption').textContent = t('manual');
    }
  };
  el('verify').onclick = testRecipe;
  el('make').onclick = playRecipe;
  updateStudio();
}
let challengeOnly = false;
function openShelf(which = mode) {
  challengeOnly = false;
  tab = which;
  show('map');
}
function drawShelf(detail) {
  const shelf = shelves[tab],
    all = shelf.levels;
  const count = Object.keys(shelf.records).length,
    total = Object.values(shelf.records).reduce((n, r) => n + r.stars, 0);
  const tabs = ['classic', 'advanced', 'studio']
    .map((k, i) => `<button data-tab="${i}" aria-pressed="${tab === i}">${t(k)}</button>`)
    .join('');
  const info =
    tab === 1
      ? `<p class="tipLine"><b>${t('chapter')}</b> · ${t('challenge')}</p>`
      : tab === 2
        ? `<p class="tipLine">${t('share')}</p>`
        : '';
  const target = typeof goalBadge === 'function' ? goalBadge(shelf) : null;
  if (!target || target.won === target.total) challengeOnly = false;
  const filter = target
    ? '<button id="challengeFilter" ' +
      (target.won === target.total ? 'disabled' : '') +
      ' aria-pressed="' +
      challengeOnly +
      '">' +
      target.title +
      ' · ' +
      target.won +
      ' / ' +
      target.total +
      ' · ' +
      (target.won === target.total ? '✓' : t(challengeOnly ? 'showAll' : 'remaining')) +
      '</button>'
    : '';
  const pages = all
    .map((l, i) =>
      challengeOnly && (!target.applies(l) || target.reached(shelf.records[i]))
        ? ''
        : `<button ${target && target.applies(l) ? 'data-goal="' + (target.reached(shelf.records[i]) ? 'earned' : 'open') + '"' : ''} data-i="${i}" aria-current="${mode === tab && index === i}">${i + 1}<small>${shelf.drafts[i] ? '↻ ' + shelf.drafts[i].moves.length : shelf.records[i] ? rating(shelf.records[i].stars) : '·'}</small></button>`,
    )
    .join('');
  const tally = `<div class="tally">✓ <b>${count} / ${all.length}</b><i>★</i> <b>${total} / ${all.length * 3}</b></div>`;
  detail.innerHTML = `<div id="tabs">${tabs}</div>${info}${tab === 2 ? `<button class="primary" id="create">✎ ${t('edit')}</button>` : ''}${all.length ? tally : ''}${filter}<div class="pages">${pages}</div>`;
}
function enter(which, i, resume = 'map') {
  mode = which;
  const shelf = shelves[mode];
  records = shelf.records;
  drafts = shelf.drafts;
  pack = shelf.levels;
  go(i, resume);
}

const el = id => document.getElementById(id);
const board = el('board'),
  dialog = document.querySelector('dialog'),
  scope = document.documentElement.dataset.i18nScope;
const t = id => (typeof actionName === 'function' && actionName(id)) || BooplandI18n.t(scope + '.' + id);
const saveKey = 'boopland:' + scope + ':1';
let saved = {},
  persist = true;
try {
  saved = JSON.parse((window.BooplandFeed?.storage ?? localStorage).getItem(saveKey)) || {};
} catch {
  persist = false;
}
const library = [],
  positions = [];
for (const [k, entry] of (Array.isArray(saved.library) ? saved.library : []).entries()) {
  if (!Number.isInteger(entry?.par) || entry.par < 1 || typeof entry?.code !== 'string') continue;
  const l = applyRecipe(entry.code);
  if (!l || (l.path && l.path.at(-1) !== l.cup)) continue;
  positions.push(k);
  library.push(entry);
}
const shelves = [
  makeShelf(levels, saved),
  makeShelf(extraLevels, saved.extra || {}),
  makeShelf(
    library.map(r => ({ ...applyRecipe(r.code), par: r.par })),
    saved.custom || {},
    positions,
  ),
];
let mode = 0,
  records,
  drafts,
  pack;
let frame = 0,
  redoMoves = [];
let index = 0,
  L,
  S,
  historyStack = [],
  moves = [],
  used = false,
  valid = {},
  cue = null,
  popup = '',
  delay = null,
  drag = null;
function store() {
  const snapshot = captureRun();
  if (!done(L, S) && (moves.length || redoMoves.length || used)) drafts[index] = snapshot;
  else delete drafts[index];
  Object.assign(shelves[mode], { index, ...snapshot });
  const data = {
    ...shelfSave(shelves[0]),
    mode,
    extra: shelfSave(shelves[1]),
    custom: shelfSave(shelves[2]),
    library,
  };
  try {
    (window.BooplandFeed?.storage ?? localStorage).setItem(saveKey, JSON.stringify(data));
  } catch {
    persist = false;
  }
}
function go(i, resume = false) {
  if (dialog.open) dialog.close();
  clearTimeout(delay);
  endDrag();
  index = Number.isInteger(i) && pack[i] ? i : 0;
  L = pack[index];
  const draft =
    resume === true
      ? shelves[mode]
      : resume === 'map'
        ? drafts[index]
        : typeof resume === 'object'
          ? resume
          : null;
  const tape = readTape(L, draft);
  S = tape.state;
  historyStack = tape.history;
  moves = tape.moves;
  redoMoves = tape.redo;
  used = tape.used;
  cue = null;
  if (typeof clearSelection === 'function') clearSelection();
  if (typeof restoreChoice === 'function') restoreChoice(draft?.tools);
  if (typeof afterLoad === 'function') afterLoad();
  restoreScores();
  draw();
  store();
  if (done(L, S)) show('clear');
}
function stars() {
  return 1 + Number(!used) + Number(moves.length <= L.par);
}
function act(k, reapply = false) {
  if (dialog.open) return;
  if (done(L, S)) {
    show('clear');
    return;
  }
  if (!Object.hasOwn(valid, k)) {
    warn('blocked');
    return;
  }
  const oldState = S;
  if (!reapply) redoMoves = [];
  if (typeof beforeStep === 'function') beforeStep(k);
  if (typeof clearSelection === 'function') clearSelection(k);
  historyStack.push(S);
  S = valid[k];
  moves.push(k);
  cue = null;
  if (done(L, S)) {
    const old = records[index];
    records[index] = {
      ...(typeof award === 'function' ? award(old) : {}),
      stars: Math.max(old?.stars || 0, stars()),
      best: Math.min(old?.best || Infinity, moves.length),
      route: old?.route?.length <= moves.length ? old.route : moves.slice(),
    };
    delay = setTimeout(() => {
      if (!dialog.open) show('clear');
    }, 430);
  }
  draw(k, oldState);
  store();
}
function undo() {
  if (!historyStack.length) {
    restoreRun();
    return;
  }
  clearTimeout(delay);
  if (typeof clearSelection === 'function') clearSelection();
  S = historyStack.pop();
  redoMoves.push(moves.pop());
  cue = null;
  if (typeof afterUndo === 'function') afterUndo(redoMoves.at(-1));
  draw('undo');
  store();
}
function redo() {
  if (redoMoves.length && !dialog.open) act(redoMoves.pop(), true);
}
function hint() {
  if (done(L, S)) {
    show('clear');
    return;
  }
  const answer = typeof goalRoute === 'function' ? goalRoute(L, S) : solve(L, S, 70000);
  if (answer) {
    cue = answer[0];
    if (typeof leadHint === 'function') leadHint(cue);
    used = true;
    store();
  } else cue = 'undo';
  draw();
  if (cue === 'undo')
    warn(answer === undefined ? 'limit' : typeof deadEnd === 'function' ? deadEnd() : 'stuck');
}
function warn(k) {
  const m = el('message');
  m.textContent = t(k);
  m.className = 'warn';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    void m.offsetWidth;
    m.classList.add('shake');
  }
}
function draw(k, before) {
  valid = done(L, S) ? {} : options(L, S);
  el('page').textContent = (mode === 1 ? '◆ ' : mode === 2 ? '✎ ' : '') + (index + 1) + ' / ' + pack.length;
  el('packs').textContent = t(mode === 2 ? 'studio' : mode ? 'chapter' : 'advanced');
  el('packs').classList.toggle('active', mode !== 0);
  el('moves').textContent = moves.length;
  el('par').textContent = L.par;
  el('best').textContent = records[index]?.best || '–';
  el('route').disabled = !records[index]?.route;
  const cardBacks = {
    ...Object.fromEntries(
      Array.from(board.querySelectorAll('[data-flip]'), e => [e.dataset.flip, e.dataset.value]),
    ),
  };
  const old = Object.fromEntries(
    Array.from(board.querySelectorAll('[data-key]'), e => [e.dataset.key, e.dataset]),
  );
  board.innerHTML = defs + paint(L, S);
  if (cue && typeof forecast === 'function') preview(cue);
  if (k && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const e of board.querySelectorAll('[data-flip]')) {
      if (e.dataset.value !== cardBacks[e.dataset.flip])
        e.animate([{ scale: '1 1' }, { scale: '.16 1' }, { scale: '1 1' }], {
          duration: 225,
          easing: 'ease-out',
        });
    }
    for (const e of board.querySelectorAll('[data-key]')) {
      const b = e.dataset,
        a = old[b.key];
      if (!a) continue;
      if (a.x !== b.x || a.y !== b.y) {
        const x = a.x - b.x,
          y = a.y - b.y;
        if (before && typeof motion === 'function' && motion(e, before, k, x, y)) continue;
        const rise = -7;
        e.animate(
          [
            { translate: x + 'px ' + y + 'px' },
            { translate: x * 0.44 + 'px ' + (y * 0.44 + rise) + 'px' },
            { translate: '0px 0px' },
          ],
          { duration: 215, easing: 'ease-out' },
        );
      }
    }
  }
  if (before && typeof flourish === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    board.insertAdjacentHTML('beforeend', flourish(L, before, S, k));
  const finished = done(L, S),
    msg = el('message');
  msg.className = '';
  msg.textContent = finished
    ? t('clear')
    : cue === 'undo'
      ? t('stuck')
      : cue
        ? t('show') + ' · ' + t(cue)
        : t(
            mode &&
              hasVariant(L) &&
              moves.length === 0 &&
              !(typeof alternateTip === 'function' && alternateTip())
              ? 'challenge'
              : message(L, S),
          );
  el('undo').disabled = historyStack.length === 0 && !canRestore();
  el('undo').querySelector('em').textContent = t(canRestore() ? 'restore' : 'undo');
  el('undo').title = t(canRestore() ? 'restoreTip' : 'undo');
  el('redo').disabled = !redoMoves.length;
  el('undo').className = canRestore() ? 'restore' : cue === 'undo' ? 'cue' : '';
  el('hint').disabled = finished;
  el('actions').innerHTML = finished
    ? `<button id="continue" class="lead">${index + 1 < pack.length ? t('next') : t('map')} →</button>`
    : controls(L, S)
        .map(
          ({ a, icon, lead, caption, special }) =>
            `<button data-a="${a}" class="${a === cue ? 'cue' : special || a in valid ? (lead ? 'lead' : '') : 'dim'} ${icon ? 'arrow' : ''}" aria-label="${t(a)}" title="${t(a)}" ${special || a in valid ? '' : 'disabled'}>${caption ?? (icon ? '' : t(a))}${icon || ''}</button>`,
        )
        .join('');
}
const rating = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function drawFrame() {
  const route = recordPath();
  let tmp = boot(L);
  for (const key of route.slice(0, frame)) tmp = options(L, tmp)[key];
  const active = valid,
    mark = cue;
  try {
    valid = {};
    cue = null;
    el('mini').innerHTML = passiveArt(typeof replayPaint === 'function' ? replayPaint(L, tmp) : paint(L, tmp));
  } finally {
    valid = active;
    cue = mark;
  }
  el('playhead').value = frame;
  el('moveLabel').textContent = frame + ' / ' + route.length + (frame ? '   ·   ' + t(route[frame - 1]) : '');
  el('previous').disabled = frame <= 0;
  el('forward').disabled = frame >= route.length;
  el('continueLog').disabled = frame >= route.length;
}
function show(kind) {
  popup = kind;
  const title = el('headline'),
    detail = el('detail');
  title.textContent = t(kind);
  const note = window.BooplandFeed?.saveNote || (!persist ? t('session') : '');
  if (kind === 'map') {
    drawShelf(detail);
  } else if (kind === 'studio') {
    mountStudio(detail);
  } else if (kind === 'record') {
    detail.innerHTML = `${replayChoices()}<svg id="mini" aria-hidden="true" viewBox="0 0 420 380" stroke-linecap="round" stroke-linejoin="round"></svg>
  <div class="tally"><button id="previous" aria-label="${t('previous')}">←</button><input type="range" id="playhead" min="0" max="${recordPath().length}" value="${frame}" aria-label="${t('position')}"><button id="forward" aria-label="${t('forward')}">→</button></div><b id="moveLabel"></b><button id="continueLog" class="primary">${t('branch')}</button><p class="muted">${t('practice')}</p>`;
    el('playhead').oninput = e => {
      frame = Number(e.target.value);
      drawFrame();
    };
    drawFrame();
  } else if (kind === 'help') {
    detail.innerHTML =
      (mode && hasVariant(L)
        ? `<h3>${t('chapter')}</h3><p class="tipLine">${t('challenge')} ${t('extra')}</p>`
        : '') +
      ['go', 'guide', 'tip']
        .map(
          (k, i) =>
            `<article><svg class="lesson" viewBox="-42 -42 84 84" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${lessons()[i]}</svg><p>${t(k)}</p></article>`,
        )
        .join('') +
      `<p class="muted">${t('rule')}</p>`;
  } else {
    detail.innerHTML = `<div class="reward">${rating(stars())}</div><div class="tally">${t('moves')} <b>${moves.length}</b> <i>★</i> ${L.par} · ${t('best')} <b>${records[index]?.best || moves.length}</b></div>${typeof payout === 'function' ? payout() : ''}<div class="muted">${t('rule')}</div><button id="review">▷ ${t('record')}</button><div class="tools"><button id="replay">${t('again')}</button><button id="advance" class="primary">${index + 1 < pack.length ? t('next') : t('map')} →</button></div>`;
  }
  if (note) detail.insertAdjacentHTML('beforeend', `<p class="muted">${note}</p>`);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  if (kind === 'map' && tab === mode && index > 11)
    detail.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest' });
}
function next() {
  index + 1 < pack.length ? go(index + 1, 'map') : openShelf();
}
el('close').onclick = () => dialog.close();
el('help').onclick = () => show('help');
el('route').onclick = () => openLog();
el('levels').onclick = () => openShelf();
el('packs').onclick = () => openShelf(mode === 2 ? 2 : 1);
el('undo').onclick = undo;
el('redo').onclick = redo;
el('reset').onclick = () => restartRun();
el('hint').onclick = hint;
el('detail').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab !== undefined) openShelf(Number(b.dataset.tab));
  else if (b.id === 'create') beginStudio();
  else if (b.id === 'advance') next();
  else if (b.id === 'review') openLog();
  else if (b.id === 'challengeFilter') {
    challengeOnly = !challengeOnly;
    show('map');
  } else if (b.dataset.plan) openLog(b.dataset.plan);
  else if (b.id === 'continueLog') continueLog();
  else if (b.id === 'previous') {
    frame--;
    drawFrame();
  } else if (b.id === 'forward') {
    frame++;
    drawFrame();
  } else if (b.id === 'replay') restartRun();
  else if (b.dataset.i !== undefined) {
    const v = Number(b.dataset.i);
    if (index === v && mode === tab) dialog.close();
    else enter(tab, v);
  }
};
el('actions').onclick = e => {
  const b = e.target.closest('button');
  if (b?.id === 'continue') next();
  else if (b?.dataset.a) trigger(b.dataset.a);
};
function trigger(k) {
  if (typeof handleTool === 'function' && handleTool(k)) return;
  act(k);
}
function preview(key) {
  board.querySelector('[data-trace]')?.remove();
  if (
    typeof forecast !== 'function' ||
    !valid[key] ||
    dialog.open ||
    (typeof skipForecast === 'function' && skipForecast(key))
  )
    return;
  const drawing = forecast(L, S, valid[key], key);
  if (drawing)
    board.insertAdjacentHTML('beforeend', group(0, 0, drawing, 1, 0, 'pointer-events="none" data-trace'));
}
for (const area of [board, el('actions')]) {
  for (const kind of ['pointerover', 'focusin', 'pointerdown'])
    area.addEventListener(kind, e => preview(e.target.closest('[data-a]')?.dataset.a));
  for (const kind of ['pointerout', 'focusout', 'pointercancel'])
    area.addEventListener(kind, () => preview(null));
}
function point(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(board.getScreenCTM().inverse());
}
board.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  drag = {
    origin: e.target.closest('[data-stack]')?.dataset.stack,
    p: point(e),
    a: e.target.closest('[data-a]')?.dataset.a,
    id: e.pointerId,
  };
  board.setPointerCapture(e.pointerId);
};
function endDrag() {
  board.querySelector('[data-ghost]')?.remove();
  drag = null;
}
board.onpointercancel = endDrag;
board.onpointermove = e => {
  if (!drag || drag.id !== e.pointerId) return;
  const b = point(e),
    dx = b.x - drag.p.x,
    dy = b.y - drag.p.y;
  if (typeof dragGhost === 'function' && Math.hypot(dx, dy) > 16) {
    board.querySelector('[data-ghost]')?.remove();
    board.insertAdjacentHTML('beforeend', dragGhost(b, drag));
  }
};
board.addEventListener('keydown', e => {
  if (!['Enter', ' '].includes(e.key)) return;
  if (e.target.dataset.stack !== undefined && typeof selectStack === 'function') {
    e.preventDefault();
    selectStack(Number(e.target.dataset.stack));
    return;
  }
  if (!e.target.dataset.a) return;
  e.preventDefault();
  const id = e.target.dataset.a;
  act(id);
  (board.querySelector('[data-a="' + id + '"]') || board.querySelector('[data-a]'))?.focus();
});
board.onpointerup = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const { p, a, origin } = drag,
    b = point(e),
    dx = b.x - p.x,
    dy = b.y - p.y;
  endDrag();
  if (Math.hypot(dx, dy) > 24) {
    const k =
      typeof gesture === 'function'
        ? gesture(dx, dy, p, origin, b)
        : Math.abs(dx) > Math.abs(dy)
          ? dx < 0
            ? 'left'
            : 'right'
          : dy < 0
            ? 'up'
            : 'down';
    if (k !== false) trigger(k);
    return;
  }
  if (a) trigger(a);
  else if (origin !== undefined && typeof selectStack === 'function') selectStack(Number(origin));
};
document.addEventListener('keydown', e => {
  if (dialog.open || e.altKey) return;
  if ((e.metaKey || e.ctrlKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    if (e.key.toLowerCase() === 'y' || e.shiftKey) redo();
    else undo();
    return;
  }
  if (e.ctrlKey || e.metaKey) return;
  const c = e.key.toLowerCase(),
    idx = ['arrowup', 'arrowright', 'arrowdown', 'arrowleft'].indexOf(c);
  if (idx >= 0) {
    e.preventDefault();
    const key = typeof keyDir === 'function' ? keyDir(idx) : dirs[idx];
    if (key) trigger(key);
  } else if (c === 'z' || c === 'backspace') {
    e.preventDefault();
    undo();
  } else if (c === 'y') redo();
  else if (c === 'h') hint();
  else if (c === 'r') restartRun();
  else if (c === '?') show('help');
  else if (c === 'm') openShelf();
  else if (/^[1-8]$/.test(c)) {
    const key = controls(L, S)[Number(c) - 1]?.a;
    if (key) trigger(key);
  }
});
window.addEventListener('boopland:languagechange', () => {
  draw();
  if (dialog.open) show(popup);
});
const start = window.BooplandFeed?.pick(levels.length);
const resumeMode =
  start === undefined && [1, 2].includes(saved.mode) && shelves[saved.mode].levels.length ? saved.mode : 0;
enter(resumeMode, start ?? shelves[resumeMode].index, true);
