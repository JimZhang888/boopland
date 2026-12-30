// Coordinates within the unfolded room are xyz digits: right, down, toward you.
// Frame entries are signed local axes. Only the middle axis sets gravity.
(function (root) {
  'use strict';
  const xyz = p => [Math.floor(p / 100), Math.floor(p / 10) % 10, p % 10];
  const stride = [0, 100, 10, 1];
  function turn([x,y,z], action) {
    switch (action) {
      case 'L': return [y,-x,z];
      case 'R': return [-y,x,z];
      case 'U': return [x,-z,y];
      case 'D': return [x,z,-y];
      default: return [x,y,z];
    }
  }
  function create({size, start, fish, blocks=[], rugs=[], grips=rugs.length, water=[], rails={}, yarn=[], magnets=[]}) {
    const dims = xyz(size);
    const directions = {};
    const cells = [];
    for(let x=0; x<dims[0]; x++) for(let y=0; y<dims[1]; y++) for(let z=0; z<dims[2]; z++) {
      const id = 100*x + 10*y + z;
      if(!blocks.includes(id)) cells.push(id);
    }
    for(const d of [-3,-2,-1,1,2,3]) {
      const axis = Math.abs(d);
      const step = stride[axis] * Math.sign(d);
      const walls = new Int16Array(500);
      for(const p of cells) {
        let end = p;
        while(cells.includes(end+step)) end += step;
        walls[p] = end;
      }
      directions[d] = {walls,step,axis};
    }
    const goal = (1 << fish.length)-1;
    const initial = () => ({p:start.slice(), frame:[1,2,3], held:false, grips, mask:0, wet:false});
    const canGrip = s => s.held || (s.grips>0 && rugs.includes(s.p[0]));
    const won = s => s.mask === goal;
    // A cabinet that lands on a magnetic catch is fixed on subsequent turns.
    // Yarn and the kitten pass through a vacant catch.
    const latched=(s,i)=>i>0&&!yarn.includes(i)&&magnets.includes(s.p[i]);
    // Settle each gravity column from its bottom upwards. A latched cat or
    // transverse rail is an obstacle just like a fixed shelf.
    function move(s, a) {
      if(s.wet || won(s)) return null;
      let held = s.held, n = s.grips;
      if(a==='G') {
        if(!canGrip(s)) return null;
        held = !held;
        if(held) return {...s, held, grips:n-1};
      } else if(!['L','R','U','D'].includes(a)) return null;
      const frame = turn(s.frame, a);
      const {walls,step,axis} = directions[frame[1]];
      const p = s.p.slice();
      const direction = Math.sign(step);
      const fixed=i=>(!i && held) || (rails[i] && rails[i]!==axis) || latched(s,i);
      for(let i=0; i<p.length; i++) {
        if(fixed(i)) continue;
        let end = walls[p[i]];
        for(let j=0; j<p.length; j++) {
          if(i===j || walls[s.p[j]]!==walls[p[i]] || (s.p[j]-p[i])*direction<=0) continue;
          if(fixed(j)) {
            if((s.p[j]-end)*direction<=0) end = s.p[j]-step;
          }
        }
        // Every loose piece ahead occupies one cell at the far end.
        let offset = 0;
        for(let j=0; j<p.length; j++) {
          if(i!==j && walls[s.p[j]]===walls[p[i]] && (s.p[j]-p[i])*direction>0 && (end-s.p[j])*direction>=0) offset++;
        }
        p[i]=end-offset*step;
      }
      const caught = fish.indexOf(p[0]);
      const mask = s.mask | (held || caught<0 ? 0 : 1 << caught);
      return {p,frame,held,grips:n,mask,wet:water.includes(p[0])};
    }

    // A bucket per flip count. Paw actions cost no turns. A different yaw
    // permutes L/R/U/D but cannot change the set of reachable positions.
    function key(s) {
      let h = ((s.mask*4+s.grips)*2+Number(s.held))*7+s.frame[1]+3;
      for(const p of s.p) h=h*500+p;
      return h;
    }
    function solve(from=initial(),limit=60000) {
      const visited = new Set();
      let queue = [{s:from, path:''}];
      while(queue.length) {
        const next = [];
        for(let k=0;k<queue.length;k++) {
          const {s,path} = queue[k];
          if(won(s)) return path;
          if(s.wet) continue;
          const id=key(s);
          if(visited.has(id)) continue;
          if(visited.size>=limit) return undefined;
          visited.add(id);
          if(canGrip(s)) queue.push({s:move(s,'G'),path:path+'G'});
          for(const a of 'RLUD') {
            const dest=move(s,a);
            if(!dest.wet && !visited.has(key(dest))) next.push({s:dest,path:path+a});
          }
        }
        queue=next;
      }
      return null;
    }
    return {dims,cells,start,fish,blocks,rugs,grips,water,rails,yarn,magnets,latched,initial,canGrip,won,move,solve,key};
  }
  const api = {create,turn,xyz,flips:path=>path.replace(/G/g,'').length};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else root.FlipRoom=api;
})(globalThis);

