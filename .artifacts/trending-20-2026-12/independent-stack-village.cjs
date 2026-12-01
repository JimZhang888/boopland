'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),U=require('./review-b-utils.cjs');
const slug='stack-village',dir=path.join(U.root,'games',slug),delivery=path.join(dir,'delivery.json');
if(!fs.existsSync(delivery)||!/^complete/.test(JSON.parse(fs.readFileSync(delivery,'utf8')).status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const ep=path.join(dir,'engine.js'),E=require(ep),report={slug,framework:'independent instance/recipe ledger around legal-action campaign',source:U.snapshot(slug),checks:0,recipes:[],runs:[],ticks:0,resourceLedgerTicks:0};
const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);},clone=x=>JSON.parse(JSON.stringify(x)),cards=s=>s.stacks.flatMap(t=>t.cards),counts=s=>Object.fromEntries(Object.keys(E.TYPES).map(t=>[t,cards(s).filter(c=>c.type===t).length]));
function invariant(s){const cs=cards(s);check(new Set(cs.map(c=>c.id)).size,cs.length,'each instance owned by exactly one stack/job');check(new Set(s.stacks.map(t=>t.id)).size,s.stacks.length,'unique stacks');check(cs.every(c=>!E.TYPES[c.type].hp||c.hp>0&&c.hp<=E.TYPES[c.type].hp),true,'live hp bounds');for(const st of s.stacks.filter(x=>x.job&&x.job.recipe!=='combat')){const need={...E.RECIPE[st.job.recipe].need};for(const c of st.cards){const k=need[c.type]>0?c.type:E.TYPES[c.type].group==='person'?'person':null;if(k)need[k]--;else need.invalid=1;}check(Object.values(need).every(n=>n===0),true,'active job owns exactly its inputs');}}
const wrapped={...E};
for(const name of ['move','cancel','repeat','pause','speed'])wrapped[name]=function(s,...args){const before=cards(s).map(c=>({...c})).sort((a,b)=>a.id-b.id),out=E[name](s,...args);check(cards(s).map(c=>({...c})).sort((a,b)=>a.id-b.id),before,name+' cannot create/destroy/change an instance');invariant(s);return out;};
wrapped.tick=function(s,seconds){const before=clone(s),out=E.tick(s,seconds);report.ticks++;invariant(s);
 if(before.paused||before.status!=='playing'){check(s,before,'paused/terminal clock immutable');return out;}
 if(seconds===1&&before.speed===1&&before.time<119&&before.stacks.every(st=>st.job?.recipe!=='combat'&&(!st.job&&st.cards.some(c=>E.TYPES[c.type].group==='enemy')?st.cards.filter(c=>E.TYPES[c.type].group==='enemy').every(c=>c.raid>1):true))){
  const expected=counts(before);let ruins=before.stats.ruins??before.stats.explored,cave=expected.cave;
  for(const st of before.stacks.filter(st=>st.job&&st.job.remaining<=1+1e-8)){
   const r=E.RECIPE[st.job.recipe];for(const [t,n]of Object.entries(r.consume))expected[t]-=n;for(const[t,n]of Object.entries(r.out))expected[t]+=n;
   if(r.effect==='explore'&&++ruins%3===0){expected.crystal++;if(!cave){expected.cave++;cave++;}}
  }
  const actual=counts(s);for(const type of Object.keys(E.TYPES))if(E.TYPES[type].group!=='enemy')check(actual[type],expected[type],'per-tick input/output independent quantity ledger: '+type);report.resourceLedgerTicks++;
 }
 if(before.time===119&&before.stacks.every(st=>!st.job||st.job.remaining>1)){
  const demand=cards(before).filter(c=>E.TYPES[c.type].group==='person').length*([5,9].includes(before.day)?3:2);let remaining=demand,eaten=0;
  const foods=before.stacks.filter(st=>!st.job).flatMap(st=>st.cards).filter(c=>E.TYPES[c.type].food).sort((a,b)=>E.TYPES[a.type].food-E.TYPES[b.type].food||a.id-b.id);
  for(const c of foods){if(remaining<=0)break;eaten+=E.TYPES[c.type].food;remaining-=E.TYPES[c.type].food;}
  check(s.lastNight.demand,demand,'night population food demand');check(s.lastNight.eaten,eaten,'reserved recipe foods excluded from meal');check(s.lastNight.missing,Math.max(0,remaining),'shortfall ledger');
 }
 if(report.ticks%53===0){const restored=E.restore(E.snapshot(s));check(restored.ok,true,'in-flight clock state save accepted');check(restored.state,{...s,paused:true},'reload changes only pause flag');}
 return out;
};
require.cache[require.resolve(ep)].exports=wrapped;const bot=require(path.join(dir,'campaign-solver.cjs'));U.record(slug,{status:'reviewing',source:report.source});
try{
 check(Object.keys(E.TYPES).length>=35,true,'at least 35 cards');check(E.RECIPES.length>=20,true,'at least 20 recipes');
 for(const recipe of E.RECIPES){
  // Synthetic recipe-input fixture: explicitly not a campaign/progression witness.
  const s=E.create(99);s.stacks=[];s.nextCard=1;s.nextStack=1;
  for(const [key,n]of Object.entries(recipe.need)){const type=key==='person'?'villager':key;for(let i=0;i<n;i++){const c={id:s.nextCard++,type};if(E.TYPES[type].hp)c.hp=recipe.effect==='heal'?1:E.TYPES[type].hp;s.stacks.push({id:s.nextStack++,cards:[c],job:null});}}
  const prior=clone(cards(s)),before=counts(s),ids=cards(s).map(c=>c.id);let dest=s.stacks[0].id;
  for(const id of ids.slice(1))check(E.move(s,id,dest).ok,true,'recipe assembles via legal same UI moves');check(s.stacks.find(st=>st.id===dest)?.job?.recipe,recipe.id,'complete inputs start correct recipe');
  const paused=E.snapshot(s);E.tick(s,100);check(E.snapshot(s),paused,'paused recipe reserves inputs');E.pause(s,false);E.tick(s,recipe.time-.5);check(counts(s),before,'inputs not consumed early');
  const inFlight=E.restore(E.snapshot(s));check(inFlight.ok,true,'in-progress recipe save validates');E.pause(inFlight.state,false);E.tick(inFlight.state,.5);E.tick(s,.5);check(inFlight.state,s,'save halfway cannot duplicate or drop production');
  const actual=counts(s);for(const type of Object.keys(E.TYPES))if(E.TYPES[type].group!=='enemy')check(actual[type],before[type]-(recipe.consume[type]||0)+(recipe.out[type]||0),'recipe output/input multiplicities: '+recipe.id+'/'+type);
  for(const c of prior.filter(c=>E.TYPES[c.type].group==='person'&&!recipe.consume[c.type])){const kept=cards(s).find(p=>p.id===c.id);check(!!kept,true,'worker catalyst retains same identity');if(recipe.effect==='heal')check(kept.hp,Math.min(E.TYPES[c.type].hp,c.hp+4),'healing cannot exceed full hp');}
  invariant(s);report.recipes.push(recipe.id);
 }
 for(const seed of [1,17,20261201]){const r=bot.playCampaign(seed);check(r.s.status,'won','legal production and defense campaign reaches ending');check(r.s.stats.fed,12,'twelve day meals');check(E.people(r.s).length>=3&&E.count(r.s,'beacon')>0&&E.enemies(r.s).length===0,true,'ending requires beacon population and no threats');const free=clone(r.s);check(E.free(free),true,'earned ending unlocks continuation');check(free.day,13,'free mode begins at day13');check(free.mode,'free','continuation mode stored');report.runs.push({seed,steps:r.steps,actions:r.actions,day:r.s.day,people:E.people(r.s).length,quests:r.s.stats.quests,fed:r.s.stats.fed});}
 const fresh=E.create(1),same=E.snapshot(fresh);check(E.move(fresh,-1,null).ok,false,'unknown card rejected');check(E.snapshot(fresh),same,'rejection atomic');
 for(const raw of ['{','null','[]','',same.slice(0,-3),JSON.stringify({...fresh,day:500}),JSON.stringify({...fresh,stacks:[...fresh.stacks,fresh.stacks[0]]}),JSON.stringify({...fresh,status:'won'})])check(E.restore(raw).ok,false,'malformed/duplicate/false-ending save rejected');
 report.claims=['All 33 recipes get synthetic exact-input boundary fixtures via public stack moves and timing; these resource fixtures are not counted as campaign proof.','Three full campaigns use author-supplied source-audited planner calling move/cancel/repeat/pause/tick only. Independent instance, input/output, meal and save assertions monitor the actual actions; no cards/day/win injected in full runs.'];report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-stack-village-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,recipes:report.recipes.length,runs:report.runs,ticks:report.ticks,error:report.error}));
