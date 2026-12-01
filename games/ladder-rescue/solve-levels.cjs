/* Optional offline witness search. Every transition uses the real guard-enabled engine.
   The distance heuristic is an independent reverse graph of the map's movement rules. */
'use strict';
const E=require('./engine'),levels=require('./levels'),fs=require('node:fs'),path=require('node:path');
const codes={left:'L',right:'R',up:'U',down:'D',wait:'.',digLeft:'Z',digRight:'X'};
function distanceMap(level,target){
  const reverse=new Map(),block=c=>c==='#'||c==='B',tile=(x,y)=>level.map[y]?.[x]||'#',key=(x,y)=>x+','+y;
  for(let y=1;y<16;y++)for(let x=1;x<22;x++)if(!block(tile(x,y))){
    const ch=tile(x,y),next=[];
    if(ch!=='H'&&ch!=='-'&&!block(tile(x,y+1)))next.push([x,y+1]);
    else{next.push([x-1,y],[x+1,y]);if(ch==='H'||tile(x,y-1)==='H')next.push([x,y-1]);if(ch==='H'||ch==='-'||tile(x,y+1)==='H')next.push([x,y+1]);}
    for(const [nx,ny]of next)if(!block(tile(nx,ny))){const k=key(nx,ny);if(!reverse.has(k))reverse.set(k,[]);reverse.get(k).push(key(x,y));}
  }
  const queue=[key(target.x,target.y)],dist=new Map([[queue[0],0]]);
  for(let i=0;i<queue.length;i++)for(const k of reverse.get(queue[i])||[])if(!dist.has(k)){dist.set(k,dist.get(queue[i])+1);queue.push(k);}return dist;
}
function signature(s){return [s.player.x,s.player.y,s.player.cooldown,s.player.shield,s.player.climbGrace,s.gold.join(';'),...s.guards.flatMap(g=>[g.x,g.y,g.cooldown,g.trapped,g.immune,g.respawn]),...s.holes.flatMap(h=>[h.x,h.y,h.left])].join(',');}
function escapePossible(s,depth=6,seen=new Set()){
  if(s.status==='lost')return false;if(s.status==='won'||depth===0)return true;
  if(s.guards.every(g=>g.trapped||g.respawn||Math.abs(g.x-s.player.x)+Math.abs(g.y-s.player.y)>depth+1))return true;
  const k=signature(s)+':'+depth;if(seen.has(k))return false;seen.add(k);
  for(const a of E.ACTIONS)if(escapePossible(E.step(s,a),depth-1,seen))return true;
  return false;
}
function solveSegment(initial,target,width=22){
  const distances=distanceMap(initial.level,target),targetKey=target.x+','+target.y,isExit=!initial.gold.length;
  const finished=s=>isExit?s.status==='won':!s.gold.includes(targetKey);
  function score(s){
    const p=s.player;let dist=distances.get(p.x+','+p.y);
    if(dist===undefined)dist=(distances.get(p.x+','+(p.y-1))??150)+1;
    let risk=0;for(const g of s.guards)if(!g.trapped&&!g.respawn){const d=Math.abs(g.x-p.x)+Math.abs(g.y-p.y);if(d<=2)risk+=d===0?100:d===1?7:1;}
    return dist*6+s.gold.length*12+risk+s.digs*.15;
  }
  let beam=[{s:initial,path:'',score:score(initial)}],seen=new Set([signature(initial)]);
  for(let depth=0;depth<110;depth++){
    const next=[];
    for(const node of beam)for(const a of E.ACTIONS){
      // Each choice is held for one movement interval, like a keyboard or touch hold.
      let s=E.step(node.s,a);if(s.status==='lost')continue;
      let seq=codes[a];if(s.status==='running'){s=E.step(s,a);seq+=codes[a];}if(s.status==='lost')continue;
      const trail=node.path+seq;if(finished(s)&&escapePossible(s))return {s,path:trail};
      const k=signature(s);if(seen.has(k))continue;seen.add(k);next.push({s,path:trail,score:score(s)});
    }
    next.sort((a,b)=>a.score-b.score);beam=next.slice(0,width);if(!beam.length)return null;
  }
  return null;
}
function solve(level){
  let s=E.createState(level),trace='',segments=0;
  while(s.status!=='won'&&segments++<30){
    let h=E.hint(s);if(!h)return null;
    if(s.gold.length){
      const points=s.gold.map(k=>{const [x,y]=k.split(',').map(Number);return {x,y};});
      const floor=Math.max(...points.map(p=>Math.floor((p.y+1)/4)));
      const options=points.filter(p=>Math.floor((p.y+1)/4)===floor).map(target=>({target,path:E.route(s,s.player,target)})).filter(p=>p.path);
      options.sort((a,b)=>a.path.length-b.path.length);if(options.length)h=options[0];
    }
    let found=solveSegment(s,h.target,22);
    if(!found)found=solveSegment(s,h.target,70);
    if(!found)return null;
    s=found.s;trace+=found.path;
  }
  return s.status==='won'?{level:level.id,trace,ticks:s.tick,digs:s.digs,rescues:s.rescues}:null;
}
function solveWhole(level,width=70){
  const all=[...level.gold,level.exit],distances=new Map(all.map(p=>[p.x+','+p.y,distanceMap(level,p)]));
  function score(s){
    const p=s.player,here=p.x+','+p.y,targets=s.gold.length?s.gold:[level.exit.x+','+level.exit.y];
    let d=1000;for(const k of targets){const map=distances.get(k);d=Math.min(d,map.get(here)??((map.get(p.x+','+(p.y-1))??200)+1));}
    let risk=0;for(const g of s.guards)if(!g.trapped&&!g.respawn){const near=Math.abs(g.x-p.x)+Math.abs(g.y-p.y);if(near<3)risk+=near===1?8:1;}
    return s.gold.length*120+d*5+risk+s.digs*.12;
  }
  const initial=E.createState(level);let beam=[{s:initial,path:'',score:score(initial)}],seen=new Set([signature(initial)]);
  for(let depth=0;depth<500;depth++){
    const next=[];
    for(const node of beam)for(const a of E.ACTIONS){
      let s=E.step(node.s,a);if(s.status==='lost')continue;let seq=codes[a];
      if(s.status==='running'){s=E.step(s,a);seq+=codes[a];}if(s.status==='lost')continue;
      const trace=node.path+seq;if(s.status==='won')return {level:level.id,trace,ticks:s.tick,digs:s.digs,rescues:s.rescues};
      const k=signature(s);if(seen.has(k))continue;seen.add(k);next.push({s,path:trace,score:score(s)});
    }
    next.sort((a,b)=>a.score-b.score);beam=next.slice(0,width);if(!beam.length)return null;
  }
  return null;
}
if(require.main===module){
  const output=path.join(__dirname,'verification','solutions.json');fs.mkdirSync(path.dirname(output),{recursive:true});
  let results=[];try{results=JSON.parse(fs.readFileSync(output,'utf8'));}catch{}
  const requested=process.argv.slice(2).map(Number);
  for(const level of levels.filter(l=>!requested.length||requested.includes(l.id))){
    if(!requested.length&&results.some(r=>r.level===level.id))continue;
    const start=Date.now();let r=solve(level);if(!r)r=solveWhole(level);if(!r)r=solveWhole(level,220);console.log(JSON.stringify({level:level.id,solved:!!r,ticks:r?.ticks,digs:r?.digs,ms:Date.now()-start}));
    if(r){results=results.filter(p=>p.level!==level.id);results.push(r);results.sort((a,b)=>a.level-b.level);fs.writeFileSync(output,JSON.stringify(results,null,2)+'\n');}
  }
}
module.exports={distanceMap,solveSegment,solve,solveWhole};
