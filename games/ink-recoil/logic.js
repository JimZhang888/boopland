/* Directions clockwise from north. The preview, animation and solver share the same move. */
const InkLogic = (() => {
  'use strict';
  function board([ink, par, ...rows]) {
    const n = rows.length, tiles = rows.join(''), walls = [], bubbles = [], fruit = [];
    const dock = tiles.indexOf('S');
    const flow=Array.from(tiles,c=>'^>v<'.indexOf(c));
    let start;
    for (let i = 0; i < tiles.length; i++) {
      const cell = tiles[i];
      if (cell === '@') start = i;
      if (cell === '#') walls.push(i);
      if (cell === 'o') bubbles.push(i);
      if (cell === '*') fruit.push(i);
    }
    const ray = Array.from(tiles, (_, i) => [-n, 1, n, -1].map((step, d) => {
      const line = [];
      for (let j = i + step; j >= 0 && j < n*n && tiles[j] !== '#'; j += step) {
        if ((d === 1 && j % n === 0) || (d === 3 && j % n === n-1)) break;
        line.push(j);
      }
      return line;
    }));
    const bits = list => Array.from(tiles, (_, i) => list.includes(i) ? 1 << list.indexOf(i) : 0);
    const initial = {p:start, ink, b:(1<<bubbles.length)-1, f:(1<<fruit.length)-1};
    return {initial, n, par, dock, flow, walls, bubbles, fruit, ray, bubbleAt:bits(bubbles), fruitAt:bits(fruit)};
  }
  function move(map, s, d) {
    const lines = map.ray[s.p];
    const line = lines[d];
    let hit = -1;
    for (const i of line) {
      if (s.b & map.bubbleAt[i]) { hit = i; break; }
    }
    let p = s.p;
    const recoil = lines[(d+2)%4];
    for (let k = 0; k < 2 && k < recoil.length; k++) {
      if (s.b & map.bubbleAt[recoil[k]]) break;
      p = recoil[k];
    }
    // Only landing on a stream triggers it. Water carries the octopus one
    // cell, once per shot. Refill at the final position, not along the way.
    const landing=p, dir=map.flow[p];
    if(p!==s.p && dir>=0){
      const to=map.ray[p][dir][0];
      if(to!==undefined && !(s.b & map.bubbleAt[to]))p=to;
    }
    const crossed = landing === recoil[1] && p !== recoil[0] && (s.f & map.fruitAt[recoil[0]]) ? recoil[0] : -1;
    const eat = s.f & map.fruitAt[p];
    const next = {p, ink:s.ink - 1 + (eat ? 2 : 0), b:s.b & ~map.bubbleAt[hit], f:s.f & ~eat};
    return {next, hit, eat, crossed, landing, end:hit < 0 ? (line.at(-1) ?? s.p) : hit};
  }
  function count(mask) {
    let n = 0;
    while (mask) { n++; mask &= mask-1; }
    return n;
  }
  // A missed dock ends the round immediately, even if there is ink for a blank shot.
  function result(map,s) {
    if (!s.b) return map.dock < 0 || s.p === map.dock ? 'win' : 'miss';
    return s.ink ? '' : 'lost';
  }
  // A position reached earlier has at least as much ink when the fruit mask is identical.
  function solve(map, s) {
    const queue = [{s, path:''}], seen = new Set();
    for (let j = 0; j < queue.length; j++) {
      const {s, path} = queue[j];
      if (!s.b) {
        if (result(map,s)==='win') return path;
        continue;
      }
      if (!s.ink || s.ink + count(s.f)*2 < count(s.b)) continue;
      const key = ((s.f << map.bubbles.length) | s.b)*64 + s.p;
      if (seen.has(key)) continue;
      seen.add(key);
      for (let d = 0; d < 4; d++) {
        const {next} = move(map, s, d);
        queue.push({s:next, path:path+d});
      }
    }
    return null;
  }
  return {board, move, solve, count, result};
})();