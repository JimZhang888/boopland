const w=require('./engine.js'),assert=require('node:assert/strict'),test=require('node:test');
const solutions=[
  [[36,24,39],[43,45,46]],
  [[36,31,39],[29,10,31],[29,38,45],[43,45,46]],
  [[22,38,40],[22,38,24],[25,38,18],[22,45,24],[22,45,24],[22,45,24],[22,45,24],[26,45,24]],
  [[29,45,31],[31,47,24],[31,45,40],[33,45,48]],
  [[45,38,39],[45,39,32],[38,25,24],[45,23,40],[47,39,48]],
  [[44,45,48],[23,45,34],[23,45,18],[23,45,17],[44,46,34],[46,47,48]],
  [[36,38,40],[37,38,24],[38,45,40],[40,45,47]],
  [[22,45,40],[22,45,24],[36,46,48]]
];
test('Every arena can be won with the starter trio, no unlock required',()=>{
  solutions.forEach((orders,l)=>{
    let s=w.start(l);
    for (const order of orders){
      const saved=JSON.stringify(s),enemy=w.ai(s),out=w.play(s,order,enemy);
      assert.deepEqual(out,w.play(s,order,w.ai(s)));
      assert.equal(JSON.stringify(s),saved);
      assert(out);
      for (const f of out.frames) {
        assert.equal(new Set(f.at).size,6);
        assert(f.at.every(p=>!s.rocks.includes(p)&&p>=0&&p<49));
        if(f.carrier!==-1)assert.equal(f.flag,f.at[f.carrier]);
      }
      s=out.next;
    }
    assert.equal(s.winner,0);
    assert.equal(w.play(s,s.at.slice(0,3),s.at.slice(3)),null);
  });
});
test('Order validation, hopping over a rock, carrying flag on foot',()=>{
 const s=w.start(0,['bear','frog','crab']);
 assert.equal(w.read(s,0,[29,24,33]),null);
 assert.equal(w.read(s,0,[43,38,47]),null);
 s.rocks=[38];
 assert.equal(w.read(s,0,[43,31,47]).cost,1);
 s.carrier=1;
 assert.equal(w.read(s,0,[43,31,47]),null);
 assert.equal(w.read(s,0,[43,42,47]),null);
});
test('Right of way alternates. Heavy toys win contested spaces.',()=>{
 const s=w.start();
 s.at=[43,31,47,5,17,1];
 const step=()=>w.play(s,[43,24,47],[5,24,1]).next;
 assert.equal(step().carrier,1);
 s.round=2;
 assert.equal(step().carrier,4);
 s.types[1]='bear';
 assert.equal(step().carrier,1);
});
test('Tagging an idle flag holder stops the attacker, swaps never overlap',()=>{
 const s=w.start();
 s.at=[43,31,47,5,24,1];s.carrier=4;
 for(const t of [24,31]){
   const f=w.play(s,[43,24,47],[5,t,1]).frames[0];
   assert.equal(f.steal,1);assert.deepEqual(f.at,s.at);
 }
 s.round=8;s.flag=22;s.carrier=-1;
 assert.equal(w.play(s,s.at.slice(0,3),s.at.slice(3)).next.winner,2);
});

test('An idle teammate blocks a chain, the carrier cannot be tagged after it leaves',()=>{
 const s=w.start();
 s.at=[38,31,24,5,3,1];
 const chain=w.play(s,[31,24,24],[5,3,1]).frames[0];
 assert.deepEqual(chain.at,s.at);
 assert.deepEqual(chain.hit,[0,1]);
 s.at=[43,31,47,5,24,1];s.carrier=4;
 const chase=w.play(s,[43,24,47],[5,17,1]).frames[0];
 assert.equal(chase.steal,-1);
 assert.equal(chase.at[1],24);
 assert.equal(chase.flag,17);
});

test('Moving the flag home wins immediately, otherwise the last carrier wins after beat three',()=>{
 const s=w.start();
 s.at[1]=38;s.flag=38;s.carrier=1;
 const home=w.play(s,[43,45,47],s.at.slice(3));
 assert.equal(home.frames.length,1);
 assert.equal(home.next.winner,0);
 s.round=8;
 const timed=w.play(s,s.at.slice(0,3),s.at.slice(3));
 assert.equal(timed.frames.length,3);
 assert.equal(timed.next.winner,0);
});

test('Every arena and every toy has legal red orders throughout a mixed match',()=>{
 const roster=Object.keys(w.toys);
 let seed=250;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let level=0;level<8;level++)for(let mix=0;mix<5;mix++){
   let s=w.start(level,[0,1,2].map(i=>roster[(i+mix)%5]));
   while(s.winner===null){
     const red=w.ai(s),blue=s.at.slice(0,3);
     for(let i=0;i<3;i++){
       const opts=w.options(s,i).filter(m=>m.cost+w.read(s,0,blue).cost<=w.budget);
       blue[i]=opts[Math.floor(random()*opts.length)].to;
     }
     const out=w.play(s,blue,red);
     assert(out);
     for(const f of out.frames){
       assert.equal(new Set(f.at).size,6);
       assert(f.at.every(p=>p>=0&&p<49&&!s.rocks.includes(p)));
       if(f.carrier!==-1)assert.equal(f.flag,f.at[f.carrier]);
     }
     s=out.next;
     assert(s.round<=9);
   }
 }
});

