// Canonical stone 400 × 400. Sampled contacts include crossings between events.
const Syrup = (() => {
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 function samples(line) {
   const out=[line[0]];
   for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i],n=Math.ceil(dist(a,b)/3);
     for(let j=1;j<=n;j++) out.push(a.map((value,k)=>value+(b[k]-value)*j/n));
   }
   return out;
 }
 function mesh(lines) {
   const cells=new Map(), pts=[];
   lines.forEach((line,i)=>samples(line).forEach(p=>{
     const key=Math.floor(p[0]/16)+Math.floor(p[1]/16)*32;
     if(!cells.has(key))cells.set(key,[]);
     const item={p,i};
     cells.get(key).push(item);
     pts.push(item);
   }));
   function near(p,r=16,test=()=>true){
     const u=Math.floor(p[0]/16),v=Math.floor(p[1]/16), n=Math.ceil(r/16);
     let best=null,d=r*r;
     for(let x=u-n;x<=u+n;x++)for(let y=v-n;y<=v+n;y++){
       const bin=cells.get(x+y*32);
       if(!bin)continue;
       for(const entry of bin){
         const q=entry.p,h=(q[0]-p[0])**2+(q[1]-p[1])**2;
         if(h<=d && test(entry,h)) {best=entry; d=h;}
       }
     }
     return best;
   }
   return {pts,near};
 }
 function attached(grid,anchor){
   const root=grid.near(anchor,23);
   if(!root)return new Set();
   const group=new Set([root.i]), adj=[];
   for(const {p,i} of grid.pts){
     adj[i]??=new Set();
     // Visit every matching neighbour, including triple junctions.
     grid.near(p,18,({p:q,i:j},d)=>{
       if(i!==j && d<=((p[2]+q[2])/2+2)**2){
         adj[i].add(j);
         (adj[j]??=new Set()).add(i);
       }
       return false;
     });
   }
   group.forEach(i=>adj[i].forEach(j=>group.add(j)));
   return group;
 }
 // A cold fragment moves as a rigid body. Constrain its total motion
 // once, so its edges, crossings and widths survive contact with the rim.
 function touching(lines,group,anchorGrid){
   for(const i of group)for(const p of samples(lines[i])){
     const hit=anchorGrid.near(p,18,({p:q},d)=>d<=((p[2]+q[2])/2+2)**2);
     if(hit)return true;
   }
   return false;
 }
 function slide(lines,group,dx,dy){
   if(!group?.size)return lines;
   for(const i of group)for(const [x,y] of lines[i]){
     dx=Math.max(-x,Math.min(400-x,dx));
     dy=Math.max(-y,Math.min(400-y,dy));
   }
   if(!dx&&!dy)return lines;
   return lines.map((line,i)=>group.has(i)?line.map(([x,y,w])=>[x+dx,y+dy,w]):line);
 }
 function length(line){
   return line.slice(1).reduce((s,p,i)=>s+dist(p,line[i]),0)+8;
 }
 function recipe(lines){
   return {...mesh(lines),len:lines.reduce((s,l)=>s+length(l),0)};
 }
 // Extra retracing reduces neatness directly, so the two displayed targets are sufficient.
 function assess(lines,target,anchor,master=false){
   const grid=mesh(lines);
   const held=anchor?attached(grid,anchor):new Set(lines.keys());
   const loose=lines.length-held.size;
   const taken=lines.filter((_,i)=>held.has(i)), candy=loose?mesh(taken):grid;
   const total=lines.reduce((s,l)=>s+length(l),0);
   if(!target) return {held,loose,win:!loose && total-8*lines.length>=32,score:0};
   const radius=master?10:16;
   let hits=0, right=0;
   for(const {p} of target.pts) if(candy.near(p,radius))hits++;
   for(const {p} of grid.pts) if(target.near(p,radius))right++;
   const cover=Math.floor(100*hits/target.pts.length);
   const cost=total/target.len;
   const clean=Math.floor(100*right/Math.max(1,grid.pts.length)/Math.max(1,cost/1.16));
   const score=Math.round(.62*cover+.38*clean);
   const win=loose===0 && cover>=(master?94:80) && clean>=(master?88:69);
   return {held,loose,cover,clean,score,win};
 }
 return {mesh,recipe,dist,length,assess,attached,slide,touching};
})();
if(typeof module!=='undefined')module.exports=Syrup;