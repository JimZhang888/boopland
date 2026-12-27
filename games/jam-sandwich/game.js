'use strict';
const levels = [
  { w: 5, h: 2, board: 'BSASBTSATB', orders: ['A'], coupons: 1, par: 1 },
  { w: 5, h: 3, board: 'AAAAATAATTTTATA', orders: ['A', 'A', 'A'], coupons: 1, par: 3 },
  { w: 5, h: 3, board: 'STTATTSATTTSSST', orders: ['S', 'A', 'S'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'TATSTTAATSTTATS', orders: ['A', 'A', 'A'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'TATASTSATATSSAT', orders: ['S', 'A', 'S'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'STSSTSSSATTTTST', orders: ['S', 'S', 'S'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'TAATTTSSTTTSTAT', orders: ['A', 'S', 'S'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'TTSTSTATSTTASST', orders: ['A', 'S', 'A'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'SSTAASTATTTTSTT', orders: ['S', 'A', 'S'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'STSTTTSASTTTSAT', orders: ['S', 'A', 'A'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'ASTATSTSSTTSSTT', orders: ['S', 'A', 'S'], coupons: 1, double: false, par: 3 },
  { w: 5, h: 3, board: 'SSASTTSTSTTASAT', orders: ['S', 'S', 'A'], coupons: 1, double: false, par: 3 },
  {
    w: 5,
    h: 5,
    board: 'AXTSRTBSSRRTATTTXABTRASRR',
    orders: ['A', 'A', 'A', 'S', 'S'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'TTSTASATATTTSBTRAART',
    orders: ['A', 'A', 'S', 'A'],
    coupons: 1,
    double: false,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'TBTTSRSRRRTXASRTATTARRBRT',
    orders: ['A', 'B', 'S', 'S'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'TRSRRTXATRRSRRRTBBTT',
    orders: ['A', 'S', 'B', 'S'],
    coupons: 1,
    double: false,
    par: 4,
  },
  {
    w: 5,
    h: 4,
    board: 'BASSTRRBRBRSARTRARBR',
    orders: ['A', 'B', 'S', 'A'],
    coupons: 0,
    double: false,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'SAATXXBSRATTBTARTSTATXATS',
    orders: ['B', 'A', 'A', 'B'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'STBRAATSTRBTXSTTSTST',
    orders: ['S', 'S', 'B', 'S'],
    coupons: 1,
    double: false,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'SXTRRXXRABTSXBRTTTSTTTBTT',
    orders: ['B', 'S', 'B', 'A', 'S'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'RTTSTTBSSTRARSTTASAT',
    orders: ['A', 'A', 'S', 'S'],
    coupons: 1,
    double: false,
    par: 4,
  },
  {
    w: 5,
    h: 4,
    board: 'TARTTRATSTTAARTRRSRR',
    orders: ['S', 'A', 'A', 'A'],
    coupons: 1,
    double: false,
    par: 4,
  },
  {
    w: 5,
    h: 4,
    board: 'SSRASRRSARXTXARBTSTT',
    orders: ['S', 'A', 'A', 'A'],
    coupons: 1,
    double: false,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'TTARRTTSTSTTBTSRTXBTTSTAT',
    orders: ['A', 'B', 'A', 'S'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'XTTTSTXSBTTXXTSARSTSRAATTBTTRRRASRTT',
    orders: ['S', 'B', 'B', 'S', 'A'],
    coupons: 1,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'RTXXAASTTBTSTSTATARAASRTRAAARA',
    orders: ['A', 'B', 'A', 'S', 'A'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 5,
    board: 'RTSBTRTATXTSRSRTRRTXSTASTBASTX',
    orders: ['S', 'A', 'A', 'S', 'S'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'SSSTXTAATSSTTATBATTRBRRATASBTBTTBTTT',
    orders: ['B', 'A', 'A', 'B', 'A', 'B'],
    coupons: 0,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'RXXBATTRRASRRTTBRRRBAATBTASTRT',
    orders: ['S', 'A', 'B', 'A', 'B'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 5,
    board: 'ASXXTRRASTAATSSBSSRABABRRSRTRT',
    orders: ['B', 'S', 'S', 'A', 'S'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'TRXRBTTSASSTSRXSSTRSRARTTRBAARTXARSR',
    orders: ['S', 'A', 'S', 'S', 'A'],
    coupons: 2,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'RATBAATBTRSSTBATATTAASTTTBRBBR',
    orders: ['S', 'B', 'B', 'B', 'B'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 5,
    board: 'RTTATBTXASTTSTBATRTBBTTTTRSARR',
    orders: ['A', 'B', 'A', 'S', 'A'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'TBTSTTSASSRSTTBBARTTBBTTATRABTARRBRR',
    orders: ['B', 'A', 'A', 'S', 'S'],
    coupons: 0,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'XABTXBRXBBRSSRTATATRBRRRRASBRT',
    orders: ['A', 'B', 'A', 'B', 'B'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 5,
    board: 'SRXTSTRXRSBRRSRSARRRSBBTTXTBTT',
    orders: ['S', 'A', 'B', 'B', 'S'],
    coupons: 1,
    double: false,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'TSSRTATBTSXTRRTRSASSBBTTTRTBBTTXSTAT',
    orders: ['A', 'S', 'B', 'B', 'S', 'S', 'S'],
    coupons: 1,
    double: false,
    par: 7,
  },
  {
    w: 6,
    h: 6,
    board: 'ASASSXTXSBTTSTRXSRASSRBRRBRBSTTTTXAT',
    orders: ['A', 'B', 'B', 'S', 'S', 'A'],
    coupons: 2,
    double: false,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'XTSTTTRTATTBBTRASTRTSSSRTSTTAT',
    orders: ['S', 'S', 'A', 'A', 'A', 'S'],
    coupons: 0,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'XSRBBRRTTSBRXSRRATTRARRSRBBATRRSRRSR',
    orders: ['S', 'A', 'S', 'S', 'A', 'A'],
    coupons: 0,
    double: false,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'XTTSTATTBBTTBBTSTRRTBBTRTTATST',
    orders: ['B', 'S', 'S', 'B', 'B', 'B'],
    coupons: 1,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'TBXTASTTBTATRBRRSTTBTBTTTXSATRTABABT',
    orders: ['B', 'S', 'A', 'B', 'B', 'S', 'A'],
    coupons: 1,
    double: false,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'AXRTRRRTSTSTRSRRSRTASSBTRBRTRT',
    orders: ['B', 'S', 'S', 'S', 'B', 'S'],
    coupons: 0,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'XATARSXSTXSARTTRSRTBBBATRXRRSTRATBTT',
    orders: ['S', 'A', 'A', 'B', 'S', 'A'],
    coupons: 2,
    double: false,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'STTBRATXBTTBTASRBTRASBTRTSTASR',
    orders: ['S', 'B', 'B', 'B', 'A', 'B'],
    coupons: 1,
    double: false,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'TTTRXXTTTBASTRSTBTSTBBATRARATRTATSST',
    orders: ['B', 'B', 'A', 'S', 'A', 'A'],
    coupons: 1,
    double: false,
    par: 7,
  },
  {
    w: 6,
    h: 6,
    board: 'SSTATRTXTTABSTBSBTRTSTBTRARTATTBSBTT',
    orders: ['A', 'B', 'B', 'S', 'B', 'A', 'A'],
    coupons: 0,
    double: false,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'BRRTXTTSATSSRBTXBSTTTATTRRASRT',
    orders: ['A', 'A', 'B', 'S', 'A', 'B'],
    coupons: 1,
    double: false,
    par: 6,
  },
];
const catalogId = 450;
const extraLevels = [
  {
    w: 5,
    h: 4,
    board: 'XSTTASTSTBTRXBRRBARR',
    orders: ['AB', 'B', 'S', 'S'],
    coupons: 1,
    double: true,
    par: 4,
  },
  {
    w: 5,
    h: 4,
    board: 'RTBBTTTTATXRSARSTATT',
    orders: ['SA', 'A', 'A', 'B'],
    coupons: 1,
    double: true,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'TTSXTTSBRRRTBSRTBTTTRBRSR',
    orders: ['B', 'B', 'B', 'S', 'BS'],
    coupons: 0,
    double: true,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'STBBTRTXBSSRARTRABRT',
    orders: ['AB', 'A', 'B', 'B'],
    coupons: 1,
    double: true,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'RXATRTRAXXTSTSTTSTRTTRSAR',
    orders: ['AS', 'S', 'A', 'AS'],
    coupons: 1,
    double: true,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'RBTSTSTATXTRXSTTSBTR',
    orders: ['A', 'BS', 'S', 'B'],
    coupons: 1,
    double: true,
    par: 4,
  },
  {
    w: 5,
    h: 4,
    board: 'SBTSTATBTXTTSTBRABRT',
    orders: ['S', 'B', 'BA', 'B'],
    coupons: 0,
    double: true,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'BXBTTABRSSRBSRBTRTSTRTATT',
    orders: ['A', 'S', 'S', 'SB'],
    coupons: 1,
    double: true,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'TXTRSRXABRRBRBTTRART',
    orders: ['B', 'A', 'AB', 'B'],
    coupons: 1,
    double: true,
    par: 4,
  },
  {
    w: 5,
    h: 5,
    board: 'TSTTTTSBXSTBBTTRBRTXTAABT',
    orders: ['B', 'BA', 'B', 'BS', 'S'],
    coupons: 0,
    double: true,
    par: 5,
  },
  {
    w: 5,
    h: 4,
    board: 'TSTSRTSBATRBBBTTSTSR',
    orders: ['AB', 'S', 'BS', 'B'],
    coupons: 1,
    double: true,
    par: 4,
  },
  {
    w: 5,
    h: 4,
    board: 'RSTBRTSSTSTBSATTXATT',
    orders: ['A', 'BS', 'S', 'B'],
    coupons: 1,
    double: true,
    par: 4,
  },
  {
    w: 6,
    h: 6,
    board: 'AXTXXRRSSRRTBRTBSBRTXBATTTSTTTRBSAAR',
    orders: ['AS', 'B', 'AB', 'S', 'S'],
    coupons: 2,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'BSTSRSSSTSRRXBATTRBTATTRTTBSBT',
    orders: ['BS', 'A', 'BA', 'S', 'S'],
    coupons: 0,
    double: true,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'RBSTXXATXARXRRXSXTTTSATABTSTRTTTBTBT',
    orders: ['S', 'B', 'AB', 'A', 'SB'],
    coupons: 2,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'RXARRSTTTAARBRARBTRTXBTRTSSSAT',
    orders: ['B', 'A', 'AS', 'B', 'A'],
    coupons: 1,
    double: true,
    par: 5,
  },
  {
    w: 6,
    h: 5,
    board: 'RRBBSTTABBSSTTSSATTRARTRTXRRBR',
    orders: ['A', 'S', 'B', 'BA', 'SB'],
    coupons: 1,
    double: true,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'SBRAABTTRTSTSXTAARSRBBRTTTAASTSTXBST',
    orders: ['SB', 'S', 'SA', 'B', 'A', 'A'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'STTRSTSSABTTRBRSTBTTAATBTBTXAT',
    orders: ['B', 'A', 'AB', 'AS', 'S'],
    coupons: 1,
    double: true,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'RTRRSATXSTTRTRTASSTSBTATTXTSRTRBSRST',
    orders: ['SB', 'S', 'B', 'AS', 'A'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'SABTTSTSRBSRXTRBRTRSSRRATXBBST',
    orders: ['B', 'S', 'B', 'BS', 'B'],
    coupons: 1,
    double: true,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'TRTTTBSXSRTRSTASATRTXBTBRASBTRRATTAT',
    orders: ['B', 'A', 'SA', 'S', 'A'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'RTSTATTSSRTXSXATSTRSSABRTRTAAT',
    orders: ['A', 'SA', 'S', 'SA', 'S'],
    coupons: 1,
    double: true,
    par: 5,
  },
  {
    w: 6,
    h: 6,
    board: 'RXATABTARSRRRTRBRSATSSTSRTASSTTTXBAT',
    orders: ['BA', 'AS', 'S', 'S', 'B', 'A'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 5,
    board: 'BATASRTXRRBTRARSRTTTTSRRTATBST',
    orders: ['A', 'S', 'S', 'B', 'AS', 'SB'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'BTSTTSSSRRTSTRAABXATXTSTRTBATTTXASBT',
    orders: ['S', 'AB', 'AS', 'A', 'S', 'S'],
    coupons: 2,
    double: true,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'XBRRTRRTTSBTSBBTATSRRXARTATTST',
    orders: ['A', 'S', 'BS', 'A', 'A', 'B'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'RXSRSBBSBBRTRATBTTRABASTTTXTBTTRSBRT',
    orders: ['B', 'BS', 'A', 'BA', 'SB', 'S'],
    coupons: 2,
    double: true,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'TSTSRATABRTBTBTRRBRRSRTSRXARBR',
    orders: ['B', 'B', 'S', 'A', 'BA', 'S'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'TSTTSATXRABSRABTATTSTXATTAAASTRBSRTT',
    orders: ['SB', 'A', 'S', 'A', 'BA', 'B', 'A'],
    coupons: 1,
    double: true,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'SSTSTXSXTRATTXSTTRRTABSRTBRTAT',
    orders: ['A', 'A', 'S', 'S', 'SB', 'B'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'RXSTBRARABSRBXTRBTTRRSTTTSABRTTATSST',
    orders: ['B', 'S', 'A', 'BS', 'S', 'SA'],
    coupons: 1,
    double: true,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'XBTATBATASTSTTASTRTTSBTATXBTST',
    orders: ['S', 'B', 'A', 'SA', 'S', 'B'],
    coupons: 1,
    double: true,
    par: 6,
  },
  {
    w: 6,
    h: 6,
    board: 'BTSSTRARBARASTXTBTSTABBTTTBSSTTATSAT',
    orders: ['AS', 'AS', 'B', 'B', 'S', 'AB'],
    coupons: 1,
    double: true,
    par: 7,
  },
  {
    w: 6,
    h: 6,
    board: 'TTABTRXTSRXTBBTBTSRAAATTTBTRRARRXRSR',
    orders: ['B', 'A', 'S', 'B', 'A', 'BS', 'AB'],
    coupons: 1,
    double: true,
    par: 7,
  },
  {
    w: 6,
    h: 5,
    board: 'BRBTXTTBTRBARXSSTBRBBSRSRBRTAT',
    orders: ['A', 'S', 'B', 'BS', 'S', 'B'],
    coupons: 1,
    double: true,
    par: 6,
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

const boot = l => ({ row: l.board, order: 0, coupons: l.coupons });
const stamp = s => s.row + '/' + s.order + '/' + s.coupons;
const done = (l, s) => s.order === l.orders.length && s.coupons >= 0;
const toast = v => v === 'T' || v === 'R';
function options(l, s) {
  const a = {};
  if (s.coupons < 0 || done(l, s)) return a;
  for (let p = 0; p < s.row.length; p++) {
    if (!toast(s.row[p])) continue;
    let q = p + 1;
    for (; q % l.w && q < s.row.length && 'ABSX'.includes(s.row[q]); q++) {}
    if (q % l.w === 0 || q <= p + 1 || s.row[p] !== s.row[q]) continue;
    const inside = s.row.slice(p + 1, q),
      wants = l.orders[s.order],
      row = [...s.row];
    const ok = wants === '*' || [...wants].every(k => inside.includes(k));
    for (let x = p; x <= q; x++) for (let i = x; i >= 0; i -= l.w) row[i] = i < l.w ? '.' : s.row[i - l.w];
    a['s' + p + '_' + q] = {
      row: row.join(''),
      order: s.order + Number(ok),
      coupons: s.coupons - Number(inside.includes('X')),
    };
  }
  return a;
}
const hasVariant = l => l.double === true;
const pair = k => k.slice(1).split('_').map(Number);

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

function toastArt(x, y, z = 1, dark = false) {
  const c = dark ? '#974622' : '#d0823f',
    f = dark ? '#db9651' : wash('bread');
  let v =
    shadow(0, 30, 36) +
    path(
      'M-25 -8C-43 -19 -24 -36 -11 -31Q0 -36 11 -31C27 -35 40 -20 26 -9L26 22Q25 30 17 30H-17Q-27 30 -26 21Z',
      c,
    );
  v +=
    path(
      'M-21 -11Q-32 -16 -24 -23T-8 -26Q2 -31 11 -26Q24 -27 26 -20Q27 -15 20 -11L20 20Q20 25 14 24L-17 24Q-22 24 -21 17Z',
      f,
      '#ad682e',
      1.4,
    ) +
    line('M-18 -18q2 -3 6 -3m-4 33v5m20 -39h7', I, 1.8) +
    face(-1, 0, 1.05);
  v += loop(dark ? 8 : 4, i =>
    group((i % 4) * 10 - 14, i > 3 ? 14 : -15, ellipse(0, 0, 2.7, 1.5, dark ? I : '#dba55e', N), 1, i * 44),
  );
  return group(x, y, v, z);
}
const leaves = (x, y, z = 1) =>
  group(
    x,
    y,
    path(
      'M0 -1Q-20 -12 -23 -2L-12 0 -19 10Q-9 13 -4 6L0 14 8 4Q16 10 23 4L15 -2 23 -6Q14 -10 4 -3L5 -12 1 -11Z',
      wash('mint'),
    ),
    z,
  );
function fruit(kind, x, y, z = 1) {
  if (kind === '.') return '';
  if (toast(kind)) return toastArt(x, y, z, kind === 'R');
  let v = shadow(0, 26, 28);
  if (kind === 'S') {
    v += path('M-25 -9C-24 -28 26 -28 26 -7Q21 17 1 28Q-21 17 -25 -9Z', wash('apple'));
    v +=
      leaves(0, -17, 1.03) +
      loop(10, i =>
        group(
          i < 4 ? -16 + i * 10 : i < 7 ? -12 + (i - 4) * 12 : i === 9 ? 0 : -6 + (i - 7) * 12,
          i < 4 ? -4 : i < 7 ? 4 : i === 9 ? 18 : 12,
          ellipse(0, 0, 1.35, 2.7, '#fee48c', N),
          1,
          -17 + i * 6,
        ),
      );
  } else if (kind === 'B') {
    v +=
      leaves(-4, -17, 0.79) +
      [
        [-11, -5],
        [10, -6],
        [1, 11],
      ]
        .map(([a, b]) =>
          group(
            a,
            b,
            dot(0, 0, 15, '#666e9a', '#4e5177') +
              ellipse(4, -4, 9, 7, '#8d98be', N) +
              star(0, -3, 0.43, '#4e5177', '#535079') +
              dot(-7, -7, 2.5, '#ccd0e2'),
          ),
        )
        .join('');
  } else if (kind === 'A') {
    v +=
      path('M0 -16Q-27 -28 -25 0Q-18 31 -1 23Q16 30 24 1Q27 -28 0 -16Z', wash('mint')) +
      line('M-1 -12Q2 -25 -4 -31', K, 3) +
      path('M1 -23Q19 -38 22 -24Q10 -16 1 -23Z', M) +
      line('M-18 -4Q-18 -10 -13 -11', W, 3.8);
  } else if (kind === 'X')
    v +=
      path('M-21 21Q-5 15 -3 -7C-3 -26 29 -26 22 -2Q12 23 -21 21', wash('apple')) +
      leaves(11, -16, 0.7) +
      line('M3 -6Q4 6 -8 13', I, 2) +
      badge(-14, -11, '!', A, 0.82);
  return group(x, y, v, z);
}
function coupon(x, y, z = 1) {
  return group(
    x,
    y,
    path('M-27 -14H27V-5Q15 0 27 5V14H-27V5Q-17 1 -27 -5Z', wash('cheddar')) +
      dashed('M13 -11V10', K, 1.4) +
      star(-6, 0, 0.61, I, '#ac7942'),
    z,
    -6,
  );
}
const fit = l => boardFit(l, 374, 274, 231, 82);
let breadA = -1;
const alternateTip = () => breadA !== -1;
const cuts = () => Object.keys(valid).filter(k => breadA < 0 || pair(k).includes(breadA));
function clearSelection() {
  breadA = -1;
}
function selectStack(p) {
  if (!toast(S.row[p])) return;
  breadA = breadA === p ? -1 : p;
  cue = null;
  draw();
}
function leadHint(k) {
  breadA = pair(k)[0];
}
function replayPaint(l, s) {
  const item = breadA;
  breadA = -1;
  try {
    return paint(l, s);
  } finally {
    breadA = item;
  }
}
function ticket(l, s) {
  const u = Math.min(56, 311 / l.orders.length);
  return (
    loop(l.orders.length, i => {
      const a = l.orders[i],
        on = s.order === i,
        served = s.order > i;
      return group(
        14 + u * (i + 0.5),
        41,
        rect(
          -u * 0.46,
          -31,
          u * 0.92,
          62,
          on ? '#fff1c3' : served ? '#dce4cf' : I,
          9,
          on ? M : Line,
          on ? 2.8 : 1.4,
        ) +
          line('M-12 -25h24', Line, 2.1) +
          (served
            ? badge(0, 1, '✓', M, 1.06)
            : a === '*'
              ? star(0, 0, 1)
              : [...a]
                  .map((v, j) => fruit(v, 0, (j - (a.length - 1) / 2) * 24, a.length > 1 ? 0.47 : 0.74))
                  .join('')) +
          (on ? arrow(0, 37, -90, M, 0.54) : ''),
      );
    }) +
    coupon(364, 29, 0.96) +
    label(365, 61, '× ' + Math.max(0, s.coupons), 21, s.coupons ? K : A)
  );
}
function paint(l, s) {
  const { pt, z, each, u } = fit(l),
    candidates = Object.keys(valid).flatMap(pair);
  let v =
    ticket(l, s) +
    rect(
      210 - (u * l.w) / 2 - 5,
      231 - (u * l.h) / 2 - 5,
      u * l.w + 10,
      u * l.h + 10,
      '#eed7bb',
      18,
      Line,
      1.5,
    );
  v += loop(l.h, i => label(210 - (u * l.w) / 2 - 15, pt(i * l.w)[1], String.fromCharCode(65 + i), 14, K));
  v += loop(l.w, i => label(pt(i)[0], 231 + (u * l.h) / 2 + 12, i + 1, 14, K));
  v += each(p => {
    const c = s.row[p],
      hot = breadA === p || candidates.includes(p);
    let h =
      rect(-38, -38, 76, 76, breadA === p ? '#d5e9ce' : wash('card'), 8, hot ? M : '#d5b995', hot ? 2.4 : 1.2) +
      group(0, 0, fruit(c, 0, 1, 1), 1, 0, 'data-food="' + p + '"');
    if (!toast(c)) return h;
    const k = cuts().find(key => breadA !== p && breadA >= 0 && pair(key).includes(p));
    if (breadA === p) h += badge(-25, -23, '✓', M, 0.88);
    if (k) {
      const q = valid[k],
        win = q.order > s.order;
      return button(
        k,
        0,
        0,
        78,
        78,
        h + badge(26, -23, q.coupons < 0 ? '!' : win ? '✓' : '↓', q.coupons < 0 ? A : win ? M : K, 0.84),
      );
    }
    return focusBox(p, 0, 0, 78, 78, h, t('piece') + ' ' + (p + 1));
  });
  if (breadA >= 0 && cuts().length === 1)
    v += group(
      0,
      0,
      forecast(l, s, valid[cuts()[0]], cuts()[0]),
      1,
      0,
      'pointer-events="none" data-original-jump',
    );
  return v;
}
function forecast(l, s, next, k) {
  const [p, q] = pair(k),
    { pt, u, z } = fit(l),
    [x, y] = pt(p);
  const c = next.coupons < 0 ? A : next.order === s.order ? K : M;
  let v = ring(x + ((q - p) * u) / 2, y, (q - p + 1) * u - 3, u - 3, c);
  if (next.coupons < s.coupons) v += badge(388, 28, '−1', A, 1.11);
  const slot = Math.min(56, 311 / l.orders.length);
  if (next.order > s.order && next.coupons >= 0) v += badge(14 + slot * (s.order + 0.5), 59, '✓', M, 0.89);
  for (let i = p; i <= q; i++) {
    for (let j = i - l.w; j >= 0 && s.row[j] !== '.'; j -= l.w)
      v += group(...pt(j), badge(23, 23, '↓', c, 0.72), z);
    v += group(
      ...pt(i),
      rect(-29, 9, 58, 27, '#fff9ed', 8, c, 1.5) +
        arrow(-13, 21, 90, c, 0.52) +
        fruit(next.row[i], 12, 22, 0.41),
      z,
    );
  }
  return v;
}
function flourish(l, b, s, k) {
  const [p, q] = pair(k),
    { pt, z, u } = fit(l);
  let v = '';
  for (let i = p; i <= q; i++) {
    for (let j = i; j >= 0 && s.row[j] !== '.'; j -= l.w) {
      board
        .querySelector('[data-food="' + j + '"]')
        ?.animate([{ translate: '0px -80px' }, { translate: '0px 5px', offset: 0.82 }, { translate: '0 0' }], {
          duration: 230,
          easing: 'ease-in-out',
        });
    }
  }
  return v + spray(...pt(p), z) + spray(...pt(q), z);
}
function dragGhost(end, drag) {
  const id = Number(drag.origin);
  if (!Number.isInteger(id)) return '';
  const key = gesture(0, 0, drag.p, drag.origin, end),
    { pt, u } = fit(L);
  let art = key ? forecast(L, S, valid[key], key) : '';
  if (!key)
    for (let k of Object.keys(valid)) {
      const [a, b] = pair(k);
      if (a === id || b === id) art += ring(...pt(a === id ? b : a), u * 0.93, u * 0.93, M);
    }
  return group(0, 0, art, 1, 0, 'data-ghost="" pointer-events="none"');
}
function gesture(dx, dy, p, origin, end) {
  const { pt, u } = fit(L);
  return (
    Object.keys(valid).find(
      k =>
        pair(k).includes(Number(origin)) &&
        pair(k).some(q => q !== Number(origin) && Math.hypot(pt(q)[0] - end.x, pt(q)[1] - end.y) < u * 0.56),
    ) || false
  );
}
const actionName = k =>
  /^s\d+_\d+$/.test(k)
    ? pair(k)
        .map(p => String.fromCharCode(65 + Math.floor(p / L.w)) + ((p % L.w) + 1))
        .join('–')
    : '';
const controls = (l, s) => cuts().map(k => cmd(k, '', breadA !== -1));
function message(l, s) {
  if (s.coupons < 0) return 'hot';
  if (!Object.keys(valid).length) return 'stuck';
  if (breadA < 0) return 'pick';
  if (!cuts().length) return 'noPair';
  if (cuts().every(k => valid[k].coupons < 0)) return 'cost';
  return cuts().every(k => valid[k].order === s.order) ? 'arrange' : 'fill';
}
const lessons = () => [
  toastArt(-24, 0, 0.49) + fruit('S', 0, 0, 0.43) + toastArt(24, 0, 0.49),
  fruit('A', -10, -10, 0.89) + arrow(20, 15, 90),
  fruit('X', 10, -11, 0.8) + coupon(-10, 21, 0.79),
];
const isPair = () => true;
const applyEdit = (l, a, b) => permute(l, a, b, ['board']);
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
