// Each board has one low tin per cat. A route is the list of tins opened so far.
window.DinnerPuzzle = (() => {
  'use strict';
  function start([side, cats, tins, delivery]) {
    return { side, cats: cats.slice(), tins: tins.slice(), route: [], ...(delivery ? {delivery, sleeping:[]} : {}) };
  }

  // Stop at the first cat on each ray, even when asleep. Food doesn't obstruct a ray.
  function rays({side, cats, route, sleeping=route}, at) {
    const hits = [];
    for (const [dx, dy] of [[0,-1],[1,0],[0,1],[-1,0]]) {
      let x = at % side, y = Math.floor(at / side);
      let pos = at, id = -1;
      for (;;) {
        x += dx; y += dy;
        if (x < 0 || y < 0 || x >= side || y >= side) break;
        pos = x + y * side;
        id = cats.indexOf(pos);
        if (id !== -1) break;
      }
      hits.push({dx, dy, pos, id, awake: id !== -1 && !sleeping.includes(pos)});
    }
    return hits;
  }
  function watchers(board, tin) {
    return rays(board, tin).filter(r => r.awake);
  }
  function open(board, tin) {
    if (!board.tins.includes(tin)) return null;
    const cats = board.cats.slice(), seen = watchers(board, tin);
    if (seen.length !== 1) return null;
    const rest = board.delivery?.includes(tin) ? seen[0].pos : tin;
    cats[seen[0].id] = rest;
    return {
      side: board.side, cats,
      tins: board.tins.filter(p => p !== tin),
      ...(board.delivery ? {delivery:board.delivery, sleeping:[...board.sleeping,rest]} : {}),
      route: [...board.route, tin]
    };
  }
  function replay(level, route) {
    let board = start(level);
    for (const tin of route) {
      board = open(board, tin);
      if (!board) return null;
    }
    return board;
  }

  // Cat identities do not affect legality. Distinct orders can reach one state.
  function solve(board, cache = new Map()) {
    if (!board.tins.length) return [];
    // Delivered food can leave a sleeping cat on its original square.
    // Identical remaining tins need not imply identical blockers.
    const key = board.tins.join('.') + '/' + board.cats.filter(p => !(board.sleeping||board.route).includes(p)).join('.')
      + (board.sleeping ? '/' + board.sleeping.slice().sort().join('.') : '');
    if (cache.has(key)) return cache.get(key);
    for (const tin of board.tins) {
      const next = open(board, tin);
      if (!next) continue;
      const path = solve(next, cache);
      if (path) {
        const result = [tin, ...path];
        cache.set(key, result);
        return result;
      }
    }
    cache.set(key, null);
    return null;
  }
  // A locally legal move can strand another cat. Find the longest prefix
  // that admits a full continuation, without mutating the player's route.
  function recovery(level, route) {
    for(let length=route.length;length>=0;length--) {
      const board=replay(level,route.slice(0,length));
      const solution=board && solve(board);
      if(solution) return {board,solution,steps:route.length-length};
    }
    return null;
  }
  return {start, rays, watchers, open, replay, solve, recovery};
})();
