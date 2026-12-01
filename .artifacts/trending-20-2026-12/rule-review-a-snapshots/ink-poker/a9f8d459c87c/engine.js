(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.InkPoker = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const VERSION = 1;
  const SUITS = ['S', 'H', 'C', 'D'];
  const HANDS = ['high', 'pair', 'twoPair', 'three', 'straight', 'flush', 'fullHouse', 'four', 'straightFlush', 'five', 'flushHouse', 'flushFive'];
  const BASE = [[5,1],[10,2],[20,2],[30,3],[30,4],[35,4],[40,4],[60,7],[100,8],[120,10],[140,12],[160,16]];
  const STAMPS = Object.freeze([
    { id:'graphite', icon:'✎', price:6 }, { id:'petal', icon:'❀', price:6 },
    { id:'charcoal', icon:'♠', price:6 }, { id:'sprout', icon:'♧', price:7 },
    { id:'portrait', icon:'♔', price:7 }, { id:'palette', icon:'◈', price:7 },
    { id:'stitch', icon:'⋈', price:7 }, { id:'ruler', icon:'⌁', price:7 },
    { id:'margin', icon:'＋', price:6 }, { id:'rose', icon:'♡', price:7 },
    { id:'raven', icon:'♧', price:7 }, { id:'twins', icon:'Ⅱ', price:8 },
    { id:'trio', icon:'Ⅲ', price:8 }, { id:'odd', icon:'⁙', price:7 },
    { id:'miniature', icon:'▫', price:7 }, { id:'echo', icon:'◎', price:8 },
    { id:'dawn', icon:'☀', price:8 }, { id:'vault', icon:'▧', price:8 },
    { id:'press', icon:'▣', price:10 }, { id:'prism', icon:'◇', price:10 },
    { id:'velvet', icon:'≈', price:10 }, { id:'folio', icon:'▤', price:10 },
    { id:'patience', icon:'◷', price:10 }, { id:'binding', icon:'∞', price:12 },
    { id:'tip', icon:'◉', price:6 }, { id:'pocket', icon:'▱', price:6 }
  ].map(s => Object.freeze(s)));
  const STAMP_MAP = Object.freeze(Object.assign(Object.create(null),Object.fromEntries(STAMPS.map(s => [s.id,s]))));
  const GOALS = [450,1500,4000,9500,20000,40000,75000,125000];
  const clone = x => JSON.parse(JSON.stringify(x));
  const integer = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  const record = x => x!==null && typeof x==='object' && !Array.isArray(x);
  // Check type before lookup: Object.hasOwn alone still coerces arrays into property keys.
  const ownKey = (map,key) => typeof key==='string' && Object.hasOwn(map,key);
  const stampId = id => ownKey(STAMP_MAP,id);
  const cardId = id => typeof id==='string' && /^c[1-9]\d*$/.test(id);
  function hash(text) { let h = 2166136261; for (const c of String(text)) { h ^= c.charCodeAt(0); h = Math.imul(h,16777619); } return h >>> 0; }
  function random(state) { state.rng = (state.rng + 0x6D2B79F5) >>> 0; let t=state.rng; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }
  function shuffle(state, list) { for(let i=list.length-1;i>0;i--) { const j=Math.floor(random(state)*(i+1)); [list[i],list[j]]=[list[j],list[i]]; } return list; }
  function cardValue(card) { return card.rank===14 ? 11 : Math.min(card.rank,10); }
  function evaluate(cards) {
    if (!Array.isArray(cards) || cards.length<1 || cards.length>5) return null;
    const groups = new Map();
    cards.forEach(c => { if(!groups.has(c.rank)) groups.set(c.rank,[]); groups.get(c.rank).push(c); });
    const sorted = [...groups.values()].sort((a,b) => b.length-a.length || b[0].rank-a[0].rank);
    const ranks = [...groups.keys()].sort((a,b)=>a-b);
    const flush = cards.length===5 && cards.every(c=>c.suit===cards[0].suit);
    const straight = cards.length===5 && ranks.length===5 && (ranks[4]-ranks[0]===4 || ranks.join(',')==='2,3,4,5,14');
    const size=sorted[0].length, house=size===3 && sorted[1]?.length===2;
    let type;
    if(flush && size===5) type='flushFive';
    else if(flush && house) type='flushHouse';
    else if(size===5) type='five';
    else if(straight && flush) type='straightFlush';
    else if(size===4) type='four';
    else if(house) type='fullHouse';
    else if(flush) type='flush';
    else if(straight) type='straight';
    else if(size===3) type='three';
    else if(size===2 && sorted[1]?.length===2) type='twoPair';
    else if(size===2) type='pair';
    else type='high';
    let scoring;
    if(['straight','flush','fullHouse','straightFlush','five','flushHouse','flushFive'].includes(type)) scoring=cards;
    else if(type==='twoPair') scoring=sorted.filter(g=>g.length===2).flat();
    else scoring=sorted[0];
    // Preserve the player's hand order for a stable, explainable card trace.
    const ids = new Set(scoring.map(c=>c.id));
    return { type, scoring:cards.filter(c=>ids.has(c.id)).map(c=>c.id), pair:size>=2, triple:size>=3, flush, straight };
  }
  const boss = s => s.round===2 ? ['dry','faded','narrow','short','full','faces','solo','final'][s.stage] : 'none';
  function limits(s) { const b=boss(s); return { hands:['short','final'].includes(b)?4:5, discards:(['dry','final'].includes(b)?2:3)+(s.stamps.includes('pocket')?1:0), size:['narrow','final'].includes(b)?7:8 }; }
  function target(s) { return Math.round(GOALS[s.stage]*[1,1.4,1.9][s.round]); }
  const cardsFor = (s,ids) => ids.map(id=>s.deck.find(c=>c.id===id));
  function validSelection(s,ids) { return s.phase==='play' && Array.isArray(ids) && ids.length>0 && ids.length<=5 && new Set(ids).size===ids.length && ids.every(id=>typeof id==='string' && s.hand.includes(id)); }
  function preview(s,ids) {
    if (!validSelection(s,ids)) return { ok:false, error:'select' };
    if(boss(s)==='full' && ids.length!==5) return { ok:false,error:'needFive' };
    const selected=cardsFor(s,ids), h=evaluate(selected), scoring=selected.filter(c=>h.scoring.includes(c.id));
    const lv=s.levels[h.type], base=BASE[HANDS.indexOf(h.type)];
    let chips=base[0]+(lv-1)*15, mult=base[1]+(lv-1)*2;
    const trace=[];
    const record=(key,values={})=>trace.push({key,values,chips,mult});
    record('base',{type:h.type,level:lv});
    if(boss(s)==='solo' && ['high','pair'].includes(h.type)) { mult=1; record('boss',{boss:'solo'}); }
    scoring.forEach(c=>{
      let points=cardValue(c);
      if(boss(s)==='faded' && ['H','D'].includes(c.suit)) points=Math.floor(points/2);
      if(boss(s)==='faces' && c.rank>=11 && c.rank<=13) points=0;
      chips+=points+(c.mark==='etch'?20:0);
      if(c.mark==='foil') mult+=3;
      record('card',{id:c.id,rank:c.rank,suit:c.suit,points,mark:c.mark});
    });
    // Glass effects follow all card additions, then owned stamps fire left to right.
    scoring.filter(c=>c.mark==='glass').forEach(c=>{mult*=1.25;record('glass',{id:c.id,rank:c.rank,suit:c.suit});});
    const red=scoring.filter(c=>['H','D'].includes(c.suit)).length, black=scoring.length-red;
    const suits=new Set(scoring.map(c=>c.suit)).size;
    for (const id of s.stamps) {
      const beforeC=chips, beforeM=mult;
      switch(id) {
        case 'graphite': chips+=30; break;
        case 'petal': chips+=red*8; break;
        case 'charcoal': chips+=black*8; break;
        case 'sprout': chips+=scoring.filter(c=>c.rank<=5).length*12; break;
        case 'portrait': chips+=scoring.filter(c=>c.rank>=11 && c.rank<=13).length*15; break;
        case 'palette': chips+=suits*15; break;
        case 'stitch': if(h.pair) chips+=50; break;
        case 'ruler': if(h.straight) chips+=80; break;
        case 'margin': mult+=4; break;
        case 'rose': mult+=red*2; break;
        case 'raven': mult+=black*2; break;
        case 'twins': if(h.pair) mult+=8; break;
        case 'trio': if(h.triple) mult+=10; break;
        case 'odd': mult+=scoring.filter(c=>[3,5,7,9].includes(c.rank)).length*2; break;
        case 'miniature': if(ids.length<=3) mult+=4; break;
        case 'echo': if(s.previous===h.type) mult+=5; break;
        case 'dawn': if(s.played===0) mult+=10; break;
        case 'vault': mult+=Math.min(10,Math.floor(s.money/5)); break;
        case 'press': if(ids.length===5) mult*=1.5; break;
        case 'prism': if(suits>=3) mult*=1.6; break;
        case 'velvet': if(h.flush) mult*=1.65; break;
        case 'folio': if(lv>=3) mult*=1.5; break;
        case 'patience': if(s.discarded===0) mult*=1.5; break;
        case 'binding': mult*=1+0.15*s.stamps.length; break;
      }
      record('stamp',{id,active:chips!==beforeC || mult!==beforeM,chipDelta:chips-beforeC,multDelta:mult-beforeM});
    }
    const score=Math.floor(chips*mult+1e-8);
    return {ok:true,type:h.type,level:lv,scoring:h.scoring,chips,mult,score,trace};
  }
  function refill(s) { while(s.hand.length<limits(s).size && s.draw.length) s.hand.push(s.draw.pop()); }
  function exhausted(s) { return !s.draw.length && s.hand.length<(boss(s)==='full'?5:1); }
  function beginRound(s) {
    s.phase='play';s.score=0;s.played=0;s.discarded=0;s.previous=null;s.last=null;
    s.handsLeft=limits(s).hands;s.discardsLeft=limits(s).discards;
    s.hand=[];s.spent=[];s.draw=shuffle(s,s.deck.map(c=>c.id));s.shop=null;
    refill(s);
  }
  function newGame(seed='INK') {
    seed=String(seed).trim().slice(0,40)||'INK';
    const s={version:VERSION,seed,rng:hash(seed),phase:'play',stage:0,round:0,money:10,nextId:53,
      deck:[],stamps:['graphite','margin'],levels:Object.fromEntries(HANDS.map(h=>[h,1])),wins:0,totalScore:0,reward:0};
    for(let j=0;j<4;j++) for(let rank=2;rank<=14;rank++) s.deck.push({id:'c'+(j*13+rank-1),rank,suit:SUITS[j],mark:'plain'});
    beginRound(s);return s;
  }
  function generateShop(s) {
    const choices=shuffle(s,STAMPS.filter(x=>!s.stamps.includes(x.id)).map(x=>x.id));
    const rerolls=s.shop?.rerolls||0;
    s.shop={offers:choices.slice(0,3).map(id=>({id,sold:false})),rerolls,edits:0};
  }
  function play(s,ids) {
    const p=preview(s,ids);if(!p.ok) return p;
    s.handsLeft--;s.played++;s.score+=p.score;s.totalScore+=p.score;s.previous=p.type;s.last=p;
    s.hand=s.hand.filter(id=>!ids.includes(id));s.spent.push(...ids);
    if(s.score>=target(s)) {
      s.wins++;
      s.reward=10+s.stage*2+s.handsLeft+Math.min(5,Math.floor(s.money/5))+(s.stamps.includes('tip')?2:0);
      s.money+=s.reward;
      if(s.wins===24) s.phase='won';
      else {s.phase='shop';generateShop(s);}
    } else if(s.handsLeft===0) s.phase='lost';
    else {refill(s);if(exhausted(s))s.phase='lost';}
    return {ok:true,preview:p,phase:s.phase};
  }
  function discard(s,ids) {
    if(!validSelection(s,ids)) return {ok:false,error:'select'};
    if(s.discardsLeft<=0) return {ok:false,error:'noDiscards'};
    if(s.draw.length===0) return {ok:false,error:'emptyDraw'};
    s.discardsLeft--;s.discarded++;s.hand=s.hand.filter(id=>!ids.includes(id));s.spent.push(...ids);refill(s);if(exhausted(s))s.phase='lost';return {ok:true};
  }
  function shopError(s) {
    if(!record(s) || s.phase!=='shop')return 'shopOnly';
    // Also guard callers that pass a corrupted in-memory state without loading a save.
    // All checks complete before money, inventory, counters or RNG can change.
    return validate(s)?null:'invalid';
  }
  function buyStamp(s,index) {
    const error=shopError(s);if(error)return {ok:false,error};
    if(!integer(index,0,2)) return {ok:false,error:'invalid'};
    const item=s.shop.offers[index];if(!item || item.sold) return {ok:false,error:'sold'};
    if(!stampId(item.id) || s.stamps.includes(item.id))return {ok:false,error:'invalid'};
    if(s.stamps.length>=6) return {ok:false,error:'fullStamps'};
    const cost=STAMP_MAP[item.id].price;
    if(s.money<cost) return {ok:false,error:'poor'};
    s.money-=cost;s.stamps.push(item.id);item.sold=true;return {ok:true};
  }
  function lessonPrice(s,type) { return typeof type==='string' && HANDS.includes(type) && record(s?.levels) && ownKey(s.levels,type) && integer(s.levels[type],1,20)?5+Math.floor((s.levels[type]-1)/2):Infinity; }
  function lesson(s,type) {
    const error=shopError(s);if(error)return {ok:false,error};
    if(typeof type!=='string' || !HANDS.includes(type))return {ok:false,error:'invalid'};
    if(s.levels[type]>=20) return {ok:false,error:'maxLevel'};
    const cost=lessonPrice(s,type);if(s.money<cost)return {ok:false,error:'poor'};
    s.money-=cost;s.levels[type]++;return {ok:true};
  }
  function reroll(s) {
    const error=shopError(s);if(error)return {ok:false,error};
    if(s.shop.rerolls>=1000)return {ok:false,error:'invalid'};
    const cost=2+s.shop.rerolls;if(s.money<cost)return {ok:false,error:'poor'};
    s.money-=cost;const edits=s.shop.edits;s.shop.rerolls++;generateShop(s);s.shop.edits=edits;return {ok:true};
  }
  function sell(s,id) {
    const error=shopError(s);if(error)return {ok:false,error};
    if(!stampId(id) || !s.stamps.includes(id)) return {ok:false,error:'invalid'};
    const refund=Math.floor(STAMP_MAP[id].price/2);
    if(!integer(s.money+refund,0,1000000))return {ok:false,error:'invalid'};
    s.stamps.splice(s.stamps.indexOf(id),1);s.money+=refund;return {ok:true};
  }
  function moveStamp(s,id,dir) {
    if(!record(s) || !['play','shop'].includes(s.phase) || !stampId(id) || !Array.isArray(s.stamps) || !s.stamps.every(stampId) || ![-1,1].includes(dir))return {ok:false,error:'invalid'};
    const i=s.stamps.indexOf(id),j=i+dir;
    if(i<0 || j<0 || j>=s.stamps.length)return {ok:false,error:'invalid'};
    [s.stamps[i],s.stamps[j]]=[s.stamps[j],s.stamps[i]];return {ok:true};
  }
  const EDIT_COSTS=Object.freeze(Object.assign(Object.create(null),{remove:3,copy:5,rank:3,suit:3,etch:4,foil:5,glass:6}));
  function editCard(s,id,action,suit) {
    const error=shopError(s);if(error)return {ok:false,error};
    if(!cardId(id) || !ownKey(EDIT_COSTS,action))return {ok:false,error:'invalid'};
    const c=s.deck.find(c=>c.id===id),cost=EDIT_COSTS[action];
    if(!c || (action==='suit' && (typeof suit!=='string'||!SUITS.includes(suit)||c.suit===suit)))return {ok:false,error:'invalid'};
    if(s.shop.edits>=4)return {ok:false,error:'editLimit'};
    if(action==='remove' && s.deck.length<=20)return {ok:false,error:'minDeck'};
    if(action==='copy' && s.deck.length>=80)return {ok:false,error:'maxDeck'};
    if(c.mark===action)return {ok:false,error:'sameMark'};
    if(s.money<cost)return {ok:false,error:'poor'};
    s.money-=cost;s.shop.edits++;
    if(action==='remove') {s.deck=s.deck.filter(x=>x.id!==id);['hand','draw','spent'].forEach(k=>s[k]=s[k].filter(x=>x!==id));}
    else if(action==='copy') {const d={...c,id:'c'+s.nextId++};s.deck.push(d);s.draw.push(d.id);}
    else if(action==='rank')c.rank=c.rank===14?2:c.rank+1;
    else if(action==='suit')c.suit=suit;
    else c.mark=action;
    return {ok:true};
  }
  function next(s) {
    const error=shopError(s);if(error)return {ok:false,error};
    s.round++;if(s.round===3){s.stage++;s.round=0;}beginRound(s);return {ok:true};
  }
  function validate(s) {
    if(!record(s) || s.version!==VERSION || typeof s.seed!=='string' || !s.seed.length || s.seed.length>40 || !integer(s.rng,0,4294967295))return false;
    if(!['play','shop','won','lost'].includes(s.phase) || !integer(s.stage,0,7) || !integer(s.round,0,2))return false;
    if(!integer(s.money,0,1000000) || !integer(s.nextId,53,10000) || !integer(s.wins,0,24) || !integer(s.score,0,1e15) || !integer(s.totalScore,s.score,1e15) || !integer(s.reward,0,1000))return false;
    if(!Array.isArray(s.deck)||!integer(s.deck.length,20,80))return false;
    if(!s.deck.every(c=>record(c) && cardId(c.id) && Number(c.id.slice(1))<s.nextId && integer(c.rank,2,14) && SUITS.includes(c.suit) && ['plain','etch','foil','glass'].includes(c.mark)))return false;
    const ids=new Set(s.deck.map(c=>c.id));if(ids.size!==s.deck.length)return false;
    if(!['hand','draw','spent'].every(k=>Array.isArray(s[k]) && s[k].every(id=>typeof id==='string' && ids.has(id))))return false;
    const all=[...s.hand,...s.draw,...s.spent];if(all.length!==ids.size || new Set(all).size!==ids.size)return false;
    if(!Array.isArray(s.stamps)||s.stamps.length>6 || new Set(s.stamps).size!==s.stamps.length || !s.stamps.every(stampId))return false;
    if(!record(s.levels) || !HANDS.every(h=>ownKey(s.levels,h) && integer(s.levels[h],1,20)))return false;
    if(!integer(s.played,0,limits(s).hands) || !integer(s.discarded,0,4) || !integer(s.handsLeft,0,5) || !integer(s.discardsLeft,0,4) || s.played+s.handsLeft!==limits(s).hands || s.discarded+s.discardsLeft>(boss(s)==='dry'||boss(s)==='final'?3:4))return false;
    if(s.previous!==null && !HANDS.includes(s.previous))return false;
    if(s.hand.length>8)return false;
    const completed=s.stage*3+s.round;
    if(s.wins!==completed+(['shop','won'].includes(s.phase)?1:0))return false;
    if(s.phase==='won' && s.wins!==24)return false;
    if(['shop','won'].includes(s.phase) && s.score<target(s))return false;
    if(s.phase==='play' && (s.score>=target(s)||s.handsLeft===0||exhausted(s)))return false;
    if(s.phase==='lost' && (s.score>=target(s)||(s.handsLeft>0&&!exhausted(s))))return false;
    if(s.phase==='shop') {
      if(!record(s.shop)||!Array.isArray(s.shop.offers)||s.shop.offers.length!==3||!integer(s.shop.rerolls,0,1000)||!integer(s.shop.edits,0,4))return false;
      if(!s.shop.offers.every(o=>record(o) && stampId(o.id) && typeof o.sold==='boolean' && (o.sold || !s.stamps.includes(o.id)))||new Set(s.shop.offers.map(o=>o.id)).size!==3)return false;
    } else if(s.shop!==null)return false;
    if(s.last!==null) {
      if(!record(s.last) || s.last.ok!==true || !HANDS.includes(s.last.type) || !integer(s.last.score,0,s.score) || !Number.isFinite(s.last.chips)||!Number.isFinite(s.last.mult)||!Array.isArray(s.last.trace)||s.last.trace.length>50)return false;
      if(!Array.isArray(s.last.scoring) || !s.last.scoring.every(cardId))return false;
      if(!s.last.trace.every(t=>record(t) && ['base','boss','card','glass','stamp'].includes(t.key) && record(t.values) && Number.isFinite(t.chips)&&Number.isFinite(t.mult) && (t.key!=='stamp'||stampId(t.values.id)) && (!['card','glass'].includes(t.key)||cardId(t.values.id))))return false;
    }
    return true;
  }
  function serialize(s) { if(!validate(s))throw new Error('Invalid game state');const data=JSON.stringify(s);return JSON.stringify({version:VERSION,data,checksum:hash(data)}); }
  function deserialize(text) { try {if(typeof text!=='string'||text.length>100000)return null;const env=JSON.parse(text);if(env.version!==VERSION||typeof env.data!=='string'||env.checksum!==hash(env.data))return null;const s=JSON.parse(env.data);return validate(s)?s:null;}catch{return null;} }
  function bestHand(s) {
    let best=null;const chosen=[];
    function search(at) {
      if(chosen.length) {const p=preview(s,chosen);if(p.ok && (!best||p.score>best.preview.score))best={ids:[...chosen],preview:p};}
      if(chosen.length===5)return;
      for(let i=at;i<s.hand.length;i++){chosen.push(s.hand[i]);search(i+1);chosen.pop();}
    }
    search(0);return best;
  }
  return Object.freeze({VERSION,SUITS,HANDS,BASE,STAMPS,STAMP_MAP,GOALS,EDIT_COSTS,newGame,evaluate,preview,play,discard,buyStamp,lesson,lessonPrice,reroll,sell,moveStamp,editCard,next,boss,limits,target,cardsFor,cardValue,serialize,deserialize,validate,bestHand,clone});
});
