'use strict';
const levels = [
  {
    w: 5,
    h: 3,
    start: 5,
    pad: 6,
    wedge: 8,
    gate: 7,
    home: 9,
    slits: [2],
    arches: [],
    water: [],
    walls: [12, 1, 3, 11, 13],
    par: 10,
  },
  {
    w: 5,
    h: 3,
    start: 10,
    pad: 6,
    wedge: 8,
    gate: 12,
    home: 14,
    slits: [2],
    arches: [],
    water: [],
    walls: [7],
    par: 16,
  },
  {
    w: 5,
    h: 3,
    start: 1,
    pad: 6,
    home: 9,
    gate: 7,
    slits: [2],
    wedge: 8,
    arches: [],
    water: [],
    walls: [12],
    par: 10,
  },
  {
    w: 5,
    h: 3,
    start: 0,
    pad: 1,
    home: 4,
    gate: 2,
    slits: [7],
    wedge: 8,
    arches: [],
    water: [],
    walls: [12],
    par: 12,
  },
  {
    w: 5,
    h: 3,
    start: 6,
    pad: 1,
    home: 8,
    gate: 7,
    slits: [2],
    wedge: 3,
    arches: [],
    water: [],
    walls: [12],
    par: 12,
  },
  {
    w: 5,
    h: 3,
    start: 0,
    pad: 1,
    home: 13,
    gate: 2,
    slits: [7],
    wedge: 3,
    arches: [],
    water: [],
    walls: [12],
    par: 11,
  },
  {
    w: 5,
    h: 3,
    start: 0,
    pad: 1,
    home: 4,
    gate: 2,
    slits: [7],
    wedge: 3,
    arches: [],
    water: [],
    walls: [12],
    par: 10,
  },
  {
    w: 5,
    h: 3,
    start: 0,
    pad: 11,
    home: 14,
    gate: 12,
    slits: [7],
    wedge: 13,
    arches: [],
    water: [],
    walls: [2],
    par: 12,
  },
  {
    w: 5,
    h: 3,
    start: 5,
    pad: 6,
    home: 8,
    gate: 7,
    slits: [2],
    wedge: 13,
    arches: [],
    water: [],
    walls: [12],
    par: 11,
  },
  {
    w: 5,
    h: 3,
    start: 10,
    pad: 6,
    home: 8,
    gate: 7,
    slits: [2],
    wedge: 13,
    arches: [],
    water: [],
    walls: [12],
    par: 12,
  },
  {
    w: 5,
    h: 3,
    start: 1,
    pad: 11,
    home: 3,
    gate: 12,
    slits: [7],
    wedge: 13,
    arches: [],
    water: [],
    walls: [2],
    par: 12,
  },
  {
    w: 5,
    h: 3,
    start: 0,
    pad: 1,
    home: 14,
    gate: 2,
    slits: [7],
    wedge: 3,
    arches: [],
    water: [],
    walls: [12],
    par: 12,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 16,
    home: 18,
    gate: 17,
    slits: [12],
    wedge: 3,
    arches: [0, 4],
    water: [],
    walls: [2, 7, 9],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 16,
    home: 8,
    gate: 17,
    slits: [12],
    wedge: 19,
    arches: [0, 4],
    water: [],
    walls: [2, 7, 14],
    par: 15,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 10,
    home: 13,
    gate: 12,
    slits: [17],
    wedge: 9,
    arches: [0, 3],
    water: [],
    walls: [7, 2, 14],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 11,
    pad: 1,
    home: 8,
    gate: 2,
    slits: [12],
    wedge: 3,
    arches: [10, 18],
    water: [],
    walls: [17, 7, 9],
    par: 11,
  },
  {
    w: 5,
    h: 4,
    start: 11,
    pad: 16,
    home: 9,
    gate: 17,
    slits: [12],
    wedge: 18,
    arches: [0, 4],
    water: [],
    walls: [7, 2, 19],
    par: 12,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 0,
    home: 3,
    gate: 2,
    slits: [7],
    wedge: 8,
    arches: [5, 19],
    water: [],
    walls: [17, 12, 9],
    par: 14,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 6,
    home: 3,
    gate: 2,
    slits: [12],
    wedge: 13,
    arches: [16, 19],
    water: [],
    walls: [7, 17, 8],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 10,
    home: 4,
    gate: 12,
    slits: [7],
    wedge: 13,
    arches: [5, 3],
    water: [],
    walls: [2, 17, 8],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 6,
    pad: 1,
    home: 13,
    gate: 7,
    slits: [12],
    wedge: 8,
    arches: [16, 3],
    water: [],
    walls: [2, 17, 9],
    par: 13,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 11,
    home: 13,
    gate: 12,
    slits: [7],
    wedge: 19,
    arches: [5, 14],
    water: [],
    walls: [2, 17, 4],
    par: 13,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 0,
    home: 4,
    gate: 2,
    slits: [12],
    wedge: 3,
    arches: [11, 14],
    water: [],
    walls: [17, 7, 19],
    par: 15,
  },
  {
    w: 5,
    h: 4,
    start: 5,
    pad: 6,
    home: 14,
    gate: 7,
    slits: [17],
    wedge: 13,
    arches: [16, 4],
    water: [],
    walls: [2, 12, 3],
    par: 13,
  },
  {
    w: 5,
    h: 4,
    start: 0,
    pad: 1,
    home: 13,
    gate: 12,
    slits: [2],
    wedge: 14,
    arches: [10, 9],
    water: [6, 4],
    walls: [7, 17, 16, 19],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 11,
    pad: 5,
    home: 14,
    gate: 12,
    slits: [7],
    wedge: 8,
    arches: [15, 18],
    water: [1, 3],
    walls: [2, 17, 0, 9],
    par: 17,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 10,
    home: 8,
    gate: 7,
    slits: [12],
    wedge: 14,
    arches: [1, 4],
    water: [0, 18],
    walls: [2, 17, 5, 3],
    par: 17,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 5,
    home: 13,
    gate: 12,
    slits: [7],
    wedge: 9,
    arches: [16, 3],
    water: [0, 19],
    walls: [17, 2, 10, 14],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 6,
    home: 3,
    gate: 2,
    slits: [17],
    wedge: 19,
    arches: [15, 8],
    water: [5, 4],
    walls: [12, 7, 10, 13],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 11,
    home: 13,
    gate: 12,
    slits: [2],
    wedge: 3,
    arches: [5, 4],
    water: [16, 8],
    walls: [17, 7, 0, 18],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 6,
    home: 14,
    gate: 17,
    slits: [7],
    wedge: 8,
    arches: [15, 3],
    water: [16, 18],
    walls: [2, 12, 0, 4],
    par: 15,
  },
  {
    w: 5,
    h: 4,
    start: 11,
    pad: 16,
    home: 4,
    gate: 17,
    slits: [12],
    wedge: 14,
    arches: [1, 19],
    water: [10, 18],
    walls: [2, 7, 6, 3],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 6,
    home: 13,
    gate: 7,
    slits: [12],
    wedge: 19,
    arches: [16, 9],
    water: [5, 8],
    walls: [17, 2, 1, 14],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 6,
    pad: 1,
    home: 4,
    gate: 2,
    slits: [12],
    wedge: 14,
    arches: [16, 19],
    water: [0, 3],
    walls: [7, 17, 15, 18],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 5,
    home: 8,
    gate: 2,
    slits: [7],
    wedge: 3,
    arches: [6, 4],
    water: [1, 13],
    walls: [17, 12, 16, 18],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 1,
    home: 14,
    gate: 7,
    slits: [2],
    wedge: 3,
    arches: [15, 18],
    water: [5, 9],
    walls: [12, 17, 0, 19],
    par: 16,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 6,
    home: 8,
    gate: 12,
    slits: [7, 16],
    wedge: 4,
    arches: [0, 14, 9],
    water: [15, 13],
    walls: [2, 17, 5, 18],
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 1,
    home: 13,
    gate: 7,
    slits: [2, 11],
    wedge: 9,
    arches: [16, 18, 19],
    water: [6, 14],
    walls: [17, 12, 0, 3],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 11,
    pad: 1,
    home: 13,
    gate: 17,
    slits: [7, 10],
    wedge: 14,
    arches: [6, 8, 3],
    water: [0, 19],
    walls: [2, 12, 15, 4],
    par: 22,
  },
  {
    w: 5,
    h: 4,
    start: 11,
    pad: 15,
    home: 18,
    gate: 12,
    slits: [17, 10],
    wedge: 13,
    arches: [16, 3, 19],
    water: [6, 9],
    walls: [2, 7, 1, 14],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 6,
    home: 4,
    gate: 7,
    slits: [2, 10],
    wedge: 18,
    arches: [1, 9, 14],
    water: [5, 8],
    walls: [17, 12, 15, 13],
    par: 26,
  },
  {
    w: 5,
    h: 4,
    start: 0,
    pad: 10,
    home: 18,
    gate: 17,
    slits: [2, 6],
    wedge: 3,
    arches: [1, 13, 9],
    water: [11, 19],
    walls: [7, 12, 15, 14],
    par: 20,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 6,
    home: 4,
    gate: 17,
    slits: [7, 10],
    wedge: 14,
    arches: [0, 3, 8],
    water: [11, 9],
    walls: [12, 2, 1, 19],
    par: 22,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 0,
    home: 8,
    gate: 2,
    slits: [7, 16],
    wedge: 18,
    arches: [15, 19, 9],
    water: [11, 3],
    walls: [12, 17, 10, 4],
    par: 21,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 10,
    home: 14,
    gate: 2,
    slits: [7, 11],
    wedge: 8,
    arches: [15, 4, 9],
    water: [6, 3],
    walls: [17, 12, 16, 18],
    par: 27,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 6,
    home: 4,
    gate: 2,
    slits: [17, 0],
    wedge: 8,
    arches: [5, 14, 9],
    water: [10, 3],
    walls: [7, 12, 15, 13],
    par: 25,
  },
  {
    w: 5,
    h: 4,
    start: 6,
    pad: 5,
    home: 19,
    gate: 12,
    slits: [7, 1],
    wedge: 9,
    arches: [10, 14, 8],
    water: [0, 4],
    walls: [17, 2, 15, 3],
    par: 19,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 6,
    home: 18,
    gate: 12,
    slits: [7, 5],
    wedge: 13,
    arches: [16, 4, 3],
    water: [11, 9],
    walls: [17, 2, 0, 19],
    par: 16,
  },
];
const catalogId = 421;
const extraLevels = [
  {
    w: 5,
    h: 3,
    start: 11,
    pad: 6,
    home: 3,
    gate: 2,
    slits: [7],
    wedge: 8,
    arches: [],
    water: [],
    walls: [12],
    letter: 14,
    mailbox: 1,
    par: 18,
  },
  {
    w: 5,
    h: 3,
    start: 10,
    pad: 1,
    home: 3,
    gate: 2,
    slits: [7],
    wedge: 8,
    arches: [],
    water: [],
    walls: [12],
    letter: 11,
    mailbox: 6,
    par: 17,
  },
  {
    w: 5,
    h: 3,
    start: 0,
    pad: 1,
    home: 9,
    gate: 2,
    slits: [7],
    wedge: 3,
    arches: [],
    water: [],
    walls: [12],
    letter: 8,
    mailbox: 4,
    par: 17,
  },
  {
    w: 5,
    h: 3,
    start: 1,
    pad: 6,
    home: 9,
    gate: 7,
    slits: [2],
    wedge: 8,
    arches: [],
    water: [],
    walls: [12],
    letter: 11,
    mailbox: 0,
    par: 18,
  },
  {
    w: 5,
    h: 3,
    start: 0,
    pad: 6,
    home: 14,
    gate: 7,
    slits: [12],
    wedge: 8,
    arches: [],
    water: [],
    walls: [2],
    letter: 5,
    mailbox: 13,
    par: 18,
  },
  {
    w: 5,
    h: 3,
    start: 11,
    pad: 6,
    home: 8,
    gate: 7,
    slits: [2],
    wedge: 4,
    arches: [],
    water: [],
    walls: [12],
    letter: 9,
    mailbox: 5,
    par: 17,
  },
  {
    w: 5,
    h: 3,
    start: 11,
    pad: 6,
    home: 3,
    gate: 7,
    slits: [2],
    wedge: 14,
    arches: [],
    water: [],
    walls: [12],
    letter: 1,
    mailbox: 8,
    par: 18,
  },
  {
    w: 5,
    h: 3,
    start: 11,
    pad: 6,
    home: 3,
    gate: 7,
    slits: [2],
    wedge: 8,
    arches: [],
    water: [],
    walls: [12],
    letter: 0,
    mailbox: 10,
    par: 18,
  },
  {
    w: 5,
    h: 3,
    start: 6,
    pad: 11,
    home: 14,
    gate: 12,
    slits: [2],
    wedge: 13,
    arches: [],
    water: [],
    walls: [7],
    letter: 1,
    mailbox: 0,
    par: 18,
  },
  {
    w: 5,
    h: 3,
    start: 10,
    pad: 11,
    home: 8,
    gate: 12,
    slits: [2],
    wedge: 13,
    arches: [],
    water: [],
    walls: [7],
    letter: 6,
    mailbox: 1,
    par: 16,
  },
  {
    w: 5,
    h: 3,
    start: 1,
    pad: 11,
    home: 3,
    gate: 2,
    slits: [12],
    wedge: 14,
    arches: [],
    water: [],
    walls: [7],
    letter: 13,
    mailbox: 10,
    par: 18,
  },
  {
    w: 5,
    h: 3,
    start: 6,
    pad: 11,
    home: 14,
    gate: 12,
    slits: [7],
    wedge: 3,
    arches: [],
    water: [],
    walls: [2],
    letter: 8,
    mailbox: 9,
    par: 18,
  },
  {
    w: 5,
    h: 4,
    start: 5,
    pad: 1,
    home: 18,
    gate: 12,
    slits: [7],
    wedge: 3,
    arches: [10, 14],
    water: [],
    walls: [17, 2, 4],
    letter: 6,
    mailbox: 8,
    par: 23,
  },
  {
    w: 5,
    h: 4,
    start: 0,
    pad: 1,
    home: 3,
    gate: 17,
    slits: [2],
    wedge: 13,
    arches: [6, 4],
    water: [],
    walls: [12, 7, 9],
    letter: 16,
    mailbox: 18,
    par: 27,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 15,
    home: 9,
    gate: 17,
    slits: [2],
    wedge: 3,
    arches: [1, 19],
    water: [],
    walls: [7, 12, 4],
    letter: 6,
    mailbox: 5,
    par: 23,
  },
  {
    w: 5,
    h: 4,
    start: 11,
    pad: 10,
    home: 8,
    gate: 7,
    slits: [12],
    wedge: 9,
    arches: [5, 14],
    water: [],
    walls: [2, 17, 18],
    letter: 19,
    mailbox: 15,
    par: 23,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 15,
    home: 4,
    gate: 7,
    slits: [17],
    wedge: 3,
    arches: [10, 18],
    water: [],
    walls: [12, 2, 14],
    letter: 11,
    mailbox: 16,
    par: 27,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 11,
    home: 13,
    gate: 7,
    slits: [17],
    wedge: 4,
    arches: [15, 9],
    water: [],
    walls: [2, 12, 18],
    letter: 16,
    mailbox: 0,
    par: 25,
  },
  {
    w: 5,
    h: 4,
    start: 5,
    pad: 0,
    home: 8,
    gate: 2,
    slits: [12],
    wedge: 9,
    arches: [11, 18],
    water: [],
    walls: [17, 7, 19],
    letter: 16,
    mailbox: 14,
    par: 27,
  },
  {
    w: 5,
    h: 4,
    start: 6,
    pad: 10,
    home: 18,
    gate: 17,
    slits: [7],
    wedge: 9,
    arches: [11, 8],
    water: [],
    walls: [2, 12, 3],
    letter: 16,
    mailbox: 14,
    par: 24,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 11,
    home: 14,
    gate: 2,
    slits: [12],
    wedge: 9,
    arches: [6, 8],
    water: [],
    walls: [17, 7, 18],
    letter: 4,
    mailbox: 5,
    par: 26,
  },
  {
    w: 5,
    h: 4,
    start: 0,
    pad: 5,
    home: 19,
    gate: 17,
    slits: [12],
    wedge: 18,
    arches: [15, 3],
    water: [],
    walls: [7, 2, 9],
    letter: 13,
    mailbox: 1,
    par: 23,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 6,
    home: 13,
    gate: 7,
    slits: [2],
    wedge: 8,
    arches: [5, 9],
    water: [],
    walls: [12, 17, 4],
    letter: 19,
    mailbox: 0,
    par: 24,
  },
  {
    w: 5,
    h: 4,
    start: 5,
    pad: 6,
    home: 3,
    gate: 7,
    slits: [17],
    wedge: 19,
    arches: [16, 4],
    water: [],
    walls: [2, 12, 14],
    letter: 8,
    mailbox: 15,
    par: 24,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 1,
    home: 19,
    gate: 2,
    slits: [12],
    wedge: 8,
    arches: [10, 4],
    water: [5, 3],
    walls: [17, 7, 0, 9],
    letter: 14,
    mailbox: 18,
    par: 28,
  },
  {
    w: 5,
    h: 4,
    start: 0,
    pad: 1,
    home: 18,
    gate: 7,
    slits: [12],
    wedge: 8,
    arches: [11, 19],
    water: [5, 3],
    walls: [17, 2, 15, 9],
    letter: 10,
    mailbox: 4,
    par: 26,
  },
  {
    w: 5,
    h: 4,
    start: 15,
    pad: 6,
    home: 14,
    gate: 17,
    slits: [12],
    wedge: 9,
    arches: [5, 3],
    water: [16, 19],
    walls: [2, 7, 10, 4],
    letter: 13,
    mailbox: 0,
    par: 27,
  },
  {
    w: 5,
    h: 4,
    start: 5,
    pad: 1,
    home: 13,
    gate: 12,
    slits: [2],
    wedge: 14,
    arches: [16, 9],
    water: [0, 18],
    walls: [7, 17, 15, 3],
    letter: 11,
    mailbox: 4,
    par: 24,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 11,
    home: 3,
    gate: 7,
    slits: [17],
    wedge: 18,
    arches: [15, 14],
    water: [6, 19],
    walls: [2, 12, 1, 9],
    letter: 8,
    mailbox: 5,
    par: 23,
  },
  {
    w: 5,
    h: 4,
    start: 6,
    pad: 15,
    home: 3,
    gate: 17,
    slits: [7],
    wedge: 8,
    arches: [11, 13],
    water: [16, 18],
    walls: [12, 2, 0, 4],
    letter: 19,
    mailbox: 10,
    par: 31,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 1,
    home: 14,
    gate: 17,
    slits: [2],
    wedge: 8,
    arches: [5, 4],
    water: [11, 18],
    walls: [12, 7, 15, 13],
    letter: 9,
    mailbox: 0,
    par: 24,
  },
  {
    w: 5,
    h: 4,
    start: 1,
    pad: 16,
    home: 18,
    gate: 7,
    slits: [17],
    wedge: 19,
    arches: [11, 14],
    water: [5, 8],
    walls: [12, 2, 15, 9],
    letter: 4,
    mailbox: 3,
    par: 27,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 5,
    home: 13,
    gate: 17,
    slits: [12],
    wedge: 3,
    arches: [1, 8],
    water: [6, 18],
    walls: [7, 2, 0, 4],
    letter: 19,
    mailbox: 10,
    par: 29,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 1,
    home: 4,
    gate: 17,
    slits: [12],
    wedge: 13,
    arches: [10, 19],
    water: [6, 18],
    walls: [7, 2, 15, 3],
    letter: 8,
    mailbox: 5,
    par: 30,
  },
  {
    w: 5,
    h: 4,
    start: 16,
    pad: 11,
    home: 9,
    gate: 7,
    slits: [12],
    wedge: 14,
    arches: [15, 19],
    water: [6, 3],
    walls: [17, 2, 0, 4],
    letter: 1,
    mailbox: 8,
    par: 23,
  },
  {
    w: 5,
    h: 4,
    start: 10,
    pad: 15,
    home: 4,
    gate: 17,
    slits: [12],
    wedge: 13,
    arches: [6, 14],
    water: [0, 8],
    walls: [2, 7, 5, 19],
    letter: 9,
    mailbox: 1,
    par: 28,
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

// Inner doll always moves. A stored shell acts as a weight, even when empty.
const boot = l => ({ p: l.start, b: -1, m: -1, key: false, post: l.letter !== undefined ? 0 : 2 });
const size = s => (s.b < 0 ? 3 : s.m < 0 ? 2 : 1);
const openGate = (l, s) => s.key || s.b === l.pad || s.m === l.pad;
const done = (l, s) => s.p === l.home && s.b < 0 && s.post === 2;
const stamp = s => ((((s.b + 1) * 32 + s.m + 1) * 32 + s.p) * 2 + Number(s.key)) * 3 + s.post;
function options(l, s) {
  let a = {},
    n = size(s);
  dirs.forEach((d, i) => {
    const p = step(l, s.p, i);
    if (p < 0 || l.walls.includes(p) || (p === l.gate && !openGate(l, s))) return;
    if ((l.slits.includes(p) && n > 1) || (l.arches.includes(p) && n > 2) || (l.water.includes(p) && n !== 3))
      return;
    a[d] = { ...s, p, key: s.key || (p === l.wedge && openGate(l, s)) };
  });
  if (!l.water.includes(s.p) && l.gate !== s.p) {
    if (n === 3) a.peel = { ...s, b: s.p };
    if (n === 2) a.peel = { ...s, m: s.p };
  }
  if (n === 1 && s.m === s.p) a.join = { ...s, m: -1 };
  if (n === 2 && s.b === s.p) a.join = { ...s, b: -1 };
  for (const q of Object.values(a)) {
    if (q.post === 0 && size(q) === 1 && q.p === l.letter) q.post = 1;
    if (q.post === 1 && size(q) === 2 && q.p === l.mailbox) q.post = 2;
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

function doll(x, y, n, z = 1, hollow = false) {
  const col = wash(['', 'cheddar', 'sea', 'apple'][n]);
  const shape = path(
    'M-23 -10C-49 -46 21 -75 31 -33Q34 -19 25 -9Q40 15 30 37Q21 52 -21 42Q-45 32 -23 -10Z',
    col,
  );
  return group(
    x,
    y,
    shadow(2, 44, 40) +
      shape +
      path('M-24 -9Q1 13 25 -8L27 3Q3 18 -29 1Z', I, '#98613d', 1.3) +
      line('M-30 15Q0 24 33 15', '#885339', 1.6) +
      ellipse(3, -25, 21, 20, wash('pearl')) +
      face(3, -24, 0.92) +
      path('M-15 -31Q-10 -51 13 -41L21 -34Q6 -40 2 -33L-6 -29 -7 -34Z', '#80512e') +
      star(1, 4, 0.52, Y) +
      loop(5, i => group(0, 31, ellipse(0, -7, 3, 5, I, K, 0.9), 1, i * 72)) +
      dot(0, 31, 3, A) +
      (hollow ? path('M-32 13Q0 5 33 13Q0 23 -32 13Z', '#704438') + line('M-29 14Q0 16 29 14', I) : ''),
    z * (0.45 + 0.19 * n),
  );
}
function paint(l, s) {
  return grid(
    l,
    s,
    p => {
      let r = '';
      if (l.letter === p && s.post === 0)
        r =
          rect(-25, -14, 51, 33, wash('cheddar'), 5) +
          line('M-24 -12L0 6 24 -12M-23 17L-8 1M24 18L9 0', K, 1.7) +
          dot(0, 4, 5, A, I) +
          dot(21, -19, 12, Y, K) +
          label(21, -19, 1, 17, K);
      if (l.mailbox === p)
        r =
          rect(-23, -17, 46, 42, wash('sea'), 6) +
          rect(-26, -21, 52, 11, wash('sea'), 4) +
          line('M-14 -1h28', K, 4) +
          dot(22, -21, 12, B, K) +
          label(22, -21, 2, 17, K) +
          (s.post === 2 ? label(0, 9, '✓', 26, M) : '');
      if (l.home === p) r = flag(-14, 21, 0.89);
      if (l.pad === p)
        r =
          rect(-31, -22, 62, 44, openGate(l, s) ? '#adc994' : '#f0a268', 8) +
          rect(-26, -17, 52, 34, N, 5, I) +
          label(0, 0, openGate(l, s) ? '✓' : '↓', 28, K);
      if (l.wedge === p)
        r =
          path('M-23 13L17 -18 22 13Z', wash('cheddar')) +
          dot(9, 2, 4, A) +
          line('M-8 -17l-8 -10m14 5l-3 -11', A, 3) +
          (s.key ? label(0, 0, '✓', 29, M) : '');
      if (l.gate === p)
        r =
          loop(2, i => rect(i ? 23 : -31, -25, 9, 50, wash('bread'), 3)) +
          (openGate(l, s)
            ? line('M-24 -26h47', M, 7) + label(0, 7, '✓', 24, M)
            : loop(4, i => rect(-20 + 11 * i, -29, 7, 56, wash('apple'), 2)) +
              rect(-26, -6, 54, 13, wash('bread'), 2));
      if (l.slits.includes(p) || l.arches.includes(p)) {
        let k = l.slits.includes(p) ? 1 : 2;
        r =
          rect(-31, -27, 62, 56, wash('bread'), 13) +
          path('M-20 29V4Q-19 -23 0 -23T20 4V29Z', '#806146') +
          doll(0, 3, k, 0.56) +
          dot(23, -20, 11, I, K) +
          label(23, -20, k, 17, K);
      }
      if (l.water.includes(p))
        r =
          rect(-35, -32, 70, 62, wash('sea'), 11, '#6c999a') +
          loop(3, i => line(`M-24 ${i * 14 - 12}q6 6 12 0t12 0t12 0t12 0`, I, 2.5));
      if (s.b === p) r += doll(s.m === p || s.p === p ? -15 : 0, 6, 3, 0.54, true);
      if (s.m === p) r += doll(s.b === p ? 14 : s.p === p ? -15 : 0, 8, 2, 0.57, true);
      if (s.b === p || s.m === p)
        r += group(
          0,
          27,
          rect(-25, -10, 50, 19, I, 6, Line) +
            label(
              0,
              0,
              (s.b === p ? '3' : '') + (s.b === p && s.m === p ? ' · ' : '') + (s.m === p ? '2' : ''),
              15,
              M,
            ),
        );
      return r;
    },
    (point, z) => {
      const [x, y] = point(s.p),
        n = size(s),
        over = s.b === s.p || s.m === s.p;
      return movable(
        'doll',
        x,
        y,
        button(
          s.m === s.p || (s.m < 0 && s.b === s.p) ? 'join' : 'peel',
          0,
          0,
          75 * z,
          78 * z,
          doll(over && s.m !== s.b ? 14 * z : 0, over ? -12 * z : 2 * z, n, over ? 0.58 * z : 0.7 * z) +
            (s.post === 1
              ? group(
                  20 * z,
                  -23 * z,
                  rect(-12, -8, 24, 16, wash('cheddar'), 3) + line('M-12 -8L0 0 12 -8', K, 1.3),
                  z,
                )
              : '') +
            group(-24 * z, -23 * z, dot(0, 0, 12, M, I) + label(0, 0, n, 17, W), z),
        ),
      );
    },
  );
}
function controls() {
  return [cmd('peel'), cmd('join', null, true)];
}
function message(l, s) {
  if (s.post === 0) return 'parcel';
  if (s.post === 1) return 'post';
  return s.key
    ? size(s) === 3
      ? 'finish'
      : 'get'
    : openGate(l, s)
      ? 'lock'
      : size(s) < 3
        ? 'pad'
        : l.water.length
          ? 'river'
          : 'go';
}

function lessons() {
  return [
    rect(-35, 12, 70, 25, wash('apple')) + doll(0, -5, 3, 0.69),
    path('M-31 18L22 -23 30 18Z', wash('cheddar')) + dot(13, 3, 6, A),
    doll(-11, 0, 2, 0.84, true) + doll(18, 11, 1, 0.79),
  ];
}

function forecast(l, s, next, k) {
  if (k !== 'peel' && k !== 'join') return '';
  const u = Math.min(400 / l.w, 353 / l.h),
    z = u / 80;
  const x = 210 + ((s.p % l.w) - (l.w - 1) / 2) * u,
    y = 189 + (Math.floor(s.p / l.w) - (l.h - 1) / 2) * u;
  return group(
    x,
    y,
    rect(-35, -34, 70, 68, '#fff7dfec', 9, M, 2) +
      doll(4, -1, size(next), 0.62) +
      dot(-24, -21, 10, A, I) +
      label(-24, -21, size(next), 16, W),
    z,
  );
}

const hasVariant = l => l.letter !== undefined,
  movableKeys = [
    'start',
    'home',
    'slits',
    'arches',
    'water',
    'gate',
    'pad',
    'letter',
    'mailbox',
    'wedge',
    'walls',
  ];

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
