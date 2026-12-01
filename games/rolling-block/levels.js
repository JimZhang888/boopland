/* Generated with seed 0x16b10c by generate-levels.cjs; audited by an independent solver. */
(function(root){
  const levels = [
  {
    "id": 1,
    "chapter": 0,
    "rows": [
      "#.#####",
      "...##..",
      "#######",
      "##...##",
      "####.##",
      "#####.#"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      4,
      2
    ],
    "switches": [],
    "initialMask": 0,
    "par": 7,
    "solution": [
      "right",
      "down",
      "left",
      "up",
      "up",
      "right",
      "right"
    ]
  },
  {
    "id": 2,
    "chapter": 0,
    "rows": [
      ".###..#",
      "###..##",
      "###.###",
      ".######",
      "#####.#",
      "##..###"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      1,
      5
    ],
    "switches": [],
    "initialMask": 0,
    "par": 9,
    "solution": [
      "up",
      "right",
      "up",
      "left",
      "down",
      "right",
      "down",
      "left",
      "down"
    ]
  },
  {
    "id": 3,
    "chapter": 0,
    "rows": [
      "####.##",
      "##..###",
      "###.##.",
      "#######",
      "###.###",
      "####.##"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      3,
      0
    ],
    "switches": [],
    "initialMask": 0,
    "par": 10,
    "solution": [
      "up",
      "left",
      "down",
      "right",
      "up",
      "left",
      "up",
      "up",
      "right",
      "right"
    ]
  },
  {
    "id": 4,
    "chapter": 0,
    "rows": [
      "#######",
      ".######",
      ".##..##",
      "###.#.#",
      ".####.#",
      "##...##"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      6,
      1
    ],
    "switches": [],
    "initialMask": 0,
    "par": 12,
    "solution": [
      "up",
      "right",
      "up",
      "right",
      "up",
      "right",
      "down",
      "right",
      "up",
      "left",
      "down",
      "right"
    ]
  },
  {
    "id": 5,
    "chapter": 1,
    "rows": [
      ".~####.",
      "#~.#~##",
      ".##..##",
      "#...##.",
      "#######",
      "~.#~###"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      4,
      3
    ],
    "switches": [],
    "initialMask": 0,
    "par": 19,
    "solution": [
      "right",
      "down",
      "right",
      "up",
      "right",
      "down",
      "left",
      "up",
      "right",
      "up",
      "up",
      "left",
      "up",
      "right",
      "down",
      "down",
      "down",
      "left",
      "up"
    ]
  },
  {
    "id": 6,
    "chapter": 1,
    "rows": [
      "~##~#.#",
      "~#~#~..",
      ".######",
      "###.#.#",
      ".#..###",
      "####~##"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      6,
      4
    ],
    "switches": [],
    "initialMask": 0,
    "par": 15,
    "solution": [
      "up",
      "up",
      "right",
      "down",
      "right",
      "up",
      "left",
      "down",
      "right",
      "right",
      "down",
      "down",
      "left",
      "up",
      "right"
    ]
  },
  {
    "id": 7,
    "chapter": 1,
    "rows": [
      "#.####.",
      "#~###..",
      "~##.~.#",
      "######~",
      "~##.#..",
      "##.####"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      4,
      4
    ],
    "switches": [],
    "initialMask": 0,
    "par": 18,
    "solution": [
      "up",
      "right",
      "up",
      "right",
      "up",
      "left",
      "down",
      "left",
      "down",
      "right",
      "right",
      "up",
      "up",
      "left",
      "down",
      "right",
      "down",
      "down"
    ]
  },
  {
    "id": 8,
    "chapter": 1,
    "rows": [
      ".####~#",
      "###.#.#",
      "#~####.",
      "##.###.",
      "~#.~~##",
      "####~.~"
    ],
    "start": [
      1,
      4
    ],
    "goal": [
      2,
      0
    ],
    "switches": [],
    "initialMask": 0,
    "par": 19,
    "solution": [
      "up",
      "left",
      "up",
      "right",
      "down",
      "right",
      "right",
      "down",
      "left",
      "down",
      "right",
      "up",
      "up",
      "up",
      "left",
      "left",
      "down",
      "right",
      "up"
    ]
  },
  {
    "id": 9,
    "chapter": 2,
    "rows": [
      "####.#~.",
      ".###a#.#",
      ".###a###",
      "...#a.#.",
      ".~#~a###",
      ".###a###",
      "###~.#.#"
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      7,
      2
    ],
    "switches": [
      {
        "x": 2,
        "y": 1,
        "mask": 1,
        "hard": false
      }
    ],
    "initialMask": 0,
    "par": 18,
    "solution": [
      "right",
      "down",
      "left",
      "up",
      "right",
      "right",
      "up",
      "up",
      "up",
      "left",
      "down",
      "down",
      "right",
      "down",
      "right",
      "up",
      "right",
      "right"
    ]
  },
  {
    "id": 10,
    "chapter": 2,
    "rows": [
      "#.##a###",
      ".###.#.#",
      "~#.~..##",
      "###~.###",
      "###~a.##",
      "###.a###",
      ".###a###"
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      7,
      1
    ],
    "switches": [
      {
        "x": 3,
        "y": 6,
        "mask": 1,
        "hard": false
      }
    ],
    "initialMask": 0,
    "par": 22,
    "solution": [
      "up",
      "left",
      "down",
      "right",
      "down",
      "right",
      "left",
      "up",
      "up",
      "left",
      "up",
      "right",
      "down",
      "right",
      "right",
      "down",
      "right",
      "right",
      "up",
      "up",
      "right",
      "up"
    ]
  },
  {
    "id": 11,
    "chapter": 2,
    "rows": [
      "##.#a###",
      "##~.a#~.",
      "~#~#..##",
      "###..###",
      "###.a#..",
      ".###a~##",
      "#~##a###"
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      6,
      5
    ],
    "switches": [
      {
        "x": 1,
        "y": 0,
        "mask": 1,
        "hard": false
      }
    ],
    "initialMask": 0,
    "par": 22,
    "solution": [
      "up",
      "up",
      "up",
      "down",
      "down",
      "right",
      "down",
      "right",
      "down",
      "left",
      "up",
      "up",
      "up",
      "left",
      "left",
      "down",
      "right",
      "down",
      "down",
      "right",
      "right",
      "right"
    ]
  },
  {
    "id": 12,
    "chapter": 2,
    "rows": [
      "..##.~~#",
      "##~#.##~",
      "##~#a#.#",
      "#~##a#.#",
      ".##..###",
      "####.###",
      ".....###"
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      7,
      0
    ],
    "switches": [
      {
        "x": 2,
        "y": 0,
        "mask": 1,
        "hard": false
      }
    ],
    "initialMask": 0,
    "par": 23,
    "solution": [
      "up",
      "up",
      "right",
      "up",
      "up",
      "down",
      "left",
      "down",
      "right",
      "right",
      "right",
      "right",
      "down",
      "right",
      "down",
      "down",
      "left",
      "up",
      "right",
      "right",
      "up",
      "up",
      "up"
    ]
  },
  {
    "id": 13,
    "chapter": 3,
    "rows": [
      "#...a~.#",
      ".#.#...#",
      "###.a.##",
      "####a.##",
      "####a##~",
      "###.a###",
      "#....#.."
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      7,
      0
    ],
    "switches": [
      {
        "x": 0,
        "y": 6,
        "mask": 1,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 20,
    "solution": [
      "up",
      "left",
      "up",
      "right",
      "down",
      "left",
      "down",
      "down",
      "up",
      "right",
      "up",
      "right",
      "right",
      "down",
      "right",
      "right",
      "right",
      "up",
      "up",
      "up"
    ]
  },
  {
    "id": 14,
    "chapter": 3,
    "rows": [
      "#.##a##.",
      "#~##.#.#",
      "###.a#~#",
      "###.a###",
      "####..##",
      "##.#.###",
      "####.#~#"
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      5,
      2
    ],
    "switches": [
      {
        "x": 2,
        "y": 6,
        "mask": 1,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 23,
    "solution": [
      "up",
      "right",
      "up",
      "left",
      "down",
      "down",
      "down",
      "down",
      "right",
      "left",
      "up",
      "up",
      "up",
      "right",
      "up",
      "up",
      "right",
      "right",
      "down",
      "down",
      "right",
      "up",
      "left"
    ]
  },
  {
    "id": 15,
    "chapter": 3,
    "rows": [
      "##..a##.",
      "####a###",
      ".###.##~",
      "~###a...",
      "##.....~",
      "####a##.",
      "#.##a.##"
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      6,
      5
    ],
    "switches": [
      {
        "x": 0,
        "y": 1,
        "mask": 1,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 27,
    "solution": [
      "up",
      "up",
      "right",
      "up",
      "left",
      "down",
      "right",
      "right",
      "up",
      "left",
      "left",
      "right",
      "right",
      "down",
      "left",
      "left",
      "up",
      "right",
      "down",
      "left",
      "down",
      "left",
      "down",
      "right",
      "right",
      "right",
      "right"
    ]
  },
  {
    "id": 16,
    "chapter": 3,
    "rows": [
      "####a~.#",
      "~~~#.###",
      "#..#...#",
      "##~.a#~#",
      "##.#a##~",
      "####a.#.",
      "#~~#a###"
    ],
    "start": [
      1,
      5
    ],
    "goal": [
      6,
      4
    ],
    "switches": [
      {
        "x": 3,
        "y": 2,
        "mask": 1,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 29,
    "solution": [
      "up",
      "left",
      "up",
      "up",
      "right",
      "right",
      "right",
      "down",
      "up",
      "left",
      "left",
      "left",
      "down",
      "down",
      "right",
      "down",
      "right",
      "down",
      "right",
      "up",
      "up",
      "right",
      "down",
      "left",
      "down",
      "left",
      "up",
      "right",
      "right"
    ]
  },
  {
    "id": 17,
    "chapter": 4,
    "rows": [
      "#~#a#~b.#",
      "~#.a##b##",
      ".##....~#",
      "###a#..##",
      "###.#.b##",
      "~##...b##",
      ".##a##b.#",
      "###a##b##"
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      8,
      3
    ],
    "switches": [
      {
        "x": 1,
        "y": 3,
        "mask": 1,
        "hard": false
      },
      {
        "x": 5,
        "y": 6,
        "mask": 2,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 26,
    "solution": [
      "up",
      "up",
      "down",
      "right",
      "down",
      "right",
      "right",
      "left",
      "left",
      "up",
      "left",
      "up",
      "down",
      "left",
      "up",
      "right",
      "down",
      "down",
      "down",
      "right",
      "right",
      "right",
      "up",
      "right",
      "right",
      "up"
    ]
  },
  {
    "id": 18,
    "chapter": 4,
    "rows": [
      "###a...##",
      "##.a~.b##",
      "###a#.b##",
      ".##.##.##",
      "#~#a##b#.",
      "###a.#..#",
      "##.a##b#.",
      "###a##b~#"
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      8,
      7
    ],
    "switches": [
      {
        "x": 2,
        "y": 0,
        "mask": 1,
        "hard": false
      },
      {
        "x": 5,
        "y": 7,
        "mask": 2,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 36,
    "solution": [
      "up",
      "up",
      "up",
      "left",
      "up",
      "right",
      "left",
      "down",
      "right",
      "down",
      "down",
      "right",
      "right",
      "down",
      "right",
      "down",
      "left",
      "up",
      "up",
      "left",
      "down",
      "left",
      "down",
      "right",
      "up",
      "up",
      "right",
      "down",
      "left",
      "down",
      "down",
      "right",
      "right",
      "right",
      "right",
      "right"
    ]
  },
  {
    "id": 19,
    "chapter": 4,
    "rows": [
      "###a##b##",
      "###..#b#.",
      "#.#a##b..",
      "###.#..##",
      ".##a##b#.",
      ".##a##b##",
      "###.#~b..",
      "###a.#b#."
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      7,
      5
    ],
    "switches": [
      {
        "x": 2,
        "y": 5,
        "mask": 1,
        "hard": false
      },
      {
        "x": 5,
        "y": 2,
        "mask": 2,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 34,
    "solution": [
      "up",
      "right",
      "up",
      "up",
      "up",
      "left",
      "down",
      "right",
      "down",
      "down",
      "right",
      "down",
      "left",
      "up",
      "down",
      "up",
      "up",
      "right",
      "right",
      "left",
      "left",
      "down",
      "down",
      "up",
      "down",
      "right",
      "up",
      "right",
      "down",
      "left",
      "up",
      "right",
      "down",
      "right"
    ]
  },
  {
    "id": 20,
    "chapter": 4,
    "rows": [
      "#.~a#.b#~",
      "#.#a..b#.",
      "~~#a#~b#.",
      ".##a##b##",
      "###.#..#.",
      "##~a##b#.",
      "##.a##.#.",
      "###a~..##"
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      7,
      0
    ],
    "switches": [
      {
        "x": 2,
        "y": 3,
        "mask": 1,
        "hard": false
      },
      {
        "x": 4,
        "y": 4,
        "mask": 2,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 33,
    "solution": [
      "up",
      "right",
      "up",
      "up",
      "right",
      "down",
      "left",
      "down",
      "left",
      "down",
      "right",
      "up",
      "up",
      "right",
      "right",
      "right",
      "down",
      "up",
      "left",
      "left",
      "left",
      "down",
      "down",
      "left",
      "up",
      "right",
      "up",
      "right",
      "right",
      "right",
      "up",
      "right",
      "up"
    ]
  },
  {
    "id": 21,
    "chapter": 5,
    "rows": [
      "##.a##b##",
      "###.#....",
      "#.#a##b##",
      "#~#a#...#",
      "###a##b##",
      "###...b##",
      "##~....##",
      "###a##b##"
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      7,
      5
    ],
    "switches": [
      {
        "x": 0,
        "y": 5,
        "mask": 1,
        "hard": false
      },
      {
        "x": 4,
        "y": 0,
        "mask": 2,
        "hard": true
      },
      {
        "x": 4,
        "y": 3,
        "mask": 3,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 30,
    "solution": [
      "up",
      "left",
      "up",
      "right",
      "down",
      "right",
      "up",
      "right",
      "down",
      "left",
      "up",
      "right",
      "up",
      "up",
      "down",
      "down",
      "left",
      "down",
      "right",
      "right",
      "right",
      "down",
      "right",
      "up",
      "left",
      "down",
      "right",
      "down",
      "left",
      "up"
    ]
  },
  {
    "id": 22,
    "chapter": 5,
    "rows": [
      "~##.#.b#.",
      "#.#a.~b##",
      ".##...b##",
      "##~.##b#.",
      "###a##b~.",
      "#~#a.#b~~",
      ".#..##.#.",
      "###a~#b##"
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      8,
      7
    ],
    "switches": [
      {
        "x": 2,
        "y": 1,
        "mask": 1,
        "hard": false
      },
      {
        "x": 5,
        "y": 3,
        "mask": 2,
        "hard": true
      },
      {
        "x": 4,
        "y": 4,
        "mask": 3,
        "hard": false
      }
    ],
    "initialMask": 0,
    "par": 35,
    "solution": [
      "up",
      "left",
      "up",
      "right",
      "down",
      "down",
      "left",
      "up",
      "right",
      "right",
      "up",
      "up",
      "down",
      "down",
      "left",
      "left",
      "down",
      "right",
      "up",
      "right",
      "right",
      "up",
      "right",
      "down",
      "left",
      "up",
      "down",
      "up",
      "right",
      "down",
      "left",
      "down",
      "down",
      "right",
      "right"
    ]
  },
  {
    "id": 23,
    "chapter": 5,
    "rows": [
      "~#..##b.#",
      ".##.##b.#",
      "###a##b#.",
      "~.#.##.##",
      "#~#a##b##",
      "###a.#b.#",
      "##.a##b#.",
      "..#a#~b##"
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      8,
      7
    ],
    "switches": [
      {
        "x": 2,
        "y": 1,
        "mask": 1,
        "hard": false
      },
      {
        "x": 5,
        "y": 3,
        "mask": 2,
        "hard": true
      },
      {
        "x": 5,
        "y": 5,
        "mask": 3,
        "hard": true
      }
    ],
    "initialMask": 0,
    "par": 37,
    "solution": [
      "up",
      "right",
      "up",
      "up",
      "down",
      "down",
      "right",
      "down",
      "right",
      "down",
      "left",
      "up",
      "up",
      "left",
      "down",
      "right",
      "down",
      "right",
      "right",
      "up",
      "up",
      "left",
      "up",
      "right",
      "up",
      "up",
      "left",
      "down",
      "right",
      "down",
      "up",
      "down",
      "down",
      "down",
      "right",
      "down",
      "right"
    ]
  },
  {
    "id": 24,
    "chapter": 5,
    "rows": [
      "###..~b#.",
      "#.#a##.#~",
      "~#.a##b#.",
      ".##a#.b##",
      "#~.a#~..#",
      "###.##..#",
      ".##a#...#",
      ".##a##b##"
    ],
    "start": [
      1,
      6
    ],
    "goal": [
      8,
      4
    ],
    "switches": [
      {
        "x": 1,
        "y": 3,
        "mask": 1,
        "hard": false
      },
      {
        "x": 4,
        "y": 2,
        "mask": 2,
        "hard": true
      },
      {
        "x": 5,
        "y": 1,
        "mask": 3,
        "hard": false
      }
    ],
    "initialMask": 0,
    "par": 44,
    "solution": [
      "up",
      "up",
      "down",
      "down",
      "right",
      "down",
      "right",
      "up",
      "up",
      "up",
      "left",
      "up",
      "right",
      "down",
      "up",
      "down",
      "left",
      "down",
      "right",
      "up",
      "down",
      "left",
      "up",
      "right",
      "up",
      "down",
      "up",
      "left",
      "down",
      "right",
      "down",
      "down",
      "down",
      "left",
      "left",
      "up",
      "right",
      "down",
      "right",
      "right",
      "right",
      "right",
      "up",
      "up"
    ]
  }
];
  if (typeof module === "object" && module.exports) module.exports = levels;
  else root.RollingBlockLevels = levels;
})(typeof globalThis !== "undefined" ? globalThis : this);
