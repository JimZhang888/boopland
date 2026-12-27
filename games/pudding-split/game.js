'use strict';
const levels = [
  {
    w: 5,
    h: 4,
    start: 0,
    goal: 15,
    vertical: 0,
    prep: [0],
    turns: [],
    walls: [9, 14],
    gate: -1,
    pad: -1,
    weight: 0,
    par: 8,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [19, 9],
    prep: [0, 16],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [11, 7],
    prep: [0, 6],
    turns: [],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [18, 10],
    prep: [1, 5],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [15, 14],
    prep: [1, 5],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [17, 6],
    prep: [0, 6],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [15, 19],
    prep: [1, 6],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [5, 15],
    prep: [1, 16],
    turns: [],
    par: 10,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [18, 19],
    prep: [1, 6],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [0, 9],
    prep: [1, 10],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    prep: [0, 10],
    turns: [],
    walls: [7, 8, 9, 16],
    gate: 18,
    pad: 20,
    weight: 1,
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: -1,
    gate: -1,
    weight: 0,
    walls: [9, 11],
    prep: [1, 6],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: 4,
    gate: 16,
    weight: 2,
    walls: [7, 24, 14],
    prep: [0, 15],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 6,
    gate: 17,
    weight: 1,
    walls: [13, 9, 20],
    prep: [0, 16],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 16,
    gate: 14,
    weight: 1,
    walls: [10, 15, 5],
    prep: [1, 6],
    turns: [],
    par: 10,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 15,
    gate: 18,
    weight: 3,
    walls: [6, 0, 19],
    prep: [1, 11],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 8,
    gate: 16,
    weight: 1,
    walls: [5, 10, 14],
    prep: [1, 10],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 8,
    gate: 6,
    weight: 2,
    walls: [16, 10, 15],
    prep: [0, 5],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 7,
    gate: 13,
    weight: 2,
    walls: [10, 0, 19],
    prep: [1, 11],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 13,
    gate: 10,
    weight: 2,
    walls: [7, 16, 15],
    prep: [0, 5],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 12,
    gate: 18,
    weight: 2,
    walls: [5, 8, 9],
    prep: [0, 6],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: 15,
    gate: 13,
    weight: 2,
    walls: [10, 9, 5],
    prep: [0, 16],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    prep: [1, 11],
    turns: [],
    walls: [7, 8, 9, 18],
    gate: 16,
    pad: 24,
    weight: 1,
    par: 22,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 8,
    gate: 17,
    weight: 1,
    walls: [5, 11, 16],
    prep: [1, 5],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 8,
    gate: 18,
    weight: 2,
    walls: [17, 0, 7, 5],
    prep: [1, 16],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: 0,
    gate: 11,
    weight: 1,
    walls: [18, 24, 14, 19],
    prep: [1, 15],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 10,
    gate: 17,
    weight: 2,
    walls: [9, 6, 18, 14],
    prep: [0, 10],
    turns: [],
    par: 20,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 11,
    gate: 19,
    weight: 1,
    walls: [6, 20, 10, 15],
    prep: [1, 10],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 16,
    gate: 6,
    weight: 2,
    walls: [14, 18, 5, 17],
    prep: [1, 6],
    turns: [],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: 18,
    gate: 16,
    weight: 1,
    walls: [24, 5, 9, 14],
    prep: [1, 10],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 6,
    gate: 18,
    weight: 1,
    walls: [10, 15, 11, 5],
    prep: [1, 16],
    turns: [],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 11,
    gate: 7,
    weight: 1,
    walls: [19, 0, 10, 20],
    prep: [1, 11],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: 8,
    gate: 18,
    weight: 2,
    walls: [10, 9, 6, 14],
    prep: [1, 16],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: 5,
    gate: 17,
    weight: 2,
    walls: [24, 8, 7, 19],
    prep: [1, 11],
    turns: [],
    par: 16,
  },
  {
    w: 6,
    h: 5,
    start: 0,
    goal: 24,
    vertical: 0,
    prep: [0, 12],
    turns: [],
    walls: [6, 7, 10, 11, 19, 20],
    gate: 21,
    pad: 24,
    weight: 1,
    par: 20,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: 12,
    gate: 19,
    weight: 2,
    walls: [17, 4, 5, 6],
    prep: [0, 11],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: 4,
    gate: 5,
    weight: 1,
    walls: [9, 8, 14, 13],
    prep: [0, 11],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: 7,
    gate: 17,
    weight: 1,
    walls: [24, 5, 10, 15],
    prep: [0, 5],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 20,
    gate: 6,
    weight: 1,
    walls: [19, 18, 8, 9],
    prep: [0, 11],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: 17,
    gate: 7,
    weight: 2,
    walls: [14, 19, 24, 15],
    prep: [1, 5],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: 11,
    gate: 18,
    weight: 2,
    walls: [9, 10, 6, 15],
    prep: [0, 16],
    turns: [],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 6,
    gate: 17,
    weight: 1,
    walls: [8, 19, 15, 20],
    prep: [0, 5],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 20,
    vertical: 0,
    pad: 13,
    gate: 16,
    weight: 1,
    walls: [19, 14, 5, 18],
    prep: [1, 10],
    turns: [],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 20,
    vertical: 0,
    pad: 5,
    gate: 18,
    weight: 2,
    walls: [4, 9, 14, 15],
    prep: [0, 6],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 21,
    vertical: 0,
    pad: 6,
    gate: 17,
    weight: 2,
    walls: [14, 18, 13, 9],
    prep: [0, 10],
    turns: [],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 8,
    gate: 13,
    weight: 1,
    walls: [15, 16, 0, 9],
    prep: [1, 16],
    turns: [],
    par: 18,
  },
  {
    w: 6,
    h: 5,
    start: 1,
    goal: 26,
    vertical: 0,
    prep: [1, 14],
    turns: [],
    walls: [6, 7, 10, 11, 21, 22],
    gate: 19,
    pad: 29,
    weight: 1,
    par: 22,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 21,
    vertical: 0,
    pad: 13,
    gate: 19,
    weight: 3,
    walls: [10, 15, 9, 5],
    prep: [1, 10],
    turns: [],
    par: 14,
  },
];
const catalogId = 457;
const extraLevels = [
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 10,
    gate: 7,
    weight: 2,
    walls: [12, 17, 11],
    prep: [0, 6],
    turns: [15, 18, 6, 22, 9, 14, 0, 2],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 11,
    gate: 8,
    weight: 1,
    walls: [18, 21, 17],
    prep: [0, 5],
    turns: [15, 13, 20, 10, 9, 14, 0, 2],
    par: 17,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 20,
    gate: 13,
    weight: 2,
    walls: [6, 8, 11],
    prep: [0, 11],
    turns: [7, 12, 17, 15, 9, 14, 0, 2],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 11,
    gate: 7,
    weight: 1,
    walls: [10, 21, 17],
    prep: [0, 15],
    turns: [23, 12, 13, 6, 9, 14, 0, 2],
    par: 15,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 7,
    vertical: 1,
    pad: 6,
    gate: 4,
    weight: 1,
    walls: [24, 8, 20],
    prep: [0, 15],
    turns: [23, 5, 14, 11, 7, 12, 0, 2],
    par: 9,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 8,
    vertical: 1,
    pad: 9,
    gate: 21,
    weight: 2,
    walls: [6, 12, 7],
    prep: [0, 15],
    turns: [20, 11, 10, 22, 8, 13, 0, 2],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 4,
    vertical: 1,
    pad: 6,
    gate: 8,
    weight: 2,
    walls: [13, 5, 20],
    prep: [0, 15],
    turns: [7, 21, 17, 18, 4, 9, 0, 2],
    par: 16,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 8,
    vertical: 1,
    pad: 20,
    gate: 12,
    weight: 2,
    walls: [7, 14, 9],
    prep: [0, 11],
    turns: [21, 19, 6, 17, 8, 13, 0, 2],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 8,
    gate: 6,
    weight: 2,
    walls: [22, 23, 13],
    prep: [0, 16],
    turns: [11, 18, 12, 4, 9, 14, 0, 2],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 9,
    vertical: 1,
    pad: 12,
    gate: 18,
    weight: 2,
    walls: [15, 6, 0],
    prep: [1, 5],
    turns: [7, 13, 16, 10, 9, 14, 1, 3],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 8,
    vertical: 1,
    pad: 9,
    gate: 12,
    weight: 2,
    walls: [7, 15, 17],
    prep: [0, 6],
    turns: [10, 4, 14, 20, 8, 13, 0, 2],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 6,
    vertical: 1,
    pad: 12,
    gate: 10,
    weight: 1,
    walls: [9, 19, 7],
    prep: [0, 16],
    turns: [15, 23, 4, 13, 6, 11, 0, 2],
    par: 11,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 18,
    gate: 8,
    weight: 1,
    walls: [21, 23, 11, 17],
    prep: [0, 15],
    turns: [22, 16, 15, 10, 9, 14, 0, 2],
    par: 15,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 22,
    gate: 10,
    weight: 2,
    walls: [8, 4, 13, 6],
    prep: [0, 16],
    turns: [11, 5, 15, 16, 9, 14, 0, 2],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 7,
    vertical: 1,
    pad: 18,
    gate: 8,
    weight: 1,
    walls: [6, 19, 0, 24],
    prep: [1, 5],
    turns: [9, 11, 5, 16, 7, 12, 1, 3],
    par: 11,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 8,
    vertical: 1,
    pad: 24,
    gate: 7,
    weight: 2,
    walls: [9, 14, 19, 21],
    prep: [0, 6],
    turns: [6, 5, 12, 22, 8, 13, 0, 2],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 9,
    vertical: 1,
    pad: 20,
    gate: 12,
    weight: 1,
    walls: [0, 5, 8, 21],
    prep: [1, 10],
    turns: [11, 15, 17, 13, 9, 14, 1, 3],
    par: 21,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 6,
    vertical: 1,
    pad: 4,
    gate: 10,
    weight: 1,
    walls: [7, 24, 23, 22],
    prep: [0, 16],
    turns: [5, 19, 12, 9, 6, 11, 0, 2],
    par: 11,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 9,
    vertical: 1,
    pad: 8,
    gate: 17,
    weight: 2,
    walls: [10, 23, 21, 7],
    prep: [1, 5],
    turns: [20, 16, 13, 12, 9, 14, 1, 3],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 9,
    vertical: 1,
    pad: 0,
    gate: 8,
    weight: 1,
    walls: [22, 10, 15, 5],
    prep: [1, 5],
    turns: [17, 21, 16, 13, 9, 14, 1, 3],
    par: 15,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 4,
    vertical: 1,
    pad: 22,
    gate: 7,
    weight: 1,
    walls: [10, 20, 21, 5],
    prep: [0, 5],
    turns: [17, 6, 24, 23, 4, 9, 0, 2],
    par: 15,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 9,
    vertical: 1,
    pad: 16,
    gate: 8,
    weight: 2,
    walls: [22, 23, 20, 17],
    prep: [1, 11],
    turns: [13, 5, 7, 11, 9, 14, 1, 3],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 8,
    gate: 18,
    weight: 2,
    walls: [5, 21, 10, 13],
    prep: [0, 16],
    turns: [12, 6, 15, 7, 9, 14, 0, 2],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 23,
    gate: 5,
    weight: 2,
    walls: [20, 22, 21, 7],
    prep: [0, 6],
    turns: [17, 15, 6, 11, 9, 14, 0, 2],
    par: 20,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 4,
    vertical: 1,
    pad: 20,
    gate: 7,
    weight: 1,
    walls: [18, 10, 16, 24],
    prep: [0, 6],
    turns: [15, 12, 23, 22, 4, 9, 0, 2],
    par: 23,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 9,
    vertical: 1,
    pad: 6,
    gate: 8,
    weight: 2,
    walls: [15, 17, 10, 5],
    prep: [1, 11],
    turns: [11, 12, 13, 20, 9, 14, 1, 3],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 4,
    vertical: 1,
    pad: 23,
    gate: 8,
    weight: 2,
    walls: [20, 24, 10, 15],
    prep: [0, 11],
    turns: [17, 11, 6, 21, 4, 9, 0, 2],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 20,
    gate: 7,
    weight: 1,
    walls: [18, 17, 6, 16],
    prep: [0, 15],
    turns: [5, 13, 4, 22, 9, 14, 0, 2],
    par: 15,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 8,
    vertical: 1,
    pad: 4,
    gate: 14,
    weight: 2,
    walls: [20, 17, 7, 19],
    prep: [0, 16],
    turns: [12, 24, 21, 22, 8, 13, 0, 2],
    par: 12,
  },
  {
    w: 5,
    h: 5,
    start: 1,
    goal: 7,
    vertical: 1,
    pad: 19,
    gate: 8,
    weight: 1,
    walls: [6, 16, 23, 11],
    prep: [1, 10],
    turns: [20, 10, 5, 24, 7, 12, 1, 3],
    par: 13,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 6,
    gate: 8,
    weight: 2,
    walls: [13, 20, 22, 12],
    prep: [0, 16],
    turns: [23, 10, 18, 21, 9, 14, 0, 2],
    par: 14,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 6,
    vertical: 1,
    pad: 8,
    gate: 7,
    weight: 1,
    walls: [5, 13, 22, 17],
    prep: [0, 10],
    turns: [20, 18, 12, 19, 6, 11, 0, 2],
    par: 13,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 8,
    vertical: 1,
    pad: 6,
    gate: 14,
    weight: 2,
    walls: [7, 16, 19, 4],
    prep: [0, 16],
    turns: [12, 5, 21, 20, 8, 13, 0, 2],
    par: 18,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 6,
    gate: 18,
    weight: 1,
    walls: [10, 4, 16, 20],
    prep: [0, 10],
    turns: [15, 23, 7, 22, 9, 14, 0, 2],
    par: 13,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 16,
    gate: 7,
    weight: 1,
    walls: [17, 23, 6, 22],
    prep: [0, 5],
    turns: [20, 12, 15, 10, 9, 14, 0, 2],
    par: 17,
  },
  {
    w: 5,
    h: 5,
    start: 0,
    goal: 9,
    vertical: 1,
    pad: 11,
    gate: 12,
    weight: 2,
    walls: [15, 8, 23, 10],
    prep: [0, 16],
    turns: [17, 6, 5, 13, 9, 14, 0, 2],
    par: 22,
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

// Parts retain their physical length and orientation. Their first square
// is the pivot on a turntable. A plate counts the entire part touching it.
const boot = l => ({ p: l.start, q: -1, n: 4, v: 0, u: 0 });
const stamp = s => [s.p, s.q, s.n, s.v, s.u].join('/');
function bar(l, p, n, v) {
  if (p < 0 || p >= l.w * l.h) return [];
  if (v ? Math.floor(p / l.w) + n > l.h : (p % l.w) + n > l.w) return [];
  return Array.from({ length: n }, (_, i) => p + (v ? l.w : 1) * i);
}
const pieces = (l, s) => [bar(l, s.p, s.n, s.v), bar(l, s.q, 4 - s.n, s.u)];
const ready = (l, s) => s.n === 4 && s.v === l.vertical && s.p === l.goal;
const done = ready;
function options(l, s) {
  const a = {},
    bars = pieces(l, s);
  if (s.n === 4) {
    for (let n = 1; n < 4; n++) a['cut' + n] = { ...s, n, q: bars[0][n], u: s.v };
    return a;
  }
  const cells = bars.flat().sort((a, b) => a - b);
  const v = Number(cells[1] - cells[0] === l.w);
  if (bar(l, cells[0], 4, v).join() === cells.join()) {
    const z = { p: cells[0], q: -1, n: 4, v, u: 0 };
    if (ready(l, z) || l.prep.includes(z.p)) a.join = z;
  }
  for (let j = 0; j < 2; j++) {
    const p = j ? s.q : s.p,
      t = j ? s.u : s.v,
      n = bars[j].length;
    const other = bars[1 - j],
      hold = other.includes(l.pad) && other.length === l.weight;
    function place(k, h, turn) {
      const b = bar(l, h, n, turn);
      if (b.length !== n || b.some(x => l.walls.includes(x) || other.includes(x) || (x === l.gate && !hold)))
        return;
      if (other.includes(l.gate) && !(b.includes(l.pad) && n === l.weight)) return;
      a[(j ? 'b' : 'a') + k] = j ? { ...s, q: h, u: turn } : { ...s, p: h, v: turn };
    }
    dirs.forEach((d, i) => place(d, step(l, p, i), t));
    if (l.turns.includes(p) && n > 1) place('rotate', p, 1 - t);
  }
  return a;
}
const hasVariant = l => l.vertical === 1;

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

function pudding(x, y, len, z = 1, pink = false, active = false, v = false) {
  const w = 80 * len - 14,
    h = 66,
    a = -33,
    b = a + w;
  let body = shadow((a + b) / 2, 34, w * 0.66, 8);
  body += path(
    `M${a} 21L${a + 5} -16Q${a + 7} -28 ${a + 18} -28H${b - 18}Q${b - 6} -28 ${b - 5} -17L${b} 18Q${b + 2} 34 ${b - 15} 34H${a + 15}Q${a} 34 ${a} 21Z`,
    wash(pink ? 'blush' : 'cheddar'),
    K,
    2.2,
  );
  body += path(
    `M${a + 5} -13Q${a + 4} -31 ${a + 18} -31H${b - 19}Q${b - 5} -31 ${b - 5} -12L${b - 11} -12Q${b - 17} -3 ${b - 20} -10H${a + 24}Q${a + 16} 6 ${a + 11} -11Z`,
    pink ? '#ba5243' : '#bf6f36',
    K,
    1.55,
  );
  body += line(`M${a + 15} -23Q${a + 23} -26 ${a + 32} -24M${b - 12} 1l3 18`, I, 3.5);
  body +=
    loop(len - 1, i => dashed('M' + (40 + i * 80) + ' -22V30', pink ? '#9c6650' : '#b98036', 1.5)) +
    face(0, 9, 1.21);
  if (active) body += ring((a + b) / 2, 1, w + 9, h + 8, M);
  return group(x, y, body, z, v ? 90 : 0);
}
const turnDisk = (x, y, z = 1) =>
  group(
    x,
    y,
    dot(0, 0, 28, wash('sea'), '#477781', 2.6) + line('M14 -4A15 15 0 1 1 6 -14M1 -21L8 -13 -1 -9', I, 3),
    z,
  );
function switchPad(x, y, weight, held = false) {
  return group(
    x,
    y,
    rect(-27, -19, 54, 44, '#85583e', 9) +
      rect(-27, -25, 54, 43, held ? wash('mint') : wash('apple'), 9) +
      line('M-14 -20h28', I, 2) +
      label(0, -3, weight, 26, W),
  );
}
const tray = (x, y, z = 1) =>
  group(
    x,
    y,
    rect(-35, -36, 70, 72, '#efc096', 12, '#a96c43', 2.2) +
      rect(-28, -29, 56, 57, wash('pearl'), 9, '#be8353', 1.6) +
      star(0, 0, 0.98),
    z,
  );
const fit = l => boardFit(l, 398, 344, 190);
let selected = 0;
function clearSelection(k) {
  selected = k?.startsWith('b') ? 1 : 0;
}
const choiceState = () => ({ selected });
function restoreChoice(state) {
  selected = S.n !== 4 && state?.selected === 1 ? 1 : 0;
}
function afterUndo(k) {
  if (S.n !== 4 && k?.startsWith('b')) selected = 1;
}
function replayPaint(l, s) {
  const prior = selected;
  try {
    selected = 0;
    return paint(l, s);
  } finally {
    selected = prior;
  }
}
function selectStack(j) {
  if (S.n === 4) return;
  selected = j;
  cue = null;
  draw();
  store();
}
function leadHint(k) {
  if (/^[ab]/.test(k)) selected = Number(k[0] === 'b');
}
const holding = (l, s) => pieces(l, s).some(b => b.includes(l.pad) && b.length === l.weight);
function paint(l, s) {
  const { u, z, pt, each } = fit(l),
    bars = pieces(l, s),
    ends = bar(l, l.goal, 4, l.vertical),
    hold = holding(l, s);
  let v = each(p => {
    if (l.walls.includes(p)) return block(0, 0, 79);
    let art = ends.includes(p) ? tray(0, 0) : tile(0, 0, 80, l.prep.includes(p));
    if (l.turns.includes(p)) art += turnDisk(0, 0, 0.78);
    if (l.prep.includes(p)) art += badge(-19, 19, '+', M, 0.95);
    if (p === l.pad) art += switchPad(0, 0, l.weight, hold);
    if (p === l.gate)
      art += hold
        ? badge(0, 0, '✓', M, 1.2)
        : loop(4, i => rect(-31 + 17 * i, -30, 9, 58, wash('blush'), 4, '#965e42')) +
          badge(0, 0, l.weight, A, 1.17);
    return art;
  });
  const [p, q] = pt(l.goal);
  v += ring(
    p + (l.vertical ? 0 : 1.5 * u),
    q + (l.vertical ? 1.5 * u : 0),
    (l.vertical ? 1 : 4) * u,
    (l.vertical ? 4 : 1) * u,
    '#ba6634',
  );
  for (let [j, b] of bars.entries()) {
    if (!b.length) continue;
    const [x, y] = pt(b[0]),
      t = j ? s.u : s.v;
    v += movable('slice' + j, x, y, pudding(0, 0, b.length, z, j === 1, s.n !== 4 && selected === j, t));
    if (s.n !== 4) {
      v += badge(x - 18 * z, y - 18 * z, j ? 'B' : 'A', j ? '#a7594d' : '#9a5b27', 0.84 * z);
      if (l.turns.includes(b[0]) && b.length > 1) v += turnDisk(x + 21 * z, y - 20 * z, 0.46 * z);
      v += b.map(id => focusBox(j, ...pt(id), u - 2, u - 2, '', j ? 'B' : 'A')).join('');
    }
  }
  // Leave a visible corner of the relay plate and weight pad even under a bar.
  const occupied = bars.flat();
  for (let id of occupied) {
    if (l.prep.includes(id)) v += group(...pt(id), badge(-22, 22, '+', M, 0.77), z);
    if (l.pad === id) v += group(...pt(id), badge(20, 21, l.weight, hold ? M : A, 0.91), z);
  }
  if (s.n === 4) {
    v += loop(3, i => {
      const [a, b] = pt(bars[0][i + 1]);
      return button(
        'cut' + (i + 1),
        a - (s.v ? 0 : u / 2),
        b - (s.v ? u / 2 : 0),
        u * 0.69,
        u * 0.82,
        badge(0, 0, '✂', M, 1.16 * z),
      );
    });
  } else {
    const prefix = selected ? 'b' : 'a';
    dirs.forEach((k, i) => {
      const key = prefix + k;
      if (!valid[key]) return;
      const dest = pieces(l, valid[key])[selected].filter(x => !bars[selected].includes(x));
      for (let id of dest)
        v += button(
          key,
          ...pt(id),
          u * 0.87,
          u * 0.87,
          group(0, 0, group(-21, 0, dirMark(0, 0, 1, M, 0.85)), z, (i - 1) * 90),
        );
    });
  }
  return v;
}
function forecast(l, s, next, k) {
  const { pt, u, z } = fit(l);
  if (k.startsWith('cut'))
    return pieces(l, next)
      .map((b, j) => fade(pudding(...pt(b[0]), b.length, z, j === 1, true, s.v), 0.79))
      .join('');
  const j = k[0] === 'b' ? 1 : 0,
    b = pieces(l, next)[j];
  return fade(pudding(...pt(b[0]), b.length, z, j === 1, true, j ? next.u : next.v), 0.56);
}
function flourish(l, b, s, k) {
  if (k.endsWith('rotate')) {
    const j = k[0] === 'b' ? 1 : 0;
    const turn = j ? s.u : s.v;
    board
      .querySelector('[data-key="slice' + j + '"]')
      ?.firstElementChild?.animate([{ rotate: turn ? '-90deg' : '90deg' }, { rotate: '0deg' }], {
        duration: 204,
        easing: 'ease-out',
      });
  }
  return (
    (holding(l, s) && !holding(l, b) ? spray(...fit(l).pt(l.gate)) : '') +
    (k === 'join' || k.startsWith('cut') ? spray(...fit(l).pt(k === 'join' ? s.p : s.q), 1.25) : '')
  );
}
function gesture(dx, dy, p, origin) {
  if (S.n === 4) return false;
  return ((origin === undefined ? selected : Number(origin)) ? 'b' : 'a') + direction(dx, dy);
}
function keyDir(i) {
  return S.n === 4 ? null : (selected ? 'b' : 'a') + dirs[i];
}
function actionName(k) {
  if (/^[ab](up|right|down|left|rotate)$/.test(k)) return k[0].toUpperCase() + ' · ' + t(k.slice(1));
  if (/^cut\d/.test(k)) return '✂ ' + k.slice(3) + ' + ' + (4 - k.slice(3));
}
function controls(l, s) {
  if (s.n === 4) return [cmd('cut1'), cmd('cut2'), cmd('cut3')];
  const a = selected ? 'b' : 'a';
  return [
    ui('change', selected ? 'B' : 'A', true),
    ...dirs.map((d, i) => cmd(a + d, ['↑', '→', '↓', '←'][i])),
    ...(l.turns.length ? [cmd(a + 'rotate', '↻')] : []),
    cmd('join', '', true),
  ];
}
function handleTool(k) {
  if (k !== 'change') return false;
  selectStack(1 - selected);
  return true;
}
function message(l, s) {
  if (s.n === 4) return 'split';
  if (valid.join && ready(l, valid.join)) return 'serve';
  if (valid.join && valid.join.p !== l.start) return 'merge';
  const prefix = selected ? 'b' : 'a';
  if (!Object.keys(valid).some(k => k.startsWith(prefix))) return 'switchPart';
  if (valid[prefix + 'rotate']) return 'canRotate';
  if (holding(l, s)) return 'open';
  return l.gate >= 0 ? 'press' : 'slide';
}
const lessons = () => [
  pudding(-27, 0, 3, 0.34) + badge(-12, 0, '✂', M, 0.72),
  switchPad(0, 0, 2),
  tray(0, 0, 0.92) + pudding(0, 0, 1, 0.61),
];
const isPair = () => false;
function allowed(l, p) {
  return (
    p < l.w * l.h &&
    !bar(l, l.goal, 4, l.vertical).includes(p) &&
    !bar(l, l.start, 4, 0).includes(p) &&
    ![l.pad, l.gate, ...l.turns, ...l.prep].includes(p)
  );
}
function applyEdit(l, a, b) {
  if (a !== b || !allowed(l, a)) return false;
  if (l.walls.includes(a)) l.walls.splice(l.walls.indexOf(a), 1);
  else l.walls.push(a);
  return true;
}
const editorArt = l => editGrid(l, fit(l), p => allowed(l, p));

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
