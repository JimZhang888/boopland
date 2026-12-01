'use strict';
// Deterministic test player. It uses only public actions and normal rewards.
const E=require('./engine.js');
const preference=Object.freeze(Object.assign(Object.create(null),{focus:10,lantern:10,ink:10,blot:10,quill:9,wax:9,stitch:9,chorus:8,study:8,scissors:8,bind:8,flurry:8,needle:8,crease:7,anchor:9,spark:9,unfold:8,canopy:7,flourish:8,mend:9,echo:7,storm:7,bookmark:6,shelter:6,mirror:7,rewind:7,ribbon:6,comet:7,etch:7,gambit:5,ram:5,wash:5}));
const priority=(id,fallback=0)=>typeof id==='string'&&Object.hasOwn(preference,id)?preference[id]:fallback;
function score(s){
  if(s.phase==='reward')return 100000+s.player.hp*10;
  if(s.phase==='lost')return -100000;
  const p=s.player;
  return p.hp*3.5-s.battle.enemies.reduce((v,e)=>v+e.hp*1.7+ (e.hp>0?12:0)-Math.min(e.hp,e.status.poison*2.7)-e.status.weak*2,0)+p.status.strength*9+p.status.dex*7+p.status.regen*5-p.status.poison*5-p.status.weak*2;
}
function planTurn(original,width=14){
  let beam=[{s:E.clone(original),actions:[]}],best=null;
  for(let depth=0;depth<9&&beam.length;depth++){
    const next=[],seen=new Set();
    for(const node of beam){
      const ended=E.clone(node.s);
      if(ended.phase==='battle')E.dispatch(ended,{type:'endTurn'});
      const val=score(ended)-node.actions.length*.015;
      if(!best||val>best.score)best={score:val,actions:node.actions.concat(node.s.phase==='battle'?[{type:'endTurn'}]:[])};
      if(node.s.phase!=='battle')continue;
      const unique=new Set();
      for(const uid of node.s.battle.hand){
        const c=node.s.deck.find(c=>c.uid===uid),d=E.getCard(c.id),tag=c.id+c.up;
        if(unique.has(tag))continue;unique.add(tag);
        const targets=d.target==='enemy'?node.s.battle.enemies.flatMap((e,i)=>e.hp>0?[i]:[]):[0];
        for(const target of targets){
          if(E.canPlay(node.s,uid,target))continue;
          const s=E.clone(node.s),action={type:'play',uid,target};E.dispatch(s,action);
          const key=JSON.stringify([s.phase,s.player,s.battle.hand,s.battle.enemies,s.battle.exhaust,s.battle.draw]);if(seen.has(key))continue;seen.add(key);
          next.push({s,actions:[...node.actions,action],score:score(s)+s.player.block*2+s.player.energy*3+s.battle.hand.length*.3});
        }
      }
    }
    beam=next.sort((a,b)=>b.score-a.score).slice(0,width);
  }
  return best?.actions||[{type:'endTurn'}];
}
function chooseAction(s){
  if(s.phase==='map'){
    const rank={camp:100,event:70,shop:s.player.gold>=85?80:40,combat:50,elite:s.player.hp>s.player.maxHp*.82?75:30,boss:1};
    const rankOf=n=>typeof n.type==='string'&&Object.hasOwn(rank,n.type)?rank[n.type]:-1;
    const options=E.legalNodes(s).sort((a,b)=>rankOf(b)-rankOf(a)||Math.abs(a.lane-1)-Math.abs(b.lane-1));
    return {type:'enter',lane:options[0].lane};
  }
  if(s.phase==='reward'){
    const i=s.reward.cards.map((id,i)=>({i,value:priority(id)-(s.deck.filter(c=>c.id===id).length*3)})).sort((a,b)=>b.value-a.value)[0];
    return {type:'reward',index:i.value>=(s.deck.length<17?6:9)?i.i:-1};
  }
  if(s.phase==='camp'){
    if(s.player.hp<s.player.maxHp*.78)return {type:'rest'};
    const c=s.deck.filter(c=>!c.up).sort((a,b)=>priority(b.id,3)-priority(a.id,3))[0];
    return c?{type:'upgrade',uid:c.uid}:{type:'rest'};
  }
  if(s.phase==='shop'){
    if(s.shop.relic&&!s.shop.relicSold&&s.player.gold>=85)return {type:'buy',kind:'relic'};
    const card=s.shop.cards.map((c,i)=>({...c,i})).filter(c=>!c.sold&&s.player.gold>=c.cost&&priority(c.id)>=8&&s.deck.length<19).sort((a,b)=>priority(b.id)-priority(a.id))[0];
    if(card)return {type:'buy',kind:'card',index:card.i};
    if(!s.shop.removed&&s.player.gold>=50&&s.deck.length>10)return {type:'remove',uid:s.deck.find(c=>c.id==='strike')?.uid||s.deck[0].uid};
    return {type:'leave'};
  }
  if(s.phase==='event'){
    const id=s.event.id;
    if(id===0)return {type:'event',choice:s.player.hp<s.player.maxHp-12?0:1};
    if(id===1)return {type:'event',choice:0,uid:s.deck.find(c=>c.id==='strike')?.uid||s.deck[0].uid};
    if(id===2)return {type:'event',choice:s.player.hp>35?0:1};
    return {type:'event',choice:0};
  }
  throw new Error('No choice for '+s.phase);
}
function run(seed,{check=()=>{},maxTurns=220,width=14}={}){
  let s=E.createGame(seed),trace=[],steps=0;
  while(!['won','lost'].includes(s.phase)&&s.stats.turns<maxTurns&&steps<2000){
    const actions=s.phase==='battle'?planTurn(s,width):[chooseAction(s)];
    for(const a of actions){
      const result=E.dispatch(s,a);if(!result.ok)throw new Error(JSON.stringify({a,result,phase:s.phase}));
      trace.push(a);steps++;check(s,a);
    }
  }
  return {state:s,trace};
}
module.exports={planTurn,chooseAction,run,preference};
if(require.main===module){for(const seed of process.argv.slice(2).length?process.argv.slice(2):['PAPER','CLOUD','FOLD']){const begin=Date.now();const {state,trace}=run(seed);console.log(JSON.stringify({seed,phase:state.phase,hp:state.player.hp,act:state.act,stats:state.stats,relics:state.relics,deck:state.deck.map(c=>c.id+(c.up?'+':'')),actions:trace.length,ms:Date.now()-begin}));}}
