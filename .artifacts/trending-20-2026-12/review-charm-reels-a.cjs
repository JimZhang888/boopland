const assert=require('node:assert/strict');
const {finalSnapshot,saveEvidence}=require('./review-a-helpers.cjs');
const game=finalSnapshot('charm-reels'),E=game.engine;
const fixtureChecks=[];
function score(name,board,charms,spins,expected){const r=E.evaluate(board,charms,{spins});assert.equal(r.total,expected,name);assert.equal(r.events.reduce((sum,e)=>sum+e.amount,0),expected);fixtureChecks.push({name,total:expected});return r;}
score('nine stones: 9 base + 42 group + 30 rows',Array(9).fill('stone'),[],1,81);
score('nine seeds: 18 base + 42 group + 30 rows',Array(9).fill('seed'),[],1,90);
score('eight seeds one dew: 18 base + 24 seed links + 36 group + 20 rows',[...Array(8).fill('seed'),'dew'],[],1,98);
const flowerBoard=['flower','flower','flower','dew','dew','dew','sun','sun','sun'];
score('three flower/dew/sun groups: 30 base + 72 flower + 27 sun + 18 groups + 30 rows',flowerBoard,[],1,177);
const amplified=score('ordered charms: 39 base + 99 links + 36 groups + 60 rows + 24 echo + 6 ink, then 25%, then floor(12%)',flowerBoard,['garden','prism','abacus','ribbon','echo','inkwell','clock','seal'],0,369);
assert.deepEqual(amplified.events.filter(e=>e.stage===6).map(e=>[e.id,e.amount]),[['clock',66],['seal',39]]);
score('mirror chains do not recurse; two mirrors plus lens and family buffs',['flower','mirror','mirror','dew','dew','dew','sun','sun','sun'],['lens','garden','prism','amulet'],1,144);
const adjacency=E.evaluate(['stone','stone','thread','bell','stone','key','stone','stone','stone']);
assert.equal(adjacency.events.find(e=>e.kind==='link'&&e.cell===2).amount,3,'thread must see the key below, not wrap to the next row bell');
fixtureChecks.push({name:'thread adjacency has no row wrap',threadBonus:3});
const weights={};let nature=0,total=0;
const natureIds=new Set(['seed','leaf','flower','mushroom','bee']);
for(let seed=0;seed<1200;seed++){
 const s={...E.newGame('MAGNET-'+seed),pool:E.SYMBOLS.map(x=>x.id),charms:['magnet']};
 const out=E.reduce(s,{type:'spin'});
 for(const id of out.board){weights[id]=(weights[id]||0)+1;total++;if(natureIds.has(id))nature++;}
}
assert(Math.abs(nature/total-.4)<.025,'magnet must change actual draws, not just the displayed weights');
const clone=s=>JSON.parse(JSON.stringify(s));
const accounting={actions:0,settlements:0,duplicateRejections:0,restores:0};
function legalStep(s,a){
 const frozen=JSON.stringify(s),restored=E.restore(E.serialize(s)),next=E.reduce(s,a);
 assert(restored);assert.deepEqual(E.reduce(restored,a),next,'saved RNG must continue identically');accounting.restores++;
 assert.equal(JSON.stringify(s),frozen,'reducer must not mutate its input');assert(E.valid(next));accounting.actions++;
 if(next===s)return next;
 if(a.type==='spin'){assert.equal(next.spins,s.spins-1);assert.equal(next.ink,s.ink);assert.equal(E.reduce(next,a),next);accounting.duplicateRejections++;}
 if(a.type==='reroll'){assert.equal(next.rerolls,s.rerolls-1);for(let i=0;i<9;i++)if(s.locked[i])assert.equal(next.board[i],s.board[i]);assert.equal(next.ink,s.ink);}
 if(a.type==='settle'){
  const preview=E.evaluate(s.board,s.charms,{spins:s.spins});assert.equal(next.ink-s.ink,preview.total);assert.equal(next.earned-s.earned,preview.total);assert.deepEqual(next.last.events,preview.events);assert.equal(E.reduce(next,a),next);accounting.settlements++;accounting.duplicateRejections++;
 }
 if(a.type==='close'){assert.equal(next.ink,s.ink-E.QUOTAS[s.round]+(s.round===11?0:55+s.round*8));assert.equal(E.reduce(next,a),next);accounting.duplicateRejections++;}
 if(a.type==='buySymbol'||a.type==='buyCharm'){
  const raw=a.type==='buySymbol'?14+E.SYMBOLS.find(x=>x.id===a.id).tier*8:E.CHARMS.find(x=>x.id===a.id).price;
  assert.equal(s.ink-next.ink,Math.ceil(raw*(s.charms.includes('purse')?.8:1)));assert.equal(E.reduce(next,a),next);accounting.duplicateRejections++;
  if(a.type==='buySymbol')assert.equal(next.pool.length,s.pool.length+1);else assert.equal(next.charms.length,s.charms.length+1);
 }
 if(a.type==='remove'){assert.equal(s.ink-next.ink,s.charms.includes('eraser')&&s.shop.removals===0?0:12+s.shop.removals*4);assert.equal(next.pool.length,s.pool.length-1);assert.equal(next.pool.filter(id=>id===a.id).length,s.pool.filter(id=>id===a.id).length-1);}
 if(a.type==='refresh'){assert.equal(s.ink-next.ink,8*(s.shop.refreshes+1));assert.equal(next.shop.removals,s.shop.removals);}
 return next;
}
// A separately written policy: compare a handful of themed hold sets by sampling the
// public ticket distribution. It never inspects game RNG or mutates campaign state.
function play(seed){
 let s=E.newGame(seed),policyRng=734123,steps=0;
 const random=()=>{policyRng=(Math.imul(policyRng,1103515245)+12345)>>>0;return policyRng/4294967296;};
 const dispatch=a=>{s=legalStep(s,a);};
 const priority=['spool','magnet','garden','abacus','echo','ribbon','seal','prism','clock','inkwell','hinge','purse','clip','eraser'];
 while(!['won','lost'].includes(s.phase)&&steps++<2000){
  if(s.phase==='ready')dispatch({type:s.spins>0?'spin':'close'});
  else if(s.phase==='select'){
   const baseline=E.evaluate(s.board,s.charms,{spins:s.spins}).total;
   if(!s.rerolls){dispatch({type:'settle'});continue;}
   const tickets=s.pool.flatMap(id=>s.charms.includes('magnet')&&natureIds.has(id)?[id,id]:[id]);
   const limit=s.charms.includes('clip')?6:4;
   const indexed=s.board.map((id,i)=>({id,i}));
   const sets=[[],indexed.filter(x=>['flower','sun','bee','dew'].includes(x.id)).slice(0,limit).map(x=>x.i),indexed.filter(x=>['flower','sun','bee'].includes(x.id)).slice(0,limit).map(x=>x.i),indexed.filter(x=>['seed','dew'].includes(x.id)).slice(0,limit).map(x=>x.i)];
   for(const id of new Set(s.board)){const same=indexed.filter(x=>x.id===id);if(same.length>=2)sets.push(same.slice(0,limit).map(x=>x.i));}
   let best={keep:[],estimate:baseline+3};
   for(const keep of sets){let sum=0;for(let trial=0;trial<36;trial++)sum+=E.evaluate(s.board.map((id,i)=>keep.includes(i)?id:tickets[Math.floor(random()*tickets.length)]),s.charms,{spins:s.spins}).total;const estimate=sum/36;if(estimate>best.estimate)best={keep,estimate};}
   if(best.estimate>baseline+3){for(let i=0;i<9;i++)if(s.locked[i]!==best.keep.includes(i))dispatch({type:'lock',index:i});dispatch({type:'reroll'});}else dispatch({type:'settle'});
  } else if(s.phase==='shop'){
   for(const id of priority)if(s.shop.charms.includes(id)&&s.ink>=E.price(s,'charm',id))dispatch({type:'buyCharm',id});
   for(const [id,cap] of [['flower',6],['dew',5],['sun',4],['bee',3]])if(s.shop.symbols.includes(id)&&s.pool.filter(x=>x===id).length<cap&&s.ink>=E.price(s,'symbol',id))dispatch({type:'buySymbol',id});
   const flowers=s.pool.filter(id=>id==='flower').length;
   for(const id of ['stone','bell','cloud',...(flowers>=2?['leaf','seed']:[])])if(s.pool.length>8&&s.pool.includes(id)&&s.ink>=E.removePrice(s))dispatch({type:'remove',id});
   if(s.shop.refreshes<2&&s.ink>100)dispatch({type:'refresh'});else dispatch({type:'next'});
  }else throw Error('Unexpected phase '+s.phase);
 }
 assert(steps<2000,'campaign must terminate');return {seed,phase:s.phase,round:s.round+1,turns:s.turn,steps,total:s.total,chapters:s.history.length};
}
const runs=Array.from({length:12},(_,i)=>play('INDEPENDENT-A-'+i));
assert(runs.some(r=>r.phase==='won'),'must demonstrate a complete legal campaign');
const pack=s=>{const data=JSON.stringify(s);return JSON.stringify({version:1,data,checksum:E.hash(data)});};
const malformed=[];
for(const [name,mutate] of [['negative currency',s=>s.ink=-1],['zero RNG',s=>s.rng=0],['bad phase',s=>s.phase='victory'],['unknown symbol',s=>s.pool[0]='toString'],['non-string symbol',s=>s.pool[0]=['seed']],['duplicate charms',s=>s.charms=['echo','echo']],['inconsistent zero-spin wallet',s=>{s.spins=0;s.earned=160;s.ink=0;}],['nonfinite counter',s=>s.turn=null]]){
 const s=E.newGame('CORRUPT');mutate(s);const accepted=E.restore(pack(s));malformed.push({name,rejected:accepted===null,state:accepted?clone(accepted):undefined});
}
const result={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),fixtureChecks,magnet:{draws:total,nature,ratio:nature/total,expected:.4},accounting,runs,wins:runs.filter(r=>r.phase==='won').length,malformedSaves:malformed,normalPlayAssertionsPassed:true};
saveEvidence('charm-reels-rules-a.json',result);console.log(JSON.stringify({...result,malformedSaves:malformed.map(({state,...entry})=>entry)},null,2));assert(result.sourceUnchanged);
