
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
function game(slug, name) {
  const window = {};
  window.window = window;
  const filename = path.join(__dirname, '..', 'games', slug, name + '.js');
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), window, {filename});
  return window;
}

test('跳房子 · 换脚箭头只反转单格，双人同图，捡包和转身仍然合法', () => {
  const {Hop:h} = game('chalk-hopscotch','course');
  for (const c of h.courses) for (const bag of c.bags) {
    const masks = (1 << c.rows.filter(r => r.cells.length === 1).length) - 1;
    let old = 0;
    for (let i=0;i<5;i++) {
      const marks = h.markings(c,old);
      assert(marks>0 && marks<masks && marks!==old);
      old = marks;
    }
    for (let marks=1; marks<masks; marks++) {
      const r = h.round(c.id, bag, marks);
      const seen = new Map();
      let picked = 0;
      for (let k=0;k<c.way.length;k++) {
        const goal = h.step(c,bag,k,marks);
        if (goal.marked) {
          assert.equal(goal.cells.length,1);
          if (goal.back) assert.notEqual(goal.need, seen.get(goal.index));
          seen.set(goal.index,goal.need);
          const miss = {...r};
          h.land(miss,goal.need==='right'?'left':'right');
          assert.equal(miss.phase,'lost');
        } else assert.equal(goal.need,h.step(c,bag,k).need);
        picked += +h.land(r,goal.need).pickup;
        assert(h.valid(JSON.parse(JSON.stringify(r))));
      }
      assert.equal(r.phase,'won');
      assert.equal(picked,1);
      assert.equal(h.winner(r,{...r}),0);
      assert(!h.valid({...r,marks:masks}));
    }
  }
});

test('相扑 · 架招接住冲掌，扑空时无法防守，双人镜像输入对称', () => {
  const {PaperDuel:d} = game('paper-sumo','sumo');
  for (let side=0;side<2;side++) {
    for(const late of [false,true]){
      const s=d.create(7,true,31);
      s.f[0].x=-114;s.f[1].x=114;
      d.step(s,4<<side);
      assert(d.parrying(s.f[side]));
      if(late)for(let i=0;i<31;i++)d.step(s);
      assert.equal(d.exposed(s.f[side]),late);
      d.step(s,1<<(1-side));
      for(let i=0;i<20;i++)d.step(s);
      const hit=s.events.find(e=>e.kind==='smash');
      assert.equal(hit.i,late?1-side:side);
      assert.equal(hit.counter,!late);
    }
  }
  const s=d.create(7,true,79);
  for(let i=0;i<320;i++){
    d.step(s,i%91===0?12:i%91===73?3:0);
    assert(Math.abs(s.f[0].x+s.f[1].x)<1e-6);
  }
});

test('地鼠 · 回弹果必须先接绿，选择留守续连击或折返换双份，读档后同样结算', () => {
  const {MoleRun:m} = game('mole-mallet','engine');
  for (const speed of [0,1,2]) {
    const s=m.create({mode:'practice',level:0,speed,clock:0},55);
    m.start(s);
    for(let i=0;i<4500&&!m.returning(s);i++){
      if(s.phase==='lock' && s.pos===s.anchor)m.tap(s,s.anchor===1?s.target:1);
      if(s.phase==='fly' && !s.move && s.pos!==s.target)m.tap(s,s.target);
      m.tick(s,1/60);
    }
    assert(m.returning(s));
    const other=m.restore(JSON.parse(JSON.stringify(s)));
    assert(other && m.returning(other));
    const early={...s,t:s.flight-.02,pos:s.anchor};
    m.tick(early,.05);
    assert.equal(early.result,'miss');
    m.tap(other,s.anchor);
    m.tick(s,.6);m.tick(other,.6);
    assert.equal(s.result,'catch');
    assert(s.combo>0);
    assert.equal(other.result,'double');
    assert.equal(other.total,s.total+1);
    assert.equal(other.combo,0);
  }
});

test('斗牛 · 金区让下一趟能调换起点，不能重收铃或找回冲锋次数', () => {
  const r = require('../games/bunny-rodeo/rules.js'), s=r.levels[0];
  const shot = r.aim(s.origin,[480,141]);
  const gold = r.result(s,shot,true,shot.distance-88);
  assert.equal(gold.bells.length,1);
  assert.equal(gold.left,2);
  assert.equal(r.swap(gold).origin,s.origin);
  assert.deepEqual(r.swap(r.swap(gold)),gold);
  assert(!r.result(s,shot,true,shot.distance-112).alternate);
  assert(!r.result(s,shot,false,shot.distance-88).alternate);
  assert(!r.result(gold,r.aim(gold.origin,[210,423]),true).alternate);
});

test('水豚 · 弹簧接力的解法绝不连踩板端，所有橘子都有可行路线', () => {
  const {Relay:r} = game('capy-launch','relay');
  let locks=0;
  for(let seed=1;seed<=128;seed++){
    const l=r.mix(Math.imul(seed,19130111)>>>0,true);
    let s=r.state(l),moves=[];
    assert.equal(r.advice(l,s).score,l.gates.filter(g=>g[2]).length);
    while(s.gate) {
      const {key,spot}=r.advice(l,s);
      if(s.locked){
        assert.equal(spot,0);
        assert.equal(r.state(l,moves.concat([[key,1]])),null);
        locks++;
      }
      moves.push([key,spot]);
      s=r.state(l,moves);
    }
    assert.equal(s.count,l.gates.filter(g=>g[2]).length);
  }
  assert(locks>100);
});

test('猫爪 · 同桌先手轮换不漏牌，旧局的先手固定，读牌猫只看公开信息', () => {
  const r=require('../games/paw-auction/rules.js');
  const rng=()=>.39;
  let s=r.start([9,3],true,rng);
  for(let i=0;i<9;i++){
    assert.equal(r.orangeTurn(s,0),i%2===1);
    assert.equal(r.orangeTurn(s,2),i%2===0);
    assert.equal(r.orangeTurn({...s,relay:undefined},0),false);
    s=r.reveal(s,i+1,9-i,rng);
  }
  assert.equal(s.score[0]+s.score[1],45);
  s=r.start([7,3],false,rng);
  while(s.a.length){
    const x=r.commit({...s,sel:1,secret:2},rng);
    assert.equal(x.bid,r.commit({...s,sel:7,secret:6},rng).bid);
    s=r.reveal(s,s.a[0],null,rng);
  }
  assert.equal(s.score[0]+s.score[1],28);
});

test('老鹰抓小鸡 · 冲刺后的恢复、假扑和真扑分别处理', () => {
  const {Chase:c}=game('eagle-chicks','flight');
  const f=new c.Flight('drill',0,false,713,1);
  assert.equal(f.dash(),false);
  f.start();assert(f.dash());assert(!f.dash());assert(f.pace>c.SPEED);
  for(let i=0;i<28;i++)f.tick();
  assert(f.pace<c.SPEED);
  for(let i=0;i<42;i++)f.tick();
  assert.equal(f.pace,c.SPEED);
  f.fake=true;f.setPhase('bait',.01);
  f.tick();f.tick();assert.equal(f.phase,'feint');
  for(let i=0;i<112;i++)f.tick();
  assert(!f.dash(),'假扑不会重置冲刺');
  f.plan();assert(f.dash());
  const eagle=new c.Flight('eagle',5);eagle.start();assert(!eagle.dash());
});

test('接球预判 · 30 个物理步的预测与相同操作一致，预演不改变本局和随机掉落', () => {
  const {ConePhysics:r}=game('wobble-cone','engine');
  for(const dir of [-1,0,1]) for(const slow of [true,false]){
    const s=r.fresh(0,false,slow);
    r.move(s,s.lane);
    while(!s.k&&s.phase==='fall')r.step(s);
    assert.equal(s.k,1);
    r.move(s,s.lane);
    const before=JSON.stringify(s);
    const predicted=r.forecast(s,dir);
    assert.equal(JSON.stringify(s),before);
    for(let n=0;n<30;n++)r.step(s,dir);
    assert(Math.abs(predicted.x-r.tip(s))<1e-8);
    s.time=s.duration-r.STEP/2;
    s.endless=true;
    const last = JSON.stringify(s);
    const p=r.forecast(s);
    assert.equal(JSON.stringify(s),last);
    assert(Number.isFinite(p.x));
  }
});

test('抓石子儿 · 单帧快速划过多颗按路径顺序取石，不能重复拿或多拿', () => {
  const {Pebbles:r}=game('five-pebbles','round');
  const disks=[{i:0,x:150,y:101,r:20},{i:1,x:110,y:100,r:18},{i:2,x:40,y:122,r:17},{i:3,x:210,y:98,r:17}];
  const a={x:0,y:100},b={x:251,y:100};
  assert.deepEqual([...r.crossed(a,b,disks)],[1,0,3]);
  assert.deepEqual([...r.crossed(b,a,disks)],[3,0,1]);
  const book=r.newBook(1);
  r.press(book);
  assert.equal(r.take(book,1),'pick');
  assert.equal(r.take(book,1),undefined);
  assert.equal(r.take(book,0),'pick');
  assert.equal(r.take(book,3),'extra');
  assert.equal(book.tour.phase,'miss');
});

test('盒里还有盒 · 联动锁盘反向带动，已开面锁止，重新挑战仍可按锁链次序解完', () => {
  const source=fs.readFileSync(path.join(__dirname,'../games/nested-locks/play.js'),'utf8');
  const api={
    s:{},data:{},L:0,T:0,floor:Math.floor,min:Math.min,
    random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);},
    shuffle(arr,rng){for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;},
    seq:n=>Array.from({length:n},(_,i)=>i),near:(x,y,a,b,r)=>Math.hypot(x-a,y-b)<r,
    save(){},tell(){},flash(){},mount(g){api.g=g;},end(ok){api.won=ok;}
  };
  vm.runInNewContext(source,api);
  for(let level=0;level<12;level++){
    api.L=level;const patterns=new Set();
    for(let i=0;i<10;i++){
      const {g}=api;api.s={};api.won=false;g.init();
      if(api.s.gears)g.act('shuffle');
      assert(!api.s.gears);g.act('shuffle');
      const {s}=api;assert(s.gears);
      patterns.add(s.code.join());
      const neighbour = (s.face+s.direction+3)%3;
      const before = s.d[neighbour];
      g.down(206,218);
      assert.equal(s.d[neighbour],(before+s.n-1)%s.n);
      for(let k=0;k<3;k++){
        const face=s.chain.findIndex((lock,i)=>!s.done[i]&&(lock<0||s.done[lock]));
        assert(face>=0);
        while(s.face!==face)g.act('right');
        for(let taps=0;taps<s.n&&s.d[face]!==s.code[face];taps++)g.down(206,218);
        g.down(130,342);g.up(288,342);
        assert(s.done[face]);
        s.done.forEach((v,j)=>{if(v)assert.equal(s.d[j],s.code[j]);});
      }
      for(const key of s.order)g.down(130+80*key,352);
      assert(api.won);
    }
    assert(patterns.size>=2);
  }
});
