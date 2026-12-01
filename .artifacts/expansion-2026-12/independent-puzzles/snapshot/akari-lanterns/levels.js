/* 24 original, seeded, independently verified unique Akari puzzles. */
(function(root){
  const levels=[
  {
    "id": "lantern-01",
    "chapter": 0,
    "rows": [
      "00#.2",
      ".....",
      ".....",
      "#..#.",
      "..3.."
    ],
    "solution": [
      3,
      9,
      10,
      17,
      21,
      23
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-02",
    "chapter": 0,
    "rows": [
      ".0...",
      "...1.",
      ".1.1.",
      ".#...",
      "#..1."
    ],
    "solution": [
      4,
      7,
      10,
      18,
      21
    ],
    "verificationNodes": 3
  },
  {
    "id": "lantern-03",
    "chapter": 0,
    "rows": [
      "...10",
      "..1..",
      ".....",
      "...12",
      "0##.."
    ],
    "solution": [
      1,
      5,
      8,
      14,
      17,
      24
    ],
    "verificationNodes": 3
  },
  {
    "id": "lantern-04",
    "chapter": 0,
    "rows": [
      "0....",
      "...4.",
      "..3.2",
      ".....",
      "...1."
    ],
    "solution": [
      3,
      7,
      9,
      10,
      13,
      17,
      21,
      24
    ],
    "verificationNodes": 7
  },
  {
    "id": "lantern-05",
    "chapter": 0,
    "rows": [
      ".....",
      "0..3.",
      "1.2..",
      "..0..",
      "....."
    ],
    "solution": [
      3,
      7,
      13,
      15,
      19,
      21
    ],
    "verificationNodes": 9
  },
  {
    "id": "lantern-06",
    "chapter": 0,
    "rows": [
      "0....",
      "...1.",
      ".2#..",
      "..11.",
      "....#"
    ],
    "solution": [
      4,
      6,
      13,
      16,
      20
    ],
    "verificationNodes": 17
  },
  {
    "id": "lantern-07",
    "chapter": 1,
    "rows": [
      "....#0",
      "0.....",
      ".....#",
      ".0.3.#",
      ".0..##",
      "...###"
    ],
    "solution": [
      1,
      8,
      15,
      22,
      27,
      30
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-08",
    "chapter": 1,
    "rows": [
      ".1###.",
      "#..##.",
      "...#2.",
      "...3.#",
      "......",
      "..0..."
    ],
    "solution": [
      0,
      13,
      17,
      20,
      22,
      27,
      30,
      35
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-09",
    "chapter": 1,
    "rows": [
      "...###",
      "...#.#",
      "0.....",
      "#..2.1",
      "......",
      "..02.."
    ],
    "solution": [
      0,
      7,
      17,
      20,
      27,
      30,
      34
    ],
    "verificationNodes": 3
  },
  {
    "id": "lantern-10",
    "chapter": 1,
    "rows": [
      "#..#..",
      "..3#..",
      "....#0",
      "...2..",
      "....2.",
      ".0###."
    ],
    "solution": [
      2,
      5,
      7,
      10,
      14,
      18,
      22,
      27,
      35
    ],
    "verificationNodes": 3
  },
  {
    "id": "lantern-11",
    "chapter": 1,
    "rows": [
      "#..00.",
      "#.....",
      "1.1...",
      "...#.#",
      "...1#.",
      "....0#"
    ],
    "solution": [
      8,
      17,
      18,
      22,
      26,
      29,
      31
    ],
    "verificationNodes": 5
  },
  {
    "id": "lantern-12",
    "chapter": 1,
    "rows": [
      "....#.",
      ".....#",
      ".2...1",
      ".1#...",
      "..1...",
      "...#1#"
    ],
    "solution": [
      3,
      5,
      7,
      14,
      23,
      25,
      28,
      30
    ],
    "verificationNodes": 21
  },
  {
    "id": "lantern-13",
    "chapter": 2,
    "rows": [
      "..2#.#.",
      "......#",
      "#.#....",
      "..#2..#",
      "..#....",
      "...0..1",
      "1#...#."
    ],
    "solution": [
      1,
      6,
      9,
      17,
      25,
      33,
      35,
      44,
      48
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-14",
    "chapter": 2,
    "rows": [
      ".2.##..",
      ".#....#",
      "..#0..#",
      "#.....#",
      ".0....2",
      "...1...",
      ".....#."
    ],
    "solution": [
      0,
      2,
      6,
      11,
      15,
      23,
      33,
      35,
      41,
      45
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-15",
    "chapter": 2,
    "rows": [
      "00#.#..",
      ".....#.",
      ".#..#..",
      "##...1#",
      ".3..#2.",
      "....1..",
      "......."
    ],
    "solution": [
      5,
      11,
      14,
      20,
      25,
      28,
      30,
      34,
      36,
      40,
      45
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-16",
    "chapter": 2,
    "rows": [
      "1.#...1",
      ".......",
      "....###",
      "#...#..",
      "#.3#..0",
      ".....#.",
      "..2..#."
    ],
    "solution": [
      5,
      7,
      17,
      23,
      26,
      29,
      32,
      37,
      42,
      45,
      48
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-17",
    "chapter": 2,
    "rows": [
      ".....1.",
      ".0.#...",
      ".......",
      "......#",
      ".21..1.",
      "..1..1.",
      "#....1."
    ],
    "solution": [
      3,
      6,
      16,
      26,
      28,
      31,
      36,
      41,
      46
    ],
    "verificationNodes": 15
  },
  {
    "id": "lantern-18",
    "chapter": 2,
    "rows": [
      "1..1...",
      ".2....#",
      ".......",
      ".1....2",
      "..2..#.",
      "#1.....",
      "#......"
    ],
    "solution": [
      1,
      4,
      9,
      14,
      26,
      29,
      31,
      34,
      40,
      44
    ],
    "verificationNodes": 51
  },
  {
    "id": "lantern-19",
    "chapter": 3,
    "rows": [
      "..1#..#.",
      "#.......",
      "#.....1.",
      "...21...",
      ".1...1.2",
      ".#..###.",
      "........",
      ".#....3."
    ],
    "solution": [
      1,
      5,
      14,
      20,
      26,
      31,
      32,
      35,
      38,
      54,
      61,
      63
    ],
    "verificationNodes": 1
  },
  {
    "id": "lantern-20",
    "chapter": 3,
    "rows": [
      "...3..#.",
      "#...###.",
      "#.......",
      "#.#0....",
      "0..0.#..",
      "0...11..",
      ".....1..",
      "0.....1."
    ],
    "solution": [
      2,
      4,
      11,
      20,
      25,
      29,
      42,
      46,
      52,
      59,
      63
    ],
    "verificationNodes": 3
  },
  {
    "id": "lantern-21",
    "chapter": 3,
    "rows": [
      ".2.2.1.0",
      "........",
      "#.......",
      ".1#1.0.0",
      "#.1..#.1",
      "#...#...",
      "......0.",
      "...1...."
    ],
    "solution": [
      0,
      2,
      4,
      14,
      19,
      24,
      42,
      47,
      51,
      57,
      61
    ],
    "verificationNodes": 13
  },
  {
    "id": "lantern-22",
    "chapter": 3,
    "rows": [
      "#...1...",
      "....#...",
      "...2#.2.",
      ".....#.#",
      "3..#...#",
      "..#.#.3.",
      "#..3....",
      ".......0"
    ],
    "solution": [
      5,
      11,
      14,
      18,
      23,
      24,
      33,
      38,
      40,
      43,
      45,
      47,
      50,
      52,
      56
    ],
    "verificationNodes": 13
  },
  {
    "id": "lantern-23",
    "chapter": 3,
    "rows": [
      "1.......",
      ".....1..",
      "..1....1",
      ".#...0.#",
      "#.#.#...",
      "#2..1...",
      "##..#..1",
      "##..#..."
    ],
    "solution": [
      5,
      8,
      15,
      17,
      20,
      27,
      33,
      38,
      42,
      45,
      63
    ],
    "verificationNodes": 15
  },
  {
    "id": "lantern-24",
    "chapter": 3,
    "rows": [
      ".1..#...",
      ".......0",
      "01..1..1",
      "..2.....",
      ".....#1.",
      "..1...0#",
      ".2...#..",
      "#...0..."
    ],
    "solution": [
      0,
      5,
      12,
      18,
      22,
      27,
      33,
      39,
      40,
      44,
      50,
      55,
      57,
      62
    ],
    "verificationNodes": 23
  }
];
  if(typeof module === "object" && module.exports) module.exports=levels;
  else root.AkariLevels=levels;
})(typeof globalThis !== "undefined" ? globalThis : this);
