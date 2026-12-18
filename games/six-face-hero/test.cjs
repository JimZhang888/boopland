// node test.cjs [sample count]
const assert=require('node:assert/strict');
const S=require('./engine.js');
const {family:f,form:m}=S;
const weights=[
  [7,4,4,8,3,4], // blades
  [5,8,5,5,7,4], // ward
  [5,4,8,6,6,4], // drain
  [5,5,4,5,4,9], // winds
  [6,6,6,6,6,6], // adaptive
];
function decide(s,style=4){
  const w=weights[style]||weights[4];
  if(s.phase==='battle'){
    const p=S.forecast(s);
    if(style===5||!s.rolls||p.kill||p.gain-p.taken>=2&&p.dealt>=10)return ['play'];
    const hold=s.dice.map(i=>{
      const id=s.deck[i],k=f(id);
      return k===5||k===0||k===3&&style!==1||k===1&&p.taken>0&&p.kind!==3||
      k===2&&style===2||k===4&&s.hp<=26&&p.kind!==5||m(id)===5||m(id)===8&&s.hp<=20;
    });
    if(hold.every(Boolean)&&s.dice.some(k=>f(s.deck[k])===5)){const j=s.dice.findIndex(k=>f(s.deck[k])!==5);hold[j<0?0:j]=false}
    if(hold.every(Boolean))return ['play'];
    const j=hold.findIndex((v,i)=>s.held[i]!==v);
    return j<0?['reroll']:['hold',j];
  }
  const score=id=>w[f(id)]+[0,3,3,2,1,4,3,3,3,2,2][m(id)];
  const best=(arr,fn)=>arr.map(fn).reduce((a,v,i,x)=>v>x[a]?i:a,0);
  if(s.phase==='face'||s.phase==='relic') {
    if(!s.loot.length||s.hp<12&&s.phase==='face')return ['take',-1];
    return ['take',best(s.loot,id=>s.phase==='face'?score(id):s.deck.filter(i=>f(i)===f(id)).length*4+w[f(id)])];
  }
  if(s.phase==='forge'){
    if(s.bag.length){
      const i=best(s.deck,id=>-score(id)),j=best(s.bag,score);
      if(score(s.deck[i])<score(s.bag[j]))return ['swap',i,j];
    }
    return ['next',+(s.stage%3!==2&&s.hp>=28&&s.stage<8&&style!==1&&style!==5)];
  }
}
function run(seed,style,mode=0){
  const s=S.create(seed,mode);
  for(let step=0;step<3000;step++){
    const a=decide(s,style);
    if(!a)return s;
    const [action,...args]=a;
    assert(S[action](s,...args));
    if(seed<10)assert(S.valid(s));
  }
  throw Error('loop');
}
function unit(){
  const s=S.create(42);
  const p=S.forecast(s);
  assert.equal(p.taken,0);
  assert.equal(p.dealt,14);
  S.hold(s,0);
  S.reroll(s);S.reroll(s);
  assert.equal(s.dice[0],0);
  assert(!S.reroll(s));
  for(const k of S.range(3))s.held[k]=true;
  s.rolls=1;
  assert(!S.reroll(s));
  s.held.fill(false);
  s.rolls=0;
  s.dice=[5,5,5];s.enemy=5000;
  S.play(s);
  assert.equal(s.rolls,3);
  for(const i of S.range(3))assert(S.reroll(s));
  assert(!S.reroll(s));
  const all=S.create(52);
  all.hp=12; all.turn=3; all.foe=6; all.stage=7;
  for(const id of S.range(66)){
    all.deck[0]=id;
    all.dice=[0,0,4];
    for(const used of [0,2]){
      all.used=used;
      const a=S.forecast(all);
      assert(a.dealt>=0&&a.left<=40);
    }
  }
  for(const id of S.range(36)){
    all.relics=[id];all.turn=1;all.deck=S.range(6);
    all.dice=[f(id),(f(id)+1)%6,(f(id)+2)%6];
    assert.deepEqual(S.forecast(all).active,[id]);
  }
  const b=S.create(1);
  b.enemy=1;S.play(b);
  assert(!S.play(b)&&!S.take(b,3));
  S.take(b,0);
  const deck=b.deck.slice();
  assert(!S.take(b,0)&&S.swap(b,2,0)&&S.swap(b,2,0));
  assert.deepEqual(b.deck,deck);
  assert(S.next(b,1)&&!S.swap(b,1,0)&&!S.next(b,0));
  assert.deepEqual(run(20261219,3,1),run(20261219,3,1));
}
if(require.main===module){
  unit();
  const n=Number(process.argv[2]||500);
  for(const [style,name] of ['blade','ward','drain','wind','flex','no-roll'].entries()){
    const runs=S.range(n).map(i=>run(i+1,style));
    const wins=runs.filter(s=>s.phase==='win');
    const avg=key=>(runs.reduce((sum,r)=>sum+r[key],0)/n).toFixed(2);
    console.log(name,wins.length+'/'+n,avg('wins'),avg('turns'),wins[0]?.seed,wins[0]?.deck.join('-'),runs.find(s=>s.phase==='loss')?.seed);
  }
  const endless=S.range(n).map(i=>run(i+1,4,2));
  console.log('endless',Math.max(...endless.map(r=>r.wins)));
}
module.exports={decide,run};

