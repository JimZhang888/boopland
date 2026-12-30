/* Coordinates are east, south and height. Face slots are N E S W top bottom. */
const Press = (() => {
  'use strict';
  const dirs = [[0,-1],[1,0],[0,1],[-1,0]];
  const shapes = 'LFCKPS';
  // Each permutation names the old slot occupying the new world direction.
  const turn = [
    [4,1,5,3,2,0], [0,4,2,5,3,1], [5,1,4,3,0,2], [0,5,2,4,1,3],
    [3,0,1,2,4,5] // clockwise on the turntable
  ];
  const faces = [[0,1,2,3,4,5]], rotations = [];
  for (const f of faces) {
    rotations.push(turn.map(p => {
      const next = p.map(i => f[i]);
      const index = faces.findIndex(a => a.every((v,i) => v === next[i]));
      return index < 0 ? faces.push(next) - 1 : index;
    }));
  }

  function parse(map) {
    const rows = map.split('/'), width=rows[0].length;
    const goals = [], tiles=[], bridges=[];
    let start;
    for (const [id, type] of [...rows.join('')].entries()) {
      if (type === '#') continue;
      if (type === '@') start=id;
      const tile={type, id, x:id%width, y:Math.floor(id/width)};
      const face = shapes.indexOf(type.toUpperCase());
      if (face !== -1) {
        Object.assign(tile, {face, ink:+(type===type.toLowerCase()), flag:1<<goals.length});
        goals.push(tile);
      }
      if (type === 'x') {
        tile.bridge=1<<bridges.length;
        bridges.push(tile);
      }
      tiles[id]=tile;
    }
    const list=tiles.filter(Boolean);
    for (const t of list) t.adj=dirs.map(([dx,dy]) => list.find(u=>u.x===t.x+dx && u.y===t.y+dy));
    return {map, width, height:rows.length, tiles, list, goals, bridges, full:(1<<goals.length)-1,
      start:{id:start, r:0, ink:0, done:0, lost:0}};
  }

  function roll(level,s,d) {
    const from=level.tiles[s.id], to=from.adj[d];
    if (!to || (to.bridge & s.lost)) return null;
    const r=rotations[s.r][d], ink=to.type==='b'?1:to.type==='w'?0:s.ink;
    const match = to.face===faces[r][5] && ink===to.ink;
    return {id:to.id, r:to.type==='r'?rotations[r][4]:r, ink,
      done:match ? s.done|to.flag : s.done, lost:s.lost|from.bridge};
  }

  // Dragging back one cell erases a draft step. This restores the exact
  // previous ink, orientation and bridges instead of simulating a reverse roll.
  function trace(level, draft, d) {
    const last=draft.at(-1), to=level.tiles[last.id].adj[d];
    if(!to)return false;
    if(draft.at(-2)?.id===to.id){draft.pop();return true;}
    if(last.done===level.full)return false;
    const next=roll(level,last,d);
    if(!next)return false;
    draft.push(next);
    return true;
  }

  // Tracks are cosmetic. Positions, rotations, ink, goals and bridges suffice to
  // identify a puzzle state. BFS gives an exact par and adapts to every detour.
  function solve(level, start=level.start) {
    const key = s=>((((s.lost*(level.full+1)+s.done)*2+s.ink)*24+s.r)*level.tiles.length+s.id);
    const seen = new Set([key(start)]), queue=[start], prev=[-1], via=[];
    for(let i=0;i<queue.length;i++) {
      const s=queue[i];
      if (s.done===level.full) {
        const route=[];
        for(let j=i;j>0;j=prev[j]) route.push(via[j]);
        return route.reverse();
      }
      for(let d=0;d<4;d++) {
        const n=roll(level,s,d);
        if (!n || seen.has(key(n))) continue;
        seen.add(key(n));
        via[queue.length]=d;
        prev.push(i);
        queue.push(n);
      }
    }
    return null;
  }
  // Capital letters are red, lowercase blue. b = ink, w = water, r = spin, x = fragile.
  const levels = [ // grouped by the mechanic introduced
    '@F./.C./#..',
    '#@#/K.F/..#',
    '..K/L#./.@.',
    '.F.#/.#../@..P',
    '@..#/..#./.#K./P..S',
    '#..C/.@#./..../F#.P',
    '@b./..c/#s.',
    '#..f/@b#./..l.',
    '.b.k/.#../.c#./@..f',
    '@b.k/#..w/##F.',
    '@.p./b.#w/..L./##F.',
    'k.#../.b.#c/@.w../.L..#',
    '@r.K/#.../#C.#',
    '#..K/.r#./S.@./##C.',
    '@..b/#r#./.f.k/L..#',
    '@.b#./.r.#p/C#.../.w.rs',
    '.@.#/.#x./F#K.',
    'S.x./..#C/#@#./K.x.',
    '@..#b/.#x../P..#c/..x.k',
    '#L#../@.x.r/.#.#S/P.x.#',
    '@.x.b/.#.#l/.rS../C#.#./.w..p',
    'P.#.k/.r.b./@#.#./.w#../S...C',
    '.r#F./L.x../.#@#b/.w..k/.P#rc',
    'F..xk/.#r#./wP@.b/.#.#c/L.x.r'
  ].map(parse);
  return {dirs, shapes, faces, rotations, parse, roll, trace, solve, levels};
})();
