'use strict';
const levels = [
  { w: 4, h: 3, camp: 8, summit: 3, cards: '..B.HXX...B.', fire: 0, wood: 0, bonus: false, par: 10 },
  { w: 4, h: 4, camp: 13, summit: 2, cards: '...HB.XHBX..B...', wood: 0, fire: 0, bonus: false, par: 12 },
  { w: 4, h: 4, camp: 13, summit: 2, cards: 'BH..XHH.H.B.H..H', wood: 0, fire: 0, bonus: false, par: 10 },
  { w: 4, h: 4, camp: 12, summit: 2, cards: 'B..X.....HX..B.B', wood: 0, fire: 0, bonus: false, par: 10 },
  { w: 4, h: 4, camp: 13, summit: 3, cards: '.HB.BH.HXX.XX..X', wood: 0, fire: 0, bonus: false, par: 10 },
  { w: 4, h: 4, camp: 13, summit: 2, cards: 'HH..HB....X.....', wood: 0, fire: 0, bonus: false, par: 10 },
  { w: 4, h: 4, camp: 13, summit: 2, cards: 'B..XB.H..B.HB..X', wood: 0, fire: 0, bonus: false, par: 8 },
  { w: 4, h: 4, camp: 13, summit: 3, cards: '.H...HBX.H.HB..X', wood: 0, fire: 0, bonus: false, par: 10 },
  { w: 4, h: 4, camp: 12, summit: 3, cards: '.H....B.BHX...HB', wood: 0, fire: 0, bonus: false, par: 12 },
  { w: 4, h: 4, camp: 12, summit: 2, cards: '....X.H.HH...B.X', wood: 0, fire: 0, bonus: false, par: 12 },
  { w: 4, h: 4, camp: 13, summit: 3, cards: 'HX..H.BHH.X.H.H.', wood: 0, fire: 0, bonus: false, par: 10 },
  { w: 4, h: 4, camp: 12, summit: 3, cards: 'B.X.H...H.B...HH', wood: 0, fire: 0, bonus: false, par: 12 },
  { w: 5, h: 4, camp: 16, summit: 4, cards: 'CHBX.BXBHTB.B.B..X.C', wood: 1, fire: 1, bonus: false, par: 16 },
  { w: 5, h: 4, camp: 15, summit: 4, cards: 'XB...T.CX..TX.B..XC.', wood: 1, fire: 1, bonus: false, par: 14 },
  { w: 5, h: 4, camp: 15, summit: 4, cards: 'BBBH.CTBX.BBX.B...BX', wood: 1, fire: 1, bonus: false, par: 14 },
  { w: 5, h: 4, camp: 15, summit: 3, cards: 'H.X..C.BBHXX.H..C.XX', wood: 1, fire: 1, bonus: false, par: 13 },
  { w: 5, h: 4, camp: 15, summit: 4, cards: 'XHHB.TBHX.BBCCB.C...', wood: 1, fire: 1, bonus: false, par: 13 },
  { w: 5, h: 4, camp: 16, summit: 3, cards: '.XX...HHHBXT.BB..X.T', wood: 1, fire: 1, bonus: false, par: 12 },
  { w: 5, h: 4, camp: 16, summit: 3, cards: 'XXX....HCT.XBC.B....', wood: 1, fire: 1, bonus: false, par: 12 },
  { w: 5, h: 4, camp: 15, summit: 3, cards: '..B.H.TXT..TB.H.X.H.', wood: 1, fire: 1, bonus: false, par: 14 },
  { w: 5, h: 4, camp: 16, summit: 4, cards: 'TBT...B..C.XTXB..B.B', wood: 1, fire: 1, bonus: false, par: 13 },
  { w: 5, h: 4, camp: 15, summit: 4, cards: 'XX.B.XH.C.T.XBH.B..T', wood: 1, fire: 1, bonus: false, par: 13 },
  { w: 5, h: 4, camp: 16, summit: 4, cards: 'HC....BX.XTBXTCX.B..', wood: 1, fire: 1, bonus: false, par: 12 },
  { w: 5, h: 4, camp: 15, summit: 4, cards: '.HT..XBB.HB..BH.BTXC', wood: 1, fire: 1, bonus: false, par: 14 },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'TBXB.B.CBC..B....B.X.CXH.',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'CTCB...XB.XBHT.BBB.HC..X.',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'X..C..BXXB.T.BH.XX.BB.HTB',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: '.BBH.B..CB.XHXTC.X.B.BB.C',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 3,
    cards: 'XBH.T..TCH.BXXBH..B.X.H.X',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'HTB..HC.C.BB..B.HC.B.XCBB',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'BH....CBXCXBB.BTBXHX..BBX',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: '.TH..XCB.BC.HXHH.TBB..THB',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'XB.B.H.BH.X..BTCTBTXT..CX',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: 'BXT...BX.HH.X.T...BB.B...',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: '..T.XXBX..BT.C.B.CHT...HX',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'X.BB.BBXBB.B.BBBXCX.T..TC',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'BT.C.CXHH.XXBB.BB.TB.T..B',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'H..T.H.H..CBXTB.B.XH..X.X',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'BCX..CX..BB.T..BBXBHH.XX.',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'BXHT.....BBTH.B.B.XC..BHX',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'CBXB.BT..BBH..BBXXH....H.',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'XXXX...TB.BTBXBHCCX...C.B',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: '.XTX....T.T.XXH.BT...BCB.',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'BCBT.TCH..BB...B.B.B.CHXB',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: '..CX.B..T.CBXTB..T.B...X.',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'BH.B..BCCBBTBHB.X.HH.BTBX',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: 'T...HT...C..XXHBXC.T.BHBB',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 3,
    cards: 'TCH.TTHBBBHBB.CBTXXT..B..',
    wood: 1,
    fire: 1,
    bonus: false,
    par: 16,
  },
];
const catalogId = 461;
const extraLevels = [
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: 'TBXL..TTB.C..H..LTCL',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 13,
  },
  {
    w: 5,
    h: 4,
    camp: 16,
    summit: 4,
    cards: 'BBT..BLHB.B.LCHT.XCT',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 12,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 3,
    cards: 'XBH..CTLLB.LLLT...B.',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 12,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: 'XB.B.HTLCHX.XTT..LLL',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 13,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: '.LTH.CT..CB.LHB..L.T',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 13,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: 'LLTX.C.C.TCBB...L.HT',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 13,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: 'LTCT.C.L..XBB.B.TCLB',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 13,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 3,
    cards: 'LHL.BCBTBBT.XLC...LC',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 12,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: 'CTB..T..XL.L.T..XB.C',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 14,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: '.X...TBT.CBBCL..C.LL',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 13,
  },
  {
    w: 5,
    h: 4,
    camp: 16,
    summit: 4,
    cards: '.BHC.L.C.BLTT.C..BLC',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 12,
  },
  {
    w: 5,
    h: 4,
    camp: 15,
    summit: 4,
    cards: '.CTT.CBC.HLLL.X.B..C',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 15,
    par: 13,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'CC...TLBLCHC.LLTBC.L.L.HL',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 3,
    cards: 'XL..LBTB.C.LLCLBBXXHT.L.L',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'TBHC.CLB.L....LTCLXL..LXT',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'CTXH..BT.CCH.L....LX.HXX.',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'TTT...X.HCXBCHCB.LBL..LCT',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'TTLB.B.B.CBLLXL...XBX.HTT',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'BL.C.XLH.HX..B.XBLBX.T.LL',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: 'XT..TT.X.LBXTBB.L.LH..C.L',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'LBBB.TT.B.TB.T..TC.H.LT..',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: '.....LH.CLL.THLB.CCC.LB.X',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'LB....TTLCB.BBBCLXXC..TC.',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: 'TTL.BBXB.LXXBXLX.C....L.X',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'CLHC.X..B..CLH.TLHXX.CCBH',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'TCBH.XC.BTXLBHC...L..HLLT',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: 'CTL.CH.HL.LHHXBBCBB..BBCC',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: '..L...TTBHLCTB.BBBLL.B.LL',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'HCLH..CLCBB.LC.B.LL..BT.C',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'CT.C.TLLH.LT..BTB.XB.LBTX',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: '.CB.TBLLX.TC..BX.THT..LLC',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 19,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'BBLX.LL.B...CTLCTLLB..TLL',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 21,
    summit: 4,
    cards: 'CTC...BBXBTLH.H.BCX.B.TL.',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 14,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'BH...B.X.T.LC.BBHL...B..B',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 4,
    cards: 'HLXX.XH.T.B..CLL.LCX..LHC',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 15,
  },
  {
    w: 5,
    h: 5,
    camp: 20,
    summit: 3,
    cards: 'XLT..BXT.CTHLT..XBBB...L.',
    wood: 1,
    fire: 1,
    bonus: true,
    rich: 17,
    par: 14,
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

const boot = l => ({ p: l.camp, used: 0, wood: l.wood, fire: l.fire, chest: 0 });
const done = (l, s) => s.p === l.camp && s.chest >= 1;
const stamp = s => [s.p, s.used, s.wood, s.fire, s.chest].join('/');
function card(l, s, p) {
  const type = l.cards[p];
  return s.used & (1 << p) ? { B: 'X', C: 'I', T: '.', W: 'B', F: 'T' }[type] || type : type;
}
function options(l, s) {
  const a = {};
  if (s.p === l.summit && s.chest === 1 && l.bonus) a.pack = { ...s, chest: 2 };
  dirs.forEach((d, i) => {
    let p = step(l, s.p, i);
    while (p >= 0 && card(l, s, p) === 'I') p = step(l, p, i);
    if (p < 0) return;
    const kind = card(l, s, p);
    if (
      kind === 'X' ||
      (kind === 'H' && s.chest) ||
      (kind === 'L' && s.chest === 2) ||
      (kind === 'T' && !s.fire) ||
      (kind === 'C' && !s.wood)
    )
      return;
    const used = 'BCTWF'.includes(l.cards[s.p]) ? s.used | (1 << s.p) : s.used;
    a[d] = {
      p,
      wood: s.wood - Number(kind === 'C'),
      fire: s.fire - Number(kind === 'T'),
      chest: p === l.summit ? Math.max(1, s.chest) : s.chest,
      used,
    };
  });
  return a;
}
const profit = s => s.chest * 20 + 2 * s.wood + 2 * s.fire;
const hasVariant = l => l.bonus;
function treasureRoute(l, s) {
  const stronger = { ...l };
  const todo = [{ s, route: [] }],
    seen = new Set([stamp(s)]);
  for (let i = 0; i < todo.length && i < 30000; i++) {
    const { s, route } = todo[i];
    if (done(l, s)) {
      if (s.chest === 2) return route;
      continue;
    }
    for (let [k, v] of Object.entries(options(stronger, s))) {
      const id = stamp(v);
      if (seen.has(id)) continue;
      seen.add(id);
      todo.push({ s: v, route: [...route, k] });
    }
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

const cap = (x, y, z = 1) =>
  group(
    x,
    y,
    path('M-16 0Q-20 -15 -7 -23Q13 -28 14 -9L15 1Z', wash('mint')) +
      path('M-14 -4L14 -7 17 -1 -16 3Z', wash('apple')) +
      ellipse(0, 1, 28, 5, wash('mint')),
    z,
    -14,
  );
const chest = (x, y, z = 1) =>
  group(
    x,
    y,
    shadow(1, 22, 32) +
      rect(-28, -8, 56, 31, wash('bread'), 5) +
      path('M-30 -3Q-30 -25 -18 -25H18Q30 -25 30 -3Z', wash('apple')) +
      line('M-26 8H25M-26 16H25', '#ab6d34', 1.4) +
      [-19, 15].map(a => rect(a, -23, 6, 46, wash('cheddar'), 3)).join('') +
      rect(-8, -8, 16, 17, Y, 4) +
      dot(0, -2, 3, K) +
      line('M0 -1V4', K, 2.7) +
      line('M-7 -19H7', I, 2.4),
    z,
  );
const bridge = (x, y, z = 1, light = false) =>
  group(
    x,
    y,
    [-25, 25].map(i => line('M' + i + ' -30v60', K, 3.5)).join('') +
      loop(4, i =>
        group(
          0,
          i * 15 - 23,
          rect(-31, -6, 62, 12, wash(light ? 'card' : 'bread'), 3) +
            dot(25, 0, 1.65, K) +
            dot(-25, 0, 1.65, K) +
            line('M-19 -2h12M14 1h4', '#bd925f', 1.2),
          1,
          i * 2 - 3,
        ),
      ) +
      (light ? badge(11, -7, '1', A, 1.08) : ''),
    z,
  );
const tent = (x, y, z = 1) =>
  group(
    x,
    y,
    shadow(0, 24, 37) +
      path('M-33 20L-4 -27 18 -22 34 18 12 24Z', wash('mint')) +
      path('M-33 20L-4 -27 12 24Z', wash('cheddar')) +
      path('M-21 21L-8 -9 1 22Z', '#704938') +
      line('M-4 -27l3 -7m-4 7l-4 -6M-32 20l-3 5m47 -1l4 5', K, 2.3) +
      line('M4 -15L14 14', I, 2),
    z,
  );
function torch(x, y, z = 1) {
  return group(
    x,
    y,
    rect(-4, -1, 8, 28, wash('bread'), 2) +
      path('M-12 3Q-20 -11 -4 -29L-1 -13 7 -20Q21 -7 10 3Z', wash('apple')) +
      path('M-7 1Q-6 -7 3 -12L7 2Z', Y, N) +
      rect(-11, 1, 22, 6, wash('ash'), 2),
    z,
    16,
  );
}
const lumber = (x, y, z = 1) =>
  group(
    x,
    y,
    rect(-26, -11, 52, 22, wash('bread'), 3) +
      line('M-22 4l28 2m-17 -11h22m6 -1h5', '#af753d', 1.6) +
      dot(-21, -5, 2, K) +
      dot(21, 5, 2, K),
    z,
    -38,
  );
function landArt(k) {
  switch (k) {
    case 'B':
    case 'L':
      return bridge(0, 0, 1, k === 'L');
    case 'X':
      return stone(0, 1, 0.95);
    case 'T':
    case 'H':
      return (
        path('M-33 23Q-27 -30 -2 -28Q22 -29 33 23Z', wash('ash')) +
        path(k === 'T' ? 'M-17 23Q-13 -24 11 -6L18 23Z' : 'M-8 23Q-7 -21 4 -2L10 23Z', '#504038') +
        line('M-18 -10l8 -9m4 -2h6', I, 2.3) +
        (k === 'H' ? arrow(-21, 12, 0, A, 0.53) + arrow(22, 12, 180, A, 0.53) : torch(-18, 3, 0.88))
      );
    case 'C':
    case 'I':
      return (
        rect(-32, -32, 64, 64, wash(k === 'I' ? 'snow' : 'sea'), 9, '#618b96', 1.35) +
        (k === 'I'
          ? line('M-24 7L5 -22M-16 13L14 -17M4 23L23 6', W, 3.4)
          : loop(3, i => group(0, i * 17 - 17, line('M-26 3q7 -7 13 0t13 0t13 0t13 0', I, 2))) +
            lumber(1, 1, 0.83))
      );
    default:
      return line('M16 18l-3 -7m6 5l4 -7M-17 -18l-3 5', '#9cb285', 2);
  }
}
const fit = l => boardFit(l, 394, 311, 214, 92);
let flip = false,
  extraGold = false;
const alternateTip = () => flip || extraGold;
function clearSelection() {
  flip = false;
}
function choiceState() {
  return { extraGold };
}
function restoreChoice(state) {
  extraGold = !!state?.extraGold && !!L.bonus;
}
function deadEnd() {
  return extraGold && L.bonus && solve(L, S, 70000) ? 'singleOnly' : 'stuck';
}
function replayPaint(l, s) {
  const back = flip;
  try {
    flip = false;
    return paint(l, s);
  } finally {
    flip = back;
  }
}
function leadHint() {
  flip = false;
}
const goalRoute = (l, s) => (extraGold && l.bonus ? treasureRoute(l, s) : solve(l, s, 70000));
const canReturn = (l, next) => solve(l, next, 30000);
function capacity(l, next) {
  const single = canReturn(l, next);
  if (!single || !l.bonus || next.chest === 2) return single ? next.chest : single === undefined ? -1 : 0;
  return canReturn(l, { ...next, chest: 2 }) ? 2 : 1;
}
function paint(l, s) {
  const { pt, z, each, u } = fit(l);
  const edge = Object.entries(valid).find(([k, v]) => v.p === l.summit && !s.chest);
  let v =
    lumber(71, 29, 0.88) +
    label(104, 28, '×' + s.wood, 21) +
    torch(190, 29, 0.88) +
    label(223, 28, '×' + s.fire, 21) +
    chest(304, 28, 0.77) +
    label(342, 28, '×' + s.chest, 21);
  v += each(p => {
    const k = card(l, flip ? { ...s, used: -1 } : s, p);
    const terrain = p === l.camp ? tent(0, 0) : p === l.summit ? chest(0, 0, 1.08) : landArt(k);
    return group(
      0,
      0,
      tile(0, 0, 80, p === l.camp || (flip && k !== l.cards[p])) +
        terrain +
        (flip && k !== l.cards[p] ? badge(22, -22, '↺', M, 0.83) : ''),
      1,
      0,
      `data-flip="${p}" data-value="${k}"`,
    );
  });
  if (!flip)
    v += movable(
      'bear',
      ...pt(s.p),
      mouse(-1, 0, z * 0.84, 2) +
        cap(2 * z, -13 * z, 0.68 * z) +
        (s.chest ? chest(-20 * z, -10 * z, z * 0.61) : ''),
    );
  if (!flip)
    for (let [k, next] of Object.entries(valid)) {
      if (k === 'pack') continue;
      const i = dirs.indexOf(k),
        summit = edge && k === edge[0],
        can = summit ? capacity(l, next) : null;
      v += button(
        k,
        ...pt(next.p),
        u * 0.94,
        u * 0.94,
        group(0, 0, group(-24, 0, dirMark(0, 0, 1, M, 0.85)), z, (i - 1) * 90) +
          (summit
            ? badge(
                u * 0.26,
                -u * 0.3,
                can > 0 ? (l.bonus ? '×' + can : '✓') : can < 0 ? '?' : '!',
                can === 1 && l.bonus ? '#955e36' : can > 0 ? M : A,
                0.86 * z,
              )
            : ''),
      );
    }
  return v;
}
// Follow the player's strokes only. The same transitions drive individual
// taps, ice slides, supply use, the route overlay and the saved expedition.
function traceMove(l, trail, p) {
  const s = trail.at(-1).state;
  if (p < 0 || p === s.p) return;
  if (trail.at(-2)?.state.p === p) {
    trail.pop();
    return;
  }
  if (done(l, s) || (s.p === l.summit && trail.length > 1) || trail.length > 48) return;
  for (const [key, state] of Object.entries(options(l, s))) {
    if (state.p === p) {
      trail.push({ key, state });
      break;
    }
  }
}
function mapCell(l, p) {
  const { pt, u } = fit(l);
  const [x, y] = pt(0);
  const c = Math.round((p.x - x) / u), r = Math.round((p.y - y) / u);
  return c < 0 || c >= l.w || r < 0 || r >= l.h ? -1 : r * l.w + c;
}
function followStroke(l, drag, b) {
  const a = drag.last, { u } = fit(l);
  // Fast swipes may skip pointer events. Only interpolate along the segment.
  const pieces = Math.min(100, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / (u * 0.35)));
  for (let i = 1; i <= pieces; i++) {
    const p = { x: a.x + (b.x - a.x) * i / pieces, y: a.y + (b.y - a.y) * i / pieces };
    traceMove(l, drag.trail, mapCell(l, p));
    if (drag.trail.length > 1) drag.extended = true;
  }
  drag.last = b;
}
function dragGhost(p, drag) {
  if (!drag.trail) return '';
  followStroke(L, drag, p);
  const { pt, u, z } = fit(L);
  const path = drag.trail, end = path.at(-1).state;
  const positions = path.map(o => pt(o.state.p));
  const ink = mapCell(L, p) === end.p ? M : A;
  const changes = [...new Set(path.map(o => o.state.p))].map(i => {
    const kind = card(L, end, i);
    if (kind === card(L, S, i)) return '';
    return group(...pt(i), tile(0, 0, 80, true) + landArt(kind), z);
  }).join('');
  const route = positions.length < 2 ? '' : 'M' + positions.map(q => q.join(' ')).join('L');
  return group(0, 0, changes +
    (route ? line(route, I, 8) + dashed(route, ink, 4) : '') +
    ring(...pt(end.p), u * 0.86, u * 0.86, ink) +
    group(...pt(end.p), badge(22, -22, path.length - 1, ink), z) +
    [end.wood, end.fire, end.chest].map((v, i) => {
      const x = [104, 223, 342][i];
      return rect(x - 20, 12, 40, 32, I, 8, ink) + label(x, 28, '×' + v, 20, ink);
    }).join(''), 1, 0, 'data-ghost pointer-events="none"');
}
function forecast(l, s, next, k) {
  if (flip) return '';
  const { pt, u, z } = fit(l);
  const back = card(l, next, s.p);
  return (
    (next.p === s.p ? '' : afterTile(s.p, tile(0, 0, 80, true) + landArt(back), fit(l))) +
    ring(...pt(next.p), u * 0.94, u * 0.94, M)
  );
}
function flourish(l, b, s, k) {
  return s.chest > b.chest ? spray(...fit(l).pt(s.p), 1.5) : '';
}
function message(l, s) {
  if (flip) return 'inspect';
  if (moves.length === 1 && !s.chest) return 'trace';
  if (extraGold && !s.chest && s.p === l.camp) return 'extra';
  if (!Object.keys(valid).length) return 'stuck';
  const near = Object.values(valid).find(q => q.p === l.summit);
  if (!s.chest && near) {
    const n = capacity(l, near);
    if (n === 0) return 'warning';
    if (n === 2) return 'twoSafe';
    if (n === 1) return l.bonus ? 'singleOnly' : 'safe';
  }
  if (valid.pack) return canReturn(l, valid.pack) ? 'twoSafe' : canReturn(l, s) ? 'singleOnly' : 'warning';
  return s.chest ? 'backHome' : 'hike';
}
function controls(l, s) {
  if (flip) return [ui('back', '', true)];
  return [
    ui('back'),
    ...(valid.pack
      ? [cmd('pack', '', !!canReturn(l, valid.pack))]
      : l.bonus
        ? [ui('rich', '×2', extraGold)]
        : []),
  ];
}
function handleTool(k) {
  if (flip && k !== 'back') {
    warn('inspect');
    return true;
  }
  if (!['rich', 'back'].includes(k)) return false;
  if (k === 'rich') extraGold = !extraGold;
  else flip = !flip;
  cue = null;
  draw();
  store();
  return true;
}
function award(old) {
  const earned = profit(S);
  const record = old?.profit || 0;
  const best = old?.doubleBest || Infinity;
  const improve =
    earned > record || (earned === record && (!old?.profitRoute || moves.length < old.profitRoute.length));
  const improveTwo = S.chest === 2 && (moves.length < best || (moves.length === best && !old?.doubleRoute));
  return {
    profit: Math.max(record, earned),
    profitRoute: improve ? moves.slice() : old?.profitRoute,
    doubleBest: improveTwo ? moves.length : old?.doubleBest,
    doubleRoute: improveTwo ? moves.slice() : old?.doubleRoute,
  };
}
function goalBadge(shelf) {
  const applies = l => l.rich > 0,
    reached = r => !!r?.doubleBest;
  const total = shelf.levels.filter(applies).length;
  return total
    ? {
        title: '×2',
        total,
        applies,
        reached,
        won: shelf.levels.filter((l, i) => applies(l) && reached(shelf.records[i])).length,
      }
    : null;
}
function routeTabs() {
  const r = records[index];
  return [
    ['route', t('moves') + ' ' + r.best],
    ['doubleRoute', '×2 · ' + r.doubleBest],
    ['profitRoute', t('net') + ' ' + r.profit],
  ];
}
const payout = () =>
  `<p class="tipLine">${t('net')} ${profit(S)} · ${t('best')} ${records[index].profit}${L.rich ? '<br>×2 · ' + (records[index].doubleBest || '–') + ' / ' + L.rich : ''}</p>${records[index].doubleRoute ? '<button data-plan="doubleRoute">▷ ×2</button>' : ''}`;
const lessons = () => [chest(0, -12, 0.82) + tent(0, 16, 0.69), bridge(0, 0, 0.85), landArt('C')];
const isPair = () => true;
const editable = (l, p) => p !== l.camp && p !== l.summit;
const applyEdit = (l, a, b) => {
  if (a === b || l.cards[a] === l.cards[b]) return false;
  delete l.rich;
  return editable(l, a) && editable(l, b) && permute(l, a, b, ['cards']);
};
const editorArt = l => editGrid(l, fit(l), p => editable(l, p));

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
  if (row.profitRoute) {
    const earned = profit(readTape(l, { moves: row.profitRoute }).state);
    if (Number.isSafeInteger(row.profit) && row.profit > earned) delete row.profitRoute;
    else row.profit = earned;
  }
  if (!Number.isSafeInteger(row.profit) || row.profit < 0) delete row.profit;
  if (row.doubleRoute && readTape(l, { moves: row.doubleRoute }).state.chest !== 2) delete row.doubleRoute;
  if (row.doubleRoute) row.doubleBest = row.doubleRoute.length;
  if (!Number.isSafeInteger(row.doubleBest) || row.doubleBest < 1) delete row.doubleBest;
  if (row.profit == null && (row.doubleRoute || row.route)) {
    row.profitRoute = row.doubleRoute || row.route;
    row.profit = profit(readTape(l, { moves: row.profitRoute }).state);
  }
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
  if (done(L, S) && records[index]) {
    Object.assign(records[index], award(records[index]));
  } else if (done(L, S))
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
function act(k, reapply = false, tracing = false) {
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
  if (tracing && !done(L, S)) {
    valid = options(L, S);
    return;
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
      `<p class="tipLine">${t('trace')}</p><p class="muted">${t('rule')}</p>`;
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
  if (!flip && !done(L, S) && mapCell(L, drag.p) === S.p) {
    drag.trail = [{ state: S }];
    drag.last = drag.p;
  }
  board.setPointerCapture(e.pointerId);
};
function endDrag() {
  board.querySelector('[data-ghost]')?.remove();
  drag = null;
}
board.onlostpointercapture = board.onpointercancel = endDrag;
board.onpointermove = e => {
  if (!drag || drag.id !== e.pointerId) return;
  const b = point(e),
    dx = b.x - drag.p.x,
    dy = b.y - drag.p.y;
  if (drag.trail && (drag.trail.length > 1 || Math.hypot(dx, dy) > 16)) {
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
  const { p, a, origin, trail, extended } = drag,
    b = point(e),
    dx = b.x - p.x,
    dy = b.y - p.y;
  if (trail) {
    followStroke(L, drag, b);
    endDrag();
    if (flip || dialog.open || trail[0].state !== S || mapCell(L, b) !== trail.at(-1).state.p) return;
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) act(trail[i].key, false, i < trail.length - 1);
      return;
    }
    if (extended || Math.hypot(dx, dy) <= 24) return;
  }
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
    const keys = flip ? ['back'] : [...dirs, ...controls(L, S).map(item => item.a)];
    const key = keys[Number(c) - 1];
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
