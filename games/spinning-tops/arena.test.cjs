const M=require('./arena'),test=require('node:test'),assert=require('node:assert/strict');
function simulate(i,level,mode){
 const g=M.start({level,seed:i,type:i%4,angle:-1.57+.6*Math.sin(i),power:1});
 const {a,b}=g;
 while(g.winner===null){
   if(mode&&g.tick%20===0&&(mode!==2||Math.hypot(a.x-b.x,a.y-b.y)<.63))M.boost(g,0,b.x-a.x+b.vx*.2,b.y-a.y+b.vy*.2);
   M.step(g);
   assert(Math.hypot(a.x-b.x,a.y-b.y)>M.tops[a.type].r+M.tops[b.type].r-.002);
   for(const p of [a,b]){
    assert(Math.hypot(p.x,p.y)+M.tops[p.type].r<1.000001);
    assert(p.spin>=0&&p.spin<=100);
   }
 }
 return g;
}
test('All 8 opponents can be beaten and the last opponents punish passive launches',()=>{
 for(let l=0;l<8;l++){
  let results=[];
  for(let m=0;m<3;m++){
    let wins=0;for(let j=0;j<100;j++)wins+=Number(simulate(j,l,m).winner===0);
    results.push(wins);
  }
  console.log('arena',l+1,'idle / press / timed (per 100)',...results);
  assert(results[2]>results[0]&&results[1]>0);
  if(l>=5)assert(results[1]<95&&results[2]<99);
 }
});
test('Dashes have a cooldown, replays are deterministic, no post-game hits',()=>{
 const g=M.start();
 assert(!M.boost(g,0,0,0));assert(M.boost(g,0,.25,1));
 assert(!M.boost(g,0,1,-1));
 const one=simulate(13,7,2),two=simulate(13,7,2);
 M.step(one);assert(!M.boost(one,1,0,1));assert.deepEqual(one,two);
});
test('Simultaneous losses, four bowls and coincident centres',()=>{
 const g=M.start();g.a.spin=g.b.spin=.0001;M.step(g);assert.equal(g.winner,2);
 assert.equal(new Set(M.bowls.map((b,i)=>JSON.stringify(M.incline(i,.7,.1)))).size,4);
 const h=M.start();h.a.x=h.b.x=0;h.a.y=h.b.y=0;h.a.vx=h.b.vx=h.a.vy=h.b.vy=0;
 M.step(h);assert(h.a.x<h.b.x);
});
test('Cooldown boundary, bracing and pivot trade-offs',()=>{
  const g=M.start();
  M.boost(g,0,1,0);
  g.tick=167;assert.equal(M.boost(g,0,1,0),false);
  g.tick=168;assert.equal(M.boost(g,0,1,0),true);
  g.tick=336;g.a.spin=6;assert.equal(M.boost(g,0,1,0),false);
  function clash(tick,balance){
    const h=M.start({balance});
    h.tick=tick;h.nextAI=10;h.a.ready=1.4;
    Object.assign(h.a,{x:-.114,y:0,vx:1,vy:0,spin:100});
    Object.assign(h.b,{x:.114,y:0,vx:-1,vy:0,spin:100});
    M.step(h);return h;
  }
  const inside=clash(50,0),outside=clash(51,0);
  assert(inside.a.spin>outside.a.spin&&inside.b.spin<outside.b.spin);
  assert(clash(51,1).a.tilt>clash(51,-1).a.tilt);
  const hi=M.start({balance:1}),lo=M.start({balance:-1});
  for(const h of [hi,lo])M.boost(h,0,1,0);
  assert(hi.a.vx>lo.a.vx);
});
test('Translations have all eight entries and match the catalogue',()=>{
  const vm=require('node:vm'),fs=require('node:fs'),cat=require('./catalog-entry.json');
  let rows;
  vm.runInNewContext(fs.readFileSync(require.resolve('./words.js'),'utf8'),{BooplandI18n:{register:(scope,dict)=>{rows=dict}}});
  assert.equal(Object.keys(rows).length,14);
  for(const [lang,row] of Object.entries(rows)){
    for(const [id,v] of Object.entries(row))assert(v,lang+' '+id);
    assert.equal(row.title,lang==='zh-CN'?cat.title:cat.locales[lang].title);
  }
});
