/* 30 authored boards, seeded source: 0x50c7e715. One slide = one move, including exit. */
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
  }
];
  if(typeof module==='object'&&module.exports)module.exports=levels;else root.PocketTrafficLevels=levels;
})(typeof globalThis!=='undefined'?globalThis:this);
