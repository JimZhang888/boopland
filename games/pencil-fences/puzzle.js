/* Grid topology and fence rules, shared by the game and its puzzle checks. */
'use strict';
const PencilFences = (() => {
  const EMPTY = 0, FENCE = 1, CROSS = 2;

  function build(rows) {
    const height = rows.length, width = rows[0].length;
    const edges = [], cells = [], vertices = Array.from({ length: (width + 1) * (height + 1) }, () => []);
    const stride = width + 1;
    function edge(horizontal, row, col) {
      const from = row * stride + col, to = from + (horizontal ? 1 : stride);
      const id = edges.length;
      edges.push({ horizontal, row, col, from, to });
      vertices[from].push(id);
      vertices[to].push(id);
    }
    for (let r = 0; r <= height; r++) {
      for (let c = 0; c < width; c++) edge(true, r, c);
    }
    const verticalStart = edges.length;
    for (let r = 0; r < height; r++) {
      for (let c = 0; c <= width; c++) edge(false, r, c);
    }
    rows.forEach((line, row) => Array.from(line).forEach((char, col) => {
      const top = row * width + col, left = verticalStart + row * stride + col;
      cells.push({ row, col, clue: char === '.' ? null : Number(char), edges: [top, left + 1, top + width, left] });
    }));
    const rules = [];
    cells.forEach(({ edges: ids, clue }, cell) => {
      if (clue !== null) rules.push({ ids, clue, cell });
    });
    vertices.forEach((ids, vertex) => rules.push({ ids, vertex }));
    return { width, height, edges, vertices, cells, rules };
  }

  function inspect(board, marks) {
    const badCells = new Set(), badVertices = new Set(), badEdges = new Set(), issues = new Set();
    let matched = 0, clues = 0;
    board.cells.forEach((cell, id) => {
      if (cell.clue === null) return;
      clues++;
      const fences = cell.edges.filter(i => marks[i] === FENCE).length;
      const available = cell.edges.filter(i => marks[i] === EMPTY).length;
      if (fences === cell.clue) matched++;
      if (fences > cell.clue || fences + available < cell.clue) {
        badCells.add(id);
        issues.add(fences > cell.clue ? 'tooMany' : 'tooFew');
      }
    });
    const active = board.vertices.map(list => list.filter(i => marks[i] === FENCE));
    active.forEach((links, v) => {
      if (links.length > 2 || (links.length === 1 && !board.vertices[v].some(i => marks[i] === EMPTY))) {
        badVertices.add(v);
        issues.add(links.length > 2 ? 'branch' : 'deadEnd');
      }
    });
    const unseen = new Set();
    marks.forEach((mark, id) => { if (mark === FENCE) unseen.add(id); });
    const fenceCount = unseen.size, groups = [];
    while (unseen.size) {
      const first = unseen.values().next().value, stack = [first], members = [];
      unseen.delete(first);
      let closed = true;
      while (stack.length) {
        const id = stack.pop();
        members.push(id);
        const { from, to } = board.edges[id];
        for (const v of [from, to]) {
          if (active[v].length !== 2) closed = false;
          for (const next of active[v]) if (unseen.delete(next)) stack.push(next);
        }
      }
      groups.push({ members, closed });
    }
    const solved = fenceCount > 0 && matched === clues && groups.length === 1 && groups[0].closed;
    if (!solved) {
      for (const group of groups) {
        if (!group.closed) continue;
        issues.add(groups.length > 1 ? 'separate' : 'early');
        group.members.forEach(i => badEdges.add(i));
      }
    }
    return { solved, matched, clues, badCells, badVertices, badEdges, issues, fenceCount };
  }

  // For a post the permitted degree is 0 or 2. A single available exit
  // therefore forces a cross if unused, or a fence if already entered.
  function deduction(rule, marks) {
    let on = 0, free = 0, id;
    for (const e of rule.ids) {
      if (marks[e] === EMPTY) { free++; id = e; }
      else if (marks[e] === FENCE) on++;
    }
    const n = rule.clue;
    let reason, value = CROSS;
    if (n != null) {
      if (on > n || on + free < n) return { fail: on > n ? 'tooMany' : 'tooFew', rule };
      if (!free) return;
      if (on === n) reason = 'full';
      else if (on + free === n) { reason = 'need'; value = FENCE; }
    } else {
      if (on > 2 || (on === 1 && !free)) return { fail: on > 2 ? 'branch' : 'deadEnd', rule };
      if (!free) return;
      if (on === 2) reason = 'pair';
      else if (free === 1) {
        reason = on ? 'exit' : 'lone';
        value = on ? FENCE : CROSS;
      }
    }
    if (reason) return { rule, id, value, reason, free, on };
  }

  function propagate(board, marks, trace) {
    let changed, steps = 0;
    do {
      changed = false;
      for (const rule of board.rules) {
        const move = deduction(rule, marks);
        if (!move) continue;
        if (move.fail) return { ...move, steps };
        for (const id of rule.ids) if (!marks[id]) {
          if (trace) trace.push({ ...move, id, free: rule.ids.filter(e=>!marks[e]).length });
          marks[id] = move.value;
          steps++;
          changed = true;
        }
      }
    } while (changed);
    const state = inspect(board, marks);
    if (state.issues.size) return { fail: state.issues.values().next().value, steps };
    return { solved: state.solved, steps };
  }
  // Suggestions only. Completion always uses the topology in inspect().
  function solve(board, marks = board.edges.map(() => EMPTY), stats = { nodes: 0 }) {
    const trial = marks.slice();
    stats.nodes++;
    const result = propagate(board, trial);
    if (result.fail) return null;
    if (result.solved) return trial.map(v => v || CROSS);
    const id = trial.indexOf(EMPTY);
    if (id < 0) return null;
    for (const value of [FENCE, CROSS]) {
      trial[id] = value;
      const answer = solve(board, trial, stats);
      if (answer) return answer;
    }
    return null;
  }

  // All published fields are independently certified unique. Never overwrite
  // an assumption silently. A check can instead offer to erase one wrong mark.
  const answers = new WeakMap();
  function mistake(board, marks) {
    if (!answers.has(board)) answers.set(board, solve(board));
    const answer = answers.get(board);
    if (!answer) return null;
    const id = marks.findIndex((v,i) => v && v !== answer[i]);
    return id < 0 ? null : { id, value: EMPTY, reason: 'mistake' };
  }

  function hint(board, marks) {
    const state = inspect(board, marks);
    if (state.solved || state.issues.size || mistake(board, marks)) return null;
    for (const rule of board.rules) {
      const move = deduction(rule, marks);
      if (move) return move;
    }
    const answer = answers.get(board);
    let shortest;
    for (let id=0; id<marks.length; id++) {
      if (marks[id]) continue;
      const trial = marks.slice();
      trial[id] = 3 - answer[id];
      const conflict = propagate(board, trial);
      if (conflict.fail && (!shortest || conflict.steps < shortest.steps)) {
        shortest = { ...conflict, reason: 'assume', id, value: answer[id] };
        if (!conflict.steps) break;
      }
    }
    if (shortest) return shortest;
    const id = marks.indexOf(EMPTY), trial = marks.slice(), stats = {nodes:0};
    trial[id] = 3 - answer[id];
    if (!solve(board, trial, stats)) return { id, value: answer[id], reason:'search', nodes:stats.nodes };
    return null;
  }
  function explain(board, marks, move) {
    if (move.reason !== 'assume') return [];
    const first = {id:move.id,value:3-move.value,reason:'suppose'};
    const trace = [first], trial = marks.slice();
    trial[first.id]=first.value;
    const result=propagate(board,trial,trace);
    trace.push({reason:result.fail,rule:result.rule});
    return trace;
  }
  // Adjacent plots share an edge. Toggling just the perimeter moves bends
  // without changing which posts have an odd number of rails.
  function flipPlots(grid, marks, plots) {
    const perimeter = new Set();
    for (const i of new Set(plots)) {
      if (!grid.cells[i]) return null;
      for (const id of grid.cells[i].edges) {
        if (!perimeter.delete(id)) perimeter.add(id);
      }
    }
    const next = marks.slice();
    for (const id of perimeter) {
      if (marks[id] === CROSS) return null;
      next[id] = marks[id] === FENCE ? EMPTY : FENCE;
    }
    return next;
  }
  return { build, flipPlots, inspect, hint, solve, mistake, explain, EMPTY, FENCE, CROSS };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = PencilFences;
