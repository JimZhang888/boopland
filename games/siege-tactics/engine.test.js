'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('./engine.js'),Store=require('./storage.js'),strings=require('./strings.js');
const clone=o=>JSON.parse(JSON.stringify(o));
const act=(s,a)=>{const result=E.apply(s,a);assert.equal(result.ok,true,JSON.stringify(a));return result.state;};
function place(s,positions){for(const [id,x,y] of positions){const u=E.unit(s,id);assert.ok(u,id);u.x=x;u.y=y;}return s;}
// Independent Bellman-Ford oracle, without engine movement / neighbors / cost helpers.
function oracle(s,u){
  const l=E.LEVELS[s.levelId],dist=Array(63).fill(Infinity),costs={i:{'.':1,'=':1,f:1,h:2},t:{'.':1,'=':1,f:3,h:3},a:{'.':1,'=':1,f:2,h:2}},budget={i:3,t:4,a:2}[u.type];
  dist[u.y*9+u.x]=0;
  for(let pass=0;pass<63;pass++){let changed=false;for(let n=0;n<63;n++){
    const x=n%9,y=Math.floor(n/9);if(!Number.isFinite(dist[n]))continue;
    for(let m=0;m<63;m++){const xx=m%9,yy=Math.floor(m/9);if(Math.abs(x-xx)+Math.abs(y-yy)!==1||s.units.some(v=>v.x===xx&&v.y===yy))continue;
      const cost=costs[u.type][l.rows[yy][xx]]??Infinity;if(dist[m]>dist[n]+cost){dist[m]=dist[n]+cost;changed=true;}}
  }if(!changed)break;}
  return dist.map((cost,n)=>({x:n%9,y:Math.floor(n/9),cost})).filter(p=>p.cost>0&&p.cost<=budget).sort((a,b)=>(a.y*9+a.x)-(b.y*9+b.x));
}
function invariant(s){
  assert.ok(E.restore(s),'state must be loadable: '+JSON.stringify(s));const locations=new Set();
  for(const u of s.units){const key=u.x+','+u.y;assert.equal(locations.has(key),false);locations.add(key);assert.ok(u.hp>0&&u.hp<=10);assert.ok(u.ammo>=0&&u.ammo<=E.TYPES[u.type].ammo);assert.ok(Number.isFinite(E.cost(s,u,u.x,u.y)));}
}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}

test('12 original maps have legal unique deployments, reachable headquarters and objective tiles',()=>{
  assert.equal(E.LEVELS.length,12);assert.equal(new Set(E.LEVELS.map(l=>l.rows.join(''))).size,12);
  for(const l of E.LEVELS){const s=E.create(l.id);invariant(s);assert.equal(l.rows.length,7);assert.ok(l.rows.every(row=>row.length===9));assert.equal(s.sites.length,l.id>=6?5:4);
    const seen=new Set(['0,3']),q=[[0,3]];while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,key=xx+','+yy;if(xx>=0&&xx<9&&yy>=0&&yy<7&&!seen.has(key)&&!'~#'.includes(l.rows[yy][xx])){seen.add(key);q.push([xx,yy]);}}}
    for(const p of s.sites)assert.ok(seen.has(p.x+','+p.y));
  }
});
test('movement equals independent Bellman-Ford costs on every map and unit type',()=>{
  for(let id=0;id<12;id++){const s=E.create(id);for(const u of s.units){const actual=E.reachable(s,u.id,true).map(({x,y,cost})=>({x,y,cost})).sort((a,b)=>(a.y*9+a.x)-(b.y*9+b.x));assert.deepEqual(actual,oracle(s,u),`map ${id}, ${u.id}`);}}
});
test('movement paths pay terrain costs, never cross occupied or impassable tiles',()=>{
  for(let id=0;id<12;id++){const s=E.create(id);for(const u of s.units.filter(v=>v.side==='p'))for(const end of E.reachable(s,u.id)){let p=u,total=0;for(const step of end.path){assert.equal(Math.abs(p.x-step.x)+Math.abs(p.y-step.y),1);assert.equal(E.at(s,step.x,step.y),undefined);total+=E.cost(s,u,step.x,step.y);p=step;}assert.equal(total,end.cost);assert.ok(total<=E.TYPES[u.type].move);}}
});
test('illegal moves, occupied cells, out-of-turn and unknown commands are rejected without mutation',()=>{
  const s=E.create(0),before=JSON.stringify(s);for(const a of [{type:'move',id:'p0',x:8,y:6},{type:'move',id:'p0',x:1,y:4},{type:'move',id:'p0',x:-1,y:3},{type:'move',id:'a0',x:7,y:3},{type:'teleport',id:'p0'},{type:'undo'},null]){const r=E.apply(s,a);assert.equal(r.ok,false);assert.equal(r.state,s);}assert.equal(JSON.stringify(s),before);
});
test('command object key order is irrelevant and source state remains pure',()=>{const s=E.create(0),snapshot=clone(s);const r=E.apply(s,{y:3,x:1,id:'p0',type:'move'});assert.ok(r.ok);assert.deepEqual(s,snapshot);});
test('one move and one attack; attack before movement ends both allowances',()=>{
  let s=place(E.create(0),[['p0',1,3],['p1',0,6],['a0',3,3],['a1',8,6]]);s=act(s,{type:'move',id:'p0',x:2,y:3});assert.equal(E.apply(s,{type:'move',id:'p0',x:2,y:4}).ok,false);s=act(s,{type:'attack',id:'p0',target:'a0'});assert.equal(E.unit(s,'p0').acted,true);assert.equal(E.actions(s).some(a=>a.id==='p0'),false);
  s=place(E.create(0),[['p0',2,3],['p1',0,6],['a0',3,3],['a1',8,6]]);s=act(s,{type:'attack',id:'p0',target:'a0'});assert.equal(E.reachable(s,'p0').length,0);
});
test('undo restores exact position and allowance; battle / other orders / turn end lock it',()=>{
  const initial=E.create(0);let s=act(initial,{type:'move',id:'p0',x:1,y:3});s=act(s,{type:'undo'});assert.deepEqual(s.units,initial.units);assert.equal(s.undo,null);
  s=act(initial,{type:'move',id:'p0',x:1,y:3});s=act(s,{type:'wait',id:'p1'});assert.equal(E.apply(s,{type:'undo'}).ok,false);
  s=act(initial,{type:'move',id:'p0',x:1,y:3});s=act(s,{type:'end'});assert.equal(s.undo,null);assert.equal(E.apply(s,{type:'undo'}).ok,false);
});
test('a second movement replaces the undo slot, leaving the first committed',()=>{let s=E.create(0);s=act(s,{type:'move',id:'p0',x:1,y:3});s=act(s,{type:'move',id:'p1',x:2,y:4});s=act(s,{type:'undo'});assert.equal(E.unit(s,'p0').moved,true);assert.equal(E.unit(s,'p1').moved,false);assert.equal(E.unit(s,'p1').x,1);});
test('artillery has minimum range, cannot shoot after moving and cannot counterattack',()=>{
  let s=place(E.create(2),[['p0',0,6],['p1',1,6],['p2',1,0],['a0',2,0],['a1',4,0],['a2',8,0]]);
  assert.equal(E.canFire(s,E.unit(s,'p2'),E.unit(s,'a0')),false);assert.equal(E.canFire(s,E.unit(s,'p2'),E.unit(s,'a1')),true);assert.equal(E.canFire(s,E.unit(s,'p2'),E.unit(s,'a2')),false);
  s=act(s,{type:'move',id:'p2',x:0,y:0});assert.equal(E.canFire(s,E.unit(s,'p2'),E.unit(s,'a1')),false);s=act(s,{type:'undo'});assert.equal(E.canFire(s,E.unit(s,'p2'),E.unit(s,'a1')),true);
  s=place(E.create(2),[['p0',0,6],['p1',6,0],['p2',0,0],['a0',8,6],['a1',7,6],['a2',8,0]]);const r=E.preview(s,'p1','a2');assert.equal(r.counter,0);
});
test('direct sight is blocked by forest, hills, units and exact diagonal corners',()=>{
  let s=place(E.create(2),[['p0',1,0],['p1',0,0],['p2',0,6],['a0',2,0],['a1',8,6],['a2',7,6]]);assert.equal(E.lineOfSight(s,E.unit(s,'p1'),E.unit(s,'a0')),false);
  assert.equal(E.lineOfSight(s,{x:1,y:2,type:'t'},{x:3,y:2}),false); // forest at 2,2
  assert.equal(E.lineOfSight(s,{x:2,y:1,type:'t'},{x:4,y:1}),false); // hill at 3,1
  assert.equal(E.lineOfSight(s,{x:2,y:3,type:'t'},{x:3,y:2}),false); // rock corner at 3,3
  assert.equal(E.lineOfSight(s,{x:1,y:2,type:'a'},{x:3,y:2}),true);assert.equal(E.lineOfSight(s,{x:2,y:1,type:'a'},{x:4,y:1}),true);
  assert.equal(E.lineOfSight(s,{x:2,y:3,type:'a'},{x:5,y:3}),false);
});
test('counterfire is once per enemy turn, spends ammo and uses surviving health',()=>{
  let s=place(E.create(0),[['p0',2,3],['p1',3,2],['a0',3,3],['a1',8,6]]);const first=E.preview(s,'p0','a0');s=act(s,{type:'attack',id:'p0',target:'a0'});assert.equal(E.unit(s,'a0').ammo,4);assert.equal(E.unit(s,'p0').hp,10-first.counter);assert.equal(E.preview(s,'p1','a0').counter,0);s=act(s,{type:'attack',id:'p1',target:'a0'});assert.equal(E.unit(s,'a0').ammo,4);
  s=act(s,{type:'end'});s=act(s,{type:'end'});assert.equal(E.unit(s,'a0').reacted,false);
});
test('a lethal hit cannot trigger counterfire; empty ammunition prevents firing',()=>{
  let s=place(E.create(0),[['p0',2,3],['p1',0,6],['a0',3,3],['a1',8,6]]);E.unit(s,'a0').hp=2;assert.equal(E.preview(s,'p0','a0').counter,0);s=act(s,{type:'attack',id:'p0',target:'a0'});assert.equal(E.unit(s,'a0'),undefined);assert.equal(E.unit(s,'p0').hp,10);
  s=place(E.create(0),[['p0',2,3],['a0',3,3]]);E.unit(s,'p0').ammo=0;assert.equal(E.preview(s,'p0','a0'),null);E.unit(s,'p0').ammo=3;E.unit(s,'a0').ammo=0;assert.equal(E.preview(s,'p0','a0').counter,0);
});
test('armor > infantry, artillery > armor, infantry > artillery; cover and wounded penalties apply',()=>{
  const s=E.create(2);const shooter={type:'i',hp:10,side:'p'},target={type:'a',x:2,y:0};assert.equal(E.damage(s,shooter,target),5);assert.equal(E.damage(s,{...shooter,type:'t'},{...target,type:'i'}),5);assert.equal(E.damage(s,{...shooter,type:'a'},{...target,type:'t'}),6);
  assert.equal(E.damage(s,shooter,{...target,x:2,y:2}),4);assert.equal(E.damage(s,{...shooter,hp:4},target),4);assert.equal(E.damage(s,{...shooter,hp:4},{...target,type:'t',x:2,y:2}),1);
});
test('difficulty damage is explicit; hard keeps normal rules',()=>{const a={type:'i',hp:10,side:'p'},b={type:'i',x:2,y:0};assert.equal(E.damage(E.create(0,'easy'),a,b),5);assert.equal(E.damage(E.create(0,'easy'),{...a,side:'a'},b),3);assert.equal(E.damage(E.create(0,'normal'),a,b),4);assert.equal(E.damage(E.create(0,'hard'),a,b),4);});
test('only infantry captures; capture consumes action and cannot be undone',()=>{
  let s=place(E.create(2),[['p0',4,2],['p1',4,4]]);assert.ok(E.actions(s).some(a=>a.type==='capture'&&a.id==='p0'));assert.equal(E.actions(s).some(a=>a.type==='capture'&&a.id==='p1'),false);s=act(s,{type:'capture',id:'p0'});assert.equal(E.siteAt(s,4,2).owner,'p');assert.equal(E.unit(s,'p0').acted,true);assert.equal(s.undo,null);assert.equal(E.apply(s,{type:'capture',id:'p0'}).ok,false);
});
test('adjacent supply restores health and ammo, spends action; neutral positions do not supply',()=>{
  let s=E.create(0);E.unit(s,'p0').hp=5;E.unit(s,'p0').ammo=0;s=act(s,{type:'supply',id:'p0'});assert.equal(E.unit(s,'p0').hp,8);assert.equal(E.unit(s,'p0').ammo,5);assert.equal(E.unit(s,'p0').acted,true);
  s=place(E.create(0),[['p0',4,2]]);E.unit(s,'p0').ammo=0;assert.equal(E.actions(s).some(a=>a.type==='supply'&&a.id==='p0'),false);
});
test('automatic supply occurs only on owned positions at own turn start',()=>{let s=E.create(0);E.unit(s,'p0').hp=5;E.unit(s,'p0').ammo=0;s=act(s,{type:'end'});assert.equal(E.unit(s,'p0').hp,5);s=act(s,{type:'end'});assert.equal(E.unit(s,'p0').hp,7);assert.equal(E.unit(s,'p0').ammo,5);assert.equal(E.unit(s,'p0').moved,false);});
test('control counts consecutive friendly endings and resets immediately when a required post is lost',()=>{
  let s=E.create(3);s.sites.filter(p=>!p.hq).forEach(p=>p.owner='p');s=act(s,{type:'end'});assert.equal(s.held,1);assert.equal(s.status,'active');s=act(s,{type:'end'});s=act(s,{type:'end'});assert.equal(s.status,'won');assert.equal(s.reason,'control');invariant(s);
  s=E.create(3);s.sites.filter(p=>!p.hq).forEach(p=>p.owner='p');s=act(s,{type:'end'});E.unit(s,'a0').x=4;E.unit(s,'a0').y=2;s=act(s,{type:'capture',id:'a0'});assert.equal(s.held,0);
});
for(let id=0;id<12;id++)test(`battle ${id+1}: HQ victory, HQ defeat, annihilation and deadline have correct outcomes`,()=>{
  let s=E.create(id);s.units=s.units.filter(u=>u.id!=='a0');E.unit(s,'p0').x=8;E.unit(s,'p0').y=3;s=act(s,{type:'capture',id:'p0'});assert.equal(s.status,'won');assert.equal(s.reason,'headquarters');invariant(s);
  s=E.create(id);s.units=s.units.filter(u=>u.id!=='p0');s.turn='a';E.unit(s,'a0').x=0;E.unit(s,'a0').y=3;s=act(s,{type:'capture',id:'a0'});assert.equal(s.status,'lost');invariant(s);
  s=E.create(id);s.units=s.units.filter(u=>u.side==='p');s=act(s,{type:'wait',id:'p0'});assert.equal(s.status,'won');assert.equal(s.reason,'eliminated');
  s=E.create(id);s.units=s.units.filter(u=>u.side==='a');s.turn='a';s=act(s,{type:'wait',id:'a0'});assert.equal(s.status,'lost');
  s=E.create(id);s.round=E.LEVELS[id].limit;s.turn='a';s=act(s,{type:'end'});assert.equal(s.status,E.LEVELS[id].mission==='defend'?'won':'lost');assert.equal(s.reason,E.LEVELS[id].mission==='defend'?'survived':'deadline');invariant(s);assert.deepEqual(E.actions(s),[]);assert.equal(E.apply(s,{type:'end'}).ok,false);
});
test('save/resume retains legal actions, undo and AI phase; restart is fresh',()=>{
  let s=act(E.create(5,'hard',931),{type:'move',id:'p0',x:1,y:3});let restored=E.restore(E.serialize(s));assert.deepEqual(E.actions(restored),E.actions(s));restored=act(restored,{type:'undo'});assert.equal(E.unit(restored,'p0').x,0);s=act(s,{type:'end'});restored=E.restore(E.serialize(s));assert.equal(restored.turn,'a');assert.deepEqual(E.chooseAI(s),E.chooseAI(restored));const fresh=E.create(s.levelId,s.difficulty,931);assert.equal(fresh.round,1);assert.equal(fresh.turn,'p');assert.ok(fresh.units.every(u=>u.hp===10&&!u.acted&&!u.moved));
});
test('corrupt saves fail closed: shape, duplicate cells, wrong terrain, ids, ammo, terminal claims, undo',()=>{
  const s=E.create(0);for(const raw of ['',null,'{','[]','{"version":999}',JSON.stringify({...s,levelId:99})])assert.equal(E.restore(raw),null);
  const mutations=[x=>x.units[0].hp=0,x=>x.units[0].ammo=99,x=>x.units[0].x=NaN,x=>x.units[0].id='unknown',x=>x.units[0].type='a',x=>{x.units[0].x=x.units[1].x;x.units[0].y=x.units[1].y;},x=>x.round=100,x=>x.sites[0].x=4,x=>x.status='won',x=>x.undo={id:'p0',x:8,y:5},x=>x.units[0].acted=true,x=>x.held=2];
  for(const mutate of mutations){const damaged=clone(s);mutate(damaged);assert.equal(E.restore(damaged),null);}
  const moved=act(s,{type:'move',id:'p0',x:1,y:3});moved.undo={id:'p0',x:8,y:6};assert.equal(E.restore(moved),null);
  const water=E.create(1);water.units[0].x=4;water.units[0].y=0;assert.equal(E.restore(water),null);
});
test('disabled storage and malformed envelopes remain playable and preserve session memory',()=>{
  const blocked=Store.create({getItem(){throw Error('blocked');},setItem(){throw Error('quota');}});assert.equal(blocked.available,false);let progress=blocked.read();progress.state=E.create(0);assert.equal(blocked.write(progress),false);assert.ok(blocked.read().state);assert.equal(E.apply(blocked.read().state,{type:'end'}).ok,true);
  for(const raw of [null,'{','null','[]','{"version":1,"unlocked":99}'])assert.deepEqual(Store.parse(raw),Store.empty());
  progress=Store.empty();progress.unlocked=3;progress.state={broken:true};assert.equal(Store.parse(JSON.stringify(progress)).unlocked,3);assert.equal(Store.parse(JSON.stringify(progress)).state,null);
});
test('all fourteen locales cover every static and dynamic key with matching placeholders',()=>{
  const keys=Object.keys(strings.en).sort();assert.equal(Object.keys(strings).length,14);for(const [lang,d] of Object.entries(strings)){assert.deepEqual(Object.keys(d).sort(),keys,lang);for(const k of keys){assert.ok(typeof d[k]==='string'&&d[k].length,lang+':'+k);const placeholders=s=>(s.match(/\{\w+\}/g)||[]).sort();assert.deepEqual(placeholders(d[k]),placeholders(strings.en[k]),lang+':'+k);}}
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');for(const match of html.matchAll(/data-i18n(?:-label)?="siege\.([^"]+)"/g))assert.ok(strings.en[match[1]],match[1]);assert.ok(html.includes('../../i18n.js'));assert.equal((html.match(/analytics\.js/g)||[]).length,1);
});
test('seeded randomized play: every AI choice is legal, movement agrees with oracle, saves round-trip',()=>{
  const random=rng(0xC0FFEE);let count=0;
  for(let campaign=0;campaign<12;campaign++)for(const difficulty of ['easy','normal','hard']){
    let s=E.create(campaign,difficulty,campaign+42);for(let n=0;n<70&&s.status==='active';n++){
      const choice=E.chooseAI(s),legal=E.actions(s);assert.ok(legal.some(a=>JSON.stringify(a)===JSON.stringify(choice)));
      const action=s.turn==='a'||n%3===0?choice:legal[Math.floor(random()*legal.length)];const before=JSON.stringify(s);const r=E.apply(s,action);assert.ok(r.ok);assert.equal(JSON.stringify(s),before);s=r.state;invariant(s);count++;
      if(n%17===0&&s.status==='active'){const u=s.units.find(v=>v.side===s.turn&&!v.moved&&!v.acted);if(u)assert.deepEqual(E.reachable(s,u.id).map(({x,y,cost})=>({x,y,cost})).sort((a,b)=>(a.y*9+a.x)-(b.y*9+b.x)),oracle(s,u));}
    }
  }assert.ok(count>2000);
});
test('AI routes follow live terrain edits and recover after restoring the map',()=>{
  const state=act(E.create(0,'normal',9127),{type:'end'}),rows=E.LEVELS[0].rows;
  const original=rows[2],open={type:'move',id:'a1',x:4,y:2};
  assert.deepEqual(E.chooseAI(state),open);
  try{
    rows[2]=original.slice(0,5)+'~'+original.slice(6);
    assert.deepEqual(E.chooseAI(state),{type:'move',id:'a1',x:5,y:1});
  }finally{rows[2]=original;}
  assert.deepEqual(E.chooseAI(state),open);
});
test('complete seeded AI-versus-AI campaigns always terminate legally on all three difficulties',()=>{
  const results=[];for(const difficulty of ['easy','normal','hard'])for(let levelId=0;levelId<12;levelId++){
    let s=E.create(levelId,difficulty,100+levelId),steps=0;while(s.status==='active'&&steps<1000){const result=E.aiStep(s);assert.ok(result.ok);s=result.state;invariant(s);steps++;}
    assert.notEqual(s.status,'active',`campaign ${levelId}, ${difficulty}`);assert.ok(steps<1000);results.push({level:levelId+1,difficulty,status:s.status,round:s.round,steps});
  }
  fs.writeFileSync(path.join(__dirname,'verification','simulation-results.json'),JSON.stringify(results,null,2)+'\n');
});

for(const witness of require('./verification/victory-paths.json'))test(`independent victory witness ${witness.levelId+1}: full Standard battle beats the actual opponent`,()=>{
  let state=E.create(witness.levelId,witness.difficulty,witness.seed);
  for(const command of witness.actions){assert.equal(state.status,'active');if(state.turn==='a')assert.deepEqual(command,E.chooseAI(state),'witness must use the real opponent policy');state=act(state,command);invariant(state);}
  assert.equal(state.status,'won');assert.equal(state.reason,witness.reason);assert.equal(state.round,witness.round);assert.ok(E.medal(state)>=1);
});

// Reproducible no-loss strategies. Commands are player input only, the AI responds live.
// p1>34 = move unit 1 to (3,4), p2xa1 = attack opponent 1, p0:supply = resupply.
const fullMedalRoutes = [
  'p1>44 p1:capture p0>33 p0:wait end p1>63 p1xa0 p0>32 p0xa1 end p1>83 p1:capture',
  'p0>24 p2>52 p2xa1 end p2xa0 p1>33 p1xa2 p0xa2 end p0>03 p0:supply p1>42 p1:capture p2:supply end p0>33 p1:supply p2xa1',
  'p1>36 p0>24 p2>22 p2:wait p0:wait p1:wait end p0>44 p0:capture p1>66 p1xa2 p2>42 p2:wait end p1xa2 p0>64 p0xa2 p2>41 p2:wait end p0>83 p0:capture',
  'p0>24 p2>30 p1>22 p1:wait p2:wait p0:wait end p0>44 p0:capture p1>42 p1:capture p2>51 p2xa1 end p1xa1 p2>52 p2xa0 p0xa0 end',
  'p3>04 p2>42 p1>44 p1:capture p0>22 end p0>33 p2xa1 p3>24 end p3xa2 p2>62 p2xa3 p0>53 p0xa2 end p0>73 p0xa3 p1xa0 p2xa3 p3xa0',
  'p2>31 p0>23 p3>25 p1>12 p1:wait p3:wait p2:wait p0:wait end p0>44 p0:capture p3xa2 p2>33 p2xa2 p1>23 p1:wait end p2xa1 p3xa0 p0xa0 p1>11 p1:wait end p0>42 p0:capture p3xa1 p2>53 p2xa1 p1>32 p1:wait end p3>34 p0xa3 p1>51 p1xa3',
  'p0>24 p1>33 p3>03 end p3>23 p0>44 p0:capture p1>43 p1:capture p2>22 p2xa1 end end',
  'p1>43 p0>23 p3>03 p2>42 end p3>04 p1>63 p1xa1 p0>43 p0:capture p2>34 p2xa2 end p3xa2 p2>55 p2xa0 p1xa0 p0:supply end p1xa3 p0>62 p0xa3 p3>02 p3:supply p2>73 p2xa3',
  'p0>22 p1>44 p1:capture p2>32 end p3>03 p1>64 p1xa4 p2xa1 end p3xa1 p1>83 p1:capture',
  'p0>33 p3>25 p4>02 p1>23 p2>21 p4:wait p3:wait p2:wait p0:wait p1:wait end p2>41 p2xa2 p0xa2 p3>45 p3xa2 p4>13 p1>22 p4:wait p1:wait end p4xa2 p0>44 p0:capture p1>43 p1:capture p3xa3 p2>61 p2xa4 end p3:supply p1>42 p1:capture p2xa4 p4xa1 p0>43 p0xa1 end',
  'p1>33 p3>25 p4>21 p0>23 p2>14 p4:wait p3:wait p1:wait p0:wait p2:wait end p1>42 p1:capture p0>43 p0:capture p4xa3 p3xa4 p2>33 p2:wait end p4xa3 p3xa4 p2>55 p2xa4 p0>44 p0:capture p1:supply end p2xa1 p4>32 p3>34 p3:supply p1>52 p1xa2 p0>43 p0xa2 p4:supply end p3xa2 p2>75 p2xa0 p0>63 p0xa0 p1:supply p4>43 p4:wait end p4xa0',
  'p3>25 p0>24 p5>36 p4>10 p2>32 p1>03 end p5xa2 p1>22 p0>44 p0:capture p3>33 p3xa2 p2>21 p4>11 end p2xa3 p5xa1 p0>65 p0xa4 p3>31 p3xa3 p1>42 p1:capture p4>13 end p5xa0 p4xa1 p0>86 p0xa4 p1>62 p1xa5 p2>03 p2:supply p3>32 p3xa1 end p2>22 p0>83 p0:capture',
];
fullMedalRoutes.forEach((line,id)=>test('campaign '+(id+1)+': three medals are attainable in Standard',()=>{
  let state=E.create(id,'normal',(id+1)*9127);
  for(const token of line.split(' ')){
    assert.equal(state.turn,'p');
    let command={type:'end'};
    if(token!=='end'){
      const id=token.slice(0,2),suffix=token.slice(3);
      if(token[2]==='>')command={type:'move',id,x:Number(suffix[0]),y:Number(suffix[1])};
      else if(token[2]==='x')command={type:'attack',id,target:suffix};
      else command={type:suffix,id};
    }
    state=act(state,command);
    while(state.turn==='a'&&state.status==='active')state=act(state,E.chooseAI(state));
  }
  assert.equal(state.status,'won');
  assert.equal(E.medal(state),3);
  assert.equal(E.medal(E.restore(state)),3);
}));
