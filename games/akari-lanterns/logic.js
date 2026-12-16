/* A hint is a short, replayable proof. Pencil marks never become premises.
   A frame is a hypothetical board, not a player move. */
(function(root,build){
  if(typeof module==='object' && module.exports)module.exports=build(require('./engine'));
  else root.AkariLogic=build(root.AkariEngine);
})(globalThis,E=>{
  'use strict';
  const {EMPTY,LAMP,NOTE}=E;
  function inspect(l,cells,index){
    const a=E.analyze(l,cells), ray=l.rays[index];
    if(!ray){
      const clue=a.clues.find(c=>c.index===index);
      const group=l.neighbors[index].filter(i=>l.cells[i]==='.');
      return {index,group,key:clue?'wallInfo':'cellWall',values:clue&&{n:clue.target,count:clue.count}};
    }
    const hits=ray.filter(i=>i!==index&&cells[i]===LAMP);
    const full=a.clues.filter(c=>l.neighbors[index].includes(c.index)&&c.exact);
    const has=cells[index]===LAMP;
    const key=hits.length?'wouldMeet':has?'beam':full.length?'wouldOver':'gain';
    return {key,index,group:ray,warning:[...hits,...(has?[]:full.map(c=>c.index))],
      values:{n:has?ray.length:ray.filter(i=>!a.lit[i]).length}};
  }
  // Each inference gives a cause, its scope, and the newly determined cells.
  function infer(l,cells){
    const a=E.analyze(l,cells);
    if(a.conflicts.length)return {key:'deadPair',group:a.conflicts,dead:true};
    const candidates=i=>!cells[i]&&!a.lit[i];
    let forced,excluded;
    for(const {index,count,target} of a.clues){
      const group=l.neighbors[index].filter(i=>l.cells[i]==='.'),free=group.filter(candidates),need=target-count;
      const data={index,group,values:{n:target,k:need}};
      if(need<0||free.length<need)return {...data,key:'deadWall',dead:true};
      if(!free.length)continue;
      if(free.length===need)forced??={...data,key:'mustFill',value:LAMP,at:free};
      if(!need)excluded??={...data,key:'mustSkip',value:NOTE,at:free};
    }
    let single;
    for(const index of a.dark){
      const group=l.rays[index],free=group.filter(candidates);
      if(!free.length)return {index,group,key:'deadDark',dead:true};
      if(free.length===1)single??={index,group,key:'sole',at:free,value:LAMP};
    }
    return forced||single||excluded;
  }
  function follow(l,start,index,value){
    const cells=start.slice();cells[index]=value;
    const frames=[{key:value===LAMP?'assumeLamp':'assumeX',index,at:[index],cells:cells.slice()}];
    for(;;){
      const step=infer(l,cells);
      if(!step)return null;
      if(!step.dead)step.at.forEach(i=>cells[i]=step.value);
      frames.push({...step,cells:cells.slice()});
      if(step.dead)return frames;
    }
  }
  function proof(l,s,solution){
    if(E.analyze(l,s.cells).solved)return null;
    const base=s.cells.map(c=>c===LAMP?LAMP:EMPTY);
    const wrong=l.white.find(i=>base[i]&&!solution.includes(i));
    if(wrong!==undefined){
      const a=E.analyze(l,base),wall=a.clues.find(c=>c.over&&l.neighbors[c.index].includes(wrong));
      const group=wall?l.neighbors[wall.index]:l.rays[wrong];
      const key=wall?'repairWall':a.conflicts.includes(wrong)?'repairPair':'repair';
      const frames=key==='repair'?follow(l,base,wrong,LAMP)||[]:[];
      frames.push({key,index:wrong,group,at:[wrong],cells:s.cells});
      return {frames,index:wrong,value:EMPTY};
    }
    const frames=[];
    let index;
    for(;;){
      const step=infer(l,base);
      if(step?.dead)throw Error('Contradiction on a valid prefix');
      if(step){
        step.at.forEach(i=>base[i]=step.value);
        frames.push({...step,cells:base.slice()});
        if(step.value===LAMP){index=step.at[0];break;}
        continue;
      }
      // Try the opposite of a verified value. Prefer the shortest local contradiction.
      const a=E.analyze(l,base);
      let best;
      for(const i of [...solution,...a.dark]){
        if(base[i]||a.lit[i])continue;
        const value=solution.includes(i)?NOTE:LAMP;
        const trace=follow(l,base,i,value);
        if(trace&&(!best||trace.length+(value===NOTE?0:7)<best.cost))best={i,value,trace,cost:trace.length+(value===NOTE?0:7)};
        if(trace?.length===2&&value===NOTE)break;
      }
      if(!best){
        index=solution.find(i=>!base[i]);
        frames.push({key:'unique',index,at:[index],cells:base.slice()});
        break;
      }
      frames.push(...best.trace);
      const i=best.i;
      base[i]=best.value===NOTE?LAMP:NOTE;
      frames.push({key:base[i]===LAMP?'thereforeLamp':'thereforeX',index:i,at:[i],cells:base.slice()});
      if(base[i]===LAMP){index=i;break;}
    }
    return {frames,index,value:LAMP};
  }
  function apply(l,s,p){
    const next=E.setCell(l,s,p.index,p.value);
    return next===s?s:{...next,hints:s.hints+1};
  }
  function dayKey(d=new Date()){
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  }
  function dailyIndex(key,len){return ((Date.parse(key+'T00:00:00Z')/86400000)%len+len)%len;}
  return {proof,apply,inspect,dayKey,dailyIndex};
});

