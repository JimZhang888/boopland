/* Boards are row-major. Each stack is a string from bottom to top. */
(() => {
  'use strict';
  const reverse = s => [...s].reverse().join('');
  function neighbors(n, w, flat = -1) {
    const links = Array.from({length:n}, (_, i) =>
      [i >= w ? i-w : -1, (i+1)%w ? i+1 : -1, i+w, i%w ? i-1 : -1].filter(j => j>=0 && j<n));
    if (flat >= 0) links.flatCell = flat;
    return links;
  }
  function flip(board, edges, a, b) {
    if (!Number.isInteger(a) || !Number.isInteger(b) || !board[a] || !board[b] || !edges[a].includes(b)) return null;
    const next = board.slice();
    next[b] += a === edges.flatCell ? board[a] : reverse(board[a]);
    next[a] = '';
    return next;
  }
  function connected(board, edges) {
    const seen = new Set([board.findIndex(Boolean)]);
    for (const i of seen) for (const j of edges[i]) if (board[j]) seen.add(j);
    return seen.size === board.filter(Boolean).length;
  }
  function solver(goal, edges) {
    // Layers already touching can only ever reverse together. Any viable
    // partial stack is a contiguous slice of the order in either direction.
    const back = reverse(goal), memo = new Map();
    function fits(stack) { return goal.includes(stack) || back.includes(stack); }
    function search(board) {
      const key = board.join('.');
      if (memo.has(key)) return memo.get(key);
      let path = null;
      if (board.filter(Boolean).length === 1) return board.includes(goal) ? [] : null;
      if (board.every(fits) && connected(board,edges)) {
        outer: for (let a=0; a<board.length; ++a) if (board[a]) {
          const turned = a === edges.flatCell ? board[a] : reverse(board[a]);
          for (const b of edges[a]) if (board[b] && fits(board[b]+turned)) {
            const rest = search(flip(board,edges,a,b));
            if (rest) { path = [[a,b],...rest]; break outer; }
          }
        }
      }
      memo.set(key, path);
      return path;
    }
    return {search, fits};
  }
  window.FlipKitchen = {reverse, neighbors, flip, connected, solver};
})();
