// All coordinates, including the falling shapes, use grain units.
const Sand = (() => {
  'use strict';
  const W = 90, H = 126, N = W * H, LINE = 31, S = 10;
  const templates = ['111', '11/11', '111/010', '10/11', '110/011', '100/111', '111/111', '11'];
  const shapes = templates.map(mask => {
    let cells = [];
    mask.split('/').forEach((row,y) => [...row].forEach((v,x) => { if (+v) cells.push([x,y]); }));
    return Array.from({length:4}, () => {
      const w = 1 + Math.max(...cells.map(c => c[0])), h = 1 + Math.max(...cells.map(c => c[1]));
      const shape = {w:w*S, h:h*S, cells};
      cells = cells.map(([x,y]) => [h-1-y,x]);
      return shape;
    });
  });
  const shape = p => shapes[p[1]][p[2]];
  const color = (p,i) => i >= Math.ceil(shape(p).cells.length / 2) && p[3] || p[0];
  const clamp = (x,a,b) => Math.min(b, Math.max(a,x));
  const rand = seed => () => {
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };

  // Each row is visited after the row below it. A grain can only fall once
  // per step. Alternate scan directions and randomise equal downhill choices.
  function flow(a, start, seed, tilt=0) {
    let parity = 0, top = start;
    const random = rand(seed);
    return () => {
      let moved = false, first = H;
      parity ^= 1;
      for (let y=H-2; y>=top; --y) {
        const dir = (y ^ parity) & 1 ? 1 : -1;
        for (let x=dir===1?0:W-1, i=y*W+x; x>=0 && x<W; x+=dir,i+=dir) {
          const c = a[i];
          if (!c) continue;
          let j=i+W;
          if (a[j]) {
            // A single empty diagonal is a stable ledge. Require room for
            // the next step too, so pouring at the peak cannot paint an
            // entire slope one grain thick on every turn.
            const l = x>0 && !a[j-1] && j+W<N && !a[j+W-1];
            const r = x<W-1 && !a[j+1] && j+W<N && !a[j+W+1];
            if (!(l || r)) { first = y; continue; }
            const d = l && r ? tilt || (random() < .5 ? -1 : 1) : l ? -1 : 1;
            j+=d;
            if (x+2*d>=0 && x+2*d<W && !a[j+d] && !a[j-W] && random()<.76) j+=d;
          } else if(tilt && x+tilt>=0 && x+tilt<W && !a[j+tilt] && !a[i+tilt] && random()<.52) {
            // Lean only falling grains into open space. A resting layer
            // cannot slide sideways forever or pass through a wall.
            j+=tilt;
          }
          a[j]=c; a[i]=0;
          moved=true;
          first=Math.min(first,y+1);
        }
      }
      top=first;
      return moved;
    };
  }
  function settle(a,start,seed,tilt=0) {
    const step=flow(a,start,seed,tilt);
    while(step()) { /* Every move strictly decreases potential energy. */ }
    return a;
  }

  // Only components touching the left bank can possibly span both banks.
  // Keep the BFS parent tree to draw the exact connected path on a clear.
  const queue = new Int16Array(N), parent = new Int16Array(N);
  function links(a) {
    parent.fill(-1);
    const groups=[];
    for (let root=H*W-W; root>=0; root-=W) {
      const c=a[root];
      if (!c || parent[root]!==-1) continue;
      let size=1, end=-1;
      queue[0]=root; parent[root]=root;
      for (let k=0;k<size;k++) {
        const i=queue[k], x=i%W;
        if (x===W-1 && end<0) end=i;
        for (let row=i-W; row<=i+W; row+=W) {
          const last = x===W-1 ? row : row+1;
          for (let j=x ? row-1 : row; j<=last; j++) {
            if (a[j]===c && parent[j]===-1) {
              queue[size++]=j; parent[j]=i;
            }
          }
        }
      }
      if (end!==-1) {
        const path=[];
        for (let i=end;i!==root;i=parent[i]) path.push(i);
        path.push(root);
        groups.push({c, path:path.reverse(), grains:queue.slice(0,size)});
      }
    }
    return groups;
  }
  function hit(a,p,x,y) {
    const s=shape(p);
    if (x<0 || x+s.w>W || y<0 || y+s.h>H) return true;
    for (const [u,v] of s.cells) {
      const end=(y+v*S+S)*W+x+u*S;
      for (let i=end-S*W;i<end;i+=W) {
        for(let k=i;k<i+S;k++) if(a[k]) return true;
      }
    }
    return false;
  }
  function landing(a,p,x,y) {
    while(!hit(a,p,x,y+1)) y++;
    return y;
  }
  function pour(a,p,x,y) {
    shape(p).cells.forEach(([u,v],n)=>{
      for(let dy=0;dy<S;dy++){
        const i=(y+v*S+dy)*W+x+u*S;
        a.fill(color(p,n),i,i+S);
      }
    });
  }

  // Each challenge describes the initial strata and a finite, reproducible
  // sequence of pieces. Goal 0 counts ribbons, 1..4 a pigment, 5 cascade depth.
  const levels=[
    {map:0, goal:0,n:1,limit:3, hand:['10','13','11']},
    {map:1, goal:2,n:1,limit:4, hand:['13','20','27','31']},
    {map:2, goal:0,n:2,limit:6, hand:['35','32','10','20','21','10']},
    {map:3, goal:5,n:2,limit:5, hand:['11','17','34','20','10']},
    {map:4, goal:3,n:2,limit:8, hand:['361','30','10','32','21','30','31','35']},
    {map:5, goal:0,n:3,limit:9, hand:['26','20','31','30','16','12','31','22','10']},
    {map:6, goal:4,n:2,limit:9, hand:['164','40','42','11','46','20','40','41','44']},
    {map:7, goal:5,n:2,limit:7, hand:['37','41','12','20','23','10','25']},
    {map:8, goal:0,n:4,limit:10,hand:['263','15','10','36','32','40','462','30','21','26']},
    {map:9, goal:1,n:2,limit:8, hand:['162','201','11','32','14','461','10','11']},
    {map:10,goal:5,n:3,limit:7,hand:['17','40','24','32','31','40','30']},
    {map:11,goal:0,n:5,limit:13,hand:['163','21','10','30','31','46','20','46','26','162','20','11','10']}
  ];
  function base(id) {
    const a=new Uint8Array(N);
    // Layer data run from the floor up. Third and later items are
    // transitions at the specified columns. Zero leaves space above a slope.
    const strata=[
      [[12,2,35,3,70,2],[11,3,20,2,55,3],[15,1,33,0,57,1]],
      [[20,3,43,1],[12,2,18,0,47,2]],
      [[14,2,23,1,77,2],[13,3,27,0,63,3]],
      [[16,2,57,3],[12,1,15,0,37,1],[9,0,47,2]],
      [[18,3,30,1,64,3],[10,1,25,3,59,1],[10,3,51,0,71,3]],
      [[13,3,39,1],[14,1,32,3,75,1],[12,2,18,0,69,2]],
      [[18,4,53,1],[12,1,20,0,40,1],[11,0,50,4]],
      [[16,1,57,3],[12,2,19,0,39,2],[12,0,48,1]],
      [[15,3,27,4],[11,4,24,2,68,4],[12,2,51,3],[12,1,28,0,63,1]],
      [[19,1,21,4,68,1],[12,2,27,1,60,2],[13,1,13,0,61,1]],
      [[15,4,52,1],[12,2,54,4],[12,3,16,0,33,3],[10,0,53,2]],
      [[14,4,72,2],[11,3,56,2],[13,1,16,0,32,1],[10,0,54,3]]
    ][id];
    const beds=new Int16Array(W);
    for(const bounds of strata) {
      const [depth,first,...breaks] = bounds;
      let c=first;
      for(let x=0;x<W;x++) {
        if (x===breaks[0]) {breaks.shift(); c=breaks.shift();}
        if (!c) continue;
        let height=depth+Math.round(1.8*Math.sin(x/12+depth)+1.5*Math.cos(x/8+id));

        for (let b=1;b<bounds.length;b+=2) {
          if (bounds[b]===0) {
            const distance=x<bounds[b-1] ? bounds[b-1]-x : x-bounds[b+1]+1;
            height=Math.min(height, Math.ceil(distance*.65));
          }
        }
        const to=beds[x]+height;
        while(beds[x]<to) a[(H-1-beds[x]++)*W+x]=c;
      }
    }
    if(id===0) {
      // The opening tray is already painted with two broken, rolling bands.
      // Keep both separated and let the player bridge the red layer first.
      for(let x=0;x<W;x++) {
        for(let h=0;h<beds[x];h++) {
          const i=(H-1-h)*W+x;
          if(a[i]===1)continue;
          const blue = 12+5*Math.sin((x-15)/14)+8*Math.exp(-((x-37)**2)/120);
          a[i]=(h<blue && x<64-h*.42) || (x>69+h*1.25) ? 2 : 3;
        }
      }
    }
    return settle(a,0,id+37);
  }
  function draw(g) {
    if (g.id) {
      const code=levels[g.id-1].hand[g.turn+g.q.length];
      return code ? [+code[0],+code[1],0,+code[2]||0] : null;
    }
    const random=()=>{ g.seed=rand(g.seed)()*4294967296; return g.seed/4294967296; };
    const pick=n=>Math.floor(random()*n);
    const count=g.turn<21 ? 3 : 4;
    if(!g.bag.length) {
      for(let i=0;i<count*2;i++)g.bag.splice(pick(i+1),0,1+i%count);
    }
    const c=g.bag.pop(), k=pick(8);
    const extra=g.turn>=11 && random()<(g.turn<32?.18:.36) ? (c+pick(count-1))%count+1 : 0;
    return [c,k,pick(4),extra];
  }
  function fill(g) {
    while(g.q.length<3) {
      const next=draw(g);
      if (!next) break;
      g.q.push(next);
    }
    const s=shape(g.q[0]);
    g.x=Math.floor((W-s.w)/2); g.y=0; g.swapped=false; g.tilt=0;
  }
  function create(id, seed) {
    const g={a:base(Math.max(0,id-1)), id, seed, turn:0, score:0, ribbons:0, bestChain:0,
      progress:0, streak:0, q:id?[]:[[1,2,0,0],[2,0,0,0],[3,1,0,0]], bag:[]};
    fill(g);
    return g;
  }
  function reward(g,groups,depth) {
    let points=0;
    if (depth===1) g.streak++;
    g.bestChain=Math.max(depth,g.bestChain);
    const level=levels[g.id-1];
    for (const {c, grains} of groups) {
      g.ribbons++;
      points+=(100+Math.round(grains.length/4))*depth + 75*(g.streak-1);
      if (level?.goal===0 || level?.goal===c) g.progress++;
    }
    if(level?.goal===5) g.progress=g.bestChain;
    g.score+=points;
    return points;
  }
  function advance(g,depth) {
    g.turn++;
    g.score+=10;
    if(!depth) g.streak=0;
    const level=levels[g.id-1];
    if (level && g.progress>=level.n) return 'won';
    if (g.a.subarray(0,LINE*W).some(Boolean)) return 'overflow';
    if (level && g.turn>=level.limit) return 'empty';
    g.q.shift();
    fill(g);
    return '';
  }
  return { W,H,N,S,LINE,shape,color,clamp,flow,settle,links,hit,landing,pour,levels,create,advance,reward };
})();
