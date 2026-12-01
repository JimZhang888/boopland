/* Independent policy search for reproducible victory witnesses, not shipped to the browser.
   No state edits: every recorded transition uses a legal player action or the actual opponent AI. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),E=require('./engine.js');
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function distance(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}
function policy(s,mode,rng){
  const legal=E.actions(s).filter(a=>!['undo','end'].includes(a.type));if(!legal.length)return {type:'end'};
  const enemies=s.units.filter(u=>u.side==='a'),friendly=s.sites.filter(p=>p.owner==='p'),hq=s.sites.find(p=>p.hq==='a'),home=s.sites.find(p=>p.hq==='p');
  let best,score=-Infinity;
  for(const a of legal){const u=E.unit(s,a.id);let value=-5;
    if(a.type==='capture')value=E.siteAt(s,u.x,u.y).hq?10000:60;
    if(a.type==='attack'){const p=E.preview(s,u.id,a.target),enemy=E.unit(s,a.target);value=30+p.hit*4-p.counter*2+(p.hit>=enemy.hp?45:0)-(p.counter>=u.hp?50:0)+(distance(home,enemy)<3?12:0);}
    if(a.type==='supply')value=(10-u.hp)*3+(E.TYPES[u.type].ammo-u.ammo)*3+(u.ammo===0?40:0);
    if(a.type==='move'){
      const v={...u,x:a.x,y:a.y,moved:true},next={...s,units:s.units.map(t=>t.id===u.id?v:t)};let targets=u.type==='i'?(mode%3===0?[hq]:s.sites.filter(p=>p.owner!=='p')):enemies;
      if(u.ammo===0||u.hp<=(mode%2?4:6))targets=friendly;
      const d1=Math.min(...targets.map(t=>distance(u,t))),d2=Math.min(...targets.map(t=>distance(v,t)));value=2+(d1-d2)*3;
      const goal=E.siteAt(s,v.x,v.y);if(u.type==='i'&&goal&&goal.owner!=='p')value+=goal.hq?150:42;
      const shots=enemies.filter(e=>E.canFire(next,v,e));if(shots.length)value+=22+Math.max(...shots.map(e=>E.damage(next,v,e)*3+(E.damage(next,v,e)>=e.hp?35:0)));
      const danger=enemies.reduce((sum,e)=>sum+(E.canFire({...next,turn:'a'},{...e,acted:false,moved:false},v)?E.damage(next,e,v):0),0);value-=danger*(1+(mode%4));
      if(danger>=u.hp)value-=30;
      if(u.type==='a'){if(enemies.some(e=>distance(v,e)>=2&&distance(v,e)<=4&&E.lineOfSight(next,v,e)))value+=16;if(enemies.some(e=>distance(v,e)<2))value-=22;}
      if(u.ammo===0&&friendly.some(p=>distance(v,p)<=1))value+=50;
      if(E.LEVELS[s.levelId].mission==='defend'&&mode>=6){value-=Math.max(0,v.x-3)*7;if(distance(v,home)<=1)value+=4;}
    }
    value+=rng()*(mode%5===0?14:5);
    if(value>score){best=a;score=value;}
  }return best;
}
function solve(id,difficulty){
  for(let attempt=0;attempt<140;attempt++){
    const seed=1000+id*409+attempt*31,rng=random(seed);let s=E.create(id,difficulty,seed),steps=[];
    while(s.status==='active'&&steps.length<700){let a=s.turn==='a'?E.chooseAI(s):attempt===0?E.chooseAI(s):policy(s,attempt%12,rng);const result=E.apply(s,a);if(!result.ok)throw Error('Illegal solver action');s=result.state;steps.push(a);}
    if(s.status==='won')return {levelId:id,difficulty,seed,attempt,round:s.round,reason:s.reason,actions:steps};
  }return null;
}
const results=[];
for(let id=0;id<12;id++){const solution=solve(id,'normal');if(!solution)throw Error('No witness found for level '+(id+1));results.push(solution);console.log(JSON.stringify({level:id+1,attempt:solution.attempt,round:solution.round,reason:solution.reason,actions:solution.actions.length}));}
fs.writeFileSync(path.join(__dirname,'verification','victory-paths.json'),JSON.stringify(results,null,2)+'\n');
