const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const E=require('./engine.js');
function place(game,offset=0){E.spawn(game);game.active[game.active.axis]=game.active.origin+offset;return E.drop(game);}
test('alternating axes, one score per placement and input lock between blocks',()=>{
  const game=E.createGame();assert.equal(E.spawn(game).axis,'x');assert.equal(E.spawn(game),null);
  game.active.x=game.active.origin;assert.equal(E.drop(game).type,'perfect');assert.equal(game.score,1);
  assert.equal(E.drop(game),null);assert.equal(E.spawn(game).axis,'z');assert.equal(game.blocks[1].y,24);
});
test('positive and negative overhangs are cut exactly on both axes',()=>{
  for(const axis of ['x','z'])for(const offset of [-37,37]){
    const game=E.createGame();if(axis==='z')place(game);
    E.spawn(game);const old={...game.active},dim=axis==='x'?'w':'d';
    game.active[axis]=game.active.origin+offset;const result=E.drop(game);
    assert.equal(result.type,'cut');assert.equal(result.block[dim],123);assert.equal(result.cut[dim],37);
    assert.equal(result.block[axis],old.origin+Math.max(0,offset));
    assert.equal(result.cut[axis],offset<0?old.origin+offset:old.origin+160);
    assert.equal(result.block[dim]+result.cut[dim],160);
  }
});
test('a complete miss and exactly touching edges end the round without scoring',()=>{
  for(const offset of [-205,-160,160,205]){const game=E.createGame();assert.equal(place(game,offset).type,'miss');assert.equal(game.score,0);assert.equal(game.over,true);assert.equal(E.spawn(game),null);assert.equal(E.drop(game),null);}
});
test('perfect tolerance shrinks on a very narrow block',()=>{
  const game=E.createGame();place(game,157);place(game);E.spawn(game);game.active.x=game.active.origin+.7;
  assert.equal(E.drop(game).type,'cut');assert.ok(Math.abs(game.blocks.at(-1).w-2.3)<1e-9);
});
test('three consecutive perfect placements restore width, respect the cap and reset on cuts',()=>{
  const game=E.createGame();place(game,30);place(game,20);assert.equal(game.blocks.at(-1).w,130);
  place(game);place(game);const bonus=place(game);assert.equal(bonus.bonus,true);assert.equal(bonus.block.w,140);assert.equal(bonus.block.d,150);
  place(game,10);assert.equal(game.streak,0);assert.equal(game.bestStreak,3);
  for(let i=0;i<15;i++)place(game);assert.equal(game.blocks.at(-1).w,160);assert.equal(game.blocks.at(-1).d,160);
});
test('movement is independent of frame rate and never overshoots its track',()=>{
  const a=E.createGame(),b=E.createGame();E.spawn(a);E.spawn(b);
  for(let i=0;i<120;i++)E.advance(a,1/60);for(let i=0;i<60;i++)E.advance(b,1/30);
  assert.ok(Math.abs(a.active.x-b.active.x)<1e-8);
  for(const dt of [0,NaN,-1,5,10000]){E.advance(a,dt);assert.ok(Math.abs(a.active.x-a.active.origin)<=E.RANGE);}
});
test('a tall tower remains finite and increments once per layer',()=>{
  const game=E.createGame();for(let i=0;i<500;i++)place(game);
  assert.equal(game.score,500);assert.equal(game.blocks.length,501);assert.equal(game.blocks.at(-1).y,12000);
  for(const block of game.blocks)for(const key of ['x','z','w','d','y'])assert.ok(Number.isFinite(block[key]));
});
test('fourteen complete translations, placeholders, HTML bindings, local resources and one lobby card',()=>{
  let catalogue;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'translations.js'),'utf8'),{BooplandI18n:{register(scope,messages){assert.equal(scope,'paperStack');catalogue=messages;}}});
  assert.equal(Object.keys(catalogue).length,14);const keys=Object.keys(catalogue.en).sort();
  for(const messages of Object.values(catalogue)){
    assert.deepEqual(Object.keys(messages).sort(),keys);
    for(const key of keys){assert.ok(messages[key].trim());assert.deepEqual(messages[key].match(/\{\w+\}/g)?.sort(),catalogue.en[key].match(/\{\w+\}/g)?.sort());}
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/data-i18n(?:-label)?="paperStack\.([^"]+)"/g))assert.ok(catalogue.en[match[1]],match[1]);
  for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(fs.existsSync(path.resolve(__dirname,match[1].split(/[?#]/)[0])),match[1]);
  const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../gamelist.js'),'utf8'),context);
  const cards=context.window.GAME_LIST.filter(card=>card.path==='./games/paper-stack/index.html');assert.equal(cards.length,1);assert.equal(Object.keys(cards[0].locales).length,13);
  assert.ok(fs.existsSync(path.resolve(__dirname,'../..',cards[0].cover)));
});

test('the same pass permits a safe centre or a narrower ticket landing',()=>{
  for(const route of ['centre','ticket']){
    const g=E.createGame(2);place(g);E.spawn(g);
    const aim=E.aim(g);
    assert.ok(Math.abs(aim.marker)-aim.radius>aim.perfect);
    g.active.z=g.active.origin+(route==='ticket'?aim.marker:0);
    const out=E.drop(g);
    if(route==='centre'){
      assert.equal(g.tickets,0);assert.equal(g.tape,2);assert.equal(g.streak,2);assert.equal(out.block.d,160);
    }else{
      assert.equal(g.tickets,1);assert.equal(g.tape,3);assert.equal(g.streak,0);assert.equal(out.block.d,128);
    }
  }
});
test('spending is bounded and a repair preserves physical offset on the return pass',()=>{
  const g=E.createGame(5);E.spawn(g);assert.equal(E.use(g,'patch'),false);
  E.advance(g,g.active.travel);E.drop(g);place(g,110);
  E.spawn(g);E.advance(g,g.active.travel*.67);
  const delta=E.aim(g).delta;
  assert.ok(E.use(g,'patch'));assert.equal(g.active.d,86);
  assert.ok(Math.abs(E.aim(g).delta-delta)<1e-8);
  E.advance(g,1e-7);assert.ok(E.aim(g).delta<delta);assert.ok(E.aim(g).delta>delta-.001);
  assert.ok(E.use(g,'slow'));assert.equal(g.tape,0);
  assert.equal(E.use(g,'slow'),false);assert.equal(E.use(g,'patch'),false);
  assert.equal(E.aim(g).perfect,11);assert.equal(g.spent,2);
});
test('no snap across a miss, finite travel on both extremely thin axes and capped recovery',()=>{
  const g=E.createGame();place(g,159.998);place(g,-159.998);
  E.spawn(g);assert.ok(E.aim(g).room<.0021);assert.ok(E.aim(g).perfect<.00025);
  E.advance(g,g.active.travel);assert.equal(E.drop(g).type,'perfect');
  E.spawn(g);assert.ok(E.use(g,'patch'));assert.ok(g.active.range>70);
  assert.ok(Math.abs(E.aim(g).delta)<.005);
  for(let i=0;i<10000;i++){
    E.advance(g,1/120);const a=E.aim(g);assert.ok(Math.abs(a.delta)<=g.active.range+1e-9);
    if(a.marker!==null)assert.ok(Math.abs(a.marker)-a.radius>a.perfect);
  }
  const thin=E.createGame();
  place(thin,159.998);place(thin);assert.equal(place(thin,.0015).type,'miss');
});
test('reaching the last floor alone cannot satisfy ticket, width or streak requirements',()=>{
  for(const id of [2,4,7]){
    const g=E.createGame(id);
    for(let i=0;i<g.plan.limit;i++)place(g,id===2?0:id===4?(i===0?95:0):8);
    assert.equal(g.over,true);assert.equal(g.won,false);assert.equal(E.spawn(g),null);
    assert.equal(E.goals(g).some(row=>!row.ok),true);
  }
});
test('all blueprints are solvable without resources by timed inputs at 30, 60 and 120 Hz',()=>{
  for(const fps of [30,60,120])for(let id=1;id<E.plans.length;id++){
    const g=E.createGame(id);
    while(!g.over){
      E.spawn(g);
      const aim=E.aim(g);
      const target=g.score%3===1&&g.tickets<g.plan.goals.tickets?aim.marker:0;
      let best=Infinity,frames=0;
      const sim={...g,active:{...g.active}};
      for(let step=1;step<=Math.ceil(2*g.active.travel*fps);step++){
        E.advance(sim,1/fps);
        const error=Math.abs(E.aim(sim).delta-target);
        if(error<best){best=error;frames=step;}
      }
      for(let i=0;i<frames;i++)E.advance(g,1/fps);
      assert.equal(E.drop(g).type,target?'cut':'perfect');
    }
    assert.equal(g.spent,0);assert.equal(g.won,true,'plan '+id+' @ '+fps);
  }
});
test('a hundred thousand layers stay bounded, including animated and slow passes',()=>{
  const g=E.createGame();
  for(let i=0;i<100000;i++){
    E.spawn(g);if(i%9===5)E.use(g,'slow');
    E.advance(g,g.active.travel*(g.active.slow?2:1));
    assert.equal(E.drop(g).type,'perfect');
  }
  assert.equal(g.score,100000);assert.equal(g.bestStreak,100000);assert.equal(g.blocks.length,512);
  assert.equal(g.blocks.at(-1).y,2400000);assert.equal(g.tape,3);assert.equal(g.blocks.at(-1).w,160);
});
test('recorded loader total and localized lobby text agree with actual resources',()=>{
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  const scripts=[...html.matchAll(/<script.*?src="([^"]+)"/g)];
  assert.equal(scripts.filter(s=>s[1].includes('analytics.js')).length,1);
  assert.equal(+html.match(/data-scripts="(\d+)"/)[1],scripts.length-2);
  const card=require('./upgrade-entry.json');
  assert.deepEqual(Object.keys(card.locales).sort(),['en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  for(const row of [card,...Object.values(card.locales)])assert.ok(row.description.trim());
});

test('the full gold band on a sliver remains above the miss threshold',()=>{
  for(const room of [.0010001,.0015,.002,.02,.2,1,2,30,55,160]){
    for(const side of [-.99,0,.99]){
      const g=E.createGame();place(g,160-room);place(g);
      E.spawn(g);E.use(g,'slow');
      const aim=E.aim(g);
      assert.ok(Math.abs(aim.marker)+aim.radius<aim.safe);
      assert.ok(Math.abs(aim.marker)-aim.radius>aim.perfect);
      g.active.x=g.active.origin+aim.marker+aim.radius*side;
      const out=E.drop(g);assert.equal(out.type,'cut');assert.equal(out.ticket,true);
    }
  }
});