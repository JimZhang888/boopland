'use strict';
const scope = 'seven-eight';
const levels = [
  { row: [0, 2, 0, 1, 0, 2, 0], waves: 3, next: 4, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [2, 0, 0, 1, 2, 0, 0], next: 3, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [0, 2, 0, 0, 1, 0, 2], next: 3, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [0, 0, 0, 0, 2, 1, 2], next: 2, p: 8, hp: 1, goal: 14 },
  { waves: 3, row: [1, 0, 2, 0, 0, 0, 2], next: 5, p: 8, hp: 1, goal: 14 },
  { waves: 3, row: [0, 1, 0, 0, 2, 2, 0], next: 2, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [0, 2, 0, 1, 0, 2, 0], next: 2, p: 8, hp: 1, goal: 14 },
  { waves: 3, row: [0, 0, 1, 2, 0, 2, 0], next: 4, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [2, 1, 2, 0, 0, 0, 0], next: 4, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [0, 0, 0, 2, 0, 1, 2], next: 2, p: 8, hp: 1, goal: 14 },
  { waves: 3, row: [0, 0, 1, 0, 2, 2, 0], next: 4, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [1, 0, 2, 0, 2, 0, 0], next: 4, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [1, 2, 2, 0, 0, 0, 0], next: 4, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [0, 0, 0, 1, 0, 2, 2], next: 3, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [0, 0, 1, 2, 0, 0, 2], next: 3, p: 8, hp: 1, goal: 14 },
  { waves: 4, row: [0, 0, 1, 2, 0, 2, 0], next: 4, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 0, 1, 0, 2, 0, 2], next: 3, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [1, 2, 0, 2, 0, 0, 0], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [2, 0, 0, 0, 1, 0, 2], next: 5, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 0, 0, 2, 1, 0], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [1, 0, 2, 0, 0, 0, 2], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [1, 0, 0, 2, 0, 0, 2], next: 4, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 1, 0, 0, 0, 2], next: 3, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 0, 1, 0, 2, 0], next: 3, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [2, 1, 0, 0, 0, 0, 2], next: 2, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 0, 2, 0, 1, 0], next: 5, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 0, 1, 0, 2, 0, 2], next: 3, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 0, 1, 0, 0, 2], next: 5, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [2, 0, 0, 0, 2, 1, 0], next: 2, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 0, 0, 2, 2, 0], next: 5, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [1, 0, 2, 0, 1, 0, 2], next: 3, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [1, 1, 2, 0, 0, 0, 2], next: 3, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 1, 1, 2, 2, 0, 0], next: 2, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [1, 0, 0, 1, 2, 2, 0], next: 2, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 1, 0, 0, 1, 2], next: 4, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [2, 2, 1, 1, 0, 0, 0], next: 5, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 1, 0, 0, 1, 2], next: 2, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 0, 2, 0, 1, 1], next: 4, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [1, 0, 0, 2, 1, 2, 0], next: 5, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [1, 0, 0, 2, 0, 2, 1], next: 2, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 0, 2, 1, 2, 0], next: 2, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 2, 1, 0, 0, 1], next: 4, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [1, 1, 0, 2, 2, 0, 0], next: 4, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [1, 2, 0, 0, 0, 2, 1], next: 5, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [2, 2, 0, 0, 0, 1, 1], next: 3, p: 6, hp: 1, goal: 18 },
  { waves: 5, row: [0, 0, 1, 1, 2, 2, 0], next: 5, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [2, 1, 2, 0, 0, 1, 0], next: 4, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [0, 1, 0, 1, 2, 0, 2], next: 4, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [1, 2, 0, 2, 0, 1, 0], next: 3, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [0, 2, 0, 1, 2, 1, 0], next: 3, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [0, 1, 2, 0, 2, 0, 1], next: 5, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [0, 1, 2, 0, 2, 1, 0], next: 3, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 1, 1, 0, 2, 2, 0], next: 2, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [0, 2, 0, 1, 0, 1, 2], next: 5, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [1, 0, 0, 1, 2, 0, 2], next: 4, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 1, 2, 2, 0, 0, 1], next: 2, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [2, 1, 2, 0, 0, 0, 1], next: 4, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [1, 1, 0, 2, 0, 0, 2], next: 5, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [0, 0, 1, 0, 1, 2, 2], next: 3, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [1, 0, 2, 0, 0, 1, 2], next: 4, p: 5, hp: 1, goal: 21 },
];
const reserve = [
  { waves: 3, row: [1, 0, 0, 0, 2, 0, 2], next: 3, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [0, 0, 1, 2, 0, 0, 2], next: 5, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [2, 1, 0, 0, 0, 0, 2], next: 2, p: 8, hp: 1, goal: 14 },
  { waves: 3, row: [0, 2, 0, 2, 0, 1, 0], next: 2, p: 8, hp: 1, goal: 14 },
  { waves: 3, row: [0, 0, 1, 2, 0, 2, 0], next: 5, p: 8, hp: 1, goal: 12 },
  { waves: 4, row: [1, 0, 2, 0, 0, 2, 0], next: 4, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 0, 2, 0, 1, 0, 2], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 0, 1, 0, 2, 0, 2], next: 4, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 1, 2, 0, 0, 0, 0], next: 4, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [2, 0, 0, 0, 0, 2, 1], next: 4, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [0, 0, 1, 0, 2, 2, 0], next: 3, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 0, 0, 2, 0, 1, 2], next: 4, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [1, 0, 0, 2, 0, 2, 0], next: 2, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 2, 0, 0, 1, 0], next: 3, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 0, 2, 0, 0, 2, 1], next: 3, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 0, 0, 0, 1, 2], next: 5, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 2, 0, 0, 1, 0], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 0, 2, 0, 2, 0], next: 2, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 0, 2, 1, 0, 0, 2], next: 5, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 0, 1, 2, 0, 0, 2], next: 3, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 2, 0, 1, 0, 1], next: 2, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 0, 0, 2, 1, 1], next: 2, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [0, 0, 0, 2, 2, 1, 1], next: 3, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [1, 2, 1, 0, 2, 0, 0], next: 5, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [1, 1, 2, 0, 2, 0, 0], next: 5, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 0, 1, 0, 2, 1], next: 5, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [0, 1, 2, 2, 1, 0, 0], next: 4, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [2, 1, 0, 1, 2, 0, 0], next: 5, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [1, 2, 0, 0, 2, 0, 1], next: 5, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 1, 0, 1, 2, 2, 0], next: 4, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 1, 0, 0, 1, 2], next: 4, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [0, 2, 1, 0, 1, 0, 2], next: 3, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 0, 0, 2, 1, 1], next: 4, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 0, 2, 1, 2, 0], next: 5, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 2, 1, 0, 0, 1], next: 5, p: 6, hp: 1, goal: 17 },
  { waves: 5, row: [0, 0, 2, 1, 0, 1, 2], next: 3, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [1, 0, 0, 2, 0, 1, 2], next: 4, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [0, 1, 0, 2, 0, 1, 2], next: 3, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 2, 2, 1, 0, 0, 1], next: 4, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [1, 2, 1, 0, 0, 2, 0], next: 2, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [2, 1, 2, 0, 0, 1, 0], next: 2, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [2, 2, 1, 1, 0, 0, 0], next: 5, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [2, 0, 0, 1, 2, 1, 0], next: 5, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 1, 0, 2, 2, 1, 0], next: 5, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [1, 0, 2, 1, 2, 0, 0], next: 3, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [0, 2, 0, 1, 1, 2, 0], next: 2, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 1, 2, 1, 0, 2, 0], next: 4, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [1, 0, 2, 1, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 2, 0, 0, 1, 2, 1], next: 5, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [2, 0, 0, 1, 0, 1, 2], next: 4, p: 5, hp: 1, goal: 20 },
  { waves: 3, row: [0, 2, 0, 1, 0, 2, 0], next: 3, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [0, 2, 2, 0, 1, 0, 0], next: 4, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [1, 0, 0, 2, 0, 2, 0], next: 2, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [0, 0, 0, 2, 1, 0, 2], next: 4, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [0, 2, 0, 0, 0, 2, 1], next: 3, p: 8, hp: 1, goal: 14 },
  { waves: 4, row: [0, 0, 1, 0, 2, 2, 0], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 0, 2, 2, 0, 0, 1], next: 5, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [2, 1, 0, 0, 0, 0, 2], next: 2, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [1, 2, 2, 0, 0, 0, 0], next: 3, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 0, 2, 0, 0, 1], next: 5, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [2, 0, 1, 0, 0, 0, 2], next: 5, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 2, 0, 0, 1, 0, 0], next: 4, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 0, 0, 2, 0, 1, 2], next: 2, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [0, 2, 1, 0, 0, 2, 0], next: 4, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [1, 2, 2, 0, 0, 0, 0], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 2, 0, 0, 0, 2], next: 4, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 0, 2, 0, 0, 1], next: 5, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 2, 2, 1, 0, 0, 0], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [2, 0, 0, 1, 0, 0, 2], next: 4, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [0, 0, 0, 0, 1, 2, 2], next: 5, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 2, 0, 0, 1, 0, 1], next: 3, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [1, 2, 2, 0, 1, 0, 0], next: 5, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 1, 0, 1, 0, 2], next: 3, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [0, 0, 2, 2, 0, 1, 1], next: 2, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 2, 0, 1, 1, 0], next: 2, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 2, 1, 0, 0, 1], next: 2, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 0, 0, 2, 1, 2], next: 4, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [2, 0, 2, 1, 1, 0, 0], next: 3, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 1, 0, 2, 2, 0], next: 4, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [0, 2, 2, 1, 0, 0, 1], next: 5, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [1, 1, 0, 0, 0, 2, 2], next: 3, p: 6, hp: 1, goal: 17 },
  { waves: 4, row: [1, 2, 0, 1, 0, 2, 0], next: 2, p: 6, hp: 1, goal: 16 },
  { waves: 4, row: [2, 1, 1, 0, 2, 0, 0], next: 5, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 2, 1, 0, 1, 0], next: 5, p: 6, hp: 1, goal: 18 },
  { waves: 4, row: [2, 1, 2, 0, 1, 0, 0], next: 2, p: 6, hp: 1, goal: 18 },
  { waves: 5, row: [1, 0, 2, 2, 0, 1, 0], next: 3, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 0, 2, 1, 2, 0, 1], next: 2, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 1, 0, 0, 2, 1, 2], next: 5, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 1, 0, 2, 1, 0, 2], next: 4, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [2, 0, 1, 1, 2, 0, 0], next: 5, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [2, 1, 2, 0, 1, 0, 0], next: 4, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [2, 0, 2, 0, 0, 1, 1], next: 5, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [1, 0, 0, 2, 2, 0, 1], next: 2, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [0, 1, 2, 2, 1, 0, 0], next: 2, p: 5, hp: 1, goal: 20 },
  { waves: 5, row: [0, 2, 0, 1, 2, 0, 1], next: 4, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [2, 1, 1, 0, 0, 0, 2], next: 5, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [2, 0, 1, 0, 0, 2, 1], next: 2, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [1, 1, 0, 2, 0, 2, 0], next: 2, p: 5, hp: 1, goal: 21 },
  { waves: 5, row: [1, 1, 2, 0, 0, 2, 0], next: 5, p: 5, hp: 1, goal: 22 },
  { waves: 5, row: [0, 2, 0, 2, 0, 1, 1], next: 4, p: 5, hp: 1, goal: 21 },
  { waves: 3, row: [0, 2, 2, 0, 1, 0, 0], next: 3, p: 8, hp: 1, goal: 13 },
  { waves: 3, row: [2, 0, 2, 0, 1, 0, 0], next: 3, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [0, 1, 2, 0, 2, 0, 0], next: 3, p: 8, hp: 1, goal: 12 },
  { waves: 3, row: [2, 0, 2, 0, 0, 1, 0], next: 4, p: 8, hp: 1, goal: 14 },
  { waves: 3, row: [0, 0, 0, 1, 0, 2, 2], next: 5, p: 8, hp: 1, goal: 14 },
  { waves: 4, row: [0, 0, 1, 2, 2, 0, 0], next: 2, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 0, 0, 1, 0, 2], next: 5, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [0, 2, 0, 0, 1, 0, 2], next: 2, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [1, 2, 0, 0, 0, 2, 0], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 0, 1, 2, 0, 0, 2], next: 3, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [2, 2, 0, 0, 1, 0, 0], next: 4, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 1, 0, 2, 0, 2, 0], next: 3, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [0, 0, 1, 0, 0, 2, 2], next: 2, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [1, 2, 0, 0, 0, 0, 2], next: 4, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [0, 0, 1, 0, 2, 2, 0], next: 4, p: 8, hp: 1, goal: 17 },
  { waves: 4, row: [1, 2, 0, 2, 0, 0, 0], next: 2, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [0, 2, 2, 0, 0, 0, 1], next: 5, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 1, 0, 0, 0, 2], next: 3, p: 8, hp: 1, goal: 18 },
  { waves: 4, row: [2, 0, 1, 0, 0, 0, 2], next: 4, p: 8, hp: 1, goal: 16 },
  { waves: 4, row: [2, 1, 0, 0, 0, 2, 0], next: 5, p: 8, hp: 1, goal: 18 },
];

const expert = [
  { waves: 3, row: [0, 1, 0, 0, 2, 2, 0], next: 2, p: 8, hp: 1, goal: 12, volley: [1, 8] },
  { waves: 3, row: [0, 0, 1, 0, 0, 2, 2], next: 3, p: 8, hp: 1, goal: 13, volley: [1, 8] },
  { waves: 3, row: [0, 0, 0, 1, 2, 2, 0], next: 4, p: 8, hp: 1, goal: 12, volley: [1, 8] },
  { waves: 3, row: [0, 0, 2, 0, 2, 0, 1], next: 4, p: 8, hp: 1, goal: 14, volley: [1, 8] },
  { waves: 3, row: [0, 0, 0, 2, 1, 0, 2], next: 4, p: 8, hp: 1, goal: 13, volley: [2, 8] },
  { waves: 3, row: [0, 0, 1, 0, 2, 2, 0], next: 5, p: 8, hp: 1, goal: 12, volley: [1, 8] },
  { waves: 3, row: [0, 0, 2, 0, 1, 2, 0], next: 4, p: 8, hp: 1, goal: 14, volley: [6, 8] },
  { waves: 3, row: [2, 0, 2, 0, 0, 0, 1], next: 5, p: 8, hp: 1, goal: 12, volley: [4, 8] },
  { waves: 3, row: [2, 1, 0, 0, 0, 0, 2], next: 2, p: 8, hp: 1, goal: 12, volley: [3, 8] },
  { waves: 3, row: [2, 0, 2, 0, 1, 0, 0], next: 5, p: 8, hp: 1, goal: 13, volley: [3, 8] },
  { waves: 3, row: [2, 2, 0, 1, 0, 0, 0], next: 4, p: 8, hp: 1, goal: 12, volley: [3, 8] },
  { waves: 3, row: [1, 0, 2, 0, 2, 0, 0], next: 5, p: 8, hp: 1, goal: 12, volley: [4, 8] },
  { waves: 3, row: [0, 0, 1, 0, 2, 0, 2], next: 4, p: 8, hp: 1, goal: 14, volley: [1, 8] },
  { waves: 3, row: [0, 2, 0, 0, 1, 0, 2], next: 5, p: 8, hp: 1, goal: 13, volley: [1, 8] },
  { waves: 3, row: [2, 0, 0, 2, 0, 0, 1], next: 5, p: 8, hp: 1, goal: 14, volley: [5, 8] },
  { waves: 3, row: [0, 1, 1, 0, 2, 2, 0], next: 2, p: 7, hp: 1, goal: 13, volley: [6, 6] },
  { waves: 3, row: [0, 2, 1, 0, 1, 2, 0], next: 3, p: 7, hp: 1, goal: 12, volley: [3, 6] },
  { waves: 3, row: [1, 0, 2, 0, 1, 0, 2], next: 4, p: 7, hp: 1, goal: 14, volley: [2, 6] },
  { waves: 3, row: [2, 0, 0, 1, 2, 0, 1], next: 5, p: 7, hp: 1, goal: 14, volley: [6, 6] },
  { waves: 3, row: [1, 1, 0, 0, 2, 2, 0], next: 2, p: 7, hp: 1, goal: 14, volley: [1, 6] },
  { waves: 3, row: [1, 0, 2, 0, 1, 0, 2], next: 4, p: 7, hp: 1, goal: 12, volley: [2, 6] },
  { waves: 3, row: [0, 0, 1, 1, 2, 0, 2], next: 5, p: 7, hp: 1, goal: 12, volley: [6, 6] },
  { waves: 3, row: [2, 0, 1, 0, 1, 2, 0], next: 4, p: 7, hp: 1, goal: 14, volley: [4, 6] },
  { waves: 3, row: [2, 0, 2, 1, 0, 0, 1], next: 2, p: 7, hp: 1, goal: 13, volley: [6, 6] },
  { waves: 3, row: [1, 2, 2, 1, 0, 0, 0], next: 4, p: 7, hp: 1, goal: 13, volley: [4, 6] },
  { waves: 3, row: [1, 0, 2, 1, 2, 0, 0], next: 3, p: 7, hp: 1, goal: 12, volley: [2, 6] },
  { waves: 3, row: [2, 0, 2, 1, 0, 1, 0], next: 2, p: 7, hp: 1, goal: 13, volley: [3, 6] },
  { waves: 3, row: [0, 2, 0, 0, 2, 1, 1], next: 5, p: 7, hp: 1, goal: 13, volley: [5, 6] },
  { waves: 3, row: [0, 0, 0, 1, 1, 2, 2], next: 3, p: 7, hp: 1, goal: 14, volley: [1, 6] },
  { waves: 3, row: [0, 2, 1, 0, 0, 1, 2], next: 3, p: 7, hp: 1, goal: 12, volley: [3, 6] },
  { waves: 4, row: [0, 1, 0, 2, 0, 1, 2], next: 3, p: 6, hp: 1, goal: 17, volley: [1, 7] },
  { waves: 4, row: [1, 2, 0, 0, 2, 1, 0], next: 2, p: 6, hp: 1, goal: 17, volley: [3, 7] },
  { waves: 4, row: [0, 2, 0, 0, 1, 2, 1], next: 3, p: 6, hp: 1, goal: 17, volley: [4, 7] },
  { waves: 4, row: [2, 1, 0, 2, 0, 0, 1], next: 2, p: 6, hp: 1, goal: 16, volley: [6, 7] },
  { waves: 4, row: [2, 2, 0, 0, 1, 0, 1], next: 2, p: 6, hp: 1, goal: 16, volley: [3, 7] },
  { waves: 4, row: [1, 0, 0, 1, 2, 0, 2], next: 5, p: 6, hp: 1, goal: 16, volley: [6, 7] },
  { waves: 4, row: [2, 0, 0, 1, 0, 1, 2], next: 4, p: 6, hp: 1, goal: 18, volley: [6, 7] },
  { waves: 4, row: [0, 0, 2, 1, 0, 2, 1], next: 4, p: 6, hp: 1, goal: 17, volley: [3, 7] },
  { waves: 4, row: [2, 0, 2, 1, 0, 0, 1], next: 3, p: 6, hp: 1, goal: 18, volley: [3, 7] },
  { waves: 4, row: [2, 1, 2, 1, 0, 0, 0], next: 4, p: 6, hp: 1, goal: 16, volley: [3, 7] },
  { waves: 4, row: [1, 2, 0, 1, 2, 0, 0], next: 4, p: 6, hp: 1, goal: 18, volley: [2, 7] },
  { waves: 4, row: [2, 2, 0, 0, 0, 1, 1], next: 5, p: 6, hp: 1, goal: 16, volley: [4, 7] },
  { waves: 4, row: [0, 1, 1, 0, 2, 0, 2], next: 5, p: 6, hp: 1, goal: 18, volley: [6, 7] },
  { waves: 4, row: [0, 2, 2, 0, 1, 0, 1], next: 4, p: 6, hp: 1, goal: 18, volley: [4, 7] },
  { waves: 4, row: [0, 2, 1, 2, 1, 0, 0], next: 4, p: 6, hp: 1, goal: 18, volley: [1, 7] },
  { waves: 5, row: [0, 1, 0, 1, 0, 2, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [1, 0, 1, 2, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 1, 2, 0, 0, 0, 1], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 1, 0, 2, 0, 2], next: 4, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [1, 2, 1, 0, 0, 0, 2], next: 2, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 1, 2, 2, 0], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 1, 2, 0, 2, 0], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 0, 1, 0, 1, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [1, 1, 2, 0, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 1, 2, 0, 2, 0], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [2, 1, 0, 0, 0, 1, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 2, 0, 1, 0, 0, 1], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [1, 2, 1, 0, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 0, 1, 2, 1, 0, 2], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [0, 1, 1, 0, 0, 2, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 3, row: [2, 0, 1, 2, 0, 0, 0], next: 5, p: 8, hp: 1, goal: 13, volley: [5, 8] },
  { waves: 3, row: [2, 0, 1, 2, 0, 0, 0], next: 5, p: 8, hp: 1, goal: 14, volley: [2, 8] },
  { waves: 3, row: [0, 0, 0, 2, 0, 1, 2], next: 5, p: 8, hp: 1, goal: 12, volley: [5, 8] },
  { waves: 3, row: [2, 0, 2, 1, 0, 0, 0], next: 4, p: 8, hp: 1, goal: 13, volley: [4, 8] },
  { waves: 3, row: [2, 0, 0, 0, 2, 0, 1], next: 5, p: 8, hp: 1, goal: 14, volley: [2, 8] },
  { waves: 3, row: [0, 2, 0, 1, 0, 2, 0], next: 4, p: 8, hp: 1, goal: 13, volley: [1, 8] },
  { waves: 3, row: [0, 0, 2, 0, 1, 2, 0], next: 4, p: 8, hp: 1, goal: 13, volley: [1, 8] },
  { waves: 3, row: [2, 0, 2, 0, 0, 1, 0], next: 2, p: 8, hp: 1, goal: 12, volley: [2, 8] },
  { waves: 3, row: [1, 0, 0, 2, 2, 0, 0], next: 5, p: 8, hp: 1, goal: 14, volley: [2, 8] },
  { waves: 3, row: [2, 0, 0, 0, 1, 0, 2], next: 4, p: 8, hp: 1, goal: 13, volley: [4, 8] },
  { waves: 3, row: [0, 0, 2, 0, 0, 1, 2], next: 5, p: 8, hp: 1, goal: 14, volley: [1, 8] },
  { waves: 3, row: [2, 0, 0, 2, 0, 0, 1], next: 5, p: 8, hp: 1, goal: 13, volley: [5, 8] },
  { waves: 3, row: [2, 0, 0, 0, 2, 1, 0], next: 3, p: 8, hp: 1, goal: 14, volley: [6, 8] },
  { waves: 3, row: [0, 2, 0, 0, 1, 0, 2], next: 3, p: 8, hp: 1, goal: 13, volley: [6, 8] },
  { waves: 3, row: [0, 2, 2, 0, 1, 0, 0], next: 3, p: 8, hp: 1, goal: 12, volley: [6, 8] },
  { waves: 3, row: [0, 0, 0, 2, 2, 1, 1], next: 5, p: 7, hp: 1, goal: 14, volley: [6, 6] },
  { waves: 3, row: [2, 2, 0, 1, 0, 1, 0], next: 5, p: 7, hp: 1, goal: 14, volley: [5, 6] },
  { waves: 3, row: [0, 2, 1, 0, 2, 1, 0], next: 4, p: 7, hp: 1, goal: 13, volley: [4, 6] },
  { waves: 3, row: [0, 2, 0, 1, 2, 1, 0], next: 5, p: 7, hp: 1, goal: 13, volley: [3, 6] },
  { waves: 3, row: [2, 0, 0, 1, 2, 0, 1], next: 5, p: 7, hp: 1, goal: 13, volley: [6, 6] },
  { waves: 3, row: [0, 2, 0, 1, 1, 0, 2], next: 3, p: 7, hp: 1, goal: 12, volley: [3, 6] },
  { waves: 3, row: [1, 1, 0, 2, 0, 2, 0], next: 5, p: 7, hp: 1, goal: 14, volley: [3, 6] },
  { waves: 3, row: [1, 2, 0, 2, 0, 0, 1], next: 5, p: 7, hp: 1, goal: 13, volley: [5, 6] },
  { waves: 3, row: [0, 0, 2, 1, 2, 1, 0], next: 3, p: 7, hp: 1, goal: 12, volley: [1, 6] },
  { waves: 3, row: [0, 0, 1, 0, 2, 2, 1], next: 4, p: 7, hp: 1, goal: 14, volley: [2, 6] },
  { waves: 3, row: [2, 0, 0, 0, 1, 1, 2], next: 5, p: 7, hp: 1, goal: 14, volley: [3, 6] },
  { waves: 3, row: [2, 0, 2, 1, 1, 0, 0], next: 2, p: 7, hp: 1, goal: 12, volley: [6, 6] },
  { waves: 3, row: [0, 1, 2, 1, 0, 2, 0], next: 3, p: 7, hp: 1, goal: 12, volley: [1, 6] },
  { waves: 3, row: [2, 0, 1, 1, 2, 0, 0], next: 2, p: 7, hp: 1, goal: 12, volley: [2, 6] },
  { waves: 3, row: [1, 0, 0, 1, 2, 2, 0], next: 3, p: 7, hp: 1, goal: 14, volley: [2, 6] },
  { waves: 4, row: [0, 1, 0, 0, 2, 2, 1], next: 5, p: 6, hp: 1, goal: 17, volley: [6, 7] },
  { waves: 4, row: [0, 0, 2, 0, 1, 2, 1], next: 5, p: 6, hp: 1, goal: 16, volley: [3, 7] },
  { waves: 4, row: [2, 0, 0, 1, 1, 2, 0], next: 3, p: 6, hp: 1, goal: 17, volley: [6, 7] },
  { waves: 4, row: [0, 0, 2, 0, 1, 1, 2], next: 5, p: 6, hp: 1, goal: 18, volley: [3, 7] },
  { waves: 4, row: [1, 0, 0, 1, 2, 0, 2], next: 5, p: 6, hp: 1, goal: 17, volley: [3, 7] },
  { waves: 4, row: [0, 1, 0, 2, 2, 0, 1], next: 2, p: 6, hp: 1, goal: 17, volley: [5, 7] },
  { waves: 4, row: [2, 2, 0, 1, 0, 0, 1], next: 5, p: 6, hp: 1, goal: 18, volley: [3, 7] },
  { waves: 4, row: [0, 2, 0, 2, 1, 0, 1], next: 5, p: 6, hp: 1, goal: 17, volley: [1, 7] },
  { waves: 4, row: [0, 0, 2, 0, 1, 2, 1], next: 3, p: 6, hp: 1, goal: 17, volley: [4, 7] },
  { waves: 4, row: [0, 0, 2, 1, 2, 0, 1], next: 4, p: 6, hp: 1, goal: 16, volley: [2, 7] },
  { waves: 4, row: [0, 2, 2, 1, 0, 1, 0], next: 4, p: 6, hp: 1, goal: 16, volley: [1, 7] },
  { waves: 4, row: [1, 2, 0, 1, 0, 2, 0], next: 5, p: 6, hp: 1, goal: 16, volley: [4, 7] },
  { waves: 4, row: [0, 2, 2, 1, 0, 0, 1], next: 3, p: 6, hp: 1, goal: 16, volley: [6, 7] },
  { waves: 4, row: [2, 0, 1, 0, 1, 2, 0], next: 5, p: 6, hp: 1, goal: 17, volley: [3, 7] },
  { waves: 4, row: [0, 1, 0, 2, 1, 0, 2], next: 5, p: 6, hp: 1, goal: 17, volley: [6, 7] },
  { waves: 5, row: [1, 1, 0, 2, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [2, 1, 0, 0, 1, 0, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 0, 0, 1, 0, 1, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 1, 0, 2, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [1, 1, 0, 0, 2, 0, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [1, 0, 1, 2, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [2, 0, 0, 1, 1, 0, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 0, 1, 2, 1, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 2, 1, 0, 2, 0, 1], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [0, 1, 2, 1, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 1, 2, 0, 2], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [0, 0, 1, 2, 0, 1, 2], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 0, 2, 1, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 2, 0, 1, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 1, 0, 1, 0, 0, 2], next: 4, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 3, row: [0, 0, 2, 0, 2, 0, 1], next: 3, p: 8, hp: 1, goal: 13, volley: [1, 8] },
  { waves: 3, row: [0, 1, 2, 2, 0, 0, 0], next: 4, p: 8, hp: 1, goal: 12, volley: [1, 8] },
  { waves: 3, row: [0, 1, 0, 2, 2, 0, 0], next: 5, p: 8, hp: 1, goal: 13, volley: [6, 8] },
  { waves: 3, row: [2, 0, 0, 0, 2, 1, 0], next: 3, p: 8, hp: 1, goal: 13, volley: [6, 8] },
  { waves: 3, row: [0, 0, 0, 0, 2, 2, 1], next: 5, p: 8, hp: 1, goal: 13, volley: [2, 8] },
  { waves: 3, row: [0, 2, 0, 0, 0, 1, 2], next: 5, p: 8, hp: 1, goal: 14, volley: [5, 8] },
  { waves: 3, row: [2, 0, 1, 0, 2, 0, 0], next: 4, p: 8, hp: 1, goal: 12, volley: [6, 8] },
  { waves: 3, row: [0, 0, 2, 0, 2, 0, 1], next: 5, p: 8, hp: 1, goal: 12, volley: [1, 8] },
  { waves: 3, row: [0, 1, 0, 2, 0, 2, 0], next: 2, p: 8, hp: 1, goal: 12, volley: [3, 8] },
  { waves: 3, row: [2, 0, 0, 0, 1, 0, 2], next: 3, p: 8, hp: 1, goal: 12, volley: [4, 8] },
  { waves: 3, row: [2, 0, 2, 0, 1, 0, 0], next: 4, p: 8, hp: 1, goal: 12, volley: [6, 8] },
  { waves: 3, row: [0, 0, 2, 0, 0, 1, 2], next: 3, p: 8, hp: 1, goal: 13, volley: [1, 8] },
  { waves: 3, row: [2, 0, 0, 0, 2, 0, 1], next: 5, p: 8, hp: 1, goal: 13, volley: [2, 8] },
  { waves: 3, row: [0, 0, 0, 0, 1, 2, 2], next: 5, p: 8, hp: 1, goal: 13, volley: [2, 8] },
  { waves: 3, row: [2, 0, 1, 0, 0, 0, 2], next: 5, p: 8, hp: 1, goal: 13, volley: [2, 8] },
  { waves: 3, row: [0, 0, 1, 2, 1, 0, 2], next: 5, p: 7, hp: 1, goal: 13, volley: [3, 6] },
  { waves: 3, row: [1, 2, 1, 2, 0, 0, 0], next: 5, p: 7, hp: 1, goal: 12, volley: [5, 6] },
  { waves: 3, row: [0, 2, 1, 1, 2, 0, 0], next: 3, p: 7, hp: 1, goal: 14, volley: [3, 6] },
  { waves: 3, row: [2, 1, 1, 0, 0, 2, 0], next: 2, p: 7, hp: 1, goal: 13, volley: [2, 6] },
  { waves: 3, row: [2, 0, 2, 1, 0, 1, 0], next: 3, p: 7, hp: 1, goal: 13, volley: [3, 6] },
  { waves: 3, row: [0, 0, 1, 1, 0, 2, 2], next: 2, p: 7, hp: 1, goal: 13, volley: [6, 6] },
  { waves: 3, row: [0, 1, 1, 0, 2, 2, 0], next: 3, p: 7, hp: 1, goal: 14, volley: [2, 6] },
  { waves: 3, row: [0, 0, 1, 2, 1, 0, 2], next: 2, p: 7, hp: 1, goal: 12, volley: [2, 6] },
  { waves: 3, row: [0, 2, 1, 0, 1, 2, 0], next: 3, p: 7, hp: 1, goal: 13, volley: [3, 6] },
  { waves: 3, row: [0, 1, 0, 2, 0, 1, 2], next: 4, p: 7, hp: 1, goal: 13, volley: [5, 6] },
  { waves: 3, row: [2, 0, 0, 1, 1, 0, 2], next: 2, p: 7, hp: 1, goal: 14, volley: [6, 6] },
  { waves: 3, row: [2, 1, 1, 0, 0, 2, 0], next: 2, p: 7, hp: 1, goal: 12, volley: [6, 6] },
  { waves: 3, row: [0, 0, 2, 0, 2, 1, 1], next: 5, p: 7, hp: 1, goal: 13, volley: [5, 6] },
  { waves: 3, row: [2, 0, 0, 2, 1, 0, 1], next: 5, p: 7, hp: 1, goal: 14, volley: [6, 6] },
  { waves: 3, row: [0, 2, 0, 2, 1, 0, 1], next: 5, p: 7, hp: 1, goal: 13, volley: [5, 6] },
  { waves: 4, row: [1, 2, 2, 0, 0, 1, 0], next: 5, p: 6, hp: 1, goal: 18, volley: [5, 7] },
  { waves: 4, row: [0, 2, 1, 0, 1, 0, 2], next: 3, p: 6, hp: 1, goal: 17, volley: [2, 7] },
  { waves: 4, row: [1, 0, 0, 1, 0, 2, 2], next: 2, p: 6, hp: 1, goal: 17, volley: [3, 7] },
  { waves: 4, row: [1, 0, 1, 0, 2, 0, 2], next: 5, p: 6, hp: 1, goal: 16, volley: [2, 7] },
  { waves: 4, row: [1, 0, 0, 1, 2, 2, 0], next: 2, p: 6, hp: 1, goal: 17, volley: [3, 7] },
  { waves: 4, row: [0, 0, 1, 1, 2, 2, 0], next: 4, p: 6, hp: 1, goal: 17, volley: [1, 7] },
  { waves: 4, row: [2, 0, 0, 1, 1, 0, 2], next: 2, p: 6, hp: 1, goal: 18, volley: [6, 7] },
  { waves: 4, row: [2, 2, 1, 0, 0, 0, 1], next: 5, p: 6, hp: 1, goal: 16, volley: [6, 7] },
  { waves: 4, row: [2, 2, 1, 1, 0, 0, 0], next: 5, p: 6, hp: 1, goal: 16, volley: [3, 7] },
  { waves: 4, row: [2, 0, 1, 1, 0, 0, 2], next: 3, p: 6, hp: 1, goal: 17, volley: [2, 7] },
  { waves: 4, row: [0, 2, 1, 0, 1, 0, 2], next: 2, p: 6, hp: 1, goal: 18, volley: [6, 7] },
  { waves: 4, row: [2, 1, 0, 0, 0, 1, 2], next: 4, p: 6, hp: 1, goal: 16, volley: [6, 7] },
  { waves: 4, row: [2, 0, 1, 1, 2, 0, 0], next: 3, p: 6, hp: 1, goal: 16, volley: [5, 7] },
  { waves: 4, row: [0, 2, 1, 0, 1, 2, 0], next: 5, p: 6, hp: 1, goal: 18, volley: [6, 7] },
  { waves: 4, row: [2, 0, 0, 1, 1, 2, 0], next: 4, p: 6, hp: 1, goal: 17, volley: [5, 7] },
  { waves: 5, row: [2, 1, 1, 2, 0, 0, 0], next: 2, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 1, 0, 2, 0, 2], next: 3, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 0, 2, 1, 2], next: 4, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 2, 1, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 2, 1, 0, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 1, 0, 2, 0, 0, 1], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [1, 0, 1, 0, 2, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 2, 0, 2, 0, 1], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 1, 2, 1, 2, 0, 0], next: 4, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [0, 1, 0, 2, 2, 0, 1], next: 4, p: 5, hp: 1, goal: 21, volley: [6, 6] },
  { waves: 5, row: [1, 1, 0, 0, 2, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 1, 1, 0, 0, 0, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 1, 2, 1, 0, 0, 0], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [0, 0, 1, 1, 2, 0, 2], next: 4, p: 5, hp: 1, goal: 20, volley: [6, 6] },
  { waves: 5, row: [2, 1, 0, 1, 0, 0, 2], next: 3, p: 5, hp: 1, goal: 20, volley: [6, 6] },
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

const boot = l => ({
  row: l.row,
  i: 0,
  hp: l.hp,
  next: l.next,
  charge: 0,
  hits: 0,
  pick: -1,
  moved: false,
});
function beats(l, s) {
  const log = [],
    v = { ...s, pick: -1, moved: false, i: s.i + 1 };
  for (let j = 0; j < 7; j++) {
    const now = s.i * 7 + j + 1,
      k = s.row[j],
      delay = k === 2 && v.next === now + 1,
      hammer = v.next === now;
    if (delay) v.next++;
    const dart = !!l.volley && now >= l.volley[0] && (now - l.volley[0]) % l.volley[1] === 0;
    if (hammer) {
      v.next += l.p;
      if (k !== 1) v.hp--;
    }
    if (dart && k !== 0) v.hp--;
    if (k === 0) v.charge = Math.min(2, v.charge + 1);
    if (k === 2) {
      v.hits += 1 + v.charge;
      v.charge = 0;
    }
    log.push({ ...v, now, k, delay, hammer, dart });
  }
  return log;
}
const done = (l, s) => s.i === l.waves && s.hp > 0 && s.hits >= l.goal;
const isWrong = (l, s) => s.hp <= 0 || (s.i === l.waves && !done(l, s));
function play(l, s, a) {
  if (done(l, s) || isWrong(l, s)) return;
  if (a === 'go') {
    const { delay, k, hammer, now, dart, ...v } = beats(l, s).at(-1);
    return v;
  }
  if (!s.moved && inside(a, 'a', 7)) {
    const j = number(a);
    if (s.pick < 0 || s.row[j] === s.row[s.pick]) return { ...s, pick: j === s.pick ? -1 : j };
    return { ...s, row: swap(s.row, s.pick, j), moved: true, pick: -1 };
  }
}
// Improvisation spends the same hand in any order each round. Resolve
// every prefix with beats() so carry, delays and volleys cannot diverge.
function improvise(l, history) {
  const supply = [0, 1, 2].map(k => l.row.filter(v => v === k).length);
  let avail = supply.slice(), row = [], base = boot(l), state = base, log = [];
  for (const k of history) {
    if (state.hp < 1 || !avail[k] || done(l, base) || isWrong(l, base)) return null;
    if (row.length === 7) row = [];
    avail[k]--;
    row.push(k);
    log = beats(l, { ...base, row: row.concat(l.row.slice(row.length)) }).slice(0, row.length);
    state = log.at(-1);
    if (row.length === 7) {
      base = state;
      avail = supply.slice();
    }
  }
  return { avail, log, state, won: done(l, base), over: state.hp < 1 || done(l, base) || isWrong(l, base) };
}
function solve(l, s, memo = new Set()) {
  if (done(l, s)) return [];
  if (isWrong(l, s) || (s.hits + 6 * (l.waves - s.i) < l.goal && s.row.filter(x => x === 2).length <= 2))
    return null;
  let key = [s.row.join(''), s.i, s.next, s.charge, s.hits, s.hp, +s.moved, s.pick].join('.');
  if (memo.has(key)) return null;
  memo.add(key);
  const list = [[]];
  if (!s.moved) {
    for (let i = 0; i < 7; i++)
      for (let j = i + 1; j < 7; j++) {
        if (s.row[i] === s.row[j]) continue;
        const p = s.pick;
        list.push(
          p < 0
            ? ['a' + i, 'a' + j]
            : p === i
              ? ['a' + j]
              : p === j
                ? ['a' + i]
                : ['a' + p, 'a' + i, 'a' + j],
        );
      }
  }
  for (const xs of list) {
    const end = xs.reduce((v, a) => play(l, v, a), s);
    const rest = solve(l, play(l, end, 'go'), memo);
    if (rest) return xs.concat('go', rest);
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

function brawler(x, y, z = 1, boss = false, hit = false, action = 0) {
  const coat = wash(boss ? 'apple' : 'sea');
  let v =
    shadow(0, 41, 45, 9) +
    loop(2, i => ellipse(i ? 16 : -16, 36, 12, 8, wash('mouse'), K)) +
    path('M-24 32Q-23 -9 0 -5Q22 -10 25 33Q-7 40 -24 32Z', coat) +
    rect(-24, 22, 48, 6, wash('mouse'), 2) +
    rect(-5, 20, 10, 10, wash('cheddar'), 2) +
    portrait(boss ? 5 : 2, 0, -8, 1.24, boss ? -5 : 5, hit ? -1 : 0) +
    path('M-26 10Q0 24 25 9L24 18Q-2 28 -26 18Z', wash('cheddar'));
  const dir = boss ? -1 : 1;
  v += group(
    dir * (hit ? 43 : 34),
    7,
    gearIcon(boss ? 7 : [8, 0, 1][action], 0, -9, 1.07, boss ? (hit ? -70 : 0) : action === 2 ? 54 : -13) +
      dot(0, 11, 7, wash('mouse'), K),
  );
  return group(x, y, v, z);
}
function beat(k, x, y, z = 1, r = 0) {
  return group(
    x,
    y,
    rect(-25, -26, 50, 58, wash('bread'), 8) +
      rect(-25, -29, 50, 58, wash(k === 0 ? 'card' : k === 1 ? 'snow' : 'pearl'), 8) +
      gearIcon([8, 0, 1][k], 0, 1, 1.02, k === 2 ? 32 : 0),
    z,
    r,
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

function dart(x, y, z = 1, r = 0) {
  return group(
    x,
    y,
    line('M-20 0H17', '#75592d', 4) +
      path('M6 -8L22 0 6 8Z', wash('sea')) +
      path('M-13 -1L-23 -9 -23 9 -13 1Z', wash('mint')),
    z,
    r,
  );
}
function arena(l, s, j = -1) {
  const rows = beats(l, s),
    v = j < 0 ? s : rows[j],
    x = i => 33 + 59 * i;
  const y = 90 + extension * 0.24,
    h = 268 + extension * 0.78;
  let scene = group(
    210,
    18 + extension * 0.04,
    gearIcon(1, -170, 0, 0.67, 26) +
      label(-123, 0, v.hits + ' / ' + l.goal, 21) +
      gearIcon(2, -55, 0, 0.62) +
      label(-31, 1, '+' + v.charge, 19) +
      label(43, 0, '↻ ' + Math.min(s.i + 1, l.waves) + ' / ' + l.waves, 20) +
      gearIcon(7, 125, 0, 0.7) +
      label(158, 0, '×' + l.p, 19),
  );
  const shift = j >= 0 && v.k === 2 ? 27 : 0;
  scene +=
    brawler(98 + shift, y, 1.26, false, j >= 0 && v.hammer && v.k !== 1, j < 0 ? 1 : v.k) +
    brawler(318 - shift * 0.2, y, 1.3, true, j >= 0 && (v.hammer || v.k === 2));
  if (l.volley) {
    const n = l.volley[1],
      start = j < 0 ? s.i * 7 : v.now,
      at = start + 1 + ((l.volley[0] - start - 1 + n * 20) % n);
    scene += group(
      210,
      y - 33,
      rect(-31, -15, 62, 54, wash('snow'), 13, '#789595', 1.3) +
        dart(0, 0, 0.86, 180) +
        label(0, 23, '#' + at, 20, M),
    );
    if (j >= 0 && v.dart) scene += dart(117, y + 6, 1.28, 180);
  }
  if (j >= 0 && (v.hammer || v.delay)) scene += shine(207, y - 7, 1.7);
  const stamp = (p, q) =>
    group(
      p,
      q,
      gearIcon(7, -24, 0, 0.69, -25) + label(11, 0, '#' + (p === 150 ? v.next : v.next + l.p), 22, A),
    );
  scene += stamp(150, 170 + extension * 0.44) + stamp(282, 170 + extension * 0.44);
  if (extension > 90) {
    const future = rows.filter((row, i) => row.hammer && i > j).map(row => row.now);
    const rest = rows[6].next;
    future.push(rest, rest + l.p);
    scene += group(
      210,
      178 + extension * 0.64,
      arrow(-99, 0, 0, M, 0.58) +
        label(-50, 0, '#' + future[0], 18, M) +
        arrow(40, 0, 0, M, 0.58) +
        label(91, 0, '#' + future[1], 18, M),
    );
  }
  scene += loop(7, i => {
    const step = rows[i];
    const top =
      (step.dart ? dart(step.hammer || step.delay ? -13 : 0, -57, 0.85, 130) : '') +
      (step.hammer
        ? gearIcon(7, step.dart ? 14 : 0, -57, 0.68, -21)
        : step.delay
          ? label(step.dart ? 12 : 0, -57, '+1', 18, M)
          : '') +
      label(0, 48, step.now, 19, step.hammer ? A : K);
    return tap(
      'a' + i,
      x(i),
      h,
      58,
      89,
      t(['step', 'shield', 'strike'][s.row[i]]) + ' ' + step.now,
      beat(s.row[i], 0, 0) +
        top +
        (i === s.pick || j === i ? rect(-27, -34, 54, 69, N, 10, M, 3.3) : '') +
        ((step.hammer && step.k !== 1) || (step.dart && step.k !== 0) ? sign(17, -31, false, 0.85) : ''),
    );
  });
  scene += line('M388 ' + (h + 69) + 'H37M50 ' + (h + 60) + 'l-14 9 14 9', M, 2);
  return scene;
}
function render(l, s) {
  return arena(
    l,
    done(l, s) || isWrong(l, s) ? record.states[record.cursor - 1] : s,
    done(l, s) || isWrong(l, s) ? 6 : -1,
  );
}
const commands = (l, s) =>
  isWrong(l, s) ? retry() : action('jam', 'jam', false) +
    (l.volley ? action('inspect', 'review', false) : '') + action('go', 'run');
const statusLine = (l, s) =>
  report(
    s,
    isWrong(l, s)
      ? s.hp < 1
        ? l.volley
          ? 'hitBoth'
          : 'hammer'
        : 'short'
      : s.moved
        ? 'run'
        : s.pick < 0
          ? 'choose'
          : 'second',
  ) +
  '\n' +
  t(l.volley ? 'extraRules' : 'delay');
const numberKey = i => 'a' + i;
const outcome = (l, s) => s.hits + ' / ' + l.goal;
function rules(l) {
  return [
    ...(l.volley ? [[dart(0, 0, 1.38, 160), t('extraRules')]] : []),
    [beat(0, 0, 0), t('choose')],
    [beat(2, 0, 0), t('charge')],
    [beat(1, 0, 0), t('delay')],
    [gearIcon(7), t('goalText')],
  ];
}
function explain(l, s) {
  const timeline =
    l.volley && !done(l, s)
      ? mini(
          299,
          91,
          beats(l, s)
            .map((v, i) =>
              group(
                22 + 42 * i,
                43,
                beat(v.k, 0, 0, 0.67) +
                  label(0, 31, v.now, 15, K) +
                  (v.hammer ? gearIcon(7, -6, -30, 0.52) : '') +
                  (v.dart ? dart(6, -32, 0.56, 133) : '') +
                  (v.delay ? label(-8, -30, '+1', 14, M) : '') +
                  ((v.dart && v.k !== 0) || (v.hammer && v.k !== 1) ? sign(12, 13, false, 0.65) : ''),
              ),
            )
            .join(''),
        )
      : '';
  return (
    timeline +
    record.actions
      .slice(0, record.cursor)
      .map((a, i) =>
        a === 'go'
          ? mini(308, 59, record.states[i].row.map((k, j) => beat(k, 25 + j * 43, 29, 0.75)).join(''))
          : '',
      )
      .join('')
  );
}
function scene(l, p, s, a) {
  if (a !== 'go') return false;
  const frames = seq(7, i => arena(l, p, i));
  return stage(l, p, s, a, 1830, t('run'), f => frames[Math.floor(7 * f)]);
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
let freeBeats = [];
function jamPanel() {
  const { avail, log, state: current, won, over } = improvise(l, freeBeats);
  const step = freeBeats.length;
  const start = !over && log.length === 7 ? step : step - log.length;
  const volley = l.volley && l.volley[0] + Math.max(0, Math.ceil((step + 1 - l.volley[0]) / l.volley[1])) * l.volley[1];
  const title = mini(318, 79,
    gearIcon(1, 26, 18, 0.7, 19) + label(82, 18, current.hits + ' / ' + l.goal, 20) +
    gearIcon(2, 176, 18, 0.68) + label(208, 18, '+' + current.charge, 20) +
    gearIcon(6, 261, 18, 0.64) + label(292, 18, Math.max(0, current.hp), 19) +
    label(57, 58, '↻ ' + (start / 7 + 1) + ' / ' + l.waves, 20) +
    gearIcon(7, 141, 58, 0.68) + label(185, 58, '#' + current.next, 20, A) +
    (volley ? dart(237, 58, 0.66, 165) + label(284, 58, '#' + volley, 20, M) : ''));
  const strip = mini(315, 104, loop(7, j => {
    const now = start + j + 1, v = log.find(a => a.now === now);
    const hit = v?.hammer || now === current.next;
    const shot = v?.dart || (l.volley && now >= l.volley[0] && (now - l.volley[0]) % l.volley[1] === 0);
    return group(23 + j * 45, 52,
      rect(-20, -23, 40, 46, !over && now === step + 1 ? '#ffdb91' : I, 8, Line, 1.6) +
      (v ? beat(v.k, 0, 0, 0.72) : '') +
      (hit ? gearIcon(7, shot ? -8 : 0, -38, 0.5) : v?.delay ? label(0, -38, '+1', 15, M) : '') +
      (shot ? dart(hit ? 8 : 0, -38, 0.49, 145) : '') +
      label(0, 38, now, 17, v && v.hp < 1 ? A : K));
  }));
  const keys = loop(3, i => control('jam' + i, t(['step', 'shield', 'strike'][i]) + ' ×' + avail[i], false,
    over || !avail[i]));
  const status = over ? t(won ? 'clear' : current.hp < 1 ? (l.volley ? 'hitBoth' : 'hammer') : 'short') : t('jamRule');
  return '<div>' + title + strip + '</div><div class="tools">' + keys +
    '</div><div class="tools">' + action('jamUndo', 'undo', false, !step) +
    action('jamReset', 'again', false, !step) + '</div><p role="status">' + status + '</p>';
}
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
    (which === 'jam'
      ? jamPanel()
      : which === 'map'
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
  if (a.startsWith('jam')) {
    if (a === 'jam' || a === 'jamReset') freeBeats = [];
    else if (a === 'jamUndo') freeBeats.pop();
    else {
      const next = freeBeats.concat(Number(a.at(-1)));
      if (!improvise(l, next)) return;
      freeBeats = next;
    }
    return openPanel('jam', true);
  }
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
    if (popup === 'jam' && /^[123z]$/i.test(e.key) && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      act(e.key.toLowerCase() === 'z' ? 'jamUndo' : 'jam' + (Number(e.key) - 1));
    }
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
