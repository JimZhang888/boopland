/* Each track has three detents, one half-pitch apart. The two digits of a
   joint specify cuts in two separate combs, in the order given by pairs.
   The same timber solids drive the visible cutaway and the collision tables. */
(function (host) {
  'use strict';
  const blueprints = [
    ['001101', '121121', [52, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
    ['022110', '111112', [25, 0, 42, 0, 16, 52, 0, 21, 0, 0, 0, 0]],
    ['022211', '211011', [11, 0, 52, 0, 62, 0, 0, 0, 43, 0, 26, 0]],
    ['002011', '120111', [32, 0, 12, 0, 24, 0, 0, 0, 42, 0, 62, 0]],
    ['102102', '121121', [22, 14, 32, 11, 31, 13, 32, 31, 0, 0, 0, 0]],
    ['220110', '111112', [15, 14, 46, 24, 12, 31, 62, 11, 0, 0, 0, 0]],
    ['010221', '211011', [23, 32, 44, 24, 62, 0, 0, 0, 24, 26, 46, 0]],
    ['102101', '120121', [22, 44, 33, 23, 26, 0, 0, 0, 12, 32, 41, 0]],
    ['201101', '121121', [31, 62, 44, 22, 45, 14, 14, 61, 0, 0, 0, 0]],
    ['210120', '111112', [55, 31, 51, 52, 64, 62, 22, 25, 0, 0, 0, 0]],
    ['012210', '211011', [26, 51, 61, 44, 13, 44, 13, 56, 26, 22, 62, 12]],
    ['212221', '120121', [16, 22, 62, 52, 14, 64, 22, 21, 55, 11, 11, 13]],
    ['002001', '121121', [44, 62, 41, 44, 25, 11, 26, 34, 46, 21, 44, 41]],
    ['202220', '111112', [64, 15, 51, 24, 21, 63, 46, 41, 12, 13, 24, 22]],
    ['002101', '211011', [54, 12, 44, 64, 46, 65, 51, 32, 51, 42, 22, 51]],
    ['020201', '120121', [42, 63, 42, 23, 42, 36, 23, 12, 11, 31, 21, 53]],
    ['102021', '121121', [45, 62, 64, 25, 16, 23, 44, 52, 16, 32, 56, 64]],
    ['221010', '111112', [14, 34, 16, 52, 46, 56, 62, 12, 12, 54, 13, 44]],
    ['010000', '211011', [23, 41, 14, 41, 21, 13, 65, 43, 15, 62, 14, 52]],
    ['100120', '120121', [62, 33, 21, 62, 31, 64, 15, 46, 16, 22, 25, 51]],
  ];
  // Front sash, right ear, low pin, back sash, left ear, high pin.
  const signs = [1, 1, -1, -1, -1, 1];
  const pairs = [[0,1],[0,4],[1,2],[4,2],[2,0],[1,5],[4,5],[5,0],[3,1],[3,4],[2,3],[5,3]];
  const axis = i => i % 3;
  const normal = i => (i + 2) % 3;
  const add = (s, i, to) => s.slice(0, i) + to + s.slice(i + 1);
  function beam(i, lo, hi, inward, side) {
    const center = [0,0,0], size = [.96,.96,.96];
    center[axis(i)] = .5 * (lo + hi);
    center[normal(i)] = signs[i] * (2 - inward);
    center[(i+1)%3] = side;
    size[axis(i)] = hi - lo + .96;
    return {center, size};
  }
  function cut(level, i) {
    const parts = [beam(i, -3, 3, 0, 0)];
    for (let k=0; k<pairs.length; k++) {
      const [a, b] = pairs[k], joint = level.code[k];
      if (!joint || (a!==i && b!==i)) continue;
      const teeth = a===i ? Math.floor(joint/10) : joint%10;
      const offset = a===i ? 2*signs[b] : 0;
      for (let bit=0; bit<3; bit++) {
        if (!(teeth & 1<<bit)) continue;
        const high = offset+1-bit;
        while (teeth & 1<<(bit+1)) bit++;
        parts.push(beam(i, offset+1-bit, high, +(a===i), a===i ? 0 : signs[a]));
      }
    }
    return parts;
  }
  function bounds(part, i, pos) {
    return part.center.flatMap((x,k)=>{
      const c=x+(k===axis(i)?pos-1:0), r=part.size[k]*.5;
      return [c-r,c+r];
    });
  }
  function overlap(a,b) {
    return a[0]<b[1] && a[1]>b[0] && a[2]<b[3] && a[3]>b[2] && a[4]<b[5] && a[5]>b[4];
  }
  function prepare([start,goal,code], index) {
    const level = {start,goal,code,index,kind:index%4};
    const rails = level.rails = signs.map((_,i)=>i).filter(i=>pairs.some((p,k)=>code[k] && p.includes(i)));
    const geometry = level.geometry = signs.map((_,i)=>rails.includes(i)?cut(level,i):[]);
    // Swept boxes for a single detent. No jump may bypass a protruding tooth.
    const boxes = geometry.map((parts,i)=>[0,1,2].map(p=>parts.map(part=>bounds(part,i,p))));
    const collisions = level.collisions = geometry.map(()=>[[],[]]);
    for(const i of rails) for(const edge of [0,1]) {
      const sweep = boxes[i][edge].map(a=>{
        const b=a.slice();
        b[axis(i)*2+1]++;
        return b;
      });
      for (const j of rails) if(j!==i) for(let p=0;p<=2;p++){
        for(let h=0;h<sweep.length;h++){
          const part=boxes[j][p].findIndex(box=>overlap(sweep[h],box));
          if(part>=0) collisions[i][edge].push({j,p,part,h});
        }
      }
    }
    return level;
  }
  function slide(level,s,i,to) {
    const from=+s[i];
    if(!level.rails.includes(i)||!Number.isInteger(to)||to<0||to>2) return {pos:from,s};
    const d=Math.sign(to-from);
    let p=from, hit;
    while(p!==to){
      hit=level.collisions[i][Math.min(p,p+d)].find(c=>+s[c.j]===c.p);
      if(hit) break;
      p+=d;
    }
    return {pos:p,s:add(s,i,p),hit};
  }
  // Loosen a particular joint without moving the jammed piece. Find all
  // equally short first moves. This is independent of the toy's final pose.
  function loosen(level,s,rail,to) {
    const open=q=>slide(level,q,rail,to).pos===to;
    if(open(s))return {ready:true,options:[]};
    const seen=new Set([s]),options=new Map();
    let layer=new Map([[s,new Set()]]);
    while(layer.size){
      const next=new Map();
      for(const [q,leads] of layer){
        for(const i of level.rails)if(i!==rail)for(let stop=0;stop<3;stop++){
          const r=slide(level,q,i,stop);
          if(r.pos!==stop||seen.has(r.s))continue;
          const paths=next.get(r.s)||new Set();
          if(q===s)paths.add(3*i+stop);
          else for(const lead of leads)paths.add(lead);
          next.set(r.s,paths);
        }
      }
      for(const [q,leads] of next){
        seen.add(q);
        if(open(q))for(const key of leads)options.set(key,{i:Math.floor(key/3),to:key%3});
      }
      if(options.size)break;
      layer=next;
    }
    return {ready:false,options:[...options.values()]};
  }
  function routes(level,goal) {
    // Reverse breadth-first search. Any continuous straight drag costs one.
    const table=new Map([[goal,{distance:0}]]), queue=[goal];
    for(let head=0;head<queue.length;head++){
      const s=queue[head];
      for(const i of level.rails)for(const p of [0,1,2]){
        const next=slide(level,s,i,p).s;
        if(table.has(next)) continue;
        queue.push(next);
        table.set(next,{i,to:+s[i],distance:table.get(s).distance+1});
      }
    }
    return table;
  }
  const levels=blueprints.map(prepare);
  const api={axis,normal,signs,levels,slide,routes,loosen,bounds,overlap};
  if(typeof module==='object' && module.exports) module.exports=api;
  else host.WoodLocks=api;
})(globalThis);
