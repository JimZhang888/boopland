/* Each ring has six detents. Adjacent rings stagger their entrances by
   half a detent, so only an exit and an entrance can meet at a seam. */
(() => {
  'use strict';
  const mod = (n, base = 6) => ((n % base) + base) % base;
  function build(rows) {
    const rings = [], tracks = [], job = {}, pickup = {};
    let origin, depot;
    rows.forEach((row, r) => {
      let previousEnd, first;
      rings.push(row.split(' ').map(code => {
        const [, start, size, from, to, mark = ''] = /^([0-5])([13579])([ud])([ud])(S|F|\+?[1-4])?$/.exec(code);
        const at = start * 2 + r % 2;
        const arc = { id: tracks.length, r, at, len: +size, from: from === 'u' ? r - 1 : r + 1,
          to: to === 'u' ? r - 1 : r + 1, mark, num: parseInt(mark) || 0, add: mark.startsWith('+') };
        first ??= at;
        if (at <= previousEnd || at + arc.len >= first + 12 || Math.min(arc.to,arc.from)<0 ||
          Math.max(arc.to,arc.from)>=rows.length) throw Error('Illegal ramp ' + code);
        previousEnd = at + arc.len;
        if (mark === 'S') origin = arc;
        if (mark === 'F') depot = arc;
        if (arc.num) (arc.add ? pickup : job)[arc.num] = arc;
        tracks.push(arc);
        return arc;
      }));
    });
    const jobs = Object.keys(job).map(Number);
    const all = jobs.reduce((mask,n) => mask | 1 << n, 0);
    const cargo = jobs.reduce((mask,n) => pickup[n] ? mask : mask | 1 << n, 0);
    const initial = { rot: rings.map(() => 0), path: [origin.id], cargo, done: 0 };
    if (!depot || origin.len < length(initial)) throw Error('Check platform length');
    return { rings, tracks, initial, jobs, job, pickup, all, depot };
  }
  function length(s) {
    let count = 1;
    for (let c = s.cargo; c; c &= c - 1) ++count;
    return count;
  }
  const head = (l,s) => l.tracks[s.path[0]];
  const won = (l,s) => s.done === l.all && s.path[0] === l.depot.id;
  const locked = (l,s,r) => s.path.some(id => l.tracks[id].r === r);
  const entry = (s,a) => mod(a.at + s.rot[a.r] * 2, 12);
  const end = (s,a) => mod(entry(s,a) + a.len, 12);
  function delta(s, a, b) {
    return mod((end(s,a) - entry(s,b)) / 2 + 2) - 2;
  }
  function options(l,s) {
    const a = head(l,s);
    return l.rings[a.to].filter(b => b.from === a.r).map(b => ({ b, turn: delta(s,a,b) }));
  }
  const next = (l,s) => options(l,s).find(x => !x.turn)?.b;
  function rotate(l,s,r,dir) {
    if (won(l,s) || locked(l,s,r) || !l.rings[r] || ![-1,1].includes(dir)) return null;
    const rot = s.rot.slice();
    rot[r] = mod(rot[r] + dir);
    return { ...s, rot };
  }
  function dispatch(rows,order){
    const l=build(rows);
    const jobs=Array.from(order,Number);
    if(jobs.slice().sort().join('')!==l.jobs.join(''))throw Error('Invalid delivery order');
    return {...l,jobs,ordered:true};
  }
  const express=levels=>[
    [5,'12'],[10,'21'],[2,'21'],[3,'12'],
    [14,'312'],[16,'2413'],[19,'3412'],[18,'1234']
  ].map(([base,order])=>dispatch(levels[base],order));
  const due=(l,s)=>l.jobs.find(n=>!(s.done&1<<n));
  function cross(l,s,b) {
    let {cargo,done} = s;
    const bit = 1 << b.num;
    if (b.add && !(done & bit)) cargo |= bit;
    if (!b.add && cargo & bit && (!l.ordered || due(l,s)===b.num)) { done |= bit; cargo &= ~bit; }
    const path = [b.id];
    let slots = length({cargo}) - b.len;
    for (const id of s.path) {
      if (slots <= 0) break;
      path.push(id);
      slots -= l.tracks[id].len;
    }
    return { path, rot: s.rot, cargo, done };
  }
  function step(l,s,cmd) {
    if (won(l,s)) return null;
    if (cmd === 0) {
      const b = next(l,s);
      return b && cross(l,s,b);
    }
    return rotate(l,s,Math.abs(cmd)-1,Math.sign(cmd));
  }
  // Turning a distant ring commutes with travel until the next entry to that
  // ring. Move its turns to just before entry, then search by total actions.
  const key = s => s.rot.join('')+'/'+s.path.join('.')+'/'+s.cargo+'/'+s.done;
  function solve(l,start) {
    const bins = [[{ s:start, actions:[] }]], seen = new Set();
    for (let cost=0;cost<bins.length;cost++) {
      for (const {s,actions} of bins[cost] || []) {
        if (won(l,s)) return actions;
        const k = key(s);
        if (seen.has(k)) continue;
        seen.add(k);
        const r = head(l,s).to;
        const held = locked(l,s,r);
        for (const {b,turn} of options(l,s)) {
          if (held && turn) continue;
          const v = cross(l,s,b);
          v.rot = s.rot.slice();
          v.rot[r] = mod(v.rot[r]+turn);
          const cmds = Array(Math.abs(turn)).fill(Math.sign(turn)*(r+1));
          const d = cost + cmds.length + 1;
          (bins[d] ||= []).push({s:v,actions:actions.concat(cmds,0)});
        }
      }
    }
    return null;
  }
  const api = { express,dispatch,due,build,mod,length,head,won,locked,entry,end,options,next,step,solve,key };
  if (typeof module !== 'undefined') module.exports = api;
  else window.TreeRail = api;
})();
