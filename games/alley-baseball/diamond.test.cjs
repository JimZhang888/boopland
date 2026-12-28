const test=require('node:test'),assert=require('node:assert/strict'),B=require('./diamond.js');
test('Every pitch crosses the plate where the bat judges it. Six twirler challenges support both long hits and small ball.',()=>{
 for(let l=0;l<6;l++)for(const strategy of ['power','placement']){
  let s=B.start(l,27);
  while(!s.over){
   const p=B.pitch(s),v=B.position(p,p.duration);
   assert(Math.abs(v.x-p.x)+Math.abs(v.y-p.y)<1e-8);
   const time=p.duration+(strategy==='power'?0:(.185+p.duration*.038)*(p.shift*7+15)/59);
   const shot=p.strike?{x:p.x,y:p.y+(strategy==='power'?.12:-.10),time}:null;
   const a=B.play(s,shot);assert.deepEqual(a,B.play(s,shot));s=a.next;
   if(s.extra)s=B.run(s,false).next;
  }
  assert(s.runs>=B.clubs[l][4]);if(strategy==='placement')assert(s.homers===0);
  assert.equal(B.play(s,null),null);
 }
});
test('Third strike, four balls with loaded bases and two-strike fouls',()=>{
 const s=B.start();
 const f=B.play({...s,strikes:2},{x:0,y:0,time:1.86});
 assert.equal(f.event,'foul');assert.equal(f.next.strikes,2);assert.equal(f.next.outs,0);
 const out=B.play({...s,outs:2,strikes:2},null);
 assert(out.next.over);assert.equal(out.next.outs,3);
 for(let i=0;i<500;i++){
   const n={...B.start(4,i+1),bases:7,balls:3};
   if(B.pitch(n).strike)continue;
   const w=B.play(n,null);assert.equal(w.event,'walk');assert.equal(w.next.runs,1);assert.equal(w.next.bases,7);return;
 }
 assert.fail('missing pitch outside zone');
});
test('One runner advances at most once, each plate appearance conserves runs and outs',()=>{
 for(let mask=0;mask<8;mask++){
  const s={...B.start(),bases:mask};
  for(let k=-18;k<=18;k++){
   const a=B.play(s,{time:1.65+k/100,x:0,y:.04}).next;
   assert.equal(B.pop(mask)+1,B.pop(a.bases)+a.runs+a.outs+Number(a.strikes+a.balls>0));
   if(a.extra){
    assert.equal(B.play(a,null),null);
    for(let choice of [true,false]){
     const r=B.run(a,choice).next;assert.equal(B.run(r,true),null);
     assert.equal(B.pop(mask)+1,B.pop(r.bases)+r.runs+r.outs);
    }
   }
  }
 }
});
test('Taking every pitch and blindly hitting the middle are not universal wins',()=>{
 for(const aim of [0,1])for(let i=0;i<6;i++){
  let s=B.start(i);
  while(!s.over){
    s=B.play(s,aim?{x:0,y:0,time:1.25}:null).next;
    if(s.extra)s=B.run(s,false).next;
  }
  assert(s.runs<B.clubs[i][4]);
 }
});

test('Ten-pitch practice always completes, including strikeouts, with no forced end at three outs',()=>{
 for(let level=0;level<6;level++){
  let s=B.start(level,0,'practice');
  for(let n=0;n<10;n++){
   assert.equal(s.over,false);assert.equal(B.pitch(s).strike,true);
   s=B.play(s,null).next;
  }
  assert.equal(s.outs,3);assert.equal(s.over,true);assert.equal(B.pitch(s),null);
 }
});
test('The same opening pitch allows power or a shorter hit. Running twice helps four singles win without power.',()=>{
 let s=B.start(),p=B.pitch(s);
 assert.equal(B.play(s,{x:p.x,y:p.y,time:p.duration}).event,'homer');
 for(let i=0;i<4;i++){
  p=B.pitch(s);
  const a=B.play(s,{x:p.x,y:p.y-.26,time:p.duration});
  assert.equal(a.event,'hit');assert.equal(a.hit.bases,1);
  s=a.next;
  const result=B.run(s,i===0||i===2);s=result.next;
  assert.equal(result.event,i%2?'hold':'safe');
 }
 assert.equal(s.runs,2);assert.equal(s.homers,0);
});
test('Optional extra base can score the final run or make the final out, never both',()=>{
 const s={...B.start(),outs:2,bases:5,extra:{from:4,chance:50,roll:.49}};
 const safe=B.run(s,true),out=B.run({...s,extra:{...s.extra,roll:.50}},true),hold=B.run(s,false);
 assert.equal(safe.event,'safe');assert.equal(safe.next.runs,1);assert.equal(safe.next.outs,2);
 assert.equal(out.event,'tagged');assert.equal(out.next.runs,0);assert.equal(out.next.over,true);
 assert.equal(hold.next.bases,5);assert.equal(hold.next.over,false);
});
test('UI dictionary has one nonempty value per language with all the same interpolation fields',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const data=fs.readFileSync(path.join(__dirname,'words.js'),'utf8').split('const rows=`')[1].split('`;')[0],keys=new Set();
 for(const line of data.split(/\r?\n/)){
  const [k,...values]=line.split('|');
  assert(!keys.has(k));keys.add(k);assert.equal(values.length,14);
  for(const value of values){
   assert(value.trim());
   assert.deepEqual(value.match(/\{\w+\}/g),values[0].match(/\{\w+\}/g));
  }
 }
});
