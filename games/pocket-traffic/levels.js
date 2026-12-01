/* 99 distinct parking puzzles. IDs p01–p30 preserve the original boards. Extension seed: 0x99c7e715. */
(function(root){
  const levels = [
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 2
      }
    ],
    "optimal": 3,
    "solution": [
      {
        "id": "A",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 65,
    "id": "p01",
    "chapter": 0
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 4,
    "solution": [
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 4,
        "dy": 0
      }
    ],
    "searchStates": 1270,
    "id": "p02",
    "chapter": 0
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 4,
    "solution": [
      {
        "id": "A",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 987,
    "id": "p03",
    "chapter": 0
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1
      }
    ],
    "optimal": 5,
    "solution": [
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 1602,
    "id": "p04",
    "chapter": 0
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 5,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 491,
    "id": "p05",
    "chapter": 0
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 0
      }
    ],
    "optimal": 6,
    "solution": [
      {
        "id": "C",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 5364,
    "id": "p06",
    "chapter": 0
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 1,
        "length": 3,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 7,
    "solution": [
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 766,
    "id": "p07",
    "chapter": 1
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 1
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 1
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      }
    ],
    "optimal": 7,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "A",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 2622,
    "id": "p08",
    "chapter": 1
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 3
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 8,
    "solution": [
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 3767,
    "id": "p09",
    "chapter": 1
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 0
      }
    ],
    "optimal": 8,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 15417,
    "id": "p10",
    "chapter": 1
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3
      }
    ],
    "optimal": 9,
    "solution": [
      {
        "id": "A",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 3288,
    "id": "p11",
    "chapter": 1
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 4
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 3
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 10,
    "solution": [
      {
        "id": "A",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "H",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "B",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 14025,
    "id": "p12",
    "chapter": 1
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 10,
    "solution": [
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "A",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 1691,
    "id": "p13",
    "chapter": 2
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 3,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 0
      }
    ],
    "optimal": 11,
    "solution": [
      {
        "id": "C",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      }
    ],
    "searchStates": 1119,
    "id": "p14",
    "chapter": 2
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 11,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "I",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 2657,
    "id": "p15",
    "chapter": 2
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 12,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 8932,
    "id": "p16",
    "chapter": 2
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 13,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "L",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 5222,
    "id": "p17",
    "chapter": 2
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 2
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 14,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "H",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 21670,
    "id": "p18",
    "chapter": 2
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 0
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      }
    ],
    "optimal": 14,
    "solution": [
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 2083,
    "id": "p19",
    "chapter": 3
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 3,
        "position": 0
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 15,
    "solution": [
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 21680,
    "id": "p20",
    "chapter": 3
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 16,
    "solution": [
      {
        "id": "A",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "B",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "B",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 4278,
    "id": "p21",
    "chapter": 3
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 17,
    "solution": [
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "A",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "C",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 1569,
    "id": "p22",
    "chapter": 3
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 3,
        "position": 0
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      }
    ],
    "optimal": 18,
    "solution": [
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "C",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 8772,
    "id": "p23",
    "chapter": 3
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      }
    ],
    "optimal": 19,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 21777,
    "id": "p24",
    "chapter": 3
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 20,
    "solution": [
      {
        "id": "A",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "L",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      }
    ],
    "searchStates": 6809,
    "id": "p25",
    "chapter": 4
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 1
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      }
    ],
    "optimal": 20,
    "solution": [
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "D",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "F",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 2211,
    "id": "p26",
    "chapter": 4
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "M",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 21,
    "solution": [
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "L",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 5815,
    "id": "p27",
    "chapter": 4
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 22,
    "solution": [
      {
        "id": "E",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 4,
        "dy": 0
      }
    ],
    "searchStates": 17321,
    "id": "p28",
    "chapter": 4
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "M",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "B",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "B",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 11799,
    "id": "p29",
    "chapter": 4
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 981,
    "id": "p30",
    "chapter": 4
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "M",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 4820,
    "componentStates": 7487,
    "id": "p31",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2,
        "id": "A"
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4,
        "id": "B"
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 1,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "I"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 16651,
    "componentStates": 20221,
    "id": "p32",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "F",
        "dx": 4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 11153,
    "componentStates": 17616,
    "id": "p33",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4,
        "id": "G"
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "K"
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 18353,
    "componentStates": 27101,
    "id": "p34",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 2485,
    "componentStates": 4207,
    "id": "p35",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "J"
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "F",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 5688,
    "componentStates": 5865,
    "id": "p36",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 2467,
    "componentStates": 19316,
    "id": "p37",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 2,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 23,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 1262,
    "componentStates": 2450,
    "id": "p38",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1,
        "id": "K"
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 2964,
    "componentStates": 6261,
    "id": "p39",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 3504,
    "componentStates": 5288,
    "id": "p40",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 8862,
    "componentStates": 11111,
    "id": "p41",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 15975,
    "componentStates": 20164,
    "id": "p42",
    "chapter": 5
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 2,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 5020,
    "componentStates": 10284,
    "id": "p43",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 3
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 13864,
    "componentStates": 17211,
    "id": "p44",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "E",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 4,
        "dy": 0
      }
    ],
    "searchStates": 4797,
    "componentStates": 8414,
    "id": "p45",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 2,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 3808,
    "componentStates": 7348,
    "id": "p46",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "K"
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 9445,
    "componentStates": 9489,
    "id": "p47",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "K"
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      }
    ],
    "searchStates": 12481,
    "componentStates": 14394,
    "id": "p48",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      }
    ],
    "searchStates": 4285,
    "componentStates": 5158,
    "id": "p49",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 24,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 8777,
    "componentStates": 16185,
    "id": "p50",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0,
        "id": "A"
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2,
        "id": "B"
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 2,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "L"
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 5164,
    "componentStates": 9774,
    "id": "p51",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 4,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 11935,
    "componentStates": 27787,
    "id": "p52",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 9267,
    "componentStates": 21961,
    "id": "p53",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 8364,
    "componentStates": 12866,
    "id": "p54",
    "chapter": 6
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 0,
        "id": "K"
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 4405,
    "componentStates": 6402,
    "id": "p55",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1,
        "id": "C"
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0,
        "id": "I"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3,
        "id": "J"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4,
        "id": "K"
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 5444,
    "componentStates": 7242,
    "id": "p56",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2,
        "id": "B"
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 2,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4,
        "id": "K"
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "M"
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 935,
    "componentStates": 1151,
    "id": "p57",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 25,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 7523,
    "componentStates": 14798,
    "id": "p58",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 1,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 3555,
    "componentStates": 6648,
    "id": "p59",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1,
        "id": "K"
      },
      {
        "id": "L",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "M"
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 5961,
    "componentStates": 13461,
    "id": "p60",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 3803,
    "componentStates": 5238,
    "id": "p61",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1,
        "id": "I"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "L"
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 3709,
    "componentStates": 4475,
    "id": "p62",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 1
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 4325,
    "componentStates": 6922,
    "id": "p63",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 1,
        "id": "E"
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 3,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4,
        "id": "I"
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "L"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 1,
        "id": "M"
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "M",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "L",
        "dx": 4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "L",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 4828,
    "componentStates": 8000,
    "id": "p64",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 0,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 8510,
    "componentStates": 13530,
    "id": "p65",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 2,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0,
        "id": "G"
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "J"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "K"
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "B",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "C",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 4,
        "dy": 0
      }
    ],
    "searchStates": 7303,
    "componentStates": 13381,
    "id": "p66",
    "chapter": 7
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 1,
        "id": "D"
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 3,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3,
        "id": "L"
      }
    ],
    "optimal": 26,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      }
    ],
    "searchStates": 7844,
    "componentStates": 9004,
    "id": "p67",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1,
        "id": "I"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "L"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "M"
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 849,
    "componentStates": 1169,
    "id": "p68",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "K"
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 4749,
    "componentStates": 7002,
    "id": "p69",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 3,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 1,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "L"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "M"
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 531,
    "componentStates": 790,
    "id": "p70",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 14039,
    "componentStates": 24943,
    "id": "p71",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "C",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 5127,
    "componentStates": 7038,
    "id": "p72",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3,
        "id": "J"
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 1748,
    "componentStates": 2482,
    "id": "p73",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "J"
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 527,
    "componentStates": 692,
    "id": "p74",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 4,
        "id": "A"
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3,
        "id": "B"
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 3,
        "position": 0,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "E",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 4,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 2466,
    "componentStates": 10219,
    "id": "p75",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "I"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 3,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 10868,
    "componentStates": 13493,
    "id": "p76",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "L"
      }
    ],
    "optimal": 27,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      }
    ],
    "searchStates": 19837,
    "componentStates": 25821,
    "id": "p77",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 1,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 28,
    "solution": [
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 9805,
    "componentStates": 14983,
    "id": "p78",
    "chapter": 8
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "J"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      }
    ],
    "optimal": 28,
    "solution": [
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 1361,
    "componentStates": 1806,
    "id": "p79",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      }
    ],
    "optimal": 28,
    "solution": [
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 4312,
    "componentStates": 5500,
    "id": "p80",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2,
        "id": "H"
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      }
    ],
    "optimal": 28,
    "solution": [
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 8038,
    "componentStates": 13164,
    "id": "p81",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "L"
      }
    ],
    "optimal": 29,
    "solution": [
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 10992,
    "componentStates": 17957,
    "id": "p82",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "L"
      }
    ],
    "optimal": 29,
    "solution": [
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 3037,
    "componentStates": 5246,
    "id": "p83",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3
      }
    ],
    "optimal": 29,
    "solution": [
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 2278,
    "componentStates": 2780,
    "id": "p84",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "B"
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2
      }
    ],
    "optimal": 29,
    "solution": [
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      }
    ],
    "searchStates": 2117,
    "componentStates": 2851,
    "id": "p85",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 2
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 30,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 8132,
    "componentStates": 21007,
    "id": "p86",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 30,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 5671,
    "componentStates": 8524,
    "id": "p87",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 3,
        "position": 0,
        "id": "J"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3,
        "id": "L"
      }
    ],
    "optimal": 30,
    "solution": [
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 605,
    "componentStates": 752,
    "id": "p88",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0,
        "id": "A"
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 3,
        "position": 1,
        "id": "B"
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 1,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 3
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 1,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 30,
    "solution": [
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 4051,
    "componentStates": 18572,
    "id": "p89",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 1
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4,
        "id": "J"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "L"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "M"
      }
    ],
    "optimal": 31,
    "solution": [
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 2525,
    "componentStates": 4376,
    "id": "p90",
    "chapter": 9
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 2,
        "id": "H"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      }
    ],
    "optimal": 31,
    "solution": [
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 15672,
    "componentStates": 21071,
    "id": "p91",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 3,
        "id": "H"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 4
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "L"
      }
    ],
    "optimal": 31,
    "solution": [
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "F",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 4305,
    "componentStates": 6262,
    "id": "p92",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 1,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1,
        "id": "C"
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 3,
        "position": 1
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 3,
        "length": 3,
        "position": 0
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 4,
        "length": 3,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 0,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "J"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4,
        "id": "K"
      }
    ],
    "optimal": 31,
    "solution": [
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": 4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 3966,
    "componentStates": 4711,
    "id": "p93",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 3
      },
      {
        "id": "B",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 1
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 1,
        "length": 2,
        "position": 0,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 4
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2,
        "id": "H"
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 3,
        "id": "I"
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 3,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "L"
      }
    ],
    "optimal": 32,
    "solution": [
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 4,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "K",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 6,
        "dy": 0
      }
    ],
    "searchStates": 15424,
    "componentStates": 23835,
    "id": "p94",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3,
        "id": "G"
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 3
      }
    ],
    "optimal": 33,
    "solution": [
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "K",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "K",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 4277,
    "componentStates": 6123,
    "id": "p95",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3,
        "id": "C"
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 3,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2,
        "id": "G"
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4,
        "id": "I"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "J"
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2,
        "id": "K"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "L"
      },
      {
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 2,
        "id": "M"
      }
    ],
    "optimal": 34,
    "solution": [
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "F",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "M",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 4529,
    "componentStates": 6011,
    "id": "p96",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 4,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3,
        "id": "F"
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "H",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "J"
      },
      {
        "id": "K",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 2
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 35,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "K",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "D",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "I",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "F",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "H",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "J",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "I",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 17295,
    "componentStates": 23811,
    "id": "p97",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 3,
        "id": "A"
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 0
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "id": "D",
        "axis": "h",
        "lane": 1,
        "length": 2,
        "position": 0
      },
      {
        "axis": "h",
        "lane": 1,
        "length": 3,
        "position": 2,
        "id": "E"
      },
      {
        "id": "F",
        "axis": "v",
        "lane": 2,
        "length": 2,
        "position": 2
      },
      {
        "id": "G",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "id": "H",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 2
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 2
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 4,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0,
        "id": "K"
      },
      {
        "id": "L",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 1
      },
      {
        "id": "M",
        "axis": "v",
        "lane": 5,
        "length": 2,
        "position": 4
      }
    ],
    "optimal": 36,
    "solution": [
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "G",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "K",
        "dx": 2,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -4
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "I",
        "dx": -3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "H",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "L",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 2911,
    "componentStates": 3904,
    "id": "p98",
    "chapter": 10
  },
  {
    "vehicles": [
      {
        "id": "X",
        "axis": "h",
        "lane": 2,
        "length": 2,
        "position": 0
      },
      {
        "id": "A",
        "axis": "h",
        "lane": 0,
        "length": 2,
        "position": 0
      },
      {
        "id": "B",
        "axis": "h",
        "lane": 0,
        "length": 3,
        "position": 3
      },
      {
        "id": "C",
        "axis": "v",
        "lane": 0,
        "length": 2,
        "position": 3
      },
      {
        "axis": "v",
        "lane": 2,
        "length": 3,
        "position": 0,
        "id": "D"
      },
      {
        "id": "E",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 1
      },
      {
        "id": "F",
        "axis": "h",
        "lane": 3,
        "length": 2,
        "position": 3
      },
      {
        "id": "G",
        "axis": "v",
        "lane": 3,
        "length": 2,
        "position": 4
      },
      {
        "axis": "h",
        "lane": 4,
        "length": 2,
        "position": 1,
        "id": "H"
      },
      {
        "id": "I",
        "axis": "h",
        "lane": 5,
        "length": 2,
        "position": 0
      },
      {
        "id": "J",
        "axis": "v",
        "lane": 5,
        "length": 3,
        "position": 1
      }
    ],
    "optimal": 46,
    "solution": [
      {
        "id": "I",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "I",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 3,
        "dy": 0
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "E",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": -2,
        "dy": 0
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": -3
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "B",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "A",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "X",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": -2
      },
      {
        "id": "H",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "I",
        "dx": -4,
        "dy": 0
      },
      {
        "id": "D",
        "dx": 0,
        "dy": 2
      },
      {
        "id": "X",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "C",
        "dx": 0,
        "dy": 1
      },
      {
        "id": "A",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "B",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": -1
      },
      {
        "id": "F",
        "dx": 1,
        "dy": 0
      },
      {
        "id": "G",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "F",
        "dx": -1,
        "dy": 0
      },
      {
        "id": "J",
        "dx": 0,
        "dy": 3
      },
      {
        "id": "X",
        "dx": 5,
        "dy": 0
      }
    ],
    "searchStates": 1008,
    "componentStates": 1328,
    "id": "p99",
    "chapter": 10
  }
];
  if(typeof module==='object'&&module.exports)module.exports=levels;else root.PocketTrafficLevels=levels;
})(typeof globalThis!=='undefined'?globalThis:this);
