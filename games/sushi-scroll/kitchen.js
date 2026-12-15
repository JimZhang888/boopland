/* Each row is a turn of the roll. Index 0 is twelve o'clock in the slice. */
(function (root) {
  'use strict';
  const shapes = [[0], [0,1], [0,3], [0,2,4], [0,1,2], [0,1,3]];
  const blank = '000000000000';
  // target (inner, outer), stamp for each filling, optional starting strips
  // and extra moves. Blank rice is significant in every comparison.
  const recipes = [
    ['121000','00','',1],
    ['303030','000','',1],
    ['112300','000','',1],
    ['123400','0000','004300'],
    ['131313','303','',1],
    ['112233','111','',1],

    ['111000222000','00','',1],
    ['120300120300','000','',1],
    ['103103020020','202','',1],
    ['313131020202','333','',1],
    ['114422221144','1101','',1],
    ['123123231231','222','003210132132'],

    ['121000434000','4004'],
    ['132132411411','2122'],
    ['331122222444','1144'],
    ['313131222444','3444','010101000000'],
    ['112233441122','1111','000000221144'],
    ['112112335335','12402'],

    ['123123245245','21122','003003042042'],
    ['122100433400','4104'],
    ['114100335300','50500','000000000000'],
    ['123321412332','55111'],
    ['522511432221','51435'],
    ['544321244311','55111']
  ];
  function normalize(row) { return row.padEnd(12,'0'); }
  function rotate(s, n) {
    return [s.slice(0,6),s.slice(6)].map(r=>r.slice(n)+r.slice(0,n)).join('');
  }
  function slice(board, reverse) {
    if (!reverse) return board;
    return [board.slice(0,6),board.slice(6)].map(r=>[...r].reverse().join('')).join('');
  }
  function footprint(level, color, pos) {
    const offsets = shapes[level.tools[color-1]];
    return offsets.map(x=>pos-pos%6+(x+pos)%6);
  }
  function paint(level, board, color, pos) {
    const out = [...board];
    for (const k of footprint(level,color,pos)) out[k]=color===6?'0':String(color);
    return out.join('');
  }
  function compare(actual, target) {
    let best;
    for(let turn=0;turn<6;turn++) {
      const view=rotate(actual,turn);
      const wrong=[];
      for(let i=0;i<12;i++) if(view[i]!==target[i]) wrong.push(i);
      if(!best || wrong.length<best.wrong.length) best={view,turn,wrong};
    }
    return best;
  }
  // In reverse, a final stamp must agree everywhere still visible. Peel
  // away all touched cells, allowing earlier stamps to extend under them.
  // There are only 64 masks per row, and the two rows are independent.
  function solveRow(level, start, goal, row) {
    const stamps=[];
    for(const c of new Set(goal)) {
      if(c==='0') continue;
      for(let i=0;i<6;i++) {
        const cells=footprint(level,+c,i);
        const mask=cells.reduce((m,p)=>m|1<<p,0);
        const bad=cells.reduce((m,p)=>goal[p]===c?m:m|1<<p,0);
        stamps.push({mask,bad,move:[+c,i+6*row]});
      }
    }
    let diff=0;
    for(let i=0;i<6;i++) if(goal[i]!==start[i]) diff|=1<<i;
    const memo=[];
    function visit(mask) {
      if(!(diff&mask)) return [];
      if(mask in memo) return memo[mask];
      let best=null;
      for(const s of stamps) {
        if((s.mask&mask)===0 || (s.bad&mask)!==0) continue;
        const prefix=visit(mask&~s.mask);
        if(prefix && (!best || prefix.length+1<best.length)) best=[...prefix,s.move];
      }
      return memo[mask]=best;
    }
    return visit(63);
  }
  function solve(level, board, preferred=false) {
    let best=null;
    for(const reverse of [preferred,!preferred]) {
      for(let turn=0;turn<6;turn++) {
        const goal=slice(rotate(level.target,turn),reverse);
        const a=solveRow(level,board.slice(0,6),goal.slice(0,6),0);
        if(!a) continue;
        const b=solveRow(level,board.slice(6),goal.slice(6),1);
        if(!b) continue;
        const moves=a.concat(b);
        if(!best || moves.length<best.moves.length) best={reverse,moves,goal};
      }
    }
    return best;
  }
  const levels=recipes.map(([target,tools,start='',extra=0],id)=>{
    const level={id,target:normalize(target),tools:[...tools].map(Number),start:normalize(start), rows:id<6?1:2};
    const plan=solve(level,level.start);
    if (!plan) throw Error('Recipe '+(id+1));
    level.limit=plan.moves.length+extra;
    return level;
  });
  const studio={id:levels.length,rows:2,start:blank,tools:[0,0,0,0,0,0],limit:Infinity};
  root.SushiKitchen={levels,studio,blank,shapes,paint,slice,rotate,footprint,compare,solve};
})(typeof window==='undefined'?module.exports:window);
