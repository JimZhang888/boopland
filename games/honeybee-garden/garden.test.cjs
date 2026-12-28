const test=require('node:test');
const assert=require('node:assert/strict');
const G=require('./garden.js');
function day(s){
  const input=structuredClone(s),p=G.plan(s);
  assert.deepEqual(p,G.plan(s));
  assert.deepEqual(s,input);
  assert.equal(p.nectar,p.honey.reduce((a,b)=>a+b,0));
  assert.ok(p.stock.every(x=>x>=0));
  assert.equal(p.nectar+p.stock.reduce((a,b)=>a+b,0),G.supply(s).reduce((a,b)=>a+b,0));
  assert.equal((p.jars-p.bonus)*G.rate(s)+p.rest,s.wax+p.nectar);
  assert.ok(p.end<=G.dayLength);
  assert.ok(G.settle(s,p));
  assert.ok(!G.settle(s,p));
  assert.deepEqual(G.load(JSON.stringify(s)),s);
  return p;
}
test('A first flight gives 14 drops, 2 jars, one new bloom',()=>{
  const s=G.fresh();
  assert.equal(G.settle(s,G.plan(s)),false);
  assert.equal(G.setBed(s,1,4),false);
  s.bees[0].path=[0,1];
  const p=day(s);
  assert.equal(p.nectar,14);
  assert.equal(p.jars,2);
  assert.equal(p.rest,2);
  assert.deepEqual(p.unlocked,[4]);
  assert.equal(G.setBed(s,1,4),true);
});
test('Botany path to the award using only pollen',()=>{
  const s=G.fresh(); s.bees[0]={path:[0,1],pollen:true};
  for(let i=4;i<13;i++){
    const [a,b]=G.recipes[i];
    assert.ok(G.setBed(s,0,a));assert.ok(G.setBed(s,1,b));
    assert.deepEqual(day(s).unlocked,[i]);
  }
  assert.equal(G.count(s),13);
  assert.equal(s.win,9);
  assert.ok(s.total<G.target);
});
test('Honey path, buy an assistant and press without new flowers, keep a year record',()=>{
  const s=G.fresh();
  for(let k=0;k<20;k++){
    if(s.bees.length===1)G.buy(s,'bee');
    if(!s.press)G.buy(s,'press');
    assert.equal(s.bees.length===2&&G.buy(s,'bee'),false);
    const species=G.season(s);
    s.beds.fill(species);
    s.bees[0].path=[0,1,2,4];
    if(s.bees.length===2)s.bees[1].path=[3,5,6,7];
    day(s);
  }
  assert.ok(s.total>=G.target&&s.win>0&&s.win<=20);
  assert.equal(G.count(s),4);
  assert.equal(s.yearJars,0);assert.equal(s.yearBest,s.total);
  assert.equal(s.total,s.jars+11);
  console.log('honey route',s.win,s.total);
});
test('A fixed harvest earns honey but still needs three seasons, old awards survive',()=>{
  const s=G.fresh();
  s.bees[0].path=[0,1,2,3];
  for(let d=1;d<=40;d++){
    if(d===3){assert.ok(G.buy(s,'bee'));s.bees[1].path=[4,5,6,7]}
    if(d===4)assert.ok(G.buy(s,'press'));
    day(s);
    if(d===13)assert.equal(s.total,80);
  }
  assert.ok(s.total>=G.target);
  assert.ok(G.seals(s)<3);
  assert.equal(s.win,0);
  const old=G.load(JSON.stringify({...s,seals:undefined,win:13}));
  assert.equal(old.win,13);
  assert.equal(old.seals,0);
});
test('Upgrades, competition, season and weather',()=>{
  const s=G.fresh();s.jars=3;
  assert.equal(G.buy(s,'bee'),false);s.jars++;
  assert.ok(G.buy(s,'bee'));assert.equal(s.jars,0);
  s.jars=17;s.genes.fill(2,0,8);
  assert.ok(G.buy(s,'bee'));assert.ok(!G.buy(s,'bee'));
  assert.ok(G.buy(s,'press'));assert.ok(!G.buy(s,'press'));
  assert.equal(s.jars,0);
  for(const bee of s.bees)bee.path=[0];
  assert.equal(day(s).nectar,9);
  assert.equal(day(s).nectar,11);
  assert.equal(G.season({...s,day:6}),1);
  assert.equal(G.season({...s,day:21}),0);
});
test('Ordered visits count exactly once, reverse order gives no bonus',()=>{
  const s=G.fresh();s.day=2;
  s.bees[0].path=G.order(s);
  assert.equal(G.plan(s).bonus,1);
  s.bees[0].path.reverse();
  assert.equal(day(s).bonus,0);
});
test('All 1–4 stop paths can return on the slowest rainy day',()=>{
  const s=G.fresh();s.day=2;
  const route=s.bees[0].path;
  function check(){
    for(let k=0;k<8;k++)if(!route.includes(k)){
      route.push(k);
      const p=G.plan(s);assert.ok(p.end>0&&p.end<=12);
      assert.equal(p.events.at(-1).to,8);
      if(route.length<4)check();
      route.pop();
    }
  }
  check();
});
test('Invalid saves recover, translations and lobby record cover all languages',()=>{
  assert.deepEqual(G.load(null),G.fresh());
  assert.deepEqual(G.load('{bad'),G.fresh());
  assert.deepEqual(G.load(JSON.stringify({...G.fresh(),bees:[{pollen:false,path:[-1]}]})),G.fresh());
  const entry=require('./catalog-entry.json');
  global.BooplandI18n={register(key,data){
    assert.equal(key,'honeybee');
    assert.equal(Object.keys(data).length,14);
    for(const code of Object.keys(data)){
      const msg=data[code];
      assert.equal(msg.title,code==='zh-CN'?entry.title:entry.locales[code].title);
      assert.ok(Object.values(msg).every(v=>typeof v==='string'&&v.length));
      assert.equal(msg.names.split(',').length,13);
    }
  }};
  require('./words.js');
});
