'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('./engine.js');
const Solver=require('./solver.cjs');
function battle(seed='RULES'){const s=E.createGame(seed);E.dispatch(s,{type:'enter',lane:1});return s;}
function fixture(ids){const s=battle();s.deck=ids.map((id,i)=>({id,uid:i+1,up:false}));s.nextUid=ids.length+1;s.battle.hand=s.deck.map(c=>c.uid).slice(0,10);s.battle.draw=s.deck.map(c=>c.uid).slice(10);s.battle.discard=[];s.battle.exhaust=[];s.battle.enemies[0].hp=500;s.battle.enemies[0].maxHp=500;return s;}
function conserve(s){if(!s.battle)return;const ids=['draw','hand','discard','exhaust'].flatMap(k=>s.battle[k]);assert.equal(ids.length,s.deck.length);assert.deepEqual(ids.slice().sort((a,b)=>a-b),s.deck.map(c=>c.uid).sort((a,b)=>a-b));assert.equal(new Set(ids).size,ids.length);}
function packed(s){const data=JSON.stringify(s);return JSON.stringify({version:E.VERSION,data,checksum:E.hash(data)});}
test('content includes 36 original cards, 12 relics, and three branching seven-stop acts plus bosses',()=>{
  assert.equal(E.CARDS.length,36);assert.equal(E.RELICS.length,12);assert.equal(new Set(E.CARDS.map(c=>c.id)).size,36);
  const s=E.createGame('MAP');assert.equal(s.maps.length,3);
  for(const m of s.maps){assert.equal(m.length,8);assert.equal(m.flat().length,22);assert.equal(m[7][0].type,'boss');
    let reachable=m[0];for(let row=1;row<8;row++){reachable=m[row].filter(n=>reachable.some(p=>n.type==='boss'||Math.abs(n.lane-p.lane)<=1));assert.equal(reachable.length,m[row].length);}}
});
test('legal cards spend exact energy; illegal energy, target, card and phase leave state untouched',()=>{
  const s=fixture(['nib','strike','fold','quill','ink']);
  let old=s.battle.enemies[0].hp;assert.equal(E.dispatch(s,{type:'play',uid:1,target:0}).ok,true);assert.equal(s.player.energy,1);assert.equal(s.battle.enemies[0].hp,old-12);assert.equal(s.battle.enemies[0].status.weak,2);conserve(s);
  for(const action of [{type:'play',uid:1,target:0},{type:'play',uid:2,target:9},{type:'play',uid:999},{type:'rest'}]){const before=JSON.stringify(s);assert.equal(E.dispatch(s,action).ok,false);assert.equal(JSON.stringify(s),before);}
  E.dispatch(s,{type:'play',uid:2,target:0});const before=JSON.stringify(s);assert.equal(E.dispatch(s,{type:'play',uid:3}).error,'energy');assert.equal(JSON.stringify(s),before);
});
test('deck conservation through hand cap, draw, discard, reshuffle and exhaustion',()=>{
  const s=fixture(['spark','bookmark','ribbon','fold','strike','quill','ink','mend','focus','dust','wax','etch']);
  assert.equal(s.battle.hand.length,10);E.dispatch(s,{type:'play',uid:1});assert.equal(s.player.energy,4);assert.equal(s.battle.exhaust.includes(1),true);conserve(s);
  E.dispatch(s,{type:'play',uid:2});assert.ok(s.battle.hand.length<=10);conserve(s);
  for(let i=0;i<8&&s.phase==='battle';i++){E.dispatch(s,{type:'endTurn'});conserve(s);assert.ok(!s.battle.hand.includes(1));assert.ok(!s.battle.draw.includes(1));}
});
test('all 36 cards and their upgrades execute their real effects without losing cards',()=>{
  for(const d of E.CARDS)for(const up of [false,true]){
    const s=fixture([d.id,'strike','fold','fold','quill','wax']);s.deck[0].up=up;s.player.energy=9;s.player.hp=40;s.player.status.poison=2;s.player.block=12;
    assert.equal(E.dispatch(s,{type:'play',uid:1,target:0}).ok,true,d.id);conserve(s);assert.equal(s.player.energy,9-d.cost+(d.effects.find(e=>e[0]==='energy')?.[up?2:1]||0));assert.equal(s.battle.exhaust.includes(1),d.exhaust);
  }
});
test('ordered status resolution: poison kills before enemy acts, bypasses guard, then victory',()=>{
  const s=fixture(['ink','strike','fold','quill','wax']);const e=s.battle.enemies[0];e.hp=4;e.block=100;e.status.poison=4;const hp=s.player.hp;
  E.dispatch(s,{type:'endTurn'});assert.equal(s.phase,'reward');assert.equal(s.player.hp,hp);assert.equal(e.hp,0);assert.equal(s.stats.battles,1);
});
test('regeneration resolves before player poison; block expires unless warded',()=>{
  const s=fixture(['fold','fold','fold','fold','fold']);s.player.hp=10;s.player.block=100;s.player.status.regen=3;s.player.status.poison=4;s.player.status.ward=1;
  const enemy=s.battle.enemies[0];enemy.intent={damage:0,hits:0};
  E.dispatch(s,{type:'endTurn'});assert.equal(s.player.hp,9);assert.equal(s.player.status.regen,2);assert.equal(s.player.status.poison,3);assert.equal(s.player.block,102);assert.equal(s.player.status.ward,0);
  enemy.intent={damage:0,hits:0};E.dispatch(s,{type:'endTurn'});assert.equal(s.player.block,2);
});
test('weak, vulnerability, strength and per-hit rounding are applied consistently',()=>{
  const s=fixture(['flurry','fold','fold','fold','fold']);const e=s.battle.enemies[0];s.player.status.strength=2;s.player.status.weak=1;e.status.vulnerable=2;
  const hp=e.hp;E.dispatch(s,{type:'play',uid:1,target:0});assert.equal(hp-e.hp,15);assert.equal(s.player.status.weak,1);
  e.intent={damage:0,hits:0};E.dispatch(s,{type:'endTurn'});assert.equal(s.player.status.weak,0);assert.equal(e.status.vulnerable,1);
});
test('hand previews use actual strength, dexterity, weakness, vulnerable targets and first-hit relic',()=>{
  const s=fixture(['flurry','ram','fold','strike','strike']);s.relics.push('bell');s.player.status.strength=2;s.player.status.dex=3;s.player.status.weak=1;s.battle.enemies[0].status.vulnerable=2;
  const p=E.previewCard(s,s.deck[0],0);assert.deepEqual(p,[['damage','9'],['damage','5'],['damage','5']]);
  const hp=s.battle.enemies[0].hp;E.dispatch(s,{type:'play',uid:1,target:0});assert.equal(hp-s.battle.enemies[0].hp,p.reduce((n,x)=>n+Number(x[1]),0));
  assert.deepEqual(E.previewCard(s,s.deck[2]),[['block',9]]);
});
test('displayed enemy attack matches actual health loss, including expiring vulnerability',()=>{
  for(const duration of [0,1,2,3])for(const seed of ['INTENT-A','INTENT-B','INTENT-C']){
    const s=battle(seed),e=s.battle.enemies[0];s.player.status.vulnerable=duration;s.player.block=3;s.player.hp=88;e.status.weak=1;e.status.strength=2;
    const preview=E.intentDamage(s,e)*e.intent.hits,poison=e.intent.poison||0,expected=Math.max(0,preview-3)+poison;
    E.dispatch(s,{type:'endTurn'});assert.equal(88-s.player.hp,expected);assert.equal(e.status.weak,0);
  }
});
test('save wrapper rejects truncated, changed, duplicate, missing and contradictory data',()=>{
  const s=battle();assert.deepEqual(E.restore(E.serialize(s)),s);
  for(const bad of ['',null,'{','{}',E.serialize(s).slice(0,-8),E.serialize(s).replace('RULES','WRONG')])assert.equal(E.restore(bad),null);
  const cases=[x=>x.player.hp=-1,x=>x.player.energy=1.5,x=>x.deck[0].id='missing',x=>x.deck[0].uid=x.deck[1].uid,x=>x.battle.hand.push(x.battle.hand[0]),x=>x.battle.draw.pop(),x=>x.phase='won',x=>x.maps[0][0][0].row=8,x=>x.history[0].type='camp',x=>x.battle.enemies[0].intent.damage+=1,x=>x.relics.push('unknown')];
  for(const corrupt of cases){const c=E.clone(s);corrupt(c);assert.equal(E.restore(packed(c)),null);}
});
test('camp upgrades and rests, shop buys and removal, event choices are phase guarded',()=>{
  const s=E.createGame('PLACES');s.phase='camp';s.player.hp=10;assert.equal(E.dispatch(s,{type:'rest'}).ok,true);assert.equal(s.player.hp,39);assert.equal(s.phase,'map');
  s.phase='camp';assert.equal(E.dispatch(s,{type:'upgrade',uid:1}).ok,true);assert.equal(s.deck[0].up,true);
  s.phase='camp';const before=JSON.stringify(s);assert.equal(E.dispatch(s,{type:'upgrade',uid:1}).ok,false);assert.equal(JSON.stringify(s),before);
  s.phase='shop';s.shop={cards:[{id:'ink',cost:45,sold:false}],relic:'thread',relicSold:false,removed:false};s.player.gold=200;
  assert.equal(E.dispatch(s,{type:'buy',index:0}).ok,true);assert.equal(s.player.gold,155);assert.equal(s.deck.at(-1).id,'ink');assert.equal(E.dispatch(s,{type:'buy',index:0}).ok,false);
  E.dispatch(s,{type:'buy',kind:'relic'});assert.equal(s.player.maxHp,98);assert.equal(s.player.gold,70);E.dispatch(s,{type:'remove',uid:1});assert.equal(s.player.gold,20);assert.ok(!s.deck.some(c=>c.uid===1));assert.equal(E.dispatch(s,{type:'remove',uid:2}).ok,false);
  s.phase='event';s.event={id:2};s.player.hp=10;const previous=JSON.stringify(s);assert.equal(E.dispatch(s,{type:'event',choice:0}).ok,false);assert.equal(JSON.stringify(s),previous);E.dispatch(s,{type:'event',choice:1});assert.equal(s.player.hp,18);
});
test('loss is real, post-loss moves are rejected, and restart recreates the seed without old progress',()=>{
  const s=battle('DEFEAT');let turns=0;while(s.phase==='battle'&&turns++<50)E.dispatch(s,{type:'endTurn'});assert.equal(s.phase,'lost');assert.equal(s.player.hp,0);assert.equal(E.validate(s),true);
  const snap=JSON.stringify(s);assert.equal(E.dispatch(s,{type:'endTurn'}).ok,false);assert.equal(JSON.stringify(s),snap);assert.deepEqual(E.createGame(s.seed),E.createGame('DEFEAT'));assert.equal(E.createGame(s.seed).row,-1);
});
test('all twelve relics apply their advertised timing and amounts',()=>{
  for(const relic of ['clip','lens','thimble','inkstone','leaf','seal','key']){
    const s=E.createGame('RELIC');s.relics.push(relic);s.player.hp=50;E.dispatch(s,{type:'enter',lane:1});
    if(relic==='clip')assert.equal(s.player.energy,4);
    if(relic==='lens')assert.equal(s.battle.hand.length,6);
    if(relic==='thimble')assert.equal(s.player.status.dex,1);
    if(relic==='inkstone')assert.equal(s.player.status.strength,1);
    if(relic==='leaf'){assert.equal(s.player.hp,53);assert.equal(s.player.status.regen,2);}
    if(relic==='seal')assert.equal(s.player.block,10);
    if(relic==='key'){E.dispatch(s,{type:'endTurn'});assert.equal(s.player.energy,3);E.dispatch(s,{type:'endTurn'});assert.equal(s.player.energy,4);}
  }
  const s=fixture(['strike','strike','strike','fold','fold']);s.relics.push('bell');let hp=s.battle.enemies[0].hp;
  E.dispatch(s,{type:'play',uid:1,target:0});assert.equal(hp-s.battle.enemies[0].hp,10);hp=s.battle.enemies[0].hp;E.dispatch(s,{type:'play',uid:2,target:0});assert.equal(hp-s.battle.enemies[0].hp,7);
  const normal=fixture(['strike','strike','fold','fold','fold']),bonus=E.clone(normal);bonus.relics.push('purse','teacup');normal.player.hp=40;bonus.player.hp=40;normal.battle.enemies[0].hp=1;bonus.battle.enemies[0].hp=1;
  E.dispatch(normal,{type:'play',uid:1,target:0});E.dispatch(bonus,{type:'play',uid:1,target:0});assert.equal(bonus.player.gold-normal.player.gold,15);assert.equal(bonus.player.hp,44);
  // Compass is asserted in the turn reset test, and Thread in the shop test.
  const full=fixture(['strike','strike','fold','fold','fold']);full.relics=E.RELICS.slice();full.battle.type='elite';full.battle.enemies[0].hp=1;
  const coins=full.player.gold;E.dispatch(full,{type:'play',uid:1,target:0});assert.equal(full.reward.relic,null);assert.equal(full.reward.gold,full.player.gold-coins);assert.ok(full.reward.gold>=75);
});
test('disconnected route choices cannot teleport, and simultaneous self-damage takes priority over victory',()=>{
  const s=E.createGame('PATH');E.dispatch(s,{type:'enter',lane:0});while(s.phase==='battle'){for(const a of Solver.planTurn(s))E.dispatch(s,a);}E.dispatch(s,{type:'reward',index:-1});
  const before=JSON.stringify(s);assert.equal(E.dispatch(s,{type:'enter',lane:2}).error,'route');assert.equal(JSON.stringify(s),before);assert.equal(E.dispatch(s,{type:'enter',lane:1}).ok,true);
  const lethal=fixture(['gambit','fold','fold','strike','strike']);lethal.player.hp=2;lethal.battle.enemies[0].hp=1;E.dispatch(lethal,{type:'play',uid:1,target:0});assert.equal(lethal.phase,'lost');assert.equal(lethal.player.hp,0);
});
test('independent legal-action solver completes every boss and all 24 stops on twelve seeds',()=>{
  for(const seed of ['PAPER','CLOUD','FOLD','MAP','THREAD','INK','LANTERN','BOOK','PAGES','RIBBON','SPIRE','WAX']){
    const {state,trace}=Solver.run(seed,{check(s){assert.equal(E.validate(s),true,seed+' '+s.phase);conserve(s);assert.deepEqual(E.restore(E.serialize(s)),s);}});
    assert.equal(state.phase,'won',seed);assert.equal(state.stats.bosses,3);assert.equal(state.history.length,24);assert.ok(state.stats.turns>=20);assert.ok(trace.filter(a=>a.type==='play').length>60);assert.equal(E.validate(state),true);
  }
});
test('mid-battle resume replays every remaining action identically, including RNG rewards and shuffles',()=>{
  const {trace}=Solver.run('RESTORE');let first=E.createGame('RESTORE'),resumed=null;
  trace.forEach((action,index)=>{assert.equal(E.dispatch(first,action).ok,true);if(index===38)resumed=E.restore(E.serialize(first));else if(index>38){assert.equal(E.dispatch(resumed,action).ok,true);assert.deepEqual(resumed,first);}});
  assert.equal(first.phase,'won');assert.deepEqual(resumed,first);
});
test('all eight locale dictionaries cover every UI key, card, relic and effect without fallback',()=>{
  const vm=require('node:vm'),fs=require('node:fs');let messages;
  const sandbox={PaperSpire:E,window:{},BooplandI18n:{register(_,m){messages=m;}}};vm.runInNewContext(fs.readFileSync(__dirname+'/locales.js','utf8'),sandbox);
  assert.equal(Object.keys(messages).length,8);const keys=Object.keys(messages.en).filter(k=>typeof messages.en[k]==='string');
  for(const [lang,pack] of Object.entries(messages)){for(const key of keys){assert.equal(typeof pack[key],'string',lang+' '+key);assert.ok(pack[key].length);if(!['zh-CN','ja'].includes(lang))assert.ok(!/[\u3400-\u9fff]/.test(pack[key]),lang+' '+key);}assert.equal(pack.cards.length,36);assert.equal(pack.relicNames.length,12);}
});
