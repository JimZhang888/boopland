/* A stamp crosses exactly one street. A landmark stamp names its far end. */
window.PostRoutes = (() => {
  'use strict';
  const letters = [
    {
      nodes: {I:'post', J:'roof', F:'cross', G:'paw'}, streets:'IJ JF FG',
      stop:'G', via:['J'], steps:3
    }, {
      nodes: {E:'post', A:'tree', F:'fountain', B:'bell', C:'cross', G:'flower'},
      streets:'EA AB EF FB BC CG FG', stop:'G', via:['F','B'], last:'S', steps:4
    }, {
      nodes: {G:'post', F:'tree', B:'cross', C:'mill', E:'pier', J:'well', K:'roof'},
      streets:'EF FB BC CG FG FJ JK KG', closed:['FG'], stop:'E', via:['C'], steps:4, river:true
    }, {
      nodes: {I:'post', J:'bakery', F:'tree', G:'bell', K:'well', H:'cross', C:'fountain', D:'book', E:'roof'},
      streets:'IJ IE EF JF JK KG FG GC CD GH HD', stop:'D', via:['J','F','G','C'], steps:5
    }, {
      nodes: {I:'post', E:'tree', F:'fountain', B:'bell', C:'well', G:'pier', H:'lantern', J:'roof', K:'flower'},
      streets:'IE IJ EF JF FB BC CG FG GH JK KG', closed:['FG'], stop:'H', via:['E','F','C'], steps:6, river:true
    }, {
      nodes: {I:'post', E:'paw', F:'bakery', B:'bell', C:'mill', G:'pier', H:'lantern', D:'hall', J:'well', K:'flower', A:'roof'},
      streets:'IE IJ EA AB EF FB BC CG GH HD CD FG JF JK KG', closed:['FG','JK'], stop:'D', via:['E','F','C','G','H'], last:'N', steps:7, river:true
    }
  ];
  const dirs = {N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
  function grid(id) {
    const n = id.charCodeAt(0) - 65;
    return [n % 4, Math.floor(n / 4)];
  }
  function direction(a,b) {
    const [x,y] = grid(a), [nx,ny] = grid(b);
    return nx > x ? 'E' : nx < x ? 'W' : ny > y ? 'S' : 'N';
  }
  function prepare(letter) {
    const roads = letter.streets.split(' ').map(pair => ({
      from:pair[0], to:pair[1], closed:(letter.closed || []).includes(pair)
    }));
    const around = Object.fromEntries(Object.keys(letter.nodes).map(id => [id,[]]));
    for (const {from,to,closed} of roads) {
      around[from].push({to, dir:direction(from,to), closed});
      around[to].push({to:from, dir:direction(to,from), closed});
    }
    const start = Object.keys(letter.nodes).find(id => letter.nodes[id] === 'post');
    return {...letter, roads, around, start};
  }
  function resolve(level, at, token) {
    return level.around[at].find(edge => token === edge.dir || token === level.nodes[edge.to]);
  }

  const streets = 'AB BC CD EF FG GH IJ JK KL AE BF CG DH EI FJ GK HL';
  const houses = 'roof paw cross tree fountain bell flower mill pier well bakery book lantern hall'.split(' ');
  const crossing = (a,b) => ['BC','FG','JK'].includes([a,b].sort().join(''));
  function walk(ids) {
    const dirs = Array.from(ids.slice(1),(v,i)=>direction(ids[i],v));
    const turns = dirs.filter((d,i)=>i>0 && d!==dirs[i-1]).length;
    const bridges = dirs.filter((_,i)=>crossing(ids[i],ids[i+1])).length;
    return {ids,dirs,turns,bridges};
  }
  function meets(path,[type,a,b]) {
    const {ids,dirs}=path;
    switch(type) {
      case 'visit': return ids.includes(a);
      case 'skip': return !ids.includes(a);
      case 'order': return ids.includes(a) && ids.indexOf(a)<ids.indexOf(b);
      case 'either': return ids.includes(a)!==ids.includes(b);
      case 'step': return ids[a]===b;
      case 'turns': return path.turns===a;
      case 'bridges': return path.bridges===a;
      case 'go': return dirs[a-1]===b;
      case 'leave': return ids.includes(a) && dirs[ids.indexOf(a)]===b;
      default: throw Error(type);
    }
  }
  // Enumerate walks by junction, never by stamp spelling. The original six
  // letters allow retracing. Later rounds are one visit per place.
  function candidates(level) {
    const paths=[];
    function search(ids) {
      const at=ids.at(-1);
      if(ids.length===level.steps+1) {
        if(at===level.stop)paths.push(walk(ids));
        return;
      }
      if(level.rules && at===level.stop)return;
      for(const {to,closed} of level.around[at]) {
        if(!closed && !(level.rules && ids.includes(to)))search(ids+to);
      }
    }
    search(level.start);
    return paths;
  }
  function compile(level) {
    const all=candidates(level);
    const matches=all.filter(path=>{
      if(level.rules)return level.rules.every(rule=>meets(path,rule));
      let i=0;
      for(const id of path.ids)if(id===level.via[i])i++;
      return i===level.via.length && (!level.last || path.dirs.at(-1)===level.last);
    });
    if(matches.length!==1)throw Error('Ambiguous delivery');
    return {...level,all,solution:matches[0]};
  }
  function conflict(level,prefix) {
    let possible=level.all.filter(path=>path.ids.startsWith(prefix));
    if(!possible.length || !level.rules)return -1;
    for(const [i,rule] of level.rules.entries()){
      possible=possible.filter(path=>meets(path,rule));
      if(!possible.length)return i;
    }
    return -1;
  }
  function inspect(level, stamps, draft=false) {
    const trail = [level.start];
    for (const [i,token] of stamps.entries()) {
      const edge=resolve(level,trail.at(-1),token);
      const fail=(reason,attempted,clue=-1)=>({ok:false,index:i,reason,trail,attempted,clue});
      if(!edge)return fail(Object.hasOwn(dirs,token)?'noRoad':'notNear');
      if(edge.closed)return fail('bridgeShut',edge.to);
      if(level.rules && trail.includes(edge.to))return fail('repeat',edge.to);
      if(!draft && edge.to!==level.solution.ids[i+1]){
        const clue=conflict(level,trail.join('')+edge.to);
        return fail(clue>=0?'mismatch':'noTime',edge.to,clue);
      }
      trail.push(edge.to);
    }
    const ok=stamps.length===level.steps && trail.join('')===level.solution.ids;
    return {ok,reason:ok?'':'incomplete',index:stamps.length,trail};
  }
  function hint(level,stamps) {
    const {index,ok}=inspect(level,stamps);
    return ok?null:{index,token:level.solution.dirs[index]};
  }
  function random(seed){
    let state=seed>>>0;
    return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
  }
  function shuffle(list,rnd){
    const out=[...list];
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(rnd()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function block(start,stop,steps,missing,closed,rules,seed,district){
    const mix=shuffle(houses,random(seed));
    const nodes=Object.fromEntries(Array.from('ABCDEFGHIJKL',id=>[id,id===start?'post':mix.pop()]));
    const roads=streets.split(' ').filter(s=>!missing.includes(s)).join(' ');
    return prepare({nodes,streets:roads,closed,stop,steps,rules,river:district===2||!!closed.length,district});
  }
  const catalogue=[
    ["D","I",5,["GH","HL"],[],[["visit","G"],["skip","F"]],154874],
    ["E","L",6,["AE","DH"],[],[["go",2,"N"],["visit","H"]],249491],
    ["H","I",6,["BF","AE"],[],[["step",2,"K"],["skip","L"]],320526],
    ["E","K",7,["IJ","GK"],[],[["order","A","C"],["go",5,"S"]],213015],
    ["I","L",7,["GK","AE"],[],[["leave","G","N"],["visit","E"]],471302],
    ["I","K",8,["EF"],[],[["order","B","L"],["step",5,"D"],["skip","E"]],553100],
    ["A","D",7,["BF"],["BC"],[["turns",5],["visit","K"]],243287],
    ["H","E",7,["EF"],["FG"],[["turns",5],["go",4,"S"]],181090],
    ["K","A",8,["FJ"],[],[["bridges",1],["skip","D"]],982561],
    ["D","G",8,["CG"],["FG"],[["turns",5],["order","A","K"]],548689],
    ["D","F",9,["EF"],[],[["bridges",1],["go",2,"W"],["visit","K"]],909076],
    ["I","G",9,[],["FG"],[["turns",6],["leave","D","S"],["skip","A"]],475197],
    ["C","B",7,["IJ"],[],[["either","D","L"],["order","G","E"]],800100],
    ["L","G",8,["GK"],[],[["either","I","B"],["step",2,"J"],["go",7,"E"]],267868],
    ["E","B",8,["BF"],[],[["either","K","A"],["turns",5],["skip","L"]],423803],
    ["H","B",9,["GH"],[],[["either","A","I"],["leave","C","S"],["go",8,"N"]],12565],
    ["L","K",9,["GH"],[],[["either","G","H"],["order","D","I"],["turns",5]],267996],
    ["A","I",10,[],[],[["either","L","B"],["turns",7],["leave","J","W"]],469358],
  ];
  const levels=letters.map(l=>compile(prepare({...l,district:0})));
  catalogue.forEach((args,i)=>levels.push(compile(block(...args,1+Math.floor(i/6)))));

  // Generate from a solved walk, then keep only combinations whose
  // individual clues all make a difference to the answer.
  function cluesFor(path,district,rnd){
    const rest=Array.from('ABCDEFGHIJKL').filter(x=>!path.ids.includes(x));
    const mid=Array.from(path.ids.slice(1,-1));
    const pool=rest.map(id=>['skip',id]);
    for(const [i,id] of mid.entries()){
      pool.push(['visit',id],['step',i+1,id],['go',i+1,path.dirs[i]],['leave',id,path.dirs[i+1]]);
      for(const after of mid.slice(i+2))pool.push(['order',id,after]);
      if(district===3)for(const other of rest)pool.push(['either',...shuffle([id,other],rnd)]);
    }
    if(district>=2)pool.push(['turns',path.turns]);
    if(district===2)pool.push(['bridges',path.bridges]);
    return shuffle(pool,rnd);
  }
  function daily(day,stage) {
    const seed=Number(day.replaceAll('-',''))*997+stage*241;
    const rnd=random(seed),district=stage+1, count=stage===2?3:2;
    for(let n=0;n<60;n++){
      const [start,stop]=shuffle('ABCDEFGHIJKL',rnd);
      const [x,y]=grid(start),[u,v]=grid(stop);
      const steps=6+stage+((x+y+u+v+stage)%2);
      const missing=shuffle(['AB','CD','EF','GH','IJ','KL','AE','BF','CG','DH','EI','FJ','GK','HL'],rnd).slice(0,n%3);
      const closed=stage===1 && n%2?[shuffle(['FG','BC','JK'],rnd)[0]]:[];
      const l=block(start,stop,steps,missing,closed,[],seed,district);
      const all=candidates(l);
      if(all.length<count+2)continue;
      for(const p of shuffle(all,rnd)){
        const pool=cluesFor(p,district,rnd);
        const rules=[];
        let remain=all;
        for(const rule of pool){
          if(!rules.length && (stage===1 && !['bridges','turns'].includes(rule[0]) || stage===2 && rule[0]!=='either'))continue;
          if(rules.some(r=>r[0]===rule[0]))continue;
          const next=remain.filter(q=>meets(q,rule));
          if(next.length>=remain.length || next.length<count-rules.length)continue;
          rules.push(rule);remain=next;
          if(rules.length===count)break;
        }
        if(remain.length!==1 || rules.some((_,i)=>!all.some(q=>q!==p&&rules.every((r,j)=>j===i||meets(q,r)))))continue;
        return compile({...l,rules});
      }
    }
    // Bounded work even on low-power phones. These layouts are proven in
    // the campaign, with the day's new landmarks and the same rules.
    const layout=catalogue[[2,9,16][stage]].slice(0,-1);
    return compile(block(...layout,seed,district));
  }
  // A stroke may branch off any visited junction. Doubling back erases
  // the last segment, without committing any stamps until release.
  function drawStep(level, ids, to) {
    if (!ids.length || ids.at(-1)===to) return ids;
    if (ids.at(-2)===to) return ids.slice(0,-1);
    const street=level.around[ids.at(-1)].find(edge=>edge.to===to);
    if (!street || street.closed || ids.length>level.steps || level.rules&&ids.includes(to)) return ids;
    return ids.concat(to);
  }
  return {levels,grid,dirs,inspect,hint,daily,drawStep};
})();
