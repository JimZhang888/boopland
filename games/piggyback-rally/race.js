/* A position is an array of stacks, bottom first. Step codes are 0 cat,
   1 bear, 2 chick. Only the incoming group can trigger a pad, once per turn. */
(function (root) {
  'use strict';
  function decode([start, steps, mud = -1, gate = -1, spring = -1, tunnel = -1]) {
    const board = [];
    Array.from(start, Number).forEach((x, id) => (board[x] ??= []).push(id));
    return { board, steps: Array.from(steps, Number), mud, gate, spring, tunnel };
  }

  function locate(board, id) {
    return board.findIndex(pile => pile?.includes(id));
  }

  function ranking(board) {
    return board.flat().reverse();
  }

  function move(race, board, turn, id) {
    const from = locate(board, id);
    const dest = from + race.steps[turn];
    const after = board.map(pile => pile.slice());
    const pack = after[from].splice(after[from].indexOf(id));
    const arrive = (x, group) => (after[x] ??= []).push(...group);
    let effect = '';
    if (dest === race.mud && pack.length > 1) {
      effect = 'mud';
      arrive(dest, [id]);
      arrive(dest + 1, pack.slice(1));
    } else if (dest === race.gate && pack.length > 1) {
      effect = 'gate';
      arrive(dest, pack.slice(0, -1));
      arrive(dest - 1, pack.slice(-1));
    } else if (dest === race.tunnel && after[dest]?.length) {
      // The incoming runners pass below the entire waiting stack, in order.
      effect = 'tunnel';
      after[dest].unshift(...pack);
    } else if (dest === race.spring) {
      effect = 'spring';
      arrive(dest + 2, pack);
    } else {
      arrive(dest, pack);
    }
    return { id, turn, before: board, after, pack, from, dest, effect };
  }

  function options(path) {
    const used = path.slice(path.length - path.length % 3);
    return [0, 1, 2].filter(id => !used.includes(id));
  }

  function valid(race, path) {
    if (!Array.isArray(path) || path.length > race.steps.length) return false;
    return path.every((id, i) => options(path.slice(0, i)).includes(id));
  }

  function history(race, path) {
    let board = race.board;
    return path.map((id, i) => {
      const event = move(race, board, i, id);
      board = event.after;
      return event;
    });
  }

  function solutions(race) {
    const wins = [];
    function visit(board, path) {
      if (path.length === race.steps.length) {
        if (ranking(board)[0] === 0) wins.push({ path, score: locate(board, 0) });
        return;
      }
      for (const id of options(path)) {
        visit(move(race, board, path.length, id).after, path.concat(id));
      }
    }
    visit(race.board, []);
    return wins.sort((a, b) => b.score - a.score);
  }

  // Keep as much of the player's line as possible. Prefer the longest
  // winning distance amongst the continuations of that prefix.
  function advice(wins, path) {
    for (let count = path.length; count >= 0; count--) {
      const win = wins.find(w => path.slice(0, count).every((k, i) => k === w.path[i]));
      if (win) return { count, next: win.path[count] };
    }
  }
  root.Rally = { decode, locate, ranking, move, options, valid, history, solutions, advice };
})(globalThis);
