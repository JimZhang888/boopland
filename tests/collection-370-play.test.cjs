// Run with node --test tests/collection-370-play.test.cjs
'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../games');

function rules(slug,file,expression) {
  const code=fs.readFileSync(path.join(root,slug,file+'.js'),'utf8');
  return vm.runInNewContext(code+'\n;'+expression,{window:{}},{filename:file+'.js'});
}

test('推着小屋走 · 普通路线与带奶酪的路线都能按最短步出门',()=>{
  const C=require(path.join(root,'walking-cottage/engine.js'));
  const levels=require(path.join(root,'walking-cottage/levels.js'));
  assert.ok(levels.length>2);
  for(const item of levels)for(const cheese of [false,true]) {
    const board=C.level(item,cheese), search=C.analyze(board);
    let s=board.start;
    assert(Number.isInteger(search.par)&&search.par>0);
    for(let left=search.par;left>0;left--){
      const next=board.move(s,search.hint(s));
      assert.ok(!next.error);
      assert.equal(search.left(next),left-1);
      s=next;
    }
    assert(s.won);
    assert.equal(board.missing(s).length,0);
  }
});

test('拼招小侠 · 连打需要续盾，单次破甲需要集中爆发',()=>{
  const D=rules('stitch-hero','dojo','Dojo');
  for(const enemy of [0,1])for(const card of ['maul','mend']){
    const fight=D.battle(D.foe(enemy),[],[['block','pin'],['hit',card]]);
    assert.equal(fight.win,(enemy===0)===(card==='mend'));
    assert.ok(fight.peak<=2);
  }
});

test('追风单车赛 · 同一出列距离在不同赛道有不同结果',()=>{
  const R=require(path.join(root,'slipstream-sprint/race.js'));
  function race(i,at){
    const s=R.init(i),p=s.bikes[0];
    if(i===0)R.steer(s,-1); // 切到领先者身后，先跟车再冲刺。
    let launched=false;
    for(let k=0;k<30/R.STEP&&!p.done;k++){
      if(!launched&&p.x>=R.tracks[i].m-at){
        R.steer(s,1);
        R.press(s,true);
        launched=true;
      }
      R.step(s);
    }
    assert.ok(p.done>0&&Number.isFinite(p.done));
    return R.rank(s);
  }
  assert.equal(race(0,35),1);
  assert.ok(race(1,35)>1);
  assert.equal(race(1,55),1);
  assert.ok(race(0,5)>1);
});

test('怪兽试吃会 · 每种食谱都能在预算内排除其他可能',()=>{
  const T=require(path.join(root,'monster-tasters/recipes.js'));
  assert(T.count>0);
  for(let i=0;i<T.count;i++)for(let j=0;j<T.variants(i).length;j++){
    const t=T.table(i,j);
    assert(Number.isFinite(t.limit)&&t.limit>0);
    for(const secret of t.ids){
      const samples=t.starters.slice();
      let ids=t.remaining(secret,samples);
      for(let k=0;k<t.limit&&ids.length>1;k++){
        const v=t.hint(ids,samples).food;
        assert(t.tray.includes(v)&&!samples.includes(v));
        samples.push(v);
        const next=t.remaining(secret,samples);
        assert.ok(next.includes(secret)&&next.length<ids.length);
        ids=next;
      }
      assert.equal(ids.length,1);
      assert.equal(ids[0],secret);
    }
  }
});

test('借个伞影 · 相切可换乘，收起后失去遮蔽，普通首关能通行',()=>{
  const U=rules('umbrella-hitch','streets','window.UmbrellaStreet');
  const a={x:0,y:0,r:10},b={x:20,y:0,r:10};
  assert.ok(U.joined(a,b));
  assert.ok(!U.joined(a,{...b,x:20.01}));
  assert.ok(!U.joined({...a,r:0},{...b,x:0}));
  const road=U.levels[0].streets[0];
  let active=0;
  for(let i=0;i<1800&&active<road.cars.length;i++){
    const spots=road.cars.map(o=>U.position(o,i/60)).concat(road.end);
    if(U.joined(spots[active],spots[active+1])) active++;
  }
  assert.equal(active,road.cars.length);
});

test('两头都馋 · 所有关卡都能走完，换头不改变距离，当前最短步提示有效',()=>{
  const T=require(path.join(root,'twin-snack/engine.js'));
  const maps=rules('twin-snack','rooms','TwinRooms');
  assert(maps.length>2);
  for(const map of maps){
    const r=T.room(map),plan=T.solve(r);
    let state=r.start;
    const par=plan.distance(state);
    assert(Number.isInteger(par)&&par>0);
    for(let steps=par;steps>0;steps--){
      for(let side=0;side<2;side++){
        const next=T.step(r,state,plan.hint(state,side));
        assert(T.legal(next)&&plan.distance(next)===steps-1);
      }
      state=T.step(r,state,plan.hint(state,steps%2));
    }
    assert.equal(state.charCodeAt(0),0);
    assert.equal(state.length,r.start.length+r.fruits.length);
  }
});

test('萤火弹弹队 · 逐关扫描有效发射角，必须有实际能点亮全场的路径',()=>{
  const P=require(path.join(root,'glow-ricochet/physics.js'));
  const levels=rules('glow-ricochet','levels','window.GlowBoards');
  assert(levels.length>2);
  for(const data of levels){
    const level=P.prepare(data);
    let found=false;
    for(let deg=-P.limit;deg<=P.limit;deg+=.25){
      const result=P.trace(level,deg);
      if(result.win){
        assert.equal(result.arrivals.size,level.lamps.length);
        found=true;
        break;
      }
    }
    assert(found,'board '+levels.indexOf(data));
  }
});

test('拐弯乒乓球 · 对称侧旋在落台后分离，压线算界内',()=>{
  const R=rules('spin-pong','rally','window.Rally');
  assert.ok(R.inside(1,.5)&&R.inside(-1,1)&&!R.inside(-1.001,.5));
  const a=R.player(0,R.gesture(.75,0)),b=R.player(0,R.gesture(-.75,0));
  assert.ok(!a.out&&!b.out&&Math.abs(a.end+b.end)<1e-6);
  assert.ok(a.end>a.landing+.35&&b.end<b.landing-.35);
  assert.ok(Math.abs(R.position(a,a.b).z)<1e-6);
});

test('一路绿灯 · 最少操作提示逐步减少到零，横竖车流全程无等待',()=>{
  const G=rules('green-wave','traffic','window.GreenWave');
  assert(G.puzzles.length>2);
  for(const recipe of G.puzzles){
    const game=G.street(recipe);
    let state=game.initial;
    assert(game.par>0);
    for(let d=game.par;d>0;d--){
      assert(game.inspect(state).waits.length>0);
      const i=game.hint(state);
      assert(i>=0);
      state=game.move(state,i);
      assert.equal(game.distance(state),d-1);
    }
    assert.equal(game.inspect(state).waits.length,0);
  }
});

test('拉我一把！ · 单人及同桌模式均能在各自的抓握窗口完成首关',()=>{
  const S=rules('tether-bears','swing','Swing');
  for(const duo of [false,true]){
    const round=new S.Round(0,duo);
    for(let i=0;i<3600&&!round.end;i++){
      round.tick(1/60);
      if(round.near)round.press();
    }
    assert.equal(round.end,'win');
    assert.equal(round.s.step,round.course.length);
  }
});
