const test=require('node:test'),assert=require('node:assert/strict'),C=require('./core.js'),dict=require('./translations.js');
const routes=[[0],[1],[2],[3],[0,1],[2,1],[0,3],[2,3],[0,0],[1,1],[2,2],[3,3]];
const add=(s,id,g=1)=>assert.equal(C.act(s,{type:'herb',id,g}).ok,true);
const stir=s=>assert.equal(C.act(s,{type:'stir',n:200}).ok,true);
function make(s,id){for(const h of routes[id]){add(s,h);stir(s);}const r=C.brew(s);assert.equal(r.ok,true);assert.equal(r.id,id);assert.equal(r.grade,3);return r;}
test('every effect is reachable by legal herb and stir actions, with discoveries and recipes',()=>{const s=C.fresh();for(let i=0;i<12;i++){C.forage(s);make(s,i);C.nextDay(s);}assert.equal(s.found.length,12);assert.equal(s.bottles.length,12);for(let i=0;i<12;i++){const before=[...s.stock];const r=C.replay(s,i);assert.equal(r.id,i);assert.equal(r.grade,3);s.recipes[i].used.forEach((n,h)=>assert.equal(s.stock[h],before[h]-n));}assert.equal(s.totalMade,24);});
test('grinding, incremental stirring and dilution change geometry, queue and quality',()=>{const s=C.fresh();add(s,0,.5);assert.equal(s.batch.queue.at(-1).x,2);C.act(s,{type:'stir',n:1});assert.ok(s.batch.x>0&&s.batch.x<2);assert.notEqual(s.batch.y,0);stir(s);add(s,0,.5);stir(s);assert.equal(C.result(s).grade,3);add(s,1);const end={...s.batch.queue.at(-1)};C.act(s,{type:'water'});assert.ok(Math.abs(s.batch.x-3.6)<1e-9);assert.ok(Math.abs(s.batch.queue.at(-1).x-(end.x-.4))<1e-9);assert.equal(C.result(s).grade,1);const b=C.brew(s);assert.equal(b.grade,1);assert.equal(b.id,0);assert.equal(C.replay(s,0).grade,1);});
test('special herb arcs and water create efficient three-star diagonal recipes',()=>{for(const[id,effect]of [[4,4],[5,7]]){const s=C.fresh();add(s,id);stir(s);assert.equal(s.batch.failed,false);assert.equal(C.result(s),null);C.act(s,{type:'water'});C.act(s,{type:'water'});assert.equal(C.result(s).id,effect);assert.equal(C.result(s).grade,3);C.brew(s);assert.equal(s.recipes[effect].used.reduce((a,b)=>a+b,0),1);assert.equal(C.replay(s,effect).grade,3);}});
test('wilt mist spoils a real route and recycling permits recovery',()=>{const s=C.fresh();add(s,0,.5);stir(s);add(s,1,.5);stir(s);assert.equal(s.batch.failed,true);assert.equal(C.brew(s).ok,false);assert.equal(C.act(s,{type:'water'}).ok,false);C.discard(s);assert.equal(s.batch.failed,false);make(s,0);});
test('all 8 campaign days can complete through legal actions without injecting resources',()=>{const s=C.fresh();for(let day=1;day<=8;day++){C.forage(s);for(const o of C.orders(s)){for(const h of routes[o.id])if(s.stock[h]<2){const r=C.buy(s,h);assert.equal(r.ok,true);}make(s,o.id);assert.equal(C.fulfill(s,o.slot).ok,true);assert.equal(C.fulfill(s,o.slot).ok,false);}if(day<8)C.nextDay(s);}assert.equal(s.found.length,12);assert.equal(s.served,24);assert.equal(s.won,true);assert.ok(s.coins>30);assert.ok(C.validate(JSON.stringify(s)));});
test('zero money and empty stock always recover, including after forage was exhausted',()=>{const s=C.fresh();s.coins=0;s.stock.fill(0);s.foraged=true;assert.equal(C.buy(s,0).ok,false);assert.equal(C.forage(s).ok,false);C.nextDay(s);assert.equal(s.coins,5);assert.deepEqual(s.stock,[1,1,1,1,0,0]);C.forage(s);make(s,0);const out=C.sell(s,0);assert.equal(out.ok,true);assert.ok(s.coins>5);});
test('save reconstruction preserves queued paths and rejects corrupt financial / recipe / action data',()=>{const s=C.fresh();make(s,0);add(s,1,.75);C.act(s,{type:'stir',n:5});C.act(s,{type:'water'});const loaded=C.validate(JSON.stringify(s));assert.deepEqual(loaded,s);for(const raw of ['{bad','null','[]',JSON.stringify({...s,coins:-1}),JSON.stringify({...s,found:[0,0]}),JSON.stringify({...s,batch:{...s.batch,log:[{type:'herb',id:9,g:1}]}}),JSON.stringify({...s,recipes:{0:{...s.recipes[0],grade:2}}})])assert.equal(C.validate(raw),null);const tampered=C.clone(s);tampered.batch.x=900;assert.equal(C.validate(JSON.stringify(tampered)).batch.x,s.batch.x);});
test('eight complete message sets have consistent placeholder names and original content',()=>{const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'],keys=Object.keys(dict.en).sort();for(const lang of langs){assert.deepEqual(Object.keys(dict[lang]).sort(),keys);for(const key of keys){assert.ok(dict[lang][key].trim().length>0);assert.deepEqual([...dict[lang][key].matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort(),[...dict.en[key].matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort());}}});
module.exports={routes};

test('queued path warning agrees with the actual stir outcome',()=>{
  for(const first of C.HERBS) for(const second of C.HERBS){
    const s=C.fresh();
    add(s,first.id);add(s,second.id);
    const danger=s.batch.queue.some(C.unsafe);
    stir(s);
    assert.equal(s.batch.failed,danger);
  }
});
