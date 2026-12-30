/* Candy Shove. Pure turn logic shared by the board, hints and replays.
   A board is a row-major string, '.' is an empty pocket. */
(function () {
  'use strict';
  const kinds = 'RYBGP';
  const blank = '.';

  function matches(board, w) {
    const hit = new Set();
    for (let i = 0; i < board.length; ++i) {
      const c = board[i];
      if (c === blank) continue;
      if (i % w >= 2 && board[i-1] === c && board[i-2] === c)
        hit.add(i-2).add(i-1).add(i);
      if (i >= 2*w && board[i-w] === c && board[i-2*w] === c)
        hit.add(i-2*w).add(i-w).add(i);
    }
    return hit;
  }

  // Clear simultaneous runs as a union. Each fall may start the next wave.
  function push(board, w, hand, row, record = false, reverse = false) {
    const start = row*w, end = start+w;
    const out = board[reverse ? start : end-1];
    const line = reverse ? board.slice(start+1,end)+hand : hand+board.slice(start,end-1);
    board = board.slice(0,start) + line + board.slice(end);
    const shifted = board;
    let count = 0, waves = 0, points = 0;
    const frames = record && [];
    for (;;) {
      const hit = matches(board,w);
      if (!hit.size) break;
      count += hit.size;
      points += hit.size * 10 * ++waves;
      const next = Array(board.length).fill(blank);
      const drops = record && [];
      for (let x=0; x<w; ++x) {
        let dst = board.length-w+x;
        for (let i=dst; i>=0; i-=w) {
          if (board[i] === blank || hit.has(i)) continue;
          next[dst] = board[i];
          if (record) drops.push({from:i, to:dst});
          dst -= w;
        }
      }
      if (record) frames.push({board, hit, drops});
      board = next.join('');
    }
    return {board, shifted, out, count, waves, points, frames};
  }

  // A deterministic stream keeps the same refill after undo and reload.
  function rng(seed) {
    return () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return seed >>> 0;
    };
  }
  // Check both directions around each vacant pocket. Use the fifth colour
  // only when the four main colours would all create instant matches.
  function fill(board,w,next) {
    const a = [...board];
    for (let i=0; i<a.length; i++) {
      if (board[i] !== blank) continue;
      const offset = next()%4;
      for (let k=0; k<=4; ++k) {
        a[i] = k===4 ? kinds[k] : kinds[(k+offset)%4];
        if (!matches(a,w).size) break;
      }
    }
    return a.join('');
  }

  function run(seed) {
    const next = rng(seed);
    const board = fill('.'.repeat(25),5,next);
    return {board, w:5, hand:kinds[next()%4], bag:kinds[next()%4]+kinds[next()%4],
      left:20, cleared:0, score:0, seed:next(), peak:0};
  }
  function puzzle(level) {
    const [rows, hand, bag, left, goal] = level;
    return {board:rows.join(''), w:rows[0].length, hand, bag, left, goal, cleared:0, score:0, peak:0};
  }
  const ended = s => !s.left || s.cleared >= s.goal;
  function play(s,row,record=false,reverse=false) {
    // Only the score run has an inlet on both sides. Keep the authored
    // puzzles, their move alphabet and their solutions unchanged.
    reverse = !!s.seed && reverse;
    const move = push(s.board,s.w,s.hand,row,record,reverse);
    if(reverse)move.reverse=true;
    const fromBag = move.out === blank;
    const state = {...s, board:move.board, hand:fromBag?s.bag[0]:move.out,
      bag:fromBag?s.bag.slice(1):s.bag, left:s.left-1, cleared:s.cleared+move.count,
      score:s.score+move.points, peak:Math.max(s.peak,move.waves)};
    if (s.seed) {
      const next = rng(s.seed);
      if (fromBag) state.bag += kinds[next()%4];
      state.left += Math.max(0,move.waves-1);
      if (state.board.split(blank).length-1 >= 7)
        state.board = fill(state.board,s.w,next);
      state.seed = next();
    }
    return {state,move};
  }
  // Look ahead from the current position, including the visible reserve.
  function hint(s,both=false) {
    const height = s.board.length/s.w;
    if (s.seed) {
      let best = -1, choice = 0;
      const choices=both?2*height:height;
      for (let i=0;i<choices;i++) {
        const {state,move} = play(s,i%height,false,i>=height);
        let future = 0;
        if (state.left) for (let j=0;j<choices;j++) {
          const follow = play(state,j%height,false,j>=height).move;
          future = Math.max(future,follow.points+Math.max(0,follow.waves-1)*40);
        }
        const value = move.points+Math.max(0,move.waves-1)*40 + .85*future;
        if (value>best) { choice=i; best=value; }
      }
      return choice;
    }
    function solve(board,hand,bag,left,need) {
      for (let i=0;i<height;i++) {
        const m = push(board,s.w,hand,i);
        if (m.count>=need) return i;
        if (left>1 && solve(m.board, m.out===blank?bag[0]:m.out,
          m.out===blank?bag.slice(1):bag, left-1,need-m.count)>=0) return i;
      }
      return -1;
    }
    return s.left ? solve(s.board,s.hand,s.bag,s.left,s.goal-s.cleared) : -1;
  }
  const engine = {kinds, matches, push, run, puzzle, play, ended, hint};
  if (typeof module !== 'undefined') module.exports=engine;
  else window.Sweets=engine;
})();
