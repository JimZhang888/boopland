(() => {
'use strict';
const DIRECTIONS = [
  { id:'up', label:'向上', short:'上', symbol:'↑', opposite:'down', key:'W / ↑' },
  { id:'left', label:'向左', short:'左', symbol:'←', opposite:'right', key:'A / ←' },
  { id:'down', label:'向下', short:'下', symbol:'↓', opposite:'up', key:'S / ↓' },
  { id:'right', label:'向右', short:'右', symbol:'→', opposite:'left', key:'D / →' }
];
const COLORS = [
  { id:'red', label:'红色', short:'红色', color:'#e45b56', opposite:'blue', key:'1' },
  { id:'blue', label:'蓝色', short:'蓝色', color:'#477ada', opposite:'red', key:'2' },
  { id:'yellow', label:'黄色', short:'黄色', color:'#edbc3d', opposite:'green', key:'3' },
  { id:'green', label:'绿色', short:'绿色', color:'#258862', opposite:'yellow', key:'4' }
];
const MODES = {direction:'方向反转', color:'颜色对调', mixed:'混合风暴'};
const STAGES = [
  {sizes:[3,3,4], limit:4500},
  {sizes:[3,4,4], limit:4100},
  {sizes:[3,4,5], limit:4200, dual:true},
  {sizes:[2,3,3], limit:4400, recall:'forward'},
  {sizes:[2,3,4], limit:4300, recall:'backward'},
  {sizes:[3,4,4], limit:4100, recall:'shuffle'}
];
const all = [...DIRECTIONS,...COLORS];
const item = id => all.find(x => x.id === id);
const typeOf = id => item(id)?.color ? 'color' : 'direction';
const target = q => q.same ? q.id : item(q.id).opposite;

function seeded(seed) {
  let x = seed | 0;
  return () => {
    x = (x + 0x6D2B79F5) | 0;
    let z = Math.imul(x ^ x >>> 15, 1 | x);
    z ^= z + Math.imul(z ^ z >>> 7, 61 | z);
    return ((z ^ z >>> 14) >>> 0) / 4294967296;
  };
}
function shuffle(items, random) {
  const arr = items.slice();
  for(let i=arr.length-1;i>0;i--){
    const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}
function draw(bags, type, random, previous) {
  if (!bags[type]?.length) {
    const bag = shuffle(type==='direction'? DIRECTIONS:COLORS,random);
    if(bag.at(-1).id===previous) [bag[0],bag[3]]=[bag[3],bag[0]];
    bags[type]=bag;
  }
  return bags[type].pop();
}

// Deal the whole route up front. Errors, choices, timing and language never affect the deal.
function deal(stage,seed) {
  const config=STAGES[stage];
  const random=seeded(seed+10000*(stage+1));
  const bags={}, decoys={};
  let previous;
  return config.sizes.map((size,pack)=>{
    const indices=Array.from({length:size},(_,i)=>i);
    const types=shuffle(indices.map(i=>i%2?'color':'direction'),random);
    const rules=shuffle(indices.map(i=>!!(i%2)),random);
    const cards=indices.map(i=>{
      const type=stage<2 && pack<2 ? (pack?'color':'direction') : types[i];
      const id=draw(bags,type,random,previous).id;
      previous=id;
      const same=stage===0 || stage===3 ? false : stage===1 && pack===0 ? i===1 : rules[i];
      const card={id,type,same};
      if(config.dual) card.decoy=draw(decoys,type==='direction'?'color':'direction',random).id;
      return card;
    });
    let order=indices;
    if(config.recall==='backward') order=indices.slice().reverse();
    if(config.recall==='shuffle') {
      order=shuffle(indices,random);
      if (indices.every(i=>order[i]===i) || indices.every(i=>order[i]===size-1-i))
        [order[0],order[1]]=[order[1],order[0]];
    }
    return {cards,order};
  });
}
function newGame(mode='direction', seed, stage=0) {
  const game={mode,seed,stage,score:0,lives:3,streak:0,maxStreak:0,correct:0,attempts:0,
    reactionTotal:0,remaining:60000,questionRemaining:0,questionLimit:0,current:null,level:1,
    bags:{},random:seed==null?Math.random:seeded(seed),settled:false};
  if(mode==='route') Object.assign(game,{packs:deal(stage,seed),pack:0,index:0,boosts:2,wins:0,history:[],pin:-1,pinSpent:false});
  return game;
}
function choose(game,risk) {
  if(game.mode!=='route'||game.pack>=3||game.lives<=0||game.active||risk&&!game.boosts) return false;
  if(risk) game.boosts--;
  Object.assign(game,{active:true,risk,guard:!risk,pot:0,broken:false,base:game.score,index:0,pin:-1,current:null});
  return true;
}
function togglePin(game,slot){
  if(!game.active||!STAGES[game.stage].recall||game.pinSpent||game.current||
     !Number.isInteger(slot)||!game.packs[game.pack].cards[slot])return false;
  game.pin=game.pin===slot?-1:slot;
  return true;
}
function nextQuestion(game, random=game.random) {
  if(game.mode==='route'){
    if(!game.active) return null;
    const pack=game.packs[game.pack];
    game.slot=pack.order[game.index];
    if(game.pin>=0)game.pinSpent=true;
    game.current=pack.cards[game.slot];
    game.questionLimit=STAGES[game.stage].limit-game.pack*250;
  } else if(game.mode==='drill'){
    game.current=game.queue[0].cards[game.queue[0].slot];
    game.slot=game.queue[0].slot;
    game.questionLimit=0;
  } else if(game.mode==='echo'){
    // The displayed card is the next memory, even when this answer times out.
    const next=draw(game.bags,random()<.5?'direction':'color',random,game.current?.next).id;
    const previous=game.current?.next;
    const id=previous || next;
    game.level=Math.floor(game.correct/5)+1;
    game.current={id,type:typeOf(id),next,first:!previous,same:!previous||random()<.5};
    game.questionLimit=Math.max(2300,5600-(game.level-1)*300);
  } else {
    const type=game.mode==='mixed'?(random()<.5?'direction':'color'):game.mode;
    const chosen=draw(game.bags,type,random,game.current?.id);
    game.level=Math.floor(game.correct/5)+1;
    game.questionLimit=Math.max(1300,(game.mode==='mixed'?4200:4000)-(game.level-1)*250);
    game.current={...chosen,type,same:false};
  }
  game.questionRemaining=game.questionLimit;
  game.settled=false;
  return game.current;
}
function answer(game,id) {
  if(!game.current||game.lives<=0||game.remaining<=0||game.settled) return null;
  const route=game.mode==='route', drill=game.mode==='drill';
  const expected=target(game.current);
  const timeout=!drill && game.questionRemaining<=0;
  const correct=!timeout && id===expected;
  game.settled=true;
  game.attempts++;
  let points=0,bank=0,lost=0,saved=false;
  if(correct){
    game.correct++;game.streak++;game.maxStreak=Math.max(game.maxStreak,game.streak);
    const multiplier=Math.min(4,1+Math.floor(game.streak/5));
    if(!drill) {
      points=(100+Math.round(game.questionRemaining/game.questionLimit*50))*multiplier;
      if(route&&game.pin===game.slot)points=Math.floor(points/2);
      if(route&&game.risk&&!game.broken) game.pot+=points*2;
      else game.score+=points;
      game.reactionTotal+=game.questionLimit-game.questionRemaining;
    }
  } else {
    if(!drill) game.lives--;
    if(game.guard){game.guard=false;saved=true;}
    else game.streak=0;
    if(route){
      lost=game.pot;
      game.pot=0;
      game.broken=true;
    }
  }
  let groupEnd=false, ended=game.lives<=0;
  if(route){
    game.index++;
    if(ended||game.index===game.packs[game.pack].order.length){
      groupEnd=true;
      bank=game.pot;
      if(bank)game.wins++;
      game.score+=bank;
      game.pot=0;
      game.history.push({risk:game.risk,broken:game.broken,points:game.score-game.base});
      game.active=false;
      game.pack++;
      ended ||= game.pack===3;
    }
  }
  return {correct,points,expected,ended,groupEnd,bank,lost,saved,timeout};
}
function advanceClock(game,dt,questionActive=true){
  const elapsed=Math.max(0,dt);
  if(game.mode==='drill')return null;
  if(game.mode!=='route')game.remaining=Math.max(0,game.remaining-elapsed);
  if(questionActive)game.questionRemaining=Math.max(0,game.questionRemaining-elapsed);
  return game.remaining===0?'time':questionActive&&game.questionRemaining===0?'question':null;
}
function medals(game) {
  if(game.mode!=='route'||game.pack!==3||!game.lives) return 0;
  return 1+(game.lives===3?2:0)+(game.wins===2?4:0);
}

// Whitelist persisted fields. In particular never pass arbitrary saved labels or HTML to the UI.
const number=(x,max=1000000)=>Number.isSafeInteger(x)&&x>=0&&x<=max?x:0;
function readMiss(row){
  if(!Array.isArray(row?.cards)||!row.cards.length||row.cards.length>4||
    !Number.isInteger(row.slot)||!row.cards[row.slot])return null;
  const cards=[];
  for(const x of row.cards){
    if(!item(x?.id)||typeof x.same!=='boolean')return null;
    const card={id:x.id,type:typeOf(x.id),same:x.same};
    if(x.decoy!=null){
      if(!item(x.decoy)||typeOf(x.decoy)===card.type)return null;
      card.decoy=x.decoy;
    }
    cards.push(card);
  }
  const picked=item(row.picked)?.id??null;
  return {cards,slot:row.slot,picked};
}
function profile(raw){
  let data;
  try{data=JSON.parse(raw);}catch{}
  const records={};
  for(const k of Object.keys(MODES)) records[k]=number(data?.records?.[k]);
  const stars=STAGES.map((_,i)=>number(data?.stars?.[i],7));
  const misses=Array.isArray(data?.misses)?data.misses.slice(-12).map(readMiss).filter(Boolean):[];
  const scores={};
  for(const [key,value] of Object.entries(data?.scores||{}).slice(-72)){
    if(/^\d{1,4}-(direction|color|mixed|echo|[0-5])$/.test(key))scores[key]=number(value);
  }
  return {records,echoBest:number(data?.echoBest),stars,misses,scores,seed:Number.isInteger(data?.seed)&&data.seed>=0&&data.seed<10000?data.seed:null,sound:data?.sound===true,stage:number(data?.stage,5)};
}
const api={DIRECTIONS,COLORS,MODES,STAGES,newGame,choose,togglePin,nextQuestion,answer,advanceClock,target,medals,profile,readMiss};
if(typeof module!=='undefined'&&module.exports) module.exports=api;
else window.ReverseCommand=api;
})();
