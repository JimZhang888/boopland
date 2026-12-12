'use strict';
// Each row is shifted half a cell on odd lines. A dot is open paper.
function makeField([pattern, starts]) {
  const cells = [];
  pattern.split('/').forEach((row, y) => {
    Array.from(row).forEach((value, x) => {
      if (value !== '.') cells.push({
        x: x + (y % 2) * .5, y: y * Math.sqrt(.75),
        color: Number(value), bit: 1n << BigInt(cells.length)
      });
    });
  });
  const colors = 1 + Math.max(...cells.map(c => c.color));
  const full = (1n << BigInt(cells.length)) - 1n;
  for (const c of cells) {
    c.near = cells.filter(d => c !== d && Math.hypot(c.x - d.x, c.y - d.y) < 1.01);
    c.mark = starts.includes(cells.indexOf(c));
  }
  // A contiguous patch always joins in one go. Cache its edge for every hint search.
  let visited = 0n;
  const patches = [];
  for (const seed of cells) {
    if (visited & seed.bit) continue;
    let bits = seed.bit, edge = 0n;
    const queue = [seed];
    for (const c of queue) for (const d of c.near) {
      if (d.color !== seed.color) edge |= d.bit;
      else if (!(bits & d.bit)) { bits |= d.bit; queue.push(d); }
    }
    patches.push({bits, edge, color:seed.color});
    visited |= bits;
  }
  const initial = patches.reduce((mask, p) => starts.some(i => p.bits & cells[i].bit) ? mask | p.bits : mask, 0n);
  function gains(mask) {
    const add = Array(colors).fill(0n);
    for (const p of patches) if (!(mask & p.bits) && (mask & p.edge)) add[p.color] |= p.bits;
    return add;
  }
  // Only the captured set determines future gains. BFS gives the shortest continuation,
  // including after undo, an off-route move or restoring a saved game.
  const paths = new Map([[full, '']]);
  function solve(mask) {
    if (paths.has(mask)) return paths.get(mask);
    const seen = new Set([mask]), queue = [{mask, path:''}];
    for (const item of queue) {
      const add = gains(item.mask);
      for (let k=0; k<colors; k++) {
        if (!add[k]) continue;
        const next = item.mask | add[k];
        if (seen.has(next)) continue;
        const path = item.path + k;
        if (next === full) {
          for (let i=0; i<path.length; i++) {
            paths.set(mask, path.slice(i));
            mask |= gains(mask)[path[i]];
          }
          return path;
        }
        seen.add(next);
        queue.push({mask:next, path});
      }
    }
    throw new Error('Disconnected field');
  }
  return {cells, initial, full, colors, gains, solve, color:cells[starts[0]].color};
}
