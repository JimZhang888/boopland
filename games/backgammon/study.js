/* Tactical questions use only visible positions. No random numbers or I/O. */
(function(root,factory){
  if(typeof module==='object' && module.exports) module.exports=factory(require('./engine.js'));
  else root.PaperStudy=factory(root.Backgammon);
})(globalThis,function(E){
  'use strict';
  const after = (pos,p,path) => path.reduce((b,m)=>E.applyMove(b,p,m),pos);
  const key = pos => pos.points.join(',')+'/'+pos.bar+'/'+pos.off;
  const s = p => p ? -1 : 1;

  // A maximum-depth continuation may or may not hit. OR together the events
  // reachable at the maximum, applying the higher-die rule at the root.
  function events(pos,p,dice){
    const memo = new Map();
    function walk(b,left,root){
      if(!left.length || b.off[p]===15) return {steps:0, bits:0};
      const k = left.length>=2 && !root ? key(b)+'/'+left : null;
      if(k && memo.has(k)) return memo.get(k);
      let steps=0, bits=0, high=0;
      for(const die of new Set(left)){
        const rest=left.slice(); rest.splice(rest.indexOf(die),1);
        for(const m of E.singleMoves(b,p,die)){
          const next=E.applyKnownMove(b,p,m);
          const tail=walk(next,rest,false), n=tail.steps+1;
          if(n<steps || (root && steps===1 && n===1 && die<high)) continue;
          if(n>steps || (root && n===1 && die>high)) bits=0;
          steps=n; high=die;
          bits |= tail.bits | (next.bar[1-p]>b.bar[1-p]?1:0) |
            (m.to==='off'?2:0) | (next.off[p]===15?4:0);
        }
      }
      const result={steps,bits};
      if(k) memo.set(k,result);
      return result;
    }
    return walk(pos,dice,true);
  }
  const oddsCache=new Map();
  function odds(pos,p){
    const k=key(pos)+'/'+p;
    if(oddsCache.has(k)) return oddsCache.get(k);
    const out={hit:0,pass:0,bear:0,win:0,grid:Array(36).fill(0)};
    if(!pos.off.includes(15)){
      for(let a=1;a<=6;a++) for(let b=a;b<=6;b++){
        const {bits,steps}=events(pos,p,E.expandDice(a,b)), w=a===b?1:2;
        if(!steps) out.pass+=w;
        if(bits&1) out.hit+=w;
        if(bits&2) out.bear+=w;
        if(bits&4) out.win+=w;
        out.grid[6*(a-1)+b-1]=out.grid[6*(b-1)+a-1]=bits|(!steps?8:0);
      }
    }
    if(oddsCache.size>=64) oddsCache.delete(oddsCache.keys().next().value);
    oddsCache.set(k,out);
    return out;
  }

  function options(pos,p,paths){
    const seen=new Map();
    for(const path of paths){
      const end=path.reduce((b,m)=>E.applyKnownMove(b,p,m),pos), k=key(end);
      if(!seen.has(k)) seen.set(k,{path,end,value:E.evaluate(end,p)});
    }
    return [...seen.values()].sort((a,b)=>b.value-a.value);
  }
  // Distinct legal reply boards, with a witness for the selected event first.
  // A hit and a bear-off can both be possible without occurring on the same line.
  function replies(pos,p,a,b,metric){
    const paths=E.legalTurns(pos,p,E.expandDice(a,b));
    const rows=options(pos,p,paths);
    for(const row of rows){
      const {end,path}=row;
      row.events=(end.bar[1-p]>pos.bar[1-p]?1:0) |
        (end.off[p]>pos.off[p]?2:0) | (end.off[p]===15?4:0) | (!path.length?8:0);
    }
    return rows.sort((x,y)=>(y.events&metric)-(x.events&metric));
  }
  function plan(pos,p,paths,level){
    if(level===0){
      // A learner races the rearmost runner and takes immediate bear-offs.
      return paths.reduce((best,path)=>{
        const priority=({from,to})=>to==='off'?26:from==='bar'?25:p?24-from:from+1;
        for(let i=0;i<path.length;i++){
          const d=priority(path[i])-priority(best[i]);
          if(d) return d>0?path:best;
        }
        return best;
      });
    }
    const ranked=options(pos,p,paths);
    if(level!==2 || ranked.length<2 || ranked[0].end.off[p]===15) return ranked[0].path;
    // Risk-adjust the top four positional choices using the full reply roll space.
    const candidates=ranked.slice(0,4);
    for(const item of candidates){
      const o=odds(item.end,1-p);
      const pace=E.pipCount(item.end,p);
      const race=E.allHome(item.end,p)&&E.allHome(item.end,1-p);
      item.utility=(race ? -pace*.65 + item.end.off[p]*1.5 + odds(item.end,p).win*.5 : item.value)
        -o.hit*.39 + o.pass*.29 - o.win*1.5;
    }
    return candidates.sort((a,b)=>b.utility-a.utility)[0].path;
  }

  // Diagrams use printed point numbers, positive green and negative blue.
  const puzzles=[
    [[3,1],{8:1,5:-1,19:-4},0,b=>b.bar[1]===1],
    [[1,3],{8:1,6:1,5:-1,19:-4},0,b=>b.points[4]===2],
    [[1,2],{24:-2,23:-1,6:4,5:2,19:-8},1,b=>b.bar[1]===1&&b.points[21]===1],
    [[2,1],{2:1,19:-3},0,b=>b.off[0]===15],
    [[2,5],{1:1,20:-4},0,b=>b.off[0]===15],
    [[6,1],{4:1,1:1,19:-3},0,b=>b.off[0]===15],
    [[2,5],{7:1,2:1,4:2,19:-3},0,b=>b.off[0]===12&&b.points[1]===1],
    [[3,3],{12:1,9:-1,6:-1,19:-7},0,b=>b.off[0]===15&&b.bar[1]===2],
    [[4,2],{13:2,10:1,8:1,6:3,3:-2,4:-1,20:-4},0,b=>b.points[5]>=5&&b.points[12]===2],
    [[3,2],{11:1,9:2,6:-1,8:-1,3:-2,2:3,21:-6},0,b=>b.bar[1]===2],
    [[6,4],{13:2,12:1,8:2,14:1,3:-2,2:-2,4:-2,20:-4},0,b=>!b.points.includes(1)],
    [[2,2],{6:1,4:1,2:2,3:-2,20:-4},0,b=>b.off[0]===14&&b.points[5]===1]
  ];
  function puzzle(i){
    const [[a,b],diagram,count]=puzzles[i];
    const points=Array(24).fill(0),bar=[count,0];
    for(const [point,n] of Object.entries(diagram)) points[point-1]=n;
    const off=[0,1].map(p=>15-bar[p]-points.reduce((sum,n)=>sum+Math.max(0,n*s(p)),0));
    return E.roll({...E.createMatch(),phase:'roll',player:0,position:{points,bar,off}},a,b);
  }
  return {after,events,odds,options,replies,plan,puzzle,count:puzzles.length,solved:(i,end)=>puzzles[i][3](end)};
});
