const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),E=require('./engine.js');
const plans={1:[['move',5,0],['build','table',11],['build','kitchen',12],['build','lantern',16]],2:[['build','table',8],['build','lantern',2]],3:[['upgrade',1],['upgrade',6]],4:[['upgrade',12],['upgrade',7]],5:[['build','tea',4],['build','garden',13]],6:[['upgrade',11],['build','lantern',9]],7:[['upgrade',8],['build','dock',17]],9:[['upgrade',1],['upgrade',12]],11:[['upgrade',6],['upgrade',7],['upgrade',11],['upgrade',8]],12:[['build','kitchen',3],['upgrade',3]]};
function planning(state,strategy='balanced'){
 let s=E.clone(state),actions=[];
 if(strategy==='balanced')for(const action of plans[s.day]||[]){if(!E[action[0]](s,...action.slice(1)))actions.push(action);}
 let best;
 for(let recipe=0;recipe<3;recipe++){if(E.RECIPES[recipe].unlock>s.day)continue;for(let price=0;price<3;price++){
  if(strategy==='premium'&&price!==2)continue;if(strategy==='friendly'&&price!==0)continue;
  const v=E.clone(s),a=[['setMenu',recipe,price]];E.setMenu(v,recipe,price);
  const target=Math.min(E.forecast({...v,fish:60,veg:60}).served,54);
  for(const k of ['fish','veg'])while(E.RECIPES[recipe][k]&&v[k]<target&&v.cash>=E.PRICES[k]){E.buy(v,k);a.push(['buy',k]);}
  const f=E.forecast(v),value=f.profit-(s.cash-v.cash)+f.satisfaction*1.5+f.served*4;
  if(!best||value>best.value)best={value,actions:a,state:v};
 }}
 return [...actions,...best.actions];
}
function run(seed,strategy){const s=E.initial(seed),rows=[];for(let day=1;day<=14;day++){for(const a of planning(s,strategy))assert.equal(E[a[0]](s,...a.slice(1)),null);assert.equal(E.open(s),null);const f=E.settle(s);rows.push({day,recipe:E.RECIPES[s.recipe].id,price:s.price,served:f.served,satisfaction:f.satisfaction,rep:s.rep,cash:s.cash});E.next(s);assert.ok(E.validate(s));}return {seed,strategy,medals:E.medals(s),served:s.served,rep:s.rep,cash:s.cash,rows};}
if(require.main===module){const runs=[];for(const strategy of ['balanced','premium','friendly'])for(let seed=0;seed<4;seed++)runs.push(run(seed,strategy));assert.ok(runs.filter(x=>x.strategy==='balanced').some(x=>x.medals.every(Boolean)),'Three-star path must exist');assert.ok(runs.filter(x=>x.strategy!=='balanced').every(x=>!x.medals[0]),'Without expansion, guest target must require a new strategy');const output=path.join(__dirname,'qa');fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'balance-results.json'),JSON.stringify(runs,null,2));console.log(JSON.stringify(runs.map(({rows,...r})=>r),null,2));}
module.exports={planning,run};
