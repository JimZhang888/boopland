/* Six pages of six puzzles. # is a pebble, a/b/c are peach, mint and honey.
   Each target is the shortest path from the initial position. */
Cling.levels = [
  // First steps. The final page entry is the original six-move notebook puzzle.
  [2, 'a..a/..#./.b.b'],
  [3, 'a.../..#./.a../b..b'],
  [4, 'a..b/..../a.#./.b..'],
  [4, 'a..b/..#./.a../b..b'],
  [5, '.b.a/a.#./..../b...'],
  [6, 'a..#./b#.a./a...#/...b.'],

  // Bracing one jelly against another.
  [6, 'a.#./...b/b#.a/....'],
  [7, 'b.a./.#.b/.a#./..a.'],
  [7, '.aba./#...#/.#.#./a...b'],
  [8, '..#ba/...ab/..#b./#a..#'],
  [8, '..b.#/aa#../#.ba#/b.#..'],
  [9, '..#.b/.#.#b/b.a.a/a###.'],

  // Three flavours. Keep the last pair aligned while joining the others.
  [7, '...b/a#bc/..#a/c...'],
  [8, '.#ca/b.b#/#.a./..#c'],
  [9, '..#a/#c../.ac#/b#b.'],
  [9, 'c#../a..#/cb#./#ab.'],
  [10, '.b#ac/..#a./#..c#/..bc.'],
  [11, '..cc./a#b#a/.#.#c/#..b#'],

  // Long pieces, narrow passages.
  [10, '..b../a#.#./a..#a/b#ba#'],
  [11, 'a..ab/a###a/b...b/.#..#'],
  [11, 'aa#../#..b#/##a##/b..b./a###.'],
  [12, 'bab../.#b.#/a#b.#/a#.a.'],
  [13, 'b.#..b/#.ba#./.#.b#a/...#aa'],
  [14, '.b#.a/#..b#/..#ba/.b.../a#.#a'],

  // Chain reactions and simultaneous contacts.
  [11, 'aa#../b.#b./#.c.#/bc.a.'],
  [12, '#.a.#/.#a#b/.ab../c.#cb'],
  [13, 'c#c../...#a/b#a#a/b#.b.'],
  [13, 'b.#../#aab#/..#../#c.c#/.c...'],
  [14, 'bb..b/.###./.acc./a#.#a'],
  [15, 'ac..a/b##.a/b.c#./.#..c/b.##.'],

  // Timing the first merge.
  [15, '.a.#b/b#b../.#c#c/aa.#c'],
  [16, 'a#..#c/b..#c./a#..#b/a.#.ba'],
  [17, '.#cb./ab.#b/a#.#a/..c#./.#c.a'],
  [18, 'ba#../b.#.b/#c..#/ac.a.'],
  [21, 'b.#.a/..#.c/#.b.#/aab.c'],
  [24, '..#../.b#.b/#.a.#/ccac.']
].map(([target, pattern]) => ({target, rows:pattern.split('/')}));

// Moved one pebble on three otherwise impossible ice boards. Distances are
// computed and verified by breadth-first search, independent of classic goals.
Cling.ice = [1,2,2,2,2,6,4,13,3,9,6,5,9,7,9,8,7,8,16,7,11,12,9,10,7,11,10,11,9,17,12,12,15,13,34,19]
  .map((target,i)=>{
    const patch = {12:'...b/a#bc/#..a/c...',18:'..b.#/a#.../a..#a/b#ba#',34:'b##.a/..#.c/..b.#/aab.c'};
    return {target, rows:patch[i]?.split('/')??Cling.levels[i].rows};
  });

