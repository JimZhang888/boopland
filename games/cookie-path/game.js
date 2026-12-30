'use strict';
const levels = [
  { w: 3, h: 2, digits: '111..M', start: 0, cup: 5, twist: [], par: 3 },
  { w: 4, h: 3, digits: '12111112112M', start: 0, cup: 11, twist: [], par: 11 },
  { w: 3, h: 3, start: 8, cup: 4, digits: '.21.M1.11', twist: [], par: 5 },
  { w: 3, h: 3, start: 7, cup: 1, digits: '2M1.1111.', twist: [], par: 6 },
  { w: 3, h: 3, start: 8, cup: 4, digits: '1122M11.1', twist: [], par: 7 },
  { w: 3, h: 3, start: 8, cup: 0, digits: 'M11111.21', twist: [], par: 7 },
  { w: 3, h: 3, start: 5, cup: 4, digits: '211.M1111', twist: [], par: 7 },
  { w: 3, h: 3, start: 8, cup: 3, digits: '112M1.111', twist: [], par: 7 },
  { w: 3, h: 3, start: 7, cup: 4, digits: '1..2M1211', twist: [], par: 6 },
  { w: 3, h: 3, start: 1, cup: 3, digits: '.11M.1.12', twist: [], par: 5 },
  { w: 3, h: 3, start: 8, cup: 1, digits: '.M.112.11', twist: [], par: 5 },
  { w: 3, h: 3, start: 1, cup: 4, digits: '21.2M11..', twist: [], par: 5 },
  { w: 4, h: 3, start: 3, cup: 9, digits: '1.1211122M.2', twist: [], par: 9 },
  { w: 4, h: 3, start: 9, cup: 1, digits: '2M1211122111', twist: [], par: 11 },
  { w: 4, h: 3, start: 1, cup: 10, digits: '111111122.M1', twist: [], par: 10 },
  { w: 4, h: 3, start: 11, cup: 10, digits: '2112211111M1', twist: [], par: 11 },
  { w: 4, h: 3, start: 4, cup: 5, digits: '.12.1M111211', twist: [], par: 9 },
  { w: 4, h: 3, start: 8, cup: 4, digits: '1111M1.1211.', twist: [], par: 9 },
  { w: 4, h: 3, start: 9, cup: 11, digits: '1111121111.M', twist: [], par: 10 },
  { w: 4, h: 3, start: 11, cup: 7, digits: '2111.1.M1112', twist: [], par: 9 },
  { w: 4, h: 3, start: 2, cup: 1, digits: '.M1.21111121', twist: [], par: 9 },
  { w: 4, h: 3, start: 7, cup: 4, digits: '1123M1111111', twist: [], par: 11 },
  { w: 4, h: 3, start: 8, cup: 6, digits: '121111M2221.', twist: [], par: 10 },
  { w: 4, h: 3, start: 3, cup: 8, digits: '.1.12111M111', twist: [], par: 9 },
  { w: 5, h: 4, start: 14, cup: 11, digits: '.1..1.11.12M1111..11', twist: [], par: 12 },
  { w: 5, h: 4, start: 1, cup: 11, digits: '11111.11.2.M111..11.', twist: [], par: 13 },
  { w: 5, h: 4, start: 5, cup: 18, digits: '22..11.1..13121411M2', twist: [], par: 14 },
  { w: 5, h: 4, start: 5, cup: 4, digits: '..11M2311211..11..11', twist: [], par: 13 },
  { w: 5, h: 4, start: 9, cup: 17, digits: '1112..11.2..211..M11', twist: [], par: 12 },
  { w: 5, h: 4, start: 10, cup: 14, digits: '2321121..121..M11.1.', twist: [], par: 13 },
  { w: 5, h: 4, start: 4, cup: 0, digits: 'M1.121.11111111.....', twist: [], par: 12 },
  { w: 5, h: 4, start: 9, cup: 12, digits: '..31.11111.1M131.211', twist: [], par: 14 },
  { w: 5, h: 4, start: 19, cup: 16, digits: '..1111..11.11.12M2.2', twist: [], par: 12 },
  { w: 5, h: 4, start: 2, cup: 7, digits: '.111..2M.1.1111121.2', twist: [], par: 13 },
  { w: 5, h: 4, start: 10, cup: 13, digits: '1.111...211..M111.21', twist: [], par: 12 },
  { w: 5, h: 4, start: 16, cup: 0, digits: 'M1.1111113.11.1.22.1', twist: [], par: 14 },
  { w: 5, h: 4, start: 16, cup: 11, digits: '31112111131M12..211.', twist: [], par: 16 },
  { w: 5, h: 4, start: 2, cup: 6, digits: '.11112M2.11111431211', twist: [], par: 17 },
  { w: 5, h: 4, start: 1, cup: 8, digits: '.11121..M21112.1.111', twist: [], par: 14 },
  { w: 5, h: 4, start: 10, cup: 4, digits: '1211M1.11111...21111', twist: [], par: 15 },
  { w: 5, h: 4, start: 18, cup: 4, digits: '.11.M111111.11..1121', twist: [], par: 14 },
  { w: 5, h: 4, start: 3, cup: 13, digits: '..11111111111M..1123', twist: [], par: 15 },
  { w: 5, h: 4, start: 17, cup: 15, digits: '111..22211.11..M2211', twist: [], par: 14 },
  { w: 5, h: 4, start: 10, cup: 1, digits: '.M1111.112111.2.1211', twist: [], par: 15 },
  { w: 5, h: 4, start: 16, cup: 14, digits: '112.111122111.M12213', twist: [], par: 17 },
  { w: 5, h: 4, start: 2, cup: 3, digits: '.12M211.1.11113111.1', twist: [], par: 15 },
  { w: 5, h: 4, start: 5, cup: 2, digits: '21M11122111.1.1111.2', twist: [], par: 16 },
  { w: 5, h: 4, start: 17, cup: 5, digits: '21212M11..11111.1111', twist: [], par: 16 },
];
const catalogId = 464;
const extraLevels = [
  { w: 4, h: 3, start: 8, cup: 11, digits: '121.1111112M', twist: [1, 7], par: 10 },
  { w: 4, h: 3, start: 7, cup: 5, digits: '211.2M111122', twist: [2, 0], par: 10 },
  { w: 4, h: 3, start: 2, cup: 9, digits: '111.3111.M11', twist: [7, 4], par: 9 },
  { w: 4, h: 3, start: 9, cup: 4, digits: '111.M11.2111', twist: [0, 2], par: 9 },
  { w: 4, h: 3, start: 1, cup: 2, digits: '.2M111.11111', twist: [3, 5], par: 9 },
  { w: 4, h: 3, start: 9, cup: 8, digits: '11111121M111', twist: [1, 11], par: 11 },
  { w: 4, h: 3, start: 11, cup: 2, digits: '12M2.1.11111', twist: [5, 8], par: 9 },
  { w: 4, h: 3, start: 11, cup: 6, digits: '11.211M1.111', twist: [10, 3], par: 9 },
  { w: 4, h: 3, start: 9, cup: 6, digits: '111212M11112', twist: [3, 0], par: 11 },
  { w: 4, h: 3, start: 7, cup: 5, digits: '111.1M212213', twist: [6, 11], par: 10 },
  { w: 4, h: 3, start: 3, cup: 5, digits: '21122M212111', twist: [11, 9], par: 11 },
  { w: 4, h: 3, start: 10, cup: 5, digits: '1..11M211112', twist: [9, 6], par: 9 },
  { w: 5, h: 4, start: 10, cup: 16, digits: '.122.111121.11.3M.21', twist: [15, 18, 2], par: 14 },
  { w: 5, h: 4, start: 16, cup: 8, digits: '112221..M.21..121.1.', twist: [10, 3, 11], par: 12 },
  { w: 5, h: 4, start: 4, cup: 10, digits: '1112211112M...13.1..', twist: [2, 9, 3], par: 13 },
  { w: 5, h: 4, start: 4, cup: 15, digits: '..212.1211111..M21.2', twist: [2, 3, 19], par: 13 },
  { w: 5, h: 4, start: 16, cup: 8, digits: '1..11111M.11.112111.', twist: [14, 7, 5], par: 14 },
  { w: 5, h: 4, start: 4, cup: 14, digits: '1..11121131..1M1...1', twist: [19, 0, 10], par: 12 },
  { w: 5, h: 4, start: 9, cup: 0, digits: 'M3111..111.11..31124', twist: [2, 1, 12], par: 14 },
  { w: 5, h: 4, start: 17, cup: 19, digits: '2122.11.1.11.1...11M', twist: [0, 6, 3], par: 12 },
  { w: 5, h: 4, start: 5, cup: 15, digits: '112111...1.1121M...1', twist: [19, 2, 9], par: 12 },
  { w: 5, h: 4, start: 17, cup: 11, digits: '..111.1111.M2.1..111', twist: [18, 7, 14], par: 12 },
  { w: 5, h: 4, start: 14, cup: 0, digits: 'M1..111111.2.121..12', twist: [19, 18, 5], par: 13 },
  { w: 5, h: 4, start: 18, cup: 19, digits: '11111112111....1.12M', twist: [8, 4, 1], par: 14 },
  { w: 5, h: 4, start: 19, cup: 15, digits: '111121121131131M2..1', twist: [16, 6, 4, 13], par: 17 },
  { w: 5, h: 4, start: 15, cup: 1, digits: '3M.11111122..111..11', twist: [13, 9, 19, 5], par: 14 },
  { w: 5, h: 4, start: 3, cup: 0, digits: 'M111121131.11..121.1', twist: [4, 1, 6, 15], par: 15 },
  { w: 5, h: 4, start: 16, cup: 0, digits: 'M121212112.1111.12..', twist: [14, 17, 3, 2], par: 15 },
  { w: 5, h: 4, start: 4, cup: 5, digits: '1.121M3111..111.1111', twist: [17, 7, 12, 14], par: 15 },
  { w: 5, h: 4, start: 3, cup: 4, digits: '..11M11.12.211112211', twist: [9, 11, 18, 8], par: 15 },
  { w: 5, h: 4, start: 0, cup: 7, digits: '1...221M.12121231124', twist: [14, 9, 17, 4], par: 15 },
  { w: 5, h: 4, start: 3, cup: 19, digits: '21.21111111111.1.11M', twist: [13, 5, 6, 17], par: 16 },
  { w: 5, h: 4, start: 15, cup: 4, digits: '121.M3111.1112121..1', twist: [19, 5, 10, 6], par: 15 },
  { w: 5, h: 4, start: 4, cup: 18, digits: '1.1121111111.11112M1', twist: [5, 14, 9, 15], par: 17 },
  { w: 5, h: 4, start: 19, cup: 17, digits: '11.1.111112111121M31', twist: [16, 1, 13, 11], par: 17 },
  { w: 5, h: 4, start: 2, cup: 1, digits: '1M1132211121131.11.2', twist: [12, 9, 8, 11], par: 17 },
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

const boot = l => ({ p: l.start, row: l.digits, last: -1 });
const stamp = s => s.row + '/' + s.p + '/' + s.last;
const done = (l, s) => s.p === l.cup && s.row.replaceAll('.', '') === 'M';
function options(l, s) {
  const a = {};
  if (s.p === l.cup || !s.row[s.p] || s.row[s.p] === '.') return a;
  dirs.forEach((k, i) => {
    if (l.twist.includes(s.p) && s.last >= 0 && s.last % 2 === i % 2) return;
    let count = Number(s.row[s.p]),
      q = s.p;
    while (count > 0) {
      q = step(l, q, i);
      if (q < 0) return;
      if (s.row[q] !== '.') count--;
    }
    a[k] = { p: q, row: s.row.slice(0, s.p) + '.' + s.row.slice(s.p + 1), last: l.twist.includes(q) ? i : -1 };
  });
  return a;
}
const hasVariant = l => l.twist.length > 0;
// In reverse, row is the set of biscuits still present at that point
// in a forward run. Recover one legal predecessor, testing the original
// jump rule and the turn required by the next square's icing.
function emptyPlate(l) {
  return { p: l.cup, row: l.digits.replace(/[0-9]/g, '.'), out: -1 };
}
function precursors(l, end) {
  const starts = [];
  if (end.p === l.start) return starts;
  for (let p = 0; p < end.row.length; p++) {
    if (end.row[p] !== '.' || l.digits[p] === '.') continue;
    const row = end.row.slice(0, p) + l.digits[p] + end.row.slice(p + 1);
    if (p === l.start && row !== l.digits) continue;
    const before = { p, row, last: -1 };
    for (const [d, after] of Object.entries(options(l, before))) {
      if (after.p !== end.p) continue;
      const out = dirs.indexOf(d);
      if (l.twist.includes(end.p) && end.out >= 0 && out % 2 === end.out % 2) continue;
      starts.push({ p, row, out });
    }
  }
  return starts;
}
function enumerate(l, s, limit = 10) {
  if (done(l, s)) return 1;
  let n = 0;
  for (const q of Object.values(options(l, s))) {
    n += enumerate(l, q, limit - n);
    if (n >= limit) break;
  }
  return n;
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

function biscuit(x, y, n, z = 1, twist = false) {
  let v = shadow(-1, 31, 37) + dot(0, 2, 34, '#bd7940', K) + dot(0, -2, 34, wash('bread'), K);
  v += loop(12, i =>
    group(
      0,
      -2,
      dot(0, -27, i % 2 ? 2 : 3.5, i % 2 ? '#be8852' : '#8b5532') + line('M-5 -30l-4 2', '#fbe7af', 1.3),
      1,
      i * 30,
    ),
  );
  v += dot(0, -2, 21, twist ? wash('blush') : '#ffe7b2', twist ? '#b45e49' : '#d0954f', 1.5);
  if (n) v += label(0, -2, n, 31, twist ? '#8b3930' : K);
  if (twist) v += group(21, -22, dot(0, 0, 11, A, I, 1.5) + line('M-5 5V-4H5M2 -7L6 -4 2 -1', I, 2.2));
  return group(x, y, v, z);
}
function milk(x, y, z = 1) {
  let v =
    shadow(0, 30) +
    ellipse(24, 0, 11, 14, wash('sea')) +
    ellipse(25, 0, 5, 7, I) +
    path('M-30 -16L-24 20Q-15 32 19 23L26 -16Z', wash('sea')) +
    ellipse(-2, -16, 28, 11, W) +
    ellipse(-2, -16, 23, 7, I, '#afb9a7', 1.2) +
    face(-3, 8, 1.12);
  v += line('M-18 -20l10 2M8 -13h4M-22 -5l3 16', W, 2);
  return group(x, y, v, z);
}
const crumbs = (x, y, z = 1) =>
  group(
    x,
    y,
    dot(-18, -7, 3, '#d6a45d') +
      dot(1, 16, 4, '#d3a36b') +
      dot(6, 12, 2, '#c69359') +
      dot(15, -9, 2.5, '#ad7747'),
    z,
  );
const fit = l => boardFit(l, 395, 338, 191, 112);
let aids = true,
  seenPaths = false;
function choiceState() {
  return { aids, seenPaths };
}
function restoreChoice(state) {
  if (typeof state?.aids === 'boolean') aids = state.aids;
  seenPaths = state?.seenPaths ?? moves.length > 0;
}
function skipForecast(k) {
  return !aids && cue !== k;
}
function beforeStep() {
  if (aids) seenPaths = true;
}
function award(old) {
  const earns = !seenPaths && !used && !aids;
  return { blindRoute: earns ? moves.slice() : old?.blindRoute };
}
function goalBadge(shelf) {
  if (!shelf.levels.length) return null;
  const applies = () => true,
    reached = r => !!r?.blindRoute;
  return {
    title: t('blind'),
    applies,
    reached,
    total: shelf.levels.length,
    won: shelf.levels.filter((l, i) => reached(shelf.records[i])).length,
  };
}
const routeTabs = () => [
  ['route', t('record')],
  ['blindRoute', t('blind')],
];
const payout = () =>
  records[index].blindRoute ? '<button data-plan="blindRoute">▷ ' + t('blind') + ' ✓</button>' : '';
function editorResult(l) {
  return t('paths') + ' ' + (enumerate(l, boot(l), 2) > 1 ? '2+' : '1');
}
function paint(l, s) {
  const { each, pt, u, z } = fit(l);
  const w = u * l.w,
    h = u * l.h;
  let v =
    rect(210 - w / 2 - 6, 192 - h / 2 - 6, w + 12, h + 12, '#c9dcd7', 32, '#709089', 2.2) +
    rect(210 - w / 2 - 1, 189 - h / 2 - 2, w + 2, h + 3, '#fff5df', 27, '#88a99f', 1.25);
  v += each(p =>
    s.row[p] === '.'
      ? l.digits[p] !== '.'
        ? crumbs(0, 0, 0.86)
        : ''
      : p === l.cup
        ? milk(0, 0)
        : biscuit(0, 0, s.row[p], 1, l.twist.includes(p)),
  );
  const [x, y] = pt(s.p);
  if (aids)
    for (let [k, next] of Object.entries(valid)) {
      const [a, b] = pt(next.p),
        i = dirs.indexOf(k);
      v += group(
        x,
        y,
        dashed(`M25 -20H${Math.hypot(a - x, b - y) - 32 * z}`, I, 5) +
          dashed(`M25 -20H${Math.hypot(a - x, b - y) - 32 * z}`, M, 2.35),
        1,
        (i - 1) * 90,
      );
      v += button(
        k,
        a,
        b,
        u * 0.95,
        u * 0.95,
        group(0, 0, group(-24, -20, dirMark(0, 0, 1, M, 0.87)), z, (i - 1) * 90),
      );
    }
  v += movable('mouse', x, y, dot(0, 0, u * 0.47, N, M, 3) + mouse(16 * z, -25 * z, 0.59 * z, 0, true));
  if (!aids)
    for (let d of dirs) {
      const i = dirs.indexOf(d);
      for (let p = step(l, s.p, i); p >= 0; p = step(l, p, i)) {
        if (s.row[p] === '.') continue;
        v += focusBox(p, ...pt(p), u * 0.91, u * 0.91, '', t('piece') + ' ' + (p + 1));
      }
    }
  return v;
}
function motion(e, before, k, x, y) {
  if (e.dataset.key !== 'mouse') return;
  e.animate(
    [
      { translate: x + 'px ' + y + 'px' },
      { translate: x * 0.55 + 'px ' + (y * 0.55 - 32) + 'px', scale: 1.06 },
      { translate: '0 0' },
    ],
    { duration: 284, easing: 'ease-out' },
  );
  return true;
}
function forecast(l, s, next, k) {
  const { pt, u, z } = fit(l);
  let p = s.p,
    v = '',
    n = 0;
  while (p !== next.p) {
    p = step(l, p, dirs.indexOf(k));
    if (p < 0) return '';
    if (s.row[p] !== '.') {
      const [x, y] = pt(p);
      v += badge(x - 21 * z, y + 19 * z, ++n, A, 0.85 * z);
    }
  }
  return v + ring(...pt(p), u * 0.97, u * 0.97, A);
}
const flourish = (l, b, s, k) => rising(...fit(l).pt(b.p), crumbs(0, 0, 1.6));
// Practice lives outside the normal move tape and never awards records.
let backwards = null;
function resetPlate() {
  backwards = { path: [emptyPlate(L)], future: [] };
  draw();
}
function rebuild(p) {
  const next = precursors(L, backwards.path.at(-1)).find(s => s.p === p);
  if (!next) return warn('blocked');
  backwards.path.push(next);
  backwards.future.length = 0;
  draw();
}
function drawPlate() {
  const {path, future} = backwards, end = path.at(-1);
  const {pt, each, u, z} = fit(L);
  const choices = precursors(L, end);
  valid = {};
  const closed = end.p === L.start && end.row === L.digits;
  let art = each(p => {
    if (L.digits[p] === '.') return '';
    const piece = p === L.cup ? milk(0,0) : biscuit(0,0,L.digits[p],1,L.twist.includes(p));
    const pick = choices.some(c => c.p === p);
    return (end.row[p] !== '.' ? piece : fade(piece, pick ? 0.78 : 0.31)) +
      (p === L.start ? flag(21,-4,0.47) : '') +
      (pick ? ring(0,0,77,77,M) : '');
  });
  for (let i = 1; i < path.length; i++) {
    const [x,y] = pt(path[i].p), [X,Y] = pt(path[i-1].p);
    const angle = (path[i].out - 1) * 90;
    art += group((x+X)/2, (y+Y)/2, dirMark(0,0,1,M,0.85), z, angle);
  }
  for (const c of choices) {
    art += focusBox(c.p,...pt(c.p),u*0.95,u*0.95,'',t('piece')+' '+(c.p+1));
  }
  art += dot(...pt(end.p),u*0.49,N,A,3);
  board.innerHTML = defs + art;
  el('moves').textContent = path.length-1;
  el('message').className = '';
  el('message').textContent = t(closed ? 'clear' : choices.length ? 'restoreTrail' : 'stuck');
  el('undo').disabled = path.length <= 1;
  el('undo').querySelector('em').textContent = el('undo').title = t('undo');
  el('undo').className = '';
  el('redo').disabled = !future.length;
  el('route').disabled = el('hint').disabled = true;
  el('actions').innerHTML = '<button data-a="reverse" class="lead">↩ ' + t('close') + '</button>';
}
function selectStack(p) {
  if (backwards) return rebuild(p);
  const entry = Object.entries(valid).find(([k, s]) => s.p === p);
  if (entry) act(entry[0]);
  else warn('blocked');
}
const controls = () => [ui('lines', '', aids), ...(aids ? [ui('reverse')] : [])];
function handleTool(k) {
  if (k === 'reverse' && aids && !done(L,S)) {
    if (backwards) {
      backwards = null;
      draw();
    } else resetPlate();
    return true;
  }
  if (backwards) {
    const candidates = precursors(L, backwards.path.at(-1)).filter(c => (c.out + 2) % 4 === dirs.indexOf(k));
    if (candidates.length === 1) rebuild(candidates[0].p);
    else warn('restoreTrail');
    return true;
  }
  if (k !== 'lines') return false;
  aids = !aids;
  if (aids && moves.length) seenPaths = true;
  cue = null;
  draw();
  store();
  return true;
}
const message = (l, s) =>
  s.p === l.cup
    ? 'early'
    : !Object.keys(valid).length
      ? 'stuck'
      : s.last >= 0
        ? 'challenge'
        : s.row.replaceAll('.', '').length === 2
          ? 'finish'
          : !aids
            ? 'blindTip'
            : 'count';
const lessons = () => [
  biscuit(0, 0, 3, 1),
  biscuit(-25, 0, 2, 0.49) + crumbs(0, 0, 0.57) + biscuit(25, 0, 1, 0.51),
  milk(0, 0, 1),
];
const isPair = () => false;
function jumpNum(l, a) {
  const route = l.path || [l.start],
    p = route.at(-1);
  if (p === l.cup || a < 0 || a >= l.w * l.h || route.includes(a) || l.digits[a] === '.') return 0;
  if (a === l.cup && route.length !== l.digits.replaceAll('.', '').length - 1) return 0;
  const column = a % l.w === p % l.w;
  if (!column && Math.floor(a / l.w) !== Math.floor(p / l.w)) return 0;
  if (l.twist.includes(p) && route.length >= 2 && (route.at(-2) % l.w === p % l.w) === column) return 0;
  const d = Math.sign(a - p) * (column ? l.w : 1);
  let n = 0;
  for (let i = p + d; i !== a + d; i += d) if (!route.includes(i) && l.digits[i] !== '.') n++;
  return n;
}
function applyEdit(l, a, b) {
  if (a !== b) return false;
  const n = jumpNum(l, a);
  if (!n) return false;
  if (!l.path) l.path = [l.start];
  const p = l.path.at(-1);
  l.digits = l.digits.slice(0, p) + n + l.digits.slice(p + 1);
  l.path.push(a);
  return true;
}
function editorArt(l) {
  const { pt, each, u, z } = fit(l),
    route = l.path || [l.start],
    current = route.at(-1);
  let v = each(p =>
    l.digits[p] === '.'
      ? ''
      : p === l.cup
        ? milk(0, 0)
        : biscuit(0, 0, route.includes(p) && p !== current ? l.digits[p] : '?', 0.91, l.twist.includes(p)),
  );
  v += loop(route.length - 1, i =>
    dashed('M' + pt(route[i]).join(' ') + ' L' + pt(route[i + 1]).join(' '), M, 2.1),
  );
  v +=
    ring(...pt(current), u * 0.91, u * 0.91, A) +
    mouse(pt(current)[0] + 14 * z, pt(current)[1] - 21 * z, z * 0.61, 0, true);
  for (let p = 0; p < l.digits.length; p++) {
    const n = jumpNum(l, p);
    if (n) v += editHit(p, ...pt(p), u - 2, u - 2, badge(23 * z, 20 * z, n, M, 0.86 * z));
  }
  return v;
}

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
  const rated = [1, 2, 3].includes(row.stars);
  if (row.route) {
    if (!rated) row.stars = 1;
    row.best = row.route.length;
  } else if (!rated || !Number.isSafeInteger(row.best) || row.best < 1) return null;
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
    moves: state.moves,
    redo: state.redo,
    used: state.used,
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
  if (field === 'route' && !records[index]?.route) {
    field = routeTabs().find(([name]) => records[index]?.[name])?.[0];
  }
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
  const hot = id === workshop?.selected;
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
function newRecipe(set = mode, number = index) {
  if (set === 2) return library[number].code;
  return catalogId + '-' + (set ? 'A' : 'C') + tileCode(number + 1).padStart(2, '0') + '-';
}
let tab = 0, workshop;
function beginStudio() {
  workshop = window.BooplandPuzzleWorkshop({
    initial: newRecipe(),
    templates: [levels, extraLevels].map((list, set) => list.map((_, i) => newRecipe(set, i))),
    t: (key, values) => BooplandI18n.t(scope + '.' + key, values),
    applyRecipe, editorArt, tileCode, isPair,
    solvePath: l => solve(l, boot(l), 70000),
    describe: typeof editorResult === 'function' ? editorResult : null,
    play({ code, par }) {
      let v = library.findIndex(entry => entry.code === code);
      if (v === -1) {
        v = library.length;
        library.push({ code, par });
        shelves[2].levels.push({ ...applyRecipe(code), par });
      }
      enter(2, v);
    },
  });
  show('studio');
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
        : `<button ${target && target.applies(l) ? 'data-goal="' + (target.reached(shelf.records[i]) ? 'earned' : 'open') + '"' : ''} data-i="${i}" aria-current="${mode === tab && index === i}">${i + 1}<small>${shelf.drafts[i] ? (shelf.drafts[i].used && !shelf.drafts[i].moves.length ? '✧' : '↻ ' + shelf.drafts[i].moves.length) : shelf.records[i] ? rating(shelf.records[i].stars) : '·'}</small></button>`,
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
function restoreShelves(saved) {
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
  for (const page of shelves) window.BooplandPuzzleSaves.resumePage(page, readTape, done);
  return { library, shelves };
}
const storage = window.BooplandPuzzleSaves.shelves(restoreShelves, shelfSave);
const saveKey = 'boopland:' + scope + ':1';
let saved = {},
  persist = true;
try {
  saved = JSON.parse(storage.getItem(saveKey)) || {};
} catch {
  persist = false;
}
const { library, shelves } = restoreShelves(saved);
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
    storage.setItem(saveKey, JSON.stringify(data));
    persist = true;
  } catch {
    persist = false;
  }
}
function go(i, resume = false) {
  backwards = null;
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
      route: window.BooplandPuzzleSaves.bestRoute(old, moves),
    };
    delay = setTimeout(() => {
      if (!dialog.open) show('clear');
    }, 430);
  }
  draw(k, oldState);
  store();
}
function undo() {
  if (backwards) {
    if (backwards.path.length > 1) backwards.future.push(backwards.path.pop());
    return draw();
  }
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
  if (backwards) {
    if (backwards.future.length) backwards.path.push(backwards.future.pop());
    return draw();
  }
  if (redoMoves.length && !dialog.open) act(redoMoves.pop(), true);
}
function hint() {
  if (backwards) return;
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
  el('packs').textContent = t(mode === 2 ? 'studio' : mode ? 'chapter' : 'advanced');
  el('packs').classList.toggle('active', mode !== 0);
  if (backwards) return drawPlate();
  valid = done(L, S) ? {} : options(L, S);
  el('page').textContent = (mode === 1 ? '◆ ' : mode === 2 ? '✎ ' : '') + (index + 1) + ' / ' + pack.length;
  el('moves').textContent = moves.length;
  el('par').textContent = L.par;
  el('best').textContent = records[index]?.best || '–';
  el('route').disabled = !records[index] || !routeTabs().some(([name]) => records[index][name]);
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
  el('template')?.remove();
  const note = window.BooplandFeed?.saveNote || (!persist ? t('session') : '');
  if (kind === 'map') {
    drawShelf(detail);
  } else if (kind === 'studio') {
    workshop.mount(detail);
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
      `<p class="tipLine">${t('reverse')} · ${t('restoreTrail')}</p><p class="muted">${t('rule')}</p>`;
  } else {
    detail.innerHTML = `<div class="reward">${rating(stars())}</div><div class="tally">${t('moves')} <b>${moves.length}</b> <i>★</i> ${L.par} · ${t('best')} <b>${records[index]?.best || moves.length}</b></div>${typeof payout === 'function' ? payout() : ''}<div class="muted">${t('rule')}</div><button id="review" ${records[index]?.route ? '' : 'disabled'}>▷ ${t('record')}</button><div class="tools"><button id="replay">${t('again')}</button><button id="advance" class="primary">${index + 1 < pack.length ? t('next') : t('map')} →</button></div>`;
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
el('reset').onclick = () => backwards ? resetPlate() : restartRun();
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
  else if (c === 'r') backwards ? resetPlate() : restartRun();
  else if (c === '6') handleTool('reverse');
  else if (c === '?') show('help');
  else if (c === 'm') openShelf();
  else if (/^[1-8]$/.test(c)) {
    const key = dirs[Number(c) - 1] ?? (c === '5' ? 'lines' : null);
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
