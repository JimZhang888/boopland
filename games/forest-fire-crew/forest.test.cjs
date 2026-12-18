const F=require('./forest'),assert=require('node:assert/strict'),test=require('node:test'),paths=require('./routes.json');
test('All twenty-four fires threaten the park if ignored. Each admits a three-star response.',()=>{
 for(let i=0;i<24;i++){
  let s=F.start(i),idle=s;
  while(!idle.over)idle=F.next(idle);
  assert.equal(idle.over,'loss','idle '+i);
  for(const [tool,p] of paths[i]){
    const snap=JSON.stringify(s);
    const n=tool==='end'?F.next(s):F.act(s,tool,p);
    assert.equal(JSON.stringify(s),snap);
    assert.ok(n&&n.used<=2&&n.water>=0&&n.planes>=0);
    if(tool==='end')assert.deepEqual(n.hot.flatMap((h,i)=>!s.hot[i]&&h?[i]:[]).sort(),F.forecast(s).sort());
    s=n;
  }
  assert.equal(F.result(s).stars,3,'stars '+i);
 }
});
test('No wrapped wind, no double rescue or extra turn after a plane',()=>{
 for(let i=0;i<64;i++){
  const s=F.start(8);
  s.hot.fill(0);s.map.fill('tree');s.hot[i]=2;s.weather[0]={dir:0};
  assert.deepEqual(F.forecast(s),i%8===7?[]:[i+1]);
 }
 const s=F.start(17),deer=s.map.indexOf('deer'),hot=s.hot.findIndex(Boolean);
 assert.equal(F.act(s,'line',hot),null);
 const a=F.act(s,'rescue',deer);
 assert.equal(a.saved,1);assert.equal(F.act(a,'rescue',deer),null);assert.equal(F.act(a,'plane',hot),null);
 const b=F.act(s,'plane',hot);
 assert.equal(b.used,2);assert.equal(F.act(b,'truck',hot),null);
});
test('192 orientations remain playable with matching winds and targets',()=>{
 for(let i=0;i<24;i++){
  assert.deepEqual(F.guide(i),paths[i]);
  for(let v=0;v<8;v++){
   let s=F.mission(i,v);
   for(const [t,p] of F.guide(i,v)){
    assert.ok(!s.over);
    s=t==='end'?F.next(s):F.act(s,t,p);
   }
   assert.equal(F.result(s).stars,3);
  }
 }
});
test('Wind, flank spread, pre-watering and rain match the forecast',()=>{
  const s=F.start(16);
  s.map.fill('tree');s.hot.fill(0);s.hot[27]=2;
  s.weather[0]={dir:0,strong:true,rain:false};
  assert.deepEqual(F.forecast(s),[28,29]);
  for(const k of ['gap','water','rock']){
    s.map[28]=k;
    assert.deepEqual(F.forecast(s),[]);
  }
  s.map[28]='home';
  assert.equal(F.next(s).over,'loss');
  const wet=F.act(s,'truck',28);
  assert.equal(wet.wet[28],2);
  assert.deepEqual(F.forecast(wet),[]);
  assert.equal(F.next(wet).wet[28],1);
  s.hot[27]=1;
  assert.deepEqual(F.forecast(s),[28,29,35,19]);
  s.weather[0].rain=true;
  assert.deepEqual(F.forecast(s),[]);
  assert.equal(F.next(s).over,'win');
});
test('A saved deer survives a fire in its former tile. A lost deer costs the second star.',()=>{
  const s=F.start(0);
  s.hot.fill(0);s.hot[27]=2;
  s.map[s.map.indexOf('deer')]='grass';
  s.map[28]='deer';
  const evacuate=F.act(s,'rescue',28);
  const kept=F.next(evacuate),missed=F.next(s);
  assert.equal(kept.hot[28],1);
  assert.equal(kept.lost,0);
  assert.equal(missed.lost,1);
  const finish=n=>F.act(F.act(n,'truck',27),'truck',28);
  assert.equal(F.result(finish(kept)).stars,3);
  assert.equal(F.result(finish(missed)).stars,1);
});
