const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const context = { window: { BooplandI18n: { register: (scope, messages) => { context.messages = messages; } } } };
vm.createContext(context);
for (const name of ['game.js','translations.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,name),'utf8'),context);
const { SortingGame } = context.window.ParcelGame;
const game = new SortingGame(() => 0);game.start();game.pause();game.tick(5);assert.equal(game.remaining,90);assert.equal(game.sort(0),false);game.resume();
for(let i=0;i<10;i++){if(!game.parcels.length)game.spawn();game.sort(0);}
assert.equal(game.score,170);assert.equal(game.multiplier,3);assert.equal(game.sort(0,999),false);
game.spawn();game.sort(1);assert.equal(game.lives,4);assert.equal(game.combo,0);
game.spawn(1.119);game.tick(.1);assert.equal(game.lives,3);
for(let i=0;i<3;i++){game.spawn();game.sort(2);}assert.equal(game.status,'ended');assert.equal(game.lives,0);
game.reset('rush');game.start();game.parcels=[];game.remaining=.01;game.tick(.02);assert.equal(game.status,'ended');assert.equal(game.remaining,0);
game.reset('easy');game.start();for(let i=0;i<901;i++){game.tick(.1);for(const p of [...game.parcels])game.sort(p.destination,p.id);}assert.equal(game.status,'ended');assert.equal(game.lives,5);assert.ok(game.delivered>30);
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const keys=Object.keys(context.messages.en).sort();
for(const language of languages){assert.deepEqual(Object.keys(context.messages[language]).sort(),keys);for(const key of keys)assert.ok(context.messages[language][key],language+':'+key);}
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) assert.ok(fs.existsSync(path.resolve(__dirname,match[1].split('?')[0])),match[1]);
for(const match of html.matchAll(/data-i18n(?:-label)?="parcelSorter\.([^\"]+)"/g))assert.ok(keys.includes(match[1]),match[1]);
assert.ok(!/type="module"|https?:\/\//.test(html));
vm.runInContext(fs.readFileSync(path.join(__dirname,'../../gamelist.js'),'utf8'),context);
const entries=context.window.GAME_LIST.filter(g=>g.path==='./games/parcel-sorter/index.html');assert.equal(entries.length,1);
for(const lang of languages.slice(1))assert.ok(entries[0].locales[lang]?.title);
console.log('PASS: game rules, full shift, fourteen complete dictionaries, local assets, classic scripts and lobby registration.');


const {LEVELS,TAGS,target,daily,dayKey,deck}=context.window.ParcelGame;
const challenge=(mode,options)=>{
  const g=new SortingGame();
  g.reset(mode,options);g.start();
  return g;
};
const filled = g => ({
  status:g.status,score:g.score,lives:g.lives,remaining:g.remaining,parcels:JSON.stringify(g.parcels),bank:g.pot
});
for(const tag of Object.keys(TAGS))for(let label=0;label<3;label++){
  for(const stamped of (tag==='relay'?[true,false]:[false])){
    const answer=(label+(tag==='plus'||stamped?1:tag==='minus'?2:0))%3;
    assert.equal(target(label,tag,stamped),answer);
    for(let choice=0;choice<3;choice++){
      const g=challenge('practice',{drill:[{tag,label,stamped}]});
      const before=filled(g);g.tick(999);assert.deepEqual(filled(g),before);
      g.sort(choice);
      if(choice!==answer){
        assert.equal(g.errors,1);assert.equal(g.lives,5);assert.equal(g.score,0);
        assert.equal(g.current.destination,answer);
        g.sort(answer);
      }
      if(tag==='relay'&&!stamped){
        assert.ok(g.current.stamped);assert.equal(g.score,0);assert.equal(g.current.destination,(label+1)%3);
        g.sort((label+1)%3);
      }
      assert.equal(g.delivered,1);assert.equal(g.status,'ended');
    }
  }
}
const solve = (mode,options,bank=false)=>{
  const g=challenge(mode,options);
  for(const batch of g.plan){
    assert.equal(new Set(batch.order).size,3);
    const byTarget=new Map(g.parcels.map(p=>[target(p.label,p.tag,true),p]));
    assert.equal(byTarget.size,3);
    // Prepare relay stamps before the ordered deliveries. Each gesture
    // costs 300 ms. For late goals wait until the middle parcel turns gold.
    for(const p of g.parcels)if(p.tag==='relay'){
      assert.ok(g.sort(p.label,p.id));for(let i=0;i<3;i++)g.tick(.1);
    }
    if(g.config.task==='late')for(let i=0;i<100 && g.parcels[1].x<.724;i++)g.tick(.1);
    for(const d of batch.order){
      for(let i=0;i<3;i++)g.tick(.1);
      assert.ok(g.sort(d,byTarget.get(d).id));
    }
    const chain = g.takeEvents().find(e => e.type === 'chain');
    assert.equal(chain?.points, (bank ? 1 : g.chains) * 30);
    if(bank)g.cash();
    assert.equal(g.errors,0);
  }
  assert.equal(g.status,'ended');assert.equal(g.reason,'clear');
  if(!bank)assert.equal(g.medals,7);
  return g;
};
const campaigns=LEVELS.map((_,level)=>{
  const a=solve('route',{level}),b=solve('route',{level},true);
  assert.ok(a.score>b.score);
  return {level:level+1,delivered:a.delivered,chains:a.chains,goal:a.config.task,achieved:a[a.config.task],bankEveryWave:b.score,bankAtEnd:a.score};
});
for(let d=0;d<366;d++){
  const day=dayKey(new Date(2026,0,1+d));
  assert.deepEqual(deck(daily(day)),deck(daily(day)));
  solve('daily',{day});
}
for(const bank of [true,false]){
  const g=challenge('route',{level:0});
  for(const d of g.order)g.sort(d);
  assert.equal(g.pot,30);
  g.pause();const snapshot=filled(g);
  assert.equal(g.cash(),false);assert.equal(g.sort(0),false);g.tick(5000);g.select(1);
  assert.deepEqual(filled(g),snapshot);g.resume();
  if(bank)g.cash();
  const out=g.order[1];
  g.sort(out,g.parcels.find(p=>p.destination===out).id);
  assert.equal(g.lives,5);assert.ok(g.broken);assert.equal(g.pot,0);
  assert.equal(g.score,bank?70:40);
}
for(const m of ['easy','rush']){
  const g=challenge(m);
  g.tick(Infinity);g.tick(-1);g.tick(NaN);
  assert.equal(g.remaining,g.config.duration);
  g.tick(99);assert.equal(g.remaining,g.config.duration-.1);
  for(let i=0;i<1000&&g.status==='running';i++){
    g.tick(.1);
    for(const p of [...g.parcels])g.sort(p.destination,p.id);
  }
  assert.ok(g.delivered>30);assert.equal(g.status,'ended');assert.equal(g.errors,0);
  console.log(m,g.delivered,g.score);
}
for(const [x,points] of [[.719,10],[.72,15],[1.12,15]]){
  const g=challenge('easy');g.current.x=x;g.sort(g.current.destination);
  assert.equal(g.score,points);
}
const timeout=challenge('route',{level:0});
for(let i=0;i<400;i++)timeout.tick(.1);
assert.equal(timeout.lives,0);assert.equal(timeout.reason,'lives');
assert.equal(timeout.log.filter(e=>e.type==='missed').length,5);
const short=challenge('route',{level:0});
for(let i=0;i<9;i++)short.sort((short.current.destination+(i<2?1:0))%3);
assert.equal(short.reason,'quota');assert.equal(short.medals,0);
for(const css of ['style.css','layout.css']){
  for(const m of fs.readFileSync(path.join(__dirname,css),'utf8').matchAll(/url\(['"]?([^'")]+)['"]?\)/g)){
    assert.ok(fs.existsSync(path.resolve(__dirname,m[1])));
  }
}
assert.equal(Number(/data-scripts="(\d+)"/.exec(html)[1]),[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].filter(m=>!m[1].includes('analytics')&&!m[1].includes('game-loader')).length);
const entry=JSON.parse(fs.readFileSync(path.join(__dirname,'upgrade-entry.json'),'utf8'));
assert.ok(entry.description);
for(const l of languages.slice(1))assert.ok(entry.locales[l].description);
console.table(campaigns);
console.log('PASS: 54 label/tag/stamp/bin cases, 6 careers, 366 local dates, order vs cash, pause, expiry, quota failure, static assets, loader count and lobby descriptions.');
