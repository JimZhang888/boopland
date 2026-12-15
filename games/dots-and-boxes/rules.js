(() => {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const opening = node ? require('./opening.js') : window.DotsOpening;
  const shapes = {
    tiny: ['##','##'],
    small: ['###','###','###'],
    stair: ['#...','##..','###.','####'],
    ring: ['####','#..#','#..#','####'],
    kite: ['..#..','.###.','#####','.###.','..#..'],
    large: Array(5).fill('#####')
  };

  function newBoard(size) {
    const rows = typeof size === 'number' ? Array(size).fill('#'.repeat(size))
      : Array.isArray(size) ? size : shapes[size];
    const width = rows[0].length, height = rows.length;
    const edges = [], boxes = [], lookup = new Map();
    for (let y=0; y<height; y++) for (let x=0; x<width; x++) {
      if (rows[y][x] !== '#') continue;
      lookup.set(y*width+x, boxes.length);
      boxes.push({x,y,owner:null,sides:0,edges:[]});
    }
    function addEdge(x,y,vertical) {
      const cells = [];
      function add(a,b) {
        if (a<0 || b<0 || a>=width || b>=height) return;
        const i = lookup.get(b*width+a);
        if (i !== undefined) cells.push(i);
      }
      add(x-Number(vertical), y-Number(!vertical));
      add(x,y);
      if (!cells.length) return;
      const id = edges.length;
      edges.push({id,x,y,vertical,cells,owner:null});
      cells.forEach(i => boxes[i].edges.push(id));
    }
    for (let y=0;y<=height;y++) for (let x=0;x<width;x++) addEdge(x,y,false);
    for (let y=0;y<height;y++) for (let x=0;x<=width;x++) addEdge(x,y,true);
    return {size:width,height,edges,boxes,score:[0,0],turn:0,moves:0,last:null};
  }

  function legal(board,id) {
    return Number.isInteger(id) && board.edges[id]?.owner === null;
  }

  function draw(board,id) {
    if (!legal(board,id)) return null;
    const edge=board.edges[id], player=board.turn, closed=[];
    edge.owner=player;
    for (const i of edge.cells) {
      const box=board.boxes[i];
      if (++box.sides === 4) {
        box.owner=player;
        closed.push(i);
      }
    }
    board.score[player]+=closed.length;
    board.combo=closed.length ? (board.combo||0)+closed.length : 0;
    const done=++board.moves === board.edges.length;
    if (!closed.length && !done) board.turn=1-player;
    return board.last={id,player,closed,done};
  }

  function outcome(board) {
    if (board.moves!==board.edges.length) return null;
    const [you,cpu]=board.score;
    return you===cpu ? 'tie' : you>cpu ? 'win' : 'loss';
  }

  const grid = newBoard(3);
  // Reflect and transpose the square to look up its smallest equivalent mask.
  const symmetry = Array.from({length:8},(_,i)=>grid.edges.map(e=>{
    const v=i&1 ? !e.vertical : e.vertical;
    let x=i&1 ? e.y : e.x, y=i&1 ? e.x : e.y;
    if (i&2) x=3-x-!v;
    if (i&4) y=3-y-v;
    return 1<<grid.edges.find(k=>k.x===x && k.y===y && k.vertical===v).id;
  }));
  function canonical(m) {
    let min=m;
    for (const tr of symmetry) {
      let k=0;
      for (let j=m;j;j&=j-1) k|=tr[31-Math.clz32(j&-j)];
      if (k<min) min=k;
    }
    return min;
  }

  // Score future boxes only, from the mover's perspective. Keep the sign
  // on captures, including a shared fourth side. A pass reverses the sign.
  function exact(b,free) {
    if (free.length>17) {
      if (b.size!==3 || b.height!==3 || b.boxes.length!==9) return null;
      const mask=b.edges.reduce((a,e)=>e.owner===null ? a : a|(1<<e.id),0);
      return free.map(e=>{
        const n=captures(b,e), value=opening.get(canonical(mask|(1<<e.id)));
        return n ? n+value : -value;
      });
    }
    const cells=b.boxes.map(()=>0);
    free.forEach((e,i)=>e.cells.forEach(c=>cells[c]|=1<<i));
    const left=free.map(e=>cells[e.cells[0]]);
    const right=free.map(e=>cells[e.cells[1]] || 0);
    const full=(1<<free.length)-1, dp=new Int8Array(full+1);
    const root=[];
    // State is the set of still undrawn lines; each child has a smaller mask.
    for (let m=1;m<=full;m++) {
      let best=-100;
      for (let f=m;f;f&=f-1) {
        const bit=f&-f,i=31-Math.clz32(bit),next=m^bit;
        const n=((next&left[i])===0)+(right[i]!==0 && (next&right[i])===0);
        const value=n ? n+dp[next] : -dp[next];
        if (value>best) best=value;
        if (m===full) root[i]=value;
      }
      dp[m]=best;
    }
    return root;
  }

  const captures=(b,e)=>e.cells.filter(c=>b.boxes[c].sides===3).length;
  const gifts=(b,e)=>e.cells.filter(c=>b.boxes[c].sides===2).length;
  // All remaining boxes have one or two gaps. Connected components
  // are chains or loops. Outside ends distinguish a chain from a loop.
  function components(b) {
    if (b.boxes.some(c=>c.sides<2)) return null;
    const seen=new Set(), parts=[];
    b.boxes.forEach((box,index)=>{
      if (box.owner!==null || seen.has(index)) return;
      const cells=new Set([index]),edges=new Set();
      let tips=0, outside=0;
      for (const i of cells) {
        seen.add(i);
        const c=b.boxes[i];
        if (c.sides===3) tips++;
        for (const id of c.edges) {
          if (!legal(b,id)) continue;
          const e=b.edges[id];
          edges.add(e);
          if (e.cells.length===1) outside++;
          e.cells.forEach(k=>cells.add(k));
        }
      }
      parts.push({cells,edges,tips,n:cells.size,leave:outside ? 2 : 4});
    });
    return parts;
  }

  // Large-board loony ending. Compare taking the entire component with
  // leaving its final two (loop: four), then decide what to open next.
  function ending(b) {
    const parts=components(b);
    if (!parts?.length) return null;
    const memo=new Map();
    function value(list) {
      if (!list.length) return 0;
      const key=list.map(p=>p.n+':'+p.leave+':'+p.tips).sort().join(',');
      if (memo.has(key)) return memo.get(key);
      const open=list.filter(p=>p.tips);
      const best=Math.max(...(open.length ? open : list).map(p=>action(list,p).value));
      memo.set(key,best);
      return best;
    }
    function action(list,p) {
      const rest=value(list.filter(a=>a!==p));
      const take=p.n+rest, keep=p.n>=p.leave ? p.n-2*p.leave-rest : -Infinity;
      return {part:p,value:(p.tips ? 1 : -1)*Math.max(take,keep),keep:keep>take};
    }
    const open=parts.filter(p=>p.tips);
    const {part,keep}=(open.length ? open : parts).map(p=>action(parts,p)).sort((x,y)=>y.value-x.value)[0];
    const edges=[...part.edges];
    if (!open.length) return edges.find(e=>e.cells.length===1) || edges[0];
    if (keep && part.n===part.leave) {
      const sacrifice=edges.find(e=>!captures(b,e));
      if (sacrifice) return sacrifice;
    }
    return edges.find(e=>captures(b,e));
  }

  // Count the entire forced run offered by a third side, not only
  // the boxes touching it. Also used for the chalk route in the hint.
  function run(b,e) {
    const sides=b.boxes.map(c=>c.sides),used=new Set(),cells=[];
    function push(edge) {
      used.add(edge.id);
      for (const i of edge.cells) if (++sides[i]===4) cells.push(i);
    }
    push(e);
    while (true) {
      const next=b.edges.find(k=>k.owner===null && !used.has(k.id) && k.cells.some(c=>sides[c]===3));
      if (!next) return cells;
      push(next);
    }
  }
  function analyze(b,level='expert',random=Math.random) {
    const free=b.edges.filter(e=>e.owner===null);
    if (!free.length) return {id:null};
    const master=level==='expert';
    const values=master ? exact(b,free) : null;
    const chain=master && !values ? ending(b) : null;
    const rated=free.map((e,i)=>{
      const cap=captures(b,e),gift=gifts(b,e);
      let rank=cap ? 3*cap : level==='easy' || level===false ? 0 : -gift;
      if (values) rank=values[i];
      else if (chain) rank=e===chain ? 1 : 0;
      else if (master && !cap) {
        // Avoid easy sacrifices; on quiet moves prefer leaving free corners.
        rank=gift ? -10-run(b,e).length : -e.cells.filter(k=>b.boxes[k].sides===1).length*.1;
      }
      return {id:e.id,rank,cap,gift};
    });
    const best=Math.max(...rated.map(a=>a.rank));
    let choices=rated.filter(a=>a.rank===best);
    if (values) {
      const most=Math.max(...choices.map(a=>a.cap));
      choices=choices.filter(a=>a.cap===most);
    }
    const pick=choices[Math.floor(random()*choices.length)];
    return { ...pick, values:values && new Map(rated.map(a=>[a.id,a.rank])) };
  }

  function chooseEdge(b,level,random=Math.random) {
    return analyze(b,level,random).id;
  }
  const api={shapes,newBoard,legal,draw,chooseEdge,outcome,analyze,run,captures,components,canonical};
  if (node) module.exports=api;
  else window.DotsAndBoxes=api;
})();