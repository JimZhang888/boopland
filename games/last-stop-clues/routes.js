/* Station numbers start at 1. Each symbol consumes one edge.
   A doubled ticket is stored as two edges and its offset for display. */
(function (root) {
  'use strict';
  function graph(spec) {
    const [width, height, lines, ...tickets] = spec;
    const adj = Array.from({length: width * height + 1}, () => []);
    const edges = lines.split(' ').map(word => {
      const [a,b,k] = word;
      const s = parseInt(a, 17), t = parseInt(b, 17);
      adj[s].push({to: t, k});
      adj[t].push({to: s, k});
      return {s, t, k};
    });
    const trips = tickets.map(([start, code, fast = -1]) => ({start, code, fast}));
    return {width, height, edges, adj, trips};
  }

  function choices(map, trip, path) {
    const i = path.length - 1;
    return map.adj[path[i]].filter(e => e.k === trip.code[i] && e.to !== path[i-1] &&
      (i !== trip.fast + 1 || trip.fast < 0 || e.to - path[i] === path[i] - path[i-1])).map(e => e.to);
  }

  function explore(map, trip, prefix = [trip.start]) {
    const full = [], cuts = [];
    function visit(path) {
      if (path.length > trip.code.length) {
        full.push(path);
        return;
      }
      const next = choices(map, trip, path);
      if (!next.length) cuts.push(path);
      for (const v of next) visit(path.concat(v));
    }
    visit(prefix);
    return {full, cuts};
  }

  function solve(map) {
    const logs = map.trips.map(t => explore(map,t));
    const ends = logs.map(log => new Set(log.full.map(p => p.at(-1))));
    const shared = [...ends[0]].filter(v => ends.every(set => set.has(v)));
    if (shared.length !== 1) throw Error('Expected one destination');
    const end = shared[0];
    const winners = logs.map(log => log.full.filter(p => p.at(-1) === end));
    // Enumerate every possible pairing, including both sides of a merge.
    const routes = winners.reduce((list, paths) =>
      list.flatMap(pair => paths.map(p => [...pair,p])), [[]]);
    return {logs, ends, end, routes, winners};
  }
  const starts = (p, prefix) => prefix.every((v,i) => p[i] === v);
  function hint(map, solution, who, path) {
    const trip = map.trips[who];
    const paths = solution.winners[who];
    let i = path.length;
    while (i > 0 && !paths.some(p => starts(p,path.slice(0,i)))) i--;
    if (i < path.length) {
      const branch = path.slice(0,i+1);
      const dead = solution.logs[who].cuts.find(p => starts(p,branch));
      const miss = solution.logs[who].full.find(p => starts(p,branch));
      return {at: i, dead: miss ? null : dead, miss};
    }
    if (i > trip.code.length) return {done: true};
    const next = paths.find(p => starts(p,path))[i];
    const options = choices(map, trip, path);
    const alternative = options.find(v => !paths.some(p => starts(p,path.concat(v))));
    return {next, alternative, options};
  }
  root.LastRoutes = {graph, choices, explore, solve, starts, hint};
})(globalThis);

