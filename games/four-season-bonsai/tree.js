/* Positions use the soil line as y=0. Angles are local, clockwise from the parent. */
const Bonsai = (() => {
  'use strict';
  const rad = Math.PI/180;
  const limit = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  function random(seed){
    let x = seed | 0;
    return () => ((x = Math.imul(x,1664525)+1013904223 | 0) >>> 0)/4294967296;
  }
  function shoot(t,p,a,len,bend) {
    t.nodes.push({id:t.serial++, p, a, len, bend, wire:0, born:t.time});
  }
  function start(species=0,seed=318) {
    let t = {species,seed,time:0,cuts:0,pot:species,nodes:[],serial:1};
    const r = random(seed);
    const side = species===1 ? -1 : 1;
    const s = species===2 ? 1.13 : 1;
    for (const [parent,angle,len,b] of [
      [0,20,63,20], [1,-55,56,-12],
      [1,54,55,9], [2,47,48,9],
      [2,-39,49,-8], [4,24,30,4], [4,-40,34,-6],
      [3,-35,34,5], [5,22,32,-4]
    ]) shoot(t,parent,side*(angle+r()*12-6), len*(parent>1 ? s:1),b*side);
    return t;
  }

  // Single pass from root to tip. A wire turns this entire subtree and curves its base.
  function shape(t) {
    const root = {x:0,y:0,angle:0,children:[],depth:0};
    const byId = new Map([[0,root]]);
    const branches = t.nodes.map(n=>{
      let parent = byId.get(n.p);
      const angle=parent.angle+n.a+n.wire;
      const dx=n.len*Math.sin(angle*rad), dy=-n.len*Math.cos(angle*rad);
      const bend=n.bend - n.len*n.wire*.004;
      const v = {...n, parent, angle, depth:parent.depth+1, children:[],
        x:parent.x+dx,y:parent.y+dy,
        cx:parent.x+dx/2+dy*bend/n.len, cy:parent.y+dy/2-dx*bend/n.len};
      v.mx=(v.x+parent.x+v.cx*2)/4;
      v.my=(v.y+parent.y+v.cy*2)/4;
      parent.children.push(v);
      byId.set(n.id,v);
      return v;
    });
    const tips=[];
    for(let i=branches.length-1;i>=0;i--){
      let v=branches[i];
      if(!v.children.length) tips.push(v);
      v.mass=1+v.children.reduce((sum,c)=>sum+c.mass,0);
      v.radius=Math.min(19,1+Math.pow(v.mass,.64)*1.16+Math.max(0,4-v.depth)*1.25+Math.min(4,(t.time-v.born)*.11));
    }
    return {branches,byId,tips};
  }
  function subtree(t,id) {
    const ids = new Set([id]);
    for(const v of t.nodes) if(ids.has(v.p)) ids.add(v.id);
    return ids;
  }
  function prune(t,id) {
    const target=t.nodes.find(n=>n.id===id && n.p);
    if(!target) return false;
    const ids=subtree(t,id);
    t.nodes=t.nodes.filter(n=>!ids.has(n.id));
    if(ids.has(t.focus))delete t.focus;
    let parent=t.nodes.find(n=>n.id===target.p);
    parent.bud=Math.sign(target.a+target.wire)||1;
    t.cuts++;
    return true;
  }
  function wire(t,id,turn) {
    const n=t.nodes.find(n=>n.id===id);
    if(!n || !Number.isFinite(turn)) return false;
    const prev=n.wire;
    const end=limit(Math.round(turn),-88,88);
    if(end===prev) return false;
    n.wire=end;
    if(shape(t).branches.some(v=>v.y>-24 || v.my>-12)){
      n.wire=prev;
      return false;
    }
    return true;
  }

  const maxNodes=86;
  function grow(t,light) {
    const {branches,tips}=shape(t);
    t.time++;
    if(t.time%4===3) return;
    const focus=t.focus;delete t.focus;
    const rnd=random(t.seed+Math.imul(t.time,125639));
    const used=branches.slice();
    // Back buds grow first. Only the best-lit, uncrowded shoots elongate in a dense crown.
    const ranking=v=> (v.id===focus?200:v.bud?100:0) + light*v.x*.026 - v.y*.009 - v.depth*.22 + rnd()*1.7;
    const queue=[...tips,...branches.filter(v=>v.children.length && (v.bud||v.id===focus))]
      .map(v=>[v,ranking(v)]).sort((a,b)=>b[1]-a[1]).slice(0,focus?4:9);
    for(const [v] of queue) {
      if(t.nodes.length>=maxNodes) break;
      const forks=v.id===focus || v.bud || (tips.length<12 && rnd()<(tips.length<5?.85:.5));
      const count=v.children.length ? 1 : forks ? 2 : 1;
      const sign=v.bud || ((v.x>0?1:-1)*(rnd()>.25?1:-1));
      const spread=[34,42,28][t.species];
      const direction=limit(v.angle,-112,112)*.65+light*37;
      const energy=limit(1+v.x*light*.002,.77,1.31);
      for(let i=0;i<count && t.nodes.length<maxNodes;i++){
        const turn=sign*(i===1?-1:1)*(forks ? spread:10);
        const base=direction+turn+(rnd()-.5)*23;
        const length=(28+rnd()*18)*energy*(t.time%4===2?.78:1)*[1,1.04,1.15][t.species]
          * Math.max(.45,1-v.depth*.042);
        for(const shift of [0,29,-30,54,-55,80,-82]) {
          const a=limit(base+shift*sign,-113,113);
          const x=v.x+Math.sin(a*rad)*length, y=v.y-Math.cos(a*rad)*length;
          if(y>-30 || y< -366 || Math.abs(x)>244 ||
            used.some(w=>Math.hypot(w.x-x,w.y-y)<Math.min(length*.75,20))) continue;
          shoot(t,v.id,a-v.angle,length,(rnd()-.5)*length*.37);
          delete t.nodes.find(n=>n.id===v.id).bud;
          used.push({x,y});
          break;
        }
      }
    }
  }

  // Criteria are computed on terminal buds, never hidden intermediate branches.
  const briefs=[
    [[2,'tips',6]],
    [[1,'left',5], [1,'tips',7]],
    [[3,'cut',2],[3,'sparse',4],[3,'year',2]],
    [[0,'span',120],[0,'tips',10]],
    [[2,'low',1],[2,'high',190],[2,'tips',6]],
    [[0,'left',3],[0,'right',3],[0,'gap',0]]
  ];
  function check(t,job) {
    if(job<0) return [];
    const {tips}=shape(t);
    const n=tips.length;
    const x=tips.map(v=>v.x);
    const stats={tips:n,cut:t.cuts,year:1+(t.time>>2),sparse:n,
      left:x.filter(v=>v< -46).length,right:x.filter(v=>v>46).length,
      low:tips.filter(v=>Math.abs(v.x)>100 && v.y>=-66).length,
      span:Math.floor(Math.min(Math.max(...x),-Math.min(...x))),
      high:Math.floor(Math.max(...tips.map(v=>-v.y))),gap:x.filter(v=>Math.abs(v)<=46).length};
    const season=briefs[job][0][0];
    return [{key:'season'+season,ok:t.time%4===season},...briefs[job].map(([,key,goal])=>{
      const val=stats[key];
      return {key,val,goal,ok:key==='gap'?val===0:key==='sparse'?val>=3 && val<=goal:val>=goal};
    })];
  }
  function apply(tree,command){
    const [verb,id,value]=command;
    if(verb==='light' && [-1,0,1].includes(id)) { grow(tree,id); return true; }
    if(verb==='focus'){
      if(!tree.nodes.some(n=>n.id===id))return false;
      if(tree.focus===id)delete tree.focus;
      else tree.focus=id;
      return true;
    }
    if(verb==='cut') return prune(tree,id);
    if(verb==='wire') return wire(tree,id,value);
    if(verb==='pot' && [0,1,2,3].includes(id) && tree.pot!==id) {tree.pot=id; return true;}
    return false;
  }
  function play(record,count=record.steps.length) {
    let t=start(record.species,record.seed);
    for(let i=0;i<count;i++) if(!apply(t,record.steps[i])) throw Error('Invalid bonsai action');
    return t;
  }
  return {random,start,shape,subtree,apply,check,play,briefs,maxNodes};
})();
if(typeof module!=='undefined') module.exports=Bonsai;