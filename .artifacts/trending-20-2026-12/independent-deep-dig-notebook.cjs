'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('./review-b-utils.cjs'),slug='deep-dig-notebook',dir=path.join(U.root,'games',slug);
const f=path.join(dir,'delivery.json'),delivery=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null;
if(!/^(complete|completed)$/i.test(delivery?.status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const E=require(path.join(dir,'engine.js'));
const report={slug,source:U.snapshot(slug),framework:'independent assertion script',checks:0,runs:[],claims:[]};
const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);};U.record(slug,{status:'reviewing',source:report.source});
function neighbors(id){const x=id%E.WIDTH,y=Math.floor(id/E.WIDTH);return [[x-1,y],[x+1,y],[x,y-1],[x,y+1]].filter(([x,y])=>x>=0&&x<E.WIDTH&&y>=0&&y<E.HEIGHT).map(([x,y])=>y*E.WIDTH+x);}
function route(s,target){
 const start=s.y*E.WIDTH+s.x,dist=Array(s.hp.length).fill(Infinity),prev=Array(s.hp.length).fill(-1),closed=new Set();dist[start]=0;
 for(let k=0;k<s.hp.length;k++){
  let at=-1;for(let i=0;i<dist.length;i++)if(!closed.has(i)&&(at<0||dist[i]<dist[at]))at=i;
  if(at<0||!Number.isFinite(dist[at]))return null;if(at===target){const p=[];for(let x=at;x!==start;x=prev[x])p.unshift(x);return p;}
  closed.add(at);
  for(const n of neighbors(at)){const tile=s.map[n];if(s.hp[n]<0||tile.zone>s.upgrades.drill&&s.hp[n]>0)continue;const cost=s.hp[n]===0?.04:Math.ceil(s.hp[n]/(s.upgrades.drill+1));if(dist[at]+cost<dist[n]){dist[n]=dist[at]+cost;prev[n]=at;}}
 }
 return null;
}
function ledger(s){
 const all=[...s.bag,...s.sold,...s.lost],cleared=s.map.map((tile,id)=>tile.hp>0&&s.hp[id]===0?id:-1).filter(x=>x>=0);
 check(new Set(all).size,all.length,'ore instances cannot appear twice');check(s.dug,cleared.length,'excavation count matches terrain');
 check(cleared.filter(i=>s.map[i].weight>0).length,all.length,'all extracted mineral cells accounted for');
 const revenue=s.sold.reduce((sum,i)=>sum+s.map[i].value,0),rewards=E.REWARDS.slice(0,s.completed).reduce((a,b)=>a+b,0),spent=Object.entries(s.upgrades).reduce((sum,[k,n])=>sum+E.PRICES[k].slice(0,n).reduce((a,b)=>a+b,0),0);
 check(s.money,revenue+rewards-spent,'independent money ledger');check(s.energy>=0&&s.energy<=E.battery(s),true,'battery bounds');check(E.load(s)<=E.capacity(s),true,'cargo capacity');
}
function campaign(seed){
 let s=E.newGame(seed);const actions=[];let budget=50000;
 function act(a){if(--budget<0)throw new Error('Mining witness action budget exceeded');const r=E.perform(s,a);check(r.ok,true,'legal action '+JSON.stringify(a)+' returned '+r.code);actions.push(a);ledger(s);if(actions.length%53===0){const r=E.deserialize(E.serialize(s));check(r.ok,true,'valid intermediate mining save');s=r.state;}return r;}
 while(s.phase!=='won'){
  if(s.phase==='stranded'){act({type:'rescue'});continue;}
  if(s.y===0){
   for(const gear of ['drill','battery','bag']){const price=E.PRICES[gear][s.upgrades[gear]];if(price!==undefined&&s.money>=price)act({type:'upgrade',gear});}
   if(s.phase==='won')break;
  }
  let target=null;
  const neededRelic=E.RELICS.findIndex((p,i)=>!s.relics.includes(i)&&!s.carried.includes(i)&&s.map[p.y*E.WIDTH+p.x].zone<=s.upgrades.drill);
  if(neededRelic>=0){const p=E.RELICS[neededRelic];target=p.y*E.WIDTH+p.x;}
  else if(s.carried.length){act({type:'return'});continue;}
  else{
   let best=Infinity;
   for(let i=0;i<s.hp.length;i++)if(s.hp[i]>0&&s.map[i].weight&&s.map[i].zone<=s.upgrades.drill){const x=i%E.WIDTH,y=Math.floor(i/E.WIDTH),score=Math.abs(x-s.x)+Math.abs(y-s.y)+s.hp[i]/5-s.map[i].value/100;if(score<best){best=score;target=i;}}
  }
  if(target===null)throw new Error('No legal-progress mining target at '+JSON.stringify({completed:s.completed,gear:s.upgrades}));
  const p=route(s,target);if(!p?.length)throw new Error('No excavatable route');
  let returned=false;
  for(const id of p){
   while(s.hp[id]>0){
    if(s.energy<=2||E.load(s)+s.map[id].weight>E.capacity(s)){
     if(s.energy<=2&&s.cell>0&&s.y>0&&E.load(s)+s.map[id].weight<=E.capacity(s)){act({type:'cell'});continue;}
     if(s.y===0)throw new Error('Initial dig unavailable');act({type:'return'});returned=true;break;
    }
    act({type:'dig',dx:id%E.WIDTH-s.x,dy:Math.floor(id/E.WIDTH)-s.y});
   }
   if(returned||s.phase==='won')break;
   if(s.x!==id%E.WIDTH||s.y!==Math.floor(id/E.WIDTH))act({type:'step',dx:id%E.WIDTH-s.x,dy:Math.floor(id/E.WIDTH)-s.y});
  }
  if(!returned&&s.y>0&&(s.carried.length||E.load(s)>=E.capacity(s)-2||s.completed>=11))act({type:'return'});
 }
 return{state:s,actions};
}
try{
 for(const seed of [1642026,17]){const {state,actions}=campaign(seed);check(state.completed,12,'all twelve objectives completed');check(state.relics.length,4,'all depth relics returned');check(E.deserialize(E.serialize(state)).ok,true,'winning map save accepted');report.runs.push({seed,phase:state.phase,completed:state.completed,dug:state.dug,money:state.money,actions});}
 const fresh=E.newGame(123),original=E.serialize(fresh);for(const command of [{type:'step',dx:1,dy:1},{type:'dig',dx:0,dy:3},{type:'upgrade',gear:'drill'},{type:'cell'},{type:'return'}]){check(E.perform(fresh,command).ok,false,'unavailable or nonadjacent command rejected');check(E.serialize(fresh),original,'rejected command cannot consume resources');}
 for(const raw of ['{','null','[]','',original.slice(0,-3)])check(E.deserialize(raw).ok,false,'malformed save resets safely');
 for(const edit of [s=>s.money++,s=>s.energy=-1,s=>s.x=99,s=>s.hp[E.index(9,50)]=0,s=>s.completed=12,s=>s.bag=[55,55],s=>s.upgrades.drill=99]){const bad=E.newGame(123);edit(bad);check(E.deserialize(E.serialize(bad)).ok,false,'structural or ledger corruption rejected with a valid checksum');}
 report.claims.push('Independent shortest excavation planner issues only perform(step/dig/return/cell/upgrade/rescue). It uses complete map knowledge for verification, without teleporting, injecting ore, editing terrain or changing progression.');
 report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-deep-dig-notebook-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,runs:report.runs.length,error:report.error}));
