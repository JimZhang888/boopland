'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const U=require('./review-b-utils.cjs'),slug='card-shop-notebook',dir=path.join(U.root,'games',slug);
const file=path.join(dir,'delivery.json'),delivery=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):null;
if(!/^(complete|completed)$/i.test(delivery?.status||'')){console.log('pending_delivery: '+slug);process.exit(0);}
const E=require(path.join(dir,'engine.js')),sum=a=>a.reduce((x,y)=>x+y,0);
const report={slug,source:U.snapshot(slug),framework:'independent assertion script',checks:0,runs:[],claims:[]};
const check=(a,b,m)=>{report.checks++;assert.deepEqual(a,b,m);};U.record(slug,{status:'reviewing',source:report.source});
function ledger(s){
 const l=s.ledger;
 check(s.stock,[12,8,0,0].map((n,i)=>n+l.bought[i]-l.sold[i]-l.opened[i]-l.returned[i]),'independent pack conservation');
 check(s.cash,240+l.saleIncome+l.duplicateIncome+l.returnIncome+l.aidIncome-l.stockSpend-l.upgradeSpend-l.fees-l.repaid,'independent cash ledger');
 check(sum(s.cards),sum(l.opened)*3+l.crafted-l.duplicatesSold-l.duplicatesRecycled,'independent individual card conservation');
 check(s.shelf.every((n,i)=>n>=0&&n<=s.stock[i]),true,'display stock is a subset of owned inventory');
 check(s.ink,l.inkGained-l.inkSpent,'recycling/crafting ink conservation');
}
function campaign(seed,goal,collect=goal==='album'){
 let s=E.create(seed,goal),actions=[];
 function act(type,arg={}){const r=E.act(s,type,arg);check(r.ok,true,'UI command accepted '+type+' '+JSON.stringify(arg));actions.push({type,arg});ledger(s);const loaded=E.load(E.save(s));check(loaded,s,'valid live state save round trip');s=loaded;return r;}
 function ensure(set,desired=3){if(s.stock[set]<desired){const count=Math.min(24,desired-s.stock[set],Math.floor(s.cash/E.cost(s,set)));if(count>0)act('buy',{set,count});}act('fill',{set});}
 while(s.phase!=='ended'){
  if(actions.length>20000)throw new Error('Policy action budget');
  if(s.phase==='prep'){
   const price=E.upgradeCost(s,'table');if(s.upgrades.table<2&&s.cash>price+85)act('upgrade',{key:'table'});
   for(const set of E.SETS.filter(x=>s.day>=x.unlock))ensure(set.id,3);
   act('start');
  }else if(s.phase==='trade'){
   const g=E.currentGuest(s),set=g.set;ensure(set,Math.max(2,g.quantity));
   if(!s.shelf[set]){act('skip');continue;}
   act('price',{set,price:E.SETS[set].price});act('serve',{set});
  }else if(s.phase==='closing'){
   if(collect){
    for(let n=0;n<7&&s.cash>220&&!E.objectives(s).collection;n++){
     const choices=E.SETS.filter(x=>s.day>=x.unlock).sort((a,b)=>s.cards.slice(a.id*12,a.id*12+12).filter(n=>n>0).length-s.cards.slice(b.id*12,b.id*12+12).filter(n=>n>0).length);
     const set=choices[0].id;ensure(set,1);if(s.stock[set])act('open',{set});
     if(E.duplicateValue(s)>0)act('duplicates',{mode:'recycle'});
     for(const c of E.CARDS)if(s.day>=E.SETS[c.set].unlock&&!s.cards[c.id]&&E.craftCost(s,c.id)<=s.ink)act('craft',{card:c.id});
    }
   }
   act('close');
  }else if(s.phase==='summary')act('next');else throw new Error('Unexpected phase '+s.phase);
 }
 return{state:s,actions};
}
try{
 check(new Set(E.CARDS.map(c=>c.id)).size,48,'forty-eight distinct card identities');
 for(const goal of ['shop','album'])for(const seed of [1,20261201]){
  const {state:s,actions}=campaign(seed,goal);check(s.day,14,'fourteen-day campaign completed');check(s.outcome,'win',goal+' goal reached through normal transactions');
  const worth=s.cash+s.stock.reduce((n,v,i)=>n+v*[6,8,10,12][i],0)-s.debt;
  check(goal==='shop'?worth>=850&&sum(s.ledger.sold)>=160:worth>=180&&s.cards.filter(n=>n>0).length>=36&&[0,1,2,3].every(i=>s.cards.slice(i*12,i*12+12).filter(n=>n>0).length>=7),true,'ending independently meets documented selected objective');
  const replay=E.create(seed,goal);for(const a of actions)check(E.act(replay,a.type,a.arg).ok,true,'saved public-action witness replays');check(replay,s,'seeded outcome and pack draws replay exactly');
  report.runs.push({seed,goal,outcome:s.outcome,day:s.day,cash:s.cash,sold:sum(s.ledger.sold),unique:s.cards.filter(n=>n>0).length,actions});
 }
 const s=E.create(19);for(const [type,arg]of [['buy',{set:0,count:-1}],['buy',{set:3,count:1}],['price',{set:0,price:NaN}],['return',{set:0,count:24}],['craft',{card:47}],['close',{}]]){
  const before=JSON.stringify(s),r=E.act(s,type,arg);check(r.ok,false,'invalid or premature action refused');check(JSON.stringify(s),before,'refused transaction is atomic');
 }
 const g={set:0,budget:100,sensitivity:1.05};check(E.demand(s,0,10,g)>=E.demand(s,0,15,g),true,'higher price does not raise same-guest demand');
 for(const set of [0,1])for(const price of [1,10,17,52]){const expected=price>g.budget?0:Math.max(.03,Math.min(.98,.88+(g.set===set?.19:-.24)+(E.trend(s)===set?.08:0)-(price/[13,17][set]-1)*g.sensitivity));check(E.demand(s,set,price,g),expected,'independent displayed price/preference/trend formula');}
 const missed=campaign(77,'album',false).state;check(missed.outcome,'goals','solvent business without collection cannot falsely win album goal');
 const bankrupt=E.create(99);E.act(bankrupt,'upgrade',{key:'shelves'});let days=0;while(bankrupt.phase!=='ended'&&days++<14){for(let i=0;i<3;i++){check(E.act(bankrupt,'start').ok,true,'empty store can still begin customer round');while(bankrupt.phase==='trade')check(E.act(bankrupt,'skip').ok,true,'skip preserves a legal progression path');}check(E.act(bankrupt,'close').ok,true,'poor store can settle or terminate');ledger(bankrupt);if(bankrupt.phase==='summary')E.act(bankrupt,'next');}check(bankrupt.outcome,'bankrupt','two finite advances eventually lead to bankruptcy');check(bankrupt.rescues,2,'aid cannot be repeated beyond allowance');
 for(const raw of ['{','null','[]','{}',E.save(s).slice(0,-3)])check(E.load(raw),null,'broken save safely rejected');
 report.claims.push('Four full campaigns use only buy/fill/price/start/serve/open/duplicates/craft/upgrade/close/next UI commands; no inventory, money, probability or victory injection. Independent ledgers checked after every transaction.');
 report.changedDuringReview=U.changed(slug,report.source);report.status='passed';
}catch(e){report.status='failed';report.error=e.stack;process.exitCode=1;}
fs.writeFileSync(path.join(__dirname,'independent-card-shop-notebook-results.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,runs:report.runs.length,error:report.error}));
