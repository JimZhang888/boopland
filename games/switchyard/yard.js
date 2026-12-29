'use strict';
// A timetable uses the station symbols in platform order. Repeated symbols
// give the dispatcher a choice. Spacing is measured along the rails.
const shifts = [
  // Orchards
  ['RB','RBBR',1,83,348],
  ['BR','RBRRB',0,91,302],
  ['RBY','BRYB',0,87,334],
  ['YBR','RYBBR',3,96,310],
  ['BRY','YBRBYR',1,103,284],
  ['RYB','BRYYRBR',2,109,263],
  // Riverside
  ['RBYG','RBGYBR',2,96,313],
  ['GYRB','YRGBBRG',5,104,282],
  ['YBGR','BGYRGBYR',3,112,255],
  ['BGRY','YRGYBRBG',0,113,[278,221,305]],
  ['RYGB','RYGRBYBGY',7,120,241],
  ['GRBY','YRGRYBGRYB',3,123,[220,217,329,229]],
  // Shared platforms
  ['RBBY','RBYBRBBY',5,103,293],
  ['YRBY','YRYBYRBYY',1,107,267],
  ['BRGYR','RGBYRBGR',0,101,286],
  ['RGYBR','YRGBRBYGR',10,109,268],
  ['GBRYB','RBGBYBRGYB',7,116,[220,302,223]],
  ['BYRBG','YBGBRBYRBGY',12,121,234],
  // Snow express
  ['RYBGR','RBYGRYRBGR',5,114,[243,218,310]],
  ['BYRYG','YRGYBYGYBRY',13,120,227],
  ['GYRGB','GRGYBRGBYGR',8,125,[222,216,283]],
  ['BRGYR','RBGYRBRGYRBG',10,128,220],
  ['YBGRY','RYBYGRYGYBRY',2,132,[216,212,271,211]],
  ['RBGYR','YRBGRBYRGBRYGR',11,136,[212,219,255,209]],
];

function mixedOrder(index, previous, random = Math.random) {
  const queue = [...shifts[index][1]];
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  if (queue.join('') === previous) queue.push(queue.shift());
  return queue.join('');
}

function buildYard(index, order = shifts[index][1], variant=0) {
  const [base,,initial,speed,gap] = shifts[index];
  // Pair each station rotation with both branch layouts, even on
  // shifts with an even number of stops.
  const offset=variant?Math.ceil(variant/2)%base.length:0;
  const platforms=base.slice(offset)+base.slice(0,offset);
  const junctions=[], tracks=[], stops=[];
  // Stable coordinates and arc lengths keep all decision times unchanged on resize.
  function link(parent,end,side){
    const points=[{x:parent.x,y:parent.y,s:0}];
    let length=0;
    for(let i=1;i<=80;i++){
      const t=i/80, prev=points[i-1];
      const x=parent.x+(end.x-parent.x)*t;
      const y=parent.y+(end.y-parent.y)*t*t*(3-2*t);
      length+=Math.hypot(x-prev.x,y-prev.y);
      points.push({x,y,s:length});
    }
    const rail={parent,end,side,length,points};
    parent.out.push(rail);
    tracks.push(rail);
    return rail;
  }
  const origin={x:47,y:300,out:[]};
  function branch(node,tree,mask,bits){
    if(typeof tree==='number'){
      node.symbol=platforms[tree];
      node.mask=mask; node.bits=bits; stops.push(node);
      return;
    }
    node.id=junctions.length;
    junctions.push(node);
    for(let side=0;side<2;side++){
      const [x,y,next]=tree[side], child={x,y,out:[]};
      link(node,child,side);
      branch(child,next,mask | 1<<node.id,bits | side<<node.id);
    }
  }
  const mirror=index%2===1;
  const stop=(n,y)=>[913,y,n];
  let rootX=416, tree;
  switch(platforms.length){
    case 2:
      tree=[stop(0,146),stop(1,454)]; break;
    case 3:
      rootX=365;
      tree=mirror ? [stop(0,102),[620,403,[stop(1,300),stop(2,498)]]]
                   : [[620,197,[stop(0,102),stop(1,300)]],stop(2,498)]; break;
    case 4:
      rootX=354;
      tree=[[614,164,[stop(0,85),stop(1,233)]],[614,436,[stop(2,367),stop(3,515)]]]; break;
    case 5:
      rootX=335;
      tree=mirror ? [[570,139,[stop(0,72),stop(1,187)]],[520,403,[stop(2,300),[703,472,[stop(3,413),stop(4,528)]]]]]
                  : [[520,197,[[703,128,[stop(0,72),stop(1,187)]],stop(2,300)]],[570,461,[stop(3,413),stop(4,528)]]]; break;
  }
  if(variant){
    // Reroutes keep the timetable and departure spacing. A through line
    // can now bypass two switches, and a formerly shared fork can split.
    const reverse=nodes=>nodes.slice().reverse().map(([x,y,next])=>
      [x,600-y,typeof next==='number'?platforms.length-1-next:reverse(next)]);
    const odd=variant%2===1;
    switch(platforms.length){
      case 2:
        rootX=odd?535:355;
        tree=[stop(0,108),stop(1,454)];break;
      case 3:
        rootX=odd?418:334;
        tree=[[664,190,[stop(0,88),stop(1,300)]],stop(2,512)];
        if(odd!==mirror)tree=reverse(tree);
        break;
      case 4:
        rootX=341;
        tree=[[515,174,[stop(0,85),[697,300,[stop(1,233),stop(2,367)]]]],stop(3,515)];
        if(!odd)tree=reverse(tree);
        break;
      case 5:
        rootX=330;
        tree=[stop(0,72),[505,400,[[691,252,[stop(1,187),stop(2,300)]],
                                      [704,479,[stop(3,413),stop(4,528)]]]]];
        if(!odd)tree=reverse(tree);
        break;
    }
  }
  const root={x:rootX,y:300,out:[]};
  const entry=link(origin,root,0);
  branch(root,tree,0,0);
  // Dynamic programming over switch positions. Every train traverses
  // shared switches in FIFO order, so disjoint downstream moves commute.
  let costs=new Map([[initial,0]]);
  for(const symbol of order){
    const next=new Map();
    for(const [state,cost] of costs){
      for(const station of stops.filter(s=>s.symbol===symbol)){
        const after=(state & ~station.mask) | station.bits;
        let taps=cost;
        for(let delta=state^after;delta;delta &= delta-1) taps++;
        next.set(after,Math.min(taps,next.get(after)??Infinity));
      }
    }
    costs=next;
  }
  let distance=184;
  const trains=Array.from(order,(symbol,id)=>{
    if(id) distance-=Array.isArray(gap)?gap[(id-1)%gap.length]:gap;
    return {id,symbol,road:[entry],distance,done:false};
  });
  return {index,order,variant,season:Math.floor(index/6),initial,state:initial,stops,tracks,junctions,trains,
    origin,speed,par:Math.min(...costs.values()),taps:0,good:0,bad:0,need:Math.ceil(order.length*.7)};
}

function advance(yard,delta,arrival){
  for(const train of yard.trains){
    if(train.done) continue;
    train.distance+=delta*yard.speed;
    const rail=train.road[train.road.length-1];
    if(train.distance<rail.length) continue;
    const node=rail.end;
    if(node.symbol){
      train.done=true;
      train.ok=node.symbol===train.symbol;
      if(train.ok) yard.good++; else yard.bad++;
      arrival(node,train);
    }else{
      train.distance-=rail.length;
      train.road.push(node.out[yard.state>>node.id&1]);
    }
  }
}

function locate(rail,s){
  const p=rail.points;
  if(s<0) return {x:p[0].x+s,y:p[0].y};
  let a=0,b=p.length-1;
  while(b-a>1){
    const m=(a+b)>>1;
    if(p[m].s<s) a=m; else b=m;
  }
  const f=(s-p[a].s)/(p[b].s-p[a].s);
  return {x:p[a].x+(p[b].x-p[a].x)*f,y:p[a].y+(p[b].y-p[a].y)*f};
}
function onTrain(train,offset){
  let i=train.road.length-1,d=train.distance-offset;
  while(d<0 && i>0) d+=train.road[--i].length;
  return locate(train.road[i],d);
}
