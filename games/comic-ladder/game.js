'use strict';
const levels = [
  { at: 3, items: 'P', left: [], right: [['P', 1]], par: 3 },
  { left: [], right: [['L', 1]], items: 'L', at: 3, par: 3 },
  { left: [], right: [['L', 2]], items: 'L', at: 4, par: 2 },
  { left: [], right: [['P', 1]], items: 'P', at: 4, par: 3 },
  { left: [], right: [['P', 2]], items: 'P', at: 2, par: 4 },
  { left: [], right: [['P', 2]], items: 'P', at: 3, par: 3 },
  { left: [], right: [['P', 1]], items: 'P', at: 3, par: 3 },
  {
    left: [],
    right: [
      ['P', 1],
      ['P', 1],
    ],
    items: 'PP',
    at: 3,
    par: 6,
  },
  {
    left: [],
    right: [
      ['L', 2],
      ['L', 2],
    ],
    items: 'LL',
    at: 2,
    par: 6,
  },
  {
    left: [],
    right: [
      ['P', 2],
      ['L', 2],
    ],
    items: 'PL',
    at: 2,
    par: 6,
  },
  {
    left: [],
    right: [
      ['L', 2],
      ['P', 1],
    ],
    items: 'LP',
    at: 2,
    par: 7,
  },
  {
    left: [],
    right: [
      ['P', 2],
      ['L', 2],
    ],
    items: 'PL',
    at: 3,
    par: 5,
  },
  {
    left: [
      ['K', -1],
      ['L', -1],
    ],
    right: [['L', -1]],
    items: 'KLL',
    at: 3,
    par: 9,
  },
  {
    left: [['L', 3]],
    right: [
      ['K', -1],
      ['L', 3],
    ],
    items: 'LKL',
    at: 2,
    par: 11,
  },
  {
    left: [['K', 3]],
    right: [
      ['K', 2],
      ['L', 1],
    ],
    items: 'KKL',
    at: 2,
    par: 10,
  },
  { left: [['L', 3]], right: [['P', 2]], items: 'LP', at: 3, par: 8 },
  { left: [['K', 1]], right: [['K', 1]], items: 'KK', at: 4, par: 6 },
  { left: [['L', -1]], right: [['P', 3]], items: 'PL', at: 4, par: 7 },
  {
    left: [['K', 2]],
    right: [
      ['P', 2],
      ['P', 1],
    ],
    items: 'PKP',
    at: 2,
    par: 11,
  },
  {
    left: [['P', 2]],
    right: [
      ['L', 2],
      ['P', -1],
    ],
    items: 'PLP',
    at: 4,
    par: 11,
  },
  { left: [['K', 2]], right: [['K', -1]], items: 'KK', at: 2, par: 5 },
  { left: [['K', 3]], right: [['K', 1]], items: 'KK', at: 2, par: 6 },
  {
    left: [['P', 3]],
    right: [
      ['L', 1],
      ['L', -1],
    ],
    items: 'PLL',
    at: 3,
    par: 10,
  },
  { left: [['K', 2]], right: [['P', 3]], items: 'PK', at: 2, par: 9 },
  {
    left: [
      ['L', -1],
      ['B', 2],
    ],
    right: [
      ['L', 3],
      ['K', 2],
    ],
    items: 'LLBK',
    at: 2,
    par: 14,
  },
  {
    left: [
      ['K', 3],
      ['P', 1],
    ],
    right: [['B', -1]],
    items: 'BKP',
    at: 4,
    par: 11,
  },
  {
    left: [['L', -1]],
    right: [
      ['K', 3],
      ['B', 3],
    ],
    items: 'LKB',
    at: 2,
    par: 10,
  },
  {
    left: [
      ['P', -1],
      ['P', -1],
    ],
    right: [
      ['K', 2],
      ['K', -1],
    ],
    items: 'PKKP',
    at: 4,
    par: 12,
  },
  {
    left: [
      ['L', 2],
      ['P', 3],
    ],
    right: [['B', 3]],
    items: 'LBP',
    at: 3,
    par: 13,
  },
  {
    left: [
      ['B', 3],
      ['L', 3],
    ],
    right: [['B', 2]],
    items: 'BBL',
    at: 2,
    par: 11,
  },
  {
    left: [
      ['L', -1],
      ['L', 2],
    ],
    right: [
      ['K', -1],
      ['B', 1],
    ],
    items: 'LKBL',
    at: 3,
    par: 13,
  },
  {
    left: [
      ['K', 1],
      ['K', -1],
    ],
    right: [
      ['B', 3],
      ['P', 2],
    ],
    items: 'KBPK',
    at: 2,
    par: 13,
  },
  {
    left: [
      ['K', 3],
      ['L', -1],
    ],
    right: [['B', 1]],
    items: 'KBL',
    at: 2,
    par: 9,
  },
  {
    left: [
      ['B', -1],
      ['K', -1],
    ],
    right: [
      ['L', 2],
      ['K', 1],
    ],
    items: 'LBKK',
    at: 2,
    par: 13,
  },
  {
    left: [['B', 3]],
    right: [
      ['B', 2],
      ['K', -1],
    ],
    items: 'BBK',
    at: 4,
    par: 11,
  },
  {
    left: [
      ['B', -1],
      ['P', 2],
    ],
    right: [
      ['B', 3],
      ['K', 2],
    ],
    items: 'BBKP',
    at: 3,
    par: 13,
  },
  {
    left: [
      ['P', 3],
      ['B', 2],
      ['B', 2],
    ],
    right: [
      ['P', 1],
      ['P', 1],
    ],
    items: 'PPBPB',
    at: 3,
    par: 15,
  },
  {
    left: [
      ['L', 1],
      ['K', 3],
    ],
    right: [
      ['B', -1],
      ['K', 1],
    ],
    items: 'LBKK',
    at: 2,
    par: 12,
  },
  {
    left: [
      ['B', 2],
      ['L', 1],
    ],
    right: [
      ['P', -1],
      ['K', 1],
    ],
    items: 'PBLK',
    at: 4,
    par: 12,
  },
  {
    left: [
      ['L', 2],
      ['B', 1],
    ],
    right: [
      ['B', 1],
      ['L', 1],
      ['P', -1],
    ],
    items: 'BLBLP',
    at: 3,
    par: 16,
  },
  {
    left: [
      ['B', 3],
      ['P', 1],
    ],
    right: [
      ['K', 2],
      ['P', -1],
    ],
    items: 'BKPP',
    at: 3,
    par: 14,
  },
  {
    left: [
      ['B', 2],
      ['K', 3],
    ],
    right: [
      ['L', 2],
      ['B', 2],
    ],
    items: 'LBBK',
    at: 3,
    par: 12,
  },
  {
    left: [
      ['L', -1],
      ['K', 2],
    ],
    right: [
      ['K', 3],
      ['P', 1],
    ],
    items: 'LKKP',
    at: 2,
    par: 14,
  },
  {
    left: [
      ['L', 1],
      ['K', -1],
      ['K', 1],
    ],
    right: [
      ['B', 2],
      ['P', 1],
    ],
    items: 'LBPKK',
    at: 2,
    par: 15,
  },
  {
    left: [
      ['B', -1],
      ['P', 3],
    ],
    right: [
      ['B', -1],
      ['P', 3],
    ],
    items: 'BBPP',
    at: 2,
    par: 14,
  },
  {
    left: [
      ['B', 1],
      ['B', 3],
    ],
    right: [
      ['K', 2],
      ['K', -1],
      ['B', 2],
    ],
    items: 'KBKBB',
    at: 4,
    par: 15,
  },
  {
    left: [
      ['P', 2],
      ['L', 3],
    ],
    right: [
      ['L', -1],
      ['K', -1],
    ],
    items: 'LPKL',
    at: 3,
    par: 11,
  },
  {
    left: [
      ['L', 3],
      ['L', 2],
      ['P', 1],
    ],
    right: [
      ['P', 2],
      ['P', -1],
    ],
    items: 'LPLPP',
    at: 3,
    par: 17,
  },
];
const keyMap = ['left', 'more', 'right', 'less'];
const catalogId = 422;
const extraLevels = [
  {
    left: [
      ['L', 0],
      ['L', 2],
    ],
    right: [['P', 2]],
    items: 'P',
    itemsB: 'LL',
    at: 3,
    par: 9,
  },
  {
    left: [
      ['P', 2],
      ['L', 0],
    ],
    right: [['P', 2]],
    items: 'P',
    itemsB: 'PL',
    at: 4,
    par: 9,
  },
  {
    left: [
      ['P', 2],
      ['P', 0],
    ],
    right: [['L', 3]],
    items: 'P',
    itemsB: 'LP',
    at: 2,
    par: 11,
  },
  {
    left: [['L', 2]],
    right: [
      ['L', 3],
      ['P', 0],
    ],
    items: 'P',
    itemsB: 'LL',
    at: 2,
    par: 11,
  },
  {
    left: [['L', 0]],
    right: [
      ['P', 2],
      ['L', 1],
    ],
    items: 'P',
    itemsB: 'LL',
    at: 4,
    par: 8,
  },
  {
    left: [
      ['L', 3],
      ['P', 2],
    ],
    right: [['P', 3]],
    items: 'L',
    itemsB: 'PP',
    at: 2,
    par: 12,
  },
  {
    left: [
      ['L', 2],
      ['L', 2],
    ],
    right: [['P', 2]],
    items: 'L',
    itemsB: 'PL',
    at: 3,
    par: 11,
  },
  {
    left: [
      ['P', 2],
      ['L', 1],
    ],
    right: [['L', 2]],
    items: 'L',
    itemsB: 'PL',
    at: 2,
    par: 8,
  },
  {
    left: [
      ['P', 1],
      ['L', 0],
    ],
    right: [
      ['P', 2],
      ['P', 1],
    ],
    items: 'PP',
    itemsB: 'LP',
    at: 2,
    par: 12,
  },
  {
    left: [
      ['P', 0],
      ['L', 0],
    ],
    right: [
      ['L', 2],
      ['P', 2],
    ],
    items: 'LP',
    itemsB: 'PL',
    at: 2,
    par: 10,
  },
  {
    left: [
      ['P', 1],
      ['P', 1],
    ],
    right: [
      ['P', 2],
      ['L', 1],
    ],
    items: 'PP',
    itemsB: 'PL',
    at: 3,
    par: 12,
  },
  {
    left: [
      ['P', 2],
      ['L', 2],
    ],
    right: [['L', 2]],
    items: 'L',
    itemsB: 'PL',
    at: 3,
    par: 9,
  },
  {
    left: [
      ['B', 2],
      ['B', 1],
      ['P', 2],
    ],
    right: [
      ['P', 2],
      ['B', 3],
      ['P', 0],
    ],
    items: 'BPP',
    itemsB: 'PBB',
    at: 3,
    par: 20,
  },
  {
    left: [
      ['B', 0],
      ['P', 1],
      ['P', 2],
    ],
    right: [
      ['L', 2],
      ['B', 2],
      ['B', 2],
    ],
    items: 'LPB',
    itemsB: 'BBP',
    at: 4,
    par: 18,
  },
  {
    left: [
      ['B', 3],
      ['P', 3],
      ['L', 0],
    ],
    right: [
      ['B', 0],
      ['L', 1],
      ['L', 2],
    ],
    items: 'BBP',
    itemsB: 'LLL',
    at: 4,
    par: 23,
  },
  {
    left: [
      ['L', 2],
      ['B', 0],
      ['B', 3],
    ],
    right: [
      ['L', 1],
      ['P', 3],
      ['L', 2],
    ],
    items: 'LBL',
    itemsB: 'LBP',
    at: 4,
    par: 18,
  },
  {
    left: [
      ['P', 3],
      ['L', 1],
      ['L', 2],
    ],
    right: [
      ['L', 2],
      ['P', 2],
      ['B', 0],
    ],
    items: 'PLB',
    itemsB: 'LPL',
    at: 2,
    par: 21,
  },
  {
    left: [
      ['B', 1],
      ['L', 2],
    ],
    right: [
      ['P', 1],
      ['L', 2],
      ['P', 3],
    ],
    items: 'BL',
    itemsB: 'PLP',
    at: 4,
    par: 17,
  },
  {
    left: [
      ['B', 2],
      ['P', 2],
      ['L', 3],
    ],
    right: [
      ['P', 3],
      ['P', 2],
      ['P', 1],
    ],
    items: 'BPL',
    itemsB: 'PPP',
    at: 3,
    par: 23,
  },
  {
    left: [
      ['B', 1],
      ['B', 1],
      ['L', 2],
    ],
    right: [
      ['L', 3],
      ['L', 2],
      ['L', 0],
    ],
    items: 'BBL',
    itemsB: 'LLL',
    at: 3,
    par: 19,
  },
  {
    left: [
      ['L', 3],
      ['L', 0],
    ],
    right: [
      ['L', 2],
      ['L', 3],
      ['P', 2],
    ],
    items: 'LL',
    itemsB: 'LLP',
    at: 4,
    par: 19,
  },
  {
    left: [
      ['B', 2],
      ['B', 0],
      ['L', 1],
    ],
    right: [
      ['B', 2],
      ['L', 1],
      ['P', 2],
    ],
    items: 'BLP',
    itemsB: 'BBL',
    at: 2,
    par: 16,
  },
  {
    left: [
      ['L', 2],
      ['B', 0],
      ['B', 2],
    ],
    right: [
      ['B', 2],
      ['B', 3],
    ],
    items: 'BB',
    itemsB: 'LBB',
    at: 4,
    par: 15,
  },
  {
    left: [
      ['P', 2],
      ['P', 2],
      ['L', 0],
    ],
    right: [
      ['P', 3],
      ['L', 2],
      ['P', 2],
    ],
    items: 'PPL',
    itemsB: 'PPL',
    at: 2,
    par: 20,
  },
  {
    left: [
      ['K', 1],
      ['K', 2],
      ['L', 3],
      ['B', 0],
    ],
    right: [
      ['P', 0],
      ['P', 1],
      ['L', 0],
      ['B', 1],
    ],
    items: 'PKLL',
    itemsB: 'KPBB',
    at: 4,
    par: 25,
  },
  {
    left: [
      ['B', 2],
      ['B', 1],
      ['K', 0],
      ['P', 2],
    ],
    right: [
      ['K', 0],
      ['L', 2],
      ['K', 2],
      ['L', 0],
    ],
    items: 'KBKL',
    itemsB: 'BLKP',
    at: 4,
    par: 24,
  },
  {
    left: [
      ['P', 3],
      ['B', 1],
      ['B', 2],
    ],
    right: [
      ['L', 3],
      ['P', 2],
      ['B', 0],
      ['K', 3],
    ],
    items: 'PBB',
    itemsB: 'LPBK',
    at: 2,
    par: 27,
  },
  {
    left: [
      ['B', 2],
      ['B', 2],
      ['P', 2],
    ],
    right: [
      ['K', 0],
      ['P', 3],
      ['B', 3],
      ['P', 1],
    ],
    items: 'KBP',
    itemsB: 'BPBP',
    at: 4,
    par: 22,
  },
  {
    left: [
      ['L', 0],
      ['K', 3],
      ['B', 0],
    ],
    right: [
      ['L', 0],
      ['P', 0],
      ['B', 3],
      ['K', 1],
    ],
    items: 'LKP',
    itemsB: 'LBBK',
    at: 2,
    par: 27,
  },
  {
    left: [
      ['P', 2],
      ['P', 3],
      ['K', 2],
      ['B', 2],
    ],
    right: [
      ['K', 0],
      ['L', 0],
      ['B', 2],
      ['B', 2],
    ],
    items: 'KLPB',
    itemsB: 'PBKB',
    at: 4,
    par: 24,
  },
  {
    left: [
      ['P', 1],
      ['P', 2],
      ['L', 2],
      ['K', 3],
    ],
    right: [
      ['P', 1],
      ['K', 1],
      ['K', 3],
    ],
    items: 'PPK',
    itemsB: 'PKKL',
    at: 2,
    par: 29,
  },
  {
    left: [
      ['P', 2],
      ['B', 3],
      ['P', 2],
      ['P', 3],
    ],
    right: [
      ['K', 3],
      ['B', 3],
      ['P', 2],
      ['K', 2],
    ],
    items: 'BPKP',
    itemsB: 'KPBP',
    at: 2,
    par: 28,
  },
  {
    left: [
      ['B', 2],
      ['K', 1],
      ['L', 1],
    ],
    right: [
      ['K', 2],
      ['K', 1],
      ['L', 3],
      ['B', 3],
    ],
    items: 'KKL',
    itemsB: 'BKLB',
    at: 4,
    par: 25,
  },
  {
    left: [
      ['L', 3],
      ['B', 0],
      ['P', 3],
      ['K', 0],
    ],
    right: [
      ['P', 2],
      ['B', 1],
      ['K', 3],
      ['B', 0],
    ],
    items: 'PLPB',
    itemsB: 'BBKK',
    at: 4,
    par: 29,
  },
  {
    left: [
      ['L', 2],
      ['L', 2],
      ['P', 3],
    ],
    right: [
      ['B', 0],
      ['B', 2],
      ['B', 2],
      ['B', 0],
    ],
    items: 'BPB',
    itemsB: 'LLBB',
    at: 4,
    par: 23,
  },
  {
    left: [
      ['B', 1],
      ['B', 1],
      ['L', 2],
    ],
    right: [
      ['P', 0],
      ['P', 1],
      ['K', 3],
      ['P', 1],
    ],
    items: 'BPB',
    itemsB: 'PLKP',
    at: 3,
    par: 24,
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

// Every divider notch resizes the two frames inversely. The tray alone keeps a fixed scale.
const boot = l => ({ x: l.at, stack: l.items, other: l.itemsB || '', held: null, left: 0, right: 0 });
const supply = (l, f) => (f === 'right' && l.itemsB ? 'other' : 'stack');
const stamp = s => [s.x, s.stack, s.other, s.held?.kind, s.held?.length, s.left, s.right].join('/');
const done = (l, s) => !s.held && !s.stack && !s.other;
function need(l, s, f) {
  return l[f][s[f]];
}
const scaleOf = (s, f) => (f === 'left' ? s.x : 6 - s.x);
function options(l, s) {
  const a = {};
  if (s.x > 1) a.less = { ...s, x: s.x - 1 };
  if (s.x < 5) a.more = { ...s, x: s.x + 1 };
  for (let f of ['left', 'right']) {
    if (!s.held) {
      const from = supply(l, f);
      if (!s[from].length) continue;
      const kind = s[from][0];
      a[f] = { ...s, [from]: s[from].slice(1), held: { kind, length: scaleOf(s, f) } };
    } else {
      const hole = need(l, s, f);
      if (hole && hole[0] === s.held.kind && scaleOf(s, f) + hole[1] === s.held.length)
        a[f] = { ...s, [f]: s[f] + 1, held: null };
    }
  }
  return a;
}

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

function tool(k, x, y, len, ghost = false) {
  let r = '',
    stroke = ghost ? '#b58c59' : K,
    f = ghost ? '#fbf4dc' : wash('cheddar'),
    u = len / 2;
  if (k === 'P')
    r =
      rect(-u, -8, len - 15, 16, f, 3, stroke) +
      path(`M${u - 15} -8L${u} 0L${u - 15} 8Z`, W, stroke) +
      line(`M${-u + 3} -6v12`, ghost ? Line : P, 6) +
      line(`M${-u + 7} 0h${len - 24}`, ghost ? Line : '#da883d', 2);
  if (k === 'L')
    r =
      loop(2, i => rect(-u, i ? 8 : -13, len, 6, f, 2, stroke)) +
      loop(Math.max(2, Math.floor(len / 16)), i => line(`M${-u + 6 + i * 16} -8V8`, stroke, 3.3));
  if (k === 'K')
    r =
      rect(-u + 5, -4, len - 5, 8, f, 2, stroke) +
      dot(-u + 8, 0, 10, f, stroke) +
      dot(-u + 8, 0, 4, W, stroke) +
      rect(u - 8, 1, 6, 10, f, 1, stroke);
  if (k === 'B')
    r =
      path(`M${-u} -7H${u}l-7 16H${-u + 7}Z`, ghost ? W : wash('sea'), stroke) +
      line(`M${-u + 6} -2h${len - 12}`, I, 2.5);
  return group(x, y, r);
}
function paint(l, s) {
  const split = 60 + s.x * 50;
  let a = rect(12, 30, 396, 237, '#fcf1de', 4);
  for (const f of ['left', 'right']) {
    const side = f === 'left',
      cx = side ? (12 + split) / 2 : (split + 408) / 2,
      w = side ? split - 14 : 405 - split,
      hole = need(l, s, f),
      sc = scaleOf(s, f);
    const len = 20 + 21 * sc,
      queue = s[supply(l, f)],
      k = queue[0];
    const plus = hole ? hole[1] : 0,
      goal = sc + plus,
      match = hole && s.held?.kind === hole[0] && goal === s.held.length;
    let panel = rect(-w / 2, -111, w, 222, side ? '#faf0d7' : '#e4eddd', 3, '#9e7958', 1.6);
    if (!s.held && k) panel += tool(k, 0, -53, len) + label(0, -84, sc, 21, M);
    else panel += hole ? mouse(0, -60, 0.79, side ? 0 : 1, !side) : label(0, -60, '✓', 29, M);
    panel += line(`M${-w / 2 + 6} -17h${w - 12}`, '#ba9d7b', 1.2, 'stroke-dasharray="5 5"');
    if (hole) {
      const use = 20 + 21 * goal,
        z = Math.min(1, (w - 13) / use);
      let u = (use * z) / 2;
      if ('PLB'.includes(hole[0])) {
        panel += rect(-u, 18, u * 2, 62, wash('sea'), 1, '#7aaba9', 1.5);
        for (let y of [24, 70]) panel += line(`M${-u + 7} ${y}q4 -4 8 0t8 0t8 0`, I, 1.5);
        for (let j of [-1, 1]) {
          const dx = w / 2 - u - 3;
          panel += group(
            j * (u + dx / 2),
            48,
            rect(-dx / 2, -8, dx, 25, wash('bread'), 2, Line, 1.3) +
              rect(-dx / 2, -11, dx, 8, wash('mint'), 2, M, 1.1),
          );
        }
      }
      if (hole[0] === 'K')
        panel += rect(-w / 2 + 7, 20, w - 14, 57, wash('bread'), 9, Line) + dot(0, 63, 10, K);
      panel +=
        group(
          0,
          47,
          rect(
            -use / 2 - 3,
            -19,
            use + 6,
            38,
            match ? '#bee1ae' : W,
            5,
            match ? M : '#a07445',
            2.3,
            'stroke-dasharray="5 4"',
          ) + tool(hole[0], 0, 0, use, true),
          z,
        ) +
        label(0, 2, goal, 20, match ? M : K) +
        loop(l[f].length, i => dot((i - (l[f].length - 1) / 2) * 15, 94, 4.5, i < s[f] ? M : W, Line));
      if (match) panel += spark(u - 2, 17, 0.85);
    } else
      panel +=
        (l[f].length || s.held
          ? mouse(0, 44, 0.87, side ? 0 : 1, !side) + spark(32, 28, 0.67)
          : mouse(0, 48, 1.08, side ? 0 : 1, !side)) + (l[f].length ? label(0, 89, '✓', 23, M) : '');
    if (l.itemsB) {
      const upcoming = s.held ? queue : queue.slice(1);
      if (upcoming) {
        const dx = Math.min(42, (w - 4) / upcoming.length);
        a += loop(upcoming.length, k =>
          group(
            cx + dx * (k - (upcoming.length - 1) / 2),
            14,
            tool(upcoming[k], 0, 0, 53),
            Math.min(0.65, (dx - 1) / 55),
          ),
        );
      }
      const after = l[f].slice(s[f] + 1);
      if (after.length) {
        const dx = Math.min(38, (w - 6) / after.length);
        panel +=
          rect(-w / 2 + 2, 80, w - 4, 29, side ? '#faf0d7' : '#e4eddd', 1, N) +
          loop(after.length, k =>
            group(
              dx * (k - (after.length - 1) / 2),
              94,
              tool(after[k][0], 0, 0, 50, true),
              Math.min(0.6, (dx - 1) / 50),
            ),
          );
      }
    }
    a += button(f, cx, 148, w - 8, 220, panel);
  }
  a += group(
    split,
    147,
    line('M0 -118V119', K, 4) + rect(-19, -22, 38, 44, wash('apple'), 12) + line('M-5 -8v16m10 -16v16', W, 3),
    1,
    0,
    'data-split="1"',
  );
  a += loop(5, i =>
    group(
      110 + 50 * i,
      285,
      dot(0, 0, i + 1 === s.x ? 8 : 4, i + 1 === s.x ? A : Line) + rect(-22, -17, 44, 34, 'transparent', 3, N),
      1,
      0,
      `data-notch="${i + 1}"`,
    ),
  );
  a += rect(67, 307, 286, 65, W, 11, Line, 1.5, 'stroke-dasharray="6 5"');
  if (s.held) a += tool(s.held.kind, 210, 338, 20 + 21 * s.held.length) + label(315, 338, s.held.length, 25, M);
  else if (l.itemsB) {
    a += loop(2, i =>
      group(
        138 + 144 * i,
        338,
        rect(-62, -22, 124, 44, wash(i ? 'mint' : 'bread'), 7, Line) +
          arrow(-36, 0, i ? 0 : 180, M, 0.7) +
          label(16, 0, (i ? s.other : s.stack).length, 22, M),
      ),
    );
  } else if (k0(s))
    a += tool(k0(s), 210, 338, 56, true) + arrow(140, 338, 90, Line, 0.64) + arrow(280, 338, 90, Line, 0.64);
  return a;
}
function k0(s) {
  return s.stack[0];
}
function controls(l, s) {
  return [
    cmd('left', null, false, '◀ ' + t(s.held ? 'give' : 'take')),
    cmd('less', '−'),
    cmd('more', '+'),
    cmd('right', null, false, t(s.held ? 'give' : 'take') + ' ▶'),
  ];
}
function dragGhost(p, drag) {
  const held = S.held,
    kind = held?.kind || S[supply(L, drag.a)]?.[0],
    len = held?.length || (drag.a ? scaleOf(S, drag.a) : null);
  if (!len || !kind || (held && drag.p.y < 300) || (!held && !drag.a)) return '';
  return group(
    p.x,
    p.y - 15,
    tool(kind, 0, 0, len * 21 + 20) + label(0, -34, len, 21, M),
    1,
    -4,
    'pointer-events="none" opacity=".88" data-ghost',
  );
}
function shiftDivider(dx) {
  const amount = Math.min(5 - S.x, Math.max(1 - S.x, Math.round(dx / 50)));
  for (let i = 0; i < Math.abs(amount); i++) act(amount < 0 ? 'less' : 'more');
}
function gesture(dx, dy, p) {
  if (S.held && p.y > 298) return p.x + dx < 60 + S.x * 50 ? 'left' : 'right';
  if (Math.abs(dx) > Math.abs(dy) && p.y + dy < 300) return dx < 0 ? 'less' : 'more';
  return p.x < 60 + S.x * 50 ? 'left' : 'right';
}
function message(l, s) {
  return s.held ? 'fit' : l.itemsB ? 'challenge' : 'go';
}

function lessons() {
  return [
    line('M0 -38V38', K, 4) + rect(-18, -20, 36, 40, wash('apple'), 11) + line('M-5 -8v16m10 -16v16', I, 3),
    tool('P', 0, 0, 67),
    rect(-39, -26, 78, 52, W, 6, Line, 2, 'stroke-dasharray="5 4"') + tool('L', 0, 0, 65),
  ];
}

function forecast(l, s, next, k) {
  if (s.held || !next.held) return '';
  const v = next.held;
  return (
    rect(68, 308, 284, 63, W, 12, M, 2) +
    tool(v.kind, 210, 338, 20 + 21 * v.length) +
    label(315, 338, v.length, 23, M)
  );
}

const hasVariant = l => !!l.itemsB,
  isPair = a => a < 20;
function applyEdit(l, a, b) {
  const loc = i => (i < 10 ? ['items', i] : ['itemsB', i - 10]);
  if (a < 20 && b < 20) {
    const [sa, i] = loc(a),
      [sb, j] = loc(b);
    if (!l[sa]?.[i] || !l[sb]?.[j]) return false;
    const both = [...l[sa]],
      other = sa === sb ? both : [...l[sb]];
    [both[i], other[j]] = [other[j], both[i]];
    l[sa] = both.join('');
    l[sb] = other.join('');
    return true;
  }
  if (a < 20 || a !== b) return false;
  const [field, i] = a < 28 ? ['left', a - 20] : ['right', a - 28];
  if (!l[field]?.[i]) return false;
  const item = l[field][i];
  item[1] = ((item[1] + 2) % 5) - 1;
  return true;
}
function editorArt(l) {
  let v = '';
  for (let i = 0; i < (l.itemsB ? 2 : 1); i++) {
    const src = i ? l.itemsB : l.items;
    v += loop(src.length, j => {
      const d = Math.min(80, 390 / src.length);
      return editHit(
        i * 10 + j,
        210 + (j - (src.length - 1) / 2) * d,
        57 + 75 * i,
        d - 3,
        57,
        rect(-d / 2 + 2, -27, d - 4, 54, wash(i ? 'mint' : 'bread'), 9, Line) + tool(src[j], 0, 0, d * 0.76),
      );
    });
  }
  for (let i = 0; i < 2; i++) {
    const dst = i ? l.right : l.left;
    v += loop(dst.length, j => {
      const d = Math.min(89, 390 / dst.length),
        p = dst[j];
      return editHit(
        20 + i * 8 + j,
        210 + (j - (dst.length - 1) / 2) * d,
        230 + i * 85,
        d - 3,
        78,
        rect(-d / 2 + 3, -35, d - 6, 70, W, 9, i ? M : Line, 2, 'stroke-dasharray="3 3"') +
          tool(p[0], 0, -14, d * 0.7) +
          label(0, 19, (p[1] > 0 ? '+' : '') + p[1], 21, M),
      );
    });
  }
  return v + line('M18 180H402', Line, 1.6);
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
    return '<g pointer-events="none">' + paint(l, boot(l)) + '</g>';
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
  if (!l) {
    verified = null;
    studioNote = 'invalid';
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
  el('copy').disabled = !verified;
  el('caption').textContent = studioNote
    ? t(studioNote) + (verified && studioNote === 'solved' ? ' · ' + verified.par + ' ' + t('moves') : '')
    : chosen < 0
      ? t('recipe')
      : t('second');
  el('caption').className = verified ? 'good' : studioNote ? 'warn' : '';
}
function mountStudio(detail) {
  detail.innerHTML = `<p id="caption" role="status"></p><svg id="craft" viewBox="0 0 420 380" aria-label="${t('studio')}" stroke-linecap="round" stroke-linejoin="round"></svg>
 <div class="codeRow"><button id="retract" title="${t('undo')}" aria-label="${t('undo')}">↶</button><input id="code" aria-label="${t('code')}" maxlength="136" autocomplete="off" spellcheck="false"><button id="copy">${t('copy')}</button></div>
 <div class="tools"><button id="verify">${t('check')}</button><button id="make" class="primary">${t('play')}</button></div>
 <p class="muted">${t('share')}</p>`;
  el('code').oninput = () => {
    lastInput = el('code').value;
    verified = null;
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
function openShelf(which = mode) {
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
  const pages = all
    .map(
      (l, i) =>
        `<button data-i="${i}" aria-current="${mode === tab && index === i}">${i + 1}<small>${shelf.drafts[i] ? '↻ ' + shelf.drafts[i].moves.length : shelf.records[i] ? rating(shelf.records[i].stars) : '·'}</small></button>`,
    )
    .join('');
  const tally = `<div class="tally">✓ <b>${count} / ${all.length}</b><i>★</i> <b>${total} / ${all.length * 3}</b></div>`;
  detail.innerHTML = `<div id="tabs">${tabs}</div>${info}${tab === 2 ? `<button class="primary" id="create">✎ ${t('edit')}</button>` : ''}${all.length ? tally : ''}<div class="pages">${pages}</div>`;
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
const t = id => BooplandI18n.t(scope + '.' + id);
const saveKey = 'boopland:' + scope + ':1';
let saved = {},
  persist = true;
try {
  saved = JSON.parse((window.BooplandFeed?.storage ?? localStorage).getItem(saveKey)) || {};
} catch {
  persist = false;
}
const library = (Array.isArray(saved.library) ? saved.library : []).filter(r => r?.par && applyRecipe(r.code));
const shelves = [levels, extraLevels, library.map(r => ({ ...applyRecipe(r.code), par: r.par }))].map(
  (all, i) => {
    const prev = (i === 0 ? saved : i === 1 ? saved.extra : saved.custom) || {};
    return {
      levels: all,
      records: prev.records || {},
      drafts: prev.drafts || {},
      index: prev.index || 0,
      moves: prev.moves || [],
      used: !!prev.used,
    };
  },
);
let mode = 0,
  records,
  drafts,
  pack;
const shelfSave = ({ records, drafts, index, moves, used }) => ({ records, drafts, index, moves, used });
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
  if (moves.length && !done(L, S)) drafts[index] = { moves: moves.slice(), used };
  else delete drafts[index];
  Object.assign(shelves[mode], { index, moves, used });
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
  index = pack[i] ? i : 0;
  L = pack[index];
  S = boot(L);
  if (typeof clearSelection === 'function') clearSelection();
  historyStack = [];
  moves = [];
  redoMoves = [];
  used = false;
  cue = null;
  const draft = resume === true ? shelves[mode] : resume === 'map' ? drafts[index] : null;
  if (Array.isArray(draft?.moves)) {
    for (const k of draft.moves) {
      if (done(L, S)) break;
      const opts = options(L, S);
      if (!Object.hasOwn(opts, k)) break;
      historyStack.push(S);
      moves.push(k);
      S = opts[k];
    }
    used = !!draft.used;
  }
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
  if (!(k in valid)) {
    warn('blocked');
    return;
  }
  if (!reapply) redoMoves = [];
  if (typeof clearSelection === 'function') clearSelection();
  historyStack.push(S);
  S = valid[k];
  moves.push(k);
  cue = null;
  if (done(L, S)) {
    const old = records[index];
    records[index] = {
      stars: Math.max(old?.stars || 0, stars()),
      best: Math.min(old?.best || Infinity, moves.length),
      route: old?.route?.length <= moves.length ? old.route : moves.slice(),
    };
    delay = setTimeout(() => {
      if (!dialog.open) show('clear');
    }, 430);
  }
  draw(k);
  store();
}
function undo() {
  if (!historyStack.length) return;
  clearTimeout(delay);
  if (typeof clearSelection === 'function') clearSelection();
  S = historyStack.pop();
  redoMoves.push(moves.pop());
  cue = null;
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
  const answer = solve(L, S, 70000);
  if (answer) {
    cue = answer[0];
    used = true;
    store();
  } else cue = 'undo';
  draw();
  if (cue === 'undo') warn(answer === undefined ? 'limit' : 'stuck');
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
function draw(k) {
  valid = done(L, S) ? {} : options(L, S);
  el('page').textContent = (mode === 1 ? '◆ ' : mode === 2 ? '✎ ' : '') + (index + 1) + ' / ' + pack.length;
  el('packs').textContent = t(mode === 2 ? 'studio' : mode ? 'chapter' : 'advanced');
  el('packs').classList.toggle('active', mode !== 0);
  el('moves').textContent = moves.length;
  el('par').textContent = L.par;
  el('best').textContent = records[index]?.best || '–';
  el('route').disabled = !records[index]?.route;
  const rugs = {
    ...Object.fromEntries(
      Array.from(board.querySelectorAll('[data-flip]'), e => [e.dataset.flip, e.dataset.value]),
    ),
  };
  const old = Object.fromEntries(
    Array.from(board.querySelectorAll('[data-key],[data-turn]'), e => [
      e.dataset.key || e.dataset.turn,
      e.dataset,
    ]),
  );
  board.innerHTML = defs + paint(L, S);
  if (cue && typeof forecast === 'function') preview(cue);
  if (k && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const e of board.querySelectorAll('[data-flip]')) {
      if (e.dataset.value !== rugs[e.dataset.flip])
        e.animate([{ scale: '1 1' }, { scale: '.16 1' }, { scale: '1 1' }], {
          duration: 225,
          easing: 'ease-out',
        });
    }
    for (const e of board.querySelectorAll('[data-key],[data-turn]')) {
      const b = e.dataset,
        a = old[b.key || b.turn];
      if (!a) continue;
      if (b.turn !== undefined) {
        const delta = ((Number(a.angle) - b.angle + 540) % 360) - 180;
        e.firstElementChild.animate([{ rotate: delta + 'deg' }, { rotate: '0deg' }], {
          duration: 205,
          easing: 'ease-out',
        });
      } else if (/^m[01]$/.test(b.key) && Number(a.x) === 297 && k !== 'undo') {
        const dy = a.y - b.y;
        e.animate(
          [
            { translate: '0px ' + dy + 'px' },
            { translate: '60px ' + dy + 'px', offset: 0.29, opacity: 0.15 },
            { translate: 65 - b.x + 'px 0px', offset: 0.3, opacity: 0 },
            { translate: 129 - b.x + 'px 0px', offset: 0.55, opacity: 1 },
            { translate: '0 0' },
          ],
          { duration: 370, easing: 'ease-in-out' },
        );
      } else if (a.x !== b.x || a.y !== b.y) {
        const x = a.x - b.x,
          y = a.y - b.y;
        const rise = k === 'drop' || (/^g\d[lr]t$/.test(k) && x) ? Math.max(-56, 55 - Math.min(a.y, b.y)) : -6;
        e.animate(
          [
            { translate: x + 'px ' + y + 'px' },
            { translate: x * 0.44 + 'px ' + (y * 0.44 + rise) + 'px' },
            { translate: '0px 0px' },
          ],
          { duration: rise !== -6 ? 290 : 165, easing: 'ease-out' },
        );
      }
    }
  }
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
            mode && hasVariant(L) && moves.length === 0 && catalogId !== 424 && catalogId !== 423
              ? 'challenge'
              : message(L, S),
          );
  el('undo').disabled = historyStack.length === 0;
  el('redo').disabled = !redoMoves.length;
  el('undo').className = cue === 'undo' ? 'cue' : '';
  el('hint').disabled = finished;
  el('actions').innerHTML = finished
    ? `<button id="continue" class="lead">${index + 1 < pack.length ? t('next') : t('map')} →</button>`
    : controls(L, S)
        .map(
          ({ a, icon, lead, caption }) =>
            `<button data-a="${a}" class="${a === cue ? 'cue' : a in valid ? (lead ? 'lead' : '') : 'dim'} ${icon ? 'arrow' : ''}" aria-label="${t(a)}" title="${t(a)}" ${a in valid ? '' : 'disabled'}>${caption ?? (icon ? '' : t(a))}${icon || ''}</button>`,
        )
        .join('');
}
const rating = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function drawFrame() {
  const route = records[index].route;
  let tmp = boot(L);
  for (const key of route.slice(0, frame)) tmp = options(L, tmp)[key];
  const active = valid,
    mark = cue;
  try {
    valid = {};
    cue = null;
    el('mini').innerHTML = paint(L, tmp);
  } finally {
    valid = active;
    cue = mark;
  }
  el('playhead').value = frame;
  el('moveLabel').textContent = frame + ' / ' + route.length + (frame ? '   ·   ' + t(route[frame - 1]) : '');
  el('previous').disabled = frame <= 0;
  el('forward').disabled = frame >= route.length;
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
    detail.innerHTML = `<svg id="mini" aria-hidden="true" viewBox="0 0 420 380" stroke-linecap="round" stroke-linejoin="round"></svg>
  <div class="tally"><button id="previous" aria-label="${t('previous')}">←</button><input type="range" id="playhead" min="0" max="${records[index].route.length}" value="${frame}" aria-label="${t('position')}"><button id="forward" aria-label="${t('forward')}">→</button></div><b id="moveLabel"></b>`;
    el('playhead').oninput = e => {
      frame = Number(e.target.value);
      drawFrame();
    };
    drawFrame();
  } else if (kind === 'help') {
    detail.innerHTML =
      (mode && hasVariant(L)
        ? `<h3>${t('chapter')}</h3><p class="tipLine">${t(L.echo?.length === 2 ? 'echo2' : 'challenge')} ${t('extra')}</p>`
        : '') +
      ['go', 'guide', 'tip']
        .map(
          (k, i) =>
            `<article><svg class="lesson" viewBox="-42 -42 84 84" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${lessons()[i]}</svg><p>${t(k)}</p></article>`,
        )
        .join('') +
      `<p class="muted">${t('rule')}</p>`;
  } else {
    detail.innerHTML = `<div class="reward">${rating(stars())}</div><div class="tally">${t('moves')} <b>${moves.length}</b> <i>★</i> ${L.par} · ${t('best')} <b>${records[index]?.best || moves.length}</b></div><div class="muted">${t('rule')}</div><button id="review">▷ ${t('record')}</button><div class="tools"><button id="replay">${t('again')}</button><button id="advance" class="primary">${index + 1 < pack.length ? t('next') : t('map')} →</button></div>`;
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
el('route').onclick = () => {
  frame = 0;
  show('record');
};
el('levels').onclick = () => openShelf();
el('packs').onclick = () => openShelf(mode === 2 ? 2 : 1);
el('undo').onclick = undo;
el('redo').onclick = redo;
el('reset').onclick = () => go(index);
el('hint').onclick = hint;
el('detail').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab !== undefined) openShelf(Number(b.dataset.tab));
  else if (b.id === 'create') beginStudio();
  else if (b.id === 'advance') next();
  else if (b.id === 'review') {
    frame = 0;
    show('record');
  } else if (b.id === 'previous') {
    frame--;
    drawFrame();
  } else if (b.id === 'forward') {
    frame++;
    drawFrame();
  } else if (b.id === 'replay') go(index);
  else if (b.dataset.i !== undefined) {
    const v = Number(b.dataset.i);
    if (index === v && mode === tab) dialog.close();
    else enter(tab, v);
  }
};
el('actions').onclick = e => {
  const b = e.target.closest('button');
  if (b?.id === 'continue') next();
  else if (b?.dataset.a) act(b.dataset.a);
};
function preview(key) {
  board.querySelector('[data-trace]')?.remove();
  if (typeof forecast !== 'function' || !valid[key] || dialog.open) return;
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
    notch: Number(e.target.closest('[data-notch]')?.dataset.notch),
    p: point(e),
    a: e.target.closest('[data-a]')?.dataset.a,
    id: e.pointerId,
    split: !!e.target.closest('[data-split]'),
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
  if (drag.split && Math.abs(dx) >= 25 && typeof shiftDivider === 'function') {
    const prev = S.x;
    shiftDivider(dx);
    drag.p.x += 50 * (S.x - prev);
    return;
  }
  if (typeof dragGhost === 'function' && !drag.split && Math.hypot(dx, dy) > 16) {
    board.querySelector('[data-ghost]')?.remove();
    board.insertAdjacentHTML('beforeend', dragGhost(b, drag));
  }
};
board.addEventListener('keydown', e => {
  if (!['Enter', ' '].includes(e.key) || !e.target.dataset.a) return;
  e.preventDefault();
  const id = e.target.dataset.a;
  act(id);
  (board.querySelector('[data-a="' + id + '"]') || board.querySelector('[data-a]'))?.focus();
});
board.onpointerup = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const { p, a, split, notch, origin } = drag,
    b = point(e),
    dx = b.x - p.x,
    dy = b.y - p.y;
  endDrag();
  if (notch && typeof shiftDivider === 'function') return shiftDivider((notch - S.x) * 50);
  if (Math.hypot(dx, dy) > 24) {
    if (split && typeof shiftDivider === 'function') return shiftDivider(dx);
    const k =
      typeof gesture === 'function'
        ? gesture(dx, dy, p)
        : Math.abs(dx) > Math.abs(dy)
          ? dx < 0
            ? 'left'
            : 'right'
          : dy < 0
            ? 'up'
            : 'down';
    if (k in valid || !a) {
      act(k);
      return;
    }
  }
  if (a) act(a);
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
    const key = typeof keyMap !== 'undefined' ? keyMap[idx] : dirs[idx];
    if (key) act(key);
  } else if (c === 'z' || c === 'backspace') {
    e.preventDefault();
    undo();
  } else if (c === 'y') redo();
  else if (c === 'h') hint();
  else if (c === 'r') go(index);
  else if (c === '?') show('help');
  else if (c === 'm') openShelf();
  else if (/^[1-4]$/.test(c)) {
    const key = controls(L, S)[Number(c) - 1]?.a;
    if (key) act(key);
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
