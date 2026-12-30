/* On ice floors a push moves both grids. The graph includes the final
   step through a door and treats an entire slide as one push. */
(() => {
  'use strict';
  const arrows = 'URDL', dx = [0,1,0,-1], dy = [-1,0,1,0];
  const id = s => s.won ? -1 : s.m + 32*(s.h + 32*(s.b+1 + 32*s.k));
  function grid(str) {
    const rows = str.split('/'), w = rows[0].length, h = rows.length, cells = rows.join('');
    const near = [...cells].map((_,p) => dx.map((x,d) => {
      const u = p%w + x, v = Math.floor(p/w) + dy[d];
      return u<0 || u>=w || v<0 || v>=h ? -1 : v*w+u;
    }));
    return {w,h,cells,near};
  }
  // An exit is an edge of the room. The house must stand on the near
  // side of the flag, facing it with that same edge.
  function level([room, exits, map], picnic=false, skid=false) {
    const inside = grid(room), outside = grid(picnic ? map : map.replace('C','.'));
    const a = inside.cells, z = outside.cells, flag = z.indexOf('F');
    const doors = exits.split(' ').map(x => {
      const d = arrows.indexOf(x[0]), i = +x.slice(1), w=inside.w, h=inside.h;
      return {d,m:[i,i*w+w-1,(h-1)*w+i,i*w][d],h:outside.near[flag][(d+2)%4]};
    });
    const start = {m:a.indexOf('m'),h:z.indexOf('H'),b:a.indexOf('b'),k:0};
    const plate = a.indexOf('o'), items = [];
    [...z].forEach((c,p) => { if(c==='K'||c==='C') items.push({p,c,bit:1<<items.length}); });
    const latch = plate<0 ? 0 : 1<<items.length;
    const goal = (1<<items.length)-1;
    const aligned = s => doors.find(door => door.h===s.h);
    const missing = s => items.filter(i=>!(s.k&i.bit));
    const ready = s => !!aligned(s) && (s.k&goal)===goal;
    function move(s,d) {
      if(s.won || !Number.isInteger(d) || d<0 || d>3) return {error:'invalid'};
      let {m,h,b,k} = s;
      const t=inside.near[m][d];
      if(t>=0) {
        if(a[t]==='#') return {error:'closet',at:t};
        if(t===b) {
          const u=inside.near[b][d];
          if(u<0 || a[u]==='#') return {error:'stuck',at:b};
          b=u;
          if(b===plate) k|=latch;
        }
        return {m:t,h,b,k};
      }
      const door=doors.find(r=>r.m===m && r.d===d);
      if(door) {
        if(door.h!==h) return {error:'door'};
        if(!ready(s)) return {error:missing(s).some(i=>i.c==='K')?'needKey':'needCheese'};
        return {m,h,b,k,won:true};
      }
      do {
        const u=outside.near[h][d];
        if(u<0 || z[u]==='#' || z[u]==='F' || (z[u]==='G' && !(k&latch))) {
          if(h!==s.h) break;
          return {error:u<0?'edge':z[u]==='F'?'flag':z[u]==='G'?'gate':'rock',at:u};
        }
        h=u;
      } while(z[h]==='~');
      if(skid){
        // The house gains momentum. Furniture, like a wall, can stop the mouse.
        const back=(d+2)%4;
        for(;;){
          const v=inside.near[m][back];
          if(v<0||a[v]==='#'||v===b) break;
          m=v;
        }
      }
      for(const item of items) if(item.p===h) k|=item.bit;
      return {m,h,b,k};
    }
    return {inside,outside,doors,flag,start,items,latch,plate,aligned,missing,ready,move,picnic,skid};
  }
  function analyze(L) {
    // Build reverse edges once so hints remain exact after detours, changes
    // of furniture position, one-way slides, pickups and any number of undos.
    const prev=new Map([[id(L.start),[]],[-1,[]]]), states=[L.start];
    for(let i=0;i<states.length;i++){
      const s=states[i];
      for(let d=0;d<4;d++){
        const t=L.move(s,d);
        if(t.error) continue;
        const v=id(t);
        if(!prev.has(v)){prev.set(v,[]);states.push(t);}
        prev.get(v).push(id(s));
      }
    }
    const dist=new Map([[-1,0]]), queue=[-1];
    for(let i=0;i<queue.length;i++){
      const v=queue[i];
      for(const u of prev.get(v)) if(!dist.has(u)){
        dist.set(u,dist.get(v)+1);queue.push(u);
      }
    }
    const left=s=>dist.get(id(s))??Infinity;
    function hint(s) {
      const n=left(s);
      if(!Number.isFinite(n) || n===0) return -1;
      return dx.findIndex((_,d)=>{
        const t=L.move(s,d);
        return !t.error && left(t)===n-1;
      });
    }
    return {left,hint,par:left(L.start),count:states.length,dead:prev.size-dist.size};
  }
  const engine={arrows,dx,dy,id,level,analyze};
  if(typeof module==='object') module.exports=engine;
  else window.Cottage=engine;
})();