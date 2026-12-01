// Offline, deterministic level authoring. Original IDs/boards stay unchanged so old saves work.
const fs=require('node:fs');
const path=require('node:path');
const E=require('../engine.js');
const legacy=require('./legacy-levels.json');
let seed=0x99c7e715;
const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
const int=n=>Math.floor(random()*n);
const topology=l=>l.vehicles.map(v=>`${v.axis}${v.lane}${v.length}`).sort().join('|');
const seen=new Set(legacy.map(topology)),extension=[],parents=legacy.filter(l=>l.optimal>=18);
function mutate(base){
  const state=E.restoreSession(base,base.solution.slice(0,int(base.solution.length))).positions;
  const vehicles=base.vehicles.map((v,i)=>({...v,position:state[i]}));
  const desired=Math.max(10,Math.min(14,vehicles.length+int(3)-1)),remove=1+int(3);
  for(let n=0;n<remove;n++)vehicles.splice(1+int(vehicles.length-1),1);
  const used=new Set();
  for(const v of vehicles)for(let j=0;j<v.length;j++)used.add(v.axis==='h'?v.lane*6+v.position+j:(v.position+j)*6+v.lane);
  for(let tries=0;tries<160&&vehicles.length<desired;tries++){
    const axis=int(2)?'h':'v',lane=int(6),length=random()<.28?3:2,position=int(7-length);
    if(axis==='h'&&lane===2)continue;
    const cells=Array.from({length},(_,j)=>axis==='h'?lane*6+position+j:(position+j)*6+lane);
    if(cells.some(p=>used.has(p)))continue;
    cells.forEach(p=>used.add(p));vehicles.push({axis,lane,length,position});
  }
  const target=vehicles.shift();
  vehicles.sort((a,b)=>a.lane-b.lane||a.axis.localeCompare(b.axis)||a.length-b.length||a.position-b.position);
  vehicles.unshift(target);vehicles.forEach((v,i)=>v.id=i?String.fromCharCode(64+i):'X');
  return {vehicles};
}
function adjacent(level,key){
  const state=Array.from(key,Number),cells=E.occupancy(level,state),out=[];
  level.vehicles.forEach((v,i)=>{
    for(const sign of [-1,1])for(let p=state[i]+sign;p>=0&&p<=6-v.length;p+=sign){
      const edge=sign<0?p:p+v.length-1,at=v.axis==='h'?v.lane*6+edge:edge*6+v.lane;
      if(cells[at]!==-1&&cells[at]!==i)break;
      out.push(key.slice(0,i)+p+key.slice(i+1));
    }
  });
  let exit=true;for(let x=state[0]+2;x<6;x++)if(cells[12+x]!==-1)exit=false;
  return {out,exit};
}
function hardest(level,limit=35000){
  // Multi-source BFS from ALL exit-ready states finds the nearest exit for each position.
  const key=level.vehicles.map(v=>v.position).join(''),keys=[key],seen=new Set(keys),goals=[];
  for(let i=0;i<keys.length;i++){
    const {out,exit}=adjacent(level,keys[i]);if(exit)goals.push(keys[i]);
    for(const next of out){if(seen.has(next))continue;if(seen.size>=limit)return null;seen.add(next);keys.push(next);}
  }
  if(!goals.length)return null;
  const queue=goals.slice(),distance=new Map(goals.map(k=>[k,1]));
  let farthest=goals[0],optimal=1;
  for(let i=0;i<queue.length;i++){
    const key=queue[i],depth=distance.get(key);
    if(depth>optimal){farthest=key;optimal=depth;}
    for(const next of adjacent(level,key).out){if(distance.has(next))continue;distance.set(next,depth+1);queue.push(next);}
  }
  return {state:Array.from(farthest,Number),optimal,componentStates:seen.size};
}
let attempts=0;
const wanted=process.argv.includes('--probe')?5:69;
while(extension.length<wanted&&attempts++<25000){
  const candidate=mutate(parents[int(parents.length)]),signature=topology(candidate);
  if(seen.has(signature))continue;
  const result=hardest(candidate);
  if(!result||result.optimal<23)continue;
  candidate.vehicles.forEach((v,i)=>v.position=result.state[i]);
  const solution=E.solve(candidate);
  if(!solution.solvable||solution.moves.length!==result.optimal)throw new Error('Distance verification failed');
  const accepted={...candidate,optimal:result.optimal,solution:solution.moves,searchStates:solution.explored,componentStates:result.componentStates};
  seen.add(signature);extension.push(accepted);parents.push(accepted);
  console.log(JSON.stringify({found:extension.length,attempts,optimal:result.optimal,states:result.componentStates}));
}
if(extension.length!==wanted)throw new Error(`Only ${extension.length}/${wanted} new puzzles found`);
if(process.argv.includes('--probe'))process.exit(0);
extension.sort((a,b)=>a.optimal-b.optimal||topology(a).localeCompare(topology(b)));
extension.forEach((l,i)=>{l.id=`p${String(i+31).padStart(2,'0')}`;l.chapter=5+Math.floor(i/12);});
const levels=[...legacy,...extension];
fs.writeFileSync(path.join(__dirname,'../levels.js'),`/* 99 distinct parking puzzles. IDs p01–p30 preserve the original boards. Extension seed: 0x99c7e715. */\n(function(root){\n  const levels = ${JSON.stringify(levels,null,2)};\n  if(typeof module==='object'&&module.exports)module.exports=levels;else root.PocketTrafficLevels=levels;\n})(typeof globalThis!=='undefined'?globalThis:this);\n`);
fs.writeFileSync(path.join(__dirname,'../verification/generation-results.json'),JSON.stringify({seed:'0x99c7e715',attempts,legacy:30,added:69,total:99,min:levels[0].optimal,max:levels.at(-1).optimal,distinctTopologies:seen.size},null,2)+'\n');
