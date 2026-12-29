// Run with node verify.cjs. The browser game itself has no build step.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const read = name => readFileSync(join(__dirname,name),'utf8');
const Show = vm.runInNewContext(read('show.js')+'\nShow');
const advance = (g,s) => {
  while(s>0){
    const dt=Math.min(s,1/120);
    g.step(dt);
    s-=dt;
  }
};

function hit(g,offset=0,flip=false){
  const low=g.next.type==='h';
  if(g.kind===3){
    for(let n=0;!g.swing.forward||g.swing.reach<g.next.at-g.x+offset;n++){
      assert(n<350);advance(g,1/120);
    }
    g.press();g.release();advance(g,.4);
    if(flip){g.press();g.release()}
    advance(g,.5);
  }else if(g.kind===2){
    g.press();
    for(let n=0;g.aim<g.ballX(g.index)-g.x+offset;n++){
      assert(n<120,'target reachable in the first sweep');
      advance(g,1/120);
    }
    g.release();
    advance(g,.78);
  }else{
    advance(g,g.next.at-g.time-.43+offset);
    g.press(low);
    advance(g,(g.next.type==='t'?.82:.45)-offset);
    g.release(low);
  }
}

for(const id of Show.order){
  const g=new Show(id,()=>{});
  for(let i=0;i<g.count;i++){
    hit(g);
    assert.equal(g.index,i+1);
  }
  assert.equal(g.stars,3);
  assert.equal(g.status,'win');
  assert.equal(g.points,[1575,2300,3100][g.round]);
  g.bow(1);
  assert.equal(g.air,0);
}
for(let id=0;id<3;id++){
  const g=new Show(id,()=>{});
  hit(g);
  hit(g,id===2?24:.18);
  assert.equal(g.points,300);
  assert.equal(g.combo,0);
  for(let i=1;i<=3;i++){
    if(id===2){g.press();g.release()}
    advance(g,3);
    assert.equal(g.points,300);
    assert.equal(g.index,2);
    assert.equal(g.lives,3-i);
    assert.equal(g.status,i===3?'over':'miss');
    if(i<3)g.reset();
  }
}
const twin=new Show(3,()=>{});
hit(twin);hit(twin);
advance(twin,twin.next.at-twin.time-.43);
twin.press();advance(twin,.08);twin.release();advance(twin,.8);
assert.equal(twin.status,'miss');
assert.equal(twin.index,2);
twin.reset();hit(twin);
assert.equal(twin.index,3);

const artist=new Show(9,()=>{});
artist.press();assert.equal(artist.flying,false);
hit(artist,0,true);
assert.equal(artist.points,275);
assert.equal(artist.flips,1);
advance(artist,1.02);artist.press();advance(artist,.92);
assert.equal(artist.status,'miss');
artist.reset();hit(artist);
assert.equal(artist.points,475);
for(let i=1;i<=160;i++){
  const g=new Show(Show.encoreLevel(i),()=>{},i);
  for(let n=0;n<6;n++)hit(g,0,true);
  assert.equal(g.status,'win');
  assert.equal(g.stars,3);
  assert.equal(g.points,g.kind===3?2025:1575);
}
const paused=new Show(2,()=>{});
paused.press();advance(paused,1.2);
assert(paused.aim<398);
assert.equal(paused.index,0);

let translations;
vm.runInNewContext(read('words.js'),{
  BooplandI18n:{register:(_,catalog)=>{translations=catalog}}
});
assert.deepEqual(Object.keys(translations).sort(), [
  'zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'
].sort());
for(const dict of Object.values(translations)){
  for(const key of Object.keys(translations.en))assert(dict[key]?.length,key);
}
console.log('Paper Circus checks passed');
