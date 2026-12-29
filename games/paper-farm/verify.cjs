const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const E = require('./engine.js');
test('plant, one watering, no early harvest and exactly one payout', () => {
  const s = E.create();
  assert.equal(E.act(s,'plant',0,'wheat'),'planted');
  assert.equal(E.act(s,'plant',0,'wheat'),'invalid');
  assert.equal(E.act(s,'harvest',0),'invalid');
  assert.equal(E.act(s,'water',0),'watered');
  assert.equal(s.plots[0].left,9.6);
  assert.equal(E.act(s,'water',0),'invalid');
  E.tick(s,10); assert.equal(E.act(s,'harvest',0),'harvested');
  assert.equal(s.inventory.wheat,5); assert.equal(E.act(s,'harvest',0),'invalid');
});
test('free wheat prevents a zero-money dead end', () => {
  const s = E.create(); s.coins = 0; s.inventory.wheat = 0;
  assert.equal(E.act(s,'plant',0,'wheat'),'planted'); E.tick(s,16); E.act(s,'harvest',0);
  for(let i=0;i<3;i++) assert.equal(E.act(s,'sell','wheat'),'sold');
  assert.equal(s.coins,12); assert.equal(E.act(s,'sell','wheat'),'invalid');
});
test('land costs increase and failed actions do not mutate state', () => {
  const s=E.create(); assert.equal(E.landCost(s),25);
  E.act(s,'land',3); assert.equal(E.landCost(s),40); assert.equal(s.coins,75);
  E.act(s,'land',4); assert.equal(s.coins,35);
  const before=JSON.stringify(s); assert.equal(E.act(s,'land',5),'money'); assert.equal(JSON.stringify(s),before);
  assert.equal(E.act(s,'plant',5,'wheat'),'invalid'); assert.equal(E.act(s,'plant',0,'berry'),'locked');
});
test('animal production requires feed, finishes once, and waits indefinitely', () => {
  const s=E.create(); E.act(s,'buy','chicken'); E.act(s,'produce','chicken');
  assert.equal(s.inventory.wheat,1); assert.equal(E.act(s,'produce','chicken'),'invalid');
  assert.equal(E.act(s,'collect','chicken'),'invalid'); E.tick(s,100000);
  assert.equal(E.act(s,'collect','chicken'),'collected'); assert.equal(s.inventory.egg,2);
  assert.equal(E.act(s,'collect','chicken'),'invalid'); assert.equal(s.animals.chicken.owned,true);
});
test('all eight orders are achievable from the real starting economy', () => {
  const s=E.create(); let actions=0;
  function harvest(id) {
    if (s.coins < E.CROPS[id].cost) earn(E.CROPS[id].cost);
    assert.equal(E.act(s,'plant',0,id),'planted'); E.act(s,'water',0); E.tick(s,60); E.act(s,'harvest',0); actions++;
  }
  function earn(amount) {
    while(s.coins<amount) { harvest('wheat'); for(let i=0;i<3;i++) E.act(s,'sell','wheat'); }
  }
  function get(id,n) {
    while(s.inventory[id]<n) {
      if(E.CROPS[id]) { harvest(id); continue; }
      const [unit,d]=Object.entries({...E.ANIMALS,...E.MACHINES}).find(([,d])=>d.output===id);
      assert.ok(E.level(s)>=d.level,`${id} is unlocked before its first order`);
      const u=s.animals[unit] || s.machines[unit];
      if(!u.owned) { earn(d.cost); assert.equal(E.act(s,'buy',unit),'bought'); }
      for(const [ingredient,q] of Object.entries(d.input)) get(ingredient,q);
      assert.equal(E.act(s,'produce',unit),'started'); E.tick(s,60); assert.equal(E.act(s,'collect',unit),'collected'); actions++;
    }
  }
  for(let i=0;i<10;i++) {
    for(const [id,n] of Object.entries(E.order(s).needs)) get(id,n);
    assert.equal(E.act(s,'deliver'),i===7?'prosperous':'delivered');
    assert.ok(s.coins>=0); assert.ok(E.restore(s));
  }
  assert.equal(s.delivered,10); assert.equal(E.level(s),5); assert.ok(actions<200);
});
test('invalid production, delivery and purchase preserve resources', () => {
  const s=E.create(), before=JSON.stringify(s);
  assert.equal(E.act(s,'deliver'),'ingredients'); assert.equal(E.act(s,'buy','cow'),'locked');
  assert.equal(E.act(s,'produce','mill'),'invalid'); assert.equal(JSON.stringify(s),before);
  s.delivered=6; s.coins=1000;
  for(const id of Object.keys(E.MACHINES)) { E.act(s,'buy',id); assert.equal(E.act(s,'buy',id),'invalid'); }
  assert.equal(E.act(s,'produce','oven'),'ingredients');
});
test('save roundtrip, invalid saves, no offline catch-up, no aliasing', () => {
  const s=E.create(); E.act(s,'plant',0,'wheat'); E.tick(s,5);
  const restored=E.restore(JSON.stringify(s)); assert.deepEqual(restored,s); restored.coins=0; assert.equal(s.coins,100);
  assert.equal(E.restore('{'),null); assert.equal(E.restore(null),null);
  for(const mutate of [s=>s.coins=-1,s=>s.plots[0].crop='bogus',s=>s.plots[0].left=Infinity,s=>s.animals.cow.owned=true,s=>s.plots[0].open=false,s=>s.inventory.egg=-1,s=>s.version=9]) {
    const bad=JSON.parse(JSON.stringify(s)); mutate(bad); assert.equal(E.restore(bad),null);
  }
  const old=JSON.stringify(s); E.tick(s,NaN); E.tick(s,-1); assert.equal(JSON.stringify(s),old);
});
test('fourteen complete translations, matching placeholders and all referenced UI keys', () => {
  let dictionary; vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'),{ BooplandI18n:{register(scope,data){assert.equal(scope,'farm');dictionary=data;}} });
  assert.equal(Object.keys(dictionary).length,14);
  for(const [locale,d] of Object.entries(dictionary)) {
    assert.deepEqual(Object.keys(d),Object.keys(dictionary.en));
    for(const [key,value] of Object.entries(d)) {
      assert.ok(value.trim(),`${locale}.${key}`);
      assert.deepEqual((value.match(/\{\w+\}/g)||[]).sort(),(dictionary.en[key].match(/\{\w+\}/g)||[]).sort(),`${locale}.${key}`);
    }
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const m of html.matchAll(/data-i18n(?:-label|-content)?="([^"]+)"/g)) if(!m[1].includes('.')) assert.ok(dictionary.en[m[1]],m[1]);
});
test('lobby registration, local assets, no build or remote dependencies', () => {
  const root=path.resolve(__dirname,'../..'), context={window:{}};
  vm.runInNewContext(fs.readFileSync(path.join(root,'gamelist.js'),'utf8'),context);
  const records=context.window.GAME_LIST.filter(g=>g.path==='./games/paper-farm/index.html'); assert.equal(records.length,1); assert.equal(Object.keys(records[0].locales).length,13);
  assert.ok(fs.existsSync(path.join(root,records[0].cover)));
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) { assert.ok(m[1].startsWith('.')); assert.ok(fs.existsSync(path.resolve(__dirname,m[1].split(/[?#]/)[0])),m[1]); }
  assert.ok(!html.includes('type="module"'));
});


test('v1 migration keeps a growing crop, working hen, waiting flour and settled capital',()=>{
  const s=E.create();
  s.delivered=2; s.coins=200; s.inventory.wheat=7;
  E.act(s,'plant',0,'carrot'); E.act(s,'water',0);
  for(const k of ['chicken','mill']) { E.act(s,'buy',k); E.act(s,'produce',k); }
  E.tick(s,12);
  const old=JSON.parse(JSON.stringify(s)); old.version=1;
  for (const k of ['trial','day','today','history','hearts','tier','ribbons','labor','finished']) delete old[k];
  for(const p of old.plots){delete p.count;delete p.rich;delete p.last;}
  for(const u of Object.values(old.animals))delete u.count;
  for(const u of Object.values(old.machines)){delete u.queue;delete u.ready;}
  const next=E.restore(old);
  assert.equal(next.day,1);assert.equal(next.coins,old.coins);assert.equal(next.plots[0].left,s.plots[0].left);
  assert.equal(next.plots[0].count,3);
  E.act(next,'collect','mill'); E.tick(next,9); E.act(next,'harvest',0); E.act(next,'collect','chicken');
  assert.deepEqual([next.inventory.flour,next.inventory.egg,next.inventory.carrot],[1,2,3]);
  assert.deepEqual(E.restore(next),next);
});
test('rotation, repeat planting, fallow soil, seasonal yield and weather are fixed at placement',()=>{
  const s=E.create();s.delivered=4;
  E.act(s,'plant',0,'wheat'); E.tick(s,16); E.act(s,'harvest',0);
  assert.equal(E.planting(s,s.plots[0],'wheat').count,2);
  assert.equal(E.planting(s,s.plots[0],'carrot').count,5);
  E.act(s,'sleep'); E.act(s,'plant',0,'wheat');
  assert.equal(s.plots[0].count,4);assert.equal(s.plots[0].watered,true);
  assert.equal(E.act(s,'water',0),'invalid'); E.act(s,'sleep');
  assert.equal(E.batch(s,'mill').left,6);assert.equal(E.batch(s,'chicken').left,15);
  E.act(s,'sleep'); E.act(s,'plant',1,'berry'); E.act(s,'sleep');
  assert.equal(s.plots[1].count,4); assert.equal(E.planting(s,s.plots[2],'berry').count,5);
  assert.equal(E.batch(s,'cow').left,42);
  while (s.day<13) E.act(s,'sleep');
  assert.equal(E.batch(s,'cow').count,3);
  assert.equal(E.planting(s,s.plots[2],'berry').left,40);
  assert.equal(s.plots[0].count,4);
});
test('queue reserves materials, refunds only waiting work, carries excess seconds and pays once',()=>{
  const s=E.create(true);s.delivered=2;s.inventory.wheat=8;
  E.act(s,'buy','mill');E.act(s,'produce','mill');
  E.act(s,'queue','mill');E.act(s,'queue','mill');
  assert.equal(s.inventory.wheat,2);assert.equal(E.act(s,'queue','mill'),'invalid');
  assert.equal(E.act(s,'cancelBatch','mill'),'refunded');assert.equal(s.inventory.wheat,4);assert.equal(s.labor,3);
  E.act(s,'queue','mill'); E.tick(s,15);
  assert.equal(s.machines.mill.left,9);assert.equal(E.ready(s.machines.mill),1);
  assert.deepEqual(E.restore(s),s);
  E.act(s,'collect','mill');assert.equal(s.inventory.flour,1);
  assert.equal(E.act(s,'collect','mill'),'invalid'); E.tick(s,21);
  assert.equal(E.ready(s.machines.mill),2); E.act(s,'collect','mill');
  assert.equal(s.inventory.flour,3);assert.equal(s.made,3);assert.equal(E.act(s,'collect','mill'),'invalid');
});
test('daily request exclusivity, lasting favors, gated fair, rolling history and net reconciliation',()=>{
  const s=E.create();s.inventory.wheat=32;s.inventory.egg=9;s.inventory.flour=10;s.inventory.carrot=5;
  assert.equal(E.act(s,'fair'),'invalid');
  assert.equal(E.act(s,'guest',0),'delivered');assert.equal(E.act(s,'guest',1),'invalid');
  E.act(s,'sleep'); E.act(s,'sleep');assert.equal(E.act(s,'guest',0),'friend');
  assert.equal(E.price(s,'wheat'),6);E.act(s,'sleep');E.act(s,'sell','wheat');
  assert.equal(E.act(s,'fair'),'festivalDone');assert.equal(E.act(s,'fair'),'invalid');
  assert.equal(s.coins,100+[...s.history,s.today].reduce((v,b)=>v+E.net(b),0));
  for(let i=0;i<160;i++) {E.act(s,'sleep');assert.ok(E.restore(s));}
  assert.equal(s.history.length,16);
});
test('trial labor cannot be bypassed by waiting; expired trial cannot mutate',()=>{
  const s=E.create(true);
  for(let i=0;i<E.LABOR;i++){E.act(s,'plant',0,'wheat');E.tick(s,60);E.act(s,'harvest',0);}
  const copy=JSON.stringify(s);assert.equal(E.act(s,'plant',0,'wheat'),'tired');assert.equal(JSON.stringify(s),copy);
  for(let i=1;i<8;i++)E.act(s,'sleep');
  assert.equal(s.labor,E.LABOR);assert.equal(E.act(s,'sleep'),'lost');
  assert.equal(E.act(s,'sell','wheat'),'invalid');assert.deepEqual(E.restore(s),s);
});
test('defensive v2 restore and asset script count',()=>{
  for(const f of [s=>s.plots[0].last='toString',s=>s.hearts[1]=-1,s=>s.ribbons[3]=1,
    s=>s.today.seeds=Infinity,s=>s.history=[{}],s=>s.machines.oven.ready=1,
    s=>s.machines.mill.queue.push({day:1,left:12}),s=>s.labor=6,s=>s.trial=1,s=>s.day=0,
    s=>s.plots[0].count=9,s=>s.animals.chicken.count=2,s=>s.finished=true]){
    const s=E.create();f(s);assert.equal(E.restore(s),null);
  }
  const s=E.create();
  for(const id of ['constructor','toString','__proto__']) {
    assert.equal(E.act(s,'sell',id),'invalid');assert.equal(E.act(s,'plant',0,id),'invalid');assert.equal(E.act(s,'buy',id),'invalid');
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  assert.equal(+html.match(/data-scripts="(\d+)"/)[1],[...html.matchAll(/<script [^>]*src="([^"]+)"/g)].filter(m=>!m[1].includes('analytics.js')&&!m[1].includes('game-loader.js')).length);
});

test('eight-day challenge has a legal solution from the starting farm with no waiting exploit',()=>{
  let s=E.create(true);
  const doWork=(action,id,crop)=>{
    const r=E.act(s,action,id,crop);
    assert.ok(!['invalid','ingredients','money','locked','tired'].includes(r),[s.day,action,id,r].join(' '));
    return r;
  };
  const sow=(...ids)=>ids.forEach((k,i)=>doWork('plant',i,k));
  const collect=id=>doWork('collect',id);
  const start=id=>doWork('produce',id);
  const dawn=()=>{
    doWork('sleep');
    s=E.restore(JSON.stringify(s));
    assert.ok(s);
    s.plots.forEach((p,i)=>{if(p.crop)doWork('harvest',i)});
  };
  sow('wheat','wheat','wheat');doWork('buy','chicken');start('chicken');
  dawn();collect('chicken');doWork('deliver');doWork('deliver');
  doWork('buy','mill');start('mill');start('chicken');sow('carrot','carrot','wheat');
  dawn();collect('chicken');collect('mill');doWork('deliver');doWork('guest',0);start('mill');sow('carrot','wheat','wheat');
  dawn();collect('mill');doWork('fair');start('mill');doWork('queue','mill');sow('wheat','carrot','wheat');
  dawn();collect('mill');doWork('deliver');doWork('buy','cow');sow('berry','berry','berry');
  dawn();doWork('guest',0);sow('wheat','wheat','wheat');start('chicken');start('cow');
  dawn();collect('chicken');collect('cow');doWork('guest',0);sow('berry','berry','berry');start('cow');
  dawn();collect('cow');doWork('fair');
  for(const id in E.PRICES)if(s.inventory[id])doWork('sellAll',id);
  assert.equal(s.coins,1008);assert.equal(doWork('sleep'),'won');assert.ok(E.win(E.restore(s)));
  assert.equal(E.act(s,'sleep'),'invalid');
});
test('one corrupt home entry can be isolated without weakening strict restore or changing trials',()=>{
  const s=E.create();
  E.act(s,'sell','wheat');
  for(let i=0;i<3;i++) E.act(s,'sleep');
  const old=JSON.stringify(s);
  for(const [key,i] of [['history',1],['ribbons',3],['plots',6]]) {
    const broken=JSON.parse(old);
    broken[key][i]=null;
    assert.equal(E.restore(broken),null);
    assert.deepEqual(E.recoverHome(JSON.stringify(broken)),s);
  }
  assert.deepEqual(E.recoverHome(JSON.stringify({...s,history:[...s.history,null]})),s);
  for(const damage of [
    t=>{t.history[1]=null;t.trial=true;},
    t=>{t.history[1]=null;t.ribbons[0]=null;},
    t=>{t.coins=-1;},t=>{t.inventory.wheat=-1;},t=>{t.version=3;}
  ]) {
    const broken=JSON.parse(old);
    damage(broken);
    assert.equal(E.recoverHome(JSON.stringify(broken)),null);
  }
});
