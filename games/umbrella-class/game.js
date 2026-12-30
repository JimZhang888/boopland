'use strict';
const scope = 'umbrella-class';
const levels = [
  { first: 0, extra: 1, color: 1, cards: [24, 4, 1, 8, 15, 19], rules: [0, 1, 4, 6], limit: 2 },
  { first: 8, extra: 1, color: 0, cards: [34, 37, 40, 11, 12, 47], rules: [1, 2, 0, 7], limit: 2 },
  { first: 4, extra: 2, color: 0, cards: [21, 36, 9, 11, 22, 44], rules: [4, 3, 2, 6], limit: 2 },
  { first: 0, extra: 3, color: 1, cards: [10, 40, 44, 38, 17, 35], rules: [7, 1, 4, 3], limit: 2 },
  { first: 28, extra: 3, color: 0, cards: [1, 11, 25, 15, 31, 12], rules: [0, 4, 3, 8], limit: 2 },
  { first: 0, extra: 3, color: 2, cards: [36, 29, 11, 45, 32, 20], rules: [8, 2, 3, 0], limit: 2 },
  { first: 0, extra: 3, color: 2, cards: [28, 13, 3, 22, 42, 10], rules: [4, 2, 7, 3], limit: 2 },
  { first: 0, extra: 2, color: 2, cards: [1, 42, 8, 46, 19, 4], rules: [8, 7, 1, 3], limit: 2 },
  { first: 0, extra: 3, color: 2, cards: [4, 23, 46, 3, 22, 8], rules: [6, 3, 4, 2], limit: 2 },
  { first: 32, extra: 2, color: 0, cards: [9, 21, 36, 2, 25, 10], rules: [7, 3, 0, 2], limit: 2 },
  { first: 28, extra: 2, color: 0, cards: [13, 25, 5, 44, 14, 43], rules: [1, 0, 7, 2], limit: 2 },
  { first: 0, extra: 1, color: 1, cards: [7, 33, 42, 45, 16, 37], rules: [3, 4, 8, 7], limit: 2 },
  { first: 24, extra: 1, color: 1, cards: [28, 29, 22, 42, 11, 20], rules: [0, 6, 7, 4], limit: 2 },
  { first: 28, extra: 3, color: 0, cards: [32, 26, 30, 40, 45, 9], rules: [4, 7, 0, 2], limit: 2 },
  { first: 24, extra: 3, color: 2, cards: [25, 46, 3, 14, 45, 23], rules: [1, 3, 7, 6], limit: 2 },
  { first: 0, extra: 1, color: 2, cards: [23, 15, 32, 36, 20, 33], rules: [8, 3, 1, 0, 5], limit: 2 },
  { first: 32, extra: 3, color: 0, cards: [39, 9, 14, 11, 16, 46], rules: [0, 2, 3, 7, 1], limit: 2 },
  { first: 2, extra: 1, color: 1, cards: [17, 5, 25, 24, 23, 42], rules: [6, 8, 5, 4, 2], limit: 2 },
  { first: 9, extra: 3, color: 1, cards: [35, 26, 39, 38, 11, 21], rules: [1, 5, 0, 3, 2], limit: 2 },
  { first: 6, extra: 0, color: 2, cards: [31, 18, 26, 13, 11, 8], rules: [6, 7, 2, 0, 3], limit: 2 },
  { first: 3, extra: 1, color: 2, cards: [24, 44, 19, 31, 0, 46], rules: [3, 1, 7, 2, 8], limit: 2 },
  { first: 0, extra: 1, color: 1, cards: [20, 21, 19, 1, 26, 47], rules: [5, 2, 1, 0, 7], limit: 2 },
  { first: 1, extra: 3, color: 2, cards: [19, 17, 18, 10, 34, 24], rules: [4, 7, 0, 8, 5], limit: 2 },
  { first: 29, extra: 3, color: 0, cards: [7, 26, 21, 38, 13, 35], rules: [8, 1, 3, 5, 4], limit: 2 },
  { first: 28, extra: 3, color: 0, cards: [43, 15, 0, 30, 44, 7], rules: [8, 6, 0, 1, 4], limit: 2 },
  { first: 34, extra: 0, color: 0, cards: [30, 16, 39, 18, 15, 11], rules: [5, 8, 2, 1, 3], limit: 2 },
  { first: 11, extra: 2, color: 0, cards: [15, 45, 44, 14, 3, 37], rules: [3, 0, 2, 5, 1], limit: 2 },
  { first: 31, extra: 2, color: 0, cards: [17, 25, 4, 11, 26, 46], rules: [4, 3, 0, 6, 7], limit: 2 },
  { first: 3, extra: 2, color: 2, cards: [16, 9, 34, 41, 45, 31], rules: [4, 1, 0, 2, 6], limit: 2 },
  { first: 28, extra: 2, color: 2, cards: [1, 6, 4, 10, 19, 7], rules: [3, 2, 0, 1, 6], limit: 2 },
  {
    first: 6,
    extra: 1,
    color: 0,
    cards: [13, 30, 42, 40, 34, 41, 1, 25],
    rules: [5, 0, 8, 2, 4, 1],
    limit: 3,
  },
  {
    first: 0,
    extra: 3,
    color: 2,
    cards: [4, 15, 21, 35, 31, 37, 12, 41],
    rules: [4, 0, 7, 5, 6, 8],
    limit: 3,
  },
  {
    first: 6,
    extra: 0,
    color: 2,
    cards: [11, 46, 39, 4, 9, 7, 22, 31],
    rules: [5, 8, 2, 6, 3, 4],
    limit: 3,
  },
  {
    first: 35,
    extra: 0,
    color: 0,
    cards: [34, 33, 41, 6, 1, 31, 44, 23],
    rules: [6, 5, 2, 1, 0, 7],
    limit: 3,
  },
  {
    first: 5,
    extra: 2,
    color: 2,
    cards: [29, 21, 20, 15, 23, 18, 32, 3],
    rules: [5, 6, 7, 4, 2, 1],
    limit: 3,
  },
  {
    first: 33,
    extra: 2,
    color: 1,
    cards: [21, 23, 44, 39, 15, 29, 25, 2],
    rules: [5, 8, 6, 4, 1, 3],
    limit: 3,
  },
  {
    first: 3,
    extra: 2,
    color: 2,
    cards: [38, 43, 11, 0, 44, 28, 4, 39],
    rules: [7, 1, 5, 2, 8, 6],
    limit: 3,
  },
  {
    first: 29,
    extra: 2,
    color: 2,
    cards: [19, 35, 27, 41, 0, 42, 12, 13],
    rules: [3, 2, 1, 6, 8, 4],
    limit: 3,
  },
  {
    first: 11,
    extra: 1,
    color: 1,
    cards: [31, 5, 13, 10, 34, 38, 36, 4],
    rules: [7, 6, 3, 8, 2, 4],
    limit: 3,
  },
  {
    first: 25,
    extra: 0,
    color: 2,
    cards: [23, 16, 27, 44, 0, 20, 33, 43],
    rules: [3, 1, 4, 7, 0, 2],
    limit: 3,
  },
  {
    first: 8,
    extra: 2,
    color: 0,
    cards: [29, 32, 16, 6, 21, 3, 22, 43],
    rules: [8, 0, 1, 7, 5, 4],
    limit: 3,
  },
  {
    first: 24,
    extra: 1,
    color: 1,
    cards: [34, 11, 31, 29, 32, 7, 47, 35],
    rules: [3, 7, 2, 0, 6, 8],
    limit: 3,
  },
  {
    first: 4,
    extra: 1,
    color: 2,
    cards: [27, 40, 37, 17, 44, 6, 47, 11],
    rules: [0, 5, 7, 6, 8, 3],
    limit: 3,
  },
  {
    first: 34,
    extra: 1,
    color: 1,
    cards: [10, 5, 12, 13, 45, 16, 4, 30],
    rules: [3, 1, 2, 6, 8, 7],
    limit: 3,
  },
  {
    first: 33,
    extra: 0,
    color: 0,
    cards: [14, 37, 11, 20, 2, 47, 31, 8],
    rules: [6, 3, 2, 5, 0, 8],
    limit: 3,
  },
  {
    first: 35,
    extra: 1,
    color: 0,
    cards: [31, 41, 22, 27, 47, 12, 6, 38],
    rules: [0, 2, 1, 8, 7, 6, 5],
    limit: 4,
  },
  {
    first: 7,
    extra: 2,
    color: 2,
    cards: [45, 17, 25, 43, 14, 28, 35, 2],
    rules: [4, 7, 2, 6, 8, 5, 0],
    limit: 4,
  },
  {
    first: 1,
    extra: 2,
    color: 2,
    cards: [13, 43, 11, 47, 8, 9, 24, 30],
    rules: [8, 0, 2, 6, 1, 5, 4],
    limit: 4,
  },
  {
    first: 34,
    extra: 1,
    color: 1,
    cards: [20, 27, 2, 25, 15, 23, 47, 43],
    rules: [1, 3, 7, 8, 6, 0, 4],
    limit: 4,
  },
  {
    first: 28,
    extra: 3,
    color: 0,
    cards: [23, 46, 10, 9, 21, 44, 1, 11],
    rules: [5, 1, 2, 7, 6, 4, 3],
    limit: 4,
  },
  {
    first: 28,
    extra: 3,
    color: 2,
    cards: [19, 41, 40, 6, 9, 14, 37, 36],
    rules: [8, 5, 7, 3, 2, 6, 1],
    limit: 4,
  },
  {
    first: 29,
    extra: 2,
    color: 0,
    cards: [32, 35, 28, 9, 17, 46, 41, 15],
    rules: [3, 0, 4, 8, 7, 6, 5],
    limit: 4,
  },
  {
    first: 24,
    extra: 1,
    color: 2,
    cards: [4, 35, 25, 11, 36, 2, 1, 38],
    rules: [0, 6, 4, 5, 7, 1, 3],
    limit: 4,
  },
  {
    first: 1,
    extra: 3,
    color: 1,
    cards: [0, 22, 6, 44, 41, 15, 17, 9],
    rules: [4, 8, 6, 0, 7, 3, 1],
    limit: 4,
  },
  {
    first: 27,
    extra: 1,
    color: 1,
    cards: [8, 30, 24, 33, 22, 3, 39, 0],
    rules: [2, 6, 7, 5, 3, 0, 1],
    limit: 4,
  },
  {
    first: 0,
    extra: 3,
    color: 2,
    cards: [16, 41, 8, 12, 21, 15, 28, 36],
    rules: [3, 8, 7, 4, 2, 6, 5],
    limit: 4,
  },
  {
    first: 8,
    extra: 2,
    color: 1,
    cards: [3, 27, 28, 14, 1, 11, 18, 20],
    rules: [8, 5, 7, 3, 4, 1, 0],
    limit: 4,
  },
  {
    first: 27,
    extra: 2,
    color: 2,
    cards: [39, 45, 18, 41, 35, 1, 15, 29],
    rules: [0, 7, 6, 2, 5, 4, 3],
    limit: 4,
  },
  {
    first: 27,
    extra: 0,
    color: 2,
    cards: [22, 30, 46, 31, 21, 41, 18, 12],
    rules: [8, 7, 6, 2, 1, 4, 3],
    limit: 4,
  },
  {
    first: 7,
    extra: 2,
    color: 0,
    cards: [11, 9, 0, 30, 4, 2, 28, 19],
    rules: [4, 7, 5, 1, 2, 8, 0],
    limit: 4,
  },
];
const reserve = [
  { first: 24, extra: 1, color: 1, cards: [20, 35, 40, 6, 22, 16], rules: [0, 7, 8, 1], limit: 2 },
  { first: 28, extra: 3, color: 2, cards: [12, 40, 35, 23, 3, 7], rules: [8, 1, 2, 5], limit: 2 },
  { first: 32, extra: 1, color: 1, cards: [13, 38, 8, 0, 23, 7], rules: [8, 2, 3, 1], limit: 2 },
  { first: 4, extra: 1, color: 2, cards: [16, 24, 21, 26, 5, 9], rules: [4, 3, 8, 2], limit: 2 },
  { first: 8, extra: 2, color: 1, cards: [46, 10, 23, 32, 40, 5], rules: [6, 5, 8, 0], limit: 2 },
  { first: 1, extra: 0, color: 1, cards: [33, 7, 16, 17, 40, 47], rules: [2, 0, 6, 7, 5], limit: 2 },
  { first: 33, extra: 3, color: 0, cards: [15, 46, 17, 10, 25, 42], rules: [2, 6, 4, 5, 3], limit: 2 },
  { first: 29, extra: 3, color: 2, cards: [36, 23, 10, 1, 2, 34], rules: [7, 2, 3, 0, 1], limit: 2 },
  { first: 1, extra: 0, color: 1, cards: [4, 26, 8, 44, 29, 31], rules: [7, 4, 2, 3, 8], limit: 2 },
  { first: 6, extra: 3, color: 0, cards: [42, 8, 28, 15, 14, 12], rules: [6, 2, 1, 3, 7], limit: 2 },
  { first: 4, extra: 3, color: 0, cards: [37, 25, 14, 15, 43, 40], rules: [0, 8, 6, 5, 2], limit: 2 },
  { first: 33, extra: 2, color: 0, cards: [24, 0, 26, 5, 29, 43], rules: [7, 1, 3, 2, 6], limit: 2 },
  { first: 28, extra: 1, color: 2, cards: [11, 0, 38, 25, 14, 37], rules: [4, 1, 6, 3, 2], limit: 2 },
  { first: 5, extra: 2, color: 2, cards: [23, 26, 45, 9, 22, 34], rules: [7, 3, 4, 5, 6], limit: 2 },
  { first: 31, extra: 2, color: 0, cards: [23, 24, 6, 40, 34, 2], rules: [7, 4, 6, 0, 2], limit: 2 },
  { first: 34, extra: 3, color: 0, cards: [11, 37, 1, 41, 42, 3], rules: [8, 1, 7, 3, 6], limit: 2 },
  { first: 25, extra: 3, color: 1, cards: [3, 41, 30, 42, 39, 5], rules: [7, 8, 3, 1, 0], limit: 2 },
  { first: 5, extra: 2, color: 0, cards: [21, 14, 35, 23, 42, 19], rules: [4, 2, 0, 1, 3], limit: 2 },
  { first: 28, extra: 3, color: 0, cards: [38, 7, 32, 29, 3, 23], rules: [7, 0, 6, 4, 3], limit: 2 },
  { first: 29, extra: 2, color: 0, cards: [19, 3, 14, 34, 21, 11], rules: [0, 3, 2, 8, 5], limit: 2 },
  {
    first: 6,
    extra: 3,
    color: 2,
    cards: [20, 35, 3, 42, 27, 31, 2, 28],
    rules: [3, 1, 7, 5, 8, 4],
    limit: 3,
  },
  {
    first: 33,
    extra: 0,
    color: 0,
    cards: [47, 5, 38, 23, 22, 28, 2, 45],
    rules: [3, 0, 1, 6, 4, 8],
    limit: 3,
  },
  {
    first: 0,
    extra: 3,
    color: 1,
    cards: [42, 37, 12, 13, 15, 23, 43, 18],
    rules: [1, 0, 2, 7, 6, 3],
    limit: 3,
  },
  {
    first: 0,
    extra: 3,
    color: 1,
    cards: [14, 30, 29, 15, 24, 40, 33, 18],
    rules: [3, 4, 1, 7, 0, 6],
    limit: 3,
  },
  {
    first: 28,
    extra: 1,
    color: 0,
    cards: [40, 34, 41, 26, 2, 46, 43, 18],
    rules: [6, 0, 1, 2, 5, 8],
    limit: 3,
  },
  {
    first: 34,
    extra: 1,
    color: 1,
    cards: [40, 13, 6, 19, 26, 1, 46, 17],
    rules: [2, 5, 6, 0, 1, 4],
    limit: 3,
  },
  {
    first: 31,
    extra: 1,
    color: 0,
    cards: [32, 24, 15, 28, 46, 17, 5, 33],
    rules: [7, 1, 8, 0, 5, 4],
    limit: 3,
  },
  {
    first: 5,
    extra: 2,
    color: 0,
    cards: [44, 46, 4, 43, 19, 0, 27, 13],
    rules: [6, 4, 8, 3, 2, 0],
    limit: 3,
  },
  {
    first: 5,
    extra: 2,
    color: 2,
    cards: [43, 27, 37, 20, 35, 30, 31, 41],
    rules: [4, 1, 2, 6, 8, 7],
    limit: 3,
  },
  {
    first: 34,
    extra: 1,
    color: 0,
    cards: [37, 23, 7, 44, 46, 29, 16, 6],
    rules: [2, 0, 1, 6, 8, 5],
    limit: 3,
  },
  {
    first: 33,
    extra: 3,
    color: 1,
    cards: [17, 35, 23, 0, 42, 6, 8, 25],
    rules: [6, 7, 3, 8, 1, 5],
    limit: 3,
  },
  {
    first: 11,
    extra: 2,
    color: 0,
    cards: [24, 34, 47, 12, 4, 14, 7, 9],
    rules: [0, 4, 8, 6, 1, 5],
    limit: 3,
  },
  {
    first: 9,
    extra: 2,
    color: 0,
    cards: [39, 41, 23, 20, 37, 4, 36, 14],
    rules: [5, 8, 2, 3, 6, 7],
    limit: 3,
  },
  {
    first: 7,
    extra: 1,
    color: 2,
    cards: [14, 9, 43, 6, 17, 11, 32, 23],
    rules: [6, 7, 3, 8, 4, 5],
    limit: 3,
  },
  {
    first: 0,
    extra: 3,
    color: 1,
    cards: [28, 39, 10, 38, 15, 21, 19, 11],
    rules: [2, 3, 8, 0, 4, 7],
    limit: 3,
  },
  {
    first: 10,
    extra: 1,
    color: 1,
    cards: [2, 0, 35, 4, 27, 22, 39, 37],
    rules: [5, 4, 1, 3, 0, 7, 6],
    limit: 4,
  },
  {
    first: 9,
    extra: 0,
    color: 0,
    cards: [7, 19, 3, 5, 36, 6, 34, 21],
    rules: [5, 1, 2, 8, 6, 3, 4],
    limit: 4,
  },
  {
    first: 34,
    extra: 3,
    color: 0,
    cards: [19, 7, 36, 22, 8, 20, 47, 6],
    rules: [6, 5, 0, 1, 8, 7, 4],
    limit: 4,
  },
  {
    first: 31,
    extra: 2,
    color: 0,
    cards: [29, 16, 17, 43, 3, 36, 42, 20],
    rules: [3, 6, 5, 8, 0, 2, 4],
    limit: 4,
  },
  {
    first: 11,
    extra: 2,
    color: 0,
    cards: [23, 6, 7, 47, 3, 32, 1, 43],
    rules: [5, 7, 2, 8, 0, 6, 1],
    limit: 4,
  },
  {
    first: 30,
    extra: 0,
    color: 2,
    cards: [2, 7, 16, 41, 42, 13, 44, 19],
    rules: [1, 4, 6, 7, 3, 8, 5],
    limit: 4,
  },
  {
    first: 10,
    extra: 1,
    color: 0,
    cards: [11, 4, 41, 39, 2, 34, 36, 22],
    rules: [1, 7, 8, 0, 5, 4, 6],
    limit: 4,
  },
  {
    first: 3,
    extra: 2,
    color: 1,
    cards: [19, 14, 1, 20, 44, 45, 36, 5],
    rules: [6, 8, 0, 4, 5, 2, 7],
    limit: 4,
  },
  {
    first: 32,
    extra: 1,
    color: 0,
    cards: [31, 43, 35, 38, 46, 12, 45, 23],
    rules: [4, 7, 6, 0, 2, 8, 5],
    limit: 4,
  },
  {
    first: 25,
    extra: 3,
    color: 1,
    cards: [36, 2, 30, 9, 8, 37, 27, 24],
    rules: [4, 6, 8, 3, 0, 7, 1],
    limit: 4,
  },
  {
    first: 0,
    extra: 2,
    color: 1,
    cards: [23, 7, 4, 10, 5, 36, 6, 47],
    rules: [6, 8, 4, 5, 7, 3, 2],
    limit: 4,
  },
  {
    first: 32,
    extra: 3,
    color: 0,
    cards: [21, 44, 19, 27, 8, 35, 0, 7],
    rules: [7, 8, 3, 6, 5, 1, 4],
    limit: 4,
  },
  {
    first: 33,
    extra: 2,
    color: 0,
    cards: [27, 5, 46, 32, 1, 21, 15, 23],
    rules: [5, 4, 3, 8, 7, 6, 2],
    limit: 4,
  },
  {
    first: 33,
    extra: 3,
    color: 0,
    cards: [31, 16, 28, 45, 42, 44, 41, 36],
    rules: [7, 1, 8, 4, 6, 0, 5],
    limit: 4,
  },
  {
    first: 2,
    extra: 1,
    color: 1,
    cards: [38, 37, 0, 43, 30, 39, 44, 20],
    rules: [4, 6, 0, 7, 1, 2, 5],
    limit: 4,
  },
  { first: 24, extra: 2, color: 2, cards: [11, 44, 32, 47, 30, 27], rules: [0, 7, 2, 4], limit: 2 },
  { first: 28, extra: 1, color: 2, cards: [17, 11, 27, 9, 24, 20], rules: [8, 1, 6, 2], limit: 2 },
  { first: 8, extra: 3, color: 1, cards: [14, 9, 18, 23, 36, 30], rules: [0, 8, 5, 2], limit: 2 },
  { first: 0, extra: 2, color: 1, cards: [14, 5, 44, 15, 29, 38], rules: [8, 0, 1, 3], limit: 2 },
  { first: 28, extra: 1, color: 0, cards: [4, 13, 40, 29, 17, 8], rules: [5, 0, 6, 1], limit: 2 },
  { first: 35, extra: 0, color: 1, cards: [16, 19, 27, 28, 7, 45], rules: [7, 2, 0, 5, 6], limit: 2 },
  { first: 29, extra: 0, color: 0, cards: [43, 14, 21, 8, 32, 9], rules: [8, 4, 0, 5, 6], limit: 2 },
  { first: 2, extra: 1, color: 1, cards: [47, 28, 4, 9, 27, 37], rules: [3, 0, 2, 6, 8], limit: 2 },
  { first: 7, extra: 2, color: 0, cards: [4, 22, 32, 42, 19, 14], rules: [5, 3, 1, 6, 2], limit: 2 },
  { first: 11, extra: 0, color: 0, cards: [18, 28, 39, 1, 34, 7], rules: [2, 8, 5, 1, 3], limit: 2 },
  { first: 35, extra: 1, color: 0, cards: [18, 25, 14, 17, 34, 15], rules: [4, 3, 6, 8, 2], limit: 2 },
  { first: 24, extra: 3, color: 1, cards: [36, 19, 1, 37, 4, 41], rules: [3, 8, 7, 1, 2], limit: 2 },
  { first: 32, extra: 2, color: 1, cards: [3, 6, 8, 14, 30, 40], rules: [1, 7, 8, 5, 6], limit: 2 },
  { first: 9, extra: 2, color: 1, cards: [7, 28, 45, 8, 36, 43], rules: [8, 0, 3, 7, 1], limit: 2 },
  { first: 2, extra: 3, color: 1, cards: [18, 6, 23, 11, 28, 3], rules: [2, 5, 4, 3, 0], limit: 2 },
  { first: 26, extra: 1, color: 1, cards: [3, 24, 44, 47, 6, 30], rules: [2, 3, 4, 1, 8], limit: 2 },
  { first: 24, extra: 3, color: 1, cards: [43, 40, 14, 21, 17, 45], rules: [7, 4, 3, 2, 6], limit: 2 },
  { first: 4, extra: 1, color: 2, cards: [10, 24, 9, 27, 30, 8], rules: [1, 3, 4, 8, 2], limit: 2 },
  { first: 28, extra: 3, color: 0, cards: [12, 3, 15, 14, 29, 1], rules: [5, 4, 6, 0, 1], limit: 2 },
  { first: 25, extra: 2, color: 2, cards: [32, 33, 20, 5, 18, 13], rules: [8, 7, 2, 3, 1], limit: 2 },
  {
    first: 27,
    extra: 1,
    color: 2,
    cards: [15, 45, 28, 31, 38, 7, 26, 8],
    rules: [2, 0, 1, 6, 5, 4],
    limit: 3,
  },
  {
    first: 1,
    extra: 3,
    color: 2,
    cards: [47, 36, 3, 40, 13, 43, 33, 24],
    rules: [6, 0, 4, 5, 3, 2],
    limit: 3,
  },
  {
    first: 5,
    extra: 3,
    color: 0,
    cards: [17, 13, 9, 34, 32, 30, 19, 26],
    rules: [0, 4, 7, 6, 5, 1],
    limit: 3,
  },
  {
    first: 26,
    extra: 3,
    color: 1,
    cards: [5, 47, 14, 28, 30, 1, 0, 36],
    rules: [7, 6, 3, 2, 4, 8],
    limit: 3,
  },
  {
    first: 35,
    extra: 0,
    color: 0,
    cards: [44, 34, 25, 17, 1, 5, 7, 30],
    rules: [8, 0, 6, 4, 1, 2],
    limit: 3,
  },
  {
    first: 8,
    extra: 2,
    color: 1,
    cards: [19, 0, 28, 22, 41, 35, 16, 42],
    rules: [2, 5, 7, 6, 8, 4],
    limit: 3,
  },
  {
    first: 8,
    extra: 3,
    color: 1,
    cards: [11, 4, 7, 14, 26, 47, 20, 16],
    rules: [7, 0, 8, 6, 3, 5],
    limit: 3,
  },
  {
    first: 2,
    extra: 0,
    color: 1,
    cards: [45, 14, 24, 43, 19, 47, 21, 31],
    rules: [2, 8, 6, 5, 0, 1],
    limit: 3,
  },
  {
    first: 3,
    extra: 2,
    color: 1,
    cards: [34, 39, 15, 8, 22, 7, 11, 21],
    rules: [5, 4, 8, 6, 2, 0],
    limit: 3,
  },
  {
    first: 10,
    extra: 1,
    color: 1,
    cards: [4, 26, 0, 36, 9, 37, 18, 20],
    rules: [7, 4, 5, 2, 6, 8],
    limit: 3,
  },
  {
    first: 9,
    extra: 0,
    color: 0,
    cards: [45, 31, 26, 4, 20, 19, 18, 25],
    rules: [6, 1, 2, 0, 7, 4],
    limit: 3,
  },
  {
    first: 31,
    extra: 0,
    color: 2,
    cards: [41, 38, 30, 22, 23, 18, 36, 46],
    rules: [5, 6, 7, 1, 8, 0],
    limit: 3,
  },
  {
    first: 10,
    extra: 0,
    color: 1,
    cards: [24, 17, 19, 9, 7, 2, 34, 3],
    rules: [4, 3, 2, 7, 0, 8],
    limit: 3,
  },
  {
    first: 27,
    extra: 1,
    color: 1,
    cards: [21, 15, 25, 45, 22, 33, 35, 3],
    rules: [5, 2, 8, 4, 0, 6],
    limit: 3,
  },
  {
    first: 28,
    extra: 1,
    color: 2,
    cards: [35, 10, 21, 14, 33, 16, 42, 0],
    rules: [8, 5, 6, 4, 0, 2],
    limit: 3,
  },
  {
    first: 27,
    extra: 2,
    color: 1,
    cards: [15, 0, 34, 12, 31, 11, 38, 41],
    rules: [5, 1, 8, 0, 4, 7, 3],
    limit: 4,
  },
  {
    first: 28,
    extra: 3,
    color: 0,
    cards: [37, 31, 26, 8, 10, 34, 33, 6],
    rules: [1, 4, 7, 8, 0, 3, 6],
    limit: 4,
  },
  {
    first: 26,
    extra: 3,
    color: 2,
    cards: [29, 10, 1, 41, 19, 38, 20, 7],
    rules: [8, 2, 0, 6, 4, 7, 5],
    limit: 4,
  },
  {
    first: 24,
    extra: 3,
    color: 2,
    cards: [6, 12, 5, 3, 2, 27, 33, 32],
    rules: [4, 7, 6, 1, 3, 5, 2],
    limit: 4,
  },
  {
    first: 2,
    extra: 3,
    color: 2,
    cards: [38, 14, 22, 26, 31, 44, 28, 41],
    rules: [2, 3, 8, 1, 6, 7, 4],
    limit: 4,
  },
  {
    first: 11,
    extra: 0,
    color: 0,
    cards: [10, 13, 15, 2, 23, 16, 7, 34],
    rules: [7, 6, 5, 1, 3, 8, 2],
    limit: 4,
  },
  {
    first: 2,
    extra: 1,
    color: 2,
    cards: [38, 30, 27, 9, 12, 35, 24, 39],
    rules: [5, 1, 7, 3, 6, 8, 4],
    limit: 4,
  },
  {
    first: 11,
    extra: 0,
    color: 0,
    cards: [17, 12, 31, 5, 47, 41, 2, 7],
    rules: [1, 2, 6, 5, 3, 0, 8],
    limit: 4,
  },
  {
    first: 24,
    extra: 1,
    color: 2,
    cards: [39, 23, 25, 38, 28, 36, 4, 30],
    rules: [3, 6, 4, 2, 0, 7, 5],
    limit: 4,
  },
  {
    first: 4,
    extra: 2,
    color: 2,
    cards: [13, 37, 33, 8, 20, 39, 26, 19],
    rules: [2, 6, 4, 0, 1, 7, 3],
    limit: 4,
  },
  {
    first: 33,
    extra: 3,
    color: 0,
    cards: [41, 43, 6, 42, 32, 36, 34, 28],
    rules: [6, 5, 0, 8, 1, 7, 2],
    limit: 4,
  },
  {
    first: 31,
    extra: 2,
    color: 0,
    cards: [25, 30, 32, 11, 40, 19, 44, 18],
    rules: [8, 7, 2, 5, 6, 0, 4],
    limit: 4,
  },
  {
    first: 29,
    extra: 0,
    color: 2,
    cards: [14, 37, 46, 21, 34, 41, 26, 40],
    rules: [6, 7, 1, 4, 8, 5, 0],
    limit: 4,
  },
  {
    first: 27,
    extra: 1,
    color: 1,
    cards: [15, 25, 14, 24, 8, 31, 4, 13],
    rules: [6, 5, 8, 2, 0, 4, 7],
    limit: 4,
  },
  {
    first: 8,
    extra: 2,
    color: 0,
    cards: [44, 28, 45, 18, 32, 43, 13, 5],
    rules: [2, 0, 8, 7, 6, 4, 3],
    limit: 4,
  },
  { first: 0, extra: 3, color: 1, cards: [1, 5, 18, 25, 34, 27], rules: [0, 6, 1, 2], limit: 2 },
  { first: 32, extra: 3, color: 1, cards: [46, 44, 19, 8, 9, 33], rules: [2, 8, 0, 1], limit: 2 },
  { first: 4, extra: 2, color: 0, cards: [42, 40, 2, 27, 13, 31], rules: [6, 2, 8, 3], limit: 2 },
  { first: 32, extra: 2, color: 0, cards: [42, 39, 29, 1, 14, 12], rules: [0, 3, 7, 4], limit: 2 },
  { first: 4, extra: 1, color: 2, cards: [23, 9, 40, 42, 2, 29], rules: [2, 5, 1, 7], limit: 2 },
  { first: 4, extra: 2, color: 0, cards: [43, 14, 36, 25, 6, 33], rules: [7, 8, 6, 2, 0], limit: 2 },
  { first: 28, extra: 2, color: 0, cards: [15, 6, 24, 20, 9, 19], rules: [0, 8, 4, 5, 7], limit: 2 },
  { first: 26, extra: 3, color: 2, cards: [11, 43, 42, 6, 14, 44], rules: [0, 1, 5, 6, 3], limit: 2 },
  { first: 5, extra: 2, color: 2, cards: [41, 21, 22, 25, 1, 20], rules: [0, 7, 6, 4, 5], limit: 2 },
  { first: 27, extra: 2, color: 2, cards: [30, 13, 47, 34, 36, 3], rules: [4, 2, 0, 5, 6], limit: 2 },
  { first: 35, extra: 0, color: 0, cards: [13, 47, 0, 46, 2, 36], rules: [7, 2, 8, 1, 0], limit: 2 },
  { first: 8, extra: 1, color: 1, cards: [19, 17, 13, 31, 16, 45], rules: [1, 3, 8, 0, 4], limit: 2 },
  { first: 27, extra: 2, color: 1, cards: [36, 31, 20, 10, 23, 0], rules: [3, 6, 8, 0, 5], limit: 2 },
  { first: 3, extra: 0, color: 2, cards: [29, 11, 47, 8, 45, 14], rules: [5, 7, 0, 4, 2], limit: 2 },
  { first: 27, extra: 1, color: 2, cards: [39, 0, 13, 33, 46, 25], rules: [6, 3, 1, 2, 7], limit: 2 },
  { first: 25, extra: 0, color: 2, cards: [0, 45, 19, 26, 40, 34], rules: [1, 5, 4, 3, 6], limit: 2 },
  { first: 27, extra: 1, color: 1, cards: [21, 37, 11, 44, 2, 41], rules: [1, 2, 7, 3, 6], limit: 2 },
  { first: 2, extra: 0, color: 1, cards: [36, 47, 27, 13, 5, 42], rules: [2, 5, 0, 7, 4], limit: 2 },
  { first: 26, extra: 1, color: 1, cards: [31, 20, 44, 21, 18, 13], rules: [1, 8, 0, 5, 6], limit: 2 },
  { first: 5, extra: 0, color: 2, cards: [41, 26, 31, 39, 3, 46], rules: [8, 0, 5, 2, 1], limit: 2 },
];

const expert = [
  {
    rules: [7, 5, 8, 1],
    cards: [29, 43, 23, 20, 30, 33],
    first: 35,
    extra: 1,
    color: 1,
    duo: [1, 8],
    limit: 3,
  },
  {
    rules: [3, 8, 2, 7],
    cards: [46, 23, 21, 35, 3, 24],
    first: 5,
    extra: 3,
    color: 0,
    duo: [2, 7],
    limit: 3,
  },
  {
    rules: [4, 5, 1, 6],
    cards: [0, 25, 34, 35, 28, 29],
    first: 29,
    extra: 0,
    color: 2,
    duo: [4, 6],
    limit: 3,
  },
  {
    rules: [2, 8, 7, 0],
    cards: [8, 36, 47, 41, 38, 46],
    first: 2,
    extra: 1,
    color: 1,
    duo: [7, 8],
    limit: 3,
  },
  {
    rules: [0, 4, 6, 8],
    cards: [15, 7, 22, 45, 1, 37],
    first: 3,
    extra: 2,
    color: 2,
    duo: [4, 8],
    limit: 3,
  },
  {
    rules: [4, 7, 6, 0],
    cards: [13, 3, 34, 12, 40, 0],
    first: 6,
    extra: 3,
    color: 0,
    duo: [0, 7],
    limit: 3,
  },
  {
    rules: [8, 4, 2, 7],
    cards: [3, 12, 39, 16, 14, 28],
    first: 30,
    extra: 3,
    color: 2,
    duo: [2, 4],
    limit: 3,
  },
  {
    rules: [8, 4, 6, 7],
    cards: [36, 6, 28, 26, 40, 15],
    first: 24,
    extra: 2,
    color: 1,
    duo: [4, 7],
    limit: 3,
  },
  {
    rules: [7, 2, 8, 0],
    cards: [13, 30, 11, 36, 8, 29],
    first: 27,
    extra: 0,
    color: 1,
    duo: [0, 7],
    limit: 3,
  },
  {
    rules: [1, 6, 3, 2],
    cards: [4, 45, 34, 33, 35, 46],
    first: 29,
    extra: 0,
    color: 0,
    duo: [2, 6],
    limit: 3,
  },
  {
    rules: [3, 7, 5, 8],
    cards: [22, 16, 33, 26, 14, 42],
    first: 1,
    extra: 0,
    color: 2,
    duo: [5, 7],
    limit: 3,
  },
  {
    rules: [6, 5, 1, 2],
    cards: [43, 35, 5, 45, 16, 19],
    first: 2,
    extra: 0,
    color: 1,
    duo: [2, 6],
    limit: 3,
  },
  {
    rules: [4, 3, 6, 1],
    cards: [33, 27, 16, 4, 22, 43],
    first: 10,
    extra: 1,
    color: 1,
    duo: [3, 6],
    limit: 3,
  },
  {
    rules: [0, 3, 2, 4],
    cards: [27, 19, 8, 25, 46, 38],
    first: 10,
    extra: 1,
    color: 0,
    duo: [3, 4],
    limit: 3,
  },
  {
    rules: [5, 8, 1, 0],
    cards: [5, 22, 15, 36, 4, 31],
    first: 1,
    extra: 0,
    color: 2,
    duo: [1, 8],
    limit: 3,
  },
  {
    rules: [6, 7, 3, 1, 5],
    cards: [43, 17, 24, 27, 11, 36],
    first: 28,
    extra: 1,
    color: 2,
    duo: [5, 6],
    limit: 4,
  },
  {
    rules: [5, 1, 8, 3, 2],
    cards: [23, 35, 3, 10, 2, 28],
    first: 0,
    extra: 1,
    color: 1,
    duo: [1, 3],
    limit: 4,
  },
  {
    rules: [3, 7, 4, 5, 0],
    cards: [35, 37, 15, 29, 43, 13],
    first: 31,
    extra: 0,
    color: 2,
    duo: [3, 5],
    limit: 4,
  },
  {
    rules: [0, 3, 2, 8, 6],
    cards: [27, 33, 20, 13, 36, 16],
    first: 9,
    extra: 2,
    color: 0,
    duo: [0, 8],
    limit: 4,
  },
  {
    rules: [0, 1, 7, 2, 6],
    cards: [19, 30, 29, 2, 35, 15],
    first: 30,
    extra: 0,
    color: 2,
    duo: [0, 6],
    limit: 4,
  },
  {
    rules: [6, 2, 4, 3, 5],
    cards: [41, 35, 28, 18, 4, 27],
    first: 32,
    extra: 2,
    color: 0,
    duo: [2, 3],
    limit: 4,
  },
  {
    rules: [8, 4, 7, 6, 5],
    cards: [17, 29, 13, 27, 19, 11],
    first: 27,
    extra: 2,
    color: 1,
    duo: [5, 6],
    limit: 4,
  },
  {
    rules: [5, 3, 4, 8, 6],
    cards: [24, 36, 5, 12, 3, 19],
    first: 24,
    extra: 3,
    color: 2,
    duo: [3, 6],
    limit: 4,
  },
  {
    rules: [4, 1, 2, 7, 0],
    cards: [33, 46, 12, 34, 23, 42],
    first: 31,
    extra: 2,
    color: 0,
    duo: [0, 7],
    limit: 4,
  },
  {
    rules: [2, 1, 7, 4, 8],
    cards: [17, 14, 9, 30, 37, 44],
    first: 31,
    extra: 0,
    color: 0,
    duo: [1, 2],
    limit: 4,
  },
  {
    rules: [1, 3, 7, 5, 2],
    cards: [23, 8, 22, 26, 29, 10],
    first: 32,
    extra: 1,
    color: 0,
    duo: [2, 7],
    limit: 4,
  },
  {
    rules: [7, 0, 8, 2, 1],
    cards: [6, 47, 21, 10, 15, 5],
    first: 27,
    extra: 2,
    color: 1,
    duo: [2, 8],
    limit: 3,
  },
  {
    rules: [8, 7, 2, 4, 5],
    cards: [3, 38, 7, 46, 14, 34],
    first: 34,
    extra: 3,
    color: 1,
    duo: [2, 5],
    limit: 4,
  },
  {
    rules: [0, 8, 5, 1, 2],
    cards: [2, 38, 34, 19, 4, 45],
    first: 6,
    extra: 1,
    color: 2,
    duo: [2, 8],
    limit: 4,
  },
  {
    rules: [5, 6, 3, 7, 1],
    cards: [0, 41, 33, 35, 37, 34],
    first: 2,
    extra: 1,
    color: 2,
    duo: [3, 6],
    limit: 4,
  },
  {
    rules: [1, 2, 5, 8, 0, 7],
    cards: [26, 35, 0, 29, 20, 21, 23, 30],
    first: 8,
    extra: 2,
    color: 1,
    duo: [0, 8],
    limit: 4,
  },
  {
    rules: [1, 7, 4, 5, 0, 6],
    cards: [26, 38, 16, 7, 3, 29, 32, 6],
    first: 31,
    extra: 1,
    color: 0,
    duo: [1, 4],
    limit: 4,
  },
  {
    rules: [5, 3, 8, 7, 4, 6],
    cards: [29, 27, 8, 31, 2, 36, 38, 22],
    first: 1,
    extra: 3,
    color: 1,
    duo: [3, 5],
    limit: 4,
  },
  {
    rules: [7, 2, 3, 1, 8, 6],
    cards: [24, 40, 15, 36, 4, 6, 38, 29],
    first: 24,
    extra: 2,
    color: 1,
    duo: [1, 2],
    limit: 4,
  },
  {
    rules: [1, 7, 2, 0, 8, 6],
    cards: [41, 20, 43, 11, 46, 23, 44, 14],
    first: 28,
    extra: 1,
    color: 2,
    duo: [1, 6],
    limit: 4,
  },
  {
    rules: [7, 5, 2, 3, 1, 4],
    cards: [30, 41, 9, 29, 4, 15, 14, 40],
    first: 2,
    extra: 3,
    color: 2,
    duo: [3, 4],
    limit: 4,
  },
  {
    rules: [2, 3, 7, 6, 5, 1],
    cards: [44, 39, 10, 31, 2, 14, 36, 29],
    first: 7,
    extra: 2,
    color: 2,
    duo: [3, 5],
    limit: 4,
  },
  {
    rules: [3, 6, 5, 0, 8, 4],
    cards: [37, 47, 22, 7, 29, 2, 34, 45],
    first: 35,
    extra: 2,
    color: 1,
    duo: [0, 8],
    limit: 4,
  },
  {
    rules: [7, 6, 3, 8, 4, 1],
    cards: [40, 8, 0, 24, 12, 28, 11, 27],
    first: 31,
    extra: 2,
    color: 2,
    duo: [1, 7],
    limit: 4,
  },
  {
    rules: [2, 1, 5, 4, 0, 7],
    cards: [24, 4, 44, 6, 45, 34, 46, 26],
    first: 2,
    extra: 3,
    color: 1,
    duo: [0, 2],
    limit: 4,
  },
  {
    rules: [7, 2, 8, 6, 4, 3],
    cards: [10, 35, 28, 30, 7, 13, 31, 22],
    first: 7,
    extra: 2,
    color: 2,
    duo: [7, 8],
    limit: 5,
  },
  {
    rules: [3, 4, 8, 6, 5, 2],
    cards: [28, 37, 33, 47, 43, 0, 39, 16],
    first: 11,
    extra: 2,
    color: 0,
    duo: [2, 4],
    limit: 4,
  },
  {
    rules: [4, 1, 8, 0, 3, 7],
    cards: [19, 21, 1, 36, 29, 20, 28, 7],
    first: 26,
    extra: 3,
    color: 1,
    duo: [0, 1],
    limit: 4,
  },
  {
    rules: [0, 2, 1, 3, 8, 6],
    cards: [39, 35, 31, 42, 37, 24, 26, 21],
    first: 4,
    extra: 2,
    color: 0,
    duo: [1, 6],
    limit: 4,
  },
  {
    rules: [1, 6, 8, 3, 2, 4],
    cards: [17, 19, 27, 0, 8, 4, 32, 10],
    first: 6,
    extra: 0,
    color: 0,
    duo: [1, 6],
    limit: 4,
  },
  {
    rules: [1, 2, 6, 5, 3, 7, 0],
    cards: [18, 26, 14, 7, 21, 28, 45, 15],
    first: 31,
    extra: 1,
    color: 0,
    duo: [1, 3],
    limit: 5,
  },
  {
    rules: [8, 6, 3, 0, 5, 2, 1],
    cards: [44, 11, 15, 46, 32, 6, 13, 31],
    first: 34,
    extra: 1,
    color: 0,
    duo: [0, 6],
    limit: 5,
  },
  {
    rules: [2, 0, 1, 7, 6, 8, 5],
    cards: [17, 42, 15, 3, 24, 20, 38, 7],
    first: 6,
    extra: 0,
    color: 2,
    duo: [2, 5],
    limit: 5,
  },
  {
    rules: [1, 5, 3, 8, 0, 7, 6],
    cards: [8, 25, 24, 22, 32, 47, 39, 3],
    first: 35,
    extra: 2,
    color: 0,
    duo: [5, 8],
    limit: 5,
  },
  {
    rules: [8, 6, 4, 5, 7, 1, 3],
    cards: [36, 24, 3, 22, 10, 30, 18, 2],
    first: 35,
    extra: 0,
    color: 1,
    duo: [4, 7],
    limit: 5,
  },
  {
    rules: [1, 0, 8, 5, 2, 6, 7],
    cards: [3, 14, 19, 13, 26, 4, 23, 5],
    first: 4,
    extra: 2,
    color: 0,
    duo: [1, 2],
    limit: 5,
  },
  {
    rules: [4, 0, 1, 5, 6, 3, 7],
    cards: [13, 12, 11, 35, 16, 10, 27, 0],
    first: 0,
    extra: 1,
    color: 2,
    duo: [3, 7],
    limit: 5,
  },
  {
    rules: [1, 8, 2, 7, 4, 3, 0],
    cards: [24, 6, 40, 37, 44, 34, 2, 17],
    first: 8,
    extra: 3,
    color: 0,
    duo: [0, 1],
    limit: 5,
  },
  {
    rules: [4, 7, 8, 0, 6, 5, 2],
    cards: [47, 46, 19, 36, 21, 24, 8, 30],
    first: 7,
    extra: 1,
    color: 0,
    duo: [2, 6],
    limit: 5,
  },
  {
    rules: [2, 0, 8, 1, 6, 3, 7],
    cards: [34, 10, 31, 3, 2, 39, 44, 16],
    first: 32,
    extra: 1,
    color: 0,
    duo: [3, 6],
    limit: 5,
  },
  {
    rules: [2, 1, 7, 5, 8, 3, 4],
    cards: [4, 29, 46, 35, 27, 15, 22, 6],
    first: 25,
    extra: 2,
    color: 1,
    duo: [2, 4],
    limit: 5,
  },
  {
    rules: [3, 6, 2, 1, 8, 7, 5],
    cards: [0, 18, 11, 17, 25, 4, 46, 45],
    first: 29,
    extra: 0,
    color: 2,
    duo: [1, 3],
    limit: 5,
  },
  {
    rules: [8, 2, 4, 6, 0, 5, 7],
    cards: [15, 30, 8, 21, 9, 17, 37, 43],
    first: 9,
    extra: 3,
    color: 0,
    duo: [4, 7],
    limit: 5,
  },
  {
    rules: [0, 8, 5, 2, 6, 4, 7],
    cards: [38, 26, 36, 46, 31, 19, 37, 43],
    first: 1,
    extra: 3,
    color: 2,
    duo: [0, 4],
    limit: 5,
  },
  {
    rules: [6, 3, 7, 0, 2, 8, 1],
    cards: [42, 35, 20, 47, 19, 46, 26, 16],
    first: 33,
    extra: 0,
    color: 0,
    duo: [3, 8],
    limit: 5,
  },
  {
    rules: [4, 5, 1, 8],
    cards: [5, 7, 15, 45, 9, 21],
    first: 5,
    extra: 0,
    color: 2,
    duo: [5, 8],
    limit: 3,
  },
  {
    rules: [2, 6, 0, 3],
    cards: [6, 31, 45, 15, 36, 42],
    first: 34,
    extra: 1,
    color: 1,
    duo: [0, 6],
    limit: 3,
  },
  {
    rules: [8, 4, 2, 7],
    cards: [20, 44, 47, 40, 22, 43],
    first: 6,
    extra: 0,
    color: 0,
    duo: [7, 8],
    limit: 3,
  },
  {
    rules: [6, 2, 1, 7],
    cards: [46, 35, 28, 9, 4, 0],
    first: 30,
    extra: 0,
    color: 2,
    duo: [1, 7],
    limit: 3,
  },
  {
    rules: [2, 3, 8, 5],
    cards: [22, 1, 18, 36, 24, 12],
    first: 32,
    extra: 3,
    color: 1,
    duo: [2, 3],
    limit: 3,
  },
  {
    rules: [5, 6, 7, 2],
    cards: [45, 29, 24, 5, 23, 39],
    first: 11,
    extra: 2,
    color: 1,
    duo: [6, 7],
    limit: 3,
  },
  {
    rules: [3, 8, 5, 6],
    cards: [32, 39, 25, 23, 24, 18],
    first: 5,
    extra: 3,
    color: 2,
    duo: [3, 5],
    limit: 3,
  },
  {
    rules: [5, 1, 6, 8],
    cards: [32, 44, 15, 10, 26, 34],
    first: 35,
    extra: 0,
    color: 1,
    duo: [5, 6],
    limit: 3,
  },
  {
    rules: [1, 5, 4, 2],
    cards: [14, 38, 3, 19, 29, 16],
    first: 33,
    extra: 0,
    color: 1,
    duo: [1, 2],
    limit: 3,
  },
  {
    rules: [7, 8, 6, 3],
    cards: [24, 9, 11, 5, 26, 43],
    first: 28,
    extra: 1,
    color: 0,
    duo: [3, 6],
    limit: 3,
  },
  {
    rules: [1, 0, 6, 8],
    cards: [22, 14, 3, 16, 18, 19],
    first: 4,
    extra: 2,
    color: 0,
    duo: [0, 6],
    limit: 3,
  },
  {
    rules: [6, 8, 3, 7],
    cards: [15, 43, 41, 24, 37, 8],
    first: 24,
    extra: 2,
    color: 1,
    duo: [6, 8],
    limit: 3,
  },
  {
    rules: [0, 4, 5, 1],
    cards: [14, 12, 32, 5, 21, 4],
    first: 0,
    extra: 1,
    color: 1,
    duo: [0, 4],
    limit: 3,
  },
  {
    rules: [6, 1, 8, 4],
    cards: [6, 24, 42, 41, 14, 35],
    first: 32,
    extra: 2,
    color: 0,
    duo: [4, 6],
    limit: 3,
  },
  {
    rules: [8, 1, 6, 4],
    cards: [24, 34, 6, 11, 10, 15],
    first: 8,
    extra: 2,
    color: 1,
    duo: [6, 8],
    limit: 3,
  },
  {
    rules: [5, 0, 1, 4, 8],
    cards: [6, 22, 13, 10, 15, 24],
    first: 1,
    extra: 0,
    color: 2,
    duo: [0, 4],
    limit: 4,
  },
  {
    rules: [1, 3, 5, 2, 8],
    cards: [31, 39, 11, 42, 19, 9],
    first: 28,
    extra: 1,
    color: 0,
    duo: [1, 8],
    limit: 4,
  },
  {
    rules: [6, 1, 7, 8, 2],
    cards: [3, 7, 19, 41, 33, 21],
    first: 35,
    extra: 1,
    color: 1,
    duo: [1, 6],
    limit: 3,
  },
  {
    rules: [3, 6, 8, 1, 7],
    cards: [42, 21, 18, 26, 25, 1],
    first: 33,
    extra: 3,
    color: 1,
    duo: [1, 8],
    limit: 4,
  },
  {
    rules: [1, 7, 0, 6, 4],
    cards: [43, 9, 24, 2, 14, 32],
    first: 0,
    extra: 1,
    color: 1,
    duo: [1, 7],
    limit: 4,
  },
  {
    rules: [1, 5, 7, 4, 0],
    cards: [0, 26, 37, 8, 11, 24],
    first: 34,
    extra: 1,
    color: 0,
    duo: [0, 5],
    limit: 4,
  },
  {
    rules: [8, 4, 3, 1, 7],
    cards: [24, 34, 19, 13, 7, 46],
    first: 1,
    extra: 3,
    color: 2,
    duo: [7, 8],
    limit: 4,
  },
  {
    rules: [7, 4, 0, 2, 6],
    cards: [15, 40, 4, 45, 14, 46],
    first: 25,
    extra: 3,
    color: 1,
    duo: [4, 6],
    limit: 4,
  },
  {
    rules: [3, 7, 6, 2, 0],
    cards: [45, 39, 7, 19, 3, 8],
    first: 31,
    extra: 1,
    color: 0,
    duo: [3, 7],
    limit: 4,
  },
  {
    rules: [2, 5, 1, 7, 6],
    cards: [46, 0, 24, 6, 8, 19],
    first: 35,
    extra: 2,
    color: 1,
    duo: [1, 6],
    limit: 3,
  },
  {
    rules: [8, 7, 4, 5, 2],
    cards: [24, 9, 38, 11, 13, 39],
    first: 2,
    extra: 1,
    color: 2,
    duo: [2, 4],
    limit: 4,
  },
  {
    rules: [8, 4, 7, 2, 5],
    cards: [15, 8, 46, 7, 26, 20],
    first: 35,
    extra: 2,
    color: 1,
    duo: [5, 8],
    limit: 4,
  },
  {
    rules: [5, 2, 0, 4, 8],
    cards: [39, 43, 34, 33, 9, 22],
    first: 2,
    extra: 0,
    color: 1,
    duo: [2, 5],
    limit: 3,
  },
  {
    rules: [8, 7, 3, 5, 2],
    cards: [31, 36, 8, 24, 27, 32],
    first: 26,
    extra: 1,
    color: 2,
    duo: [5, 8],
    limit: 4,
  },
  {
    rules: [0, 7, 8, 5, 1],
    cards: [1, 14, 36, 44, 15, 9],
    first: 26,
    extra: 3,
    color: 2,
    duo: [5, 8],
    limit: 3,
  },
  {
    rules: [6, 4, 1, 0, 8, 7],
    cards: [40, 5, 35, 15, 47, 39, 16, 13],
    first: 27,
    extra: 0,
    color: 1,
    duo: [7, 8],
    limit: 4,
  },
  {
    rules: [3, 0, 7, 2, 6, 8],
    cards: [35, 39, 36, 45, 29, 6, 7, 23],
    first: 24,
    extra: 2,
    color: 2,
    duo: [0, 2],
    limit: 4,
  },
  {
    rules: [4, 5, 0, 8, 3, 1],
    cards: [3, 14, 11, 43, 23, 29, 18, 15],
    first: 27,
    extra: 2,
    color: 1,
    duo: [1, 5],
    limit: 4,
  },
  {
    rules: [8, 3, 7, 5, 6, 0],
    cards: [12, 17, 26, 31, 4, 25, 35, 45],
    first: 31,
    extra: 2,
    color: 0,
    duo: [0, 5],
    limit: 4,
  },
  {
    rules: [1, 2, 5, 3, 7, 8],
    cards: [34, 27, 5, 39, 42, 13, 6, 46],
    first: 30,
    extra: 3,
    color: 0,
    duo: [3, 5],
    limit: 4,
  },
  {
    rules: [1, 4, 7, 2, 8, 3],
    cards: [37, 17, 20, 34, 12, 22, 27, 40],
    first: 5,
    extra: 3,
    color: 2,
    duo: [1, 3],
    limit: 4,
  },
  {
    rules: [2, 8, 1, 0, 7, 5],
    cards: [1, 46, 24, 7, 16, 20, 35, 6],
    first: 27,
    extra: 1,
    color: 1,
    duo: [1, 7],
    limit: 4,
  },
  {
    rules: [4, 6, 8, 2, 7, 5],
    cards: [17, 34, 5, 43, 9, 0, 3, 10],
    first: 5,
    extra: 0,
    color: 0,
    duo: [4, 8],
    limit: 5,
  },
  {
    rules: [8, 0, 5, 6, 2, 3],
    cards: [45, 9, 15, 28, 27, 32, 19, 47],
    first: 2,
    extra: 3,
    color: 1,
    duo: [0, 6],
    limit: 4,
  },
  {
    rules: [6, 0, 4, 8, 2, 1],
    cards: [46, 40, 2, 43, 18, 31, 12, 8],
    first: 6,
    extra: 0,
    color: 0,
    duo: [4, 6],
    limit: 4,
  },
  {
    rules: [6, 2, 1, 8, 4, 7],
    cards: [41, 42, 43, 34, 30, 10, 44, 1],
    first: 27,
    extra: 0,
    color: 2,
    duo: [4, 8],
    limit: 4,
  },
  {
    rules: [3, 4, 0, 6, 2, 7],
    cards: [40, 13, 39, 0, 46, 27, 11, 25],
    first: 0,
    extra: 1,
    color: 2,
    duo: [2, 3],
    limit: 4,
  },
  {
    rules: [1, 8, 6, 7, 0, 4],
    cards: [37, 25, 43, 23, 12, 38, 0, 21],
    first: 11,
    extra: 1,
    color: 0,
    duo: [7, 8],
    limit: 4,
  },
  {
    rules: [5, 1, 0, 7, 8, 4],
    cards: [3, 34, 25, 41, 19, 18, 9, 20],
    first: 25,
    extra: 0,
    color: 2,
    duo: [1, 5],
    limit: 4,
  },
  {
    rules: [0, 2, 8, 6, 5, 7],
    cards: [12, 17, 47, 38, 39, 6, 0, 41],
    first: 11,
    extra: 2,
    color: 0,
    duo: [0, 7],
    limit: 4,
  },
  {
    rules: [4, 1, 7, 3, 0, 2, 5],
    cards: [47, 31, 11, 33, 6, 15, 0, 25],
    first: 3,
    extra: 1,
    color: 1,
    duo: [5, 7],
    limit: 5,
  },
  {
    rules: [3, 8, 5, 2, 0, 7, 6],
    cards: [12, 28, 27, 24, 17, 46, 34, 8],
    first: 9,
    extra: 2,
    color: 0,
    duo: [0, 5],
    limit: 4,
  },
  {
    rules: [0, 2, 5, 6, 8, 3, 4],
    cards: [3, 21, 0, 10, 43, 24, 32, 19],
    first: 35,
    extra: 2,
    color: 1,
    duo: [4, 8],
    limit: 4,
  },
  {
    rules: [0, 2, 5, 8, 1, 7, 4],
    cards: [23, 17, 42, 6, 46, 21, 10, 36],
    first: 11,
    extra: 0,
    color: 1,
    duo: [4, 7],
    limit: 5,
  },
  {
    rules: [4, 6, 2, 7, 3, 0, 8],
    cards: [15, 3, 41, 14, 4, 25, 37, 36],
    first: 30,
    extra: 0,
    color: 2,
    duo: [7, 8],
    limit: 5,
  },
  {
    rules: [3, 4, 8, 7, 5, 2, 1],
    cards: [10, 39, 45, 46, 30, 36, 5, 11],
    first: 7,
    extra: 1,
    color: 2,
    duo: [2, 4],
    limit: 5,
  },
  {
    rules: [3, 1, 7, 5, 6, 4, 8],
    cards: [29, 0, 24, 34, 2, 17, 13, 16],
    first: 26,
    extra: 0,
    color: 1,
    duo: [3, 7],
    limit: 5,
  },
  {
    rules: [0, 3, 7, 5, 1, 4, 6],
    cards: [14, 46, 42, 11, 13, 36, 28, 34],
    first: 24,
    extra: 1,
    color: 2,
    duo: [4, 6],
    limit: 5,
  },
  {
    rules: [2, 3, 7, 1, 4, 6, 5],
    cards: [3, 2, 14, 47, 11, 41, 19, 23],
    first: 7,
    extra: 1,
    color: 0,
    duo: [5, 7],
    limit: 5,
  },
  {
    rules: [2, 0, 6, 1, 8, 5, 7],
    cards: [12, 18, 21, 34, 19, 1, 46, 29],
    first: 24,
    extra: 3,
    color: 1,
    duo: [1, 7],
    limit: 5,
  },
  {
    rules: [2, 3, 8, 0, 7, 6, 4],
    cards: [18, 34, 11, 3, 42, 38, 2, 36],
    first: 3,
    extra: 0,
    color: 1,
    duo: [2, 4],
    limit: 5,
  },
  {
    rules: [4, 6, 5, 3, 8, 1, 2],
    cards: [2, 7, 12, 28, 34, 13, 11, 39],
    first: 1,
    extra: 3,
    color: 1,
    duo: [3, 5],
    limit: 5,
  },
  {
    rules: [0, 3, 2, 5, 6, 8, 7],
    cards: [36, 44, 33, 21, 22, 1, 4, 47],
    first: 1,
    extra: 0,
    color: 2,
    duo: [0, 7],
    limit: 5,
  },
  {
    rules: [3, 8, 6, 5, 0, 4, 1],
    cards: [43, 12, 33, 22, 10, 45, 15, 28],
    first: 30,
    extra: 0,
    color: 0,
    duo: [3, 8],
    limit: 5,
  },
  {
    rules: [0, 5, 8, 4, 6, 1, 2],
    cards: [3, 36, 46, 28, 10, 38, 25, 22],
    first: 9,
    extra: 3,
    color: 1,
    duo: [0, 6],
    limit: 5,
  },
  {
    rules: [4, 3, 6, 1],
    cards: [11, 10, 29, 43, 33, 25],
    first: 35,
    extra: 2,
    color: 1,
    duo: [4, 6],
    limit: 3,
  },
  {
    rules: [4, 3, 7, 6],
    cards: [28, 45, 40, 38, 1, 47],
    first: 0,
    extra: 3,
    color: 2,
    duo: [4, 6],
    limit: 3,
  },
  {
    rules: [6, 7, 8, 2],
    cards: [21, 30, 5, 31, 7, 38],
    first: 31,
    extra: 2,
    color: 0,
    duo: [2, 7],
    limit: 3,
  },
  {
    rules: [7, 5, 6, 8],
    cards: [25, 10, 35, 31, 1, 14],
    first: 29,
    extra: 3,
    color: 0,
    duo: [6, 8],
    limit: 3,
  },
  {
    rules: [8, 4, 2, 0],
    cards: [39, 5, 30, 13, 17, 31],
    first: 27,
    extra: 2,
    color: 1,
    duo: [2, 8],
    limit: 3,
  },
  {
    rules: [7, 8, 0, 1],
    cards: [36, 45, 31, 21, 34, 8],
    first: 0,
    extra: 2,
    color: 1,
    duo: [0, 1],
    limit: 3,
  },
  {
    rules: [1, 5, 8, 3],
    cards: [47, 8, 16, 34, 29, 3],
    first: 25,
    extra: 0,
    color: 1,
    duo: [1, 5],
    limit: 3,
  },
  {
    rules: [1, 8, 0, 4],
    cards: [16, 11, 29, 42, 41, 43],
    first: 9,
    extra: 0,
    color: 1,
    duo: [1, 8],
    limit: 3,
  },
  {
    rules: [4, 8, 2, 6],
    cards: [2, 38, 6, 44, 9, 40],
    first: 28,
    extra: 3,
    color: 2,
    duo: [4, 6],
    limit: 3,
  },
  {
    rules: [5, 7, 2, 3],
    cards: [33, 21, 2, 1, 31, 9],
    first: 25,
    extra: 3,
    color: 2,
    duo: [2, 7],
    limit: 3,
  },
  {
    rules: [0, 3, 5, 7],
    cards: [41, 39, 44, 4, 1, 8],
    first: 10,
    extra: 1,
    color: 0,
    duo: [0, 3],
    limit: 3,
  },
  {
    rules: [3, 8, 7, 2],
    cards: [26, 31, 24, 23, 27, 1],
    first: 34,
    extra: 1,
    color: 1,
    duo: [2, 8],
    limit: 3,
  },
  {
    rules: [3, 5, 8, 4],
    cards: [44, 20, 39, 9, 30, 16],
    first: 28,
    extra: 3,
    color: 0,
    duo: [4, 5],
    limit: 3,
  },
  {
    rules: [8, 3, 5, 7],
    cards: [13, 27, 34, 6, 31, 26],
    first: 11,
    extra: 1,
    color: 0,
    duo: [3, 8],
    limit: 3,
  },
  {
    rules: [3, 4, 8, 1],
    cards: [16, 38, 33, 2, 44, 0],
    first: 34,
    extra: 1,
    color: 0,
    duo: [3, 8],
    limit: 3,
  },
  {
    rules: [2, 0, 5, 1, 6],
    cards: [28, 13, 46, 25, 42, 33],
    first: 29,
    extra: 2,
    color: 2,
    duo: [0, 1],
    limit: 4,
  },
  {
    rules: [5, 3, 8, 1, 2],
    cards: [37, 43, 33, 14, 25, 31],
    first: 28,
    extra: 2,
    color: 2,
    duo: [3, 8],
    limit: 4,
  },
  {
    rules: [4, 1, 7, 2, 5],
    cards: [7, 1, 43, 10, 6, 31],
    first: 26,
    extra: 3,
    color: 1,
    duo: [2, 4],
    limit: 4,
  },
  {
    rules: [1, 6, 8, 2, 5],
    cards: [25, 7, 37, 39, 15, 40],
    first: 27,
    extra: 1,
    color: 1,
    duo: [1, 2],
    limit: 4,
  },
  {
    rules: [3, 6, 8, 4, 2],
    cards: [20, 0, 32, 10, 38, 23],
    first: 32,
    extra: 1,
    color: 0,
    duo: [2, 6],
    limit: 4,
  },
  {
    rules: [7, 6, 5, 3, 1],
    cards: [7, 15, 6, 33, 11, 36],
    first: 1,
    extra: 2,
    color: 2,
    duo: [5, 6],
    limit: 4,
  },
  {
    rules: [1, 2, 0, 5, 3],
    cards: [1, 28, 25, 43, 34, 24],
    first: 4,
    extra: 2,
    color: 0,
    duo: [1, 3],
    limit: 4,
  },
  {
    rules: [3, 0, 7, 5, 6],
    cards: [31, 32, 9, 27, 39, 40],
    first: 25,
    extra: 3,
    color: 1,
    duo: [3, 6],
    limit: 4,
  },
  {
    rules: [1, 5, 2, 6, 3],
    cards: [36, 46, 5, 6, 11, 12],
    first: 6,
    extra: 0,
    color: 0,
    duo: [1, 5],
    limit: 4,
  },
  {
    rules: [7, 5, 6, 3, 4],
    cards: [30, 15, 44, 22, 42, 34],
    first: 34,
    extra: 0,
    color: 0,
    duo: [5, 6],
    limit: 4,
  },
  {
    rules: [2, 7, 8, 3, 6],
    cards: [2, 25, 40, 0, 36, 39],
    first: 34,
    extra: 1,
    color: 0,
    duo: [6, 8],
    limit: 4,
  },
  {
    rules: [2, 4, 1, 7, 0],
    cards: [28, 8, 25, 35, 2, 30],
    first: 28,
    extra: 1,
    color: 2,
    duo: [2, 4],
    limit: 4,
  },
  {
    rules: [7, 1, 8, 0, 3],
    cards: [8, 44, 7, 12, 21, 14],
    first: 8,
    extra: 3,
    color: 0,
    duo: [3, 8],
    limit: 4,
  },
  {
    rules: [0, 6, 5, 8, 7],
    cards: [47, 4, 10, 0, 20, 44],
    first: 35,
    extra: 1,
    color: 1,
    duo: [0, 8],
    limit: 4,
  },
  {
    rules: [4, 7, 2, 1, 6],
    cards: [46, 32, 10, 37, 20, 36],
    first: 32,
    extra: 3,
    color: 0,
    duo: [4, 7],
    limit: 4,
  },
  {
    rules: [1, 2, 7, 5, 0, 6],
    cards: [24, 21, 23, 26, 34, 33, 5, 9],
    first: 3,
    extra: 1,
    color: 1,
    duo: [0, 7],
    limit: 4,
  },
  {
    rules: [2, 6, 8, 5, 0, 4],
    cards: [23, 7, 18, 33, 38, 47, 21, 44],
    first: 11,
    extra: 1,
    color: 1,
    duo: [2, 4],
    limit: 4,
  },
  {
    rules: [1, 0, 4, 2, 8, 3],
    cards: [15, 45, 41, 9, 23, 22, 6, 26],
    first: 24,
    extra: 3,
    color: 2,
    duo: [2, 4],
    limit: 4,
  },
  {
    rules: [2, 8, 6, 4, 5, 3],
    cards: [24, 46, 28, 7, 25, 20, 32, 10],
    first: 32,
    extra: 1,
    color: 0,
    duo: [6, 8],
    limit: 4,
  },
  {
    rules: [5, 7, 2, 4, 0, 8],
    cards: [35, 46, 19, 29, 14, 0, 10, 2],
    first: 34,
    extra: 1,
    color: 1,
    duo: [0, 7],
    limit: 4,
  },
  {
    rules: [0, 2, 5, 7, 6, 1],
    cards: [7, 30, 47, 38, 9, 3, 28, 0],
    first: 24,
    extra: 2,
    color: 1,
    duo: [5, 7],
    limit: 4,
  },
  {
    rules: [6, 8, 7, 2, 4, 1],
    cards: [46, 25, 35, 1, 27, 44, 0, 8],
    first: 35,
    extra: 2,
    color: 1,
    duo: [2, 8],
    limit: 4,
  },
  {
    rules: [7, 8, 5, 0, 6, 2],
    cards: [16, 0, 14, 47, 9, 23, 40, 8],
    first: 25,
    extra: 3,
    color: 1,
    duo: [5, 6],
    limit: 4,
  },
  {
    rules: [3, 6, 7, 1, 2, 0],
    cards: [37, 4, 7, 10, 15, 40, 20, 9],
    first: 31,
    extra: 2,
    color: 0,
    duo: [2, 3],
    limit: 4,
  },
  {
    rules: [6, 5, 1, 7, 4, 2],
    cards: [37, 47, 12, 10, 33, 9, 19, 31],
    first: 35,
    extra: 2,
    color: 1,
    duo: [1, 6],
    limit: 4,
  },
  {
    rules: [5, 7, 6, 8, 3, 0],
    cards: [10, 26, 3, 1, 23, 22, 46, 44],
    first: 34,
    extra: 3,
    color: 1,
    duo: [6, 8],
    limit: 4,
  },
  {
    rules: [4, 2, 8, 1, 6, 7],
    cards: [2, 47, 39, 26, 21, 15, 6, 46],
    first: 2,
    extra: 3,
    color: 1,
    duo: [1, 6],
    limit: 4,
  },
  {
    rules: [2, 1, 7, 4, 3, 0],
    cards: [16, 41, 5, 28, 25, 20, 45, 14],
    first: 28,
    extra: 1,
    color: 0,
    duo: [1, 7],
    limit: 4,
  },
  {
    rules: [4, 3, 6, 2, 8, 1],
    cards: [37, 30, 44, 18, 9, 1, 47, 33],
    first: 28,
    extra: 2,
    color: 2,
    duo: [6, 8],
    limit: 4,
  },
  {
    rules: [2, 4, 8, 7, 0, 3],
    cards: [33, 34, 47, 20, 31, 17, 44, 6],
    first: 31,
    extra: 1,
    color: 0,
    duo: [4, 8],
    limit: 4,
  },
  {
    rules: [6, 4, 3, 1, 0, 8, 7],
    cards: [26, 43, 22, 11, 19, 39, 34, 0],
    first: 25,
    extra: 2,
    color: 2,
    duo: [1, 7],
    limit: 5,
  },
  {
    rules: [4, 8, 2, 6, 0, 5, 7],
    cards: [41, 18, 35, 3, 40, 10, 9, 11],
    first: 7,
    extra: 0,
    color: 2,
    duo: [0, 2],
    limit: 5,
  },
  {
    rules: [3, 2, 0, 8, 4, 5, 7],
    cards: [15, 33, 25, 24, 39, 47, 32, 26],
    first: 0,
    extra: 3,
    color: 2,
    duo: [2, 4],
    limit: 5,
  },
  {
    rules: [2, 0, 5, 6, 8, 3, 1],
    cards: [37, 42, 1, 24, 7, 14, 30, 11],
    first: 25,
    extra: 0,
    color: 2,
    duo: [0, 6],
    limit: 5,
  },
  {
    rules: [2, 3, 6, 7, 8, 1, 4],
    cards: [31, 13, 10, 28, 1, 37, 42, 26],
    first: 7,
    extra: 2,
    color: 0,
    duo: [1, 8],
    limit: 4,
  },
  {
    rules: [7, 2, 6, 8, 5, 1, 0],
    cards: [16, 19, 8, 39, 44, 25, 17, 30],
    first: 26,
    extra: 0,
    color: 2,
    duo: [1, 7],
    limit: 5,
  },
  {
    rules: [5, 4, 3, 2, 0, 1, 7],
    cards: [37, 3, 10, 1, 29, 21, 39, 43],
    first: 6,
    extra: 0,
    color: 0,
    duo: [0, 4],
    limit: 5,
  },
  {
    rules: [7, 3, 2, 1, 8, 0, 6],
    cards: [15, 30, 0, 18, 44, 35, 2, 45],
    first: 26,
    extra: 0,
    color: 1,
    duo: [3, 8],
    limit: 5,
  },
  {
    rules: [2, 6, 7, 3, 4, 8, 1],
    cards: [28, 40, 10, 41, 24, 4, 44, 5],
    first: 11,
    extra: 0,
    color: 0,
    duo: [3, 4],
    limit: 5,
  },
  {
    rules: [1, 6, 5, 0, 2, 3, 8],
    cards: [44, 23, 19, 41, 43, 0, 32, 36],
    first: 11,
    extra: 2,
    color: 0,
    duo: [0, 3],
    limit: 5,
  },
  {
    rules: [3, 7, 8, 2, 5, 1, 6],
    cards: [27, 7, 17, 33, 43, 45, 5, 24],
    first: 34,
    extra: 3,
    color: 1,
    duo: [1, 8],
    limit: 4,
  },
  {
    rules: [1, 2, 5, 7, 4, 3, 8],
    cards: [9, 33, 38, 16, 22, 27, 31, 47],
    first: 29,
    extra: 0,
    color: 2,
    duo: [2, 4],
    limit: 5,
  },
  {
    rules: [8, 4, 2, 0, 5, 3, 7],
    cards: [6, 13, 18, 40, 27, 28, 46, 12],
    first: 2,
    extra: 3,
    color: 2,
    duo: [3, 5],
    limit: 5,
  },
  {
    rules: [2, 6, 3, 1, 5, 7, 8],
    cards: [25, 29, 35, 46, 11, 31, 9, 27],
    first: 26,
    extra: 1,
    color: 2,
    duo: [3, 7],
    limit: 4,
  },
  {
    rules: [6, 5, 8, 7, 2, 1, 4],
    cards: [0, 18, 8, 14, 19, 34, 3, 30],
    first: 2,
    extra: 0,
    color: 1,
    duo: [4, 6],
    limit: 5,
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

const boot = l => ({ picks: [], tried: false, ...(l.duo ? { votes: [] } : {}) });
const kind = x => x % 4,
  col = x => Math.floor(x / 4) % 3,
  dome = x => Math.floor(x / 12) % 2 === 0,
  stripe = x => x >= 24;
function predict(l, r, x) {
  const yes = kind(x) === kind(l.first);
  const same = col(x) === col(l.first);
  switch (r) {
    case 0:
      return same;
    case 1:
      return dome(x);
    case 2:
      return stripe(x) === stripe(l.first);
    case 3:
      return same && dome(x);
    case 4:
      return yes && same;
    case 5:
      return yes && dome(x);
    case 6:
      return yes || kind(x) === l.extra;
    case 7:
      return yes || col(x) === l.color;
    case 8:
      return yes || stripe(x) !== stripe(l.first);
    default:
      return yes;
  }
}
// Keep old deck indices intact. A single made-to-order example takes one teaching slot.
const handmade = s => s.picks.find(i => i >= 48);
const lessonCard = (l, i) => i >= 48 ? i - 48 : l.cards[i];
const surviving = (l, s) =>
  l.rules.filter(r => s.picks.every(i => {
    const x = lessonCard(l, i);
    return predict(l, r, x) === predict(l, 9, x);
  }));
const votes = (l, p, x) => p.reduce((n, r) => n + Number(predict(l, r, x)), 0);
function pairPool(l, s) {
  const all = [];
  for (let a of l.rules)
    for (let b of l.rules)
      if (a < b && s.picks.every(i => votes(l, [a, b], l.cards[i]) === votes(l, l.duo, l.cards[i])))
        all.push([a, b]);
  return all;
}
// Minimize the number of remaining questions in the worst answer branch.
function bestQuestion(l, pool, mem = new Map()) {
  if (pool.length < 2) return { cost: 0 };
  const key = JSON.stringify(pool);
  if (mem.has(key)) return mem.get(key);
  let best = { cost: 99 };
  for (let [i, x] of l.cards.entries()) {
    const buckets = [[], [], []];
    for (let p of pool) buckets[votes(l, p, x)].push(p);
    if (buckets.some(xs => xs.length === pool.length)) continue;
    const cost = 1 + Math.max(...buckets.map(xs => bestQuestion(l, xs, mem).cost));
    if (cost < best.cost) best = { cost, i };
  }
  mem.set(key, best);
  return best;
}
const done = (l, s) =>
  l.duo ? same(s.votes, l.duo) : s.alt ? s.guess === secret(l) : s.tried && !surviving(l, s).length;
const isWrong = (l, s) =>
  l.duo
    ? (s.picks.length === l.limit && pairPool(l, s).length > 1) || (s.votes.length === 2 && !done(l, s))
    : s.alt
      ? (s.guess >= 0 && !done(l, s)) || (s.picks.length === s.limit && viable(l, s).length > 1)
      : s.tried && !done(l, s);
function play(l, s, a) {
  if (done(l, s)) return;
  if (l.duo) {
    const i = number(a);
    if (inside(a, 'a', l.cards.length) && !s.picks.includes(i) && s.picks.length < l.limit)
      return { ...s, picks: s.picks.concat(i) };
    if (inside(a, 'b', l.rules.length) && pairPool(l, s).length === 1) {
      const k = l.rules[i];
      return {
        ...s,
        votes: s.votes.includes(k)
          ? s.votes.filter(x => x !== k)
          : s.votes.length === 2
            ? [k]
            : s.votes.concat(k).sort(),
      };
    }
    return;
  }
  if (s.alt) return reverse(l, s, a);
  if (a === 'k0' && same(s, boot(l)))
    return { ...s, alt: true, guess: -1, limit: split(learners(l), learners(l).rules).cost };
  if (a === 'go' && !s.tried) return { ...s, tried: true };
  if (inside(a, 'c', 48)) {
    const x = number(a), old = handmade(s);
    if (x === l.first || l.cards.includes(x)) return;
    const picks = s.picks.filter(i => i !== old);
    if (picks.length >= l.limit) return;
    return { tried: false, picks: old === 48 + x ? picks : [...picks, 48 + x] };
  }
  if (inside(a, 'a', l.cards.length)) {
    const i = number(a);
    if (s.picks.includes(i)) return { tried: false, picks: s.picks.filter(j => j !== i) };
    if (s.picks.length < l.limit) return { tried: false, picks: s.picks.concat(i) };
  }
}
function solve(l, s) {
  if (done(l, s)) return [];
  if (l.duo) {
    const pool = pairPool(l, s);
    if (pool.length === 1)
      return s.votes
        .filter(x => !l.duo.includes(x))
        .concat(l.duo.filter(x => !s.votes.includes(x)))
        .map(x => 'b' + l.rules.indexOf(x));
    const a = 'a' + bestQuestion(l, pool).i,
      v = play(l, s, a),
      rest = v && solve(l, v);
    return rest ? [a, ...rest] : null;
  }
  if (s.alt) {
    const d = learners(l),
      left = viable(l, s);
    if (left.length === 1) return ['b' + d.rules.indexOf(left[0])];
    const a = 'a' + split(d, left).index,
      v = play(l, s, a),
      tail = v && solve(l, v);
    return tail ? [a, ...tail] : null;
  }
  if (!surviving(l, s).length) return ['go'];
  if (s.picks.length < l.limit)
    for (let i = 0; i < l.cards.length; i++) {
      if (s.picks.includes(i)) continue;
      const more = solve(l, play(l, s, 'a' + i));
      if (more) return ['a' + i, ...more];
    }
  return null;
}

function learners(l) {
  const all = l.rules.slice();
  const pool = seq(48);
  // Add the samples that separate any rules that look identical on the lesson cards.
  const cards = l.cards.slice();
  for (let i of all)
    for (let j of all) {
      if (i >= j || cards.some(x => predict(l, i, x) !== predict(l, j, x))) continue;
      const extra = pool.find(x => predict(l, i, x) !== predict(l, j, x));
      if (extra != null) cards.push(extra);
    }
  const keep = all.filter(
    (r, i) =>
      !all.slice(0, i).some(q => cards.slice(0, 8).every(x => predict(l, q, x) === predict(l, r, x))),
  );
  return { ...l, rules: keep, cards: cards.slice(0, 8) };
}
function secret(l) {
  const d = learners(l);
  return d.rules[l.cards.reduce((s, x) => s * 3 + x, 0) % d.rules.length];
}
function viable(l, s) {
  const d = learners(l);
  return d.rules.filter(r =>
    s.picks.every(i => predict(d, r, d.cards[i]) === predict(d, secret(l), d.cards[i])),
  );
}
function split(d, rules) {
  if (rules.length <= 1) return { cost: 0, index: -1 };
  let best = { cost: 99, index: -1 };
  d.cards.forEach((x, index) => {
    const a = rules.filter(r => predict(d, r, x)),
      b = rules.filter(r => !a.includes(r));
    if (!a.length || !b.length) return;
    const cost = 1 + Math.max(split(d, a).cost, split(d, b).cost);
    if (cost < best.cost) best = { cost, index };
  });
  return best;
}
function reverse(l, s, a) {
  const d = learners(l),
    i = number(a);
  if (inside(a, 'a', d.cards.length) && s.picks.length < s.limit && !s.picks.includes(i))
    return { ...s, picks: s.picks.concat(i) };
  if (inside(a, 'b', d.rules.length) && viable(l, s).length === 1) return { ...s, guess: d.rules[i] };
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

const coats = ['apple', 'sea', 'cheddar'];
function pupil(x, y, z = 1, r = 0, mood = 0) {
  let art =
    shadow(0, 34, 36, 9) +
    line('M-18 -11l-8 -23M17 -15l6 -19', K, 2.7) +
    dot(-26, -34, 5, wash('cheddar'), K) +
    dot(23, -34, 5, wash('cheddar'), K) +
    ellipse(0, 20, 19, 15, wash('mint'), K) +
    rect(-19, 15, 38, 8, wash('cheddar'), 4) +
    path('M-32 1Q-38 -22 -4 -23C28 -26 36 -8 31 6C26 24 -20 25 -30 9Z', wash('mint')) +
    loop(2, j =>
      group(
        j ? 15 : -15,
        1,
        ellipse(0, 0, 9, 11, W, K) +
          ellipse(1, 0, 5, 7, K, N) +
          dot(-1, -3, 2, W) +
          ellipse(j ? 6 : -6, 10, 5, 2, P, N),
      ),
    ) +
    line(mood < 0 ? 'M-5 10q4 -5 9 0' : 'M-4 8q5 5 8 0', K, 2);
  return group(x, y, art, z, r);
}
function sample(i, x = 0, y = 0, z = 1, r = 0) {
  const kind = i % 4,
    f = wash(coats[Math.floor(i / 4) % 3]),
    round = Math.floor(i / 12) % 2 === 0;
  let body = shadow(0, 24, 24, 4);
  if (kind === 0)
    body += line('M0 -22V16Q1 31 -11 21L-12 17', K, 5) + line('M0 -22V16Q1 31 -11 21L-12 17', Y, 2.2);
  if (kind === 1)
    body +=
      path('M-8 -7L-11 16Q-11 24 0 23Q12 23 10 16L7 -7Z', wash('bread')) +
      dot(-3, 12, 1.4) +
      dot(3, 12, 1.4);
  if (kind === 2)
    body +=
      line('M0 0V18', K, 4) +
      ellipse(0, 19, 16, 5, wash('mouse'), K) +
      dot(0, 0, 9, wash('cheddar'), K) +
      line('M14 -4V10') +
      dot(14, 10, 2);
  if (kind === 3)
    body +=
      line('M0 1V24', M, 3.5) + path('M0 20Q17 22 17 7Q1 7 0 20M0 15Q-15 17 -15 5Q0 6 0 15', wash('mint'));
  const top = round ? 'M-24 1Q-23 -20 0 -20Q22 -20 24 1' : 'M-24 1L0 -22 24 1';
  body += path(
    top +
      [
        'Q18 -4 11 1Q6 -4 0 1Q-7 -4 -13 1Q-18 -4 -24 1Z',
        'Q1 10 -24 1Z',
        'H-24Z',
        'Q17 6 12 2Q7 8 0 4Q-6 8 -11 2Q-17 7 -24 1Z',
      ][kind],
    f,
  );
  if (kind === 0) body += line('M-13 1Q-10 -13 0 -19Q10 -13 11 0', '#785138', 1.1);
  if (kind === 1) body += dot(0, -7, 3, I) + dot(-12, -3, 2, I) + dot(12, -3, 2, I);
  if (kind === 3) body += dot(0, -3, 7, wash('cheddar'), K);
  if (i >= 24) body += line('M-9 -10H9M-14 -6H14', I, 2.6);
  return group(x, y, body, z, r);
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
  return l.duo || s.alt ? outcome(l, s) : t('result') + ' ' + outcome(l, s);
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

function symbol(l, r) {
  const target = sample(l.first, 0, 0, 0.69);
  const color = dot(0, 0, 12, wash(coats[col(l.first)]), K);
  const arc = path('M-15 5Q-12 -17 0 -14Q15 -15 16 5Z', wash('card'));
  const band =
    rect(-12, -10, 24, 20, wash('mouse'), 4) + (stripe(l.first) ? line('M-8 -4h16M-8 2h16', I, 3) : '');
  if (r < 3) return [color, arc, band][r];
  return (
    group(-26, 0, r === 3 ? color : target) +
    label(0, 0, r <= 5 ? '∩' : '∪', 20) +
    group(
      25,
      0,
      [
        color,
        arc,
        band,
        arc,
        color,
        arc,
        sample(l.extra, 0, 0, 0.73),
        dot(0, 0, 12, wash(coats[l.color]), K),
        rect(-13, -9, 26, 18, wash('mouse'), 3) + (stripe(l.first) ? '' : line('M-8 -4h16M-8 2h16', I, 3)),
      ][r],
    )
  );
}
function render(l, s) {
  const pool = l.duo ? pairPool(l, s) : null;
  const answer = s.alt ? secret(l) : -1,
    live = l.duo ? [...new Set(pool.flat())] : s.alt ? viable(l, s) : surviving(l, s);
  if (s.alt) l = learners(l);
  let ex = l.first,
    good = done(l, s);
  if (s.tried) {
    ex = good
      ? seq(48).find(i => kind(i) === kind(l.first) && !dome(i) && !l.cards.includes(i) && !s.picks.includes(48 + i))
      : seq(48).find(i => predict(l, live[0], i) !== predict(l, 9, i));
  }
  const y = 50 + extension * 0.1,
    cols = l.rules.length > 6 ? 4 : Math.ceil(l.rules.length / 2),
    w = 400 / cols;
  let v = group(
    210,
    y,
    pupil(-16, 0, 1.12, 0, isWrong(l, s) ? -1 : 0) +
      arrow(-74, 0) +
      sample(l.first, -126, 0, 1.45, -7) +
      sign(-100, 21, true) +
      label(53, 0, '?  ' + live.length, 21, A) +
      label(142, 0, s.picks.length + ' / ' + (s.limit ?? l.limit), 22),
  );
  if (l.duo)
    v = group(
      210,
      y,
      sample(l.first, -158, 0, 1.22) +
        pupil(-85, 0, 0.93, -8) +
        pupil(-28, 0, 0.83, 6) +
        label(63, 0, '? × ' + pool.length, 20, A) +
        label(146, 0, s.picks.length + ' / ' + l.limit, 21),
    );
  if (s.tried)
    v = group(
      210,
      y,
      sample(l.first, -135, 0, 1.32) +
        pupil(-55, 0, 1.05, 0, good ? 1 : -1) +
        arrow(11, 0) +
        sample(ex ?? l.first, 74, 0, 1.44) +
        sign(119, 0, good, 1.42),
    );
  v += loop(l.rules.length, j => {
    let r = l.rules[j],
      left = live.includes(r);
    const x =
        210 + w * ((j % cols) - (Math.min(cols, l.rules.length - Math.floor(j / cols) * cols) - 1) / 2),
      y = 116 + Math.floor(j / cols) * 48 + extension * 0.34;
    const pic =
      rect(-w * 0.46, -21, w * 0.92, 42, left ? wash('pearl') : '#ecede2', 9, left ? Line : M, 1.25) +
      symbol(l, r) +
      (!left ? line('M-37 12L38 -12', M, 3.5) : '');
    if (l.duo && pool.length === 1)
      return tap(
        'b' + j,
        x,
        y,
        w,
        47,
        t('rule' + r),
        pic + (s.votes.includes(r) ? sign(w * 0.4, -12, true, 0.94) : ''),
      );
    return s.alt && live.length === 1 ? tap('b' + j, x, y, w, 47, t('rule' + r), pic) : group(x, y, pic);
  });
  const k = Math.ceil(l.cards.length / 2);
  v += loop(l.cards.length, i => {
    const x = l.cards[i],
      sel = s.picks.includes(i);
    return slot(
      'a' + i,
      210 + (((i % k) - (k - 1) / 2) * 404) / k,
      239 + Math.floor(i / k) * (85 + extension * 0.21) + extension * 0.69,
      398 / k,
      84 + extension * 0.12,
      sample(x, 0, 1, 1.2) +
        (l.duo
          ? group(
              22 - 199 / k,
              21,
              dot(0, 0, 14, sel ? M : '#e4cc98') +
                label(0, 0, sel ? votes(l, l.duo, x) : '?', 20, sel ? I : K),
            )
          : s.alt && !sel
            ? label(20 - 199 / k, 20, '?', 20)
            : sign(20 - 199 / k, 20, s.alt ? predict(l, answer, x) : kind(x) === kind(l.first), 0.91)),
      sel && !s.alt && !l.duo,
      t('sample') + (i + 1),
    );
  });
  return v;
}
function statusLine(l, s) {
  if (l.duo)
    return (
      report(s, isWrong(l, s) ? 'stuck' : pairPool(l, s).length === 1 ? 'pickTwo' : 'extraRules') +
      '\n' +
      t('pairCount') +
      ' ' +
      pairPool(l, s).length
    );
  if (s.alt)
    return (
      report(s, isWrong(l, s) ? 'stuck' : viable(l, s).length === 1 ? 'identify' : 'probe') +
      '\n' +
      t('logic')
    );
  return (
    report(s, s.tried ? 'mistake' : s.picks.length === l.limit ? 'testNow' : 'teach') +
    '\n' +
    (s.tried ? t('rule' + surviving(l, s)[0]) : t('logic'))
  );
}
let draft;
function craftButton(l, s) {
  if (l.duo || s.alt) return '';
  const old = handmade(s);
  return old === undefined
    ? action('craft', 'craft', false, s.picks.length >= l.limit)
    : control('craft', mini(40, 34, sample(old - 48, 17, 17, 0.62) +
      sign(33, 25, kind(old - 48) === kind(l.first), 0.6)) + t('craft'), false, false, 'active');
}
function cardBench() {
  const old = handmade(state), picks = state.picks.length - Number(old !== undefined);
  const traits = [[1, 4], [4, 3], [12, 2], [24, 2]];
  const duplicate = l.cards.includes(draft) || draft === l.first;
  const rows = traits.map(([unit, n], row) => {
    const active = Math.floor(draft / unit) % n;
    return '<div class="tools">' + seq(n, i => {
      const x = draft + (i - active) * unit;
      const name = t(['sample', 'rule0', 'rule1', 'rule2'][row]) + ' ' + (i + 1);
      return '<button data-do="trait' + x + '" data-row="' + row + '" aria-label="' + attr(name) +
        '" aria-pressed="' + (i === active) + '">' + mini(48, 40, sample(x, 24, 20, 0.73)) + '</button>';
    }).join('') + '</div>';
  }).join('');
  return '<div class="bench"><div>' + mini(205, 85,
    sample(l.first, 45, 41, 1.36) + arrow(100, 41) + sample(draft, 153, 41, 1.42) +
    sign(190, 64, kind(draft) === kind(l.first))) +
    '<div>' + t('craftTip') + '</div></div><div>' + rows + '</div></div><div class="tools">' +
    (old !== undefined ? control('remove', '− ' + t('sample')) : '') +
    control('teachCard', '+ ' + t('sample') + ' · ' + (picks + 1) + '/' + l.limit,
      true, duplicate || old === draft + 48) + '</div>';
}
function widget(a) {
  if (l.duo || state.alt || complete()) return false;
  const old = handmade(state);
  if (a === 'craft') {
    draft = old !== undefined ? old - 48 : l.first;
    openPanel('craft');
    return true;
  }
  if (!dialog.open || popup !== 'craft') return false;
  if (a.startsWith('trait')) {
    const row = document.activeElement?.dataset.row;
    draft = Number(a.slice(5));
    el('detail').innerHTML = cardBench();
    if (row != null)
      el('detail').querySelector('[data-row="' + row + '"][aria-pressed=true]')?.focus({ preventScroll: true });
  } else if (a === 'teachCard' || a === 'remove') {
    dialog.close();
    showMove('c' + (a === 'remove' ? old - 48 : draft));
  }
  return true;
}
const commands = (l, s) =>
  action('inspect', l.duo ? 'pairCount' : 'reason', false) +
  craftButton(l, s) +
  (s.alt || l.duo ? '' : action(s.tried ? 'undo' : 'go', s.tried ? 'back' : 'testNow'));
const numberKey = i => 'a' + i;
const outcome = (l, s) =>
  l.duo
    ? l.duo.map(r => t('rule' + r)).join(' + ')
    : s.alt
      ? t('rule' + secret(l))
      : s.picks.length + ' / ' + l.limit;
function poolPanel(l, s) {
  return !l.duo
    ? ''
    : '<p>' +
        t('pairCount') +
        ' ' +
        pairPool(l, s).length +
        '</p><div class="legend">' +
        pairPool(l, s)
          .map(
            ([a, b]) =>
              '<div class="panel">' +
              mini(
                180,
                55,
                group(43, 27, symbol(l, a)) + label(90, 27, '+', 17) + group(137, 27, symbol(l, b)),
              ) +
              '</div>',
          )
          .join('') +
        '</div><p>' +
        t('logic') +
        '</p>';
}
const explain = (l, s) =>
  poolPanel(l, s) +
  '<div class="legend">' +
  l.rules
    .map(
      r =>
        '<div class="panel">' +
        mini(100, 54, group(50, 27, symbol(l, r))) +
        '<div>' +
        t('rule' + r) +
        '</div>' +
        ((l.duo ? pairPool(l, s).flat() : s.alt ? viable(l, s) : surviving(l, s)).includes(r) ? '…' : '✓') +
        '</div>',
    )
    .join('') +
  '</div>';
function rules(l) {
  if (l.duo)
    return [
      [sample(l.first), t('traits')],
      [pupil(0, 0, 0.97), t('logic')],
      [pupil(-15, 0, 0.51) + pupil(19, 0, 0.56), t('pickTwo')],
    ];
  return [
    [pupil(0, 0, 0.91), t('probe')],
    [sample(l.first), t('teach')],
    [pupil(0, 0, 0.9), t('logic')],
    [sample(l.first, 0, 0, 1.3), t('traits')],
    [sample(l.first ^ 24), t('craftTip')],
  ];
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
const bonus = cleanMap(saved.bonus, x => [1, 2, 3].includes(x));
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
      JSON.stringify({ mode: advanced ? 'expert' : 'normal', index, code, stars, progress, bonus }),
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
  window.BooplandPuzzleSaves.restoreStars(id, earned, record.cursor, progress[id], stars, state.alt && bonus);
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
  el('page').textContent = (state.alt ? '✧ ' : '') + (index + 1) + ' / ' + deck.length;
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
    : commands(l, state) +
      (!advanced && record.cursor === 0
        ? control('k0', t('alt') + (bonus[id] ? '<br>' + filled(bonus[id]) : ''), false, false, 'bonus')
        : '');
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
    if (s.alt) bonus[id] = Math.max(bonus[id] || 0, earned);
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
          : which === 'craft' ? cardBench() : inspect(l, state)) +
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
