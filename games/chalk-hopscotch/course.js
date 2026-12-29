/* Rows read upwards from the starting line. Lowercase l/r shift a double,
   angle brackets shift a single. Left and right are always screen-relative. */
(() => {
  'use strict';
  const patterns = [
    'SDSDSD', 'SD<D>S', 'S<DD>S', 'SD>>D<S',
    'SDDSDSD', 'S<lSr>S', 'SlDrSDSD', 'SDr>S<lD',
    'S<l>r<DS', 'SD<Sr>SD<', 'Sl<Dr>SDS', 'SD>rS<lDS'
  ];
  const courses = patterns.map((pattern, id) => {
    let num = 0;
    const rows = [...pattern].map(c => ({
      offset: ({'<': -.48, '>': .48, l: -.29, r: .29})[c] || 0,
      cells: /[Dlr]/.test(c) ? [++num, ++num] : [++num]
    }));
    const bags = rows.slice(1,-1).filter(row => row.cells.length === 2).flatMap(row => row.cells);
    // Finish at the first square. The turn at the summit is part of landing.
    const way = [...rows.keys()];
    way.push(...way.slice(0,-1).reverse());
    const goals = [1.15 - id*.047, .78 - id*.031].map(pace => Math.round(pace * way.length * 10) * 100);
    return {id, chapter: Math.floor(id/4), rows, bags, way, goals};
  });

  // Each bit represents one chalk mark. Keep the drawing for retries and
  // both runners, and flip it only after the turn, never on the bag row.
  function markings(course, previous=0) {
    const singles = course.rows.filter(row => row.cells.length === 1).length;
    const limit = (1 << singles) - 2;
    const index = 1 + Math.floor(Math.random() * limit);
    return index === previous ? index % limit + 1 : index;
  }
  function step(course, bag, k, marks=0) {
    const index = course.way[k];
    if (index === undefined) return null;
    const {cells} = course.rows[index];
    const blocked = cells.includes(bag);
    const back = k >= course.rows.length;
    let need = cells.length === 1 ? 'one' : !blocked ? 'both' : bag === cells[0] ? 'right' : 'left';
    const marked = !!marks && need === 'one';
    if (marked) {
      const bit = course.rows.slice(0,index).filter(r => r.cells.length === 1).length;
      need = !!(marks & (1 << bit)) !== back ? 'right' : 'left';
    }
    return {index, cells, blocked, need, marked, back, pickup: blocked && back, turn: k === course.rows.length - 1};
  }
  function rating(course, ms) {
    return !ms ? 0 : ms <= course.goals[1] ? 3 : ms <= course.goals[0] ? 2 : 1;
  }
  function round(id, bag = 0, marks = 0) {
    const route = courses[id];
    const row = route.rows.findIndex(r => r.cells.includes(bag));
    return {
      id, bag, marks, k: 0, foot: '', miss: '', ms: 0, phase: bag ? 'play' : 'toss',
      pickupAt: route.way.length - row, record: false
    };
  }
  function land(run, foot) {
    if (run.phase !== 'play') return;
    const course = courses[run.id];
    if (!['left','right','both'].includes(foot)) return;
    const goal = step(course, run.bag, run.k, run.marks);
    if (goal.need === 'one' ? foot === 'both' : foot !== goal.need) {
      run.miss = foot;
      run.phase = 'lost';
    } else {
      run.foot = foot;
      if (++run.k === course.way.length) run.phase = 'won';
    }
    return goal;
  }
  function winner(a, b) {
    if (a.k !== b.k) return a.k > b.k ? 1 : 2;
    if (a.phase === 'won' && a.ms !== b.ms) return a.ms < b.ms ? 1 : 2;
    return 0;
  }
  function valid(run) {
    if (!run || !Number.isInteger(run.id) || !courses[run.id]) return false;
    const c = courses[run.id];
    if (run.marks !== undefined && (!Number.isInteger(run.marks) || run.marks < 0 ||
        run.marks >= (1 << c.rows.filter(row => row.cells.length === 1).length) - 1)) return false;
    if (!Number.isInteger(run.k) || run.k < 0 || run.k > c.way.length ||
        !Number.isSafeInteger(run.ms) || run.ms < 0) return false;
    if (run.phase === 'toss') return run.bag === 0 && !run.k;
    if (!c.bags.includes(run.bag) || !['play','won','lost'].includes(run.phase) ||
        (run.phase === 'won') !== (run.k === c.way.length)) return false;
    const feet = ['left','right','both'];
    return (!run.k || feet.includes(run.foot)) && (run.phase !== 'lost' || feet.includes(run.miss));
  }
  window.Hop = {courses, step, rating, round, land, winner, valid, markings};
})();
