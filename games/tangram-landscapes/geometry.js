/* Coordinates are in small-triangle leg lengths. Angles are 45-degree steps. */
const Tangram = (() => {
  'use strict';
  const eps = 1e-8;
  const basic = [
    [[0,0],[2,0],[0,2]], [[0,0],[2,0],[0,2]],
    [[0,0],[1,1],[-1,1]], [[0,0],[1,0],[1,1],[0,1]],
    [[0,0],[1,0],[2,1],[1,1]], [[0,0],[1,0],[0,1]], [[0,0],[1,0],[0,1]]
  ];
  function center(poly) {
    return poly.reduce(([x,y], p) => [x+p[0]/poly.length,y+p[1]/poly.length], [0,0]);
  }
  const blocks = basic.map(poly => {
    const [x,y] = center(poly);
    return poly.map(([a,b]) => [a-x,b-y]);
  });
  function polygon({id,x,y,turn,flip}) {
    const angle = turn*Math.PI/4, c=Math.cos(angle), s=Math.sin(angle);
    return blocks[id].map(([u,v]) => {
      const a = flip ? -u : u;
      return [x+a*c-v*s, y+a*s+v*c];
    });
  }
  function bounds(points) {
    const xs=points.map(p=>p[0]), ys=points.map(p=>p[1]);
    const l=Math.min(...xs), t=Math.min(...ys), r=Math.max(...xs), b=Math.max(...ys);
    return {l,t,r,b,w:r-l,h:b-t};
  }
  const edges = poly => poly.map((p,i) => [p,poly[(i+1)%poly.length]]);
  const cross = (ax,ay,bx,by) => ax*by-ay*bx;
  function intervals(polys,x) {
    const spans=[];
    for (const poly of polys) {
      const ys=[];
      for (let i=0,j=poly.length-1;i<poly.length;j=i++) {
        const a=poly[i], b=poly[j];
        if ((a[0]>x)!==(b[0]>x)) ys.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
      }
      if (ys.length) spans.push([Math.min(...ys),Math.max(...ys)]);
    }
    spans.sort((a,b)=>a[0]-b[0]);
    const merged=[];
    for (const range of spans) {
      const prev=merged[merged.length-1];
      if (prev && range[0]<=prev[1]+eps) prev[1]=Math.max(prev[1],range[1]);
      else merged.push(range);
    }
    return merged;
  }
  // Edge intersections partition the plane into strips with linear cross-sections.
  // A midpoint slice integrates each strip exactly, including triple overlaps.
  function measure(target, pieces) {
    const lines=target.concat(pieces).flatMap(edges);
    const xs=lines.map(([a])=>a[0]);
    for(let i=0;i<lines.length;i++) {
      const [a,b]=lines[i], dx=b[0]-a[0], dy=b[1]-a[1];
      for(let j=0;j<i;j++) {
        const [c,d]=lines[j], ex=d[0]-c[0], ey=d[1]-c[1];
        const det=cross(dx,dy,ex,ey);
        if(Math.abs(det)<eps) continue;
        const t=cross(c[0]-a[0],c[1]-a[1],ex,ey)/det;
        const u=cross(c[0]-a[0],c[1]-a[1],dx,dy)/det;
        if(t>0 && t<1 && u>0 && u<1) xs.push(a[0]+t*dx);
      }
    }
    xs.sort((a,b)=>a-b);
    let covered=0, union=0;
    for(let i=1;i<xs.length;i++) {
      const width=xs[i]-xs[i-1];
      if(width<eps) continue;
      const x=(xs[i]+xs[i-1])/2, goal=intervals(target,x), placed=intervals(pieces,x);
      for(const [top,bottom] of placed) {
        union+=(bottom-top)*width;
        for(const [a,b] of goal) covered+=Math.max(0, Math.min(b,bottom)-Math.max(a,top))*width;
      }
    }
    const coverage=Math.min(1,covered/8), overlap=Math.max(0,(8-union)/8);
    const outside=Math.max(0,(union-covered)/8);
    return {coverage,overlap,outside,won:pieces.length===7 && coverage>=1-eps && outside<=eps && overlap<=eps};
  }
  // Split the edges at T-junctions before cancelling shared segments. Only
  // the actual silhouette perimeter (including holes) is magnetic.
  function outline(polys) {
    const points=polys.flat(), segments=new Map();
    const key=p=>p.map(x=>Math.round(x*1e6)).join(',');
    for (const [a,b] of polys.flatMap(edges)) {
      const dx=b[0]-a[0], dy=b[1]-a[1], len=dx*dx+dy*dy;
      const ts=[0,1];
      for(const p of points){
        if(Math.abs(cross(dx,dy,p[0]-a[0],p[1]-a[1]))>eps) continue;
        const t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/len;
        if(t>eps && t<1-eps) ts.push(t);
      }
      ts.sort((x,y)=>x-y);
      for(let i=1;i<ts.length;i++) {
        if(ts[i]-ts[i-1]<eps) continue;
        const seg=[ts[i-1],ts[i]].map(t=>[a[0]+dx*t,a[1]+dy*t]);
        const k=seg.map(key).sort().join('|');
        if(segments.has(k)) segments.delete(k); else segments.set(k,seg);
      }
    }
    return [...segments.values()];
  }
  function alignment(poly,segments,radius) {
    let vertex=null, edge=null;
    function keep(old,x,y) {
      const length=Math.hypot(x,y);
      return length<=radius && (!old || length<old.length) ? {x,y,length} : old;
    }
    for(const [a,b] of edges(poly)) for(const [c,d] of segments) {
      for(const p of [a,b]) for(const q of [c,d]) vertex=keep(vertex,q[0]-p[0],q[1]-p[1]);
      const dx=d[0]-c[0],dy=d[1]-c[1],len=Math.hypot(dx,dy);
      const ux=dx/len,uy=dy/len;
      if(Math.abs(cross(b[0]-a[0],b[1]-a[1],ux,uy))>0.0001) continue;
      const ta=(a[0]-c[0])*ux+(a[1]-c[1])*uy, tb=(b[0]-c[0])*ux+(b[1]-c[1])*uy;
      if(Math.min(len,Math.max(ta,tb))-Math.max(0,Math.min(ta,tb))<0.15) continue;
      const distance=cross(ux,uy,a[0]-c[0],a[1]-c[1]);
      edge=keep(edge,distance*uy,-distance*ux);
    }
    return vertex || edge || {x:0,y:0};
  }
  // Convex SAT. Shared edges / tips are allowed.
  function intersects(a,b){
    for(const shape of [a,b]){
      for(let i=0,j=shape.length-1;i<shape.length;j=i++){
        const x=shape[i][1]-shape[j][1],y=shape[j][0]-shape[i][0];
        let al=Infinity, ah=-Infinity, bl=Infinity, bh=-Infinity;
        for(const p of a){const v=p[0]*x+p[1]*y;al=Math.min(v,al);ah=Math.max(v,ah)}
        for(const p of b){const v=p[0]*x+p[1]*y;bl=Math.min(v,bl);bh=Math.max(v,bh)}
        if(ah<=bl+eps || bh<=al+eps)return false;
      }
    }
    return true;
  }
  // An edge joint can be partial. A shared corner or overlapping paper
  // is not a joint, even when two of the outlines happen to be collinear.
  function joined(a,b){
    if(intersects(a,b))return false;
    for(const [p,q] of edges(a)){
      const dx=q[0]-p[0], dy=q[1]-p[1], len=Math.hypot(dx,dy);
      for(const [r,s] of edges(b)){
        if([r,s].some(v=>Math.abs(cross(dx,dy,v[0]-p[0],v[1]-p[1]))>eps))continue;
        const projection=v=>((v[0]-p[0])*dx+(v[1]-p[1])*dy)/len;
        const u=projection(r),v=projection(s);
        if(Math.min(len,Math.max(u,v))-Math.max(0,Math.min(u,v))>eps)return true;
      }
    }
    return false;
  }
  function assembly(pieces,id){
    const lead=pieces.find(p=>p.id===id&&p.space==='target');
    if(!lead)return [];
    const list=[lead],placed=pieces.filter(p=>p.space==='target');
    for(const p of list)for(const q of placed){
      if(!list.includes(q)&&joined(polygon(p),polygon(q)))list.push(q);
    }
    return list.length>1?list.map(p=>({...p})):[];
  }
  function rigid(list,x,y,turn=0){
    const [lead]=list;
    const c=Math.cos(turn*Math.PI/4),s=Math.sin(turn*Math.PI/4);
    return list.map(p=>{
      const a=p.x-lead.x,b=p.y-lead.y;
      return {...p,turn:(p.turn+turn+8)%8,x:x+a*c-b*s,y:y+a*s+b*c};
    });
  }
  const size=[2,2,1,1,1,.5,.5];
  const signature=poly=>poly.map(p=>p.map(v=>Math.round(v*1e6)).join(',')).sort().join('|');
  const pieceType=[0,0,2,3,4,5,5];
  const poseKey=p=>signature(polygon({...p,x:0,y:0}));
  // Search a finite set of vertex-aligned dissections for magnets and hints.
  // Scoring never depends on this set. A new drawing always contributes its own vertices.
  function solve(tiles){
    const area=bounds(tiles.flat()), vertices=tiles.flat(), options=[], result=[];
    for(const id of [0,2,3,4,5]){
      const orientations=new Set(), seen=new Set(), list=options[id]=[];
      for(const flip of id===4?[false,true]:[false])for(let turn=0;turn<8;turn++){
        const p={id,turn,flip,x:0,y:0}, key=poseKey(p);
        if(orientations.has(key))continue;
        orientations.add(key);
        const local=polygon(p), b=bounds(local);
        for(const [u,v] of local)for(const [a,bv] of vertices){
          const x=a-u, y=bv-v;
          if(x+b.l<area.l-eps||x+b.r>area.r+eps||y+b.t<area.t-eps||y+b.b>area.b+eps)continue;
          const k=key+'@'+Math.round(x*1e6)+','+Math.round(y*1e6);
          if(seen.has(k))continue;
          seen.add(k);
          const poly=polygon({...p,x,y});
          if(measure(tiles,[poly]).coverage*8>=size[id]-eps)list.push({...p,x,y,key,poly,index:list.length});
        }
      }
    }
    const stack=[], order=[0,1,4,3,2,5,6];
    function visit(i){
      if(i===7){result.push(stack.slice());return}
      const id=order[i], type=pieceType[id];
      for(const candidate of options[type]){
        if(type!==id && stack[type].index>=candidate.index)continue;
        if(stack.some(q=>q && intersects(q.poly,candidate.poly)))continue;
        stack[id]=candidate;visit(i+1);stack[id]=null;
      }
    }
    visit(0);
    return result;
  }
  const matches=(p,q)=>pieceType[p.id]===pieceType[q.id] && poseKey(p)===q.key && Math.hypot(p.x-q.x,p.y-q.y)<1e-6;
  // Prefer a complete continuation with the most pieces already in place.
  function continuation(solutions,placed){
    let best, max=-1;
    for(const solution of solutions){
      const open=solution.slice();
      const used=[];
      for(const p of placed){
        const i=open.findIndex(q=>matches(p,q));
        if(i<0)continue;
        open.splice(i,1);used.push(p.id);
      }
      if(used.length>max){best={open,used,solution};max=used.length}
    }
    return best;
  }
  function magnet(solutions,p,radius){
    let best=null, d=radius;
    const key=poseKey(p);
    for(const solution of solutions)for(const q of solution){
      if(pieceType[p.id]!==pieceType[q.id]||key!==q.key)continue;
      const dist=Math.hypot(p.x-q.x,p.y-q.y);
      if(dist<=d){best=q;d=dist}
    }
    return best;
  }
  return {blocks, polygon, center, bounds, edges, outline, measure, alignment, joined, assembly, rigid,
    size,intersects,signature,pieceType,poseKey,solve,continuation,magnet};
})();
if (typeof module !== 'undefined') module.exports=Tangram;
