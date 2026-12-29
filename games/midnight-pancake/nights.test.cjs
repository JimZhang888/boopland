const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('./nights.js');
const E = require('./engine.js');

function wait(g,ms) {
  for(let t=0;t<ms && g.active;t+=50) g.step();
}
function cook(g,masks,{late=false,reverse=false}={}) {
  if(reverse) masks.reverse();
  for(let p=0;p<masks.length;p++){
    g.input('select',p);assert.equal(g.input('action').event,'pour');
  }
  wait(g,late ? 5000 : 2600);
  for(let p=0;p<masks.length;p++){
    g.input('select',p);assert.ok(g.input('action').ok);
    E.INGREDIENTS.forEach((_,i)=>{if(masks[p]&(1<<i)) assert.ok(g.input('ingredient',i).ok)});
  }
  wait(g,1850);
  for(let p=0;p<masks.length;p++){
    g.input('select',p);assert.equal(g.input('action').event,'wrap');
  }
}
function play(profile,plan,loss) {
  const g=new N.Shift(profile,plan);
  if(loss) {
    g.input('action');g.input('discard');
  }
  while(g.active) {
    const order=g.orders.filter(Boolean).sort((a,b)=>a.patience-b.patience)[0];
    if(!order){wait(g,100);continue}
    const slot=g.orders.indexOf(order);
    cook(g,[order.mask,order.second].filter(Boolean),{reverse:true});
    assert.equal(g.input('serve',slot).ok,true);
    const before=JSON.stringify(g);
    assert.equal(g.input('serve',slot).ok,false);
    assert.equal(JSON.stringify(g),before);
  }
  assert.equal(g.passed,true);
  assert.equal(g.served,g.config.tickets.length);
  assert.equal(g.stock+g.config.portions+g.waste,plan.quantity+g.refills);
  assert.equal(g.next.bank,profile.bank+g.coins-N.cost(plan)-N.toolCost(plan)-11*g.refills+5*g.refunds);
  return g;
}
test('all nights solved across three economic routes with deterministic ledger replay',()=>{
  for(const route of ['artisan','shop','neighbors']){
    let p=N.fresh();
    const turns=[],details=[];
    for(let i=0;i<5;i++){
      const plan=N.suggest(p);
      if(route==='neighbors'){
        plan.tool=['','tea','heat','ladle',''][i];
        if (i!==1) plan.quantity+=3;
      }
      if(route==='shop') plan.rich=true;
      const g=play(p,plan,i===0 && route!=='artisan');
      turns.push(g.snapshot());p=g.next;
      const restored=N.restore(JSON.parse(JSON.stringify({v:1,turns})));
      assert.deepEqual(restored.profile,p);
      assert.equal(restored.current,null);
      details.push([g.served,g.coins,g.profit,p.bank]);
    }
    console.log(route,JSON.stringify(details));
    assert.equal(N.ending(p),route);
  }
});
test('no inventory: emergency supplies, burnt food, limited refunds and failed shift rollback',()=>{
  const p=N.fresh(),g=new N.Shift(p,{quantity:0,rich:false,tool:'ladle'});
  assert.equal(g.input('action').refill,true);
  wait(g,8000);
  assert.equal(g.waste,1); assert.equal(g.refunds,1);
  g.input('action');assert.equal(g.waste,1);
  for(let i=0;i<3;i++){g.input('action');g.input('discard')}
  assert.equal(g.refunds,2);assert.equal(g.refills,4);assert.equal(g.profit,-34);
  wait(g,60000);
  assert.equal(g.missed,4);assert.equal(g.passed,false);assert.equal(g.next,p);
  assert.equal(N.restore({v:1,turns:[g.snapshot()]}).current.profit,-34);
  assert.equal(new N.Shift(p,N.suggest(p)).stock,4);
});
test('the quota alone does not cover losses; unserved food at closing also counts',()=>{
  const p=N.fresh(),g=new N.Shift(p,N.suggest(p));
  for(let i=0;i<6;i++){g.input('action');g.input('discard')}
  for(let i=0;i<3;i++){
    const slot=g.orders.findIndex(Boolean);
    cook(g,[g.orders[slot].mask]);assert.equal(g.input('serve',slot).ok,true);
  }
  g.input('action');wait(g,60000);
  assert.equal(g.served,3);assert.equal(g.passed,false);assert.equal(g.waste,7);assert.equal(g.next.bank,48);
});
test('two recipes, atomic and single payment, either pan order; partial pair stays available',()=>{
  const p={...N.fresh(),night:3,bank:100};
  const g=new N.Shift(p,N.suggest(p));
  cook(g,[5]);
  assert.equal(g.input('serve',0).event,'needPair');assert.equal(g.coins,0);
  g.input('select',1);g.input('action');wait(g,2450);g.input('action');
  g.input('ingredient',0);g.input('ingredient',1);wait(g,1650);g.input('action');
  const paid=g.input('serve',0);
  assert.equal(paid.earned,39);
  assert.equal(g.seals,1);assert.equal(g.perfects,2);
  assert.equal(g.input('serve',0).ok,false);assert.equal(g.coins,39);
  assert.ok(g.pans.every(p=>p.stage==='empty'));
});
test('rush deadline, tea, thermostat and golden tips change the same decision',()=>{
  const p={...N.fresh(),night:1,bank:120};
  function shift(tool='',night=1){return new N.Shift({...p,night},{quantity:6,rich:true,tool})}
  const a=shift(),b=shift('tea');
  wait(a,15000);wait(b,15000);
  assert.equal(a.missed,1);assert.equal(b.orders[0].patience,8000);
  const c=shift('',2),d=shift('heat',2);
  for(const g of [c,d]) {cook(g,[7],{late:true});g.input('serve',0)}
  assert.equal(c.seals,0);assert.equal(d.seals,1);assert.equal(d.coins-c.coins,16);
});
test('pause, wrong handoff and mid-night resume replay the exact pan state',()=>{
  const p=N.fresh(),g=new N.Shift(p,N.suggest(p));
  cook(g,[5]);assert.equal(g.input('serve',0).event,'wrongOrder');
  g.input('select',1);g.input('action');wait(g,1200);g.pause(true);
  const old=JSON.stringify(g);
  g.step();g.input('discard');
  assert.equal(JSON.stringify(g),old);
  const restored=N.restore({v:1,turns:[g.snapshot()]}).current;
  assert.equal(JSON.stringify(restored),old);
  restored.pause(false);restored.input('select',0);assert.ok(restored.input('serve',1).ok);
});
test('reject impossible purchases, malformed and out of sequence saves',()=>{
  const p=N.fresh(),plan=N.suggest(p),turn={plan,log:[],elapsed:0};
  for(const tweak of [{quantity:-1},{quantity:8},{quantity:2.5},{tool:'tea'},{tool:'constructor'},{rich:1}])
    assert.throws(()=>new N.Shift(p,{...plan,...tweak}));
  for(const turns of [[turn,turn],[null],[{...turn,elapsed:Infinity}],[{...turn,elapsed:10}],
    [{...turn,log:[[0,'serve',0]]}],[{...turn,log:[[0,'constructor',null]]}],[{...turn,log:[[100,'action',null]]}]])
    assert.throws(()=>N.restore({v:1,turns}));
});

test('a premium duo must be perfect on both pans regardless of which pan is selected',()=>{
  const p={...N.fresh(),night:3,bank:150};
  for(const pan of [0,1]){
    const g=new N.Shift(p,{quantity:10,rich:true,tool:''});
    cook(g,[3],{late:true});
    g.input('select',1);g.input('action');wait(g,2650);g.input('action');
    g.input('ingredient',0);g.input('ingredient',2);wait(g,1800);g.input('action');
    g.input('select',pan);assert.ok(g.input('serve',0).ok);assert.equal(g.bonus,8);
  }
});
test('loader, assets, descriptions and per-visit locale metadata',()=>{
  const fs=require('node:fs'),path=require('node:path');
  const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
  const html=read('index.html');
  const expected=Number(html.match(/data-scripts="(\d+)"/)[1]);
  assert.equal([...html.matchAll(/<script src=/g)].length-1,expected);
  assert.ok(html.includes('data-load-images='));
  for(const file of ['skillet','wrap','egg','crisp','lettuce','sausage','onion','cover-art-v2'])
    assert.ok(fs.statSync(path.join(__dirname,file+'.webp')).size>0);
  const entry=JSON.parse(read('upgrade-entry.json'));
  assert.deepEqual(Object.keys(entry.locales).sort(),['de','en','es','fr','id','it','ja','ko','pt-BR','ru','tr','vi','zh-TW']);
  for(const lang of [entry,...Object.values(entry.locales)]) assert.ok(lang.description.length>10);
});
