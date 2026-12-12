// A row in the exact cover is a complete bed. Covering every cell also
// covers every sign once, so the same search handles pre-filled positions.
function gardenPuzzle(data, offset) {
  const [n]=data, clues=[], rows=Array.from({length:n*n},()=>[]);
  function rect(a,b) {
    const x=Math.min(a%n,b%n), y=Math.floor(Math.min(a,b)/n);
    const w=Math.abs(a%n-b%n)+1,h=Math.abs(Math.floor(a/n)-Math.floor(b/n))+1;
    const cells=Array.from({length:w*h},(_,i)=>(y+Math.floor(i/w))*n+x+i%w);
    return {x,y,w,h,cells};
  }
  for(let i=1;i<data.length;i+=2){
    const p=data[i], v=data[i+1];
    const kind=(clues.length+offset)%6;
    clues.push({p,v,kind});
  }
  for(const clue of clues){
    const {p,v}=clue;
    for(let w=1;w<=n;w++){
      const h=v/w;
      if(!Number.isInteger(h))continue;
      for(let y=Math.max(0,Math.floor(p/n)-h+1);y<=Math.min(n-h,Math.floor(p/n));y++)
      for(let x=Math.max(0,p%n-w+1);x<=Math.min(n-w,p%n);x++){
        const r=rect(y*n+x,(y+h-1)*n+x+w-1);
        if(clues.some(q=>q!==clue&&r.cells.includes(q.p)))continue;
        r.clue=clue;
        r.id=r.cells[0]*n*n+r.cells.at(-1);
        for(const i of r.cells)rows[i].push(r);
      }
    }
  }
  const filled=plots=>new Set(plots.flatMap(r=>r.cells));
  function check(a,b,plots){
    const r=rect(a,b),used=filled(plots);
    const labels=clues.filter(q=>r.cells.includes(q.p));
    const error=r.cells.some(i=>used.has(i))?'overlap':!labels.length?'empty':
      labels.length>1?'many':labels[0].v!==r.cells.length?'area':null;
    r.clue=labels.length===1?labels[0]:null;
    return {r:error?r:rows[a].find(o=>o.cells[0]===r.cells[0]&&o.cells.at(-1)===r.cells.at(-1)),error};
  }
  function narrow(used){
    let candidates;
    for(let i=0;i<rows.length;i++)if(!used.has(i)){
      const opts=rows[i].filter(r=>!r.cells.some(j=>used.has(j)));
      if(!candidates||opts.length<candidates.opts.length)candidates={i,opts};
      if(!opts.length)break;
    }
    return candidates;
  }
  function solve(plots,limit=1){
    const used=filled(plots),results=[],path=[];
    function visit(){
      const choice=narrow(used);
      if(!choice){results.push(path.slice());return}
      for(const r of choice.opts){
        path.push(r);
        for(const i of r.cells)used.add(i);
        visit();
        for(const i of r.cells)used.delete(i);
        path.pop();
        if(results.length>=limit)return;
      }
    }
    visit();
    return results;
  }
  function guide(plots){
    const choice=narrow(filled(plots));
    if(!choice)return null;
    const [solution]=solve(plots);
    if(!solution){
      // Reduce to a minimal inconsistent subset, even when several
      // unrelated mistakes coexist or the empty puzzle has multiple answers.
      let conflict=plots.slice();
      for(const plot of plots){
        const rest=conflict.filter(r=>r!==plot);
        if(!solve(rest).length)conflict=rest;
      }
      return {bad:true,r:conflict.at(-1),reason:'wrong'};
    }
    const r=solution[0];
    if(choice.opts.length===1){
      if(rows[r.clue.p].filter(o=>!o.cells.some(i=>filled(plots).has(i))).length===1)
        return {r,spot:r.clue.p,reason:'only'};
      return {r,spot:choice.i,reason:'reach'};
    }
    return {r,spot:r.clue.p,reason:'try'};
  }
  return {n,clues,rows,rect,check,solve,guide,filled,narrow};
}
