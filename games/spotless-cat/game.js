'use strict';
// Original layouts remain the templates for shared C/A workshop codes.
const originalLevels = [
  { w: 4, h: 3, home: 8, fish: 2, rugs: [5, 6], holes: [], flour: -1, walls: [0, 1, 4, 7, 10, 11], par: 8 },
  { w: 4, h: 3, home: 8, fish: 3, rugs: [5, 6], holes: [], flour: -1, walls: [0, 1, 4, 10, 11], par: 10 },
  { w: 4, h: 4, home: 4, fish: 15, rugs: [3, 11], holes: [], flour: -1, walls: [1, 8], par: 10 },
  { w: 4, h: 4, home: 12, fish: 15, rugs: [14, 5], holes: [], flour: -1, walls: [4, 10], par: 6 },
  { w: 4, h: 4, home: 11, fish: 9, rugs: [13, 6], holes: [], flour: -1, walls: [10, 7], par: 8 },
  { w: 4, h: 4, home: 9, fish: 3, rugs: [6, 4, 7], holes: [], flour: -1, walls: [1, 2], par: 8 },
  { w: 4, h: 4, home: 11, fish: 2, rugs: [7, 15, 4], holes: [], flour: -1, walls: [8, 0], par: 6 },
  { w: 4, h: 4, home: 8, fish: 11, rugs: [9, 5], holes: [], flour: -1, walls: [6, 14], par: 6 },
  { w: 4, h: 4, home: 1, fish: 7, rugs: [9, 3, 11], holes: [], flour: -1, walls: [5, 8], par: 6 },
  { w: 4, h: 4, home: 12, fish: 7, rugs: [9, 5], holes: [], flour: -1, walls: [2, 6], par: 10 },
  { w: 4, h: 4, home: 13, fish: 11, rugs: [14, 7, 9], holes: [], flour: -1, walls: [8, 0], par: 6 },
  { w: 4, h: 4, home: 10, fish: 12, rugs: [9, 5], holes: [], flour: -1, walls: [14, 1], par: 6 },
  { w: 5, h: 4, home: 19, fish: 2, rugs: [10, 5, 17, 8], holes: [9], flour: -1, walls: [7, 13, 12], par: 14 },
  { w: 5, h: 4, home: 5, fish: 19, rugs: [13, 16, 0], holes: [14], flour: -1, walls: [7, 4, 15], par: 12 },
  { w: 5, h: 4, home: 5, fish: 8, rugs: [0, 17, 2, 14], holes: [3], flour: -1, walls: [15, 12, 6], par: 10 },
  { w: 5, h: 4, home: 4, fish: 5, rugs: [16, 15, 3, 1], holes: [8], flour: -1, walls: [11, 19, 10], par: 10 },
  { w: 5, h: 4, home: 2, fish: 5, rugs: [17, 4, 3], holes: [1], flour: -1, walls: [0, 7, 19], par: 12 },
  { w: 5, h: 4, home: 16, fish: 3, rugs: [11, 8, 18], holes: [7], flour: -1, walls: [10, 17, 1], par: 10 },
  { w: 5, h: 4, home: 1, fish: 16, rugs: [17, 0, 13], holes: [2], flour: -1, walls: [3, 11, 19], par: 10 },
  { w: 5, h: 4, home: 19, fish: 3, rugs: [18, 15, 8], holes: [13], flour: -1, walls: [14, 9, 1], par: 10 },
  { w: 5, h: 4, home: 9, fish: 19, rugs: [0, 11, 2, 8], holes: [14], flour: -1, walls: [10, 12, 13], par: 14 },
  { w: 5, h: 4, home: 0, fish: 15, rugs: [3, 18, 19], holes: [10], flour: -1, walls: [12, 2, 11], par: 14 },
  { w: 5, h: 4, home: 9, fish: 15, rugs: [13, 17, 12], holes: [14], flour: -1, walls: [18, 1, 3], par: 12 },
  { w: 5, h: 4, home: 1, fish: 12, rugs: [15, 3, 14, 6], holes: [11], flour: -1, walls: [7, 2, 18], par: 12 },
  {
    w: 5,
    h: 5,
    home: 23,
    fish: 0,
    rugs: [4, 11, 6, 10],
    holes: [13, 1],
    flour: 15,
    walls: [24, 3, 7, 18],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    home: 5,
    fish: 24,
    rugs: [17, 4, 13, 9],
    holes: [14, 2],
    flour: 18,
    walls: [12, 20, 21, 22],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    home: 24,
    fish: 0,
    rugs: [20, 16, 21, 6, 10],
    holes: [11, 18],
    flour: 17,
    walls: [4, 12, 8, 14],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 10,
    fish: 3,
    rugs: [23, 0, 7, 15, 17],
    holes: [1, 2],
    flour: 19,
    walls: [21, 8, 12, 13],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 3,
    fish: 24,
    rugs: [21, 22, 8, 1, 2],
    holes: [19, 14],
    flour: 11,
    walls: [13, 7, 0, 5],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 23,
    fish: 2,
    rugs: [6, 15, 0, 3],
    holes: [22, 11],
    flour: 19,
    walls: [1, 8, 12, 9],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    home: 13,
    fish: 11,
    rugs: [24, 23, 20, 10, 19],
    holes: [12, 6],
    flour: 0,
    walls: [8, 18, 17, 4],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    home: 0,
    fish: 9,
    rugs: [2, 16, 7, 23],
    holes: [1, 15],
    flour: 18,
    walls: [11, 8, 14, 12],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    home: 2,
    fish: 23,
    rugs: [8, 6, 1, 15, 12],
    holes: [3, 0],
    flour: 18,
    walls: [17, 13, 22, 16],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    home: 14,
    fish: 1,
    rugs: [0, 24, 10, 9, 22],
    holes: [4, 11],
    flour: 6,
    walls: [18, 8, 20, 7],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 16,
    fish: 22,
    rugs: [9, 20, 14, 4],
    holes: [17, 0],
    flour: 1,
    walls: [13, 7, 5, 21],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 5,
    fish: 24,
    rugs: [9, 15, 1, 12, 6],
    holes: [7, 21],
    flour: 0,
    walls: [4, 8, 18, 13],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    home: 23,
    fish: 8,
    rugs: [22, 6, 15, 24, 10, 9],
    holes: [19, 4, 13],
    flour: 0,
    walls: [2, 20, 17, 11, 1],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    home: 4,
    fish: 23,
    rugs: [17, 0, 13, 20, 11, 16],
    holes: [19, 18, 9],
    flour: 2,
    walls: [12, 5, 7, 21, 10],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    home: 1,
    fish: 21,
    rugs: [14, 23, 12, 22, 0, 15],
    holes: [16, 17, 18],
    flour: 24,
    walls: [20, 8, 7, 6, 2],
    par: 22,
  },
  {
    w: 5,
    h: 5,
    home: 23,
    fish: 2,
    rugs: [18, 20, 0, 7, 16, 6],
    holes: [13, 11, 14],
    flour: 24,
    walls: [12, 19, 3, 9, 22],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 21,
    fish: 1,
    rugs: [9, 10, 19, 17, 5, 14],
    holes: [8, 6, 18],
    flour: 15,
    walls: [11, 23, 20, 16, 7],
    par: 20,
  },
  {
    w: 5,
    h: 5,
    home: 11,
    fish: 22,
    rugs: [19, 8, 15, 24, 3],
    holes: [21, 18, 1],
    flour: 10,
    walls: [12, 20, 5, 13, 17],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 1,
    fish: 4,
    rugs: [12, 22, 16, 24, 20],
    holes: [6, 18, 15],
    flour: 17,
    walls: [2, 3, 21, 7, 23],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 18,
    fish: 3,
    rugs: [4, 21, 22, 20, 2],
    holes: [16, 23, 24],
    flour: 19,
    walls: [5, 14, 8, 9, 12],
    par: 22,
  },
  {
    w: 5,
    h: 5,
    home: 19,
    fish: 21,
    rugs: [15, 18, 24, 5, 2, 4],
    holes: [23, 12, 22],
    flour: 0,
    walls: [11, 7, 16, 13, 17],
    par: 22,
  },
  {
    w: 5,
    h: 5,
    home: 17,
    fish: 0,
    rugs: [18, 9, 14, 5, 10],
    holes: [13, 16, 6],
    flour: 22,
    walls: [12, 23, 15, 7, 21],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    home: 2,
    fish: 19,
    rugs: [9, 20, 15, 12, 17, 18],
    holes: [3, 13, 23],
    flour: 5,
    walls: [4, 7, 16, 0, 11],
    par: 20,
  },
  {
    w: 5,
    h: 5,
    home: 3,
    fish: 0,
    rugs: [17, 21, 12, 4, 10],
    holes: [1, 13, 24],
    flour: 11,
    walls: [15, 2, 7, 6, 22],
    par: 20,
  },
];
const catalogId = 414;
const originalExtraLevels = [
  { w: 4, h: 4, home: 11, fish: 8, rugs: [9, 5, 10], holes: [], flour: -1, walls: [4, 13], yarn: 1, par: 10 },
  { w: 4, h: 4, home: 10, fish: 0, rugs: [13, 11, 2], holes: [], flour: -1, walls: [15, 6], yarn: 4, par: 10 },
  { w: 4, h: 4, home: 11, fish: 8, rugs: [14, 3, 7], holes: [], flour: -1, walls: [9, 1], yarn: 13, par: 10 },
  { w: 4, h: 4, home: 2, fish: 6, rugs: [12, 5], holes: [], flour: -1, walls: [13, 0], yarn: 9, par: 8 },
  { w: 4, h: 4, home: 8, fish: 10, rugs: [5, 11, 6], holes: [], flour: -1, walls: [1, 9], yarn: 7, par: 10 },
  { w: 4, h: 4, home: 8, fish: 7, rugs: [15, 11, 10], holes: [], flour: -1, walls: [13, 0], yarn: 14, par: 12 },
  { w: 4, h: 4, home: 15, fish: 5, rugs: [11, 3], holes: [], flour: -1, walls: [9, 13], yarn: 10, par: 12 },
  { w: 4, h: 4, home: 7, fish: 3, rugs: [13, 12], holes: [], flour: -1, walls: [0, 1], yarn: 4, par: 8 },
  { w: 4, h: 4, home: 13, fish: 5, rugs: [12, 3, 4], holes: [], flour: -1, walls: [7, 9], yarn: 8, par: 8 },
  { w: 4, h: 4, home: 14, fish: 7, rugs: [2, 11, 1], holes: [], flour: -1, walls: [0, 4], yarn: 9, par: 12 },
  { w: 4, h: 4, home: 12, fish: 2, rugs: [6, 5, 7], holes: [], flour: -1, walls: [14, 1], yarn: 15, par: 10 },
  { w: 4, h: 4, home: 2, fish: 9, rugs: [14, 15, 4], holes: [], flour: -1, walls: [6, 0], yarn: 7, par: 8 },
  {
    w: 5,
    h: 4,
    home: 8,
    fish: 3,
    rugs: [6, 15, 13],
    holes: [17],
    flour: -1,
    walls: [19, 0, 2],
    yarn: 1,
    par: 14,
  },
  {
    w: 5,
    h: 4,
    home: 2,
    fish: 19,
    rugs: [1, 11, 3, 13],
    holes: [4],
    flour: -1,
    walls: [7, 17, 8],
    yarn: 0,
    par: 18,
  },
  {
    w: 5,
    h: 4,
    home: 10,
    fish: 13,
    rugs: [3, 16, 2, 6],
    holes: [5],
    flour: -1,
    walls: [8, 17, 7],
    yarn: 11,
    par: 16,
  },
  {
    w: 5,
    h: 4,
    home: 7,
    fish: 18,
    rugs: [6, 4, 15, 16],
    holes: [0],
    flour: -1,
    walls: [19, 8, 3],
    yarn: 5,
    par: 12,
  },
  {
    w: 5,
    h: 4,
    home: 10,
    fish: 18,
    rugs: [17, 14, 8, 9],
    holes: [12],
    flour: -1,
    walls: [4, 13, 11],
    yarn: 16,
    par: 20,
  },
  {
    w: 5,
    h: 4,
    home: 3,
    fish: 15,
    rugs: [14, 11, 2, 4],
    holes: [9],
    flour: -1,
    walls: [19, 13, 0],
    yarn: 6,
    par: 16,
  },
  {
    w: 5,
    h: 4,
    home: 5,
    fish: 17,
    rugs: [18, 9, 7, 11],
    holes: [13],
    flour: -1,
    walls: [6, 8, 4],
    yarn: 14,
    par: 12,
  },
  {
    w: 5,
    h: 4,
    home: 16,
    fish: 0,
    rugs: [6, 18, 15, 13],
    holes: [19],
    flour: -1,
    walls: [5, 10, 12],
    yarn: 9,
    par: 16,
  },
  {
    w: 5,
    h: 4,
    home: 19,
    fish: 0,
    rugs: [9, 3, 18],
    holes: [2],
    flour: -1,
    walls: [12, 8, 4],
    yarn: 16,
    par: 16,
  },
  {
    w: 5,
    h: 4,
    home: 5,
    fish: 9,
    rugs: [4, 12, 16, 7],
    holes: [11],
    flour: -1,
    walls: [17, 8, 2],
    yarn: 6,
    par: 18,
  },
  {
    w: 5,
    h: 4,
    home: 7,
    fish: 10,
    rugs: [1, 5, 6, 14],
    holes: [2],
    flour: -1,
    walls: [9, 16, 11],
    yarn: 18,
    par: 12,
  },
  {
    w: 5,
    h: 4,
    home: 5,
    fish: 13,
    rugs: [19, 15, 14, 10],
    holes: [9],
    flour: -1,
    walls: [4, 16, 6],
    yarn: 12,
    par: 18,
  },
  {
    w: 5,
    h: 5,
    home: 16,
    fish: 9,
    rugs: [17, 4, 14, 20, 24],
    holes: [18, 3],
    flour: 11,
    walls: [8, 1, 15, 12],
    yarn: 23,
    par: 20,
  },
  {
    w: 5,
    h: 5,
    home: 20,
    fish: 5,
    rugs: [3, 4, 0, 11, 24],
    holes: [2, 6],
    flour: 1,
    walls: [12, 13, 19, 7],
    yarn: 18,
    par: 18,
  },
  {
    w: 5,
    h: 5,
    home: 24,
    fish: 6,
    rugs: [1, 15, 11, 9, 0],
    holes: [13, 3],
    flour: 10,
    walls: [8, 7, 23, 14],
    yarn: 2,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 11,
    fish: 16,
    rugs: [22, 12, 10, 23],
    holes: [20, 3],
    flour: 18,
    walls: [14, 5, 2, 13],
    yarn: 21,
    par: 26,
  },
  {
    w: 5,
    h: 5,
    home: 5,
    fish: 18,
    rugs: [9, 16, 4, 20],
    holes: [8, 2],
    flour: 17,
    walls: [23, 11, 21, 22],
    yarn: 12,
    par: 22,
  },
  {
    w: 5,
    h: 5,
    home: 24,
    fish: 8,
    rugs: [23, 21, 12, 16, 9],
    holes: [22, 7],
    flour: 13,
    walls: [20, 5, 11, 3],
    yarn: 14,
    par: 22,
  },
  {
    w: 5,
    h: 5,
    home: 21,
    fish: 9,
    rugs: [12, 5, 1, 20, 19],
    holes: [16, 0],
    flour: 18,
    walls: [22, 11, 8, 3],
    yarn: 23,
    par: 20,
  },
  {
    w: 5,
    h: 5,
    home: 14,
    fish: 21,
    rugs: [2, 0, 8, 6],
    holes: [18, 5],
    flour: 15,
    walls: [16, 3, 22, 9],
    yarn: 12,
    par: 22,
  },
  {
    w: 5,
    h: 5,
    home: 22,
    fish: 4,
    rugs: [1, 10, 9, 20, 19],
    holes: [3, 12],
    flour: 17,
    walls: [18, 5, 24, 0],
    yarn: 21,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 14,
    fish: 22,
    rugs: [5, 9, 24, 6],
    holes: [7, 10],
    flour: 19,
    walls: [20, 15, 13, 23],
    yarn: 8,
    par: 16,
  },
  {
    w: 5,
    h: 5,
    home: 2,
    fish: 19,
    rugs: [24, 18, 22, 8],
    holes: [13, 0],
    flour: 11,
    walls: [7, 5, 12, 17],
    yarn: 14,
    par: 18,
  },
  {
    w: 5,
    h: 5,
    home: 16,
    fish: 2,
    rugs: [0, 7, 3, 15, 24],
    holes: [18, 14],
    flour: 4,
    walls: [11, 12, 19, 6],
    yarn: 5,
    par: 26,
  },
];

// H = bed, F = fish, Y = yarn, # = rock, o = hole, + = flour.
// A rug starts clean (r) or with a paw print (p). The bit follows the rug
// when the workshop swaps tiles, just like its star or moon pattern.
function room(par, ...rows) {
  const l = {
    w: rows[0].length, h: rows.length, par,
    rugs: [], holes: [], walls: [], flour: -1, prints: 0,
  };
  [...rows.join('')].forEach((tile, i) => {
    switch (tile) {
      case 'H': l.home = i; break;
      case 'F': l.fish = i; break;
      case 'Y': l.yarn = i; break;
      case '#': l.walls.push(i); break;
      case 'o': l.holes.push(i); break;
      case '+': l.flour = i; break;
      case 'p':
      case 'r':
        if (tile === 'p') l.prints |= 1 << l.rugs.length;
        l.rugs.push(i);
        break;
    }
  });
  return l;
}

const levels = [
  // Old prints and clean rugs
  room(10, '..p#', 'HrrF', '..p#'),
  room(12, '.H.r', '.#rp', '..F#', 'p..#'),
  room(12, '..H#', '..r.', 'p#pF', '..pr'),
  room(14, '#r.p', 'p#.#', 'F.rr', '..H.'),
  room(14, 'rH#F.', '#pr..', 'p....', 'p....'),
  room(16, '#..p', '..##', 'Frp.', 'rH.p'),
  room(14, '.pr#', 'pr.H', '.F..', 'p.#p'),
  room(16, 'pp#..', '.F...', 'r...r', 'H.#.p'),
  room(16, 'p.#.H', 'r.p..', 'p..p.', '.r#F.'),
  room(18, 'p##rp', 'r.#..', '.F..p', 'p..H.'),
  room(18, '.Hr#p', '.....', '#.r.#', 'F.prp'),
  room(20, '#H...', 'prp..', '.#.pF', 'rp#..'),
  // Narrow passages before the meal
  room(14, '....r', '.#.##', 'H.p#p', '.F.or', 'p.#..'),
  room(16, 'po...', '#p.Fp', '.p.pr', '..#..', 'r##.H'),
  room(16, '..pr#', '...p.', '.p#Hp', 'r.o..', 'F##..'),
  room(18, 'ppp.r', '..H#.', 'rF.#.', 'o#..p', 'p#.o.'),
  room(18, '..#p#', 'pH#r.', '..o..', '.#.pF', '....r'),
  room(20, 'po.H.', '##...', 'p#p.r', 'r.Frp', '..#..'),
  room(18, '#pop#', '....#', 'F#Hr#', 'poprp'),
  room(20, 'p.p.p', '#HrF#', '#r..#', 'po#.p', 'o...#'),
  room(20, '#pop#', 'H.o#p', '.#prF', '.pr.#'),
  room(22, 'poop.', '...r.', '.pr.#', 'H#...', 'r#F#p'),
  room(22, '..#.p', 'Ho.o.', '.#p##', '...pF', 'rp.rp'),
  room(24, 'op##p', '.o.r.', 'r#H..', '..p.p', 'p#.F.'),
  // Flour and neighbouring rugs
  room(16, 'p..Fr', '...##', 'ppr+p', '..#Hr', '..#..'),
  room(18, 'F..rH', '....r', '..r#p', '#.p.p', '#p+p#'),
  room(18, '##...', 'p+rFr', '#p.#.', '..r..', 'p.prH'),
  room(20, '..##p', '.H.o.', 'r.F##', '+rp.#', 'pp..p'),
  room(20, '..r+p', '.F#r#', '.o...', '.##pp', 'Hpr##'),
  room(22, '#F..p', 'p....', 'pr.#.', '#+..r', 'pp#.H'),
  room(20, '...pH', 'Fr.po', '##.#.', 'p+ro.', '.p##p'),
  room(22, '.F.o.', 'p#H..', '###rp', '..op+', 'rpp.r'),
  room(22, '#.r.H', 'p.+p.', '#Fro.', '###.p', 'p..o#'),
  room(24, '.p#op', 'p+#H.', '#rFrp', 'p#...', '.o...'),
  room(24, '.Hp#p', '.o.r+', 'r.#p#', '.p.#r', '.p.F.'),
  room(26, 'p##.H', '..#r.', 'r..ro', '..o+#', 'p.#pF'),
  // Combined routes
  room(22, '.rp..H', 'F.o.pr', '...r.r', '##..p+', '##p#op'),
  room(24, '#.o..p', '+p#.rr', 'p#.p.H', '#.p..p', 'r.F.o#'),
  room(24, 'pp.p.H', '.r#.#o', 'o+rF..', 'pr..#.', '#po.#p'),
  room(26, 'pr..p#', 'op.F.#', '.r.##p', '.+r..o', 'Hr...#'),
  room(26, '.p#rrp', '...H##', 'r..o.o', '.#.Fp+', 'p..p#p'),
  room(28, '.rp..', 'F#+.r', '##ppH', 'p.oor', 'p##p#'),
  room(26, '..#...', '...o..', 'r#Fp#p', '.p#.p#', 'pH.o+p'),
  room(28, 'rF...', 'pr#..', 'o+p#p', '#p#r#', '#Ho.p'),
  room(28, '#p#op', '#p+ro', 'p##rH', '.Fo.r', '#r.p#'),
  room(30, '#p#p.p', 'p+#.or', '#r.o.H', 'p#pF#.', '......'),
  room(30, 'rp.p..', 'F.p#.H', '####..', 'pr.op.', '#orp+o'),
  room(34, 'p+H.r.', '.r#p#o', '.op##.', 'r.#p#p', '.F.ro.'),
];
const extraLevels = [
  // Mirrored yarn
  room(12, 'rF.p', '....', 'Hp..', '#p#Y'),
  room(14, '#.H.', 'prYp', '..#F', 'p...'),
  room(14, 'r#r.', '....', 'ppHY', '#F.p'),
  room(16, 'Y#.p', '.Hr.', '.rp.', 'p.F#'),
  room(16, 'r..p.', '.H#.r', '...Y.', '.pF#p'),
  room(18, '.....', 'p.pH.', 'F##r.', '.prY.'),
  room(16, '..Fr.', '.r.p.', 'pH..#', 'Y.#p#'),
  room(18, '.H..', 'r..Y', 'rF#p', 'p#p.'),
  room(18, '..Y#', '..Hp', '.pr.', 'p#Fr'),
  room(20, '..H.p', '...Y.', 'Frr#p', 'p..##'),
  room(20, '..#YF', 'H..p#', 'rr.p.', '...#p'),
  room(22, '..pY', 'p.Hr', '.#.#', '..Fp'),
  // Yarn and narrow passages
  room(16, '.....', 'rHYpp', 'p...r', '..o..', '#rF##'),
  room(18, '....p', 'poH..', 'r.#FY', '#p#rp'),
  room(18, '##pYr', 'H.F..', '..pop', '..#or'),
  room(20, 'pp##p', '..oH.', 'F#...', 'rpYr.'),
  room(20, '.H..#', '.....', 'Y.#op', '.rp#p', 'Fp.o.'),
  room(22, '#F.r#', 'po.p.', '.H.o.', '#pYrp'),
  room(22, '.H..r', 'Y....', '...#p', '.#po.', 'For.#'),
  room(24, 'Yr.#p', 'rH.p.', 'r##.F', 'o..ro'),
  room(24, '.rp.r', '.#r##', '.oY..', '.p#.F', 'Ho#.p'),
  room(26, 'p.#pF', '.r..o', '..#.p', 'pY...', 'Ho.r#'),
  room(26, '#pp..', '#..H.', '..pYo', '..r#.', 'p#..F'),
  room(28, '.o.#Y', 'p#..H', '#.op.', 'pr..#', '#..Fp'),
  // Yarn, flour and narrow passages
  room(20, '..H.#', 'r...#', '+Yp.#', 'p..or', 'F..p#'),
  room(20, '#...p', '#o.##', '...p.', 'YFr+r', '.p#H.'),
  room(22, '.FpH.', 'p.#.Y', '+.#r.', 'p#o.o', '##p#r'),
  room(22, '..op.', 'Y.H.F', '#.#r+', 'pop.r', 'p..##'),
  room(24, '...#Y', 'p.r+p', 'p.##H', 'F##..', '.op..'),
  room(24, '#Yp..', '#r#.H', '..##p', 'p.or#', 'F..+p'),
  room(26, '#.H.#', '#p.p+', '....p', 'Yo##.', 'rrF.p'),
  room(26, 'p...r', '##rp+', '.oo#Y', 'H..#.', '#.rpF'),
  room(28, '#r..F', '.+#.r', 'pr.#o', 'p#Yp.', '.H.o#'),
  room(28, '#.o.p', '..Yp+', '.p#.H', 'F###o', '.r..p'),
  room(30, '#Yr.#', '#F#..', '.o.H.', 'p.p+r', 'p..p.'),
  room(32, 'Hr..r', '...pY', 'o.p+#', '.#.##', 'p...F'),
];
const templates = { C: originalLevels, A: originalExtraLevels, P: levels, Y: extraLevels };

const dirs = ['up', 'right', 'down', 'left'];
function step(l, p, d) {
  let x = (p % l.w) + [0, 1, 0, -1][d],
    y = Math.floor(p / l.w) + [-1, 0, 1, 0][d];
  return x < 0 || x >= l.w || y < 0 || y >= l.h ? -1 : y * l.w + x;
}
function solve(L, state, limit = 70000) {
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

// Each rug is a parity bit. A flour tile flips its four neighbouring rugs.
function boot(l) {
  return { p: l.home, yarn: l.yarn ?? -1, full: false, marks: l.prints ?? 0 };
}
// Six low bits for cat position and meal, then nine rug bits, then the yarn.
const stamp = s => s.p * 2 + Number(s.full) + s.marks * 64 + (s.yarn + 1) * 32768;
const done = (l, s) => s.full && s.p === l.home && !s.marks && s.yarn === (l.yarn ?? -1);
function options(l, s) {
  const a = {};
  dirs.forEach((d, i) => {
    const p = step(l, s.p, i);
    if (p < 0 || l.walls.includes(p) || (s.full && l.holes.includes(p))) return;
    let marks = s.marks;
    const flip = j => {
      let index = l.rugs.indexOf(j);
      if (index >= 0) marks ^= 1 << index;
    };
    const land = q => {
      flip(q);
      if (l.flour === q) for (let k = 0; k < 4; k++) flip(step(l, q, k));
    };
    let yarn = s.yarn;
    if (yarn >= 0) {
      const next = step(l, yarn, (4 - i) % 4);
      if (next >= 0 && !l.walls.includes(next)) {
        yarn = next;
        land(yarn);
      }
    }
    land(p);
    a[d] = { p, marks, yarn, full: s.full || p === l.fish };
  });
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

function paw(color) {
  return group(
    0, 0,
    ellipse(0, 7, 12, 9, color, N) +
      loop(4, i => dot(-14 + i * 9, -6 - (i === 1 || i === 2 ? 6 : 0), 4.7, color)),
    1, -15,
  );
}
function mat(x, y, kind, marked, z = 1) {
  const fill = ['mint', 'sea', 'blush', 'bread'][kind % 4];
  return group(
    x,
    y,
    rect(-32, -30, 64, 60, marked ? '#f6d1ac' : wash(fill), 11, '#956f49', 1.4) +
      rect(-27, -25, 54, 50, N, 7, marked ? '#c47647' : '#fffae7', 1.7, 'stroke-dasharray="3 4"') +
      (marked
        ? paw(A)
        : kind % 2
          ? path('M0 -17Q-25 -8 -12 9Q2 26 17 7Q-6 11 0 -17Z', I, '#a57548', 1.5)
          : star(0, 0, 0.97, I, '#ab6e40')),
    z,
  );
}
function passage(x, y, z = 1) {
  return group(
    x,
    y,
    rect(-31, -17, 62, 40, wash('bread'), 4) +
      path('M-21 13V-5Q0 -30 21 -5V13Z', '#6d5648') +
      line('M-17 13H17M-23 -12l-3 -4M21 -12l5 -4', '#d6ae70', 2),
    z,
  );
}
function wool(z = 1) {
  return group(
    0,
    0,
    shadow(-1, 22, 29) +
      line('M-27 23q5 -6 10 -2t27 -4', '#598c97', 3) +
      dot(0, 0, 22, wash('sea'), '#355865', 1.7) +
      line(
        'M-20 5Q-6 -11 15 -15M-14 14Q-4 -4 20 -9M-5 21Q-2 4 21 -3M-19 -8Q-11 -17 6 -20M9 19Q3 12 7 6M18 12L13 1',
        I,
        1.6,
      ) +
      line('M-15 -4Q-15 -10 -10 -18M-5 -8Q-7 -15 -5 -20M-12 15Q-2 -1 20 -8', '#497988', 1.7),
    z,
  );
}
function paint(l, s) {
  return grid(
    l,
    s,
    p => {
      const k = l.rugs.indexOf(p);
      if (k !== -1)
        return group(
          0,
          0,
          mat(0, 0, k, s.marks & (1 << k)),
          1,
          0,
          `data-flip="${p}" data-value="${(s.marks >> k) & 1}"`,
        );
      if (l.holes.includes(p))
        return passage(0, 0) + (s.full ? line('M-16 -12L16 12M16 -12L-16 12', '#ed8c67', 5) : '');
      if (l.flour === p)
        return (
          ellipse(0, 8, 26, 20, W, Line) +
          loop(9, i => dot(i * 5 - 22, 14 - ((i * i) % 18), 1.5, Line)) +
          loop(4, i => group(0, 0, arrow(26, 0, 0, K, 0.54), 1, i * 90))
        );
      if (l.home === p) return nest(0, 6);
      if (l.yarn === p)
        return (
          ellipse(0, 7, 31, 21, '#c5dcda', '#497988', 1.7) +
          ellipse(0, 5, 24, 15, '#f7f1d9', '#497988', 1.4) +
          line('M-7 6l7 -5 7 5', '#497988', 2)
        );
      if (l.fish === p && !s.full) return ellipse(0, 3, 30, 23, W, Line) + fish(0, 4) + spark(21, -24, 0.71);
      return '';
    },
    (point, z) => {
      let [x, y] = point(s.p);
      let r = movable('pet', x, y, cat(0, 0, 0.87 * z, s.full, s.full));
      if (s.yarn >= 0) {
        let [u, v] = point(s.yarn),
          same = s.yarn === s.p;
        const k = l.rugs.indexOf(s.yarn),
          offset = same || k !== -1 || s.yarn === l.fish || s.yarn === l.home;
        r += movable(
          'wool',
          u + (offset ? 15 * z : 0),
          v + (offset ? 13 * z : 0),
          wool((offset ? 0.8 : 1.04) * z),
        );
        if (cue && valid[cue]) {
          const [tx, ty] = point(valid[cue].yarn);
          r += ellipse(tx, ty, 27 * z, 27 * z, N, '#367e97', 3.4);
        }
      }
      let k = l.rugs.indexOf(s.p);
      if (k !== -1 && s.marks & (1 << k))
        r += group(x + 23 * z, y + 20 * z, dot(0, 0, 12, A, I) + label(0, 1, '!', 19, W));
      return r;
    },
  );
}
function message(l, s) {
  return s.yarn >= 0
    ? !s.full
      ? 'challenge'
      : s.marks
        ? 'wash'
        : s.yarn !== l.yarn
          ? 'yarnHome'
          : 'back'
    : s.full
      ? s.marks
        ? 'wash'
        : 'back'
      : l.flour >= 0
        ? 'flour'
        : l.holes.length
          ? 'hole'
          : 'go';
}

function lessons() {
  return [fish(0, 0, 1.26), mat(0, 0, 1, true, 0.96), passage(0, 0, 1.06)];
}

function forecast(l, s, next) {
  if (s.yarn < 0) return '';
  const u = Math.min(400 / l.w, 353 / l.h),
    z = u / 80;
  const point = (p, x = 0, y = 0) => [
    210 + ((p % l.w) - (l.w - 1) / 2) * u + x,
    189 + (Math.floor(p / l.w) - (l.h - 1) / 2) * u + y,
  ];
  const [x, y] = point(s.yarn),
    [tx, ty] = point(next.yarn);
  let r = ellipse(tx, ty, 28 * z, 28 * z, N, '#337685', 3.4);
  if (s.yarn !== next.yarn) {
    r +=
      dashed(`M${x} ${y}L${tx} ${ty}`, '#337685', 2.6) +
      arrow((x + tx) / 2, (y + ty) / 2, (Math.atan2(ty - y, tx - x) * 180) / Math.PI, '#337685', 0.78 * z);
  }
  return r;
}

const hasVariant = l => l.yarn !== undefined,
  movableKeys = ['home', 'fish', 'rugs', 'holes', 'flour', 'walls', 'yarn'];

const isPair = () => true;
function canMove(l, p) {
  if (p < 0 || p >= l.w * l.h) return false;
  return !(l.hinges?.includes(p) || l.hinges?.some((h, i) => step(l, h, l.angles[i]) === p));
}
function applyEdit(l, a, b) {
  if (!canMove(l, a) || !canMove(l, b)) return false;
  const swap = v => (v === a ? b : v === b ? a : v);
  for (const k of movableKeys) {
    if (!Object.hasOwn(l, k)) continue;
    l[k] = Array.isArray(l[k]) ? l[k].map(swap) : swap(l[k]);
  }
  return true;
}
function editorArt(l) {
  const u = Math.min(400 / l.w, 353 / l.h),
    ox = 210 - (u * (l.w - 1)) / 2,
    oy = 189 - (u * (l.h - 1)) / 2;
  let svg = workshopImage(l);
  for (let p = 0; p < l.w * l.h; p++) {
    const x = ox + (p % l.w) * u,
      y = oy + Math.floor(p / l.w) * u;
    svg += canMove(l, p)
      ? editHit(p, x, y, u - 2, u - 2)
      : group(x, y, dot(0, 0, 7, K, I) + line('M-3 0h6', I, 1.7));
  }
  return svg;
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
  const re = new RegExp('^' + catalogId + '-([ACPY])([0-9A-Z]{2})-([0-9A-Z]{0,128})$');
  const match = re.exec(code);
  if (!match || match[3].length % 2) return null;
  const source = templates[match[1]];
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
  return catalogId + '-' + (mode ? 'Y' : 'P') + tileCode(index + 1).padStart(2, '0') + '-';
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
  const route = solve(l, boot(l));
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
const t = (id, values) => BooplandI18n.t(scope + '.' + id, values);
const saveKey = 'boopland:' + scope + ':2';
let saved = {},
  persist = true;
try {
  const storage = window.BooplandFeed?.storage ?? localStorage;
  const current = storage.getItem(saveKey);
  if (current) saved = JSON.parse(current) || {};
  else {
    // Keep the old save intact. Only the workshop still uses the same boards,
    // so carry over its replays and drafts, plus the selected level in each pack.
    const old = JSON.parse(storage.getItem('boopland:' + scope + ':1')) || {};
    saved = {
      mode: old.mode,
      index: old.index,
      extra: { index: old.extra?.index },
      library: old.library,
      custom: old.custom,
    };
  }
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
  const answer = solve(L, S);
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
const prints = el('prints');
prints.querySelector('svg').innerHTML = paw('currentColor');
function draw(k) {
  valid = done(L, S) ? {} : options(L, S);
  const count = L.rugs.filter((_, i) => S.marks & (1 << i)).length;
  prints.querySelector('b').textContent = count;
  prints.classList.toggle('clean', count === 0);
  prints.setAttribute('aria-label', t('prints', { count }));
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
  // Eating closes the holes. Only warn if this move really cut off every solution.
  const tooSoon = L.holes.length && S.full && !historyStack.at(-1)?.full && solve(L, S) === null;
  msg.className = tooSoon ? 'warn' : '';
  if (finished) msg.textContent = t('clear');
  else if (tooSoon || cue === 'undo') msg.textContent = t(tooSoon ? 'early' : 'stuck');
  else if (cue) msg.textContent = t('show') + ' · ' + t(cue);
  else msg.textContent = t(message(L, S));
  el('undo').disabled = historyStack.length === 0;
  el('redo').disabled = !redoMoves.length;
  el('undo').className = tooSoon || cue === 'undo' ? 'cue' : '';
  el('hint').disabled = finished;
  el('continue').hidden = !finished;
  if (finished) el('continue').textContent = (index + 1 < pack.length ? t('next') : t('map')) + ' →';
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
el('continue').onclick = next;
function preview(key) {
  board.querySelector('[data-trace]')?.remove();
  if (typeof forecast !== 'function' || !valid[key] || dialog.open) return;
  const drawing = forecast(L, S, valid[key], key);
  if (drawing)
    board.insertAdjacentHTML('beforeend', group(0, 0, drawing, 1, 0, 'pointer-events="none" data-trace'));
}
for (const kind of ['pointerover', 'focusin', 'pointerdown'])
  board.addEventListener(kind, e => preview(e.target.closest('[data-a]')?.dataset.a));
for (const kind of ['pointerout', 'focusout', 'pointercancel'])
  board.addEventListener(kind, () => preview(null));
function point(e) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(board.getScreenCTM().inverse());
}
board.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  drag = {
    p: point(e),
    a: e.target.closest('[data-a]')?.dataset.a,
    id: e.pointerId,
  };
  board.setPointerCapture(e.pointerId);
};
board.onpointercancel = e => {
  if (drag?.id === e.pointerId) drag = null;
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
  const { p, a } = drag,
    b = point(e),
    dx = b.x - p.x,
    dy = b.y - p.y;
  drag = null;
  if (Math.hypot(dx, dy) > 24) {
    // A blocked swipe must not turn into a tap on the starting tile.
    if (Math.abs(dx) > Math.abs(dy)) act(dx < 0 ? 'left' : 'right');
    else act(dy < 0 ? 'up' : 'down');
  } else if (a) act(a);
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
    act(dirs[idx]);
  } else if (c === 'z' || c === 'backspace') {
    e.preventDefault();
    undo();
  } else if (c === 'y') redo();
  else if (c === 'h') hint();
  else if (c === 'r') go(index);
  else if (c === '?') show('help');
  else if (c === 'm') openShelf();
  else if (/^[1-4]$/.test(c)) act(dirs[Number(c) - 1]);
});
window.addEventListener('boopland:languagechange', () => {
  draw();
  if (dialog.open) show(popup);
});
const start = window.BooplandFeed?.pick(levels.length);
const resumeMode =
  start === undefined && [1, 2].includes(saved.mode) && shelves[saved.mode].levels.length ? saved.mode : 0;
enter(resumeMode, start ?? shelves[resumeMode].index, true);
