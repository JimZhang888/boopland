'use strict';
const levels = [
  { len: 2, row: '.#', stock: 'SJ', mice: 1, par: 2 },
  { len: 3, row: '..#', stock: 'JS', mice: 1, par: 4 },
  { len: 4, row: '.#.#', stock: 'JSSSJ', mice: 1, par: 4 },
  { len: 4, row: '...#', stock: 'SSSSJ', mice: 1, par: 6 },
  { len: 3, row: '..#', stock: 'SSJJ', mice: 1, par: 4 },
  { len: 3, row: '...', stock: 'JJSS', mice: 1, par: 4 },
  { len: 4, row: '.#.#', stock: 'JSSJJ', mice: 1, par: 4 },
  { len: 3, row: '.#.', stock: 'JJSS', mice: 1, par: 4 },
  { len: 3, row: '.#.', stock: 'SSSJ', mice: 1, par: 4 },
  { len: 3, row: '...', stock: 'JJJS', mice: 1, par: 4 },
  { len: 4, row: '...#', stock: 'JSSJS', mice: 1, par: 5 },
  { len: 4, row: '.#..', stock: 'JSJJJ', mice: 1, par: 4 },
  { len: 4, row: '.S#.', stock: 'JJFJS', mice: 1, par: 6 },
  { len: 4, row: '..#.', stock: 'SSSJS', mice: 1, par: 6 },
  { len: 4, row: '..S#', stock: 'FJSJJ', mice: 1, par: 6 },
  { len: 5, row: '.#.#.', stock: 'SSJSJJ', mice: 1, par: 6 },
  { len: 5, row: '.#...', stock: 'JJJSJS', mice: 1, par: 6 },
  { len: 5, row: '...#.', stock: 'FSJJSF', mice: 1, par: 6 },
  { len: 4, row: '...#', stock: 'SSSJS', mice: 1, par: 6 },
  { len: 5, row: '..#..', stock: 'SJSSJS', mice: 1, par: 7 },
  { len: 5, row: '...#.', stock: 'SSJSJJ', mice: 1, par: 6 },
  { len: 5, row: '..#.S', stock: 'SSSJJS', mice: 1, par: 6 },
  { len: 5, row: '....#', stock: 'SJSJSJ', mice: 1, par: 6 },
  { len: 5, row: '..#.#', stock: 'SSJJJJ', mice: 1, par: 6 },
  { len: 5, row: '...SJ', stock: 'CSFCCC', mice: 2, par: 8 },
  { len: 6, row: '.#SS..', stock: 'CSCFCCJ', mice: 2, par: 8 },
  { len: 6, row: '.S...J', stock: 'CJJCCFC', mice: 2, par: 8 },
  { len: 5, row: '.#J..', stock: 'FCCFCC', mice: 2, par: 10 },
  { len: 6, row: '..S#.#', stock: 'FFJFCCC', mice: 2, par: 9 },
  { len: 6, row: '....S.', stock: 'JCCCCCJ', mice: 2, par: 8 },
  { len: 6, row: '..S..#', stock: 'CCJCCSC', mice: 2, par: 12 },
  { len: 5, row: '.SS..', stock: 'CFFSFC', mice: 2, par: 8 },
  { len: 6, row: '.J.S..', stock: 'CCCCCCS', mice: 2, par: 10 },
  { len: 5, row: '.....', stock: 'FCCCFC', mice: 2, par: 10 },
  { len: 5, row: '..##.', stock: 'CCJFCS', mice: 2, par: 8 },
  { len: 6, row: '..##S.', stock: 'CSFCJSC', mice: 2, par: 8 },
  { len: 6, row: '..#.S.', stock: 'JCSCSCJ', mice: 2, par: 10 },
  { len: 7, row: '.#...S.', stock: 'SCSSSCFC', mice: 2, par: 10 },
  { len: 7, row: '...S#.S', stock: 'FFSJCCCC', mice: 2, par: 11 },
  { len: 7, row: '.S...#.', stock: 'SSCCCFCC', mice: 2, par: 10 },
  { len: 6, row: '..#...', stock: 'SCCCFSC', mice: 2, par: 10 },
  { len: 7, row: '...S...', stock: 'CJCCCCJC', mice: 2, par: 12 },
  { len: 6, row: '..S#S.', stock: 'FCJSJCF', mice: 2, par: 10 },
  { len: 6, row: '..S.#.', stock: 'SCJCCCS', mice: 2, par: 10 },
  { len: 6, row: '.#JS..', stock: 'CCJFCCC', mice: 2, par: 10 },
  { len: 7, row: '.S..#.#', stock: 'CJJCCCCS', mice: 2, par: 10 },
  { len: 7, row: '.SS.J..', stock: 'CCCCCCJC', mice: 2, par: 10 },
  { len: 6, row: '..#.#.', stock: 'JSCCCJJ', mice: 2, par: 10 },
];
const keyMap = ['takeL', 'takeR', 'drop', 'takeL'];
const catalogId = 408;
const extraLevels = [
  { len: 4, row: '...#', stock: 'SSSSS', turns: 1, mice: 1, par: 5 },
  { len: 5, row: '..S.#', stock: 'SSSSSS', turns: 1, mice: 1, par: 5 },
  { len: 3, row: '.#.', stock: 'SSSS', turns: 1, mice: 1, par: 5 },
  { len: 6, row: '.#..S#', stock: 'SSCSSJC', turns: 1, mice: 1, par: 7 },
  { len: 4, row: '.#.#', stock: 'JSSSS', turns: 1, mice: 1, par: 5 },
  { len: 6, row: '.#.#S.', stock: 'CCSSFCS', turns: 1, mice: 1, par: 7 },
  { len: 6, row: '.S#.#.', stock: 'SFSSSSC', turns: 1, mice: 1, par: 6 },
  { len: 5, row: '..##.', stock: 'SSJJCJ', turns: 1, mice: 1, par: 7 },
  { len: 6, row: '..##.#', stock: 'CJSJCSJ', turns: 1, mice: 1, par: 7 },
  { len: 5, row: '..#.#', stock: 'SSJSSS', turns: 1, mice: 1, par: 7 },
  { len: 6, row: '.#.#..', stock: 'SFCFCSC', turns: 1, mice: 1, par: 7 },
  { len: 4, row: '.#.#', stock: 'SSSJS', turns: 1, mice: 1, par: 5 },
  { len: 6, row: '.#..#.', stock: 'SSSFSSS', turns: 2, mice: 1, par: 8 },
  { len: 6, row: '.##.#.', stock: 'SCFSFCS', turns: 2, mice: 1, par: 8 },
  { len: 7, row: '.#.#...', stock: 'CCCFCSFS', turns: 2, mice: 1, par: 8 },
  { len: 7, row: '....#.#', stock: 'CFSCCCCF', turns: 2, mice: 1, par: 9 },
  { len: 6, row: '...S.#', stock: 'FFSCFFF', turns: 2, mice: 1, par: 8 },
  { len: 6, row: '.#..#.', stock: 'SSCSSSS', turns: 2, mice: 1, par: 8 },
  { len: 6, row: '.##.#.', stock: 'SCFSFSS', turns: 2, mice: 1, par: 8 },
  { len: 7, row: '.#.#..#', stock: 'SFFFCCSF', turns: 2, mice: 1, par: 8 },
  { len: 7, row: '.#.##..', stock: 'CFSCCCCS', turns: 2, mice: 1, par: 9 },
  { len: 7, row: '...##.#', stock: 'CCCCFFFS', turns: 2, mice: 1, par: 9 },
  { len: 7, row: '.#.#...', stock: 'SCCCSFCF', turns: 2, mice: 1, par: 9 },
  { len: 7, row: '...##.#', stock: 'SFCFCFCF', turns: 2, mice: 1, par: 9 },
  { len: 7, row: '...##..', stock: 'CCCSCSCC', turns: 2, mice: 2, par: 11 },
  { len: 7, row: '.S.##..', stock: 'FFFCCCFF', turns: 2, mice: 2, par: 15 },
  { len: 7, row: '..S.#.#', stock: 'CCSSSCFC', turns: 2, mice: 2, par: 11 },
  { len: 7, row: '...##..', stock: 'CCCCCFFS', turns: 2, mice: 2, par: 13 },
  { len: 7, row: '..S.#.#', stock: 'SCCSCCCC', turns: 2, mice: 2, par: 11 },
  { len: 7, row: '...##.#', stock: 'FSFCCCFF', turns: 2, mice: 2, par: 13 },
  { len: 7, row: '...S#..', stock: 'FCCFCCFS', turns: 2, mice: 2, par: 13 },
  { len: 7, row: '....S.#', stock: 'CCCSCCCC', turns: 2, mice: 2, par: 13 },
  { len: 7, row: '....#.#', stock: 'FSCCCCCC', turns: 2, mice: 2, par: 13 },
  { len: 5, row: '..S#.', stock: 'CFCFCF', turns: 2, mice: 2, par: 11 },
  { len: 7, row: '...##..', stock: 'FCFFSCCC', turns: 2, mice: 2, par: 13 },
  { len: 7, row: '...##.#', stock: 'SCCCSSCC', turns: 2, mice: 2, par: 11 },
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

// The outside of the scroll is the end of the stack. Fragile planks break after use.
const reverseFace = { S: 'J', J: 'S', F: 'C', C: 'F' };
const turnOver = v =>
  Array.from(v, c => reverseFace[c])
    .reverse()
    .join('');
const stride = t => (t === 'J' ? 2 : t === 'F' ? 3 : 1);
function walk(l, s) {
  while (s.p < l.len && s.row[s.p] !== '.') {
    const p = s.p,
      v = s.row[p];
    if (v === '#') return false;
    if (v === 'C') s.row = s.row.slice(0, p) + '.' + s.row.slice(p + 1);
    s.p += stride(v);
    if (s.p > l.len) return false;
    if (s.p === l.len && s.lap < l.mice) {
      s.lap++;
      s.p = 0;
    }
  }
  return true;
}
function boot(l) {
  const s = { roll: '', stock: l.stock, row: l.row, p: 0, lap: 1, turns: l.turns || 0 };
  walk(l, s);
  return s;
}
const stamp = s => [s.roll, s.stock, s.row, s.p, s.lap, s.turns].join('/');
const done = (l, s) => s.p === l.len;
function options(l, s) {
  const a = {};
  if (s.roll.length < 3 && s.stock.length) {
    a.takeL = { ...s, roll: s.roll + s.stock[0], stock: s.stock.slice(1) };
    a.takeR = { ...s, roll: s.roll + s.stock.slice(-1), stock: s.stock.slice(0, -1) };
  }
  if (s.roll && s.turns) a.turn = { ...s, roll: turnOver(s.roll), turns: s.turns - 1 };
  if (s.roll && s.p < l.len) {
    const t = {
      ...s,
      roll: s.roll.slice(0, -1),
      row: s.row.slice(0, s.p) + s.roll.slice(-1) + s.row.slice(s.p + 1),
    };
    if (walk(l, t)) a.drop = t;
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

function plank(kind, x, y, z = 1) {
  let r = shadow(0, 19, 36);
  if (kind === '#') r += stone(0, -3, 0.86);
  else if (kind === '.') r += rect(-29, -18, 58, 38, '#ede0c9', 7, Line, 1.75, 'stroke-dasharray="4 4"');
  else if (kind === 'S')
    r +=
      rect(-31, -14, 62, 31, '#8fa79d', 6) +
      rect(-31, -20, 62, 29, '#cbd4bf', 6) +
      line('M-21 -11h20m-13 6h29M15 2h8', '#8f9d84', 2.5);
  else if (kind === 'J')
    r +=
      rect(-30, 8, 60, 11, wash('apple'), 3) +
      line('M-14 8L18 1 -16 -6 16 -14', '#61877b', 4) +
      rect(-31, -24, 62, 11, wash('apple'), 3);
  else if (kind === 'F')
    r += rect(-31, -20, 62, 36, wash('sea'), 5) + loop(3, i => arrow(-17 + 17 * i, -2, -90, W, 0.54));
  else
    r +=
      rect(-31, -20, 62, 37, wash('bread'), 7) +
      line('M-3 -20l10 9 -11 7 8 5 -8 8 10 8M-26 7h10M13 -11h12', '#946239', 2.5);
  if (!'.#'.includes(kind)) r += label(0, 34, stride(kind), Math.min(31, Math.max(19, 17 / z)), K);
  return group(x, y, r, z);
}
function spool(x, y, s, z = 1) {
  return group(
    x,
    y,
    shadow(0, 30) +
      rect(-36, -18, 59, 42, wash('bread'), 9) +
      ellipse(20, 2, 24, 29, wash('cheddar')) +
      ellipse(20, 2, 17, 21, wash('card')) +
      line('M31 -6C36 15 10 19 12 -1S30 -7 23 4Q18 7 19 2', '#ae7d4c', 2.7) +
      line('M-29 -9H-8M-28 8H-9', '#b6854c', 1.8) +
      mouse(-7, -31, 0.83),
    z,
  );
}
function paint(l, s) {
  let src = s.stock.length,
    stepX = Math.min(72, 327 / Math.max(1, src)),
    mid = 210 - (stepX * (src - 1)) / 2;
  let r =
    (src ? line('M55 88Q210 92 365 88', '#dbc4a0', 2.6) : '') +
    loop(src, i => plank(s.stock[i], mid + i * stepX, 43, Math.min(1, stepX / 70)));
  if (src) {
    r += button('takeL', mid, 48, stepX, 80, '') + button('takeR', mid + (src - 1) * stepX, 48, stepX, 80, '');
    r +=
      button('takeL', 25, 50, 45, 50, arrow(0, 0, 0, M, 0.85), true) +
      button('takeR', 395, 50, 45, 50, arrow(0, 0, 180, M, 0.85), true);
  }
  r +=
    rect(94, 114, 228, 83, '#f2e4cb', 20, Line) +
    rect(80, 109, 26, 93, wash('bread'), 12, Line) +
    line('M93 116V189', '#fbe7c4', 2.7) +
    loop(3, i => plank(s.roll[i] || '.', 137 + i * 72, 148, 0.89)) +
    (l.turns ? '' : arrow(348, 154, 90, A, 1));
  if (s.roll)
    r += button('drop', 137 + (s.roll.length - 1) * 72, 154, 68, 80, rect(-32, -36, 64, 72, N, 11, M, 2.8));
  if (l.turns) {
    const back = turnOver(s.roll);
    r += button(
      'turn',
      373,
      148,
      68,
      82,
      label(0, -10, '↶', 32, s.turns ? M : Line) + label(0, 19, '×' + s.turns, 18, K),
      true,
    );
    if (back && s.turns) {
      r += group(
        210,
        210,
        rect(-87, -7, 174, 49, '#f6ead4', 12, Line) +
          label(-63, 15, '↶', 22, A) +
          loop(back.length, i => plank(back[i], -30 + i * 44, 11, 0.53)),
      );
    }
  }
  const z = Math.min(1.15, 400 / ((l.len + 2) * 72)),
    dx = z * 72,
    start = 210 - (dx * (l.len + 1)) / 2;
  const at = k => start + k * dx;
  r +=
    path(
      `M${at(0) + dx * 0.47} 349q19 7 38 0H${at(l.len + 1) - dx * 0.47}V363H${at(0) + dx * 0.47}Z`,
      '#e1e9dc',
      N,
    ) +
    loop(Math.max(1, Math.floor((dx * l.len) / 48)), i =>
      line(`M${at(0) + dx * 0.53 + i * 46} 355q10 4 20 0t16 0`, '#86aaa9', 2),
    ) +
    tile(at(0), 319, dx) +
    tile(at(l.len + 1), 319, dx);
  r += flag(at(l.len + 1) - z * 13, 315, Math.min(1, z * 1.2));
  r += loop(l.len, i => plank(s.row[i], at(1 + i), 317, z));
  let sx = at(s.p === l.len ? l.len + 1 : s.p);
  let sy = 319 - dx * (s.p === 0 || s.p === l.len ? 0.45 : 0.23) - 31 * z;
  if (l.mice > 1) r += group(44, 167, mouse(0, -16, 0.68, 1) + label(0, 21, s.lap + '/2', 18));
  r += movable(
    'spool',
    sx,
    sy,
    spool(0, 0, s, z * 0.94) +
      (s.roll ? group(21 * z, 6 * z, dot(0, 0, 12, M, I) + label(0, 1, s.roll.length, 16, I), z) : ''),
  );
  if (s.p < l.len) {
    const tx = at(s.p + 1);
    r += button(
      'drop',
      tx,
      317,
      dx,
      dx + 12,
      rect(-dx * 0.43, -dx * 0.37, dx * 0.86, dx * 0.75, N, 8, M, 2.4, 'stroke-dasharray="5 4"'),
    );
    if (s.roll) {
      let dest = tx + dx * stride(s.roll.at(-1));
      if (dest < 402)
        r += group(
          0,
          0,
          dashed(
            `M${tx} 284Q${(tx + dest) / 2} ${l.turns ? 225 : 199 - z * 12} ${dest} 284`,
            valid.drop ? M : A,
            2,
          ) + arrow(dest, 280, 66, valid.drop ? M : A, 0.61),
          1,
          0,
          'data-original-jump',
        );
    }
  }
  return r;
}
function controls(l, s) {
  return [
    cmd('takeL'),
    cmd('drop', null, true),
    cmd('takeR'),
    ...(l.turns ? [cmd('turn', null, false, t('turn') + ' ' + s.turns)] : []),
  ];
}
function message(l, s) {
  return s.turns && s.roll && !valid.drop
    ? 'flipBlocked'
    : s.turns && s.roll
      ? 'preview'
      : s.roll && !valid.drop
        ? 'cannot'
        : s.roll
          ? 'lay'
          : l.mice === 2
            ? 'twice'
            : 'go';
}
function gesture(dx, dy, from) {
  return dy > 30 && dy > Math.abs(dx) ? 'drop' : dx > 0 ? 'takeL' : 'takeR';
}

function lessons() {
  return [spool(-4, 9, {}, 0.71), plank('J', 0, -4, 0.96), plank('C', 0, -4, 0.96)];
}

function forecast(l, s, next, k) {
  if (k !== 'turn') return '';
  const dx = Math.min(1.15 * 72, 400 / (l.len + 2));
  const tx = 210 + dx * (s.p + 1 - (l.len + 1) / 2),
    dest = tx + dx * stride(next.roll.at(-1));
  const color = options(l, next).drop ? M : A;
  const trace =
    dest < 402
      ? dashed(`M${tx} 284Q${(tx + dest) / 2} 225 ${dest} 284`, color, 2) + arrow(dest, 280, 66, color, 0.61)
      : '';
  return (
    trace +
    loop(next.roll.length, i =>
      group(137 + i * 72, 148, rect(-33, -32, 66, 73, I, 9, M, 2) + plank(next.roll[i], 0, 0, 0.86)),
    )
  );
}

const hasVariant = l => !!l.turns,
  isPair = () => false;
function applyEdit(l, a, b) {
  if (a !== b) return false;
  if (a < l.stock.length) {
    const i = l.stock[a];
    l.stock = l.stock.slice(0, a) + 'SJFC'[('SJFC'.indexOf(i) + 1) % 4] + l.stock.slice(a + 1);
  } else if (a > 10 && a < 10 + l.len) {
    const p = a - 10;
    l.row = l.row.slice(0, p) + '.#SJFC'[('.#SJFC'.indexOf(l.row[p]) + 1) % 6] + l.row.slice(p + 1);
  } else return false;
  return true;
}
function editorArt(l) {
  const stepX = Math.min(72, 327 / l.stock.length),
    mid = 210 - (stepX * (l.stock.length - 1)) / 2;
  const dx = Math.min(1.15, 400 / ((l.len + 2) * 72)) * 72;
  return (
    workshopImage(l) +
    loop(l.stock.length, i => editHit(i, mid + i * stepX, 48, stepX - 1, 79, dot(0, 36, 4, M))) +
    loop(l.len - 1, i =>
      editHit(i + 11, 210 + (i + 2 - (l.len + 1) / 2) * dx, 320, dx - 1, 74, dot(0, 34, 4, M)),
    )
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
