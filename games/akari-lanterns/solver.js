/* Independent verification oracle. Intentionally does not import engine.js.
   Boolean constraint search: row/column segments <= 1, each white cell >= 1
   visible lamp, and numbered wall neighborhoods equal their clue. */
'use strict';
function solve(rows, {limit=2,maxNodes=200000}={}) {
  const h=rows.length,w=rows[0].length, whites=[], variable=new Map();
  rows.forEach((row,y) => [...row].forEach((ch,x) => {
    if(ch==='.') {variable.set(y*w+x,whites.length);whites.push(y*w+x);}
  }));
  const constraints=[], rowGroup={}, colGroup={};
  function segment(points,groups) {
    if (!points.length) return;
    const vars=points.map(index=>variable.get(index));
    constraints.push({vars,min:0,max:1});
    points.forEach(index=>{groups[index]=vars;});
  }
  for(let y=0;y<h;y++) {
    let run=[];
    for(let x=0;x<=w;x++) {
      if(x<w && rows[y][x]==='.') run.push(y*w+x);
      else {segment(run,rowGroup);run=[];}
    }
  }
  for(let x=0;x<w;x++) {
    let run=[];
    for(let y=0;y<=h;y++) {
      if(y<h && rows[y][x]==='.') run.push(y*w+x);
      else {segment(run,colGroup);run=[];}
    }
  }
  for(const index of whites) {
    const vars=[...new Set([...rowGroup[index],...colGroup[index]])];
    constraints.push({vars,min:1,max:vars.length});
  }
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
    if(!/[0-4]/.test(ch)) return;
    const vars=[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]
      .filter(([a,b])=>a>=0&&a<w&&b>=0&&b<h&&rows[b][a]==='.')
      .map(([a,b])=>variable.get(b*w+a));
    constraints.push({vars,min:Number(ch),max:Number(ch)});
  }));
  const degree=whites.map((_,i)=>constraints.reduce((sum,c)=>sum+(c.vars.includes(i)?1:0),0));
  const solutions=[]; let nodes=0,aborted=false;
  function search(values) {
    if(solutions.length>=limit || aborted) return;
    if(++nodes>maxNodes) {aborted=true;return;}
    let changed=true;
    while(changed) {
      changed=false;
      for(const c of constraints) {
        let count=0; const unset=[];
        for(const i of c.vars) {if(values[i]===1)count++;else if(values[i]===-1)unset.push(i);}
        if(count>c.max || count+unset.length<c.min) return;
        const forced=count===c.max?0:count+unset.length===c.min?1:-1;
        if(forced!==-1 && unset.length) {unset.forEach(i=>{values[i]=forced;});changed=true;}
      }
    }
    let chosen=-1,best=-Infinity;
    for(let i=0;i<values.length;i++) if(values[i]===-1) {
      const score=degree[i]; if(score>best) {best=score;chosen=i;}
    }
    if(chosen===-1) {solutions.push(whites.filter((_,i)=>values[i]===1));return;}
    for(const next of [1,0]) {const copy=values.slice();copy[chosen]=next;search(copy);}
  }
  search(Array(whites.length).fill(-1));
  return {solutions,nodes,aborted};
}
function seeded(seed) {
  let n=seed>>>0;
  return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return (n>>>0)/4294967296;};
}
module.exports={solve,seeded};
