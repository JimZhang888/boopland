(() => {
  'use strict';
  const node=typeof module!=='undefined' && module.exports;
  const {newBoard,analyze,draw,shapes}=node ? require('./rules.js') : window.DotsAndBoxes;
  // Each path lists consecutive boxes. Letters mark free boundary sides.
  // Two open tips with no outside end describe a split loop.
  const lessons=[
    {rows:['##'],paths:[[0,'w'],[1,'e']]},
    {rows:['##','##'],paths:[[0,1],[2,3]]},
    {rows:['###','..#','###'],paths:[[0,1,2,3,6,5,4,'w']]},
    {rows:['##..','####'],paths:[['w',0,1,'e'],['w',2,3,4,5,'e']]},
    {rows:['##..','####'],paths:[[0,1,'e'],['w',2,3,4,5,'e']]},
    {rows:['###.','..##','####'],paths:[[0,1,2,3,4,'e'],['e',8,7,6,5,'w']]},
    {rows:['####','####','..##'],paths:[[0,1,5,4],['n',2,3,7,6,8,9,'e']]},
    {rows:['####','####','####'],paths:[[0,1,5,4,0],['n',2,6,7,3,'e'],['w',8,9,10,11,'e']]},
    {rows:['####','####','####','####'],paths:[[0,1,5,4,0],['n',2,3,7,6,10,11,'e'],[8,9,13,12,8],[14,15,'e']]}
  ];

  function prepare(b,keep) {
    for (const e of b.edges) if (!keep.has(e.id)) {
      e.owner=2;
      b.moves++;
      for (const i of e.cells) b.boxes[i].sides++;
    }
    if (b.boxes.some(c=>c.sides===4)) throw Error('closed starting box');
    b.base=b.moves;
    const a=analyze(b,'expert',()=>0);
    b.target=(b.boxes.length+a.rank)/2;
    return b;
  }

  function lesson(index) {
    const {rows,paths}=lessons[index], b=newBoard(rows),keep=new Set();
    for (const path of paths) for (let j=1;j<path.length;j++) {
      const a=path[j-1],d=path[j];
      const id=typeof a==='number' ? a : d;
      const other=id===a ? d : a;
      const c=b.boxes[id];
      const edge=c.edges.map(i=>b.edges[i]).find(e=>{
        if (typeof other==='number') return e.cells.includes(other);
        return e.cells.length===1 && (e.vertical ? (e.x===c.x?'w':'e') : (e.y===c.y?'n':'s'))===other;
      });
      if (!edge) throw Error('bad path '+index+' '+a+' '+d);
      keep.add(edge.id);
    }
    return prepare(b,keep);
  }

  function today(date=new Date()) {
    return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  }
  function daily(date) {
    let seed=Number(date.replaceAll('-',''));
    const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    seed=Math.imul(seed^(seed>>>16),0x9e3779b1)>>>0;
    const shape=['small','stair','ring','kite'][Math.floor(rand()*4)];
    // Reserve one gap per cell. Shuffle the other edges and leave
    // a bounded puzzle, with at least two different first-move outcomes.
    for (let trial=0;trial<16;trial++) {
      const b=newBoard(shape);
      const keep=new Set(b.boxes.map(c=>c.edges[Math.floor(rand()*4)]));
      const extra=b.edges.map(e=>e.id).filter(i=>!keep.has(i));
      const count=Math.min(15,b.boxes.length+Math.floor(rand()*4));
      while (keep.size<count) keep.add(extra.splice(Math.floor(rand()*extra.length),1)[0]);
      prepare(b,keep);
      if (b.target>=b.boxes.length/2 && b.target<b.boxes.length && new Set(analyze(b,'expert',()=>0).values.values()).size>1) return b;
    }
    return lesson(8);
  }

  const standard=()=>({mode:'match',shape:'small',level:'easy',first:0});
  function start(c) {
    if (c.mode==='lesson') return lesson(c.index);
    if (c.mode==='daily') return daily(c.date);
    const b=newBoard(c.shape);
    b.base=0;
    b.turn=c.first;
    return b;
  }

  // Reconstruct both sides at any point of a scratch line. The actual
  // match record, including moves after the chosen anchor, stays intact.
  function variation(config, moves, anchor, line, step) {
    if (!Number.isInteger(anchor) || anchor<0 || anchor>moves.length ||
        !Number.isInteger(step) || step<0 || step>line.length) return null;
    const board=start(config);
    for (const edge of moves.slice(0,anchor).concat(line.slice(0,step))) {
      if (!draw(board,edge)) return null;
    }
    return board;
  }

  function validDate(s) {
    return typeof s==='string' && /^20\d\d-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
  }
  function restore(data,unlocked) {
    if (!data || !Array.isArray(data.moves) || data.moves.length>60) return null;
    const c=data.config;
    if (c?.mode==='match') {
      if (!Object.hasOwn(shapes,c.shape) || typeof c.shape!=='string' || (c.shape==='large' && !unlocked)
        || !['easy','normal','expert','duo'].includes(c.level) || ![0,1].includes(c.first)) return null;
    } else if (c?.mode==='lesson') {
      if (!Number.isInteger(c.index) || !lessons[c.index]) return null;
    } else if (c?.mode!=='daily' || !validDate(c.date)) return null;
    const board=start(c);
    for (const id of data.moves) if (!draw(board,id)) return null;
    return {board,config:c,moves:data.moves};
  }

  const api={lessons,lesson,daily,today,standard,start,restore,validDate,variation};
  if (node) module.exports=api;
  else window.DotsPractice=api;
})();