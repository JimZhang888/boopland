'use strict';
const scope = 'window-deck';
const levels = [
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [4, 0, 3],
    ],
    foes: [
      [0, 2, 1],
      [1, 5, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [1, 0, 2],
    ],
    foes: [
      [1, 4, 1],
      [0, 2, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [3, 1, 0],
    ],
    foes: [
      [1, 2, 1],
      [0, 3, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [0, 1, 4],
    ],
    foes: [
      [0, 3, 2],
      [1, 3, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [4, 5, 1],
    ],
    foes: [
      [0, 3, 2],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [2, 1, 4],
    ],
    foes: [
      [1, 2, 1],
      [1, 4, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [1, 4, 3],
    ],
    foes: [
      [1, 3, 2],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [3, 0, 1],
    ],
    foes: [
      [0, 3, 2],
      [1, 2, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 5, 3],
      [4, 2, 5],
    ],
    foes: [
      [0, 4, 2],
      [1, 2, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [4, 5, 2],
    ],
    foes: [
      [0, 4, 1],
      [1, 2, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [3, 0, 5],
    ],
    foes: [
      [1, 3, 1],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [0, 5, 2],
    ],
    foes: [
      [1, 2, 2],
      [0, 4, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 3, 4],
      [4, 0, 5],
    ],
    foes: [
      [1, 2, 1],
      [1, 2, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [2, 1, 5],
    ],
    foes: [
      [0, 3, 1],
      [1, 2, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [2, 1, 4],
    ],
    foes: [
      [1, 3, 2],
      [1, 2, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [2, 0, 4],
    ],
    foes: [
      [1, 3, 1],
      [1, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [3, 2, 5],
    ],
    foes: [
      [1, 2, 1],
      [0, 5, 2],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [2, 3, 5],
    ],
    foes: [
      [0, 5, 1],
      [0, 3, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [4, 0, 5],
    ],
    foes: [
      [1, 4, 1],
      [1, 5, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [3, 2, 1],
    ],
    foes: [
      [0, 3, 2],
      [1, 3, 2],
      [0, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [3, 4, 5],
      [0, 5, 1],
    ],
    foes: [
      [1, 2, 2],
      [0, 3, 2],
      [1, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [1, 0, 2],
    ],
    foes: [
      [0, 4, 2],
      [0, 2, 1],
      [1, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [3, 4, 1],
    ],
    foes: [
      [1, 3, 1],
      [0, 5, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [3, 2, 0],
    ],
    foes: [
      [1, 5, 1],
      [1, 2, 1],
      [1, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [0, 5, 1],
    ],
    foes: [
      [1, 2, 1],
      [0, 2, 2],
      [0, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [4, 1, 3],
    ],
    foes: [
      [1, 3, 1],
      [0, 3, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [5, 4, 1],
    ],
    foes: [
      [0, 3, 2],
      [1, 2, 2],
      [1, 3, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [2, 4, 1],
    ],
    foes: [
      [0, 4, 2],
      [1, 2, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [4, 3, 5],
    ],
    foes: [
      [0, 5, 1],
      [1, 4, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [3, 2, 5],
    ],
    foes: [
      [0, 3, 1],
      [1, 5, 2],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [1, 4, 3],
    ],
    foes: [
      [1, 2, 1],
      [0, 4, 2],
      [0, 6, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [3, 4, 5],
      [0, 5, 1],
    ],
    foes: [
      [0, 4, 1],
      [1, 5, 2],
      [0, 3, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [3, 1, 0],
    ],
    foes: [
      [0, 3, 2],
      [0, 3, 2],
      [1, 4, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [5, 0, 4],
    ],
    foes: [
      [1, 3, 2],
      [0, 2, 2],
      [0, 4, 1],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [5, 1, 2],
    ],
    foes: [
      [0, 2, 2],
      [0, 5, 1],
      [1, 6, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [2, 3, 5],
    ],
    foes: [
      [0, 5, 2],
      [1, 3, 1],
      [0, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [5, 4, 3],
    ],
    foes: [
      [0, 4, 1],
      [1, 4, 2],
      [1, 3, 2],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [3, 1, 5],
    ],
    foes: [
      [1, 3, 1],
      [1, 4, 1],
      [0, 6, 1],
      [0, 5, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [0, 5, 4],
    ],
    foes: [
      [1, 2, 1],
      [0, 5, 1],
      [0, 6, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [0, 3, 4],
    ],
    foes: [
      [1, 2, 2],
      [1, 5, 1],
      [0, 5, 2],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [2, 1, 5],
    ],
    foes: [
      [0, 4, 2],
      [1, 2, 2],
      [1, 3, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [3, 5, 4],
      [4, 0, 1],
    ],
    foes: [
      [0, 2, 2],
      [0, 6, 1],
      [1, 3, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [0, 5, 2],
    ],
    foes: [
      [0, 2, 1],
      [1, 5, 1],
      [0, 3, 1],
      [0, 6, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [3, 4, 5],
    ],
    foes: [
      [0, 3, 2],
      [1, 2, 2],
      [1, 4, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [4, 3, 0],
    ],
    foes: [
      [1, 3, 2],
      [0, 3, 2],
      [0, 4, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [2, 4, 3],
    ],
    foes: [
      [1, 3, 2],
      [0, 5, 1],
      [0, 6, 1],
      [1, 5, 1],
      [1, 2, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [2, 4, 3],
    ],
    foes: [
      [1, 5, 2],
      [0, 2, 2],
      [0, 4, 1],
      [0, 3, 2],
      [0, 7, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [4, 0, 1],
    ],
    foes: [
      [1, 2, 1],
      [1, 4, 2],
      [0, 3, 1],
      [1, 5, 1],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [0, 3, 4],
    ],
    foes: [
      [1, 5, 1],
      [0, 5, 2],
      [1, 6, 1],
      [1, 2, 1],
      [1, 6, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [5, 4, 2],
    ],
    foes: [
      [0, 3, 1],
      [0, 2, 1],
      [1, 2, 2],
      [1, 7, 1],
      [1, 6, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [4, 5, 3],
    ],
    foes: [
      [0, 4, 1],
      [0, 4, 1],
      [0, 5, 1],
      [1, 5, 1],
      [0, 7, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [2, 5, 0],
    ],
    foes: [
      [1, 5, 2],
      [1, 5, 2],
      [1, 2, 2],
      [1, 4, 1],
      [0, 7, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [5, 3, 2],
    ],
    foes: [
      [0, 6, 1],
      [0, 2, 1],
      [0, 7, 1],
      [1, 3, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [5, 4, 1],
    ],
    foes: [
      [0, 2, 2],
      [0, 7, 1],
      [0, 2, 1],
      [1, 7, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 3, 4],
      [5, 0, 4],
    ],
    foes: [
      [0, 5, 1],
      [0, 4, 2],
      [0, 3, 2],
      [0, 6, 1],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [0, 5, 1],
    ],
    foes: [
      [1, 5, 2],
      [0, 3, 1],
      [0, 2, 1],
      [0, 7, 1],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [2, 3, 4],
    ],
    foes: [
      [1, 5, 2],
      [0, 7, 1],
      [1, 3, 1],
      [0, 5, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [3, 1, 0],
    ],
    foes: [
      [1, 5, 2],
      [1, 6, 1],
      [1, 4, 2],
      [1, 4, 1],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 3, 4],
      [3, 0, 1],
    ],
    foes: [
      [0, 5, 1],
      [1, 2, 2],
      [0, 2, 1],
      [1, 4, 2],
      [0, 7, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [4, 1, 3],
    ],
    foes: [
      [1, 4, 1],
      [0, 7, 1],
      [0, 4, 2],
      [0, 5, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
  },
];
const reserve = [
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [5, 0, 2],
    ],
    foes: [
      [1, 3, 1],
      [1, 4, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [4, 5, 2],
    ],
    foes: [
      [0, 3, 2],
      [1, 2, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [2, 0, 4],
    ],
    foes: [
      [1, 3, 2],
      [1, 4, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [3, 4, 5],
      [1, 2, 3],
    ],
    foes: [
      [1, 3, 2],
      [0, 2, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [5, 2, 3],
    ],
    foes: [
      [1, 2, 2],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [3, 4, 1],
    ],
    foes: [
      [1, 3, 2],
      [1, 4, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [4, 2, 1],
    ],
    foes: [
      [1, 3, 1],
      [1, 5, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [4, 2, 1],
    ],
    foes: [
      [0, 4, 1],
      [1, 4, 1],
      [0, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 3, 4],
      [0, 1, 3],
    ],
    foes: [
      [1, 5, 1],
      [1, 5, 2],
      [1, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [5, 0, 1],
    ],
    foes: [
      [1, 4, 2],
      [0, 3, 1],
      [1, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [3, 5, 4],
      [2, 4, 3],
    ],
    foes: [
      [0, 3, 1],
      [1, 4, 2],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [5, 1, 2],
    ],
    foes: [
      [1, 5, 1],
      [0, 4, 2],
      [0, 3, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [4, 2, 3],
    ],
    foes: [
      [1, 3, 2],
      [1, 4, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [5, 0, 2],
    ],
    foes: [
      [0, 5, 1],
      [1, 5, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 5, 3],
      [2, 4, 5],
    ],
    foes: [
      [0, 2, 1],
      [0, 3, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [4, 0, 3],
    ],
    foes: [
      [1, 5, 1],
      [0, 5, 2],
      [0, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [1, 5, 2],
    ],
    foes: [
      [1, 3, 2],
      [1, 2, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [4, 3, 2],
    ],
    foes: [
      [1, 5, 2],
      [1, 4, 2],
      [1, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [0, 3, 2],
    ],
    foes: [
      [0, 2, 1],
      [1, 3, 1],
      [0, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [0, 4, 1],
    ],
    foes: [
      [0, 3, 2],
      [1, 2, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [4, 3, 0],
    ],
    foes: [
      [0, 4, 1],
      [0, 5, 1],
      [0, 2, 1],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [2, 1, 3],
    ],
    foes: [
      [0, 2, 1],
      [0, 2, 1],
      [0, 5, 1],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [1, 4, 5],
    ],
    foes: [
      [1, 4, 1],
      [0, 2, 1],
      [0, 6, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [1, 5, 3],
    ],
    foes: [
      [0, 3, 1],
      [1, 5, 2],
      [1, 4, 1],
      [0, 6, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [1, 0, 2],
    ],
    foes: [
      [0, 2, 1],
      [1, 3, 2],
      [0, 6, 2],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [4, 5, 3],
    ],
    foes: [
      [1, 3, 2],
      [1, 6, 2],
      [1, 3, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [4, 1, 0],
    ],
    foes: [
      [0, 2, 1],
      [0, 5, 2],
      [1, 3, 1],
      [1, 6, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [3, 1, 0],
    ],
    foes: [
      [0, 3, 1],
      [1, 5, 1],
      [1, 6, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [5, 1, 3],
    ],
    foes: [
      [1, 3, 2],
      [1, 6, 2],
      [0, 4, 1],
      [0, 6, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [0, 2, 4],
    ],
    foes: [
      [0, 2, 2],
      [1, 5, 2],
      [0, 3, 2],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [3, 2, 0],
    ],
    foes: [
      [1, 4, 1],
      [0, 2, 1],
      [0, 3, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [2, 3, 5],
    ],
    foes: [
      [0, 3, 1],
      [1, 3, 2],
      [1, 5, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [1, 2, 5],
    ],
    foes: [
      [1, 5, 2],
      [0, 3, 1],
      [0, 6, 1],
      [0, 5, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [5, 3, 2],
    ],
    foes: [
      [0, 4, 2],
      [0, 2, 2],
      [1, 5, 2],
      [1, 6, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [0, 4, 1],
    ],
    foes: [
      [0, 4, 2],
      [1, 4, 1],
      [0, 5, 2],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [0, 3, 1],
    ],
    foes: [
      [0, 5, 1],
      [1, 4, 2],
      [0, 4, 2],
      [0, 7, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [0, 2, 5],
    ],
    foes: [
      [0, 5, 1],
      [1, 4, 1],
      [1, 5, 2],
      [0, 5, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [2, 5, 0],
    ],
    foes: [
      [0, 3, 1],
      [0, 5, 2],
      [1, 4, 2],
      [0, 5, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [1, 4, 3],
    ],
    foes: [
      [0, 5, 1],
      [0, 7, 1],
      [1, 2, 2],
      [0, 5, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [3, 4, 5],
      [5, 2, 4],
    ],
    foes: [
      [0, 3, 2],
      [0, 4, 1],
      [1, 6, 1],
      [1, 5, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [4, 1, 0],
    ],
    foes: [
      [0, 3, 1],
      [1, 3, 1],
      [0, 5, 1],
      [1, 3, 2],
      [0, 7, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [2, 0, 4],
    ],
    foes: [
      [0, 2, 1],
      [0, 6, 1],
      [1, 6, 1],
      [0, 3, 1],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [2, 4, 3],
    ],
    foes: [
      [0, 2, 2],
      [0, 6, 2],
      [1, 3, 2],
      [0, 4, 1],
      [0, 7, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [2, 0, 1],
    ],
    foes: [
      [0, 6, 1],
      [0, 2, 2],
      [0, 2, 1],
      [1, 3, 2],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [0, 5, 4],
    ],
    foes: [
      [0, 7, 1],
      [1, 4, 1],
      [0, 2, 1],
      [1, 7, 2],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [1, 3, 2],
    ],
    foes: [
      [1, 2, 1],
      [0, 6, 1],
      [0, 5, 1],
      [1, 2, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 3, 4],
      [4, 3, 2],
    ],
    foes: [
      [1, 4, 1],
      [0, 2, 2],
      [1, 7, 1],
      [0, 2, 2],
      [0, 6, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [0, 5, 4],
    ],
    foes: [
      [0, 3, 1],
      [0, 2, 1],
      [1, 5, 2],
      [0, 6, 2],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [2, 0, 1],
    ],
    foes: [
      [1, 3, 2],
      [0, 6, 1],
      [0, 5, 2],
      [0, 6, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [1, 5, 4],
    ],
    foes: [
      [1, 5, 2],
      [0, 2, 2],
      [1, 6, 1],
      [1, 4, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [3, 1, 5],
    ],
    foes: [
      [1, 2, 2],
      [1, 4, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [5, 0, 4],
    ],
    foes: [
      [0, 4, 1],
      [1, 2, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [4, 1, 5],
    ],
    foes: [
      [0, 4, 1],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [2, 5, 1],
    ],
    foes: [
      [0, 4, 2],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [2, 4, 3],
    ],
    foes: [
      [1, 2, 1],
      [0, 3, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [1, 2, 5],
    ],
    foes: [
      [0, 5, 2],
      [1, 4, 2],
      [1, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [0, 5, 4],
    ],
    foes: [
      [0, 4, 2],
      [0, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [4, 2, 0],
    ],
    foes: [
      [1, 4, 1],
      [1, 3, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [2, 4, 0],
    ],
    foes: [
      [1, 2, 2],
      [0, 4, 2],
      [0, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [3, 4, 0],
    ],
    foes: [
      [0, 2, 1],
      [1, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 3, 4],
      [5, 4, 0],
    ],
    foes: [
      [1, 2, 2],
      [0, 5, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [2, 4, 3],
    ],
    foes: [
      [0, 4, 1],
      [0, 5, 2],
      [1, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [0, 1, 5],
    ],
    foes: [
      [1, 4, 1],
      [1, 3, 1],
      [1, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [0, 3, 2],
    ],
    foes: [
      [1, 5, 1],
      [0, 5, 2],
      [1, 2, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [1, 4, 0],
    ],
    foes: [
      [1, 3, 2],
      [1, 2, 2],
      [0, 3, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [5, 0, 4],
    ],
    foes: [
      [0, 4, 1],
      [1, 2, 1],
      [1, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [2, 3, 4],
    ],
    foes: [
      [0, 5, 1],
      [1, 2, 2],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [0, 2, 3],
    ],
    foes: [
      [0, 4, 1],
      [1, 3, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 3, 4],
      [2, 4, 3],
    ],
    foes: [
      [1, 2, 2],
      [0, 5, 2],
      [0, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [0, 4, 2],
    ],
    foes: [
      [1, 5, 1],
      [0, 4, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [3, 1, 4],
    ],
    foes: [
      [1, 3, 1],
      [1, 5, 1],
      [1, 3, 2],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [5, 3, 1],
    ],
    foes: [
      [1, 3, 1],
      [1, 4, 1],
      [0, 5, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [0, 2, 4],
    ],
    foes: [
      [0, 3, 2],
      [1, 6, 1],
      [1, 3, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [4, 1, 3],
    ],
    foes: [
      [1, 2, 1],
      [0, 2, 2],
      [0, 4, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [0, 5, 2],
    ],
    foes: [
      [0, 2, 2],
      [1, 4, 1],
      [0, 6, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [3, 1, 2],
    ],
    foes: [
      [1, 2, 1],
      [0, 4, 2],
      [1, 5, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 5, 3],
      [0, 5, 4],
    ],
    foes: [
      [1, 2, 1],
      [1, 2, 2],
      [1, 6, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [4, 0, 5],
    ],
    foes: [
      [1, 2, 1],
      [0, 4, 2],
      [1, 5, 2],
      [0, 6, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [2, 5, 1],
    ],
    foes: [
      [0, 5, 2],
      [1, 2, 1],
      [1, 6, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [1, 4, 3],
    ],
    foes: [
      [1, 4, 1],
      [0, 5, 2],
      [1, 3, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [3, 5, 1],
    ],
    foes: [
      [0, 6, 1],
      [0, 2, 1],
      [1, 5, 1],
      [1, 6, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [5, 0, 4],
    ],
    foes: [
      [0, 3, 1],
      [0, 4, 1],
      [0, 6, 1],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [3, 0, 4],
    ],
    foes: [
      [0, 2, 2],
      [1, 5, 1],
      [0, 2, 2],
      [1, 6, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [1, 5, 2],
    ],
    foes: [
      [1, 4, 1],
      [0, 2, 2],
      [1, 3, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [1, 0, 4],
    ],
    foes: [
      [0, 4, 1],
      [0, 5, 1],
      [1, 4, 1],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [2, 5, 1],
    ],
    foes: [
      [0, 3, 1],
      [1, 2, 1],
      [1, 5, 2],
      [0, 3, 2],
      [1, 7, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [4, 3, 0],
    ],
    foes: [
      [1, 5, 2],
      [1, 2, 1],
      [1, 6, 1],
      [1, 6, 1],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [4, 1, 2],
    ],
    foes: [
      [0, 6, 1],
      [1, 2, 1],
      [1, 2, 2],
      [0, 5, 1],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [5, 3, 1],
    ],
    foes: [
      [1, 5, 1],
      [0, 6, 1],
      [1, 4, 1],
      [1, 2, 2],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [4, 5, 2],
    ],
    foes: [
      [1, 5, 1],
      [1, 2, 2],
      [1, 5, 2],
      [1, 7, 2],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [1, 2, 3],
    ],
    foes: [
      [0, 3, 1],
      [0, 6, 1],
      [0, 5, 2],
      [0, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [3, 1, 2],
    ],
    foes: [
      [1, 3, 2],
      [1, 3, 1],
      [0, 2, 1],
      [0, 6, 1],
      [1, 6, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [1, 2, 0],
    ],
    foes: [
      [0, 2, 1],
      [0, 4, 1],
      [1, 6, 1],
      [1, 3, 2],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [5, 4, 0],
    ],
    foes: [
      [1, 3, 1],
      [0, 3, 2],
      [0, 6, 2],
      [1, 3, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [2, 0, 4],
    ],
    foes: [
      [1, 2, 1],
      [0, 6, 1],
      [1, 4, 1],
      [1, 3, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [3, 2, 4],
    ],
    foes: [
      [1, 2, 1],
      [0, 4, 1],
      [1, 3, 1],
      [1, 6, 1],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [2, 3, 0],
    ],
    foes: [
      [0, 3, 1],
      [0, 7, 1],
      [0, 3, 1],
      [1, 3, 2],
      [1, 7, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [4, 1, 2],
    ],
    foes: [
      [0, 4, 2],
      [1, 2, 2],
      [1, 4, 1],
      [1, 6, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [5, 1, 4],
    ],
    foes: [
      [0, 5, 2],
      [0, 3, 2],
      [1, 2, 2],
      [0, 3, 1],
      [0, 6, 2],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [4, 2, 0],
    ],
    foes: [
      [0, 5, 2],
      [1, 2, 1],
      [1, 3, 2],
      [0, 6, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [4, 0, 5],
    ],
    foes: [
      [0, 4, 2],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [2, 5, 3],
    ],
    foes: [
      [1, 2, 2],
      [0, 3, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [2, 0, 1],
    ],
    foes: [
      [1, 2, 1],
      [0, 2, 1],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [0, 4, 5],
    ],
    foes: [
      [0, 2, 1],
      [1, 4, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [3, 5, 4],
      [5, 3, 4],
    ],
    foes: [
      [0, 3, 2],
      [1, 2, 2],
    ],
    turn: false,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [2, 4, 5],
    ],
    foes: [
      [1, 3, 1],
      [1, 5, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [3, 5, 4],
    ],
    foes: [
      [0, 4, 2],
      [0, 4, 1],
      [1, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [3, 2, 0],
    ],
    foes: [
      [1, 2, 1],
      [1, 5, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [2, 1, 5],
    ],
    foes: [
      [0, 3, 1],
      [1, 2, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [4, 1, 0],
    ],
    foes: [
      [1, 4, 1],
      [1, 3, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [5, 0, 2],
    ],
    foes: [
      [1, 2, 2],
      [1, 5, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [0, 2, 5],
    ],
    foes: [
      [0, 2, 2],
      [1, 5, 1],
      [1, 4, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [2, 0, 4],
    ],
    foes: [
      [1, 5, 1],
      [0, 2, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [0, 5, 1],
    ],
    foes: [
      [1, 2, 1],
      [0, 3, 1],
      [1, 3, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [5, 3, 1],
    ],
    foes: [
      [0, 3, 2],
      [0, 3, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [3, 2, 5],
    ],
    foes: [
      [0, 4, 1],
      [1, 3, 1],
      [1, 5, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [5, 1, 0],
    ],
    foes: [
      [1, 3, 1],
      [1, 3, 2],
      [0, 5, 2],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [4, 5, 2],
    ],
    foes: [
      [1, 4, 1],
      [0, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [4, 2, 1],
    ],
    foes: [
      [1, 2, 2],
      [1, 3, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: false,
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [5, 1, 3],
    ],
    foes: [
      [1, 4, 2],
      [0, 4, 1],
      [1, 2, 2],
    ],
    turn: true,
    patch: false,
  },
];

const expert = [
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [1, 3, 0],
    ],
    foes: [
      [0, 2, 1],
      [1, 5, 1],
      [1, 2, 2],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [5, 3, 1],
    ],
    foes: [
      [0, 5, 1],
      [1, 1, 1],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [5, 1, 4],
    ],
    foes: [
      [0, 4, 1],
      [0, 2, 1],
      [1, 1, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [5, 1, 3],
    ],
    foes: [
      [0, 4, 2],
      [1, 2, 1],
      [0, 1, 1],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [3, 5, 0],
    ],
    foes: [
      [1, 5, 2],
      [0, 2, 2],
      [1, 5, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [1, 4, 3],
    ],
    foes: [
      [1, 2, 2],
      [0, 1, 2],
      [1, 3, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [4, 1, 3],
    ],
    foes: [
      [0, 3, 2],
      [0, 1, 1],
      [1, 1, 2],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [0, 5, 1],
    ],
    foes: [
      [0, 3, 1],
      [1, 1, 1],
      [0, 5, 2],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [1, 5, 0],
    ],
    foes: [
      [1, 1, 2],
      [1, 1, 1],
      [1, 5, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [5, 3, 4],
    ],
    foes: [
      [0, 5, 2],
      [1, 3, 1],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [1, 0, 3],
    ],
    foes: [
      [0, 1, 2],
      [0, 1, 2],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [3, 0, 4],
    ],
    foes: [
      [0, 5, 2],
      [1, 3, 2],
      [0, 1, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [5, 4, 1],
    ],
    foes: [
      [0, 3, 1],
      [0, 1, 2],
      [0, 1, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [5, 3, 4],
      [5, 3, 0],
    ],
    foes: [
      [0, 1, 1],
      [0, 1, 1],
      [0, 5, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [5, 0, 4],
    ],
    foes: [
      [1, 2, 2],
      [0, 3, 1],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [4, 3, 1],
    ],
    foes: [
      [1, 3, 1],
      [0, 1, 1],
      [0, 2, 2],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [5, 1, 4],
    ],
    foes: [
      [1, 3, 2],
      [1, 3, 2],
      [1, 2, 1],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [4, 5, 1],
    ],
    foes: [
      [0, 5, 1],
      [0, 5, 2],
      [1, 1, 2],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 0],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [5, 4, 0],
    ],
    foes: [
      [0, 3, 1],
      [0, 3, 2],
      [0, 2, 1],
      [1, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 2],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [1, 5, 4],
    ],
    foes: [
      [0, 5, 2],
      [0, 3, 1],
      [0, 5, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [0, 3, 1],
    ],
    foes: [
      [1, 2, 2],
      [0, 5, 2],
      [1, 1, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [0, 3, 5],
    ],
    foes: [
      [0, 1, 1],
      [1, 5, 1],
      [0, 1, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 1],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [5, 3, 4],
    ],
    foes: [
      [0, 2, 1],
      [1, 4, 1],
      [1, 5, 2],
      [1, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 1],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [1, 0, 4],
    ],
    foes: [
      [1, 2, 2],
      [0, 2, 1],
      [0, 2, 2],
      [1, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 1],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [3, 5, 4],
    ],
    foes: [
      [1, 1, 2],
      [1, 1, 1],
      [1, 2, 2],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [1, 5, 0],
    ],
    foes: [
      [1, 5, 1],
      [1, 3, 1],
      [0, 2, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [1, 0, 3],
    ],
    foes: [
      [0, 4, 1],
      [0, 3, 2],
      [0, 4, 1],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 0],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [3, 1, 0],
    ],
    foes: [
      [1, 5, 1],
      [0, 4, 2],
      [1, 1, 2],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 0],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [1, 5, 4],
    ],
    foes: [
      [1, 5, 1],
      [1, 5, 1],
      [0, 4, 2],
      [1, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [0, 5, 4],
    ],
    foes: [
      [0, 2, 2],
      [0, 2, 1],
      [0, 3, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 2],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [1, 4, 5],
    ],
    foes: [
      [1, 3, 1],
      [1, 5, 1],
      [0, 3, 2],
      [1, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 0, 1],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [5, 3, 0],
    ],
    foes: [
      [1, 3, 1],
      [0, 4, 1],
      [0, 5, 1],
      [0, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 1, 3],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [5, 1, 4],
    ],
    foes: [
      [1, 5, 1],
      [0, 2, 1],
      [0, 4, 2],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 2, 0],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [1, 5, 0],
    ],
    foes: [
      [1, 2, 2],
      [0, 3, 1],
      [1, 4, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 1, 3],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [5, 0, 1],
    ],
    foes: [
      [1, 3, 2],
      [1, 3, 1],
      [0, 3, 1],
      [1, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 0, 3],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [3, 0, 5],
    ],
    foes: [
      [1, 3, 2],
      [0, 4, 1],
      [0, 4, 1],
      [0, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 2, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [3, 1, 5],
    ],
    foes: [
      [1, 3, 1],
      [1, 1, 2],
      [1, 3, 1],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 0],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [5, 4, 0],
    ],
    foes: [
      [1, 3, 1],
      [0, 3, 1],
      [1, 5, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0, 2],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [3, 4, 1],
    ],
    foes: [
      [0, 2, 2],
      [0, 4, 2],
      [1, 1, 2],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 0, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [5, 3, 4],
    ],
    foes: [
      [0, 5, 1],
      [1, 4, 1],
      [0, 2, 1],
      [1, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 2, 0],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [3, 4, 1],
    ],
    foes: [
      [1, 1, 1],
      [1, 3, 1],
      [0, 3, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 2, 0],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [0, 5, 1],
    ],
    foes: [
      [0, 2, 1],
      [0, 1, 1],
      [1, 5, 1],
      [0, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 3, 2],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [4, 5, 1],
    ],
    foes: [
      [0, 2, 2],
      [0, 1, 1],
      [1, 1, 1],
      [1, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 1, 2],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 5, 3],
      [3, 5, 4],
    ],
    foes: [
      [0, 5, 2],
      [1, 1, 2],
      [0, 3, 2],
      [1, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [1, 5, 0],
    ],
    foes: [
      [0, 3, 1],
      [0, 3, 1],
      [1, 5, 2],
      [0, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 1],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [3, 5, 4],
    ],
    foes: [
      [1, 3, 2],
      [0, 1, 1],
      [1, 2, 2],
      [0, 4, 2],
      [1, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 4, 3, 1],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [3, 1, 4],
    ],
    foes: [
      [0, 3, 2],
      [0, 5, 1],
      [1, 1, 1],
      [0, 3, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 1, 3, 0],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [5, 4, 3],
    ],
    foes: [
      [0, 2, 2],
      [0, 1, 1],
      [1, 1, 1],
      [1, 4, 2],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [4, 2, 3, 0],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [4, 0, 3],
    ],
    foes: [
      [0, 4, 2],
      [1, 3, 2],
      [0, 3, 1],
      [0, 4, 2],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 3, 4, 2],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [4, 3, 0],
    ],
    foes: [
      [1, 5, 2],
      [0, 1, 2],
      [0, 3, 2],
      [0, 3, 1],
      [0, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 4, 3, 2],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [0, 4, 1],
    ],
    foes: [
      [0, 1, 2],
      [0, 2, 2],
      [1, 4, 1],
      [0, 2, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 4, 0],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [1, 0, 3],
    ],
    foes: [
      [0, 4, 1],
      [0, 3, 2],
      [0, 5, 2],
      [1, 5, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 4, 3, 2],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [5, 1, 3],
    ],
    foes: [
      [0, 3, 1],
      [1, 5, 2],
      [0, 5, 1],
      [1, 3, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 4, 3, 1],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [5, 3, 4],
    ],
    foes: [
      [1, 5, 1],
      [1, 3, 2],
      [1, 4, 1],
      [0, 5, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 0, 4, 2],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [3, 0, 1],
    ],
    foes: [
      [0, 5, 2],
      [0, 5, 2],
      [0, 1, 1],
      [0, 5, 1],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 4, 1, 0],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [5, 0, 1],
    ],
    foes: [
      [1, 5, 1],
      [0, 3, 2],
      [0, 1, 2],
      [1, 5, 2],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 0, 1],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [1, 5, 0],
    ],
    foes: [
      [0, 2, 1],
      [0, 3, 1],
      [1, 3, 1],
      [0, 2, 1],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [4, 0, 1, 3],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [5, 3, 0],
    ],
    foes: [
      [0, 2, 2],
      [1, 5, 1],
      [1, 1, 1],
      [0, 2, 2],
      [0, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 2, 3, 4],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [5, 1, 4],
    ],
    foes: [
      [0, 4, 2],
      [0, 2, 2],
      [0, 1, 1],
      [1, 4, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 3, 1, 4],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [5, 4, 1],
    ],
    foes: [
      [1, 3, 2],
      [0, 5, 1],
      [1, 3, 1],
      [1, 1, 2],
      [0, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 0, 2, 3],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [1, 5, 0],
    ],
    foes: [
      [0, 3, 2],
      [0, 5, 1],
      [1, 5, 2],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [4, 0, 1],
    ],
    foes: [
      [0, 3, 2],
      [0, 1, 1],
      [0, 2, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [1, 3, 4],
    ],
    foes: [
      [0, 4, 1],
      [1, 2, 2],
      [0, 2, 1],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [4, 5, 3],
    ],
    foes: [
      [1, 1, 1],
      [1, 3, 1],
      [0, 4, 2],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [3, 5, 0],
    ],
    foes: [
      [0, 2, 1],
      [1, 5, 2],
      [0, 5, 2],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [0, 3, 1],
    ],
    foes: [
      [1, 3, 1],
      [0, 1, 1],
      [1, 5, 2],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [4, 0, 1],
    ],
    foes: [
      [0, 4, 2],
      [1, 1, 1],
      [0, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [4, 1, 3],
    ],
    foes: [
      [0, 4, 1],
      [0, 4, 2],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [3, 5, 1],
    ],
    foes: [
      [1, 4, 2],
      [0, 3, 1],
      [0, 5, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [5, 4, 3],
      [3, 0, 5],
    ],
    foes: [
      [0, 1, 1],
      [0, 1, 2],
      [0, 1, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [0, 4, 5],
    ],
    foes: [
      [1, 3, 1],
      [1, 4, 1],
      [0, 2, 1],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [3, 5, 4],
    ],
    foes: [
      [1, 2, 1],
      [0, 1, 2],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [0, 4, 5],
    ],
    foes: [
      [0, 1, 1],
      [1, 5, 2],
      [1, 1, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [5, 1, 0],
    ],
    foes: [
      [0, 3, 1],
      [1, 4, 1],
      [0, 5, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [4, 3, 0],
    ],
    foes: [
      [1, 2, 1],
      [1, 5, 1],
      [0, 5, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [4, 3, 1],
    ],
    foes: [
      [0, 2, 2],
      [0, 5, 1],
      [1, 4, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [4, 1, 3],
    ],
    foes: [
      [0, 5, 1],
      [1, 2, 1],
      [0, 1, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [3, 4, 5],
      [0, 1, 3],
    ],
    foes: [
      [0, 5, 1],
      [1, 1, 2],
      [0, 2, 1],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 1],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [4, 5, 1],
    ],
    foes: [
      [0, 5, 2],
      [1, 5, 1],
      [0, 5, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 3],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [5, 3, 0],
    ],
    foes: [
      [1, 3, 1],
      [1, 4, 2],
      [1, 3, 1],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 3],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [4, 5, 3],
      [0, 4, 3],
    ],
    foes: [
      [1, 2, 1],
      [0, 1, 1],
      [0, 5, 2],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [4, 1, 5],
    ],
    foes: [
      [1, 1, 1],
      [0, 3, 2],
      [1, 4, 2],
      [1, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 0],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [4, 5, 1],
    ],
    foes: [
      [0, 5, 2],
      [0, 2, 1],
      [0, 2, 2],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 2],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [5, 0, 4],
    ],
    foes: [
      [1, 3, 2],
      [1, 2, 2],
      [1, 4, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [5, 1, 0],
    ],
    foes: [
      [1, 4, 1],
      [0, 1, 1],
      [0, 5, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 2],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [3, 0, 4],
    ],
    foes: [
      [0, 5, 2],
      [0, 4, 2],
      [0, 3, 2],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [1, 5, 3],
    ],
    foes: [
      [0, 5, 1],
      [0, 2, 2],
      [1, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [3, 5, 1],
    ],
    foes: [
      [0, 3, 2],
      [0, 4, 2],
      [1, 5, 2],
      [1, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 1],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [1, 3, 4],
    ],
    foes: [
      [0, 4, 1],
      [1, 1, 2],
      [1, 1, 2],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 0],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [3, 4, 0],
    ],
    foes: [
      [0, 1, 1],
      [1, 1, 2],
      [0, 4, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 3],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [0, 3, 5],
    ],
    foes: [
      [0, 5, 2],
      [0, 5, 2],
      [1, 3, 1],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 0],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [3, 0, 5],
    ],
    foes: [
      [0, 5, 2],
      [1, 3, 1],
      [1, 4, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 0, 3],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [0, 1, 3],
    ],
    foes: [
      [0, 2, 1],
      [0, 5, 2],
      [0, 2, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 2, 3],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [5, 0, 1],
    ],
    foes: [
      [1, 4, 1],
      [0, 3, 2],
      [1, 3, 2],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 2, 1],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [1, 4, 5],
    ],
    foes: [
      [0, 5, 1],
      [0, 1, 2],
      [1, 3, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 3, 2],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [4, 0, 5],
    ],
    foes: [
      [1, 1, 2],
      [1, 3, 1],
      [0, 2, 2],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 1, 3],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [3, 1, 5],
    ],
    foes: [
      [0, 2, 1],
      [0, 2, 1],
      [0, 3, 2],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0, 2],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [4, 3, 5],
    ],
    foes: [
      [1, 1, 1],
      [0, 3, 1],
      [1, 1, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 1, 3],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [4, 3, 5],
    ],
    foes: [
      [0, 3, 2],
      [1, 5, 1],
      [1, 5, 1],
      [1, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 1],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [1, 3, 5],
    ],
    foes: [
      [0, 3, 1],
      [0, 5, 1],
      [0, 1, 1],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 0],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [5, 3, 1],
    ],
    foes: [
      [1, 4, 1],
      [0, 5, 2],
      [0, 3, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 2, 1],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [1, 5, 3],
    ],
    foes: [
      [0, 3, 1],
      [0, 2, 2],
      [0, 1, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0, 1],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [4, 3, 5],
    ],
    foes: [
      [0, 3, 1],
      [1, 3, 1],
      [1, 4, 2],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 1, 3],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [1, 3, 4],
    ],
    foes: [
      [0, 2, 2],
      [1, 4, 1],
      [0, 4, 2],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 0],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [0, 4, 3],
    ],
    foes: [
      [0, 1, 2],
      [0, 2, 2],
      [1, 3, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 1],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [5, 0, 1],
    ],
    foes: [
      [0, 5, 2],
      [0, 5, 1],
      [0, 3, 2],
      [0, 3, 1],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0, 2, 1],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [5, 1, 3],
    ],
    foes: [
      [1, 2, 1],
      [1, 4, 1],
      [0, 2, 2],
      [1, 3, 2],
      [0, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 4, 2],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [0, 3, 4],
    ],
    foes: [
      [0, 3, 2],
      [0, 5, 2],
      [0, 5, 2],
      [0, 4, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 1, 0],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [1, 4, 5],
    ],
    foes: [
      [0, 3, 2],
      [1, 3, 1],
      [1, 3, 2],
      [0, 2, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 4, 2, 3],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [1, 5, 4],
    ],
    foes: [
      [1, 2, 2],
      [1, 5, 1],
      [0, 4, 1],
      [0, 3, 2],
      [1, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [4, 1, 2, 3],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [5, 4, 3],
    ],
    foes: [
      [0, 3, 1],
      [0, 1, 2],
      [0, 2, 2],
      [0, 3, 2],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 4, 2, 3],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 3, 4],
      [4, 0, 3],
    ],
    foes: [
      [0, 1, 1],
      [0, 5, 2],
      [0, 5, 2],
      [1, 1, 1],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 4, 2],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [3, 5, 4],
      [1, 0, 5],
    ],
    foes: [
      [1, 3, 2],
      [0, 3, 1],
      [0, 5, 1],
      [0, 3, 1],
      [1, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 2, 4],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [3, 5, 1],
    ],
    foes: [
      [0, 3, 2],
      [1, 5, 1],
      [1, 1, 2],
      [0, 3, 2],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 2, 4],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [5, 4, 3],
      [5, 1, 3],
    ],
    foes: [
      [1, 5, 2],
      [1, 1, 2],
      [0, 3, 1],
      [0, 5, 2],
      [1, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 3, 0, 2],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [3, 0, 5],
    ],
    foes: [
      [1, 5, 1],
      [1, 3, 2],
      [1, 1, 2],
      [1, 4, 1],
      [1, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 2, 1, 4],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [3, 5, 0],
    ],
    foes: [
      [0, 5, 2],
      [1, 1, 2],
      [1, 3, 2],
      [1, 5, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 4, 2, 1],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 5, 3],
      [5, 0, 1],
    ],
    foes: [
      [0, 3, 1],
      [1, 4, 1],
      [0, 4, 1],
      [1, 3, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 4, 2],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [5, 3, 4],
    ],
    foes: [
      [0, 3, 1],
      [0, 3, 1],
      [0, 2, 2],
      [1, 1, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 2, 1, 4],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [5, 0, 1],
    ],
    foes: [
      [0, 5, 1],
      [1, 5, 2],
      [0, 4, 1],
      [0, 1, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [4, 3, 2, 0],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [3, 1, 5],
    ],
    foes: [
      [1, 1, 2],
      [1, 1, 1],
      [0, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [4, 0, 1],
    ],
    foes: [
      [0, 2, 2],
      [1, 1, 2],
      [0, 1, 2],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [3, 0, 5],
    ],
    foes: [
      [0, 3, 2],
      [0, 3, 1],
      [0, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [3, 4, 5],
      [0, 3, 1],
    ],
    foes: [
      [1, 4, 1],
      [1, 1, 2],
      [0, 2, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [5, 1, 4],
    ],
    foes: [
      [1, 2, 1],
      [0, 2, 1],
      [1, 4, 2],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 3, 5],
      [5, 4, 3],
    ],
    foes: [
      [1, 5, 1],
      [1, 2, 1],
      [1, 2, 1],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [0, 4, 5],
    ],
    foes: [
      [0, 3, 1],
      [0, 3, 2],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [1],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [1, 4, 5],
    ],
    foes: [
      [0, 3, 1],
      [0, 3, 1],
      [1, 3, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [1, 0, 5],
    ],
    foes: [
      [0, 5, 1],
      [0, 5, 1],
      [0, 3, 2],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [4, 5, 3],
      [0, 4, 1],
    ],
    foes: [
      [0, 4, 2],
      [1, 4, 2],
      [0, 2, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [5, 4, 1],
    ],
    foes: [
      [0, 3, 1],
      [0, 1, 1],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [3, 1, 5],
    ],
    foes: [
      [1, 1, 1],
      [1, 3, 2],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [4, 0, 1],
    ],
    foes: [
      [1, 3, 1],
      [0, 3, 2],
      [1, 3, 2],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [4, 3, 5],
    ],
    foes: [
      [0, 4, 2],
      [1, 1, 2],
      [1, 4, 1],
    ],
    turn: false,
    patch: false,
    exact: [2],
  },
  {
    hp: 3,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [0, 3, 1],
    ],
    foes: [
      [0, 5, 2],
      [1, 1, 1],
      [0, 3, 1],
    ],
    turn: false,
    patch: false,
    exact: [0],
  },
  {
    hp: 3,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [1, 5, 0],
    ],
    foes: [
      [0, 4, 2],
      [1, 5, 1],
      [0, 2, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [3, 4, 5],
      [3, 4, 5],
    ],
    foes: [
      [1, 3, 2],
      [0, 5, 1],
      [1, 4, 2],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 3],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 5, 3],
      [5, 3, 4],
    ],
    foes: [
      [1, 5, 1],
      [1, 4, 1],
      [1, 1, 1],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 1],
  },
  {
    hp: 3,
    top: [0, 1, 2],
    deck: [
      [3, 4, 5],
      [5, 3, 4],
    ],
    foes: [
      [1, 1, 2],
      [1, 4, 2],
      [0, 5, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [1, 4, 5],
    ],
    foes: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 2, 2],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 3],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [4, 5, 3],
      [3, 0, 4],
    ],
    foes: [
      [0, 3, 2],
      [0, 1, 2],
      [0, 5, 2],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 3],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [3, 0, 4],
    ],
    foes: [
      [1, 1, 2],
      [1, 4, 2],
      [0, 1, 2],
      [0, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 0],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [0, 3, 5],
    ],
    foes: [
      [0, 1, 2],
      [0, 3, 1],
      [0, 1, 1],
      [0, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 1],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [3, 4, 5],
      [1, 3, 4],
    ],
    foes: [
      [0, 1, 1],
      [0, 2, 2],
      [0, 2, 1],
      [0, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [0, 3, 5],
    ],
    foes: [
      [1, 3, 2],
      [0, 4, 1],
      [1, 5, 1],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 1],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [3, 5, 4],
      [4, 1, 5],
    ],
    foes: [
      [1, 3, 2],
      [0, 1, 2],
      [1, 5, 2],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 0],
  },
  {
    hp: 3,
    top: [1, 0, 2],
    deck: [
      [5, 3, 4],
      [3, 5, 1],
    ],
    foes: [
      [0, 5, 1],
      [1, 3, 1],
      [0, 4, 1],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 2],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [1, 3, 4],
    ],
    foes: [
      [0, 1, 2],
      [0, 3, 1],
      [0, 2, 1],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 2],
  },
  {
    hp: 3,
    top: [2, 0, 1],
    deck: [
      [5, 3, 4],
      [1, 3, 0],
    ],
    foes: [
      [1, 4, 2],
      [1, 3, 1],
      [1, 1, 1],
      [0, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3],
  },
  {
    hp: 3,
    top: [1, 2, 0],
    deck: [
      [5, 3, 4],
      [1, 5, 3],
    ],
    foes: [
      [1, 5, 1],
      [0, 1, 1],
      [0, 4, 2],
      [0, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 0],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 3, 4],
      [3, 1, 0],
    ],
    foes: [
      [0, 3, 2],
      [1, 5, 2],
      [1, 3, 2],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 3, 2],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [1, 3, 5],
    ],
    foes: [
      [0, 2, 2],
      [1, 5, 2],
      [0, 4, 2],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 2],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [4, 3, 5],
      [0, 3, 1],
    ],
    foes: [
      [0, 1, 2],
      [0, 3, 2],
      [1, 4, 1],
      [0, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 3, 2],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [0, 5, 3],
    ],
    foes: [
      [0, 5, 1],
      [0, 1, 1],
      [0, 2, 1],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2, 3],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [1, 0, 5],
    ],
    foes: [
      [0, 4, 1],
      [1, 3, 2],
      [1, 1, 1],
      [1, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [1, 2, 3],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 3, 4],
      [0, 3, 1],
    ],
    foes: [
      [0, 2, 1],
      [1, 1, 1],
      [1, 1, 2],
      [0, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 5, 4],
      [5, 3, 4],
    ],
    foes: [
      [0, 2, 2],
      [1, 1, 1],
      [1, 1, 2],
      [0, 1, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2, 3],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [5, 4, 3],
      [5, 0, 1],
    ],
    foes: [
      [0, 4, 2],
      [1, 1, 2],
      [0, 3, 1],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 2, 0],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [3, 5, 4],
      [5, 0, 3],
    ],
    foes: [
      [1, 5, 1],
      [1, 5, 1],
      [1, 4, 1],
      [1, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0, 1],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 5, 3],
      [0, 5, 3],
    ],
    foes: [
      [1, 1, 2],
      [0, 5, 2],
      [0, 4, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 0, 2],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 4, 5],
      [3, 0, 1],
    ],
    foes: [
      [0, 4, 2],
      [1, 5, 1],
      [0, 3, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 1, 3],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [4, 3, 5],
      [5, 3, 1],
    ],
    foes: [
      [0, 4, 2],
      [0, 4, 1],
      [0, 3, 1],
      [1, 2, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 2, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [0, 5, 4],
    ],
    foes: [
      [1, 3, 2],
      [0, 1, 2],
      [1, 1, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0, 2],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [0, 3, 5],
    ],
    foes: [
      [1, 1, 2],
      [0, 2, 1],
      [1, 1, 2],
      [0, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 1, 2],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 5, 3],
      [1, 3, 0],
    ],
    foes: [
      [0, 2, 2],
      [1, 3, 1],
      [0, 5, 1],
      [1, 3, 2],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [1, 0, 5],
    ],
    foes: [
      [0, 1, 1],
      [1, 5, 1],
      [0, 2, 2],
      [0, 5, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [0, 3, 1, 4],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [3, 4, 5],
      [4, 5, 3],
    ],
    foes: [
      [1, 3, 2],
      [0, 5, 1],
      [0, 5, 2],
      [0, 1, 1],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 1, 4, 0],
  },
  {
    hp: 2,
    top: [1, 0, 2],
    deck: [
      [5, 4, 3],
      [3, 4, 1],
    ],
    foes: [
      [0, 5, 2],
      [1, 1, 1],
      [1, 3, 1],
      [1, 1, 1],
      [1, 5, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 3, 4, 0],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [4, 3, 5],
      [3, 1, 0],
    ],
    foes: [
      [0, 2, 2],
      [1, 3, 2],
      [0, 4, 2],
      [0, 3, 2],
      [1, 4, 1],
    ],
    turn: true,
    patch: true,
    exact: [4, 3, 1, 2],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [5, 3, 4],
      [3, 4, 0],
    ],
    foes: [
      [0, 4, 1],
      [1, 4, 1],
      [0, 2, 1],
      [0, 4, 1],
      [0, 3, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 0, 4, 3],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [1, 5, 3],
    ],
    foes: [
      [1, 1, 2],
      [0, 3, 1],
      [0, 2, 2],
      [0, 4, 2],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 2, 1, 4],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [4, 3, 0],
    ],
    foes: [
      [1, 5, 2],
      [0, 3, 2],
      [1, 3, 2],
      [1, 3, 1],
      [1, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 4, 0, 2],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [3, 5, 4],
      [1, 5, 3],
    ],
    foes: [
      [1, 1, 1],
      [0, 4, 2],
      [1, 5, 1],
      [0, 4, 2],
      [0, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [4, 3, 2, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [0, 3, 1],
    ],
    foes: [
      [0, 4, 1],
      [1, 3, 1],
      [0, 4, 2],
      [0, 4, 1],
      [1, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 1, 3, 4],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [5, 3, 4],
    ],
    foes: [
      [1, 1, 1],
      [0, 4, 2],
      [0, 5, 2],
      [0, 5, 2],
      [0, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [3, 4, 2, 0],
  },
  {
    hp: 2,
    top: [0, 1, 2],
    deck: [
      [4, 3, 5],
      [3, 5, 0],
    ],
    foes: [
      [0, 5, 1],
      [0, 3, 2],
      [0, 3, 2],
      [0, 1, 1],
      [1, 1, 1],
    ],
    turn: true,
    patch: true,
    exact: [2, 4, 0, 1],
  },
  {
    hp: 2,
    top: [2, 0, 1],
    deck: [
      [4, 3, 5],
      [0, 3, 4],
    ],
    foes: [
      [0, 4, 2],
      [0, 1, 2],
      [0, 5, 2],
      [0, 4, 1],
      [1, 5, 2],
    ],
    turn: true,
    patch: true,
    exact: [1, 2, 3, 4],
  },
  {
    hp: 2,
    top: [0, 2, 1],
    deck: [
      [5, 4, 3],
      [4, 1, 5],
    ],
    foes: [
      [0, 5, 1],
      [1, 1, 1],
      [1, 3, 1],
      [1, 3, 2],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [3, 0, 2, 1],
  },
  {
    hp: 2,
    top: [1, 2, 0],
    deck: [
      [5, 4, 3],
      [0, 1, 4],
    ],
    foes: [
      [0, 2, 2],
      [1, 1, 1],
      [0, 2, 1],
      [1, 1, 2],
      [0, 2, 1],
    ],
    turn: true,
    patch: true,
    exact: [0, 3, 1, 4],
  },
  {
    hp: 2,
    top: [2, 1, 0],
    deck: [
      [4, 5, 3],
      [1, 3, 4],
    ],
    foes: [
      [0, 4, 2],
      [1, 1, 1],
      [1, 3, 1],
      [1, 5, 1],
      [0, 4, 2],
    ],
    turn: true,
    patch: true,
    exact: [4, 3, 2, 1],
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
  return { i: 0, hp: l.hp, charge: 0, holes: 0, cut: 3, card: 0, r: 0, bad: '' };
}
const done = (l, s) => s.i === l.foes.length;
const isWrong = (l, s) => !!s.bad;
const under = (l, s) => seq(3, j => l.deck[s.card][(j + 3 - s.r) % 3]);
const holes = s => s.holes ^ (s.cut === 3 ? 0 : 1 << s.cut);
const face = (l, s) => under(l, s).map((x, j) => (holes(s) & (1 << j) ? x : l.top[j]));
function battle(l, s) {
  const [far, need, attack] = l.foes[s.i];
  let hp = s.hp,
    dmg = 0,
    charge = s.charge,
    shield = 0;
  const log = face(l, s).map(x => {
    if (x === 0) shield += 2;
    else if (x === 2) charge = Math.min(charge + 2, 4);
    else if (x === 4) hp = Math.min(4, hp + 1);
    else if (!far || x !== 1) {
      dmg += [0, 2, 0, far ? 1 : 3, 0, far ? 3 : 1][x] + charge;
      charge = 0;
    }
    return { hp, dmg, charge, shield };
  });
  hp -= Math.max(0, attack - shield);
  const bad = dmg < need ? 'weak' : l.exact?.includes(s.i) && dmg > need ? 'excess' : hp < 1 ? 'hurt' : '';
  return { ...s, log, bad, nextHP: hp, nextCharge: charge };
}
function play(l, s, a) {
  if (done(l, s) || s.bad) return;
  if (inside(a, 'a', 3) && (l.patch || !(s.holes & (1 << number(a)))))
    return { ...s, cut: s.cut === number(a) ? 3 : number(a) };
  if (inside(a, 'b', 2) && s.spent !== number(a)) return { ...s, card: number(a) };
  if (a === 'r0' && l.turn) return { ...s, r: (s.r + 1) % 3 };
  if (a === 'go') {
    const res = battle(l, s);
    if (res.bad) return { ...s, bad: res.bad };
    const spent = l.exact && holes(s) ? s.card : -1;
    return {
      ...s,
      hp: res.nextHP,
      charge: res.nextCharge,
      i: s.i + 1,
      holes: holes(s),
      cut: 3,
      r: 0,
      card: spent === 0 ? 1 : 0,
      ...(l.exact ? { spent } : {}),
    };
  }
}
// Drag an actual printed symbol into a window. The whole backing sheet
// follows it, so a good fit in one window can spoil another one.
function fitPaper(l, s, card, symbol, slot) {
  if (done(l, s) || s.bad || s.spent === card || ![0, 1].includes(card) ||
      ![0, 1, 2].includes(symbol) || ![0, 1, 2].includes(slot)) return null;
  const printed = (symbol + 3 - (card === s.card ? s.r : 0)) % 3;
  const turns = (slot - printed - s.r + 6) % 3;
  if (turns && !l.turn) return null;
  const actions = card === s.card ? [] : ['b' + card];
  actions.push(...Array(turns).fill('r0'));
  if (!(holes(s) & (1 << slot))) actions.push('a' + slot);
  const draft = actions.reduce((v, a) => v && play(l, v, a), s);
  return draft && (holes(draft) & (1 << slot)) ? { actions, draft } : null;
}
function solve(l, s, memo = new Map()) {
  if (done(l, s)) return [];
  if (s.bad) return null;
  const k = JSON.stringify(s);
  if (memo.has(k)) return memo.get(k);
  for (let cut of [s.cut, 3, 0, 1, 2])
    for (let b of [s.card, 1 - s.card])
      for (let r = 0; r < (l.turn ? 3 : 1); r++) {
        const a = [];
        if (s.cut !== cut) a.push('a' + (cut === 3 ? s.cut : cut));
        if (s.card !== b) a.push('b' + b);
        a.push(...Array(r).fill('r0'), 'go');
        const end = a.reduce((v, x) => v && play(l, v, x), s);
        if (!end || end.bad) continue;
        const rest = solve(l, end, memo);
        if (rest) return a.concat(rest);
      }
  memo.set(k, null);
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

function scissors(x, y, z = 1, r = 0) {
  return group(
    x,
    y,
    path('M4 11L-19 -21Q-25 -14 -4 14Z', wash('snow')) +
      path('M-4 12L19 -21Q24 -13 2 15Z', wash('snow')) +
      dot(-9, 16, 8, N, A, 4) +
      dot(9, 16, 8, N, A, 4) +
      dot(0, 3, 3, Y, K),
    z,
    r,
  );
}
function moveCard(x, y, k, hole = false, z = 1, r = 0) {
  const v =
    rect(-39, -42, 78, 91, wash('bread'), 8) +
    rect(-39, -46, 78, 91, wash('pearl'), 8) +
    rect(-33, -40, 66, 78, N, 6, Line, 1.2) +
    (hole
      ? rect(-29, -30, 58, 60, wash('mint'), 5, K, 2.3, 'stroke-dasharray="5 4"') +
        line('M-25 25V-25H24', '#637854', 2.2)
      : '') +
    gearIcon(k, 0, 0, 1.23, k === 1 ? 32 : 0) +
    spark(-26, -32, 0.35) +
    spark(26, 32, 0.35);
  return group(x, y, v, z, r);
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

const now = (l, s) => (s.i === l.foes.length ? record.states[record.cursor - 1] : s);
function render(l, s, j = -1) {
  const v = now(l, s),
    res = battle(l, v),
    x = i => 210 + 73 * (i - (l.foes.length - 1) / 2),
    y = 197 + extension * 0.6;
  const active = j >= 0 ? res.log[j] : null;
  let out = loop(l.foes.length, i => {
    const [far, need, hit] = l.foes[i];
    return group(
      x(i),
      56 + extension * 0.1,
      rect(
        -33,
        -47,
        66,
        94,
        i === v.i ? '#faedc0' : wash('card'),
        12,
        i === v.i ? M : Line,
        i === v.i ? 2.7 : 1.3,
      ) +
        portrait(5, 0, -19, 0.66, 0, i < s.i ? -1 : 0) +
        gearIcon(far ? 5 : 1, -10, 8, 0.54, far ? 0 : 25) +
        label(9, 9, need, 18) +
        gearIcon(7, -10, 30, 0.53) +
        label(9, 31, hit, 18, A) +
        (l.exact?.includes(i) ? dot(-21, -32, 11, A) + label(-21, -33, '=', 19, I) : '') +
        (i < s.i ? sign(18, -32, true, 0.95) : ''),
    );
  });
  const predicted = Math.max(0, res.nextHP),
    damage = Math.max(0, l.foes[v.i][2] - res.log[2].shield);
  const compact = extension <= 76 && !done(l, s);
  const excess = res.bad === 'excess';
  if (compact)
    out += group(
      210,
      122 + extension * 0.32,
      gearIcon(6, -188, 0, 0.67) +
        label(-136, 0, s.hp + ' → ' + predicted, 20, predicted ? M : A) +
        gearIcon(7, -72, -1, 0.61, -10) +
        label(-39, 0, damage ? '−' + damage : '0', 20, damage ? A : M) +
        gearIcon(2, 10, 0, 0.61) +
        label(47, 0, '+' + (active?.charge ?? s.charge), 19) +
        gearIcon(1, 107, 0, 0.65, 28) +
        label(157, 0, (active?.dmg ?? res.log[2].dmg) + ' / ' + l.foes[v.i][1], 20, excess ? A : K),
    );
  else
    out += group(
      210,
      122 + extension * 0.32,
      gearIcon(6, -147, 0, 0.62) +
        label(-116, 0, active ? active.hp : s.hp, 19) +
        gearIcon(2, -42, 0, 0.58) +
        label(-13, 0, '+' + (active?.charge ?? s.charge), 19) +
        gearIcon(1, 80, 0, 0.65, 28) +
        label(126, 0, (active?.dmg ?? res.log[2].dmg) + ' / ' + l.foes[v.i][1], 18, excess ? A : K),
    );
  out += loop(3, i => {
    const cut = !!(holes(v) & (1 << i)),
      pic = moveCard(0, 0, face(l, v)[i], cut, 1.08);
    return tap(
      'a' + i,
      210 + 105 * (i - 1),
      y,
      101,
      111,
      t('snip') + (i + 1),
      pic + (v.cut === i ? scissors(37, 34, 0.84, -25) : '') + (j === i ? shine(0, -6, 1.4) : ''),
    );
  });
  out +=
    edges(y + 63, y + 58) +
    loop(2, b =>
      slot(
        'b' + b,
        112 + 196 * b,
        311 + extension,
        189,
        87,
        loop(3, i =>
          moveCard((i - 1) * 52, 0, under(l, { ...v, card: b, r: b === v.card ? v.r : 0 })[i], false, 0.61),
        ) +
          (s.spent === b
            ? rect(-90, -41, 180, 80, '#f4dfc5c5', 13, A, 2, 'stroke-dasharray="5 4"') +
              label(0, 0, t('rest'), 21, K)
            : ''),
        v.card === b,
        t('paper') + (b + 1),
      ),
    );
  if (extension > 76 && !done(l, s)) {
    const tally = active ?? res.log[2],
      hp = Math.max(0, res.nextHP);
    out += group(
      210,
      128 + extension * 0.55,
      arrow(-116, -7, 90, M, 0.52) +
        arrow(-12, -7, 90, M, 0.52) +
        gearIcon(6, -145, 11, 0.51) +
        label(-116, 12, hp, 17, hp ? M : A) +
        gearIcon(2, -42, 11, 0.53) +
        label(-12, 12, '+' + tally.charge, 17, M) +
        gearIcon(0, 81, 11, 0.55) +
        label(127, 12, tally.shield + ' / ' + l.foes[v.i][2], 17, M),
    );
  }
  if (!done(l, s))
    out += tap('f0', 210, 122 + extension * 0.32, 410, compact ? 39 : 38 + extension * 0.16, t('forecast'));
  return out;
}
function widget(a) {
  if (a === 'b' + state.spent) {
    el('message').textContent = t('fatigue');
    return true;
  }
  if (a === 'f0' && !complete()) {
    openPanel('inspect');
    return true;
  }
}
function commands(l, s) {
  return s.bad ? retry() : (l.turn ? control('r0', '↻ ' + t('rotate')) : '') + action('go', 'fight');
}
function statusLine(l, s) {
  return (
    report(
      s,
      s.bad ||
        (l.exact
          ? l.exact.includes(s.i)
            ? battle(l, s).bad === 'excess'
              ? 'excess'
              : 'needExact'
            : 'fatigue'
          : s.cut === 3
            ? l.patch
              ? 'patch'
              : 'snip'
            : 'fit'),
    ) +
    '\n' +
    (l.exact && s.i === 0 ? t('extraRules') : t('stats'))
  );
}
const numberKey = i => (i < 3 ? 'a' + i : i < 5 ? 'b' + (i - 3) : 'r0');
function rules(l) {
  return [
    [scissors(0, 0, 1.4), t('cutRule')],
    [arrow(0, 0, -90, M, 1.4), t('fit')],
    [gearIcon(1, -18, 0, 0.9, 28) + gearIcon(5, 18, 0, 0.86), t('stats')],
    [gearIcon(2, 0, 0, 1.4), t('power')],
    [gearIcon(0, -18, 0, 0.84) + gearIcon(4, 19, 0, 0.84), t('block')],
  ];
}
const outcome = (l, s) => s.hp + ' / 4';
function forecast(l, s) {
  const res = battle(l, s),
    hits = l.foes[s.i][2],
    shield = res.log[2].shield,
    damage = Math.max(0, hits - shield);
  return (
    '<strong>' +
    t('forecast') +
    '</strong><p>' +
    mini(
      300,
      68,
      gearIcon(7, 29, 33, 0.96, -12) +
        label(59, 33, hits, 21) +
        label(86, 33, '−', 22) +
        gearIcon(0, 120, 33, 0.83) +
        label(154, 33, shield, 21) +
        arrow(184, 33) +
        label(220, 33, damage ? '−' + damage : '0', 23, damage ? A : M) +
        gearIcon(6, 256, 33, 0.87),
    ) +
    '</p><p>' +
    mini(
      300,
      70,
      gearIcon(6, 21, 34, 0.84) +
        label(55, 34, s.hp, 22) +
        arrow(88, 34) +
        gearIcon(4, 125, 34, 0.87) +
        label(156, 34, res.log[2].hp, 22) +
        arrow(188, 34) +
        gearIcon(6, 230, 34, 0.9) +
        label(264, 34, Math.max(0, res.nextHP), 25, res.nextHP > 0 ? M : A),
    ) +
    '</p>'
  );
}
const explain = (l, s) =>
  (done(l, s) ? '' : forecast(l, s)) +
  record.states
    .slice(0, record.cursor)
    .map((v, i) =>
      record.actions[i] === 'go'
        ? mini(
            160,
            68,
            face(l, v)
              .map((k, j) => moveCard(30 + j * 50, 34, k, holes(v) & (1 << j), 0.56))
              .join(''),
          )
        : '',
    )
    .join('');
function scene(l, p, s, a) {
  if (a !== 'go') return false;
  const frames = seq(3, i => render(l, p, i));
  return stage(l, p, s, a, 960, t('fight'), f => frames[Math.floor(f * 3)]);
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
let held = null, slipped = false;
function paperPoint(e) {
  const matrix = board.getScreenCTM();
  return matrix && new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
}
board.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  slipped = false;
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (motion || complete() || state.bad || !a || a[0] !== 'b' || dialog.open) return;
  const card = number(a), p = paperPoint(e);
  if (!p || card === state.spent) return;
  const symbol = Math.max(0, Math.min(2, 1 + Math.round((p.x - 112 - card * 196) / 52)));
  held = { p, card, symbol, start: state, id: e.pointerId };
});
function alignSheet(e) {
  if (!held || held.id !== e.pointerId || held.start !== state || motion) return;
  const p = paperPoint(e);
  if (!p || (!slipped && Math.hypot(p.x - held.p.x, p.y - held.p.y) < 11)) return;
  slipped = true;
  if (e.type === 'pointermove' && !board.hasPointerCapture(e.pointerId)) board.setPointerCapture(e.pointerId);
  const y = 197 + extension * 0.6, slot = Math.round((p.x - 105) / 105);
  const plan = Math.abs(p.y - y) < 60 && fitPaper(l, state, held.card, held.symbol, slot);
  const value = under(l, { ...state, card: held.card, r: held.card === state.card ? state.r : 0 })[held.symbol];
  let preview = moveCard(p.x, p.y - 31, value, false, 0.7);
  if (plan) {
    const res = battle(l, plan.draft);
    preview = loop(3, j => {
      const x = 105 + j * 105;
      return rect(x - 48, y - 52, 96, 104, I, 12, slot === j ? M : Line, slot === j ? 3 : 1.5) +
        moveCard(x, y, face(l, plan.draft)[j], !!(holes(plan.draft) & (1 << j)), 1.02);
    });
    el('message').textContent = '♥ ' + Math.max(0, res.nextHP) + '   ⚡ +' + res.nextCharge +
      '   ⚔ ' + res.log[2].dmg + ' / ' + l.foes[state.i][1] + (res.bad ? ' · ' + t(res.bad) : ' ✓');
  } else el('message').textContent = t('fit');
  board.querySelector('[data-fit]')?.remove();
  board.insertAdjacentHTML('beforeend', group(0, 0, preview, 1, 0,
    'data-fit="" pointer-events="none" aria-hidden="true"'));
  return plan;
}
board.addEventListener('pointermove', alignSheet);
function releasePaper(e) {
  if (!held || held.id !== e.pointerId) return;
  const plan = e.type === 'pointerup' && !dialog.open && alignSheet(e);
  held = null;
  if (!slipped) return;
  if (plan && plan.actions.length) for (const a of plan.actions) showMove(a);
  else if (!motion) draw();
}
board.addEventListener('pointerup', releasePaper);
board.addEventListener('pointercancel', releasePaper);
board.addEventListener('click', e => {
  if (slipped && e.detail) { slipped = false; return; }
  act(e.target.closest('[data-a]')?.dataset.a);
});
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
