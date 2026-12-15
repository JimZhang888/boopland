/* Finite-volume droplet on a 3 px lattice. A moving pressure source pulls
   equal-area parcels through the open part of the tube. The free boundary
   is the outermost occupied isobar. No accumulated integration error. */
const Glass = (() => {
  'use strict';
  const unit=3, spacing=36, margin=27, mass=925, tau=Math.PI*2;
  const clamp=t=>Math.max(0,Math.min(1,t));
  function mold(shape,x,y){
    const a=Math.atan2(x,-y),r=Math.hypot(x,y);
    switch(shape){
      case 0: {
        const v=y-2;
        return Math.hypot(x,v+Math.cbrt(x*x)*1.47);
      }
      case 1: return r/(1+.19*Math.cos(5*a));
      case 2: return Math.hypot(x,y*1.13)/(1+.48*Math.exp(-(((Math.abs(a)-.77)*5.4)**2)));
      case 3: return r/(1-.13*Math.cos(6*a));
      case 4: return Math.hypot(x*1.1,y)/(1-.09*Math.cos(a)+.36*Math.exp(-((a*2.45)**2)));
      case 5: return (Math.abs(x)**4+Math.abs(y)**4)**.25;
    }
  }
  // Trace oriented cell edges. The two filter passes round the staircase
  // without letting the painted contour wander far from its physical cells.
  function outlines(cells,mask,w){
    const next=new Map(),stride=w+1;
    for(const i of cells){
      const a=i+Math.floor(i/w);
      if(!mask[i-w])next.set(a,a+1);
      if(!mask[i+1])next.set(a+1,a+1+stride);
      if(!mask[i+w])next.set(a+1+stride,a+stride);
      if(!mask[i-1])next.set(a+stride,a);
    }
    const paths=[];
    for(const start of next.keys()){
      let p=start, pts=[];
      while(next.has(p)){
        pts.push([(p%stride-.5)*unit,(Math.floor(p/stride)-.5)*unit]);
        const k=next.get(p);next.delete(p);p=k;
      }
      const n=pts.length;
      if(n<4)continue;
      for(let j=0;j<2;j++)pts=pts.map(([x,y],i)=>{
        for(let d=1;d<=2;d++){
          const l=pts[(i+n-d)%n],r=pts[(i+d)%n];
          x+=l[0]+r[0]; y+=l[1]+r[1];
        }
        return [x/5,y/5];
      });
      paths.push(pts.filter((_,i)=>i%2===0));
    }
    return paths;
  }
  function make(g,wide){
    const list=Object.values(g.nodes),nodes={},links={};
    const X=n=>wide?n.y:n.x,Y=n=>wide?n.x:n.y;
    const minX=Math.min(...list.map(X)),minY=Math.min(...list.map(Y));
    const w=(Math.max(...list.map(X))-minX)*spacing+2*margin+1;
    const h=(Math.max(...list.map(Y))-minY)*spacing+2*margin+1;
    const glass=new Uint8Array(w*h),cup=glass.slice(),open=glass.slice(),ink=glass.slice();
    for(const n of list){
      const a=(X(n)-minX)*spacing+margin,b=(Y(n)-minY)*spacing+margin;
      const c=n.id, end=c===g.goal,start=c===g.start, cells=[];
      for(let y=-25;y<=25;y++)for(let x=-25;x<=25;x++){
        const i=a+x+(b+y)*w;
        if(end)cells.push([i,mold(g.shape,x,y)]);
        else if(Math.hypot(x,y)<=(start?19.3:11.3))cells.push(i);
      }
      if(end){
        cells.sort((a,b)=>a[1]-b[1]);
        cells.splice(mass);
        cells.forEach(([i],j)=>{cup[i]=1;cells[j]=i});
      }
      for(const i of cells)glass[i]=1;
      nodes[c]={id:c,a,b,x:a*unit,y:b*unit,cells};
    }
    const edges=g.edges.map(e=>{
      const a=nodes[e.a.id],b=nodes[e.b.id],dx=Math.sign(b.a-a.a),dy=Math.sign(b.b-a.b);
      const cells=[];
      for(let t=0;t<=spacing;t++){
        const radius=e.thin?5+4*Math.cos(t/spacing*Math.PI)**4:8.45;
        for(let z=-Math.floor(radius);z<=radius;z++){
          const i=a.a+t*dx+z*dy+(a.b+t*dy+z*dx)*w;
          glass[i]=1;cells.push(i);
        }
      }
      links[a.id+b.id]=links[b.id+a.id]=cells;
      return {a,b,thin:e.thin};
    });
    const shell=outlines([...glass.keys()].filter(i=>glass[i]),glass,w);
    const target=outlines(nodes[g.goal].cells,cup,w);
    // Binary min heap for the pressure front. Mark on pop so diagonals
    // cannot skip a barrier. Scratch buffers are reused between frames.
    const ids=new Int32Array(w*h),values=new Float64Array(w*h),cost=values.slice();
    let size=0;
    function push(i,v){
      if(cost[i]<=v)return;
      cost[i]=v;
      let k=++size;
      while(k>1&&values[k>>1]>v){
        ids[k]=ids[k>>1];values[k]=values[k>>1];k>>=1;
      }
      ids[k]=i;values[k]=v;
    }
    function pop(){
      const i=ids[1],last=ids[size],v=values[size--];
      let k=1;
      while(k*2<=size){
        let j=k*2;
        if(j<size&&values[j+1]<values[j])j++;
        if(values[j]>=v)break;
        ids[k]=ids[j];values[k]=values[j];k=j;
      }
      ids[k]=last;values[k]=v;
      return i;
    }
    const dirs=[1,w,-1,-w,1+w,w-1,-1-w,1-w,2+w,2*w+1,2*w-1,w-2,-w-2,-2*w-1,1-2*w,2-w];
    const near=[1,w,w,-1,-1,-w,-w,1];
    function flow(path,phase=1,settle=0){
      const end=path.at(-1),head=nodes[end],from=nodes[path.at(-2)]||head;
      const x=from.a+(head.a-from.a)*phase,y=from.b+(head.b-from.b)*phase;
      const dx=Math.sign(head.a-from.a),dy=Math.sign(head.b-from.b);
      open.fill(0);ink.fill(0);cost.fill(Infinity);size=0;
      // The nose advances one compliant cap ahead of the source. Only
      // opened glass is reachable, even behind a corner or during undo.
      for(let j=0;j<path.length;j++){
        const n=nodes[path[j]],last=j===path.length-1&&j>0;
        for(const cells of [n.cells,links[path[j-1]+path[j]]||[]]){
          for(const i of cells){
            if(!last){open[i]=1;continue}
            const u=i%w-x,v=Math.floor(i/w)-y;
            const reach=10.2+clamp((phase-.62)/.38)*15;
            if(u*dx+v*dy<=0||u*u+v*v<=reach*reach)open[i]=1;
          }
        }
      }
      for(let u=Math.floor(x);u<=Math.ceil(x);u++)for(let v=Math.floor(y);v<=Math.ceil(y);v++){
        const i=u+v*w;if(open[i])push(i,Math.hypot(x-u,y-v));
      }
      const cells=[], suction=end===g.goal?clamp((phase-.68)/.32)*.5+settle*.5:0;
      while(size&&cells.length<mass){
        const i=pop();if(ink[i])continue;
        ink[i]=1;cells.push(i);
        for(let d=0;d<16;d++){
          const j=i+dirs[d];
          if(!open[j]||ink[j])continue;
          if(d>=8){
            if(!open[i+near[d-8]]||!open[j-near[d-8]])continue;
          }else if(d>=4&&(!open[i+dirs[d-4]]||!open[i+dirs[(d-3)%4]]))continue;
          const pressure=suction&&!cup[j]?1+50*suction**5:1;
          push(j,cost[i]+pressure*(d<4?1:d<8?Math.SQRT2:Math.sqrt(5)));
        }
      }
      return {x:x*unit,y:y*unit,dx,dy,paths:outlines(cells,ink,w),cells,mask:ink,open};
    }
    return {w,h,width:w*unit,height:h*unit,nodes,edges,shell,target,glass,cup,flow};
  }
  return {make,mass,unit};
})();
if(typeof module==='object')module.exports=Glass;