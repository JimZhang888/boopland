'use strict';
const levels = [
  { heights: [3, 1], boats: [0, 1], docks: [2, 2], target: [0, 1], fuel: 0, par: 3 },
  { heights: [1, 3], boats: [1, 0], docks: [2, 3], target: [1, 0], fuel: 1, par: 3 },
  { heights: [2, 3], boats: [0, 1], docks: [4, 4], target: [0, 1], fuel: 2, swap: false, spare: 0, par: 5 },
  { heights: [1, 0], boats: [1, 0], docks: [1, 1], target: [1, 0], fuel: 2, swap: false, spare: 2, par: 3 },
  { heights: [1, 2], boats: [0, 1], docks: [4, 2], target: [0, 1], fuel: 2, swap: false, spare: 0, par: 5 },
  { heights: [0, 4], boats: [1, 0], docks: [1, 3], target: [1, 0], fuel: 2, swap: false, spare: 2, par: 3 },
  { heights: [1, 3], boats: [0, 1], docks: [3, 2], target: [0, 1], fuel: 2, swap: false, spare: 1, par: 4 },
  { heights: [1, 4], boats: [1, 0], docks: [4, 2], target: [1, 0], fuel: 2, swap: false, spare: 1, par: 5 },
  { heights: [4, 1], boats: [0, 1], docks: [4, 4], target: [0, 1], fuel: 2, swap: false, spare: 1, par: 5 },
  { heights: [1, 4], boats: [0, 1], docks: [1, 3], target: [0, 1], fuel: 2, swap: false, spare: 2, par: 3 },
  { heights: [0, 1], boats: [0, 1], docks: [2, 0], target: [0, 1], fuel: 2, swap: false, spare: 1, par: 4 },
  { heights: [0, 3], boats: [0, 1], docks: [2, 1], target: [0, 1], fuel: 2, swap: false, spare: 2, par: 4 },
  {
    heights: [0, 2, 2],
    boats: [0, 1],
    docks: [4, 3, 4],
    target: [1, 2],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 9,
  },
  {
    heights: [1, 1, 1],
    boats: [1, 0],
    docks: [1, 2, 2],
    target: [2, 1],
    fuel: 3,
    swap: false,
    spare: 2,
    par: 6,
  },
  {
    heights: [0, 3, 0],
    boats: [1, 2],
    docks: [3, 1, 3],
    target: [0, 1],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 8,
  },
  {
    heights: [4, 0, 2],
    boats: [2, 0],
    docks: [2, 3, 1],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 3,
    par: 6,
  },
  {
    heights: [2, 0, 0],
    boats: [2, 1],
    docks: [0, 1, 3],
    target: [2, 0],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 8,
  },
  {
    heights: [0, 2, 1],
    boats: [1, 2],
    docks: [3, 2, 4],
    target: [0, 1],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 8,
  },
  {
    heights: [4, 0, 3],
    boats: [1, 2],
    docks: [4, 1, 2],
    target: [0, 2],
    fuel: 3,
    swap: false,
    spare: 2,
    par: 7,
  },
  {
    heights: [2, 0, 2],
    boats: [2, 0],
    docks: [3, 4, 4],
    target: [2, 1],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 9,
  },
  {
    heights: [1, 0, 4],
    boats: [2, 0],
    docks: [1, 4, 4],
    target: [2, 1],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 7,
  },
  {
    heights: [3, 0, 1],
    boats: [2, 0],
    docks: [1, 4, 1],
    target: [2, 1],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 7,
  },
  {
    heights: [0, 0, 1],
    boats: [0, 2],
    docks: [3, 3, 1],
    target: [0, 1],
    fuel: 4,
    swap: false,
    spare: 1,
    eco: 10,
    par: 9,
  },
  {
    heights: [2, 4, 1],
    boats: [1, 0],
    docks: [3, 3, 2],
    target: [2, 0],
    fuel: 3,
    swap: false,
    spare: 3,
    par: 5,
  },
  {
    heights: [2, 1, 3],
    boats: [2, 0],
    docks: [4, 4, 4],
    target: [2, 1],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 7,
  },
  {
    heights: [0, 2, 0],
    boats: [2, 1],
    docks: [3, 0, 1],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 10,
  },
  {
    heights: [3, 0, 2],
    boats: [2, 1],
    docks: [4, 4, 1],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 12,
  },
  {
    heights: [0, 1, 3],
    boats: [0, 2],
    docks: [4, 3, 2],
    target: [0, 1],
    fuel: 4,
    swap: false,
    spare: 2,
    eco: 11,
    par: 9,
  },
  {
    heights: [1, 4, 0],
    boats: [0, 1],
    docks: [3, 2, 1],
    target: [1, 2],
    fuel: 3,
    swap: false,
    spare: 3,
    par: 8,
  },
  {
    heights: [4, 0, 1],
    boats: [0, 2],
    docks: [1, 1, 1],
    target: [0, 1],
    fuel: 3,
    swap: false,
    spare: 3,
    par: 7,
  },
  {
    heights: [0, 1, 2],
    boats: [0, 1],
    docks: [3, 3, 3],
    target: [0, 2],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 9,
  },
  {
    heights: [2, 2, 0],
    boats: [2, 1],
    docks: [4, 4, 2],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 10,
  },
  {
    heights: [1, 1, 0],
    boats: [0, 2],
    docks: [4, 2, 1],
    target: [0, 1],
    fuel: 4,
    swap: false,
    spare: 1,
    eco: 9,
    par: 8,
  },
  {
    heights: [0, 3, 0],
    boats: [0, 2],
    docks: [2, 3, 0],
    target: [0, 1],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 8,
  },
  {
    heights: [0, 1, 1],
    boats: [1, 0],
    docks: [3, 2, 3],
    target: [2, 0],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 10,
  },
  {
    heights: [1, 0, 4],
    boats: [0, 1],
    docks: [2, 3, 1],
    target: [1, 2],
    fuel: 3,
    swap: false,
    spare: 2,
    par: 9,
  },
  {
    heights: [0, 0, 2],
    boats: [2, 0],
    docks: [4, 2, 1],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 10,
  },
  {
    heights: [0, 4, 1],
    boats: [0, 2],
    docks: [4, 3, 3],
    target: [0, 1],
    fuel: 4,
    swap: false,
    spare: 2,
    eco: 10,
    par: 9,
  },
  {
    heights: [2, 3, 0],
    boats: [1, 0],
    docks: [1, 4, 4],
    target: [2, 0],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 8,
  },
  {
    heights: [1, 3, 1],
    boats: [1, 0],
    docks: [4, 2, 4],
    target: [2, 0],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 11,
  },
  {
    heights: [1, 0, 2],
    boats: [2, 1],
    docks: [4, 1, 2],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 8,
  },
  {
    heights: [1, 4, 1],
    boats: [1, 0],
    docks: [0, 3, 4],
    target: [2, 1],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 9,
  },
  {
    heights: [0, 3, 3],
    boats: [0, 2],
    docks: [4, 4, 0],
    target: [0, 1],
    fuel: 4,
    swap: false,
    spare: 2,
    eco: 9,
    par: 8,
  },
  {
    heights: [0, 4, 0],
    boats: [1, 0],
    docks: [4, 4, 1],
    target: [2, 0],
    fuel: 3,
    swap: false,
    spare: 1,
    par: 8,
  },
  {
    heights: [2, 2, 0],
    boats: [2, 0],
    docks: [4, 4, 3],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 9,
  },
  {
    heights: [3, 0, 0],
    boats: [2, 0],
    docks: [0, 4, 2],
    target: [2, 1],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 9,
  },
  {
    heights: [0, 1, 1],
    boats: [2, 1],
    docks: [0, 0, 2],
    target: [1, 0],
    fuel: 3,
    swap: false,
    spare: 3,
    par: 9,
  },
  {
    heights: [1, 2, 3],
    boats: [0, 1],
    docks: [4, 4, 4],
    target: [0, 2],
    fuel: 3,
    swap: false,
    spare: 0,
    par: 9,
  },
];
const catalogId = 445;
const extraLevels = [
  {
    heights: [0, 0, 4],
    boats: [0, 2],
    docks: [4, 2, 1],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 15,
  },
  {
    heights: [1, 3, 3],
    boats: [0, 2],
    docks: [4, 4, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 15,
  },
  {
    heights: [1, 1, 0],
    boats: [0, 2],
    docks: [0, 1, 0],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 3,
    par: 16,
  },
  {
    heights: [3, 2, 1],
    boats: [0, 2],
    docks: [3, 4, 3],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 15,
  },
  {
    heights: [2, 1, 2],
    boats: [0, 2],
    docks: [3, 3, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 13,
  },
  {
    heights: [0, 4, 2],
    boats: [0, 2],
    docks: [4, 3, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 18,
  },
  {
    heights: [4, 2, 0],
    boats: [0, 2],
    docks: [2, 3, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 15,
  },
  {
    heights: [1, 0, 4],
    boats: [0, 2],
    docks: [3, 3, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 14,
  },
  {
    heights: [2, 2, 0],
    boats: [0, 2],
    docks: [3, 1, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 18,
  },
  {
    heights: [0, 0, 0],
    boats: [0, 2],
    docks: [0, 1, 2],
    target: [2, 0],
    fuel: 4,
    swap: true,
    spare: 2,
    eco: 15,
    par: 14,
  },
  {
    heights: [0, 0, 2],
    boats: [0, 2],
    docks: [3, 0, 0],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 17,
  },
  {
    heights: [1, 1, 4],
    boats: [0, 2],
    docks: [4, 2, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 13,
  },
  {
    heights: [0, 4, 0],
    boats: [0, 2],
    docks: [4, 2, 3],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 18,
  },
  {
    heights: [2, 4, 2],
    boats: [0, 2],
    docks: [4, 2, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 2,
    par: 16,
  },
  {
    heights: [1, 1, 2],
    boats: [0, 2],
    docks: [3, 2, 4],
    target: [2, 0],
    fuel: 4,
    swap: true,
    spare: 1,
    eco: 19,
    par: 14,
  },
  {
    heights: [3, 2, 3],
    boats: [0, 2],
    docks: [2, 2, 3],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 3,
    par: 15,
  },
  {
    heights: [2, 1, 0],
    boats: [0, 2],
    docks: [2, 1, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 15,
  },
  {
    heights: [1, 2, 2],
    boats: [0, 2],
    docks: [4, 2, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 19,
  },
  {
    heights: [2, 2, 1],
    boats: [0, 2],
    docks: [4, 1, 1],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 18,
  },
  {
    heights: [0, 3, 1],
    boats: [0, 2],
    docks: [2, 1, 3],
    target: [2, 0],
    fuel: 4,
    swap: true,
    spare: 3,
    eco: 17,
    par: 14,
  },
  {
    heights: [0, 2, 1],
    boats: [0, 2],
    docks: [1, 1, 3],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 1,
    par: 11,
  },
  {
    heights: [2, 0, 4],
    boats: [0, 2],
    docks: [4, 4, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 20,
  },
  {
    heights: [1, 3, 0],
    boats: [0, 2],
    docks: [3, 3, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 21,
  },
  {
    heights: [3, 0, 2],
    boats: [0, 2],
    docks: [3, 1, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 2,
    par: 15,
  },
  {
    heights: [2, 3, 0],
    boats: [0, 2],
    docks: [4, 2, 2],
    target: [2, 0],
    fuel: 4,
    swap: true,
    spare: 2,
    eco: 17,
    par: 12,
  },
  {
    heights: [0, 1, 2],
    boats: [0, 2],
    docks: [2, 2, 4],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 18,
  },
  {
    heights: [2, 2, 0],
    boats: [0, 2],
    docks: [3, 1, 1],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 2,
    par: 14,
  },
  {
    heights: [4, 0, 0],
    boats: [0, 2],
    docks: [3, 3, 1],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 18,
  },
  {
    heights: [2, 0, 0],
    boats: [0, 2],
    docks: [3, 2, 1],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 14,
  },
  {
    heights: [3, 0, 2],
    boats: [0, 2],
    docks: [2, 2, 2],
    target: [2, 0],
    fuel: 4,
    swap: true,
    spare: 4,
    eco: 14,
    par: 10,
  },
  {
    heights: [1, 0, 2],
    boats: [0, 2],
    docks: [1, 1, 1],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 3,
    par: 9,
  },
  {
    heights: [1, 4, 1],
    boats: [0, 2],
    docks: [4, 4, 3],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 17,
  },
  {
    heights: [0, 1, 4],
    boats: [0, 2],
    docks: [1, 1, 3],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 2,
    par: 16,
  },
  {
    heights: [1, 2, 0],
    boats: [0, 2],
    docks: [3, 3, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 16,
  },
  {
    heights: [1, 4, 1],
    boats: [0, 2],
    docks: [2, 2, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 3,
    par: 10,
  },
  {
    heights: [0, 4, 3],
    boats: [0, 2],
    docks: [4, 4, 2],
    target: [2, 0],
    fuel: 3,
    swap: true,
    spare: 0,
    par: 16,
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

// A berth can hold either boat. A moored boat is off the channel,
// so another boat may pass below it even after the water level changes.
const boot = l => ({ h: l.heights.slice(), boats: l.boats.slice(), fuel: l.fuel });
const done = (l, s) => s.boats[0] === l.target[0] + 3 && s.boats[1] === l.target[1] + 3;
const stamp = s => s.h.join('') + '-' + s.boats.join('') + s.fuel;
function options(l, s) {
  const a = {};
  for (let i = 0; i < s.h.length; i++) {
    if (i + 1 < s.h.length && s.h[i] !== s.h[i + 1]) {
      const h = s.h.slice(),
        dir = Math.sign(h[i] - h[i + 1]);
      h[i] -= dir;
      h[i + 1] += dir;
      a['v' + i] = { ...s, h };
    }
    if (s.fuel > 0 && s.h[i] < 4) {
      const h = s.h.slice();
      h[i]++;
      a['f' + i] = { ...s, h, fuel: s.fuel - 1 };
    }
    if (l.docks[i] === s.h[i]) {
      let a1 = s.boats.indexOf(i),
        a2 = s.boats.indexOf(i + 3);
      if ((a1 === -1) !== (a2 === -1)) {
        const boats = s.boats.slice();
        boats[Math.max(a1, a2)] = a1 < 0 ? i : i + 3;
        a['d' + i] = { ...s, boats };
      }
    }
  }
  for (const [j, i] of s.boats.entries())
    if (i < 3)
      for (const dir of [-1, 1]) {
        const p = i + dir;
        if (p < 0 || p >= s.h.length || s.boats.includes(p) || s.h[p] !== s.h[i]) continue;
        const boats = s.boats.slice();
        boats[j] = p;
        a['b' + j + (dir < 0 ? 'l' : 'r')] = { ...s, boats };
      }
  return a;
}
const hasVariant = l => l.swap === true;
function thrift(l, s, limit) {
  for (let r = 0; r <= s.fuel; r++) {
    const path = solve(l, { ...s, fuel: r }, limit);
    if (path) return path;
  }
  return null;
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

function beaver(x, y, z = 1) {
  let f = wash('mouse');
  return group(
    x,
    y,
    ellipse(-4, 19, 24, 16, f) +
      dot(-19, -13, 8, f, K) +
      dot(19, -13, 8, f, K) +
      dot(-19, -13, 4, P) +
      dot(19, -13, 4, P) +
      path('M-25 5Q-22 -21 0 -21Q22 -21 25 5Q26 21 0 20Q-26 21 -25 5', f) +
      ellipse(0, 11, 16, 8, I, N) +
      face(0, 0, 1.24) +
      rect(-5, 10, 10, 12, W, 2) +
      line('M0 14v7M-29 8l9 2m-7 4l7 -1M22 10l9 -2m-8 6l7 1', K, 1.25) +
      ellipse(0, 6, 6, 4.3, '#55392c', N) +
      line('M-2 4h2', I, 1.2) +
      ellipse(-17, 23, 7, 5, f) +
      ellipse(17, 23, 7, 5, f) +
      line('M-18 23v4m36 -4v4', '#8c5d3b', 1.5),
    z,
  );
}
const color = j => (j === 0 ? '#bb5434' : j === 1 ? '#3c718a' : '#8d775c');
function craft(x, y, j, z = 1) {
  const c = color(j);
  let v =
    shadow(0, 4, 37) + line('M17 -4V-46', K, 2.4) + path('M18 -45L39 -38 18 -29Z', c) + beaver(-5, -26, 0.76);
  v +=
    path('M-36 -12Q-17 -8 36 -13L26 5Q7 12 -25 6Z', c) +
    line('M-29 -7Q-1 -4 30 -9', I, 2.2) +
    loop(3, i => dot(-14 + i * 14, 1, 2.5, I, K, 1));
  v += line('M-34 6q7 5 14 1t16 0t16 0t16 0t15 0', '#c6eeeb', 2);
  return group(x, y, v, z);
}
function valve(x, y, z = 1) {
  return group(
    x,
    y,
    dot(0, 0, 24, '#a2653f', K, 2) +
      dot(0, -1, 22, wash('apple'), K) +
      dot(0, -1, 15, I, K) +
      loop(6, i => group(0, 0, line('M0 -1V-16', '#ab572f', 4), 1, 60 * i)) +
      dot(0, -1, 6, wash('cheddar'), K),
    z,
  );
}
const droplet = (x, y, z = 1) =>
  group(
    x,
    y,
    path('M0 -24Q-31 15 -1 18Q28 15 0 -24', wash('sea'), '#47717e', 2) + line('M-9 0Q-14 8 -5 11', I, 2.3),
    z,
  );
const center = (l, i) => 210 + (i - (l.heights.length - 1) / 2) * 128;
const surface = n => 268 - 31 * n;
function pier(x, y, h, j, moored) {
  const c = color(j);
  return group(
    x,
    y,
    rect(-55, -31, 110, 62, '#fff6df', 12, c, 2.5) +
      line('M-41 20h79M-12 -18v32m16 -32v32m15 -32v32', '#e2c599', 1.3) +
      rect(-47, -20, 28, 40, c, 8, N) +
      label(-33, 0, h, 23, W) +
      (moored < 0
        ? line('M7 -15V9M-7 -2Q-7 15 8 16Q23 16 23 -2M1 -8H13M-7 -2L-11 1M23 -2L27 1', c, 2.7) +
          dot(7, -16, 4, N, c, 2)
        : craft(14, 10, moored, 0.72)) +
      (moored === j && j >= 0 ? badge(43, -20, '✓', M, 0.8) : ''),
    1,
  );
}
let saveWater = false;
const alternateTip = () => saveWater || tankOpen || hasDual(L);
const goalRoute = (l, s) => (saveWater ? thrift(l, s, 70000) : solve(l, s, 70000));
function paint(l, s) {
  const size = s.h.length,
    x = i => center(l, i);
  let v = loop(size, i => {
    const top = surface(s.h[i]),
      j = s.boats.indexOf(i),
      dock = s.boats.indexOf(i + 3);
    return (
      rect(x(i) - 59, 81, 118, 212, '#f3e8d2', 8, '#bb996c', 1.7) +
      rect(x(i) - 57, top, 114, 291 - top, wash('sea'), 5, '#6e999e', 1.4) +
      loop(5, k =>
        group(
          x(i),
          surface(k),
          line('M-56 0h112', k <= s.h[i] ? '#d8efde' : '#d4bf98', 1.2) + line('M-56 1h9m94 0h9', K, 2),
        ),
      ) +
      group(
        x(i),
        top,
        line('M-54 -2q7 -5 14 -1t17 1t17 0t17 0t17 0t17 0t11 1', '#487c8d', 2) +
          badge(-42, 6, s.h[i], '#446879', 0.95),
      ) +
      button(
        'd' + i,
        x(i),
        42,
        110,
        64,
        pier(0, 0, l.docks[i], l.target.indexOf(i), dock) +
          ('d' + i in valid ? badge(38, 20, dock === -1 ? '↑' : '↓', M) : ''),
      )
    );
  });
  for (let [j, p] of s.boats.entries()) {
    if (p < 3) {
      v += movable('raft' + j, x(p) + 5, surface(s.h[p]), craft(0, 0, j, 0.99));
      if (pilot === j && s === S) v += ring(x(p) + 2, surface(s.h[p]) - 16, 99, 67, color(j));
      if (valid['b' + j + 'l'] || valid['b' + j + 'r'])
        v += focusBox(j, x(p) + 2, surface(s.h[p]) - 18, 103, 72, '', t(j ? 'blue' : 'red'));
    }
  }
  for (let [a, q] of Object.entries(valid))
    if (a[0] === 'b') {
      const j = Number(a[1]),
        dest = q.boats[j],
        p = s.boats[j],
        d = dest > p ? 1 : 3;
      v += button(
        a,
        x(dest) + (d === 1 ? -29 : 29),
        surface(s.h[p]) - 29,
        58,
        68,
        dirMark(0, 0, d, color(j), pilot === j ? 1.96 : 1.64),
      );
    }
  v += loop(
    size,
    i =>
      button(
        'f' + i,
        x(i),
        328,
        63,
        63,
        fade(droplet(0, -1, 0.95) + label(15, 9, '+', 22, M), 'f' + i in valid ? 1 : 0.31),
      ) +
      (i > 0
        ? button(
            'v' + (i - 1),
            x(i) - 64,
            328,
            63,
            63,
            fade(valve(0, 0, 0.89), 'v' + (i - 1) in valid ? 1 : 0.33) +
              (s.h[i] !== s.h[i - 1] ? arrow(0, -27, s.h[i - 1] > s.h[i] ? 0 : 180, M, 0.61) : ''),
          )
        : ''),
  );
  return (
    v +
    droplet(158, 364, 0.63) +
    label(187, 363, '× ' + s.fuel, 19) +
    star(231, 363, 0.64) +
    label(258, 363, l === L ? reserveGoal : (l.spare ?? '–'), 19)
  );
}
function forecast(l, s, next, k) {
  const x = i => center(l, i);
  if (k[0] === 'd') return badge(x(+k[1]), 91, s.boats.includes(+k[1]) ? '↑' : '↓', M);
  if (k[0] === 'b') {
    const p = next.boats[+k[1]];
    return fade(craft(x(p), surface(s.h[p]), +k[1], 0.95), 0.68);
  }
  return loop(s.h.length, i =>
    s.h[i] === next.h[i]
      ? ''
      : group(x(i), surface(next.h[i]), dashed('M-56 0h112', A, 3) + badge(39, 0, next.h[i], A)),
  );
}
function flourish(l, b, s, k) {
  const i = +k[1];
  if (k[0] === 'd') return spray(center(l, i), 42, 1.3);
  if (k[0] === 'v')
    return loop(2, j =>
      rising(
        center(l, i + j),
        surface(s.h[i + j]) - 5,
        dot(32, -10, 4, I, B) + dot(21, -26, 3, I, B) + dot(17, -18, 2, I, B),
      ),
    );
  return '';
}
function actionName(k) {
  if (/^v\d$/.test(k)) return t('valve') + ' ' + (+k[1] + 1);
  if (/^f\d$/.test(k)) return t('fill') + ' ' + (+k[1] + 1);
  if (/^d\d$/.test(k)) return t('dock') + ' ' + (+k[1] + 1);
  if (/^b[01][lr]$/.test(k)) return t(k[1] === '0' ? 'red' : 'blue') + ' ' + t(k[2] === 'l' ? 'left' : 'right');
}
let tankOpen = false,
  reviewWater = false,
  reserveGoal = 0;
const hasDual = l => l.eco > l.par;
const remaining = (route, l = L) => (route ? l.fuel - route.filter(k => k[0] === 'f').length : null);
const hasWaterRecord = (record, l = L) =>
  record?.waterRoute || (record?.route && remaining(record.route, l) === record.reserve ? record.route : null);
function afterLoad() {
  tankOpen = false;
  reserveGoal = L.spare ?? remaining(thrift(L, boot(L), 70000)) ?? 0;
}
let pilot = -1;
function clearSelection() {
  tankOpen = false;
  pilot = -1;
}
function choiceState() {
  return { saveWater };
}
function restoreChoice(state) {
  if (state && typeof state.saveWater === 'boolean') saveWater = state.saveWater;
}
function sailKeys(valid, j) {
  return Object.keys(valid).filter(a => a.startsWith('b' + j));
}
function selectStack(j) {
  const available = sailKeys(valid, j);
  if (available.length === 1) {
    act(available[0]);
    return;
  }
  if (available.length > 1) {
    pilot = pilot === j ? -1 : j;
    cue = null;
    draw();
  }
}
function leadHint(k) {
  tankOpen = k[0] === 'f';
}
function gesture(dx, dy, p, origin) {
  if (origin === undefined || Math.abs(dx) <= Math.abs(dy)) return false;
  return 'b' + origin + (dx < 0 ? 'l' : 'r');
}
function keyDir(i) {
  if (i !== 1 && i !== 3) return;
  if (pilot >= 0) return 'b' + pilot + (i === 1 ? 'r' : 'l');
  return Object.keys(valid).find(k => k[0] === 'b' && k[2] === (i === 1 ? 'r' : 'l'));
}
function controls(l, s) {
  const icon = (art, num) =>
    `<svg viewBox="-22 -18 44 36" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${art}${num === undefined ? '' : label(12, 0, num, 20)}</svg>`;
  if (tankOpen)
    return [ui('close', '×'), ...s.h.map((h, i) => cmd('f' + i, '', false, icon(droplet(-9, 1, 0.62), i + 1)))];
  const buttons = [];
  if (s.fuel > 0 && s.h.some(h => h < 4))
    buttons.push(ui('fill', '', false, icon(droplet(-7, 1, 0.67) + label(12, 1, '+', 23, M))));
  for (let k of Object.keys(valid).sort()) {
    const n = Number(k[1]);
    if (k[0] === 'f') continue;
    if (k[0] === 'd')
      buttons.push(cmd(k, '', true, icon(dirMark(-9, 0, s.boats.includes(n) ? 0 : 2, M, 0.85), n + 1)));
    if (k[0] === 'b')
      buttons.push(
        cmd(
          k,
          '',
          false,
          icon(
            group(-7, 7, craft(0, 0, n, 0.37)) +
              arrow(k[2] === 'l' ? 10 : 13, 3, k[2] === 'l' ? 180 : 0, color(n), 0.64),
          ),
        ),
      );
    if (k[0] === 'v') buttons.push(cmd(k, '', false, icon(valve(-9, 0, 0.46), n + 1)));
  }
  return buttons;
}
function handleTool(k) {
  if (k === 'fill' || k === 'close') tankOpen = k === 'fill';
  else if (k === 'eco' || k === 'quick') {
    saveWater = k === 'eco';
    tankOpen = false;
    store();
  } else return false;
  cue = null;
  draw();
  return true;
}
function message(l, s) {
  if (tankOpen) return 'chooseFill';
  if (!Object.keys(valid).length) return 'stuck';
  if (pilot >= 0) return 'level';
  if (saveWater && s.fuel < reserveGoal) return 'over';
  if (saveWater) return 'saving';
  if (hasDual(l) && !moves.length) return 'faster';
  if (Object.keys(valid).some(a => a.startsWith('d'))) return 'berth';
  if (Object.keys(valid).some(a => a.startsWith('b'))) return 'level';
  return 'moveWater';
}
function makeRecord(old) {
  // Older saves kept the amount, but only one path. Never invent a missing route.
  const reserve = old?.reserve ?? remaining(old?.route) ?? -1;
  const fastest = old?.route,
    water = hasWaterRecord(old);
  const improveTime =
    !fastest ||
    fastest.length > moves.length ||
    (fastest.length === moves.length && S.fuel > remaining(fastest));
  const improveWater = S.fuel > reserve || (S.fuel === reserve && (!water || moves.length < water.length));
  return {
    ...old,
    stars: Math.max(old?.stars || 0, stars()),
    best: Math.min(old?.best || Infinity, moves.length),
    route: improveTime ? moves.slice() : fastest,
    reserve: Math.max(reserve, S.fuel),
    waterRoute: improveWater ? moves.slice() : water,
  };
}
function drawLanes() {
  const r = records[index];
  const lane = (k, a, b, on) =>
    `<button data-a="${k === 'savedWater' ? 'eco' : k}" aria-pressed="${on}">${t(k)} <b>${a ?? '–'} / ${b}${a === b ? ' ✓' : ''}</b></button>`;
  el('lanes').innerHTML =
    lane('quick', r?.best, L.par, !saveWater) + lane('savedWater', r?.reserve, reserveGoal, saveWater);
  el('route').title = t('summary');
  el('route').ariaLabel = t('summary');
  el('best').textContent = (saveWater ? r?.reserve : r?.best) ?? '–';
}
function payout() {
  const r = records[index];
  const card = (eco, route) => {
    const score = eco ? r.reserve : r.best,
      goal = eco ? reserveGoal : L.par;
    return `<section>${t(eco ? 'savedWater' : 'quick')}<strong>${score ?? '–'} / ${goal} ${score === goal ? '✓' : ''}</strong><p>${route ? (eco ? t('moves') + ' ' + route.length : t('savedWater') + ' ' + remaining(route)) : '–'}</p><button ${eco ? 'id="reviewEco"' : 'id="review"'} aria-label="${t('record')} · ${t(eco ? 'eco' : 'quick')}" ${route ? '' : 'disabled'}>▷</button> <button data-retry="${eco ? 'water' : 'steps'}">${t('attempt')}</button></section>`;
  };
  return `<p>${t('savedWater')} ${S.fuel}${hasDual(L) && r.best === L.par && r.reserve === reserveGoal ? ' · ◆ ' + t('splitGoal') + ' ✓' : ''}</p><div class="goals">${card(false, r.route)}${card(true, hasWaterRecord(r))}</div>`;
}
const recordPath = () => (reviewWater ? hasWaterRecord(records[index]) : records[index].route);
function openLog(water) {
  reviewWater = !!(water && hasWaterRecord(records[index]));
  frame = 0;
  show('record');
}
function switchRow() {
  const r = records[index];
  return `<div class="lanes"><button data-watch="steps" aria-pressed="${!reviewWater}">${t('quick')} ${r.best}</button><button data-watch="water" aria-pressed="${reviewWater}" ${hasWaterRecord(r) ? '' : 'disabled'}>${t('savedWater')} ${r.reserve ?? '–'}</button></div>`;
}
function trial(water, steps = []) {
  restartRun({ moves: steps, used: !!steps.length, tools: { saveWater: water } });
}
function continueLog() {
  const prefix = recordPath().slice(0, frame);
  if (prefix.length === recordPath().length) return;
  trial(reviewWater, prefix);
}

const lessons = () => [
  valve(0, 0, 1.22) + arrow(0, -37),
  craft(0, 8, 0, 0.97) + droplet(31, 25, 0.78),
  pier(0, 0, 2, 1, 1).replace('scale(1)', 'scale(.72)'),
];
const isPair = () => false;
function applyEdit(l, a, b) {
  if (a !== b || a >= l.heights.length * 2) return false;
  const data = a < l.heights.length ? l.heights : l.docks;
  const i = a % l.heights.length;
  data[i] = (data[i] + 1) % 5;
  delete l.spare;
  delete l.eco;
  return true;
}
const editorArt = l =>
  workshopImage(l) +
  loop(
    l.heights.length,
    i => editHit(i, center(l, i), 192, 114, 203) + editHit(i + l.heights.length, center(l, i), 42, 113, 62),
  );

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
let dualOnly = false;
function openShelf(which = mode) {
  dualOnly = false;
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
  const duals = all.filter(hasDual);
  const reached = (l, i) => shelf.records[i]?.best === l.par && shelf.records[i]?.reserve === l.spare;
  const won = all.filter((l, i) => hasDual(l) && reached(l, i)).length;
  const filter = duals.length
    ? `<button id="dualFilter" aria-pressed="${dualOnly}">◇ ${t('splitGoal')} · ${won} / ${duals.length}</button>`
    : '';
  const pages = all
    .map((l, i) =>
      dualOnly && !hasDual(l)
        ? ''
        : `<button ${hasDual(l) ? 'data-goals="' + (reached(l, i) ? 'both' : 'one') + '"' : ''} data-i="${i}" aria-current="${mode === tab && index === i}">${i + 1}<small>${shelf.drafts[i] ? '↻ ' + shelf.drafts[i].moves.length : shelf.records[i] ? rating(shelf.records[i].stars) : '·'}</small></button>`,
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
    saveWater,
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
    records[index] = makeRecord(old);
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
  drawLanes();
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
    title.textContent = t('summary');
    detail.innerHTML = `${switchRow()}<svg id="mini" aria-hidden="true" viewBox="0 0 420 380" stroke-linecap="round" stroke-linejoin="round"></svg>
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
      `<p class="tipLine">${t('choice')}</p><p class="muted">${t('rule')}</p>`;
  } else {
    detail.innerHTML = `<div class="reward">${rating(stars())}</div><div class="tally">${t('moves')} <b>${moves.length}</b> <i>★</i> ${L.par} · ${t('best')} <b>${records[index]?.best || moves.length}</b></div>${typeof payout === 'function' ? payout() : ''}<div class="muted">${t('rule')}</div><div class="tools"><button id="replay">${t('again')}</button><button id="advance" class="primary">${index + 1 < pack.length ? t('next') : t('map')} →</button></div>`;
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
el('route').onclick = () => openLog(saveWater);
el('lanes').onclick = e => {
  const b = e.target.closest('button');
  if (b) handleTool(b.dataset.a);
};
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
  else if (b.id === 'review' || b.id === 'reviewEco') openLog(b.id === 'reviewEco');
  else if (b.id === 'dualFilter') {
    dualOnly = !dualOnly;
    show('map');
  } else if (b.dataset.retry) trial(b.dataset.retry === 'water');
  else if (b.dataset.watch) openLog(b.dataset.watch === 'water');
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
saveWater = !!saved.saveWater;
enter(resumeMode, start ?? shelves[resumeMode].index, true);
