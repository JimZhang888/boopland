const {test}=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const rng=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const rank=c=>c%13;
const value=c=>Math.min(10,1+rank(c));
const pts=cs=>cs.reduce((s,c)=>s+value(c),0);
const deck=Array.from({length:52},(_,i)=>i);

// Independent reference. Test every subset for consecutive ranks or identical
// values. A defender may add a complete subset to a meld in a single step.
function group(cards) {
  if (cards.length<3) return false;
  if (cards.every(c=>rank(c)===rank(cards[0]))) return true;
  const ordered=[...cards].sort((a,b)=>a-b);
  return ordered.every((c,i)=>c===ordered[0]+i && Math.floor(c/13)===Math.floor(ordered[0]/13));
}
function minimum(hand, targets=[]) {
  const parts=[];
  const sums=new Uint8Array(1<<hand.length);
  for(let m=1;m<sums.length;m++){
    const cards=hand.filter((_,i)=>m&(1<<i));
    sums[m]=pts(cards);
    if(group(cards))parts.push([m,0]);
    targets.forEach((target,j)=>{if(group([...target,...cards]))parts.push([m,1<<j]);});
  }
  let best=pts(hand);
  function visit(start,left,used){
    best=Math.min(best,sums[left]);
    for(let i=start;i<parts.length;i++){
      const [m,target]=parts[i];
      if((m&left)===m && !(used&target))visit(i+1,left^m,used|target);
    }
  }
  visit(0,sums.length-1,0);
  return best;
}
test('independent exhaustive subsets on 256 deals + every legal declaration in curated studies',()=>{
  const random=rng(119);
  for(let i=0;i<256;i++){
    const s=E.createGame(random);
    const hand=[...s.hands[0],s.discards[0]];
    const got=E.analyze(hand);
    assert.equal(got.points,minimum(hand));
    assert.equal(E.defend(s.hands[1],got.melds).points,minimum(s.hands[1],got.melds));
  }
  for(const {hand,other} of E.lessons.filter(l=>l.other)){
    for(const [i,k] of E.declarations(hand).entries()){
      const result=E.settle(hand,other,i);
      const d=minimum(other,k.points>0?k.melds:[]);
      assert.equal(result.defender.points,d);
      assert.equal(result.points,Math.abs(k.points-d)+(!k.points||k.points>=d?25:0));
    }
  }
});
test('121 raw score pairs incl. ties, gin, 10 and bonus rules; invalid layout does not mutate state',()=>{
  for(let k=0;k<=10;k++)for(let d=0;d<=10;d++){
    const a=[1,2,3,4,5,6,7,8,9,k?12+k:10];
    const b=[27,28,29,30,31,32,33,34,35,d?38+d:36];
    const result=E.settle(a,b);
    assert.equal(result.knocker.points,k);
    assert.equal(result.defender.points,d);
    assert.equal(result.winner,Number(k>0 && k>=d));
    assert.equal(result.points,Math.abs(k-d)+(k===0||k>=d?25:0));
  }
  const s=E.createGame(rng(314),1);
  s.phase='discard';s.hands[0]=E.lessons[0].hand;
  const before=structuredClone(s);
  assert.throws(()=>E.discard(s,12,true,999));assert.deepEqual(s,before);
});
test('solve every study through the rules, including two equal-deadwood declarations with opposite outcomes',()=>{
  assert.equal(E.lessons.length,11);
  for(const [i,{hand,forbidden,other}] of E.lessons.entries()){
    assert.equal(new Set([...hand,...other||[]]).size,other?20:11);
    if(!other){
      const rows=E.options(hand,forbidden,[],[]);
      const min=Math.min(...hand.filter(c=>c!==forbidden).map(c=>minimum(hand.filter(x=>x!==c))));
      assert.equal(rows[0].analysis.points,min);
      assert.equal(rows[0].card,[12,11,46,47,26,25][i]);
      assert.equal(rows[0].analysis.points,[2,10,1,8,0,2][i]);
    }else{
      const result=E.settle(hand,other);
      assert.equal(result.points*(result.winner?-1:1),[5,-25,-28,46,-26][i-6]);
      if(i===10)assert.equal(E.settle(hand,other,1).points,3);
    }
  }
});
test('all three policies reject hidden information by construction, outs match exhaustive scan',()=>{
  let choices=0;
  const random=rng(4321);
  for(let i=0;i<80;i++){
    const s=E.createGame(random);
    for(let j=0;j<7&&!s.result;j++){
      const viewer=s.current;
      const trap=()=>{throw Error('private information read')};
      const projected={...s,hands:[...s.hands],stock:new Proxy(s.stock,{get(arr,k){return k==='length'?arr.length:trap()}})};
      Object.defineProperty(projected.hands,1-viewer,{get:trap});
      for(let level=0;level<3;level++){
        assert.deepEqual(E.chooseAction(projected,level),E.chooseAction(s,level));choices++;
      }
      if(j===0){
        const hand=s.hands[viewer];
        const blocked=[...s.discards,...s.known[1-viewer]];
        const before=E.analyze(hand).points;
        assert.deepEqual(E.waits(hand,blocked),deck.filter(c=>!hand.includes(c)&&!blocked.includes(c)&&E.analyze([...hand,c]).points<before));
      }
      E.act(s,E.chooseAction(s,i%3));
    }
  }
  console.log('masked decisions',choices);
  assert.ok(choices>=1550);
});
test('seeded cups, replays, save/load and fair seat-swapped comparisons',()=>{
  const totals=[];
  for (const [a,b] of [[0,1],[1,2],[0,2]]){
    let wins=0,hands=0;
    for(let seed=100;seed<130;seed++)for(let seat=0;seat<2;seat++){
      const m=new E.Match(seed,true),s=m.state;
      assert.equal(E.review(m.record,1),null);
      for(let j=0;s.phase!=='matchOver';j++){
        assert.ok(j<1500);
        m.play(s.result?{type:'nextRound'}:E.chooseAction(s,s.current===seat?a:b));
        assert.equal(new Set([...s.hands.flat(),...s.discards,...s.stock]).size,52);
      }
      assert.deepEqual(E.Match.restore(m.record).state,s);
      for (const item of s.history){
        const replay=E.review(m.record,item.round);
        assert.equal(replay.result.points,item.points);
        assert.equal(replay.result.winner,item.winner);
        hands++;
      }
      assert.equal(s.history.filter(h=>h.winner===s.result.winner).length,2);
      wins+=s.result.winner===seat;
    }
    totals.push({a,b,wins,losses:60-wins,hands});
  }
  console.log('seat-swapped cups',totals);
});

