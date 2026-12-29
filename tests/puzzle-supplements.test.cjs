'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=(slug,file)=>fs.readFileSync(path.join(__dirname,'..','games',slug,file),'utf8');
const array=(slug,file,name)=>JSON.parse(vm.runInNewContext(read(slug,file)+'\nJSON.stringify('+name+');'));

// Count moves with a graph walk independent of the shortest-path formulas.
function distances(initial,transitions){
  const key=h=>h.join(),d=new Map([[key(initial),0]]),queue=[initial];
  for(const h of queue)for(const next of transitions(h)){
    const k=key(next);
    if(d.has(k))continue;
    d.set(k,d.get(key(h))+1);queue.push(next);
  }
  return d;
}

test('撕条河 · 连环册的 144 张图互异且各有一解，单步、指引和最少步相符',()=>{
  const slug='river-ribbon',R=require('../games/'+slug+'/rules.js');
  const layout=l=>JSON.stringify([l.h,l.b,l.g].map(a=>a.slice().sort()));
  const seen=new Set(array(slug,'levels.js','riverLevels').map(layout));
  const pages=array(slug,'linked.js','linkedLevels');
  assert.equal(pages.length,144);
  const graphs=new Map();
  for(const l of pages){
    assert(!seen.has(layout(l)));seen.add(layout(l));
    const n=l.start.length-1;
    const all=R.all(n,l.flip);
    assert.deepEqual(all.filter(s=>R.check(l,s).ok),[l.answer]);
    const origin=Array(n).fill(1).concat(0),code=n+'-'+l.flip;
    // The linked grid is periodic in every coordinate. All target offsets
    // share one graph of translations from a fixed origin, including flips.
    if(!graphs.has(code)){
      graphs.set(code,distances(origin,function*(a){
        for(let i=0;i<n;i++)for(let x=1;x<=5;x++){
          const b=a.slice();b[i]=x;
          if(i+1<n)b[i+1]=(a[i+1]+4+x-a[i])%5+1;
          assert.deepEqual(R.slide(a,i,x,true),b);
          yield b;
        }
        if(l.flip){const b=a.slice();b[n]^=1;yield b}
      }));
    }
    const d=graphs.get(code);assert.equal(d.size,all.length);
    for(const s of all)assert.equal(R.linkedMoves(origin,s),d.get(s.join()));
    const offset=l.answer.map((x,i)=>i===n?x^l.start[i]:1+(5+x-l.start[i])%5);
    assert.equal(d.get(offset.join()),l.par);
    let h=l.start,moves=0;
    while(h.some((x,i)=>x!==l.answer[i])){
      const i=h.findIndex((x,i)=>x!==l.answer[i]);
      const next=R.slide(h,i,l.answer[i],true);
      assert.equal(R.linkedMoves(h,next),1);h=next;
      assert(++moves<=l.par);
    }
    assert.equal(moves,l.par);
  }
});

test('给楼下留点阳光 · 邻里册的 144 张愿望表均可逐日完成，提示从不跨楼，目标步数可达',()=>{
  const slug='sunlit-neighbors',S=require('../games/'+slug+'/rules.js');
  const wishes=l=>JSON.stringify([l.start.length,S.total(l.start),l.days]);
  const seen=new Set(array(slug,'levels.js','streetLevels').map(wishes));
  const pages=array(slug,'adjacent.js','adjacentLevels');
  assert.equal(pages.length,144);
  for(const l of pages){
    assert(!seen.has(wishes(l)));seen.add(wishes(l));assert.equal(l.adjacent,true);
    const moves=function*(h){
      for(let i=0;i<h.length;i++)for(const j of [i-1,i+1]){
        if(!h[i]||j<0||j>=h.length||h[j]===l.max)continue;
        const b=h.slice();b[i]--;b[j]++;yield b;
      }
    };
    const d=distances(l.start,moves),all=S.splits(l.start.length,l.max,S.total(l.start));
    assert.equal(d.size,all.length);
    for(const h of all)assert.equal(S.distance(l,h,l.start),d.get(h.join()));
    const plans=S.futures(l);
    let viable;
    for(let day=l.days.length-1;day>=0;day--){
      const today=all.filter(h=>S.possible(h,l.days[day])&&(!viable||Array.from(moves(h)).some(v=>viable.has(v.join()))));
      assert(today.length);assert.deepEqual(plans[day],today);viable=new Set(today.map(h=>h.join()));
    }
    assert.equal(l.par,Math.min(...plans[0].map(h=>d.get(h.join())))+l.days.length-1);
    const current=l.start.slice();
    let cost=0;
    for(const [day,choices] of plans.entries()){
      const dist=h=>S.adjacentSteps(current,h);
      const goal=choices.filter(h=>!day||dist(h)===1).sort((a,b)=>dist(a)-dist(b))[0];
      assert(goal);
      while(dist(goal)){
        const before=dist(goal),{from,to}=S.nextLift(l,current,goal);
        assert.equal(Math.abs(from-to),1);assert(current[from]>0&&current[to]<l.max);
        current[from]--;current[to]++;cost++;
        assert.equal(dist(goal),before-1);
      }
      assert(S.possible(current,l.days[day]));
    }
    assert.equal(cost,l.par);
  }
});

test('整条街 · 封街改拍的三十场各有一解，封路会排除捷径，原方案全部失效',()=>{
  const {scripts,detours,take,choice,solutions,hint}=vm.runInNewContext(read('street-standin','script.js')+'\nStreetShow;');
  assert.equal(detours.length,30);
  for(const [i,scene] of detours.entries()){
    const valid=solutions(scene);
    assert.equal(valid.length,1);
    assert(solutions(scripts[i]).every(plan=>take(scene,plan).fail));
    assert(solutions({...scene,closed:-1}).length>1);
    for(let p=0;p<scene.limit;p++){
      const result=take(scene,p);
      const closed=(p&choice(scene.closed))!==0;
      const open=take({...scene,closed:-1},p);
      assert.equal(Boolean(result.fail),closed||Boolean(open.fail));
      if(p===valid[0]){assert.equal(hint(scene,p),null);continue}
      const h=hint(scene,p),bit=choice(h.i,h.hat);
      assert.notEqual((p^valid[0])&bit,0);
      assert.equal(h.on,!!(valid[0]&bit));
    }
  }
});

test('一颗种子 · 36 道轮作题都需要更换最优种法，回退和提示也遵守休耕',()=>{
  const S=require('../games/double-sprout/engine.js');
  const {rotation}=require('../games/double-sprout/levels.js');
  assert.equal(new Set(rotation).size,36);
  for(const source of rotation){
    const plain=S.parse(source),l={...plain,rotation:true},result=S.solve(l);
    let best=-1,count=0,ways=0;
    function visit(field,path,score){
      if(path.length===plain.seeds.length){
        count++;
        if(score>best){best=score;ways=0}
        if(score===best)ways++;
        return;
      }
      for(let i=0;i<4;i++){
        if(Number(path.at(-1))===i+1)continue;
        const m=S.grow(field,plain.seeds[path.length],i);
        if(!m.blocked)visit(m.field,path+(i+1),score+m.gain);
      }
    }
    visit(plain.field,'',0);
    assert.equal(ways,1);assert(count>=2);assert(best<S.solve(plain).best);
    assert.equal(result.best,best);assert.equal(result.ways,ways);assert.equal(result.count,count);
    for(let i=1;i<l.seeds.length;i++){
      const path=result.route.slice(0,i),run=S.replay(l,path);
      const rest=run.moves[+path.at(-1)-1];
      assert.equal(rest.blocked,4);assert.equal(rest.field,run.field);assert.equal(rest.gain,0);
      assert.equal(S.replay(l,path+path.at(-1)),null);
      const hint=S.branch(l,run,best);
      assert.equal(hint.rewind,0);assert.equal(hint.plot+1,+result.route[i]);
    }
  }
});

test('松手，收剑 · 24 阵用同一把剑先穿环再破盾，回拨、存档和不同采样密度都保留判定',()=>{
  const E=require('../games/sword-gather/engine.js');
  const levels=vm.runInNewContext(read('sword-gather','rings.js')+'\nwindow.GatherRings;',{window:{}});
  assert.equal(levels.length,24);
  assert.equal(new Set(levels.map(l=>JSON.stringify(l.posts))).size,24);
  for(const [i,l] of levels.entries()){
    assert.equal(l.rings.length,i<8?1:2);
    assert.equal(new Set(l.rings.map(r=>r[2])).size,l.rings.length);
    for(const parts of [1,5,39,800]){
      const s=E.begin(l);
      for(let k=1;k<l.route.length;k++){
        for(let n=1;n<=parts;n++)E.advance(s,E.mix(l.route[k-1],l.route[k],n/parts));
      }
      assert.equal(s.crash,-1);assert(s.d<=l.par);
      const f=E.forecast(s);
      assert.equal(f.reason,'');
      for(const r of l.rings)assert(f.hits[r[2]].some(hit=>hit.through<hit.t));
      const saved=E.pack(s,80);
      const restored=E.unpack(l,JSON.parse(JSON.stringify(saved)));
      assert(restored);assert.equal(E.forecast(E.cursor(restored,s.d)).reason,'');
    }
  }
  const level={posts:[[240,130]],rings:[[140,130,0]],lamps:[]};
  const test=(swords,hero)=>E.forecast({level,swords,hero,d:100,crash:-1,count:swords.length});
  assert.equal(test([[30,130]],[430,130]).reason,'');
  assert.equal(test([[430,130]],[30,130]).reason,'shield');
  // The first blade passes through the ring, while the second hits the post.
  const separate=test([[30,60],[230,35]],[250,200]);
  assert.equal(separate.reason,'shield');assert.equal(separate.caught,0);
});
