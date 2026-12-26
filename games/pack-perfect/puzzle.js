/* Integer lattice. Local +y points to the front of the case, +z points up.
   Orientation is shared by the renderer, collisions, hint search and saves. */
const Packing = (() => {
  'use strict';
  const unit = [1,0,0, 0,1,0, 0,0,1];
  const mul = (a,b) => a.map((_,i) => {
    const r = i-i%3, c = i%3;
    return a[r]*b[c] + a[r+1]*b[c+3] + a[r+2]*b[c+6];
  });
  const transform = (m,x,y,z) => [x*m[0]+y*m[1]+z*m[2], x*m[3]+y*m[4]+z*m[5], x*m[6]+y*m[7]+z*m[8]];
  function turn(axis, rad = Math.PI/2) {
    const c = Math.cos(rad), s = Math.sin(rad);
    if(axis === 'x') return [1,0,0, 0,c,-s, 0,s,c];
    if(axis === 'y') return [c,0,s, 0,1,0, -s,0,c];
    return [c,-s,0, s,c,0, 0,0,1];
  }
  const rotations = [unit];
  const rotate = (r,axis) => {
    const m = mul(turn(axis),rotations[r]).map(Math.round);
    let i = rotations.findIndex(b=>b.every((n,j)=>n===m[j]));
    if(i < 0) i = rotations.push(m)-1;
    return i;
  };
  for(let i=0;i<rotations.length;i++) for(const axis of 'zxy') rotate(i,axis);
  function brick(w,d,h) {
    return Array.from({length:w*d*h},(_,i)=>[i%w,Math.floor(i/w)%d,Math.floor(i/(w*d))]);
  }
  const pieces = {
    camera:brick(2,1,1), bear:brick(1,1,1), cake:brick(1,1,1), flask:brick(1,1,2),
    roll:brick(3,1,1), pencils:brick(3,1,1), bag:brick(2,1,2), book:brick(2,2,1),
    lunch:brick(2,2,1), lamp:brick(1,1,2), boot:[[0,0,0],[0,1,0],[0,0,1]],
    pillow:brick(3,2,1).filter(([x,y])=>x!==1||!y),
    mallet:[[0,0,0],[1,0,0],[2,0,0],[1,1,0]]
  };
  const dims = cells => [0,1,2].map(i=>Math.max(...cells.map(c=>c[i]))+1);
  const shapes = {};
  for(const [key,raw] of Object.entries(pieces)){
    shapes[key] = rotations.map((m,r)=>{
      const points = raw.map(c=>transform(m,...c));
      const lo = [0,1,2].map(i=>Math.min(...points.map(c=>c[i])));
      const cells = points.map(c=>c.map((v,i)=>v-lo[i]));
      const [w,d,h] = dims(cells);
      const foot = cells.filter(([x,y,z])=>!cells.some(c=>c[0]===x&&c[1]===y&&c[2]<z));
      return {r,m,w,d,h,cells,foot,stamp:cells.map(c=>c.join('')).sort().join('-')};
    });
  }
  // ^ must remain upright, ! needs a clear column above. Each puzzle fills its case exactly.
  const levels = [
    ['421','book bear camera cake',2],
    ['421','roll flask camera bear'],
    ['331','pillow bear pencils'],
    ['322','bag lunch flask camera'],
    ['322','boot roll boot pencils'],
    ['332','flask^ book lamp^ lunch roll camera bear'],
    ['422','bag lamp^ boot boot lunch'],
    ['332','lunch cake^! book camera! roll pencils bear'],
    ['432','pillow camera! book boot boot roll flask^ bear cake^!'],
    ['323','boot flask^ lamp^ bag book camera! bear'],
    ['422','mallet boot boot camera! pencils bear'],
    ['332','pillow mallet lunch lamp^ camera! cake^!'],
    ['432','bag mallet pillow roll boot lamp^ camera! cake^!'],
    ['333','flask^ bag boot mallet book lunch roll camera! bear'],
    ['423','boot boot mallet roll pillow flask^ camera! cake^! bear'],
    ['333','mallet book lamp^ flask^ bag pillow pencils camera! cake^!']
  ].map(([size,keys,preset=0],index)=>{
    const [w,d,h]=size.split('').map(Number);
    const items=keys.split(' ').map((k,id)=>{
      const key=k.replace(/[!^]/g,'');
      return {key,id,up:k.includes('^'),soft:k.includes('!'),shapes:shapes[key]};
    });
    if(items.reduce((v,a)=>v+pieces[a.key].length,0)!==w*d*h) throw Error('Volume '+index);
    return {w,d,h,items,index,preset};
  });

  function board(L,placed) {
    const map=Array(L.w*L.d*L.h).fill(-1);
    const top=Array(L.w*L.d).fill(0);
    for(const {id,x,y,z,r} of placed){
      for(const [u,v,t] of L.items[id].shapes[r].cells){
        const col=x+u+L.w*(y+v);
        map[col+L.w*L.d*(z+t)]=id;
        top[col]=Math.max(top[col],z+t+1);
      }
    }
    return {map,top};
  }
  function drop(L,b,id,r,x,y) {
    const item=L.items[id], shape=item.shapes[r];
    const {w,d,h,m,foot}=shape;
    let z=0, error='';
    if(x<0||y<0||w+x>L.w||d+y>L.d) error='wide';
    else {
      const heights=foot.map(([u,v,t])=>b.top[x+u+(y+v)*L.w]-t);
      z=Math.max(...heights);
      if(foot.some(([u,v])=>{
        const col=x+u+(y+v)*L.w;
        return L.items[b.map[col+(b.top[col]-1)*L.w*L.d]]?.soft;
      })) error='crush';
      else if(z+h>L.h) error='high';
      else if(heights.some(a=>a!==z)) error='support';
      else if(item.soft && z+h<L.h) error='fragile';
    }
    if(item.up && m[8]!==1) error='upright';
    return {id,r,x,y,z,error};
  }
  const clean=p=>({id:p.id,r:p.r,x:p.x,y:p.y,z:p.z});
  function valid(L,list){
    if(!Array.isArray(list)||list.length>L.items.length) return false;
    const seen=new Set(),stack=[];
    for(const p of list){
      if(!p || !['x','y','z','r','id'].every(k=>Number.isInteger(p[k])&&p[k]>=0)||
          seen.has(p.id)||!L.items[p.id]?.shapes[p.r]) return false;
      const q=drop(L,board(L,stack),p.id,p.r,p.x,p.y);
      if(q.error||q.z!==p.z) return false;
      seen.add(p.id); stack.push(q);
    }
    return true;
  }
  function blocked(L,list,id) {
    const p=list.find(a=>a.id===id);
    if(!p) return false;
    const b=board(L,list);
    return L.items[id].shapes[p.r].foot.some(([u,v])=>{
      const col=p.x+u+(p.y+v)*L.w;
      return b.map[col+L.w*L.d*(b.top[col]-1)]!==id;
    });
  }

  // Exact cover over cells and piece identities. Vertical insertion is checked
  // separately: some complete tilings cannot be assembled from the top.
  const cache=new Map();
  function catalogue(L) {
    if(cache.has(L)) return cache.get(L);
    const volume=L.w*L.d*L.h;
    const groups=Array.from({length:volume+L.items.length},()=>[]);
    for(const item of L.items){
      const used=new Set();
      for(const {r,m,w,d,h,cells,stamp} of item.shapes){
        if((item.up&&m[8]!==1)||used.has(stamp)) continue;
        used.add(stamp);
        for(let z=0;z<=L.h-h;z++) for(let y=0;y<=L.d-d;y++) for(let x=0;x<=L.w-w;x++){
          if(item.soft&&z+h!==L.h) continue;
          const indices=cells.map(([u,v,t])=>x+u+L.w*(y+v+(z+t)*L.d));
          indices.push(volume+item.id);
          const row={p:{id:item.id,x,y,z,r},indices};
          for(const i of indices) groups[i].push(row);
        }
      }
    }
    cache.set(L,groups);
    return groups;
  }
  function solve(L,placed,limit=32000){
    const groups=catalogue(L), b=board(L,placed);
    const occupied=b.map.map(v=>v!==-1).concat(L.items.map(a=>placed.some(p=>p.id===a.id)));
    const selected=[];
    function assemble(){
      const left=selected.slice(), out=[];
      while(left.length){
        const state=board(L,placed.concat(out));
        const i=left.findIndex(p=>{
          const q=drop(L,state,p.id,p.r,p.x,p.y);
          return !q.error&&p.z===q.z;
        });
        if(i<0) return null;
        out.push(left.splice(i,1)[0]);
      }
      return out;
    }
    function find(){
      if(--limit<0) return null;
      let best=null;
      for(let i=0;i<groups.length;i++){
        if(occupied[i]) continue;
        const rows=[];
        for(const row of groups[i]){
          if(!row.indices.some(n=>occupied[n])) rows.push(row);
          if(best&&rows.length>=best.length) break;
        }
        if(!rows.length) return null;
        if(!best||best.length>rows.length) best=rows;
      }
      if(!best) return assemble();
      for(const row of best){
        for(const n of row.indices) occupied[n]=true;
        selected.push(row.p);
        const path=find();
        if(path) return path;
        for(const n of row.indices) occupied[n]=false;
        selected.pop();
        if(limit<0) break;
      }
      return null;
    }
    return find();
  }
  return {levels,rotations,unit,transform,mul,rotate,turn,drop,board,valid,blocked,solve,clean};
})();
if(typeof module!=='undefined') module.exports=Packing;
