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
    blocks:[[0,0,0],[1,0,0],[0,1,0],[0,0,1]],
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
  // ^ upright, ! fragile, 1–4 first items to unpack in that order.
  // Only an earlier pickup may sit on a numbered item.
  const firstMaster=16;
  const priority=item=>item?.rank||Infinity;
  function level([size,keys,preset=0],index){
    const [w,d,h]=size.split('').map(Number);
    const items=keys.split(' ').map((k,id)=>{
      const key=k.replace(/[!^0-9]/g,'');
      return {key,id,up:k.includes('^'),soft:k.includes('!'),rank:Number(k.match(/\d/)?.[0]||0),shapes:shapes[key]};
    });
    if(items.reduce((v,a)=>v+pieces[a.key].length,0)!==w*d*h) throw Error('Volume '+index);
    const pickup=items.filter(a=>a.rank).sort((a,b)=>a.rank-b.rank);
    if(pickup.some((a,i)=>a.rank!==i+1))throw Error('Order '+index);
    return {w,d,h,items,index,preset,pickup};
  }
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
    ['333','mallet book lamp^ flask^ bag pillow pencils camera! cake^!'],
    ['332','blocks2 boot1 mallet lamp^ flask^ roll'],
    ['432','blocks3 mallet2 lamp^ book pillow1 boot camera!'],
    ['432','blocks blocks2 lamp^ flask^ book roll3 boot1 camera!'],
    ['432','book lunch mallet2 mallet3 pillow1 roll'],
    ['333','boot mallet2 pillow4 lamp^ flask^ lunch3 book1 pencils'],
    ['333','blocks blocks4 book boot2 pillow1 mallet3 roll'],
    ['423','blocks2 pillow1 pillow mallet4 roll3 pencils'],
    ['433','blocks4 blocks3 mallet book^ lunch^ pillow1 pillow2 roll pencils']
  ].map(level);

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
      else if(L.pickup.length&&foot.some(([u,v])=>{
        const col=x+u+(y+v)*L.w;
        const base=L.items[b.map[col+(b.top[col]-1)*L.w*L.d]];
        return priority(base)<priority(item);
      })) error='order';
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

  // Lift the selected item and every item it supports, including bridges
  // spanning two bases. Reinsert the group without shearing it or leaving
  // air pockets. Independent items stay exactly where they were.
  function shift(L,list,id,dx=0,dy=0,spin=false){
    const base=list.find(p=>p.id===id);
    if(!base||!Number.isInteger(dx)||!Number.isInteger(dy))return null;
    const {map}=board(L,list),layer=L.w*L.d;
    const stack=[],rest=[],moving=new Set([id]);
    for(const p of list){
      const shape=L.items[p.id].shapes[p.r];
      if(shape.foot.some(([x,y,z])=>moving.has(map[p.x+x+(p.y+y)*L.w+(p.z+z-1)*layer])))moving.add(p.id);
      (moving.has(p.id)?stack:rest).push(p);
    }
    const minX=Math.min(...stack.map(p=>p.x)),minY=Math.min(...stack.map(p=>p.y));
    const maxY=Math.max(...stack.map(p=>p.y+L.items[p.id].shapes[p.r].d));
    let lift;
    for(const p of stack){
      const x=dx+(spin?minX+maxY-p.y-L.items[p.id].shapes[p.r].d:p.x);
      const y=dy+(spin?minY+p.x-minX:p.y);
      const result=drop(L,board(L,rest),p.id,spin?rotate(p.r,'z'):p.r,x,y);
      if(result.error)return null;
      lift??=result.z-p.z;
      if(result.z-p.z!==lift)return null;
      rest.push(clean(result));
    }
    return rest;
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
          if((item.soft||item.rank===1)&&z+h!==L.h) continue;
          // Nothing can cover the first pickup, so every column it
          // touches must reach the lid.
          if(item.rank===1&&cells.some(([u,v,t])=>z+t<L.h-1&&
            !cells.some(([i,j,k])=>i===u&&j===v&&k===t+1)))continue;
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
    const layer=L.w*L.d,owner=b.map.slice();
    function conflicts(row){
      if(row.indices.some(n=>occupied[n]))return true;
      if(!L.pickup.length)return false;
      const rank=priority(L.items[row.p.id]);
      for(let j=0;j<row.indices.length-1;j++){
        const i=row.indices[j],lo=owner[i-layer],hi=owner[i+layer];
        if(lo>=0&&priority(L.items[lo])<rank)return true;
        if(hi>=0&&priority(L.items[hi])>rank)return true;
      }
      return false;
    }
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
          if(!conflicts(row))rows.push(row);
          if(best&&rows.length>=best.length) break;
        }
        if(!rows.length) return null;
        if(!best||best.length>rows.length) best=rows;
      }
      if(!best) return assemble();
      for(const row of best){
        for(const n of row.indices){occupied[n]=true;if(n<owner.length)owner[n]=row.p.id}
        selected.push(row.p);
        const path=find();
        if(path) return path;
        for(const n of row.indices){occupied[n]=false;if(n<owner.length)owner[n]=-1}
        selected.pop();
        if(limit<0) break;
      }
      return null;
    }
    return find();
  }
  return {levels,firstMaster,rotations,unit,transform,mul,rotate,turn,drop,board,valid,blocked,shift,solve,clean};
})();
if(typeof module!=='undefined') module.exports=Packing;
