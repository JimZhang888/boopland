'use strict';
const scope = 'pocket-vault';
const levels = [
  {
    home: 12,
    chest: 2,
    gear: [0, 0, 0, 12, 4, 7, 11, 10, 3, 9, 4, 2, 0, 0, 11, 4],
    spike: [13, 4],
    hp: 3,
    flex: [10, 9],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [6, 2, 0, 11, 0, 11, 3, 0, 7, 0, 3, 5, 0, 12, 0, 4],
    spike: [4, 6],
    hp: 3,
    flex: [11, 0],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 3, 4, 4, 12, 2, 0, 0, 0, 4, 0, 7, 0, 4, 10, 0],
    spike: [8, 6],
    hp: 3,
    flex: [13, 4],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 4, 12, 3, 0, 6, 0, 0, 7, 2, 0, 0, 0, 0, 0],
    spike: [14, 10],
    hp: 3,
    flex: [4, 6],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 7, 1, 0, 1, 12, 0, 9, 3, 0, 2, 0, 0, 12, 0, 5],
    spike: [11, 10],
    hp: 3,
    flex: [2, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 0, 11, 0, 0, 5, 9, 0, 0, 0, 5, 6, 0, 0, 5, 11],
    spike: [13, 4],
    hp: 3,
    flex: [5, 14],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 3, 0, 2, 0, 3, 0, 6, 11, 0, 7, 0, 9, 0, 0, 0],
    spike: [8, 13],
    hp: 3,
    flex: [7, 5],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 9, 5, 0, 0, 0, 11, 2, 1, 9, 7, 0, 6, 0, 0],
    spike: [6, 14],
    hp: 3,
    flex: [8, 13],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [12, 0, 12, 0, 9, 0, 7, 10, 12, 10, 9, 0, 0, 0, 0, 0],
    spike: [13, 14],
    hp: 3,
    flex: [10, 7],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 5, 4, 0, 0, 0, 7, 2, 0, 0, 0, 10, 2],
    spike: [6, 0],
    hp: 3,
    flex: [4, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [9, 7, 0, 12, 0, 2, 0, 12, 10, 2, 10, 0, 0, 12, 12, 1],
    spike: [8, 3],
    hp: 3,
    flex: [3, 8],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 9, 0, 0, 2, 7, 0, 3, 1, 0, 10, 5, 0, 10, 3, 12],
    spike: [7, 15],
    hp: 3,
    flex: [13, 10],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 4, 5, 9, 11, 6, 12, 0, 1, 0, 12, 7, 0, 2, 0, 9],
    spike: [0, 6],
    hp: 3,
    flex: [6, 10],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 4, 0, 0, 12, 9, 12, 4, 2, 7, 3, 0, 0, 0, 2, 0],
    spike: [6, 5],
    hp: 3,
    flex: [6, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [6, 6, 0, 6, 6, 9, 7, 9, 5, 9, 2, 0, 0, 2, 10, 3],
    spike: [0, 1],
    hp: 3,
    flex: [15, 1],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 12, 0, 0, 0, 0, 3, 7, 3, 0, 0, 0, 7, 9, 2],
    spike: [5, 6, 11],
    hp: 2,
    flex: [2, 9],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 6, 7, 0, 6, 11, 0, 0, 4, 0, 10, 4, 0, 7, 9, 10],
    spike: [6, 1, 5],
    hp: 2,
    flex: [11, 14],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [12, 4, 0, 12, 7, 10, 6, 6, 3, 10, 6, 2, 0, 6, 7, 6],
    spike: [9, 1, 15],
    hp: 2,
    flex: [9, 10],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [7, 0, 4, 11, 10, 11, 6, 9, 12, 7, 0, 2, 5, 10, 0, 0],
    spike: [6, 11, 13],
    hp: 2,
    flex: [12, 8],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [11, 0, 5, 0, 11, 6, 10, 7, 9, 0, 0, 4, 0, 7, 1, 6],
    spike: [4, 5, 14],
    hp: 2,
    flex: [6, 2],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 3, 7, 12, 1, 0, 10, 10, 3, 12, 9, 7, 12, 3, 0],
    spike: [8, 13, 11],
    hp: 2,
    flex: [4, 2],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 5, 10, 11, 7, 0, 0, 7, 9, 12, 2, 3, 4, 1, 12, 0],
    spike: [6, 1, 10],
    hp: 2,
    flex: [12, 13],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 3, 0, 0, 5, 0, 0, 7, 11, 7, 4, 0, 6, 11, 4],
    spike: [14, 3, 0],
    hp: 2,
    flex: [13, 5],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 5, 0, 6, 9, 12, 0, 3, 3, 7, 10, 6, 7, 12, 12, 0],
    spike: [11, 7, 3],
    hp: 2,
    flex: [13, 7],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 7, 0, 1, 7, 2, 1, 0, 12, 0, 0, 2, 0, 3, 12, 11],
    spike: [9, 0, 8],
    hp: 2,
    flex: [3, 13],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 7, 11, 0, 0, 0, 7, 2, 0, 0, 2, 6, 2, 0, 9, 0],
    spike: [14, 9, 0],
    hp: 2,
    flex: [11, 14],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [7, 1, 12, 0, 0, 11, 0, 3, 11, 7, 0, 11, 0, 12, 0, 12],
    spike: [10, 5, 1],
    hp: 2,
    flex: [2, 7],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 11, 5, 4, 3, 11, 0, 7, 0, 7, 5, 1, 12, 0, 0, 0],
    spike: [12, 3, 4],
    hp: 2,
    flex: [4, 11],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [11, 10, 7, 0, 3, 11, 7, 0, 1, 4, 12, 0, 0, 3, 0, 0],
    spike: [0, 10, 8],
    hp: 2,
    flex: [13, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 0, 11, 0, 6, 4, 0, 0, 0, 0, 4, 4, 0, 0, 7, 0],
    spike: [9, 11, 5],
    hp: 2,
    flex: [10, 5],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [9, 0, 0, 12, 3, 9, 7, 0, 1, 0, 7, 9, 6, 1, 1, 0],
    spike: [12, 2, 7, 13],
    hp: 2,
    flex: [8, 3, 4],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 3, 0, 11, 7, 9, 12, 1, 0, 12, 4, 9, 0, 0, 7, 5],
    spike: [13, 8, 6, 5],
    hp: 2,
    flex: [15, 5, 11],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 1, 7, 5, 5, 6, 0, 0, 10, 0, 7, 3, 0, 0, 11, 0],
    spike: [13, 9, 11, 0],
    hp: 2,
    flex: [11, 4, 5],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [10, 0, 11, 4, 0, 7, 7, 5, 4, 1, 0, 4, 4, 10, 0, 0],
    spike: [4, 14, 8, 3],
    hp: 2,
    flex: [0, 9, 12],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [4, 0, 6, 4, 0, 0, 0, 4, 3, 0, 6, 7, 0, 7, 2, 0],
    spike: [2, 6, 5, 3],
    hp: 2,
    flex: [10, 2, 14],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 3, 0, 0, 0, 6, 7, 0, 9, 9, 4, 1, 7, 2, 2, 0],
    spike: [10, 3, 13, 0],
    hp: 2,
    flex: [1, 5, 13],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [1, 5, 12, 4, 0, 10, 7, 2, 3, 0, 7, 5, 4, 9, 6, 0],
    spike: [11, 7, 8, 13],
    hp: 2,
    flex: [3, 14, 12],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 10, 0, 0, 4, 11, 0, 2, 5, 7, 11, 0, 7, 0, 10],
    spike: [14, 7, 9, 0],
    hp: 2,
    flex: [6, 5, 8],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [12, 0, 0, 2, 0, 0, 6, 12, 1, 1, 4, 0, 9, 7, 7, 0],
    spike: [1, 12, 11, 2],
    hp: 2,
    flex: [6, 3, 7],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [1, 6, 0, 0, 0, 7, 1, 4, 7, 2, 6, 0, 0, 0, 9, 0],
    spike: [10, 1, 14, 0],
    hp: 2,
    flex: [14, 9, 1],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [9, 0, 7, 0, 7, 0, 3, 0, 9, 6, 10, 1, 4, 3, 3, 0],
    spike: [6, 7, 13, 5],
    hp: 2,
    flex: [10, 9, 8],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 5, 5, 3, 7, 7, 10, 4, 1, 0, 0, 9, 11, 11, 0],
    spike: [10, 4, 3, 11],
    hp: 2,
    flex: [3, 4, 13],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 4, 0, 4, 5, 0, 6, 0, 5, 6, 0, 7, 0, 7, 4, 0],
    spike: [4, 14, 12, 7],
    hp: 2,
    flex: [4, 9, 14],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 9, 12, 2, 6, 4, 11, 0, 11, 7, 1, 6, 0, 0, 0, 0],
    spike: [4, 3, 10, 8],
    hp: 2,
    flex: [5, 6, 2],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 1, 0, 4, 0, 3, 0, 7, 4, 7, 0, 5, 0, 0, 0, 0],
    spike: [2, 11, 4, 3],
    hp: 2,
    flex: [3, 5, 8],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [2, 0, 7, 7, 4, 0, 3, 0, 0, 2, 3, 0, 5, 9, 0, 0],
    spike: [4, 0, 8, 12, 6],
    hp: 2,
    flex: [10, 4, 13],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [3, 0, 4, 5, 10, 7, 10, 4, 0, 7, 1, 5, 0, 10, 9, 0],
    spike: [2, 10, 13, 11, 0],
    hp: 2,
    flex: [13, 2, 7],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [7, 0, 9, 0, 0, 2, 2, 0, 6, 12, 9, 12, 2, 0, 7, 0],
    spike: [11, 12, 2, 7, 3],
    hp: 2,
    flex: [10, 11, 12],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 5, 5, 7, 2, 0, 10, 10, 7, 3, 12, 0, 6, 0],
    spike: [0, 7, 3, 12, 6],
    hp: 2,
    flex: [14, 11, 9],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [1, 0, 10, 7, 0, 10, 4, 10, 0, 10, 0, 10, 4, 7, 0, 0],
    spike: [7, 14, 8, 10, 0],
    hp: 2,
    flex: [6, 5, 11],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [3, 0, 0, 0, 0, 4, 7, 0, 1, 11, 0, 6, 7, 0, 5, 0],
    spike: [14, 11, 0, 9, 5],
    hp: 2,
    flex: [11, 0, 9],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [9, 0, 0, 1, 0, 9, 10, 9, 3, 1, 0, 0, 0, 7, 7, 6],
    spike: [11, 8, 3, 1, 0],
    hp: 2,
    flex: [7, 8, 9],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [11, 0, 10, 7, 0, 6, 11, 0, 0, 5, 9, 5, 2, 3, 7, 0],
    spike: [2, 10, 5, 7, 11],
    hp: 2,
    flex: [9, 11, 10],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 2, 0, 0, 4, 7, 1, 1, 12, 0, 6, 10, 0, 0, 7, 0],
    spike: [4, 9, 7, 1, 10],
    hp: 2,
    flex: [0, 11, 6],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 10, 4, 11, 12, 0, 9, 7, 0, 3, 0, 7, 11, 5, 0],
    spike: [11, 14, 7, 3, 5],
    hp: 2,
    flex: [14, 4, 7],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [11, 7, 0, 6, 0, 9, 0, 7, 11, 0, 0, 2, 12, 4, 0, 0],
    spike: [14, 3, 12, 11, 0],
    hp: 2,
    flex: [13, 3, 11],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 7, 0, 4, 6, 0, 6, 0, 0, 7, 2, 4, 9, 1, 2, 0],
    spike: [6, 7, 4, 10, 3],
    hp: 2,
    flex: [4, 13, 14],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 10, 9, 0, 4, 1, 1, 7, 0, 3, 0, 0, 0, 7, 0, 1],
    spike: [9, 8, 11, 10, 15],
    hp: 2,
    flex: [5, 6, 1],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [7, 5, 2, 10, 0, 9, 12, 11, 2, 0, 7, 0, 2, 3, 11, 0],
    spike: [5, 6, 11, 12, 3],
    hp: 2,
    flex: [8, 7, 14],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 4, 6, 7, 0, 0, 0, 3, 12, 7, 4, 1, 0, 0],
    spike: [8, 10, 6, 13, 0],
    hp: 2,
    flex: [12, 4, 13],
    tool: true,
  },
];
const reserve = [
  {
    home: 12,
    chest: 3,
    gear: [0, 10, 9, 0, 0, 0, 1, 1, 10, 0, 7, 1, 0, 2, 3, 10],
    spike: [15, 14],
    hp: 3,
    flex: [2, 7],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [11, 0, 0, 0, 0, 2, 2, 3, 7, 1, 2, 0, 2, 4, 5, 0],
    spike: [7, 6],
    hp: 3,
    flex: [7, 14],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 2, 0, 0, 0, 0, 0, 3, 0, 3, 12, 7, 2, 12, 0, 0],
    spike: [9, 6],
    hp: 3,
    flex: [9, 10],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [9, 0, 0, 9, 11, 2, 7, 5, 10, 0, 12, 0, 0, 11, 5, 0],
    spike: [15, 5],
    hp: 3,
    flex: [5, 10],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 1, 10, 0, 0, 0, 0, 0, 7, 0, 12, 0, 0, 4, 0, 0],
    spike: [3, 5],
    hp: 3,
    flex: [2, 13],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [7, 0, 0, 9, 0, 11, 5, 0, 0, 7, 2, 0, 0, 3, 9, 0],
    spike: [3, 4, 6],
    hp: 2,
    flex: [10, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [12, 0, 0, 0, 7, 10, 12, 0, 0, 5, 1, 4, 0, 12, 7, 9],
    spike: [0, 11, 15],
    hp: 2,
    flex: [9, 5],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [1, 0, 0, 7, 11, 0, 7, 11, 0, 2, 0, 3, 0, 3, 0, 0],
    spike: [8, 7, 12],
    hp: 2,
    flex: [9, 4],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [6, 0, 7, 0, 6, 11, 3, 0, 0, 0, 11, 11, 0, 4, 12, 7],
    spike: [5, 8, 3],
    hp: 2,
    flex: [10, 11],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [12, 0, 0, 0, 0, 0, 5, 0, 12, 7, 0, 0, 0, 0, 5, 7],
    spike: [5, 1, 2],
    hp: 2,
    flex: [8, 6],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [12, 12, 0, 0, 7, 1, 0, 0, 0, 11, 3, 0, 0, 7, 0, 3],
    spike: [6, 5, 1],
    hp: 2,
    flex: [0, 10],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [7, 6, 0, 0, 0, 12, 0, 0, 3, 4, 7, 0, 0, 9, 2, 0],
    spike: [8, 11, 4],
    hp: 2,
    flex: [13, 9],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 12, 6, 0, 9, 1, 0, 0, 0, 7, 2, 0, 0, 6, 11, 7],
    spike: [10, 1, 5],
    hp: 2,
    flex: [2, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [12, 0, 0, 4, 3, 0, 0, 0, 0, 9, 0, 7, 0, 7, 11, 12],
    spike: [3, 14, 2],
    hp: 2,
    flex: [0, 4],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 2, 1, 0, 6, 0, 0, 3, 2, 7, 11, 7, 0, 0, 0],
    spike: [14, 7, 2],
    hp: 2,
    flex: [11, 5],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 3, 7, 7, 0, 11, 0, 12, 0, 6, 1, 12, 6, 0, 0, 0],
    spike: [7, 14, 4],
    hp: 2,
    flex: [1, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 10, 0, 3, 2, 3, 7, 0, 7, 5, 0, 0, 0, 0, 0, 0],
    spike: [5, 3, 15],
    hp: 2,
    flex: [4, 9],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 7, 12, 0, 0, 0, 0, 2, 0, 12, 7, 0, 10, 12, 0, 0],
    spike: [14, 2, 3],
    hp: 2,
    flex: [12, 13],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 9, 0, 7, 3, 2, 0, 0, 3, 5, 0, 1, 7, 0, 12, 0],
    spike: [14, 10, 6],
    hp: 2,
    flex: [1, 9],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 6, 0, 0, 0, 0, 7, 5, 6, 1, 4, 7, 0, 0, 1, 6],
    spike: [3, 7, 1],
    hp: 2,
    flex: [14, 1],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 5, 2, 0, 0, 1, 11, 0, 12, 4, 0, 6, 0, 0, 7, 9],
    spike: [11, 10, 9, 3],
    hp: 2,
    flex: [6, 5, 8],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 10, 11, 3, 0, 6, 11, 0, 0, 7, 7, 0, 0, 10, 4, 10],
    spike: [14, 2, 6, 5],
    hp: 2,
    flex: [15, 3, 6],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [2, 10, 6, 4, 7, 9, 1, 0, 4, 0, 12, 7, 0, 1, 0, 0],
    spike: [13, 9, 3, 6],
    hp: 2,
    flex: [8, 6, 0],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 7, 3, 0, 1, 6, 0, 0, 7, 2, 0, 4, 12, 1, 0],
    spike: [7, 12, 1, 8],
    hp: 2,
    flex: [12, 10, 6],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 2, 4, 0, 0, 6, 0, 0, 0, 3, 7, 0, 7, 0, 0],
    spike: [6, 14, 5, 3],
    hp: 2,
    flex: [6, 10, 2],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 4, 10, 5, 7, 10, 11, 0, 10, 0, 0, 7, 1],
    spike: [5, 9, 15, 0],
    hp: 2,
    flex: [4, 8, 9],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [2, 0, 7, 2, 3, 7, 2, 9, 1, 0, 0, 0, 0, 0, 11, 0],
    spike: [3, 13, 12, 14],
    hp: 2,
    flex: [3, 0, 14],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 10, 0, 0, 5, 1, 3, 0, 7, 7, 6, 0, 1, 9, 1, 0],
    spike: [13, 11, 14, 10],
    hp: 2,
    flex: [10, 1, 6],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 10, 12, 7, 6, 4, 3, 0, 0, 12, 0, 7, 0, 0, 6, 12],
    spike: [9, 0, 6, 10],
    hp: 2,
    flex: [15, 9, 4],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [10, 1, 7, 0, 0, 3, 0, 0, 3, 7, 0, 0, 6, 9, 1, 0],
    spike: [8, 13, 14, 5],
    hp: 2,
    flex: [5, 0, 12],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 12, 11, 11, 2, 0, 7, 7, 12, 3, 0, 10, 6, 10, 0],
    spike: [12, 10, 6, 2],
    hp: 2,
    flex: [5, 12, 9],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 7, 0, 4, 1, 10, 0, 10, 7, 12, 0, 9, 0, 0, 5, 0],
    spike: [5, 14, 12, 7],
    hp: 2,
    flex: [7, 5, 4],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 6, 12, 12, 7, 0, 10, 0, 0, 0, 9, 7, 0, 0],
    spike: [7, 10, 11, 12],
    hp: 2,
    flex: [5, 12, 4],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 4, 0, 1, 0, 0, 0, 11, 0, 7, 6, 0, 0, 7, 9, 0],
    spike: [10, 12, 14, 7],
    hp: 2,
    flex: [14, 7, 3],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [6, 2, 0, 0, 0, 10, 1, 6, 7, 12, 11, 10, 0, 7, 0, 0],
    spike: [14, 7, 2, 1],
    hp: 2,
    flex: [10, 9, 11],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [7, 5, 10, 0, 10, 0, 12, 4, 0, 5, 11, 7, 0, 0, 0, 11],
    spike: [13, 7, 2, 15, 8],
    hp: 2,
    flex: [4, 1, 7],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 4, 0, 0, 3, 7, 5, 5, 9, 1, 9, 1, 0, 0, 7, 0],
    spike: [4, 3, 10, 6, 11],
    hp: 2,
    flex: [7, 1, 9],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 11, 11, 10, 7, 2, 2, 11, 0, 0, 9, 7, 3, 10, 0, 0],
    spike: [2, 5, 3, 1, 9],
    hp: 2,
    flex: [5, 13, 6],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 5, 0, 0, 9, 1, 3, 9, 11, 0, 7, 0, 0, 7, 11, 3],
    spike: [5, 0, 6, 1, 14],
    hp: 2,
    flex: [1, 4, 15],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 4, 0, 5, 11, 0, 5, 7, 6, 0, 7, 9, 0, 0, 0, 4],
    spike: [15, 9, 8, 5, 1],
    hp: 2,
    flex: [15, 1, 8],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 9, 0, 6, 1, 11, 7, 0, 10, 12, 0, 7, 5, 0],
    spike: [7, 1, 6, 4, 10],
    hp: 2,
    flex: [11, 5, 10],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 4, 11, 7, 4, 7, 0, 4, 2, 9, 11, 0, 0, 6, 0, 0],
    spike: [11, 8, 10, 6, 7],
    hp: 2,
    flex: [4, 8, 10],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [11, 7, 0, 12, 0, 2, 5, 5, 9, 9, 11, 0, 9, 6, 7, 0],
    spike: [2, 6, 7, 5, 10],
    hp: 2,
    flex: [5, 10, 8],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 1, 0, 0, 1, 3, 0, 11, 3, 7, 4, 10, 0, 0, 0, 7],
    spike: [13, 7, 5, 11, 4],
    hp: 2,
    flex: [1, 10, 11],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 12, 0, 0, 3, 4, 12, 6, 0, 2, 2, 7, 0, 7, 10, 3],
    spike: [15, 14, 1, 9, 8],
    hp: 2,
    flex: [14, 9, 10],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 1, 12, 3, 0, 0, 0, 0, 2, 7, 5, 7, 1, 0, 0],
    spike: [14, 13, 11, 2, 8],
    hp: 2,
    flex: [4, 13, 3],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [5, 1, 11, 4, 11, 10, 0, 0, 4, 4, 10, 7, 0, 7, 0, 0],
    spike: [5, 10, 1, 15, 6],
    hp: 2,
    flex: [3, 8, 4],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [9, 4, 0, 10, 7, 1, 1, 7, 0, 0, 2, 0, 0, 0, 2, 0],
    spike: [3, 13, 6, 1, 5],
    hp: 2,
    flex: [10, 14, 6],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 6, 0, 5, 2, 6, 0, 9, 7, 0, 0, 0, 9, 4, 7, 0],
    spike: [13, 9, 7, 10, 2],
    hp: 2,
    flex: [5, 1, 4],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 11, 0, 10, 6, 0, 7, 11, 1, 0, 0, 7, 11, 0, 0],
    spike: [5, 10, 4, 6, 3],
    hp: 2,
    flex: [9, 5, 4],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 9, 0, 0, 7, 0, 0, 0, 11, 6, 0, 11, 0, 5, 10, 0],
    spike: [6, 10],
    hp: 3,
    flex: [1, 8],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 7, 12, 0, 10, 6, 0, 6, 6, 0, 10, 3, 12, 2, 0],
    spike: [9, 7],
    hp: 3,
    flex: [9, 13],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [4, 9, 0, 10, 0, 0, 12, 7, 0, 10, 0, 1, 11, 12, 1, 0],
    spike: [14, 2],
    hp: 3,
    flex: [14, 12],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [11, 6, 0, 0, 0, 11, 1, 1, 0, 7, 9, 0, 9, 11, 6, 0],
    spike: [1, 5],
    hp: 3,
    flex: [0, 13],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [10, 0, 0, 2, 0, 0, 7, 4, 6, 12, 9, 5, 0, 0, 6, 0],
    spike: [15, 10],
    hp: 3,
    flex: [11, 9],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 1, 5, 3, 5, 4, 7, 0, 0, 3, 9, 0, 0, 9, 0, 12],
    spike: [2, 11, 3],
    hp: 2,
    flex: [9, 2],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 2, 0, 0, 11, 7, 12, 0, 7, 3, 0, 0, 3, 0, 0],
    spike: [5, 10, 1],
    hp: 2,
    flex: [2, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [6, 7, 0, 0, 11, 3, 0, 1, 12, 12, 10, 10, 0, 0, 0, 7],
    spike: [7, 8, 6],
    hp: 2,
    flex: [5, 10],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 7, 2, 0, 10, 12, 0, 10, 11, 0, 3, 2, 0, 10, 0, 7],
    spike: [0, 11, 14],
    hp: 2,
    flex: [7, 11],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [5, 4, 0, 0, 6, 3, 6, 1, 0, 7, 7, 1, 0, 11, 0, 11],
    spike: [5, 13, 0],
    hp: 2,
    flex: [4, 13],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [11, 7, 0, 7, 4, 5, 10, 0, 4, 11, 1, 9, 0, 0, 9, 6],
    spike: [10, 9, 0],
    hp: 2,
    flex: [5, 6],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 0, 0, 6, 9, 10, 3, 0, 10, 0, 6, 6, 0, 7, 0, 0],
    spike: [6, 3, 14],
    hp: 2,
    flex: [10, 6],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 7, 9, 11, 9, 4, 0, 2, 7, 0, 11, 3, 10, 1, 0],
    spike: [5, 11, 4],
    hp: 2,
    flex: [11, 3],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 7, 0, 7, 12, 10, 2, 9, 0, 3, 1, 0, 12, 12, 3, 0],
    spike: [10, 5, 13],
    hp: 2,
    flex: [7, 12],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [11, 0, 0, 6, 7, 0, 5, 0, 7, 0, 0, 0, 0, 0, 4, 0],
    spike: [9, 10, 13],
    hp: 2,
    flex: [3, 14],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [4, 0, 0, 0, 0, 1, 2, 7, 7, 12, 0, 9, 0, 2, 5, 0],
    spike: [10, 5, 2],
    hp: 2,
    flex: [14, 13],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 9, 4, 0, 7, 0, 6, 0, 7, 1, 0, 11, 5, 0, 0],
    spike: [14, 13, 4],
    hp: 2,
    flex: [13, 12],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [7, 0, 0, 6, 3, 2, 0, 0, 4, 2, 5, 0, 0, 0, 12, 7],
    spike: [1, 9, 11],
    hp: 2,
    flex: [8, 4],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [12, 12, 0, 3, 0, 0, 1, 7, 9, 7, 3, 11, 0, 0, 5, 0],
    spike: [14, 1, 8],
    hp: 2,
    flex: [0, 3],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [9, 1, 9, 0, 0, 11, 9, 7, 5, 0, 10, 7, 0, 0, 5, 10],
    spike: [13, 6, 0],
    hp: 2,
    flex: [10, 2],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [1, 0, 0, 0, 1, 3, 9, 0, 7, 12, 0, 6, 0, 6, 7, 0],
    spike: [9, 15, 0, 11],
    hp: 2,
    flex: [5, 13, 11],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [6, 0, 12, 5, 7, 3, 10, 0, 10, 7, 0, 0, 0, 10, 9, 5],
    spike: [8, 5, 0, 11],
    hp: 2,
    flex: [3, 8, 14],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [5, 9, 0, 0, 3, 7, 0, 3, 0, 2, 7, 0, 0, 0, 2, 0],
    spike: [8, 9, 6, 14],
    hp: 2,
    flex: [1, 9, 0],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [10, 9, 5, 7, 7, 11, 0, 0, 0, 12, 1, 5, 0, 12, 9, 0],
    spike: [0, 15, 13, 2],
    hp: 2,
    flex: [9, 2, 14],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 5, 12, 0, 6, 0, 0, 2, 11, 12, 2, 0, 7, 7, 0, 0],
    spike: [3, 8, 10, 6],
    hp: 2,
    flex: [4, 9, 1],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 7, 0, 0, 9, 2, 12, 11, 3, 4, 0, 7, 10, 0],
    spike: [12, 11, 6, 5],
    hp: 2,
    flex: [9, 11, 7],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [11, 0, 0, 0, 7, 12, 5, 7, 3, 4, 4, 0, 0, 4, 3, 0],
    spike: [11, 0, 13, 3],
    hp: 2,
    flex: [6, 13, 10],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [10, 0, 7, 3, 0, 7, 3, 0, 0, 11, 9, 0, 4, 2, 0, 0],
    spike: [0, 14, 9, 10],
    hp: 2,
    flex: [0, 6, 3],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [1, 11, 0, 7, 0, 0, 0, 3, 2, 4, 7, 2, 0, 0, 5, 9],
    spike: [4, 0, 8, 1],
    hp: 2,
    flex: [9, 11, 8],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 10, 12, 12, 0, 3, 0, 0, 11, 12, 4, 2, 0, 7, 6, 6],
    spike: [6, 10, 5, 3],
    hp: 2,
    flex: [3, 5, 11],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 0, 10, 0, 9, 7, 10, 10, 0, 0, 7, 9, 0, 11, 3, 11],
    spike: [4, 2, 8, 0],
    hp: 2,
    flex: [6, 15, 13],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 7, 4, 7, 5, 10, 3, 0, 0, 0, 0, 10, 4, 0, 0],
    spike: [10, 3, 12, 11],
    hp: 2,
    flex: [13, 7, 3],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 10, 5, 0, 0, 0, 7, 7, 5, 2, 10, 12, 6, 0, 0],
    spike: [0, 10, 3, 14],
    hp: 2,
    flex: [13, 9, 2],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 7, 0, 0, 6, 12, 10, 9, 0, 11, 7, 5, 2, 12, 0, 0],
    spike: [7, 9, 3, 2],
    hp: 2,
    flex: [4, 6, 13],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [4, 2, 7, 11, 4, 11, 1, 0, 0, 7, 0, 9, 0, 3, 2, 1],
    spike: [13, 10, 4, 6],
    hp: 2,
    flex: [11, 4, 3],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 0, 1, 5, 0, 9, 0, 0, 0, 11, 9, 0, 10, 7, 7],
    spike: [9, 5, 10, 3, 11],
    hp: 2,
    flex: [4, 6, 13],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [7, 0, 1, 6, 0, 0, 9, 0, 0, 6, 3, 5, 0, 7, 1, 0],
    spike: [9, 8, 14, 7, 6],
    hp: 2,
    flex: [14, 9, 2],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [12, 0, 11, 0, 0, 7, 3, 0, 0, 11, 2, 7, 0, 9, 0, 1],
    spike: [0, 8, 10, 15, 14],
    hp: 2,
    flex: [15, 0, 9],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [2, 7, 0, 2, 0, 4, 0, 0, 7, 12, 0, 10, 0, 2, 10, 0],
    spike: [7, 5, 9, 10, 2],
    hp: 2,
    flex: [13, 9, 0],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [7, 10, 5, 0, 12, 11, 7, 11, 4, 0, 12, 0, 0, 6, 4, 3],
    spike: [7, 9, 10, 4, 11],
    hp: 2,
    flex: [2, 10, 8],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 0, 3, 7, 2, 0, 0, 0, 7, 0, 2, 0, 5, 10, 9],
    spike: [6, 1, 14, 11, 5],
    hp: 2,
    flex: [3, 11, 5],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 11, 0, 6, 9, 1, 7, 0, 0, 6, 0, 0, 11, 7, 0],
    spike: [10, 9, 12, 8, 2],
    hp: 2,
    flex: [13, 4, 6],
    tool: true,
  },
  {
    home: 12,
    chest: 2,
    gear: [7, 0, 0, 0, 5, 3, 0, 0, 0, 9, 4, 6, 0, 7, 0, 0],
    spike: [8, 14, 10, 1, 6],
    hp: 2,
    flex: [4, 11, 5],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 2, 2, 7, 6, 12, 2, 7, 9, 2, 0, 0, 9, 11, 1, 0],
    spike: [14, 13, 9, 8, 1],
    hp: 2,
    flex: [2, 13, 6],
    tool: true,
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 7, 0, 12, 10, 0, 7, 0, 3, 0, 1, 4, 0, 0, 0, 0],
    spike: [13, 3, 8, 10, 15],
    hp: 2,
    flex: [4, 11, 3],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [6, 7, 6, 0, 1, 0, 0, 2, 0, 12, 9, 3, 0, 0, 7, 0],
    spike: [15, 9, 0, 4, 6],
    hp: 2,
    flex: [11, 2, 0],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [10, 0, 0, 0, 1, 0, 7, 7, 2, 2, 12, 0, 0, 1, 10, 0],
    spike: [1, 2, 9, 4, 11],
    hp: 2,
    flex: [13, 9, 8],
    tool: true,
  },
  {
    home: 12,
    chest: 3,
    gear: [1, 7, 2, 0, 6, 6, 10, 0, 9, 0, 5, 1, 0, 6, 7, 12],
    spike: [2, 15, 10, 0, 6],
    hp: 2,
    flex: [4, 6, 8],
    tool: true,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 2, 2, 7, 0, 0, 7, 0, 3, 11, 0, 6, 0, 3, 0, 0],
    spike: [7, 1, 5, 4, 13],
    hp: 2,
    flex: [8, 2, 11],
    tool: true,
  },
  {
    home: 15,
    chest: 4,
    gear: [1, 6, 3, 4, 0, 11, 0, 11, 9, 4, 4, 7, 0, 9, 7, 0],
    spike: [5, 8, 0, 1, 2],
    hp: 2,
    flex: [10, 3, 5],
    tool: true,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 7, 6, 0, 0, 0, 12, 6, 1, 0, 12, 3, 2, 2, 0],
    spike: [10, 5],
    hp: 3,
    flex: [11, 9],
    tool: false,
  },
  {
    home: 12,
    chest: 7,
    gear: [10, 3, 2, 10, 9, 0, 7, 0, 0, 0, 0, 2, 0, 6, 0, 0],
    spike: [4, 9],
    hp: 3,
    flex: [13, 11],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [1, 0, 7, 0, 0, 0, 3, 1, 1, 10, 0, 0, 5, 0, 4, 0],
    spike: [8, 4],
    hp: 3,
    flex: [14, 6],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [11, 11, 0, 6, 0, 10, 0, 5, 7, 2, 0, 12, 0, 0, 10, 1],
    spike: [13, 11],
    hp: 3,
    flex: [14, 9],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 12, 0, 0, 10, 9, 4, 11, 0, 6, 6, 0, 0, 0, 0, 7],
    spike: [6, 10],
    hp: 3,
    flex: [0, 10],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 7, 3, 5, 10, 10, 5, 6, 12, 7, 0, 0, 4, 0, 0, 0],
    spike: [6, 13, 5],
    hp: 2,
    flex: [7, 4],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 5, 0, 4, 0, 7, 0, 5, 4, 0, 5, 9, 7, 12, 10, 0],
    spike: [13, 14, 10],
    hp: 2,
    flex: [8, 7],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [7, 0, 10, 2, 12, 10, 0, 4, 2, 7, 9, 11, 12, 0, 0, 0],
    spike: [14, 10, 11],
    hp: 2,
    flex: [3, 5],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [2, 3, 0, 2, 10, 6, 12, 7, 0, 6, 7, 12, 0, 2, 10, 2],
    spike: [8, 15, 0],
    hp: 2,
    flex: [5, 4],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [3, 0, 5, 6, 11, 7, 10, 0, 3, 0, 11, 0, 0, 7, 0, 0],
    spike: [11, 9, 6],
    hp: 2,
    flex: [10, 0],
    tool: false,
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 2, 0, 12, 4, 7, 0, 9, 6, 0, 2, 0, 2, 7, 3],
    spike: [1, 11, 13],
    hp: 2,
    flex: [4, 9],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [4, 0, 0, 12, 0, 7, 2, 0, 6, 7, 0, 0, 0, 11, 5, 0],
    spike: [14, 3, 8],
    hp: 2,
    flex: [3, 13],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 1, 6, 2, 0, 7, 1, 7, 0, 1, 0, 3, 5, 0, 0],
    spike: [4, 11, 2],
    hp: 2,
    flex: [10, 13],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [7, 2, 6, 3, 0, 12, 4, 7, 5, 0, 3, 1, 10, 0, 12, 0],
    spike: [14, 2, 1],
    hp: 2,
    flex: [3, 5],
    tool: false,
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 9, 4, 0, 0, 4, 0, 9, 7, 0, 0, 10, 7, 0],
    spike: [0, 4, 7],
    hp: 2,
    flex: [3, 7],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 7, 2, 4, 4, 7, 9, 9, 0, 0, 4, 0, 0, 0],
    spike: [8, 13, 11],
    hp: 2,
    flex: [9, 4],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [5, 7, 0, 1, 7, 6, 3, 3, 0, 12, 10, 11, 0, 0, 11, 0],
    spike: [15, 9, 13],
    hp: 2,
    flex: [3, 7],
    tool: false,
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 5, 5, 3, 0, 7, 5, 1, 12, 7, 6, 11, 0, 4, 0, 0],
    spike: [8, 10, 3],
    hp: 2,
    flex: [13, 10],
    tool: false,
  },
  {
    home: 12,
    chest: 2,
    gear: [3, 11, 0, 1, 0, 6, 12, 4, 0, 0, 12, 0, 0, 7, 11, 7],
    spike: [1, 5, 4],
    hp: 2,
    flex: [6, 14],
    tool: false,
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 10, 0, 7, 12, 11, 11, 2, 1, 2, 0, 0, 0, 2, 7, 0],
    spike: [11, 6, 7],
    hp: 2,
    flex: [7, 5],
    tool: false,
  },
];

const expert = [
  {
    home: 15,
    chest: 1,
    gear: [2, 0, 1, 0, 0, 9, 4, 9, 10, 3, 0, 12, 1, 5, 7, 0],
    spike: [4, 5, 8],
    hp: 3,
    flex: [11, 2],
    tool: false,
    keys: [10],
    traps: [11],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 7, 3, 0, 2, 0, 1, 4, 0, 0, 0, 3, 6],
    spike: [2, 8, 5],
    hp: 3,
    flex: [7, 14],
    tool: false,
    keys: [13],
    traps: [7],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 6, 4, 7, 0, 9, 0, 6, 10, 10, 6, 3, 10, 0, 0],
    spike: [11, 1, 5],
    hp: 3,
    flex: [6, 10],
    tool: false,
    keys: [7],
    traps: [6],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 1, 0, 10, 0, 11, 1, 7, 0, 10, 3, 0, 0, 0, 2, 0],
    spike: [8, 1, 6],
    hp: 3,
    flex: [6, 5],
    tool: false,
    keys: [11],
    traps: [6],
  },
  {
    home: 12,
    chest: 2,
    gear: [7, 5, 0, 5, 0, 0, 10, 0, 1, 0, 0, 0, 0, 2, 10, 12],
    spike: [5, 1, 7],
    hp: 3,
    flex: [15, 13],
    tool: false,
    keys: [11],
    traps: [15],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 7, 0, 9, 6, 0, 0, 4, 0, 0, 4, 2, 0, 0, 0],
    spike: [7, 10, 14],
    hp: 3,
    flex: [11, 8],
    tool: false,
    keys: [0],
    traps: [11],
  },
  {
    home: 12,
    chest: 2,
    gear: [12, 9, 0, 11, 0, 6, 11, 10, 3, 7, 0, 6, 0, 0, 0, 12],
    spike: [13, 0, 6],
    hp: 3,
    flex: [6, 15],
    tool: false,
    keys: [4],
    traps: [6],
  },
  {
    home: 12,
    chest: 2,
    gear: [12, 7, 0, 1, 0, 0, 11, 11, 11, 9, 5, 5, 0, 10, 11, 1],
    spike: [10, 3, 8],
    hp: 3,
    flex: [8, 13],
    tool: false,
    keys: [5],
    traps: [8],
  },
  {
    home: 15,
    chest: 1,
    gear: [9, 0, 4, 7, 0, 0, 9, 0, 10, 0, 3, 11, 4, 1, 2, 0],
    spike: [7, 0, 11],
    hp: 3,
    flex: [6, 8],
    tool: false,
    keys: [5],
    traps: [6],
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 0, 12, 0, 0, 12, 4, 5, 0, 0, 12, 7, 0, 0, 0, 4],
    spike: [6, 10, 7],
    hp: 3,
    flex: [2, 6],
    tool: false,
    keys: [8],
    traps: [2],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 9, 0, 0, 0, 0, 0, 9, 2, 5, 5, 0, 1, 7, 2, 0],
    spike: [3, 9, 2],
    hp: 3,
    flex: [10, 14],
    tool: false,
    keys: [11],
    traps: [10],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 6, 10, 0, 0, 0, 0, 0, 10, 0, 7, 10, 0, 10, 0],
    spike: [4, 5, 9],
    hp: 3,
    flex: [14, 12],
    tool: false,
    keys: [6],
    traps: [14],
  },
  {
    home: 15,
    chest: 4,
    gear: [9, 0, 12, 1, 0, 5, 12, 0, 7, 9, 0, 0, 12, 12, 0, 0],
    spike: [5, 2, 14],
    hp: 3,
    flex: [9, 2],
    tool: false,
    keys: [7],
    traps: [9],
  },
  {
    home: 15,
    chest: 4,
    gear: [6, 0, 4, 9, 0, 2, 0, 0, 5, 6, 0, 12, 7, 0, 0, 0],
    spike: [3, 10, 0],
    hp: 3,
    flex: [5, 0],
    tool: false,
    keys: [6],
    traps: [5],
  },
  {
    home: 12,
    chest: 7,
    gear: [3, 0, 7, 9, 0, 0, 0, 0, 2, 1, 0, 0, 0, 9, 0, 10],
    spike: [13, 14, 11],
    hp: 3,
    flex: [13, 8],
    tool: false,
    keys: [10],
    traps: [13],
  },
  {
    home: 12,
    chest: 2,
    gear: [4, 0, 0, 0, 0, 12, 10, 1, 0, 4, 6, 0, 0, 0, 7, 0],
    spike: [3, 9, 10],
    hp: 3,
    flex: [0, 5],
    tool: true,
    keys: [13, 8],
    traps: [0, 5],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 0, 0, 0, 0, 0, 0, 12, 5, 0, 9, 7, 0, 1, 11, 0],
    spike: [0, 9, 3],
    hp: 3,
    flex: [8, 13],
    tool: true,
    keys: [4, 6],
    traps: [8, 13],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 7, 0, 12, 0, 9, 5, 0, 0, 0, 10, 6, 0, 0, 0, 6],
    spike: [3, 5, 15],
    hp: 3,
    flex: [3, 5],
    tool: true,
    keys: [4, 2],
    traps: [3, 5],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 6, 0, 5, 6, 0, 0, 10, 7, 0, 0, 0, 0],
    spike: [0, 5, 9],
    hp: 3,
    flex: [4, 7],
    tool: true,
    keys: [8, 15],
    traps: [4, 7],
  },
  {
    home: 15,
    chest: 4,
    gear: [10, 5, 0, 0, 0, 5, 0, 0, 11, 7, 0, 0, 3, 10, 10, 0],
    spike: [3, 7, 12],
    hp: 3,
    flex: [5, 1],
    tool: true,
    keys: [6, 10],
    traps: [5, 1],
  },
  {
    home: 12,
    chest: 7,
    gear: [1, 10, 10, 0, 0, 7, 12, 0, 1, 6, 0, 0, 0, 0, 0, 2],
    spike: [0, 6, 4],
    hp: 3,
    flex: [6, 1],
    tool: true,
    keys: [3, 13],
    traps: [6, 1],
  },
  {
    home: 12,
    chest: 2,
    gear: [2, 3, 0, 12, 0, 0, 9, 0, 0, 0, 4, 5, 0, 0, 7, 0],
    spike: [1, 0, 4],
    hp: 3,
    flex: [11, 6],
    tool: true,
    keys: [7, 9],
    traps: [11, 6],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 9, 10, 0, 4, 4, 0, 0, 6, 0, 0, 0, 3, 0, 7],
    spike: [9, 6, 13],
    hp: 3,
    flex: [9, 13],
    tool: true,
    keys: [4, 1],
    traps: [9, 13],
  },
  {
    home: 12,
    chest: 7,
    gear: [4, 11, 0, 7, 0, 0, 3, 0, 11, 3, 5, 0, 0, 5, 0, 4],
    spike: [10, 14, 1],
    hp: 3,
    flex: [10, 1],
    tool: true,
    keys: [4, 2],
    traps: [10, 1],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 3, 0, 0, 4, 7, 0, 0, 0, 3, 12, 5, 0, 2, 0, 2],
    spike: [0, 3, 10],
    hp: 3,
    flex: [9, 1],
    tool: true,
    keys: [8, 2],
    traps: [9, 1],
  },
  {
    home: 12,
    chest: 3,
    gear: [2, 12, 0, 0, 0, 0, 12, 0, 7, 0, 11, 6, 0, 3, 9, 12],
    spike: [2, 1, 13],
    hp: 3,
    flex: [13, 14],
    tool: true,
    keys: [7, 5],
    traps: [13, 14],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 9, 0, 0, 4, 0, 7, 0, 2, 6, 4, 1, 0, 1, 0, 0],
    spike: [9, 12, 5],
    hp: 3,
    flex: [13, 4],
    tool: true,
    keys: [14, 3],
    traps: [13, 4],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 0, 9, 0, 12, 9, 7, 1, 6, 12, 0, 0, 6, 0],
    spike: [1, 10, 5],
    hp: 3,
    flex: [11, 14],
    tool: true,
    keys: [12, 3],
    traps: [11, 14],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 12, 0, 0, 0, 7, 12, 1, 0, 0, 3, 0, 9, 4, 0, 0],
    spike: [13, 10, 12],
    hp: 3,
    flex: [7, 13],
    tool: true,
    keys: [4, 14],
    traps: [7, 13],
  },
  {
    home: 12,
    chest: 3,
    gear: [3, 7, 6, 0, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 0],
    spike: [8, 5, 11],
    hp: 3,
    flex: [0, 7],
    tool: true,
    keys: [6, 4],
    traps: [0, 7],
  },
  {
    home: 12,
    chest: 3,
    gear: [3, 0, 4, 0, 4, 2, 0, 3, 7, 0, 0, 0, 0, 9, 1, 0],
    spike: [14, 9, 5],
    hp: 2,
    flex: [0, 13],
    tool: true,
    keys: [11, 6],
    traps: [0, 13],
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 1, 10, 10, 0, 1, 0, 0, 2, 0, 12, 0, 0, 0, 0, 0],
    spike: [14, 15, 9],
    hp: 2,
    flex: [3, 8],
    tool: true,
    keys: [4, 6],
    traps: [3, 8],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 0, 0, 0, 7, 1, 9, 3, 0, 0, 0, 1, 0],
    spike: [13, 4, 10],
    hp: 2,
    flex: [14, 10],
    tool: true,
    keys: [5, 11],
    traps: [14, 10],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 3, 0, 0, 0, 11, 10, 0, 0, 5, 4, 2, 0, 7, 0],
    spike: [9, 1, 5],
    hp: 2,
    flex: [10, 11],
    tool: true,
    keys: [13, 4],
    traps: [10, 11],
  },
  {
    home: 12,
    chest: 7,
    gear: [6, 4, 9, 11, 6, 0, 7, 0, 0, 11, 6, 0, 0, 0, 5, 0],
    spike: [0, 14, 3],
    hp: 2,
    flex: [14, 4],
    tool: true,
    keys: [8, 13],
    traps: [14, 4],
  },
  {
    home: 12,
    chest: 3,
    gear: [1, 0, 0, 0, 0, 1, 12, 0, 12, 12, 0, 6, 0, 3, 0, 7],
    spike: [5, 2, 11],
    hp: 2,
    flex: [0, 8],
    tool: true,
    keys: [7, 4],
    traps: [0, 8],
  },
  {
    home: 15,
    chest: 1,
    gear: [9, 0, 4, 11, 0, 10, 7, 0, 0, 3, 10, 0, 10, 12, 0, 0],
    spike: [5, 10, 0],
    hp: 2,
    flex: [2, 12],
    tool: true,
    keys: [11, 8],
    traps: [2, 12],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 5, 0, 0, 4, 11, 0, 7, 0, 0, 4, 12, 0, 0, 0, 0],
    spike: [11, 14, 6],
    hp: 2,
    flex: [11, 10],
    tool: true,
    keys: [2, 9],
    traps: [11, 10],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 4, 9, 0, 1, 0, 0, 7, 0, 3, 1, 0, 0, 0, 0, 0],
    spike: [2, 9, 8],
    hp: 2,
    flex: [10, 2],
    tool: true,
    keys: [13, 6],
    traps: [10, 2],
  },
  {
    home: 12,
    chest: 7,
    gear: [10, 0, 0, 1, 0, 0, 9, 0, 12, 7, 5, 0, 0, 0, 2, 6],
    spike: [0, 8, 3],
    hp: 2,
    flex: [10, 8],
    tool: true,
    keys: [11, 5],
    traps: [10, 8],
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 0, 2, 0, 11, 4, 0, 0, 0, 1, 6, 2, 0, 0, 10, 0],
    spike: [6, 5, 11],
    hp: 2,
    flex: [11, 4],
    tool: true,
    keys: [1, 15],
    traps: [11, 4],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 0, 11, 11, 11, 0, 0, 4, 10, 7, 0, 0, 0, 0],
    spike: [8, 9, 6],
    hp: 2,
    flex: [5, 4],
    tool: true,
    keys: [0, 3],
    traps: [5, 4],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 4, 0, 4, 0, 0, 0, 0, 1, 0, 12, 0, 0, 7, 0],
    spike: [10, 5, 11],
    hp: 2,
    flex: [4, 2],
    tool: true,
    keys: [3, 8],
    traps: [4, 2],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 2, 6, 0, 11, 9, 0, 7, 6, 0, 12, 0, 0, 0, 0],
    spike: [7, 5, 9],
    hp: 2,
    flex: [3, 11],
    tool: true,
    keys: [1, 14],
    traps: [3, 11],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 7, 0, 0, 0, 0, 1, 9, 12, 0, 4, 2, 0, 12, 0, 0],
    spike: [10, 3, 8],
    hp: 2,
    flex: [7, 11],
    tool: true,
    keys: [4, 14],
    traps: [7, 11],
  },
  {
    home: 12,
    chest: 7,
    gear: [2, 0, 0, 0, 10, 0, 4, 0, 0, 9, 6, 3, 0, 0, 0, 7],
    spike: [0, 5, 14, 6],
    hp: 2,
    flex: [11, 9, 6],
    tool: true,
    keys: [8, 1],
    traps: [11, 9],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 1, 0, 0, 0, 0, 9, 0, 0, 2, 4, 2, 0, 1, 7, 12],
    spike: [11, 4, 10, 0],
    hp: 2,
    flex: [13, 10, 9],
    tool: true,
    keys: [2, 8],
    traps: [13, 10],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 0, 0, 0, 0, 6, 0, 0, 3, 0, 7, 9, 0, 0, 0],
    spike: [13, 7, 10, 8],
    hp: 2,
    flex: [12, 9, 6],
    tool: true,
    keys: [5, 0],
    traps: [12, 9],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 5, 0, 0, 0, 0, 2, 0, 7, 4, 0, 0, 0, 12, 4, 0],
    spike: [9, 3, 4, 10],
    hp: 2,
    flex: [14, 13, 1],
    tool: true,
    keys: [11, 15],
    traps: [14, 13],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 4, 6, 0, 9, 5, 7, 0, 0, 4, 0, 11, 0, 0, 10, 4],
    spike: [0, 10, 4, 5],
    hp: 2,
    flex: [2, 11, 14],
    tool: true,
    keys: [8, 3],
    traps: [2, 11],
  },
  {
    home: 15,
    chest: 4,
    gear: [2, 0, 7, 10, 0, 0, 5, 0, 9, 3, 10, 0, 0, 0, 5, 0],
    spike: [10, 13, 1, 3],
    hp: 2,
    flex: [9, 3, 8],
    tool: true,
    keys: [7, 12],
    traps: [9, 3],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 12, 0, 1, 5, 9, 0, 0, 0, 7, 11, 11, 0, 9, 0],
    spike: [5, 6, 9, 14],
    hp: 2,
    flex: [2, 4, 14],
    tool: true,
    keys: [13, 1],
    traps: [2, 4],
  },
  {
    home: 12,
    chest: 2,
    gear: [12, 3, 0, 0, 9, 12, 10, 0, 0, 12, 0, 0, 0, 10, 7, 11],
    spike: [13, 7, 4, 1],
    hp: 2,
    flex: [9, 15, 0],
    tool: true,
    keys: [11, 8],
    traps: [9, 15],
  },
  {
    home: 15,
    chest: 1,
    gear: [1, 0, 0, 0, 0, 0, 1, 0, 2, 3, 0, 0, 1, 0, 7, 0],
    spike: [13, 0, 7, 5],
    hp: 2,
    flex: [6, 0, 9],
    tool: true,
    keys: [11, 4],
    traps: [6, 0],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 9, 9, 11, 0, 12, 1, 0, 7, 9, 1, 11, 1, 12, 0],
    spike: [12, 13, 10, 11],
    hp: 2,
    flex: [3, 14, 6],
    tool: true,
    keys: [5, 8],
    traps: [3, 14],
  },
  {
    home: 12,
    chest: 3,
    gear: [9, 10, 0, 0, 0, 10, 12, 0, 12, 7, 0, 4, 0, 0, 0, 0],
    spike: [8, 11, 13, 5],
    hp: 2,
    flex: [1, 8, 6],
    tool: true,
    keys: [4, 14],
    traps: [1, 8],
  },
  {
    home: 12,
    chest: 7,
    gear: [11, 9, 2, 4, 0, 0, 3, 0, 5, 7, 10, 3, 0, 0, 0, 0],
    spike: [3, 10, 6, 2],
    hp: 2,
    flex: [11, 3, 10],
    tool: true,
    keys: [13, 14],
    traps: [11, 3],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 11, 10, 7, 0, 11, 9, 0, 0, 1, 0, 5, 0, 0, 0, 0],
    spike: [2, 9, 1, 14],
    hp: 2,
    flex: [6, 11, 1],
    tool: true,
    keys: [15, 13],
    traps: [6, 11],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 9, 1, 0, 12, 7, 0, 0, 0, 12, 9, 2, 0, 0, 0],
    spike: [0, 5, 13, 7],
    hp: 2,
    flex: [12, 10, 3],
    tool: true,
    keys: [8, 1],
    traps: [12, 10],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 12, 0, 7, 0, 5, 0, 5, 0, 6, 0, 10, 12, 0, 1, 0],
    spike: [14, 4, 8, 11],
    hp: 2,
    flex: [11, 1, 9],
    tool: true,
    keys: [6, 13],
    traps: [11, 1],
  },
  {
    home: 12,
    chest: 2,
    gear: [3, 6, 0, 0, 0, 0, 9, 7, 0, 1, 3, 11, 0, 1, 0, 0],
    spike: [1, 14, 9],
    hp: 3,
    flex: [1, 13],
    tool: false,
    keys: [4],
    traps: [1],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 10, 0, 0, 0, 12, 5, 2, 6, 0, 0, 0, 0, 12, 0, 7],
    spike: [7, 13, 14],
    hp: 3,
    flex: [13, 1],
    tool: false,
    keys: [10],
    traps: [13],
  },
  {
    home: 15,
    chest: 1,
    gear: [10, 0, 5, 9, 0, 9, 12, 6, 7, 0, 0, 10, 3, 10, 0, 0],
    spike: [6, 7, 5],
    hp: 3,
    flex: [5, 11],
    tool: false,
    keys: [14],
    traps: [5],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 0, 12, 11, 5, 0, 0, 10, 0, 10, 4, 0, 7, 0],
    spike: [6, 4, 13],
    hp: 3,
    flex: [5, 4],
    tool: false,
    keys: [8],
    traps: [5],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 11, 0, 0, 1, 4, 0, 4, 0, 2, 0, 0, 9, 7, 2],
    spike: [5, 15, 11],
    hp: 3,
    flex: [10, 6],
    tool: false,
    keys: [0],
    traps: [10],
  },
  {
    home: 15,
    chest: 4,
    gear: [3, 0, 2, 0, 0, 10, 10, 0, 0, 2, 11, 1, 11, 11, 7, 0],
    spike: [11, 5, 1],
    hp: 3,
    flex: [9, 12],
    tool: false,
    keys: [3],
    traps: [9],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 4, 0, 0, 10, 0, 7, 9, 4, 0, 0, 9, 0, 9, 0, 0],
    spike: [10, 2, 5],
    hp: 3,
    flex: [11, 1],
    tool: false,
    keys: [3],
    traps: [11],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 3, 0, 0, 3, 12, 11, 5, 4, 5, 0, 0, 7, 0],
    spike: [13, 2, 5],
    hp: 3,
    flex: [10, 6],
    tool: false,
    keys: [0],
    traps: [10],
  },
  {
    home: 15,
    chest: 4,
    gear: [11, 4, 0, 6, 0, 0, 6, 3, 0, 5, 0, 0, 0, 7, 0, 0],
    spike: [9, 7, 10],
    hp: 3,
    flex: [9, 3],
    tool: false,
    keys: [11],
    traps: [9],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 9, 11, 0, 0, 9, 0, 0, 7, 0, 0, 10, 0, 0, 0, 9],
    spike: [15, 10, 9],
    hp: 3,
    flex: [2, 11],
    tool: false,
    keys: [3],
    traps: [2],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 0, 5, 6, 3, 0, 0, 0, 7, 0, 0, 0, 11],
    spike: [2, 7, 4],
    hp: 3,
    flex: [5, 7],
    tool: false,
    keys: [13],
    traps: [5],
  },
  {
    home: 15,
    chest: 1,
    gear: [11, 0, 6, 6, 0, 0, 0, 7, 0, 2, 9, 5, 6, 1, 5, 0],
    spike: [3, 9, 10],
    hp: 3,
    flex: [11, 14],
    tool: false,
    keys: [5],
    traps: [11],
  },
  {
    home: 15,
    chest: 4,
    gear: [7, 12, 11, 0, 0, 10, 0, 9, 0, 5, 0, 0, 0, 0, 9, 0],
    spike: [10, 7, 11],
    hp: 3,
    flex: [9, 7],
    tool: false,
    keys: [12],
    traps: [9],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 2, 0, 6, 0, 7, 5, 0, 1, 9, 0, 9, 0, 0, 10, 0],
    spike: [0, 6, 12],
    hp: 3,
    flex: [14, 3],
    tool: false,
    keys: [10],
    traps: [14],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 0, 4, 0, 7, 12, 0, 6, 0, 10, 10, 9, 0, 12, 0],
    spike: [8, 3, 2],
    hp: 3,
    flex: [11, 3],
    tool: false,
    keys: [1],
    traps: [11],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 9, 0, 0, 0, 0, 6, 0, 0, 12, 7, 2, 1, 2, 0, 0],
    spike: [6, 13, 0],
    hp: 3,
    flex: [6, 12],
    tool: true,
    keys: [8, 2],
    traps: [6, 12],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 5, 0, 9, 0, 2, 0, 10, 9, 0, 0, 0, 0, 7, 10],
    spike: [5, 8, 11],
    hp: 3,
    flex: [15, 8],
    tool: true,
    keys: [0, 10],
    traps: [15, 8],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 1, 4, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 3, 0, 0],
    spike: [13, 7, 8],
    hp: 3,
    flex: [2, 1],
    tool: true,
    keys: [11, 14],
    traps: [2, 1],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 10, 6, 2, 10, 11, 7, 11, 0, 0, 4, 0, 0, 0, 0, 0],
    spike: [13, 14, 8],
    hp: 3,
    flex: [2, 7],
    tool: true,
    keys: [9, 11],
    traps: [2, 7],
  },
  {
    home: 12,
    chest: 7,
    gear: [1, 0, 0, 1, 3, 0, 10, 0, 11, 0, 12, 11, 0, 1, 0, 7],
    spike: [4, 13, 6],
    hp: 3,
    flex: [8, 10],
    tool: true,
    keys: [2, 14],
    traps: [8, 10],
  },
  {
    home: 12,
    chest: 2,
    gear: [3, 2, 0, 0, 0, 12, 11, 3, 2, 2, 0, 5, 0, 12, 7, 2],
    spike: [13, 1, 6],
    hp: 3,
    flex: [1, 8],
    tool: true,
    keys: [4, 10],
    traps: [1, 8],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 1, 10, 0, 0, 0, 1, 0, 1, 2, 9, 0, 0, 0, 6, 7],
    spike: [0, 5, 9],
    hp: 3,
    flex: [8, 2],
    tool: true,
    keys: [3, 13],
    traps: [8, 2],
  },
  {
    home: 15,
    chest: 1,
    gear: [2, 0, 9, 11, 7, 0, 6, 12, 12, 1, 4, 12, 6, 4, 0, 0],
    spike: [10, 9, 0],
    hp: 3,
    flex: [11, 13],
    tool: true,
    keys: [5, 14],
    traps: [11, 13],
  },
  {
    home: 12,
    chest: 7,
    gear: [9, 0, 0, 4, 4, 12, 0, 0, 7, 1, 0, 0, 0, 0, 0, 1],
    spike: [14, 13, 5],
    hp: 3,
    flex: [3, 4],
    tool: true,
    keys: [6, 10],
    traps: [3, 4],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 5, 3, 0, 6, 0, 7, 10, 0, 3, 5, 9, 11, 1, 3, 0],
    spike: [3, 1, 7],
    hp: 3,
    flex: [9, 10],
    tool: true,
    keys: [5, 8],
    traps: [9, 10],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 0, 12, 0, 11, 7, 12, 9, 10, 0, 4, 0, 0],
    spike: [1, 11, 5],
    hp: 3,
    flex: [13, 10],
    tool: true,
    keys: [14, 0],
    traps: [13, 10],
  },
  {
    home: 12,
    chest: 7,
    gear: [7, 0, 3, 5, 0, 9, 0, 0, 0, 4, 4, 6, 0, 0, 6, 0],
    spike: [11, 14, 5],
    hp: 3,
    flex: [2, 10],
    tool: true,
    keys: [1, 8],
    traps: [2, 10],
  },
  {
    home: 12,
    chest: 2,
    gear: [5, 0, 0, 0, 1, 11, 0, 7, 0, 1, 1, 0, 0, 0, 3, 3],
    spike: [0, 4, 13],
    hp: 3,
    flex: [14, 4],
    tool: true,
    keys: [6, 8],
    traps: [14, 4],
  },
  {
    home: 12,
    chest: 2,
    gear: [3, 0, 0, 0, 3, 6, 0, 0, 6, 0, 10, 12, 0, 12, 4, 7],
    spike: [3, 5, 8],
    hp: 3,
    flex: [8, 5],
    tool: true,
    keys: [9, 1],
    traps: [8, 5],
  },
  {
    home: 15,
    chest: 4,
    gear: [6, 0, 0, 7, 0, 5, 2, 1, 1, 12, 0, 0, 10, 5, 0, 0],
    spike: [10, 6, 0],
    hp: 3,
    flex: [6, 0],
    tool: true,
    keys: [14, 1],
    traps: [6, 0],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 0, 0, 0, 0, 10, 5, 6, 0, 0, 7, 6, 9, 0],
    spike: [8, 6, 10],
    hp: 2,
    flex: [9, 13],
    tool: true,
    keys: [3, 11],
    traps: [9, 13],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 12, 11, 0, 9, 3, 0, 0, 0, 0, 4, 3, 0, 0, 7, 6],
    spike: [10, 13, 9],
    hp: 2,
    flex: [11, 1],
    tool: true,
    keys: [8, 6],
    traps: [11, 1],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 2, 0, 9, 0, 11, 0, 0, 0, 0, 1, 2, 0, 3, 7, 0],
    spike: [5, 7, 11],
    hp: 2,
    flex: [10, 13],
    tool: true,
    keys: [6, 0],
    traps: [10, 13],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 2, 7, 0, 12, 0, 0, 0, 2, 4, 0, 0, 3, 0, 0],
    spike: [13, 10, 9],
    hp: 2,
    flex: [13, 5],
    tool: true,
    keys: [1, 8],
    traps: [13, 5],
  },
  {
    home: 12,
    chest: 3,
    gear: [5, 2, 4, 0, 6, 0, 0, 7, 10, 3, 0, 0, 0, 0, 10, 11],
    spike: [5, 2, 1],
    hp: 2,
    flex: [1, 2],
    tool: true,
    keys: [13, 11],
    traps: [1, 2],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 12, 7, 5, 0, 0, 2, 0, 0, 0, 0, 10, 4, 12, 0],
    spike: [5, 9, 13],
    hp: 2,
    flex: [2, 12],
    tool: true,
    keys: [6, 8],
    traps: [2, 12],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 4, 0, 0, 9, 0, 0, 0, 6, 7, 0, 0, 0, 0, 0],
    spike: [2, 6, 11],
    hp: 2,
    flex: [9, 2],
    tool: true,
    keys: [7, 8],
    traps: [9, 2],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 0, 0, 0, 7, 0, 4, 4, 0, 0, 12, 0, 2, 11, 0],
    spike: [7, 1, 9],
    hp: 2,
    flex: [13, 14],
    tool: true,
    keys: [12, 0],
    traps: [13, 14],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 0, 3, 0, 5, 0, 5, 5, 0, 7, 0, 0, 0, 3, 0],
    spike: [12, 7, 8],
    hp: 2,
    flex: [14, 5],
    tool: true,
    keys: [6, 0],
    traps: [14, 5],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 0, 0, 0, 0, 7, 1, 11, 0, 9, 0, 9, 0, 2, 9, 0],
    spike: [11, 0, 3],
    hp: 2,
    flex: [6, 11],
    tool: true,
    keys: [4, 10],
    traps: [6, 11],
  },
  {
    home: 15,
    chest: 4,
    gear: [7, 0, 2, 0, 0, 0, 0, 9, 3, 6, 9, 1, 0, 10, 4, 0],
    spike: [9, 3, 14],
    hp: 2,
    flex: [10, 11],
    tool: true,
    keys: [1, 6],
    traps: [10, 11],
  },
  {
    home: 15,
    chest: 1,
    gear: [11, 0, 2, 3, 9, 2, 0, 0, 0, 7, 5, 0, 0, 0, 0, 0],
    spike: [5, 4, 0],
    hp: 2,
    flex: [0, 3],
    tool: true,
    keys: [13, 6],
    traps: [0, 3],
  },
  {
    home: 15,
    chest: 1,
    gear: [4, 0, 1, 0, 0, 5, 11, 4, 7, 2, 0, 0, 0, 0, 10, 0],
    spike: [0, 5, 4],
    hp: 2,
    flex: [6, 2],
    tool: true,
    keys: [12, 11],
    traps: [6, 2],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 1, 4, 0, 7, 0, 6, 0, 12, 0, 0, 5, 0, 0],
    spike: [2, 1, 3],
    hp: 2,
    flex: [10, 13],
    tool: true,
    keys: [12, 14],
    traps: [10, 13],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 2, 0, 0, 6, 0, 7, 2, 11, 2, 0, 12, 0, 0],
    spike: [11, 7, 14],
    hp: 2,
    flex: [9, 10],
    tool: true,
    keys: [5, 2],
    traps: [9, 10],
  },
  {
    home: 15,
    chest: 4,
    gear: [10, 10, 0, 7, 0, 2, 2, 2, 0, 3, 0, 1, 0, 0, 0, 0],
    spike: [0, 1, 13, 6],
    hp: 2,
    flex: [11, 7, 6],
    tool: true,
    keys: [12, 14],
    traps: [11, 7],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 6, 0, 0, 10, 0, 0, 0, 6, 0, 0, 0, 7, 0, 0, 0],
    spike: [5, 10, 1, 4],
    hp: 2,
    flex: [1, 8, 4],
    tool: true,
    keys: [3, 11],
    traps: [1, 8],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 0, 0, 4, 0, 0, 2, 2, 0, 2, 7, 0, 0, 0, 0, 10],
    spike: [15, 9, 1, 5],
    hp: 2,
    flex: [6, 15, 7],
    tool: true,
    keys: [0, 11],
    traps: [6, 15],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 9, 11, 0, 0, 0, 7, 4, 0, 1, 0, 3, 11, 2, 10, 0],
    spike: [11, 14, 13, 3],
    hp: 2,
    flex: [14, 9, 11],
    tool: true,
    keys: [5, 4],
    traps: [14, 9],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 7, 4, 2, 0, 2, 1, 1, 0, 1, 0, 0, 9, 6, 0, 0],
    spike: [8, 3, 5, 2],
    hp: 2,
    flex: [3, 5, 13],
    tool: true,
    keys: [10, 0],
    traps: [3, 5],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 10, 10, 7, 0, 9, 0, 0, 11, 10, 0, 1, 10, 0, 0, 0],
    spike: [11, 2, 9, 6],
    hp: 2,
    flex: [2, 5, 9],
    tool: true,
    keys: [7, 14],
    traps: [2, 5],
  },
  {
    home: 12,
    chest: 2,
    gear: [4, 10, 0, 0, 12, 1, 10, 2, 7, 10, 11, 0, 0, 9, 0, 0],
    spike: [9, 6, 1, 7],
    hp: 2,
    flex: [7, 13, 10],
    tool: true,
    keys: [3, 14],
    traps: [7, 13],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 10, 0, 0, 5, 5, 7, 0, 0, 1, 0, 11, 0, 5, 4, 5],
    spike: [13, 3, 5, 1],
    hp: 2,
    flex: [9, 13, 11],
    tool: true,
    keys: [10, 8],
    traps: [9, 13],
  },
  {
    home: 12,
    chest: 3,
    gear: [12, 7, 0, 0, 0, 6, 0, 0, 0, 1, 6, 2, 0, 0, 0, 12],
    spike: [5, 0, 6, 11],
    hp: 2,
    flex: [0, 15, 10],
    tool: true,
    keys: [14, 2],
    traps: [0, 15],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 1, 1, 0, 5, 0, 2, 12, 0, 11, 11, 1, 6, 7, 0],
    spike: [2, 8, 3, 12],
    hp: 2,
    flex: [3, 10, 5],
    tool: true,
    keys: [1, 9],
    traps: [3, 10],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 0, 7, 12, 10, 4, 6, 1, 0, 4, 0, 0, 12, 0],
    spike: [9, 7, 14, 8],
    hp: 2,
    flex: [8, 14, 11],
    tool: true,
    keys: [1, 13],
    traps: [8, 14],
  },
  {
    home: 12,
    chest: 7,
    gear: [12, 2, 0, 0, 4, 0, 3, 0, 0, 7, 6, 6, 0, 0, 0, 11],
    spike: [2, 11, 3, 15],
    hp: 2,
    flex: [1, 10, 0],
    tool: true,
    keys: [14, 5],
    traps: [1, 10],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 10, 0, 0, 0, 0, 2, 0, 1, 0, 1, 10, 0, 0, 3, 7],
    spike: [8, 10, 7, 5],
    hp: 2,
    flex: [1, 11, 10],
    tool: true,
    keys: [9, 3],
    traps: [1, 11],
  },
  {
    home: 12,
    chest: 3,
    gear: [10, 0, 0, 0, 0, 10, 0, 0, 2, 0, 7, 4, 0, 5, 6, 1],
    spike: [14, 0, 1, 11],
    hp: 2,
    flex: [8, 15, 13],
    tool: true,
    keys: [4, 2],
    traps: [8, 15],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 0, 0, 11, 0, 0, 0, 10, 0, 0, 5, 7, 0, 0, 3, 5],
    spike: [5, 6, 14, 4],
    hp: 2,
    flex: [3, 7, 14],
    tool: true,
    keys: [1, 13],
    traps: [3, 7],
  },
  {
    home: 12,
    chest: 3,
    gear: [1, 0, 11, 0, 0, 0, 12, 0, 7, 11, 0, 0, 0, 0, 4, 0],
    spike: [5, 10, 1],
    hp: 3,
    flex: [9, 2],
    tool: false,
    keys: [4],
    traps: [9],
  },
  {
    home: 12,
    chest: 2,
    gear: [11, 2, 0, 5, 10, 0, 2, 6, 6, 0, 7, 0, 0, 0, 0, 0],
    spike: [14, 7, 15],
    hp: 3,
    flex: [3, 1],
    tool: false,
    keys: [11],
    traps: [3],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 12, 5, 7, 0, 0, 4, 0, 0, 2, 12, 11, 0, 10, 0, 6],
    spike: [13, 8, 0],
    hp: 3,
    flex: [11, 10],
    tool: false,
    keys: [14],
    traps: [11],
  },
  {
    home: 12,
    chest: 7,
    gear: [5, 0, 0, 6, 10, 7, 6, 0, 0, 0, 0, 0, 0, 4, 0, 0],
    spike: [3, 11, 0],
    hp: 3,
    flex: [4, 6],
    tool: false,
    keys: [1],
    traps: [4],
  },
  {
    home: 12,
    chest: 2,
    gear: [1, 5, 0, 3, 0, 0, 10, 0, 12, 9, 10, 7, 0, 0, 10, 5],
    spike: [0, 8, 1],
    hp: 3,
    flex: [1, 10],
    tool: false,
    keys: [13],
    traps: [1],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 11, 0, 9, 0, 4, 1, 0, 3, 0, 12, 0, 0, 0, 7],
    spike: [9, 0, 6],
    hp: 3,
    flex: [11, 6],
    tool: false,
    keys: [5],
    traps: [11],
  },
  {
    home: 12,
    chest: 2,
    gear: [3, 0, 0, 12, 1, 5, 7, 0, 0, 0, 0, 0, 0, 12, 0, 4],
    spike: [3, 10, 8],
    hp: 3,
    flex: [3, 13],
    tool: false,
    keys: [7],
    traps: [3],
  },
  {
    home: 15,
    chest: 1,
    gear: [1, 0, 11, 0, 0, 9, 0, 2, 0, 4, 10, 0, 0, 0, 7, 0],
    spike: [8, 10, 2],
    hp: 3,
    flex: [5, 9],
    tool: false,
    keys: [4],
    traps: [5],
  },
  {
    home: 12,
    chest: 7,
    gear: [1, 0, 11, 10, 1, 1, 10, 0, 11, 12, 0, 0, 0, 6, 7, 6],
    spike: [15, 9, 4],
    hp: 3,
    flex: [8, 2],
    tool: false,
    keys: [1],
    traps: [8],
  },
  {
    home: 15,
    chest: 4,
    gear: [3, 0, 0, 5, 0, 1, 11, 12, 0, 9, 9, 1, 11, 7, 12, 0],
    spike: [0, 12, 6],
    hp: 3,
    flex: [10, 9],
    tool: false,
    keys: [8],
    traps: [10],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 3, 10, 0, 4, 6, 0, 2, 0, 7, 6, 5, 0, 11, 3, 0],
    spike: [14, 11, 6],
    hp: 3,
    flex: [13, 1],
    tool: false,
    keys: [8],
    traps: [13],
  },
  {
    home: 12,
    chest: 3,
    gear: [9, 2, 7, 0, 0, 3, 0, 0, 0, 5, 5, 10, 0, 2, 6, 3],
    spike: [11, 15, 14],
    hp: 3,
    flex: [5, 9],
    tool: false,
    keys: [7],
    traps: [5],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 3, 0, 10, 5, 0, 10, 0, 0, 7, 12, 12, 5, 12, 10, 0],
    spike: [14, 4, 7],
    hp: 3,
    flex: [11, 4],
    tool: false,
    keys: [2],
    traps: [11],
  },
  {
    home: 12,
    chest: 2,
    gear: [6, 3, 0, 7, 5, 10, 0, 12, 1, 11, 12, 0, 0, 12, 6, 12],
    spike: [13, 10, 14],
    hp: 3,
    flex: [4, 13],
    tool: false,
    keys: [11],
    traps: [4],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 7, 5, 0, 11, 2, 1, 0, 0, 5, 10, 0, 1, 11, 0, 0],
    spike: [8, 4, 6],
    hp: 3,
    flex: [4, 6],
    tool: false,
    keys: [14],
    traps: [4],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 0, 3, 12, 0, 0, 0, 11, 11, 6, 7, 0, 0, 0],
    spike: [6, 13, 11],
    hp: 3,
    flex: [4, 10],
    tool: true,
    keys: [1, 14],
    traps: [4, 10],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 0, 0, 2, 6, 3, 10, 4, 6, 10, 0, 0, 0, 0, 7],
    spike: [2, 9, 0],
    hp: 3,
    flex: [9, 10],
    tool: true,
    keys: [11, 1],
    traps: [9, 10],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 2, 0, 1, 11, 12, 7, 0, 0, 0, 6, 0, 5, 11, 0],
    spike: [13, 4, 6],
    hp: 3,
    flex: [2, 4],
    tool: true,
    keys: [1, 10],
    traps: [2, 4],
  },
  {
    home: 12,
    chest: 3,
    gear: [7, 0, 2, 0, 0, 10, 0, 9, 0, 0, 0, 0, 0, 5, 3, 0],
    spike: [1, 13, 15],
    hp: 3,
    flex: [5, 2],
    tool: true,
    keys: [8, 4],
    traps: [5, 2],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 12, 0, 0, 0, 7, 0, 0, 6, 4, 0, 12, 0, 2, 11, 0],
    spike: [7, 11, 13],
    hp: 3,
    flex: [14, 1],
    tool: true,
    keys: [12, 3],
    traps: [14, 1],
  },
  {
    home: 12,
    chest: 2,
    gear: [5, 1, 0, 0, 7, 11, 0, 0, 0, 4, 0, 2, 0, 5, 4, 3],
    spike: [15, 13, 11],
    hp: 3,
    flex: [9, 11],
    tool: true,
    keys: [10, 3],
    traps: [9, 11],
  },
  {
    home: 12,
    chest: 2,
    gear: [12, 1, 0, 0, 0, 5, 9, 1, 0, 2, 0, 12, 0, 0, 7, 1],
    spike: [8, 9, 15],
    hp: 3,
    flex: [0, 6],
    tool: true,
    keys: [10, 3],
    traps: [0, 6],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 3, 2, 3, 0, 0, 11, 12, 0, 7, 0, 4, 0, 0, 3, 0],
    spike: [5, 3, 6],
    hp: 3,
    flex: [6, 2],
    tool: true,
    keys: [10, 8],
    traps: [6, 2],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 12, 0, 5, 0, 0, 1, 0, 7, 5, 10, 12, 1, 12, 0, 0],
    spike: [12, 9, 6],
    hp: 3,
    flex: [9, 10],
    tool: true,
    keys: [14, 5],
    traps: [9, 10],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 11, 0, 0, 0, 4, 0, 9, 0, 12, 9, 0, 0, 7, 11, 6],
    spike: [1, 7, 14],
    hp: 3,
    flex: [5, 15],
    tool: true,
    keys: [0, 4],
    traps: [5, 15],
  },
  {
    home: 15,
    chest: 1,
    gear: [4, 0, 0, 5, 0, 0, 2, 6, 0, 7, 0, 0, 0, 0, 9, 0],
    spike: [3, 14, 7],
    hp: 3,
    flex: [6, 3],
    tool: true,
    keys: [12, 2],
    traps: [6, 3],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 4, 10, 0, 0, 12, 11, 0, 0, 0, 9, 7, 0, 0, 11, 9],
    spike: [14, 4, 15],
    hp: 3,
    flex: [2, 5],
    tool: true,
    keys: [8, 7],
    traps: [2, 5],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 12, 0, 0, 0, 0, 7, 0, 0, 6, 1, 9, 0, 0, 0, 4],
    spike: [8, 7, 1],
    hp: 3,
    flex: [9, 11],
    tool: true,
    keys: [3, 4],
    traps: [9, 11],
  },
  {
    home: 12,
    chest: 3,
    gear: [1, 9, 10, 0, 0, 5, 0, 6, 0, 2, 6, 4, 0, 0, 12, 7],
    spike: [10, 11, 4],
    hp: 3,
    flex: [0, 9],
    tool: true,
    keys: [8, 6],
    traps: [0, 9],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 0, 0, 0, 0, 5, 0, 0, 9, 7, 12, 10, 0, 0, 9, 5],
    spike: [1, 5, 10],
    hp: 3,
    flex: [8, 10],
    tool: true,
    keys: [7, 0],
    traps: [8, 10],
  },
  {
    home: 12,
    chest: 3,
    gear: [5, 0, 1, 0, 11, 0, 0, 9, 3, 7, 0, 0, 0, 0, 5, 0],
    spike: [0, 4, 2],
    hp: 2,
    flex: [7, 14],
    tool: true,
    keys: [13, 6],
    traps: [7, 14],
  },
  {
    home: 12,
    chest: 3,
    gear: [11, 9, 7, 0, 0, 10, 6, 0, 0, 12, 0, 0, 0, 0, 0, 12],
    spike: [11, 5, 6],
    hp: 2,
    flex: [15, 6],
    tool: true,
    keys: [14, 10],
    traps: [15, 6],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 9, 0, 5, 0, 2, 2, 10, 0, 6, 11, 7, 0, 12, 0, 0],
    spike: [0, 6, 7],
    hp: 2,
    flex: [13, 6],
    tool: true,
    keys: [8, 15],
    traps: [13, 6],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 4, 11, 0, 0, 2, 0, 2, 0, 9, 7, 0, 0, 2, 0],
    spike: [3, 9, 8],
    hp: 2,
    flex: [14, 2],
    tool: true,
    keys: [0, 1],
    traps: [14, 2],
  },
  {
    home: 12,
    chest: 7,
    gear: [2, 0, 7, 11, 4, 9, 3, 0, 0, 9, 0, 9, 0, 0, 2, 0],
    spike: [5, 11, 8],
    hp: 2,
    flex: [4, 11],
    tool: true,
    keys: [10, 1],
    traps: [4, 11],
  },
  {
    home: 15,
    chest: 4,
    gear: [12, 0, 0, 6, 0, 0, 7, 0, 9, 9, 0, 12, 5, 0, 9, 0],
    spike: [3, 10, 13],
    hp: 2,
    flex: [0, 11],
    tool: true,
    keys: [7, 2],
    traps: [0, 11],
  },
  {
    home: 12,
    chest: 7,
    gear: [5, 0, 7, 0, 0, 6, 0, 0, 0, 0, 9, 1, 0, 0, 0, 0],
    spike: [14, 15, 10],
    hp: 2,
    flex: [10, 11],
    tool: true,
    keys: [1, 6],
    traps: [10, 11],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 4, 0, 0, 0, 5, 3, 10, 7, 0, 12, 0, 0, 9, 0],
    spike: [6, 5, 2],
    hp: 2,
    flex: [7, 8],
    tool: true,
    keys: [12, 4],
    traps: [7, 8],
  },
  {
    home: 12,
    chest: 7,
    gear: [1, 4, 0, 0, 0, 7, 9, 0, 10, 11, 0, 10, 0, 5, 0, 6],
    spike: [6, 3, 8],
    hp: 2,
    flex: [13, 8],
    tool: true,
    keys: [14, 10],
    traps: [13, 8],
  },
  {
    home: 12,
    chest: 2,
    gear: [0, 3, 0, 0, 0, 0, 0, 0, 7, 5, 10, 0, 0, 12, 9, 0],
    spike: [7, 0, 1],
    hp: 2,
    flex: [10, 9],
    tool: true,
    keys: [11, 6],
    traps: [10, 9],
  },
  {
    home: 15,
    chest: 4,
    gear: [4, 0, 0, 0, 0, 3, 7, 0, 0, 0, 6, 0, 4, 0, 0, 0],
    spike: [0, 3, 7],
    hp: 2,
    flex: [10, 12],
    tool: true,
    keys: [9, 2],
    traps: [10, 12],
  },
  {
    home: 12,
    chest: 2,
    gear: [12, 11, 0, 0, 10, 6, 0, 5, 0, 4, 7, 4, 0, 2, 12, 0],
    spike: [3, 9, 4],
    hp: 2,
    flex: [4, 11],
    tool: true,
    keys: [15, 6],
    traps: [4, 11],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 0, 0, 10, 0, 0, 0, 12, 0, 9, 7, 0, 0, 5, 10],
    spike: [0, 13, 5],
    hp: 2,
    flex: [4, 14],
    tool: true,
    keys: [6, 2],
    traps: [4, 14],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 11, 0, 1, 0, 0, 0, 0, 0, 0, 0, 7, 9, 11, 0],
    spike: [5, 4, 1],
    hp: 2,
    flex: [4, 2],
    tool: true,
    keys: [10, 6],
    traps: [4, 2],
  },
  {
    home: 12,
    chest: 7,
    gear: [11, 4, 12, 0, 0, 4, 0, 0, 7, 0, 2, 5, 0, 0, 10, 4],
    spike: [2, 10, 15],
    hp: 2,
    flex: [5, 0],
    tool: true,
    keys: [3, 6],
    traps: [5, 0],
  },
  {
    home: 15,
    chest: 1,
    gear: [7, 0, 3, 0, 2, 0, 12, 0, 10, 0, 9, 0, 0, 1, 0, 0],
    spike: [7, 8, 10, 5],
    hp: 2,
    flex: [6, 2, 13],
    tool: true,
    keys: [11, 12],
    traps: [6, 2],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 5, 0, 0, 12, 9, 0, 0, 6, 0, 0, 0, 9, 2, 7],
    spike: [0, 1, 8, 2],
    hp: 2,
    flex: [6, 5, 13],
    tool: true,
    keys: [11, 4],
    traps: [6, 5],
  },
  {
    home: 12,
    chest: 7,
    gear: [12, 6, 5, 0, 0, 0, 7, 0, 9, 0, 0, 11, 0, 3, 4, 9],
    spike: [14, 2, 13, 15],
    hp: 2,
    flex: [13, 2, 8],
    tool: true,
    keys: [3, 5],
    traps: [13, 2],
  },
  {
    home: 15,
    chest: 4,
    gear: [0, 0, 9, 0, 0, 10, 9, 0, 6, 0, 12, 0, 7, 2, 10, 0],
    spike: [10, 9, 11, 14],
    hp: 2,
    flex: [13, 2, 8],
    tool: true,
    keys: [7, 1],
    traps: [13, 2],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 0, 0, 4, 7, 12, 5, 0, 9, 0, 3, 0, 0, 0, 6, 2],
    spike: [14, 1, 6, 3],
    hp: 2,
    flex: [10, 6, 5],
    tool: true,
    keys: [0, 11],
    traps: [10, 6],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 7, 1, 9, 0, 3, 0, 12, 0, 6, 0, 0, 5, 0, 0],
    spike: [4, 3, 9, 10],
    hp: 2,
    flex: [3, 10, 6],
    tool: true,
    keys: [11, 5],
    traps: [3, 10],
  },
  {
    home: 12,
    chest: 3,
    gear: [9, 0, 5, 0, 0, 1, 7, 0, 0, 0, 0, 11, 0, 4, 0, 0],
    spike: [7, 0, 14, 8],
    hp: 2,
    flex: [5, 2, 13],
    tool: true,
    keys: [15, 4],
    traps: [5, 2],
  },
  {
    home: 15,
    chest: 4,
    gear: [1, 12, 11, 1, 0, 1, 10, 7, 11, 0, 11, 0, 0, 4, 0, 0],
    spike: [9, 3, 2, 1],
    hp: 2,
    flex: [13, 5, 2],
    tool: true,
    keys: [12, 11],
    traps: [13, 5],
  },
  {
    home: 15,
    chest: 1,
    gear: [0, 0, 0, 0, 2, 0, 7, 0, 0, 0, 0, 6, 0, 0, 4, 0],
    spike: [11, 12, 3, 8],
    hp: 2,
    flex: [11, 14, 4],
    tool: true,
    keys: [10, 2],
    traps: [11, 14],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 9, 0, 10, 0, 0, 0, 0, 6, 0, 0, 0, 0, 7, 0],
    spike: [11, 9, 8, 7],
    hp: 2,
    flex: [2, 4, 9],
    tool: true,
    keys: [13, 0],
    traps: [2, 4],
  },
  {
    home: 12,
    chest: 7,
    gear: [0, 12, 3, 0, 11, 0, 0, 0, 6, 10, 7, 0, 0, 4, 0, 12],
    spike: [15, 13, 14, 3],
    hp: 2,
    flex: [4, 13, 8],
    tool: true,
    keys: [0, 6],
    traps: [4, 13],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 7, 0, 0, 10, 1, 1, 11, 10, 5, 0, 11, 0, 0],
    spike: [1, 11, 2, 9],
    hp: 2,
    flex: [7, 11, 9],
    tool: true,
    keys: [12, 14],
    traps: [7, 11],
  },
  {
    home: 12,
    chest: 3,
    gear: [0, 0, 9, 0, 5, 0, 0, 0, 0, 0, 10, 7, 0, 9, 10, 4],
    spike: [6, 9, 5, 10],
    hp: 2,
    flex: [10, 2, 4],
    tool: true,
    keys: [0, 8],
    traps: [10, 2],
  },
  {
    home: 15,
    chest: 1,
    gear: [7, 0, 4, 0, 3, 1, 9, 4, 0, 12, 9, 0, 0, 0, 0, 0],
    spike: [4, 14, 12, 11],
    hp: 2,
    flex: [5, 9, 6],
    tool: true,
    keys: [13, 8],
    traps: [5, 9],
  },
  {
    home: 15,
    chest: 0,
    gear: [0, 0, 0, 10, 7, 10, 0, 1, 1, 1, 0, 5, 0, 0, 0, 0],
    spike: [1, 11, 10, 12],
    hp: 2,
    flex: [9, 5, 11],
    tool: true,
    keys: [13, 6],
    traps: [9, 5],
  },
];

const seq = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const number = a => +a.slice(1);
const inside = (a, p, n) => a[0] === p && Number.isInteger(number(a)) && number(a) >= 0 && number(a) < n;
const canUndo = (l, s) => !s.sealed;
function change(xs, i, v) {
  const a = xs.slice();
  a[i] = v;
  return a;
}
function swap(xs, i, j) {
  const a = xs.slice();
  [a[i], a[j]] = [a[j], a[i]];
  return a;
}

function boot(l) {
  return {
    at: l.home,
    gear: l.gear,
    burned: 0,
    loot: false,
    hp: l.hp,
    prep: true,
    wrench: false,
    ...(l.keys ? { tokens: 0 } : {}),
  };
}
const done = (l, s) => s.loot && s.at === l.home && s.hp > 0;
const isWrong = (l, s) =>
  s.hp <= 0 || (!done(l, s) && !s.prep && !s.wrench && !paths(l, s).some(i => canEnter(l, s, i)));
function canEnter(l, s, i) {
  return !l.keys || i !== l.chest || s.tokens === (1 << l.keys.length) - 1;
}
const links = [15, 5, 10, 3, 6, 12, 9, 15, 0, 7, 14, 13, 11];
const bit = (s, i) => (s.burned & (1 << i) ? 0 : links[s.gear[i]]);
const turns = [0, 2, 1, 4, 5, 6, 3, 7, 8, 10, 11, 12, 9];
function paths(l, s) {
  const p = s.at;
  return [p - 4, p + 1, p + 4, p - 1].filter(
    (q, d) =>
      q >= 0 &&
      q < 16 &&
      (d % 2 === 0 || Math.floor(q / 4) === Math.floor(p / 4)) &&
      bit(s, p) & (1 << d) &&
      bit(s, q) & (1 << ((d + 2) % 4)),
  );
}
function play(l, s, a) {
  if (done(l, s) || s.hp <= 0) return;
  const i = number(a);
  if (inside(a, 'a', 16) && l.flex.includes(i) && (s.prep || s.wrench))
    return { ...s, gear: change(s.gear, i, turns[s.gear[i]]), wrench: false };
  if (inside(a, 'm', 16) && paths(l, s).includes(i)) {
    let changes = {};
    if (l.keys) {
      if (i === l.chest && s.tokens !== (1 << l.keys.length) - 1) return;
      const token = l.keys.indexOf(i);
      if (token !== -1 && !(s.tokens & (1 << token))) {
        const changed = l.traps[token];
        changes = {
          tokens: s.tokens | (1 << token),
          gear: change(s.gear, changed, turns[s.gear[changed]]),
        };
      }
    }
    return {
      ...s,
      ...changes,
      prep: false,
      at: i,
      hp: s.gear[i] === 7 ? 3 : s.hp - Number(l.spike.includes(i)),
      loot: s.loot || i === l.chest,
      wrench: s.wrench || (!s.loot && i === l.chest && l.tool),
      burned: s.burned | (s.gear[s.at] === 7 ? 1 << s.at : 0),
    };
  }
}
function solve(l, s) {
  if (done(l, s)) return [];
  const queue = [[s, []]],
    seen = new Set();
  for (let j = 0; j < queue.length; j++) {
    const [v, path] = queue[j];
    if (v.hp <= 0) continue;
    const k = [
      v.at,
      v.tokens,
      v.burned,
      v.hp,
      +v.loot,
      +v.wrench,
      +v.prep,
      ...l.flex.map(i => v.gear[i]),
    ].join('.');
    if (seen.has(k)) continue;
    seen.add(k);
    if (done(l, v)) return path;
    const actions = paths(l, v).map(i => 'm' + i);
    if (v.prep || v.wrench) actions.push(...l.flex.map(i => 'a' + i));
    for (let a of actions) {
      const next = play(l, v, a);
      if (next) queue.push([next, path.concat(a)]);
    }
  }
  return null;
}

// Same three-digit number always draws the same five distinct reserve puzzles.
function series(code, pool = reserve) {
  let r = (code + 37) * 47471;
  const xs = pool.slice();
  for (let i = 0; i < 5; i++) {
    r = (Math.imul(1664525, r) + 1013904223) >>> 0;
    const j = i + (r % (xs.length - i));
    [xs[i], xs[j]] = [xs[j], xs[i]];
  }
  return xs.slice(0, 5);
}
// Only actions are persisted. Invalid or stale moves are never restored as a board.
function restore(l, record) {
  const actions = Array.isArray(record?.actions) ? record.actions.slice(0, 32000) : [];
  const states = [boot(l)];

  for (const a of actions) {
    if (typeof a !== 'string' || !/^(go|[a-z](?:\d|[1-9]\d))$/.test(a)) break;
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

function gearIcon(i, x = 0, y = 0, z = 1, r = 0) {
  const body = [
    () =>
      path('M-18 -13L0 -20 18 -13 16 5Q14 14 0 22Q-16 14 -16 5Z', wash('cheddar')) +
      path('M-13 -10L0 -15 13 -10 11 3Q9 11 0 16Q-12 9 -12 3Z', wash('sea')) +
      path('M0 -14L0 15Q-10 9 -11 4L-12 -10', wash('snow'), N) +
      star(0, -1, 0.48),
    () =>
      rect(-3, 6, 6, 15, wash('apple'), 2) +
      path('M-5 8L-6 -13 0 -23 6 -13 5 8Z', wash('snow')) +
      line('M0 -19V7', '#7c9da6') +
      rect(-13, 5, 26, 5, wash('cheddar'), 2) +
      dot(0, 20, 4, wash('cheddar'), K),
    () =>
      path('M2 -22L-15 3L-3 4 -6 21 14 -5 3 -4 9 -21Z', wash('cheddar'), '#a46132') +
      line('M-16 -7l-4 -4M12 10l3 5M16 -11l3 -3', A),
    () =>
      path('M-1 21Q-25 18 -14 -7Q-4 2 -4 -21Q12 -13 10 -1L15 -8Q27 19 -1 21Z', wash('apple')) +
      path('M-1 19Q-11 16 -5 4L-2 8 2 -4Q15 18 -1 19', wash('cheddar'), '#cc662e', 1.2),
    () =>
      path('M-6 -17H6V-7C24 4 17 21 0 21C-19 21 -22 3 -6 -7Z', wash('snow')) +
      path('M-11 2Q-4 5 11 0C19 23 -20 25 -11 2Z', wash('blush'), '#ae6251', 1.2) +
      rect(-7, -21, 14, 8, wash('bread'), 2) +
      rect(-10, -16, 20, 5, wash('pearl'), 2) +
      dot(-7, -3, 2.7, W) +
      line('M4 11H-4M0 7v8', W, 3),
    () =>
      line('M-8 -21Q22 0 -8 21', K, 5) +
      line('M-8 -21Q22 0 -8 21', Y, 2.6) +
      line('M-8 -21v42M-19 0h36M11 -5l7 5 -7 5') +
      path('M-10 -1L-17 -7 -17 7 -10 1Z', A),
    () =>
      path('M0 -11C-15 -29 -33 -4 0 17C32 -3 16 -28 0 -11Z', wash('apple'), '#973f2c') +
      line('M-13 -6q0 -4 4 -5', I, 2.4),
    () =>
      rect(-3, -4, 6, 26, wash('bread'), 2) +
      rect(-19, -17, 38, 17, wash('ash'), 4) +
      rect(-9, -20, 18, 23, wash('cheddar'), 3) +
      dot(0, -8, 4, wash('apple'), K) +
      line('M-16 -13h4M12 -13h4', W, 2),
    () =>
      path('M-12 -19L3 -19 5 -5 17 1Q23 4 18 11L-16 12 -17 2Z', wash('apple')) +
      rect(-19, 10, 39, 6, wash('bread'), 3) +
      rect(-16, -20, 22, 6, wash('mouse'), 2) +
      line('M0 -9h5M0 -4h7M-8 1l-4 6', I, 2.2),
    () =>
      rect(-19, -14, 38, 32, wash('bread'), 4) +
      path('M-19 0V-8Q-18 -18 -12 -18H11Q19 -18 19 -8V0Z', wash('apple')) +
      line('M-12 -15V15M12 -15V15', Y, 5) +
      rect(-5, -4, 10, 11, wash('cheddar'), 2) +
      dot(0, 1, 2),
  ][i]();
  return group(x, y, body, z, r);
}

function tile(j, x, y, z = 1, active = false) {
  const exits = [15, 5, 10, 3, 6, 12, 9, 15, 0, 7, 14, 13, 11][j];
  const paths = loop(4, k =>
    exits & (1 << k) ? group(0, 0, line('M-11 -34V1H11V-34', K, 2), 1, 90 * k) : '',
  );
  const tops = loop(4, k =>
    exits & (1 << k) ? group(0, 0, line('M0 -34V0', I, 20, 'stroke-linecap="butt"'), 1, 90 * k) : '',
  );
  const v =
    rect(-35, -33, 70, 70, wash('bread'), 9) +
    rect(-35, -35, 70, 69, active ? wash('mint') : wash(j === 8 ? 'mouse' : 'card'), 9, K, 1.4) +
    paths +
    tops +
    (j === 8 ? line('M-12 -12l24 24M-12 12l24 -24', Line, 4) : dot(0, 0, 11, I, N)) +
    (j === 7
      ? gearIcon(4, 0, 0, 1.04)
      : j === 1 || j === 2
        ? gearIcon(1, 0, 0, 1.1, j === 2 ? 90 : 0)
        : j > 2 && j < 7
          ? gearIcon(0, 0, 0, 0.8, 90 * j - 225)
          : '');
  return group(x, y, v, z);
}
function pack(x, y, w, h) {
  return group(
    x,
    y,
    rect(-w / 2, -h / 2, w, h, wash('bread'), 21) +
      rect(5 - w / 2, 5 - h / 2, w - 10, h - 10, N, 17, K, 1.3, 'stroke-dasharray="3 5"') +
      loop(2, j =>
        group(
          (j * 2 - 1) * w * 0.3,
          -h / 2,
          rect(-15, -9, 30, 22, wash('mouse'), 4) +
            rect(-10, -6, 20, 14, wash('cheddar'), 3) +
            line('M0 -4v6'),
        ),
      ),
  );
}

function guide(l, s) {
  return (
    '<strong>' +
    t('goal') +
    '</strong>' +
    (advanced
      ? '<h3>✦ ' +
        t('expertName') +
        '</h3><p>' +
        t('extraRules') +
        '</p><p class="muted">' +
        t('returnOrdinary') +
        '</p>'
      : '') +
    rules(l, s)
      .map(
        ([pic, caption], i) =>
          '<article><b>' +
          (i + 1) +
          '</b>' +
          mini(80, 80, group(40, 40, pic)) +
          '<div>' +
          caption +
          '</div></article>',
      )
      .join('')
  );
}
function hint(l, s) {
  const a = solve(l, s)?.[0] ?? 'undo';
  if (typeof hintFocus === 'function') hintFocus(a);
  return a;
}
function inspect(l, s) {
  return (
    (done(l, s) ? '<div class="reward">' + filled(earned) + '</div><p>' + summary(l, s) + '</p>' : '') +
    explain(l, s) +
    guide(l, s)
  );
}
function summary(l, s) {
  return t('result') + ' ' + outcome(l, s);
}
const action = (a, txt, lead = true, disabled = false, cls = '') => control(a, t(txt), lead, disabled, cls);
const retry = () => action('undo', 'undo', true, !record.cursor) + action('reset', 'again', false);
const report = (s, key) => (cue === 'undo' ? t('stuck') : t(key));
function slot(a, x, y, w, h, pic, on = false, txt = '') {
  const paper =
    rect(3 - w / 2, 5 - h / 2, w - 6, h - 6, '#dec6a1', 10, N) +
    rect(
      3 - w / 2,
      2 - h / 2,
      w - 6,
      h - 6,
      on ? '#fcedba' : wash('pearl'),
      10,
      on ? M : Line,
      on ? 3.4 : 1.6,
    );
  return tap(a, x, y, w, h, txt || a, paper + pic + (on ? sign(w / 2 - 9, 10 - h / 2, true, 0.85) : ''));
}
function shine(x, y, size = 1) {
  return group(x, y, burst(0, 0, size), 1, 0, 'pointer-events="none"');
}
const edges = (a, b) => line('M10 ' + a + 'Q204 ' + b + ' 410 ' + a, Line, 1.1, 'opacity=".64"');
const meter = (x, y, n, m, w, col = M) =>
  group(
    x,
    y,
    rect(0, -5, w, 10, '#edddbf', 5, N) + (n ? rect(0, -5, Math.min(w, (w * n) / m), 10, col, 5, N) : ''),
  );
function stage(l, prev, s, a, ms, caption, pic) {
  return animate(
    ms,
    caption,
    () => {
      resizeBoard();
      board.innerHTML = defs + pic(0);
    },
    f => {
      board.innerHTML = defs + pic(f);
    },
  );
}
function sequence(l, prev, s, a) {
  if (typeof scene === 'function') return scene(l, prev, s, a);
  if (a !== 'go' && !done(l, s) && !isWrong(l, s)) return false;
  const end = render(l, s),
    bad = isWrong(l, s);
  return stage(
    l,
    prev,
    s,
    a,
    490,
    bad ? statusLine(l, s) : done(l, s) ? summary(l, s) : statusLine(l, s),
    f =>
      group(bad ? Math.sin(6 * Math.PI * f) * 4 : 0, bad ? 0 : -Math.sin(Math.PI * f) * 6, end) +
      group(
        210,
        186 + extension / 2 - 22 * f,
        sign(0, 0, !bad, 3.5),
        0.6 + f * 0.6,
        0,
        'opacity="' + Math.sin(f * Math.PI) + '"',
      ),
  );
}

function keyArt(j, x, y, z = 1) {
  const color = j ? A : '#2c7880';
  return group(
    x,
    y,
    (j ? path('M-22 0L0 -22 22 0 0 22Z', I, color, 3) : dot(0, 0, 19, I, color, 2.1)) +
      group(0, 0, line('M0 -1V12M0 10h6M0 5h5', color, 4.7) + dot(0, -7, 6, N, color, 4.1), 1, 38) +
      dot(12, -12, 9, color) +
      label(12, -12, j ? 'B' : 'A', 14, I),
    z,
  );
}
// The return trail is a pencil mark. It can cross a closed edge, but
// following the trail still consumes a real step and rechecks the board.
let route = [], tracing = false;
function sketchRoute(l, chain, cell) {
  if (!Number.isInteger(cell) || cell < 0 || cell > 15) return chain;
  const previous = chain.indexOf(cell);
  if (previous >= 0) return chain.slice(0, previous + 1);
  const end = chain.at(-1);
  if (end === l.chest || Math.abs(cell % 4 - end % 4) + Math.abs((cell >> 2) - (end >> 2)) !== 1)
    return chain;
  return chain.concat(cell);
}
function homeStep(l, s, chain) {
  const i = chain.indexOf(s.at);
  if (!s.loot || i < 1) return '';
  const move = 'm' + chain[i - 1];
  return play(l, s, move) ? move : '';
}
function returnInk(l, s) {
  if (!route.length || done(l, s)) return '';
  const limit = s.loot && !tracing && route.includes(s.at) ? route.indexOf(s.at) : route.length - 1;
  let out = '';
  for (let j = 1; j <= limit; j++) {
    const from = route[j], to = route[j - 1];
    const ok = paths(l, { ...s, at: from }).includes(to);
    const x = xx(from), y = yy(from), dx = xx(to) - x, dy = yy(to) - y;
    const d = 'M' + (x + dx * 0.18) + ' ' + (y + dy * 0.18) + 'l' + dx * 0.64 + ' ' + dy * 0.64;
    out += line(d, W, 6) + dashed(d, ok ? '#33769c' : A, 3.5) +
      (ok ? arrow(x + dx / 2, y + dy / 2, Math.atan2(dy, dx) * 180 / Math.PI, '#33769c', 0.54)
          : sign(x + dx / 2, y + dy / 2, false, 0.77));
  }
  if (tracing) out += dot(xx(route.at(-1)), yy(route.at(-1)), 33, N, '#33769c', 3.8);
  return group(0, 0, out, 1, 0, 'pointer-events="none" data-return-path=""');
}
const walk = s => !(s.prep || s.wrench) || view === 1;
const xx = i => 84 + (i % 4) * 84,
  yy = i => 72 + extension / 2 + Math.floor(i / 4) * 80;
function render(l, s, hide = false) {
  let pic =
    pack(210, 192 + extension / 2, 350, 339) +
    loop(3, k =>
      k < s.hp
        ? gearIcon(6, 39 + 29 * k, 13 + extension * 0.29, 0.58)
        : dot(39 + 29 * k, 13 + extension * 0.29, 7, '#eadabb', Line),
    ) +
    (s.loot ? gearIcon(9, 380, 13 + extension * 0.19, 0.6) : '');
  if (l.keys)
    pic += loop(
      l.keys.length,
      k =>
        keyArt(k, 181 + k * 57, 14 + extension * 0.26, 0.69) +
        (s.tokens & (1 << k) ? sign(194 + k * 57, 12 + extension * 0.26, true, 0.72) : ''),
    );
  pic += loop(16, i => {
    const burned = s.burned & (1 << i),
      go = !tracing && walk(s) && paths(l, s).includes(i) && canEnter(l, s, i),
      flex = !tracing && !walk(s) && l.flex.includes(i),
      active = !done(l, s) && !isWrong(l, s) && (go || flex),
      x = xx(i),
      y = yy(i);
    let v = burned ? dashed('M-23 -23L23 23M23 -23L-23 23') : tile(s.gear[i], 0, 0, 1.1, active);
    if (l.spike.includes(i)) v += path('M-36 31l5 -14 6 14 5 -14 7 14Z', wash('apple'));
    if (i === l.home) v += path('M-30 -8V-20H-11V-8M-34 -19L-21 -32 -7 -19Z', wash('apple'));
    if (i === l.chest && !s.loot) v += gearIcon(9, 0, 0, 1.06);
    if (l.keys) {
      const k = l.keys.indexOf(i),
        t = l.traps.indexOf(i);
      if (k >= 0 && !(s.tokens & (1 << k))) v += keyArt(k, 0, 0, 1.22);
      if (t >= 0 && !(s.tokens & (1 << t))) v += keyArt(t, -19, -20, 0.9);
      if (i === l.chest && !canEnter(l, s, i))
        v += rect(-11, -9, 22, 20, I, 4, A, 2) + label(0, 1, '×', 18, A);
    }
    if (i === s.at && !hide) v += portrait(2, 4, 4, 0.87, 0, done(l, s) ? 1 : 0);
    if (flex) v += dot(24, -22, 13, M) + label(24, -22, '↻', 20, W);
    if (go)
      v += dot(23, -24, 11, M) + arrow(23, -24, { 1: 0, '-1': 180, 4: 90, '-4': -90 }[i - s.at], I, 0.52);
    if (tracing) {
      if (route.includes(i) || sketchRoute(l, route, i) !== route)
        return tap('p' + i, x, y, 82, 79, t('route') + ' ' + (i + 1), v);
      return group(x, y, v);
    }
    if (l.keys && i === l.chest && !canEnter(l, s, i)) return tap('z0', x, y, 82, 79, t('extraRules'), v);
    return active
      ? tap((go ? 'm' : 'a') + i, x, y, 82, 79, t(go ? 'move' : 'rotate') + ' ' + (i + 1), v)
      : group(x, y, v);
  });
  return pic + returnInk(l, s);
}
function commands(l, s) {
  if (tracing) return action('eraseRoute', 'eraseRoute', false, route.length < 2) +
    (s.loot ? control('follow', '↶ 1', false, !homeStep(l, s, route)) : '') + action('route', 'back');

  return isWrong(l, s)
    ? retry()
    : (s.prep || s.wrench ? action('toggle', walk(s) ? 'rotate' : 'move') :
        homeStep(l, s, route) ? control('follow', '↶ 1', true) : '') +
        action('route', 'route', false) + action('inspect', 'review', false);
}
function statusLine(l, s) {
  if (tracing) return t('routeRule');
  return (
    report(
      s,
      isWrong(l, s) ? 'stuck' : walk(s) ? (s.loot ? 'home' : 'step') : s.wrench ? 'wrench' : 'arrange',
    ) +
    '\n' +
    t(l.keys && !canEnter(l, s, l.chest) ? 'extraRules' : 'potion')
  );
}
function widget(a) {
  if (a === 'route' || a === 'eraseRoute' || (tracing && inside(a, 'p', 16))) {
    if (a === 'route') tracing = !tracing;
    if (a === 'eraseRoute' || !route.length) route = [l.home];
    if (a[0] === 'p') route = sketchRoute(l, route, number(a));
    if (!tracing && route.length < 2) route = [];
    cue = '';
    draw();
    return true;
  }
  if (a === 'follow') {
    const step = homeStep(l, state, route);
    if (step) {
      tracing = false;
      showMove(step);
    }
    return true;
  }
  if (tracing) return true;
  if (a === 'z0' && l.keys) {
    el('message').textContent =
      t('extraRules') +
      ' ' +
      l.keys.filter((k, i) => state.tokens & (1 << i)).length +
      ' / ' +
      l.keys.length;
    el('message').className = 'warn';
    return true;
  }
  if (a === 'toggle') {
    view = walk(state) ? 0 : 1;
    cue = '';
    draw();
    return true;
  }
}
function hintFocus(a) {
  view = a[0] === 'm' ? 1 : 0;
}
const numberKey = i =>
  (walk(state) ? paths(l, state) : l.flex)[i] !== undefined
    ? (walk(state) ? 'm' : 'a') + (walk(state) ? paths(l, state) : l.flex)[i]
    : '';
const outcome = (l, s) => s.hp + ' / 3';
function explain(l, s) {
  const xs = record.states.slice(0, record.cursor + 1).map(v => v.at);
  const x = i => 34 + 63 * (i % 4),
    y = i => 34 + 63 * Math.floor(i / 4);
  return mini(
    258,
    258,
    loop(16, i => tile(s.gear[i], x(i), y(i), 0.87)) +
      loop(xs.length - 1, j => {
        const i = xs[j],
          k = xs[j + 1],
          d = record.states[j].loot ? 6 : -6;
        return line(
          'M' + (x(i) + d) + ' ' + (y(i) + d) + 'L' + (x(k) + d) + ' ' + (y(k) + d),
          d < 0 ? A : M,
          4,
        );
      }) +
      portrait(2, x(s.at), y(s.at), 0.6),
  );
}
function rules(l) {
  return [
    ...(l.keys ? [[keyArt(0, 0, 0, 1.37), t('extraRules') + ' ' + t('trigger')]] : []),
    [tile(3, 0, 0, 0.95, true), t('arrange')],
    [gearIcon(9), t('step') + ' ' + t('home')],
    [gearIcon(4), t('potion')],
    [arrow(0, 0, 180, '#33769c', 1.1), t('routeRule')],
    ...(l.tool ? [[tile(1, 0, 0, 0.88), t('wrench')]] : []),
  ];
}
function scene(l, p, s, a) {
  if (a[0] !== 'm') return false;
  const pic = render(l, p, true),
    x = xx(p.at),
    y = yy(p.at);
  if (l.keys && s.tokens !== p.tokens) {
    const k = l.keys.indexOf(s.at),
      to = l.traps[k];
    return stage(l, p, s, a, 820, t('trigger'), f => {
      const g = Math.max(0, (f - 0.3) / 0.7),
        dx = xx(s.at),
        dy = yy(s.at);
      return (
        (f < 0.3
          ? pic + portrait(2, x + ((dx - x) * f) / 0.3, y + ((dy - y) * f) / 0.3, 0.94)
          : render(l, s)) +
        keyArt(k, dx + (xx(to) - dx) * g, dy + (yy(to) - dy) * g - Math.sin(g * Math.PI) * 33, 0.9) +
        shine(xx(to), yy(to), g)
      );
    });
  }
  return stage(
    l,
    p,
    s,
    a,
    240,
    statusLine(l, s),
    f =>
      pic + portrait(2, x + (xx(s.at) - x) * f, y + (yy(s.at) - y) * f - Math.sin(f * Math.PI) * 18, 0.94),
  );
}

const el = id => document.getElementById(id),
  t = (k, v) => window.BooplandI18n.t(scope + '.' + k, v);
const board = el('board'),
  dialog = document.querySelector('dialog');
const key = 'boopland-' + scope + '-1',
  feed = window.BooplandFeed;
let storage,
  saved = {},
  local = true;
try {
  storage = window.BooplandPuzzleSaves.series(400);
  saved = JSON.parse(storage.getItem(key) || '{}') ?? {};
} catch {
  local = false;
}
const validCode = x => Number.isInteger(x) && x >= 0 && x <= 999;
const packCode = x => String(x).padStart(3, '0');
let advanced = !feed && saved.mode === 'expert';
const groupId = c => (advanced ? 'x' : '') + (c === -1 ? 'm' : packCode(c)) + '.';
const uid = (c, i) => groupId(c) + i;
function cleanMap(map, validate) {
  if (!map || typeof map !== 'object') return {};
  return Object.fromEntries(
    Object.entries(map).filter(([k, v]) => /^x?(m|\d{3})\.\d{1,2}$/.test(k) && validate(v)),
  );
}
const stars = cleanMap(saved.stars, x => [1, 2, 3].includes(x));
const progress = cleanMap(saved.progress, x => Array.isArray(x?.actions));
const today = () => {
  const now = new Date();
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % 1000;
};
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
const score = () =>
  1 +
  Number(!record.hint) +
  Number(!record.fault && !(typeof smallerAward === 'function' && smallerAward(l, state)));
const total = (c = code) =>
  Object.entries(stars)
    .filter(([k]) => k.startsWith(groupId(c)))
    .reduce((a, [, v]) => a + v, 0);
const tally = (c = code) => '★ ' + total(c) + ' / ' + (c === -1 ? levels.length * 3 : 15);
const filled = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const finished = () => deck.every((_, i) => stars[uid(code, i)]);
function save() {
  const { actions, cursor, hint, fault } = record;
  delete progress[id];
  if (actions.length || hint || fault) progress[id] = { actions, cursor, hint, fault };
  while (Object.keys(progress).length > 400) delete progress[Object.keys(progress)[0]];
  try {
    storage.setItem(
      key,
      JSON.stringify({ mode: advanced ? 'expert' : 'normal', index, code, stars, progress }),
    );
    local = true;
  } catch {
    local = false;
  }
}
function enter(c, i, reset = false) {
  tracing = false;
  route = [];
  cancel();
  dialog.close();
  code = validCode(c) ? c : -1;
  deck =
    code === -1
      ? advanced
        ? expert.slice(0, levels.length)
        : levels
      : series(code, advanced ? expert.slice(levels.length) : reserve);
  index = Number.isInteger(i) && deck[i] ? i : 0;
  l = deck[index];
  id = uid(code, index);
  record = restore(l, reset ? null : progress[id]);
  state = record.states[record.cursor];
  if (reset) delete progress[id];
  cue = '';
  view = -1;
  earned = complete() ? score() : 0;
  window.BooplandPuzzleSaves.restoreStars(id, earned, record.cursor, progress[id], stars);
  save();
  draw();
}
const attr = s => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
const control = (a, text, lead = false, disabled = false, cls = '') =>
  `<button data-do="${a}" class="${lead ? 'lead primary ' : ''}${cls} ${cue === a ? 'cue' : ''}" ${disabled ? 'disabled' : ''}>${text}</button>`;
const modeButton = document.createElement('button');
modeButton.id = 'deep';
modeButton.onclick = () => {
  advanced = !advanced;
  enter(code, index);
};
el('series').before(modeButton);
function draw() {
  modeButton.textContent = (advanced ? '✦ ' : '✧ ') + t('expertName');
  modeButton.setAttribute('aria-pressed', String(advanced));
  modeButton.title = advanced ? t('returnOrdinary') : t('extraRules');
  modeButton.setAttribute(
    'aria-label',
    advanced ? t('returnOrdinary') : t('expertName') + ' · ' + t('extraRules'),
  );
  const old = document.activeElement,
    focus = old?.matches(':focus-visible') && old?.dataset.a,
    doBtn = old?.matches(':focus-visible') && old?.dataset.do;
  el('page').textContent = index + 1 + ' / ' + deck.length;
  el('levels').setAttribute('aria-label', t('map') + ' ' + el('page').textContent);
  el('series').className = code === -1 ? '' : 'active';
  el('series').textContent = code === -1 ? t('series') : '#' + packCode(code);
  el('series').setAttribute('aria-label', t('series') + ' ' + el('series').textContent);
  el('best').textContent = stars[id] ? filled(stars[id]) : '0 / 3';
  el('best').parentNode.querySelector('i').hidden = !!stars[id];
  el('hint').disabled = complete() || !!motion;
  el('undo').disabled = !canUndo(l, state) || record.cursor === 0;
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
      control('replay', t('replay')) +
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
    // Compact loops only. A prefix without loops remains recoverable after reload.
    const seen = new Map();
    for (let j = 0; j <= record.cursor; j++) {
      const token = JSON.stringify(record.states[j]);
      if (seen.has(token)) {
        const start = seen.get(token);
        record.actions.splice(start, j - start);
        record.states.splice(start + 1, j - start);
        record.cursor -= j - start;
        break;
      }
      seen.set(token, j);
    }
  }
  cue = '';
  view = typeof keepView === 'function' ? keepView(prev, a) : -1;
  record.actions.splice(record.cursor, Infinity, a);
  record.states.splice(++record.cursor, Infinity, s);
  state = s;
  if (isWrong(l, s)) record.fault = true;
  if (complete()) {
    earned = score();
    stars[id] = Math.max(stars[id] || 0, earned);
  }
  save();
  if (!sequence(l, prev, s, a)) {
    draw();
    const target = board.querySelector('[data-a="' + a + '"]');
    if (target && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      target.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 210 });
  }
}
function seek(d) {
  const k = record.cursor + d;
  if (!canUndo(l, state) || k < 0 || k >= record.states.length) return;
  cancel();
  tracing = false;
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
  el('undo').disabled = !record.cursor || !canUndo(l, state);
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
  if (typeof privateReview === 'function') return privateReview(l, state);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return openPanel('inspect');
  const start = Math.max(0, record.cursor - 30);
  const frames = record.states.slice(start).slice(0, record.cursor - start + 1);
  let last = -1;
  if (
    !animate(Math.min(9200, frames.length * 610), t('replay'), resizeBoard, f => {
      const i = Math.floor(f * frames.length);
      if (last === i) return;
      last = i;
      board.innerHTML = defs + render(l, frames[i]);
      el('message').textContent = t('replay') + ' · ' + (start + i) + ' / ' + record.cursor;
    })
  )
    openPanel('inspect');
}
function mapView() {
  const chapter = code < 0 ? bookPage : 0,
    length = code < 0 ? 15 : 5;
  const tabs =
    code < 0
      ? '<div class="fold">' +
        loop(
          4,
          i =>
            `<button data-chapter="${i}" aria-pressed="${chapter === i}">${i * 15 + 1}–${i * 15 + 15}</button>`,
        ) +
        '</div>'
      : '<h3>#' + packCode(code) + '</h3>';
  return (
    tabs +
    '<div class="pages">' +
    loop(length, k => {
      const i = k + chapter * length,
        u = uid(code, i);
      const resume = !stars[u] && window.BooplandPuzzleSaves.canResume(deck[i], progress[u], restore);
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
  if (!refresh && which === 'map') bookPage = Math.floor(index / 15);
  if (!refresh && which === 'series') {
    suggestToday = code === -1;
    padCode = suggestToday ? today() : code;
  }
  popup = which;
  el('headline').textContent =
    (advanced ? t('expertName') + ' · ' : '') + t(which === 'inspect' ? 'review' : which);
  el('detail').innerHTML =
    (which === 'map'
      ? mapView()
      : which === 'series'
        ? seriesView()
        : which === 'help'
          ? guide(l, state) + '<p class="muted">' + t('stars') + '</p>'
          : inspect(l, state)) +
    (feed || !local ? '<p class="muted">' + (feed?.saveNote || t('session')) + '</p>' : '');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function act(a) {
  if (!a) return;
  if (a === 'undo' || a === 'redo') return seek(a === 'undo' ? -1 : 1);
  if (a === 'reset') return enter(code, index, true);
  if (a === 'skip') return finish();
  if (motion) return;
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
  if (['map', 'help', 'inspect', 'series'].includes(a)) return openPanel(a);
  if (a === 'next') return index + 1 === deck.length ? openPanel('map') : enter(code, index + 1);
  if (a === 'replay') return review();
  if (a === 'hint') {
    if (complete()) return;
    tracing = false;
    record.hint = true;
    cue = hint(l, state);
    save();
    draw();
    return;
  }
  if (typeof widget === 'function' && widget(a)) return;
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
window.addEventListener('pagehide', () => {
  if (motion) finish();
  save();
});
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
