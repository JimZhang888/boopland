/* Each live piece is a vertex. Only four shared edges can carry the stem. */
(function (host) {
  'use strict';
  function design(rows, limit) {
    const w = rows[0].length, h = rows.length, start = rows.join(''), stem = start.indexOf('S');
    const stems = Array.from(start, (v,i) => v === 'S' ? i : -1).filter(i => i >= 0);
    const edges = Array.from(start, (_, i) => {
      const a = [];
      if (i % w) a.push(i - 1);
      if (i >= w) a.push(i - w);
      if (i % w < w - 1) a.push(i + 1);
      if (i + w < start.length) a.push(i + w);
      return a;
    });
    const count = (s, c) => s.split(c).length - 1;
    const bugs = count(start, 'R'), gold = count(start, 'Y');

    function flood(board, origin, visited, parent) {
      const group = Array.isArray(origin) ? origin.slice() : [origin];
      for (const i of group) visited[i] = 1;
      for (const i of group) {
        for (const j of edges[i]) {
          if (board[j] !== '.' && !visited[j]) {
            visited[j] = 1;
            if (parent) parent[j] = i;
            group.push(j);
          }
        }
      }
      return group;
    }
    function bite(board, i) {
      if (board[i] !== 'g') return null;
      const cells = board.split(''), seen = new Uint8Array(cells.length);
      cells[i] = '.';
      flood(cells, stems, seen);
      const falling = [];
      cells.forEach((c, j) => {
        if (c === '.' || seen[j]) return;
        const group = flood(cells, j, seen);
        falling.push(group);
        for (const k of group) cells[k] = '.';
      });
      const next = cells.join('');
      return {next, falling, lost: count(next, 'R') < bugs, fed: count(board, 'Y') - count(next, 'Y')};
    }
    // Every successful cut must hit at least one green vertex of this path.
    // An essential cut may be moved first: earlier removals cannot restore a
    // severed route, and a cut that already fell is redundant.
    function path(board) {
      const parent = [], group = flood(board, stems, [], parent);
      let j = group.find(i => board[i] === 'Y');
      if (j == null) return [];
      const trail = [j];
      while (board[j] !== 'S') trail.push(j = parent[j]);
      return trail;
    }
    function solve(board, left) {
      const failed = new Map();
      function visit(s, n) {
        if (count(s, 'R') < bugs) return null;
        if (!s.includes('Y')) return [];
        if (n <= 0 || failed.get(s) >= n) return null;
        for (const i of path(s)) {
          const turn = bite(s, i);
          if (!turn || turn.lost) continue;
          const tail = visit(turn.next, n - 1);
          if (tail) return [i, ...tail];
        }
        failed.set(s, n);
        return null;
      }
      return visit(board, left);
    }
    function outcome(board, used) {
      if (count(board, 'R') !== bugs) return 'lost';
      if (!board.includes('Y')) return 'won';
      return used >= limit ? 'empty' : 'play';
    }
    return {w, h, start, stem, stems, edges, bugs, gold, limit, bite, solve, path, outcome, count};
  }
  host.SilkLeaf = {design};
})(globalThis);
