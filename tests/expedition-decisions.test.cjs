'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');

test('纸丘炮战 · 12 张同屏图镜像开局，轮换先手，使用各自的弹药与回合预算',()=>{
  const E=require('../games/paper-hill-artillery/engine.js');
  for(let mission=0;mission<12;mission++)for(let first=0;first<=1;first++){
    let s=E.create({mode:'duel',mission,first});
    assert.equal(s.mode,'duel');assert.equal(s.team,first);assert.equal(s.units.length,4);
    for(let i=0;i<2;i++){
      assert.equal(s.units[i].x+s.units[i+2].x,E.W-1);
      assert.equal(s.units[i].y,s.units[i+2].y);assert.equal(s.units[i].hp,s.units[i+2].hp);
    }
    for(let x=0;x<E.W/2;x+=3)for(let y=15;y<E.H;y+=7)assert.equal(E.solid(s,x,y),E.solid(s,E.W-1-x,y));
    const wind=s.wind;
    assert(E.aim(s,s.angle,s.power,1));assert(E.fire(s));
    assert.equal(s.ammo[first][1],3);assert.equal(s.ammo[1-first][1],4);
    s=E.restore(E.serialize(s));assert(s&&s.projectile);
    for(let i=0;i<700&&s.turn===1;i++)E.step(s);
    assert.equal(s.team,1-first);assert.equal(s.turn,2);assert.equal(s.wind+wind,0);
    assert.equal(s.move,84);assert.equal(E.prepareAI(s),0);
    assert.equal(s.history[s.team],null);assert.equal(s.history[first].weapon,1);
    assert(E.select(s,s.team*2));assert(!E.select(s,first*2));assert(E.pass(s));
    for(let i=0;i<700&&s.turn===2;i++)E.step(s);
    assert.equal(s.team,first);assert.equal(s.turn,3);
    const saved=JSON.parse(E.serialize(s));assert(E.restore(saved));
    saved.first=1-first;assert.equal(E.restore(saved),null);
  }
});

test('草药炼金铺 · 试搅和逐步搅拌同轨，越界、日志上限和缺料都不提交半锅药液',()=>{
  const C=require('../games/herbal-alchemy/core.js'),add=(s,id)=>C.act(s,{type:'herb',id,g:1});
  const s=C.fresh();add(s,0);add(s,1);
  const untouched=C.clone(s);
  for(let n=1;n<=40;n++){
    const step=C.plan(s,n),manual=C.clone(s);
    for(let i=0;i<n;i++)C.act(manual,{type:'stir',n:1});
    assert.equal(step.ok,true);assert.deepEqual(step.batch.trail,manual.batch.trail);
    assert.deepEqual(step.batch.queue,manual.batch.queue);assert.deepEqual(step.hit,C.result(manual));
    assert.deepEqual(s,untouched);
    const copy=C.clone(s);assert(C.applyPlan(copy,n).ok);assert(C.validate(JSON.stringify(copy)));
  }
  assert(C.applyPlan(s,20).ok);assert.equal(C.brew(s).id,0);
  const r=C.clone(s);r.stock[1]=0;const before=C.clone(r);
  assert.equal(C.applyPlan(r,2,0).key,'noHerb');assert.deepEqual(r,before);
  assert(C.applyPlan(r,1,0).ok);assert.equal(r.batch.queue.length,20);assert.equal(r.totalMade,1);
  assert.equal(C.applyPlan(r,1,0).key,'finishBatch');
  assert(C.applyPlan(r,20).ok);add(r,3);assert(C.applyPlan(r,20).ok);
  assert.equal(C.brew(r).id,6);assert.deepEqual(r.recipes[0],s.recipes[0]);assert(C.validate(JSON.stringify(r)));
  const danger=C.fresh();add(danger,4);add(danger,4);const d=C.clone(danger);
  assert.equal(C.applyPlan(danger,36).key,'fogAhead');assert.deepEqual(danger,d);
  assert(C.plan(danger,35).ok);
  danger.batch.log.length=159;
  assert.equal(C.applyPlan(danger,6).key,'tooLong');assert.equal(danger.batch.queue.length,40);
  for(const n of [0,-1,1.1,41,NaN,'1'])assert.equal(C.plan(danger,n).ok,false);
});

test('纸兽家谱 · 同胞换位承接敌方意图，墨池先结算且全队每轮仅一次',()=>{
  const E=require('../games/paper-beast-lineage/engine.js'),bot=require('../games/paper-beast-lineage/solver.cjs');
  for(const gen of [1,2,3]){
    const s=E.newGame(17);
    for(let i=0;i<300&&(s.phase!=='battle'||s.generation!==gen);i++)bot.advance(s);
    assert.equal(s.generation,gen);assert.equal(s.phase,'battle');
    const [a,b]=s.battle.units,first=a.shield,second=b.shield,ap=b.ap;
    const before=E.clone(s.battle.intents);
    assert.equal(E.relay(s,a.id,2,5).error,'range');
    assert(E.move(s,a.id,1,5).ok);b.root=true;
    assert.equal(E.relay(s,a.id,2,5).error,'root');b.root=false;
    assert(E.relay(s,a.id,2,5).ok);
    assert.deepEqual([a.x,b.x,a.ap,b.ap],[2,1,a.maxAp-2,ap]);
    assert.deepEqual([a.shield,b.shield],[first+(gen===1?1:3),second+(gen===1?1:3)]);
    assert.deepEqual(s.battle.intents,before);
    const restored=E.restore(E.serialize(s));assert(restored);
    assert.equal(E.relay(restored,b.id,2,5).error,'relay');
    assert(E.endTurn(restored).ok);assert(!restored.battle.relayUsed);
    assert(E.relay(restored,b.id,2,5).ok);
  }
  const s=E.newGame(77);E.startBattle(s);E.move(s,1,1,5);
  s.battle.map[5][1]='i';
  const other=s.battle.units[1],hp=other.hp;
  E.relay(s,1,2,5);assert.equal(other.hp,hp-1);assert.equal(other.shield,1);
});

test('卡片聚落 · 餐单按未锁定库存实结，预留一夜，饥饿伤害与默认规则一致',()=>{
  const E=require('../games/stack-village/engine.js');
  const s=E.create(4);
  const add=(type,n)=>s.stacks.push({id:s.nextStack++,cards:Array.from({length:n},()=>({id:s.nextCard++,type})),job:null});
  add('bread',2);add('fish',1);assert(E.validate(s));
  const plan={first:'bread',keep:{berry:5}};
  const before=E.snapshot(s);assert.equal(E.meal(s,plan).used.bread,2);assert.equal(E.snapshot(s),before);
  assert(E.setRation(s,plan));plan.keep.berry=1;assert.equal(s.ration.keep.berry,5);
  const restored=E.restore(E.snapshot(s));assert(restored.ok);
  E.pause(restored.state,false);E.tick(restored.state,E.DAY);
  assert.equal(E.count(restored.state,'bread'),0);assert.equal(E.count(restored.state,'berry'),8);assert(!restored.state.ration);
  for(const first of [1,'wood','__proto__'])assert(!E.setRation(s,{first,keep:{}}));
  for(const keep of [{berry:-1},{fish:2.5},{wood:2},null])assert(!E.setRation(s,{first:'',keep}));
  const cold=E.create(42);cold.day=5;assert(E.setRation(cold,{first:'',keep:{berry:3}}));
  const hp=E.people(cold)[0].hp;assert.equal(E.meal(cold).missing,4);
  E.pause(cold,false);E.tick(cold,E.DAY);
  assert.equal(cold.lastNight.eaten,5);assert.equal(E.people(cold)[0].hp,hp-2);
  assert.equal(E.availableFood(cold),3);assert.equal(E.count(cold,'berry'),3);
  const locked=E.create(7),recipe=E.RECIPE.stew,worker=E.people(locked)[0];
  const pile=E.locate(locked,worker.id);pile.cards=pile.cards.filter(c=>c.id!==worker.id);
  const ingredients=['oven','fish','herb'].map(type=>({type,id:locked.nextCard++}));
  const st={id:locked.nextStack++,cards:[...ingredients,worker],job:{recipe:recipe.id,remaining:1,repeat:false,total:recipe.time}};
  locked.stacks.push(st);assert(E.validate(locked));
  assert.equal(E.meal(locked).available,8);
  assert(E.cancel(locked,st.id));assert.equal(E.meal(locked).available,10);
});

test('移门庄园 · 加开的侧门须在合法空地上，原草图可用，钥匙仅随落子扣除',()=>{
  const E=require('../games/room-drafts/engine.js');
  for(let seed=1;seed<=12;seed++)for(const dir of [0,1,3]){
    const draft=E.action(E.newGame(seed),{type:'door',dir}).state;
    const before=E.serialize(draft);
    draft.pending.cards.forEach((c,index)=>{
      const sides=E.sideDoors(draft,index);
      const normal=E.action(draft,{type:'choose',index}).state;
      for(const side of [-1,0,1,2,3,4,'3',null]){
        const r=E.action(draft,{type:'choose',index,side});
        assert.equal(r.ok,sides.includes(side));
        if(r.ok){
          assert.equal(r.state.keys,normal.keys-1);assert.equal(r.state.steps,normal.steps);
          assert.equal(r.state.map[r.state.pos].mask,normal.map[normal.pos].mask|(1<<side));
          assert(!draft.map[E.neighbor(r.state.pos,side)]);
          assert(E.restore(E.serialize(r.state)));
          const less={...draft,keys:E.BY_ID[c.type].cost};
          assert.equal(E.action(less,{type:'choose',index,side}).error,'needKeys');
        }
      }
      assert.equal(E.serialize(draft),before);
    });
  }
});

test('钉阵旅人 · 每发一次风推只改速度，任意帧存读后结算一致',()=>{
  const E=require('../games/peg-expedition/engine.js');
  for(const angle of [-1.12,-.4,.11,.68,1.12])for(const dir of [-1,1]){
    const s=E.newRun('POST');E.chooseRoute(s,0);
    assert(!E.gust(s,dir));E.launch(s,angle,0);E.advance(s,.21);
    const before=E.clone(s),ball=before.shot;
    assert(!E.gust(s,'1'));assert(!E.gust(s,0));assert.deepEqual(s,before);
    assert(E.gust(s,dir));assert(!E.gust(s,-dir));
    assert.equal(s.shot.hits,ball.hits);assert.equal(E.shotDamage(s),E.shotDamage(before));
    assert.equal(s.shot.x,ball.x);assert.equal(s.shot.y,ball.y);assert.deepEqual(s.pegs,before.pegs);
    assert(Math.hypot(s.shot.vx,s.shot.vy)<=760.0001);
    assert((s.shot.vx-ball.vx)*dir>0);
    const restored=E.restore(E.serialize(s));assert(restored);assert(!E.gust(restored,dir));
    E.advance(restored,16);E.advance(s,16);assert.deepEqual(restored,s);assert.equal(s.shot,null);
    if(s.phase==='combat'){assert(E.launch(s,0));assert(E.gust(s,-dir));}
  }
});

test('纸城地牢 · 跃步仅结算落点与一个敌方回合，红箭头只反映可见敌人',()=>{
  const E=require('../games/dungeon-expedition/engine.js');
  const s=E.newGame({seed:'vault'}),dest=E.vaults(s)[0],p=s.player;
  assert(dest);const a={type:'vault',dx:dest.dx,dy:dest.dy};
  const mid={x:p.x+a.dx,y:p.y+a.dy},end={x:dest.x,y:dest.y};
  const normal=E.step(s,a);assert(normal.accepted);assert(E.deserialize(E.serialize(normal.state)));
  assert.equal(normal.state.turn,s.turn+1);assert.equal(normal.state.player.focus,p.focus-2);
  const enemy=s.enemies[0];const v=E.visible(s);
  const shadow=s.enemies.find(e=>!v[E.index(e.x,e.y)]);
  shadow.intent={tiles:[E.index(end.x,end.y)]};
  assert.equal(E.vaults(s)[0].danger,false);shadow.intent=null;
  Object.assign(enemy,mid,{type:'rat',intent:{tiles:[E.index(end.x,end.y)]}});
  s.items=[{id:'mid',type:'gold',...mid,value:8},{id:'end',type:'gold',...end,value:3}];
  assert(E.vaults(s)[0].danger);
  const leap=E.step(s,a);assert(leap.accepted);
  assert.equal(leap.state.items.length,1);assert.equal(leap.state.player.gold,3);
  assert(leap.state.player.hp<p.hp);assert(!leap.state.enemies[0].intent);
  assert.equal(E.step(leap.state,a).reason,'noFocus');
  enemy.type='boss';assert(!E.step(s,a).accepted);enemy.type='rat';
  Object.assign(enemy,end);assert(!E.step(s,a).accepted);Object.assign(enemy,mid);
  s.map.tiles[E.index(mid.x,mid.y)]=0;assert(!E.step(s,a).accepted);
  assert.equal(s.turn,0);assert.equal(p.focus,3);
});

test('纸间祖玛 · 反弹预览与逐帧碰撞在六条轨道一致，只反弹一次，不改变在途弹药',()=>{
  const E=require('../games/paper-zuma/engine.js');
  for(let level=0;level<E.LEVELS.length;level++){
    const g=new E.Game(()=>.41);g.prepare(level);g.start();assert(g.toggleBank());
    let bankHits=0,directHits=0;
    for(let n=0;n<60;n++){
      const a=n*Math.PI/30;g.cooldown=0;assert(g.fire(a));const shot=g.shots.pop(),copy={...shot},points=[];
      const expected=g.travel(copy,2.1,points);
      g.toggleBank();assert(shot.bank);g.toggleBank();
      let hit=null;
      for(let i=0;i<252&&!hit;i++)hit=g.travel(shot,E.STEP);
      assert.equal(expected?.index,hit?.index);
      if(hit){
        assert(Math.hypot(copy.x-shot.x,copy.y-shot.y)<1e-6);
        if(points.length===2)bankHits++;else directHits++;
      }
      assert(points.length<=2);assert.equal(g.score,0);
    }
    assert(bankHits>0&&directHits>0);g.pause();assert(!g.toggleBank());g.retry();assert(!g.bank);
  }
});

test('小小流水线 · 八份双线订单独立交付 96 对，单线等候、错件回收、存档与异步到达',()=>{
  const E=require('../games/tiny-factory/engine.js');
  let s={...E.create(),paired:true};
  const run=(n)=>{for(let i=0;i<n;i++)E.step(s,.1);};
  for(let level=0;level<8;level++){
    assert.equal(s.level,level);
    s.board=E.baseBoard();
    const route=E.blueprint(level,true);
    assert.equal(new Set(route.map(t=>E.at(t.x,t.y))).size,22);
    const build=row=>{for(const p of row)assert(E.place(s,p.x,p.y,p.type,p.dir,p.color));};
    build(route.slice(0,11));run(205);assert.equal(s.delivered,0);assert.equal(s.rejected,0);
    const waiting=E.waiting(s);assert.equal(waiting.filter(i=>i>=0).length,1);
    build(route.slice(11));run(170);assert(s.delivered>0);assert.equal(s.rejected,0);
    const restored=E.restore(E.serialize(s));assert(restored?.paired);
    assert.equal(restored.delivered,s.delivered);s=restored;
    run(550);assert(s.completed);assert.equal(s.rejected,0);assert.equal(s.delivered,E.ORDERS[level].count);
    if(level!==7)assert(E.nextOrder(s));
  }
  assert.equal(s.total,192);assert(!E.nextOrder(s));assert(!E.restore(E.serialize({...s,total:191})));
  const bad={...E.create(),paired:true,level:1};
  E.place(bad,9,3,'belt',0);bad.slots[E.at(9,3)]={item:{shape:'square',color:'red',mask:15},progress:1};
  E.step(bad,.1);assert.equal(bad.rejected,1);assert.equal(bad.delivered,0);
});
