'use strict';
const scope = 'lying-chair';
const levels = [
  { q: '3003', bits: '0010', secret: 1 },
  { q: '3120', bits: '0101', secret: 1 },
  { q: '1320', bits: '1101', secret: 0 },
  { q: '0303', bits: '0100', secret: 1 },
  { q: '3113', bits: '0100', secret: 2 },
  { q: '1322', bits: '1100', secret: 2 },
  { q: '3133', bits: '0010', secret: 2 },
  { q: '2302', bits: '0110', secret: 1 },
  { q: '1230', bits: '1011', secret: 0 },
  { q: '1321', bits: '1100', secret: 2 },
  { q: '2120', bits: '0101', secret: 1 },
  { q: '3303', bits: '0010', secret: 1 },
  { q: '3033', bits: '0000', secret: 2 },
  { q: '1200', bits: '1011', secret: 1 },
  { q: '0230', bits: '0011', secret: 1 },
  { q: '0304', bits: '0010', secret: 2 },
  { q: '4142', bits: '0100', secret: 0 },
  { q: '4241', bits: '0000', secret: 0 },
  { q: '2124', bits: '0000', secret: 2 },
  { q: '4301', bits: '0100', secret: 1 },
  { q: '3403', bits: '0000', secret: 2 },
  { q: '4202', bits: '0000', secret: 0 },
  { q: '4314', bits: '0000', secret: 0 },
  { q: '3141', bits: '0000', secret: 0 },
  { q: '4304', bits: '0010', secret: 1 },
  { q: '2421', bits: '0000', secret: 1 },
  { q: '4111', bits: '0100', secret: 1 },
  { q: '4131', bits: '0100', secret: 1 },
  { q: '4134', bits: '0100', secret: 1 },
  { q: '0403', bits: '0000', secret: 2 },
  { q: '11200', bits: '11011', secret: 2 },
  { q: '13441', bits: '10000', secret: 1 },
  { q: '40043', bits: '00100', secret: 1 },
  { q: '01344', bits: '00100', secret: 2 },
  { q: '24011', bits: '00000', secret: 0 },
  { q: '44433', bits: '00010', secret: 0 },
  { q: '12002', bits: '10110', secret: 0 },
  { q: '40401', bits: '00110', secret: 1 },
  { q: '01431', bits: '01100', secret: 2 },
  { q: '30232', bits: '00010', secret: 0 },
  { q: '31434', bits: '01100', secret: 2 },
  { q: '00140', bits: '00001', secret: 1 },
  { q: '43042', bits: '00100', secret: 1 },
  { q: '12000', bits: '10111', secret: 0 },
  { q: '34332', bits: '00100', secret: 2 },
  { q: '43531', bits: '00100', secret: 1 },
  { q: '23503', bits: '00000', secret: 2 },
  { q: '25220', bits: '00001', secret: 0 },
  { q: '00504', bits: '00110', secret: 0 },
  { q: '42521', bits: '00000', secret: 2 },
  { q: '25250', bits: '00001', secret: 0 },
  { q: '31532', bits: '00000', secret: 1 },
  { q: '40451', bits: '00000', secret: 3 },
  { q: '43511', bits: '00100', secret: 0 },
  { q: '41511', bits: '01100', secret: 2 },
  { q: '15252', bits: '10000', secret: 0 },
  { q: '52202', bits: '00010', secret: 0 },
  { q: '11521', bits: '10100', secret: 1 },
  { q: '24531', bits: '00100', secret: 3 },
  { q: '40531', bits: '00100', secret: 0 },
];
const reserve = [
  { q: '11132', bits: '11110', secret: 2 },
  { q: '44540', bits: '00001', secret: 2 },
  { q: '04232', bits: '00010', secret: 0 },
  { q: '01444', bits: '00000', secret: 1 },
  { q: '31132', bits: '01110', secret: 1 },
  { q: '12014', bits: '10100', secret: 0 },
  { q: '03322', bits: '00000', secret: 1 },
  { q: '24131', bits: '00100', secret: 0 },
  { q: '00142', bits: '00000', secret: 1 },
  { q: '03120', bits: '00101', secret: 0 },
  { q: '42013', bits: '00000', secret: 3 },
  { q: '00304', bits: '00010', secret: 3 },
  { q: '05141', bits: '01000', secret: 2 },
  { q: '04542', bits: '00000', secret: 3 },
  { q: '13200', bits: '11011', secret: 0 },
  { q: '02302', bits: '00110', secret: 1 },
  { q: '10053', bits: '10010', secret: 0 },
  { q: '24034', bits: '00000', secret: 1 },
  { q: '42433', bits: '00000', secret: 2 },
  { q: '52140', bits: '10101', secret: 2 },
  { q: '03040', bits: '00101', secret: 0 },
  { q: '00235', bits: '00001', secret: 3 },
  { q: '34331', bits: '00100', secret: 2 },
  { q: '00444', bits: '00000', secret: 2 },
  { q: '14431', bits: '10100', secret: 0 },
  { q: '25022', bits: '00100', secret: 0 },
  { q: '10242', bits: '10000', secret: 2 },
  { q: '04414', bits: '00000', secret: 1 },
  { q: '22230', bits: '00011', secret: 1 },
  { q: '32500', bits: '00101', secret: 2 },
  { q: '10230', bits: '10011', secret: 3 },
  { q: '41424', bits: '01000', secret: 2 },
  { q: '15201', bits: '10010', secret: 0 },
  { q: '50220', bits: '10001', secret: 0 },
  { q: '22132', bits: '00110', secret: 2 },
  { q: '04230', bits: '00011', secret: 1 },
  { q: '40125', bits: '00001', secret: 1 },
  { q: '02524', bits: '00000', secret: 2 },
  { q: '21200', bits: '01011', secret: 1 },
  { q: '03440', bits: '00101', secret: 0 },
  { q: '12314', bits: '10000', secret: 3 },
  { q: '34114', bits: '00100', secret: 2 },
  { q: '53211', bits: '10000', secret: 0 },
  { q: '25234', bits: '00000', secret: 3 },
  { q: '20403', bits: '00000', secret: 1 },
  { q: '50203', bits: '10010', secret: 3 },
  { q: '23022', bits: '01100', secret: 2 },
  { q: '23403', bits: '00000', secret: 0 },
  { q: '01230', bits: '01011', secret: 1 },
  { q: '13210', bits: '11001', secret: 1 },
  { q: '02230', bits: '00011', secret: 0 },
  { q: '30120', bits: '00101', secret: 2 },
  { q: '25202', bits: '00010', secret: 0 },
  { q: '23002', bits: '01110', secret: 1 },
  { q: '31432', bits: '00000', secret: 2 },
  { q: '00403', bits: '00000', secret: 1 },
  { q: '33342', bits: '00000', secret: 3 },
  { q: '15223', bits: '10000', secret: 0 },
  { q: '21524', bits: '01000', secret: 2 },
  { q: '43513', bits: '00100', secret: 0 },
  { q: '24154', bits: '00000', secret: 1 },
  { q: '00433', bits: '00100', secret: 1 },
  { q: '21521', bits: '01000', secret: 2 },
  { q: '05243', bits: '01000', secret: 3 },
  { q: '34140', bits: '00101', secret: 1 },
  { q: '24025', bits: '00101', secret: 1 },
  { q: '44013', bits: '00000', secret: 1 },
  { q: '44040', bits: '00001', secret: 2 },
  { q: '11322', bits: '11100', secret: 0 },
  { q: '31230', bits: '01011', secret: 2 },
  { q: '42413', bits: '00000', secret: 2 },
  { q: '31440', bits: '01101', secret: 1 },
  { q: '52204', bits: '00010', secret: 0 },
  { q: '00051', bits: '00100', secret: 1 },
  { q: '14144', bits: '10000', secret: 3 },
  { q: '05414', bits: '00000', secret: 0 },
  { q: '30144', bits: '00000', secret: 2 },
  { q: '23120', bits: '00101', secret: 2 },
  { q: '31252', bits: '01000', secret: 2 },
  { q: '43215', bits: '00001', secret: 2 },
  { q: '34414', bits: '00000', secret: 1 },
  { q: '12123', bits: '10000', secret: 0 },
  { q: '50234', bits: '10000', secret: 1 },
  { q: '23133', bits: '00100', secret: 1 },
  { q: '14433', bits: '10100', secret: 1 },
  { q: '13222', bits: '11000', secret: 0 },
  { q: '22240', bits: '00001', secret: 0 },
  { q: '02300', bits: '00111', secret: 1 },
  { q: '52014', bits: '10000', secret: 2 },
  { q: '30203', bits: '00010', secret: 3 },
  { q: '21523', bits: '00100', secret: 2 },
  { q: '41541', bits: '00000', secret: 1 },
  { q: '20004', bits: '00010', secret: 0 },
  { q: '25121', bits: '00000', secret: 0 },
  { q: '12331', bits: '10000', secret: 1 },
  { q: '43252', bits: '00000', secret: 3 },
  { q: '02500', bits: '00101', secret: 2 },
  { q: '32013', bits: '00000', secret: 0 },
  { q: '04431', bits: '00000', secret: 1 },
  { q: '20053', bits: '00010', secret: 0 },
  { q: '10250', bits: '10001', secret: 1 },
  { q: '00534', bits: '00100', secret: 3 },
  { q: '12422', bits: '10100', secret: 0 },
  { q: '22421', bits: '00000', secret: 1 },
  { q: '10514', bits: '10100', secret: 1 },
  { q: '41110', bits: '01001', secret: 1 },
  { q: '22144', bits: '00000', secret: 2 },
  { q: '31431', bits: '00000', secret: 2 },
  { q: '13120', bits: '10101', secret: 1 },
  { q: '31410', bits: '00001', secret: 0 },
  { q: '41121', bits: '01000', secret: 3 },
  { q: '04032', bits: '00000', secret: 1 },
  { q: '41311', bits: '01000', secret: 2 },
  { q: '24413', bits: '00100', secret: 3 },
  { q: '04144', bits: '00000', secret: 2 },
  { q: '43040', bits: '00101', secret: 2 },
  { q: '00442', bits: '00100', secret: 2 },
  { q: '34424', bits: '00000', secret: 2 },
  { q: '14401', bits: '10110', secret: 3 },
  { q: '20230', bits: '00011', secret: 2 },
  { q: '33542', bits: '00100', secret: 1 },
  { q: '44143', bits: '00000', secret: 1 },
  { q: '12302', bits: '10110', secret: 1 },
  { q: '02502', bits: '00100', secret: 1 },
  { q: '22152', bits: '00100', secret: 0 },
  { q: '53214', bits: '10000', secret: 2 },
  { q: '22300', bits: '00111', secret: 0 },
  { q: '34254', bits: '00010', secret: 3 },
  { q: '03444', bits: '01000', secret: 1 },
  { q: '31405', bits: '01111', secret: 0 },
  { q: '00053', bits: '00100', secret: 3 },
  { q: '03403', bits: '00110', secret: 2 },
  { q: '45011', bits: '00000', secret: 3 },
  { q: '23021', bits: '01100', secret: 0 },
  { q: '03404', bits: '00110', secret: 1 },
  { q: '32022', bits: '00000', secret: 1 },
  { q: '44342', bits: '00100', secret: 0 },
  { q: '00143', bits: '00000', secret: 0 },
  { q: '12230', bits: '10011', secret: 1 },
  { q: '03151', bits: '00000', secret: 2 },
  { q: '15220', bits: '10001', secret: 1 },
  { q: '21230', bits: '01011', secret: 0 },
  { q: '41112', bits: '01000', secret: 2 },
  { q: '24144', bits: '00000', secret: 0 },
];

const chapters = [
  { q: '3312', bits: '0000', mute: 0, secret: 1 },
  { q: '3312', bits: '0000', mute: 1, secret: 0 },
  { q: '0120', bits: '0011', mute: 0, secret: 0 },
  { q: '0120', bits: '0011', mute: 2, secret: 2 },
  { q: '1201', bits: '1100', mute: 1, secret: 1 },
  { q: '1201', bits: '1100', mute: 3, secret: 2 },
  { q: '3021', bits: '0000', mute: 1, secret: 0 },
  { q: '3021', bits: '0000', mute: 2, secret: 2 },
  { q: '1021', bits: '1100', mute: 0, secret: 0 },
  { q: '1021', bits: '1100', mute: 3, secret: 1 },
  { q: '1101', bits: '1110', mute: 1, secret: 0 },
  { q: '1101', bits: '1110', mute: 3, secret: 2 },
  { q: '1302', bits: '1110', mute: 0, secret: 2 },
  { q: '1302', bits: '1110', mute: 2, secret: 0 },
  { q: '1010', bits: '1000', mute: 1, secret: 2 },
  { q: '1010', bits: '1000', mute: 3, secret: 0 },
  { q: '3223', bits: '0010', mute: 0, secret: 1 },
  { q: '3223', bits: '0010', mute: 3, secret: 2 },
  { q: '0001', bits: '0100', mute: 0, secret: 1 },
  { q: '0001', bits: '0100', mute: 2, secret: 0 },
  { q: '0100', bits: '0001', mute: 0, secret: 0 },
  { q: '0100', bits: '0001', mute: 2, secret: 1 },
  { q: '0121', bits: '0100', mute: 0, secret: 1 },
  { q: '0121', bits: '0100', mute: 2, secret: 2 },
  { q: '31012', bits: '01010', mute: 2, secret: 1 },
  { q: '31012', bits: '01010', mute: 4, secret: 0 },
  { q: '32121', bits: '10000', mute: 0, secret: 1 },
  { q: '32121', bits: '10000', mute: 1, secret: 2 },
  { q: '23032', bits: '00010', mute: 1, secret: 0 },
  { q: '23032', bits: '00010', mute: 3, secret: 1 },
  { q: '12023', bits: '10001', mute: 3, secret: 0 },
  { q: '12023', bits: '10001', mute: 4, secret: 2 },
  { q: '02012', bits: '00001', mute: 2, secret: 0 },
  { q: '02012', bits: '00001', mute: 4, secret: 2 },
  { q: '23133', bits: '01000', mute: 1, secret: 2 },
  { q: '23133', bits: '01000', mute: 3, secret: 1 },
  { q: '32223', bits: '00010', mute: 0, secret: 0 },
  { q: '32223', bits: '00010', mute: 4, secret: 1 },
  { q: '12011', bits: '11000', mute: 1, secret: 1 },
  { q: '12011', bits: '11000', mute: 3, secret: 0 },
  { q: '20120', bits: '01001', mute: 0, secret: 1 },
  { q: '20120', bits: '01001', mute: 2, secret: 0 },
  { q: '01200', bits: '00111', mute: 0, secret: 0 },
  { q: '01200', bits: '00111', mute: 2, secret: 2 },
  { q: '21011', bits: '00000', mute: 1, secret: 0 },
  { q: '21011', bits: '00000', mute: 3, secret: 2 },
  { q: '01211', bits: '00100', mute: 0, secret: 0 },
  { q: '01211', bits: '00100', mute: 2, secret: 1 },
];
// A world is a pair of positions. Statements belong to visitors and the lie stays in the chair.
const seats = l => Array.from(l.q, (_, i) => i);
function speech(q, i, b) {
  const d = Math.abs(b - i);
  return [b < i, b > i, b === i, d === 1, d === 2, d % 2 === 0][q];
}
function hear(l, w, pair = []) {
  const [a, b] = pair;
  return seats(l)
    .map(i =>
      pair.length === 2 && i === l.mute
        ? '?'
        : Number(speech(l.q[i === a ? b : i === b ? a : i], i, w[0]) !== (w[1] === i)),
    )
    .join('');
}
function options(l) {
  return seats(l)
    .flatMap(b => seats(l).map(i => [b, i]))
    .filter(w => hear(l, w) === l.bits);
}
function forecast(l, pair) {
  const table = options(l).map(w => hear(l, w, pair));
  return {
    table,
    unique: new Set(table).size === table.length,
    repeat: table.map((v, i) => table.some((r, k) => r === v && i !== k)),
  };
}
function solve(l) {
  return seats(l)
    .flatMap(i =>
      seats(l)
        .slice(i + 1)
        .map(j => [i, j]),
    )
    .filter(pair => forecast(l, pair).unique);
}
// Only the proposed exchange matters. Never consult the hidden answer here.
function testimony(l, pair, mask, table = forecast(l, pair).table) {
  const positions = seats(l).filter(i => i !== l.mute && (mask & (1 << i)));
  const rows = table.map(bits => positions.map(i => bits[i]).join(''));
  return { table, positions, groups: new Set(rows).size, sameAs: rows.map((r, i) =>
    rows.findIndex((v, j) => i !== j && v === r)) };
}
function fewestWitnesses(l) {
  // Each answer is binary. Start with this bound, then test the available columns.
  const bound = Math.ceil(Math.log2(options(l).length));
  const choices = solve(l).map(pair => ({ pair, table: forecast(l, pair).table }));
  for (let n = bound; n <= l.q.length; n++) {
    for (const { pair, table } of choices) {
      for (let mask = 1; mask < 1 << l.q.length; mask++) {
        const result = testimony(l, pair, mask, table);
        if (result.positions.length === n && result.groups === table.length) return n;
      }
    }
  }
  return null;
}
const boot = l => ({
  pair: [],
  reveal: false,
  box: -1,
  seat: -1,
  failed: false,
  log: [],
  note: -1,
  verdict: false,
});
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function done(l, s) {
  return s.reveal && s.verdict && same([s.box, s.seat], options(l)[l.secret]) && !s.failed;
}
function play(l, s, a) {
  if (done(l, s)) return;
  const c = a[0],
    i = Number(a.slice(1));
  if (c === 'p' && !s.reveal) {
    const left = Number(a[1]),
      right = Number(a[2]);
    if (left < right && seats(l).includes(left) && seats(l).includes(right))
      return { ...s, pair: [left, right], note: -1, failed: false };
  }
  if (c === 'a' && seats(l).includes(i)) {
    if (s.reveal) return { ...s, seat: s.seat === i ? -1 : i, failed: false, note: -1 };
    const pair = s.pair.includes(i)
      ? s.pair.filter(j => j !== i)
      : s.pair.length === 2
        ? [i]
        : [...s.pair, i].sort();
    return { ...s, pair, note: -1, failed: false };
  }
  if (c === 'b' && s.reveal && seats(l).includes(i))
    return { ...s, box: s.box === i ? -1 : i, note: -1, failed: false };
  if (c === 'n' && options(l)[i]) return { ...s, note: s.note === i ? -1 : i };
  if (a === 'go') {
    if (s.reveal) {
      if (s.box === -1 || s.seat === -1 || s.failed) return;
      if (same([s.box, s.seat], options(l)[l.secret])) return { ...s, verdict: true, note: -1 };
      return { ...s, failed: true, log: s.log.concat([[s.box, s.seat]]) };
    }
    if (s.pair.length !== 2 || s.failed) return;
    if (!forecast(l, s.pair).unique) return { ...s, failed: true, log: s.log.concat([s.pair]), note: -1 };
    return { ...s, reveal: true, note: -1, failed: false };
  }
}

// Same three-digit number always draws the same five distinct reserve puzzles.
function series(code) {
  let r = (code + 37) * 47471;
  const xs = reserve.slice();
  for (let i = 0; i < 5; i++) {
    r = (Math.imul(1664525, r) + 1013904223) >>> 0;
    const j = i + (r % (xs.length - i));
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  return xs.slice(0, 5);
}
// Only actions are persisted. Invalid or stale moves are never restored as a board.
function restore(l, record) {
  const actions = Array.isArray(record?.actions) ? record.actions.slice(0, 256) : [];
  const states = [boot(l)];
  if ('flips' in states[0] && Number.isSafeInteger(record?.initialFlips) && record.initialFlips > 0)
    states[0].flips = record.initialFlips;
  for (const a of actions) {
    if (typeof a !== 'string' || !/^(go|phase|[abndx][0-7]|p[0-4]{2})$/.test(a)) break;
    const s = play(l, states.at(-1), a);
    if (!s) break;
    states.push(s);
  }
  const cursor = Number.isInteger(record?.cursor)
    ? Math.max(0, Math.min(states.length - 1, record.cursor))
    : states.length - 1;
  return {
    actions: actions.slice(0, states.length - 1),
    states,
    cursor,
    hint: !!record?.hint,
    fault: !!record?.fault,
  };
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
    path('M0 -17L5 -6L17 -5L8 4L10 16L0 10L-11 16L-8 4L-17 -5L-5 -6Z', f, k, 1.5) +
      line('M-3 -5l3 -7', I, 2),
    z,
  );
const spark = (x, y, z = 1) =>
  group(x, y, path('M0 -12Q1 -2 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12Z', Y, '#bc7d34', 1.2), z);
const arrow = (x, y, r = 0, k = M, z = 1) => group(x, y, line('M-14 0H11M1 -10L12 0 1 10', k, 4.2), z, r);
const tap = (a, x, y, w, h, name, picture = '', marked = cue === a) => {
  const focus = marked ? rect(1 - w / 2, 1 - h / 2, w - 2, h - 2, N, 13, N, 0, 'class="marked"') : '';
  return group(
    x,
    y,
    picture + focus + rect(-w / 2, -h / 2, w, h, 'transparent', 12, N),
    1,
    0,
    `data-a="${a}" role="button" tabindex="0" aria-label="${attr(name)}"`,
  );
};
const mini = (w, h, content) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${content}</svg>`;
function sign(x, y, ok, z = 1, back = true) {
  const ink = ok ? '#386a4a' : '#b3472e';
  return group(
    x,
    y,
    (back ? dot(0, 0, 11, ink) : '') +
      line(ok ? 'M-5 0L-1 4 6 -4' : 'M-4 -4L4 4M-4 4L4 -4', back ? W : ink, 3),
    z,
  );
}
function portrait(kind, x, y, z = 1, r = 0, mood = 0) {
  const fur = kind === 5 ? '#b398b8' : wash(['pearl', 'mouse', 'fur', 'ash', 'cheddar'][kind]);
  const tiger = kind === 2 || kind === 3;
  let v = '';
  for (let dir of [-1, 1]) {
    let ear = '';
    if (kind === 0)
      ear =
        path('M8 -18C2 -52 19 -61 21 -46Q23 -31 17 -14', fur) +
        path('M11 -21Q9 -43 16 -46Q20 -38 14 -20', wash('blush'), N);
    if (kind === 1) ear = dot(17, -15, 10, fur, K) + dot(17, -15, 6, wash('blush'));
    if (tiger) ear = path('M6 -18Q15 -30 23 -29Q27 -24 24 -8Z', fur) + path('M10 -18L21 -25 22 -13Z', P, N);
    if (kind === 5)
      ear =
        path('M7 -14L25 -31 24 -15 35 -16Q37 -4 23 4Z', fur) +
        path('M15 -11L21 -21 21 -9 30 -12 23 -3Z', '#edb4a1', N);
    v += '<g transform="scale(' + dir + ' 1)">' + ear + '</g>';
  }
  if (kind === 4) v += path('M-8 -16Q-13 -33 -2 -25Q4 -37 8 -25Q19 -27 10 -14', fur);
  v += path('M-26 3C-26 -11 -16 -21 1 -21C20 -22 27 -9 26 4Q24 19 2 19C-13 20 -27 15 -26 3Z', fur);
  if (kind === 1)
    v += ellipse(0, 7, 12, 9, wash('pearl'), N) + line('M-5 -14l3 -2m1 2l4 -3', '#ac7851', 1.4);
  if (tiger) {
    v += path('M-22 8Q-17 2 -9 3L0 -6Q5 3 11 3Q18 4 21 9Q18 18 -1 18Q-19 17 -22 8', wash('pearl'), N);
    v += line(
      'M-6 -17l1 5M0 -19v7M6 -17l-2 6M-23 -4l6 2M-24 2l5 1M23 -4l-6 2M24 3h-6',
      kind === 2 ? '#c87c39' : '#718a8f',
      2.25,
    );
  }
  if (kind === 5)
    v +=
      line('M-15 -11L-7 -8M15 -11L7 -8', '#684854', 2.5) +
      path('M-6 7l3 6 3 -6L4 13 7 7Z', I, '#6e4446', 1.1);
  if (kind === 0) v += line('M-18 -11l4 -3m-2 5l3 -3', '#d2ac85', 1.1);
  for (let d of [-1, 1]) {
    let eye =
      mood === 1
        ? line('M7 1Q10 -5 13 1', K, 2.2)
        : mood === -1
          ? line('M8 -3L13 2M13 -3L8 2', K, 2.2)
          : ellipse(10, -1, 2.25, 3.35, '#52382c', N) + dot(10.6, -2.2, 0.86, W);
    v +=
      '<g transform="scale(' +
      d +
      ' 1)">' +
      ellipse(16, 5, 5.8, 3.1, P, N) +
      eye +
      (tiger ? line('M19 4l10 -2M20 8l9 2', K, 1.2) : '') +
      '</g>';
  }
  if (kind === 4) v += path('M-5 5L0 1 6 5 0 9Z', wash('apple'));
  else
    v +=
      ellipse(
        0,
        kind === 1 ? 3 : 3,
        kind === 1 ? 4 : 2.7,
        kind === 1 ? 2.9 : 2,
        kind === 0 ? '#b47564' : '#64402d',
        N,
      ) + line(mood === -1 ? 'M-4 10Q-1 6 4 10' : 'M0 5Q0 10 -5 7M0 5Q1 10 5 7', K, 1.5);
  return group(x, y, v, z, r);
}
const burst = (x, y, z = 1) =>
  group(x, y, spark(-18, -4, 0.75) + spark(12, -8, 1.1) + spark(0, 11, 0.6), z, 0, 'class="win"');

function nut(x, y, z = 1) {
  return group(
    x,
    y,
    path('M-17 -3Q-15 -14 2 -20C5 -12 17 -12 18 2Q18 16 0 15Q-20 15 -17 -3', wash('bread')) +
      path('M-17 3Q-19 -11 1 -21C4 -14 20 -11 18 3Q1 10 -17 3', wash('apple')) +
      line('M-11 -3q1 -6 8 -9M-6 -4l2 -3', I, 2) +
      line('M-9 8l2 4M-3 9l2 3M3 8l2 3M9 6l2 4', Line, 1.3),
    z,
  );
}
function seat(x, y, z = 1, mark = false, num = 0) {
  const coat = mark ? '#d67854' : '#b78152',
    f = mark ? wash('blush') : wash('bread');
  let v = shadow(0, 32, 41, 7);
  for (let j of [-1, 1]) {
    v += group(j * 24, 2, rect(-4, -35, 8, 66, coat, 3) + line('M-1 -28V28', '#f7c997', 1.4), 1, 4 * j);
  }
  v +=
    rect(-29, -40, 58, 43, f, 9) +
    rect(-23, -34, 46, 30, N, 6, coat, 1.3) +
    line('M-17 -36H12m8 0h4M-26 -30v12', I, 1.35);
  v +=
    rect(-35, 2, 70, 13, coat, 4) +
    path('M-29 -1L-33 3Q-36 8 -30 8L31 8Q35 8 33 3L28 -1Z', f) +
    line('M-26 3H-9M10 3H23', I, 1.5);
  if (num)
    v +=
      rect(-13, 8, 26, 25, mark ? '#b24b34' : wash('pearl'), 7, mark ? '#874433' : K) +
      label(0, 20, num, 19, mark ? W : K);
  return group(x, y, v, z);
}
function visitor(i, x, y, z = 1, mood = 0, r = 0, attrs = '') {
  const f = i === 4 ? Y : wash(['pearl', 'mouse', 'fur', 'ash'][i]);
  const scarf = [wash('mint'), wash('blush'), wash('sea'), wash('cheddar'), wash('apple')][i];
  let v = ellipse(0, -4, 20, 12, f) + path('M-12 -17L17 -15 21 -6 7 -10 0 0 -7 -7Z', scarf);
  v += portrait(i, 0, -25, 0.94, r, mood) + ellipse(-16, 0, 7, 5, f) + ellipse(16, 0, 7, 5, f);
  return group(x, y, v, z, 0, attrs);
}
function chest(x, y, z = 1, selected = false, num = 0, open = false) {
  const c = selected ? '#a66c19' : '#ad8055',
    body = selected ? wash('cheddar') : wash('bread');
  let v =
    shadow(0, 25, 39, 7) +
    rect(-30, -13, 60, 36, body, 6) +
    line('M-25 -4V18M24 -4V18M-17 17h33', c, 1.3) +
    line('M-19 0l7 3M16 7h5M-22 13l12 2', I, 1.4);
  const lid =
    rect(-33, -21, 66, 17, body, 5) +
    line('M-26 -17L16 -17M21 -17H25', W, 1.7) +
    rect(-9, -13, 18, 12, wash('cheddar'), 4) +
    dot(0, -7, 2, K);
  if (open)
    v +=
      group(-2, -11, lid, 1, 6) +
      ellipse(0, -8, 30, 9, '#8c6040') +
      nut(-1, -10, 1.08) +
      burst(23, -23, 0.67);
  else v += lid;
  if (num)
    v +=
      rect(-14, open ? 4 : 0, 28, 21, selected ? '#a46324' : I, 6, c, 1.2) +
      label(0, open ? 14 : 10, num, 18, selected ? W : K);
  return group(x, y, v, z);
}
const stripBits = (bits, x, y, z = 1) =>
  group(
    x,
    y,
    loop(bits.length, i => verdict((i - (bits.length - 1) / 2) * 19, 0, +bits[i], 0.72, false)),
    z,
  );

function compress(l, s) {
  const moves = s.pair.map(i => 'a' + i);
  if (s.reveal) moves.push('go');
  if (s.box >= 0) moves.push('b' + s.box);
  if (s.seat >= 0) moves.push('a' + s.seat);
  if (s.failed) moves.push('go');
  if (s.note >= 0) moves.push('n' + s.note);
  return moves;
}
const isWrong = (l, s) => s.failed;
const pairName = p => p.map(i => i + 1).join(' ↔ ');
const summary = (l, s) => t('answer', { a: s.box + 1, b: s.seat + 1 });
const hint = (l, s) => {
  if (s.reveal) return 'n' + l.secret;
  const pair = solve(l)[0],
    missing = pair.find(i => !s.pair.includes(i));
  return missing == null ? 'go' : 'a' + missing;
};
function widget(a) {
  if (a !== 'case' || code !== -2 || !complete()) return false;
  replayCase();
  return true;
}
const numberKey = (i, shift) => (state.reveal && (state.box < 0 || shift) ? 'b' + i : 'a' + i);
function statusLine(l, s) {
  if (cue) {
    if (s.reveal) return t('answer', { a: options(l)[l.secret][0] + 1, b: options(l)[l.secret][1] + 1 });
    return t('show') + ' · ' + pairName(solve(l)[0]);
  }
  if (s.failed && !s.reveal) {
    const f = forecast(l, s.pair);
    const i = f.repeat.indexOf(true),
      j = f.table.indexOf(f.table[i], i + 1);
    return t('collision', { a: 'ABCD'[i], b: 'ABCD'[j] });
  }
  if (s.failed) return t('nope');
  if (s.note !== -1)
    return (
      'ABCD'[s.note] +
      ' · ' +
      t('answer', { a: options(l)[s.note][0] + 1, b: options(l)[s.note][1] + 1 }) +
      '\n' +
      (s.reveal
        ? t('identify')
        : s.pair.length === 2
          ? t('compare')
          : s.pair.length
            ? t('second')
            : t('first'))
    );
  if (s.reveal) return t('identify');
  if (l.mute != null) return t('silent', { n: l.mute + 1 });
  if (s.pair.length === 2) return t('compare');
  return t(s.pair.length ? 'second' : 'first');
}
function commands(l, s) {
  const ready = !s.failed && (s.reveal ? s.box >= 0 && s.seat >= 0 : s.pair.length === 2);
  return (
    control('inspect', t('notebook')) +
    control(
      'go',
      s.reveal ? t('answerGo') : t('swap') + (s.pair.length ? ' ' + pairName(s.pair) : ''),
      true,
      !ready,
      cue === 'go' ? 'cue' : '',
    )
  );
}
function query(k) {
  return t('q' + k);
}
function bubble(q, b, x, y, width) {
  const str = query(q),
    h = 46;
  let text = label(
    -11,
    0,
    str,
    Math.max(
      11.9,
      Math.min(19, (width - 32) / Math.max(2, str.length * (/[\u3000-\uffff]/.test(str) ? 1 : 0.64))),
    ),
    K,
  );
  return group(
    x,
    y,
    path(
      `M${-width / 2 + 8} -23H${width / 2 - 8}q8 0 8 9v26q0 9 -9 9H6l-7 8 -6 -8H${-width / 2 + 9}q-9 0 -9 -10V-14q0 -9 8 -9Z`,
      b ? '#e3efd7' : '#fbe8d8',
      b ? '#82a370' : '#cf9c7c',
      1.45,
    ) +
      text +
      verdict(width / 2 - 15, 0, b, 0.91),
  );
}
function render(l, s) {
  const seatDy = extension * 0.23,
    chestDy = extension * 0.57;
  const n = l.q.length,
    x = i => 210 + ((i - (n - 1) / 2) * 405) / n,
    z = n === 4 ? 1.16 : 1;
  const worlds = options(l),
    f = forecast(l, s.pair),
    bits = s.reveal ? f.table[l.secret] : l.bits,
    win = done(l, s);
  let h = '',
    nodes = '',
    touch = '';
  const compare = s.pair.length === 2;
  for (let i of seats(l)) {
    let k = s.reveal && s.pair.includes(i) ? s.pair.find(j => j !== i) : i;
    const selected = s.reveal ? s.seat === i : s.pair.includes(i);
    if (selected) h += rect(x(i) - 36 * z, 46, 72 * z, 138 + seatDy, '#ffedc9', 15, '#c58135', 2.2);
    if (extension > 50 && !selected) h += dashed('M' + x(i) + ' 61V' + (61 + seatDy), Line, 1.3);
    h += bubble(l.q[k], +bits[i], x(i), 29, 405 / n - 5);
    if (compare && s.note !== -1) h += verdict(x(i) + 26, 73, +f.table[s.note][i], 0.8);
    if (s.note !== -1) {
      const [box, lie] = worlds[s.note];
      if (i === box) h += rect(x(i) - 34 * z, 189 + chestDy, 68 * z, 64, '#ffebae', 10, Line);
      if (i === lie) h += rect(x(i) - 34 * z, 87 + seatDy, 68 * z, 98, '#ffe0ca', 10, A);
    }
    h += seat(x(i), 143 + seatDy, z, selected && s.reveal, i + 1);
    nodes += visitor(k, x(i), 143 + seatDy, z, win ? 1 : selected ? 1 : 0, selected ? 5 : 0, `id="v${i}"`);
    if (l.mute === i && !s.reveal) nodes += hush(x(i) + 28, 146 + seatDy, 0.99);
    if (selected && !s.reveal)
      nodes += dot(x(i) - 28, 82, 12, M, W) + label(x(i) - 28, 82, s.pair.indexOf(i) + 1, 16, W);
    if (!win)
      touch += tap(
        'a' + i,
        x(i),
        94 + seatDy / 2,
        405 / n - 3,
        178 + seatDy,
        t('chair') +
          ' ' +
          (i + 1) +
          ' · ' +
          query(l.q[k]) +
          ' · ' +
          (l.mute === i ? t('extra') : t(+bits[i] ? 'yes' : 'no')),
      );
    h += chest(x(i), 221 + chestDy, z, s.box === i, i + 1, win && s.box === i);
    if (s.reveal && !win)
      touch += tap(
        'b' + i,
        x(i),
        225 + chestDy,
        405 / n - 4,
        74 + extension * 0.2,
        t('box') + ' ' + (i + 1),
      );
    if (win && s.seat === i) nodes += sign(x(i) + 27, 146 + seatDy, false, 1.21);
  }
  const name =
    win && l.mute != null ? '✓ ' + collected() : win ? t('clear') : t(compare ? 'after' : 'possible');
  h += group(
    0,
    extension * 0.83,
    line('M14 272H117M303 272H406', '#ccb590', 1.3) + label(210, 271, name, 17, M),
  );
  let w = 401 / worlds.length;
  for (let [i, [b, c]] of worlds.entries()) {
    const on = s.note === i,
      right = win && i === l.secret,
      wrong = s.failed && !s.reveal && f.repeat[i];
    const g =
      rect(
        3 - w / 2,
        -37,
        w - 6,
        74,
        right ? '#deebd0' : wrong ? '#fae0ca' : on ? '#fff0c8' : '#fffaf0',
        12,
        on ? '#bc7428' : wrong ? '#a84c34' : Line,
        on || right ? 2.6 : 1.5,
      ) +
      label(15 - w / 2, -16, 'ABCD'[i], 16, M) +
      (l.mute != null && hearings[id]?.closed & (1 << i) ? sign(13 - w / 2, -34, true, 0.74) : '') +
      group(
        -10,
        -15,
        rect(-14, -12, 28, 26, wash('bread'), 4) + rect(-16, -15, 32, 7, Y, 3) + label(0, 3, b + 1, 18),
      ) +
      group(
        25,
        -13,
        rect(-12, -18, 24, 23, wash('bread'), 5) +
          rect(-16, 4, 32, 5, '#dba472', 2) +
          line('M-11 9v5M11 9v5', K, 3) +
          label(0, -6, c + 1, 17),
      ) +
      (compare
        ? s.reveal || on || s.failed || (index < 3 && code === -1)
          ? stripBits(f.table[i], 0, 15, worlds.length === 4 ? 0.96 : 1.14)
          : label(0, 14, '?  ?  ?', 19, M)
        : stripBits(l.bits, 0, 15, 0.93));
    const u = 210 + (i - (worlds.length - 1) / 2) * w;
    const icon = worlds.length === 4 ? group(0, 0, g, 0.97) : g;
    h += win
      ? group(u, 325 + extension, icon)
      : tap('n' + i, u, 325 + extension, w - 5, 78, t('answer', { a: b + 1, b: c + 1 }), icon);
  }
  return h + nodes + touch;
}
let exercise;
function evidenceBoard(l) {
  const { pair, mask, limit } = exercise;
  const ready = pair.length === 2;
  const report = ready && testimony(l, pair, mask);
  const solved = ready && report.groups === report.table.length && report.positions.length === limit;
  const pick = (kind, i, pressed, off = false) =>
    '<button type="button" data-' + kind + '="' + i + '" aria-pressed="' + !!pressed +
    '" aria-label="' + attr(t('chair') + ' ' + (i + 1)) + '"' +
    (off ? ' disabled' : '') + '>' + (i + 1) + '</button>';
  const selectors = seats(l).map(i => pick('switch', i, pair.includes(i))).join('');
  const grid = seats(l).map(i => {
    const on = ready && report.positions.includes(i);
    return pick('listen', i, on, !ready || i === l.mute);
  }).join('');
  const worlds = options(l);
  const body = worlds.map((w, row) => {
    const line = seats(l).map(i => !ready || !report.positions.includes(i)
      ? '<span>' + (i === l.mute ? '×' : '·') + '</span>'
      : report.table[row][i] === '1' ? '<b class="yes" aria-label="' + t('yes') + '">✓</b>'
      : '<b class="no" aria-label="' + t('no') + '">✕</b>').join('');
    const duplicate = ready && report.sameAs[row] >= 0;
    return '<div class="witness-row' + (duplicate ? ' duplicate' : '') + '"><b title="' +
      attr(t('answer', { a:w[0]+1, b:w[1]+1 })) + '">' + 'ABCD'[row] + '</b>' + line + '</div>';
  }).join('');
  return '<strong>' + t('evidence') + '</strong><p>' + t('fewest', { n: limit }) + '</p>' +
    '<div class="witness-row"><b aria-label="' + t('swap') + '">⇄</b>' + selectors + '</div>' +
    '<div class="witness-row"><b>?</b>' + grid + '</div>' + body +
    '<div class="witness-end"><span role="status">' + (solved ? '✓ ' : '') +
    t('difference', { n: ready ? report.groups : 1, m: worlds.length }) + '</span>' +
    control('usePair', t('selectPair'), true, !solved) + '</div>';
}
function editEvidence(d) {
  const part = d.switch != null ? 'switch' : 'listen';
  const i = +d[part];
  if (!seats(l).includes(i)) return;
  if (part === 'switch') {
    const { pair } = exercise;
    exercise.pair = pair.includes(i) ? pair.filter(j => j !== i) :
      pair.length === 2 ? [i] : [...pair, i].sort();
    exercise.mask = 0;
    exercise.selected = [];
  } else if (i !== l.mute && exercise.pair.length === 2) {
    const { selected, limit } = exercise;
    if (selected.includes(i)) selected.splice(selected.indexOf(i), 1);
    else {
      if (selected.length === limit) selected.shift();
      selected.push(i);
    }
    exercise.mask = selected.reduce((mask, n) => mask | (1 << n), 0);
  }
  el('evidence').innerHTML = evidenceBoard(l);
  el('evidence').querySelector('[data-' + part + '="' + i + '"]')?.focus({preventScroll:true});
}
function inspect(l, s) {
  const worlds = options(l);
  let h =
    '<p>' +
    t('guide') +
    '</p><div class="panel">' +
    mini(182, 33, stripBits(l.bits, 91, 17, 1.38)) +
    '</div>';
  if (!s.reveal && exercise.limit) {
    h = '<section id="evidence" style="--seats:' + l.q.length + '">' + evidenceBoard(l) + '</section>' + h;
  }
  const groups = [...(s.pair.length === 2 ? [s.pair] : []), ...s.log.filter(() => !s.reveal)];
  for (let pair of new Map(groups.map(p => [p.join(''), p])).values()) {
    const u = forecast(l, pair);
    h +=
      '<h3>' +
      pairName(pair) +
      '</h3><div class="legend">' +
      worlds
        .map(
          ([b, c], i) =>
            '<div class="panel">' +
            'ABCD'[i] +
            ' · ' +
            t('answer', { a: b + 1, b: c + 1 }) +
            mini(
              150,
              34,
              stripBits(u.table[i], 75, 17, 1.24) + (u.repeat[i] ? sign(139, 16, false, 0.82) : ''),
            ) +
            '</div>',
        )
        .join('') +
      '</div>';
  }
  return h + rules(l) + (l.mute != null ? '<p>' + t('silent', { n: l.mute + 1 }) + '</p>' : '');
}
function rules(l) {
  return (
    '<div class="legend">' +
    [...new Set(Array.from(l.q))]
      .map(
        q =>
          '<div class="panel"><b>' +
          query(q) +
          '</b><small>' +
          t('r' + q) +
          '</small>' +
          mini(
            144,
            40,
            loop(
              5,
              i =>
                dot(i * 28 + 16, 15, 10, speech(q, 2, i) ? M : '#eee3ce', Line, 1.15) +
                (speech(q, 2, i) ? sign(i * 28 + 16, 15, true, 0.72) : '') +
                (i === 2 ? arrow(72, 33, -90, K, 0.45) : ''),
            ),
          ) +
          '</div>',
      )
      .join('') +
    '</div>'
  );
}
function guide(l) {
  return (
    '<article>' +
    mini(80, 70, seat(40, 38, 0.9, true, 1) + visitor(0, 40, 38, 0.8) + sign(65, 48, false, 0.81)) +
    t('guide') +
    '</article><article>' +
    mini(80, 66, chest(22, 34, 0.51, false, 2) + seat(61, 38, 0.52, false, 1)) +
    t('logic') +
    '</article>' +
    rules(l) +
    '<p>' +
    t('identify') +
    '</p>'
  );
}
function sequence(l, before, after, a) {
  if (a !== 'go' || after.failed) return false;
  if (before.reveal) return false;
  const [i, j] = after.pair,
    dx = ((j - i) * 405) / l.q.length,
    z = l.q.length === 4 ? 1.16 : 1;
  const x = k => 210 + ((k - (l.q.length - 1) / 2) * 405) / l.q.length;
  return animate(
    690,
    t('swap') + ' ' + pairName(after.pair),
    () => {
      board.innerHTML = defs + render(l, before);
    },
    p => {
      const y = Math.sin(p * Math.PI),
        u = (1 - Math.cos(Math.PI * p)) / 2;
      for (let [k, d] of [
        [i, 1],
        [j, -1],
      ])
        el('v' + k)?.setAttribute(
          'transform',
          `translate(${x(k) + d * dx * u} ${143 + extension * 0.23 - d * 46 * y}) rotate(${11 * d * y}) scale(${z})`,
        );
    },
  );
}

function hush(x, y, z = 1) {
  return group(
    x,
    y,
    dot(0, 0, 14, '#dce9e6', '#426b74', 1.5) +
      path('M-9 -3H-5L0 -8V8L-5 3H-9Z', '#417183', N) +
      line('M3 -3L8 3M3 3L8 -3', '#9a492f', 2),
    z,
  );
}
function verdict(x, y, b, z = 1, back = true) {
  return Number.isNaN(+b) ? hush(x, y, z * 0.84) : sign(x, y, +b, z, back);
}
function extraGuide(l) {
  return (
    '<article>' +
    mini(86, 79, seat(39, 44, 0.92, false, l.mute + 1) + visitor(0, 39, 44, 0.82) + hush(66, 47, 1.03)) +
    t('muteRule') +
    '</article><p>' +
    t('twinCases') +
    '</p><p>' +
    t('againCase') +
    '</p>'
  );
}
let caseStorage;
const hearings = savedCases();
function savedCases() {
  try {
    caseStorage = window.BooplandPuzzleSaves.hearings();
    const data = JSON.parse(caseStorage.getItem('boopland-' + scope + '-hearings') || '{}');
    return window.BooplandPuzzleSaves.readHearings(data);
  } catch {
    return {};
  }
}
function archiveCase() {
  try {
    caseStorage.setItem('boopland-' + scope + '-hearings', JSON.stringify(hearings));
    caseStored = true;
  } catch {
    caseStored = false;
  }
}
function replayCase() {
  const n = options(l).length,
    current = hearings[id]?.closed ?? 0;
  let choices = options(l)
    .map((_, i) => i)
    .filter(i => i !== l.secret);
  const unseen = choices.filter(i => !(current & (1 << i)));
  if (unseen.length) choices = unseen;
  hearings[id] = { secret: choices[Math.floor(Math.random() * choices.length)], closed: current };
  archiveCase();
  enter(code, index, true);
}
function caseLevel(puzzle, key = id) {
  const active = hearings[key]?.secret;
  return options(puzzle)[active] ? { ...puzzle, secret: active } : puzzle;
}
function caseWin() {
  const closed = (hearings[id]?.closed ?? 0) | (1 << l.secret);
  hearings[id] = { secret: l.secret, closed };
  archiveCase();
}
function collected() {
  return options(l).filter((_, i) => hearings[id]?.closed & (1 << i)).length + ' / ' + options(l).length;
}

const el = id => document.getElementById(id),
  t = (k, v) => window.BooplandI18n.t(scope + '.' + k, v);
const board = el('board'),
  dialog = document.querySelector('dialog');
const key = 'boopland-' + scope + '-1',
  feed = window.BooplandFeed;
let caseStored = true;
let storage,
  saved = {},
  local = true;
try {
  storage = window.BooplandPuzzleSaves.series(160);
  saved = JSON.parse(storage.getItem(key) || '{}') ?? {};
} catch {
  local = false;
}
const validCode = x => Number.isInteger(x) && x >= 0 && x <= 999;
const packCode = x => String(x).padStart(3, '0');
const uid = (c, i) => (c === -1 ? 'm' : c === -2 ? 'v' : packCode(c)) + '.' + i;
function cleanMap(map, validate) {
  if (!map || typeof map !== 'object') return {};
  return Object.fromEntries(
    Object.entries(map).filter(([k, v]) => /^(m|v|\d{3})\.\d{1,2}$/.test(k) && validate(v)),
  );
}
const stars = cleanMap(saved.stars, x => [1, 2, 3].includes(x));
const progress = cleanMap(saved.progress, x => Array.isArray(x?.actions));
const today = () => {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % 1000;
};
let lastBase = Number.isInteger(saved.lastBase) && levels[saved.lastBase] ? saved.lastBase : 0,
  lastFolio = Number.isInteger(saved.lastFolio) && chapters[saved.lastFolio] ? saved.lastFolio : 0;
const pageSize = () => (code === -2 ? 12 : 15);
let extension = 0;
function resizeBoard() {
  const { width, height } = board.getBoundingClientRect();
  extension = Math.max(0, Math.min(170, Math.round((420 * height) / (width || 1)) - 370));
  board.setAttribute('viewBox', '0 0 420 ' + (370 + extension));
}
let code = -1,
  index = 0,
  deck,
  l,
  state,
  record,
  id,
  earned = 0,
  motion,
  popup = '',
  cue = '',
  view = -1,
  padCode = today(),
  bookPage = 0;
const complete = () => done(l, state);
const score = () => 1 + Number(!record.hint) + Number(!record.fault);
const total = (c = code) =>
  Object.entries(stars)
    .filter(([k]) => k.startsWith(c === -1 ? 'm.' : c === -2 ? 'v.' : packCode(c) + '.'))
    .reduce((a, [, v]) => a + v, 0);
const tally = (c = code) =>
  '★ ' + total(c) + ' / ' + (c === -1 ? levels.length * 3 : c === -2 ? chapters.length * 3 : 15);
const filled = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const finished = () => deck.every((_, i) => stars[uid(code, i)]);
function save() {
  const { actions, cursor, hint, fault } = record;
  delete progress[id];
  if (actions.length || hint || fault)
    progress[id] = { actions, cursor, hint, fault, initialFlips: record.states[0].flips };
  while (Object.keys(progress).length > 160) delete progress[Object.keys(progress)[0]];
  try {
    storage.setItem(key, JSON.stringify({ index, code, stars, progress, lastBase, lastFolio }));
    local = true;
  } catch {
    local = false;
  }
}
function enter(c, i, reset = false) {
  cancel();
  dialog.close();
  code = c === -2 ? -2 : validCode(c) ? c : -1;
  deck = code === -1 ? levels : code === -2 ? chapters : series(code);
  index = Number.isInteger(i) && deck[i] ? i : 0;
  if (code === -1) lastBase = index;
  if (code === -2) lastFolio = index;
  l = deck[index];
  id = uid(code, index);
  if (code === -2) l = caseLevel(l);
  record = restore(l, reset ? null : progress[id]);
  state = record.states[record.cursor];
  if (reset) delete progress[id];
  cue = '';
  view = -1;
  earned = complete() ? score() : 0;
  window.BooplandPuzzleSaves.restoreStars(id, earned, record.cursor, progress[id], stars);
  if (code === -2 && earned && record.cursor === progress[id]?.actions.length && !(hearings[id]?.closed & (1 << l.secret))) {
    caseWin();
  }
  save();
  draw();
}
const attr = s => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const control = (a, text, lead = false, disabled = false, cls = '') =>
  `<button data-do="${a}" class="${lead ? 'lead primary ' : ''}${cls}" ${disabled ? 'disabled' : ''}>${text}</button>`;
function draw() {
  const old = document.activeElement,
    focus = old?.dataset.a,
    doBtn = old?.dataset.do;
  el('page').textContent = index + 1 + ' / ' + deck.length;
  el('levels').setAttribute('aria-label', t('map') + ' ' + el('page').textContent);
  el('folio').textContent = t(code === -2 ? 'baseBook' : 'extra');
  el('folio').className = code === -2 ? 'active' : '';
  el('folio').setAttribute(
    'aria-label',
    t(code === -2 ? 'baseBook' : 'extra') + ' · ' + tally(code === -2 ? -1 : -2),
  );
  el('series').className = code < 0 ? '' : 'active';
  el('series').textContent = code < 0 ? t('series') : '#' + packCode(code);
  el('series').setAttribute('aria-label', t('series') + ' ' + el('series').textContent);
  el('best').textContent = stars[id] ? filled(stars[id]) : '0 / 3';
  el('best').parentNode.querySelector('i').hidden = !!stars[id];
  el('hint').disabled = complete() || !!motion;
  el('undo').disabled = record.cursor === 0;
  el('redo').disabled = record.cursor === record.actions.length;
  el('undo').className = cue === 'undo' ? 'cue' : '';
  el('hint').className = record.hint ? 'used' : '';
  el('hint').title = record.hint ? t('helped') : t('hint');
  resizeBoard();
  board.innerHTML = defs + render(l, state);
  board.style.pointerEvents = motion ? 'none' : '';
  el('message').className = isWrong(l, state) ? 'warn' : '';
  el('message').textContent = complete()
    ? (finished() ? t('complete') : t('clear')) + '  ' + filled(earned) + '\n' + summary(l, state)
    : statusLine(l, state);
  el('actions').innerHTML = complete()
    ? control('inspect', t('review')) +
      (code === -2 ? control('case', t('reopen')) : control('replay', t('replay'))) +
      control('next', index + 1 === deck.length ? t('map') : t('next'), true)
    : commands(l, state);
  if (focus) board.querySelector('[data-a="' + focus + '"]')?.focus({ preventScroll: true });
  if (doBtn)
    el('actions')
      .querySelector('[data-do="' + doBtn + '"]')
      ?.focus({ preventScroll: true });
}
function showMove(a) {
  if (motion || complete()) return;
  const prev = state,
    s = play(l, prev, a);
  if (!s) return;
  if (record.cursor >= 250) {
    // Compact the distant prefix into a legal sequence reaching the same position.
    const prefix = compress(l, record.states[128]);
    const actions = prefix.concat(record.actions.slice(128, record.cursor));
    const initialFlips = (record.states[128].flips ?? 0) - prefix.filter(a => a[0] === 'a').length;
    record = restore(l, { ...record, actions, cursor: actions.length, initialFlips });
  }
  cue = '';
  view = typeof keepView === 'function' ? keepView(prev, a) : -1;
  record.actions.splice(record.cursor, Infinity, a);
  record.states.splice(++record.cursor, Infinity, s);
  state = s;
  if (a === 'go' && isWrong(l, s)) record.fault = true;
  if (complete()) {
    earned = score();
    if (code === -2) caseWin();
    stars[id] = Math.max(stars[id] || 0, earned);
  }
  save();
  if (!sequence(l, prev, s, a)) draw();
}
function seek(d) {
  const k = record.cursor + d;
  if (k < 0 || k >= record.states.length) return;
  cancel();
  state = record.states[(record.cursor = k)];
  cue = '';
  view = -1;
  if (complete()) earned = score();
  save();
  draw();
}
function cancel() {
  if (motion) {
    cancelAnimationFrame(motion.frame);
    motion = null;
  }
}
function finish() {
  cancel();
  draw();
}
function animate(duration, caption, setup, update) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  cancel();
  motion = { elapsed: 0 };
  board.style.pointerEvents = 'none';
  el('hint').disabled = true;
  el('undo').disabled = !record.cursor;
  el('redo').disabled = true;
  el('message').textContent = caption;
  el('message').className = '';
  el('actions').innerHTML = control('skip', t('skip'));
  setup();
  function frame(now) {
    if (!motion) return;
    if (motion.last) motion.elapsed += Math.min(100, now - motion.last);
    motion.last = now;
    if (motion.elapsed >= duration) {
      finish();
      return;
    }
    update(motion.elapsed / duration);
    motion.frame = requestAnimationFrame(frame);
  }
  motion.resume = () => {
    motion.last = 0;
    motion.frame = requestAnimationFrame(frame);
  };
  motion.resume();
  return true;
}
function review() {
  for (let i = record.cursor - 1; i >= 0; i--)
    if (record.actions[i] === 'go') {
      if (record.states[i].reveal) continue;
      if (sequence(l, record.states[i], record.states[i + 1], 'go')) return;
    }
  openPanel('inspect');
}
function mapView() {
  const chapter = code < 0 ? bookPage : 0,
    length = code < 0 ? pageSize() : 5;
  const tabs =
    code < 0
      ? '<div class="fold">' +
        loop(
          4,
          i =>
            `<button data-chapter="${i}" aria-pressed="${chapter === i}">${i * length + 1}–${i * length + length}</button>`,
        ) +
        '</div>'
      : '<h3>#' + packCode(code) + '</h3>';
  return (
    tabs +
    '<div class="pages">' +
    loop(length, k => {
      const i = k + chapter * length,
        u = uid(code, i);
      const resume = !stars[u] && window.BooplandPuzzleSaves.canResume(code === -2 ? caseLevel(deck[i], u) : deck[i], progress[u], restore);
      return `<button data-index="${i}" aria-current="${index === i}" data-resume="${resume}">${i + 1}<small>${stars[u] ? filled(stars[u]) : '·'}</small></button>`;
    }) +
    '</div><div class="tally"><strong>' +
    tally() +
    '</strong>' +
    control(code === -1 ? 'series' : 'main', t(code === -1 ? 'series' : 'main')) +
    '</div><p class="muted">' +
    t('stars') +
    '</p>'
  );
}
function seriesView() {
  return (
    '<p>' +
    t('challenge') +
    '</p><div class="tally"><label for="code">' +
    t('code') +
    '</label><input id="code" type="text" inputmode="numeric" maxlength="3" autocomplete="off" value="' +
    packCode(padCode) +
    '"></div><strong id="packStars">' +
    tally(padCode) +
    '</strong><div class="tally">' +
    control('today', t('today')) +
    control('shuffle', t('shuffle')) +
    control('play', t('start'), true) +
    '</div>' +
    control('main', t('main') + ' · ' + tally(-1))
  );
}
function bookIntro() {
  return (
    '<div class="tally"><strong>' +
    t('extra') +
    ' · ' +
    tally(-2) +
    '</strong></div>' +
    extraGuide(chapters[lastFolio] || chapters[0]) +
    '<div class="tally">' +
    control(
      'openBook',
      t('start') + ' ' + ((chapters[lastFolio] ? lastFolio : 0) + 1) + ' / ' + chapters.length,
      true,
    ) +
    '</div>'
  );
}
// Only a suggested code follows the calendar. Keep typed codes and active packs.
let suggestToday = false;
window.BooplandDay?.onChange(() => {
  if (!dialog.open || popup !== 'series' || !suggestToday) return;
  padCode = today();
  el('code').value = packCode(padCode);
  el('packStars').textContent = tally(padCode);
});
function openPanel(which, refresh = false) {
  if (motion) finish();
  if (!refresh && which === 'map') bookPage = Math.floor(index / pageSize());
  if (!refresh && which === 'series') {
    suggestToday = code < 0;
    padCode = suggestToday ? today() : code;
  }
  if (which === 'inspect' && !refresh) {
    exercise = { pair: state.pair.slice(), mask: 0, selected: [], limit: fewestWitnesses(l) };
  }
  popup = which;
  el('headline').textContent = t(which === 'inspect' ? 'review' : which);
  el('detail').innerHTML =
    (which === 'map'
      ? mapView()
      : which === 'series'
        ? seriesView()
        : which === 'extra'
          ? bookIntro()
          : which === 'help'
            ? (code === -2 ? extraGuide(l) : '') +
              guide(l, state) +
              '<p class="muted">' +
              t('stars') +
              '</p>'
            : inspect(l, state)) +
    (feed || !local || !caseStored ? '<p class="muted">' + (feed?.saveNote || t('session')) + '</p>' : '');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function act(a) {
  if (!a) return;
  if (a === 'undo' || a === 'redo') return seek(a === 'undo' ? -1 : 1);
  if (a === 'reset') return enter(code, index, true);
  if (a === 'skip') return finish();
  if (motion) return;
  if (a === 'openBook') return enter(-2, lastFolio);
  if (a === 'main' && code === -2) return enter(-1, lastBase);
  if (a === 'main')
    return enter(
      -1,
      levels.findIndex((_, i) => !stars[uid(-1, i)]),
    );
  if (a === 'play') {
    if (!validCode(padCode)) return;
    return enter(
      padCode,
      series(padCode).findIndex((_, i) => !stars[uid(padCode, i)]),
    );
  }
  if (a === 'today' || a === 'shuffle') {
    suggestToday = a === 'today';
    padCode = suggestToday ? today() : (Math.floor(Math.random() * 999) + (padCode || 0) + 1) % 1000;
    openPanel('series', true);
    return;
  }
  if (a === 'usePair' && dialog.open && exercise?.pair.length === 2 && !state.reveal) {
    const result = testimony(l, exercise.pair, exercise.mask);
    if (result.groups !== result.table.length || result.positions.length !== exercise.limit) return;
    dialog.close();
    if (!same(state.pair, exercise.pair)) showMove('p' + exercise.pair.join(''));
    el('actions').querySelector('[data-do=go]')?.focus();
    return;
  }
  if (['map', 'help', 'inspect', 'series'].includes(a)) return openPanel(a);
  if (a === 'next') return index + 1 === deck.length ? openPanel('map') : enter(code, index + 1);
  if (a === 'replay') return review();
  if (a === 'hint') {
    if (complete()) return;
    record.hint = true;
    cue = hint(l, state);
    save();
    draw();
    return;
  }
  if (widget(a)) return;
  showMove(a);
}
el('detail').addEventListener('input', e => {
  if (e.target.id !== 'code') return;
  suggestToday = false;
  const raw = e.target.value.trim();
  padCode = /^\d{1,3}$/.test(raw) ? +raw : null;
  el('packStars').textContent = padCode === null ? '—' : tally(padCode);
  el('detail').querySelector('[data-do=play]').disabled = padCode === null;
});
el('detail').addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset;
  if (!d) return;
  if (d.switch != null || d.listen != null) return editEvidence(d);
  if (d.chapter) {
    bookPage = +d.chapter;
    openPanel('map', true);
  } else if (d.index) enter(code, +d.index);
  else if (d.do) act(d.do);
});
el('close').onclick = () => dialog.close();
dialog.addEventListener('click', e => {
  if (e.target === dialog) dialog.close();
});
el('folio').onclick = () => {
  if (code === -2) enter(-1, lastBase);
  else openPanel('extra');
};
el('levels').onclick = () => openPanel('map');
el('help').onclick = () => openPanel('help');
el('series').onclick = () => openPanel('series');
for (let k of ['undo', 'redo', 'reset', 'hint']) el(k).onclick = () => act(k);
el('actions').addEventListener('click', e => act(e.target.closest('button')?.dataset.do));
board.addEventListener('click', e => act(e.target.closest('[data-a]')?.dataset.a));
window.addEventListener('keydown', e => {
  if (dialog.open) {
    if (e.target.id === 'code' && e.key === 'Enter' && !e.repeat) act('play');
    return;
  }
  if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
  let action;
  if ([' ', 'Enter'].includes(e.key)) {
    if (e.target.closest('button,a')) return;
    action = e.target.closest('[data-a]')?.dataset.a || (motion ? 'skip' : complete() ? 'next' : 'go');
  } else if (/^[1-8]$/.test(e.key)) action = numberKey(+e.key - 1, e.shiftKey);
  else action = { z: 'undo', y: 'redo', r: 'reset', h: 'hint', m: 'map', '?': 'help' }[e.key.toLowerCase()];
  if (action) {
    e.preventDefault();
    act(action);
  }
});
window.addEventListener('boopland:languagechange', () => {
  if (motion) cancel();
  draw();
  if (dialog.open) openPanel(popup, true);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (motion) cancelAnimationFrame(motion.frame);
    save();
  } else motion?.resume();
});
window.addEventListener('pagehide', save);
const observer = new ResizeObserver(() => {
  if (!motion && l) {
    const previous = extension;
    resizeBoard();
    if (previous !== extension) board.innerHTML = defs + render(l, state);
  }
});
observer.observe(board.parentElement);
const start = feed?.pick(levels.length);
enter(start == null ? saved.code : -1, start ?? saved.index);

function startDrag(p, element) {
  const key = element.closest('[data-a]')?.dataset.a;
  if (!key?.startsWith('a') || state.reveal) return;
  const i = +key[1];
  return end => {
    const n = l.q.length,
      x = k => 210 + ((k - (n - 1) / 2) * 405) / n;
    const other = Math.max(0, Math.min(n - 1, Math.round((end.x - x(0)) / (405 / n))));
    const node = el('v' + i);
    node.style.translate = end.x - p.x + 'px -15px';
    for (let k = 0; k < n; k++) if (k !== i) el('v' + k).style.translate = k === other ? '0 -9px' : '';
    if (other === i || end.x < 0 || end.x > 420 || end.y > 197 + extension * 0.3) return;
    return () => {
      // One atomic drag selects the pair, without committing the swap.
      showMove('p' + Math.min(i, other) + Math.max(i, other));
    };
  };
}

// A drag is one decision. Keep the pointer on the SVG across child redraws,
// then consume only the synthetic click belonging to that same drag.
let gesture = null,
  dragged = false;
function point(event) {
  const m = board.getScreenCTM();
  if (!m) return null;
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(m.inverse());
}
board.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  dragged = false;
  if (motion || complete() || dialog.open) return;
  const p = point(e),
    start = p && startDrag(p, e.target);
  if (!start) return;
  gesture = { p, start, id: e.pointerId, position: state };
});
board.addEventListener('pointermove', e => {
  if (!gesture || e.pointerId !== gesture.id) return;
  const p = point(e);
  if (!p || motion || state !== gesture.position) return;
  if (!dragged && Math.abs(p.x - gesture.p.x) < 13) return;
  dragged = true;
  if (!board.hasPointerCapture(e.pointerId)) board.setPointerCapture(e.pointerId);
  gesture.finish = gesture.start(p);
});
function dropPointer(e, abort) {
  if (!gesture || e.pointerId !== gesture.id) return;
  const { position, finish } = gesture;
  gesture = null;
  if (!dragged || motion || position !== state) return;
  if (abort || !finish || dialog.open) {
    draw();
    return;
  }
  finish();
}
board.addEventListener('pointerup', e => dropPointer(e, false));
board.addEventListener('pointercancel', e => dropPointer(e, true));
board.addEventListener(
  'click',
  e => {
    if (dragged && e.detail > 0) {
      e.stopImmediatePropagation();
      dragged = false;
    }
  },
  true,
);
